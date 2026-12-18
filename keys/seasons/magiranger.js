// Magiranger (2005) — Courage Is Magic. Five siblings and their mother live in a quiet town; under it the Infershia, an
// underworld empire, break their seal; above it Magitopia's light sends magic down through the Magiphones, and magic only
// answers courage. One world stacked on one axis: Magitopia's rings of light above, the town at sunrise in the middle, the
// Infershia's hanging city below. Every move is cast in a spell circle, and the key's spell flame is the courage flame
// that runs through all three acts. Act 1: the morning the seal opens, four get their cloaks, the youngest earns his.
// Act 2: the face guard dives through the seal, spirals the underworld, bursts out and climbs Magitopia's gates.
// Act 3: a hall of books under a round window, where the five cast the face guard on and the seal closes for good.
(function (root) {
  'use strict';
  const { themes, svgEl, pageLayer, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, mix, polar, line, poly, disc, fade, glow, theatre, pose, box, ring, path,
    frac, rgba, light, deep, curve, cloud, bolt: zap, ribbon } = root.SentaiKeyTurnKit.canvas;
  const { aim: lensAim, face, seg, vfade, dist, depthKey: dd, solid } = root.SentaiKeyTurnKit.canvas.space;
  const { sin, cos, PI, abs, min, max, floor, hypot, atan2 } = Math;
  const F = 700, lens = { f: F, near: 6 };
  const aim = (pos, at, roll = 0) => lensAim(pos, at, roll, lens);
  const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const rot = (p, a) => [p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)];
  const bank = (ctxs, roll) => { for (const x of ctxs) { x.save(); x.rotate(roll); } };
  const unbank = ctxs => { for (const x of ctxs) x.restore(); };
  const sides = [-1, 1];

  // The five, in the order of their elements: fire, thunder, water, wind, earth. MARK is the key mark each one lights;
  // the youngest (red) lights the middle mark last.
  const red = '#ff4a3a', yellow = '#ffd23c', blue = '#3c8dff', pink = '#ff6cc4', green = '#3ad07a';
  const members = [red, yellow, blue, pink, green], MARK = [2, 0, 1, 3, 4];
  const magenta = '#d0408a', gold = '#f1bf68', white = '#fffaf4', ice = '#dff4ff', frost = '#9fd8ff';
  const seal = '#b23cff', violet = '#7a2bd8', ink = '#07040c', ember = '#ffb43a', blush = '#ffd6e6', grey = '#9a98a8';
  const FLAME = [magenta, gold, '#fff6d8'];

  // ---- Cameras: a list of [time, position, look-at] keys, eased through with Hermite curves so moves never stop dead. ----
  function track(keys, t, idx) {
    const n = keys.length;
    if (t <= keys[0][0]) return keys[0][idx];
    if (t >= keys[n - 1][0]) return keys[n - 1][idx];
    let i = 0;
    while (keys[i + 1][0] < t) i++;
    const t0 = keys[i][0], t1 = keys[i + 1][0], u = (t - t0) / (t1 - t0), p0 = keys[i][idx], p1 = keys[i + 1][idx];
    const pv = keys[max(0, i - 1)], nx = keys[min(n - 1, i + 2)], hold = hypot(...sub3(p1, p0)) < 1;
    const m0 = hold ? [0, 0, 0] : sub3(p1, pv[idx]).map(v => v / max(0.01, t1 - pv[0]) * (t1 - t0));
    const m1 = hold ? [0, 0, 0] : sub3(nx[idx], p0).map(v => v / max(0.01, nx[0] - t0) * (t1 - t0));
    const h00 = 2 * u * u * u - 3 * u * u + 1, h10 = u * u * u - 2 * u * u + u, h01 = -2 * u * u * u + 3 * u * u, h11 = u * u * u - u * u;
    return [0, 1, 2].map(k => h00 * p0[k] + h10 * m0[k] + h01 * p1[k] + h11 * m1[k]);
  }

  // ---- The courage flame: three layered tongues, magenta to gold to white, base at (x, y), h tall. ----
  function flame(c, x, y, h, a, t, seed = 0, cols = FLAME) {
    if (h <= 0.5 || a <= 0) return;
    c.save(); c.globalAlpha *= a; c.globalCompositeOperation = 'lighter';
    glow(c, x, y - h * 0.4, h * 1.5, cols[0], 0.55);
    for (let L = 0; L < 3; L++) {
      const s = h * (1 - L * 0.27), wv = sin(t * 9 + L * 1.7 + seed) * 0.14, w2 = sin(t * 13.3 + L + seed) * 0.1, w = s * (0.34 - L * 0.04);
      c.beginPath();
      c.moveTo(x, y);
      c.bezierCurveTo(x - w * 1.15, y - s * 0.12, x - w * (0.95 + wv), y - s * 0.58, x + s * w2, y - s);
      c.bezierCurveTo(x + w * (0.95 - wv), y - s * 0.58, x + w * 1.15, y - s * 0.12, x, y);
      c.fillStyle = fade(c, x, y, x, y - s, rgba(cols[L], 0.95), rgba(cols[min(2, L + 1)], 0.75), rgba(cols[min(2, L + 1)], 0));
      c.fill();
    }
    c.restore();
  }
  // Sparks thrown up from (x, y) in a fan, falling back as they fade.
  function sparks(c, x, y, r, t, n, a, seed, cols = FLAME, up = -PI / 2, fan = 1.6) {
    if (a <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const q = frac(noise(i + seed) + t * (0.45 + 0.8 * noise(i + seed + 1))), an = up + (noise(i + seed + 2) - 0.5) * fan;
      const [px, py] = polar(x, y, an, r * q);
      disc(c, px, py + r * 0.5 * q * q, (1 - q) * (1.2 + 2.6 * noise(i + seed + 3)), rgba(cols[i % cols.length], a * (1 - q)));
    }
    c.restore();
  }

  // ---- Spell circles. Each is drawn on its own plane in the world (centre at, axes U and V), so it tilts and recedes
  // with the camera: an outer double ring, a turning band of runes, an eight-point star and a lock of segmented rings
  // that slides apart as open rises. lit 0 leaves it a grey outline (the unlit circles). ----
  const GLYPHS = [
    [[[-0.4, -0.8], [0, 0.8], [0.4, -0.8]]],
    [[[-0.5, 0.8], [-0.5, -0.8], [0.4, -0.2], [-0.5, 0.2]]],
    [[[0, -0.9], [0, 0.9]], [[-0.5, -0.3], [0.5, 0.3]]],
    [[[-0.5, -0.8], [0.5, -0.8], [-0.5, 0.8], [0.5, 0.8]]],
    [[[-0.5, 0], [0, -0.8], [0.5, 0], [0, 0.8], [-0.5, 0]]],
    [[[-0.4, 0.8], [-0.4, -0.8], [0.4, 0.8], [0.4, -0.8]]],
    [[[-0.5, -0.8], [0, -0.2], [0.5, -0.8]], [[0, -0.2], [0, 0.8]]],
    [[[0.4, -0.8], [-0.4, 0], [0.4, 0.8]], [[-0.1, -0.2], [0.5, -0.2]]],
  ];
  function spellCircle(c, P, o, t) {
    const a = o.a ?? 1, r = o.r;
    if (a <= 0 || r <= 1) return;
    const C = o.at, U = o.U || [1, 0, 0], V = o.V || [0, 0, 1], col = o.col, open = o.open || 0, lit = o.lit ?? 1;
    const spin = (o.spin ?? 0.3) * t + (o.phase || 0), seed = o.seed || 0;
    const at3 = (an, rr) => [C[0] + (U[0] * cos(an) + V[0] * sin(an)) * rr, C[1] + (U[1] * cos(an) + V[1] * sin(an)) * rr, C[2] + (U[2] * cos(an) + V[2] * sin(an)) * rr];
    const d = dist(P, C), k = F / max(80, d);
    const loop = (rr, from, to, n, colr, w) => {
      let run = [];
      const flush = () => { if (run.length > 1) line(c, run, colr, w); run = []; };
      for (let j = 0; j <= n; j++) { const s = P.proj(at3(from + (to - from) * j / n, rr)); if (s) run.push([s[0], s[1]]); else flush(); }
      flush();
    };
    const dim = tint(deep(col, 0.55), col, lit), hot = tint(dim, white, 0.55 * lit);
    const wide = clamp(r * k * 0.011, 0.5, 9) * (o.w || 1);
    c.save(); c.globalAlpha *= a; if (!o.ink) c.globalCompositeOperation = 'lighter';
    const cp = P.proj(C);
    if (cp && lit > 0) glow(c, cp[0], cp[1], r * k * 1.25, col, 0.32 * lit * (o.halo ?? 1));
    if (o.fill && lit > 0) {
      const pts = [];
      for (let j = 0; j < 36; j++) { const s = P.proj(at3(j / 36 * tau, r)); if (s) pts.push([s[0], s[1]]); }
      if (pts.length > 2) poly(c, pts, rgba(col, o.fill * lit));
    }
    const R1 = r * (1 + 0.5 * open);
    loop(R1, 0, tau, 72, rgba(dim, 0.85), wide * 2.2);
    loop(R1, 0, tau, 72, rgba(hot, 0.2 + 0.5 * lit), wide * 0.7);
    loop(r * 0.86 * (1 + 0.42 * open), 0, tau, 60, rgba(dim, 0.7), wide * 1.2);
    const N = o.runes ?? 20;
    for (let i = 0; i < N; i++) {
      const g = GLYPHS[(i * 5 + seed) % GLYPHS.length], a0 = spin + i * tau / N, da = tau / N * 0.32, rm = r * 0.93 * (1 + 0.45 * open), dr = r * 0.045;
      for (const st of g) {
        const pts = [];
        for (const [gx, gy] of st) { const s = P.proj(at3(a0 + gx * da, rm + gy * dr)); if (!s) { pts.length = 0; break; } pts.push([s[0], s[1]]); }
        if (pts.length > 1) line(c, pts, rgba(hot, 0.2 + 0.7 * lit), wide * 1.1);
      }
    }
    if (open < 1) {
      const sa = -spin * 0.6;
      for (let q = 0; q < 2; q++) {
        const pts = [];
        for (let j = 0; j <= 4; j++) { const s = P.proj(at3(sa + q * PI / 4 + j * PI / 2, r * 0.82)); if (!s) { pts.length = 0; break; } pts.push([s[0], s[1]]); }
        if (pts.length) line(c, pts, rgba(dim, 0.8 * (1 - open)), wide * 1.4);
      }
    }
    for (let j = 0; j < 6; j++) {
      const off = spin * (j % 2 ? -1.4 : 1.1) + j * tau / 6, rr = r * (0.42 + 0.06 * (j % 3)) * (1 + 0.9 * open);
      loop(rr, off, off + 0.7, 10, rgba(hot, (0.25 + 0.55 * lit) * (1 - open * 0.6)), wide * 2.6);
    }
    loop(r * 0.22, 0, tau, 24, rgba(dim, 0.6 * (1 - open)), wide);
    if (o.points) o.points.forEach((pc, i) => {
      const s = P.proj(at3(PI / 2 + i * tau / 5 + (o.pointTurn || 0), r));
      if (s && pc[1] > 0) { glow(c, s[0], s[1], r * k * 0.18, pc[0], pc[1]); disc(c, s[0], s[1], max(1, r * k * 0.03), rgba(white, pc[1])); }
    });
    c.restore();
  }
  // A spell circle facing the screen, in screen units, with words round its rim (the transformation words).
  function screenCircle(c, x, y, r, col, a, t, words, show = 1) {
    if (a <= 0 || r <= 1) return;
    c.save(); c.globalAlpha *= a; c.globalCompositeOperation = 'lighter';
    glow(c, x, y, r * 1.3, col, 0.35);
    ring(c, x, y, r, rgba(col, 0.9), 6); ring(c, x, y, r, rgba(white, 0.6), 2);
    ring(c, x, y, r * 0.84, rgba(col, 0.7), 3);
    for (let q = 0; q < 2; q++) {
      c.beginPath();
      for (let j = 0; j <= 4; j++) c.lineTo(...polar(x, y, -t * 0.25 + q * PI / 4 + j * PI / 2, r * 0.8));
      c.strokeStyle = rgba(col, 0.7); c.lineWidth = 3; c.stroke();
    }
    if (words) {
      const n = words.length, shown = floor(n * show);
      c.font = '900 ' + max(10, r * 0.085).toFixed(1) + 'px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let i = 0; i < shown; i++) {
        const an = t * 0.18 + i / n * tau - PI / 2;
        c.save(); c.translate(...polar(x, y, an, r * 0.92)); c.rotate(an + PI / 2);
        c.fillStyle = rgba(white, 0.95); c.fillText(words[i], 0, 0);
        c.restore();
      }
    }
    c.restore();
  }

  // ---- Figures, all shaded, standing on their feet at (x, y). ----
  // A mage of the five, about 210 tall at s = 1. suit runs 0 (everyday clothes) to 1 (the suit in their colour, with its
  // cloak and flame visor); arm raises the right arm; o.wand gives it a wand, o.hair its hair colour.
  function mage(c, x, y, s, col, suit, t, o = {}) {
    if (s <= 0.02) return;
    const seed = o.seed || 0, arm = o.arm || 0, cape = o.cape ?? suit, civ = o.civ || tint('#4a4458', col, 0.28);
    const cloth = tint(civ, col, suit), skin = '#d9a37e', glove = '#17141d';
    const side = (a, b, cl) => fade(c, a, 0, b, 0, deep(cl, 0.55), cl, light(cl, 0.4));
    pose(c, x, y, s);
    c.save(); c.scale(1, 0.22); disc(c, 0, 0, 40, 'rgba(0,0,0,0.42)'); c.restore();
    if (cape > 0) {
      c.save(); c.globalAlpha *= cape;
      const wv = 9 * sin(t * 2.4 + seed), fl = 1 + 0.1 * sin(t * 3.1 + seed), cc = o.capeCol || col;
      path(c, `M-24 -166 Q${(-52 * fl).toFixed(1)} -90 ${(-58 * fl + wv).toFixed(1)} -10 Q${(wv * 0.4).toFixed(1)} 2 ${(58 * fl + wv).toFixed(1)} -14 Q${(50 * fl).toFixed(1)} -92 24 -166Z`,
        fade(c, -58, 0, 58, 0, deep(cc, 0.72), deep(cc, 0.22), deep(cc, 0.74)));
      line(c, [[-58 * fl + wv, -10], [wv * 0.4, 1], [58 * fl + wv, -14]], rgba(gold, 0.85), 2.4);
      c.restore();
    }
    const leg = tint('#2c3448', '#15131b', suit);
    for (const d of sides) {
      poly(c, [[d * 4, -96], [d * 20, -96], [d * 17, -10], [d * 5, -10]], side(d * 4, d * 20, suit > 0.5 ? cloth : leg));
      poly(c, [[d * 3, -24], [d * 19, -24], [d * 22, 0], [d * 2, 0]], suit > 0.5 ? glove : '#3a2e2a');
    }
    poly(c, [[-25, -166], [25, -166], [21, -94], [-21, -94]], side(-25, 25, cloth));
    if (suit > 0) {
      c.save(); c.globalAlpha *= suit;
      line(c, [[-20, -162], [0, -130], [20, -162]], gold, 3.5);
      box(c, -21, -101, 42, 7, fade(c, 0, -101, 0, -94, light(gold, 0.4), gold, deep(gold, 0.4)));
      disc(c, 0, -97, 5, white);
      c.restore();
    }
    poly(c, [[-25, -164], [-35, -152], [-31, -98], [-22, -100]], side(-35, -22, cloth));
    disc(c, -30, -94, 6, suit > 0.5 ? glove : skin);
    pose(c, 25, -162, 1, -arm * 2.3);
    poly(c, [[-2, -3], [9, 3], [7, 62], [-2, 60]], side(-2, 9, cloth));
    disc(c, 3, 64, 6, suit > 0.5 ? glove : skin);
    if (o.wand) {
      line(c, [[3, 60], [3, 120]], '#2a1a10', 5); line(c, [[2, 60], [2, 118]], rgba(gold, 0.9), 1.6);
      glow(c, 3, 122, 26, col, 0.9); disc(c, 3, 122, 4, white);
    }
    if (o.phone) { box(c, -5, 56, 16, 26, fade(c, -5, 0, 11, 0, deep(col, 0.4), col, light(col, 0.4))); glow(c, 3, 60, 22, col, o.phone); }
    c.restore();
    const hy = -188;
    if (suit < 1) {
      c.save(); c.globalAlpha *= 1 - suit;
      disc(c, 0, hy, 15, fade(c, -15, 0, 15, 0, '#8a5a40', '#d39a74', '#f0c09a'));
      path(c, 'M-16 -190 Q-15 -208 0 -208 Q15 -208 16 -192 Q9 -200 -2 -199 Q-11 -198 -16 -190Z', o.hair || '#1a1418');
      c.restore();
    }
    if (suit > 0) {
      c.save(); c.globalAlpha *= suit;
      disc(c, 0, hy, 19, fade(c, -19, 0, 19, 0, deep(col, 0.5), col, light(col, 0.45)));
      path(c, 'M-13 -186 Q-12 -198 0 -203 Q12 -198 13 -186 Q7 -178 0 -174 Q-7 -178 -13 -186Z', fade(c, 0, -203, 0, -174, '#3a3050', '#07040c', '#14101e'));
      line(c, [[-8, -192], [2, -197]], rgba(white, 0.6), 1.6);
      path(c, 'M-6 -206 Q0 -216 6 -206', null, gold, 2.2);
      c.restore();
    }
    line(c, [[25, -164], [21, -94], [17, -10]], rgba(white, 0.25), 2);
    c.restore();
  }
  // The hell beast that claws up through the seal: about 540 tall to its horn tips. up lifts it out of the ground at y;
  // cold freezes it toward ice.
  function beast(c, x, y, s, t, up, cold) {
    if (s <= 0 || up <= 0) return;
    const skin = tint('#5a1e3e', '#bfe6ff', cold), hi = tint('#b0507a', '#ffffff', cold), dark = tint('#1c0612', '#4a6a8a', cold);
    c.save(); c.beginPath(); c.rect(x - 1200 * s, y - 1400 * s, 2400 * s, 1400 * s); c.clip();
    pose(c, x, y + (1 - up) * 560 * s + sin(t * 2.2) * 4 * s, s);
    for (const d of sides) {
      const sw = sin(t * 1.7 + d) * 18 * (1 - cold);
      poly(c, [[d * 110, -330], [d * 170, -270], [d * (290 + sw), -440], [d * (240 + sw), -480]], fade(c, d * 110, 0, d * 290, 0, dark, skin, hi));
      disc(c, d * (262 + sw), -470, 36, fade(c, d * 230, -500, d * 290, -440, hi, skin, dark));
      for (let j = 0; j < 4; j++) {
        const bx = d * (240 + sw) + d * j * 16;
        poly(c, [[bx - 6, -490], [bx + d * 4 + 4, -540 - j * 6], [bx + 8, -488]], tint('#e8dcc8', '#ffffff', cold));
      }
    }
    path(c, 'M-160 0 Q-200 -170 -150 -320 Q-90 -420 0 -410 Q90 -420 150 -320 Q200 -170 160 0Z', fade(c, 0, 0, 0, -420, dark, skin, hi));
    c.save(); c.globalAlpha *= 0.35; disc(c, -40, -230, 80, rgba(hi, 0.6)); c.restore();
    for (let j = 0; j < 5; j++) line(c, [[-110 + j * 55, -60], [-120 + j * 58, -150 - 20 * noise(j)]], rgba(dark, 0.6), 4);
    for (const d of sides) path(c, `M${d * 36} -410 Q${d * 130} -470 ${d * 110} -555 Q${d * 92} -480 ${d * 20} -430Z`, fade(c, d * 20, -430, d * 110, -555, '#5a4a3a', '#d8c8a8', '#fff4dc'));
    disc(c, 0, -372, 64, fade(c, -64, -420, 64, -320, hi, skin, dark));
    path(c, 'M-60 -392 Q0 -420 60 -392 L56 -380 Q0 -400 -56 -380Z', dark);
    for (const d of sides) {
      glow(c, d * 26, -380, 34, '#ffde3a', 0.9 * (1 - cold));
      poly(c, [[d * 10, -384], [d * 42, -390], [d * 36, -374]], tint('#ffe85a', '#e8f6ff', cold));
    }
    path(c, 'M-36 -344 L-26 -330 L-16 -344 L-6 -330 L4 -344 L14 -330 L24 -344 L36 -344 Q0 -306 -36 -344Z', '#1a0610', null);
    if (cold > 0.25) {
      c.save(); c.globalAlpha *= (cold - 0.25) / 0.75; c.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 26; j++) {
        const px = (noise(j + 70) - 0.5) * 320, py = -40 - noise(j + 71) * 420, an = noise(j + 72) * tau, L = 18 + 30 * noise(j + 73);
        poly(c, [[px, py], polar(px, py, an - 0.2, L), polar(px, py, an + 0.2, L)], rgba(ice, 0.55));
      }
      c.restore();
    }
    c.restore();
    c.restore();
  }
  // The beast in pieces: ice shards thrown out from where it stood, u 0 to 1.
  function shards(c, x, y, s, u) {
    if (u <= 0 || u >= 1) return;
    c.save(); c.globalAlpha *= 1 - u;
    for (let j = 0; j < 46; j++) {
      const px = (noise(j + 80) - 0.5) * 320, py = -30 - noise(j + 81) * 480, an = atan2(py + 250, px), v = 300 + 600 * noise(j + 82);
      const qx = x + s * (px + cos(an) * v * u), qy = y + s * (py + sin(an) * v * u + 500 * u * u), sz = s * (14 + 26 * noise(j + 83)), r0 = noise(j + 84) * tau + u * 8 * (noise(j + 85) - 0.5);
      poly(c, [polar(qx, qy, r0, sz), polar(qx, qy, r0 + 2.3, sz * 0.6), polar(qx, qy, r0 + 3.9, sz * 0.8)], fade(c, qx - sz, qy - sz, qx + sz, qy + sz, white, frost, '#4a7aa8'));
    }
    c.restore();
  }
  // The dark knight on his horse, seen from the front as they gallop at the camera; about 360 tall. merge joins rider and
  // horse into one beast; sword 0 to 1 raises the blade.
  function rider(c, x, y, s, t, gallop, merge, sword) {
    if (s <= 0.02) return;
    pose(c, x, y, s);
    c.save(); c.scale(1, 0.24); disc(c, 0, 0, 80, 'rgba(0,0,0,0.45)'); c.restore();
    const bob = gallop * sin(t * 12) * 8, hide = '#1a1620', coat = '#3a3448', sheen = '#7a7490';
    for (const [lx, ph, back] of [[-46, PI * 0.5, 1], [46, PI * 1.5, 1], [-26, 0, 0], [26, PI, 0]]) {
      const lift = gallop * max(0, sin(t * 12 + ph)) * 44, col = back ? deep(coat, 0.4) : coat;
      poly(c, [[lx - 10, -150 + bob], [lx + 10, -150 + bob], [lx + 7, -12 - lift], [lx - 7, -12 - lift]], fade(c, lx - 10, 0, lx + 10, 0, deep(col, 0.4), col, light(col, 0.2)));
      box(c, lx - 9, -14 - lift, 18, 14, '#0a080e');
    }
    c.save(); c.translate(0, -165 + bob); c.scale(1, 0.85);
    disc(c, 0, 0, 72, fade(c, -72, -72, 72, 72, sheen, coat, hide));
    c.restore();
    const hs = 1 - merge;
    if (hs > 0) {
      pose(c, 0, -228 + bob, hs);
      path(c, 'M-28 0 Q-30 -60 -14 -96 Q0 -110 14 -96 Q30 -60 28 0 Q18 30 0 34 Q-18 30 -28 0Z', fade(c, -30, 0, 30, 0, hide, coat, sheen));
      for (const d of sides) poly(c, [[d * 10, -94], [d * 22, -128], [d * 22, -92]], coat);
      path(c, 'M-6 -104 Q-20 -60 -16 -10 L-4 -30 L-10 -70Z', '#0a080e');
      for (const d of sides) { glow(c, d * 16, -50, 14, '#ff3a5a', 0.9); disc(c, d * 16, -50, 3.5, '#ff6a7a'); }
      c.restore();
    }
    const ty = -250 + bob + merge * 70;
    pose(c, 0, ty, 1);
    path(c, 'M-60 40 Q-70 -10 -46 -40 L46 -40 Q70 -10 60 40 Q0 60 -60 40Z', fade(c, -70, 0, 70, 0, '#0e0c14', '#4a4658', '#b0aac0'));
    for (const d of sides) path(c, `M${d * 40} -42 Q${d * 84} -60 ${d * 96} -20 Q${d * 74} -30 ${d * 50} -16Z`, fade(c, d * 40, -42, d * 96, -20, '#5a5668', '#c8c2d8', '#2a2634'));
    disc(c, 0, -66, 30, fade(c, -30, -96, 30, -36, '#c8c2d8', '#4a4658', '#0e0c14'));
    for (const d of sides) path(c, `M${d * 18} -86 Q${d * 46} -118 ${d * 34} -140 Q${d * 30} -110 ${d * 8} -94Z`, '#2a2634');
    box(c, -18, -70, 36, 6, '#100810'); glow(c, 0, -67, 30, '#ff2a4a', 0.8); box(c, -14, -69, 28, 3, '#ff5a6a');
    pose(c, 50, -30, 1, -0.4 - sword * 1.7);
    poly(c, [[-6, 0], [8, 0], [10, 56], [-4, 56]], fade(c, -6, 0, 10, 0, '#1a1622', '#4a4658', '#8a84a0'));
    line(c, [[2, 56], [2, 210]], rgba('#c8d0e8', 0.9), 9); line(c, [[5, 60], [5, 206]], rgba(white, 0.8), 2);
    box(c, -14, 52, 32, 8, '#6a5a3a');
    glow(c, 2, 140, 60, violet, 0.35 * sword);
    c.restore();
    c.restore();
    if (merge > 0 && merge < 1) glow(c, 0, -200, 260, violet, sin(merge * PI));
    c.restore();
  }
  // A foot soldier of the underworld, about 175 tall: hunched, bound in grey bands, a spear.
  function grunt(c, x, y, s, t, seed, run = 1) {
    if (s <= 0.02) return;
    pose(c, x, y, s);
    c.save(); c.scale(1, 0.22); disc(c, 0, 0, 34, 'rgba(0,0,0,0.4)'); c.restore();
    const bob = run * sin(t * 10 + seed) * 5, body = '#6a6470';
    for (const d of sides) {
      const lift = run * max(0, sin(t * 10 + seed + (d > 0 ? PI : 0))) * 22;
      poly(c, [[d * 4, -86 + bob], [d * 18, -86 + bob], [d * 15, -6 - lift], [d * 4, -6 - lift]], fade(c, d * 4, 0, d * 18, 0, '#2a2630', body, '#a8a2b0'));
    }
    path(c, `M-26 ${-150 + bob} Q-32 ${-110 + bob} -22 ${-80 + bob} L22 ${-80 + bob} Q32 ${-110 + bob} 26 ${-150 + bob} Q0 ${-166 + bob} -26 ${-150 + bob}Z`, fade(c, -30, 0, 30, 0, '#2a2630', body, '#b8b2c0'));
    for (let j = 0; j < 4; j++) line(c, [[-24, -142 + j * 16 + bob], [24, -134 + j * 16 + bob]], rgba('#2a2630', 0.7), 2.5);
    disc(c, 0, -164 + bob, 15, fade(c, -15, 0, 15, 0, '#3a3640', '#8a8490', '#c8c2d0'));
    for (const d of sides) { glow(c, d * 6, -166 + bob, 9, '#ff4a8a', 0.8); disc(c, d * 6, -166 + bob, 2.2, '#ffb0d0'); }
    line(c, [[30, -40 + bob], [44, -230 + bob]], '#3a2a20', 4);
    poly(c, [[40, -226 + bob], [50, -262 + bob], [48, -224 + bob]], '#c8c8d8');
    c.restore();
  }
  // The Magiphone, close up: s = 1 is 120 tall when open. open folds the lid up; cast lights its screen.
  function phone(c, x, y, s, col, open, cast, t) {
    if (s <= 0) return;
    pose(c, x, y, s);
    glow(c, 0, -10, 90, col, 0.3 + 0.6 * cast);
    path(c, 'M-30 0 H30 Q34 0 34 6 V58 Q34 66 26 66 H-26 Q-34 66 -34 58 V6 Q-34 0 -30 0Z', fade(c, -34, 0, 34, 0, deep(col, 0.5), col, light(col, 0.45)), ink, 1);
    for (let r = 0; r < 4; r++) for (let k = -1; k <= 1; k++) box(c, k * 16 - 6, 10 + r * 13, 12, 8, rgba(r === 0 ? gold : white, r === 0 ? 0.9 : 0.55));
    box(c, -26, -4, 52, 8, fade(c, 0, -4, 0, 4, light(gold, 0.4), gold, deep(gold, 0.5)));
    const ca = cos(PI * (1 - open));
    c.save(); c.scale(1, ca);
    path(c, 'M-30 0 H30 Q34 0 34 -6 V-60 Q34 -68 26 -68 H-26 Q-34 -68 -34 -60 V-6 Q-34 0 -30 0Z', fade(c, -34, 0, 34, 0, deep(col, 0.45), col, light(col, 0.5)), ink, 1);
    if (ca > 0) {
      box(c, -24, -60, 48, 50, fade(c, 0, -60, 0, -10, '#1a1028', '#07040c', '#1a1028'));
      if (cast > 0) {
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= cast;
        ring(c, 0, -35, 17, col, 2.5); ring(c, 0, -35, 11, rgba(white, 0.8), 1.2);
        for (let q = 0; q < 2; q++) { c.beginPath(); for (let j = 0; j <= 4; j++) c.lineTo(...polar(0, -35, t * 1.4 + q * PI / 4 + j * PI / 2, 14)); c.strokeStyle = rgba(col, 0.8); c.lineWidth = 1.5; c.stroke(); }
        glow(c, 0, -35, 40, col, 0.8);
        c.restore();
      }
    } else {
      path(c, 'M-10 -44 L0 -26 L10 -44 L10 -22 M-10 -22 L-10 -44', null, gold, 3);
    }
    c.restore();
    c.restore();
  }
  function sodaCan(c, x, y, s, a) {
    pose(c, x, y, s, a);
    box(c, -13, -23, 26, 46, fade(c, -13, 0, 13, 0, '#7a0c18', '#ff4a4a', '#c0182a'));
    path(c, 'M-13 -4 Q0 -12 13 -2 V6 Q0 -4 -13 4Z', white);
    c.save(); c.scale(1, 0.32); disc(c, 0, -72, 13, fade(c, -13, 0, 13, 0, '#8a8a98', '#e8e8f0', '#9a9aa8')); c.restore();
    c.restore();
  }

  // ---- The face guard: part 26, one SVG piece cut from the robot art, its centre at the group's origin. ----
  function guardPiece({ vector }) {
    const g = vector(root.SentaiRobot.render([26], { cradle: false }), -16, -17, 32, 34);
    const svg = g.firstElementChild;
    svg.setAttribute('viewBox', '184 64 32 34');
    svg.setAttribute('overflow', 'hidden');
    return g;
  }

  // ---- The stacked world. One axis through the town square: Magitopia's gates above, the Infershia below. ----
  const AX = [0, 0, 1400], LANE = 130;
  const HOME = { x0: -330, x1: -194, z0: 700, z1: 822, y1: 128, h: 128, cx: -262, cz: 761, seed: 7, ridgeX: true, home: true, r: 150 };
  const WALLS = [['#3a2438', '#e8c9b0', '#fff0dc'], ['#2e2a40', '#d8c0d8', '#fbefff'], ['#3a2c28', '#e0b48e', '#fff0d0'], ['#283038', '#c8d0d8', '#f4faff']];
  const ROOFS = ['#b5533c', '#4a5a8a', '#3b7c7a', '#7a3c5c', '#9a6a3a'];
  const houses = [HOME];
  for (let gx = -11; gx <= 11; gx++) for (let gz = -3; gz <= 24; gz++) {
    if (gx % 4 === 0 || gz % 5 === 0) continue;
    const cx = gx * LANE + (noise(gx * 31 + gz) - 0.5) * 20, cz = gz * LANE + (noise(gx * 17 + gz * 5) - 0.5) * 20;
    if (hypot(cx - AX[0], cz - AX[2]) < 340 || hypot(cx - HOME.cx, cz - HOME.cz) < 150) continue;
    const hw = 34 + noise(gx * 3 + gz * 11) * 14, hd = 32 + noise(gx * 13 + gz * 3) * 14;
    const h = 46 + noise(gx * 7.1 + gz * 13.3) * 54 + (noise(gx * 1.3 + gz * 2.9) > 0.86 ? 70 : 0);
    houses.push({ x0: cx - hw, x1: cx + hw, z0: cz - hd, z1: cz + hd, y1: h, h, cx, cz, seed: gx * 97 + gz * 13, r: hypot(hw, hd, h),
      ridgeX: noise(gx + gz * 7) > 0.5, roof: ROOFS[floor(noise(gx * 5 + gz) * 5)], pal: WALLS[floor(noise(gx * 2 + gz * 9) * 4)],
      near: max(0, 1 - hypot(cx - AX[0], cz - AX[2]) / 720) });
  }
  HOME.roof = '#7a3c5c'; HOME.pal = ['#3a2438', '#f0d2b8', '#fff4e4']; HOME.near = 0;
  const trees = [];
  for (let i = 0; i < 70; i++) {
    const onX = i % 2, k = floor(noise(i + 600) * 5) - 2, along = (noise(i + 601) - 0.5) * 3400;
    const p = onX ? [k * 520 + 44 * (noise(i + 602) > 0.5 ? 1 : -1), 0, along + 1300] : [along, 0, k * 650 + 1300 + 44 * (noise(i + 603) > 0.5 ? 1 : -1)];
    if (hypot(p[0] - AX[0], p[2] - AX[2]) > 380 && abs(p[0]) > 90 && hypot(p[0] - HOME.cx, p[2] - HOME.cz) > 280) trees.push({ p, s: 0.8 + 0.5 * noise(i + 604), seed: i });
  }
  // A shell of flat faces around a centre: each face is drawn only when its outer side faces the camera.
  function shell(c, P, faces, centre, fill) {
    for (const [pts, k] of faces) {
      const n0 = cross(sub3(pts[1], pts[0]), sub3(pts[2], pts[0])), mid = pts.reduce((a, p) => add3(a, p, 1 / pts.length), [0, 0, 0]);
      const n = dot(n0, sub3(mid, centre)) < 0 ? n0.map(v => -v) : n0;
      if (dot(n, sub3(P.pos, pts[0])) <= 0) continue;
      face(c, P, pts, fill(k, pts));
    }
  }
  const shadeTo = (col, k) => k > 1 ? light(col, k - 1) : deep(col, 1 - k);
  function roof(c, P, s, lean) {
    const oh = 7, rh = (s.ridgeX ? s.z1 - s.z0 : s.x1 - s.x0) * 0.42, x0 = s.x0 - oh, x1 = s.x1 + oh, z0 = s.z0 - oh, z1 = s.z1 + oh, y = s.y1, yr = y + rh;
    const xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, xf = lean || (p => p);
    const fs = s.ridgeX
      ? [[[[x0, y, z0], [x1, y, z0], [x1, yr, zm], [x0, yr, zm]], 1.08], [[[x1, y, z1], [x0, y, z1], [x0, yr, zm], [x1, yr, zm]], 0.62], [[[x0, y, z1], [x0, y, z0], [x0, yr, zm]], 0.8], [[[x1, y, z0], [x1, y, z1], [x1, yr, zm]], 1.0]]
      : [[[[x1, y, z0], [x1, y, z1], [xm, yr, z1], [xm, yr, z0]], 1.16], [[[x0, y, z1], [x0, y, z0], [xm, yr, z0], [xm, yr, z1]], 0.6], [[[x0, y, z0], [x1, y, z0], [xm, yr, z0]], 0.9], [[[x1, y, z1], [x0, y, z1], [xm, yr, z1]], 0.7]];
    const wall = s.pal[1];
    shell(c, P, fs.map(([pts, k]) => [pts.map(xf), k]), xf([s.cx, y + rh * 0.4, s.cz]), (k, pts) => pts.length === 3 ? shadeTo(wall, k * 0.95) : shadeTo(s.roof, k));
  }
  // A house leans away from the square while the beast is up.
  const leanOf = (s, k) => {
    if (k <= 0 || !s.near) return null;
    const dx = s.cx - AX[0], dz = s.cz - AX[2], L = hypot(dx, dz) || 1, a = k * s.near * 0.5;
    return p => [p[0] + dx / L * p[1] * a, p[1] * (1 - 0.15 * a), p[2] + dz / L * p[1] * a];
  };
  function house(c, P, s, w, depth) {
    const lean = leanOf(s, w.lean || 0);
    s.xf = lean;
    solid(c, P, s, { pal: s.pal, lit: w.lit ?? 0.3, lamp: '#ffd8a0', t: w.t }, depth);
    roof(c, P, s, lean);
    if (s.home) {
      const p = P.proj([s.cx, 70, s.z0 - 1]);
      if (p) { const r = F / p[2] * 22; glow(c, p[0], p[1], r * 3, '#ffd89a', 0.8); disc(c, p[0], p[1], r, fade(c, p[0], p[1] - r, p[0], p[1] + r, '#fff4d8', '#ffc880', '#e08a50')); ring(c, p[0], p[1], r, '#5a3a2a', max(1, r * 0.18)); }
    }
  }
  function tree(c, P, tr, t) {
    const b = P.proj(tr.p), top = P.proj([tr.p[0], 70 * tr.s, tr.p[2]]);
    if (!b || !top) return;
    const k = F / b[2] * tr.s;
    line(c, [b, top], '#3a2620', max(1, 7 * k));
    for (let j = 0; j < 3; j++) {
      const x = top[0] + (j - 1) * 16 * k, y = top[1] - (j === 1 ? 22 : 8) * k, r = (j === 1 ? 30 : 24) * k;
      disc(c, x, y, r, fade(c, x - r, y - r, x + r, y + r, '#ffb8a0', '#5a8a4a', '#1e3a2a'));
    }
  }
  // Far hills in three layers of morning haze, and the sky over the town: night going to sunrise, darkened by gloom.
  function hills(c, P, Y, w) {
    const layers = [[9200, 1000, '#3a2048', 0], [6600, 640, '#5a2a5a', 1], [4800, 380, '#7a3a5a', 2]];
    for (const [R, H, col, L] of layers) {
      let run = [];
      const tone = tint(tint(col, '#ff9a8a', 0.35 * (w.dawn ?? 1)), '#1a0a24', w.gloom || 0);
      const flush = () => {
        if (run.length > 1) {
          const top = min(...run.map(p => p[1]));
          poly(c, run.concat([[run[run.length - 1][0], Y + 600], [run[0][0], Y + 600]]), fade(c, 0, top, 0, Y + 200, light(tone, 0.12), tone, deep(tone, 0.3)));
        }
        run = [];
      };
      for (let j = 0; j <= 64; j++) {
        const az = j / 64 * tau, h = H * (0.45 + 0.35 * sin(az * 3 + L) + 0.2 * sin(az * 7.3 + L * 2));
        const s = P.proj([AX[0] + R * sin(az), h, AX[2] + R * cos(az)]);
        if (s) run.push([s[0], s[1]]); else flush();
      }
      flush();
    }
  }
  function townSky(c, P, X, Y, t, w) {
    const hz = clamp(P.horizon, -Y - 400, Y + 400), dawn = w.dawn ?? 1, gloom = w.gloom || 0;
    box(c, -X - 400, -Y - 400, 2 * X + 800, 2 * Y + 800, fade(c, 0, -Y - 400, 0, hz + 60,
      tint(tint('#140e34', '#2e2470', dawn), '#0e0418', gloom), tint(tint('#4a2058', '#d4607e', dawn), '#3a0a4a', gloom), tint(tint('#8a4060', '#ffc27a', dawn), '#6a2a6a', gloom)));
    const sun = P.proj([P.pos[0] + 1e5 * sin(0.95) * cos(0.06 + 0.08 * dawn), P.pos[1] + 1e5 * sin(0.06 + 0.08 * dawn), P.pos[2] + 1e5 * cos(0.95) * cos(0.06 + 0.08 * dawn)]);
    if (sun) { glow(c, sun[0], sun[1], 520, '#ffb070', 0.5 * dawn * (1 - gloom * 0.7)); glow(c, sun[0], sun[1], 120, '#fff0c8', 0.9 * dawn * (1 - gloom * 0.6)); disc(c, sun[0], sun[1], 34, rgba('#fff6e0', dawn * (1 - gloom * 0.5))); }
    for (let i = 0; i < 90; i++) {
      const az = noise(i + 11) * tau, el = 0.25 + noise(i + 311) * 1.2, s = P.proj([P.pos[0] + 1e5 * sin(az) * cos(el), P.pos[1] + 1e5 * sin(el), P.pos[2] + 1e5 * cos(az) * cos(el)]);
      if (s) disc(c, s[0], s[1], 0.7 + noise(i + 7) * 1.2, rgba('#fff4ff', (1 - dawn) * (0.3 + 0.3 * sin(t * 2 + i))));
    }
    for (let j = 0; j < 9; j++) {
      const az = -1.3 + j * 0.42 + t * 0.003 + noise(j) * 0.2, el = 0.08 + noise(j + 3) * 0.14;
      const s = P.proj([P.pos[0] + 1e5 * sin(az) * cos(el), P.pos[1] + 1e5 * sin(el), P.pos[2] + 1e5 * cos(az) * cos(el)]);
      if (s) cloud(c, s[0], s[1], 1 + noise(j + 8) * 0.9, tint(tint('#ffd0b0', '#fff0d8', dawn), '#5a2a6a', gloom), tint('#8a4a7a', '#4a1a4a', gloom), '#fff4e0', 0.25 * dawn);
    }
    hills(c, P, Y, w);
    box(c, -X - 400, hz - 150, 2 * X + 800, 300, fade(c, 0, hz - 150, 0, hz + 150, rgba(blush, 0), rgba(tint(blush, '#8a4aaa', gloom), 0.35 * dawn), rgba(blush, 0)));
  }
  function townGround(c, P, t, w) {
    const [px, , pz] = P.pos, R = 14000, g = w.gloom || 0;
    face(c, P, [[px - R, 0, pz - R], [px + R, 0, pz - R], [px + R, 0, pz + R], [px - R, 0, pz + R]], q => vfade(c, q, tint('#8a6a5a', '#3a2040', g), tint('#5a4050', '#24102a', g), tint('#8a5a6a', '#3a1a4a', g)));
    const pave = tint('#c8aa98', '#6a4a7a', g * 0.6);
    for (let k = -3; k <= 3; k++) face(c, P, [[k * 520 - 32, 0.5, -900], [k * 520 + 32, 0.5, -900], [k * 520 + 32, 0.5, 3600], [k * 520 - 32, 0.5, 3600]], rgba(pave, 0.75));
    for (let k = -1; k <= 5; k++) face(c, P, [[-1700, 0.5, k * 650 - 32], [1700, 0.5, k * 650 - 32], [1700, 0.5, k * 650 + 32], [-1700, 0.5, k * 650 + 32]], rgba(pave, 0.75));
    const sq = [];
    for (let j = 0; j < 40; j++) sq.push([AX[0] + 340 * cos(j / 40 * tau), 0.8, AX[2] + 340 * sin(j / 40 * tau)]);
    face(c, P, sq, q => vfade(c, q, tint('#e0c4b0', '#8a5a9a', g), tint('#c0a090', '#5a3a6a', g), tint('#a08070', '#4a2a5a', g)));
  }
  // The Infershia's seal on the ground under the square, and the cracks it sends through the town.
  function groundSeal(c, P, t, sl) {
    if (!sl || sl.a <= 0) return;
    spellCircle(c, P, { at: [AX[0], 2, AX[2]], r: sl.r, col: seal, a: sl.a, lit: sl.lit ?? 1, spin: 0.12, seed: 3, fill: 0.12, w: 1.3 }, t);
    if (sl.crack > 0) {
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 14; j++) {
        const an = j / 14 * tau + noise(j + 50) * 0.3, pts = [];
        for (let q = 0; q <= 10; q++) {
          const rr = sl.r * (0.25 + q / 10 * 1.4 * sl.crack), wob = (noise(j * 11 + q) - 0.5) * 0.25;
          const s = P.proj([AX[0] + cos(an + wob) * rr, 2, AX[2] + sin(an + wob) * rr]);
          if (s) pts.push([s[0], s[1]]);
        }
        if (pts.length > 1) { line(c, pts, rgba(seal, 0.4 * sl.a), 6); line(c, pts, rgba('#f0c8ff', 0.8 * sl.a), 1.6); }
      }
      c.restore();
    }
  }
  // The town at sunrise: sky, hills, ground, the seal, then houses, trees and whatever the act adds, far to near.
  function town(b, c, P, w) {
    const { t, X, Y } = w;
    townSky(b, P, X, Y, t, w);
    townGround(b, P, t, w);
    groundSeal(b, P, t, w.seal);
    const items = w.items || [], cull = max(X, Y) / F + 0.35;
    for (const s of houses) {
      const v = P.view([s.cx, s.h * 0.5, s.cz]);
      if (v[2] < -s.r || v[2] > 6000 || abs(v[0]) > max(0, v[2]) * cull + s.r || abs(v[1]) > max(0, v[2]) * cull + s.r) continue;
      if (v[2] > 0 && s.r * F / v[2] < 1.2) continue;
      items.push({ d: hypot(...v), draw: () => house(b, P, s, w, v[2]) });
    }
    for (const tr of trees) { const d = dist(P, tr.p); if (d > 0 && d < 4200) items.push({ d, draw: () => tree(b, P, tr, t) }); }
    items.sort((p, q) => q.d - p.d);
    for (const it of items) it.draw();
    const g = w.gloom || 0;
    if (g > 0) box(b, -X - 400, -Y - 400, 2 * X + 800, 2 * Y + 800, rgba('#2a0838', 0.28 * g));
  }

  // Magitopia: rings of light stacked over the square. The five element gates, then three more that stay unlit.
  const GATES = [2700, 3300, 3900, 4500, 5100], HINTS = [5800, 6350, 6900], GR = 520;
  function gateAt(c, P, y, col, open, lit, t, j, a = 1, ink = false) {
    spellCircle(c, P, { at: [AX[0], y, AX[2]], r: GR, col, open, lit, a, seed: j * 3, spin: (j % 2 ? -0.32 : 0.3), phase: j, fill: 0.06, ink, halo: 0.6 }, t);
  }
  function heavenSky(c, P, X, Y, t, w) {
    const hz = clamp(P.horizon, -Y - 400, Y + 400), up = w.up || 0;
    box(c, -X - 400, -Y - 400, 2 * X + 800, 2 * Y + 800, fade(c, 0, -Y - 400, 0, hz + 200, tint('#3a2a70', '#fff4e0', up), tint('#e8a0c0', '#fff8ea', up), tint('#ffd8a8', '#ffffff', up)));
    const top = P.proj([AX[0], 1e5, AX[2] + 1]);
    if (top) {
      glow(c, top[0], top[1], 700, '#fff0c8', 0.25 + 0.6 * up);
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 18; j++) {
        const an = j / 18 * tau + t * 0.05, w2 = 0.05 + 0.04 * noise(j);
        poly(c, [top, polar(top[0], top[1], an - w2, 2600), polar(top[0], top[1], an + w2, 2600)], rgba('#fff4d0', 0.05 + 0.05 * up));
      }
      c.restore();
    }
  }
  function cloudSea(c, P, t, a) {
    if (a <= 0) return;
    const y = 2150, [px, , pz] = P.pos, R = 16000;
    face(c, P, [[px - R, y, pz - R], [px + R, y, pz - R], [px + R, y, pz + R], [px - R, y, pz + R]], q => vfade(c, q, rgba('#fff0e0', a), rgba('#f8c8c8', a), rgba('#e8b0d0', a)));
    const items = [];
    for (let i = 0; i < 60; i++) {
      const an = noise(i + 700) * tau, rr = 300 + noise(i + 701) * 5000, p = [AX[0] + cos(an) * rr, y + 20 + 60 * noise(i + 702), AX[2] + sin(an) * rr];
      if (rr < 650) continue;
      const v = P.view(p);
      if (v[2] > 20) items.push([v[2], p, i]);
    }
    items.sort((p, q) => q[0] - p[0]);
    c.save(); c.globalAlpha *= a;
    for (const [z, p, i] of items) { const s = P.proj(p); if (s) cloud(c, s[0], s[1], F / z * (1.2 + noise(i + 703)), '#fffaf0', '#e8b8c8', white, 0.25); }
    c.restore();
  }

  // The Infershia's underworld: a stone ceiling under the town with a city hanging from it upside down, a stepped pyramid
  // engine at the bottom, violet light and motes. The seal is a ring of light in the ceiling over the axis.
  const CEIL = -260, FLOOR = -2900;
  const STONE = ['#06030c', '#2a1e3a', '#7a5a9a'];
  const hanging = [];
  for (let i = 0; i < 64; i++) {
    const an = noise(i + 800) * tau, rr = 760 + noise(i + 801) * 1500, cx = AX[0] + cos(an) * rr, cz = AX[2] + sin(an) * rr, h = 160 + noise(i + 802) * 620;
    const hw = 46 + noise(i + 803) * 46, hd = 46 + noise(i + 804) * 46;
    hanging.push({ x0: cx - hw, x1: cx + hw, z0: cz - hd, z1: cz + hd, y0: CEIL - h, y1: CEIL, h, cx, cz, seed: i * 31, r: hypot(hw, hd, h), spike: 80 + noise(i + 805) * 200 });
  }
  const steps = [0, 1, 2, 3, 4, 5].map(j => { const hw = 640 - j * 100; return { x0: AX[0] - hw, x1: AX[0] + hw, z0: AX[2] - hw, z1: AX[2] + hw, y0: FLOOR + j * 92, y1: FLOOR + (j + 1) * 92, cx: AX[0], cz: AX[2], seed: j, plain: true, r: hw * 1.5 }; });
  const APEX = [AX[0], FLOOR + 6 * 92 + 20, AX[2]];
  const fissures = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(j => {
    const an = j / 12 * tau + noise(j + 900) * 0.4, pts = [];
    for (let q = 0; q <= 9; q++) { const rr = 700 + q * 260, wb = (noise(j * 13 + q) - 0.5) * 0.3; pts.push([AX[0] + cos(an + wb) * rr, FLOOR + 1, AX[2] + sin(an + wb) * rr]); }
    return pts;
  });
  function hangDraw(c, P, s, t, depth) {
    solid(c, P, s, { pal: STONE, lit: 0.9, lamp: '#c88aff', t }, depth);
    const ap = [s.cx, s.y0 - s.spike, s.cz], y = s.y0;
    shell(c, P, [[[[s.x0, y, s.z0], [s.x1, y, s.z0], ap], 0.9], [[[s.x1, y, s.z1], [s.x0, y, s.z1], ap], 0.55], [[[s.x0, y, s.z1], [s.x0, y, s.z0], ap], 0.7], [[[s.x1, y, s.z0], [s.x1, y, s.z1], ap], 1.05]],
      [s.cx, y - s.spike * 0.3, s.cz], k => shadeTo(STONE[1], k));
    const tip = P.proj(ap);
    if (tip && depth < 2600) glow(c, tip[0], tip[1], F / tip[2] * 40, '#c88aff', 0.6);
  }
  function underworld(b, c, P, w) {
    const { t, X, Y } = w, hz = clamp(P.horizon, -Y - 400, Y + 400);
    box(b, -X - 400, -Y - 400, 2 * X + 800, 2 * Y + 800, fade(b, 0, -Y - 400, 0, hz + 300, '#05020a', '#1e0a30', '#4a1260'));
    const [px, , pz] = P.pos, R = 14000;
    face(b, P, [[px - R, CEIL, pz + R], [px + R, CEIL, pz + R], [px + R, CEIL, pz - R], [px - R, CEIL, pz - R]], q => vfade(b, q, '#1a0e24', '#0c0614', '#24123a'));
    face(b, P, [[px - R, FLOOR, pz - R], [px + R, FLOOR, pz - R], [px + R, FLOOR, pz + R], [px - R, FLOOR, pz + R]], q => vfade(b, q, '#2a0e3a', '#0e0418', '#3a124a'));
    b.save(); b.globalCompositeOperation = 'lighter';
    for (const f of fissures) {
      const pts = f.map(p => P.proj(p)).filter(Boolean).map(s => [s[0], s[1]]);
      if (pts.length > 1) { line(b, pts, rgba(seal, 0.35), 8); line(b, pts, rgba('#f0c8ff', 0.7), 1.6); }
    }
    b.restore();
    spellCircle(b, P, { at: [AX[0], CEIL - 2, AX[2]], r: w.sealR ?? 600, col: seal, a: w.sealA ?? 1, spin: 0.12, seed: 3, fill: 0.35, w: 1.4, halo: 2 }, t);
    const items = w.items || [], cull = max(X, Y) / F + 0.35;
    for (const s of hanging) {
      const v = P.view([s.cx, s.y0 + s.h * 0.4, s.cz]), r = s.r + s.spike;
      if (v[2] < -r || v[2] > 6000 || abs(v[0]) > max(0, v[2]) * cull + r || abs(v[1]) > max(0, v[2]) * cull + r) continue;
      items.push({ d: hypot(...v), draw: () => hangDraw(b, P, s, t, v[2]) });
    }
    for (const s of steps) {
      const v = P.view([s.cx, s.y1, s.cz]);
      items.push({ d: hypot(...v) + 200 - (s.y1 - FLOOR) * 0.5, draw: () => { solid(b, P, s, { pal: ['#1a0e2a', '#5a3a7a', '#c8a0f0'], lit: 0 }, v[2]); b.save(); b.globalCompositeOperation = 'lighter'; for (const [x0, z0, x1, z1] of [[s.x0, s.z0, s.x1, s.z0], [s.x1, s.z0, s.x1, s.z1], [s.x1, s.z1, s.x0, s.z1], [s.x0, s.z1, s.x0, s.z0]]) seg(b, P, [x0, s.y1, z0], [x1, s.y1, z1], rgba(seal, 0.4 + 0.3 * sin(t * 3 + s.seed)), 3); b.restore(); } });
    }
    items.push({ d: dd(P, APEX) - 100, draw: () => {
      const s = P.proj(APEX);
      if (!s) return;
      const k = F / s[2], pulse = 0.7 + 0.3 * sin(t * 4);
      glow(b, s[0], s[1], 340 * k, seal, 0.9 * pulse); glow(b, s[0], s[1], 110 * k, '#ffd8ff', pulse);
      const top = P.proj([APEX[0], CEIL - 10, APEX[2]]);
      if (top) { b.save(); b.globalCompositeOperation = 'lighter'; line(b, [s, top], rgba(seal, 0.25), 40 * k); line(b, [s, top], rgba('#f0c8ff', 0.5), 4 * k + 1); b.restore(); }
    } });
    items.sort((p, q) => q.d - p.d);
    for (const it of items) it.draw();
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 220; i++) {
      const p = [P.pos[0] + (noise(i + 950) - 0.5) * 1600, P.pos[1] + (frac(noise(i + 951) + t * 0.04 * (0.5 + noise(i + 952))) - 0.5) * 1600, P.pos[2] + (noise(i + 953) - 0.5) * 1600];
      const s = P.proj(p);
      if (s) disc(c, s[0], s[1], clamp(F / s[2] * 3, 0.5, 4), rgba(i % 3 ? '#d8a8ff' : '#ff8ad8', 0.5 * (0.5 + 0.5 * sin(t * 3 + i))));
    }
    c.restore();
  }

  // ======================================================================================================================
  // ---- Act 1: The Morning of Departure. Sunrise over the town; breakfast; the seal; the beast and the white witch; four
  // cloaks and four phones; the fifth mark stays dark until the youngest stands up to the dark knight with a soda can,
  // and the flame catches. The transformation words ring the key and the circle opens like a door. ----
  const SH1 = [
    [0, [-1500, 1250, -1500], [0, 80, 1000]],
    [5.4, [-420, 230, 230], [-262, 72, 780]],
    [8.4, [-262, 78, 560], [-262, 74, 800]],
    [9.6, [-262, 78, 562], [-262, 74, 800]],
    [11.8, [-650, 820, 250], [0, 0, 1350]],
    [13.6, [-560, 540, 360], [0, 120, 1400]],
    [17.8, [-380, 300, 560], [0, 260, 1380]],
    [21.4, [-290, 230, 560], [0, 440, 1250]],
    [23.2, [-200, 160, 700], [0, 280, 1350]],
    [25.0, [0, 130, 820], [0, 1700, 1520]],
    [26.6, [0, 150, 860], [0, 140, 1330]],
    [31.6, [0, 150, 880], [0, 120, 1400]],
    [33.0, [-500, 150, 1300], [80, 130, 1500]],
    [35.8, [-430, 140, 1300], [40, 150, 1470]],
    [37.4, [-440, 160, 1285], [0, 170, 1430]],
    [41.4, [-330, 150, 1255], [-20, 150, 1300]],
    [44.6, [-260, 980, 260], [0, 0, 1400]],
    [49, [-210, 1120, 300], [0, 0, 1400]],
  ];
  const SIB = [[-205, 0, 1255], [-75, 0, 1228], [75, 0, 1228], [205, 0, 1255]];
  const HAIR = ['#1a1418', '#2a1a14', '#3a2010', '#1a1418'];
  const KNIGHT0 = [0, 0, 1620], KNIGHT1 = [20, 0, 1440];
  const grunts = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(j => ({ off: [(noise(j + 400) - 0.5) * 680, 0, 110 + noise(j + 401) * 360], seed: j * 7, d: 0.4 + noise(j + 402) * 0.8 }));
  const SPELL = 'MAAGI MAGI MAGIIRO \u2022 ';
  function breakfast(c, X, Y, t, a) {
    if (a <= 0) return;
    const W = min(X, Y) * 0.86, cy = 30;
    c.save(); c.globalAlpha *= a;
    box(c, -X, -Y, 2 * X, 2 * Y, fade(c, -X, -Y, X, Y, '#fff0dc', '#f0d2b8', '#b08a78'));
    for (let j = 0; j < 30; j++) disc(c, (noise(j + 60) - 0.5) * 2 * X, (noise(j + 61) - 0.5) * 2 * Y, 30 + 60 * noise(j + 62), rgba('#c8a08a', 0.08));
    glow(c, 0, cy, W * 1.5, '#ffd8a0', 0.4);
    c.save(); c.beginPath(); c.arc(0, cy, W, 0, tau); c.clip();
    box(c, -W, cy - W, 2 * W, 2 * W, fade(c, 0, cy - W, 0, cy + W, '#fff1d6', '#f0b27a', '#7a3a32'));
    c.save(); c.globalCompositeOperation = 'lighter';
    poly(c, [[-W, cy - W], [-W * 0.3, cy - W], [W * 0.6, cy + W], [-W * 0.2, cy + W]], rgba('#fff4d8', 0.22));
    c.restore();
    for (let j = 0; j < 4; j++) box(c, -W * 0.9 + j * W * 0.48, cy - W * 0.62, W * 0.3, W * 0.05, rgba('#5a2a22', 0.4));
    glow(c, W * 0.4, cy - W * 0.7, W * 0.4, '#ffd890', 0.6);
    c.save(); c.translate(0, cy + W * 0.42); c.scale(1, 0.24); disc(c, 0, 0, W * 0.95, fade(c, -W, 0, W, 0, '#5a2a1a', '#b0703a', '#6a3a20')); c.restore();
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * W * 0.32, y = cy + W * 0.36, s = W / 260, col = members[i];
      pose(c, x, y, s);
      path(c, 'M-20 -40 L20 -40 L16 0 L-16 0Z', fade(c, -20, 0, 20, 0, deep(col, 0.4), col, light(col, 0.5)));
      c.save(); c.scale(1, 0.3); disc(c, 0, -133, 20, '#4a2410'); c.restore();
      ring(c, 24, -22, 9, col, 4);
      for (let k = 0; k < 3; k++) {
        const pts = [];
        for (let q = 0; q <= 10; q++) pts.push([(k - 1) * 8 + 6 * sin(t * 2 + q * 0.7 + k + i), -46 - q * 9]);
        line(c, pts, rgba(white, 0.35 * (1 - k * 0.2)), 3);
      }
      c.restore();
    }
    c.restore();
    ring(c, 0, cy, W, '#4a2a1e', 26); ring(c, 0, cy, W - 12, '#8a5a3a', 6); ring(c, 0, cy, W + 10, rgba('#ffe0b0', 0.5), 2);
    for (const an of [0, PI / 2]) { line(c, [polar(0, cy, an, -W), polar(0, cy, an, W)], '#4a2a1e', 12); line(c, [polar(0, cy, an, -W), polar(0, cy, an, W)], rgba('#c89060', 0.6), 2); }
    c.restore();
  }
  function act1(t) {
    return {
      dawn: 0.35 + 0.65 * rise(t, 0, 9),
      gloom: 0.75 * gate(t, 10, 12.5, 21.8, 23.6) + 0.6 * gate(t, 31.6, 32.6, 44.6, 46.4),
      seal: { r: 1100 * rise(t, 9.8, 12.6), a: max(rise(t, 9.8, 10.4) * (1 - 0.7 * rise(t, 21.8, 23.4)), rise(t, 31.6, 32.4) * (1 - 0.4 * rise(t, 44.8, 46))), lit: 1, crack: rise(t, 10, 13) * (1 - rise(t, 22, 23.4)) + 0.6 * gate(t, 31.6, 32.4, 44.8, 46) },
      lean: rise(t, 14.4, 16.4) * (1 - rise(t, 21.8, 23.6)),
      lit: 0.32,
    };
  }
  async function charge({ rotor }) {
    const { X, Y, k, place, vector, shoot } = theatre(), rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('magiranger', 'after'), -120, -106, 240, 545);
    const home = [0, -Y * 0.6], KZ = 0.44;
    await shoot(49000, (b, c, t) => {
      const enter = rise(t, 0, 2.6), z = lerp(rect.width / 240 / k, KZ, enter);
      const [x, y] = mix(start, [home[0], home[1] + 8 * sin(t * 1.3)], enter);
      const flameAt = [x, y + 30 * z], marks = [0, 1, 2, 3, 4].map(i => [x + z * (i - 2) * 22, y + z * 80]);
      const quake = 12 * gate(t, 10, 10.4, 12.6, 13.6) + 16 * gate(t, 14, 14.4, 16.2, 17.6) + 10 * gate(t, 44.4, 44.5, 44.9, 45.8);
      let pos = track(SH1, t, 1);
      const look = track(SH1, t, 2);
      pos = [pos[0] + (noise(floor(t * 40)) - 0.5) * quake, pos[1] + (noise(floor(t * 40) + 9) - 0.5) * quake, pos[2]];
      const roll = -0.06 * gate(t, 13.6, 14.6, 17, 18) + 0.08 * gate(t, 32.6, 33.6, 35.4, 36.2);
      const P = aim(pos, look, roll), w = act1(t);
      Object.assign(w, { t, X, Y, items: [] });
      const fig = p => { const q = P.proj(p); return q ? [q[0], q[1], F / q[2]] : null; };
      // The beast, the witch and her circle.
      const up = rise(t, 13.8, 16.2), cold = rise(t, 19.8, 21.4), burst = phase(t, 21.6, 23.4);
      if (up > 0 && t < 21.6) w.items.push({ d: dd(P, AX), draw: () => { const q = fig(AX); if (q) beast(b, q[0], q[1], q[2] * 420 / 540, t, up, cold); } });
      if (burst > 0 && burst < 1) w.items.push({ d: dd(P, AX) - 5, draw: () => { const q = fig(AX); if (q) shards(b, q[0], q[1], q[2] * 420 / 540, burst); } });
      const wA = gate(t, 18.6, 19.4, 22.6, 23.6), WIT = [0, 380, 1180];
      if (wA > 0) w.items.push({ d: dd(P, WIT) - 200, draw: () => {
        spellCircle(b, P, { at: [WIT[0], WIT[1] + 60, WIT[2] + 40], U: [1, 0, 0], V: [0, 1, 0], r: 300 * rise(t, 18.6, 19.8), col: frost, a: wA, spin: 0.6, seed: 5, fill: 0.15 }, t);
        const q = fig(WIT);
        if (q) { glow(b, q[0], q[1] - 100 * q[2], 200 * q[2], ice, 0.6 * wA); b.save(); b.globalAlpha *= wA; mage(b, q[0], q[1], q[2] * 1.15, '#f4faff', 1, t, { seed: 9, arm: rise(t, 19.4, 20), wand: true, capeCol: '#c8dcf0' }); b.restore(); }
      } });
      // The four, then the youngest, in the square.
      const sibA = rise(t, 23.2, 24.2), suitOf = j => rise(t, 26.4 + j * 0.18, 27.4 + j * 0.18), boyRun = rise(t, 37, 38.2), boySuit = rise(t, 40.2, 40.8);
      const kb = rise(t, 44.4, 45.8);
      if (sibA > 0) SIB.forEach((p, j) => {
        const pp = [p[0], 0, p[2]];
        w.items.push({ d: dd(P, pp), draw: () => { const q = fig(pp); if (!q) return; b.save(); b.globalAlpha *= sibA; mage(b, q[0], q[1], q[2] * 0.85, members[j + 1], suitOf(j), t, { seed: j * 3, hair: HAIR[j], arm: max(gate(t, 28, 28.4, 30.6, 31.2), gate(t, 42.4, 43, 45.6, 46.4)), wand: t > 41 }); b.restore(); } });
      });
      const BOY = [lerp(-560, 0, boyRun), 0, lerp(1300, 1185, boyRun)];
      if (t > 36.8) w.items.push({ d: dd(P, BOY), draw: () => {
        const q = fig(BOY);
        if (!q) return;
        const s = q[2] * 0.85, chest = [q[0], q[1] - 150 * s];
        const fire = gate(t, 38.6, 39.2, 40.4, 41.2);
        if (fire > 0) flame(b, q[0], q[1], 330 * s * fire, fire, t, 4, [red, ember, '#fff4d8']);
        mage(b, q[0], q[1] + 8 * s * sin(t * 18) * (1 - boyRun), s, red, boySuit, t, { seed: 13, hair: '#1a1210', arm: max(gate(t, 42.4, 43, 45.6, 46.4), 0.3 * gate(t, 38.2, 38.6, 40, 40.4)), wand: t > 41 });
        if (t > 38.4 && t < 40.4) flame(b, chest[0], chest[1] + 10 * s, 60 * s * rise(t, 38.4, 39), 1, t, 8);
      } });
      // The dark knight and his soldiers, out of the seal and up the square; thrown back in by the spell.
      const kOut = rise(t, 32, 33.4), ride = rise(t, 33.4, 35.4), swd = rise(t, 35, 35.8) * (1 - 0.6 * gate(t, 37.3, 37.4, 37.8, 38.6));
      if (kOut > 0 && kb < 1) {
        const kp = add3(mix3(KNIGHT0, KNIGHT1, ride), [0, 0, 420 * kb]), sink = (1 - kOut) * 300 + 260 * kb;
        w.items.push({ d: dd(P, kp), draw: () => {
          const q = fig(kp);
          if (!q) return;
          b.save(); b.globalAlpha *= 1 - kb; b.beginPath(); b.rect(-X - 400, -Y - 400, 2 * X + 800, q[1] + Y + 400); b.clip();
          rider(b, q[0], q[1] + sink * q[2], q[2] * 380 / 360, t, ride > 0 && ride < 1 ? 1 : 0.2, 0, swd);
          b.restore();
        } });
        for (const g of grunts) {
          const gp = add3(add3(kp, g.off), [0, 0, 120 * (1 - ride)]), gu = rise(t, 32.4 + g.d, 33.6 + g.d);
          if (gu <= 0) continue;
          w.items.push({ d: dd(P, gp), draw: () => {
            const q = fig(gp);
            if (!q) return;
            b.save(); b.globalAlpha *= 1 - kb; b.beginPath(); b.rect(-X - 400, -Y - 400, 2 * X + 800, q[1] + Y + 400); b.clip();
            grunt(b, q[0], q[1] + ((1 - gu) * 200 + 220 * kb) * q[2], q[2] * 0.85, t, g.seed, ride > 0 && ride < 1 ? 1 : 0.3);
            b.restore();
          } });
        }
      }
      bank([b, c], roll);
      town(b, c, P, w);
      // Magitopia's light above: the column that brings the cloaks, and the rings far up.
      const col = gate(t, 23.4, 24.4, 27, 27.8) + gate(t, 39, 39.6, 40.4, 41);
      for (let j = 0; j < GATES.length; j++) if (col > 0) gateAt(b, P, GATES[j], gold, 0, 1, t, j, col * 0.7);
      if (col > 0) {
        const top = P.proj([AX[0], 2600, AX[2]]), bot = P.proj([AX[0], 0, AX[2] - 100]);
        if (top && bot) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= col; const wd = F / bot[2] * 240; poly(c, [[top[0] - 30, top[1]], [top[0] + 30, top[1]], [bot[0] + wd, bot[1]], [bot[0] - wd, bot[1]]], fade(c, 0, top[1], 0, bot[1], rgba('#fff4d0', 0.1), rgba(gold, 0.25), rgba('#fff4d0', 0.05))); c.restore(); }
      }
      // The four cloaks drifting down, unfolding round the four.
      const fall = rise(t, 24, 26.4);
      if (fall > 0 && t < 27.6) SIB.forEach((p, j) => {
        const wrap = rise(t, 26.2 + j * 0.18, 27.2 + j * 0.18), cp = [p[0] + 60 * sin(t * 1.2 + j) * (1 - fall), lerp(1300, 150, fall), p[2]], q = P.proj(cp);
        if (!q || wrap >= 1) return;
        const s = F / q[2], col = members[j + 1], sp = 1 - 0.6 * wrap, fl = sin(t * 3 + j);
        c.save(); c.globalAlpha *= 1 - wrap; c.translate(q[0], q[1]); c.rotate(0.3 * fl * (1 - fall)); c.scale(s * sp, s);
        path(c, `M-60 -40 Q0 ${-60 + 14 * fl} 60 -40 Q80 30 ${50 + 10 * fl} 90 Q0 ${70 - 10 * fl} ${-50 + 10 * fl} 90 Q-80 30 -60 -40Z`, fade(c, -60, 0, 60, 0, deep(col, 0.6), col, deep(col, 0.5)), rgba(gold, 0.9), 3);
        c.restore();
        glow(c, q[0], q[1], 180 * s, col, 0.3 * (1 - wrap));
      });
      // The hint: a far shape watching from high in the light.
      const watch = gate(t, 39.4, 40.2, 41, 41.8);
      if (watch > 0) { const q = P.proj([AX[0] + 700, 2500, AX[2] + 1200]); if (q) { c.save(); c.globalAlpha *= watch * 0.55; glow(c, q[0], q[1], F / q[2] * 400, white, 0.6); mage(c, q[0], q[1] + F / q[2] * 120, F / q[2] * 0.9, '#d8d8e0', 1, t, { seed: 21, cape: 1, capeCol: '#b8b8c8' }); c.restore(); } }
      unbank([b, c]);
      // Breakfast through the window; the four phones; the can.
      breakfast(c, X, Y, t, gate(t, 7.6, 8.6, 9.6, 10.4));
      const ph = gate(t, 27.6, 28, 31.2, 31.6);
      if (ph > 0) {
        box(c, -X, -Y, 2 * X, 2 * Y, rgba(ink, 0.55 * ph));
        for (let j = 0; j < 4; j++) {
          const px = (j - 1.5) * min(X * 0.42, 180), py = Y * 0.55, open = rise(t, 28 + j * 0.3, 28.5 + j * 0.3), cast = gate(t, 28.6 + j * 0.3, 28.9 + j * 0.3, 30.6, 31.4);
          c.save(); c.globalAlpha *= ph;
          phone(c, px, py, min(1.4, X / 300), members[j + 1], open, cast, t);
          c.restore();
          const fly = phase(t, 28.9 + j * 0.3, 29.9 + j * 0.3), m = marks[MARK[j + 1]];
          if (fly > 0 && fly < 1) {
            const p0 = [px, py - 50], q = curve(p0, [lerp(px, m[0], 0.3) + (j - 1.5) * 80, (p0[1] + m[1]) / 2 - 100], m, rise(fly, 0, 1));
            const r = lerp(70, 10, fly);
            screenCircle(c, q[0], q[1], r, members[j + 1], 1, t, null);
          }
        }
      }
      if (t > 36.2 && t < 38.6) {
        const u = phase(t, 36.3, 37.3), sw = P.proj([KNIGHT1[0] + 70, 330, KNIGHT1[2]]), from = [-X - 60, Y * 0.5];
        if (u < 1 && sw) { const q = curve(from, [lerp(from[0], sw[0], 0.5), min(from[1], sw[1]) - 220], [sw[0], sw[1]], u); sodaCan(c, q[0], q[1], F / 900 * 1.4, u * 14); line(c, [from, q], rgba(white, 0.0), 1); }
        const clang = phase(t, 37.3, 38.2);
        if (sw && clang > 0 && clang < 1) {
          c.save(); c.globalCompositeOperation = 'lighter';
          glow(c, sw[0], sw[1], 160 * (1 - clang) + 40, '#fff4c0', 1 - clang);
          for (let j = 0; j < 12; j++) line(c, [polar(sw[0], sw[1], j / 12 * tau, 20 + 140 * clang), polar(sw[0], sw[1], j / 12 * tau, 30 + 200 * clang)], rgba(ember, 1 - clang), 3);
          c.restore();
          const bq = curve([sw[0], sw[1]], [sw[0] - 160, sw[1] - 260], [sw[0] - 340, Y + 80], clang);
          sodaCan(c, bq[0], bq[1], F / 900 * 1.4, 14 + clang * 10);
        }
      }
      // The red light flies from the youngest to the middle mark.
      const fly5 = phase(t, 40.8, 41.8);
      if (fly5 > 0 && fly5 < 1) { const q0 = P.proj([BOY[0], 150, BOY[2]]); if (q0) { const q = curve([q0[0], q0[1]], [(q0[0] + marks[2][0]) / 2 - 120, (q0[1] + marks[2][1]) / 2], marks[2], rise(fly5, 0, 1)); screenCircle(c, q[0], q[1], lerp(60, 10, fly5), red, 1, t, null); } }
      // The transformation words ring the key, the blast drives the knight back, and the circle opens like a door.
      const wr = rise(t, 42.4, 43.6), door = rise(t, 46.6, 48.2), R0 = min(X, Y) * 0.5;
      if (wr > 0) {
        const r = R0 * wr * (1 + 4 * door);
        screenCircle(c, x, y + 20 * z, r, magenta, 1, t, SPELL, rise(t, 42.6, 44.2));
        members.forEach((m, i) => { const p = polar(x, y + 20 * z, -PI / 2 + i * tau / 5 + t * 0.18, r * 0.8); glow(c, p[0], p[1], 40 + 40 * wr, m, 0.9); disc(c, p[0], p[1], 6, white); });
        const blast = phase(t, 44.4, 45.6);
        if (blast > 0 && blast < 1) { ring(c, x, y, blast * 2.2 * max(X, Y), rgba(gold, 1 - blast), 22 * (1 - blast)); ring(c, x, y, blast * 2 * max(X, Y), rgba(white, 1 - blast), 4); }
        if (door > 0) { c.save(); c.beginPath(); c.arc(x, y + 20 * z, r * 0.84, 0, tau); c.clip(); box(c, -X, -Y, 2 * X, 2 * Y, fade(c, 0, y - r, 0, y + r, rgba('#fff4e0', door), rgba(blush, door), rgba('#ffe0f0', door))); c.restore(); }
      }
      if (t > 48) box(c, -X, -Y, 2 * X, 2 * Y, rgba('#fff2f6', rise(t, 48, 49)));
      // The key: its spell flame is a candle that sputters out, catches with courage and roars during the words.
      let fl = lerp(10, 22, rise(t, 2, 6)) * (1 - rise(t, 30.6, 31.3)) + 40 * rise(t, 38.8, 39.8) + 70 * rise(t, 42.2, 43.4);
      fl *= 1 + 0.15 * sin(t * 7) * (t < 31 ? 1 : 0.3);
      const spark = gate(t, 38.8, 39.4, 47, 48);
      if (t > 30.6 && t < 33) for (let j = 0; j < 8; j++) { const q = frac(t * 0.8 + j / 8); disc(c, flameAt[0] + 10 * sin(j + t * 2) * q, flameAt[1] - 20 * z - q * 90 * z, 3 + 6 * q, rgba('#8a8098', 0.35 * (1 - q) * (1 - rise(t, 32, 33)))); }
      flame(c, flameAt[0], flameAt[1], fl * z * 2.2, 1, t);
      sparks(c, flameAt[0], flameAt[1] - fl * z, 160 * z * (1 + fl / 60), t, 40, spark, 3);
      marks.forEach((m, i) => {
        const who = MARK.indexOf(i), on = who === 0 ? rise(t, 41.6, 41.9) : rise(t, 29.8 + (who - 1) * 0.3, 30 + (who - 1) * 0.3);
        if (on > 0) { glow(c, m[0], m[1], 40 * z + 26, members[who], on); disc(c, m[0], m[1], 7.5 * z, rgba(light(members[who], 0.3), on)); }
        if (i === 2 && t > 30.6 && t < 41.6) { const p = 0.5 + 0.5 * sin(t * 5); ring(c, m[0], m[1], 10 * z + 6 * p, rgba(grey, 0.5 * gate(t, 30.6, 31, 38.6, 41.6)), 2); }
      });
      place(key, x, y, z, 0, 1 - rise(t, 47.2, 48.4));
    }).finished;
    if (rotor.isConnected && !reduced()) {
      const veil = pageLayer();
      svgEl('rect', { width: '100%', height: '100%', fill: '#fff2f6' }, veil);
      veil.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 900 }).finished.then(() => veil.remove(), () => veil.remove());
    }
  }

  // ======================================================================================================================
  // ---- Act 2: Up and Down the Axis. The face guard crosses the town, dives through the seal, spirals the underworld with
  // the knight and his soldiers behind it, skims the pyramid engine and climbs straight back out; the seal snaps shut;
  // then up through the clouds and Magitopia's five gates, one element each, past three that stay dark. ----
  const SCORE2 = 42;
  const PATH = [
    [0, [-620, 250, 160]], [2.4, [-140, 190, 1080]], [4, [0, 60, 1390]], [5.4, [0, -480, 1400]],
    [6.9, [450, -980, 1400]], [8.4, [0, -1380, 1850]], [9.9, [-450, -1780, 1400]], [11.4, [0, -2120, 950]],
    [12.8, [460, -2280, 1400]], [14, [80, -1800, 1500]], [15.4, [0, -700, 1400]], [16.8, [0, 250, 1400]],
    [18.8, [0, 1300, 1400]], [20.8, [0, 2350, 1400]], [22.5, [0, 2700, 1400]], [24.5, [0, 3300, 1400]],
    [26.5, [0, 3900, 1400]], [27.6, [0, 4150, 1400]], [29.2, [0, 4230, 1400]], [30.4, [0, 4500, 1400]],
    [32.2, [0, 5100, 1400]], [34, [0, 5800, 1400]], [35.4, [0, 6350, 1400]], [36.8, [0, 6900, 1400]],
    [38.6, [0, 7500, 1400]], [42, [0, 8300, 1400]],
  ].map(([t, p]) => [t, p, p]);
  const G = t => track(PATH, t, 1);
  const GATE_T = [22.5, 24.5, 26.5, 30.4, 32.2];
  const ELEMENTS = [pink, blue, green, yellow, red];
  const STALL = [27.4, 29.4];
  // The stone road the riders gallop down: a ribbon under the guard's spiral.
  const ROAD = (() => { const out = []; for (let t = 5.6; t <= 13.4; t += 0.12) out.push(add3(G(t), [0, -80, 0])); return out; })();
  function road(c, P, t) {
    const items = [];
    for (let i = 0; i < ROAD.length - 1; i++) {
      const a = ROAD[i], b2 = ROAD[i + 1], dx = b2[0] - a[0], dz = b2[2] - a[2], L = hypot(dx, dz) || 1, sx = -dz / L * 70, sz = dx / L * 70;
      const q = [[a[0] - sx, a[1], a[2] - sz], [a[0] + sx, a[1], a[2] + sz], [b2[0] + sx, b2[1], b2[2] + sz], [b2[0] - sx, b2[1], b2[2] - sz]];
      items.push({ d: dd(P, a) + 40, draw: () => { face(c, P, q, i % 2 ? '#3a2e48' : '#2e2440', rgba(seal, 0.5), 1.5); } });
    }
    return items;
  }
  const runes = []; for (let i = 0; i < 160; i++) runes.push({ t: i * 0.26, g: i % GLYPHS.length });
  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y, place, shoot } = sc, guard = guardPiece(sc);
    for (const p of pieces) p.style.visibility = 'hidden';
    const blockers = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(j => ({ at: 10.0 + j * 0.09, side: (noise(j + 500) - 0.5) * 120, seed: j * 5 }));
    const job = shoot(duration, (b, c, ts) => {
      const t = ts * SCORE2 * 1000 / duration, g = G(t), ahead = G(t + 0.6), behind = G(t - 0.5);
      const vert = clamp(abs(ahead[1] - behind[1]) / (hypot(...sub3(ahead, behind)) || 1), 0, 1);
      let pos = add3(behind, [0, lerp(70, 0, vert), lerp(-30, -110, vert)]), look = ahead;
      // Turn round to watch the riders; a high shot as the seal snaps shut.
      const back = gate(t, 6, 6.6, 8.8, 9.4);
      if (back > 0) { pos = mix3(pos, add3(G(t + 1), [0, 60, 0]), back); look = mix3(look, add3(G(t - 1.4), [0, -40, 0]), back); }
      const engine = gate(t, 10.9, 11.4, 12.5, 13);
      if (engine > 0) { pos = mix3(pos, [-1150, -1950, 450], engine); look = mix3(look, [150, -2420, 1400], engine); }
      const snapShot = gate(t, 16.9, 17.3, 19.2, 19.8);
      if (snapShot > 0) { pos = mix3(pos, [-620, 980, 760], snapShot); look = mix3(look, [0, 260, 1400], snapShot); }
      const stall = gate(t, STALL[0], STALL[0] + 0.4, STALL[1] - 0.2, STALL[1] + 0.3);
      const roll = 0.32 * sin(t * 0.9) * gate(t, 5.4, 6, 13.6, 14.4) * (1 - back) + (t - 20) * 0.22 * gate(t, 20.4, 21.4, 38, 40) * (1 - 0.7 * stall);
      const P = aim(pos, look, roll), cy = P.pos[1];
      const items = [];
      bank([b, c], roll);
      if (cy < -150) {
        const w = { t, X, Y, items, sealR: 600 * (1 - 0.0 * t), sealA: 1 };
        if (t < 14.5) items.push(...road(b, P, t));
        // The knight and his soldiers chase down the road; he joins with his horse and comes on faster.
        if (t > 5.8 && t < 13.6) {
          const lag = lerp(1.7, 1.1, rise(t, 8, 9.2)), kp = add3(G(t - lag), [0, -80, 0]), merge = rise(t, 8, 8.8);
          items.push({ d: dd(P, kp), draw: () => { const q = P.proj(kp); if (q) rider(b, q[0], q[1], F / q[2] * 300 / 360, t, 1, merge, 0.6 + 0.4 * sin(t * 2)); } });
          for (let j = 0; j < 10; j++) {
            const gp = add3(G(t - lag - 0.25 - j * 0.11), [(noise(j + 520) - 0.5) * 110, -80, (noise(j + 521) - 0.5) * 110]);
            items.push({ d: dd(P, gp), draw: () => { const q = P.proj(gp); if (q) grunt(b, q[0], q[1], F / q[2] * 0.85, t, j * 3, 1); } });
          }
        }
        // Soldiers block the road ahead until five wands cut them away.
        for (const k of blockers) {
          const cut = rise(t, 9.55 + (k.seed % 5) * 0.12, 10.2 + (k.seed % 5) * 0.12);
          if (t > 11.2) continue;
          const base = add3(G(k.at), [k.side * 0.6, -80, k.side * 0.4]), gp = add3(base, [k.side * 4 * cut, 500 * cut, 0]);
          items.push({ d: dd(P, gp), draw: () => { const q = P.proj(gp); if (!q) return; b.save(); b.globalAlpha *= 1 - cut; b.translate(q[0], q[1]); b.rotate(cut * 3 * (k.side > 0 ? 1 : -1)); grunt(b, 0, 0, F / q[2] * 0.85, t, k.seed, 0.2); b.restore(); } });
        }
        underworld(b, c, P, w);
        // Violet lightning from the engine's apex to the ceiling while the guard skims it.
        const arc = gate(t, 11.6, 12, 13.2, 13.8);
        if (arc > 0) for (let j = 0; j < 2; j++) {
          const s0 = P.proj(APEX), s1 = P.proj([APEX[0] + (j ? 500 : -400), CEIL - 20, APEX[2] + (j ? -300 : 400)]);
          if (s0 && s1 && floor(t * 6 + j) % 2) zap(c, s1[0], s1[1], s0[0], s0[1], floor(t * 6) + j * 40, arc, '#d8a8ff');
        }
      } else if (cy < 2000) {
        const w = { t, X, Y, items, dawn: 1, gloom: 0.3 * (1 - rise(t, 17, 19)), lit: 0.18, seal: { r: 1100 * (t < 10 ? 1 : 1 - rise(t, 17.6, 18.8)), a: 1, lit: 1, crack: t < 10 ? 0.6 : 0 } };
        town(b, c, P, w);
        for (let j = 0; j < GATES.length; j++) gateAt(b, P, GATES[j], ELEMENTS[j], 0, 0.5, t, j, 0.8);
        const snap = phase(t, 18.6, 19.6);
        if (snap > 0 && snap < 1) { const s = P.proj([AX[0], 4, AX[2]]); if (s) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, s[0], s[1], F / s[2] * 900 * (1 - snap), '#fff0ff', 1 - snap); c.restore(); for (let j = 0; j < 3; j++) spellCircle(c, P, { at: [AX[0], 4, AX[2]], r: 1100 * (1 - snap) + j * 140 * snap, col: gold, a: 1 - snap, spin: 1.5, seed: j }, t); } }
      } else {
        const up = rise(t, 37, 41);
        heavenSky(b, P, X, Y, t, { up });
        cloudSea(b, P, t, 1 - rise(t, 23, 26));
        // The five gates spin open as the guard passes; fear dims the last two until the red flame relights them.
        const dimmed = gate(t, STALL[0] - 0.4, STALL[0] + 0.6, 29.2, 29.8);
        const gs = GATES.map((y, j) => ({ y, j, d: dd(P, [AX[0], y, AX[2]]) })).concat(HINTS.map((y, j) => ({ y, j: j + 5, d: dd(P, [AX[0], y, AX[2]]) })));
        gs.sort((p, q) => q.d - p.d);
        for (const gt of gs) {
          if (gt.j < 5) {
            const open = rise(t, GATE_T[gt.j] - 0.5, GATE_T[gt.j] + 0.3), lit = gt.j >= 3 ? 1 - 0.85 * dimmed : 1;
            gateAt(b, P, gt.y, ELEMENTS[gt.j], open, lit, t, gt.j, 1);
          } else gateAt(b, P, gt.y, '#4a4658', 0, 0, t, gt.j, 0.8, true);
        }
        elements(b, c, P, t, g);
        c.save(); c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 260; i++) {
          const p = [P.pos[0] + (noise(i + 1700) - 0.5) * 1500, P.pos[1] + (frac(noise(i + 1701) - t * 0.35 * (0.5 + noise(i + 1702))) - 0.3) * 1800, P.pos[2] + (noise(i + 1703) - 0.5) * 1500];
          const q = P.proj(p);
          if (q) disc(c, q[0], q[1], clamp(F / q[2] * 3.5, 0.5, 5), rgba(i % 4 ? gold : white, 0.55 * (0.5 + 0.5 * sin(t * 4 + i))));
        }
        c.restore();
        if (dimmed > 0) {
          box(c, -X - 300, -Y - 300, 2 * X + 600, 2 * Y + 600, rgba('#2a0a3a', 0.5 * dimmed));
          for (let i = 0; i < 40; i++) { const q = frac(noise(i + 990) + t * 0.2); glow(c, (noise(i + 991) - 0.5) * 2.4 * X, Y * (1.2 - 2.4 * q), 160, '#3a0a4a', 0.7 * dimmed * (1 - q)); }
        }
        const relight = phase(t, 28.8, 29.8);
        if (relight > 0 && relight < 1) {
          const gq = P.proj(g), from = [0, Y + 200];
          if (gq) { const pts = []; for (let q = 0; q <= 12; q++) pts.push(curve(from, [-X * 0.4, Y * 0.2], [gq[0], gq[1]], min(1, relight * 1.6) * q / 12)); ribbon(c, pts, 50, red, 1 - relight * 0.6); flame(c, pts[pts.length - 1][0], pts[pts.length - 1][1] + 40, 140, 1 - relight, t, 2, [red, ember, '#fff4d8']); }
        }
        if (up > 0) box(c, -X - 300, -Y - 300, 2 * X + 600, 2 * Y + 600, rgba('#fff8ea', 0.5 * up));
      }
      // The trail of runes the guard writes in the air behind it.
      c.save(); c.globalCompositeOperation = 'lighter';
      for (const rn of runes) {
        const age = t - rn.t;
        if (age < 0.2 || age > 3) continue;
        const q = P.proj(add3(G(rn.t), [0, 0, 0]));
        if (!q) continue;
        const s = clamp(F / q[2] * 22, 2, 40), col = cy < -150 ? '#f0c8ff' : gold;
        for (const st of GLYPHS[rn.g]) line(c, st.map(([gx, gy]) => [q[0] + gx * s, q[1] + gy * s]), rgba(col, 0.9 * (1 - age / 3)), max(1, s * 0.12));
      }
      c.restore();
      // Five wands slash across the road.
      for (let j = 0; j < 5; j++) {
        const u = phase(t, 9.55 + j * 0.12, 10.05 + j * 0.12);
        if (u <= 0 || u >= 1) continue;
        const a0 = -2.4 + j * 0.5, r = max(X, Y) * (0.55 + 0.1 * j), pts = [];
        for (let q = 0; q <= 16; q++) pts.push(polar(0, Y * 0.3, a0 + q / 16 * 2.4 * u, r));
        ribbon(c, pts, 26, members[j], 1 - u * 0.5);
        const tip = pts[pts.length - 1];
        line(c, [tip, polar(...tip, a0 + 2.4 * u + PI / 2, 90)], '#2a1a10', 6); glow(c, ...tip, 50, members[j], 1);
      }
      // Speed lines from the vanishing point.
      const vp = P.proj(look), speed = 0.6 + 0.6 * gate(t, 3, 5, 36, 39) * (1 - stall * 0.8);
      if (vp) for (let i = 0; i < 80; i++) {
        const a = noise(i + 1200) * tau, r0 = frac(noise(i + 1201) + t * speed * (0.6 + 0.6 * noise(i + 1202))) * max(X, Y) * 1.3;
        line(c, [polar(vp[0], vp[1], a, r0), polar(vp[0], vp[1], a, r0 * 1.18 + 20)], rgba(cy < -150 ? '#d8a8ff' : cy < 2000 ? '#fff0d8' : gold, 0.35 * (r0 / max(X, Y))), 1.5);
      }
      unbank([b, c]);
      const gq = P.proj(g);
      if (gq) {
        const sp = rot([gq[0], gq[1]], roll), z = clamp(F / gq[2] * 1.5, 0.8, 4.5);
        glow(c, sp[0], sp[1], 60 * z, cy < -150 ? seal : gold, 0.45);
        place(guard, sp[0], sp[1], z, roll + 0.12 * sin(t * 3));
      } else place(guard, 0, 0, 1, 0, 0);
      // Flashes where the world changes: into the seal, out of it, through the clouds.
      const flash = gate(t, 4.6, 4.85, 4.95, 5.4) + gate(t, 16.5, 16.75, 16.9, 17.4) + 0.6 * gate(t, 20.5, 20.9, 21.2, 21.9);
      if (flash > 0) box(c, -X, -Y, 2 * X, 2 * Y, rgba(t < 10 ? '#e0b0ff' : '#fff4e0', 0.7 * flash));
      if (t < 1.3) box(c, -X, -Y, 2 * X, 2 * Y, rgba('#fff2f6', 1 - rise(t, 0, 1.3)));
      if (t > 40.4) box(c, -X, -Y, 2 * X, 2 * Y, rgba('#2a0c22', rise(t, 40.4, 42)));
    }, () => { for (const p of pieces) p.style.visibility = ''; });
    return job.stop;
  }
  // Each gate opens onto its element, running up the axis to the next gate: wind, water, earth, thunder, then fire.
  function elements(b, c, P, t, g) {
    for (let j = 0; j < 5; j++) {
      const y0 = GATES[j], y1 = y0 + 600, near = gate(g[1], y0 - 700, y0 - 300, y1 + 200, y1 + 700);
      if (near <= 0) continue;
      const col = ELEMENTS[j];
      c.save(); c.globalAlpha *= near; c.globalCompositeOperation = 'lighter';
      if (j === 0) for (let i = 0; i < 14; i++) {
        const pts = [], ph = noise(i + 30) * tau, rr = 250 + 200 * noise(i + 31);
        for (let q = 0; q <= 14; q++) { const s = P.proj([AX[0] + cos(ph + t * 2.2 + q * 0.18) * rr, y0 + frac(noise(i + 32) + t * 0.3) * 600 + q * 14, AX[2] + sin(ph + t * 2.2 + q * 0.18) * rr]); if (s) pts.push([s[0], s[1]]); }
        if (pts.length > 2) ribbon(c, pts, 14, col, 0.9);
      }
      if (j === 1) for (let band = 0; band < 2; band++) {
        const pts = [];
        for (let q = 0; q <= 60; q++) { const an = q * 0.32 + t * 1.6 + band * PI, s = P.proj([AX[0] + cos(an) * 330, y0 + q * 10, AX[2] + sin(an) * 330]); if (s) pts.push([s[0], s[1]]); }
        if (pts.length > 2) { line(c, pts, rgba(col, 0.35), 34); line(c, pts, rgba(ice, 0.7), 4); }
        for (let i = 0; i < 40; i++) { const an = noise(i + 40) * tau + t, s = P.proj([AX[0] + cos(an) * 340, y0 + noise(i + 41) * 600, AX[2] + sin(an) * 340]); if (s) disc(c, s[0], s[1], clamp(F / s[2] * 6, 1, 5), rgba(white, 0.7)); }
      }
      if (j === 3) for (let i = 0; i < 4; i++) {
        if (floor(t * 7 + i * 3) % 3) continue;
        const a0 = noise(i + floor(t * 7)) * tau, p0 = P.proj([AX[0] + cos(a0) * GR, y0, AX[2] + sin(a0) * GR]), p1 = P.proj([AX[0] + cos(a0 + 2) * GR, y1, AX[2] + sin(a0 + 2) * GR]);
        if (p0 && p1) zap(c, p0[0], p0[1], p1[0], p1[1], floor(t * 7) + i * 9, 1, '#fff2a0');
      }
      if (j === 4) for (let i = 0; i < 9; i++) {
        const an = i / 9 * tau + t * 0.8, s = P.proj([AX[0] + cos(an) * 360, y0 + frac(t * 0.4 + i / 9) * 600, AX[2] + sin(an) * 360]);
        if (s) flame(c, s[0], s[1], clamp(F / s[2] * 120, 10, 220), 1, t, i, [red, ember, '#fff4d8']);
      }
      c.restore();
      if (j === 2) {
        const ps = [];
        for (let i = 0; i < 10; i++) {
          const an = i / 10 * tau + 0.3, rr = 360 + 60 * noise(i + 60), cy0 = y0 - 300 + frac(t * 0.12 + noise(i + 61)) * 900, hw = 40 + 20 * noise(i + 62);
          const s = { x0: AX[0] + cos(an) * rr - hw, x1: AX[0] + cos(an) * rr + hw, z0: AX[2] + sin(an) * rr - hw, z1: AX[2] + sin(an) * rr + hw, y0: cy0, y1: cy0 + 160 + 120 * noise(i + 63), seed: i, plain: true };
          ps.push([dist(P, [s.x0 + hw, cy0, s.z0 + hw]), s]);
        }
        ps.sort((p, q) => q[0] - p[0]);
        c.save(); c.globalAlpha *= near;
        for (const [d, s] of ps) if (d > 0) { solid(c, P, s, { pal: ['#0e2a1a', '#3a7a4a', '#c8ffb0'], lit: 0 }, d); const tp = P.proj([(s.x0 + s.x1) / 2, s.y1, (s.z0 + s.z1) / 2]); if (tp) glow(c, tp[0], tp[1], F / tp[2] * 60, green, 0.5); }
        c.restore();
      }
    }
  }

  // ======================================================================================================================
  // ---- Act 3: The Hall of Books. The bay becomes a round hall of shelves under a huge round window, a gold circle on
  // its floor. The seal tries to open under the robot; the five take the circle's points and cast the face guard on; the
  // robot's gold gaze holds the seal and the white circle closes it for good; the key's flame burns tall; morning. ----
  const HR = 1150, HH = 1560, NW = 30, WIN = [0, 780, HR - 8], WR = 560;
  const BOOKS = ['#7a2a3a', '#2a4a7a', '#3a6a3a', '#8a6a2a', '#5a2a6a', '#2a2a3a'];
  const candles = [];
  for (let i = 0; i < 40; i++) { const an = noise(i + 1100) * tau, rr = 300 + noise(i + 1101) * 700; candles.push({ p: [cos(an) * rr, 1080 + noise(i + 1102) * 360, sin(an) * rr * 0.8 + 100], seed: i }); }
  function hall(b, c, P, X, Y, t, st) {
    box(b, -X - 400, -Y - 400, 2 * X + 800, 2 * Y + 800, '#0c0610');
    const ring3 = (y, r, n = NW) => Array.from({ length: n }, (_, j) => [cos(j / n * tau) * r, y, sin(j / n * tau) * r]);
    face(b, P, ring3(HH, HR).reverse(), q => vfade(b, q, '#2a1a1e', '#1a0e14', '#0c060a'));
    for (let j = 0; j < 16; j++) { const an = j / 16 * tau; seg(b, P, [0, HH - 2, 0], [cos(an) * HR, HH - 2, sin(an) * HR], '#3a2620', 6); }
    face(b, P, ring3(0, HR), q => vfade(b, q, '#4a2e28', '#2a1814', '#1a0e0e'));
    for (let k = 1; k <= 4; k++) { const pts = ring3(1, k * 270, 48).map(p => P.proj(p)).filter(Boolean).map(s => [s[0], s[1]]); if (pts.length > 2) line(b, pts.concat([pts[0]]), rgba('#8a5a40', 0.35), 2); }
    // The walls: shelves of books on every panel facing the camera, books batched by colour.
    const bins = BOOKS.map(() => []), bottles = [];
    for (let j = 0; j < NW; j++) {
      const a0 = j / NW * tau, a1 = (j + 1) / NW * tau, am = (a0 + a1) / 2;
      const p0 = [cos(a0) * HR, 0, sin(a0) * HR], p1 = [cos(a1) * HR, 0, sin(a1) * HR];
      if (dot([-cos(am), 0, -sin(am)], sub3(P.pos, [cos(am) * HR, 600, sin(am) * HR])) <= 0) continue;
      const q = face(b, P, [p0, p1, [p1[0], HH, p1[2]], [p0[0], HH, p0[2]]], qq => vfade(b, qq, '#2a160e', '#4a2a1a', '#1a0c08'));
      if (!q || q.length !== 4) continue;
      const inWin = abs(atan2(sin(am - PI / 2), cos(am - PI / 2))) < 0.55;
      const at = (u, v) => mix(mix(q[0], q[1], u), mix(q[3], q[2], u), v);
      for (let r = 0; r < 12; r++) {
        const v0 = 0.05 + r * 0.075, v1 = v0 + 0.065;
        if (inWin && v0 > 0.18 && v1 < 0.86) continue;
        line(b, [at(0, v0), at(1, v0)], '#1a0c06', 3);
        if (r % 4 === 2 && j % 3 === 1) { for (let kk = 0; kk < 4; kk++) bottles.push([at((kk + 0.5) / 4, v0 + 0.03), BOOKS[(j + kk) % 6], abs(q[1][0] - q[0][0]) / 18]); continue; }
        let u = 0.02;
        for (let kk = 0; kk < 16 && u < 0.97; kk++) {
          const wd = 0.04 + 0.04 * noise(j * 41 + r * 13 + kk), tall = 0.7 + 0.3 * noise(j * 7 + r * 3 + kk);
          bins[floor(noise(j * 3 + r * 17 + kk * 5) * 6)].push([at(u, v0), at(u + wd, v0), at(u + wd, v0 + (v1 - v0) * tall), at(u, v0 + (v1 - v0) * tall)]);
          u += wd + 0.005;
        }
      }
    }
    bins.forEach((bin, j) => {
      if (!bin.length) return;
      b.beginPath();
      for (const w of bin) { b.moveTo(...w[0]); b.lineTo(...w[1]); b.lineTo(...w[2]); b.lineTo(...w[3]); b.closePath(); }
      b.fillStyle = tint(BOOKS[j], '#1a0a10', 0.3 * st.gloom); b.fill();
    });
    for (const [p, col, s] of bottles) { const r = max(2, s); disc(b, p[0], p[1] - r, r, fade(b, p[0] - r, p[1] - r * 2, p[0] + r, p[1], light(col, 0.5), col, deep(col, 0.4))); disc(b, p[0] - r * 0.3, p[1] - r * 1.3, r * 0.25, rgba(white, 0.7)); }
    // The round window: dawn over the town, the sun rising with the morning; its frame is the key's eight-point star.
    const wpts = [];
    for (let j = 0; j < 48; j++) { const s = P.proj([WIN[0] + cos(j / 48 * tau) * WR, WIN[1] + sin(j / 48 * tau) * WR, WIN[2]]); if (s) wpts.push([s[0], s[1]]); }
    const wc = P.proj(WIN);
    if (wpts.length > 40 && wc) {
      const k = F / wc[2], sunUp = st.morning, top = wc[1] - WR * k, bot = wc[1] + WR * k;
      b.save(); b.beginPath(); for (const p of wpts) b.lineTo(...p); b.closePath(); b.clip();
      box(b, wc[0] - WR * k, top, 2 * WR * k, 2 * WR * k, fade(b, 0, top, 0, bot, tint('#3a2a70', '#ffd8b0', sunUp), tint('#d4607e', '#fff0d0', sunUp), tint('#ffc27a', '#fff8e8', sunUp)));
      const sx = wc[0] + 220 * k, sy = wc[1] + lerp(260, 40, sunUp) * k;
      glow(b, sx, sy, 400 * k, '#ffd090', 0.8); disc(b, sx, sy, 60 * k, '#fff6e0');
      for (let i = 0; i < 26; i++) {
        const hx = wc[0] + (i - 13) * 44 * k, hh = (40 + 60 * noise(i + 1200)) * k, hy = bot - 70 * k;
        box(b, hx - 18 * k, hy - hh, 36 * k, hh + 80 * k, tint('#3a1a3a', '#6a3a5a', sunUp));
        poly(b, [[hx - 24 * k, hy - hh], [hx, hy - hh - 26 * k], [hx + 24 * k, hy - hh]], tint('#2a1028', '#5a2a4a', sunUp));
      }
      if (st.gloom > 0) box(b, wc[0] - WR * k, top, 2 * WR * k, 2 * WR * k, rgba('#2a0838', 0.5 * st.gloom));
      b.restore();
      b.save(); b.globalCompositeOperation = 'lighter';
      line(b, wpts.concat([wpts[0]]), '#6a4020', 20 * k + 2); line(b, wpts.concat([wpts[0]]), rgba(gold, 0.7), 3 * k + 1);
      for (let j = 0; j < 8; j++) { const a = j / 8 * tau; seg(b, P, WIN, [WIN[0] + cos(a) * WR, WIN[1] + sin(a) * WR, WIN[2]], rgba('#a07040', 0.85), 9 * k + 1); }
      b.restore();
      // Shafts of sunlight from the window to the floor.
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= 0.18 + 0.6 * sunUp;
      for (let j = 0; j < 5; j++) {
        const s0 = P.proj([WIN[0] - 300 + j * 150, WIN[1] + 200, WIN[2] - 20]), s1 = P.proj([-500 + j * 170, 0, -500]);
        if (s0 && s1) { const w0 = F / s0[2] * 60, w1 = F / s1[2] * 180; poly(c, [[s0[0] - w0, s0[1]], [s0[0] + w0, s0[1]], [s1[0] + w1, s1[1]], [s1[0] - w1, s1[1]]], fade(c, 0, s0[1], 0, s1[1], rgba('#fff0c8', 0.35), rgba('#ffd8a0', 0.15), rgba('#ffd8a0', 0))); }
      }
      c.restore();
    }
  }
  // Act 3's camera: down from the dome through the candles, low for the seal, round the circle for the cast, in close
  // for the mask, high and wide for the frost, then back for the flame and the morning.
  const SH3 = [
    [0, [0, 1480, -260], [0, 600, 420]],
    [4.5, [-460, 1280, -880], [0, 640, 120]],
    [9, [-640, 760, -820], [0, 520, 60]],
    [13.6, [-300, 1080, -1040], [0, 560, 160]],
    [19, [420, 1000, -980], [0, 700, 80]],
    [22.4, [120, 1060, -560], [0, 990, 0]],
    [25.4, [0, 1060, -660], [0, 880, 0]],
    [28.6, [0, 1500, -1040], [0, 420, 200]],
    [33, [-240, 1150, -1040], [0, 620, 300]],
    [40, [-120, 1100, -1060], [0, 620, 300]],
    [48, [80, 1060, -1060], [100, 540, 200]],
  ];
  // Pages that fly off the shelves and wheel round the robot during the cast.
  const PAGES = Array.from({ length: 260 }, (_, i) => ({ a0: noise(i + 1800) * tau, h0: 120 + noise(i + 1801) * 1250, sp: 0.5 + noise(i + 1802) * 0.9, rr: 360 + noise(i + 1803) * 520, hh: 80 + noise(i + 1804) * 1150, d: noise(i + 1805) * 0.55, seed: i }));
  function pages(b, c, P, t, u) {
    if (u <= 0) return;
    const bins = [[], []];
    for (const pg of PAGES) {
      const k = rise(u, pg.d, pg.d + 0.4);
      if (k <= 0) continue;
      const an = pg.a0 + t * pg.sp * 0.7 * k, W = [cos(pg.a0) * HR * 0.96, pg.h0, sin(pg.a0) * HR * 0.96], O = [cos(an) * pg.rr, pg.hh + 70 * sin(t * 1.3 + pg.seed), sin(an) * pg.rr];
      const p = mix3(W, O, k), fl = sin(t * 7 + pg.seed) * 0.9, e1 = [-sin(an) * 14, 0, cos(an) * 14], e2 = [cos(an) * 9 * fl, 18, sin(an) * 9 * fl];
      const q = [add3(add3(p, e1), e2, -1), add3(add3(p, e1, -1), e2, -1), add3(add3(p, e1, -1), e2), add3(add3(p, e1), e2)].map(v => P.proj(v));
      if (q.some(v => !v || v[2] < 260)) continue;
      bins[p[2] < 0 ? 1 : 0].push(q);
    }
    [b, c].forEach((ctx, j) => {
      if (!bins[j].length) return;
      ctx.beginPath();
      for (const q of bins[j]) { ctx.moveTo(q[0][0], q[0][1]); ctx.lineTo(q[1][0], q[1][1]); ctx.lineTo(q[2][0], q[2][1]); ctx.lineTo(q[3][0], q[3][1]); ctx.closePath(); }
      ctx.fillStyle = rgba('#f6ead2', 0.85); ctx.fill(); ctx.strokeStyle = rgba(gold, 0.5); ctx.lineWidth = 1; ctx.stroke();
    });
  }
  // Each of the five raises a column of their element from their point of the circle while they cast.
  function column(c, P, p, i, t, a) {
    if (a <= 0) return;
    const col = members[i], top = 1000;
    c.save(); c.globalAlpha *= a; c.globalCompositeOperation = 'lighter';
    const b0 = P.proj(p), b1 = P.proj([p[0], top, p[2]]);
    if (b0 && b1) { const w0 = F / b0[2] * 60; poly(c, [[b0[0] - w0, b0[1]], [b0[0] + w0, b0[1]], [b1[0] + w0 * 0.3, b1[1]], [b1[0] - w0 * 0.3, b1[1]]], fade(c, 0, b0[1], 0, b1[1], rgba(col, 0.35), rgba(col, 0.12), rgba(col, 0))); }
    if (i === 0) for (let j = 0; j < 7; j++) { const h = frac(t * 0.5 + j / 7) * top, s = P.proj([p[0] + 30 * sin(t * 3 + j), h, p[2]]); if (s) flame(c, s[0], s[1], clamp(F / s[2] * 110 * (1 - h / top * 0.6), 6, 200), 1, t, j, [red, ember, '#fff4d8']); }
    if (i === 1 && floor(t * 8) % 2) { const s0 = P.proj(p), s1 = P.proj([p[0] * 0.2, top, p[2] * 0.2]); if (s0 && s1) zap(c, s1[0], s1[1], s0[0], s0[1], floor(t * 8) * 7, 1, '#fff2a0'); }
    if (i === 2 || i === 3) for (let band = 0; band < (i === 2 ? 2 : 4); band++) {
      const pts = [];
      for (let q = 0; q <= 40; q++) { const an = q * (i === 2 ? 0.35 : 0.5) + t * (i === 2 ? 2 : 4) + band * tau / (i === 2 ? 2 : 4), s = P.proj([p[0] + cos(an) * 80, q * top / 40, p[2] + sin(an) * 80]); if (s) pts.push([s[0], s[1]]); }
      if (pts.length > 2) { if (i === 2) { line(c, pts, rgba(col, 0.35), 18); line(c, pts, rgba(ice, 0.7), 3); } else ribbon(c, pts, 10, col, 0.9); }
    }
    if (i === 4) for (let j = 0; j < 8; j++) {
      const an = j / 8 * tau + t * 1.4, h = frac(t * 0.3 + j / 8) * top, s = P.proj([p[0] + cos(an) * 90, h, p[2] + sin(an) * 90]);
      if (!s) continue;
      const r = clamp(F / s[2] * 22, 3, 40), ro = t * 2 + j;
      c.globalCompositeOperation = 'source-over';
      poly(c, [polar(s[0], s[1], ro, r), polar(s[0], s[1], ro + 2, r * 0.7), polar(s[0], s[1], ro + 3.4, r)], fade(c, s[0] - r, s[1] - r, s[0] + r, s[1] + r, '#c8ffb0', '#3a7a4a', '#0e2a1a'));
      c.globalCompositeOperation = 'lighter';
      glow(c, s[0], s[1], r * 2, green, 0.4);
    }
    c.restore();
  }
  async function land({ robot }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc;
    const frame = vector(root.SentaiRobot.render(25), -200, -223, 400, 560), guard = guardPiece(sc);
    const key = vector(root.SentaiKeys.renderKey('magiranger', 'after'), -120, -106, 240, 545);
    const keyAt = [-min(X - 140, 330), -Y + 280], fx = clamp(X / 760, 0.55, 1);
    const PT = [0, 1, 2, 3, 4].map(i => { const an = PI / 2 + i * tau / 5; return [cos(an) * 520 * fx, 0, sin(an) * 520]; });
    const TABLE = [520 * fx, 0, -260];
    await shoot(48000, (b, c, t) => {
      const fadeOut = rise(t, 41.5, 48), show = 1 - fadeOut;
      b.globalAlpha = c.globalAlpha = show;
      const quake = 8 * gate(t, 6, 7, 12, 13) + 10 * gate(t, 22.2, 22.3, 22.6, 23.4);
      const cp0 = track(SH3, t, 1), camPos = [cp0[0] * fx + (noise(floor(t * 40)) - 0.5) * quake, cp0[1] + (noise(floor(t * 40) + 3) - 0.5) * quake, cp0[2]];
      const lk = track(SH3, t, 2), P = aim(camPos, [lk[0] * fx, lk[1], lk[2]], 0.05 * sin(t * 0.3) * gate(t, 12, 14, 30, 32));
      const st = { gloom: gate(t, 6, 9, 24, 30), morning: rise(t, 30, 46) };
      hall(b, c, P, X, Y, t, st);
      // The floor circle with its five points, and the seal trying to open under it.
      const pull = rise(t, 6, 10) * (1 - rise(t, 24, 27) * 0.5) * (1 - rise(t, 29.2, 31.4));
      if (pull > 0) spellCircle(b, P, { at: [0, 3, 0], r: 400 * pull, col: seal, a: 1, spin: -0.2, seed: 3, fill: 0.3 * pull, w: 1.3 }, t);
      const ptsLit = PT.map((p, i) => [members[i], rise(t, 14 + i * 0.4, 14.6 + i * 0.4)]);
      spellCircle(b, P, { at: [0, 5, 0], r: 520, col: gold, a: 0.5 + 0.5 * rise(t, 1, 4), lit: 0.4 + 0.6 * rise(t, 14, 17), spin: 0.12, seed: 1, points: ptsLit, w: 1.3 }, t);
      // White frost circle descending to close the seal for good.
      const descend = rise(t, 27, 30), frostA = gate(t, 27, 27.6, 33, 35);
      if (frostA > 0) spellCircle(b, P, { at: [0, lerp(1400, 8, descend), 0], r: 480, col: frost, a: frostA, spin: 0.7, seed: 6, fill: 0.2 * descend }, t);
      const fr = phase(t, 29.4, 32);
      if (fr > 0 && fr < 1) {
        b.save(); b.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 70; i++) { const an = noise(i + 1300) * tau, rr = 640 * fr * (0.6 + 0.5 * noise(i + 1301)), s = P.proj([cos(an) * rr, 3, sin(an) * rr]); if (s) { const L = F / s[2] * (20 + 30 * noise(i + 1302)); poly(b, [[s[0], s[1] - L], [s[0] + L * 0.2, s[1]], [s[0], s[1] + L * 0.2], [s[0] - L * 0.2, s[1]]], rgba(ice, 0.7 * (1 - fr))); } }
        b.restore();
      }
      // Dark tendrils rise from the seal round the robot's legs, then burn away in the gaze.
      const tendA = gate(t, 7, 9, 24, 26.4);
      if (tendA > 0) for (let i = 0; i < 12; i++) {
        const an = i / 12 * tau, pts = [];
        for (let q = 0; q <= 14; q++) { const h = q / 14 * 700 * tendA, rr = 380 * (1 - q / 18) + 30 * sin(t * 2 + q * 0.6 + i); const s = P.proj([cos(an + q * 0.12 + 0.2 * sin(t + i)) * rr, h, sin(an + q * 0.12) * rr]); if (s) pts.push([s[0], s[1]]); }
        if (pts.length > 2) { const front = sin(an) < 0 ? c : b; line(front, pts, rgba('#1a0626', 0.85 * tendA), 14); line(front, pts, rgba(seal, 0.6 * tendA), 3); }
      }
      // The dark knight rises out of the seal behind the robot, huge, and burns away in the gold gaze.
      const kn = gate(t, 7, 9.5, 24.6, 27), kDis = phase(t, 24.6, 27.4), KP = [80, lerp(-500, 0, rise(t, 7, 11)), 560];
      if (kn > 0) {
        const q = P.proj(KP);
        if (q) {
          const s = F / q[2] * 1250 / 360;
          b.save(); b.globalAlpha *= kn * 0.9; glow(b, q[0], q[1] - 450 * s, 700 * s, violet, 0.7);
          b.beginPath(); b.rect(-X - 400, -Y - 400, 2 * X + 800, q[1] + Y + 400); b.clip();
          rider(b, q[0], q[1], s, t, 0.15, 0, 0.5 + 0.5 * rise(t, 10, 12)); b.restore();
          if (kDis > 0 && kDis < 1) { b.save(); b.globalCompositeOperation = 'lighter'; for (let i = 0; i < 120; i++) { const an = noise(i + 1900) * tau, rr = 340 * s * (0.3 + noise(i + 1901)) + kDis * 300 * s; disc(b, ...polar(q[0], q[1] - 200 * s, an, rr), 2 + 3 * (1 - kDis), rgba(i % 2 ? seal : gold, 1 - kDis)); } b.restore(); }
        }
      }
      // The robot frame stands in the circle; then it eases into the real bay.
      const A = P.proj([0, 722, 0]), z0 = A ? F * (1200 / 560) / A[2] : 1;
      const z = lerp(z0, m.a / k, fadeOut), x = lerp(A ? A[0] : 0, (m.e + 200 * m.a) / k - X, fadeOut), y = lerp(A ? A[1] : 40, (m.f + 223 * m.d) / k - Y, fadeOut);
      place(frame, x, y, z, 0, show);
      const faceAt = [x, y - 142 * z];
      // The five take their points and cast; beams of their colours climb to the face guard.
      PT.forEach((p, i) => {
        const q = P.proj(p);
        if (!q) return;
        const s = F / q[2] * 1.3, on = rise(t, 10 + i * 0.35, 11 + i * 0.35), cast = gate(t, 14 + i * 0.4, 14.8 + i * 0.4, 23.6, 25);
        const ctx = p[2] > 60 ? b : c;
        if (on > 0 && on < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ring(ctx, q[0], q[1], F / q[2] * 120 * on, rgba(members[i], 1 - on), 4); ctx.restore(); }
        ctx.save(); ctx.globalAlpha *= on;
        glow(ctx, q[0], q[1] - 100 * s, 160 * s, members[i], 0.35);
        mage(ctx, q[0], q[1], s, members[i], 1, t, { seed: i * 3, arm: max(0.25, cast), wand: true });
        ctx.restore();
        if (cast > 0) {
          const hand = [q[0] + (25 + 50) * s * 0.3, q[1] - 280 * s], pts = [];
          for (let j = 0; j <= 16; j++) pts.push(curve(hand, [lerp(hand[0], faceAt[0], 0.5) + (i - 2) * 80, min(hand[1], faceAt[1]) - 120], faceAt, j / 16 * rise(t, 14 + i * 0.4, 15.2 + i * 0.4)));
          c.save(); c.globalCompositeOperation = 'lighter';
          line(c, pts, rgba(members[i], 0.35 * cast), 16); line(c, pts, rgba(white, 0.7 * cast), 2.5);
          c.restore();
        }
      });
      // Element columns at the points, three gold rings rising round the robot, and the pages of the shelves.
      PT.forEach((p, i) => column(p[2] > 60 ? b : c, P, p, i, t, gate(t, 14 + i * 0.4, 15 + i * 0.4, 23.6, 25.4)));
      for (let j = 0; j < 3; j++) {
        const up = rise(t, 15 + j * 0.6, 18 + j * 0.6), lockR = rise(t, 22.2, 22.8), ra = gate(t, 15 + j * 0.6, 16 + j * 0.6, 31, 34);
        if (ra <= 0) continue;
        const o = { at: [0, lerp(10, 260 + j * 330, up), 0], r: (380 - j * 60) * (1 - 0.2 * lockR), col: j === 1 ? magenta : gold, spin: (j % 2 ? -0.9 : 0.8) * (1 - 0.7 * lockR), seed: j + 4, fill: 0.08 + 0.2 * gate(t, 22.2, 22.4, 22.8, 24) };
        spellCircle(b, P, Object.assign({ a: ra }, o), t); spellCircle(c, P, Object.assign({ a: ra * 0.35, halo: 0 }, o), t);
      }
      pages(b, c, P, t, phase(t, 13, 19) * (1 - rise(t, 36, 42)));
      const wave = phase(t, 22.3, 24.2);
      if (wave > 0 && wave < 1) { spellCircle(b, P, { at: [0, 6, 0], r: 60 + HR * wave, col: gold, a: 1 - wave, runes: 0, spin: 0, w: 3 }, t); c.save(); c.globalCompositeOperation = 'lighter'; box(c, -X, -Y, 2 * X, 2 * Y, rgba('#ffe8b0', 0.25 * (1 - wave))); c.restore(); }
      // Candles over the hall: lit one by one, dimmed by the seal, out in the morning.
      c.save(); c.globalCompositeOperation = 'lighter';
      for (const cd of candles) {
        const p = add3(cd.p, [0, 14 * sin(t * 0.8 + cd.seed), 0]), s = P.proj(p);
        if (!s) continue;
        const on = rise(t, 0.5 + cd.seed * 0.08, 1 + cd.seed * 0.08) * (1 - 0.6 * st.gloom) * (1 - rise(t, 40 + cd.seed * 0.05, 42 + cd.seed * 0.05)), kk = F / s[2];
        box(c, s[0] - 4 * kk, s[1], 8 * kk, 26 * kk, rgba('#f4e8d0', 0.5));
        if (on > 0) flame(c, s[0], s[1], 22 * kk, on, t, cd.seed, ['#ff9a4a', ember, '#fff4d8']);
      }
      c.restore();
      // The table with five cups, steaming in the morning light.
      const tq = [[-150, 300, -90], [150, 300, -90], [150, 300, 90], [-150, 300, 90]].map(o => add3(TABLE, o));
      face(b, P, tq, q => vfade(b, q, '#4a2a18', '#8a5a30', '#b07a48'));
      for (const o of [[-130, -70], [130, -70], [130, 70], [-130, 70]]) seg(b, P, add3(TABLE, [o[0], 0, o[1]]), add3(TABLE, [o[0], 300, o[1]]), '#3a2010', 6);
      members.forEach((col, i) => {
        const p = add3(TABLE, [(i - 2) * 56, 300, 0]), s = P.proj(p);
        if (!s) return;
        const kk = F / s[2];
        path(c, `M${s[0] - 16 * kk} ${s[1] - 30 * kk} L${s[0] + 16 * kk} ${s[1] - 30 * kk} L${s[0] + 12 * kk} ${s[1]} L${s[0] - 12 * kk} ${s[1]}Z`, fade(c, s[0] - 16 * kk, 0, s[0] + 16 * kk, 0, deep(col, 0.4), col, light(col, 0.5)));
        const steam = 0.3 + 0.7 * st.morning;
        for (let j = 0; j < 2; j++) { const pts = []; for (let q = 0; q <= 8; q++) pts.push([s[0] + (j - 0.5) * 10 * kk + 5 * kk * sin(t * 2 + q * 0.7 + i + j), s[1] - 34 * kk - q * 8 * kk]); line(c, pts, rgba(white, 0.3 * steam), 2.5 * kk); }
      });
      // The face guard comes down through the hall, waits, then the spell sets it and the robot's eyes open in gold.
      const arrive = rise(t, 1, 7), fit = rise(t, 20, 22.4), hover = [faceAt[0] + 180 * z, faceAt[1] - 200 * z + 12 * sin(t * 1.6)];
      let gp = mix([X * 0.4, -Y - 120], hover, arrive);
      gp = mix(gp, faceAt, fit);
      glow(c, ...gp, 120 * z, gold, 0.4 * (1 - fit) + 0.8 * gate(t, 22, 22.4, 22.6, 24));
      place(guard, ...gp, lerp(2.2, 1, fit) * z, (1 - fit) * 0.2 * sin(t * 1.4), show);
      const lock = phase(t, 22.3, 23.4);
      if (lock > 0 && lock < 1) { ring(c, ...faceAt, 30 + 260 * lock, rgba(gold, 1 - lock), 8 * (1 - lock)); ring(c, ...faceAt, 20 + 180 * lock, rgba(white, 1 - lock), 3); }
      const eyesOn = rise(t, 23, 24) * show, gaze = gate(t, 24, 24.6, 27.4, 29);
      for (const d of sides) {
        const e = [x + d * 6 * z, y - 149 * z];
        if (eyesOn > 0) { glow(c, e[0], e[1], 30 * z + 12, gold, eyesOn); disc(c, e[0], e[1], 2.2 * z, rgba(white, eyesOn)); }
        if (gaze > 0) { const target = P.proj([d * 60, 4, 60]); if (target) { c.save(); c.globalCompositeOperation = 'lighter'; line(c, [e, [target[0], target[1]]], rgba(gold, 0.4 * gaze), 18); line(c, [e, [target[0], target[1]]], rgba(white, 0.8 * gaze), 3); glow(c, target[0], target[1], 120, gold, gaze); c.restore(); } }
      }
      // A white shape in the window's light while the frost circle falls.
      const wf = gate(t, 27, 28, 31, 32.6), wq = P.proj([WIN[0] - 260, WIN[1] - 360, WIN[2] - 60]);
      if (wf > 0 && wq) { b.save(); b.globalAlpha *= wf * 0.7; glow(b, wq[0], wq[1] - 90, 260, ice, 0.7); mage(b, wq[0], wq[1], F / wq[2] * 0.85, '#f4faff', 1, t, { seed: 9, capeCol: '#c8dcf0', arm: 0.6, wand: true }); b.restore(); }
      // The key: its flame burns tall, sparks rain, and one colourless spark beyond the five circles it and drifts away.
      const kOn = rise(t, 32, 33.4) * show, kz = 0.42, fA = [keyAt[0], keyAt[1] + 30 * kz];
      if (kOn > 0) {
        const tall = rise(t, 32.6, 34.6);
        flame(c, fA[0], fA[1], (24 + 150 * tall) * kz * 2, kOn * 0.9, t, 0);
        sparks(c, fA[0], fA[1] - 200 * kz * tall, 420 * kz, t, 70, kOn * gate(t, 33, 34, 40, 42), 7);
        c.save(); c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 90; i++) { const q = frac(noise(i + 1400) + t * (0.15 + 0.1 * noise(i + 1401))), px = (noise(i + 1402) - 0.5) * 2.2 * X, py = -Y + q * 2 * Y; disc(c, px, py, 1.5 + 2 * noise(i + 1403), rgba(i % 2 ? magenta : gold, 0.6 * (1 - q) * gate(t, 33.4, 34.6, 39, 41))); }
        c.restore();
        [0, 1, 2, 3, 4].forEach(i => { const mk = [keyAt[0] + kz * (i - 2) * 22, keyAt[1] + kz * 80], who = MARK.indexOf(i); glow(c, mk[0], mk[1], 30, members[who], kOn); disc(c, mk[0], mk[1], 7.5 * kz, rgba(light(members[who], 0.3), kOn)); });
        const orbit = phase(t, 37.6, 42.2);
        if (orbit > 0 && orbit < 1) {
          const an = -PI / 2 + orbit * 3.2 * tau, rr = 150 * kz * 2, drift = rise(orbit, 0.7, 1);
          let sp = polar(fA[0], fA[1] - 60 * kz, an, rr);
          if (wc3(P)) sp = mix(sp, wc3(P), drift);
          c.save(); c.globalCompositeOperation = 'lighter'; glow(c, ...sp, 40, '#e8e8f0', 1 - drift * 0.7); disc(c, ...sp, 3.5, rgba(white, 1 - drift * 0.5)); c.restore();
        }
        place(key, ...keyAt, kz, 0, kOn);
      } else place(key, ...keyAt, kz, 0, 0);
      // Dust motes in the window light.
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 160; i++) { const p = [(noise(i + 1500) - 0.5) * 1400, frac(noise(i + 1501) + t * 0.02 * (0.5 + noise(i + 1502))) * 1300, -200 + noise(i + 1503) * 900], s = P.proj(p); if (s) disc(c, s[0], s[1], clamp(F / s[2] * 2.4, 0.5, 3), rgba('#ffe8c0', 0.35 * (0.4 + 0.6 * st.morning) * (0.5 + 0.5 * sin(t + i)))); }
      c.restore();
      if (st.gloom > 0) box(c, -X, -Y, 2 * X, 2 * Y, rgba('#1a0626', 0.25 * st.gloom));
      if (t < 2.5) box(c, -X, -Y, 2 * X, 2 * Y, rgba('#2a0c22', 1 - rise(t, 0, 2.5)));
    }).finished;
  }
  const wc3 = P => { const s = P.proj([WIN[0] + 200, WIN[1] + 200, WIN[2]]); return s ? [s[0], s[1]] : null; };

  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight = { duration: 41000, wake: false, trail, land };
  themes.magiranger = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
