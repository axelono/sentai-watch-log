// Gaoranger (2001) — The Island Overhead. People's grime and malice breed the Orgs, horned demons; high above the
// clouds floats Animarium, the sky island where the priestess Tetomu keeps the Power Animals. Four warriors wait there,
// and a young vet is chosen by Gao Lion to be red; the team changes with the G-Phone. Animarium hangs over all three
// acts: it sinks as the Orgs' smog rises and lifts again once the chest vents lock in and the robot gives its first
// roar. Premise only. A sixth presence is only ever hinted: eyes in a far storm, and one far howl at the very end.
(function (root) {
  'use strict';
  const { themes, svgEl, pageLayer, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, mix, polar, line, poly, disc, fade, glow,
    theatre, pose, box, ring, label, path } = root.SentaiKeyTurnKit.canvas;
  const { sin, cos, PI, min, max, floor, hypot } = Math;
  const frac = n => n - floor(n);
  const sides = [-1, 1];
  const ease = u => u * u * (3 - 2 * u);
  const rgba = (hex, a) => hex + Math.round(clamp(a, 0, 1) * 255).toString(16).padStart(2, '0');
  const curve = (a, k, b, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * k[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * k[1] + u * u * b[1]];

  const red = '#e5322b', yellow = '#ffcf2e', blue = '#2f86ff', black = '#2a2b31', white = '#eef1f5';
  const gold = '#edc655', ember = '#ffd27a', bone = '#efe4c8', boneEdge = '#8f7d58', blackTrim = '#d6a640';
  const smogC = '#5c554b', smogDark = '#3a332c', orgSkin = '#4b3a52', orgEye = '#ff4b2b';
  const grass = '#5fb04a', grassDark = '#3d8433', rock = '#8a6a4a', rockDark = '#56402b', mist = '#dfe8ef', glint = '#e9edf2';
  // The key's five marks, left to right, and the Power Animal that goes with each. Red, the newcomer, is the middle one.
  const marks = [yellow, blue, red, black, white];
  const lights = [yellow, blue, red, blackTrim, white];
  const kinds = ['eagle', 'shark', 'lion', 'bison', 'tiger'];
  const markAt = (x, y, z, i) => [x + z * (i - 2) * 22, y + z * 80];

  // ---- The Power Animals, side-on and facing +x, about 240 units nose to tail at scale 1. ----
  // A smooth closed shape through pts (corners rounded off), filled light on top and dark below.
  function smooth(c, pts) {
    const n = pts.length, m = i => [(pts[i][0] + pts[(i + 1) % n][0]) / 2, (pts[i][1] + pts[(i + 1) % n][1]) / 2];
    c.beginPath(); c.moveTo(...m(n - 1));
    for (let i = 0; i < n; i++) c.quadraticCurveTo(pts[i][0], pts[i][1], ...m(i));
    c.closePath();
  }
  function shade(c, pts, col, edge, top, bottom, w = 3) {
    smooth(c, pts);
    c.fillStyle = fade(c, 0, top, 0, bottom, tint(col, '#ffffff', 0.3), col, tint(col, '#000000', 0.38)); c.fill();
    if (edge) { c.lineWidth = w; c.strokeStyle = edge; c.stroke(); }
  }
  // One leg from the hip: a thick thigh, a thinner shin that folds on the way forward, and a paw.
  function limb(c, hx, hy, len, w, col, step, run) {
    const a = run ? 0.58 * sin(step) : 0.06;
    const kx = hx + sin(a) * len * 0.5, ky = hy + cos(a) * len * 0.5;
    const b2 = a - (run ? 0.25 + 0.55 * max(0, cos(step)) : 0);
    const fx = kx + sin(b2) * len * 0.5, fy = ky + cos(b2) * len * 0.5;
    line(c, [[hx, hy], [kx, ky]], col, w); line(c, [[kx, ky], [fx, fy]], col, w * 0.72);
    c.beginPath(); c.ellipse(fx + w * 0.3, fy, w * 0.62, w * 0.34, 0, 0, tau); c.fillStyle = col; c.fill();
  }
  // hips: back far, back near, front far, front near. near 0 draws the far pair (behind the body), 1 the near pair.
  function legs(c, t, hips, len, w, col, run, near) {
    const far = tint(col, '#000000', 0.32);
    hips.forEach(([hx, hy], i) => {
      if (i % 2 !== near) return;
      limb(c, hx, hy, len, w, near ? col : far, t * 9 + (i > 1 ? PI * 0.85 : 0) + (i % 2) * 0.55, run);
    });
  }
  function tailLine(c, t, col, tip, x = -62, y = -8) {
    const sway = 12 * sin(t * 6);
    c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - 30, y - 30 + sway, x - 52, y - 40 + sway, x - 60, y - 6 + sway * 0.5);
    c.strokeStyle = tint(col, '#000000', 0.2); c.lineWidth = 8; c.stroke();
    c.strokeStyle = col; c.lineWidth = 5; c.stroke();
    for (let j = 0; j < 5; j++) poly(c, [[x - 60, y - 6 + sway * 0.5], polar(x - 60, y - 6 + sway * 0.5, PI * 0.55 + j * 0.25 + 0.1 * sin(t * 5 + j), 16), polar(x - 60, y - 6 + sway * 0.5, PI * 0.62 + j * 0.25, 10)], tip);
  }
  // A jaw hinged at (x, y) that drops open with roar; the mouth inside and four fangs.
  function jaw(c, x, y, len, col, roar, teeth = '#fff8ec') {
    if (roar > 0) {
      poly(c, [[x, y - 2], [x + len, y - 4], [x + len * 0.9, y + 6 + 18 * roar], [x, y + 8]], '#3a0c0a');
      for (let j = 0; j < 2; j++) {
        const fx = x + len * (0.55 + j * 0.3);
        poly(c, [[fx - 3, y - 3], [fx + 3, y - 3], [fx, y + 7 * roar]], teeth);
      }
    }
    pose(c, x, y + 4, 1, 0.55 * roar);
    shade(c, [[0, -2], [len * 0.95, -2], [len * 0.8, 8], [0, 9]], col, null, -2, 9);
    if (roar > 0.2) for (let j = 0; j < 2; j++) poly(c, [[len * (0.5 + j * 0.3) - 3, -2], [len * (0.5 + j * 0.3) + 3, -2], [len * (0.5 + j * 0.3), -9 * roar]], teeth);
    c.restore();
  }
  function eye(c, x, y, r, iris, lightCol) {
    poly(c, [[x - r * 1.3, y], [x, y - r * 0.8], [x + r * 1.3, y - r * 0.2], [x, y + r * 0.6]], '#1a1210');
    glow(c, x, y, r * 4, lightCol, 0.7); disc(c, x + r * 0.2, y - r * 0.1, r * 0.55, iris); disc(c, x + r * 0.35, y - r * 0.3, r * 0.2, '#ffffff');
  }
  function lion(c, t, run, roar) {
    const shake = roar * 0.08 * sin(t * 30);
    tailLine(c, t, red, gold);
    legs(c, t, [[-46, 8], [-34, 12], [36, 10], [50, 12]], 62, 15, '#c22a22', run, 0);
    shade(c, [[-72, -4], [-58, -28], [-10, -32], [40, -32], [68, -22], [72, 8], [52, 24], [-12, 22], [-60, 20]], red, '#7a1612', -32, 24);
    c.beginPath(); c.moveTo(-58, -26); c.quadraticCurveTo(-10, -36, 46, -28); c.strokeStyle = gold; c.lineWidth = 5; c.stroke();
    for (let j = 0; j < 4; j++) line(c, [[-40 + j * 22, -30], [-34 + j * 22, -16]], tint(red, '#000000', 0.25), 3);
    legs(c, t, [[-46, 8], [-34, 12], [36, 10], [50, 12]], 62, 15, red, run, 1);
    // The mane: two rings of flame-shaped tufts, swaying, then the face.
    pose(c, 80, -24, 1, shake);
    for (const [n, r0, r1, col, off] of [[16, 30, 62, '#e0a02a', 0], [13, 22, 46, gold, 0.24], [10, 16, 34, '#f6c84c', 0.5]]) {
      for (let j = 0; j < n; j++) {
        const a = j / n * tau + off + 0.06 * sin(t * 5 + j) * (1 + 3 * roar), r = r1 * (1 + 0.15 * roar);
        poly(c, [polar(0, 0, a - 0.26, r0), polar(0, 0, a - 0.05, r * 0.86), polar(0, 0, a + 0.08, r), polar(0, 0, a + 0.26, r0)], col, tint(col, '#000000', 0.25), 1.5);
      }
    }
    pose(c, 0, 2, 1.32);
    shade(c, [[-8, -24], [14, -26], [30, -16], [36, 0], [26, 12], [6, 14], [-8, 4]], red, '#7a1612', -26, 14, 2);
    poly(c, [[2, -26], [8, -40], [16, -24]], red, '#7a1612', 2);
    c.beginPath(); c.ellipse(28, 2, 12, 9, 0, 0, tau); c.fillStyle = '#ffd7a0'; c.fill();
    poly(c, [[34, -6], [40, -4], [36, 2]], '#3a1410');
    eye(c, 16, -10, 5, gold, ember);
    line(c, [[8, -18], [22, -16]], '#7a1612', 3);
    jaw(c, 14, 8, 26, '#ffd7a0', roar);
    c.restore(); c.restore();
  }
  function tiger(c, t, run, roar) {
    const ink = '#2b2b33';
    tailLine(c, t, white, ink);
    legs(c, t, [[-46, 8], [-34, 12], [36, 10], [50, 12]], 60, 13, '#d9dde3', run, 0);
    shade(c, [[-70, -4], [-56, -24], [-8, -28], [42, -26], [66, -16], [68, 8], [48, 20], [-12, 18], [-58, 16]], white, '#8d96a2', -28, 20);
    for (let j = 0; j < 7; j++) {
      const x = -52 + j * 16;
      poly(c, [[x, -26], [x + 9, -26], [x + 4 + 3 * sin(j), -6], [x - 1, -10]], ink);
      poly(c, [[x + 3, 18], [x + 9, 18], [x + 7, 8]], ink);
    }
    legs(c, t, [[-46, 8], [-34, 12], [36, 10], [50, 12]], 60, 13, white, run, 1);
    for (let j = 0; j < 2; j++) line(c, [[34 + j * 8, 26], [36 + j * 8, 34]], ink, 3);
    pose(c, 80, -16, 1, roar * 0.08 * sin(t * 30));
    for (const d of [-1, 1]) poly(c, [[-6 + d * 6, -22], [-2 + d * 10, -38], [6 + d * 8, -22]], white, '#8d96a2', 2);
    shade(c, [[-18, -14], [0, -26], [22, -22], [34, -6], [30, 8], [10, 14], [-14, 8]], white, '#8d96a2', -26, 14, 2);
    for (let j = 0; j < 3; j++) poly(c, [[-2 + j * 7, -24], [3 + j * 7, -24], [1 + j * 7, -14]], ink);
    line(c, [[-14, -4], [-4, -2]], ink, 3); line(c, [[-14, 4], [-4, 4]], ink, 3);
    c.beginPath(); c.ellipse(26, 2, 11, 8, 0, 0, tau); c.fillStyle = '#ffffff'; c.fill();
    poly(c, [[32, -5], [38, -3], [34, 2]], '#d07a8a');
    eye(c, 14, -10, 4.5, '#ffd23c', '#ffd23c');
    jaw(c, 12, 8, 24, '#ffffff', roar);
    c.restore();
  }
  function bison(c, t, run, roar) {
    const shag = '#3e3530';
    tailLine(c, t, black, blackTrim, -64, 0);
    legs(c, t, [[-42, 14], [-30, 18], [30, 18], [44, 14]], 52, 18, '#17181c', run, 0);
    shade(c, [[-70, 4], [-58, -24], [-20, -34], [10, -64], [44, -54], [64, -20], [62, 22], [30, 32], [-30, 28], [-62, 22]], black, blackTrim, -64, 32);
    for (let j = 0; j < 12; j++) {
      const a = PI * 1.05 + j * 0.09, p = polar(18, -18, a, 44 + 6 * sin(j * 3));
      line(c, [p, polar(...p, a + PI * 0.55, 18)], shag, 7);
    }
    c.beginPath(); c.moveTo(-50, -26); c.quadraticCurveTo(8, -78, 48, -50); c.strokeStyle = blackTrim; c.lineWidth = 5; c.stroke();
    legs(c, t, [[-42, 14], [-30, 18], [30, 18], [44, 14]], 52, 18, black, run, 1);
    pose(c, 80, 6, 1, roar * 0.06 * sin(t * 30));
    shade(c, [[-20, -24], [10, -28], [26, -10], [28, 14], [14, 26], [-8, 22], [-22, 4]], black, blackTrim, -28, 26, 2);
    for (let j = 0; j < 5; j++) line(c, [[-6 + j * 5, 20], [-8 + j * 5, 34 + 3 * sin(t * 4 + j)]], shag, 5);
    horn(c, -6, -20, 46, -2.2, 14, -0.45); horn(c, 14, -22, 46, -1.0, 14, 0.45);
    eye(c, 8, -6, 4, blackTrim, blackTrim);
    poly(c, [[24, 6], [30, 8], [26, 14]], '#0c0c0e');
    if (roar > 0) poly(c, [[16, 18], [30, 22 + 10 * roar], [12, 26]], '#3a0c0a');
    c.restore();
  }
  // A wing hinged at the shoulder (0, off): f 1 is up, -1 is down. Long primaries fan out from the wrist.
  // A wing hinged at the shoulder: f 1 is up, -1 is down. A broad inner wing, then long primaries off the trailing edge.
  function wing(c, off, col, f) {
    const dark = tint(col, '#000000', 0.25), down = f >= 0 ? 1 : -1, wr = [-14, off - 52 * f], tip = [-64, off - 96 * f];
    poly(c, [[24, off], wr, tip, [tip[0] - 14, tip[1] + 14 * down], [wr[0] - 34, wr[1] + 20 * down], [-50, off + 10 * down]], col, dark, 2);
    for (let j = 0; j < 7; j++) {
      const base = mix(wr, tip, j / 6), ang = Math.atan2(16 * down, -30) + (j - 3) * 0.06 * down, len = 40 + j * 3;
      const end = polar(...base, ang, len);
      c.beginPath(); c.moveTo(...polar(...base, ang + PI / 2, 7)); c.quadraticCurveTo(...polar(...mix(base, end, 0.6), ang + PI / 2, 6), ...end);
      c.quadraticCurveTo(...polar(...mix(base, end, 0.6), ang - PI / 2, 6), ...polar(...base, ang - PI / 2, 7)); c.closePath();
      c.fillStyle = j % 2 ? col : tint(col, '#000000', 0.12); c.fill(); c.lineWidth = 1.5; c.strokeStyle = dark; c.stroke();
    }
    line(c, [[24, off], wr, tip], tint(col, '#ffffff', 0.4), 4);
  }
  function eagle(c, t, run, roar) {
    const f = sin(t * 7), dark = '#c48a12';
    wing(c, -6, dark, f * 0.9 + 0.15);
    for (let j = 0; j < 5; j++) poly(c, [[-38, -2], polar(-38, -2, PI - 0.34 + j * 0.15, 46), polar(-38, -2, PI - 0.2 + j * 0.15, 46)], j % 2 ? yellow : dark, '#b07a10', 1.5);
    shade(c, [[-42, -2], [-10, -16], [30, -14], [52, -4], [40, 10], [-10, 12]], yellow, '#ff9a1e', -16, 12, 2);
    shade(c, [[32, -10], [46, -22], [60, -16], [62, -4], [48, 2]], '#fff1c4', '#ff9a1e', -22, 2, 2);
    c.beginPath(); c.moveTo(58, -14); c.quadraticCurveTo(76, -12, 72, 0 + 3 * roar); c.lineTo(62, -4); c.closePath(); c.fillStyle = '#ff9a1e'; c.fill();
    eye(c, 52, -13, 3.6, '#ffb000', ember);
    line(c, [[44, -18], [56, -18]], dark, 2.5);
    wing(c, 6, yellow, f);
  }
  function shark(c, t, run, roar) {
    pose(c, -92, 0, 1, sin(t * 5) * 0.25);
    poly(c, [[0, 0], [-40, -46], [-26, 0], [-40, 40]], blue, '#a9d3ff', 2);
    c.restore();
    c.beginPath(); c.moveTo(-96, 0); c.quadraticCurveTo(-30, -40, 60, -24); c.quadraticCurveTo(110, -10, 118, 4);
    c.quadraticCurveTo(70, 30, -10, 24); c.quadraticCurveTo(-60, 18, -96, 0);
    c.fillStyle = fade(c, 0, -34, 0, 26, '#6fb0ff', blue, '#174a9c'); c.fill(); c.lineWidth = 3; c.strokeStyle = '#a9d3ff'; c.stroke();
    c.beginPath(); c.moveTo(-60, 14); c.quadraticCurveTo(20, 10, 104, 8); c.quadraticCurveTo(70, 26, -10, 23); c.closePath(); c.fillStyle = '#d8ebff'; c.fill();
    poly(c, [[-10, -32], [16, -78], [34, -28]], blue, '#a9d3ff', 2);
    poly(c, [[20, 14], [0, 46], [44, 18]], '#2570d6', '#a9d3ff', 2);
    for (let j = 0; j < 4; j++) { c.beginPath(); c.moveTo(58 + j * 7, -10); c.quadraticCurveTo(53 + j * 7, 0, 57 + j * 7, 10); c.strokeStyle = '#163f80'; c.lineWidth = 3; c.stroke(); }
    eye(c, 92, -6, 4, '#ffffff', '#a9d3ff');
    const open = 6 + 12 * roar;
    poly(c, [[80, 8], [116, 4], [110, 8 + open * 0.5], [82, 10 + open * 0.3]], '#0c1a3a');
    for (let j = 0; j < 5; j++) poly(c, [[84 + j * 6, 7], [88 + j * 6, 6], [86 + j * 6, 7 + 3 + 4 * roar]], '#ffffff');
  }
  const draws = { lion, tiger, bison, eagle, shark };
  const lightOf = { lion: red, tiger: white, bison: blackTrim, eagle: yellow, shark: blue };
  // A Power Animal at (x, y): dir 1 faces right, -1 left; a tilts it; run moves its legs; roar opens its jaw;
  // shine is a glow in its own colour round it.
  function beast(c, kind, x, y, s, dir, t, alpha = 1, a = 0, run = true, roar = 0, shine = 0) {
    if (alpha <= 0 || s <= 0) return;
    c.save(); c.globalAlpha *= alpha;
    pose(c, x, y, s, a + (run ? 0.035 * sin(t * 9 + 0.6) : 0)); c.scale(dir, 1);
    if (shine > 0) glow(c, 0, -10, 190, lightOf[kind], shine);
    draws[kind](c, t, run, roar);
    c.restore(); c.restore();
  }
  // Where the jaw is, in the scene, for a roar ring.
  const headOf = (kind, x, y, s, dir, a = 0) => {
    const h = { lion: [108, -12], tiger: [104, -8], bison: [106, 16], eagle: [62, -6], shark: [108, 4] }[kind];
    return [x + s * (dir * h[0] * cos(a) - h[1] * sin(a)), y + s * (dir * h[0] * sin(a) + h[1] * cos(a))];
  };

  // ---- The Orgs. ----
  // A bone horn from (x, y) pointing at angle a, len long and w wide at the base, bent to one side, with growth rings.
  function horn(c, x, y, len, a, w, bend = 0.35) {
    if (len <= 1) return;
    const tip = polar(x, y, a, len), mid = polar(x, y, a, len * 0.55), ctl = polar(...mid, a + PI / 2, len * bend * 0.5);
    const l = polar(x, y, a + PI / 2, w / 2), r = polar(x, y, a - PI / 2, w / 2);
    const lc = polar(...ctl, a + PI / 2, w * 0.3), rc = polar(...ctl, a - PI / 2, w * 0.3);
    c.beginPath(); c.moveTo(...l);
    c.quadraticCurveTo(...lc, ...tip);
    c.quadraticCurveTo(...rc, ...r);
    c.closePath(); c.fillStyle = fade(c, ...l, ...r, '#fffaf0', bone, '#b9a47a'); c.fill(); c.lineWidth = 2.5; c.strokeStyle = boneEdge; c.stroke();
    for (let j = 1; j < 4; j++) {
      const u = j * 0.2, p = curve(l, lc, tip, u), q = curve(r, rc, tip, u);
      c.beginPath(); c.moveTo(...p); c.quadraticCurveTo(...mix(mix(p, q, 0.5), tip, -0.08), ...q);
      c.strokeStyle = boneEdge; c.lineWidth = 1.6; c.stroke();
    }
  }
  // A billow of smoke: a soft haze and three lumps lit from above.
  function billow(c, x, y, r, col, a) {
    if (a <= 0 || r <= 0) return;
    glow(c, x, y, r * 1.55, col, a * 0.75);
    c.save(); c.globalAlpha *= min(1, a) * 0.5;
    for (let j = 0; j < 3; j++) {
      const bx = x + (j - 1) * r * 0.42, by = y - (j % 2) * r * 0.24, br = r * (0.4 + 0.12 * (j % 2));
      c.beginPath(); c.arc(bx, by, br, 0, tau); c.fillStyle = fade(c, 0, by - br, 0, by + br, '#8d8475', col, smogDark); c.fill();
    }
    c.restore();
  }
  const orgHead = 'M-70 -18 Q-94 -78 -60 -116 Q0 -142 60 -116 Q94 -78 70 -18 Q60 22 30 42 Q0 54 -30 42 Q-60 22 -70 -18Z';
  // An Org knotted out of smog: a horned head on a body of smoke. blow scatters it.
  function org(c, x, y, s, t, on, eyes, blow = 0) {
    if (on <= 0 || s <= 0 || blow >= 1) return;
    c.save(); c.globalAlpha *= on; pose(c, x, y, s);
    for (let i = 0; i < 14; i++) {
      const a = noise(i) * tau, r = 30 + noise(i + 5) * 120, out = blow * (300 + 300 * noise(i + 2));
      billow(c, cos(a) * (r * 1.1 + out) + 12 * sin(t * 0.8 + i), sin(a) * (r * 0.7 + out) + 70 + 12 * cos(t * 0.6 + i),
        80 + 40 * noise(i + 9), i % 3 ? smogDark : smogC, 0.9 * (1 - blow));
    }
    c.globalAlpha *= 1 - blow;
    horn(c, -44, -104, 90, -2.15, 26, -0.35); horn(c, 44, -104, 90, -0.99, 26, 0.35);
    horn(c, -66, -60, 40, -2.7, 14, -0.3); horn(c, 66, -60, 40, -0.44, 14, 0.3);
    const p = new Path2D(orgHead);
    c.fillStyle = fade(c, 0, -140, 0, 54, '#7a5d84', orgSkin, '#20152a'); c.fill(p);
    c.strokeStyle = '#1a1020'; c.lineWidth = 4; c.stroke(p);
    for (const d of sides) {
      line(c, [[d * 18, -126], [d * 30, -100], [d * 22, -86]], '#2f2238', 3);
      line(c, [[d * 62, -40], [d * 48, -20], [d * 54, 0]], '#2f2238', 3);
    }
    c.beginPath(); c.moveTo(-60, -70); c.quadraticCurveTo(-30, -92, -6, -66); c.lineTo(6, -66); c.quadraticCurveTo(30, -92, 60, -70);
    c.lineTo(56, -60); c.quadraticCurveTo(30, -76, 0, -56); c.quadraticCurveTo(-30, -76, -56, -60); c.closePath(); c.fillStyle = '#251a2d'; c.fill();
    for (const d of sides) {
      glow(c, d * 30, -50, 46, orgEye, eyes);
      poly(c, [[d * 8, -46], [d * 50, -62], [d * 44, -44], [d * 22, -40]], eyes > 0.1 ? '#ffd0a0' : '#1a1020');
      if (eyes > 0.1) disc(c, d * 30, -50, 4, '#ff3a10');
    }
    poly(c, [[-6, -34], [6, -34], [0, -16]], '#2a1d32');
    c.beginPath(); c.moveTo(-46, 0); c.quadraticCurveTo(0, -14 + 6 * sin(t * 2), 46, 0); c.quadraticCurveTo(30, 30, 0, 32); c.quadraticCurveTo(-30, 30, -46, 0);
    c.fillStyle = '#14090f'; c.fill();
    for (let j = 0; j < 7; j++) {
      const fx = -36 + j * 12, top = -8 + Math.abs(fx) * 0.12;
      poly(c, [[fx - 5, top], [fx + 5, top], [fx, top + (j % 3 ? 10 : 18)]], bone);
      if (j % 2) poly(c, [[fx - 4, 28 - Math.abs(fx) * 0.25], [fx + 4, 28 - Math.abs(fx) * 0.25], [fx, 18 - Math.abs(fx) * 0.25]], bone);
    }
    c.restore(); c.restore();
  }
  // Smog rising from the bottom of the scene. level 0 to 1 is how high; push = [x, y, r] clears a hole of radius r.
  function smog(c, X, Y, t, level, push) {
    if (level <= 0) return;
    const a = min(1, level * 3);
    for (let i = 0; i < 9; i++) {
      const x0 = -X + 2 * X * noise(i + 120), q = frac(t * 0.05 + noise(i + 121)), h = level * 2 * Y * 0.85;
      c.beginPath();
      for (let j = 0; j <= 10; j++) {
        const u = j / 10, yy = Y + 40 - h * u * (0.35 + 0.65 * q), xx = x0 + 50 * sin(u * 5 + t * 0.6 + i) * u;
        j ? c.lineTo(xx, yy) : c.moveTo(xx, yy);
      }
      c.strokeStyle = rgba(smogC, 0.16 * a * (1 - 0.6 * q)); c.lineWidth = 26; c.stroke();
    }
    for (let i = 0; i < 34; i++) {
      let px = -X + 2 * X * frac(noise(i) + t * 0.012 * (noise(i + 7) - 0.5)) + 30 * sin(t * 0.5 + i);
      let py = Y + 80 - level * 2 * Y * 0.9 * noise(i + 3) + 20 * cos(t * 0.4 + i);
      if (push && push[2] > 0) {
        const dx = px - push[0], dy = py - push[1], d = hypot(dx, dy) || 1, reach = push[2] + 180 - d;
        if (reach > 0) { px += dx / d * reach; py += dy / d * reach; }
      }
      billow(c, px, py, 100 + 70 * noise(i + 11), i % 3 ? smogC : smogDark, 0.62 * a);
    }
  }

  // ---- Animarium, the city, the people. ----
  // The sky island at scale s, its top 530 wide on an upside-down cone of layered rock with roots hanging off it, a
  // waterfall off its edge, and the stone shrine where Tetomu's light burns. lit brightens that light.
  const coneAt = i => { const u = i / 16; return [lerp(-264, 264, u), 10 + 300 * Math.pow(sin(PI * u), 1.6) * (0.72 + 0.28 * noise(i + 50))]; };
  function tree(c, x, s, t, i) {
    const sway = 0.04 * sin(t * 1.3 + i);
    pose(c, x, 0, s, sway);
    poly(c, [[-7, 0], [7, 0], [4, -56], [-4, -56]], '#5a3d24');
    for (const [dx, dy, r, col] of [[-16, -62, 26, '#2a6f2a'], [18, -64, 24, '#2a6f2a'], [0, -82, 32, '#358a32'], [-8, -70, 22, '#46a33e'], [12, -90, 18, '#5cbc4c']]) {
      c.beginPath(); c.arc(dx, dy, r, 0, tau); c.fillStyle = fade(c, 0, dy - r, 0, dy + r, tint(col, '#ffffff', 0.25), col, tint(col, '#000000', 0.3)); c.fill();
    }
    c.restore();
  }
  function island(c, x, y, s, t, lit = 0, alpha = 1) {
    if (alpha <= 0 || s <= 0) return;
    c.save(); c.globalAlpha *= alpha; pose(c, x, y, s);
    // The waterfall and the mist it throws off far below.
    box(c, 200, 4, 22, 330, fade(c, 0, 0, 0, 340, '#cfefffee', '#cfefff00'));
    for (let j = 0; j < 6; j++) {
      const q = frac(t * 0.9 + j * 0.17) * 290;
      line(c, [[202 + j * 3.6, q], [202 + j * 3.6, q + 46]], '#ffffff99', 2);
    }
    for (let j = 0; j < 4; j++) glow(c, 211 + 18 * sin(t + j * 2), 250 + j * 22, 46 + 10 * j, '#ffffff', 0.25);
    // The cone of rock, banded, with dangling roots and a few gold crystals.
    c.beginPath(); c.moveTo(-264, 2);
    for (let i = 0; i <= 16; i++) c.lineTo(...coneAt(i));
    c.closePath(); c.save(); c.clip();
    box(c, -280, 0, 560, 320, fade(c, 0, 0, 0, 310, rock, rockDark, '#2a1d12'));
    for (let j = 0; j < 7; j++) {
      c.beginPath(); c.moveTo(-280, 26 + j * 38);
      for (let i = 0; i <= 10; i++) c.lineTo(-280 + i * 56, 26 + j * 38 + 8 * sin(i * 1.7 + j));
      c.lineTo(280, 26 + j * 38 + 16); c.lineTo(-280, 26 + j * 38 + 16); c.closePath();
      c.fillStyle = j % 2 ? '#6b5038aa' : '#9a7a5688'; c.fill();
    }
    for (let j = 0; j < 9; j++) line(c, [[-230 + j * 56, 20 + 20 * noise(j + 66)], [-224 + j * 56 + 10 * noise(j + 67), 120 + 80 * noise(j + 68)]], '#3e2d1e', 2.5);
    glow(c, -80, 60, 120, '#ffffff', 0.12);
    c.restore();
    for (let j = 0; j < 4; j++) { const [cx, cy] = coneAt(3 + j * 3); poly(c, [[cx * 0.7, cy * 0.6], [cx * 0.7 + 8, cy * 0.6 + 14], [cx * 0.7, cy * 0.6 + 26], [cx * 0.7 - 8, cy * 0.6 + 14]], gold, '#ffffffaa', 1.5); glow(c, cx * 0.7, cy * 0.6 + 13, 22, gold, 0.4 + 0.3 * sin(t * 2 + j)); }
    for (let j = 0; j < 8; j++) {
      const rx = -210 + j * 60, len = 70 + 70 * noise(j + 60), sw = 10 * sin(t * 0.9 + j);
      c.beginPath(); c.moveTo(rx, 30); c.quadraticCurveTo(rx + sw, 30 + len * 0.6, rx + sw * 1.6, 30 + len);
      c.strokeStyle = j % 2 ? '#3c5a2a' : '#4f7234'; c.lineWidth = 2.5; c.stroke();
      disc(c, rx + sw * 1.6, 30 + len, 4, '#5f8a3c');
    }
    // The grass top, its front rim tufted.
    c.beginPath(); c.ellipse(0, 4, 270, 50, 0, 0, tau); c.fillStyle = '#4a6a2a'; c.fill();
    c.beginPath(); c.ellipse(0, 0, 268, 46, 0, 0, tau);
    c.fillStyle = fade(c, 0, -46, 0, 46, '#9be070', grass, grassDark); c.fill();
    for (let j = 0; j < 30; j++) {
      const a = j / 30 * PI, gx = -cos(a) * 262, gy = sin(a) * 44;
      poly(c, [[gx - 6, gy], [gx, gy + 12 + 6 * noise(j)], [gx + 6, gy]], grassDark);
    }
    for (const [tx, ts, i] of [[-236, 1, 0], [-120, 0.7, 1], [150, 0.75, 2], [222, 0.9, 3]]) tree(c, tx, ts, t, i);
    // Tetomu's shrine: steps, two pillars and a curved roof, and the light inside.
    for (let j = 0; j < 3; j++) box(c, -214 + j * 6, -26 + j * 6 - 12, 84 - j * 12, 8, j % 2 ? '#bfb398' : '#d8cdb2');
    glow(c, -172, -52, 40 + 90 * lit, '#ffe9a0', min(1, 0.7 + 0.2 * sin(t * 2) + 0.3 * lit));
    for (const px of [-202, -150]) { box(c, px, -82, 12, 52, fade(c, px, 0, px + 12, 0, '#efe6d0', '#c7bb9e')); box(c, px - 3, -84, 18, 5, '#b9a888'); }
    c.beginPath(); c.moveTo(-226, -84); c.quadraticCurveTo(-200, -86, -172, -108); c.quadraticCurveTo(-144, -86, -118, -84); c.lineTo(-128, -92); c.lineTo(-216, -92); c.closePath();
    c.fillStyle = fade(c, 0, -108, 0, -84, '#d8486a', '#9a2a3e'); c.fill(); c.strokeStyle = '#6a1c2a'; c.lineWidth = 2; c.stroke();
    disc(c, -172, -102, 4, gold);
    disc(c, -172, -52, 6, '#fff8dc');
    c.restore(); c.restore();
  }
  // A point on the island's top, lx along it, in the scene.
  const onIsland = (x, y, s, lx) => [x + lx * s, y - 10 * s];

  function blocks(X, n) {
    const step = 2 * X / n;
    return Array.from({ length: n }, (_, i) => ({ x: -X + (i + 0.5) * step, w: step * (0.72 + 0.24 * noise(i + 2)), h: 90 + noise(i + 5) * 240, stack: noise(i + 31) > 0.62 }));
  }
  // The town below, by day; dim tints it with smog.
  function town(c, list, base, dim, grow = 1) {
    for (const k of list) {
      const h = k.h * grow;
      if (h <= 1) continue;
      box(c, k.x - k.w / 2, base - h, k.w, h, tint('#8496ad', '#3b3a3c', dim));
      for (let r = base - h + 16; r < base - 10; r += 22) line(c, [[k.x - k.w / 2 + 8, r], [k.x + k.w / 2 - 8, r]], tint('#d6e7f6', '#6b6250', dim), 4);
      if (k.stack) box(c, k.x + k.w * 0.18, base - h - 44 * grow, 14, 44 * grow, '#575c66');
    }
  }
  // Drifting puffs of cloud between y0 and y1.
  function puffs(c, X, t, y0, y1, n, alpha, speed, seed = 0, size = 1) {
    if (alpha <= 0) return;
    c.save(); c.globalAlpha *= alpha;
    for (let i = 0; i < n; i++) {
      const x = -X - 300 + frac(noise(i + seed) + t * speed * (0.5 + noise(i + seed + 4))) * (2 * X + 600);
      const y = lerp(y0, y1, noise(i + seed + 8)), r = (40 + 50 * noise(i + seed + 12)) * size;
      for (let j = 0; j < 4; j++) disc(c, x + (j - 1.5) * r * 0.7, y - (j % 2) * r * 0.35, r * (0.7 + 0.3 * (j % 2)), '#ffffffd0');
    }
    c.restore();
  }
  // A person with feet at (x, y), about 110 tall at s = 1. kneel bends them down; suit puts them in their ranger
  // suit (a lion-maned helmet for red); lit is a glow in light.
  function person(c, x, y, s, col, face, kneel = 0, suit = 0, lit = 0, light = col) {
    pose(c, x, y, s); c.scale(face, 1);
    if (lit > 0) glow(c, 0, -60, 110, light, lit);
    const hip = -48 + 18 * kneel, wear = suit > 0.5, edge = col === black ? blackTrim : '#00000055';
    const legC = wear ? col : '#2e3442', far = tint(legC, '#000000', 0.32), body = wear ? col : tint(col === black ? '#4a4c55' : col, '#ffffff', 0.12);
    const boot = wear ? '#f4f4f4' : '#1d1f26';
    line(c, [[4, hip], [10 + 14 * kneel, hip + 22 + 4 * kneel], [10 + 16 * kneel, -3]], far, 10);
    c.beginPath(); c.ellipse(14 + 16 * kneel, -3, 8, 4, 0, 0, tau); c.fillStyle = tint(boot, '#000000', 0.3); c.fill();
    line(c, [[-6, hip - 38], [-14, hip - 20], [-8, hip - 6]], wear ? tint(col, '#000000', 0.3) : '#2a2f3a', 8);
    line(c, [[-4, hip], [-8 + 22 * kneel, hip + 24 - 6 * kneel], [-10 + 2 * kneel, -3]], legC, 11);
    c.beginPath(); c.ellipse(-6 + 2 * kneel, -3, 9, 4.5, 0, 0, tau); c.fillStyle = boot; c.fill();
    shade(c, [[-14, hip - 46], [14, hip - 46], [17, hip - 32], [12, hip], [-12, hip], [-16, hip - 32]], body, edge, hip - 46, hip, 2);
    if (wear) {
      line(c, [[-12, hip - 42], [12, hip - 18]], '#ffffff', 4); box(c, -12, hip - 6, 24, 5, gold);
      disc(c, 0, hip - 4, 3, '#ffffff');
    } else line(c, [[2, hip - 44], [4, hip]], tint(body, '#000000', 0.3), 2);
    line(c, [[8, hip - 40], [24, hip - 24 + 10 * kneel], [36, hip - 16 + 12 * kneel]], wear ? col : body, 8);
    disc(c, 37, hip - 16 + 12 * kneel, 4.5, wear ? '#ffffff' : '#e7c2a0');
    const hy = hip - 60;
    box(c, -3, hy + 8, 6, 6, wear ? '#14161c' : '#d9ae8c');
    if (wear) {
      if (col === red) for (let j = 0; j < 9; j++) { const a = PI + j / 8 * PI; poly(c, [polar(0, hy, a - 0.2, 12), polar(0, hy, a, 21), polar(0, hy, a + 0.2, 12)], gold); }
      c.beginPath(); c.arc(0, hy, 13, 0, tau); c.fillStyle = fade(c, 0, hy - 13, 0, hy + 13, tint(col, '#ffffff', 0.35), col, tint(col, '#000000', 0.3)); c.fill();
      poly(c, [[-2, hy - 4], [13, hy - 5], [12, hy + 4], [-2, hy + 2]], '#14161c');
      line(c, [[-4, hy - 10], [10, hy - 10]], gold, 3);
    } else {
      c.beginPath(); c.arc(1, hy, 12.5, 0, tau); c.fillStyle = '#e7c2a0'; c.fill();
      c.beginPath(); c.arc(-1, hy - 3, 13, PI * 0.85, PI * 2.05); c.fillStyle = '#3a2a22'; c.fill();
      disc(c, 7, hy - 1, 1.6, '#1a1410'); disc(c, -3, hy + 1, 3, '#d9ae8c');
    }
    c.restore();
  }
  function bird(c, x, y, s, t, hurt) {
    pose(c, x, y, s);
    c.beginPath(); c.ellipse(0, 0, 14, 9, 0, 0, tau); c.fillStyle = '#c98a3a'; c.fill();
    disc(c, 12, -7, 7, '#c98a3a'); poly(c, [[18, -8], [25, -6], [18, -4]], '#f0b040'); disc(c, 14, -9, 1.6, '#1a1410');
    const f = hurt > 0.5 ? -0.9 : sin(t * 18);
    poly(c, [[-6, -2], [8, -2], [-2, -2 - 18 * f]], '#a86a26');
    c.restore();
  }
  function jewel(c, x, y, r, col, light, on, bright = 0) {
    if (on <= 0) return;
    c.save(); c.globalAlpha *= on;
    glow(c, x, y, r * (3 + 2 * bright), light, 0.6 + 0.4 * bright);
    poly(c, [[x, y - r], [x + r * 0.85, y - r * 0.3], [x + r * 0.6, y + r * 0.8], [x - r * 0.6, y + r * 0.8], [x - r * 0.85, y - r * 0.3]], col, '#ffffff', 2);
    poly(c, [[x, y - r * 0.6], [x + r * 0.4, y - r * 0.15], [x, y + r * 0.2], [x - r * 0.4, y - r * 0.15]], '#ffffff88');
    c.restore();
  }
  function roarRing(c, x, y, r, a, col = ember) {
    if (a <= 0 || r <= 0) return;
    c.save(); c.globalAlpha *= a;
    ring(c, x, y, r, col, 14); ring(c, x, y, r * 0.94, '#ffffff', 4); ring(c, x, y, r * 0.85, col, 3);
    c.restore();
  }
  function cover(c, X, Y, u, col, seed) {
    if (u <= 0) return;
    box(c, -X, -Y, 2 * X, 2 * Y, rgba(col, u * 0.92));
    for (let i = 0; i < 16; i++) glow(c, -X + 2 * X * noise(i + seed), -Y + 2 * Y * noise(i + seed + 40), 340, col, u);
  }

  // ---- Act 1: The Call. Smog knots into an Org under a sky island; a vet is chosen; Gao Access lights the five. ----
  async function charge({ rotor }) {
    const { X, Y, k, place, vector, shoot } = theatre(), rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('gaoranger', 'after'), -120, -106, 240, 545);
    const wide = X > 700;
    const keyHome = wide ? [-X * 0.05, -40] : [0, -Y * 0.14], kzHome = 0.6;
    const isleS = wide ? 0.55 : 0.6, isleHome = wide ? [X * 0.52, -Y + 150] : [0, -Y + 165];
    const orgAt = wide ? [-X * 0.56, -Y * 0.22] : [X * 0.18, Y * 0.4], orgS = wide ? 0.95 : 0.82;
    const vet = wide ? [-X + 190, Y - 70] : [-X + 120, Y - 90], vs = wide ? 1.15 : 1.05;
    const ls = wide ? 1.2 : 0.95, lionStop = [vet[0] + 250 * ls, vet[1] - 70 * ls];
    const eyesAt = wide ? [-X + 150, -Y + 110] : [-X + 110, -Y * 0.55];
    const city = blocks(X, wide ? 16 : 9), stacks = city.filter(b => b.stack).map(b => [b.x + b.w * 0.18 + 7, Y - b.h - 44]);
    if (!stacks.length) stacks.push([0, Y - 200]);
    const waiting = [[-70, yellow, 0], [-30, blue, 1], [50, black, 3], [90, white, 4]];
    const order = [0, 1, 3, 4, 2], sent = j => 33.6 + j * 0.5, arrive = i => sent(order.indexOf(i)) + 2.2;
    const cracks = Array.from({ length: 7 }, (_, i) => {
      const a0 = i / 7 * tau + noise(i + 70) * 0.5, n = 6, reach = 160 + noise(i + 71) * 200;
      return Array.from({ length: n + 1 }, (_, j) => [a0 + (noise(i * 9 + j) - 0.5) * 0.3, 118 + reach * j / n]);
    });

    await shoot(48000, (b, c, t) => {
      const enter = rise(t, 0, 2.6), kz = lerp(rect.width / 240 / k, kzHome, enter);
      const kx = lerp(start[0], keyHome[0], enter), ky = lerp(start[1], keyHome[1], enter);
      const scene = rise(t, 0.2, 2.4);
      const smogLv = 0.06 + 0.24 * rise(t, 2, 10) - 0.1 * rise(t, 28, 31) + 0.3 * rise(t, 39, 43.5);
      const ix = lerp(X + 420, isleHome[0], rise(t, 3, 11)), iy = isleHome[1] + 220 * (smogLv - 0.06);
      const accessLit = i => rise(t, arrive(i), arrive(i) + 0.4);

      // The sky, the island, the town and the smog.
      b.save(); b.globalAlpha *= scene;
      box(b, -X, -Y, 2 * X, 2 * Y, fade(b, 0, -Y, 0, Y, tint('#4ea3e8', '#6c6353', smogLv * 1.3), tint('#d4ecff', '#a89a80', smogLv * 1.3)));
      puffs(b, X, t, -Y * 0.95, -Y * 0.35, wide ? 9 : 6, 0.8 - smogLv, 0.01, 0);
      // A far storm: a sixth pair of eyes opens in it, watches, and shuts.
      const storm = gate(t, 18.2, 19.4, 22.4, 23.6);
      if (storm > 0) {
        b.save(); b.globalAlpha *= storm;
        for (let i = 0; i < 6; i++) glow(b, eyesAt[0] + (noise(i + 90) - 0.5) * 220, eyesAt[1] + (noise(i + 91) - 0.5) * 90, 130, '#4c5260', 0.9);
        const look = gate(t, 19.8, 20.2, 21.4, 21.9);
        for (const d of sides) { glow(b, eyesAt[0] + d * 22, eyesAt[1], 26, glint, look); disc(b, eyesAt[0] + d * 22, eyesAt[1], 4 * look, '#ffffff'); }
        if (noise(floor(t * 6) + 3) > 0.86) line(b, [[eyesAt[0] - 40, eyesAt[1] + 20], [eyesAt[0] - 10, eyesAt[1] + 70], [eyesAt[0] - 30, eyesAt[1] + 120]], '#f4f6ff', 3);
        b.restore();
      }
      island(b, ix, iy, isleS, t, gate(t, 13.6, 14.4, 16, 17) + rise(t, 36, 38.5));
      // The four who wait, and the empty place in the middle.
      const turn = cos(PI * phase(t, 18, 18.6));
      for (const [lx, col, i] of waiting) {
        const p = onIsland(ix, iy, isleS, lx);
        person(b, ...p, 0.62 * isleS, col, Math.abs(turn) < 0.02 ? 0.02 : turn, 0, 0, 0.9 * accessLit(i) + 0.3 * gate(t, 13.6, 14.4, 16, 17), lights[i]);
      }
      const empty = onIsland(ix, iy, isleS, 10), redLit = accessLit(2);
      ring(b, empty[0], empty[1] - 4, 16 * isleS + 6 * sin(t * 3), rgba(ember, 0.7 * rise(t, 14, 15) * (1 - redLit)), 3);
      // Grime and litter rise off the town and knot together into the Org.
      smog(b, X, Y, t, smogLv);
      const knot = rise(t, 6, 9), swell = 1 + 0.25 * rise(t, 39, 43), shudder = gate(t, 27.6, 28, 29.6, 30.4) * sin(t * 40) * 8;
      for (let i = 0; i < 26; i++) {
        const src = stacks[i % stacks.length], u = phase(t, 2.4 + noise(i) * 3, 8 + noise(i + 1) * 1.5);
        if (u <= 0 || u >= 1) continue;
        const p = mix(src, orgAt, ease(u)), sw = sin(u * PI) * 90;
        const q = [p[0] + sw * cos(u * 9 + i), p[1] + sw * sin(u * 9 + i) * 0.5];
        if (i % 4 === 0) { b.save(); b.globalAlpha *= min(1, sin(u * PI) * 3); pose(b, ...q, 1, t * 3 + i); box(b, -7, -11, 14, 22, fade(b, -7, 0, 7, 0, '#a9adb4', '#6d7178')); b.restore(); b.restore(); }
        else glow(b, ...q, 60, smogDark, 0.8 * sin(u * PI));
      }
      org(b, orgAt[0] + shudder, orgAt[1], orgS * swell, t, knot, rise(t, 8.2, 9) * (0.8 + 0.2 * sin(t * 3)) + 0.5 * gate(t, 39, 40, 46, 48));
      // The cracks it tears in the sky round the key; Gao Access heals them.
      const crackOn = rise(t, 8.6, 9.6) * (1 - rise(t, 34, 38.5));
      if (crackOn > 0) {
        const kk = kz / 0.6;
        for (const cr of cracks) {
          const pts = cr.slice(0, 1 + floor(phase(t, 8.6, 9.8) * (cr.length - 1) + 0.001)).map(([a, r]) => polar(kx, ky + 18 * kz, a, r * kk));
          line(b, pts, rgba('#2a1f2e', crackOn), 6);
          line(b, pts, rgba('#ff6a3a', crackOn * 0.7), 2);
        }
        const toward = [polar(kx, ky + 18 * kz, Math.atan2(orgAt[1] - ky, orgAt[0] - kx), 118 * kk), mix(orgAt, [kx, ky], 0.55), orgAt];
        line(b, toward, rgba('#2a1f2e', crackOn * 0.8), 5);
      }
      town(b, city, Y, smogLv * 1.4);
      b.restore();

      // The vet and the hurt bird.
      const vetOn = rise(t, 10.5, 12) * scene, stand = rise(t, 29.5, 30.5), suit = rise(t, arrive(2), arrive(2) + 0.4);
      if (vetOn > 0) {
        b.save(); b.globalAlpha *= vetOn;
        const birdUp = phase(t, 16, 20), heal = gate(t, 14.4, 15, 15.8, 16.6);
        if (birdUp < 1) {
          const from = [vet[0] + 46 * vs, vet[1] - 8 * vs], to = onIsland(ix, iy, isleS, 140);
          const p = birdUp > 0 ? curve(from, [from[0] + 200, from[1] - 300], to, ease(birdUp)) : from;
          glow(b, from[0], from[1] - 8, 70, ember, heal);
          bird(b, ...p, vs * lerp(1.3, 0.6, birdUp), t, birdUp > 0 ? 0 : 1);
          const wrap = phase(t, 13, 15);
          if (wrap > 0 && birdUp <= 0) { b.beginPath(); b.arc(from[0] - 2, from[1] - 2, 9 * vs, -PI / 2, -PI / 2 + wrap * tau); b.strokeStyle = '#ffffff'; b.lineWidth = 3; b.stroke(); }
        }
        person(b, ...vet, vs, suit > 0.5 ? red : '#c4473e', 1, 1 - stand, suit, 0.6 * gate(t, arrive(2), arrive(2) + 0.3, 38.6, 40) + 0.4 * gate(t, 27.4, 28, 29, 30), red);
        b.restore();
      }

      // Gao Lion leaves the island and runs down to the vet.
      const run = rise(t, 21, 27.2), lionOn = rise(t, 20.4, 21.4) * scene;
      if (lionOn > 0) {
        const from = onIsland(ix, iy, isleS, -20), ctl = [(from[0] + lionStop[0]) / 2, min(from[1], lionStop[1]) - 160];
        const at = u => curve(from, ctl, lionStop, u), p = at(run), ss = lerp(0.35 * isleS * 2, ls, run);
        for (let j = 1; j < 9 && run < 1; j++) { const q = at(max(0, run - j * 0.03)); glow(b, ...q, 90 * ss, ember, 0.35 * (1 - j / 9) * lionOn); }
        const roar = gate(t, 27.4, 27.8, 29.6, 30.2);
        beast(b, 'lion', p[0], p[1], ss, -1, t, lionOn, run < 1 ? -0.18 * sin(run * PI) : 0, run < 1, roar, 0.5 + 0.3 * roar);
        const head = headOf('lion', p[0], p[1], ss, -1);
        for (const t0 of [27.6, 28.5]) {
          const u = phase(t, t0, t0 + 2.6);
          if (u > 0 && u < 1) roarRing(c, ...head, u * hypot(X, Y) * 1.3, 1 - u);
        }
      }

      // The key wakes on the roar; Org horns push through its rim and the roar shakes them loose.
      const wake = rise(t, 28, 28.8), kk = kz / 0.6;
      for (let i = 0; i < 6; i++) {
        const a = -PI / 2 + (i - 2.5) * 0.62 + (i > 2 ? PI * 0.55 : -PI * 0.15), grow = rise(t, 24 + i * 0.4, 26.4 + i * 0.4);
        if (grow <= 0) continue;
        const fall = max(0, t - 29.5), off = fall * fall * 500, fadeH = 1 - rise(t, 30.5, 32.5);
        if (fadeH <= 0) continue;
        const jit = gate(t, 28, 28.3, 29.3, 29.5) * 0.1 * sin(t * 60 + i);
        const base = polar(kx, ky + 18 * kz, a, 100 * kk);
        c.save(); c.globalAlpha *= fadeH;
        pose(c, base[0] + fall * 80 * cos(a), base[1] + off, 1, fall * (i % 2 ? 3 : -3));
        horn(c, 0, 0, 70 * kk * grow, a + jit, 22 * kk, i % 2 ? 0.4 : -0.4);
        c.restore(); c.restore();
      }
      const mk = i => markAt(kx, ky, kz, i);
      if (wake > 0) {
        glow(c, kx, ky + 18 * kz, 170 * kk, gold, 0.5 * gate(t, 28, 28.6, 29.4, 31.5) + 0.2 * rise(t, 39, 41));
        for (const d of sides) glow(c, kx + d * 16 * kz, ky + 4 * kz, 34 * kk, '#ffe36a', wake * (0.7 + 0.3 * sin(t * 4)));
      }

      // Gao Access: the G-Phone flips open and five lights spiral out into the marks.
      const phoneOn = rise(t, 30.5, 31.5) * (1 - rise(t, 40.5, 42)), open = rise(t, 32, 32.8);
      const phone = [vet[0] + 40 * vs, vet[1] - 150 * vs - 20 * phoneOn];
      if (phoneOn > 0) {
        const ps = (wide ? 1.1 : 0.95) * phoneOn;
        c.save(); pose(c, ...phone, ps);
        glow(c, 0, -20, 90, ember, 0.5 * open);
        box(c, -27, 0, 54, 86, '#c9ced6'); box(c, -27, 8, 54, 8, red);
        for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) disc(c, -14 + q * 14, 30 + r * 13, 3.5, '#5a5f68');
        if (open > 0) {
          box(c, -27, -80 * open, 54, 80 * open, '#c9ced6');
          box(c, -20, -72 * open, 40, 56 * open, fade(c, 0, -72, 0, -16, '#fff2c0', ember));
          if (open > 0.6) path(c, 'M-10 -50 L0 -62 L10 -50 L6 -36 H-6Z', red);
        }
        c.restore(); c.restore();
        const callout = gate(t, 32.8, 33.3, 36.4, 37.2);
        if (callout > 0) {
          c.save(); c.globalAlpha *= callout;
          glow(c, phone[0] + 30, phone[1] - 160 * vs, 160, ember, 0.5);
          label(c, phone[0] + (wide ? 60 : 110), phone[1] - 150 * vs, 'GAO ACCESS!', wide ? 48 : 46, '#fff4d6');
          c.restore();
        }
      }
      for (let j = 0; j < 5; j++) {
        const i = order[j], u = phase(t, sent(j), sent(j) + 2.2);
        if (u <= 0 || u >= 1) continue;
        const to = mk(i), d = hypot(to[0] - phone[0], to[1] - phone[1]) || 1, n = [-(to[1] - phone[1]) / d, (to[0] - phone[0]) / d];
        const at = v => { const p = mix(phone, to, ease(v)), off = sin(v * PI) * 180 * sin(v * tau * 1.25 + i); return [p[0] + n[0] * off, p[1] + n[1] * off]; };
        for (let q = 10; q > 0; q--) disc(c, ...at(max(0, u - q * 0.02)), 7 * (1 - q / 11), rgba(lights[i], 0.6 * (1 - q / 11)));
        glow(c, ...at(u), 46, lights[i], 1); disc(c, ...at(u), 7, '#ffffff');
      }
      for (let i = 0; i < 5; i++) {
        const lit = accessLit(i);
        if (lit <= 0) continue;
        const flash = gate(t, arrive(i), arrive(i) + 0.1, arrive(i) + 0.3, arrive(i) + 1.2);
        glow(c, ...mk(i), 26 * kk + 70 * flash, lights[i], lit * (1 - rise(t, 46.2, 47.4)));
        disc(c, ...mk(i), 6 * kk, tint(marks[i] === black ? '#5a5c66' : marks[i], '#ffffff', 0.25));
      }

      // The Org answers: it swells and the smog climbs, and the clouds close over everything.
      place(key, kx, ky, kz, 0, 1 - rise(t, 46.4, 47.6));
      const wipe = rise(t, 43.5, 47);
      if (wipe > 0) {
        c.save();
        for (let i = 0; i < 26; i++) {
          const y = lerp(Y + 300, -Y - 300, min(1, wipe * (0.7 + 0.6 * noise(i + 200)))), x = -X + 2 * X * noise(i + 201);
          disc(c, x, y, 220 + 120 * noise(i + 202), '#ffffffee');
        }
        c.restore();
        box(c, -X, -Y, 2 * X, 2 * Y, rgba('#eef6ff', rise(t, 45.6, 47.6)));
      }
    }).finished;
    if (rotor.isConnected && !reduced()) {
      const veil = pageLayer();
      svgEl('rect', { width: '100%', height: '100%', fill: '#eef6ff' }, veil);
      veil.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 900 }).finished.then(() => veil.remove(), () => veil.remove());
    }
  }

  // ---- Act 2: Down from Animarium. Written on a 46 s score and played faster. The herd passes the two vents along
  // the island, crosses the sky on jewels, dives through the clouds, roars the Orgs' smog away and breaks a wall of
  // horns; the island sinks lower all the while. ----
  function ventPair({ vector }) {
    return sides.map(s => {
      const g = vector(root.SentaiRobot.render([22], { cradle: false }), -19, -16, 38, 32);
      const svg = g.firstElementChild;
      svg.setAttribute('viewBox', (s < 0 ? 156 : 206) + ' 148 38 32');
      svg.setAttribute('overflow', 'hidden');
      return g;
    });
  }
  const passL = [[0, 'lion'], [3.4, 'eagle'], [6.6, 'bison'], [9.8, 'lion']];
  const passR = [[0, 'tiger'], [4.6, 'shark'], [8.2, 'eagle'], [11, 'tiger']];
  function carried(list, s, anchor) {
    let i = 0;
    while (i + 1 < list.length && s >= list[i + 1][0]) i++;
    const now = anchor(list[i][1]);
    if (i === 0) return [now, 0];
    const u = phase(s, list[i][0], list[i][0] + 0.9);
    if (u >= 1) return [now, 0];
    const p = mix(anchor(list[i - 1][1]), now, ease(u));
    return [[p[0], p[1] - 140 * sin(PI * u)], sin(u * PI) * 1.2];
  }

  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y, place, shoot } = sc, vents = ventPair(sc);
    for (const p of pieces) p.style.visibility = 'hidden';
    const bs = min(1, X / 700) * 0.95, vz = 2.6 * bs, gy = min(Y * 0.38, 300);
    const city = blocks(X, X > 700 ? 16 : 9);
    const job = shoot(duration, (b, c, ts) => {
      const s = ts * 46000 / duration;
      let at = [[0, 0, vz, 0, 0], [0, 0, vz, 0, 0]];
      const glowVent = [0, 0];

      if (s < 12.4) {
        // The stampede along the island's top.
        box(b, -X, -Y, 2 * X, 2 * Y, fade(b, 0, -Y, 0, gy, '#2f7fd6', '#bfe3ff'));
        puffs(b, X, s, gy - 70, gy - 10, 10, 0.9, -0.02, 30, 1.3);
        for (let i = 0; i < 3; i++) {
          const x = X + 300 - frac(noise(i + 300) + s * 0.04) * (2 * X + 600);
          island(b, x, gy - 180 - 120 * noise(i + 301), 0.18 + 0.1 * noise(i + 302), s, 0, 0.7);
        }
        box(b, -X, gy - 10, 2 * X, Y - gy + 10, fade(b, 0, gy, 0, Y, grass, grassDark));
        for (let i = 0; i < 46; i++) {
          const x = -X - 60 + frac(noise(i + 310) - s * 0.5) * (2 * X + 120), y = gy + 6 + noise(i + 311) * (Y - gy);
          line(b, [[x - 8, y], [x - 4, y - 14], [x, y], [x + 4, y - 12], [x + 8, y]], i % 3 ? '#2f6e28' : '#8fd468', 3);
        }
        const pos = {
          bison: [-X * 0.58 + 30 * sin(s * 1.3), gy - 64 * bs], lion: [-X * 0.12 + 40 * sin(s * 0.9 + 1), gy - 70 * bs],
          tiger: [X * 0.32 + 30 * sin(s * 1.1 + 2), gy - 66 * bs], eagle: [-X * 0.3 + 60 * sin(s * 0.7), gy - 300 * bs + 30 * sin(s * 2)],
          shark: [X * 0.12 + 50 * sin(s * 0.8 + 1), gy - 230 * bs + 20 * sin(s * 1.7)]
        };
        for (const kd of ['bison', 'lion', 'tiger']) pos[kd][1] -= 6 * Math.abs(sin(s * 9)) * bs;
        const anchor = kd => { const [x, y] = pos[kd]; return kd === 'eagle' ? [x, y + 34 * bs] : kd === 'shark' ? [x - 10 * bs, y - 50 * bs] : [x, y - 42 * bs]; };
        const roars = [[2.2, 'lion'], [6, 'tiger'], [9.4, 'bison']];
        for (const kd of ['shark', 'eagle', 'bison', 'lion', 'tiger']) {
          const rr = roars.find(r => r[1] === kd), roar = rr ? gate(s, rr[0], rr[0] + 0.2, rr[0] + 0.9, rr[0] + 1.2) : 0;
          beast(b, kd, ...pos[kd], bs, 1, s, 1, 0, true, roar);
          if (kd !== 'eagle' && kd !== 'shark') for (let j = 0; j < 3; j++) glow(b, pos[kd][0] - (80 + j * 40) * bs, gy - 6, 40 * bs, '#c8b48a', 0.25 * (0.5 + 0.5 * sin(s * 9 + j)));
        }
        [passL, passR].forEach((list, j) => { const [p, a] = carried(list, s, anchor); at[j] = [p[0], p[1], vz, a + 0.08 * sin(s * 3 + j), 1]; });
        for (const [t0, kd] of roars) {
          const u = phase(s, t0, t0 + 2.2);
          if (u <= 0 || u >= 1) continue;
          const h = headOf(kd, ...pos[kd], bs, 1), r = u * hypot(X, Y) * 1.2;
          roarRing(c, ...h, r, 1 - u, lightOf[kd] === black ? blackTrim : lightOf[kd]);
          at.forEach((v, j) => { if (Math.abs(hypot(v[0] - h[0], v[1] - h[1]) - r) < 80) glowVent[j] = 1; });
        }
      } else if (s < 19.4) {
        // Across the sky on jewels.
        const left = -X * 0.74, right = X * 0.74;
        box(b, -X, -Y, 2 * X, 2 * Y, fade(b, 0, -Y, 0, Y, '#2f7fd6', '#a9d8ff', '#e8f6ff'));
        puffs(b, X, s, gy + 160, Y + 40, 14, 1, 0.01, 40, 1.6);
        for (let i = 0; i < 3; i++) island(b, lerp(left, right, (i + 0.5) / 3), gy + 120 + 60 * noise(i + 320), 0.16, s, 0, 0.8);
        for (const [x0, x1] of [[-X - 20, left], [X + 20, right]]) {
          poly(b, [[x0, gy - 4], [x1, gy - 4], [x1 + Math.sign(x0) * -24, gy + 80], [x1 + Math.sign(x1) * 20, Y + 20], [x0, Y + 20]], fade(b, 0, gy, 0, Y, rock, rockDark));
          box(b, min(x0, x1), gy - 16, Math.abs(x1 - x0), 16, grass);
        }
        const J = Array.from({ length: 6 }, (_, i) => [lerp(left + 90, right - 90, i / 5), gy - 10 - 40 * sin(PI * i / 5) + 6 * sin(s * 2 + i)]);
        const route = [[left - 120, gy], ...J, [right + 160, gy]];
        const walk = d => {
          const q = (s - 15 - d) * 1.9;
          if (q < 0) return [route[0][0] + q * 210, route[0][1], 0];
          const n = floor(q), f = q - n;
          if (n >= route.length - 1) return [route[route.length - 1][0] + (q - route.length + 1) * 400, gy, 0];
          const p = mix(route[n], route[n + 1], f);
          return [p[0], p[1] - 110 * sin(PI * f) * bs, -0.3 * cos(PI * f)];
        };
        const pos = {};
        [['lion', 0], ['tiger', 0.45], ['bison', 0.9]].forEach(([kd, d]) => { const [x, y, a] = walk(d); pos[kd] = [x, y - 66 * bs, a]; });
        pos.eagle = [lerp(-X - 260, X + 260, phase(s, 14.4, 19.4)), gy - 280 * bs + 30 * sin(s * 2), 0];
        pos.shark = [lerp(-X - 260, X + 260, phase(s, 14.9, 19.8)), gy - 190 * bs + 20 * sin(s * 1.6), 0];
        J.forEach((p, i) => {
          const near = min(...['lion', 'tiger', 'bison'].map(kd => hypot(pos[kd][0] - p[0], pos[kd][1] + 66 * bs - p[1])));
          jewel(b, ...p, 26 * bs, marks[i % 5], lights[i % 5], rise(s, 12.8 + i * 0.42, 13.2 + i * 0.42), near < 90 ? 1 - near / 90 : 0);
        });
        for (const kd of ['eagle', 'shark', 'bison', 'tiger', 'lion']) beast(b, kd, pos[kd][0], pos[kd][1], bs, 1, s, 1, pos[kd][2] * 0.6, true);
        at = [[pos.lion[0], pos.lion[1] - 42 * bs, vz, pos.lion[2] * 0.6, 1], [pos.tiger[0], pos.tiger[1] - 42 * bs, vz, pos.tiger[2] * 0.6, 1]];
      } else if (s < 27) {
        // The dive: off the island's edge, through the clouds, down to the town.
        const below = rise(s, 23.2, 24.2);
        box(b, -X, -Y, 2 * X, 2 * Y, fade(b, 0, -Y, 0, Y, tint('#4a96e2', '#8c8676', below), tint('#cfe9ff', '#b9ab8c', below)));
        const up = rise(s, 19.4, 22.4);
        if (below < 1) island(b, 0, lerp(-Y * 0.2, -Y - 260, up), lerp(0.9, 0.4, up), s, 0, 1 - below);
        if (below > 0) {
          island(b, 0, -Y + 90, 0.3, s, 0, 0.75 * below);
          town(b, city, Y, 0.35, rise(s, 23.4, 27));
          smog(b, X, Y, s, 0.12 + 0.2 * rise(s, 24, 27));
        }
        for (let i = 0; i < 34; i++) {
          const y = Y + 300 - frac(noise(i + 330) + s * 0.6 * (0.6 + noise(i + 331))) * (2 * Y + 600), x = -X + 2 * X * noise(i + 332);
          line(b, [[x, y], [x, y + 160 + 120 * noise(i + 333)]], rgba('#ffffff', 0.55 * (1 - below) + 0.15), 26 + 30 * noise(i + 334));
        }
        const spots = { tiger: [-X * 0.45, 140], lion: [-X * 0.18, -40], eagle: [X * 0.18, -120], shark: [X * 0.42, 40], bison: [0, 230] };
        for (const kd of kinds) {
          const [x, y] = spots[kd], i = kinds.indexOf(kd);
          beast(b, kd, x * (X > 700 ? 1 : 1.15) + 30 * sin(s * 1.3 + i), y * bs + 20 * cos(s * 1.1 + i), bs * 0.85, 1, s, 1, PI / 2 + 0.15 * sin(s * 1.7 + i), false);
        }
        const ex = spots.eagle[0] * (X > 700 ? 1 : 1.15) + 30 * sin(s * 1.3), ey = spots.eagle[1] * bs + 20 * cos(s * 1.1);
        const lx = spots.lion[0] * (X > 700 ? 1 : 1.15) + 30 * sin(s * 1.3 + 2), ly = spots.lion[1] * bs + 20 * cos(s * 1.1 + 2);
        at = [[lx + 70 * bs, ly, vz, 0.2 * sin(s * 2), 1], [ex - 70 * bs, ey + 10, vz, -0.2 * sin(s * 2), 1]];
        for (let i = 0; i < 18; i++) {
          const y = Y - frac(noise(i + 340) + s * 1.4) * 2 * Y, x = -X + 2 * X * noise(i + 341);
          line(c, [[x, y], [x, y + 90]], '#ffffff55', 2);
        }
        cover(c, X, Y, gate(s, 22.4, 23, 23.5, 24.2), '#ffffff', 350);
      } else if (s < 36.4) {
        // The smog storm over the town; the Org's face forms in it and the roars blow it apart.
        box(b, -X, -Y, 2 * X, 2 * Y, fade(b, 0, -Y, 0, Y, '#7d7262', '#c9b892'));
        const iy = -Y + 110 + 180 * rise(s, 27, 34.5);
        island(b, 0, iy, X > 700 ? 0.45 : 0.4, s, 0);
        const r1 = phase(s, 31.2, 33.4), r2 = phase(s, 33, 35.4);
        const V = [0, Y * 0.12];
        const push = [V[0], V[1], r2 > 0 ? r2 * hypot(X, Y) * 1.4 : r1 * 400];
        for (let i = 0; i < 14; i++) {
          const y = lerp(Y, iy + 150, frac(noise(i + 350) + s * 0.08)), x = (noise(i + 351) - 0.5) * 180 + 40 * sin(s + i);
          glow(b, x, y, 150, smogDark, 0.7 * (1 - r2));
        }
        town(b, city, Y, 0.8);
        smog(b, X, Y, s, 0.6 * (1 - 0.6 * r2), push);
        org(b, 0, -Y * 0.05, X > 700 ? 1.3 : 1.05, s, rise(s, 27.6, 29.4), rise(s, 28.4, 29) * (1 - rise(s, 32.6, 33)), rise(s, 33, 34.6));
        const ring5 = {
          lion: [-310 * bs, 70 * bs, 1], tiger: [310 * bs, 70 * bs, -1], eagle: [-60 * bs, -280 * bs, 1],
          shark: [-200 * bs, -150 * bs, 1], bison: [200 * bs, 230 * bs, -1]
        };
        const come = i => rise(s, 27 + i * 0.3, 29 + i * 0.3);
        const choke = gate(s, 28, 29.2, 31.2, 33.4);
        for (const kd of kinds) {
          const i = kinds.indexOf(kd), [dx, dy, dir] = ring5[kd], u = come(i);
          const x = V[0] + dx * (1 + 1.6 * (1 - u)), y = V[1] + dy + 10 * sin(s * 2 + i);
          const roar = (kd === 'lion' ? gate(s, 31.2, 31.4, 32, 32.3) : 0) + gate(s, 33, 33.2, 34.2, 34.6);
          beast(b, kd, x, y, bs * 0.8, dir, s, u, 0, false, min(1, roar), 0.3 * roar);
          if (kd === 'lion') { const u1 = phase(s, 31.2, 33.4); if (u1 > 0 && u1 < 1) roarRing(c, ...headOf(kd, x, y, bs * 0.8, dir), u1 * 420, 1 - u1); }
          const u2 = phase(s, 33, 35.4);
          if (u2 > 0 && u2 < 1) roarRing(c, ...headOf(kd, x, y, bs * 0.8, dir), u2 * hypot(X, Y) * 1.4, 1 - u2, lightOf[kd] === black ? blackTrim : lightOf[kd]);
        }
        const slow = 1 - 0.8 * choke;
        at = sides.map((d, j) => [V[0] + d * 110 * bs + 18 * sin(s * 2.2 * slow + j), V[1] + 14 * cos(s * 1.8 * slow + j), vz, 0.06 * sin(s * 1.4 + j), 1]);
        for (const [x, y] of at) {
          for (let q = 0; q < 6; q++) glow(c, x + 50 * cos(s * 2 + q), y + 40 * sin(s * 2.4 + q), 80, smogDark, choke * 0.9);
          if (choke > 0) { c.beginPath(); c.arc(x, y, 60 * bs, s * 2, s * 2 + 4); c.strokeStyle = rgba('#2a241e', choke); c.lineWidth = 8; c.stroke(); }
        }
        if (r2 > 0) at.forEach((v, j) => { glowVent[j] = gate(s, 33.4, 33.8, 35, 36); });
        cover(c, X, Y, gate(s, 26.4, 27, 27.1, 27.8), '#8c8676', 360);
      } else {
        // The wall of horns across the road; the bison breaks it and the vents fly through.
        const vp = [0, -Y * 0.08];
        box(b, -X, -Y, 2 * X, 2 * Y, fade(b, 0, -Y, 0, vp[1], '#6e6556', '#b9a988'));
        const iy = -Y + 140 + 60 * rise(s, 36.4, 44);
        for (let i = 0; i < 10; i++) glow(b, (noise(i + 360) - 0.5) * 160, lerp(vp[1], iy + 120, frac(noise(i + 361) + s * 0.07)), 120, smogDark, 0.6);
        island(b, 0, iy, X > 700 ? 0.36 : 0.32, s, 0);
        poly(b, [[vp[0] - 26, vp[1]], [vp[0] + 26, vp[1]], [X * 1.1, Y], [-X * 1.1, Y]], fade(b, 0, vp[1], 0, Y, '#55585f', '#2f3136'));
        for (let i = 0; i < 9; i++) {
          const d = frac(i / 9 + s * 0.25), d2 = min(1, d + 0.05);
          line(b, [[0, lerp(vp[1], Y, d * d)], [0, lerp(vp[1], Y, d2 * d2)]], '#e8d9a0', 3 + 10 * d);
        }
        for (const side of sides) {
          let px = side * 26, top0 = vp[1], bot0 = vp[1];
          for (let j = 1; j <= 8; j++) {
            const d = j / 8, x = side * (26 + X * 1.08 * d * d), top = vp[1] - (150 + 160 * noise(j + side * 10 + 370)) * d, bot = lerp(vp[1], Y, d * d);
            poly(b, [[px, top0], [x, top], [x, bot], [px, bot0]], j % 2 ? '#4d4a46' : '#5b5751', '#2b2926', 2);
            px = x; top0 = top; bot0 = bot;
          }
        }
        const wallY = lerp(vp[1], Y, 0.16), hw = 26 + X * 1.08 * 0.16 + 40, smash = 40.2;
        for (let i = 0; i < 13; i++) {
          const x = lerp(-hw, hw, i / 12), hgt = 150 * (0.7 + 0.3 * noise(i + 380)) * rise(s, 36.8 + noise(i + 381) * 0.8, 37.8 + noise(i + 381) * 0.8);
          if (s > smash && Math.abs(x) < hw * 0.42) continue;
          horn(b, x, wallY + 6, hgt, -PI / 2 + (noise(i + 382) - 0.5) * 0.5, 34, (noise(i + 383) - 0.5) * 0.8);
        }
        const peek = gate(s, 37.6, 38, 39.6, 40);
        for (let i = 0; i < 4; i++) for (const d of sides) glow(b, lerp(-hw, hw, (i * 3 + 1.5) / 12) + d * 9, wallY - 40, 14, orgEye, peek);
        // The charge.
        const u = phase(s, 38.2, smash), u2 = u * u, through = phase(s, smash, 42.6);
        let bp = mix([-X * 0.75, Y * 0.72], [0, wallY - 40], u2), bz = lerp(1.6, 0.7, u2) * bs;
        if (through > 0) { bp = mix([0, wallY - 40], [vp[0], vp[1] + 10], ease(through)); bz = lerp(0.7, 0.04, through) * bs; }
        beast(b, 'bison', bp[0], bp[1], bz, 1, s * 1.3, rise(s, 38, 38.4) * (1 - rise(s, 42, 42.6)), -0.06, true, gate(s, 39.4, 39.8, 40.4, 41));
        for (const [kd, off, y0] of [['eagle', -0.3, -0.35], ['shark', 0.3, -0.2]]) {
          const f = phase(s, 38.6 + off * 2, 43);
          if (f > 0 && f < 1) beast(c, kd, lerp(off * X * 2.4, vp[0], f), lerp(Y * y0, vp[1] - 40, f), lerp(1, 0.05, f) * bs, off > 0 ? -1 : 1, s, 1);
        }
        const flash = gate(s, smash, smash + 0.05, smash + 0.2, smash + 0.9);
        if (flash > 0) { glow(c, 0, wallY - 50, 400, ember, flash); roarRing(c, 0, wallY - 50, 100 + 500 * phase(s, smash, smash + 1), flash); }
        for (let i = 0; i < 26; i++) {
          const f = s - smash;
          if (f <= 0 || f > 2.4) continue;
          const a = -PI / 2 + (noise(i + 390) - 0.5) * 2.6, v = 500 + 500 * noise(i + 391);
          const x = cos(a) * v * f, y = wallY - 60 + sin(a) * v * f + 600 * f * f;
          c.save(); c.globalAlpha *= 1 - f / 2.4; pose(c, x, y, 1, f * 8 + i);
          poly(c, [[-12, -5], [14, -2], [-8, 7]], bone, boneEdge, 2); c.restore(); c.restore();
        }
        const v = phase(s, smash + 0.2, 43.4), behind = [bp[0] - 150 * bz, bp[1] - 60 * bz];
        const vzz = through > 0 ? vz * lerp(1, 0.05, v) : vz * lerp(1.2, 1, u2);
        at = sides.map((d, j) => {
          const p = v > 0 ? mix([d * 70 * bs, wallY - 60], vp, ease(v)) : [behind[0] + d * 70 * bs, behind[1] - j * 20];
          return [p[0] + (v > 0 ? d * 70 * bs * (1 - v) : 0), p[1], vzz, 0.1 * sin(s * 3 + j), rise(s, 36.6, 37.6) * (1 - rise(s, 43, 43.6))];
        });
        cover(c, X, Y, gate(s, 35.8, 36.3, 36.5, 37.2), '#8c8676', 370);
      }
      at.forEach((v, j) => {
        place(vents[j], ...v);
        if (glowVent[j] > 0) glow(c, v[0], v[1], 90 * v[2] / vz, '#ffffff', glowVent[j] * 0.8);
      });
      cover(c, X, Y, gate(s, 11.6, 12.3, 12.5, 13.2), '#ffffff', 380);
      cover(c, X, Y, gate(s, 18.7, 19.3, 19.5, 20.2), '#ffffff', 390);
      if (s < 1.3) box(c, -X, -Y, 2 * X, 2 * Y, rgba('#eef6ff', 1 - rise(s, 0, 1.3)));
      if (s > 44.6) box(c, -X, -Y, 2 * X, 2 * Y, rgba('#0c0a08', rise(s, 44.6, 46)));
    }, () => { for (const p of pieces) p.style.visibility = ''; });
    return job.stop;
  }

  // ---- Act 3: The First Roar. The bay becomes the team's ancient stone base under a roof open to the sky. The Orgs'
  // shadow and smog pour in and drag the island down; the five circle the robot; the vents lock in, the robot draws
  // its first breath and roars, the island rises, the five become the key's lion face, and far away something answers. ----
  // The lion carved into the hall's wall: a mane of tufts round a face. Drawn once in stone, and once in gold
  // lines when it glows.
  function reliefLion(c, cy, stroke, w, fillMane, fillFace) {
    for (let j = 0; j < 20; j++) {
      const a = j / 20 * tau;
      const pts = [polar(0, cy, a - 0.17, 190), polar(0, cy, a - 0.05, 300), polar(0, cy, a + 0.09, 322), polar(0, cy, a + 0.17, 196)];
      if (fillMane) poly(c, pts, j % 2 ? fillMane : tint(fillMane, '#000000', 0.18), stroke, w); else line(c, [...pts, pts[0]], stroke, w);
    }
    const face = [[-120, cy - 110], [0, cy - 140], [120, cy - 110], [150, cy - 10], [100, cy + 120], [0, cy + 170], [-100, cy + 120], [-150, cy - 10]];
    smooth(c, face);
    if (fillFace) { c.fillStyle = fade(c, 0, cy - 140, 0, cy + 170, tint(fillFace, '#ffffff', 0.1), fillFace, tint(fillFace, '#000000', 0.3)); c.fill(); }
    c.lineWidth = w; c.strokeStyle = stroke; c.stroke();
    for (const d of sides) {
      line(c, [[d * 30, cy - 30], [d * 70, cy - 52], [d * 92, cy - 34], [d * 64, cy - 20], [d * 30, cy - 30]], stroke, w);
      line(c, [[d * 24, cy - 70], [d * 94, cy - 82]], stroke, w);
      line(c, [[d * 6, cy + 74], [d * 40, cy + 96], [d * 74, cy + 84]], stroke, w);
    }
    line(c, [[0, cy - 10], [-24, cy + 44], [0, cy + 60], [24, cy + 44], [0, cy - 10]], stroke, w);
    line(c, [[0, cy + 60], [0, cy + 80]], stroke, w);
    line(c, [[-50, cy + 110], [0, cy + 130], [50, cy + 110]], stroke, w);
  }
  function stoneBase(c, X, Y, t, draw, floorY, carve) {
    box(c, -X, -Y, 2 * X, 2 * Y, fade(c, 0, -Y, 0, Y, '#2b2620', '#15120f'));
    if (draw <= 0) return;
    c.save(); c.globalAlpha *= draw;
    const rows = 12, rh = 2 * Y / rows;
    c.strokeStyle = '#3c352c'; c.lineWidth = 3;
    for (let r = 0; r < rows; r++) {
      if (phase(draw, r / rows * 0.6, r / rows * 0.6 + 0.4) <= 0) continue;
      const y = Y - (r + 1) * rh, off = r % 2 ? 70 : 0;
      for (let x = -X - off; x < X; x += 140) c.strokeRect(x, y, 140, rh);
    }
    const cy = -40;
    reliefLion(c, cy, '#1e1a15', 6, '#3a332a', '#40382d');
    if (carve > 0) {
      glow(c, 0, cy, 420, gold, 0.5 * carve);
      reliefLion(c, cy, rgba(gold, carve), 3);
    }
    for (const d of sides) {
      const px = d * (X - 80);
      box(c, px - 46, -Y, 92, floorY + Y, '#3a332a');
      for (let j = 0; j < 5; j++) {
        const y = -Y + (j + 0.5) * (floorY + Y) / 5;
        line(c, [[px - 46, y], [px + 46, y]], '#2a241d', 6);
        glow(c, px, y + 30, 30, lights[j], 0.15 + 0.5 * carve);
      }
    }
    box(c, -X, floorY, 2 * X, Y - floorY, '#241f19');
    line(c, [[-X, floorY], [X, floorY]], '#5a4f40', 4);
    c.restore();
  }
  function skylight(c, X, Y, t, o, rx, ry, sink, light, draw) {
    if (draw <= 0) return;
    c.save(); c.globalAlpha *= draw;
    c.save(); c.beginPath(); c.ellipse(o[0], o[1], rx, ry, 0, 0, tau); c.clip();
    box(c, o[0] - rx, o[1] - ry, 2 * rx, 2 * ry, fade(c, 0, o[1] - ry, 0, o[1] + ry, tint('#5aa9ee', '#7d7262', sink), tint('#d4ecff', '#a8987a', sink)));
    island(c, o[0] + 40, o[1] - 6 + 50 * sink, 0.26 + 0.12 * sink, t, light);
    c.restore();
    c.beginPath(); c.ellipse(o[0], o[1], rx, ry, 0, 0, tau); c.lineWidth = 16; c.strokeStyle = '#4a4134'; c.stroke();
    poly(c, [[o[0] - rx * 0.7, o[1] + ry * 0.4], [o[0] + rx * 0.7, o[1] + ry * 0.4], [o[0] + rx * 1.3, Y], [o[0] - rx * 1.3, Y]],
      fade(c, 0, o[1], 0, Y, rgba('#fff2c0', 0.1 + 0.45 * light * (1 - sink)), '#fff2c000'));
    c.restore();
  }

  async function land({ robot }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc, vents = ventPair(sc);
    const frame = vector(root.SentaiRobot.render(21), -200, -223, 400, 560);
    const key = vector(root.SentaiKeys.renderKey('gaoranger', 'after'), -120, -106, 240, 545);
    const kz = 0.42, keyAt = [-min(X - 110, 380), -Y + 210], face = [keyAt[0], keyAt[1] + 18 * kz];
    const o = [0, -Y + 90], orx = min(X * 0.5, 330), ory = 70;
    const leave = i => 26 + i * 0.55, home = i => leave(i) + 1.6;
    await shoot(46000, (b, c, t) => {
      const fadeOut = rise(t, 41.5, 46), show = 1 - fadeOut;
      b.globalAlpha = c.globalAlpha = show;
      const z = lerp(1, m.a / k, fadeOut), x = lerp(0, (m.e + 200 * m.a) / k - X, fadeOut), y = lerp(40, (m.f + 223 * m.d) / k - Y, fadeOut);
      const floorY = 40 + 337, chest = [x, y - 59 * z];
      const roar1 = phase(t, 20.2, 23.6), roar2 = phase(t, 21.1, 24.6), R = hypot(X, Y) * 1.4;
      const sink = clamp(0.1 + 0.8 * rise(t, 6, 14) - 0.9 * rise(t, 20.6, 25.5), 0, 1);
      const light = rise(t, 30.5, 33) + 0.4 * rise(t, 22, 25), carve = gate(t, 20.4, 21.2, 24, 27) + 0.4 * rise(t, 30.5, 33);
      const draw = rise(t, 0.8, 5);

      stoneBase(b, X, Y, t, draw, floorY, carve);
      skylight(b, X, Y, t, o, orx, ory, sink, light, draw);
      // The Org's shadow climbs the wall, then the roar tears it.
      const shade = rise(t, 6, 11) * (1 - rise(t, 20.6, 22.8)), rip = rise(t, 20.4, 22.8);
      if (shade > 0) {
        const ss = (1 + 0.4 * rise(t, 6, 12)) * min(X, Y) / 300;
        for (const d of sides) {
          b.save(); b.beginPath(); b.rect(d < 0 ? -X : 0, -Y, X, 2 * Y); b.clip();
          b.globalAlpha *= 0.55 * shade;
          pose(b, d * rip * 160, -Y * 0.12 + rip * 60, ss, d * rip * 0.2);
          path(b, orgHead, '#0a060c');
          horn(b, -44, -104, 84, -2.15, 24, -0.35); horn(b, 44, -104, 84, -0.99, 24, 0.35);
          b.restore(); b.restore();
        }
      }
      // Smog pours in through the roof and rises off the floor; the roar blows it out.
      const pour = rise(t, 6, 9) * (1 - roar1);
      for (let i = 0; i < 20 && pour > 0; i++) {
        const p = [o[0] + (noise(i + 400) - 0.5) * orx * 1.6, o[1] + frac(noise(i + 401) + t * 0.22) * (Y - o[1])];
        const d = hypot(p[0] - chest[0], p[1] - chest[1]), out = roar1 > 0 && d < roar1 * R ? 1 - min(1, (roar1 * R - d) / 300) : 1;
        glow(b, p[0], p[1], 160, i % 2 ? smogC : smogDark, 0.55 * pour * out);
      }
      smog(b, X, Y, t, 0.45 * rise(t, 7, 13), roar1 > 0 ? [...chest, roar2 > 0 ? roar2 * R : roar1 * R * 0.6] : null);

      place(frame, x, y, z, 0, show);

      // The five circle the robot, behind it on the back canvas and in front of it on the front one.
      const orbit = i => {
        const th = (t - 7) * 0.85 + i * tau / 5, enter = rise(t, 7 + i * 0.35, 8.6 + i * 0.35);
        const rx = min(X - 120, 360) * lerp(2.4, 1, enter), ry = 110 * lerp(2, 1, enter);
        return [x + rx * cos(th), y - 50 * z + ry * sin(th), sin(th), enter];
      };
      for (let i = 0; i < 5; i++) {
        const kd = kinds[i];
        if (t < 7) continue;
        const [ox, oy, depth, enter] = orbit(i);
        const roar = gate(t, 20.2, 20.5, 21.6, 22.2);
        if (t < leave(i)) {
          beast(depth > 0 ? c : b, kd, ox, oy, 0.42 * (1 + 0.2 * depth), depth > 0 ? -1 : 1, t, enter, 0, kd !== 'eagle' && kd !== 'shark', roar, 0.25 + 0.3 * roar);
        } else {
          // Five into one: each flies to the key and becomes part of its lion face.
          const [fx, fy] = (() => { const th = (leave(i) - 7) * 0.85 + i * tau / 5; return [x + min(X - 120, 360) * cos(th), y - 50 * z + 110 * sin(th)]; })();
          const u = phase(t, leave(i), home(i));
          if (u < 1) {
            const p = curve([fx, fy], [(fx + face[0]) / 2, min(fy, face[1]) - 200], face, ease(u));
            beast(c, kd, ...p, lerp(0.42, 0.05, u), p[0] > face[0] ? -1 : 1, t, 1 - 0.3 * u, 0, false, 0, 0.9);
          }
        }
      }

      // The vents arrive, wait beside the chest, then lock in; the first breath; the roar.
      const slot = rise(t, 14, 16.4), breath = phase(t, 16.4, 20);
      sides.forEach((d, j) => {
        const into = [x + d * 25 * z, y - 59 * z];
        const hover = [into[0] + d * 200 * z, into[1] - 40 * z + 12 * sin(t * 2 + j)];
        let p = mix([d * (X + 160), into[1] - 220], hover, rise(t, 0.5, 5.5));
        p = mix(p, into, slot);
        place(vents[j], ...p, lerp(1.5, 1, slot) * z, (1 - slot) * 0.12 * d * sin(t * 1.5), show * rise(t, 0.4, 1.2));
      });
      if (breath > 0 && breath < 1) {
        for (let i = 0; i < 50; i++) {
          const q = frac(noise(i + 410) + breath * 1.6);
          const from = [(noise(i + 411) - 0.5) * 2 * X, (noise(i + 412) - 0.5) * 2 * Y];
          const p = mix(from, [chest[0] + (i % 2 ? 25 : -25) * z, chest[1]], ease(q));
          disc(c, ...p, 4 + 4 * (1 - q), rgba(mist, 0.7 * sin(q * PI) * gate(breath, 0, 0.1, 0.85, 1)));
        }
      }
      glow(c, ...chest, 120 * z, '#fff2c0', 0.8 * rise(t, 16.4, 20) * (1 - rise(t, 21, 24)) + 0.3 * rise(t, 30.5, 33));
      for (const [u, col] of [[roar1, ember], [roar2, red]]) if (u > 0 && u < 1) roarRing(c, ...chest, u * R, 1 - u, col);
      if (roar1 > 0 && roar1 < 1) {
        for (let i = 0; i < 24; i++) {
          const d = i % 2 ? 1 : -1, f = frac(noise(i + 420) + roar1 * 2), a = (noise(i + 421) - 0.5) * 1.2;
          disc(c, chest[0] + d * (25 * z + cos(a) * f * 260), chest[1] + sin(a) * f * 200, 10 * (1 - f) + 2, rgba(mist, 0.6 * (1 - f)));
        }
      }

      // The key, which the five come home to; its marks light as each arrives and the lion face flares.
      const kOn = rise(t, 24.5, 26) * show;
      place(key, ...keyAt, kz, 0, kOn);
      for (let i = 0; i < 5; i++) {
        const lit = rise(t, home(i), home(i) + 0.3) * show;
        if (lit <= 0) continue;
        const mk = markAt(...keyAt, kz, i), fl = gate(t, home(i), home(i) + 0.1, home(i) + 0.3, home(i) + 1);
        glow(c, ...mk, 18 + 50 * fl, lights[i], lit); disc(c, ...mk, 3.4, tint(marks[i] === black ? '#5a5c66' : marks[i], '#ffffff', 0.3));
      }
      const flare = gate(t, home(4) + 0.2, home(4) + 0.5, home(4) + 1.2, home(4) + 3);
      if (flare > 0) { glow(c, ...face, 200, gold, flare); roarRing(c, ...face, 40 + 260 * phase(t, home(4) + 0.2, home(4) + 2.6), flare * 0.8); }

      // The island's light, and motes drifting in it.
      if (light > 0.2) {
        for (let i = 0; i < 24; i++) {
          const q = frac(noise(i + 430) + t * 0.05);
          disc(c, o[0] + (noise(i + 431) - 0.5) * orx * 1.8 * (0.5 + q), lerp(o[1] + 40, floorY, q), 2.5, rgba(ember, 0.6 * min(1, light) * sin(q * PI)));
        }
      }
      // Far away, one howl answers.
      for (const [t0, a] of [[36.6, 0.3], [37.6, 0.16]]) {
        const u = phase(t, t0, t0 + 4);
        if (u > 0 && u < 1) { ring(c, X + 60, -Y * 0.35, 30 + u * X * 1.1, rgba(glint, a * (1 - u)), 3); ring(c, X + 60, -Y * 0.35, 20 + u * X * 1.0, rgba(glint, a * 0.5 * (1 - u)), 2); }
      }
      if (t < 2.5) box(c, -X, -Y, 2 * X, 2 * Y, rgba('#0c0a08', 1 - rise(t, 0, 2.5)));
    }).finished;
  }

  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight = { duration: 40000, wake: false, trail, land };
  themes.gaoranger = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
