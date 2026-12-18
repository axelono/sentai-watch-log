// GoGoFive (1999) — The Disaster Map. Five siblings run a rescue team against a family of demons. Every disaster the
// demons cause drops a red pin on the dispatch map; every rescue turns its pin ice blue. The map is the thread through
// all three acts: the dispatch board over the night city, the route the knee caps fly, the wall of the command centre.
(function (root) {
  'use strict';
  const { themes, svgEl, pageLayer, lerp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, mix, polar, line, poly, disc, fade, glow,
    theatre, pose, box, ring, label, path } = root.SentaiKeyTurnKit.canvas;
  const { sin, cos, PI, abs, min, max, floor, hypot, atan2 } = Math;
  const frac = n => n - floor(n);

  const red = '#ff4a3d', blue = '#3c9dff', green = '#38e08c', yellow = '#ffd23c', pink = '#ff6cae';
  const members = [red, blue, green, yellow, pink];
  const ice = '#95e3ef', siren = '#ff2b1c', rust = '#bb532e', night = '#060b19', white = '#f4fbff';
  const eye = '#ff1f3d', hex = '#7a2bff', ink = '#05070f';
  const sides = [-1, 1];

  // Five disasters, one per sibling (fire red, flood blue, collapse green, quake yellow, whirlwind pink), on the map.
  const site = [[-0.62, -0.28], [-0.34, 0.46], [0.08, -0.5], [0.38, 0.3], [0.7, -0.12]];
  const strike = i => 14 + i * 4;

  // The demons' clock runs across all three acts (global seconds: Act 1 from 0, Act 2 from 50, Act 3 from 101) and
  // is beaten with seven seconds to spare.
  const clock = T => max(7, 300 - max(0, T - 12) * 293 / 125);
  function countdown(c, X, Y, T, alpha, done) {
    if (alpha <= 0) return;
    const s = clock(T), text = '0' + floor(s / 60) + ':' + String(floor(s % 60)).padStart(2, '0');
    const x0 = -X + 28, y0 = -Y + 28, col = done ? ice : eye;
    c.save(); c.globalAlpha *= alpha;
    box(c, x0, y0, 292, 96, '#05070fe0');
    c.strokeStyle = col; c.lineWidth = 3; c.strokeRect(x0, y0, 292, 96);
    label(c, x0 + 146, y0 + 30, done ? 'ALL RESCUED' : 'DEMON COUNTDOWN', 19, done ? ice : '#ff8a96');
    label(c, x0 + 146, y0 + 80, text, 46, col);
    c.restore();
  }

  // Red slit eyes. open runs 0 (shut) to 1.
  function eyes(c, x, y, s, open, col = eye) {
    if (open <= 0.01 || s <= 0) return;
    for (const d of sides) {
      const ex = x + d * s * 1.05;
      glow(c, ex, y, s * 2.4, col, 0.55 * open);
      pose(c, ex, y, s); c.scale(d, max(0.06, open));
      poly(c, [[-0.78, -0.04], [0.1, -0.44], [0.82, 0.02], [0.04, 0.32]], col);
      line(c, [[0.06, -0.3], [0.1, 0.22]], ink, 0.16);
      c.restore();
    }
  }
  // The demon sigil: a horned ring around a slit eye.
  function sigil(c, x, y, r, col, a = 0, alpha = 1) {
    if (r <= 0 || alpha <= 0) return;
    pose(c, x, y, r, a); c.globalAlpha *= alpha;
    glow(c, 0, 0, 2.1, col, 0.6);
    ring(c, 0, 0, 1, col, 0.11);
    for (const d of sides) {
      c.save(); c.scale(d, 1);
      path(c, 'M0.38 -0.92 Q0.95 -1.5 1.32 -1.05 Q0.98 -1.12 0.72 -0.64Z', col);
      path(c, 'M0.92 0.4 L1.32 0.55 L0.96 0.66Z', col);
      c.restore();
    }
    path(c, 'M-0.56 0 Q0 -0.4 0.56 0 Q0 0.4 -0.56 0Z', eye, ink, 0.05);
    line(c, [[0, -0.27], [0, 0.27]], ink, 0.1);
    c.restore();
  }
  // A map pin. state 0 is the demons' red pin, 1 the rescued ice-blue pin; in between it flips over.
  function pin(c, x, y, s, state) {
    if (s <= 0) return;
    const turned = state > 0.5, col = turned ? ice : eye;
    glow(c, x, y - 1.38 * s, s * 1.7, col, 0.5);
    pose(c, x, y, s); c.scale(max(0.07, abs(cos(state * PI))), 1);
    path(c, 'M0 0 Q-0.64 -0.86 -0.64 -1.38 A0.64 0.64 0 1 1 0.64 -1.38 Q0.64 -0.86 0 0Z', col, ink, 0.07);
    if (turned) line(c, [[-0.3, -1.4], [-0.08, -1.16], [0.32, -1.62]], ink, 0.15);
    else {
      disc(c, 0, -1.38, 0.24, ink);
      for (const d of sides) poly(c, [[d * 0.3, -1.88], [d * 0.62, -2.3], [d * 0.48, -1.74]], col);
    }
    c.restore();
  }
  // A pin that falls onto the map and bounces.
  function drop(c, x, y, s, u, state) {
    if (u <= 0) return;
    const fall = rise(u, 0, 0.5), hop = u > 0.5 ? abs(sin((u - 0.5) * 9)) * 26 * (1 - rise(u, 0.5, 1.3)) : 0;
    pin(c, x, y - (1 - fall) * 300 - hop, s, state);
    if (u > 0.5 && u < 1.4) ring(c, x, y, s * (0.4 + 2.2 * phase(u, 0.5, 1.4)), eye, 3 * (1 - phase(u, 0.5, 1.4)) + 0.01);
  }
  // A sibling's light: a glow in their colour with a white heart and a slow pulse.
  function sibling(c, x, y, col, on, t, r = 24) {
    if (on <= 0) return;
    glow(c, x, y, r * 4.2 * on, col, 0.85);
    disc(c, x, y, r * 0.42 * on, white);
    ring(c, x, y, r * (1.2 + frac(t * 0.9) * 1.6), col, 3 * on * (1 - frac(t * 0.9)) + 0.01);
  }
  function bolt(c, x0, y0, x1, y1, seed, alpha) {
    if (alpha <= 0) return;
    const pts = [];
    for (let j = 0; j <= 9; j++) {
      const u = j / 9, n = j && j < 9 ? (noise(seed + j) - 0.5) * 120 : 0;
      pts.push([lerp(x0, x1, u) + n, lerp(y0, y1, u)]);
    }
    c.save(); c.globalAlpha *= alpha;
    line(c, pts, '#b98cff', 9); line(c, pts, white, 3);
    glow(c, x1, y1, 160, hex, 0.8);
    c.restore();
  }
  // The GoGo Brace: the wrist band the team starts with. Its face carries the rescue beacon.
  function brace(c, x, y, s, a, t, call) {
    if (s <= 0) return;
    for (let j = 0; j < 4; j++) {
      const q = frac(t * 1.3 + j / 4);
      ring(c, x, y, s * (1 + q * 1.9), ice, 4 * call * (1 - q) + 0.01);
    }
    pose(c, x, y, s, a);
    path(c, 'M-1.18 -0.34 H1.18 Q1.36 -0.34 1.36 -0.14 V0.14 Q1.36 0.34 1.18 0.34 H-1.18 Q-1.36 0.34 -1.36 0.14 V-0.14 Q-1.36 -0.34 -1.18 -0.34Z',
      '#262d3c', ice, 0.04);
    for (let j = -5; j <= 5; j++) if (abs(j) > 1) line(c, [[j * 0.22, -0.3], [j * 0.22, 0.3]], '#11151e', 0.05);
    path(c, 'M-0.46 -0.52 H0.46 Q0.56 -0.52 0.56 -0.42 V0.44 Q0.56 0.54 0.46 0.54 H-0.46 Q-0.56 0.54 -0.56 0.44 V-0.42 Q-0.56 -0.52 -0.46 -0.52Z',
      rust, white, 0.05);
    box(c, -0.38, -0.38, 0.76, 0.7, '#0b1a2e');
    const flash = 0.5 + 0.5 * sin(t * 14);
    path(c, 'M-0.2 0.14 V0.02 Q-0.2 -0.2 0 -0.2 Q0.2 -0.2 0.2 0.02 V0.14Z', tint('#7a1a14', siren, call * flash));
    box(c, -0.26, 0.14, 0.52, 0.08, ice);
    for (const d of [-1, 0, 1]) line(c, [[d * 0.16, -0.27], [d * 0.24, -0.34]], ice, 0.035);
    c.restore();
  }

  // ---- Act 1: The Alarm. A quiet city, the demons' storm, five disasters, the brace call, the beacon. ----
  function nightSky(c, X, Y, t, storm) {
    box(c, -X, -Y, 2 * X, 2 * Y, fade(c, 0, -Y, 0, Y, '#040817', '#0b1735', '#1b1d3c'));
    const clear = 1 - storm;
    if (clear <= 0) return;
    for (let i = 0; i < 70; i++) {
      const x = (noise(i) * 2 - 1) * X, y = -Y + noise(i + 90) * Y * 1.2;
      disc(c, x, y, 1.2 + noise(i + 7) * 1.4, 'rgba(220,235,255,' + (0.55 * clear * (0.6 + 0.4 * sin(t * 2 + i))).toFixed(3) + ')');
    }
    glow(c, X * 0.62, -Y * 0.68, 120, '#cfe0ff', 0.35 * clear);
    disc(c, X * 0.62, -Y * 0.68, 44, 'rgba(232,238,248,' + (0.95 * clear).toFixed(3) + ')');
  }
  function skyline(c, X, Y, gy, t, dx) {
    c.save(); c.translate(dx, 0);
    let x = -X - 60, i = 0;
    const tall = min(300, Y * 0.55);
    while (x < X + 60) {
      const bw = 70 + noise(i) * 80, bh = 110 + noise(i + 31) * tall;
      box(c, x, gy - bh, bw - 6, bh + 40, '#0b1222');
      for (let r = 0; r < min(8, bh / 34 - 1); r++) for (let k = 0; k < (bw - 20) / 18; k++)
        if (noise(i * 13 + r * 7 + k * 3) > 0.58) box(c, x + 8 + k * 18, gy - bh + 14 + r * 34, 8, 12, '#ffd68c' + (r % 2 ? '66' : '8c'));
      x += bw; i++;
    }
    box(c, -X - 80, gy, 2 * X + 160, Y, '#070b16');
    c.restore();
  }
  function stormClouds(c, X, Y, t, s) {
    if (s <= 0) return;
    for (let j = 0; j < 18; j++) {
      const side = j % 2 ? 1 : -1, home = (noise(j) * 2 - 1) * X;
      const cx = lerp(side * (X + 420), home, rise(s, noise(j + 5) * 0.3, 1)) + sin(t * 0.3 + j) * 30;
      const cy = -Y + 40 + noise(j + 40) * 250;
      for (let q = 0; q < 4; q++) disc(c, cx + (q - 1.5) * 64, cy + sin(q * 2 + j) * 22, 72 + noise(j * 5 + q) * 52, 'rgba(40,16,64,' + (0.72 * s).toFixed(3) + ')');
    }
  }
  // A disaster seen from the street: u is the time since the demons struck it, calm how much the beacon holds it back.
  function streetDisaster(c, i, x, gy, u, t, calm) {
    const p = rise(u, 0, 1.8);
    if (p <= 0) return;
    const open = rise(u, 1.2, 2) * (1 - 0.85 * calm);
    if (i === 0) {
      box(c, x - 55, gy - 250, 110, 250, '#111827');
      for (let r = 0; r < 6; r++) for (let k = 0; k < 4; k++) box(c, x - 44 + k * 24, gy - 232 + r * 38, 12, 18, 'rgba(255,120,40,' + (0.6 * p).toFixed(3) + ')');
      for (let j = 0; j < 9; j++) {
        const fx = x - 48 + j * 12, fh = (50 + 64 * noise(j + 3)) * p * (0.75 + 0.25 * sin(t * 11 + j * 2)), fy = gy - 250;
        poly(c, [[fx - 10, fy], [fx + 3 * sin(t * 7 + j), fy - fh], [fx + 10, fy]], fade(c, 0, fy, 0, fy - fh, '#ff5a1f', '#ffb43a', '#ffe58a00'));
      }
      glow(c, x, gy - 270, 170 * p, '#ff6a2a', 0.6);
      for (let j = 0; j < 6; j++) {
        const q = frac(t * 0.18 + j / 6);
        disc(c, x + sin(j * 3 + t * 0.4) * 30 + q * 70, gy - 310 - q * 260, (30 + q * 60) * p, 'rgba(26,18,36,' + (0.5 * (1 - q)).toFixed(3) + ')');
      }
      eyes(c, x, gy - 318, 13, open);
    } else if (i === 1) {
      const top = gy - 100 * p;
      c.beginPath(); c.moveTo(x - 200, gy);
      for (let j = 0; j <= 24; j++) c.lineTo(x - 200 + j * 400 / 24, top + 7 * sin(t * 2.4 + j * 0.9));
      c.lineTo(x + 200, gy); c.closePath();
      c.fillStyle = fade(c, 0, top, 0, gy, '#3157a8dd', '#1a1f4dee'); c.fill();
      for (let j = 0; j < 4; j++) line(c, [[x - 150 + j * 90, top + 20 + j * 9], [x - 110 + j * 90, top + 20 + j * 9]], '#9fc6ff66', 2);
      eyes(c, x, top + 44, 12, open);
    } else if (i === 2) {
      pose(c, x + 50, gy, 1, -0.22 * p);
      box(c, -100, -300, 100, 300, '#131a2a');
      for (let r = 0; r < 7; r++) for (let k = 0; k < 3; k++) box(c, -88 + k * 30, -284 + r * 40, 12, 16, '#ffd68c55');
      c.restore();
      for (let j = 0; j < 8; j++) {
        const q = frac(t * 0.55 + j / 8), cx = x - 70 + noise(j) * 110, cy = gy - 290 + q * q * 290;
        pose(c, cx, cy, 1, t * 2 + j); c.globalAlpha *= p * (1 - q * 0.6);
        box(c, -9, -7, 18, 14, '#2a3346'); c.restore();
      }
      glow(c, x - 10, gy - 30, 150 * p, '#8d7b66', 0.45);
      eyes(c, x - 20, gy - 70, 12, open);
    } else if (i === 3) {
      const wv = 18 * p, top = [], bottom = [];
      for (let j = 0; j <= 10; j++) {
        const xx = x - 180 + j * 36, yy = gy + (j % 2 ? -7 : 5);
        top.push([xx, yy - wv * sin(PI * j / 10)]); bottom.push([xx, yy + wv * sin(PI * j / 10)]);
      }
      poly(c, top.concat(bottom.reverse()), '#14061f');
      glow(c, x, gy, 150 * p, hex, 0.5);
      eyes(c, x, gy - 26, 10, open);
    } else {
      let mid = 0;
      for (let j = 0; j < 16; j++) {
        const yy = gy - j * 22 * (0.3 + 0.7 * p), r = (10 + j * 6.5) * (0.4 + 0.6 * p), ox = sin(t * 2.2 + j * 0.45) * j * 2.4;
        if (j === 8) mid = ox;
        c.beginPath(); c.ellipse(x + ox, yy, r, r * 0.28, 0, 0, tau);
        c.strokeStyle = 'rgba(154,140,194,' + (0.2 + 0.35 * p).toFixed(3) + ')'; c.lineWidth = 3; c.stroke();
      }
      for (let j = 0; j < 10; j++) {
        const a = t * 3 + j * 0.63, rr = 40 + j * 9;
        disc(c, x + cos(a) * rr, gy - 60 - j * 24 + sin(a) * rr * 0.28, 4, '#c8bce4');
      }
      eyes(c, x + mid, gy - 190, 12, open);
    }
  }
  // The dispatch board: a round plotting map of the city with a radar sweep.
  function board(c, x, y, R, t, on) {
    if (on <= 0) return;
    c.save(); c.globalAlpha *= on;
    disc(c, x, y, R, 'rgba(8,22,44,0.8)');
    c.save(); c.beginPath(); c.arc(x, y, R, 0, tau); c.clip();
    for (let j = -7; j <= 7; j++) {
      line(c, [[x + j * R / 7, y - R], [x + j * R / 7 + 18 * sin(j), y + R]], '#95e3ef22', 2);
      line(c, [[x - R, y + j * R / 7], [x + R, y + j * R / 7 + 14 * cos(j)]], '#95e3ef22', 2);
    }
    line(c, [[x - R, y + R * 0.8], [x - R * 0.2, y + R * 0.1], [x + R * 0.3, y + R * 0.35], [x + R, y - R * 0.5]], '#3c9dff55', 9);
    const a = t * 1.1;
    poly(c, [[x, y], polar(x, y, a - 0.5, R), polar(x, y, a - 0.25, R), polar(x, y, a, R)], 'rgba(149,227,239,0.13)');
    line(c, [[x, y], polar(x, y, a, R)], '#95e3efb0', 3);
    c.restore();
    ring(c, x, y, R, ice, 3); ring(c, x, y, R * 0.66, '#95e3ef44', 2); ring(c, x, y, R * 0.33, '#95e3ef44', 2);
    for (let j = 0; j < 36; j++) line(c, [polar(x, y, j * tau / 36, R), polar(x, y, j * tau / 36, R - (j % 3 ? 8 : 18))], ice, 2);
    c.restore();
  }

  async function charge({ rotor }) {
    const { X, Y, k, place, vector, shoot } = theatre(), rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('gogofive', 'after'), -120, -106, 240, 545);
    const R = min(330, X - 50), RC = -40, gy = Y - 24, span = min(X - 90, 640);
    const pinAt = i => [site[i][0] * R * 0.86, RC + site[i][1] * R * 0.86];
    const sx = i => site[i][0] * span;
    const braceAt = X > 760 ? [-(X - 170), -60] : [0, Math.min(RC + R + 230, Y - 260)];
    await shoot(49000, (b, c, t) => {
      const enter = rise(t, 0, 2.6), storm = rise(t, 7, 12.5);
      const z = lerp(rect.width / 240 / k, 0.92, enter);
      const [x, y] = mix(start, [0, RC + 8 * sin(t * 1.3)], enter);
      const dome = [x, y - 4 * z];
      // The beacon wakes: its red beam turns faster and faster and sweeps the whole page.
      const beam = rise(t, 41.5, 43) * (1 - rise(t, 46.4, 47.6)), spin = (t - 41.5) * (1.2 + max(0, t - 41.5) * 0.5);
      const calm = i => {
        const th = atan2(gy - 160 - dome[1], sx(i) - dome[0]);
        return beam * rise(max(cos(spin - th), cos(spin + PI - th)), 0.9, 0.995);
      };
      const quake = t - strike(3), shake = gate(quake, 0, 0.3, 1.4, 3) * sin(t * 40) * 5;

      b.globalAlpha = enter;
      nightSky(b, X, Y, t, storm);
      stormClouds(b, X, Y, t, storm);
      eyes(b, 0, -Y + 230, 46, gate(t, 10.5, 12, 40, 43) * (1 - 0.8 * beam));
      for (let i = 0; i < 5; i++) {
        const u = t - strike(i);
        if (u > -0.2 && u < 0.9) bolt(b, sx(i) * 0.6, -Y + 200, sx(i), gy - 160, i * 17 + 3, gate(u, -0.2, 0, 0.4, 0.9));
      }
      skyline(b, X, Y, gy, t, shake);
      for (let i = 0; i < 5; i++) streetDisaster(b, i, sx(i) + shake, gy, t - strike(i), t, calm(i));
      if (beam > 0) {
        b.save(); b.globalAlpha *= 0.42 * beam;
        const L = 2.4 * max(X, Y);
        for (const d of [0, PI]) {
          const a = spin + d, tip = polar(...dome, a, L);
          poly(b, [dome, polar(...dome, a - 0.13, L), polar(...dome, a + 0.13, L)], fade(b, ...dome, ...tip, '#ff2b1cff', '#ff2b1c55', '#ff2b1c00'));
        }
        b.restore();
      }
      board(b, 0, RC, R, t, rise(t, 2, 6) * (1 - rise(t, 46.5, 48)));
      for (let i = 0; i < 5; i++) {
        const [px, py] = pinAt(i), u = t - strike(i) - 0.8;
        b.save(); b.globalAlpha *= 1 - rise(t, 46.5, 48);
        drop(b, px, py, 22, u, 0);
        if (u > 0.4 && u < 1.6) line(b, [[sx(i), gy - 160], [px, py - 30]], '#ff1f3d' + (u < 1 ? '88' : '33'), 2);
        b.restore();
      }

      // Front: the brace call, the five wrist lights, the suit-up and the beacon on the key.
      const call = gate(t, 34, 35, 44, 46);
      if (call) {
        const slide = rise(t, 34, 35.6);
        brace(c, lerp(-X - 260, braceAt[0], slide), braceAt[1], 92 * slide, -0.12 + 0.06 * sin(t * 30) * rise(t, 35, 36) * (1 - rise(t, 38, 39)), t, rise(t, 35, 36) * (1 - rise(t, 39.5, 41)));
      }
      for (let i = 0; i < 5; i++) {
        const wx = sx(i) + shake, wy = gy - 46, ans = rise(t, 35.6 + i * 0.45, 36.2 + i * 0.45) * (1 - rise(t, 46.5, 47.6));
        sibling(c, wx, wy, members[i], ans, t + i);
        const go = 38.2 + i * 0.55, col = gate(t, go, go + 0.3, go + 0.9, go + 1.8);
        if (col) {
          c.save(); c.globalAlpha *= col;
          box(c, wx - 30, -Y, 60, gy + Y, fade(c, 0, gy, 0, -Y, members[i] + 'cc', members[i] + '44', members[i] + '00'));
          c.restore();
        }
        const fly = phase(t, go + 0.6, go + 1.4), mark = [x + z * (i - 2) * 22, y + z * 74];
        if (fly > 0 && fly < 1) {
          const p = mix([wx, wy], mark, fly);
          p[1] -= sin(PI * fly) * 160;
          glow(c, ...p, 40, members[i], 0.9); disc(c, ...p, 6, white);
        }
        if (fly >= 1) {
          const lit = 1 - rise(t, 46.5, 47.6);
          glow(c, ...mark, 30 * z, members[i], lit); disc(c, ...mark, 7 * z, tint(members[i], white, 0.25));
        }
      }
      if (beam) { glow(c, ...dome, 110 * z, siren, beam * (0.7 + 0.3 * sin(t * 18))); }
      place(key, x, y, z, 0, 1 - rise(t, 46.6, 47.8));
      countdown(c, X, Y, t, rise(t, 12, 12.6) * (1 - rise(t, 46.6, 47.6)), false);
      if (t > 12 && t < 12.6) ring(c, -X + 174, -Y + 76, 160 * phase(t, 12, 12.6), eye, 6);
      if (t > 46.6) box(c, -X, -Y, 2 * X, 2 * Y, 'rgba(6,11,25,' + rise(t, 46.6, 48.9).toFixed(3) + ')');
    }).finished;
    if (rotor.isConnected && !reduced()) {
      const veil = pageLayer();
      svgEl('rect', { width: '100%', height: '100%', fill: night }, veil);
      veil.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 900 }).finished.then(() => veil.remove(), () => veil.remove());
    }
  }

  // ---- Act 2: The Response. The knee caps fly the map itself, from pin to pin. ----
  const S = 900, W = site.map(([u, v]) => [u * S, v * S]);
  const crackDir = [0.916, 0.401];
  // Air takes the left cap past the fire and the collapse; the right cap runs the flooded streets. They meet at the
  // quake, where the right cap is swung over the gap, then go on to the whirlwind and home to the bay side by side.
  const airKeys = [[0, [-83, 0]], [3, [-90, -12]], [9, [-470, -170], 70], [13, [-468, -172]], [18, [150, -360], -90], [22, [152, -362]],
    [26, [470, 60], 70], [30.5, [472, 58]], [36, [478, 52]], [40, [470, -90], 30], [43, [472, -92]], [49, [-83, 0], -90], [51, [-83, 1]]];
  const waterKeys = [[0, [83, 0]], [3, [90, 12]], [10, [-220, 330], -80], [15, [-222, 332]], [24, [282, 407], 100], [27, [284, 405]],
    [30, [402, 133], 130], [36, [404, 131]], [40, [470, 70], -30], [43, [471, 72]], [49, [83, 0], 90], [51, [83, 1]]];
  function track(keys, t) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let j = 1; j < keys.length; j++) {
      const [t1, p1, bend = 0] = keys[j], [t0, p0] = keys[j - 1];
      if (t <= t1) {
        const u = rise(t, t0, t1), dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = hypot(dx, dy) || 1, off = sin(PI * u) * bend;
        return [lerp(p0[0], p1[0], u) - dy / L * off, lerp(p0[1], p1[1], u) + dx / L * off];
      }
    }
    return keys[keys.length - 1][1];
  }
  const heading = (keys, t) => {
    const a = track(keys, t - 0.25), b = track(keys, t);
    return hypot(b[0] - a[0], b[1] - a[1]) > 0.5 ? atan2(b[1] - a[1], b[0] - a[0]) : null;
  };
  // Pin states on the map (fire is put out, relit by the cursed rain, then put out again).
  const pinState = [
    t => rise(t, 12.4, 13) * (1 - rise(t, 31, 31.6)) + rise(t, 34.4, 35),
    t => rise(t, 14.2, 14.8), t => rise(t, 21.4, 22), t => rise(t, 29.6, 30.2), t => rise(t, 39.8, 40.4)];
  const fireLevel = t => 1 - rise(t, 9.5, 12.5) + rise(t, 31, 32.5) * (1 - rise(t, 33, 35));
  const crackAt = (t, j) => {
    const u = (j - 7) / 7, n = j % 2 ? 1 : -1;
    return [W[3][0] + crackDir[0] * 380 * u - crackDir[1] * n * 16, W[3][1] + crackDir[1] * 380 * u + crackDir[0] * n * 16];
  };
  const gapWidth = t => (14 + 66 * rise(t, 22.5, 25.5)) * (1 - 0.85 * rise(t, 42, 44.5));
  // Where each sibling works: fire, flood, collapse (from the air), the gap's far side, the whirlwind.
  const home = [[W[0][0] - 150, W[0][1] + 110], [W[1][0] - 170, W[1][1] - 60], [W[2][0], W[2][1] - 20], [472, 93], W[4]];
  const shifts = [[8.5, 13.6], [9.5, 15.6], [17.5, 22.6], [25.5, 31], [36, 40.6]];

  function cityPlan(c, cx, cy, hw, hh, t, light) {
    const ground = tint('#070d1c', '#2c3450', light), block = tint('#101a30', '#47506c', light), park = tint('#0d2420', '#355a48', light);
    box(c, cx - hw, cy - hh, 2 * hw, 2 * hh, ground);
    const g = 150, j0 = floor((cx - hw) / g) - 1, j1 = floor((cx + hw) / g) + 1, r0 = floor((cy - hh) / g) - 1, r1 = floor((cy + hh) / g) + 1;
    for (let j = j0; j <= j1; j++) for (let r = r0; r <= r1; r++) {
      const n = noise(j * 31 + r * 7 + 400);
      box(c, j * g + 14, r * g + 14, g - 28, g - 28, n > 0.86 ? park : block);
      if (n < 0.5) box(c, j * g + 30, r * g + 30, (g - 60) * (0.4 + n), (g - 60) * 0.5, tint('#18233d', '#5d6784', light));
    }
    line(c, [[-1500, 760], [-400, 90], [300, 260], [1500, -600]], tint('#13305c', '#3f6aa0', light), 60);
  }
  function mapFire(c, x, y, f, t) {
    if (f <= 0) return;
    for (let j = 0; j < 7; j++) {
      const q = frac(t * 0.25 + j / 7);
      disc(c, x + 60 + q * 220, y - 40 - q * 120 + sin(j) * 40, (40 + q * 90) * f, 'rgba(26,18,36,' + (0.45 * (1 - q)).toFixed(3) + ')');
    }
    for (let j = 0; j < 14; j++) {
      const p = polar(x, y, j * tau / 14 + sin(t + j), noise(j) * 95);
      glow(c, ...p, (44 + 30 * sin(t * 8 + j)) * f, j % 2 ? '#ff6a2a' : '#ffc04a', 0.9);
    }
    eyes(c, x, y - 10, 16, f);
  }
  function mapFlood(c, x, y, wet, t) {
    if (wet <= 0) return;
    const pts = [];
    for (let j = 0; j < 28; j++) pts.push(polar(x, y, j * tau / 28, (200 + 70 * noise(j + 60) + 10 * sin(t * 2 + j)) * wet));
    poly(c, pts, '#1f3f86d0', '#6aa3ff55', 4);
    for (let j = 0; j < 3; j++) ring(c, x + 40 * sin(j * 2), y + 30 * cos(j * 3), 40 + frac(t * 0.5 + j / 3) * 120 * wet, '#9fc6ff' + '40', 2);
    eyes(c, x + 20, y + 10, 16, rise(wet, 0.4, 0.8));
  }
  function mapRubble(c, x, y, lift, t, dust) {
    for (let j = 0; j < 12; j++) {
      const loose = polar(x, y, j * 2.4, 30 + noise(j + 9) * 110), neat = [x - 110 + (j % 6) * 44, y + 70 + floor(j / 6) * 30];
      const p = mix(loose, neat, lift), s = 1 + 0.5 * sin(PI * lift);
      pose(c, ...p, s, (1 - lift) * (j * 1.3 + 0.2));
      box(c, -18, -9, 36, 18, j % 3 ? '#39435a' : '#5a5f6e'); c.restore();
    }
    glow(c, x, y, 220 * dust, '#8d7b66', 0.45);
  }
  function mapCrack(c, t, open) {
    const top = [], bottom = [], w = gapWidth(t);
    for (let j = 0; j <= 14; j++) {
      const [px, py] = crackAt(t, j), s = sin(PI * j / 14) * w;
      top.push([px + crackDir[1] * s, py - crackDir[0] * s]); bottom.push([px - crackDir[1] * s, py + crackDir[0] * s]);
    }
    poly(c, top.concat(bottom.reverse()), '#12051d', '#3a1458', 4);
    glow(c, ...W[3], w * 3, hex, 0.5);
    eyes(c, ...W[3], 15, open);
  }
  function mapWind(c, x, y, wnd, t) {
    if (wnd <= 0) return;
    for (let arm = 0; arm < 4; arm++) {
      const pts = [];
      for (let r = 20; r < 250; r += 14) pts.push(polar(x, y, arm * tau / 4 + r * 0.013 - t * 2.6, r * wnd));
      line(c, pts, 'rgba(169,156,208,' + (0.55 * wnd).toFixed(3) + ')', 6);
    }
    for (let j = 0; j < 9; j++) disc(c, ...polar(x, y, t * 3 + j * 0.7, (60 + j * 18) * wnd), 5, '#c8bce4');
    eyes(c, x, y, 15, wnd);
  }
  // A demon beast seen from above, climbing out of the rubble to hunt the caps.
  function beast(c, x, y, s, a, t, alpha) {
    if (alpha <= 0 || s <= 0) return;
    pose(c, x, y, s, a); c.globalAlpha *= alpha;
    glow(c, 0, 0, 2.1, '#4a0f6b', 0.8);
    for (const d of sides) for (let j = 0; j < 2; j++) {
      const sw = sin(t * 9 + j * PI + (d > 0 ? PI / 2 : 0)) * 0.25;
      line(c, [[-0.25 + j * 0.55, d * 0.25], [-0.15 + j * 0.55 + sw, d * 0.72], [0.02 + j * 0.55 + sw, d * 0.95]], '#1c0828', 0.17);
    }
    line(c, [[-0.7, 0], [-1.15, 0.25 * sin(t * 4)], [-1.45, 0.1 * sin(t * 4 + 1)]], '#1c0828', 0.14);
    c.beginPath(); c.ellipse(0, 0, 0.78, 0.42, 0, 0, tau); c.fillStyle = '#24092f'; c.fill(); c.strokeStyle = hex; c.lineWidth = 0.04; c.stroke();
    for (let j = 0; j < 5; j++) poly(c, [[-0.55 + j * 0.24, -0.05], [-0.45 + j * 0.24, 0], [-0.55 + j * 0.24, 0.05], [-0.7 + j * 0.24, 0]], '#7a2bff');
    disc(c, 0.86, 0, 0.3, '#2b0b38');
    for (const d of sides) line(c, [[0.95, d * 0.16], [1.28, d * 0.46], [1.12, d * 0.64]], '#3a1050', 0.09);
    for (const d of sides) { glow(c, 1.02, d * 0.11, 0.3, eye, 0.9); disc(c, 1.02, d * 0.11, 0.06, eye); }
    c.restore();
  }
  function capPair({ vector }) {
    return sides.map(s => {
      const g = vector(root.SentaiRobot.render([20], { cradle: false }), -24, -19, 48, 38);
      const svg = g.firstElementChild;
      svg.setAttribute('viewBox', (s < 0 ? 144 : 208) + ' 396 48 38');
      svg.setAttribute('overflow', 'hidden');
      return g;
    });
  }

  // Demon strikes along the route in Act 2 (seconds on its 51 s score); each lands beside the caps.
  const hits = [5.4, 8.4, 15.6, 18.2, 23, 26.2, 32, 36.8, 43.6];
  const hitAt = h => {
    const m = mix(track(airKeys, h), track(waterKeys, h), 0.5);
    return polar(...m, noise(h * 7) * tau, 190 + noise(h * 3) * 130);
  };

  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y, place, shoot } = sc, caps = capPair(sc);
    for (const p of pieces) p.style.visibility = 'hidden';
    const capZ = 2.6;
    // The act is written on a 51 s score and played faster, so everything keeps its order.
    const job = shoot(duration, (b, c, ts) => {
      const t = ts * 51000 / duration;
      const air = track(airKeys, t), water = track(waterKeys, t), mid = mix(air, water, 0.5);
      const wide = max(gate(t, 30.3, 31.8, 34.6, 36.2), gate(t, 42.4, 44, 47, 49.5));
      const zoom = lerp(lerp(1.08 - 0.24 * gate(t, 3, 5, 22, 25) + 0.12 * gate(t, 25, 26.5, 29.8, 30.8), 0.55, wide), 1.5, rise(t, 49, 51));
      let [cx, cy] = mix(mid, [0, 0], wide);
      // The demons keep striking along the route: every hit shakes the map.
      let jolt = 0;
      for (const h of hits) jolt += gate(t, h, h + 0.05, h + 0.2, h + 0.8) * sin(t * 55 + h);
      cx += jolt * 16 / zoom; cy += jolt * 11 / zoom;
      const hw = X / zoom + 60, hh = Y / zoom + 60;
      const states = pinState.map(f => f(t)), cleared = states.reduce((a, v) => a + v, 0) / 5;
      const rain = gate(t, 30, 31, 34.8, 36.2), light = cleared * (1 - 0.6 * rain);
      const toStage = p => [(p[0] - cx) * zoom, (p[1] - cy) * zoom];

      // The beast climbs out of the collapse and keeps a few seconds behind the caps until the five drive it back.
      const lag = mix(track(airKeys, t - 2.6), track(waterKeys, t - 2.6), 0.5);
      let bp = mix(W[2], [lag[0] - 170 * cos(t * 0.7), lag[1] - 150], rise(t, 21, 24));
      bp = mix(bp, W[3], rise(t, 39.5, 42.5));
      const bSize = 150 * rise(t, 19.8, 21.5) * (1 - rise(t, 41.8, 43.6)), bHead = atan2(mid[1] - bp[1], mid[0] - bp[0]);

      b.save(); b.scale(zoom, zoom); b.translate(-cx, -cy);
      cityPlan(b, cx, cy, hw, hh, t, light);
      mapFlood(b, ...W[1], 1 - rise(t, 10.5, 14.5), t);
      mapRubble(b, ...W[2], rise(t, 18.6, 21.8), t, 1 - rise(t, 18.5, 22));
      mapCrack(b, t, (1 - rise(t, 29.2, 30)) + rise(t, 41.5, 42.2) * (1 - rise(t, 43.2, 44)));
      mapFire(b, ...W[0], fireLevel(t), t);
      mapWind(b, ...W[4], 1 - rise(t, 37.5, 40.5), t);
      for (const h of hits) if (t > h && t < h + 10) {
        const [hx, hy] = hitAt(h), scar = (1 - rise(t, h + 7, h + 10)) * (1 - rise(t, 46, 47.5));
        b.save(); b.globalAlpha *= 0.8 * scar; b.beginPath(); b.ellipse(hx, hy, 90, 62, 0.4, 0, tau); b.fillStyle = '#1a0a1e'; b.fill(); b.restore();
        glow(b, hx, hy, 120, '#ff2b1c', 0.5 * scar * (0.7 + 0.3 * sin(t * 9 + h)));
        mapFire(b, hx, hy, 0.55 * gate(t, h + 0.1, h + 0.6, h + 4.5, h + 7) * scar, t + h);
      }
      // The bay, where the caps set out from and come home to.
      ring(b, 0, 0, 120, ice, 6); ring(b, 0, 0, 160 + 30 * sin(t * 2), '#95e3ef55', 3);
      // Shadow under the flying cap and the wake behind the one on the water.
      b.save(); b.globalAlpha *= 0.4; b.beginPath(); b.ellipse(air[0] + 40, air[1] + 60, 60, 40, 0, 0, tau); b.fillStyle = ink; b.fill(); b.restore();
      const hw2 = heading(waterKeys, t);
      if (hw2 !== null && t < 49) for (const d of sides) {
        const back = polar(...water, hw2 + PI + d * 0.42, 150);
        line(b, [polar(...water, hw2 + PI, 30), back], '#cfe8ff88', 4);
      }
      beast(b, ...bp, bSize, bHead, t, 1);
      for (let i = 0; i < 5; i++) pin(b, W[i][0], W[i][1] - 30, 46, states[i]);
      b.restore();
      if (light > 0) box(b, -X, -Y, 2 * X, 2 * Y, fade(b, 0, -Y, 0, 0, 'rgba(255,154,106,' + (0.32 * light).toFixed(3) + ')', 'rgba(255,154,106,0)'));
      if (rain) box(b, -X, -Y, 2 * X, 2 * Y, 'rgba(10,4,20,' + (0.35 * rain).toFixed(3) + ')');

      // The knee caps (SVG, between the layers).
      for (const [j, p, keys] of [[0, air, airKeys], [1, water, waterKeys]]) {
        const swing = j ? gate(t, 27, 28.5, 28.5, 30) : 0, hd = heading(keys, t);
        const tilt = hd === null ? 0.12 * sin(t * 2 + j) : 0.18 * sin(hd);
        const [px, py] = toStage(p);
        place(caps[j], px, py, capZ * zoom * (1 + 0.38 * swing + (j ? 0 : 0.12)), tilt);
      }

      // Front: the siblings at work, the rope over the gap, the rain, the five around the beast, the clock.
      c.save(); c.scale(zoom, zoom); c.translate(-cx, -cy);
      const around = rise(t, 37.8, 39.2) * (1 - rise(t, 43, 44.5));
      for (let i = 0; i < 5; i++) {
        const [s0, s1] = shifts[i];
        let on = gate(t, s0, s0 + 0.7, s1 - 0.7, s1);
        if (i === 0) on = max(on, gate(t, 32.4, 33, 35.2, 35.8));
        on = max(on, around, rise(t, 44, 45.5));
        let p = mix(home[i], polar(...bp, i * tau / 5 + t * 0.8, 240), around);
        p = mix(p, polar(0, 0, i * tau / 5 - PI / 2, 230), rise(t, 44, 46.5));
        sibling(c, ...p, members[i], on, t + i, i === 2 ? 36 : 26);
        if (i === 2 && on && t < 23) for (let j = 0; j < 5; j++) line(c, [p, polar(...W[2], j * 2.4, 30 + noise(j + 9) * 110)], '#38e08c66', 3);
      }
      const hose = max(gate(t, 9, 9.8, 12.4, 13.2), gate(t, 33, 33.5, 34.6, 35.3));
      if (hose) for (let j = 0; j < 4; j++) {
        const a = home[0], e = polar(...W[0], j * 1.6, 40), ctl = [lerp(a[0], e[0], 0.5) + 30, min(a[1], e[1]) - 120];
        c.save(); c.globalAlpha *= hose;
        c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...ctl, ...e); c.strokeStyle = '#bfe8ffaa'; c.lineWidth = 6; c.stroke();
        for (let q = 0; q < 4; q++) {
          const u = frac(t * 1.8 + q / 4 + j * 0.13);
          disc(c, (1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * ctl[0] + u * u * e[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * ctl[1] + u * u * e[1], 6, white);
        }
        c.restore();
      }
      const dam = gate(t, 10, 10.8, 14.6, 15.4);
      if (dam) for (let j = 0; j < 3; j++) {
        c.save(); c.globalAlpha *= dam; c.beginPath();
        c.arc(...W[1], 230 * (1 - rise(t, 10.5, 14.5)) + 40, j * tau / 3 + t * 0.6, j * tau / 3 + t * 0.6 + 1.4);
        c.strokeStyle = blue; c.lineWidth = 14; c.stroke(); c.restore();
      }
      const rope = gate(t, 25.8, 26.6, 30.2, 31);
      if (rope) { c.save(); c.globalAlpha *= rope; line(c, [home[3], water], yellow, 6); line(c, [home[3], water], white, 2); c.restore(); }
      const calmRing = gate(t, 36.6, 37.2, 40.2, 40.8);
      if (calmRing) for (let j = 0; j < 3; j++) ring(c, ...W[4], 40 + frac(t * 0.8 + j / 3) * 260, pink, 6 * calmRing * (1 - frac(t * 0.8 + j / 3)) + 0.01);
      if (calmRing) { c.save(); c.globalAlpha *= calmRing; box(c, W[4][0] - 9, W[4][1] - 30, 18, 60, white); box(c, W[4][0] - 30, W[4][1] - 9, 60, 18, white); c.restore(); }
      if (around) ring(c, ...bp, lerp(300, 70, rise(t, 39.6, 42.6)), ice, 8 * around);
      if (t > 1 && t < 24) for (let j = 0; j < 4; j++) {
        const q = frac(t * 0.22 + j / 4);
        glow(c, air[0] - 260 + q * 520, air[1] - 200 + j * 120, 90, '#dff3ff', 0.22 * sin(PI * q));
      }
      c.restore();
      if (rain) {
        c.save(); c.globalAlpha *= rain;
        for (let i = 0; i < 150; i++) {
          const x = (noise(i) * 2 - 1) * X, y = -Y + frac(noise(i + 300) + t * (1.1 + noise(i + 77))) * 2 * Y;
          line(c, [[x, y], [x - 12, y + 46]], '#8a76b0aa', 2.5);
        }
        c.restore();
      }
      if (t > 41.4 && t < 42.8) bolt(c, 0, -Y, ...toStage(W[3]), 91, gate(t, 41.4, 41.6, 42, 42.8) * 0.5);
      for (const h of hits) if (t > h - 0.2 && t < h + 1) {
        const [hx, hy] = toStage(hitAt(h)), f = gate(t, h - 0.15, h, h + 0.15, h + 0.7), r = rise(t, h, h + 0.9);
        bolt(c, hx * 0.4 + (noise(h) - 0.5) * X, -Y, hx, hy, h * 13, f);
        ring(c, hx, hy, (40 + 260 * r) * zoom, siren, 10 * (1 - r) + 0.01);
        glow(c, hx, hy, 260 * zoom, '#c47bff', 0.6 * f);
        box(c, -X, -Y, 2 * X, 2 * Y, 'rgba(255,43,28,' + (0.16 * f).toFixed(3) + ')');
      }
      countdown(c, X, Y, 50 + t, 1 - rise(t, 49.4, 50.6), false);
      if (t < 1.3) box(c, -X, -Y, 2 * X, 2 * Y, 'rgba(6,11,25,' + (1 - rise(t, 0, 1.3)).toFixed(3) + ')');
      if (t > 48.5) box(c, -X, -Y, 2 * X, 2 * Y, 'rgba(8,17,31,' + rise(t, 48.5, 51).toFixed(3) + ')');
    }, () => { for (const p of pieces) p.style.visibility = ''; });
    return job.stop;
  }

  // ---- Act 3: All Clear. The bay becomes the command centre; the demons cut the power; the five hold the bay,
  // crank the power back by hand and strap the caps on; the beacon burns the sigil off the last red pin. ----
  function room(c, X, Y, t, floorY, wall) {
    box(c, -X, -Y, 2 * X, 2 * Y, fade(c, 0, -Y, 0, Y, '#0b1730', '#0a1426', '#050a14'));
    const mw = min(2 * X - 60, 1000), mh = 560, mx = -mw / 2, my = -380;
    box(c, mx, my, mw, mh, '#0c1b33');
    c.strokeStyle = ice; c.lineWidth = 3; c.strokeRect(mx, my, mw, mh);
    for (let j = 1; j < 12; j++) line(c, [[mx + j * mw / 12, my], [mx + j * mw / 12, my + mh]], '#95e3ef1c', 2);
    for (let j = 1; j < 7; j++) line(c, [[mx, my + j * mh / 7], [mx + mw, my + j * mh / 7]], '#95e3ef1c', 2);
    line(c, [[mx, my + mh * 0.85], [mx + mw * 0.3, my + mh * 0.5], [mx + mw * 0.6, my + mh * 0.62], [mx + mw, my + mh * 0.2]], '#3c9dff44', 14);
    // The sections of the wall light from the bottom up as the power comes back.
    if (wall < 1) box(c, mx, my, mw, mh * (1 - wall), 'rgba(3,6,12,0.7)');
    for (let i = 0; i < 5; i++) pin(c, mx + mw * (0.5 + site[i][0] * 0.44), my + mh * (0.5 + site[i][1] * 0.8), 24, 1);
    const a = t * 0.9;
    c.save(); c.beginPath(); c.rect(mx, my, mw, mh); c.clip();
    poly(c, [[0, my + mh / 2], polar(0, my + mh / 2, a - 0.4, mw), polar(0, my + mh / 2, a, mw)], 'rgba(149,227,239,0.07)');
    c.restore();
    box(c, -X, floorY, 2 * X, Y, fade(c, 0, floorY, 0, floorY + 200, '#13213a', '#070d18'));
    pose(c, 0, floorY + 6, 1); c.scale(1, 0.18);
    ring(c, 0, 0, 260, '#95e3ef66', 10); ring(c, 0, 0, 170, '#95e3ef33', 6);
    line(c, [[0, 0], polar(0, 0, t * 1.4, 260)], ice, 8);
    c.restore();
    if (X > 620) for (const d of sides) {
      const ox = d * (X - 120), oy = floorY - 90;
      box(c, ox - 70, oy - 60, 140, 150, '#0e1a2e'); ring(c, ox, oy, 44, '#95e3ef88', 3);
      line(c, [[ox, oy], polar(ox, oy, t * 2 + d, 44)], ice, 3);
    }
  }
  function strap(c, x, y, s, prog, side, t) {
    if (prog <= 0) return;
    pose(c, x, y, s);
    for (const dy of [-8, 8]) {
      const a = -26 * side, e = lerp(-26, 26, prog) * side;
      c.beginPath(); c.moveTo(a, dy); c.quadraticCurveTo((a + e) / 2, dy - 4, e, dy);
      c.strokeStyle = '#262d3c'; c.lineWidth = 6.5; c.stroke();
      c.strokeStyle = '#95e3ef99'; c.lineWidth = 1.2; c.setLineDash([3, 3]); c.stroke(); c.setLineDash([]);
      if (prog >= 1) { box(c, e - 4 * side - 4, dy - 5, 8, 10, rust); }
    }
    c.restore();
  }

  async function land({ robot }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc, caps = capPair(sc);
    const frame = vector(root.SentaiRobot.render(19), -200, -223, 400, 560);
    const key = vector(root.SentaiKeys.renderKey('gogofive', 'after'), -120, -106, 240, 545);
    const keyAt = [-min(X - 130, 330), -300], sigilAt = [0, -300];
    await shoot(48000, (b, c, t) => {
      const fadeOut = rise(t, 41.5, 48), show = 1 - fadeOut;
      b.globalAlpha = c.globalAlpha = show;
      const z = lerp(1, m.a / k, fadeOut), x = lerp(0, (m.e + 200 * m.a) / k - X, fadeOut), y = lerp(40, (m.f + 223 * m.d) / k - Y, fadeOut);
      const floorY = 40 + 337;
      const cut = rise(t, 11.2, 11.6), steps = floor(phase(t, 15, 20) * 10) / 10;
      const flicker = t > 15 && t < 20.5 ? (noise(floor(t * 12)) > 0.8 ? 0.15 : 0) : 0;
      const dark = cut * (1 - steps) + (t > 11.2 && t < 20.5 ? flicker : 0);
      room(b, X, Y, t, floorY, t < 11.2 ? 1 : steps);
      place(frame, x, y, z, 0, show);
      const knee = s => [x + s * 32 * z, y + 192 * z];

      // The caps arrive from either side, wait out the power cut, then go on the knees.
      const fit = rise(t, 21, 24);
      for (const s of sides) {
        const j = s < 0 ? 0 : 1, kp = knee(s);
        const hover = [kp[0] + s * 170, kp[1] - 40 + 10 * sin(t * 2 + j)];
        let p = mix([s * (X + 200), kp[1] - 160], hover, rise(t, 0.5, 6));
        p = mix(p, kp, fit);
        place(caps[j], ...p, lerp(1.45, 1, fit) * z, (1 - fit) * 0.15 * s * sin(t * 1.6), show);
      }

      // The bay's own pin, the last red pin, and the sigil the demons try to raise over it.
      const bayPin = rise(t, 36, 36.6);
      pin(b, sigilAt[0], sigilAt[1] + 40, 40 + 8 * (1 - bayPin) * (0.5 + 0.5 * sin(t * 6)), bayPin);
      const sg = rise(t, 29, 30.6), burn = rise(t, 32.6, 34.4);
      sigil(b, ...sigilAt, 92 * sg * (1 + 0.15 * burn), hex, t * 0.4, 1 - burn);
      if (t > 32.6 && t < 37) for (let j = 0; j < 40; j++) {
        const q = frac(noise(j) + (t - 32.6) * 0.35), p = polar(...sigilAt, j * 2.39, 40 + q * 220);
        disc(b, p[0], p[1] - q * 120, 4 * (1 - q), j % 2 ? '#ffb14a' : hex);
      }

      // Front: the strike and the dark, the five, the crank, the straps, the beacon, the all clear.
      if (t > 10.4 && t < 12.2) {
        sigil(c, x, y - 60 * z, 300 * rise(t, 10.4, 11), hex, 0, gate(t, 10.4, 10.8, 11.2, 12.2));
        for (let j = 0; j < 4; j++) bolt(c, (j % 2 ? 1 : -1) * X, -Y + j * 200, x, y - 60 * z, j * 13, gate(t, 10.6, 10.8, 11.2, 11.8));
      }
      if (dark > 0) box(c, -X, -Y, 2 * X, 2 * Y, 'rgba(2,4,10,' + (0.86 * dark).toFixed(3) + ')');
      if (dark > 0.3) {
        for (const d of sides) for (const e of sides) {
          const on = 0.5 + 0.5 * sin(t * 5 + d + e);
          glow(c, d * (X - 40), e * (Y - 40), 150, siren, dark * on);
        }
        eyes(c, -X + 90, 30, 22, dark * gate(t, 11.8, 12.6, 16, 18));
        eyes(c, X - 90, -120, 22, dark * gate(t, 12.2, 13, 16.4, 18.4));
        eyes(c, 0, -Y + 150, 26, dark * gate(t, 12.6, 13.4, 15.6, 17.6));
      }
      const R5 = min(X - 80, 430), crank = [0, min(Y - 70, floorY + 70)];
      const holdOn = rise(t, 12.6, 14.4) * (1 - rise(t, 38, 40));
      const turn = rise(t, 15, 20) * tau * 3;
      if (t > 14.4 && t < 20.8) {
        const w = gate(t, 14.4, 15, 20, 20.8);
        c.save(); c.globalAlpha *= w;
        ring(c, ...crank, 48, ice, 7); disc(c, ...crank, 10, ice);
        for (let j = 0; j < 5; j++) line(c, [crank, polar(...crank, turn + j * tau / 5, 48)], ice, 5);
        const handle = polar(...crank, turn, 48);
        line(c, [handle, [handle[0], handle[1] - 26]], white, 7);
        c.restore();
      }
      for (let i = 0; i < 5; i++) {
        const spot = polar(x, y - 40 * z, i * tau / 5 - PI / 2, R5);
        const from = [i < 2 ? -X - 100 : i > 2 ? X + 100 : 0, i === 0 ? -Y - 100 : Y + 100];
        const p = mix(from, spot, holdOn);
        sibling(c, ...p, members[i], holdOn, t + i);
        if (holdOn > 0.9) {
          const pull = gate(t, 14.6, 15, 20.2, 20.8), hold = gate(t, 20.4, 21, 26.4, 27.4);
          const anchor = [[x, y - 190 * z], [x - 80 * z, y - 110 * z], [x + 80 * z, y - 110 * z], knee(-1), knee(1)][i];
          line(c, [p, anchor], members[i] + '88', 4 * (1 - pull) + 0.01);
          if (pull) line(c, [p, polar(...crank, turn, 48)], members[i], 4 * pull);
          if (hold && i > 2) line(c, [p, knee(i === 3 ? -1 : 1)], white, 3 * hold);
        }
      }
      for (const s of sides) {
        const j = s < 0 ? 0 : 1, kp = knee(s), go = 23.6 + j * 0.5;
        strap(c, ...kp, z, rise(t, go, go + 1.8), s, t);
        const snap = gate(t, go + 1.8, go + 1.9, go + 2.1, go + 2.8);
        if (snap) { glow(c, kp[0] + 26 * s * z, kp[1], 80, white, snap); ring(c, ...kp, 30 + 70 * phase(t, go + 1.8, go + 2.8), ice, 5 * snap); }
      }
      // The beacon: it turns red and fast until it locks onto the sigil, then settles calm and ice blue.
      const kOn = rise(t, 30, 31.4) * show, calm = rise(t, 35, 37), lock = rise(t, 31.8, 32.6);
      if (kOn > 0) {
        const kz = 0.42, dome = [keyAt[0], keyAt[1] - 4 * kz];
        const target = atan2(sigilAt[1] - dome[1], sigilAt[0] - dome[0]);
        const spin = lerp(t * 4, target, lock);
        const col = tint(siren, ice, calm);
        if (calm < 1) {
          c.save(); c.globalAlpha *= kOn * (1 - calm) * 0.55;
          const L = 2.2 * max(X, Y), tip = polar(...dome, spin, L);
          poly(c, [dome, polar(...dome, spin - 0.08, L), polar(...dome, spin + 0.08, L)], fade(c, ...dome, ...tip, siren + 'ff', siren + '66', siren + '00'));
          c.restore();
        }
        glow(c, ...dome, 90 + 60 * calm, col, kOn * (0.7 + 0.3 * sin(t * (12 - 10 * calm))));
        place(key, ...keyAt, kz, 0, kOn * show);
      } else place(key, ...keyAt, 0.42, 0, 0);
      const clear = rise(t, 36.4, 39.5);
      if (clear > 0 && clear < 1) ring(c, x, y, clear * 1.6 * max(X, Y), ice, 14 * (1 - clear));
      const done = t > 36.3;
      countdown(c, X, Y, 101 + min(t, 36), 1, done);
      if (t < 2.5) box(c, -X, -Y, 2 * X, 2 * Y, 'rgba(8,17,31,' + (1 - rise(t, 0, 2.5)).toFixed(3) + ')');
    }).finished;
  }

  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight = { duration: 41000, wake: false, trail, land };
  themes.gogofive = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
