// Kyoryuger (2013) — Amber and Ice. Premise only (checked against the first episode): the Deboth Army, the monsters
// who froze the dinosaurs out of the world, thaws out of its prison in the Antarctic ice and sends its grey Zorima
// soldiers out. On a southern island a young man who calls himself King drives them off; a bird-like guardian, Torin,
// gives him a gun of stone and calls up the T-rex Gabutyra, and after a month of fighting it on the beach he wins its
// respect. The team changes by loading a Zyudenchi, a beast battery charged with brave, into the Gaburevolver ("Brave
// In!"), spinning its cylinder and dancing a samba step before they fire; the partners eat the same batteries. The first
// episode's monster, Debo Hyogakki, is the ice that ended the dinosaurs.
// Axel picked every main image and all 27 act options: amber against ice (A) is the colour story, warm gold melting
// the Deboth's blue-white frost in every act; a Zyudenchi meter (B) fills with brave from the first act to the lock; a
// samba beat (C, 100 bpm) times the cuts and the steps; the southern island (D) is the first act's home; the bite (E)
// comes back as Gabutyra's jaw, the key's teeth and the wipes between acts. Act 2 is set pieces, not a chase. Normal
// key size. The extra rangers are only hinted, with no colour or identity: blank slots in the battery rack, roars from
// past the horizon, a grey watcher on a ridge, unseen roars at the end.
// Kept apart from Zyuranger (no eggs, fossils or lava) and Abaranger (no meteor, no seam between worlds, no heartbeat
// pulse): the dinosaurs here are ended by ice, the world is ice and amber, and the rhythm is a dance. The Gaburevolver's
// cylinder spin stays small (Zenkaiger's revolver comes later).
(function (root) {
  'use strict';

  const { themes, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, mix, polar, line, poly, disc, fade, glow, theatre, ring, label, ease, frac,
    rgba, light, deep, curve, puffs, ribbon, cloud, space } = root.SentaiKeyTurnKit.canvas;
  const { aim, face, seg, vfade, paint, depthKey, farPoint, clipNear, area } = space;
  const { sin, cos, PI, min, max, floor, hypot, abs, pow, atan2 } = Math;
  const white = '#ffffff', black = '#000000';
  const amber = '#E0A823', amberH = '#ffe08a', amberD = '#8a5410', ember = '#ff9a2a';
  const ice = '#a9dcf5', iceH = '#f2fbff', iceD = '#2c5f8c', frost = '#d8f2ff', vio = '#8a5cff', vioD = '#2a1060';
  const gold = '#e6b34a';
  // The five on the key's marks, left to right: black, blue, red in the middle, green, pink.
  const TEAM = [
    { c: '#2b2b33', g: '#b8b8c8', civ: '#3c3c46', name: 'black' },
    { c: '#2f6fe0', g: '#6aa8ff', civ: '#335a9a', name: 'blue' },
    { c: '#e3342c', g: '#ff6a4a', civ: '#b8322a', name: 'red' },
    { c: '#2fae4a', g: '#6ae08a', civ: '#3a7a44', name: 'green' },
    { c: '#ef5fa0', g: '#ff9cc8', civ: '#c25a86', name: 'pink' }
  ];
  const RED = 2;
  const KIND = ['para', 'stego', 'rex', 'raptor', 'tri'];     // each one's partner
  const BEAT = 0.6;                                           // the samba: 100 beats a minute
  const beatU = t => frac(t / BEAT);
  const markAt = (x, y, z, i) => [x + z * (i - 2) * 22, y + z * 82];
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
        if (!told) { told = true; root.console?.warn?.('Kyoryuger: skipped a frame in ' + name, e); }
      }
      for (let i = 0; i < 64; i++) { b.restore(); c.restore(); }
    };
  }
  // Projected points with the clipped ones dropped (null when too few survive), so a clipped outline never reaches a
  // draw call short of points.
  const projAll = (P, pts, need = 2) => { const out = []; for (const p of pts) { const q = P.proj(p); if (q) out.push([q[0], q[1]]); } return out.length >= need ? out : null; };
  const sz = (P, q, H, art) => P.f * H / q[2] / art;   // scale for a figure H world units tall, art units tall at 1

  // ---- 3D faces: ice shards, cliffs, pillars and tables. ----
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cen3 = ps => { let x = 0, y = 0, z = 0; for (const p of ps) { x += p[0]; y += p[1]; z += p[2]; } return [x / ps.length, y / ps.length, z / ps.length]; };
  const tone = (col, k) => k > 1 ? light(col, min(0.85, k - 1)) : deep(col, clamp((1 - k) * 0.85, 0, 0.95));
  let SUN = unit([0.6, 0.5, -0.6]);
  // f: { p, col, ctr, a, em, emc }. o: { k, fog: [colour, near, far], rim, glass }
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
      poly(c, q, A > 200 ? vfade(c, q, c1, c2, c3) : c2, k > 0.85 && A > 90 ? rgba(o.rim || white, o.glass ? 0.55 : 0.22) : null, o.glass ? 1.5 : 1.1);
      if (a < 1) c.restore();
      if (f.em > 0) { const m = P.proj(cen); if (m) add(c, () => glow(c, m[0], m[1], min(600, P.f * 80 / m[2]), f.emc || f.col, f.em)); }
    }
  }
  // An ice shard standing at (x, z): a five-sided column of radius r that narrows to a point h up, leaning a little.
  function shardFaces(x, z, r, h, seed, col = ice, o = {}) {
    const n = 5, out = [], lean = (noise(seed) - 0.5) * 0.5, la = noise(seed + 1) * tau, rot = noise(seed + 2) * tau, y0 = o.y0 || 0;
    const tip = [x + lean * h * cos(la), y0 + h, z + lean * h * sin(la)];
    const base = [], mid = [];
    for (let i = 0; i < n; i++) {
      const an = rot + i * tau / n, rr = r * (0.75 + 0.4 * noise(seed + 3 + i));
      base.push([x + rr * cos(an), y0, z + rr * sin(an)]);
      mid.push([lerp(x + rr * cos(an), tip[0], 0.68), y0 + h * 0.68, lerp(z + rr * sin(an), tip[2], 0.68)]);
    }
    const ctr = [x, y0 + h * 0.4, z];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      out.push({ p: [base[i], base[j], mid[j], mid[i]], col, ctr, a: o.a });
      out.push({ p: [mid[i], mid[j], tip], col: light(col, 0.12), ctr, a: o.a });
    }
    return out;
  }
  // A box [x0, x1, y0, y1, z0, z1].
  function boxFaces(bx, col, o = {}, out = []) {
    const V = i => [i & 1 ? bx[1] : bx[0], i & 4 ? bx[3] : bx[2], i & 2 ? bx[5] : bx[4]];
    const ctr = [(bx[0] + bx[1]) / 2, (bx[2] + bx[3]) / 2, (bx[4] + bx[5]) / 2];
    for (const fc of [[0, 1, 5, 4], [3, 2, 6, 7], [2, 0, 4, 6], [1, 3, 7, 5], [4, 5, 7, 6], [0, 2, 3, 1]]) out.push({ p: fc.map(V), col: fc[0] === 4 && o.top ? o.top : col, ctr, a: o.a });
    return out;
  }
  // Push a list of faces as one depth-sorted item.
  const faceItem = (items, c, P, faces, o) => { if (!faces.length) return; const ce = cen3(faces.map(f => cen3(f.p))); items.push({ d: depthKey(P, ce), draw: () => drawFaces(c, P, faces, o) }); };

  // ---- Skies, ground, sea and air. ----
  const SKIES = {   // top, middle, horizon
    jungle: ['#3f6f8e', '#e8a46a', '#ffd9a0'],
    frozen: ['#0e2440', '#5f8fb8', '#e4f4ff'],
    polar: ['#030916', '#10284e', '#5a86b0'],
    sunset: ['#3a2466', '#d0507a', '#ffb86a'],
    dusk: ['#141634', '#5a3a6e', '#e88a6a'],
    night: ['#02050e', '#0b1834', '#28466e'],
    dawn: ['#283e78', '#e69ab0', '#ffe0b8'],
    amber: ['#1a0e08', '#5a2e10', '#c87a2a'],
    gold: ['#1e2c5a', '#c4703a', '#ffcc7a']
  };
  const skyMix = (A, B, u) => [0, 1, 2].map(j => tint(SKIES[A][j], SKIES[B][j], u));
  function sky(c, X, Y, P, cols, o = {}) {
    const hz = P ? P.horizon : 0;
    c.fillStyle = fade(c, 0, -Y * 1.8, 0, max(-Y * 1.2, min(Y * 1.6, hz + 30)), cols[0], cols[1], cols[2]);
    c.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    if (o.stars > 0) {
      c.save(); c.fillStyle = rgba(white, 0.8 * o.stars); c.beginPath();
      for (let i = 0; i < 240; i++) {
        const sx = (noise(i + 300) * 2 - 1) * X * 1.5 - (P ? P.yaw * 300 : 0) % (X * 3), sy = -Y * 1.4 + noise(i + 301) * (Y * 1.2 + hz), r = 0.5 + 1.6 * noise(i + 302) * (0.7 + 0.3 * sin((o.t || 0) * 2 + i));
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
      if (mp) { add(c, () => glow(c, mp[0], mp[1], 260, '#cfe4ff', 0.5)); disc(c, mp[0], mp[1], 26, fade(c, mp[0] - 20, mp[1] - 20, mp[0] + 20, mp[1] + 20, '#ffffff', '#dfe8f4', '#9aa8c0')); }
    }
    if (o.clouds > 0 && P) {
      for (let i = 0; i < 7; i++) {
        const p = farPoint(P, (P.yaw - 1.1) + i * 0.38 + 0.08 * noise(i + 40), 0.08 + 0.1 * noise(i + 41));
        if (!p) continue;
        c.save(); c.globalAlpha *= o.clouds * (0.5 + 0.4 * noise(i + 42));
        cloud(c, p[0], p[1], 0.9 + 0.8 * noise(i + 43), o.cloudTop || '#ffd2b0', o.cloudBot || '#6a3a6a', o.cloudHi || '#fff0d0', 0.3);
        c.restore();
      }
    }
  }
  // A ground fill from the horizon (far colour) down (near colour), and a mist band along the horizon.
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
  // Far ranges on the horizon at azimuths round the camera: a jagged ridge, shaded from its lit top down.
  function ridge(c, P, X, el0, el1, seed, cols, o = {}) {
    const pts = [], n = 46;
    for (let i = 0; i <= n; i++) {
      const az = P.yaw - 1.4 + i * 2.8 / n, k = floor(az * 9 + seed), u = frac(az * 9 + seed);
      const e = el0 + (el1 - el0) * lerp(noise(k * 3 + seed), noise(k * 3 + 3 + seed), u) * (o.peak ? 0.5 + 0.5 * pow(abs(sin(az * 2.3 + seed)), 3) : 1);
      const p = farPoint(P, az, e);
      if (p) pts.push(p);
    }
    if (pts.length < 3) return;
    const base = P.horizon + 4;
    pts.push([pts[pts.length - 1][0], base], [pts[0][0], base]);
    let top = 1e9; for (const p of pts) top = min(top, p[1]);
    poly(c, pts, fade(c, 0, top, 0, base, cols[0], cols[1], cols[2]), o.rim ? rgba(o.rim, 0.5) : null, 1.2);
  }
  // Falling snow, rising embers or drifting frost in screen space; v scales the speed (negative rises).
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
  // Sparks: hundreds of small warm points with short tails, spreading from (x, y) as u runs 0 to 1.
  function sparks(c, x, y, r, u, n, seed, col = amberH, a = 1, up = 0) {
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
  // A sea from the horizon to the shore at z = shore: the water, rows of swell lines and the sun's path of glints.
  function sea(c, P, X, t, cols, sunAz, glint = '#ffe0b0', shore = 300) {
    const cx = P.pos[0];
    face(c, P, [[cx - 90000, 0, shore], [cx + 90000, 0, shore], [cx + 90000, 0, 90000], [cx - 90000, 0, 90000]], flat(c, P, cols, 520));
    c.save();
    for (let r = 0; r < 18; r++) {
      const z = shore + 60 + r * r * 34, pts = [];
      for (let i = -12; i <= 12; i++) { const x = cx + i * (120 + z * 0.3), q = P.proj([x, 2 + 3 * sin(t * 1.4 + i * 0.7 + r), z + 20 * sin(i * 1.3 + r + t)]); if (q) pts.push([q[0], q[1]]); }
      if (pts.length > 1) line(c, pts, rgba(white, 0.12 * (1 - r / 18)), 1.2);
    }
    const sp = farPoint(P, sunAz, 0.01);
    if (sp) add(c, () => {
      for (let i = 0; i < 90; i++) {
        const v = noise(i + 900), y = lerp(P.horizon + 2, P.horizon + 260, v * v), w = (4 + 40 * v) * (0.4 + 0.6 * noise(i + 901)) * (0.6 + 0.4 * sin(t * 3 + i));
        const x = sp[0] + (noise(i + 902) - 0.5) * (20 + 300 * v * v);
        line(c, [[x - w, y], [x + w, y]], rgba(glint, 0.55 * (1 - v * 0.6)), 1 + 2 * v);
      }
    });
    c.restore();
  }
  // Soft dips to dark between shots (never a bright flash: Axel finds repeated flashes hard on the eyes).
  function dips(c, X, Y, t, cuts, col = '#05030a') {
    for (const ct of cuts) { const u = gate(t, ct - 0.32, ct - 0.02, ct + 0.02, ct + 0.4); if (u > 0) full(c, X, Y, rgba(col, 0.88 * u)); }
  }
  // The bite: two rows of amber teeth close from the top and bottom of the screen and open again (act changes).
  function jawWipe(c, X, Y, u, t = 0) {
    if (u <= 0.002) return;
    const e = ease(clamp(u, 0, 1)), H = Y * 1.25, n = 9, w = 2 * X * 1.25 / n;
    for (const sgn of [-1, 1]) {
      const edge = sgn * lerp(H, -8, e), back = sgn * Y * 1.8, pts = [[-X * 1.3, back]];
      for (let i = 0; i <= n; i++) {
        const x = -X * 1.25 + i * w, off = sgn < 0 ? 0 : w / 2;
        pts.push([x + off - w * 0.42, edge], [x + off, edge - sgn * (Y * 0.12 + 18)], [x + off + w * 0.42, edge]);
      }
      pts.push([X * 1.3, edge], [X * 1.3, back]);
      poly(c, pts, fade(c, 0, back, 0, edge, '#140a04', '#4a2a0c', amberD));
      c.save(); c.globalCompositeOperation = 'lighter';
      line(c, pts.slice(1, -2), rgba(amberH, 0.28 * e), 2);
      c.restore();
    }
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
  const rotAbout = (p, o, a) => { const r = rot([p[0] - o[0], p[1] - o[1]], a); return [o[0] + r[0], o[1] + r[1]]; };

  // ================================= Figures =================================
  // The partners (Zyudenryu, machine dinosaurs: panel lines, gold trim, lit eyes) and, with o.natural, the dinosaurs
  // of long ago (earth colours). Side view facing right (dir -1 faces left), feet at (x, y), a T-rex about 260 art
  // units tall at s = 1. o: { a, dir, jaw 0-1, walk (phase), frozen 0-1 (iced over), eye 0-1, natural, col, lean, crouch }
  const DINO = {
    rex: { col: '#d8322a', h: 260,
      body: [[-250, -126], [-150, -150], [-60, -192], [10, -210], [60, -206], [86, -180], [62, -140], [12, -114], [-50, -104], [-124, -116]],
      head: [[48, -222], [86, -254], [150, -258], [196, -242], [200, -224], [152, -217], [100, -212], [60, -198]],
      jaw: [[68, -212], [110, -208], [182, -216], [180, -200], [122, -190], [76, -194]], hinge: [70, -212], eye: [152, -240],
      legs: [[[-36, -132], [-8, -72], [-26, -24], [12, 0], 34]], arm: [[56, -168], [80, -150], [92, -158]], teeth: [[100, -212], [190, -220]] },
    raptor: { col: '#2fae4a', h: 190,
      body: [[-210, -118], [-120, -132], [-44, -158], [18, -170], [52, -176], [72, -160], [50, -130], [0, -112], [-50, -104], [-112, -110]],
      head: [[44, -186], [72, -206], [122, -206], [154, -196], [154, -186], [112, -180], [70, -172]],
      jaw: [[60, -178], [102, -176], [148, -184], [142, -173], [96, -166], [62, -168]], hinge: [62, -178], eye: [118, -196],
      legs: [[[-30, -126], [-6, -70], [-24, -26], [10, 0], 20]], arm: [[50, -150], [72, -132], [88, -140]], teeth: [[96, -178], [146, -184]] },
    para: { col: '#33333c', h: 240,
      body: [[-236, -108], [-136, -140], [-34, -166], [40, -170], [82, -160], [72, -120], [22, -100], [-60, -92], [-142, -100]],
      head: [[58, -172], [78, -206], [110, -222], [142, -216], [154, -200], [124, -190], [92, -170]],
      jaw: [[96, -192], [128, -190], [152, -198], [148, -188], [120, -182], [98, -184]], hinge: [98, -190], eye: [118, -208],
      legs: [[[-56, -110], [-40, -60], [-56, -20], [-36, 0], 30], [[50, -128], [62, -64], [60, -20], [74, 0], 22]], crest: true },
    stego: { col: '#2f6fe0', h: 200,
      body: [[-244, -88], [-150, -118], [-60, -160], [20, -150], [92, -110], [130, -80], [110, -60], [40, -60], [-80, -55], [-160, -70]],
      head: [[118, -92], [150, -98], [176, -82], [172, -66], [140, -62], [118, -70]],
      jaw: [[134, -72], [160, -72], [174, -68], [168, -62], [146, -60], [136, -64]], hinge: [136, -72], eye: [154, -86],
      legs: [[[-90, -66], [-84, -34], [-92, -10], [-80, 0], 30], [[60, -72], [64, -36], [60, -10], [72, 0], 28]], plates: true },
    tri: { col: '#ef5fa0', h: 200,
      body: [[-204, -80], [-122, -126], [-20, -142], [62, -126], [102, -96], [92, -60], [22, -54], [-90, -50], [-172, -60]],
      head: [[90, -112], [150, -116], [186, -92], [172, -66], [122, -60], [94, -80]],
      jaw: [[120, -78], [168, -74], [180, -70], [170, -60], [130, -58], [118, -66]], hinge: [120, -76], eye: [140, -100],
      legs: [[[-100, -62], [-94, -32], [-100, -10], [-88, 0], 32], [[50, -70], [56, -34], [52, -10], [64, 0], 30]], frill: true },
    sauro: { col: '#7a7458', h: 330,
      body: [[-270, -118], [-130, -160], [-6, -176], [80, -162], [122, -124], [60, -96], [-80, -90], [-206, -100]],
      head: [[196, -330], [226, -338], [246, -326], [232, -314], [204, -316]],
      jaw: null, eye: [224, -330],
      legs: [[[-90, -110], [-92, -50], [-96, -6], [-84, 0], 40], [[60, -120], [62, -60], [58, -6], [70, 0], 36]], neck: true }
  };
  function dino(c, x, y, s, kind, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0.002) return;
    const D = DINO[kind], fz = o.frozen || 0, nat = !!o.natural;
    const base = o.col || (nat ? ({ rex: '#7a5a3a', tri: '#8a6a4a', raptor: '#6a6a3a', sauro: '#7a7458', stego: '#6a5a4a', para: '#5a5a3a' }[kind]) : D.col);
    const ic = col => fz > 0 ? tint(col, frost, 0.78 * fz) : col;
    const C = ic(base), Cd = ic(deep(base, 0.5)), trim = ic(nat ? light(base, 0.25) : gold), dark = ic(nat ? deep(base, 0.65) : '#18181e');
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * (o.dir || 1), s);
    if (o.lean) c.rotate(o.lean);
    const w = o.walk || 0, jaw = (o.jaw || 0) * 0.55;
    // legs: the far ones darker, swinging opposite the near ones
    const legSet = (far) => {
      for (const [k, L] of D.legs.entries()) {
        const ph = w + (far ? PI : 0) + k * 1.3, sw = sin(ph) * 16, lift = max(0, cos(ph)) * 10;
        const off = far ? [14, -4] : [0, 0];
        const hip = [L[0][0] + off[0], L[0][1] + off[1]], knee = [L[1][0] + off[0] + sw * 0.5, L[1][1] + off[1] - lift * 0.4];
        const ank = [L[2][0] + off[0] + sw, L[2][1] - lift + off[1]], foot = [L[3][0] + off[0] + sw, L[3][1] - lift * 0.5 + off[1] * 0.2];
        const cols = far ? tri3(Cd, 0.15, 0.5) : tri3(C, 0.35, 0.55);
        limb(c, hip, knee, L[4], L[4] * 0.75, cols, far ? 0 : 0.25);
        limb(c, knee, ank, L[4] * 0.7, L[4] * 0.5, cols);
        limb(c, ank, foot, L[4] * 0.45, L[4] * 0.32, far ? tri3(deep(dark, 0.2), 0.1, 0.4) : tri3(dark, 0.3, 0.4));
      }
    };
    legSet(true);
    // tail tip to body, then the extras behind the head
    blob(c, D.body, [light(C, 0.32), C, deep(C, 0.55)], nat ? 0.12 : 0.28);
    if (!nat) {   // panel lines and a gold ridge along the back
      c.save(); c.globalAlpha *= 0.55; line(c, D.body.slice(1, 5).map(p => [p[0], p[1] + 14]), rgba(black, 0.5), 2); c.restore();
      line(c, D.body.slice(0, 5).map(p => [p[0], p[1] + 3]), rgba(trim, 0.85), 3);
    } else {
      c.save(); c.globalAlpha *= 0.35; for (let i = 0; i < 6; i++) { const p = D.body[2], q = D.body[1]; line(c, [[lerp(q[0], p[0], i / 6), lerp(q[1], p[1], i / 6) + 10], [lerp(q[0], p[0], i / 6) + 6, lerp(q[1], p[1], i / 6) + 40]], rgba(black, 0.4), 3); } c.restore();
    }
    if (D.plates) for (let i = 0; i < 7; i++) {
      const u = 0.12 + i * 0.12, p = curve(D.body[1], D.body[2], D.body[4], u), hgt = 46 * sin(PI * (u + 0.06)) + 12;
      poly(c, [[p[0] - 16, p[1] + 6], [p[0] - 2, p[1] - hgt], [p[0] + 14, p[1] + 6]], fade(c, p[0], p[1] - hgt, p[0], p[1], light(trim, 0.3), trim, deep(C, 0.4)), rgba(white, 0.2), 1);
    }
    if (D.neck) { limb(c, [90, -150], [150, -270], 54, 34, tri3(C, 0.3, 0.5), 0.2); limb(c, [150, -270], [206, -322], 34, 22, tri3(C, 0.3, 0.5), 0.2); }
    if (D.frill) {
      disc(c, 104, -112, 56, fade(c, 60, -170, 150, -60, light(trim, 0.3), C, deep(C, 0.5)));
      ring(c, 104, -112, 50, rgba(trim, 0.8), 4);
    }
    if (D.crest) { c.lineCap = 'round'; line(c, [[104, -214], [60, -246], [12, -262]], deep(C, 0.3), 18); line(c, [[104, -214], [60, -246], [12, -262]], rgba(trim, 0.8), 5); }
    const hingeA = D.jaw ? jaw : 0;
    if (D.jaw) { c.save(); c.translate(...D.hinge); c.rotate(hingeA); c.translate(-D.hinge[0], -D.hinge[1]); blob(c, D.jaw, [light(Cd, 0.25), Cd, deep(Cd, 0.6)], 0.15); c.restore(); }
    if (D.teeth && jaw > 0.05) {   // teeth along the jaws once they part
      const [t0, t1] = D.teeth;
      for (let i = 0; i < 7; i++) { const u = i / 6, tx = lerp(t0[0], t1[0], u), ty = lerp(t0[1], t1[1], u); poly(c, [[tx - 4, ty - 2], [tx, ty + 9], [tx + 4, ty - 2]], ic('#f4f0e2')); const b = rotAbout([tx, ty + 8], D.hinge, hingeA); poly(c, [[b[0] - 4, b[1] + 2], [b[0], b[1] - 9], [b[0] + 4, b[1] + 2]], ic('#f4f0e2')); }
    }
    blob(c, D.head, [light(C, 0.35), C, deep(C, 0.5)], 0.3);
    if (D.frill) { c.lineCap = 'round'; for (const h of [[[130, -112], [204, -150]], [[150, -108], [214, -128]]]) { line(c, h, ic('#efe6cc'), 9); line(c, h, rgba(white, 0.5), 2); } line(c, [[176, -92], [200, -104]], ic('#efe6cc'), 8); }
    if (D.arm) { limb(c, D.arm[0], D.arm[1], 14, 9, tri3(C, 0.3, 0.5)); limb(c, D.arm[1], D.arm[2], 9, 6, tri3(dark, 0.3, 0.4)); }
    legSet(false);
    if (!nat) line(c, D.head.slice(1, 4).map(p => [p[0], p[1] + 6]), rgba(trim, 0.9), 3);
    // the eye: gold and lit on the machines, dark on the old ones
    const ey = D.eye, ea = o.eye ?? 1;
    if (nat) disc(c, ey[0], ey[1], 4, '#1a1206');
    else { disc(c, ey[0], ey[1], 7, '#140c06'); add(c, () => { glow(c, ey[0], ey[1], 30 + 26 * ea, amberH, 0.55 + 0.45 * ea); disc(c, ey[0], ey[1], 4, rgba(white, 0.9)); }); }
    if (fz > 0.2) add(c, () => { for (let i = 0; i < 6; i++) { const p = D.body[i % D.body.length]; disc(c, p[0], p[1] + 8, 2.5, rgba(white, 0.7 * fz)); glow(c, p[0], p[1] + 8, 16, iceH, 0.4 * fz); } });
    c.restore();
  }

  // People, front view, feet at (x, y), about 215 art units tall at s = 1. A ranger wears the suit (o.suit 0 is plain
  // clothes in the member's colour, 1 the suit); a civilian has a shirt colour. o: { a, pose ('stand', 'dance',
  // 'punch', 'kick', 'aim', 'bicker', 'nod', 'fall', 'run'), ph (pose phase), dir (punch/kick side), unmask 0-1 (helmet
  // to face), head (tilt), t }. Returns the right hand's point.
  const SKIN = '#e8b48c', HAIR = '#2a1a12';
  function person(c, x, y, s, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0.002) return null;
    const ph = o.ph || 0, dir = o.dir || 1, pose = o.pose || 'stand';
    const suit = o.suit ?? 1, body = o.body, legC = o.leg || deep(body, 0.5);
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    // pose: hips, knees, feet, elbows and hands
    let hipX = 0, hipY = -100, lean = 0, lk = [-14, -52], rk = [14, -52], lf = [-16, 0], rf = [16, 0];
    let le = [-34, -128], lh = [-36, -96], re = [34, -128], rh = [36, -96], headTilt = o.head || 0, bob = 0;
    if (pose === 'dance') {   // samba: hips sway, a side step on the beat, arms swinging across
      const sw = sin(ph * tau), st = cos(ph * tau);
      hipX = 10 * sw; bob = 4 * abs(st); lean = 0.08 * sw;
      lf = [-18 + 14 * sw, -6 * max(0, st)]; rf = [18 + 14 * sw, -6 * max(0, -st)]; lk = [-14 + 10 * sw, -52]; rk = [14 + 10 * sw, -52];
      le = [-40, -138 + 10 * st]; lh = [-30 + 26 * sw, -170 + 16 * st]; re = [40, -138 - 10 * st]; rh = [30 + 26 * sw, -170 - 16 * st];
    } else if (pose === 'punch') {
      const u = max(0, sin(ph * tau)); lean = 0.1 * dir * u;
      if (dir > 0) { re = [46, -150]; rh = [40 + 50 * u, -152]; } else { le = [-46, -150]; lh = [-40 - 50 * u, -152]; }
      lf = [-24, 0]; rf = [24, 0]; lk = [-20, -50]; rk = [20, -50];
    } else if (pose === 'kick') {
      const u = max(0, sin(ph * tau)); lean = -0.18 * dir * u;
      if (dir > 0) { rk = [22 + 20 * u, -70 - 20 * u]; rf = [30 + 60 * u, -40 - 70 * u]; } else { lk = [-22 - 20 * u, -70 - 20 * u]; lf = [-30 - 60 * u, -40 - 70 * u]; }
      le = [-44, -150]; lh = [-60, -168]; re = [44, -150]; rh = [60, -168];
    } else if (pose === 'aim') {   // the right arm straight up with the gun
      re = [30, -196]; rh = [26, -238]; le = [-36, -138]; lh = [-26, -112];
    } else if (pose === 'bicker') {
      const u = sin(ph * tau), v = sin(ph * tau * 1.7 + 1);
      le = [-44, -136 + 8 * u]; lh = [-64 + 10 * v, -150 + 22 * u]; re = [44, -136 - 8 * v]; rh = [62 + 10 * u, -146 - 20 * v]; headTilt += 0.12 * u;
    } else if (pose === 'nod') { headTilt += 0; bob = 2 * max(0, sin(ph * tau)); }
    else if (pose === 'fall') { lean = dir * 0.5 * ph; }
    else if (pose === 'run') { const u = sin(ph * tau); lk = [-14, -56 + 12 * u]; rk = [14, -56 - 12 * u]; lf = [-14, -10 * max(0, u)]; rf = [14, -10 * max(0, -u)]; le = [-36, -134 - 10 * u]; lh = [-34, -110 - 22 * u]; re = [36, -134 + 10 * u]; rh = [34, -110 + 22 * u]; lean = 0.06; }
    c.rotate(lean);
    c.translate(0, -bob);
    const hip = [hipX, hipY];
    const legCols = tri3(legC, 0.3, 0.55), legFar = tri3(deep(legC, 0.2), 0.15, 0.5);
    limb(c, [hip[0] - 12, hip[1]], lk, 20, 16, legFar); limb(c, lk, lf, 16, 13, legFar);
    limb(c, [hip[0] + 12, hip[1]], rk, 20, 16, legCols, 0.2); limb(c, rk, rf, 16, 13, legCols);
    const boot = o.boot || (suit > 0.5 ? '#f4f2ea' : '#3a2a20');
    for (const f of [lf, rf]) poly(c, [[f[0] - 9, f[1] - 8], [f[0] + 10, f[1] - 8], [f[0] + 12, f[1] + 2], [f[0] - 10, f[1] + 2]], fade(c, f[0], f[1] - 8, f[0], f[1] + 2, light(boot, 0.3), boot, deep(boot, 0.5)));
    // torso
    const tor = [[hip[0] - 26, -168], [hip[0] + 26, -168], [hip[0] + 21, -100], [hip[0] - 21, -100]];
    poly(c, tor, fade(c, hip[0] - 26, -168, hip[0] + 26, -100, light(body, 0.35), body, deep(body, 0.55)));
    if (o.ranger) {   // black side panels, a white collar line and the gold jaw crest on the chest
      c.save(); c.globalAlpha *= suit;
      poly(c, [[hip[0] - 26, -168], [hip[0] - 16, -168], [hip[0] - 13, -100], [hip[0] - 21, -100]], rgba('#121216', 0.9));
      poly(c, [[hip[0] + 26, -168], [hip[0] + 16, -168], [hip[0] + 13, -100], [hip[0] + 21, -100]], rgba('#121216', 0.9));
      line(c, [[hip[0] - 22, -164], [hip[0], -150], [hip[0] + 22, -164]], rgba(white, 0.85), 3);
      poly(c, [[hip[0] - 12, -146], [hip[0] + 12, -146], [hip[0] + 8, -132], [hip[0] + 4, -138], [hip[0], -130], [hip[0] - 4, -138], [hip[0] - 8, -132]], fade(c, 0, -146, 0, -130, amberH, gold, amberD));
      poly(c, [[hip[0] - 21, -108], [hip[0] + 21, -108], [hip[0] + 21, -100], [hip[0] - 21, -100]], '#141418');
      disc(c, hip[0], -104, 5, fade(c, hip[0] - 5, -109, hip[0] + 5, -99, amberH, gold, amberD));
      c.restore();
    } else poly(c, [[hip[0] - 21, -108], [hip[0] + 21, -108], [hip[0] + 21, -100], [hip[0] - 21, -100]], '#2a1e16');
    line(c, [tor[0], tor[3]], rgba(white, 0.25), 1.5);
    // arms
    const armC = o.arm || body;
    limb(c, [hip[0] - 26, -162], le, 15, 12, tri3(deep(armC, 0.1), 0.2, 0.55)); limb(c, le, lh, 12, 10, tri3(deep(armC, 0.1), 0.2, 0.55));
    limb(c, [hip[0] + 26, -162], re, 15, 12, tri3(armC, 0.35, 0.5), 0.2); limb(c, re, rh, 12, 10, tri3(armC, 0.35, 0.5));
    const glove = o.ranger && suit > 0.5 ? '#f4f2ea' : SKIN;
    disc(c, lh[0], lh[1], 7, glove); disc(c, rh[0], rh[1], 7, glove);
    // head
    c.save(); c.translate(hip[0] * 0.6, -190); c.rotate(headTilt);
    disc(c, 0, 26, 7, fade(c, -7, 20, 7, 32, light(SKIN, 0.2), SKIN, deep(SKIN, 0.4)));
    const um = o.ranger ? (o.unmask || 0) : 1, helm = o.ranger ? suit * (1 - um) : 0;
    if (helm < 1) {   // a face: skin, hair, eyes
      c.save(); c.globalAlpha *= 1 - helm;
      disc(c, 0, 2, 19, fade(c, -19, -17, 19, 21, light(SKIN, 0.3), SKIN, deep(SKIN, 0.4)));
      blob(c, [[-20, -2], [-16, -18], [0, -24], [16, -18], [21, -4], [12, -12], [-6, -14]], tri3(o.hair || HAIR, 0.25, 0.5));
      disc(c, -7, 2, 2.2, '#20140c'); disc(c, 7, 2, 2.2, '#20140c');
      if (o.grin) { c.lineCap = 'round'; line(c, [[-7, 10], [0, 14], [7, 10]], '#7a2a1a', 2); }
      c.restore();
    }
    if (helm > 0) {   // the helmet: the member's colour, a black visor with a row of teeth along its lower edge
      c.save(); c.globalAlpha *= helm;
      disc(c, 0, 0, 21, fade(c, -21, -21, 21, 21, light(o.helm || body, 0.4), o.helm || body, deep(o.helm || body, 0.6)));
      const vis = [[-16, -6], [16, -6], [17, 6]];
      for (let i = 0; i < 6; i++) vis.push([14 - i * 6, i % 2 ? 9 : 14]);
      vis.push([-17, 6]);
      poly(c, vis, fade(c, 0, -6, 0, 14, '#3a3a48', '#0c0c10', '#000000'));
      line(c, [[-14, -4], [14, -4]], rgba(white, 0.35), 1.5);
      c.beginPath(); c.arc(0, 0, 19, -2.6, -1.4); c.strokeStyle = rgba(white, 0.5); c.lineWidth = 2; c.stroke();
      c.restore();
    }
    c.restore();
    c.restore();
    const r = rot([rh[0] * s, (rh[1] - bob) * s], lean);
    return [x + r[0], y + r[1]];
  }
  const ranger = (c, x, y, s, j, o = {}) => person(c, x, y, s, Object.assign({ ranger: true, body: tint(TEAM[j].civ, TEAM[j].c, o.suit ?? 1), leg: tint('#2a2a34', TEAM[j].c, (o.suit ?? 1) * 0.8), helm: TEAM[j].c }, o));
  const civ = (c, x, y, s, shirt, o = {}) => person(c, x, y, s, Object.assign({ body: shirt, leg: o.leg || '#2c3240', hair: o.hair }, o));

  // A Zorima: a grey foot soldier, hunched, its face a ringed mouth. o: { a, ph, lean, frozen 0-1, fall 0-1, dir }
  function zorima(c, x, y, s, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0.002) return;
    const fz = o.frozen || 0, ic = col => tint(col, frost, 0.75 * fz);
    const G = ic('#8a8a84'), Gd = ic('#3e3e3c'), str = ic('#c8c4b4');
    c.save(); c.globalAlpha *= a * (1 - (o.fall || 0) * 0.6); c.translate(x, y); c.rotate((o.lean || 0) + (o.fall || 0) * 1.3 * (o.dir || 1)); c.scale(s, s);
    const ph = o.ph || 0, w = sin(ph * tau) * 10;
    limb(c, [-12, -90], [-16 + w, -44], 18, 14, tri3(Gd, 0.2, 0.5)); limb(c, [-16 + w, -44], [-18 + w * 1.4, 0], 14, 11, tri3(Gd, 0.2, 0.5));
    limb(c, [12, -90], [16 - w, -44], 18, 14, tri3(G, 0.3, 0.5)); limb(c, [16 - w, -44], [18 - w * 1.4, 0], 14, 11, tri3(G, 0.3, 0.5));
    blob(c, [[-30, -150], [0, -160], [30, -150], [26, -104], [0, -88], [-26, -104]], tri3(G, 0.35, 0.6), 0.2);
    for (let i = 0; i < 4; i++) line(c, [[-22, -140 + i * 12], [0, -134 + i * 12], [22, -140 + i * 12]], rgba(str, 0.7), 3);
    limb(c, [-28, -146], [-44, -110 - w], 14, 11, tri3(Gd, 0.2, 0.5)); limb(c, [-44, -110 - w], [-40, -76 - w], 11, 9, tri3(Gd, 0.2, 0.5));
    limb(c, [28, -146], [44, -110 + w], 14, 11, tri3(G, 0.3, 0.5)); limb(c, [44, -110 + w], [40, -76 + w], 11, 9, tri3(G, 0.3, 0.5));
    c.translate(0, -172);
    blob(c, [[-24, -2], [-20, -24], [0, -32], [20, -24], [24, -2], [12, 16], [-12, 16]], tri3(G, 0.4, 0.6), 0.25);
    disc(c, 0, -4, 12, '#14120e'); ring(c, 0, -4, 12, rgba(str, 0.9), 3); ring(c, 0, -4, 6, rgba(str, 0.5), 2);
    if (fz > 0.3) add(c, () => glow(c, 0, 40, 60, iceH, 0.25 * fz));
    c.restore();
  }

  // Torin: a tall bird-like guardian in a robe, a feathered crest, wings for arms, side-on facing right.
  // o: { a, offer 0-1 (wings forward, holding something out), spread 0-1 }
  function torin(c, x, y, s, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0.002) return null;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    const off = o.offer || 0, sp = o.spread || 0;
    // the far wing
    c.save(); c.translate(-6, -190); c.rotate(-0.4 - sp * 0.9 + off * 0.5);
    for (let i = 0; i < 7; i++) blob(c, [[0, 0], [-14 + i * 2, 40 + i * 14], [6 + i * 4, 60 + i * 16], [12, 10]], tri3('#c8b48a', 0.2, 0.5));
    c.restore();
    blob(c, [[-30, -200], [24, -206], [40, -100], [46, 0], [-46, 0], [-36, -100]], ['#fff8ea', '#e8dcc0', '#8a7a5a'], 0.3);
    line(c, [[-40, -8], [40, -8]], rgba(gold, 0.9), 5);
    line(c, [[0, -200], [4, -10]], rgba(gold, 0.7), 3);
    // the near wing, forward when offering
    c.save(); c.translate(18, -186); c.rotate(-0.2 - sp * 1.1 - off * 0.95);
    for (let i = 0; i < 8; i++) blob(c, [[0, 0], [-10 + i * 3, 44 + i * 13], [10 + i * 5, 62 + i * 15], [14, 8]], [light('#f4ead4', 0.3), '#e4d2a8', '#9a7a4a'], 0.2);
    c.restore();
    // head: a beak, a dark eye, a crest of orange feathers
    c.save(); c.translate(6, -224);
    for (let i = 0; i < 5; i++) blob(c, [[-6, -10], [-30 - i * 6, -40 - i * 8], [-18 - i * 4, -30 - i * 4], [-2, -16]], tri3(i % 2 ? '#ff8a3a' : '#e85a2a', 0.3, 0.4));
    blob(c, [[-18, 0], [-14, -20], [6, -26], [22, -16], [20, 6], [0, 14]], ['#ffffff', '#efe6d4', '#9a8a6a'], 0.3);
    poly(c, [[18, -12], [44, -4], [18, 2]], fade(c, 18, -12, 44, 2, '#ffd27a', '#e8a030', '#8a5010'));
    disc(c, 8, -10, 3.5, '#1a1008'); disc(c, 9, -11, 1.2, white);
    c.restore();
    c.restore();
    return [x + s * (40 + 70 * off), y - s * (150 + 20 * off)];
  }

  // Debo Hyogakki: the ice that ended the dinosaurs, a hulking frost giant with organ pipes of ice on its shoulders.
  // Front view, feet at (x, y), about 400 art units tall. o: { a, breath 0-1 (frost from its mouth toward bx, by),
  // crack 0-1, shatter 0-1 (it breaks into shards that turn to warm sparks), t, eye }
  function hyogakki(c, x, y, s, o = {}) {
    const a = o.a ?? 1, sh = o.shatter || 0, t = o.t || 0;
    if (a <= 0 || s <= 0.002) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    const C = '#9fd0ee', Cd = '#2a5a86';
    const part = (pts, col, k) => {   // each chunk drifts apart and spins as it shatters
      if (sh > 0) {
        const cx = pts.reduce((m, p) => m + p[0], 0) / pts.length, cy = pts.reduce((m, p) => m + p[1], 0) / pts.length;
        const an = noise(k + 700) * tau, d = 400 * ease(sh) * (0.5 + noise(k + 701));
        c.save(); c.translate(cos(an) * d, sin(an) * d * 0.6 + sh * sh * 300); c.translate(cx, cy); c.rotate((noise(k + 702) - 0.5) * 4 * sh); c.translate(-cx, -cy);
        c.globalAlpha *= 1 - rise(sh, 0.35, 0.8);
      }
      poly(c, pts, fade(c, pts[0][0], pts[0][1], pts[2][0], pts[2][1], light(col, 0.5), col, deep(col, 0.55)), rgba(iceH, 0.5), 1.4);
      if (sh > 0) c.restore();
    };
    let k = 0;
    // legs, torso of facets, arms with claws
    part([[-80, -170], [-20, -170], [-30, 0], [-100, 0]], Cd, k++); part([[20, -170], [80, -170], [100, 0], [30, 0]], C, k++);
    part([[-120, -340], [0, -380], [120, -340], [90, -160], [-90, -160]], C, k++);
    part([[-60, -330], [0, -360], [0, -250], [-70, -230]], light(C, 0.2), k++);
    part([[0, -360], [60, -330], [70, -230], [0, -250]], deep(C, 0.15), k++);
    part([[-70, -230], [0, -250], [70, -230], [50, -170], [-50, -170]], deep(C, 0.3), k++);
    part([[-120, -340], [-170, -260], [-150, -150], [-120, -170], [-130, -260]], Cd, k++);
    part([[120, -340], [170, -260], [150, -150], [120, -170], [130, -260]], C, k++);
    for (const sx of [-1, 1]) for (let j = 0; j < 3; j++) part([[sx * (150 + j * 6), -150], [sx * (176 + j * 8), -110 + j * 4], [sx * (156 + j * 4), -130]], iceH, k++);
    // organ pipes on the shoulders
    for (const sx of [-1, 1]) for (let j = 0; j < 4; j++) { const px = sx * (70 + j * 18), ph = 70 + j * 22; part([[px - 7, -350], [px + 7, -350], [px + 7, -350 - ph], [px - 7, -350 - ph]], j % 2 ? iceH : C, k++); }
    // head and crown
    part([[-40, -380], [0, -420], [40, -380], [30, -350], [-30, -350]], light(C, 0.15), k++);
    for (let j = 0; j < 5; j++) part([[-36 + j * 18, -400], [-28 + j * 18, -450 - (j % 2) * 20], [-20 + j * 18, -402]], iceH, k++);
    if (sh < 0.3) add(c, () => { const e = o.eye ?? 1; for (const sx of [-1, 1]) { glow(c, sx * 14, -384, 30, vio, 0.9 * e * (1 - sh * 3)); disc(c, sx * 14, -384, 4, rgba(white, 0.9 * e * (1 - sh * 3))); } });
    if (o.crack > 0 && sh <= 0) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const pts = [[0, -300 + i * 20]]; for (let j = 1; j < 6; j++) pts.push([pts[j - 1][0] + (noise(i * 9 + j) - 0.5) * 60, pts[j - 1][1] + (noise(i * 9 + j + 4) - 0.3) * 40]); line(c, pts.slice(0, 1 + floor(5 * o.crack)), rgba(amberH, 0.8 * o.crack), 3); } c.restore(); }
    c.restore();
  }
  // Its frost breath: a cone of icy mist and hundreds of crystals from (x, y) toward (bx, by).
  function breath(c, x, y, bx, by, u, t, seed = 0, a = 1) {
    if (u <= 0 || a <= 0) return;
    const L = hypot(bx - x, by - y), an = atan2(by - y, bx - x);
    c.save(); c.translate(x, y); c.rotate(an);
    const reach = L * min(1, u * 1.6);
    poly(c, [[0, -10], [reach, -reach * 0.28], [reach, reach * 0.28], [0, 10]], fade(c, 0, 0, reach, 0, rgba(iceH, 0.75 * a), rgba(frost, 0.35 * a), rgba(frost, 0)));
    add(c, () => { for (let i = 0; i < 160; i++) { const d = frac(noise(i + seed) + t * (0.6 + noise(i + seed + 1) * 0.6)) * reach, w = d * 0.28 * (noise(i + seed + 2) * 2 - 1); disc(c, d, w, 1 + 2.5 * noise(i + seed + 3), rgba(white, 0.6 * a * (1 - d / (reach + 1)))); } });
    c.restore();
  }

  // The Gaburevolver, side view facing right: a black grip, a red body trimmed in gold, a T-rex jaw at the muzzle and a
  // small cylinder. o: { a, stone 0-1 (petrified grey with cracks), open 0-1 (jaw), spin (cylinder angle), glow }
  function revolver(c, x, y, s, ang, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0.002) return;
    const st = o.stone || 0, ic = col => tint(col, '#8a8478', 0.85 * st);
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(ang); c.scale(s, s);
    // the grip, angled back, with a gold pommel; the trigger guard
    poly(c, [[-82, 4], [-48, 6], [-58, 70], [-92, 64]], fade(c, -92, 6, -48, 70, ic('#5a5a66'), ic('#22222a'), ic('#08080c')), rgba(white, 0.25), 1.2);
    for (let i = 0; i < 4; i++) line(c, [[-84 + i * 2, 18 + i * 12], [-56 + i * 2, 20 + i * 12]], rgba(black, 0.5), 2);
    poly(c, [[-92, 64], [-58, 70], [-60, 80], [-96, 74]], fade(c, -96, 64, -58, 80, ic(amberH), ic(gold), ic(amberD)));
    c.beginPath(); c.arc(-36, 16, 14, 0.2, PI - 0.2); c.strokeStyle = ic('#1a1a20'); c.lineWidth = 5; c.stroke();
    line(c, [[-38, 8], [-34, 22]], ic(gold), 3);
    poly(c, [[-96, -30], [20, -38], [36, -26], [36, 8], [20, 12], [-90, 12], [-100, -6]], fade(c, -40, -38, -40, 12, ic('#ff6a5a'), ic('#d8322a'), ic('#6a1410')), rgba(white, 0.35), 1.2);
    poly(c, [[-96, -6], [30, -6], [30, 0], [-96, 0]], rgba(ic('#121216'), 0.85));
    line(c, [[-84, -24], [20, -32]], rgba(ic(gold), 0.9), 4);
    // the cylinder: six chambers round a hub
    c.save(); c.translate(-36, -8); c.rotate(o.spin || 0);
    disc(c, 0, 0, 18, fade(c, -18, -18, 18, 18, ic('#ffe8a0'), ic(gold), ic(amberD)));
    for (let i = 0; i < 6; i++) { const p = polar(0, 0, i * tau / 6, 11); disc(c, p[0], p[1], 3.6, ic('#2a1a0a')); }
    disc(c, 0, 0, 4, ic('#fff2c8'));
    c.restore();
    // the jaw: upper fixed, lower opening
    const jw = (o.open || 0) * 0.5;
    blob(c, [[20, -40], [70, -44], [104, -30], [100, -18], [40, -14]], tri3(ic('#d8322a'), 0.4, 0.5), 0.3);
    for (let i = 0; i < 5; i++) poly(c, [[48 + i * 11, -18], [52 + i * 11, -8], [56 + i * 11, -18]], ic('#f4f0e2'));
    c.save(); c.translate(30, -10); c.rotate(jw);
    blob(c, [[-10, -4], [62, -8], [80, 0], [60, 10], [0, 12]], tri3(ic('#a8221c'), 0.3, 0.5), 0.2);
    for (let i = 0; i < 5; i++) poly(c, [[18 + i * 11, -4], [22 + i * 11, -14], [26 + i * 11, -4]], ic('#f4f0e2'));
    c.restore();
    disc(c, 78, -32, 4, ic('#1a1008'));
    if (st > 0) { c.save(); c.globalAlpha *= st; for (let i = 0; i < 7; i++) { const p0 = [-80 + i * 24, -36 + 10 * noise(i + 60)]; line(c, [p0, [p0[0] + 10, p0[1] + 20], [p0[0] + 4, p0[1] + 40]], rgba('#3a3630', 0.8), 1.5); } c.restore(); }
    if (o.glow > 0) add(c, () => glow(c, 0, -10, 140, amberH, o.glow));
    c.restore();
  }

  // A Zyudenchi: a capsule battery with silver ends, a window in its member's colour and a fill of brave. o: { a, col
  // (null for a blank one), charge 0-1, lit }
  function battery(c, x, y, s, ang, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0.002) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(ang); c.scale(s, s);
    const col = o.col, ch = o.charge ?? 1;
    const caps = (sx) => blob(c, [[sx * 26, -13], [sx * 38, -11], [sx * 41, 0], [sx * 38, 11], [sx * 26, 13]], ['#ffffff', '#b8c0c8', '#4a5058'], 0.3);
    caps(-1); caps(1);
    poly(c, [[-27, -13], [27, -13], [27, 13], [-27, 13]], fade(c, 0, -13, 0, 13, '#3a3a40', '#1a1a1e', '#08080a'));
    if (col) {
      poly(c, [[-24, -10], [-24 + 48 * ch, -10], [-24 + 48 * ch, 10], [-24, 10]], fade(c, 0, -10, 0, 10, light(col, 0.4), col, deep(col, 0.5)));
      poly(c, [[-8, -10], [8, -10], [4, 10], [-4, 10]], fade(c, 0, -10, 0, 10, amberH, gold, amberD));
      if (o.lit > 0) add(c, () => glow(c, 0, 0, 60, light(col, 0.3), o.lit));
    } else { poly(c, [[-24, -10], [24, -10], [24, 10], [-24, 10]], rgba(white, 0.12)); line(c, [[-24, -10], [24, -10], [24, 10], [-24, 10], [-24, -10]], rgba(white, 0.35), 1); }
    line(c, [[-26, -9], [26, -9]], rgba(white, 0.35), 1.5);
    c.restore();
  }

  // Kaos's eye, opening in the ice: an almond of violet light with a slit pupil.
  function kaosEye(c, x, y, r, open, t, a = 1) {
    if (open <= 0 || a <= 0) return;
    const h = r * 0.42 * open;
    c.save(); c.globalAlpha *= a;
    add(c, () => glow(c, x, y, r * 2.2, vio, 0.45 * open));
    c.beginPath(); c.moveTo(x - r, y); c.quadraticCurveTo(x, y - h * 2, x + r, y); c.quadraticCurveTo(x, y + h * 2, x - r, y); c.closePath();
    c.fillStyle = fade(c, x, y - h, x, y + h, '#f0e4ff', '#b49cff', '#4a2a9a'); c.fill();
    c.save(); c.clip();
    disc(c, x + 6 * sin(t * 0.7), y, r * 0.5, fade(c, x - r * 0.5, y - r * 0.5, x + r * 0.5, y + r * 0.5, '#e0d0ff', vio, vioD));
    poly(c, [[x + 6 * sin(t * 0.7) - r * 0.06, y - r * 0.45], [x + 6 * sin(t * 0.7) + r * 0.06, y - r * 0.45], [x + 6 * sin(t * 0.7) + r * 0.02, y + r * 0.45], [x + 6 * sin(t * 0.7) - r * 0.02, y + r * 0.45]], '#0a0418');
    c.restore();
    c.strokeStyle = rgba('#1a0a3a', 0.9); c.lineWidth = 3; c.stroke();
    c.restore();
  }

  // The brave meter: a Zyudenchi on its side in the corner that fills with gold from act to act; it pulses with the beat.
  function meter(c, x, y, sc, v, a, t) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(sc, sc);
    const pulse = pow(1 - beatU(t), 3);
    add(c, () => glow(c, 0, 0, 130 + 30 * pulse, amber, 0.25 + 0.2 * pulse));
    battery(c, 0, 0, 2.4, 0, { col: amber, charge: clamp(v, 0, 1) });
    add(c, () => { const ex = -24 * 2.4 + 48 * 2.4 * clamp(v, 0, 1); glow(c, ex, 0, 40, amberH, 0.6 + 0.3 * pulse); });
    c.font = '900 22px monospace'; c.textAlign = 'center'; c.fillStyle = rgba(amberH, 0.95); c.fillText('BRAVE', 0, 62);
    c.restore();
  }
  // The key in its corner: an amber glow and the five marks lighting.
  function keyLight(c, kp, kz, t, lit, a = 1) {
    if (a <= 0) return;
    add(c, () => {
      glow(c, kp[0], kp[1] + 10 * kz, 160 * kz * (1 + 0.08 * sin(t * 2)), amber, 0.3 * a);
      for (let j = 0; j < 5; j++) if (lit[j] > 0) { const mp = markAt(...kp, kz, j); glow(c, ...mp, 30 + 20 * lit[j], TEAM[j].g, min(1, lit[j]) * a); disc(c, ...mp, 3.5, rgba(white, min(1, lit[j]) * a)); }
    });
  }
  // The key's bite: rows of gold teeth close over and under the key's jaw and part again (u 0 open, 1 shut).
  function keyBite(c, kp, kz, u, a = 1) {
    if (u <= 0 || a <= 0) return;
    const cx = kp[0], cy = kp[1] - 4 * kz, R = 150 * kz, gap = lerp(110, 4, ease(u)) * kz;
    c.save(); c.globalAlpha *= a;
    for (const sg of [-1, 1]) for (let i = 0; i < 9; i++) {
      const an = -PI / 2 * sg + (i - 4) * 0.2, bx = cx + R * cos(an) * 0.9, by = cy + sg * (gap + 40 * kz) + R * 0.12 * (i - 4) * (i - 4) * 0.08 * sg;
      poly(c, [[bx - 9 * kz, by], [bx, by - sg * 26 * kz], [bx + 9 * kz, by]], fade(c, bx, by, bx, by - sg * 26 * kz, amberD, gold, amberH), rgba(white, 0.5), 1);
    }
    add(c, () => glow(c, cx, cy, 120 * kz + 40, amberH, 0.5 * u));
    c.restore();
  }
  // Roars: rings of pressure going out from (x, y) in a colour (null for a colourless one).
  function roar(c, x, y, u, col, a = 1, size = 1, squash = 0.45) {
    if (u <= 0 || u >= 1 || a <= 0) return;
    add(c, () => {
      for (let j = 0; j < 4; j++) {
        const v = u * 1.3 - j * 0.12;
        if (v <= 0 || v >= 1) continue;
        c.save(); c.translate(x, y); c.scale(1, squash);
        ring(c, 0, 0, (30 + 600 * v) * size, rgba(col || '#c8ccd4', a * (1 - v) * (col ? 0.7 : 0.35)), (6 - 4 * v) * size + 1);
        c.restore();
      }
    });
  }
  // The boot trim: the robot's part 34, two gold strips per side, cropped from the render.
  function bootPiece({ vector }, side) {
    const g = vector(root.SentaiRobot.render([34], { cradle: false }), -41, -27, 82, 54);
    const svg = g.firstElementChild;
    if (svg) { svg.setAttribute('viewBox', side < 0 ? '117 482 82 54' : '201 482 82 54'); svg.setAttribute('overflow', 'hidden'); }
    return g;
  }
  // a warm shimmer round each boot piece, with a short tail
  function bootGlow(c, p, z, t, a = 1, tail = null, col = amber) {
    if (a <= 0) return;
    add(c, () => {
      glow(c, p[0], p[1], 90 * z, col, 0.5 * a);
      if (tail && tail.length > 1) { ribbon(c, tail, 10 * z, col, 0.6 * a); for (let q = 0; q < 10; q++) { const tp = tail[floor(q / 10 * (tail.length - 1))]; disc(c, tp[0] + 9 * sin(t * 9 + q), tp[1] + 9 * cos(t * 7 + q), 1.5 + z, rgba(amberH, 0.8 * a)); } }
    });
  }

  // ---- Plants, palms, torches and lanterns. ----
  // A cycad or fern: a fan of shaded fronds from (x, y); fz ices it over.
  function fern(c, x, y, s, col, fz = 0, t = 0, seed = 0) {
    if (s <= 0.004) return;
    const C = tint(col, frost, 0.8 * fz);
    c.save(); c.translate(x, y); c.scale(s, s);
    limb(c, [0, 0], [0, -40], 16, 12, tri3(tint('#5a3a1e', frost, 0.7 * fz), 0.2, 0.5));
    for (let i = 0; i < 9; i++) {
      const an = -PI / 2 + (i - 4) * 0.34 + 0.04 * sin(t * 1.3 + i + seed) * (1 - fz), L = 90 + 30 * noise(i + seed);
      const tip = polar(0, -40, an, L), mid = polar(0, -40, an - 0.12, L * 0.55);
      blob(c, [[0, -40], [mid[0] - 8, mid[1]], tip, [mid[0] + 8, mid[1] + 6]], tri3(i % 2 ? C : deep(C, 0.15), 0.3, 0.55));
    }
    if (fz > 0.3) add(c, () => glow(c, 0, -60, 60, iceH, 0.2 * fz));
    c.restore();
  }
  // A palm: a curved trunk of rings and a crown of drooping fronds that sway.
  function palm(c, x, y, s, t, seed = 0, col = '#2e5a2a') {
    if (s <= 0.004) return;
    c.save(); c.translate(x, y); c.scale(s, s);
    const lean = (noise(seed) - 0.5) * 0.6, pts = [];
    for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([lean * 120 * u * u + 3 * sin(t + seed) * u, -260 * u]); }
    for (let i = 0; i < 8; i++) limb(c, pts[i], pts[i + 1], 22 - i * 1.2, 21 - i * 1.2, tri3('#6a4a2a', 0.3, 0.6));
    const top = pts[8];
    for (let i = 0; i < 9; i++) {
      const an = (i / 9) * tau + seed, dx = cos(an), sway = 0.08 * sin(t * 1.4 + i + seed);
      const tip = [top[0] + dx * 130, top[1] + 40 + 30 * abs(sin(an)) + sway * 60], mid = [top[0] + dx * 70, top[1] - 26 + sway * 30];
      blob(c, [top, [mid[0], mid[1] - 10], tip, [mid[0], mid[1] + 14]], tri3(i % 2 ? col : deep(col, 0.2), 0.25, 0.6));
    }
    c.restore();
  }
  function torch(c, x, y, s, t, seed = 0) {
    if (s <= 0.004) return;
    c.save(); c.translate(x, y); c.scale(s, s);
    limb(c, [0, 0], [0, -110], 8, 7, tri3('#5a3a1e', 0.3, 0.5));
    add(c, () => {
      glow(c, 0, -124, 120, ember, 0.55 + 0.1 * sin(t * 13 + seed));
      for (let i = 0; i < 5; i++) { const fl = 18 + 10 * noise(i + seed) + 6 * sin(t * 11 + i * 2 + seed); blob(c, [[-9 + i * 3, -112], [-4 + i * 2 + 3 * sin(t * 9 + i), -112 - fl], [4 + i * 1.5, -114]], ['#fff2c0', '#ffb040', '#e04a10']); }
    });
    c.restore();
  }
  function lantern(c, x, y, r, t, seed, a = 1) {
    if (a <= 0 || r <= 0.2) return;
    add(c, () => { glow(c, x, y, r * 7, ember, 0.35 * a); glow(c, x, y, r * 2.4, amberH, 0.7 * a); });
    c.save(); c.globalAlpha *= a;
    blob(c, [[x - r, y], [x, y - r * 1.3], [x + r, y], [x, y + r * 1.2]], ['#fff2c8', amber, amberD]);
    c.restore();
  }

  // ================================= ACT 1: The Thaw (49 s) =================================
  // Long ago a wall of frost rolls across a warm valley and the dinosaurs freeze where they stand; ages later the
  // Antarctic ice cracks, shapes stir inside it and one huge eye opens, and grey soldiers march out; on a southern island
  // at sunset they come ashore and one self-styled King drives them off; a feathered guardian lays a gun of stone in his
  // hand and a T-rex rises from the sea; a month of fighting it on the beach, the sun and moon racing over, until it
  // bows its head (his father's amber pendant glints); a rack of beast batteries charges with brave beside five slots
  // that stay blank; Brave In, the cylinder spins, the five dance the change and fire their lights into the key's marks;
  // the T-rex bites a battery and the key's teeth close on the beat; roars cross the frozen sea, five near and more from
  // past the horizon; the ice monster rises and breathes frost at the key, and the key's amber melts it.
  const ACT1 = [7.2, 12.6, 18, 22.2, 27, 31.2, 37.2, 41.4, 45];
  const meter1 = t => t < 28.6 ? 0 : t < 38.2 ? 0.15 : 0.15 + 0.22 * rise(t, 38.2, 39.2) + 0.03 * rise(t, 46.5, 48.5);

  // 1. The ice that ended them (0 to 7.2 s).
  const HERD = [
    { k: 'sauro', p: [-1100, 0, 2400], H: 360, dir: 1, v: 18 }, { k: 'sauro', p: [-1700, 0, 3100], H: 360, dir: 1, v: 14 },
    { k: 'sauro', p: [1300, 0, 3400], H: 360, dir: -1, v: 12 }, { k: 'tri', p: [420, 0, 900], H: 90, dir: -1, v: 22 },
    { k: 'tri', p: [620, 0, 1150], H: 86, dir: -1, v: 20 }, { k: 'rex', p: [-300, 0, 760], H: 170, dir: 1, v: 30 },
    { k: 'raptor', p: [120, 0, 380], H: 60, dir: 1, v: 50 }, { k: 'raptor', p: [210, 0, 450], H: 58, dir: 1, v: 52 }
  ];
  const zFront = t => lerp(9000, -700, rise(t, 2.4, 6.6));
  for (const d of HERD) { d.tf = 99; for (let s = 0; s < 7.2; s += 0.02) if (zFront(s) < d.p[2]) { d.tf = s; break; } }
  const FERNS = Array.from({ length: 16 }, (_, i) => ({ p: [(i % 2 ? 1 : -1) * (120 + 520 * noise(i + 70)), 0, 30 + 900 * noise(i + 71)], s: 0.7 + 0.6 * noise(i + 72), col: noise(i + 73) > 0.5 ? '#3e6a2a' : '#5a7a2a' }));
  function scValley(b, c, t, S) {
    const { X, Y } = S, u = rise(t, 2.4, 6.6), zF = zFront(t);
    const P = aim([0, 34, -260 + 26 * t], [60 * sin(t * 0.25), 80, 2400], 0.012 * sin(t * 0.6), { f: S.f });
    sky(b, X, Y, P, skyMix('jungle', 'frozen', u), { sun: [0.45, 0.1], sunA: 1 - u * 0.75, sunC: tint('#ffcf90', '#e4f4ff', u) });
    // a smoking mountain far off, then the ranges
    const vp = farPoint(P, 0.15, 0.06);
    if (vp) for (let i = 0; i < 6; i++) { b.save(); b.globalAlpha *= 0.4 * (1 - u * 0.7); cloud(b, vp[0] + 16 * i + 8 * sin(t + i), vp[1] - 20 - i * 26 - t * 3, 0.12 + i * 0.06, tint('#d8b8a0', '#e8f4ff', u), tint('#6a5a5a', '#9ab0c8', u)); b.restore(); }
    ridge(b, P, X, 0.02, 0.1, 3, [tint('#8a7a86', '#eaf6ff', u), tint('#4a4458', '#a8c4dc', u), tint('#2a2834', '#6a8aa8', u)], { peak: true });
    haze(b, X, P, tint('#ffd8b0', '#eef8ff', u), 0.55, 90);
    // the valley floor: warm green up to the frost line, white beyond it
    const cx = P.pos[0];
    face(b, P, [[cx - 90000, 0, max(zF, P.pos[2] + 10)], [cx + 90000, 0, max(zF, P.pos[2] + 10)], [cx + 90000, 0, 90000], [cx - 90000, 0, 90000]], flat(b, P, ['#e8f6ff', '#bcd8ea', '#d8ecf8'], 500));
    if (zF > P.pos[2] + 10) face(b, P, [[cx - 90000, 0, P.pos[2] + 8], [cx + 90000, 0, P.pos[2] + 8], [cx + 90000, 0, zF], [cx - 90000, 0, zF]], flat(b, P, ['#3a5420', '#5a7a32', '#a8b07a'], 500));
    // the frost front: a low wall of glittering mist rolling toward us
    if (u > 0 && u < 1) {
      const q = face(b, P, [[cx - 8000, 0, zF], [cx + 8000, 0, zF], [cx + 8000, 220, zF], [cx - 8000, 220, zF]], qq => vfade(b, qq, rgba(white, 0.9), rgba(iceH, 0.45), rgba(iceH, 0)));
      if (q) add(b, () => { for (let i = 0; i < 160; i++) { const sp = P.proj([cx + (noise(i + 500) - 0.5) * 3000, 220 * noise(i + 501), zF - 40 + 80 * noise(i + 502)]); if (sp) disc(b, sp[0], sp[1], 1 + 2 * noise(i + 503), rgba(white, 0.8 * (0.5 + 0.5 * sin(t * 8 + i)))); } });
    }
    // the herd and the ferns, far to near; each freezes as the front passes it
    const items = [];
    for (const d of HERD) {
      const tw = min(t, d.tf), p = [d.p[0] + d.dir * d.v * tw, 0, d.p[2]], fz = rise(t, d.tf, d.tf + 0.5);
      items.push({ d: depthKey(P, p), draw: () => { const q = P.proj(p); if (q) dino(b, q[0], q[1], sz(P, q, d.H, DINO[d.k].h), d.k, { natural: true, dir: d.dir, walk: tw * 4 + d.p[0], frozen: fz, lean: d.k === 'rex' ? -0.06 * fz : 0 }); } });
    }
    for (const [i, f] of FERNS.entries()) items.push({ d: depthKey(P, f.p), draw: () => { const q = P.proj(f.p); if (q) fern(b, q[0], q[1], sz(P, q, 80, 130) * f.s, f.col, rise(t, 0, 99) * (zF < f.p[2] ? 1 : 0), t, i); } });
    paint(items);
    motes(b, X, Y, t, 90, '#fff2c8', 0.35 * (1 - u), 10, -0.4, 0.8);
    motes(b, X, Y, t, 220, white, 0.75 * u, 20, 1.4, 1);
    if (u > 0.85) full(b, X, Y, rgba('#eaf6ff', 0.4 * rise(t, 6.3, 7.2)));
  }

  // 2. The Antarctic ice cracks (7.2 to 12.6 s).
  const CLIFF = Array.from({ length: 31 }, (_, i) => ({ x: (i - 15) * 170, h: 620 + 340 * noise(i + 120) + (abs(i - 15) < 3 ? 160 : 0), z: 1600 + 70 * noise(i + 121) }));
  const SHAPES = Array.from({ length: 7 }, (_, i) => ({ x: (i - 3) * 380 + 80 * noise(i + 130), y: 160 + 260 * noise(i + 131), r: 90 + 90 * noise(i + 132) }));
  const FLOE = Array.from({ length: 12 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * (300 + 900 * noise(i + 140)), z: 260 + 1000 * noise(i + 141), r: 30 + 40 * noise(i + 142), h: 100 + 220 * noise(i + 143) }));
  function crack(seed, n = 9) {
    const out = [];
    for (let i = 0; i < n; i++) { const an = -PI / 2 + (noise(i + seed) - 0.5) * 2.6 + (i % 2 ? PI : 0) * 0.3, pts = [[0, 300]]; for (let j = 1; j < 7; j++) { const p = pts[j - 1]; pts.push([p[0] + cos(an + (noise(i * 7 + j + seed) - 0.5) * 1.2) * 80, p[1] - sin(an + (noise(i * 7 + j + seed) - 0.5) * 1.2) * 70]); } out.push(pts); }
    return out;
  }
  const CRACKS = crack(160);
  function scGlacier(b, c, t, S) {
    const { X, Y } = S, lt = t - ACT1[0];
    const P = aim([30 * sin(lt * 0.3), 60, -560 + 100 * lt], [0, 280 + 40 * rise(lt, 2.4, 4), 1600], 0, { f: S.f });
    sky(b, X, Y, P, SKIES.polar, { stars: 1, t, moon: [-0.5, 0.35] });
    ground(b, P, ['#dceefa', '#8fb6d4', '#4a6e94']);
    // shapes in the ice: dark forms with violet glints, seen through the wall
    for (const sh of SHAPES) { const q = P.proj([sh.x, sh.y, 1720]); if (!q) continue; const r = P.f * sh.r / q[2]; b.save(); b.globalAlpha *= 0.55 + 0.25 * rise(lt, 1, 3); blob(b, [[q[0] - r, q[1]], [q[0] - r * 0.5, q[1] - r], [q[0] + r * 0.6, q[1] - r * 0.8], [q[0] + r, q[1] + r * 0.2], [q[0], q[1] + r * 0.9]], ['#3a2a5a', '#1a1030', '#08040e']); b.restore(); add(b, () => glow(b, q[0] + r * 0.2, q[1] - r * 0.3, r * 0.4, vio, 0.5 * rise(lt, 1.2, 3) * (0.6 + 0.4 * sin(t * 3 + sh.x)))); }
    // the cliff: tall columns of blue ice, faceted, with a lit rim along the top
    for (let i = 0; i < CLIFF.length - 1; i++) {
      const A = CLIFF[i], B = CLIFF[i + 1];
      face(b, P, [[A.x, 0, A.z], [B.x, 0, B.z], [B.x, B.h, B.z], [A.x, A.h, A.z]], q => vfade(b, q, rgba('#2a5a8a', 0.82), rgba(i % 2 ? '#7ab4dc' : '#5a9acc', 0.78), rgba('#dff4ff', 0.9)));
      seg(b, P, [A.x, A.h, A.z], [B.x, B.h, B.z], rgba(white, 0.8), 2);
      if (i % 3 === 0) seg(b, P, [A.x, A.h, A.z], [A.x + 30, 0, A.z], rgba(white, 0.18), 1.5);
    }
    // cracks spreading from the centre, lit from inside
    const g = rise(lt, 0.6, 3.4);
    if (g > 0) add(b, () => { for (const pts of CRACKS) { const n = 1 + floor(6 * g), qq = projAll(P, pts.slice(0, n).map(p => [p[0], p[1] + 40, 1590])); if (qq) { line(b, qq, rgba('#9fe8ff', 0.5), 7); line(b, qq, rgba(white, 0.95), 2); } } });
    // the eye
    const ep = P.proj([0, 430, 1585]);
    if (ep) kaosEye(b, ep[0], ep[1], P.f * 150 / ep[2], rise(lt, 2.5, 3.6), t);
    // shards falling from the cliff top
    for (let i = 0; i < 40; i++) { const d = frac(noise(i + 150) + lt * 0.35), p = P.proj([(noise(i + 151) - 0.5) * 2400, 900 - d * 900, 1560]); if (p && lt > 1.5) poly(b, [[p[0], p[1] - 9], [p[0] + 4, p[1]], [p[0], p[1] + 9], [p[0] - 4, p[1]]], rgba(iceH, 0.8 * (1 - d))); }
    // grey soldiers march out of the crack at the foot of the wall
    const items = [];
    for (let j = 0; j < 9; j++) {
      const w = lt - 3.6 - j * 0.18;
      if (w <= 0) continue;
      const p = [(j - 4) * 70 + 30 * sin(j), 0, 1560 - w * 240];
      items.push({ d: depthKey(P, p), draw: () => { const q = P.proj(p); if (q) zorima(b, q[0], q[1], sz(P, q, 64, 200), { ph: w * 1.6 + j * 0.3, frozen: 1 - rise(w, 0, 1.4), a: rise(w, 0, 0.4) }); } });
    }
    for (const [i, f] of FLOE.entries()) faceItem(items, b, P, shardFaces(f.x, f.z, f.r, f.h, 170 + i * 7, '#9cd2f0', { a: 0.85 }), { glass: true, fog: ['#6a90b4', 1500, 4000] });
    paint(items);
    motes(b, X, Y, t, 160, white, 0.55, 40, 0.9, 0.9);
  }

  // 3. The island at sunset (12.6 to 18 s).
  const PALMS = [[-430, 260, 3], [560, 360, 7], [-980, 720, 11], [1200, 820, 17]];
  function islandWorld(b, P, X, Y, t, o = {}) {
    sky(b, X, Y, P, o.sky || SKIES.sunset, { sun: o.sun || [0.22, 0.04], sunC: '#ffb070', sunR: 1300, clouds: o.clouds ?? 1, stars: o.stars, t, moon: o.moon, sunA: o.sunA });
    ridge(b, P, X, 0.004, 0.05, 11, o.ridge || ['#6a3a6a', '#3a2048', '#1a0e24'], { peak: true });
    sea(b, P, X, t, o.seaC || ['#2a1a3a', '#6a3a6a', '#ff9a6a'], (o.sun || [0.22])[0], o.glint || '#ffd090', 520);
    const cx = P.pos[0];
    face(b, P, [[cx - 6000, 0.5, P.pos[2] - 6000], [cx + 6000, 0.5, P.pos[2] - 6000], [cx + 6000, 0.5, 520], [cx - 6000, 0.5, 520]], flat(b, P, o.sand || ['#7a5a48', '#c8946a', '#e8b48a'], 200));
    // foam along the shore
    for (let r = 0; r < 3; r++) { const pts = []; for (let i = -20; i <= 20; i++) { const q = P.proj([cx + i * 60, 1, 520 - r * 26 + 14 * sin(t * 1.2 + i * 0.8 + r * 2)]); if (q) pts.push([q[0], q[1]]); } if (pts.length > 1) line(b, pts, rgba('#fff4e8', 0.5 - r * 0.14), 2.5 - r * 0.6); }
  }
  function palmItems(items, b, P, t, col) {
    for (const [x, z, sd] of PALMS) { const p = [x, 0, z]; items.push({ d: depthKey(P, p), draw: () => { const q = P.proj(p); if (q) palm(b, q[0], q[1], sz(P, q, 170, 260), t, sd, col); } }); }
  }
  function scIsland(b, c, t, S) {
    const { X, Y } = S, lt = t - ACT1[1];
    const P = aim([40 * sin(lt * 0.25), 30, -40], [60 * sin(lt * 0.25) - 30 + 14 * lt, 40, 1800], 0, { f: S.f });
    islandWorld(b, P, X, Y, t);
    const items = [];
    palmItems(items, b, P, t, '#2a3a2a');
    // the soldiers come ashore; the King runs in and kicks them back into the surf on the beat
    const kicks = [3.0, 3.6, 4.2, 4.8];
    for (let j = 0; j < 6; j++) {
      const w = lt - j * 0.2, hit = kicks[min(3, floor(j * 0.7))] + (j % 2) * 0.3, fl = rise(lt, hit, hit + 0.6);
      const p = [(j - 2.5) * 44, 0, max(170, 560 - w * 150) + fl * 160];
      items.push({ d: depthKey(P, p), draw: () => { const q = P.proj(p); if (q) zorima(b, q[0], q[1], sz(P, q, 46, 200), { ph: w * 1.4 + j * 0.37, fall: fl, dir: j < 3 ? -1 : 1, a: (1 - rise(lt, hit + 0.4, hit + 1.2)) * rise(w, 0, 0.5) }); } });
      if (fl > 0 && fl < 1) items.push({ d: depthKey(P, p) - 1, draw: () => { const q = P.proj(p); if (q) puffs(b, q[0], q[1], sz(P, q, 30, 1) * 1.2, fl, j * 9, '#ffd8c0'); } });
    }
    const kp = [lerp(500, 30, rise(lt, 2.0, 3.0)) + 24 * sin(lt * 3) * rise(lt, 3, 4), 0, 150];
    items.push({ d: depthKey(P, kp), draw: () => { const q = P.proj(kp); if (q) civ(b, q[0], q[1], sz(P, q, 46, 215), '#c4382c', { pose: lt < 3.0 ? 'run' : 'kick', ph: lt < 3.0 ? lt * 2 : (lt - 3.0) / BEAT, dir: floor((lt - 3) / BEAT) % 2 ? -1 : 1, hair: '#1e1208', arm: '#c4382c', leg: '#3a3028' }); } });
    paint(items);
    motes(b, X, Y, t, 60, '#ffe0b0', 0.4, 60, -0.3, 0.7);
  }

  // 4. The gun of stone and the T-rex from the sea (18 to 22.2 s).
  function scStone(b, c, t, S) {
    const { X, Y, wide } = S, lt = t - ACT1[2];
    if (lt < 1.6) {   // close up: the guardian's feathered hands lower the stone gun into an open hand
      b.fillStyle = fade(b, 0, -Y, 0, Y, '#2a1838', '#6a3050', '#d0705a'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
      add(b, () => { for (let i = 0; i < 26; i++) glow(b, (noise(i + 200) - 0.5) * X * 2.4, (noise(i + 201) - 0.5) * Y * 2, 40 + 80 * noise(i + 202), i % 3 ? '#ff9a5a' : '#ffd090', 0.18); });
      const d = rise(lt, 0.1, 1.3), gx = -40 + 20 * d, gy = lerp(-170, 10, d);
      const gs = wide ? 2.6 : 2.2;
      // an open hand reaching up from below, waiting
      b.save(); b.translate(-20, Y * 1.1 - 120 * d); limb(b, [40, 120], [0, -60], 120, 90, tri3('#b8402c', 0.3, 0.55), 0.2);
      blob(b, [[-70, -40], [-60, -110], [40, -120], [80, -60], [50, -20], [-40, -10]], tri3(SKIN, 0.3, 0.45), 0.3);
      for (let i = 0; i < 4; i++) limb(b, [-50 + i * 30, -100], [-62 + i * 34, -150 - 8 * (i % 2)], 22, 18, tri3(SKIN, 0.3, 0.45), 0.2);
      limb(b, [60, -70], [110, -110], 24, 18, tri3(SKIN, 0.3, 0.45), 0.2);
      b.restore();
      revolver(b, gx, gy, gs, -0.12, { stone: 1 });
      // the guardian's feathered hands cupping it from either side as it comes down
      for (const sx of [-1, 1]) { b.save(); b.translate(gx + sx * 62 * gs - 24 * gs, gy - 58 * gs); b.scale(gs * 0.8, gs * 0.8); b.rotate(sx * (-0.35 + 0.15 * d)); line(b, [[sx * 60, -220], [0, -10]], rgba('#bfa878', 0.95), 34); line(b, [[sx * 60, -220], [0, -10]], rgba('#f4ead4', 0.6), 12); for (let i = 0; i < 9; i++) { const an = PI / 2 + sx * (0.5 - i * 0.12), L = 90 + 40 * sin(i / 8 * PI); blob(b, [[0, 0], polar(0, 0, an - 0.12, L * 0.6), polar(0, 0, an, L), polar(0, 0, an + 0.12, L * 0.6)], [light('#f4ead4', 0.35), i % 2 ? '#e4d2a8' : '#ead9b2', '#8a6a3a'], 0.25); } line(b, [[sx * 14, -24], [-sx * 14, -18]], rgba(gold, 0.9), 5); b.restore(); }
      motes(b, X, Y, t, 40, '#d8c8b0', 0.5, 210, 0.6, 1.2);
      return;
    }
    const st = lt - 1.6;
    const P = aim([0, 34, -60], [0, 60 + 40 * rise(st, 1.0, 2.2), 1800], 0, { f: S.f });
    islandWorld(b, P, X, Y, t, { sky: SKIES.dusk, sun: [0.18, 0.0], seaC: ['#1a1230', '#4a2a50', '#e07a6a'], sand: ['#4a3a38', '#8a6a5a', '#b8866a'], clouds: 0.8 });
    // Gabutyra rises out of the sea behind them, the water line cutting it off
    const rz = 1100, rise1 = rise(st, 0.2, 2.0), rp = [80, -150 * (1 - rise1), rz], wl = P.proj([80, 0, rz]), q = P.proj(rp);
    if (q && wl) {
      b.save(); b.beginPath(); b.rect(-X * 2, -Y * 2, X * 4, wl[1] + Y * 2); b.clip();
      dino(b, q[0], q[1], sz(P, q, 420, 260), 'rex', { dir: -1, jaw: gate(st, 1.8, 2.0, 2.4, 2.6), eye: rise(st, 0.4, 1.0) });
      b.restore();
      add(b, () => { glow(b, wl[0], wl[1], 220, '#ffd0b0', 0.2 * rise1); for (let i = 0; i < 40; i++) { const an = noise(i + 220) * PI + PI, d = 140 * noise(i + 221) * rise1; disc(b, wl[0] + cos(an) * d * 1.6, wl[1] + sin(an) * d * 0.4 - 30 * rise1 * noise(i + 222), 1.5 + 2 * noise(i + 223), rgba(white, 0.6 * (1 - rise(st, 1.4, 2.6)))); } });
      roar(b, q[0] - sz(P, q, 420, 260) * 170, q[1] - sz(P, q, 420, 260) * 230, phase(st, 1.85, 2.6), TEAM[RED].c, 0.8);
    }
    const items = [];
    palmItems(items, b, P, t, '#1e2a22');
    const tp = [-60, 0, 140], kp = [36, 0, 130];
    items.push({ d: depthKey(P, tp), draw: () => { const p = P.proj(tp); if (p) torin(b, p[0], p[1], sz(P, p, 58, 240), { offer: 1 - rise(st, 0.4, 1.0) * 0.6 }); } });
    items.push({ d: depthKey(P, kp), draw: () => { const p = P.proj(kp); if (p) { const hand = civ(b, p[0], p[1], sz(P, p, 46, 215), '#c4382c', { pose: 'aim', head: -0.1 + 0.15 * rise(st, 1.6, 2.0), arm: '#c4382c', leg: '#3a3028' }); if (hand) revolver(b, hand[0], hand[1], sz(P, p, 46, 215) * 0.32, -1.3, { stone: 1 - 0.15 * rise(st, 1.8, 2.4) }); } } });
    paint(items);
  }

  // 5. The month of taming (22.2 to 27 s).
  function scTaming(b, c, t, S) {
    const { X, Y } = S, lt = t - ACT1[3], night = rise(lt, 2.4, 4.4);
    const P = aim([0, 34, -120], [0, 70, 1500], 0, { f: S.f * 0.9 });
    islandWorld(b, P, X, Y, t, { sky: skyMix('dusk', 'night', night), sun: [0.8, -0.2], sunA: 0, clouds: 0.5 * (1 - night), stars: night, seaC: [tint('#2a1a3a', '#0a1428', night), tint('#5a3a5a', '#1a2a48', night), tint('#e08a6a', '#4a6a90', night)], sand: [tint('#5a4038', '#2a2a34', night), tint('#a07a5a', '#5a5a64', night), tint('#c8966a', '#7a7a84', night)] });
    // the sun and the moon racing over, one after the other, with faint trails
    add(b, () => {
      for (let k = 0; k < 2; k++) {
        const ph = frac(lt / 1.2 + k * 0.5), an = PI + ph * PI, cx = 0, cy = P.horizon + 10, R = X * 1.05;
        const p = [cx + R * cos(an), cy + R * 0.55 * sin(an)], trail = [];
        for (let j = 0; j < 12; j++) { const a2 = an - j * 0.05; trail.push([cx + R * cos(a2), cy + R * 0.55 * sin(a2)]); }
        line(b, trail, rgba(k ? '#cfe4ff' : '#ffd08a', 0.25), 6);
        glow(b, p[0], p[1], k ? 90 : 150, k ? '#cfe4ff' : '#ffd08a', 0.7);
        disc(b, p[0], p[1], k ? 14 : 18, rgba(k ? '#eef4ff' : '#fff2d0', 0.95));
      }
    });
    // a driftwood plank, scratched with a tally of the days
    const days = floor(30 * rise(lt, 0, 3.8));
    b.save(); b.translate(-X * 0.62, Y * 0.62); b.rotate(-0.08);
    poly(b, [[-150, -40], [150, -52], [158, 20], [-146, 34]], fade(b, 0, -50, 0, 30, '#c8a07a', '#8a6040', '#3a2414'), rgba(white, 0.2), 1);
    for (let d = 0; d < days; d++) { const g = floor(d / 5), m = d % 5, x0 = -128 + g * 46 + m * 7; line(b, m === 4 ? [[x0 - 30, -6], [x0 + 2, -26]] : [[x0, -32], [x0 + 2, 10]], rgba('#2a1608', 0.85), 2.5); }
    b.restore();
    // the fight: on each beat the T-rex lunges and he leaps clear; then it lowers its head and he lays a hand on its snout
    const bt = lt / BEAT, k = floor(bt), f = frac(bt), bow = rise(lt, 3.5, 4.3);
    const rp = [110 - 30 * bow, 0, 380], mp = [-70 + (k % 2 ? 40 : -20) * (1 - bow) + 50 * bow, 0, 300];
    const items = [];
    items.push({ d: depthKey(P, rp), draw: () => { const q = P.proj(rp); if (q) { const s = sz(P, q, 190, 260); dino(b, q[0], q[1], s, 'rex', { dir: -1, jaw: (1 - bow) * gate(f, 0, 0.2, 0.5, 0.9), lean: (1 - bow) * -0.18 * sin(f * PI) + bow * 0.32, walk: lt * 3 * (1 - bow) }); puffs(b, q[0] - 40 * s, q[1], 90 * s, frac(bt + 0.1), k + 30, '#d8b8a0'); } } });
    items.push({ d: depthKey(P, mp), draw: () => { const q = P.proj(mp); if (q) { const s = sz(P, q, 46, 215), jump = (1 - bow) * sin(f * PI) * 60 * s; civ(b, q[0], q[1] - jump, s, '#c4382c', { pose: bow > 0.5 ? 'punch' : (k % 2 ? 'kick' : 'run'), ph: bow > 0.5 ? 0.25 : f, dir: 1, arm: '#c4382c', leg: '#3a3028' }); const pg = gate(lt, 3.9, 4.15, 4.4, 4.8); if (pg > 0) add(b, () => { glow(b, q[0], q[1] - 140 * s, 70 + 60 * pg, amber, pg); disc(b, q[0], q[1] - 140 * s, 3, rgba(amberH, pg)); }); } } });
    paint(items);
  }

  // 6. The battery rack in the guardian's sanctum (27 to 31.2 s).
  function sanctumBack(b, X, Y, t, P, a = 1) {
    b.fillStyle = fade(b, 0, -Y * 1.4, 0, Y * 1.2, '#140a06', '#3a1e0c', '#6a3a14'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    // amber walls with veins, and stone pillars in depth
    const items = [];
    for (let i = 0; i < 8; i++) { const x = (i - 3.5) * 260; items.push(...[]); faceItem(items, b, P, boxFaces([x - 30, x + 30, 0, 700, 700, 760], '#5a3a1e'), { fog: ['#2a160a', 400, 1400] }); }
    paint(items);
    for (let i = 0; i < 30; i++) { const lp = P.proj([(noise(i + 230) - 0.5) * 1600, 60 + 420 * noise(i + 231) + 20 * sin(t * 0.8 + i), 200 + 600 * noise(i + 232)]); if (lp) lantern(b, lp[0], lp[1], P.f * 9 / lp[2], t, i, a * (0.6 + 0.4 * sin(t * 1.3 + i))); }
  }
  function scRack(b, c, t, S) {
    const { X, Y } = S, lt = t - ACT1[4];
    const P = aim([-260 + 70 * lt, 70, -220], [-120 + 60 * lt, 20, 220], 0.02, { f: S.f });
    SUN = unit([0.2, 0.9, -0.3]);
    sanctumBack(b, X, Y, t, P);
    const items = [];
    faceItem(items, b, P, boxFaces([-360, 360, -40, 0, 180, 260], '#7a4a1e', { top: '#a06a2a' }));
    paint(items);
    torin(b, ...(() => { const q = P.proj([300 - 30 * lt, 0, 640]); return q ? [q[0], q[1], sz(P, q, 120, 240)] : [0, 0, 0]; })(), { a: 0.35, spread: 0.3 });
    // ten slots: five batteries in the members' colours, five that stay blank
    for (let i = 0; i < 10; i++) {
      const p = P.proj([-300 + i * 66, 6, 220]);
      if (!p) continue;
      const s = P.f * 1.1 / p[2];
      poly(b, [[p[0] - 48 * s, p[1] - 18 * s], [p[0] + 48 * s, p[1] - 18 * s], [p[0] + 48 * s, p[1] + 14 * s], [p[0] - 48 * s, p[1] + 14 * s]], rgba('#1a0c04', 0.8));
      if (i < 5) battery(b, p[0], p[1] - 4 * s, s, 0, { col: TEAM[i].c, charge: 0.25 + 0.75 * rise(lt, 0.8 + i * 0.25, 2.2 + i * 0.25), lit: 0.4 + 0.3 * sin(t * 3 + i) });
      else { battery(b, p[0], p[1] - 4 * s, s, 0, { col: null, a: 0.45 }); add(b, () => glow(b, p[0], p[1], 60 * s, '#e8e4dc', 0.18 + 0.08 * sin(t * 1.7 + i))); }
    }
    motes(b, X, Y, t, 80, amberH, 0.35, 240, -0.25, 0.8);
    SUN = unit([0.6, 0.5, -0.6]);
  }

  // 7. Brave In: the battery goes in, the cylinder spins, the five dance the change and fire (31.2 to 37.2 s).
  function scBrave(b, c, t, S) {
    const { X, Y, wide } = S, lt = t - ACT1[5];
    if (lt < 1.8) {
      b.fillStyle = fade(b, -X, -Y, X, Y, '#2a0e08', '#0e0606', '#1a0a14'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
      add(b, () => { glow(b, 0, 0, 700, amber, 0.25); for (let i = 0; i < 24; i++) glow(b, (noise(i + 260) - 0.5) * X * 2.4, (noise(i + 261) - 0.5) * Y * 2, 30 + 60 * noise(i + 262), ember, 0.15); });
      const gs = wide ? 2.8 : 2.3, open = gate(lt, 0.1, 0.4, 0.95, 1.05), ins = rise(lt, 0.3, 0.95);
      const mx = 30 * gs, my = -26 * gs;   // the muzzle
      battery(b, lerp(mx + 260, mx - 10, ins), my + 6, gs * 0.9, 0.05, { col: TEAM[RED].c, charge: 1, lit: 0.6 });
      revolver(b, 0, 0, gs, 0, { open, spin: 4 * ramp2(lt, 1.0, 1.7), glow: gate(lt, 1.0, 1.1, 1.5, 1.8) * 0.7 });
      sparks(b, mx + 10, my, 220, phase(lt, 0.98, 1.6), 120, 270);
      const lab = gate(lt, 1.0, 1.15, 1.6, 1.8);
      if (lab > 0) { b.save(); b.globalAlpha *= lab; label(b, 0, -Y * 0.55, 'BRAVE IN!', wide ? 72 : 56, amberH); b.restore(); }
      return;
    }
    const st = lt - 1.8;
    const P = aim([60 * sin(st * 0.3), 30, -40 + 6 * st], [0, 48, 1000], 0.01 * sin(st), { f: S.f });
    islandWorld(b, P, X, Y, t, { sky: SKIES.night, sun: [0.6, -0.3], sunA: 0, stars: 1, clouds: 0, moon: [-0.35, 0.3], seaC: ['#06101e', '#13284a', '#3a5a86'], glint: '#bcd4ff', sand: ['#2a2420', '#5a4a3e', '#6e5a48'], ridge: ['#2a3450', '#141a2c', '#080a14'] });
    const items = [];
    palmItems(items, b, P, t, '#14201a');
    for (const [x, z] of [[-260, 180], [260, 200], [-520, 420], [560, 460]]) { const p = [x, 0, z]; items.push({ d: depthKey(P, p), draw: () => { const q = P.proj(p); if (q) torch(b, q[0], q[1], sz(P, q, 40, 130), t, x); } }); }
    // the five in a row: they dance (a sway every two beats), the suit sweeps down each in turn, then they aim up and fire
    const aimU = rise(st, 3.0, 3.3), hands = [];
    for (let j = 0; j < 5; j++) {
      const p = [(j - 2) * 46, 0, 170 - abs(j - 2) * 8];
      items.push({ d: depthKey(P, p), draw: () => {
        const q = P.proj(p);
        if (!q) return;
        const s = sz(P, q, 46, 215), su = rise(st, 0.9 + j * 0.25, 1.6 + j * 0.25);
        const hand = ranger(b, q[0], q[1], s, j, { suit: su, pose: aimU > 0.5 ? 'aim' : 'dance', ph: t / (BEAT * 2) + (j % 2) * 0.02 });
        if (su > 0 && su < 1) add(b, () => { const yy = q[1] - s * 215 * (1 - su); line(b, [[q[0] - 30 * s, yy], [q[0] + 30 * s, yy]], rgba(amberH, 0.9), 3); glow(b, q[0], yy, 60 * s, TEAM[j].g, 0.6); });
        if (aimU > 0.5 && hand) { revolver(b, hand[0], hand[1], s * 0.3, -1.5, { spin: t * 2 }); hands[j] = hand; }
      } });
    }
    paint(items);
    motes(b, X, Y, t, 70, ember, 0.45, 280, -0.35, 0.9);
    // the shots: five beams up, then each light arcs to its mark on the key
    const fire = phase(st, 3.35, 4.2);
    if (fire > 0) add(c, () => {
      for (let j = 0; j < 5; j++) {
        const h = hands[j];
        if (!h) continue;
        const mp = markAt(...S.kp, S.kz, j), top = [h[0], -Y * 1.3];
        if (fire < 0.4) { const u = fire / 0.4; line(c, [h, mix(h, top, u)], rgba(TEAM[j].g, 0.5), 14); line(c, [h, mix(h, top, u)], rgba(white, 0.9), 3); }
        else { const u = ease((fire - 0.4) / 0.6), p = curve([h[0], -Y * 0.9], [lerp(h[0], mp[0], 0.5), -Y * 1.2], mp, u); glow(c, p[0], p[1], 70, TEAM[j].g, 0.9); disc(c, p[0], p[1], 5, rgba(white, 0.95)); }
      }
    });
  }
  // how far a spin has turned by t when its speed eases up between a and b
  const ramp2 = (t, a, b) => { const u = phase(t, a, b); return (b - a) * (u * u * u - 0.5 * u * u * u * u) + max(0, t - b); };

  // 8. The bite: Gabutyra eats a battery; the key's teeth close on the beat (37.2 to 41.4 s).
  function scBite(b, c, t, S) {
    const { X, Y, wide } = S, lt = t - ACT1[6];
    b.fillStyle = fade(b, 0, -Y, 0, Y, '#05070e', '#10182e', '#2a2030'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    if (lt < 2.4) {
      sky(b, X, Y, null, SKIES.night, { stars: 0.8, t });
      add(b, () => glow(b, -X * 0.3, -Y * 0.1, 900, '#3a1a10', 0.6));
      const s = wide ? 3.2 : 2.6, hx = -X * 0.15 - 120 * s, hy = Y * 0.9 + 60 * s;
      const chomp = 1.2, jaw = lt < chomp ? rise(lt, 0.2, 0.9) : 1 - rise(lt, chomp - 0.02, chomp + 0.08);
      dino(b, hx, hy, s, 'rex', { jaw, eye: rise(lt, chomp, chomp + 0.3) * 1.5 + 0.3, lean: 0.12 });
      // the battery arcs in from the left, into the open mouth
      const u = phase(lt, 0.3, chomp), mouth = [hx + 150 * s, hy - 214 * s];
      if (lt < chomp + 0.02) battery(b, ...curve([-X * 1.2, -Y * 0.2], [-X * 0.4, -Y * 0.9], mouth, u), 1.4, u * 6, { col: TEAM[RED].c, charge: 1, lit: 0.5 });
      sparks(b, mouth[0], mouth[1], 320, phase(lt, chomp, chomp + 0.9), 200, 290);
      if (lt > chomp) add(b, () => glow(b, mouth[0], mouth[1], 260, amberH, 0.6 * (1 - rise(lt, chomp, chomp + 1))));
      return;
    }
    // the key, large: its rows of teeth close on the beat, its jaw-shaped crest lit
    add(b, () => { glow(b, S.kp[0], S.kp[1], 900, amber, 0.35); for (let i = 0; i < 60; i++) { const d = frac(noise(i + 300) + lt * 0.3), an = noise(i + 301) * tau; disc(b, S.kp[0] + cos(an) * d * X, S.kp[1] + sin(an) * d * Y, 1.5 + 2 * noise(i + 302), rgba(amberH, 0.6 * (1 - d))); } });
  }

  // 9. Roars across the frozen sea (41.4 to 45 s).
  const RIDGE9 = Array.from({ length: 14 }, (_, i) => ({ x: (i - 7) * 260 + 80 * noise(i + 320), z: 1300 + 900 * noise(i + 321), r: 60 + 70 * noise(i + 322), h: 120 + 260 * noise(i + 323) }));
  const ROARS = [{ k: 'rex', j: 2, p: [-260, 160, 1500], t: 0.3, H: 140 }, { k: 'para', j: 0, p: [700, 0, 2600], t: 0.9, H: 90 }, { k: 'stego', j: 1, p: [-1100, 0, 2900], t: 1.2, H: 70 }, { k: 'raptor', j: 3, p: [1300, 0, 3300], t: 1.5, H: 54 }, { k: 'tri', j: 4, p: [-1900, 0, 3600], t: 1.8, H: 64 }];
  function scRoars(b, c, t, S) {
    const { X, Y } = S, lt = t - ACT1[7];
    const P = aim([0, 90, -300], [0, 120, 2000], 0, { f: S.f });
    const P2 = aim([0, 90, -300], [Math.tan(-0.15 + 0.08 * lt) * 2300, 120, 2000], 0, { f: S.f });
    sky(b, X, Y, P2, SKIES.polar, { stars: 1, t, moon: [0.4, 0.25] });
    ridge(b, P2, X, 0.004, 0.03, 23, ['#6a8ab0', '#2a4a70', '#0e1e34'], { rim: '#cfe4ff' });
    ground(b, P2, ['#cfe4f4', '#6a8ab0', '#2a4a70']);
    haze(b, X, P2, '#8ab0d4', 0.5, 80);
    const items = [];
    for (const [i, r] of RIDGE9.entries()) faceItem(items, b, P2, shardFaces(r.x, r.z, r.r, r.h, 330 + i * 5, '#9cc8e8', { a: 0.9 }), { glass: true, fog: ['#4a6a90', 1500, 4500] });
    faceItem(items, b, P2, shardFaces(-260, 1500, 200, 160, 399, '#b8dcf4'), { fog: ['#4a6a90', 1500, 4500] });
    for (const R of ROARS) items.push({ d: depthKey(P2, R.p), draw: () => { const q = P2.proj(R.p); if (!q) return; const s = sz(P2, q, R.H, DINO[R.k].h); dino(b, q[0], q[1], s, R.k, { dir: R.p[0] < 0 ? 1 : -1, jaw: gate(lt, R.t, R.t + 0.15, R.t + 0.6, R.t + 0.9), eye: 1 }); } });
    paint(items);
    for (const R of ROARS) { const q = P2.proj([R.p[0], R.p[1] + R.H * 0.8, R.p[2]]); if (q) roar(b, q[0], q[1], phase(lt, R.t, R.t + 1.6), TEAM[R.j].g, 0.9, R.j === 2 ? 1.2 : 0.7); }
    // more roars than five answer from past the horizon, faint and without colour
    for (let i = 0; i < 6; i++) { const q = farPoint(P2, -0.9 + i * 0.36 + 0.05 * noise(i + 340), 0.004); if (q) roar(b, q[0], q[1], phase(lt, 2.2 + i * 0.18, 3.6 + i * 0.18), null, 0.8, 0.35, 0.3); }
    motes(b, X, Y, t, 140, white, 0.5, 350, 0.8, 0.8);
  }

  // 10. The ice monster rises and breathes frost at the key; the key's amber melts it (45 to 49 s).
  function scHyogakki(b, c, t, S) {
    const { X, Y } = S, lt = t - ACT1[8];
    const P = aim([0, 70, -300], [0, 200, 1800], 0, { f: S.f });
    sky(b, X, Y, P, SKIES.polar, { stars: 0.8, t });
    ground(b, P, ['#bcd8ec', '#5a7aa0', '#1e3454']);
    haze(b, X, P, '#6a90b8', 0.6, 100);
    const hs = (S.wide ? 1.15 : 0.95), hx = X * 0.42, hy = Y * 1.05 + 500 * (1 - rise(lt, 0, 1.3));
    const melt = rise(lt, 2.1, 3.2);
    hyogakki(b, hx, hy, hs, { t, eye: 1 - 0.6 * melt });
    const mouth = [hx, hy - 384 * hs + 14 * hs];
    breath(b, mouth[0], mouth[1], S.kp[0], S.kp[1], rise(lt, 1.1, 1.8) * (1 - melt), t, 360);
    // frost creeping over the frame toward the key, then pushed back by the key's warm light
    const fr = rise(lt, 1.3, 2.2) * (1 - melt);
    if (fr > 0) { c.save(); c.globalAlpha *= fr; for (let i = 0; i < 26; i++) { const an = i / 26 * tau, R = hypot(X, Y) * (1.05 - 0.4 * fr); const p0 = [S.kp[0] + cos(an) * R, S.kp[1] + sin(an) * R], pts = [p0]; for (let j = 1; j < 6; j++) pts.push(mix(p0, S.kp, j * 0.06 * fr).map((v, k) => v + (noise(i * 6 + j + k) - 0.5) * 40)); line(c, pts, rgba(iceH, 0.7), 3); } c.restore(); }
    if (melt > 0 && melt < 1) add(c, () => { glow(c, S.kp[0], S.kp[1], 200 + 1800 * melt, amber, 0.55 * (1 - melt)); ring(c, S.kp[0], S.kp[1], 100 + 1400 * melt, rgba(amberH, 0.7 * (1 - melt)), 8); });
    motes(b, X, Y, t, 160, white, 0.6 * (1 - melt), 370, 0.9, 0.9);
    motes(b, X, Y, t, 120, amberH, 0.6 * melt, 380, -0.6, 0.9);
  }

  async function charge({ rotor }) {
    const { X, Y, k, place, vector, shoot } = theatre(), rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('kyoryuger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, kz = wide ? 0.42 : 0.5, kHome = wide ? [-X + 170, -Y + 150] : [-X + 120, -Y + 140];
    const S = { X, Y, f: wide ? 660 : 720, wide, kp: kHome, kz };

    await shoot(49000, safe('Act 1', (b, c, t) => {
      const enter = rise(t, 0, 2.4), kp0 = mix(start, kHome, enter), kz0 = lerp(rect.width / 240 / k, kz, enter);
      // the key comes forward for its bite (39.6 to 41.4 s) and to the middle at the end
      const big = gate(t, 39.4, 39.8, 41.0, 41.4), mid = rise(t, 46.6, 47.6);
      let kp = mix(kp0, [-X * 0.05, -Y * 0.05], big), kzc = lerp(kz0, wide ? 1.0 : 1.05, big);
      kp = mix(kp, [0, -Y * 0.05], mid); kzc = lerp(kzc, wide ? 0.9 : 1.0, mid);
      S.kp = kp; S.kz = kzc;
      const shake = gate(t, 20.9, 21.0, 21.3, 21.9) * 5 + gate(t, 38.38, 38.42, 38.6, 38.9) * 6;
      for (const ctx of [b, c]) ctx.translate(sin(t * 53) * shake, cos(t * 47) * shake);
      if (t < ACT1[0]) scValley(b, c, t, S);
      else if (t < ACT1[1]) scGlacier(b, c, t, S);
      else if (t < ACT1[2]) scIsland(b, c, t, S);
      else if (t < ACT1[3]) scStone(b, c, t, S);
      else if (t < ACT1[4]) scTaming(b, c, t, S);
      else if (t < ACT1[5]) scRack(b, c, t, S);
      else if (t < ACT1[6]) scBrave(b, c, t, S);
      else if (t < ACT1[7]) scBite(b, c, t, S);
      else if (t < ACT1[8]) scRoars(b, c, t, S);
      else scHyogakki(b, c, t, S);
      dips(c, X, Y, t, ACT1.filter(v => v !== ACT1[5]));
      jawWipe(c, X, Y, gate(t, ACT1[5] - 0.45, ACT1[5] - 0.05, ACT1[5] + 0.05, ACT1[5] + 0.5), t);
      // the meter, the key and its marks; the bite on the beat at 40.2 s
      meter(c, X - (wide ? 170 : 120), -Y + (wide ? 90 : 80), wide ? 0.8 : 0.62, meter1(t), rise(t, 28.4, 29.0) * (1 - rise(t, 48.2, 48.8)), t);
      const lit = TEAM.map((_, j) => rise(t, 36.3 + j * 0.08, 36.7 + j * 0.08));
      keyLight(c, kp, kzc, t, lit, enter * (1 - rise(t, 48.4, 49)));
      place(key, kp[0], kp[1], kzc, 0, 1 - rise(t, 48.6, 49));
      keyBite(c, kp, kzc, gate(t, 39.6, 40.2, 40.5, 41.0), 1);
      if (gate(t, 40.18, 40.22, 40.4, 40.8) > 0) sparks(c, kp[0], kp[1], 300 * kzc + 100, phase(t, 40.2, 41.1), 140, 400);
      const call = gate(t, 40.3, 40.5, 41.0, 41.3);
      if (call > 0) { c.save(); c.globalAlpha *= call; label(c, kp[0], kp[1] + 330 * kzc, 'BRAVE!', wide ? 54 : 40, amberH); c.restore(); }
      const fin = rise(t, 48.1, 49);
      if (fin > 0) { add(c, () => glow(c, kp[0], kp[1], 200 + 900 * fin, amber, fin * 0.6)); full(c, X, Y, rgba('#0a0602', fin * 0.9)); }
      // the reveal: the first scene opens out of the key
      if (t < 2.2) {
        const rv = rise(t, 0.3, 2.2), r = lerp(30, hypot(X, Y) * 1.5, rv);
        c.save(); c.beginPath(); c.rect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6); c.arc(kp0[0], kp0[1], r, 0, tau, true); c.fillStyle = '#0a0602'; c.fill('evenodd'); c.restore();
      }
    })).finished;
  }

  // ================================= ACT 2: The Brave Road (44 s score) =================================
  // Set pieces, not a chase: in the guardian's amber sanctum the two boot trims rise off the altar toward a gate of
  // light; across the frozen sea at dawn they step on the beat, left and right swapping places, each step melting a
  // gold footprint; the black partner's horn blows a fog bank apart and the blue one's back plates make stepping stones
  // over open water; the green one leaps a crevasse with them on its back and the pink one charges through a wall of ice;
  // grey soldiers break out of ice pillars and the five hold them off in a ring; the ice monster freezes one boot solid
  // and the T-rex's roar thaws it; in a little restaurant five strangers argue over the boots, then nod and stand; a
  // river of molten amber carries them down a glacier canyon while a grey figure watches from the ridge and turns away;
  // they rise up a column of warm light into the night.
  const ACT2 = [0, 5.4, 10.2, 14.4, 18.6, 23.4, 28.2, 32.4, 37.8, 44];
  const PILLARS = Array.from({ length: 16 }, (_, i) => { const an = i / 16 * tau + 0.2 * noise(i + 400), r = 230 + 160 * noise(i + 401); return { x: r * cos(an), z: 600 + r * sin(an), r: 26 + 18 * noise(i + 402), h: 180 + 200 * noise(i + 403) }; });
  const FIELD = Array.from({ length: 22 }, (_, i) => ({ x: (noise(i + 410) - 0.5) * 2600, z: 500 + 2600 * noise(i + 411), r: 20 + 50 * noise(i + 412), h: 40 + 160 * noise(i + 413) }));
  const SHARDS = Array.from({ length: 34 }, (_, i) => ({ x: (noise(i + 420) - 0.5) * 220, y: 20 + 200 * noise(i + 421), vx: (noise(i + 422) - 0.5) * 500, vy: 100 + 260 * noise(i + 423), vz: -300 - 500 * noise(i + 424), r: 6 + 14 * noise(i + 425), sp: (noise(i + 426) - 0.5) * 12 }));
  function iceWorld(b, P, X, Y, t, o = {}) {
    sky(b, X, Y, P, o.sky || SKIES.dawn, { sun: o.sun, sunC: o.sunC || '#ffd0a8', stars: o.stars, t, moon: o.moon, sunA: o.sunA });
    ridge(b, P, X, 0.004, 0.035, o.seed || 31, o.ridge || ['#e8c8d8', '#8a8ab8', '#3a4a7a'], { rim: o.rim || '#fff0e0' });
    ground(b, P, o.ground || ['#f4e8ec', '#b0b8d8', '#8a98c4']);
    haze(b, X, P, o.hazeC || '#ffe0e0', 0.55, 90);
  }
  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y, place, shoot } = sc, boots = [bootPiece(sc, -1), bootPiece(sc, 1)];
    for (const p of pieces) p.style.visibility = 'hidden';
    const wide = X > 700, f = wide ? 660 : 720, S = { X, Y, f, wide };
    const prints = [];   // footprints already melted (world points)

    const job = shoot(duration, safe('Act 2', (b, c, ts) => {
      const s = ts * 44000 / duration;
      let k = 0;
      while (k < ACT2.length - 2 && s >= ACT2[k + 1]) k++;
      const u = s - ACT2[k];
      const at = [null, null], tails = [null, null];
      let az = [1, 1], ang = [0, 0], ba = [1, 1], P = null, boot3 = null, bootW = 84;

      if (k === 0) {            // the sanctum: they rise off the altar toward a gate of light
        P = aim([40 * sin(u * 0.4), 70, -110 + 20 * u], [0, 90 + 260 * rise(u, 2.0, 5.2), 400], 0, { f });
        SUN = unit([0.1, 0.9, -0.3]);
        sanctumBack(b, X, Y, s, P);
        const items = [];
        faceItem(items, b, P, boxFaces([-110, 110, 0, 40, 320, 420], '#8a5a2a', { top: '#c08a3a' }));
        faceItem(items, b, P, boxFaces([-150, 150, -2, 0, 290, 450], '#4a2a12'));
        paint(items);
        const tp = P.proj([-200, 0, 470]);
        if (tp) torin(b, tp[0], tp[1], sz(P, tp, 120, 240), { spread: rise(u, 0.8, 2.2), a: 0.95 });
        const gp = P.proj([0, 560, 440]);
        if (gp) add(b, () => { const g = rise(u, 2.2, 4.6), r = P.f * 120 / gp[2]; glow(b, gp[0], gp[1], r * 3, amberH, 0.5 * g); ring(b, gp[0], gp[1], r * g, rgba(amberH, 0.8 * g), 5); ring(b, gp[0], gp[1], r * 0.7 * g, rgba(white, 0.6 * g), 2); });
        const lift = rise(u, 1.4, 5.2);
        boot3 = [0, 1].map(j => [(j ? 34 : -34) * (1 - 0.4 * lift) + 10 * sin(s * 2 + j), 44 + 500 * lift, 370 + 60 * lift]);
        ang = [0.15 * sin(s * 1.5), -0.15 * sin(s * 1.5 + 1)];
        add(b, () => { for (let i = 0; i < 50; i++) { const p = P.proj([(noise(i + 430) - 0.5) * 160, 40 + frac(noise(i + 431) + s * 0.2) * 520 * lift, 380 + 60 * noise(i + 432)]); if (p) disc(b, p[0], p[1], 1.5 + 2 * noise(i + 433), rgba(amberH, 0.7 * lift)); } });
        SUN = unit([0.6, 0.5, -0.6]);
      } else if (k === 1) {     // across the frozen sea at dawn, a step on every beat, each melting a gold footprint
        P = aim([-300 + 76 * u, 40, 110], [-200 + 76 * u, 14, 340], 0, { f });
        iceWorld(b, P, X, Y, s, { sun: [0.9, 0.05] });
        const items = [];
        for (const [i, r] of FIELD.entries()) faceItem(items, b, P, shardFaces(r.x, r.z, r.r, r.h, 440 + i * 5, '#c8d4f0', { a: 0.9 }), { glass: true, fog: ['#e8d0e0', 1200, 3600] });
        paint(items);
        // footprints: a gold pool that steams and cools
        if (u < 0.05) prints.length = 0;
        const n = floor(u / BEAT);
        for (let m = prints.length; m <= n; m++) { const j = m % 2, row = floor(m / 2), cross = (floor(m / 2) % 2) ? -1 : 1; prints.push({ p: [-380 + m * 66, 0, 330 + (j ? 22 : -22) * cross], t: m * BEAT }); }
        add(b, () => { for (const pr of prints) { const q = P.proj(pr.p); if (!q) continue; const age = u - pr.t, r = P.f * 30 / q[2]; b.save(); b.translate(q[0], q[1]); b.scale(1, 0.35); const cool = rise(age, 1.5, 4.5); b.globalCompositeOperation = 'source-over'; disc(b, 0, 0, r * 0.9, fade(b, 0, -r, 0, r, rgba(amberH, 0.9 - 0.5 * cool), rgba(amber, 0.85 - 0.4 * cool), rgba(amberD, 0.7 - 0.3 * cool))); b.globalCompositeOperation = 'lighter'; glow(b, 0, 0, r * 1.8, amber, 0.4 * (1 - cool * 0.7)); b.restore(); for (let i = 0; i < 6; i++) { const d = frac(noise(i + pr.t * 7) + age * 0.6); disc(b, q[0] + (noise(i + 450) - 0.5) * r, q[1] - d * r * 3, r * 0.06 * (1 + d), rgba(white, 0.35 * (1 - d) * (1 - rise(age, 2, 4)))); } } });
        boot3 = [0, 1].map(j => {
          // boot j lands on beats j, j+2, j+4...; between landings it arcs forward to its next print
          const m0 = floor((u / BEAT - j) / 2) * 2 + j, f0 = clamp((u / BEAT - m0) / 2, 0, 1);
          const pa = m0 >= 0 ? [-380 + m0 * 66, 0, 330 + (j ? 22 : -22) * ((floor(m0 / 2) % 2) ? -1 : 1)] : [-420 + j * 30, 0, 330];
          const m1 = m0 + 2, pb = [-380 + m1 * 66, 0, 330 + (j ? 22 : -22) * ((floor(m1 / 2) % 2) ? -1 : 1)];
          const e = ease(clamp(f0 * 1.6, 0, 1));
          return [lerp(pa[0], pb[0], e), 10 + 46 * sin(PI * clamp(f0 * 1.6, 0, 1)), lerp(pa[2], pb[2], e)];
        });
      } else if (k === 2) {     // the black partner blows the fog apart; the blue one's plates make stepping stones
        P = aim([0, 60, -40], [0, 60, 900], 0, { f });
        iceWorld(b, P, X, Y, s, { sky: ['#5a6a9a', '#c8b8d0', '#fff0e8'], sun: [0.3, 0.12], ground: ['#e0e4f0', '#a8b0cc', '#d8d4e4'] });
        // a lead of open water across the ice
        face(b, P, [[-6000, 0.4, 380], [6000, 0.4, 380], [6000, 0.4, 500], [-6000, 0.4, 500]], q => vfade(b, q, '#0e1a30', '#1e3054', '#4a5a80'));
        const sp = [60, 0, 450], spq = P.proj(sp);
        let plates = [];
        if (spq) {
          const ss = sz(P, spq, 100, 200), wl = spq[1] - 34 * ss;
          b.save(); b.beginPath(); b.rect(-X * 2, -Y * 2, X * 4, wl + Y * 2); b.clip();
          dino(b, spq[0], spq[1] + 30 * ss * (1 - rise(u, 0.6, 1.4)), ss, 'stego', { dir: -1, walk: s * 2, eye: 1 });
          b.restore();
          ringOnWater(b, P, sp, s);
          const D = DINO.stego;
          for (const i of [1, 3, 5]) { const w = 0.12 + i * 0.12, pl = curve(D.body[1], D.body[2], D.body[4], w), hgt = 46 * sin(PI * (w + 0.06)) + 12; plates.push([spq[0] - pl[0] * ss, spq[1] + 30 * ss * (1 - rise(u, 0.6, 1.4)) + (pl[1] - hgt) * ss]); }
        }
        const pp = P.proj([-300, 0, 600]);
        if (pp) { const s2 = sz(P, pp, 150, 240); dino(b, pp[0], pp[1], s2, 'para', { dir: 1, jaw: gate(u, 0.4, 0.6, 1.4, 1.7), eye: 1 }); roar(b, pp[0] + 130 * s2, pp[1] - 200 * s2, phase(u, 0.45, 2.0), '#c8c8d8', 0.9, 0.9); }
        // the fog bank, parting from the middle as the horn blows
        const part = rise(u, 0.6, 2.0);
        for (let i = 0; i < 14; i++) { const side = i % 2 ? 1 : -1, x = side * (60 + 140 * (i >> 1)) + side * part * (500 + 200 * noise(i + 460)), q = P.proj([x, 30 + 50 * noise(i + 461), 260 + 200 * noise(i + 462)]); if (q) { b.save(); b.globalAlpha *= 0.85 * (1 - part * 0.7); cloud(b, q[0], q[1], P.f * 0.9 / q[2] * (1 + noise(i + 463)), '#ffffff', '#b8c0d8', white, 0.3); b.restore(); } }
        // the boots hop the plates on the beat
        const hopT = [1.8, 2.4, 3.0, 3.6], start = P.proj([-170, 50, 360]), end = P.proj([280, 50, 360]);
        if (start && end && plates.length === 3) {
          const stops = [start, ...plates.map(p => [p[0], p[1] - 10]), end];
          const idx = clamp(hopT.findIndex(h => u < h), -1, 3), seg2 = idx < 0 ? 3 : idx, a0 = seg2 === 0 ? 0 : hopT[seg2 - 1], a1 = hopT[seg2];
          const w = idx < 0 ? 1 : clamp((u - (seg2 === 0 ? 1.2 : a0)) / (a1 - (seg2 === 0 ? 1.2 : a0)), 0, 1), A = stops[seg2], B = stops[seg2 + 1];
          const sc2 = sz(P, P.proj([0, 0, 400]) || [0, 0, 400], 84, 82);
          for (let j = 0; j < 2; j++) { const off = (j ? 1 : -1) * 22 * sc2; const p = curve(A, [lerp(A[0], B[0], 0.5), min(A[1], B[1]) - 120], B, ease(w)); at[j] = [p[0] + off, p[1] - 6 * sc2]; az[j] = sc2; }
        }
      } else if (k === 3) {     // the green one leaps a crevasse with them aboard; the pink one charges through a wall
        const sub = u < 2.2;
        if (sub) {
          P = aim([0, 100, -80], [0, 20, 500], 0.03 * sin(u), { f });
          iceWorld(b, P, X, Y, s, { sky: ['#2a3e78', '#a8a0d0', '#ffe4d0'], sun: [-0.4, 0.08] });
          // the crevasse runs across the view between z 300 and 520: a dark slot, the far wall's lit lip, the near lip rimmed
          face(b, P, [[-3000, 0.3, 300], [3000, 0.3, 300], [3000, 0.3, 520], [-3000, 0.3, 520]], q => vfade(b, q, '#010308', '#06142a', '#1a3a64'));
          for (let i = -10; i < 10; i++) {
            const x0 = i * 240, x1 = x0 + 240, j0 = 14 * noise(i + 470), j1 = 14 * noise(i + 471);
            face(b, P, [[x0, 0.4, 520 + j0], [x1, 0.4, 520 + j1], [x1, 0.4, 490 + j1], [x0, 0.4, 490 + j0]], q => vfade(b, q, '#4a7ab0', '#9cc8ec', '#e8f6ff'));
            seg(b, P, [x0, 1, 520 + j0], [x1, 1, 520 + j1], rgba(white, 0.9), 2.5);
            seg(b, P, [x0, 1, 300 + 12 * noise(i + 472)], [x1, 1, 300 + 12 * noise(i + 473)], rgba(white, 0.95), 3);
          }
          add(b, () => { for (let i = 0; i < 50; i++) { const d = frac(noise(i + 474) + s * 0.15), q = P.proj([(noise(i + 475) - 0.5) * 1400, -40 + 120 * d, 410]); if (q) disc(b, q[0], q[1], 1.5 + 1.5 * noise(i + 476), rgba(iceH, 0.5 * (1 - d))); } });
          const w = rise(u, 0.2, 1.8), rp = [lerp(-300, 260, w), 140 * sin(PI * w), lerp(220, 620, w)], q = P.proj(rp);
          if (q) {
            const s2 = sz(P, q, 120, 190);
            dino(b, q[0], q[1], s2, 'raptor', { dir: 1, walk: s * 6, lean: -0.3 * cos(PI * w), eye: 1 });
            const back = [q[0] - 40 * s2, q[1] - 166 * s2];
            for (let j = 0; j < 2; j++) { at[j] = [back[0] + (j ? 26 : -26) * s2, back[1]]; az[j] = s2 * 0.75; ang[j] = -0.3 * cos(PI * w); }
            if (w > 0.95) puffs(b, q[0], q[1], 120 * s2, phase(u, 1.8, 2.4), 470, '#f0f4ff');
          }
        } else {
          const v = u - 2.2;
          P = aim([0, 46, -120], [0, 60, 900], 0, { f });
          iceWorld(b, P, X, Y, s, { sky: ['#2a3e78', '#a8a0d0', '#ffe4d0'], sun: [-0.4, 0.08] });
          const items = [], hit = 0.9, br = phase(v, hit, hit + 1.2);
          const dp = [0, 0, lerp(1300, 60, rise(v, 0, 1.9))];
          if (br <= 0) faceItem(items, b, P, boxFaces([-260, 260, 0, 240, 330, 370], '#a8d4f0', { a: 0.88 }), { glass: true });
          items.push({ d: depthKey(P, dp), draw: () => { const q = P.proj(dp); if (q) dino(b, q[0], q[1], sz(P, q, 120, 200), 'tri', { dir: -1, walk: s * 6, eye: 1, lean: 0.05 }); } });
          paint(items);
          if (br > 0) for (const sd of SHARDS) { const p = P.proj([sd.x + sd.vx * br, sd.y + sd.vy * br - 400 * br * br, 330 + sd.vz * br * 0.5]); if (p) { const r = P.f * sd.r / p[2]; b.save(); b.translate(p[0], p[1]); b.rotate(sd.sp * br); poly(b, [[0, -r], [r * 0.7, 0], [0, r], [-r * 0.6, 0]], fade(b, 0, -r, 0, r, iceH, ice, iceD), rgba(white, 0.6), 1); b.restore(); } }
          const bq = P.proj([0, 80, lerp(1400, 140, rise(v, 0.2, 2.0))]);
          if (bq) for (let j = 0; j < 2; j++) { const s2 = P.f * 84 / bq[2] / 82; at[j] = [bq[0] + (j ? 30 : -30) * s2, bq[1] - 10 * s2]; az[j] = s2; }
        }
      } else if (k === 4) {     // soldiers break out of ice pillars; the five hold them off in a ring
        const C0 = [0, 0, 600], an = -PI / 2 + 0.5 * u - 0.2;
        P = aim([C0[0] + 250 * cos(an), 70, C0[2] + 250 * sin(an)], [0, 40, 600], 0, { f });
        iceWorld(b, P, X, Y, s, { sky: ['#1a2a5a', '#6a7ab0', '#d8d0e8'], ground: ['#d0d8ec', '#8a98c0', '#5a6a98'], sun: [-1.0, 0.04], sunA: 0.6 });
        const items = [];
        for (const [i, pl] of PILLARS.entries()) { const crack = rise(u, 0.3 + (i % 8) * 0.12, 0.9 + (i % 8) * 0.12); faceItem(items, b, P, shardFaces(pl.x, pl.z, pl.r * (1 - 0.3 * crack), pl.h * (1 - 0.35 * crack), 480 + i * 3, '#a8cce8', { a: 0.85 }), { glass: true }); }
        const hits = [1.2, 1.8, 2.4, 3.0, 3.6, 4.2];
        for (let i = 0; i < 8; i++) {
          const pl = PILLARS[i * 2], w = rise(u, 0.4 + i * 0.12, 2.2 + i * 0.12), ht = hits[i % 6] + (i > 5 ? 0.3 : 0), fl = rise(u, ht, ht + 0.6);
          const p = [lerp(pl.x, pl.x * 0.45, w) + pl.x * 0.4 * fl, 0, lerp(pl.z, C0[2] + (pl.z - C0[2]) * 0.45, w) + (pl.z - C0[2]) * 0.4 * fl];
          items.push({ d: depthKey(P, p), draw: () => { const q = P.proj(p); if (q) zorima(b, q[0], q[1], sz(P, q, 46, 200), { ph: s * 1.3 + i * 0.3, frozen: 1 - rise(u, 0.3 + i * 0.12, 1.2 + i * 0.12), fall: fl, dir: i % 2 ? 1 : -1, a: 1 - rise(u, ht + 0.4, ht + 1.0) }); } });
        }
        for (let j = 0; j < 5; j++) {
          const a2 = j / 5 * tau + 0.3, p = [C0[0] + 70 * cos(a2), 0, C0[2] + 70 * sin(a2)];
          items.push({ d: depthKey(P, p), draw: () => { const q = P.proj(p); if (q) { const scr = P.proj([C0[0] + 140 * cos(a2), 0, C0[2] + 140 * sin(a2)]), dir = scr && scr[0] > q[0] ? 1 : -1; ranger(b, q[0], q[1], sz(P, q, 46, 215), j, { pose: (floor(u / BEAT) + j) % 2 ? 'punch' : 'kick', ph: frac(u / BEAT), dir }); } } });
        }
        paint(items);
        boot3 = [0, 1].map(j => [C0[0] + (j ? 16 : -16), 60 + 6 * sin(s * 3 + j), C0[2]]);
        ang = [0.2 * sin(s * 2), -0.2 * sin(s * 2)];
      } else if (k === 5) {     // the ice monster freezes one boot solid; the T-rex's roar thaws it
        P = aim([0, 70, -420], [0, 160, 1000], 0, { f });
        iceWorld(b, P, X, Y, s, { sky: SKIES.polar, ground: ['#bcd4ea', '#5a7aa0', '#243a5e'], stars: 0.7, rim: '#cfe4ff', ridge: ['#8aa8cc', '#3a5a84', '#14243e'], hazeC: '#7a9cc4' });
        const hs = wide ? 0.95 : 0.8, hx = X * 0.4, hy = Y * 0.9, recoil = rise(u, 3.0, 3.8);
        hyogakki(b, hx + 40 * recoil, hy, hs, { t: s, eye: 1 - 0.5 * recoil });
        const mouth = [hx + 40 * recoil, hy - 370 * hs];
        const freeze = rise(u, 1.0, 1.4), thaw = rise(u, 3.0, 3.7), drop = rise(u, 1.3, 1.7) * (1 - rise(u, 3.6, 4.6));
        const base0 = [-X * 0.12, -Y * 0.05], base1 = [-X * 0.32, -Y * 0.1];
        at[0] = [base0[0] + 8 * sin(s * 2), lerp(base0[1], Y * 0.42, drop)]; at[1] = [base1[0], base1[1] + 10 * sin(s * 2.4)];
        az = [wide ? 3.4 : 2.8, wide ? 3.4 : 2.8];
        ang = [0.4 * drop, 0.15 * sin(s * 2)];
        breath(b, mouth[0], mouth[1], at[0][0], at[0][1], rise(u, 0.5, 1.1) * (1 - rise(u, 1.6, 2.0)), s, 490);
        const rq = P.proj([lerp(-1100, -430, rise(u, 1.6, 2.6)), 0, 420]);
        if (rq) { const s2 = sz(P, rq, 190, 260); dino(b, rq[0], rq[1], s2, 'rex', { dir: 1, walk: s * 5 * (1 - rise(u, 2.5, 2.7)), jaw: gate(u, 2.7, 2.85, 3.3, 3.6), eye: 1.2 }); roar(b, rq[0] + 170 * s2, rq[1] - 230 * s2, phase(u, 2.75, 4.0), TEAM[RED].c, 0.9, 1.1); if (thaw > 0 && thaw < 1) add(b, () => { const R = hypot(at[0][0] - rq[0], at[0][1] - rq[1]) * thaw * 1.3; ring(b, rq[0] + 170 * s2, rq[1] - 230 * s2, R, rgba(amberH, 0.7 * (1 - thaw)), 10); glow(b, at[0][0], at[0][1], 260, amber, 0.6 * (1 - thaw)); }); }
        // the ice block round the frozen boot, melting with drips and steam
        const blk = freeze * (1 - thaw);
        if (blk > 0) {
          tails[0] = null;
          c.save(); c.globalAlpha *= blk;
          const r = 70 * az[0] * 0.55, p = at[0];
          poly(c, [[p[0] - r, p[1] - r * 0.8], [p[0] + r * 0.9, p[1] - r], [p[0] + r, p[1] + r * 0.8], [p[0] - r * 0.9, p[1] + r]], fade(c, p[0] - r, p[1] - r, p[0] + r, p[1] + r, rgba(iceH, 0.75), rgba(ice, 0.55), rgba(iceD, 0.7)), rgba(white, 0.8), 2);
          line(c, [[p[0] - r * 0.6, p[1] - r * 0.5], [p[0] + r * 0.2, p[1] - r * 0.7]], rgba(white, 0.7), 3);
          c.restore();
        }
        if (thaw > 0 && thaw < 1) { for (let i = 0; i < 12; i++) { const d = frac(noise(i + 500) + s * 1.2); disc(c, at[0][0] + (noise(i + 501) - 0.5) * 80, at[0][1] + d * 90, 2.5, rgba(iceH, 0.8 * (1 - d))); } puffs(c, at[0][0], at[0][1] - 20, 90, thaw, 510, '#f4f8ff'); }
        motes(b, X, Y, s, 120, white, 0.5, 520, 0.9, 0.8);
      } else if (k === 6) {     // a little restaurant: five strangers argue over the boots, then nod and stand
        P = aim([40 * sin(u * 0.3), 74, 150], [0, 50, 400], 0, { f: f * 0.9 });
        b.fillStyle = '#1a0e08'; b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
        face(b, P, [[-340, 0, -300], [340, 0, -300], [340, 0, 600], [-340, 0, 600]], q => vfade(b, q, '#6a3a1a', '#8a5a2a', '#4a2a12'));
        face(b, P, [[-340, 0, 600], [340, 0, 600], [340, 300, 600], [-340, 300, 600]], q => vfade(b, q, '#5a3418', '#a0683a', '#d8a060'));
        for (const sx of [-1, 1]) face(b, P, [[sx * 340, 0, -300], [sx * 340, 0, 600], [sx * 340, 300, 600], [sx * 340, 300, -300]], q => vfade(b, q, '#3a2210', '#7a4a24', '#a8743e'));
        // two windows onto a snowy evening street
        for (const wx of [-260, 90]) { const q = face(b, P, [[wx, 110, 599], [wx + 170, 110, 599], [wx + 170, 260, 599], [wx, 260, 599]], qq => vfade(b, qq, '#1a2a4a', '#3a5a86', '#8aa8cc')); if (q) { b.save(); b.beginPath(); for (const p of q) b.lineTo(p[0], p[1]); b.closePath(); b.clip(); motes(b, X, Y, s, 60, white, 0.7, 530 + wx, 0.6, 0.7); b.restore(); line(b, [...q, q[0]], '#2a160a', 4); } }
        for (const lx of [-160, 0, 160]) { const q = P.proj([lx, 250, 360]); if (q) { line(b, [[q[0], -Y * 1.2], [q[0], q[1]]], '#1a0e06', 1.5); add(b, () => glow(b, q[0], q[1] + 10, 240, '#ffb860', 0.5)); disc(b, q[0], q[1], P.f * 14 / q[2], fade(b, q[0], q[1] - 10, q[0], q[1] + 10, '#fff0c0', '#e8a040', '#8a4a10')); } }
        const items = [];
        faceItem(items, b, P, boxFaces([-140, 140, 60, 72, 260, 400], '#8a5228', { top: '#b07038' }));
        for (const [lx, lz] of [[-130, 270], [130, 270], [-130, 390], [130, 390]]) faceItem(items, b, P, boxFaces([lx - 6, lx + 6, 0, 60, lz - 6, lz + 6], '#4a2a12'));
        const seats = [[-90, 420], [0, 430], [90, 420], [-190, 330], [190, 330]], nod = rise(u, 2.3, 2.8), stand = rise(u, 2.8, 3.4);
        for (let j = 0; j < 5; j++) { const p = [seats[j][0], 0, seats[j][1]]; items.push({ d: depthKey(P, p) + (j < 3 ? 0 : -400), draw: () => { const q = P.proj(p); if (q) civ(b, q[0], q[1] + (1 - stand) * 40 * sz(P, q, 1, 1), sz(P, q, 120, 215), tint(TEAM[j].civ, '#d8c8b0', 0.25), { pose: nod > 0.3 ? 'nod' : 'bicker', ph: u * 1.4 + j * 0.3, head: nod > 0.3 ? 0.2 * sin(u * 9) * (1 - stand) : 0, hair: j === 4 ? '#5a2a1a' : HAIR }); } }); }
        paint(items);
        const go = rise(u, 3.3, 4.2), tq = P.proj([0, 84, 330]), door = P.proj([320, 120, 160]);
        if (tq && door) for (let j = 0; j < 2; j++) { const s2 = P.f * 84 / tq[2] / 82, p = curve([tq[0] + (j ? 26 : -26) * s2, tq[1] - 34 * rise(u, 2.9, 3.3) * s2 * 3], [lerp(tq[0], door[0], 0.5), tq[1] - 200], door, ease(go)); at[j] = p; az[j] = s2 * (1 + 0.6 * go); ang[j] = 0.1 * sin(s * 3 + j); }
      } else if (k === 7) {     // the amber river down a glacier canyon; a grey figure on the ridge watches and turns away
        P = aim([40 * sin(u * 0.3), 210, -300], [0, 20, 1500], -0.02, { f });
        sky(b, X, Y, P, SKIES.gold, { sun: [0.05, 0.03], sunC: '#ffb870', t: s, sunR: 900 });
        ridge(b, P, X, 0.004, 0.05, 51, ['#ffd0a0', '#8a5a6a', '#2a1e34'], { rim: '#ffe8c8', peak: true });
        ground(b, P, ['#a87a80', '#8a6a7a', '#e8b890'], 90000, -420);
        haze(b, X, P, '#ffc890', 0.7, 140);
        // the canyon floor up to the lip of the falls, and its two walls
        face(b, P, [[-330, 0, -600], [330, 0, -600], [330, 0, 1700], [-330, 0, 1700]], q => vfade(b, q, '#efe6f0', '#b0a6c8', '#8a84b0'));
        for (let i = 9; i >= 0; i--) for (const sx of [-1, 1]) { const z0 = -500 + i * 230, z1 = z0 + 230, x0 = sx * (300 + 20 * noise(i + 540)), h0 = 440 + 120 * noise(i + 541 + sx), h1 = 440 + 120 * noise(i + 542 + sx); face(b, P, [[x0, 0, z0], [x0, 0, z1], [x0 + sx * 90, h1, z1], [x0 + sx * 90, h0, z0]], q => vfade(b, q, '#3a3458', sx < 0 ? '#d8b0a8' : '#8a7aa0', '#fff0e0')); seg(b, P, [x0 + sx * 90, h0, z0], [x0 + sx * 90, h1, z1], rgba('#fff4e0', 0.7), 2); }
        // the river: molten amber winding down the floor to the lip, where it pours over in a glowing mist
        const RV = [];
        for (let i = 0; i <= 24; i++) { const v = i / 24; RV.push([80 * sin(v * 6 + 1) * (1 - 0.6 * v), 2 + 3 * v, lerp(-300, 1700, v)]); }
        for (let i = RV.length - 2; i >= 0; i--) { const A = RV[i], B = RV[i + 1], w = 90; face(b, P, [[A[0] - w, A[1], A[2]], [A[0] + w, A[1], A[2]], [B[0] + w, B[1], B[2]], [B[0] - w, B[1], B[2]]], q => vfade(b, q, amberD, i % 2 ? amber : light(amber, 0.12), amberH)); }
        add(b, () => {
          for (let i = 0; i < 160; i++) { const v = frac(noise(i + 550) + s * 0.22), j = min(23, floor(v * 24)), A = RV[j], B = RV[j + 1], w = frac(v * 24), q = P.proj([lerp(A[0], B[0], w) + (noise(i + 551) - 0.5) * 150, lerp(A[1], B[1], w) + 2, lerp(A[2], B[2], w)]); if (q) disc(b, q[0], q[1], 1.5 + 2.5 * noise(i + 552), rgba(i % 4 ? amberH : white, 0.8)); }
          const lp = P.proj([0, 10, 1700]); if (lp) { glow(b, lp[0], lp[1], 420, ember, 0.6); for (let i = 0; i < 40; i++) { const d = frac(noise(i + 553) + s * 0.4); disc(b, lp[0] + (noise(i + 554) - 0.5) * 260, lp[1] - d * 120, 3 + 6 * d, rgba('#ffe8c0', 0.3 * (1 - d))); } }
          for (let i = 0; i < RV.length; i += 3) { const q = P.proj(RV[i]); if (q) glow(b, q[0], q[1], P.f * 160 / q[2], ember, 0.25); }
        });
        // the watcher: grey, no colour, on the left rim
        const wq = P.proj([-430, 540, 900]);
        if (wq) { const turnU = rise(u, 3.2, 4.4); person(b, wq[0], wq[1], sz(P, wq, 80, 215), { body: '#4a4a52', leg: '#3a3a40', helm: '#6a6a72', ranger: true, suit: 1, a: 0.9 * (1 - rise(u, 4.4, 5.2)), head: -0.3 * turnU, pose: 'stand' }); add(b, () => glow(b, wq[0], wq[1] - sz(P, wq, 80, 215) * 120, 120, '#c8ccd4', 0.25 * (1 - rise(u, 4.4, 5.2)))); }
        const v = rise(u, 0.2, 5.2) * 23.9, j = min(23, floor(v)), w = v - j, A = RV[j], B = RV[j + 1];
        boot3 = [0, 1].map(jj => [lerp(A[0], B[0], w) + (jj ? 34 : -34), lerp(A[1], B[1], w) + 30 + 6 * sin(s * 4 + jj) - 300 * rise(u, 5.0, 5.4), lerp(A[2], B[2], w)]);
        ang = [0.25 * sin(s * 2.2), -0.25 * sin(s * 2.4)];
      } else {                  // up a column of warm light into the night
        P = aim([0, 80, -400], [0, 140 + 900 * rise(u, 0, 5.4), 600], 0, { f });
        iceWorld(b, P, X, Y, s, { sky: SKIES.night, stars: 1, ground: ['#a8c0dc', '#3a5a84', '#14243e'], ridge: ['#6a8ab0', '#2a4a70', '#0e1e34'], rim: '#cfe4ff', hazeC: '#4a6a90', moon: [0.6, 0.4] });
        const items = [];
        for (const [i, r] of FIELD.entries()) faceItem(items, b, P, shardFaces(r.x, r.z, r.r, r.h, 560 + i * 5, '#8ab0d8', { a: 0.9 }), { glass: true, fog: ['#1a2a4a', 1000, 3600] });
        paint(items);
        const cb = P.proj([0, 0, 600]), ct = P.proj([0, 3000, 600]);
        if (cb && ct) add(b, () => { const w = P.f * 60 / cb[2]; poly(b, [[cb[0] - w, cb[1]], [cb[0] + w, cb[1]], [ct[0] + w * 0.4, ct[1]], [ct[0] - w * 0.4, ct[1]]], fade(b, 0, cb[1], 0, ct[1], rgba(amberH, 0.8), rgba(amber, 0.35), rgba(amber, 0))); glow(b, cb[0], cb[1], w * 6, amber, 0.6); for (let i = 0; i < 90; i++) { const v = frac(noise(i + 570) + s * 0.3); const q = P.proj([(noise(i + 571) - 0.5) * 100, v * 2400, 600]); if (q) disc(b, q[0], q[1], 1.5 + 2 * noise(i + 572), rgba(amberH, 0.8 * (1 - v))); } });
        const up = rise(u, 0.3, 6);
        boot3 = [0, 1].map(j => [(j ? 24 : -24) + 6 * sin(s * 3 + j), 60 + 1700 * up, 600]);
        ang = [0.4 * sin(s * 1.6), -0.4 * sin(s * 1.6)];
        motes(b, X, Y, s, 160, white, 0.6, 580, 0.9, 0.9);
      }

      // world positions to the screen
      if (boot3 && P) for (let j = 0; j < 2; j++) { const q = P.proj(boot3[j]); if (q) { at[j] = [q[0], q[1]]; az[j] = P.f * bootW / q[2] / 82; } }
      for (let j = 0; j < 2; j++) {
        if (!at[j]) { place(boots[j], 0, 0, 0.01, 0, 0); continue; }
        const zz = clamp(az[j], 0.15, 6);
        if (!tails[j] && k !== 5) bootGlow(c, at[j], zz, s, ba[j] * 0.9);
        else if (k === 5) bootGlow(c, at[j], zz, s, j === 0 ? 0.6 * rise(s - ACT2[5], 3.0, 3.8) + 0.3 : 0.9);
        place(boots[j], at[j][0], at[j][1], zz, ang[j], ba[j]);
      }
      meter(c, X - (wide ? 170 : 120), -Y + (wide ? 90 : 80), wide ? 0.8 : 0.62, 0.4 + 0.4 * phase(s, 0, 42), rise(s, 0, 0.6) * (1 - rise(s, 42.6, 43.2)), s);
      dips(c, X, Y, s, ACT2.slice(1, -1));
      jawWipe(c, X, Y, 1 - rise(s, 0, 0.6) + rise(s, 43.3, 44), s);
    }));
    return job.stop;
  }
  function ringOnWater(b, P, p, t) {
    for (let j = 0; j < 3; j++) { const r = 40 + frac(t * 0.6 + j / 3) * 160; space.ringOn(b, P, p[0], p[2], r, rgba(white, 0.35 * (1 - frac(t * 0.6 + j / 3))), 2, 1, 32); }
  }

  // ================================= ACT 3: Thaw of the Glacier (46 s) =================================
  // A glacier basin at night, the robot standing in the ice; Kaos's eye opens in the far cliff and frost climbs the robot
  // from the ice while the ice monster watches; the five and the T-rex come; the boot trims fly in, split and lock on
  // two big stomps, each sending a ring of amber across the ice, and the brave melts the frost from the feet up; the five
  // dance round the robot and it taps a foot on the beat; the ice monster cracks and shatters into snow that turns to
  // warm sparks; Red fires one shot into the sky and it opens into one slow golden burst; the T-rex roars and several
  // unseen roars answer from the dark; Red drops his helmet to grin hello while the others keep theirs on and shake
  // their heads; the meter flies into the key, the marks light and the key's teeth close one last time.
  const RH = 520, lockA = 17.0, lockT = 18.2;
  const RIM3 = Array.from({ length: 40 }, (_, i) => { const an = i / 40 * tau; return { an, r: 1700 + 200 * noise(i + 600), h: 420 + 380 * noise(i + 601) }; });
  const CRY = Array.from({ length: 240 }, (_, i) => ({ y: -200 + 510 * noise(i + 610), x: (noise(i + 611) - 0.5), r: 8 + 14 * noise(i + 612), a: noise(i + 613) * tau }));
  function basin(b, P, X, Y, t, o = {}) {
    sky(b, X, Y, P, o.sky || SKIES.night, { stars: o.stars ?? 1, t, moon: [0.9, 0.42] });
    ground(b, P, o.ground || ['#a8c4e0', '#4a6a94', '#1a2a48']);
    // the ring of ice cliffs round the basin
    for (let i = 0; i < RIM3.length; i++) {
      const A = RIM3[i], B = RIM3[(i + 1) % RIM3.length];
      const pa = [A.r * cos(A.an), 0, A.r * sin(A.an)], pb = [B.r * cos(B.an), 0, B.r * sin(B.an)];
      face(b, P, [pa, pb, [pb[0], B.h, pb[2]], [pa[0], A.h, pa[2]]], q => vfade(b, q, '#0e1e3a', i % 2 ? '#3a6494' : '#2e5684', '#bcdcf4'));
      seg(b, P, [pa[0], A.h, pa[2]], [pb[0], B.h, pb[2]], rgba('#e8f6ff', 0.5), 1.5);
    }
    haze(b, X, P, o.hazeC || '#5a7aa4', 0.45, 70);
    // meltwater channels across the ice, glowing amber once the thaw has started
    if (o.melt > 0) add(b, () => { for (let i = 0; i < 9; i++) { const an = i / 9 * tau + 0.2, pts = []; for (let j = 0; j < 7; j++) { const r = 90 + j * 70 * o.melt; pts.push([r * cos(an + 0.35 * sin(j * 1.3 + i)), 1, r * sin(an + 0.35 * sin(j * 1.3 + i))]); } const q = projAll(P, pts); if (q) { line(b, q, rgba(amber, 0.14 * o.melt), 8); line(b, q, rgba(amberH, 0.22 * o.melt), 1.2); } } });
  }
  // Frost on the robot, in its own frame (x, y, zz, roll): crystals between the melt line (rising from the feet) and the
  // frost line (climbing from the feet), both in robot art units from its centre (feet at 312, head at -200).
  function robotFrost(c, x, y, zz, roll, frostTop, meltTop, t) {
    if (frostTop >= meltTop) return;
    c.save(); c.translate(x, y); c.rotate(roll); c.scale(zz, zz);
    for (const cr of CRY) {
      if (cr.y < frostTop || cr.y > meltTop) continue;
      const wdt = cr.y > 120 ? 70 : cr.y > -40 ? 105 : 60, px = cr.x * 2 * wdt, py = cr.y;
      c.globalAlpha = 0.85;
      glow(c, px, py, cr.r * 3, frost, 0.45);
      for (let j = 0; j < 3; j++) { const an = cr.a + j * PI / 3; line(c, [[px - cos(an) * cr.r, py - sin(an) * cr.r], [px + cos(an) * cr.r, py + sin(an) * cr.r]], rgba(white, 0.95), 2.2); line(c, [[px + cos(an) * cr.r * 0.5, py + sin(an) * cr.r * 0.5], [px + cos(an + 0.5) * cr.r * 0.8, py + sin(an + 0.5) * cr.r * 0.8]], rgba(iceH, 0.8), 1.2); }
    }
    c.globalAlpha = 1;
    // the edge of the frost, a pale band where it is still climbing
    c.save(); c.globalCompositeOperation = 'lighter';
    line(c, [[-110, frostTop], [110, frostTop]], rgba(iceH, 0.4), 3);
    if (meltTop < 312) { line(c, [[-110, meltTop], [110, meltTop]], rgba(amberH, 0.7), 4); glow(c, 0, meltTop, 160, amber, 0.5); }
    c.restore();
    c.restore();
  }
  async function land({ robot }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc;
    const frame = vector(root.SentaiRobot.render(33), -200, -223, 400, 560), boots = [bootPiece(sc, -1), bootPiece(sc, 1)];
    const key = vector(root.SentaiKeys.renderKey('kyoryuger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, kz = 0.42, keyAt = [-min(X - 110, 380), -Y + 210], f = wide ? 640 : 700;
    const S = { X, Y, wide, kp: keyAt, kz };

    await shoot(46000, safe('Act 3', (b, c, t) => {
      const fadeOut = rise(t, 41.6, 46), show = 1 - fadeOut;
      b.globalAlpha = c.globalAlpha = show;
      const stomp = gate(t, lockA, lockA + 0.06, lockA + 0.3, lockA + 0.9) + gate(t, lockT, lockT + 0.06, lockT + 0.3, lockT + 1.0);
      const shake = stomp * 7 + gate(t, 26.6, 26.7, 27.0, 27.6) * 4;
      for (const ctx of [b, c]) ctx.translate(sin(t * 53) * shake, cos(t * 47) * shake);
      const melt = rise(t, lockA, lockT + 3), thawed = rise(t, lockT, lockT + 4);
      let P = null, robOn = true, roll = 0;
      const shot = t < 6 ? 0 : t < 13 ? 1 : t < 20 ? 2 : t < 25.2 ? 3 : t < 29 ? 4 : t < 33 ? 5 : t < 37 ? 6 : t < 41 ? 7 : 8;
      if (shot === 0) { const cr = rise(t, 0, 6), an = -1.9 + 0.4 * cr; P = aim([lerp(1550, 1050, cr) * cos(an), lerp(620, 240, cr), lerp(1550, 1050, cr) * sin(an)], [0, RH * 0.5, 0], 0.02 * (1 - cr), { f }); }
      else if (shot === 1) { const an = -1.5 + 0.06 * (t - 6); P = aim([1000 * cos(an), 200, 1000 * sin(an)], [0, RH * 0.55, 0], 0, { f }); }
      else if (shot === 2) { const an = -1.57 + 0.04 * (t - 13); P = aim([880 * cos(an), 120, 880 * sin(an)], [0, RH * 0.42, 0], 0, { f }); }
      else if (shot === 3) { const an = -1.57 + 0.22 * (t - 20); P = aim([820 * cos(an), 70, 820 * sin(an)], [0, RH * 0.5, 0], 0.03 * sin(t), { f }); }
      else if (shot === 4) { P = aim([-300, 160, -1000], [300, RH * 0.45, 200], 0, { f }); }
      else if (shot === 5) { const up = rise(t, 30.4, 31.4); P = aim([160, 60, -700], [0, lerp(RH * 0.5, RH * 1.6, up), 300], 0, { f }); }
      else if (shot === 6) { P = aim([0, 220, -1500], [0, RH * 0.45, 0], 0, { f }); }
      else if (shot === 7) { P = aim([0, 52, -150], [0, 46, 200], 0, { f }); robOn = false; }
      else { const an = -1.57, rr = 1250; P = aim([rr * cos(an), 280, rr * sin(an)], [0, RH * 0.5, 0], 0, { f }); }
      roll = P.roll;

      basin(b, P, X, Y, t, { melt: shot >= 2 ? melt : 0 });
      // Kaos's eye in the far cliff, from 6.5 s until the boots lock
      const eyeO = rise(t, 6.5, 8) * (1 - rise(t, lockT, lockT + 1.5));
      const ep = P.proj([0, 520, 1650]);
      if (ep && eyeO > 0) kaosEye(b, ep[0], ep[1], P.f * 220 / ep[2], eyeO, t);

      // the cast on the ice, far to near
      const items = [];
      const hp = [560, 0, 340], hShatter = phase(t, 26.6, 28.6);
      if (t < 29) items.push({ d: depthKey(P, hp), draw: () => { const q = P.proj(hp); if (q) { const s = sz(P, q, 440, 450); hyogakki(b, q[0], q[1], s, { t, crack: rise(t, 25.4, 26.6), shatter: hShatter, eye: 1 - 0.5 * thawed }); if (t > 7 && t < 12) breath(b, q[0], q[1] - 370 * s, q[0] - 500 * s, q[1] - 300 * s, gate(t, 7.5, 8.4, 11, 12), t, 620, 0.7); sparks(b, q[0], q[1] - 200 * s, 900 * s, hShatter, 260, 630, amberH, 1, 1); } } });
      const gp = [-380, 0, 160];
      if (t > 12.6) items.push({ d: depthKey(P, gp), draw: () => { const q = P.proj(gp); if (q) { const s = sz(P, q, 200, 260); dino(b, q[0], q[1], s, 'rex', { dir: 1, walk: t < 14.5 ? t * 5 : 0, jaw: gate(t, 33.3, 33.45, 34.0, 34.4) + gate(t, lockT, lockT + 0.1, lockT + 0.4, lockT + 0.8) * 0.6, eye: 1.2 }); roar(b, q[0] + 170 * s, q[1] - 230 * s, phase(t, 33.35, 35), TEAM[RED].c, 0.9, 1.2); } } });
      const hands = [];
      for (let j = 0; j < 5; j++) {
        let p;
        if (shot === 3) { const a2 = j / 5 * tau + (t - 20) * 0.5; p = [230 * cos(a2), 0, 230 * sin(a2)]; }
        else p = [(j - 2) * 90, 0, -230 - abs(j - 2) * 16];
        if (t < 13.2 && shot !== 7) continue;
        items.push({ d: depthKey(P, p), draw: () => {
          const q = P.proj(p);
          if (!q) return;
          const s = sz(P, q, 66, 215);
          let pose = 'stand', ph = 0, dir = 1;
          if (shot === 3) { pose = 'dance'; ph = t / (BEAT * 2) + j * 0.1; }
          else if (shot === 2 && t > 14 && t < lockT + 1.5) { pose = 'aim'; }
          else if (shot === 5 && j === RED) { pose = 'aim'; }
          else if (shot === 2 || shot === 5 || shot === 6) { pose = 'stand'; }
          const hand = ranger(b, q[0], q[1] + (shot === 2 ? (1 - rise(t, 13.2, 14.6)) * 0 : 0), s, j, { pose, ph, dir, a: shot === 2 ? rise(t, 13.2, 14.2) : 1 });
          if (hand && (pose === 'aim')) { revolver(b, hand[0], hand[1], s * 0.3, -1.5, { spin: shot === 5 ? 3 * ramp2(t, 29.6, 30.4) : 0 }); hands[j] = hand; }
        } });
      }
      paint(items);

      // the robot (from the start) in screen space, rolled with the camera, and on to the real robot at the end
      let mounts = null, zz = 1, rob = null;
      const feet = robOn ? P.proj([0, 0, 0]) : null;
      if (feet) {
        const zr = (RH / 540) * P.f / feet[2], bob = shot === 3 ? -5 * zr * pow(max(0, sin(t / BEAT * PI)), 8) : 0;
        const rp = rot([feet[0], feet[1] - 312 * zr + bob], roll);
        const fx = (m.e + 200 * m.a) / k - X, fy = (m.f + 223 * m.d) / k - Y, fz = m.a / k;
        const x = lerp(rp[0], fx, fadeOut), y = lerp(rp[1], fy, fadeOut);
        zz = lerp(zr, fz, fadeOut); roll = lerp(roll, 0, fadeOut);
        place(frame, x, y, zz, roll, rise(t, 0, 1.2));
        const off = q => { const r = rot([q[0] * zz, q[1] * zz], roll); return [x + r[0], y + r[1]]; };
        mounts = [off([-42, 286]), off([42, 286])];
        rob = { x, y, zz, roll, off };
        // frost climbs from 6.5 s (to the head by 12.5), the thaw rises from the feet once the boots lock
        const frostTop = lerp(312, -210, rise(t, 6.5, 12.5)), meltTop = lerp(312, -230, rise(t, lockA, lockT + 3.5));
        if (t > 6.5) robotFrost(c, x, y, zz, roll, frostTop, meltTop, t);
        // the foot taps on the beat while they dance
        if (shot === 3) { const ph = frac(t / (BEAT * 2)); puffs(c, mounts[1][0], mounts[1][1] + 30 * zz, 60 * zz, ph * 1.4, floor(t / (BEAT * 2)), '#dceefa'); }
      } else place(frame, 0, 0, 0.01, 0, 0);

      // the boot trims: in from off screen (13.5 s), held in front of the shins, split, lock on two stomps
      if (rob && t > 13.5 && t < 41) {
        const inU = rise(t, 13.5, 15.6), split = rise(t, 15.6, 16.4);
        const hold = [[rob.x - 60 * zz - 30, rob.y + 120 * zz + 4 * sin(t * 2)], [rob.x + 60 * zz + 30, rob.y + 120 * zz + 4 * cos(t * 2)]];
        const above = [[mounts[0][0] - 50 * zz, mounts[0][1] - 80 * zz], [mounts[1][0] + 50 * zz, mounts[1][1] - 80 * zz]];
        const from = [[-X * 1.3, -Y * 0.8], [X * 1.3, -Y * 0.9]];
        for (let j = 0; j < 2; j++) {
          const lk = j ? lockT : lockA, seat = rise(t, lk - 0.7, lk), done = t >= lk;
          let p;
          if (inU < 1) p = curve(from[j], [hold[j][0], -Y * 1.1], hold[j], ease(inU));
          else if (split < 1) p = hold[j];
          else p = done ? mounts[j] : mix(mix(hold[j], above[j], split), mounts[j], seat * seat);
          const bz = done ? zz : lerp(2.2, zz, rise(t, 15.6, lk));
          if (!done) bootGlow(c, p, bz, t, 0.9);
          place(boots[j], p[0], p[1], bz, done ? roll : roll + 0.25 * sin(t * 2 + j) * (1 - seat), 1);
          // the stomp: a ring of amber across the ice and sparks at the boot
          const st = phase(t, lk, lk + 1.6);
          if (st > 0 && st < 1) { const g = P.proj([j ? 30 : -30, 0, 0]); if (g) add(c, () => { c.save(); c.translate(g[0], g[1]); c.scale(1, 0.28); ring(c, 0, 0, 40 + 1600 * st, rgba(amberH, 0.8 * (1 - st)), 10); glow(c, 0, 0, 300 * (1 - st) + 60, amber, 0.7 * (1 - st)); c.restore(); }); sparks(c, mounts[j][0], mounts[j][1], 260 * zz + 60, st, 120, 640 + j * 50); }
        }
      } else if (t >= 41 && rob) { for (let j = 0; j < 2; j++) place(boots[j], mounts[j][0], mounts[j][1], zz, roll, 1); }
      else for (const g of boots) place(g, 0, 0, 0.01, 0, 0);

      // one shot into the sky, and its one slow golden burst
      const shotU = phase(t, 30.6, 31.3), burst = phase(t, 31.2, 33.6);
      if (hands[RED] && shotU > 0 && shotU < 1) add(c, () => { const h = hands[RED], top = [h[0] + 40, -Y * 1.3]; line(c, [h, mix(h, top, shotU)], rgba(amberH, 0.5), 18); line(c, [h, mix(h, top, shotU)], rgba(white, 0.95), 4); });
      if (shot === 5 && burst > 0 && burst < 1) {
        const bp = [60, -Y * 0.45];
        add(c, () => { glow(c, bp[0], bp[1], 400 + 500 * burst, amber, 0.55 * (1 - burst)); for (let i = 0; i < 180; i++) { const an = noise(i + 680) * tau, sp = 0.35 + 0.65 * noise(i + 681), d = 540 * sp * pow(burst, 0.45), p = [bp[0] + cos(an) * d, bp[1] + sin(an) * d * 0.8 + burst * burst * 220], q2 = [bp[0] + cos(an) * d * 0.82, bp[1] + sin(an) * d * 0.66 + burst * burst * 150]; line(c, [q2, p], rgba(i % 6 ? amberH : TEAM[i % 5].g, 0.85 * (1 - burst)), 1.5 + 1.5 * sp); disc(c, p[0], p[1], 2 + sp, rgba(white, 0.9 * (1 - burst))); } });
      }
      // more roars answer from the dark, without colour
      if (shot === 6) for (let i = 0; i < 6; i++) { const R = RIM3[(i * 7 + 3) % RIM3.length], q = P.proj([R.r * 0.9 * cos(R.an), R.h * 0.6, R.r * 0.9 * sin(R.an)]); if (q) roar(c, q[0], q[1], phase(t, 34.2 + i * 0.4, 35.8 + i * 0.4), null, 0.85, 0.5, 0.4); }
      // Red drops his helmet to say hello; the others keep theirs on and shake their heads
      if (shot === 7) {
        b.save(); full(b, X, Y, rgba('#05080e', 0.45)); b.restore();
        const cam = P;
        const order = [0, 1, 3, 4, 2];
        for (const j of order) {
          const p = [(j - 2) * 52, 0, j === RED ? 20 : 70 + abs(j - 2) * 10], q = cam.proj(p);
          if (!q) continue;
          const s = sz(cam, q, 60, 215);
          ranger(c, q[0], q[1], s, j, { pose: 'stand', unmask: j === RED ? rise(t, 37.6, 38.6) : 0, grin: j === RED, head: j === RED ? 0.05 * sin(t * 3) : 0.22 * sin((t - 38.8) * 8) * gate(t, 38.8, 39.0, 40.2, 40.6) });
        }
        if (gate(t, 37.6, 37.9, 38.4, 38.8) > 0) { const q = cam.proj([0, 54, 20]); if (q) add(c, () => glow(c, q[0], q[1] - 40, 160, amberH, 0.6 * gate(t, 37.6, 37.9, 38.4, 38.8))); }
      }
      motes(c, X, Y, t, 120, white, 0.5 * (1 - thawed), 650, 0.8, 0.8);
      motes(c, X, Y, t, 90, amberH, 0.45 * thawed, 660, -0.5, 0.8);

      // the meter fills to the top at the lock, and in the end flies into the key
      const mv = 0.8 + 0.2 * rise(t, lockA - 0.5, lockT);
      const home = phase(t, 41.2, 42.4), mHud = [X - (wide ? 170 : 120), -Y + (wide ? 90 : 80)], keyC = [keyAt[0], keyAt[1] + 10 * kz];
      if (t < 42.4) { const p = home > 0 ? curve(mHud, [lerp(mHud[0], keyC[0], 0.5), -Y * 1.1], keyC, ease(home)) : mHud; meter(c, p[0], p[1], lerp(wide ? 0.8 : 0.62, 0.12, ease(home)), mv, rise(t, 0.5, 1.2), t); }
      const keyA = rise(t, 40.8, 41.6) * show;
      place(key, ...keyAt, kz, 0, keyA);
      const settled = rise(t, 42.4, 42.8);
      if (settled > 0) {
        add(c, () => glow(c, ...keyC, 60 + 90 * gate(t, 42.4, 42.5, 42.9, 44), amber, settled * show));
        keyLight(c, keyAt, kz, t, TEAM.map((_, j) => gate(t, 42.6 + j * 0.15, 42.8 + j * 0.15, 44.4, 45.6) * 1.4), show);
        keyBite(c, keyAt, kz, gate(t, 42.6, 43.2, 43.6, 44.2), show);
      }
      const call = gate(t, 43.0, 43.3, 44.6, 45.2);
      if (call > 0) { c.save(); c.globalAlpha *= call; label(c, X > 650 ? min(X * 0.5, 420) : 0, X > 650 ? -Y * 0.55 : -Y * 0.62, 'KYORYUGER!', wide ? 56 : 46, amberH); c.restore(); }
      dips(c, X, Y, t, [6, 13, 20, 25.2, 29, 33, 37, 41]);
      jawWipe(c, X, Y, 1 - rise(t, 0, 0.7), t);
    })).finished;
    SUN = unit([0.6, 0.5, -0.6]);
  }

  const flight = { duration: 44000, wake: false, trail, land };
  themes.kyoryuger = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
