// Hurricaneger (2002) — The Unfinished Graduation. The Hayate-style ninja school is holding its graduation when the
// Jakanja, space ninjas out to destroy Earth, wipe it out. Only three misfit students are left; the headmaster turns
// himself into a hamster to escape, and his daughter Oboro arms the three with Hurricane Gyro bracelets and Shinobi
// Medals: red is air, blue is water, yellow is earth. The ceremony is cut off in Act 1, the three carry the school's
// wind through a night town in Act 2, and they finish their own graduation in the bay in Act 3. The key's cyclone fan
// is the engine of all three acts: it spins up over the ruined school, blows the thruster pack through the flight and
// winds down when the pack is on. Premise only. Others are only hinted: a crosswind from nowhere, shadows keeping
// pace on far roofs, and one shadow that bows on the wall at the end.
(function (root) {
  'use strict';
  const { themes, svgEl, pageLayer, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, mix, line, poly, disc, fade, glow,
    theatre, ring, label, box } = root.SentaiKeyTurnKit.canvas;
  const { sin, cos, PI, min, max, floor, hypot, abs } = Math;
  const frac = n => n - floor(n);
  const sides = [-1, 1];
  const ease = u => u * u * (3 - 2 * u);
  const rgba = (hex, a) => hex + Math.round(clamp(a, 0, 1) * 255).toString(16).padStart(2, '0');
  const curve = (a, k, b, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * k[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * k[1] + u * u * b[1]];
  // How far a value that eases from 0 to 1 per second between a and b has carried by t (the integral of rise).
  const ramp = (t, a, b) => { const u = phase(t, a, b); return (b - a) * (u * u * u - 0.5 * u * u * u * u) + max(0, t - b); };

  const red = '#e8382f', blue = '#2a7ee6', yellow = '#f4c531';
  const team = [blue, red, yellow];            // the key's three marks, left to right; red takes the middle
  const kinds = ['water', 'air', 'earth'];
  const orange = '#ffad58', teal = '#27696a', skin = '#f0c8a2', hairC = '#2a2220';
  const gi = '#4a5468', giDark = '#2c3342', robe = '#e6dfcf', coat = '#f3f5f7';
  const violet = '#a070ff', shade = '#1b1424', hull = '#2a1f36', eyeC = '#ff3b4e', cloudC = '#2d2140';
  const stone = '#cdb892', stoneDark = '#9c8664', wood = '#6e4429', woodDark = '#46291a', tile = '#2f3a46', paper = '#efe4c8';
  const leafC = ['#e9a04a', '#d9732f', '#9bbf4a', '#f2c45a'];
  const white = '#ffffff', mist = '#eaf7f4', dawn = '#fff1dc';
  const markAt = (x, y, z, i) => [x + z * (i - 1) * 22, y + z * 84];
  const hubOf = (x, y, z) => [x, y + z * 18];
  // One blade of the key's cyclone fan, round its hub (the key draws four of these).
  const blade = [[0, 0], [12, -24], [34, -36], [58, -32], [32, -18], [16, 6]];

  // ---- Drawing helpers ----
  function fan(c, x, y, R, ang, alpha, blur = 0) {
    if (alpha <= 0 || R <= 2) return;
    const s = R / 60, ghosts = blur > 0.05 ? 5 : 1;
    c.save(); c.translate(x, y); c.scale(s, s);
    for (let g = ghosts - 1; g >= 0; g--) {
      c.save(); c.globalAlpha *= alpha * (g ? 0.2 * blur : 1);
      c.rotate(ang - g * 0.2 * blur);
      for (let b = 0; b < 4; b++) { c.rotate(PI / 2); poly(c, blade, g ? orange : rgba(orange, 0.85), g ? null : '#8a4614', 1.4); }
      c.restore();
    }
    c.globalAlpha *= alpha;
    disc(c, 0, 0, 11, teal); ring(c, 0, 0, 11, '#0f3a3b', 2); disc(c, 0, 0, 4, orange);
    c.restore();
  }
  function streaks(c, X, Y, t, v, a, n, seed, col = white, y0 = -Y, y1 = Y) {
    if (a <= 0) return;
    const W = 2 * X + 600, dir = v < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const sp = 0.6 + 0.8 * noise(i + seed + 1), y = lerp(y0, y1, noise(i + seed));
      const x = -X - 300 + frac(noise(i + seed + 2) + t * v * sp / W) * W, len = (60 + 150 * noise(i + seed + 3)) * dir;
      line(c, [[x, y], [x - len * 0.5, y + 3 * sin(t * 3 + i)], [x - len, y]], rgba(col, a * (0.25 + 0.5 * noise(i + seed + 4))), 2);
    }
  }
  function leaves(c, X, drift, a, n, seed, yTop, yBot) {
    if (a <= 0) return;
    const W = 2 * X + 200;
    for (let i = 0; i < n; i++) {
      const sp = 0.6 + 0.8 * noise(i + seed);
      const x = -X - 100 + frac(noise(i + seed + 1) + drift * sp / W) * W;
      const y = lerp(yTop, yBot, noise(i + seed + 2)) + 26 * sin(drift * 0.012 * sp + i);
      c.save(); c.translate(x, y); c.rotate(drift * 0.02 * sp + i); c.globalAlpha *= a;
      c.beginPath(); c.ellipse(0, 0, 7, 3.2, 0, 0, tau); c.fillStyle = leafC[i % 4]; c.fill(); c.restore();
    }
  }
  function puff(c, x, y, r, u, seed = 0) {
    if (u <= 0 || u >= 1) return;
    for (let i = 0; i < 9; i++) {
      const an = i * tau / 9 + noise(i + seed), d = r * ease(u) * (0.4 + 0.6 * noise(i + seed + 1));
      glow(c, x + cos(an) * d, y + sin(an) * d * 0.7 - u * 24, r * (0.45 + 0.6 * u), '#dfe3ea', 0.95 * (1 - u));
    }
  }
  function star(c, x, y, r, a, col = '#3a3346', edge = violet) {
    c.save(); c.translate(x, y); c.rotate(a);
    c.beginPath();
    for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.3 : r, an = i * PI / 4; c.lineTo(cos(an) * rr, sin(an) * rr); }
    c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = max(1.5, r * 0.08); c.strokeStyle = edge; c.stroke();
    disc(c, 0, 0, r * 0.13, '#0d0a12');
    c.restore();
  }
  function funnel(c, x, y0, y1, w0, w1, t, a, cols, spin = 1) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a;
    const n = 16;
    for (let i = 0; i < n; i++) {
      const v = i / (n - 1), y = lerp(y0, y1, v), w = lerp(w0, w1, Math.pow(v, 0.8)), ox = sin(t * 2.3 + v * 5) * w * 0.2 * (1 - v * 0.5);
      c.beginPath(); c.ellipse(x + ox, y, w, max(4, w * 0.16), 0, 0, tau);
      c.lineWidth = 3 + 7 * (1 - v); c.strokeStyle = rgba(cols[i % cols.length], 0.72); c.stroke();
    }
    for (let j = 0; j < 24; j++) {
      const v = noise(j + 800), y = lerp(y0, y1, v), w = lerp(w0, w1, Math.pow(v, 0.8)), an = t * 7 * spin + j * 1.7;
      disc(c, x + cos(an) * w, y + sin(an) * w * 0.16, 3 + 3 * noise(j + 801), rgba(cols[j % cols.length], 0.9));
    }
    c.restore();
  }
  // A person standing on y. o: body, trim, head ('hair', 'back', 'beard', 'helmet', 'bun', 'demon'), scarf, run, step,
  // bow, crouch, tilt, arms (0 down to 1 up), suit (0 to 1), dir, alpha.
  function person(c, x, y, s, o = {}) {
    const body = o.body || gi, trim = o.trim || giDark, run = o.run || 0, st = o.step || 0, arms = o.arms || 0, suit = o.suit || 0;
    c.save(); c.globalAlpha *= o.alpha ?? 1;
    c.translate(x, y); c.rotate(o.tilt || 0); c.scale(s * (o.dir || 1), s * (1 - 0.38 * (o.crouch || 0)));
    const sw = sin(st) * 0.8 * run;
    for (const d of [1, -1]) {
      const ph = d * sw, hx = d * 6, knee = [hx + sin(ph) * 20 + 3 * run, -24], foot = [hx + sin(ph) * 30, -max(0, sin(ph)) * 12 * run];
      line(c, [[hx, -46], knee, foot], trim, 10);
      line(c, [foot, [foot[0] + 7, foot[1]]], '#15161c', 6);
    }
    c.save(); c.translate(0, -46); c.rotate((o.bow || 0) + 0.25 * run);
    poly(c, [[-14, 2], [14, 2], [17, -42], [-17, -42]], body, trim, 2);
    if (suit > 0) {
      c.save(); c.globalAlpha *= suit;
      poly(c, [[-13, -40], [0, -20], [13, -40], [7, -40], [0, -29], [-7, -40]], '#f4f4f4');
      box(c, -14, -6, 28, 6, '#15161c'); disc(c, 0, -3, 3, '#d9dde3');
      c.restore();
    } else {
      box(c, -14, -6, 28, 5, trim);
      line(c, [[-8, -42], [0, -30], [8, -42]], rgba(trim, 0.8), 2);
    }
    if (o.scarf) line(c, [[-4, -40], [-20 - 10 * run, -38 + 3 * sin(st * 1.3)], [-36 - 18 * run, -32 + 5 * sin(st)]], o.scarf, 6);
    const swing = run ? -sw : 0;
    for (const d of [-1, 1]) {
      const elbow = [d * (20 + arms * 4) + sin(swing * d) * 12, -38 + 18 - arms * 34], hand = [d * (22 + arms * 6) + sin(swing * d) * 18, -2 - arms * 66];
      line(c, [[d * 15, -38], elbow, hand], body, 8);
      disc(c, ...hand, 4.5, suit > 0.5 ? '#f4f4f4' : skin);
    }
    const hd = o.head || 'hair';
    if (hd === 'helmet' || hd === 'demon') {
      disc(c, 0, -56, 13, hd === 'demon' ? '#2a1f36' : (suit > 0.5 || !o.helm ? body : o.helm));
      if (hd === 'demon') {
        line(c, [[-8, -64], [-16, -84], [-12, -90]], '#3b2d4c', 4); line(c, [[8, -64], [16, -84], [12, -90]], '#3b2d4c', 4);
        line(c, [[-8, -58], [-2, -55]], eyeC, 3); line(c, [[8, -58], [2, -55]], eyeC, 3);
      } else {
        poly(c, [[-10, -61], [10, -61], [8, -51], [0, -47], [-8, -51]], o.visor || '#15161c');
        line(c, [[-4, -45], [4, -45]], '#cfd4da', 2); line(c, [[0, -69], [0, -62]], '#f4f4f4', 3);
      }
    } else if (hd === 'back') {
      disc(c, 0, -56, 12, hairC);
    } else {
      disc(c, 0, -56, 11, skin);
      if (hd === 'beard') {
        c.beginPath(); c.arc(0, -58, 11.5, PI, tau); c.fillStyle = '#f2f2f2'; c.fill();
        poly(c, [[-9, -52], [9, -52], [0, -30]], '#f4f4f4');
        disc(c, -4, -57, 1.4, '#3a2a20'); disc(c, 4, -57, 1.4, '#3a2a20');
      } else {
        c.beginPath(); c.arc(0, -58, 12, PI, tau); c.fillStyle = hairC; c.fill();
        if (hd === 'bun') disc(c, -9, -64, 6, hairC);
        disc(c, -4, -55, 1.4, '#2a1a14'); disc(c, 4, -55, 1.4, '#2a1a14');
        if (o.band) line(c, [[-12, -61], [12, -61]], o.band, 3);
      }
    }
    if (suit > 0 && suit < 1) glow(c, 0, -30, 70, white, sin(suit * PI));
    c.restore(); c.restore();
  }
  function hamster(c, x, y, s, t, run = 0, nod = 0) {
    c.save(); c.translate(x, y - (run ? abs(sin(t * 18)) * 4 : 0)); c.scale(s, s);
    for (const fx of [-8, 8]) disc(c, fx + (run ? sin(t * 18 + fx) * 3 : 0), -2, 3.4, '#f2a1a6');
    c.beginPath(); c.ellipse(0, -12, 18, 13, 0, 0, tau); c.fillStyle = '#e3a55e'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#8a5a2a'; c.stroke();
    c.beginPath(); c.ellipse(5, -8, 9, 6, 0, 0, tau); c.fillStyle = '#fff3df'; c.fill();
    c.save(); c.translate(14, -18); c.rotate(nod * 0.45);
    disc(c, 0, 0, 9, '#e3a55e'); disc(c, -3, -8, 3.4, '#f2a1a6'); disc(c, 4, -8, 3, '#f2a1a6');
    disc(c, 4, -1, 1.8, '#111'); disc(c, 9, 1, 1.5, '#e46a7a');
    line(c, [[8, 2], [16, 0]], '#5a3a1a', 0.8); line(c, [[8, 3], [16, 5]], '#5a3a1a', 0.8);
    c.restore(); c.restore();
  }
  function ship(c, x, y, s, t, a = 1) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    glow(c, -60, 10, 160, violet, 0.3);
    for (let i = 5; i >= 0; i--) {
      const sx = -i * 30, sy = sin(t * 3 + i) * 4;
      line(c, [[sx - 8, sy + 12], [sx - 14, sy + 26]], '#4b3a5e', 3); line(c, [[sx + 8, sy + 12], [sx + 12, sy + 26]], '#4b3a5e', 3);
      c.beginPath(); c.ellipse(sx, sy, 24, 16, 0, 0, tau); c.fillStyle = hull; c.fill(); c.lineWidth = 2; c.strokeStyle = violet; c.stroke();
      poly(c, [[sx - 6, sy - 14], [sx, sy - 26], [sx + 6, sy - 14]], '#3b2d4c');
    }
    c.beginPath(); c.ellipse(24, 0, 22, 18, 0, 0, tau); c.fillStyle = '#3b2d4c'; c.fill();
    line(c, [[40, 6], [54, 14], [48, 20]], '#5b4a70', 3); line(c, [[40, -6], [54, -14], [48, -20]], '#5b4a70', 3);
    glow(c, 32, -4, 18, eyeC, 0.9); disc(c, 32, -4, 3.5, eyeC);
    c.restore();
  }
  function gyro(c, x, y, r, spin, col, medal = 0) {
    ring(c, x, y, r, '#c9ced6', r * 0.32); disc(c, x, y, r * 0.78, '#23262e');
    for (let b = 0; b < 3; b++) { const an = spin + b * tau / 3; line(c, [[x, y], [x + cos(an) * r * 0.66, y + sin(an) * r * 0.66]], col, r * 0.26); }
    if (medal > 0) { disc(c, x, y, r * 0.34, rgba('#ffd36a', medal)); ring(c, x, y, r * 0.34, rgba('#a77a1c', medal), 1); }
  }
  function element(c, kind, x, y, s, u, t) {
    if (u <= 0) return;
    const h = 130 * s;
    c.save(); c.globalAlpha *= min(1, u);
    if (kind === 'air') {
      glow(c, x, y - h / 2, h, white, 0.35);
      for (let i = 0; i < 16; i++) {
        const v = i / 15, yy = y - v * h, rx = (30 + 14 * sin(i * 1.7)) * s, a0 = t * 10 + i * 0.9, pts = [];
        for (let q = 0; q < 6; q++) { const an = a0 + q * 0.22; pts.push([x + cos(an) * rx * (1 + u * 0.4), yy + sin(an) * rx * 0.3]); }
        line(c, pts, i % 3 ? rgba(white, 0.85) : rgba(red, 0.95), 3 * s);
      }
    } else if (kind === 'water') {
      poly(c, [[x - 32 * s, y], [x + 32 * s, y], [x + 22 * s, y - h - 16 * s], [x - 22 * s, y - h - 16 * s]], fade(c, x, y, x, y - h, rgba(blue, 0.8), rgba('#9fd2ff', 0.45)));
      for (let i = 0; i < 14; i++) {
        const an = t * 6 + i * 0.9, v = frac(i * 0.13 + t * 0.8);
        disc(c, x + cos(an) * 34 * s, y - v * h, 4 * s, rgba('#d7ecff', 0.9 * sin(v * PI)));
      }
      for (let i = 0; i < 8; i++) { const an = -PI / 2 + (i - 3.5) * 0.35; disc(c, x + cos(an) * 30 * s, y - h - 14 * s + sin(an) * 18 * s - 8 * sin(t * 8 + i), 5 * s, '#cfe8ff'); }
    } else {
      glow(c, x, y - h * 0.4, h * 0.8, yellow, 0.35);
      for (let i = 0; i < 40; i++) {
        const v = frac(noise(i + 900) + t * 0.5), an = t * 6 + i * 0.7, rx = (24 + 22 * noise(i + 901)) * s;
        disc(c, x + cos(an) * rx, y - v * h, (3 + 3 * noise(i + 902)) * s, i % 3 ? '#c99a4a' : '#8a6430');
      }
    }
    c.restore();
  }
  function pine(c, x, base, h, col) {
    box(c, x - 5, base - h * 0.3, 10, h * 0.3, '#3a2a1c');
    for (let i = 0; i < 3; i++) { const y = base - h * (0.25 + i * 0.25), w = h * (0.42 - i * 0.1); poly(c, [[x - w, y], [x + w, y], [x, y - h * 0.38]], col); }
  }
  function lantern(c, x, base, s, lit) {
    box(c, x - 8 * s, base - 50 * s, 16 * s, 50 * s, '#a89a82');
    box(c, x - 18 * s, base - 76 * s, 36 * s, 26 * s, '#bdb099');
    if (lit > 0) { box(c, x - 9 * s, base - 70 * s, 18 * s, 14 * s, rgba('#ffd27a', lit)); glow(c, x, base - 63 * s, 50 * s, '#ffc860', lit * 0.7); }
    poly(c, [[x - 28 * s, base - 76 * s], [x + 28 * s, base - 76 * s], [x + 6 * s, base - 96 * s], [x - 6 * s, base - 96 * s]], '#968a74');
  }
  function post(c, x, base, s) {
    box(c, x - 9 * s, base - 120 * s, 18 * s, 120 * s, wood);
    for (const y of [36, 64, 92]) box(c, x - 11 * s, base - y * s, 22 * s, 8 * s, '#c9b07a');
  }
  // The school hall: steps, a wooden front of paper panels, and a sweeping tiled roof. rip throws its tiles about.
  function hall(c, x, base, W, H, rip = 0) {
    for (let i = 0; i < 3; i++) box(c, x - W * (0.25 + i * 0.04), base + 14 * i, W * (0.5 + i * 0.08), 14, i % 2 ? stoneDark : '#b7a27c');
    box(c, x - W / 2, base - 14, W, 14, stoneDark);
    const L = x - W / 2 + 16, R = x + W / 2 - 16, top = base - H;
    box(c, L, top, R - L, H - 14, wood);
    const n = 6;
    for (let p = 0; p < n; p++) {
      const a = lerp(L, R, p / n) + 10, b = lerp(L, R, (p + 1) / n);
      box(c, a, top + 22, b - a, (H - 14) * 0.62, paper);
      for (let q = 1; q < 4; q++) line(c, [[a, top + 22 + q * (H - 14) * 0.155], [b, top + 22 + q * (H - 14) * 0.155]], rgba(woodDark, 0.45), 1.5);
      line(c, [[(a + b) / 2, top + 22], [(a + b) / 2, top + 22 + (H - 14) * 0.62]], rgba(woodDark, 0.45), 1.5);
    }
    for (let p = 0; p <= n; p++) box(c, lerp(L, R, p / n), top, 10, H - 14, woodDark);
    c.beginPath();
    c.moveTo(x - W / 2 - 70, top + 18);
    c.quadraticCurveTo(x - W * 0.44, top - 8, x - W * 0.36, top - 50);
    c.lineTo(x + W * 0.36, top - 50);
    c.quadraticCurveTo(x + W * 0.44, top - 8, x + W / 2 + 70, top + 18);
    c.lineTo(x + W / 2 + 40, top + 6); c.lineTo(x - W / 2 - 40, top + 6); c.closePath();
    c.fillStyle = tile; c.fill();
    for (let i = 0; i <= 14; i++) { const u = i / 14; line(c, [[lerp(x - W * 0.36, x + W * 0.36, u), top - 48], [lerp(x - W / 2 - 50, x + W / 2 + 50, u), top + 10]], 'rgba(0,0,0,0.25)', 2); }
    line(c, [[x - W * 0.37, top - 52], [x + W * 0.37, top - 52]], '#1f2730', 10);
    for (const d of sides) disc(c, x + d * W * 0.37, top - 56, 8, '#1f2730');
    if (rip > 0) {
      for (let i = 0; i < 18; i++) {
        const u = clamp(rip * 1.4 - noise(i + 700) * 0.4, 0, 1);
        if (u <= 0) continue;
        const p = [lerp(x - W * 0.4, x + W * 0.4, noise(i + 701)) - u * 900 * (0.5 + noise(i + 702)), top - 30 - u * 340 * noise(i + 703) + u * u * 120];
        c.save(); c.translate(...p); c.rotate(u * 8 + i); box(c, -9, -4, 18, 8, '#3c4855'); c.restore();
      }
    }
  }
  function ground(c, X, Y, top, col0, col1) {
    box(c, -X, top, 2 * X, Y - top, fade(c, 0, top, 0, Y, col0, col1));
    for (let i = 1; i < 9; i++) { const y = top + (Y - top) * Math.pow(i / 9, 1.6); line(c, [[-X, y], [X, y]], 'rgba(90,70,45,0.22)', 1.5); }
    for (let i = -8; i <= 8; i++) line(c, [[i * 40, top], [i * X * 0.42, Y]], 'rgba(90,70,45,0.18)', 1.5);
  }
  function mountains(c, X, base, col) {
    c.beginPath(); c.moveTo(-X, base);
    for (let i = 0; i <= 12; i++) c.lineTo(-X + 2 * X * i / 12, base - 90 - 120 * noise(i + 60) - 40 * sin(i * 1.3));
    c.lineTo(X, base); c.closePath(); c.fillStyle = col; c.fill();
  }

  // ---- Act 1: Graduation Day. The ceremony at dawn, the late three, the Jakanja's stars and dark wind, the hamster,
  // Oboro's bracelets and the change; then the key's fan spins up and blows the dark off the page. ----
  async function charge({ rotor }) {
    const { X, Y, k, place, vector, shoot } = theatre(), rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('hurricaneger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, fs = wide ? 1 : 1.2;
    const gy = wide ? -30 : -Y * 0.22, W = min(X * (wide ? 0.78 : 0.92), 620), H = wide ? 190 : 210;
    const ridge = gy - H - 52, kz0 = 0.34, kz1 = wide ? 0.6 : 0.72;
    const keyHome = [0, ridge - 40 - 18 * kz0], keyHigh = wide ? [0, -Y * 0.42] : [0, -Y * 0.5];
    const rows = 4, cols = wide ? 9 : 6, lastY = wide ? Y - 105 : Y * 0.6;
    const rowY = r => lerp(gy + 100, lastY, r / (rows - 1)), rowS = r => lerp(0.5, 0.95, r / (rows - 1)) * fs;
    const spread = r => lerp(W * 0.4, min(X - 70, W * 0.78), r / (rows - 1));
    const students = [];
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
      if (r === rows - 1 && q < 3) continue;           // the late three's places
      const sx = lerp(-spread(r), spread(r), q / (cols - 1)) + (noise(r * 17 + q) - 0.5) * 8;
      students.push({ x: sx, y: rowY(r), s: rowS(r), lift: 17 + 4.5 * (X + 260 - sx) / (2 * X + 520), i: r * cols + q });
    }
    const s3 = rowS(rows - 1);
    const slot = j => [lerp(-spread(rows - 1), spread(rows - 1), j / (cols - 1)), rowY(rows - 1)];
    const front = j => [(j - 1) * 170 * fs, lastY - 10];
    const head = [0, gy + 8], hs = 0.62 * fs;
    const hatch = [0, lerp(rowY(1), rowY(2), 0.5)], hw = 90 * fs;
    const fx = t => lerp(X + 260, -X - 260, phase(t, 17, 21.5));
    const shipHome = [[-X * 0.42, wide ? -Y * 0.72 : -Y * 0.66], [X * 0.5, wide ? -Y * 0.6 : -Y * 0.56]];
    const shots = Array.from({ length: 12 }, (_, j) => ({
      t: 13.3 + j * 0.28 + noise(j + 40) * 0.15, from: j % 2,
      to: [lerp(-X * 0.85, X * 0.85, noise(j + 41)), lerp(gy + 60, lastY, noise(j + 42))]
    }));
    const clouds = Array.from({ length: 16 }, (_, i) => [lerp(-X - 80, X + 80, i / 15) + (noise(i + 50) - 0.5) * 80, -Y + 70 + 200 * noise(i + 51), 150 + 110 * noise(i + 52)]);
    const eyes = [[-X * 0.55, -Y + 150], [-X * 0.1, -Y + 110], [X * 0.3, -Y + 170], [X * 0.7, -Y + 120]];
    const lightAt = j => 38.4 + [0, 1.3, 0.6][j];
    const fanSpin = t => 0.4 * max(0, t - 35) + 11 * ramp(t, 35.6, 40.5);

    await shoot(49000, (b, c, t) => {
      const enter = rise(t, 0, 2.6), lift = rise(t, 35, 37.4);
      const home = mix(keyHome, keyHigh, lift), kz = lerp(lerp(rect.width / 240 / k, kz0, enter), kz1, lift);
      const kp = mix(start, home, enter), hub = hubOf(...kp, kz);
      const dark = rise(t, 11.5, 14) * (1 - rise(t, 41, 45)), push = rise(t, 40.5, 44.8);
      const scene = rise(t, 0.2, 2.4);

      // Sky, hills, the courtyard and the hall.
      b.globalAlpha = scene;
      box(b, -X, -Y, 2 * X, Y + gy + 40, fade(b, 0, -Y, 0, gy, tint('#3b5f8c', '#120c1c', dark), tint('#f7c08a', '#4a2b4f', dark)));
      glow(b, 0, gy - 40, X * 0.9, tint('#ffd9a0', '#3a2048', dark), 0.6);
      mountains(b, X, gy + 10, tint('#6a7f9f', '#24182e', dark));
      for (const d of sides) { pine(b, d * (X - 60), gy + 20, 260 * fs, tint('#2f5a44', '#181424', dark)); pine(b, d * (X - 190), gy + 30, 200 * fs, tint('#3a6a50', '#1c1828', dark)); }
      ground(b, X, Y, gy, tint(stone, '#5a4a52', dark), tint(stoneDark, '#3a2e38', dark));
      hall(b, 0, gy, W, H, rise(t, 18.6, 21.4));
      for (const d of sides) lantern(b, d * (W / 2 + 60), gy + 60, fs, 0.9 * (1 - dark * 0.6));
      if (dark > 0) box(b, -X, -Y, 2 * X, 2 * Y, rgba('#120c1c', 0.3 * dark));

      // Stars stuck in the courtyard after the rain of shuriken.
      for (const sh of shots) {
        const u = phase(t, sh.t, sh.t + 0.7), gone = rise(t, 41.6, 43.2);
        if (u <= 0 || gone >= 1) continue;
        if (u < 1) continue;
        star(b, ...sh.to, 16 * fs, 0.4 + noise(sh.t), '#3a3346');
      }
      // The fan: the key's own fan, grown huge over the courtyard, spinning up.
      const R = max(X, Y) * 0.95 * rise(t, 35.4, 38.6), fanA = 0.5 * rise(t, 35.4, 37) * (1 - rise(t, 46.6, 48.6));
      fan(b, ...hub, R, fanSpin(t), fanA, rise(t, 37, 40.5));
      b.globalAlpha = 1;

      // The ceremony: rows of students facing the hall, the headmaster on the steps.
      const flinch = gate(t, 13.6, 14, 16.4, 17);
      for (const st of students) {
        const v = phase(t, st.lift, st.lift + 0.9);
        if (v >= 1) continue;
        const bow = 0.5 * gate(t, 5.2, 5.8, 6.6, 7.2);
        if (v > 0) {
          const p = mix([st.x, st.y], [fx(t), st.y - 280 * fs], ease(v));
          person(c, p[0], p[1], st.s * (1 - 0.6 * v), { head: 'back', tilt: v * 6, alpha: 1 - v, arms: 0.6 });
        } else person(c, st.x, st.y, st.s, { head: 'back', bow, tilt: flinch * 0.12 * sin(t * 9 + st.i) });
      }
      const vanish = phase(t, 19.3, 20.4);
      if (vanish < 0.2) person(c, ...head, hs, { body: robe, trim: '#8a7a60', head: 'beard', bow: 0.2 * gate(t, 5.2, 5.8, 6.6, 7.2), arms: 0.4 * gate(t, 2, 3, 4.6, 5.2) });
      puff(c, head[0], head[1] - 40 * hs, 60 * fs, vanish, 10);

      // The Jakanja: ships out of the sky, stars down on the courtyard, clouds with eyes in them.
      for (let i = 0; i < 2; i++) {
        const desc = rise(t, 12 + i * 0.5, 14.5 + i * 0.4), up = rise(t, 41, 44.2);
        if (desc <= 0 || up >= 1) continue;
        const p = shipHome[i];
        ship(c, p[0] + 20 * sin(t * 0.8 + i), lerp(-Y - 200, p[1], desc) - up * Y * 0.8, 1.2 * fs, t, 1 - up);
      }
      for (const sh of shots) {
        const u = phase(t, sh.t, sh.t + 0.7);
        if (u <= 0) continue;
        if (u < 1) {
          const from = shipHome[sh.from], p = mix(from, sh.to, u);
          for (let q = 1; q < 5; q++) disc(c, ...mix(from, sh.to, max(0, u - q * 0.04)), 5 - q, rgba(violet, 0.5 - q * 0.1));
          star(c, ...p, 16 * fs, t * 14, '#3a3346');
        } else {
          const hit = phase(t, sh.t + 0.7, sh.t + 1.2);
          if (hit < 1) { glow(c, ...sh.to, 60 * fs, violet, 1 - hit); puff(c, sh.to[0], sh.to[1], 30 * fs, hit, sh.t * 10); }
        }
      }
      if (dark > 0) {
        for (const [cx, cy, r] of clouds) {
          const d = hypot(cx - hub[0], cy - hub[1]) || 1, out = push * max(X, Y) * 1.4;
          glow(c, cx + (cx - hub[0]) / d * out, cy + (cy - hub[1]) / d * out, r, cloudC, 0.95 * dark);
        }
        for (let i = 0; i < eyes.length; i++) {
          const [ex, ey] = eyes[i], o = gate(t, 13 + i * 0.4, 14 + i * 0.4, 40.6, 41.8);
          if (o <= 0) continue;
          const d = hypot(ex - hub[0], ey - hub[1]) || 1, out = push * max(X, Y) * 1.4, p = [ex + (ex - hub[0]) / d * out, ey + (ey - hub[1]) / d * out];
          const blink = abs(sin(t * 0.9 + i * 2)) > 0.97 ? 0.2 : 1;
          for (const d2 of sides) {
            glow(c, p[0] + d2 * 26, p[1], 30, eyeC, 0.6 * o);
            line(c, [[p[0] + d2 * 12, p[1] - 6 * blink], [p[0] + d2 * 38, p[1] + 4 * blink]], rgba('#ffd0d6', o), 4);
          }
        }
      }

      // The dark wind sweeps the rows away; only the late three, flat on the ground, are left.
      const fw = gate(t, 16.6, 17.4, 21.2, 22);
      funnel(c, fx(t), -Y - 40, lastY + 40, 300 * fs, 46 * fs, t, fw * 0.9, [shade, '#3a2550', '#5a3a7a'], -1);
      streaks(c, X, Y, t, -1500, fw * 0.7, 30, 120, '#6a4a8a');

      // The late three: running in, the trip, the crouch, the step forward, the change.
      const change = j => 29.5 + [0, 0.3, 0.7][j], suitOf = j => rise(t, 31 + j * 0.15, 31.6 + j * 0.15);
      const armsUp = rise(t, 28.2, 28.8) * (1 - rise(t, 33, 34)) + rise(t, 37.8, 38.4) * (1 - rise(t, 41, 42));
      const at = [];
      for (let j = 0; j < 3; j++) {
        const off = [-X - 100 - j * 90, slot(j)[1]];
        const u = phase(t, 7 + j * 0.25, 10.2 + j * 0.15), toFront = rise(t, 25.8, 27.6);
        let p = mix(off, slot(j), u), run = u > 0 && u < 1 ? 1 : 0, tilt = 0;
        if (j === 2) { const trip = gate(t, 9.2, 9.4, 10, 10.6); tilt = trip * 1.35; p = [p[0], p[1] + 10 * trip]; }
        if (j === 1) tilt = 0.25 * gate(t, 9.4, 9.6, 9.9, 10.3);
        p = mix(p, front(j), toFront);
        if (toFront > 0 && toFront < 1) run = 1;
        at.push(p);
        const crouch = gate(t, 17.3, 17.9, 21, 21.8), suit = suitOf(j), sz = lerp(s3, 1.4 * fs, toFront);
        person(c, p[0], p[1], sz, {
          body: suit > 0.5 ? team[j] : gi, trim: suit > 0.5 ? '#15161c' : giDark, head: suit > 0.5 ? 'helmet' : 'hair',
          scarf: suit > 0.5 ? null : team[j], band: team[j], run, step: t * 14 + j, tilt, crouch, suit, arms: crouch > 0 ? 0.9 * crouch : armsUp
        });
        const hand = [p[0] + 28 * sz, p[1] - (48 + 66 * armsUp) * sz];
        const worn = rise(t, 27.6, 28.4);
        if (worn > 0) gyro(c, ...mix([hatch[0] + (j - 1) * 30 * fs, hatch[1] - 100 * fs], hand, worn), 9 * sz, t * (4 + 30 * rise(t, 28.4, 29.4)), team[j], rise(t, 28.6 + j * 0.35, 28.8 + j * 0.35));
        const mc = 28.6 + j * 0.35, fl = gate(t, mc, mc + 0.05, mc + 0.15, mc + 0.5);
        if (fl > 0) glow(c, ...hand, 40 * sz, '#ffd36a', fl);
        element(c, kinds[j], p[0], p[1], sz, gate(t, change(j), change(j) + 0.6, 31.8, 33), t);
      }
      const callout = gate(t, 29.2, 29.6, 32, 32.6);
      if (callout > 0) { c.save(); c.globalAlpha *= callout; label(c, 0, front(1)[1] - 260 * fs, 'SHINOBI CHANGE!', wide ? 44 : 50, '#ffffff'); c.restore(); }

      // The headmaster's escape: a hamster scurries down the steps to the three.
      const hr = phase(t, 19.8, 23.6), hp = curve(head, [head[0] - 60, lerp(head[1], slot(1)[1], 0.6)], [slot(1)[0] + 50 * fs, slot(1)[1]], ease(hr));
      if (t > 19.6 && t < 26) {
        const after = phase(t, 23.6, 25.8);
        const pp = mix(hp, [front(0)[0] - 70 * fs, front(0)[1]], after);
        hamster(c, ...pp, 0.9 * fs, t, (hr > 0 && hr < 1) || (after > 0 && after < 1) ? 1 : 0);
        if (hr > 0.98 && after < 0.1) for (let q = 0; q < 3; q++) line(c, [[pp[0] + 20 * fs + q * 8, pp[1] - 34 * fs - q * 3], [pp[0] + 26 * fs + q * 10, pp[1] - 44 * fs - q * 4]], '#ffffff', 2);
      }
      if (t >= 26) hamster(c, front(0)[0] - 70 * fs, front(0)[1], 0.9 * fs, t, 0, gate(t, 30, 30.3, 30.6, 31) * 0.8);

      // Oboro's lab: a hatch in the courtyard, and the bracelets on a tray.
      const open = rise(t, 24, 25) * (1 - rise(t, 28.6, 29.4));
      if (open > 0) {
        const rise2 = rise(t, 24.8, 26.4) * (1 - rise(t, 27.9, 28.7));
        box(c, hatch[0] - hw, hatch[1] - 12 * fs, hw * 2, 24 * fs, '#1a1e24');
        glow(c, hatch[0], hatch[1], hw * 1.4, '#bfe6ff', 0.6 * open);
        c.save(); c.beginPath(); c.rect(-X, -Y, 2 * X, hatch[1] + Y); c.clip();
        person(c, hatch[0], hatch[1] + lerp(150, 10, rise2) * fs, 0.85 * fs, { body: coat, trim: '#9aa3ad', head: 'bun', arms: 0.35 });
        if (t < 27.6) {
          const ty = hatch[1] + lerp(150, 10, rise2) * fs - 70 * fs;
          box(c, hatch[0] - 50 * fs, ty, 100 * fs, 8 * fs, '#8c939c');
          for (let j = 0; j < 3; j++) gyro(c, hatch[0] + (j - 1) * 30 * fs, ty - 8 * fs, 10 * fs, 0, team[j]);
        }
        c.restore();
        for (const d of sides) box(c, hatch[0] + d * hw * (0.5 + open) - hw * 0.5, hatch[1] - 13 * fs, hw, 26 * fs, '#7a6a52');
      }

      // A crosswind: for a moment the air runs the other way, from somewhere unseen.
      const cross = gate(t, 33.2, 33.6, 34.4, 34.9);
      streaks(c, X, Y, t, -1100, cross * 0.9, 34, 300, '#dfe7f0');
      const drift = 50 * t - 260 * ramp(t, 33.2, 34) + 260 * ramp(t, 34.4, 35) + 380 * ramp(t, 37, 41);
      leaves(c, X, drift, rise(t, 1, 3) * (1 - fw), 26, 500, -Y * 0.3, Y * 0.9);

      // The fan's wind spirals in; the three lights fly up into the marks.
      const swirl = rise(t, 36, 38) * (1 - rise(t, 45.5, 47.5));
      if (swirl > 0) {
        for (let i = 0; i < 60; i++) {
          const u = frac(noise(i + 600) + t * 0.7), r = max(X, Y) * (1.1 - u), an = i * 2.4 + u * 4 + fanSpin(t) * 0.4;
          line(c, [[hub[0] + cos(an) * r, hub[1] + sin(an) * r], [hub[0] + cos(an + 0.25) * r * 0.94, hub[1] + sin(an + 0.25) * r * 0.94]], rgba(mist, swirl * 0.5 * sin(u * PI)), 2.5);
        }
        streaks(c, X, Y, t, 1800, swirl * 0.5, 30, 340);
      }
      for (let j = 0; j < 3; j++) {
        const u = phase(t, lightAt(j) - 1.4, lightAt(j)), from = [at[j][0], at[j][1] - 80 * fs], to = markAt(...kp, kz, j);
        if (u > 0 && u < 1) {
          const ctl = [(from[0] + to[0]) / 2 + (j - 1) * 260, min(from[1], to[1]) - 160];
          for (let q = 8; q > 0; q--) disc(c, ...curve(from, ctl, to, ease(max(0, u - q * 0.025))), 7 * (1 - q / 9), rgba(team[j], 0.6 * (1 - q / 9)));
          glow(c, ...curve(from, ctl, to, ease(u)), 44, team[j], 1); disc(c, ...curve(from, ctl, to, ease(u)), 6, white);
        }
        const lit = rise(t, lightAt(j), lightAt(j) + 0.3) * (1 - rise(t, 47.6, 48.6));
        if (lit > 0) {
          const fl = gate(t, lightAt(j), lightAt(j) + 0.1, lightAt(j) + 0.3, lightAt(j) + 1.2);
          glow(c, ...markAt(...kp, kz, j), 24 * kz / 0.6 + 70 * fl, team[j], lit);
        }
      }
      const flare = gate(t, 39.9, 40.2, 41, 43);
      if (flare > 0) { glow(c, ...hub, 260, orange, flare); ring(c, ...hub, 60 + 500 * phase(t, 39.9, 42.6), rgba(white, flare * 0.7), 6); }

      place(key, ...kp, kz, 0, 1 - rise(t, 47.4, 48.6));

      // Into the wind: the fan's gust fills the page and carries everything off.
      const wipe = rise(t, 45.4, 48.4);
      if (wipe > 0) {
        streaks(c, X, Y, t, 2600, wipe, 60, 380, '#cfeee8');
        box(c, -X, -Y, 2 * X, 2 * Y, rgba(mist, rise(t, 46.6, 48.8)));
      }
    }).finished;
    if (rotor.isConnected && !reduced()) {
      const veil = pageLayer();
      svgEl('rect', { width: '100%', height: '100%', fill: mist }, veil);
      veil.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 900 }).finished.then(() => veil.remove(), () => veil.remove());
    }
  }

  // ---- Act 2: The Night Run. Written on a 46 s score and played faster. The three carry the two halves of the thruster
  // pack across a town at night; red glides over the river, blue runs on it and yellow digs under it; a smoke trick;
  // the Jakanja drop in on cords and throw stars; a black tornado is spun apart; shadows run the far roofs. ----
  function packPair({ vector }) {
    return sides.map(s => {
      const g = vector(root.SentaiRobot.render([23], { cradle: false }), -53, -91, 106, 182);
      const svg = g.firstElementChild;
      svg.setAttribute('viewBox', (s < 0 ? 40 : 254) + ' 56 106 182');
      svg.setAttribute('overflow', 'hidden');
      return g;
    });
  }
  function cityStrip(X, len, R0, R1) {
    const list = [];
    let x = -X - 300, i = 0;
    while (x < len + X + 400) {
      if (x > R0 - 60 && x < R1) { x = R1 + 30; continue; }
      const w = 140 + 140 * noise(i + 600), h = 150 + 230 * noise(i + 601), kind = floor(noise(i + 602) * 3);
      list.push({ x, w, h, kind, i }); x += w + 8; i++;
    }
    return list;
  }
  function building(c, b, sx, base, Y) {
    const top = base - b.h;
    box(c, sx, top, b.w, Y - top, '#1a2236');
    line(c, [[sx, top], [sx + b.w, top]], '#2c3a58', 3);
    for (let r = 0; r * 40 + 20 < b.h; r++) for (let q = 0; q * 30 + 18 < b.w; q++) {
      const on = noise(b.i * 97 + r * 13 + q) > 0.6;
      box(c, sx + 12 + q * 30, top + 18 + r * 40, 12, 16, on ? '#ffd98acc' : '#26324d');
    }
    if (b.kind === 2) poly(c, [[sx - 8, top], [sx + b.w + 8, top], [sx + b.w - 18, top - 24], [sx + 18, top - 24]], '#2a3347', '#3c4866', 2);
    if (b.kind === 1) {
      box(c, sx + b.w * 0.6, top - 40, 34, 30, '#2b3650'); line(c, [[sx + b.w * 0.6 + 6, top - 10], [sx + b.w * 0.6 + 6, top]], '#2b3650', 3);
      line(c, [[sx + 20, top], [sx + 20, top - 60]], '#3a4660', 2); line(c, [[sx + 10, top - 50], [sx + 30, top - 50]], '#3a4660', 2);
    }
  }
  const roofTop = b => b.h + (b.kind === 2 ? 24 : 0);

  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y, place, shoot } = sc, halves = packPair(sc);
    for (const p of pieces) p.style.visibility = 'hidden';
    const bs = max(0.85, min(1, X / 700)), cs = 1.3 * bs, vz = 0.7 * bs, v = 240;
    const base = Y * 0.55, waterY = base + 30;
    const R0 = 13.2 * v + X * 0.1, R1 = 21.4 * v - X * 0.25;
    const city = cityStrip(X, 46 * v, R0, R1), far = Array.from({ length: 60 }, (_, i) => ({ x: i * 170 - X, h: 220 + 260 * noise(i + 650), w: 150 + 40 * noise(i + 651) }));
    const sxs = [-X * 0.3, -X * 0.08, X * 0.16];
    const roofAt = wx => { for (const bl of city) if (wx >= bl.x && wx <= bl.x + bl.w) return base - roofTop(bl); return null; };
    const footAt = wx => { let y = null; for (const d of [-40, 0, 40]) { const r = roofAt(wx + d); if (r !== null && (y === null || r < y)) y = r; } return y; };
    const overRiver = wx => clamp((wx - R0) / 220, 0, 1) * clamp((R1 - wx) / 220, 0, 1);
    const shots = [28.4, 28.9, 29.3, 30.0, 30.4, 31.1, 31.5].map((t0, i) => ({ t: t0, from: i % 2, to: i % 3 === 1 ? 0 : 1 }));
    let lastY = [base - 200, base - 200, base - 200];

    const job = shoot(duration, (b, c, ts) => {
      const s = ts * 46000 / duration, cam = s * v;
      // Night sky, far skyline and the city glow.
      box(b, -X, -Y, 2 * X, 2 * Y, fade(b, 0, -Y, 0, base, '#070b18', '#1d2b4c'));
      for (let i = 0; i < 70; i++) disc(b, -X + 2 * X * noise(i + 620), -Y + (Y + base * 0.4) * noise(i + 621), 1.2 + noise(i + 622), rgba('#dfe8ff', 0.4 + 0.4 * sin(s * 2 + i)));
      glow(b, 0, base - 60, X * 1.2, '#ff9a5a', 0.18);
      for (const f of far) {
        const sx = f.x - (cam * 0.35) % (60 * 170) ;
        const wx = ((sx + X + 400) % (60 * 170) + 60 * 170) % (60 * 170) - X - 400;
        box(b, wx, base - 40 - f.h, f.w, f.h + 40, '#121a2c');
      }
      // Shadows keep pace along the far roofs, then drop out of sight.
      const pace = gate(s, 6, 7.2, 11, 12.4);
      if (pace > 0) {
        for (let i = 0; i < 3; i++) {
          const x = lerp(-X * 0.7, X * 0.1, phase(s, 6, 12.4)) + i * 60 * bs + 20 * sin(s * 3 + i), y = base - 470 - 30 * noise(i + 660) + 300 * rise(s, 11.2 + i * 0.2, 12.4);
          glow(b, x, y - 40, 70, '#5a6a90', 0.35 * pace);
          person(b, x, y, 0.55 * bs, { body: '#04060b', trim: '#04060b', head: 'back', run: 1, step: s * 13 + i * 2, alpha: pace * (0.75 + 0.25 * sin(s * 7 + i)) });
        }
      }
      // The river, the near buildings, the street and its people.
      const rx0 = R0 - cam, rx1 = R1 - cam;
      if (rx1 > -X - 200 && rx0 < X + 200) {
        box(b, rx0 - 60, base - 10, rx1 - rx0 + 120, Y - base + 10, fade(b, 0, base, 0, Y, '#10203a', '#0a1426'));
        for (let i = 0; i < 40; i++) {
          const x = lerp(rx0, rx1, noise(i + 640)), y = waterY + (Y - waterY) * noise(i + 641);
          line(b, [[x - 20, y], [x + 20, y]], rgba('#ffd98a', 0.25 + 0.2 * sin(s * 3 + i)), 2);
        }
        box(b, rx0 - 60, Y - 70, rx1 - rx0 + 120, 70, '#2a2018');
      }
      for (const bl of city) {
        const sx = bl.x - cam;
        if (sx > X + 40 || sx + bl.w < -X - 40) continue;
        building(b, bl, sx, base, Y);
      }
      for (let p = floor((cam - X) / 520); p <= floor((cam + X) / 520) + 1; p++) {
        const wx = p * 520;
        if (wx > R0 - 100 && wx < R1 + 100) continue;
        const sx = wx - cam;
        line(b, [[sx, Y], [sx, base - 330]], '#0c111d', 6); line(b, [[sx - 22, base - 318], [sx + 22, base - 318]], '#0c111d', 4);
        const nx = sx + 520;
        if (!(wx + 520 > R0 - 100 && wx + 520 < R1 + 100)) for (const dy of [0, 10]) line(b, [[sx, base - 318 + dy], [(sx + nx) / 2, base - 270 + dy], [nx, base - 318 + dy]], '#0b0f1a', 1.5);
      }
      for (let i = 0; i < 10; i++) {
        const x = -X + frac(noise(i + 670) - s * 0.01 * (0.5 + noise(i + 671))) * 2 * X;
        if (x > rx0 - 60 && x < rx1 + 60) continue;
        person(b, x, Y - 20, 0.6 * bs, { body: '#0d1220', trim: '#0d1220', head: 'back', run: 0.5, step: s * 6 + i, alpha: 0.9 });
      }

      // The fan's wind pushes everything along.
      streaks(c, X, Y, s, 900, 0.35, 26, 680, '#b9c8e8');

      // The three and the two halves.
      const vis = 1 - gate(s, 22.85, 23, 24.4, 24.55), offX = s > 24.4 ? X * 0.3 * (1 - rise(s, 24.5, 26)) : 0;
      const tw = rise(s, 32.6, 33.4) * (1 - rise(s, 37.2, 38));
      const jump = rise(s, 39.4, 40.6);
      const pos = [];
      for (let j = 0; j < 3; j++) {
        const sx = sxs[j] + offX, wx = cam + sx, rv = overRiver(wx);
        const fy = footAt(wx);
        let y = fy === null ? lastY[j] : fy;
        lastY[j] = y = lerp(lastY[j], y, 0.35);
        let run = 1, tilt = 0, arms = tw, draw = true;
        const bounce = -abs(sin(s * 6.5 + j)) * 10;
        if (j === 1) { y = lerp(y, -Y * 0.25, ease(rv)); if (rv > 0.3) { run = 0; arms = 1; tilt = 0.35; } }
        if (j === 0) y = lerp(y, waterY - 6, ease(rv)) - sin(PI * min(1, rv * 2)) * (rv < 1 ? 90 : 0);
        if (j === 2 && rv > 0.08) draw = false;
        y += bounce * (1 - rv) - jump * (Y * 0.6 + j * 60);
        pos.push([sx, y, rv]);
        if (draw && vis > 0) person(c, sx, y, cs, { body: team[j], trim: '#15161c', head: 'helmet', suit: 1, run, step: s * 13 + j * 2, tilt, arms, alpha: vis });
        if (j === 0 && rv > 0.2 && vis > 0) for (let q = 0; q < 6; q++) disc(c, sx - 14 - q * 16, waterY + 2 - 6 * sin(s * 20 + q), 6 - q * 0.7, rgba('#cfe8ff', 0.7 * vis * (1 - q / 6)));
        if (j === 2 && rv > 0.02) {
          const mound = [sx, Y - 70];
          c.beginPath(); c.ellipse(mound[0], mound[1], 46 * cs, 22 * cs * min(1, rv * 4), 0, PI, tau); c.fillStyle = '#5a4026'; c.fill();
          for (let q = 0; q < 8; q++) { const u = frac(s * 2 + q * 0.13); disc(c, mound[0] - 20 * cs + q * 6, mound[1] - 30 * u * cs, 3 * cs, rgba('#a0763c', 1 - u)); }
        }
        const burst = phase(wx, R1 - 160, R1 + 80);
        if (j === 2 && burst > 0 && burst < 1) for (let q = 0; q < 14; q++) {
          const an = -PI / 2 + (noise(q + 680) - 0.5) * 1.6, d = burst * (120 + 80 * noise(q + 681));
          disc(c, sx + cos(an) * d, y + sin(an) * d + burst * burst * 60, 6 * (1 - burst) + 2, '#8a6430');
        }
      }
      // Smoke vanish: puffs where they were, and where they reappear.
      for (const [t0, dx] of [[22.9, 0], [24.42, X * 0.3]]) {
        const u = phase(s, t0, t0 + 1.1);
        if (u > 0 && u < 1) for (const p of pos) puff(c, p[0] + (t0 > 24 ? 0 : dx), p[1] - 50 * cs, 60 * cs, u, t0 * 3 + p[0]);
      }
      const halfAt = [
        [pos[1][0] - 12 * cs, pos[1][1] - 80 * cs, -0.2 - 0.9 * ease(pos[1][2])],
        [pos[0][0] + 16 * cs, pos[0][1] - 72 * cs, 0.18 + 0.05 * sin(s * 6)]
      ];
      for (let j = 0; j < 2; j++) {
        const [x, y, a] = halfAt[j], fly = rise(s, 40.2, 43.6), tgt = [(j ? 1 : -1) * 90 * bs, -Y * 0.15];
        const p = mix([x, y], tgt, fly);
        place(halves[j], ...p, vz * (1 + 0.8 * fly), a * (1 - fly), vis);
        glow(c, ...p, 60 * bs, '#bfe6ff', 0.25 * vis + 0.6 * fly);
      }

      // The ambush: ships overhead, soldiers down cords, stars thrown at the halves and knocked away.
      const shipIn = rise(s, 25.8, 27.4) * (1 - rise(s, 32.4, 34));
      const sp = [[lerp(X + 400, X * 0.1, shipIn) + 20 * sin(s), -Y * 0.62], [lerp(X + 700, X * 0.6, shipIn), -Y * 0.48]];
      if (shipIn > 0) for (const p of sp) ship(c, ...p, 1.1 * bs, s, shipIn);
      for (let j = 0; j < 3; j++) {
        const drop = rise(s, 27 + j * 0.35, 28.2 + j * 0.3), kt = 29.4 + j * 0.4, knock = max(0, s - kt);
        if (drop <= 0 || knock > 1.6) continue;
        const shipP = sp[j % 2], tx = pos[j === 2 ? 1 : j][0] + 30, top = shipP[1] + 20;
        const y = lerp(top, pos[j === 2 ? 1 : j][1] - 150 * cs, drop) + knock * knock * 900;
        if (knock === 0) line(c, [[shipP[0] - 40, top], [tx, y - 50 * cs]], rgba('#8a7aa0', 0.8), 2);
        person(c, tx + knock * 160, y, 0.9 * bs, { body: '#2a2236', trim: '#120c1c', head: 'helmet', visor: violet, tilt: knock * 4, arms: 0.8, alpha: 1 - phase(knock, 0.8, 1.6) });
        if (knock > 0 && knock < 0.4) { c.save(); c.globalAlpha *= 1 - knock / 0.4; c.beginPath(); c.arc(tx, y - 40 * cs, 70 * cs, -1.2, 0.6); c.lineWidth = 6; c.strokeStyle = white; c.stroke(); c.restore(); }
      }
      for (const sh of shots) {
        const u = phase(s, sh.t, sh.t + 0.6);
        if (u <= 0 || shipIn <= 0) continue;
        const to = halfAt[sh.to], from = sp[sh.from];
        if (u < 1) star(c, ...mix(from, to, u * 0.85), 14 * bs, s * 16);
        else {
          const k2 = phase(s, sh.t + 0.6, sh.t + 1.5), hitP = mix(from, to, 0.85);
          if (k2 < 1) {
            star(c, hitP[0] + k2 * 500, hitP[1] - k2 * 400, 14 * bs * (1 - k2 * 0.5), s * 20);
            glow(c, ...hitP, 50 * bs, '#ffffff', 1 - k2);
            c.save(); c.globalAlpha *= max(0, 1 - k2 * 3); c.beginPath(); c.arc(hitP[0] - 20, hitP[1] + 10, 60 * bs, -2.2, -0.4); c.lineWidth = 5; c.strokeStyle = white; c.stroke(); c.restore();
          }
        }
      }

      // The black tornado, and the three's own wind, turning the other way, that unravels it.
      const tin = rise(s, 32.5, 35), meet = phase(s, 35.2, 36.8), gone = rise(s, 36.9, 38.4);
      const tx = lerp(X + 320, X * 0.42, tin) - meet * X * 0.24;
      if (tin > 0) glow(c, tx, -Y * 0.2, 420 * bs, violet, 0.35 * tin * (1 - gone));
      funnel(c, tx, -Y - 40, base - 40, 260 * bs * (1 + gone), 46 * bs, s, tin * (1 - gone) * 0.95, ['#6a46a0', '#2a1838', '#8a62c0', '#3a2550'], -1);
      const ours = rise(s, 34.6, 36) * (1 - gone), ox = lerp(-X * 0.05, X * 0.1, meet);
      funnel(c, ox, -Y * 0.6, base - 60, 180 * bs * (1 + gone), 34 * bs, s, ours * 0.9, team, 1);
      if (ours > 0) for (let j = 0; j < 3; j++) {
        const p = [pos[j][0], pos[j][1] - 90 * cs], q = [ox, lerp(-Y * 0.4, base - 120, j / 2)];
        line(c, [p, [(p[0] + q[0]) / 2, min(p[1], q[1]) - 60], q], rgba(team[j], 0.7 * ours), 5);
      }
      const clash = gate(s, 36.7, 36.9, 37.2, 38.2);
      if (clash > 0) { glow(c, (tx + ox) / 2, -Y * 0.1, X, white, clash); streaks(c, X, Y, s, 2400, clash, 40, 720); }
      if (gone > 0 && gone < 1) for (let i = 0; i < 30; i++) {
        const an = i * 0.7, d = gone * X * (0.5 + noise(i + 730));
        disc(c, (tx + ox) / 2 + cos(an) * d, -Y * 0.1 + sin(an) * d * 0.6, 4, rgba(i % 2 ? '#5a3a7a' : team[i % 3], 1 - gone));
      }

      // Up and away: the fan spins up again and the wind carries the halves to the bay.
      const R = max(X, Y) * rise(s, 40.4, 44);
      fan(b, 0, -Y * 0.15, R, 0.5 * s + 9 * ramp(s, 40.4, 44), 0.55 * rise(s, 40.4, 42), rise(s, 41, 43));
      const wipe = rise(s, 43.6, 46);
      if (wipe > 0) { streaks(c, X, Y, s, 2600, wipe, 50, 760, '#fff1dc'); box(c, -X, -Y, 2 * X, 2 * Y, rgba(dawn, rise(s, 44.4, 46))); }
      if (s < 1.3) box(c, -X, -Y, 2 * X, 2 * Y, rgba(mist, 1 - rise(s, 0, 1.3)));
    }, () => { for (const p of pieces) p.style.visibility = ''; });
    return job.stop;
  }

  // ---- Act 3: Graduation. The bay becomes the school's courtyard, rebuilt, with its empty rows waiting. The halves
  // lock onto the robot's back and fire one gust; the robot lifts off its heels; a Jakanja general drops in with a
  // giant star and is blown back into the sky; roll call; the hamster nods, the three bow and their medals fly into the
  // key's marks; a shadow bows on the far wall; the fan winds down and the log stamps it. ----
  async function land({ robot }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc, halves = packPair(sc);
    const frame = vector(root.SentaiRobot.render(22), -200, -223, 400, 560);
    const key = vector(root.SentaiKeys.renderKey('hurricaneger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, kz = 0.42, keyAt = [-min(X - 110, 380), -Y + 210], hub = hubOf(...keyAt, kz);
    const floorY = 40 + 337, hallBase = floorY - 150, HW = min(2 * X * 0.86, 1100);
    // On a wide window the three stand to the right of the robot; on a narrow one, in a row below its feet.
    const side = X > 650, s3 = side ? 1.1 : 1.25;
    const three = j => side ? [min(X * 0.58, 480) + (j - 1) * 118, floorY + 40] : [(j - 1) * 150, floorY + 230];
    const hamAt = side ? [-min(X - 90, 470), floorY + 6] : [-(X - 70), floorY + 230];
    const arrive = j => 31.6 + [1.1, 2.4, 1.7][j];
    const genHover = [min(X * 0.45, 380), -150];
    const fanAng = t => 12 * max(0, t - 28.5) - 12 * ramp(t, 36, 40.5);

    await shoot(46000, (b, c, t) => {
      const fadeOut = rise(t, 41.5, 46), show = 1 - fadeOut;
      b.globalAlpha = c.globalAlpha = show;
      const lift = rise(t, 12, 13.2) * (1 - rise(t, 15, 16.5)), blast = gate(t, 19.4, 19.7, 20.4, 21.4);
      const shake = (lift > 0.1 || blast > 0.1) ? sin(t * 60) * 3 : 0;
      const z = lerp(1, m.a / k, fadeOut), x = lerp(0, (m.e + 200 * m.a) / k - X, fadeOut) + shake;
      const y = lerp(40 - 16 * lift, (m.f + 223 * m.d) / k - Y, fadeOut);

      // The rebuilt courtyard: sky, hills, pines, the hall, posts, lanterns and rows of stone markers.
      box(b, -X, -Y, 2 * X, Y + hallBase, fade(b, 0, -Y, 0, hallBase, '#5f9ad0', '#ffe2b8'));
      glow(b, X * 0.3, hallBase - 300, X, '#fff3d0', 0.5);
      mountains(b, X, hallBase - 60, '#7d93b4');
      for (const d of sides) { pine(b, d * (X - 50), hallBase + 10, 320, '#2f5a44'); pine(b, d * (X - 200), hallBase, 240, '#3a6a50'); }
      ground(b, X, Y, hallBase, stone, stoneDark);
      hall(b, 0, hallBase, HW, 260);
      for (let r = 0; r < 3; r++) for (let q = -5; q <= 5; q++) {
        const yy = lerp(hallBase + 70, floorY + 120, r / 2), xx = q * lerp(70, 120, r / 2);
        b.beginPath(); b.ellipse(xx, yy, 12 + r * 4, 4 + r * 1.5, 0, 0, tau); b.fillStyle = 'rgba(120,100,70,0.35)'; b.fill();
      }
      for (const d of sides) {
        post(b, d * X * 0.66, hallBase + 90, 1); post(b, d * X * 0.86, hallBase + 170, 1.2);
        lantern(b, d * min(X * 0.46, 420), floorY - 20, 1.3, 0.6 + 0.3 * sin(t * 7 + d));
      }
      // The bow from afar: a shadow on the hall's front, then gone.
      const shadowOn = gate(t, 33.6, 34.4, 35.4, 36.2);
      if (shadowOn > 0) person(b, min(X * 0.62, HW * 0.38), hallBase - 16, 1.4, { body: '#120e14', trim: '#120e14', head: 'back', alpha: 0.55 * shadowOn, bow: 0.6 * gate(t, 34.4, 34.8, 35.1, 35.5) });
      // The fan behind the key, winding down.
      fan(b, ...hub, 210, fanAng(t), 0.5 * rise(t, 28.5, 30) * (1 - rise(t, 40, 42)), 1 - rise(t, 36, 40));
      // Thruster flames, behind the robot.
      const jet = max(rise(t, 9.2, 9.6) * (1 - rise(t, 10.4, 11.4)), lift, blast * 1.4);
      if (jet > 0) for (const d of sides) {
        const p = [x + d * 132 * z, y + 15 * z], len = (90 + 60 * jet + 20 * sin(t * 40 + d)) * z;
        poly(b, [[p[0] - 22 * z, p[1]], [p[0] + 22 * z, p[1]], [p[0] + d * 10 * z, p[1] + len]], fade(b, p[0], p[1], p[0], p[1] + len, rgba('#ffffff', jet), rgba('#7fd0ff', 0)));
        glow(b, ...p, 80 * z, '#bfe6ff', jet);
      }

      // The halves blow in, hover behind the shoulders, then lock on.
      const slot = rise(t, 7.6, 9.2);
      sides.forEach((d, j) => {
        const into = [x + d * 107 * z, y - 76 * z], hover = [into[0] + d * 150 * z, into[1] - 30 * z + 12 * sin(t * 2 + j)];
        let p = curve([d * (X + 220), -Y * 0.4], [d * X * 0.4, -Y * 0.6], hover, rise(t, 0.6, 5.6));
        p = mix(p, into, slot);
        place(halves[j], ...p, lerp(1.2, 1, slot) * z, (1 - slot) * 0.14 * d * sin(t * 1.5), show * rise(t, 0.4, 1.2));
      });
      place(frame, x, y, z, 0, show);

      // The gust when the pack locks: a wave from the robot to the walls.
      const gust = phase(t, 9.2, 11.2);
      if (gust > 0 && gust < 1) {
        for (const q of [0, 0.12]) {
          const u = clamp(gust - q, 0, 1);
          ring(c, x, y - 76 * z, 80 + u * hypot(X, Y) * 1.2, rgba(white, 0.5 * (1 - u)), 24 * (1 - u) + 2);
        }
        streaks(c, X, Y, t, 2200, 1 - gust, 40, 800);
      }
      leaves(c, X, 40 * t + 600 * ramp(t, 9.2, 10) + 300 * ramp(t, 19.5, 20.3), 0.8 * (1 - rise(t, 30, 32)), 18, 820, -Y * 0.2, floorY + 80);
      // Dust rolls out from the robot's heels to the walls as it lifts.
      const dust = phase(t, 12.2, 14.6);
      if (dust > 0 && dust < 1) {
        c.beginPath(); c.ellipse(x, floorY, dust * (X + 300), dust * 80, 0, 0, tau); c.lineWidth = 30 * (1 - dust); c.strokeStyle = rgba('#d8c6a2', 0.7 * (1 - dust)); c.stroke();
        for (let i = 0; i < 20; i++) glow(c, x + (noise(i + 840) - 0.5) * 2 * dust * (X + 200), floorY - 10, 90, '#d8c6a2', 0.5 * (1 - dust));
      }

      // The last strike: a general with a giant star drops in, and the thruster blast sends him back up.
      if (t > 15.6 && t < 23.4) {
        const drop = rise(t, 15.8, 17.4), fly = max(0, t - 19.8);
        const gp = [genHover[0] + fly * 420, lerp(-Y - 260, genHover[1], drop) - fly * fly * 380];
        const spin = t * (3 + 10 * rise(t, 17.4, 19.4));
        if (fly < 2.6) {
          person(c, gp[0], gp[1], 1.7, { body: '#2a1f36', trim: '#5a3a7a', head: 'demon', arms: 1, tilt: fly * 3 });
          const sp = [gp[0] + 10, gp[1] - 230 + fly * 40];
          glow(c, ...sp, 140, violet, 0.5 + 0.5 * rise(t, 17.4, 19.4));
          star(c, ...sp, 90, spin, '#3a3346');
        }
        const tw = gate(t, 21.6, 21.9, 22.4, 23.2);
        if (tw > 0) { const tp = [X * 0.25, -Y + 70]; glow(c, ...tp, 50, white, tw); line(c, [[tp[0] - 30 * tw, tp[1]], [tp[0] + 30 * tw, tp[1]]], white, 2); line(c, [[tp[0], tp[1] - 30 * tw], [tp[0], tp[1] + 30 * tw]], white, 2); }
      }
      if (blast > 0) {
        const u = phase(t, 19.4, 21.2);
        ring(c, x, y - 76 * z, 60 + u * hypot(X, Y) * 1.3, rgba(white, (1 - u) * 0.8), 14);
        poly(c, [[x + 100, y - 140], [x + 140, y - 40], [genHover[0] + 300, genHover[1] - 400], [genHover[0] + 100, genHover[1] - 420]], rgba('#dff4ff', 0.35 * blast));
      }

      // The three: roll call, then the bow.
      for (let j = 0; j < 3; j++) {
        const p = three(j), on = rise(t, 1 + j * 0.3, 2.4 + j * 0.3);
        const call = [23.3, 24.4, 24.9][j], burst = gate(t, call, call + 0.3, 26.2, 27.4) + 0.6 * gate(t, 26.4, 26.8, 28, 29);
        element(c, kinds[j], p[0], p[1], s3 * 1.6, burst, t);
        const arms = gate(t, call - 0.2, call + 0.2, 28.4, 29.2);
        const bow = 0.55 * gate(t, 30, 30.6, 31.4, 32);
        person(c, p[0], p[1], s3, { body: team[j], trim: '#15161c', head: 'helmet', suit: 1, arms, bow, alpha: on });
      }
      const callout = gate(t, 26.6, 27, 28.4, 29);
      if (callout > 0) { c.save(); c.globalAlpha *= callout * show; label(c, side ? three(1)[0] : 0, side ? floorY - 230 : floorY + 30, 'HURRICANEGER!', wide ? 56 : 60, white); c.restore(); }

      // The headmaster, a hamster on a stone, nods; the medals fly into the key's marks.
      box(c, hamAt[0] - 30, hamAt[1], 60, 40, '#a89a82');
      hamster(c, ...hamAt, 1.5, t, 0, 0.9 * sin(phase(t, 29.5, 31) * tau * 2) * gate(t, 29.5, 29.7, 30.8, 31));
      const kOn = rise(t, 28.5, 30) * show;
      place(key, ...keyAt, kz, 0, kOn);
      for (let j = 0; j < 3; j++) {
        const from = [three(j)[0], three(j)[1] - 60 * s3], to = markAt(...keyAt, kz, j), u = phase(t, arrive(j) - 1.5, arrive(j));
        if (u > 0 && u < 1) {
          const p = curve(from, [(from[0] + to[0]) / 2, min(from[1], to[1]) - 220], to, ease(u));
          glow(c, ...p, 40, team[j], 0.9); disc(c, ...p, 10 * (1 - u * 0.6), '#ffd36a'); ring(c, ...p, 10 * (1 - u * 0.6), team[j], 3);
        }
        const lit = rise(t, arrive(j), arrive(j) + 0.3) * show;
        if (lit > 0) {
          const fl = gate(t, arrive(j), arrive(j) + 0.1, arrive(j) + 0.3, arrive(j) + 1);
          glow(c, ...markAt(...keyAt, kz, j), 18 + 50 * fl, team[j], lit);
        }
      }
      const flare = gate(t, 34.1, 34.4, 35, 37);
      if (flare > 0) glow(c, ...hub, 160, orange, flare);

      // The wind settles: leaves drift down, and the log stamps the graduation.
      const settle = rise(t, 36, 37);
      if (settle > 0) for (let i = 0; i < 30; i++) {
        const u = phase(t, 36 + noise(i + 860) * 2.5, 40 + noise(i + 861) * 3);
        if (u <= 0 || u >= 1) continue;
        const px = (noise(i + 862) - 0.5) * 2 * X + 40 * sin(u * 9 + i), py = lerp(-Y - 30, floorY + 90, u);
        c.save(); c.translate(px, py); c.rotate(u * 8 + i); c.beginPath(); c.ellipse(0, 0, 8, 3.6, 0, 0, tau); c.fillStyle = leafC[i % 4]; c.fill(); c.restore();
      }
      const stamp = rise(t, 39.2, 39.5);
      if (stamp > 0) {
        const sp = [keyAt[0] + 210, keyAt[1] + 40], sz = lerp(1.8, 1, stamp);
        c.save(); c.globalAlpha *= stamp; c.translate(...sp); c.rotate(-0.12); c.scale(sz, sz);
        box(c, -100, -32, 200, 64, rgba('#c8322a', 0.85)); c.lineWidth = 4; c.strokeStyle = '#fff1e6'; c.strokeRect(-92, -25, 184, 50);
        label(c, 0, 9, 'GRADUATED', 26, '#fff1e6');
        c.restore();
      }
      if (t < 2.2) box(c, -X, -Y, 2 * X, 2 * Y, rgba(dawn, 1 - rise(t, 0, 2.2)));
    }).finished;
  }

  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight = { duration: 40000, wake: false, trail, land };
  themes.hurricaneger = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
