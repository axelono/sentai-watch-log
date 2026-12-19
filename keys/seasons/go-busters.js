// Go-Busters (2012) — Countdown to Transfer. Premise only (checked against the first episode): Enetron is the city's new
// energy. Thirteen years ago a virus in the computer that ran it became Messiah, and the scientists sent it into Hyper
// Space at the cost of their own lives; three children caught up in it grew up to be the Energy Management Center's
// special ops unit, each with a robot partner (a cheetah, a gorilla, a rabbit). Vaglass, led by a man who calls himself
// Enter, steals Enetron to bring Messiah back. In the first episode Buglers drain an Enetron tank, Enter turns a power
// shovel into the Metaloid Shovelloid, and a countdown starts until its Megazord teleports in from Hyper Space; Blue and
// Yellow change with the Morphin Brace, Red arrives and launches the CB-01 Cheetah, and Go-Buster Ace pounces in its
// animal form.
// Axel picked two main images and all 29 act options: the Megazord transfer countdown (A) runs through all three acts
// and the install's own countdown reaches zero as the aerials lock; Enetron (B), lime energy in a tank farm, glass
// pipes, lines under the streets and a tall tower, is the world, and the aerials are its receivers. The key's target lock
// (D) is used only for scene changes. Act 2 is set pieces, not a chase. Normal key size (Axel: not Gokaiger's level).
// The extra rangers are only hinted, with no colour or identity: two lamps on the centre's console never light, two
// still shapes stand inside the lost lab in Hyper Space, and two faint pings answer from Hyper Space at the end.
// Kept apart from GoGoFive (no night city, fire or map pins: a clear winter morning, then gold), Dekaranger (no sky
// lanes or glass towers at noon), Megaranger (Hyper Space is glass and lines, no pixels), Timeranger and Flashman (no
// tunnel of light: the launch rail is a short square shaft) and Go-onger (no glass sheets: one tear in the sky).
(function (root) {
  'use strict';

  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, mix, polar, line, poly, disc, fade, glow, theatre, box, ring, label, ease, frac,
    rgba, light, deep, curve, puffs, space } = root.SentaiKeyTurnKit.canvas;
  const { aim, face, seg, ringOn, vfade, paint, depthKey, farPoint, clipNear, area, blocks, inView, solid } = space;
  const { sin, cos, PI, min, max, floor, hypot, abs, sign } = Math;
  const white = '#ffffff';
  const lime = '#9BE15D', limeH = '#e4ffc8', limeD = '#3c8a1e', gun = '#3A4146';
  const vir = '#ff3d7a', virD = '#6a0c2e', vio = '#8c6cff';
  // The three, on the key's marks left to right: blue, red in the middle, yellow.
  const TEAM = [
    { c: '#2763d6', g: '#5aa0ff', civ: '#2c4466' },
    { c: '#dd2e28', g: '#ff6a4a', civ: '#7a1c1a' },
    { c: '#f0c01a', g: '#ffe24a', civ: '#d8a838' }
  ];
  const BLUE = 0, RED = 1, YEL = 2;
  const markAt = (x, y, z, i) => [x + z * (i - 1) * 22, y + z * 80];
  const socketAt = (x, y, z) => [x, y + z * 110];
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const full = (c, X, Y, col) => box(c, -X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6, col);
  const turn = (p, a) => [p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)];
  const add = (c, fn) => { c.save(); c.globalCompositeOperation = 'lighter'; fn(); c.restore(); };
  // Every act's draw runs inside this: a frame that throws is skipped (and reported once) instead of stopping the act.
  // The extra restores only unwind the broken frame's saves: the canvas's pixel scale sits under the first save.
  function safe(name, draw) {
    let told = false;
    return (b, c, t) => {
      try { draw(b, c, t); } catch (e) {
        for (let i = 0; i < 48; i++) { b.restore(); c.restore(); }
        if (!told) { told = true; root.console?.warn?.('Go-Busters: skipped a frame in ' + name, e); }
      }
    };
  }
  // Projected point lists with the clipped points dropped (null when too few survive), so a clipped outline never
  // reaches a draw call short of points.
  const projAll = (P, pts, need = 2) => { const out = []; for (const p of pts) { const q = P.proj(p); if (q) out.push(q); } return out.length >= need ? out : null; };
  const xy = q => [q[0], q[1]];

  // ---- 3D faces: a small painter for the tanks, the tower's platform, the lab and the cars. ----
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cen3 = ps => { let x = 0, y = 0, z = 0; for (const p of ps) { x += p[0]; y += p[1]; z += p[2]; } return [x / ps.length, y / ps.length, z / ps.length]; };
  const tone = (col, k) => k > 1 ? light(col, min(0.85, k - 1)) : deep(col, clamp((1 - k) * 0.85, 0, 0.95));
  const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  let SUN = unit([0.8, 0.45, -0.4]);   // a low winter sun in the east
  // f: { p, col, ctr, em, emc, er, a }. o: { k, fog: [colour, near, far], rim }
  function drawFaces(c, P, faces, o = {}) {
    for (const f of faces) {
      const cen = cen3(f.p);
      let n = unit(cross(sub(f.p[1], f.p[0]), sub(f.p[2], f.p[0])));
      if (f.ctr && dot3(n, sub(cen, f.ctr)) < 0) n = [-n[0], -n[1], -n[2]];
      if (dot3(n, sub(cen, P.pos)) >= 0) continue;
      const v = clipNear(f.p.map(P.view), P.near);
      if (v.length < 3) continue;
      const q = v.map(P.screen), A = abs(area(q));
      if (A < 0.8) continue;
      const k = (0.42 + 0.62 * max(0, dot3(n, SUN)) + 0.1 * n[1]) * (o.k ?? 1);
      let c1 = tone(f.col, k + 0.3), c2 = tone(f.col, k), c3 = tone(f.col, k - 0.34);
      if (o.fog) { const d = hypot(...sub(cen, P.pos)), u = clamp((d - o.fog[1]) / (o.fog[2] - o.fog[1]), 0, 0.9); c1 = tint(c1, o.fog[0], u); c2 = tint(c2, o.fog[0], u); c3 = tint(c3, o.fog[0], u); }
      if (f.a != null) { c.save(); c.globalAlpha *= f.a; }
      poly(c, q, A > 220 ? vfade(c, q, c1, c2, c3) : c2, k > 0.8 && A > 120 ? rgba(o.rim || white, 0.22) : null, 1.2);
      if (f.a != null) c.restore();
      if (f.em > 0) { const m = P.proj(cen); if (m) add(c, () => glow(c, m[0], m[1], min(500, P.f * (f.er || 60) / m[2]), f.emc || f.col, f.em)); }
    }
  }
  // A cylinder on its foot centre c: n sides, radius r, height h, bands [y0, y1, colour, glow], taper (top radius as a
  // share of r), xf (maps each point, to fold or tilt it).
  function cylFaces(o, out = []) {
    const n = o.n || 14, xf = o.xf || (p => p), bands = o.bands || [];
    const R = y => o.r * (o.taper ? lerp(1, o.taper, y / o.h) : 1);
    const at = (y, i) => { const an = (i + 0.5) * tau / n + (o.yaw || 0), r = R(y); return xf([o.c[0] + r * cos(an), o.c[1] + y, o.c[2] + r * sin(an)]); };
    const ctr = xf([o.c[0], o.c[1] + o.h / 2, o.c[2]]), cuts = [0];
    for (const bd of bands) cuts.push(bd[0], bd[1]);
    cuts.push(o.h);
    for (let s = 0; s < cuts.length - 1; s++) {
      const y0 = cuts[s], y1 = cuts[s + 1];
      if (y1 - y0 < 1) continue;
      const bd = bands.find(q => q[0] === y0);
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        out.push({ p: [at(y0, i), at(y0, j), at(y1, j), at(y1, i)], col: bd ? bd[2] : o.col, ctr, em: bd && i % 3 === 0 ? bd[3] : 0, emc: bd ? bd[2] : null, er: o.r * 0.7, a: o.a });
      }
    }
    out.push({ p: Array.from({ length: n }, (_, i) => at(o.h, i)), col: o.top || light(o.col, 0.15), ctr, a: o.a });
    return out;
  }
  // A box [x0, x1, y0, y1, z0, z1], with an optional xf on its corners.
  function boxFaces(bx, col, o = {}, out = []) {
    const xf = o.xf || (p => p), V = i => xf([i & 1 ? bx[1] : bx[0], i & 4 ? bx[3] : bx[2], i & 2 ? bx[5] : bx[4]]);
    const ctr = xf([(bx[0] + bx[1]) / 2, (bx[2] + bx[3]) / 2, (bx[4] + bx[5]) / 2]);
    for (const fc of [[0, 1, 5, 4], [3, 2, 6, 7], [2, 0, 4, 6], [1, 3, 7, 5], [4, 5, 7, 6], [0, 2, 3, 1]]) out.push({ p: fc.map(V), col: fc[0] === 4 && o.top ? o.top : col, ctr, a: o.a, em: o.em, emc: o.emc, er: o.er });
    return out;
  }

  // ---- Skies, ground and haze. ----
  const SKIES = {   // top, middle, horizon
    night: ['#02040c', '#0c1632', '#2e4068'],
    winter: ['#2c69b4', '#8cbde6', '#f8eedc'],
    hold: ['#1c3a6a', '#6e8eb0', '#c8d4dc'],
    gold: ['#243e78', '#e2946a', '#ffdca4'],
    hyper: ['#05020e', '#1e0e44', '#4a2480']
  };
  const skyMix = (A, B, u) => [0, 1, 2].map(j => tint(SKIES[A][j], SKIES[B][j], u));
  function skyBack(c, X, Y, P, cols, o = {}) {
    const hz = P ? P.horizon : 0;
    c.fillStyle = fade(c, 0, -Y * 1.8, 0, max(-Y * 1.2, min(Y * 1.6, hz + 40)), cols[0], cols[1], cols[2]);
    c.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    if (o.sun && P) {
      const sp = farPoint(P, o.sun[0], o.sun[1]);
      if (sp) add(c, () => { glow(c, sp[0], sp[1], 1100, o.sunC || '#ffe2b8', 0.5); glow(c, sp[0], sp[1], 260, o.sunC || '#fff2d0', 0.85); disc(c, sp[0], sp[1], 30, rgba('#fffaf0', 0.95)); });
    }
    if (o.stars > 0) {
      c.save(); c.fillStyle = rgba(white, 0.75 * o.stars); c.beginPath();
      for (let i = 0; i < 220; i++) { const sx = (noise(i + 300) * 2 - 1) * X * 1.5, sy = -Y * 1.4 + noise(i + 301) * Y * 1.4, r = 0.5 + 1.5 * noise(i + 302); c.moveTo(sx + r, sy); c.arc(sx, sy, r, 0, tau); }
      c.fill(); c.restore();
    }
    if (o.clouds > 0 && P) {     // thin high streaks, lit from below by the low sun
      for (let i = 0; i < 9; i++) {
        const p = farPoint(P, -1.2 + i * 0.36 + 0.05 * noise(i + 40), 0.16 + 0.12 * noise(i + 41));
        if (!p) continue;
        c.save(); c.globalAlpha *= o.clouds * (0.35 + 0.4 * noise(i + 42)); c.translate(p[0], p[1]); c.scale(3 + 2 * noise(i + 43), 0.35);
        disc(c, 0, 0, 90, fade(c, 0, -90, 0, 90, rgba(white, 0), rgba(o.cloudC || '#fff6ea', 0.8), rgba(white, 0))); c.restore();
      }
    }
  }
  // A ground fill from the horizon (far colour) down to the bottom of the frame (near colour).
  const flat = (c, P, cols, depth = 620) => fade(c, 0, P.horizon + depth, 0, P.horizon, cols[0], cols[1], cols[2]);
  function ground(c, P, cols, R = 120000) {
    const cx = P.pos[0], cz = P.pos[2];
    face(c, P, [[cx - R, 0, cz - R], [cx + R, 0, cz - R], [cx + R, 0, cz + R], [cx - R, 0, cz + R]], flat(c, P, cols));
  }
  function haze(c, X, P, col, a = 0.6, h = 120) {
    const hz = P.horizon;
    c.save(); c.globalAlpha *= a;
    c.fillStyle = fade(c, 0, hz - h * 2.2, 0, hz + h, rgba(col, 0), rgba(col, 0.75), rgba(col, 0)); c.fillRect(-X * 1.8, hz - h * 2.2, X * 3.6, h * 3.2);
    c.restore();
  }
  // Snow or frost motes in screen space, drifting down and across; v scales the speed (0 freezes them).
  function motes(c, X, Y, t, n, col, a, seed = 0, v = 1, size = 1) {
    if (a <= 0) return;
    c.save(); c.fillStyle = rgba(col, a); c.beginPath();
    for (let i = 0; i < n; i++) {
      const d = 0.3 + noise(i + seed + 2) * 0.7, x = -X * 1.2 + frac(noise(i + seed) + t * 0.012 * v * d + 0.05 * sin(t * 0.7 * v + i)) * X * 2.4;
      const y = -Y * 1.2 + frac(noise(i + seed + 1) + t * 0.05 * v * d) * Y * 2.4, r = (0.8 + 2.6 * d) * size;
      c.moveTo(x + r, y); c.arc(x, y, r, 0, tau);
    }
    c.fill(); c.restore();
  }

  // ---- The Enetron facility: a tank farm round a tall lattice tower, glass pipes, lines under the streets. ----
  const TW = [0, 0, 2600], TH = 2300;
  const TANKS = [[-1150, 700, 190, 320], [-620, 380, 150, 260], [-1350, 1500, 170, 300], [640, 430, 160, 280], [1150, 820, 200, 340], [1280, 1660, 150, 260], [-560, 1300, 120, 220]]
    .map(([x, z, r, h], i) => ({ p: [x, 0, z], r, h, i }));
  const PIPES = TANKS.map(tk => [[tk.p[0], 24, tk.p[2]], [tk.p[0] * 0.3, 24, lerp(tk.p[2], TW[2], 0.55)], [TW[0] + (tk.p[0] < 0 ? -70 : 70), 24, TW[2] - 300]]);
  const CELL = 300, ROAD = g => ((g % 4) + 4) % 4 === 0;
  const CITY = blocks({ x: [-17, 17], z: [-8, 34], cell: CELL, skip: (gx, gz) => ROAD(gx) || ROAD(gz) || (abs(gx) <= 6 && gz >= -1 && gz <= 11) || noise(gx * 7 + gz * 3) < 0.1, height: (gx, gz) => 50 + 140 * noise(gx * 5 + gz * 9) + max(0, gz - 14) * 9 * noise(gx + gz * 2), inset: [95, 128] });
  const WALLS = [['#3a4658', '#c9cfd6', '#ffffff'], ['#3e3a44', '#b9a99a', '#fbf6f0'], ['#2e3a4a', '#9fb2c4', '#f4f8ff'], ['#40403e', '#d8d2c4', '#ffffff'], ['#2a3646', '#7f93a8', '#eef4fb']];
  function cityItems(items, c, P, X, Y, look = {}, far = 7500) {
    for (const bx of CITY) {
      const v = P.view([bx.cx, bx.h / 2, bx.cz]);
      if (!inView(P, v, bx.r, X, Y, far)) continue;
      const d = hypot(v[0], v[1], v[2]), pal = WALLS[((bx.seed % 5) + 5) % 5].map(col => tint(col, look.warm || white, look.k || 0));
      const lit = look.R != null ? (look.lit ?? 0.3) + 0.6 * clamp((look.R - hypot(bx.cx - TW[0], bx.cz - TW[2])) / 900, 0, 1) : (look.lit ?? 0.3);
      items.push({ d, draw: () => solid(c, P, bx, { pal, lit, lamp: look.lamp || '#fff1c8', t: 0 }, d) });
    }
  }
  // Asphalt strips along the road cells, frost at their edges.
  function roads(c, P, cols = ['#3a4048', '#535a62', '#a4aab0']) {
    const ext = [-17 * CELL - 150, 17 * CELL + 150, -8 * CELL - 150, 34 * CELL + 150];
    const fill = flat(c, P, cols);
    for (let g = -16; g <= 16; g += 4) face(c, P, [[g * CELL - 60, 1, ext[2]], [g * CELL + 60, 1, ext[2]], [g * CELL + 60, 1, ext[3]], [g * CELL - 60, 1, ext[3]]], fill);
    for (let g = -8; g <= 32; g += 4) face(c, P, [[ext[0], 1.2, g * CELL - 60], [ext[1], 1.2, g * CELL - 60], [ext[1], 1.2, g * CELL + 60], [ext[0], 1.2, g * CELL + 60]], fill);
    // lane markings on the road along the camera's nearest avenue
    for (let g = -16; g <= 16; g += 4) for (let z = -8 * CELL; z < 34 * CELL; z += 90) seg(c, P, [g * CELL, 1.5, z], [g * CELL, 1.5, z + 40], rgba(white, 0.55), 1.5);
    // the facility's yard: a pale concrete pad
    face(c, P, [[-1800, 1.4, -250], [1800, 1.4, -250], [1800, 1.4, 3300], [-1800, 1.4, 3300]], flat(c, P, ['#7e868e', '#9aa2aa', '#c6ccd2']));
    // frost: pale drifts along the pad's edges
    for (const z of [-250, 3300]) face(c, P, [[-1800, 1.6, z - 30], [1800, 1.6, z - 30], [1800, 1.6, z + 30], [-1800, 1.6, z + 30]], rgba('#f4f8fb', 0.8));
  }
  // The lime lines under the streets, lit outward from the tower's foot to radius R; pulses run toward the tower.
  function gridLines(c, P, R, t, a = 1) {
    if (R <= 0 || a <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    const one = (x0, z0, x1, z1) => {
      const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, u = clamp((R - hypot(mx - TW[0], mz - TW[2])) / 700, 0, 1);
      if (u <= 0) return;
      const v = P.view([mx, 2, mz]);
      if (v[2] < -600) return;
      const w = clamp(2200 / max(150, v[2]), 0.7, 7);
      seg(c, P, [x0, 2, z0], [x1, 2, z1], rgba(lime, 0.22 * u * a), w * 3.2);
      seg(c, P, [x0, 2, z0], [x1, 2, z1], rgba(limeH, 0.7 * u * a), w);
    };
    for (let g = -16; g <= 16; g += 4) for (let s = -8; s < 34; s += 2) one(g * CELL, s * CELL, g * CELL, (s + 2) * CELL);
    for (let g = -8; g <= 32; g += 4) for (let s = -17; s < 17; s += 2) one(s * CELL, g * CELL, (s + 2) * CELL, g * CELL);
    // pulses: bright beads sliding along the nearest lines toward the tower
    c.fillStyle = rgba(white, 0.9 * a); c.beginPath();
    for (let i = 0; i < 70; i++) {
      const along = noise(i + 70) > 0.5, g = (floor(noise(i + 71) * 9) - 4) * 4, s = frac(noise(i + 72) - t * 0.08 * (0.6 + noise(i + 73)));
      const p = along ? [g * CELL, 3, lerp(34 * CELL, -8 * CELL, s) * (g === 0 ? 0.3 : 1)] : [lerp(17 * CELL, -17 * CELL, s) * (noise(i + 74) > 0.5 ? 1 : -1), 3, (g + 8) * CELL];
      if (hypot(p[0] - TW[0], p[2] - TW[2]) > R) continue;
      const q = P.proj(p);
      if (!q) continue;
      const r = clamp(2600 / q[2], 0.8, 6);
      c.moveTo(q[0] + r, q[1]); c.arc(q[0], q[1], r, 0, tau);
    }
    c.fill(); c.restore();
  }
  // The tanks: white steel with a lime band that glows with the Enetron inside.
  function tankItems(items, c, P, o = {}) {
    for (const tk of TANKS) {
      if (o.skip === tk.i) continue;
      const ctr = [tk.p[0], tk.h / 2, tk.p[2]];
      items.push({ d: depthKey(P, ctr), draw: () => {
        const glowA = (o.glow ?? 0.55) * (0.8 + 0.2 * sin((o.t || 0) * 2 + tk.i));
        drawFaces(c, P, cylFaces({ c: tk.p, r: tk.r, h: tk.h, n: 16, col: '#e6eaee', top: '#f8fafb', taper: 0.96, bands: [[tk.h * 0.18, tk.h * 0.22, '#8a949c', 0], [tk.h * 0.6, tk.h * 0.7, lime, glowA]] }), { fog: o.fog });
        // the dome cap and a rail round its rim
        drawFaces(c, P, cylFaces({ c: [tk.p[0], tk.h, tk.p[2]], r: tk.r * 0.96, h: tk.r * 0.22, n: 16, col: '#eef1f3', taper: 0.45, top: '#ffffff' }), { fog: o.fog });
        const rim = projAll(P, Array.from({ length: 25 }, (_, j) => [tk.p[0] + tk.r * 0.98 * cos(j / 24 * tau), tk.h + 14, tk.p[2] + tk.r * 0.98 * sin(j / 24 * tau)]));
        if (rim) line(c, rim.map(xy), rgba('#5a646c', 0.7), clamp(1800 / rim[0][2], 0.6, 3));
      } });
    }
  }
  function pipeDraw(c, P, t, a = 1) {
    for (const pp of PIPES) {
      const q = projAll(P, pp, 3);
      if (!q) continue;
      const w = clamp(P.f * 36 / q[1][2], 1, 30);
      line(c, q.map(xy), rgba('#dfe8ec', 0.55 * a), w);
      line(c, q.map(xy), rgba(lime, 0.45 * a), w * 0.45);
      line(c, q.map(xy), rgba(white, 0.35 * a), max(0.6, w * 0.12));
    }
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 42; i++) {
      const pp = PIPES[i % PIPES.length], s = frac(noise(i + 900) + t * 0.22), seg0 = s < 0.5 ? 0 : 1, p = mix3(pp[seg0], pp[seg0 + 1], (s % 0.5) * 2), q = P.proj(p);
      if (q) glow(c, q[0], q[1], clamp(P.f * 60 / q[2], 2, 60), lime, 0.7 * a);
    }
    c.restore();
  }
  // The tower: four tapering steel legs braced in X, a glowing core up the middle, a platform with a lime band, a dish
  // ring and a mast with a light on top.
  const legAt = (i, y) => { const R = lerp(330, 64, Math.pow(clamp(y / TH, 0, 1), 0.85)), an = i * PI / 2 + PI / 4; return [TW[0] + R * cos(an), y, TW[2] + R * sin(an)]; };
  const PLAT = { c: [TW[0], TH - 40, TW[2]], r: 270, h: 60 };
  function towerItem(items, c, P, o = {}) {
    items.push({ d: depthKey(P, [TW[0], TH * 0.45, TW[2]]), draw: () => towerDraw(c, P, o) });
  }
  function towerDraw(c, P, o = {}) {
    const t = o.t || 0, core = o.core ?? 1, steel = o.steel || ['#f2f5f7', '#9aa4ac', '#3e464c'];
    const W = (p, w) => { const v = P.view(p); return v[2] > P.near ? clamp(P.f * w / v[2], 0.6, 46) : 0; };
    const vc = P.view([TW[0], TH / 2, TW[2]])[2];
    const legCol = i => { const v = P.view(legAt(i, TH / 2)); return tint(steel[0], steel[2], clamp((v[2] - vc) / 500 + 0.45, 0, 1)); };
    const N = 12, lv = j => j * TH / N;
    // far legs and bracing first, then the core, then the near legs
    const order = [0, 1, 2, 3].sort((a, b) => P.view(legAt(b, TH / 2))[2] - P.view(legAt(a, TH / 2))[2]);
    const drawLeg = i => {
      const col = legCol(i);
      for (let j = 0; j < N; j++) { const p0 = legAt(i, lv(j)), p1 = legAt(i, lv(j + 1)), w = W(p0, 18 - j); if (w) seg(c, P, p0, p1, col, w); }
    };
    const brace = (i, k, col) => {
      for (let j = 0; j < N; j++) {
        const a0 = legAt(i, lv(j)), a1 = legAt(i, lv(j + 1)), b0 = legAt(k, lv(j)), b1 = legAt(k, lv(j + 1)), w = W(a0, 6);
        if (!w) continue;
        seg(c, P, a0, b1, col, w); seg(c, P, b0, a1, col, w); seg(c, P, a1, b1, col, w * 1.2);
      }
    };
    for (const i of order.slice(0, 2)) drawLeg(i);
    for (let i = 0; i < 4; i++) { const k = (i + 1) % 4, far = order.indexOf(i) < 2 && order.indexOf(k) < 2; if (far) brace(i, k, deep(legCol(i), 0.25)); }
    // the core: a glass column of Enetron, pulses climbing it
    if (core > 0) add(c, () => {
      const p0 = P.proj([TW[0], 0, TW[2]]), p1 = P.proj([TW[0], o.noMast ? TH - 40 : TH + 340, TW[2]]);
      if (!p0 || !p1) return;
      const w = min(18, W([TW[0], TH / 2, TW[2]], 60));
      line(c, [xy(p0), xy(p1)], rgba(lime, 0.2 * core), w * 1.6);
      line(c, [xy(p0), xy(p1)], rgba(lime, 0.7 * core), w);
      line(c, [xy(p0), xy(p1)], rgba(white, 0.8 * core), max(1, w * 0.25));
      for (let j = 0; j < 16; j++) { const u = frac(j / 16 + t * (0.18 + 0.4 * (o.surge || 0))), p = mix(xy(p0), xy(p1), u); glow(c, p[0], p[1], w * (2 + 4 * (o.surge || 0)), limeH, core * (0.5 + 0.5 * sin(u * PI))); }
    });
    for (let i = 0; i < 4; i++) { const k = (i + 1) % 4, far = order.indexOf(i) < 2 && order.indexOf(k) < 2; if (!far) brace(i, k, legCol(i)); }
    for (const i of order.slice(2)) drawLeg(i);
    // the platform, the dish ring and the mast
    drawFaces(c, P, cylFaces({ c: PLAT.c, r: PLAT.r, h: PLAT.h, n: 18, col: '#5a646c', top: '#8a949c', bands: [[22, 40, lime, 0.5 * core]] }), { fog: o.fog });
    if (o.noMast) return;
    const dish = projAll(P, Array.from({ length: 33 }, (_, j) => [TW[0] + 190 * cos(j / 32 * tau), TH + 150, TW[2] + 190 * sin(j / 32 * tau)]));
    if (dish) { const w = W([TW[0], TH + 150, TW[2]], 14); line(c, dish.map(xy), steel[1], w); line(c, dish.map(xy), rgba(white, 0.5), max(0.6, w * 0.3)); }
    for (let i = 0; i < 4; i++) { const an = i * PI / 2; seg(c, P, [TW[0] + 190 * cos(an), TH + 150, TW[2] + 190 * sin(an)], [TW[0], TH + 30, TW[2]], steel[1], W([TW[0], TH, TW[2]], 6)); }
    seg(c, P, [TW[0], TH + 20, TW[2]], [TW[0], TH + 560, TW[2]], steel[1], W([TW[0], TH + 200, TW[2]], 12));
    const top = P.proj([TW[0], TH + 570, TW[2]]);
    if (top) add(c, () => glow(c, top[0], top[1], clamp(P.f * 140 / top[2], 6, 200), lime, 0.6 + 0.4 * gate(frac(t * 0.7), 0, 0.05, 0.2, 0.4)));
  }

  // ---- Figures: shaded, rim-lit, never flat side views. ----
  function limb(c, a, b, w0, w1, cols, rim = null) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const q = [[a[0] + nx * w0 / 2, a[1] + ny * w0 / 2], [b[0] + nx * w1 / 2, b[1] + ny * w1 / 2], [b[0] - nx * w1 / 2, b[1] - ny * w1 / 2], [a[0] - nx * w0 / 2, a[1] - ny * w0 / 2]];
    poly(c, q, fade(c, q[0][0], q[0][1], q[3][0], q[3][1], ...cols));
    disc(c, b[0], b[1], w1 / 2, cols[1]);
    if (rim) line(c, [q[0], q[1]], rim, 1.4);
  }
  const tri = (col, l = 0.45, d = 0.6) => [light(col, l), col, deep(col, d)];
  // A plate of a machine: shaded across its box, or only outlined while WIRE is set (a Megazord mid-transfer).
  let WIRE = null;
  function plate(c, pts, col, rim = 0) {
    if (WIRE) { poly(c, pts, 'rgba(0,0,0,0)', rgba(WIRE.col, WIRE.a), WIRE.w); return; }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of pts) { x0 = min(x0, p[0]); y0 = min(y0, p[1]); x1 = max(x1, p[0]); y1 = max(y1, p[1]); }
    poly(c, pts, fade(c, x0, y0, x1, y1, light(col, 0.42), col, deep(col, 0.58)), rim ? rgba(white, rim) : null, 1.2);
  }
  const rect4 = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  // The Morphin Brace on a wrist: a gunmetal band, a lime screen, a dial; hot lights it.
  function brace(c, x, y, s, t, hot = 0, ang = 0) {
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
    poly(c, rect4(-15, -9, 30, 18), fade(c, 0, -9, 0, 9, '#8a949c', gun, '#15191c'), rgba(white, 0.35), 1);
    poly(c, rect4(-9, -6, 18, 12), fade(c, -9, -6, 9, 6, light(lime, 0.5 * hot), tint('#1e2a16', lime, 0.3 + 0.7 * hot), deep(lime, 0.6)));
    disc(c, 13, 0, 5, fade(c, 8, -5, 18, 5, '#e8ecef', '#8a949c', '#3a4248'));
    if (hot > 0) add(c, () => glow(c, 0, 0, 40, lime, hot));
    c.restore();
  }
  // A Go-Buster (i: blue, red, yellow), feet at (x, y), about 215 units tall at s = 1. o: { a, suit 0-1 (casual
  // clothes to the suit), step, raise 0-1 (brace arm up across the chest), hold 0-1 (both arms overhead), crouch,
  // face, hot (brace light), heat (red overheat glow), t }. Returns the brace wrist's point.
  function buster(c, x, y, s, i, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0) return null;
    const m = TEAM[i], suit = o.suit ?? 1, st = o.step ?? 0, f = o.face ?? 1, raise = o.raise ?? 0, hold = o.hold ?? 0, cr = o.crouch ?? 0;
    const body = tint(m.civ, m.c, suit), dark = tint(['#1c2638', '#20202a', '#4a3a2c'][i], '#14161a', suit), legC = tint(['#26344c', '#22222a', '#3a3a52'][i], '#191b20', suit);
    const bk = i === BLUE ? 1.14 : i === YEL ? 0.9 : 1;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * f, s);
    if (o.halo > 0) add(c, () => glow(c, 0, -110, 240, m.g, o.halo));
    if (o.heat > 0) add(c, () => glow(c, 0, -120, 200, '#ff5a2a', o.heat));
    const dip = 34 * cr, ls = sin(st) * 22 * (1 - cr) * (1 - hold), hip = -96 + dip, sh = -166 + dip * 1.3, hd = -192 + dip * 1.35;
    const kneeB = [-6 + ls * 0.45 - 16 * cr, -48 + dip * 0.5], footB = [-8 + ls - 10 * cr, -6];
    limb(c, [-9 * bk, hip], kneeB, 20 * bk, 15, tri(deep(legC, 0.3)));
    limb(c, kneeB, footB, 15, 12, tri(deep(legC, 0.35)));
    poly(c, [[footB[0] - 10, -10], [footB[0] + 12, -10], [footB[0] + 15, 0], [footB[0] - 12, 0]], suit > 0.5 ? '#e4e8ec' : '#2a2420');
    // far arm (overhead when holding)
    const handB = mix([-30 * bk + sin(st) * 12 * (1 - hold), hip + 4], [-30 * bk, sh - 82], hold), elbB = mix([-34 * bk, sh + 44], [-40 * bk, sh - 26], hold);
    limb(c, [-22 * bk, sh + 8], elbB, 15, 13, tri(deep(body, 0.35)));
    limb(c, elbB, handB, 13, 11, tri(deep(body, 0.4)));
    disc(c, ...handB, 7.5, suit > 0.5 ? '#1c1e22' : '#e2ab84');
    // torso
    const T = [[-28 * bk, sh], [28 * bk, sh], [20 * bk, hip], [-20 * bk, hip]];
    poly(c, T, fade(c, -28 * bk, 0, 28 * bk, 0, light(body, 0.45), body, deep(body, 0.62)));
    if (suit > 0.4) {
      c.save(); c.globalAlpha *= clamp((suit - 0.4) / 0.6, 0, 1);
      poly(c, [[-28 * bk, sh], [-15 * bk, sh + 4], [-12 * bk, hip], [-20 * bk, hip]], fade(c, -28, 0, -12, 0, '#2c3036', '#14161a', '#050607'));
      poly(c, [[28 * bk, sh], [15 * bk, sh + 4], [12 * bk, hip], [20 * bk, hip]], fade(c, 12, 0, 28, 0, '#050607', '#14161a', '#2c3036'));
      line(c, [[-15 * bk, sh + 6], [0, sh + 30], [15 * bk, sh + 6]], rgba(white, 0.92), 4);
      poly(c, [[-6, sh + 36], [6, sh + 36], [8, sh + 46], [0, sh + 52], [-8, sh + 46]], fade(c, 0, sh + 36, 0, sh + 52, white, '#d8dde2', '#8a949c'));
      box(c, -21 * bk, hip - 9, 42 * bk, 9, fade(c, 0, hip - 9, 0, hip, '#3a3e44', '#16181c', '#050607'));
      poly(c, rect4(-6, hip - 11, 12, 13), fade(c, 0, hip - 11, 0, hip + 2, white, '#b8c0c8', '#5a646c'));
      c.restore();
    } else {
      line(c, [[0, sh + 2], [0, hip]], rgba(deep(body, 0.5), 0.8), 2);
      box(c, -20 * bk, hip - 6, 40 * bk, 6, '#2a2420');
    }
    line(c, [[27 * bk, sh + 3], [19 * bk, hip]], rgba(white, 0.4), 2);
    // near leg
    const kneeF = [7 - ls * 0.45 + 18 * cr, -48 + dip * 0.5], footF = [10 - ls + 12 * cr, -6];
    limb(c, [9 * bk, hip], kneeF, 21 * bk, 16, tri(legC, 0.4), rgba(white, 0.3));
    limb(c, kneeF, footF, 16, 13, tri(legC, 0.4), rgba(white, 0.25));
    poly(c, [[footF[0] - 10, -11], [footF[0] + 14, -11], [footF[0] + 18, 0], [footF[0] - 12, 0]], suit > 0.5 ? fade(c, 0, -11, 0, 0, white, '#d8dde2', '#8a949c') : '#2a2420');
    // near arm: hangs, raises the brace across the chest, or goes overhead
    const handR = [26 * bk - sin(st) * 12, hip + 4], handU = [4, sh - 12], handH = [30 * bk, sh - 84];
    const hand = mix(mix(handR, handU, raise), handH, hold), elb = mix(mix([33 * bk, sh + 44], [40 * bk, sh + 30], raise), [42 * bk, sh - 26], hold);
    limb(c, [22 * bk, sh + 8], elb, 16, 13, tri(body, 0.5), rgba(white, 0.3));
    limb(c, elb, hand, 13, 11, tri(body, 0.5), rgba(white, 0.25));
    disc(c, ...hand, 7.5, suit > 0.5 ? '#1c1e22' : '#e8b48a');
    const wrist = mix(elb, hand, 0.72);
    if (o.brace !== false) brace(c, wrist[0], wrist[1], 0.55, o.t || 0, o.hot || 0, Math.atan2(hand[1] - elb[1], hand[0] - elb[0]));
    // head: the helmet (cheetah fins, gorilla brow, rabbit ears) or a face and hair
    if (suit > 0.5) {
      const hc = m.c;
      if (i === YEL) for (const sd of [-1, 1]) poly(c, [[sd * 6, hd - 16], [sd * 10, hd - 66], [sd * 21, hd - 60], [sd * 16, hd - 14]], fade(c, sd * 6, hd - 66, sd * 20, hd - 14, light(hc, 0.5), hc, deep(hc, 0.5)), rgba(white, 0.5), 1);
      if (i === RED) for (const sd of [-1, 1]) poly(c, [[sd * 10, hd - 16], [sd * 17, hd - 36], [sd * 21, hd - 12]], deep(hc, 0.2));
      disc(c, 0, hd, 22, fade(c, -22, hd - 22, 22, hd + 22, light(hc, 0.55), hc, deep(hc, 0.6)));
      if (i === BLUE) poly(c, [[-24, hd - 6], [24, hd - 6], [20, hd - 17], [-20, hd - 17]], fade(c, 0, hd - 17, 0, hd - 6, light(hc, 0.3), deep(hc, 0.3), deep(hc, 0.6)));
      const vis = [[-17, hd - 6], [19, hd - 6], [21, hd + 4], [8, hd + 6], [0, hd + 12], [-8, hd + 6], [-19, hd + 4]];
      poly(c, vis, fade(c, 0, hd - 6, 0, hd + 12, '#4a5868', '#0a0e14', '#000000'));
      line(c, [[-15, hd - 4], [17, hd - 4]], rgba(lime, 0.7), 1.6);
      poly(c, [[-7, hd + 13], [7, hd + 13], [5, hd + 20], [-5, hd + 20]], fade(c, 0, hd + 13, 0, hd + 20, white, '#b8c0c8', '#5a646c'));
      c.beginPath(); c.arc(0, hd, 22, -PI * 0.85, -PI * 0.2); c.strokeStyle = rgba(white, 0.55); c.lineWidth = 3; c.stroke();
    } else {
      disc(c, 0, hd, 18, fade(c, -18, hd - 18, 18, hd + 18, '#ffe2c8', '#e2ab84', '#9a6a4a'));
      const hair = ['#2a1c14', '#141018', '#5a3a1c'][i];
      poly(c, [[-19, hd - 2], [-16, hd - 19], [1, hd - 25], [17, hd - 18], [19, hd - 4], [9, hd - 13], [-8, hd - 10]], hair);
      if (i === YEL) limb(c, [-14, hd - 12], [-26, hd + 22], 10, 6, tri(hair, 0.3));
      disc(c, 9, hd - 1, 2, '#1a1210');
    }
    c.restore();
    return [x + wrist[0] * s * f, y + wrist[1] * s];
  }
  // A Bugler: a grey android with silver ribs and a magenta eye slit. o: { a, step, face, lean, carry, spin, hit }
  function bugler(c, x, y, s, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0) return;
    const st = o.step ?? 0, f = o.face ?? 1, ls = sin(st) * 20, dk = '#2a2e36', pl = '#aab4bc';
    c.save(); c.globalAlpha *= a; c.translate(x, y); if (o.spin) c.rotate(o.spin); c.scale(s * f, s); c.rotate(o.lean || 0);
    if (o.hit > 0) add(c, () => glow(c, 0, -110, 180, white, o.hit));
    limb(c, [-8, -92], [-6 + ls * 0.5, -46], 17, 13, tri(deep(dk, 0.3), 0.3)); limb(c, [-6 + ls * 0.5, -46], [-8 + ls, -4], 13, 11, tri(deep(dk, 0.3), 0.3));
    limb(c, [-20, -152], [-30, -112], 12, 10, tri(deep(dk, 0.3), 0.3)); limb(c, [-30, -112], o.carry ? [10, -112] : [-28, -78], 10, 9, tri(deep(dk, 0.3), 0.3));
    poly(c, [[-24, -160], [24, -160], [18, -92], [-18, -92]], fade(c, -24, 0, 24, 0, '#5a626c', dk, '#0c0e12'));
    for (let r = 0; r < 4; r++) poly(c, [[-15, -150 + r * 13], [15, -150 + r * 13], [12, -142 + r * 13], [-12, -142 + r * 13]], fade(c, 0, -150 + r * 13, 0, -142 + r * 13, white, pl, deep(pl, 0.5)));
    limb(c, [8, -92], [8 - ls * 0.5, -46], 18, 14, tri(dk, 0.35), rgba(white, 0.25)); limb(c, [8 - ls * 0.5, -46], [10 - ls, -4], 14, 12, tri(dk, 0.35));
    limb(c, [20, -152], [30, -114], 12, 10, tri(dk, 0.4), rgba(white, 0.25)); limb(c, [30, -114], o.carry ? [16, -104] : [28, -78], 10, 9, tri(dk, 0.4));
    disc(c, 0, -182, 20, fade(c, -20, -202, 20, -162, '#e8eef2', pl, '#4a525a'));
    poly(c, [[-4, -204], [4, -204], [3, -186], [-3, -186]], '#5a626c');
    poly(c, [[-16, -180], [16, -184], [15, -176], [-15, -172]], vir);
    add(c, () => glow(c, 0, -178, 40, vir, 0.7));
    c.restore();
  }
  // A glowing Enetron canister.
  function canister(c, x, y, s, g = 1) {
    c.save(); c.translate(x, y); c.scale(s, s);
    poly(c, rect4(-12, -40, 24, 40), fade(c, -12, 0, 12, 0, '#c8d0d6', '#7a848c', '#3a4248'));
    poly(c, rect4(-9, -34, 18, 28), fade(c, -9, 0, 9, 0, limeH, lime, limeD));
    if (g > 0) add(c, () => glow(c, 0, -20, 50, lime, 0.6 * g));
    c.restore();
  }
  // The robot partners: k 0 the cheetah (red accents, slim), 1 the gorilla (blue, broad, knuckles down), 2 the rabbit
  // (yellow, small, long ears). Silver shells, LED eyes; o: { a, eyes, face, bob, beam }
  function partner(c, x, y, s, k, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0) return null;
    const acc = TEAM[[RED, BLUE, YEL][k]].c, sv = '#c8d0d8', f = o.face ?? 1, bob = o.bob || 0, eyes = o.eyes ?? 1;
    c.save(); c.globalAlpha *= a; c.translate(x, y + bob); c.scale(s * f, s);
    let head;
    if (k === 0) {
      limb(c, [-8, -90], [-10, -4], 16, 12, tri(deep(sv, 0.3))); limb(c, [8, -90], [10, -4], 16, 12, tri(sv), rgba(white, 0.4));
      limb(c, [-22, -150], [-30, -86], 13, 10, tri(deep(sv, 0.3)));
      plate(c, [[-26, -160], [26, -160], [18, -88], [-18, -88]], sv, 0.3);
      plate(c, [[-20, -150], [20, -150], [12, -120], [-12, -120]], acc);
      for (const p of [[-10, -110], [8, -104], [-2, -96]]) disc(c, ...p, 3.5, '#3a3a44');
      limb(c, [22, -150], [30, -86], 13, 10, tri(sv), rgba(white, 0.4));
      head = [0, -184];
      for (const sd of [-1, 1]) poly(c, [[sd * 8, -200], [sd * 18, -226], [sd * 24, -196]], fade(c, 0, -226, 0, -196, light(acc, 0.4), acc, deep(acc, 0.5)));
      disc(c, 0, -184, 24, fade(c, -24, -208, 24, -160, white, sv, '#5a646c'));
    } else if (k === 1) {
      limb(c, [-20, -80], [-24, -4], 26, 20, tri(deep(sv, 0.3))); limb(c, [20, -80], [24, -4], 26, 20, tri(sv), rgba(white, 0.4));
      limb(c, [-44, -150], [-62, -70], 26, 22, tri(deep(sv, 0.3))); limb(c, [-62, -70], [-58, -2], 22, 26, tri(deep(sv, 0.3)));
      plate(c, [[-48, -168], [48, -168], [34, -76], [-34, -76]], sv, 0.3);
      plate(c, [[-34, -160], [34, -160], [24, -112], [-24, -112]], acc);
      limb(c, [44, -150], [62, -70], 26, 22, tri(sv), rgba(white, 0.4)); limb(c, [62, -70], [58, -2], 22, 26, tri(sv));
      head = [0, -184];
      disc(c, 0, -184, 22, fade(c, -22, -206, 22, -162, white, sv, '#5a646c'));
      poly(c, [[-22, -188], [22, -188], [18, -198], [-18, -198]], deep(acc, 0.2));
    } else {
      limb(c, [-10, -54], [-14, -4], 16, 18, tri(deep(sv, 0.3))); limb(c, [10, -54], [14, -4], 16, 18, tri(sv), rgba(white, 0.4));
      disc(c, 0, -72, 34, fade(c, -34, -106, 34, -38, white, sv, '#5a646c'));
      disc(c, 0, -70, 20, fade(c, -20, -90, 20, -50, light(acc, 0.4), acc, deep(acc, 0.5)));
      for (const sd of [-1, 1]) { limb(c, [sd * 10, -146], [sd * 18, -196], 14, 10, tri(sv)); limb(c, [sd * 12, -150], [sd * 17, -188], 6, 4, tri(acc, 0.3)); }
      head = [0, -128];
      disc(c, 0, -128, 26, fade(c, -26, -154, 26, -102, white, sv, '#5a646c'));
    }
    // LED eyes
    for (const sd of [-1, 1]) { disc(c, head[0] + sd * 9, head[1] - 2, 5, '#0c1016'); if (eyes > 0) disc(c, head[0] + sd * 9, head[1] - 2, 3.5, rgba(light(acc, 0.5), eyes)); }
    if (eyes > 0) add(c, () => glow(c, head[0], head[1] - 2, 46, acc, 0.5 * eyes));
    c.beginPath(); c.arc(head[0], head[1], k === 1 ? 22 : 24, -PI * 0.85, -PI * 0.2); c.strokeStyle = rgba(white, 0.6); c.lineWidth = 3; c.stroke();
    c.restore();
    return [x + head[0] * s * f, y + bob + head[1] * s];
  }
  // Enter: a slim man in a long dark coat. o: { a, step, reach 0-1, face, dissolve 0-1 (into slices and code), t }
  function enterArt(c, x, y, s, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0) return;
    const st = o.step ?? 0, ls = sin(st) * 16, f = o.face ?? 1, rc = o.reach ?? 0;
    const draw = () => {
      limb(c, [-6, -96], [-6 + ls, -4], 14, 11, tri('#1a1c22', 0.3));
      limb(c, [-20, -162], mix([-26, -92], [-30, -96], rc), 12, 10, tri('#1e1e26', 0.3));
      poly(c, [[-26, -166], [26, -166], [30, -60 + 6 * sin(st)], [8, -40], [-28, -44 - 6 * sin(st)]], fade(c, -26, 0, 30, 0, '#4a4a58', '#22222c', '#08080c'));
      poly(c, [[-10, -166], [10, -166], [4, -118], [-4, -118]], fade(c, 0, -166, 0, -118, white, '#d8d8e0', '#8a8a98'));
      line(c, [[24, -164], [28, -62]], rgba(white, 0.35), 2);
      limb(c, [6, -96], [6 - ls, -4], 14, 11, tri('#22242c', 0.35));
      const hand = mix([26, -92], [62, -150], rc);
      limb(c, [20, -162], mix([30, -122], [44, -156], rc), 12, 10, tri('#2a2a34', 0.4)); limb(c, mix([30, -122], [44, -156], rc), hand, 10, 8, tri('#2a2a34', 0.4));
      disc(c, ...hand, 6, '#f4f4f8');
      disc(c, 0, -186, 17, fade(c, -17, -203, 17, -169, '#fbe8dc', '#e0b89c', '#8a6a5a'));
      poly(c, [[-18, -190], [-14, -206], [6, -208], [19, -196], [10, -199], [-6, -196]], '#101014');
      poly(c, [[-4, -190], [16, -190], [15, -184], [-3, -184]], '#0a0a10');
      if (rc > 0.6) add(c, () => glow(c, ...hand, 50, vir, (rc - 0.6) * 2));
    };
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * f, s);
    const dz = o.dissolve || 0;
    if (dz <= 0) draw();
    else {
      for (let k = 0; k < 16; k++) {
        const y0 = -212 + k * 14, sh = (noise(k + 4400) - 0.5) * 80 * dz + 120 * max(0, dz - noise(k + 4401) * 0.5), aa = clamp(1 - (dz - k / 32) * 1.6, 0, 1);
        if (aa <= 0) continue;
        c.save(); c.beginPath(); c.rect(-80, y0, 160, 14); c.clip(); c.translate(sh, 0); c.globalAlpha *= aa; draw(); c.restore();
      }
      c.save(); c.font = '700 13px monospace'; c.textAlign = 'center';
      for (let k = 0; k < 60; k++) {
        const u = clamp(dz * 1.4 - noise(k + 4500) * 0.4, 0, 1);
        if (u <= 0 || u >= 1) continue;
        c.fillStyle = rgba(k % 3 ? vir : lime, 1 - u);
        c.fillText(noise(k + 4502) > 0.5 ? '1' : '0', (noise(k + 4503) - 0.5) * 60 + u * 160 * (noise(k + 4504) - 0.2), -200 + noise(k + 4505) * 200 - u * 120);
      }
      c.restore();
    }
    c.restore();
  }
  // Magenta circuit lines of the Metavirus crawling out from a point, length 0-1.
  function virusCrawl(c, x, y, s, u, seed = 0, n = 14) {
    if (u <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < n; k++) {
      let px = x, py = y, dir = floor(noise(k + seed) * 4);
      const pts = [[px, py]], steps = floor(1 + 9 * u * (0.5 + noise(k + seed + 1)));
      for (let j = 0; j < steps; j++) {
        const L = (8 + 16 * noise(k * 9 + j + seed)) * s;
        px += [L, 0, -L, 0][dir]; py += [0, L, 0, -L][dir]; pts.push([px, py]);
        dir = (dir + (noise(k * 5 + j + seed + 3) > 0.5 ? 1 : 3)) % 4;
      }
      line(c, pts, rgba(vir, 0.35), 5 * s); line(c, pts, rgba('#ffc2d6', 0.9), 1.6 * s);
      disc(c, px, py, 2.6 * s, white);
    }
    c.restore();
  }
  // A power shovel, facing right, tracks on the ground at (x, y), about 150 units tall. o: { a, infect, boom }
  function excavator(c, x, y, s, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0) return;
    const yl = '#f2b21c', bm = o.boom || 0;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    poly(c, [[-118, -34], [52, -34], [64, -16], [52, 0], [-118, 0], [-130, -16]], fade(c, 0, -34, 0, 0, '#4a4e54', '#22252a', '#0a0b0d'));
    for (let w = 0; w < 7; w++) disc(c, -108 + w * 26, -16, 9, fade(c, 0, -25, 0, -7, '#8a9096', '#3a3e44', '#15171a'));
    plate(c, [[-112, -78], [36, -78], [36, -36], [-112, -36]], yl, 0.3);
    plate(c, [[-124, -74], [-100, -74], [-100, -40], [-124, -40]], deep(yl, 0.25));
    poly(c, [[-112, -40], [36, -40], [36, -36], [-112, -36]], '#1a1a1a');
    plate(c, [[-12, -132], [36, -132], [40, -78], [-12, -78]], yl, 0.3);
    poly(c, [[-6, -126], [30, -126], [33, -84], [-6, -84]], fade(c, -6, -126, 33, -84, '#d8ecff', '#5a8ab4', '#1a3048'));
    line(c, [[-2, -122], [12, -90]], rgba(white, 0.6), 2);
    limb(c, [-60, -78], [-60, -116], 8, 7, tri('#6a6e74'));
    const elbow = [100, -168 + 30 * bm], bucket = [154 - 10 * bm, -62 + 20 * bm];
    limb(c, [24, -86], elbow, 24, 18, tri(yl), rgba(white, 0.4));
    limb(c, elbow, bucket, 17, 14, tri(yl), rgba(white, 0.4));
    limb(c, [34, -100], [82, -150 + 26 * bm], 6, 5, tri('#d8dde2', 0.3));
    plate(c, [[bucket[0] - 18, bucket[1] - 14], [bucket[0] + 22, bucket[1] - 10], [bucket[0] + 26, bucket[1] + 26], [bucket[0] - 6, bucket[1] + 32]], '#8a8e94', 0.3);
    for (let k = 0; k < 4; k++) poly(c, [[bucket[0] - 4 + k * 8, bucket[1] + 30], [bucket[0] + 2 + k * 8, bucket[1] + 30], [bucket[0] + k * 8, bucket[1] + 40]], '#3a3e44');
    c.restore();
    if (o.infect > 0) virusCrawl(c, x + 10 * s, y - 100 * s, s, o.infect, 3, 18);
  }
  // The Metaloid (and, scaled up, its Megazord): tread feet, yellow armour with hazard stripes, a cab for a chest, a
  // shovel bucket for one hand and a claw for the other, magenta windows for eyes. About 250 units tall. o: { a, step,
  // swing (bucket arm raised 0-1), giant, hot (eye flare), t }
  function shovelloid(c, x, y, s, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0) return;
    const yl = o.giant ? '#e8a414' : '#f2b21c', dk = '#2a2c30', st = o.step ?? 0, sw = o.swing ?? 0, ls = sin(st) * 14;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    const stripe = (x0, y0, w, h) => { if (WIRE) return; c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip(); box(c, x0, y0, w, h, '#1a1a1a'); for (let k = -4; k < w / 10 + 4; k++) poly(c, [[x0 + k * 14, y0 + h], [x0 + k * 14 + 7, y0 + h], [x0 + k * 14 + 7 + h, y0], [x0 + k * 14 + h, y0]], yl); c.restore(); };
    // far leg and arm (the claw)
    plate(c, [[-40 + ls, -100], [-14 + ls, -100], [-12 + ls, -30], [-42 + ls, -30]], deep(yl, 0.3));
    plate(c, [[-54 + ls, -32], [-6 + ls, -32], [0 + ls, 0], [-60 + ls, 0]], dk);
    plate(c, [[-70, -196], [-46, -196], [-56, -120], [-80, -122]], deep(yl, 0.3));
    plate(c, [[-86, -126], [-54, -124], [-58, -96], [-74, -84], [-92, -100]], '#6a6e74');
    // body: hips, the cab chest, shoulders
    plate(c, [[-46, -120], [46, -120], [40, -92], [-40, -92]], dk);
    stripe(-44, -124, 88, 10);
    plate(c, [[-54, -214], [54, -214], [46, -124], [-46, -124]], yl, 0.35);
    plate(c, [[-30, -202], [30, -202], [26, -150], [-26, -150]], '#2a1820');
    poly(c, [[-26, -198], [26, -198], [22, -156], [-22, -156]], fade(c, 0, -198, 0, -156, '#ff8ab0', vir, virD));
    plate(c, [[-62, -222], [-30, -222], [-34, -196], [-66, -196]], deep(yl, 0.15));
    plate(c, [[62, -222], [30, -222], [34, -196], [66, -196]], yl, 0.3);
    if (o.giant) for (const sd of [-1, 1]) plate(c, [[sd * 40, -250], [sd * 52, -250], [sd * 50, -214], [sd * 38, -214]], '#5a5e64');
    // head: a small cab with two magenta windows
    plate(c, [[-20, -256], [20, -256], [24, -222], [-24, -222]], yl, 0.3);
    for (const sd of [-1, 1]) poly(c, [[sd * 4, -248], [sd * 18, -248], [sd * 17, -232], [sd * 4, -232]], vir);
    if (!WIRE) add(c, () => { glow(c, 0, -240, 40 + 60 * (o.hot || 0), vir, 0.35 + 0.5 * (o.hot || 0)); glow(c, 0, -176, 40, vir, 0.25); });
    // near leg
    plate(c, [[14 - ls, -100], [40 - ls, -100], [42 - ls, -30], [12 - ls, -30]], yl, 0.3);
    stripe(14 - ls, -70, 26, 10);
    plate(c, [[2 - ls, -32], [54 - ls, -32], [60 - ls, 0], [-4 - ls, 0]], dk);
    // near arm: the boom and its bucket, raised by swing
    const el = mix([84, -150], [96, -250], sw), hd = mix([112, -96], [150, -290], sw);
    plate(c, [[48, -210], [70, -210], el, [el[0] - 20, el[1] + 4]], yl, 0.3);
    plate(c, [[el[0] - 10, el[1] - 8], [el[0] + 12, el[1]], [hd[0] + 4, hd[1]], [hd[0] - 12, hd[1] - 6]], yl, 0.3);
    plate(c, [[hd[0] - 24, hd[1] - 16], [hd[0] + 28, hd[1] - 12], [hd[0] + 32, hd[1] + 30], [hd[0] - 10, hd[1] + 36]], '#8a8e94', 0.3);
    for (let k = 0; k < 5; k++) poly(c, [[hd[0] - 8 + k * 8, hd[1] + 34], [hd[0] - 2 + k * 8, hd[1] + 34], [hd[0] - 4 + k * 8, hd[1] + 46]], WIRE ? 'rgba(0,0,0,0)' : '#3a3e44');
    if (!WIRE) {   // the Metavirus veins
      c.save(); c.globalCompositeOperation = 'lighter';
      for (const pts of [[[-40, -200], [-20, -200], [-20, -170]], [[40, -190], [30, -190], [30, -140], [10, -140]], [[-30, -150], [-30, -130], [-10, -130]], [[24, -90], [24, -60], [34, -60]]]) { line(c, pts, rgba(vir, 0.4), 5); line(c, pts, rgba('#ffc2d6', 0.85), 1.5); }
      c.restore();
    }
    c.restore();
  }
  // CB-01: a red high-speed vehicle with a cheetah's face for a nose, facing right, about 300 by 110 units, wheels on
  // y. Returns the nose's two aerial mounts.
  function cb01(c, x, y, s, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0) return null;
    const rd = '#d82a26', sv = '#c8d0d8';
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * (o.face ?? 1), s);
    if (o.lights > 0) add(c, () => { glow(c, 150, -40, 220, '#fff4d0', 0.6 * o.lights); });
    for (const wx of [-96, 80]) disc(c, wx + 10, -24, 22, fade(c, 0, -46, 0, -2, '#5a5e64', '#1e2024', '#050607'));
    plate(c, [[-150, -40], [-120, -86], [10, -96], [70, -86], [140, -64], [158, -36], [150, -14], [-150, -14]], rd, 0.35);
    plate(c, [[-118, -84], [-30, -94], [-20, -60], [-120, -58]], sv, 0.3);
    poly(c, [[-20, -92], [52, -86], [66, -66], [-14, -62]], fade(c, -20, -92, 66, -62, '#e2f2ff', '#4a7aa8', '#0e1c2c'));
    line(c, [[-10, -88], [30, -66]], rgba(white, 0.6), 2);
    plate(c, [[96, -68], [140, -62], [156, -38], [110, -30]], deep(rd, 0.2));
    poly(c, [[118, -56], [142, -52], [146, -44], [122, -46]], '#fff6d0');
    poly(c, [[148, -32], [158, -34], [156, -22], [146, -22]], '#1a1a1a');
    line(c, [[-140, -44], [130, -44]], rgba(lime, 0.9), 3);
    if (!WIRE) { c.fillStyle = rgba(white, 0.85); c.font = '900 16px monospace'; c.textAlign = 'left'; c.fillText('CB-01', -100, -24); }
    for (const wx of [-96, 80]) { disc(c, wx, -18, 24, fade(c, 0, -42, 0, 6, '#6a6e74', '#202226', '#050607')); disc(c, wx, -18, 10, fade(c, 0, -28, 0, -8, white, sv, '#5a646c')); }
    c.restore();
    const F = o.face ?? 1;
    return [[x + 104 * s * F, y - 70 * s], [x + 124 * s * F, y - 66 * s]];
  }
  // Go-Buster Ace in its animal form: a red mechanical cheetah. leap 0-1 stretches it out; o: { a, leap, face, t }
  function aceCheetah(c, x, y, s, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0) return;
    const rd = '#d82a26', sv = '#c8d0d8', lp = o.leap ?? 0, run = o.t || 0;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * (o.face ?? 1), s);
    const body = [[-120, -110], [40, -132], [110, -118], [120, -86], [30, -70], [-110, -72]];
    const st = lp > 0.5 ? 0 : sin(run * 8) * 0.4;
    const legs = [[-90, -80, -140 * lp - 30, -10 + 30 * lp], [-70, -80, -110 * lp - 10, -6 + 20 * lp], [70, -84, 150 * lp + 40, -30 - 40 * lp], [90, -90, 170 * lp + 60, -40 - 50 * lp]];
    legs.forEach(([hx, hy, fx, fy], j) => { const kn = [lerp(hx, fx, 0.5) + (j < 2 ? 18 : -18) + 30 * st, lerp(hy, fy, 0.5) + 10]; const cols = j % 2 ? tri(rd) : tri(deep(rd, 0.3)); limb(c, [hx, hy], kn, 22, 16, cols); limb(c, kn, [fx, fy], 16, 12, j % 2 ? tri(sv) : tri(deep(sv, 0.3))); });
    plate(c, body, rd, 0.4);
    plate(c, [[-80, -106], [20, -124], [30, -104], [-70, -90]], sv, 0.3);
    for (let k = 0; k < 6; k++) disc(c, -60 + k * 22, -96 + 4 * sin(k), 4.5, '#2a1414');
    limb(c, [-118, -100], [-180 - 20 * lp, -150 + 40 * sin(run * 3)], 12, 6, tri(rd));
    plate(c, [[96, -150], [150, -150], [176, -120], [150, -98], [104, -104]], rd, 0.35);
    poly(c, [[150, -112], [178, -118], [176, -106]], '#1a1a1a');
    poly(c, [[130, -138], [150, -136], [148, -128], [130, -130]], '#fff2b0');
    for (const sd of [0, 1]) poly(c, [[102 + sd * 16, -150], [108 + sd * 16, -170], [116 + sd * 16, -150]], deep(rd, 0.2));
    add(c, () => glow(c, 140, -133, 40, '#fff2b0', 0.8));
    c.restore();
  }
  // A motorcycle (the cheetah partner's bike form) with a rider in a red jacket; lean tilts it.
  function bike(c, x, y, s, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(o.lean || 0); c.scale(s * (o.face ?? 1), s);
    for (const wx of [-58, 58]) { disc(c, wx, -26, 26, fade(c, 0, -52, 0, 0, '#5a5e64', '#1a1c20', '#050607')); disc(c, wx, -26, 11, fade(c, 0, -37, 0, -15, white, '#c8d0d8', '#5a646c')); }
    plate(c, [[-70, -50], [-20, -76], [40, -78], [76, -56], [60, -36], [-60, -36]], '#c8d0d8', 0.35);
    plate(c, [[-10, -84], [44, -86], [66, -62], [10, -56]], '#d82a26', 0.4);
    for (const sd of [-1, 1]) poly(c, [[50 + sd * 6, -86], [56 + sd * 6, -102], [62 + sd * 6, -84]], '#a01a18');
    poly(c, [[64, -70], [80, -66], [78, -58], [62, -60]], '#fff6d0');
    add(c, () => glow(c, 82, -64, 70, '#fff6d0', 0.6));
    // the rider, crouched
    c.globalAlpha *= o.rider ?? 1;
    limb(c, [-14, -96], [18, -68], 18, 14, tri('#22222a', 0.35)); limb(c, [18, -68], [10, -40], 14, 12, tri('#22222a', 0.35));
    poly(c, [[-30, -150], [8, -150], [22, -102], [-20, -96]], fade(c, -30, 0, 22, 0, light('#7a1c1a', 0.4), '#7a1c1a', '#2a0808'));
    limb(c, [0, -142], [40, -92], 12, 10, tri('#7a1c1a', 0.4));
    disc(c, 10, -164, 17, fade(c, -7, -181, 27, -147, '#3a3e44', '#14161a', '#000000'));
    line(c, [[0, -168], [24, -164]], rgba(white, 0.5), 2);
    c.restore();
  }
  // A child in a winter coat, from behind; col tints the scarf.
  function child(c, x, y, s, col, a = 1) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    limb(c, [-6, -50], [-7, -2], 11, 9, tri('#1c2230', 0.3)); limb(c, [6, -50], [7, -2], 11, 9, tri('#1c2230', 0.3));
    poly(c, [[-20, -98], [20, -98], [24, -44], [-24, -44]], fade(c, -24, 0, 24, 0, '#5a6478', '#2a3244', '#0e121c'));
    poly(c, [[-15, -102], [15, -102], [13, -94], [-13, -94]], deep(col, 0.25));
    disc(c, 0, -116, 15, fade(c, -15, -131, 15, -101, '#3a3028', '#1e1814', '#0a0806'));
    c.restore();
  }

  // ---- The countdown: seven-segment digits in a lime panel; the target lock. ----
  const SEGS = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abfgcd'];
  function digit(c, x, y, h, d, col, dim) {
    const w = h * 0.52, t = h * 0.13, hh = h / 2;
    const S = { a: [[x + t, y], [x + w - t, y]], b: [[x + w, y + t], [x + w, y + hh - t]], c: [[x + w, y + hh + t], [x + w, y + h - t]], d: [[x + t, y + h], [x + w - t, y + h]], e: [[x, y + hh + t], [x, y + h - t]], f: [[x, y + t], [x, y + hh - t]], g: [[x + t, y + hh], [x + w - t, y + hh]] };
    const on = SEGS[d] || '';
    for (const k of 'abcdefg') line(c, S[k], on.includes(k) ? col : dim, t);
  }
  // The transfer panel: a title, MM:SS and a bar of ticks. secs may be fractional; hot flashes it at zero.
  function clockHud(c, x, y, s, secs, title, a = 1, o = {}) {
    if (a <= 0 || s <= 0) return;
    const sec = max(0, secs), mm = floor(sec / 60), ss = floor(sec % 60), col = o.col || lime, W = 300, H = 120;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    if (o.build != null && o.build < 1) { c.beginPath(); c.rect(-W / 2 - 20, -H / 2 - 20, W + 40, (H + 40) * o.build); c.clip(); }
    poly(c, rect4(-W / 2, -H / 2, W, H), rgba('#06140a', 0.62));
    c.strokeStyle = rgba(col, 0.9); c.lineWidth = 3;
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.beginPath(); c.moveTo(sx * W / 2, sy * (H / 2 - 24)); c.lineTo(sx * W / 2, sy * H / 2); c.lineTo(sx * (W / 2 - 30), sy * H / 2); c.stroke(); }
    c.fillStyle = rgba(col, 0.95); c.font = '900 17px monospace'; c.textAlign = 'center'; c.fillText(title, 0, -H / 2 + 24);
    c.save(); c.transform(1, 0, -0.1, 1, 0, 0);
    const dim = rgba(col, 0.12), hot = o.hot ? (0.5 + 0.5 * sin(o.t * 18)) : 1, dc = tint(col, white, 0.25 * hot);
    const dd = [floor(mm / 10) % 10, mm % 10, floor(ss / 10), ss % 10], hgt = 56, xs = [-118, -78, 22, 62];
    dd.forEach((d, j) => digit(c, xs[j], -22, hgt, d, dc, dim));
    disc(c, -6, -6, 4.5, dc); disc(c, -10, 20, 4.5, dc);
    c.restore();
    const ticks = 30, lit = o.bar ?? clamp(sec / (o.of || 180), 0, 1);
    for (let k = 0; k < ticks; k++) box(c, -W / 2 + 14 + k * ((W - 28) / ticks), H / 2 - 14, (W - 28) / ticks - 3, 6, k / ticks < lit ? rgba(col, 0.9) : rgba(col, 0.15));
    add(c, () => glow(c, 0, 0, W * 0.8, col, 0.12 + 0.2 * (o.flash || 0)));
    c.restore();
  }
  // The key's target lock: a ring, crosshair ticks and four corner brackets that close in; u 0 open, 1 locked.
  function reticle(c, x, y, r, u, a = 1, col = lime) {
    if (a <= 0 || r <= 0) return;
    c.save(); c.globalAlpha *= a; c.globalCompositeOperation = 'lighter';
    const e = ease(clamp(u, 0, 1)), R = r * (1 + 1.8 * (1 - e)), rot = (1 - e) * 0.7;
    ring(c, x, y, r * (0.78 + 0.22 * e), rgba(col, 0.85), 3);
    for (let k = 0; k < 4; k++) {
      const an = rot + k * PI / 2 + PI / 4, cp = polar(x, y, an, R * 1.25), l = r * 0.45;
      line(c, [polar(...cp, an + PI * 0.75, l), cp, polar(...cp, an - PI * 0.75, l)], rgba(col, 0.95), 4);
      const ax = rot + k * PI / 2;
      line(c, [polar(x, y, ax, r * 0.55), polar(x, y, ax, r * (0.95 + 0.5 * (1 - e)))], rgba(col, 0.9), 3);
    }
    if (e > 0.85) { disc(c, x, y, 4, rgba(white, (e - 0.85) / 0.15)); glow(c, x, y, r * 1.6, col, (e - 0.85) * 3); }
    c.restore();
  }
  // Scene changes: the screen's corner brackets close on the centre, lock with a lime flash, and open on the new shot.
  function lockCuts(c, X, Y, t, cuts) {
    for (const ct of cuts) {
      const close = rise(t, ct - 0.42, ct - 0.02), open = 1 - rise(t, ct + 0.02, ct + 0.5), u = t < ct ? close : open;
      if (u <= 0.01 || t < ct - 0.5 || t > ct + 0.6) continue;
      c.save(); c.globalCompositeOperation = 'lighter';
      const bw = lerp(X * 1.02, 150, ease(u)), bh = lerp(Y * 1.02, 110, ease(u)), l = lerp(140, 46, u);
      c.strokeStyle = rgba(lime, 0.95); c.lineWidth = 5;
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.beginPath(); c.moveTo(sx * bw, sy * (bh - l)); c.lineTo(sx * bw, sy * bh); c.lineTo(sx * (bw - l), sy * bh); c.stroke(); }
      if (u > 0.6) { ring(c, 0, 0, 70 + 40 * (1 - u), rgba(lime, (u - 0.6) * 2), 3); line(c, [[-30, 0], [30, 0]], rgba(lime, u), 2); line(c, [[0, -30], [0, 30]], rgba(lime, u), 2); }
      c.restore();
      const fl = gate(t, ct - 0.08, ct - 0.02, ct + 0.02, ct + 0.14);
      if (fl > 0) full(c, X, Y, rgba('#eaffd8', fl * 0.85));
    }
  }
  // A caption in the corner, typed in.
  function caption(c, X, Y, text, u, a = 1) {
    if (a <= 0 || u <= 0) return;
    const n = floor(text.length * clamp(u, 0, 1));
    c.save(); c.globalAlpha *= a; c.font = '900 26px monospace'; c.textAlign = 'left'; c.fillStyle = rgba(lime, 0.95);
    c.fillText(text.slice(0, n) + (frac(u * 6) < 0.5 && u < 1.2 ? '_' : ''), -X + 50, -Y + 70);
    c.restore();
  }
  // The key in its corner: the lock ring glows and the three marks light.
  function keyLight(c, kp, kz, t, lit, a = 1) {
    if (a <= 0) return;
    add(c, () => {
      glow(c, kp[0], kp[1] + 10 * kz, 150 * kz * (1 + 0.1 * sin(t * 2)), lime, 0.3 * a);
      for (let j = 0; j < 3; j++) if (lit[j] > 0) { const mp = markAt(...kp, kz, j); glow(c, ...mp, 30 + 20 * lit[j], TEAM[j].g, min(1, lit[j]) * a); disc(c, ...mp, 3.5, rgba(white, min(1, lit[j]) * a)); }
    });
  }
  // Hyper Space: a tear in the sky, glass at its edges; inside, a mirror city hung upside down in violet, lines
  // running to an upside-down horizon, and (o.lab) the lost lab with two still shapes behind its windows.
  function tear(c, x, y, w, h, open, t, o = {}) {
    if (open <= 0) return;
    const n = 28, pts = [];
    for (let k = 0; k < n; k++) { const an = k / n * tau, jag = 0.82 + 0.3 * noise(k + 5100) + 0.06 * sin(t * 3 + k); pts.push([x + cos(an) * w * open * jag, y + sin(an) * h * open * (0.7 + 0.3 * jag)]); }
    c.save();
    poly(c, pts, fade(c, x, y - h, x, y + h, '#3a1a6a', '#14082e', '#05020c'));
    c.clip();
    // the mirror world: an upside-down horizon near the top, lines fanning from it, towers hanging down
    const hz = y - h * open * 0.35;
    c.strokeStyle = rgba(vio, 0.45); c.lineWidth = 1.2; c.beginPath();
    for (let k = -12; k <= 12; k++) { c.moveTo(x + k * w * 0.05, hz); c.lineTo(x + k * w * 0.42, y + h * 1.4); }
    for (let k = 1; k < 9; k++) { const yy = hz + (h * 1.6) * (k * k) / 64; c.moveTo(x - w * 2, yy); c.lineTo(x + w * 2, yy); }
    c.stroke();
    for (let k = 0; k < 16; k++) {
      const bx = x + (noise(k + 5200) - 0.5) * w * 1.8, bw = w * (0.04 + 0.06 * noise(k + 5201)), bh = h * open * (0.15 + 0.35 * noise(k + 5202));
      poly(c, rect4(bx - bw / 2, hz, bw, bh), fade(c, bx, hz, bx, hz + bh, rgba('#5a3a9a', 0.85), rgba('#2a1650', 0.6), rgba('#120830', 0.2)), rgba(vio, 0.5), 1);
    }
    if (o.lab > 0) {   // the lost lab: a block and a dome, hung upside down, and two still shapes in its windows
      c.save(); c.globalAlpha *= o.lab; c.translate(x + w * 0.08, hz); c.scale(w / 420, w / 420);
      poly(c, rect4(-120, 0, 240, 90), fade(c, 0, 0, 0, 90, '#8a7ac0', '#4a3a7a', '#1a1030'), rgba(white, 0.4), 1.2);
      c.beginPath(); c.ellipse(0, 90, 70, 50, 0, 0, PI); c.fillStyle = fade(c, 0, 90, 0, 140, '#9a8ad0', '#4a3a7a', '#1a1030'); c.fill();
      for (let k = 0; k < 6; k++) poly(c, rect4(-104 + k * 36, 22, 24, 28), k === 2 || k === 3 ? rgba('#c8f0ff', 0.55) : rgba('#2a1a4a', 0.9));
      for (const k of [2, 3]) { const sx = -104 + k * 36 + 12; disc(c, sx, 30, 5, rgba('#1a1028', 0.95)); poly(c, [[sx - 6, 34], [sx + 6, 34], [sx + 5, 50], [sx - 5, 50]], rgba('#1a1028', 0.95)); add(c, () => glow(c, sx, 40, 14, white, 0.12 + 0.1 * sin(t * 2 + k))); }
      c.restore();
    }
    if (o.wire > 0) { c.save(); c.globalAlpha *= o.wire * (0.6 + 0.4 * gate(frac(t * 2.3), 0, 0.1, 0.5, 0.7)); WIRE = { col: vio, a: 0.9, w: 1.6 }; shovelloid(c, x, y + h * 0.6 * open, h * open / 300, { giant: true }); WIRE = null; c.restore(); }
    c.restore();
    // the glass edge: shards catching the light
    c.save(); c.globalCompositeOperation = 'lighter';
    line(c, [...pts, pts[0]], rgba('#d8c8ff', 0.8), 3); line(c, [...pts, pts[0]], rgba(vio, 0.35), 12);
    for (let k = 0; k < n; k += 2) { const p = pts[k], q = polar(x, y, k / n * tau, w * open * 1.25); poly(c, [p, mix(p, q, 0.6), pts[(k + 1) % n]], rgba('#e8e0ff', 0.12 + 0.1 * sin(t * 4 + k)), rgba(white, 0.35), 1); }
    c.restore();
  }

  // ================================= ACT 1: Transfer Countdown (49 s) =================================
  // Thirteen years ago, on a snowy night, the research centre folds into a ring of light and is gone, leaving three
  // small shapes in the snow; now, on a clear winter morning, Enetron lights the lines under the city; Buglers drain a
  // tank; Enter infects a power shovel and it stands up as Shovelloid; a transfer countdown opens over the skyline as an
  // outline flickers in a tear far up in the sky; the three robot partners; the Morphin Brace close up, then Blue and
  // Yellow change; Red arrives through the morning traffic on his partner's bike form and changes; on the centre's
  // console three lamps light and two never do; the tower's beam reaches the key and the lock closes on it.
  const sz = (P, q, H, art = 215) => P.f * H / q[2] / art;     // a figure H world units tall, art units tall at s = 1
  const clock1 = t => 180 - max(0, t - 25.8) * 2.2;            // the transfer countdown through Act 1 (to 126 s)
  function world(b, P, X, Y, t, o = {}) {
    skyBack(b, X, Y, P, o.sky || SKIES.winter, { sun: o.sun || [1.15, 0.12], sunC: o.sunC, clouds: o.clouds ?? 1, stars: o.stars });
    ground(b, P, o.ground || ['#6e7882', '#98a2ac', '#dfe5ea']);
    roads(b, P, o.road);
    gridLines(b, P, o.R ?? 7000, t, o.lines ?? 1);
    pipeDraw(b, P, t, o.pipes ?? 1);
    const items = [], fog = [o.fogC || '#eef2f5', 2500, 12000];
    if (o.city !== false) cityItems(items, b, P, X, Y, o.look || { lit: 0.15 }, o.far || 9000);
    if (o.tanks !== false) tankItems(items, b, P, { t, glow: o.tankGlow ?? 0.6, fog, skip: o.skipTank });
    if (o.tower !== false) towerItem(items, b, P, { t, core: o.core ?? 1, surge: o.surge || 0, fog, noMast: o.noMast });
    if (o.items) o.items(items);
    paint(items);
    haze(b, X, P, o.hazeC || '#f4efe6', o.haze ?? 0.6, 140);
  }

  // 1. Thirteen years ago (0 to 8 s).
  function scFlash(b, c, t, S) {
    const { X, Y, f } = S, u = phase(t, 0, 8);
    const P = aim([-260 + 110 * u, 80 - 20 * u, -1050 + 280 * u], [0, 120, 0], 0, { f });
    skyBack(b, X, Y, P, SKIES.night, { stars: 1 });
    ground(b, P, ['#c8d6ec', '#7a8cb0', '#2a3a5e']);
    const hz = P.horizon;
    b.beginPath(); b.moveTo(-X * 1.8, hz + 6);
    for (let k = 0; k <= 90; k++) b.lineTo(-X * 1.8 + k * X * 3.6 / 90, hz + 2 - (6 + 24 * noise(k + 600)) * (k % 2 ? 1 : 0.35));
    b.lineTo(X * 1.8, hz + 6); b.closePath(); b.fillStyle = '#0c1424'; b.fill();
    const fold = rise(t, 3.6, 5.6), gone = rise(t, 5.2, 5.7), C = [0, 90, 0];
    const xf = p => {
      const k = 1 - fold, dy = p[1] - C[1], tw = fold * 2.6 * (0.5 + dy / 240), dx = (p[0] - C[0]) * k, dz = (p[2] - C[2]) * k;
      return [C[0] + dx * cos(tw) - dz * sin(tw), C[1] + dy * k * (1 + fold * 1.4), C[2] + dx * sin(tw) + dz * cos(tw)];
    };
    if (gone < 1) {
      const fc = [], a = 1 - gone;
      boxFaces([-260, 260, 0, 150, -110, 110], '#8a94a8', { xf, top: '#e8eef8', a }, fc);
      boxFaces([260, 430, 0, 90, -80, 60], '#7a8498', { xf, top: '#e8eef8', a }, fc);
      boxFaces([-420, -260, 0, 70, -70, 70], '#7a8498', { xf, top: '#e8eef8', a }, fc);
      cylFaces({ c: [0, 150, 0], r: 120, h: 80, n: 14, col: '#9aa4b8', taper: 0.35, xf, top: '#f0f4fa', a }, fc);
      for (let k = 0; k < 8; k++) fc.push({ p: [[-232 + k * 58, 50, -111], [-202 + k * 58, 50, -111], [-202 + k * 58, 92, -111], [-232 + k * 58, 92, -111]].map(xf), col: '#ffd890', ctr: xf([0, 70, 0]), em: 0.3 * a, emc: '#ffc860', er: 40, a });
      drawFaces(b, P, fc, { k: 0.75 });
    }
    // the ring of light that takes it: a spinning hoop that shrinks to a point, with arcs and a flash
    const ringA = gate(t, 3.1, 3.7, 5.3, 6.3), q = P.proj(C);
    if (ringA > 0 && q) add(b, () => {
      const R = P.f * lerp(560, 30, rise(t, 3.6, 5.5)) / q[2];
      for (let r = 0; r < 3; r++) {
        b.save(); b.translate(q[0], q[1]); b.rotate(t * (1.5 + r) * (r % 2 ? -1 : 1)); b.scale(1, 0.32 + 0.1 * r);
        ring(b, 0, 0, R * (1 + 0.08 * r), rgba([white, lime, vio][r], 0.8 * ringA), 4 + 3 * (2 - r));
        b.restore();
      }
      glow(b, q[0], q[1], R * 1.6, '#d8ecff', 0.6 * ringA);
      for (let k = 0; k < 10; k++) {
        const an = noise(k + 640 + floor(t * 12)) * tau, p = [q[0] + cos(an) * R, q[1] + sin(an) * R * 0.4];
        const pts = [p]; for (let j = 1; j < 6; j++) pts.push([lerp(p[0], q[0], j / 6) + (noise(k * 7 + j + floor(t * 20)) - 0.5) * 30, lerp(p[1], q[1], j / 6) + (noise(k * 3 + j + 9) - 0.5) * 30]);
        line(b, pts, rgba(k % 2 ? vio : white, 0.8 * ringA), 2);
      }
      for (let k = 0; k < 8; k++) box(b, -X * 1.8, q[1] - 200 + noise(k + floor(t * 15) + 660) * 400, X * 3.6, 3, rgba(lime, 0.25 * ringA));
    });
    const fl = gate(t, 5.35, 5.5, 5.6, 6.6);
    if (fl > 0) full(b, X, Y, rgba('#eef6ff', fl));
    // snow, and the three left behind
    motes(c, X, Y, t, 200, white, 0.85, 0, 1, 1.1);
    const kA = rise(t, 6.0, 6.9);
    [[-110, '#2763d6'], [-30, '#dd2e28'], [60, '#f0c01a']].forEach(([dx, col], j) => {
      const s = S.wide ? 1.5 : 1.3, x = -X * 0.15 + dx * s, y = Y * 0.98 + j * 6;
      child(c, x, y, s * (j === 2 ? 0.86 : 1), col, kA);
      const br = frac(t * 0.6 + j * 0.3);
      if (kA > 0) disc(c, x + 6 * s, y - 128 * s - br * 30 * s, (4 + 10 * br) * s, rgba(white, 0.25 * (1 - br) * kA));
    });
    caption(c, X, Y, '13 YEARS AGO', rise(t, 0.8, 2.6), 1 - rise(t, 7.2, 7.8));
  }

  // 2. Now: the city on a winter morning, the lines under the streets lighting out from the tower (8 to 14 s).
  function scCity(b, c, t, S) {
    const { X, Y, f } = S, u = ease(phase(t, 8, 14.2));
    const P = aim(mix3([-5600, 3600, -4600], [-2200, 1000, -1500], u), mix3([0, 400, 2800], [0, 900, 2400], u), -0.08 * (1 - u), { f });
    b.save(); b.rotate(P.roll);
    world(b, P, X, Y, t, { R: 7500 * rise(t, 9, 13.6), pipes: rise(t, 9, 11), tankGlow: 0.3 + 0.4 * rise(t, 9, 11), core: 0.4 + 0.6 * rise(t, 8.5, 10), far: 10000 });
    b.restore();
    motes(c, X, Y, t, 90, white, 0.45, 40, 0.6, 0.8);
    caption(c, X, Y, 'NOW · ENETRON CITY', rise(t, 8.6, 10.4), 1 - rise(t, 13.2, 13.8));
  }

  // 3. The theft: Buglers drain a tank with hoses into glowing canisters (14 to 19 s).
  function scTheft(b, c, t, S) {
    const { X, Y, f } = S, u = phase(t, 14, 19), T0 = TANKS[0];
    const dir = unit([0.72, 0, -0.69]), lat = [-dir[2], 0, dir[0]], V = [T0.p[0] + dir[0] * T0.r, 50, T0.p[2] + dir[2] * T0.r];
    const at3 = (d, l, y = 0) => [V[0] + dir[0] * d + lat[0] * l, y, V[2] + dir[2] * d + lat[2] * l];
    const cam = at3(165 - 25 * u, -40 + 50 * u, 18);
    const P = aim(cam, at3(10, 60, 44), 0.02, { f: f * 0.9 });
    const rack = at3(75, 75), van = at3(55, 175);
    world(b, P, X, Y, t, { items: items => {
      items.push({ d: depthKey(P, van), draw: () => drawFaces(b, P, boxFaces([van[0] - 34, van[0] + 34, 2, 40, van[2] - 70, van[2] + 70], '#4a5058', { top: '#e8ecf0' })) });
    } });
    // the hose: from the tank's valve, sagging to the rack, beads of Enetron running down it
    const hose = projAll(P, Array.from({ length: 13 }, (_, j) => { const w = j / 12; return [lerp(V[0], rack[0], w), lerp(V[1], 28, w) - 26 * sin(w * PI), lerp(V[2], rack[2], w)]; }), 4);
    if (hose) {
      const w = clamp(P.f * 7 / hose[0][2], 1, 12);
      line(c, hose.map(xy), '#1a1c20', w); line(c, hose.map(xy), rgba('#5a6068', 0.8), w * 0.4);
      add(c, () => { for (let j = 0; j < 9; j++) { const s = frac(j / 9 + t * 0.6), i = s * (hose.length - 1), p = mix(xy(hose[floor(i)]), xy(hose[min(hose.length - 1, floor(i) + 1)]), frac(i)); glow(c, p[0], p[1], w * 2.5, lime, 0.9); } });
      const vq = P.proj(V);
      if (vq) add(c, () => glow(c, vq[0], vq[1], w * 6, lime, 0.7 + 0.3 * sin(t * 9)));
    }
    // the rack of canisters filling, the carriers, the two at the valve
    const figs = [];
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) { const p = [rack[0] + (k - 1.5) * 26, 0, rack[2] + (r - 1) * 26]; figs.push({ p, draw: (q, s) => canister(c, q[0], q[1], s * 0.9, frac(t * 0.3 + r * 0.2 + k * 0.1) < 0.6 ? 1 : 0.3) }); }
    [[-24, 14], [26, -6]].forEach(([ox, oz], j) => figs.push({ p: [V[0] + dir[0] * 40 + ox * dir[2], 0, V[2] + dir[2] * 40 - ox * dir[0] + oz], draw: (q, s) => bugler(c, q[0], q[1], s * 215 / 215, { step: 0.4 * sin(t * 2 + j), carry: true, face: j ? -1 : 1 }) }));
    for (let j = 0; j < 4; j++) {
      const w = frac(t * 0.22 + j * 0.25), back = w > 0.5, ww = back ? (1 - w) * 2 : w * 2, p = mix3([rack[0] + 40, 0, rack[2] - 10 + j * 8], [van[0] - 40, 0, van[2] + 20 - j * 10], ease(ww));
      figs.push({ p, draw: (q, s) => { bugler(c, q[0], q[1], s, { step: t * 7 + j, face: back ? -1 : 1, carry: !back }); if (!back) canister(c, q[0] + 18 * s, q[1] - 96 * s, s * 0.9, 1); } });
    }
    const drawn = figs.map(fg => ({ fg, q: P.proj(fg.p) })).filter(e => e.q).sort((a2, b2) => b2.q[2] - a2.q[2]);
    for (const e of drawn) e.fg.draw(e.q, sz(P, e.q, 24));
    motes(c, X, Y, t, 70, white, 0.4, 80, 0.7, 0.8);
  }

  // 4. Enter infects a power shovel; it stands up as Shovelloid (19 to 24.5 s).
  const YARD = [150, 0, 120];
  function scEnter(b, c, t, S) {
    const { X, Y, f } = S, u = phase(t, 19, 24.5);
    const E = [YARD[0] + 40, 0, YARD[2] + 40];
    const P = aim([E[0] - 125 + 30 * u, 20, E[2] - 130 + 10 * u], [E[0] - 20, 28 + 12 * rise(t, 23, 24.3), E[2]], 0, { f });
    world(b, P, X, Y, t, {});
    const eq = P.proj(E);
    // cones and a barrier round the yard
    for (let k = 0; k < 7; k++) {
      const q = P.proj([E[0] - 100 + k * 34, 0, E[2] - 50 + 24 * sin(k * 1.7)]);
      if (!q) continue;
      const s = P.f * 9 / q[2];
      poly(c, [[q[0] - s * 0.5, q[1]], [q[0] + s * 0.5, q[1]], [q[0] + s * 0.12, q[1] - s * 1.6], [q[0] - s * 0.12, q[1] - s * 1.6]], fade(c, q[0] - s, 0, q[0] + s, 0, '#ffb070', '#f26a1a', '#8a2a08'));
      box(c, q[0] - s * 0.32, q[1] - s * 0.9, s * 0.64, s * 0.22, rgba(white, 0.9));
    }
    if (!eq) return;
    const es = sz(P, eq, 46, 150);
    const infect = rise(t, 20.9, 22.6), morph = rise(t, 22.6, 23.4);
    const sliced = (fn, amt) => {
      if (amt <= 0.01 || amt >= 0.99) { fn(); return; }
      for (let k = 0; k < 14; k++) {
        const y0 = eq[1] - 300 * es + k * 24 * es, off = (noise(k + floor(t * 24) + 700) - 0.5) * 60 * es * sin(amt * PI);
        c.save(); c.beginPath(); c.rect(-X * 1.8, y0, X * 3.6, 24 * es); c.clip(); c.translate(off, 0); fn(); c.restore();
      }
    };
    if (morph < 1) sliced(() => excavator(c, eq[0], eq[1], es, { a: 1 - morph, infect, boom: 0.2 * sin(infect * PI) }), morph);
    if (morph > 0) {
      const hot = gate(t, 23.6, 23.8, 24.1, 24.5), ls = sz(P, eq, 50, 256);
      sliced(() => shovelloid(c, eq[0], eq[1], ls, { a: morph, hot, swing: 0.6 * hot, t }), 1 - morph);
      if (hot > 0) { puffs(c, eq[0], eq[1], 120 * ls * 3, hot, 720, '#e8ecf0'); add(c, () => glow(c, eq[0], eq[1] - 200 * ls, 400 * ls * 2, vir, 0.5 * hot)); }
    }
    const fl = gate(t, 22.85, 22.95, 23.05, 23.3);
    if (fl > 0) add(c, () => full(c, X, Y, rgba(vir, 0.25 * fl)));
    // Enter walks in, reaches for the cab, then steps back to watch
    const walk = rise(t, 19.0, 20.6), back = rise(t, 22.8, 23.6);
    const ep = P.proj([E[0] - 110 + 65 * walk - 30 * back, 0, E[2] - 55 + 35 * walk - 20 * back]);
    if (ep) enterArt(c, ep[0], ep[1], sz(P, ep, 25), { step: t * 6 * (1 - rise(t, 20.4, 20.6)) * (1 - back * 0.5), reach: gate(t, 20.5, 20.9, 22.4, 22.8), face: 1 });
    motes(c, X, Y, t, 60, white, 0.35, 120, 0.7, 0.8);
  }

  // 5. The countdown opens over the skyline; an outline flickers in a tear far up the sky (24.5 to 28 s).
  function scClock(b, c, t, S) {
    const { X, Y, f, wide } = S, u = phase(t, 24.5, 28);
    const P = aim([-500 + 120 * u, 40, 1700], [700, 720 + 240 * u, 9000], 0, { f });
    world(b, P, X, Y, t, { far: 13000 });
    const tp = farPoint(P, 0.55, 0.42);
    if (tp) tear(b, tp[0], tp[1], 170, 110, rise(t, 25.0, 26.4), t, { wire: rise(t, 25.8, 26.6) });
    const hp = farPoint(P, -0.12, 0.09);
    if (hp) clockHud(c, hp[0], hp[1], wide ? 1.25 : 1.0, clock1(t), 'MEGAZORD TRANSFER', 1, { build: rise(t, 24.7, 25.7), t, flash: gate(t, 25.6, 25.8, 26, 26.6) });
    motes(c, X, Y, t, 60, white, 0.35, 160, 0.7, 0.8);
  }

  // 6. The three partners, in one dolly across the command room (28 to 32.5 s).
  function scPartners(b, c, t, S) {
    const { X, Y, wide } = S, u = phase(t, 28, 32.5), d = lerp(-1, 1, ease(u)) * X * 0.6;
    b.fillStyle = fade(b, 0, -Y, 0, Y, '#08101c', '#12203a', '#050912'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    // ceiling light strips converging on a vanishing point that drifts with the dolly
    const vp = [-d * 0.3, -Y * 0.08];
    add(b, () => { for (let k = -6; k <= 6; k++) line(b, [vp, [vp[0] + k * X * 0.5, -Y * 1.3]], rgba('#bfe0ff', 0.12), 6); });
    // the main screen: the city map with the tower and the tanks, the countdown on it
    const sx = -d * 0.2, sw = X * 1.1, sh = Y * 0.55, sy = -Y * 0.62;
    poly(b, rect4(sx - sw / 2, sy, sw, sh), fade(b, 0, sy, 0, sy + sh, '#0c2418', '#06140c', '#020804'), rgba(lime, 0.7), 3);
    b.save(); b.beginPath(); b.rect(sx - sw / 2, sy, sw, sh); b.clip();
    add(b, () => {
      for (let k = -10; k <= 10; k++) { line(b, [[sx + k * sw / 14, sy], [sx + k * sw / 14, sy + sh]], rgba(lime, 0.22), 1.5); }
      for (let k = 0; k < 8; k++) line(b, [[sx - sw / 2, sy + k * sh / 7], [sx + sw / 2, sy + k * sh / 7]], rgba(lime, 0.22), 1.5);
      for (const tk of TANKS) disc(b, sx + tk.p[0] * sw / 9000, sy + sh * 0.72 - tk.p[2] * sh / 5200, 6, rgba(lime, 0.8));
      ring(b, sx, sy + sh * 0.72 - TW[2] * sh / 5200, 12 + 4 * sin(t * 4), rgba(white, 0.9), 2);
      const yd = sy + sh * 0.72 - YARD[2] * sh / 5200;
      ring(b, sx + YARD[0] * sw / 9000, yd, 10 + 8 * frac(t * 1.5), rgba(vir, 1 - frac(t * 1.5)), 3);
    });
    b.restore();
    clockHud(b, sx + sw * 0.32, sy + sh * 0.25, 0.55, clock1(t), 'TRANSFER', 1, { t });
    // consoles: two rows of angled desks with button grids, in the middle layer
    for (let r = 0; r < 2; r++) {
      const ox = -d * (0.45 + r * 0.15), y0 = -Y * 0.02 + r * Y * 0.16, wd = X * (1.5 + r * 0.4);
      poly(b, [[ox - wd, y0], [ox + wd, y0], [ox + wd * 1.04, y0 + Y * 0.1], [ox - wd * 1.04, y0 + Y * 0.1]], fade(b, 0, y0, 0, y0 + Y * 0.1, '#5a646c', '#2a3036', '#0c0e10'), rgba(white, 0.25), 1);
      b.fillStyle = rgba(lime, 0.8); b.beginPath();
      for (let k = 0; k < 60; k++) { const bx = ox - wd + (k + 0.5) * wd * 2 / 60, by = y0 + Y * 0.03 + (k % 3) * Y * 0.022; if (noise(k + r * 70 + floor(t * 3) * 0.01) > 0.4) b.rect(bx - 3, by, 6, 3); }
      b.fill();
    }
    // the floor, polished, with the screen's light in it
    b.fillStyle = fade(b, 0, Y * 0.3, 0, Y, '#1a2432', '#0c121c', '#04060a'); b.fillRect(-X * 1.8, Y * 0.3, X * 3.6, Y * 1.5);
    add(b, () => glow(b, sx, Y * 0.5, X * 0.6, lime, 0.08));
    // the partners in front; each one's eyes light as the camera reaches it
    const s = wide ? 1.75 : 1.5;
    [[-X * 0.75, 0], [0, 1], [X * 0.75, 2]].forEach(([px, k], j) => {
      const x = px - d, near = abs(x) < X * 0.45, eyesOn = rise(t, 28.3 + j * 1.2, 28.8 + j * 1.2);
      c.save(); c.globalAlpha *= 0.25; c.translate(0, Y * 0.95); c.scale(1, -0.35); partner(c, x, 0, s, k, { eyes: 0 }); c.restore();
      partner(c, x, Y * 0.95, s * (k === 2 ? 1.1 : 1), k, { eyes: near ? eyesOn : eyesOn * 0.5, bob: 2 * sin(t * 2 + j), face: x > 0 ? -1 : 1 });
    });
  }

  // 7a. The Morphin Brace close up (32.5 to 34.2 s).
  function scBrace(b, c, t, S) {
    const { X, Y } = S;
    b.fillStyle = fade(b, 0, -Y, 0, Y, '#8cbde6', '#d8e6f0', '#a8b2bc'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    add(b, () => { for (let k = 0; k < 28; k++) glow(b, (noise(k + 800) - 0.5) * X * 2.6 + sin(t * 0.5 + k) * 30, (noise(k + 801) - 0.5) * Y * 2, 60 + 120 * noise(k + 802), k % 4 ? '#fff4dc' : lime, 0.25); });
    const push = rise(t, 32.5, 34.2), wx = lerp(-X * 0.05, X * 0.02, push), wy = -Y * 0.02, ang = -0.5;
    // the arm, in a blue jacket, coming in from the bottom left; a fist past the brace
    limb(c, [-X * 1.2, Y * 1.05], [wx - 40, wy + 20], 330, 220, tri('#2c4466', 0.4, 0.6), rgba(white, 0.3));
    c.save(); c.translate(wx + 175 * cos(ang), wy + 175 * sin(ang)); c.rotate(ang);
    poly(c, [[-80, -86], [52, -96], [100, -46], [104, 48], [62, 92], [-80, 84]], fade(c, -80, -96, 104, 92, '#ffe0c8', '#e2ab84', '#8a5a3a'), rgba(white, 0.3), 2);
    for (let q = 0; q < 4; q++) line(c, [[34, -62 + q * 40], [98, -56 + q * 40]], rgba('#8a5a3a', 0.6), 4);
    c.restore();
    const hot = rise(t, 33.0, 33.4);
    brace(c, wx, wy, 9, t, hot, ang);
    // the dial turning
    const dp = [wx + 13 * 9 * cos(ang), wy + 13 * 9 * sin(ang)], dr = rise(t, 32.9, 33.4) * PI * 1.5;
    line(c, [dp, polar(...dp, dr - PI / 2, 40)], '#1a1c20', 8);
    // the code ring and the call
    const cr = rise(t, 33.2, 34.0);
    if (cr > 0) add(c, () => {
      for (let r = 0; r < 3; r++) ring(c, wx, wy, (80 + r * 70) * (0.5 + cr), rgba(lime, (0.8 - r * 0.2) * (1 - rise(t, 33.8, 34.2))), 4 - r);
      c.save(); c.translate(wx, wy); c.rotate(t * 0.8); c.font = '900 22px monospace'; c.fillStyle = rgba(lime, 0.8 * cr);
      for (let k = 0; k < 24; k++) { c.save(); c.rotate(k / 24 * tau); c.fillText(noise(k + floor(t * 8) + 810) > 0.5 ? '1' : '0', 0, -260 * (0.6 + 0.4 * cr)); c.restore(); }
      c.restore();
    });
    const call = gate(t, 33.1, 33.4, 34.0, 34.3);
    if (call > 0) { c.save(); c.globalAlpha *= call; add(c, () => glow(c, 0, Y * 0.66, 400, lime, 0.4)); label(c, 0, Y * 0.72, "IT'S MORPHIN TIME!", S.wide ? 60 : 50, white); c.restore(); }
  }

  // Panels of light snapping onto a figure as its suit forms: 14 pieces fly in from off screen.
  function panels(c, x, y, s, u, col, seed) {
    if (u <= 0 || u >= 1) return;
    add(c, () => {
      for (let k = 0; k < 14; k++) {
        const w = clamp((u - k / 28) * 2, 0, 1);
        if (w <= 0 || w >= 1) continue;
        const to = [x + (noise(k + seed) - 0.5) * 50 * s, y - (30 + 170 * noise(k + seed + 1)) * s], from = polar(...to, noise(k + seed + 2) * tau, 900);
        const p = mix(from, to, ease(w)), r = (10 + 8 * noise(k + seed + 3)) * s * (1 + (1 - w));
        poly(c, [[p[0] - r, p[1] - r * 0.6], [p[0] + r, p[1] - r * 0.6], [p[0] + r * 0.7, p[1] + r * 0.6], [p[0] - r * 0.7, p[1] + r * 0.6]], rgba(limeH, 0.7 * (1 - w * 0.5)), rgba(col, 0.9), 2);
        if (w > 0.85) glow(c, ...to, 30 * s, white, (w - 0.85) * 6);
      }
    });
  }
  // 7b. Blue and Yellow change on the street by the tanks (34.2 to 37.5 s).
  function scChange(b, c, t, S) {
    const { X, Y, f, kp, kz } = S, u = phase(t, 34.2, 37.5);
    const P = aim([-36 + 10 * u, 15, -808 + 6 * u], [-10, 17, -600], 0, { f });
    world(b, P, X, Y, t, {});
    // the enemy in the middle distance: Shovelloid and four Buglers
    const foes = [[120, -470, 'S'], [60, -500, 'B'], [190, -520, 'B'], [20, -440, 'B'], [230, -430, 'B']].map(([x, z, k]) => ({ q: P.proj([x, 0, z]), k })).filter(e => e.q).sort((a2, b2) => b2.q[2] - a2.q[2]);
    for (const e of foes) e.k === 'S' ? shovelloid(c, e.q[0], e.q[1], sz(P, e.q, 36, 256), { t, step: sin(t * 2) * 0.3, swing: 0.15 }) : bugler(c, e.q[0], e.q[1], sz(P, e.q, 24), { step: sin(t * 3 + e.q[0]), face: -1 });
    const raise = rise(t, 34.5, 34.9), suit = rise(t, 35.0, 35.9), hot = gate(t, 34.6, 34.9, 35.6, 36.2);
    const two = [[BLUE, [-46, 0, -742]], [YEL, [4, 0, -735]]].map(([i, p]) => ({ i, q: P.proj(p) })).filter(e => e.q).sort((a2, b2) => b2.q[2] - a2.q[2]);
    for (const e of two) {
      const s = sz(P, e.q, 24);
      buster(c, e.q[0], e.q[1], s, e.i, { suit, raise: raise * (1 - suit * 0.6), hot, t, face: 1 });
      panels(c, e.q[0], e.q[1], s, phase(t, 35.0, 35.9), TEAM[e.i].c, 830 + e.i * 20);
      // the light leaves the chest for the key's mark
      const lu = phase(t, 35.9, 36.6 + e.i * 0.15);
      if (lu > 0 && lu < 1) { const from = [e.q[0], e.q[1] - 140 * s], to = markAt(...kp, kz, e.i), p = curve(from, [(from[0] + to[0]) / 2, min(from[1], to[1]) - 260], to, ease(lu)); add(c, () => { glow(c, p[0], p[1], 50, TEAM[e.i].g, 1); disc(c, p[0], p[1], 5, white); }); }
    }
    const call = gate(t, 34.6, 34.9, 35.8, 36.3);
    if (call > 0) { c.save(); c.globalAlpha *= call; label(c, 0, -Y * 0.62, "LET'S MORPHIN!", S.wide ? 58 : 48, white); c.restore(); }
    motes(c, X, Y, t, 60, white, 0.35, 200, 0.7, 0.8);
  }

  // 8. Red arrives on his partner's bike form through the morning traffic, stops and changes (37.5 to 42.5 s).
  const RX = 8 * CELL;
  const CARS = Array.from({ length: 18 }, (_, i) => ({ lane: [-42, -18, 18, 42][i % 4], z0: noise(i + 850) * 3600, v: 180 + 140 * noise(i + 851), col: ['#c8ccd2', '#2a2e36', '#8a1c1a', '#e8e8ec', '#2a4a7a', '#5a6068'][i % 6] }));
  function scRed(b, c, t, S) {
    const { X, Y, f, kp, kz } = S, u = phase(t, 37.5, 42.5);
    const P = aim([RX, 13 + 3 * u, 5450], [RX + 4, 17, 2600], 0, { f });
    const zb = 1800 + 3580 * ease(phase(t, 37.5, 40.7)), stop = rise(t, 40.2, 40.9), wob = 30 * sin(t * 3.4) * (1 - stop), bx = RX - 6 + wob * (1 - phase(t, 39.8, 40.7));
    world(b, P, X, Y, t, { far: 8000, items: items => {
      for (const car of CARS) {
        const dirn = car.lane > 0 ? 1 : -1, z = 2000 + ((car.z0 + dirn * car.v * (t - 37.5)) % 3600 + 3600) % 3600, x = RX + car.lane;
        items.push({ d: depthKey(P, [x, 8, z]), draw: () => { drawFaces(b, P, boxFaces([x - 10, x + 10, 2, 13, z - 21, z + 21], car.col, { top: light(car.col, 0.2) })); drawFaces(b, P, boxFaces([x - 9, x + 9, 13, 20, z - 10, z + 8], '#1a2836', { top: deep(car.col, 0.1) })); } });
      }
    } });
    const bq = P.proj([bx, 0, zb]);
    if (!bq) return;
    const s = sz(P, bq, 19, 170);
    const off = rise(t, 40.9, 41.2), raise = rise(t, 41.05, 41.35), suit = rise(t, 41.3, 41.9), hot = gate(t, 41.1, 41.3, 41.8, 42.2);
    if (stop > 0.2) puffs(c, bq[0] - 40 * s, bq[1], 80 * s, rise(t, 40.3, 41.6), 870, '#e8ecf0');
    bike(c, bq[0], bq[1], s, { lean: (0.25 * cos(t * 3.4) * (1 - stop)) + 0.2 * gate(t, 40.2, 40.4, 40.7, 41), face: -1, a: 1, rider: 1 - off });
    if (off > 0) {
      const hq = P.proj([bx - 16, 0, zb + 14]);
      if (hq) {
        const hs = sz(P, hq, 24);
        buster(c, hq[0], hq[1], hs, RED, { a: off, suit, raise: raise * (1 - suit * 0.6), hot, t, face: -1 });
        panels(c, hq[0], hq[1], hs, phase(t, 41.3, 41.9), TEAM[RED].c, 890);
        const lu = phase(t, 41.8, 42.4);
        if (lu > 0 && lu < 1) { const from = [hq[0], hq[1] - 140 * hs], to = markAt(...kp, kz, RED), p = curve(from, [(from[0] + to[0]) / 2, min(from[1], to[1]) - 260], to, ease(lu)); add(c, () => { glow(c, p[0], p[1], 50, TEAM[RED].g, 1); disc(c, p[0], p[1], 5, white); }); }
      }
    }
    if (t < 40.6) { c.save(); c.globalAlpha *= 0.5 * (1 - stop); for (let k = 0; k < 24; k++) { const yy = bq[1] - 120 * s + (noise(k + 880) - 0.5) * 160 * s; line(c, [[bq[0] + 70 * s, yy], [bq[0] + (180 + 200 * noise(k + 881)) * s, yy]], rgba(white, 0.6), 2); } c.restore(); }
    motes(c, X, Y, t, 50, white, 0.35, 240, 0.7, 0.8);
  }

  // 9. The console: three lamps light, two never do (42.5 to 45 s).
  function scConsole(b, c, t, S) {
    const { X, Y } = S, u = phase(t, 42.5, 45), zoom = 1 + 0.08 * u;
    b.fillStyle = fade(b, 0, -Y, 0, Y, '#060a12', '#0e1828', '#04060a'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    b.save(); b.scale(zoom, zoom);
    // the monitor above, with the countdown
    poly(b, rect4(-X * 0.55, -Y * 0.95, X * 1.1, Y * 0.5), fade(b, 0, -Y * 0.95, 0, -Y * 0.45, '#0c2418', '#06140c', '#020804'), rgba(white, 0.3), 3);
    clockHud(b, 0, -Y * 0.7, 0.9, clock1(t), 'MEGAZORD TRANSFER', 1, { t });
    // the desk in perspective, its sheen
    poly(b, [[-X * 1.3, -Y * 0.25], [X * 1.3, -Y * 0.25], [X * 1.9, Y * 1.1], [-X * 1.9, Y * 1.1]], fade(b, 0, -Y * 0.25, 0, Y * 1.1, '#6a747c', '#2e343a', '#0e1012'), rgba(white, 0.35), 2);
    add(b, () => glow(b, X * 0.3, Y * 0.2, X * 0.8, '#bfd8ff', 0.08));
    // five lamp domes on brackets: blue, red and yellow light in turn; the last two stay dark glass
    const cols = [TEAM[BLUE].g, TEAM[RED].g, TEAM[YEL].g, null, null];
    for (let j = 0; j < 5; j++) {
      const x = (j - 2) * X * 0.34, y = Y * 0.16, r = Y * 0.11, on = cols[j] ? rise(t, 42.9 + j * 0.35, 43.2 + j * 0.35) : 0;
      poly(b, rect4(x - r * 1.3, y + r * 0.2, r * 2.6, r * 0.7), fade(b, 0, y, 0, y + r, '#8a949c', '#3a4248', '#15191c'), rgba(white, 0.3), 1);
      const glass = cols[j] ? tint('#20262c', cols[j], on) : '#14181c';
      b.beginPath(); b.ellipse(x, y + r * 0.2, r, r * 1.05, 0, PI, 0); b.closePath();
      b.fillStyle = fade(b, x - r, y - r, x + r, y + r * 0.2, light(glass, 0.35 + 0.4 * on), glass, deep(glass, 0.6)); b.fill();
      b.beginPath(); b.ellipse(x - r * 0.35, y - r * 0.45, r * 0.25, r * 0.4, -0.5, 0, tau); b.fillStyle = rgba(white, cols[j] ? 0.25 + 0.4 * on : 0.12); b.fill();
      if (on > 0) add(b, () => { glow(b, x, y - r * 0.3, r * 3.2, cols[j], on); glow(b, x, y - r * 0.3, r * 1.2, white, on * 0.6); });
      box(b, x - r * 0.6, y + r * 1.05, r * 1.2, r * 0.18, rgba(white, 0.12));
    }
    b.restore();
    motes(c, X, Y, t, 40, '#d8e8ff', 0.2, 260, 0.2, 0.6);
  }

  // 10. The tower's beam reaches the key (45 to 49 s; the key's own moves are in charge()).
  function scBeam(b, c, t, S) {
    const { X, Y, f, kp } = S, u = phase(t, 45, 49);
    const P = aim([-2700 + 300 * u, 420 + 100 * u, -900], [0, 1500, 2600], 0.03 * sin(t * 0.6), { f });
    const surge = rise(t, 45.2, 46.3);
    b.save(); b.rotate(P.roll);
    world(b, P, X, Y, t, { surge, tankGlow: 0.6 + 0.4 * surge, far: 10000 });
    b.restore();
    const top = P.proj([TW[0], TH + 570, TW[2]]);
    if (top) {
      const tp = turn(xy(top), P.roll), fire = gate(t, 46.2, 46.5, 48.2, 48.6);
      if (fire > 0) add(c, () => {
        const ctl = [mix(tp, kp, 0.5)[0], min(tp[1], kp[1]) - 300], pts = Array.from({ length: 25 }, (_, j) => curve(tp, ctl, kp, j / 24 * fire));
        line(c, pts, rgba(lime, 0.35), 40); line(c, pts, rgba(limeH, 0.9), 10); line(c, pts, rgba(white, 1), 3);
        for (let k = 0; k < 40; k++) { const p = pts[floor(frac(k / 40 + t * 0.8) * 24)]; glow(c, p[0] + (noise(k + 900) - 0.5) * 40, p[1] + (noise(k + 901) - 0.5) * 40, 20, lime, 0.8); }
        glow(c, tp[0], tp[1], 200, lime, fire);
      });
    }
    motes(c, X, Y, t, 60, white, 0.35, 280, 0.7, 0.8);
  }

  async function charge({ rotor }) {
    const { X, Y, k, place, vector, shoot } = theatre(), rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('go-busters', 'after'), -120, -106, 240, 545);
    const wide = X > 700, kz = wide ? 0.42 : 0.5, kHome = wide ? [-X + 170, -Y + 150] : [-X + 120, -Y + 140];
    const S = { X, Y, f: wide ? 660 : 720, wide, kp: kHome, kz };
    const cuts = [8, 14, 19, 24.5, 28, 32.5, 34.2, 37.5, 42.5, 45];

    await shoot(49000, safe('Act 1', (b, c, t) => {
      const enter = rise(t, 0, 2.4), kzNow = lerp(rect.width / 240 / k, kz, enter), kp0 = mix(start, kHome, enter);
      const mid = rise(t, 46.8, 47.6), kp = mix(kp0, [0, -Y * 0.05], mid), kzc = lerp(kzNow, wide ? 0.9 : 1.0, mid);
      S.kp = kp; S.kz = kzc;
      const shake = gate(t, 23.6, 23.7, 24.1, 24.7) * 6;
      for (const ctx of [b, c]) ctx.translate(sin(t * 53) * shake, cos(t * 47) * shake);
      if (t < 8) scFlash(b, c, t, S);
      else if (t < 14) scCity(b, c, t, S);
      else if (t < 19) scTheft(b, c, t, S);
      else if (t < 24.5) scEnter(b, c, t, S);
      else if (t < 28) scClock(b, c, t, S);
      else if (t < 32.5) scPartners(b, c, t, S);
      else if (t < 34.2) scBrace(b, c, t, S);
      else if (t < 37.5) scChange(b, c, t, S);
      else if (t < 42.5) scRed(b, c, t, S);
      else if (t < 45) scConsole(b, c, t, S);
      else scBeam(b, c, t, S);
      // the countdown in the corner once it has started (the room's screen and the console show it themselves)
      const hudA = rise(t, 28, 28.6) * (1 - rise(t, 46.4, 46.9)) * (t > 28 && t < 32.5 ? 0 : 1) * (t > 42.5 && t < 45 ? 0 : 1);
      clockHud(c, X - (wide ? 200 : 150), -Y + (wide ? 90 : 80), wide ? 0.62 : 0.5, clock1(t), 'MEGAZORD TRANSFER', hudA, { t });
      lockCuts(c, X, Y, t, cuts);
      // the key: in its corner, the marks lighting as each one changes; at the end it comes to the middle and the lock
      // closes on it
      const lit = [rise(t, 36.0, 36.6), rise(t, 41.9, 42.4), rise(t, 36.2, 36.9)];
      keyLight(c, kp, kzc, t, lit, enter * (1 - rise(t, 48.4, 49)));
      place(key, kp[0], kp[1], kzc, 0, 1 - rise(t, 48.6, 49));
      if (t > 46.9) reticle(c, kp[0], kp[1] + 10 * kzc, 150 * kzc, rise(t, 47.2, 48.1), rise(t, 46.9, 47.3) * (1 - rise(t, 48.5, 49)));
      const fin = rise(t, 48.3, 49);
      if (fin > 0) { add(c, () => glow(c, kp[0], kp[1], 200 + 2600 * fin, '#eaffd8', fin)); full(c, X, Y, rgba('#f4ffec', fin)); }
      // the reveal: the first scene opens out of the key's lock
      if (t < 2.2) {
        const rv = rise(t, 0.3, 2.2), r = lerp(30, hypot(X, Y) * 1.5, rv);
        c.save(); c.beginPath(); c.rect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6); c.arc(kp0[0], kp0[1], r, 0, tau, true); c.fillStyle = '#050a10'; c.fill('evenodd'); c.restore();
        reticle(c, kp0[0], kp0[1], r, 1 - rv, 1 - rv);
      }
    })).finished;
    if (rotor.isConnected && !reduced()) {
      const veil = pageLayer();
      svgEl('rect', { width: '100%', height: '100%', fill: '#f4ffec' }, veil);
      veil.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 900 }).finished.then(() => veil.remove(), () => veil.remove());
    }
  }

  // ---- The aerials: the robot's part 36, one rod and lime tip per side, cropped from the render. ----
  function aerialPiece({ vector }, side) {
    const g = vector(root.SentaiRobot.render([36], { cradle: false }), -5, -22.5, 10, 45);
    const svg = g.firstElementChild;
    if (svg) { svg.setAttribute('viewBox', side < 0 ? '172 11 10 45' : '218 11 10 45'); svg.setAttribute('overflow', 'hidden'); }
    return g;
  }
  // Glow on each tip (17.5 art units above the rod's centre) and a short lime trail behind.
  function tipGlow(c, p, z, ang, a, hot = 0) {
    if (a <= 0) return;
    const tp = [p[0] + turn([0, -17.5 * z], ang)[0], p[1] + turn([0, -17.5 * z], ang)[1]];
    add(c, () => { glow(c, tp[0], tp[1], 26 * z * (1 + hot), lime, a * 0.85); glow(c, p[0], p[1], 40 * z, limeH, 0.25 * a); disc(c, tp[0], tp[1], 2.2 * z, rgba(white, a)); });
  }

  // ================================= ACT 2: Zero Hour (44 s score) =================================
  // Set pieces, not a chase: the CB-01 rises on its lift and launches up a short square shaft with the aerials in its
  // nose; an Enetron pulse carries them along a glass pipe under the street and a valve blows them into the air; Red
  // weaves through Buglers frozen in mid-air; Blue holds up a falling pipe section until he starts to overheat; Yellow
  // carries them up the tower in one leap; a rooster weathervane freezes Red for half a second; Shovelloid splits the
  // street and lime light spills out of the cracks; Hyper Space tears open over the facility with the lost lab inside
  // and two still shapes in its windows; the Megazord fills in from the top down as the clock runs out; at zero it
  // lands; the CB-01 becomes Go-Buster Ace's cheetah form, pounces and throws it, and the aerials are flung up.
  const secs2 = s => max(0, 126 - s * 3.6);
  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y, place, shoot } = sc, aer = [aerialPiece(sc, -1), aerialPiece(sc, 1)];
    for (const p of pieces) p.style.visibility = 'hidden';
    const wide = X > 700, f = wide ? 660 : 720;
    const cuts = [0, 4.5, 9, 14, 18.5, 23, 27.5, 31.5, 35, 38, 44];
    const spray = Array.from({ length: 240 }, (_, i) => [noise(i + 3000), noise(i + 3001), noise(i + 3002), noise(i + 3003)]);
    const FROZEN = Array.from({ length: 7 }, (_, j) => ({ p: [300 + 58 * cos(j * 0.9 + 0.3), 6 + 34 * noise(j + 3100), -420 + 52 * sin(j * 0.9 + 0.3)], spin: (noise(j + 3101) - 0.5) * 2, lean: (noise(j + 3102) - 0.5) * 1.4, w: (j + 0.5) / 7 }));
    const DUST = Array.from({ length: 200 }, (_, i) => [noise(i + 3200), noise(i + 3201), noise(i + 3202)]);

    const job = shoot(duration, safe('Act 2', (b, c, ts) => {
      const s = ts * 44000 / duration;
      let k = 0;
      while (k < cuts.length - 2 && s >= cuts[k + 1]) k++;
      const u = s - cuts[k], len = cuts[k + 1] - cuts[k], U = clamp(u / len, 0, 1);
      let at = null, az = 1, ang = 0, hide = 0, hot = 0, hud = 1;

      if (k === 0) {            // the launch: up on the lift, the roof opens, out along the rail
        if (u < 2.4) {
          const lift = ease(phase(u, 0, 1.9)), sy = lerp(Y * 0.8, -Y * 0.15, lift);
          b.fillStyle = fade(b, 0, -Y, 0, Y, '#1a222c', '#0c1218', '#040608'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
          for (let l = 0; l < 3; l++) {       // gantries passing at three depths as the lift climbs
            const par = 0.4 + l * 0.35, off = (lift * Y * 2.2 * par) % (Y * 0.7);
            for (let r = -2; r < 5; r++) {
              const yy = -Y + r * Y * 0.7 + off, col = ['#2a3038', '#3a424c', '#4a545e'][l];
              box(b, -X * 1.8, yy, X * 3.6, 14 + l * 8, fade(b, 0, yy, 0, yy + 14 + l * 8, light(col, 0.3), col, deep(col, 0.5)));
              add(b, () => box(b, -X * 1.8, yy + 3, X * 3.6, 2, rgba(lime, 0.25 + 0.1 * l)));
            }
          }
          for (const [px, w2, col] of [[-X * 0.98, 90, '#3a424c'], [X * 0.98, 90, '#3a424c'], [-X * 0.62, 50, '#2a3038'], [X * 0.62, 50, '#2a3038']]) {
            poly(b, rect4(px - w2 / 2, -Y * 1.2, w2, Y * 2.4), fade(b, px - w2 / 2, 0, px + w2 / 2, 0, light(col, 0.35), col, deep(col, 0.6)));
            add(b, () => { for (let r = 0; r < 8; r++) { const yy = -Y + ((r * Y * 0.3 + lift * Y * 1.6 * (w2 > 60 ? 1.3 : 0.9)) % (Y * 2.4)); box(b, px - w2 * 0.3, yy, w2 * 0.6, 4, rgba(lime, 0.5)); } });
          }
          const op = rise(u, 1.2, 2.2);   // the roof doors slide apart; daylight floods down
          add(b, () => { for (let r = 0; r < 14; r++) line(b, [[(r - 6.5) * 50 * op, -Y * 1.1], [(r - 6.5) * 140, Y * 1.1]], rgba('#fff6e0', 0.08 * op), 60); glow(b, 0, -Y, X * op, '#fff6e0', 0.5 * op); });
          for (const sd of [-1, 1]) box(b, sd > 0 ? X * 0.5 * op : -X * 1.8, -Y * 1.05, X * 1.3 - X * 0.5 * op + X * 0.0, Y * 0.18, fade(b, 0, -Y * 1.05, 0, -Y * 0.87, '#8a949c', '#3a4248', '#15191c'));
          box(b, -X * 0.7, sy, X * 1.4, 24, fade(b, 0, sy, 0, sy + 24, '#e8b830', '#8a6a10', '#2a2006'));
          for (let q = -6; q <= 6; q++) poly(b, [[q * 60, sy], [q * 60 + 30, sy], [q * 60 + 54, sy + 24], [q * 60 + 24, sy + 24]], '#1a1a1a');
          const vs = wide ? 1.5 : 1.25, mounts = cb01(c, -40, sy, vs, { lights: rise(u, 1.6, 2.2) });
          if (mounts) { at = mounts.map(m => [m[0], m[1] - 12 * vs]); az = 0.9 * vs; }
        } else {
          const r = phase(u, 2.4, 4.5), vp = [X * 0.5, -Y * 0.05], spd = r * r;
          b.fillStyle = fade(b, 0, -Y, 0, Y, '#2a3038', '#14181c', '#060708'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
          // the shaft's square frames rushing past, hazard stripes on them, the daylight square at the end growing
          const mouth = lerp(40, X * 2.2, rise(r, 0.55, 1));
          for (let q = 12; q >= 0; q--) {
            const d = frac(q / 12 - spd * 3), sc = 1 / (0.06 + d * 1.2), w = 60 * sc, h = 42 * sc;
            if (w > X * 3) continue;
            const col = q % 2 ? '#e8b830' : '#1a1a1a';
            c.save(); c.globalAlpha *= 0.85; c.strokeStyle = col; c.lineWidth = 3 + sc; c.strokeRect(vp[0] - w, vp[1] - h, w * 2, h * 2); c.restore();
          }
          b.save(); b.globalCompositeOperation = 'lighter'; box(b, vp[0] - mouth / 2, vp[1] - mouth * 0.35, mouth, mouth * 0.7, rgba('#fff6e8', 0.9)); glow(b, vp[0], vp[1], mouth * 1.4, '#fff6e8', 0.8); b.restore();
          for (let q = 0; q < 30; q++) { const yy = (noise(q + 3300) - 0.5) * Y * 1.6, x0 = -X * 1.4 + frac(noise(q + 3301) + s * 2) * X * 2.8; line(c, [[x0, yy], [x0 - 200 * (0.4 + spd), yy + (vp[1] - yy) * -0.1]], rgba(white, 0.35), 2); }
          const vx = lerp(-X * 0.5, vp[0], ease(r)), vy = lerp(Y * 0.3, vp[1] + 20, ease(r)), vs = lerp(wide ? 1.4 : 1.15, 0.1, ease(r));
          const mounts = cb01(c, vx, vy, vs, { lights: 1 });
          if (mounts) { at = mounts.map(m => [m[0], m[1] - 12 * vs]); az = max(0.3, 0.9 * vs); }
          if (r > 0.8) full(c, X, Y, rgba('#fff8ec', rise(r, 0.85, 1)));
        }
      } else if (k === 1) {     // the surge: along the glass pipe under the street, up the riser, out of the valve
        const tilt = rise(u, 3.2, 4.5) * Y * 0.9;
        b.save(); b.translate(0, tilt); c.save(); c.translate(0, tilt);
        const st = -Y * 0.15, py = Y * 0.36, ph = 90, rx = X * 0.42;
        b.fillStyle = fade(b, 0, -Y * 2, 0, st, '#2c69b4', '#8cbde6', '#f8eedc'); b.fillRect(-X * 1.8, -Y * 2.8, X * 3.6, Y * 2.8 + st);
        for (let q = 0; q < 26; q++) {     // buildings beyond the street, drifting
          const bx = -X * 1.6 + ((q * 160 - s * 40) % (X * 3.4) + X * 3.4) % (X * 3.4), bh = 140 + 300 * noise(q + 3400), bw = 90 + 70 * noise(q + 3401), pal = WALLS[q % 5];
          poly(b, rect4(bx, st - bh, bw, bh), fade(b, bx, 0, bx + bw, 0, light(pal[1], 0.2), pal[1], pal[0]));
          box(b, bx, st - bh, bw, 6, pal[2]);
        }
        box(b, -X * 1.8, st, X * 3.6, 26, fade(b, 0, st, 0, st + 26, '#eef2f5', '#6a7078', '#3a3e44'));
        b.fillStyle = fade(b, 0, st + 26, 0, Y * 1.4, '#6a5a48', '#4a3e30', '#2a2218'); b.fillRect(-X * 1.8, st + 26, X * 3.6, Y * 1.8);
        for (let q = 0; q < 6; q++) { const yy = st + 60 + q * 70; line(b, [[-X * 1.8, yy + 10 * sin(q)], [X * 1.8, yy - 10 * sin(q + 1)]], rgba('#1a140e', 0.35), 3); }
        for (let q = 0; q < 50; q++) disc(b, (noise(q + 3410) - 0.5) * X * 3.4, st + 40 + noise(q + 3411) * Y, 3 + 6 * noise(q + 3412), rgba('#2a2218', 0.6));
        // the pipe and the riser: glass with lime inside, the valve wheel at the top
        const pulse = phase(u, 0, 2.3), riseU = phase(u, 2.3, 3.0), burst = rise(u, 3.0, 3.4);
        const glass = (pts, w) => { line(b, pts, rgba('#cfe8f0', 0.35), w + 16); line(b, pts, rgba(lime, 0.32), w); line(b, pts, rgba(white, 0.5), 3); };
        glass([[-X * 1.8, py], [rx, py]], ph); glass([[rx, py], [rx, st + 4]], ph * 0.8);
        add(b, () => {
          for (let q = 0; q < 50; q++) { const xx = -X * 1.8 + frac(noise(q + 3420) + s * 0.4) * (rx + X * 1.8); disc(b, xx, py + (noise(q + 3421) - 0.5) * ph * 0.7, 2 + 4 * noise(q + 3422), rgba(limeH, 0.6)); }
          const px = lerp(-X * 1.3, rx, ease(pulse)), pyy = lerp(py, st, ease(riseU));
          if (riseU <= 0) glow(b, px, py, 220, lime, 0.9); else glow(b, rx, pyy, 220, lime, 0.9 * (1 - burst * 0.5));
        });
        const wheelA = s * (2 + 30 * rise(u, 2.4, 3.2));
        for (let q = 0; q < 6; q++) line(c, [[rx, st - 20], polar(rx, st - 20, wheelA + q * PI / 3, 34)], '#c84a2a', 6);
        ring(c, rx, st - 20, 34, '#c84a2a', 7); disc(c, rx, st - 20, 8, '#5a646c');
        // the geyser
        if (burst > 0) add(c, () => {
          for (const p of spray) {
            const tt = (u - 3.0) * (0.6 + p[2]), x = rx + (p[0] - 0.5) * 300 * tt, y = st - 20 - (900 + 900 * p[1]) * tt + 600 * tt * tt;
            disc(c, x, y, 3 + 7 * p[3], rgba(p[3] > 0.7 ? white : lime, 0.8 * (1 - rise(u, 3.6, 4.5))));
          }
          glow(c, rx, st - 40, 500 * burst, lime, 0.7 * burst);
        });
        const ax = riseU <= 0 ? lerp(-X * 1.3, rx, ease(pulse)) : rx, ay = riseU <= 0 ? py : burst <= 0 ? lerp(py, st, ease(riseU)) : st - 20 - 1200 * (u - 3.0);
        at = [[ax - 22, ay], [ax + 22, ay - 6]]; az = 1.6; ang = riseU <= 0 ? PI / 2 : 0.2 * sin(s * 6);
        b.restore(); c.restore();
        if (at) at = at.map(p => [p[0], p[1] + tilt]);
      } else if (k === 2) {     // speed: Red weaves through Buglers frozen in mid-air
        const C0 = [300, 0, -420], an = lerp(-0.7, 0.8, ease(U));
        const P = aim([C0[0] + 125 * sin(an), 26, C0[2] - 125 * cos(an)], [C0[0], 24, C0[2]], 0.04, { f });
        world(b, P, X, Y, s, { R: 7500 });
        add(b, () => full(b, X, Y, rgba('#4a6a9a', 0.18)));
        const path = j => { const w = clamp(j, 0, 1); return [C0[0] + 66 * cos(w * 9 + 1) * (1 - 0.4 * w), 0, C0[2] + 66 * sin(w * 7) * (1 - 0.4 * w)]; };
        const rp = phase(u, 0.3, 4.4), figs = [];
        FROZEN.forEach((fz, j) => {
          const hit = rise(rp, fz.w - 0.02, fz.w + 0.15), push = hit * 30, p = [fz.p[0] + push * cos(j), fz.p[1] + 10 * hit, fz.p[2] + push * sin(j)];
          figs.push({ p, draw: (q, sc2) => bugler(c, q[0], q[1], sc2, { spin: fz.spin + 0.6 * hit, lean: fz.lean, step: j, hit: gate(rp, fz.w - 0.03, fz.w, fz.w + 0.03, fz.w + 0.12), face: j % 2 ? 1 : -1 }) });
        });
        for (let g = 8; g >= 0; g--) {
          const pp = rp - g * 0.012;
          if (pp <= 0 || pp >= 1) continue;
          figs.push({ p: path(pp), draw: (q, sc2) => buster(c, q[0], q[1], sc2, RED, { a: g ? 0.5 * (1 - g / 9) : 1, step: pp * 60, face: 1, crouch: 0.3, halo: g ? 0 : 0.5, brace: false }) });
        }
        const list = figs.map(e => ({ e, q: P.proj(e.p) })).filter(e => e.q).sort((a2, b2) => b2.q[2] - a2.q[2]);
        for (const e of list) e.e.draw(e.q, sz(P, e.q, 24));
        // dust hanging in the air, barely moving
        c.save(); c.fillStyle = rgba('#e8ecf0', 0.7); c.beginPath();
        for (const d of DUST) { const q = P.proj([C0[0] + (d[0] - 0.5) * 220, 2 + d[1] * 50, C0[2] + (d[2] - 0.5) * 220]); if (q) { const r = clamp(300 / q[2], 0.6, 3); c.moveTo(q[0] + r, q[1]); c.arc(q[0], q[1] - u * 0.6, r, 0, tau); } }
        c.fill(); c.restore();
        const ac = P.proj([C0[0], 34, C0[2]]);
        if (ac) { at = [[ac[0] - 26, ac[1]], [ac[0] + 26, ac[1] + 4]]; az = 1.4; ang = 0.15 * sin(s * 0.5); }
        hud = 0.85;
      } else if (k === 3) {     // strength: Blue holds up a falling pipe section; he begins to overheat
        const B = [-640, 0, 160], P = aim([B[0] + 58 - 14 * U, 9, B[2] - 82], [B[0] - 6, 30, B[2]], -0.02, { f });
        const fall = ease(phase(u, 0.6, 1.5)), caught = u > 1.5, cy = lerp(140, 30, fall * fall);
        world(b, P, X, Y, s, { items: items => {
          // the gantry and its snapped cable
          items.push({ d: depthKey(P, [B[0], 60, B[2] + 40]), draw: () => {
            for (const dx of [-60, 60]) drawFaces(b, P, boxFaces([B[0] + dx - 3, B[0] + dx + 3, 0, 150, B[2] + 34, B[2] + 40], '#e8b830'));
            drawFaces(b, P, boxFaces([B[0] - 66, B[0] + 66, 146, 154, B[2] + 34, B[2] + 40], '#e8b830'));
          } });
          items.push({ d: depthKey(P, [B[0], cy, B[2]]), draw: () => drawFaces(b, P, cylFaces({ c: [B[0] - 36, cy, B[2]], r: 8, h: 72, n: 12, col: '#9aa4ac', bands: [[30, 40, lime, 0.4]], xf: p => [B[0] - 36 + (p[1] - cy), cy + (p[0] - (B[0] - 36)), p[2]] })) });
        } });
        const run = rise(u, 0.8, 1.5), bp = P.proj([lerp(B[0] - 80, B[0], run), 0, B[2] - 4]);
        if (bp) {
          const s2 = sz(P, bp, 24), heat = rise(u, 2.0, 4.2);
          buster(c, bp[0], bp[1], s2, BLUE, { step: run < 1 ? s * 9 : 0, hold: caught ? 1 : rise(u, 1.2, 1.5), crouch: caught ? 0.35 + 0.05 * sin(s * 20) : 0, heat: heat * 0.7, face: 1, brace: false });
          if (caught) add(c, () => { for (let q = 0; q < 26; q++) { const sp = frac(noise(q + 3500) + s * 0.9), x = bp[0] + (noise(q + 3501) - 0.5) * 300 * s2, y = bp[1] - 230 * s2 + sp * 260 * s2; disc(c, x + sp * 40 * (noise(q + 3502) - 0.5), y, 2.5, rgba(q % 3 ? '#ffd890' : white, 1 - sp)); } });
          if (heat > 0.3) add(c, () => { for (let q = 0; q < 8; q++) { const hp = frac(noise(q + 3510) + s * 0.6); disc(c, bp[0] + (noise(q + 3511) - 0.5) * 60 * s2, bp[1] - 200 * s2 - hp * 120 * s2, (8 + 16 * hp) * s2, rgba('#ff8a5a', 0.25 * (1 - hp) * heat)); } });
        }
        const sk = P.proj([B[0], 150, B[2] + 37]);
        if (sk && u < 2.4) add(c, () => { for (let q = 0; q < 20; q++) { const sp = frac(noise(q + 3520) + u * 1.4); disc(c, sk[0] + (noise(q + 3521) - 0.5) * 80 * sp, sk[1] + sp * 160, 2, rgba('#ffe0a0', 1 - sp)); } });
        const fu = phase(u, 1.8, 3.6);
        if (fu > 0 && fu < 1) { const p0 = P.proj([B[0] - 160 + 320 * fu, 10 + 4 * sin(fu * 9), B[2] - 20]); if (p0) { at = [[p0[0] - 20, p0[1]], [p0[0] + 20, p0[1] + 3]]; az = clamp(sz(P, p0, 24) * 2.2, 0.6, 2.4); ang = PI / 2 * 0.9; } }
      } else if (k === 4) {     // jump: Yellow carries them up the tower in one leap
        const lp = phase(u, 0.4, 4.0), h = 1450 * sin(min(1, lp * 1.05) * PI / 2), Yp = [TW[0] - 420 + 120 * lp, h, TW[2] - 380 + 50 * lp];
        const P = aim([Yp[0] - 80, Yp[1] + 20 - 30 * lp, Yp[2] - 120], [Yp[0] + 20, Yp[1] + 10 + 60 * lp, Yp[2] + 60], 0.08 * sin(s), { f });
        b.save(); b.rotate(P.roll);
        world(b, P, X, Y, s, { far: 10000 });
        b.restore();
        const q = P.proj(Yp);
        if (q) {
          const qq = turn(xy(q), P.roll), s2 = sz(P, q, 24), flip = rise(u, 3.8, 4.4);
          c.save(); c.translate(qq[0], qq[1] - 100 * s2); c.rotate(flip * tau * 0.5 + P.roll); c.translate(-qq[0], -(qq[1] - 100 * s2));
          buster(c, qq[0], qq[1], s2, YEL, { crouch: u < 0.4 ? rise(u, 0, 0.35) * 0.6 : 0, hold: rise(u, 0.4, 0.8) * 0.8, face: 1, brace: false });
          c.restore();
          const rel = rise(u, 3.9, 4.5), hand = [qq[0] + 20 * s2, qq[1] - 270 * s2 - rel * 400];
          at = [[hand[0] - 18, hand[1]], [hand[0] + 18, hand[1] + 3]]; az = clamp(s2 * 2.4, 0.8, 2.2); ang = 0.3 * sin(s * 2);
          if (u < 0.5) puffs(c, qq[0], qq[1], 200 * s2, rise(u, 0.3, 0.8), 3600, '#e8ecf0');
        }
        add(c, () => { for (let q2 = 0; q2 < 22; q2++) { const x0 = (noise(q2 + 3610) - 0.5) * X * 2.6, y0 = -Y * 1.2 + frac(noise(q2 + 3611) + s * 1.2) * Y * 2.4; line(c, [[x0, y0], [x0, y0 + 140]], rgba(white, 0.2), 2); } });
      } else if (k === 5) {     // the weathervane, then Shovelloid splits the street
        if (u < 1.3) {
          b.fillStyle = fade(b, 0, -Y, 0, Y, '#2c69b4', '#8cbde6', '#f8eedc'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
          poly(b, [[-X * 1.8, Y * 0.3], [-X * 0.2, Y * 0.1], [X * 0.1, Y * 0.3], [X * 1.8, Y * 0.5], [X * 1.8, Y * 1.8], [-X * 1.8, Y * 1.8]], fade(b, 0, Y * 0.1, 0, Y, '#8a4a3a', '#5a2e24', '#2a1410'));
          const wx = -X * 0.25, wy = -Y * 0.2, spin = 0.5 + 6 * rise(u, 0, 0.6), face = cos(spin);
          line(b, [[wx, Y * 0.15], [wx, wy + 60]], '#2a2a2a', 6);
          for (const [dx, dy, l] of [[1, 0, 'E'], [-1, 0, 'W']]) { line(b, [[wx, wy + 80], [wx + dx * 60 * face, wy + 80 + dy]], '#2a2a2a', 3); b.fillStyle = '#2a2a2a'; b.font = '900 20px monospace'; b.textAlign = 'center'; b.fillText(l, wx + dx * 76 * face, wy + 87); }
          b.save(); b.translate(wx, wy); b.scale(face, 1);
          b.beginPath(); b.moveTo(-50, 30); b.quadraticCurveTo(-40, -10, -10, -14); b.lineTo(0, -40); b.lineTo(12, -22); b.lineTo(22, -40); b.lineTo(26, -16); b.quadraticCurveTo(44, -6, 40, 12); b.lineTo(56, 10); b.lineTo(40, 26); b.quadraticCurveTo(10, 44, -50, 30); b.closePath();
          b.fillStyle = '#1e1e22'; b.fill(); b.restore();
          const fr = rise(u, 0.55, 0.65), sh = fr * (1 - rise(u, 1.0, 1.2)) * 3;
          buster(c, X * 0.5 + sin(s * 80) * sh, Y * 1.55, wide ? 3.2 : 2.6, RED, { face: -1, brace: false });
          if (fr > 0) { add(c, () => full(c, X, Y, rgba('#a8d8ff', 0.18 * fr))); label(c, X * 0.32, -Y * 0.25, '!', 90, rgba(white, fr)); for (let q = 0; q < 6; q++) line(c, [polar(X * 0.5, -Y * 0.05, -PI * 0.9 + q * 0.18, 220), polar(X * 0.5, -Y * 0.05, -PI * 0.9 + q * 0.18, 270)], rgba(white, 0.8 * fr), 4); }
          hud = 0;
        } else {
          const D = [150, 0, -120], P = aim([-30 + 30 * U, 64, -350], [150, 22, -60], 0, { f });
          const cr = rise(u, 1.6, 3.8);
          world(b, P, X, Y, s, {});
          add(b, () => {
            for (let br = 0; br < 9; br++) {
              const an = -0.9 + br * 0.24 + 0.1 * noise(br + 3700), L = (160 + 260 * noise(br + 3701)) * cr, pts = [];
              for (let j = 0; j <= 10; j++) { const w = j / 10; pts.push([D[0] + sin(an) * L * w + (noise(br * 11 + j + 3702) - 0.5) * 40 * w, 2, D[2] + cos(an) * L * w + (noise(br * 7 + j + 3703) - 0.5) * 40 * w]); }
              const q = projAll(P, pts, 3);
              if (!q) continue;
              line(b, q.map(xy), rgba('#0a0e08', 0.9), 7); line(b, q.map(xy), rgba(lime, 0.45), 18); line(b, q.map(xy), rgba(limeH, 0.95), 3);
              const end = q[q.length - 1]; glow(b, end[0], end[1], 60, lime, 0.6);
            }
          });
          const dq = P.proj(D);
          if (dq) {
            const sw = 0.5 + 0.5 * sin(s * 5);
            shovelloid(c, dq[0], dq[1], sz(P, dq, 50, 256), { swing: sw, t: s, hot: 0.3 });
            for (let q = 0; q < 28; q++) { const tt = frac(noise(q + 3720) + s * 0.8), p = P.proj([D[0] + (noise(q + 3721) - 0.5) * 120 * tt, 120 * tt - 160 * tt * tt + 10, D[2] + (noise(q + 3722) - 0.5) * 120 * tt]); if (p) poly(c, [[p[0] - 4, p[1] - 3], [p[0] + 3, p[1] - 5], [p[0] + 5, p[1] + 3], [p[0] - 3, p[1] + 4]], q % 3 ? '#5a5048' : '#8a8078'); }
          }
          const fu = phase(u, 2.0, 4.3);
          if (fu > 0 && fu < 1) { const p0 = P.proj([0 + 300 * fu, 30 + 70 * sin(fu * PI), -150]); if (p0) { at = [[p0[0] - 20, p0[1]], [p0[0] + 20, p0[1] + 3]]; az = 1.4; ang = 0.3 * sin(s * 3); } }
        }
      } else if (k === 6) {     // Hyper Space tears open over the facility; the lost lab; two still shapes
        const P = aim([-300, 30, -500], [0, 2400, 2400], 0, { f });
        skyBack(b, X, Y, P, SKIES.winter, { sun: [1.15, 0.12], clouds: 1 });
        const items = [];
        tankItems(items, b, P, { t: s }); towerItem(items, b, P, { t: s }); paint(items);
        const op = rise(u, 0.2, 1.6), tc = [0, -Y * 0.28];
        add(b, () => glow(b, tc[0], tc[1], X * 1.2, vio, 0.35 * op));
        tear(b, tc[0], tc[1], X * 0.55, Y * 0.42, op, s, { lab: rise(u, 0.9, 2.0) });
        const pull = gate(u, 1.2, 2.2, 2.8, 3.6);
        at = [[-30 + 40 * pull + 10 * sin(s * 7), Y * 0.25 - 220 * pull], [30 + 40 * pull + 10 * sin(s * 6), Y * 0.25 - 200 * pull]]; az = 1.6; ang = 0.4 * sin(s * 5) * pull;
      } else if (k === 7) {     // the Megazord fills in from the top down as the clock runs out
        const G = [250, 0, 760], P = aim([-520 + 80 * U, 140, -300], [220, 430, 700], 0, { f });
        world(b, P, X, Y, s, { sky: skyMix('winter', 'hold', 0.5 * U) });
        const tp = P.proj([G[0], 1500, G[2]]);
        if (tp) tear(b, tp[0], tp[1], 200, 120, 1 - rise(u, 2.8, 3.5), s, {});
        const gq = P.proj(G);
        if (gq) {
          const gs = sz(P, gq, 520, 256), top = gq[1] - 262 * gs, fillY = lerp(top - 10, gq[1] + 10, rise(u, 0.6, 3.3)), drop = (1 - rise(u, 0, 3.4)) * 180 * gs;
          c.save(); c.translate(0, -drop);
          WIRE = { col: vio, a: 0.9, w: 2 }; shovelloid(c, gq[0], gq[1], gs, { giant: true }); WIRE = null;
          c.save(); c.beginPath(); c.rect(gq[0] - 400 * gs, top - 40 * gs, 800 * gs, fillY - top + 40 * gs); c.clip();
          shovelloid(c, gq[0], gq[1], gs, { giant: true, a: 0.85, t: s });
          c.restore();
          add(c, () => { line(c, [[gq[0] - 160 * gs, fillY], [gq[0] + 160 * gs, fillY]], rgba(vio, 0.9), 3); glow(c, gq[0], fillY, 140 * gs, vio, 0.6); });
          c.restore();
        }
        clockHud(c, 0, Y * 0.66, wide ? 1.2 : 1.0, secs2(s), 'MEGAZORD TRANSFER', 1, { t: s, hot: secs2(s) < 6 });
        hud = 0;
        const ap = [lerp(-X * 0.7, -X * 0.35, U), Y * 0.35];
        at = [[ap[0] - 20, ap[1]], [ap[0] + 20, ap[1] + 3]]; az = 1.3; ang = 0.2 * sin(s * 2);
      } else if (k === 8 || k === 9) {   // zero: it lands; the stand-off; Go-Buster Ace pounces and throws it
        const G = [250, 0, 760], V = [-330, 0, 380];
        const P = aim([-560 + 90 * (s - 35) / 9, 110, -240], [60, 230, 640], 0, { f });
        const land = rise(s, 35, 35.35), thrown = rise(s, 41.2, 42.4);
        const shake = gate(s, 35.2, 35.3, 35.8, 36.6) * 10 + gate(s, 42.2, 42.3, 42.7, 43.4) * 8;
        b.save(); b.translate(sin(s * 53) * shake, cos(s * 47) * shake); c.save(); c.translate(sin(s * 53) * shake, cos(s * 47) * shake);
        world(b, P, X, Y, s, {});
        // the Megazord: lands at zero, grappled and thrown at the end
        const gq = P.proj(G);
        if (gq) {
          const gs = sz(P, gq, 520, 256), fly = ease(thrown), gx = gq[0] + 600 * gs * fly, gy = gq[1] - 120 * gs * sin(fly * PI);
          if (land > 0) {
            c.save(); c.translate(gx, gy); c.rotate(fly * 1.6); c.translate(-gx, -gy);
            shovelloid(c, gx, gy - (1 - land) * 400 * gs, gs, { giant: true, t: s, swing: 0.3 + 0.2 * sin(s * 2), hot: gate(s, 36, 36.3, 37, 37.5) });
            c.restore();
          }
          const dust = gate(s, 35.3, 35.6, 37, 38.5) + gate(s, 42.3, 42.6, 43.4, 44);
          if (dust > 0) puffs(c, s > 40 ? gq[0] + 600 * gs : gq[0], gq[1], 520 * gs, dust, s > 40 ? 3820 : 3800, '#e8e4dc');
          if (land > 0 && s < 36.4) add(c, () => full(c, X, Y, rgba(vio, 0.4 * (1 - rise(s, 35.3, 36.4)))));
        }
        // the CB-01, then the cheetah
        const vq = P.proj(V), morph = rise(s, 38.2, 38.8);
        if (vq) {
          const vs = sz(P, vq, 300, 300);
          if (morph < 1) {
            const mounts = cb01(c, vq[0], vq[1], vs, { a: 1 - morph, lights: gate(s, 36.4, 36.7, 37.6, 38.2) });
            if (mounts) { at = mounts.map(m => [m[0], m[1] - 12 * vs]); az = clamp(vs * 0.9, 0.5, 2.2); }
            if (morph > 0) add(c, () => glow(c, vq[0], vq[1] - 60 * vs, 400 * vs, '#ff6a4a', morph));
          }
          if (morph > 0 && gq) {
            const gs = sz(P, gq, 520, 256), pounce = phase(s, 38.8, 40.2), hold = s > 40.2;
            const from = [vq[0], vq[1]], to = [gq[0] - 120 * gs, gq[1] - 180 * gs], ctl = [(from[0] + to[0]) / 2, min(from[1], to[1]) - 300 * gs];
            let p = pounce < 1 ? curve(from, ctl, to, ease(pounce)) : to;
            if (thrown > 0) p = mix(to, [to[0] + 200 * gs, gq[1]], ease(thrown));
            const cs = sz(P, gq, 470, 300);
            aceCheetah(c, p[0], p[1], cs, { a: morph, leap: pounce > 0 && pounce < 1 ? sin(pounce * PI) : hold ? 0.3 : 0, t: s });
            const head = [p[0] + 140 * cs, p[1] - 150 * cs];
            if (s < 42) { at = [[head[0] - 14, head[1] - 20], [head[0] + 14, head[1] - 18]]; az = clamp(cs * 0.9, 0.5, 2.2); }
            if (hold && s < 41.4) add(c, () => { glow(c, to[0] + 80 * gs, to[1], 300 * gs, white, gate(s, 40.2, 40.25, 40.4, 40.9)); for (let q = 0; q < 20; q++) { const sp = frac(noise(q + 3900) + s * 2); disc(c, to[0] + (noise(q + 3901) - 0.5) * 200 * gs * sp, to[1] + (noise(q + 3902) - 0.5) * 200 * gs * sp, 3, rgba('#ffe0a0', 1 - sp)); } });
          }
        }
        if (s > 41.8) { const fl = phase(s, 41.8, 44), p0 = [lerp(0, -X * 0.1, fl), lerp(-Y * 0.1, -Y * 1.3, ease(fl))]; at = [[p0[0] - 30, p0[1]], [p0[0] + 30, p0[1] + 6]]; az = 1.5; ang = fl * 4; hot = 0.5; }
        b.restore(); c.restore();
        if (s > 38) hud = 1 - rise(s, 38, 38.6);
        if (s > 42.8) full(c, X, Y, rgba('#f4ffec', rise(s, 42.8, 44)));
      }

      // The clock in the corner, then the aerials and their tips.
      clockHud(c, X - (wide ? 200 : 150), -Y + (wide ? 90 : 80), wide ? 0.62 : 0.5, secs2(s), 'MEGAZORD TRANSFER', hud * (k === 2 ? 0.8 : 1), { t: s, hot: secs2(s) < 6, flash: gate(s, 35, 35.1, 35.6, 36) });
      if (at) {
        const sizeK = 1 - hide;
        for (let j = 0; j < 2; j++) { place(aer[j], at[j][0], at[j][1], az, ang, sizeK); tipGlow(c, at[j], az, ang, sizeK, hot); }
      } else for (const g of aer) place(g, 0, 0, 0.01, 0, 0);
      lockCuts(c, X, Y, s, cuts.slice(1, -1));
      if (s < 0.9) full(c, X, Y, rgba('#f4ffec', 1 - rise(s, 0, 0.9)));
    }), () => { for (const p of pieces) p.style.visibility = ''; });
    return job.stop;
  }

  // ================================= ACT 3: Mission Complete (46 s) =================================
  // The camera cranes up the tower in the gold of the late morning to the robot on its platform; a new countdown opens,
  // this time for the install; on the deck the three partners look up and their beams hold the aerials in front of the
  // robot's head; the aerials split, fly to the head and click in at zero, their tips lighting; a signal ring goes out
  // over the city and the lines and windows light row by row; the lock closes on the head, MISSION COMPLETE; two faint
  // pings answer from Hyper Space and go quiet; Enter watches from a rooftop and breaks up into code; the spent clock
  // flies into the key's lock and the three marks light.
  const RB = [TW[0], TH + 20, TW[2]], RH = 520;
  const secs3 = t => 10 - 10 * phase(t, 11, 21);
  async function land({ robot }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc;
    const frame = vector(root.SentaiRobot.render(35), -200, -223, 400, 560), aer = [aerialPiece(sc, -1), aerialPiece(sc, 1)];
    const key = vector(root.SentaiKeys.renderKey('go-busters', 'after'), -120, -106, 240, 545);
    const wide = X > 700, kz = 0.42, keyAt = [-min(X - 110, 380), -Y + 210], lockT = 21, f = wide ? 640 : 700;
    const hudAt = [X - (wide ? 230 : 170), -Y + (wide ? 110 : 96)];
    const goldW = { sky: SKIES.gold, sun: [1.1, 0.07], sunC: '#ffc890', ground: ['#6a5e56', '#9a8a7a', '#e8cfb0'], road: ['#3e3834', '#56504a', '#b8a490'], hazeC: '#ffd8b0', fogC: '#ffd8b0', far: 11000 };
    SUN = unit([0.9, 0.3, -0.3]);

    await shoot(46000, safe('Act 3', (b, c, t) => {
      const fadeOut = rise(t, 41.6, 46), show = 1 - fadeOut;
      b.globalAlpha = c.globalAlpha = show;
      const shake = gate(t, lockT, lockT + 0.1, lockT + 0.5, lockT + 1.3) * 6;
      for (const ctx of [b, c]) ctx.translate(sin(t * 53) * shake, cos(t * 47) * shake);
      const sig = rise(t, 21.5, 27.5), tower = !(t > 31 && t < 38.5), deck = t > 10 && t < 15;
      let P = null, robot2 = null;

      if (tower) {
        if (deck) {               // on the platform's deck, low, the partners in front and the robot towering behind
          const a0 = -2.05 + 0.15 * phase(t, 10, 15);
          P = aim([RB[0] + 430 * cos(a0), TH + 36, RB[2] + 430 * sin(a0)], [RB[0], TH + 300, RB[2]], 0, { f: f * 0.85 });
        } else {
          const crane = rise(t, 0, 6.5), wideOut = rise(t, 21.6, 26.5) * (1 - rise(t, 27.5, 30)), head = rise(t, 27.5, 29) * (1 - rise(t, 30.5, 31));
          const an = -2.3 + 0.45 * rise(t, 6, 21) + 0.25 * rise(t, 38.5, 46) + 0.2 * wideOut;
          const rr = lerp(3800, 980, crane) + 2400 * wideOut - 200 * head + (t > 38.5 ? 250 : 0);
          const camH = lerp(800, TH + 360, crane) + 1100 * wideOut + 120 * head;
          P = aim([RB[0] + rr * cos(an), camH, RB[2] + rr * sin(an)], [RB[0], RB[1] + RH * (0.55 + 0.35 * head) - 200 * wideOut, RB[2]], 0.015 * sin(t * 0.5), { f });
        }
        b.save(); b.rotate(P.roll);
        world(b, P, X, Y, t, { ...goldW, R: 1500 + 9000 * sig, look: { lit: 0.12, R: 9000 * sig, warm: '#ffcf9a', k: 0.25 }, tankGlow: 0.5 + 0.4 * sig, noMast: true });
        add(b, () => { for (let j = 0; j < 4; j++) { const r = (sig - j * 0.14) * 9500; if (r > 50) ringOn(b, P, TW[0], TW[2], r, rgba(lime, 0.5 * (1 - sig * 0.6)), 3, 6, 64); } });
        b.restore();
        const feet = P.proj(RB);
        if (feet) { const zr = (RH / 540) * P.f / feet[2]; robot2 = { x: feet[0], y: feet[1] - 312 * zr, z: zr }; }
      } else if (t < 34.5) {    // the sky over the tower: a faint shimmer, two pings, then quiet
        P = aim([RB[0] - 300, TH + 200, RB[2] - 400], [RB[0] + 400, TH + 4200, RB[2] + 3200], 0, { f });
        skyBack(b, X, Y, P, SKIES.gold, { sun: [1.1, 0.07], sunC: '#ffc890', clouds: 1 });
        const items = []; towerItem(items, b, P, { t, noMast: true }); paint(items);
        const sh = gate(t, 31.2, 31.8, 33.4, 34.4), cen = [X * 0.05, -Y * 0.35];
        if (sh > 0) add(b, () => {   // only the glass edge of a tear, faint, as if something stirred behind the sky
          const pts = Array.from({ length: 29 }, (_, q) => { const an = q / 28 * tau, j = 0.85 + 0.25 * noise(q % 28 + 5100) + 0.05 * sin(t * 3 + q); return [cen[0] + cos(an) * X * 0.36 * j, cen[1] + sin(an) * Y * 0.2 * j]; });
          line(b, pts, rgba('#f4ecff', 0.22 * sh), 2); line(b, pts, rgba('#d8c8ff', 0.08 * sh), 14);
        });
        for (const [pt, t0] of [[[cen[0] - X * 0.16, cen[1] + 20], 32.0], [[cen[0] + X * 0.14, cen[1] - 30], 32.8]]) {
          const pu = phase(t, t0, t0 + 1.4);
          if (pu > 0 && pu < 1) add(c, () => { ring(c, pt[0], pt[1], 10 + 120 * pu, rgba(white, 0.6 * (1 - pu)), 2); ring(c, pt[0], pt[1], 4 + 50 * pu, rgba('#d8dce4', 0.5 * (1 - pu)), 1.5); disc(c, pt[0], pt[1], 3, rgba(white, 1 - pu)); });
        }
      } else {                  // Enter on a rooftop, watching the tower, breaking up into code
        P = aim([-2300, 300, 700], [0, 1500, 2600], 0, { f });
        world(b, P, X, Y, t, { ...goldW, R: 10500, look: { lit: 0.7, warm: '#ffcf9a', k: 0.25 } });
        const ly = Y * 0.72;
        poly(c, [[-X * 1.8, ly], [X * 1.8, ly - 20], [X * 1.8, Y * 1.8], [-X * 1.8, Y * 1.8]], fade(c, 0, ly - 20, 0, Y, '#c8b8a4', '#6a5e52', '#2a241e'));
        line(c, [[-X * 1.8, ly], [X * 1.8, ly - 20]], rgba('#ffe0b8', 0.7), 3);
        enterArt(c, X * 0.45, ly - 8, wide ? 2.0 : 1.7, { face: -1, dissolve: rise(t, 35.8, 38.0), t });
      }

      // The robot (from 1.5 s) in screen space, rolled with the camera, and on to the real robot at the end.
      const robA = rise(t, 1.3, 2.3) * (tower ? 1 : 0);
      let head = null, mounts = null, zz = 1, roll = P ? P.roll : 0;
      if (robot2) {
        const rp = turn([robot2.x, robot2.y], roll), z = robot2.z;
        const fx = (m.e + 200 * m.a) / k - X, fy = (m.f + 223 * m.d) / k - Y, fz = m.a / k;
        const x = lerp(rp[0], fx, fadeOut), y = lerp(rp[1], fy, fadeOut);
        zz = lerp(z, fz, fadeOut); roll = lerp(roll, 0, fadeOut);
        place(frame, x, y, zz, roll, robA);
        const off = q => { const r = turn([q[0] * zz, q[1] * zz], roll); return [x + r[0], y + r[1]]; };
        head = off([0, -200]); mounts = [off([-23, -189.5]), off([23, -189.5])];
      } else place(frame, 0, 0, 0.01, 0, 0);

      // The partners on the deck, looking up; their beams hold the aerials in front of the head.
      const hov = head ? [head[0], head[1] + 40 * zz] : null;
      if (deck && P) {
        [[-1.0, 0], [0, 1], [1.0, 2]].forEach(([dx, kk], j) => {
          const a0 = -2.05 + dx * 0.32, p = [RB[0] + 300 * cos(a0), TH + 20, RB[2] + 300 * sin(a0)], q = P.proj(p);
          if (!q) return;
          const s2 = sz(P, q, kk === 2 ? 17 : 24, 215), hp = partner(c, q[0], q[1], s2, kk, { eyes: 1, face: dx < 0 ? 1 : -1, bob: 2 * sin(t * 2 + j) });
          const bm = rise(t, 11.2 + j * 0.3, 11.8 + j * 0.3);
          if (hp && hov && bm > 0) add(c, () => { const tp = mix(hp, hov, bm); line(c, [hp, tp], rgba(TEAM[[RED, BLUE, YEL][kk]].g, 0.35), 16); line(c, [hp, tp], rgba(white, 0.85), 3); glow(c, tp[0], tp[1], 60, TEAM[[RED, BLUE, YEL][kk]].g, 0.8); });
        });
      }

      // The aerials: in from off screen (8.5 s), held in front of the head, split, lock at lockT.
      if (head && t > 8.5) {
        const inU = rise(t, 8.5, 11), split = rise(t, 15.5, 18.5), seat = rise(t, 18.5, lockT);
        const hold = [[hov[0] - 26 * zz - 8, hov[1] + 3 * sin(t * 2)], [hov[0] + 26 * zz + 8, hov[1] + 3 * cos(t * 2)]];
        const above = [[mounts[0][0] - 60 * zz, mounts[0][1] - 90 * zz], [mounts[1][0] + 60 * zz, mounts[1][1] - 90 * zz]];
        const from = [[-X * 1.2, -Y * 0.9], [X * 1.2, -Y * 1.0]];
        const az = lerp(1.6, zz, rise(t, 15.5, lockT)), pts = [0, 1].map(j => {
          if (inU < 1) return curve(from[j], [hold[j][0], -Y * 1.2], hold[j], ease(inU));
          if (seat <= 0) return mix(hold[j], above[j], split);
          return mix(above[j], mounts[j], ease(seat));
        });
        const lit = t >= lockT ? 1 : 0;
        for (let j = 0; j < 2; j++) { place(aer[j], pts[j][0], pts[j][1], t >= lockT ? zz : az, roll + (1 - seat) * 0.3 * sin(t * 2 + j), robA || 1); tipGlow(c, pts[j], t >= lockT ? zz : az, roll, robA, lit * gate(t, lockT, lockT + 0.1, lockT + 1.5, lockT + 3)); }
        if (gate(t, lockT - 0.05, lockT, lockT + 0.2, lockT + 0.9) > 0) add(c, () => { const fl = gate(t, lockT - 0.05, lockT, lockT + 0.2, lockT + 0.9); glow(c, head[0], head[1], 300 * zz + 120, limeH, fl); for (let q = 0; q < 16; q++) line(c, [polar(...head, q * tau / 16, 40 * zz + 10), polar(...head, q * tau / 16, (40 + 160 * fl) * zz + 20)], rgba(lime, fl), 3); });
      } else for (const g of aer) place(g, 0, 0, 0.01, 0, 0);

      // The signal ring from the head, the lock on the head and MISSION COMPLETE.
      if (head && sig > 0 && sig < 1) add(c, () => { for (let j = 0; j < 5; j++) { const r = (t - 21.5 - j * 0.6) * 650; if (r > 0) ring(c, head[0], head[1], r, rgba(lime, 0.7 * max(0, 1 - r / (hypot(X, Y) * 1.6))), 4); } });
      if (head) {
        const ru = rise(t, 28.2, 29.3), ra = gate(t, 28, 28.4, 30.6, 31);
        reticle(c, head[0], head[1] + 10 * zz, 110 * zz + 50, ru, ra);
        const mc = gate(t, 29.1, 29.5, 30.6, 31);
        if (mc > 0) { c.save(); c.globalAlpha *= mc; add(c, () => glow(c, 0, Y * 0.62, 500, lime, 0.4)); label(c, 0, Y * 0.66, 'MISSION COMPLETE', wide ? 60 : 44, white); c.restore(); }
      }

      // The install clock: opens at 6.5 s, counts down from 11 s, reaches zero at the lock, then flies into the key.
      const clockA = rise(t, 6.5, 7.3) * (1 - rise(t, 31, 31.3)) + rise(t, 38.5, 39);
      const home = phase(t, 39.6, 41.0), keyC = [keyAt[0], keyAt[1] + 10 * kz];
      if (t < 41.0 && clockA > 0) {
        const p = home > 0 ? curve(hudAt, [lerp(hudAt[0], keyC[0], 0.5), -Y * 1.05], keyC, ease(home)) : hudAt;
        clockHud(c, p[0], p[1], lerp(wide ? 0.8 : 0.65, 0.12, ease(home)), secs3(t), 'INSTALL', min(1, clockA), { t, of: 10, hot: t > lockT && t < lockT + 2, flash: gate(t, lockT, lockT + 0.1, lockT + 0.6, lockT + 1.2) });
      }

      // The key; the clock goes into its lock; the marks light; the call.
      const keyA = rise(t, 38.8, 39.6) * show;
      place(key, ...keyAt, kz, 0, keyA);
      if (t > 40.6) reticle(c, keyC[0], keyC[1], 70, rise(t, 40.7, 41.4), gate(t, 40.6, 40.9, 42.4, 43.2) * show);
      const settled = rise(t, 41.0, 41.4);
      if (settled > 0) {
        add(c, () => glow(c, ...keyC, 60 + 90 * gate(t, 41.0, 41.1, 41.5, 42.6), lime, settled * show));
        keyLight(c, keyAt, kz, t, TEAM.map((_, j) => gate(t, 41.2 + j * 0.18, 41.4 + j * 0.18, 44, 45.4) * 1.4), show);
      }
      const call = gate(t, 41.8, 42.2, 43.6, 44.4);
      if (call > 0) { c.save(); c.globalAlpha *= call; label(c, X > 650 ? min(X * 0.5, 420) : 0, X > 650 ? -Y * 0.55 : -Y * 0.62, 'GO-BUSTERS!', wide ? 56 : 48, white); c.restore(); }
      lockCuts(c, X, Y, t, [10, 15, 31, 34.5, 38.5]);
      if (t < 0.9) full(c, X, Y, rgba('#f4ffec', 1 - rise(t, 0, 0.9)));
    })).finished;
    SUN = unit([0.8, 0.45, -0.4]);
  }

  const flight = { duration: 44000, wake: false, trail, land };
  themes['go-busters'] = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
