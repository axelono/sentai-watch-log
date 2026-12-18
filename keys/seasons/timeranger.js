// Timeranger (2000) — The Hourglass Waist. Officers of the year-3000 time police chase an escaped gang back to the year
// 2000, where a young man of that year joins them as red. A giant hourglass carries all three acts: 3000 lives in its
// top bulb and 2000 in the bottom one, and the part, the waist belt, is the hourglass's own narrow middle: when it
// locks, the sand stops. Premise only: the escape through time, the Chrono Changers the team starts with, and the
// compression freeze that turns a caught criminal back into a small frozen figure. A sixth light is only ever hinted.
(function (root) {
  'use strict';
  const { themes, svgEl, pageLayer, lerp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, mix, polar, line, poly, disc, fade, glow,
    theatre, pose, box, ring, label, path } = root.SentaiKeyTurnKit.canvas;
  const { sin, cos, PI, abs, min, max, floor, round, ceil } = Math;
  const frac = n => n - floor(n);

  const red = '#ff3b3b', pink = '#ff6fb8', blue = '#3d8bff', yellow = '#ffd23c', green = '#3fe07a';
  // The key's five marks, left to right. Red is the middle one and lights last, from the year 2000.
  const marks = [pink, blue, red, yellow, green];
  const officers = [0, 1, 3, 4];
  const teal = '#256576', lime = '#a7e571', sand = '#f2c36b', gold = '#ffdf8a', white = '#f6fbff', ink = '#04070c';
  const gang = '#3a1650', gangTrim = '#ff8a2a', gangEye = '#ffe14a', violet = '#9b4dff', frost = '#c8f2ff';
  const echo = '#d8dde4';
  const sides = [-1, 1];

  // ---- The hourglass. g = { x, y, n, b, ht, hb }: the neck at (x, y) with half width n, bulbs of half width b, the
  // top bulb ht tall and the bottom one hb tall. ----
  const bez = (a, b, c, d, s) => { const r = 1 - s; return r * r * r * a + 3 * r * r * s * b + 3 * r * s * s * c + s * s * s * d; };
  // A point on the glass: side -1 or 1, half -1 (top) or 1 (bottom), s from the neck (0) out to the rim (1).
  function edge(g, side, half, s) {
    return [g.x + side * bez(g.n, g.n, g.b, g.b, s), g.y + half * (half < 0 ? g.ht : g.hb) * bez(0, 0.2, 0.3, 1, s)];
  }
  function glassPath(g) {
    const p = new Path2D(), { x, y, b, n, ht, hb } = g;
    p.moveTo(x - b, y - ht);
    p.bezierCurveTo(x - b, y - ht * 0.3, x - n, y - ht * 0.2, x - n, y);
    p.bezierCurveTo(x - n, y + hb * 0.2, x - b, y + hb * 0.3, x - b, y + hb);
    p.lineTo(x + b, y + hb);
    p.bezierCurveTo(x + b, y + hb * 0.3, x + n, y + hb * 0.2, x + n, y);
    p.bezierCurveTo(x + n, y - ht * 0.2, x + b, y - ht * 0.3, x + b, y - ht);
    p.closePath();
    return p;
  }
  function glassTint(c, g, alpha) {
    if (alpha <= 0) return;
    c.save(); c.globalAlpha *= alpha;
    c.fillStyle = fade(c, g.x - g.b, 0, g.x + g.b, 0, '#a7e57126', '#c8f2ff10', '#a7e57130');
    c.fill(glassPath(g));
    c.restore();
  }
  // The frame and the glass's outline, drawn on as draw runs 0 to 1. labels writes the eras on the caps.
  function glassFrame(c, g, draw, alpha, labels) {
    if (alpha <= 0 || draw <= 0) return;
    c.save(); c.globalAlpha *= alpha;
    const L = 2.4 * (g.ht + g.hb) + 4 * g.b;
    for (const s of sides) {
      const px = g.x + s * (g.b + 26);
      c.save(); c.globalAlpha *= draw;
      line(c, [[px, g.y - g.ht], [px, g.y + g.hb]], teal, 12);
      line(c, [[px, g.y - g.ht], [px, g.y + g.hb]], lime + '88', 3);
      c.restore();
    }
    c.setLineDash([L * draw, L]);
    c.strokeStyle = '#2c6f73'; c.lineWidth = 11; c.stroke(glassPath(g));
    c.strokeStyle = '#dcffe6'; c.lineWidth = 3.5; c.stroke(glassPath(g));
    c.setLineDash([]);
    // A shine down one side of each bulb.
    for (const half of [-1, 1]) {
      const pts = [];
      for (let s = 0.3; s <= 0.86; s += 0.07) { const [ex, ey] = edge(g, -1, half, s); pts.push([ex + 24, ey]); }
      line(c, pts, 'rgba(255,255,255,' + (0.3 * draw).toFixed(3) + ')', 7);
    }
    for (const half of [-1, 1]) {
      const cy = g.y + half * (half < 0 ? g.ht : g.hb);
      c.save(); c.globalAlpha *= draw;
      box(c, g.x - g.b - 52, cy - 18, 2 * g.b + 104, 36, teal);
      line(c, [[g.x - g.b - 52, cy - half * 18], [g.x + g.b + 52, cy - half * 18]], lime, 3);
      if (labels > 0) { c.globalAlpha *= labels; label(c, g.x, cy + 10, half < 0 ? '3000' : '2000', 27, lime); }
      c.restore();
    }
    c.restore();
  }
  // Sand: top is how full the top bulb is and bottom how full the bottom one is, each 0 to 1.
  function sandIn(c, g, top, bottom) {
    c.save(); c.clip(glassPath(g));
    if (top > 0.005) {
      const h = g.ht * 0.5 * top, s = g.y - h;
      c.beginPath(); c.moveTo(g.x - g.b, g.y + 6); c.lineTo(g.x - g.b, s);
      c.quadraticCurveTo(g.x, s + h * 0.6, g.x + g.b, s); c.lineTo(g.x + g.b, g.y + 6); c.closePath();
      c.fillStyle = fade(c, 0, s, 0, g.y, '#ffe9a8', sand, '#c38a3a'); c.fill();
    }
    if (bottom > 0.005) {
      const h = g.hb * 0.5 * bottom, base = g.y + g.hb;
      c.beginPath(); c.moveTo(g.x - g.b, base); c.lineTo(g.x - g.b, base - h * 0.55);
      c.quadraticCurveTo(g.x, base - h * 1.5, g.x + g.b, base - h * 0.55); c.lineTo(g.x + g.b, base); c.closePath();
      c.fillStyle = fade(c, 0, base - h, 0, base, '#ffe9a8', sand, '#b17630'); c.fill();
    }
    c.restore();
  }
  // A falling thread of sand. hold, when set, is the moment time stopped: the grains hang where they were.
  function stream(c, x, y0, y1, t, on, hold) {
    if (on <= 0) return;
    const tt = hold === undefined ? t : hold;
    c.save(); c.globalAlpha *= on;
    if (hold === undefined) line(c, [[x, y0], [x, y1]], sand + '99', 3);
    for (let i = 0; i < 30; i++) {
      const q = frac(noise(i) + tt * 1.5);
      disc(c, x + (noise(i + 9) - 0.5) * 9 * q, lerp(y0, y1, q), 2.6, gold);
    }
    c.restore();
  }

  // ---- The two eras. ----
  // The year 3000: tall glass towers with lime light and traffic gliding between them, drawn up from base.
  function city3000(c, x0, x1, base, grow, t, scale) {
    if (grow <= 0) return;
    const n = 15, step = (x1 - x0) / n;
    for (let i = 0; i < n; i++) {
      const x = x0 + (i + 0.5) * step, w = step * (0.55 + noise(i + 3) * 0.3), o = noise(i + 40) * 0.4;
      const hgt = (150 + noise(i) * 330) * scale * rise(grow, o, o + 0.6);
      if (hgt <= 1) continue;
      const top = base - hgt;
      c.fillStyle = fade(c, 0, top, 0, base, '#46aebf', teal, '#0a2430');
      c.beginPath(); c.moveTo(x - w / 2, base); c.lineTo(x - w / 2, top + w * 0.3); c.lineTo(x, top);
      c.lineTo(x + w / 2, top + w * 0.3); c.lineTo(x + w / 2, base); c.closePath(); c.fill();
      for (let j = 1; j < 3; j++) line(c, [[x - w / 2 + j * w / 3, top + w * 0.45], [x - w / 2 + j * w / 3, base]], lime + '5c', 2);
      if (noise(i + 70) > 0.62) { glow(c, x, top - 16 * scale, 44 * scale, lime, 0.5 * grow); disc(c, x, top - 16 * scale, 11 * scale, '#c4faff'); }
    }
    for (let j = 0; j < 12; j++) {
      const lane = base - (110 + noise(j + 20) * 280) * scale * grow, dir = j % 2 ? 1 : -1;
      const x = lerp(x0, x1, frac(noise(j) + t * (0.07 + noise(j + 5) * 0.07) * dir));
      line(c, [[x - dir * 46 * scale, lane], [x, lane]], '#d6ffb0aa', 3 * scale);
      disc(c, x, lane, 3.6 * scale, white);
    }
  }
  // The year 2000 at night: plain blocks with lit windows, a radio mast with a red lamp, and a bell tower.
  // lights runs 0 (dark) to 1; swing is how far the bell is swinging.
  function city2000(c, x0, x1, base, grow, t, lights, swing = 0) {
    if (grow <= 0) return null;
    const n = 13, step = (x1 - x0) / n;
    for (let i = 0; i < n; i++) {
      const x = x0 + (i + 0.5) * step, w = step * (0.78 + noise(i + 11) * 0.22), hgt = (70 + noise(i + 30) * 190) * grow;
      box(c, x - w / 2, base - hgt, w, hgt, i % 2 ? '#161c2e' : '#111626');
      const rows = floor(hgt / 24) - 1;
      for (let r = 0; r < rows; r++) for (let q = 0; q < 3; q++) {
        const on = noise(i * 31 + r * 7 + q);
        if (on > 0.42 && lights > noise(i + r * 3 + q * 5)) box(c, x - w / 2 + 6 + q * (w - 12) / 3, base - hgt + 10 + r * 24, (w - 12) / 3 - 6, 11, on > 0.8 ? '#fff1b8' : '#ffcf6a');
      }
    }
    const mx = lerp(x0, x1, 0.3), mh = 300 * grow;
    line(c, [[mx, base - 120 * grow], [mx, base - mh]], '#2a3146', 5);
    if (lights > 0.2 && sin(t * 3) > 0) { glow(c, mx, base - mh, 22, '#ff2a2a', 0.9); disc(c, mx, base - mh, 4, '#ff6a5a'); }
    // The bell tower.
    const bx = lerp(x0, x1, 0.8), bh = 290 * grow;
    box(c, bx - 30, base - bh, 60, bh, '#1a2034');
    poly(c, [[bx - 40, base - bh], [bx, base - bh - 62 * grow], [bx + 40, base - bh]], '#232a42');
    const bell = [bx, base - bh + 30];
    pose(c, bell[0], bell[1] - 16, 1, swing * 0.5 * sin(t * 7));
    path(c, 'M-15 0 Q-15 -2 -12 -14 Q0 -24 12 -14 Q15 -2 15 0Z', '#e0b44c', '#7a5a1a', 2);
    c.restore();
    return bell;
  }

  // ---- The people. ----
  // An officer, or the young man from 2000. suit runs 0 (in plain clothes, dark) to 1 (in the suit).
  function officer(c, x, y, s, col, suit, alpha = 1) {
    if (s <= 0 || alpha <= 0) return;
    pose(c, x, y, s); c.globalAlpha *= alpha;
    const body = tint('#263039', col, suit), dark = '#0b1016';
    line(c, [[-0.18, 0.15], [-0.24, 1]], body, 0.2); line(c, [[0.18, 0.15], [0.24, 1]], body, 0.2);
    path(c, 'M-0.36 -0.62 Q0 -0.74 0.36 -0.62 L0.3 0.22 L-0.3 0.22Z', body);
    line(c, [[-0.36, -0.55], [-0.52, 0.1]], body, 0.17);
    line(c, [[0.36, -0.55], [0.56, -0.1], [0.36, -0.36]], body, 0.17);
    disc(c, 0, -0.98, 0.27, body);
    if (suit > 0.5) {
      line(c, [[-0.3, -0.4], [0.3, -0.4]], white, 0.06);
      line(c, [[-0.24, 0.12], [0.24, 0.12]], dark, 0.08);
      path(c, 'M-0.2 -1.06 H0.2 L0.03 -0.92 L0.12 -0.84 H-0.12 L-0.03 -0.92Z', dark);
    }
    c.restore();
  }
  // A light rising off a figure as it changes: a column in its colour.
  function column(c, x, y, h, col, a) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a;
    box(c, x - 34, y - h, 68, h + 40, fade(c, 0, y + 40, 0, y - h, col + 'dd', col + '55', col + '00'));
    glow(c, x, y - 30, 120, col, 0.8);
    c.restore();
  }
  // The Chrono Changer, the wrist device the team starts with; its dial shows a small hourglass.
  function changer(c, x, y, s, a, t, flash, col = lime) {
    if (s <= 0) return;
    if (flash > 0) for (let j = 0; j < 4; j++) {
      const q = frac(t * 1.1 + j / 4);
      ring(c, x, y, s * (1 + q * 2.2), col, 4 * flash * (1 - q) + 0.01);
    }
    pose(c, x, y, s, a);
    path(c, 'M-1.3 -0.3 H1.3 Q1.45 -0.3 1.45 -0.15 V0.15 Q1.45 0.3 1.3 0.3 H-1.3 Q-1.45 0.3 -1.45 0.15 V-0.15 Q-1.45 -0.3 -1.3 -0.3Z',
      '#1d232b', '#8fa3ad', 0.04);
    for (let j = -5; j <= 5; j++) if (abs(j) > 2) line(c, [[j * 0.24, -0.26], [j * 0.24, 0.26]], '#0f1318', 0.05);
    path(c, 'M-0.5 -0.58 H0.5 L0.66 -0.3 V0.3 L0.5 0.58 H-0.5 L-0.66 0.3 V-0.3Z', teal, white, 0.05);
    disc(c, 0, 0, 0.4, '#081419');
    path(c, 'M-0.2 -0.26 H0.2 L0.03 0 L0.2 0.26 H-0.2 L-0.03 0Z', tint('#3c6b2a', lime, 0.4 + 0.6 * flash));
    ring(c, 0, 0, 0.4, tint('#8fa3ad', col, flash), 0.05);
    c.restore();
    if (flash > 0) glow(c, x, y, s * 1.8, col, 0.7 * flash);
  }
  // A member of the escaped gang: hunched, spiky, yellow eyes. reach stretches an arm out; frozen turns it to ice.
  function thug(c, x, y, s, t, seed, alpha = 1, reach = 0, frozen = 0) {
    if (s <= 0 || alpha <= 0) return;
    pose(c, x, y, s); c.globalAlpha *= alpha;
    const step = sin(t * 9 + seed) * 0.22, body = tint(gang, frost, frozen * 0.65), trim = tint(gangTrim, white, frozen);
    line(c, [[-0.22, 0.25], [-0.28 + step, 1]], body, 0.22);
    line(c, [[0.22, 0.25], [0.28 - step, 1]], body, 0.22);
    path(c, 'M-0.55 0.35 Q-0.7 -0.45 -0.15 -0.72 Q0.4 -0.82 0.6 -0.35 Q0.72 0.12 0.45 0.38Z', body, trim, 0.05);
    line(c, [[0.45, -0.35], [0.85 + reach * 0.5, -0.1 - reach * 0.45]], body, 0.16);
    line(c, [[-0.45, -0.3], [-0.8, 0.15 - reach * 0.2]], body, 0.16);
    disc(c, 0.05, -0.95, 0.3, body);
    for (let j = 0; j < 4; j++) poly(c, [[-0.24 + j * 0.16, -1.1], [-0.2 + j * 0.16, -1.42 - noise(seed + j) * 0.2], [-0.1 + j * 0.16, -1.12]], trim);
    for (const d of sides) {
      glow(c, 0.05 + d * 0.11, -0.96, 0.18, gangEye, 0.8 * (1 - frozen));
      disc(c, 0.05 + d * 0.11, -0.96, 0.05, tint(gangEye, white, frozen));
    }
    c.restore();
  }
  // The ice a compression freeze leaves: a six-sided crystal round the figure.
  function crystal(c, x, y, s, a) {
    if (s <= 0 || a <= 0) return;
    pose(c, x, y, s); c.globalAlpha *= a;
    path(c, 'M0 -1.6 L0.85 -0.95 L0.85 1.1 L0 1.6 L-0.85 1.1 L-0.85 -0.95Z', 'rgba(200,242,255,0.38)', '#effcff', 0.06);
    line(c, [[-0.85, -0.95], [0, -0.35], [0.85, -0.95]], '#effcffaa', 0.04);
    line(c, [[0, -0.35], [0, 1.6]], '#effcff66', 0.04);
    c.restore();
  }
  // A frozen criminal, as small as a figure; thaw runs 0 to 1 and grows it back to full size.
  function capsule(c, x, y, s, thaw, seed, t) {
    if (s <= 0) return;
    const grown = rise(thaw, 0.3, 1);
    thug(c, x, y, s * (0.5 + 0.5 * grown), t * rise(thaw, 0.7, 1), seed, 1, 0, 1 - rise(thaw, 0.3, 0.8));
    crystal(c, x, y, s * 0.62, 1 - rise(thaw, 0.15, 0.6));
  }
  // The gang's prison ship, side on (nose to +x) or from behind (rear true).
  function ship(c, x, y, s, a, t, alpha = 1, rear = false) {
    if (s <= 0 || alpha <= 0) return;
    pose(c, x, y, s, a); c.globalAlpha *= alpha;
    if (rear) {
      path(c, 'M-1.3 0.1 L-0.8 -0.5 L0.8 -0.5 L1.3 0.1 L0.7 0.45 L-0.7 0.45Z', '#231532', '#b178ff', 0.04);
      path(c, 'M-0.25 -0.5 L-0.1 -0.95 L0.1 -0.95 L0.25 -0.5Z', '#1a0f26', '#b178ff', 0.03);
      for (const d of sides) { glow(c, d * 0.55, 0.02, 0.75, violet, 0.85 + 0.15 * sin(t * 22 + d)); disc(c, d * 0.55, 0.02, 0.2, '#f0dcff'); }
      for (let j = 0; j < 4; j++) box(c, -0.36 + j * 0.2, -0.32, 0.1, 0.08, gangTrim);
    } else {
      for (const d of [-0.22, 0.22]) glow(c, -1.45, d, 0.6, violet, 0.8 + 0.2 * sin(t * 20));
      path(c, 'M-1.45 -0.2 L-0.9 -0.42 L0.7 -0.44 L1.55 -0.04 L0.8 0.4 L-0.9 0.42 L-1.45 0.2Z', '#231532', '#b178ff', 0.04);
      path(c, 'M-0.5 -0.42 L-0.2 -0.78 L0.3 -0.78 L0.45 -0.43Z', '#1a0f26', '#b178ff', 0.03);
      for (let j = 0; j < 6; j++) box(c, -0.75 + j * 0.24, -0.1, 0.12, 0.08, j % 2 ? gangTrim : '#ffb36a');
      line(c, [[-1.2, 0.22], [1.1, 0.06]], '#5a2a7a', 0.04);
    }
    c.restore();
  }
  // A hole torn through time: a dark core with lime and violet arms turning into it.
  function hole(c, x, y, r, t, alpha) {
    if (r <= 1 || alpha <= 0) return;
    c.save(); c.globalAlpha *= alpha;
    glow(c, x, y, r * 2.1, violet, 0.6);
    disc(c, x, y, r, '#07040f');
    for (let j = 0; j < 5; j++) {
      const pts = [];
      for (let q = 0; q <= 1.0001; q += 0.08) pts.push(polar(x, y, j * tau / 5 + q * 4.2 - t * 2.4, r * (1 - q * 0.9)));
      line(c, pts, j % 2 ? lime : '#c79bff', max(1.5, r * 0.05));
    }
    ring(c, x, y, r, lime, max(2, r * 0.045));
    c.restore();
  }
  // Something far off answers, too far and too quick to make out.
  function farEcho(c, x, y, a, t) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a;
    glow(c, x, y, 120, echo, 0.7);
    for (let j = 0; j < 8; j++) line(c, [polar(x, y, j * tau / 8 + t * 0.4, 14), polar(x, y, j * tau / 8 + t * 0.4, 46 + 18 * (j % 2))], white, 2);
    disc(c, x, y, 7, white);
    ring(c, x, y, 40 + 60 * frac(t * 0.8), echo, 2);
    c.restore();
  }
  function stars(c, X, Y, t, a, seed = 0) {
    if (a <= 0) return;
    for (let i = 0; i < 60; i++) {
      const x = (noise(i + seed) * 2 - 1) * X, y = (noise(i + seed + 90) * 2 - 1) * Y;
      disc(c, x, y, 1.1 + noise(i + 7) * 1.3, 'rgba(225,240,255,' + (a * (0.45 + 0.35 * sin(t * 2 + i))).toFixed(3) + ')');
    }
  }
  const markAt = (x, y, z, i) => [x + z * (i - 2) * 22, y + z * 86];

  // ---- Act 1: The Year 3000. The escape, the hole through time, the Chrono Changers, red from 2000, the turn of
  // the glass. ----
  async function charge({ rotor }) {
    const { X, Y, k, place, vector, shoot } = theatre(), rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('timeranger', 'after'), -120, -106, 240, 545);
    const ht = min(Y - 60, 620), g = { x: 0, y: 0, n: 40, b: min(X - 80, ht * 0.68), ht, hb: ht }, sc = ht / 620;
    const wide = X - g.b > 330;
    // Where the four officers stand: outside the glass on a wide window, inside its top bulb on a narrow one.
    const slot = j => wide
      ? [(j < 2 ? -1 : 1) * (g.b + (X - g.b) * (j === 0 || j === 3 ? 0.68 : 0.36)), -ht * (j % 2 ? 0.28 : 0.46)]
      : [(j - 1.5) * g.b * 0.42, -ht * 0.74];
    const size = wide ? 74 : 50;
    const changerAt = wide ? [-(g.b + (X - g.b) * 0.5), ht * 0.32] : [0, -ht * 0.4];
    const redAt = [-g.b * 0.5, ht * 0.78], echoAt = [X - 80, -Y + 90];
    const suitAt = [23.2, 24.7, 25.4, 27.1];
    const dock = [g.b * 0.55, -ht * 0.86], caseAt = [-g.b * 0.12, -ht * 0.6], cs = 26 * sc;
    const cell = i => [caseAt[0] + ((i % 4) - 1.5) * cs * 2.5, caseAt[1] + (floor(i / 4) - 0.5) * cs * 3.6];

    await shoot(48000, (b, c, t) => {
      const enter = rise(t, 0, 2.6), kz = lerp(rect.width / 240 / k, 0.6, enter);
      const [kx, ky] = mix(start, [0, 3 * sin(t * 1.1)], enter);
      const draw = rise(t, 0.6, 3.6), future = rise(t, 2, 8), past = 0.15 + 0.85 * rise(t, 32, 34.5);
      const turn = rise(t, 40, 43.6), settle = rise(t, 43.6, 44.8);
      const topSand = turn < 1 ? 0.3 * (1 - rise(t, 17, 21)) : lerp(0.7, 0.6, phase(t, 44.6, 48));
      const bottomSand = turn < 1 ? 0.7 : lerp(0, 0.1, phase(t, 44.6, 48));

      b.globalAlpha = enter;
      box(b, -X, -Y, 2 * X, 2 * Y, fade(b, 0, -Y, 0, Y, '#03111a', '#061a28', '#0a0e22'));
      stars(b, X, Y, t, 0.8);
      // The two eras inside the glass. They turn over with it; as the sand settles a ripple through time puts them
      // back, 3000 above and 2000 below, so the glass is upright and the eras are where they started.
      const eras = (spin, alpha) => {
        if (alpha <= 0) return;
        b.save(); b.globalAlpha *= alpha;
        b.translate(g.x, g.y); b.rotate(spin); b.translate(-g.x, -g.y);
        b.clip(glassPath(g));
        box(b, -g.b, -ht, 2 * g.b, ht, fade(b, 0, -ht, 0, 0, '#0c3445', '#155f6e'));
        city3000(b, -g.b, g.b, -ht * 0.2, future, t, sc * 0.85);
        box(b, -g.b, 0, 2 * g.b, ht, fade(b, 0, 0, 0, ht, '#070b1c', '#0d1430'));
        stars(b, g.b, ht * 0.5, t, past * 0.6, 40);
        city2000(b, -g.b, g.b, ht - 20, 1, t, past);
        if (past < 1) box(b, -g.b, 0, 2 * g.b, ht, 'rgba(3,6,14,' + (0.55 * (1 - past)).toFixed(3) + ')');
        b.restore();
      };
      const swap = rise(t, 43.8, 45);
      if (turn <= 0) eras(0, 1);
      else { eras(PI * turn, 1 - swap); eras(0, swap); }
      if (t > 43.6 && t < 45.6) for (let j = 0; j < 3; j++) {
        const q = phase(t, 43.6 + j * 0.25, 45 + j * 0.25);
        if (q > 0 && q < 1) { ring(b, g.x, g.y, 40 + q * g.ht, lime, 7 * (1 - q) + 0.01); ring(b, g.x, g.y, 30 + q * g.ht * 0.96, white, 2 * (1 - q) + 0.01); }
      }

      // The escape: a case of frozen figures cracks, they thaw and run for the gang's ship.
      const caseOn = rise(t, 7.4, 8.4) * (1 - rise(t, 10.4, 10.7));
      if (caseOn > 0) {
        b.save(); b.globalAlpha *= caseOn;
        box(b, caseAt[0] - cs * 5.6, caseAt[1] - cs * 4, cs * 11.2, cs * 8, 'rgba(190,240,255,0.12)');
        b.strokeStyle = frost; b.lineWidth = 3; b.strokeRect(caseAt[0] - cs * 5.6, caseAt[1] - cs * 4, cs * 11.2, cs * 8);
        const crack = rise(t, 9.3, 10.3);
        for (let j = 0; j < 7; j++) {
          const a = j * 0.9 + 0.4, p0 = [caseAt[0] + cs * 2, caseAt[1] - cs];
          line(b, [p0, polar(...p0, a, cs * 3 * crack), polar(...p0, a + 0.3, cs * 6 * crack)], white, 2);
        }
        b.restore();
      }
      if (t > 10.4 && t < 12) for (let j = 0; j < 22; j++) {
        const q = phase(t, 10.4, 12), p = polar(...caseAt, noise(j) * tau, cs * (2 + 14 * q));
        b.save(); b.globalAlpha *= 1 - q;
        poly(b, [p, [p[0] + 8, p[1] + 4], [p[0] + 2, p[1] + 12]], frost);
        b.restore();
      }
      const shipLift = rise(t, 15.2, 16.2), dive = rise(t, 16.2, 19.6);
      const shipP = mix([dock[0], dock[1] - 20 * shipLift], [g.x, g.y], dive);
      shipP[0] += sin(PI * dive) * g.b * 0.5;
      const holeR = 70 * sc * rise(t, 15.6, 17) * (1 - 0.55 * rise(t, 21, 23));
      if (t > 7.6 && t < 20) ship(b, ...shipP, 52 * sc * (1 - 0.85 * dive), lerp(0, 2.2, dive), t, rise(t, 7.6, 8.6) * (1 - rise(t, 19.2, 19.8)));
      for (let i = 0; i < 8 && t > 7.4 && t < 15.4; i++) {
        const go = 12.3 + noise(i + 5) * 1.2, run = rise(t, go, go + 1.6), p = mix(cell(i), dock, run);
        p[1] -= sin(PI * run) * cs * 3;
        b.save(); b.globalAlpha *= rise(t, 7.4, 8.4) * (1 - rise(t, go + 1.3, go + 1.6));
        capsule(b, ...p, cs * (1 - 0.4 * run), rise(t, 10.6 + noise(i) * 0.9, 11.8 + noise(i) * 0.9), i * 3, t);
        b.restore();
      }
      hole(b, g.x, g.y, holeR, t, 1);
      // The hole drinks the top bulb's sand.
      if (t > 17 && t < 21.4) for (let j = 0; j < 40; j++) {
        const q = frac(noise(j) + t * 0.9), p = polar(g.x, g.y, noise(j + 3) * PI - PI + q * 3, (1 - q) * g.b * 0.7);
        disc(b, p[0], min(p[1], -4), 2.6, gold);
      }

      // The glass and its sand. The glass turns over: the sand that lay in 2000 is lifted over 3000 and runs down.
      b.save(); b.translate(g.x, g.y); b.rotate(turn < 1 ? PI * turn : 0); b.translate(-g.x, -g.y);
      glassTint(b, g, draw);
      b.restore();
      b.save(); b.translate(g.x, g.y); b.rotate(PI * turn); b.translate(-g.x, -g.y);
      b.globalAlpha *= 1 - settle;
      sandIn(b, g, turn < 1 ? topSand : 0, turn < 1 ? bottomSand : 0.7);
      b.restore();
      if (settle > 0) { b.save(); b.globalAlpha *= settle; sandIn(b, g, topSand, bottomSand); b.restore(); }
      // The glass is the same both ways up, so once it has turned it is drawn upright and the eras keep their caps.
      b.save(); b.translate(g.x, g.y); b.rotate(turn < 1 ? PI * turn : 0); b.translate(-g.x, -g.y);
      glassFrame(b, g, draw, 1, draw * (1 - gate(t, 39.6, 40, 44, 44.6)));
      b.restore();
      if (turn > 0 && turn < 1) for (const s of sides) {
        const a0 = PI * turn + (s < 0 ? PI : 0) - PI / 2, pts = [];
        for (let q = 0; q <= 1.0001; q += 0.1) pts.push(polar(g.x, g.y, a0 - q * 0.9, g.ht * 1.05));
        b.save(); b.globalAlpha *= sin(PI * turn) * 0.7; line(b, pts, lime, 6); b.restore();
      }

      // Front: the sand running past the key, the changer, the officers, the far echo, red from 2000.
      stream(c, g.x, -ht * 0.05, ht - ht * 0.05 - 20, t, rise(t, 44.4, 45) * (1 - rise(t, 46.6, 48)));
      const call = gate(t, 21, 22.4, 31, 32.5);
      if (call) {
        const slide = rise(t, 21, 22.4);
        changer(c, lerp(changerAt[0] - X, changerAt[0], slide), changerAt[1], 64 * slide * sc, -0.1, t, gate(t, 22.4, 23, 27.6, 29));
      }
      officers.forEach((m, j) => {
        const [ox, oy] = slot(j), su = suitAt[j], col = marks[m];
        const seen = rise(t, 21.4 + j * 0.3, 22.4 + j * 0.3) * (1 - rise(t, 45.5, 47));
        officer(c, ox, oy, size * sc, col, rise(t, su + 0.25, su + 0.6), seen);
        if (seen && t > su - 0.1 && t < su + 0.8) changer(c, ox + 0.5 * size * sc, oy - 0.15 * size * sc, 13 * sc, -0.6, t, gate(t, su - 0.1, su, su + 0.3, su + 0.8), col);
        column(c, ox, oy + size * sc, size * sc * 3.4, col, gate(t, su, su + 0.25, su + 0.6, su + 1.4));
        const fly = phase(t, su + 0.9, su + 1.8), mk = markAt(kx, ky, kz, m);
        if (fly > 0 && fly < 1) {
          const p = mix([ox, oy - size * sc], mk, fly);
          p[1] -= sin(PI * fly) * 140;
          glow(c, ...p, 42, col, 0.9); disc(c, ...p, 6, white);
        }
      });
      farEcho(c, ...echoAt, gate(t, 29.2, 29.5, 30.2, 31.6), t);
      const redSeen = rise(t, 33, 34) * (1 - rise(t, 45.5, 47)), redSu = 35.1;
      officer(c, ...redAt, size * sc, red, rise(t, redSu + 0.25, redSu + 0.6), redSeen);
      if (redSeen && t > redSu - 0.1 && t < redSu + 0.8) changer(c, redAt[0] + 0.5 * size * sc, redAt[1] - 0.15 * size * sc, 13 * sc, -0.6, t, gate(t, redSu - 0.1, redSu, redSu + 0.3, redSu + 0.8), red);
      column(c, redAt[0], redAt[1] + size * sc, size * sc * 3.4, red, gate(t, redSu, redSu + 0.25, redSu + 0.6, redSu + 1.4));
      const up = phase(t, 36.6, 38.6), redMark = markAt(kx, ky, kz, 2);
      if (up > 0 && up < 1) {
        // Up from the past, through the neck, against the run of the glass.
        const p = up < 0.6 ? mix([redAt[0], redAt[1] - size * sc], [g.x, g.y + 30], rise(up, 0, 0.6)) : mix([g.x, g.y + 30], redMark, rise(up, 0.6, 1));
        glow(c, ...p, 50, red, 0.95); disc(c, ...p, 7, white);
      }
      for (let i = 0; i < 5; i++) {
        const lit = i === 2 ? t > 38.6 : t > suitAt[officers.indexOf(i)] + 1.8;
        if (!lit) continue;
        const mk = markAt(kx, ky, kz, i), flash = i === 2 ? gate(t, 38.6, 38.7, 39, 40) : 0;
        glow(c, ...mk, 26 * kz / 0.6 + 60 * flash, marks[i], 1 - rise(t, 46.5, 47.6));
        disc(c, ...mk, 6 * kz / 0.6, tint(marks[i], white, 0.25));
      }
      place(key, kx, ky, kz, 0, 1 - rise(t, 46.6, 47.8));
      if (t > 46.6) box(c, -X, -Y, 2 * X, 2 * Y, 'rgba(4,10,16,' + rise(t, 46.6, 48).toFixed(3) + ')');
    }).finished;
    if (rotor.isConnected && !reduced()) {
      const veil = pageLayer();
      svgEl('rect', { width: '100%', height: '100%', fill: '#040a10' }, veil);
      veil.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 900 }).finished.then(() => veil.remove(), () => veil.remove());
    }
  }

  // ---- Act 2: The Chase Through Time. Written on a 53 s score and played faster. The belt flies down a tunnel of
  // years after the gang's ship. A hit rewinds the story and the team takes another line; later the world stops and
  // only the five move. ----
  function beltPart({ vector }) {
    const g = vector(root.SentaiRobot.render([21], { cradle: false }), -50, -11, 100, 22);
    const svg = g.firstElementChild;
    svg.setAttribute('viewBox', '150 280 100 22');
    svg.setAttribute('overflow', 'hidden');
    return g;
  }
  // Story time: a hit at 18.4 throws it back to 15.2, and it plays again from there.
  const story = s => s < 18.4 ? s : s < 20 ? lerp(18.4, 15.2, rise(s, 18.4, 20)) : 15.2 + (s - 20);
  // World time: everything but the five stands still from 30 to 35 of the story.
  const world = u => u < 30 ? u : u < 35 ? 30 + (u - 30) * 0.04 : u - 4.8;
  const shots = [3.5, 8.5, 13, 16.8, 25.5, 32.6];
  const throws = [5.5, 10.5, 22, 26.5], knocks = [9.4, 13.8, 31.6, 33.1];
  const partAt = (w, pass) => [150 * sin(w * 0.7) - 240 * pass * gate(w, 15.2, 16.2, 18.6, 20.6), 230 + 45 * sin(w * 1.1)];
  const vpAt = w => [90 * sin(w * 0.37), -120 + 50 * cos(w * 0.29)];

  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y, place, shoot } = sc, belt = beltPart(sc);
    for (const p of pieces) p.style.visibility = 'hidden';
    const job = shoot(duration, (b, c, ts) => {
      const s = ts * 53000 / duration, u = story(s), w = world(u), pass = s >= 20 ? 1 : 0;
      const vp = vpAt(w), at = d => mix([0, 0], vp, 1 - 1 / (1 + d * 0.7));
      const out = rise(w, 35.4, 36.8), frz = gate(u, 30, 30.3, 34.7, 35), back = gate(s, 18.4, 18.6, 19.7, 20);
      const shipAt = ww => { const p = at(4.5); return [p[0] + 150 * sin(ww * 0.9), p[1] + 50 * cos(ww * 1.3)]; };

      // The tunnel of years.
      box(b, -X, -Y, 2 * X, 2 * Y, '#03050c');
      if (out < 1) {
        b.save(); b.globalAlpha *= 1 - out;
        glow(b, ...vp, 900, violet, 0.45); glow(b, ...vp, 380, '#c9ff8c', 0.7);
        const scroll = w * 2.4;
        for (let j = 15; j >= 0; j--) {
          const m = ceil(scroll) + j, d = m - scroll + 0.35;
          if (d > 15) continue;
          const r = 430 / d, [cx, cy] = at(d), a = min(1, (15 - d) / 4) * min(1, d / 0.5);
          b.save(); b.globalAlpha *= a;
          ring(b, cx, cy, r, m % 5 ? '#2f8796' : lime, max(1.5, 9 / d));
          const year = max(2000, round(2999 - m * 999 / 98)), size = 34 / d;
          if (size > 8) label(b, cx, cy - r - 6 / d, String(year), min(70, size), m % 5 ? '#8fe3d6' : lime);
          b.restore();
        }
        for (let i = 0; i < 110; i++) {
          const a = noise(i) * tau + w * 0.6, d = 0.4 + frac(noise(i + 4) - w * 0.45) * 13;
          const p1 = polar(...at(d), a, 0.93 * 430 / d), p2 = polar(...at(d + 0.3), a, 0.93 * 430 / (d + 0.3));
          b.save(); b.globalAlpha *= min(1, (14 - d) / 3);
          line(b, [p1, p2], gold, max(1, 4 / d));
          b.restore();
        }
        b.restore();
      }
      // Out over the year 2000.
      if (out > 0) {
        b.save(); b.globalAlpha *= out;
        box(b, -X, -Y, 2 * X, 2 * Y, fade(b, 0, -Y, 0, Y, '#060a1c', '#0d1532', '#18203f'));
        stars(b, X, Y, w, 1);
        city2000(b, -X, X, Y, 1, w, 1);
        b.restore();
      }

      // The ship ahead, its shots, the frozen figures it throws.
      const sp = out > 0 ? mix(shipAt(w), [-X * 0.55, Y * 0.35], rise(w, 35.6, 38)) : shipAt(w);
      const crash = rise(w, 37.6, 38.2);
      ship(b, ...sp, lerp(300 / 4.5, 28, out), 0.2 * cos(w * 0.9) + 0.9 * out, w, 1 - crash, out < 0.5);
      if (crash > 0 && w < 40) {
        const q = phase(w, 37.6, 39.6);
        for (let j = 0; j < 7; j++) glow(b, sp[0] + (noise(j) - 0.5) * 60, sp[1] - q * 90 * noise(j + 3), 40 + 40 * q, j % 2 ? '#6b5a7a' : gangTrim, 0.6 * (1 - q));
      }
      let [px, py] = partAt(w, pass);
      if (out > 0) [px, py] = mix([px, py], [X * 0.15, -60], rise(w, 35.6, 39));
      let clinging = 0;
      throws.forEach((th, i) => {
        const fly = phase(w, th, th + 1.4), knocked = u > knocks[i];
        if (w < th || (i < 2 && u > knocks[i] + 1.4)) return;
        const grip = [px + (i % 2 ? 70 : -70), py - 30];
        if (fly < 1) {
          const p = mix(shipAt(th + fly * 1.4), grip, fly * fly);
          capsule(c, ...p, lerp(8, 44, fly), 0, i * 5, w);
          return;
        }
        if (!knocked) {
          clinging++;
          thug(c, ...grip, 46, w, i * 5, 1, 0.6 + 0.4 * sin(w * 8 + i), 0);
          return;
        }
        // Knocked off. During the freeze the last two are iced where they hang, then fly off when the world moves.
        const away = i < 2 ? phase(u, knocks[i], knocks[i] + 1.2) : phase(u, 35, 36.4);
        const p = [grip[0] + (i % 2 ? 1 : -1) * away * X, grip[1] - away * 300];
        c.save(); c.globalAlpha *= 1 - away;
        pose(c, ...p, 1, away * 6 * (i % 2 ? 1 : -1));
        thug(c, 0, 0, 46, w, i * 5, 1, 0, i < 2 ? 0 : 1);
        if (i >= 2) crystal(c, 0, -6, 34, 1);
        c.restore(); c.restore();
      });
      const jit = clinging && !frz ? sin(s * 40) * 7 : 0;
      place(belt, px + jit, py, 2.5 * (1 - 0.4 * out), 0.15 * cos(w * 0.7) + jit * 0.01);

      shots.forEach((sh, i) => {
        if (w < sh || w > sh + 2.2) return;
        const q = phase(w, sh, sh + 1.5), from = shipAt(sh);
        const aim = i === 3 ? partAt(sh + 1.5, 0) : [partAt(sh + 1.5, pass)[0] + (i % 2 ? 150 : -150), partAt(sh + 1.5, pass)[1] - 40];
        if (q < 1) {
          const p = mix(from, aim, q * q);
          glow(c, ...p, 20 + 60 * q, violet, 0.9); disc(c, ...p, 4 + 12 * q, '#f0dcff');
        } else {
          const r = phase(w, sh + 1.5, sh + 2.2);
          ring(c, ...aim, 40 + 200 * r, violet, 8 * (1 - r) + 0.01);
          glow(c, ...aim, 160, '#c47bff', 0.7 * (1 - r));
        }
      });
      // The hit that rewinds: a flash, then the tunnel runs backwards for a moment.
      if (s > 18.1 && s < 18.6) box(c, -X, -Y, 2 * X, 2 * Y, 'rgba(240,255,220,' + (0.7 * gate(s, 18.1, 18.3, 18.4, 18.6)).toFixed(3) + ')');
      if (back) {
        c.save(); c.globalAlpha *= back;
        box(c, -X, -Y, 2 * X, 2 * Y, 'rgba(167,229,113,0.12)');
        for (let j = 0; j < 4; j++) {
          const q = frac(j / 4 - s * 1.6);
          ring(c, 0, 0, 120 + q * 900, lime, 6 * (1 - q) + 0.01);
        }
        const a0 = -s * 5, pts = [];
        for (let q = 0; q <= 1.0001; q += 0.05) pts.push(polar(0, 0, a0 - q * 4, 330));
        line(c, pts, white, 7);
        const tip = polar(0, 0, a0 - 4, 330);
        poly(c, [polar(...tip, a0 - 4 - PI / 2 + 0.6, 34), polar(...tip, a0 - 4 + PI, 30), polar(...tip, a0 - 4 - PI / 2 - 0.6, 34)], white);
        c.restore();
      }

      // The five ride round the belt as streaks of time; they dart out to knock the figures away.
      const knocker = [0, 3, 1, 4];
      for (let i = 0; i < 5; i++) {
        const tr = [];
        for (let j = 0; j < 12; j++) {
          const uu = u - j * 0.035, a = uu * 2.6 + i * tau / 5;
          let p = [px + 150 * cos(a), py + 60 * sin(a)];
          knocks.forEach((kn, n) => {
            if (knocker[n] !== i) return;
            const grip = [px + (n % 2 ? 70 : -70), py - 30];
            p = mix(p, grip, gate(uu, kn - 0.45, kn, kn, kn + 0.4));
          });
          tr.push(p);
        }
        const behind = sin(u * 2.6 + i * tau / 5) < 0, ctx = behind ? b : c;
        line(ctx, tr, marks[i] + 'aa', 9); line(ctx, tr.slice(0, 5), white, 3);
        glow(ctx, ...tr[0], 46, marks[i], 0.9);
      }
      knocks.forEach((kn, n) => {
        const hit = gate(u, kn, kn + 0.05, kn + 0.15, kn + 0.6);
        if (hit) { const g = [px + (n % 2 ? 70 : -70), py - 30]; glow(c, ...g, 140, marks[knocker[n]], hit); ring(c, ...g, 30 + 120 * phase(u, kn, kn + 0.6), white, 5 * hit); }
      });
      // A sixth streak, colourless, follows the five for a while, then peels away.
      const six = gate(u, 35.5, 36.1, 37.8, 38.6);
      if (six) {
        const tr = [], peel = rise(u, 37.4, 38.6);
        for (let j = 0; j < 12; j++) {
          const uu = u - j * 0.035, a = uu * 2.6 + PI * 0.9;
          tr.push(mix([px + 230 * cos(a), py + 90 * sin(a)], [X * 0.9, -Y * 0.8], peel));
        }
        c.save(); c.globalAlpha *= six;
        line(c, tr, echo + '88', 7); line(c, tr.slice(0, 4), white, 2); glow(c, ...tr[0], 36, echo, 0.7);
        c.restore();
      }
      // The world stops: a still, pale wash and a ring that halts as it spreads.
      if (frz) {
        c.save(); c.globalAlpha *= frz;
        box(c, -X, -Y, 2 * X, 2 * Y, 'rgba(210,255,190,0.1)');
        const r = 200 + 700 * rise(u, 30, 30.8);
        ring(c, 0, 0, r, lime, 4); ring(c, 0, 0, r * 0.97, white, 1.5);
        c.restore();
      }
      if (w > 35.4 && w < 36.6) box(c, -X, -Y, 2 * X, 2 * Y, 'rgba(255,255,240,' + (0.75 * gate(w, 35.4, 35.7, 35.9, 36.6)).toFixed(3) + ')');
      if (s < 1.3) box(c, -X, -Y, 2 * X, 2 * Y, 'rgba(4,10,16,' + (1 - rise(s, 0, 1.3)).toFixed(3) + ')');
      if (s > 51.6) box(c, -X, -Y, 2 * X, 2 * Y, 'rgba(7,10,24,' + rise(s, 51.6, 53).toFixed(3) + ')');
    }, () => { for (const p of pieces) p.style.visibility = ''; });
    return job.stop;
  }

  // ---- Act 3: The Year 2000. The eras meet at the robot's waist inside a giant hourglass. The gang cracks the glass,
  // the five hold it, the belt seals the waist and the sand stops; the last of the gang is frozen small; the
  // millennium night; one last grain finds the key's empty sixth socket. ----
  const font = {
    '2': [' ### ', '#   #', '    #', '   # ', '  #  ', ' #   ', '#####'],
    '0': [' ### ', '#   #', '#   #', '#   #', '#   #', '#   #', ' ### ']
  };
  function boss(c, x, y, sw, sh, t, open, rage, shut) {
    if (open <= 0) return;
    c.save(); c.globalAlpha *= open;
    pose(c, x, y, open);
    box(c, -sw / 2 - 8, -sh / 2 - 8, sw + 16, sh + 16, '#14091f');
    c.strokeStyle = gangTrim; c.lineWidth = 3; c.strokeRect(-sw / 2 - 8, -sh / 2 - 8, sw + 16, sh + 16);
    c.save(); c.beginPath(); c.rect(-sw / 2, -sh / 2, sw, sh); c.clip();
    box(c, -sw / 2, -sh / 2, sw, sh, fade(c, 0, -sh / 2, 0, sh / 2, '#2a1240', '#120720'));
    const shake = rage * sin(t * 50) * 4;
    pose(c, shake, sh * 0.2, sh / 200);
    path(c, 'M-110 90 Q-120 -20 -60 -60 Q0 -95 60 -60 Q120 -20 110 90Z', '#0a0410');
    for (let j = 0; j < 5; j++) poly(c, [[-48 + j * 24, -74], [-40 + j * 24, -104 - (j % 2) * 14], [-30 + j * 24, -76]], '#0a0410');
    for (const d of sides) { glow(c, d * 34, -30, 26, gangEye, 0.9); disc(c, d * 34, -30, 9, gangEye); }
    const grin = 1 - rage;
    c.beginPath(); c.moveTo(-50, 16); c.quadraticCurveTo(0, 16 + 34 * grin - 18 * rage, 50, 16);
    c.strokeStyle = gangTrim; c.lineWidth = 6; c.stroke();
    c.restore();
    if (shut > 0) {
      box(c, -sw / 2, -sh / 2, sw, sh * shut, '#2b2f3a');
      for (let j = 1; j < 6; j++) if (j / 6 < shut) line(c, [[-sw / 2, -sh / 2 + j * sh / 6], [sw / 2, -sh / 2 + j * sh / 6]], '#151821', 3);
    }
    c.restore();
    c.restore(); c.restore();
  }

  async function land({ robot }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc, belt = beltPart(sc);
    const frame = vector(root.SentaiRobot.render(20), -200, -223, 400, 560);
    const key = vector(root.SentaiKeys.renderKey('timeranger', 'after'), -120, -106, 240, 545);
    const kz = 0.4, keyAt = [-min(X - 110, 360), -Y + 190], socket = [keyAt[0], keyAt[1] + 114 * kz];
    const waist = 40 + 68, g = { x: 0, y: waist, n: 64, b: min(X - 50, 400), ht: waist + Y - 42, hb: Y - 42 - waist };
    const cracks = [[-1, -1, 0.62], [1, -1, 0.46], [-1, 1, 0.55], [1, 1, 0.72]], crackAt = [9, 10.3, 11.1, 12.4];
    const holders = [0, 1, 3, 4];
    const hover = [min(X - 90, g.b + 130), waist - 150], floorAt = [-min(X - 70, g.b + 90), Y - 74];
    const ss = min(1, X / 700), bossAt = [X - 180 * ss, -Y + 130 * ss];
    const holeAt = [0, -Y + 110], lock = 20.5;
    const gather = i => [[-300, -180], [-180, -320], [0, -380], [180, -320], [300, -180]][i];

    await shoot(46000, (b, c, t) => {
      const fadeOut = rise(t, 41.5, 46), show = 1 - fadeOut;
      b.globalAlpha = c.globalAlpha = show;
      const z = lerp(1, m.a / k, fadeOut), x = lerp(0, (m.e + 200 * m.a) / k - X, fadeOut), y = lerp(40, (m.f + 223 * m.d) / k - Y, fadeOut);
      const draw = rise(t, 1.6, 5.4), sealed = t > lock;
      const drained = min(t, lock);
      const topSand = 0.95 - 0.22 * phase(drained, 3, lock) - 0.14 * phase(drained, 7.5, 14);
      const bottomSand = 0.12 + 0.24 * phase(drained, 3, lock);
      const lights = 0.35 + 0.65 * rise(t, 31, 33);
      const swings = [31.2, 32.6, 33.5, 35.1], swing = swings.reduce((a, s0) => a + gate(t, s0, s0 + 0.2, s0 + 0.8, s0 + 1.6), 0);

      // Two eras meet: 3000 hangs upside down from the top of the page, 2000 stands at the bottom.
      box(b, -X, -Y, 2 * X, 2 * Y, fade(b, 0, -Y, 0, Y, '#0b3140', '#0a1528', '#0c1230'));
      stars(b, X, Y * 0.5, t, 0.7, 7);
      b.save(); b.translate(0, -Y); b.scale(1, -1);
      city3000(b, -X, X, 0, rise(t, 0.4, 5), t, min(1, Y * 0.42 / 480));
      b.restore();
      const bell = city2000(b, -X, X, Y, rise(t, 0.8, 5.4), t, lights, min(1, swing));
      hole(b, ...holeAt, 64 * rise(t, 1, 3.6) * (1 - rise(t, 36, 39)), t, 1);
      glassTint(b, g, draw);
      sandIn(b, g, topSand, bottomSand);

      // The gang at the glass: they climb on, scoop the sand out through cracks, and are thrown off.
      cracks.forEach(([side, half, s0], i) => {
        const e = edge(g, side, half, s0), spot = [e[0] + side * 52, e[1] + 30];
        const come = rise(t, 6 + i * 0.4, 7.4 + i * 0.4), off = phase(t, 13.6 + i * 0.35, 15 + i * 0.35);
        if (come <= 0) return;
        if (i === 2 && off > 0) {
          // This one is knocked to the floor, where it waits for the compression freeze.
          const p = mix(spot, floorAt, rise(off, 0, 1));
          p[1] -= sin(PI * off) * 120;
          if (t < 26.4) thug(b, ...p, 46, t < 24 ? 0 : t, 9, 1, t > 24 ? 0.6 : 0);
          return;
        }
        const p = mix([side * (X + 120), spot[1] + 80], spot, come);
        const flung = [p[0] + side * off * X, p[1] - off * 260];
        b.save(); b.globalAlpha *= 1 - off;
        pose(b, ...flung, 1, off * 5 * side);
        b.scale(-side, 1);
        thug(b, 0, 0, 46, t, i * 4 + 1, 1, gate(t, 7.6 + i * 0.4, 8.2, 13.2, 13.8) * (0.6 + 0.4 * sin(t * 6 + i)));
        b.restore(); b.restore();
      });
      // The boss watches from the gang's ship, rages when the belt locks, and the screen is shut on it.
      boss(c, ...bossAt, 300 * ss, 190 * ss, t, rise(t, 8, 9) * (1 - rise(t, 22.2, 23)), gate(t, lock, lock + 0.2, 21.6, 22), rise(t, 21, 21.5));

      // The robot and the belt.
      place(frame, x, y, z, 0, show);
      const target = [x, y + 68 * z], slide = rise(t, 17.5, lock);
      let bp = mix([X + 160, waist - 260], hover, rise(t, 1, 6));
      bp[1] += 8 * sin(t * 2) * (1 - slide);
      bp = mix(bp, target, slide);
      bp[1] -= sin(PI * slide) * 60;
      place(belt, ...bp, lerp(1.6, 1, slide) * (sealed ? z : 1), (1 - slide) * 0.12 * sin(t * 1.4), show);

      // The sand running through the waist. When the belt locks it stops, grains hanging where they were.
      const neckY = waist + 10, pileTop = g.y + g.hb - g.hb * 0.5 * bottomSand * 1.05;
      stream(c, g.x, neckY, pileTop, t, rise(t, 2.6, 4) * (1 - rise(t, 26, 30)), sealed ? lock : undefined);
      glassFrame(b, g, draw, 1, draw);

      // Cracks, sand spraying out of them, and the colour seams where the five hold them shut.
      cracks.forEach(([side, half, s0], i) => {
        const open = rise(t, crackAt[i], crackAt[i] + 0.4), e = edge(g, side, half, s0);
        if (open <= 0) return;
        const held = rise(t, 13 + i * 0.35, 13.8 + i * 0.35), col = marks[holders[i]];
        const arms = [];
        for (let j = 0; j < 5; j++) arms.push([e, polar(...e, j * 1.3 + i, 28 * open), polar(...e, j * 1.3 + i + 0.4, 62 * open)]);
        // Once the belt has sealed the waist the mended cracks fade to faint seams.
        const mend = 1 - 0.75 * rise(t, 23, 27);
        c.save(); c.globalAlpha *= mend;
        for (const a of arms) line(c, a, tint('#ffffff', col, held), 2.5 + 2 * held);
        if (held) glow(c, ...e, 70, col, 0.6 * held);
        c.restore();
        const leak = (1 - held) * (t < 15 ? 1 : 0);
        if (leak > 0) for (let j = 0; j < 14; j++) {
          const q = frac(noise(j + i * 20) + t * 1.4), p = [e[0] + side * q * 70, e[1] + q * q * 90 + (noise(j) - 0.5) * 30 * q];
          disc(c, ...p, 2.4, gold);
        }
      });

      // The five: in from the edges to hold the glass (red round the waist), then up to fire the freeze, then rockets.
      for (let i = 0; i < 5; i++) {
        const col = marks[i], hi = holders.indexOf(i);
        const hold = hi >= 0 ? (() => { const [sd, hf, s0] = cracks[hi]; const e = edge(g, sd, hf, s0); return [e[0] + sd * 22, e[1]]; })() : [g.x - 90, waist];
        const from = [(i - 2) * X * 0.6, i % 2 ? -Y - 60 : Y + 60];
        let p = mix(from, hold, rise(t, 12.2 + i * 0.3, 13.4 + i * 0.3));
        if (i === 2) p = mix(p, [g.x - 90, waist - 120], rise(t, 17.2, 18));
        p = mix(p, gather(i), rise(t, 22 + i * 0.2, 24 + i * 0.2));
        const launch = rise(t, 31.4 + i * 0.25, 33.4);
        const sky = [(i - 2) * 150, -Y * 0.42];
        p = mix(p, sky, launch);
        const on = rise(t, 12.2, 12.8) * (1 - rise(t, 33.2, 33.6));
        if (on <= 0) continue;
        glow(c, ...p, 90, col, 0.9 * on);
        disc(c, ...p, 9 * on, white);
        if (launch > 0 && launch < 1) line(c, [p, [p[0], p[1] + 160 * launch]], col + '99', 5);
        if (i === 2 && t > 13.4 && t < 18) {
          const rr = 58 + 6 * sin(t * 5);
          c.save(); c.globalAlpha *= gate(t, 13.4, 14, 17.4, 18);
          ring(c, g.x, waist, rr, red, 6); glow(c, g.x, waist, rr * 1.6, red, 0.35);
          c.restore();
        }
        // The compression freeze: every beam meets on the last of the gang.
        const beam = gate(t, 25, 25.6, 26.4, 27);
        if (beam) {
          const fp = [floorAt[0], floorAt[1] - 20];
          c.save(); c.globalAlpha *= beam;
          line(c, [p, fp], col, 8); line(c, [p, fp], lime, 3);
          c.restore();
        }
      }
      // The lock: a ring, a flash at the waist, and a jolt.
      if (t > lock && t < lock + 1.4) {
        const r = phase(t, lock, lock + 1.4);
        ring(c, ...target, 40 + 260 * r, lime, 9 * (1 - r) + 0.01);
        glow(c, ...target, 200, white, 1 - r);
      }

      // The last of the gang, iced, shrunk to a figure and put in a case.
      const ice = rise(t, 26.4, 27.2), shrink = rise(t, 27.2, 28.6), drop = rise(t, 28.6, 29.4);
      const caseAt = [floorAt[0], Y - 34], lid = rise(t, 29.6, 30);
      if (t > 26.4 && t < 41) {
        const fs = lerp(46, 11, shrink), fp = mix(floorAt, [caseAt[0], caseAt[1] - 14], drop);
        thug(c, ...fp, fs, 0, 9, 1, 0, 1);
        crystal(c, fp[0], fp[1] - fs * 0.1, fs * 0.72, ice);
        if (ice < 1) glow(c, ...fp, 120, frost, 1 - ice);
      }
      if (t > 27.4) {
        c.save(); c.globalAlpha *= rise(t, 27.4, 28);
        box(c, caseAt[0] - 26, caseAt[1] - 16, 52, 30, '#1b2a33');
        c.strokeStyle = lime; c.lineWidth = 2; c.strokeRect(caseAt[0] - 26, caseAt[1] - 16, 52, 30);
        pose(c, caseAt[0] - 26, caseAt[1] - 16, 1, -1.4 * (1 - lid));
        box(c, 0, -6, 52, 6, teal);
        c.restore(); c.restore();
        if (lid > 0 && lid < 1) glow(c, ...caseAt, 60, lime, 1 - lid);
      }

      // Millennium night: the bell rings over 2000, the five burst into the year in fireworks, the hole closes.
      if (bell) for (const s0 of swings) if (t > s0 && t < s0 + 2) {
        const q = phase(t, s0, s0 + 2);
        ring(b, ...bell, 30 + 420 * q, '#ffe08a', 5 * (1 - q) + 0.01);
      }
      const burst = rise(t, 33.4, 34.2), fall = rise(t, 38, 40.5);
      if (t > 33.4 && t < 40.5) {
        const dot = min(24, X / 26), cw = dot * 6, top = -Y * 0.42 - dot * 3;
        '2000'.split('').forEach((ch, d) => {
          const ox = (d - 1.5) * cw;
          font[ch].forEach((row, r) => row.split('').forEach((cell, q) => {
            if (cell !== '#') return;
            const col = marks[(d + r + q) % 5], slotP = [ox + (q - 2) * dot, top + r * dot];
            const p = mix([(d - 1.5) * 150, -Y * 0.42], slotP, burst);
            p[1] += fall * fall * 260 + sin(t * 3 + q + r) * 2;
            c.save(); c.globalAlpha *= 1 - fall;
            glow(c, ...p, dot * 1.1, col, 0.8); disc(c, ...p, dot * 0.2, white);
            c.restore();
          }));
        });
      }
      // One grain still falls after the sand has stopped: out of the closing hole and into the key's sixth socket.
      const kOn = rise(t, 29, 30.4) * show;
      place(key, ...keyAt, kz, 0, kOn);
      const grain = phase(t, 38.4, 41.2);
      if (grain > 0 && grain < 1) {
        const p = mix(holeAt, socket, grain);
        p[0] += sin(grain * 9) * 30 * (1 - grain);
        glow(c, ...p, 26, gold, 0.9); disc(c, ...p, 3.4, '#fff4c8');
      }
      const glint = gate(t, 41.2, 41.4, 41.8, 43.4);
      if (glint) { glow(c, ...socket, 70, gold, glint); ring(c, ...socket, 14 + 40 * phase(t, 41.2, 43.4), white, 3 * glint); }
      if (t < 2.5) box(c, -X, -Y, 2 * X, 2 * Y, 'rgba(7,10,24,' + (1 - rise(t, 0, 2.5)).toFixed(3) + ')');
    }).finished;
  }

  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight = { duration: 40000, wake: false, trail, land };
  themes.timeranger = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
