// Flashman — The Star in the Glass
// The key winds an old toy kaleidoscope, and every turn of the tube is one age in the life of a star. Five pieces of
// coloured glass live around it, far apart, each worn by its own world. When the star is too big for the toy its mirrors
// fall open, and the shapes the five worlds left on the glass are what lets the five fit together again.
// One clock T runs through the three acts (0 to 202 s). Up to the burst only one wedge of the picture is ever painted; the
// kit's kaleido() reflects it sixteen times. After the burst nothing is mirrored any more.
(function (root) {
  'use strict';
  const kit = root.SentaiKeyTurnKit, { themes, lerp, clamp, pageLayer, svgEl } = kit;
  const { tau, phase, ease, rise, gate, noise, frac, line, poly, disc, fade, glow, rgba, light, deep, theatre, space, model } = kit.canvas;
  const { turn: spun, mats, mat, block, lathe, join, move, texture, lamps, beams, draw, faces, paint: paintAll, spill, slab, fbm, globe, kaleido, solidsOf, robot, robotLook, vec } = model;
  const { sin, cos, PI, hypot, abs, max, min, floor, atan2, pow, sqrt, exp } = Math, { add, sub, dot, cross, norm, app, mul } = vec, blend = kit.mix;
  const white = '#ffffff', black = '#000000', violet = '#554693', cream = '#ffe08a', ink = '#06030f';
  const RED = '#ff3b2f', GREEN = '#2fbf5a', BLUE = '#2f86ff', YELLOW = '#ffd23a', PINK = '#ff5fa8', FIVE = [RED, GREEN, BLUE, YELLOW, PINK];
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const add2 = (c, f) => { c.save(); c.globalCompositeOperation = 'lighter'; f(); c.restore(); };
  // A value that eases from key to key: keysOf([[t, v], ...])(t).
  const keysOf = k => t => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) return lerp(k[i - 1][1], k[i][1], ease(phase(t, k[i - 1][0], k[i][0]))); return k[k.length - 1][1]; };

  // ---- The clock. ----
  const ACT2 = 50, ACT3 = 126, END = 202, TURN = 3; // TURN: how long a turn of the tube takes
  const LOOK = 12.6; // the eyepiece fills the window
  const WORLD = [58, 64, 70, 76, 82], FALSE = 107.4; // the five worlds close up; the false alarm
  const DARK = 126, CRACK = 130.5, OPEN = 135.5, WIDE = 141.5; // act 3: the last ember, the mirrors crack, fall open, are gone
  const LOCK = [155.2, 159.4, 163.4], BUILD = 165, ARMS = 172, SEAT = 180.6, FLOOR = 181.5, REST = 189.2, STILL = 193.6, HOME = 196.6;

  // ---- Pictures worked out pixel by pixel, a few rows a frame while the first act is quiet, so nothing stalls. ----
  const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  const rampOf = (...stops) => { const s = stops.map(([at, col]) => [at, rgb(col)]); return (u, o) => { let i = 1; while (i < s.length - 1 && u > s[i][0]) i++; const [a, p] = s[i - 1], [b, q] = s[i], k = clamp((u - a) / (b - a), 0, 1); for (let m = 0; m < 3; m++) o[m] = p[m] + (q[m] - p[m]) * k; }; };
  const cloudy = (seed, ramp, thick = 0.5) => (u, v, o) => { // gas folded into itself, thin at its edges
    const x = u * 3.1, y = v * 3.1, a = fbm(x, y, 3, 0, seed), b = fbm(x + 5.2, y + 1.3, 3, 0, seed), n = fbm(x + 2.7 * a, y + 2.7 * b, 5, 0, seed + 3), d = hypot(u - 0.5, v - 0.5) * 2;
    ramp(clamp(n * 1.5 - 0.25 + 0.5 * (a - 0.5), 0, 1), o); const vein = 1 - smooth(0, 0.05, abs(n - 0.52)); for (let m = 0; m < 3; m++) o[m] = min(1, o[m] + vein * 0.3 * (0.6 + o[m]));
    o[3] = smooth(1 - thick, 1.12 - thick * 0.6, n + 0.25) * (1 - smooth(0.45, 1, d));
  };
  const globeMap = (seed, ramp, f = [6, 3]) => (u, v, o) => { const x = u * f[0], y = v * f[1], a = fbm(x, y, 3, f[0], seed); ramp(clamp(fbm(x + 0, y + 1.4 * a, 5, f[0], seed + 4) * 1.6 - 0.3, 0, 1), o); };
  const BAKES = {
    gasViolet: [300, 300, () => cloudy(3, rampOf([0, '#1a0c3a'], [0.35, '#5a2f9c'], [0.62, '#c060c8'], [0.85, '#ff9ac0'], [1, '#ffe6d8']))],
    gasBlue: [300, 300, () => cloudy(41, rampOf([0, '#06122e'], [0.4, '#1b57a8'], [0.68, '#3fb4d8'], [1, '#d8fbff']))],
    gasGold: [300, 300, () => cloudy(77, rampOf([0, '#3a1010'], [0.4, '#b0482a'], [0.7, '#ffae5a'], [1, '#fff2c8']), 0.42)],
    molten: [340, 340, () => { const heat = rampOf([0, '#2a0204'], [0.2, '#8a1404'], [0.45, '#e2480c'], [0.72, '#ff9428'], [1, '#ffeeb0']); return (u, v, o) => { // boiling cells: bright in the middle, dark lanes between them
      const x = u * 19 + 1.7 * fbm(u * 9, v * 9, 3, 0, 9), y = v * 19 + 1.7 * fbm(u * 9 + 9, v * 9, 3, 0, 15), xi = floor(x), yi = floor(y); let a = 9, b = 9, id = 0;
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const n = (xi + i) * 57 + (yi + j) * 131, d = hypot(xi + i + 0.15 + 0.7 * noise(n) - x, yi + j + 0.15 + 0.7 * noise(n + 0.5) - y); if (d < a) { b = a; a = d; id = n; } else if (d < b) b = d; }
      heat(clamp(smooth(0, 0.34, b - a) * (0.5 + 0.3 * noise(id + 2)) + 0.4 * (1 - a) * (0.4 + fbm(u * 40, v * 40, 2, 0, 4)) - 0.08, 0, 1), o); }; }],
    remnant: [400, 400, () => remnant(5)], remnant2: [360, 360, () => remnant(58)],
    ball0: [128, 64, () => globeMap(2, rampOf([0, '#5a1408'], [0.45, '#c8461c'], [0.75, '#f08a48'], [1, '#ffd0a0']))],
    ball1: [128, 64, () => globeMap(12, rampOf([0, '#0c1c14'], [0.4, '#2c5a3a'], [0.7, '#6f9a6a'], [1, '#c8dcb8']), [10, 5])],
    ball2: [128, 64, () => globeMap(22, rampOf([0, '#0c2348'], [0.4, '#3a6ab0'], [0.7, '#c0a878'], [1, '#f0e2c0']))],
    ball3: [128, 64, () => globeMap(32, rampOf([0, '#4a8aa8'], [0.4, '#a8dcec'], [0.75, '#f0f8f4'], [1, '#ffffff']), [8, 5])],
    ball4: [128, 64, () => (u, v, o) => { const b = fbm(v * 9 + 0.5 * fbm(u * 6, v * 5, 3, 6, 3), 1.5, 3, 0, 8); rampOf([0, '#3a0a34'], [0.45, '#a02a72'], [0.75, '#f078b0'], [1, '#ffd0e4'])(clamp(b * 1.7 - 0.35, 0, 1), o); }]
  };
  // What a burst star leaves: a ragged shell of threads round a brighter middle, in the five colours.
  function remnant(seed) {
    const hues = [[0.95, 0.32, 0.22], [1, 0.72, 0.3], [0.35, 0.78, 0.55], [0.3, 0.6, 1], [1, 0.42, 0.72]];
    return (u, v, o) => {
      const x = u * 2 - 1, y = v * 2 - 1, r = hypot(x, y), a = atan2(y, x), wx = fbm(x * 2.6 + 9, y * 2.6 + 9, 3, 0, seed), wy = fbm(x * 2.6 + 19, y * 2.6 + 3, 3, 0, seed);
      const n = fbm(x * 5 + 3 * wx + 20, y * 5 + 3 * wy + 20, 5, 0, seed + 7), thread = pow(1 - smooth(0, 0.11, abs(n - 0.5)), 2), rr = r + 0.3 * (wx - 0.5);
      const shell = smooth(0.42, 0.74, rr) * (1 - smooth(0.78, 0.98, rr)), body = (1 - smooth(0.1, 0.92, rr)) * 0.34, k = ((a / tau + 1 + 0.35 * wy + r * 0.3) % 1) * 5, i = floor(k), f = smooth(0.2, 0.8, k - i), p = hues[i % 5], q = hues[(i + 1) % 5];
      const l = thread * (0.4 + 0.7 * shell) + shell * 0.5 * smooth(0.4, 0.75, n) + body * 0.8 * smooth(0.3, 0.8, n);
      for (let m = 0; m < 3; m++) o[m] = min(1, lerp(p[m], q[m], f) * (0.5 + 0.6 * l) + 0.34 * thread * thread * shell + body * [0.5, 0.25, 0.12][m]);
      o[3] = clamp(l, 0, 1) * (1 - smooth(0.86, 1, r));
    };
  }
  const baked = {};
  function bake(name, rows = 1e9) { // works out some more rows; true once the picture is whole
    let q = baked[name];
    if (!q) { const [w, h, f] = BAKES[name], pic = texture(w, h, () => {}), c = pic.getContext('2d'); q = baked[name] = { pic, c, w, h, f: f(), im: c.createImageData(w, h), y: 0 }; }
    if (q.y >= q.h) return true;
    const o = [0, 0, 0, 1], D = q.im.data, stop = min(q.h, q.y + rows);
    for (let k = q.y * q.w * 4; q.y < stop; q.y++) for (let i = 0; i < q.w; i++, k += 4) { o[3] = 1; q.f((i + 0.5) / q.w, (q.y + 0.5) / q.h, o); for (let m = 0; m < 4; m++) D[k + m] = clamp(o[m], 0, 1) * 255; }
    if (q.y >= q.h) { q.c.putImageData(q.im, 0, 0); q.im = null; return true; }
    return false;
  }
  const pic = name => { bake(name); return baked[name].pic; };
  const made = {}, once = (k, f) => made[k] ||= f();

  // ---- The five pieces. Raw, they are five slices of one round pane. Worn, each cut edge has the mark of the world it
  // lived on: ironed smooth by heat, chipped by rock, bitten by sand, stepped like ice, bulged under its own weight. The
  // piece next to it was worn by the same years, so the two edges still match, and the five together are an eight-pointed star. ----
  const CUTS = [-PI / 2 - 0.62, -PI / 2 + 0.62, -PI / 2 + 1.92, -PI / 2 + 3.12, -PI / 2 + 4.4], HUB = [2, 1];
  const starEdge = a => { const u = abs(frac((a + PI / 2) / (tau / 8) + 0.5) - 0.5) * 2, t = u * tau / 16, R = 104, r = 57, w = tau / 16; return R * r * sin(w) / (r * sin(w - t) + R * sin(t)); }; // how far out the star's outline is in direction a
  const wearOf = [u => 7 * sin(PI * u), u => [0, 7, -5, 8, -7, 4, 0][floor(u * 6 + 1e-6)], u => 5 - 10 * abs(sin(u * PI * 3.5)), u => (floor(u * 7 + 1e-6) % 2 ? 5.5 : -3.5) * (u > 0 && u < 1 ? 1 : 0), u => -12 * pow(sin(PI * u), 1.4)];
  const STEPS = [10, 6, 21, 14, 12];
  const cutLine = i => { // one cut from the hub to the rim: [raw, worn] points
    const a = CUTS[i % 5], out = [], n = STEPS[i % 5], q = r => [HUB[0] + (r * cos(a) - HUB[0]), HUB[1] + (r * sin(a) - HUB[1])], e = q(starEdge(a)), e0 = q(80), side = [-sin(a), cos(a)];
    for (let j = 0; j <= n; j++) for (const u of i % 5 === 3 && j && j < n ? [j / n - 1e-4, j / n + 1e-4] : [j / n]) { const w = j && j < n ? wearOf[i % 5](u) : 0; out.push([[lerp(HUB[0], e0[0], u), lerp(HUB[1], e0[1], u)], [lerp(HUB[0], e[0], u) + side[0] * w, lerp(HUB[1], e[1], u) + side[1] * w]]); }
    return out;
  };
  const GEMS = FIVE.map((col, i) => {
    const a = CUTS[i], b = i < 4 ? CUTS[i + 1] : CUTS[0] + tau, rim = []; let k = 1; // the rim, with the star's points and hollows kept
    const at = new Set(Array.from({ length: 7 }, (_, j) => lerp(a, b, (j + 1) / 8))); for (let m = -8; m < 24; m++) { const t = -PI / 2 + m * tau / 16; if (t > a + 0.04 && t < b - 0.04) { for (const v of at) if (abs(v - t) < 0.09) at.delete(v); at.add(t); } }
    for (const t of [...at].sort((p, q) => p - q)) { const r = starEdge(t), r0 = 80 + (k++ % 2 ? 1.6 : -1.6); rim.push([[r0 * cos(t), r0 * sin(t)], [r * cos(t), r * sin(t)]]); }
    const pts = [...cutLine(i), ...rim, ...cutLine(i + 1).reverse().slice(0, -1)], home = [0, 1].map(d => pts.reduce((s, p) => s + p[1][d] / pts.length, 0));
    return { col, home, pts: pts.map(p => p.map(q => [q[0] - home[0], q[1] - home[1]])) };
  });
  const LAMP = norm([-0.45, -0.72, -0.62]), LAMP2 = norm([0.7, 0.35, -0.5]);
  // How a pane with normal n takes the light: [how lit it is, how much it glints].
  const taken = n => { const s = n[2] > 0 ? -1 : 1, q = [n[0] * s, n[1] * s, n[2] * s], d = max(0, dot(q, LAMP)), h = norm([LAMP[0], LAMP[1], LAMP[2] - 1]), g = norm([LAMP2[0], LAMP2[1], LAMP2[2] - 1]); return [0.22 + 0.78 * d + 0.2 * max(0, dot(q, LAMP2)), pow(max(0, dot(q, h)), 38) + 0.5 * pow(max(0, dot(q, g)), 26)]; };
  // Piece i. o: { at, R (its turn), s, wear 0-1, P (a camera; without one, stage units with y down and z away), a, hot }.
  function gem(c, i, { at, R = [1, 0, 0, 0, 1, 0, 0, 0, 1], s = 1, wear = 1, P, a = 1, hot = 0, lamp = 0.4, solid = 0 }) {
    if (a <= 0.01) return;
    const g = GEMS[i], h = (i === 4 ? lerp(9, 17, wear) : 9), n = g.pts.length, w = v => { const q = app(R, v); return [at[0] + q[0] * s, at[1] + q[1] * s, (at[2] || 0) + q[2] * s]; }, flat = v => { const q = w(v); return P ? P.proj([q[0], -q[1], q[2]]) : q; };
    const edge = g.pts.map(([p, q]) => [lerp(p[0], q[0], wear), lerp(p[1], q[1], wear)]), rim = edge.map(p => flat([p[0], p[1], 0])), mid = flat([0, 0, 0]);
    if (!mid || rim.some(p => !p)) return;
    const size = hypot(...sub(flat([60, 0, 0]) || mid, mid)) + hypot(...sub(flat([0, 60, 0]) || mid, mid)); if (size < 3) { disc(c, mid[0], mid[1], 1.6, rgba(g.col, a)); return; }
    c.save(); c.globalAlpha *= a;
    if (lamp > 0) add2(c, () => glow(c, mid[0], mid[1], size * 1.35, g.col, lamp));
    const col = hot > 0 ? blend(g.col, '#fff2cc', hot * 0.7) : g.col, front = app(R, [0, 0, -1])[2] < 0 ? -1 : 1;
    for (const side of [-front, front]) {
      const near = side === front, inner = edge.map(p => flat([p[0] * 0.8, p[1] * 0.8, side * h])); if (inner.some(p => !p)) break;
      const [d, sp] = taken(app(R, [0, 0, side])), cx = mid[0], cy = mid[1];
      if (near) for (let j = 0; j < n; j++) { // the bevel, each facet by its own light
        const k = (j + 1) % n, e = [edge[k][0] - edge[j][0], edge[k][1] - edge[j][1]], l = hypot(...e); if (l < 0.6) continue;
        const [q, z] = taken(app(R, norm([e[1] / l * h, -e[0] / l * h, side * l * 0.12 + side * 7]))), tone = q < 0.55 ? blend(deep(col, 0.62), col, q / 0.55) : blend(col, light(col, 0.75), (q - 0.55) / 0.6);
        poly(c, [rim[j], rim[k], inner[k], inner[j]], rgba(z > 0.25 ? blend(tone, white, min(1, z)) : tone, 0.9), rgba(tone, 0.5), 0.7);
      } else poly(c, rim, rgba(deep(col, 0.55), solid ? 1 : 0.62));
      if (near) {
        const r = size * 0.62, f = c.createRadialGradient(cx - r * 0.25, cy + r * 0.35, r * 0.05, cx, cy, r); f.addColorStop(0, rgba(light(col, 0.5), 0.94)); f.addColorStop(0.5, rgba(col, 0.9)); f.addColorStop(1, rgba(deep(col, 0.3), 0.95));
        poly(c, inner, f, rgba(light(col, 0.6), 0.55), max(0.8, size * 0.008));
        const o = flat([0, 0, side * h]), x = flat([10, 0, side * h]), y = flat([0, 10, side * h]);
        if (o && x && y && size > 26) {
          c.save(); c.beginPath(); inner.forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.clip(); c.transform((x[0] - o[0]) / 10, (x[1] - o[1]) / 10, (y[0] - o[0]) / 10, (y[1] - o[1]) / 10, o[0], o[1]); marks(c, i, wear, d);
          // A reflected band from the edge of the mirror, sliding over the five distinct wear marks.
          const sweep = 53 * app(R, [0, 1, 0])[2];
          c.rotate(-0.52);
          c.fillStyle = fade(c, sweep - 18, 0, sweep + 18, 0, rgba(white, 0), rgba(white, 0.4), rgba('#ade5ff', 0.12), rgba(white, 0));
          c.fillRect(sweep - 18, -96, 36, 192);
          line(c, [[sweep + 16, -96], [sweep + 16, 96]], rgba(white, 0.58), 1.1); c.restore();
        }
        if (sp > 0.02) poly(c, inner, rgba(white, min(0.75, sp * 0.8)));
      }
    }
    c.restore();
  }
  // What the piece's own world has done to its face.
  function marks(c, i, w, d) {
    if (i === 0) { // the heat has ironed it clear: one long soft highlight and a hot heart
      const g = c.createRadialGradient(0, 6, 0, 0, 6, 46); g.addColorStop(0, rgba('#ffd9a0', 0.75 * w)); g.addColorStop(0.5, rgba('#ff8a4a', 0.35 * w)); g.addColorStop(1, rgba(RED, 0)); c.fillStyle = g; c.fillRect(-70, -70, 140, 140);
      c.lineWidth = 7; c.strokeStyle = rgba(white, 0.2 + 0.42 * w); c.beginPath(); c.moveTo(-34, 10); c.bezierCurveTo(-32, -18, -12, -34, 22, -36); c.stroke();
    } else if (i === 1) { // facets knocked out by stone
      const P = [[0, 0], [-46, -30], [-14, -46], [26, -40], [50, -4], [30, 34], [-8, 44], [-44, 18], [-18, -14], [18, 12]], F = [[1, 2, 8], [2, 3, 0], [2, 0, 8], [3, 4, 9], [3, 9, 0], [4, 5, 9], [5, 6, 9], [6, 0, 9], [6, 7, 8], [6, 8, 0], [7, 1, 8]];
      F.forEach((f, k) => poly(c, f.map(q => P[q].map(v => v * 1.25)), rgba(noise(k * 3 + 1) > 0.5 ? '#d8ffd0' : '#04240f', w * (0.1 + 0.42 * noise(k + 5))), rgba('#eaffea', 0.5 * w), 1.1));
    } else if (i === 2) { // blown sand has frosted it
      c.fillStyle = rgba('#eaf2ff', 0.2 * w); c.fillRect(-80, -80, 160, 160);
      for (let k = 0; k < 150; k++) { c.fillStyle = rgba(k % 4 ? '#f6eeda' : '#1c4a8c', w * (0.2 + 0.5 * noise(k + 9))); const r = 0.8 + 2 * noise(k + 3); c.fillRect((noise(k) - 0.5) * 130, (noise(k + 0.5) - 0.5) * 130, r * 2.6, r); }
    } else if (i === 3) { // frost has grown in from its edges
      for (let k = 0; k < 9; k++) { const a = k * tau / 9 + noise(k), l = (26 + 26 * noise(k + 4)) * w, x = cos(a) * 62, y = sin(a) * 62, ux = -cos(a + 0.4 * (noise(k + 2) - 0.5)), uy = -sin(a + 0.4 * (noise(k + 2) - 0.5)); line(c, [[x, y], [x + ux * l, y + uy * l]], rgba(white, 0.9), 2);
        for (let m = 1; m < 6; m++) for (const s of [-1, 1]) { const t = l * m / 6.4, b = (l - t) * 0.5, vx = ux * 0.5 - s * uy * 0.87, vy = uy * 0.5 + s * ux * 0.87; line(c, [[x + ux * t, y + uy * t], [x + ux * t + vx * b, y + uy * t + vy * b]], rgba('#f2fdff', 0.8), 1.3); } }
    } else { // pressed: rings of strain, dark and dense in the middle
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 50); g.addColorStop(0, rgba('#5a0634', 0.72 * w)); g.addColorStop(0.6, rgba('#c02a78', 0.4 * w)); g.addColorStop(1, rgba(PINK, 0)); c.fillStyle = g; c.fillRect(-70, -70, 140, 140);
      for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(0, 0, 11 + k * 11, 9 + k * 9.4, 0.3, 0, tau); c.lineWidth = 1.8; c.strokeStyle = rgba('#ffd6ea', w * (0.65 - k * 0.09)); c.stroke(); }
    }
  }
  // Polished shoulders and an unpolished centre. The edge lights turn with each fragment.
  function facets(c, p, x, y, col, spin) {
    const inset = p.map(([a, b]) => [lerp(x, a, 0.74), lerp(y, b, 0.74)]);
    for (let i = 0; i < p.length; i++) {
      const k = (i + 1) % p.length, t = cos(spin * 1.4 + i * 2.1);
      poly(c, [p[i], p[k], inset[k], inset[i]], rgba(t < 0 ? deep(col, 0.85) : white, 0.19 + abs(t) * 0.58));
    }
    poly(c, inset, 'transparent', rgba(light(col, 0.88), 0.93), 1.25);
  }
  // A chip of glass, tumbling. n is its seed, u its turn.
  function chip(c, x, y, r, n, u, col, a = 0.8) {
    const m = 3 + floor(noise(n) * 3), sq = 0.35 + 0.65 * abs(cos(u * 1.3 + n)), sp = u + n * 7, p = Array.from({ length: m }, (_, j) => { const q = j * tau / m + 0.5 * noise(n + j), l = r * (0.7 + 0.5 * noise(n + j + 9)), X = cos(q) * l * sq, Y = sin(q) * l; return [x + X * cos(sp) - Y * sin(sp), y + X * sin(sp) + Y * cos(sp)]; });
    const b = c.globalAlpha; c.globalAlpha = b * a; poly(c, p, fade(c, p[0][0], p[0][1], p[2][0], p[2][1], light(col, 0.5), col, deep(col, 0.3)), rgba(light(col, 0.7), 0.8), max(0.7, r * 0.05));
    if (r > (lightSet ? 25 : 16)) facets(c, p, x, y, col, sp);
    const g = pow(max(0, sin(u * 1.3 + n * 2)), 14); if (g > 0.05) { c.globalAlpha = b * a * g; poly(c, p, white); } c.globalAlpha = b;
  }

  // ---- The faces. Each paints one wedge: its tip at the origin, 22.5 degrees wide from the x axis down, out to radius
  // FAR. t is seconds since its own turn began, T the clock. They paint well past the wedge, because a turn swings them. ----
  const FAR = 1190, WEDGE = PI / 8, w = (r, u) => [r * cos(u * WEDGE), r * sin(u * WEDGE)];
  const back = (c, ...cols) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, FAR); cols.forEach((v, i) => g.addColorStop(i / (cols.length - 1), v)); c.fillStyle = g; c.fillRect(-1400, -1400, 3400, 2800); };
  // How hard the star strains against the glass: it swells and settles again in every face, a little worse each time.
  const STRAINS = [[43, 0.22], [55.4, 0.24], [62, 0.28], [68, 0.3], [74, 0.34], [80, 0.38], [86, 0.42], [94, 0.5], [102.6, 0.62], [FALSE, 1]];
  const strain = T => STRAINS.reduce((s, [t, k]) => max(s, k * gate(T, t - 1.5, t, t + 0.35, t + 2)), 0);
  // The star in the middle. r its size, core and rim its colours.
  function star(c, r, T, core, rim, power = 1) {
    if (r <= 0) return; const s = strain(T), q = r * (1 + 0.22 * s);
    add2(c, () => {
      glow(c, 0, 0, q * 5.4, rim, 0.55 * power); glow(c, 0, 0, q * 2.8, rim, 0.7 * power);
      for (let i = 0; i < 7; i++) { const a = (i - 1) * WEDGE / 2 + 0.06 * sin(T * 0.35 + i * 2), l = q * (i % 4 === 1 ? 6.6 : 3 + 1.2 * noise(i)) * (1 + 0.3 * s), v = q * 0.2; poly(c, [[cos(a + 1.5) * v, sin(a + 1.5) * v], [cos(a) * l, sin(a) * l], [cos(a - 1.5) * v, sin(a - 1.5) * v]], fade(c, 0, 0, cos(a) * l, sin(a) * l, rgba(core, 0.75 * power), rgba(rim, 0.24 * power), rgba(rim, 0))); }
    });
    const g = c.createRadialGradient(0, 0, 0, 0, 0, q); g.addColorStop(0, white); g.addColorStop(0.55, core); g.addColorStop(0.92, rim); g.addColorStop(1, rgba(rim, 0)); disc(c, 0, 0, q, g);
  }
  const petal = (c, a, r0, r1, wide, fill, edge, lw = 2) => { c.save(); c.rotate(a); c.beginPath(); c.moveTo(r0, 0); c.bezierCurveTo(lerp(r0, r1, 0.3), -wide, lerp(r0, r1, 0.78), -wide * 1.05, r1, 0); c.bezierCurveTo(lerp(r0, r1, 0.78), wide * 1.05, lerp(r0, r1, 0.3), wide, r0, 0); c.closePath(); c.fillStyle = fill; c.fill(); if (edge) { c.strokeStyle = edge; c.lineWidth = lw; c.stroke(); } c.restore(); };
  // How a piece lies in the plane of the picture: a slow roll and a slow tip, so its facets keep catching the light.
  const lying = (t, n, tip = 0.42) => spun(tip * sin(t * 0.55 + n * 2.1), tip * cos(t * 0.43 + n), 0.35 * t * (n % 2 ? 1 : -1) * 0.5 + n * 1.3);
  const drop = (t, i) => { const u = t - 0.5 - 0.09 * i; return u < 0 ? 1 : max(0, 1 - ease(clamp(u / 1.5, 0, 1))) - 0.05 * sin(min(PI, max(0, u - 1.5) * 4)) * exp(-max(0, u - 1.5) * 2); }; // falls in, lands, gives a little

  // 1. Loose glass: chips and beads against warm lamplight, and the five among them, still all alike.
  function chips(c, t, T) {
    back(c, '#fff9dc', '#ffc981', '#d9774c', '#602751', '#090824');
    for (let i = 0; i < 9; i++) petal(c, (i % 2) * WEDGE, 60 + i * 40, 420 + i * 95, 60 + i * 9, rgba(i % 2 ? '#ffffff' : '#f0b46a', 0.13), rgba('#b86a34', 0.16), 1.5);
    // Stained glass against the light. Let the dark facets occlude each other.
    c.save();
    const cols = ['#e64431', '#18c597', '#3e71fa', '#ffb531', '#fe5294', '#7546d9', '#19bbcc'];
    for (let i = 0; i < 96; i++) { const f = drop(t + 2.4, i % 13), r = 60 + 1080 * pow(noise(i), 0.8), u = -0.5 + 2 * noise(i + 0.5), [x, y] = w(r, u), s = 16 + 50 * noise(i + 3) * (0.6 + r / 1000); chip(c, x + 16 * sin(T * 0.33 + i), y - f * 520 + 13 * cos(T * 0.27 + i * 2), s, i * 3, T * (0.16 + 0.22 * noise(i + 8)) + f * 3, cols[i % 7], 0.82); }
    c.restore();
    add2(c, () => {
      for (let j = 0; j < 18; j++) {
        const r = 170 + 885 * noise(j + 10), [x, y] = w(r, noise(j + 41) + sin(j + t * 0.3) * 0.06);
        const k = 0.5 + 0.5 * sin(t * 1.25 + 5 * j);
        cutStar(c, x, y, 4 + 13 * k, rgba(cream, 0.8 * k), null, 0.15);
        glow(c, x, y, 25, '#ffc43f', 0.32 * k);
      }
    });
    for (let i = 0; i < 26; i++) { const r = 90 + 980 * noise(i + 70), [x, y] = w(r + 8 * sin(T * 0.4 + i), -0.2 + 1.4 * noise(i + 71)), q = 5 + 9 * noise(i + 72), g = c.createRadialGradient(x - q * 0.35, y - q * 0.4, q * 0.1, x, y, q); g.addColorStop(0, white); g.addColorStop(0.35, light(cols[i % 7], 0.2)); g.addColorStop(1, deep(cols[i % 7], 0.45)); disc(c, x, y, q, g); } // beads
    FIVE.forEach((_, i) => { const f = drop(t + 1.2, i * 3), [x, y] = w([150, 262, 372, 486, 640][i] + 12 * sin(T * 0.3 + i), [0.55, 0.25, 0.78, 0.35, 0.62][i] + 0.12 * sin(T * 0.37 + i * 2)); gem(c, i, { at: [x, y - f * 600, 0], R: lying(T, i), s: 0.56 + 0.05 * i, wear: 0, lamp: 0.12 }); });
  }
  // A cloud picture, swung round the tip and blown up.
  const gas = (c, name, x, y, r, a, turn) => { if (a <= 0.01) return; c.save(); c.translate(x, y); c.rotate(turn); c.globalAlpha *= a; c.drawImage(pic(name), -r, -r, 2 * r, 2 * r); c.restore(); };
  const specks = (c, n, T, seed, cols, a = 1, r0 = 20, r1 = 1150, drift = 0.02) => { for (let j = 0; j < cols.length; j++) { c.fillStyle = cols[j]; c.globalAlpha = a * 0.75; for (let i = j; i < n; i += cols.length) { const r = r0 + (r1 - r0) * noise(i + seed), an = (-0.4 + 1.8 * frac(noise(i + seed + 0.5) + T * drift * (0.4 + noise(i + seed + 2)))) * WEDGE, q = 0.8 + 2.3 * pow(noise(i + seed + 4), 3); c.fillRect(r * cos(an) - q / 2, r * sin(an) - q / 2, q, q); } } c.globalAlpha = 1; };
  // 2. Nebula: the glass has gone to dust. Clouds slide over the mirrors, so they open and close like petals.
  // Backlit folds of gas painted in flowing bundles. Only the finished layers drift per frame.
  function silk() {
    return plateArt(1320, 860, (c, w, h) => {
      c.translate(0, h / 2);
      for (let j = 0; j < 8; j++) {
        const col = ['#ff9180', '#80beff', '#ff95ed', '#66e8fa'][j % 4];
        for (let i = 0; i < 30; i++) {
          const q = [], f = (i / 30) ** 2;
          for (let x = 0; x <= w; x += 7) {
            const a = x / 127 + j, b = sin(x / 90 + j * 3.4 + f * 0.84), d = 44 * sin(a + b) + 17 * sin(a * 4 + b * 2);
            q.push([x, d + 4 * sin(a * 13 + b) + 65 * (j - 3.5) + f * (48 + 24 * b)]);
          }
          line(c, q, rgba(col, i === 0 ? 0.66 : 0.09), i % 4 ? 1 : 6);
        }
      }
      c.translate(0, -h / 2); pinpricks(c, w, h, 1750, 277);
      c.globalCompositeOperation = 'destination-in';
      c.fillStyle = fade(c, 0, 0, w, 0, 'transparent', white, white, white, 'transparent'); c.fillRect(0, 0, w, h);
      c.fillStyle = fade(c, 0, 0, 0, h, 'transparent', white, white, 'transparent'); c.fillRect(0, 0, w, h);
    });
  }
  function nebula(c, t, T) {
    back(c, '#2a1240', '#150a30', '#0a0620', '#05030f');
    const pull = rise(t, 7, 13), o = T * 0.05;
    add2(c, () => {
      gas(c, 'gasBlue', ...w(760 - 200 * pull, 0.2 + 0.9 * sin(o * 1.3)), 620, 0.55, o * 2.1);
      gas(c, 'gasViolet', ...w(430 - 170 * pull, 0.6 + 0.8 * sin(o * 1.7 + 2)), 520, 0.62 - 0.16 * pull, -o * 2.6 + 1);
      gas(c, 'gasViolet', ...w(960 - 150 * pull, 0.5 + 0.7 * cos(o * 1.2)), 520, 0.5, o * 1.6 + 3);
      gas(c, 'gasGold', ...w(250 - 150 * pull, 0.4 + 0.7 * sin(o * 2.2 + 1)), 330 - 60 * pull, 0.55, o * 3.2);
      gas(c, 'gasBlue', ...w(180, 0.1), 260, 0.3 * (1 - pull), -o * 3);
      c.rotate(0.25 + 0.2 * sin(o * 2));
      c.drawImage(once('silk', silk), -72 - pull * 114, -480 + 112 * sin(o * 3), 1390, 822);
    });
    specks(c, 330, T, 200, ['#ffffff', '#cfe4ff', '#ffd9ec', '#ffe9b8']);
    // dust running in to where the star will be
    add2(c, () => { for (let i = 0; i < 130; i++) { const u = frac(noise(i + 500) + T * (0.03 + 0.05 * pull)), r = 900 * pow(1 - u, 1.4) + 14, a = (-0.3 + 1.6 * noise(i + 501)) * WEDGE + 0.9 * u, l = 10 + 30 * pull; line(c, [[r * cos(a), r * sin(a)], [(r + l) * cos(a - 0.05), (r + l) * sin(a - 0.05)]], rgba(['#ffd9a8', '#ff9ad0', '#a8d8ff'][i % 3], 0.5 * sin(PI * u)), 1 + 1.5 * noise(i + 502)); } glow(c, 0, 0, 90 + 190 * pull, '#ffb070', 0.2 + 0.4 * pull); glow(c, 0, 0, 40 + 50 * pull, '#fff4dc', 0.7 * pull); });
    apart(c, T, [240, 390, 540, 700, 870], 0.46, 0, 0.95);
  }
  // The five round the star: near each other on the page, never touching. Each turn brings two almost together, then the
  // mirrors slide them apart again. radii are their distances, s their size.
  function apart(c, T, radii, s, wear, a = 1, tip) { FIVE.forEach((_, i) => { const [x, y] = w(radii[i] + 14 * sin(T * 0.4 + i * 1.7), 0.5 + 0.42 * sin(T * (0.24 + 0.03 * i) + i * 2.4)); gem(c, i, { at: [x, y, 0], R: lying(T, i, tip), s: s * (1 + i * 0.05), wear, a }); }); }
  // 3. First light: the star catches, and needles of blue frost run out from it along the mirrors.
  function needle(c, a, r0, r1, wide, col, al) { // one long prism, lit on one side
    if (r1 <= r0) return; const d = [cos(a), sin(a)], n = [-d[1], d[0]], q = (r, s) => [d[0] * r + n[0] * s, d[1] * r + n[1] * s], tip = r1, sh = lerp(r0, r1, 0.86), b = c.globalAlpha; c.globalAlpha = b * al;
    poly(c, [q(r0, 0), q(lerp(r0, r1, 0.12), -wide), q(sh, -wide * 0.8), q(tip, 0)], fade(c, ...q(r0, 0), ...q(tip, 0), rgba(light(col, 0.8), 0.95), rgba(light(col, 0.35), 0.7), rgba(light(col, 0.7), 0.85)));
    poly(c, [q(r0, 0), q(lerp(r0, r1, 0.12), wide), q(sh, wide * 0.8), q(tip, 0)], fade(c, ...q(r0, 0), ...q(tip, 0), rgba(col, 0.9), rgba(deep(col, 0.55), 0.78), rgba(col, 0.8)));
    line(c, [q(r0, 0), q(tip, 0)], rgba(white, 0.75), 1.4); c.globalAlpha = b;
  }
  function frost(c, t, T) {
    back(c, '#7fd0ff', '#1d5cb4', '#0c2c72', '#071746', '#040a26');
    gas(c, 'gasBlue', ...w(620, 0.5 + 0.5 * sin(T * 0.07)), 640, 0.4, T * 0.04);
    const g = pow(phase(t, 1.6, 11.5), 0.75), col = '#3f9cff';
    for (let k = 0; k < 8; k++) { const r = 260 + k * 118, on = rise(g * 1250, r - 60, r + 150); needle(c, WEDGE * (0.5 + 0.42 * (k % 2 ? 1 : -1)) + 0.05 * sin(T * 0.2 + k), r - 90, r - 90 + 210 * on, 15 + k * 3, '#1f56b8', 0.5); }
    for (const [a, wide, s] of [[0, 21, 1], [WEDGE, 15, 0.8]]) {
      const L = 1230 * g * s; needle(c, a, 24, 24 + L, wide, col, 0.95);
      for (let k = 1; k < 17; k++) { const r = 70 + k * 70 * s, len = clamp((L - r) * 0.55, 0, (150 + 40 * sin(k * 2.3)) * (0.5 + r / 1100)); if (len <= 4) continue; // side needles at sixty degrees, each with its own
        for (const e of [-1, 1]) { c.save(); c.translate(r * cos(a), r * sin(a)); c.rotate(a + e * PI / 3); needle(c, 0, 0, len, 5 + r * 0.011, k % 2 ? '#6fc0ff' : '#3a8cf0', 0.9); for (let m = 1; m < 5; m++) { const q = len * m / 5.2, b = (len - q) * 0.45; for (const e2 of [-1, 1]) line(c, [[q, 0], [q + b * 0.5, e2 * b * 0.87]], rgba('#e6f8ff', 0.75), 2.4); } c.restore(); } }
    }
    for (let i = 0; i < 18; i++) {
      const r = 130 + 47 * i, [x, y] = w(r, 0.5 + 0.4 * sin(i * 1.83)), k = g * (0.55 + 0.45 * sin(T * 1.8 + i));
      cutStar(c, x, y, 20 * k, rgba(white, k), null, 0.17); glow(c, x, y, 36, '#9af8ff', k * 0.7);
    }
    specks(c, 170, T, 330, ['#ffffff', '#bfe6ff'], 0.9);
    apart(c, T, [250, 395, 540, 700, 880], 0.52, 0.04);
    star(c, 74 * rise(t, 1.2, 7) * (1 + 0.04 * sin(T * 0.9)), T, '#e8f8ff', '#6fb8ff', rise(t, 0.4, 5));
  }

  // 4. Worlds. First all five at once, on brass orbits that run like clockwork.
  const cellCam = space.camera([0, 0, -6000], 0, 0, 0, { f: 6000 }), ORBIT = [180, 288, 402, 524, 668], SIZE = [32, 38, 41, 46, 58];
  function toothed(c, r, n, h, turn, col, a) { // a geared ring
    c.beginPath(); for (let i = -4; i <= n / 16 + 5; i++) { const q = (i + frac(turn)) * tau / n; for (const [e, k] of [[0.02, 0], [0.12, 1], [0.38, 1], [0.48, 0], [1, 0]]) c.lineTo((r + h * k) * cos(q + e * tau / n), (r + h * k) * sin(q + e * tau / n)); }
    c.strokeStyle = rgba(deep(col, 0.6), a); c.lineWidth = 11; c.stroke(); c.strokeStyle = rgba(col, a); c.lineWidth = 6; c.stroke(); c.strokeStyle = rgba(light(col, 0.7), a * 0.8); c.lineWidth = 1.4; c.stroke();
  }
  const sunward = at => lamps({ amb: 0.2, sky: '#8a96d8', points: [{ at: [0, 0, -120], col: '#fff2d0', power: 1.5, reach: 900 }] });
  function planet(c, i, x, y, r, T) { const q = once('sun', () => sunward()); add2(c, () => glow(c, x, y, r * 2.1, FIVE[i], 0.34)); globe(c, cellCam, [x, -y, 0], r, pic('ball' + i), { turn: [0.3, T * (0.3 - i * 0.03), 0.2], L: q, air: FIVE[i], airy: 0.9, res: 160 }); }
  function worlds(c, t, T) {
    back(c, '#3a3468', '#1c1a48', '#0f1030', '#070718');
    gas(c, 'gasViolet', ...w(720, 0.4), 600, 0.28, T * 0.03); specks(c, 210, T, 420, ['#ffffff', '#ffe9b8', '#cfd8ff'], 0.8);
    for (let i = 0; i < 5; i++) { toothed(c, ORBIT[i], 96 + i * 32, 9, (i % 2 ? -1 : 1) * T * (1.3 - i * 0.12), i % 2 ? '#b98a3e' : '#dcb05a', 0.9); c.beginPath(); c.arc(0, 0, ORBIT[i] - 14, 0, 0.6); c.strokeStyle = rgba(FIVE[i], 0.5); c.lineWidth = 2; c.stroke(); }
    // Etched chapter rings, indexed to the gears. Small sapphire and gilt settings carry the worlds.
    for (let i = 0; i < 5; i++) {
      const r = ORBIT[i] + 35 + 3 * i, n = 14 + i * 7, dir = i % 2 ? -1 : 1;
      circle(c, 0, 0, r, 'rgba(5,4,38,.46)', 22, -0.2, 0.6);
      for (const k of [-11, 11]) circle(c, 0, 0, r + k, '#d49853', 1.5, -0.2, 0.6);
      // Period of five marks so the major divisions don't jump across a turn.
      for (let j = -10; j < n + 6; j++) {
        const a = (j + frac(dir * T * 0.35) * 5) * WEDGE / n;
        line(c, [polar(r - 9, a), polar(j % 5 ? r - 1 : r + 8, a)], j % 5 ? '#b98053' : '#fff1ac', 1.55);
      }
    }
    toothed(c, 850, 288, 12, -T * 0.7, '#8a6630', 0.8); toothed(c, 1010, 320, 14, T * 0.6, '#6a4c28', 0.8);
    for (let k = 0; k < 11; k++) { const [x, y] = w(905 + (k % 2) * 60, k / 9 - 0.1); disc(c, x, y, 9, '#c89a4c'); disc(c, x - 2, y - 3, 3, '#fff0c0'); }
    FIVE.forEach((_, i) => { const u = 0.5 + 0.62 * sin(T * (0.62 - i * 0.055) + i * 1.9), [x, y] = w(ORBIT[i], u), a = T * 1.1 + i; circle(c, x, y, SIZE[i] + 4, '#432031', 8); circle(c, x, y, SIZE[i] + 5, '#f7c270', 3);
      planet(c, i, x, y, SIZE[i], T);
      circle(c, x, y, SIZE[i], '#fff6cc', 1.8, PI, PI * 1.58);
      gem(c, i, { at: [x + cos(a) * SIZE[i] * 1.42, y + sin(a) * SIZE[i] * 0.9, 0], R: lying(T * 1.6, i, 0.7), s: 0.27 + i * 0.018, wear: 0.05 }); });
    star(c, 66, T, '#f4faff', '#a8ccff', 0.9);
  }
  // Then close up, one world a turn. The piece lies in the middle of its own weather, and the weather works on it.
  const HEART = w(405, 0.5), wearAt = (t, from = 1.8, to = 5.6) => rise(t, from, to);
  const sunSmall = (c, T, core, rim) => star(c, 34, T, core, rim, 0.8);
  function lone(c, i, t, T, s = 1.1) { gem(c, i, { at: [HEART[0] + 7 * sin(T * 0.7), HEART[1] + 5 * cos(T * 0.6), 0], R: lying(T, i, 0.5), s, wear: wearAt(t), hot: i === 0 ? 0.5 * gate(t, 1.6, 3, 4.6, 6) : 0, lamp: 0.5 }); }
  // Ground pigments, repeated only by the mirrors. The drifting weather and the cut stone
  // in front of these grains are painted on their own moving contours.
  function grit(c, strength, y = 0) {
    const dust = once('grit', () => plateArt(1220, 680, (g, width, height) => {
      for (let i = 0; i < (lightSet ? 14000 : 27000); i++) {
        const x = noise(i) * width, v = noise(i + 0.45) * height, r = 0.6 + 2.4 * noise(i + 0.63) ** 3;
        g.fillStyle = i % 3 ? '#311530' : '#fff8b0'; g.fillRect(x, v, r * 1.6, r);
      }
    }));
    c.save(); c.globalAlpha *= strength; c.drawImage(dust, 0, -110 + y, 1220, 680); c.restore();
  }
  function desert(c, t, T) { // red: dunes and heat
    back(c, '#ffe2a0', '#ff9a4a', '#d84a1c', '#7a1a10', '#2c0808');
    for (let k = 0; k < 13; k++) { const r = 1240 - k * 92, q = [], h = 20 + 9 * (k % 3); for (let j = -8; j <= 26; j++) { const a = j / 18 * WEDGE; q.push([a, r + h * sin(a * (15 + (k % 4) * 3) + k * 1.9 + T * (0.35 + 0.05 * (k % 3)) * (k % 2 ? 1 : -1)) + 9 * sin(a * 41 + k)]); }
      const f = c.createRadialGradient(0, 0, max(1, r - 95), 0, 0, r + 30), tone = blend('#ff8722', '#700d32', clamp((r - 150) / 1000, 0, 1)); f.addColorStop(0, rgba(deep(tone, 0.42), 1)); f.addColorStop(0.7, tone); f.addColorStop(0.97, light(tone, 0.5)); f.addColorStop(1, light(tone, 0.65));
      c.beginPath(); c.moveTo(0, 0); for (const [a, l] of q) c.lineTo(l * cos(a), l * sin(a)); c.closePath(); c.fillStyle = f; c.fill();
      for (const d of [0, 6, 14, 25, 37, 54]) {
        const crest = q.map(([a, l]) => polar(l - d * (1 + 0.32 * sin(k * 2.3 + a * 29 + T)), a));
        line(c, crest, d ? rgba('#791027', 0.34) : '#ffe897', d ? 2 : 4);
        if (d) line(c, crest.map(([x, y]) => [x - 2, y - 0.5]), 'rgba(255,218,110,.49)', 1.3);
      }
    }
    grit(c, 0.28, 26 * sin(T * 0.8));
    add2(c, () => { for (let k = 0; k < 6; k++) { const r = frac(T * 0.1 + k / 6) * 1150; c.beginPath(); for (let j = -4; j <= 24; j++) { const a = j / 18 * WEDGE, l = r + 7 * sin(a * 60 + T * 3 + k); c.lineTo(l * cos(a), l * sin(a)); } c.strokeStyle = rgba('#ffd890', 0.24 * sin(PI * r / 1150)); c.lineWidth = 16; c.stroke(); } glow(c, ...HEART, 210, '#ffb060', 0.42); });
    sunSmall(c, T, '#fff6dc', '#ffb45a'); lone(c, 0, t, T);
  }
  function stones(c, t, T) { // green: plates of rock grinding on each other
    back(c, '#8fb08a', '#3c5a48', '#1c3028', '#0b1612');
    for (let k = 11; k >= 0; k--) { // rings of broken slabs, neighbours sliding opposite ways
      const r0 = 74 + k * 98, r1 = r0 + 118, n = 3 + (k >> 1), sl = (k % 2 ? 1 : -1) * T * 0.055 / (1 + k * 0.16);
      for (let j = -2; j < n + 3; j++) { const a0 = (j + frac(sl * 4)) / n * WEDGE * 1.25 - 0.06, a1 = a0 + WEDGE * 1.25 / n, s = floor(sl * 4) - j + k * 31, e = q => 0.18 * (noise(s * 3 + q) - 0.5), P = [[r0 + 24 * noise(s), a0 + e(1) / n], [r0 + 26 * noise(s - 1), a1 + e(2) / n], [r1 - 20 * noise(s + 4), a1 - 0.02 / n], [r1 - 22 * noise(s + 5), a0 + e(3) / n]].map(([r, a]) => [r * cos(a), r * sin(a)]), m = [0, 1].map(d => (P[0][d] + P[1][d] + P[2][d] + P[3][d]) / 4 + 14 * (noise(s + 7 + d) - 0.5));
        P.forEach((p, q) => { const p2 = P[(q + 1) % 4], ed = norm([p2[1] - p[1], p[0] - p2[0], 30]), l = clamp(0.35 + 0.75 * dot(ed, [-0.5, -0.6, 0.6]) * 0.9, 0, 1); poly(c, [p, p2, m], blend(blend('#071920', '#269b72', l), '#e7ffba', max(0, l - 0.72) * 1.8), 'rgba(4,14,8,.75)', 2);
          // Thin seams of malachite. Their ends live on the facets, including as the rings slide.
          const point = (v, d) => [lerp(m[0], lerp(p[0], p2[0], v), d), lerp(m[1], lerp(p[1], p2[1], v), d)];
          if (q === 1 || q === 3) {
            for (let j = 0; j < 3; j++) {
              const d = 0.44 + 0.13 * j;
              line(c, [point(0, d + 0.2), point(0.24, d - 0.12), point(0.58, d), point(1, d - 0.28)], j === 1 ? '#81efb8' : 'rgba(0,34,53,.5)', 1.3);
            }
          }
          if (l > 0.62) line(c, [p, m], rgba('#e0ffd1', l * 0.88), 2.3);
        });
      }
    }
    grit(c, 0.21);
    const hit = rise(t, 1.2, 2.2); for (let i = 0; i < 46; i++) { const u = frac(noise(i + 40) + T * 0.4), a = noise(i + 41) * tau, l = 60 + 190 * u; chip(c, HEART[0] + cos(a) * l, HEART[1] + sin(a) * l + 60 * u * u, 5 + 9 * noise(i + 42), i, T * 3 + i, i % 3 ? '#7fae84' : GREEN, hit * (1 - u) * 0.95); }
    add2(c, () => glow(c, ...HEART, 200, '#7fffa8', 0.3)); sunSmall(c, T, '#f4ffe8', '#a8e0a0'); lone(c, 1, t, T);
  }
  function sands(c, t, T) { // blue: a dry world, and the wind never stops
    back(c, '#e8dcc0', '#8fa8c8', '#3a62a4', '#17346e', '#0a1838');
    for (let k = 0; k < 9; k++) { const r = 1180 - k * 118; c.beginPath(); c.moveTo(0, 0); for (let j = -6; j <= 24; j++) { const a = j / 18 * WEDGE, l = r + (floor(noise(floor(a * 24) + k * 9) * 4) * 13) + 5 * sin(a * 30 + k); c.lineTo(l * cos(a), l * sin(a)); } c.closePath(); const tone = blend('#efb368', '#123e9e', clamp((r - 200) / 900 + 0.25 * (k % 2), 0, 1)), f = c.createRadialGradient(0, 0, max(1, r - 110), 0, 0, r + 40); f.addColorStop(0, deep(tone, 0.32)); f.addColorStop(0.8, tone); f.addColorStop(1, light(tone, 0.4)); c.fillStyle = f; c.fill(); }
    // Sand carried across the stepped ledges in long streamers of cobalt and smoke.
    for (let i = -1; i < 10; i++) {
      const offset = i * 131 + 131 * frac(T * 0.34);
      const path = d => Array.from({ length: 34 }, (_, j) => {
        const a = j * 0.018 - 0.09;
        return polar(offset + 36 * sin(11 * a + T * 0.55 + offset * 0.009) + d * (1.2 + 0.8 * sin(a * 19 + T)), a);
      });
      poly(c, [...path(34), ...path(0).reverse()], fade(c, offset - 66, 0, offset + 84, 0, '#132754', 'rgba(38,92,199,.64)', 'rgba(155,222,255,.3)'));
      for (const d of [0, 8, 13, 34]) line(c, path(d), d === 34 ? '#ffdfa1' : 'rgba(188,234,255,.72)', d === 34 ? 3 : 1.4);
    }
    grit(c, 0.24, 48 * sin(T * 0.66));
    for (let j = 0; j < 3; j++) { c.beginPath(); for (let i = j; i < 420; i += 3) { const u = frac(noise(i + 60) + T * (0.13 + 0.12 * noise(i + 61))), r = 40 + 1150 * u, a = (-0.6 + 2.2 * noise(i + 62)) * WEDGE + 0.55 * sin(u * 5 + 0.6), l = 14 + 46 * noise(i + 63), a2 = a + 0.55 * 5 * cos(u * 5 + 0.6) * l / 1150; c.moveTo(r * cos(a), r * sin(a)); c.lineTo((r + l) * cos(a2), (r + l) * sin(a2)); } c.strokeStyle = [rgba('#fff4d8', 0.62), rgba('#ffe2b0', 0.45), rgba('#dbe8ff', 0.5)][j]; c.lineWidth = 1.2 + j; c.stroke(); }
    add2(c, () => glow(c, ...HEART, 200, '#7fb4ff', 0.34)); sunSmall(c, T, '#fffbe8', '#ffd890'); lone(c, 2, t, T);
    for (let i = 0; i < 60; i++) { const u = frac(noise(i + 90) + T * 0.5), x = HEART[0] - 150 + 330 * u, y = HEART[1] + (noise(i + 91) - 0.5) * 170 + 26 * sin(u * 6); line(c, [[x, y], [x + 24, y + 5]], rgba('#fff2d0', 0.75 * sin(PI * u)), 1.8); }
  }
  function fern(c, x, y, a, l, n, col, al) { // frost, branch upon branch
    if (l < 5) return; const ex = x + cos(a) * l, ey = y + sin(a) * l; line(c, [[x, y], [ex, ey]], rgba(col, al), max(1.2, l * 0.034));
    if (n) for (let i = 1; i < 8; i++) { const u = i / 8, b = l * (1 - u) * 0.56; for (const s of [-1, 1]) fern(c, lerp(x, ex, u), lerp(y, ey, u), a + s * PI / 3, b, n - 1, col, al * 0.86); }
  }
  function ices(c, t, T) { // yellow: ice that closes in from the mirrors
    back(c, '#dff6ff', '#268eaf', '#154b82', '#102e64', '#090e35');
    for (let i = 0; i < 28; i++) {
      const r = 120 + 40 * i, a = i % 2, d = a ? -1 : 1, v = d * (0.2 + 0.63 * noise(11 + i)) * rise(t, 0, 4.6);
      const p = w(r, a), q = w(r + 46, a), tip = w(r + 88, a + v);
      poly(c, [p, q, tip], fade(c, ...p, ...tip, '#182068', '#49a1c9', '#e4fcff'), '#a2f6ff', 1.9);
      poly(c, [q, tip, w(r + 62, a + v * 0.55)], 'rgba(222,255,255,.57)');
    }
    for (let k = 0; k < 10; k++) { const r = 130 + k * 116, q = 0.5 + 0.28 * sin(k * 2.1 + T * 0.14); poly(c, [w(r - 70, q - 0.42), w(r + 10, q - 0.66), w(r + 90, q - 0.1), w(r + 60, q + 0.5), w(r - 30, q + 0.44)], fade(c, ...w(r - 70, q), ...w(r + 90, q), 'rgba(235,252,255,.3)', 'rgba(150,220,240,.06)', 'rgba(255,255,255,.2)'), 'rgba(240,253,255,.5)', 2); }
    const g = rise(t, 0.6, 5.4); for (let k = 0; k < 6; k++) { fern(c, ...w(150 + k * 190, 0), PI / 3, (110 + 22 * k) * g, 2, '#ffffff', 0.92); fern(c, ...w(240 + k * 190, 1), WEDGE - PI / 3, (110 + 24 * k) * g, 2, k % 2 ? '#fff6c8' : '#ffffff', 0.92); }
    for (let i = 0; i < 80; i++) { const [x, y] = w(60 + 1080 * noise(i + 20), -0.2 + 1.4 * frac(noise(i + 21) + T * 0.03)); c.save(); c.translate(x, y); c.rotate(T * 0.3 + i); for (let m = 0; m < 3; m++) { c.rotate(PI / 3); line(c, [[-5, 0], [5, 0]], 'rgba(255,255,255,.85)', 1.5); } c.restore(); }
    add2(c, () => glow(c, ...HEART, 170, '#ffd75a', 0.34)); sunSmall(c, T, '#ffffff', '#ffe08a'); lone(c, 3, t, T);
  }
  function heavy(c, t, T) { // pink: so heavy that the lines of the place itself bend in toward the piece
    back(c, '#ff9ac8', '#a83a86', '#54185c', '#260a34', '#100416');
    const H = HEART, pull = 0.55 + 0.35 * rise(t, 1.4, 5), bend = (x, y) => { const dx = x - H[0], dy = y - H[1], d = hypot(dx, dy) || 1, k = pull * 15000 / (d * d + 15000), q = 1 - k * 0.86; return [H[0] + dx * q, H[1] + dy * q]; };
    // Ribbons of lensed light follow the same warp as the grid.
    for (let i = 0; i < 7; i++) {
      const q = d => Array.from({ length: 66 }, (_, j) => {
        const r = 34 + j * 18;
        return bend(...w(r, -0.4 + i * 0.31 + d + sin(0.009 * r - T * 0.65) * 0.42));
      });
      poly(c, [...q(0), ...q(0.135).reverse()], fade(c, 100, 0, 900, 0, '#952268', 'rgba(246,81,134,.5)', 'rgba(124,45,234,.5)'));
      line(c, q(0), '#ffade2', 2.8); line(c, q(0.034), '#ab74f2', 1.1);
    }
    for (let k = 0; k < 25; k++) { const r = 30 + k * 49 + 24.5 * frac(T * 0.12) * 2, q = []; for (let j = -10; j <= 30; j++) q.push(bend(...w(r, j / 20))); const cl = k % 2 ? '#ff8ac4' : '#e8a0ff'; line(c, q, rgba(deep(cl, 0.5), 0.7), 9); line(c, q, rgba(cl, 0.7), 3.6); }
    for (let k = -2; k < 8; k++) { const q = []; for (let j = 0; j <= 46; j++) q.push(bend(...w(j * 26, k / 5))); line(c, q, 'rgba(60,8,60,.7)', 7); line(c, q, 'rgba(255,190,230,.6)', 2.4); }
    for (let i = 0; i < 90; i++) { const u = frac(noise(i + 30) + T * (0.05 + 0.05 * noise(i + 31))), a = noise(i + 32) * tau + 1.6 * u, l = 70 + 560 * pow(1 - u, 1.5); chip(c, H[0] + cos(a) * l, H[1] + sin(a) * l, 5 + 11 * noise(i + 33), i, T + i, ['#ff9ad0', '#c890ff', '#ffd0e8'][i % 3], 0.85 * sin(PI * min(1, u * 1.3))); }
    spillFlat(c, H, 180, '#2a0424', 0.6); add2(c, () => glow(c, ...H, 170, PINK, 0.42)); sunSmall(c, T, '#fff0fa', '#ff9ad0'); lone(c, 4, t, T, 1.16);
  }
  const spillFlat = (c, [x, y], r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };

  // 5. Gold: the long calm middle of its life. One wide flower that breathes.
  function flower(c, t, T) {
    back(c, '#fff4c8', '#f6bc4a', '#b4601c', '#5a2414', '#200c10');
    for (let k = 9; k >= 0; k--) {
      const br = 1 + 0.045 * sin(T * 0.62 - k * 0.55), r1 = (170 + k * 116) * br * (0.75 + 0.25 * rise(t, 0, 5)), wide = (34 + k * 17) * (1 + 0.1 * sin(T * 0.5 + k)), a = k % 2 ? WEDGE : 0, tone = blend('#ffcf67', '#97104b', k / 9);
      for (const b of [a, a - 2 * WEDGE, a + 2 * WEDGE]) {
        petal(c, b, 20, r1 + 9, wide + 7, rgba('#5a1c08', 0.34)); c.save(); c.rotate(b); const f = fade(c, 20, 0, r1, 0, deep(tone, 0.54), '#912032', tone, light(tone, 0.38), '#ffd374'); c.restore();
        petal(c, b, 20, r1, wide, f, rgba('#fff6d8', 0.75), 2.2);
        c.save(); c.rotate(b);
        // Flutes, ribs and little seeds in the calyx. The highlights travel with the breathing flower.
        for (const s of [-1, 1]) {
          for (let m = 0; m < 7; m++) {
            const d = m * wide * s * 0.122;
            c.beginPath(); c.moveTo(r1 * 0.27, d * 0.35);
            c.bezierCurveTo(r1 * 0.59, d * 1.28, r1 * 0.83, d * 0.86, r1 * 0.99, 0);
            c.strokeStyle = m % 2 ? 'rgba(137,23,30,.57)' : 'rgba(255,243,158,.7)'; c.lineWidth = m % 2 ? 4 : 1.7; c.stroke();
          }
          for (let j = 1; j <= 8; j++) {
            const x = r1 * (0.55 + j * 0.043), y = s * wide * (0.75 - 0.047 * j);
            disc(c, x, y, 2 + j % 3, '#ffefab');
          }
        }
        c.restore();
      }
    }
    add2(c, () => { for (let i = 0; i < 90; i++) { const u = frac(noise(i + 70) + T * 0.035), [x, y] = w(60 + 1100 * u, -0.2 + 1.4 * noise(i + 71) + 0.06 * sin(T + i)); glow(c, x, y, 5 + 9 * noise(i + 72), '#ffe9a0', 0.75 * sin(PI * u)); } });
    apart(c, T, [262, 388, 512, 640, 800], 0.56, 1); star(c, 104, T, '#fff8d8', '#ffc648');
  }
  // 6. Red giant: molten, swelling until it presses on the mirrors. Once it goes so far that this has to be the end of it.
  const swollen = keysOf([[0, 190], [4, 380], [6.6, 430], [8.6, 760], [9.6, 700], [11, 540], [13, 600]]);
  function giant(c, t, T) {
    back(c, '#ff7a2a', '#7a1a10', '#3a0a12', '#14040c');
    specks(c, 120, T, 610, ['#ffb070', '#ff7050'], 0.7); const r = swollen(t) * (1 + 0.012 * sin(T * 1.7)), hot = gate(t, 6.8, 8.5, 9, 11), m = pic('molten');
    add2(c, () => { glow(c, 0, 0, r * 1.75, '#ff5a1c', 0.85); });
    // Wisps from the photosphere, under the original loops of fire.
    for (let j = -2; j < 10; j++) {
      const u = j / 8, h = (46 + noise(j + 8) * 130) * (0.7 + 0.3 * sin(T * 1.2 + j));
      for (let i = 0; i < (lightSet ? 6 : 10); i++) {
        const q = [], f = i * 0.1;
        for (let m = 0; m <= 24; m++) {
          const v = m / 24, height = h * sin(PI * v);
          q.push(w(r - 5 + height * (1 - f * 0.56 + 0.08 * sin(24 * v + i)), u + v * 0.18 + f * 0.035 + 0.06 * sin(T + j + v * 5)));
        }
        line(c, q, i % 3 ? 'rgba(255,112,21,.34)' : 'rgba(255,210,98,.58)', i % 3 ? 4 : 1.9);
      }
    }
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, tau); c.clip();
    for (const [s, a, al, op] of [[1.5, T * 0.035, 1, 'source-over'], [0.95, -T * 0.06 + 1, 0.3, 'lighter'], [2.1, T * 0.02 + 2, 0.45, 'multiply']]) { c.save(); c.globalCompositeOperation = op; c.globalAlpha *= al; c.rotate(a); const q = r * s * 1.15; c.drawImage(m, -q * 0.8, -q * 0.8, 2 * q, 2 * q); c.restore(); }
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, rgba('#fff0b0', 0.7)); g.addColorStop(0.24 + 0.3 * hot, rgba('#ffa838', 0.12 + 0.34 * hot)); g.addColorStop(0.8, rgba('#a81408', 0.22)); g.addColorStop(1, rgba('#4a0408', 0.72 - 0.4 * hot)); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore();
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, tau); c.clip(); grit(c, 0.48);
    c.globalCompositeOperation = 'overlay'; c.globalAlpha = 0.57;
    c.drawImage(once('silk', silk), -116, -327 + 36 * cos(T * 0.51), 998, 815); c.restore();
    add2(c, () => { c.beginPath(); c.arc(0, 0, r, -0.1, 0.6); c.strokeStyle = rgba('#ffb060', 0.75); c.lineWidth = 5; c.stroke(); // loops of fire standing off its edge
      for (let i = 0; i < 7; i++) { const a = (-0.2 + 1.4 * noise(i + 3)) * WEDGE, sp = 0.05 + 0.06 * noise(i + 5), h = (50 + 120 * noise(i + 4)) * (0.7 + 0.3 * sin(T * 0.8 + i * 2)) * (1 + 0.6 * hot), p = r * 0.99; for (const [wd, al] of [[15, 0.16], [6, 0.42], [2, 0.8]]) { c.beginPath(); c.moveTo(p * cos(a - sp), p * sin(a - sp)); c.bezierCurveTo((p + h * 1.3) * cos(a - sp * 1.5), (p + h * 1.3) * sin(a - sp * 1.5), (p + h * 1.3) * cos(a + sp * 1.5), (p + h * 1.3) * sin(a + sp * 1.5), p * cos(a + sp), p * sin(a + sp)); c.strokeStyle = rgba(['#ff8a3a', '#ffc46a'][i % 2], al); c.lineWidth = wd; c.stroke(); } } });
    const out = max(r + 36, 240); apart(c, T, [out, out + 74, out + 150, out + 232, out + 322], 0.52, 1, 1, 0.42 + 0.3 * hot);
  }
  // 7. The core: under all that light it is making iron. A dark lattice, and in it the two arm frames, white-hot.
  const FRAME = { at: [285, 224], d: () => (root.SentaiRobot?.shapes || []).find(s => s.n === 7)?.d.filter((_, i) => i % 2) || [] };
  const heatOf = (h, cold = '#8f999f') => h > 0.66 ? blend('#ffb43c', '#fffbe8', (h - 0.66) * 3) : h > 0.33 ? blend('#d8380e', '#ffb43c', (h - 0.33) * 3) : blend(cold, '#d8380e', h * 3);
  function hotFrame(c, x, y, s, a, h, al = 1) { // one arm frame as it is forged, h its heat
    const P = once('frame7', () => FRAME.d().map(d => new Path2D(d))); if (al <= 0.01) return;
    c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.translate(-FRAME.at[0], -FRAME.at[1]); c.globalAlpha *= al;
    add2(c, () => { glow(c, ...FRAME.at, 120, '#ff7a20', 0.75 * h); glow(c, ...FRAME.at, 60, '#ffd890', 0.5 * h); });
    P.forEach((p, i) => { const q = heatOf(clamp(h - (i > 1 ? 0.3 : 0), 0, 1), i > 1 ? '#6a747b' : '#b4bcc0'); c.fillStyle = fade(c, 262, 0, 306, 0, deep(q, 0.3), light(q, 0.25), q, deep(q, 0.42)); c.fill(p); c.strokeStyle = 'rgba(20,4,0,.8)'; c.lineWidth = 2.2; c.stroke(p); c.strokeStyle = rgba(heatOf(min(1, h + 0.25), '#e8eef0'), 0.95); c.lineWidth = 0.9; c.stroke(p); });
    c.restore();
  }
  function core(c, t, T) {
    back(c, '#2a2c3a', '#12141f', '#07080f', '#030308');
    const out = rise(t, 9.4, 12.6), sink = 0.9 * rise(t, 0, 9), glowIn = (1 - out) * rise(t, 0.5, 3);
    for (let d = 3; d >= 0; d--) { // four storeys of iron; we sink past the first
      const s = pow(1.75, sink * 1.5 - d + 0.6), a = clamp(1.7 - s * 0.55, 0, 1) * clamp(s * 2.4, 0, 1); if (a <= 0.02) continue;
      c.save(); c.scale(s, s); c.globalAlpha = a; const tone = blend('#525c70', '#171a26', d / 4), bar = (p, q, wd) => { const e = norm([q[0] - p[0], q[1] - p[1], 0]), n = [-e[1] * wd, e[0] * wd]; poly(c, [p, q, [q[0] + n[0], q[1] + n[1]], [p[0] + n[0], p[1] + n[1]]], fade(c, p[0], p[1], q[0], q[1], light(tone, 0.4), tone, deep(tone, 0.2)), black, 1.4); poly(c, [p, q, [q[0] - n[0] * 0.8, q[1] - n[1] * 0.8], [p[0] - n[0] * 0.8, p[1] - n[1] * 0.8]], fade(c, p[0], p[1], q[0], q[1], deep(tone, 0.4), deep(tone, 0.62), deep(tone, 0.7)), black, 1.4); };
      for (let k = 1; k < 9; k++) { const r = k * 138 + (d % 2) * 60; bar(w(r, -0.02), w(r + 58, 1.02), 9); bar(w(r + 58, -0.02), w(r, 1.02), 9); for (const u of [0.02, 0.98]) bar(w(r - 30, u), w(r + 112, u), 7); const [x, y] = w(r + 29, 0.5); add2(c, () => glow(c, x, y, 34, '#ff6a1c', glowIn * (0.55 + 0.25 * sin(T * 0.8 + k + d)))); disc(c, x, y, 9, blend('#3a4252', '#ff9a4a', glowIn)); line(c, [w(r, 0.02), w(r + 58, 0.98)], rgba('#ff7a2a', 0.4 * glowIn), 2); }
      if (s > 0.52) for (let k = 1; k < 9; k++) {
        const r = k * 138 + (d % 2) * 60;
        const [x, y] = w(r + 29, 0.5);
        circle(c, x, y, 14, '#14101c', 6); circle(c, x, y, 13, '#ffba66', 2.7);
        for (const j of [0.06, 0.94]) {
          line(c, [w(r + 12, j), w(r + 46, 1 - j)], '#d88c57', 1.7);
          const p = w(r + 4, j); disc(c, ...p, 7, '#191727'); disc(c, ...p, 4.3, '#9cabc6');
        }
      }
      c.restore();
    }
    // iron runs in along the bars and becomes the frame
    const f = w(352, 0.5), h = 0.12 + 0.72 * rise(t, 2.6, 6) - 0.45 * rise(t, 6.6, 10.5);
    add2(c, () => { for (let i = 0; i < 90; i++) { const u = frac(noise(i + 11) + T * 0.16), a = noise(i + 12) * tau + 1.4 * u, l = 330 * pow(1 - u, 1.5); glow(c, f[0] + cos(a) * l, f[1] + sin(a) * l, 5 + 8 * noise(i + 13), i % 3 ? '#ff9a3c' : '#fff0c0', glowIn * gate(t, 1, 2.4, 6.4, 8) * sin(PI * u)); } });
    hotFrame(c, ...f, 2.1, PI / 2 + WEDGE / 2 + 0.05 * sin(T * 0.4), h, rise(t, 2.4, 4.6) * (1 - 0.9 * out));
    apart(c, T, [540, 660, 780, 900, 1030], 0.5, 1, 1 - 0.75 * out);
    star(c, lerp(58, 13, out), T, '#fff6e0', '#ff9a50', 1 - 0.5 * out);
    if (out > 0) { c.fillStyle = rgba('#020106', 0.86 * out); c.fillRect(-1400, -1400, 3400, 2800); add2(c, () => { glow(c, 0, 0, 90, '#ffb060', 0.8 * out); disc(c, 0, 0, 9 + 1.5 * sin(T * 1.4), '#fff4dc'); }); }
  }
  // 8. What the mirrors show last: out of the dark, light in five colours, and nothing in the tube big enough to hold it.
  function burst(c, T) {
    const g = rise(T, DARK + 2, OPEN + 1.5), q = T - DARK; back(c, blend('#0a0408', '#ff9a50', g), blend('#040208', '#a83a2c', g * 0.9), blend('#030208', '#5a1a56', g * 0.8), blend('#020106', '#241046', g));
    add2(c, () => { for (let i = 0; i < 15; i++) { const a = (i - 2) / 10 * WEDGE + 0.03 * sin(T * 0.4 + i), l = 1250 * rise(T, DARK + 1.6 + 0.3 * (i % 5), OPEN), v = 0.012 + 0.01 * (i % 3); if (l > 1) poly(c, [[0, 0], [l * cos(a - v), l * sin(a - v)], [l * cos(a + v), l * sin(a + v)]], fade(c, 0, 0, l * cos(a), l * sin(a), rgba(FIVE[i % 5], 0.34), rgba(FIVE[i % 5], 0.36), rgba(FIVE[i % 5], 0.1))); }
      gas(c, 'gasGold', ...w(90 + 240 * g, 0.4), 300 + 260 * g, 0.5 * g, T * 0.1); gas(c, 'gasViolet', ...w(300 + 420 * g, 0.6), 420, 0.45 * g, -T * 0.08); });
    apart(c, T, [360, 500, 640, 790, 950].map(r => r * (0.92 + 0.16 * g)), 0.55, 1, rise(T, DARK + 1.6, DARK + 4)); star(c, lerp(11, 150, pow(g, 1.4)), T, '#fff8e0', '#ffb45a', 0.5 + 0.5 * g);
  }

  // ---- One wedge at time T: the face that holds, or, while the tube turns, the old one swung out by a wall of tumbling
  // glass and the new one behind it. dir says whether the new face opens from the middle or closes in from the edge. ----
  const FACES = [[LOOK - 3, chips, 1], [23, nebula, 1], [36, frost, -1], [ACT2, worlds, 1], [WORLD[0], desert, -1], [WORLD[1], stones, 1], [WORLD[2], sands, -1], [WORLD[3], ices, 1], [WORLD[4], heavy, -1], [88, flower, 1], [99, giant, -1], [112, core, 1], [DARK, (c, t, T) => burst(c, T), 0]];
  const PIVOT = [480, -470], SPAN = [0.25, 2.62], TUBE = ['#ff8a6a', '#8fe0a8', '#9ac4ff', '#ffe28a', '#ffa8d0', '#d8c8ff', '#ffffff'];
  const turning = T => { for (const [t, , d] of FACES) if (d && t > LOOK && T >= t && T < t + TURN) return ease(phase(T, t, t + TURN)); return 0; };
  function wedge(c, T) {
    let i = FACES.length - 1; while (i && T < FACES[i][0]) i--;
    const [t0, face, dir] = FACES[i], p = i && dir ? ease(phase(T, t0, t0 + TURN)) : 1;
    if (p >= 1) { c.save(); face(c, T - t0, T); c.restore(); return; }
    const swing = 0.62 * dir, a = dir > 0 ? lerp(SPAN[1], SPAN[0], p) : lerp(SPAN[0], SPAN[1], p), [px, py] = PIVOT, side = -dir; // the wall's own angle; the new face is on the side it has passed
    const half = s => { c.beginPath(); c.moveTo(px, py); for (let k = 0; k <= 6; k++) c.lineTo(px + 2600 * cos(a + s * k * 0.45), py + 2600 * sin(a + s * k * 0.45)); c.closePath(); c.clip(); }, about = q => { c.translate(px, py); c.rotate(q); c.translate(-px, -py); };
    c.save(); half(side); about(side * swing * p * dir); FACES[i - 1][1](c, T - FACES[i - 1][0], T); c.restore();
    c.save(); half(-side); about(-side * swing * (1 - p) * dir); face(c, T - t0, T); c.restore();
    c.save(); c.translate(px, py); c.rotate(a); c.fillStyle = fade(c, 0, -90, 0, 90, 'rgba(8,4,20,0)', 'rgba(8,4,20,.6)', 'rgba(8,4,20,0)'); c.fillRect(0, -90, 2600, 180);
    for (let k = 0; k < 120; k++) { const r = 150 + 1450 * noise(k + 5), y = (noise(k + 6) - 0.5) * 190 * (0.5 + noise(k + 7)) + 30 * sin(T * 2 + k); chip(c, r + 40 * sin(T + k), y, 20 + 46 * noise(k + 8), k, T * (1.6 + 1.6 * noise(k + 9)) + k, TUBE[k % 7], 0.9); }
    c.restore();
  }

  // ---- The mirrors. ----
  // What the strain has done to each: a crack left by the false alarm in two of them, then all of them.
  const MIRRORS = Array.from({ length: 8 }, (_, k) => { const a = k * PI / 4 + (k % 2 ? 0.06 : -0.05), main = [], arms = []; let r = 60 + 50 * noise(k + 2), an = a; while (r < 1300) { main.push([r * cos(an), r * sin(an)]); r += 16 + 44 * noise(r + k); an = a + (noise(floor(r / 90) + k * 3) - 0.5) * 70 / r + (noise(r + k * 3) - 0.5) * 34 / r; } main.slice(1, -1).forEach((p, j) => { if (noise(j * 7 + k) < 0.45) return; const q = [p]; let b = a + (noise(j + k * 11) > 0.5 ? 1 : -1) * (0.35 + 0.6 * noise(j + k)), x = p; for (let m = 0; m < 6; m++) { b += (noise(j * 5 + m + k) - 0.5) * 0.7; const l = 14 + 34 * noise(j + m * 3 + k); x = [x[0] + cos(b) * l, x[1] + sin(b) * l]; q.push(x); } arms.push([j / main.length, q]); }); return { a, main, arms, from: k === 2 || k === 5 ? 0.52 * 1 : 0 }; });
  function cracks(c, T, X, Y) {
    MIRRORS.forEach((m, k) => {
      const first = m.from ? 0.34 * rise(T, FALSE + (k === 5 ? 0.5 : 0), FALSE + 0.9) : 0, u = max(first, rise(T, CRACK + 0.38 * ((k * 3) % 8), CRACK + 2.4 + 0.38 * ((k * 3) % 8))); if (u <= 0) return;
      const lit = T > DARK ? rise(T, CRACK, OPEN) : 0.35 + 0.5 * gate(T, FALSE, FALSE + 0.6, FALSE + 1.4, FALSE + 3), n = max(2, floor(m.main.length * u)), sets = [m.main.slice(0, n), ...m.arms.filter(q => q[0] < u - 0.06).map(q => q[1])];
      sets.forEach((q, j) => { line(c, q.map(p => [p[0] + 2, p[1] + 2.4]), 'rgba(6,2,16,.5)', j ? 1 : 2.2); add2(c, () => { line(c, q, rgba('#ffcf90', 0.2 * lit), j ? 6 : 16); line(c, q, rgba('#fff6e0', 0.3 + 0.65 * lit), j ? 0.8 : 1.9); }); });
    });
  }
  // The whole picture as the eye at the tube sees it, on a stage whose middle is the origin. res: its pixels to a unit.
  let cell;
  function rosette(c, T, res, X, Y) {
    const R = min(FAR, hypot(X, Y) + 70), q = min(1.7, res * 1.2), pw = Math.ceil((R + 16) * q), ph = Math.ceil((R * sin(WEDGE) + 16) * q);
    if (!cell || cell.width !== pw || cell.height !== ph) cell = texture(pw, ph, () => {});
    const g = cell.getContext('2d'); g.save(); g.scale(q, q); g.translate(8, 8); g.lineCap = g.lineJoin = 'round';
    try { wedge(g, T); } finally { g.restore(); for (let i = 0; i < 40; i++) g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    const s = strain(T), late = T > DARK ? rise(T, CRACK, OPEN) : 0, turn = turning(T), hold = 0.05 * sin(T * 0.11) + (T > LOOK ? 0.02 * sin(T * 0.6) : 0) + spinOf(T), slack = 7 * max(s * s, late) + 4 * sin(PI * turn);
    kaleido(c, cell, R, { res: q, spin: hold, dim: 0.2, clear: 230, lap: 0.6 + slack * 0.7, slip: slack > 0.3 ? i => { const k = Math.ceil(i / 2) % 8, a = k * PI / 4; return [slack * (noise(k + 31) - 0.5) * 1.6 * cos(a) + slack * 0.3 * sin(T * 5 + k), slack * (noise(k + 41) - 0.5) * 1.6 * sin(a), slack * 0.0016 * (noise(k + 51) - 0.5) * 2]; } : null });
    c.save(); c.rotate(hold); for (let k = 0; k < 16; k++) { const a = k * PI / 8, e = k % 2 ? 0.35 : 1; line(c, [[0, 0], [R * cos(a), R * sin(a)]], rgba('#ffffff', (0.05 + 0.3 * s * s) * e), 1.4 + 3 * s * e); } cracks(c, T, X, Y); c.restore(); // the joins between the mirrors
  }
  // The tube itself goes round a little with each turn, and stays there.
  const spinOf = T => FACES.reduce((s, [t, , d]) => d && t > LOOK ? s + d * PI / 8 * ease(phase(T, t, t + TURN)) : s, 0);
  // Dark at the edge of the eyepiece, a little closer while the tube turns.
  function shade(c, X, Y, a = 0.6, M = 60) { const r = hypot(X, Y), g = c.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 1.05); g.addColorStop(0, 'rgba(4,2,12,0)'); g.addColorStop(1, 'rgba(4,2,12,' + a.toFixed(3) + ')'); c.fillStyle = g; c.fillRect(-X - M, -Y - M, 2 * (X + M), 2 * (Y + M)); }

  // The sky outside the window, the brasswork and the projector all use the same eight-point cut.
  const lightSet = kit.canvas.lightSet();
  function cutStar(c, x, y, r, fill, edge, inner = 0.38) {
    poly(c, Array.from({ length: 16 }, (_, i) => {
      const a = i * PI / 8, d = r * (i % 2 ? inner : i % 4 ? 0.74 : 1);
      return [x + d * cos(a), y + d * sin(a)];
    }), fill, edge, max(0.6, r * 0.035));
  }
  function circle(c, x, y, r, col, width, start = 0, end = tau) {
    c.beginPath(); c.arc(x, y, r, start, end); c.strokeStyle = col; c.lineWidth = width; c.stroke();
  }
  const polar = (r, a) => [r * cos(a), r * sin(a)];
  // Keep the painted plates in world units even when baking smaller phone textures.
  const plateArt = (w, h, paint) => texture(Math.round(w * (lightSet ? 0.6 : 1)), Math.round(h * (lightSet ? 0.6 : 1)), (c, x, y) => {
    c.scale(x / w, y / h); paint(c, w, h);
  });
  function pinpricks(c, w, h, n, seed) {
    for (let i = seed; i < seed + n; i++) {
      const x = noise(i) * w, y = noise(i + 0.2) * h, k = noise(i + 0.7) ** 8, r = 0.42 + 1.65 * k;
      const col = i % 4 ? '#bcdeff' : '#ffcc93';
      if (k > 0.68) { glow(c, x, y, r * 7, col, k * 0.38); cutStar(c, x, y, 4 * r, rgba(col, 0.9), null, 0.13); }
      disc(c, x, y, r, rgba(white, 0.34 + 0.66 * k));
    }
  }
  // A high lake at blue hour. Two drifting layers keep their separate depths on the move round the toy.
  const lake = () => plateArt(3200, 980, (c, w, h) => {
    c.fillStyle = fade(c, 0, 0, 0, 764, '#04051e', '#10114a', '#263269', '#26649a', '#fe9a93'); c.fillRect(0, 0, w, h);
    add2(c, () => {
      for (let i = 0; i < 570; i++) {
        const x = noise(i) * w, y = 445 - 230 * sin((x - 510) * 0.0031) + (noise(i + 0.3) - 0.5) * 180;
        glow(c, x, y, 26 + 140 * noise(i + 0.8), i % 4 ? '#585cfb' : '#ff7eaf', 0.024 + 0.092 * noise(i + 0.7));
      }
      pinpricks(c, w, 690, 2400, 123);
      for (let i = 0; i < 3700; i++) {
        const x = noise(i) * w, y = 445 - 230 * sin((x - 510) * 0.0031) + (noise(i + 0.3) - 0.5) * 140;
        disc(c, x, y, 0.3 + noise(i + 0.78), rgba('#ffd9dc', 0.2 + 0.4 * noise(i + 0.63)));
      }
      glow(c, 1300, 694, 360, '#ff897b', 0.57);
    });
    // Wind-combed strokes of cloud above the snowline.
    for (let j = 0; j < 38; j++) {
      const x = noise(j) * w, y = 528 + 163 * noise(j + 0.3);
      for (let i = 0; i < 14; i++) {
        const a = x + 146 * noise(i + j), d = y + 23 * noise(i + 0.5);
        poly(c, [[a - 111, d + 9], [a, d], [a + 21, d - 3], [a + 145, d - 6]], rgba(i % 4 ? '#694b88' : '#ffac8c', 0.15));
      }
    }
    for (let j = 0; j < 3; j++) {
      const ridge = [], high = x => 699 + j * 22 - abs(sin(x * 0.009 + j * 2)) * (73 - j * 16) - 16 * sin(x / 34 + j) - 7 * sin(x / 9) - 5 * noise(x + j);
      const col = ['#594979', '#303663', '#171f4b'][j];
      for (let x = 0; x <= w; x += 4) ridge.push([x, high(x)]);
      poly(c, [[0, h], ...ridge, [w, h]], fade(c, 0, 585, 0, 755, col, '#152452'));
      for (let x = 0; x < w; x += 4) {
        const y = high(x);
        if (y < 641 + 44 * j) poly(c, [[x, y], [x + 5, high(x + 4)], [x + 8 + 23 * noise(x), y + 40 * noise(x + 0.4)]], rgba(j ? '#9fb5ea' : '#ffbdd2', high(x + 8) > y ? 0.35 : 0.09));
      }
    }
    c.fillStyle = fade(c, 0, 735, 0, h, '#546db5', '#243664', '#080b29'); c.fillRect(0, 735, w, h - 735);
    for (let i = 0; i < 530; i++) {
      const x = noise(i + 12) * w, y = 691 + 23 * noise(i + 0.9) - 14 * sin(x / 68), size = 5 + 16 * noise(i + 0.6);
      c.fillStyle = '#0d1736'; c.fillRect(x, y, size * 2, 738 - y);
      poly(c, [[x - 2, y], [x + size, y - size * 0.72], [x + 2 * size + 2, y]], '#101737');
      if (i % 3) {
        glow(c, x + 4, y + 6, size, '#ff823b', 0.42);
        c.fillStyle = i % 5 ? '#ffe09a' : '#95e4ff';
        for (let k = 0; k < 3; k++) c.fillRect(x + 2 + k * 5, y + 4, 2, 3);
        for (let k = 1; k < 10; k++) line(c, [[x, 738 + k * k], [x + 17 * noise(i + k), 738 + k * k]], rgba('#ffbe7c', 0.5 / k + 0.07), 1.8);
      }
    }
    for (let i = 0; i < 680; i++) {
      const x = noise(i) * w, y = 740 + 203 * noise(i + 0.4);
      line(c, [[x, y], [x + 52 * noise(i + 0.6), y]], 'rgba(89,176,255,.31)', 1.5);
    }
  });
  function windowSky(b, P) {
    const top = P.horizon - 722, left = -1070 - 760 * P.yaw;
    b.drawImage(once('lake', lake), left, top, 3200, 980);
    b.fillStyle = fade(b, 0, top - 1, 0, top + 190, '#070a1e', rgba('#070a1e', 0)); b.fillRect(left, top - 1, 3200, 191);
    const far = P.proj([1050, 1130, 3200]);
    if (far) add2(b, () => {
      const [x, y] = far;
      glow(b, x, y, 114, '#ff995c', 0.39); glow(b, x, y, 47, cream, 1);
      cutStar(b, x, y, 42, '#fff5cb', null, 0.13); disc(b, x, y, 5, white);
    });
  }
  // Follow the grain all the way to the foreground. Clip each streak in 3D so the wood stays
  // continuous even as the lens turns almost parallel to the tabletop.
  function walnut(c, P) {
    const wood = once('grain', () => Array.from({ length: lightSet ? 110 : 196 }, (_, i) => {
      const z = 285 - 870 * noise(i);
      return Array.from({ length: 40 }, (_, j) => {
        const x = j * 65 - 870, d = 2 * sin(x * 0.012 + z * 0.077) + 3 * sin(x * 0.007 + z * 0.08);
        return [x, 0.1, z + d + noise(i * 120 + j) * 2];
      });
    }));
    for (const [i, points] of wood.entries()) {
      const q = points.map(P.view).filter(p => p[2] > P.near).map(P.screen);
      if (q.length > 1) line(c, q, i % 4 ? 'rgba(24,4,17,.26)' : 'rgba(255,189,122,.19)', 0.6 + noise(i + 19) * 1.7);
    }
  }
  function compass(c, P, centre, radius, n, opacity) {
    // Keep the table and the bay's matching brass scales on the floor, even when it crosses the near plane.
    const at = (a, k) => [centre[0] + k * radius * cos(a), 0.7, centre[1] + k * radius * sin(a)];
    for (const [k, color, width] of [[1, '#f5bd7a', 2.2], [0.975, '#803c21', 2.5], [0.89, '#ffdb90', 1.6], [0.72, '#e69854', 1]]) {
      const col = rgba(color, opacity);
      for (let i = 0; i < n; i++) space.seg(c, P, at(i * tau / n, k), at((i + 1) * tau / n, k), col, width);
    }
    for (let i = 0; i < n; i++) {
      const a = i * tau / n;
      space.seg(c, P, at(a, 0.98), at(a, i % 4 ? 0.94 : 0.89), rgba(cream, opacity), i % 4 ? 1 : 2);
      if (!(i % (n / 8))) {
        const tip = at(a, 0.88), tail = at(a, 0.45);
        for (const s of [-1, 1]) space.face(c, P, [tail, tip, at(a + s * 0.067, 0.72)], rgba(s > 0 ? '#ffda91' : '#b56b4a', opacity));
      }
    }
  }
  function moulding(b, P) {
    for (const x of [-640, 186, 1010]) for (const [a, col] of [[1, '#bd7447'], [5, '#210f23'], [9, '#53324a'], [27, '#ffc589']]) {
      space.seg(b, P, [x + a, 0, 299], [x + a, 1500, 299], col, 1.7);
    }
  }

  // ---- The toy: brass and violet enamel, a glass drum at the far end with the key's own hole in it. It lies along +y here,
  // eyepiece at 0, and is turned to lie along x. ----
  const LONG = 304, AXIS = 72, EYE = 40, brass = mats.metal('#d9a441', { metal: 0.5 }), pitch = mats.matte('#0a0712', { rim: 0 }), oak = mats.paint('#6b4226', { spec: 0.3, gloss: 24 });
  const bead = (y, r = 45, h = 6) => lathe([[r - 3, y], [r, y + h * 0.25], [r, y + h * 0.75], [r - 3, y + h]], 40, brass);
  // Enamel laid out flat, then wrapped all the way around the barrel. The raised stars sit over it.
  function cloisonne() {
    const tube = lathe([[42, 22], [42, 214]], 40, mats.paint('#e6d8ff', { spec: 0.75, gloss: 48 }));
    const coat = plateArt(960, 700, (c, w, h) => {
      c.fillStyle = fade(c, 0, 0, 0, h, '#150c35', '#3143a4', '#321261', '#252a93', '#170930'); c.fillRect(0, 0, w, h);
      pinpricks(c, w, h, 1350, 34);
      for (const y of [30, 139, 197, 305, 445, 495, 555, 660]) line(c, [[0, y], [w, y]], '#e39b4c', 3);
      for (let i = 0; i < 48; i++) {
        const x = i * 20;
        for (const y of [85, 607]) {
          if (i % 4) { line(c, [[x, y - 38], [x, y - 22]], cream, 3); line(c, [[x, y + 21], [x, y + 38]], cream, 3); }
          else {
            poly(c, [[x, y - 53], [x + 40, y], [x, y + 53], [x - 40, y]], '#131230', '#ffdc8b', 4);
            cutStar(c, x, y, 28, '#77efff', cream);
          }
        }
        if (i % 4 === 0) {
          const y = i % 8 ? 436 : 260;
          circle(c, x, y, 61, '#ffc164', 3); circle(c, x, y, 72, '#ffdc9a', 1.8);
          glow(c, x, y, 87, '#d862ff', 0.6);
          line(c, [[x, y], [x + 80, 696 - y]], '#ffc67b', 2.8);
        }
      }
    });
    for (const face of tube.F) Object.assign(face, { tex: coat, whole: true, cut: [1, 3] });
    return tube;
  }
  const tubeMesh = () => join(lathe([[41, 3], [44, 0], [49, 3], [50, 12], [47, 20], [43, 24]], 40, brass), lathe([[0, 6], [41, 6], [41, 3]], 40, pitch), cloisonne(), bead(22), bead(34, 42.9, 2), bead(59, 42.9, 2), bead(66, 43.6, 3), bead(166, 43.6, 3), bead(173, 42.9, 2), bead(201, 42.9, 2), bead(208),
    ...Array.from({ length: 12 }, (_, i) => { const a = (i + (i % 2) * 0.5) * tau / 6, y = i % 2 ? 142 : 94, star8 = Array.from({ length: 16 }, (_, j) => { const q = -j * tau / 16, r = j % 2 ? 6 : 15; return [r * cos(q), r * sin(q)]; }); return model.over(move(model.plate(star8, 1.4, mats.metal('#ffe08a', { metal: 0.3, emit: 0.12 }), { fan: true }), { at: [sin(a) * 42.6, y, -cos(a) * 42.6], turn: [0, -a, 0] }), 8); }));
  const prismBarrel = glass => {
    const mesh = model.surface((u, v) => {
      const a = u * tau; return [47 * sin(a), 233 + 42 * v, 47 * cos(a)];
    }, 40, 1, u => glass[floor(u * 10) % 5], { seam: true });
    const prism = plateArt(1280, 200, (c, w, h) => {
      for (let i = 0; i < 10; i++) {
        const col = FIVE[i % 5];
        c.save(); c.translate(128 * i, 0);
        c.fillStyle = fade(c, 0, 0, 128, h, deep(col, 0.74), col, light(col, 0.6), col, deep(col, 0.64)); c.fillRect(0, 0, 128, h);
        poly(c, [[0, 0], [64, 100], [128, 0]], rgba(white, 0.33), cream, 2);
        poly(c, [[0, h], [64, 100], [128, h]], rgba('#0f062b', 0.39), cream, 2);
        poly(c, [[64, 36], [107, 100], [64, 164], [21, 100]], col, '#ffe7a4', 3);
        cutStar(c, 64, 100, 34, cream, white, 0.23);
        poly(c, [[18, 0], [35, 0], [120, h], [69, h]], rgba(white, 0.29)); c.restore();
      }
    });
    for (const face of mesh.F) Object.assign(face, { tex: prism, whole: true, cut: [1, 1] });
    return mesh;
  };
  const drumMesh = () => { const glass = FIVE.map(col => mat(col, { spec: 1.2, gloss: 70, rim: 0.5, emit: 0.34, alpha: 0.92, two: true })); return join(lathe([[43, 214], [50, 216], [51, 224], [51, 230], [47, 233]], 28, brass, { hard: true }),
    prismBarrel(glass), ...Array.from({ length: 10 }, (_, i) => { const a = i * tau / 10; return move(block(3, 42, 3, brass, { bevel: 0.6 }), { at: [47.6 * sin(a), 233, 47.6 * cos(a)] }); }),
    lathe([[47, 275], [51, 277], [51, 290], [46, 294], [17, 296], [17, 303], [9, 304], [7, 300], [0, 300]], 40, brass)); };
  const along = (turnBy = 0) => mul(spun(0, 0, -PI / 2), spun(0, turnBy, 0)); // lies along x, wound by turnBy
  function toy(c, P, L, place, wound, roll = 0) { // place: { at (the eyepiece's middle), yaw, scale }
    const s = place.scale || 1, Y = spun(0, place.yaw || 0, 0), one = place.at, items = [...faces(c, P, once('tube', tubeMesh), { at: one, R: mul(Y, along(roll)), scale: s }, L), ...faces(c, P, once('drum', drumMesh), { at: one, R: mul(Y, along(wound + roll)), scale: s }, L)];
    paintAll(items);
  }
  // A machined lip, with inlaid hour marks, right on the plane of the lens.
  function dial(c, eye, u, d, T) {
    const k = P => [(P[0] - eye[0]) / 10, (P[1] - eye[1]) / 10];
    c.save(); c.transform(...k(u), ...k(d), eye[0], eye[1]); c.globalAlpha *= rise(T, 9.4, 10.7);
    circle(c, 0, 0, 42, '#1a1029', 4.4);
    for (const r of [40, 44, 46.2]) circle(c, 0, 0, r, '#ffc666', 0.46);
    for (let i = 0; i < 96; i++) {
      const a = tau * i / 96;
      if (i % 12) line(c, [polar(40.8, a), polar(i % 3 ? 42 : 43.1, a)], '#ffca71', 0.24);
      else {
        const [x, y] = polar(42, a);
        disc(c, x, y, 1.85, '#ffdd96'); disc(c, x, y, 1.46, '#4a3c9c');
        cutStar(c, x, y, 1.36, '#9dfcff'); glow(c, x, y, 5, '#97f7ff', 0.5);
      }
    }
    c.restore();
  }

  // ---- Act 1, before the eyepiece: a sill at night, the toy on its two rests, and the key that fits its end. ----
  const lens = (() => { // where the camera stands and looks, up to the glass
    const K = [[0, [250, 210, -560], [226, 86, 0]], [4.6, [262, 150, -430], [232, 82, 0]], [7.4, [170, 140, -390], [160, 76, 0]], [9.6, [-230, 140, -290], [60, 72, 0]], [11.2, [-330, 104, -90], [6, AXIS, 0]]];
    return (T, last) => { const all = [...K, [LOOK, [6 - last, AXIS, 0], [120, AXIS, 0]]]; let i = 1; while (i < all.length - 1 && T > all[i][0]) i++; const u = ease(phase(T, all[i - 1][0], all[i][0])); return { at: vec.mix(all[i - 1][1], all[i][1], i === all.length - 1 ? 1 - pow(1 - phase(T, all[i - 1][0], all[i][0]), 2.2) : u), to: vec.mix(all[i - 1][2], all[i][2], u) }; };
  })();
  const WIND = [5, 7.4], wound = T => PI * ease(phase(T, ...WIND));
  function sill(b, c, T, X, Y, res) {
    const R = min(FAR, hypot(X, Y) + 70), v = lens(T, 700 * EYE / R);
    // Keep the tip and bow in a portrait frame all the way to the slot.
    const portrait = clamp((710 - X) / 210, 0, 1) * (1 - rise(T, 7.6, 9.5)),
      P = space.aim(v.at, add(v.to, [1, 0, 0], portrait * (60 - 44 * rise(T, 3.8, 5.4))), 0, { f: 700 - 147 * portrait, near: 5 }), wake = rise(T, 5.6, 8.4);
    const L = lamps({ amb: 0.24, sky: '#7f8fd8', ground: '#2a1a14', rim: '#bfd0ff', sun: { dir: [0.35, 0.75, 0.62], col: '#a8bcff', power: 0.75 }, points: [{ at: [-120, 330, -260], col: '#ffcf96', power: 0.95, reach: 420 }, { at: [262, AXIS, 0], col: '#ffd8a0', power: 0.9 * wake, reach: 120 }] }), B = beams(L, P.pos);
    b.fillStyle = fade(b, 0, -Y, 0, Y, '#070a1e', '#0c1030', '#0a0818'); b.fillRect(-X - 60, -Y - 60, 2 * X + 120, 2 * Y + 120);
    windowSky(b, P);
    const wood = mats.paint('#311820', { spec: 0.25, gloss: 20 }), bar = (x0, y0, x1, y1, z = 300) => slab(b, P, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], wood, B, { nu: 2, nv: 5 });
    for (const x of [-640, 186, 1010]) bar(x, 0, x + 30, 1500); for (const y of [420, 960]) bar(-1200, y, 1010, y + 22, 298); slab(b, P, [[-1500, 0, 300], [1700, 0, 300], [1700, 34, 296], [-1500, 34, 296]], wood, B, { nu: 8, nv: 1 });
    // The window returns round the right corner, in view only on the arc into the eyepiece.
    for (const y of [420, 960, 12]) slab(b, P, [[1010, y, -2000], [1010, y, 300], [1010, y + 22, 300], [1010, y + 22, -2000]], wood, B, { nu: 5, nv: 1 });
    for (const z of [-480, -1260]) slab(b, P, [[1010, 0, z], [1010, 0, z + 30], [1010, 1500, z + 30], [1010, 1500, z]], wood, B, { nu: 1, nv: 5 });
    moulding(b, P);
    for (const y of [34, 420, 960]) for (const [d, col] of [[0, '#ca8360'], [-4, '#572840'], [-8, '#1c1026']]) space.seg(b, P, [-1200, y + d, 297], [1010, y + d, 297], col, 1.7);
    slab(b, P, [[-1500, 0, -900], [1700, 0, -900], [1700, 0, 300], [-1500, 0, 300]], mats.paint('#5e2830', { spec: 0.45, gloss: 36 }), B, { nu: 18, nv: 9 });
    walnut(b, P);
    compass(b, P, [152, 0], 225, lightSet ? 64 : 96, 0.64);
    spill(b, P, [159, 0.5, -32], 308, '#ff904b', 0.29);
    for (const z of [-560, -250, 40]) for (const [d, col, wd] of [[0, 'rgba(12,5,2,.8)', 2.6], [3, 'rgba(255,214,170,.16)', 1.4]]) space.seg(b, P, [-1500, 0.4, z + d], [1700, 0.4, z + d], col, wd * P.f / max(160, hypot(P.pos[1], P.pos[2] - z)));
    // moonlight through the panes, lying on the wood
    add2(b, () => { for (const x of [-560, 260]) space.face(b, P, [[x, 0.5, 250], [x + 660, 0.5, 250], [x + 420, 0.5, -300], [x - 240, 0.5, -300]], rgba('#7f9cff', 0.085)); });
    spill(b, P, [150, 0.8, 18], 250, '#050208', 0.62, 'source-over'); if (wake > 0) for (let i = 0; i < 5; i++) spill(b, P, [255 + 46 * cos(i * 1.26 + wound(T)), 1, -20 + 90 * sin(i * 1.26 + wound(T))], 80, FIVE[i], 0.34 * wake);
    const rest = once('rest', () => { const m = block(20, 44, 92, oak, { bevel: 3 }); return join(move(m, { at: [62, 0, 0] }), move(m, { at: [182, 0, 0] }), move(block(190, 10, 60, oak, { bevel: 3 }), { at: [122, 0, 0] })); });
    for (const x of [62, 182]) spill(b, P, [x, 1, 0], 82, '#130312', 0.82, 'source-over');
    draw(c, P, rest, {}, L);
    for (const x of [62, 182]) for (const d of [6, 12, 33]) space.seg(c, P, [x - 9, d, -46], [x + 9, d, -46], '#d69b63', 1.8);
    const jolt = sin(PI * phase(T, 4.4, 4.8)) * 3;
    toy(c, P, L, { at: [jolt, AXIS, 0] }, wound(T));
    // what shows in the eyepiece from outside, then all there is
    const eye = P.proj([6, AXIS, 0]), u = P.proj([6, AXIS, -10]), d = P.proj([6, AXIS - 10, 0]);
    if (eye && u && d && P.pos[0] < 0 && wake > 0) { const k = EYE / R / 10; c.save(); c.transform((u[0] - eye[0]) * k, (u[1] - eye[1]) * k, (d[0] - eye[0]) * k, (d[1] - eye[1]) * k, eye[0], eye[1]); c.beginPath(); c.arc(0, 0, R, 0, tau); c.clip(); c.globalAlpha = wake; const near = clamp(EYE * P.f / eye[2] / R, 0.2, 1); rosette(c, T, res * Math.ceil(near * 4) / 4, X, Y); shade(c, X, Y, 0.6, 900); c.restore(); add2(c, () => glow(c, eye[0], eye[1], EYE * P.f / eye[2] * 2, '#ffd890', 0.3 * wake * (1 - rise(T, LOOK - 1.6, LOOK - 0.3)))); }
    if (eye && u && d && T > 9.4) dial(c, eye, u, d, T);
    dust(c, T, X, Y, 1 - rise(T, 10.5, 12));
    return P;
  }
  function dust(c, T, X, Y, a) { if (a > 0) for (let i = 0; i < 54; i++) disc(c, (frac(noise(i * 4) + T * 0.005 * (1 + noise(i))) * 2 - 1) * X, (frac(noise(i * 4 + 1) - T * 0.006) * 2 - 1) * Y, 0.9 + 2 * noise(i * 4 + 2), rgba('#d8e0ff', a * (0.1 + 0.22 * abs(sin(T * 0.5 + i))))); }
  // Where the key's own drawing goes, as a matrix: its tip at x on the toy's axis, turned by q about that axis.
  const KS = 0.44, SLOT = 236;
  function keyMatrix(P, tip, q, X, Y, k) {
    const at = (lx, ly) => P.proj([tip - ly * KS, AXIS + lx * KS * cos(q), lx * KS * sin(q)]), o = at(0, 0), u = at(60, 0), v = at(0, -260); if (!o || !u || !v) return null;
    return [(u[0] - o[0]) / 60, (u[1] - o[1]) / 60, (o[0] - v[0]) / 260, (o[1] - v[1]) / 260, X + o[0], Y + o[1]].map(n => n * k);
  }

  // ---- After the mirrors: one star, whole, in a sky with depth. ----
  const NOVA = [0, 330, 2600], ROLL = { end: [206, 22, -250], yaw: -2.27, scale: 0.44, far: 900 };
  const toyAt = T => { const u = phase(T, FLOOR + 1.6, REST), left = ROLL.far * pow(1 - u, 2), back2 = 7 * exp(-max(0, T - REST) * 1.6) * sin(max(0, T - REST) * 4.2) * (T > REST ? 1 : 0), d = left - back2; return { at: [ROLL.end[0] + ROLL.out[0] * d, ROLL.end[1], ROLL.end[2] + ROLL.out[2] * d], roll: d / (51 * ROLL.scale) }; };
  ROLL.out = [sin(ROLL.yaw), 0, cos(ROLL.yaw)].map(v => v * (sin(ROLL.yaw) > 0 ? 1 : -1)); // across its own axis, in from the right and the back
  const reach = T => (520 + 2150 * (1 - exp(-max(0, T - OPEN - 1.6) / 11))) * (1 - rise(T, FLOOR - 1.4, FLOOR + 1.9)); // how far the blast has got
  const novaAt = T => vec.mix(add(NOVA, [0, aloft(T), 0]), add(toyAt(FLOOR + 1.6).at, [0, 12, 0]), rise(T, FLOOR - 1, FLOOR + 1.9)), aloft = T => 1050 * rise(T, BUILD - 0.5, BUILD + 6);
  const THREADS = Array.from({ length: 250 }, (_, i) => { // threads of gas on the shell, each a wandering line
    const z = 2 * noise(i * 3 + 1) - 1, a = noise(i * 3 + 2) * tau, q = sqrt(1 - z * z); let p = [q * cos(a), z, q * sin(a)], h = noise(i + 900) * tau; const e = norm(cross(p, [0.3, 1, 0.2])), f = cross(p, e), pts = [];
    for (let j = 0; j < 14; j++) { pts.push(p.map(v => v * (0.98 + 0.06 * sin(j * 0.7 + i)))); h += (noise(i * 11 + j) - 0.5) * 0.7; p = norm(add(p, add(e.map(v => v * cos(h)), f.map(v => v * sin(h))), 0.06)); }
    return { pts, r: 0.68 + 0.36 * noise(i + 4), col: i % 3 === 2 ? cream : FIVE[floor(noise(i + 5) * 5)], w: 5 + 13 * noise(i + 6), wide: i % 4 === 0 };
  });
  const SPARKS = Array.from({ length: 1900 }, (_, i) => { const z = 2 * noise(i * 2.7 + 50) - 1, a = noise(i * 2.7 + 51) * tau, q = sqrt(1 - z * z), r = 0.25 + 0.95 * pow(noise(i + 52), 0.6); return [q * cos(a) * r, z * r, q * sin(a) * r, i % 6]; });
  // An expanding veil behind the actual 3D ejecta. Build ragged sheets from many closely
  // spaced strokes, torn and folded along one shared edge like a backlit dust cloud.
  function veil() {
    return plateArt(1600, 1600, (c, w, h) => {
      c.translate(w / 2, h / 2);
      const hues = ['#ffaa60', '#ff706f', '#e94476', '#9981fc', '#5b93ff', '#5cfff9', '#55b4ff', '#fd72ca'];
      for (let i = 0; i < 47; i++) {
        const a = i * tau / 47, col = hues[floor(a * 8 / tau)], r = 395 + noise(i * 7) * 212;
        const length = 0.25 + noise(i + 99) * 0.54, f = 28 + noise(i + 101) * 100;
        const ridge = Array.from({ length: 91 }, (_, k) => {
          const t = k / 90, b = a + length * (t - 0.5), x = 59 * b + i * 20;
          const l = r + 72 * sin(6 * b) + 52 * sin(14 * b - 0.44) + 18 * sin(x + sin(3 * x)) + 7 * sin(8 * x);
          return [b, l, sin(PI * t), sin(13 * b + i)];
        });
        const fold = d => ridge.map(([b, l, edge, twist]) => polar(l - edge * f * d * (1 + 0.3 * twist), b + 0.083 * d * edge * twist));
        const lip = fold(0);
        line(c, lip, rgba(col, 0.08), 29);
        for (let k = 12; k >= 0; k--) {
          const d = (k / 12) ** 2;
          line(c, fold(d), rgba(k ? col : light(col, 0.53), 0.1 + 0.19 * (1 - d)), k % 3 ? 2 : 6);
        }
        line(c, lip, rgba('#fff4d5', 0.6), 1.5);
        for (let j = 0; j < 55; j++) {
          const [x, y] = lip[(j * 7) % lip.length];
          disc(c, x + (noise(j + i) - 0.5) * 62, y + (noise(j + i + 2) - 0.5) * 53, 0.6 + noise(j + 50) * 1.6, rgba(col, 0.7));
        }
      }
    });
  }
  function starField() {
    return plateArt(2840, 2860, (c, w, h) => {
      pinpricks(c, w, h, 5000, 807);
      // The pale diagonal dust lane glimpsed through the window, now seen from inside it.
      for (let i = 0; i < 39; i++) {
        const x = w * noise(i + 3), y = 2080 - 0.49 * x + 225 * sin(x * 0.007) + 324 * (noise(i + 21) - 0.5);
        gas(c, ['gasBlue', 'gasViolet', 'gasBlue', 'gasGold'][i % 4], x, y, 170 + 211 * noise(i), 0.19 + 0.24 * noise(i + 3), i);
      }
      for (let i = 0; i < 6500; i++) {
        const x = w * noise(i + 20), y = 2080 - 0.49 * x + 225 * sin(x * 0.007) + 490 * (noise(i + 0.8) - 0.5);
        disc(c, x, y, 0.4 + noise(i + 0.5) ** 3 * 1.32, rgba(i % 2 ? '#fff4da' : '#89dfff', noise(i + 0.73) * 0.74));
      }
      c.globalCompositeOperation = 'destination-in';
      c.fillStyle = fade(c, 0, 0, w, 0, 'transparent', white, white, white, white, 'transparent'); c.fillRect(0, 0, w, h);
      c.fillStyle = fade(c, 0, 0, 0, h, 'transparent', white, white, white, white, 'transparent'); c.fillRect(0, 0, w, h);
    });
  }
  function nova(b, c, P, T) {
    const at = novaAt(T), R = reach(T), o = P.proj(at), k = o ? P.f / o[2] : 0, on = rise(T, OPEN - 0.5, OPEN + 2.5), dimmed = 1 - 0.45 * rise(T, BUILD, BUILD + 5), shut = rise(T, FLOOR - 1.4, FLOOR + 1.9); if (!o || on <= 0) return;
    add2(b, () => {
      const q = R * k * 1.32; b.globalAlpha = on * dimmed * (1 - shut); glow(b, o[0], o[1], q * 1.5, '#6a2a98', 0.6); glow(b, o[0], o[1], q * 0.7, '#d8502a', 0.4);
      if (q > 0 && shut < 1) {
        b.save(); b.translate(o[0], o[1]); b.rotate(-0.013 * (T - OPEN) - 0.32);
        b.globalAlpha *= 0.56; b.drawImage(once('veil', veil), -q, -q, q * 2, q * 2); b.restore();
      }
      for (const [name, s, sp, al] of [['remnant', 1, 0.012, 0.62], ['remnant2', 0.76, -0.02, 0.4], ['remnant', 0.44, 0.034, 0.26]]) { b.save(); b.translate(o[0], o[1]); b.rotate(T * sp + s * 5); b.globalAlpha = al * on * dimmed * (1 - shut); b.drawImage(pic(name), -q * s, -q * s, 2 * q * s, 2 * q * s); b.restore(); }
      b.globalAlpha = 1;
    });
    const spinA = T * 0.02, ca = cos(spinA), sa = sin(spinA), put = p => P.proj([at[0] + (p[0] * ca - p[2] * sa) * R, at[1] + p[1] * R, at[2] + (p[0] * sa + p[2] * ca) * R]);
    for (const front of [false, true]) {
      if (front) heart(b, o, k, T, on * (1 - 0.8 * shut), dimmed);
      add2(b, () => { for (const t of THREADS) { const mid = t.pts[7], z = mid[0] * sa + mid[2] * ca; if ((z < 0) !== front) continue; const q = []; for (const p of t.pts) { const s = put(p.map(v => v * t.r)); if (!s || s[2] < 120) { q.length = 0; break; } q.push([s[0], s[1]]); if (p === mid) q.z = s[2]; } if (q.length < 3) continue; const wd = clamp(t.w * P.f / q.z, 0.6, 16), al = on * dimmed * (1 - shut) * (0.34 + 0.66 * (1 - abs(z))) * (front ? 0.8 : 0.5); if (t.wide) line(b, q, rgba(t.col, 0.16 * al), wd * 4.4); line(b, q, rgba(t.col, 0.3 * al), wd * 1.2); line(b, q, rgba(light(t.col, 0.6), 0.5 * al), wd * 0.35); } });
    }
    const cols = [...FIVE.map(q => light(q, 0.45)), '#fff4d8'];
    for (let m = 0; m < 6; m++) for (const g of [b, c]) { g.fillStyle = cols[m]; g.beginPath(); for (let i = m; i < SPARKS.length; i += 6) { const s = put(SPARKS[i]); if (!s || s[2] < 60 || (s[2] < 1000) !== (g === c)) continue; const q = clamp(4.6 * P.f / s[2], 0.9, 6); g.rect(s[0] - q / 2, s[1] - q / 2, q, q); } g.globalAlpha = on * (1 - shut) * (g === c ? 0.6 : 0.8); g.fill(); g.globalAlpha = 1; }
  }
  // The star itself: white, gold round it, and the key's eight points.
  function heart(b, o, k, T, on, dimmed) {
    const r = k * lerp(700, 250, rise(T, OPEN + 0.8, WIDE + 2.5)) * (1 - 0.45 * gate(T, LOCK[0] - 4, LOCK[0], BUILD + 3, BUILD + 6)) * (1 - 0.9 * rise(T, FLOOR - 1.4, FLOOR + 1.9)), a0 = -PI / 2 + 0.22 * (1 - rise(T, LOCK[0], LOCK[2])) * sin(T * 0.08);
    add2(b, () => { b.globalAlpha = on * lerp(0.62, 1, dimmed); glow(b, o[0], o[1], r * 5, '#ff9a4a', 0.75); glow(b, o[0], o[1], r * 2.6, cream, 0.8);
      for (let i = 0; i < 16; i++) { const a = a0 + i * PI / 8, l = r * (i % 2 ? 1.9 : 5.4), v = r * (i % 2 ? 0.2 : 0.27); poly(b, [[o[0] + cos(a + 1.5) * v, o[1] + sin(a + 1.5) * v], [o[0] + cos(a) * l, o[1] + sin(a) * l], [o[0] + cos(a - 1.5) * v, o[1] + sin(a - 1.5) * v]], fade(b, o[0], o[1], o[0] + cos(a) * l, o[1] + sin(a) * l, rgba('#fffbe8', 0.95), rgba(cream, 0.5), rgba('#ff9a4a', 0))); }
      const g = b.createRadialGradient(o[0], o[1], 0, o[0], o[1], r); g.addColorStop(0, white); g.addColorStop(0.5, '#fff6d8'); g.addColorStop(1, rgba(cream, 0)); disc(b, o[0], o[1], r, g); b.globalAlpha = 1; });
  }
  function sky(b, P, T, X, Y) {
    b.fillStyle = fade(b, 0, -Y, 0, Y, '#0b0626', '#140a34', '#080418'); b.fillRect(-X - 60, -Y - 60, 2 * X + 120, 2 * Y + 120);
    const far = P.proj(add(P.pos, [0, 0, 3600]));
    if (far && T < FLOOR + 3) {
      b.save(); b.globalAlpha *= 0.88 * (1 - rise(T, FLOOR - 1.5, FLOOR + 3));
      b.drawImage(once('field', starField), far[0] - 1420, far[1] - 1430, 2840, 2860); b.restore();
    }
    for (let i = 0; i < 260; i++) { const p = P.proj([P.pos[0] + (noise(i) - 0.5) * 9000, P.pos[1] + (noise(i + 0.4) - 0.5) * 9000, P.pos[2] + 3600]); if (p) disc(b, p[0], p[1], 0.6 + 1.6 * pow(noise(i + 3), 2), rgba(i % 5 ? '#dfe6ff' : '#ffdca8', 0.3 + 0.55 * noise(i + 4))); }
  }

  // The mirrors falling open: the last picture, cut along the eight mirrors, each pane swinging out from its far edge like
  // a petal and past us. Every pane is drawn in strips parallel to its hinge, so the perspective is true.
  let flat;
  function panes(c, T, res, X, Y) {
    const R = min(FAR, hypot(X, Y) + 70), q = res, n = Math.ceil(2 * R * q); if (!flat || flat.width !== n) flat = texture(n, n, () => {});
    const g = flat.getContext('2d'); g.clearRect(0, 0, n, n); g.save(); g.scale(q, q); g.translate(R, R); g.lineCap = g.lineJoin = 'round'; rosette(g, T, res, X, Y); shade(g, X, Y, 0.6); g.restore();
    const Z = R * 1.3, hold = 0.05 * sin(T * 0.11) + 0.02 * sin(T * 0.6) + spinOf(T), N = 15, open = tan(PI / 8), order = [0, 4, 2, 6, 5, 1, 7, 3];
    for (let i = 0; i < 8; i++) {
      const k = order[i], u = phase(T, OPEN + i * 0.13, OPEN + 5.1 + i * 0.13), phi = 2.3 * pow(u, 2.1); if (u >= 1) continue;
      const x = r => R - (R - r) * cos(phi), z = r => Z / max(Z * 0.07, Z - (R - r) * sin(phi)), dark = clamp(sin(phi) * 0.5 + (phi > PI / 2 ? 0.35 : 0), 0, 0.85);
      c.save(); c.rotate(hold + k * PI / 4);
      for (let s = 0; s < N; s++) { const r0 = R * s / N, r1 = R * (s + 1) / N, a = x(r0) * z(r0), b = x(r1) * z(r1), m = z((r0 + r1) / 2), sl = (b - a) / (r1 - r0); if (abs(sl) < 0.002 || (abs(a) > R * 1.6 && abs(b) > R * 1.6)) continue;
        c.save(); c.transform(sl, 0, 0, m, a - r0 * sl, 0); c.beginPath(); c.moveTo(r0 - 0.4, -r0 * open - 0.4); c.lineTo(r1 + 1, -r1 * open - 0.4); c.lineTo(r1 + 1, r1 * open + 0.4); c.lineTo(r0 - 0.4, r0 * open + 0.4); c.closePath(); c.clip(); c.rotate(-hold - k * PI / 4); c.drawImage(flat, -R, -R, 2 * R, 2 * R); if (dark > 0) { c.fillStyle = 'rgba(8,4,22,' + dark.toFixed(3) + ')'; c.fillRect(-R, -R, 2 * R, 2 * R); } c.restore(); }
      if (u > 0) for (const e of [-1, 1]) { const p = [0, 0.33, 0.66, 1].map(v => [x(v * R) * z(v * R), e * v * R * open * z(v * R)]); add2(c, () => { line(c, p, rgba('#ffd9a0', 0.3), 12);
          const lip = 10 * sin(phi);
          line(c, p.map(([x, y]) => [x, y - e * lip]), rgba(FIVE[k % 5], 0.68), 4);
          line(c, p, rgba(white, 0.85), 2.6); }); }
      c.restore();
    }
  }
  const { tan } = Math;

  // Shards of the mirrors: thrown out, left hanging, then called in to build the robot.
  const SHARDS = Array.from({ length: 150 }, (_, i) => { const a = noise(i * 5 + 1) * tau, m = 3 + floor(noise(i * 5 + 2) * 2.4), s = 13 + 44 * pow(noise(i * 5 + 3), 1.6); return { a, hang: [(noise(i + 61) - 0.5) * 2100, 330 + (noise(i + 62) - 0.5) * 1500, -300 + 1900 * noise(i + 63)], pts: Array.from({ length: m }, (_, j) => { const q = j * tau / m + 0.7 * noise(i + j * 3), l = s * (0.6 + 0.6 * noise(i * 3 + j)); return [l * cos(q), l * sin(q), 0]; }), when: 0.2 + 6.4 * noise(i + 64) }; });
  function shard(c, P, q, i, T, to) {
    const out = 1 - pow(1 - phase(T, OPEN + 1.4 + 1.6 * noise(i + 9), WIDE + 6), 3); if (T < OPEN + 1.4) return null;
    const from = [420 * cos(q.a), 330 + 420 * sin(q.a), -520], go = pow(phase(T, BUILD + q.when, BUILD + q.when + 2.5), 1.7); if (go >= 1) return null;
    let p = add(vec.mix(from, q.hang, out), [16 * sin(T * 0.3 + i), 13 * cos(T * 0.25 + i * 2), 0]); p = vec.mix(p, to, go); const R = spun(T * (0.25 + 0.3 * noise(i)) + i, T * 0.21 + i * 2, i + 0.2 * T), s = 1 - 0.55 * go;
    const pts = q.pts.map(v => P.proj(add(p, app(R, v), s))); if (pts.some(v => !v || v[2] < 60)) return null;
    const n = app(R, [0, 0, 1]), v = norm(sub(p, P.pos)), rf = sub(v, n, 2 * dot(v, n)), sun = pow(max(0, dot(rf, norm(sub(NOVA, p)))), 7), col = blend('#241a54', FIVE[i % 5], 0.35 + 0.4 * abs(n[0])), a = rise(T, OPEN + 1.4, OPEN + 2.6);
    return { d: hypot(...sub(p, P.pos)), draw: () => { const b = c.globalAlpha; c.globalAlpha = b * a; poly(c, pts, fade(c, pts[0][0], pts[0][1], pts[2][0], pts[2][1], light(blend(col, '#fff0c8', sun), 0.35), blend(col, '#ffe6b0', sun), deep(col, 0.35 * (1 - sun))), rgba('#f4f0ff', 0.8), 1.2);
      const centre = P.proj(p);
      if (centre && s * P.f / centre[2] > 0.52) facets(c, pts, centre[0], centre[1], col, T * 0.22 + i);
      c.globalAlpha = b; } };
  }

  // The five, alone in all that room, and then not. y runs up here; gem() wants it down.
  const HUNG = [[-560, 690, 420], [520, 120, 60], [-430, 10, -120], [330, 640, 240], [690, 430, 820]], MEET = [0, 330, -210], SIZEUP = 1.5;
  const LOCKS = [LOCK[0], LOCK[0], LOCK[1], LOCK[2], LOCK[2]];
  function pieces(c, P, T, items) {
    const gone = rise(T, BUILD + 1.8, BUILD + 5); if (T < OPEN + 0.5 || gone >= 1) return;
    const halo = P.proj(MEET);
    if (halo) spillFlat(c, halo, 315 * P.f / halo[2], '#0a0428', 0.55 * rise(T, LOCK[0] - 3, LOCK[0]) * (1 - gone));
    FIVE.forEach((_, i) => {
      const L = LOCKS[i], near = ease(phase(T, L - 7.4, L - 1.3)), snap = pow(phase(T, L - 1.1, L), 2.6), h = GEMS[i].home, gap = lerp(2.5, 1, snap), hang = add(HUNG[i], [26 * sin(T * 0.23 + i * 2), 20 * cos(T * 0.19 + i), 0]);
      const m = [MEET[0] + h[0] * gap * SIZEUP, MEET[1] - h[1] * gap * SIZEUP, MEET[2]], swing = sin(PI * near) * 150, p0 = vec.mix(hang, m, near), p = vec.mix([p0[0] + swing * (i % 2 ? 1 : -1), p0[1] + swing * 0.4, p0[2]], NOVA, pow(gone, 2)), tumble = 1 - ease(phase(T, L - 5, L - 1.2)), R = spun((0.7 * sin(T * 0.5 + i) + 0.3) * tumble, 0.9 * sin(T * 0.37 + i * 2) * tumble, (0.3 * T + i) * tumble - (1 - tumble) * 0);
      const lit = gate(T, L - 0.05, L + 0.1, L + 0.5, L + 2.2), al = rise(T, OPEN + 1, WIDE) * (1 - rise(gone, 0.75, 1));
      items.push({ d: hypot(...sub(p, P.pos)), draw: () => { const o = P.proj(p); if (o && near < 1) spillFlat(c, o, 190 * P.f / o[2], '#0a0428', 0.62 * al * (1 - near)); gem(c, i, { at: [p[0], -p[1], p[2]], R, s: SIZEUP * lerp(1.15, 1, near), wear: 1, P, a: al, hot: 0.9 * lit, lamp: 0.34, solid: 1 }); } });
    });
    // where two worn edges meet, light runs along the join; when all five are home it goes out in a ring
    const o = P.proj(MEET), k = o && P.f / o[2]; if (!o) return;
    items.push({ d: 0, draw: () => add2(c, () => {
      for (const t of LOCK) { const a = gate(T, t - 0.05, t + 0.15, t + 0.5, t + 1.8); if (a > 0) { const n = LOCK.indexOf(t), cut = n === 0 ? [1] : n === 1 ? [2] : [0, 3, 4]; for (const j of cut) { const q = cutLine(j).map(v => P.proj([MEET[0] + v[1][0] * SIZEUP, MEET[1] - v[1][1] * SIZEUP, MEET[2] - 12])).filter(Boolean).map(v => [v[0], v[1]]); line(c, q, rgba(cream, 0.4 * a), 13 * k); line(c, q, rgba(white, 0.95 * a), 3.4 * k); } glow(c, o[0], o[1], 170 * k, cream, 0.5 * a); } }
      const w1 = phase(T, LOCK[2], LOCK[2] + 3); if (w1 > 0 && w1 < 1) for (const [d, wd, al] of [[0, 22, 0.35], [0, 5, 0.9], [-40, 9, 0.3]]) { c.beginPath(); c.arc(o[0], o[1], max(1, (100 + 1300 * ease(w1) + d) * k), 0, tau); c.strokeStyle = rgba(cream, al * (1 - w1)); c.lineWidth = wd * k; c.stroke(); }
    }) });
  }

  // The robot, built from the shards: each solid of parts one to six comes in as glass and turns to metal where it belongs.
  // The arm frames come out of the star last, white-hot, and cool.
  const middle = M => [0, 1, 2].map(d => { const v = M.V.map(p => p[d]); return (max(...v) + min(...v)) / 2; });
  const body = () => once('body', () => solidsOf(robot([1, 2, 3, 4, 5, 6])).map((M, i) => { const at = middle(M); return { M: move(M, { at: at.map(v => -v) }), at, i, when: 0.6 + 4.6 * (at[1] / 480) + 0.9 * noise(i + 3), from: [at[0] * 2.6 + (noise(i + 11) - 0.5) * 900, at[1] + (noise(i + 12) - 0.5) * 700, 300 + 700 * noise(i + 13)] }; }));
  const arms = () => once('arms', () => [-1, 1].map(s => { const M = join(...solidsOf(robot([7])).filter(m => middle(m)[0] * s > 0)), at = middle(M); return { s, at, M: move(M, { at: at.map(v => -v) }) }; }));
  const metal = () => once('metal', () => robotLook({
    frame: mats.metal('#c1ceec', { spec: 1.1, gloss: 52, metal: 0.55 }),
    steel: mats.metal('#6f6595', { metal: 0.65, rim: 0.35 })
  })), glassy = () => once('glassy', () => { const g = (col, a = 0.5) => mat(col, { spec: 1.4, gloss: 60, rim: 0.9, emit: 0.16, alpha: a }); return { frame: g('#b9c4ff'), steel: g('#9a8ae8'), dark: g('#6a4ac0'), red: g(RED), cobalt: g(BLUE), ivory: g('#ffffff'), gold: g(YELLOW), white: g(white), green: g(GREEN), lens: g(cream), seam: g('#4a3a90') }; });
  const heats = {}; const hotLook = h => { const n = Math.round(h * 24), l = metal(); return n <= 0 ? l : heats[n] ||= Object.fromEntries(['frame', 'steel', 'dark'].map(k => [k, mat(blend(heatOf(n / 24, l[k].col), white, n > 20 ? 0.3 : 0), { emit: 0.95 * n / 24, spec: lerp(1.2, 0.2, n / 24), gloss: 40, metal: 0.5 * (1 - n / 24), rim: 0.3 })])); };
  function robotOn(c, P, L, T, from, items) { // from: how the shards see it, for their targets
    const B = beams(L, P.pos), o = { beams: B };
    for (const q of body()) {
      const u = phase(T, BUILD + q.when, BUILD + q.when + 2.6), e = 1 - pow(1 - u, 2.6), m = rise(T, BUILD + q.when + 2.2, BUILD + q.when + 4); if (u <= 0) continue;
      const at = vec.mix(q.from, q.at, e), t = 1 - e, R = spun(4 * t * (noise(q.i) - 0.3), 5 * t * (noise(q.i + 1) - 0.5), 3 * t), a = rise(u, 0, 0.35);
      if (m < 1) items.push(...faces(c, P, q.M, { at, R }, L, { ...o, look: glassy(), alpha: a * (1 - m) })); if (m > 0) items.push(...faces(c, P, q.M, { at, R }, L, { ...o, look: metal(), alpha: m }));
    }
    for (const q of arms()) {
      const u = rise(T, ARMS, ARMS + 5.6), s = pow(phase(T, SEAT - 1.4, SEAT), 2.4); if (T < ARMS) continue;
      const h = armHeat(T), side = [q.at[0] + q.s * lerp(150, 0, s), q.at[1] + 24 * (1 - s), q.at[2]], start = [q.s * 40, 330, 1900], arc = sin(PI * u), at = add(vec.mix(start, side, u), [q.s * 210 * arc, 90 * arc, 0]), t = 1 - rise(T, ARMS + 1.5, SEAT - 1.6), R = spun(2.2 * t * PI, q.s * 1.4 * t * PI, q.s * 0.7 * t), o2 = P.proj(at);
      items.push(...faces(c, P, q.M, { at, R }, L, { ...o, look: hotLook(h), alpha: rise(T, ARMS, ARMS + 0.8) }));
      if (o2 && h > 0.03) items.push({ d: hypot(...sub(at, P.pos)) + 60, draw: () => {
        // Slag trails leave the glowing arm frames on the last turn out of the star.
        const strength = gate(T, ARMS + 0.55, ARMS + 2, SEAT - 0.6, SEAT + 1.1);
        if (!strength) return;
        for (let i = 0; i < (lightSet ? 29 : 56); i++) {
          const z = frac(noise(i) + T * (0.5 + 0.35 * noise(i + 8))), x = noise(i + 9) - 0.5;
          const origin = add(at, app(R, [x * 21, 125 * (noise(i + 5) - 0.5), 0]));
          const velocity = [x * 87 - q.s * 145 * (1 - u), 23 + 112 * noise(i + 19) - 178 * z, 80 + 510 * (1 - u)];
          const p = P.proj(add(origin, velocity, z)), tail = P.proj(add(origin, velocity, z + 0.1));
          if (!p || !tail) continue;
          const al = strength * (1 - z) * sin(PI * z);
          line(c, [p, tail], rgba(cream, al), 1.8); glow(c, p[0], p[1], 8, '#ff6820', al);
        }
      } });
      if (o2 && h > 0.03) items.push({ d: hypot(...sub(at, P.pos)) + 40, draw: () => add2(c, () => { glow(c, o2[0], o2[1], 210 * P.f / o2[2], '#ff7a2a', 0.62 * h); glow(c, o2[0], o2[1], 100 * P.f / o2[2], '#ffe0a0', 0.4 * h); }) });
    }
  }
  const armHeat = T => 1 - 0.55 * rise(T, ARMS + 2.4, SEAT) - 0.45 * rise(T, SEAT + 0.2, SEAT + 6);

  // The light the toy throws: the key's own star, its ring and the five small stars, as a picture in light.
  const thrown = () => once('thrown', () => texture(560, 560, (c, w) => {
    c.translate(w / 2, w / 2); c.scale(w / 160, w / 160); const starAt = (x, y, r, q, n, a0 = -PI / 2) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = a0 + i * PI / n, l = i % 2 ? q : r; c.lineTo(x + l * cos(a), y + l * sin(a)); } c.closePath(); };
    const lay = (col, a, blur) => { c.shadowColor = col; c.shadowBlur = blur; c.fillStyle = rgba(col, a); c.strokeStyle = rgba(col, a); };
    c.beginPath(); c.arc(0, 0, 58, 0, tau); lay(cream, 0.85, 14); c.lineWidth = 2.6; c.stroke();
    GEMS.forEach((g, i) => { c.beginPath(); for (const p of g.pts) c.lineTo((p[1][0] + g.home[0]) * 0.47, (p[1][1] + g.home[1]) * 0.47); c.closePath(); lay(FIVE[i], 0.95, 8); c.fill(); }); // the star, still in its five pieces
    starAt(0, 0, 26, 10, 8); lay('#fff4cc', 0.95, 16); c.fill();
    FIVE.forEach((col, i) => { const a = -PI / 2 + i * tau / 5; starAt(58 * cos(a), 58 * sin(a), 12.5, 5.2, 5); lay(col, 1, 14); c.fill(); c.fill();
      c.shadowBlur = 0; c.strokeStyle = rgba('#ffefc2', 0.8); c.lineWidth = 0.54; c.stroke();
      for (let j = 0; j < 5; j++) {
        const x = 58 * cos(a), y = 58 * sin(a), u = -PI / 2 + j * tau / 5, v = u + PI / 5;
        poly(c, [[x, y], [x + 12.5 * cos(u), y + 12.5 * sin(u)], [x + 5.2 * cos(v), y + 5.2 * sin(v)]], 'rgba(255,240,196,.35)');
      } });
  }));
  // Last light. A fixed astronomical instrument in the bay, built to the same pattern as
  // the small instrument on the sill. Keep the face dark for the actual moving projection.
  function observatory() {
    return plateArt(3072, 1792, (c, w, h) => {
      c.fillStyle = fade(c, 0, 0, 0, h, '#070920', '#211943', '#35467a', '#101127');
      c.fillRect(0, 0, w, h); pinpricks(c, w, h, 2100, 1);
      c.translate(w / 2, h);
      const rail = (x, y, width, height, cols) => {
        c.fillStyle = fade(c, x, y, x + width, y, ...cols); c.fillRect(x, y, width, height);
      };
      const bronze = ['#28111e', '#864b42', '#ffd48b', '#bd8049', '#5c302a', '#1b1023'];
      const blue = ['#09071a', '#42649a', '#26203f', '#09081b', '#6c6683', '#17112c'];
      // Vault ribs, louvres and balconies over the lake. Small lights give the room a scale.
      for (const side of [-1, 1]) {
        c.save(); c.scale(side, 1);
        for (let i = 0; i < 6; i++) {
          const a = i * 0.138;
          line(c, [[0, -335], [2100 * sin(a), -335 - 2100 * cos(a)]], '#0b0b24', 13);
          line(c, [[0, -335], [2100 * sin(a), -335 - 2100 * cos(a)]], '#50415c', 4);
        }
        for (let i = 0; i < 3; i++) {
          c.save(); c.translate(842 + 452 * i, -96);
          c.beginPath(); c.arc(0, -512, 167, PI, tau); c.lineTo(167, 0); c.lineTo(-167, 0); c.closePath();
          c.lineWidth = 76; c.strokeStyle = '#0b0c24'; c.stroke();
          for (const [width, col] of [[51, '#424472'], [37, '#141433'], [26, '#90705a'], [20, '#16142e'], [7, '#ddb670']]) {
            c.lineWidth = width; c.strokeStyle = col; c.stroke();
          }
          c.save(); c.clip();
          c.drawImage(once('lake', lake), -1150 - i * 355, -902, 3200, 980);
          c.fillStyle = fade(c, 0, -630, 0, 0, 'rgba(8,4,44,.15)', 'rgba(18,22,55,.47)'); c.fillRect(-170, -700, 340, 701);
          for (const x of [-83, 83]) rail(x - 5, -670, 10, 675, blue);
          for (const y of [-514, -246, -65, -57]) line(c, [[-170, y], [170, y]], '#19132a', 10);
          for (let x = -160; x < 168; x += 23) rail(x, -58, 5, 60, bronze);
          circle(c, 0, -517, 101, '#ca8d54', 5, PI, tau);
          cutStar(c, 0, -518, 57, '#ffdc88', '#46253f', 0.2);
          glow(c, 0, -518, 112, '#fb914b', 0.55); c.restore();
          poly(c, [[-259, -747], [-222, -851], [-184, -747]], '#142048', '#b78454', 3);
          rail(-265, -751, 88, 12, bronze);
          cutStar(c, -222, -806, 21, cream); glow(c, -222, -806, 56, '#f68941', 0.58);
          rail(-258, -739, 74, 805, blue); rail(-247, -739, 12, 703, bronze);
          rail(-227, -690, 8, 688, bronze);
          for (let j = 0; j < 4; j++) rail(-275 + j * 5, -127 - 23 * j, 106 - j * 10, 17, bronze);
          for (let j = 0; j < 9; j++) rail(-157, 18 + j * 9, 315, 4, blue);
          for (const x of [-158, 158]) {
            rail(x - 9, -374, 18, 94, bronze); rail(x - 3, -362, 6, 69, ['#ffaf70', '#fff0c7']);
            glow(c, x, -325, 70, '#ffad53', 0.68);
          }
          c.restore();
        }
        c.restore();
      }
      for (const [r, col, width] of [[1040, '#141535', 36], [1028, '#99725c', 6], [884, '#080c28', 28], [873, '#976342', 6], [814, '#766995', 3]]) {
        circle(c, 0, -90, r, col, width, PI, tau);
      }
      for (const [y, width, col] of [[-27, 53, '#070719'], [-44, 3, '#e6ab74'], [-30, 6, '#6c5973'], [-8, 3, '#836183']]) line(c, [[-w / 2, y], [w / 2, y]], col, width);
      c.translate(0, -406);
      const field = c.createRadialGradient(0, 0, 50, 0, 0, 589);
      ['#060520', '#120e2f', '#1b1341', '#373474', '#111338'].forEach((col, i) => field.addColorStop(i / 4, col));
      disc(c, 0, 0, 601, field);
      const gilt = fade(c, -482, -314, 414, 214, '#94634b', '#ffe695', '#a86043', '#f7ca72', '#633643');
      for (const [r, col, width] of [[597, '#10091f', 37], [593, gilt, 13], [576, '#7b6684', 5], [547, '#090b24', 44], [570, gilt, 2], [525, gilt, 6], [510, '#af7b6d', 2], [474, '#8062a3', 2], [458, '#080923', 24], [445, gilt, 3], [402, '#685796', 1.5]]) {
        circle(c, 0, 0, r, col, width);
      }
      for (let i = 0; i < 192; i++) {
        const a = i * tau / 192;
        line(c, [polar(565, a), polar(i % 4 ? 553 : 532, a)], i % 4 ? '#876060' : '#efbc6b', i % 4 ? 2 : 4);
        if (i % 3 === 0) line(c, [polar(450, a), polar(465, a)], '#6b609e', 3);
        if (i % 12) continue;
        const [x, y] = polar(542, a);
        disc(c, x, y, 27, '#100e2e'); circle(c, x, y, 26, gilt, 4);
        cutStar(c, x, y, 23, '#8cd9ff', '#80bfec', 0.25);
        glow(c, x, y, 62, '#4999ff', 0.52);
        line(c, [polar(507, a), polar(473, a + PI / 16), polar(507, a + PI / 8)], '#cda067', 2.4);
      }
      for (let i = 0; i < 840; i++) {
        const r = 100 + 417 * sqrt(noise(i)), a = noise(i + 7.1) * tau;
        disc(c, ...polar(r, a), 0.9 + noise(i + 0.43) ** 4 * 1.95, rgba('#91ceff', 0.18 + 0.54 * noise(i + 3)));
      }
      // Fade into the sill, so the edge of the screen never cuts off the bright scales.
      c.fillStyle = fade(c, 0, 210, 0, 406, 'rgba(14,10,34,0)', '#0c0c22'); c.fillRect(-635, 210, 1270, 196);
    });
  }

  function bayLight(b, P, on) {
    const wall = [[-1536, 0, 458], [1536, 0, 458], [1536, 1792, 458], [-1536, 1792, 458]];
    model.pin(b, P, wall, once('observatory', observatory), { nu: 8, nv: 6, steady: true });
    // A little reflected light on the deck under the ports and the old brass scale.
    for (const s of [-1, 1]) {
      spill(b, P, [s * 820, 1, 300], 465, '#657eff', 0.37);
      spill(b, P, [s * 660, 1, 400], 173, '#ff9a4a', 0.4);
      for (const x of [482, 507, 694, 731, 1010]) {
        space.seg(b, P, [s * x, 1, 456], [s * x, 1, -800], 'rgba(152,141,211,.28)', 2.1);
      }
    }
    compass(b, P, [0, 0], 344, lightSet ? 64 : 128, 0.54);
    spill(b, P, [0, 1, 109], 390, '#664ddb', 0.36);
    spill(b, P, [0, 1, -82], 235, '#ffa071', 0.23 * on);
  }

  let stage;
  function finale(b, c, T, X, Y, res, view) {
    const V = view || eyes(T), P = space.aim(V.at, V.to, 0, { f: V.f || 700, near: 6 }), dusk = rise(T, FLOOR - 1.5, FLOOR + 3), on = rise(T, REST - 4.2, REST - 0.6) * (1 - rise(T, HOME, HOME + 2.4)), items = [];
    sky(b, P, T, X, Y);
    if (T < FLOOR + 1.9) nova(b, c, P, T);
    const roll = toyAt(T), nose = add(roll.at, [cos(ROLL.yaw) * LONG * ROLL.scale, 0, -sin(ROLL.yaw) * LONG * ROLL.scale]), turned = -roll.roll * 0.62;
    const L = lamps({ amb: lerp(0.3, 0.26, dusk), sky: '#8a86d8', ground: '#3a2036', rim: '#ffd9a0', sun: { dir: norm([-0.4, 0.55, -0.72]), col: '#cfd6ff', power: lerp(0.85, 0.7, dusk) }, points: [{ at: [240, 620, 520], col: '#ffb060', power: 1.7 * (1 - dusk), reach: 700 }, { at: [-420, 300, 360], col: '#c070ff', power: 1.2 * (1 - 0.85 * dusk), reach: 600 }, ...(T > ARMS + 3 ? [{ at: [0, 330, -150], col: '#ff8a3a', power: 0.55 * armHeat(T) * rise(T, ARMS + 3, SEAT), reach: 200 }] : []), ...(on > 0 ? [{ at: add(nose, [0, 24, 0]), col: '#ffe0a0', power: 0.7 * on, reach: 190 }] : [])] });
    if (dusk > 0) { // the bay comes up round it: a floor and a far wall, dark enough for the light to show
      // The tiny lamp moves across the tessellated deck. Project its light directly
      // instead of sampling it only at the widely spaced vertices.
      const B = beams({ ...L, points: [] }, P.pos), deck = mats.paint('#1a173a', { spec: 0.64, gloss: 42 });
      b.save(); b.globalAlpha *= dusk;
      slab(b, P, [[-1500, 0, -800], [1500, 0, -800], [1500, 0, 460], [-1500, 0, 460]], deck, B, { nu: 23, nv: 12 });
      bayLight(b, P, on);
      spill(b, P, nose.map((v, i) => i === 1 ? 1 : v), 156, cream, 0.37 * on);
      spill(b, P, [0, 0.8, 0], 230, '#02020a', 0.7, 'source-over'); spill(b, P, [roll.at[0] - 40, 0.8, roll.at[2] + 40], 110, '#02020a', 0.6, 'source-over'); b.restore();
    }
    // the shards and the pieces, then the robot on a stage of its own, so that the light can fall on it and nowhere else
    const goals = body(); SHARDS.forEach((q, i) => { const s = shard(b, P, q, i, T, goals[i % goals.length].at); if (s) items.push(s); }); pieces(b, P, T, items); paintAll(items);
    if (T > BUILD) {
      const wd = b.canvas.width, ht = b.canvas.height; if (!stage || stage.width !== wd || stage.height !== ht) stage = texture(wd, ht, () => {});
      const g = stage.getContext('2d'), list = []; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, wd, ht); g.translate(wd / 2, ht / 2); g.scale(res, res); g.lineCap = g.lineJoin = 'round'; robotOn(g, P, L, T, null, list); paintAll(list);
      const lay = (c2, a) => { c2.save(); c2.globalAlpha *= a; c2.drawImage(stage, -wd / 2 / res, -ht / 2 / res, wd / res, ht / res); c2.restore(); };
      const o = P.proj([0, 314, -14]), size = o && 236 * P.f / o[2];
      if (on > 0 && o) { // on the far wall first, with the robot's own shadow in it
        add2(b, () => { b.save(); b.translate(o[0], o[1]); b.rotate(turned); b.globalAlpha *= 0.86 * on * dusk; b.drawImage(thrown(), -size * 1.06, -size * 1.06, 2.12 * size, 2.12 * size); b.restore(); });
        const h = once('hush', () => texture(2, 2, () => {})); if (h.width !== wd >> 1 || h.height !== ht >> 1) { h.width = wd >> 1; h.height = ht >> 1; } const hc = h.getContext('2d'); hc.globalCompositeOperation = 'copy'; hc.drawImage(stage, 0, 0, h.width, h.height); hc.globalCompositeOperation = 'source-in'; hc.fillStyle = '#0a0b1e'; hc.fillRect(0, 0, h.width, h.height);
        b.save(); b.globalAlpha *= 0.55 * on * dusk; b.translate(-52, -20); b.scale(1.08, 1.08); b.drawImage(h, -wd / 2 / res, -ht / 2 / res, wd / res, ht / res); b.restore();
      }
      if (dusk > 0) {
        const foot = P.proj([0, 0, -21]);
        if (foot) {
          b.save(); b.globalAlpha *= 0.17 * dusk;
          b.translate(0, foot[1]); b.scale(1, -0.65); b.translate(0, -foot[1]);
          lay(b, 1); b.restore();
        }
      }
      lay(b, 1);
      if (on > 0 && o) { const s = size; g.globalCompositeOperation = 'source-in'; g.fillStyle = black; g.save(); g.fillRect(-X - 50, -Y - 50, 2 * X + 100, 2 * Y + 100); g.restore(); g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 2; i++) { g.save(); g.translate(o[0], o[1]); g.rotate(turned); g.drawImage(thrown(), -s, -s, 2 * s, 2 * s); g.restore(); } b.save(); b.globalCompositeOperation = 'lighter'; lay(b, 0.63 * on); b.restore(); }
      g.restore();
      const click = gate(T, SEAT - 0.04, SEAT + 0.08, SEAT + 0.4, SEAT + 1.6); if (click > 0) for (const q of arms()) { const p = P.proj(q.at); if (p) add2(b, () => { glow(b, p[0], p[1], 150 * P.f / p[2], cream, 0.6 * click); for (let i = 0; i < 26; i++) { const a = noise(i + q.s) * tau, u = T - SEAT, l = (30 + 190 * noise(i + 8)) * u * P.f / p[2]; if (u > 0 && u < 1) line(b, [[p[0] + cos(a) * l, p[1] + sin(a) * l + 60 * u * u], [p[0] + cos(a) * l * 0.8, p[1] + sin(a) * l * 0.8 + 50 * u * u]], rgba('#ffd890', 1 - u), 2.2); } }); }
    }
    if (T > FLOOR + 1.4) {
      if (on > 0) { const p = P.proj(nose), q = P.proj([0, 314, -14]); if (p && q) add2(b, () => { const s = 118 * P.f / q[2], d = atan2(q[1] - p[1], q[0] - p[0]) + PI / 2; poly(b, [[p[0] - 7, p[1]], [q[0] - cos(d) * s, q[1] - sin(d) * s], [q[0] + cos(d) * s, q[1] + sin(d) * s], [p[0] + 7, p[1]]], fade(b, p[0], p[1], q[0], q[1], rgba(cream, 0.36 * on), rgba(cream, 0.09 * on), rgba(cream, 0.02 * on))); }); }
      c.save(); c.globalAlpha *= rise(T, FLOOR + 1.4, FLOOR + 2.2); toy(c, P, L, { at: roll.at, yaw: ROLL.yaw, scale: ROLL.scale }, wound(20) + PI / 8, roll.roll); c.restore();
      const p = P.proj(nose); if (p) add2(c, () => { const s = P.f / p[2]; glow(c, p[0], p[1], 92 * s, cream, 0.62); glow(c, p[0], p[1], 34 * s, white, 0.6); });
    }
  }
  // Where we stand in the last act: straight on while the mirrors open, then slowly round the star, then with the robot.
  const EYES = [[OPEN, [0, 330, -900], NOVA], [WIDE, [0, 330, -900], NOVA], [148, [-470, 210, -780], [40, 350, 800]], [LOCK[0] - 1, [330, 400, -900], [0, 330, 200]], [LOCK[2], [0, 330, -820], [0, 330, 0]], [BUILD + 3.5, [-190, 200, -800], [0, 300, 0]], [ARMS + 3, [230, 150, -680], [0, 300, 0]], [SEAT, [60, 220, -620], [0, 270, 0]], [REST, [-90, 170, -700], [22, 232, 0]], [STILL, [-30, 190, -660], [14, 236, 0]]];
  const eyes = T => { let i = 1; while (i < EYES.length - 1 && T > EYES[i][0]) i++; const [a, p, q] = EYES[i - 1], [b, p2, q2] = EYES[i], u = ease(phase(T, a, b)); return { at: vec.mix(p, p2, u), to: vec.mix(q, q2, u) }; };

  // ---- One frame of the whole film. ----
  function frameAt(b, c, T, X, Y, res, view) {
    if (T < LOOK) return sill(b, c, T, X, Y, res);
    if (T < OPEN) { rosette(b, T, res, X, Y); shade(b, X, Y, 0.6); return null; }
    finale(b, c, T, X, Y, res, view); if (T < WIDE) panes(c, T, res, X, Y);
    shade(c, X, Y, 0.5); return null;
  }

  // Two knocks in the whole film: the star straining against the glass, and the arm frames going home.
  const knock = T => 9 * gate(T, FALSE - 0.1, FALSE + 0.1, FALSE + 0.15, FALSE + 0.8) + 9 * gate(T, SEAT - 0.02, SEAT, SEAT + 0.05, SEAT + 0.55);

  // ---- The three acts. ----
  // A stage whose frame is skipped, not the scene, when something throws (the pixel scale under the first save stays).
  const finer = (c, X) => c.canvas.width / (2 * X);
  function play(sc, ms, t0, rate, frame, end) {
    let told = false;
    return sc.shoot(ms, (b, c, t) => {
      const T = t0 + t * rate, j = knock(T);
      try { if (j > 0) for (const x of [b, c]) x.translate(sin(T * 61) * j, cos(T * 53) * j); frame(b, c, T, finer(b, sc.X)); } catch (e) {
        for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); }
        if (!told) { told = true; root.console?.warn?.('Flashman: skipped a frame', e); }
      }
    }, end);
  }
  // Keeps the last picture of an act on the page until the next act's stage is up.
  let kept = null;
  function keep(...planes) {
    const page = pageLayer(); if (!page) return;
    const host = svgEl('foreignObject', { width: innerWidth, height: innerHeight }, page), still = document.createElement('canvas');
    still.width = planes[0].canvas.width; still.height = planes[0].canvas.height; still.style.cssText = 'width:100%;height:100%;display:block';
    for (const p of planes) still.getContext('2d')?.drawImage(p.canvas, 0, 0);
    host.appendChild(still); const drop = () => page.remove(); kept = drop; setTimeout(drop, 4000);
  }
  const release = () => { kept?.(); kept = null; };
  // The pictures the later scenes need, made ahead a few rows at a time.
  const ahead = rows => {
    for (const k of ['molten', 'gasViolet', 'gasBlue', 'gasGold', 'ball0', 'ball1', 'ball2', 'ball3', 'ball4', 'remnant', 'remnant2']) if (!bake(k, 0)) return bake(k, rows);
    if (!made.body) return body();
    if (!made.silk) return once('silk', silk);
    if (!made.field) return once('field', starField);
    if (!made.veil) return once('veil', veil);
    if (!made.observatory) return once('observatory', observatory);
  };

  async function charge({ rotor }) {
    const sc = theatre(), { X, Y, k, vector } = sc, r = rotor.getBoundingClientRect(), start = [r.left + r.width / 2, r.top + r.height * 530 / 545], s0 = r.width / 240;
    const key = vector(root.SentaiKeys.renderKey('flashman', 'after'), -120, -530, 240, 545); let last;
    await play(sc, ACT2 * 1000, 0, 1, (b, c, T, res) => {
      last = [b, c]; if (T > 1.2) ahead(T < LOOK ? 9 : 5);
      const P = frameAt(b, c, T, X, Y, res), show = rise(T, 0.1, 1.8);
      if (show < 1) for (const g of [b, c]) { g.save(); g.globalCompositeOperation = 'destination-in'; g.globalAlpha = show; g.fillStyle = black; g.fillRect(-X - 60, -Y - 60, 2 * X + 120, 2 * Y + 120); g.restore(); }
      const go = rise(T, 0.7, 3.5), tip = lerp(SLOT + 150, SLOT, pow(phase(T, 3.7, 4.6), 1.6)), m = P && keyMatrix(P, tip, PI + wound(T), X, Y, k);
      if (!m || T > 10.6) { key.setAttribute('opacity', 0); return; }
      let q = m; if (go < 1) { const a = lerp(0, atan2(-m[2], m[3]), go), s = lerp(s0, hypot(m[2], m[3]), go), flatKey = [s * cos(a), s * sin(a), -s * sin(a), s * cos(a), lerp(start[0], m[4], go), lerp(start[1], m[5], go) - 90 * k * sin(PI * go)]; q = flatKey.map((v, i) => lerp(v, m[i], pow(go, 6))); }
      key.setAttribute('opacity', 1 - rise(T, 9.6, 10.5)); key.setAttribute('transform', 'matrix(' + q.map(v => v.toFixed(4)).join(' ') + ')');
      // edge-on, the key is a thin bar of brass
      const edge = P && gate(abs(sin(wound(T))), 0.82, 0.97, 2, 3); if (edge > 0) for (const [wd, col] of [[7, '#7a5a1c'], [4, '#ffe08a']]) { c.save(); c.globalAlpha = edge; space.seg(c, P, [LONG + 1, AXIS, 0], [SLOT + 520 * KS, AXIS, 0], col, wd * P.f / 480); c.restore(); }
    }).finished;
    if (last) keep(...last);
  }
  function trail({ pieces: parts, duration }) {
    const sc = theatre(), { X, Y } = sc; for (const p of parts) p.style.visibility = 'hidden';
    let first = true, last;
    const job = play(sc, duration, ACT2, (ACT3 - ACT2) * 1000 / duration, (b, c, T, res) => { last = [b, c]; if (first) { first = false; release(); } ahead(6); frameAt(b, c, T, X, Y, res); }, () => { for (const p of parts) p.style.visibility = ''; });
    return () => { if (last) try { keep(...last); } catch { /* the stage has already gone */ } job.stop(); };
  }
  async function land({ robot: bay }) {
    const sc = theatre(), { X, Y, k } = sc; let first = true;
    // the camera that shows our robot exactly where the page's own one stands
    const fit = () => { const m = bay?.getScreenCTM?.(); if (!m) return { at: [0, 268, -700], to: [0, 268, 0], f: 700 }; const s = m.a / k, x = (m.e + 200 * m.a) / k - X, y = (m.f + 267 * m.d) / k - Y, at = [-x / s, 268 + y / s, -700 / s]; return { at, to: [at[0], at[1], 0], f: 700 }; };
    await play(sc, (END - ACT3) * 1000, ACT3, 1, (b, c, T, res) => {
      if (first) { first = false; release(); } if (T < OPEN) ahead(8);
      let view = null; const home = rise(T, HOME, HOME + 3); if (home > 0) { const p = eyes(T), q = fit(); view = { at: vec.mix(p.at, q.at, home), to: vec.mix(p.to, q.to, home), f: 700 }; }
      frameAt(b, c, T, X, Y, res, view);
      // Fade the complete layers together. Otherwise the many faces of the brasswork
      // can stay opaque for an extra beat over the page.
      const fadeOut = rise(T, HOME + 2.6, END - 0.1);
      if (fadeOut) for (const layer of [b, c]) {
        layer.save(); layer.globalCompositeOperation = 'destination-out';
        layer.fillStyle = rgba(black, fadeOut); layer.fillRect(-X - 60, -Y - 60, 2 * X + 120, 2 * Y + 120); layer.restore();
      }
    }).finished;
  }

  const flight = { duration: (ACT3 - ACT2) * 1000, wake: false, trail, land };
  themes.flashman = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
