// Abaranger (2003) — Two Earths. Premise only: sixty-five million years ago a meteor split the Earth into two worlds,
// Dino Earth and the Earth we know, and the Evoliens came with it. Now they cross over in a ship shaped like an
// anomalocaris, with three dinosaurs under their control, and three people with Dino Guts answer the call; the
// Dino Brace pairs each with a partner (Tyranno red, Tricera blue, Ptera yellow). A heartbeat runs through all three
// acts, out of the key's frill. Act 1 is the split: the meteor head-on, a mirrored seam, Dino Earth on the left and
// noon Tokyo on the right, a keyhole portal turned by the key, the ship, the freeing of the three. Act 2 races the two
// heel jets down both worlds at once, one each side of the seam, until they cross over. Act 3 is the bay, half and
// half, where the jets lock on and the partners roar the ship back through the gate. Others are only hinted, with no
// colour or identity: a cloaked traveller out of the seam, a grey shape on a far ridge, a pale figure on a rooftop.
// Built for depth (Hurricaneger is the template): mirrored parallax worlds, a perspective chase with a banking camera,
// three-stop gradients with rim light, and hundreds of particles.
(function (root) {
  'use strict';
  const { themes, svgEl, pageLayer, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, mix, polar, line, poly, disc, fade, glow,
    theatre, pose, box, ring, label, path, ease, frac, rgba, light, deep, curve, ramp, streaks, puffs, ribbon } = root.SentaiKeyTurnKit.canvas;
  const { sin, cos, PI, min, max, floor, hypot, abs, pow, atan2 } = Math;
  const sides = [-1, 1];

  const red = '#e8382f', blue = '#2a7ee6', yellow = '#f4c531', white = '#ffffff';
  const team = [blue, red, yellow];             // the key's three marks, left to right; red takes the middle
  const kinds = ['tricera', 'tyranno', 'ptera'];
  const mint = '#88d992', jade = '#2f8a6e', frillC = '#88523f', ivory = '#f3ecd6';
  const evo = '#e0306a', evoDeep = '#3a0f24', evoGlow = '#ff6fa0', stone = '#2a2230';
  const markAt = (x, y, z, i) => [x + z * (i - 1) * 22, y + z * 82];
  const hubOf = (x, y, z) => [x, y + z * 20];

  // ---- The heartbeat. Dino Guts sound as a lub-dub; rings leave the frill on every beat. ----
  const beatAt = (t, per, at = 0) => { const p = frac((t - at) / per) * per; return pow(max(0, 1 - p / 0.16), 2) + 0.7 * pow(max(0, 1 - abs(p - 0.26) / 0.13), 2); };
  function pulses(c, x, y, t, per, col, a, reach, n = 3, w = 6, at = 0) {
    if (a <= 0) return;
    const last = floor((t - at) / per);
    for (let q = 0; q < n; q++) {
      for (const off of [0, 0.26]) {
        const age = t - (at + (last - q) * per + off), u = age / (per * n * 0.8);
        if (age < 0 || u >= 1) continue;
        const r = 30 + ease(min(1, u * 1.4)) * reach;
        ring(c, x, y, r, rgba(col, a * (1 - u) * (off ? 0.55 : 0.9)), w * (1 - u) + 1.5);
        if (!off) ring(c, x, y, r * 0.96, rgba(white, a * (1 - u) * 0.4), 1.5);
      }
    }
  }

  // ---- The seam between the two Earths: a jagged split from sky to ground, and a clip for each side of it. ----
  function seamPts(sx, Y, t, open) {
    const pts = [];
    for (let i = 0; i <= 28; i++) pts.push([sx + (noise(i + 700) - 0.5) * 44 * open + sin(t * 2.4 + i * 0.9) * 4 * open, lerp(-Y * 1.5, Y * 1.5, i / 28)]);
    return pts;
  }
  function half(c, pts, d, X, Y, draw) {
    c.save(); c.beginPath();
    for (const p of pts) c.lineTo(...p);
    c.lineTo(d * X * 4, Y * 1.5); c.lineTo(d * X * 4, -Y * 1.5); c.closePath(); c.clip();
    draw(); c.restore();
  }
  function seamGlow(c, pts, a, t) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a;
    line(c, pts, rgba(mint, 0.18), 70); line(c, pts, rgba(mint, 0.4), 22); line(c, pts, rgba('#e8fff0', 0.9), 5); line(c, pts, white, 1.6);
    for (let i = 0; i < 40; i++) {
      const p = pts[1 + floor(noise(i + 720) * (pts.length - 2))], u = frac(noise(i + 721) + t * (0.4 + 0.5 * noise(i + 722))), d = noise(i + 723) > 0.5 ? 1 : -1;
      disc(c, p[0] + d * 70 * u, p[1] - 40 * u + 20 * sin(i + t), 2.6 * (1 - u), i % 3 ? '#e8fff0' : '#c9b8ff');
    }
    c.restore();
  }

  // ---- The two worlds, laid out as mirror images: a mesa on the left stands where a tower stands on the right. ----
  function worlds(X, Y) {
    const span = X * 1.6;
    const slots = n => Array.from({ length: n }, (_, i) => 60 + span * (i + 0.15 + 0.7 * noise(i * 7 + n)) / n);
    const far = slots(14), midL = slots(9), near = slots(5);
    const herd = Array.from({ length: 11 }, (_, i) => ({ x: lerp(80, span * 0.95, noise(i + 760)), s: 0.22 + 0.16 * noise(i + 761), ph: noise(i + 762) * tau, sp: 0.6 + 0.5 * noise(i + 763) }));
    const tufts = Array.from({ length: 34 }, (_, i) => [lerp(40, span * 1.1, noise(i + 770)), noise(i + 771), 0.6 + 0.8 * noise(i + 772)]);
    const spores = Array.from({ length: 90 }, (_, i) => [noise(i + 780), noise(i + 781), noise(i + 782)]);
    const birds = Array.from({ length: 9 }, (_, i) => [noise(i + 790), noise(i + 791)]);

    function dino(c, t, hy, o) {
      const cam = o.cam ?? 1, drift = o.drift ?? 0, x0 = -1;            // left of the seam: positions run leftwards
      box(c, -X * 4, -Y * 1.5, X * 8, hy + Y * 1.5 + 4, fade(c, 0, -Y, 0, hy, '#07131c', '#0f3a3e', '#2a7a6a', '#bfe8c8'));
      // Aurora curtains, two moons, stars.
      for (let i = 0; i < 70; i++) disc(c, x0 * span * noise(i + 800), lerp(-Y, hy - 120, noise(i + 801)), 0.8 + noise(i + 802), rgba(white, 0.3 + 0.3 * sin(t * 2 + i)));
      const moon = (mx, my, r, col) => { glow(c, mx, my, r * 4, col, 0.45); disc(c, mx, my, r, fade(c, mx - r, my - r, mx + r, my + r, '#ffffff', col, deep(col, 0.4))); disc(c, mx + r * 0.25, my - r * 0.1, r * 0.82, rgba('#0f3a3e', 0.35)); };
      moon(-X * 0.62 - drift * 20, -Y * 0.72, 34, '#d8f5e0'); moon(-X * 0.3 - drift * 10, -Y * 0.84, 16, '#e8d8ff');
      for (let b = 0; b < 3; b++) {
        const base = -Y * (0.66 - b * 0.12), amp = 40 + 20 * b, col = [mint, '#7affd0', '#b89aff'][b];
        for (let i = 0; i < 46; i++) {
          const u = i / 45, x = -span * u, y = base + sin(u * 7 + t * 0.4 + b) * amp + sin(u * 17 + t * 0.9) * 10, h = (90 + 70 * noise(i + b * 50 + 810)) * (0.7 + 0.3 * sin(t * 1.3 + i * 0.6 + b));
          line(c, [[x, y], [x + 6, y + h]], rgba(col, 0.1 + 0.08 * sin(t + i)), 14);
          line(c, [[x, y], [x + 3, y + h * 0.5]], rgba(white, 0.07), 3);
        }
      }
      // Far mesas, then a nearer row, each lit on its seam-facing edge.
      const mesa = (mx, h, w, top, bot, rim, seed) => {
        const pts = [[mx - w, hy + 4], [mx - w * 0.72, hy - h * 0.9], [mx - w * 0.5, hy - h], [mx + w * 0.42, hy - h * (0.96 + 0.06 * noise(seed))], [mx + w * 0.7, hy - h * 0.8], [mx + w, hy + 4]];
        poly(c, pts, fade(c, mx, hy - h, mx, hy, top, bot));
        poly(c, [pts[3], pts[4], pts[5], [mx + w * 0.5, hy + 4]], rgba(rim, 0.22));
        line(c, [pts[1], pts[2], pts[3]], rgba(rim, 0.8), 2.5);
        for (let i = 0; i < 3; i++) { const yy = hy - h * (0.3 + 0.2 * i); line(c, [[mx - w * (0.8 - i * 0.05), yy], [mx + w * (0.85 - i * 0.05), yy + 4]], rgba(deep(bot, 0.5), 0.4), 2); }
      };
      far.forEach((d, i) => mesa(x0 * d * cam - drift * 30, (60 + 90 * noise(i + 830)) * cam, (40 + 40 * noise(i + 831)) * cam, '#3d7a74', '#1d4648', '#bfffe0', i));
      // The plain, a lake catching the aurora, the herd walking left to right.
      box(c, -X * 4, hy, X * 8, Y * 1.6, fade(c, 0, hy, 0, Y, '#4f8a5a', '#2c5a3c', '#183424'));
      c.beginPath(); c.ellipse(-X * 0.55 * cam, hy + 40 * cam, 260 * cam, 22 * cam, 0, 0, tau); c.fillStyle = fade(c, 0, hy + 20, 0, hy + 60, '#bfe8c8', '#2a7a6a'); c.fill();
      for (let i = 0; i < 5; i++) line(c, [[-X * 0.55 * cam - 200 + i * 80, hy + 36 * cam], [-X * 0.55 * cam - 150 + i * 80, hy + 36 * cam]], rgba(white, 0.35), 2);
      // Rolling hills in two hazed layers, and a few sandstone buttes standing out of them.
      [['#5f9a7a', '#3a6a50', 0.05, 860], ['#4a8a5e', '#2a5a3a', 0.0, 880]].forEach(([top, bot, lift, seed], li) => {
        c.beginPath(); c.moveTo(-X * 4, hy + 40);
        for (let i = 0; i <= 24; i++) c.lineTo(-span * 1.2 * i / 24 - drift * 50 * (li + 1), hy + 14 + li * 26 - Y * lift - (30 + 30 * li) * noise(i + seed) - 18 * sin(i * 1.1 + li));
        c.lineTo(0, hy + 40); c.closePath(); c.fillStyle = fade(c, 0, hy - 60, 0, hy + 40, top, bot); c.fill();
      });
      midL.slice(0, 4).forEach((d, i) => {
        const bx = x0 * d * cam * 1.15 - drift * 60, h = (120 + 170 * noise(i + 840)) * cam, w = (60 + 40 * noise(i + 841)) * cam, base = hy + 30 * cam;
        const pts = [[bx - w * 1.5, base], [bx - w * 0.9, base - h * 0.5], [bx - w * 0.7, base - h * 0.92], [bx - w * 0.3, base - h], [bx + w * 0.4, base - h * 0.97], [bx + w * 0.62, base - h * 0.86], [bx + w * 0.95, base - h * 0.42], [bx + w * 1.5, base]];
        poly(c, pts, fade(c, bx - w, base - h, bx + w, base, '#4a6a5a', '#7a6a58', '#3a2e2a'));
        poly(c, [pts[4], pts[5], pts[6], pts[7], [bx + w * 0.5, base]], fade(c, bx, base - h, bx + w, base, rgba('#e8ffe0', 0.45), rgba('#bfe8c8', 0.12)));
        for (let q = 1; q < 5; q++) { const yy = base - h * (0.9 - q * 0.17); line(c, [[bx - w * (0.75 + q * 0.12), yy], [bx + w * (0.65 + q * 0.12), yy + 4]], rgba(q % 2 ? '#e8d8c0' : '#2a2020', 0.22), 2.5); }
        line(c, pts.slice(2, 7), rgba('#e8fff0', 0.75), 2.5);
        glow(c, bx, base, w * 3, '#bfe8c8', 0.25);
      });
      for (const h of herd) {
        const hx = x0 * ((h.x + t * 14 * h.sp) % (span * 1.05)) * cam - drift * 90, s = h.s * cam;
        sauropod(c, hx, hy + 30 * cam + 40 * h.s * cam, s, t * h.sp + h.ph);
      }
      // Near grass and boulders, and spores floating in the light.
      for (const [d, v, s] of tufts) {
        const gx = x0 * d * cam * 1.25 - drift * 140, gy = hy + (60 + 260 * v) * cam, sz = s * (0.6 + v) * cam;
        for (let q = 0; q < 5; q++) { const a = -PI / 2 + (q - 2) * 0.28 + 0.12 * sin(t * 1.4 + d + q); line(c, [[gx + q * 4 * sz, gy], polar(gx + q * 4 * sz, gy, a, 46 * sz)], q % 2 ? '#7ac08a' : '#4f9a64', 3 * sz); }
      }
      for (const [u, v, w] of spores) {
        const px = -span * u + sin(t * 0.5 + w * 9) * 30, py = lerp(-Y * 0.3, hy + 200, v) - frac(t * 0.03 * (0.5 + w) + w) * 160;
        disc(c, px, py, 1 + 2.2 * w, rgba(w > 0.6 ? '#e8fff0' : mint, 0.5 + 0.4 * sin(t * 3 + w * 20)));
      }
    }

    function tokyo(c, t, hy, o) {
      const cam = o.cam ?? 1, drift = o.drift ?? 0, shake = o.shake ?? 0, vx = o.vx ?? 0;
      box(c, -X * 4, -Y * 1.5, X * 8, hy + Y * 1.5 + 4, fade(c, 0, -Y, 0, hy, '#2a6ed0', '#6aaaf0', '#cfe6ff', '#f4f6fa'));
      const sun = [X * 0.55, -Y * 0.78];
      glow(c, ...sun, X * 0.7, '#fff6d8', 0.7); disc(c, ...sun, 40, '#fffdf2');
      for (let i = 0; i < 6; i++) { const cx = (X * 0.2 + span * noise(i + 850)) - drift * 20 + frac(t * 0.004 + noise(i + 851)) * 60, cy = -Y * (0.4 + 0.45 * noise(i + 852)); cloudlet(c, cx, cy, 0.5 + 0.6 * noise(i + 853)); }
      for (const [u, v] of birds) { const bx = X * 0.1 + span * frac(u + t * 0.02), by = -Y * 0.5 + v * 160 + sin(t * 3 + u * 9) * 6; line(c, [[bx - 7, by - 3], [bx, by], [bx + 7, by - 3]], 'rgba(40,60,90,0.6)', 1.6); }
      const layer = (list, mult, hBase, hVar, wBase, top, bot, winA, seed, down = 0) => list.forEach((d, i) => {
        const tx = d * cam * mult - drift * 40 * mult, h = (hBase + hVar * noise(i + seed)) * cam, w = (wBase + 30 * noise(i + seed + 1)) * cam;
        const sh = shake * sin(t * 40 + i) * (i % 2 ? 1 : -1) * mult;
        tower(c, tx + sh, hy + (6 + down) * cam, w, h, top, bot, winA, vx, i + seed, t);
      });
      layer(far, 1, 120, 200, 30, '#9fbad8', '#c8d8ea', 0.25, 860);
      box(c, -X * 4, hy, X * 8, Y * 1.6, fade(c, 0, hy, 0, Y, '#a8b0bc', '#6a7280', '#3a404c'));
      // Pavement in perspective from the seam: tile lines, kerbs, a road with lane marks and a crossing.
      for (let i = 1; i < 16; i++) line(c, [[vx, hy], [vx + i * 160 * cam, Y * 1.3]], rgba('#e8eef6', 0.08 + 0.04 * (i % 2)), 1.5);
      for (let r = 1; r < 14; r++) { const yy = hy + Y * 1.3 * pow(r / 14, 2.2); line(c, [[vx, yy], [X * 3, yy]], rgba('#2a3040', 0.12), 1 + r * 0.15); }
      poly(c, [[vx + 6, hy], [vx + 60, hy], [vx + 900 * cam, Y * 1.3], [vx + 120 * cam, Y * 1.3]], fade(c, 0, hy, 0, Y, '#7a828e', '#4a505c', '#2a2e38'));
      for (const e of [6, 60]) line(c, [[vx + e, hy], [vx + (e === 6 ? 120 : 900) * cam, Y * 1.3]], rgba('#f4f6fa', 0.5), 3);
      for (let i = 0; i < 10; i++) { const u = frac(i / 10 + t * 0.05), uu = pow(u, 2.2), y = hy + uu * Y * 1.3, xm = vx + 33 + uu * 480 * cam; line(c, [[xm, y], [xm + 30 * uu, y + 60 * uu]], rgba('#ffe9a0', 0.75), 2 + 8 * uu); }
      { const y0 = hy + Y * 0.3, f = (y0 - hy) / (Y * 1.3 - hy), xl = vx + 6 + (120 * cam - 6) * f, xr = vx + 60 + (900 * cam - 60) * f, n = 9, bw = (xr - xl) / (2 * n);
        for (let q = 0; q < n; q++) poly(c, [[xl + (2 * q + 0.5) * bw, y0], [xl + (2 * q + 1.5) * bw, y0], [xl + (2 * q + 1.5) * bw * 1.08, y0 + 30 * cam], [xl + (2 * q + 0.5) * bw * 1.08, y0 + 30 * cam]], rgba('#f4f6fa', 0.6)); }
      layer(midL, 1.15, 220, 230, 50, '#6a86a8', '#8aa0bc', 0.5, 870, 30);
      if (o.mid) o.mid(c);
      layer(near.map(d => d + 120), 1.35, 420, 260, 90, '#3a4a64', '#5a6a84', 0.75, 880, 110);
    }
    return { dino, tokyo };
  }
  function cloudlet(c, x, y, s) {
    for (let j = 0; j < 7; j++) { const rr = (22 + 34 * noise(j + 870)) * s, xx = x + (j - 3) * 34 * s, yy = y - rr * 0.5; disc(c, xx, yy, rr, fade(c, xx, yy - rr, xx, yy + rr, '#ffffff', '#dfeaf8')); }
  }
  // A tower as a box in perspective: a front face, a side face turned toward the vanishing point, window bands, a lit
  // roof edge and a few glints.
  function tower(c, x, base, w, h, top, bot, winA, vx, seed, t) {
    const toward = x > vx ? -1 : 1, dep = min(w * 0.6, abs(x - vx) * 0.12), fx0 = x - w / 2, fx1 = x + w / 2, sideX = toward < 0 ? fx0 : fx1;
    poly(c, [[sideX, base], [sideX, base - h], [sideX + toward * dep, base - h - dep * 0.25], [sideX + toward * dep, base]], fade(c, sideX, base - h, sideX, base, deep(top, 0.25), deep(bot, 0.45)));
    box(c, fx0, base - h, w, h, fade(c, fx0, 0, fx1, 0, light(top, 0.25), top, deep(bot, 0.2)));
    const rows = floor(h / 18);
    for (let r = 1; r < rows; r++) { const yy = base - h + r * 18; line(c, [[fx0 + 3, yy], [fx1 - 3, yy]], rgba(r % 3 ? '#e8f2ff' : '#ffe9b0', winA * (0.3 + 0.25 * noise(r + seed))), 6); }
    line(c, [[fx0, base - h], [fx1, base - h]], rgba(white, 0.8), 2.5);
    line(c, [[toward < 0 ? fx1 : fx0, base - h], [toward < 0 ? fx1 : fx0, base]], rgba(white, 0.35), 2);
    if (noise(seed + 3) > 0.5) { line(c, [[x, base - h], [x, base - h - 40]], '#4a5a70', 2); disc(c, x, base - h - 40, 3, rgba('#ff5a5a', 0.6 + 0.4 * sin(t * 4 + seed))); }
    const gl = gate(frac(t * 0.07 + noise(seed + 4)), 0, 0.05, 0.08, 0.14);
    if (gl > 0) glow(c, fx0 + w * 0.3, base - h * 0.7, w * 1.2, white, gl * 0.7);
  }
  function sauropod(c, x, base, s, ph) {
    pose(c, x, base, s);
    const col = '#1f4a3e';
    for (let l = 0; l < 4; l++) { const lx = [-60, -30, 50, 80][l], sw = sin(ph * 2 + l * PI / 2) * 14; line(c, [[lx, -60], [lx + sw, 0]], l % 2 ? deep(col, 0.3) : col, 26); }
    path(c, 'M-200 -80 Q-120 -150 0 -140 Q80 -138 110 -110 Q160 -200 230 -290 Q250 -305 262 -296 Q256 -280 236 -270 Q180 -170 140 -60 Q60 -40 -40 -50 Q-140 -55 -200 -80Z', fade(c, 0, -300, 0, -40, '#4f8a74', col, deep(col, 0.4)));
    path(c, 'M-120 -146 Q0 -150 110 -112 Q160 -200 230 -290', null, rgba('#d8ffe8', 0.6), 4);
    c.restore();
  }

  // ---- The Evoliens' ship, an anomalocaris: segmented body, waving side flaps, two curled grasping arms, a fan tail. ----
  function anomalo(c, x, y, s, t, a, face = 1) {
    if (a <= 0 || s <= 0.01) return;
    pose(c, x, y, s); c.scale(face, 1); c.globalAlpha *= a;
    glow(c, 0, 30, 520, evo, 0.35);
    const segs = 12;
    for (const pass of [0, 1]) for (let i = 0; i < segs; i++) {
      const u = i / (segs - 1), sx = lerp(-300, 240, u), w = 70 * sin(0.25 + u * 2.6) + 18, wave = sin(t * 3 - u * 7) * 26;
      const fin = [[sx - 28, 0], [sx + 28, 0], [sx + 10, (pass ? 1 : -1) * (w + 50 + wave)]];
      if (pass === 0) poly(c, fin.map(p => [p[0], p[1] * 0.5 - 10]), fade(c, sx, -w - 60, sx, 0, rgba(evoGlow, 0.45), rgba(evo, 0.25), rgba(evoDeep, 0.6)), rgba(evoGlow, 0.6), 1.5);
      else poly(c, fin.map(p => [p[0], p[1] * 0.7 + 10]), fade(c, sx, 0, sx, w + 80, rgba(evoDeep, 0.85), rgba(evo, 0.5), rgba(evoGlow, 0.2)), rgba(evoGlow, 0.7), 1.5);
    }
    for (let i = segs - 1; i >= 0; i--) {
      const u = i / (segs - 1), sx = lerp(-300, 240, u), w = 70 * sin(0.25 + u * 2.6) + 18;
      c.beginPath(); c.ellipse(sx, 0, 34, w, 0, 0, tau);
      c.fillStyle = fade(c, sx, -w, sx, w, '#8a5a78', stone, '#0c0610'); c.fill();
      c.lineWidth = 2; c.strokeStyle = rgba(evoGlow, 0.55); c.stroke();
      c.beginPath(); c.ellipse(sx, -w * 0.35, 20, w * 0.4, 0, PI * 1.1, PI * 1.9); c.strokeStyle = rgba(white, 0.3); c.lineWidth = 3; c.stroke();
      if (i % 2) { const fl = 0.6 + 0.4 * sin(t * 5 + i); glow(c, sx, w * 0.6, 22, evo, fl); disc(c, sx, w * 0.6, 3.5, '#ffd0e0'); }
    }
    // Tail fan.
    for (let k = -1; k <= 1; k++) poly(c, [[-300, 0], [-420, k * 70 - 20 + 10 * sin(t * 3 + k)], [-440, k * 70 + 20 + 10 * sin(t * 3 + k)]], fade(c, -300, 0, -440, 0, '#6a3a58', stone, rgba(evo, 0.7)), rgba(evoGlow, 0.7), 2);
    // Two curled grasping arms at the head, segmented with spines.
    for (const d of sides) {
      let p = [270, d * 30], an = d * 0.2;
      for (let j = 0; j < 9; j++) {
        an += d * (0.32 + 0.06 * sin(t * 2.4 + j * 0.5));
        const q = polar(...p, an, 26 - j * 1.6), w = 13 - j;
        line(c, [p, q], '#5a3448', w + 4); line(c, [p, q], fade(c, ...p, ...q, '#9a6a88', '#3a2030'), w);
        line(c, [mix(p, q, 0.5), polar(...mix(p, q, 0.5), an + d * PI / 2, 12 - j)], rgba(evoGlow, 0.8), 2);
        p = q;
      }
    }
    // Eyes on short stalks.
    for (const d of sides) { const e = [250, d * 46]; line(c, [[236, d * 26], e], '#4a2a3a', 7); const fl = 0.7 + 0.3 * sin(t * 6 + d); glow(c, ...e, 40, evo, fl); disc(c, ...e, 9, fade(c, e[0], e[1] - 9, e[0], e[1] + 9, '#ffd0e0', evo, '#600020')); }
    c.restore();
  }

  // ---- The three partners. Each faces +x with its feet at (0, 0); o.free runs 0 to 1 from controlled to free. ----
  const dinoCol = { tyranno: red, tricera: blue, ptera: yellow };
  function spikes(c, pts, a, t) {
    if (a <= 0) return;
    for (const [px, py, h, an] of pts) {
      const tip = polar(px, py, an, h * a), l = polar(px, py, an - PI / 2, 9), r = polar(px, py, an + PI / 2, 9);
      glow(c, ...tip, 30, evo, 0.6 * a);
      poly(c, [l, tip, r], fade(c, ...l, ...r, '#ffd0e0', evo, evoDeep), rgba(evoGlow, a), 1.5);
    }
  }
  function eye(c, x, y, r, free, t) {
    const col = tint(evo, '#ffe680', free);
    glow(c, x, y, r * 5, col, 0.7);
    disc(c, x, y, r, col); disc(c, x + r * 0.3, y - r * 0.3, r * 0.35, white);
  }
  function tyranno(c, x, y, s, t, o = {}) {
    const free = o.free ?? 1, col = tint('#4a2c3a', red, free), jaw = o.jaw ?? 0, step = o.step ?? 0, face = o.face ?? 1;
    pose(c, x, y, s); c.scale(face, 1); c.globalAlpha *= o.alpha ?? 1;
    const leg = (lx, ph, shade) => {
      const fx = lx + sin(ph) * 46, lift = max(0, cos(ph)) * 20;
      c.beginPath(); c.ellipse(lx, -175, 48, 66, 0.25, 0, tau); c.fillStyle = fade(c, lx, -240, lx, -90, light(shade, 0.15), shade, deep(shade, 0.4)); c.fill();
      line(c, [[lx + 6, -130], [lx + 24 + (fx - lx) * 0.5, -62 - lift], [fx, -12 - lift]], deep(shade, 0.2), 30); line(c, [[lx + 14, -126], [lx + 30 + (fx - lx) * 0.5, -64 - lift]], rgba(light(shade, 0.5), 0.5), 4);
      poly(c, [[fx - 34, -lift], [fx + 46, -lift], [fx + 22, -26 - lift], [fx - 20, -26 - lift]], deep(shade, 0.3));
    };
    leg(-30, step + PI, deep(col, 0.35));
    const jy = jaw * 30;
    const body = `M-310 -140 Q-190 -200 -70 -215 Q10 -255 80 -250 Q112 -256 124 -290 L132 -332 Q196 -350 240 -324 L246 -298 L178 -294 L242 ${-282 + jy} L236 ${-268 + jy} Q176 ${-258 + jy * 0.5} 142 -248 Q122 -208 96 -180 Q60 -138 0 -128 Q-60 -122 -92 -146 Q-190 -150 -310 -140Z`;
    path(c, body, fade(c, 0, -350, 0, -120, light(col, 0.3), col, deep(col, 0.5)), deep(col, 0.6), 2);
    path(c, 'M-290 -146 Q-180 -196 -70 -210 Q10 -248 80 -244 Q110 -250 122 -284', null, rgba(light(col, 0.7), 0.8), 4);
    path(c, `M-80 -150 Q0 -136 90 -186 Q120 -214 140 -250`, null, rgba(ivory, 0.5), 10);
    for (let i = 0; i < 6; i++) { poly(c, [[184 + i * 10, -294], [189 + i * 10, -282], [194 + i * 10, -294]], ivory); poly(c, [[184 + i * 9, -280 + jy], [189 + i * 9, -291 + jy * 0.8], [194 + i * 9, -280 + jy]], ivory); }
    line(c, [[96, -206], [126, -190], [138, -172]], deep(col, 0.2), 12);
    eye(c, 200, -320, 6, free, t);
    leg(-40, step, col);
    spikes(c, [[160, -340, 40, -1.9], [100, -255, 46, -1.7], [10, -246, 52, -1.6], [-80, -214, 40, -1.5]], o.spikes ?? 0, t);
    if (o.heart) { glow(c, 40, -190, 90, red, o.heart); glow(c, 40, -190, 30, white, o.heart); }
    c.restore();
  }
  function tricera(c, x, y, s, t, o = {}) {
    const free = o.free ?? 1, col = tint('#2c3448', blue, free), step = o.step ?? 0, face = o.face ?? 1;
    pose(c, x, y, s); c.scale(face, 1); c.globalAlpha *= o.alpha ?? 1;
    const leg = (lx, ph, shade) => { const fx = lx + sin(ph) * 30, lift = max(0, cos(ph)) * 14; line(c, [[lx, -90], [fx, -lift]], shade, 40); poly(c, [[fx - 24, -lift], [fx + 26, -lift], [fx + 18, -14 - lift], [fx - 18, -14 - lift]], deep(shade, 0.3)); };
    leg(-110, step + PI, deep(col, 0.35)); leg(90, step, deep(col, 0.35));
    path(c, 'M-330 -70 Q-260 -110 -200 -150 Q-120 -230 10 -222 Q120 -214 150 -150 Q160 -110 130 -80 Q20 -60 -120 -66 Q-220 -60 -330 -70Z', fade(c, 0, -230, 0, -60, light(col, 0.3), col, deep(col, 0.5)), deep(col, 0.6), 2);
    path(c, 'M-310 -76 Q-200 -150 -120 -210 Q0 -232 120 -200', null, rgba(light(col, 0.7), 0.8), 4);
    // The frill, then the head with its beak and three horns.
    c.beginPath(); c.ellipse(150, -150, 72, 96, -0.35, PI * 0.55, PI * 1.9); c.closePath(); c.fillStyle = fade(c, 90, -250, 200, -80, light(col, 0.45), col, deep(col, 0.4)); c.fill(); c.lineWidth = 3; c.strokeStyle = rgba(ivory, 0.8); c.stroke();
    for (let i = 0; i < 7; i++) { const p = polar(150, -150, PI * 0.6 + i * 0.2, 88); disc(c, ...p, 6, ivory); }
    path(c, 'M150 -170 Q220 -180 270 -120 L300 -96 L262 -86 Q200 -70 150 -100Z', fade(c, 150, -180, 150, -80, light(col, 0.4), col, deep(col, 0.4)), deep(col, 0.6), 2);
    for (const [bx, by, tx, ty] of [[210, -160, 310, -226], [196, -150, 290, -214], [266, -118, 290, -150]]) poly(c, [[bx - 8, by], [tx, ty], [bx + 10, by + 4]], fade(c, bx, by, tx, ty, '#d8cfb8', ivory, white), rgba('#5a503a', 0.6), 1.2);
    eye(c, 230, -138, 5, free, t);
    leg(-80, step, col); leg(120, step + PI, col);
    spikes(c, [[120, -230, 44, -1.9], [20, -222, 50, -1.6], [-90, -200, 40, -1.4]], o.spikes ?? 0, t);
    if (o.heart) { glow(c, 30, -140, 90, blue, o.heart); glow(c, 30, -140, 30, white, o.heart); }
    c.restore();
  }
  function ptera(c, x, y, s, t, o = {}) {
    const free = o.free ?? 1, col = tint('#4a4030', yellow, free), flap = o.flap ?? 0, face = o.face ?? 1;
    pose(c, x, y, s); c.scale(face, 1); c.globalAlpha *= o.alpha ?? 1;
    const wy = sin(flap) * 90, wy2 = sin(flap - 0.6) * 130;
    for (const d of [-1, 1]) {
      const sh = [10, -4], el = [-40, d * (-60 - wy * 0.5) - 10], tip = [-150, d * (-100 - wy2) - 10];
      poly(c, [sh, el, tip, [-90, -4], [-30, 14]], fade(c, ...sh, ...tip, light(col, 0.35), col, deep(col, 0.45)), deep(col, 0.6), 2);
      line(c, [sh, el, tip], rgba(light(col, 0.75), 0.9), 4);
      for (let k = 1; k < 4; k++) line(c, [el, mix([-90, -4], tip, k / 4)], rgba(deep(col, 0.5), 0.45), 1.5);
    }
    c.beginPath(); c.ellipse(0, 0, 60, 18, 0, 0, tau); c.fillStyle = fade(c, 0, -18, 0, 18, light(col, 0.3), col, deep(col, 0.4)); c.fill();
    path(c, 'M50 -6 Q80 -20 96 -18 L170 -6 L98 4 Q70 12 50 8Z', fade(c, 50, -20, 50, 10, light(col, 0.3), col, deep(col, 0.4)), deep(col, 0.6), 2);
    poly(c, [[84, -16], [40, -56], [70, -18]], fade(c, 84, -16, 40, -56, col, light(col, 0.4)), deep(col, 0.6), 1.5);
    eye(c, 92, -10, 4, free, t);
    line(c, [[-10, 14], [-20, 40]], deep(col, 0.3), 6); line(c, [[10, 14], [4, 40]], deep(col, 0.3), 6);
    spikes(c, [[56, -40, 40, -1.9], [0, -16, 40, -1.6]], o.spikes ?? 0, t);
    if (o.heart) { glow(c, 0, 0, 80, yellow, o.heart); glow(c, 0, 0, 26, white, o.heart); }
    c.restore();
  }
  const partner = (c, kind, ...a) => (kind === 'tyranno' ? tyranno : kind === 'tricera' ? tricera : ptera)(c, ...a);

  // A person, feet at (0, 0), about 100 tall. o.suit dresses them in their colour with a white fang band; o.heart
  // lights a heart; o.arm raises the brace arm; o.run swings the legs.
  function person(c, x, y, s, col, o = {}) {
    const suit = o.suit ?? 0, run = o.run ?? 0, ph = o.step ?? 0, face = o.face ?? 1;
    pose(c, x, y, s); c.scale(face, 1); c.globalAlpha *= o.alpha ?? 1;
    const cloth = suit > 0 ? tint(o.plain ?? '#2a3040', col, suit) : (o.plain ?? '#2a3040');
    const legA = sin(ph) * 0.5 * run;
    for (const d of [-1, 1]) { const f = polar(0, -46, PI / 2 + d * legA, 48); line(c, [[d * 6, -46], f], deep(cloth, 0.2), 11); }
    poly(c, [[-16, -50], [16, -50], [20, -84], [-20, -84]], fade(c, -20, -84, 20, -50, light(cloth, 0.3), cloth, deep(cloth, 0.4)));
    if (suit > 0.3) { c.save(); c.globalAlpha *= suit; line(c, [[-18, -70], [-10, -64], [-4, -72], [4, -64], [10, -72], [18, -64]], white, 3.5); c.restore(); }
    const armUp = o.arm ?? 0, hand = polar(18, -80, lerp(PI * 0.45, -PI * 0.42, armUp), 38);
    line(c, [[-18, -80], polar(-18, -80, PI * 0.55 + run * sin(ph) * 0.4, 36)], cloth, 9);
    line(c, [[18, -80], hand], cloth, 9);
    if (o.brace) { glow(c, ...hand, 40 + 30 * o.brace, col, o.brace); disc(c, ...hand, 6, fade(c, hand[0], hand[1] - 6, hand[0], hand[1] + 6, white, mint, jade)); }
    const head = [0, -98];
    disc(c, ...head, 14, suit > 0.5 ? fade(c, 0, -112, 0, -84, light(col, 0.4), col, deep(col, 0.4)) : fade(c, 0, -112, 0, -84, '#6a5a50', '#3a3030'));
    if (suit > 0.5) { c.save(); c.globalAlpha *= suit; path(c, 'M-10 -100 L10 -100 L6 -92 L-6 -92Z', '#101418'); c.restore(); }
    if (o.heart) { glow(c, -2, -70, 60, col, o.heart); glow(c, -2, -70, 16, white, o.heart); }
    c.restore();
  }
  // A cloaked traveller or a far figure: grey, no colour, no face.
  function shade(c, x, y, s, a, col = '#8a8f99', o = {}) {
    if (a <= 0) return;
    pose(c, x, y, s); c.globalAlpha *= a;
    path(c, 'M-24 0 L-30 -60 Q-34 -96 -14 -110 Q0 -124 14 -110 Q34 -96 30 -60 L24 0Z', fade(c, 0, -124, 0, 0, light(col, 0.25), col, deep(col, 0.35)));
    disc(c, 0, -116, 13, fade(c, 0, -129, 0, -103, light(col, 0.2), deep(col, 0.2)));
    if (o.rim) line(c, [[-30, -60], [-34, -96], [-14, -110], [0, -128], [14, -110]], rgba(white, o.rim), 2);
    c.restore();
  }
  // Evolien shards and meteor bits: shaded crystals.
  function crystal(c, x, y, sz, rot, col) {
    pose(c, x, y, 1, rot);
    poly(c, [[-sz, 0], [-sz * 0.2, -sz * 0.5], [sz, 0], [-sz * 0.2, sz * 0.45]], fade(c, -sz, -sz * 0.5, sz, sz * 0.5, light(col, 0.6), col, deep(col, 0.5)));
    line(c, [[-sz, 0], [sz, 0]], rgba(white, 0.5), 1);
    c.restore();
  }
  // The meteor, head-on: a white core, a corona of flame tongues streaming outward, debris in a ring.
  function meteor(c, x, y, r, t, a) {
    if (a <= 0 || r <= 0.5) return;
    c.save(); c.globalAlpha *= a;
    glow(c, x, y, r * 4, '#ffb070', 0.6); glow(c, x, y, r * 2.6, mint, 0.5);
    for (let i = 0; i < 26; i++) {
      const an = i * tau / 26 + noise(i + 600) * 0.3 + t * 0.4, len = r * (1.2 + 1.4 * noise(i + 601) + 0.3 * sin(t * 9 + i)), w = 0.12 + 0.08 * noise(i + 602);
      poly(c, [polar(x, y, an - w, r * 0.8), polar(x, y, an, r + len), polar(x, y, an + w, r * 0.8)], fade(c, x, y, ...polar(x, y, an, r + len), rgba('#fff4d0', 0.9), rgba(i % 3 ? '#ff9a4a' : mint, 0.6), rgba('#ff5a3a', 0)));
    }
    disc(c, x, y, r, fade(c, x - r, y - r, x + r, y + r, '#ffffff', '#fff2c8', '#ffb070'));
    disc(c, x + r * 0.2, y + r * 0.2, r * 0.6, rgba('#8a4a2a', 0.35));
    for (let i = 0; i < 18; i++) crystal(c, ...polar(x, y, i * 0.35 + t * 0.8, r * (1.8 + 0.6 * noise(i + 610))), r * 0.12, i + t, i % 2 ? '#ff9a4a' : '#a88a6a');
    c.restore();
  }
  // A ring-shaped keyhole between the worlds: a mint rim, a swirl inside, sparks round it.
  function portal(c, x, y, R, open, t) {
    if (open <= 0.01) return;
    const r = R * open;
    glow(c, x, y, r * 2.2, mint, 0.6 * open);
    disc(c, x, y, r, fade(c, x, y - r, x, y + r, '#0a2a2a', '#1a0a2a', '#0a2a2a'));
    for (let i = 0; i < 14; i++) { const rr = r * (0.15 + 0.06 * i), a0 = t * (1.4 - i * 0.05) + i; c.beginPath(); c.arc(x, y, rr, a0, a0 + 2.2); c.strokeStyle = rgba(i % 2 ? mint : '#b89aff', 0.5); c.lineWidth = 3 + i * 0.4; c.stroke(); }
    ring(c, x, y, r, rgba(mint, 0.9), 12); ring(c, x, y, r, white, 3); ring(c, x, y, r * 1.08, rgba(mint, 0.35), 4);
    for (let i = 0; i < 24; i++) { const an = i * tau / 24 + t * 0.7, u = frac(t * 0.8 + noise(i + 640)); disc(c, ...polar(x, y, an, r * (1.05 + 0.3 * u)), 3 * (1 - u), '#e8fff0'); }
  }

  // ---- Act 1: The Split ----
  async function charge({ rotor }) {
    const { X, Y, k, place, vector, shoot } = theatre(), rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('abaranger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, kz = wide ? 0.42 : 0.5, kHome = [0, wide ? -Y * 0.66 : -Y * 0.6];
    const hy = wide ? Y * 0.12 : Y * 0.06, W = worlds(X, Y);
    const fs = wide ? 1 : 1.15;
    const stars = Array.from({ length: 220 }, (_, i) => [noise(i + 20) * tau, noise(i + 21), noise(i + 22)]);
    const ship0 = [0, -Y * 0.4];
    const shipPath = t => { const u = rise(t, 19.4, 24.6); return curve(ship0, [X * 0.6, -Y * 0.9], [X * 0.34, -Y * 0.52], u); };
    const spots = wide ? [[X * 0.06, 'tricera'], [X * 0.44, 'tyranno'], [X * 0.26, 'ptera']] : [[-X * 0.05, 'tricera'], [X * 0.5, 'tyranno'], [X * 0.25, 'ptera']];
    const dScale = (wide ? 0.62 : 0.55) * fs;
    const humans = [0, 1, 2].map(j => [wide ? -X * 0.1 + j * X * 0.28 : -X * 0.3 + j * X * 0.42, Y * (wide ? 0.82 : 0.78)]);
    const crowd = Array.from({ length: 26 }, (_, i) => ({ x: lerp(-X * 1.1, X * 1.1, noise(i + 30)), y: Y * (0.66 + 0.26 * noise(i + 31)), d: noise(i + 32) > 0.5 ? 1 : -1, sp: 0.7 + 0.6 * noise(i + 33) }));
    const freeAt = [34.2, 34.6, 35.0], lightAt = [32.0, 32.5, 33.0], markT = j => 37.6 + [0.6, 0, 1.1][j];
    const debris = Array.from({ length: 160 }, (_, i) => [noise(i + 40), noise(i + 41), noise(i + 42)]);

    await shoot(49000, (b, c, t) => {
      const enter = rise(t, 0, 2.6), kzNow = lerp(rect.width / 240 / k, kz, enter), kp = mix(start, kHome, enter), hub = hubOf(...kp, kzNow);
      const impact = gate(t, 7.8, 8.1, 8.6, 10.4), split = rise(t, 8.2, 10.4), worldsA = rise(t, 8.4, 10);
      const shake = (gate(t, 7.9, 8.1, 8.8, 10) * 9 + gate(t, 22.4, 22.6, 23, 24.6) * 4 + gate(t, 26, 26.4, 29, 30.4) * 2 + gate(t, 39.6, 40, 40.6, 42) * 6);
      const cam = 1 + 0.1 * rise(t, 10, 20) - 0.06 * rise(t, 40, 46), drift = 0.6 * rise(t, 10, 44);
      for (const ctx of [b, c]) ctx.translate(sin(t * 53) * shake, cos(t * 47) * shake);
      const sx = -X * (wide ? 0.6 : 0.7) * gate(t, 19, 23.4, 40.2, 44.2), sp = seamPts(sx, Y, t, split);

      // Space and the meteor, head-on, then the planet below it.
      if (worldsA < 1) {
        box(b, -X * 1.3, -Y * 1.3, 2.6 * X, 2.6 * Y, fade(b, 0, -Y, 0, Y, '#02040a', '#081a22', '#0a2430'));
        const fly = t * 0.06 + 0.3 * ramp(t, 4, 8);
        for (const [an, d, w] of stars) {
          const q = frac(d + fly * (0.5 + w)), r = 20 + q * q * hypot(X, Y) * 1.2;
          const p0 = polar(0, -Y * 0.1, an, r), p1 = polar(0, -Y * 0.1, an, r * (1 + 0.06 * rise(t, 4, 8)));
          line(b, [p0, p1], rgba(w > 0.8 ? mint : white, 0.3 + 0.6 * q), 0.6 + 2 * q * q);
        }
        const R0 = hypot(X, Y) * 1.6, py = Y * 1.25 + R0 - 220 * rise(t, 2, 8);
        disc(b, 0, py, R0, fade(b, 0, py - R0, 0, py - R0 + 300, '#bfe8ff', '#2a7a9a', '#0a2a3a'));
        ring(b, 0, py, R0, rgba('#bfefff', 0.8), 8); glow(b, 0, py - R0, X, '#7ad8ff', 0.3);
        const u = phase(t, 1.4, 8.1);
        meteor(b, lerp(X * 0.05, 0, u), lerp(-Y * 0.1, 0, u), 6 + 620 * pow(u, 3.2), t, rise(t, 1.2, 2) * (1 - rise(t, 8.1, 8.4)));
        const cap = gate(t, 2.4, 3.2, 6.4, 7.4);
        if (cap > 0) { c.save(); c.globalAlpha *= cap; label(c, 0, Y * 0.5, '65,000,000 YEARS AGO', wide ? 30 : 34, rgba('#e8fff0', 0.9), 700); c.restore(); }
      }
      if (worldsA > 0) {
        b.save(); b.globalAlpha *= worldsA;
        // The Earth we know, on the right: towers, the road, the dinosaurs once they land.
        half(b, sp, 1, X, Y, () => W.tokyo(b, t, hy, { cam, drift, shake: gate(t, 22.4, 22.6, 23.4, 25) * 6 + gate(t, 26, 26.4, 30, 31) * 3, vx: sx }));
        half(b, sp, -1, X, Y, () => W.dino(b, t, hy, { cam, drift }));
        b.restore();
        const cap = gate(t, 10.6, 11.4, 14.8, 15.8);
        if (cap > 0) { c.save(); c.globalAlpha *= cap; label(c, -X * 0.5, -Y * 0.12, 'DINO EARTH', wide ? 30 : 32, rgba('#e8fff0', 0.95), 800); label(c, X * 0.5, -Y * 0.12, 'ANOTHER EARTH', wide ? 30 : 32, rgba('#10305a', 0.9), 800); c.restore(); }
      }
      seamGlow(b, sp, split * (1 - 0.6 * rise(t, 12, 16)) + 0.4 * gate(t, 39, 40, 43, 45), t);
      if (impact > 0) box(c, -X * 1.3, -Y * 1.3, 2.6 * X, 2.6 * Y, rgba('#f4fff6', impact));

      // The keyhole: the key turns, the portal opens around its frill.
      const open = rise(t, 13.4, 15.6) * (1 - 0.55 * rise(t, 41.6, 44.6)), R = min(X, Y) * (wide ? 0.3 : 0.34);
      portal(b, ...hub, R, open, t);

      // The cloaked traveller steps out of the seam at ground level and walks off, a long grey shadow behind.
      const walk = phase(t, 15.8, 21.4), tvA = gate(t, 15.8, 16.6, 20.2, 21.4);
      if (tvA > 0) {
        const tx = sx + 30 + walk * 260, ty = hy + 160 + walk * 120, ts = (0.9 + walk * 0.5) * fs;
        b.save(); b.globalAlpha *= tvA * 0.5; b.translate(tx, ty); b.transform(1, 0, -1.4, 0.3, 0, 0); shade(b, 0, 0, ts, 1, '#30343c'); b.restore();
        shade(b, tx, ty, ts, tvA, '#8a8f99', { rim: 0.6 });
        glow(b, sx, hy + 150, 80, mint, tvA * gate(t, 15.6, 16, 16.8, 17.6));
      }

      // The ship swims out of the portal and over the city; three dinosaurs drop under its control.
      const shipA = rise(t, 19.2, 20.4) * (1 - rise(t, 41.4, 43.6)), back = rise(t, 40, 43.4);
      const sh = mix(shipPath(t), hub, back), shS = (lerp(0.15, wide ? 0.62 : 0.55, rise(t, 19.4, 24.6)) * (1 - 0.9 * back) + 0.02) * fs;
      const strings = gate(t, 23, 24, 33.6, 34.8);
      const dinoPos = spots.map(([dx, kind], j) => {
        const land = 22.4 + j * 0.7, u = phase(t, land - 1.4, land), flying = kind === 'ptera';
        const base = flying ? [dx + sin(t * 0.7) * 120, -Y * 0.18 + sin(t * 1.3) * 30] : [dx, hy + (j === 0 ? 260 : 300) * (wide ? 1 : 0.8)];
        return { kind, j, land, u, p: u < 1 ? mix([sh[0], sh[1] + 40], base, ease(u)) : base, s: dScale * (flying ? 0.7 : j === 0 ? 0.85 : 1) * lerp(0.4, 1, u) };
      });
      b.save();
      half(b, sp, 1, X, Y, () => {
        // Dinosaurs behind the near towers' feet: drawn on the back layer, but over the city.
        for (const d of dinoPos) {
          if (d.kind === 'ptera' || t < d.land - 1.4) continue;
          const free = rise(t, freeAt[d.j], freeAt[d.j] + 1.2), roar = d.kind === 'tyranno' ? gate(t, 25, 25.4, 27.2, 28) + gate(t, 36.4, 36.8, 38, 38.8) : 0;
          const charge = d.kind === 'tricera' ? gate(t, 27, 28, 29.4, 30.6) : 0;
          partner(b, d.kind, d.p[0] - charge * 120, d.p[1], d.s, t, { free, jaw: roar, step: d.u >= 1 ? t * 2 * (0.3 + charge) : 0, spikes: (1 - rise(t, freeAt[d.j], freeAt[d.j] + 0.4)) * rise(t, d.land - 1, d.land), face: d.kind === 'tyranno' ? -1 : 1, heart: gate(t, freeAt[d.j] - 0.6, freeAt[d.j], freeAt[d.j] + 0.6, freeAt[d.j] + 1.8) });
          if (d.u >= 1) puffs(b, d.p[0], d.p[1], 220 * d.s, phase(t, d.land, d.land + 1.4), 100 + d.j * 10, '#c8ccd4');
        }
      });
      b.restore();
      anomalo(b, sh[0], sh[1], shS, t, shipA, 1);
      const pt = dinoPos[2];
      if (t > pt.land - 1.4) {
        const free = rise(t, freeAt[2], freeAt[2] + 1.2);
        ptera(b, pt.p[0], pt.p[1], pt.s, t, { free, flap: t * 5, spikes: (1 - rise(t, freeAt[2], freeAt[2] + 0.4)) * rise(t, pt.land - 1, pt.land), face: cos(t * 0.7) > 0 ? 1 : -1, heart: gate(t, freeAt[2] - 0.6, freeAt[2], freeAt[2] + 0.6, freeAt[2] + 1.8) });
      }
      // The control lines from the ship to each one's spikes, and the spikes breaking off.
      if (strings > 0) for (const d of dinoPos) {
        const tgt = [d.p[0], d.p[1] - (d.kind === 'ptera' ? 30 : 250) * d.s], cut = rise(t, freeAt[d.j] - 0.1, freeAt[d.j] + 0.1), a = strings * (1 - cut);
        if (a > 0) { line(b, [[sh[0], sh[1] + 30 * shS], [lerp(sh[0], tgt[0], 0.5) + sin(t * 3 + d.j) * 30, lerp(sh[1], tgt[1], 0.5)], tgt], rgba(evo, 0.5 * a), 4); line(b, [[sh[0], sh[1] + 30 * shS], tgt], rgba(evoGlow, 0.25 * a * (0.5 + 0.5 * sin(t * 9 + d.j))), 10); }
        const br = phase(t, freeAt[d.j], freeAt[d.j] + 1.6);
        if (br > 0 && br < 1) for (let i = 0; i < 14; i++) crystal(c, tgt[0] + (noise(i + d.j * 20) - 0.5) * 300 * br, tgt[1] - 140 * br + 260 * br * br, 10 * (1 - br) + 4, i + br * 8, evo);
      }

      // Debris in the rampage; the crowd running in the foreground.
      const ramp1 = gate(t, 22.6, 23.4, 33, 34.6);
      if (ramp1 > 0) for (const [u, v, w] of debris) {
        const life = frac(u + t * (0.2 + 0.2 * w)), px = lerp(sx, X, v), py = hy + 200 - 500 * life + 600 * life * life;
        if (px > sx) crystal(c, px + 60 * life, py, 3 + 6 * w, life * 9 + u * 9, w > 0.7 ? '#8a94a4' : w > 0.4 ? '#c8ccd4' : '#ffb070');
      }
      const crowdA = rise(t, 23, 24.4) * (1 - rise(t, 44, 46));
      if (crowdA > 0) for (const [i, p] of crowd.entries()) {
        const calm = rise(t, 34.4, 36), x = -X * 1.1 + frac((p.x + X * 1.1 + p.d * p.sp * 120 * (min(t, 34.4) - 23)) / (X * 2.2)) * X * 2.2;
        if (x < sx) continue;
        person(c, x, p.y, (0.8 + 0.5 * (p.y / Y - 0.66)) * fs, '#2a3040', { run: 1 - calm, step: t * 9 * p.sp + i, face: p.d, alpha: crowdA * 0.85, plain: ['#3a4256', '#4a3a40', '#2e3a3a'][i % 3] });
      }
      // The three with Dino Guts: their hearts answer the key's beat, then the brace changes them.
      const heroA = rise(t, 30.6, 31.8) * (1 - rise(t, 45, 47));
      if (heroA > 0) for (let j = 0; j < 3; j++) {
        const [hx, hy2] = humans[j], heart = rise(t, lightAt[j], lightAt[j] + 0.5) * (0.6 + 0.4 * beatAt(t, 1.1, lightAt[j]));
        const arm = gate(t, 36.2 + j * 0.2, 36.6 + j * 0.2, 44, 45), braceF = gate(t, 36.6 + j * 0.2, 36.8 + j * 0.2, 37.2 + j * 0.2, 38 + j * 0.2), suit = rise(t, 37 + j * 0.2, 37.6 + j * 0.2);
        const kind = kinds[j], dpos = dinoPos.find(d => d.kind === kind);
        const toD = phase(t, lightAt[j] + 0.4, freeAt[kinds.indexOf(kind)]);
        if (toD > 0 && toD < 1) {
          const from = [hx, hy2 - 70 * 1.3 * fs], tgt = [dpos.p[0], dpos.p[1] - (kind === 'ptera' ? 0 : 160) * dpos.s], ctl = [(from[0] + tgt[0]) / 2, min(from[1], tgt[1]) - 200];
          ribbon(c, Array.from({ length: 12 }, (_, q) => curve(from, ctl, tgt, ease(max(0, toD - (11 - q) * 0.03)))), 10, team[j], 1);
          const p = curve(from, ctl, tgt, ease(toD)); glow(c, ...p, 50, team[j], 1); disc(c, ...p, 7, white);
        }
        glow(c, hx, hy2 - 60 * fs, 140, team[j], 0.4 * heart * heroA);
        person(c, hx, hy2, 1.3 * fs, team[j], { suit, heart: heart * (1 - suit), arm, brace: braceF, alpha: heroA, plain: '#3a4050' });
        if (braceF > 0) for (let q = 0; q < 3; q++) ring(c, hx, hy2 - 60 * fs, 30 + braceF * 120 + q * 18, rgba(team[j], braceF * 0.7), 4);
      }

      // The key's heartbeat, quiet at first, loud when the three answer and when the frill flares.
      const loud = 0.25 + 0.5 * gate(t, 30.4, 31.6, 35, 36) + 0.6 * gate(t, 39, 39.6, 41.6, 43);
      pulses(c, ...hub, t, 1.4, mint, loud * enter * (1 - rise(t, 46, 48)), min(X, Y) * (0.4 + 1.2 * gate(t, 30.4, 31.6, 35, 36) + gate(t, 39, 39.6, 41.6, 43)), 3, 8);
      // The marks light as the brace lights fly in.
      for (let j = 0; j < 3; j++) {
        const from = [humans[j][0], humans[j][1] - 120 * fs], to = markAt(...kp, kzNow, j), u = phase(t, markT(j) - 1.3, markT(j)), ctl = [(from[0] + to[0]) / 2, from[1] - 400];
        if (u > 0 && u < 1) {
          ribbon(c, Array.from({ length: 10 }, (_, q) => curve(from, ctl, to, ease(max(0, u - (9 - q) * 0.03)))), 9, team[j], 1);
          const p = curve(from, ctl, to, ease(u)); glow(c, ...p, 46, team[j], 0.9); disc(c, ...p, 9 * (1 - 0.5 * u), white);
        }
        const lit = rise(t, markT(j), markT(j) + 0.3);
        if (lit > 0) glow(c, ...markAt(...kp, kzNow, j), 18 + 50 * gate(t, markT(j), markT(j) + 0.1, markT(j) + 0.3, markT(j) + 1), team[j], lit);
      }
      // The frill flares and drives the ship back through the keyhole.
      const flare = gate(t, 39.2, 39.8, 41.2, 43);
      if (flare > 0) {
        glow(c, ...hub, 260 * flare + 60, mint, flare);
        for (let i = 0; i < 14; i++) { const an = i * tau / 14 + t * 0.3; poly(c, [hub, polar(...hub, an - 0.05, hypot(X, Y) * 1.4 * flare), polar(...hub, an + 0.05, hypot(X, Y) * 1.4 * flare)], rgba('#e8fff0', 0.16 * flare)); }
        const u = phase(t, 39.6, 41.4);
        for (let q = 0; q < 3; q++) ring(c, ...hub, 40 + max(0, u - q * 0.08) * hypot(X, Y) * 1.4, rgba([mint, white, '#e8fff0'][q], (1 - u) * 0.8), 14 * (1 - u) + 2);
      }
      place(key, kp[0], kp[1], kzNow, 0.12 * gate(t, 13, 13.8, 14.6, 15.6) * sin(min(1, phase(t, 13, 15.6)) * PI), 1 - rise(t, 47.4, 48.6));
      const wipe = rise(t, 45.4, 48.4);
      if (wipe > 0) { streaks(c, X, Y, t, 2600, wipe, 60, 380, '#e8fff0'); box(c, -X * 1.3, -Y * 1.3, 2.6 * X, 2.6 * Y, rgba('#eafff0', rise(t, 46.4, 48.8))); }
    }).finished;
    if (rotor.isConnected && !reduced()) {
      const veil = pageLayer();
      svgEl('rect', { width: '100%', height: '100%', fill: '#eafff0' }, veil);
      veil.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 900 }).finished.then(() => veil.remove(), () => veil.remove());
    }
  }

  // ---- Act 2: Both Worlds at Once. Written on a 46 s score and played faster. A low chase toward one vanishing point,
  // Dino Earth left of the seam and the city right of it: Ptera carries one heel jet, Tyranno and Tricera run under
  // the other; an Evolien swarm, a rain of meteor shards, the jets crossing over, and the heartbeat in the trails. ----
  function jetPair({ vector }) {
    return sides.map(s => {
      const g = vector(root.SentaiRobot.render([24], { cradle: false }), -45, -69, 90, 138);
      const svg = g.firstElementChild;
      svg.setAttribute('viewBox', (s < 0 ? 102 : 268) + ' 492 30 46');
      svg.setAttribute('overflow', 'hidden');
      return g;
    });
  }
  function flame(c, x, y, len, w, a, t, seed = 0, col = mint) {
    if (a <= 0) return;
    const fl = len * (0.9 + 0.15 * sin(t * 40 + seed));
    poly(c, [[x - w, y], [x + w, y], [x + w * 0.2, y + fl]], fade(c, x, y, x, y + fl, rgba(white, a), rgba(col, a * 0.8), rgba(col, 0)));
    poly(c, [[x - w * 0.45, y], [x + w * 0.45, y], [x, y + fl * 0.55]], rgba(white, 0.8 * a));
    glow(c, x, y, w * 4, col, a);
  }
  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y, place, shoot } = sc, jets = jetPair(sc);
    for (const p of pieces) p.style.visibility = 'hidden';
    const bs = max(0.85, min(1.15, min(X, Y) / 480)), wide = X > 700;
    const legs = Array.from({ length: 10 }, (_, i) => ({ z0: i * 4.2 + noise(i + 300) * 2, u: -(1.2 + 1.8 * noise(i + 301)) }));
    const towers = Array.from({ length: 14 }, (_, i) => ({ z0: i * 3 + noise(i + 310) * 1.5, u: 1.1 + 2.2 * noise(i + 311), h: 1.8 + 3 * noise(i + 312), w: 0.5 + 0.6 * noise(i + 313) }));
    const swarm = Array.from({ length: 160 }, (_, i) => ({ t0: 12 + 7.6 * noise(i + 320), an: noise(i + 321) * tau, d: noise(i + 322), side: noise(i + 323) > 0.5 ? 1 : -1 }));
    const rain = Array.from({ length: 120 }, (_, i) => [noise(i + 330), noise(i + 331), noise(i + 332)]);
    const motes = Array.from({ length: 220 }, (_, i) => [noise(i + 340), noise(i + 341), noise(i + 342)]);
    const swats = [[13.2, 'tyranno'], [14.6, 'ptera'], [15.6, 'tricera'], [16.8, 'tyranno'], [17.8, 'ptera'], [18.6, 'tricera']];

    const job = shoot(duration, (b, c, ts) => {
      const s = ts * 46000 / duration;
      const sp = s * 1.1 + 1.4 * ramp(s, 8, 10) - 0.8 * ramp(s, 26, 27) + 2 * ramp(s, 36, 39);
      const bank = 0.07 * sin(s * 0.4) + 0.06 * gate(s, 26, 27.4, 31, 32.4) * sin(s * 2.2);
      const vp = [sin(s * 0.33) * X * 0.12, -Y * 0.06 + cos(s * 0.27) * Y * 0.04], hy = vp[1];
      const out = rise(s, 40.4, 44), beat = beatAt(s, 1.2);
      const bump = 1 + 0.012 * beat * rise(s, 34, 36);
      const seamOpen = 1 - out, sp0 = seamPts(vp[0], Y * 1.4, s, 0.6).map(([x, y]) => [x + (y - hy) * 0.08 * sin(s * 0.3), y]);
      const swap = phase(s, 26.6, 31.4);
      for (const ctx of [b, c]) { ctx.rotate(bank); ctx.scale(bump, bump); }

      // Each world in its half, as rows racing out of the vanishing point.
      const proj = (u, z) => [vp[0] + u * 900 / z, hy + 900 * 0.42 / z];
      half(b, sp0, -1, X, Y, () => {
        box(b, -X * 3, -Y * 3, X * 6, Y * 3 + hy, fade(b, 0, -Y, 0, hy, '#061018', '#0f3a3e', '#4aa88a'));
        for (let k2 = 0; k2 < 3; k2++) { const base = -Y * (0.72 - k2 * 0.14); for (let i = 0; i < 30; i++) { const x = vp[0] - 40 - i * X / 14, y = base + sin(i * 0.5 + s * 0.5 + k2) * 40; line(b, [[x, y], [x + 4, y + 90 + 40 * sin(s + i)]], rgba([mint, '#7affd0', '#b89aff'][k2], 0.12), 14); } }
        for (let i = 0; i < 12; i++) { const mx = vp[0] - 60 - i * 110 - frac(sp * 0.02) * 110, h = 40 + 60 * noise(i + 350); poly(b, [[mx - 70, hy + 2], [mx - 40, hy - h], [mx + 50, hy - h * 0.95], [mx + 70, hy + 2]], fade(b, mx, hy - h, mx, hy, '#3d7a74', '#1d4648')); line(b, [[mx - 40, hy - h], [mx + 50, hy - h * 0.95]], rgba('#bfffe0', 0.7), 2); }
        box(b, -X * 3, hy, X * 6, Y * 3, fade(b, 0, hy, 0, Y, '#6aa878', '#2c5a3c', '#122a1c'));
        for (let r = 0; r < 18; r++) { const z = 18 - (r + frac(sp)) , y = hy + 900 * 0.42 / max(0.4, z); if (z > 0.4) line(b, [[-X * 3, y], [vp[0], y]], rgba('#9ad8a0', 0.12 + 0.1 * (r % 2)), 1 + 6 / z); }
        for (let i = 0; i < 9; i++) line(b, [[vp[0], hy], [vp[0] - (i + 1) * 260, Y * 1.4]], rgba('#bfe8c8', 0.1), 2);
        // Sauropod legs sweeping past on the near side, huge and close.
        for (const L of legs) {
          const z = 40 - ((L.z0 + sp * 3) % 42); if (z < 0.5) continue;
          const [x, y] = proj(L.u, z), w = 220 / z, h = 2600 / z;
          if (x < -X * 2) continue;
          box(b, x - w / 2, y - h, w, h, fade(b, x - w / 2, 0, x + w / 2, 0, '#2a5a4a', '#1f4a3e', '#0f2a22'));
          line(b, [[x + w / 2, y - h], [x + w / 2, y]], rgba('#d8ffe8', 0.4), 2 + w * 0.05);
          poly(b, [[x - w * 0.6, y], [x + w * 0.6, y], [x + w * 0.5, y - w * 0.3], [x - w * 0.5, y - w * 0.3]], '#122a22');
        }
      });
      half(b, sp0, 1, X, Y, () => {
        box(b, -X * 3, -Y * 3, X * 6, Y * 3 + hy, fade(b, 0, -Y, 0, hy, '#2a6ed0', '#8ab8f0', '#eef4fa'));
        glow(b, X * 0.6, -Y * 0.7, X * 0.6, '#fff6d8', 0.6);
        box(b, -X * 3, hy, X * 6, Y * 3, fade(b, 0, hy, 0, Y, '#8a929e', '#5a6270', '#2a3040'));
        for (let r = 0; r < 14; r++) { const z = 14 - (r + frac(sp * 1.2)); if (z > 0.4) { const y = hy + 900 * 0.42 / z; line(b, [[vp[0] + 300 / z, y], [vp[0] + 340 / z, y]], rgba('#ffffff', 0.8), 2 + 8 / z); } }
        for (let i = 0; i < 6; i++) line(b, [[vp[0], hy], [vp[0] + (i + 1) * 300, Y * 1.4]], rgba('#e8eef6', 0.12), 2);
        const live = towers.map(T => ({ ...T, z: 40 - ((T.z0 + sp * 3) % 42) })).filter(T => T.z > 0.5).sort((a, b2) => b2.z - a.z);
        for (const T of live) {
          const [x, y] = proj(T.u, T.z), w = 560 * T.w / T.z, h = 760 * T.h / T.z;
          if (x - w > X * 2) continue;
          tower(b, x, y, w, h, '#5a7aa0', '#8aa0bc', 0.6, vp[0], floor(T.z0 * 10), s);
        }
      });
      seamGlow(b, sp0, 0.35 * seamOpen + 0.6 * gate(s, 26.6, 27.6, 30.6, 31.8) + 0.4 * beat * rise(s, 34, 36), s);

      // The colourless shape on the far ridge, left of the seam.
      const ridge = gate(s, 32, 33, 35.6, 36.8);
      if (ridge > 0) {
        const rx = vp[0] - X * 0.38, ry = hy - 40;
        half(b, sp0, -1, X, Y, () => { poly(b, [[rx - 260, hy + 2], [rx - 60, ry + 4], [rx + 70, ry], [rx + 240, hy + 2]], fade(b, rx, ry, rx, hy, '#2a5a4a', '#1d4648')); line(b, [[rx - 60, ry + 4], [rx + 70, ry]], rgba('#bfffe0', 0.8 * ridge), 2); });
        glow(b, rx, ry - 50, 130, '#dfe6ee', ridge * 0.55); shade(b, rx, ry, 0.95, ridge * 0.92, '#9aa0aa', { rim: 0.9 });
      }

      // Motes streaming out of the vanishing point, then shards of the meteor raining down across both worlds.
      for (const [u, v, w] of motes) {
        const q = frac(u + sp * 0.08 * (0.6 + w)), an = v * tau, r = 20 + q * q * hypot(X, Y) * 1.3, p = polar(...vp, an, r);
        disc(c, ...p, 0.6 + 2.6 * q * q, rgba(p[0] < vp[0] ? mint : '#f4f6fa', 0.2 + 0.6 * q));
      }
      const rainA = gate(s, 20, 21, 25.6, 26.6);
      if (rainA > 0) for (const [u, v, w] of rain) {
        const life = frac(v + s * (0.5 + 0.5 * w)), x = lerp(-X * 1.2, X * 1.4, u) - life * 500, y = -Y * 1.1 + life * (Y * 2.2);
        c.save(); c.globalAlpha *= rainA;
        line(c, [[x, y], [x + 90 + 60 * w, y - 110 - 80 * w]], fade(c, x, y, x + 120, y - 160, rgba('#fff4d0', 0.9), rgba('#ff9a4a', 0.4), rgba('#ff9a4a', 0)), 2 + 4 * w);
        glow(c, x, y, 16 + 20 * w, '#ffb070', 0.6); crystal(c, x, y, 4 + 6 * w, s * 4 + u * 9, w > 0.5 ? '#ff9a4a' : '#a88a6a');
        c.restore();
        if (life > 0.92) puffs(c, x, Y * 0.9, 60 + 60 * w, (life - 0.92) / 0.08, floor(u * 99), x < vp[0] ? '#7ac08a' : '#c8ccd4');
      }

      // The runners and the flyer, each with a jet. The jets swap sides across the seam.
      const runY = Y * (wide ? 0.62 : 0.56), lane = min(X * 0.52, 420);
      const flyP = [vp[0] - lane * 0.9 + 40 * sin(s * 0.9), -Y * 0.2 + 30 * sin(s * 1.7)];
      const runP = wide ? [[vp[0] + lane * 0.5 + 30 * sin(s * 1.3), runY], [vp[0] + lane * 1.15 + 30 * sin(s * 1.1 + 1), runY + 40]]
        : [[vp[0] + lane * 0.62 + 20 * sin(s * 1.3), Y * 0.4], [vp[0] + lane * 0.72 + 20 * sin(s * 1.1 + 1), Y * 0.72]];
      const sw = (k2, j) => { const st = swats.filter(w => w[1] === k2).map(w => gate(s, w[0] - 0.2, w[0], w[0] + 0.3, w[0] + 0.7)); return max(0, ...st) * (j ?? 1); };
      const swarmOn = gate(s, 11.6, 12.4, 19.6, 20.6);
      // Swarm: crimson crystals out of the vanishing point; those that reach a partner burst.
      for (const p of swarm) {
        const u = phase(s, p.t0, p.t0 + 1.6); if (u <= 0 || u >= 1 || swarmOn <= 0) continue;
        const rp = runP[floor(p.d * 2)], tgt = p.side < 0 ? [flyP[0] + (p.d - 0.5) * 300, flyP[1] + (p.d - 0.5) * 200] : [rp[0] + (p.d - 0.5) * 200, rp[1] - 200];
        const pos = mix(vp, tgt, u * u), sz = 3 + 22 * u * u;
        if (u < 0.85) { glow(c, ...pos, sz * 2.4, evo, 0.5); crystal(c, ...pos, sz, s * 6 + p.an, evo); }
        else for (let q = 0; q < 5; q++) disc(c, ...polar(...pos, p.an + q * 1.25, 120 * (u - 0.85) / 0.15), 3, evoGlow);
      }
      // Shadows on the ground, then the three partners.
      for (const [i, p] of runP.entries()) {
        c.beginPath(); c.ellipse(p[0], p[1] + 6, 160 * bs, 22 * bs, 0, 0, tau); c.fillStyle = 'rgba(10,14,20,0.35)'; c.fill();
        for (let q = 0; q < 3; q++) puffs(c, p[0] + (60 + q * 70) * bs, p[1], 70 * bs, frac(s * 2.4 + q * 0.33 + i * 0.5), 620 + q * 7 + i * 20, '#b8bec8');
      }
      const tySwat = sw('tyranno'), trSwat = sw('tricera'), ptSwat = sw('ptera');
      tricera(c, runP[0][0], runP[0][1], 0.55 * bs, s, { step: s * 7, face: -1 });
      if (trSwat > 0) { ring(c, runP[0][0] - 170 * bs, runP[0][1] - 90 * bs, 40 + 90 * trSwat, rgba(blue, trSwat), 6); glow(c, runP[0][0] - 170 * bs, runP[0][1] - 90 * bs, 120, white, trSwat); }
      tyranno(c, runP[1][0], runP[1][1], (wide ? 0.52 : 0.64) * bs, s, { step: s * 6, face: -1, jaw: tySwat + 0.4 * gate(s, 38, 38.5, 40, 41) });
      if (tySwat > 0) { c.beginPath(); c.arc(runP[1][0] + 60 * bs, runP[1][1] - 90 * bs, 180 * bs, -0.6, 1.4 * tySwat); c.lineWidth = 12 * tySwat; c.strokeStyle = rgba(red, tySwat); c.stroke(); }
      ptera(c, flyP[0], flyP[1], 0.8 * bs, s, { flap: s * 6 + 2 * ptSwat, face: 1 });
      if (ptSwat > 0) for (let q = 0; q < 3; q++) ring(c, flyP[0] + 120 * bs, flyP[1], 30 + q * 30 + 160 * ptSwat, rgba(yellow, ptSwat * 0.6), 4);

      // The jets: one hangs from Ptera's feet, one rides above the runners; at the swap they arc across each other.
      const homeL = [flyP[0], flyP[1] + 64 * bs], homeR = [(runP[0][0] + runP[1][0]) / 2, (wide ? runY : Y * 0.4) - 300 * bs + 20 * sin(s * 2)];
      const ctlUp = [vp[0], -Y * 0.7], cross = ease(swap);
      const pL = swap > 0 ? curve(homeL, ctlUp, homeR, cross) : homeL, pR = swap > 0 ? curve(homeR, [vp[0], Y * 0.1], homeL, cross) : homeR;
      const fly = rise(s, 40.2, 43);
      [pL, pR].forEach((p, h) => {
        const at = mix(p, vp, fly), z = 1.35 * bs * (1 - 0.85 * fly), heat = 0.6 + 0.4 * beat;
        // Heartbeat trail: rings left behind on every beat.
        const tr = Array.from({ length: 12 }, (_, q) => [at[0] + (at[0] - vp[0]) * 0.07 * q, at[1] + 50 * z + (at[1] - vp[1]) * 0.07 * q + 8 * sin(s * 6 - q)]);
        ribbon(c, tr, 16 * (1 - fly) * (0.7 + 0.5 * beat), h ? '#9fd8ff' : mint, 0.55 + 0.45 * gate(s, 26.6, 27.2, 31, 32));
        pulses(c, ...at, s, 1.2, mint, 0.5 * rise(s, 34, 36) * (1 - fly), 260, 2, 5);
        flame(c, at[0], at[1] + 50 * z, 120 * z * (0.8 + 0.4 * beat), 18 * z, heat * (1 - fly), s, h, h ? '#9fd8ff' : mint);
        if (gate(swap, 0.4, 0.5, 0.5, 0.62) > 0) glow(c, ...at, 160 * z, white, gate(swap, 0.4, 0.5, 0.5, 0.62));
        place(jets[h], at[0] * cos(bank) - at[1] * sin(bank), at[0] * sin(bank) + at[1] * cos(bank), z * bump, bank + 0.1 * sin(s * 2 + h), 1 - rise(s, 42.6, 43.6));
      });
      const burst = gate(s, 42, 43, 44, 45.4);
      if (burst > 0) glow(c, ...vp, max(X, Y) * 1.2, '#e8fff0', burst);
      const wipe = rise(s, 43.6, 46);
      if (wipe > 0) { streaks(c, X, Y, s, 2600, wipe, 50, 760, '#e8fff0'); box(c, -X * 1.4, -Y * 1.4, 2.8 * X, 2.8 * Y, rgba('#eafff0', rise(s, 44.4, 46))); }
      if (s < 1.3) box(c, -X * 1.4, -Y * 1.4, 2.8 * X, 2.8 * Y, rgba('#eafff0', 1 - rise(s, 0, 1.3)));
    }, () => { for (const p of pieces) p.style.visibility = ''; });
    return job.stop;
  }

  // ---- Act 3: Half and Half. The bay with Dino Earth on the left and the city on the right; the jets lock on at the
  // heels and lift the robot on mint flame; the partners gather and roar; the ship's last dive is driven back through
  // the gate, the gate closes, and the frill's marks light. ----
  async function land({ robot }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc;
    const frame = vector(root.SentaiRobot.render(23), -200, -223, 400, 560), jets = jetPair(sc);   // jets over the legs
    const key = vector(root.SentaiKeys.renderKey('abaranger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, kz = 0.42, keyAt = [-min(X - 110, 380), -Y + 210];
    const floorY = 40 + 337, hy = floorY - 170, W = worlds(X, Y);
    const side = X > 650, s3 = side ? 1 : 1.15;
    const gateAt = [min(X * 0.5, 420), -Y * 0.66], dive = [min(X * 0.28, 230), -140];
    const roofer = [min(X * 0.86, 640), hy - 300];
    const sparks = Array.from({ length: 140 }, (_, i) => [noise(i + 500), noise(i + 501), noise(i + 502)]);

    await shoot(46000, (b, c, t) => {
      const fadeOut = rise(t, 41.5, 46), show = 1 - fadeOut;
      b.globalAlpha = c.globalAlpha = show;
      const lift = rise(t, 11.4, 13.6) * (1 - rise(t, 15.6, 17.4)), roarG = gate(t, 22, 22.4, 24, 25) + gate(t, 26.6, 27, 28.6, 29.6);
      const shake = (lift > 0.1 || roarG > 0.1) ? sin(t * 60) * 3 : 0;
      const z = lerp(1, m.a / k, fadeOut), x = lerp(0, (m.e + 200 * m.a) / k - X, fadeOut) + shake;
      const y = lerp(40 - 30 * lift, (m.f + 223 * m.d) / k - Y, fadeOut);
      const beat = beatAt(t, 1.3);

      // The two halves of the bay, split by the seam behind the robot.
      const sp = seamPts(0, Y, t, 0.5);
      half(b, sp, -1, X, Y, () => W.dino(b, t, hy, { cam: 1, drift: 0.3 }));
      half(b, sp, 1, X, Y, () => W.tokyo(b, t, hy, { cam: 1, drift: 0.3, vx: 0 }));
      seamGlow(b, sp, 0.35 + 0.25 * beat, t);
      box(b, -X * 1.3, floorY - 10, 2.6 * X, Y * 1.3 - floorY + 40, fade(b, 0, floorY - 10, 0, Y, rgba('#0c1214', 0.15), rgba('#0c1214', 0.35), rgba('#0c1214', 0.55)));
      line(b, [[-X * 1.3, floorY - 10], [X * 1.3, floorY - 10]], rgba('#e8fff0', 0.25), 2);
      for (let i = -10; i <= 10; i++) line(b, [[i * 40, floorY - 10], [i * X * 0.3, Y]], rgba(i < 0 ? mint : '#cfe6ff', 0.14), 1.5);
      for (let r = 0; r < 6; r++) { const yy = floorY + (Y - floorY) * pow((r + 1) / 6, 1.6); line(b, [[-X * 1.3, yy], [X * 1.3, yy]], 'rgba(160,220,200,0.12)', 1.5); }

      // The pale figure on a far rooftop.
      const roof = gate(t, 31.6, 32.6, 35.6, 36.8);
      if (roof > 0) { glow(b, ...roofer, 70, white, roof * 0.5); shade(b, ...roofer, 0.6, roof * 0.95, '#e6e8ec', { rim: 0.9 }); }

      // The gate, the ship's dive, and the roar that drives it back.
      const gOpen = rise(t, 17.6, 19) * (1 - rise(t, 30.4, 32.4));
      portal(b, ...gateAt, min(X, Y) * 0.2, gOpen, t);
      const out = rise(t, 18.6, 21), down = rise(t, 21.6, 25.6), push = rise(t, 26.8, 30.4);
      const shipP = push > 0 ? mix(dive, gateAt, push) : mix(gateAt, dive, down * (1 - 0.15 * gate(t, 23, 24, 25, 26))), shipS = lerp(0.2, side ? 0.5 : 0.42, out * (1 - push * 0.85)) * (1 - rise(t, 30, 31));
      anomalo(b, ...shipP, shipS, t, out * (1 - rise(t, 30, 31)), -1);
      const tw = gate(t, 31.6, 31.9, 32.4, 33.2);
      if (tw > 0) { glow(c, ...gateAt, 70, white, tw); line(c, [[gateAt[0] - 40 * tw, gateAt[1]], [gateAt[0] + 40 * tw, gateAt[1]]], white, 2); line(c, [[gateAt[0], gateAt[1] - 40 * tw], [gateAt[0], gateAt[1] + 40 * tw]], white, 2); }

      // The partners gather: Tricera in from the left, Tyranno from the right, Ptera overhead.
      const inL = rise(t, 15, 21), inR = rise(t, 16, 22), inP = rise(t, 17, 22.6);
      const trP = [lerp(-X - 300, -min(X * 0.62, 470), inL), floorY + (side ? 40 : 300)], tyP = [lerp(X + 300, min(X * 0.62, 480), inR), floorY + (side ? 60 : 320)];
      const ptP = [lerp(-X - 200, -min(X * 0.2, 160), inP) + sin(t * 0.8) * 60 * inP, -Y * 0.5 + sin(t * 1.6) * 30];
      const pS = (side ? 0.6 : 0.5) * s3;
      if (inL > 0) tricera(b, ...trP, pS, t, { step: inL < 1 ? t * 7 : 0, heart: 0.5 * roarG });
      if (inR > 0) tyranno(b, ...tyP, pS * 1.05, t, { step: inR < 1 ? t * 6 : 0, face: -1, jaw: roarG, heart: 0.5 * roarG });
      if (inP > 0) ptera(b, ...ptP, pS * 1.1, t, { flap: t * 5, face: 1, heart: 0.5 * roarG });
      if (roarG > 0) for (const [p, col] of [[[tyP[0] - 200 * pS, tyP[1] - 300 * pS], red], [[trP[0] + 260 * pS, trP[1] - 120 * pS], blue], [ptP, yellow]]) {
        for (let q = 0; q < 4; q++) { const u = frac(t * 1.6 + q * 0.25); c.beginPath(); c.arc(...p, 30 + u * 360, -PI, PI); c.lineWidth = 8 * (1 - u); c.strokeStyle = rgba(col, roarG * (1 - u) * 0.8); c.stroke(); }
      }

      // Jet flames, behind the robot.
      const jet = max(rise(t, 9.2, 9.6) * (1 - rise(t, 10.4, 11.4)) * 0.8, lift, gate(t, 26.4, 26.8, 28.6, 30) * 1.2);
      for (const d of sides) flame(b, x + d * 83 * z, y + 312 * z, (220 + 140 * jet) * z, 24 * z, min(1, jet), t, d);
      if (jet > 0) for (const [u, v, w] of sparks) {
        const life = frac(u + t * (0.6 + w)), d = v > 0.5 ? 1 : -1, px = x + d * 83 * z + (w - 0.5) * 80 * life, py = y + 320 * z + life * 260 * z;
        disc(c, px, py, 3 * (1 - life), rgba(w > 0.5 ? mint : white, min(1, jet) * (1 - life)));
      }

      // The jets fly in from their worlds and lock on at the heels.
      const slot = rise(t, 7.4, 9.2);
      sides.forEach((d, j) => {
        const into = [x + d * 83 * z, y + 292 * z], hov = [into[0] + d * 170 * z, into[1] - 90 * z + 12 * sin(t * 2 + j)];
        const from = [d * (X + 220), -Y * 0.4], ctl = [d * X * 0.3, -Y * 0.95], u = rise(t, 0.6, 5.6);
        if (u > 0 && u < 1) ribbon(b, Array.from({ length: 14 }, (_, q) => curve(from, ctl, hov, max(0, u - (13 - q) * 0.03))), 16, d < 0 ? mint : '#cfe6ff', 1);
        const p = mix(curve(from, ctl, hov, u), into, slot);
        place(jets[j], ...p, lerp(1.6, 1, slot) * z / 3, (1 - slot) * 0.2 * d * sin(t * 1.5), show * rise(t, 0.4, 1.2));
        if (slot < 1 && u > 0.6) pulses(c, ...p, t, 1.3, mint, 0.5 * (1 - slot), 160, 2, 4);
      });
      place(frame, x, y, z, 0, show);
      const lock = phase(t, 9.2, 11.4);
      if (lock > 0 && lock < 1) {
        for (let q = 0; q < 3; q++) { const u = clamp(lock - q * 0.08, 0, 1); ring(c, x, y + 292 * z, 60 + u * hypot(X, Y) * 1.1, rgba([white, mint, '#e8fff0'][q], 0.55 * (1 - u)), 20 * (1 - u) + 2); }
        streaks(c, X, Y, t, 2200, 1 - lock, 40, 800, '#e8fff0');
      }
      c.save(); c.globalAlpha *= 0.55; for (let q = 0; q < 2; q++) puffs(c, x + (q ? 1 : -1) * 90 * z, floorY, 220 * z, phase(t, 11.6 + q * 0.2, 14.6), 840 + q * 30, '#b8d0c4'); c.restore();

      // The marks light from the three partners' hearts, then the heartbeat, last and loudest.
      place(key, ...keyAt, kz, 0, rise(t, 31.4, 33) * show);
      const srcs = [[trP[0] + 30 * pS, trP[1] - 140 * pS], [tyP[0] - 40 * pS, tyP[1] - 190 * pS], ptP];
      for (let j = 0; j < 3; j++) {
        const at = 34 + [0.8, 0, 1.5][j], from = srcs[j], to = markAt(...keyAt, kz, j), u = phase(t, at - 1.5, at), ctl = [(from[0] + to[0]) / 2, min(from[1], to[1]) - 260];
        if (u > 0 && u < 1) {
          ribbon(c, Array.from({ length: 10 }, (_, q) => curve(from, ctl, to, ease(max(0, u - (9 - q) * 0.03)))), 8, team[j], 1);
          const p = curve(from, ctl, to, ease(u)); glow(c, ...p, 44, team[j], 0.9); disc(c, ...p, 9 * (1 - 0.5 * u), white);
        }
        const lit = rise(t, at, at + 0.3);
        if (lit > 0) glow(c, ...markAt(...keyAt, kz, j), 18 + 50 * gate(t, at, at + 0.1, at + 0.3, at + 1), team[j], lit);
      }
      const hub = hubOf(...keyAt, kz), last = gate(t, 36.8, 37.4, 39.6, 41);
      if (last > 0) { glow(c, ...hub, 150, mint, last * (0.5 + 0.5 * beatAt(t, 1.1, 37.4))); pulses(c, ...hub, t, 1.1, mint, last, hypot(X, Y) * 1.2, 3, 10, 37.4); }
      const callout = gate(t, 37.6, 38, 39.6, 40.4);
      if (callout > 0) { c.save(); c.globalAlpha *= callout; label(c, side ? min(X * 0.5, 420) : 0, side ? floorY - 300 : floorY + 520, 'ABARANGER!', wide ? 56 : 58, white); c.restore(); }
      if (t < 2.2) box(c, -X * 1.3, -Y * 1.3, 2.6 * X, 2.6 * Y, rgba('#eafff0', 1 - rise(t, 0, 2.2)));
    }).finished;
  }

  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight = { duration: 40000, wake: false, trail, land };
  themes.abaranger = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
