// Zyuohger (2016) — The Link Cube. Premise only (the first episode and the starting device): Earth and Zyuland, a
// world of animal people (Zyumans), are joined only by the Link Cube, a giant floating cube that needs six pieces, the
// King's Credentials, to work. A young animal researcher leading a wildlife tour drops the small white cube he was given
// as a child; the Link Cube pulls him through to Zyuland, where its four guardians (shark, lion, elephant, tiger) take him
// for a thief. The Deathgalien, alien hunters who play a death game with whole planets, call Earth their new playground:
// a coin multiplies into Moeba grunts, the forest burns, and a beaten player gets a "Continue" coin to rise giant. The
// Link Cube is hit, the guardians' cubes become cube-shaped Zyuoh Changers ("Instinct, awaken!"), the researcher's cube
// answers him and he becomes the eagle; cube animals unfold from cubes, and three stack into the cube king with a
// flaming sword. The Link Cube seals, and the four take human form to stay on Earth.
// Axel agreed to all of the suggested picks: main image A (the Link Cube joins the two worlds in all three acts; the part,
// 37 the core lens, is the light in its keyhole), with C (scene changes are a six-face cube turning to show the next
// shot on its next face), B only for things unfolding from cubes, and D (the death game's score) as one panel in Act 3;
// plus all 24 act options. Act 2 is set pieces, not a chase.
// The extra ranger is only hinted, with no colour or identity: a still shape on a far floating cube that is gone the
// next shot, a grey cube far off that half unfolds into an unknown shape and folds shut, and one square of the key's
// cube grid that stays dark while the rest light.
// Kept apart from Gaoranger (no sky island, herd or horns), Gekiranger (no spark beasts, eyes motif or claw slashes),
// Liveman (no habitats crossing the page) and Shinkenger (cubes and boxes, not folded paper). Scene changes are cube
// turns or soft dips, never flashes.
(function (root) {
  'use strict';
  const { themes, svgEl, pageLayer, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, mix, polar, line, poly, disc, fade, glow, theatre, box, ring, label, ease, frac,
    rgba, light, deep, curve, space } = root.SentaiKeyTurnKit.canvas;
  const { aim, face, vfade, paint, depthKey, farPoint, clipNear, area } = space;
  const { sin, cos, PI, min, max, hypot, abs, floor } = Math;
  const white = '#ffffff';

  // The five, on the key's marks left to right; the eagle (red) takes the middle mark and changes last.
  const TEAM = [
    { c: '#2f7fe0', g: '#7ab8ff', k: 'shark' },
    { c: '#f2b81c', g: '#ffe27a', k: 'lion' },
    { c: '#e0302a', g: '#ff7a5a', k: 'eagle' },
    { c: '#2fae4f', g: '#7af09a', k: 'elephant' },
    { c: '#e8ecf0', g: '#ffffff', k: 'tiger' }
  ];
  const RED = 2, GUARD = [0, 1, 3, 4];
  const green = '#1E7A3A', gold = '#F2C230', warm = '#fff0c8', ink = '#04120a', vio = '#7a3cc8', vioH = '#c8a0ff';
  const stone = '#4f9a80';
  const markAt = (x, y, z, i) => [x + z * (i - 2) * 22, y + z * 82];
  const emblemAt = (x, y, z) => [x - 2 * z, y - 34 * z];
  // The key's cube grid: fourteen small squares (key units, centred on the key's anchor); the last stays dark.
  const SQ = [[62, 118], [78, 118], [62, 134], [78, 134], [94, 134], [62, 150], [78, 150], [146, 118], [162, 118], [162, 134], [178, 118], [178, 134], [146, 150], [178, 150]]
    .map(([x, y]) => [x + 6.5 - 120, y + 6.5 - 106]);
  const DARK = 13;
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const full = (c, X, Y, col) => box(c, -X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6, col);
  const add = (c, fn) => { c.save(); c.globalCompositeOperation = 'lighter'; fn(); c.restore(); };
  // Every act's draw runs inside this: a frame that throws is skipped (and reported once) instead of stopping the act.
  // The extra restores only unwind the broken frame's saves; the canvas's pixel scale sits under the first save.
  function safe(name, draw) {
    let told = false;
    return (b, c, t) => {
      try { draw(b, c, t); } catch (e) {
        for (let i = 0; i < 48; i++) { b.restore(); c.restore(); }
        if (!told) { told = true; root.console?.warn?.('Zyuohger: skipped a frame in ' + name, e); }
      }
    };
  }

  // ---- 3D faces ----
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const addv = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cen3 = ps => { let x = 0, y = 0, z = 0; for (const p of ps) { x += p[0]; y += p[1]; z += p[2]; } return [x / ps.length, y / ps.length, z / ps.length]; };
  const tone = (col, k) => k > 1 ? light(col, min(0.85, k - 1)) : deep(col, clamp((1 - k) * 0.85, 0, 0.95));
  const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  let SUN = unit([-0.6, 0.5, -0.5]);
  // rotate a vector by roll (z), pitch (x) then yaw (y)
  function rotP(p, yaw, pitch = 0, roll = 0) {
    let [x, y, z] = p;
    if (roll) { const c0 = cos(roll), s0 = sin(roll); [x, y] = [x * c0 - y * s0, x * s0 + y * c0]; }
    if (pitch) { const c1 = cos(pitch), s1 = sin(pitch); [y, z] = [y * c1 - z * s1, y * s1 + z * c1]; }
    const c2 = cos(yaw), s2 = sin(yaw);
    return [x * c2 + z * s2, y, -x * s2 + z * c2];
  }
  // f: { p, col, ctr, em, emc, er, a }. o: { k, fog: [colour, near, far], rim, rimA }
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
      const k = max(o.amb ?? 0, (0.42 + 0.62 * max(0, dot3(n, SUN)) + 0.1 * n[1]) * (o.k ?? 1));
      let c1 = tone(f.col, k + 0.3), c2 = tone(f.col, k), c3 = tone(f.col, k - 0.34);
      if (o.fog) { const d = hypot(...sub(cen, P.pos)), u = clamp((d - o.fog[1]) / (o.fog[2] - o.fog[1]), 0, 0.92); c1 = tint(c1, o.fog[0], u); c2 = tint(c2, o.fog[0], u); c3 = tint(c3, o.fog[0], u); }
      if (f.a != null) { c.save(); c.globalAlpha *= f.a; }
      poly(c, q, A > 220 ? vfade(c, q, c1, c2, c3) : c2, (o.rim && A > 60) || (k > 0.8 && A > 120) ? rgba(o.rim || white, o.rimA ?? 0.22) : null, 1.2);
      if (f.a != null) c.restore();
      if (f.em > 0) { const m = P.proj(cen); if (m) add(c, () => glow(c, m[0], m[1], min(500, P.f * (f.er || 60) / m[2]), f.emc || f.col, f.em)); }
    }
  }
  // A box [x0, x1, y0, y1, z0, z1], with an optional xf on its corners.
  function boxFaces(bx, col, o = {}, out = []) {
    const xf = o.xf || (p => p), V = i => xf([i & 1 ? bx[1] : bx[0], i & 4 ? bx[3] : bx[2], i & 2 ? bx[5] : bx[4]]);
    const ctr = xf([(bx[0] + bx[1]) / 2, (bx[2] + bx[3]) / 2, (bx[4] + bx[5]) / 2]);
    for (const fc of [[0, 1, 5, 4], [3, 2, 6, 7], [2, 0, 4, 6], [1, 3, 7, 5], [4, 5, 7, 6], [0, 2, 3, 1]]) out.push({ p: fc.map(V), col: fc[0] === 4 && o.top ? o.top : col, ctr, a: o.a, em: o.em, emc: o.emc, er: o.er });
    return out;
  }
  // A cube of half-size h at ctr, turned by yaw and pitch.
  const cubeXf = (ctr, yaw, pitch = 0, roll = 0) => p => addv(ctr, rotP(sub(p, ctr), yaw, pitch, roll));
  const cubeFaces = (ctr, h, yaw, pitch, col, o = {}, out = []) => boxFaces([ctr[0] - h, ctr[0] + h, ctr[1] - h, ctr[1] + h, ctr[2] - h, ctr[2] + h], col, { ...o, xf: cubeXf(ctr, yaw, pitch, o.roll || 0) }, out);
  // A projected point list with the clipped points dropped; null when too few survive (guards clipped outlines).
  const projAll = (P, pts, need = 2) => { const out = []; for (const p of pts) { const q = P.proj(p); if (q) out.push(q); } return out.length >= need ? out : null; };
  // the faces of a face list that look at the camera, with their normals
  function facing(P, faces) {
    const out = [];
    for (const f of faces) {
      const cen = cen3(f.p);
      let n = unit(cross(sub(f.p[1], f.p[0]), sub(f.p[2], f.p[0])));
      if (f.ctr && dot3(n, sub(cen, f.ctr)) < 0) n = [-n[0], -n[1], -n[2]];
      if (dot3(n, sub(cen, P.pos)) < 0) out.push({ f, n, cen });
    }
    return out;
  }

  // ---- Skies, ground and haze ----
  const SKIES = {   // top, middle, horizon
    morning: ['#3a6ec0', '#90c4e8', '#f4ecc8'],
    smoke: ['#24141a', '#6a3428', '#e0803a'],
    zyu: ['#2e5ed0', '#6ad0d8', '#ffe2a0'],
    dusk: ['#1a1e4e', '#8a4a6a', '#f4a060'],
    clear: ['#2a5cc0', '#7ab4e8', '#eef4e0'],
    void: ['#020a06', '#06180e', '#0e2a18']
  };
  const skyMix = (A, B, u) => [0, 1, 2].map(j => tint(SKIES[A][j], SKIES[B][j], u));
  function skyBack(c, X, Y, P, cols, o = {}) {
    const hz = P ? P.horizon : 0;
    c.fillStyle = fade(c, 0, -Y * 1.8, 0, max(-Y * 1.2, min(Y * 1.6, hz + 40)), cols[0], cols[1], cols[2]);
    c.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    if (o.stars > 0) {
      c.save(); c.fillStyle = rgba(white, 0.8 * o.stars); c.beginPath();
      for (let i = 0; i < 200; i++) {
        const sx = (noise(i + 300) * 2 - 1) * X * 1.6, sy = -Y * 1.5 + noise(i + 301) * (Y * 1.3 + max(0, hz)), r = 0.5 + 1.4 * noise(i + 302);
        c.moveTo(sx + r, sy); c.arc(sx, sy, r, 0, tau);
      }
      c.fill(); c.restore();
    }
    if (o.sun && P) {
      const sp = farPoint(P, o.sun[0], o.sun[1]);
      if (sp) add(c, () => { glow(c, sp[0], sp[1], 1100, o.sunC || '#ffd8a0', 0.5); glow(c, sp[0], sp[1], 260, o.sunC || '#ffe8c0', 0.85); disc(c, sp[0], sp[1], o.sunR || 30, rgba('#fff8e8', 0.95)); });
      if (sp && o.rays) add(c, () => { for (let i = 0; i < 9; i++) { const an = PI * 0.25 + i * 0.12 + 0.03 * sin((o.t || 0) * 0.3 + i), L = Y * 3; poly(c, [sp, polar(...sp, an - 0.025, L), polar(...sp, an + 0.025, L)], rgba('#fff2c8', 0.05 * o.rays)); } });
    }
    if (o.clouds > 0 && P) {     // long soft clouds
      for (let i = 0; i < 12; i++) {
        const p = farPoint(P, (o.cloudAz ?? -1.6) + i * 0.3 + 0.06 * noise(i + 40), 0.05 + 0.16 * noise(i + 41));
        if (!p) continue;
        c.save(); c.globalAlpha *= o.clouds * (0.35 + 0.45 * noise(i + 42)); c.translate(p[0] + (o.drift || 0) * (0.2 + noise(i + 44) * 0.3), p[1]); c.scale(3 + 2.5 * noise(i + 43), 0.3);
        disc(c, 0, 0, 90, fade(c, 0, -90, 0, 90, rgba(o.cloudTop || white, 0.1), rgba(o.cloudC || '#fff4e0', 0.85), rgba(o.cloudTop || white, 0)));
        c.restore();
      }
    }
  }
  const flat = (c, P, cols, depth = 620) => fade(c, 0, P.horizon + depth, 0, P.horizon, cols[0], cols[1], cols[2]);
  function ground(c, P, cols, R = 60000, y = 0) {
    const cx = P.pos[0], cz = P.pos[2];
    face(c, P, [[cx - R, y, cz - R], [cx + R, y, cz - R], [cx + R, y, cz + R], [cx - R, y, cz + R]], flat(c, P, cols));
  }
  function haze(c, X, P, col, a = 0.6, h = 120) {
    if (a <= 0) return;
    const hz = P.horizon;
    c.save(); c.globalAlpha *= a;
    c.fillStyle = fade(c, 0, hz - h * 2.2, 0, hz + h, rgba(col, 0), rgba(col, 0.75), rgba(col, 0)); c.fillRect(-X * 1.8, hz - h * 2.2, X * 3.6, h * 3.2);
    c.restore();
  }
  // Drifting motes in screen space (pollen, embers, ash); v < 0 falls.
  function motes(c, X, Y, t, n, col, a, seed = 0, v = 1, size = 1) {
    if (a <= 0) return;
    c.save(); c.fillStyle = rgba(col, a); c.beginPath();
    for (let i = 0; i < n; i++) {
      const d = 0.3 + noise(i + seed + 2) * 0.7, x = -X * 1.2 + frac(noise(i + seed) + t * 0.012 * d + 0.05 * sin(t * 0.7 + i)) * X * 2.4;
      const y = -Y * 1.2 + frac(noise(i + seed + 1) - t * 0.03 * v * d) * Y * 2.4, r = (0.8 + 2.4 * d) * size;
      c.moveTo(x + r, y); c.arc(x, y, r, 0, tau);
    }
    c.fill(); c.restore();
  }
  // Little glowing squares drifting (the cube motif's particles).
  function sqMotes(c, X, Y, t, n, col, a, seed = 0, v = 1, size = 1) {
    if (a <= 0) return;
    add(c, () => {
      c.fillStyle = rgba(col, a); c.beginPath();
      for (let i = 0; i < n; i++) {
        const d = 0.3 + noise(i + seed + 2) * 0.7, x = -X * 1.2 + frac(noise(i + seed) + 0.04 * sin(t * 0.5 + i)) * X * 2.4;
        const y = -Y * 1.2 + frac(noise(i + seed + 1) - t * 0.02 * v * d) * Y * 2.4, r = (1.5 + 4 * d) * size;
        c.rect(x - r, y - r, r * 2, r * 2);
      }
      c.fill();
    });
  }

  // ---- The six-face cube turn (C): two shots on two faces of a cube that turns a quarter round. ----
  const OFF = [null, null];
  function offCtx(i, b) {
    const W = b.canvas.width, H = b.canvas.height;
    let o = OFF[i];
    if (!o || o.canvas.width !== W || o.canvas.height !== H) {
      const cv = root.document.createElement('canvas'); cv.width = W; cv.height = H;
      o = OFF[i] = cv.getContext('2d');
    }
    o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over';
    o.clearRect(0, 0, W, H);
    o.setTransform(b.getTransform());
    o.save();
    return o;
  }
  // u 0 to 1; dir 1 brings the next face in from the right, -1 from the left.
  function cubeTurn(b, A, B, u, dir = 1) {
    const th = ease(u) * PI / 2 * dir, W = b.canvas.width, H = b.canvas.height, N = 30, d0 = 1.6, Zc = 2.6;
    const cs = cos(th), sn = sin(th);
    const rot = (x, z) => [x * cs + z * sn, -x * sn + z * cs];
    b.save(); b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.globalCompositeOperation = 'source-over';
    b.fillStyle = ink; b.fillRect(0, 0, W, H);
    const gr = b.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, max(W, H) * 0.7);
    gr.addColorStop(0, rgba('#2a6a3a', 0.9)); gr.addColorStop(0.5, rgba('#0e3018', 0.6)); gr.addColorStop(1, rgba(ink, 0));
    b.fillStyle = gr; b.fillRect(0, 0, W, H);
    // floating cube outlines in the void behind the turning cube
    b.strokeStyle = rgba(gold, 0.25); b.lineWidth = max(1, W / 900);
    for (let i = 0; i < 18; i++) {
      const x = noise(i + 7100) * W, y = noise(i + 7101) * H, s = (10 + 40 * noise(i + 7102)) * W / 1400, a = noise(i + 7103) * tau + u * 1.5 * (noise(i + 7104) - 0.5);
      b.save(); b.translate(x, y); b.rotate(a); b.strokeRect(-s, -s, s * 2, s * 2); b.restore();
    }
    const scr = (x, z) => { const r = rot(x, z); return [W / 2 + (W / 2) * d0 * r[0] / (Zc + r[1]), d0 / (Zc + r[1]), r[1]]; };
    const faceOf = (src, pt, shade) => {
      const cols = [];
      for (let i = 0; i <= N; i++) cols.push(scr(...pt(-1 + 2 * i / N)));
      return { src, cols, shade, z: (cols[0][2] + cols[N][2]) / 2 };
    };
    const fa = faceOf(A, uu => [uu, -1], 0.6 * abs(sn));
    const fb = faceOf(B, uu => dir > 0 ? [1, uu] : [-1, -uu], 0.6 * abs(cs));
    for (const F of [fa, fb].sort((p, q) => q.z - p.z)) {
      const sw = W / N;
      for (let i = 0; i < N; i++) {
        const L = F.cols[i], R = F.cols[i + 1];
        if (R[0] - L[0] < 0.2) continue;
        const sy = (L[1] + R[1]) / 2, h = H * sy;
        b.drawImage(F.src.canvas, i * sw, 0, sw + 1, H, L[0], H / 2 - h / 2, R[0] - L[0] + 1, h);
        if (F.shade > 0.01) { b.fillStyle = rgba('#000000', F.shade); b.fillRect(L[0], H / 2 - h / 2, R[0] - L[0] + 1, h); }
      }
      // the gold edges of the King's cube
      if (F.cols[N][0] - F.cols[0][0] > 1) {
        b.lineWidth = max(2, W / 360); b.strokeStyle = rgba(gold, 0.95); b.lineJoin = 'round';
        b.beginPath();
        F.cols.forEach((p, i) => i ? b.lineTo(p[0], H / 2 - H * p[1] / 2) : b.moveTo(p[0], H / 2 - H * p[1] / 2));
        for (let i = N; i >= 0; i--) b.lineTo(F.cols[i][0], H / 2 + H * F.cols[i][1] / 2);
        b.closePath(); b.stroke();
        b.lineWidth = max(1, W / 900); b.strokeStyle = rgba('#fff4c8', 0.6); b.stroke();
      }
    }
    b.restore();
  }
  // Runs a list of shots [[t0, fn], ...]; a cut between two shots is a cube turn of `len` seconds, or a soft dip when
  // dips is set. fn(b, c, t, S) returns whatever the act needs from that shot. Returns { res, turning }.
  function shots(b, c, t, S, list, o = {}) {
    const len = o.len ?? 1.0;
    let i = 0;
    while (i + 1 < list.length && t >= list[i + 1][0]) i++;
    for (let j = 1; j < list.length; j++) {
      const ct = list[j][0];
      if (t > ct - len / 2 && t < ct + len / 2 && !(o.dips && o.dips.includes(j))) {
        const u = (t - (ct - len / 2)) / len;
        const A = offCtx(0, b); list[j - 1][1](A, A, min(t, ct - 0.001), S); A.restore();
        const B = offCtx(1, b); list[j][1](B, B, max(t, ct), S); B.restore();
        cubeTurn(b, A, B, u, j % 2 ? 1 : -1);
        return { res: null, turning: true };
      }
    }
    const res = list[i][1](b, c, t, S);
    if (o.dips) for (const j of o.dips) { const ct = list[j][0], d = gate(t, ct - 0.45, ct - 0.05, ct + 0.05, ct + 0.5); if (d > 0) full(c, S.X, S.Y, rgba(ink, 0.8 * d)); }
    return { res, turning: false };
  }

  // ---- People: feet at (x, y), about 200 units tall at s = 1, facing us. ----
  const tri = (col, l = 0.42, d = 0.6) => [light(col, l), col, deep(col, d)];
  function limb(c, a, b, w0, w1, cols, rim = null) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const q = [[a[0] + nx * w0 / 2, a[1] + ny * w0 / 2], [b[0] + nx * w1 / 2, b[1] + ny * w1 / 2], [b[0] - nx * w1 / 2, b[1] - ny * w1 / 2], [a[0] - nx * w0 / 2, a[1] - ny * w0 / 2]];
    poly(c, q, fade(c, q[0][0], q[0][1], q[3][0], q[3][1], ...cols));
    disc(c, b[0], b[1], w1 / 2, cols[1]);
    if (rim) line(c, [q[0], q[1]], rim, 1.4);
  }
  const SKIN = '#f1c9a5';
  const FUR = { shark: '#5d8cc0', lion: '#e2a64c', elephant: '#8f9e94', tiger: '#f2f2ee', cat: '#c88a5a', rabbit: '#ebe2da', bear: '#7a5a3a', fox: '#d8702a', deer: '#b08050', owl: '#9a7a5a' };
  const FOLK = ['cat', 'rabbit', 'bear', 'fox', 'deer', 'owl'];
  // An animal head (Zyuman) at (0, hy), radius about 18.
  function beastHead(c, hy, k, s) {
    const fur = FUR[k] || '#a08060', d = deep(fur, 0.5);
    if (k === 'lion') { const m = []; for (let i = 0; i < 18; i++) m.push(polar(0, hy, i * tau / 18, i % 2 ? 24 : 33)); poly(c, m, fade(c, 0, hy - 33, 0, hy + 33, '#f0a040', '#b8601a', '#6a2a0a')); }
    if (k === 'elephant') for (const sd of [-1, 1]) { c.save(); c.translate(sd * 20, hy + 2); c.rotate(sd * 0.2); disc(c, 0, 0, 1, d); c.scale(0.75, 1.1); disc(c, 0, 0, 20, fade(c, -20, -20, 20, 20, light(fur, 0.3), fur, d)); c.restore(); }
    if (k === 'rabbit') for (const sd of [-1, 1]) poly(c, [[sd * 5, hy - 12], [sd * 9, hy - 46], [sd * 15, hy - 44], [sd * 13, hy - 12]], fade(c, 0, hy - 46, 0, hy - 10, light(fur, 0.3), fur, d));
    if (k === 'cat' || k === 'fox' || k === 'tiger') for (const sd of [-1, 1]) poly(c, [[sd * 6, hy - 14], [sd * 15, hy - (k === 'tiger' ? 24 : 30)], [sd * 18, hy - 8]], fade(c, 0, hy - 30, 0, hy - 8, light(fur, 0.2), fur, d));
    if (k === 'bear' || k === 'tiger') for (const sd of [-1, 1]) disc(c, sd * 14, hy - 14, 7, fade(c, 0, hy - 21, 0, hy - 7, light(fur, 0.2), fur, d));
    if (k === 'deer') for (const sd of [-1, 1]) line(c, [[sd * 7, hy - 14], [sd * 12, hy - 30], [sd * 20, hy - 36], [sd * 12, hy - 30], [sd * 8, hy - 38]], '#6a4a2a', 2.4);
    if (k === 'shark') poly(c, [[-4, hy - 16], [6, hy - 36], [10, hy - 15]], fade(c, 0, hy - 36, 0, hy - 14, light(fur, 0.3), fur, d));
    disc(c, 0, hy, 18, fade(c, -18, hy - 18, 18, hy + 18, light(fur, 0.4), fur, d));
    if (k === 'shark') { c.save(); c.scale(1, 0.6); disc(c, 0, (hy + 9) / 0.6, 13, '#e8f0f4'); c.restore(); for (let q = 0; q < 3; q++) line(c, [[11, hy - 2 + q * 4], [15, hy + q * 4]], deep(fur, 0.6), 1.2); }
    if (k === 'tiger') { for (const sd of [-1, 1]) for (let q = 0; q < 3; q++) line(c, [[sd * 17, hy - 6 + q * 6], [sd * 9, hy - 4 + q * 6]], '#1a1a20', 2.2); line(c, [[-4, hy - 15], [0, hy - 8], [4, hy - 15]], '#1a1a20', 2); }
    if (k === 'elephant') { c.beginPath(); c.moveTo(-6, hy + 4); c.quadraticCurveTo(-8, hy + 30, 4, hy + 40); c.lineTo(9, hy + 37); c.quadraticCurveTo(2, hy + 26, 6, hy + 4); c.closePath(); c.fillStyle = fade(c, -8, 0, 9, 0, light(fur, 0.2), fur, d); c.fill(); for (const sd of [-1, 1]) line(c, [[sd * 8, hy + 10], [sd * 12, hy + 18]], '#fff8e8', 3); }
    if (k === 'lion' || k === 'cat' || k === 'fox' || k === 'bear' || k === 'tiger') { c.save(); c.scale(1, 0.7); disc(c, 0, (hy + 8) / 0.7, 8, light(fur, 0.45)); c.restore(); disc(c, 0, hy + 5, 2.6, '#2a1a1a'); }
    if (s > 0.3) { disc(c, -7, hy - 2, 2.4, '#1a1410'); disc(c, 7, hy - 2, 2.4, '#1a1410'); disc(c, -6.3, hy - 2.8, 0.8, white); disc(c, 7.7, hy - 2.8, 0.8, white); }
  }
  // A Zyuohger helmet for team member i at (0, hy).
  function helmet(c, hy, i) {
    const m = TEAM[i], k = m.k, cc = m.c;
    if (k === 'lion') { const mn = []; for (let q = 0; q < 16; q++) mn.push(polar(0, hy, q * tau / 16, q % 2 ? 22 : 28)); poly(c, mn, fade(c, 0, hy - 28, 0, hy + 28, '#ffd860', '#c08a10', '#6a4a0a')); }
    if (k === 'elephant') for (const sd of [-1, 1]) { c.save(); c.translate(sd * 19, hy + 2); c.scale(0.6, 1); disc(c, 0, 0, 16, fade(c, -16, -16, 16, 16, light(cc, 0.3), cc, deep(cc, 0.5))); c.restore(); }
    if (k === 'tiger') for (const sd of [-1, 1]) poly(c, [[sd * 7, hy - 15], [sd * 15, hy - 26], [sd * 18, hy - 9]], fade(c, 0, hy - 26, 0, hy - 9, white, cc, '#8a9098'));
    if (k === 'shark') poly(c, [[-3, hy - 17], [5, hy - 36], [9, hy - 16]], fade(c, 0, hy - 36, 0, hy - 14, light(cc, 0.4), cc, deep(cc, 0.5)));
    disc(c, 0, hy, 20, fade(c, -20, hy - 20, 20, hy + 20, light(cc, 0.45), cc, deep(cc, 0.6)));
    // the visor, shaped like the beast's face
    poly(c, [[-15, hy - 6], [-5, hy - 9], [0, hy - 2], [5, hy - 9], [15, hy - 6], [11, hy + 6], [0, hy + 10], [-11, hy + 6]], fade(c, 0, hy - 9, 0, hy + 10, '#3a4258', '#06080e', '#1a2030'));
    if (k === 'eagle') { poly(c, [[-6, hy - 12], [6, hy - 12], [0, hy + 2]], fade(c, 0, hy - 12, 0, hy + 2, '#fff0a0', gold, '#8a6a10')); for (const sd of [-1, 1]) poly(c, [[sd * 6, hy - 14], [sd * 22, hy - 22], [sd * 14, hy - 10]], gold); }
    if (k === 'tiger') for (const sd of [-1, 1]) for (let q = 0; q < 2; q++) line(c, [[sd * 19, hy + 2 + q * 6], [sd * 13, hy + 4 + q * 6]], '#1a1a20', 2.2);
    line(c, [[-12, hy - 15], [-5, hy - 18]], rgba(white, 0.6), 2.4);
  }
  // o: { kind: guide | civ | zyu | suit | moeba | hunter, i (team), beast, col, suit 0-1, step, kneel, bow, armL, armR
  // ([dx, dy] of the hand from the shoulder), face, a, rim }. Returns screen points { head, handL, handR }.
  function figure(c, x, y, s, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0.004) return null;
    const kind = o.kind || 'civ', m = o.i != null ? TEAM[o.i] : null, suit = kind === 'suit' ? 1 : (o.suit ?? 0);
    const f = o.face ?? 1, st = o.step ?? 0, kneel = o.kneel ?? 0, bow = o.bow ?? 0;
    let jacket = o.col || '#6a6070', pants = '#2a2e3e';
    if (kind === 'guide') { jacket = '#b89a62'; pants = '#5a5240'; }
    if (kind === 'zyu') { jacket = o.col || deep(FUR[o.beast] || '#887060', 0.25); pants = deep(jacket, 0.4); }
    if (kind === 'moeba') { jacket = '#3a3446'; pants = '#24202e'; }
    if (kind === 'hunter') { jacket = '#1e3c40'; pants = '#14262a'; }
    if (m && suit > 0) { jacket = tint(jacket, m.c, suit); pants = tint(pants, kind === 'suit' || suit > 0.5 ? '#1a1a22' : pants, suit); }
    const shY = -160 + kneel * 40 + bow * 8, hipY = -94 + kneel * 40, rim = rgba(o.rim || white, 0.45);
    c.save(); c.translate(x, y); c.scale(s * f, s); c.globalAlpha *= a;
    const pt = (px, py) => [x + px * s * f, y + py * s];
    c.save(); c.scale(1, 0.18); disc(c, 0, 0, 44, 'rgba(0,0,0,0.22)'); c.restore();
    // legs
    const boot = suit > 0.5 ? '#f2f2f6' : kind === 'moeba' ? '#141018' : kind === 'hunter' ? '#0c1416' : '#2a2018';
    if (kneel > 0.5) {
      limb(c, [-11, hipY], [-18, -42], 18, 15, tri(pants), rim); limb(c, [-18, -42], [-20, -4], 15, 12, tri(pants)); disc(c, -20, -3, 8, boot);
      limb(c, [11, hipY], [26, -30], 18, 15, tri(pants)); limb(c, [26, -30], [8, -4], 15, 12, tri(pants)); disc(c, 6, -3, 8, boot);
    } else {
      for (const sd of [-1, 1]) {
        const lift = max(0, st * sd) * 16, fx = sd * (12 + 4 * abs(st));
        limb(c, [sd * 11, hipY], [fx, -6 - lift], 18, 13, tri(pants), sd < 0 ? rim : null);
        c.save(); c.translate(fx + sd * 2, -4 - lift); c.scale(1, 0.55); disc(c, 0, 0, 10, boot); c.restore();
      }
    }
    // torso
    const wide = kind === 'hunter' ? 1.25 : 1;
    const torso = [[-25 * wide, shY], [25 * wide, shY], [21, hipY + 4], [-21, hipY + 4]];
    poly(c, torso, fade(c, -25, 0, 25, 0, light(jacket, 0.38), jacket, deep(jacket, 0.55)));
    line(c, [torso[0], torso[3]], rim, 1.6);
    if (suit > 0.5) {
      c.save(); c.globalAlpha *= suit;
      poly(c, [[-25, shY], [-12, shY], [-16, hipY], [-21, hipY]], '#16161e'); poly(c, [[25, shY], [12, shY], [16, hipY], [21, hipY]], '#16161e');
      poly(c, [[-12, shY], [12, shY], [0, shY + 20]], '#f4f4f8');
      box(c, -21, hipY - 6, 42, 9, '#16161e'); box(c, -6, hipY - 8, 12, 12, gold); box(c, -3.5, hipY - 5.5, 7, 7, '#fff4c0');
      c.restore();
    } else if (kind === 'guide') {
      poly(c, [[-25, shY], [-9, shY], [-12, hipY + 2], [-21, hipY + 2]], '#6a7048'); poly(c, [[25, shY], [9, shY], [12, hipY + 2], [21, hipY + 2]], '#6a7048');
      box(c, -19, shY + 22, 9, 8, '#5a6038'); box(c, 10, shY + 22, 9, 8, '#5a6038');
      line(c, [[-22, shY + 4], [16, hipY]], '#4a3420', 3);
    } else if (kind === 'civ') {
      poly(c, [[-7, shY], [7, shY], [0, shY + 22]], light(jacket, 0.55));
    } else if (kind === 'zyu') {
      line(c, [[-21, hipY - 2], [21, hipY - 2]], gold, 3);
      poly(c, [[-25, shY], [25, shY], [18, shY + 14], [-18, shY + 14]], deep(jacket, 0.3));
    } else if (kind === 'moeba') {
      for (let q = 0; q < 3; q++) line(c, [[-18, shY + 14 + q * 16], [18, shY + 14 + q * 16]], '#5a4a6e', 2);
    } else if (kind === 'hunter') {
      disc(c, 0, shY + 28, 15, fade(c, -15, shY + 13, 15, shY + 43, '#fff0a0', gold, '#7a5a10')); ring(c, 0, shY + 28, 10, '#7a5a10', 1.6);
      for (const sd of [-1, 1]) poly(c, [[sd * 25 * wide, shY - 4], [sd * 40, shY + 6], [sd * 30, shY + 22]], fade(c, 0, shY - 4, 0, shY + 22, '#3a6a6a', '#1e3c40', '#0a1416'));
    }
    // arms
    const hand = suit > 0.5 ? '#f4f4f8' : kind === 'moeba' ? '#2a2432' : kind === 'hunter' ? '#0c1416' : kind === 'zyu' ? (FUR[o.beast] || SKIN) : SKIN;
    const arm = (sd, tgt) => {
      const sh = [sd * 24 * wide, shY + 8], hd = tgt ? [sh[0] + tgt[0] * sd, sh[1] + tgt[1]] : [sd * 30, shY + 72];
      const el = [lerp(sh[0], hd[0], 0.5) + sd * 8, lerp(sh[1], hd[1], 0.5) + 4];
      limb(c, sh, el, 15, 13, tri(jacket), sd < 0 ? rim : null); limb(c, el, hd, 13, 11, tri(jacket));
      disc(c, hd[0], hd[1], 7.5, hand);
      return hd;
    };
    const hL = arm(-1, o.armL), hR = arm(1, o.armR);
    if (kind === 'hunter') { const g = [hR, [hR[0] + 58, hR[1] - 18]]; line(c, g, '#0a1012', 9); line(c, g, '#4a6a6a', 3); disc(c, g[1][0], g[1][1], 4, vioH); }
    // head
    const hy = shY - 24 + bow * 12;
    box(c, -6, shY - 12, 12, 14, suit > 0.5 || kind === 'moeba' || kind === 'hunter' ? '#1a1a22' : kind === 'zyu' ? deep(FUR[o.beast] || SKIN, 0.2) : deep(SKIN, 0.15));
    if (suit > 0.5 && m) helmet(c, hy, o.i);
    else if (kind === 'zyu') beastHead(c, hy, o.beast, s);
    else if (kind === 'moeba') {
      disc(c, 0, hy, 20, fade(c, -20, hy - 20, 20, hy + 20, '#8a7a9a', '#4a4058', '#1a1622'));
      for (let q = -2; q <= 2; q++) box(c, q * 7 - 3, hy - 20, 6, 8, rgba('#b8a8c8', 0.6));
      poly(c, [[-14, hy - 2], [14, hy - 2], [10, hy + 5], [-10, hy + 5]], '#1a0a1a');
      add(c, () => { line(c, [[-11, hy + 1.5], [11, hy + 1.5]], rgba('#ff4ab8', 0.95), 2.4); glow(c, 0, hy + 1, 26, '#ff4ab8', 0.4); });
    } else if (kind === 'hunter') {
      for (const sd of [-1, 1]) poly(c, [[sd * 10, hy - 14], [sd * 26, hy - 40], [sd * 18, hy - 12]], fade(c, 0, hy - 40, 0, hy - 12, '#7ab0b0', '#2a5050', '#0a1818'));
      disc(c, 0, hy, 22, fade(c, -22, hy - 22, 22, hy + 22, '#4a7a7a', '#1e3c40', '#081416'));
      add(c, () => { line(c, [[-13, hy], [13, hy]], rgba('#ff3a3a', 0.95), 3); glow(c, 0, hy, 30, '#ff3a3a', 0.5); });
      disc(c, 0, hy - 12, 4, gold);
    } else {
      disc(c, 0, hy, 18, fade(c, -18, hy - 18, 18, hy + 18, light(SKIN, 0.3), SKIN, deep(SKIN, 0.35)));
      const hair = o.hair || '#2a2018';
      c.beginPath(); c.arc(0, hy - 1, 19, PI * 1.02, PI * 1.98); c.lineTo(17, hy - 2); c.quadraticCurveTo(0, hy - 10, -17, hy - 2); c.closePath(); c.fillStyle = hair; c.fill();
      if (kind === 'guide') { poly(c, [[-28, hy - 10], [28, hy - 10], [18, hy - 16], [14, hy - 30], [-14, hy - 30], [-18, hy - 16]], fade(c, 0, hy - 30, 0, hy - 10, '#d8c08a', '#a88a52', '#5a4a2a')); line(c, [[-15, hy - 16], [15, hy - 16]], '#5a3a20', 2.4); }
      if (s > 0.35) { disc(c, -6, hy + 1, 2.2, '#2a1a14'); disc(c, 6, hy + 1, 2.2, '#2a1a14'); if (o.shout) disc(c, 0, hy + 9, 3.5, '#5a2020'); else line(c, [[-4, hy + 9], [4, hy + 9]], '#9a5a4a', 1.4); }
    }
    c.restore();
    return { head: pt(0, hy), handL: pt(hL[0], hL[1]), handR: pt(hR[0], hR[1]) };
  }
  const PH = 24;
  function figAt(c, P, p, o, h = PH) {
    const q = P.proj(p);
    if (!q || q[2] < 8) return null;
    return figure(c, q[0], q[1], P.f * h / q[2] / 200, o);
  }

  // ---- Earth's forest: a creek, a path, and about 420 broadleaf trees. ----
  const creekX = z => 260 + 120 * sin(z / 700);
  const pathX = z => creekX(z) - 250;
  const TREES = (() => {
    const out = [];
    for (let i = 0; i < 700 && out.length < 420; i++) {
      const x = (noise(i * 3 + 11) - 0.5) * 5600, z = noise(i * 3 + 12) * 5600 - 900;
      if (abs(x - creekX(z)) < 170 || abs(x - pathX(z)) < 100 || (abs(x - 200) < 520 && abs(z - 1500) < 420)) continue;
      out.push({ x, z, h: 170 + 170 * noise(i * 3 + 13), r: 60 + 55 * noise(i + 900), sh: noise(i + 901), id: i });
    }
    return out;
  })();
  const LEAF = ['#2f7a3a', '#3e8a3a', '#2a6a44', '#4a9a40', '#357a30'];
  // o: { burn (t => 0..1 at a tree), fog, t, glowA, dusk }
  function treeItems(items, c, P, o = {}) {
    const R2 = (o.R || 4800) ** 2;
    for (const tr of TREES) {
      const dx = tr.x - P.pos[0], dz = tr.z - P.pos[2];
      if (dx * dx + dz * dz > R2 || (o.keep && !o.keep(tr))) continue;
      const base = [tr.x, 0, tr.z], q = P.proj(base);
      if (!q || abs(q[0]) > 3000 * (q[2] / P.f + 1)) continue;
      items.push({ d: q[2], draw: () => tree(c, P, tr, q, o) });
    }
  }
  function tree(c, P, tr, q, o) {
    const s = P.f / q[2], h = tr.h * s, r = tr.r * s, x = q[0], y = q[1];
    if (r < 0.6) return;
    const burn = o.burn ? o.burn(tr) : 0, fogU = o.fog ? clamp((q[2] - o.fog[1]) / (o.fog[2] - o.fog[1]), 0, 0.9) : 0;
    const fg = col => fogU > 0 ? tint(col, o.fog[0], fogU) : col;
    let leaf = LEAF[tr.id % 5];
    if (o.dusk) leaf = tint(leaf, '#4a3a5a', o.dusk);
    if (burn > 0) leaf = tint(leaf, '#2a1c16', min(0.92, burn * 1.4));
    const trunk = fg(burn > 0.5 ? '#2a1a12' : '#5a3e28');
    poly(c, [[x - 0.07 * h, y], [x - 0.035 * h, y - h * 0.7], [x + 0.035 * h, y - h * 0.7], [x + 0.07 * h, y]], r > 6 ? fade(c, x - 0.07 * h, 0, x + 0.07 * h, 0, light(trunk, 0.25), trunk, deep(trunk, 0.5)) : trunk);
    const top = y - h * 0.82;
    const lobes = [[0, -0.55, 0.62], [-0.5, -0.2, 0.5], [0.5, -0.25, 0.52], [-0.25, 0.12, 0.46], [0.3, 0.1, 0.46]];
    const L = fg(light(leaf, 0.3)), M = fg(leaf), D = fg(deep(leaf, 0.55));
    for (const [lx, ly, lr] of lobes) {
      const cx = x + lx * r, cy = top + ly * r, rr = lr * r;
      disc(c, cx, cy, rr, r > 8 ? fade(c, cx - rr * 0.5, cy - rr, cx + rr * 0.3, cy + rr, L, M, D) : M);
    }
    if (r > 10) disc(c, x - r * 0.18, top - r * 0.62, r * 0.28, rgba(o.dusk ? '#ffb880' : '#e8ffd0', 0.18 * (1 - fogU)));
    if (burn > 0.05 && burn < 0.95 && r > 2) {
      const t = o.t || 0, fl = sin(burn * PI), w = r * 0.22;
      add(c, () => {
        glow(c, x, top - r * 0.3, r * 2.6, '#ff6a18', 0.4 * fl);
        for (let j = 0; j < 3; j++) {
          const fx = x + (noise(tr.id + j * 7) - 0.5) * r * 1.1, fy = top - r * (0.25 + 0.3 * noise(tr.id + j * 7 + 1)), fh = r * (1.0 + 0.8 * noise(tr.id + j * 7 + 2)) * (0.75 + 0.25 * sin(t * 9 + j + tr.id)) * fl, sw = sin(t * 6 + j * 2 + tr.id) * w * 0.8;
          c.beginPath(); c.moveTo(fx - w, fy); c.quadraticCurveTo(fx - w * 0.9, fy - fh * 0.55, fx + sw, fy - fh); c.quadraticCurveTo(fx + w * 0.9, fy - fh * 0.55, fx + w, fy); c.closePath();
          c.fillStyle = fade(c, fx, fy, fx, fy - fh, rgba('#ff3a08', 0.75), rgba('#ff9a20', 0.7), rgba('#fff2a0', 0)); c.fill();
        }
      });
    }
  }
  // the creek and the path as ribbons on the ground
  function ribbon(c, P, cx, w, z0, z1, col, step = 70, y = 0.6) {
    for (let z = z0; z < z1; z += step) {
      const a = cx(z), b2 = cx(z + step);
      face(c, P, [[a - w, y, z], [a + w, y, z], [b2 + w, y, z + step], [b2 - w, y, z + step]], col);
    }
  }
  function creek(c, P, t, cols, o = {}) {
    const zc = P.pos[2];
    ribbon(c, P, creekX, 70, max(-900, zc - 200), zc + 4200, cols[0]);
    ribbon(c, P, creekX, 46, max(-900, zc - 200), zc + 4200, cols[1], 70, 0.8);
    add(c, () => {
      c.fillStyle = rgba(o.glint || '#e8fff8', 0.6); c.beginPath();
      for (let i = 0; i < 120; i++) {
        const z = zc - 100 + frac(noise(i + 600) + t * 0.01) * 3000, x = creekX(z) + (noise(i + 601) - 0.5) * 80, q = P.proj([x, 1, z]);
        if (!q) continue;
        const r = max(0.5, P.f * 3 / q[2]) * (0.5 + 0.5 * sin(t * 4 + i));
        c.moveTo(q[0] + r * 3, q[1]); c.ellipse(q[0], q[1], r * 3, r, 0, 0, tau);
      }
      c.fill();
    });
  }
  // a deer, drawn side on with shaded body, at (x, y) feet, s = scale (about 120 units long at 1)
  function deer(c, x, y, s, t, f = 1) {
    if (s < 0.01) return;
    const col = '#b07a48', step = sin(t * 5);
    c.save(); c.translate(x, y); c.scale(s * f, s);
    for (const [lx, ph] of [[-34, 0], [-26, 1.5], [26, 3], [34, 4.5]]) limb(c, [lx, -60], [lx + 6 * sin(t * 5 + ph), -4], 9, 5, tri(col));
    c.save(); c.scale(1, 0.55); disc(c, 0, -120, 48, fade(c, 0, -170, 0, -80, light(col, 0.3), col, deep(col, 0.5))); c.restore();
    limb(c, [36, -76], [52, -110], 16, 12, tri(col));
    disc(c, 58, -114, 11, fade(c, 50, -125, 66, -103, light(col, 0.3), col, deep(col, 0.4)));
    line(c, [[54, -124], [50, -146], [44, -152], [50, -146], [58, -154]], '#6a4a2a', 2.4);
    for (let q = 0; q < 5; q++) disc(c, -20 + q * 10, -70 - 6 * noise(q + 33), 2.6, rgba(white, 0.6));
    c.restore(); void step;
  }
  // a small bird flapping
  function bird(c, x, y, s, t, col = '#2a2a30') {
    const fl = sin(t * 14) * 0.6;
    line(c, [[x - 12 * s, y - 6 * s * fl], [x, y], [x + 12 * s, y - 6 * s * fl]], col, max(1, 2 * s));
  }

  // ---- The Link Cube: a giant floating cube of green stone with gold edges and a keyhole of light on every face. ----
  // o: { open 0-1 (keyhole light), crack 0-1, seal 0-1 (keyholes shut), fog, glyph }
  function linkCube(items, c, P, ctr, h, yaw, pitch, t, o = {}) {
    const faces = cubeFaces(ctr, h, yaw, pitch, stone);
    const q0 = P.proj(ctr);
    if (!q0) return;
    items.push({ d: q0[2] + h * 0.3, draw: () => {
      if (o.halo) add(c, () => glow(c, q0[0], q0[1], P.f * h * 3.2 / q0[2], '#9af0b0', 0.18 * o.halo));
      drawFaces(c, P, faces, { fog: o.fog, rim: gold, rimA: 0.9, k: 1.35, amb: 0.95 });
      const open = o.open ?? 0, seal = o.seal ?? 0;
      for (const { f, n, cen } of facing(P, faces)) {
        const [A, B, , D] = f.p, ux = sub(B, A), uy = sub(D, A), at = (u, v, k = 0) => addv(addv(addv(A, ux, u), uy, v), n, k);
        // gold edge bars
        const edge = projAll(P, [at(0, 0, 1), at(1, 0, 1), at(1, 1, 1), at(0, 1, 1)], 4);
        if (edge) { poly(c, edge, null, rgba(gold, 0.95), max(1.5, P.f * 9 / q0[2])); poly(c, edge, null, rgba('#fff0b0', 0.5), max(0.8, P.f * 3 / q0[2])); }
        // the glyph ring and the keyhole
        const g = 0.17, inn = projAll(P, [at(g, g, 1), at(1 - g, g, 1), at(1 - g, 1 - g, 1), at(g, 1 - g, 1)], 4);
        if (inn) poly(c, inn, null, rgba('#d8c070', 0.6), max(1, P.f * 3 / q0[2]));
        const hw = 0.13 * (1 - seal), hole = hw > 0.002 ? projAll(P, [at(0.5 - hw, 0.5 - hw, 1), at(0.5 + hw, 0.5 - hw, 1), at(0.5 + hw, 0.5 + hw, 1), at(0.5 - hw, 0.5 + hw, 1)], 4) : null;
        const hc = P.proj(at(0.5, 0.5, 1));
        if (hole && hc) {
          poly(c, hole, fade(c, hole[0][0], hole[0][1], hole[2][0], hole[2][1], '#0a1a10', '#020604', '#0a1a10'));
          if (open > 0) add(c, () => { poly(c, hole, rgba('#fff2b8', 0.9 * open)); glow(c, hc[0], hc[1], P.f * h * (0.5 + 1.4 * open) / q0[2], '#ffe08a', 0.7 * open); });
        }
        // glyph marks round the ring
        if (o.glyph !== 0) for (let j = 0; j < 12; j++) {
          const side = j % 4, k = (floor4(j) + 0.5) / 3, uv = side === 0 ? [k, g * 0.5] : side === 1 ? [1 - g * 0.5, k] : side === 2 ? [1 - k, 1 - g * 0.5] : [g * 0.5, 1 - k];
          const p = P.proj(at(uv[0], uv[1], 1));
          if (p) add(c, () => { const r = max(0.8, P.f * 7 / p[2]); c.fillStyle = rgba('#b8ffd0', 0.35 + 0.35 * sin(t * 2 + j)); c.fillRect(p[0] - r, p[1] - r, r * 2, r * 2); });
        }
        if (o.crack > 0) {
          c.save(); c.globalAlpha *= min(1, o.crack * 1.5);
          for (let j = 0; j < 3; j++) {
            const pts = [];
            let u = 0.5, v = 0.5;
            for (let s = 0; s < 7 * min(1, o.crack * 1.2) + 1; s++) { const p = P.proj(at(u, v, 1.5)); if (p) pts.push(p); const an = (j * 2.1 + noise(s + j * 9 + 7300) * 1.4); u = clamp(u + cos(an) * 0.07, 0.02, 0.98); v = clamp(v + sin(an) * 0.07, 0.02, 0.98); }
            if (pts.length > 1) { line(c, pts, rgba('#0a0a06', 0.9), max(1.5, P.f * 6 / q0[2])); add(c, () => line(c, pts, rgba('#ffd060', 0.8), max(0.8, P.f * 2.4 / q0[2]))); }
          }
          c.restore();
        }
      }
    } });
  }
  const floor4 = j => Math.floor(j / 4);

  // ---- Zyuland: floating cubes in the sky and a land of stacked blocks round a plaza. ----
  const ZBLOCKS = (() => {
    const out = [];
    for (let gx = -8; gx <= 8; gx++) for (let gz = 1; gz <= 13; gz++) {
      const cx = gx * 220, cz = gz * 220 + 600;
      if (abs(cx) < 500 && cz > 500 && cz < 1700) continue;   // the plaza
      const hgt = 1 + Math.floor(noise(gx * 13 + gz * 7 + 4000) * 3.2 + (abs(gx) > 4 ? 1 : 0) + max(0, gz - 8) * 0.3);
      out.push({ x: cx, z: cz, n: hgt, col: noise(gx * 5 + gz * 11 + 4001) });
    }
    return out;
  })();
  const ZFLOAT = Array.from({ length: 36 }, (_, i) => ({ p: [(noise(i + 4100) - 0.5) * 9000, 700 + 2400 * noise(i + 4101), 1200 + 6500 * noise(i + 4102)], h: 60 + 260 * noise(i + 4103), yaw: noise(i + 4104) * tau, sp: 0.05 + 0.1 * noise(i + 4105) }));
  const HINTC = [800, 600, 2200];
  function zyulandItems(items, c, P, t, o = {}) {
    const fog = o.fog;
    for (const bk of ZBLOCKS) {
      const q = P.proj([bk.x, 0, bk.z]);
      if (!q || q[2] > 6000) continue;
      const top = bk.n * 110, col = tint('#d8a870', '#a890c0', bk.col);
      items.push({ d: depthKey(P, [bk.x, top / 2, bk.z]), draw: () => drawFaces(c, P, boxFaces([bk.x - 84, bk.x + 84, 0, top, bk.z - 84, bk.z + 84], col, { top: bk.col > 0.5 ? '#6ac060' : '#8ad070' }), { fog, rim: '#fff0c0', rimA: 0.25 }) });
    }
    ZFLOAT.forEach((fc, i) => {
      if (o.skipFloat === i) return;
      const p = [fc.p[0], fc.p[1] + 40 * sin(t * 0.6 + i), fc.p[2]], q = P.proj(p);
      if (!q) return;
      const faces = cubeFaces(p, fc.h, fc.yaw + t * fc.sp, 0.15 * sin(i), tint('#a08a6a', '#7a8aa8', noise(i + 4106)), { top: '#6ac060' });
      items.push({ d: q[2], draw: () => drawFaces(c, P, faces, { fog }) });
    });
  }
  // the plaza tiles
  function plaza(c, P, fog) {
    for (let i = -2; i < 2; i++) for (let j = 0; j < 5; j++) {
      const x0 = i * 220, z0 = 600 + j * 220, col = (i + j) % 2 ? '#d8c8a0' : '#c8b088';
      face(c, P, [[x0, 1, z0], [x0 + 220, 1, z0], [x0 + 220, 1, z0 + 220], [x0, 1, z0 + 220]], fog ? tint(col, fog[0], 0.15) : col, rgba('#8a7050', 0.6), 1);
    }
  }

  // ---- The Deathgalien: their coin ship, a coin, and the score panel (D). ----
  function ship(c, x, y, r, t, a = 1, tilt = 0) {
    if (r < 1 || a <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(tilt);
    add(c, () => glow(c, 0, r * 0.2, r * 2.2, vio, 0.35));
    c.save(); c.scale(1, 0.32);
    disc(c, 0, 0, r, fade(c, 0, -r, 0, r, '#fff0a0', gold, '#6a4a0a'));
    disc(c, 0, -r * 0.08, r * 0.82, fade(c, 0, -r, 0, r, '#4a2a6a', '#1a0a2a', '#08040e'));
    for (let i = 0; i < 18; i++) { const an = i * tau / 18 + t * 0.6, p = polar(0, 0, an, r * 0.91); if (sin(an) > -0.2) add(c, () => disc(c, p[0], p[1], r * 0.045, rgba(i % 3 ? '#ff4ab8' : '#ffe08a', 0.9))); }
    c.restore();
    poly(c, [[-r * 0.3, -r * 0.06], [-r * 0.18, -r * 0.3], [r * 0.18, -r * 0.3], [r * 0.3, -r * 0.06]], fade(c, 0, -r * 0.3, 0, 0, '#c8a0ff', '#5a2a8a', '#2a0a3a'));
    c.restore();
  }
  function coin(c, x, y, r, t, a = 1) {
    if (r < 0.5 || a <= 0) return;
    const w = abs(cos(t * 9)) * 0.9 + 0.1;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(w, 1);
    disc(c, 0, 0, r, fade(c, -r, -r, r, r, '#fff8c0', gold, '#7a5a10')); ring(c, 0, 0, r * 0.72, rgba('#8a6a10', 0.9), max(1, r * 0.1));
    c.restore();
    add(c, () => glow(c, x, y, r * 3, '#ffe08a', 0.35 * a));
  }
  // a split-flap score panel; flip 0..1 turns `from` into `to` one flap at a time
  function scorePanel(c, x, y, sz, from, to, flip, a = 1) {
    if (a <= 0) return;
    const n = max(from.length, to.length), cw = sz * 0.7, w = n * cw + sz * 0.8, h = sz * 1.6;
    c.save(); c.globalAlpha *= a;
    poly(c, [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], fade(c, 0, y - h / 2, 0, y + h / 2, '#2a1a3a', '#0a0612', '#1a0e26'), rgba(gold, 0.9), 3);
    add(c, () => glow(c, x, y, w * 0.8, vio, 0.25));
    c.font = '900 ' + sz + 'px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < n; i++) {
      const u = clamp(flip * (n + 4) - i, 0, 1), cx = x - w / 2 + sz * 0.4 + cw * (i + 0.5), ch = u < 0.5 ? (from[i] || ' ') : (to[i] || ' '), sy = abs(cos(u * PI));
      box(c, cx - cw * 0.44, y - sz * 0.62, cw * 0.88, sz * 1.24, '#16101e');
      c.save(); c.translate(cx, y); c.scale(1, max(0.05, sy)); c.fillStyle = u >= 0.5 && to !== from ? '#ff6ac8' : '#7af0a0'; c.fillText(ch, 0, 0); c.restore();
      line(c, [[cx - cw * 0.44, y], [cx + cw * 0.44, y]], 'rgba(0,0,0,0.6)', 1.2);
    }
    c.restore();
  }

  // ---- Cube animals (B): boxes that unfold out of one cube into the beast. Local units: ground y 0, facing +x. ----
  const BEASTS = {
    eagle: [[-30, 30, 40, 80, -20, 20], [30, 58, 66, 96, -14, 14], [58, 74, 74, 86, -6, 6, 'g'], [-20, 20, 70, 76, 20, 120], [-20, 20, 70, 76, -120, -20], [-64, -30, 50, 70, -14, 14, 'd'], [-6, 6, 22, 40, -10, 10, 'g'], [-14, 14, 76, 82, -18, 18, 'g']],
    shark: [[-70, 60, 40, 82, -25, 25], [60, 104, 46, 76, -20, 20], [-10, 22, 82, 124, -4, 4], [-116, -70, 44, 98, -5, 5], [-60, 92, 30, 42, -20, 20, 'w'], [10, 40, 36, 44, 25, 60], [10, 40, 36, 44, -60, -25]],
    lion: [[-55, 45, 50, 96, -28, 28], [45, 92, 70, 120, -24, 24], [35, 56, 55, 136, -40, 40, 'm'], [-50, -30, 0, 52, 10, 26], [-50, -30, 0, 52, -26, -10], [20, 40, 0, 52, 10, 26], [20, 40, 0, 52, -26, -10], [-88, -55, 86, 94, -4, 4]],
    elephant: [[-72, 60, 60, 142, -42, 42], [60, 112, 90, 152, -30, 30], [56, 70, 80, 162, 30, 82], [56, 70, 80, 162, -82, -30], [100, 118, 20, 100, -8, 8], [100, 132, 70, 80, 12, 18, 'w'], [100, 132, 70, 80, -18, -12, 'w'], [-62, -32, 0, 62, 12, 36], [-62, -32, 0, 62, -36, -12], [26, 56, 0, 62, 12, 36], [26, 56, 0, 62, -36, -12]],
    tiger: [[-60, 50, 46, 86, -24, 24], [50, 92, 60, 100, -22, 22], [62, 72, 100, 114, 12, 20], [62, 72, 100, 114, -20, -12], [-52, -34, 0, 48, 8, 22], [-52, -34, 0, 48, -22, -8], [22, 40, 0, 48, 8, 22], [22, 40, 0, 48, -22, -8], [-102, -60, 78, 86, -4, 4], [-40, -33, 44, 88, -25, 25, 'k'], [-12, -5, 44, 88, -25, 25, 'k'], [16, 23, 44, 88, -25, 25, 'k']]
  };
  const CUBE0 = [-50, 50, 0, 100, -50, 50];
  // o: { k, at, sc, yaw, pitch, roll, u (unfold 0-1), col, gold edges, em, fog }
  function beastFaces(o, out = []) {
    const bxs = BEASTS[o.k], col = o.col, u = o.u ?? 1;
    bxs.forEach((bx, i) => {
      const ui = ease(clamp(u * 1.5 - i * 0.5 / bxs.length, 0, 1));
      const b2 = [0, 1, 2, 3, 4, 5].map(j => lerp(CUBE0[j], bx[j], ui));
      const k = bx[6], cc = tint(col, k === 'g' ? gold : k === 'd' ? deep(col, 0.35) : k === 'w' ? '#eef2f4' : k === 'm' ? '#c8701a' : k === 'k' ? '#1a1a20' : col, ui);
      boxFaces(b2, cc, { xf: p => addv(o.at, rotP([p[0] * o.sc, p[1] * o.sc, p[2] * o.sc], o.yaw || 0, o.pitch || 0, o.roll || 0)), em: o.em, emc: col, er: 40 }, out);
    });
    return out;
  }
  function beastItem(items, c, P, o) {
    const q = P.proj(addv(o.at, [0, 60 * o.sc, 0]));
    if (!q) return null;
    const faces = beastFaces(o);
    items.push({ d: q[2], draw: () => { if (o.halo) add(c, () => glow(c, q[0], q[1], P.f * 220 * o.sc / q[2], TEAM[TEAM.findIndex(m => m.k === o.k)].g, 0.3 * o.halo)); drawFaces(c, P, faces, { fog: o.fog, rim: gold, rimA: 0.55 }); } });
    return q;
  }
  // The cube king: three cubes (lion, shark, eagle) that stack and open into one figure with a flaming sword.
  // Local units, feet at y 0, facing -z (toward the camera at the landing). g = which cube the box comes from.
  const KING = [
    [-60, -14, 0, 150, -26, 26, 1], [14, 60, 0, 150, -26, 26, 1], [-70, 70, 150, 200, -34, 34, 1],
    [-74, 74, 200, 330, -38, 38, 0], [-120, -74, 220, 330, -30, 30, 0], [74, 120, 220, 330, -30, 30, 0], [-124, -86, 100, 220, -24, 24, 0], [86, 124, 100, 220, -24, 24, 0],
    [-40, 40, 330, 400, -32, 32, 2], [-50, 50, 240, 310, -44, -36, 2], [-12, 12, 400, 440, -6, 30, 2], [-110, -40, 330, 350, -10, 10, 2], [40, 110, 330, 350, -10, 10, 2]
  ];
  const KCOL = [TEAM[0].c, TEAM[1].c, TEAM[2].c];
  // o: { at, sc, yaw, stack 0-1, open 0-1, fog }
  function kingFaces(o, out = []) {
    KING.forEach((bx, i) => {
      const g = bx[6], cy = [250, 100, 400][g], cub = [-70, 70, cy - 70, cy + 70, -70, 70];
      const off = (1 - o.stack) * [1, -1, 1][g] * 900, up = (1 - o.stack) * 600;
      const ui = ease(clamp(o.open * 1.4 - i * 0.03, 0, 1));
      const b2 = [0, 1, 2, 3, 4, 5].map(j => lerp(cub[j], bx[j], ui));
      b2[0] += off; b2[1] += off; b2[2] += up; b2[3] += up;
      boxFaces(b2, i === 9 ? gold : KCOL[g], { xf: p => addv(o.at, rotP([p[0] * o.sc, p[1] * o.sc, p[2] * o.sc], o.yaw || 0)) }, out);
    });
    return out;
  }

  // ---- The core lens (part 37), cropped from the robot's render. ----
  function lensPiece({ vector }) {
    const g = vector(root.SentaiRobot.render([37], { cradle: false }), -22, -22, 44, 44);
    const svg = g.firstElementChild;
    if (svg) { svg.setAttribute('viewBox', '178 222 44 44'); svg.setAttribute('overflow', 'hidden'); }
    return g;
  }
  function lensGlow(c, p, z, a, hot = 0) {
    if (a <= 0 || !p) return;
    add(c, () => { glow(c, p[0], p[1], 30 * z + 30 + 80 * hot, '#ffe08a', (0.6 + 0.4 * hot) * a); disc(c, p[0], p[1], 1.6 + 1.5 * z, rgba(white, 0.8 * a)); });
  }
  // the key's lights: marks, cube squares, the eagle's eye
  function keyLight(c, kp, kz, t, lit, sq, eye = 0, a = 1) {
    if (a <= 0) return;
    add(c, () => {
      glow(c, kp[0], kp[1], 150 * kz * (1 + 0.08 * sin(t * 2)), '#8ff0b0', 0.2 * a);
      for (let j = 0; j < 5; j++) if (lit[j] > 0) { const mp = markAt(...kp, kz, j); glow(c, ...mp, 30 + 20 * lit[j], TEAM[j].g, min(1, lit[j]) * a); disc(c, ...mp, 3.5, rgba(white, min(1, lit[j]) * a)); }
      for (let j = 0; j < SQ.length; j++) {
        const v = sq[j] || 0;
        if (v <= 0) continue;
        const x = kp[0] + kz * SQ[j][0], y = kp[1] + kz * SQ[j][1], r = 6.5 * kz;
        glow(c, x, y, 18 * kz + 14, j === DARK ? '#9aa0a8' : '#ffe08a', 0.7 * min(1, v) * a);
        c.fillStyle = rgba(j === DARK ? '#c8ccd0' : '#fff2b0', 0.85 * min(1, v) * a); c.fillRect(x - r, y - r, r * 2, r * 2);
      }
      if (eye > 0) { const ep = emblemAt(...kp, kz); glow(c, ep[0], ep[1], 60 + 50 * eye, '#ffd060', eye * a); disc(c, ep[0], ep[1], 3 + 2 * kz, rgba(white, eye * a)); }
    });
  }
  // feathered wings of light opening from (x, y); span in screen units; open 0..1
  function wings(c, x, y, span, open, col, a = 1) {
    if (a <= 0 || open <= 0) return;
    c.save(); c.globalAlpha *= a;
    for (const sd of [-1, 1]) for (let i = 8; i >= 0; i--) {
      const an = -PI / 2 + sd * (0.35 + (0.12 + i * 0.13) * open * 1.0), L = span * (0.35 + 0.65 * (i / 8)) * (0.4 + 0.6 * open), w = span * 0.05;
      const tip = polar(x, y, an, L), base1 = polar(x, y, an + PI / 2, w), base2 = polar(x, y, an - PI / 2, w);
      poly(c, [base1, polar(...tip, an + PI / 2, w * 0.4), tip, polar(...tip, an - PI / 2, w * 0.4), base2], fade(c, x, y, tip[0], tip[1], rgba(deep(col, 0.3), 0.85), rgba(col, 0.7), rgba(light(gold, 0.4), 0.35)), rgba('#fff4c8', 0.5), 1.2);
      line(c, [polar(x, y, an, L * 0.1), polar(x, y, an, L * 0.92)], rgba('#fff0c0', 0.35), 1.4);
    }
    add(c, () => glow(c, x, y, span * 0.8 * open, col, 0.35));
    c.restore();
  }
  // an animal's outline in light behind a changing guardian (local units, about 200 tall)
  const AURA = {
    shark: [[-90, -60], [-40, -90], [10, -140], [20, -95], [80, -80], [110, -60], [80, -40], [-30, -30], [-80, -10], [-110, -40], [-120, -10], [-90, -60]],
    lion: [[-70, -110], [-40, -160], [0, -175], [40, -160], [70, -110], [80, -60], [40, -20], [0, -10], [-40, -20], [-80, -60], [-70, -110]],
    elephant: [[-110, -140], [-60, -170], [0, -175], [60, -170], [110, -140], [100, -80], [40, -70], [20, -20], [10, 20], [-10, 20], [-20, -20], [-40, -70], [-100, -80], [-110, -140]],
    tiger: [[-60, -150], [-70, -190], [-30, -165], [30, -165], [70, -190], [60, -150], [70, -90], [30, -50], [0, -45], [-30, -50], [-70, -90], [-60, -150]]
  };
  function aura(c, x, y, s, k, col, u, t) {
    if (u <= 0 || u >= 1) return;
    const a = sin(u * PI), pts = AURA[k].map(([px, py]) => [x + px * s * (0.8 + 0.4 * u), y - 40 * s + py * s * (0.8 + 0.4 * u)]);
    add(c, () => {
      line(c, pts, rgba(col, 0.5 * a), 10 * s); line(c, pts, rgba(white, 0.8 * a), 2.2 * s);
      c.fillStyle = rgba(col, 0.8 * a); c.beginPath();
      for (let i = 0; i < 40; i++) { const p = pts[i % pts.length], d = (noise(i + 7400) * 60 + t * 40) % 60 * s, r = (2 + 3 * noise(i + 7401)) * s; c.rect(p[0] - r, p[1] - d - r, r * 2, r * 2); }
      c.fill();
    });
  }

  // ================================= ACT 1: Two Worlds (49 s) =================================
  // A morning wildlife tour in a forest; the guide's small white cube drops into the creek; the Link Cube over the creek
  // pulls him through a six-sided tunnel of light into Zyuland (floating cubes, block mesas, animal people), where the
  // four guardians take his cube and the elephant calls him a thief, under a ring of six sockets with one empty; a coin
  // falls out of the hunters' ship and multiplies into grunts while a hunter steps out; the forest burns; a shot cracks
  // the Link Cube, the guardians' cubes unfold into changers and they change; the guide's cube answers and the eagle's
  // wings open across the page; five lights fly into the marks, the cube squares light and the eagle's eye wakes.
  const LC = [200, 520, 1500];    // the Link Cube over the creek
  const LCH = 170;
  const TOUR = [[-10, 0], [-26, 40], [10, 52], [-40, 90], [22, 96], [-14, 120]];
  function forestBase(b, c, t, S, P, o = {}) {
    const { X, Y } = S, sky = o.sky || SKIES.morning;
    SUN = unit([-0.5, 0.6, -0.4]);
    skyBack(b, X, Y, P, sky, { sun: o.sun ?? [-0.9, 0.35], sunC: o.sunC, rays: o.rays ?? 1, t, clouds: o.clouds ?? 0.7, drift: t * 6 });
    haze(b, X, P, sky[2], 0.5, 160);
    ground(b, P, o.ground || ['#1e3a1a', '#3a6a2a', '#7aa060']);
    ribbon(b, P, pathX, 40, max(-900, P.pos[2] - 200), P.pos[2] + 3600, o.pathC || '#9a8058');
    creek(b, P, t, o.creek || ['#3a7aa0', '#7ac8e0']);
    const items = [], fog = o.fog || [sky[2], 1400, 5200];
    treeItems(items, b, P, { fog, t, burn: o.burn, dusk: o.dusk });
    if (o.items) o.items(items, fog);
    paint(items);
    return fog;
  }
  function scTour(b, c, t, S) {
    const zc = 600 + 30 * t, P = aim([pathX(zc + 150) + 40, 26, zc + 150], [pathX(zc + 20) - 10, 20, zc + 20], 0, { f: S.f });
    let cubeP = null;
    forestBase(b, c, t, S, P, { items: (items) => {
      TOUR.forEach(([dx, dz], j) => {
        const z = 560 + dz + 30 * t, p = [pathX(z) + dx, 0, z];
        items.push({ d: depthKey(P, p), draw: () => { const r = figAt(c, P, p, { kind: j ? 'civ' : 'guide', col: ['#c84a4a', '#4a7ac8', '#e0a040', '#6a4a8a', '#3a8a6a'][j % 5], hair: ['#2a2018', '#6a4020', '#1a1410'][j % 3], step: sin(t * 5 + j), face: -1 }); if (!j && r) cubeP = r.handL; } });
      });
      // two deer by the creek
      for (let d = 0; d < 2; d++) { const p = [creekX(1100 + d * 140) + 120 + d * 50, 0, 1100 + d * 140]; items.push({ d: depthKey(P, p), draw: () => { const q = P.proj(p); if (q) deer(c, q[0], q[1], P.f * 0.4 / q[2], t + d, d ? -1 : 1); } }); }
    } });
    for (let i = 0; i < 6; i++) bird(c, -S.X * 0.6 + frac(noise(i + 50) + t * 0.03) * S.X * 2, -S.Y * 0.55 + 40 * noise(i + 51) + 10 * sin(t + i), 1.4, t + i);
    motes(c, S.X, S.Y, t, 70, '#fff8d0', 0.35, 900, 0.3);
    // the cube slips out of his bag and rolls down to the creek
    const drop = phase(t, 3.6, 6.8);
    if (drop > 0) {
      const g = P.proj([pathX(560 + 30 * t) - 10, 20, 560 + 30 * t]), w = P.proj([creekX(820), 2, 820]);
      if (g && w) {
        const p = curve([g[0] - 10, g[1]], [lerp(g[0], w[0], 0.5), g[1] - 40], [w[0], w[1]], ease(drop)), r = 6 + 4 * (1 - drop);
        c.save(); c.translate(p[0], p[1] - 6 * abs(sin(drop * 14))); c.rotate(drop * 12);
        box(c, -r, -r, r * 2, r * 2, fade(c, -r, -r, r, r, white, '#d8dcd8', '#8a908a'));
        c.restore(); add(c, () => glow(c, p[0], p[1], 30, '#e8fff0', 0.5));
        if (drop >= 1) add(c, () => ring(c, w[0], w[1], 10 + 30 * phase(t, 6.8, 7.4), rgba(white, 0.6), 2));
      }
    }
    void cubeP;
  }
  function scLinkCube(b, c, t, S) {
    const { X, Y } = S, u = phase(t, 7, 10.6), dive = rise(t, 10.4, 13);
    if (t < 10.6) {
      const P = aim(mix3([150, 24, 900], [180, 40, 960], u), [250, lerp(150, 330, u), 1350], 0, { f: S.f });
      forestBase(b, c, t, S, P, { items: (items) => {
        linkCube(items, b, P, LC, LCH, t * 0.15, 0.2, t, { open: rise(t, 8, 10), halo: 1 });
        const p = [creekX(1100) - 100, 0, 1120];
        items.push({ d: depthKey(P, p), draw: () => figAt(c, P, p, { kind: 'guide', face: -1, armR: [10, -120 * rise(t, 8.5, 9.6)] }, 30) });
      } });
      // the small cube floats up to the big one
      const lift = phase(t, 7.6, 10.4), from = P.proj([creekX(1060), 6, 1060]), to = P.proj([LC[0], LC[1], LC[2] - LCH]);
      if (from && to && lift > 0) { const p = curve(from, [from[0], to[1]], to, ease(lift)); const r = 7 * (1 - lift * 0.5); c.save(); c.translate(...p); c.rotate(t * 3); box(c, -r, -r, r * 2, r * 2, fade(c, -r, -r, r, r, white, '#d8dcd8', '#8a908a')); c.restore(); add(c, () => glow(c, p[0], p[1], 40, '#e8fff0', 0.7)); }
      sqMotes(c, X, Y, t, 40, '#ffe08a', 0.4 * rise(t, 8, 10), 920, 1);
    } else {
      // the fall through the six-sided tunnel
      full(b, X, Y, ink);
      add(b, () => {
        for (let i = 0; i < 26; i++) {
          const z = frac(i / 26 - t * 0.7), r = 40 / max(0.02, z), a = clamp(1 - z, 0, 1) * clamp(z * 6, 0, 1), rot = t * 0.4 + i * 0.05;
          b.save(); b.rotate(rot);
          b.strokeStyle = rgba(i % 3 ? '#9af0b0' : gold, 0.55 * a); b.lineWidth = 2 + 6 * (1 - z); b.strokeRect(-r, -r, r * 2, r * 2);
          b.restore();
        }
        for (let i = 0; i < 80; i++) { const an = noise(i + 7600) * tau, z = frac(noise(i + 7601) - t * 0.9), r0 = 30 / max(0.03, z), r1 = r0 * 1.25; line(b, [polar(0, 0, an, r0), polar(0, 0, an, r1)], rgba('#e8fff0', 0.5 * (1 - z)), 2); }
        glow(b, 0, 0, 200, '#fff2b8', 0.5);
      });
      const tm = phase(t, 10.6, 13);
      c.save(); c.translate(sin(t * 2) * 30, -20 + 30 * tm); c.rotate(t * 1.6);
      figure(c, 0, 80, 0.7 * (1 - tm * 0.5), { kind: 'guide', armL: [-30, -60], armR: [30, -60], shout: true });
      c.restore();
      if (dive > 0.85) full(c, X, Y, rgba('#fff8e0', (dive - 0.85) * 4));
    }
  }
  function zyuBase(b, c, t, S, P, o = {}) {
    const { X, Y } = S, sky = SKIES.zyu, fog = [sky[2], 1800, 7000];
    SUN = unit([0.4, 0.7, -0.5]);
    skyBack(b, X, Y, P, sky, { sun: [0.7, 0.4], sunC: '#ffe8b0', clouds: 0.5, drift: t * 5, t });
    haze(b, X, P, sky[2], 0.4, 200);
    ground(b, P, ['#6a8a4a', '#8ab060', '#d8e0a0']);
    plaza(b, P, fog);
    const items = [];
    zyulandItems(items, b, P, t, { fog, skipFloat: o.skipFloat });
    linkCube(items, b, P, [0, 380, 1500], 150, 0.3 + t * 0.08, 0.15, t, { open: o.open ?? 0.5, halo: 0.8, fog });
    const hc = addv(HINTC, [0, 30 * sin(t * 0.5), 0]), hq = P.proj(hc);
    if (hq) { const faces = cubeFaces(hc, 110, 0.5 + t * 0.05, 0.1, '#a08a6a', { top: '#6ac060' }); items.push({ d: hq[2], draw: () => drawFaces(b, P, faces, { fog }) }); }
    if (o.items) o.items(items, fog);
    paint(items);
    return fog;
  }
  const CROWD = Array.from({ length: 34 }, (_, i) => ({ p: [(noise(i + 4200) - 0.5) * 900, 0, 700 + noise(i + 4201) * 900], k: FOLK[i % FOLK.length], col: ['#8a4a3a', '#3a6a8a', '#8a7a3a', '#5a3a6a', '#3a7a5a'][i % 5] }));
  const GPOS = [[-160, 0, 1260], [-60, 0, 1220], [60, 0, 1220], [160, 0, 1260]];
  function scZyuland(b, c, t, S) {
    const u = phase(t, 13, 19), P = aim([-520 + 420 * u, 560 - 300 * u, -350 + 450 * u], [80 * u, 220 - 80 * u, 1350], 0.05 * (1 - u), { f: S.f });
    zyuBase(b, c, t, S, P, { items: (items) => {
      for (const cr of CROWD) items.push({ d: depthKey(P, cr.p), draw: () => figAt(c, P, cr.p, { kind: 'zyu', beast: cr.k, col: cr.col, step: sin(t * 3 + cr.p[0]) * 0.3, face: cr.p[0] > 0 ? -1 : 1 }) });
      GUARD.forEach((gi, j) => items.push({ d: depthKey(P, GPOS[j]), draw: () => figAt(c, P, GPOS[j], { kind: 'zyu', beast: TEAM[gi].k, col: deep(TEAM[gi].c, 0.3), face: -1 }, 30) }));
      // the guide arrives through the cube's keyhole and lands on the plaza
      const land = rise(t, 13.4, 15), p = [0, 380 * (1 - land), 1300 - 40 * land];
      items.push({ d: depthKey(P, p) - 2, draw: () => figAt(c, P, p, { kind: 'guide', face: -1, kneel: gate(t, 14.8, 15, 15.8, 16.4), armL: land < 1 ? [-30, -70] : null }) });
    } });
    // the hint: a still shape on a far floating cube
    const hp = P.proj(addv(HINTC, [0, 30 * sin(t * 0.5) + 110, 0]));
    if (hp && t > 15) { c.save(); c.globalAlpha *= 0.8 * rise(t, 15, 16.2); figure(c, hp[0], hp[1], P.f * 110 / hp[2] / 200, { kind: 'civ', col: '#5a5c62', hair: '#3a3c42', face: -1 }); c.restore(); }
    motes(c, S.X, S.Y, t, 60, '#fff4c0', 0.3, 940, 0.4);
  }
  function scAccuse(b, c, t, S) {
    const u = phase(t, 19, 23), P = aim([60 - 30 * u, 52, 1010 + 20 * u], [-20, 52, 1300], 0, { f: S.f * 1.05 });
    zyuBase(b, c, t, S, P, { items: (items) => {
      GUARD.forEach((gi, j) => {
        if (j === 2) return;
        const p = [GPOS[j][0] * 0.6 + 40, 0, GPOS[j][2] + 40];
        items.push({ d: depthKey(P, p), draw: () => figAt(c, P, p, { kind: 'zyu', beast: TEAM[gi].k, col: deep(TEAM[gi].c, 0.3), face: -1, armL: j === 0 ? [-20, -40] : null }, 30) });
      });
    } });
    // close up: the elephant guardian holds up the cube and points; the guide protests
    const { X, Y } = S, s = Y / 330, ex = -X * 0.25, gx = X * 0.32, fy = Y * 0.98;
    const r = figure(c, ex, fy, s * 1.15, { kind: 'zyu', beast: 'elephant', col: deep(TEAM[3].c, 0.3), armR: [70, -60], armL: [-20, -150] });
    figure(c, gx, fy, s, { kind: 'guide', face: -1, armL: [-36, -90 * gate(t, 20, 20.4, 22.4, 23)], armR: [26, -80 * gate(t, 20.2, 20.6, 22.4, 23)], shout: t > 20.4 && t < 21.4 });
    if (r) { const p = r.handL, sz = 10 * s; c.save(); c.translate(p[0], p[1] - sz * 1.4); c.rotate(sin(t) * 0.2); box(c, -sz, -sz, sz * 2, sz * 2, fade(c, -sz, -sz, sz, sz, white, '#d8dcd8', '#8a908a')); c.restore(); add(c, () => glow(c, p[0], p[1] - sz * 1.4, 60 * s, '#e8fff0', 0.5)); }
    // the ring of six sockets above them: five lit, one empty
    const rc = [0, -Y * 0.3], rr = min(X * 0.3, 260), on = rise(t, 19.4, 20.6);
    for (let j = 0; j < 6; j++) {
      const an = -PI / 2 + j * tau / 6 + t * 0.15, p = [rc[0] + cos(an) * rr, rc[1] + sin(an) * rr * 0.32], sz = 34 * (0.85 + 0.25 * sin(an));
      const filled = j < 5, col = filled ? [TEAM[0].c, TEAM[1].c, TEAM[2].c, TEAM[3].c, TEAM[4].c][j] : null;
      c.save(); c.globalAlpha *= on;
      if (filled) { add(c, () => glow(c, p[0], p[1], sz * 3, col, 0.5)); box(c, p[0] - sz / 2, p[1] - sz / 2, sz, sz, fade(c, p[0] - sz, p[1] - sz, p[0] + sz, p[1] + sz, white, light(col, 0.4), col)); }
      else { c.strokeStyle = rgba('#8a8a8a', 0.6); c.lineWidth = 2; c.setLineDash([4, 4]); c.strokeRect(p[0] - sz / 2, p[1] - sz / 2, sz, sz); c.setLineDash([]); }
      c.restore();
    }
    if (t > 20.6 && t < 22.6) { c.save(); c.globalAlpha *= gate(t, 20.6, 20.9, 22.2, 22.6); label(c, ex, -Y * 0.08, 'THIEF!', S.wide ? 46 : 38, white); c.restore(); }
  }
  // the Deathgalien hunter's position in the forest
  const HUNT = [520, 0, 1900];
  const MOEBA = Array.from({ length: 12 }, (_, i) => [HUNT[0] - 380 + 70 * (i % 6) + 30 * noise(i + 7700), 0, HUNT[2] - 260 - 80 * floor4(i * 2) + 40 * noise(i + 7701)]);
  function scCoin(b, c, t, S) {
    const { X, Y } = S, P = aim([HUNT[0] - 60, 36 + 10 * phase(t, 23, 27), HUNT[2] - 480], [HUNT[0] - 40, 100, HUNT[2] - 150], 0, { f: S.f });
    const shipP = [HUNT[0] + 200, 1400, HUNT[2] + 2600];
    const fall = phase(t, 23.6, 24.8), split = phase(t, 24.8, 25.8);
    forestBase(b, c, t, S, P, { sky: skyMix('morning', 'smoke', 0.35), sun: [-1.4, 0.3], items: (items) => {
      if (split > 0) MOEBA.forEach((p, i) => items.push({ d: depthKey(P, p), draw: () => { const u = rise(t, 24.9 + i * 0.05, 25.6 + i * 0.05); if (u < 1) { const q = P.proj([HUNT[0] + (p[0] - HUNT[0]) * split, 6 + 60 * sin(split * PI), HUNT[2] - 200 + (p[2] - HUNT[2] + 200) * split]); if (q) coin(c, q[0], q[1], P.f * 7 / q[2], t + i, 1 - u); } if (u > 0) figAt(c, P, p, { kind: 'moeba', a: u, face: p[0] > HUNT[0] ? -1 : 1, step: sin(t * 4 + i) * 0.3 }, 30); } }));
      const hp = [HUNT[0], 0, HUNT[2] + 40], step = rise(t, 25.4, 26.6);
      items.push({ d: depthKey(P, hp), draw: () => { if (step > 0) figAt(c, P, [hp[0] + 60 * (1 - step), 0, hp[2]], { kind: 'hunter', a: step, armR: [50, -40] }, 40); } });
    } });
    const sp = P.proj(shipP);
    if (sp) ship(c, sp[0], sp[1], P.f * 600 / sp[2], t);
    if (fall > 0 && fall < 1 && sp) { const to = P.proj([HUNT[0], 10, HUNT[2] - 200]); if (to) { const p = mix(sp, to, fall * fall); coin(c, p[0], p[1], 10 + 4 * fall, t); } }
    if (split > 0 && split < 1) { const q = P.proj([HUNT[0], 10, HUNT[2] - 200]); if (q) add(c, () => ring(c, q[0], q[1], 20 + 200 * split, rgba('#ffe08a', 0.6 * (1 - split)), 3)); }
    if (t > 26) { c.save(); c.globalAlpha *= gate(t, 26, 26.3, 26.8, 27.1); label(c, 0, -Y * 0.6, '"A NEW PLAYGROUND."', S.wide ? 34 : 24, '#ffd0ff'); c.restore(); }
  }
  const burnAt = (t, t0) => tr => clamp((t - t0 - (hypot(tr.x - HUNT[0], tr.z - HUNT[2]) / 900)) / 3, 0, 1);
  function scFire(b, c, t, S) {
    const { X, Y } = S, u = phase(t, 27, 30), P = aim([pathX(900) + 40, 50, 760 + 120 * u], [pathX(1300), 70, 1500], 0.03 * sin(t * 3), { f: S.f });
    forestBase(b, c, t, S, P, { sky: skyMix('morning', 'smoke', 0.8), sun: [-1.4, 0.3], sunC: '#ff8a40', rays: 0, clouds: 0.3, burn: tr => min(0.7, burnAt(t, 25)(tr) + 0.25), ground: ['#1a140e', '#3a2a1a', '#8a5a2a'], items: (items) => {
      for (let j = 0; j < 5; j++) { const z = 1300 - 60 * (t - 27) * 3 - j * 30, p = [pathX(z) + (j - 2) * 22, 0, z]; items.push({ d: depthKey(P, p), draw: () => figAt(c, P, p, { kind: 'civ', col: ['#c84a4a', '#4a7ac8', '#e0a040', '#6a4a8a', '#3a8a6a'][j], step: sin(t * 9 + j), shout: true }) }); }
    } });
    motes(c, X, Y, t, 160, '#ffa040', 0.7, 960, 2.5, 1.2);
    full(c, X, Y, rgba('#ff4a10', 0.08 + 0.04 * sin(t * 5)));
  }
  function scChange4(b, c, t, S) {
    const { X, Y } = S, P = aim([LC[0] + 20, 60, LC[2] - 760], [LC[0], 200, LC[2]], 0, { f: S.f });
    const shot = rise(t, 30.6, 31), crack = rise(t, 31, 32.6);
    const fl = forestBase(b, c, t, S, P, { sky: SKIES.smoke, sun: [-1.4, 0.3], sunC: '#ff8a40', rays: 0, clouds: 0.2, burn: tr => min(0.85, burnAt(t, 25)(tr) + 0.3), ground: ['#1a140e', '#3a2a1a', '#8a5a2a'], items: (items, fog) => {
      linkCube(items, b, P, [LC[0], 330, LC[2]], LCH, 0.5 + t * 0.05, 0.2, t, { open: 0.4 + 0.6 * crack, crack, halo: 0.6, fog });
    } });
    void fl;
    // the hunter's shot from the right
    if (shot > 0 && shot < 1) { const to = P.proj([LC[0] + 60, 330, LC[2] - LCH]); if (to) add(c, () => { line(c, [[X * 1.2, to[1] + 80], to], rgba(vioH, 0.9 * (1 - shot)), 6); glow(c, to[0], to[1], 140, vio, 0.8 * (1 - shot)); }); }
    // the four in a row, close; their cubes flip open into changers; the beasts' outlines; the suits
    const s = Y / 380, xs = [-0.6, -0.2, 0.2, 0.6].map(v => v * min(X, Y * 1.3));
    GUARD.forEach((gi, j) => {
      const tj = 32.4 + j * 0.55, u = phase(t, tj, tj + 1.4), suit = rise(t, tj + 0.6, tj + 1.1), fx = xs[j], fy = Y * 0.92;
      aura(c, fx, fy - 30 * s, s * 1.4, TEAM[gi].k, TEAM[gi].g, u, t);
      const r = figure(c, fx, fy, s, { kind: suit > 0.5 ? 'suit' : 'zyu', beast: TEAM[gi].k, col: deep(TEAM[gi].c, 0.3), i: gi, suit, armR: t < tj + 0.6 ? [26, -110 * rise(t, 31.8, 32.3)] : [20, -40] });
      if (r && t < tj + 0.6) {
        const p = r.handR, o2 = rise(t, tj - 0.4, tj), sz = 9 * s;
        add(c, () => glow(c, p[0], p[1] - sz, 50 * s * (0.5 + o2), TEAM[gi].g, 0.5 + 0.5 * o2));
        c.save(); c.translate(p[0], p[1] - sz);
        for (let q = 0; q < 4; q++) { c.save(); c.rotate(q * PI / 2); c.transform(1, 0, 0, max(0.1, 1 - o2 * 0.6), 0, -sz * o2); box(c, -sz, -sz * 0.2, sz * 2, sz * 0.4 + sz * o2, fade(c, -sz, -sz, sz, sz, white, light(TEAM[gi].c, 0.3), TEAM[gi].c)); c.restore(); }
        box(c, -sz * 0.6, -sz * 0.6, sz * 1.2, sz * 1.2, gold);
        c.restore();
      }
    });
    const cl = gate(t, 32.1, 32.4, 33.6, 34.2);
    if (cl > 0) { c.save(); c.globalAlpha *= cl; label(c, 0, -Y * 0.62, 'INSTINCT, AWAKEN!', S.wide ? 52 : 34, white); c.restore(); }
    motes(c, X, Y, t, 120, '#ffa040', 0.6, 980, 2.2, 1.1);
  }
  function scEagle(b, c, t, S) {
    const { X, Y } = S, P = aim([pathX(1500) + 80, 26, 1180], [pathX(1500) + 140, 70, 1700], 0, { f: S.f });
    forestBase(b, c, t, S, P, { sky: SKIES.smoke, sun: [-1.4, 0.3], sunC: '#ff8a40', rays: 0, clouds: 0.2, burn: tr => min(0.9, burnAt(t, 25)(tr) + 0.3), ground: ['#1a140e', '#3a2a1a', '#8a5a2a'] });
    full(b, X, Y, rgba('#100604', 0.4));
    const s = Y / 300, fx = 0, fy = Y * 0.95, ans = rise(t, 37.4, 38.4), suit = rise(t, 38.6, 39.2), open = rise(t, 39, 40.6);
    wings(c, fx, fy - 180 * s, X * 1.2, open, TEAM[RED].c, 0.8 * (1 - rise(t, 40.6, 41)));
    if (ans > 0 && suit < 1) add(c, () => { for (let r = 0; r < 3; r++) ring(c, fx, fy - 90 * s, (30 + 260 * frac(t * 0.8 + r / 3)) * s, rgba('#ffe08a', 0.4 * ans * (1 - frac(t * 0.8 + r / 3))), 2.4); });
    const r = figure(c, fx, fy, s, { kind: suit > 0.5 ? 'suit' : 'guide', i: RED, suit, kneel: 1 - rise(t, 37.8, 38.6), armL: [-10, -70 + 30 * ans], armR: suit > 0.5 ? [40, -30] : [10, -60] });
    if (r && suit < 0.6) { const p = [lerp(r.handL[0], r.handR[0], 0.5), r.handL[1] - 10 * s], sz = 9 * s; c.save(); c.translate(...p); c.rotate(t * 0.8 * ans); box(c, -sz, -sz, sz * 2, sz * 2, fade(c, -sz, -sz, sz, sz, white, ans > 0 ? '#ffe8a0' : '#d8dcd8', ans > 0 ? gold : '#8a908a')); c.restore(); add(c, () => glow(c, p[0], p[1], (30 + 120 * ans) * s, '#ffe08a', 0.4 + 0.6 * ans)); }
    if (suit > 0 && suit < 1) add(c, () => glow(c, fx, fy - 100 * s, 260 * s, TEAM[RED].g, 0.5 * sin(suit * PI)));
    motes(c, X, Y, t, 100, '#ffa040', 0.5, 990, 2, 1);
    sqMotes(c, X, Y, t, 50, '#ffe08a', 0.5 * ans, 995, 1.5, 1.2);
  }
  function scFive(b, c, t, S) {
    const { X, Y } = S, P = aim([LC[0], 60, LC[2] - 900], [LC[0], 180, LC[2]], 0, { f: S.f });
    forestBase(b, c, t, S, P, { sky: skyMix('smoke', 'dusk', 0.4), sun: [-1.4, 0.3], sunC: '#ff8a40', rays: 0, clouds: 0.2, burn: tr => min(0.8, burnAt(t, 25)(tr) + 0.25), ground: ['#1a140e', '#3a2a1a', '#8a5a2a'], items: (items, fog) => {
      linkCube(items, b, P, [LC[0], 330, LC[2]], LCH, 0.5 + t * 0.05, 0.2, t, { open: 0.7, crack: 1, halo: 0.8, fog });
    } });
    const s = Y / 420, pts = [];
    for (let j = 0; j < 5; j++) {
      const fx = (j - 2) * min(X * 0.36, Y * 0.42), fy = Y * 0.9 - abs(j - 2) * 14 * s;
      const r = figure(c, fx, fy, s, { kind: 'suit', i: j, armR: j === RED ? [30, -100 * gate(t, 42, 42.4, 44, 44.6)] : null });
      pts.push(r ? [r.head[0], r.head[1] + 30 * s] : null);
    }
    motes(c, X, Y, t, 80, '#ffa040', 0.4, 1010, 1.6, 1);
    return pts;
  }

  async function charge({ rotor }) {
    const { X, Y, k, place, vector, shoot } = theatre(), rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('zyuohger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, kz = wide ? 0.42 : 0.5, kHome = wide ? [-X + 170, -Y + 150] : [-X + 120, -Y + 140];
    const S = { X, Y, f: wide ? 660 : 720, wide };
    const list = [[0, scTour], [7, scLinkCube], [13, scZyuland], [19, scAccuse], [23, scCoin], [27, scFire], [30, scChange4], [36.6, scEagle], [41, scFive]];

    await shoot(49000, safe('Act 1', (b, c, t) => {
      const enter = rise(t, 0, 2.4), kzNow = lerp(rect.width / 240 / k, kz, enter), kp0 = mix(start, kHome, enter);
      const mid = rise(t, 46.4, 47.4), kp = mix(kp0, [0, -Y * 0.05], mid), kzc = lerp(kzNow, wide ? 0.95 : 1.05, mid);
      const shake = gate(t, 30.6, 30.8, 31.2, 31.8) * 4;
      for (const ctx of [b, c]) ctx.translate(sin(t * 53) * shake, cos(t * 47) * shake);
      const { res } = shots(b, c, t, S, list);
      // five lights fly from the five into the marks; then the cube squares, one by one, and the eagle's eye
      const lit = TEAM.map((_, j) => rise(t, 44.4 + j * 0.15, 44.8 + j * 0.15));
      const sq = SQ.map((_, j) => j === DARK ? 0 : rise(t, 45.2 + j * 0.08, 45.5 + j * 0.08));
      const eye = rise(t, 46.6, 47.4);
      if (res && t > 43) for (let j = 0; j < 5; j++) {
        const fu = phase(t, 43.0 + j * 0.15, 44.6 + j * 0.15);
        if (!res[j] || fu <= 0 || fu >= 1) continue;
        const to = markAt(...kp, kzc, j), ctl = [lerp(res[j][0], to[0], 0.4), min(res[j][1], to[1]) - Y * 0.5];
        add(c, () => { for (let q = 0; q < 10; q++) { const pq = curve(res[j], ctl, to, ease(max(0, fu - q * 0.02))), r = 7 - q * 0.5; c.fillStyle = rgba(q ? TEAM[j].g : white, q ? 0.6 - q * 0.05 : 1); c.fillRect(pq[0] - r, pq[1] - r, r * 2, r * 2); } const p = curve(res[j], ctl, to, ease(fu)); glow(c, p[0], p[1], 70, TEAM[j].g, 0.9); });
      }
      if (eye > 0) wings(c, ...emblemAt(...kp, kzc), 260 * kzc, eye, TEAM[RED].c, 0.8 * (1 - rise(t, 48, 48.8)));
      keyLight(c, kp, kzc, t, lit, sq, eye, enter * (1 - rise(t, 48.4, 49)));
      place(key, kp[0], kp[1], kzc, 0, 1 - rise(t, 48.6, 49));
      const fin = rise(t, 48.1, 49);
      if (fin > 0) { add(c, () => glow(c, kp[0], kp[1], 200 + 2400 * fin, '#fff0c0', fin * 0.8)); full(c, X, Y, rgba(warm, 0.88 * fin)); }
      // the reveal: the first shot opens out of a square in the key's eagle
      if (t < 2.2) {
        const rv = rise(t, 0.3, 2.2), r = lerp(20, hypot(X, Y) * 1.2, rv), ep = emblemAt(...kp0, kzNow);
        c.save(); c.beginPath(); c.rect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6); c.save(); c.translate(...ep); c.rotate(rv * PI / 4); c.rect(-r, -r, r * 2, r * 2); c.restore(); c.fillStyle = ink; c.fill('evenodd'); c.restore();
      }
    })).finished;
    if (rotor.isConnected && !reduced()) {
      const veil = pageLayer();
      svgEl('rect', { width: '100%', height: '100%', fill: warm }, veil);
      veil.animate([{ opacity: 0.88 }, { opacity: 0.88, offset: 0.5 }, { opacity: 0 }], { duration: 900 }).finished.then(() => veil.remove(), () => veil.remove());
    }
  }

  // ================================= ACT 2: The Cube Animals (40 s) =================================
  // Set pieces, not a chase. A cube drops out of the smoke and unfolds into the eagle, which lifts the lens over the
  // burning forest; in a clearing, grunts on flying triangle ships come in waves and each meets its own stand-off (the
  // shark dives, the lion leaps, the elephant stomps, the tiger pounces); the beaten hunter gets a "Continue" coin and
  // rises giant; five cubes fall out of the sky and unfold into giant animals round the lens; a stair of floating cubes
  // climbs out of the smoke into clear sky with the lens passed animal to animal, while far off a grey cube half unfolds
  // into a shape nobody knows and folds shut; and below them the burned forest grows back, block by block.
  const CL = [200, 0, 1500];   // the clearing (where the Link Cube stood)
  const triShip = (c, x, y, s, an, a = 1) => {
    if (s < 0.05 || a <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(an); c.scale(s, s);
    poly(c, [[-26, 10], [26, 10], [0, -14]], fade(c, 0, -14, 0, 10, '#9a8aaa', '#4a4058', '#1a1622'), rgba('#ff4ab8', 0.7), 1.4);
    add(c, () => glow(c, 0, 12, 18, '#ff4ab8', 0.6));
    figure(c, 0, -4, 0.14, { kind: 'moeba' });
    c.restore();
  };
  function eagleCarry(items, c, P, at, t, u = 1, sc = 0.9, yaw = 0) {
    const flap = sin(t * 5) * 0.25;
    beastItem(items, c, P, { k: 'eagle', at, sc, yaw, roll: flap * 0.3, u, col: TEAM[RED].c, halo: u });
    return P.proj(addv(at, [0, 30 * sc, 0]));
  }
  function shotUnfold(b, c, s, S) {
    const { X, Y } = S, u = phase(s, 0, 6);
    const fall = rise(s, 0.3, 2.0), unf = phase(s, 1.8, 3.6);
    const at = [CL[0] + 40 * u, lerp(1300, 380, fall) + 200 * rise(s, 3.8, 6), CL[2] - 200];
    const P = aim([at[0] - 380 + 120 * u, max(160, at[1] - 140), at[2] - 420], [at[0], at[1] + 40, at[2]], 0, { f: S.f });
    let lens = null;
    forestBase(b, c, s + 30, S, P, { sky: SKIES.smoke, sun: [-1.4, 0.3], sunC: '#ff8a40', rays: 0, clouds: 0.2, burn: () => 0.55, ground: ['#1a140e', '#3a2a1a', '#8a5a2a'], items: (items) => {
      lens = eagleCarry(items, c, P, at, s, unf, 1.4, -0.6);
    } });
    if (lens) lens = [lens[0], lens[1] + 40 * P.f / lens[2], clamp(P.f * 2.2 / lens[2], 0.6, 3)];
    if (unf > 0 && unf < 1 && lens) add(c, () => glow(c, lens[0], lens[1], 200, '#ffe08a', 0.5 * sin(unf * PI)));
    motes(c, X, Y, s, 140, '#ffa040', 0.6, 1100, 2.4, 1.1);
    return { lens };
  }
  function shotStand(b, c, s, S) {
    const { X, Y } = S, sub2 = floor((s - 6) / 2.25), lu = frac((s - 6) / 2.25), j = clamp(sub2, 0, 3), gi = GUARD[j];
    const ang = -0.9 + j * 0.6, R = 380, cam = [CL[0] + sin(ang) * R, 90, CL[2] - cos(ang) * R];
    const P = aim(cam, [CL[0], 170, CL[2]], 0, { f: S.f * 1.35 });
    const hov = [CL[0], 330 + 20 * sin(s * 2), CL[2] + 120];
    let lens = null;
    forestBase(b, c, s + 30, S, P, { sky: skyMix('smoke', 'dusk', 0.2), sun: [-1.4, 0.3], sunC: '#ff8a40', rays: 0, clouds: 0.2, burn: () => 0.6, ground: ['#1a140e', '#3a2a1a', '#8a5a2a'], items: (items) => {
      lens = eagleCarry(items, c, P, hov, s, 1, 0.8, ang + PI / 2);
      // the wave of ships for this stand-off
      for (let i = 0; i < 7; i++) {
        const an = ang + PI + (i - 3) * 0.22, d = 420 - 140 * lu, p = [CL[0] + sin(an) * d, 220 + 60 * sin(i + s * 2), CL[2] - cos(an) * d];
        const hit = rise(lu, 0.55 + i * 0.02, 0.75 + i * 0.02);
        items.push({ d: depthKey(P, p), draw: () => { const q = P.proj([p[0], p[1] - 300 * hit * hit, p[2]]); if (q) { triShip(c, q[0], q[1], P.f * 1.8 / q[2], hit * 3 + 0.2 * sin(s * 3 + i), 1 - hit); if (hit > 0 && hit < 1) add(c, () => glow(c, q[0], q[1], P.f * 60 / q[2], '#ffa060', 0.6 * (1 - hit))); } } });
      }
      // the guardian's move
      const gp = mix3([CL[0] + sin(ang + PI) * -60, 0, CL[2] - cos(ang + PI) * -60], [CL[0] + sin(ang + PI) * 180, 0, CL[2] - cos(ang + PI) * 180], ease(lu));
      const k = TEAM[gi].k, jump = k === 'shark' ? 1 - rise(lu, 0.2, 0.6) : k === 'lion' || k === 'tiger' ? sin(clamp((lu - 0.2) / 0.5, 0, 1) * PI) : 0;
      const p = [gp[0], (k === 'shark' ? 380 : 160) * jump, gp[2]];
      items.push({ d: depthKey(P, p), draw: () => {
        figAt(c, P, p, { kind: 'suit', i: gi, armR: [40, -80], armL: [-40, -60], step: k === 'elephant' ? 0 : 0.8, kneel: k === 'elephant' ? gate(lu, 0.4, 0.5, 0.6, 0.7) : 0 }, 56);
        const q = P.proj(p);
        if (!q) return;
        const z = P.f / q[2];
        if (k === 'shark' && lu > 0.55) add(c, () => { const w = phase(lu, 0.55, 1); for (let r = 0; r < 3; r++) ring(c, q[0], q[1], (40 + 300 * clamp(w * 1.4 - r * 0.15, 0, 1)) * z, rgba('#9ad8ff', 0.6 * (1 - w)), 3); c.fillStyle = rgba('#d8f4ff', 0.7 * (1 - w)); c.beginPath(); for (let i = 0; i < 40; i++) { const an = noise(i + 7800) * PI + PI, d = 200 * w * z * (0.4 + noise(i + 7801)); c.moveTo(q[0] + cos(an) * d + 3, q[1] + sin(an) * d * 1.4); c.arc(q[0] + cos(an) * d, q[1] + sin(an) * d * 1.4, 3, 0, tau); } c.fill(); });
        if (k === 'elephant' && lu > 0.5) add(c, () => { const w = phase(lu, 0.5, 1); for (let r = 0; r < 2; r++) { c.save(); c.translate(q[0], q[1]); c.scale(1, 0.3); ring(c, 0, 0, (40 + 600 * clamp(w * 1.3 - r * 0.2, 0, 1)) * z, rgba('#c8ffb0', 0.6 * (1 - w)), 6); c.restore(); } });
        if (k === 'lion' && lu > 0.3 && lu < 0.8) add(c, () => glow(c, q[0], q[1] - 120 * z, 200 * z, TEAM[gi].g, 0.5));
        if (k === 'tiger' && lu > 0.5 && lu < 0.85) add(c, () => { for (let r = 0; r < 3; r++) line(c, [[q[0] - 80 * z + r * 30 * z, q[1] - 220 * z], [q[0] + 20 * z + r * 30 * z, q[1] - 40 * z]], rgba(white, 0.9 * sin(phase(lu, 0.5, 0.85) * PI)), 4); });
      } });
    } });
    if (lens) lens = [lens[0], lens[1] + 34 * P.f / lens[2], clamp(P.f * 1.9 / lens[2], 0.6, 3)];
    motes(c, X, Y, s, 100, '#ffa040', 0.45, 1120, 2, 1);
    return { lens };
  }
  function shotContinue(b, c, s, S) {
    const { X, Y } = S, u = phase(s, 15, 20), P = aim([HUNT[0] - 300, 40, HUNT[2] - 900 - 200 * u], [HUNT[0], 140 + 600 * rise(s, 17, 19.5), HUNT[2]], 0, { f: S.f });
    const grow = rise(s, 17.2, 19.5), down = 1 - rise(s, 16.6, 17.4);
    forestBase(b, c, s + 30, S, P, { sky: skyMix('smoke', 'dusk', 0.3), sun: [-1.4, 0.3], sunC: '#ff8a40', rays: 0, clouds: 0.2, burn: () => 0.6, ground: ['#1a140e', '#3a2a1a', '#8a5a2a'], items: (items) => {
      const p = [HUNT[0], 0, HUNT[2]];
      items.push({ d: depthKey(P, p) - 3000 * grow, draw: () => {
        if (grow <= 0) figAt(c, P, p, { kind: 'hunter', kneel: down, bow: down }, 32);
        else { figAt(c, P, p, { kind: 'hunter', armR: [60, -60], armL: [-50, -110 * grow] }, lerp(32, 900, grow)); }
      } });
    } });
    const shipP = P.proj([HUNT[0] + 300, 1800, HUNT[2] + 3200]);
    if (shipP) ship(c, shipP[0], shipP[1], P.f * 800 / shipP[2], s);
    const fall = phase(s, 15.4, 16.8), to = P.proj([HUNT[0], 60, HUNT[2]]);
    if (fall > 0 && fall < 1 && shipP && to) { const p = mix(shipP, to, fall * fall); coin(c, p[0], p[1], 16, s * 1.5); add(c, () => line(c, [shipP, p], rgba('#ffe08a', 0.3), 2)); }
    if (fall >= 1 && grow < 1 && to) add(c, () => { glow(c, to[0], to[1], 300 * (0.5 + grow), '#ffe08a', 0.4 * (1 - grow)); for (let r = 0; r < 3; r++) ring(c, to[0], to[1], (20 + 300 * clamp(grow * 1.4 - r * 0.2, 0, 1)), rgba(vioH, 0.6 * (1 - grow)), 3); });
    const cl = gate(s, 16, 16.3, 17.4, 17.8);
    if (cl > 0) { c.save(); c.globalAlpha *= cl; scorePanel(c, 0, -Y * 0.55, S.wide ? 40 : 28, 'CONTINUE?', 'CONTINUE?', 0); c.restore(); }
    motes(c, X, Y, s, 100, '#ffa040', 0.45, 1130, 2, 1);
    return { lens: null };
  }
  const ANIM = [0, 1, 2, 3, 4].map(j => ({ k: TEAM[j].k, an: (j - 2) * 0.5, d: 520 }));
  function shotFive(b, c, s, S) {
    const { X, Y } = S, u = phase(s, 20, 26), P = aim([CL[0] + 140 - 280 * u, 240 + 100 * u, CL[2] - 760], [CL[0], 260, CL[2] + 200], 0, { f: S.f * 0.95 });
    const hov = [CL[0], 520, CL[2]];
    let lens = null;
    forestBase(b, c, s + 30, S, P, { sky: skyMix('smoke', 'dusk', 0.5), sun: [-1.4, 0.3], sunC: '#ff8a40', rays: 0, clouds: 0.3, burn: () => 0.6, ground: ['#1a140e', '#3a2a1a', '#8a5a2a'], items: (items) => {
      ANIM.forEach((a, j) => {
        const fall = rise(s, 20.2 + j * 0.4, 21.4 + j * 0.4), unf = phase(s, 21.4 + j * 0.4, 23.2 + j * 0.4);
        const at = [CL[0] + sin(a.an) * a.d, lerp(2600, j === RED ? 420 : 0, fall), CL[2] + 300 + cos(a.an) * a.d * 0.5 - 200];
        if (j === RED) { lens = eagleCarry(items, c, P, at, s, max(0.999, unf), 1.4, -PI / 2); return; }
        beastItem(items, c, P, { k: a.k, at, sc: 2.2, yaw: -PI / 2 + (j - 2) * 0.2, u: unf, col: TEAM[j].c, halo: unf });
        if (fall >= 1 && unf < 0.2) { const q = P.proj(at); if (q) items.push({ d: q[2] - 1, draw: () => add(c, () => { c.save(); c.translate(q[0], q[1]); c.scale(1, 0.3); ring(c, 0, 0, P.f * 400 * phase(s, 21.4 + j * 0.4, 22.2 + j * 0.4) / q[2], rgba(TEAM[j].g, 0.6), 4); c.restore(); }) }); }
      });
    } });
    if (lens) lens = [lens[0], lens[1] + 50 * P.f / lens[2], clamp(P.f * 3 / lens[2], 0.6, 3)];
    void hov;
    motes(c, X, Y, s, 80, '#ffa040', 0.35, 1140, 1.6, 1);
    return { lens };
  }
  // the cube stair: floating cubes climbing out of the smoke
  const STAIR = Array.from({ length: 14 }, (_, i) => [CL[0] - 900 + i * 180 + 60 * sin(i * 1.7), 300 + i * 220, CL[2] + 400 + i * 160]);
  function shotStair(b, c, s, S) {
    const { X, Y } = S, u = phase(s, 26, 33), clear = rise(s, 28, 32);
    const look = mix3(STAIR[2], STAIR[12], u), P = aim(addv(look, [-460, 60, -700]), addv(look, [0, 40, 0]), 0.04, { f: S.f });
    const sky = skyMix('smoke', 'clear', clear), fog = [sky[2], 1500, 6000];
    SUN = unit([0.4, 0.7, -0.5]);
    skyBack(b, X, Y, P, sky, { sun: [0.4, 0.3], sunC: '#ffe8c0', rays: clear, clouds: 0.6 * clear, t: s, drift: s * 8 });
    // the smoke sea below
    for (let r = 0; r < 6; r++) {
      const y = P.horizon + 60 + r * Y * 0.3;
      c.save(); b.save(); b.globalAlpha *= 1 - 0.4 * clear;
      b.beginPath(); for (let i = 0; i < 12; i++) { const x = -X * 1.6 + frac(noise(i + r * 31 + 8000) + s * 0.01 * (r + 1)) * X * 3.2, rr = (80 + 160 * r) * (0.6 + 0.6 * noise(i + r * 31 + 8001)); b.moveTo(x + rr, y); b.ellipse(x, y, rr, rr * 0.4, 0, 0, tau); }
      b.fillStyle = fade(b, 0, y - 100, 0, y + 100, '#8a6a5a', '#4a3a3a', '#1a1414'); b.fill(); b.restore(); c.restore();
    }
    const items = [];
    STAIR.forEach((p, i) => { const q = P.proj(p); if (q) { const faces = cubeFaces(p, 90, 0.4 + 0.1 * i + s * 0.05, 0.1, tint('#a08a6a', '#7a8aa8', noise(i + 8100)), { top: '#6ac060' }); items.push({ d: q[2], draw: () => drawFaces(c, P, faces, { fog, rim: gold, rimA: 0.4 }) }); } });
    // the animals on the steps: the lens hops from one to the next
    const hopT = s - 26.4, hop = clamp(hopT / 1.3, 0, 5.99), hi = floor(hop), hu = frac(hop);
    const stepOf = j => STAIR[2 + j * 2];
    [0, 1, 3, 4, 2].forEach((j, n) => {
      const at = addv(stepOf(n), [0, 90, 0]);
      beastItem(items, c, P, { k: TEAM[j].k, at, sc: 1.2, yaw: -0.6, col: TEAM[j].c, halo: n === hi ? 1 : 0.3, fog });
    });
    // the hint: far off, a grey cube half unfolds into a shape nobody knows and folds shut
    const hint = gate(s, 29.2, 30.2, 31, 32);
    const hp = [CL[0] + 2600, 2200, CL[2] + 4200];
    const hq = P.proj(hp);
    if (hq) { const faces = beastFaces({ k: 'lion', at: hp, sc: 2.4, yaw: 0.8, u: hint * 0.45, col: '#8a8e94' }); items.push({ d: hq[2], draw: () => drawFaces(c, P, faces, { fog: [sky[2], 1500, 9000] }) }); }
    paint(items);
    let lens = null;
    const A = addv(stepOf(min(hi, 4)), [0, 260, 0]), B = addv(stepOf(min(hi + 1, 4)), [0, 260, 0]);
    const pw = hi < 4 ? addv(mix3(A, B, ease(hu)), [0, 260 * sin(hu * PI), 0]) : A;
    const q = P.proj(pw);
    if (q) { lens = [q[0], q[1], clamp(P.f * 2.4 / q[2], 0.6, 3)]; if (hi < 4) add(c, () => { for (let i = 1; i < 12; i++) { const pp = P.proj(addv(mix3(A, B, ease(max(0, hu - i * 0.03))), [0, 260 * sin(max(0, hu - i * 0.03) * PI), 0])); if (pp) { const r = 5 - i * 0.35; c.fillStyle = rgba('#ffe08a', 0.7 - i * 0.05); c.fillRect(pp[0] - r, pp[1] - r, r * 2, r * 2); } } }); }
    sqMotes(c, X, Y, s, 60, '#ffe08a', 0.3, 1150, 0.6, 1);
    return { lens };
  }
  // the forest grows back: green blocks rising out of the charred ground
  function shotRegrow(b, c, s, S) {
    const { X, Y } = S, u = phase(s, 33, 40), P = aim([CL[0] - 200, 900 - 300 * u, CL[2] - 1500 + 300 * u], [CL[0], 0, CL[2] + 400], 0, { f: S.f });
    const grow = rise(s, 33.4, 38);
    const sky = skyMix('clear', 'dusk', 0.3), fog = [sky[2], 2000, 7000];
    SUN = unit([0.3, 0.6, -0.6]);
    skyBack(b, X, Y, P, sky, { sun: [0.3, 0.25], sunC: '#ffe0a0', rays: 1, clouds: 0.6, t: s, drift: s * 6 });
    ground(b, P, [tint('#1a140e', '#2a5a2a', grow), tint('#3a2a1a', '#4a8a3a', grow), tint('#8a5a2a', '#9ac070', grow)]);
    creek(b, P, s, ['#3a7aa0', '#7ac8e0']);
    const items = [];
    // block "voxels" of new growth sweeping outward from the clearing
    for (let gx = -12; gx <= 12; gx++) for (let gz = -4; gz <= 14; gz++) {
      const x = CL[0] + gx * 140, z = CL[2] + gz * 140, d = hypot(gx, gz - 3) / 14, g = clamp((grow - d * 0.8) * 4, 0, 1);
      if (g <= 0 || abs(x - creekX(z)) < 120) continue;
      const hgt = (40 + 120 * noise(gx * 17 + gz * 5 + 8200)) * ease(g), q = P.proj([x, 0, z]);
      if (!q || q[2] > 6000) continue;
      items.push({ d: depthKey(P, [x, hgt / 2, z]), draw: () => drawFaces(c, P, boxFaces([x - 60, x + 60, 0, hgt, z - 60, z + 60], LEAF[((gx + gz) % 5 + 5) % 5], { top: light(LEAF[((gx * 3 + gz) % 5 + 5) % 5], 0.2) }), { fog, rim: '#e8ffd0', rimA: 0.2 }) });
    }
    // the trees, burnt at first, turning green behind the wave
    treeItems(items, b, P, { fog, t: s, burn: tr => 0.6 * (1 - clamp((grow - hypot(tr.x - CL[0], tr.z - CL[2] - 400) / 2400 * 0.8) * 3, 0, 1)) });
    // the five animals walk the new ground; the eagle carries the lens above
    let lens = null;
    [0, 1, 3, 4].forEach((j, n) => beastItem(items, c, P, { k: TEAM[j].k, at: [CL[0] - 300 + n * 200, 0, CL[2] + 500 + 300 * u], sc: 1.3, yaw: -PI / 2, col: TEAM[j].c, fog }));
    const ep = [CL[0] + 80, 420, CL[2] + 700 + 300 * u];
    const lq = eagleCarry(items, c, P, ep, s, 1, 1.2, -PI / 2);
    paint(items);
    if (lq) lens = [lq[0], lq[1] + 40 * P.f / lq[2], clamp(P.f * 2.6 / lq[2], 0.6, 3)];
    motes(c, X, Y, s, 80, '#e8ffd0', 0.4 * grow, 1160, 0.4, 1);
    return { lens };
  }

  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y, place, shoot } = sc, lp = lensPiece(sc);
    for (const p of pieces) p.style.visibility = 'hidden';
    const wide = X > 700, S = { X, Y, f: wide ? 660 : 720, wide };
    const list = [[0, shotUnfold], [6, shotStand], [15, shotContinue], [20, shotFive], [26, shotStair], [33, shotRegrow]];
    const job = shoot(duration, safe('Act 2', (b, c, ts) => {
      const s = ts * 40000 / duration;
      const shake = gate(s, 19.2, 19.4, 19.6, 20) * 4;
      for (const ctx of [b, c]) ctx.translate(sin(s * 53) * shake, cos(s * 47) * shake);
      const { res } = shots(b, c, s, S, list);
      const L = res && res.lens;
      if (L) { place(lp, L[0], L[1], L[2], 0, 1); lensGlow(c, L, L[2], 0.9); }
      else place(lp, 0, 0, 0.01, 0, 0);
      if (s < 1.0) full(c, X, Y, rgba(warm, 0.88 * (1 - rise(s, 0, 1.0))));
      if (s > 38.8) full(c, X, Y, rgba('#1a1e3a', rise(s, 38.8, 40)));
    }), () => { for (const p of pieces) p.style.visibility = ''; });
    return job.stop;
  }

  // ================================= ACT 3: The Seal (46 s) =================================
  // A clearing at dusk, the Link Cube hanging behind the robot like a frame, Zyuland's floating cubes high in the sky;
  // the giant hunter's last round: three blazing squares stack the lion, shark and eagle cubes into the cube king, whose
  // flaming sword cuts him down into a burst of coins; the lens flies in and locks into the chest, and the cube's keyhole
  // floods the bay with gold; on the hunters' ship the score flips to GAME OVER and the ship pulls away; the Link Cube's
  // keyholes close and it seals, and a shimmer of little squares passes over the four as they take human form; the key
  // comes in, its squares light (all but one) and the eagle's wings spread across the window.
  const RB = [0, 0, 900], RH = 520, LC3 = [0, 720, 1900], KAT = [-520, 0, 1100], HG = [620, 0, 1500];
  const G3 = [[-170, 0, 520], [-80, 0, 490], [80, 0, 490], [170, 0, 520]];
  const keep3 = tr => !(abs(tr.x) < 950 && tr.z > -1000 && tr.z < 2000);
  async function land({ robot }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc;
    const frame = vector(root.SentaiRobot.render(36), -200, -223, 400, 560), lp = lensPiece(sc);
    const key = vector(root.SentaiKeys.renderKey('zyuohger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, kz = 0.42, keyAt = [wide ? -min(X - 160, 380) : -X * 0.4, wide ? -Y + 230 : -Y * 0.35], lockT = 21.5, f = wide ? 640 : 700;
    const S = { X, Y, f, wide };
    let lensFrom = null;
    // the clearing scene; returns { robot screen pose, chest } (robot drawn by the caller through place)
    const scene = (b, c, t, S2, P) => {
      const sky = skyMix('dusk', 'clear', 0.15 * rise(t, 22, 26)), fog = [sky[2], 1800, 7000];
      SUN = unit([0.35, 0.5, -0.8]);
      skyBack(b, X, Y, P, sky, { sun: [0.9, 0.12], sunC: '#ffa060', rays: 0.6, clouds: 0.7, cloudC: '#ffb890', t, drift: t * 4, stars: 0.25 });
      // Zyuland's floating cubes far up in the sky
      const it0 = [];
      ZFLOAT.slice(0, 18).forEach((fc, i) => { const p = [fc.p[0] * 1.4, fc.p[1] + 2200, fc.p[2] + 4000], q = P.proj(p); if (q) { const faces = cubeFaces(p, fc.h * 1.6, fc.yaw + t * fc.sp, 0.1, tint('#a08a6a', '#7a8aa8', noise(i + 4106)), { top: '#6ac060' }); it0.push({ d: q[2], draw: () => drawFaces(b, P, faces, { fog: [sky[1], 3000, 14000] }) }); } });
      paint(it0);
      haze(b, X, P, sky[2], 0.5, 180);
      ground(b, P, ['#14120e', '#2a3a22', '#6a7a4a']);
      creek(b, P, t, ['#2a4a6a', '#6a8ab0'], { glint: '#ffd0a0' });
      const items = [];
      treeItems(items, b, P, { fog, t, dusk: 0.5, R: 6000, keep: keep3 });
      const seal = rise(t, 29.2, 31.6), open = gate(t, 0, 2, 29, 31) * 0.6 + gate(t, lockT, lockT + 0.6, 24, 27) * 0.4;
      linkCube(items, b, P, LC3, 300, 0.6 + t * 0.04 * (1 - seal) + seal * PI / 4, 0.18, t, { open, seal, halo: 1 - 0.6 * seal, fog });
      return { items, fog, sky };
    };

    await shoot(46000, safe('Act 3', (b, c, t) => {
      const fadeOut = rise(t, 41.6, 46), show = 1 - fadeOut;
      b.globalAlpha = c.globalAlpha = show;
      const shake = gate(t, 8.4, 8.5, 8.8, 9.4) * 5 + gate(t, 15.2, 15.3, 15.6, 16.2) * 6 + gate(t, lockT, lockT + 0.1, lockT + 0.4, lockT + 1.1) * 4;
      for (const ctx of [b, c]) ctx.translate(sin(t * 53) * shake, cos(t * 47) * shake);
      // the ship panel (D): a cube turn there and back, the robot hidden while it is away
      const panelIn = t > 23.5 && t < 28.5, turnA = t > 23.5 && t < 24.5, turnB = t > 27.5 && t < 28.5;
      // the camera, a continuous path round the clearing
      let P;
      if (t < 6) { const u = rise(t, 0, 6); P = aim(mix3([-500, 520, -900], [-150, 160, 200], u), [0, 300, 1100], 0, { f }); }
      else if (t < 17) { const u = rise(t, 6, 17); P = aim(mix3([-150, 160, 200], [200, 180, 150], u), mix3([0, 300, 1100], [60, 360, 1300], u), 0, { f }); }
      else if (t < 23.5) { const u = rise(t, 17, 23.5); P = aim(mix3([200, 180, 150], [40, 150, 350], u), mix3([60, 360, 1300], [0, 260, 900], u), 0, { f }); }
      else if (t < 34) { const u = rise(t, 28.5, 34); P = aim(mix3([40, 150, 350], [-60, 60, 330], u), mix3([0, 260, 900], [0, 170, 800], u), 0, { f }); }
      else { const u = rise(t, 34, 44); P = aim(mix3([-60, 60, 330], [0, 260, -300], u), mix3([0, 170, 800], [0, 260, 900], u), 0, { f }); }
      const drawClearing = (B, C, tt) => {
        const { items, fog } = scene(B, C, tt, S, P);
        // the giant hunter
        const hgone = rise(tt, 15.4, 16.4);
        if (tt > 5 && hgone < 1) {
          const walk = rise(tt, 5, 8.4), hp = [HG[0] + 900 * (1 - walk), 0, HG[2]];
          items.push({ d: depthKey(P, hp), draw: () => { const r = figAt(C, P, hp, { kind: 'hunter', a: 1 - hgone, step: sin(tt * 3) * (1 - phase(tt, 8.4, 9)), armR: [60, -40], armL: [-40, -80], face: -1 }, 520); void r; } });
        }
        // three blazing squares, the three cubes, and the cube king
        const stack = rise(tt, 10.2, 12), openK = rise(tt, 12, 13.4), kingA = 1 - rise(tt, 18.5, 20);
        if (tt > 9 && kingA > 0) {
          const kq = P.proj(addv(KAT, [0, 300, 0]));
          if (kq) items.push({ d: kq[2], draw: () => {
            C.save(); C.globalAlpha *= kingA;
            drawFaces(C, P, kingFaces({ at: KAT, sc: 1.2, yaw: 0.5, stack, open: openK }), { fog, rim: gold, rimA: 0.6 });
            // the flaming sword: a blade along the right arm and an arc of fire when it swings
            const sw = phase(tt, 14, 15.2), hand = P.proj(addv(KAT, rotP([110 * 1.2, 160 * 1.2, -40], 0.5)));
            if (openK > 0.9 && hand) {
              const an = lerp(-2.2, 0.6, ease(sw)), L = P.f * 520 / hand[2], tip = polar(...hand, an, L);
              add(C, () => { line(C, [hand, tip], rgba('#ff8a20', 0.6), 16); line(C, [hand, tip], rgba('#fff0a0', 0.95), 4); for (let i = 0; i < 16; i++) { const u = i / 16, p = mix(hand, tip, u); glow(C, p[0] + sin(tt * 20 + i) * 6, p[1] - 10 * noise(i + 8300), 30 + 30 * u, '#ff7a20', 0.4); } });
              if (sw > 0 && sw < 1) add(C, () => { C.beginPath(); C.arc(hand[0], hand[1], L, -2.2, an); C.lineWidth = 40; C.strokeStyle = rgba('#ff8a20', 0.35 * (1 - sw)); C.stroke(); C.lineWidth = 8; C.strokeStyle = rgba('#fff0a0', 0.8 * (1 - sw)); C.stroke(); });
            }
            C.restore();
          } });
          // the three squares of fire in the sky, descending onto the cubes
          const sq3 = gate(tt, 9, 9.8, 11.4, 12.2);
          if (sq3 > 0) for (let g = 0; g < 3; g++) { const p = addv(KAT, [0, (250 + g * 150) * 1.2 + 400 * (1 - rise(tt, 9, 11)), 0]), q = P.proj(p); if (q) items.push({ d: q[2] - 10, draw: () => add(C, () => { const r = P.f * 120 / q[2]; C.save(); C.translate(q[0], q[1]); C.rotate(tt * (g % 2 ? 1 : -1)); C.strokeStyle = rgba(['#ffb040', '#ff7a20', '#ffd060'][g], 0.85 * sq3); C.lineWidth = 6; C.strokeRect(-r, -r, r * 2, r * 2); C.restore(); glow(C, q[0], q[1], r * 2, '#ff8a20', 0.4 * sq3); }) }); }
        }
        // the four guardians at the robot's feet; the shimmer turns them human
        const human = (j) => rise(tt, 31.4 + j * 0.3, 32.2 + j * 0.3);
        if (tt > 24) G3.forEach((p, j) => items.push({ d: depthKey(P, p), draw: () => {
          const gi = GUARD[j], hu = human(j);
          figAt(C, P, p, hu > 0.5 ? { kind: 'civ', col: deep(TEAM[gi].c, 0.2), hair: ['#2a2018', '#6a4020', '#1a1410', '#e8e0d0'][j], face: -1 } : { kind: 'zyu', beast: TEAM[gi].k, col: deep(TEAM[gi].c, 0.3), face: -1 }, 36);
          const q = P.proj(addv(p, [0, 18, 0]));
          if (q && hu > 0 && hu < 1) add(C, () => { const z = P.f / q[2], band = q[1] + (1 - hu * 2) * 30 * z; C.fillStyle = rgba('#e8fff0', 0.8 * sin(hu * PI)); C.beginPath(); for (let i = 0; i < 24; i++) { const x = q[0] + (noise(i + j * 30 + 8400) - 0.5) * 30 * z, y = band + (noise(i + j * 30 + 8401) - 0.5) * 8 * z, r = (1 + 2 * noise(i + 8402)) * z; C.rect(x - r, y - r, r * 2, r * 2); } C.fill(); glow(C, q[0], band, 40 * z, '#c8ffd8', 0.4 * sin(hu * PI)); });
        } }));
        paint(items);
        // the hunter cut down: a burst of coins
        const burst = phase(tt, 15.2, 17.4), hq = P.proj([HG[0], 300, HG[2]]);
        if (burst > 0 && burst < 1 && hq) { for (let i = 0; i < 40; i++) { const an = noise(i + 8500) * tau, d = (100 + 700 * noise(i + 8501)) * burst * P.f / hq[2]; coin(C, hq[0] + cos(an) * d, hq[1] + sin(an) * d * 0.6 + 400 * burst * burst * P.f / hq[2], P.f * 14 / hq[2], tt + i, 1 - burst); } add(C, () => glow(C, hq[0], hq[1], P.f * 1200 / hq[2], '#ffb040', 0.5 * (1 - burst))); }
      };
      const drawPanel = (B, C, tt) => {
        full(B, X, Y, '#06040c');
        add(B, () => { for (let i = 0; i < 160; i++) { const x = (noise(i + 8600) - 0.5) * X * 3, y = (noise(i + 8601) - 0.5) * Y * 3; disc(B, x, y, 0.6 + 1.2 * noise(i + 8602), rgba(white, 0.6)); } });
        const away = rise(tt, 26.2, 28), tilt = 0.25 * away;
        ship(B, X * 0.3 * away, -Y * 0.15 - Y * 0.9 * away * away, min(X, Y) * 0.6 * (1 - 0.7 * away), tt, 1, tilt);
        scorePanel(C, 0, Y * 0.35 * (1 - away * 0.3), S.wide ? 56 : 36, 'SCORE 004860', ' GAME  OVER ', phase(tt, 24.6, 25.8), 1 - rise(tt, 27, 27.6));
      };
      if (turnA || turnB) {
        const u = turnA ? phase(t, 23.5, 24.5) : phase(t, 27.5, 28.5);
        const A = offCtx(0, b); (turnA ? drawClearing : drawPanel)(A, A, t); A.restore();
        const Bc = offCtx(1, b); (turnA ? drawPanel : drawClearing)(Bc, Bc, t); Bc.restore();
        cubeTurn(b, A, Bc, u, turnA ? 1 : -1);
      } else if (panelIn) drawPanel(b, c, t);
      else drawClearing(b, c, t);
      const away = panelIn || turnA || turnB;

      // the robot, standing in the clearing
      const robA = rise(t, 1.2, 2.2) * (away ? 0 : 1);
      const feet = P.proj(RB);
      let chest = null, zr = 0;
      if (feet) {
        zr = (RH / 540) * P.f / feet[2];
        const x0 = feet[0], y0 = feet[1] - 312 * zr, fx = (m.e + 200 * m.a) / k - X, fy = (m.f + 223 * m.d) / k - Y, fz = m.a / k;
        const x = lerp(x0, fx, fadeOut), y = lerp(y0, fy, fadeOut), z = lerp(zr, fz, fadeOut);
        place(frame, x, y, z, 0, robA);
        chest = [x, y + 21 * z]; zr = z;
        const lk = rise(t, lockT, lockT + 0.6);
        if (lk > 0 && !away) add(c, () => glow(c, chest[0], chest[1], 260 * z, '#ffe8a0', 0.25 * lk * show));
      } else place(frame, 0, 0, 0.01, 0, 0);

      // the lens: in from the top left on an eagle's trail, then into the chest
      let L = null, hot = 0;
      if (!away && chest && t > 17 && t < 24) {
        if (!lensFrom) lensFrom = [-X * 1.1, -Y * 0.9];
        const u = rise(t, 17.4, lockT), ctl = [lerp(lensFrom[0], chest[0], 0.2), chest[1] - Y * 0.7];
        const p = curve(lensFrom, ctl, chest, u), z = lerp(2.6, zr, u);
        L = [p[0], p[1], z];
        if (u < 1) add(c, () => { for (let i = 1; i < 18; i++) { const pp = curve(lensFrom, ctl, chest, max(0, u - i * 0.015)), r = 7 - i * 0.35; c.fillStyle = rgba(i % 3 ? TEAM[RED].g : '#ffe08a', 0.7 - i * 0.035); c.fillRect(pp[0] - r, pp[1] - r, r * 2, r * 2); } });
        if (u > 0.05 && u < 1) wings(c, p[0], p[1] + 10, 120 * z, 0.6 + 0.4 * sin(t * 6), TEAM[RED].c, 0.5 * (1 - u));
        hot = gate(t, lockT, lockT + 0.1, lockT + 0.4, lockT + 1.2);
      } else if (chest && t >= 24 && !away) L = [chest[0], chest[1], zr];
      if (L && t < 24.5) { place(lp, L[0], L[1], L[2], 0, show); lensGlow(c, L, L[2], show * (1 - rise(t, lockT + 1, lockT + 3)), hot); }
      else place(lp, 0, 0, 0.01, 0, 0);
      // the lock: a ring and the keyhole's gold spreading over the bay (one soft brightening)
      if (chest && !away && t > lockT && t < lockT + 1.8) add(c, () => { const u = phase(t, lockT, lockT + 1.8); ring(c, chest[0], chest[1], 10 + 220 * u * max(0.5, zr), rgba(warm, 0.7 * (1 - u)), 3); });
      const wash = gate(t, lockT + 0.2, lockT + 1.2, lockT + 1.6, lockT + 3);
      if (wash > 0 && !away) { const lq = P.proj(LC3); if (lq && chest) add(c, () => { poly(c, [[lq[0] - 30, lq[1]], [lq[0] + 30, lq[1]], [chest[0] + 160 * zr, chest[1]], [chest[0] - 160 * zr, chest[1]]], rgba('#ffe08a', 0.3 * wash)); glow(c, chest[0], chest[1], 900, '#ffd880', 0.35 * wash); }); }

      // the finale: the key, its squares lighting (all but one), the eagle's wings across the window
      const keyA = rise(t, 34.6, 35.6) * show;
      place(key, ...keyAt, kz, 0, keyA);
      if (keyA > 0) {
        const sq = SQ.map((_, j) => j === DARK ? 0.35 * gate(t, 38.2, 38.4, 38.6, 39) : rise(t, 35.8 + j * 0.12, 36.2 + j * 0.12));
        const lit = TEAM.map((_, j) => rise(t, 35.6 + j * 0.15, 36 + j * 0.15));
        const eye = rise(t, 37.6, 38.4);
        keyLight(c, keyAt, kz, t, lit, sq, eye, keyA);
        wings(c, X > 650 ? min(X * 0.3, 260) : 0, X > 650 ? -Y * 0.15 : -Y * 0.3, X * 1.4, rise(t, 38.6, 40.4), TEAM[RED].c, 0.4 * gate(t, 38.6, 39.2, 41.6, 43));
      }
      const call = gate(t, 39.6, 40, 41.4, 42.2);
      if (call > 0) { c.save(); c.globalAlpha *= call; label(c, X > 650 ? min(X * 0.5, 420) : 0, X > 650 ? -Y * 0.55 : -Y * 0.62, 'ZYUOHGER!', wide ? 60 : 50, white); c.restore(); }
      if (t < 1.2) full(c, X, Y, rgba('#1a1e3a', 1 - rise(t, 0, 1.2)));
    })).finished;
  }

  const flight = { duration: 40000, wake: false, trail, land };
  themes.zyuohger = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
