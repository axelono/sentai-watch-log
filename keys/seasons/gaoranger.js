// Gaoranger (2001) — The Island Overhead. People's grime and malice breed the Orgs, horned demons; high above the
// clouds floats Animarium, the sky island where the priestess Tetomu keeps the Power Animals. Four warriors wait there,
// and a young vet is chosen by Gao Lion to be red; the team changes with the G-Phone. Animarium hangs over all three
// acts: it sinks as the Orgs' smog rises and lifts again once the chest vents lock in and the robot gives its first
// roar. Premise only. A sixth presence is only ever hinted: eyes in a far storm, and one far, colourless howl at the
// very end. Every shot is built in depth (camera, layers, perspective), per docs/DESIGN.md "Building for depth".
(function (root) {
  'use strict';
  const { themes, svgEl, pageLayer, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, mix, polar, line, poly, disc, fade, glow,
    theatre, pose, box, ring, label, path, cloud, bolt, streaks, puffs: dust, ribbon, ramp, light, deep } = root.SentaiKeyTurnKit.canvas;
  const { sin, cos, PI, min, max, floor, hypot, pow, abs } = Math;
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

  // ---- Depth helpers (the 2026-12-18 rework, after the Hurricaneger template). ----
  // A ring of cloud round a point, seen at an angle. The far puffs (pass -1) go before whatever sits inside the ring
  // and the near ones (pass 1) after, so the island sits in its cloud rather than on it.
  function cloudRing(c, x, y, rx, ry, t, pass, n, seed, top, bot, size = 1, a = 1, spin = 0.03) {
    if (a <= 0 || size <= 0) return;
    const list = [];
    for (let i = 0; i < n; i++) {
      const an = i / n * tau + noise(i + seed) * 0.5 + t * spin, sn = sin(an);
      if ((sn >= 0) === (pass > 0)) list.push([an, sn, i]);
    }
    list.sort((p, q) => p[1] - q[1]);
    c.save(); c.globalAlpha *= a;
    for (const [an, sn, i] of list) cloud(c, x + cos(an) * rx, y + sn * ry, size * (0.3 + 0.24 * noise(i + seed + 1)) * (0.8 + 0.35 * sn), top, bot, '#ffffff', 0.1 + 0.1 * (1 + sn));
    c.restore();
  }
  // One row of buildings for a depth layer: d near 0 is far and hazy, near 1 close, dark and big. off pans the row
  // (parallax), dim is smog, lit is the share of windows burning.
  function skyline(c, X, base, d, off, seed, dim, lit) {
    const s = lerp(0.4, 1.2, d), step = 150 * s, n = Math.ceil((2 * X + 400) / step) + 2;
    const wall = tint(tint('#a9bad0', '#39404f', d), '#5a5246', dim * 0.75), hi = light(wall, 0.22), lo = deep(wall, 0.3);
    const win = tint('#ffe6a8', '#d8b878', dim);
    for (let i = 0; i < n; i++) {
      const id = i + floor(off / step), x0 = -X - 200 + i * step - frac(off / step) * step;
      const bw = step * (0.7 + 0.25 * noise(id + seed)), bh = (120 + 330 * noise(id + seed + 1)) * s, top = base - bh;
      box(c, x0, top, bw, bh + 4, fade(c, x0, 0, x0 + bw, 0, hi, wall, lo));
      poly(c, [[x0 + bw, top], [x0 + bw + 12 * s, top + 8 * s], [x0 + bw + 12 * s, base + 4], [x0 + bw, base + 4]], deep(wall, 0.5));
      line(c, [[x0, top], [x0 + bw, top]], rgba('#ffffff', 0.3 * (1 - dim)), 2);
      const roof = noise(id + seed + 2);
      if (roof > 0.7) { box(c, x0 + bw * 0.6, top - 26 * s, 22 * s, 26 * s, fade(c, x0 + bw * 0.6, 0, x0 + bw * 0.6 + 22 * s, 0, hi, lo)); }
      else if (roof > 0.45) line(c, [[x0 + bw * 0.3, top], [x0 + bw * 0.3, top - 50 * s]], lo, 2);
      if (d < 0.25) continue;
      const cols = floor((bw - 12 * s) / (20 * s)), rows = floor((bh - 20 * s) / (26 * s));
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
        const kq = noise(id * 97 + r * 13 + q * 7 + seed);
        if (kq > lit) continue;
        box(c, x0 + 8 * s + q * 20 * s, top + 12 * s + r * 26 * s, 9 * s, 13 * s, rgba(win, 0.45 + 0.5 * kq / max(lit, 0.01)));
      }
    }
  }
  // A tower seen from the street, its sides leaning in toward a point high above (a low camera looking up). xb..xb+wb
  // is its foot at y = base; its top, at y = top, leans toward x = 0 by lean.
  function tower(c, xb, wb, base, top, lean, seed, dim, lit) {
    const k = u => [lerp(xb, xb * (1 - lean), u), lerp(xb + wb, (xb + wb) * (1 - lean), u)];
    const yAt = u => lerp(base, top, u), [a1, b1] = k(1);
    const wall = tint('#3a4152', '#433c33', dim), hi = light(wall, 0.18), lo = deep(wall, 0.45);
    poly(c, [[xb, base], [xb + wb, base], [b1, top], [a1, top]], fade(c, xb, 0, xb + wb, 0, xb < 0 ? lo : hi, wall, xb < 0 ? hi : lo));
    line(c, [[xb < 0 ? xb + wb : xb, base], [xb < 0 ? b1 : a1, top]], rgba('#ffe6c0', 0.35), 3);
    for (let r = 0; r < 26; r++) {
      const u0 = r / 26 + 0.008, u1 = u0 + 0.022, [l0, r0] = k(u0), [l1, r1] = k(u1);
      line(c, [[l0, yAt(u0) + 2], [r0, yAt(u0) + 2]], deep(wall, 0.25), 2);
      for (let q = 0; q < 6; q++) {
        const kq = noise(seed + r * 11 + q * 5);
        if (kq > lit) continue;
        const f0 = (q + 0.2) / 6, f1 = (q + 0.75) / 6;
        poly(c, [[lerp(l0, r0, f0), yAt(u0)], [lerp(l0, r0, f1), yAt(u0)], [lerp(l1, r1, f1), yAt(u1)], [lerp(l1, r1, f0), yAt(u1)]], rgba(tint('#ffd98f', '#c9a874', dim), 0.5 + 0.45 * kq / lit));
      }
    }
  }
  // Animarium from right underneath: a dome of banded rock narrowing to a point, a green lip at the rim, roots and
  // vines hanging, gold crystals, a waterfall falling past the camera. R is the rim's half width; lit wakes the gold.
  function belly(c, x, y, R, t, lit, a = 1) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a;
    const ry = R * 0.2, apex = [x + R * 0.05, y + R * 0.64];
    glow(c, x, y - ry * 0.5, R * 1.5, '#fff1c8', 0.5 + 0.4 * lit);
    c.beginPath(); c.ellipse(x, y - 6, R * 1.01, ry * 1.08, 0, 0, tau); c.fillStyle = fade(c, 0, y - ry, 0, y, '#b8ec88', '#4f8a2e'); c.fill();
    c.beginPath(); c.ellipse(x, y, R, ry, 0, 0, tau); c.fillStyle = fade(c, 0, y - ry, 0, y + ry, '#6a5038', '#4a3524'); c.fill();
    const dome = new Path2D();
    dome.moveTo(x - R, y); dome.bezierCurveTo(x - R * 0.9, y + R * 0.38, apex[0] - R * 0.22, apex[1] - 12, ...apex);
    dome.bezierCurveTo(apex[0] + R * 0.22, apex[1] - 12, x + R * 0.9, y + R * 0.38, x + R, y);
    dome.ellipse(x, y, R, ry, 0, 0, PI);
    c.fillStyle = fade(c, x - R, y, x + R, apex[1], '#9a7a56', '#5e4430', '#22170e'); c.fill(dome);
    c.save(); c.clip(dome);
    for (let j = 1; j < 9; j++) {
      const u = j / 9, cx = lerp(x, apex[0], u), cy = lerp(y, apex[1], pow(u, 0.8));
      c.beginPath(); c.ellipse(cx, cy, R * pow(1 - u, 0.85), ry * (1 - u), 0, 0, PI);
      c.lineWidth = 10 * (1 - u) + 3; c.strokeStyle = j % 2 ? 'rgba(40,26,14,0.45)' : 'rgba(190,150,100,0.3)'; c.stroke();
    }
    for (let j = 0; j < 14; j++) {
      const a0 = noise(j + 520) * PI, u = 0.15 + 0.7 * noise(j + 521), cx = lerp(x, apex[0], u), cy = lerp(y, apex[1], u);
      const p = [cx + cos(a0) * R * (1 - u), cy + sin(a0) * ry * (1 - u)];
      line(c, [p, [p[0] + 30 * (noise(j + 522) - 0.5), p[1] + 40], [p[0] + 50 * (noise(j + 523) - 0.5), p[1] + 70]], 'rgba(20,12,6,0.55)', 2.5);
    }
    glow(c, x - R * 0.35, y + R * 0.12, R * 0.5, '#ffd9a0', 0.18 + 0.2 * lit);
    c.restore();
    c.lineWidth = 3; c.strokeStyle = rgba('#ffe9c0', 0.5 + 0.3 * lit); c.stroke(dome);
    for (let j = 0; j < 18; j++) {
      const u = (j + 0.5) / 18, side = u < 0.5 ? -1 : 1, v = abs(u - 0.5) * 2;
      const px = lerp(apex[0], x + side * R, pow(v, 0.9)), py = lerp(apex[1], y, pow(v, 1.6)) - 6, len = (30 + 70 * noise(j + 525)) * (1 - v * 0.6), w = 14 + 16 * noise(j + 526);
      poly(c, [[px - w, py], [px + w, py], [px + w * 0.15, py + len]], fade(c, px - w, 0, px + w, 0, '#8a6a4a', '#5a4030', '#2a1c10'));
    }
    // Gold crystals in the rock.
    for (let j = 0; j < 11; j++) {
      const a0 = 0.15 * PI + noise(j + 530) * 0.7 * PI, u = 0.1 + 0.6 * noise(j + 531), cx = lerp(x, apex[0], u), cy = lerp(y, apex[1], u);
      const [px, py] = [cx + cos(a0) * R * (1 - u), cy + sin(a0) * ry * (1 - u) + 10], s = (12 + 12 * noise(j + 532)) * (1 - u * 0.5);
      glow(c, px, py, s * 4, gold, (0.35 + 0.25 * sin(t * 2 + j)) * (0.6 + lit));
      poly(c, [[px, py - s * 1.6], [px + s * 0.6, py], [px, py + s * 0.5], [px - s * 0.6, py]], fade(c, px, py - s, px, py + s, '#fff6c8', gold, '#b07a18'), '#fff8e0', 1.2);
    }
    // Roots and vines from the rim and the dome, the near ones longer and thicker.
    for (let j = 0; j < 22; j++) {
      const a0 = 0.05 * PI + noise(j + 540) * 0.9 * PI, u = j < 12 ? 0 : 0.2 + 0.5 * noise(j + 541);
      const cx = lerp(x, apex[0], u), cy = lerp(y, apex[1], u), p = [cx + cos(a0) * R * (1 - u), cy + sin(a0) * ry * (1 - u)];
      const len = R * (0.18 + 0.4 * noise(j + 542)) * (0.6 + 0.5 * sin(a0)), sw = len * 0.08 * sin(t * 0.8 + j), w = 2 + 5 * sin(a0) * (1 - u);
      const end = [p[0] + sw * 2, p[1] + len], mid = [p[0] + sw, p[1] + len * 0.55];
      c.beginPath(); c.moveTo(...p); c.quadraticCurveTo(...mid, ...end); c.lineWidth = w; c.strokeStyle = j % 3 ? '#3e2b1a' : '#4d6b2a'; c.stroke();
      if (j % 2) for (let q = 0; q < 3; q++) disc(c, end[0] + (q - 1) * w * 1.6, end[1] - q * w * 2, w * 1.6, fade(c, 0, end[1] - 10, 0, end[1] + 10, '#8fcf5a', '#3f7a2a'));
    }
    // The waterfall off the near rim, widening as it falls past the camera.
    const wx = x + R * 0.62, wy = y + ry * 0.7;
    poly(c, [[wx - 10, wy], [wx + 10, wy], [wx + 160, wy + R * 1.4], [wx - 80, wy + R * 1.4]], fade(c, 0, wy, 0, wy + R * 1.4, 'rgba(225,245,255,0.85)', 'rgba(225,245,255,0.25)', 'rgba(225,245,255,0)'));
    for (let j = 0; j < 16; j++) {
      const q = frac(t * 0.7 + noise(j + 550)), f = noise(j + 551), y0 = wy + q * R * 1.3, xx = lerp(wx - 10 - 70 * q, wx + 10 + 150 * q, f);
      line(c, [[xx, y0], [xx + 10 * q, y0 + 40 + 80 * q]], rgba('#ffffff', 0.6 * (1 - q)), 1.5 + 3 * q);
    }
    c.restore();
  }
  // Grime the Org gathers: a can, a sheet of paper or a bag.
  function litter(c, x, y, s, a, kind, col) {
    pose(c, x, y, s, a);
    if (kind === 0) {
      box(c, -5, -9, 10, 18, fade(c, -5, 0, 5, 0, light(col, 0.5), col, deep(col, 0.5)));
      box(c, -5, -10, 10, 3, '#dfe3e8'); box(c, -5, 7, 10, 3, '#8f969e');
    } else if (kind === 1) {
      poly(c, [[-10, -7], [9, -9], [11, 6], [-8, 8]], fade(c, 0, -9, 0, 8, '#f6f1e6', '#c9bfaa'), '#a0977f', 1);
      line(c, [[-6, -3], [6, -4]], '#9a9282', 1); line(c, [[-6, 1], [5, 0]], '#9a9282', 1);
    } else path(c, 'M-10 -6 Q-13 8 0 11 Q13 8 10 -6 L6 -11 L4 -6 L-4 -6 L-6 -11Z', rgba('#e4e9ee', 0.85), rgba('#ffffff', 0.9), 1);
    c.restore();
  }
  const litterCols = ['#c8352b', '#2e7bd6', '#e6b23a', '#3c9a4a'];
  // A songbird close to the camera, shaded, one wing bound in a bandage while wrap runs 0 to 1.
  function songbird(c, x, y, s, t, flap, wrap, dir = 1) {
    pose(c, x, y, s); c.scale(dir, 1);
    const f = flap > 0 ? sin(t * 22) : -0.2;
    c.beginPath(); c.moveTo(-30, 2); c.lineTo(-52, -4); c.lineTo(-50, 10); c.closePath(); c.fillStyle = '#7a4a1c'; c.fill();
    c.beginPath(); c.ellipse(0, 0, 30, 19, -0.1, 0, tau); c.fillStyle = fade(c, 0, -19, 0, 19, '#e9b06a', '#c8843a', '#8a5222'); c.fill();
    c.beginPath(); c.ellipse(6, 8, 18, 10, 0, 0, tau); c.fillStyle = fade(c, 0, 0, 0, 18, '#fbe8c8', '#e8c494'); c.fill();
    disc(c, 26, -14, 15, fade(c, 20, -28, 30, 0, '#f0bc78', '#c8843a', '#8a5222'));
    poly(c, [[38, -17], [52, -13], [38, -9]], fade(c, 38, -17, 52, -13, '#ffd56a', '#d89a20'));
    disc(c, 31, -17, 3.4, '#14100c'); disc(c, 32, -18, 1.1, '#ffffff');
    // Far wing, then the near one: flapping, or bound.
    const wing = (sx, col, lift) => { c.beginPath(); c.moveTo(-6, -4); c.quadraticCurveTo(-20 * sx, -30 - 30 * lift, -40, -18 - 34 * lift); c.quadraticCurveTo(-26, 0, -6, 6); c.fillStyle = fade(c, -40, -40, 0, 10, light(col, 0.25), col, deep(col, 0.3)); c.fill(); for (let q = 0; q < 4; q++) line(c, [[-12 - q * 7, -2 - q * 3 - lift * q * 6], [-24 - q * 6, -14 - q * 2 - lift * (16 + q * 6)]], deep(col, 0.3), 1.5); };
    if (flap > 0) wing(0.6, '#9a5a22', -f);
    wing(1, '#c98a44', flap > 0 ? f : -0.1);
    if (wrap > 0) for (let q = 0; q < 4; q++) {
      const u = clamp(wrap * 4 - q, 0, 1);
      if (u <= 0) continue;
      c.beginPath(); c.ellipse(-18 + q * 6, -6 + q * 2, 15, 7, 0.5, PI * (1 - u), PI + u * PI); c.lineWidth = 6; c.strokeStyle = '#f8f8f4'; c.stroke();
      c.beginPath(); c.ellipse(-18 + q * 6, -6 + q * 2, 15, 7, 0.5, PI * (1 - u), PI + u * PI); c.lineWidth = 1.5; c.strokeStyle = '#c9c9c0'; c.stroke();
    }
    c.restore();
  }
  // A hand close to the camera, cupped (from below) with four fingers; side -1 is the left hand.
  function hand(c, x, y, s, side, a = 0, glove = 0) {
    pose(c, x, y, s, a); c.scale(side, 1);
    const skin = glove > 0.5 ? '#f2f2f0' : '#e2b593', sd = deep(skin, glove > 0.5 ? 0.25 : 0.35), hi = light(skin, 0.3);
    poly(c, [[-40, 200], [40, 200], [46, 40], [-34, 30]], fade(c, -40, 0, 46, 0, sd, skin, hi));
    if (!glove) { poly(c, [[-46, 200], [48, 200], [50, 120], [-44, 116]], fade(c, -46, 0, 50, 0, '#3a4a6a', '#5a6f96', '#2a3550')); line(c, [[-44, 116], [50, 120]], '#8aa0c8', 3); }
    c.beginPath(); c.ellipse(0, 18, 50, 34, 0, 0, tau); c.fillStyle = fade(c, -50, 0, 50, 0, sd, skin, hi); c.fill();
    for (let q = 0; q < 4; q++) {
      const fx = -34 + q * 22, len = [34, 42, 40, 30][q];
      c.beginPath(); c.ellipse(fx + 6, -4 - len * 0.45, 11, len * 0.55, 0.25, 0, tau); c.fillStyle = fade(c, fx - 8, 0, fx + 18, 0, sd, skin, hi); c.fill();
      line(c, [[fx + 2, -8 - len * 0.2], [fx + 10, -6 - len * 0.2]], rgba(deep(skin, 0.5), 0.6), 1.5);
    }
    c.beginPath(); c.ellipse(48, 10, 13, 30, -0.6, 0, tau); c.fillStyle = fade(c, 30, 0, 64, 0, skin, hi); c.fill();
    c.restore();
  }
  // The G-Phone, a flip phone in silver, red and gold, held up close; open runs 0 (shut) to 1 (lid up), scr lights it.
  function gphone(c, x, y, s, open, scr, t) {
    pose(c, x, y, s);
    const body = 'M-44 0 L44 0 Q52 0 52 10 L50 118 Q50 128 40 128 L-40 128 Q-50 128 -50 118 L-52 10 Q-52 0 -44 0Z';
    path(c, body, fade(c, -52, 0, 52, 0, '#8e959e', '#e9edf1', '#7e858e'), '#4a4f56', 2.5);
    box(c, -46, 4, 92, 8, fade(c, 0, 4, 0, 12, '#ff5a4a', '#b01c18'));
    for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) {
      const bx = -30 + q * 22, by = 22 + r * 18;
      path(c, `M${bx - 8} ${by} h16 q3 0 3 3 v7 q0 3 -3 3 h-16 q-3 0 -3 -3 v-7 q0 -3 3 -3z`, fade(c, 0, by, 0, by + 13, '#ffffff', '#c9ced6'), '#8a9098', 1);
    }
    disc(c, 0, 106, 12, fade(c, -10, 94, 10, 118, '#fff0b0', gold, '#a87a1a'));
    for (let j = 0; j < 10; j++) { const an = j / 10 * tau; line(c, [polar(0, 106, an, 9), polar(0, 106, an, 15)], gold, 3); }
    // The lid swings up on its hinge.
    if (open > 0.02) {
      const h = 130 * open;
      path(c, `M-48 0 L48 0 L46 ${-h} Q44 ${-h - 10 * open} 34 ${-h - 10 * open} L-34 ${-h - 10 * open} Q-44 ${-h - 10 * open} -46 ${-h}Z`, fade(c, -48, 0, 48, 0, '#7e858e', '#dfe4ea', '#6e757e'), '#4a4f56', 2.5);
      const sy0 = -h * 0.88, sy1 = -h * 0.14;
      box(c, -34, sy0, 68, sy1 - sy0, fade(c, 0, sy0, 0, sy1, tint('#2a1a10', '#ffcf60', scr), tint('#120a08', '#e5322b', scr)));
      if (scr > 0) {
        c.save(); c.globalAlpha *= scr;
        glow(c, 0, (sy0 + sy1) / 2, 120, ember, 0.9);
        const cy = (sy0 + sy1) / 2, rr = (sy1 - sy0) * 0.28;
        for (let j = 0; j < 12; j++) { const an = j / 12 * tau + t; poly(c, [polar(0, cy, an - 0.2, rr * 0.7), polar(0, cy, an, rr * 1.25), polar(0, cy, an + 0.2, rr * 0.7)], '#ffffff'); }
        disc(c, 0, cy, rr * 0.7, red);
        c.restore();
      }
      line(c, [[-30, -h * 0.94], [20, -h * 0.94]], rgba('#ffffff', 0.6), 2);
    }
    c.restore();
  }

  // ---- Act 1: The Call, from the street. A low camera looks up through smog at Animarium's underside. Grime
  // knots into an Org between the towers and its horns throw shadows over the key; a vet bandages a hurt bird close
  // up and the camera tilts after it to the island; Gao Lion leaps off the edge, falls toward the camera and roars the
  // smog back, snapping the horns off the key's rim; the G-Phone opens and five lights circle the key into its marks.
  // Far away a sixth pair of eyes shows in a storm, only when the lightning strikes. ----
  async function charge({ rotor }) {
    const { X, Y, k, place, vector, shoot } = theatre(), rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('gaoranger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, fs = wide ? 1 : 1.1;
    const kz = wide ? 0.5 : 0.56, keyHome = wide ? [-X * 0.4, -Y * 0.08] : [0, -Y * 0.12];
    const street = Y + 10, R = min(X * 0.92, 820), rim0 = -Y - R * 0.04;
    const orgS = wide ? 1.15 : 1.05, orgAt = wide ? [X * 0.24, -Y * 0.02] : [X * 0.3, Y * 0.06];
    const land = wide ? [-X * 0.02, street - 40] : [-X * 0.18, street - 90], ls = wide ? 1.3 : 1.15;
    const vetAt = [land[0] - 210 * fs, street - 30], phoneAt = wide ? [X * 0.7, Y * 0.5] : [X * 0.52, Y * 0.58];
    const eyesAt = wide ? [X * 0.82, Y * 0.12] : [-X * 0.72, -Y * 0.02];
    const flashes = [6.3, 9.7, 12.9, 38.2];
    const order = [0, 1, 3, 4, 2], launch = j => 28.6 + j * 0.8, home = j => launch(j) + 2.6;
    const junk = Array.from({ length: 150 }, (_, i) => ({ x: lerp(-X, X, noise(i + 600)), t0: 1 + 6 * noise(i + 601), th: noise(i + 602) * tau, r: 120 + 260 * noise(i + 603), kind: i % 3, col: litterCols[i % 4], s: 0.8 + 0.9 * noise(i + 604) }));
    const camY = t => Y * (0.34 * rise(t, 14.4, 17.8) - 0.2 * rise(t, 21.2, 23.6));
    const rimAt = t => [R * 0.04, rim0 + camY(t)];
    const lionFall = t => {
      const u = phase(t, 18.8, 21.4), [rx, ry] = rimAt(18.8);
      const p0 = [rx - R * 0.3, ry + R * 0.17], p1 = [land[0], land[1] + camY(t) - camY(21.4)];
      return [curve(p0, [lerp(p0[0], p1[0], 0.2), p1[1] - Y * 0.5], p1, pow(u, 1.5)), u];
    };
    await shoot(48000, (b, c, t) => {
      const enter = rise(t, 0, 2.6), kzNow = lerp(rect.width / 240 / k, kz, enter);
      const cy = camY(t), kp = mix(start, [keyHome[0], keyHome[1] + cy * 0.18], enter);
      const bow = [kp[0], kp[1] + 24 * kzNow];
      const roarU = phase(t, 22.4, 25.6), swell = rise(t, 34, 40), raysA = rise(t, 33.6, 37.5) * (1 - rise(t, 44, 46.5));
      const smogLevel = 0.28 + 0.32 * rise(t, 2, 12) - 0.25 * rise(t, 22.6, 25) + 0.3 * swell;
      const flash = max(...flashes.map(f => gate(t, f, f + 0.05, f + 0.12, f + 0.6)));
      const shake = (gate(t, 21.3, 21.4, 21.6, 22.4) * 9 + gate(t, 22.4, 22.6, 23.4, 24.4) * 5);
      for (const ctx of [b, c]) ctx.translate(sin(t * 53) * shake, cos(t * 47) * shake);
      const dusk = 0.35 * rise(t, 3, 12) * (1 - rise(t, 23, 27)) + 0.3 * swell * (1 - rise(t, 44, 47));

      // The sky: hazy brown low down, gold-blue under the island; the storm far off.
      box(b, -X * 1.2, -Y * 1.2, 2.4 * X, 2.4 * Y, fade(b, 0, -Y + cy, 0, Y + cy, tint('#7fb6ea', '#8a8a92', dusk), tint('#d8e8f0', '#b49a7c', dusk), tint('#e6d2b0', '#7a6656', dusk)));
      for (let i = 0; i < 7; i++) cloud(b, lerp(-X * 1.2, X * 1.2, (i + 0.5) / 7) + frac(t * 0.01 + noise(i + 610)) * 90, -Y * 0.25 + cy * 0.5 + 60 * noise(i + 611), 0.9 + 0.6 * noise(i + 612), tint('#ffffff', '#c8b8a0', dusk), tint('#b8cce0', '#8a7a6a', dusk));
      const stormX = eyesAt[0], stormY = eyesAt[1] + cy * 0.7;
      for (let i = 0; i < 4; i++) cloud(b, stormX + (i - 1.5) * 150, stormY + 40 * (i % 2) - 20, 0.7 + 0.2 * i % 2, tint('#3e3a4c', '#b8b0e0', flash), tint('#1c1a26', '#5a5070', flash), '#ffffff', 0.1 + 0.4 * flash);
      flashes.forEach((f, j) => { const a = gate(t, f, f + 0.04, f + 0.1, f + 0.35); if (a > 0) bolt(b, stormX + (noise(j + 620) - 0.5) * 200, stormY - 60, stormX + (noise(j + 621) - 0.5) * 260, stormY + 260, j * 17, a); });
      if (flash > 0.15 && t < 20) for (const d of sides) {
        const ex = stormX + d * 16, ey = stormY + 20;
        glow(b, ex, ey, 30, '#ffffff', flash); poly(b, [[ex - 10 * d, ey - 3], [ex + 9 * d, ey - 5], [ex + 6 * d, ey + 3]], rgba('#ffffff', flash));
      }

      // Far and middle rows of the town, panning slowly at different speeds.
      skyline(b, X, street - 120 + cy * 0.75, 0.15, t * 6, 700, dusk, 0.2);
      skyline(b, X, street - 40 + cy * 0.88, 0.5, t * 14, 720, dusk, 0.3);

      // The underside of Animarium, its far cloud, then the Org, then its near cloud.
      const [rx, ry] = rimAt(t), sink = 0.12 * swell * (1 - rise(t, 40, 44));
      cloudRing(b, rx, ry + R * 0.2, R * 1.15, R * 0.12, t, -1, 16, 630, '#fff8ec', tint('#c9d6e4', '#a89888', dusk), 1.6);
      belly(b, rx, ry + sink * Y, R, t, raysA + 0.3 * rise(t, 17, 18.4));
      if (raysA > 0) {
        for (let j = 0; j < 7; j++) {
          const px = rx + (j - 3) * R * 0.22, py = ry + R * 0.3 + 60 * sin(j * 2.1), w = 50 + 40 * noise(j + 640);
          poly(b, [[px - w * 0.3, py], [px + w * 0.3, py], [px + w * 2.4 + (j - 3) * 60, Y], [px - w * 2.4 + (j - 3) * 60, Y]], fade(b, 0, py, 0, Y, rgba('#fff0c0', 0.32 * raysA * (0.6 + 0.4 * sin(t * 1.3 + j))), rgba('#fff0c0', 0)));
        }
      }
      // The Org rises out of the grime between the towers.
      const orgOn = rise(t, 2, 6.5), orgY = lerp(street + 260, orgAt[1], rise(t, 2, 9)) + cy * 0.9, oS = orgS * (1 + 0.25 * swell) * (1 - 0.08 * gate(t, 22.4, 23, 25, 28));
      const orgEyes = rise(t, 7.6, 8.4) * (1 - 0.7 * gate(t, 22.6, 23, 26, 29)) + 0.5 * swell, blow = 0.3 * gate(t, 22.6, 23.4, 25, 28) + 0.6 * rise(t, 43.5, 46);
      org(b, orgAt[0], orgY, oS, t, orgOn, orgEyes, blow);
      for (const j of junk) {
        const u = phase(t, j.t0, j.t0 + 5), go = 1 - rise(t, 43, 45);
        if (u <= 0 || go <= 0) continue;
        const th = j.th + u * 7 + t * 0.6, r = lerp(j.r, j.r * 0.45, ease(u)), base = [orgAt[0], orgY + 90 * oS];
        const p = [lerp(j.x, base[0] + cos(th) * r, ease(min(1, u * 1.3))), lerp(street + 40 + cy, base[1] + sin(th) * r * 0.45, ease(u))];
        litter(b, ...p, j.s * fs * 1.3, t * 3 + j.th * 5, j.kind, j.col);
      }
      smog(b, X, Y, t, smogLevel, roarU > 0 && roarU < 1 ? [...headOf('lion', ...land, ls, 1), roarU * hypot(X, Y) * 1.3] : null);

      // The near towers frame the shot, leaning in overhead.
      tower(b, -X - 60, X * 0.3, Y + 40, -Y - 40 + cy * 0.4, 0.14, 650, dusk, 0.34);
      tower(b, X * 0.78, X * 0.4, Y + 40, -Y - 40 + cy * 0.4, 0.14, 660, dusk, 0.3);
      cloudRing(c, rx, ry + R * 0.2, R * 1.15, R * 0.12, t, 1, 16, 630, '#fff8ec', tint('#c9d6e4', '#a89888', dusk), 1.6);

      // The Org's horns cast long shadows over the key.
      const shadowA = 0.32 * orgOn * rise(t, 6, 9) * (1 - rise(t, 22.6, 23.6)) + 0.25 * swell * (1 - rise(t, 43, 45));
      if (shadowA > 0) for (const d of sides) {
        const hx = orgAt[0] + d * 50 * oS, hy = orgY - 170 * oS, dx = kp[0] - hx, dy = kp[1] - hy, l = hypot(dx, dy) || 1;
        const far = [hx + dx / l * (l + 500), hy + dy / l * (l + 500)], nx = -dy / l, ny = dx / l, w = 34 + 8 * d;
        poly(c, [[hx, hy], [far[0] + nx * w * 3, far[1] + ny * w * 3], [far[0] - nx * w, far[1] - ny * w]], fade(c, hx, hy, far[0], far[1], rgba('#1a1020', 0), rgba('#1a1020', shadowA), rgba('#1a1020', 0)));
      }

      // The vet, and the bird close up.
      const handsIn = rise(t, 9.6, 10.8) * (1 - rise(t, 14.6, 16.4)), hy = Y + 60 - 320 * handsIn * fs + cy * 1.2;
      if (handsIn > 0) {
        const hx = wide ? -X * 0.55 : -X * 0.38;
        hand(c, hx - 70 * fs, hy + 40, 1.6 * fs, -1, 0.2);
        if (t < 14.2) songbird(c, hx, hy - 30 * fs, 2.6 * fs, t, gate(t, 13.6, 13.8, 14.2, 14.4), rise(t, 10.8, 13.4));
        hand(c, hx + 80 * fs, hy + 30, 1.6 * fs, 1, -0.3);
      }
      const fly = phase(t, 14.2, 18.2);
      if (fly > 0 && fly < 1) {
        const from = [(wide ? -X * 0.55 : -X * 0.38), Y + 60 - 320 * fs + cy * 1.2 - 30 * fs], to = [rx + R * 0.18, ry + R * 0.18];
        const p = curve(from, [from[0] + 200, (from[1] + to[1]) / 2], to, ease(fly));
        for (let q = 1; q < 14; q++) { const pq = curve(from, [from[0] + 200, (from[1] + to[1]) / 2], to, ease(max(0, fly - q * 0.012))); disc(c, ...pq, 4 * (1 - q / 14) * (1.4 - fly), rgba(gold, 0.6 * (1 - q / 14))); }
        songbird(c, ...p, lerp(2.6, 0.25, ease(fly)) * fs, t, 1, 1);
        if (fly > 0.92) glow(c, ...to, 60, ember, (fly - 0.92) * 12);
      }
      const vetOn = rise(t, 19.6, 20.6) * (1 - rise(t, 44, 46));
      if (vetOn > 0) { c.save(); c.globalAlpha *= vetOn; person(c, vetAt[0], vetAt[1] + cy - camY(23.6), 2 * fs, red, 1, gate(t, 21.2, 21.5, 22.2, 22.8) * 0.5, 0, 0.3 * gate(t, 28, 29, 34, 35), red); c.restore(); }

      // Gao Lion: a glint at the rim, the leap, the fall toward the camera through the cloud, the landing, the roar.
      const appear = gate(t, 17.6, 18.2, 18.8, 19);
      if (appear > 0) { const [px, py] = rimAt(t); beast(c, 'lion', px - R * 0.3, py + R * 0.17, 0.12, 1, t, appear, 0.5, false); glow(c, px - R * 0.3, py + R * 0.17, 80, ember, appear); }
      if (t >= 18.8) {
        const [p, u] = lionFall(t);
        const done = u >= 1, sNow = done ? ls : lerp(0.12, ls, pow(u, 2)), ang = done ? 0 : lerp(0.9, 0.15, u);
        if (!done) {
          for (let q = 0; q < 26; q++) { const a = noise(q + 660) * tau, rr = 120 + 400 * noise(q + 661), z = frac(noise(q + 662) + t * 2.2); line(c, [polar(...p, a, rr * z), polar(...p, a, rr * z + 60 * z)], rgba('#ffffff', 0.45 * z), 2); }
          glow(c, ...p, 160 * sNow, ember, 0.5);
        }
        const roarA = gate(t, 22.4, 22.6, 24.6, 25.4);
        beast(c, 'lion', ...p, sNow * fs, 1, t, 1, ang, done && t < 22.2, done ? roarA : 0.6, 0.35 * roarA + (done ? 0 : 0.3));
        dust(c, land[0], land[1] + 20 + cy - camY(21.4), 260 * fs, phase(t, 21.4, 23.2), 670, '#b8a890');
        if (!done && u > 0.3 && u < 0.85) cloud(c, p[0] - 160 + 400 * (u - 0.3), p[1] + 80, 0.8 * u, '#ffffffcc', '#d8e2ec99');
      }
      // The roar: a lit band that runs out over the town and peels the smog back.
      if (roarU > 0 && roarU < 1) {
        const h = headOf('lion', ...land, ls * fs, 1), r = roarU * hypot(X, Y) * 1.4, a = 1 - roarU;
        for (const [w, col, al] of [[90, ember, 0.18], [34, gold, 0.45], [6, '#ffffff', 0.9]]) { c.beginPath(); c.ellipse(...h, r, r * 0.55, 0, 0, tau); c.lineWidth = w; c.strokeStyle = rgba(col, al * a); c.stroke(); }
        roarRing(c, ...h, r * 0.7, a * 0.6);
        glow(c, ...h, 240, ember, a);
      }

      // The key's rim: Org horns push through it, then the roar snaps them off.
      const grow = rise(t, 5, 12), snap = phase(t, 22.9, 25);
      for (let i = 0; i < 6; i++) {
        const a = -PI / 2 + (i - 2.5) * 0.42, base = polar(...bow, a, 100 * kzNow), len = 70 * kzNow * grow * (0.8 + 0.4 * noise(i + 680));
        if (snap <= 0) { if (grow > 0) horn(c, ...base, len, a + 0.03 * sin(t * 3 + i), 22 * kzNow, i % 2 ? 0.4 : -0.4); continue; }
        if (snap >= 1) continue;
        const v = 500 + 300 * noise(i + 681), q = snap * 2;
        c.save(); c.globalAlpha *= 1 - snap;
        horn(c, base[0] + cos(a) * v * q * 0.5, base[1] + sin(a) * v * q * 0.5 + 700 * q * q * 0.25, len, a + q * 6 * (i % 2 ? 1 : -1), 22 * kzNow);
        c.restore();
      }
      if (snap > 0 && snap < 0.4) ring(c, ...bow, 100 * kzNow + 300 * snap, rgba('#ffffff', 1 - snap / 0.4), 4);
      const wake = gate(t, 22.6, 23, 26, 30);
      if (wake > 0) glow(c, ...bow, 140 * kzNow * 2, gold, 0.6 * wake);

      // The G-Phone close up: open, GAO ACCESS!, and five lights circle the key, behind it and in front, into the marks.
      const phoneIn = rise(t, 25.4, 26.6) * (1 - rise(t, 33.6, 35)), opened = rise(t, 26.6, 27.4), scr = rise(t, 27.2, 27.8);
      const ph = [phoneAt[0], phoneAt[1] + (1 - phoneIn) * Y * 0.9];
      if (phoneIn > 0) {
        hand(c, ph[0] + 10, ph[1] + 120 * fs, 1.5 * fs, 1, -0.15);
        gphone(c, ...ph, 1.1 * fs, opened, scr, t);
        if (scr > 0) glow(c, ph[0], ph[1] - 70 * fs, 200 * fs, ember, scr * 0.6);
      }
      const callout = gate(t, 27.4, 27.8, 30, 30.8);
      if (callout > 0) { c.save(); c.globalAlpha *= callout; label(c, wide ? ph[0] : -X * 0.22, wide ? ph[1] - 240 * fs : Y * 0.34, 'GAO ACCESS!', wide ? 50 : 54, '#ffffff'); c.restore(); }
      const orbitR = [260 * fs * kzNow / 0.5, 70 * fs];
      for (let j = 0; j < 5; j++) {
        const i = order[j], col = lights[i], L = launch(j);
        const pos = tt => {
          const u0 = phase(tt, L, L + 0.6), u1 = phase(tt, L + 0.6, L + 2.1), u2 = phase(tt, L + 2.1, home(j));
          const th = -PI * 0.9 + u1 * tau * 1.25 + j, op = [bow[0] + cos(th) * orbitR[0], bow[1] + 60 * kzNow + sin(th) * orbitR[1]];
          if (u1 <= 0) return [mix([ph[0], ph[1] - 70 * fs], op, ease(u0)), 1];
          if (u2 <= 0) return [op, sin(th)];
          const mk = markAt(...kp, kzNow, i);
          return [mix(op, mk, ease(u2)), 1 - u2 * 2];
        };
        if (t < L || t > home(j) + 0.1) continue;
        const [p, depth] = pos(t), ctx = depth < 0 ? b : c;
        for (let q = 1; q < 10; q++) { const [pq] = pos(t - q * 0.035); disc(ctx, ...pq, 9 * (1 - q / 10), rgba(col === black ? blackTrim : col, 0.5 * (1 - q / 10))); }
        glow(ctx, ...p, 60, col === black ? blackTrim : col, 1); disc(ctx, ...p, 8, '#ffffff');
      }
      for (let i = 0; i < 5; i++) {
        const j = order.indexOf(i), lit = rise(t, home(j), home(j) + 0.3) * (1 - rise(t, 46.6, 47.6));
        if (lit <= 0) continue;
        const mk = markAt(...kp, kzNow, i), fl = gate(t, home(j), home(j) + 0.1, home(j) + 0.3, home(j) + 1.2);
        glow(c, ...mk, 22 * kzNow / 0.5 + 70 * fl, lights[i], lit);
      }
      const flare = gate(t, home(4) + 0.2, home(4) + 0.5, home(4) + 1.4, home(4) + 3.5);
      if (flare > 0) { glow(c, ...bow, 300, gold, flare); roarRing(c, ...bow, 40 + 420 * phase(t, home(4) + 0.2, home(4) + 3), flare * 0.8); }

      // Near smog drifting past the lens, and the wipe: cloud closing in to white.
      smog(c, X, Y, t + 40, smogLevel * 0.45, roarU > 0 && roarU < 1 ? [...headOf('lion', ...land, ls, 1), roarU * hypot(X, Y) * 1.3] : null);
      place(key, ...kp, kzNow, 0, 1 - rise(t, 46.6, 47.8));
      const wipe = rise(t, 43.6, 47);
      if (wipe > 0) {
        for (let i = 0; i < 14; i++) {
          const d = i % 2 ? 1 : -1, x = d * lerp(X + 500, X * 0.1 * noise(i + 690), ease(min(1, wipe * (0.8 + 0.4 * noise(i + 691))))), y = lerp(-Y, Y, (i + 0.5) / 14);
          cloud(c, x, y, 1.6 + 0.6 * noise(i + 692), '#ffffff', '#dde8f2');
        }
        box(c, -X * 1.2, -Y * 1.2, 2.4 * X, 2.4 * Y, rgba('#eef6ff', rise(t, 45.6, 47.6)));
      }
    }).finished;
    if (rotor.isConnected && !reduced()) {
      const veil = pageLayer();
      svgEl('rect', { width: '100%', height: '100%', fill: '#eef6ff' }, veil);
      veil.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 900 }).finished.then(() => veil.remove(), () => veil.remove());
    }
  }

  // The two vents, cut out of the robot's own drawing.
  function ventPair({ vector }) {
    return sides.map(s => {
      const g = vector(root.SentaiRobot.render([22], { cradle: false }), -19, -16, 38, 32);
      const svg = g.firstElementChild;
      svg.setAttribute('viewBox', (s < 0 ? 156 : 206) + ' 148 38 32');
      svg.setAttribute('overflow', 'hidden');
      return g;
    });
  }
  // ---- Act 2: The Herd. The five race the vents off the island, every shot built in depth: a low run through the
  // grass with the near animals huge, the view from the eagle's back, a gorge crossed on jewel stones that crumble,
  // the shark's fin cutting a sea of cloud, a straight-down dive to the town, horn spikes in a street canyon, the
  // Org's face in the smog roared apart in five colours, and a wall of horns broken by the bison. Written on a 46 s
  // score. ----
  // Where a vent sits on an animal's back, and how big, for an animal drawn at (x, y) at scale sc.
  const backOf = (kd, x, y, sc) => kd === 'eagle' ? [x, y + 34 * sc] : kd === 'shark' ? [x - 10 * sc, y - 50 * sc] : [x, y - 42 * sc];
  // Hand the vent along a list of [time, animal]: it rides one back, then arcs to the next.
  function handOff(list, s, where) {
    let i = 0;
    while (i + 1 < list.length && s >= list[i + 1][0]) i++;
    const now = where(list[i][1]);
    if (i === 0) return [now, 0];
    const u = phase(s, list[i][0], list[i][0] + 0.8);
    if (u >= 1) return [now, 0];
    const was = where(list[i - 1][1]), e = ease(u);
    return [[lerp(was[0], now[0], e), lerp(was[1], now[1], e) - 160 * sin(PI * u) * lerp(was[2], now[2], e), lerp(was[2], now[2], e) * (1 + 0.3 * sin(PI * u))], sin(u * PI) * 1.4];
  }
  // Keyframes [time, x as a share of X, depth]; a jump between two keys 0.01 s apart happens off screen.
  function track(keys, s) {
    let i = 0;
    while (i + 1 < keys.length && s >= keys[i + 1][0]) i++;
    if (i + 1 >= keys.length) return [keys[i][1], keys[i][2]];
    const [t0, x0, z0] = keys[i], [t1, x1, z1] = keys[i + 1], u = clamp((s - t0) / (t1 - t0), 0, 1);
    return [lerp(x0, x1, u), lerp(z0, z1, u)];
  }
  // A floating stone with a jewel in its top, seen a little from above, at scale sc.
  function stone(c, x, y, sc, i, on, bright, a = 0) {
    if (sc <= 0) return;
    pose(c, x, y, sc, a);
    poly(c, [[-70, 0], [-48, 44], [-14, 96], [8, 130], [30, 84], [62, 40], [72, 0]], fade(c, 0, 0, 0, 130, rock, rockDark, '#2b2016'), '#2b2016', 3);
    line(c, [[-40, 30], [-10, 70], [10, 110]], '#3d2e1f', 3);
    c.beginPath(); c.ellipse(0, 0, 72, 22, 0, 0, tau); c.fillStyle = fade(c, 0, -22, 0, 22, '#8fd468', grass, grassDark); c.fill();
    c.lineWidth = 2.5; c.strokeStyle = '#2f6e28'; c.stroke();
    c.beginPath(); c.ellipse(0, -2, 60, 14, 0, PI * 1.05, PI * 1.6); c.strokeStyle = '#c7f0a8'; c.lineWidth = 2; c.stroke();
    jewel(c, 0, -10, 20, marks[i % 5], lights[i % 5], on, bright);
    c.restore();
  }
  // The shark's fin: a swept blade in three blues with a light edge.
  function fin(c, x, y, sc, lean) {
    pose(c, x, y, sc, lean);
    c.beginPath(); c.moveTo(-60, 0); c.quadraticCurveTo(-30, -60, 10, -120); c.quadraticCurveTo(18, -70, 56, 0); c.closePath();
    c.fillStyle = fade(c, -60, -120, 56, 0, '#8cc4ff', blue, '#123d82'); c.fill(); c.lineWidth = 3; c.strokeStyle = '#d4e9ff'; c.stroke();
    c.beginPath(); c.moveTo(-50, -6); c.quadraticCurveTo(-24, -58, 8, -112); c.strokeStyle = '#ffffff99'; c.lineWidth = 3; c.stroke();
    c.restore();
  }
  // One eagle wing seen from its back, side -1 or 1, out to (len), flapping by f.
  function wingBack(c, x, y, sc, side, f) {
    pose(c, x, y, sc, side * (-0.12 + f)); c.scale(side, 1);
    for (let j = 7; j >= 0; j--) {
      const u = j / 7, fx = 40 + 520 * u, fy = 40 - 60 * u + 30 * u * u, w = 70 - 30 * u;
      c.beginPath(); c.moveTo(fx - 40, fy - w * 0.4); c.quadraticCurveTo(fx + 50, fy - w * 0.7, fx + 110, fy + 6);
      c.quadraticCurveTo(fx + 40, fy + w * 0.6, fx - 40, fy + w * 0.5); c.closePath();
      c.fillStyle = fade(c, fx, fy - w, fx, fy + w, '#fff0a8', j > 4 ? '#e8a92a' : yellow, '#8a5a12'); c.fill();
      c.lineWidth = 2; c.strokeStyle = '#5a3a0c'; c.stroke();
      line(c, [[fx - 20, fy], [fx + 90, fy + 4]], '#fff6cc88', 2);
    }
    c.beginPath(); c.moveTo(-10, -30); c.quadraticCurveTo(200, -80, 330, -10); c.quadraticCurveTo(180, 40, -10, 50); c.closePath();
    c.fillStyle = fade(c, 0, -60, 0, 50, '#ffe58a', '#e6b02e', '#9a6514'); c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#5a3a0c'; c.stroke();
    for (let j = 0; j < 6; j++) line(c, [[30 + j * 48, -20 - 6 * sin(j)], [60 + j * 48, 10]], '#9a651499', 2);
    c.restore();
  }
  // The back of the eagle's head and neck, from behind and a little above.
  function eagleNape(c, x, y, sc, t) {
    pose(c, x, y, sc, 0.04 * sin(t * 1.7));
    c.beginPath(); c.moveTo(-150, 260); c.quadraticCurveTo(-120, 40, -70, -10); c.quadraticCurveTo(0, -40, 70, -10); c.quadraticCurveTo(120, 40, 150, 260); c.closePath();
    c.fillStyle = fade(c, -150, 0, 150, 0, '#9a6514', '#f2c23c', '#9a6514'); c.fill(); c.lineWidth = 3; c.strokeStyle = '#5a3a0c'; c.stroke();
    for (let j = 0; j < 14; j++) {
      const px = -110 + (j % 7) * 37 + (j > 6 ? 18 : 0), py = 60 + (j > 6 ? 70 : 0) + 8 * sin(t * 6 + j);
      poly(c, [[px - 18, py], [px, py + 44], [px + 18, py]], j % 2 ? '#e8a92a' : '#d6941e', '#7a4d10', 1.5);
    }
    c.beginPath(); c.ellipse(0, -40, 86, 70, 0, 0, tau); c.fillStyle = fade(c, -40, -110, 40, 30, '#fff3c0', '#ffd34a', '#b8801c'); c.fill();
    c.lineWidth = 3; c.strokeStyle = '#5a3a0c'; c.stroke();
    for (const d of sides) poly(c, [[d * 60, -70], [d * 120, -120 + 6 * sin(t * 5 + d)], [d * 84, -40]], '#ffd34a', '#7a4d10', 2);
    poly(c, [[-14, -104], [0, -136], [14, -104]], '#ff9c2a', '#7a3d10', 2);
    c.restore();
  }
  // Top-down town for the dive: blocks of buildings on a street grid, each with a height so its roof is nearer.
  const lots = (() => {
    const out = [];
    for (let gx = -7; gx <= 7; gx++) for (let gy = -7; gy <= 7; gy++) {
      for (let q = 0; q < 4; q++) {
        const n = noise(gx * 31 + gy * 7 + q * 3 + 600);
        if (n < 0.18) continue;
        const cx = gx * 300 + (q % 2 ? 66 : -66), cy = gy * 300 + (q > 1 ? 66 : -66), w = 90 + 30 * noise(n * 9), h = 20 + 140 * pow(noise(n * 13 + 1), 2);
        out.push({ cx, cy, w, h, col: ['#b99a7e', '#8f9aa8', '#a8836a', '#c7c0ae', '#7f8c7a'][floor(noise(n * 17) * 5)] });
      }
    }
    return out.sort((a, b) => a.h - b.h);
  })();

  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y, place, shoot } = sc, vents = ventPair(sc);
    for (const p of pieces) p.style.visibility = 'hidden';
    const U = min(X, Y) / 430, vz0 = 2.4 * min(1, X / 700);
    const city = blocks(X, X > 700 ? 16 : 9);
    const tufts = Array.from({ length: 170 }, (_, i) => ({ z: 0.42 + pow(noise(i + 700), 1.6) * 9, n: noise(i + 701), f: noise(i + 702) > 0.86 })).sort((a, b) => b.z - a.z);
    const job = shoot(duration, (b, c, ts) => {
      const s = ts * 46000 / duration;
      let at = [[0, 0, vz0, 0, 0], [0, 0, vz0, 0, 0]];
      const glowVent = [0, 0];

      if (s < 8.4) {
        // A low run through the island's grass, tracking with the herd; the near animals pass huge.
        const hy = -Y * 0.08, H = Y * 0.62, cam = s * 540, gY = z => hy + H / z;
        box(b, -X, -Y, 2 * X, 2 * Y, fade(b, 0, -Y, 0, hy, '#2a6fd0', '#8cc8ff', '#eaf7ff'));
        const sun = [X * 0.6, -Y * 0.66];
        glow(b, ...sun, 420, '#fff4c8', 0.8);
        for (let i = 0; i < 8; i++) {
          const a = 1.95 + i * 0.12 + 0.02 * sin(s * 0.7 + i);
          poly(b, [sun, polar(...sun, a - 0.025, 2.6 * Y), polar(...sun, a + 0.025, 2.6 * Y)], rgba('#fff6d8', 0.06 + 0.03 * noise(i + 710)));
        }
        for (let i = 0; i < 5; i++) {
          const span = 2 * X + 700, x = X + 350 - frac(noise(i + 500) + cam / 10 / span) * span;
          island(b, x, hy - 50 - 170 * noise(i + 501), 0.1 + 0.07 * noise(i + 502), s, 0, 0.7);
        }
        for (const [d, n, sd] of [[7, 6, 510], [3.6, 5, 520]]) for (let i = 0; i < n; i++) {
          const span = 2 * X + 1000, x = X + 500 - frac(noise(i + sd) + cam / d / span) * span;
          cloud(b, x, hy - Y * 0.12 - Y * 0.45 * noise(i + sd + 1) * (3.6 / d), 3.6 / d, '#ffffff', '#c6dcf1');
        }
        box(b, -X, gY(11), 2 * X, Y - gY(11), fade(b, 0, gY(11), 0, Y, '#b8e09a', '#6cbf52', '#2f6e28'));
        for (let i = 0; i < 22; i++) {
          const span = 2 * X + 200, x = X + 100 - frac(noise(i + 530) + cam / 9 / span) * span, y = gY(9);
          disc(b, x, y - 10, 14 + 10 * noise(i + 531), fade(b, 0, y - 24, 0, y, '#7fbf5e', '#4c9a3a'));
        }
        // The herd's tracks: [time, x / X, depth].
        const tr = {
          lion: [[0, -0.12, 1.7], [8.4, -0.06, 1.7]],
          bison: [[0, -1.9, 0.6], [3.6, 1.9, 0.6], [3.61, -1.6, 4.2], [5.6, -0.62, 4.2], [8.4, -0.56, 4.2]],
          tiger: [[0, 0.46, 2.1], [3.6, 0.5, 2.1], [4.5, -1.5, 2.1], [4.51, -2, 0.62], [7.9, 1.9, 0.62], [7.91, 1.6, 3], [8.4, 1.1, 3]]
        };
        const pos = {};
        for (const kd of ['lion', 'bison', 'tiger']) {
          const [sx, z] = track(tr[kd], s), k = 1.1 * U / z;
          pos[kd] = [sx * X, gY(z) - 68 * k - 7 * k * abs(sin(s * 9 + z)), k, z];
        }
        pos.eagle = [X * (0.08 + 0.1 * sin(s * 0.6)), hy - Y * 0.28 + 24 * sin(s * 2), 1.1 * U / 2.8, 2.8];
        pos.shark = [X * (0.5 + 0.06 * sin(s * 0.8)), hy - Y * 0.08 + 14 * sin(s * 1.6), 1.1 * U / 4.6, 4.6];
        const roars = { lion: gate(s, 1.6, 1.8, 2.6, 3), tiger: gate(s, 6, 6.2, 7, 7.4) };
        const items = tufts.map(q => ({ z: q.z, q }));
        for (const kd of kinds) items.push({ z: pos[kd][3], kd });
        items.sort((a, b) => b.z - a.z);
        for (const it of items) {
          if (it.kd) {
            const [x, y, k, z] = pos[it.kd], g = it.kd !== 'eagle' && it.kd !== 'shark', to = z < 1 ? c : b;
            if (g) { to.save(); to.beginPath(); to.ellipse(x, gY(z) + 2, 110 * k, 18 * k, 0, 0, tau); to.fillStyle = '#1d3d1655'; to.fill(); to.restore(); }
            beast(to, it.kd, x, y, k, 1, s * 1.25, 1, 0, g, roars[it.kd] || 0, 0.12);
            if (g) for (let j = 0; j < 3; j++) dust(to, x - 90 * k - j * 40 * k, gY(z), 60 * k, frac(s * 2.2 + j / 3 + z), j * 7 + floor(s * 2.2), '#d9cba4');
            continue;
          }
          const q = it.q, span = 2 * X + 300, x = X + 150 - frac(q.n + cam / q.z / span) * span, y = gY(q.z), h = 26 * U / q.z;
          if (q.z < 0.8) {
            line(c, [[x - 140 / q.z, y], [x + 40, y - h]], rgba('#3d8433', 0.5), 8 / q.z);
            line(c, [[x - 100 / q.z, y + 6], [x + 60, y - h * 0.6]], rgba('#8fd468', 0.35), 5 / q.z);
          } else {
            for (let j = -2; j <= 2; j++) line(b, [[x + j * 3 * U / q.z, y], [x + j * 7 * U / q.z + 4 * sin(s * 3 + q.n * 9), y - h * (1 - 0.15 * abs(j))]], j % 2 ? '#2f6e28' : '#7fc75c', max(1, 3 * U / q.z));
            if (q.f) disc(b, x, y - h, 4 * U / q.z, ['#ffe36e', '#ffffff', '#ff8fb0'][floor(q.n * 3)]);
          }
        }
        for (const kd of ['lion', 'tiger']) {
          const t0 = kd === 'lion' ? 1.6 : 6, u = phase(s, t0, t0 + 2);
          if (u > 0 && u < 1) roarRing(c, ...headOf(kd, pos[kd][0], pos[kd][1], pos[kd][2], 1), u * hypot(X, Y) * 1.2, 1 - u, lightOf[kd]);
        }
        streaks(c, X, Y, s, -2600, 0.35, 18, 720, '#ffffff', gY(1.2), Y);
        const where = kd => { const [x, y, k] = pos[kd]; return [...backOf(kd, x, y, k), k * 2.6 * vz0 / 2.4]; };
        [[[0, 'lion'], [2.8, 'eagle'], [5, 'bison'], [7, 'lion']], [[0, 'tiger'], [3.1, 'shark'], [5.4, 'tiger'], [7.3, 'shark']]].forEach((list, j) => {
          const [p, a] = handOff(list, s, where);
          at[j] = [p[0], p[1], p[2], a + 0.08 * sin(s * 3 + j), 1];
        });
      } else if (s < 13) {
        // From the eagle's back: its wings either side, clouds rushing at us, the island falling behind.
        const roll = 0.1 * sin(s * 0.9), vp = [0, -Y * 0.12], f = 0.1 * sin(s * 3.4);
        b.save(); b.translate(0, 0); b.rotate(roll);
        box(b, -2 * X, -2 * Y, 4 * X, 4 * Y, fade(b, 0, -Y * 1.2, 0, vp[1] + 40, '#1d5fc4', '#7fc0ff', '#e8f6ff'));
        box(b, -2 * X, vp[1] + 40, 4 * X, 2 * Y, fade(b, 0, vp[1], 0, Y * 1.4, '#f4fbff', '#cfe3f4', '#9cb7d2'));
        glow(b, X * 0.5, -Y * 0.5, 360, '#fff4c8', 0.7);
        for (let i = 0; i < 4; i++) island(b, (noise(i + 800) - 0.5) * 2 * X, vp[1] + 30 + 30 * noise(i + 801), 0.06 + 0.04 * noise(i + 802), s, 0, 0.7);
        island(b, -X * 0.3, vp[1] + 140 + 60 * rise(s, 8.4, 13), 0.3, s, 0, 0.9);
        const cl = [];
        for (let i = 0; i < 18; i++) {
          const z = 0.25 + frac(noise(i + 810) - s * 0.32) * 6, wx = (noise(i + 811) - 0.5) * 3 * X, wy = (noise(i + 812) - 0.45) * 1.6 * Y;
          cl.push([z, wx, wy, i]);
        }
        cl.sort((a, b) => b[0] - a[0]);
        for (const [z, wx, wy, i] of cl) {
          const a = min(1, (6 - z) / 1.2) * min(1, (z - 0.25) / 0.5);
          b.save(); b.globalAlpha *= a; cloud(b, vp[0] + wx / z, vp[1] + wy / z, 1.4 / z, '#ffffff', i % 3 ? '#cfe1f2' : '#b8cde3'); b.restore();
        }
        for (let i = 0; i < 70; i++) {
          const z = 0.15 + frac(noise(i + 820) - s * 0.9) * 3, an = noise(i + 821) * tau, r = 200 + 600 * noise(i + 822);
          const p = [vp[0] + cos(an) * r / z, vp[1] + sin(an) * r / z], q = [vp[0] + cos(an) * r / (z + 0.25), vp[1] + sin(an) * r / (z + 0.25)];
          line(b, [q, p], rgba('#ffffff', 0.5 * min(1, (3 - z))), 1 + 2 / z);
        }
        b.restore();
        const wy = Y * 0.62 + 20 * f * 10, wsc = U * 1.25;
        for (const d of sides) wingBack(b, d * X * 0.16, wy, wsc, d, f);
        eagleNape(b, 0, Y * 0.72, U * 1.05, s);
        at = sides.map((d, j) => [d * X * 0.17 + 10 * sin(s * 2 + j), Y * 0.5 + 8 * cos(s * 2.6 + j), vz0 * 1.6, d * 0.1 + 0.05 * sin(s * 3 + j), 1]);
      } else if (s < 18.5) {
        // Through a gorge on jewel stones that crumble behind the herd.
        const vp = [0, -Y * 0.1], u0 = s - 13, cam = u0 * 2.4 - 2.1, W = X * 1.25;
        const P = (wx, wy, wz) => { const z = max(0.05, wz - cam); return [vp[0] + wx / z, vp[1] + wy / z, 1 / z, z]; };
        box(b, -X, -Y, 2 * X, 2 * Y, fade(b, 0, -Y, 0, Y, '#3f86d6', '#bfe0f8', '#6e8a9c'));
        glow(b, vp[0], vp[1] + 40, 500, '#fff1cc', 0.6);
        const segs = 18, dz = 1.4, first = floor(cam / dz);
        for (let n = first + segs; n >= first; n--) {
          const z1 = n * dz, z2 = (n + 1) * dz, far = clamp((z1 - cam) / (segs * dz), 0, 1);
          for (const d of sides) {
            const top = -Y * (1.1 + 0.4 * noise(n * 2 + d + 830)), bot = Y * 2.4;
            const a = P(d * W, top, z2), bb = P(d * W, top, z1), cc = P(d * W, bot, z1), dd = P(d * W, bot, z2);
            if (z1 - cam < 0.05) continue;
            const col = tint(n % 2 ? '#9a7652' : '#86643f', '#bcd2e2', far * 0.8);
            poly(b, [a, bb, cc, dd], fade(b, 0, bb[1], 0, cc[1], tint('#c9a57a', '#bcd2e2', far * 0.8), col, tint('#3a2a1a', '#8ea6b8', far)));
            for (let k = 1; k < 5; k++) { const h = lerp(top, bot * 0.5, k / 5); line(b, [P(d * W, h, z1), P(d * W, h + 30, z2)], rgba('#3a2a1a', 0.35 * (1 - far)), max(1, 3 * bb[2])); }
            const g1 = P(d * W, top, z1), g2 = P(d * W, top, z2);
            line(b, [g1, g2], tint('#5fb04a', '#bcd2e2', far * 0.8), max(2, 18 * g1[2]));
            if (noise(n + d * 5 + 840) > 0.7) {
              const w1 = P(d * W, top, (z1 + z2) / 2), w2 = P(d * W, bot * 0.4, (z1 + z2) / 2);
              line(b, [w1, w2], rgba('#e8f6ff', 0.55 * (1 - far)), max(2, 22 * w1[2]));
            }
          }
        }
        box(b, -X, vp[1] + 60, 2 * X, Y, fade(b, 0, vp[1] + 60, 0, Y, '#a9c3d600', '#7d97ab88'));
        // The stones, the herd hopping them, and the ones they leave crumbling.
        const S = i => [X * 0.5 * sin(i * 1.1) / (1 + 0.1 * i), Y * 0.5 + 30 * sin(i * 0.7), 1 + i * 1.6];
        const hop = (kd, d) => {
          const q = max(0, (u0 - d) * 1.5), n = floor(q), f = q - n, a = S(n), bb = S(n + 1);
          return { w: [lerp(a[0], bb[0], f), lerp(a[1], bb[1], f) - 420 * sin(PI * f), lerp(a[2], bb[2], f)], dir: bb[0] >= a[0] ? 1 : -1, n, f };
        };
        const herd = { lion: hop('lion', 0), tiger: hop('tiger', 0.35), bison: hop('bison', 0.7) };
        const passT = i => 13 + 0.7 + i / 1.5;
        const items = [];
        for (let i = 0; i < 16; i++) {
          const [wx, wy, wz] = S(i), cr = phase(s, passT(i) + 0.4, passT(i) + 2.6);
          if (wz - cam < 0.2) continue;
          items.push({ z: wz - cam, f: () => {
            const p = P(wx, wy, wz);
            const bright = min(1, max(...Object.values(herd).map(h => h.n === i && h.f < 0.2 ? 1 - h.f * 5 : 0)));
            if (cr <= 0) { stone(b, p[0], p[1], p[2] * 1.7 * U, i, 1, bright); return; }
            for (let k = 0; k < 7; k++) {
              const fx = (k - 3) * 22 + 50 * cr * (noise(k + i * 9 + 850) - 0.5), fy = 900 * cr * cr * (0.6 + 0.4 * noise(k + i * 9 + 851));
              const q = P(wx + fx, wy + fy, wz);
              b.save(); b.globalAlpha *= 1 - cr; pose(b, q[0], q[1], q[2] * 1.2 * U, cr * 6 * (noise(k + i) - 0.5));
              poly(b, [[-16, -8], [14, -10], [18, 12], [-12, 16]], fade(b, 0, -10, 0, 16, rock, rockDark), '#2b2016', 2); b.restore(); b.restore();
            }
            jewel(b, ...P(wx, wy - 10 + 600 * cr * cr, wz).slice(0, 2), 20 * p[2] * 1.2 * U, marks[i % 5], lights[i % 5], 1 - cr);
          } });
        }
        const pos = {};
        for (const [kd, h] of Object.entries(herd)) {
          const p = P(...h.w);
          pos[kd] = [p[0], p[1] - 70 * p[2] * U, p[2] * U, h.dir];
          items.push({ z: h.w[2] - cam - 0.01, f: () => {
            beast(b, kd, pos[kd][0], pos[kd][1], pos[kd][2], h.dir, s, 1, -0.25 * cos(PI * h.f) * h.dir, h.f > 0.9 || h.f < 0.1);
            if (h.f < 0.15) dust(b, p[0], p[1], 80 * p[2] * U, h.f / 0.15, h.n * 3 + 860, '#f1e4c2');
          } });
        }
        for (const [kd, dx, dy, dz] of [['eagle', -0.3, -1.1, 4.2], ['shark', 0.35, -0.8, 5.2]]) {
          const p = P(X * dx * 1.5 + 60 * sin(s + dz), Y * dy, cam + dz);
          pos[kd] = [p[0], p[1] + 20 * sin(s * 2 + dz), p[2] * U * 1.3, 1];
          items.push({ z: dz, f: () => beast(b, kd, ...pos[kd], s, 1, 0, true) });
        }
        items.sort((a, b) => b.z - a.z).forEach(it => it.f());
        for (let i = 0; i < 40; i++) {
          const z = 0.3 + frac(noise(i + 870) - s * 0.5) * 5, p = [vp[0] + (noise(i + 871) - 0.5) * 2600 / z, vp[1] + (noise(i + 872) - 0.3) * 1800 / z];
          disc(c, ...p, 2 + 3 / z, rgba('#fff6d8', 0.5 * min(1, z - 0.3)));
        }
        at = ['lion', 'tiger'].map((kd, j) => { const [x, y, k] = pos[kd], p = backOf(kd, x, y, k); return [p[0], p[1], k * 2.6 * vz0 / 2.4, 0.1 * sin(s * 3 + j), 1]; });
      } else if (s < 23) {
        // A sea of cloud at sunset; the shark's fin cuts toward us with a wake of spray, then it leaps.
        const hy = -Y * 0.14, H = Y * 0.5, gY = z => hy + H / z, cam = (s - 18.5) * 1.2;
        box(b, -X, -Y, 2 * X, 2 * Y, fade(b, 0, -Y, 0, hy, '#3b4fa8', '#e69a6a', '#ffd9a0'));
        glow(b, -X * 0.35, hy - 30, 380, '#fff0b0', 0.9);
        disc(b, -X * 0.35, hy - 40, 70, fade(b, 0, hy - 110, 0, hy + 30, '#fffbe6', '#ffd27a', '#ff9a5a'));
        for (let i = 0; i < 6; i++) island(b, (noise(i + 900) - 0.5) * 2.2 * X, hy - 60 - 120 * noise(i + 901), 0.08 + 0.05 * noise(i + 902), s, 0, 0.6);
        box(b, -X, hy, 2 * X, Y - hy, fade(b, 0, hy, 0, Y, '#f6d6b8', '#d8b6b4', '#8a7aa8'));
        for (let row = 26; row >= 0; row--) {
          const z = 0.5 + ((row - frac(cam / 0.45)) * 0.45);
          if (z < 0.35) continue;
          const y = gY(z), k = 1 / z, haze = clamp(z / 12, 0, 1);
          for (let i = -6; i <= 6; i++) {
            const x = (i + 0.5 * (row % 2) + 0.3 * sin(row * 1.3 + i)) * 360 * k * U;
            if (abs(x) > X + 300 * k) continue;
            cloud(b, x, y, 0.9 * k * U, tint('#fff3e6', '#f2c7a8', haze), tint('#c9a8c4', '#e7b9a4', haze), '#ffe0b0', 0.3);
          }
        }
        // The fin's path: from far out toward us and to the right; the wake is spray where it has been.
        const fp = q => { const z = lerp(6, 0.8, pow(q, 0.8)), wx = lerp(-260, 560, q * q); return [wx / z * U, gY(z), U / z, z]; };
        const q = phase(s, 18.6, 21.6), leap = phase(s, 21.3, 22.9);
        for (let k = 30; k >= 0; k--) {
          const qq = q - k * 0.012;
          if (qq < 0 || leap >= 1) continue;
          const [x, y, sz] = fp(qq);
          for (const d of sides) {
            const sp = k * 0.012 * 40, px = x + d * (30 + k * 9) * sz, py = y - (14 + 50 * sin(min(PI, k * 0.25))) * sz;
            disc(b, px, py, (6 + k * 0.6) * sz, rgba('#ffffff', 0.7 * (1 - k / 30)));
            if (k % 3 === 0) disc(b, px + d * sp * sz, py - 20 * sz, 3 * sz, rgba('#ffffff', 0.8 * (1 - k / 30)));
          }
        }
        const [fx, fy, fs] = fp(q);
        if (leap <= 0) {
          fin(b, fx, fy, fs * 2.4, -0.1 + 0.05 * sin(s * 3));
          b.save(); b.beginPath(); b.ellipse(fx, fy, 90 * fs, 14 * fs, 0, 0, tau); b.fillStyle = '#ffffffcc'; b.fill(); b.restore();
        }
        const lp = [lerp(fx, X * 0.2, leap), fy - 520 * U * sin(PI * leap) + leap * 200 * U], ls = U * 1.5;
        if (leap > 0 && leap < 1) {
          beast(c, 'shark', ...lp, ls, -1, s, 1, -0.9 * (leap - 0.5) * -1);
          for (let i = 0; i < 40; i++) {
            const u = phase(leap, 0, 0.5), a = -PI / 2 + (noise(i + 910) - 0.5) * 2.4, v = 700 * noise(i + 911);
            if (u > 0 && u < 1) disc(c, fx + cos(a) * v * u, fy + sin(a) * v * u + 900 * u * u, 4 + 8 * noise(i + 912), rgba('#ffffff', 1 - u));
          }
        }
        const se = phase(s, 22.6, 23.4);
        if (se > 0) dust(c, lp[0], gY(1.1), 300 * U, se, 920, '#ffffff');
        // The eagle above, carrying the lion's vent; the shark carries the other.
        const ep = [X * 0.35 * sin(s * 0.5) - X * 0.2, -Y * 0.55 + 30 * sin(s * 1.6)], es = U * 0.55;
        beast(b, 'eagle', ...ep, es, 1, s, 1, 0, true);
        const v0 = backOf('eagle', ...ep, es), v1 = leap > 0 && leap < 1 ? [lp[0] + 10 * ls, lp[1] - 50 * ls] : [fx - 90 * fs, fy - 150 * fs];
        at = [[...v0, es * 2.6 * vz0 / 2.4, 0.05 * sin(s * 2), 1], [...v1, (leap > 0 && leap < 1 ? ls : fs * 2.4) * 2.2 * vz0 / 2.4, 0.1 * sin(s * 3), rise(s, 18.6, 19.2) * (1 - rise(s, 22.8, 23))]];
      } else if (s < 29) {
        // Straight down: through the layers of cloud to the town, which rises at us in real depth.
        const u = phase(s, 23, 28.8), A = 6000 * pow(400 / 6000, ease(u) * 0.9 + 0.1 * u), K = max(X, Y) * 1.6;
        const smogA = 0.15 + 0.45 * u;
        box(b, -X, -Y, 2 * X, 2 * Y, '#6f7378');
        const P = (wx, wy, h) => { const z = max(20, A - h); return [wx * K / z, wy * K / z, K / z]; };
        for (let gx = -7; gx <= 7; gx++) {
          const a = P(gx * 300 + 150, -2400, 0), bb = P(gx * 300 + 150, 2400, 0);
          line(b, [a, bb], '#8a8d90', max(1, 40 * a[2]));
        }
        for (let gy = -7; gy <= 7; gy++) {
          const a = P(-2400, gy * 300 + 150, 0), bb = P(2400, gy * 300 + 150, 0);
          line(b, [a, bb], '#8a8d90', max(1, 40 * a[2]));
        }
        for (const L of lots) {
          const r = P(L.cx, L.cy, L.h);
          if (abs(r[0]) > X + 400 || abs(r[1]) > Y + 400) continue;
          const hw = L.w / 2, g = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
          const base = g.map(([i, j]) => P(L.cx + i * hw, L.cy + j * hw, 0)), roof = g.map(([i, j]) => P(L.cx + i * hw, L.cy + j * hw, L.h));
          for (let e = 0; e < 4; e++) {
            const n = (e + 1) % 4, lit = e === 0 || e === 3;
            poly(b, [base[e], base[n], roof[n], roof[e]], tint(L.col, lit ? '#ffffff' : '#000000', lit ? 0.15 : 0.35), '#00000033', 1);
          }
          poly(b, roof, fade(b, roof[0][0], roof[0][1], roof[2][0], roof[2][1], tint(L.col, '#ffffff', 0.3), L.col, tint(L.col, '#000000', 0.2)), '#00000055', 1.5);
          if (L.h > 110) disc(b, ...P(L.cx + hw * 0.4, L.cy - hw * 0.4, L.h + 6), max(1, 8 * r[2]), '#575c66');
        }
        box(b, -X, -Y, 2 * X, 2 * Y, rgba(smogC, smogA * 0.6));
        for (let i = 0; i < 10; i++) glow(b, (noise(i + 940) - 0.5) * 2 * X, (noise(i + 941) - 0.5) * 2 * Y, 260, smogDark, smogA);
        // Cloud decks above the town: each one rushes past as we fall through it.
        for (const [h, seed] of [[4800, 950], [3600, 960], [2400, 970], [1200, 980]]) {
          const z = A - h;
          if (z <= 40 || z > 2600) continue;
          const a = min(1, (z - 40) / 160) * min(1, (2600 - z) / 800);
          for (let i = 0; i < 9; i++) {
            const wx = (noise(i + seed) - 0.5) * 3000, wy = (noise(i + seed + 1) - 0.5) * 3000;
            b.save(); b.globalAlpha *= a; cloud(b, wx * K / z, wy * K / z, 3 * K / z, '#ffffff', '#c6d3e0'); b.restore();
          }
        }
        for (let i = 0; i < 60; i++) {
          const an = noise(i + 990) * tau, r0 = frac(noise(i + 991) + s * 0.9), r = 60 + r0 * r0 * hypot(X, Y) * 1.2;
          line(c, [polar(0, 0, an, r), polar(0, 0, an, r + 40 + 200 * r0)], rgba('#ffffff', 0.35 * r0), 1 + 3 * r0);
        }
        const ring5 = { lion: [-0.42, -0.3], tiger: [0.44, -0.18], bison: [0.04, 0.5], eagle: [-0.34, 0.3], shark: [0.5, 0.14] };
        const pos = {};
        for (const kd of kinds) {
          const [dx, dy] = ring5[kd], i = kinds.indexOf(kd), x = dx * X * 0.95 + 30 * sin(s * 1.3 + i), y = dy * Y * 0.9 + 20 * cos(s * 1.1 + i);
          const a = Math.atan2(-y, -x), k = U * 0.62;
          pos[kd] = [x, y, k, a];
          b.save(); glow(b, x, y, 140 * k, '#000000', 0.2); b.restore();
          beast(c, kd, x, y, k, 1, s, 1, a, false, 0, 0.15);
        }
        at = ['lion', 'eagle'].map((kd, j) => { const [x, y, k, a] = pos[kd]; return [x - cos(a) * 90 * k - sin(a) * 30 * k, y - sin(a) * 90 * k + cos(a) * 30 * k, vz0 * 1.1, a + PI / 2, 1]; });
      } else if (s < 34) {
        // A street canyon in the smog: horn spikes burst from the road while the herd weaves between them.
        const vp = [0, -Y * 0.04], u0 = s - 29, cam = u0 * 3.2, Hs = Y * 0.55, W = X * 0.95;
        const P = (wx, wy, wz) => { const z = max(0.06, wz - cam); return [vp[0] + wx / z, vp[1] + wy / z, 1 / z]; };
        box(b, -X, -Y, 2 * X, 2 * Y, fade(b, 0, -Y, 0, vp[1], '#6e6556', '#a99a7c', '#c9b892'));
        poly(b, [[vp[0] - 4, vp[1]], [vp[0] + 4, vp[1]], [X * 2, Y], [-X * 2, Y]], fade(b, 0, vp[1], 0, Y, '#6a6a6c', '#3e3f43', '#2a2b2e'));
        for (let n = floor(cam / 2); n < floor(cam / 2) + 16; n++) {
          const a = P(0, Hs, n * 2), bb = P(0, Hs, n * 2 + 0.9);
          if (n * 2 - cam > 0.1) line(b, [a, bb], '#e8d9a0', max(1, 14 * a[2]));
          for (const d of sides) { const e1 = P(d * W * 0.62, Hs, n * 2), e2 = P(d * W * 0.62, Hs, n * 2 + 2); if (n * 2 - cam > 0.1) line(b, [e1, e2], '#8d8a80', max(1, 6 * e1[2])); }
        }
        const bl = [];
        for (let n = floor(cam / 1.6) + 18; n >= floor(cam / 1.6) - 1; n--) for (const d of sides) {
          const z1 = n * 1.6, z2 = z1 + 1.6 * (0.7 + 0.3 * noise(n * 3 + d + 1000));
          if (z2 - cam < 0.1) continue;
          bl.push([z1, z2, d, n]);
        }
        for (const [z1, z2, d, n] of bl) {
          const top = -Y * (0.9 + 1.4 * noise(n * 5 + d + 1001)), far = clamp((z1 - cam) / 26, 0, 1);
          const base = tint(['#8496ad', '#9a8f80', '#7d8691'][floor(noise(n + d * 7 + 1002) * 3)], '#a99a7c', 0.3 + 0.6 * far);
          const a = P(d * W, top, z2), bb = P(d * W, top, max(z1, cam + 0.06)), cc = P(d * W, Hs, max(z1, cam + 0.06)), dd = P(d * W, Hs, z2);
          poly(b, [a, bb, cc, dd], fade(b, bb[0], 0, a[0], 0, tint(base, '#000000', 0.25), base), '#00000044', 1);
          const fr = [P(d * W, top, z1), P(d * W * 1.6, top, z1), P(d * W * 1.6, Hs, z1), P(d * W, Hs, z1)];
          if (z1 - cam > 0.06) poly(b, fr, tint(base, '#ffffff', 0.08), '#00000044', 1);
          for (let r = 1; r < 9; r++) {
            const wy = lerp(top, Hs, r / 9);
            for (let k = 0; k < 3; k++) {
              const zz = lerp(z1, z2, (k + 0.3) / 3);
              if (zz - cam < 0.1) continue;
              const p1 = P(d * W, wy, zz), p2 = P(d * W, wy, zz + 0.3);
              const on = noise(n * 13 + r * 3 + k + d) > 0.7;
              poly(b, [p1, p2, [p2[0], p2[1] + 70 * p2[2]], [p1[0], p1[1] + 70 * p1[2]]], on ? rgba('#ffe7a0', 0.8 * (1 - far)) : rgba('#2a2e36', 0.6 * (1 - far)));
            }
          }
        }
        for (let i = 0; i < 8; i++) glow(b, (noise(i + 1010) - 0.5) * 2 * X, -Y * 0.6 + 200 * sin(s * 0.3 + i), 300, smogDark, 0.55);
        // Spikes and herd, drawn far to near.
        const items = [];
        for (let i = 0; i < 14; i++) {
          const wz = 3 + i * 1.5, wx = (noise(i + 1020) - 0.5) * W * 1.1, te = 29 + (wz - 3.8) / 3.2 - 0.3;
          if (wz - cam < 0.25) continue;
          items.push({ z: wz - cam, f: () => {
            const p = P(wx, Hs, wz), g = rise(s, te, te + 0.35), L = 380 * p[2] * g * (0.7 + 0.5 * noise(i + 1021));
            if (g <= 0) return;
            for (let k = 0; k < 5; k++) line(b, [p, P(wx + (noise(k + i * 5 + 1022) - 0.5) * 300, Hs, wz + (noise(k + i * 5 + 1023) - 0.5) * 0.6)], '#1c1c1e', max(1, 4 * p[2]));
            horn(b, p[0], p[1], L, -PI / 2 + (noise(i + 1024) - 0.5) * 0.7, 70 * p[2], (noise(i + 1025) - 0.5));
            const db = phase(s, te, te + 1.2);
            if (db > 0 && db < 1) dust(b, p[0], p[1], 160 * p[2], db, i * 11 + 1026, '#8c8676');
            for (let k = 0; k < 8; k++) {
              const f = s - te;
              if (f <= 0 || f > 1) continue;
              const a = -PI / 2 + (noise(k + i * 8 + 1030) - 0.5) * 2;
              disc(b, p[0] + cos(a) * 300 * f * p[2], p[1] + (sin(a) * 300 * f + 500 * f * f) * p[2], 6 * p[2] + 1, '#4a4b4f');
            }
          } });
        }
        const pos = {};
        [['lion', 0, 3.2], ['tiger', 1.2, 3.7], ['bison', 2.4, 4.3]].forEach(([kd, ph, dz]) => {
          const wx = sin(s * 2.1 + ph) * W * 0.4, dx = cos(s * 2.1 + ph), p = P(wx, Hs, cam + dz);
          pos[kd] = [p[0], p[1] - 70 * p[2] * U * 1.6, p[2] * U * 1.6, dx >= 0 ? 1 : -1];
          items.push({ z: dz, f: () => beast(b, kd, ...pos[kd], s * 1.2, 1, 0.12 * pos[kd][3] * -dx, true) });
        });
        for (const [kd, dz, h] of [['eagle', 5, -Y * 0.5], ['shark', 4, -Y * 0.25]]) {
          const p = P(sin(s * 1.4 + dz) * W * 0.5, h, cam + dz);
          pos[kd] = [p[0], p[1], p[2] * U * 1.2, cos(s * 1.4 + dz) >= 0 ? 1 : -1];
          items.push({ z: dz + 0.01, f: () => beast(b, kd, ...pos[kd], s, 1, 0, true) });
        }
        items.sort((a, b) => b.z - a.z).forEach(it => it.f());
        streaks(c, X, Y, s, -1400, 0.25, 10, 1040, '#d9cba4');
        at = ['lion', 'tiger'].map((kd, j) => { const [x, y, k] = pos[kd], p = backOf(kd, x, y, k); return [p[0], p[1], k * 2.6 * vz0 / 2.4, 0.1 * sin(s * 3 + j), 1]; });
      } else if (s < 39) {
        // The smog storm: the Org's face forms in it; five roars in five colours tear it apart.
        const V = [0, -Y * 0.02];
        box(b, -X, -Y, 2 * X, 2 * Y, fade(b, 0, -Y, 0, Y, '#4e463c', '#8c7f68', '#5c5448'));
        const clear = rise(s, 37.6, 38.8);
        if (clear > 0) { box(b, -X, -Y, 2 * X, 2 * Y, rgba('#bfe0ff', clear * 0.7)); glow(b, 0, -Y * 0.6, 700, '#fff4c8', clear); }
        town(b, city, Y, 0.7, 1);
        const blow = rise(s, 36.9, 38.2);
        // Smog in three layers swirling round the face; the far turn slowly, the near pass huge and soft.
        for (const [z, n, sd] of [[3, 16, 1100], [1.8, 12, 1120], [1, 8, 1140]]) for (let i = 0; i < n; i++) {
          const an = noise(i + sd) * tau + s * 0.5 / z, r = (200 + 500 * noise(i + sd + 1)) / z * U * (1 + 2.5 * blow);
          billow(z < 1.5 ? c : b, V[0] + cos(an) * r, V[1] + sin(an) * r * 0.7, 90 * U / z, i % 2 ? smogC : smogDark, (z < 1.5 ? 0.45 : 0.7) * (1 - blow));
        }
        org(b, V[0], V[1] - 40, 1.6 * U, s, rise(s, 34, 35.4), rise(s, 34.8, 35.2) * (1 - rise(s, 36.9, 37.2)), blow);
        const order = ['eagle', 'shark', 'bison', 'tiger', 'lion'], pos = {};
        order.forEach((kd, i) => {
          const th = i * tau / 5 + s * 0.35, dep = sin(th), k = U * 0.55 * (1 + 0.35 * dep), x = V[0] + cos(th) * X * 0.66, y = V[1] + 60 + dep * Y * 0.32;
          const t0 = 35.6 + i * 0.4, roar = gate(s, t0, t0 + 0.15, t0 + 0.8, t0 + 1.1), dir = x < 0 ? 1 : -1;
          pos[kd] = [x, y, k, dir];
          beast(dep > 0 ? c : b, kd, x, y, k, dir, s, rise(s, 34.2 + i * 0.2, 35 + i * 0.2), 0, false, roar, 0.2 + 0.5 * roar);
          const u = phase(s, t0, t0 + 2.4);
          if (u > 0 && u < 1) {
            const h = headOf(kd, x, y, k, dir), col = lightOf[kd];
            roarRing(c, ...h, u * hypot(X, Y) * 1.3, 1 - u, col);
            ribbon(c, [h, mix(h, V, 0.35), mix(h, V, 0.7), V].map((p, j) => [p[0] + 30 * sin(s * 9 + j), p[1]]), 50 * (1 - u), col, 0.6 * (1 - u));
          }
        });
        for (let i = 0; i < 40; i++) {
          const f = phase(s, 37, 38.6);
          if (f <= 0 || f >= 1) continue;
          const a = noise(i + 1160) * tau, z = lerp(2, 0.25, f * (0.6 + 0.4 * noise(i + 1161)));
          billow(c, V[0] + cos(a) * 160 / z, V[1] + sin(a) * 120 / z, 40 / z * U, smogDark, 0.6 * (1 - f));
        }
        const choke = gate(s, 34.4, 35, 35.6, 37);
        at = sides.map((d, j) => [V[0] + d * 170 * U + 14 * sin(s * 2.2 * (1 - 0.8 * choke) + j), V[1] + 170 * U + 10 * cos(s * 1.8 + j), vz0 * 1.2, 0.06 * sin(s * 1.4 + j), 1]);
        for (const [x, y] of at) for (let q = 0; q < 6; q++) glow(c, x + 50 * cos(s * 2 + q), y + 40 * sin(s * 2.4 + q), 80, smogDark, choke * 0.9);
        at.forEach((v, j) => { glowVent[j] = gate(s, 37.2, 37.6, 38.4, 39); });
      } else {
        // The wall of horns across the road; the bison smashes it, shards fly at us, the vents fly through.
        const vp = [0, -Y * 0.08], smash = 41.4;
        box(b, -X, -Y, 2 * X, 2 * Y, fade(b, 0, -Y, 0, vp[1], '#6e6556', '#b9a988'));
        const iy = -Y + 140 + 60 * rise(s, 39, 44);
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
            poly(b, [[px, top0], [x, top], [x, bot], [px, bot0]], fade(b, px, 0, x, 0, j % 2 ? '#3d3a37' : '#4a4642', j % 2 ? '#4d4a46' : '#5b5751'), '#2b2926', 2);
            for (let r = 1; r < 5; r++) { const wy0 = lerp(top0, bot0, r / 6), wy1 = lerp(top, bot, r / 6); line(b, [[lerp(px, x, 0.3), lerp(wy0, wy1, 0.3)], [lerp(px, x, 0.7), lerp(wy0, wy1, 0.7)]], noise(j * 9 + r + side) > 0.6 ? '#ffe7a0aa' : '#2a2e36aa', max(2, 10 * d)); }
            px = x; top0 = top; bot0 = bot;
          }
        }
        const wallY = lerp(vp[1], Y, 0.16), hw = 26 + X * 1.08 * 0.16 + 40;
        for (let i = 0; i < 13; i++) {
          const x = lerp(-hw, hw, i / 12), hgt = 150 * (0.7 + 0.3 * noise(i + 380)) * rise(s, 39.2 + noise(i + 381) * 0.8, 40.2 + noise(i + 381) * 0.8);
          if (s > smash && abs(x) < hw * 0.42) continue;
          horn(b, x, wallY + 6, hgt, -PI / 2 + (noise(i + 382) - 0.5) * 0.5, 34, (noise(i + 383) - 0.5) * 0.8);
        }
        const peek = gate(s, 39.8, 40.2, 41, 41.4);
        for (let i = 0; i < 4; i++) for (const d of sides) glow(b, lerp(-hw, hw, (i * 3 + 1.5) / 12) + d * 9, wallY - 40, 14, orgEye, peek);
        const u = phase(s, 40.2, smash), u2 = u * u, through = phase(s, smash, 43.2);
        let bp = mix([-X * 0.75, Y * 0.72], [0, wallY - 40], u2), bz = lerp(1.6, 0.7, u2) * U * 0.9;
        if (through > 0) { bp = mix([0, wallY - 40], [vp[0], vp[1] + 10], ease(through)); bz = lerp(0.7, 0.04, through) * U * 0.9; }
        beast(b, 'bison', bp[0], bp[1], bz, 1, s * 1.3, rise(s, 40, 40.3) * (1 - rise(s, 42.8, 43.2)), -0.06, true, gate(s, 40.9, 41.2, 41.8, 42.2), 0.3);
        for (const [kd, off, y0] of [['eagle', -0.3, -0.35], ['shark', 0.3, -0.2]]) {
          const f = phase(s, 40.4 + off * 2, 43.4);
          if (f > 0 && f < 1) beast(c, kd, lerp(off * X * 2.4, vp[0], f), lerp(Y * y0, vp[1] - 40, f), lerp(1, 0.05, f) * U * 0.9, off > 0 ? -1 : 1, s, 1);
        }
        const flash = gate(s, smash, smash + 0.05, smash + 0.2, smash + 0.9);
        if (flash > 0) { glow(c, 0, wallY - 50, 400, ember, flash); roarRing(c, 0, wallY - 50, 100 + 500 * phase(s, smash, smash + 1), flash); }
        // Shards of horn fly out of the break and at the camera, growing as they come.
        const sh = [];
        for (let i = 0; i < 60; i++) {
          const f = s - smash - 0.08 * noise(i + 1200);
          if (f <= 0 || f > 1.8) continue;
          const z = lerp(1, 0.08, pow(f / 1.8, 0.8) * (0.6 + 0.4 * noise(i + 1201)));
          if (z < 0.1) continue;
          const a = noise(i + 1202) * tau, r = 40 + 220 * noise(i + 1203);
          sh.push([z, (cos(a) * r * f) / z, wallY - 50 + (sin(a) * r * 0.7 * f + 120 * f * f) / z, i, f]);
        }
        sh.sort((a, b) => b[0] - a[0]);
        for (const [z, x, y, i, f] of sh) {
          c.save(); c.globalAlpha *= min(1, (1.8 - f) * 2); pose(c, x, y, 0.45 / z, f * 7 + i);
          poly(c, [[-14, -6], [18, -2], [-8, 9]], fade(c, -14, -6, 18, 9, '#fffaf0', bone, '#a8946a'), boneEdge, 2); c.restore(); c.restore();
        }
        const v = phase(s, smash + 0.2, 43.4), behind = [bp[0] - 150 * bz, bp[1] - 60 * bz];
        const vzz = through > 0 ? vz0 * lerp(1, 0.05, v) : vz0 * lerp(1.2, 1, u2);
        at = sides.map((d, j) => {
          const p = v > 0 ? mix([d * 70 * U, wallY - 60], vp, ease(v)) : [behind[0] + d * 70 * U, behind[1] - j * 20];
          return [p[0] + (v > 0 ? d * 70 * U * (1 - v) : 0), p[1], vzz, 0.1 * sin(s * 3 + j), rise(s, 39, 39.8) * (1 - rise(s, 43.2, 43.8))];
        });
      }
      at.forEach((v, j) => {
        place(vents[j], ...v);
        if (glowVent[j] > 0) glow(c, v[0], v[1], 90 * v[2] / vz0, '#ffffff', glowVent[j] * 0.8);
      });
      cover(c, X, Y, gate(s, 7.8, 8.3, 8.5, 9.1), '#ffffff', 380);
      cover(c, X, Y, gate(s, 12.5, 12.9, 13.1, 13.6), '#ffffff', 382);
      cover(c, X, Y, gate(s, 18, 18.4, 18.6, 19.1), '#ffe6c8', 384);
      cover(c, X, Y, gate(s, 22.6, 22.95, 23.05, 23.5), '#ffffff', 386);
      cover(c, X, Y, gate(s, 28.4, 28.9, 29.1, 29.6), '#8c8676', 388);
      cover(c, X, Y, gate(s, 33.5, 33.9, 34.1, 34.6), '#5c554b', 390);
      cover(c, X, Y, gate(s, 38.6, 38.9, 39.1, 39.6), '#8c8676', 392);
      if (s < 1.3) box(c, -X, -Y, 2 * X, 2 * Y, rgba('#eef6ff', 1 - rise(s, 0, 1.3)));
      if (s > 44.6) box(c, -X, -Y, 2 * X, 2 * Y, rgba('#0c0a08', rise(s, 44.6, 46)));
    }, () => { for (const p of pieces) p.style.visibility = ''; });
    return job.stop;
  }

  // ---- Act 3: The First Roar. The bay becomes the team's stone hall, built in depth: columns marching back to a
  // carved lion, a polished floor that mirrors them, a skylight with the island in it. The Org's shadow and smog
  // pour in; the five circle the robot, in front of it and behind; the vents lock in, its breath runs across the
  // floor, it roars, the shadow tears, the island lifts, the five become the key's lion face, light floods the roof,
  // something far off answers, and the carving's eyes open. ----
  // The lion carved into the hall's back wall, drawn once in stone and once in gold lines when it glows.
  function reliefLion(c, cy, stroke, w, fillMane, fillFace) {
    for (let j = 0; j < 20; j++) {
      const a = j / 20 * tau;
      const pts = [polar(0, cy, a - 0.17, 190), polar(0, cy, a - 0.05, 300), polar(0, cy, a + 0.09, 322), polar(0, cy, a + 0.17, 196)];
      if (fillMane) poly(c, pts, fade(c, ...pts[0], ...pts[2], tint(fillMane, '#ffffff', 0.12), j % 2 ? fillMane : tint(fillMane, '#000000', 0.18), tint(fillMane, '#000000', 0.4)), stroke, w);
      else line(c, [...pts, pts[0]], stroke, w);
    }
    const face = [[-120, cy - 110], [0, cy - 140], [120, cy - 110], [150, cy - 10], [100, cy + 120], [0, cy + 170], [-100, cy + 120], [-150, cy - 10]];
    smooth(c, face);
    if (fillFace) { c.fillStyle = fade(c, -80, cy - 140, 80, cy + 170, tint(fillFace, '#ffffff', 0.14), fillFace, tint(fillFace, '#000000', 0.35)); c.fill(); }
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
  // A carved column from its foot at (x, yb) up to yt, w wide, with a fluted shaft, capital and base.
  function column(c, x, yt, yb, w, dim, lit) {
    const h = yb - yt;
    box(c, x - w * 0.62, yb - h * 0.05, w * 1.24, h * 0.05, fade(c, x - w, 0, x + w, 0, tint('#8a7a62', '#000000', dim), tint('#b8a584', '#000000', dim), tint('#4a3f30', '#000000', dim)));
    box(c, x - w / 2, yt + h * 0.06, w, h * 0.9, fade(c, x - w / 2, 0, x + w / 2, 0, tint('#6e604c', '#000000', dim), tint('#a8957a', '#000000', dim), tint('#5a4d3c', '#000000', dim), tint('#2e261c', '#000000', dim)));
    for (let j = 1; j < 5; j++) line(c, [[x - w / 2 + w * j / 5, yt + h * 0.07], [x - w / 2 + w * j / 5, yb - h * 0.06]], rgba('#2a2118', 0.5 * (1 - dim)), max(1, w * 0.04));
    line(c, [[x - w * 0.3, yt + h * 0.07], [x - w * 0.3, yb - h * 0.06]], rgba('#f4e2b8', 0.35 * (1 - dim) + 0.3 * lit), max(1, w * 0.05));
    box(c, x - w * 0.66, yt, w * 1.32, h * 0.06, fade(c, x - w, 0, x + w, 0, tint('#8a7a62', '#000000', dim), tint('#c8b48e', '#000000', dim), tint('#4a3f30', '#000000', dim)));
    for (const d of sides) disc(c, x + d * w * 0.5, yt + h * 0.06, w * 0.16, tint('#9a876a', '#000000', dim));
  }
  // A flame in a stone bowl, at scale k, in its colour.
  function brazier(c, x, y, k, col, t, on, i) {
    if (k <= 0) return;
    poly(c, [[x - 30 * k, y], [x + 30 * k, y], [x + 18 * k, y + 20 * k], [x - 18 * k, y + 20 * k]], fade(c, x - 30 * k, 0, x + 30 * k, 0, '#8a7a62', '#c8b48e', '#4a3f30'), '#2a2118', max(1, 2 * k));
    if (on <= 0) return;
    glow(c, x, y - 20 * k, 140 * k, col, 0.55 * on);
    for (let j = 0; j < 3; j++) {
      const h = (46 - j * 10) * k * on * (0.85 + 0.15 * sin(t * 11 + j * 2 + i)), w = (18 - j * 4) * k;
      c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * 0.6, y - h * 0.6, x + 4 * k * sin(t * 7 + j + i), y - h);
      c.quadraticCurveTo(x + w * 0.6, y - h * 0.6, x + w, y); c.closePath();
      c.fillStyle = [tint(col, '#000000', 0.15), col, '#fffbe6'][j]; c.fill();
    }
  }
  // Something on a far ridge, colourless, its head up, as if it howls; it is never clear what it is.
  function farOne(c, x, y, k, howl) {
    pose(c, x, y, k);
    const body = '#17171b';
    c.beginPath(); c.ellipse(0, -40, 70, 26, -0.08, 0, tau); c.fillStyle = body; c.fill();
    for (const lx of [-50, -30, 34, 54]) poly(c, [[lx - 7, -30], [lx + 7, -30], [lx + 5, 0], [lx - 5, 0]], body);
    c.save(); c.translate(56, -52); c.rotate(-0.9 - 0.25 * howl);
    poly(c, [[-12, 8], [12, 8], [10, -46], [-10, -46]], body);
    poly(c, [[-14, -40], [14, -40], [24, -78], [-4, -80]], body);
    for (const d of [-1, 1]) poly(c, [[d * 6 - 4, -70], [d * 14, -104], [d * 6 + 6, -72]], body);
    c.restore();
    for (let j = 0; j < 6; j++) poly(c, [[-40 + j * 14, -62], [-34 + j * 14, -86 - 6 * (j % 2)], [-28 + j * 14, -62]], body);
    poly(c, [[-68, -44], [-108, -66], [-104, -54], [-70, -36]], body);
    c.restore();
  }

  async function land({ robot }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc, vents = ventPair(sc);
    const frame = vector(root.SentaiRobot.render(21), -200, -223, 400, 560);
    const key = vector(root.SentaiKeys.renderKey('gaoranger', 'after'), -120, -106, 240, 545);
    const kz = 0.42, keyAt = [-min(X - 110, 380), -Y + 230], face = [keyAt[0], keyAt[1] + 18 * kz];
    const leave = i => 26 + i * 0.55, home = i => leave(i) + 1.6;
    // The hall: a vanishing point, floor, ceiling and walls in depth; the robot stands at depth 1.
    const vp = [0, -Y * 0.06], Hf = 377 - vp[1], Hc = Y * 1.17, zb = 1.7, Ws = X * 1.05, Wc = X * 0.62;
    const P = (wx, wy, wz) => [vp[0] + wx / wz, vp[1] + wy / wz, 1 / wz];
    const fY = z => vp[1] + Hf / z, cY = z => vp[1] - Hc / z;
    const S = min(1.15, X / 420, (Y - 150) / 330), cy = -150 + 40 * S;
    const o = [0, cY(1.35)], orx = min(X * 0.42, 330), ory = (Hc / 1.15 - Hc / 1.6) / 2;
    const cols = [0.7, 1, 1.3, 1.55];
    await shoot(46000, (b, c, t) => {
      const fadeOut = rise(t, 41.5, 46), show = 1 - fadeOut;
      b.globalAlpha = c.globalAlpha = show;
      const z = lerp(1, m.a / k, fadeOut), x = lerp(0, (m.e + 200 * m.a) / k - X, fadeOut), y = lerp(40, (m.f + 223 * m.d) / k - Y, fadeOut);
      const chest = [x, y - 59 * z], feet = fY(1);
      const roar1 = phase(t, 20.2, 23.6), roar2 = phase(t, 21.1, 24.6), R = hypot(X, Y) * 1.4;
      const sink = clamp(0.1 + 0.8 * rise(t, 6, 14) - 0.9 * rise(t, 20.6, 25.5), 0, 1);
      const sun = rise(t, 30.5, 33) + 0.4 * rise(t, 22, 25), carve = gate(t, 20.4, 21.2, 24, 27) + 0.4 * rise(t, 30.5, 33);
      const fire = i => rise(t, 1 + i * 0.6, 1.6 + i * 0.6) * (1 - 0.55 * rise(t, 8, 12) * (1 - rise(t, 21, 23)));
      const dim = 0.35 * (1 - rise(t, 0.5, 4)) + 0.3 * sink;

      // Back wall, with its blocks and the carved lion; the Org's shadow climbs it.
      const bw = Ws / zb, top = cY(zb), base = fY(zb);
      box(b, -X, -Y, 2 * X, 2 * Y, '#120f0c');
      box(b, -bw, top, 2 * bw, base - top, fade(b, 0, top, 0, base, tint('#4a4034', '#000000', dim), tint('#3a3128', '#000000', dim), tint('#221c16', '#000000', dim)));
      for (let r = 0; r * 46 < base - top; r++) {
        const yy = base - r * 46;
        line(b, [[-bw, yy], [bw, yy]], '#1a150f', 3);
        for (let xx = -bw + (r % 2 ? 60 : 0); xx < bw; xx += 120) line(b, [[xx, yy], [xx, yy - 46]], '#1a150f', 3);
      }
      pose(b, 0, cy, S);
      glow(b, 0, 0, 380, gold, 0.25 * carve);
      reliefLion(b, 0, '#15110c', 6, tint('#4a4034', '#000000', dim * 0.6), tint('#55493a', '#000000', dim * 0.6));
      if (carve > 0) reliefLion(b, 0, rgba(gold, min(1, carve)), 3);
      const eyes = rise(t, 38.6, 40.6);
      if (eyes > 0) for (const d of sides) { glow(b, d * 61, -36, 70, red, eyes); glow(b, d * 61, -36, 26, '#fff2c0', eyes); }
      b.restore();
      const shade = rise(t, 6, 11) * (1 - rise(t, 20.6, 22.8)), rip = rise(t, 20.4, 22.8);
      if (shade > 0) {
        const ss = (1 + 0.5 * rise(t, 6, 12)) * min(X, Y) / 300;
        for (const d of sides) {
          b.save(); b.beginPath(); b.rect(d < 0 ? -bw : 0, top, bw, base - top); b.clip();
          b.globalAlpha *= 0.6 * shade;
          pose(b, d * rip * 160, -Y * 0.1 + rip * 60 + (1 - rise(t, 6, 11)) * 300, ss, d * rip * 0.2);
          path(b, orgHead, '#08050a');
          horn(b, -44, -104, 84, -2.15, 24, -0.35); horn(b, 44, -104, 84, -0.99, 24, 0.35);
          if (shade > 0.5) for (const e of sides) glow(b, e * 34, -60, 16, orgEye, (shade - 0.5) * 2 * (1 - rip));
          b.restore(); b.restore();
        }
      }
      // Ceiling with the skylight; side walls with an arch on each side.
      poly(b, [P(-Ws, -Hc, 0.3), P(Ws, -Hc, 0.3), P(Ws, -Hc, zb), P(-Ws, -Hc, zb)], fade(b, 0, -Y, 0, top, '#0e0b08', tint('#2e2720', '#000000', dim)));
      for (let n = 0; n < 7; n++) { const zz = lerp(0.5, zb, n / 6); line(b, [P(-Ws, -Hc, zz), P(Ws, -Hc, zz)], '#0a0806', max(2, 10 / zz)); }
      // The skylight: sky, the island, a far ridge, and what stands on it.
      b.save(); b.beginPath(); b.ellipse(o[0], o[1], orx, ory, 0, 0, tau); b.clip();
      box(b, o[0] - orx, o[1] - ory, 2 * orx, 2 * ory, fade(b, 0, o[1] - ory, 0, o[1] + ory, tint('#3f8ee0', '#6b5f50', sink), tint('#cfe9ff', '#a8987a', sink), tint('#fff1cc', '#b9a88a', sink)));
      for (let i = 0; i < 4; i++) cloud(b, o[0] - orx + frac(noise(i + 1300) + t * 0.01) * 2 * orx, o[1] - ory * 0.4 + i * 8, 0.22, '#ffffff', '#d4e4f2');
      const drift = rise(t, 38, 41);
      island(b, o[0] + lerp(-orx * 0.35, orx * 0.45, drift), o[1] - ory * 0.1 + ory * 0.9 * sink, 0.2 + 0.06 * sink, t, sun, 1);
      poly(b, [[o[0] - orx, o[1] + ory], [o[0] - orx, o[1] + ory * 0.6], [o[0] - orx * 0.4, o[1] + ory * 0.48], [o[0] + orx * 0.2, o[1] + ory * 0.66], [o[0] + orx * 0.55, o[1] + ory * 0.42], [o[0] + orx, o[1] + ory * 0.58], [o[0] + orx, o[1] + ory]], tint('#3a4a5a', '#3a3128', sink));
      const fo = rise(t, 34, 35);
      if (fo > 0) {
        b.save(); b.globalAlpha *= fo;
        farOne(b, o[0] + orx * 0.55, o[1] + ory * 0.5, min(0.5, ory / 150), gate(t, 34.8, 35.3, 37.2, 38));
        b.restore();
      }
      b.restore();
      c.save(); c.beginPath(); c.ellipse(o[0], o[1], orx, ory, 0, 0, tau); c.lineWidth = 22; c.strokeStyle = fade(c, 0, o[1] - ory, 0, o[1] + ory, '#6e604c', '#3a3128'); c.stroke(); c.restore();
      for (const [t0, a] of [[35, 0.5], [35.9, 0.3], [36.8, 0.2]]) {
        const u = phase(t, t0, t0 + 3.4);
        if (u > 0 && u < 1) for (const rr of [1, 0.8]) ring(c, o[0] + orx * 0.6, o[1] + ory * 0.1, 10 + u * X * 1.2 * rr, rgba(glint, a * (1 - u) * rr), 3);
      }
      for (const d of sides) {
        poly(b, [P(d * Ws, -Hc, 0.3), P(d * Ws, -Hc, zb), P(d * Ws, Hf, zb), P(d * Ws, Hf, 0.3)], fade(b, d * X, 0, d * bw, 0, '#0c0a08', tint('#2e2720', '#000000', dim)));
        const a1 = 1.08, a2 = 1.45, at = -Hc * 0.45;
        const arch = [P(d * Ws, Hf, a1), P(d * Ws, at, a1), P(d * Ws, at - 120, (a1 + a2) / 2), P(d * Ws, at, a2), P(d * Ws, Hf, a2)];
        poly(b, arch, fade(b, 0, arch[2][1], 0, arch[0][1], tint('#9cc8ee', '#6b5f50', sink), tint('#e6d6b0', '#8c7f68', sink)));
        line(b, arch, '#4a4034', 8);
      }
      // The floor: polished stone in tiles, which mirrors what stands on it.
      poly(b, [P(-Ws, Hf, 0.3), P(Ws, Hf, 0.3), P(Ws, Hf, zb), P(-Ws, Hf, zb)], fade(b, 0, base, 0, Y, '#2a231c', '#3d3329', '#1a150f'));
      for (let n = -8; n <= 8; n++) line(b, [P(n * Ws / 8, Hf, zb), P(n * Ws / 8, Hf, 0.3)], '#15110c', 2);
      for (let n = 0; n < 9; n++) { const zz = lerp(0.35, zb, pow(n / 8, 0.8)); line(b, [P(-Ws, Hf, zz), P(Ws, Hf, zz)], '#15110c', 2); }
      b.save(); b.beginPath(); b.rect(-X, base, 2 * X, Y - base); b.clip();
      b.globalAlpha *= 0.22;
      pose(b, 0, 2 * base, 1); b.scale(1, -1);
      box(b, -bw, base - (base - top) * 0.7, 2 * bw, (base - top) * 0.7, fade(b, 0, base - 300, 0, base, '#00000000', '#5a4d3c'));
      b.restore(); b.restore();
      // God rays from the skylight, and the dust in them.
      const beam = 0.25 + 0.6 * sun * (1 - sink * 0.7);
      for (let i = 0; i < 6; i++) {
        const u0 = (i + 0.5) / 6 - 0.5, sp = 0.05 + 0.03 * noise(i + 1310);
        poly(b, [[o[0] + u0 * orx * 1.6 - sp * orx, o[1] + ory * 0.5], [o[0] + u0 * orx * 1.6 + sp * orx, o[1] + ory * 0.5], [u0 * X * 1.3 + sp * X * 2, feet + 20], [u0 * X * 1.3 - sp * X * 2, feet + 20]],
          fade(b, 0, o[1], 0, feet, rgba('#fff2c0', beam * (0.18 + 0.1 * sin(t * 0.7 + i))), rgba('#fff2c0', beam * 0.05)));
      }
      for (let i = 0; i < 60; i++) {
        const q = frac(noise(i + 1320) + t * 0.03 * (0.5 + noise(i + 1321)));
        disc(b, (noise(i + 1322) - 0.5) * X * 1.4 + 20 * sin(t * 0.5 + i), lerp(o[1] + 30, feet, q), 1.5 + 2 * noise(i + 1323), rgba(ember, (0.25 + 0.5 * beam) * sin(q * PI)));
      }
      // Columns and their fires, far to near; the nearest pair stands in front of the robot.
      for (const zz of [...cols].reverse()) for (const d of sides) {
        const ctx = zz < 0.95 ? c : b, foot = P(d * Wc, Hf, zz), head = P(d * Wc, -Hc * 0.9, zz), w = 120 / zz, i = cols.indexOf(zz) * 2 + (d > 0);
        ctx.save(); ctx.beginPath(); ctx.rect(-X, foot[1], 2 * X, Y); ctx.clip(); ctx.globalAlpha *= 0.2;
        box(ctx, foot[0] - w / 2, foot[1], w, (foot[1] - head[1]) * 0.5, fade(ctx, 0, foot[1], 0, foot[1] + (foot[1] - head[1]) * 0.5, '#a8957a', '#a8957a00'));
        ctx.restore();
        column(ctx, foot[0], head[1], foot[1], w, dim * (zz > 1.2 ? 1 : 0.7), sun);
        brazier(ctx, foot[0], lerp(foot[1], head[1], 0.62), 1 / zz, lights[i % 5], t, fire(i % 5), i);
      }
      // Smog rolls in through the arches and down from the roof; the roar blows it out.
      const pour = rise(t, 6, 10) * (1 - roar1);
      for (let i = 0; i < 26 && pour > 0; i++) {
        const d = i % 2 ? 1 : -1, q = frac(noise(i + 1330) + (t - 6) * 0.08);
        const wz = lerp(1.25, 0.9, noise(i + 1331)), p = P(d * Ws * lerp(1, 0.25, q), Hf - 60 - 200 * q * noise(i + 1332), wz);
        const dd = hypot(p[0] - chest[0], p[1] - chest[1]), out = roar1 > 0 && dd < roar1 * R ? 0 : 1;
        billow(b, p[0], p[1], 90 * p[2], i % 3 ? smogC : smogDark, 0.6 * pour * out * min(1, q * 4));
      }
      for (let i = 0; i < 12 && pour > 0; i++) {
        const q = frac(noise(i + 1340) + t * 0.18), p = [o[0] + (noise(i + 1341) - 0.5) * orx * 1.4, lerp(o[1], feet, q)];
        glow(b, p[0], p[1], 150, i % 2 ? smogC : smogDark, 0.5 * pour);
      }
      smog(b, X, Y, t, 0.35 * rise(t, 7, 13), roar1 > 0 ? [...chest, roar2 > 0 ? roar2 * R : roar1 * R * 0.6] : null);

      place(frame, x, y, z, 0, show);

      // The five circle the robot in depth: behind it on the back canvas, in front on the front one.
      const orbit = i => {
        const th = (t - 7) * 0.62 + i * tau / 5, enter = rise(t, 7 + i * 0.35, 8.8 + i * 0.35);
        const fly = kinds[i] === 'eagle' || kinds[i] === 'shark';
        const wx = Wc * 0.82 * cos(th) * lerp(2.2, 1, enter), wz = 1 + 0.34 * sin(th) * lerp(1.6, 1, enter);
        const p = P(wx, fly ? Hf - 430 - 40 * sin(t * 1.5 + i) : Hf, wz), kk = U3 * p[2] * (fly ? 1 : 1.05);
        return { p, kk, wz, fly, dir: -sin(th) >= 0 ? 1 : -1, enter, floor: fY(wz), th };
      };
      const U3 = min(X, Y) / 640;
      for (let i = 0; i < 5; i++) {
        const kd = kinds[i];
        if (t < 7) continue;
        if (t < leave(i)) {
          const O = orbit(i), ctx = O.wz < 1 ? c : b, roar = gate(t, 20.2, 20.5, 21.6, 22.2);
          const yy = O.fly ? O.p[1] : O.p[1] - 70 * O.kk - 6 * O.kk * abs(sin(t * 8 + i));
          ctx.save(); ctx.globalAlpha *= O.enter * (O.fly ? 0.35 : 0.5); ctx.beginPath(); ctx.ellipse(O.p[0], O.floor + 4, 120 * O.kk, 20 * O.kk, 0, 0, tau); ctx.fillStyle = '#000000'; ctx.fill(); ctx.restore();
          ctx.save(); ctx.beginPath(); ctx.rect(-X, O.floor, 2 * X, Y); ctx.clip(); ctx.globalAlpha *= 0.2 * O.enter; ctx.translate(0, 2 * O.floor); ctx.scale(1, -1);
          beast(ctx, kd, O.p[0], yy, O.kk, O.dir, t, 1, 0, !O.fly);
          ctx.restore();
          beast(ctx, kd, O.p[0], yy, O.kk, O.dir, t, O.enter, 0, !O.fly, roar, 0.25 + 0.3 * roar);
          if (!O.fly && abs(sin(t * 8 + i)) < 0.15) dust(ctx, O.p[0] - O.dir * 60 * O.kk, O.floor, 50 * O.kk, 0.5, i * 13 + floor(t), '#a8957a');
        } else {
          // Five into one: each flies to the key and becomes part of its lion face.
          const O = orbit(i);
          const th = (leave(i) - 7) * 0.62 + i * tau / 5, start = P(Wc * 0.82 * cos(th), O.fly ? Hf - 430 : Hf - 70, 1 + 0.34 * sin(th));
          const u = phase(t, leave(i), home(i));
          if (u < 1) {
            const pp = curve(start, [(start[0] + face[0]) / 2, min(start[1], face[1]) - 200], face, ease(u));
            beast(c, kd, ...pp, lerp(U3 * start[2], 0.05, u), pp[0] > face[0] ? -1 : 1, t, 1 - 0.3 * u, 0, false, 0, 0.9);
            ribbon(c, [start.slice(0, 2), mix(start.slice(0, 2), pp, 0.5), pp], 16, lightOf[kd], 0.5 * (1 - u));
          }
        }
      }

      // The vents arrive, wait beside the chest, then lock in; the first breath runs across the floor; the roar.
      const slot = rise(t, 14, 16.4), breath = phase(t, 16.4, 20);
      sides.forEach((d, j) => {
        const into = [x + d * 25 * z, y - 59 * z];
        const hover = [into[0] + d * 200 * z, into[1] - 40 * z + 12 * sin(t * 2 + j)];
        let p = mix([d * (X + 160), into[1] - 220], hover, rise(t, 0.5, 5.5));
        p = mix(p, into, slot);
        place(vents[j], ...p, lerp(1.5, 1, slot) * z, (1 - slot) * 0.12 * d * sin(t * 1.5), show * rise(t, 0.4, 1.2));
      });
      if (breath > 0 && breath < 1) {
        for (let i = 0; i < 70; i++) {
          const q = frac(noise(i + 410) + breath * 1.6);
          const from = [(noise(i + 411) - 0.5) * 2 * X, (noise(i + 412) - 0.5) * 2 * Y];
          const p = mix(from, [chest[0] + (i % 2 ? 25 : -25) * z, chest[1]], ease(q));
          disc(c, ...p, 4 + 4 * (1 - q), rgba(mist, 0.7 * sin(q * PI) * gate(breath, 0, 0.1, 0.85, 1)));
        }
      }
      for (const [t0, col] of [[18.6, mist], [19.1, gold]]) {
        const u = phase(t, t0, t0 + 2.6);
        if (u <= 0 || u >= 1) continue;
        const pts = [];
        for (let j = 0; j <= 48; j++) { const a = j / 48 * tau, r = 60 + u * X * 2.2; pts.push(P(r * cos(a), Hf, max(0.32, 1 + r * sin(a) / X * 0.5)).slice(0, 2)); }
        line(b, pts, rgba(col, 0.7 * (1 - u)), 6 + 10 * (1 - u));
        line(b, pts, rgba('#ffffff', 0.5 * (1 - u)), 2);
      }
      glow(c, ...chest, 120 * z, '#fff2c0', 0.8 * rise(t, 16.4, 20) * (1 - rise(t, 21, 24)) + 0.3 * rise(t, 30.5, 33));
      for (const [u, col] of [[roar1, ember], [roar2, red]]) if (u > 0 && u < 1) roarRing(c, ...chest, u * R, 1 - u, col);
      if (roar1 > 0 && roar1 < 1) {
        for (let i = 0; i < 40; i++) {
          const d = i % 2 ? 1 : -1, f = frac(noise(i + 420) + roar1 * 2), a = (noise(i + 421) - 0.5) * 1.2;
          disc(c, chest[0] + d * (25 * z + cos(a) * f * 320), chest[1] + sin(a) * f * 240, 10 * (1 - f) + 2, rgba(mist, 0.6 * (1 - f)));
        }
        for (let i = 0; i < 20; i++) {
          const f = phase(t, 20.4 + 0.04 * i, 22.4), a = noise(i + 1350) * tau;
          if (f > 0 && f < 1) disc(c, cos(a) * f * X * 0.8, top + 40 + f * f * 500 + sin(a) * 40, 4, rgba('#8a7a62', 1 - f));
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
      // Light floods in through the roof.
      if (sun > 0.4) glow(c, o[0], o[1] + ory, orx * 1.4, '#fff2c0', 0.4 * (sun - 0.4));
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
