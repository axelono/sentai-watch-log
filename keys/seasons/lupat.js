// Lupinranger VS Patranger (2018) — The Split and the Safe. Premise only (the first episode and the starting devices):
// Gangler, a crime syndicate from another dimension, holds the Lupin Collection, dangerous treasures that once belonged
// to the gentleman thief Arsène Lupin, each locked in a dial safe on a Gangler's body. Two teams go after the same
// pieces: the Lupinrangers, three phantom thieves with a small bistro as their cover, and the Patrangers, three officers
// of the Global Special Police Organization. Both change with the same VS Changer, the thieves loading Dial Fighters
// (jets with a safe dial on their backs), the police Trigger Machines (patrol cars), and Good Striker, a puppet-faced
// machine that joins whichever side it likes, becomes the giant robot's body.
// Axel picked main images A (the split: the screen is cut down a silver seam, burgundy night for the thieves on the
// left, blue day for the police on the right, each half mirroring the other; the seam moves through the acts and closes
// for the finish) and B (the dial safe: a big polished dial whose combination takes one digit per act, and in Act 3 its
// door opens with the part inside), with all 22 act options. Normal key size. Act 2 is set pieces, not a chase.
// The extra ranger is only hinted, with no colour or identity: a fourth cup that nobody drinks, a calling card signed
// with a mark from neither side, a seventh top hat on the seam that is gone before it's clear.
// Kept apart from Dekaranger (no sirens that flash, no handcuffs, no glass city: the red and blue here are two solid
// worlds, not flashing light) and Gokaiger (one locked safe, no scattered keys or treasure map). Part 39, the chest
// markings (two gold plates and two gold wedges on the chest), is the treasure inside the safe; in Act 3 the plates are
// sealed onto the robot by a thief's card on one side of the seam and a police badge on the other.
// Built with the kit's figure rig (members, the Gangler, the two giant robots) and soft light (no flashes anywhere).
(function (root) {
  'use strict';
  const { themes, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const K = root.SentaiKeyTurnKit.canvas;
  const { tau, phase, rise, gate, noise, mix, line, poly, disc, fade, glow, theatre, ring, label, ease, frac,
    rgba, light, deep, curve, ramp, ribbon, streaks, tunnel, space, rig, soft } = K;
  const { aim, face, seg, vfade, paint, depthKey, farPoint, clipNear, area, solid, blocks, inView } = space;
  const { figure, track, idle, cycle, depthOf, blend, poses } = rig;
  const { bloom, aura, shafts, pool, lightUp, swell, breathe } = soft;
  const { sin, cos, PI, min, max, floor, hypot, abs, atan2 } = Math;
  const white = '#ffffff', ink = '#0c0a10';
  const WINE = '#8E1E3E', wineH = '#e05a7a', wineD = '#3a0818', BLUE = '#1E4AA0', blueH = '#7ab0ff', blueD = '#0a1a44';
  const SILVER = '#E2E6EA', silverD = '#6a7078', steel = '#b8bec8', gold = '#E0B445', goldH = '#fff0b8', goldD = '#7a5614';
  const LUP = ['#d8283a', '#2a6ad8', '#f2c230'], PAT = ['#d8283a', '#2fa860', '#e86aa6'];
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const full = (c, X, Y, col) => { c.fillStyle = col; c.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6); };
  const add = (c, fn) => { c.save(); c.globalCompositeOperation = 'lighter'; fn(); c.restore(); };
  const rot = (p, a) => [p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)];

  // Every act's draw runs inside this: a frame that throws is skipped (and reported once) instead of stopping the act.
  // The extra restores only unwind the broken frame's saves: the canvas's pixel scale sits under the first save.
  function safe(name, draw) {
    let told = false;
    return (b, c, t) => {
      b.save(); c.save();
      try { draw(b, c, t); } catch (e) {
        if (!told) { told = true; root.console?.warn?.('Lupinranger: skipped a frame in ' + name, e); }
      }
      for (let i = 0; i < 64; i++) { b.restore(); c.restore(); }
    };
  }
  // Projected points with the clipped ones dropped (null when too few survive), so an outline the camera clips never
  // reaches a draw call short of points.
  const projAll = (P, pts, need = 2) => { const out = []; for (const p of pts) { const q = P.proj(p); if (q) out.push([q[0], q[1]]); } return out.length >= need ? out : null; };

  // ---- 3D faces: boxes, slabs, beams, shaded toward SUN. ----
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cen3 = ps => { let x = 0, y = 0, z = 0; for (const p of ps) { x += p[0]; y += p[1]; z += p[2]; } return [x / ps.length, y / ps.length, z / ps.length]; };
  const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const tone = (col, k) => k > 1 ? light(col, min(0.85, k - 1)) : deep(col, clamp((1 - k) * 0.85, 0, 0.95));
  let SUN = unit([0.5, 0.7, -0.5]);
  // f: { p, col, ctr, a, em, emc, glass }. o: { k, fog: [colour, near, far], rim }
  function drawFaces(c, P, faces, o = {}) {
    for (const f of faces) {
      const cen = cen3(f.p);
      let n = unit(cross(sub(f.p[1], f.p[0]), sub(f.p[2], f.p[0])));
      if (f.ctr && dot3(n, sub(cen, f.ctr)) < 0) n = [-n[0], -n[1], -n[2]];
      if (!f.glass && dot3(n, sub(cen, P.pos)) >= 0) continue;
      const v = clipNear(f.p.map(P.view), P.near);
      if (v.length < 3) continue;
      const q = v.map(P.screen), A = abs(area(q));
      if (A < 0.8) continue;
      const k = (0.45 + 0.6 * max(0, dot3(n, SUN)) + 0.12 * n[1]) * (o.k ?? 1);
      let c1 = tone(f.col, k + 0.32), c2 = tone(f.col, k), c3 = tone(f.col, k - 0.34);
      if (o.fog) { const d = hypot(...sub(cen, P.pos)), u = clamp((d - o.fog[1]) / (o.fog[2] - o.fog[1]), 0, 0.92); c1 = tint(c1, o.fog[0], u); c2 = tint(c2, o.fog[0], u); c3 = tint(c3, o.fog[0], u); }
      const a = (f.a ?? 1) * (o.a ?? 1);
      if (a < 1) { c.save(); c.globalAlpha *= a; }
      poly(c, q, A > 200 ? vfade(c, q, c1, c2, c3) : c2, k > 0.85 && A > 90 ? rgba(o.rim || white, 0.22) : f.glass ? rgba(white, 0.35) : null, 1.1);
      if (a < 1) c.restore();
      if (f.em > 0) { const m = P.proj(cen); if (m) add(c, () => glow(c, m[0], m[1], min(600, P.f * 80 / m[2]), f.emc || f.col, f.em)); }
    }
  }
  // A box [x0, x1, y0, y1, z0, z1].
  function boxFaces(bx, col, o = {}, out = []) {
    const V = i => [i & 1 ? bx[1] : bx[0], i & 4 ? bx[3] : bx[2], i & 2 ? bx[5] : bx[4]];
    const ctr = [(bx[0] + bx[1]) / 2, (bx[2] + bx[3]) / 2, (bx[4] + bx[5]) / 2];
    for (const fc of [[0, 1, 5, 4], [3, 2, 6, 7], [2, 0, 4, 6], [1, 3, 7, 5], [4, 5, 7, 6], [0, 2, 3, 1]]) out.push({ p: fc.map(V), col: fc[0] === 4 && o.top ? o.top : col, ctr, a: o.a, em: fc[0] === 4 ? o.em : 0, emc: o.emc, glass: o.glass });
    return out;
  }
  // A beam from a to b (world points) with a square section w (a column, a rafter, a pipe).
  function beamFaces(a, b, w, col, o = {}, out = []) {
    const d = unit(sub(b, a)), up = abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const s1 = unit(cross(d, up)), s2 = unit(cross(s1, d)), h = w / 2;
    const corner = (p, i) => [p[0] + (i & 1 ? h : -h) * s1[0] + (i & 2 ? h : -h) * s2[0], p[1] + (i & 1 ? h : -h) * s1[1] + (i & 2 ? h : -h) * s2[1], p[2] + (i & 1 ? h : -h) * s1[2] + (i & 2 ? h : -h) * s2[2]];
    const A = [0, 1, 3, 2].map(i => corner(a, i)), B = [0, 1, 3, 2].map(i => corner(b, i)), ctr = mix3(a, b, 0.5);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; out.push({ p: [A[i], A[j], B[j], B[i]], col, ctr, a: o.a }); }
    out.push({ p: A.slice().reverse(), col: o.end || light(col, 0.15), ctr, a: o.a }, { p: B, col: o.end || light(col, 0.15), ctr, a: o.a });
    return out;
  }
  const faceItem = (items, c, P, faces, o) => { if (!faces.length) return; const ce = cen3(faces.map(f => cen3(f.p))); items.push({ d: depthKey(P, ce), draw: () => drawFaces(c, P, faces, o) }); };

  // ---- Skies, ground, air. ----
  const SKIES = {   // top, middle, horizon
    night: ['#06040c', '#2a0c22', '#6a1a3a'],      // the thieves' side
    day: ['#1a4aa0', '#5a8ad8', '#d8e8ff'],        // the police side
    dusk: ['#141236', '#6a2a5a', '#f0906a'],
    rain: ['#04060c', '#141a2a', '#2a3046'],
    den: ['#050306', '#120810', '#2a1418'],
    dawn: ['#20244a', '#a05a7a', '#ffd0a0']
  };
  const skyMix = (A, B, u) => [0, 1, 2].map(j => tint(SKIES[A][j], SKIES[B][j], u));
  function sky(c, X, Y, P, cols, o = {}) {
    const hz = P ? P.horizon : 0;
    c.fillStyle = fade(c, 0, -Y * 1.8, 0, max(-Y * 1.2, min(Y * 1.6, hz + 30)), cols[0], cols[1], cols[2]);
    c.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    if (o.stars > 0) {
      c.save(); c.fillStyle = rgba(white, 0.8 * o.stars); c.beginPath();
      for (let i = 0; i < 200; i++) {
        const sx = (noise(i + 300) * 2 - 1) * X * 1.5 - (P ? P.yaw * 300 : 0) % (X * 3), sy = -Y * 1.4 + noise(i + 301) * (Y * 1.2 + hz), r = 0.5 + 1.4 * noise(i + 302) * (0.7 + 0.3 * sin((o.t || 0) * 1.3 + i));
        c.moveTo(sx + r, sy); c.arc(sx, sy, r, 0, tau);
      }
      c.fill(); c.restore();
    }
    if (o.moon && P) {
      const mp = farPoint(P, o.moon[0], o.moon[1]);
      if (mp) { bloom(c, mp[0], mp[1], 120, '#ffe0e8', 0.5); disc(c, mp[0], mp[1], o.moonR || 34, fade(c, mp[0] - 24, mp[1] - 24, mp[0] + 24, mp[1] + 24, '#fffaf6', '#f0dade', '#b89aa4')); }
    }
    if (o.sun && P) {
      const sp = farPoint(P, o.sun[0], o.sun[1]);
      if (sp) { bloom(c, sp[0], sp[1], o.sunR || 160, o.sunC || '#fff4dc', 0.9 * (o.sunA ?? 1)); if (o.rays) shafts(c, sp[0], sp[1], { angle: PI / 2 + 0.3, spread: 2.4, length: 1400, n: 9, width: 240, col: '#fff0d8', a: 0.22 * o.rays, t: o.t || 0, seed: 7, motes: 40 }); }
    }
    if (o.clouds > 0 && P) for (let i = 0; i < 7; i++) {
      const p = farPoint(P, (P.yaw - 1.1) + i * 0.36 + 0.08 * noise(i + 40), 0.07 + 0.12 * noise(i + 41));
      if (!p) continue;
      c.save(); c.globalAlpha *= o.clouds * (0.5 + 0.4 * noise(i + 42));
      K.cloud(c, p[0] + (o.drift || 0) * (o.t || 0), p[1], 0.8 + 0.8 * noise(i + 43), o.cloudTop || '#ffffff', o.cloudBot || '#9ab0d8', white, 0.3);
      c.restore();
    }
  }
  const flatG = (c, P, cols, depth = 620) => fade(c, 0, P.horizon + depth, 0, P.horizon, cols[0], cols[1], cols[2]);
  function ground(c, P, cols, R = 90000, y = 0) {
    const cx = P.pos[0], cz = P.pos[2];
    face(c, P, [[cx - R, y, cz - R], [cx + R, y, cz - R], [cx + R, y, cz + R], [cx - R, y, cz + R]], flatG(c, P, cols));
  }
  function haze(c, X, P, col, a = 0.6, h = 120) {
    const hz = P.horizon;
    c.save(); c.globalAlpha *= a;
    c.fillStyle = fade(c, 0, hz - h * 2.2, 0, hz + h, rgba(col, 0), rgba(col, 0.75), rgba(col, 0)); c.fillRect(-X * 1.8, hz - h * 2.2, X * 3.6, h * 3.2);
    c.restore();
  }
  // Dust, rain glints and embers in screen space; v scales the fall (negative rises).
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
  // Rain: hundreds of slanted streaks, batched into three tones.
  function rain(c, X, Y, t, n, a, seed = 0, slant = 0.18, col = '#a8c0e8') {
    if (a <= 0) return;
    for (let tone3 = 0; tone3 < 3; tone3++) {
      c.beginPath();
      for (let i = tone3; i < n; i += 3) {
        const d = 0.4 + 0.6 * noise(i + seed + 1), x = -X * 1.3 + frac(noise(i + seed) + t * 0.02 * slant) * X * 2.6;
        const y = -Y * 1.3 + frac(noise(i + seed + 2) + t * (0.9 + 0.8 * d)) * Y * 2.6, L = 26 + 40 * d;
        c.moveTo(x, y); c.lineTo(x - L * slant, y - L);
      }
      c.strokeStyle = rgba(tone3 === 2 ? white : col, a * [0.25, 0.4, 0.5][tone3]); c.lineWidth = 1 + tone3 * 0.6; c.stroke();
    }
  }
  // Soft dips to dark between shots (never a bright flash: Axel finds repeated flashes hard on the eyes).
  function dips(c, X, Y, t, cuts, col = '#07040a') {
    for (const ct of cuts) { const u = gate(t, ct - 0.32, ct - 0.02, ct + 0.02, ct + 0.4); if (u > 0) full(c, X, Y, rgba(col, 0.88 * u)); }
  }

  // ---- The split (main image A). The seam is a line through (sx, 0), leaning by ang (0 = upright). left and right
  // each draw one half, clipped on both planes; then the seam itself: a thin silver edge with a calm glow. ----
  function seamPts(X, Y, sx, ang) { const tn = Math.tan(ang); return [[sx - tn * Y * 1.9, -Y * 1.9], [sx + tn * Y * 1.9, Y * 1.9]]; }
  function split(b, c, X, Y, sx, ang, left, right, o = {}) {
    const [T, B] = seamPts(X, Y, sx, ang);
    const halves = [[[-X * 3, -Y * 2], T, B, [-X * 3, Y * 2]], [T, [X * 3, -Y * 2], [X * 3, Y * 2], B]];
    halves.forEach((h, j) => {
      const fn = j ? right : left;
      if (!fn) return;
      for (const ctx of [b, c]) { ctx.save(); ctx.beginPath(); h.forEach(p => ctx.lineTo(...p)); ctx.closePath(); ctx.clip(); }
      try { fn(b, c); } finally { b.restore(); c.restore(); }
    });
    seam(c, T, B, o.a ?? 1, o.t || 0);
  }
  function seam(c, T, B, a = 1, t = 0) {
    if (a <= 0) return;
    aura(c, [T, B], SILVER, 0.55 * a * breathe(t, 5, 0.25), 26, false);
    line(c, [T, B], rgba(white, 0.9 * a), 2.2);
    // a few silver motes riding the seam
    add(c, () => { for (let i = 0; i < 26; i++) { const u = frac(noise(i + 700) + t * 0.05 * (0.5 + noise(i + 701))), p = mix(T, B, u); disc(c, p[0] + 6 * sin(t + i), p[1], 1.2 + 2 * noise(i + 702), rgba(white, 0.5 * a * sin(u * PI))); } });
  }
  // The act change: two wings of the split (burgundy from the left, blue from the right) close over the screen and
  // part again, u 0 to 1 and back. Calm, dark tones, never a bright flash.
  function seamWipe(c, X, Y, u, t = 0) {
    if (u <= 0.002) return;
    const w = (X * 1.1) * ease(min(1, u)), lean = 0.12;
    for (const [s, col, d] of [[-1, WINE, wineD], [1, BLUE, blueD]]) {
      const edge = s < 0 ? -X * 1.2 + w : X * 1.2 - w;
      const pts = [[s * X * 1.4, -Y * 1.3], [edge + lean * Y * 1.3 * s, -Y * 1.3], [edge - lean * Y * 1.3 * s, Y * 1.3], [s * X * 1.4, Y * 1.3]];
      poly(c, pts, fade(c, s * X * 1.4, 0, edge, 0, deep(d, 0.4), d, deep(col, 0.25)));
      line(c, [pts[1], pts[2]], rgba(SILVER, 0.6 * u), 2);
    }
    if (u > 0.85) { const m = (u - 0.85) / 0.15; seam(c, [lean * Y * 1.3, -Y * 1.3], [-lean * Y * 1.3, Y * 1.3], m, t); }
  }

  // ---- Emblems: the thieves' top hat and the police badge, the calling card, the playing cards. ----
  function topHat(c, x, y, s, col = ink, band = WINE, a = 1) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    poly(c, [[-22, -6], [-20, -52], [20, -52], [22, -6]], fade(c, -22, 0, 22, 0, light(col, 0.35), col, deep(col, 0.6)), rgba(white, 0.25), 1);
    poly(c, [[-22, -16], [22, -16], [22, -6], [-22, -6]], fade(c, 0, -16, 0, -6, light(band, 0.3), band, deep(band, 0.4)));
    c.beginPath(); c.ellipse(0, -4, 36, 8, 0, 0, tau); c.fillStyle = fade(c, 0, -12, 0, 4, light(col, 0.4), col, deep(col, 0.5)); c.fill();
    c.beginPath(); c.ellipse(0, -52, 20, 5, 0, 0, tau); c.fillStyle = light(col, 0.25); c.fill();
    c.restore();
  }
  function badgeStar(c, x, y, s, col = gold, a = 1) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    const shield = [[0, -40], [30, -28], [28, 6], [0, 40], [-28, 6], [-30, -28]];
    poly(c, shield, fade(c, -30, -40, 30, 40, light(BLUE, 0.3), BLUE, blueD), rgba(goldH, 0.9), 2.4);
    const st = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 7 : 17, an = -PI / 2 + i * PI / 5; st.push([cos(an) * r, -2 + sin(an) * r]); }
    poly(c, st, fade(c, 0, -19, 0, 15, goldH, col, goldD), rgba(white, 0.5), 1);
    c.restore();
  }
  // The calling card at (x, y), w wide, turned by ang; flip 0 shows its front (a silver top hat on burgundy) and 1 its
  // back (the police warrant: a gold badge on blue); in between it turns like a real card, edge-on at 0.5.
  function callingCard(c, x, y, w, ang, flip = 0, a = 1, o = {}) {
    if (a <= 0) return;
    const sx = cos(flip * PI), back = sx < 0, h = w * 1.45;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(ang); c.scale(max(0.04, abs(sx)), 1);
    const col = o.neutral ? '#8a8a90' : back ? BLUE : WINE, cd = o.neutral ? '#2a2a30' : back ? blueD : wineD;
    poly(c, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], fade(c, -w / 2, -h / 2, w / 2, h / 2, light(col, 0.25), col, cd), rgba(o.neutral ? '#d8d8dc' : back ? goldH : SILVER, 0.9), max(0.8, w * 0.03));
    line(c, [[-w * 0.4, -h * 0.42], [w * 0.4, -h * 0.42], [w * 0.4, h * 0.42], [-w * 0.4, h * 0.42], [-w * 0.4, -h * 0.42]], rgba(o.neutral ? '#c8c8cc' : back ? gold : SILVER, 0.6), max(0.5, w * 0.015));
    if (o.neutral) {
      // a mark from neither side: an empty ring with a short bar through it
      ring(c, 0, 0, w * 0.2, rgba('#e8e8ec', 0.9), w * 0.05); line(c, [[-w * 0.28, 0], [w * 0.28, 0]], rgba('#e8e8ec', 0.9), w * 0.04);
    } else if (back) badgeStar(c, 0, 0, w / 90, gold);
    else topHat(c, 0, w * 0.18, w / 110, SILVER, light(WINE, 0.2));
    // a sheen that slides across as the card turns
    const sh = frac(flip * 0.5 + (o.t || 0) * 0.15);
    add(c, () => { c.beginPath(); c.moveTo(-w / 2 + sh * w * 1.4 - w * 0.3, -h / 2); c.lineTo(-w / 2 + sh * w * 1.4, -h / 2); c.lineTo(-w / 2 + sh * w * 1.4 - w * 0.4, h / 2); c.lineTo(-w / 2 + sh * w * 1.4 - w * 0.7, h / 2); c.closePath(); c.fillStyle = rgba(white, 0.12); c.fill(); });
    c.restore();
  }
  // Playing cards on the wind (the thieves' trail): n cards tumbling across the screen, faces burgundy and silver.
  function cardStorm(c, X, Y, t, n, a, seed = 0, wind = 1) {
    if (a <= 0) return;
    for (let i = 0; i < n; i++) {
      const d = 0.35 + 0.65 * noise(i + seed + 1), x = -X * 1.25 + frac(noise(i + seed) + t * 0.05 * d * wind) * X * 2.5;
      const y = -Y * 1.1 + frac(noise(i + seed + 2) + t * 0.02 * d) * Y * 2.2 + 40 * sin(t * 1.3 + i), w = 10 + 26 * d;
      const fl = t * (0.6 + noise(i + seed + 3)) + noise(i + seed + 4) * 4;
      callingCard(c, x, y, w, t * (0.5 + d) * (i % 2 ? 1 : -1) + i, fl, a * (0.4 + 0.6 * d), { t });
    }
  }

  // ---- The cast, on the kit's rig. Thieves wear a silk-hat helmet and a cape; officers a peaked cap and their number. ----
  const LIGHT = [0.5, 0.7, -0.6];
  function hatDecor(kind, col, num) {
    return (c, part, t) => {
      if (part.name === 'head') {
        const A = part.a, B = part.b, u = part.unit, up = [B[0] - A[0], B[1] - A[1]], L = hypot(...up) || 1, d = [up[0] / L, up[1] / L], n = [-d[1], d[0]];
        const at = (k, s) => [A[0] + up[0] * k + n[0] * s, A[1] + up[1] * k + n[1] * s];
        if (kind === 'thief') {
          const w = 13 * u, hgt = 20 * u, base = at(0.92, 0), top = [base[0] + d[0] * hgt, base[1] + d[1] * hgt];
          poly(c, [[base[0] - n[0] * w, base[1] - n[1] * w], [top[0] - n[0] * w * 0.92, top[1] - n[1] * w * 0.92], [top[0] + n[0] * w * 0.92, top[1] + n[1] * w * 0.92], [base[0] + n[0] * w, base[1] + n[1] * w]],
            fade(c, base[0] - n[0] * w, base[1] - n[1] * w, base[0] + n[0] * w, base[1] + n[1] * w, '#4a4a56', '#16161c', '#050508'), rgba(white, 0.2), max(0.5, u * 0.6));
          const bb = [base[0] + d[0] * hgt * 0.22, base[1] + d[1] * hgt * 0.22];
          line(c, [[bb[0] - n[0] * w, bb[1] - n[1] * w], [bb[0] + n[0] * w, bb[1] + n[1] * w]], col, max(1, 5 * u));
          c.save(); c.translate(...base); c.rotate(atan2(n[1], n[0])); c.beginPath(); c.ellipse(0, 0, w * 1.7, w * 0.36, 0, 0, tau);
          c.fillStyle = fade(c, 0, -w * 0.4, 0, w * 0.4, '#3a3a44', '#121216', '#000000'); c.fill(); c.restore();
        } else {
          const w = 16 * u, base = at(0.78, 0), top = at(1.12, 0);
          c.save(); c.translate(...mix(base, top, 0.5)); c.rotate(atan2(n[1], n[0])); c.beginPath(); c.ellipse(0, 0, w * 1.05, (14 * u) * 0.72, 0, 0, tau);
          c.fillStyle = fade(c, -w, 0, w, 0, light(BLUE, 0.3), deep(BLUE, 0.2), blueD); c.fill(); c.restore();
          c.save(); c.translate(...base); c.rotate(atan2(n[1], n[0])); c.beginPath(); c.ellipse(0, 3 * u, w * 1.15, w * 0.3, 0, 0, tau); c.fillStyle = '#0a0c14'; c.fill(); c.restore();
          const bd = mix(base, top, 0.42); disc(c, bd[0], bd[1], max(0.8, 3.4 * u), fade(c, bd[0], bd[1] - 3 * u, bd[0], bd[1] + 3 * u, goldH, gold, goldD));
        }
      }
      if (part.name === 'chest' && part.faces && part.faces.front && kind === 'cop' && part.unit > 0.6) {
        const fq = part.faces.front, m = mix(mix(fq[3], fq[2], 0.5), mix(fq[0], fq[1], 0.5), 0.42);
        c.save(); c.fillStyle = rgba(white, 0.92); c.font = '900 ' + (16 * part.unit) + 'px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(num), m[0], m[1]); c.restore();
      }
    };
  }
  const THIEF = LUP.map(col => figure('ranger', { look: { suit: col, trim: '#16161c', dark: '#0e0e12', accent: SILVER, visor: '#0c0c12', light: LIGHT, decorate: hatDecor('thief', col) } }));
  const COP = PAT.map((col, i) => figure('ranger', { look: { suit: col, trim: '#f2f2f6', dark: '#14161e', accent: gold, visor: '#0c1220', light: LIGHT, decorate: hatDecor('cop', col, i + 1) } }));
  // An officer out of uniform (the briefing room) and the thieves in their bistro clothes: rangers in plain colours.
  const CIVC = figure('ranger', { look: { suit: '#2a3a5a', trim: '#e8ecf2', dark: '#141a28', accent: '#c8d0e0', visor: '#e8b48c', light: LIGHT } });
  const CIVT = figure('ranger', { look: { suit: '#2a1a22', trim: '#e8e0d4', dark: '#0e080a', accent: WINE, visor: '#e8b48c', light: LIGHT } });
  const GRUNT = figure('ranger', { look: { suit: '#4a4e58', trim: '#24262e', dark: '#1a1c22', accent: '#7a808c', visor: '#9aa4b4', light: LIGHT }, build: 1.1 });
  // A thief's cape, drawn before the body: from the shoulders to below the hips, blown back and to one side.
  // A thief with the cape on the right side of the body: behind it when the figure faces the camera, over its back when
  // it faces away.
  function thiefDraw(c, P, fig, place, pose, t, col, wind = 1, more) {
    const yaw = place.yaw || 0, fw = [-sin(yaw), 0, -cos(yaw)], to = sub(P.pos, [place.x || 0, P.pos[1], place.z || 0]);
    const facing = dot3(fw, to) > 0;
    if (facing) cape(c, P, fig, place, pose, t, col, wind);
    const o = fig.draw(c, P, place, pose, t, more);
    if (!facing) cape(c, P, fig, place, pose, t, col, wind);
    return o;
  }
  function cape(c, P, fig, place, pose, t, col, wind = 1) {
    const J = fig.solve(place, pose), s = place.scale || 1, yaw = place.yaw || 0, back = [sin(yaw), 0, cos(yaw)], side = [cos(yaw), 0, -sin(yaw)];
    const sL = J.armL.a, sR = J.armR.a, hip = J.hips.a, drop = hip[1] - 70 * s;
    const fl = i => (0.5 + 0.5 * sin(t * 3.2 + i * 1.3)) * wind;
    const hem = [-1.2, -0.4, 0.4, 1.2].map((k, i) => { const w = 26 * s * k, bk = (30 + 50 * fl(i)) * s, sd = 22 * s * sin(t * 1.7 + i) * wind; return [hip[0] + side[0] * (w + sd) + back[0] * bk, drop + 16 * s * fl(i + 2), hip[2] + side[2] * (w + sd) + back[2] * bk]; });
    const pts = projAll(P, [sR, ...hem, sL], 6);
    if (!pts) return;
    const top = mix(pts[0], pts[5], 0.5), bot = mix(pts[2], pts[3], 0.5);
    c.beginPath(); c.moveTo(...pts[0]);
    for (let i = 1; i < 5; i++) { const m = mix(pts[i], pts[i + 1] || pts[i], 0.5); c.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); }
    c.lineTo(...pts[5]); c.closePath();
    c.fillStyle = fade(c, ...top, ...bot, '#2a2a34', '#0e0e14', '#000000'); c.fill();
    c.strokeStyle = rgba(col, 0.85); c.lineWidth = max(1, P.f * 3 * s / max(60, P.view(hip)[2])); c.stroke();
  }
  // The Gangler: the rig's brute with a dial safe set in its chest. lit (0 to 1) is the treasure's light leaking out.
  function safeChest(state) {
    return (c, part, t) => {
      if (part.name !== 'chest') return;
      const A = part.a, B = part.b, u = part.unit, m = mix(A, B, 0.58), r = 15 * u;
      const n = part.n, d = [B[0] - A[0], B[1] - A[1]], dl = hypot(...d) || 1, up = [d[0] / dl, d[1] / dl];
      const sq = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [m[0] + n[0] * a * r * 1.25 + up[0] * b * r * 1.25, m[1] + n[1] * a * r * 1.25 + up[1] * b * r * 1.25]);
      poly(c, sq, fade(c, ...sq[0], ...sq[2], '#e8ecf2', '#7a8290', '#2a2e36'), rgba(white, 0.5), max(0.6, u));
      if (state.lit > 0) aura(c, sq, gold, state.lit * 0.8, 12 * u);
      disc(c, m[0], m[1], r, fade(c, m[0] - r, m[1] - r, m[0] + r, m[1] + r, '#ffffff', '#a8b0bc', '#3a4048'));
      c.beginPath();
      for (let i = 0; i < 20; i++) { const an = i / 20 * tau + (state.spin || 0); c.moveTo(m[0] + cos(an) * r * 0.78, m[1] + sin(an) * r * 0.78); c.lineTo(m[0] + cos(an) * r * 0.95, m[1] + sin(an) * r * 0.95); }
      c.strokeStyle = rgba('#1a1e26', 0.8); c.lineWidth = max(0.5, u * 0.8); c.stroke();
      disc(c, m[0], m[1], r * 0.42, fade(c, m[0], m[1] - r * 0.4, m[0], m[1] + r * 0.4, '#f0f2f6', '#5a6270', '#1a1e26'));
      line(c, [m, [m[0] + cos(state.spin || 0) * r * 0.4, m[1] + sin(state.spin || 0) * r * 0.4]], '#e8c060', max(0.8, u * 1.4));
    };
  }
  const gangState = { lit: 0, spin: 0 };
  const GANG = figure('brute', { look: { suit: '#3a6a5e', trim: '#e0c890', dark: '#16241e', accent: '#ffcc40', horn: '#e8d0a0', eye: '#ffcc40', light: LIGHT, decorate: safeChest(gangState) }, build: 1.05 });
  // The two giant robots. Lupin Kaiser: Good Striker's grey body, the red Dial Fighter's chest, the blue and yellow ones
  // as its arms and a silk-hat crest. Pat Kaiser: the same body, the red Trigger Machine's chest, green and pink arms and
  // a lamp bar on its head (steady, never blinking).
  function kaiserDecor(chest, armL, armR, hat) {
    return (c, part, t) => {
      const col = /L$/.test(part.name) ? armL : armR;
      if (part.faces && /^(arm|fore|pad)/.test(part.name)) {
        c.save(); c.globalCompositeOperation = 'multiply';
        for (const k in part.faces) poly(c, part.faces[k], light(col, 0.15));
        c.restore();
        if (part.faces.front) line(c, [...part.faces.front, part.faces.front[0]], rgba(light(col, 0.6), 0.5), max(0.5, part.unit * 0.6));
      }
      if (part.name === 'chest' && part.faces && part.faces.front) {
        const fq = part.faces.front, at = (u, v) => mix(mix(fq[3], fq[2], u), mix(fq[0], fq[1], u), v);
        poly(c, [at(0.06, 0.06), at(0.94, 0.06), at(0.8, 0.62), at(0.2, 0.62)], fade(c, ...at(0.5, 0.06), ...at(0.5, 0.62), light(chest, 0.3), chest, deep(chest, 0.45)), rgba(white, 0.35), max(0.5, part.unit * 0.5));
        const dc = at(0.5, 0.34), r = max(1.5, part.unit * 7);
        disc(c, dc[0], dc[1], r, fade(c, dc[0], dc[1] - r, dc[0], dc[1] + r, white, SILVER, silverD)); ring(c, dc[0], dc[1], r * 0.7, rgba(deep(chest, 0.3), 0.8), max(0.5, r * 0.16));
      }
      if (part.name === 'head') {
        const A = part.a, B = part.b, u = part.unit, d = [B[0] - A[0], B[1] - A[1]], L = hypot(...d) || 1, up = [d[0] / L, d[1] / L], n = [-up[1], up[0]];
        if (hat) {
          const base = [B[0] + up[0] * 2 * u, B[1] + up[1] * 2 * u], h2 = 14 * u, w = 11 * u;
          poly(c, [[base[0] - n[0] * w, base[1] - n[1] * w], [base[0] - n[0] * w + up[0] * h2, base[1] - n[1] * w + up[1] * h2], [base[0] + n[0] * w + up[0] * h2, base[1] + n[1] * w + up[1] * h2], [base[0] + n[0] * w, base[1] + n[1] * w]],
            fade(c, base[0] - n[0] * w, base[1] - n[1] * w, base[0] + n[0] * w, base[1] + n[1] * w, '#4a4a56', '#16161c', '#000000'), rgba(white, 0.25), max(0.5, u * 0.5));
          line(c, [[base[0] - n[0] * w * 1.7, base[1] - n[1] * w * 1.7], [base[0] + n[0] * w * 1.7, base[1] + n[1] * w * 1.7]], '#0a0a0e', max(1, 4 * u));
        } else {
          const base = [B[0] + up[0] * 3 * u, B[1] + up[1] * 3 * u];
          for (const [s, col] of [[-1, '#ff4a4a'], [1, '#4a8aff']]) { const p = [base[0] + n[0] * s * 7 * u, base[1] + n[1] * s * 7 * u]; disc(c, p[0], p[1], max(1, 4 * u), col); bloom(c, p[0], p[1], 14 * u, col, 0.45); }
        }
      }
    };
  }
  const LKAISER = figure('mecha', { look: { suit: '#c0c6d0', trim: '#d8283a', dark: '#3a3e48', accent: '#d8283a', visor: '#101420', eye: '#ffd060', light: LIGHT, decorate: kaiserDecor('#d8283a', '#f2c230', '#2a6ad8', true) } });
  const PKAISER = figure('mecha', { look: { suit: '#dfe4ec', trim: BLUE, dark: '#2a3040', accent: '#4a8aff', visor: '#101830', eye: '#9ad8ff', light: LIGHT, decorate: kaiserDecor('#d8283a', '#e86aa6', '#2fa860', false) } });

  // ---- Machines. ----
  // Good Striker: a stubby silver machine with a big round puppet face. look -1 to 1 turns its eyes; s is screen scale.
  function goodStriker(c, x, y, s, t, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(o.tilt || 0); c.scale(s, s);
    pool(c, 0, 52, 70, 12, '#000000', 0);
    // fins: one burgundy, one blue
    poly(c, [[-48, 0], [-86, -26], [-80, 6], [-50, 20]], fade(c, -86, -20, -48, 20, light(WINE, 0.3), WINE, wineD), rgba(white, 0.3), 1);
    poly(c, [[48, 0], [86, -26], [80, 6], [50, 20]], fade(c, 86, -20, 48, 20, light(BLUE, 0.3), BLUE, blueD), rgba(white, 0.3), 1);
    c.beginPath(); c.ellipse(0, 6, 58, 44, 0, 0, tau); c.fillStyle = fade(c, -58, -40, 58, 50, '#ffffff', '#b8c0cc', '#3a404a'); c.fill();
    c.strokeStyle = rgba(white, 0.6); c.lineWidth = 1.5; c.stroke();
    for (const wx of [-34, 34]) { disc(c, wx, 46, 11, fade(c, wx, 36, wx, 56, '#4a4e58', '#1a1c22', '#000000')); disc(c, wx, 46, 4, steel); }
    // the face plate
    c.beginPath(); c.ellipse(0, 2, 38, 32, 0, 0, tau); c.fillStyle = fade(c, 0, -30, 0, 34, '#fffef8', '#e8e4dc', '#a8a49c'); c.fill();
    const lk = (o.look || 0) * 8, blink = o.blink ? 0.15 : 1;
    for (const ex of [-14, 14]) { c.beginPath(); c.ellipse(ex + lk, -4, 6, 9 * blink, 0, 0, tau); c.fillStyle = '#14141a'; c.fill(); disc(c, ex + lk - 2, -7, 2, rgba(white, 0.9)); }
    c.beginPath(); c.moveTo(-14, 14); c.quadraticCurveTo(0, 24 + (o.smile ?? 0) * 6, 14, 14); c.strokeStyle = '#14141a'; c.lineWidth = 2.6; c.stroke();
    // a small silver crown-fin on top
    poly(c, [[-10, -40], [0, -58], [10, -40]], fade(c, 0, -58, 0, -40, white, SILVER, silverD), rgba(white, 0.5), 1);
    add(c, () => glow(c, 0, 0, 90, '#ffffff', 0.12 * (o.glow ?? 1)));
    c.restore();
  }
  // A Dial Fighter seen from the front (coming at the camera) or the back: a jet with a safe dial on its spine.
  function dialFighter(c, x, y, s, col, t, o = {}) {
    if (s <= 0.02 || (o.a ?? 1) <= 0) return;
    c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x, y); c.rotate(o.bank || 0); c.scale(s, s);
    const dk = deep(col, 0.55), lt = light(col, 0.4);
    poly(c, [[-14, 4], [-96, 18], [-104, 30], [-12, 24]], fade(c, -100, 10, -12, 30, lt, col, dk), rgba(white, 0.3), 1);
    poly(c, [[14, 4], [96, 18], [104, 30], [12, 24]], fade(c, 100, 10, 12, 30, lt, col, dk), rgba(white, 0.3), 1);
    poly(c, [[-6, -8], [-30, -40], [-22, -40], [0, -14]], fade(c, -30, -40, 0, -8, lt, col, dk));
    poly(c, [[6, -8], [30, -40], [22, -40], [0, -14]], fade(c, 30, -40, 0, -8, lt, col, dk));
    c.beginPath(); c.ellipse(0, 10, 26, 22, 0, 0, tau); c.fillStyle = fade(c, -26, -10, 26, 32, '#ffffff', '#c0c6d0', '#3a4048'); c.fill();
    disc(c, 0, 10, 16, fade(c, 0, -6, 0, 26, lt, col, dk));
    if (o.back) { bloom(c, -8, 16, 16, '#ffb070', 0.7); bloom(c, 8, 16, 16, '#ffb070', 0.7); }
    else { c.beginPath(); c.ellipse(0, 6, 10, 7, 0, 0, tau); c.fillStyle = fade(c, 0, -1, 0, 13, '#c8e8ff', '#3a6aa0', '#0a1a30'); c.fill(); }
    // the dial on its spine, turning
    c.beginPath(); c.ellipse(0, -16, 18, 7, 0, 0, tau); c.fillStyle = fade(c, 0, -23, 0, -9, white, SILVER, silverD); c.fill();
    for (let i = 0; i < 8; i++) { const an = i / 8 * tau + (o.spin ?? t * 2); line(c, [[cos(an) * 12, -16 + sin(an) * 4.5], [cos(an) * 17, -16 + sin(an) * 6.5]], rgba('#1a1e26', 0.7), 1.2); }
    c.restore();
  }
  // A Trigger Machine (a patrol car) seen from behind or the front, its roof lamps steady.
  function triggerMachine(c, x, y, s, col, t, o = {}) {
    if (s <= 0.02 || (o.a ?? 1) <= 0) return;
    c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x, y); c.rotate(o.bank || 0); c.scale(s, s);
    const dk = deep(col, 0.55), lt = light(col, 0.4);
    poly(c, [[-70, 30], [-64, -8], [-44, -14], [44, -14], [64, -8], [70, 30]], fade(c, 0, -14, 0, 30, lt, col, dk), rgba(white, 0.3), 1);
    poly(c, [[-44, -14], [-34, -40], [34, -40], [44, -14]], fade(c, 0, -40, 0, -14, '#ffffff', '#e8ecf2', '#8a909c'));
    poly(c, [[-36, -16], [-28, -36], [28, -36], [36, -16]], fade(c, 0, -36, 0, -16, '#a8d0ff', '#2a4a7a', '#0a1428'));
    poly(c, [[-22, -40], [22, -40], [20, -48], [-20, -48]], '#1a1c22');
    for (const [s2, lc] of [[-1, '#ff4a4a'], [1, '#4a8aff']]) { poly(c, [[s2 * 2, -42], [s2 * 18, -42], [s2 * 17, -47], [s2 * 3, -47]], lc); bloom(c, s2 * 10, -45, 16, lc, 0.35); }
    for (const s2 of [-1, 1]) { const lx = s2 * 52; poly(c, [[lx - 10, 4], [lx + 10, 4], [lx + 9, 12], [lx - 9, 12]], o.back ? '#ff3a3a' : '#fff8e0'); bloom(c, lx, 8, o.back ? 18 : 30, o.back ? '#ff3a3a' : '#fff0c8', 0.6); }
    for (const wx of [-50, 50]) poly(c, [[wx - 12, 26], [wx + 12, 26], [wx + 12, 40], [wx - 12, 40]], '#0a0a0e');
    c.restore();
  }

  // ---- The safe dial (main image B), drawn in the world: a door plate, a chrome bezel, a numbered dial that turns,
  // a ridged knob, and above it three digit lamps that light one per act. at is its centre, R its radius; it faces -z.
  function safeDial(c, P, at, R, ang, o = {}) {
    const xf = o.xf || (p => p);
    const door = boxFaces([at[0] - R * 1.7, at[0] + R * 1.7, at[1] - R * 1.9, at[1] + R * 1.6, at[2], at[2] + R * 0.5], o.door || '#3a424e', {}).map(f => Object.assign(f, { p: f.p.map(xf), ctr: xf(f.ctr) }));
    drawFaces(c, P, door, { rim: '#ffffff' });
    // the door's bevel, bolts and the brass plate under the dial
    const fr = [[-1.6, -1.8], [1.6, -1.8], [1.6, 1.5], [-1.6, 1.5]].map(([a, b2]) => xf([at[0] + a * R, at[1] + b2 * R, at[2] - 1])), fq = projAll(P, fr, 4);
    if (fq) { line(c, [...fq, fq[0]], rgba('#c8ced8', 0.5), 2); c.beginPath(); for (const [a, b2] of [[-1.45, -1.65], [1.45, -1.65], [1.45, 1.35], [-1.45, 1.35], [0, -1.65], [-1.45, 0], [1.45, 0]]) { const q = P.proj(xf([at[0] + a * R, at[1] + b2 * R, at[2] - 2])); if (q) { const rr = max(1, P.f * R * 0.05 / q[2]); c.moveTo(q[0] + rr, q[1]); c.arc(q[0], q[1], rr, 0, tau); } } c.fillStyle = fade(c, 0, -400, 0, 400, '#e8ecf2', '#8a909c', '#3a404a'); c.fill(); }
    // a dimmed screen when the door is shut, nothing behind
    const ringAt = (r, a, dz = 0) => xf([at[0] + cos(a) * r, at[1] + sin(a) * r, at[2] - dz]);
    const N = 72, circ = (r, dz = 0, a0 = 0) => { const pts = []; for (let i = 0; i < N; i++) pts.push(ringAt(r, a0 + i / N * tau, dz)); return projAll(P, pts, 3); };
    // the bezel: an outer chrome ring, its shading turning with the light
    const outer = circ(R * 1.22, R * 0.06), inner = circ(R * 1.02, R * 0.12);
    const cq = P.proj(at);
    if (!cq || !outer || !inner) return null;
    const rs = P.f * R / cq[2];
    c.beginPath(); outer.forEach(p => c.lineTo(...p)); c.closePath(); inner.slice().reverse().forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath();
    c.fillStyle = fade(c, cq[0] - rs, cq[1] - rs * 1.2, cq[0] + rs, cq[1] + rs * 1.2, '#ffffff', '#9aa2ae', '#2a2e36', '#c8ced8'); c.fill('evenodd');
    // the dial face
    poly(c, inner, fade(c, cq[0] - rs * 0.6, cq[1] - rs, cq[0] + rs * 0.6, cq[1] + rs, '#3a404a', '#1a1e26', '#0a0c10'));
    c.beginPath();
    for (let i = 0; i < 100; i++) {
      const a = PI / 2 - ang - i / 100 * tau, L = i % 10 === 0 ? 0.16 : i % 5 === 0 ? 0.1 : 0.06;
      const p0 = P.proj(ringAt(R * 0.97, a, R * 0.13)), p1 = P.proj(ringAt(R * (0.97 - L), a, R * 0.13));
      if (p0 && p1) { c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); }
    }
    c.strokeStyle = rgba(SILVER, 0.85); c.lineWidth = max(0.6, rs * 0.012); c.stroke();
    if (rs > 80) {
      c.save(); c.fillStyle = rgba(SILVER, 0.9); c.font = '700 ' + (rs * 0.085) + 'px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let i = 0; i < 10; i++) { const a = PI / 2 - ang - i / 10 * tau, p = P.proj(ringAt(R * 0.7, a, R * 0.13)); if (p) c.fillText(String(i * 10), p[0], p[1]); }
      c.restore();
    }
    // the knob with its ridges
    const knob = circ(R * 0.38, R * 0.3, ang);
    if (knob) {
      poly(c, knob, fade(c, cq[0] - rs * 0.4, cq[1] - rs * 0.4, cq[0] + rs * 0.4, cq[1] + rs * 0.4, '#ffffff', '#a8b0bc', '#3a4048'), rgba(white, 0.6), max(0.6, rs * 0.01));
      c.beginPath();
      for (let i = 0; i < 24; i++) { const a = ang + i / 24 * tau, p0 = P.proj(ringAt(R * 0.3, a, R * 0.3)), p1 = P.proj(ringAt(R * 0.38, a, R * 0.3)); if (p0 && p1) { c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); } }
      c.strokeStyle = rgba('#2a2e36', 0.7); c.lineWidth = max(0.5, rs * 0.01); c.stroke();
      const hub = circ(R * 0.16, R * 0.32); if (hub) poly(c, hub, fade(c, cq[0], cq[1] - rs * 0.16, cq[0], cq[1] + rs * 0.16, '#f4f6fa', '#6a7280', '#1a1e26'));
    }
    // the index mark at the top and the three digit lamps above the dial
    const tip = P.proj(ringAt(R * 1.04, PI / 2, R * 0.14)), tip2 = P.proj(ringAt(R * 1.3, PI / 2, R * 0.08));
    if (tip && tip2) line(c, [tip, tip2], gold, max(1.5, rs * 0.04));
    const lamps = [];
    for (let j = 0; j < 3; j++) {
      const p = P.proj(xf([at[0] + (j - 1) * R * 0.55, at[1] + R * 1.42, at[2] - R * 0.05]));
      if (!p) continue;
      const on = o.lit ? o.lit[j] : 0, rr = max(1.5, rs * 0.075);
      disc(c, p[0], p[1], rr * 1.3, '#1a1e26');
      disc(c, p[0], p[1], rr, fade(c, p[0], p[1] - rr, p[0], p[1] + rr, tint('#5a4a2a', goldH, on), tint('#3a3020', gold, on), tint('#1a140a', goldD, on)));
      if (on > 0) bloom(c, p[0], p[1], rr * 3, gold, on * 0.7);
      lamps.push(p);
    }
    // a soft sheen across the bezel
    add(c, () => glow(c, cq[0] - rs * 0.5, cq[1] - rs * 0.7, rs * 0.7, '#ffffff', 0.12 + 0.08 * (o.sheen || 0)));
    return { centre: [cq[0], cq[1]], rs, lamps };
  }

  // ---- The key: vector-key art is 240 wide with its origin at (-120, -106) scaled by z. Six marks: three thieves'
  // (left) and three officers' (right); the seam runs down x = 120. ----
  const MX = [46, 68, 90, 150, 172, 194];
  const markAt = (kp, kz, i) => [kp[0] + kz * (MX[i] - 120), kp[1] + kz * (186 - 106)];
  const MARKC = [...LUP, ...PAT];
  function keyLight(c, kp, kz, t, lit, a = 1) {
    if (a <= 0) return;
    add(c, () => glow(c, kp[0], kp[1] - 10 * kz, 170 * kz, SILVER, 0.18 * a * breathe(t, 4, 0.3)));
    for (let j = 0; j < 6; j++) if (lit[j] > 0) { const mp = markAt(kp, kz, j); bloom(c, mp[0], mp[1], 16 + 10 * lit[j], MARKC[j], min(1, lit[j]) * a); }
  }
  const keySeam = (kp, kz) => [[kp[0], kp[1] + kz * (24 - 106)], [kp[0], kp[1] + kz * (176 - 106)]];

  // ---- Shared places. ----
  // The gallery: a long marble hall, columns, glass cases on plinths with Lupin's pieces glinting inside, skylights.
  const HALL = { w: 520, h: 820, len: 4200 };
  const CASES = Array.from({ length: 14 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * 250, z: 500 + floor(i / 2) * 520, empty: i === 5, glint: ['#ffd070', '#a8e8ff', '#ff9ab8', '#b8ffb0'][i % 4] }));
  const HALLF = (() => {
    const f = [];
    for (let i = 0; i < 12; i++) { const z = 200 + i * 360; for (const s of [-1, 1]) { beamFaces([s * 430, 0, z], [s * 430, HALL.h, z], 60, '#7a6a7a', {}, f); boxFaces([s * 430 - 45, s * 430 + 45, HALL.h - 50, HALL.h, z - 45, z + 45], '#8a6a3a', { top: gold }, f); } }
    for (const cs of CASES) {
      boxFaces([cs.x - 70, cs.x + 70, 0, 110, cs.z - 70, cs.z + 70], '#cfc6b8', { top: '#e8e2d8' }, f);
      boxFaces([cs.x - 80, cs.x + 80, 110, 122, cs.z - 80, cs.z + 80], '#8a6a3a', { top: gold }, f);
    }
    return f;
  })();
  const GLASS = CASES.map(cs => boxFaces([cs.x - 62, cs.x + 62, 122, 250, cs.z - 62, cs.z + 62], '#9ad0e8', { a: cs.empty ? 0.12 : 0.18, glass: true }));
  function gallery(b, c, P, X, Y, t, o = {}) {
    full(b, X, Y, '#06070c');
    const L = HALL.len, W = HALL.w, H = HALL.h;
    // floor: a checker of two marbles, batched; walls with art deco gold lines; ceiling with skylights
    face(b, P, [[-W, 0, -200], [W, 0, -200], [W, 0, L], [-W, 0, L]], q => vfade(b, q, '#1a1820', '#3a3640', '#6a6470'));
    b.beginPath();
    for (let i = -4; i < 4; i++) for (let j = 0; j < 34; j++) {
      if ((i + j) % 2) continue;
      const q = projAll(P, [[i * 130, 0.5, j * 130], [(i + 1) * 130, 0.5, j * 130], [(i + 1) * 130, 0.5, (j + 1) * 130], [i * 130, 0.5, (j + 1) * 130]], 4);
      if (q) { b.moveTo(...q[0]); for (const p of q.slice(1)) b.lineTo(...p); b.closePath(); }
    }
    b.fillStyle = rgba('#0a080e', 0.35); b.fill();
    for (const s of [-1, 1]) {
      face(b, P, [[s * W, 0, -200], [s * W, 0, L], [s * W, H, L], [s * W, H, -200]], q => vfade(b, q, '#100e16', o.wall || '#2a1e2a', '#4a3a48'));
      for (const hgt of [160, 640]) seg(b, P, [s * (W - 1), hgt, -200], [s * (W - 1), hgt, L], rgba(gold, 0.55), 2);
      for (let z = 0; z < L; z += 360) { const q = projAll(P, [[s * (W - 1), 200, z + 80], [s * (W - 1), 600, z + 80], [s * (W - 1), 600, z + 280], [s * (W - 1), 200, z + 280]], 4); if (q) { poly(b, q, rgba('#1a1018', 0.6), rgba(gold, 0.35), 1); line(b, [mix(q[0], q[3], 0.5), mix(q[1], q[2], 0.5)], rgba(gold, 0.25), 1); } }
    }
    face(b, P, [[-W, H, -200], [W, H, -200], [W, H, L], [-W, H, L]], '#0a0910');
    // the far wall, where the shadow crosses
    face(b, P, [[-W, 0, L], [W, 0, L], [W, H, L], [-W, H, L]], q => vfade(b, q, '#0a080e', '#2a2230', '#4a3a4a'));
    const items = [];
    for (let i = 0; i < HALLF.length; i += 6) faceItem(items, b, P, HALLF.slice(i, i + 6), { fog: ['#06070c', 1400, 4200] });
    for (const [i, cs] of CASES.entries()) {
      items.push({ d: depthKey(P, [cs.x, 190, cs.z]) - 1, draw: () => {
        if (!cs.empty) { const g = P.proj([cs.x, 175, cs.z]); if (g) { const r = P.f * 26 / g[2]; disc(b, g[0], g[1], r, fade(b, g[0] - r, g[1] - r, g[0] + r, g[1] + r, white, cs.glint, deep(cs.glint, 0.5))); bloom(b, g[0], g[1], r * 2.2, cs.glint, 0.5 * breathe(t + i, 4, 0.3)); } }
        drawFaces(b, P, GLASS[i]);
        if (cs.empty) { const g = P.proj([cs.x, 125, cs.z - 90]); if (g) add(b, () => { for (let k = 0; k < 14; k++) { const px = g[0] + (noise(k + 60) - 0.5) * P.f * 200 / g[2], py = g[1] + noise(k + 61) * P.f * 30 / g[2], r = P.f * (3 + 6 * noise(k + 62)) / g[2]; poly(b, [[px, py - r], [px + r * 0.6, py], [px, py + r * 0.4]], rgba('#c8f0ff', 0.6)); } }); }
      } });
    }
    if (o.items) o.items(items);
    paint(items);
    // moonlight through the skylights, and dust in it
    for (let z = 600; z < L; z += 900) { const s0 = P.proj([0, H, z]); if (s0) shafts(b, s0[0], s0[1], { angle: PI / 2 + 0.15, spread: 0.5, length: P.f * 900 / s0[2] + 200, n: 5, width: P.f * 400 / s0[2], col: '#c8d8ff', a: 0.35 * (o.light ?? 1), t, seed: z, motes: 20 }); }
  }

  // The city: one grid shared by Act 1's split skyline and Act 3. A wide avenue runs north up x = 0 under the seam.
  const CITY = blocks({ x: [-14, 14], z: [-3, 30], cell: 300, skip: (gx, gz) => abs(gx) < 2 || (gz % 7 === 0) || (abs(gx) < 4 && gz > 5 && gz < 12),
    height: (gx, gz) => 160 + 520 * noise(gx * 7 + gz * 3) * noise(gx + gz * 11) + (gz > 14 ? 700 * noise(gx * 5 + gz) : 0), inset: [90, 125] });
  const NIGHT = ['#06040a', '#2a1020', '#6a3048'];
  // Draw the city through P with one look; side -1 or 1 keeps to that side of the seam at screen x sx (0 = all).
  function cityItems(b, P, X, Y, t, items, look, side = 0, sx = 0, far = 9000) {
    for (const s of CITY) {
      const v = P.view([s.cx, s.h / 2, s.cz]);
      if (!inView(P, v, s.r, X, Y, far)) continue;
      if (side && v[2] > 0) { const px = P.f * v[0] / v[2], rr = P.f * s.r / v[2]; if (side < 0 ? px - rr > sx : px + rr < sx) continue; }
      items.push({ d: hypot(...v), draw: () => solid(b, P, s, Object.assign({ t }, look), v[2]) });
    }
  }
  function streetLamps(b, P, t, items, col, a) {
    for (let z = 0; z < 8000; z += 600) for (const s of [-1, 1]) {
      const p = [s * 420, 0, z];
      items.push({ d: depthKey(P, p), draw: () => { const q = projAll(P, [p, [p[0], 260, z]]); if (!q) return; line(b, q, '#14141a', max(1, P.f * 8 / (P.proj(p) || [0, 0, 1e9])[2])); if (a > 0) bloom(b, q[1][0], q[1][1], P.f * 50 / (P.proj(p) || [0, 0, 1e9])[2], col, a); } });
    }
  }

  // ================================= ACT 1: The Calling Card (46 s) =================================
  // Night in a gallery: moonlight on glass cases, one case broken and empty, and a hulking shadow crossing the far wall.
  // In a night street a portal turns and a Gangler with a safe set in its chest steps out, its grunts pouring after it.
  // The screen splits down a silver seam: on the left a bistro on a rainy street, three cups set down and a fourth that
  // nobody touches, three top hats on the stand, the lights going down; on the right a bright briefing room, a wall of
  // Gangler files, three officers rising from their desks. A calling card flies out of the night, crosses the seam and
  // lands on the officers' desk. In a dark den the syndicate's boss is only a high chair, a ringed hand and a glass.
  // The key comes forward, splits along its seam, and the safe's dial turns up out of it: the first digit clicks and
  // its lamp lights. Last, the whole city split in two, night and day, the six marks lighting on each side.
  const ACT1 = [7, 13, 19.5, 24.5, 29.5, 37.5, 46];
  const PORTAL = [0, 260, 1400];
  const GRUNTS = Array.from({ length: 10 }, (_, i) => ({ x: (noise(i + 80) - 0.5) * 700, z: 1100 + 500 * noise(i + 81), d: 0.5 + 0.8 * noise(i + 82), at: 8.6 + i * 0.22 }));

  function scGallery(b, c, t, S) {
    const { X, Y, f } = S, u = rise(t, 0, 7);
    const P = aim([lerp(-60, 60, u), lerp(240, 180, u), lerp(-300, 900, u)], [0, 200, 3200], 0, { f });
    gallery(b, c, P, X, Y, t, { items: items => {
      // the shadow crossing the far wall: the Gangler, black against the moonlit stone
      const sx = lerp(-380, 380, phase(t, 1.5, 6.8)), pl = { x: sx, y: 0, z: 3900, yaw: -PI / 2, scale: 2.1 };
      items.push({ d: depthOf(P, pl) - 50, draw: () => GANG.draw(b, P, pl, cycle('walk', t * 0.8), t, { look: { suit: '#050406', trim: '#050406', dark: '#020103', horn: '#050406', eye: '#ffcc40', decorate: null } }) });
    } });
    motes(c, X, Y, t, 60, '#c8d8ff', 0.25, 10, 0.2, 0.8);
  }
  function scPortal(b, c, t, S) {
    const { X, Y, f } = S, u = t - ACT1[0];
    const P = aim([-120 + 30 * u, 120, -300], [0, 230, 1500], 0, { f });
    SUN = unit([0.2, 0.5, -0.8]);
    sky(b, X, Y, P, SKIES.night, { stars: 0.6, t, moon: [0.35, 0.3] });
    ground(b, P, ['#06040a', '#1a1018', '#3a2028']);
    face(b, P, [[-260, 0.5, -400], [260, 0.5, -400], [260, 0.5, 9000], [-260, 0.5, 9000]], q => vfade(b, q, '#0e0a10', '#2a1e26', '#4a3038'));
    for (let z = 0; z < 8000; z += 300) seg(b, P, [0, 1, z], [0, 1, z + 140], rgba('#e8d8a0', 0.35), 2);
    const items = [];
    cityItems(b, P, X, Y, t, items, { pal: NIGHT, lit: 0.8, lamp: '#ffc890' });
    streetLamps(b, P, t, items, '#ffb070', 0.6);
    // the portal: a turning ring of violet and green light standing in the street
    const pq = P.proj(PORTAL), open = rise(t, ACT1[0] + 0.2, ACT1[0] + 1.8);
    items.push({ d: depthKey(P, PORTAL) + 30, draw: () => {
      if (!pq || open <= 0) return;
      const R = P.f * 260 / pq[2] * open;
      add(b, () => {
        glow(b, pq[0], pq[1], R * 2.2, '#7a3aff', 0.35);
        for (let i = 0; i < 9; i++) { b.beginPath(); b.ellipse(pq[0], pq[1], R * (1 - i * 0.07), R * 1.4 * (1 - i * 0.07), 0, t * (1.2 + i * 0.3) + i, t * (1.2 + i * 0.3) + i + 2.4); b.strokeStyle = rgba(i % 2 ? '#9a6aff' : '#5affc8', 0.5 - i * 0.04); b.lineWidth = R * 0.06; b.stroke(); }
      });
      b.beginPath(); b.ellipse(pq[0], pq[1], R * 0.7, R * 0.98, 0, 0, tau); b.fillStyle = rgba('#05020a', 0.85); b.fill();
    } });
    // the Gangler steps through and comes on; the grunts pour out round it
    const gz = lerp(PORTAL[2], 650, phase(t, ACT1[0] + 1.2, ACT1[1])), gp = { x: 0, y: 0, z: gz, yaw: 0, scale: 2.1 };
    gangState.lit = 0.25 * breathe(t, 3, 0.3); gangState.spin = 0;
    const gA = rise(t, ACT1[0] + 1.0, ACT1[0] + 1.8);
    if (gA > 0) items.push({ d: depthOf(P, gp), draw: () => GANG.draw(b, P, gp, t < ACT1[1] - 1.6 ? cycle('walk', t * 0.7) : track([[ACT1[1] - 1.6, cycle('walk', t * 0.7)], [ACT1[1] - 0.8, 'roar']], t), t) });
    for (const [i, g] of GRUNTS.entries()) {
      const v = phase(t, g.at, g.at + 3.2);
      if (v <= 0) continue;
      const pl = { x: mix([0, 0], [g.x, 0], v)[0], y: 0, z: lerp(PORTAL[2], g.z - 500, v), yaw: atan2(g.x, -800) * 0.3, scale: 0.95 };
      items.push({ d: depthOf(P, pl), draw: () => GRUNT.draw(b, P, pl, v < 1 ? cycle('run', t * 1.6 + i) : idle('ready', t, i), t) });
    }
    paint(items);
    haze(b, X, P, '#3a1a3a', 0.4, 90);
    motes(c, X, Y, t, 80, '#c8a0ff', 0.25 * open, 30, -0.3, 0.8);
  }
  // The bistro (left of the seam) and the briefing room (right).
  const CUPS = [[-80, 0], [0, 0], [80, 0], [190, 0]];
  function cup(c, x, y, s, steam, t, a = 1) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.ellipse(0, 22, 34, 8, 0, 0, tau); c.fillStyle = fade(c, -34, 22, 34, 22, '#d8d0c4', '#f8f4ee', '#a8a090'); c.fill();
    poly(c, [[-18, -10], [18, -10], [14, 18], [-14, 18]], fade(c, -18, 0, 18, 0, '#e8e2d8', '#ffffff', '#b8b0a4'));
    c.beginPath(); c.ellipse(0, -10, 18, 5, 0, 0, tau); c.fillStyle = '#3a1e12'; c.fill();
    c.beginPath(); c.arc(22, 2, 7, -PI / 2, PI / 2); c.strokeStyle = '#e8e2d8'; c.lineWidth = 3; c.stroke();
    if (steam > 0) for (let i = 0; i < 3; i++) { c.beginPath(); for (let k = 0; k < 10; k++) { const yy = -14 - k * 6, xx = (i - 1) * 6 + 5 * sin(t * 2 + k * 0.6 + i); k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.strokeStyle = rgba(white, 0.18 * steam); c.lineWidth = 3; c.stroke(); }
    c.restore();
  }
  function bistro(b, c, X, Y, t, S, u0) {
    const P = aim([120 + 30 * u0, 170, -330], [330, 110, 200], 0, { f: S.f });
    const dim = 1 - 0.75 * lightUp(t, ACT1[1] + 4.6, ACT1[1] + 5.8);
    full(b, X, Y, '#0a0608');
    // the window behind: rain over a blurred street of lamps
    const win = projAll(P, [[-420, 60, 520], [420, 60, 520], [420, 360, 520], [-420, 360, 520]], 4);
    if (win) {
      poly(b, win, fade(b, 0, win[2][1], 0, win[0][1], '#0a0c18', '#1a1a2e', '#2a1e2a'));
      b.save(); b.beginPath(); win.forEach(p => b.lineTo(...p)); b.closePath(); b.clip();
      for (let i = 0; i < 9; i++) { const p = P.proj([-400 + i * 100, 140 + 40 * noise(i + 90), 900]); if (p) bloom(b, p[0], p[1], 30 + 20 * noise(i + 91), i % 3 ? '#ffb070' : '#ff7a9a', 0.5); }
      rain(b, X, Y, t, 160, 0.5, 40, 0.1);
      b.restore();
      line(b, [...win, win[0]], '#2a1810', 6);
      line(b, [mix(win[0], win[1], 0.5), mix(win[3], win[2], 0.5)], '#2a1810', 4);
    }
    // the warm room: wall, counter and the lamp over it
    face(b, P, [[-600, 0, 520], [600, 0, 520], [600, 0, -400], [-600, 0, -400]], q => vfade(b, q, '#1a0e0a', '#3a2016', '#5a3020'));
    drawFaces(b, P, boxFaces([-380, 380, 0, 70, 80, 180], '#6a3a20', { top: '#a8704a' }), { k: 0.6 + 0.6 * dim });
    const lamp = P.proj([0, 330, 130]);
    if (lamp) { line(b, [[lamp[0], -Y * 1.2], lamp], '#1a1210', 2); bloom(b, lamp[0], lamp[1], 110, '#ffc070', 0.9 * dim); pool(b, lamp[0], (P.proj([0, 72, 130]) || lamp)[1], 260, 50, '#ffb060', 0.5 * dim); }
    // the cups, set down one at a time; the fourth already there, never touched, never steaming
    CUPS.forEach(([x], i) => {
      const at = i < 3 ? ACT1[1] + 1.0 + i * 0.7 : ACT1[1] + 0.3, v = rise(t, at, at + 0.5);
      const p = P.proj([x, 72 + 30 * (1 - v), 120]);
      if (p) cup(b, p[0], p[1] - P.f * 18 / p[2], P.f * 0.9 / p[2], i < 3 ? v * dim : 0, t, i < 3 ? v : 0.9);
    });
    // the hat stand with three top hats
    const hs = projAll(P, [[-330, 0, 260], [-330, 300, 260]]);
    if (hs) {
      const s = P.f / (P.proj([-330, 0, 260]) || [0, 0, 600])[2];
      line(b, hs, '#2a1a12', 8 * s);
      for (const [j, dy, dx] of [[0, 300, -22], [1, 270, 26], [2, 240, -18]]) { const p = P.proj([-330 + dx, dy, 260]); if (p) topHat(b, p[0], p[1], s * 1.1, '#16161c', LUP[j], 1); }
    }
    motes(c, X, Y, t, 40, '#ffb070', 0.18 * dim, 50, -0.2, 0.7);
  }
  const SIT = { root: [0, -44, 0], legL: [1.5, 0, 0.08], shinL: [-1.5, 0, 0], legR: [1.5, 0, -0.08], shinR: [-1.5, 0, 0], armL: [0.6, 0, 0.1], foreL: [1.0, 0, 0], armR: [0.6, 0, -0.1], foreR: [1.0, 0, 0] };
  function office(b, c, X, Y, t, S, u0, card) {
    const P = aim([-120 - 30 * u0, 220, -420], [-330, 140, 300], 0, { f: S.f });
    SUN = unit([-0.3, 0.8, -0.5]);
    full(b, X, Y, '#c8d8f0');
    face(b, P, [[-700, 0, 700], [700, 0, 700], [700, 0, -600], [-700, 0, -600]], q => vfade(b, q, '#5a6a88', '#8a9ab8', '#b8c8e0'));
    // the wall of Gangler files: a big screen, file cards with dark shapes on them, red strings between
    const wq = projAll(P, [[-500, 140, 600], [500, 140, 600], [500, 520, 600], [-500, 520, 600]], 4);
    if (wq) {
      poly(b, wq, fade(b, 0, wq[2][1], 0, wq[0][1], '#2a4a8a', '#1a2a5a', '#0a1430'), rgba(blueH, 0.7), 2);
      for (let i = 0; i < 8; i++) {
        const cx = -380 + (i % 4) * 250, cy = 230 + floor(i / 4) * 170, q = projAll(P, [[cx - 80, cy - 60, 599], [cx + 80, cy - 60, 599], [cx + 80, cy + 60, 599], [cx - 80, cy + 60, 599]], 4);
        if (!q) continue;
        poly(b, q, fade(b, ...q[3], ...q[1], '#e8f0ff', '#c8d4ec', '#9aa8c8'), rgba(white, 0.8), 1);
        const m = mix(q[0], q[2], 0.5), r = abs(q[1][0] - q[0][0]) * 0.22;
        disc(b, m[0], m[1] - r * 0.3, r * 0.7, '#2a2a34'); poly(b, [[m[0] - r * 1.2, m[1] + r * 1.3], [m[0] - r * 0.8, m[1] + r * 0.2], [m[0] + r * 0.8, m[1] + r * 0.2], [m[0] + r * 1.2, m[1] + r * 1.3]], '#2a2a34');
        for (const s2 of [-1, 1]) poly(b, [[m[0] + s2 * r * 0.4, m[1] - r * 0.9], [m[0] + s2 * r * 0.9, m[1] - r * 1.6], [m[0] + s2 * r * 0.6, m[1] - r * 0.7]], '#2a2a34');
      }
      add(b, () => glow(b, ...mix(wq[0], wq[2], 0.5), abs(wq[1][0] - wq[0][0]) * 0.5, '#4a8aff', 0.25));
    }
    // the long desk and the three officers rising from it
    drawFaces(b, P, boxFaces([-420, 420, 0, 74, 40, 140], '#3a4a6a', { top: '#d8e0ee' }), {});
    const items = [];
    for (let j = 0; j < 3; j++) {
      const pl = { x: (j - 1) * 200, y: 0, z: 210, yaw: 0, scale: 1 }, up = rise(t, ACT1[1] + 3.0 + j * 0.3, ACT1[1] + 4.2 + j * 0.3);
      const pose = card > 0.5 ? track([[ACT1[2] + 3.2, 'stand'], [ACT1[2] + 3.8, blend(poses.point, poses.stand, 0.3)]], t) : blend(SIT, poses.stand, up);
      items.push({ d: depthOf(P, pl), draw: () => CIVC.draw(b, P, pl, idle(pose, t, j, 0.6), t) });
    }
    paint(items);
    if (card > 0) {
      const p = P.proj([30, 76, 90]);
      if (p) { const s = P.f / p[2]; b.save(); b.translate(p[0], p[1]); b.scale(1, 0.42); callingCard(b, 0, 0, 120 * s, 0.25, 0, card, { t }); b.restore(); bloom(b, p[0], p[1], 60 * s, '#ffffff', 0.25 * card); }
    }
    shafts(b, -X * 0.9, -Y, { angle: PI * 0.32, spread: 0.6, length: 1500, n: 6, width: 260, col: '#ffffff', a: 0.3, t, seed: 4, motes: 30 });
  }
  function scSplit(b, c, t, S) {
    const { X, Y } = S, u0 = phase(t, ACT1[1], ACT1[3]), cardT = phase(t, ACT1[2] + 0.3, ACT1[2] + 3.0);
    const sx = lerp(X * 1.2, 0, rise(t, ACT1[1] + 1.6, ACT1[1] + 3.0)), ang = 0.05 * sin(t * 0.4);
    split(b, c, X, Y, sx, ang, (bb, cc) => bistro(bb, cc, X, Y, t, S, u0), (bb, cc) => office(bb, cc, X, Y, t, S, u0, rise(cardT, 0.95, 1)), { t, a: rise(t, ACT1[1] + 1.4, ACT1[1] + 2.4) });
    // the calling card: thrown out of the bistro's dark, across the seam, down onto the officers' desk
    if (cardT > 0 && cardT < 1) {
      const from = [-X * 0.7, -Y * 0.1], top = [0, -Y * 0.75], to = [X * 0.22, Y * 0.22], p = curve(from, top, to, ease(cardT));
      const tl = []; for (let q = 0; q < 14; q++) tl.push(curve(from, top, to, ease(max(0, cardT - q * 0.02))));
      add(c, () => ribbon(c, tl.reverse(), 10, SILVER, 0.6));
      callingCard(c, p[0], p[1], lerp(70, 110, sin(cardT * PI)), t * 7, cardT * 3, 1, { t });
    }
  }
  // The den: a high chair with its back to us, a ringed hand on the arm holding a glass, a lamp, a shelf of treasures.
  function scDen(b, c, t, S) {
    const { X, Y } = S, u = phase(t, ACT1[3], ACT1[4]), push = lerp(1, 1.12, ease(u));
    full(b, X, Y, '#040205');
    b.save(); b.scale(push, push);
    // the shelf far behind, treasures glinting in the dark (parallax: it drifts slower)
    b.save(); b.translate(-30 * u, 0);
    for (let r = 0; r < 3; r++) {
      const y = -Y * 0.55 + r * 180;
      poly(b, [[-X, y + 60], [X, y + 60], [X, y + 72], [-X, y + 72]], fade(b, 0, y + 60, 0, y + 72, '#3a2418', '#1a0e08', '#060302'));
      for (let i = 0; i < 9; i++) { const x = -X * 0.9 + i * X * 0.22 + 30 * noise(i + r * 9), col = ['#ffd070', '#a8e8ff', '#ff9ab8', '#c8ffb0'][(i + r) % 4], rr = 14 + 10 * noise(i + r * 9 + 1); disc(b, x, y + 60 - rr, rr, fade(b, x - rr, y + 60 - rr * 2, x + rr, y + 60, white, col, deep(col, 0.6))); bloom(b, x, y + 60 - rr, rr * 2, col, 0.25 * breathe(t + i + r, 5, 0.35)); }
    }
    b.restore();
    // the lamp, low and warm
    bloom(b, X * 0.42, -Y * 0.05, 150, '#ff9a50', 0.7); pool(b, X * 0.3, Y * 0.55, 420, 70, '#ff8a40', 0.35);
    // the chair's high back, a black wing against the lamp
    const cx = -X * 0.05;
    poly(b, [[cx - 260, Y * 1.1], [cx - 280, -Y * 0.2], [cx - 200, -Y * 0.48], [cx + 200, -Y * 0.48], [cx + 280, -Y * 0.2], [cx + 260, Y * 1.1]], fade(b, cx - 280, 0, cx + 280, 0, '#1a0e12', '#0a0608', '#2a1418'), rgba('#ff9a50', 0.35), 2.5);
    for (let i = 0; i < 4; i++) disc(b, cx - 180 + i * 120, -Y * 0.3, 7, rgba('#c8a060', 0.4));
    // the hand on the arm: a dark glove, one heavy ring, a glass that tilts and catches the lamp
    const hx = cx + 300, hy = Y * 0.35, tilt = 0.25 * gate(t, ACT1[3] + 1.4, ACT1[3] + 2.4, ACT1[3] + 3.4, ACT1[3] + 4.4);
    poly(b, [[cx + 250, Y * 1.1], [cx + 250, hy + 40], [cx + 420, hy + 30], [cx + 420, Y * 1.1]], fade(b, 0, hy, 0, Y, '#2a1418', '#0e0608', '#000000'));
    b.save(); b.translate(hx, hy); b.rotate(-tilt);
    poly(b, [[-40, 20], [-30, -24], [10, -34], [44, -20], [50, 16], [10, 30]], fade(b, -40, -30, 50, 30, '#3a2a2a', '#140a0c', '#000000'), rgba('#ff9a50', 0.4), 1.5);
    disc(b, 12, -6, 9, fade(b, 4, -14, 20, 2, goldH, gold, goldD)); disc(b, 12, -6, 4.5, '#8a0a2a'); bloom(b, 12, -8, 16, '#ff5a7a', 0.4);
    poly(b, [[24, -120], [70, -120], [62, -40], [32, -40]], fade(b, 24, 0, 70, 0, rgba('#ffe0c0', 0.4), rgba('#ffffff', 0.15), rgba('#ffb070', 0.35)), rgba('#ffe8c8', 0.6), 1.2);
    poly(b, [[29, -80], [66, -80], [62, -40], [32, -40]], fade(b, 0, -80, 0, -40, rgba('#a01a2a', 0.85), rgba('#5a0a18', 0.9), rgba('#2a0408', 0.95)));
    line(b, [[47, -40], [47, -10]], rgba('#ffe0c0', 0.5), 3);
    b.restore();
    b.restore();
    motes(c, X, Y, t, 40, '#ff9a50', 0.14, 120, -0.1, 0.7);
  }
  // The dial turning up out of the key; one spin, a slow settle, a click: the first digit and its lamp.
  const DIAL = [0, 0, 0];
  function dialSpin(t, t0, t1, final) { const u = phase(t, t0, t1); return final + (1 - ease(u)) * 9 + 0.08 * sin(u * PI * 3) * (1 - u); }
  function scDial(b, c, t, S, lit) {
    const { X, Y, f } = S, u = t - ACT1[4], orbit = -0.35 + 0.5 * rise(t, ACT1[4], ACT1[5]);
    const P = aim([sin(orbit) * 900, 120 + 60 * sin(u * 0.3), -cos(orbit) * 900], [0, 30, 0], 0, { f });
    SUN = unit([0.4, 0.8, -0.6]);
    full(b, X, Y, '#06050a');
    // gold shafts from behind as the dial comes up
    shafts(b, 0, -Y * 1.1, { angle: PI / 2, spread: 1.2, length: Y * 2.4, n: 8, width: 320, col: '#ffe0a0', a: 0.35 * rise(t, ACT1[4] + 0.6, ACT1[4] + 2.4), t, seed: 21, motes: 60 });
    const appear = rise(t, ACT1[4] + 0.4, ACT1[4] + 2.0);
    b.save(); b.globalAlpha *= appear; b.translate(0, (1 - appear) * 300);
    const ang = dialSpin(t, ACT1[4] + 0.8, ACT1[4] + 5.0, 1.3);
    const d = safeDial(b, P, DIAL, 300, ang, { lit, sheen: 1 });
    b.restore();
    if (d && t > ACT1[4] + 5.0) { const k = phase(t, ACT1[4] + 5.0, ACT1[4] + 5.8); if (k < 1) add(c, () => ring(c, d.centre[0], d.centre[1], d.rs * (1.2 + 0.4 * k), rgba(goldH, 0.6 * (1 - k)), 3)); }
    motes(c, X, Y, t, 70, '#ffe0a0', 0.22, 140, -0.2, 0.8);
  }
  // The city split in two: night for the thieves, day for the officers, the seam down the avenue.
  function scCity(b, c, t, S) {
    const { X, Y, f } = S, u = phase(t, ACT1[5], ACT1[6]);
    const P = aim([0, lerp(900, 700, ease(u)), lerp(-1600, -800, ease(u))], [0, 300, 4000], 0, { f });
    const centre = P.proj([0, 0, 5000]), sx = centre ? centre[0] : 0;
    split(b, c, X, Y, sx, 0, bb => {
      SUN = unit([0.3, 0.5, -0.7]);
      sky(bb, X, Y, P, SKIES.night, { stars: 1, t, moon: [-0.3, 0.32], moonR: 30 });
      ground(bb, P, ['#06040a', '#1a1018', '#3a2028']);
      const items = []; cityItems(bb, P, X, Y, t, items, { pal: NIGHT, lit: 0.9, lamp: '#ffc890' }, -1, sx); streetLamps(bb, P, t, items, '#ffb070', 0.5); paint(items);
      haze(bb, X, P, '#4a1a3a', 0.5, 80);
    }, bb => {
      SUN = unit([-0.4, 0.8, -0.5]);
      sky(bb, X, Y, P, SKIES.day, { sun: [0.4, 0.5], sunR: 140, clouds: 0.8, t, rays: 0.6 });
      ground(bb, P, ['#4a5a7a', '#7a8aa8', '#a8b8d0']);
      const items = []; cityItems(bb, P, X, Y, t, items, { pal: ['#2a3a58', '#7a92b8', '#d0e0f4'], lit: 0 }, 1, sx); paint(items);
      haze(bb, X, P, '#d8e8ff', 0.5, 80);
    }, { t });
    motes(c, X, Y, t, 40, SILVER, 0.18, 160, -0.15, 0.8);
  }

  async function charge({ rotor }) {
    const { X, Y, k, place, vector, shoot } = theatre(), rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('lupat', 'after'), -120, -106, 240, 545);
    const wide = X > 700, kz = wide ? 0.42 : 0.5, kHome = wide ? [-X + 170, -Y + 150] : [-X + 120, -Y + 140];
    const S = { X, Y, f: wide ? 660 : 720, wide };

    await shoot(46000, safe('Act 1', (b, c, t) => {
      const enter = rise(t, 0, 2.4), kp0 = mix(start, kHome, enter), kz0 = lerp(rect.width / 240 / k, kz, enter);
      // the key comes to the middle and splits open on its seam for the dial (29.5 to 31.5 s), then goes home
      const big = gate(t, ACT1[4] - 0.8, ACT1[4] + 0.2, ACT1[5] - 0.4, ACT1[5] + 0.6);
      const kp = mix(kp0, [0, -Y * 0.05], big), kzc = lerp(kz0, wide ? 1.0 : 1.05, big);
      if (t < ACT1[0]) scGallery(b, c, t, S);
      else if (t < ACT1[1]) scPortal(b, c, t, S);
      else if (t < ACT1[3]) scSplit(b, c, t, S);
      else if (t < ACT1[4]) scDen(b, c, t, S);
      else if (t < ACT1[5]) scDial(b, c, t, S, [rise(t, ACT1[4] + 5.0, ACT1[4] + 5.6), 0, 0]);
      else scCity(b, c, t, S);
      dips(c, X, Y, t, [ACT1[0], ACT1[1], ACT1[3], ACT1[5]]);
      seamWipe(c, X, Y, gate(t, ACT1[4] - 0.6, ACT1[4] - 0.05, ACT1[4] + 0.05, ACT1[4] + 0.7), t);
      // the key: its marks light at the end, left three then right three; it opens along its seam for the dial
      const open = gate(t, ACT1[4] + 0.2, ACT1[4] + 1.4, ACT1[5] - 0.6, ACT1[5] + 0.2);
      const lit = MARKC.map((_, j) => rise(t, 41.0 + j * 0.12 + (j > 2 ? 0.5 : 0), 41.4 + j * 0.12 + (j > 2 ? 0.5 : 0)));
      keyLight(c, kp, kzc, t, lit, enter * (1 - rise(t, 45.2, 46)) * (1 - open));
      place(key, kp[0], kp[1], kzc, 0, (1 - open) * (1 - rise(t, 45.4, 46)));
      if (open > 0 && open < 1) { const [T, B] = keySeam(kp, kzc); add(c, () => { aura(c, [T, B], goldH, 0.9 * sin(open * PI), 30, true); glow(c, kp[0], kp[1], 300 * kzc * open, '#ffe0a0', 0.6 * sin(open * PI)); }); }
      const call = gate(t, 42.2, 42.7, 44.6, 45.2);
      if (call > 0) {
        c.save(); c.globalAlpha *= call;
        label(c, -X * 0.45, Y * 0.62, 'LUPINRANGER', wide ? 46 : 32, rgba(wineH, 0.95));
        label(c, X * 0.45, Y * 0.62, 'PATRANGER', wide ? 46 : 32, rgba(blueH, 0.95));
        label(c, 0, Y * 0.62, 'VS', wide ? 40 : 30, SILVER);
        c.restore();
      }
      const fin = rise(t, 45.0, 46);
      if (fin > 0) full(c, X, Y, rgba('#06040a', fin * 0.92));
      // the reveal: the first scene opens out of the key's seam, a slit that widens
      if (t < 2.4) {
        const rv = rise(t, 0.3, 2.4), w = lerp(4, X * 2.2, rv);
        c.save(); c.beginPath(); c.rect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6); c.rect(kp0[0] - w / 2, -Y * 1.8, w, Y * 3.6); c.fillStyle = '#06040a'; c.fill('evenodd'); c.restore();
        if (rv < 1) line(c, [[kp0[0] - w / 2, -Y * 1.5], [kp0[0] - w / 2, Y * 1.5]], rgba(SILVER, 0.7 * (1 - rv)), 2), line(c, [[kp0[0] + w / 2, -Y * 1.5], [kp0[0] + w / 2, Y * 1.5]], rgba(SILVER, 0.7 * (1 - rv)), 2);
      }
    })).finished;
  }

  // ---- The part, cut into its four pieces: the two plates and the two wedges of part 39 (robot art, 400 wide). ----
  const PIECES = [
    { vb: '172 186 28 14', box: [-14, -7, 28, 14], mount: [-14, -30] },   // left plate
    { vb: '200 186 28 14', box: [-14, -7, 28, 14], mount: [14, -30] },    // right plate
    { vb: '164 142 16 28', box: [-8, -14, 16, 28], mount: [-28, -67] },   // left wedge
    { vb: '220 142 16 28', box: [-8, -14, 16, 28], mount: [28, -67] }     // right wedge
  ];
  function partPieces({ vector }) {
    return PIECES.map(pc => {
      const g = vector(root.SentaiRobot.render([39], { cradle: false }), ...pc.box);
      const svg = g.firstElementChild;
      if (svg) { svg.setAttribute('viewBox', pc.vb); svg.setAttribute('overflow', 'hidden'); }
      return g;
    });
  }
  // The VS Changer in close-up, side on, pointing right (flip -1 points it left): a pistol with a dock on top where
  // the machine rides. kind 'dial' shows a Dial Fighter's dial turning on it, 'trigger' a Trigger Machine and its pump.
  function vsChanger(c, x, y, s, flip, kind, t, o = {}) {
    c.save(); c.translate(x, y); c.scale(s * flip, s); c.rotate(o.tilt || 0);
    const acc = kind === 'dial' ? WINE : BLUE, vcol = kind === 'dial' ? LUP[0] : PAT[0], pump = o.pump || 0;
    // grip and frame
    poly(c, [[-90, 10], [-40, 10], [-30, 120], [-70, 130], [-100, 40]], fade(c, -100, 0, -30, 130, '#3a3e48', '#16181e', '#000000'), rgba(white, 0.25), 1.5);
    poly(c, [[-120, -40], [150, -40], [170, -20], [170, 16], [-110, 16]], fade(c, 0, -40, 0, 16, '#4a4e5a', '#1a1c22', '#050506'), rgba(white, 0.3), 1.5);
    poly(c, [[-110, -10], [160 - pump * 30, -10], [160 - pump * 30, 4], [-110, 4]], fade(c, 0, -10, 0, 4, light(acc, 0.4), acc, deep(acc, 0.5)));
    // the barrel's muzzle
    poly(c, [[170, -32], [210, -32], [214, 8], [170, 8]], fade(c, 170, -32, 170, 8, white, SILVER, silverD), rgba(white, 0.5), 1);
    disc(c, 212, -12, 10, '#0a0a0e');
    // trigger guard and trigger
    c.beginPath(); c.arc(-20, 30, 26, 0, PI); c.strokeStyle = '#2a2c34'; c.lineWidth = 7; c.stroke();
    poly(c, [[-24, 14], [-14, 14], [-18, 44 - pump * 10], [-26, 40 - pump * 10]], SILVER);
    // the dock on top and the machine in it
    poly(c, [[-60, -40], [80, -40], [70, -62], [-50, -62]], fade(c, 0, -62, 0, -40, '#5a5e6a', '#2a2c34', '#0a0a0e'));
    c.save(); c.translate(10, -86 + (o.dock != null ? (1 - o.dock) * -160 : 0)); c.globalAlpha *= o.dock != null ? min(1, o.dock * 2) : 1;
    if (kind === 'dial') {
      poly(c, [[-70, 12], [60, 6], [90, 18], [60, 30], [-70, 26]], fade(c, 0, 6, 0, 30, light(vcol, 0.4), vcol, deep(vcol, 0.5)), rgba(white, 0.4), 1.2);
      poly(c, [[-40, 12], [-70, -10], [-50, -10], [-10, 12]], fade(c, -70, -10, -10, 12, light(vcol, 0.3), vcol, deep(vcol, 0.5)));
      c.beginPath(); c.ellipse(-6, 2, 34, 12, 0, 0, tau); c.fillStyle = fade(c, 0, -10, 0, 14, white, SILVER, silverD); c.fill(); c.strokeStyle = rgba(white, 0.6); c.lineWidth = 1; c.stroke();
      for (let i = 0; i < 12; i++) { const an = i / 12 * tau + (o.spin || 0); line(c, [[-6 + cos(an) * 22, 2 + sin(an) * 7.5], [-6 + cos(an) * 32, 2 + sin(an) * 11]], rgba('#1a1e26', 0.8), 2); }
      c.beginPath(); c.ellipse(-6, 2, 10, 4, 0, 0, tau); c.fillStyle = '#2a2e36'; c.fill();
      line(c, [[-6, 2], [-6 + cos(o.spin || 0) * 10, 2 + sin(o.spin || 0) * 4]], gold, 2);
    } else {
      poly(c, [[-80, 26], [-74, 0], [-40, -8], [50, -8], [80, 4], [86, 26]], fade(c, 0, -8, 0, 26, light(vcol, 0.4), vcol, deep(vcol, 0.5)), rgba(white, 0.4), 1.2);
      poly(c, [[-36, -8], [-26, -26], [30, -26], [44, -8]], fade(c, 0, -26, 0, -8, '#ffffff', '#e8ecf2', '#8a909c'));
      poly(c, [[-28, -10], [-20, -22], [24, -22], [34, -10]], fade(c, 0, -22, 0, -10, '#a8d0ff', '#2a4a7a', '#0a1428'));
      for (const [k, lc] of [[-1, '#ff4a4a'], [1, '#4a8aff']]) { poly(c, [[k * 2, -27], [k * 16, -27], [k * 15, -33], [k * 3, -33]], lc); bloom(c, k * 9, -30, 14, lc, 0.3); }
      for (const wx of [-50, 56]) { disc(c, wx, 26, 12, '#0a0a0e'); disc(c, wx, 26, 5, steel); }
    }
    c.restore();
    c.restore();
  }

  // ================================= ACT 2: VS (42 s score) =================================
  // Set pieces, not a chase. Split down the seam, two VS Changers: a Dial Fighter docks on one and its dial spins, a
  // Trigger Machine docks on the other and its pump racks; the six change as rings of light climb them, capes and caps
  // on. In a tunnel lit half burgundy, half blue, the three Dial Fighters come out of the far end as the three Trigger
  // Machines pull away into it: they cross like a stand-off, not a pursuit, the camera turning over as they pass. In
  // the gallery the thieves slip through a grid of beams while searchlights sweep the floor. On a rooftop in the rain
  // the two teams aim at each other across the seam, a calling card signed with a mark from neither side stuck in the
  // parapet, until the Gangler climbs up behind them and both turn on it. Beaten in the street, it kneels; on a far
  // rooftop a figure raises a hand and the Gangler grows into a giant against the moon while capes snap and cards blow
  // past. Then the safe itself, giant: the red Dial Fighter circles the rim and lands on the knob, the dial turns, and
  // the second digit clicks; through a small round port the four gold pieces glint inside. The camera pulls back to the
  // safe on the giant's chest over the split city, and the seam's two wings close over the screen.
  const ACT2 = [0, 6.5, 12.5, 18.5, 24.5, 30.5, 36.5, 42];
  const BEAMS = Array.from({ length: 16 }, (_, i) => ({ z: 900 + i * 150, y: 40 + 220 * noise(i + 500), a: (noise(i + 501) - 0.5) * 0.9 }));
  function tChangers(b, c, t, S, u) {
    const { X, Y, f } = S;
    const half = (side) => (bb, cc) => {
      const col = side < 0 ? WINE : BLUE, dk = side < 0 ? wineD : blueD;
      full(bb, X, Y, deep(dk, 0.3));
      bb.save(); bb.globalAlpha *= 0.8; streaks(bb, X, Y, t, side * 260, 0.5, 60, side < 0 ? 510 : 540, light(col, 0.4)); bb.restore();
      bloom(bb, side * X * 0.5, -Y * 0.1, 320, col, 0.5);
      const cx = side * X * 0.5, s = min(X, Y * 1.6) / 600 * 1.1;
      if (u < 3.6) {
        const dock = rise(u, 0.3, 1.4), spin = side < 0 ? ramp(u, 1.3, 2.2) * 6 : 0, pump = side > 0 ? gate(u, 1.6, 1.8, 2.1, 2.4) : 0;
        vsChanger(bb, cx - side * 30, Y * 0.05, s * 1.5, -side, side < 0 ? 'dial' : 'trigger', t, { dock, spin, pump, tilt: -0.08 });
        const ring2 = phase(u, 2.3, 3.4);
        if (ring2 > 0 && ring2 < 1) add(cc, () => { ring(cc, cx, Y * 0.05, 60 + 900 * ring2, rgba(light(col, 0.5), 0.6 * (1 - ring2)), 6); });
      } else {
        // the three in each half change: a ring of light climbs each from the feet, suit on behind it
        const P = aim([0, 130, -470], [0, 105, 0], 0, { f });
        const items = [];
        for (let j = 0; j < 3; j++) {
          const pl = { x: (j - 1) * min(170, X * 0.26), y: 0, z: abs(j - 1) * 60, yaw: (j - 1) * -0.2, scale: 1 };
          const climb = rise(u, 3.9 + j * 0.25, 5.0 + j * 0.25), pose = track([[3.6, 'stand'], [4.2, 'henshin', 0.8], [5.6, j === 1 ? 'point' : 'ready']], u);
          const fig = side < 0 ? THIEF[j] : COP[j], civ = side < 0 ? CIVT : CIVC;
          items.push({ d: depthOf(P, pl), draw: () => {
            const feet = P.proj([pl.x, 0, pl.z]), head = P.proj([pl.x, 200, pl.z]);
            if (!feet || !head) return;
            const yC = lerp(feet[1], head[1], climb);
            bb.save(); bb.beginPath(); bb.rect(-X * 2, -Y * 2, X * 4, yC + Y * 2); bb.clip(); civ.draw(bb, P, pl, idle(pose, t, j, 0.5), t); bb.restore();
            bb.save(); bb.beginPath(); bb.rect(-X * 2, yC, X * 4, Y * 4); bb.clip();
            if (side < 0) thiefDraw(bb, P, fig, pl, idle(pose, t, j, 0.5), t, LUP[j], 0.6); else fig.draw(bb, P, pl, idle(pose, t, j, 0.5), t);
            bb.restore();
            if (climb > 0 && climb < 1) add(cc, () => { cc.save(); cc.translate(side * X * 0.5 + (feet[0] + head[0]) / 2, yC); cc.scale(1, 0.25); ring(cc, 0, 0, (head[1] - feet[1]) * -0.35, rgba(light(side < 0 ? LUP[j] : PAT[j], 0.5), 0.9), 5); cc.restore(); });
          } });
        }
        bb.save(); bb.translate(side * X * 0.5, 0); paint(items); bb.restore();
      }
    };
    split(b, c, X, Y, 0, 0.06, half(-1), half(1), { t });
  }
  function tTunnel(b, c, t, S, u) {
    const { X, Y } = S;
    const roll = PI * rise(u, 2.2, 4.4), vp = [60 * sin(u * 0.5), -Y * 0.08 + 30 * sin(u * 0.4)];
    full(b, X, Y, '#05040a');
    b.save(); b.rotate(roll);
    // the tunnel: half its rings burgundy, half blue, with silver between
    tunnel(b, X, Y, t, ramp(u, 0, 1) * 1.6, vp, [WINE, wineH, BLUE, blueH], 0.95, 1, '#d8c8ff');
    // vehicles: q is depth 0 (at the far end) to 1 (at the camera); they cross at u = 3.0
    const at = (q, lane) => { const s = 0.04 + q * q * 2.2; return [lerp(vp[0], lane * X * 0.55, q * q), lerp(vp[1], Y * 0.28, q * q), s]; };
    for (let j = 0; j < 3; j++) {
      const qd = clamp((u - 0.6 - j * 0.35) / 4.6, 0, 1), qt = 1 - clamp((u - 0.2 - j * 0.35) / 4.6, 0, 1);
      const D = at(qd, -1 + (j - 1) * 0.25), T = at(qt, 1 + (j - 1) * 0.25);
      if (qd > 0 && qd < 1) { dialFighter(b, D[0], D[1] + (j - 1) * 30 * D[2], D[2], LUP[j], t, { spin: t * 3 + j }); add(b, () => glow(b, D[0], D[1], 120 * D[2], LUP[j], 0.4)); }
      if (qt > 0 && qt < 1) { triggerMachine(b, T[0], T[1] + (j - 1) * 30 * T[2], T[2], PAT[j], t, { back: true }); }
    }
    b.restore();
    motes(c, X, Y, t, 90, SILVER, 0.2, 520, 0.6, 0.8);
  }
  function tLasers(b, c, t, S, u) {
    const { X, Y, f } = S;
    const P = aim([lerp(-160, 120, rise(u, 0, 6)), 170, lerp(500, 1100, rise(u, 0, 6))], [0, 140, 2400], 0.04 * sin(u * 0.6), { f });
    SUN = unit([0.2, 0.8, -0.5]);
    b.save(); b.rotate(P.roll);
    gallery(b, c, P, X, Y, t, { light: 0.7, wall: '#2a1428', items: items => {
      // the beam grid
      for (const [i, bm] of BEAMS.entries()) items.push({ d: depthKey(P, [0, bm.y, bm.z]), draw: () => {
        const a0 = [-HALL.w, bm.y + bm.a * 200, bm.z], a1 = [HALL.w, bm.y - bm.a * 200, bm.z];
        add(b, () => { seg(b, P, a0, a1, rgba('#ff3a5a', 0.25), 7); seg(b, P, a0, a1, rgba('#ffb0c0', 0.8), 1.6); });
      } });
      // the three thieves slipping through: leaping, rolling under, landing
      for (let j = 0; j < 3; j++) {
        const v = phase(u, 0.4 + j * 0.5, 5.4 + j * 0.3), z = lerp(1000, 2900, v), x = (j - 1) * 170 + 60 * sin(v * 6 + j);
        const pose = track([[0, 'ready'], [1.2, 'leap', 0.4], [2.4, 'kneel', 0.5], [3.4, 'leap', 0.3], [4.4, 'ready']], u - j * 0.3);
        const pl = { x, y: max(0, 60 * sin(v * PI * 4 + j)), z, yaw: PI + 0.2 * (j - 1), scale: 1 };
        items.push({ d: depthOf(P, pl), draw: () => thiefDraw(b, P, THIEF[j], pl, pose, t, LUP[j], 1.2) });
      }
    } });
    // the officers' searchlights sweeping the floor
    for (let i = 0; i < 3; i++) { const z = 1400 + i * 600, x = 320 * sin(t * 0.9 + i * 2), q = P.proj([x, 1, z]); if (q) pool(b, q[0], q[1], P.f * 160 / q[2], P.f * 60 / q[2], '#cfe0ff', 0.55); }
    b.restore();
    cardStorm(c, X, Y, t, 22, 0.7 * gate(u, 0.5, 1.5, 5, 6), 560, 1.4);
  }
  // The rooftop in the rain: a slab, a parapet, a water tank, and the two teams across the seam.
  const ROOFF = (() => {
    const f = [];
    boxFaces([-900, 900, -40, 0, -300, 900], '#2a2e3a', { top: '#3a3e4a' }, f);
    for (const s of [-1, 1]) boxFaces([s * 900 - 30, s * 900 + 30, 0, 70, -300, 900], '#3a3e4a', { top: '#5a5e6a' }, f);
    boxFaces([-900, 900, 0, 70, 870, 930], '#3a3e4a', { top: '#5a5e6a' }, f);
    boxFaces([-700, -560, 0, 300, 600, 740], '#4a3a34', { top: '#6a5a50' }, f);
    return f;
  })();
  function tRoof(b, c, t, S, u) {
    const { X, Y, f } = S, an = -0.2 + 0.25 * rise(u, 0, 6);
    const P = aim([sin(an) * 780, 250, -cos(an) * 780 + 260], [0, 170, 450], 0, { f });
    SUN = unit([0.2, 0.8, -0.4]);
    const turn = rise(u, 3.6, 4.4);
    split(b, c, X, Y, (P.proj([0, 0, 350]) || [0])[0], 0.04, bb => {
      sky(bb, X, Y, P, SKIES.rain, {});
      const it = []; cityItems(bb, P, X, Y, t, it, { pal: NIGHT, lit: 0.8, lamp: '#ff9ab0' }, -1, 0, 7000); paint(it);
    }, bb => {
      sky(bb, X, Y, P, skyMix('rain', 'day', 0.25), {});
      const it = []; cityItems(bb, P, X, Y, t, it, { pal: ['#0a1428', '#2a3a5a', '#7a9ac8'], lit: 0.8, lamp: '#a8d0ff' }, 1, 0, 7000); paint(it);
    }, { t, a: 1 - turn * 0.7 });
    const items = [];
    for (let i = 0; i < ROOFF.length; i += 6) faceItem(items, b, P, ROOFF.slice(i, i + 6), {});
    // puddles catching both sides' light
    for (let i = 0; i < 8; i++) { const p = P.proj([-600 + i * 170, 1, 100 + 300 * noise(i + 600)]); if (p) pool(b, p[0], p[1], P.f * 90 / p[2], P.f * 20 / p[2], i < 4 ? wineH : blueH, 0.35); }
    // the Gangler climbing up behind the far parapet
    const climb = rise(u, 2.8, 4.4), gp = { x: 0, y: lerp(-520, 0, climb), z: 1120, yaw: 0, scale: 2.4 };
    if (climb > 0) items.push({ d: depthOf(P, gp), draw: () => GANG.draw(b, P, gp, climb < 1 ? 'leap' : track([[4.4, 'roar']], u), t) });
    for (let j = 0; j < 3; j++) {
      const tl = { x: -230 - j * 170, y: 0, z: 300 + j * 70 }, cp = { x: 230 + j * 170, y: 0, z: 300 + j * 70 };
      tl.yaw = lerp(-PI / 2, 0.3, turn) + 0; cp.yaw = lerp(PI / 2, -0.3, turn);
      tl.yaw = lerp(rig.face([tl.x, 0, tl.z], [cp.x, 0, cp.z]), rig.face([tl.x, 0, tl.z], [0, 0, 1120]), turn);
      cp.yaw = lerp(rig.face([cp.x, 0, cp.z], [tl.x, 0, tl.z]), rig.face([cp.x, 0, cp.z], [0, 0, 1120]), turn);
      tl.scale = cp.scale = 1.15;
      const pose = idle(blend(poses.point, poses.ready, turn * 0.5), t, j, 0.4);
      items.push({ d: depthOf(P, tl), draw: () => thiefDraw(b, P, THIEF[j], tl, pose, t, LUP[j], 0.8) });
      items.push({ d: depthOf(P, cp), draw: () => COP[j].draw(b, P, cp, pose, t) });
    }
    // the card from neither side, stuck in the near parapet
    items.push({ d: depthKey(P, [-880, 60, -200]) - 5, draw: () => { const p = P.proj([-860, 80, -220]); if (p) { const s = P.f / p[2]; callingCard(b, p[0], p[1], 60 * s, -0.5, 0.15, 1, { neutral: true, t }); } } });
    paint(items);
    rain(c, X, Y, t, 420, 0.8, 600, 0.22);
  }
  function tGiant(b, c, t, S, u) {
    const { X, Y, f } = S;
    const grow = rise(u, 2.2, 5.2), P = aim([0, 90, -900], [0, lerp(260, 900, grow), 1200], 0, { f });
    SUN = unit([0.3, 0.5, 0.6]);
    sky(b, X, Y, P, SKIES.night, { stars: 1, t, moon: [0.02, lerp(0.25, 0.42, grow)], moonR: 90 });
    ground(b, P, ['#06040a', '#1a1018', '#3a2028']);
    face(b, P, [[-260, 0.5, -400], [260, 0.5, -400], [260, 0.5, 9000], [-260, 0.5, 9000]], q => vfade(b, q, '#0e0a10', '#2a1e26', '#4a3038'));
    const items = [];
    cityItems(b, P, X, Y, t, items, { pal: NIGHT, lit: 0.85, lamp: '#ffc890' });
    // the far rooftop and the figure on it, raising a hand
    const roof = [1150, 900, 2100];
    items.push({ d: depthKey(P, roof), draw: () => {
      const pl = { x: roof[0], y: roof[1], z: roof[2], yaw: rig.face(roof, [0, 0, 1200]), scale: 1.3 };
      drawFaces(b, P, boxFaces([roof[0] - 200, roof[0] + 200, 0, roof[1], roof[2] - 200, roof[2] + 200], '#1a1018', {}), { fog: ['#2a0c22', 1500, 5000] });
      THIEF[0].draw(b, P, pl, track([[0, 'stand'], [1.4, 'point', 3]], u), t, { look: { suit: '#0a0608', trim: '#0a0608', dark: '#050304', accent: '#0a0608', visor: '#0a0608', decorate: null } });
    } });
    // the Gangler: down on one knee, then up and growing over the street
    const gp = { x: 0, y: 0, z: 1200, yaw: 0, scale: lerp(1.6, 7.5, grow) };
    gangState.lit = 0.35; gangState.spin = 0;
    items.push({ d: depthOf(P, gp), draw: () => { const o = GANG.draw(b, P, gp, track([[0, 'kneel', 1.6], [2.6, 'stand'], [5.0, 'roar']], u), t); if (o && o.joints.chest && grow > 0) add(b, () => glow(b, o.joints.chest[0], o.joints.chest[1], 260 * grow, '#9a5aff', 0.3 * grow)); } });
    paint(items);
    haze(b, X, P, '#4a1a3a', 0.5, 90);
    // the thieves' capes in the foreground, backs to us, and the cards blowing past
    const P2 = aim([0, 120, -420], [0, 160, 600], 0, { f });
    for (let j = 0; j < 3; j++) { const pl = { x: (j - 1) * 520 + (j === 1 ? 0 : 0), y: 0, z: 120 + (j === 1 ? 260 : 0), yaw: PI + (j - 1) * 0.25, scale: 1.0 }; if (j === 1) continue; const pose = idle('ready', t, j, 0.4); thiefDraw(c, P2, THIEF[j], pl, pose, t, LUP[j], 1.0); }
    cardStorm(c, X, Y, t, 34, 0.85, 620, 1.8);
  }
  function tSafe(b, c, t, S, u, pieces, place) {
    const { X, Y, f } = S, an = -0.6 + 0.9 * rise(u, 0, 6);
    const P = aim([sin(an) * 1700, 150 + 80 * sin(u * 0.4), -cos(an) * 1700], [-120, -80, 0], 0, { f });
    SUN = unit([0.5, 0.7, -0.6]);
    full(b, X, Y, '#05040a');
    // the vault behind: rings of bolts in depth
    for (let r = 0; r < 4; r++) { const pts = []; for (let i = 0; i < 48; i++) { const a = i / 48 * tau; pts.push([cos(a) * (1300 + r * 260), sin(a) * (1300 + r * 260), 900 + r * 300]); } const q = projAll(P, pts, 3); if (q) { line(b, [...q, q[0]], rgba('#5a6070', 0.5 - r * 0.1), 3); b.beginPath(); for (let i = 0; i < q.length; i += 2) { b.moveTo(q[i][0] + 4, q[i][1]); b.arc(q[i][0], q[i][1], 4, 0, tau); } b.fillStyle = rgba('#8a909c', 0.5 - r * 0.1); b.fill(); } }
    shafts(b, 0, -Y * 1.1, { angle: PI / 2, spread: 1.4, length: Y * 2.4, n: 7, width: 300, col: '#ffe0a0', a: 0.25, t, seed: 33, motes: 50 });
    const ang = dialSpin(t, ACT2[5] + 0.8, ACT2[5] + 4.0, 2.6);
    const d = safeDial(b, P, DIAL, 600, ang, { lit: [1, rise(u, 4.0, 4.6), 0] });
    // the round port beside the dial: the four gold pieces glinting inside
    const port = P.proj([-1000, -700, -20]);
    if (port) {
      const r = P.f * 150 / port[2];
      disc(b, port[0], port[1], r * 1.2, fade(b, port[0] - r, port[1] - r, port[0] + r, port[1] + r, '#ffffff', '#8a909c', '#2a2e36'));
      disc(b, port[0], port[1], r, fade(b, port[0], port[1] - r, port[0], port[1] + r, '#3a2a10', '#1a1208', '#0a0804'));
      bloom(b, port[0], port[1], r * 1.2, gold, 0.5 * breathe(t, 3, 0.3));
      pieces.forEach((pc, i) => place(pc, port[0] + (i % 2 ? 1 : -1) * r * 0.35, port[1] + (i < 2 ? r * 0.25 : -r * 0.3), r / 40, 0.2 * sin(t + i), 1));
      add(c, () => { c.beginPath(); c.arc(port[0], port[1], r, 0, tau); c.fillStyle = rgba('#c8e8ff', 0.08); c.fill(); c.beginPath(); c.ellipse(port[0] - r * 0.3, port[1] - r * 0.4, r * 0.4, r * 0.12, -0.5, 0, tau); c.fillStyle = rgba(white, 0.25); c.fill(); });
    } else pieces.forEach(pc => place(pc, 0, 0, 0.01, 0, 0));
    // the red Dial Fighter circling the rim, then landing on the knob
    if (d) {
      const v = phase(u, 0.3, 3.6), circle = (1 - ease(v)) * 1.0, a = u * 1.6;
      const pos = mix([d.centre[0] + cos(a) * d.rs * 1.5 * circle, d.centre[1] + sin(a) * d.rs * 0.6 * circle - d.rs * 0.05], d.centre, 1 - circle);
      dialFighter(c, pos[0], pos[1] - d.rs * 0.1 * (1 - v), lerp(1.6, 0.9, v) * d.rs / 300, LUP[0], t, { bank: 0.4 * sin(a) * circle, spin: -ang * 3 });
      const k = phase(u, 4.0, 4.8);
      if (k > 0 && k < 1) add(c, () => ring(c, d.centre[0], d.centre[1], d.rs * (1.2 + 0.4 * k), rgba(goldH, 0.6 * (1 - k)), 3));
    }
    motes(c, X, Y, t, 60, '#ffe0a0', 0.2, 660, -0.2, 0.8);
  }
  function tPull(b, c, t, S, u) {
    const { X, Y, f } = S, back = rise(u, 0, 4.5);
    const P = aim([0, lerp(1500, 700, back), lerp(1800, -2600, back)], [0, lerp(1600, 1100, back), 2600], 0, { f });
    const centre = P.proj([0, 0, 6000]), sx = centre ? centre[0] : 0;
    const gp = { x: 0, y: 0, z: 2600, yaw: 0, scale: 9 };
    const giant = items => items.push({ d: depthOf(P, gp), draw: () => GANG.draw(b, P, gp, idle('roar', t, 3, 0.6), t) });
    gangState.lit = 0.6; gangState.spin = 2.6;
    split(b, c, X, Y, sx, 0, bb => {
      SUN = unit([0.3, 0.5, -0.7]); sky(bb, X, Y, P, SKIES.night, { stars: 1, t, moon: [-0.4, 0.4] }); ground(bb, P, ['#06040a', '#1a1018', '#3a2028']);
      const it = []; cityItems(bb, P, X, Y, t, it, { pal: NIGHT, lit: 0.9, lamp: '#ffc890' }, -1, sx); giant(it); paint(it); haze(bb, X, P, '#4a1a3a', 0.5, 80);
    }, bb => {
      SUN = unit([-0.4, 0.8, -0.5]); sky(bb, X, Y, P, SKIES.day, { sun: [0.5, 0.45], sunR: 140, clouds: 0.7, t }); ground(bb, P, ['#4a5a7a', '#7a8aa8', '#a8b8d0']);
      const it = []; cityItems(bb, P, X, Y, t, it, { pal: ['#2a3a58', '#7a92b8', '#d0e0f4'], lit: 0 }, 1, sx); giant(it); paint(it); haze(bb, X, P, '#d8e8ff', 0.4, 80);
    }, { t });
  }

  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y, place, shoot } = sc, parts = partPieces(sc);
    for (const p of pieces) p.style.visibility = 'hidden';
    const wide = X > 700, S = { X, Y, f: wide ? 660 : 720, wide };
    const job = shoot(duration, safe('Act 2', (b, c, ts) => {
      const s = ts * 42000 / duration;
      let k = 0;
      while (k < ACT2.length - 2 && s >= ACT2[k + 1]) k++;
      const u = s - ACT2[k];
      if (k !== 5) parts.forEach(pc => place(pc, 0, 0, 0.01, 0, 0));
      [tChangers, tTunnel, tLasers, tRoof, tGiant, tSafe, tPull][k](b, c, s, S, u, parts, place);
      dips(c, X, Y, s, [ACT2[1], ACT2[2], ACT2[3], ACT2[4], ACT2[5]]);
      seamWipe(c, X, Y, gate(s, ACT2[6] - 0.5, ACT2[6] - 0.05, ACT2[6] + 0.05, ACT2[6] + 0.55), s);
      seamWipe(c, X, Y, 1 - rise(s, 0, 0.6) + rise(s, 41.3, 42), s);
    }));
    return job.stop;
  }

  // ================================= ACT 3: The Last Digit (44 s) =================================
  // In the split avenue Good Striker bounces back and forth over the seam, looking one way and the other, and picks a
  // side. Over the night half the three Dial Fighters fly in to it and Lupin Kaiser stands up out of the light. The
  // wide shot: Lupin Kaiser on the night side, Pat Kaiser on the day side, the robot on the seam between them and the
  // giant Gangler behind, its safe glowing; the seam fades and the two skies run together into one dusk. Close on the
  // safe: the last digit clicks, the door swings open and gold light pours out, and the four pieces rise from inside
  // like stolen jewels. They fly to the robot's chest: a thief's card seals the left plate, a police badge the right,
  // the wedges lock above them, and the Gangler comes apart into violet dust. Roll call in the avenue: six across the
  // line where the seam was, three caped, three capped, and for a moment a seventh top hat on the line, gone before it's
  // clear. Last, the city at dawn, the key over it on its split emblem with its marks lit, and on to the hangar.
  const ACT3 = [0, 6, 12, 18.5, 22, 26, 33, 40, 44];
  const RH = 2100, ROBZ = 2400, LKP = { x: -1750, y: 0, z: 2300, scale: 10.5 }, PKP = { x: 1750, y: 0, z: 2300, scale: 10.5 }, GGP = { x: 950, y: 0, z: 5400, scale: 13 };
  LKP.yaw = rig.face([LKP.x, 0, LKP.z], [0, 0, -2000]); PKP.yaw = rig.face([PKP.x, 0, PKP.z], [0, 0, -2000]);
  const LOCKS = [23.3, 23.7, 24.2, 24.5];
  function dusk(c, X, Y, P, t, u, o = {}) {
    sky(c, X, Y, P, skyMix('dusk', 'dawn', u), { stars: 0.5 * (1 - u), t, sun: [0.15, 0.03 + 0.06 * u], sunR: 120, sunC: '#ffd0a0', sunA: 0.4 + 0.6 * u, rays: u, clouds: 0.6, cloudTop: '#ffc8a8', cloudBot: '#6a3a5a' });
    ground(c, P, ['#120c14', '#3a2a34', '#7a5a5a']);
  }
  const DUSK = ['#120a14', '#5a3a4a', '#ffb08a'];
  function avenue(c, P) {
    face(c, P, [[-420, 0.5, -2000], [420, 0.5, -2000], [420, 0.5, 12000], [-420, 0.5, 12000]], q => vfade(c, q, '#14101a', '#3a3040', '#6a5058'));
  }
  function gsScene(b, c, t, S) {
    const { X, Y, f } = S, u = t - ACT3[0];
    const P = aim([0, 160, -700], [0, 160, 1200], 0, { f });
    split(b, c, X, Y, 0, 0, bb => {
      SUN = unit([0.3, 0.5, -0.7]); sky(bb, X, Y, P, SKIES.night, { stars: 1, t, moon: [-0.5, 0.3] }); ground(bb, P, ['#06040a', '#1a1018', '#3a2028']); avenue(bb, P);
      const it = []; cityItems(bb, P, X, Y, t, it, { pal: NIGHT, lit: 0.9, lamp: '#ffc890' }, -1, 0); streetLamps(bb, P, t, it, '#ffb070', 0.5);
      for (let j = 0; j < 3; j++) { const pl = { x: -300 - j * 110, y: 0, z: 900 + j * 80, scale: 1 }; pl.yaw = rig.face([pl.x, 0, pl.z], [0, 0, 0]); const pose = idle(u > 4.6 && j === 0 ? 'victory' : 'ready', t, j, 0.5); it.push({ d: depthOf(P, pl), draw: () => thiefDraw(bb, P, THIEF[j], pl, pose, t, LUP[j], 0.7) }); }
      paint(it);
    }, bb => {
      SUN = unit([-0.4, 0.8, -0.5]); sky(bb, X, Y, P, SKIES.day, { sun: [0.5, 0.4], sunR: 140, clouds: 0.7, t }); ground(bb, P, ['#4a5a7a', '#7a8aa8', '#a8b8d0']); avenue(bb, P);
      const it = []; cityItems(bb, P, X, Y, t, it, { pal: ['#2a3a58', '#7a92b8', '#d0e0f4'], lit: 0 }, 1, 0);
      for (let j = 0; j < 3; j++) { const pl = { x: 300 + j * 110, y: 0, z: 900 + j * 80, scale: 1 }; pl.yaw = rig.face([pl.x, 0, pl.z], [0, 0, 0]); it.push({ d: depthOf(P, pl), draw: () => COP[j].draw(bb, P, pl, idle('ready', t, j + 3, 0.5), t) }); }
      paint(it);
    }, { t });
    // Good Striker hops over the seam, looking each way, and settles on the night side
    const hop = u < 4.6 ? sin(u * 2.6) * X * 0.32 * (1 - rise(u, 3.6, 4.6)) - X * 0.28 * rise(u, 3.6, 4.6) : -X * 0.28;
    const bounce = abs(sin(u * 5.2)) * 60 * (1 - rise(u, 4.0, 4.8));
    const look = u < 4.6 ? -sin(u * 2.6 + 0.6) : -1, gy = Y * 0.38 - bounce;
    pool(c, hop, Y * 0.5, 120, 22, '#000000', 0);
    c.save(); c.globalAlpha *= 0.45; c.beginPath(); c.ellipse(hop, Y * 0.52, 90, 14, 0, 0, tau); c.fillStyle = '#000000'; c.fill(); c.restore();
    goodStriker(c, hop, gy, min(X, Y) / 520 * 1.4, t, { look, smile: rise(u, 4.6, 5.2), tilt: 0.15 * cos(u * 2.6) * (1 - rise(u, 3.6, 4.6)), blink: frac(u * 0.6) > 0.94 });
    if (u > 4.6) { const k = phase(u, 4.6, 5.6); add(c, () => ring(c, hop, gy, 80 + 260 * k, rgba(wineH, 0.6 * (1 - k)), 4)); }
  }
  function formScene(b, c, t, S) {
    const { X, Y, f } = S, u = t - ACT3[1], an = -0.5 + 0.5 * rise(u, 0, 6);
    const P = aim([sin(an) * 260, 160, 2300 - 2700], [0, 1100, 2300], 0, { f });
    SUN = unit([0.4, 0.6, -0.6]);
    sky(b, X, Y, P, SKIES.night, { stars: 1, t, moon: [an + 0.5, 0.35], moonR: 40 });
    ground(b, P, ['#06040a', '#1a1018', '#3a2028']); avenue(b, P);
    const items = [];
    cityItems(b, P, X, Y, t, items, { pal: NIGHT, lit: 0.9, lamp: '#ffc890' });
    const pl = { x: 0, y: 0, z: 2300, yaw: rig.face([0, 0, 2300], P.pos), scale: 10.5 }, stand = rise(u, 2.8, 4.2);
    let J = null;
    items.push({ d: depthOf(P, pl), draw: () => {
      if (stand <= 0) return;
      b.save(); b.globalAlpha *= stand;
      const o = LKAISER.draw(b, P, pl, idle(track([[2.8, 'kneel'], [4.2, 'stand', 0.3], [5.4, 'ready']], u), t, 1, 0.4), t);
      b.restore();
      J = o && o.joints;
    } });
    paint(items);
    haze(b, X, P, '#4a1a3a', 0.45, 80);
    // the three Dial Fighters and Good Striker flying in to the light where the robot stands up
    const core = P.proj([0, 1250, 2300]);
    if (core) {
      const build = swell(u, 1.0, 3.0, 3.8, 5.0);
      bloom(c, core[0], core[1], 260 * build + 40, '#ffe0d0', 0.8 * build);
      for (let j = 0; j < 4; j++) {
        const v = phase(u, 0.2 + j * 0.25, 3.0 + j * 0.15), from = [j === 3 ? 0 : (j - 1) * X * 1.4, j === 3 ? Y * 1.3 : -Y * 1.2 + j * 80], ctl = [from[0] * 0.3, -Y * 0.6];
        if (v <= 0 || v >= 1) continue;
        const p = curve(from, ctl, core, ease(v)), s = lerp(1.1, 0.25, ease(v));
        const tl = []; for (let q = 0; q < 10; q++) tl.push(curve(from, ctl, core, ease(max(0, v - q * 0.025))));
        add(c, () => ribbon(c, tl.reverse(), 14 * s, j === 3 ? SILVER : LUP[j], 0.6));
        if (j === 3) goodStriker(c, p[0], p[1], s * 0.9, t, { look: 0 }); else dialFighter(c, p[0], p[1], s, LUP[j], t, { bank: 0.3 * sin(u * 2 + j) });
      }
      if (J && J.chest && stand > 0.6) bloom(c, J.chest[0], J.chest[1], 60, '#ffd060', 0.5 * stand);
    }
    motes(c, X, Y, t, 60, '#ffc8d0', 0.2, 700, -0.25, 0.8);
  }
  // The robot (the log's own, the SVG frame) placed through P at the world point [0, 0, ROBZ].
  function robotAt(P, roll) {
    const feet = P.proj([0, 0, ROBZ]);
    if (!feet) return null;
    const zr = (RH / 540) * P.f / feet[2], rp = rot([feet[0], feet[1] - 312 * zr], roll);
    return { x: rp[0], y: rp[1], zz: zr, roll };
  }
  function mirrorScene(b, c, t, S, P) {
    const { X, Y } = S, u = t - ACT3[2], close = rise(u, 4.0, 6.5);
    const world = (bb, night) => {
      SUN = night ? unit([0.3, 0.5, -0.7]) : unit([-0.4, 0.8, -0.5]);
      const nm = night ? 'night' : 'day', cols = skyMix(nm, 'dusk', close);
      sky(bb, X, Y, P, cols, { stars: night ? 1 - close : 0, t, sun: night ? null : [0.3, 0.3], sunR: 140, sunA: 1 - close, clouds: night ? 0 : 0.6 * (1 - close) });
      ground(bb, P, night ? ['#06040a', '#1a1018', '#3a2028'] : ['#3a4a6a', '#6a7a98', '#98a8c0']); avenue(bb, P);
      const it = [];
      cityItems(bb, P, X, Y, t, it, { pal: night ? NIGHT.map((x, i) => tint(x, DUSK[i], close)) : ['#2a3a58', '#7a92b8', '#d0e0f4'].map((x, i) => tint(x, DUSK[i], close)), lit: night ? 0.9 : 0.4 * close, lamp: '#ffc890' }, 0, 0);
      gangState.lit = 0.7 * breathe(t, 3, 0.3); gangState.spin = 2.6;
      it.push({ d: depthOf(P, GGP), draw: () => GANG.draw(bb, P, Object.assign({ yaw: 0 }, GGP), idle('roar', t, 5, 0.6), t) });
      it.push({ d: depthOf(P, LKP), draw: () => LKAISER.draw(bb, P, LKP, idle(track([[0, 'ready'], [3, 'point', 1]], u), t, 2, 0.4), t) });
      it.push({ d: depthOf(P, PKP), draw: () => PKAISER.draw(bb, P, PKP, idle(track([[0, 'ready'], [3.4, 'point', 1]], u), t, 3, 0.4), t) });
      paint(it);
      haze(bb, X, P, night ? tint('#4a1a3a', '#ff9a7a', close) : tint('#d8e8ff', '#ff9a7a', close), 0.45, 90);
    };
    const sx = (P.proj([0, 0, ROBZ]) || [0])[0];
    if (close < 1) split(b, c, X, Y, sx, 0, bb => world(bb, true), bb => world(bb, false), { t, a: 1 - close });
    else world(b, true);
    // as the seam closes the two halves' light runs together along it
    if (close > 0 && close < 1) add(c, () => glow(c, sx, 0, Y * 1.4 * sin(close * PI), '#ffc8b0', 0.35 * sin(close * PI)));
  }
  function wideDusk(b, P, X, Y, t, u, o = {}) {
    SUN = unit([0.2, 0.5, 0.8]);
    dusk(b, X, Y, P, t, u);
    avenue(b, P);
    const it = [];
    cityItems(b, P, X, Y, t, it, { pal: DUSK, lit: 0.7 * (1 - u), lamp: '#ffc890' });
    if (o.gang) { gangState.lit = o.gangLit ?? 0.6; it.push({ d: depthOf(P, GGP), draw: () => { b.save(); b.globalAlpha *= o.gang; const r = GANG.draw(b, P, Object.assign({ yaw: 0 }, GGP), idle(o.gangPose || 'roar', t, 5, 0.6), t); b.restore(); if (r) o.chest = r.joints.chest; } }); }
    it.push({ d: depthOf(P, LKP), draw: () => LKAISER.draw(b, P, LKP, idle(o.kPose || 'ready', t, 2, 0.4), t) });
    it.push({ d: depthOf(P, PKP), draw: () => PKAISER.draw(b, P, PKP, idle(o.kPose || 'ready', t, 3, 0.4), t) });
    if (o.items) o.items(it);
    paint(it);
    haze(b, X, P, tint('#ff9a7a', '#ffd8b0', u), 0.45, 90);
    return o;
  }
  // The safe close up: the last digit, the door swinging open on its left hinge, the light, the pieces rising.
  function openScene(b, c, t, S, pieces, place) {
    const { X, Y, f } = S, u = t - ACT3[3], an = 0.45 + 0.15 * rise(u, 0, 3.5);
    const P = aim([sin(an) * 2000, 150, -cos(an) * 2000], [-200, -60, 0], 0, { f });
    SUN = unit([0.5, 0.7, -0.6]);
    full(b, X, Y, '#08050a');
    // the Gangler's hide round the safe, mottled and dark
    b.save(); b.fillStyle = fade(b, -X, -Y, X, Y, '#1a2e28', '#0e1a16', '#050a08'); b.fillRect(-X * 1.6, -Y * 1.6, X * 3.2, Y * 3.2);
    for (let i = 0; i < 120; i++) disc(b, (noise(i + 800) - 0.5) * X * 3, (noise(i + 801) - 0.5) * Y * 3, 8 + 30 * noise(i + 802), rgba(i % 3 ? '#2a4a3e' : '#0a1410', 0.25)); b.restore();
    const R = 600, hinge = -R * 1.7, swing = -1.15 * ease(phase(u, 1.6, 3.2));
    const xf = p => { const dx = p[0] - hinge, dz = p[2]; return [hinge + dx * cos(swing) - dz * sin(swing), p[1], dx * sin(swing) + dz * cos(swing)]; };
    // inside the open safe: dark, then the gold glow and the pieces lifting out of it
    const hole = projAll(P, [[-R * 1.6, -R * 1.8, 2], [R * 1.6, -R * 1.8, 2], [R * 1.6, R * 1.5, 2], [-R * 1.6, R * 1.5, 2]], 4);
    const light2 = lightUp(u, 1.8, 3.0);
    if (hole) {
      poly(b, hole, fade(b, 0, hole[2][1], 0, hole[0][1], '#2a1a08', '#140a04', '#050302'));
      if (light2 > 0) { const m = mix(hole[0], hole[2], 0.5); bloom(b, m[0], m[1], 260, gold, 0.8 * light2); shafts(b, m[0], m[1], { angle: -PI / 2, spread: 2.2, length: 1200, n: 9, width: 260, col: '#ffe0a0', a: 0.4 * light2, t, seed: 77, motes: 80 }); }
    }
    const ang = dialSpin(t, ACT3[3] - 0.2, ACT3[3] + 1.1, 4.1);
    const d = safeDial(b, P, DIAL, R, ang, { lit: [1, 1, rise(u, 1.1, 1.6)], xf });
    if (d && u > 1.1) { const k = phase(u, 1.1, 1.9); if (k < 1) add(c, () => ring(c, d.centre[0], d.centre[1], d.rs * (1.2 + 0.4 * k), rgba(goldH, 0.6 * (1 - k)), 3)); }
    // the four pieces rise out of the light
    const rise4 = rise(u, 2.2, 3.5), m = hole ? mix(hole[0], hole[2], 0.5) : [0, 0];
    pieces.forEach((pc, i) => {
      const off = [(i % 2 ? 1 : -1) * (i < 2 ? 70 : 120), (i < 2 ? 0 : -60) - 160 * rise4];
      place(pc, m[0] + off[0], m[1] + off[1] + 6 * sin(t * 2 + i), 3.2 * rise4 + 0.01, 0.1 * sin(t * 1.3 + i), rise4);
      if (rise4 > 0) bloom(c, m[0] + off[0], m[1] + off[1], 40, gold, 0.5 * rise4);
    });
    motes(c, X, Y, t, 80, '#ffe0a0', 0.25 * light2, 820, -0.4, 0.9);
  }

  async function land({ robot }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc;
    const frame = vector(root.SentaiRobot.render(38), -200, -223, 400, 560), pieces = partPieces(sc);
    const key = vector(root.SentaiKeys.renderKey('lupat', 'after'), -120, -106, 240, 545);
    const wide = X > 700, f = wide ? 660 : 720, S = { X, Y, f, wide };
    const kzE = wide ? 0.62 : 0.6, keyAt = wide ? [-X * 0.62, -Y + 60 + 106 * kzE] : [-X + 110, -Y + 60 + 106 * kzE];

    await shoot(44000, safe('Act 3', (b, c, t) => {
      const fadeOut = rise(t, 40.6, 44), show = 1 - fadeOut;
      b.globalAlpha = c.globalAlpha = show;
      let P = null, rob = null, roll = 0, flying = null;
      if (t < ACT3[1]) gsScene(b, c, t, S);
      else if (t < ACT3[2]) formScene(b, c, t, S);
      else if (t < ACT3[3]) {
        const u = t - ACT3[2];
        P = aim([lerp(-400, 300, rise(u, 0, 6.5)), lerp(180, 260, rise(u, 0, 6.5)), -1900], [0, 1000, 2600], 0, { f });
        mirrorScene(b, c, t, S, P);
      } else if (t < ACT3[4]) openScene(b, c, t, S, pieces, place);
      else {
        let o = {};
        if (t < ACT3[5]) {
          const u = t - ACT3[4];
          P = aim([lerp(900, 400, rise(u, 0, 4)), 260, -1500], [0, 1100, 3000], 0, { f });
          o = wideDusk(b, P, X, Y, t, 0, { gang: 1 - rise(t, 24.8, 25.9), gangPose: track([[22, 'roar'], [24.6, 'kneel']], t), gangLit: 1 });
          // the Gangler coming apart into violet dust
          const gone = phase(t, 24.8, 26.0);
          if (gone > 0 && gone < 1) { const g = P.proj([0, 1000, GGP.z]); if (g) add(c, () => { for (let i = 0; i < 160; i++) { const an = noise(i + 840) * tau, d = 30 + 600 * gone * noise(i + 841); disc(c, g[0] + cos(an) * d, g[1] + sin(an) * d * 0.7 - gone * 200 * noise(i + 842), 2 + 4 * noise(i + 843), rgba(i % 3 ? '#b07aff' : '#ffd070', 0.7 * (1 - gone))); } }); }
          flying = o.chest || (P.proj([0, 1250, GGP.z]) || [0, 0]);
        } else if (t < ACT3[6]) {
          const u = t - ACT3[5];
          P = aim([lerp(-120, 120, rise(u, 0, 7)), 150, -700], [0, 240, 1500], 0, { f });
          wideDusk(b, P, X, Y, t, 0.1, { kPose: 'victory' });
          // the six stand in front of the robot, so they are drawn on the front plane
          const ri = []; rollCall(c, c, P, t, u, ri); paint(ri);
          // the line where the seam was, a faint silver thread down the avenue
          add(b, () => seg(b, P, [0, 1, -400], [0, 1, 9000], rgba(SILVER, 0.35), 2));
          const hat = swell(u, 5.2, 5.7, 6.0, 6.5), hp = P.proj([0, 235 + 10 * sin(u * 2), 330]);
          if (hat > 0 && hp) { add(c, () => glow(c, hp[0], hp[1] - 30, 90, SILVER, 0.35 * hat)); topHat(c, hp[0], hp[1], P.f / hp[2] * 1.2, '#5a5a64', '#c8c8d0', hat * 0.9); }
        } else {
          const u = t - ACT3[6];
          P = aim([0, lerp(600, 1400, rise(u, 0, 7)), lerp(-1400, -2600, rise(u, 0, 7))], [0, 900, 3000], 0, { f });
          wideDusk(b, P, X, Y, t, rise(u, 0, 5), { kPose: 'stand' });
        }
      }
      // the robot on the seam: from the mirrored shot on, then to the real robot at the end
      if (P && t >= ACT3[2]) {
        const r = robotAt(P, roll);
        if (r) {
          const fx = (m.e + 200 * m.a) / k - X, fy = (m.f + 223 * m.d) / k - Y, fz = m.a / k;
          const x = lerp(r.x, fx, fadeOut), y = lerp(r.y, fy, fadeOut), zz = lerp(r.zz, fz, fadeOut);
          place(frame, x, y, zz, 0, rise(t, ACT3[2], ACT3[2] + 1));
          rob = { off: q => [x + q[0] * zz, y + q[1] * zz], zz };
        } else place(frame, 0, 0, 0.01, 0, 0);
      } else place(frame, 0, 0, 0.01, 0, 0);
      // the pieces: rising out of the safe (in openScene), then flying to the chest and locking
      if (t >= ACT3[4] && rob) {
        PIECES.forEach((pc, i) => {
          const lk = LOCKS[i], v = phase(t, ACT3[4] + 0.2 + i * 0.25, lk), mount = rob.off(pc.mount);
          if (t < lk) {
            const from = flying ? [flying[0] + (i % 2 ? 40 : -40), flying[1]] : [0, -Y], top = [lerp(from[0], mount[0], 0.5) + (i % 2 ? 160 : -160), min(from[1], mount[1]) - 260];
            const p = curve(from, top, mount, ease(v));
            const tl = []; for (let q = 0; q < 10; q++) tl.push(curve(from, top, mount, ease(max(0, v - q * 0.03))));
            add(c, () => ribbon(c, tl.reverse(), 8, gold, 0.6));
            place(pieces[i], p[0], p[1], lerp(2.2, rob.zz, v), (1 - v) * 3 * (i % 2 ? 1 : -1), v > 0 ? 1 : 0);
          } else place(pieces[i], mount[0], mount[1], rob.zz, 0, 1);
          // the knock, and the seal: a thief's card on the left plate, a police badge on the right
          const kn = phase(t, lk, lk + 0.9);
          if (kn > 0 && kn < 1) add(c, () => ring(c, mount[0], mount[1], (10 + 90 * kn) * rob.zz + 4, rgba(i === 1 ? blueH : i === 0 ? wineH : goldH, 0.8 * (1 - kn)), 3));
          if (i < 2) {
            const st = swell(t, lk - 0.4, lk, lk + 0.5, lk + 1.1), s = rob.zz * 0.9;
            if (st > 0) { if (i === 0) callingCard(c, mount[0] - 4 * s, mount[1] - 30 * s * (1 - st), 26 * s, -0.2, 0, st, { t }); else badgeStar(c, mount[0] + 4 * s, mount[1] - 30 * s * (1 - st), s * 0.45, gold, st); }
          }
          if (t > lk) bloom(c, mount[0], mount[1], 30 * rob.zz + 8, gold, 0.35 * swell(t, lk, lk + 0.3, lk + 1.5, lk + 3));
        });
      } else if (t >= ACT3[4] || t < ACT3[3]) pieces.forEach(pc => place(pc, 0, 0, 0.01, 0, 0));

      // the key over the city at the end: its split emblem, the six marks lit silver-white
      const keyA = rise(t, 35.2, 36.4) * show;
      place(key, ...keyAt, kzE, 0, keyA);
      if (keyA > 0) {
        const [T, B] = keySeam(keyAt, kzE);
        aura(c, [T, B], SILVER, 0.6 * keyA * breathe(t, 4, 0.3), 24, false);
        keyLight(c, keyAt, kzE, t, MARKC.map((_, j) => rise(t, 36.4 + j * 0.15, 36.8 + j * 0.15) * 1.3), keyA);
        for (let j = 0; j < 6; j++) { const mp = markAt(keyAt, kzE, j), l = rise(t, 37.6, 38.6); if (l > 0) bloom(c, mp[0], mp[1], 14, white, 0.5 * l * keyA); }
      }
      const call = gate(t, 37.2, 37.8, 40.2, 40.8);
      if (call > 0) { c.save(); c.globalAlpha *= call; label(c, -X * 0.36, Y * 0.66, 'LUPINRANGER', wide ? 44 : 28, wineH); label(c, 0, Y * 0.66, 'VS', wide ? 40 : 28, SILVER); label(c, X * 0.36, Y * 0.66, 'PATRANGER', wide ? 44 : 28, blueH); c.restore(); }
      dips(c, X, Y, t, [ACT3[1], ACT3[3], ACT3[5], ACT3[6]]);
      dips(c, X, Y, t, [ACT3[4]], '#120a08');
      seamWipe(c, X, Y, 1 - rise(t, 0, 0.7), t);
    })).finished;
    SUN = unit([0.5, 0.7, -0.5]);
  }
  // The roll call: six across the line where the seam was, each calling out in their colour.
  function rollCall(b, c, P, t, u, items) {
    for (let j = 0; j < 6; j++) {
      const thief = j < 3, k3 = thief ? 2 - j : j - 3, x = (thief ? -1 : 1) * (110 + k3 * 150), pl = { x, y: 0, z: 260 + k3 * 30, scale: 1 };
      pl.yaw = rig.face([pl.x, 0, pl.z], [0, 0, -800]);
      const at = 0.6 + j * 0.62, pose = idle(track([[0, 'stand'], [at, 'ready', 0.2], [at + 0.4, j % 2 ? 'point' : 'punch', 0.3], [at + 1.0, 'ready'], [4.8, 'ready'], [5.2, 'victory']], u), t, j, 0.4);
      const fig = thief ? THIEF[k3] : COP[k3], col = thief ? LUP[k3] : PAT[k3];
      items.push({ d: depthOf(P, pl), draw: () => {
        const g = P.proj([pl.x, 0, pl.z]);
        if (g) pool(b, g[0], g[1], P.f * 110 / g[2], P.f * 26 / g[2], col, 0.25 + 0.5 * swell(u, at, at + 0.3, at + 1.2, at + 2.4) + 0.25 * rise(u, 5.0, 5.6));
        const o = thief ? thiefDraw(b, P, fig, pl, pose, t, col, 0.9) : fig.draw(b, P, pl, pose, t);
        if (o && o.joints.head) bloom(c, o.joints.head[0], o.joints.head[1], 40, col, 0.6 * swell(u, at + 0.2, at + 0.5, at + 1.2, at + 2.0));
      } });
    }
  }

  const flight = { duration: 42000, wake: false, trail, land };
  themes.lupat = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
// scratch
