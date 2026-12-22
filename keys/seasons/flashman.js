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
    molten: [340, 340, () => { const r = rampOf([0, '#4a0606'], [0.22, '#a81c08'], [0.5, '#ee5a12'], [0.76, '#ffab36'], [1, '#fff0ae']); return (u, v, o) => { // hot cells with dark lanes between them
      const x = u * 8, y = v * 8, a = fbm(x * 0.6, y * 0.6, 3, 0, 9), n = fbm(x + 2 * a, y + 2 * a, 4, 0, 15), lane = smooth(0, 0.13, abs(n - 0.5)), q = fbm(x * 0.35, y * 0.35, 2, 0, 31);
      r(clamp(0.1 + 0.7 * lane + 0.5 * (q - 0.45) + 0.35 * (n - 0.5), 0, 1), o); }; }],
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
      const l = thread * (0.55 + shell) + shell * 0.42 * n * 2 + body * (0.6 + n);
      for (let m = 0; m < 3; m++) o[m] = min(1, lerp(p[m], q[m], f) * (0.55 + 0.6 * l) + 0.42 * thread * shell + body * [0.9, 0.62, 0.4][m]);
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
  function gem(c, i, { at, R = [1, 0, 0, 0, 1, 0, 0, 0, 1], s = 1, wear = 1, P, a = 1, hot = 0, lamp = 0.4 }) {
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
      } else poly(c, rim, rgba(deep(col, 0.55), 0.62));
      if (near) {
        const r = size * 0.62, f = c.createRadialGradient(cx - r * 0.25, cy + r * 0.35, r * 0.05, cx, cy, r); f.addColorStop(0, rgba(light(col, 0.55), 0.86)); f.addColorStop(0.55, rgba(col, 0.7)); f.addColorStop(1, rgba(deep(col, 0.35), 0.82));
        poly(c, inner, f, rgba(light(col, 0.6), 0.55), max(0.8, size * 0.008));
        const o = flat([0, 0, side * h]), x = flat([10, 0, side * h]), y = flat([0, 10, side * h]);
        if (o && x && y && size > 26) { c.save(); c.beginPath(); inner.forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.clip(); c.transform((x[0] - o[0]) / 10, (x[1] - o[1]) / 10, (y[0] - o[0]) / 10, (y[1] - o[1]) / 10, o[0], o[1]); marks(c, i, wear, d); c.restore(); }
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
      c.fillStyle = rgba('#eaf2ff', 0.32 * w); c.fillRect(-80, -80, 160, 160);
      for (let k = 0; k < 150; k++) { c.fillStyle = rgba(k % 4 ? '#f6eeda' : '#1c4a8c', w * (0.2 + 0.5 * noise(k + 9))); const r = 0.8 + 2 * noise(k + 3); c.fillRect((noise(k) - 0.5) * 130, (noise(k + 0.5) - 0.5) * 130, r * 2.6, r); }
    } else if (i === 3) { // frost has grown in from its edges
      for (let k = 0; k < 9; k++) { const a = k * tau / 9 + noise(k), l = (26 + 26 * noise(k + 4)) * w, x = cos(a) * 62, y = sin(a) * 62, ux = -cos(a + 0.4 * (noise(k + 2) - 0.5)), uy = -sin(a + 0.4 * (noise(k + 2) - 0.5)); line(c, [[x, y], [x + ux * l, y + uy * l]], rgba(white, 0.9), 2);
        for (let m = 1; m < 6; m++) for (const s of [-1, 1]) { const t = l * m / 6.4, b = (l - t) * 0.5, vx = ux * 0.5 - s * uy * 0.87, vy = uy * 0.5 + s * ux * 0.87; line(c, [[x + ux * t, y + uy * t], [x + ux * t + vx * b, y + uy * t + vy * b]], rgba('#f2fdff', 0.8), 1.3); } }
    } else { // pressed: rings of strain, dark and dense in the middle
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 50); g.addColorStop(0, rgba('#5a0634', 0.72 * w)); g.addColorStop(0.6, rgba('#c02a78', 0.4 * w)); g.addColorStop(1, rgba(PINK, 0)); c.fillStyle = g; c.fillRect(-70, -70, 140, 140);
      for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(0, 0, 11 + k * 11, 9 + k * 9.4, 0.3, 0, tau); c.lineWidth = 1.8; c.strokeStyle = rgba('#ffd6ea', w * (0.65 - k * 0.09)); c.stroke(); }
    }
  }
  // A plain chip of glass, tumbling. n is its seed, u its turn.
  function chip(c, x, y, r, n, u, col, a = 0.8) {
    const m = 3 + floor(noise(n) * 3), sq = 0.35 + 0.65 * abs(cos(u * 1.3 + n)), sp = u + n * 7, p = Array.from({ length: m }, (_, j) => { const q = j * tau / m + 0.5 * noise(n + j), l = r * (0.7 + 0.5 * noise(n + j + 9)), X = cos(q) * l * sq, Y = sin(q) * l; return [x + X * cos(sp) - Y * sin(sp), y + X * sin(sp) + Y * cos(sp)]; });
    const b = c.globalAlpha; c.globalAlpha = b * a; poly(c, p, fade(c, p[0][0], p[0][1], p[2][0], p[2][1], light(col, 0.5), col, deep(col, 0.3)), rgba(light(col, 0.7), 0.8), max(0.7, r * 0.05));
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
    back(c, '#fffaf0', '#fff0cc', '#f3cf8e', '#cf8a52', '#7a3c34');
    for (let i = 0; i < 9; i++) petal(c, (i % 2) * WEDGE, 60 + i * 40, 420 + i * 95, 60 + i * 9, rgba(i % 2 ? '#ffffff' : '#f0b46a', 0.13), rgba('#b86a34', 0.16), 1.5);
    c.save(); c.globalCompositeOperation = 'multiply';
    const cols = ['#ff8a5a', '#8fd8a0', '#8ab8ff', '#ffdf70', '#ff9ac8', '#b89aff', '#8ee4e0'];
    for (let i = 0; i < 96; i++) { const f = drop(t + 2.4, i % 13), r = 60 + 1080 * pow(noise(i), 0.8), u = -0.5 + 2 * noise(i + 0.5), [x, y] = w(r, u), s = 16 + 50 * noise(i + 3) * (0.6 + r / 1000); chip(c, x + 16 * sin(T * 0.33 + i), y - f * 520 + 13 * cos(T * 0.27 + i * 2), s, i * 3, T * (0.16 + 0.22 * noise(i + 8)) + f * 3, cols[i % 7], 0.62); }
    c.restore();
    for (let i = 0; i < 26; i++) { const r = 90 + 980 * noise(i + 70), [x, y] = w(r + 8 * sin(T * 0.4 + i), -0.2 + 1.4 * noise(i + 71)), q = 5 + 9 * noise(i + 72), g = c.createRadialGradient(x - q * 0.35, y - q * 0.4, q * 0.1, x, y, q); g.addColorStop(0, white); g.addColorStop(0.35, light(cols[i % 7], 0.2)); g.addColorStop(1, deep(cols[i % 7], 0.45)); disc(c, x, y, q, g); } // beads
    FIVE.forEach((_, i) => { const f = drop(t + 1.2, i * 3), [x, y] = w([150, 262, 372, 486, 640][i] + 12 * sin(T * 0.3 + i), [0.55, 0.25, 0.78, 0.35, 0.62][i] + 0.12 * sin(T * 0.37 + i * 2)); gem(c, i, { at: [x, y - f * 600, 0], R: lying(T, i), s: 0.56 + 0.05 * i, wear: 0, lamp: 0.12 }); });
  }
  // A cloud picture, swung round the tip and blown up.
  const gas = (c, name, x, y, r, a, turn) => { if (a <= 0.01) return; c.save(); c.translate(x, y); c.rotate(turn); c.globalAlpha *= a; c.drawImage(pic(name), -r, -r, 2 * r, 2 * r); c.restore(); };
  const specks = (c, n, T, seed, cols, a = 1, r0 = 20, r1 = 1150, drift = 0.02) => { for (let j = 0; j < cols.length; j++) { c.fillStyle = cols[j]; c.globalAlpha = a * 0.75; for (let i = j; i < n; i += cols.length) { const r = r0 + (r1 - r0) * noise(i + seed), an = (-0.4 + 1.8 * frac(noise(i + seed + 0.5) + T * drift * (0.4 + noise(i + seed + 2)))) * WEDGE, q = 0.8 + 2.3 * pow(noise(i + seed + 4), 3); c.fillRect(r * cos(an) - q / 2, r * sin(an) - q / 2, q, q); } } c.globalAlpha = 1; };
  // 2. Nebula: the glass has gone to dust. Clouds slide over the mirrors, so they open and close like petals.
  function nebula(c, t, T) {
    back(c, '#2a1240', '#150a30', '#0a0620', '#05030f');
    const pull = rise(t, 7, 13), o = T * 0.05;
    add2(c, () => {
      gas(c, 'gasBlue', ...w(760 - 200 * pull, 0.2 + 0.9 * sin(o * 1.3)), 620, 0.75, o * 2.1);
      gas(c, 'gasViolet', ...w(430 - 170 * pull, 0.6 + 0.8 * sin(o * 1.7 + 2)), 520, 0.95, -o * 2.6 + 1);
      gas(c, 'gasViolet', ...w(960 - 150 * pull, 0.5 + 0.7 * cos(o * 1.2)), 520, 0.75, o * 1.6 + 3);
      gas(c, 'gasGold', ...w(250 - 150 * pull, 0.4 + 0.7 * sin(o * 2.2 + 1)), 330 - 60 * pull, 0.7 + 0.3 * pull, o * 3.2);
      gas(c, 'gasBlue', ...w(180, 0.1), 260, 0.5 * (1 - pull), -o * 3);
    });
    specks(c, 330, T, 200, ['#ffffff', '#cfe4ff', '#ffd9ec', '#ffe9b8']);
    // dust running in to where the star will be
    add2(c, () => { for (let i = 0; i < 130; i++) { const u = frac(noise(i + 500) + T * (0.03 + 0.05 * pull)), r = 900 * pow(1 - u, 1.4) + 14, a = (-0.3 + 1.6 * noise(i + 501)) * WEDGE + 0.9 * u, l = 10 + 30 * pull; line(c, [[r * cos(a), r * sin(a)], [(r + l) * cos(a - 0.05), (r + l) * sin(a - 0.05)]], rgba(['#ffd9a8', '#ff9ad0', '#a8d8ff'][i % 3], 0.5 * sin(PI * u)), 1 + 1.5 * noise(i + 502)); } glow(c, 0, 0, 90 + 260 * pull, '#ffc890', 0.25 + 0.6 * pull); glow(c, 0, 0, 40 + 60 * pull, '#fff4dc', 0.7 * pull); });
    apart(c, T, [230, 380, 530, 690, 860], 0.34, 0, 0.85);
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
    specks(c, 170, T, 330, ['#ffffff', '#bfe6ff'], 0.9);
    apart(c, T, [250, 395, 540, 700, 880], 0.4, 0.04, 0.95);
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
    toothed(c, 850, 288, 12, -T * 0.7, '#8a6630', 0.8); toothed(c, 1010, 320, 14, T * 0.6, '#6a4c28', 0.8);
    for (let k = 0; k < 11; k++) { const [x, y] = w(905 + (k % 2) * 60, k / 9 - 0.1); disc(c, x, y, 9, '#c89a4c'); disc(c, x - 2, y - 3, 3, '#fff0c0'); }
    FIVE.forEach((_, i) => { const u = 0.5 + 0.62 * sin(T * (0.62 - i * 0.055) + i * 1.9), [x, y] = w(ORBIT[i], u), a = T * 1.1 + i; planet(c, i, x, y, SIZE[i], T); gem(c, i, { at: [x + cos(a) * SIZE[i] * 1.42, y + sin(a) * SIZE[i] * 0.9, 0], R: lying(T * 1.6, i, 0.7), s: 0.2 + i * 0.015, wear: 0.05 }); });
    star(c, 66, T, '#f4faff', '#a8ccff', 0.9);
  }
  // Then close up, one world a turn. The piece lies in the middle of its own weather, and the weather works on it.
  const HEART = w(322, 0.5), wearAt = (t, from = 1.8, to = 5.6) => rise(t, from, to);
  const sunSmall = (c, T, core, rim) => star(c, 34, T, core, rim, 0.8);
  function lone(c, i, t, T, s = 1.02) { gem(c, i, { at: [HEART[0] + 7 * sin(T * 0.7), HEART[1] + 5 * cos(T * 0.6), 0], R: lying(T, i, 0.5), s, wear: wearAt(t), hot: i === 0 ? 0.5 * gate(t, 1.6, 3, 4.6, 6) : 0, lamp: 0.5 }); }
  function desert(c, t, T) { // red: dunes and heat
    back(c, '#ffe2a0', '#ff9a4a', '#d84a1c', '#7a1a10', '#2c0808');
    for (let k = 0; k < 13; k++) { const r = 1240 - k * 92, q = [], h = 20 + 9 * (k % 3); for (let j = -8; j <= 26; j++) { const a = j / 18 * WEDGE; q.push([a, r + h * sin(a * (15 + (k % 4) * 3) + k * 1.9 + T * (0.35 + 0.05 * (k % 3)) * (k % 2 ? 1 : -1)) + 9 * sin(a * 41 + k)]); }
      const f = c.createRadialGradient(0, 0, max(1, r - 95), 0, 0, r + 30), tone = blend('#ff9a40', '#7a1c10', clamp((r - 150) / 1000, 0, 1)); f.addColorStop(0, rgba(deep(tone, 0.42), 1)); f.addColorStop(0.7, tone); f.addColorStop(0.97, light(tone, 0.5)); f.addColorStop(1, light(tone, 0.65));
      c.beginPath(); c.moveTo(0, 0); for (const [a, l] of q) c.lineTo(l * cos(a), l * sin(a)); c.closePath(); c.fillStyle = f; c.fill(); }
    add2(c, () => { for (let k = 0; k < 6; k++) { const r = frac(T * 0.1 + k / 6) * 1150; c.beginPath(); for (let j = -4; j <= 24; j++) { const a = j / 18 * WEDGE, l = r + 7 * sin(a * 60 + T * 3 + k); c.lineTo(l * cos(a), l * sin(a)); } c.strokeStyle = rgba('#ffd890', 0.24 * sin(PI * r / 1150)); c.lineWidth = 16; c.stroke(); } glow(c, ...HEART, 210, '#ffb060', 0.42); });
    sunSmall(c, T, '#fff6dc', '#ffb45a'); lone(c, 0, t, T);
  }
  function stones(c, t, T) { // green: plates of rock grinding on each other
    back(c, '#8fb08a', '#3c5a48', '#1c3028', '#0b1612');
    for (let k = 11; k >= 0; k--) { // rings of broken slabs, neighbours sliding opposite ways
      const r0 = 74 + k * 98, r1 = r0 + 118, n = 3 + (k >> 1), sl = (k % 2 ? 1 : -1) * T * 0.055 / (1 + k * 0.16);
      for (let j = -2; j < n + 3; j++) { const a0 = (j + frac(sl * 4)) / n * WEDGE * 1.25 - 0.06, a1 = a0 + WEDGE * 1.25 / n, s = floor(sl * 4) - j + k * 31, e = q => 0.18 * (noise(s * 3 + q) - 0.5), P = [[r0 + 24 * noise(s), a0 + e(1) / n], [r0 + 26 * noise(s - 1), a1 + e(2) / n], [r1 - 20 * noise(s + 4), a1 - 0.02 / n], [r1 - 22 * noise(s + 5), a0 + e(3) / n]].map(([r, a]) => [r * cos(a), r * sin(a)]), m = [0, 1].map(d => (P[0][d] + P[1][d] + P[2][d] + P[3][d]) / 4 + 14 * (noise(s + 7 + d) - 0.5));
        P.forEach((p, q) => { const p2 = P[(q + 1) % 4], ed = norm([p2[1] - p[1], p[0] - p2[0], 30]), l = clamp(0.35 + 0.75 * dot(ed, [-0.5, -0.6, 0.6]) * 0.9, 0, 1); poly(c, [p, p2, m], blend(blend('#0c1a14', '#5f8a62', l), '#d8ecc8', max(0, l - 0.72) * 1.8), 'rgba(4,14,8,.75)', 2); }); } }
    const hit = rise(t, 1.2, 2.2); for (let i = 0; i < 46; i++) { const u = frac(noise(i + 40) + T * 0.4), a = noise(i + 41) * tau, l = 60 + 190 * u; chip(c, HEART[0] + cos(a) * l, HEART[1] + sin(a) * l + 60 * u * u, 5 + 9 * noise(i + 42), i, T * 3 + i, i % 3 ? '#7fae84' : GREEN, hit * (1 - u) * 0.95); }
    add2(c, () => glow(c, ...HEART, 200, '#7fffa8', 0.3)); sunSmall(c, T, '#f4ffe8', '#a8e0a0'); lone(c, 1, t, T);
  }
  function sands(c, t, T) { // blue: a dry world, and the wind never stops
    back(c, '#e8dcc0', '#8fa8c8', '#3a62a4', '#17346e', '#0a1838');
    for (let k = 0; k < 9; k++) { const r = 1180 - k * 118; c.beginPath(); c.moveTo(0, 0); for (let j = -6; j <= 24; j++) { const a = j / 18 * WEDGE, l = r + (floor(noise(floor(a * 24) + k * 9) * 4) * 13) + 5 * sin(a * 30 + k); c.lineTo(l * cos(a), l * sin(a)); } c.closePath(); const tone = blend('#d8bc88', '#2b54a0', clamp((r - 200) / 900 + 0.25 * (k % 2), 0, 1)), f = c.createRadialGradient(0, 0, max(1, r - 110), 0, 0, r + 40); f.addColorStop(0, deep(tone, 0.32)); f.addColorStop(0.8, tone); f.addColorStop(1, light(tone, 0.4)); c.fillStyle = f; c.fill(); }
    for (let j = 0; j < 3; j++) { c.beginPath(); for (let i = j; i < 420; i += 3) { const u = frac(noise(i + 60) + T * (0.13 + 0.12 * noise(i + 61))), r = 40 + 1150 * u, a = (-0.6 + 2.2 * noise(i + 62)) * WEDGE + 0.55 * sin(u * 5 + 0.6), l = 14 + 46 * noise(i + 63), a2 = a + 0.55 * 5 * cos(u * 5 + 0.6) * l / 1150; c.moveTo(r * cos(a), r * sin(a)); c.lineTo((r + l) * cos(a2), (r + l) * sin(a2)); } c.strokeStyle = [rgba('#fff4d8', 0.62), rgba('#ffe2b0', 0.45), rgba('#dbe8ff', 0.5)][j]; c.lineWidth = 1.2 + j; c.stroke(); }
    add2(c, () => glow(c, ...HEART, 200, '#7fb4ff', 0.34)); sunSmall(c, T, '#fffbe8', '#ffd890'); lone(c, 2, t, T);
    for (let i = 0; i < 60; i++) { const u = frac(noise(i + 90) + T * 0.5), x = HEART[0] - 150 + 330 * u, y = HEART[1] + (noise(i + 91) - 0.5) * 170 + 26 * sin(u * 6); line(c, [[x, y], [x + 24, y + 5]], rgba('#fff2d0', 0.75 * sin(PI * u)), 1.8); }
  }
  function fern(c, x, y, a, l, n, col, al) { // frost, branch upon branch
    if (l < 5) return; const ex = x + cos(a) * l, ey = y + sin(a) * l; line(c, [[x, y], [ex, ey]], rgba(col, al), max(1.2, l * 0.034));
    if (n) for (let i = 1; i < 8; i++) { const u = i / 8, b = l * (1 - u) * 0.56; for (const s of [-1, 1]) fern(c, lerp(x, ex, u), lerp(y, ey, u), a + s * PI / 3, b, n - 1, col, al * 0.86); }
  }
  function ices(c, t, T) { // yellow: ice that closes in from the mirrors
    back(c, '#fffbe0', '#bfeaf4', '#5cb0cc', '#1f6a92', '#0c3450');
    for (let k = 0; k < 10; k++) { const r = 130 + k * 116, q = 0.5 + 0.28 * sin(k * 2.1 + T * 0.14); poly(c, [w(r - 70, q - 0.42), w(r + 10, q - 0.66), w(r + 90, q - 0.1), w(r + 60, q + 0.5), w(r - 30, q + 0.44)], fade(c, ...w(r - 70, q), ...w(r + 90, q), 'rgba(255,255,255,.5)', 'rgba(150,220,240,.12)', 'rgba(255,255,255,.34)'), 'rgba(255,255,255,.6)', 2); }
    const g = rise(t, 0.6, 5.4); for (let k = 0; k < 6; k++) { fern(c, ...w(150 + k * 190, 0), PI / 3, (110 + 22 * k) * g, 2, '#ffffff', 0.92); fern(c, ...w(240 + k * 190, 1), WEDGE - PI / 3, (110 + 24 * k) * g, 2, k % 2 ? '#fff6c8' : '#ffffff', 0.92); }
    for (let i = 0; i < 80; i++) { const [x, y] = w(60 + 1080 * noise(i + 20), -0.2 + 1.4 * frac(noise(i + 21) + T * 0.03)); c.save(); c.translate(x, y); c.rotate(T * 0.3 + i); for (let m = 0; m < 3; m++) { c.rotate(PI / 3); line(c, [[-5, 0], [5, 0]], 'rgba(255,255,255,.85)', 1.5); } c.restore(); }
    add2(c, () => glow(c, ...HEART, 190, '#ffe888', 0.4)); sunSmall(c, T, '#ffffff', '#ffe08a'); lone(c, 3, t, T);
  }
  function heavy(c, t, T) { // pink: so heavy that the lines of the place itself bend in toward the piece
    back(c, '#ff9ac8', '#a83a86', '#54185c', '#260a34', '#100416');
    const H = HEART, pull = 0.55 + 0.35 * rise(t, 1.4, 5), bend = (x, y) => { const dx = x - H[0], dy = y - H[1], d = hypot(dx, dy) || 1, k = pull * 15000 / (d * d + 15000), q = 1 - k * 0.86; return [H[0] + dx * q, H[1] + dy * q]; };
    for (let k = 0; k < 25; k++) { const r = 30 + k * 49 + 24.5 * frac(T * 0.12) * 2, q = []; for (let j = -10; j <= 30; j++) q.push(bend(...w(r, j / 20))); const cl = k % 2 ? '#ff8ac4' : '#e8a0ff'; line(c, q, rgba(deep(cl, 0.5), 0.7), 9); line(c, q, rgba(cl, 0.7), 3.6); }
    for (let k = -2; k < 8; k++) { const q = []; for (let j = 0; j <= 46; j++) q.push(bend(...w(j * 26, k / 5))); line(c, q, 'rgba(60,8,60,.7)', 7); line(c, q, 'rgba(255,190,230,.6)', 2.4); }
    for (let i = 0; i < 90; i++) { const u = frac(noise(i + 30) + T * (0.05 + 0.05 * noise(i + 31))), a = noise(i + 32) * tau + 1.6 * u, l = 70 + 560 * pow(1 - u, 1.5); chip(c, H[0] + cos(a) * l, H[1] + sin(a) * l, 5 + 11 * noise(i + 33), i, T + i, ['#ff9ad0', '#c890ff', '#ffd0e8'][i % 3], 0.85 * sin(PI * min(1, u * 1.3))); }
    spillFlat(c, H, 180, '#2a0424', 0.6); add2(c, () => glow(c, ...H, 170, PINK, 0.42)); sunSmall(c, T, '#fff0fa', '#ff9ad0'); lone(c, 4, t, T, 1.08);
  }
  const spillFlat = (c, [x, y], r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };

  // 5. Gold: the long calm middle of its life. One wide flower that breathes.
  function flower(c, t, T) {
    back(c, '#fff4c8', '#f6bc4a', '#b4601c', '#5a2414', '#200c10');
    for (let k = 9; k >= 0; k--) {
      const br = 1 + 0.045 * sin(T * 0.62 - k * 0.55), r1 = (170 + k * 116) * br * (0.75 + 0.25 * rise(t, 0, 5)), wide = (34 + k * 17) * (1 + 0.1 * sin(T * 0.5 + k)), a = k % 2 ? WEDGE : 0, tone = blend('#fff0b0', '#c8661a', k / 10);
      for (const b of [a, a - 2 * WEDGE, a + 2 * WEDGE]) {
        petal(c, b, 20, r1 + 9, wide + 7, rgba('#5a1c08', 0.34)); c.save(); c.rotate(b); const f = fade(c, 20, 0, r1, 0, deep(tone, 0.24), tone, light(tone, 0.45)); c.restore();
        petal(c, b, 20, r1, wide, f, rgba('#fff6d8', 0.75), 2.2);
        c.save(); c.rotate(b); for (let m = -2; m <= 2; m++) { c.beginPath(); c.moveTo(r1 * 0.3, m * wide * 0.12); c.quadraticCurveTo(r1 * 0.66, m * wide * 0.36, r1 * 0.94, m * wide * 0.07); c.strokeStyle = rgba('#a8480e', 0.3); c.lineWidth = 1.8; c.stroke(); } c.restore();
      }
    }
    add2(c, () => { for (let i = 0; i < 90; i++) { const u = frac(noise(i + 70) + T * 0.035), [x, y] = w(60 + 1100 * u, -0.2 + 1.4 * noise(i + 71) + 0.06 * sin(T + i)); glow(c, x, y, 5 + 9 * noise(i + 72), '#ffe9a0', 0.75 * sin(PI * u)); } });
    apart(c, T, [262, 388, 512, 640, 800], 0.42, 1); star(c, 104, T, '#fff8d8', '#ffc648');
  }
  // 6. Red giant: molten, swelling until it presses on the mirrors. Once it goes so far that this has to be the end of it.
  const swollen = keysOf([[0, 190], [4, 380], [6.6, 430], [8.6, 760], [9.6, 700], [11, 540], [13, 600]]);
  function giant(c, t, T) {
    back(c, '#ff7a2a', '#7a1a10', '#3a0a12', '#14040c');
    specks(c, 120, T, 610, ['#ffb070', '#ff7050'], 0.7); const r = swollen(t) * (1 + 0.012 * sin(T * 1.7)), hot = gate(t, 6.8, 8.5, 9, 11), m = pic('molten');
    add2(c, () => { glow(c, 0, 0, r * 1.75, '#ff5a1c', 0.85); });
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, tau); c.clip();
    for (const [s, a, al, op] of [[1.5, T * 0.035, 1, 'source-over'], [0.95, -T * 0.06 + 1, 0.42, 'lighter'], [2.3, T * 0.02 + 2, 0.3, 'lighter']]) { c.save(); c.globalCompositeOperation = op; c.globalAlpha *= al; c.rotate(a); const q = r * s * 1.15; c.drawImage(m, -q * 0.8, -q * 0.8, 2 * q, 2 * q); c.restore(); }
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, rgba('#fff0b0', 0.75)); g.addColorStop(0.3 + 0.3 * hot, rgba('#ffb040', 0.32 + 0.3 * hot)); g.addColorStop(0.8, rgba('#a81408', 0.22)); g.addColorStop(1, rgba('#4a0408', 0.72 - 0.4 * hot)); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore();
    add2(c, () => { c.beginPath(); c.arc(0, 0, r, -0.1, 0.6); c.strokeStyle = rgba('#ffb060', 0.75); c.lineWidth = 5; c.stroke(); // loops of fire standing off its edge
      for (let i = 0; i < 7; i++) { const a = (-0.2 + 1.4 * noise(i + 3)) * WEDGE, sp = 0.05 + 0.06 * noise(i + 5), h = (50 + 120 * noise(i + 4)) * (0.7 + 0.3 * sin(T * 0.8 + i * 2)) * (1 + 0.6 * hot), p = r * 0.99; for (const [wd, al] of [[15, 0.16], [6, 0.42], [2, 0.8]]) { c.beginPath(); c.moveTo(p * cos(a - sp), p * sin(a - sp)); c.bezierCurveTo((p + h * 1.3) * cos(a - sp * 1.5), (p + h * 1.3) * sin(a - sp * 1.5), (p + h * 1.3) * cos(a + sp * 1.5), (p + h * 1.3) * sin(a + sp * 1.5), p * cos(a + sp), p * sin(a + sp)); c.strokeStyle = rgba(['#ff8a3a', '#ffc46a'][i % 2], al); c.lineWidth = wd; c.stroke(); } } });
    const out = max(r + 36, 240); apart(c, T, [out, out + 74, out + 150, out + 232, out + 322], 0.4, 1, 1, 0.42 + 0.3 * hot);
  }
  // 7. The core: under all that light it is making iron. A dark lattice, and in it the two arm frames, white-hot.
  const FRAME = { at: [285, 224], d: () => (root.SentaiRobot?.shapes || []).find(s => s.n === 7)?.d.filter((_, i) => i % 2) || [] };
  const heatOf = (h, cold = '#8f999f') => h > 0.66 ? blend('#ffb43c', '#fffbe8', (h - 0.66) * 3) : h > 0.33 ? blend('#d8380e', '#ffb43c', (h - 0.33) * 3) : blend(cold, '#d8380e', h * 3);
  function hotFrame(c, x, y, s, a, h, al = 1) { // one arm frame as it is forged, h its heat
    const P = once('frame7', () => FRAME.d().map(d => new Path2D(d))); if (al <= 0.01) return;
    c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.translate(-FRAME.at[0], -FRAME.at[1]); c.globalAlpha *= al;
    add2(c, () => { glow(c, ...FRAME.at, 120, '#ff7a20', 0.75 * h); glow(c, ...FRAME.at, 60, '#ffd890', 0.5 * h); });
    P.forEach((p, i) => { c.fillStyle = heatOf(clamp(h - (i > 1 ? 0.14 : 0), 0, 1), i > 1 ? '#6a747b' : '#b4bcc0'); c.fill(p); c.strokeStyle = rgba(heatOf(min(1, h + 0.2), '#e8eef0'), 0.95); c.lineWidth = 1.4; c.stroke(p); });
    c.restore();
  }
  function core(c, t, T) {
    back(c, '#2a2c3a', '#12141f', '#07080f', '#030308');
    const out = rise(t, 9.4, 12.6), sink = 0.9 * rise(t, 0, 9), glowIn = (1 - out) * rise(t, 0.5, 3);
    for (let d = 3; d >= 0; d--) { // four storeys of iron; we sink past the first
      const s = pow(1.75, sink * 1.5 - d + 0.6), a = clamp(1.7 - s * 0.55, 0, 1) * clamp(s * 2.4, 0, 1); if (a <= 0.02) continue;
      c.save(); c.scale(s, s); c.globalAlpha = a; const tone = blend('#525c70', '#171a26', d / 4), bar = (p, q, wd) => { const e = norm([q[0] - p[0], q[1] - p[1], 0]), n = [-e[1] * wd, e[0] * wd]; poly(c, [p, q, [q[0] + n[0], q[1] + n[1]], [p[0] + n[0], p[1] + n[1]]], fade(c, p[0], p[1], q[0], q[1], light(tone, 0.4), tone, deep(tone, 0.2)), black, 1.4); poly(c, [p, q, [q[0] - n[0] * 0.8, q[1] - n[1] * 0.8], [p[0] - n[0] * 0.8, p[1] - n[1] * 0.8]], fade(c, p[0], p[1], q[0], q[1], deep(tone, 0.4), deep(tone, 0.62), deep(tone, 0.7)), black, 1.4); };
      for (let k = 1; k < 9; k++) { const r = k * 138 + (d % 2) * 60; bar(w(r, -0.02), w(r + 58, 1.02), 9); bar(w(r + 58, -0.02), w(r, 1.02), 9); for (const u of [0.02, 0.98]) bar(w(r - 30, u), w(r + 112, u), 7); const [x, y] = w(r + 29, 0.5); add2(c, () => glow(c, x, y, 34, '#ff6a1c', glowIn * (0.55 + 0.25 * sin(T * 0.8 + k + d)))); disc(c, x, y, 9, blend('#3a4252', '#ff9a4a', glowIn)); line(c, [w(r, 0.02), w(r + 58, 0.98)], rgba('#ff7a2a', 0.4 * glowIn), 2); }
      c.restore();
    }
    // iron runs in along the bars and becomes the frame
    const f = w(352, 0.5), h = 0.15 + 0.85 * rise(t, 2.6, 6) - 0.5 * rise(t, 7, 11);
    add2(c, () => { for (let i = 0; i < 90; i++) { const u = frac(noise(i + 11) + T * 0.16), a = noise(i + 12) * tau + 1.4 * u, l = 330 * pow(1 - u, 1.5); glow(c, f[0] + cos(a) * l, f[1] + sin(a) * l, 5 + 8 * noise(i + 13), i % 3 ? '#ff9a3c' : '#fff0c0', glowIn * gate(t, 1, 2.4, 6.4, 8) * sin(PI * u)); } });
    hotFrame(c, ...f, 1.75, PI / 2 + WEDGE / 2 + 0.05 * sin(T * 0.4), h, rise(t, 2.4, 4.6) * (1 - 0.9 * out));
    apart(c, T, [560, 660, 770, 890, 1020], 0.38, 1, 1 - 0.75 * out);
    star(c, lerp(58, 13, out), T, '#fff6e0', '#ff9a50', 1 - 0.5 * out);
    if (out > 0) { c.fillStyle = rgba('#020106', 0.86 * out); c.fillRect(-1400, -1400, 3400, 2800); add2(c, () => { glow(c, 0, 0, 90, '#ffb060', 0.8 * out); disc(c, 0, 0, 9 + 1.5 * sin(T * 1.4), '#fff4dc'); }); }
  }
  // 8. What the mirrors show last: out of the dark, light in five colours, and nothing in the tube big enough to hold it.
  function burst(c, T) {
    const g = rise(T, DARK + 2, OPEN + 1.5), q = T - DARK; back(c, blend('#0a0408', '#ffdf9a', g), blend('#040208', '#e07a34', g * 0.9), blend('#030208', '#7a2050', g * 0.8), blend('#020106', '#241046', g));
    add2(c, () => { for (let i = 0; i < 15; i++) { const a = (i - 2) / 10 * WEDGE + 0.03 * sin(T * 0.4 + i), l = 1250 * rise(T, DARK + 1.6 + 0.3 * (i % 5), OPEN), v = 0.018 + 0.014 * (i % 3); if (l > 1) poly(c, [[0, 0], [l * cos(a - v), l * sin(a - v)], [l * cos(a + v), l * sin(a + v)]], fade(c, 0, 0, l * cos(a), l * sin(a), rgba(FIVE[i % 5], 0.55), rgba(FIVE[i % 5], 0.3), rgba(FIVE[i % 5], 0.04))); }
      gas(c, 'gasGold', ...w(90 + 240 * g, 0.4), 300 + 260 * g, g, T * 0.1); gas(c, 'gasViolet', ...w(300 + 420 * g, 0.6), 420, 0.7 * g, -T * 0.08); });
    apart(c, T, [360, 500, 640, 790, 950].map(r => r * (0.92 + 0.16 * g)), 0.4, 1, rise(T, DARK + 1.6, DARK + 4)); star(c, lerp(11, 150, pow(g, 1.4)), T, '#fff8e0', '#ffb45a', 0.5 + 0.5 * g);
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
  const MIRRORS = Array.from({ length: 8 }, (_, k) => { const a = k * PI / 4 + (k % 2 ? 0.06 : -0.05), main = [], arms = []; let r = 60 + 50 * noise(k + 2), an = a; while (r < 1300) { main.push([r * cos(an), r * sin(an)]); r += 34 + 70 * noise(r + k); an = a + (noise(r + k * 3) - 0.5) * 60 / r * 2.4; } main.slice(1, -1).forEach((p, j) => { if (noise(j * 7 + k) < 0.45) return; const q = [p]; let b = a + (noise(j + k * 11) > 0.5 ? 1 : -1) * (0.5 + 0.7 * noise(j + k)), x = p; for (let m = 0; m < 4; m++) { b += (noise(j * 5 + m + k) - 0.5) * 0.9; x = [x[0] + cos(b) * 40, x[1] + sin(b) * 40]; q.push(x); } arms.push([j / main.length, q]); }); return { a, main, arms, from: k === 2 || k === 5 ? 0.52 * 1 : 0 }; });
  function cracks(c, T, X, Y) {
    MIRRORS.forEach((m, k) => {
      const first = m.from ? 0.34 * rise(T, FALSE + (k === 5 ? 0.5 : 0), FALSE + 0.9) : 0, u = max(first, rise(T, CRACK + 0.38 * ((k * 3) % 8), CRACK + 2.4 + 0.38 * ((k * 3) % 8))); if (u <= 0) return;
      const lit = T > DARK ? rise(T, CRACK, OPEN) : 0.35 + 0.5 * gate(T, FALSE, FALSE + 0.6, FALSE + 1.4, FALSE + 3), n = max(2, floor(m.main.length * u)), sets = [m.main.slice(0, n), ...m.arms.filter(q => q[0] < u - 0.06).map(q => q[1])];
      sets.forEach((q, j) => { line(c, q.map(p => [p[0] + 2, p[1] + 2.4]), 'rgba(6,2,16,.7)', j ? 2.4 : 4); add2(c, () => { line(c, q, rgba('#ffcf90', 0.24 * lit), j ? 9 : 20); line(c, q, rgba('#fff6e0', 0.3 + 0.65 * lit), j ? 1.4 : 2.8); }); });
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
    kaleido(c, cell, R, { res: q, spin: hold, dim: 0.2, slip: slack > 0.3 ? i => { const k = Math.ceil(i / 2) % 8, a = k * PI / 4; return [slack * (noise(k + 31) - 0.5) * 1.6 * cos(a) + slack * 0.3 * sin(T * 5 + k), slack * (noise(k + 41) - 0.5) * 1.6 * sin(a), slack * 0.0016 * (noise(k + 51) - 0.5) * 2]; } : null });
    c.save(); c.rotate(hold); for (let k = 0; k < 16; k++) { const a = k * PI / 8, e = k % 2 ? 0.35 : 1; line(c, [[0, 0], [R * cos(a), R * sin(a)]], rgba('#ffffff', (0.05 + 0.3 * s * s) * e), 1.4 + 3 * s * e); } cracks(c, T, X, Y); c.restore(); // the joins between the mirrors
  }
  // The tube itself goes round a little with each turn, and stays there.
  const spinOf = T => FACES.reduce((s, [t, , d]) => d && t > LOOK ? s + d * PI / 8 * ease(phase(T, t, t + TURN)) : s, 0);
  // Dark at the edge of the eyepiece, a little closer while the tube turns.
  function shade(c, X, Y, a = 0.6) { const r = hypot(X, Y), g = c.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 1.05); g.addColorStop(0, 'rgba(4,2,12,0)'); g.addColorStop(1, 'rgba(4,2,12,' + a.toFixed(3) + ')'); c.fillStyle = g; c.fillRect(-X - 60, -Y - 60, 2 * X + 120, 2 * Y + 120); }
