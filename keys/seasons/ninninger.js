// Ninninger (2015) — The Shuriken Wheel. Premise only (checked against the first episode): a grandson comes home after
// four years to find the family's ninja dojo wrecked by faceless foot soldiers, while a hooded figure carries a mallet
// out of the ruins. His father tells the cousins and friends that their ancestors were ninja and that the grandfather,
// the Last Ninja, sealed a warlord with sealing shuriken; at the warlord's grave the shuriken scatter and his spirit
// starts gathering fear; one shuriken fuses with a chainsaw into the first yokai. The five change with the Ninja
// Ichibantou, a short sword with a Nin Shuriken spun on its guard ("Shuriken Henge"), call up their helper machines,
// and set out to collect the scattered shuriken. Ninja who don't hide: loud, bright and festive, not stealthy.
// Axel picked three main images and all 23 act options: the shuriken wheel (A), the key's own five-blade shuriken lifting
// off and spinning up into a giant wheel the camera rides through in every act; ninja who don't hide (B), a bright
// festival street, lanterns in deep perspective, red and gold everywhere; along the blade (D), the camera skimming the
// Ninja Ichibantou toward the shuriken turning on its guard like a turbine. Normal key size. Act 2 is set pieces, not a
// chase. The extra ranger is only hinted, with no colour or identity: an empty sixth fold of cloth, a stranger on a far
// rooftop, a late grey plume of smoke, a ghost sixth blade behind the key.
// Kept apart from Kakuranger (no scroll, ink, brush or moonlit stealth; no paper screens) and Hurricaneger (no storm or
// cyclone): this is warm daylight, dawn and a lantern festival, and the motion is spinning blades. Part 36, the aerials
// (a mirrored pair: two thin rods on the head with green tips), lands as two thrown kunai whose tips light like fuses.
(function (root) {
  'use strict';

  const { themes, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, mix, line, poly, disc, fade, glow, theatre, ring, label, ease, frac,
    rgba, light, deep, curve, puffs, ribbon, cloud, streaks, space } = root.SentaiKeyTurnKit.canvas;
  const { aim, face, seg, vfade, paint, depthKey, farPoint, clipNear, area } = space;
  const { sin, cos, PI, min, max, floor, hypot, abs, pow, atan2, sqrt } = Math;
  const white = '#ffffff';
  const red = '#B8262E', redH = '#ff6a5a', redD = '#5a0e12', gold = '#F7C548', goldH = '#fff0b0', goldD = '#8a5a12';
  const ink = '#140a0c', steel = '#c8ccd8', steelD = '#4a4e5e', jade = '#5cf08a', jadeH = '#d8ffe0';
  const paper = '#ffe6b0', wood = '#8a5a34', woodD = '#3a2214', woodH = '#c89060';
  // The five on the key's marks, left to right: white, blue, red in the middle, yellow, pink.
  const TEAM = [
    { c: '#eceef4', g: '#ffffff', civ: '#d8d8e0', name: 'white' },
    { c: '#2f6fe0', g: '#6aa8ff', civ: '#335a9a', name: 'blue' },
    { c: '#d8262e', g: '#ff6a5a', civ: '#b8322a', name: 'red' },
    { c: '#f2c230', g: '#ffe070', civ: '#c8a030', name: 'yellow' },
    { c: '#ef6fa8', g: '#ff9cc8', civ: '#c25a86', name: 'pink' }
  ];
  const RED = 2;
  const markAt = (x, y, z, i) => [x + z * (i - 2) * 22, y + z * 60];
  const hubAt = (x, y, z) => [x, y + 6 * z];
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const full = (c, X, Y, col) => { c.fillStyle = col; c.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6); };
  const add = (c, fn) => { c.save(); c.globalCompositeOperation = 'lighter'; fn(); c.restore(); };
  const tri3 = (col, l = 0.45, d = 0.6) => [light(col, l), col, deep(col, d)];
  // Every act's draw runs inside this: a frame that throws is skipped (and reported once) instead of stopping the act.
  // The extra restores only unwind the broken frame's saves: the canvas's pixel scale sits under the first save.
  function safe(name, draw) {
    let told = false;
    return (b, c, t) => {
      b.save(); c.save();
      try { draw(b, c, t); } catch (e) {
        if (!told) { told = true; root.console?.warn?.('Ninninger: skipped a frame in ' + name, e); }
      }
      for (let i = 0; i < 64; i++) { b.restore(); c.restore(); }
    };
  }
  // Projected points with the clipped ones dropped (null when too few survive), so an outline the camera clips never
  // reaches a draw call short of points.
  const projAll = (P, pts, need = 2) => { const out = []; for (const p of pts) { const q = P.proj(p); if (q) out.push([q[0], q[1]]); } return out.length >= need ? out : null; };
  const sz = (P, q, H, art) => P.f * H / q[2] / art;   // scale for a figure H world units tall, art units tall at 1

  // ---- 3D faces: posts, beams, boxes, slabs. ----
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cen3 = ps => { let x = 0, y = 0, z = 0; for (const p of ps) { x += p[0]; y += p[1]; z += p[2]; } return [x / ps.length, y / ps.length, z / ps.length]; };
  const tone = (col, k) => k > 1 ? light(col, min(0.85, k - 1)) : deep(col, clamp((1 - k) * 0.85, 0, 0.95));
  let SUN = unit([0.6, 0.6, -0.5]);
  // f: { p, col, ctr, a, em, emc }. o: { k, fog: [colour, near, far], rim }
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
      const k = (0.45 + 0.6 * max(0, dot3(n, SUN)) + 0.12 * n[1]) * (o.k ?? 1);
      let c1 = tone(f.col, k + 0.32), c2 = tone(f.col, k), c3 = tone(f.col, k - 0.34);
      if (o.fog) { const d = hypot(...sub(cen, P.pos)), u = clamp((d - o.fog[1]) / (o.fog[2] - o.fog[1]), 0, 0.92); c1 = tint(c1, o.fog[0], u); c2 = tint(c2, o.fog[0], u); c3 = tint(c3, o.fog[0], u); }
      const a = (f.a ?? 1) * (o.a ?? 1);
      if (a < 1) { c.save(); c.globalAlpha *= a; }
      poly(c, q, A > 200 ? vfade(c, q, c1, c2, c3) : c2, k > 0.85 && A > 90 ? rgba(o.rim || white, 0.22) : null, 1.1);
      if (a < 1) c.restore();
      if (f.em > 0) { const m = P.proj(cen); if (m) add(c, () => glow(c, m[0], m[1], min(600, P.f * 80 / m[2]), f.emc || f.col, f.em)); }
    }
  }
  // A box [x0, x1, y0, y1, z0, z1].
  function boxFaces(bx, col, o = {}, out = []) {
    const V = i => [i & 1 ? bx[1] : bx[0], i & 4 ? bx[3] : bx[2], i & 2 ? bx[5] : bx[4]];
    const ctr = [(bx[0] + bx[1]) / 2, (bx[2] + bx[3]) / 2, (bx[4] + bx[5]) / 2];
    for (const fc of [[0, 1, 5, 4], [3, 2, 6, 7], [2, 0, 4, 6], [1, 3, 7, 5], [4, 5, 7, 6], [0, 2, 3, 1]]) out.push({ p: fc.map(V), col: fc[0] === 4 && o.top ? o.top : col, ctr, a: o.a, em: fc[0] === 4 ? o.em : 0, emc: o.emc });
    return out;
  }
  // A beam from a to b (world points) with a square section w, as six faces (a fallen rafter, a post, a log).
  function beamFaces(a, b, w, col, o = {}, out = []) {
    const d = unit(sub(b, a)), up = abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const s1 = unit(cross(d, up)), s2 = unit(cross(s1, d)), h = w / 2;
    const corner = (p, i) => [p[0] + (i & 1 ? h : -h) * s1[0] + (i & 2 ? h : -h) * s2[0], p[1] + (i & 1 ? h : -h) * s1[1] + (i & 2 ? h : -h) * s2[1], p[2] + (i & 1 ? h : -h) * s1[2] + (i & 2 ? h : -h) * s2[2]];
    const A = [0, 1, 3, 2].map(i => corner(a, i)), B = [0, 1, 3, 2].map(i => corner(b, i)), ctr = mix3(a, b, 0.5);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; out.push({ p: [A[i], A[j], B[j], B[i]], col, ctr, a: o.a }); }
    out.push({ p: A.slice().reverse(), col: o.end || light(col, 0.15), ctr, a: o.a }, { p: B, col: o.end || light(col, 0.15), ctr, a: o.a });
    return out;
  }
  const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const faceItem = (items, c, P, faces, o) => { if (!faces.length) return; const ce = cen3(faces.map(f => cen3(f.p))); items.push({ d: depthKey(P, ce), draw: () => drawFaces(c, P, faces, o) }); };

  // ---- Skies, ground and air. ----
  const SKIES = {   // top, middle, horizon
    dawn: ['#3a3e7a', '#e88a7a', '#ffd8a0'],
    morning: ['#4a7ac0', '#a8c8e8', '#fff0d0'],
    noon: ['#3a78c8', '#8ab8e8', '#f0f4ff'],
    fear: ['#120818', '#4a1a3a', '#c8505a'],
    gold: ['#5a1a1a', '#d0603a', '#ffd070'],
    dusk: ['#1a1a48', '#a0405a', '#ffb070'],
    evening: ['#0e1034', '#5a2a5a', '#e0705a'],
    night: ['#04050e', '#101a3a', '#3a2a4a'],
    forge: ['#1a0406', '#6a1010', '#e0502a']
  };
  const skyMix = (A, B, u) => [0, 1, 2].map(j => tint(SKIES[A][j], SKIES[B][j], u));
  function sky(c, X, Y, P, cols, o = {}) {
    const hz = P ? P.horizon : 0;
    c.fillStyle = fade(c, 0, -Y * 1.8, 0, max(-Y * 1.2, min(Y * 1.6, hz + 30)), cols[0], cols[1], cols[2]);
    c.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    if (o.stars > 0) {
      c.save(); c.fillStyle = rgba(white, 0.8 * o.stars); c.beginPath();
      for (let i = 0; i < 220; i++) {
        const sx = (noise(i + 300) * 2 - 1) * X * 1.5 - (P ? P.yaw * 300 : 0) % (X * 3), sy = -Y * 1.4 + noise(i + 301) * (Y * 1.2 + hz), r = 0.5 + 1.5 * noise(i + 302) * (0.7 + 0.3 * sin((o.t || 0) * 2 + i));
        c.moveTo(sx + r, sy); c.arc(sx, sy, r, 0, tau);
      }
      c.fill(); c.restore();
    }
    if (o.sun && P) {
      const sp = farPoint(P, o.sun[0], o.sun[1]);
      if (sp) add(c, () => { glow(c, sp[0], sp[1], o.sunR || 1100, o.sunC || '#ffd8a0', 0.55 * (o.sunA ?? 1)); glow(c, sp[0], sp[1], 240, o.sunC || '#fff0c8', 0.9 * (o.sunA ?? 1)); disc(c, sp[0], sp[1], o.disc || 34, rgba(o.discC || '#fff8e8', 0.95 * (o.sunA ?? 1))); });
    }
    if (o.moon && P) {
      const mp = farPoint(P, o.moon[0], o.moon[1]);
      if (mp) { add(c, () => glow(c, mp[0], mp[1], 300, '#ffe8c8', 0.45)); disc(c, mp[0], mp[1], o.moonR || 30, fade(c, mp[0] - 20, mp[1] - 20, mp[0] + 20, mp[1] + 20, '#fffaf0', '#f0e2c8', '#b8a080')); }
    }
    if (o.clouds > 0 && P) {
      for (let i = 0; i < 8; i++) {
        const p = farPoint(P, (P.yaw - 1.2) + i * 0.34 + 0.08 * noise(i + 40), 0.06 + 0.12 * noise(i + 41));
        if (!p) continue;
        c.save(); c.globalAlpha *= o.clouds * (0.5 + 0.4 * noise(i + 42));
        cloud(c, p[0] + (o.drift || 0) * (o.t || 0), p[1], 0.9 + 0.8 * noise(i + 43), o.cloudTop || '#ffd2b0', o.cloudBot || '#8a4a5a', o.cloudHi || '#fff0d0', 0.3);
        c.restore();
      }
    }
  }
  const flat = (c, P, cols, depth = 620) => fade(c, 0, P.horizon + depth, 0, P.horizon, cols[0], cols[1], cols[2]);
  function ground(c, P, cols, R = 90000, y = 0) {
    const cx = P.pos[0], cz = P.pos[2];
    face(c, P, [[cx - R, y, cz - R], [cx + R, y, cz - R], [cx + R, y, cz + R], [cx - R, y, cz + R]], flat(c, P, cols));
  }
  function haze(c, X, P, col, a = 0.6, h = 120) {
    const hz = P.horizon;
    c.save(); c.globalAlpha *= a;
    c.fillStyle = fade(c, 0, hz - h * 2.2, 0, hz + h, rgba(col, 0), rgba(col, 0.75), rgba(col, 0)); c.fillRect(-X * 1.8, hz - h * 2.2, X * 3.6, h * 3.2);
    c.restore();
  }
  // Far hills on the horizon: soft rolling crests, shaded from the lit top down.
  function hills(c, P, el0, el1, seed, cols, o = {}) {
    const pts = [], n = 46;
    for (let i = 0; i <= n; i++) {
      const az = P.yaw - 1.4 + i * 2.8 / n, k = floor(az * 5 + seed), u = frac(az * 5 + seed);
      const e = el0 + (el1 - el0) * lerp(noise(k * 3 + seed), noise(k * 3 + 3 + seed), ease(u));
      const p = farPoint(P, az, e);
      if (p) pts.push(p);
    }
    if (pts.length < 3) return;
    const base = P.horizon + 4;
    pts.push([pts[pts.length - 1][0], base], [pts[0][0], base]);
    let top = 1e9; for (const p of pts) top = min(top, p[1]);
    poly(c, pts, fade(c, 0, top, 0, base, cols[0], cols[1], cols[2]), o.rim ? rgba(o.rim, 0.45) : null, 1.2);
  }
  // Dust, petals, embers in screen space; v scales the speed (negative rises).
  function motes(c, X, Y, t, n, col, a, seed = 0, v = 1, size = 1) {
    if (a <= 0) return;
    c.save(); c.fillStyle = rgba(col, min(1, a)); c.beginPath();
    for (let i = 0; i < n; i++) {
      const d = 0.3 + noise(i + seed + 2) * 0.7, x = -X * 1.2 + frac(noise(i + seed) + t * 0.012 * d + 0.04 * sin(t * 0.7 + i)) * X * 2.4;
      const y = -Y * 1.2 + frac(noise(i + seed + 1) + t * 0.05 * v * d) * Y * 2.4, r = (0.8 + 2.6 * d) * size;
      c.moveTo(x + r, y); c.arc(x, y, r, 0, tau);
    }
    c.fill(); c.restore();
  }
  // Sparks: hundreds of small hot points with short tails, spreading from (x, y) as u runs 0 to 1.
  function sparks(c, x, y, r, u, n, seed, col = goldH, a = 1, up = 0) {
    if (u <= 0 || u >= 1 || a <= 0) return;
    add(c, () => {
      c.lineCap = 'round';
      for (let i = 0; i < n; i++) {
        const an = noise(i + seed) * tau, sp = 0.35 + 0.65 * noise(i + seed + 1), d = r * sp * pow(u, 0.6);
        const px = x + cos(an) * d, py = y + sin(an) * d * 0.75 + u * u * 120 * (1 - up) - up * u * 160 * sp;
        const tl = 8 + 14 * sp * (1 - u);
        line(c, [[px, py], [px - cos(an) * tl, py - sin(an) * tl * 0.75]], rgba(i % 3 ? col : white, a * (1 - u) * (0.5 + 0.5 * sp)), 1.2 + 1.6 * sp);
      }
    });
  }
  // Soft dips to dark between shots (never a bright flash: Axel finds repeated flashes hard on the eyes).
  function dips(c, X, Y, t, cuts, col = '#0a0406') {
    for (const ct of cuts) { const u = gate(t, ct - 0.32, ct - 0.02, ct + 0.02, ct + 0.4); if (u > 0) full(c, X, Y, rgba(col, 0.88 * u)); }
  }
  // The act change: a five-blade shuriken sweeps across the screen, its blades covering it like a wipe (u 0 to 1 and
  // back), turning as it goes. Dark red and gold, never bright.
  function bladeWipe(c, X, Y, u, t = 0) {
    if (u <= 0.002) return;
    const e = ease(clamp(u, 0, 1)), R = hypot(X, Y) * 1.6;
    c.save();
    c.translate(lerp(-X * 0.2, 0, e), 0); c.rotate(t * 1.6 + e * 2.4);
    for (let i = 0; i < 5; i++) {
      c.save(); c.rotate(i * tau / 5);
      const w = lerp(0.05, 0.75, e);
      poly(c, [[0, 0], [R * 0.18, -R * w * 0.5], [R, -R * w * 0.35], [R * 0.4, R * w * 0.12]], fade(c, 0, -R * 0.3, R, 0, '#2a0608', '#6a1216', redD));
      line(c, [[R * 0.18, -R * w * 0.5], [R, -R * w * 0.35]], rgba(gold, 0.35 * e), 3);
      c.restore();
    }
    disc(c, 0, 0, 40 + 400 * e, fade(c, 0, -400, 0, 400, '#3a0a0c', '#1a0406', '#0a0204'));
    ring(c, 0, 0, 40 + 400 * e, rgba(gold, 0.4 * e), 4);
    c.restore();
  }
  // A smooth closed outline through pts, shaded from its top-left (light) to its bottom-right (deep).
  function blob(c, pts, cols, rim = 0, edge = null) {
    const n = pts.length;
    if (n < 3) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of pts) { x0 = min(x0, p[0]); y0 = min(y0, p[1]); x1 = max(x1, p[0]); y1 = max(y1, p[1]); }
    c.beginPath();
    const m0 = [(pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2];
    c.moveTo(m0[0], m0[1]);
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
    c.closePath();
    c.fillStyle = fade(c, x0 + (x1 - x0) * 0.2, y0, x0 + (x1 - x0) * 0.6, y1, cols[0], cols[1], cols[2]);
    c.fill();
    if (edge) { c.strokeStyle = edge; c.lineWidth = 1.4; c.stroke(); }
    if (rim > 0) { c.save(); c.clip(); c.strokeStyle = rgba(white, rim); c.lineWidth = 3; c.translate(1.5, 2.5); c.stroke(); c.restore(); }
  }
  function limb(c, a, b, w0, w1, cols, rim = 0) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const q = [[a[0] + nx * w0 / 2, a[1] + ny * w0 / 2], [b[0] + nx * w1 / 2, b[1] + ny * w1 / 2], [b[0] - nx * w1 / 2, b[1] - ny * w1 / 2], [a[0] - nx * w0 / 2, a[1] - ny * w0 / 2]];
    poly(c, q, fade(c, q[0][0], q[0][1], q[3][0], q[3][1], cols[0], cols[1], cols[2]));
    disc(c, b[0], b[1], w1 / 2, cols[1]);
    if (rim) line(c, [q[0], q[1]], rgba(white, rim), 1.3);
  }
  const rot = (p, a) => [p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)];

  // ---- The shuriken. ----
  // The key's own blade: one of five, from the hub (0, 0) out to its tip, in key art units (the key's emblem is this
  // blade turned five times round (120, 112)). R scales it so the tip sits R from the hub.
  const BLADE = [[0, 0], [8, -28], [28, -48], [20, -18]];
  const BLADE_R = hypot(28, 48);
  // A five-blade shuriken at (x, y), radius r, turned by ang; squash flattens it into a disc seen at an angle (tilt
  // turns the flattening axis). o: { cols (one colour per blade, or one), a, glow, hub, rim, dark 0-1, ghost (alpha of
  // a faint sixth blade drawn behind), blur (motion smear 0-1) }
  function shuriken(c, x, y, r, ang, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || r <= 0.3) return;
    const k = r / BLADE_R, squash = o.squash ?? 1;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(o.tilt || 0); c.scale(1, squash); c.rotate(ang - (o.tilt || 0));
    if (o.glow > 0) add(c, () => glow(c, 0, 0, r * 2.4, o.glowC || gold, o.glow));
    if (o.ghost > 0) {   // a sixth blade's ghost, between two of the five, a little behind
      c.save(); c.globalAlpha *= o.ghost; c.rotate(tau / 10);
      poly(c, BLADE.map(p => [p[0] * k * 1.04, p[1] * k * 1.04]), rgba('#c8ccd8', 0.35), rgba(white, 0.6), 1.4);
      c.restore();
    }
    if (o.blur > 0) {
      c.save(); c.globalAlpha *= 0.35 * o.blur;
      disc(c, 0, 0, r * 0.95, rgba(Array.isArray(o.cols) ? o.cols[0] : (o.cols || gold), 0.5));
      c.restore();
    }
    for (let i = 0; i < 5; i++) {
      const col = Array.isArray(o.cols) ? o.cols[i % o.cols.length] : (o.cols || gold);
      const cc = o.dark > 0 ? tint(col, '#1a0a14', o.dark) : col;
      c.save(); c.rotate(i * tau / 5);
      const pts = BLADE.map(p => [p[0] * k, p[1] * k]);
      poly(c, pts, fade(c, 0, 0, 24 * k, -44 * k, deep(cc, 0.45), cc, light(cc, 0.55)));
      // the bevel: a lit facet along the leading edge, a dark one along the trailing edge
      poly(c, [pts[0], pts[1], pts[2], [14 * k, -26 * k]], rgba(white, 0.18 * (1 - (o.dark || 0))));
      if (o.rim !== false) line(c, [pts[1], pts[2]], rgba(white, 0.55 * (1 - (o.dark || 0) * 0.7)), max(0.8, 1.6 * k));
      line(c, [pts[2], pts[3], pts[0]], rgba(deep(cc, 0.7), 0.6), max(0.6, 1.2 * k));
      c.restore();
    }
    const hr = 16 * k;
    disc(c, 0, 0, hr, fade(c, -hr, -hr, hr, hr, light(o.hub || gold, 0.5), o.hub || gold, deep(o.hub || gold, 0.6)));
    disc(c, 0, 0, hr * 0.45, fade(c, -hr, -hr, hr, hr, '#3a2a1a', '#140a06', '#000000'));
    ring(c, 0, 0, hr, rgba(white, 0.4), max(0.6, 1.2 * k));
    c.restore();
  }
  // A shuriken lying in the world: centre p, radius r, its disc in the plane spanned by u and v (unit vectors), turned
  // by ang. Each blade is projected corner by corner so it foreshortens properly. o as shuriken().
  function shuriken3(c, P, p, r, ang, u, v, o = {}) {
    const k = r / BLADE_R, cols = o.cols || gold;
    const W = (x, y) => [p[0] + (x * u[0] + y * v[0]) * k, p[1] + (x * u[1] + y * v[1]) * k, p[2] + (x * u[2] + y * v[2]) * k];
    c.save(); c.globalAlpha *= o.a ?? 1;
    for (let i = 0; i < 5; i++) {
      const an = ang + i * tau / 5, ca = cos(an), sa = sin(an);
      const pts = BLADE.map(([x, y]) => W(x * ca - y * sa, x * sa + y * ca));
      const q = projAll(P, pts, 3);
      if (!q) continue;
      const col = Array.isArray(cols) ? cols[i % cols.length] : cols, cc = o.dark > 0 ? tint(col, '#1a0a14', o.dark) : col;
      poly(c, q, fade(c, q[0][0], q[0][1], q[2][0], q[2][1], deep(cc, 0.45), cc, light(cc, 0.5)), rgba(white, 0.35), 1.2);
    }
    const hub = [];
    for (let i = 0; i < 14; i++) { const an = i / 14 * tau; hub.push(W(16 * cos(an), 16 * sin(an))); }
    const hq = projAll(P, hub, 3);
    if (hq) poly(c, hq, fade(c, hq[0][0], hq[3][1], hq[7][0], hq[10][1], light(o.hub || gold, 0.4), o.hub || gold, deep(o.hub || gold, 0.6)), rgba(white, 0.4), 1);
    c.restore();
  }
  // The Ninja Ichibantou: a short straight sword from the pommel (x, y) pointing along ang, length L. Its round guard
  // carries a Nin Shuriken (spin turns it, col its face). o: { a, col, spin, glow, sheath }
  function sword(c, x, y, L, ang, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(ang);
    const s = L / 300;
    c.scale(s, s);
    // grip: wrapped red, a gold pommel
    poly(c, [[0, -9], [88, -10], [88, 10], [0, 9]], fade(c, 0, -10, 0, 10, redH, red, redD));
    for (let i = 0; i < 7; i++) line(c, [[8 + i * 11, -9], [16 + i * 11, 9]], rgba(ink, 0.5), 2.2);
    disc(c, 0, 0, 11, fade(c, -11, -11, 11, 11, goldH, gold, goldD));
    // the guard: a round plate, the shuriken face set in it
    disc(c, 100, 0, 30, fade(c, 80, -30, 120, 30, '#5a5e6e', '#22242e', '#0a0a10'));
    ring(c, 100, 0, 30, rgba(gold, 0.8), 3);
    shuriken(c, 100, 0, 24, o.spin || 0, { cols: o.col || gold, glow: o.glow || 0, glowC: o.col || gold });
    // the blade: steel with a light ridge and a wavy temper line
    if (!o.sheath) {
      poly(c, [[128, -9], [290, -8], [300, 0], [290, 8], [128, 9]], fade(c, 0, -9, 0, 9, '#ffffff', steel, steelD));
      const hm = []; for (let i = 0; i <= 16; i++) hm.push([130 + i * 10, 3 + 2 * sin(i * 1.7)]);
      line(c, hm, rgba(white, 0.6), 1.5);
      line(c, [[130, -2], [292, -1]], rgba(white, 0.8), 1);
    } else poly(c, [[128, -11], [296, -10], [302, 0], [296, 10], [128, 11]], fade(c, 0, -11, 0, 11, '#4a4e5e', '#1a1c24', '#000000'));
    c.restore();
  }
  // A paper lantern (chochin): an oval of lit paper with ribs, black caps, a red band; r is its half height.
  function lantern(c, x, y, r, t, seed = 0, o = {}) {
    if (r < 0.6) return;
    const a = o.a ?? 1, w = r * 0.78, sw = 0.06 * sin(t * 1.6 + seed);
    if (r < 4) { c.beginPath(); c.ellipse(x, y, w, r, 0, 0, tau); c.fillStyle = rgba(light(o.col || '#e83a2a', 0.35), a); c.fill(); return; }
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(sw);
    if (r > 6) add(c, () => glow(c, 0, 0, r * 3.2, o.glowC || '#ffb050', 0.35 * (o.lit ?? 1)));
    const body = o.col || '#e83a2a';
    c.beginPath(); c.ellipse(0, 0, w, r, 0, 0, tau);
    c.fillStyle = fade(c, -w, -r, w, r, light(body, 0.55), body, deep(body, 0.45)); c.fill();
    if (r > 7) {
      c.save(); c.clip();
      add(c, () => { c.fillStyle = rgba('#ffd890', 0.45 * (o.lit ?? 1)); c.fillRect(-w * 0.55, -r, w * 0.9, r * 2); });
      for (let i = -3; i <= 3; i++) line(c, [[-w, i * r / 3.6], [w, i * r / 3.6]], rgba(deep(body, 0.5), 0.45), max(0.6, r * 0.04));
      if (o.band !== false) { c.fillStyle = rgba(o.bandC || '#1a0a0a', 0.65); c.fillRect(-w, -r * 0.12, w * 2, r * 0.24); }
      c.restore();
    }
    poly(c, [[-w * 0.5, -r * 1.02], [w * 0.5, -r * 1.02], [w * 0.4, -r * 1.16], [-w * 0.4, -r * 1.16]], '#1a1010');
    poly(c, [[-w * 0.5, r * 1.02], [w * 0.5, r * 1.02], [w * 0.4, r * 1.16], [-w * 0.4, r * 1.16]], '#1a1010');
    c.restore();
  }
  // A string of lanterns sagging between two world points; returns nothing. n lanterns, each of world radius rr.
  function lanternString(c, P, a, b, n, rr, t, seed, o = {}) {
    const sag = o.sag ?? 60, pts = [];
    for (let i = 0; i <= 20; i++) { const u = i / 20, p = mix3(a, b, u); p[1] -= sag * 4 * u * (1 - u); pts.push(p); }
    const q = projAll(P, pts);
    if (q) line(c, q, rgba('#2a1a14', 0.7), 1.2);
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, p = mix3(a, b, u); p[1] -= sag * 4 * u * (1 - u) + rr * 1.3;
      const s = P.proj(p);
      if (s) lantern(c, s[0], s[1], P.f * rr / s[2], t, seed + i, { col: o.cols ? o.cols[(i + seed) % o.cols.length] : undefined, lit: o.lit, a: o.a });
    }
  }

  // ---- People. ----
  // A shaded figure standing at (x, y) (its feet), s scale (art 220 tall). o: { a, body, leg, arm, hair, ninja (suit
  // on), suit 0-1 (civilian to suit), helm, pose ('stand', 'leap', 'pose', 'hold', 'throw', 'crouch', 'wave', 'reach'),
  // ph (pose phase), dir (1 faces right, -1 left), head (tilt), scarf (tail wave phase) }. Returns the right hand's point.
  const SKIN = '#e8b48c', HAIR = '#2a1a12';
  function person(c, x, y, s, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0.002) return null;
    const ph = o.ph || 0, pose = o.pose || 'stand', dir = o.dir || 1;
    const suit = o.ninja ? (o.suit ?? 1) : 0, body = o.body, legC = o.leg || deep(body, 0.5);
    if (s < 0.13) {   // far away: a few shaded shapes are enough
      c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * dir, s);
      poly(c, [[-14, 0], [-12, -100], [12, -100], [14, 0]], legC);
      poly(c, [[-26, -168], [26, -168], [21, -96], [-21, -96]], fade(c, -26, -168, 26, -96, light(body, 0.35), body, deep(body, 0.55)));
      if (pose === 'wave') line(c, [[24, -160], [52 + 10 * sin(ph * tau * 2), -204]], body, 12);
      disc(c, 0, -190, 21, suit > 0.5 ? (o.helm || body) : (o.hair || HAIR));
      if (suit < 0.5) disc(c, 4, -184, 15, SKIN);
      c.restore();
      return [x + 36 * s * dir, y - 96 * s];
    }
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * dir, s);
    let hipX = 0, hipY = -100, lean = 0, lk = [-14, -52], rk = [14, -52], lf = [-16, 0], rf = [16, 0];
    let le = [-34, -128], lh = [-36, -96], re = [34, -128], rh = [36, -96], headTilt = o.head || 0, bob = 0;
    if (pose === 'leap') {        // knees tucked, arms swept back
      lk = [-6, -72]; rk = [18, -80]; lf = [-24, -40]; rf = [0, -46]; le = [-40, -150]; lh = [-62, -132]; re = [30, -150]; rh = [-6, -132]; lean = 0.35;
    } else if (pose === 'pose') {  // roll call: wide stance, one arm out, one hand up in a sign
      const u = ease(clamp(ph, 0, 1));
      lf = [-34 * u - 16 * (1 - u), 0]; rf = [34 * u + 16 * (1 - u), 0]; lk = [-28 * u - 14, -50]; rk = [28 * u + 14, -50]; hipY = -100 + 12 * u;
      le = [-44, -150]; lh = [lerp(-36, -88, u), lerp(-96, -158, u)]; re = [36, -140]; rh = [lerp(36, 20, u), lerp(-96, -176, u)];
    } else if (pose === 'hold') {  // both hands up at the chest holding something (the sword)
      le = [-30, -130]; lh = [-6, -150]; re = [30, -132]; rh = [8, -156];
    } else if (pose === 'throw') { // the right arm whips forward
      const u = clamp(ph, 0, 1), w = sin(u * PI);
      re = [lerp(30, 40, u), lerp(-170, -150, u)]; rh = [lerp(-10, 80, u), lerp(-200, -150, u)]; le = [-40, -140]; lh = [-54 + 20 * w, -120]; lean = 0.12 * w;
      lf = [-28, 0]; rf = [26, 0]; lk = [-22, -50]; rk = [18, -50];
    } else if (pose === 'crouch') {
      hipY = -64; lk = [-26, -34]; rk = [26, -34]; lf = [-24, 0]; rf = [24, 0]; le = [-36, -100]; lh = [-30, -60]; re = [36, -100]; rh = [40, -66]; lean = 0.1;
    } else if (pose === 'wave') {
      const u = sin(ph * tau * 2); re = [40, -160]; rh = [52 + 10 * u, -204]; le = [-34, -128]; lh = [-36, -96];
    } else if (pose === 'reach') {
      re = [36, -150]; rh = [80, -170]; le = [-34, -128]; lh = [-36, -96]; lean = 0.08;
    }
    c.rotate(lean);
    c.translate(0, -bob);
    const hip = [hipX, hipY];
    const legCols = tri3(legC, 0.3, 0.55), legFar = tri3(deep(legC, 0.2), 0.15, 0.5);
    limb(c, [hip[0] - 12, hip[1]], lk, 20, 16, legFar); limb(c, lk, lf, 16, 13, legFar);
    limb(c, [hip[0] + 12, hip[1]], rk, 20, 16, legCols, 0.2); limb(c, rk, rf, 16, 13, legCols);
    const boot = suit > 0.5 ? '#f2f2ee' : '#2a2018';
    for (const f of [lf, rf]) poly(c, [[f[0] - 9, f[1] - 8], [f[0] + 10, f[1] - 8], [f[0] + 12, f[1] + 2], [f[0] - 10, f[1] + 2]], fade(c, f[0], f[1] - 8, f[0], f[1] + 2, light(boot, 0.3), boot, deep(boot, 0.5)));
    // the scarf tail behind the neck
    if (suit > 0.3 || o.scarf != null) {
      const sc = o.scarfC || body, w = o.scarf || 0, pts = [];
      for (let i = 0; i <= 6; i++) pts.push([hip[0] * 0.6 - 10 - i * 12, -176 + i * 4 + 6 * sin(w * 6 + i * 0.9)]);
      c.save(); c.globalAlpha *= max(suit, o.scarf != null ? 1 : 0);
      ribbon(c, pts.slice().reverse(), 7, sc, 0.9);
      line(c, pts, rgba(deep(sc, 0.3), 0.8), 5);
      c.restore();
    }
    // torso
    const tor = [[hip[0] - 26, -168], [hip[0] + 26, -168], [hip[0] + 21, -100], [hip[0] - 21, -100]];
    poly(c, tor, fade(c, hip[0] - 26, -168, hip[0] + 26, -100, light(body, 0.35), body, deep(body, 0.55)));
    if (suit > 0) {   // the suit: dark side panels, a gold sash across the chest, a black belt with a round buckle
      c.save(); c.globalAlpha *= suit;
      poly(c, [[hip[0] - 26, -168], [hip[0] - 17, -168], [hip[0] - 14, -100], [hip[0] - 21, -100]], rgba('#121216', 0.9));
      poly(c, [[hip[0] + 26, -168], [hip[0] + 17, -168], [hip[0] + 14, -100], [hip[0] + 21, -100]], rgba('#121216', 0.9));
      poly(c, [[hip[0] - 22, -166], [hip[0] - 10, -166], [hip[0] + 22, -122], [hip[0] + 22, -110]], fade(c, 0, -166, 0, -110, goldH, gold, goldD));
      poly(c, [[hip[0] - 21, -108], [hip[0] + 21, -108], [hip[0] + 21, -100], [hip[0] - 21, -100]], '#141418');
      disc(c, hip[0], -104, 5.5, fade(c, hip[0] - 5, -109, hip[0] + 5, -99, goldH, gold, goldD));
      // the sword's hilt over the back shoulder
      limb(c, [hip[0] - 30, -150], [hip[0] - 46, -198], 6, 6, [redH, red, redD]);
      c.restore();
    } else poly(c, [[hip[0] - 21, -108], [hip[0] + 21, -108], [hip[0] + 21, -100], [hip[0] - 21, -100]], '#2a1e16');
    line(c, [tor[0], tor[3]], rgba(white, 0.25), 1.5);
    // arms
    const armC = o.arm || body;
    limb(c, [hip[0] - 26, -162], le, 15, 12, tri3(deep(armC, 0.1), 0.2, 0.55)); limb(c, le, lh, 12, 10, tri3(deep(armC, 0.1), 0.2, 0.55));
    limb(c, [hip[0] + 26, -162], re, 15, 12, tri3(armC, 0.35, 0.5), 0.2); limb(c, re, rh, 12, 10, tri3(armC, 0.35, 0.5));
    const glove = suit > 0.5 ? '#f4f2ea' : SKIN;
    disc(c, lh[0], lh[1], 7, glove); disc(c, rh[0], rh[1], 7, glove);
    if (o.holds) sword(c, rh[0], rh[1], 150, -PI / 2 - 0.15, { spin: o.spin || 0, col: o.holds, glow: o.swordGlow || 0 });
    // head
    c.save(); c.translate(hip[0] * 0.6, -190); c.rotate(headTilt);
    disc(c, 0, 26, 7, fade(c, -7, 20, 7, 32, light(SKIN, 0.2), SKIN, deep(SKIN, 0.4)));
    if (suit < 1) {
      c.save(); c.globalAlpha *= 1 - suit;
      disc(c, 0, 2, 19, fade(c, -19, -17, 19, 21, light(SKIN, 0.3), SKIN, deep(SKIN, 0.4)));
      blob(c, [[-20, -2], [-16, -18], [0, -24], [16, -18], [21, -4], [12, -12], [-6, -14]], tri3(o.hair || HAIR, 0.25, 0.5));
      disc(c, 6, 2, 2.2, '#20140c'); disc(c, 14, 2, 2, '#20140c');
      if (o.grin) line(c, [[4, 10], [10, 13], [16, 10]], '#7a2a1a', 2);
      c.restore();
    }
    if (suit > 0) {   // the helmet: the member's colour, a black visor cut like a blade pointing down, a gold brow plate
      c.save(); c.globalAlpha *= suit;
      const hc = o.helm || body;
      disc(c, 0, 0, 21, fade(c, -21, -21, 21, 21, light(hc, 0.45), hc, deep(hc, 0.6)));
      poly(c, [[-17, -6], [17, -6], [15, 4], [4, 6], [0, 16], [-4, 6], [-15, 4]], fade(c, 0, -6, 0, 16, '#3a3a48', '#0c0c10', '#000000'));
      poly(c, [[-12, -14], [12, -14], [8, -9], [-8, -9]], fade(c, 0, -14, 0, -9, goldH, gold, goldD));
      c.beginPath(); c.arc(0, 0, 19, -2.6, -1.4); c.strokeStyle = rgba(white, 0.55); c.lineWidth = 2; c.stroke();
      c.restore();
    }
    c.restore();
    c.restore();
    const r = rot([rh[0] * s * dir, (rh[1] - bob) * s], lean * dir);
    return [x + r[0], y + r[1]];
  }
  const ninja = (c, x, y, s, j, o = {}) => person(c, x, y, s, Object.assign({ ninja: true, body: tint(TEAM[j].civ, TEAM[j].c, o.suit ?? 1), leg: tint('#2a2a34', TEAM[j].c, (o.suit ?? 1) * 0.85), helm: TEAM[j].c, scarfC: TEAM[j].c }, o));
  const civ = (c, x, y, s, shirt, o = {}) => person(c, x, y, s, Object.assign({ body: shirt, leg: o.leg || '#2c3240', hair: o.hair }, o));

  // A foot soldier: a hunched, hooded figure in wrapped grey cloth, its face a blank pale oval. o: { a, ph, dir, rise
  // 0-1 (climbing out of the ground: drawn cut off below its waist line), fall 0-1 }
  function soldier(c, x, y, s, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0.002) return;
    const ph = o.ph || 0, dir = o.dir || 1, rs = o.rise ?? 1;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * dir, s);
    if (rs < 1) { c.beginPath(); c.rect(-200, -400, 400, 400); c.clip(); c.translate(0, (1 - rs) * 220); }
    c.rotate(0.12 + (o.fall || 0) * 1.3);
    const cl = ['#9a948a', '#5a5650', '#26241f'], dk = ['#6a645a', '#3a3630', '#14120f'];
    const sw = sin(ph * tau);
    limb(c, [-10, -96], [-16 + 8 * sw, -48], 18, 15, dk); limb(c, [-16 + 8 * sw, -48], [-20 + 10 * sw, 0], 15, 12, dk);
    limb(c, [10, -96], [16 - 8 * sw, -48], 18, 15, cl); limb(c, [16 - 8 * sw, -48], [18 - 10 * sw, 0], 15, 12, cl);
    blob(c, [[-30, -170], [26, -176], [32, -100], [-26, -94]], cl, 0.25);
    for (let i = 0; i < 4; i++) line(c, [[-28, -160 + i * 18], [30, -150 + i * 18]], rgba('#2a2620', 0.5), 2.2);
    limb(c, [-24, -160], [-44, -120 - 10 * sw], 13, 11, dk); limb(c, [-44, -120 - 10 * sw], [-40, -86], 11, 9, dk);
    limb(c, [24, -162], [46, -128 + 10 * sw], 13, 11, cl); limb(c, [46, -128 + 10 * sw], [58, -96], 11, 9, cl);
    // the hood and the blank face
    blob(c, [[-24, -186], [-6, -222], [22, -214], [28, -180], [10, -168], [-18, -168]], dk);
    c.beginPath(); c.ellipse(10, -190, 12, 15, 0.1, 0, tau); c.fillStyle = fade(c, 0, -205, 20, -175, '#f4ece0', '#c8bca8', '#7a6e5c'); c.fill();
    line(c, [[2, -196], [18, -194]], rgba('#3a3026', 0.35), 1.5);
    c.restore();
  }
  // The hooded figure with the mallet, in silhouette with a dim rim. lift 0-1 raises the mallet.
  function hooded(c, x, y, s, lift, a = 1) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    const sil = ['#2a1a22', '#140a10', '#050204'];
    blob(c, [[-34, 0], [-30, -120], [-20, -190], [0, -226], [22, -192], [30, -120], [36, 0]], sil, 0.12);
    const hand = [lerp(30, 20, lift), lerp(-110, -230, lift)];
    limb(c, [18, -170], hand, 14, 11, sil);
    // the mallet: a short handle, a heavy round head
    c.save(); c.translate(hand[0], hand[1]); c.rotate(lerp(0.9, -0.2, lift));
    limb(c, [0, 0], [0, -70], 8, 7, ['#6a4a2a', '#3a2410', '#140a04']);
    poly(c, [[-26, -70], [26, -70], [24, -104], [-24, -104]], fade(c, -26, -104, 26, -70, '#a08050', '#5a3a1a', '#1a0e06'), rgba(gold, 0.5), 1.5);
    c.restore();
    add(c, () => { disc(c, 6, -196, 2.4, rgba('#ff4a3a', 0.8)); disc(c, -4, -196, 2.4, rgba('#ff4a3a', 0.8)); });
    c.restore();
  }
  // The warlord's shape in smoke: a dark mass shaped like a horned helmet over broad shoulders, its edges breaking into
  // puffs that drift; at (x, y) (its chin), size s, u 0-1 how far it has gathered. Two red eye glints. Never solid.
  const WARLORD = [[-420, 260], [-380, 120], [-260, 60], [-150, 40], [-170, 10], [-230, 0], [-200, -60], [-150, -90], [-130, -150], [-200, -260], [-260, -380], [-230, -420], [-190, -300], [-110, -200], [-90, -220], [0, -250], [90, -220], [110, -200], [190, -300], [230, -420], [260, -380], [200, -260], [130, -150], [150, -90], [200, -60], [230, 0], [170, 10], [150, 40], [260, 60], [380, 120], [420, 260]];
  const WEDGE = []; for (let i = 0; i < WARLORD.length - 1; i++) for (let j = 0; j < 4; j++) WEDGE.push(mix(WARLORD[i], WARLORD[i + 1], j / 4));
  function warlordSmoke(c, x, y, s, u, t, a = 1) {
    if (u <= 0 || a <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    const g = ease(u), wob = i => [6 * sin(t * 0.9 + i * 0.7), 5 * cos(t * 1.1 + i * 0.5)];
    c.save(); c.translate(0, 120 * (1 - g)); c.scale(0.6 + 0.4 * g, 0.6 + 0.4 * g);
    c.globalAlpha *= 0.85 * g;
    poly(c, WARLORD.map((p, i) => [p[0] + wob(i)[0], p[1] + wob(i)[1]]), fade(c, 0, -420, 0, 260, '#3a1a34', '#1a0a18', rgba('#0a0408', 0)));
    for (const [i, p] of WEDGE.entries()) {
      const r = 14 + 16 * noise(i + 700), d = frac(noise(i + 701) + t * 0.15);
      const px = p[0] + wob(i)[0], py = p[1] + wob(i)[1] - 60 * d;
      c.globalAlpha = a * 0.6 * g * (1 - d);
      disc(c, px, py, r * (1 + d), fade(c, px - r, py - r, px + r, py + r, '#6a4a62', '#2a1424', '#0a0408'));
    }
    c.globalAlpha = a * g;
    line(c, WARLORD.slice(9, 22).map((p, i) => [p[0] + wob(i + 9)[0], p[1] + wob(i + 9)[1]]), rgba('#c05a6a', 0.3), 3);
    const eye = rise(u, 0.7, 1) * (0.7 + 0.3 * sin(t * 3));
    if (eye > 0) add(c, () => { for (const ex of [-50, 50]) { glow(c, ex, -130, 70, '#ff3a2a', eye); poly(c, [[ex - 22, -136], [ex + 22, -134], [ex + 16, -124], [ex - 18, -126]], rgba('#ffb0a0', eye)); } });
    c.restore();
    c.restore();
  }
  // The first yokai: a hulking dark shape with one arm a running chainsaw (teeth crawl along its bar). x, y feet.
  function sawYokai(c, x, y, s, t, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0.002) return null;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * (o.dir || 1), s);
    const g = o.dark ? ['#3a2a3a', '#1a0e1a', '#060206'] : ['#7a5a6a', '#3a1e30', '#120610'];
    const lean = 0.08 * sin(t * 1.4) + (o.stagger || 0);
    c.rotate(lean);
    limb(c, [-30, -120], [-46, -60], 40, 32, g); limb(c, [-46, -60], [-50, 0], 32, 28, g);
    limb(c, [30, -120], [44, -60], 40, 32, g); limb(c, [44, -60], [52, 0], 32, 28, g);
    blob(c, [[-80, -280], [-30, -330], [50, -320], [90, -260], [70, -120], [-60, -110]], g, 0.18);
    // jagged shoulder blades and a crested head
    poly(c, [[-80, -280], [-130, -330], [-66, -300]], fade(c, -130, -330, -66, -280, '#c8c0d0', '#6a6070', '#2a2030'));
    poly(c, [[60, -300], [110, -360], [80, -290]], fade(c, 60, -360, 110, -290, '#c8c0d0', '#6a6070', '#2a2030'));
    blob(c, [[-30, -330], [-10, -380], [20, -386], [40, -350], [20, -326]], g);
    add(c, () => { glow(c, 6, -352, 40, '#ff6a2a', 0.8); disc(c, -4, -352, 3, '#ffd0a0'); disc(c, 16, -350, 3, '#ffd0a0'); });
    // the chainsaw arm
    limb(c, [70, -260], [120, -200], 30, 26, g);
    c.save(); c.translate(120, -200); c.rotate(-0.5 + 0.15 * sin(t * 2.2) + (o.swing || 0));
    poly(c, [[-10, -30], [50, -34], [50, 34], [-10, 30]], fade(c, 0, -34, 0, 34, '#e0a030', '#a86010', '#4a2a06'));
    poly(c, [[50, -16], [270, -12], [282, 0], [270, 12], [50, 16]], fade(c, 0, -16, 0, 16, '#e8ecf4', '#8a90a0', '#2a2e3a'));
    for (let i = 0; i < 22; i++) {   // the chain's teeth running round the bar
      const u = frac(i / 22 + t * 3), px = 54 + u * 440, top = px < 274 ? px : 274 - (px - 274), sg = px < 274 ? -1 : 1;
      poly(c, [[top - 5, sg * 14], [top + 5, sg * 14], [top + 3, sg * 22]], '#e8e8f0');
    }
    c.restore();
    c.restore();
    const tip = rot([(120 + 270 * cos(-0.5 + (o.swing || 0))) * s * (o.dir || 1), (-200 + 270 * sin(-0.5 + (o.swing || 0))) * s], lean);
    return [x + tip[0], y + tip[1]];
  }
  // A grass and earth mound top and a grave: a tall stone slab on a base.
  function graveFaces(out = []) {
    boxFaces([-70, 70, 0, 26, -50, 50], '#7a7468', { top: '#9a948a' }, out);
    boxFaces([-34, 34, 26, 210, -16, 16], '#8a8478', { top: '#b8b2a6' }, out);
    return out;
  }
  // Ninja-style pine: a crooked trunk and flat layered tufts, as a silhouette with a moonlit rim (used in Act 3).
  function pine(c, x, y, s, t, rim = '#ffe0b0') {
    c.save(); c.translate(x, y); c.scale(s, s);
    const tr = [[-14, 0], [-20, -120], [-4, -220], [30, -320], [10, -420], [26, -470], [44, -460], [30, -420], [52, -320], [18, -220], [6, -120], [14, 0]];
    poly(c, tr, fade(c, -20, -470, 50, 0, '#3a2418', '#1a0e08', '#060302'));
    line(c, tr.slice(6), rgba(rim, 0.35), 2);
    const tufts = [[-120, -300, 120], [90, -360, 130], [-60, -420, 100], [120, -230, 90], [-150, -200, 80], [40, -480, 90]];
    for (const [i, [tx, ty, tw]] of tufts.entries()) {
      const sw = 3 * sin(t * 0.8 + i);
      blob(c, [[tx - tw, ty + 10 + sw], [tx - tw * 0.6, ty - 22], [tx, ty - 30 + sw], [tx + tw * 0.7, ty - 20], [tx + tw, ty + 10 + sw], [tx, ty + 18]], ['#1e3a24', '#0e1e12', '#040a06']);
      line(c, [[tx - tw * 0.6, ty - 22], [tx, ty - 30 + sw], [tx + tw * 0.7, ty - 20]], rgba(rim, 0.3), 2);
    }
    c.restore();
  }
  // An old man sitting on a branch in silhouette: round head, a long beard, arms crossed; shake turns his head side to
  // side, laugh bobs him.
  function elder(c, x, y, s, shake, laugh, a = 1) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y + 3 * laugh * abs(sin(laugh * 20))); c.scale(s, s);
    const sil = ['#2a1e1a', '#120a08', '#040202'];
    limb(c, [-10, -40], [-40, -10], 18, 14, sil); limb(c, [-40, -10], [-38, 40], 14, 12, sil);
    limb(c, [10, -40], [36, -12], 18, 14, sil); limb(c, [36, -12], [46, 34], 14, 12, sil);
    blob(c, [[-34, -120], [30, -122], [40, -40], [-36, -36]], sil, 0.15);
    limb(c, [-30, -100], [24, -80], 16, 16, sil); limb(c, [30, -100], [-22, -84], 16, 16, sil);
    c.save(); c.translate(0, -146); c.rotate(0.25 * shake);
    disc(c, 0, 0, 24, fade(c, -24, -24, 24, 24, '#3a2a24', '#1a100c', '#060302'));
    blob(c, [[-14, 8], [14, 8], [10, 40], [0, 56], [-10, 40]], ['#d8d0c4', '#8a8478', '#3a3630'], 0.2);
    disc(c, 0, -26, 8, '#120a08');
    c.restore();
    c.save(); c.globalCompositeOperation = 'lighter';
    c.beginPath(); c.arc(0, -146, 24, -2.4, -0.8); c.strokeStyle = rgba('#ffe0b0', 0.45); c.lineWidth = 2.5; c.stroke();
    c.restore();
    c.restore();
  }
  // A helper machine, side on, rim-lit in its member's colour: kind 0 boxy carrier, 1 long dragon-headed, 2 round
  // pod, 3 dump truck, 4 winged. o: { a, rim, dark }
  function machine(c, x, y, s, kind, col, ang = 0, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0.002) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(ang); c.scale(s, s);
    const g = tri3(tint(col, '#1a1420', o.dark ?? 0.35), 0.35, 0.65);
    const S = [
      [[-90, -30], [-60, -60], [70, -60], [90, -20], [90, 30], [-90, 30]],
      [[-130, 0], [-80, -30], [60, -34], [110, -50], [140, -40], [120, -20], [140, -6], [60, 20], [-80, 26]],
      [[-70, 0], [-50, -50], [0, -64], [50, -50], [70, 0], [50, 44], [0, 56], [-50, 44]],
      [[-90, 30], [-90, -10], [-40, -10], [-30, -50], [20, -50], [30, -16], [90, -40], [100, 30]],
      [[-60, 0], [-140, -50], [-30, -20], [40, -26], [140, -50], [70, 0], [40, 24], [-40, 24]]
    ][kind];
    blob(c, S, g, 0.2);
    // the member colour along its top edge, a lit window and running lights
    c.save(); c.globalCompositeOperation = 'lighter';
    const top = S.filter(p => p[1] < 0);
    if (top.length > 1) line(c, top, rgba(col, 0.9), 4);
    glow(c, 20, -10, 30, col, 0.8);
    c.restore();
    for (const w of [-60, 0, 60]) disc(c, w, 28, 12, fade(c, w - 12, 16, w + 12, 40, '#5a5a6a', '#1a1a22', '#000000'));
    c.restore();
  }
  // A firework: one soft burst at (x, y) of radius r as u runs 0 to 1, in col, with falling glitter. Never full screen.
  function firework(c, x, y, r, u, col, seed, a = 1) {
    if (u <= 0 || u >= 1 || a <= 0) return;
    add(c, () => {
      const e = 1 - pow(1 - u, 3), fadeA = a * (1 - pow(u, 1.6));
      glow(c, x, y, r * 0.9, col, 0.22 * fadeA * (1 - u));
      for (let i = 0; i < 90; i++) {
        const an = i / 90 * tau + noise(i + seed) * 0.08, sp = 0.75 + 0.25 * noise(i + seed + 1), d = r * sp * e;
        const px = x + cos(an) * d, py = y + sin(an) * d + u * u * r * 0.35, tl = r * 0.12 * (1 - u);
        line(c, [[px, py], [px - cos(an) * tl, py - sin(an) * tl - 4 * u]], rgba(i % 4 ? col : white, fadeA * 0.85), 1.6 + 1.2 * sp);
        if (i % 3 === 0 && u > 0.4) disc(c, px + 4 * sin(i), py + 30 * (u - 0.4) * noise(i + seed + 2), 1.2, rgba(goldH, fadeA * 0.7 * (0.5 + 0.5 * sin(u * 40 + i))));
      }
    });
  }
  // A plume of coloured smoke rising from (x, y): stacked shaded puffs that billow up as u runs 0 to 1.
  function plume(c, x, y, h, u, col, seed, a = 1) {
    if (u <= 0 || a <= 0) return;
    c.save(); c.globalAlpha *= a * (1 - rise(u, 0.75, 1));
    const n = 16, e = ease(min(1, u * 1.4));
    for (let i = 0; i < n; i++) {
      const v = i / n, py = y - h * v * e, px = x + 30 * sin(v * 5 + seed + u * 2) * v, r = (14 + 46 * v) * (h / 360) * (0.6 + 0.6 * e) * (0.8 + 0.4 * noise(i + seed));
      disc(c, px, py, r, fade(c, px - r, py - r, px + r, py + r, light(col, 0.5), col, deep(col, 0.45)));
    }
    c.restore();
  }
  // The aerials: the robot's part 36, two thin rods with green tips, cropped from the render.
  function aerialPiece({ vector }, side) {
    const g = vector(root.SentaiRobot.render([36], { cradle: false }), -5, -22, 10, 44);
    const svg = g.firstElementChild;
    if (svg) { svg.setAttribute('viewBox', side < 0 ? '172 11 10 44' : '218 11 10 44'); svg.setAttribute('overflow', 'hidden'); }
    return g;
  }
  // A kunai drawn round a flying aerial: a leaf blade behind it pointing along ang, a ring at the tail, a glint.
  function kunai(c, p, z, ang, a = 1, t = 0) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(p[0], p[1]); c.rotate(ang); c.scale(z, z);
    poly(c, [[0, -34], [9, -14], [6, 4], [-6, 4], [-9, -14]], fade(c, -9, 0, 9, 0, '#ffffff', steel, steelD), rgba(white, 0.6), 0.8);
    limb(c, [0, 4], [0, 22], 4, 4, ['#3a3a44', '#1a1a20', '#000000']);
    ring(c, 0, 26, 4, rgba(steel, 0.9), 1.6);
    add(c, () => { const g = frac(t * 0.8); line(c, [[-8 + 16 * g, -20 + 6 * g], [-4 + 16 * g, -28 + 6 * g]], rgba(white, 0.8 * sin(g * PI)), 2); });
    c.restore();
  }
  // A green fuse spark running up a rod from a to b as u runs 0 to 1, and the tip lit after.
  function fuse(c, a, b, u, lit, t) {
    add(c, () => {
      if (u > 0 && u < 1) { const p = mix(a, b, u); glow(c, p[0], p[1], 26, jade, 0.9); for (let i = 0; i < 12; i++) { const an = noise(i + 40 + floor(t * 30)) * tau, d = 4 + 10 * noise(i + 41 + floor(t * 30)); line(c, [p, [p[0] + cos(an) * d, p[1] + sin(an) * d]], rgba(i % 2 ? jadeH : goldH, 0.9), 1.2); } }
      if (lit > 0) { glow(c, b[0], b[1], 34 + 6 * sin(t * 5), jade, lit * 0.9); disc(c, b[0], b[1], 2.4, rgba(white, lit)); }
    });
  }
  // The key in its corner: a warm glow and the five marks lighting.
  function keyLight(c, kp, kz, t, lit, a = 1) {
    if (a <= 0) return;
    add(c, () => {
      glow(c, kp[0], kp[1] + 10 * kz, 160 * kz * (1 + 0.08 * sin(t * 2)), gold, 0.3 * a);
      for (let j = 0; j < 5; j++) if (lit[j] > 0) { const mp = markAt(...kp, kz, j); glow(c, ...mp, 30 + 20 * lit[j], TEAM[j].g, min(1, lit[j]) * a); disc(c, ...mp, 3.5, rgba(white, min(1, lit[j]) * a)); }
    });
  }
  // The key's emblem copied in canvas over the key (so it can spin and lift off): the five blades in gold.
  const keyBlades = (c, kp, kz, ang, o = {}) => { const h = hubAt(...kp, kz); shuriken(c, h[0] + (o.dx || 0), h[1] + (o.dy || 0), (o.r || 56) * kz, ang, Object.assign({ cols: red, hub: gold }, o)); };

  // ================================= ACT 1: The Seals Break (46 s) =================================
  // Dawn over a wrecked dojo: broken posts, a fallen roof beam, dust in the light; a young man in red stands in the
  // rubble as faceless soldiers climb out of it and a hooded figure lifts a mallet and is gone. On a hilltop the
  // warlord's grave is ringed by planted sealing shuriken; they shake loose and scatter across the sky. Smoke pours out
  // of the grave and gathers over the town into a horned, armoured shape that drinks the town's fear. In a building
  // yard one shuriken comes down on a chainsaw and the first yokai stands up out of the sparks. On a low table five
  // swords lie on a red cloth beside an empty sixth fold; five hands take them. The key's own shuriken lifts off it and
  // spins up into a giant wheel that the camera passes through. Five raise their swords and spin the shuriken on the
  // guards (Shuriken Henge); the light runs to the key's marks and the suits come on. The wheel turns over the waking
  // town with the key at its hub.
  const ACT1 = [6.8, 12.4, 17.6, 22.8, 28.6, 35.4, 41.0, 46];

  // 1. The wrecked dojo (0 to 6.8 s).
  const POSTS = [[-240, 140, 260], [-120, 140, 150], [120, 140, 260], [240, 140, 96], [-240, 500, 200], [-120, 500, 260], [120, 500, 120], [240, 500, 260]];
  const TILES = Array.from({ length: 46 }, (_, i) => { const x = (noise(i + 10) - 0.5) * 520, z = 120 + 420 * noise(i + 11); return { x, z, y: 30, r: 10 + 10 * noise(i + 12), a: noise(i + 13) * tau, tall: 4 + 4 * noise(i + 14) }; });
  const DOJO = (() => {
    const f = [];
    boxFaces([-280, 280, 0, 30, 100, 540], '#6a4a30', { top: '#8a6440' }, f);
    for (const [x, z, h] of POSTS) boxFaces([x - 12, x + 12, 30, 30 + h, z - 12, z + 12], '#5a3a22', { top: '#2a1a10' }, f);
    beamFaces([-252, 290, 140], [60, 40, 260], 22, '#4a301c', {}, f);            // the fallen ridge beam
    beamFaces([252, 290, 500], [140, 150, 500], 20, '#4a301c', {}, f);          // a rafter hanging
    beamFaces([-252, 290, 500], [252, 290, 500], 22, '#5a3a22', {}, f);         // the back beam, still up
    for (let i = 0; i < 9; i++) { const x0 = -270 + i * 60; if (i === 3 || i === 6) continue; boxFaces([x0, x0 + 48, 30, 30 + 180 + 60 * noise(i + 30), 528, 538], '#6a4a2e', {}, f); }
    boxFaces([-190, -150, 0, 330, -170, -130], '#4a2a18', { top: '#2a1a10' }, f);   // the gate posts
    boxFaces([150, 190, 0, 330, -170, -130], '#4a2a18', { top: '#2a1a10' }, f);
    beamFaces([-230, 316, -150], [230, 316, -150], 26, '#3a2010', {}, f);
    for (const tl of TILES) boxFaces([tl.x - tl.r, tl.x + tl.r, 30, 30 + tl.tall, tl.z - tl.r * 0.6, tl.z + tl.r * 0.6], '#3a3a44', { top: '#5a5a66' }, f);
    return f;
  })();
  const SOLD1 = [[-150, 30, 250], [140, 30, 280], [-110, 30, 160], [200, 30, 190]];
  function scDojo(b, c, t, S) {
    const { X, Y } = S;
    const P = aim([30 * sin(t * 0.3), 64 + 8 * sin(t * 0.4), -320 + 38 * t], [0, 92, 420], 0.012 * sin(t * 0.5), { f: S.f });
    SUN = unit([0.7, 0.35, -0.3]);
    sky(b, X, Y, P, skyMix('dawn', 'morning', rise(t, 0, 14)), { sun: [0.55, 0.06], sunC: '#ffc890', clouds: 0.7, t, drift: 2 });
    hills(b, P, 0.01, 0.05, 7, ['#9a7a9a', '#5a4a6a', '#3a3048'], { rim: '#ffd0a0' });
    haze(b, X, P, '#ffcaa0', 0.5, 80);
    ground(b, P, ['#3a2a1e', '#6a503a', '#b89a7a']);
    const items = [];
    for (let i = 0; i < DOJO.length; i += 6) faceItem(items, b, P, DOJO.slice(i, i + 6), { fog: ['#f0c8a0', 900, 2600] });
    for (const [i, p] of SOLD1.entries()) {
      const r = rise(t, 3.4 + i * 0.35, 4.8 + i * 0.35);
      if (r > 0) items.push({ d: depthKey(P, p), draw: () => { const q = P.proj(p); if (q) soldier(b, q[0], q[1], sz(P, q, 64, 220), { rise: r, ph: t * 0.8 + i, dir: p[0] > 0 ? -1 : 1 }); } });
    }
    const hero = [10, 30, 300];
    items.push({ d: depthKey(P, hero), draw: () => { const q = P.proj(hero); if (q) civ(b, q[0], q[1], sz(P, q, 64, 220), TEAM[RED].civ, { head: 0.05 * sin(t), scarf: t, scarfC: '#e8e0d0' }); } });
    const hp = [-232, 30, 470], vanish = rise(t, 5.7, 6.3);
    if (vanish < 1) items.push({ d: depthKey(P, hp), draw: () => { const q = P.proj(hp); if (q) hooded(b, q[0], q[1], sz(P, q, 66, 226), rise(t, 4.4, 5.4), 1 - vanish); } });
    paint(items);
    const hq = P.proj([-232, 60, 470]);
    if (hq) puffs(b, hq[0], hq[1], P.f * 80 / hq[2], phase(t, 5.6, 6.8), 31, '#6a5a6a');
    // light through the broken roof: soft shafts from the sun side, dust turning in them
    const sp = farPoint(P, 0.55, 0.06);
    if (sp) add(b, () => {
      for (let i = 0; i < 6; i++) {
        const gp = P.proj([-200 + i * 80, 30, 200 + 50 * noise(i + 50)]);
        if (!gp) continue;
        const w = 20 + 40 * noise(i + 51);
        b.save(); b.globalAlpha *= 0.12 + 0.06 * sin(t * 0.7 + i);
        poly(b, [[sp[0] - 10, sp[1]], [sp[0] + 10, sp[1]], [gp[0] + w, gp[1]], [gp[0] - w, gp[1]]], fade(b, sp[0], sp[1], gp[0], gp[1], rgba('#ffe8c0', 0), rgba('#ffd8a0', 0.6), rgba('#ffd8a0', 0.1)));
        b.restore();
      }
    });
    motes(b, X, Y, t, 160, '#ffe8c8', 0.45, 60, -0.15, 0.8);
  }

  // 2. The grave on the hill (6.8 to 12.4 s).
  const SEALS = Array.from({ length: 12 }, (_, i) => { const an = i / 12 * tau + 0.1; return { an, r: 150 + 14 * noise(i + 80), up: 0.7 + 0.5 * noise(i + 81), out: 700 + 900 * noise(i + 82), dt: 0.04 * i + 0.1 * noise(i + 83), az: (noise(i + 84) - 0.5) * 2.4 }; });
  const GRAVE = graveFaces();
  function sealPos(sd, u) {   // u: seconds since it tore loose
    const base = [sd.r * cos(sd.an), 14, 300 + sd.r * sin(sd.an)];
    if (u <= 0) return base;
    const e = 1 - pow(1 - min(1, u / 2.4), 2);
    return [base[0] + sin(sd.az) * sd.out * e, base[1] + 900 * sd.up * e + 240 * u, base[2] + cos(sd.az) * sd.out * e + 300 * u];
  }
  function scGrave(b, c, t, S) {
    const { X, Y } = S, u = t - ACT1[0], up = rise(u, 2.6, 5.2);
    const P = aim([90 * sin(u * 0.2) - 40, 46 + 30 * up, -260 - 14 * u], [0, lerp(80, 760, up), 320], 0.02 * sin(u * 0.4), { f: S.f });
    SUN = unit([0.5, 0.6, -0.4]);
    sky(b, X, Y, P, SKIES.morning, { sun: [0.75, 0.2], clouds: 0.8, t, drift: 3, cloudTop: '#ffffff', cloudBot: '#a0b0c8' });
    hills(b, P, 0.0, 0.025, 13, ['#7a9ac0', '#5a7aa0', '#4a6a8a'], { rim: '#ffffff' });
    // the town far below, a band of small roofs in the haze
    add(b, () => { const hz = P.horizon; for (let i = 0; i < 70; i++) { const x = (noise(i + 90) - 0.5) * X * 3.2, w = 8 + 16 * noise(i + 91), h = 4 + 10 * noise(i + 92); b.fillStyle = rgba('#d8c8b8', 0.25); b.fillRect(x, hz - h + 6, w, h); } });
    haze(b, X, P, '#e8f0ff', 0.6, 70);
    ground(b, P, ['#2a4a1e', '#5a7a32', '#a8b07a']);
    const items = [];
    faceItem(items, b, P, GRAVE.map(f => ({ p: f.p.map(p => [p[0], p[1], p[2] + 300]), col: f.col, ctr: [0, 80, 300] })), { fog: ['#e8f0ff', 900, 3000] });
    const shake = gate(u, 1.6, 1.9, 2.4, 2.6);
    for (const [i, sd] of SEALS.entries()) {
      const tu = u - 2.5 - sd.dt, p = sealPos(sd, tu);
      items.push({ d: depthKey(P, p), draw: () => {
        const ang = tu > 0 ? tu * 14 + i : 0.4 + 0.08 * shake * sin(u * 60 + i);
        const tg = [-sin(sd.an), 0, cos(sd.an)];
        shuriken3(b, P, [p[0] + shake * 2 * sin(u * 70 + i), p[1], p[2]], 26, ang, tg, [0, -1, 0], { cols: gold, hub: '#b8b2a6' });
        if (tu > 0) {   // a gold trail behind it
          const tail = []; for (let q = 0; q <= 10; q++) { const sp = P.proj(sealPos(sd, max(0, tu - q * 0.06))); if (sp) tail.push([sp[0], sp[1]]); }
          if (tail.length > 2) add(b, () => ribbon(b, tail.reverse(), 8, gold, 0.8 * (1 - rise(tu, 2.4, 3.2))));
        }
      } });
    }
    paint(items);
    // earth bursts where they tore out, and grass and grit thrown up
    for (const [i, sd] of SEALS.entries()) {
      const tu = u - 2.5 - sd.dt;
      if (tu > 0 && tu < 1.2) { const q = P.proj([sd.r * cos(sd.an), 4, 300 + sd.r * sin(sd.an)]); if (q) puffs(b, q[0], q[1], P.f * 60 / q[2], tu / 1.2, 90 + i, '#8a7a5a'); }
    }
    const gq = P.proj([0, 20, 300]);
    if (gq) sparks(b, gq[0], gq[1], P.f * 400 / gq[2], phase(u, 2.5, 4.2), 220, 120, '#c8b890', 0.8, 1);
    motes(b, X, Y, t, 90, '#f8f0d8', 0.35, 70, -0.2, 0.7);
  }

  // 3. Fear gathers (12.4 to 17.6 s).
  const TOWN = Array.from({ length: 90 }, (_, i) => ({ x: (noise(i + 100) - 0.5) * 3400, z: 1300 + 1900 * noise(i + 101), w: 50 + 70 * noise(i + 102), d: 50 + 60 * noise(i + 103), h: 30 + 120 * pow(noise(i + 104), 2) }));
  const TOWNF = (() => { const f = []; for (const bl of TOWN) boxFaces([bl.x - bl.w / 2, bl.x + bl.w / 2, -260, -260 + bl.h, bl.z - bl.d / 2, bl.z + bl.d / 2], noise(bl.x) > 0.5 ? '#8a6a5a' : '#6a6a7a', { top: '#4a3a3a' }, f); return f; })();
  function scFear(b, c, t, S) {
    const { X, Y } = S, u = t - ACT1[1], g = rise(u, 0.4, 4.4);
    const P = aim([-120 + 16 * u, 60, -200], [80, 120 + 30 * g, 1600], -0.01, { f: S.f });
    SUN = unit([-0.4, 0.4, 0.6]);
    sky(b, X, Y, P, skyMix('morning', 'fear', rise(u, 0.2, 3.6)), { clouds: 0.8 * (1 - g * 0.5), t, cloudTop: tint('#ffffff', '#6a3a5a', g), cloudBot: tint('#a0b0c8', '#1a0a14', g), drift: 4 });
    hills(b, P, 0.0, 0.02, 21, [tint('#7a9ac0', '#4a2a4a', g), tint('#5a7aa0', '#2a1428', g), '#1a0e1a'], {});
    const items = [];
    for (let i = 0; i < TOWNF.length; i += 6) faceItem(items, b, P, TOWNF.slice(i, i + 6), { fog: [tint('#c8d0e0', '#5a2a3a', g), 1400, 3600], k: 1 - 0.4 * g });
    paint(items);
    haze(b, X, P, tint('#e8f0ff', '#8a3a4a', g), 0.5, 60);
    // the hill in front and the grave, dark against the town
    face(b, P, [[-3000, 0, -300], [3000, 0, -300], [3000, 0, 700], [-3000, 0, 700]], flat(b, P, ['#0e140a', '#1e2a14', '#3a4a24'], 300));
    const gfaces = GRAVE.map(f => ({ p: f.p.map(p => [p[0] - 260, p[1], p[2] + 380]), col: f.col, ctr: [-260, 80, 380] }));
    drawFaces(b, P, gfaces, { k: 0.7 });
    // smoke from the grave climbing into the sky, and the shape it makes over the town
    const gq = P.proj([-260, 210, 380]), wp = farPoint(P, 0.08, 0.27);
    if (gq && wp) {
      for (let i = 0; i < 30; i++) {
        const v = frac(i / 30 + u * 0.12), p = curve([gq[0], gq[1]], [gq[0] + 40, lerp(gq[1], wp[1], 0.6)], [wp[0] - 60, wp[1] + 200], v), r = 20 + 80 * v;
        b.save(); b.globalAlpha *= 0.55 * sin(v * PI) * rise(u, 0, 1);
        disc(b, p[0] + 20 * sin(u + i), p[1], r, fade(b, p[0] - r, p[1] - r, p[0] + r, p[1] + r, '#5a3a52', '#2a1424', '#0a0408'));
        b.restore();
      }
      warlordSmoke(b, wp[0], wp[1] + 140, S.wide ? 1.0 : 0.8, g, t);
      // the town's fear rising off the roofs in short dark wisps that drift toward it
      b.save(); b.globalAlpha *= rise(u, 1.4, 3);
      for (let i = 0; i < 40; i++) {
        const bl = TOWN[(i * 2) % TOWN.length], q0 = P.proj([bl.x, -260 + bl.h, bl.z]);
        if (!q0) continue;
        const v = frac(u * 0.25 + noise(i + 110)), p = curve([q0[0], q0[1]], [q0[0], q0[1] - 160], [lerp(q0[0], wp[0], 0.5), wp[1] + 260], v), r = 6 + 22 * v;
        disc(b, p[0] + 8 * sin(u * 2 + i), p[1], r, rgba('#1a0814', 0.35 * sin(v * PI)));
        if (i % 4 === 0) disc(b, p[0], p[1], 2, rgba('#ff6a5a', 0.4 * sin(v * PI)));
      }
      b.restore();
    }
    motes(b, X, Y, t, 120, '#3a1a2a', 0.5 * g, 130, -0.4, 1.4);
  }

  // 4. The first yokai (17.6 to 22.8 s).
  const SCAF = (() => {
    const f = [];
    for (let i = 0; i < 6; i++) for (let k = 0; k < 2; k++) boxFaces([-420 + i * 90, -414 + i * 90, 0, 380, 520 + k * 80, 526 + k * 80], '#8a8a96', {}, f);
    for (let h = 0; h < 4; h++) boxFaces([-424, 30, 80 + h * 95, 86 + h * 95, 516, 610], '#9a9aa6', {}, f);
    for (let h = 0; h < 3; h++) boxFaces([-424, 30, 120 + h * 95, 128 + h * 95, 540, 590], '#c8a060', {}, f);   // plank decks
    boxFaces([180, 360, 0, 70, 380, 560], '#6a6a72', { top: '#8a8a94' }, f);     // girders stacked
    boxFaces([200, 340, 70, 110, 400, 540], '#7a5a4a', { top: '#9a7a6a' }, f);
    boxFaces([-60, 60, 0, 60, 200, 280], '#9a7a4a', { top: '#c8a060' }, f);       // the crate
    return f;
  })();
  function scSaw(b, c, t, S) {
    const { X, Y } = S, u = t - ACT1[2];
    const hit = 1.8, born = rise(u, 2.2, 3.6);
    const P = aim([150 - 24 * u, 26 + 6 * born, -140 - 14 * u], [0, lerp(70, 280, born), 260], 0.02 * born * sin(u * 3), { f: S.f });
    SUN = unit([0.3, 0.7, -0.6]);
    sky(b, X, Y, P, skyMix('morning', 'fear', 0.25 + 0.3 * born), { clouds: 0.6, t, cloudTop: '#f0e0e8', cloudBot: '#6a5a7a', drift: 3 });
    ground(b, P, ['#3a3438', '#6a6064', '#a8a0a0']);
    const items = [];
    for (let i = 0; i < SCAF.length; i += 6) faceItem(items, b, P, SCAF.slice(i, i + 6), { fog: ['#d8d0d8', 900, 2400] });
    const yk = [0, 60, 250];
    if (u > hit + 0.3) items.push({ d: depthKey(P, yk) - 1, draw: () => {
      const q = P.proj([0, 0, 250]);
      if (!q) return;
      const s = sz(P, q, 440, 390) * born;
      const tip = sawYokai(b, q[0], q[1] - P.f * 60 / q[2] * (1 - born), max(0.02, s), t, { swing: 0.3 * sin(u * 2.4) });
      if (tip && born > 0.5) for (let k = 0; k < 3; k++) sparks(b, tip[0], tip[1], 220 * s * 3, frac(u * 1.6 + k / 3), 70, 300 + k * 30 + floor(u * 1.6) * 7, '#ffd070', 0.9, 0.2);
    } });
    paint(items);
    // the chainsaw on the crate before the hit
    const cq = P.proj([0, 62, 240]);
    if (cq && u < hit + 0.3) {
      const s = P.f * 1 / cq[2];
      b.save(); b.translate(cq[0], cq[1]); b.scale(s, s); b.rotate(-0.1);
      poly(b, [[-50, -14], [-10, -18], [-10, 14], [-50, 12]], fade(b, 0, -18, 0, 14, '#ffb040', '#c87010', '#5a3006'));
      poly(b, [[-10, -6], [70, -4], [76, 0], [70, 4], [-10, 6]], fade(b, 0, -6, 0, 6, '#ffffff', '#9aa0b0', '#3a3e4a'));
      b.restore();
    }
    // the shuriken coming down out of the sky, darkening as it falls
    const fall = phase(u, 0.4, hit);
    if (fall > 0 && fall < 1 && cq) {
      const from = [cq[0] + X * 0.9, cq[1] - Y * 1.4], p = mix(from, [cq[0], cq[1]], fall * fall);
      const tail = []; for (let q = 0; q < 8; q++) tail.push(mix(from, [cq[0], cq[1]], pow(max(0, fall - q * 0.04), 2)));
      add(b, () => ribbon(b, tail.reverse(), 10, gold, 0.8));
      shuriken(b, p[0], p[1], 26, u * 18, { cols: gold, dark: fall * 0.8, glow: 0.4 });
    }
    const boom = phase(u, hit, hit + 1.5);
    if (cq) {
      sparks(b, cq[0], cq[1], 700, boom, 340, 210, '#ffc040', 1, 0.3);
      if (boom > 0 && boom < 1) { b.save(); b.globalAlpha *= 0.7 * (1 - boom); for (let i = 0; i < 14; i++) { const an = i / 14 * tau, d = 60 + 260 * boom; disc(b, cq[0] + cos(an) * d, cq[1] - 40 + sin(an) * d * 0.5 - 80 * boom, 40 + 40 * boom, fade(b, cq[0], cq[1] - 200, cq[0], cq[1] + 100, '#5a4a5a', '#2a1a2a', '#0a040a')); } b.restore(); }
      if (gate(u, hit, hit + 0.08, hit + 0.3, hit + 0.9) > 0) add(b, () => glow(b, cq[0], cq[1], 420, '#ffb040', 0.6 * gate(u, hit, hit + 0.08, hit + 0.3, hit + 0.9)));
    }
    motes(b, X, Y, t, 110, '#ffd890', 0.45 * born, 140, -0.6, 0.9);
  }

  // 5. Five swords and an empty fold (22.8 to 28.6 s).
  const SWX = [-160, -96, -32, 32, 96];
  const ARMFROM = [[-1.4, 0.6], [-1.1, 1.3], [0, 1.4], [1.1, 1.3], [1.4, 0.6]];   // where each arm comes in from (x X, y Y)
  function scCloth(b, c, t, S) {
    const { X, Y } = S, u = t - ACT1[3];
    const P = aim([30 * sin(u * 0.2), 300 - 10 * u, -200 + 8 * u], [0, 0, 70], 0.03, { f: S.f });
    SUN = unit([0.2, 0.9, -0.2]);
    full(b, X, Y, '#1a0e08');
    // tatami floor, its border strips and the low table
    face(b, P, [[-900, 0, -600], [900, 0, -600], [900, 0, 900], [-900, 0, 900]], flat(b, P, ['#3a3420', '#6a6438', '#8a8450'], 300));
    for (let i = -5; i <= 5; i++) { const q = projAll(P, [[i * 180, 0.5, -600], [i * 180, 0.5, 900]]); if (q) line(b, q, rgba('#2a1e10', 0.55), 3); }
    for (let k = -3; k <= 5; k++) { const q = projAll(P, [[-900, 0.5, k * 180], [900, 0.5, k * 180]]); if (q) line(b, q, rgba('#4a4228', 0.35), 1.5); }
    const tf = boxFaces([-260, 260, 0, 40, -110, 220], '#5a3a20', { top: '#8a5a30' });
    drawFaces(b, P, tf);
    // the red cloth with soft folds, and the sixth fold empty at the right
    for (let i = 0; i < 12; i++) {
      const x0 = -210 + i * 36, x1 = x0 + 36, yf = 41 + (i % 2) * 2;
      const q = face(b, P, [[x0, yf, -70], [x1, yf + (i % 2 ? -2 : 2), -70], [x1, yf + (i % 2 ? -2 : 2), 190], [x0, yf, 190]], i % 2 ? '#a01e24' : '#c42a2e');
      if (q && i % 2) line(b, [q[0], q[3]], rgba('#ff8a7a', 0.25), 1.5);
    }
    const empty = P.proj([160, 44, 60]);
    if (empty) add(b, () => glow(b, empty[0], empty[1], 90 + 10 * sin(t * 2), '#ffe0b0', 0.18 + 0.1 * rise(u, 3.4, 5)));
    // the swords, then the hands that take them
    for (let j = 0; j < 5; j++) {
      const grab = 1.5 + j * 0.22, lift = rise(u, grab + 0.5, grab + 2.0);
      const pm = P.proj([SWX[j], 46, -40]), tp = P.proj([SWX[j], 46, 170]);
      if (!pm || !tp) continue;
      const from = [ARMFROM[j][0] * X, ARMFROM[j][1] * Y], grip = mix([pm[0], pm[1]], [tp[0], tp[1]], 0.12);
      const reach = rise(u, grab - 0.9, grab), hand = mix(mix(from, grip, reach), [grip[0] + (from[0] - grip[0]) * 0.5, grip[1] + (from[1] - grip[1]) * 0.5 - 60], lift);
      const off = [hand[0] - grip[0], hand[1] - grip[1]], L = hypot(tp[0] - pm[0], tp[1] - pm[1]), ang = atan2(tp[1] - pm[1], tp[0] - pm[0]) - 0.6 * lift * (j < 2 ? 1 : -1);
      sword(c, pm[0] + off[0], pm[1] + off[1], L, ang, { spin: 0.3 * j, col: TEAM[j].c });
      if (reach > 0) {
        const elbow = mix(from, hand, 0.5);
        limb(c, [from[0] * 1.2, from[1] * 1.2], [elbow[0], elbow[1] + 30], 50, 44, tri3(TEAM[j].civ, 0.3, 0.55));
        limb(c, [elbow[0], elbow[1] + 30], hand, 44, 32, tri3(TEAM[j].civ, 0.35, 0.5), 0.25);
        disc(c, hand[0], hand[1], 19, fade(c, hand[0] - 19, hand[1] - 19, hand[0] + 19, hand[1] + 19, light(SKIN, 0.3), SKIN, deep(SKIN, 0.4)));
      }
    }
    add(c, () => glow(c, 0, -Y * 0.9, X * 1.1, '#ffb060', 0.25));
    motes(c, X, Y, t, 90, '#ffe0b0', 0.35, 150, -0.1, 0.7);
  }

  // 6. The key's shuriken lifts off and becomes the wheel (28.6 to 35.4 s).
  function scLift(b, c, t, S) {
    const { X, Y } = S, u = t - ACT1[4], kp = S.kp, kz = S.kz;
    const R = hypot(X, Y);
    // a gold-red sky with slow rays turning behind the key
    b.fillStyle = fade(b, 0, -Y * 1.4, 0, Y * 1.4, '#3a0a10', '#8a2a1a', '#e08a3a'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    add(b, () => {
      glow(b, kp[0], kp[1], R * 1.1, '#ffb050', 0.5);
      for (let i = 0; i < 20; i++) { const an = i / 20 * tau + u * 0.12; b.save(); b.globalAlpha *= 0.08; poly(b, [[kp[0], kp[1]], [kp[0] + cos(an - 0.06) * R * 2, kp[1] + sin(an - 0.06) * R * 2], [kp[0] + cos(an + 0.06) * R * 2, kp[1] + sin(an + 0.06) * R * 2]], '#ffe0a0'); b.restore(); }
    });
    // lanterns far off in the glow, out of focus
    add(b, () => { for (let i = 0; i < 40; i++) { const x = (noise(i + 160) - 0.5) * X * 2.4, y = (noise(i + 161) - 0.2) * Y * 1.6; glow(b, x, y + 10 * sin(t + i), 30 + 40 * noise(i + 162), '#ff8a3a', 0.25); } });
    const lift = rise(u, 1.6, 3.0), grow = phase(u, 2.6, 6.2);
    const spinA = 0.4 * u + 6 * pow(grow, 1.6) + 2 * lift;
    const r = lerp(56 * kz, R * 2.4, pow(grow, 2.2)), dy = lerp(0, -40 * kz, lift);
    // the glow on the key's emblem before it lifts
    add(c, () => glow(c, ...hubAt(...kp, kz), 200 * kz, gold, 0.7 * gate(u, 0.4, 1.4, 2.4, 3)));
    if (u > 1.5) {
      const h = hubAt(...kp, kz), cx = lerp(h[0], 0, rise(u, 3, 5.8)), cy = lerp(h[1] + dy, 0, rise(u, 3, 5.8));
      shuriken(c, cx, cy, r, spinA, { cols: [red, tint(red, gold, 0.25), red, tint(red, gold, 0.25), red], hub: gold, glow: 0.5 * (1 - grow), blur: rise(u, 3, 4.5) });
      // sparks thrown off the blade tips as it spins up
      add(c, () => { for (let i = 0; i < 180; i++) { const an = noise(i + 170) * tau + spinA, d = r * (1 + 0.6 * frac(noise(i + 171) + u * 0.8)); disc(c, cx + cos(an) * d, cy + sin(an) * d, 1.2 + 1.8 * noise(i + 172), rgba(i % 4 ? goldH : redH, 0.7 * (1 - frac(noise(i + 171) + u * 0.8)) * lift)); } });
      // passing through: the hub's dark ring opens round us at the end
      const thr = rise(u, 5.6, 6.8);
      if (thr > 0) { c.save(); c.globalAlpha *= thr; full(c, X, Y, '#0a0204'); c.restore(); }
    }
  }

  // 7. Shuriken Henge (35.4 to 41.0 s).
  function scHenge(b, c, t, S) {
    const { X, Y, wide } = S, u = t - ACT1[5];
    // a festival glow behind: rows of lanterns out of focus, warm red and gold
    b.fillStyle = fade(b, 0, -Y * 1.3, 0, Y * 1.3, '#1a0608', '#5a1414', '#c0502a'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 18; i++) {
      const x = -X * 1.2 + ((i + row * 0.5 + u * 0.08 * (row + 1)) % 18) / 18 * X * 2.4, y = -Y * 0.75 + row * 110 + 20 * sin(i * 1.3);
      lantern(b, x, y, 16 + row * 8, t, i + row * 20, { a: 0.55 - row * 0.12, lit: 1 });
    }
    const span = min(X * 0.36, 260), base = Y * 1.25, s = min((Y * 1.25) / 220 * (wide ? 0.95 : 0.8), span / 52);
    const order = [0, 4, 1, 3, 2];
    for (const j of order) {
      const x = (j - 2) * span, y = base + (j === RED ? 0 : 20) - 10 * abs(j - 2);
      const sp = 3 * u + 30 * pow(rise(u, 0.8 + j * 0.18, 1.8 + j * 0.18), 1.5) * (u - 0.8 - j * 0.18 > 0 ? 1 : 0);
      const suit = rise(u, 2.7 + j * 0.12, 3.5 + j * 0.12);
      const ringY = lerp(-230, 10, phase(u, 2.6 + j * 0.12, 3.6 + j * 0.12));
      ninja(c, x, y, s, j, { suit, pose: 'hold', holds: TEAM[j].c, spin: sp, swordGlow: rise(u, 0.8 + j * 0.18, 1.6 + j * 0.18) * 0.8, scarf: t, dir: x < 0 ? 1 : -1 });
      if (ringY > -230 && ringY < 10) add(c, () => { c.save(); c.translate(x, y + ringY * s); c.scale(1, 0.25); ring(c, 0, 0, 60 * s, rgba(TEAM[j].g, 0.9), 6); glow(c, 0, 0, 90 * s, TEAM[j].g, 0.5); c.restore(); });
    }
    const call = gate(u, 1.6, 1.9, 2.6, 3.0);
    if (call > 0) { c.save(); c.globalAlpha *= call; label(c, 0, -Y * 0.55, 'SHURIKEN HENGE!', wide ? 58 : 40, goldH); c.restore(); }
    // light from the five guards up to the key's marks
    const fly = phase(u, 4.0, 5.0);
    if (fly > 0 && fly < 1) add(c, () => { for (let j = 0; j < 5; j++) { const from = [(j - 2) * span, base - 300 * s], to = markAt(...S.kp, S.kz, j), p = curve(from, [from[0], -Y], to, ease(fly)); glow(c, p[0], p[1], 40, TEAM[j].g, 0.9); disc(c, p[0], p[1], 4, rgba(white, 0.9)); } });
  }

  // 8. The wheel over the town (41.0 to 46 s).
  function scWheel(b, c, t, S) {
    const { X, Y } = S, u = t - ACT1[6];
    const P = aim([0, 320 + 20 * u, -900 + 30 * u], [0, 360, 800], 0, { f: S.f });
    SUN = unit([0.6, 0.4, 0.5]);
    sky(b, X, Y, P, skyMix('dawn', 'morning', 0.4 + 0.1 * u), { sun: [0.3, 0.05], sunC: '#ffd0a0', clouds: 0.9, t, drift: 3 });
    hills(b, P, 0.005, 0.035, 41, ['#a08aa8', '#6a5a7a', '#4a3a5a'], { rim: '#ffe0c0' });
    haze(b, X, P, '#ffd8b8', 0.55, 90);
    ground(b, P, ['#3a3040', '#6a5a5a', '#b8a090']);
    const items = [];
    for (let i = 0; i < TOWNF.length; i += 6) faceItem(items, b, P, TOWNF.slice(i, i + 6).map(f => ({ p: f.p.map(p => [p[0], p[1] + 260, p[2] - 900]), col: f.col, ctr: [f.ctr[0], f.ctr[1] + 260, f.ctr[2] - 900] })), { fog: ['#ffd8c0', 600, 3000] });
    paint(items);
    const wc = S.wheelAt, wr = S.wide ? 300 : 240;
    add(b, () => glow(b, wc[0], wc[1], wr * 2, '#ffb050', 0.4));
    shuriken(b, wc[0], wc[1], wr, 0.6 * t, { cols: [red, tint(red, gold, 0.25), red, tint(red, gold, 0.25), red], hub: gold, squash: 0.92, tilt: 0.1 });
    // scattered seals orbiting the wheel, each with a short gold tail
    add(b, () => { for (let i = 0; i < 12; i++) { const an = i / 12 * tau + t * 0.5, rr = wr * (1.3 + 0.2 * sin(i * 1.7)), tail = []; for (let q = 0; q < 8; q++) tail.push([wc[0] + cos(an - q * 0.04) * rr, wc[1] + sin(an - q * 0.04) * rr * 0.5]); ribbon(b, tail.reverse(), 4, gold, 0.6); shuriken(b, tail[tail.length - 1][0], tail[tail.length - 1][1], 9, t * 8 + i, { cols: gold, rim: false }); } });
    motes(c, X, Y, t, 80, '#fff0d0', 0.35, 190, -0.2, 0.8);
  }

  async function charge({ rotor }) {
    const { X, Y, k, place, vector, shoot } = theatre(), rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('ninninger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, kz = wide ? 0.42 : 0.5, kHome = wide ? [-X + 170, -Y + 150] : [-X + 120, -Y + 140];
    const S = { X, Y, f: wide ? 660 : 720, wide, kp: kHome, kz, wheelAt: [0, -Y * 0.25] };

    await shoot(46000, safe('Act 1', (b, c, t) => {
      const enter = rise(t, 0, 2.4), kp0 = mix(start, kHome, enter), kz0 = lerp(rect.width / 240 / k, kz, enter);
      // the key comes to the middle for its lift-off (28.6 to 35.4 s) and to the wheel's hub at the end
      const big = gate(t, 28.4, 29.4, 34.6, 35.4), hub = rise(t, 41.4, 43.2);
      let kp = mix(kp0, [0, -Y * 0.08], big), kzc = lerp(kz0, wide ? 1.0 : 1.05, big);
      const wr = wide ? 300 : 240;
      kp = mix(kp, [S.wheelAt[0], S.wheelAt[1] - 6 * 0.5 - wr * 0.0], hub); kzc = lerp(kzc, 0.5, hub);
      S.kp = kp; S.kz = kzc;
      const shake = gate(t, 19.4, 19.5, 19.8, 20.6) * 7;
      for (const ctx of [b, c]) ctx.translate(sin(t * 53) * shake, cos(t * 47) * shake);
      if (t < ACT1[0]) scDojo(b, c, t, S);
      else if (t < ACT1[1]) scGrave(b, c, t, S);
      else if (t < ACT1[2]) scFear(b, c, t, S);
      else if (t < ACT1[3]) scSaw(b, c, t, S);
      else if (t < ACT1[4]) scCloth(b, c, t, S);
      else if (t < ACT1[5]) scLift(b, c, t, S);
      else if (t < ACT1[6]) scHenge(b, c, t, S);
      else scWheel(b, c, t, S);
      dips(c, X, Y, t, ACT1.slice(0, -1).filter(v => v !== ACT1[4]));
      bladeWipe(c, X, Y, gate(t, ACT1[4] - 0.5, ACT1[4] - 0.05, ACT1[4] + 0.05, ACT1[4] + 0.55), t);
      // the key, its marks (lit by Shuriken Henge at 40.2 s) and, while it is big, its emblem's glow
      const lit = TEAM.map((_, j) => rise(t, 40.0 + j * 0.08, 40.4 + j * 0.08));
      keyLight(c, kp, kzc, t, lit, enter * (1 - rise(t, 45.2, 46)));
      const keyA = (1 - rise(t, 32.2, 33.4) * (t < 35.4 ? 1 : 0)) * (1 - rise(t, 45.4, 46));
      place(key, kp[0], kp[1], kzc, 0, keyA);
      if (t > 41) keyBlades(c, kp, kzc, 0.6 * t, { a: rise(t, 42.6, 43.4) * (1 - rise(t, 45.2, 46)), glow: 0.3 });
      const call = gate(t, 43.2, 43.6, 44.6, 45.2);
      if (call > 0) { c.save(); c.globalAlpha *= call; label(c, 0, Y * 0.62, 'NINNIN!', wide ? 54 : 42, goldH); c.restore(); }
      const fin = rise(t, 45.0, 46);
      if (fin > 0) full(c, X, Y, rgba('#0a0204', fin * 0.92));
      // the reveal: the first scene opens out of the key
      if (t < 2.2) {
        const rv = rise(t, 0.3, 2.2), r = lerp(30, hypot(X, Y) * 1.5, rv);
        c.save(); c.beginPath(); c.rect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6); c.arc(kp0[0], kp0[1], r, 0, tau, true); c.fillStyle = '#0a0204'; c.fill('evenodd'); c.restore();
      }
    })).finished;
  }

  // ================================= ACT 2: Ninja Who Don't Hide (42 s score) =================================
  // Set pieces, not a chase. The two aerials skim the length of a giant Ninja Ichibantou toward the shuriken turning on
  // its guard like a turbine, and dive into it: Shuriken Henge, a tunnel of turning five-blade rings in the team's
  // colours. On a turning stage the five strike their poses one by one as the camera circles them. On a festival street
  // at dusk the five leap across over the crowd in full view while lanterns sway overhead. On the family training
  // ground kunai thud into straw targets, and the aerials themselves fly like kunai into the two bullseyes: a trial
  // passed. At sunset the helper machines fly in formation and lock into a great shape against the sun. Last, the
  // aerials ride the giant shuriken banking over the town at evening while the scattered seals circle it, and on a far
  // rooftop a stranger watches, too far to make out, and turns away.
  const ACT2 = [0, 6, 12, 18, 24, 30, 35.5, 42];
  const SHOPS = (() => {
    const list = [];
    for (const side of [-1, 1]) for (let i = 0; i < 18; i++) {
      const z0 = i * 150, h = 150 + 80 * noise(i * 3 + side * 7 + 200);
      list.push({ side, z0, h, col: ['#8a5a3a', '#6a4a3a', '#9a6a4a', '#5a4a44'][(i + (side > 0 ? 1 : 0)) % 4] });
    }
    return list;
  })();
  const SHOPF = (() => {
    const f = [];
    for (const s of SHOPS) {
      const x0 = s.side * 200, x1 = s.side * 340;
      boxFaces([min(x0, x1), max(x0, x1), 0, s.h, s.z0, s.z0 + 140], s.col, { top: '#3a2a2a' }, f);
      // a low tiled eave over the shopfront
      boxFaces([min(s.side * 186, s.side * 214), max(s.side * 186, s.side * 214), 108, 116, s.z0 + 4, s.z0 + 136], '#2a2a34', { top: '#4a4a56' }, f);
    }
    return f;
  })();
  const CROWD = Array.from({ length: 90 }, (_, i) => ({ side: i % 2 ? 1 : -1, z: 200 + 2500 * noise(i + 210), x: 150 + 34 * noise(i + 211), shirt: ['#3a4a6a', '#6a3a3a', '#e8e0d0', '#4a6a4a', '#8a6a3a', '#5a3a5a'][i % 6], h: 52 + 10 * noise(i + 212), hop: noise(i + 213) }));
  const POSTS2 = Array.from({ length: 10 }, (_, i) => ({ x: -360 + (i % 5) * 180, z: 260 + floor(i / 5) * 220, h: 90 + 40 * noise(i + 230) }));
  const TARGETS = [[-140, 120, 520], [140, 120, 520], [-330, 110, 640], [330, 110, 640]];
  const THROWS = Array.from({ length: 14 }, (_, i) => ({ tg: TARGETS[(i + 2) % 4], at: 0.3 + i * 0.36, off: [(noise(i + 240) - 0.5) * 36, (noise(i + 241) - 0.5) * 36], from: [(noise(i + 242) - 0.5) * 900, 140 + 80 * noise(i + 243), 60] }));
  const ROOF = [520, 120, 1900];   // the far rooftop where the stranger stands
  function stageWorld(b, P, X, Y, t) {
    full(b, X, Y, '#0a0406');
    add(b, () => { for (let i = 0; i < 24; i++) { const p = farPoint(P, i / 24 * tau, 0.05 + 0.08 * (i % 3)); if (p) glow(b, p[0], p[1], 120 + 60 * noise(i + 250), i % 2 ? '#ff7a3a' : '#ffc860', 0.35); } });
    const rim = [], top = [];
    for (let i = 0; i < 48; i++) { const an = i / 48 * tau; top.push([300 * cos(an), 40, 300 * sin(an)]); rim.push([300 * cos(an), 0, 300 * sin(an)]); }
    for (let i = 0; i < 48; i++) { const j = (i + 1) % 48; face(b, P, [rim[i], rim[j], top[j], top[i]], q => vfade(b, q, '#8a2a1a', '#5a1410', '#2a0806')); }
    const q = face(b, P, top, qq => vfade(b, qq, '#c8905a', '#8a5a34', '#4a2a14'));
    if (q) {
      line(b, q.concat([q[0]]), rgba(gold, 0.8), 3);
      // the planks and a gold shuriken inlaid in the middle
      for (let i = -5; i <= 5; i++) { const w = sqrt(max(0, 300 * 300 - (i * 54) ** 2)); const lq = projAll(P, [[i * 54, 40.5, -w], [i * 54, 40.5, w]]); if (lq) line(b, lq, rgba('#3a2010', 0.4), 1.5); }
      shuriken3(b, P, [0, 41, 0], 110, t * 0.25, [1, 0, 0], [0, 0, 1], { cols: gold, a: 0.6 });
    }
  }
  function streetWorld(b, P, X, Y, t, items) {
    sky(b, X, Y, P, SKIES.dusk, { clouds: 0.6, t, cloudTop: '#ffb0a0', cloudBot: '#4a2a5a', moon: [0.3, 0.32] });
    haze(b, X, P, '#ff9a7a', 0.5, 70);
    ground(b, P, ['#2a2026', '#5a4a48', '#8a7064']);
    const road = projAll(P, [[-180, 0.5, 0], [180, 0.5, 0], [180, 0.5, 3000], [-180, 0.5, 3000]], 3);
    if (road) poly(b, road, flat(b, P, ['#3a3034', '#6a5a54', '#a08878'], 400));
    for (let i = 0; i < SHOPF.length; i += 12) faceItem(items, b, P, SHOPF.slice(i, i + 12), { fog: ['#c87a6a', 900, 3200] });
    // shop lights and noren curtains
    for (const s of SHOPS) {
      const p = [s.side * 196, 60, s.z0 + 70];
      items.push({ d: depthKey(P, p), draw: () => {
        const q = face(b, P, [[s.side * 199, 70, s.z0 + 20], [s.side * 199, 70, s.z0 + 120], [s.side * 199, 104, s.z0 + 120], [s.side * 199, 104, s.z0 + 20]], qq => vfade(b, qq, '#3a2a6a', '#2a1a4a', '#1a0e2a'));
        if (q) { add(b, () => { const m = P.proj(p); if (m) glow(b, m[0], m[1], P.f * 90 / m[2], '#ffb060', 0.5); }); }
      } });
    }
    for (let k = 0; k < 13; k++) { const z = 120 + k * 220; items.push({ d: depthKey(P, [0, 260, z]), draw: () => lanternString(b, P, [-200, 270, z], [200, 270, z], 7, 13, t, k * 7, { cols: ['#e83a2a', '#f0a030', '#e83a2a', '#f8e0b0'] }) }); }
    for (const [i, cw] of CROWD.entries()) {
      const p = [cw.side * cw.x, 0, cw.z];
      items.push({ d: depthKey(P, p), draw: () => { const q = P.proj(p); if (q) civ(b, q[0], q[1] - P.f * 4 * max(0, sin(t * 6 + cw.hop * 9)) * (cw.hop > 0.6 ? 1 : 0) / q[2], sz(P, q, cw.h, 220), cw.shirt, { dir: -cw.side, pose: cw.hop > 0.8 ? 'wave' : 'stand', ph: t + i, hair: i % 3 ? HAIR : '#5a3a20' }); } });
    }
  }
  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y, place, shoot } = sc, rods = [aerialPiece(sc, -1), aerialPiece(sc, 1)];
    for (const p of pieces) p.style.visibility = 'hidden';
    const wide = X > 700, f = wide ? 660 : 720, S = { X, Y, f, wide };

    const job = shoot(duration, safe('Act 2', (b, c, ts) => {
      const s = ts * 42000 / duration;
      let k = 0;
      while (k < ACT2.length - 2 && s >= ACT2[k + 1]) k++;
      const u = s - ACT2[k];
      const at = [null, null];
      let az = [3, 3], ang = [0, 0], glowA = 0.8, roll = 0;
      // world positions for the two rods, projected through P at the end of each scene
      let w3 = null, P = null;

      if (k === 0) {            // along the blade toward the guard's turning shuriken
        const cz = -200 + 560 * u - 20 * u * u;
        P = aim([40 + 20 * sin(u * 0.6), 46 + 6 * sin(u * 1.3), cz], [0, 30, cz + 900], 0.04 * sin(u * 0.5), { f });
        roll = P.roll;
        b.fillStyle = fade(b, 0, -Y * 1.4, 0, Y * 1.4, '#1a0406', '#6a1410', '#e0602a'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
        const vp = P.proj([0, 30, cz + 6000]) || [0, 0];
        add(b, () => { glow(b, vp[0], vp[1], hypot(X, Y), '#ff9040', 0.35); for (let i = 0; i < 90; i++) { const an = noise(i + 260) * tau, d0 = 60 + frac(noise(i + 261) + u * (0.6 + noise(i + 262))) * hypot(X, Y) * 1.3; line(b, [polar2(vp, an, d0), polar2(vp, an, d0 * 1.18)], rgba(i % 3 ? '#ffc060' : '#ffffff', 0.25 + 0.3 * (d0 / hypot(X, Y))), 1 + 2 * noise(i + 263)); } });
        // the blade: a flat top, a bevel down to the edge, the temper line and the ridge
        const z0 = max(cz + 8, -400), z1 = 3600;
        face(b, P, [[-90, 20, z0], [-20, 30, z0], [-20, 30, z1], [-90, 20, z1]], q => vfade(b, q, '#d8dce8', '#7a7e8e', '#2a2e3a'));
        face(b, P, [[-20, 30, z0], [90, 14, z0], [90, 14, z1], [-20, 30, z1]], q => vfade(b, q, '#ffffff', '#a8acbc', '#4a4e5e'));
        const hm = []; for (let i = 0; i <= 40; i++) { const z = z0 + (z1 - z0) * i / 40; hm.push([40 + 10 * sin(z * 0.01), 21.5 + 0.3 * sin(z * 0.01), z]); }
        const hq = projAll(P, hm); if (hq) { line(b, hq, rgba(white, 0.7), 2); }
        const rq = projAll(P, [[-20, 30.5, z0], [-20, 30.5, z1]]); if (rq) line(b, rq, rgba(white, 0.9), 1.5);
        const eq = projAll(P, [[90, 14, z0], [90, 14, z1]]); if (eq) add(b, () => line(b, eq, rgba('#ffe0b0', 0.7), 2.5));
        // reflections running down the steel
        add(b, () => { for (let i = 0; i < 10; i++) { const z = cz + 200 + frac(noise(i + 270) - u * 0.4) * 2400, q = projAll(P, [[-80, 21, z], [80, 15, z + 120]]); if (q) line(b, q, rgba('#ffe8c8', 0.18), 6); } });
        // the guard, a dark round plate standing across the blade, and the shuriken turning in it
        const gz = 3600, gq = P.proj([0, 30, gz]);
        if (gq) {
          const R = P.f * 460 / gq[2];
          disc(b, gq[0], gq[1], R, fade(b, gq[0] - R, gq[1] - R, gq[0] + R, gq[1] + R, '#5a5e6e', '#22242e', '#08080c'));
          ring(b, gq[0], gq[1], R, rgba(gold, 0.85), max(1, R * 0.03));
          shuriken3(b, P, [0, 30, gz - 4], 330, s * (1.5 + 2 * u), [1, 0, 0], [0, -1, 0], { cols: TEAM.map(m => m.c), hub: gold });
          add(b, () => glow(b, gq[0], gq[1], R * 0.6, gold, 0.4 + 0.3 * rise(u, 3, 6)));
        }
        // sparks kicked off the edge beside us
        add(b, () => { for (let i = 0; i < 70; i++) { const z = cz + 60 + 400 * noise(i + 280), lift = frac(noise(i + 281) + u * 2), q = P.proj([90 + 60 * lift, 14 + 60 * lift * (1 - lift), z - 200 * lift]); if (q) disc(b, q[0], q[1], 1 + 2 * noise(i + 282), rgba(i % 3 ? goldH : white, 0.8 * (1 - lift))); } });
        w3 = [[-30, 70 + 6 * sin(s * 3), cz + 240], [30, 70 + 6 * cos(s * 3), cz + 240]];
        ang = [-0.1 + 0.05 * sin(s * 2), 0.1 + 0.05 * cos(s * 2)];
      } else if (k === 1) {     // Shuriken Henge: a tunnel of turning five-blade rings
        b.fillStyle = fade(b, 0, -Y * 1.4, 0, Y * 1.4, '#0e0206', '#3a0a12', '#7a1a1a'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
        const vp = [90 * sin(u * 0.7), 60 * cos(u * 0.5)], sp = ramp6(u), N = 16;
        roll = 0.12 * sin(u * 0.6);
        b.save(); b.translate(vp[0], vp[1]); b.rotate(roll); b.translate(-vp[0], -vp[1]);
        add(b, () => { glow(b, vp[0], vp[1], 520, gold, 0.5); glow(b, vp[0], vp[1], 140, '#fff0c0', 0.7); });
        for (let i = N - 1; i >= 0; i--) {
          const q = (i + frac(sp)) / N, z = lerp(14, 0.9, q), R = 700 / z, a = min(1, (1 - q) * 6) * min(1, q * 4) * 0.85;
          const cen = mix(vp, [0, 0], q * q), idx = i - floor(sp);
          shuriken(b, cen[0], cen[1], R, (idx % 2 ? 1 : -1) * (u * 1.2 + i * 0.4), { cols: [TEAM[((idx % 5) + 5) % 5].c, TEAM[((idx + 2) % 5 + 5) % 5].c], hub: gold, a, rim: true });
        }
        add(b, () => { for (let i = 0; i < 120; i++) { const q = frac(noise(i + 290) + sp * (0.15 + 0.1 * noise(i + 291))), an = noise(i + 292) * tau + u * 0.8, p0 = polar2(mix(vp, [0, 0], q * q), an, 40 + q * q * hypot(X, Y) * 1.4), p1 = polar2(mix(vp, [0, 0], q * q), an + 0.05, 40 + min(1, q + 0.06) ** 2 * hypot(X, Y) * 1.4); line(b, [p0, p1], rgba(TEAM[i % 5].g, 0.7 * q), 1 + 4 * q * q); } });
        b.restore();
        const spin = u * 1.4;
        at[0] = [vp[0] + 110 * cos(spin), vp[1] + 70 * sin(spin)]; at[1] = [vp[0] - 110 * cos(spin), vp[1] - 70 * sin(spin)];
        az = [2.6 + 0.4 * sin(u), 2.6 + 0.4 * cos(u)]; ang = [spin, spin + PI];
      } else if (k === 2) {     // the turning stage
        const an = -PI / 2 + 0.4 * u - 0.2;
        P = aim([500 * cos(an), 150 - 6 * u, 500 * sin(an)], [0, 100, 0], 0, { f });
        stageWorld(b, P, X, Y, s);
        const items = [];
        for (let j = 0; j < 5; j++) {
          const a = j / 5 * tau + 0.18 * u + PI / 2, p = [210 * cos(a), 40, 210 * sin(a)];
          items.push({ d: depthKey(P, p), draw: () => {
            const q = P.proj(p);
            if (!q) return;
            const ps = rise(u, 0.6 + j * 0.85, 1.2 + j * 0.85), sc2 = sz(P, q, 74, 220);
            const pf = phase(u, 0.6 + j * 0.85, 2.6 + j * 0.85);
            if (pf > 0 && pf < 1) plume(b, q[0], q[1], 260 * sc2, pf, TEAM[j].c, j * 9, 0.7);
            ninja(b, q[0], q[1], sc2 * 1.4, j, { pose: ps > 0 ? 'pose' : 'stand', ph: ps, dir: q[0] < 0 ? 1 : -1, scarf: s });
          } });
        }
        paint(items);
        motes(b, X, Y, s, 140, '#ffb060', 0.5, 300, -0.5, 0.9);
        w3 = [[-40, 190 + 10 * sin(s * 2), 0], [40, 190 + 10 * cos(s * 2), 0]];
        ang = [0.2 * sin(s), -0.2 * sin(s)]; glowA = 1;
      } else if (k === 3) {     // the festival street
        P = aim([10 * sin(u * 0.4), 66, -120 + 40 * u], [0, 140, 900], 0.01 * sin(u * 0.7), { f });
        SUN = unit([-0.5, 0.4, 0.5]);
        const items = [];
        streetWorld(b, P, X, Y, s, items);
        // the five leap across the street over the crowd, one after another, in full view
        for (let j = 0; j < 5; j++) {
          const z = 320 + j * 240, dr = j % 2 ? -1 : 1, pj = phase(u, 0.3 + j * 0.85, 1.9 + j * 0.85);
          if (pj <= 0 || pj >= 1) continue;
          const p = [dr * lerp(-240, 240, pj), 30 + 230 * sin(pj * PI), z];
          items.push({ d: depthKey(P, p) - 0.5, draw: () => {
            const q = P.proj(p);
            if (!q) return;
            const tail = []; for (let i = 0; i <= 10; i++) { const pp = max(0, pj - i * 0.035), tq = P.proj([dr * lerp(-240, 240, pp), 30 + 230 * sin(pp * PI) + 40, z]); if (tq) tail.push([tq[0], tq[1]]); }
            if (tail.length > 2) add(b, () => ribbon(b, tail.reverse(), P.f * 14 / q[2], TEAM[j].g, 0.7));
            ninja(b, q[0], q[1], sz(P, q, 70, 220), j, { pose: 'leap', dir: dr, scarf: s * 2 });
          } });
        }
        paint(items);
        // paper streamers and petals in the air
        add(b, () => { for (let i = 0; i < 160; i++) { const x = (noise(i + 310) - 0.5) * X * 2.6, y = -Y * 1.2 + frac(noise(i + 311) + s * 0.04 * (0.5 + noise(i + 312))) * Y * 2.6, w = 3 + 4 * noise(i + 313), an = s * 3 + i; b.save(); b.translate(x + 20 * sin(s + i), y); b.rotate(an); b.fillStyle = rgba(['#ff5a4a', '#ffd060', '#ffffff', '#ff9ab8'][i % 4], 0.6); b.fillRect(-w, -1.5, w * 2, 3); b.restore(); } });
        w3 = [[-36, 190 + 8 * sin(s * 2), -120 + 40 * u + 300], [36, 190 + 8 * cos(s * 2), -120 + 40 * u + 300]];
        ang = [0.15 * sin(s * 1.5), -0.15 * sin(s * 1.5)];
      } else if (k === 4) {     // the training ground: kunai into straw, and the aerials into the two bullseyes
        P = aim([-150 + 30 * u, 100, -40], [0, 112, 520], 0, { f });
        SUN = unit([0.6, 0.6, -0.4]);
        sky(b, X, Y, P, SKIES.noon, { sun: [0.6, 0.35], clouds: 0.8, t: s, drift: 2, cloudTop: '#ffffff', cloudBot: '#8aa0c0' });
        hills(b, P, 0.01, 0.05, 51, ['#4a7a4a', '#2a5a34', '#1a3a24'], { rim: '#e8ffe0' });
        haze(b, X, P, '#e0f0ff', 0.5, 60);
        ground(b, P, ['#2a4a1e', '#5a7a32', '#9ab06a']);
        const items = [];
        for (const pt of POSTS2) faceItem(items, b, P, boxFaces([pt.x - 10, pt.x + 10, 0, pt.h, pt.z - 10, pt.z + 10], '#7a5a3a', { top: '#a07a50' }), { fog: ['#e0f0ff', 900, 3000] });
        // a swinging log on two ropes
        const sw = 0.5 * sin(s * 1.6), lp = [420, 220 - 160 * cos(sw), 380 + 160 * sin(sw)];
        faceItem(items, b, P, beamFaces([lp[0] - 140, lp[1], lp[2]], [lp[0] + 140, lp[1], lp[2]], 34, '#6a4a2a'));
        items.push({ d: depthKey(P, [420, 300, 380]), draw: () => { for (const x of [300, 540]) { const q = projAll(P, [[x, 380, 380], [x, lp[1], lp[2]]]); if (q) line(b, q, rgba('#c8b080', 0.8), 2); } } });
        for (const [ti, tg] of TARGETS.entries()) items.push({ d: depthKey(P, tg), draw: () => {
          const q = P.proj(tg);
          if (!q) return;
          const R = P.f * 52 / q[2];
          const pq = projAll(P, [[tg[0], 0, tg[2] + 6], [tg[0], tg[1] - 50, tg[2] + 6]]); if (pq) line(b, pq, rgba('#5a3a20', 1), P.f * 10 / q[2]);
          disc(b, q[0], q[1], R, fade(b, q[0] - R, q[1] - R, q[0] + R, q[1] + R, '#f0d890', '#c8a050', '#6a4a1a'));
          for (let r = 1; r <= 3; r++) ring(b, q[0], q[1], R * r / 3.4, rgba(r === 1 ? red : '#5a3a1a', 0.8), max(1, R * 0.06));
          disc(b, q[0], q[1], R * 0.14, red);
          for (let i = 0; i < 18; i++) line(b, [[q[0] + R * 0.9 * cos(i), q[1] + R * 0.9 * sin(i)], [q[0] + R * cos(i + 0.1), q[1] + R * sin(i + 0.1)]], rgba('#fff0b0', 0.4), 1);
          // kunai already thrown into this one
          for (const th of THROWS) if (th.tg === tg && u > th.at + 0.35) { const kq = P.proj([tg[0] + th.off[0], tg[1] + th.off[1], tg[2] - 2]); if (kq) kunai(b, kq, P.f * 1.2 / kq[2], atan2(kq[1] - q[1], kq[0] - q[0]) + PI / 2 + 0.3, 1, s); }
        } });
        paint(items);
        // the kunai in flight
        for (const th of THROWS) {
          const v = phase(u, th.at, th.at + 0.35);
          if (v <= 0 || v >= 1) continue;
          const p = mix3(th.from, [th.tg[0] + th.off[0], th.tg[1] + th.off[1], th.tg[2] - 2], v), q = P.proj(p), q2 = P.proj(mix3(th.from, th.tg, v + 0.05));
          if (q && q2) kunai(b, q, min(2.2, P.f * 1.6 / q[2]), atan2(q2[1] - q[1], q2[0] - q[0]) - PI / 2, 1, s);
        }
        // the aerials: in from behind the camera, into the bullseyes, quiver, then pulled free
        const hitT = [2.9, 3.4];
        w3 = [0, 1].map(j => {
          const tg = TARGETS[j], v = phase(u, hitT[j] - 1.1, hitT[j]), out = rise(u, 4.6, 5.8);
          const p = mix3([j ? 120 : -120, 140, 40], [tg[0], tg[1], tg[2] - 30], ease(v));
          return mix3(p, [tg[0] * 0.4, 260, 300], out);
        });
        ang = [0, 1].map(j => { const hit = u > hitT[j] && u < 4.6; const qv = hit ? 0.15 * sin((u - hitT[j]) * 40) * exp(-(u - hitT[j]) * 3) : 0; return u < hitT[j] ? -0.6 * (j ? -1 : 1) : (hit ? (j ? 1.3 : -1.3) + qv : 0.1 * sin(s * 2)); });
        for (let j = 0; j < 2; j++) { const st = phase(u, hitT[j], hitT[j] + 0.9), q = P.proj(TARGETS[j]); if (q) sparks(b, q[0], q[1], 160, st, 80, 320 + j * 20, '#f0d890', 0.9); }
      } else if (k === 5) {     // the helper machines against the sunset
        b.fillStyle = fade(b, 0, -Y * 1.4, 0, Y * 1.2, '#1a1440', '#c0405a', '#ffc060'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
        const sun = [X * 0.15, Y * 0.35];
        add(b, () => { glow(b, sun[0], sun[1], hypot(X, Y), '#ffb060', 0.45); glow(b, sun[0], sun[1], 260, '#fff0c0', 0.9); disc(b, sun[0], sun[1], 90, rgba('#fff4d8', 0.95)); });
        for (let i = 0; i < 9; i++) { const x = (frac(noise(i + 330) - u * 0.03 * (1 + i % 3)) - 0.5) * X * 3, y = -Y * 0.6 + i * 60; b.save(); b.globalAlpha *= 0.6; cloud(b, x, y, 1 + 0.6 * noise(i + 331), '#ffb0a0', '#5a2a5a', '#fff0d0', 0.3); b.restore(); }
        b.fillStyle = fade(b, 0, Y * 0.5, 0, Y * 1.2, '#2a1028', '#1a0814', '#0a0408'); b.fillRect(-X * 1.8, Y * 0.5, X * 3.6, Y);
        const lock = rise(u, 2.6, 3.8), shape = rise(u, 3.4, 4.4);
        // the great shape they lock into: a dark figure against the sun, its eyes lighting
        if (shape > 0) {
          b.save(); b.globalAlpha *= shape; b.translate(sun[0], sun[1] + 120); const ss = Y / 600;
          b.scale(ss, ss);
          blob(b, [[-260, 300], [-240, 0], [-320, -160], [-200, -240], [-90, -260], [-70, -360], [0, -400], [70, -360], [90, -260], [200, -240], [320, -160], [240, 0], [260, 300]], ['#2a1a2a', '#140a14', '#050205'], 0.1);
          poly(b, [[-60, -380], [-110, -470], [-30, -400]], '#140a14'); poly(b, [[60, -380], [110, -470], [30, -400]], '#140a14');
          for (const sx of [-1, 1]) poly(b, [[sx * 150, -250], [sx * 340, -200], [sx * 330, -110], [sx * 170, -150]], fade(b, 0, -250, 0, -110, '#3a2a3a', '#1a0e1a', '#050205'), rgba('#ff9a6a', 0.4), 2);
          shuriken(b, 0, -90, 120, u * 0.5, { cols: '#3a2a1a', hub: '#4a3a1a', a: 0.9 });
          add(b, () => { glow(b, -30, -330, 60, '#ffe080', rise(u, 4.2, 4.8)); glow(b, 30, -330, 60, '#ffe080', rise(u, 4.2, 4.8)); glow(b, 0, -90, 160, gold, 0.5 * rise(u, 4.0, 4.8)); });
          b.restore();
        }
        for (let j = 0; j < 5; j++) {
          const slot = [[0, -130], [-140, 20], [140, 20], [-80, 150], [80, 150]][j];
          const v = [X * 1.4 + j * 120, -Y * 0.5 + (j - 2) * 90], wing = [lerp(X * 0.9, sun[0] + slot[0] * 1.8, rise(u, 0, 2.4)) + 40 * sin(u * 1.2 + j), lerp(v[1], sun[1] + slot[1] * 1.3, rise(u, 0.4, 2.6)) + 14 * cos(u * 1.6 + j)];
          const p = mix(wing, [sun[0] + slot[0] * 0.6, sun[1] + slot[1] * 0.6], lock);
          machine(b, p[0], p[1], (wide ? 0.8 : 0.62) * (1 - 0.5 * lock), j, TEAM[j].c, -0.06, { a: 1 - shape * 0.85 });
          add(b, () => { const tl = []; for (let q = 0; q < 8; q++) tl.push([p[0] + q * 18, p[1] + 2 * sin(q + u * 4)]); ribbon(b, tl.reverse(), 8, TEAM[j].g, 0.5 * (1 - lock)); });
        }
        motes(b, X, Y, s, 90, '#ffd0a0', 0.4, 340, -0.2, 0.8);
        const fly = rise(u, 3.6, 5.5);
        at[0] = mix([-X * 0.6, -Y * 0.2], [-120, Y * 0.1], fly); at[1] = mix([-X * 0.5, -Y * 0.05], [120, Y * 0.14], fly);
        at[0][1] += 10 * sin(s * 2); at[1][1] += 10 * cos(s * 2);
        az = [lerp(1.8, 4.2, fly), lerp(1.8, 4.2, fly)]; ang = [-0.5 + 0.4 * fly, -0.4 + 0.5 * fly];
      } else {                  // riding the giant shuriken over the town at evening
        const a = -0.6 + 0.22 * u, W = [700 * cos(a), 340 + 30 * sin(u * 0.8), 1400 + 700 * sin(a)], tg = [-sin(a), 0, cos(a)];
        const upU = rise(u, 4.6, 6.4);
        P = aim([W[0] - tg[0] * 520 + 120 * cos(a), W[1] + 170, W[2] - tg[2] * 520 + 120 * sin(a)], [W[0] + tg[0] * 300, W[1] + 30 + 900 * upU, W[2] + tg[2] * 300], -0.16 + 0.1 * upU, { f });
        roll = P.roll;
        SUN = unit([0.2, 0.3, -0.9]);
        b.save(); b.rotate(roll);
        sky(b, X, Y, P, skyMix('evening', 'night', rise(u, 0, 6)), { stars: rise(u, 2, 6), t: s, moon: [0.8, 0.3] });
        hills(b, P, 0.0, 0.02, 61, ['#3a2a4a', '#1a1428', '#0a0814'], { rim: '#ff9a7a' });
        haze(b, X, P, '#c05a5a', 0.45, 60);
        ground(b, P, ['#0e0a14', '#1e1624', '#3a2a34'], 90000, -260);
        const items = [];
        for (let i = 0; i < TOWNF.length; i += 6) faceItem(items, b, P, TOWNF.slice(i, i + 6), { fog: ['#3a2a3a', 900, 3600], k: 0.55 });
        paint(items);
        // lit windows and street lanterns across the town
        add(b, () => { for (let i = 0; i < TOWN.length; i++) { const bl = TOWN[i], q = P.proj([bl.x, -260 + bl.h * 0.6, bl.z - bl.d / 2]); if (q) { disc(b, q[0], q[1], max(0.8, P.f * 6 / q[2]), rgba('#ffc070', 0.8)); glow(b, q[0], q[1], P.f * 50 / q[2], '#ff9040', 0.25); } } });
        // the stranger on the far rooftop: a dark shape, no colour, who turns away
        const rq = P.proj(ROOF), away = rise(u, 4.0, 5.0);
        if (rq) civ(b, rq[0], rq[1], sz(P, rq, 70, 220), '#1a1418', { leg: '#0e0a0c', hair: '#0a0808', dir: away > 0.5 ? 1 : -1, a: 0.9 * (1 - rise(u, 4.6, 5.4)) });
        // the giant shuriken flying flat, and the seals circling it
        shuriken3(b, P, W, 200, s * 2.4, [1, 0, 0], [0, 0, 1], { cols: [red, tint(red, gold, 0.25), red, tint(red, gold, 0.25), red], hub: gold });
        const wq = P.proj(W);
        if (wq) add(b, () => glow(b, wq[0], wq[1], P.f * 260 / wq[2], '#ff9040', 0.35));
        for (let i = 0; i < 10; i++) {
          const oa = i / 10 * tau + s * 0.9, pp = [W[0] + 330 * cos(oa), W[1] + 40 * sin(oa * 2 + i), W[2] + 330 * sin(oa)], q = P.proj(pp);
          if (q) { const tl = []; for (let j = 0; j < 7; j++) { const tq = P.proj([W[0] + 330 * cos(oa - j * 0.06), pp[1], W[2] + 330 * sin(oa - j * 0.06)]); if (tq) tl.push([tq[0], tq[1]]); } if (tl.length > 2) add(b, () => ribbon(b, tl.reverse(), P.f * 6 / q[2], gold, 0.7)); shuriken(b, q[0], q[1], P.f * 16 / q[2], s * 9 + i, { cols: gold, rim: false }); }
        }
        b.restore();
        w3 = [[W[0] - 50 * tg[2], W[1] + 26, W[2] + 50 * tg[0]], [W[0] + 50 * tg[2], W[1] + 26, W[2] - 50 * tg[0]]];
        ang = [0.05 * sin(s * 3), -0.05 * sin(s * 3)];
      }
      if (w3 && P) {
        for (let j = 0; j < 2; j++) {
          const q = P.proj(w3[j]);
          if (!q) { at[j] = null; continue; }
          const r = rot([q[0], q[1]], roll);
          at[j] = r; az[j] = clamp(P.f * 44 / q[2] / 44 * 1.4, 0.4, 6);
        }
      }
      for (let j = 0; j < 2; j++) {
        if (!at[j]) { place(rods[j], 0, 0, 0.01, 0, 0); continue; }
        const zz = clamp(az[j], 0.3, 6);
        add(c, () => { glow(c, at[j][0], at[j][1], 70 * zz, gold, 0.4 * glowA); const tip = rot([0, -22 * zz], ang[j]); glow(c, at[j][0] + tip[0], at[j][1] + tip[1], 18 * zz, jade, 0.8); });
        place(rods[j], at[j][0], at[j][1], zz, ang[j] + (k < 4 ? roll : 0), 1);
      }
      dips(c, X, Y, s, ACT2.slice(1, -1).filter(v => v !== ACT2[2]));
      bladeWipe(c, X, Y, gate(s, ACT2[2] - 0.5, ACT2[2] - 0.05, ACT2[2] + 0.05, ACT2[2] + 0.55), s);
      bladeWipe(c, X, Y, 1 - rise(s, 0, 0.6) + rise(s, 41.3, 42), s);
    }));
    return job.stop;
  }
  const polar2 = (p, an, d) => [p[0] + cos(an) * d, p[1] + sin(an) * d];
  // distance travelled through the Shuriken Henge tunnel: easing in, then steady
  const ramp6 = u => { const v = clamp(u / 2, 0, 1); return 2 * (v * v * v - 0.5 * v * v * v * v) + max(0, u - 2) * 1.0; };
  const exp = Math.exp;

  // ================================= ACT 3: The Lantern Festival (44 s) =================================
  // A festival plaza at night, lantern strings round the robot, the crowd at the stalls; behind, the chainsaw yokai,
  // giant now, throws up a storm of sparks. The giant shuriken comes across and cuts the storm apart. On two stall roofs
  // two of the five throw kunai: they are the aerials, and they plant in the robot's head; green fire runs up each rod
  // like a fuse and the tips light. The yokai shrinks into a dark sealing shuriken that comes to rest before the robot's
  // chest, and a gold ring turns it clean: sealed. The five strike their roll call with a plume of smoke in each colour,
  // and one grey plume drifts in late. A few soft fireworks open one at a time. In a pine against the moon a cheerful
  // old silhouette shakes his head at them and laughs. The key's marks light, a ghost of a sixth blade turns behind its
  // five and fades, and the plaza gives way to the hangar.
  const RH = 520, lockA = 14.6, lockB = 15.0;
  const STALLS = Array.from({ length: 16 }, (_, i) => { const an = PI * 0.15 + i / 16 * PI * 0.7 + PI; return { an, r: 820 + 60 * noise(i + 400), col: ['#c42a2e', '#2a4a8a', '#e8a030', '#c42a2e'][i % 4] }; }).concat(Array.from({ length: 10 }, (_, i) => ({ an: -PI * 0.1 + i / 10 * PI * 1.2, r: 1100 + 80 * noise(i + 410), col: ['#c42a2e', '#e8a030'][i % 2] })));
  const STALLF = (() => {
    const f = [];
    for (const st of STALLS) {
      const x = st.r * cos(st.an), z = st.r * sin(st.an), w = 70;
      boxFaces([x - w, x + w, 0, 90, z - 50, z + 50], '#5a3a24', { top: st.col, em: 0.25, emc: '#ffb060' }, f);
      boxFaces([x - w - 10, x + w + 10, 90, 100, z - 60, z + 60], st.col, { top: tint(st.col, '#ffffff', 0.2) }, f);
    }
    return f;
  })();
  const CROWD3 = Array.from({ length: 70 }, (_, i) => { const an = -PI * 0.2 + noise(i + 420) * PI * 1.4, r = 640 + 90 * noise(i + 421); return { p: [r * cos(an), 0, r * sin(an)], shirt: ['#3a4a6a', '#6a3a3a', '#e8e0d0', '#4a6a4a', '#8a6a3a', '#5a3a5a'][i % 6], h: 54 + 8 * noise(i + 422), hop: noise(i + 423) }; });
  const POLES = Array.from({ length: 12 }, (_, i) => { const an = i / 12 * tau; return [560 * cos(an), 0, 560 * sin(an)]; });
  const YOK = [-700, 0, 950];
  const BURSTS = [[31.4, -0.32, -0.62, 0, 220], [32.4, 0.3, -0.7, 1, 180], [33.2, -0.05, -0.8, 4, 250], [34.1, 0.42, -0.5, 3, 170], [35.0, -0.45, -0.45, 2, 200]];
  function plaza(b, P, X, Y, t, o = {}) {
    sky(b, X, Y, P, SKIES.night, { stars: 1, t, moon: [0.55, 0.42], moonR: 34 });
    hills(b, P, 0.0, 0.03, 71, ['#2a2040', '#141024', '#08060e'], { rim: '#ffd0a0' });
    haze(b, X, P, '#4a2a3a', 0.5, 60);
    ground(b, P, ['#120c10', '#3a2a28', '#6a5040']);
    // the stone plaza round the robot, warm from the lanterns
    const pl = [];
    for (let i = 0; i < 40; i++) { const an = i / 40 * tau; pl.push([620 * cos(an), 0.5, 620 * sin(an)]); }
    const q = projAll(P, pl, 3);
    if (q) poly(b, q, flat(b, P, ['#3a2a24', '#7a5a44', '#a07a5a'], 300));
    for (let r = 1; r <= 4; r++) { const ring3 = []; for (let i = 0; i <= 40; i++) { const an = i / 40 * tau; ring3.push([r * 150 * cos(an), 1, r * 150 * sin(an)]); } const rq = projAll(P, ring3); if (rq) line(b, rq, rgba('#2a1a14', 0.4), 1.4); }
    add(b, () => { const m = P.proj([0, 0, 0]); if (m) glow(b, m[0], m[1], P.f * 700 / m[2], '#ff9040', 0.25); });
  }
  function plazaItems(b, P, t, items, yk) {
    for (let i = 0; i < STALLF.length; i += 12) faceItem(items, b, P, STALLF.slice(i, i + 12), { fog: ['#2a1a2a', 900, 3200] });
    for (const [i, p] of POLES.entries()) {
      items.push({ d: depthKey(P, p), draw: () => { const q = projAll(P, [p, [p[0], 300, p[2]]]); if (q) line(b, q, rgba('#2a1810', 1), max(1, P.f * 6 / (P.proj(p) || [0, 0, 1e9])[2])); } });
      const nx = POLES[(i + 1) % POLES.length];
      items.push({ d: depthKey(P, mix3(p, nx, 0.5)) - 1, draw: () => lanternString(b, P, [p[0], 296, p[2]], [nx[0], 296, nx[2]], 5, 14, t, i * 5, { sag: 50, cols: ['#e83a2a', '#f0a030', '#e83a2a', '#f8e0b0'] }) });
      // a string from each pole up toward the robot's shoulders
      if (i % 3 === 0) items.push({ d: depthKey(P, mix3(p, [0, 300, 0], 0.5)), draw: () => lanternString(b, P, [p[0], 296, p[2]], [p[0] * 0.15, 360, p[2] * 0.15], 6, 12, t, i * 3 + 50, { sag: 40 }) });
    }
    for (const [i, cw] of CROWD3.entries()) items.push({ d: depthKey(P, cw.p), draw: () => { const q = P.proj(cw.p); if (q && q[2] > 260) civ(b, q[0], q[1] - (cw.hop > 0.7 ? P.f * 5 * max(0, sin(t * 6 + i)) / q[2] : 0), sz(P, q, cw.h, 220), cw.shirt, { dir: cw.p[0] > 0 ? -1 : 1, pose: cw.hop > 0.85 ? 'wave' : 'stand', ph: t + i }); } });
    if (yk && yk.a > 0) items.push({ d: depthKey(P, YOK), draw: () => {
      const q = P.proj(YOK);
      if (!q) return;
      const s = sz(P, q, 900, 390) * (yk.shrink ?? 1);
      const tip = sawYokai(b, q[0], q[1] - (1 - (yk.shrink ?? 1)) * P.f * 300 / q[2], s, t, { a: yk.a, stagger: yk.stagger || 0, swing: yk.still ? 0 : 0.4 * sin(t * 2.2), dark: yk.dark });
      yk.tip = tip;
    } });
  }
  async function land({ robot }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc;
    const frame = vector(root.SentaiRobot.render(35), -200, -223, 400, 560), rods = [aerialPiece(sc, -1), aerialPiece(sc, 1)];
    const key = vector(root.SentaiKeys.renderKey('ninninger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, kz = 0.42, keyAt = [-min(X - 110, 380), -Y + 210], f = wide ? 640 : 700;

    await shoot(44000, safe('Act 3', (b, c, t) => {
      const fadeOut = rise(t, 40.6, 44), show = 1 - fadeOut;
      b.globalAlpha = c.globalAlpha = show;
      const knock = gate(t, lockA, lockA + 0.05, lockA + 0.2, lockA + 0.6) + gate(t, lockB, lockB + 0.05, lockB + 0.2, lockB + 0.6);
      const shake = knock * 4 + gate(t, 8.6, 8.7, 9.0, 9.8) * 5;
      for (const ctx of [b, c]) ctx.translate(sin(t * 53) * shake, cos(t * 47) * shake);
      let P = null, robOn = true, roll = 0;
      const shot = t < 6 ? 0 : t < 12 ? 1 : t < 19 ? 2 : t < 25 ? 3 : t < 31 ? 4 : t < 36 ? 5 : t < 40 ? 6 : 7;
      if (shot === 0) { const cr = rise(t, 0, 6), an = -1.95 + 0.3 * cr; P = aim([lerp(1150, 720, cr) * cos(an), lerp(620, 200, cr), lerp(1150, 720, cr) * sin(an)], [-200, RH * 0.6, 300], 0.02 * (1 - cr), { f }); }
      else if (shot === 1) { const an = -1.75 + 0.03 * (t - 6); P = aim([720 * cos(an), 190, 720 * sin(an)], [-330, RH * 0.75, 450], 0, { f }); }
      else if (shot === 2) { const dz = rise(t, 12, 14); P = aim([lerp(-260, -120, dz), RH * 0.72, lerp(-900, -620, dz)], [0, RH * 0.8, 0], 0.02 * sin(t), { f }); }
      else if (shot === 3) { const an = -1.45 + 0.03 * (t - 19); P = aim([740 * cos(an), 190, 740 * sin(an)], [-140, RH * 0.55, 200], 0, { f }); }
      else if (shot === 4) { P = aim([60 * sin(t * 0.3), 70, -560], [0, 190, 0], 0, { f }); }
      else if (shot === 5) { const up = rise(t, 31, 32.4); P = aim([0, 120, -1100], [0, lerp(RH * 0.5, RH * 1.6, up), 0], 0, { f }); }
      else if (shot === 6) { P = aim([0, 120, -1100], [0, RH * 1.6, 0], 0, { f }); robOn = false; }
      else { const an = -1.57, rr = 900; P = aim([rr * cos(an), 260, rr * sin(an)], [0, RH * 0.5, 0], 0, { f }); }
      roll = P.roll;
      SUN = unit([0.2, 0.5, -0.8]);

      // the yokai: storming until the wheel cuts it, staggered, then shrinking into its shuriken
      const sealU = phase(t, 19.6, 21.6);
      const yk = { a: 1 - rise(t, 21.0, 21.8), stagger: 0.18 * gate(t, 8.6, 9.0, 11, 13) + 0.1 * rise(t, 13, 19), still: t > 8.8, shrink: 1 - 0.85 * sealU, dark: t > 19 };
      let items = [];
      if (shot !== 6) {
        b.save(); b.rotate(roll);
        plaza(b, P, X, Y, t);
        plazaItems(b, P, t, items, yk);
        // the throwers on two stall roofs
        if (shot === 2) for (const [j, x] of [[RED, -560], [4, 560]]) { const p = [x, 100, -260]; items.push({ d: depthKey(P, p), draw: () => { const q = P.proj(p); if (q) ninja(b, q[0], q[1], sz(P, q, 74, 220), j, { pose: 'throw', ph: phase(t, j === RED ? 12.6 : 13.0, j === RED ? 13.1 : 13.5), dir: x < 0 ? 1 : -1, scarf: t }); } }); }
        if (shot === 4) for (const j of [0, 4, 1, 3, 2]) {
          const p = [(j - 2) * 110, 0, -220 - (j === RED ? 30 : 0)];
          items.push({ d: depthKey(P, p) - 2, draw: () => {
            const q = P.proj(p);
            if (!q) return;
            const sc2 = sz(P, q, 78, 220);
            plume(b, q[0], q[1] - 20 * sc2, 380 * sc2, phase(t, 25.8 + j * 0.3, 30.6), TEAM[j].c, j * 13, 0.85);
            ninja(b, q[0], q[1], sc2, j, { pose: 'pose', ph: rise(t, 25.6 + j * 0.3, 26.2 + j * 0.3), dir: j < 2 ? 1 : j > 2 ? -1 : 1, scarf: t });
          } });
        }
        paint(items);
        // the spark storm off the chainsaw until the wheel cuts it, then scattered
        if (yk.tip && t < 9.6) for (let q = 0; q < 4; q++) sparks(b, yk.tip[0], yk.tip[1], 520, frac(t * 1.4 + q / 4), 70, 500 + q * 40 + floor(t * 1.4) * 9, '#ffc040', 1, 0.15);
        if (yk.tip) sparks(b, yk.tip[0], yk.tip[1], 1100, phase(t, 8.7, 11.2), 240, 640, '#ffd070', 0.9, 0.4);
        // the giant shuriken crossing from the right and cutting through the storm
        const cross1 = phase(t, 7.0, 10.6);
        if (cross1 > 0 && cross1 < 1) {
          const W = [lerp(1500, -1700, cross1), RH * 0.9 + 120 * sin(cross1 * PI), 620];
          shuriken3(b, P, W, 230, t * 9, [0.2, 0, 1], [0, -1, 0], { cols: [red, tint(red, gold, 0.25), red, tint(red, gold, 0.25), red], hub: gold });
          const wq = P.proj(W); if (wq) add(b, () => { glow(b, wq[0], wq[1], P.f * 300 / wq[2], '#ff9040', 0.4); const tl = []; for (let q = 0; q < 10; q++) { const tq = P.proj([W[0] + q * 90, W[1] - 60 * sin(q * 0.3), 620]); if (tq) tl.push([tq[0], tq[1]]); } if (tl.length > 2) ribbon(b, tl.reverse(), P.f * 60 / wq[2], gold, 0.6); });
        }
        // the dark seal: drawn out of the yokai, it rests before the robot's chest and a gold ring cleans it
        if (t > 19.4 && t < 25) {
          const from = [YOK[0], 300, YOK[2]], rest = [0, RH * 0.55, -80], v = rise(t, 20.2, 22.0);
          const p = mix3(from, rest, v), q = P.proj(p);
          if (q) {
            const clean = rise(t, 22.6, 23.6), R = P.f * 60 / q[2];
            for (let i = 0; i < 40; i++) { const an = noise(i + 430) * tau + t * 3, d = R * (1.4 + 2.5 * frac(noise(i + 431) - t * 0.6)); b.save(); b.globalAlpha *= 0.4 * (1 - clean) * sealU; disc(b, q[0] + cos(an) * d, q[1] + sin(an) * d, R * 0.3, '#2a0a1a'); b.restore(); }
            const ringU = phase(t, 22.4, 23.8);
            if (ringU > 0 && ringU < 1) add(b, () => { ring(b, q[0], q[1], R * (0.6 + 5 * ringU), rgba(goldH, 0.9 * (1 - ringU)), 4 + 6 * (1 - ringU)); glow(b, q[0], q[1], R * 4 * (1 - ringU * 0.5), gold, 0.6 * (1 - ringU)); });
            shuriken(b, q[0], q[1], R, t * 3, { cols: gold, dark: 1 - clean, glow: 0.3 + 0.6 * clean, glowC: clean > 0.5 ? gold : '#6a1a3a', a: rise(t, 19.6, 20.2) * (1 - rise(t, 24.2, 24.9)) });
          }
        }
        b.restore();
      }

      // the robot (from the start) in screen space, rolled with the camera, and on to the real robot at the end
      let mounts = null, zz = 1, rob = null;
      const feet = robOn ? P.proj([0, 0, 0]) : null;
      if (feet) {
        const zr = (RH / 540) * P.f / feet[2];
        const rp = rot([feet[0], feet[1] - 312 * zr], roll);
        const fx = (m.e + 200 * m.a) / k - X, fy = (m.f + 223 * m.d) / k - Y, fz = m.a / k;
        const x = lerp(rp[0], fx, fadeOut), y = lerp(rp[1], fy, fadeOut);
        zz = lerp(zr, fz, fadeOut); roll = lerp(roll, 0, fadeOut);
        place(frame, x, y, zz, roll, rise(t, 0, 1.2));
        const off = q => { const r = rot([q[0] * zz, q[1] * zz], roll); return [x + r[0], y + r[1]]; };
        mounts = [off([-23, -190]), off([23, -190])];
        rob = { x, y, zz, roll, off };
      } else place(frame, 0, 0, 0.01, 0, 0);

      // the aerials: thrown as kunai from the two roofs (12.6 and 13.0 s), they plant in the head and their tips light
      if (rob && t > 12.5) {
        for (let j = 0; j < 2; j++) {
          const lk = j ? lockB : lockA, thrown = j ? 13.2 : 12.8, v = phase(t, thrown, lk), done = t >= lk;
          const fromW = P.proj([j ? 560 : -560, 200, -260]);
          const from = fromW ? rot([fromW[0], fromW[1]], roll) : [j ? X * 1.2 : -X * 1.2, -Y * 0.2];
          let p, a;
          if (!done) {
            const top = [lerp(from[0], mounts[j][0], 0.5), min(from[1], mounts[j][1]) - 220];
            p = curve(from, top, mounts[j], ease(v));
            const p2 = curve(from, top, mounts[j], min(1, ease(v) + 0.02));
            a = atan2(p2[1] - p[1], p2[0] - p[0]) + PI / 2;
            const kz2 = lerp(1.8, zz * 0.9, v);
            kunai(c, p, kz2, a, 1 - rise(v, 0.8, 1), t);
            add(c, () => { const tl = []; for (let q = 0; q < 10; q++) tl.push(curve(from, top, mounts[j], max(0, ease(v) - q * 0.03))); ribbon(c, tl.reverse(), 8 * kz2, TEAM[j ? 4 : RED].g, 0.7); });
            place(rods[j], p[0], p[1], lerp(1.8, zz, v), a, v > 0 ? 1 : 0);
          } else place(rods[j], mounts[j][0], mounts[j][1], zz, roll, 1);
          // the knock on contact, then the fuse runs up the rod and the tip lights
          const kn = phase(t, lk, lk + 0.8);
          if (kn > 0 && kn < 1) add(c, () => { ring(c, mounts[j][0], mounts[j][1] + 22 * zz, (8 + 70 * kn) * zz + 4, rgba(goldH, 0.8 * (1 - kn)), 3); });
          if (done) {
            const base = rob.off([j ? 23 : -23, -168]), tip = rob.off([j ? 23 : -23, -207]);
            fuse(c, base, tip, phase(t, lk + 0.5, lk + 1.7), rise(t, lk + 1.6, lk + 2.0) * show, t);
          }
        }
      } else for (const g of rods) place(g, 0, 0, 0.01, 0, 0);

      // a few soft fireworks, one at a time
      if (shot === 5 || shot === 6) for (const [bt, bx, by, j, br] of BURSTS) {
        const v = phase(t, bt, bt + 2.2), rise0 = phase(t, bt - 0.6, bt);
        const cx = bx * X, cy = by * Y;
        if (rise0 > 0 && rise0 < 1) add(c, () => { const p = [cx, lerp(Y, cy, ease(rise0))]; disc(c, p[0], p[1], 2.5, rgba(goldH, 0.9)); line(c, [p, [p[0], p[1] + 40]], rgba(goldH, 0.4), 2); });
        firework(c, cx, cy, (wide ? 1 : 0.8) * br, v, TEAM[j].g, j * 30 + 450, 1);
      }
      // the old man in the pine against the moon
      if (shot === 6) {
        b.save();
        b.fillStyle = fade(b, 0, -Y * 1.3, 0, Y * 1.3, '#04050e', '#101a3a', '#2a2040'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
        const mp = [X * 0.12, -Y * 0.18], mr = Y * 0.42;
        add(b, () => glow(b, mp[0], mp[1], mr * 3, '#ffe0b0', 0.4));
        disc(b, mp[0], mp[1], mr, fade(b, mp[0] - mr, mp[1] - mr, mp[0] + mr, mp[1] + mr, '#fffaf0', '#f4e4c4', '#c8a880'));
        for (let i = 0; i < 6; i++) { b.save(); b.globalAlpha *= 0.12; disc(b, mp[0] + (noise(i + 440) - 0.5) * mr, mp[1] + (noise(i + 441) - 0.5) * mr, mr * (0.1 + 0.15 * noise(i + 442)), '#a08060'); b.restore(); }
        motes(b, X, Y, t, 160, white, 0.4, 450, 0.05, 0.6);
        const ps = Y / 520;
        pine(b, X * 0.42 + mr * 0.6, Y * 1.1, ps * 1.35, t);
        // a long branch out across the moon, and the old man sitting on it
        const by = mp[1] + mr * 0.42, bx0 = X * 0.42 + mr * 0.6 - 10 * ps, bx1 = mp[0] - mr * 0.9;
        limb(b, [bx0, by + 60 * ps], [bx1, by], 30 * ps, 12 * ps, ['#3a2418', '#1a0e08', '#060302']);
        blob(b, [[bx1 - 90 * ps, by + 6], [bx1 - 40 * ps, by - 26 * ps], [bx1 + 30 * ps, by - 20 * ps], [bx1 + 60 * ps, by + 6], [bx1, by + 20 * ps]], ['#1e3a24', '#0e1e12', '#040a06']);
        const gone = rise(t, 39.0, 39.6), shakeH = sin((t - 37.0) * 7) * gate(t, 37.0, 37.3, 38.2, 38.5), laugh = gate(t, 38.4, 38.6, 38.9, 39.1) * (t - 38.4);
        const ex = mp[0] + mr * 0.1, ey = by + 8 * ps;
        elder(b, ex, ey, ps * 1.3, shakeH, laugh, 1 - gone);
        if (gone > 0) for (let i = 0; i < 50; i++) { const an = noise(i + 450) * tau + t * 4, d = 30 + 260 * gone * noise(i + 451); b.save(); b.globalAlpha *= 1 - gone; b.translate(ex + cos(an) * d, ey - 120 * ps + sin(an) * d * 0.6); b.rotate(an); b.fillStyle = '#2a4a2a'; b.fillRect(-7, -2.5, 14, 5); b.restore(); }
        b.restore();
      }
      motes(c, X, Y, t, 90, '#ffc070', 0.35, 460, -0.35, 0.8);

      // the key: its marks, the ghost of a sixth blade behind its five, and the name
      const keyA = rise(t, 40.2, 41.0) * show;
      place(key, ...keyAt, kz, 0, keyA);
      if (keyA > 0) {
        const h = hubAt(...keyAt, kz), gh = gate(t, 41.6, 42.4, 43.0, 43.8);
        if (gh > 0) { b.save(); b.translate(h[0], h[1]); b.rotate(tau / 10 + (t - 41.6) * 0.4); b.globalAlpha *= gh * show * 0.8; const kk = 60 * kz / BLADE_R; poly(b, BLADE.map(p => [p[0] * kk * 1.15, p[1] * kk * 1.15]), rgba('#c8ccd8', 0.5), rgba(white, 0.8), 1.5); b.restore(); }
        keyLight(c, keyAt, kz, t, TEAM.map((_, j) => gate(t, 40.8 + j * 0.15, 41.0 + j * 0.15, 42.8, 44) * 1.4), show);
      }
      const call = gate(t, 41.2, 41.5, 42.8, 43.4);
      if (call > 0) { c.save(); c.globalAlpha *= call; label(c, X > 650 ? min(X * 0.5, 420) : 0, X > 650 ? -Y * 0.55 : -Y * 0.62, 'NINNINGER!', wide ? 56 : 44, goldH); c.restore(); }
      dips(c, X, Y, t, [6, 12, 19, 25, 31, 40]);
      dips(c, X, Y, t, [36], '#04050e');
      bladeWipe(c, X, Y, 1 - rise(t, 0, 0.7), t);
    })).finished;
    SUN = unit([0.6, 0.6, -0.5]);
  }

  const flight = { duration: 42000, wake: false, trail, land };
  themes.ninninger = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
