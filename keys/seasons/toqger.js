// ToQger (2014) — Rails Out of Nothing. Premise only (the first episode and the starting device): the Rainbow Line is a
// railway of light that only people with strong imagination can see. The Shadow Line, an empire of darkness, raises
// Shadow Stations in ordinary towns and feeds on the darkness of people's grief; its Kuros foot soldiers ride black
// trains. The Rainbow Line's Conductor, with Ticket (a talking puppet on his hand), gathers five childhood friends whose
// imagination is strong enough to see it, and they change with the ToQ Changer: a Ressha slides in, the gate flips,
// "Tokkyu Change!", and a little train runs a ring of track round each of them to leave the suit.
// Axel picked two main images and all 28 act options: the rails are laid out of nothing (A), across empty sky, as fast
// as the five imagine them, through all three acts; one ticket (B) travels with them and is punched once per act, the
// last punch cutting the key's own emblem. The part is 35, the knuckle plates (a mirrored pair): they ride the train as
// its front and rear couplers and the landing is a coupling. Act 2 is set pieces, not a chase.
// The extra ranger is only hinted, with no colour or identity: a sixth seat with a blank number, a sixth signal lamp that
// stays dark, a distant whistle that answers from out of sight, and a sixth window that lights a moment late.
// Kept apart from Go-onger (no engines, race tracks or garages: a railway in the sky), Turboranger and Carranger (no
// circuit or town garage), GoGoFive and Go-Busters (a small low town at dusk, not a night city or a winter morning city;
// a platform under stars, not a tower), Timeranger and Flashman (no tunnel of light: one short stone tunnel) and
// Goseiger (no cloud-sea tower: the clouds only pass under a viaduct). Scene changes are soft dips, never flashes.
(function (root) {
  'use strict';
  const { themes, svgEl, pageLayer, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, mix, polar, line, poly, disc, fade, glow, theatre, box, ring, label, ease, frac,
    rgba, light, deep, curve, space } = root.SentaiKeyTurnKit.canvas;
  const { aim, face, seg, vfade, paint, depthKey, farPoint, clipNear, area, blocks, inView, solid } = space;
  const { sin, cos, PI, min, max, floor, hypot, abs, atan2 } = Math;
  const white = '#ffffff';

  // The five, on the key's marks left to right; red takes the middle mark and changes last.
  const TEAM = [
    { c: '#2f6fe0', g: '#6aa8ff', civ: '#3d5f92', hair: '#2a1e18' },
    { c: '#f2c11c', g: '#ffe066', civ: '#d39a3c', hair: '#4a2e1a' },
    { c: '#e3302b', g: '#ff6a4a', civ: '#b8352c', hair: '#1c1410' },
    { c: '#25b45a', g: '#6af09a', civ: '#4f7f52', hair: '#2a2018' },
    { c: '#ff5fa8', g: '#ff9ccc', civ: '#c86a88', hair: '#3a2218' }
  ];
  const RED = 2, ORDER = [0, 1, 3, 4, 2];
  const BED = ['#ff5fa8', '#e3302b', '#f2c11c', '#25b45a', '#2f6fe0'];
  const green = '#1F7A44', gold = '#F4D35E', ink = '#0d0814', vio = '#8a4cff', vioH = '#cfa8ff', warm = '#ffe6c4';
  const markAt = (x, y, z, i) => [x + z * (i - 2) * 22, y + z * 82];
  const lampAt = (x, y, z, j) => [x + z * (j ? 20 : -20), y + z * 10];
  const emblemAt = (x, y, z) => [x, y - z * 16];
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const full = (c, X, Y, col) => box(c, -X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6, col);
  const turn = (p, a) => [p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)];
  const add = (c, fn) => { c.save(); c.globalCompositeOperation = 'lighter'; fn(); c.restore(); };
  // Every act's draw runs inside this: a frame that throws is skipped (and reported once) instead of stopping the act.
  // The extra restores only unwind the broken frame's saves; the canvas's pixel scale sits under the first save.
  function safe(name, draw) {
    let told = false;
    return (b, c, t) => {
      try { draw(b, c, t); } catch (e) {
        for (let i = 0; i < 48; i++) { b.restore(); c.restore(); }
        if (!told) { told = true; root.console?.warn?.('ToQger: skipped a frame in ' + name, e); }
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
  let SUN = unit([-0.7, 0.35, 0.5]);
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
      if (o.fog) { const d = hypot(...sub(cen, P.pos)), u = clamp((d - o.fog[1]) / (o.fog[2] - o.fog[1]), 0, 0.92); c1 = tint(c1, o.fog[0], u); c2 = tint(c2, o.fog[0], u); c3 = tint(c3, o.fog[0], u); }
      if (f.a != null) { c.save(); c.globalAlpha *= f.a; }
      poly(c, q, A > 220 ? vfade(c, q, c1, c2, c3) : c2, k > 0.8 && A > 120 ? rgba(o.rim || white, 0.22) : null, 1.2);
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
  // A projected point list with the clipped points dropped; null when too few survive (guards clipped outlines).
  const projAll = (P, pts, need = 2) => { const out = []; for (const p of pts) { const q = P.proj(p); if (q) out.push(q); } return out.length >= need ? out : null; };

  // ---- Skies, ground and haze ----
  const SKIES = {   // top, middle, horizon
    gold: ['#3a3a7a', '#d0809a', '#ffc58a'],
    dusk: ['#1e2058', '#a0507a', '#ff9a6a'],
    sunset: ['#2a2a6e', '#e0708a', '#ffcf8a'],
    violet: ['#0e0a24', '#3a2258', '#7a4a7a'],
    night: ['#02030c', '#0a1032', '#24285a'],
    shadow: ['#06040c', '#1a0e26', '#3a1e48']
  };
  const skyMix = (A, B, u) => [0, 1, 2].map(j => tint(SKIES[A][j], SKIES[B][j], u));
  function skyBack(c, X, Y, P, cols, o = {}) {
    const hz = P ? P.horizon : 0;
    c.fillStyle = fade(c, 0, -Y * 1.8, 0, max(-Y * 1.2, min(Y * 1.6, hz + 40)), cols[0], cols[1], cols[2]);
    c.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    if (o.stars > 0) {
      c.save(); c.fillStyle = rgba(white, 0.8 * o.stars); c.beginPath();
      for (let i = 0; i < 260; i++) {
        const sx = (noise(i + 300) * 2 - 1) * X * 1.6 + (o.drift || 0) * (0.3 + noise(i + 303)), sy = -Y * 1.5 + noise(i + 301) * (Y * 1.3 + max(0, hz)), r = 0.5 + 1.6 * noise(i + 302) * (0.7 + 0.3 * sin((o.t || 0) * 2 + i));
        c.moveTo(sx + r, sy); c.arc(sx, sy, r, 0, tau);
      }
      c.fill(); c.restore();
    }
    if (o.sun && P) {
      const sp = farPoint(P, o.sun[0], o.sun[1]);
      if (sp) add(c, () => { glow(c, sp[0], sp[1], 1200, o.sunC || '#ffc890', 0.55); glow(c, sp[0], sp[1], 280, o.sunC || '#ffe2b0', 0.9); disc(c, sp[0], sp[1], o.sunR || 34, rgba('#fff4e0', 0.95)); });
    }
    if (o.clouds > 0 && P) {     // long thin clouds lit from below
      for (let i = 0; i < 11; i++) {
        const p = farPoint(P, (o.cloudAz || -1.4) + i * 0.32 + 0.06 * noise(i + 40), 0.05 + 0.14 * noise(i + 41));
        if (!p) continue;
        c.save(); c.globalAlpha *= o.clouds * (0.35 + 0.45 * noise(i + 42)); c.translate(p[0] + (o.drift || 0) * 0.2, p[1]); c.scale(3 + 2.5 * noise(i + 43), 0.28);
        disc(c, 0, 0, 90, fade(c, 0, -90, 0, 90, rgba(o.cloudTop || '#ffd0c0', 0.1), rgba(o.cloudC || '#ffb890', 0.85), rgba(o.cloudTop || '#ffd0c0', 0)));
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
  // Drifting motes in screen space (dust, pollen, sparks).
  function motes(c, X, Y, t, n, col, a, seed = 0, v = 1, size = 1) {
    if (a <= 0) return;
    c.save(); c.fillStyle = rgba(col, a); c.beginPath();
    for (let i = 0; i < n; i++) {
      const d = 0.3 + noise(i + seed + 2) * 0.7, x = -X * 1.2 + frac(noise(i + seed) + t * 0.012 * v * d + 0.05 * sin(t * 0.7 * v + i)) * X * 2.4;
      const y = -Y * 1.2 + frac(noise(i + seed + 1) - t * 0.03 * v * d) * Y * 2.4, r = (0.8 + 2.4 * d) * size;
      c.moveTo(x + r, y); c.arc(x, y, r, 0, tau);
    }
    c.fill(); c.restore();
  }

  // ---- The Rainbow Line: a track laid on a path(s) -> [x, y, z] (s in world units along it). ----
  // A rainbow bed of five stripes, white sleepers and two silver rails; trackItems pushes it as depth-sorted chunks.
  const UP = [0, 1, 0];
  function frameAt(path, s) {
    const p = path(s), a = path(s - 3), b = path(s + 3), T = unit(sub(b, a));
    let S = cross(T, UP);
    S = hypot(...S) < 1e-4 ? [1, 0, 0] : unit(S);
    return { p, T, S, U: cross(S, T) };
  }
  const at3 = (F, x, y, z = 0) => [F.p[0] + F.S[0] * x + F.U[0] * y + F.T[0] * z, F.p[1] + F.S[1] * x + F.U[1] * y + F.T[1] * z, F.p[2] + F.S[2] * x + F.U[2] * y + F.T[2] * z];
  const BW = 26, GAUGE = 9;
  // o: { s0, s1, step, a, bed (colours), bedA, rail (colour), glowA, gap: [sa, sb], fog: [colour, near, far], chunk }
  function trackItems(items, c, P, path, o) {
    const step = o.step || 10, s0 = o.s0 || 0, s1 = o.s1, n = Math.ceil((s1 - s0) / step);
    if (!(n >= 1)) return;
    const bed = o.bed || BED, nb = bed.length, gap = o.gap, S = [];
    for (let i = 0; i <= n; i++) {
      const s = min(s1, s0 + i * step), F = frameAt(path, s), z = P.view(F.p)[2], E = [];
      for (let e = 0; e <= nb; e++) E.push(P.proj(at3(F, -BW + 2 * BW * e / nb, 0)));
      S.push({ s, F, z, E, R: [P.proj(at3(F, -GAUGE, 3)), P.proj(at3(F, GAUGE, 3))], L: [P.proj(at3(F, -18, 1)), P.proj(at3(F, 18, 1)), P.proj(at3(F, 18, 1, 3.5)), P.proj(at3(F, -18, 1, 3.5))], cut: gap && s > gap[0] && s < gap[1] });
    }
    const CH = o.chunk || 12;
    for (let i0 = 0; i0 < n; i0 += CH) {
      const i1 = min(n, i0 + CH), mid = S[(i0 + i1) >> 1];
      if (S[i0].z < P.near && S[i1].z < P.near && mid.z < P.near) continue;
      items.push({ d: depthKey(P, mid.F.p), draw: () => trackChunk(c, P, S, i0, i1, o, bed) });
    }
  }
  function trackChunk(c, P, S, i0, i1, o, bed) {
    const a = o.a ?? 1;
    if (a <= 0) return;
    const nb = bed.length, mz = max(1, S[(i0 + i1) >> 1].z), fz = o.fog ? clamp((mz - o.fog[1]) / (o.fog[2] - o.fog[1]), 0, 0.9) : 0;
    const fogC = col => o.fog ? tint(col, o.fog[0], fz) : col;
    c.save(); c.globalAlpha *= a;
    for (let b = 0; b < nb; b++) {
      c.beginPath();
      for (let i = i0; i < i1; i++) {
        if (S[i].cut || S[i + 1].cut) continue;
        const q0 = S[i].E[b], q1 = S[i].E[b + 1], q2 = S[i + 1].E[b + 1], q3 = S[i + 1].E[b];
        if (!q0 || !q1 || !q2 || !q3) continue;
        c.moveTo(q0[0], q0[1]); c.lineTo(q1[0], q1[1]); c.lineTo(q2[0], q2[1]); c.lineTo(q3[0], q3[1]); c.closePath();
      }
      c.fillStyle = rgba(fogC(bed[b]), o.bedA ?? 0.88); c.fill();
    }
    // sleepers
    c.beginPath();
    for (let i = i0; i <= i1; i++) {
      if (S[i].cut) continue;
      const q = S[i].L;
      if (!q[0] || !q[1] || !q[2] || !q[3]) continue;
      c.moveTo(q[0][0], q[0][1]); c.lineTo(q[1][0], q[1][1]); c.lineTo(q[2][0], q[2][1]); c.lineTo(q[3][0], q[3][1]); c.closePath();
    }
    c.fillStyle = rgba(fogC(o.sleeper || '#f4eefc'), 0.9); c.fill();
    // a sheen down the middle and the outer edges, added light
    const w = clamp(P.f * 22 / mz, 0.5, 60), mids = [], e0 = [], e1 = [];
    for (let i = i0; i <= i1; i++) { if (S[i].cut) { mids.push(null); continue; } const A = S[i].E[0], B = S[i].E[nb]; if (A && B) { mids.push([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]); e0.push(A); e1.push(B); } else mids.push(null); }
    add(c, () => {
      const run = mids.filter(Boolean);
      if (run.length > 1 && !mids.includes(null)) { line(c, run, rgba(white, (o.glowA ?? 0.12) * (1 - fz)), w); if (o.halo) { line(c, run, rgba('#ffb8e0', o.halo * 0.18 * (1 - fz)), w * 3); line(c, run, rgba('#b8d8ff', o.halo * 0.1 * (1 - fz)), w * 6); } }
      if (e0.length > 1 && !mids.includes(null)) { line(c, e0, rgba(white, 0.35 * (1 - fz)), clamp(w * 0.08, 0.6, 3)); line(c, e1, rgba(white, 0.35 * (1 - fz)), clamp(w * 0.08, 0.6, 3)); }
    });
    // rails
    const rw = clamp(P.f * 2.2 / mz, 0.5, 9);
    for (let r = 0; r < 2; r++) {
      const runs = [[]];
      for (let i = i0; i <= i1; i++) { const q = S[i].R[r]; if (q && !S[i].cut) runs[runs.length - 1].push(q); else if (runs[runs.length - 1].length) runs.push([]); }
      for (const run of runs) if (run.length > 1) { line(c, run, fogC(o.railD || '#2e3048'), rw * 1.7); line(c, run, fogC(o.rail || '#f4f6ff'), rw * 0.75); }
    }
    c.restore();
  }
  // The building edge of the track: a spark where the rails are being laid, with rainbow chips flung back.
  function railEdge(c, P, path, s, t, a = 1, size = 1) {
    if (a <= 0) return;
    const F = frameAt(path, s), q = P.proj(F.p);
    if (!q) return;
    const z = P.f / q[2], back = P.proj(at3(F, 0, 0, -60));
    add(c, () => {
      glow(c, q[0], q[1], 160 * z * size + 20, white, 0.9 * a);
      for (let j = 0; j < 5; j++) glow(c, q[0] + 30 * z * cos(t * 5 + j * 1.3), q[1] + 16 * z * sin(t * 4 + j), 60 * z * size + 8, BED[j], 0.7 * a);
      for (let i = 0; i < 46; i++) {
        const u = frac(noise(i + 700) + t * (0.8 + noise(i + 701))), an = noise(i + 702) * tau, r = (12 + 70 * u) * z;
        const bx = back ? lerp(q[0], back[0], u * 0.8) : q[0], by = back ? lerp(q[1], back[1], u * 0.8) : q[1];
        disc(c, bx + cos(an) * r, by + sin(an) * r * 0.6 - 20 * z * u, max(0.8, (2.6 - 2 * u) * z * size), rgba(BED[i % 5], a * (1 - u)));
      }
      disc(c, q[0], q[1], max(1.5, 6 * z * size), rgba(white, a));
    });
  }

  // ---- The Ressha: cars on a track, five colours; the lead car has the key's train face. ----
  const CAR = { L: 118, W: 34, H: 46, lift: 6, gap: 10 };
  // One car between sF (front) and sF - L on path. o: { col, nose, glass, em, roof, win6: [6 levels], dark }
  function carFaces(path, sF, o, out = []) {
    const L = CAR.L, w = CAR.W / 2, y0 = CAR.lift, H = CAR.H, Ff = frameAt(path, sF), Fr = frameAt(path, sF - L);
    const nose = o.nose ? 26 : 0, Fb = nose ? frameAt(path, sF - nose) : Ff;
    const yA = y0 + H * 0.44, yB = y0 + H * 0.8, y3 = y0 + H;
    const ctr = mix3(at3(Ff, 0, y0 + H / 2), at3(Fr, 0, y0 + H / 2), 0.5);
    const glass = o.glass || '#1a2238', roof = o.roof || '#dde2ea', col = o.col;
    const q = (F, x, y) => at3(F, x, y);
    for (const sx of [-1, 1]) {
      out.push({ p: [q(Fr, sx * w, y0), q(Ff, sx * w, y0), q(Ff, sx * w, yA), q(Fr, sx * w, yA)], col, ctr });
      if (o.win6) {
        const F6 = j => frameAt(path, sF - nose - 6 - (L - nose - 12) * j / 6);
        out.push({ p: [q(Fr, sx * w, yA), q(Fb, sx * w, yA), q(Fb, sx * w, yB), q(Fr, sx * w, yB)], col: glass, ctr });
        for (let j = 0; j < 6; j++) {
          const A = F6(j), B = F6(j + 0.78), lv = o.win6[j];
          out.push({ p: [q(B, sx * (w + 0.3), yA + 3), q(A, sx * (w + 0.3), yA + 3), q(A, sx * (w + 0.3), yB - 3), q(B, sx * (w + 0.3), yB - 3)], col: tint('#2a3044', '#ffd79a', lv), ctr, em: 0.6 * lv, emc: '#ffcf8a', er: 26 });
        }
      } else out.push({ p: [q(Fr, sx * w, yA), q(Fb, sx * w, yA), q(Fb, sx * w, yB), q(Fr, sx * w, yB)], col: glass, ctr, em: o.em ?? 0.3, emc: o.emc || '#ffcf8a', er: 50 });
      out.push({ p: [q(Fr, sx * w, yB), q(Fb, sx * w, yB), q(Fb, sx * w, y3), q(Fr, sx * w, y3)], col: o.dark ? col : light(col, 0.15), ctr });
      if (nose) out.push({ p: [q(Ff, sx * w, yA), q(Fb, sx * w, yA), q(Fb, sx * w, y3)], col, ctr });
    }
    out.push({ p: [q(Fr, -w, y3), q(Fb, -w, y3), q(Fb, w, y3), q(Fr, w, y3)], col: roof, ctr });
    out.push({ p: [q(Fr, -w, y0), q(Fr, w, y0), q(Fr, w, y3), q(Fr, -w, y3)], col: deep(col, 0.2), ctr });
    if (nose) {
      out.push({ p: [q(Ff, -w, y0), q(Ff, w, y0), q(Ff, w, yA), q(Ff, -w, yA)], col, ctr });
      out.push({ p: [q(Ff, -w, yA), q(Ff, w, yA), q(Fb, w, y3), q(Fb, -w, y3)], col: o.dark ? '#1a1024' : '#24345a', ctr });
    } else out.push({ p: [q(Ff, -w, y0), q(Ff, w, y0), q(Ff, w, y3), q(Ff, -w, y3)], col: deep(col, 0.1), ctr });
    // the skirt under the body, dark, with the bogies
    out.push({ p: [q(Fr, -w + 2, 0.5), q(Ff, -w + 2, 0.5), q(Ff, -w + 2, y0), q(Fr, -w + 2, y0)], col: '#1c1c26', ctr });
    out.push({ p: [q(Fr, w - 2, 0.5), q(Ff, w - 2, 0.5), q(Ff, w - 2, y0), q(Fr, w - 2, y0)], col: '#1c1c26', ctr });
    return { faces: out, ctr, lamps: nose ? [at3(Ff, -9, y0 + 8, 0.5), at3(Ff, 9, y0 + 8, 0.5)] : null, front: at3(Ff, 0, y0 + 10, 3), rear: at3(Fr, 0, y0 + 10, -3) };
  }
  // o: { path | paths[j], s (front of car 0) | sj[j], n, cols, dark, fog, k, win6 (lead car), em }
  function trainItems(items, c, P, o) {
    const n = o.n || 5, res = { lamps: null, nose: null, tail: null, cars: [] };
    for (let j = 0; j < n; j++) {
      const path = o.paths ? o.paths[j] : o.path, sF = o.sj ? o.sj[j] : o.s - j * (CAR.L + CAR.gap);
      const col = o.cols ? o.cols[j % o.cols.length] : TEAM[[RED, 0, 1, 3, 4][j % 5]].c;
      const car = carFaces(path, sF, { col, nose: j === 0, dark: o.dark, glass: o.dark ? '#140a22' : null, em: o.dark ? 0.5 : o.em, emc: o.dark ? vio : null, win6: j === 0 ? o.win6 : null });
      if (j === 0) { res.lamps = car.lamps; res.nose = car.front; }
      if (j === n - 1) res.tail = car.rear;
      res.cars.push(car);
      items.push({ d: depthKey(P, car.ctr), draw: () => drawFaces(c, P, car.faces, { fog: o.fog, k: o.k, rim: o.dark ? vioH : white }) });
    }
    return res;
  }
  // Headlamps: a glow and, when beam > 0, a soft cone along the track ahead.
  function headlamps(c, P, tr, beam = 0, col = '#fff2d0', a = 1, ahead = null) {
    if (!tr.lamps || a <= 0) return;
    add(c, () => {
      for (const L of tr.lamps) {
        const q = P.proj(L);
        if (!q) continue;
        const z = P.f / q[2];
        glow(c, q[0], q[1], 70 * z + 6, col, a); disc(c, q[0], q[1], max(1, 3.5 * z), rgba(white, a));
        if (beam > 0 && ahead) { const e = P.proj(ahead); if (e) { line(c, [q, e], rgba(col, 0.1 * beam * a), max(4, 60 * z)); line(c, [q, e], rgba(col, 0.08 * beam * a), max(10, 160 * z)); } }
      }
    });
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
  // o: { kind: civ | suit | kuro | conductor | folk, i (team), col, suit 0-1, step, sit, bow, up, face, armL, armR
  // ([dx, dy] of the hand from the shoulder), ticket (the puppet on the left hand), shout, a, rim }
  // Returns screen points { head, handL, handR }.
  function figure(c, x, y, s, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0.004) return null;
    const kind = o.kind || 'civ', m = o.i != null ? TEAM[o.i] : null, suit = kind === 'suit' ? 1 : (o.suit ?? 0);
    const f = o.face ?? 1, st = o.step ?? 0, sit = o.sit ?? 0, bow = o.bow ?? 0, up = o.up ?? 0;
    let jacket = o.col || (m ? m.civ : '#6a6070'), pants = '#2a2e3e';
    if (kind === 'kuro') { jacket = '#1a1820'; pants = '#121118'; }
    if (kind === 'conductor') { jacket = '#1e2b52'; pants = '#182042'; }
    if (m && suit > 0) { jacket = tint(jacket, m.c, suit); pants = tint(pants, m.c, suit); }
    const shY = -160 + sit * 44 + bow * 8, hipY = -94 + sit * 44, rim = rgba(o.rim || white, 0.45);
    c.save(); c.translate(x, y); c.scale(s * f, s); c.globalAlpha *= a;
    const pt = (px, py) => [x + px * s * f, y + py * s];
    // shadow on the floor
    c.save(); c.scale(1, 0.18); disc(c, 0, 0, 44, 'rgba(0,0,0,0.22)'); c.restore();
    // legs
    const boot = suit > 0.5 ? '#f2f2f6' : kind === 'kuro' ? '#0a0a0e' : '#20202a';
    if (sit > 0.5) {
      for (const sd of [-1, 1]) { limb(c, [sd * 11, hipY], [sd * 15, -50], 18, 15, tri(pants), rim); limb(c, [sd * 15, -50], [sd * 15, -6], 15, 12, tri(pants)); disc(c, sd * 16, -4, 8, boot); }
    } else {
      for (const sd of [-1, 1]) {
        const lift = max(0, st * sd) * 16, fx = sd * (12 + 4 * abs(st));
        limb(c, [sd * 11, hipY], [fx, -6 - lift], 18, 13, tri(pants), sd < 0 ? rim : null);
        c.save(); c.translate(fx + sd * 2, -4 - lift); c.scale(1, 0.55); disc(c, 0, 0, 10, boot); c.restore();
      }
    }
    // torso
    const torso = [[-25, shY], [25, shY], [21, hipY + 4], [-21, hipY + 4]];
    poly(c, torso, fade(c, -25, 0, 25, 0, light(jacket, 0.38), jacket, deep(jacket, 0.55)));
    line(c, [torso[0], torso[3]], rim, 1.6);
    if (suit > 0.5) {
      box(c, -21, hipY - 6, 42, 9, '#f4f4f8'); disc(c, 0, hipY - 1.5, 5, gold);
      // the white track down the chest
      c.save(); c.globalAlpha *= suit;
      line(c, [[-18, shY + 8], [12, hipY - 10]], '#f6f6fa', 3); line(c, [[-8, shY + 6], [20, hipY - 12]], '#f6f6fa', 3);
      for (let q = 0; q < 6; q++) { const u = (q + 0.5) / 6; line(c, [[lerp(-18, 12, u), lerp(shY + 8, hipY - 10, u)], [lerp(-8, 20, u), lerp(shY + 6, hipY - 12, u)]], '#f6f6fa', 2); }
      c.restore();
    } else if (kind === 'conductor') {
      for (let q = 0; q < 3; q++) disc(c, 0, shY + 16 + q * 16, 2.6, gold);
      line(c, [[-25, shY + 2], [-4, shY + 30]], '#c8a24a', 2);
    } else if (kind === 'civ' || kind === 'folk') {
      poly(c, [[-7, shY], [7, shY], [0, shY + 22]], light(jacket, 0.55));
    }
    // arms
    const hand = suit > 0.5 ? '#f4f4f8' : kind === 'kuro' ? '#141218' : kind === 'conductor' ? '#f4f4f8' : SKIN;
    const arm = (sd, tgt) => {
      const sh = [sd * 24, shY + 8], hd = tgt ? [sh[0] + tgt[0] * sd, sh[1] + tgt[1]] : [sd * 30, shY + 72 - sit * 10];
      const el = [lerp(sh[0], hd[0], 0.5) + sd * 8, lerp(sh[1], hd[1], 0.5) + 4];
      limb(c, sh, el, 15, 13, tri(jacket), sd < 0 ? rim : null); limb(c, el, hd, 13, 11, tri(jacket));
      disc(c, hd[0], hd[1], 7.5, hand);
      return hd;
    };
    const hL = arm(-1, o.armL), hR = arm(1, o.armR);
    // head
    const hy = shY - 24 + bow * 12, hx = 0;
    box(c, -6, shY - 12, 12, 14, kind === 'kuro' ? '#141218' : suit > 0.5 ? '#2a2a30' : deep(SKIN, 0.15));
    if (kind === 'kuro') {
      disc(c, hx, hy, 21, '#141218');
      disc(c, hx, hy + 1, 17, fade(c, -17, hy - 17, 17, hy + 17, '#f0f0f6', '#a8acb8', '#4a4e5a'));
      poly(c, [[-14, hy - 4], [14, hy - 4], [10, hy + 3], [-10, hy + 3]], '#0a0a10');
      for (let q = -2; q <= 2; q++) line(c, [[q * 4, hy + 8], [q * 4, hy + 13]], '#2a2a34', 1.6);
    } else if (suit > 0.5) {
      disc(c, hx, hy, 20, fade(c, -20, hy - 20, 20, hy + 20, light(m.c, 0.45), m.c, deep(m.c, 0.6)));
      poly(c, [[-15, hy - 7], [15, hy - 7], [12, hy + 7], [-12, hy + 7]], fade(c, 0, hy - 7, 0, hy + 7, '#3a4258', '#080a12', '#1a2030'));
      line(c, [[-14, hy - 2], [14, hy - 2]], rgba('#e8ecf4', 0.9), 1.6); line(c, [[-13, hy + 3], [13, hy + 3]], rgba('#e8ecf4', 0.9), 1.6);
      for (let q = -3; q <= 3; q++) line(c, [[q * 4, hy - 2], [q * 4, hy + 3]], rgba('#e8ecf4', 0.7), 1);
      line(c, [[0, hy - 20], [0, hy - 8]], '#e8ecf4', 3);
      line(c, [[-12, hy - 14], [-6, hy - 17]], rgba(white, 0.6), 2.4);
    } else {
      disc(c, hx, hy, 18, fade(c, -18, hy - 18, 18, hy + 18, light(SKIN, 0.3), SKIN, deep(SKIN, 0.35)));
      const hair = o.hair || (m ? m.hair : '#2a2018');
      if (kind === 'conductor') {
        poly(c, [[-21, hy - 8], [21, hy - 8], [19, hy - 24], [-19, hy - 24]], fade(c, 0, hy - 24, 0, hy - 8, '#3a4a7a', '#1e2b52', '#0e1430'));
        box(c, -21, hy - 12, 42, 5, gold); poly(c, [[-20, hy - 8], [20, hy - 8], [24, hy - 3], [-24, hy - 3]], '#0a0c14');
      } else {
        c.beginPath(); c.arc(hx, hy - 1, 19, PI * 1.02, PI * 1.98); c.lineTo(hx + 17, hy - 2); c.quadraticCurveTo(0, hy - 10, -17, hy - 2); c.closePath(); c.fillStyle = hair; c.fill();
      }
      if (s > 0.35) {
        const ey = hy + 1 - up * 4;
        disc(c, -6, ey, 2.2, '#2a1a14'); disc(c, 6, ey, 2.2, '#2a1a14');
        if (o.shout) disc(c, 0, hy + 9, 3.5, '#5a2020'); else line(c, [[-4, hy + 9], [4, hy + 9]], '#9a5a4a', 1.4);
      }
    }
    // Ticket, the puppet on the conductor's left hand
    if (o.ticket) {
      c.save(); c.translate(hL[0] - 4, hL[1] - 22);
      poly(c, [[-14, -18], [14, -18], [16, 16], [-16, 16]], fade(c, -14, -18, 16, 16, '#fffbea', '#f0dcae', '#b89a62'), rgba('#6a5030', 0.8), 1.4);
      disc(c, -6, -3, 5.5, white); disc(c, 6, -3, 5.5, white); disc(c, -5, -2, 2.6, '#101018'); disc(c, 7, -2, 2.6, '#101018');
      if (o.shout) { c.save(); c.scale(1, 0.7); disc(c, 0, 14, 5, '#7a2a2a'); c.restore(); } else line(c, [[-5, 9], [5, 9]], '#6a4020', 1.4);
      poly(c, [[-15, -18], [15, -18], [12, -28], [-12, -28]], '#1e2b52'); box(c, -15, -21, 30, 3, gold);
      c.restore();
    }
    c.restore();
    return { head: pt(hx, hy), handL: pt(hL[0], hL[1]), handR: pt(hR[0], hR[1]) };
  }
  // A person standing in the world at p (17 units tall), drawn from the camera P.
  const PH = 24;
  function figAt(c, P, p, o, h = PH) {
    const q = P.proj(p);
    if (!q || q[2] < 8) return null;
    return figure(c, q[0], q[1], P.f * h / q[2] / 200, o);
  }
  // Grief rising as violet smoke from a person's head toward the dark station.
  function grief(c, from, to, t, a, seed) {
    if (a <= 0 || !from || !to) return;
    add(c, () => {
      for (let k = 0; k < 3; k++) for (let i = 0; i < 16; i++) {
        const u = frac(i / 16 + t * 0.22 + k * 0.31 + noise(seed + k) * 0.5), ctrl = [lerp(from[0], to[0], 0.3) + 120 * sin(seed + k * 2), min(from[1], to[1]) - 80];
        const p = curve(from, ctrl, to, u), r = 3 + 10 * sin(u * PI);
        glow(c, p[0] + 14 * sin(t * 2 + i + k), p[1], r * 2.2, vio, 0.22 * a * sin(u * PI));
      }
    });
  }

  // ---- The ticket (B): 300 by 150 local units; the third hole is the key's train face, so on the key it frames it. ----
  const HOLE3 = [-60, 10];
  function ticket(c, x, y, sc, ang, o = {}) {
    const a = o.a ?? 1, holes = o.holes || [0, 0, 0];
    if (a <= 0 || sc <= 0) return;
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(sc, sc * (o.flip ?? 1)); c.globalAlpha *= a;
    const outline = () => {
      c.moveTo(-136, -75); c.lineTo(136, -75); c.quadraticCurveTo(150, -75, 150, -61); c.lineTo(150, -14); c.arc(150, 0, 14, -PI / 2, PI / 2, true);
      c.lineTo(150, 61); c.quadraticCurveTo(150, 75, 136, 75); c.lineTo(-136, 75); c.quadraticCurveTo(-150, 75, -150, 61); c.lineTo(-150, 14);
      c.arc(-150, 0, 14, PI / 2, -PI / 2, true); c.lineTo(-150, -61); c.quadraticCurveTo(-150, -75, -136, -75); c.closePath();
    };
    const emblem = () => {
      const [ex, ey] = HOLE3;
      c.moveTo(ex - 36, ey - 32); c.quadraticCurveTo(ex - 36, ey - 48, ex - 20, ey - 48); c.lineTo(ex + 20, ey - 48); c.quadraticCurveTo(ex + 36, ey - 48, ex + 36, ey - 32);
      c.lineTo(ex + 36, ey + 38); c.quadraticCurveTo(ex + 36, ey + 48, ex + 26, ey + 48); c.lineTo(ex - 26, ey + 48); c.quadraticCurveTo(ex - 36, ey + 48, ex - 36, ey + 38); c.closePath();
    };
    // drop shadow
    if (!o.flat) { c.save(); c.translate(6, 8); c.beginPath(); outline(); c.fillStyle = 'rgba(10,6,20,0.25)'; c.fill(); c.restore(); }
    c.beginPath(); outline();
    if (holes[0] > 0.5) { c.moveTo(118, 38); c.arc(108, 38, 10, 0, tau); }
    if (holes[1] > 0.5) { c.moveTo(70, 33); c.lineTo(88, 33); c.lineTo(84, 43); c.lineTo(74, 43); c.closePath(); }
    if (holes[2] > 0.5) emblem();
    c.fillStyle = fade(c, -150, -75, 150, 75, '#fffaf0', '#f6e6c4', '#d6bc8c'); c.fill('evenodd');
    c.strokeStyle = rgba('#8a6a3a', 0.8); c.lineWidth = 2; c.stroke();
    // the colour bands, the line's name and the printed train face the last punch cuts out
    for (let j = 0; j < 5; j++) box(c, -142, -66 + j * 26.4, 16, 24, BED[j]);
    if (holes[2] < 0.5) { c.save(); c.beginPath(); emblem(); c.strokeStyle = rgba('#3a6a4a', 0.55); c.lineWidth = 3; c.setLineDash?.([6, 5]); c.stroke(); c.setLineDash?.([]); c.restore(); box(c, HOLE3[0] - 22, HOLE3[1] - 34, 44, 26, rgba('#3a6a4a', 0.18)); }
    label(c, 70, -34, 'RAINBOW LINE', 22, '#3a2a6a'); label(c, 70, -10, 'ONE RIDE · ANY STOP', 12, '#6a5a7a', 700);
    for (let q = 0; q < 9; q++) disc(c, 14, -64 + q * 16, 2, rgba('#8a6a3a', 0.6));
    if (holes[0] > 0.5) ring(c, 108, 38, 10, rgba('#6a4a20', 0.6), 1.5); else ring(c, 108, 38, 10, rgba('#8a6a3a', 0.3), 1);
    if (holes[1] < 0.5) poly(c, [[70, 33], [88, 33], [84, 43], [74, 43]], 'rgba(0,0,0,0)', rgba('#8a6a3a', 0.3), 1);
    if (o.glow > 0) add(c, () => glow(c, 0, 0, 260, warm, o.glow));
    c.restore();
  }
  // Where a point in the ticket's own units lands on screen.
  const ticketPt = (x, y, sc, ang, p) => { const r = turn([p[0] * sc, p[1] * sc], ang); return [x + r[0], y + r[1]]; };
  // The conductor's punch, its jaws at (x, y); close 0 (open) to 1 (shut).
  function punch(c, x, y, s, close, ang = 0) {
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
    const op = (1 - close) * 0.32;
    for (const sd of [-1, 1]) {
      c.save(); c.translate(60, 0); c.rotate(-sd * op); c.translate(-60, 0);
      const pts = [[-6, sd * 3], [60, sd * 10], [230, sd * 34], [236, sd * 50], [60, sd * 22], [-6, sd * 13]];
      poly(c, pts, fade(c, 0, sd * 3, 0, sd * 50, '#f0f2f6', '#9aa2ae', '#3a424e'), rgba(white, 0.4), 1.2);
      c.restore();
    }
    disc(c, 60, 0, 9, fade(c, 52, -8, 68, 8, '#fff0b0', gold, '#8a6a20'));
    c.restore();
  }
  // Punched-out bits falling from where a hole was cut.
  function chad(c, p, u, sc, col = '#f6e6c4') {
    if (u <= 0 || u >= 1) return;
    for (let i = 0; i < 7; i++) {
      const an = noise(i + 950) * tau;
      c.save(); c.translate(p[0] + (noise(i + 951) - 0.5) * 80 * sc * u, p[1] + 260 * sc * u * u + 30 * sc * u); c.rotate(an + u * 8);
      box(c, -4 * sc, -3 * sc, 8 * sc, 6 * sc, rgba(col, 1 - u)); c.restore();
    }
  }

  // ---- The ToQ Changer on a wrist, close up: a Ressha slides into its slot and the gate flips. ----
  function changer(c, x, y, s, t, ins, flap, lit) {
    c.save(); c.translate(x, y); c.scale(s, s);
    // the forearm, from the bottom left, in the red jacket's sleeve
    limb(c, [-620, 420], [-90, 40], 150, 120, tri(TEAM[RED].civ, 0.35, 0.6), rgba(white, 0.3));
    disc(c, 170, 20, 60, fade(c, 110, -40, 230, 80, light(SKIN, 0.3), SKIN, deep(SKIN, 0.4)));
    // the Ressha toy, sliding down into the slot (drawn before the body so the slot swallows it)
    const ty = lerp(-330, -96, ease(ins)), tx = lerp(-40, 0, ease(ins));
    c.save(); c.translate(tx, ty);
    poly(c, [[-86, -34], [50, -34], [86, -4], [86, 34], [-86, 34]], fade(c, 0, -34, 0, 34, '#ff7a6a', TEAM[RED].c, '#7a1410'), rgba(white, 0.5), 2);
    box(c, -76, -20, 120, 16, fade(c, 0, -20, 0, -4, '#3a4a6a', '#141c30', '#2a3450'));
    line(c, [[-80, 8], [80, 8]], '#ffffff', 5);
    disc(c, 72, 18, 7, '#fff2a0'); add(c, () => glow(c, 72, 18, 40, '#fff2a0', 0.8));
    c.restore();
    // the body: a white and silver ticket gate, the slot on top
    poly(c, [[-150, -70], [150, -70], [168, -48], [168, 74], [-150, 74], [-168, 52], [-168, -48]], fade(c, -150, -70, 150, 74, '#ffffff', '#c4cad6', '#5a6474'), rgba(white, 0.8), 2.5);
    poly(c, [[-120, -84], [120, -84], [128, -70], [-128, -70]], fade(c, 0, -84, 0, -70, '#3a4252', '#141820', '#2a3040'));
    poly(c, [[-130, -40], [60, -40], [60, 50], [-130, 50]], fade(c, -130, -40, 60, 50, '#2a3a5a', '#16203a', '#0a0e1a'));
    label(c, -36, 0, 'ToQ', 30, rgba('#8ab8ff', 0.7 + 0.3 * lit));
    // the gate flap, hinged at its foot, flips over
    const fc = cos(flap * PI);
    c.save(); c.translate(110, 50); c.scale(1, fc || 0.02);
    poly(c, [[-26, 0], [26, 0], [26, -80], [-26, -80]], fade(c, -26, -80, 26, 0, fc > 0 ? '#ffe28a' : '#ff9a6a', fc > 0 ? '#ffb43a' : '#e3302b', fc > 0 ? '#a86a10' : '#7a1410'), rgba(white, 0.6), 2);
    c.restore();
    for (let j = 0; j < 5; j++) { const lx = -118 + j * 36, l = clamp(lit * 5 - j, 0, 1); disc(c, lx, 62, 7, tint('#2a3040', TEAM[j].g, l)); if (l > 0) add(c, () => glow(c, lx, 62, 40, TEAM[j].g, l)); }
    if (ins > 0.95) add(c, () => glow(c, 0, -80, 260, warm, 0.5 * lit));
    c.restore();
  }

  // ---- The key, and the knuckle plates (part 35), cropped from the robot's render, one plate per side. ----
  function platePiece({ vector }, side) {
    const g = vector(root.SentaiRobot.render([35], { cradle: false }), -18, -10, 36, 20);
    const svg = g.firstElementChild;
    if (svg) { svg.setAttribute('viewBox', side < 0 ? '96 300 36 20' : '268 300 36 20'); svg.setAttribute('overflow', 'hidden'); }
    return g;
  }
  // a light on a coupler plate, so a small plate still reads
  function plateGlow(c, p, z, a, hot = 0, col = warm) {
    if (a <= 0 || !p) return;
    add(c, () => { glow(c, p[0], p[1], 40 * z + 26 + 60 * hot, col, (0.55 + 0.4 * hot) * a); disc(c, p[0], p[1], 1.6 + 1.5 * z, rgba(white, 0.8 * a)); });
  }
  function keyLight(c, kp, kz, t, lit, lamps = 0, a = 1) {
    if (a <= 0) return;
    add(c, () => {
      glow(c, kp[0], kp[1], 150 * kz * (1 + 0.08 * sin(t * 2)), '#8ff0b0', 0.22 * a);
      for (let j = 0; j < 5; j++) if (lit[j] > 0) { const mp = markAt(...kp, kz, j); glow(c, ...mp, 30 + 20 * lit[j], TEAM[j].g, min(1, lit[j]) * a); disc(c, ...mp, 3.5, rgba(white, min(1, lit[j]) * a)); }
      if (lamps > 0) for (let j = 0; j < 2; j++) { const lp = lampAt(...kp, kz, j); glow(c, ...lp, 26 + 60 * lamps * kz, '#fff2c0', lamps * a); disc(c, ...lp, 2 + 3 * kz, rgba(white, lamps * a)); }
    });
  }

  // ---- Act 1's town: low houses with pitched roofs, and the Shadow Station rising at its edge. ----
  const SS = [520, 0, 1500];
  const TOWN = blocks({ x: [-14, 14], z: [-5, 17], cell: 150, skip: (gx, gz) => gx % 5 === 0 || gz % 4 === 0 || (abs(gx * 150 - SS[0]) < 360 && abs(gz * 150 - SS[2]) < 300) || noise(gx * 7 + gz * 3) < 0.1, height: (gx, gz) => 34 + 40 * noise(gx * 5 + gz * 9), inset: [40, 56] });
  const ROOFS = ['#7a3a34', '#4e4466', '#3e5a6a', '#8a5a3a', '#5a3040'];
  function houseItems(items, c, P, X, Y, o) {
    const R = o.R || 0;
    for (const bx of TOWN) {
      const v = P.view([bx.cx, bx.h / 2, bx.cz]);
      if (!inView(P, v, bx.r + 40, X, Y, o.far || 4500)) continue;
      if (o.clear && hypot(bx.cx - o.clear[0], bx.cz - o.clear[1]) < o.clear[2]) continue;
      const d = hypot(v[0], v[1], v[2]), sd = hypot(bx.cx - SS[0], bx.cz - SS[2]), dark = R > 0 ? clamp((R - sd) / 260, 0, 1) : 0;
      const look = { pal: [tint('#2a1c2c', ink, dark * 0.7), tint('#b08478', '#3a2a4a', dark * 0.8), tint('#ffd4a8', '#8a6aaa', dark)], lit: lerp(o.lit ?? 0.5, 0.02, dark), lamp: '#ffcf8a', t: o.t };
      items.push({ d, draw: () => {
        solid(c, P, bx, look, d);
        if (d < 3200) {
          const r = 24, x0 = bx.x0 - 4, x1 = bx.x1 + 4, z0 = bx.z0 - 4, z1 = bx.z1 + 4, y1 = bx.y1, zc = (bx.z0 + bx.z1) / 2;
          const col = tint(ROOFS[((bx.seed % 5) + 5) % 5], ink, dark * 0.75), ctr = [bx.cx, y1 + r / 3, bx.cz];
          drawFaces(c, P, [
            { p: [[x0, y1, z0], [x1, y1, z0], [x1, y1 + r, zc], [x0, y1 + r, zc]], col, ctr },
            { p: [[x1, y1, z1], [x0, y1, z1], [x0, y1 + r, zc], [x1, y1 + r, zc]], col, ctr },
            { p: [[x0, y1, z1], [x0, y1, z0], [x0, y1 + r, zc]], col: look.pal[1], ctr },
            { p: [[x1, y1, z0], [x1, y1, z1], [x1, y1 + r, zc]], col: look.pal[1], ctr }
          ], { fog: o.fog });
        }
      } });
    }
  }
  function streets(c, P, col = '#3a2e36') {
    for (let gx = -15; gx <= 15; gx += 5) face(c, P, [[gx * 150 - 26, 0.5, -900], [gx * 150 + 26, 0.5, -900], [gx * 150 + 26, 0.5, 2700], [gx * 150 - 26, 0.5, 2700]], flat(c, P, [deep(col, 0.3), col, light(col, 0.2)]));
    for (let gz = -4; gz <= 16; gz += 4) face(c, P, [[-2300, 0.6, gz * 150 - 22], [2300, 0.6, gz * 150 - 22], [2300, 0.6, gz * 150 + 22], [-2300, 0.6, gz * 150 + 22]], flat(c, P, [deep(col, 0.3), col, light(col, 0.2)]));
  }
  // The Shadow Station: a black hall with a spire and horns, grown by u, violet light in its slits.
  function stationItems(items, c, P, u, t, o = {}) {
    if (u <= 0) return;
    const [sx, , sz] = o.at || SS, wob = 1 + 0.02 * sin(t * 3);
    const xf = p => [p[0], p[1] * u * wob, p[2]];
    const fc = [];
    boxFaces([sx - 170, sx + 170, 0, 70, sz - 90, sz + 90], '#1e1230', { xf, em: 0.18, emc: vio, er: 120 }, fc);
    boxFaces([sx - 52, sx + 52, 70, 210, sz - 52, sz + 52], '#22163a', { xf, em: 0.25, emc: vio, er: 70 }, fc);
    const ctr = xf([sx, 200, sz]), apex = xf([sx, 420, sz]);
    const T = [[sx - 52, 210, sz - 52], [sx + 52, 210, sz - 52], [sx + 52, 210, sz + 52], [sx - 52, 210, sz + 52]].map(xf);
    for (let i = 0; i < 4; i++) fc.push({ p: [T[i], T[(i + 1) % 4], apex], col: '#2a1a44', ctr });
    for (const [hx, hz] of [[-170, -90], [170, -90], [-170, 90], [170, 90]]) {
      const b0 = [[sx + hx - 22 * sign2(hx), 70, sz + hz], [sx + hx, 70, sz + hz - 22 * sign2(hz)], [sx + hx, 70, sz + hz]].map(xf), top = xf([sx + hx * 1.25, 200, sz + hz * 1.2]);
      fc.push({ p: [b0[0], b0[1], top], col: '#1a1028', ctr }, { p: [b0[1], b0[2], top], col: '#1a1028', ctr }, { p: [b0[2], b0[0], top], col: '#1a1028', ctr });
    }
    items.push({ d: depthKey(P, [sx, 100, sz]) + (o.bias || 0), draw: () => {
      drawFaces(c, P, fc, { k: 0.55, rim: vioH, fog: o.fog });
      const ap = P.proj(apex), bs = P.proj(xf([sx, 30, sz]));
      add(c, () => {
        for (const tp of T) { const q = P.proj(tp); if (q && ap) line(c, [q, ap], rgba(vio, 0.5), 2); }
        if (ap) glow(c, ap[0], ap[1], P.f * 80 / max(50, ap[2]), vioH, 0.7);
        if (bs) glow(c, bs[0], bs[1], P.f * 520 / max(50, bs[2]), vio, 0.32 * u);
      });
    } });
  }
  const sign2 = v => v < 0 ? -1 : 1;
  // Darkness spreading over the ground from the station out to radius R, and the cracks it opens.
  function shadowMist(c, P, R, t, a = 1) {
    if (R <= 0 || a <= 0) return;
    c.save(); c.globalAlpha *= a; c.beginPath();
    for (let i = 0; i < 150; i++) {
      const an = noise(i + 1200) * tau + t * 0.05 * (noise(i + 1203) - 0.5), r = Math.sqrt(noise(i + 1201)) * R, p = [SS[0] + cos(an) * r, 2, SS[2] + sin(an) * r];
      const q = P.proj(p);
      if (!q) continue;
      const rr = P.f * (70 + 90 * noise(i + 1202)) / q[2];
      if (rr < 0.8) continue;
      c.moveTo(q[0] + rr, q[1]); c.ellipse(q[0], q[1], rr, rr * 0.32, 0, 0, tau);
    }
    c.fillStyle = rgba('#140a20', 0.34); c.fill();
    c.restore();
    add(c, () => {
      for (let k = 0; k < 10; k++) {
        const an = k * tau / 10 + 0.3 * noise(k + 1300), pts = [];
        for (let q = 0; q <= 8; q++) { const r = R * 0.9 * q / 8; pts.push([SS[0] + cos(an + 0.15 * sin(q * 2.1 + k)) * r, 1.5, SS[2] + sin(an + 0.15 * sin(q * 2.1 + k)) * r]); }
        const s = projAll(P, pts);
        if (s) line(c, s, rgba(vio, 0.4 * a), 1.6);
      }
    });
  }

  // ================================= ACT 1: Departure (49 s) =================================
  // A small town at dusk; a black station rises out of the ground at its edge and its darkness creeps down the streets;
  // Kuros pour off a black train and people's grief rises like smoke into the station's spire; a rainbow track draws
  // itself across the sky and only one young man looks up; the Ressha comes down it to a platform of light, the
  // Conductor leans out and Ticket calls the boarding; five friends run up a stair of light and the ticket gets its
  // first punch; inside the carriage are six seats, one with a blank number; the ToQ Changer takes its Ressha and the gate
  // flips; a little train runs a ring of track round each of the five and leaves the suit; their lights board the key and
  // its headlamps come on.
  const bez3 = (A, B, C, D, u) => { const v = 1 - u; return [0, 1, 2].map(i => v * v * v * A[i] + 3 * v * v * u * B[i] + 3 * v * u * u * C[i] + u * u * u * D[i]); };
  const PZ = 900, PY = 260, LEN1 = 3800;
  const RLA = [-2800, 1100, 1900], RLB = [-1300, 820, 300], RLC = [-500, PY, PZ], RLD = [200, PY, PZ];
  const RL = s => s <= LEN1 ? bez3(RLA, RLB, RLC, RLD, clamp(s / LEN1, 0, 1)) : [200 + (s - LEN1), PY, PZ];
  const STOP1 = LEN1 + 480;
  // the platform of light beside the end of the line
  function platformItems(items, c, P, a = 1, lamps = 1) {
    const fc = boxFaces([150, 790, PY - 26, PY + 10, PZ + 22, PZ + 76], '#cfc4f4', { top: '#f6f2ff', a: 0.92 * a });
    items.push({ d: depthKey(P, [470, PY, PZ + 49]), draw: () => {
      drawFaces(c, P, fc, { k: 1.05 });
      add(c, () => {
        seg(c, P, [150, PY + 10, PZ + 22], [790, PY + 10, PZ + 22], rgba(white, 0.7 * a), 2);
        for (let j = 0; j < 5; j++) seg(c, P, [160, PY + 10.2, PZ + 26 + j * 10], [780, PY + 10.2, PZ + 26 + j * 10], rgba(BED[j], 0.22 * a), 1.2);
        for (const x of [210, 370, 530, 690]) {
          seg(c, P, [x, PY + 10, PZ + 70], [x, PY + 74, PZ + 70], rgba('#e8e0ff', 0.7 * a), 2);
          const q = P.proj([x, PY + 74, PZ + 70]);
          if (q) glow(c, q[0], q[1], P.f * 60 / q[2], '#fff0d8', 0.8 * a * lamps);
        }
      });
    } });
  }
  // a speech bubble
  function bubble(c, x, y, text, size, a = 1) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; c.font = '900 ' + size + 'px monospace';
    const w = text.length * size * 0.62 + size, h = size * 1.6;
    poly(c, [[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y], [x + size * 0.4, y], [x, y + size * 0.6], [x - size * 0.2, y], [x - w / 2, y]], fade(c, 0, y - h, 0, y, '#ffffff', '#fff6e6', '#f0dcc0'), '#3a2a4a', 2.5);
    label(c, x, y - h * 0.3, text, size, '#2a1a3a');
    c.restore();
  }
  const FOLK = ['#6a5a6a', '#5a6a7a', '#7a6a5a', '#5a5048', '#6a6070', '#4e5a64'];

  function scTown(b, c, t, S) {
    const { X, Y } = S, u = phase(t, 0, 7.5);
    const P = aim([lerp(-1050, -760, u), lerp(250, 200, u), lerp(-860, -560, u)], [SS[0] - 120, 70, SS[2] - 140], 0, { f: S.f });
    SUN = unit([-0.6, 0.45, -0.5]);
    const sky = skyMix('gold', 'dusk', 0.2 * u);
    skyBack(b, X, Y, P, sky, { sun: [-0.2, 0.035], sunC: '#ffb870', clouds: 0.9, drift: t * 8 });
    ground(b, P, ['#3a2838', '#8a5a5a', '#e8a07a']);
    streets(b, P);
    const grow = rise(t, 1.2, 5.6), R = 1250 * rise(t, 2.2, 7.5);
    shadowMist(b, P, R, t);
    const items = [];
    houseItems(items, b, P, X, Y, { R, lit: 0.35 + 0.3 * u, t, fog: ['#e8a07a', 1400, 5200] });
    stationItems(items, b, P, grow, t, { fog: ['#c88a80', 2600, 7000] });
    paint(items);
    haze(b, X, P, '#ffb48a', 0.45, 150);
    // dust kicked up as it rises
    if (grow > 0 && grow < 1) { const q = P.proj([SS[0], 10, SS[2]]); if (q) puffsAt(c, q, P.f * 260 / q[2], grow, 1400); }
    motes(c, X, Y, t, 50, '#ffd8b0', 0.3, 10, 0.6);
  }
  function puffsAt(c, q, r, u, seed) {
    c.save(); c.globalAlpha *= 1 - u;
    for (let i = 0; i < 12; i++) { const an = noise(i + seed) * PI + PI, d = r * (0.3 + u * (0.6 + noise(i + seed + 1))); disc(c, q[0] + cos(an) * d, q[1] + sin(an) * d * 0.25, r * (0.18 + 0.2 * u), rgba('#5a4a5a', 0.35)); }
    c.restore();
  }
  const SHP = s => [SS[0] - 1200 + s, 0, SS[2] - 160];
  function scKuros(b, c, t, S) {
    const { X, Y } = S, u = phase(t, 7.5, 13);
    const P = aim([SS[0] - 300 + 50 * u, 26, SS[2] - 430], [SS[0] - 150 + 40 * u, 40, SS[2] - 170], 0.01 * sin(t * 0.8), { f: S.f });
    SUN = unit([-0.6, 0.4, -0.5]);
    const sky = skyMix('gold', 'dusk', 0.45 + 0.3 * u);
    skyBack(b, X, Y, P, sky, { sun: [-0.4, 0.02], sunC: '#ff9a70', clouds: 0.6, drift: t * 8 });
    ground(b, P, ['#1a1220', '#4a3040', '#a06a6a']);
    shadowMist(b, P, 1300, t);
    const items = [], fog = [sky[2], 1500, 6000];
    houseItems(items, b, P, X, Y, { R: 1300, lit: 0.6, t, fog, clear: [SS[0] - 280, SS[2] - 420, 260] });
    stationItems(items, b, P, 1, t, { fog });
    trackItems(items, b, P, SHP, { s0: 300, s1: 2200, bed: ['#22162e', '#2a1a3a', '#22162e'], bedA: 0.95, rail: '#7a6a9a', railD: '#08060c', sleeper: '#3a2e46', glowA: 0.02, fog });
    items.push({ d: depthKey(P, [SS[0] - 300, 6, SS[2] - 108]) + 30, draw: () => drawFaces(b, P, boxFaces([SS[0] - 760, SS[0] + 160, 0, 13, SS[2] - 230, SS[2] - 182], '#2a2232', { top: '#3a3040' }), { fog }) });
    const tr = trainItems(items, b, P, { path: SHP, s: 1260, n: 3, dark: true, cols: ['#1c1428', '#241a32'], fog });
    // Kuros stepping off and filing out, staggered
    for (let j = 0; j < 10; j++) {
      const te = 8.0 + j * 0.3, wk = phase(t, te + 0.3, te + 4.6), x = SS[0] - 60 - j * 34 + 10 * noise(j + 1500), z = SS[2] - 190 - 110 * wk;
      if (t < te) continue;
      items.push({ d: depthKey(P, [x, 8, z]) - 5, draw: () => figAt(c, P, [x, 13, z], { kind: 'kuro', a: rise(t, te, te + 0.4), step: wk > 0 && wk < 1 ? sin(t * 9 + j) : 0, bow: 0.3 }) });
    }
    paint(items);
    headlamps(c, P, tr, 0, vioH, 0.7);
    // the townspeople in front, heads down, their grief rising into the spire
    const apex = P.proj([SS[0], 420, SS[2]]);
    const near = [[SS[0] - 330, SS[2] - 372, 0], [SS[0] - 262, SS[2] - 362, 1], [SS[0] - 214, SS[2] - 380, 2]];
    for (const [x, z, i] of near) {
      const hp = figAt(c, P, [x, 0, z], { kind: 'folk', col: FOLK[i], bow: 1, hair: '#2a2420', a: 1 });
      if (hp) grief(c, hp.head, apex, t, rise(t, 8.5, 10), 1600 + i * 7);
    }
    haze(b, X, P, '#6a3a5a', 0.4, 120);
    motes(c, X, Y, t, 70, '#9a6ac8', 0.25, 30, 0.4);
  }
  function scLookUp(b, c, t, S) {
    const { X, Y } = S, u = phase(t, 13, 19);
    const P = aim([60, 12, -300], [lerp(-260, -60, u), lerp(260, 330, u), 600], 0, { f: S.f });
    SUN = unit([-0.6, 0.45, -0.5]);
    const sky = skyMix('gold', 'dusk', 0.5 + 0.25 * u);
    skyBack(b, X, Y, P, sky, { sun: [-0.5, 0.02], sunC: '#ff9a70', clouds: 0.7, drift: t * 8, stars: 0.15 * u });
    ground(b, P, ['#2a1e2c', '#6a4a52', '#c08070']);
    streets(b, P);
    shadowMist(b, P, 1350, t, 0.8);
    const items = [], fog = [sky[2], 2600, 9000], s1 = (LEN1 + 500) * rise(t, 13.4, 18.6);
    houseItems(items, b, P, X, Y, { R: 1350, lit: 0.7, t, fog: [sky[2], 1400, 5000] });
    stationItems(items, b, P, 1, t, { fog: [sky[2], 1400, 5000] });
    trackItems(items, b, P, RL, { s1, fog, step: 14, halo: 1, glowA: 0.2 });
    // people walk by with their heads down; one stops and looks up
    for (let j = 0; j < 6; j++) {
      const z = -200 + 34 * j + 12 * noise(j + 1700), dir = j % 2 ? 1 : -1, x = dir * (-150 + frac(noise(j + 1701) + t * 0.05) * 300);
      items.push({ d: depthKey(P, [x, 8, z]), draw: () => figAt(c, P, [x, 0, z], { kind: 'folk', col: FOLK[j], bow: 0.9, step: sin(t * 7 + j), face: dir }) });
    }
    const look = rise(t, 14.4, 15.6), rx = lerp(-10, 44, rise(t, 13, 14.2));
    items.push({ d: depthKey(P, [rx, 8, -232]), draw: () => figAt(c, P, [rx, 0, -232], { i: RED, step: t < 14.2 ? sin(t * 7) : 0, up: look, armR: look > 0.2 ? [-20 * look, -32 * look] : null }) });
    paint(items);
    railEdge(c, P, RL, s1, t, rise(t, 13.4, 13.8) * (1 - rise(t, 18.4, 19)));
    haze(b, X, P, '#8a5a7a', 0.35, 120);
  }
  function scArrive(b, c, t, S) {
    const { X, Y } = S, u = phase(t, 19, 24), arr = phase(t, 19, 22.4), sF = lerp(LEN1 - 900, STOP1, 1 - Math.pow(1 - arr, 3));
    const P = aim([lerp(640, 600, u), PY + 34, PZ + 170], [lerp(420, 520, u), PY + 30, PZ], 0, { f: S.f });
    SUN = unit([-0.6, 0.45, 0.6]);
    const sky = skyMix('dusk', 'sunset', 0.2);
    skyBack(b, X, Y, P, sky, { sun: [-1.9, 0.03], sunC: '#ff9a70', clouds: 0.9, cloudAz: -2.6, drift: t * 8, stars: 0.2 });
    ground(b, P, ['#1a1220', '#4a3040', '#a06a6a']);
    const items = [], fog = [sky[2], 1500, 7000];
    houseItems(items, b, P, X, Y, { R: 1350, lit: 0.8, t, fog });
    trackItems(items, b, P, RL, { s0: LEN1 - 1500, s1: LEN1 + 700, fog, step: 12 });
    platformItems(items, b, P);
    const tr = trainItems(items, b, P, { path: RL, s: sF, n: 5, fog: [sky[2], 2500, 9000] });
    paint(items);
    headlamps(c, P, tr, 0.5, '#fff2d0', 1, at3(frameAt(RL, sF), 0, 8, 300));
    // brake sparks
    const br = gate(t, 21.2, 21.5, 22.2, 22.6);
    if (br > 0) add(c, () => { for (let j = 0; j < 5; j++) { const F = frameAt(RL, sF - 20 - j * 128), q = P.proj(at3(F, 15, 2)); if (q) for (let i = 0; i < 8; i++) { const v = frac(noise(i + j * 9 + 1800) + t * 3); disc(c, q[0] - 40 * v * P.f / q[2], q[1] - 20 * v * sin(i), 1.5, rgba('#ffd080', br * (1 - v))); } } });
    // the Conductor leans out of the lead car's door; Ticket calls the boarding
    const lean = rise(t, 22.2, 22.9), F = frameAt(RL, sF - 34), dp = at3(F, 16 + 8 * lean, 6);
    if (lean > 0) {
      const shout = t > 22.9 && t < 24 && frac(t * 3) < 0.6;
      const pt = figAt(c, P, dp, { kind: 'conductor', a: lean, ticket: true, shout, armL: [30, -40], armR: [20, 50] });
      if (pt && t > 22.9) bubble(c, pt.handL[0] - 10, pt.handL[1] - 52, 'ALL ABOARD!', S.wide ? 26 : 22, rise(t, 22.9, 23.2));
    }
    motes(c, X, Y, t, 60, '#ffe0f0', 0.3, 60, 0.4);
  }
  const SB = [300, 0, 1330], STP = [300, PY + 10, PZ + 72];
  function scStair(b, c, t, S) {
    const { X, Y } = S, u = phase(t, 24, 26.8);
    const P = aim([250 + 30 * u, 16 + 30 * u, 1420 - 20 * u], [300, lerp(110, 170, u), 1000], 0, { f: S.f });
    SUN = unit([-0.6, 0.45, 0.6]);
    const sky = skyMix('dusk', 'sunset', 0.3);
    skyBack(b, X, Y, P, sky, { sun: [-1.9, 0.03], sunC: '#ff9a70', clouds: 0.9, cloudAz: -2.6, stars: 0.25 });
    ground(b, P, ['#1a1220', '#4a3040', '#a06a6a']);
    streets(b, P, '#2e2430');
    const items = [], fog = [sky[2], 1500, 6000];
    houseItems(items, b, P, X, Y, { R: 1350, lit: 0.8, t, fog });
    trackItems(items, b, P, RL, { s0: LEN1 - 300, s1: LEN1 + 900, fog, step: 12 });
    const tr = trainItems(items, b, P, { path: RL, s: STOP1, n: 5, fog });
    platformItems(items, b, P);
    for (let k = 0; k < 26; k++) {
      const a = rise(t, 23.9 + k * 0.03, 24.2 + k * 0.03), p0 = mix3(SB, STP, k / 26), p1 = mix3(SB, STP, (k + 1) / 26);
      if (a <= 0) continue;
      const fc = boxFaces([p0[0] - 26, p0[0] + 26, p0[1] - 2, p1[1], min(p0[2], p1[2]), max(p0[2], p1[2])], BED[k % 5], { top: '#f6f2ff', a: 0.9 * a });
      items.push({ d: depthKey(P, p0), draw: () => { drawFaces(c, P, fc, { k: 1.1 }); const q0 = P.proj([p1[0] - 26, p1[1], p1[2]]), q1 = P.proj([p1[0] + 26, p1[1], p1[2]]); if (q0 && q1) add(c, () => line(c, [q0, q1], rgba(BED[k % 5], 0.8 * a), 3)); } });
    }
    for (let j = 0; j < 5; j++) {
      const i = [RED, 0, 1, 3, 4][j], uu = rise(t, 24.0 + j * 0.16, 26.9) * 0.97, p = mix3(SB, STP, uu), x = p[0] + (j - 2) * 9, z = p[2] + 22 * (1 - uu) + 6;
      items.push({ d: depthKey(P, [x, p[1] + 8, z]) - 2, draw: () => figAt(c, P, [x, p[1] + 1, z], { i, step: sin(t * 14 + j * 1.3), face: -1 }) });
    }
    paint(items);
    headlamps(c, P, tr, 0, '#fff2d0', 0.9);
    motes(c, X, Y, t, 60, '#ffe0f0', 0.3, 60, 0.4);
  }
  // the ticket flips into a hand and gets its first punch
  function scTicket(b, c, t, S, holes, from = 26.8, punchAt = 28.0, hand = SKIN) {
    const { X, Y } = S;
    full(b, X, Y, fade(b, 0, -Y, 0, Y, '#2a2050', '#6a3a6a', '#2a1828'));
    add(b, () => { for (let i = 0; i < 36; i++) { const bx = (noise(i + 1900) - 0.5) * X * 2.4 + 30 * sin(t * 0.3 + i), by = (noise(i + 1901) - 0.5) * Y * 2.2, r = 40 + 80 * noise(i + 1902); glow(b, bx, by, r, i % 3 ? '#ffd8a0' : BED[i % 5], 0.35); } });
    const tu = rise(t, from, from + 1.0), sc = S.wide ? 1.6 : 1.45, ang = lerp(0.8, -0.08, tu);
    const pos = curve([X * 0.95, -Y * 1.0], [X * 0.5, -Y * 0.7], [-X * 0.02, -Y * 0.02], tu);
    // the hand from below
    limb(c, [-X * 0.15, Y * 1.4], [pos[0] - 120 * sc, pos[1] + 60 * sc], 140 * sc * 0.6, 110 * sc * 0.6, tri(hand === SKIN ? TEAM[RED].civ : hand, 0.35, 0.6));
    disc(c, pos[0] - 120 * sc, pos[1] + 40 * sc, 44 * sc, fade(c, pos[0] - 160 * sc, pos[1], pos[0] - 80 * sc, pos[1] + 80 * sc, light(hand, 0.3), hand, deep(hand, 0.35)));
    ticket(c, pos[0], pos[1], sc, ang, { holes, flip: cos((1 - tu) * PI * 3), glow: 0.1 });
    limb(c, [pos[0] - 150 * sc, pos[1] + 50 * sc], [pos[0] - 110 * sc, pos[1] - 10 * sc], 26 * sc, 20 * sc, tri(hand, 0.3, 0.35));
    // the punch comes in from the right and closes on the hole
    const which = holes[1] < 0.5 ? 0 : holes[2] < 0.5 ? 1 : 2, hp = [[108, 38], [79, 38], HOLE3][which];
    const target = ticketPt(pos[0], pos[1], sc, ang, hp), pu = rise(t, punchAt - 0.5, punchAt), out = rise(t, punchAt + 0.5, punchAt + 1.0);
    const close = gate(t, punchAt, punchAt + 0.12, punchAt + 0.3, punchAt + 0.55);
    punch(c, target[0] + X * 1.3 * (1 - pu) + X * 1.3 * out, target[1] - 10, sc * 1.1, close, -0.15);
    chad(c, target, phase(t, punchAt + 0.12, punchAt + 1.2), sc);
    const pop = gate(t, punchAt + 0.1, punchAt + 0.15, punchAt + 0.3, punchAt + 0.9);
    if (pop > 0) add(c, () => { glow(c, target[0], target[1], 120 * sc, warm, pop); ring(c, target[0], target[1], 20 + 80 * phase(t, punchAt + 0.1, punchAt + 0.9), rgba(white, 0.6 * pop), 2); });
  }
  // inside the carriage: six seats, five friends, one blank number
  const SEATZ = [42, 86, 130];
  function inFace(p, col, out, em = 0, emc = null) { return { p, col, ctr: addv(cen3(p), out, 500), em, emc, er: 30 }; }
  function scCarriage(b, c, t, S) {
    const { X, Y } = S, bump = 0.4 * sin(t * 9) * sin(t * 2.3);
    const P = aim([-1 + 1.5 * sin(t * 0.7), 21 + bump, 3], [1.5, 16, 180], 0.012 * sin(t * 1.3), { f: S.f * 0.8, near: 1 });
    SUN = unit([0.3, 0.8, -0.2]);
    full(b, X, Y, '#120c18');
    b.save(); b.rotate(P.roll); c.save(); c.rotate(P.roll);
    const W = 21, H = 36, Z = 180, wb = [15, 30], fc = [];
    fc.push(inFace([[-W, 0, 0], [W, 0, 0], [W, 0, Z], [-W, 0, Z]], '#5a4440', [0, -1, 0]));
    fc.push(inFace([[-W, H, 0], [W, H, 0], [W, H, Z], [-W, H, Z]], '#efe6d6', [0, 1, 0]));
    fc.push(inFace([[-W, 0, Z], [W, 0, Z], [W, H, Z], [-W, H, Z]], '#d8cfc0', [0, 0, 1]));
    for (const sx of [-1, 1]) {
      fc.push(inFace([[sx * W, 0, 0], [sx * W, 0, Z], [sx * W, wb[0], Z], [sx * W, wb[0], 0]], '#cfc4b2', [sx, 0, 0]));
      fc.push(inFace([[sx * W, wb[1], 0], [sx * W, wb[1], Z], [sx * W, H, Z], [sx * W, H, 0]], '#e4dccc', [sx, 0, 0]));
    }
    drawFaces(b, P, fc);
    // windows: the sky outside, sliding past
    const wins = [];
    for (const sx of [-1, 1]) for (let k = 0; k < 5; k++) { const z0 = 8 + k * 35, z1 = z0 + 27; wins.push({ sx, z0, z1, q: projAll(P, [[sx * W, wb[0], z0], [sx * W, wb[0], z1], [sx * W, wb[1], z1], [sx * W, wb[1], z0]], 4) }); }
    b.save(); b.beginPath();
    for (const w of wins) if (w.q) { b.moveTo(...w.q[0]); for (const q of w.q.slice(1)) b.lineTo(q[0], q[1]); b.closePath(); }
    b.clip();
    b.fillStyle = fade(b, 0, -Y * 0.6, 0, Y * 0.4, '#3a3a7a', '#e0708a', '#ffcf8a'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    const vp = P.proj([0, 18, 900]) || [0, 0];
    b.fillStyle = rgba('#ffe0d0', 0.35); b.beginPath();
    for (let i = 0; i < 70; i++) {
      const sd = i % 2 ? 1 : -1, uu = frac(noise(i + 2000) + t * (0.35 + 0.4 * noise(i + 2001))), y = vp[1] + (noise(i + 2002) - 0.45) * Y * 0.6;
      const x = vp[0] + sd * (40 + uu * uu * X * 1.8), r = 14 + 80 * uu * noise(i + 2003);
      b.moveTo(x + r * 2, y); b.ellipse(x, y, r * 2, r * 0.6, 0, 0, tau);
    }
    b.fill();
    b.restore();
    for (const w of wins) if (w.q) { line(b, [...w.q, w.q[0]], '#8a7a6a', 3); add(b, () => glow(b, (w.q[0][0] + w.q[2][0]) / 2, (w.q[0][1] + w.q[2][1]) / 2, 140, '#ffb890', 0.16)); }
    add(b, () => { for (let z = 20; z < Z; z += 30) { const q = P.proj([0, H - 1, z]); if (q) glow(b, q[0], q[1], P.f * 14 / q[2], '#fff2d8', 0.6); } });
    // seats, the five friends and the blank number
    const items = [];
    const who = [[-1, 0, RED], [-1, 1, 0], [-1, 2, 1], [1, 0, -1], [1, 1, 3], [1, 2, 4]];
    for (const [sx, k, i] of who) {
      const z = SEATZ[k], fcs = [];
      boxFaces([sx > 0 ? 6 : -W + 1, sx > 0 ? W - 1 : -6, 0, 9, z - 17, z + 17], green, { top: light(green, 0.15) }, fcs);
      boxFaces([sx > 0 ? W - 5 : -W + 1, sx > 0 ? W - 1 : -W + 5, 9, 27, z - 17, z + 17], green, { top: light(green, 0.2) }, fcs);
      items.push({ d: depthKey(P, [sx * 14, 10, z]) + 2, draw: () => drawFaces(c, P, fcs, { k: 1 }) });
      if (i >= 0) items.push({ d: depthKey(P, [sx * 14, 10, z]), draw: () => figAt(c, P, [sx * 12, 0, z], { i, sit: 1, face: -sx, bow: 0.1 + 0.1 * sin(t * 2 + k), armL: [6, 60], armR: [6, 60] }, 22) });
      const pq = projAll(P, [[sx * (W - 0.3), 30.5, z - 6], [sx * (W - 0.3), 30.5, z + 6], [sx * (W - 0.3), 34.5, z + 6], [sx * (W - 0.3), 34.5, z - 6]], 4), num = i < 0 ? '' : String([1, 2, 3, 4, 5][[RED, 0, 1, 3, 4].indexOf(i)]);
      if (pq) items.push({ d: -1, draw: () => {
        poly(c, pq, i < 0 ? '#9a9aa6' : '#fbf7ee', '#4a4a5a', 1.5);
        const cx = (pq[0][0] + pq[2][0]) / 2, cy = (pq[0][1] + pq[2][1]) / 2, hgt = abs(pq[2][1] - pq[0][1]);
        if (num) label(c, cx, cy + hgt * 0.32, num, max(8, hgt * 0.9), TEAM[i].c);
        else add(c, () => glow(c, cx, cy, hgt * 2, white, 0.15 + 0.1 * sin(t * 3)));
      } });
    }
    paint(items);
    b.restore(); c.restore();
  }
  function scChanger(b, c, t, S) {
    const { X, Y } = S;
    full(b, X, Y, fade(b, 0, -Y, 0, Y, '#1c1236', '#2a1a48', '#0c0818'));
    add(b, () => {
      for (let i = 0; i < 30; i++) {
        const an = i * tau / 30 + t * 0.08, w = 0.05 + 0.03 * noise(i + 2100);
        poly(b, [[0, 0], polar(0, 0, an - w, X * 2.2), polar(0, 0, an + w, X * 2.2)], rgba(BED[i % 5], 0.07 + 0.08 * rise(t, 35.2, 36)));
      }
      glow(b, 0, 0, X * 0.9, '#6a4aaa', 0.4);
    });
    motes(c, X, Y, t, 90, '#ffe8c8', 0.35, 2200, 1.2);
    const s = S.wide ? 1.35 : 1.05, ins = rise(t, 33.3, 34.6), flap = rise(t, 34.9, 35.5), lit = rise(t, 35.3, 36.3);
    changer(c, X * 0.08, Y * 0.1, s, t, ins, flap, lit);
    const cap = rise(t, 35.5, 36.1) * (1 - rise(t, 36.7, 37));
    if (cap > 0) { c.save(); c.globalAlpha *= cap; label(c, 0, -Y * 0.6, 'TOKKYU CHANGE!', S.wide ? 64 : 46, white); c.restore(); add(c, () => glow(c, 0, -Y * 0.62, 400, warm, 0.25 * cap)); }
  }
  // the five on the platform; a little train runs a ring of track round each and leaves the suit
  const changeT = j => 37.4 + ORDER.indexOf(j) * 0.95 + (j === RED ? 0.3 : 0);
  function ringTrack(c, cx, cy, s, u, j, half) {
    const rx = 66 * s, ry = 15 * s, a0 = half > 0 ? 0 : PI, a1 = half > 0 ? PI : tau, col = TEAM[j].g, al = gate(u, 0, 0.12, 0.85, 1);
    if (al <= 0) return;
    add(c, () => {
      c.save(); c.globalAlpha *= al;
      for (const d of [-5, 5]) { c.beginPath(); c.ellipse(cx, cy, rx + d * s, ry + d * s * 0.25, 0, a0, a1); c.strokeStyle = rgba(white, 0.8); c.lineWidth = max(1, 2 * s); c.stroke(); }
      c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, a0, a1); c.strokeStyle = rgba(col, 0.6); c.lineWidth = max(2, 12 * s); c.stroke();
      for (let k = 0; k < 18; k++) { const an = k * tau / 18; if ((half > 0) !== (sin(an) > 0)) continue; line(c, [[cx + cos(an) * (rx - 9 * s), cy + sin(an) * (ry - 2 * s)], [cx + cos(an) * (rx + 9 * s), cy + sin(an) * (ry + 2 * s)]], rgba(white, 0.7), max(1, 2 * s)); }
      // the little train, three cars, once round
      const th = PI * 0.5 + u * tau * 1.1;
      for (let q = 0; q < 3; q++) {
        const an = th - q * 0.42;
        if ((half > 0) !== (sin(an) > 0)) continue;
        const p = [cx + cos(an) * rx, cy + sin(an) * ry - 6 * s], dr = atan2(cos(an) * ry, -sin(an) * rx);
        c.save(); c.translate(...p); c.rotate(dr); const z = 0.75 + 0.25 * sin(an);
        poly(c, [[-15 * s * z, -7 * s * z], [15 * s * z, -7 * s * z], [17 * s * z, 6 * s * z], [-15 * s * z, 6 * s * z]], fade(c, 0, -7 * s, 0, 6 * s, light(TEAM[j].c, 0.4), TEAM[j].c, deep(TEAM[j].c, 0.5)));
        box(c, -12 * s * z, -4 * s * z, 24 * s * z, 3 * s * z, rgba(white, 0.9));
        if (q === 0) glow(c, 16 * s * z, 2 * s, 18 * s, '#fff2c0', 0.9);
        c.restore();
      }
      c.restore();
    });
  }
  function scChange(b, c, t, S, trainS = STOP1) {
    const { X, Y } = S, board = phase(t, 43, 49);
    const back = S.wide ? 116 : 168, P = aim([430, PY + 25 + (S.wide ? 0 : 6), PZ + back - 8 * board], [430, PY + 23 + 4 * board, PZ + 30], 0, { f: S.f * 0.95 });
    SUN = unit([-0.6, 0.45, 0.6]);
    const sky = skyMix('sunset', 'violet', 0.3 + 0.3 * board);
    skyBack(b, X, Y, P, sky, { sun: [-2.2, 0.0], sunC: '#ff8a70', clouds: 0.8, cloudAz: -2.8, drift: t * 8, stars: 0.4 });
    ground(b, P, ['#120c18', '#3a2638', '#8a5a6a']);
    const items = [], fog = [sky[2], 1800, 8000];
    houseItems(items, b, P, X, Y, { R: 1350, lit: 0.9, t, fog });
    trackItems(items, b, P, RL, { s0: LEN1 - 600, s1: LEN1 + 800, fog, step: 12 });
    const tr = trainItems(items, b, P, { path: RL, s: trainS, n: 5 });
    platformItems(items, b, P);
    paint(items);
    headlamps(c, P, tr, 0, '#fff2d0', 0.9);
    const pts = [];
    for (let j = 0; j < 5; j++) {
      const p = [474 - j * 22, PY + 10, PZ + 50], q = P.proj(p);
      if (!q) { pts.push(null); continue; }
      const s = P.f * PH / q[2] / 200, tj = changeT(j), u = phase(t, tj, tj + 1.3), suit = rise(t, tj + 0.55, tj + 1.05);
      const fly = rise(t, 43.6 + j * 0.15, 44.6 + j * 0.15);
      const cy = q[1] - 105 * s;
      ringTrack(c, q[0], cy, s, u, j, -1);
      figure(c, q[0], q[1], s, { i: j, suit, a: 1 - fly, armR: suit > 0.9 ? [30, -120 * gate(t, tj + 1.05, tj + 1.3, tj + 2.2, tj + 2.8)] : null });
      ringTrack(c, q[0], cy, s, u, j, 1);
      if (suit > 0 && suit < 1) add(c, () => glow(c, q[0], cy, 160 * s, TEAM[j].g, 0.5 * sin(suit * PI)));
      pts.push([q[0], cy - 30 * s]);
    }
    return pts;
  }

  async function charge({ rotor }) {
    const { X, Y, k, place, vector, shoot } = theatre(), rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('toqger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, kz = wide ? 0.42 : 0.5, kHome = wide ? [-X + 170, -Y + 150] : [-X + 120, -Y + 140];
    const S = { X, Y, f: wide ? 660 : 720, wide };
    const cuts = [7.5, 13, 19, 24, 26.8, 29, 33, 37];

    await shoot(49000, safe('Act 1', (b, c, t) => {
      const enter = rise(t, 0, 2.4), kzNow = lerp(rect.width / 240 / k, kz, enter), kp0 = mix(start, kHome, enter);
      const mid = rise(t, 46.4, 47.4), kp = mix(kp0, [0, -Y * 0.05], mid), kzc = lerp(kzNow, wide ? 0.95 : 1.05, mid);
      const shake = gate(t, 1.4, 1.8, 5.2, 5.8) * 3;
      for (const ctx of [b, c]) ctx.translate(sin(t * 53) * shake, cos(t * 47) * shake);
      let pts = null;
      if (t < 7.5) scTown(b, c, t, S);
      else if (t < 13) scKuros(b, c, t, S);
      else if (t < 19) scLookUp(b, c, t, S);
      else if (t < 24) scArrive(b, c, t, S);
      else if (t < 26.8) scStair(b, c, t, S);
      else if (t < 29) scTicket(b, c, t, S, [t > 28.15 ? 1 : 0, 0, 0]);
      else if (t < 33) scCarriage(b, c, t, S);
      else if (t < 37) scChanger(b, c, t, S);
      else pts = scChange(b, c, t, S);
      // soft dips between scenes
      for (const ct of cuts) { const d = gate(t, ct - 0.45, ct - 0.05, ct + 0.05, ct + 0.5); if (d > 0) full(c, X, Y, rgba('#140c1c', 0.75 * d)); }
      // the key: in its corner, a mark lighting as each one changes; the five lights fly in; its headlamps come on
      const lit = TEAM.map((_, j) => rise(t, changeT(j) + 1.0, changeT(j) + 1.4));
      const lamps = rise(t, 47.0, 47.8);
      if (pts) for (let j = 0; j < 5; j++) {
        const fu = phase(t, 43.9 + j * 0.15, 46.2 + j * 0.15);
        if (!pts[j] || fu <= 0 || fu >= 1) continue;
        const to = markAt(...kp, kzc, j), p = curve(pts[j], [lerp(pts[j][0], to[0], 0.4), min(pts[j][1], to[1]) - Y * 0.5], to, ease(fu));
        add(c, () => { glow(c, p[0], p[1], 70, TEAM[j].g, 0.95); disc(c, p[0], p[1], 5, white); for (let q = 1; q < 10; q++) { const pq = curve(pts[j], [lerp(pts[j][0], to[0], 0.4), min(pts[j][1], to[1]) - Y * 0.5], to, ease(max(0, fu - q * 0.02))); disc(c, pq[0], pq[1], 5 - q * 0.4, rgba(TEAM[j].g, 0.6 - q * 0.05)); } });
      }
      keyLight(c, kp, kzc, t, lit, lamps, enter * (1 - rise(t, 48.4, 49)));
      if (lamps > 0) add(c, () => { for (let j = 0; j < 2; j++) { const lp = lampAt(...kp, kzc, j); poly(c, [lp, [lp[0] - Y * 0.5 + j * Y * 0.4, Y * 1.4], [lp[0] + Y * 0.1 + j * Y * 0.4, Y * 1.4]], fade(c, lp[0], lp[1], lp[0], Y, rgba('#fff2c0', 0.35 * lamps), rgba('#fff2c0', 0.1 * lamps), rgba('#fff2c0', 0))); } });
      place(key, kp[0], kp[1], kzc, 0, 1 - rise(t, 48.6, 49));
      const fin = rise(t, 48.1, 49);
      if (fin > 0) { add(c, () => glow(c, kp[0], kp[1], 200 + 2400 * fin, '#fff0d0', fin * 0.8)); full(c, X, Y, rgba(warm, 0.88 * fin)); }
      // the reveal: the first scene opens out of the key's emblem
      if (t < 2.2) {
        const rv = rise(t, 0.3, 2.2), r = lerp(30, hypot(X, Y) * 1.5, rv), ep = emblemAt(...kp0, kzNow);
        c.save(); c.beginPath(); c.rect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6); c.arc(ep[0], ep[1], r, 0, tau, true); c.fillStyle = '#140c1c'; c.fill('evenodd'); c.restore();
      }
    })).finished;
    if (rotor.isConnected && !reduced()) {
      const veil = pageLayer();
      svgEl('rect', { width: '100%', height: '100%', fill: warm }, veil);
      veil.animate([{ opacity: 0.88 }, { opacity: 0.88, offset: 0.5 }, { opacity: 0 }], { duration: 900 }).finished.then(() => veil.remove(), () => veil.remove());
    }
  }

  // ================================= ACT 2: The Line (44 s score) =================================
  // Set pieces, not a chase: the plates ride the Ressha as its front and rear couplers. It leaves the platform on a rail
  // that builds itself ahead as fast as they imagine it; crosses a viaduct over a sea of clouds at sunset; splits into
  // five coloured lines at the switching points, swaps colours for a moment and braids back into one; in a stone tunnel
  // the Shadow Line's black track crosses ours and its train cuts across, and the headlamps clear the smoke; shadow hands
  // wipe out a stretch of rail and the train stops while the five imagine it back one sleeper at a time; the line loops
  // round a giant signal where five lamps light and a sixth stays dark; it stops at a tiny station in a field of flowers,
  // where the ticket gets its second punch; our whistle is answered from somewhere out of sight; and the rails climb into
  // the stars.
  function cloudSea(c, X, Y, P, t, cols, o = {}) {
    const hz = P.horizon + (o.drop || 0);
    if (o.r0) {} else { c.fillStyle = fade(c, 0, hz, 0, Y * 1.8, cols[2], cols[1], cols[0]); c.fillRect(-X * 1.8, hz, X * 3.6, Y * 3.6); }
    for (let r = o.r0 || 0; r < (o.r1 ?? 8); r++) {
      const dep = Math.pow(r / 7, 1.7), y = hz + 4 + dep * Y * 1.5, sz = 24 + 300 * dep, v = (o.v ?? 1) * (0.15 + 2.6 * dep);
      c.beginPath();
      for (let i = 0; i < 15; i++) {
        const x = -X * 1.7 + frac(noise(i + r * 31 + 4000) + t * v * 0.02 * (o.dir || 1)) * X * 3.4, rr = sz * (0.6 + 0.6 * noise(i + r * 31 + 4001));
        c.moveTo(x + rr, y); c.ellipse(x, y, rr, rr * 0.4, 0, 0, tau);
      }
      c.fillStyle = fade(c, 0, y - sz * 0.42, 0, y + sz * 0.4, light(cols[2], 0.3), cols[1], deep(cols[0], 0.15)); c.fill();
    }
  }
  const plateZ = (P, q) => clamp(P.f * 20 / q[2] / 28, 0.3, 4);
  // A train's two couplers on screen.
  function couplers(P, tr) {
    const a = tr.nose && P.proj(tr.nose), b = tr.tail && P.proj(tr.tail);
    return [a ? [a[0], a[1], plateZ(P, a)] : null, b ? [b[0], b[1], plateZ(P, b)] : null];
  }
  const L0 = s => [0, 0, s];
  const L1 = s => { const x = s - 1600; return [x, 0, 260 * sin(x / 2200)]; };
  const laneX = (j, s) => {
    const sp = rise(s, 0, 320) * (1 - rise(s, 1150, 1500)), br = cos(clamp((s - 560) / 480, 0, 1) * PI);
    return (j - 2) * 72 * sp * br;
  };
  const laneY = (j, s) => 26 * sin(clamp((s - 560) / 480, 0, 1) * PI) * (j - 2) / 2;
  const LANES = [0, 1, 2, 3, 4].map(j => s => [laneX(j, s), laneY(j, s), s - 200]);
  const L3 = s => [0, 0, s - 1400], SX = s => [s - 1100, 0, 40];
  const L4 = s => [s - 800, 0, 0];
  const L5 = s => { const th = s / 240 - 1.2; return [240 * cos(th), 0.14 * s, 240 * sin(th)]; };
  const L6 = s => [s - 1200, 0, 0];
  const L8 = s => { const x = s - 900; return [x, x > 0 ? 0.0009 * x * x : 0, 0]; };

  function shot0(b, c, s, S) {   // leaving the platform; the rail builds ahead
    const { X, Y } = S, P = aim([52, 24, -150], [0, 14, 700], 0, { f: S.f });
    SUN = unit([-0.4, 0.4, 0.8]);
    const sky = skyMix('dusk', 'sunset', 0.4);
    skyBack(b, X, Y, P, sky, { sun: [0.05, 0.03], sunC: '#ffa070', clouds: 1, cloudAz: -0.8, drift: s * 10 });
    cloudSea(b, X, Y, P, s, ['#3a2a5a', '#c07a8a', '#ffd0a0'], { drop: 30, v: 0.4, dir: -1 });
    const sF = 90 + 150 * s * s, s1 = sF + 260 + 90 * s, items = [];
    trackItems(items, b, P, L0, { s0: -500, s1, step: 10, halo: 1, fog: [sky[2], 1500, 6000] });
    platformItems2(items, b, P);
    const tr = trainItems(items, b, P, { path: L0, s: sF, n: 5, fog: [sky[2], 1500, 6000] });
    paint(items);
    railEdge(c, P, L0, s1, s, 1, 1.4);
    headlamps(c, P, tr, 0.6, '#fff2d0', 1, L0(s1));
    motes(c, X, Y, s, 60, '#ffe0f0', 0.35, 4100, 2);
    return { P, tr };
  }
  function platformItems2(items, c, P) {
    const fc = boxFaces([26, 90, -30, 10, -420, 160], '#cfc4f4', { top: '#e8e0fa', a: 0.92 });
    items.push({ d: depthKey(P, [58, 0, -100]) + 200, draw: () => {
      drawFaces(c, P, fc, { k: 1.05 });
      add(c, () => { seg(c, P, [26, 10, -420], [26, 10, 160], rgba(white, 0.8), 2); for (let j = 0; j < 5; j++) seg(c, P, [30 + j * 10, 10.2, -420], [30 + j * 10, 10.2, 160], rgba(BED[j], 0.3), 1.5); });
    } });
  }
  function shot1(b, c, s, S) {   // the viaduct over the clouds
    const { X, Y } = S, u = phase(s, 5, 10);
    const P = aim([lerp(300, 240, u), 46, 250], [lerp(-260, -60, u), -10, lerp(-60, 0, u)], 0.02 * sin(s * 0.6), { f: S.f });
    SUN = unit([-0.8, 0.25, -0.2]);
    const sky = skyMix('sunset', 'dusk', 0.2 * u);
    b.save(); b.rotate(P.roll); c.save(); c.rotate(P.roll);
    skyBack(b, X, Y, P, sky, { sun: [-1.62, 0.04], sunC: '#ff9a68', sunR: 44, clouds: 1, cloudAz: -2.4, drift: s * 6 });
    const sea = ['#5a3a6a', '#e08a8a', '#ffd8b0'];
    cloudSea(b, X, Y, P, s, sea, { drop: 30, v: 0.5, dir: -1, r1: 5 });
    const items = [], sF = lerp(200, 2700, Math.pow(u, 1.1)), fog = [sky[2], 1200, 4800];
    for (let x = -2200; x <= 1800; x += 170) {
      const z = 260 * sin(x / 2200), fc = boxFaces([x - 14, x + 14, -420, -12, z - 16, z + 16], '#eadcd0', { top: '#f6eee6' });
      items.push({ d: depthKey(P, [x, -100, z]), draw: () => drawFaces(b, P, fc, { fog }) });
    }
    for (let x = -2200; x < 1800; x += 85) {
      const z0 = 260 * sin(x / 2200), z1 = 260 * sin((x + 85) / 2200);
      const fc = [{ p: [[x, -12, z0 - 30], [x + 85, -12, z1 - 30], [x + 85, -1, z1 - 30], [x, -1, z0 - 30]], col: '#d8cabe', ctr: [x + 42, -6, (z0 + z1) / 2] }, { p: [[x, -12, z0 + 30], [x + 85, -12, z1 + 30], [x + 85, -1, z1 + 30], [x, -1, z0 + 30]], col: '#d8cabe', ctr: [x + 42, -6, (z0 + z1) / 2] }];
      items.push({ d: depthKey(P, [x + 42, -6, z0]) + 3, draw: () => drawFaces(b, P, fc, { fog }) });
    }
    trackItems(items, b, P, L1, { s0: 0, s1: 3600, step: 12, fog });
    const tr = trainItems(items, b, P, { path: L1, s: sF, n: 5, fog });
    paint(items);
    cloudSea(b, X, Y, P, s, sea, { drop: 30, v: 0.5, dir: -1, r0: 5 });
    headlamps(c, P, tr, 0.4, '#fff2d0', 1, L1(sF + 300));
    motes(c, X, Y, s, 40, '#fff0e0', 0.3, 4200, 1.4);
    b.restore(); c.restore();
    return { P, tr, roll: P.roll };
  }
  function shot2(b, c, s, S) {   // switching points: five lines, a colour swap, braided back into one
    const { X, Y } = S, u = phase(s, 10, 16);
    const P = aim([lerp(-330, -200, u), lerp(300, 240, u), lerp(-80, 420, u)], [0, 0, lerp(520, 900, u)], 0, { f: S.f });
    SUN = unit([-0.6, 0.5, -0.3]);
    const sky = skyMix('sunset', 'dusk', 0.3);
    skyBack(b, X, Y, P, sky, {});
    cloudSea(b, X, Y, P, s, ['#4a3a6a', '#d0808a', '#ffd0a8'], { v: 0.3 });
    const items = [], sF = lerp(-200, 2300, u), fog = [sky[2], 1500, 4000];
    for (let j = 0; j < 5; j++) trackItems(items, b, P, LANES[j], { s0: 0, s1: 2000, step: 12, bed: [TEAM[j].c], fog, glowA: 0.3 });
    const sw = gate(s, 12.8, 13.3, 14.2, 14.7);
    const order = [RED, 0, 1, 3, 4], cols = order.map((i, j) => tint(TEAM[i].c, TEAM[order[(j + 2) % 5]].c, sw));
    const sj = order.map((_, j) => sF - j * (CAR.L + CAR.gap));
    const tr = trainItems(items, b, P, { paths: order.map(i => LANES[i]), sj, n: 5, cols, fog });
    paint(items);
    if (sw > 0) add(c, () => { for (const car of tr.cars) { const q = P.proj(car.ctr); if (q) glow(c, q[0], q[1], P.f * 120 / q[2], white, 0.5 * sin(sw * PI)); } });
    headlamps(c, P, tr, 0, '#fff2d0', 0.9);
    return { P, tr };
  }
  function shot3(b, c, s, S) {   // the tunnel where the Shadow Line crosses
    const { X, Y } = S;
    const P = aim([34, 30, 260], [0, 22, -400], 0, { f: S.f });
    SUN = unit([0.2, 0.8, 0.4]);
    full(b, X, Y, '#07050c');
    const items = [], fog = ['#0a0612', 120, 1400];
    // the stone arch rings either side of the crossing
    const ring12 = (z, r) => Array.from({ length: 13 }, (_, i) => { const a = PI * i / 12; return [r * cos(a), 6 + r * sin(a) * 1.05, z]; });
    for (const [z0, z1] of [[-1500, -60], [140, 800]]) for (let z = z0; z < z1; z += 60) {
      const A = ring12(z, 74), B = ring12(z + 60, 74), fc = [];
      for (let i = 0; i < 12; i++) fc.push(inFace([A[i], A[i + 1], B[i + 1], B[i]], i % 3 ? '#3a2e44' : '#30263a', [cos(PI * (i + 0.5) / 12), sin(PI * (i + 0.5) / 12), 0]));
      items.push({ d: depthKey(P, [0, 40, z + 30]) + 60, draw: () => drawFaces(b, P, fc, { fog, k: 0.7 }) });
    }
    face(b, P, [[-80, 0, -1500], [80, 0, -1500], [80, 0, 800], [-80, 0, 800]], '#120c18');
    trackItems(items, b, P, L3, { s0: 0, s1: 2300, step: 12, fog: ['#100818', 200, 1600], bedA: 0.75 });
    trackItems(items, b, P, SX, { s0: 0, s1: 2200, step: 14, bed: ['#22162e', '#2a1a3a', '#22162e'], rail: '#7a6a9a', railD: '#08060c', sleeper: '#3a2e46', glowA: 0.02, fog });
    const sF = 600 + 900 * rise(s, 16, 19.6) + 600 * rise(s, 19.8, 21.2);
    const tr = trainItems(items, b, P, { path: L3, s: sF, n: 5, fog: ['#100818', 300, 1800] });
    const xs = phase(s, 17.5, 18.7);
    const sh = xs > 0 && xs < 1 ? trainItems(items, b, P, { path: SX, s: lerp(-200, 2600, xs), n: 4, dark: true, cols: ['#1c1428', '#241a32'], fog }) : null;
    paint(items);
    // the Shadow Line's smoke, and the headlamps clearing it
    const smog = 1 - rise(s, 19.0, 20.6);
    c.save(); c.globalAlpha *= smog; c.fillStyle = rgba('#2a1640', 0.5); c.beginPath();
    for (let i = 0; i < 60; i++) { const x = (noise(i + 4300) - 0.5) * X * 2.6 + 40 * sin(s + i), y = (noise(i + 4301) - 0.3) * Y * 1.2, r = 60 + 160 * noise(i + 4302); c.moveTo(x + r, y); c.ellipse(x, y, r, r * 0.5, 0, 0, tau); }
    c.fill(); c.restore();
    headlamps(c, P, tr, 1.2 * rise(s, 18.4, 19.2), '#fff6e0', 1, L3(sF + 600));
    if (sh) { add(c, () => { for (const car of sh.cars) { const q = P.proj(car.ctr); if (q) for (let i = 0; i < 10; i++) disc(c, q[0] - (40 + 120 * noise(i + 4400)) * P.f / q[2], q[1] + (noise(i + 4401) - 0.5) * 30, 2, rgba(vioH, 0.6)); } }); headlamps(c, P, sh, 0, vioH, 0.8); }
    return { P, tr };
  }
  // shadow hands reaching up out of the clouds
  function shadowHands(c, P, bases, u, t, a = 1) {
    if (u <= 0 || a <= 0) return;
    for (let h = 0; h < bases.length; h++) {
      const [bx, bz] = bases[h], top = -40 + 120 * u * (0.7 + 0.3 * noise(h + 4500)), pts = [];
      for (let q = 0; q <= 24; q++) { const v = q / 24; pts.push([bx + 26 * sin(t * 2 + v * 7 + h) * v, lerp(-260, top, v), bz + 14 * cos(t * 1.7 + v * 10 + h) * v]); }
      const sp = projAll(P, pts);
      if (!sp) continue;
      for (let q = 0; q < sp.length; q++) { const w = P.f * (14 - q * 0.42) / sp[q][2]; disc(c, sp[q][0], sp[q][1], max(1, w), rgba('#140a20', 0.95 * a)); }
      add(c, () => line(c, sp.map(p => [p[0] - 2, p[1]]), rgba(vio, 0.35 * a), 2));
      const tip = sp[sp.length - 1], w = P.f * 6 / tip[2];
      for (let f = -1; f <= 1; f++) line(c, [tip, [tip[0] + f * w * 2.4, tip[1] - w * 3]], rgba('#120a1c', 0.9 * a), max(1, w));
      add(c, () => glow(c, tip[0], tip[1], w * 6, vio, 0.5 * a));
    }
  }
  function shot4(b, c, s, S) {   // the rail wiped out, and imagined back
    const { X, Y } = S, u = phase(s, 21, 27);
    const P = aim([-140 + 30 * u, 34, -190], [40, 10, 0], 0, { f: S.f });
    SUN = unit([-0.4, 0.4, -0.6]);
    const sky = skyMix('dusk', 'violet', 0.5);
    skyBack(b, X, Y, P, sky, { sun: [2.4, 0.01], sunC: '#ff8a70', clouds: 0.6, cloudAz: 1.6, stars: 0.3 });
    cloudSea(b, X, Y, P, s, ['#1a1028', '#4a2a4a', '#8a5a7a'], { v: 0.2 });
    const ga = 760, gb = 990, wipe = rise(s, 21.6, 22.6), rebuild = rise(s, 23.6, 25.8);
    const gap = wipe > 0 ? [lerp(ga + (gb - ga) / 2, ga, wipe) + (gb - ga) * rebuild, lerp(ga + (gb - ga) / 2, gb, wipe)] : null;
    const sF = s < 26 ? lerp(200, 720, 1 - Math.pow(1 - phase(s, 21, 22.9), 3)) : 720 + 900 * rise(s, 26, 27.5);
    const items = [], fog = [sky[2], 1000, 3600];
    trackItems(items, b, P, L4, { s0: 0, s1: 2600, step: 10, gap: gap && gap[1] > gap[0] ? gap : null, fog });
    const tr = trainItems(items, b, P, { path: L4, s: sF, n: 5, fog });
    paint(items);
    shadowHands(c, P, [[-20, -40], [40, 30], [100, -30], [150, 35], [70, 0]], wipe * (1 - rise(s, 25.6, 26.4)), s, 1);
    if (wipe > 0 && wipe < 1) add(c, () => { for (let i = 0; i < 40; i++) { const x = lerp(ga, gb, noise(i + 4600)) - 800, q = P.proj([x, -60 * wipe * noise(i + 4601), (noise(i + 4602) - 0.5) * 40]); if (q) disc(c, q[0], q[1], 2.5, rgba(BED[i % 5], 1 - wipe)); } });
    // the five step down in front of the lead car and imagine the sleepers back
    const on = gate(s, 22.9, 23.3, 25.8, 26.2);
    if (on > 0) {
      const fig = [];
      for (let j = 0; j < 5; j++) {
        const p = [-34, 0, (j - 2) * 13];
        const pt = figAt(c, P, p, { i: j, suit: 1, a: on, armL: [30, -40], armR: [30, -40], face: -1 });
        if (pt) fig.push([pt.handR, j]);
      }
      if (rebuild > 0 && rebuild < 1) add(c, () => {
        const e = P.proj(L4(ga + (gb - ga) * rebuild));
        if (e) for (const [h, j] of fig) { line(c, [h, e], rgba(TEAM[j].g, 0.5), 4); glow(c, e[0], e[1], 70, TEAM[j].g, 0.6); }
      });
    }
    headlamps(c, P, tr, 0.5, '#fff2d0', 1, L4(sF + 300));
    return { P, tr };
  }
  function shot5(b, c, s, S) {   // the loop round the giant signal
    const { X, Y } = S, u = phase(s, 27, 32), an = -2.1 + 0.6 * u;
    const P = aim([900 * cos(an), 200 + 120 * u, 900 * sin(an)], [0, 260, 0], 0, { f: S.f });
    SUN = unit([-0.5, 0.5, -0.5]);
    const sky = skyMix('violet', 'night', 0.2);
    skyBack(b, X, Y, P, sky, { stars: 0.6, t: s });
    cloudSea(b, X, Y, P, s, ['#120c22', '#3a2a4a', '#6a4a6a'], { v: 0.2 });
    const items = [], fog = [sky[2], 1400, 4000];
    const mast = boxFaces([-26, 26, -300, 470, -26, 26], '#4a4e5a', { top: '#6a6e7a' });
    const head = boxFaces([-40, 40, 470, 650, -24, 24], '#1a1c24', { top: '#2a2c34' });
    items.push({ d: depthKey(P, [0, 300, 0]), draw: () => { drawFaces(b, P, mast, { fog }); drawFaces(b, P, head, { fog }); } });
    trackItems(items, b, P, L5, { s0: 0, s1: 3300, step: 12, fog, chunk: 8 });
    const sF = lerp(300, 3300, u), tr = trainItems(items, b, P, { path: L5, s: sF, n: 5, fog });
    paint(items);
    // six lamps down the signal's face, toward the camera: five light in turn, the sixth stays dark
    const toward = unit([P.pos[0], 0, P.pos[2]]);
    for (let j = 0; j < 6; j++) {
      const p = [toward[0] * 41, 625 - j * 29, toward[2] * 41], q = P.proj(p);
      if (!q) continue;
      const r = P.f * 11 / q[2], l = j < 5 ? rise(s, 28.0 + j * 0.55, 28.3 + j * 0.55) : 0, col = j < 5 ? TEAM[[RED, 0, 1, 3, 4][j]].g : '#5a5c66';
      disc(b, q[0], q[1], r * 1.25, '#08090e');
      disc(b, q[0], q[1], r, fade(b, q[0] - r, q[1] - r, q[0] + r, q[1] + r, tint('#3a3c46', light(col, 0.4), l), tint('#22242c', col, l), tint('#101218', deep(col, 0.4), l)));
      if (l > 0) add(c, () => glow(c, q[0], q[1], r * 7, col, l));
      if (j === 5) add(c, () => disc(c, q[0] - r * 0.35, q[1] - r * 0.35, r * 0.18, rgba(white, 0.35 + 0.15 * sin(s * 2))));
    }
    headlamps(c, P, tr, 0.4, '#fff2d0', 1);
    return { P, tr };
  }
  const FLOWERS = Array.from({ length: 1100 }, (_, i) => [(noise(i + 4700) - 0.5) * 3000, (noise(i + 4701) - 0.5) * 2400, i % 6]);
  function flowerField(c, P, a = 1) {
    const cols = ['#ff5fa8', '#e3302b', '#f2c11c', '#ffffff', '#2f6fe0', '#ffb0d8'];
    for (let k = 0; k < 6; k++) {
      c.beginPath();
      for (const [x, z, kk] of FLOWERS) {
        if (kk !== k || abs(z) < 60) continue;
        const q = P.proj([x, 3, z]);
        if (!q) continue;
        const r = min(7, P.f * 5 / q[2]);
        if (r < 0.4 || q[2] < 60) continue;
        c.moveTo(q[0] + r, q[1]); c.arc(q[0], q[1], r, 0, tau);
      }
      c.fillStyle = rgba(cols[k], 0.9 * a); c.fill();
    }
  }
  function stationItems2(items, c, P, t) {
    const fc = [];
    boxFaces([-170, 170, 0, 10, 24, 74], '#d8ccb8', { top: '#efe4d2' }, fc);
    for (const x of [-90, 90]) boxFaces([x - 3, x + 3, 10, 52, 62, 68], '#6a4a3a', {}, fc);
    boxFaces([-110, 110, 52, 57, 40, 76], '#7a3a34', { top: '#9a4a40' }, fc);
    items.push({ d: depthKey(P, [0, 20, 50]), draw: () => {
      drawFaces(c, P, fc);
      const sg = projAll(P, [[-56, 34, 26], [56, 34, 26], [56, 46, 26], [-56, 46, 26]], 4);
      if (sg) {
        poly(c, sg, '#fbf7ee', '#3a2a2a', 2);
        const cx = (sg[0][0] + sg[1][0]) / 2, cy = (sg[0][1] + sg[2][1]) / 2, h = abs(sg[2][1] - sg[0][1]), w = abs(sg[1][0] - sg[0][0]);
        const txt = 'FLOWER HILL', sz = min(h * 0.62, w / txt.length * 1.5);
        c.font = '900 ' + sz + 'px monospace'; c.textAlign = 'center';
        for (let i = 0; i < txt.length; i++) { c.fillStyle = TEAM[[RED, 0, 1, 3, 4][i % 5]].c; c.fillText(txt[i], cx + (i - (txt.length - 1) / 2) * sz * 0.62, cy + sz * 0.35); }
      }
      const lp = P.proj([0, 50, 58]);
      if (lp) add(c, () => glow(c, lp[0], lp[1], P.f * 60 / lp[2], '#ffe8c0', 0.5 + 0.2 * sin(t * 3)));
    } });
  }
  function shot6(b, c, s, S, late = 0) {   // the flower station, then the whistle at nightfall
    const { X, Y } = S, u = phase(s, 32, 40.5);
    const P = late ? aim([-300, 44, -420], [120, 26, 20], 0, { f: S.f }) : aim([-90 + 30 * u, 12, -170], [40, 24, 40], 0, { f: S.f });
    SUN = unit([-0.6, 0.35, -0.6]);
    const sky = skyMix('sunset', 'night', late ? 0.4 + 0.5 * phase(s, 37, 40.5) : 0.15);
    skyBack(b, X, Y, P, sky, { sun: [late ? -2.2 : -2.3, 0.01], sunC: '#ff8a68', clouds: 0.8, cloudAz: -3, stars: late ? rise(s, 37.5, 40) : 0, t: s });
    ground(b, P, ['#0e1a10', '#2e4a2a', tint('#8aa070', sky[2], 0.5)]);
    flowerField(b, P, 1 - 0.5 * late * phase(s, 37, 40.5));
    const items = [], fog = [sky[2], 900, 4200];
    trackItems(items, b, P, L6, { s0: 0, s1: 3400, step: 10, fog });
    stationItems2(items, b, P, s);
    const sF = late ? 1350 + 700 * rise(s, 37.3, 40.5) : lerp(400, 1350, 1 - Math.pow(1 - phase(s, 32, 34.2), 3));
    const tr = trainItems(items, b, P, { path: L6, s: sF, n: 5, fog });
    paint(items);
    headlamps(c, P, tr, 0.3, '#fff2d0', 1, L6(sF + 300));
    if (late) {
      // our whistle: a puff from the lead car; then one answers from far away, out of sight
      const wp = phase(s, 37.5, 39.2), nq = P.proj(addv(tr.nose, [-20, 50, 0]));
      if (wp > 0 && wp < 1 && nq) { c.save(); c.globalAlpha *= 1 - wp; for (let i = 0; i < 8; i++) disc(c, nq[0] - i * 6 * wp * 8, nq[1] - i * 10 * wp * 3, 14 + 20 * wp + i * 3, rgba('#f4f0f8', 0.4)); c.restore(); add(c, () => ring(c, nq[0], nq[1], 20 + 300 * wp, rgba(white, 0.4 * (1 - wp)), 2)); }
      const fp = farPoint(P, 1.1, 0.012), ap = phase(s, 38.7, 40.4);
      if (fp && ap > 0 && ap < 1) { add(c, () => { for (let r = 0; r < 3; r++) { const v = clamp(ap * 1.4 - r * 0.2, 0, 1); ring(c, fp[0], fp[1], 10 + 240 * v, rgba(white, 0.35 * (1 - v)), 1.5); } glow(c, fp[0], fp[1], 60, '#e8e8f0', 0.5 * (1 - ap)); }); c.save(); c.globalAlpha *= 0.4 * (1 - ap); for (let i = 0; i < 6; i++) disc(c, fp[0] + i * 7, fp[1] - i * 6 - 30 * ap, 6 + 6 * ap + i, '#e8e6ee'); c.restore(); }
    }
    return { P, tr };
  }
  function shot8(b, c, s, S) {   // the rails climb into the stars
    const { X, Y } = S, u = phase(s, 40.5, 44);
    const P = aim([-300, 20, -420], [200, 260 + 220 * u, 0], 0, { f: S.f });
    SUN = unit([-0.2, 0.6, -0.6]);
    const sky = SKIES.night;
    skyBack(b, X, Y, P, sky, { stars: 1, t: s });
    add(b, () => { for (let i = 0; i < 40; i++) { const p = farPoint(P, 0.2 + i * 0.03, 0.4 + 0.25 * sin(i * 0.4)); if (p) glow(b, p[0], p[1], 90, i % 2 ? '#8a7aff' : '#ff9ad8', 0.08); } });
    ground(b, P, ['#06080e', '#141a26', '#2a3044']);
    flowerField(b, P, 0.35);
    const items = [], s1 = 3000;
    trackItems(items, b, P, L8, { s0: 400, s1, step: 12, halo: 1 });
    const sF = lerp(900, 2300, Math.pow(u, 1.2)), tr = trainItems(items, b, P, { path: L8, s: sF, n: 5, k: 0.8 });
    paint(items);
    railEdge(c, P, L8, s1, s, 1, 1.4);
    headlamps(c, P, tr, 0.8, '#fff2d0', 1, L8(sF + 400));
    return { P, tr };
  }

  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y, place, shoot } = sc, pl = [platePiece(sc, -1), platePiece(sc, 1)];
    for (const p of pieces) p.style.visibility = 'hidden';
    const wide = X > 700, S = { X, Y, f: wide ? 660 : 720, wide };
    const cuts = [5, 10, 16, 21, 27, 32, 34.6, 37, 40.5];
    const job = shoot(duration, safe('Act 2', (b, c, ts) => {
      const s = ts * 44000 / duration;
      let res = null, ticketShot = false;
      if (s < 5) res = shot0(b, c, s, S);
      else if (s < 10) res = shot1(b, c, s, S);
      else if (s < 16) res = shot2(b, c, s, S);
      else if (s < 21) res = shot3(b, c, s, S);
      else if (s < 27) res = shot4(b, c, s, S);
      else if (s < 32) res = shot5(b, c, s, S);
      else if (s < 34.6) res = shot6(b, c, s, S);
      else if (s < 37) { ticketShot = true; scTicket(b, c, s, S, [1, s > 35.95 ? 1 : 0, 0], 34.6, 35.8, '#f4f4f8'); }
      else if (s < 40.5) res = shot6(b, c, s, S, 1);
      else res = shot8(b, c, s, S);
      // the plates ride as the couplers
      const cp = res ? couplers(res.P, res.tr) : [null, null];
      for (let j = 0; j < 2; j++) {
        const q = cp[j];
        if (q && !ticketShot) {
          const r = res.roll ? turn([q[0], q[1]], res.roll) : q;
          place(pl[j], r[0], r[1], q[2], res.roll || 0, 1);
          plateGlow(c, [r[0], r[1]], q[2], 0.8, 0, j ? '#ffe0c0' : '#fff2d0');
        } else place(pl[j], 0, 0, 0.01, 0, 0);
      }
      for (const ct of cuts) { const d = gate(s, ct - 0.45, ct - 0.05, ct + 0.05, ct + 0.5); if (d > 0) full(c, X, Y, rgba('#140c1c', 0.75 * d)); }
      if (s < 1.0) full(c, X, Y, rgba(warm, 0.88 * (1 - rise(s, 0, 1.0))));
      if (s > 42.8) full(c, X, Y, rgba('#05061a', rise(s, 42.8, 44)));
    }), () => { for (const p of pieces) p.style.visibility = ''; });
    return job.stop;
  }

  // ================================= ACT 3: Arrival (46 s) =================================
  // The camera comes down the rainbow rails from the stars into a platform at night, the robot standing at the end of
  // the line; the Shadow Station's darkness creeps along the platform and the lamps go out; the Ressha pulls in, braking,
  // sparks off the rails; the two couplers leave it, meet in front of the robot with a clunk and a hiss, and lock onto
  // its fists, a little train of light running across each; the five stand under the departure board; the rainbow line
  // crosses the darkness and the far station falls apart; the Conductor waves the flag, the bell rings and the board
  // flips to the next stop; the train pulls away with six lit windows, the sixth a moment late; and the ticket gets its
  // last punch, cut in the shape of the key's train face.
  const LEN3 = 3400, SS3 = [1500, 0, 2700], RB = [-190, 0, 860], RH = 760;
  const RA3 = [-700, 1700, -3600], RB3 = [-300, 1000, -1900], RC3 = [0, 0, -1000], RD3 = [0, 0, -500];
  const RL3 = s => {
    if (s <= LEN3) return bez3(RA3, RB3, RC3, RD3, clamp(s / LEN3, 0, 1));
    const z = -500 + (s - LEN3);
    if (z <= 700) return [0, 0, z];
    const d = z - 700;
    return [d * 0.45, 0.0011 * d * d, z - 0.0002 * d * d];
  };
  const STOP3 = LEN3 + 1160;
  const sFpre = t => STOP3 + 1900 * Math.pow(phase(t, 34.6, 38.6), 1.6);
  const RX = s => { const u = clamp(s / 4400, 0, 1); return bez3([80, 60, 760], [600, 900, 1500], [1600, 900, 2600], [SS3[0], 260, SS3[2]], u); };
  function platform3(items, c, P, front, clearU, t) {
    const fc = boxFaces([24, 120, 0, 12, -520, 660], '#bdb6cc', { top: '#d8d2e4' });
    items.push({ d: depthKey(P, [72, 6, 70]) + 400, draw: () => {
      drawFaces(c, P, fc, { k: 0.9 });
      c.beginPath();
      for (let z = -510; z < 660; z += 26) { const a = P.proj([26, 12.1, z]), b2 = P.proj([118, 12.1, z]); if (a && b2) { c.moveTo(a[0], a[1]); c.lineTo(b2[0], b2[1]); } }
      c.strokeStyle = rgba('#7a7690', 0.5); c.lineWidth = 1; c.stroke();
      seg(c, P, [34, 12.2, -520], [34, 12.2, 660], '#e8c040', 3);
      add(c, () => seg(c, P, [24, 12.2, -520], [24, 12.2, 660], rgba('#fff2c8', 0.6), 2));
      // the darkness creeping along the platform
      if (front > -520 && clearU < 1) {
        c.save(); c.globalAlpha *= 1 - clearU; c.beginPath();
        for (let i = 0; i < 160; i++) {
          const z = lerp(-520, front, noise(i + 5000)), x = lerp(28, 116, noise(i + 5001)), q = P.proj([x, 12.5, z]);
          if (!q) continue;
          const r = P.f * (10 + 16 * noise(i + 5002)) / q[2];
          c.moveTo(q[0] + r, q[1]); c.ellipse(q[0], q[1], r, r * 0.3, 0, 0, tau);
        }
        c.fillStyle = rgba('#0c0614', 0.4); c.fill();
        const e0 = P.proj([26, 13, front]), e1 = P.proj([118, 13, front]);
        if (e0 && e1) add(c, () => line(c, [e0, e1], rgba(vio, 0.7), 3));
        c.restore();
      }
    } });
    for (let z = -450; z <= 600; z += 150) {
      const on = clearU > 0.5 ? rise(clearU, 0.5 + 0.1 * ((z + 450) / 150), 0.6 + 0.1 * ((z + 450) / 150)) : (front > z ? 0 : 1);
      items.push({ d: depthKey(P, [110, 40, z]), draw: () => {
        seg(c, P, [112, 12, z], [112, 64, z], '#3a3a48', 3); seg(c, P, [112, 64, z], [96, 64, z], '#3a3a48', 2.5);
        const q = P.proj([96, 62, z]);
        if (q && on > 0) add(c, () => glow(c, q[0], q[1], P.f * 50 / q[2], '#ffe8c0', 0.8 * on));
        if (q && on > 0) { const g = P.proj([96, 13, z]); if (g) add(c, () => { c.save(); c.translate(g[0], g[1]); c.scale(1, 0.3); glow(c, 0, 0, P.f * 60 / q[2], '#ffe0b0', 0.35 * on); c.restore(); }); }
      } });
    }
    // the departure board hung over the platform
    items.push({ d: depthKey(P, [70, 70, 350]) - 5, draw: () => {
      const q = projAll(P, [[34, 68, 350], [110, 68, 350], [110, 50, 350], [34, 50, 350]], 4);
      if (!q) return;
      seg(c, P, [50, 68, 350], [50, 90, 350], '#3a3a48', 2); seg(c, P, [94, 68, 350], [94, 90, 350], '#3a3a48', 2);
      poly(c, q, fade(c, 0, q[0][1], 0, q[2][1], '#2a2e3a', '#121420', '#0a0a12'), '#6a6e7a', 2);
      const cx = (q[0][0] + q[1][0]) / 2, w = abs(q[1][0] - q[0][0]), h = abs(q[2][1] - q[0][1]), sz = min(h * 0.32, w / 14);
      board(c, cx, q[0][1] + h * 0.38, sz, 'RAINBOW LINE', 99, t, gold);
      board(c, cx, q[0][1] + h * 0.8, sz, t < 31 ? '   ARRIVED   ' : 'NEXT STOP  ▸ ', 31.0, t, '#9af0b0');
    } });
  }
  // a flip-board line: each character flips through letters at t0 + i * 0.06
  function board(c, cx, y, sz, text, t0, t, col) {
    c.font = '900 ' + sz + 'px monospace'; c.textAlign = 'center';
    const n = text.length, L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (let i = 0; i < n; i++) {
      const fl = phase(t, t0 + i * 0.06, t0 + i * 0.06 + 0.35), ch = fl > 0 && fl < 1 ? L[floor(noise(i + floor(t * 20)) * 26)] : text[i];
      c.fillStyle = fl > 0 && fl < 1 ? rgba(col, 0.6) : col;
      c.fillText(ch, cx + (i - (n - 1) / 2) * sz * 0.66, y);
    }
  }
  function shards(c, p, u, sc, seed) {
    if (u <= 0 || u >= 1 || !p) return;
    for (let i = 0; i < 40; i++) {
      const an = noise(i + seed) * tau, d = (60 + 380 * noise(i + seed + 1)) * u * sc, r = (8 + 26 * noise(i + seed + 2)) * sc * (1 - u * 0.5);
      const x = p[0] + cos(an) * d, y = p[1] + sin(an) * d * 0.7 + 200 * sc * u * u, rot = an + u * 6;
      poly(c, [polar(x, y, rot, r), polar(x, y, rot + 2.3, r * 0.7), polar(x, y, rot + 4, r * 0.9)], rgba('#1a1028', 1 - u), rgba(vio, 0.7 * (1 - u)), 1.2);
    }
    add(c, () => { for (let i = 0; i < 60; i++) { const an = noise(i + seed + 9) * tau, d = 500 * sc * u * (0.3 + noise(i + seed + 10)); disc(c, p[0] + cos(an) * d, p[1] + sin(an) * d * 0.6 - 100 * sc * u, 2.2, rgba(BED[i % 5], 1 - u)); } });
  }

  async function land({ robot }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc;
    const frame = vector(root.SentaiRobot.render(34), -200, -223, 400, 560), pl = [platePiece(sc, -1), platePiece(sc, 1)];
    const key = vector(root.SentaiKeys.renderKey('toqger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, kz = 0.42, keyAt = [wide ? -min(X - 160, 380) : -X * 0.4, wide ? -Y + 230 : -Y * 0.35], lockT = 21.5, f = wide ? 640 : 700;
    cp0[0] = cp0[1] = null; cp0[2] = 1.4;

    await shoot(46000, safe('Act 3', (b, c, t) => {
      const fadeOut = rise(t, 41.6, 46), show = 1 - fadeOut;
      b.globalAlpha = c.globalAlpha = show;
      const shake = gate(t, 19.3, 19.4, 19.7, 20.4) * 5 + gate(t, lockT, lockT + 0.1, lockT + 0.4, lockT + 1.1) * 4;
      for (const ctx of [b, c]) ctx.translate(sin(t * 53) * shake, cos(t * 47) * shake);
      SUN = unit([0.4, 0.6, -0.5]);
      // the camera, shot by shot (cuts eased by soft dips)
      let P;
      const front = lerp(-520, 760, rise(t, 6, 12)), clearU = phase(t, 26.6, 29.2);
      if (t < 6) { const u = rise(t, 0, 6); P = aim(mix3([-500, 1500, -3000], [90, 34, -430], u), mix3([-100, 400, -900], [-60, 180, 900], u), 0.05 * (1 - u), { f }); }
      else if (t < 11) P = aim([96, 30, -400 + 30 * phase(t, 6, 11)], [-40, 90, 800], 0, { f });
      else if (t < 17.4) P = aim([150, 40, -60], [-80, 140, 900], 0, { f });
      else if (t < 22.6) { const u = phase(t, 17.4, 22.6); P = aim([200 - 40 * u, 70 + 30 * u, 380 + 60 * u], [RB[0], 250, RB[2]], 0, { f }); }
      else if (t < 25.8) P = aim([72, 26, 292], [70, 40, 460], 0, { f });
      else if (t < 29.6) { const u = phase(t, 25.8, 29.6); P = aim([300, 160 + 40 * u, -260], [900, 260, 1900], 0, { f }); }
      else if (t < 33.6) P = aim([76, 26, 296], [82, 40, 460], 0, { f });
      else if (t < 38.6) P = aim([110, 30, 260], [20, 140 + 80 * phase(t, 33.6, 38.6), 900], 0, { f });
      else { const u = rise(t, 38.6, 44); P = aim([140, 60 + 140 * u, -100 - 300 * u], [-60, 200, 900], 0, { f }); }
      const sky = SKIES.night;
      skyBack(b, X, Y, P, sky, { stars: 1, t });
      add(b, () => { for (let i = 0; i < 30; i++) { const p = farPoint(P, -0.6 + i * 0.04, 0.3 + 0.25 * sin(i * 0.35)); if (p) glow(b, p[0], p[1], 110, i % 2 ? '#7a6aff' : '#ff8ad0', 0.07); } });
      ground(b, P, ['#06070c', '#121622', '#262a3a']);
      b.beginPath();
      for (let i = 0; i < 320; i++) { const an = noise(i + 5500) * tau, r = 1800 + 6000 * noise(i + 5501), q = P.proj([cos(an) * r, 2, sin(an) * r]); if (q) { const rr = max(0.6, P.f * 6 / q[2]); b.moveTo(q[0] + rr, q[1]); b.arc(q[0], q[1], rr, 0, tau); } }
      b.fillStyle = rgba('#ffd08a', 0.7); b.fill();
      const items = [], fog = [sky[2], 1500, 6000];
      // the far Shadow Station, falling apart once the rainbow crosses it
      const fall = rise(t, 27.6, 29.4);
      if (fall < 1) stationItems(items, b, P, 1 - 0.85 * fall, t, { at: SS3, fog: [sky[2], 2500, 9000] });
      const mistA = (1 - clearU) * rise(t, 4, 8);
      if (mistA > 0) { const q = P.proj([SS3[0], 0, SS3[2]]); if (q) add(b, () => glow(b, q[0], q[1], P.f * 1400 / q[2], vio, 0.25 * mistA)); }
      const ext = t < 33.6 ? STOP3 + 50 : max(STOP3 + 50, (sFpre(t)) + 500);
      trackItems(items, b, P, RL3, { s0: 0, s1: ext, step: 14, fog, halo: 0.6 });
      if (t > 33.6 && ext < LEN3 + 5000) railEdge(c, P, RL3, ext, t, 1, 1.4);
      platform3(items, b, P, front, clearU, t);
      // the buffer stop at the end of the line
      items.push({ d: depthKey(P, [0, 10, 700]), draw: () => drawFaces(b, P, boxFaces([-24, 24, 0, 22, 700, 712], '#e3302b', { top: '#ff6a5a' }), { k: 1 }) });
      // the Ressha
      let sF = -1e4, win6 = null;
      if (t > 11 && t < 33.6) sF = lerp(LEN3 - 1500, STOP3, 1 - Math.pow(1 - phase(t, 11, 16.2), 3));
      else if (t >= 33.6 && t < 38.6) { sF = STOP3 + 1900 * Math.pow(phase(t, 34.6, 38.6), 1.6); win6 = [0, 1, 2, 3, 4, 5].map(j => rise(t, j < 5 ? 33.9 + j * 0.25 : 35.9, (j < 5 ? 34.1 + j * 0.25 : 36.2))); }
      const tr = sF > 0 ? trainItems(items, b, P, { path: RL3, s: sF, n: 5, fog, win6 }) : null;
      // the five on the platform, and the Conductor with his flag
      if (t > 22.6 && t < 33.6) for (let j = 0; j < 5; j++) {
        const p = [44 + j * 11 + (t > 29.6 ? 4 : 0), 12, 404 + 5 * abs(j - 2)];
        items.push({ d: depthKey(P, p), draw: () => figAt(c, P, p, { i: j, suit: 1, face: -1, armR: t > 24 && t < 25.6 && j === RED ? [20, -110] : null }) });
      }
      let cond = null;
      if (t > 29.6 && t < 33.6) {
        const wave = sin(t * 7) * gate(t, 30, 30.4, 32.8, 33.4), p = [104, 12, 372];
        items.push({ d: depthKey(P, p) - 1, draw: () => { cond = figAt(c, P, p, { kind: 'conductor', ticket: true, face: -1, armR: [14 + 10 * wave, -120] }); } });
      }
      paint(items);
      // the rainbow crossing the darkness to the far station
      const rx = rise(t, 26.2, 27.8);
      if (t > 25.8 && t < 29.6) {
        const it2 = []; trackItems(it2, b, P, RX, { s1: 4400 * rx, step: 20, halo: 1.2, glowA: 0.3 }); paint(it2);
        railEdge(c, P, RX, 4400 * rx, t, rx < 1 ? 1 : 0, 1.6);
        if (fall > 0) shards(c, P.proj([SS3[0], 260, SS3[2]]), fall, P.f * 3 / max(100, (P.proj([SS3[0], 260, SS3[2]]) || [0, 0, 3000])[2]), 5200);
      }
      // brake sparks as it pulls in
      if (tr) {
        const br = gate(t, 14.6, 14.9, 16.0, 16.5);
        if (br > 0) add(c, () => { for (let j = 0; j < 5; j++) for (const sd of [-1, 1]) { const F = frameAt(RL3, sF - 20 - j * 128), q = P.proj(at3(F, sd * 9, 2)); if (q) for (let i = 0; i < 10; i++) { const v = frac(noise(i + j * 9 + 5300) + t * 3), z = P.f / q[2]; disc(c, q[0] + (noise(i + 5301) - 0.5) * 30 * z * v, q[1] - 30 * z * v * noise(i + 5302) + 20 * z * v * v, max(0.8, 1.6 * z), rgba('#ffd080', br * (1 - v))); } } });
        headlamps(c, P, tr, t < 16.5 ? 0.6 : 0.2, '#fff2d0', 1, RL3(sF + 400));
        if (win6) add(c, () => { const q = P.proj(tr.cars[0].ctr); if (q && win6[5] > 0) glow(c, q[0], q[1], P.f * 90 / q[2], '#ffd79a', 0.3 * gate(t, 35.9, 36.2, 36.8, 37.6)); });
      }
      // the bell on the board's post (rings at 30.4)
      if (t > 29.6 && t < 33.6) { const bp = P.proj([50, 90, 350]); if (bp) { disc(c, bp[0], bp[1], P.f * 4 / bp[2], fade(c, bp[0], bp[1] - 6, bp[0], bp[1] + 6, '#fff0b0', gold, '#7a5a10')); const rg = phase(t, 30.4, 31.6); if (rg > 0 && rg < 1) add(c, () => { for (let r = 0; r < 3; r++) ring(c, bp[0], bp[1], 8 + 120 * clamp(rg * 1.3 - r * 0.15, 0, 1), rgba(gold, 0.6 * (1 - rg)), 2); }); } }
      if (cond) { const fp = cond.handR; poly(c, [fp, [fp[0] - 30, fp[1] - 6 + 4 * sin(t * 9)], [fp[0] - 28, fp[1] + 14 + 4 * sin(t * 9 + 1)], [fp[0], fp[1] + 18]], fade(c, fp[0] - 30, 0, fp[0], 0, '#ff6a4a', TEAM[RED].c, '#8a1a14')); line(c, [fp, [fp[0], fp[1] + 30]], '#3a2a1a', 2); }

      // the robot, standing past the buffer stop
      const robA = rise(t, 1.6, 2.6);
      const feet = P.proj(RB);
      let knuckles = null, chest = null, zr = 0;
      if (feet) {
        zr = (RH / 540) * P.f / feet[2];
        const x0 = feet[0], y0 = feet[1] - 312 * zr, fx = (m.e + 200 * m.a) / k - X, fy = (m.f + 223 * m.d) / k - Y, fz = m.a / k;
        const x = lerp(x0, fx, fadeOut), y = lerp(y0, fy, fadeOut), z = lerp(zr, fz, fadeOut);
        place(frame, x, y, z, 0, robA);
        knuckles = [[x - 86 * z, y + 87 * z], [x + 86 * z, y + 87 * z]]; chest = [x, y - 90 * z]; zr = z;
        const lk = rise(t, lockT, lockT + 0.6);
        if (lk > 0) add(c, () => glow(c, x, y, 260 * z, '#ffe8c0', 0.12 * lk * show));
      } else place(frame, 0, 0, 0.01, 0, 0);

      // the plates: couplers on the train, then up to meet before the robot, then onto the fists
      const cp = tr && t < 17.6 ? couplers(P, tr) : null;
      for (let j = 0; j < 2; j++) {
        let p = null, z = 1, hot = 0;
        if (cp && cp[j] && t > 11.3) { p = [cp[j][0], cp[j][1]]; z = cp[j][2]; }
        else if (t >= 17.6 && knuckles && chest) {
          const from = cp0[j] || [j ? X * 0.8 : -X * 0.8, Y * 0.5], meet = [chest[0] + (j ? 16 : -16) * zr * 1.6, chest[1] + 40 * zr];
          const up = rise(t, 17.6, 19.3), sp = rise(t, 20.2, lockT);
          if (sp <= 0) p = curve(from, [lerp(from[0], meet[0], 0.5), min(from[1], meet[1]) - Y * 0.3], meet, up);
          else p = curve(meet, [lerp(meet[0], knuckles[j][0], 0.5) + (j ? 1 : -1) * 120 * zr, meet[1]], knuckles[j], sp);
          z = lerp(lerp(cp0[2] || 1.4, zr * 1.6, up), zr, sp);
          hot = gate(t, 19.3, 19.4, 19.8, 20.4) + gate(t, lockT, lockT + 0.1, lockT + 0.4, lockT + 1.2);
          if (fadeOut > 0) { const fx = (m.e + (j ? 286 : 114) * m.a) / k - X, fy = (m.f + 310 * m.d) / k - Y; p = [lerp(p[0], fx, fadeOut), lerp(p[1], fy, fadeOut)]; z = lerp(z, m.a / k, fadeOut); }
        }
        if (p && (t < 17.6 ? sF > 0 : true)) { place(pl[j], p[0], p[1], z, 0, show); plateGlow(c, p, z, (1 - rise(t, lockT + 1, lockT + 3)) * show, hot); }
        else place(pl[j], 0, 0, 0.01, 0, 0);
        if (cp && cp[j]) cp0[j] = [cp[j][0], cp[j][1]], cp0[2] = cp[j][2];
      }
      // the clunk and hiss of the coupling: steam either side, a ring
      const ck = phase(t, 19.3, 20.6);
      if (ck > 0 && ck < 1 && chest) {
        const mp = [chest[0], chest[1] + 40 * zr];
        c.save(); c.globalAlpha *= 1 - ck; for (const sd of [-1, 1]) for (let i = 0; i < 7; i++) disc(c, mp[0] + sd * (30 + 160 * ck * (0.5 + noise(i + 5400))) * zr * 1.6, mp[1] - 40 * ck * noise(i + 5401) * zr, (12 + 40 * ck) * zr * 1.4, rgba('#f0f0f6', 0.4)); c.restore();
        add(c, () => ring(c, mp[0], mp[1], (20 + 260 * ck) * zr * 1.6, rgba(warm, 0.7 * (1 - ck)), 3));
      }
      // a little train of light runs across each plate once they lock
      const run = phase(t, lockT + 0.2, lockT + 1.6);
      if (knuckles && run > 0 && run < 1) add(c, () => { for (const kp of knuckles) for (let q = 0; q < 3; q++) { const x = kp[0] + lerp(-24, 24, clamp(run * 1.3 - q * 0.08, 0, 1)) * zr * 1.2, y = kp[1]; glow(c, x, y, 12 * zr + 6, BED[q * 2], 0.9); disc(c, x, y, 2 + 2 * zr, white); } });
      if (t > lockT && t < lockT + 1.6 && knuckles) add(c, () => { const u = phase(t, lockT, lockT + 1.6); for (const kp of knuckles) ring(c, kp[0], kp[1], 10 + 160 * u * zr + 40 * u, rgba(warm, 0.6 * (1 - u)), 3); });

      // the last punch: the ticket comes in, the train face is cut, and it settles on the key
      const keyA = rise(t, 40.0, 40.8) * show, tin = rise(t, 38.7, 39.5), home = rise(t, 40.6, 41.7), tOut = rise(t, 41.9, 42.7);
      place(key, ...keyAt, kz, 0, keyA);
      if (tin > 0 && tOut < 1) {
        const big = wide ? 1.5 : 1.2, ep = emblemAt(...keyAt, kz), sc2 = lerp(big, kz, home);
        const centre0 = curve([X * 0.9, -Y * 0.9], [X * 0.4, -Y * 0.4], [0, 0], tin), target = [ep[0] - HOLE3[0] * kz, ep[1] - HOLE3[1] * kz];
        const pos = home > 0 ? curve(centre0, [lerp(centre0[0], target[0], 0.5), min(centre0[1], target[1]) - Y * 0.2], target, home) : centre0;
        const ang = lerp(lerp(0.6, -0.06, tin), 0, home);
        if (home <= 0) full(c, X, Y, rgba('#05061a', 0.45 * tin));
        ticket(c, pos[0], pos[1], sc2, ang, { holes: [1, 1, t > 40.15 ? 1 : 0], a: 1 - tOut, glow: 0.15 + 0.4 * gate(t, 40.6, 41, 41.6, 42.2), flat: home > 0.5 });
        const hp = ticketPt(pos[0], pos[1], sc2, ang, HOLE3), pu = rise(t, 39.4, 40.0), out = rise(t, 40.5, 41.0), close = gate(t, 40.0, 40.12, 40.3, 40.55);
        if (pu > 0 && out < 1) punch(c, hp[0] + 40 * big + X * 1.3 * (1 - pu) + X * 1.3 * out, hp[1] - 10, big * 1.25, close, -0.12);
        chad(c, hp, phase(t, 40.15, 41.2), sc2 * 2.2, '#f0e0c0');
      }
      const settled = rise(t, 41.7, 42.1);
      if (settled > 0) {
        const ep = emblemAt(...keyAt, kz);
        add(c, () => glow(c, ep[0], ep[1], 60 + 90 * gate(t, 41.7, 41.8, 42.2, 43.2), warm, settled * show));
        keyLight(c, keyAt, kz, t, TEAM.map((_, j) => gate(t, 41.9 + j * 0.15, 42.1 + j * 0.15, 44, 45.4) * 1.4), gate(t, 41.8, 42.3, 44.6, 45.6), show);
      }
      const call = gate(t, 42.2, 42.6, 43.8, 44.6);
      if (call > 0) { c.save(); c.globalAlpha *= call; label(c, X > 650 ? min(X * 0.5, 420) : 0, X > 650 ? -Y * 0.55 : -Y * 0.62, 'TOQGER!', wide ? 60 : 52, white); c.restore(); }
      // soft dips between shots
      for (const ct of [6, 11, 17.4, 22.6, 25.8, 29.6, 33.6, 38.6]) { const d = gate(t, ct - 0.45, ct - 0.05, ct + 0.05, ct + 0.5); if (d > 0) full(c, X, Y, rgba('#05061a', 0.75 * d)); }
      if (t < 1.2) full(c, X, Y, rgba('#05061a', 1 - rise(t, 0, 1.2)));
    })).finished;
  }
  const cp0 = [null, null, 1.4];

  const flight = { duration: 44000, wake: false, trail, land };
  themes.toqger = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
