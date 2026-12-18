// Goseiger (2010) — Heaven's Tower. Premise only: unknown to people, a branch of humanity called the Gosei Angels guards
// the Earth. Warstar, an insect-like invasion force from space, wants the planet, so its commander's second destroys
// Heaven's Tower, the bridge between Earth and the Gosei World, to keep the angels out of the way. Five apprentice angels
// are on Earth when it falls and are cut off from home: two of the sky tribe, two of the land tribe and one of the sea
// tribe. They change by sliding a card into a Tensouder. In the first episode, ten days after the tower falls, the red
// angel saves a baby in a runaway stroller, drops his blank card and a boy picks it up; the other four change and face
// Warstar's bug soldiers, a soldier traps them, and the boy brings the card back just in time.
// Axel picked two main images and all 28 act options: Heaven's Tower (A) runs through all three acts: Warstar breaks it
// in Act 1, the elbow caps climb its floating drums in Act 2, and its broken stump is the landing in Act 3; one white
// feather (B), born at the tower's gate, carries the season and settles in the key's socket at the end. Gold-foil cards
// (C) are used only for the changes. Act 2 is set pieces, not a chase (Axel, 2026-12-18).
// The extra ranger is only hinted, with no colour or identity: the card fan has one more slot than there are angels and
// it stays blank, and a still shape with a faint glint watches from a far floating drum in Act 2.
// Kept apart from Jetman (no jets, formation flight or city canyon; the wings are feathered light), Hurricaneger (no
// funnel), Magiranger (no stacked worlds, spell circles or light rings; the Gosei World is one gate at the top of a
// tower), Gaoranger (no sky island), Go-onger (no glass sheets), Flashman and Timeranger (no tunnel), GoGoFive (daylight
// and sunset, not the night city) and Kyuranger (no constellations).
(function (root) {
  'use strict';
  const { themes, svgEl, pageLayer, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, mix, polar, line, poly, disc, fade, glow, theatre, box, ring, label, ease, frac,
    rgba, light, deep, curve, streaks, ribbon, cloud, puffs, space } = root.SentaiKeyTurnKit.canvas;
  const { camera, aim, face, seg, vfade, paint, depthKey, farPoint, clipNear, area, blocks, inView, solid } = space;
  const { sin, cos, PI, min, max, floor, hypot, abs, atan2 } = Math;
  const white = '#ffffff';

  // The five, on the key's marks left to right: black and yellow are the land tribe, pink and red the sky tribe, blue
  // the sea tribe. Red takes the middle mark: his card is the one that goes missing.
  const TEAM = [
    { c: '#2b2f3a', g: '#c6d0e6', tribe: 'land' },
    { c: '#ff5ea6', g: '#ff8cc4', tribe: 'sky' },
    { c: '#e5312c', g: '#ff6a4a', tribe: 'sky' },
    { c: '#2f7ee6', g: '#5aa8ff', tribe: 'sea' },
    { c: '#f5c21f', g: '#ffd84a', tribe: 'land' }
  ];
  const RED = 2, FIRST4 = [0, 1, 3, 4];
  const sky0 = '#3BA7CF', gold = '#F3D27A', goldD = '#b8892e', stone = '#e8edf2', cyan = '#9fe8ff';
  const vio = '#9a4dff', bugG = '#7dff6a';
  const markAt = (x, y, z, i) => [x + z * (i - 2) * 22, y + z * 78];
  const socketAt = (x, y, z) => [x, y + z * 108];
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const full = (c, X, Y, col) => box(c, -X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6, col);
  const turn = (p, a) => [p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)];
  // Every act's draw runs inside this: a frame that throws is skipped (and reported once) instead of stopping the act.
  function safe(name, draw) {
    let warned = false;
    return (b, c, t) => {
      try { draw(b, c, t); } catch (e) {
        if (!warned) { warned = true; root.console?.error?.('Goseiger ' + name + ' frame', e); }
        for (let i = 0; i < 40; i++) { b.restore(); c.restore(); }
      }
    };
  }
  // A projected point list with the clipped points dropped; null when too few survive (guards clipped outlines).
  const projAll = (P, pts, need = 2) => { const out = []; for (const p of pts) { const q = P.proj(p); if (q) out.push(q); } return out.length >= need ? out : null; };

  // ---- 3D faces: a small painter for the tower's drums and the ships. ----
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cen3 = ps => { let x = 0, y = 0, z = 0; for (const p of ps) { x += p[0]; y += p[1]; z += p[2]; } return [x / ps.length, y / ps.length, z / ps.length]; };
  const tone = (col, k) => k > 1 ? light(col, min(0.85, k - 1)) : deep(col, clamp((1 - k) * 0.85, 0, 0.95));
  const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  let SUN = unit([-0.5, 0.7, -0.5]);
  // f: { p, col, ctr, em, emc, seam, a }. o: { L, k, fog: [colour, near, far], rim }
  function drawFaces(c, P, faces, o = {}) {
    const L = o.L || SUN;
    for (const f of faces) {
      const cen = cen3(f.p);
      let n = unit(cross(sub(f.p[1], f.p[0]), sub(f.p[2], f.p[0])));
      if (f.ctr && dot3(n, sub(cen, f.ctr)) < 0) n = [-n[0], -n[1], -n[2]];
      if (dot3(n, sub(cen, P.pos)) >= 0) continue;
      const v = clipNear(f.p.map(P.view), P.near);
      if (v.length < 3) continue;
      const q = v.map(P.screen), A = abs(area(q));
      if (A < 0.8) continue;
      const k = (0.42 + 0.62 * max(0, dot3(n, L)) + 0.1 * n[1]) * (o.k ?? 1);
      let c1 = tone(f.col, k + 0.3), c2 = tone(f.col, k), c3 = tone(f.col, k - 0.34);
      if (o.fog) { const d = hypot(...sub(cen, P.pos)), u = clamp((d - o.fog[1]) / (o.fog[2] - o.fog[1]), 0, 0.9); c1 = tint(c1, o.fog[0], u); c2 = tint(c2, o.fog[0], u); c3 = tint(c3, o.fog[0], u); }
      if (f.a != null) { c.save(); c.globalAlpha *= f.a; }
      poly(c, q, A > 220 ? vfade(c, q, c1, c2, c3) : c2, k > 0.8 && A > 120 ? rgba(o.rim || white, 0.22) : null, 1.2);
      if (f.seam && A > 300) {
        const a0 = P.proj(mix3(f.p[0], f.p[1], 0.5)), a1 = P.proj(mix3(f.p[3], f.p[2], 0.5));
        if (a0 && a1) { c.save(); c.globalCompositeOperation = 'lighter'; line(c, [mix(a0, a1, 0.12), mix(a0, a1, 0.82)], rgba(f.seam, 0.55), max(1, 2400 / max(200, v[0][2]))); c.restore(); }
      }
      if (f.a != null) c.restore();
      if (f.em > 0) { const m = P.proj(cen); if (m) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, m[0], m[1], min(600, P.f * (f.er || 80) / m[2]), f.emc || f.col, f.em); c.restore(); } }
    }
  }

  // ---- Heaven's Tower: drums of white stone, each with a gold band and cyan seams, stacked to the sky. ----
  const BASE = 420, DH = 330, ND = 16, CUT = 5;
  const drumR = i => [300 - i * 8, 292 - i * 8];
  const TOPY = BASE + ND * DH;
  // o: { c: centre of the drum's foot, r0, r1, h, yaw, tilt, roll }
  function drumXf(o, p) {
    let x = p[0], y = p[1] - o.h / 2, z = p[2];
    if (o.tilt) { const ct = cos(o.tilt), st = sin(o.tilt); [y, z] = [y * ct - z * st, y * st + z * ct]; }
    if (o.roll) { const cr = cos(o.roll), sr = sin(o.roll); [x, y] = [x * cr - y * sr, x * sr + y * cr]; }
    return [o.c[0] + x, o.c[1] + y + o.h / 2, o.c[2] + z];
  }
  function drumFaces(o, out = []) {
    const n = 8, ring8 = (y, r) => Array.from({ length: n }, (_, i) => { const a = (o.yaw || 0) + (i + 0.5) * tau / n; return drumXf(o, [r * cos(a), y, r * sin(a)]); });
    const ctr = drumXf(o, [0, o.h / 2, 0]), sc = o.col || stone, a = o.a;
    const B = ring8(0, o.r0), T = ring8(o.h - 34, o.r1), G0 = ring8(o.h - 34, o.r1 + 10), G1 = ring8(o.h, o.r1 + 10), T2 = ring8(o.h, o.r1 + 10);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      out.push({ p: [B[i], B[j], T[j], T[i]], col: sc, ctr, seam: i % 2 ? null : (o.seam || cyan), a });
      out.push({ p: [G0[i], G0[j], G1[j], G1[i]], col: o.band || gold, ctr, a });
    }
    out.push({ p: T2.slice().reverse(), col: light(sc, 0.1), ctr, a });
    out.push({ p: B, col: deep(sc, 0.15), ctr, a });
    if (o.broken) {   // a jagged crown on the top drum of the stump
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, hgt = 60 + 150 * noise(i * 3.3 + 1), r = o.r1 - 18;
        const p0 = drumXf(o, [r * cos((i + 0.5) * tau / n), o.h, r * sin((i + 0.5) * tau / n)]);
        const p1 = drumXf(o, [r * cos((j + 0.5) * tau / n), o.h, r * sin((j + 0.5) * tau / n)]);
        const pk = drumXf(o, [r * 0.9 * cos((i + 1) * tau / n), o.h + hgt, r * 0.9 * sin((i + 1) * tau / n)]);
        out.push({ p: [p0, p1, pk], col: sc, ctr: drumXf(o, [0, o.h + 30, 0]), a });
      }
    }
    return out;
  }
  // The intact tower (or the stump when upTo < ND), as paint items with the drums sorted far to near.
  function towerItems(items, P, o = {}) {
    const upTo = o.upTo ?? ND, glowA = o.glowA ?? 1;
    for (let i = 0; i < upTo; i++) {
      const [r0, r1] = drumR(i), off = o.off ? o.off(i) : null;
      if (off && off.a <= 0) continue;
      const d = { c: off ? [off.p[0], off.p[1], off.p[2]] : [0, BASE + i * DH, 0], r0, r1, h: DH, yaw: off ? off.yaw : 0, tilt: off ? off.tilt : 0, roll: off ? off.roll : 0, a: off ? off.a : null, broken: o.broken && i === upTo - 1 };
      const cp = [d.c[0], d.c[1] + DH / 2, d.c[2]];
      items.push({ d: depthKey(P, cp), draw: () => drawFaces(o.c, P, drumFaces(d), { fog: o.fog, k: o.k }) });
    }
    if (glowA > 0 && upTo === ND && !o.off) {
      // seams of light run up the shaft
      items.push({ d: depthKey(P, [0, BASE, 0]) + 1, draw: () => {
        const a0 = P.proj([0, BASE, 0]), a1 = P.proj([0, TOPY, 0]);
        if (!a0 || !a1) return;
        o.c.save(); o.c.globalCompositeOperation = 'lighter';
        for (let q = 0; q < 6; q++) { const u = frac(q / 6 + (o.t || 0) * 0.12); const p = P.proj([0, BASE + u * (TOPY - BASE), 0]); if (p) glow(o.c, p[0], p[1], P.f * 420 / p[2], cyan, 0.18 * glowA * sin(u * PI)); }
        o.c.restore();
      } });
    }
  }
  // The gate of the Gosei World: two tall feather blades leaning into a pointed arch of light at the top of the tower.
  function gateArch(c, P, open, t, a = 1) {
    if (a <= 0) return;
    const g = P.proj([0, TOPY + 80, 0]);
    if (!g) return;
    const s = P.f / g[2];
    c.save(); c.globalAlpha *= a; c.globalCompositeOperation = 'lighter';
    glow(c, g[0], g[1] - 520 * s, 1600 * s * (0.6 + 0.4 * open), '#fff2c8', 0.75 * open);
    glow(c, g[0], g[1] - 600 * s, 700 * s, white, 0.6 * open);
    for (let r = 0; r < 18; r++) {          // rays fanning from the gate
      const an = -PI / 2 + (r - 8.5) * 0.11 + 0.02 * sin(t * 0.7 + r), len = (900 + 700 * noise(r + 40)) * s * open;
      const p0 = [g[0], g[1] - 600 * s], p1 = polar(...p0, an, len);
      line(c, [p0, p1], rgba(r % 3 ? '#fff4d0' : cyan, 0.12 * open), 30 * s + 2);
    }
    c.globalCompositeOperation = 'source-over';
    for (const sd of [-1, 1]) {             // the blades, feathered on their outer edge
      const lean = (1 - open) * 0.5;
      const base = [g[0] + sd * 230 * s, g[1]], tip = [g[0] + sd * (30 + 200 * lean) * s, g[1] - 1250 * s];
      const ctl = [g[0] + sd * 420 * s, g[1] - 700 * s];
      const pts = [];
      for (let q = 0; q <= 14; q++) pts.push(curve(base, ctl, tip, q / 14));
      const back = pts.slice().reverse().map((p, q) => [p[0] - sd * (40 + 70 * sin(q / 14 * PI)) * s, p[1]]);
      poly(c, [...pts, ...back], fade(c, base[0], base[1], tip[0], tip[1], rgba(gold, 0.9), rgba('#fff6dc', 0.95), rgba(white, 0.4)));
      for (let q = 1; q < 14; q++) { const p = pts[q], an = atan2(pts[q + 1][1] - p[1], pts[q + 1][0] - p[0]) + sd * 2.2; line(c, [p, polar(...p, an, (60 + 40 * sin(q / 14 * PI)) * s)], rgba(white, 0.55), 3 * s + 0.6); }
      line(c, pts, rgba(white, 0.9), 4 * s + 1);
    }
    c.restore();
  }

  // ---- The feather: a single white feather with a quill, barbs, a downy base and a cool glow. flip runs -1..1 as it
  // turns over in the air (it narrows edge-on). ----
  function feather(c, x, y, s, ang, flip = 1, a = 1, hot = 0) {
    if (a <= 0 || s <= 0) return;
    c.save(); c.translate(x, y); c.rotate(ang); c.globalAlpha *= a;
    c.globalCompositeOperation = 'lighter'; glow(c, 0, 0, 90 * s, '#cfefff', 0.35 + 0.5 * hot); if (hot > 0) glow(c, 0, 0, 40 * s, white, hot);
    c.globalCompositeOperation = 'source-over';
    c.scale(s * (0.18 + 0.82 * abs(flip)), s);
    const lit = flip >= 0 ? 1 : -1;
    for (const sd of [-1, 1]) {
      c.beginPath(); c.moveTo(0, -40); c.bezierCurveTo(sd * 13, -32, sd * 17, -6, sd * 13, 16); c.quadraticCurveTo(sd * 8, 25, 0, 26); c.closePath();
      const bright = sd === lit;
      c.fillStyle = fade(c, sd * 16, -26, 0, 20, bright ? white : '#d8e6f0', bright ? '#f2f8fc' : '#b4c6d6', bright ? '#cfe0ec' : '#8ea2b6'); c.fill();
      c.strokeStyle = rgba(white, bright ? 0.8 : 0.3); c.lineWidth = 0.8; c.stroke();
      c.beginPath();
      for (let q = 0; q < 11; q++) { const yy = -34 + q * 5.4, w = sd * (6 + 9 * sin((q + 1) / 12 * PI)); c.moveTo(0, yy); c.quadraticCurveTo(w * 0.6, yy + 2, w, yy + 7); }
      c.strokeStyle = rgba(bright ? '#9fb6c8' : '#6a7e92', 0.55); c.lineWidth = 0.6; c.stroke();
    }
    for (let q = 0; q < 7; q++) { const sd = q % 2 ? 1 : -1; line(c, [[0, 18 + q], [sd * (6 + 4 * noise(q + 70)), 22 + q * 1.6]], rgba(white, 0.7), 1.2); }
    line(c, [[0, -40], [0, 38]], fade(c, 0, -40, 0, 38, white, '#fff3d0', gold), 1.6);
    c.restore();
  }
  // Many small feathers in one go (storms, drifts): batched ellipses, two shades and a quill each.
  function featherField(c, list, a = 1) {
    if (a <= 0 || !list.length) return;
    c.save(); c.globalAlpha *= a;
    for (let pass = 0; pass < 2; pass++) {
      c.beginPath();
      for (const f of list) { if ((f[4] > 0) !== !!pass) continue; c.moveTo(f[0] + f[2] * cos(f[3]), f[1] + f[2] * sin(f[3])); c.ellipse(f[0], f[1], f[2], f[2] * 0.3 * (0.3 + 0.7 * abs(f[4])), f[3], 0, tau); }
      c.fillStyle = pass ? rgba(white, 0.92) : rgba('#b8cadb', 0.8); c.fill();
    }
    c.beginPath();
    for (const f of list) { if (f[2] < 5) continue; const dx = f[2] * cos(f[3]), dy = f[2] * sin(f[3]); c.moveTo(f[0] - dx * 1.15, f[1] - dy * 1.15); c.lineTo(f[0] + dx, f[1] + dy); }
    c.strokeStyle = rgba('#e8d8a8', 0.7); c.lineWidth = 1; c.stroke();
    c.restore();
  }

  // ---- Cards: gold foil on the back (the key's wings), the tribe's colour and mark on the face; blank is ivory. ----
  function card(c, x, y, w, ang, flip, kind, t, a = 1) {
    if (a <= 0 || w <= 0) return;
    const h = w * 1.45, fw = abs(flip);
    c.save(); c.translate(x, y); c.rotate(ang); c.globalAlpha *= a; c.scale(max(0.02, fw), 1);
    const back = flip < 0, r = w * 0.08, X0 = -w / 2, Y0 = -h / 2;
    c.beginPath(); c.roundRect ? c.roundRect(X0, Y0, w, h, r) : c.rect(X0, Y0, w, h);
    if (kind === 'blank' && !back) c.fillStyle = fade(c, X0, Y0, -X0, -Y0, '#f4f1e8', '#d9d4c6', '#a8a294');
    else if (back) c.fillStyle = fade(c, X0, Y0, -X0, -Y0, '#fff1c0', gold, goldD);
    else { const col = TEAM[kind].c; c.fillStyle = fade(c, X0, Y0, -X0, -Y0, light(col, 0.45), col, deep(col, 0.55)); }
    c.fill();
    c.lineWidth = w * 0.05; c.strokeStyle = back || kind !== 'blank' ? fade(c, X0, Y0, -X0, -Y0, '#fff6d8', goldD, '#fff0b8') : rgba(goldD, 0.4); c.stroke();
    // the art
    if (back) {
      c.strokeStyle = rgba('#7a5a1a', 0.6); c.lineWidth = w * 0.02;
      for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(0, h * 0.12); c.quadraticCurveTo(sd * w * 0.36, -h * 0.02, sd * w * 0.32, -h * 0.26); c.quadraticCurveTo(sd * w * 0.18, -h * 0.1, 0, h * 0.12); c.stroke(); }
      disc(c, 0, h * 0.18, w * 0.06, rgba('#7a5a1a', 0.5));
    } else if (kind !== 'blank') {
      const tr = TEAM[kind].tribe;
      c.fillStyle = rgba(white, 0.85); c.strokeStyle = rgba(white, 0.85); c.lineWidth = w * 0.045;
      c.beginPath();
      if (tr === 'sky') { for (const sd of [-1, 1]) { c.moveTo(0, h * 0.1); c.quadraticCurveTo(sd * w * 0.38, -h * 0.05, sd * w * 0.3, -h * 0.25); } c.stroke(); }
      else if (tr === 'land') { c.moveTo(-w * 0.3, h * 0.15); c.lineTo(-w * 0.08, -h * 0.2); c.lineTo(w * 0.05, -h * 0.02); c.lineTo(w * 0.14, -h * 0.12); c.lineTo(w * 0.3, h * 0.15); c.closePath(); c.fill(); }
      else { for (let q = 0; q < 3; q++) { const yy = -h * 0.12 + q * h * 0.12; c.moveTo(-w * 0.32, yy); c.bezierCurveTo(-w * 0.12, yy - h * 0.08, w * 0.12, yy + h * 0.08, w * 0.32, yy); } c.stroke(); }
      line(c, [[-w * 0.32, h * 0.32], [w * 0.32, h * 0.32]], rgba(white, 0.5), w * 0.03);
    }
    // foil sheen sliding across
    if (kind !== 'blank' || back) {
      const sh = frac(t * 0.35 + x * 0.001) * 2.4 - 1.2;
      c.save(); c.clip();
      c.globalCompositeOperation = 'lighter';
      poly(c, [[X0 + w * sh, Y0], [X0 + w * (sh + 0.25), Y0], [X0 + w * (sh - 0.15), -Y0], [X0 + w * (sh - 0.4), -Y0]], rgba(white, 0.35));
      c.restore();
    }
    c.restore();
  }
  // The Tensouder: a hinged phone-shaped changer with a card slot; u 0-1 slides a card in, hot lights it.
  function tensouder(c, x, y, s, col, u, t, hot = 0, a = 1) {
    if (a <= 0) return;
    c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= a;
    poly(c, [[-11, -6], [11, -6], [12, 28], [-12, 28]], fade(c, -12, 0, 12, 0, '#f2f4f8', '#9aa4b4', '#3a4252'), rgba(white, 0.5), 1);
    poly(c, [[-10, -6], [10, -6], [8, -30], [-8, -30]], fade(c, -10, 0, 10, 0, light(gold, 0.4), gold, goldD), rgba(white, 0.5), 1);
    disc(c, 0, 10, 5, fade(c, -5, 5, 5, 15, light(col, 0.5), col, deep(col, 0.5)));
    if (u > 0) card(c, 0, -30 + 18 * ease(min(1, u)) - 20 * (1 - min(1, u)), 16, 0, 1, TEAM.indexOf(TEAM.find(m => m.c === col)), t, min(1, u * 3));
    if (hot > 0) { c.globalCompositeOperation = 'lighter'; glow(c, 0, -6, 90, light(col, 0.3), hot); glow(c, 0, -6, 30, white, hot); }
    c.restore();
  }

  // ---- People. An angel (suit on or not) is a shaded figure: gradient body, shaded far limbs, rim-lit head. ----
  function angel(c, x, y, s, i, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0) return null;
    const m = TEAM[i], suit = o.suit ?? 1, raise = o.raise ?? 0, st = o.step ?? 0, f = o.face ?? 1;
    const casual = ['#3c4a5e', '#f0e0e8', '#c8462e', '#2c3c5a', '#e8c070'][i];
    const body = tint(casual, m.c, suit), leg = tint(['#2a3444', '#6a5a70', '#3a3036', '#1e2838', '#5a4a38'][i], deep(m.c, 0.2), suit);
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * f, s);
    if (o.halo > 0) { c.globalCompositeOperation = 'lighter'; glow(c, 0, -110, 220, m.g, o.halo); c.globalCompositeOperation = 'source-over'; }
    if (o.wings > 0) wings(c, 0, -150, 150 * o.wings, o.wings, m.g, 0.8 * a);
    const ls = sin(st) * 20, hip = -92, sh = -162, hd = -192;
    line(c, [[-7, hip], [-5 + ls * 0.4, -46], [-8 + ls, 0]], deep(leg, 0.45), 17);
    line(c, [[-8 + ls, 0], [4 + ls, 0]], deep(tint('#1a1a1e', white, suit), 0.3), 9);
    const hF = raise > 0 ? mix([-26, hip + 6], [-30, sh - 30], o.both ? raise : 0) : [-26 + sin(st) * 10, hip + 6];
    line(c, [[-20, sh + 8], [-28, sh + 46 - 40 * (o.both ? raise : 0)], hF], deep(body, 0.45), 14);
    poly(c, [[-27, sh + 2], [27, sh + 2], [19, hip], [-19, hip]], fade(c, -27, 0, 27, 0, light(body, 0.42), body, deep(body, 0.6)));
    if (suit > 0.5) {
      c.save(); c.globalAlpha *= (suit - 0.5) * 2;
      poly(c, [[-22, sh + 4], [0, sh + 34], [22, sh + 4], [14, sh + 4], [0, sh + 22], [-14, sh + 4]], rgba(white, 0.92));
      box(c, -20, hip - 9, 40, 9, fade(c, -20, 0, 20, 0, light(gold, 0.3), gold, goldD));
      poly(c, [[-5, hip - 13], [5, hip - 13], [5, hip + 2], [-5, hip + 2]], fade(c, 0, hip - 13, 0, hip + 2, white, '#d8dde6', '#8a94a6'));
      c.restore();
    } else box(c, -20, hip - 7, 40, 7, '#2a2420');
    line(c, [[25, sh + 4], [18, hip]], rgba(white, 0.35), 2);
    line(c, [[7, hip], [8 - ls * 0.4, -46], [10 - ls, 0]], leg, 18);
    line(c, [[10 - ls, 0], [23 - ls, 0]], tint('#1e1c1a', white, suit), 10);
    const hand = mix([30 - sin(st) * 10, hip + 4], [34, sh - 58], raise), elbow = mix([29, sh + 46], [44, sh - 4], raise);
    line(c, [[21, sh + 8], elbow, hand], body, 15); line(c, [[21, sh + 8], elbow], rgba(white, 0.22), 4);
    disc(c, ...hand, 7, suit > 0.5 ? '#f2f2f4' : '#e8b48a');
    if (o.device != null) tensouder(c, hand[0], hand[1] - 8, 1.1, m.c, o.device, o.t || 0, o.hot || 0);
    if (suit > 0.5) {
      disc(c, 0, hd, 22, fade(c, -22, hd - 22, 22, hd + 22, light(m.c, 0.5), m.c, deep(m.c, 0.6)));
      const vis = m.tribe === 'sky' ? [[-16, hd - 2], [-4, hd - 10], [22, hd - 12], [20, hd + 4], [4, hd + 2]]
        : m.tribe === 'land' ? [[-14, hd - 8], [22, hd - 8], [22, hd + 6], [4, hd + 10], [-10, hd + 2]]
          : [[-14, hd - 4], [8, hd - 12], [22, hd - 4], [16, hd + 8], [-6, hd + 6]];
      poly(c, vis, fade(c, 0, hd - 12, 0, hd + 10, '#4a5468', '#0c1018', '#000000'));
      line(c, vis.slice(0, 3), rgba(white, 0.8), 2);
      c.beginPath(); c.arc(0, hd, 22, -PI * 0.85, -PI * 0.2); c.strokeStyle = rgba(white, 0.55); c.lineWidth = 3; c.stroke();
    } else {
      disc(c, 0, hd, 18, fade(c, -18, hd - 18, 18, hd + 18, '#ffe2c8', '#e2ab84', '#9a6a4a'));
      poly(c, [[-19, hd - 2], [-15, hd - 19], [1, hd - 25], [17, hd - 17], [19, hd - 4], [9, hd - 13], [-8, hd - 10]], ['#1a1412', '#3a2016', '#2a1410', '#14161c', '#5a3418'][i]);
      disc(c, 9, hd - 1, 2, '#1a1210');
    }
    c.restore();
    return [x + 34 * s * f, y + (sh - 58) * s];
  }
  // The boy: small, cap, backpack, a hoodie; run 0-1 adds stride.
  function boy(c, x, y, s, o = {}) {
    const a = o.a ?? 1, st = o.step ?? 0, f = o.face ?? 1, crouch = o.crouch ?? 0, reach = o.reach ?? 0;
    if (a <= 0) return null;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * f, s);
    const dip = 30 * crouch, ls = sin(st) * 18 * (1 - crouch), hip = -70 + dip, sh = -122 + dip * 1.4, hd = -146 + dip * 1.5;
    line(c, [[-5, hip], [-6 + ls * 0.4 - 10 * crouch, -34 + dip * 0.4], [-6 + ls, 0]], '#24304a', 13);
    poly(c, [[-26, sh + 4], [-14, sh], [-14, hip + 4], [-28, hip - 6]], fade(c, -28, 0, -14, 0, '#c0542a', '#8a3416', '#4a1a0a'));
    line(c, [[-14, sh + 6], [-20, sh + 36], [-16 + sin(st) * 8, hip + 6]], '#5a7a3a', 11);
    poly(c, [[-18, sh], [18, sh], [14, hip], [-14, hip]], fade(c, -18, 0, 18, 0, '#b8e070', '#7aa83a', '#3e6018'));
    line(c, [[5, hip], [6 - ls * 0.4 + 14 * crouch, -34 + dip * 0.4], [8 - ls, 0]], '#30405e', 13);
    const hand = mix([22 - sin(st) * 8, hip + 4], [40, -4], reach);
    line(c, [[15, sh + 6], mix([22, sh + 34], [30, sh + 30], reach), hand], '#8ab84a', 11); disc(c, ...hand, 5.5, '#f0c8a0');
    disc(c, 0, hd, 15, fade(c, -15, hd - 15, 15, hd + 15, '#ffe8d4', '#f0c49c', '#a87a58'));
    poly(c, [[-16, hd - 3], [-14, hd - 15], [4, hd - 19], [16, hd - 12], [27, hd - 8], [16, hd - 6]], fade(c, 0, hd - 19, 0, hd - 3, '#ffb040', '#e06a1a', '#8a3a0a'));
    disc(c, 8, hd, 1.8, '#1a1210');
    c.restore();
    return [x + 40 * s * f, y - 4 * s];
  }
  // Feathered wings of light: two fans of long feathers; open 0-1.
  function wings(c, x, y, span, open, col, a = 1) {
    if (a <= 0 || open <= 0) return;
    c.save(); c.globalAlpha *= a;
    for (const sd of [-1, 1]) {
      for (let r = 0; r < 3; r++) {
        const n = [9, 8, 6][r], len = span * [1, 0.72, 0.45][r];
        for (let q = n - 1; q >= 0; q--) {
          const an = (-PI / 2 + sd * (0.25 + open * (0.35 + q / n * 1.25))) + sd * r * 0.06, L = len * (0.55 + 0.45 * sin((q + 1) / (n + 1) * PI * 0.9 + 0.3));
          const base = [x + sd * span * 0.06 * r, y + r * span * 0.04], tip = polar(...base, an, L);
          const nx = -sin(an) * L * 0.09, ny = cos(an) * L * 0.09;
          poly(c, [base, [mix(base, tip, 0.5)[0] + nx, mix(base, tip, 0.5)[1] + ny], tip, [mix(base, tip, 0.55)[0] - nx * 0.6, mix(base, tip, 0.55)[1] - ny * 0.6]],
            fade(c, ...base, ...tip, rgba(white, 0.95), rgba(light(col, 0.6), 0.85), rgba(col, 0.35)), rgba(white, 0.5), 0.8);
        }
      }
    }
    c.restore();
  }

  // ---- Warstar. ----
  // A tapered limb from a to b (widths w0 to w1), shaded across its width, with a rim on the lit side.
  function limb(c, a, b, w0, w1, cols, rim = null) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const q = [[a[0] + nx * w0 / 2, a[1] + ny * w0 / 2], [b[0] + nx * w1 / 2, b[1] + ny * w1 / 2], [b[0] - nx * w1 / 2, b[1] - ny * w1 / 2], [a[0] - nx * w0 / 2, a[1] - ny * w0 / 2]];
    poly(c, q, fade(c, a[0] + nx * w0 / 2, a[1] + ny * w0 / 2, a[0] - nx * w0 / 2, a[1] - ny * w0 / 2, ...cols));
    if (rim) line(c, [q[0], q[1]], rim, 1.4);
  }
  // A Warstar ship seen from above and below at once, like a flying beetle: two shell halves that can part, a segmented
  // belly between them, jointed legs folded under, compound eyes and mandibles, an engine glow underneath.
  const SHELL = ['#6a4aa0', '#2a1446', '#08030f'];
  function bugShip(c, x, y, s, ang, a = 1, o = {}) {
    if (a <= 0 || s <= 0) return;
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); c.globalAlpha *= a;
    c.globalCompositeOperation = 'lighter'; glow(c, 0, 50, 140, vio, 0.45 + 0.4 * (o.hot || 0)); c.globalCompositeOperation = 'source-over';
    for (let q = 0; q < 3; q++) for (const sd of [-1, 1]) {   // legs: three jointed pairs
      const hip = [sd * 22, -8 + q * 20], knee = [sd * (58 + 6 * q), -26 + q * 30], foot = [sd * (70 + 10 * q), 18 + q * 30];
      limb(c, hip, knee, 9, 6, ['#3a2456', '#1a0c2a', '#05020a'], rgba('#c8a0ff', 0.35)); limb(c, knee, foot, 6, 2, ['#3a2456', '#1a0c2a', '#05020a']);
      disc(c, ...knee, 3.5, '#2a1840');
    }
    for (let q = 0; q < 4; q++) { const yy = -26 + q * 22, w = 26 - q * 4; c.beginPath(); c.ellipse(0, yy, w, 12, 0, 0, tau); c.fillStyle = fade(c, -w, yy, w, yy, '#4a3070', '#20103a', '#06020c'); c.fill(); line(c, [[-w * 0.8, yy - 6], [w * 0.8, yy - 6]], rgba('#c8a0ff', 0.25), 1.2); }
    const open = o.open || 0;
    for (const sd of [-1, 1]) {
      c.save(); c.translate(sd * 4, -40); c.rotate(sd * open * 0.6); c.translate(-sd * 4, 40);
      c.beginPath(); c.moveTo(sd * 3, -48); c.bezierCurveTo(sd * 52, -50, sd * 66, 18, sd * 34, 74); c.quadraticCurveTo(sd * 12, 70, sd * 3, 60); c.closePath();
      c.fillStyle = fade(c, sd * 64, -30, sd * 3, 40, ...SHELL); c.fill();
      c.save(); c.clip();
      c.globalCompositeOperation = 'lighter';
      c.beginPath(); c.ellipse(sd * 30, -20, 16, 44, sd * 0.25, 0, tau); c.fillStyle = rgba('#9a7ad8', 0.22); c.fill();
      for (let q = 0; q < 4; q++) line(c, [[sd * (10 + q * 7), -38 + q * 4], [sd * (16 + q * 9), 50 - q * 8]], rgba(q % 2 ? bugG : '#c8a0ff', 0.18), 1.4);
      c.restore();
      c.strokeStyle = fade(c, 0, -48, sd * 50, 70, rgba(bugG, 0.8), rgba('#c080ff', 0.6), rgba(bugG, 0.15)); c.lineWidth = 2.2; c.stroke();
      c.restore();
    }
    // the head: a wedge with mandibles and two compound eyes
    for (const sd of [-1, 1]) limb(c, [sd * 10, -70], [sd * 4, -94], 8, 2, ['#4a2e6a', '#1e0e30', '#06020c']);
    poly(c, [[-18, -46], [18, -46], [22, -62], [0, -76], [-22, -62]], fade(c, 0, -76, 0, -46, '#6a4a8a', '#2a1440', '#0a0412'), rgba('#c8a0ff', 0.4), 1);
    c.globalCompositeOperation = 'lighter';
    for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 11, -60, 7, 9, sd * 0.4, 0, tau); c.fillStyle = rgba(bugG, 0.75); c.fill(); glow(c, sd * 11, -60, 24, bugG, 0.8); disc(c, sd * 9, -63, 2, rgba(white, 0.9)); }
    if (o.hot) { glow(c, 0, -40, 180 * o.hot, vio, o.hot); glow(c, 0, -40, 60 * o.hot, white, o.hot); }
    c.restore();
  }
  // The hive ship: a vast beetle seen from below, high in the sky. A long segmented belly between two shell halves rimmed
  // in green light, ribbed legs folded under, rows of lights along every segment.
  function hiveShip(c, x, y, s, t, a = 1) {
    if (a <= 0) return;
    c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= a;
    c.globalCompositeOperation = 'lighter'; glow(c, 0, 0, 1100, vio, 0.28); c.globalCompositeOperation = 'source-over';
    for (const sd of [-1, 1]) {           // shell halves, spread wide like a cupola
      c.beginPath(); c.moveTo(sd * 60, -330); c.bezierCurveTo(sd * 760, -300, sd * 900, 120, sd * 420, 360); c.quadraticCurveTo(sd * 200, 300, sd * 60, 280); c.closePath();
      c.fillStyle = fade(c, sd * 900, -100, sd * 60, 100, ...SHELL); c.fill();
      c.strokeStyle = rgba(bugG, 0.45); c.lineWidth = 6; c.stroke();
      c.save(); c.clip(); c.globalCompositeOperation = 'lighter';
      for (let q = 0; q < 6; q++) line(c, [[sd * (120 + q * 110), -300 + q * 20], [sd * (160 + q * 90), 340 - q * 30]], rgba('#b080ff', 0.12), 5);
      c.restore();
    }
    for (let q = 0; q < 3; q++) for (const sd of [-1, 1]) {  // legs folded under
      const hip = [sd * 140, -160 + q * 150], knee = [sd * (430 + 30 * q), -60 + q * 170], foot = [sd * (300 + 50 * q), 210 + q * 80];
      limb(c, hip, knee, 60, 40, ['#3a2456', '#160a26', '#05020a'], rgba('#c8a0ff', 0.3)); limb(c, knee, foot, 40, 12, ['#3a2456', '#160a26', '#05020a']);
      disc(c, ...knee, 24, fade(c, knee[0] - 24, knee[1] - 24, knee[0] + 24, knee[1] + 24, '#5a3a7a', '#22103a', '#06020c'));
    }
    c.beginPath();
    for (let q = 0; q < 8; q++) {          // belly segments
      const yy = -260 + q * 80, w = 230 - abs(q - 3) * 22;
      c.save(); c.beginPath(); c.ellipse(0, yy, w, 56, 0, 0, tau); c.fillStyle = fade(c, -w, yy - 56, w, yy + 56, '#5a3a80', '#24123c', '#06020c'); c.fill();
      c.strokeStyle = rgba('#d0a8ff', 0.3); c.lineWidth = 3; c.stroke(); c.restore();
    }
    c.beginPath();
    for (let q = 0; q < 8; q++) { const yy = -250 + q * 80, w = 200 - abs(q - 3) * 22; for (let l = 0; l < 9; l++) { if ((l + q) % 2) continue; const lx = -w * 0.8 + l * w * 1.6 / 8; c.moveTo(lx + 7, yy + 18); c.arc(lx, yy + 18, 7, 0, tau); } }
    c.fillStyle = rgba(bugG, 0.55 + 0.35 * sin(t * 3)); c.fill();
    c.globalCompositeOperation = 'lighter';
    for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 70, -330, 50, 40, 0, 0, tau); c.fillStyle = rgba(bugG, 0.6); c.fill(); glow(c, sd * 70, -330, 160, bugG, 0.6); }
    glow(c, 0, 380, 500, vio, 0.5 + 0.2 * sin(t * 2));
    c.restore();
  }
  // A bug soldier: big compound eyes, thin limbs, a hunched carapace. Mizogu is a taller one with spines.
  function bugSoldier(c, x, y, s, t, a = 1, o = {}) {
    if (a <= 0 || s <= 0) return;
    c.save(); c.translate(x, y); c.scale(s * (o.face || 1), s); c.globalAlpha *= a;
    const st = sin(t * 9 + (o.seed || 0)) * 14 * (o.walk ?? 1);
    line(c, [[-8, -70], [-14 + st * 0.4, -34], [-10 + st, 0]], '#1a0e26', 9); line(c, [[8, -70], [14 - st * 0.4, -34], [12 - st, 0]], '#2a1838', 10);
    poly(c, [[-24, -138], [24, -138], [16, -70], [-16, -70]], fade(c, -24, 0, 24, 0, '#5a3a7a', '#2a1440', '#0a0412'), rgba('#b080ff', 0.4), 1.5);
    if (o.spines) for (let q = 0; q < 5; q++) poly(c, [[-22 + q * 11, -136], [-16 + q * 11, -136], [-19 + q * 11 + (q - 2) * 6, -170 - 10 * (q % 2)]], '#1a0a28');
    line(c, [[-22, -128], [-40, -96 - (o.arms || 0) * 70], [-34, -66 - (o.arms || 0) * 110]], '#24143a', 7);
    line(c, [[22, -128], [40, -96 - (o.arms || 0) * 70], [34, -66 - (o.arms || 0) * 110]], '#3a2252', 7);
    c.beginPath(); c.ellipse(0, -156, 20, 18, 0, 0, tau); c.fillStyle = fade(c, -20, -174, 20, -138, '#4a2e6a', '#1e0e30', '#06020c'); c.fill();
    c.globalCompositeOperation = 'lighter';
    for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 10, -158, 9, 11, sd * 0.3, 0, tau); c.fillStyle = rgba(bugG, 0.75); c.fill(); }
    c.restore();
  }

  // ---- Sky, sea, clouds and ground. ----
  const SKIES = {   // top, middle, horizon
    dawn: ['#1c2c5a', '#d77a8c', '#ffd0a0'],
    day: ['#1c6ea8', sky0, '#e8f6ff'],
    high: ['#0a1838', '#2a6aa8', '#bfe6ff'],
    dusk: ['#2a1c4a', '#e0705a', '#ffc070'],
    storm: ['#120a22', '#4a2a6a', '#a07ab0'],
    night: ['#060a1c', '#1a2a50', '#4a5a8a']
  };
  const skyMix = (A, B, u) => [0, 1, 2].map(j => tint(SKIES[A][j], SKIES[B][j], u));
  function skyBack(c, X, Y, P, cols, o = {}) {
    const hz = P ? P.horizon : 0;
    c.fillStyle = fade(c, 0, -Y * 1.8, 0, max(-Y * 1.2, min(Y * 1.6, hz + 60)), cols[0], cols[1], cols[2]);
    c.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    if (o.sun && P) {
      const sp = farPoint(P, o.sun[0], o.sun[1]);
      if (sp) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, sp[0], sp[1], 900, o.sunC || '#ffd8a0', 0.55); glow(c, sp[0], sp[1], 240, o.sunC || '#fff0c8', 0.8); disc(c, sp[0], sp[1], 36, rgba('#fff8e8', 0.95)); c.restore(); }
    }
    if (o.stars > 0) {
      c.save(); c.fillStyle = rgba(white, 0.7 * o.stars); c.beginPath();
      for (let i = 0; i < 160; i++) { const sx = (noise(i + 300) * 2 - 1) * X * 1.4, sy = -Y * 1.3 + noise(i + 301) * Y * 1.2, r = 0.6 + 1.4 * noise(i + 302); c.moveTo(sx + r, sy); c.arc(sx, sy, r, 0, tau); }
      c.fill(); c.restore();
    }
  }
  const SHORE = z => -700 + 260 * sin(z * 0.0006 + 0.4);
  const SHORE_PTS = Array.from({ length: 41 }, (_, i) => { const z = -20000 + i * 1000; return [SHORE(z), 2, z]; });
  function seaAndLand(items, c, P, o = {}) {
    const far = 30000, cols = o.sea || ['#5ab8dc', '#2a7aaa', '#0c3058'], hz = P.horizon, span = o.span || 700;
    const shade = cs => fade(c, 0, hz - 2, 0, hz + span, ...cs);
    face(c, P, [[-far, 0, -far], [far, 0, -far], [far, 0, far], [-far, 0, far]], shade(cols));
    // the shore: a pale line of surf, then the land east of it (one polygon, so no seams)
    const land = o.land || ['#8aa870', '#5a7a48', '#2e4426'];
    face(c, P, [...SHORE_PTS, [far, 2, 20000], [far, 2, -20000]], shade(land));
    if (o.glint > 0) {
      c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgba(o.glintC || '#fff4d0', 0.5 * o.glint); c.beginPath();
      for (let i = 0; i < 260; i++) {
        const gx = -1200 - noise(i + 500) * 12000, gz = (noise(i + 501) - 0.4) * 14000, q = P.proj([gx, 0, gz]);
        if (!q || q[2] > 16000) continue;
        const tw = 0.5 + 0.5 * sin((o.t || 0) * 3 + i * 1.7), w = (40 + 70 * noise(i + 502)) * P.f / q[2] * tw;
        if (w < 0.4) continue;
        c.moveTo(q[0] - w, q[1]); c.lineTo(q[0], q[1] - w * 0.12); c.lineTo(q[0] + w, q[1]); c.lineTo(q[0], q[1] + w * 0.12);
      }
      c.fill();
      const surf = projAll(P, SHORE_PTS.map(p => [p[0] - 20, 3, p[2]]));
      if (surf) line(c, surf, rgba(white, 0.35), 2);
      c.restore();
    }
    // the headland under the tower: a plateau with cliffs, grass on top
    const n = 14, top = Array.from({ length: n }, (_, i) => { const an = i * tau / n, r = 900 + 160 * noise(i + 30); return [r * cos(an), BASE, r * sin(an)]; });
    const bot = top.map(p => [p[0] * 1.45, 0, p[2] * 1.45]);
    const rock = o.rock || '#9a8a74';
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, pts = [bot[i], bot[j], top[j], top[i]], cen = cen3(pts);
      items.push({ d: depthKey(P, cen) + 3000, draw: () => drawFaces(c, P, [{ p: pts, col: i % 3 ? rock : deep(rock, 0.1), ctr: [0, BASE * 0.4, 0] }], { fog: o.fog }) });
    }
    items.push({ d: depthKey(P, [0, BASE, 0]) + 2900, draw: () => face(c, P, top, q => vfade(c, q, light(land[0], 0.2), land[0], land[1])) });
  }
  // A deck of clouds at height y: puffs on a jittered grid, drawn as depth items so things can pass in front and behind.
  const DECK = Array.from({ length: 150 }, (_, i) => [(noise(i + 900) - 0.5) * 16000, (noise(i + 901) - 0.5) * 16000, 300 + 420 * noise(i + 902), noise(i + 903) * 200]);
  function cloudDeck(items, c, P, y, cols, o = {}) {
    const lim = o.far || 12000;
    for (const [cx, cz, r, dy] of DECK) {
      const p = [cx + (o.drift || 0), y + dy, cz];
      const v = P.view(p);
      if (v[2] < 40 || v[2] > lim) continue;
      const q = P.proj(p);
      if (!q || abs(q[0]) > 4000 || abs(q[1]) > 4000) continue;
      const rr = r * 2.2 * P.f / q[2] / 330;
      if (rr < 0.02) continue;
      items.push({ d: v[2] + (o.bias || 0), draw: () => {
        const fogU = clamp(v[2] / lim, 0, 1);
        c.save(); c.globalAlpha *= (o.a ?? 1) * (1 - fogU * 0.6) * clamp((v[2] - 40) / 300, 0, 1);
        cloud(c, q[0], q[1], rr, tint(cols[0], cols[2], fogU * 0.5), cols[1], cols[0], 0.35);
        c.restore();
      } });
    }
  }
  // Motes in the light, seeded: a slow drift of specks across the frame.
  function motes(c, X, Y, t, n, col, a, seed = 0, v = 1) {
    if (a <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgba(col, a); c.beginPath();
    for (let i = 0; i < n; i++) {
      const x = -X * 1.2 + frac(noise(i + seed) + t * 0.01 * v * (0.3 + noise(i + seed + 1))) * X * 2.4;
      const y = -Y * 1.2 + frac(noise(i + seed + 2) - t * 0.012 * v * (0.4 + noise(i + seed + 3))) * Y * 2.4, r = 0.6 + 2.2 * noise(i + seed + 4);
      c.moveTo(x + r, y); c.arc(x, y, r, 0, tau);
    }
    c.fill(); c.restore();
  }
  // A rain of light: shards falling and tumbling, each its own speed and shade.
  function lightRain(c, X, Y, t, t0, n, a, cx = 0, cy = -Y, spread = 1) {
    if (a <= 0) return;
    const u = max(0, t - t0);
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const sp = 0.5 + noise(i + 1200), x0 = cx + (noise(i + 1201) - 0.5) * X * 2.2 * spread, y = cy + u * 160 * sp + (noise(i + 1202) - 0.5) * 200 + 40 * u * u * sp;
      if (y > Y * 1.4) continue;
      const x = x0 + sin(u * 2 + i) * 20, len = 8 + 22 * noise(i + 1203), an = u * 3 * (noise(i + 1204) - 0.5) + i;
      const col = i % 5 === 0 ? gold : i % 3 ? cyan : white;
      line(c, [polar(x, y, an, -len / 2), polar(x, y, an, len / 2)], rgba(col, a * (0.4 + 0.6 * noise(i + 1205))), 1.5 + 2 * noise(i + 1206));
      if (i % 9 === 0) glow(c, x, y, 26, col, a * 0.5);
    }
    c.restore();
  }
  // A crack in the sky that opens into a violet wound.
  function skyCrack(c, x, y, w, open, t, a = 1) {
    if (a <= 0 || open <= 0) return;
    const pts = [];
    for (let q = 0; q <= 18; q++) { const u = q / 18; pts.push([x - w / 2 + u * w, y + (noise(q + 1300) - 0.5) * w * 0.14 + w * 0.05 * sin(u * PI * 2)]); }
    const lift = (q, k) => open * w * k * sin(q / 18 * PI) * (0.5 + 0.5 * noise(q + 1310 + k * 100));
    const up = pts.map((p, q) => [p[0], p[1] - lift(q, 0.035)]), dn = pts.map((p, q) => [p[0], p[1] + lift(q, 0.028)]);
    c.save(); c.globalAlpha *= a; c.globalCompositeOperation = 'lighter';
    glow(c, x, y, w * 0.7 * open, vio, 0.55); glow(c, x, y, w * 0.25 * open, '#e8c8ff', 0.5);
    c.globalCompositeOperation = 'source-over';
    poly(c, [...up, ...dn.slice().reverse()], fade(c, x, y - w * 0.04, x, y + w * 0.04, '#6a2ab0', '#fbeaff', '#6a2ab0'));
    c.globalCompositeOperation = 'lighter';
    line(c, up, rgba('#e0b8ff', 0.9), 3); line(c, dn, rgba('#e0b8ff', 0.9), 3);
    for (let q = 0; q < 16; q++) {        // branches of the tear, forked
      const i0 = 1 + floor(noise(q + 1330) * 16), p = (q % 2 ? up : dn)[i0], sd = q % 2 ? -1 : 1, br = [p];
      for (let s = 1; s < 5; s++) br.push([br[s - 1][0] + (noise(q * 7 + s + 1340) - 0.5) * w * 0.05, br[s - 1][1] + sd * w * 0.02 * open * (0.6 + noise(q * 7 + s + 1350))]);
      line(c, br, rgba('#c898ff', 0.55), 2);
    }
    // shards of sky peeling off the edges
    for (let q = 0; q < 12; q++) { const p = pts[1 + floor(noise(q + 1360) * 16)], dd = open * w * 0.06 * (1 + noise(q + 1361)) * (q % 2 ? -1 : 1), sz = w * 0.012 * (1 + noise(q + 1362));
      poly(c, [[p[0], p[1] + dd], [p[0] + sz, p[1] + dd + sz * 0.6], [p[0] + sz * 0.2, p[1] + dd + sz * 1.4]], rgba('#d8c0ff', 0.5)); }
    c.restore();
  }
  // A beam with a hot core and a halo, from p0 to p1.
  function beam(c, p0, p1, w, col, a = 1) {
    if (a <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    line(c, [p0, p1], rgba(col, 0.35 * a), w * 3); line(c, [p0, p1], rgba(col, 0.8 * a), w); line(c, [p0, p1], rgba(white, 0.9 * a), w * 0.35);
    glow(c, p1[0], p1[1], w * 8, col, a); glow(c, p0[0], p0[1], w * 5, col, a * 0.8);
    c.restore();
  }

  // ---- The key in its corner: the wings glow and the marks light; the socket waits for the feather. ----
  function keyLight(c, kp, kz, t, lit, a = 1) {
    if (a <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    glow(c, kp[0], kp[1], 150 * kz * (1 + 0.1 * sin(t * 2)), cyan, 0.3 * a);
    for (let j = 0; j < 5; j++) if (lit[j] > 0) { const mp = markAt(...kp, kz, j); glow(c, ...mp, 30 + 20 * lit[j], TEAM[j].g, min(1, lit[j]) * a); disc(c, ...mp, 3.5, rgba(white, min(1, lit[j]) * a)); }
    c.restore();
  }

  // The seafront: the world from a low camera on the promenade, out over the sea to the headland and its stump, then
  // the railing and tiles drawn over the foreground. at(d) gives [y, scale] for depth d on the floor (0 at the railing,
  // 1 at the bottom of the frame).
  function promenade(b, X, Y, t, o = {}) {
    const P = aim(o.pos || [-420, 150, -3600], o.at || [-2300, 480, -300], o.roll || 0, { f: o.f || 620 });
    const storm = o.storm || 0, sk = [0, 1, 2].map(j => tint(SKIES.day[j], SKIES.storm[j], storm * 0.8));
    skyBack(b, X, Y, P, sk, { sun: [-1.2, 0.32], sunC: tint('#fff0d0', '#b090d0', storm), stars: 0.3 * storm });
    if (o.sky) o.sky(P);
    const items = [];
    seaAndLand(items, b, P, { glint: 1 - storm * 0.6, t, span: 260, sea: [tint('#cfeefa', sk[2], 0.3), tint('#3a8ab8', '#2a1a4a', storm), tint('#0e4a7a', '#0a0620', storm)], land: ['#a8b890', '#7a8a68', '#4a5a40'], fog: [sk[2], 2500, 12000] });
    cloudDeck(items, b, P, 2900, [tint(white, sk[2], 0.3), tint('#b8c8dc', sk[1], 0.4), white], { drift: t * 30, a: 0.85 });
    towerItems(items, P, { c: b, t, upTo: CUT, broken: true, fog: [sk[2], 2500, 9000] });
    paint(items);
    const hz = P.horizon, yR = hz + Y * 0.3;
    if (o.sea) o.sea(P, hz, yR);
    const railC = tint('#ece8e0', '#8a7a9a', storm), floor = [tint('#e8e0d0', '#7a6a8a', storm * 0.6), tint('#bcb2a2', '#4a3a5a', storm * 0.6), tint('#6e665a', '#1e1828', storm * 0.6)];
    b.fillStyle = fade(b, 0, yR, 0, Y * 1.1, ...floor); b.fillRect(-X * 1.8, yR + 6, X * 3.6, Y * 2);
    // tile joints converging on the horizon, and rows getting wider toward the camera
    b.beginPath();
    for (let q = -30; q <= 30; q++) { const x0 = q * 46; b.moveTo(x0, yR + 6); b.lineTo(x0 * (Y * 1.3 - hz) / (yR + 6 - hz), Y * 1.3); }
    for (let n = 1; n < 14; n++) { const yy = hz + (yR + 6 - hz) * (1 + n * n * 0.09); if (yy > Y * 1.3) break; b.moveTo(-X * 1.8, yy); b.lineTo(X * 1.8, yy); }
    b.strokeStyle = rgba(deep(floor[2], 0.3), 0.28); b.lineWidth = 1.2; b.stroke();
    // sun on the tiles
    b.save(); b.globalCompositeOperation = 'lighter'; glow(b, -X * 0.6, yR + Y * 0.2, X * 0.9, tint('#fff0d0', '#8a60c0', storm), 0.25); b.restore();
    // the railing: a top rail, posts, a kerb
    poly(b, [[-X * 1.8, yR - 2], [X * 1.8, yR - 2], [X * 1.8, yR + 10], [-X * 1.8, yR + 10]], fade(b, 0, yR - 2, 0, yR + 10, light(railC, 0.3), railC, deep(railC, 0.5)));
    for (let q = -16; q <= 16; q++) limb(b, [q * 64, yR - 2], [q * 64, yR - 44], 5, 5, [light(railC, 0.5), railC, deep(railC, 0.45)]);
    limb(b, [-X * 1.8, yR - 46], [X * 1.8, yR - 46], 7, 7, [white, railC, deep(railC, 0.4)]);
    // two lamp posts
    for (const lx of [-X * 0.92, X * 0.78]) {
      const by = lerp(yR + 30, Y * 1.02, 0.55), sc = lerp(0.32, 1.2, 0.55);
      limb(b, [lx, by], [lx, by - 520 * sc], 14 * sc, 9 * sc, ['#6a7480', '#2e343c', '#101418']);
      limb(b, [lx, by - 520 * sc], [lx + 50 * sc, by - 540 * sc], 8 * sc, 6 * sc, ['#6a7480', '#2e343c', '#101418']);
      disc(b, lx + 56 * sc, by - 530 * sc, 14 * sc, fade(b, lx + 42 * sc, by - 544 * sc, lx + 70 * sc, by - 516 * sc, white, '#f4ecd8', '#a8a090'));
    }
    return { P, hz, yR, at: d => [lerp(yR + 30, Y * 1.02, d), lerp(0.32, 1.2, d)] };
  }

  // ================================= ACT 1: The Tower Falls (49 s) =================================
  // Up Heaven's Tower at dawn to the gate, where the feather is born; Warstar's fleet drops out of the high sky and the
  // hive ship looms; Dereputa's beam cuts the tower, it bursts into a rain of light and five lights fall; ten days later a
  // red light catches a runaway stroller; a boy picks up a faintly glowing blank card; the sky cracks and bug soldiers
  // pour out; four change, the fifth hand is empty; a soldier cages the four; the boy brings the card back; the three
  // tribes wake (wind, quake, wave) and break the cage; a fan of six slots shows one blank; the key's wings open.
  const CITY = blocks({ x: [5, 26], z: [-12, 12], cell: 220, skip: (gx, gz) => gz === 0 || gz === 1 || (gx % 6 === 0) || noise(gx * 7 + gz * 3) < 0.12, height: (gx, gz) => 50 + 110 * noise(gx * 5 + gz * 9) + (abs(gz) < 3 ? 50 : 0), inset: [70, 92] });
  const hillY = x => x < 900 ? 0 : (x - 900) * 0.16;   // the street climbs east from the promenade
  for (const bx of CITY) { const gy = hillY(bx.cx); bx.y0 = gy; bx.y1 = gy + bx.h; }
  const WALLS = [['#4a5a74', '#ece4d4', '#fffaf0'], ['#4a5a74', '#dfe8ee', '#f8fcff'], ['#5a4a44', '#e8d2b0', '#fff2dc'], ['#4a4a5a', '#d8dce6', '#f4f6fa'], ['#5a4a4a', '#ecc8b8', '#fff0e8']];
  function cityItems(items, c, P, X, Y, look, far = 5000) {
    for (const bx of CITY) {
      const v = P.view([bx.cx, bx.y0 + bx.h / 2, bx.cz]);
      if (!inView(P, v, bx.r, X, Y, far)) continue;
      const d = hypot(v[0], v[1], v[2]), pal = WALLS[bx.seed % 5].map(col => tint(col, look.warm || '#ffffff', look.k || 0));
      items.push({ d, draw: () => solid(c, P, bx, { pal, lit: look.lit ?? 0.9, lamp: look.lamp || '#3e5878', t: 0 }, d) });
    }
  }
  function street(c, P, cols) {
    const slab = (z0, z1, y, col) => { for (let s = 0; s < 12; s++) { const x0 = lerp(700, 6000, s / 12), x1 = lerp(700, 6000, (s + 1) / 12); face(c, P, [[x0, hillY(x0) + y, z0], [x1, hillY(x1) + y, z0], [x1, hillY(x1) + y, z1], [x0, hillY(x0) + y, z1]], col); } };
    slab(-60, 280, 1, q => vfade(c, q, cols[0], cols[1], cols[2]));
    slab(-125, -60, 9, q => vfade(c, q, '#e8e2d6', '#c8c0b2', '#8a8478'));
    slab(280, 345, 9, q => vfade(c, q, '#e8e2d6', '#c8c0b2', '#8a8478'));
    for (let s = 0; s < 24; s++) { const x0 = 800 + s * 220; seg(c, P, [x0, hillY(x0) + 2, 110], [x0 + 110, hillY(x0 + 110) + 2, 110], rgba(white, 0.7), 2); }
    // lamp posts on both pavements, a pale head on each
    for (let s = 0; s < 14; s++) for (const z of [-95, 315]) {
      const x0 = 900 + s * 380 + (z > 0 ? 190 : 0), g = hillY(x0) + 9, top = [x0, g + 210, z];
      seg(c, P, [x0, g, z], top, '#3a4048', max(1, 3)); seg(c, P, top, [x0, g + 210, z + (z > 0 ? -40 : 40)], '#3a4048', 2);
      const q = P.proj([x0, g + 205, z + (z > 0 ? -40 : 40)]);
      if (q) disc(c, q[0], q[1], max(1, 12 * P.f / q[2]), rgba('#fff6dc', 0.9));
    }
  }
  function stroller(c, x, y, s, t, roll, a = 1) {
    if (a <= 0) return;
    c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= a;
    for (const wx of [-22, 22]) { disc(c, wx, -10, 10, '#1a1c22'); line(c, [[wx, -10], polar(wx, -10, roll, 8)], '#8a929e', 2); }
    poly(c, [[-30, -22], [30, -22], [26, -48], [-26, -48]], fade(c, 0, -48, 0, -22, '#a8d8f0', '#5a9ac0', '#2a5a7a'), rgba(white, 0.5), 1);
    c.beginPath(); c.moveTo(-28, -48); c.quadraticCurveTo(-24, -86, 8, -84); c.lineTo(10, -48); c.closePath(); c.fillStyle = fade(c, -28, -84, 10, -48, '#c8ecff', '#6ab0d8', '#2a6a90'); c.fill();
    line(c, [[26, -48], [44, -80], [52, -80]], '#3a3e48', 4);
    c.restore();
  }

  async function charge({ rotor }) {
    const { X, Y, k, place, vector, shoot } = theatre(), rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('goseiger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, kz = wide ? 0.42 : 0.5, kHome = wide ? [-X + 170, -Y + 150] : [-X + 120, -Y + 140];
    const f0 = wide ? 640 : 700;
    // the fleet: each ship has a lane from the high sky down to its station around the tower's crown
    const FLEET = Array.from({ length: 26 }, (_, i) => ({ az: (noise(i + 1400) - 0.5) * 2.4, el: 0.35 + 0.35 * noise(i + 1401), st: [(noise(i + 1402) - 0.5) * 6000, TOPY - 400 + noise(i + 1403) * 2600, 2200 + noise(i + 1404) * 5000], t0: 9.6 + noise(i + 1405) * 3.2 }));
    const OFF = i => {          // the drums above the cut after the strike: thrown outward, spun, burned to light
      if (i < CUT) return null;
      const u = phase(T1, 15.6, 19.5), dir = noise(i + 1500) * tau, out = ease(u) * (500 + 900 * noise(i + 1501)), up = (i - CUT) * 60 * u;
      return { p: [cos(dir) * out, BASE + i * DH + up - 260 * u * u, sin(dir) * out], yaw: u * (noise(i + 1502) - 0.5) * 3, tilt: u * (noise(i + 1503) - 0.5) * 2.2, roll: u * (noise(i + 1504) - 0.5) * 2, a: 1 - rise(T1, 17.6 + (i - CUT) * 0.15, 19.4 + (i - CUT) * 0.1) };
    };
    let T1 = 0;
    const swarm = Array.from({ length: 160 }, (_, i) => [noise(i + 1600), noise(i + 1601), noise(i + 1602), noise(i + 1603)]);

    await shoot(49000, safe('Act 1', (b, c, t) => {
      T1 = t;
      const enter = rise(t, 0, 2.4), kzNow = lerp(rect.width / 240 / k, kz, enter), kp = mix(start, kHome, enter);
      const shake = gate(t, 15.5, 15.6, 16.2, 17.6) * 9 + gate(t, 44.0, 44.1, 44.5, 45.4) * 7;
      for (const ctx of [b, c]) ctx.translate(sin(t * 53) * shake, cos(t * 47) * shake);
      const lit = [0, 0, 0, 0, 0];

      // 1-3. The tower (0.6 to 20.4 s): rise up it at dawn, the fleet arrives, the strike.
      if (t < 20.6) {
        let P, sk;
        if (t < 9.2) {
          const u = ease(phase(t, 0.6, 9.2)), an = -2.25 + 0.55 * u, r = lerp(1700, 1250, u), cy = lerp(BASE + 150, TOPY + 300, u);
          P = aim([r * cos(an), cy, r * sin(an)], [0, cy + lerp(500, 900, u), 0], 0, { f: f0 });
          sk = skyMix('dawn', 'high', rise(t, 3.5, 9));
        } else if (t < 15) {
          const u = phase(t, 9.2, 15);
          P = aim([-1500 + 300 * u, TOPY + 500 - 200 * u, -2600 + 500 * u], [400, TOPY + 1400 + 600 * u, 2000], -0.04 * u, { f: f0 });
          sk = skyMix('high', 'storm', rise(t, 10, 14.5) * 0.7);
        } else {
          const u = phase(t, 15, 20.6);
          P = aim([-3600 + 400 * u, TOPY - 900, -2400], [0, TOPY - 900 + 300 * u, 0], 0.03 * sin(t * 2), { f: f0 * 0.92 });
          sk = skyMix('storm', 'dawn', rise(t, 18.5, 20.5) * 0.5);
        }
        const roll = P.roll || 0;
        b.save(); b.rotate(roll);
        skyBack(b, X, Y, P, sk, { sun: [-2.0, 0.04], sunC: '#ffc890', stars: 0.6 * (1 - rise(t, 2, 6)) + 0.4 * gate(t, 10, 12, 18, 20) });
        // the hive ship, high above (2)
        const hv = farPoint(P, 0.3, 0.55);
        if (hv) hiveShip(b, hv[0], hv[1] - 200 * (1 - rise(t, 10, 13)), 0.55, t, rise(t, 10, 12.5) * (1 - rise(t, 19, 20.4)));
        const items = [];
        seaAndLand(items, b, P, { glint: 1, t, fog: [sk[2], 3000, 16000], sea: [tint('#6ab8d8', sk[2], 0.4), '#2a6a9a', '#0a2a50'] });
        cloudDeck(items, b, P, 2900, [tint(white, sk[2], 0.35), tint('#a8b8d8', sk[1], 0.35), white], { drift: t * 40 });
        cityItems(items, b, P, X, Y, { warm: '#ffb890', k: 0.25, lit: 0 }, 7000);
        towerItems(items, P, { c: b, t, off: t > 15.5 ? OFF : null, fog: [sk[2], 4000, 14000], glowA: 1 - rise(t, 15.5, 16) });
        paint(items);
        // passing through the cloud deck: a white veil while the camera is inside it
        const inCloud = t < 9.2 ? gate(P.pos[1], 2500, 2850, 3150, 3500) : 0;
        if (inCloud > 0) full(b, X, Y, rgba(white, 0.75 * inCloud));
        // the gate (open, then dimmed by the strike and closed)
        gateArch(b, P, (rise(t, 4, 8) * (1 - rise(t, 16, 19))), t, 1);
        // the fleet dropping out of the high sky (2) and the lead ship's beam (3)
        FLEET.forEach((s, i) => {
          const u = phase(t, s.t0, s.t0 + 2.6);
          if (u <= 0) return;
          const from = [s.st[0] + 1e4 * sin(s.az), s.st[1] + 9000 * s.el, s.st[2] + 8000], p = mix3(from, s.st, ease(u)), q = P.proj(p);
          if (!q) return;
          const sz = 120 * P.f / q[2];
          if (u < 1) { const qf = P.proj(mix3(from, s.st, ease(max(0, u - 0.12)))); if (qf) { b.save(); b.globalCompositeOperation = 'lighter'; line(b, [qf, q], rgba(vio, 0.5), max(1, sz * 0.25)); b.restore(); } }
          bugShip(b, q[0], q[1] + 4 * sin(t * 2 + i), sz / 100, 0.1 * sin(t + i), (1 - rise(t, 19, 20.4)), { hot: gate(t, 14, 14.8, 15.4, 16.5) * (i === 0 ? 1 : 0) });
        });
        const lead = P.proj(FLEET[0].st), hit = P.proj([0, BASE + CUT * DH, 0]);
        if (lead && hit) beam(b, lead, hit, 16, vio, gate(t, 14.9, 15.1, 15.9, 16.6));
        if (hit) { const fl = gate(t, 15.4, 15.6, 16.0, 17.2); if (fl > 0) { b.save(); b.globalCompositeOperation = 'lighter'; glow(b, hit[0], hit[1], 1400 * fl, '#e0c0ff', fl); glow(b, hit[0], hit[1], 400, white, fl); b.restore(); } }
        b.restore();
        // the rain of light and five lights falling below the clouds (3)
        lightRain(c, X, Y, t, 16.2, 260, gate(t, 16.2, 17, 19.6, 20.5), 0, -Y * 0.6);
        const fallU = phase(t, 17.2, 20.2);
        if (fallU > 0 && fallU < 1) {
          c.save(); c.globalCompositeOperation = 'lighter';
          for (let j = 0; j < 5; j++) {
            const x0 = (j - 2) * 70, y0 = -Y * 0.15, p = [x0 + (j - 2) * 220 * fallU, y0 + Y * 1.3 * fallU * fallU];
            const tl = [x0 + (j - 2) * 220 * max(0, fallU - 0.15), y0 + Y * 1.3 * max(0, fallU - 0.15) ** 2];
            line(c, [tl, p], rgba(TEAM[j].g, 0.7), 10); glow(c, ...p, 60, TEAM[j].g, 0.9); disc(c, ...p, 5, white);
          }
          c.restore();
        }
      }
      // the feather: born at the gate (7.6 s), tumbling down after the strike, past the street, to the card
      const fth = (() => {
        if (t < 7.6) return null;
        if (t < 20.6) return { p: [lerp(0, -X * 0.3, rise(t, 7.6, 20)) + 60 * sin(t * 0.9), lerp(-Y * 0.55, Y * 0.2, rise(t, 8, 20.4))], s: 0.9 + 0.3 * gate(t, 15.5, 16, 17, 19), ang: 0.4 * sin(t * 1.3), flip: cos(t * 1.7), hot: gate(t, 7.6, 8.4, 9.6, 11) };
        if (t < 26) return { p: [X * 0.5 - 600 * phase(t, 20.6, 26), -Y * 0.5 + 0.9 * Y * rise(t, 20.6, 26)], s: 0.6, ang: 0.5 * sin(t * 1.4), flip: cos(t * 1.9), hot: 0 };
        return null;
      })();

      // 4. Ten days later (20.6 to 26 s): the street; a red light catches a runaway stroller.
      if (t >= 20.4 && t < 26.2) {
        const u = phase(t, 20.4, 26.2), cx = 3500 - 300 * u;
        const P = aim([cx, hillY(cx) + 70, 30], [cx - 1000, hillY(cx - 1000) + 40, 70 + 20 * u], 0, { f: f0 });
        skyBack(b, X, Y, P, SKIES.day, { sun: [-1.8, 0.4], sunC: '#fff0d0' });
        const items = [];
        seaAndLand(items, b, P, { glint: 0.8, t, sea: ['#9ad8f0', '#3a8ab8', '#104878'], land: ['#a8b890', '#7a8a68', '#4a5a40'] });
        cityItems(items, b, P, X, Y, { lit: 0.9 }, 6000);
        towerItems(items, P, { c: b, t, upTo: CUT, broken: true, fog: ['#e8f6ff', 3000, 9000] });
        paint(items);
        street(b, P, ['#b8b4ac', '#8a8680', '#5a5854']);
        // the stroller: rolls downhill from beside the camera, then the red light stops it
        const roll = rise(t, 21.2, 24.3), sx = lerp(cx - 120, cx - 900, roll * roll), sp = [sx, hillY(sx), 120], q = P.proj(sp);
        if (q) {
          const s = P.f / q[2];
          stroller(b, q[0], q[1], s * 1.6, t, -roll * 18, 1);
          const catchU = phase(t, 23.4, 24.3);
          if (catchU > 0) {
            const from = [q[0] + X * 0.9, q[1] - Y * 1.2], at = [q[0] + 70 * s, q[1]], p = curve(from, [q[0] + X * 0.2, q[1] - Y * 0.1], at, ease(catchU));
            b.save(); b.globalCompositeOperation = 'lighter';
            ribbon(b, Array.from({ length: 14 }, (_, k2) => curve(from, [q[0] + X * 0.2, q[1] - Y * 0.1], at, ease(max(0, catchU - (13 - k2) * 0.03)))), 30 * s + 6, TEAM[RED].g, 1);
            glow(b, ...p, 160 * s + 40, TEAM[RED].g, 1); b.restore();
            if (catchU >= 1) angel(b, at[0] + 30 * s, at[1], s * 0.72, RED, { suit: 0, face: -1, halo: 0.6 * (1 - rise(t, 24.3, 25.5)), raise: 0.2 });
          }
        }
        motes(b, X, Y, t, 120, '#fff4d8', 0.35, 20);
        const lbl = gate(t, 20.7, 21.1, 22.6, 23.2);
        if (lbl > 0) { c.save(); c.globalAlpha *= lbl; label(c, 0, -Y * 0.62, 'TEN DAYS LATER', wide ? 40 : 34, rgba(white, 0.9), 700); c.restore(); }
        if (t < 21.2) full(c, X, Y, rgba(white, 1 - phase(t, 20.4, 21.2)));
      }
      if (fth && t < 26) feather(t < 20.6 ? c : b, fth.p[0], fth.p[1], fth.s * (wide ? 1.2 : 1), fth.ang, fth.flip, 1, fth.hot);
      // 5. The boy and the card (26 to 29.8 s): on the seafront tiles a blank card glows; a boy picks it up.
      if (t >= 26 && t < 29.8) {
        const pr = promenade(b, X, Y, t, { pos: [-560, 70, -3520], f: f0 });
        const [cy, cs] = pr.at(0.78), cardP = [-X * 0.05, cy], up = rise(t, 28.2, 29.5);
        const by = boy(b, lerp(X * 1.15, cardP[0] + 90 * cs, rise(t, 26.2, 27.8)), cy + 8, cs * 1.3, { step: t * 9 * (1 - rise(t, 27.4, 27.8)), face: -1, crouch: gate(t, 27.6, 28.0, 28.8, 29.3), reach: gate(t, 27.8, 28.2, 29.6, 30) });
        const cp = up > 0 && by ? mix(cardP, [by[0] - 10 * cs, by[1] - 130 * up * cs], up) : cardP;
        b.save(); b.globalCompositeOperation = 'lighter'; glow(b, ...cp, 170 * cs, '#fff4d0', 0.5 + 0.3 * sin(t * 4)); b.restore();
        card(b, cp[0], cp[1], 66 * cs, lerp(1.25, 0.1, up), lerp(0.3, 1, up), 'blank', t, 1);
        const fu = rise(t, 26, 28.2);
        feather(c, lerp(-X * 0.4, cp[0] + 46 * cs, fu) + 40 * sin(t * 1.6) * (1 - fu), lerp(-Y * 0.65, cp[1] - 34 * cs, fu), cs * (wide ? 1.3 : 1.1), lerp(0.5 * sin(t * 1.4), 1.3, fu), lerp(cos(t * 1.9), 1, fu), 1, 0.3 * fu);
        motes(b, X, Y, t, 140, '#fff4d8', 0.35, 30);
        if (t < 26.5) full(c, X, Y, rgba(white, 1 - phase(t, 26, 26.5)));
      }

      // 6-10. The stand-off on the seafront (29.6 to 46.4 s): the sky cracks over the sea and the swarm pours out onto
      // the promenade; the five face it; four change, the fifth hand is empty; a soldier cages the four; the boy runs the
      // card back; the three tribes wake (wind, quake, wave) and the cage and the swarm are swept away.
      if (t >= 29.6 && t < 46.4) {
        const storm = rise(t, 29.8, 31.5) * (1 - rise(t, 44.2, 46.2));
        let cq = [-X * 0.4, -Y * 0.6];
        const pr = promenade(b, X, Y, t, { storm, pos: [-420 + 40 * sin(t * 0.3), 150, -3600 - 120 * phase(t, 29.6, 46.4)], f: f0, sky: P => { cq = [-X * 0.4, P.horizon - Y * 0.6]; skyCrack(b, ...cq, X * 1.1, rise(t, 30, 31.6) * (1 - rise(t, 44.4, 45.6)), t, 1); } });
        const at = pr.at, wind = gate(t, 43.3, 43.6, 44.6, 45.4), quake = gate(t, 43.6, 43.9, 45, 45.8), wave = gate(t, 43.9, 44.3, 45.2, 46.2);
        // the swarm pours out of the crack and lands on the left of the promenade (6)
        const landed = [];
        swarm.forEach((s, i) => {
          if (i >= 64) return;
          const t0 = 31 + s[0] * 2.6, uu = phase(t, t0, t0 + 1.5);
          if (uu <= 0) return;
          const d = 0.05 + 0.55 * s[2], [gy, gs] = at(d), lx = -X * (1.15 - 0.95 * s[1]) + 60 * d;
          const from = [cq[0] + (s[1] - 0.5) * X * 0.9, cq[1]];
          const swept = rise(t, 43.5 + s[3] * 0.6, 44.6 + s[3] * 0.6);
          if (uu < 1) {
            const p = curve(from, [lerp(from[0], lx, 0.2), from[1] + 80], [lx, gy], ease(uu));
            b.save(); b.globalCompositeOperation = 'lighter'; glow(b, ...p, 60 * gs, vio, 0.6); b.restore();
            bugSoldier(b, p[0], p[1], gs * (0.4 + 0.6 * uu), t, 1, { walk: 0, arms: 0.6, seed: i });
          } else if (swept < 1) landed.push([lx - swept * X * 1.2, gy - swept * 300 * gs, gs, i, swept, d]);
        });
        landed.sort((p, q) => p[5] - q[5]);
        for (const g of landed) bugSoldier(b, g[0] + 16 * sin(t * 0.8 + g[3]), g[1], g[2], t, 1 - g[4], { walk: 0.3, seed: g[3], face: 1, arms: 0.2 * sin(t * 2 + g[3]) + 0.2 });
        // Mizogu: a taller soldier with spines steps forward and casts the cage (8)
        const mzA = rise(t, 36.8, 37.6) * (1 - rise(t, 44.0, 45.0)), [my, ms] = at(0.62);
        if (mzA > 0) { b.save(); b.globalCompositeOperation = 'lighter'; glow(b, -X * 0.12, my - 120 * ms, 260 * ms, vio, 0.5 * mzA); b.restore(); }
        bugSoldier(b, -X * 0.12 - 300 * rise(t, 44.0, 45.0), my, ms * 1.35, t, mzA, { spines: true, arms: gate(t, 37.4, 38, 39.8, 40.6), walk: 0.2, face: 1 });
        // the wave (10): a crest of light rises out of the sea and breaks over the swarm's side
        if (wave > 0) {
          const crest = lerp(pr.yR, pr.hz - Y * 0.7, ease(wave)), pts = [];
          for (let q = 0; q <= 30; q++) { const xx = -X * 1.4 + q * X * 1.9 / 30; pts.push([xx, crest + 40 * sin(q * 0.7 + t * 4) + (q / 30) ** 2 * (pr.yR - crest)]); }
          b.save(); b.globalAlpha *= wave;
          poly(b, [...pts, [X * 0.5, Y * 1.4], [-X * 1.4, Y * 1.4]], fade(b, 0, crest - 60, 0, Y, rgba('#dff6ff', 0.9), rgba(TEAM[3].g, 0.55), rgba('#0a3a7a', 0.15)));
          b.globalCompositeOperation = 'lighter'; line(b, pts, rgba(white, 0.9), 6); glow(b, -X * 0.6, crest + 60, X * 0.8, TEAM[3].g, 0.5);
          for (let q = 0; q < 80; q++) { const p = pts[floor(noise(q + 2200) * 30)]; disc(b, p[0] + (noise(q + 2201) - 0.5) * 60, p[1] - noise(q + 2202) * 90 * wave, 2 + 4 * noise(q + 2203), rgba(white, 0.7)); }
          b.restore();
        }
        // the five, side on, facing the swarm; red stands apart on the right
        const SPOT = { 0: [0.14, 0.6], 1: [0.3, 0.72], 3: [0.46, 0.6], 4: [0.62, 0.72], 2: [0.86, 0.9] };
        const cageU = rise(t, 37.8, 38.6), cageOff = rise(t, 44.2, 44.9);
        const order = [0, 3, 1, 4, 2], hands = {};
        for (const j of order) {
          const isRed = j === RED, [ax0, d] = SPOT[j], [ay, as] = at(d), ax = ax0 * X;
          const changeT = isRed ? 41.9 : 34.4 + FIRST4.indexOf(j) * 0.35;
          const suit = rise(t, changeT, changeT + 0.6);
          const dev = isRed ? rise(t, 41.4, 41.9) : rise(t, changeT - 0.9, changeT - 0.2);
          const raise = isRed ? gate(t, 41.0, 41.4, 43.2, 44.0) : gate(t, changeT - 1.2, changeT - 0.8, 36.6, 37.2);
          hands[j] = angel(c, ax, ay, as * (wide ? 1.05 : 0.9), j, { suit, raise, device: raise > 0.3 ? dev : null, hot: gate(t, changeT - 0.1, changeT, changeT + 0.2, changeT + 0.9), t, face: -1,
            halo: 0.6 * gate(t, changeT, changeT + 0.2, changeT + 0.6, changeT + 1.6) + 0.55 * gate(t, 43.2, 43.6, 45.4, 46.2), step: isRed && t > 38.4 && t < 39.2 ? t * 9 : 0 });
          lit[j] = max(lit[j], suit);
          if (suit > 0 && suit < 1) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, ax, ay - 110 * as, 300 * as, TEAM[j].g, 1 - suit); for (let q = 0; q < 24; q++) { const an = q * tau / 24 + t, r = 60 + 220 * suit; disc(c, ...polar(ax, ay - 110 * as, an, r * as), 3, rgba(TEAM[j].g, 1 - suit)); } c.restore(); }
        }
        const [ry, rs] = at(SPOT[RED][1]), rx = SPOT[RED][0] * X;
        // the empty hand (7): a dim outline where his card should be
        const empty = gate(t, 35.4, 35.8, 37.4, 38);
        if (empty > 0) { c.save(); c.globalAlpha *= empty; card(c, rx - 44 * rs, ry - 230 * rs, 34 * rs, -0.2, 1, 'blank', t, 0.35); ring(c, rx - 44 * rs, ry - 230 * rs, 44 * rs + 6 * sin(t * 6), rgba(white, 0.5), 2); c.restore(); }
        // the cage of violet bars over the four (8), broken by the tribes (10)
        if (cageU > 0 && cageOff < 1) {
          const [fy, fs] = at(0.84), [by2, bs] = at(0.48), x0 = 0.0, x1 = X * 0.76, drop = (1 - cageU) * Y * 1.6;
          c.save(); c.globalAlpha *= 1 - cageOff; c.globalCompositeOperation = 'lighter';
          for (const [yy, ss, aa] of [[by2, bs, 0.35], [fy, fs, 0.75]]) {
            const top = yy - 300 * ss - drop;
            for (let q = 0; q <= 14; q++) {
              const bx = lerp(x0, x1, q / 14), sh = cageOff * (q % 2 ? 1 : -1) * 140;
              line(c, [[bx + sh, top - sh], [bx + sh * 1.6, yy - drop * 0.2 + sh]], rgba(vio, 0.6 * aa), 9 * ss); line(c, [[bx + sh, top - sh], [bx + sh * 1.6, yy - drop * 0.2 + sh]], rgba('#f0dcff', 0.8 * aa), 2.5 * ss);
            }
            line(c, [[x0, top], [x1, top]], rgba('#f0dcff', 0.8 * aa), 5 * ss);
          }
          glow(c, x1 * 0.5, at(0.66)[0] - 150, X * 0.5, vio, 0.25);
          c.restore();
        }
        // the boy runs in and throws the card; it spins through the air to red (9)
        const [boyY, boyS] = at(0.97), bA = gate(t, 39.2, 39.6, 42.8, 43.6), boyX = lerp(X * 1.25, X * 1.02, rise(t, 39.2, 40.4));
        if (bA > 0) boy(c, boyX, boyY, boyS * 1.2, { step: t * 11 * (1 - rise(t, 40.2, 40.5)), face: -1, reach: gate(t, 40.3, 40.6, 41, 41.6), a: bA });
        const throwU = phase(t, 40.6, 41.5);
        if (throwU > 0 && throwU < 1) {
          const from = [boyX - 40 * boyS, boyY - 120 * boyS], to = hands[RED] ? [rx + 34 * rs * 0.9 * -1, ry - 220 * rs] : [rx, ry - 200 * rs], ctl = [(from[0] + to[0]) / 2, min(from[1], to[1]) - Y * 0.45];
          const p = curve(from, ctl, to, ease(throwU));
          c.save(); c.globalCompositeOperation = 'lighter'; ribbon(c, Array.from({ length: 12 }, (_, q) => curve(from, ctl, to, ease(max(0, throwU - (11 - q) * 0.03)))), 16, '#fff0c0', 1); glow(c, ...p, 90, '#fff4d0', 0.9); c.restore();
          card(c, ...p, 48 * rs, t * 5, cos(t * 14), t < 41.1 ? 'blank' : RED, t, 1);
        }
        const tensei = gate(t, 41.9, 42.1, 43.2, 43.8);
        if (tensei > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, rx, ry - 120 * rs, 700 * tensei, TEAM[RED].g, tensei); c.restore(); c.save(); c.globalAlpha *= tensei; label(c, 0, -Y * 0.3, 'TENSEI!', wide ? 76 : 60, white); c.restore(); }
        // wind (sky tribe) sweeps right to left; the ground cracks with light (land tribe)
        if (wind > 0) { streaks(c, X, Y, t, -2800, wind, 90, 1700, white, -Y, Y * 0.6); streaks(c, X, Y, t, -2400, wind * 0.8, 40, 1800, TEAM[1].g, -Y, Y * 0.6); streaks(c, X, Y, t, -2600, wind * 0.8, 40, 1900, TEAM[2].g, -Y, Y * 0.6); }
        if (quake > 0) {
          c.save(); c.globalCompositeOperation = 'lighter';
          for (let q = 0; q < 10; q++) {
            const j = q % 2 ? 0 : 4, [qy] = at(SPOT[j][1] + (noise(q + 2000) - 0.5) * 0.2), pts = [[SPOT[j][0] * X, qy]];
            for (let s2 = 1; s2 < 9; s2++) pts.push([pts[s2 - 1][0] - 90 * quake - noise(q * 9 + s2 + 2001) * 60, qy + (noise(q * 9 + s2 + 2002) - 0.5) * 40 - s2 * 8]);
            line(c, pts, rgba(TEAM[j].g, 0.85 * quake), 4); line(c, pts, rgba(white, 0.7 * quake), 1.4);
          }
          c.restore();
          for (let q = 0; q < 14; q++) { const [qy, qs] = at(0.3 + noise(q + 2050) * 0.5), qx = -X * (0.1 + noise(q + 2051)); puffs(c, qx, qy, 120 * qs, quake, q + 40, '#d8ccb8'); }
        }
        if (cageOff > 0 && cageOff < 1) lightRain(c, X, Y, t, 44.2, 140, 1 - cageOff, X * 0.38, at(0.6)[0] - 300, 0.5);
        motes(b, X, Y, t, 120, storm > 0.5 ? '#d8b0ff' : '#fff4d8', 0.3, 40);
        if (t < 30.1) full(c, X, Y, rgba(white, 1 - phase(t, 29.6, 30.1)));
      }
      for (let j = 0; j < 5; j++) if (t > 44 && t < 46.4) lit[j] = 1 + 0.5 * gate(t, 43.3 + (TEAM[j].tribe === 'sky' ? 0 : TEAM[j].tribe === 'land' ? 0.3 : 0.6), 43.6, 44.4, 45.4);

      // 11-12. The card fan (45.8 to 49 s): six slots, five turn to colour, one stays blank; the key comes to the middle
      // of the page and its wings open past its edge.
      if (t >= 45.8) {
        b.fillStyle = fade(b, 0, -Y, 0, Y, '#0c1a3a', '#2a6aa0', '#cfeeff'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
        for (let q = 0; q < 9; q++) cloud(b, -X * 1.2 + q * X * 0.32 + 30 * sin(t + q), Y * 0.7 + 30 * noise(q + 2300), 1.2 + noise(q + 2301), '#ffffff', '#a8c4e0', white, 0.4);
        b.save(); b.globalCompositeOperation = 'lighter'; for (let r = 0; r < 14; r++) { const an = -PI / 2 + (r - 6.5) * 0.16; line(b, [[0, Y * 1.1], polar(0, Y * 1.1, an, Y * 2.4)], rgba('#fff6dc', 0.08), 40); } b.restore();
        lightRain(b, X, Y, t, 44, 160, 0.5, 0, -Y * 1.4);
        const fanA = rise(t, 45.9, 46.4) * (1 - rise(t, 47.3, 47.8));
        for (let q = 0; q < 6; q++) {
          const an = (q - 2.5) * 0.22, cp = polar(0, Y * 1.0, -PI / 2 + an, Y * 1.3), fl = q < 5 ? lerp(-1, 1, rise(t, 46.2 + q * 0.16, 46.6 + q * 0.16)) : -1 + 0.15 * sin(t * 3);
          if (q < 5) { const fl2 = gate(t, 46.4 + q * 0.16, 46.5 + q * 0.16, 46.7 + q * 0.16, 47.2 + q * 0.16); if (fl2 > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, ...cp, 160, TEAM[q].g, fl2 * fanA); c.restore(); } }
          card(c, cp[0], cp[1], wide ? 100 : 74, an, fl, q < 5 ? q : 'blank', t, fanA * (q < 5 ? 1 : 0.5));
          if (q === 5 && fanA > 0) ring(c, cp[0], cp[1], 74 + 6 * sin(t * 3), rgba(white, 0.22 * fanA), 1.5);
        }
      }
      // the key: in its corner, the marks lighting as each card goes in; at the end it comes to the middle and its wings
      // spread past its edge into wings the size of the page (12)
      const mid = rise(t, 46.9, 47.6), kc = mix(kp, [0, -Y * 0.08], mid), kzc = lerp(kzNow, wide ? 0.95 : 1.05, mid);
      const wo = rise(t, 47.4, 48.7);
      if (wo > 0) {
        c.save(); c.globalCompositeOperation = 'lighter'; glow(c, kc[0], kc[1], hypot(X, Y) * wo, '#dff6ff', 0.6 * wo); c.restore();
        wings(c, kc[0], kc[1] + 6 * kzc, hypot(X, Y) * 0.95 * wo, wo, cyan, 1);
        featherField(c, Array.from({ length: 220 }, (_, i) => { const an = noise(i + 2100) * tau, r = (0.15 + noise(i + 2101)) * hypot(X, Y) * 1.3 * wo; return [kc[0] + cos(an) * r, kc[1] + sin(an) * r * 0.8, 6 + 14 * noise(i + 2102), an + t, sin(t * 3 + i)]; }), wo);
      }
      keyLight(c, kc, kzc, t, lit, enter * (1 - rise(t, 48.4, 49)));
      place(key, kc[0], kc[1], kzc, 0, 1 - rise(t, 48.6, 49));
      const fin = rise(t, 48.3, 49);
      if (fin > 0) { glow(c, kc[0], kc[1], 200 + 2600 * fin, '#e8f8ff', fin); full(c, X, Y, rgba('#f4fbff', fin)); }
      // the reveal: the first scene opens out of the key's wings
      if (t < 2.2) { const rv = rise(t, 0.3, 2.2), r = lerp(30, hypot(X, Y) * 1.5, rv); c.save(); c.beginPath(); c.rect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6); c.arc(kp[0], kp[1], r, 0, tau, true); c.fillStyle = '#0a1428'; c.fill('evenodd'); c.restore(); ring(c, kp[0], kp[1], r, rgba(gold, 0.9 * (1 - rv)), 5); }
    })).finished;
    if (rotor.isConnected && !reduced()) {
      const veil = pageLayer();
      svgEl('rect', { width: '100%', height: '100%', fill: '#f4fbff' }, veil);
      veil.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 900 }).finished.then(() => veil.remove(), () => veil.remove());
    }
  }

  // ---- The elbow caps: the robot's part 31, one per elbow, cropped from the render. ----
  function capPiece({ vector }, side) {
    const g = vector(root.SentaiRobot.render([31], { cradle: false }), -19, -17, 38, 34);
    const svg = g.firstElementChild;
    if (svg) { svg.setAttribute('viewBox', side < 0 ? '93.5 213 38 34' : '268.5 213 38 34'); svg.setAttribute('overflow', 'hidden'); }
    return g;
  }
  // Each cap flies on a pair of small feathered wings of light, beating.
  function capWings(c, x, y, z, t, a = 1, sd = 1) {
    if (a <= 0) return;
    const beat = 0.55 + 0.45 * sin(t * 9 + sd);
    wings(c, x, y, 70 * z, beat, cyan, a * 0.9);
    c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y, 90 * z, '#dff6ff', 0.55 * a); c.restore();
  }

  // ================================= ACT 2: The Floating Stair (44 s score) =================================
  // Set pieces, not a chase: up out of the light above the cloud sea; leaps up the tower's floating drums as they rise
  // into steps (a still watcher on a far drum); a river of wind with the two sky lights; a card door to a canyon where
  // pillars toss the caps upward; a second door to the sea, a dive and a waterspout; Dereputa's ship blocks the sky and
  // the feather turns its beam aside; the hive ship through a break in the clouds; a storm of feathers.
  const STAIR = Array.from({ length: 9 }, (_, j) => ({ p: [1100 * cos(j * 0.85), 3400 + j * 380, 1100 * sin(j * 0.85) + j * 300], i: CUT + (j % 8), yaw: j * 0.7 }));
  const capOn = (P, w, z0 = 1) => { const q = P.proj(w); return q ? { q, z: P.f * 70 / q[2] / 38 * z0 } : null; };
  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y, place, shoot } = sc, caps = [capPiece(sc, -1), capPiece(sc, 1)];
    for (const p of pieces) p.style.visibility = 'hidden';
    const wide = X > 700, f = wide ? 680 : 740;
    const cuts = [0, 4, 12.5, 18, 20, 26, 27.5, 33, 38.5, 44];
    const storm = Array.from({ length: 700 }, (_, i) => [noise(i + 3000), noise(i + 3001), noise(i + 3002), noise(i + 3003)]);
    const bubbles = Array.from({ length: 160 }, (_, i) => [noise(i + 3100), noise(i + 3101), noise(i + 3102)]);

    const job = shoot(duration, safe('Act 2', (b, c, ts) => {
      const s = ts * 44000 / duration;
      let k = 0;
      while (k < cuts.length - 2 && s >= cuts[k + 1]) k++;
      const u = s - cuts[k], len = cuts[k + 1] - cuts[k], U = clamp(u / len, 0, 1);
      let capAt = null, capZ = 1, fthAt = null, roll = 0, capHide = 0;
      const items = [];

      if (k === 0) {            // up out of the light above the cloud sea
        const P = aim([-600, 2700 + 900 * ease(U), -1800], [0, 3400 + 700 * U, 0], 0, { f });
        skyBack(b, X, Y, P, SKIES.day, { sun: [-0.6, 0.5], sunC: '#fff4d8' });
        cloudDeck(items, b, P, 2900, [white, '#b8cce0', white], { drift: s * 60 });
        STAIR.forEach(d => { const [r0, r1] = drumR(d.i), dd = { c: d.p, r0, r1, h: DH, yaw: d.yaw + s * 0.05, tilt: 0.05 * sin(s * 0.7 + d.i) }; items.push({ d: depthKey(P, d.p), draw: () => drawFaces(b, P, drumFaces(dd), { fog: ['#e8f6ff', 4000, 14000] }) }); });
        paint(items);
        b.save(); b.globalCompositeOperation = 'lighter';
        for (let r = 0; r < 16; r++) { const an = -PI / 2 + (r - 7.5) * 0.12 + 0.03 * sin(s + r); line(b, [[0, Y * 1.3], polar(0, Y * 1.3, an, Y * 2.6)], rgba('#fff6dc', 0.1 * (1 - rise(u, 2, 4))), 50); }
        b.restore();
        featherField(c, Array.from({ length: 90 }, (_, i) => [(noise(i + 3050) - 0.5) * X * 2.4, Y * 1.2 - frac(noise(i + 3051) + s * 0.18 * (0.5 + noise(i + 3052))) * Y * 2.6, 5 + 9 * noise(i + 3053), s + i, sin(s * 3 + i)]), 0.8);
        const rp = [0, lerp(Y * 1.2, -Y * 0.05, rise(u, 0.4, 3.4))];
        capAt = [[rp[0] - 70, rp[1]], [rp[0] + 70, rp[1]]]; capZ = 1.4;
        fthAt = [rp[0] + 40 * sin(s * 2), rp[1] - 140];
        c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 0, Y * 0.9, 900 * (1 - rise(u, 0, 2.5)), '#fff6dc', 1); c.restore();
      } else if (k === 1) {     // the floating stair: leap drum to drum, each rising as it is landed on; the watcher
        const leap = u / len * 7.99, j = floor(leap), lu = frac(leap);
        const dj = q => { const d = STAIR[q]; return [d.p[0], d.p[1] + 140 * rise(u, (q - 0.3) * len / 8, (q + 0.6) * len / 8) + 30 * sin(s + q), d.p[2]]; };
        const a0 = dj(j), a1 = dj(min(8, j + 1)), mid = mix3(a0, a1, ease(lu));
        const at = [mid[0], mid[1] + DH + 70 + 420 * sin(lu * PI), mid[2]];
        const side = [at[0] - 1000 * cos(0.5 + s * 0.05), at[1] + 240, at[2] - 1000 * sin(0.5 + s * 0.05) - 380];
        const P = aim(side, [at[0], at[1] - 60, at[2]], 0.05 * sin(s * 0.6), { f });
        roll = P.roll;
        b.save(); b.rotate(roll);
        skyBack(b, X, Y, P, SKIES.day, { sun: [-0.6, 0.5], sunC: '#fff4d8' });
        cloudDeck(items, b, P, 2700, [white, '#b8cce0', white], { drift: s * 50, far: 14000 });
        STAIR.forEach((d, q) => {
          const p = dj(q), [r0, r1] = drumR(d.i), dd = { c: p, r0, r1, h: DH, yaw: d.yaw + s * 0.05, tilt: 0.05 * sin(s * 0.7 + q), roll: 0.04 * cos(s * 0.6 + q) };
          items.push({ d: depthKey(P, [p[0], p[1] + DH / 2, p[2]]), draw: () => {
            drawFaces(b, P, drumFaces(dd), { fog: ['#e8f6ff', 4000, 14000] });
            const landed = gate(u, q * len / 8 - 0.1, q * len / 8 + 0.1, q * len / 8 + 0.4, q * len / 8 + 1.2), top = P.proj([p[0], p[1] + DH + 4, p[2]]);
            if (landed > 0 && top) { b.save(); b.globalCompositeOperation = 'lighter'; ring(b, top[0], top[1], (r1 + 60 * landed) * P.f / top[2], rgba(gold, landed), 5); glow(b, top[0], top[1], 500 * P.f / top[2], '#fff0c0', landed * 0.7); b.restore(); }
          } });
        });
        // the watcher: a still shape with a faint glint on a far drum, no colour
        const wd = [-3400, 4600, 4200], wq = P.proj(wd);
        if (wq) items.push({ d: depthKey(P, wd), draw: () => {
          const ws = P.f / wq[2];
          drawFaces(b, P, drumFaces({ c: [wd[0], wd[1] - DH, wd[2]], r0: 220, r1: 214, h: DH, yaw: 0.3 }), { fog: ['#e8f6ff', 3000, 9000] });
          b.save(); b.globalAlpha *= rise(u, 3.5, 5) * 0.85; b.translate(wq[0], wq[1] + 4 * ws); b.scale(ws * 1.4, ws * 1.4);
          poly(b, [[-22, 0], [22, 0], [18, -100], [26, -160], [12, -196], [-12, -196], [-26, -160], [-18, -100]], fade(b, -26, -196, 26, 0, '#8a9aac', '#4a5868', '#1a2028'));
          b.restore();
          const gl = gate(u, 5.6, 5.9, 6.2, 6.9);
          if (gl > 0) { b.save(); b.globalCompositeOperation = 'lighter'; const gp = [wq[0] + 6 * ws, wq[1] - 250 * ws]; glow(b, ...gp, 60, white, gl); line(b, [[gp[0] - 30 * gl, gp[1]], [gp[0] + 30 * gl, gp[1]]], rgba(white, gl), 2); line(b, [[gp[0], gp[1] - 18 * gl], [gp[0], gp[1] + 18 * gl]], rgba(white, gl), 2); b.restore(); }
        } });
        paint(items);
        b.restore();
        const L = capOn(P, [at[0] - 70, at[1], at[2]]), R = capOn(P, [at[0] + 70, at[1], at[2]]);
        if (L && R) { capAt = [turn(L.q, roll), turn(R.q, roll)]; capZ = L.z; }
        const fq = P.proj([at[0] + 40 * sin(s * 2), at[1] + 220, at[2]]);
        if (fq) fthAt = turn(fq, roll);
        motes(c, X, Y, s, 120, '#fff4d8', 0.35, 60);
      } else if (k === 2) {     // the sky domain: a river of wind above the cloud sea, two sky lights alongside
        const P = camera([0, 3600 + 80 * sin(u * 0.8), u * 900], 0.1 * sin(u * 0.4), -0.08, 0.1 * sin(u * 0.7), { f });
        roll = P.roll;
        b.save(); b.rotate(roll);
        skyBack(b, X, Y, P, SKIES.high, { sun: [0.6, 0.35], sunC: '#fff4d8' });
        // the hive ship through a break in the clouds above (late in the shot)
        const hv = farPoint(P, 0.2, 0.42);
        if (hv) { const ha = gate(u, 2.8, 3.6, 4.8, 5.4); if (ha > 0) { hiveShip(b, hv[0], hv[1], 0.45, s, ha * 0.9); cloud(b, hv[0] - 300, hv[1] + 120, 2.2, white, '#c8d8ea', white); cloud(b, hv[0] + 380, hv[1] + 80, 2.0, white, '#c8d8ea', white); } }
        cloudDeck(items, b, P, 2900, [white, '#a8bcd4', white], { drift: 0, far: 14000 });
        paint(items);
        // the river: bands of light curving away to the vanishing point
        b.save(); b.globalCompositeOperation = 'lighter';
        for (let q = 0; q < 16; q++) {
          const lane = (q - 7.5) * 46, pts = [];
          for (let s2 = 0; s2 < 22; s2++) { const zz = u * 900 + 160 + s2 * 240, w = [lane + 300 * sin(zz * 0.0011 + q * 0.35) + 80 * sin(s * 0.8 + q), 3470 + 70 * sin(zz * 0.002 + q) + 30 * sin(s * 2 + q), zz]; const pq = P.proj(w); if (pq) pts.push([pq[0], pq[1]]); }
          if (pts.length > 3) { const col = q % 5 === 1 ? TEAM[1].g : q % 5 === 3 ? TEAM[2].g : '#dff6ff'; ribbon(b, pts.slice().reverse(), 26 + 10 * noise(q + 3200), col, 0.5); line(b, pts, rgba(white, 0.35), 1.5); }
        }
        b.restore();
        b.restore();
        streaks(c, X, Y, s, 1800, 0.9, 120, 3200, white, -Y, Y);
        featherField(c, Array.from({ length: 80 }, (_, i) => [(-X * 1.2 + frac(noise(i + 3300) - s * 0.25 * (0.5 + noise(i + 3301))) * X * 2.4), (noise(i + 3302) - 0.5) * Y * 1.8, 5 + 8 * noise(i + 3303), s * 2 + i, sin(s * 4 + i)]), 0.9);
        capAt = [[-70 + 30 * sin(s * 1.3), Y * 0.12 + 20 * sin(s * 2)], [70 + 30 * sin(s * 1.3), Y * 0.12 + 20 * sin(s * 2 + 0.5)]]; capZ = 1.25;
        fthAt = [40 * sin(s * 1.7), Y * 0.12 - 150];
        // the two sky lights, banking either side
        c.save(); c.globalCompositeOperation = 'lighter';
        for (const [j, sd] of [[1, -1], [2, 1]]) {
          const pp = tt => [sd * (X * 0.5 + 60 * sin(tt * 1.1 + sd)), -Y * 0.05 + 50 * sin(tt * 1.7 + sd)];
          ribbon(c, Array.from({ length: 16 }, (_, q) => { const p = pp(s - (15 - q) * 0.04); return [p[0] + sd * (15 - q) * 26, p[1] + (15 - q) * 8]; }), 26, TEAM[j].g, 0.9);
          const p = pp(s); glow(c, ...p, 120, TEAM[j].g, 0.9); glow(c, ...p, 34, white, 0.9);
          wings(c, p[0], p[1], 90, 0.6 + 0.4 * sin(s * 6 + j), TEAM[j].g, 0.7);
        }
        c.restore();
      } else if (k === 3 || k === 5) {   // a card door: a huge card flips open on its left edge and the light pours through
        const next = k === 3 ? ['#e8b878', '#a8703a'] : ['#7ad8ff', '#1a6aaa'];
        b.fillStyle = fade(b, 0, -Y, 0, Y, k === 3 ? '#1c6ea8' : '#5a3a2a', k === 3 ? sky0 : '#b88a5a', k === 3 ? '#e8f6ff' : '#e8c89a'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
        const open = rise(u, 0.4, 1.3), push = rise(u, 1.0, len), cw = (wide ? 300 : 240) * (1 + 3 * push * push), chh = cw * 1.45;
        const hinge = [-cw / 2, 0];
        b.save(); b.globalCompositeOperation = 'lighter'; glow(b, 0, 0, cw * 1.4, next[0], 0.5 + 0.5 * open); b.restore();
        poly(b, [[-cw / 2, -chh / 2], [cw / 2, -chh / 2], [cw / 2, chh / 2], [-cw / 2, chh / 2]], fade(b, 0, -chh / 2, 0, chh / 2, light(next[0], 0.4), next[0], next[1]));
        b.save(); b.translate(...hinge); b.scale(cos(open * PI * 0.48), 1); b.translate(-hinge[0], -hinge[1]);
        card(b, 0, 0, cw, 0, -1, RED, s, 1);
        b.restore();
        capAt = [[-70, lerp(Y * 0.3, 0, U)], [70, lerp(Y * 0.3, 0, U)]]; capZ = lerp(1.3, 0.6, U); fthAt = [0, lerp(Y * 0.3, 0, U) - 140 * capZ];
        if (u < 0.4) full(c, X, Y, rgba(white, 1 - u / 0.4));
      } else if (k === 4) {     // the land domain: a canyon; pillars rise under the caps and toss them upward
        const P = aim([-260 + 60 * sin(u * 0.7), 880 + 160 * sin(u * 0.5), -700 + 380 * u], [40, 380 + 160 * sin(u * 1.2), 1500 + 380 * u], 0.03 * sin(u), { f });
        roll = P.roll;
        b.save(); b.rotate(roll);
        skyBack(b, X, Y, P, ['#3a6aa0', '#e8a870', '#ffe0b0'], { sun: [0.2, 0.3], sunC: '#ffe0b0' });
        const wall = '#b8784a';
        for (const sd of [-1, 1]) for (let q = 0; q < 14; q++) {
          const z0 = q * 600 - 600, x0 = sd * (700 + 120 * noise(q + 3400 + sd)), h = 1400 + 600 * noise(q + 3410 + sd);
          const pts = [[x0, 0, z0], [x0, 0, z0 + 600], [x0 + sd * 200, h, z0 + 600], [x0 + sd * 160, h, z0]];
          items.push({ d: depthKey(P, cen3(pts)), draw: () => {
            drawFaces(b, P, [{ p: pts, col: q % 2 ? wall : deep(wall, 0.12), ctr: [sd * 2000, h / 2, z0 + 300] }], { fog: ['#ffe0b0', 2500, 8000], L: unit([0.2, 0.8, -0.4]) });
            for (let l = 1; l < 7; l++) { const v = l / 7 + 0.03 * sin(q + l); seg(b, P, mix3(pts[0], pts[3], v), mix3(pts[1], pts[2], v + 0.02 * sin(l * 3 + q)), rgba(l % 2 ? '#5a3418' : '#f0c890', 0.35), 2); }
          } });
        }
        for (let q = 0; q < 7; q++) { const mz = 9000 + q * 700, mx = (q - 3) * 900, mh = 900 + 500 * noise(q + 3420); items.push({ d: 2e5, draw: () => face(b, P, [[mx - 500, 0, mz], [mx + 500, 0, mz], [mx + 380, mh, mz], [mx - 400, mh, mz]], '#d8a070') }); }
        items.push({ d: 1e5, draw: () => face(b, P, [[-1000, 0, -1000], [1000, 0, -1000], [1000, 0, 9000], [-1000, 0, 9000]], q => vfade(b, q, '#e8c090', '#a8784a', '#5a3a20')) });
        // pillars: three tosses
        const tosses = [0.6, 2.4, 4.2], tossZ = q => 900 + q * 820;
        tosses.forEach((t0, q) => {
          const hgt = 60 + 620 * rise(u, t0, t0 + 0.4) * (1 - 0.3 * rise(u, t0 + 1.4, t0 + 2.4)), z0 = tossZ(q), x0 = (q - 1) * 180, r = 120;
          const sides = Array.from({ length: 6 }, (_, a) => { const a0 = a * tau / 6, a1 = (a + 1) * tau / 6; return { p: [[x0 + r * cos(a0), 0, z0 + r * sin(a0)], [x0 + r * cos(a1), 0, z0 + r * sin(a1)], [x0 + r * cos(a1), hgt, z0 + r * sin(a1)], [x0 + r * cos(a0), hgt, z0 + r * sin(a0)]], col: '#a87a56', ctr: [x0, hgt / 2, z0] }; });
          sides.push({ p: Array.from({ length: 6 }, (_, a) => [x0 + r * cos(-a * tau / 6), hgt, z0 + r * sin(-a * tau / 6)]), col: '#d8a878', ctr: [x0, 0, z0] });
          items.push({ d: depthKey(P, [x0, hgt / 2, z0]), draw: () => {
            drawFaces(b, P, sides, { fog: ['#ffe0b0', 2500, 8000], L: unit([0.2, 0.8, -0.4]) });
            b.save(); b.globalCompositeOperation = 'lighter';
            for (let a = 0; a < 6; a += 2) { const a0 = (a + 0.5) * tau / 6; seg(b, P, [x0 + r * 1.01 * cos(a0), 10, z0 + r * 1.01 * sin(a0)], [x0 + r * 1.01 * cos(a0 + 0.3), hgt - 10, z0 + r * 1.01 * sin(a0 + 0.3)], rgba(q % 2 ? TEAM[4].g : TEAM[0].g, 0.6), 3); }
            b.restore();
            const bq = P.proj([x0, 4, z0]), gl = gate(u, t0 - 0.3, t0, t0 + 0.3, t0 + 1.2);
            if (bq && gl > 0) { b.save(); b.globalCompositeOperation = 'lighter'; glow(b, bq[0], bq[1], 600 * P.f / bq[2], q % 2 ? TEAM[4].g : TEAM[0].g, gl); b.restore(); puffs(b, bq[0], bq[1], 260 * P.f / bq[2], phase(u, t0, t0 + 1.2), q * 7 + 1, '#e0b88a'); }
          } });
        });
        paint(items);
        b.restore();
        // the caps ride the pillar tops, then fly the gap to the next
        let w;
        const q = tosses.findIndex((t0, q2) => u < (tosses[q2 + 1] ?? 99) - 0.0001 && u >= t0 - 0.6) , qq = max(0, q);
        const t0 = tosses[qq], hgt = 60 + 620 * rise(u, t0, t0 + 0.4), z0 = tossZ(qq), x0 = (qq - 1) * 180;
        const fly = phase(u, t0 + 0.4, t0 + 1.8), nz = tossZ(qq + 1), nx = qq * 180;
        w = fly > 0 ? [lerp(x0, nx, fly), hgt + 520 * sin(fly * PI) + 100, lerp(z0, nz, fly)] : [x0, hgt + 60, z0];
        if (u < tosses[0]) w = [lerp(-200, -180, u), lerp(900, 200, rise(u, 0, 0.6)), lerp(300, 900, rise(u, 0, 0.6))];
        const L = capOn(P, [w[0] - 70, w[1], w[2]]), R = capOn(P, [w[0] + 70, w[1], w[2]]);
        if (L && R) { capAt = [turn(L.q, roll), turn(R.q, roll)]; capZ = L.z; }
        const fq = P.proj([w[0], w[1] + 200, w[2]]);
        if (fq) fthAt = turn(fq, roll);
        motes(c, X, Y, s, 140, '#ffe0b0', 0.4, 80);
        if (u < 0.4) full(c, X, Y, rgba(white, 1 - u / 0.4));
      } else if (k === 6) {     // the sea domain: skim, dive, and a waterspout of light back up
        const dive = rise(u, 1.2, 1.8) * (1 - rise(u, 3.6, 4.2)), wl = lerp(Y * 0.25, -Y * 1.6, dive);
        b.fillStyle = fade(b, 0, -Y, 0, wl, '#1c6ea8', '#7ac8ef', '#e8f8ff'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
        b.fillStyle = fade(b, 0, wl, 0, Y * 1.8, '#3aa0d8', '#0a4a8a', '#021632'); b.fillRect(-X * 1.8, wl, X * 3.6, Y * 3.6);
        // light shafts and bubbles under water
        b.save(); b.globalCompositeOperation = 'lighter';
        for (let q = 0; q < 12; q++) { const sx = (q - 6) * X * 0.3 + 40 * sin(s * 0.5 + q); poly(b, [[sx - 30, wl], [sx + 30, wl], [sx + 180, Y * 1.6], [sx + 60, Y * 1.6]], rgba('#bfefff', 0.06 + 0.04 * sin(s + q))); }
        b.beginPath();
        for (const bb of bubbles) { const bx = (bb[0] - 0.5) * X * 2.4 + 20 * sin(s * 2 + bb[2] * 9), by = Y * 1.5 - frac(bb[1] + s * 0.15 * (0.4 + bb[2])) * (Y * 1.5 - wl); if (by < wl) continue; const r = 2 + 6 * bb[2]; b.moveTo(bx + r, by); b.arc(bx, by, r, 0, tau); }
        b.strokeStyle = rgba('#dff6ff', 0.55); b.lineWidth = 1.2; b.stroke();
        b.restore();
        // the surface line with spray
        const pts = []; for (let q = 0; q <= 40; q++) { const xx = -X * 1.6 + q * X * 3.2 / 40; pts.push([xx, wl + 10 * sin(q * 0.8 + s * 3)]); }
        line(b, pts, rgba(white, 0.8), 3);
        // the waterspout: a column of blue light lifting the caps
        const spout = rise(u, 3.4, 4.0) * (1 - rise(u, 5.0, 5.5));
        if (spout > 0) {
          b.save(); b.globalCompositeOperation = 'lighter';
          for (const ph of [0, PI]) { const pts = []; for (let q = 0; q < 50; q++) { const yy = Y * 1.5 - q * (Y * 2.8 / 50), an = q * 0.45 - s * 8 + ph; pts.push([cos(an) * (90 + 30 * sin(q * 0.3)), yy]); } ribbon(b, pts, 40, TEAM[3].g, 0.7 * spout); line(b, pts, rgba(white, 0.5 * spout), 2); }
          b.fillStyle = rgba('#dff6ff', 0.7 * spout); b.beginPath();
          for (let q = 0; q < 140; q++) { const an = noise(q + 3150) * tau, r = 60 + 200 * frac(noise(q + 3151) + s * 0.8), yy = -Y * 0.5 + noise(q + 3152) * Y * 1.8; b.moveTo(cos(an) * r + 3, yy); b.arc(cos(an) * r, yy, 1.5 + 3 * noise(q + 3153), 0, tau); }
          b.fill();
          glow(b, 0, 0, 500 * spout, TEAM[3].g, spout); b.restore();
        }
        const capY = u < 1.2 ? lerp(-Y * 0.1, Y * 0.18, u / 1.2) : u < 3.4 ? Y * 0.15 + 30 * sin(s * 2) : lerp(Y * 0.15, -Y * 0.35, rise(u, 3.4, 5.2));
        capAt = [[-70 + 20 * sin(s), capY], [70 + 20 * sin(s), capY]]; capZ = 1.3; fthAt = [30 * sin(s * 1.5), capY - 150];
        if (u < 0.4) full(c, X, Y, rgba(white, 1 - u / 0.4));
      } else if (k === 7) {     // the stand-off: Dereputa's ship blocks the sky; the feather turns its beam aside
        const P = aim([0, 3700, -1800 + 200 * u], [0, 3900, 2000], 0.02 * sin(s), { f });
        skyBack(b, X, Y, P, skyMix('day', 'storm', rise(u, 0, 1.4) * 0.7 * (1 - rise(u, 4.4, 5.4))), { sun: [0.5, 0.3], sunC: '#e0c8ff' });
        cloudDeck(items, b, P, 2900, ['#e8e0f0', '#8a7aa8', white], { drift: s * 20 });
        paint(items);
        const shipP = [0, -Y * 0.35 - 30 * sin(s * 0.8) - 300 * rise(u, 4.4, 5.4)], hot = gate(u, 1.4, 2.6, 3.2, 3.6);
        bugShip(b, ...shipP, (wide ? 3.0 : 2.4) * (1 - 0.4 * rise(u, 4.4, 5.4)), 0.03 * sin(s), 1 - rise(u, 4.6, 5.5), { hot, open: hot * 0.5 });
        capAt = [[-70, Y * 0.28], [70, Y * 0.28]]; capZ = 1.3;
        const fGuard = rise(u, 2.2, 2.8);
        fthAt = [0, lerp(Y * 0.28 - 150, -Y * 0.02, fGuard)];
        const fire = gate(u, 2.8, 3.0, 4.0, 4.4);
        if (fire > 0) {
          const from = [shipP[0], shipP[1] + 40], at = fthAt;
          beam(c, from, at, 18, vio, fire);
          c.save(); c.globalCompositeOperation = 'lighter';
          for (let q = 0; q < 28; q++) { const an = PI / 2 + (q - 13.5) * 0.09 + 0.05 * sin(s * 9 + q), r = 300 + 500 * noise(q + 3500); line(c, [at, polar(...at, an + (q < 14 ? -1.2 : 1.2) * 0.6, r)], rgba(q % 3 ? '#e8d0ff' : gold, 0.5 * fire), 4); }
          glow(c, ...at, 400, white, fire); c.restore();
        }
        if (u < 0.4) full(c, X, Y, rgba('#f4f0ff', 1 - u / 0.4));
      } else {                  // the feather storm
        b.fillStyle = fade(b, 0, -Y, 0, Y, '#1c6ea8', '#8ad0f0', '#fff8e8'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
        const burst = rise(u, 0.4, 4.4), cen = [0, Y * 0.05];
        const list = [];
        for (const f2 of storm) {
          const an = f2[0] * tau + s * 0.2 * (f2[3] - 0.5), r = (40 + f2[1] * hypot(X, Y) * 1.6) * burst + 40 * sin(s + f2[2] * 9);
          list.push([cen[0] + cos(an) * r, cen[1] + sin(an) * r * 0.8 + 60 * burst * f2[3], (4 + 16 * f2[2]) * (0.5 + burst), an + s * (f2[3] - 0.5) * 4, sin(s * 3 + f2[0] * 20)]);
        }
        featherField(b, list, 1);
        c.save(); c.globalCompositeOperation = 'lighter'; glow(c, ...cen, 300 + 1200 * burst, '#fff6dc', 0.8); c.restore();
        capAt = [[-70, cen[1]], [70, cen[1]]]; capZ = 1.3; fthAt = [0, cen[1] - 150];
        capHide = rise(u, 3.8, 5);
        full(c, X, Y, rgba('#fffaf0', rise(u, 4, 5.5)));
      }

      // The caps and their wings, then the feather leading them.
      if (capAt) {
        const mid = mix(capAt[0], capAt[1], 0.5), z = capZ * 1.75, sz = 1 - capHide;
        capAt = capAt.map(p => [mid[0] + (p[0] - mid[0]) * 1.6, mid[1] + (p[1] - mid[1]) * 1.6]);
        capWings(c, capAt[0][0], capAt[0][1], z, s, sz, -1); capWings(c, capAt[1][0], capAt[1][1], z, s, sz, 1);
        place(caps[0], ...capAt[0], z, roll, sz); place(caps[1], ...capAt[1], z, roll, sz);
        if (fthAt) feather(c, fthAt[0], fthAt[1], (wide ? 1.2 : 1) * clamp(z, 0.5, 1.4), 0.3 * sin(s * 1.6), cos(s * 1.9), sz, k === 7 ? gate(u, 2.6, 2.9, 4, 4.6) : 0.2);
      } else { place(caps[0], 0, 0, 0.01, 0, 0); place(caps[1], 0, 0, 0.01, 0, 0); }
      for (const ct of cuts.slice(1, -1)) { const fl = gate(s, ct - 0.25, ct - 0.05, ct + 0.05, ct + 0.3); if (fl > 0) full(c, X, Y, rgba('#fffaf0', fl)); }
      if (s < 0.9) full(c, X, Y, rgba('#f4fbff', 1 - rise(s, 0, 0.9)));
    }), () => { for (const p of pieces) p.style.visibility = ''; });
    return job.stop;
  }

  // ================================= ACT 3: The Stump at Sunset (46 s) =================================
  // The feathers settle; the camera cranes down to the tower's stump on the headland at sunset, the robot standing in
  // the ruin; the caps glide in on wings and circle it; five cards fan above it and flip, and their beams lock the caps
  // on; Warstar's shadow falls over the headland and wings of light sweep it away; a thin beam reaches up from the stump;
  // a boy at a window watches five lights cross the sky; the feather settles in the key's socket.
  const RB = [620, BASE, -380], RH = 1050;
  const RUBBLE = Array.from({ length: 6 }, (_, j) => ({ c: [-200 + 1100 * cos(j * 1.3 + 0.5), BASE - 40, -200 + 900 * sin(j * 1.3 + 0.5)], i: CUT + j, tilt: 0.9 + 0.5 * noise(j + 3600), yaw: j * 1.1, roll: (noise(j + 3601) - 0.5) * 1.2 }));
  async function land({ robot }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc;
    const frame = vector(root.SentaiRobot.render(30), -200, -223, 400, 560), caps = [capPiece(sc, -1), capPiece(sc, 1)];
    const key = vector(root.SentaiKeys.renderKey('goseiger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, kz = 0.42, keyAt = [-min(X - 110, 380), -Y + 210], lockT = 20.2, f = wide ? 640 : 700;
    const settle = Array.from({ length: 260 }, (_, i) => [noise(i + 3700), noise(i + 3701), noise(i + 3702), noise(i + 3703)]);
    const lights5 = [0, 1, 2, 3, 4];

    await shoot(46000, safe('Act 3', (b, c, t) => {
      const fadeOut = rise(t, 41.6, 46), show = 1 - fadeOut;
      b.globalAlpha = c.globalAlpha = show;
      const shake = gate(t, lockT, lockT + 0.1, lockT + 0.5, lockT + 1.4) * 7;
      for (const ctx of [b, c]) ctx.translate(sin(t * 53) * shake, cos(t * 47) * shake);
      SUN = unit([-0.9, 0.25, 0.2]);

      // The headland at sunset (0 to 34 s; the window cut sits on top from 33 s).
      const shadow = gate(t, 21.4, 23.4, 25.2, 27.0), sweep = rise(t, 24.4, 26.2);
      const crane = rise(t, 0, 6.5), circleU = rise(t, 6, 14), push = rise(t, 14, 19), wideOut = rise(t, 21, 23) * (1 - rise(t, 27, 29)), up = rise(t, 27.5, 31) * (1 - rise(t, 33, 35));
      const an = -2.6 + 0.6 * circleU + 0.2 * push;
      const rr = lerp(5200, 2300, crane) - 600 * push + 1400 * wideOut + 1600 * up;
      const camH = lerp(4200, BASE + 700, crane) + 900 * wideOut - 300 * push;
      const look = [RB[0], BASE + RH * 0.8 + 700 * up, RB[2]];
      const P = aim([RB[0] + rr * cos(an), camH, RB[2] + rr * sin(an)], look, 0.015 * sin(t * 0.5), { f });
      const sk = [0, 1, 2].map(j => tint(SKIES.dusk[j], SKIES.storm[j], shadow * 0.75 * (1 - sweep)));
      b.save(); b.rotate(P.roll);
      skyBack(b, X, Y, P, sk, { sun: [-2.4, 0.05 + 0.02 * (1 - t / 46)], sunC: '#ffb870', stars: 0.3 * rise(t, 28, 34) });
      // Warstar's shadow: a huge insect shape in the clouds, swept away by the wings
      const hv = farPoint(P, -1.9, 0.32);
      if (hv && shadow > 0) hiveShip(b, hv[0] + 600 * sweep, hv[1] - 400 * sweep, 0.7, t, shadow);
      const items = [];
      seaAndLand(items, b, P, { glint: 1, glintC: '#ffd8a0', t, fog: [sk[2], 3000, 16000], sea: [tint('#ffb880', sk[2], 0.3), '#7a4a6a', '#1a1438'], land: ['#a89060', '#6a5a3a', '#3a2e22'], rock: '#a08068' });
      cloudDeck(items, b, P, 3400, [tint('#ffd0a0', sk[1], 0.3), tint('#8a5a7a', sk[0], 0.4), '#ffe0b8'], { drift: t * 30, a: 0.9 });
      towerItems(items, P, { c: b, t, upTo: CUT, broken: true, fog: [sk[2], 3500, 14000] });
      for (const r of RUBBLE) { const [r0, r1] = drumR(r.i); const dd = { c: r.c, r0, r1, h: DH, yaw: r.yaw, tilt: r.tilt, roll: r.roll }; items.push({ d: depthKey(P, r.c), draw: () => drawFaces(b, P, drumFaces(dd), { fog: [sk[2], 3500, 14000] }) }); }
      // the robot, placed in the world as an item so the stump and rubble sort with it
      let robot2 = null;
      const feet = P.proj(RB);
      if (feet) {
        const sz = (RH / 540) * P.f / feet[2];
        robot2 = { x: feet[0], y: feet[1] - 312 * sz, z: sz, d: depthKey(P, [RB[0], BASE + RH / 2, RB[2]]) };
      }
      paint(items);
      // the thread of light from the stump (26)
      const thread = rise(t, 27.6, 31.4) * (1 - rise(t, 33, 34));
      if (thread > 0) {
        const p0 = P.proj([0, BASE + CUT * DH + 60, 0]), p1 = P.proj([0, BASE + CUT * DH + 60 + 9000 * thread, 0]);
        if (p0 && p1) {
          b.save(); b.globalCompositeOperation = 'lighter';
          line(b, [p0, p1], rgba(cyan, 0.35), 14); line(b, [p0, p1], rgba(white, 0.9), 3); glow(b, p0[0], p0[1], 220, cyan, 0.8);
          for (let q = 0; q < 40; q++) { const uu = frac(q / 40 + t * 0.2), p = mix(p0, p1, uu); disc(b, p[0] + 6 * sin(q + t * 3), p[1], 2.2, rgba(q % 4 ? white : gold, 0.8 * (1 - uu))); }
          glow(b, p1[0], p1[1], 80, white, 0.9); b.restore();
        }
      }
      b.restore();

      // The robot (from 2 s) in screen space, rolled with the camera.
      const robA = rise(t, 1.6, 2.6);
      let elbows = null, chest = null;
      if (robot2) {
        const rp = turn([robot2.x, robot2.y], P.roll), z = robot2.z;
        const fx = (m.e + 200 * m.a) / k - X, fy = (m.f + 223 * m.d) / k - Y, fz = m.a / k;
        const x = lerp(rp[0], fx, fadeOut), y = lerp(rp[1], fy, fadeOut), zz = lerp(z, fz, fadeOut);
        place(frame, x, y, zz, lerp(P.roll, 0, fadeOut), robA);
        elbows = [[x - 87 * zz, y + 7 * zz], [x + 87 * zz, y + 7 * zz]];
        chest = [x, y - 110 * zz];
        // the light wings behind the robot sweep the shadow away (25)
        const wA = gate(t, 23.6, 24.4, 27.4, 29.0);
        if (wA > 0) { wings(b, x, y - 120 * zz, 640 * zz * (0.6 + 0.4 * sweep), 0.4 + 0.6 * sweep, cyan, wA); b.save(); b.globalCompositeOperation = 'lighter'; glow(b, x, y - 120 * zz, 900 * zz, '#dff6ff', 0.5 * wA); b.restore(); }
        // the five cards fan above the robot and flip (24); their beams lock the caps on
        const fanA = rise(t, 14.2, 15) * (1 - rise(t, lockT + 1.4, lockT + 2.6));
        if (fanA > 0) {
          const cy = y - 110 * zz;
          for (let j = 0; j < 5; j++) {
            const ang = (j - 2) * 0.42, cp = polar(x, cy, -PI / 2 + ang, 340 * zz + 50);
            const fl = lerp(-1, 1, rise(t, 15.2 + j * 0.3, 15.7 + j * 0.3));
            card(c, cp[0], cp[1], 64 * clamp(zz * 2, 0.6, 1.4), ang, fl, j, t, fanA);
            const bm = gate(t, 17.4 + j * 0.12, 17.8 + j * 0.12, lockT + 0.4, lockT + 1.2);
            if (bm > 0) beam(c, cp, elbows[j < 2 ? 0 : j > 2 ? 1 : (floor(t * 4) % 2)], 5, TEAM[j].g, bm * fanA);
          }
          if (fanA > 0.5 && t > 15) { const bp = polar(x, cy, -PI / 2 + 1.35, 340 * zz + 50); c.save(); c.globalAlpha *= fanA * 0.45; card(c, bp[0], bp[1], 44, 1.35, -1 + 0.1 * sin(t * 3), 'blank', t, 0.6); c.restore(); }
        }
      } else place(frame, 0, 0, 0.01, 0, 0);

      // The caps: glide in on wings, circle the robot, then onto the elbows at lockT.
      if (elbows && t > 5.6) {
        const gU = phase(t, 6, 12.4), ccU = phase(t, 12.4, 15.6), sU = rise(t, 17.8, lockT);
        let p0, p1, z = robot2.z * lerp(1, 1, 0);
        const zz = lerp(robot2.z, m.a / k, fadeOut);
        if (gU < 1) {
          const from0 = [-X * 1.1, -Y * 1.2], from1 = [X * 1.1, -Y * 1.3];
          p0 = curve(from0, [-X * 0.4, -Y * 0.1], [elbows[0][0] - 260 * zz, elbows[0][1] - 280 * zz], ease(gU));
          p1 = curve(from1, [X * 0.5, -Y * 0.2], [elbows[1][0] + 260 * zz, elbows[1][1] - 280 * zz], ease(gU));
          z = lerp(1.2, robot2.z * 1.6, ease(gU));
        } else if (t < 17.8) {
          const a0 = PI + ccU * tau, cen = [chest[0], chest[1] - 60 * zz], rx = 300 * zz, ry = 120 * zz;
          p0 = ccU < 1 ? [cen[0] + rx * cos(a0), cen[1] + ry * sin(a0)] : [elbows[0][0] - 260 * zz, elbows[0][1] - 280 * zz];
          p1 = ccU < 1 ? [cen[0] - rx * cos(a0), cen[1] - ry * sin(a0)] : [elbows[1][0] + 260 * zz, elbows[1][1] - 280 * zz];
          if (ccU < 1 && ccU > 0) { p0 = mix([elbows[0][0] - 260 * zz, elbows[0][1] - 280 * zz], p0, gate(ccU, 0, 0.15, 0.85, 1)); p1 = mix([elbows[1][0] + 260 * zz, elbows[1][1] - 280 * zz], p1, gate(ccU, 0, 0.15, 0.85, 1)); }
          z = robot2.z * 1.6;
        } else {
          p0 = mix([elbows[0][0] - 260 * zz, elbows[0][1] - 280 * zz], elbows[0], sU);
          p1 = mix([elbows[1][0] + 260 * zz, elbows[1][1] - 280 * zz], elbows[1], sU);
          z = lerp(robot2.z * 1.6, zz, sU);
        }
        if (fadeOut > 0) z = zz;
        const fx0 = (m.e + 112.5 * m.a) / k - X, fx1 = (m.e + 287.5 * m.a) / k - X, fy = (m.f + 230 * m.d) / k - Y;
        p0 = [lerp(p0[0], fx0, fadeOut), lerp(p0[1], fy, fadeOut)]; p1 = [lerp(p1[0], fx1, fadeOut), lerp(p1[1], fy, fadeOut)];
        const wingA = (1 - rise(t, lockT - 0.4, lockT + 0.3)) * show;
        capWings(c, ...p0, z, t, wingA, -1); capWings(c, ...p1, z, t, wingA, 1);
        place(caps[0], ...p0, z, 0, show); place(caps[1], ...p1, z, 0, show);
        const lk = phase(t, lockT, lockT + 1.8);
        if (lk > 0 && lk < 1) { c.save(); c.globalCompositeOperation = 'lighter'; for (const e of [p0, p1]) { for (let q = 0; q < 3; q++) { const uu = clamp(lk - q * 0.1, 0, 1); ring(c, ...e, 16 + uu * hypot(X, Y) * 0.4, rgba([gold, white, cyan][q], 0.6 * (1 - uu)), 10 * (1 - uu) + 2); } glow(c, ...e, 200, '#fff0c0', 1 - lk); } c.restore(); }
      } else { place(caps[0], 0, 0, 0.01, 0, 0); place(caps[1], 0, 0, 0.01, 0, 0); }

      // The feathers settling out of the storm (0 to 5 s), and the one feather staying near the stump.
      const st = 1 - rise(t, 0.5, 5.5);
      if (st > 0) featherField(c, settle.map(f2 => [(f2[0] - 0.5) * X * 2.6 + 50 * sin(t + f2[3] * 9), -Y * 1.2 + (f2[1] * 0.6 + t * 0.12 * (0.4 + f2[2])) * Y * 2.4, 5 + 12 * f2[2], t + f2[3] * 9, sin(t * 2 + f2[0] * 30)]), st);
      if (t < 1.2) full(c, X, Y, rgba('#fffaf0', 1 - phase(t, 0, 1.2)));

      // 27. The boy's window (33 to 38.6 s): a window at dusk, the boy at it, five lights crossing the sky.
      const win = gate(t, 33, 33.8, 37.8, 38.6);
      if (win > 0) {
        c.save(); c.globalAlpha *= win;
        const W = min(X * 0.9, 520), H = W * 0.75, wy = -Y * 0.1;
        full(c, X, Y, fade(c, 0, -Y, 0, Y, '#1a1422', '#2a1e2a', '#120c14'));
        c.save(); c.beginPath(); c.rect(-W, wy - H, W * 2, H * 2); c.clip();
        c.fillStyle = fade(c, 0, wy - H, 0, wy + H, '#1a2050', '#7a4a7a', '#ff9a60'); c.fillRect(-W, wy - H, W * 2, H * 2);
        c.fillStyle = rgba(white, 0.7); c.beginPath(); for (let i = 0; i < 70; i++) { const sx = -W + noise(i + 3800) * W * 2, sy = wy - H + noise(i + 3801) * H * 1.2, r = 0.6 + 1.2 * noise(i + 3802); c.moveTo(sx + r, sy); c.arc(sx, sy, r, 0, tau); } c.fill();
        // rooftops below
        c.fillStyle = '#140e18'; c.beginPath(); c.moveTo(-W, wy + H); for (let q = 0; q <= 12; q++) { const xx = -W + q * W * 2 / 12; c.lineTo(xx, wy + H * (0.55 + 0.2 * noise(q + 3810))); c.lineTo(xx + W / 12, wy + H * (0.45 + 0.2 * noise(q + 3811))); } c.lineTo(W, wy + H); c.fill();
        c.globalCompositeOperation = 'lighter';
        for (const j of lights5) {
          const lu = phase(t, 34 + j * 0.25, 37.4 + j * 0.25), p = [lerp(-W * 1.1, W * 1.1, lu), wy - H * 0.6 + j * 26 + 60 * sin(lu * PI)];
          if (lu > 0 && lu < 1) { line(c, [[p[0] - 90, p[1] + 14], p], rgba(TEAM[j].g, 0.7), 4); glow(c, ...p, 40, TEAM[j].g, 1); disc(c, ...p, 3, white); }
        }
        c.restore();
        // the frame and the boy's silhouette at the sill
        c.lineWidth = 22; c.strokeStyle = fade(c, -W, 0, W, 0, '#3a2a22', '#5a4030', '#2a1c16'); c.strokeRect(-W, wy - H, W * 2, H * 2);
        line(c, [[0, wy - H], [0, wy + H]], '#4a3428', 10);
        c.save(); c.translate(-W * 0.35, wy + H + 10); c.scale(1.6, 1.6);
        c.beginPath(); c.moveTo(-50, 0); c.lineTo(-40, -70); c.quadraticCurveTo(0, -96, 40, -70); c.lineTo(50, 0); c.closePath(); c.fillStyle = '#0a0810'; c.fill();
        c.beginPath(); c.arc(0, -110, 26, 0, tau); c.fill(); poly(c, [[-28, -114], [-22, -134], [6, -140], [30, -126], [44, -120], [26, -114]], '#0a0810');
        c.strokeStyle = rgba('#ffb070', 0.6); c.lineWidth = 2; c.beginPath(); c.arc(0, -110, 26, -PI * 0.4, PI * 0.3); c.stroke();
        c.restore();
        c.restore();
      }

      // 28. The key; the feather comes down into its socket; the marks light; the call.
      const keyA = rise(t, 38.2, 39.2) * show;
      place(key, ...keyAt, kz, 0, keyA);
      const sock = socketAt(...keyAt, kz), home = phase(t, 38.6, 41.4);
      if (t > 2 && t < 38.6 && robot2) {
        // the feather: near the stump through the landing, hovering by the robot's shoulder
        const fp = [lerp(-X * 0.4, (chest ? chest[0] : 0) + 260 * robot2.z, rise(t, 2, 8)) + 40 * sin(t * 1.1), lerp(-Y * 0.6, (chest ? chest[1] : 0) - 320 * robot2.z, rise(t, 2, 8)) + 30 * sin(t * 1.4)];
        feather(c, ...fp, wide ? 1.0 : 0.85, 0.3 * sin(t * 1.3), cos(t * 1.7), (1 - win) * show, gate(t, lockT, lockT + 0.2, lockT + 1, lockT + 2));
      }
      if (home > 0) {
        const from = [X * 0.2, -Y * 0.5], p = curve(from, [lerp(from[0], sock[0], 0.5), -Y * 0.95], sock, ease(home));
        feather(c, ...p, lerp(1.0, 0.5, ease(home)), lerp(0.3 * sin(t * 1.3), 0, home), lerp(cos(t * 1.7), 1, home), show, 0.3 + 0.7 * rise(home, 0.7, 1));
      }
      const settled = rise(t, 41.4, 41.8);
      if (settled > 0) {
        c.save(); c.globalCompositeOperation = 'lighter'; glow(c, ...sock, 60 + 90 * gate(t, 41.4, 41.5, 41.9, 43), '#dff6ff', settled * show); c.restore();
        keyLight(c, keyAt, kz, t, TEAM.map((_, j) => gate(t, 41.5 + j * 0.15, 41.7 + j * 0.15, 44, 45.4) * 1.4), show);
      }
      const call = gate(t, 41.8, 42.2, 43.6, 44.4);
      if (call > 0) { c.save(); c.globalAlpha *= call; label(c, X > 650 ? min(X * 0.5, 420) : 0, X > 650 ? -Y * 0.55 : -Y * 0.62, 'GOSEIGER!', wide ? 56 : 52, white); c.restore(); }
    })).finished;
    SUN = unit([-0.5, 0.7, -0.5]);
  }

  const flight = { duration: 44000, wake: false, trail, land };
  themes.goseiger = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
