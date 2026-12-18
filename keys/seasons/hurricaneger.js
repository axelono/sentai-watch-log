// Hurricaneger (2002) — Eye of the Storm. Wind ninjas against space ninjas, told through the key's cyclone fan
// rather than retold beat for beat. Premise only: the Jakanja, space ninjas out to destroy Earth, fall on a ninja
// school; three of its students take up the Hurricane Gyro and Shinobi Medals as air (red), water (blue) and earth
// (yellow). Act 1 is a storm: Jakanja stars rain from a rift, three element funnels rise in depth and twist into one
// cyclone with the key in its eye. Act 2 flies inside the cyclone wall with the thruster pack. Act 3 is the calm after,
// a dawn courtyard where the pack locks on. Others are only hinted, with no colour or identity: a crosswind from
// nowhere, three shadows on the far wall of the cyclone, and a shadow that bows on a lit paper screen.
// Drawing is built for depth (2026-12-18, after Axel's note that Flashman is the bar): 3D funnels drawn in a back
// pass and a front pass, banked tunnels with a drifting vanishing point, three-stop gradients and rim light on shapes.
(function (root) {
  'use strict';
  const { themes, svgEl, pageLayer, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, mix, polar, line, poly, disc, fade, glow,
    theatre, pose, box, ring, label, path } = root.SentaiKeyTurnKit.canvas;
  const { sin, cos, PI, min, max, floor, hypot, abs, pow } = Math;
  const frac = n => n - floor(n);
  const sides = [-1, 1];
  const ease = u => u * u * (3 - 2 * u);
  const rgba = (hex, a) => hex + Math.round(clamp(a, 0, 1) * 255).toString(16).padStart(2, '0');
  const light = (col, u = 0.5) => tint(col, '#ffffff', u), deep = (col, u = 0.55) => tint(col, '#000000', u);
  const curve = (a, k, b, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * k[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * k[1] + u * u * b[1]];
  // How far a value that eases from 0 to 1 per second between a and b has carried by t (the integral of rise).
  const ramp = (t, a, b) => { const u = phase(t, a, b); return (b - a) * (u * u * u - 0.5 * u * u * u * u) + max(0, t - b); };

  const red = '#e8382f', blue = '#2a7ee6', yellow = '#f4c531';
  const team = [blue, red, yellow];             // the key's three marks, left to right; red takes the middle
  const kinds = ['water', 'air', 'earth'];
  const elementCols = { air: ['#ffffff', '#ffd2cc', red, '#b9c9e6'], water: [blue, '#8fd0ff', '#e3f4ff', '#1f4f9e'], earth: [yellow, '#c99a4a', '#f6e0a6', '#7a5626'] };
  const orange = '#ffad58', teal = '#27696a', white = '#ffffff', mist = '#eaf7f4', dawn = '#fff1dc';
  const violet = '#a070ff', ink = '#0b0912', eyeC = '#ff3b4e';
  const leafC = ['#e9a04a', '#d9732f', '#9bbf4a', '#f2c45a'];
  const markAt = (x, y, z, i) => [x + z * (i - 1) * 22, y + z * 84];
  const hubOf = (x, y, z) => [x, y + z * 18];
  const blade = [[0, 0], [12, -24], [34, -36], [58, -32], [32, -18], [16, 6]];

  // ---- Drawing helpers ----

  // The key's cyclone fan, drawn large: four shaded blades with a lit edge, ghosts for speed.
  function fan(c, x, y, R, ang, alpha, blur = 0) {
    if (alpha <= 0 || R <= 2) return;
    const s = R / 60, ghosts = blur > 0.05 ? 6 : 1;
    pose(c, x, y, s);
    glow(c, 0, 0, 70, orange, 0.5 * alpha);
    for (let g = ghosts - 1; g >= 0; g--) {
      c.save(); c.globalAlpha *= alpha * (g ? 0.16 * blur : 1);
      c.rotate(ang - g * 0.18 * blur);
      for (let b = 0; b < 4; b++) {
        c.rotate(PI / 2);
        poly(c, blade, g ? orange : fade(c, 0, 0, 58, -32, '#b85a14', orange, '#ffe2b0'), g ? null : '#7a3a0c', 1.2);
        if (!g) { poly(c, [[12, -24], [34, -36], [58, -32], [34, -30]], 'rgba(255,255,255,0.35)'); line(c, [[16, 6], [32, -18], [58, -32]], 'rgba(90,40,10,0.45)', 1.5); }
      }
      c.restore();
    }
    c.globalAlpha *= alpha;
    disc(c, 0, 0, 12, fade(c, -8, -8, 8, 8, '#4fa3a4', teal, '#0f3a3b')); ring(c, 0, 0, 12, '#0f3a3b', 2);
    disc(c, 0, 0, 4.5, fade(c, 0, -4, 0, 4, '#ffe2b0', orange, '#b85a14'));
    c.restore();
  }
  function cloud(c, x, y, r, top, bot, hi = '#ffffff', hiA = 0.18) {
    if (r <= 0) return;
    pose(c, x, y, r); c.scale(1, 0.56);
    for (let j = 0; j < 12; j++) {
      const rr = (26 + noise(j + 5) * 80) * (0.5 + 0.5 * sin((j + 0.5) * PI / 12)), xx = -150 + j * 27, yy = -rr * 0.7 + 12 * sin(j * 1.7);
      disc(c, xx, yy, rr, fade(c, xx, yy - rr, xx, yy + rr, top, bot));
      disc(c, xx + 10, yy - rr * 0.3, rr * 0.55, rgba(hi, hiA));
    }
    c.restore();
  }
  function bolt(c, x, y, ex, ey, seed, a) {
    if (a <= 0) return;
    const pts = [[x, y]];
    for (let j = 1; j < 16; j++) { const [px, py] = mix([x, y], [ex, ey], j / 16); pts.push([px + (noise(j + seed) - 0.5) * 70, py]); }
    pts.push([ex, ey]);
    c.save(); c.globalAlpha *= a;
    line(c, pts, rgba('#b9a8ff', 0.4), 14); line(c, pts, white, 2.6);
    const k = 6 + floor(noise(seed + 3) * 5), br = [pts[k]], dir = noise(seed + 9) > 0.5 ? 1 : -1;
    for (let j = 1; j < 7; j++) br.push([pts[k][0] + j * 18 * dir + (noise(j + seed + 20) - 0.5) * 30, pts[k][1] + j * 26]);
    line(c, br, rgba('#b9a8ff', 0.35), 8); line(c, br, white, 1.6);
    glow(c, x, y + 30, 200, '#b9a8ff', 0.6);
    c.restore();
  }
  // A mountain spire: a shaded body, a lit face, a rim of light and a few ledges.
  function peak(c, x, base, h, w, litCol, shadeCol, rimCol, seed) {
    const top = [x + w * 0.06, base - h], L = [], R = [];
    for (let i = 0; i <= 8; i++) { const u = i / 8; L.push([lerp(x - w, top[0], u) + (noise(i + seed) - 0.5) * w * 0.12 * (1 - u), lerp(base, top[1], pow(u, 0.85))]); }
    for (let i = 8; i >= 0; i--) { const u = i / 8; R.push([lerp(x + w, top[0], u) + (noise(i + seed + 30) - 0.5) * w * 0.12 * (1 - u), lerp(base, top[1], pow(u, 0.8))]); }
    poly(c, L.concat(R), fade(c, x, top[1], x, base, shadeCol, deep(shadeCol, 0.5)));
    const mid = [x + w * 0.12, base];
    poly(c, L.concat([top, [lerp(top[0], mid[0], 0.5) + w * 0.06, lerp(top[1], base, 0.45)], mid]), fade(c, x - w, base, top[0], top[1], rgba(litCol, 0.05), rgba(litCol, 0.85)));
    line(c, L.slice(3).concat([top]), rgba(rimCol, 0.9), 3);
    for (let i = 0; i < 4; i++) {
      const u = 0.25 + i * 0.16, p = mix(L[floor(u * 8)], R[8 - floor(u * 8)], 0.3 + 0.4 * noise(i + seed + 60));
      line(c, [p, [p[0] + w * 0.22, p[1] + 6]], rgba(rimCol, 0.35), 2);
    }
  }
  // A Jakanja star: four faceted blades, a violet edge, an optional comet tail behind it. cut -1 or 1 draws one half,
  // for a star sliced in two.
  function shuriken(c, x, y, r, a, o = {}) {
    if (r <= 0.5) return;
    if (o.tail) {
      const [vx, vy] = o.tail, len = hypot(vx, vy) || 1, nx = -vy / len, ny = vx / len, w = r * 0.55;
      poly(c, [[x + nx * w, y + ny * w], [x - vx, y - vy], [x - nx * w, y - ny * w]], fade(c, x, y, x - vx, y - vy, rgba(white, 0.9), rgba(violet, 0.55), rgba(violet, 0)));
    }
    glow(c, x, y, r * 2.2, violet, o.glow ?? 0.7);
    pose(c, x, y, 1, a);
    for (let k = 0; k < 4; k++) {
      if (o.cut && ((k < 2) !== (o.cut < 0))) continue;
      c.save(); c.rotate(k * PI / 2);
      poly(c, [[0, 0], [r, 0], [r * 0.3, -r * 0.3]], fade(c, 0, -r * 0.3, r, 0, '#efeaff', '#a89fc8', '#5a5278'));
      poly(c, [[0, 0], [r, 0], [r * 0.3, r * 0.3]], fade(c, 0, 0, r, r * 0.3, '#463e60', '#2a2438', '#14101c'));
      line(c, [[r * 0.3, -r * 0.3], [r, 0], [r * 0.3, r * 0.3]], rgba(violet, 0.9), max(1.2, r * 0.05));
      c.restore();
    }
    if (o.cut) line(c, [[-r * 0.8, -r * 0.8], [r * 0.8, r * 0.8]], white, max(2, r * 0.08));
    disc(c, 0, 0, r * 0.16, ink); ring(c, 0, 0, r * 0.16, '#c9b8ff', max(1, r * 0.04));
    c.restore();
  }
  function shards(c, x, y, u, n, seed, cols, spread, size) {
    if (u <= 0 || u >= 1) return;
    c.save(); c.globalAlpha *= 1 - rise(u, 0.5, 1);
    for (let j = 0; j < n; j++) {
      const a = j * 2.4 + noise(j + seed), d = spread * u * (0.3 + noise(j + seed + 1)), p = polar(x, y + 120 * u * u, a, d), s = size * (0.4 + noise(j + seed + 2)), col = cols[j % cols.length];
      pose(c, ...p, 1, a + u * 9 * (noise(j + seed + 3) - 0.5));
      poly(c, [[-s, 0], [0, -s * 0.5], [s * 0.8, s * 0.2], [0, s * 0.6]], fade(c, 0, -s, 0, s, light(col), col, deep(col)));
      c.restore();
    }
    c.restore();
  }
  // The Jakanja's way in: a jagged tear in the sky, black at its heart, with a violet rim and sparks.
  function rift(c, x, y, w, h, open, t) {
    if (open <= 0.01) return;
    const n = 18, topE = [], botE = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, e = sin(u * PI) * h * open * (0.7 + 0.3 * noise(i + 500)), j = (noise(i + 510) - 0.5) * 16 * open;
      topE.push([x - w / 2 + w * u + j, y - e]); botE.push([x - w / 2 + w * u - j, y + e]);
    }
    glow(c, x, y, w * 0.9, violet, 0.75 * open);
    poly(c, topE.concat(botE.slice().reverse()), fade(c, x, y - h, x, y + h, '#3a1460', '#05020a', '#3a1460'), '#e8d4ff', 3);
    c.save(); c.globalAlpha *= open;
    for (let i = 0; i < 26; i++) {
      const an = t * (1.2 + noise(i + 520)) + i * 1.3, rr = (0.1 + 0.85 * noise(i + 521)) * w * 0.45;
      c.beginPath(); c.ellipse(x, y, rr, rr * h / w * 1.4, 0, an, an + 0.9); c.lineWidth = 1 + 3 * noise(i + 522); c.strokeStyle = rgba(i % 3 ? violet : '#ff5ca8', 0.55); c.stroke();
    }
    for (let i = 0; i < 14; i++) { const u = frac(noise(i + 530) + t * 0.6), p = (i % 2 ? topE : botE)[1 + floor(noise(i + 531) * (n - 1))]; disc(c, p[0] + (noise(i + 532) - 0.5) * 40 * u, p[1] + (i % 2 ? -1 : 1) * 60 * u, 3 * (1 - u), '#efe0ff'); }
    c.restore();
  }
  function mothership(c, x, y, s, t, a) {
    if (a <= 0) return;
    pose(c, x, y, s); c.globalAlpha *= a;
    glow(c, 0, 40, 360, violet, 0.45);
    for (let i = 0; i < 12; i++) { const lx = -220 + i * 40, sw = sin(t * 3 + i) * 10; line(c, [[lx, 26], [lx - 12 + sw, 70], [lx - 4 + sw, 96]], '#3b2d4c', 5); }
    path(c, 'M-280 0 Q-220 -74 0 -84 Q220 -74 280 0 Q190 44 0 50 Q-190 44 -280 0Z', fade(c, 0, -84, 0, 50, '#6c5a8e', '#2a1f36', '#0c0812'), violet, 2.5);
    path(c, 'M-130 -62 Q0 -140 130 -62Z', fade(c, 0, -140, 0, -62, '#8a78b0', '#3b2d4c', '#1a1224'), '#c9b8ff', 2);
    path(c, 'M-250 -10 Q0 -60 250 -10', null, 'rgba(255,255,255,0.25)', 3);
    for (let i = 0; i < 7; i++) line(c, [[-240 + i * 80, -40 + abs(i - 3) * 8], [-230 + i * 80, 30]], 'rgba(0,0,0,0.35)', 2);
    for (let i = 0; i < 9; i++) { const fl = 0.6 + 0.4 * sin(t * 6 + i * 1.3); glow(c, -200 + i * 50, 20, 26, eyeC, fl); disc(c, -200 + i * 50, 20, 4, '#ffd0d6'); }
    poly(c, [[-40, 48], [40, 48], [120, 260], [-120, 260]], fade(c, 0, 48, 0, 260, rgba(violet, 0.35), rgba(violet, 0)));
    c.restore();
  }
  // Something carried in a funnel: a leaf, a droplet, a rock or a dark shard.
  function bit(c, kind, x, y, sz, rot, col) {
    pose(c, x, y, 1, rot);
    if (kind === 'water') { disc(c, 0, 0, sz * 0.7, fade(c, 0, -sz, 0, sz, '#e8f6ff', col, deep(col, 0.3))); disc(c, -sz * 0.2, -sz * 0.25, sz * 0.22, white); }
    else if (kind === 'earth') { poly(c, [[-sz, 0], [-sz * 0.4, -sz * 0.8], [sz * 0.8, -sz * 0.4], [sz, sz * 0.5], [0, sz * 0.8]], fade(c, 0, -sz, 0, sz, light(col, 0.4), col, deep(col, 0.5))); }
    else if (kind === 'dark') { poly(c, [[-sz, 0], [0, -sz * 0.4], [sz, 0], [0, sz * 0.4]], fade(c, -sz, 0, sz, 0, '#2a1838', violet, '#efe0ff')); }
    else { c.beginPath(); c.ellipse(0, 0, sz, sz * 0.42, 0, 0, tau); c.fillStyle = fade(c, -sz, 0, sz, 0, deep(col, 0.25), col, light(col, 0.4)); c.fill(); line(c, [[-sz, 0], [sz, 0]], rgba(deep(col, 0.5), 0.6), 1); }
    c.restore();
  }
  // A funnel in depth. pass -1 draws the half behind its axis (and the inner glow), pass 1 the half in front, so things
  // drawn between the two passes sit inside it. v: x, y0 (bottom), y1 (top), r0, r1, lean (top's shift), cols, spin,
  // a (alpha), w (stroke scale), kind and debris (what it carries), ds (debris size), n (bands), seed.
  function vortex(c, v, t, pass) {
    if (!v.a || v.a <= 0) return;
    const N = v.n || 18, cols = v.cols, seed = v.seed || 0, spin = v.spin || 1;
    const rad = u => lerp(v.r0, v.r1, pow(u, 1.25));
    const axis = u => [v.x + (v.lean || 0) * u * u + sin(t * 1.7 + u * 5 + seed) * rad(u) * 0.08, lerp(v.y0, v.y1, u)];
    c.save(); c.globalAlpha *= v.a;
    if (pass < 0) for (let i = 0; i < 7; i++) { const u = i / 6; glow(c, ...axis(u), rad(u) * 1.1, cols[i % cols.length], 0.16); }
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1), [cx, cy] = axis(u), r = rad(u), ry = r * 0.2;
      for (let k = 0; k < 4; k++) {
        const a0 = spin * t * (3.4 - u * 1.8) + k * tau / 4 + noise(i * 7 + k + seed) * 2, len = 0.9 + 1.1 * noise(i * 3 + k + 40 + seed);
        const col = cols[(i + k) % cols.length], w = (2 + 7 * (1 - u * 0.5)) * (0.6 + 0.7 * noise(i + k * 11 + seed)) * (v.w || 1);
        let seg = [];
        const flush = () => {
          if (seg.length > 1) {
            if (pass > 0) { line(c, seg, rgba(col, 0.92), w); line(c, seg, rgba(white, 0.4), w * 0.25); }
            else line(c, seg, rgba(deep(col, 0.4), 0.7), w * 0.7);
          }
          seg = [];
        };
        for (let q = 0; q <= 12; q++) {
          const an = a0 + spin * len * q / 12, sn = sin(an);
          if ((sn >= 0) === (pass > 0)) seg.push([cx + cos(an) * r, cy + sn * ry]); else flush();
        }
        flush();
      }
    }
    for (let j = 0; j < (v.debris || 0); j++) {
      const u = frac(noise(j + 300 + seed) + t * 0.06), an = noise(j + 301 + seed) * tau + spin * t * (2.4 + noise(j + 302) * 2.2), sn = sin(an);
      if ((sn >= 0) !== (pass > 0)) continue;
      const [cx, cy] = axis(u), r = rad(u) * (1.05 + 0.3 * noise(j + 303)), sz = (3 + 6 * noise(j + 304)) * (1 + 0.5 * sn) * (v.ds || 1);
      bit(c, v.kind, cx + cos(an) * r, cy + sn * r * 0.2, sz, an * 2 + j, v.kind === 'air' ? leafC[j % 4] : cols[j % cols.length]);
    }
    c.restore();
  }
  // A ninja, drawn as a shaded figure with a rim of light and a long scarf. Feet at y, about 140 units tall. o: suit (0
  // to 1, training wear to suited), leap (0 to 1), crouch, run, step, arms (0 down to 1 up), bow, dir, alpha, scarf.
  function ninja(c, x, y, s, a, t, col, o = {}) {
    const suit = o.suit ?? 1, leap = o.leap || 0, crouch = o.crouch || 0, run = o.run || 0, st = o.step || 0, arms = o.arms || 0, al = o.alpha ?? 1;
    if (al <= 0 || s <= 0) return;
    pose(c, x, y, s, a); c.scale(o.dir || 1, 1); c.globalAlpha *= al;
    const base = suit > 0.5 ? col : '#2c3342', shade = deep(base, 0.6), hi = light(base, 0.55);
    const fill = (y0, y1) => fade(c, -18, y0, 18, y1, hi, base, shade);
    const hip = [0, -62 * (1 - 0.35 * crouch) + 18 * leap], sw = sin(st) * 0.9 * run;
    for (const d of [1, -1]) {
      const ph = d * sw;
      let knee = [hip[0] + 6 * d + sin(ph) * 22, hip[1] + 34 * (1 - 0.4 * crouch)], foot = [hip[0] + 6 * d + sin(ph) * 32, -max(0, sin(ph)) * 12 * run];
      if (leap) { knee = mix(knee, [d > 0 ? 26 : -30, hip[1] + (d > 0 ? 6 : 28)], leap); foot = mix(foot, [d > 0 ? 8 : -56, hip[1] + 40], leap); }
      line(c, [hip, knee, foot], d > 0 ? deep(base, 0.3) : deep(base, 0.5), 11);
      line(c, [knee, foot], suit > 0.5 ? '#f2f2f2' : '#1a1e2a', 5);
      line(c, [foot, [foot[0] + 8, foot[1] + 1]], '#111318', 6);
    }
    c.save(); c.translate(...hip); c.rotate((o.bow || 0) + 0.3 * run + 0.5 * leap);
    const sc = o.scarf || (suit > 0.5 ? light(col, 0.15) : col), sp = [];
    for (let i = 0; i < 11; i++) sp.push([-6 - i * 10 * (1 + leap + run * 0.5), -50 + sin(t * 9 - i * 0.7) * i * 1.6 + i * (2.2 - leap * 2)]);
    const top = sp.map(([px, py], i) => [px, py - 6 * (1 - i / 11)]), bot = sp.map(([px, py], i) => [px, py + 6 * (1 - i / 11)]).reverse();
    poly(c, top.concat(bot), fade(c, sp[0][0], 0, sp[10][0], 0, sc, rgba(sc, 0.85), rgba(sc, 0)));
    path(c, 'M-14 2 L14 2 L20 -48 L-20 -48Z', fill(-48, 2), null);
    line(c, [[16, 0], [20, -46]], rgba(white, 0.45), 2.5);
    if (suit > 0) {
      c.save(); c.globalAlpha *= suit;
      poly(c, [[-15, -46], [0, -24], [15, -46], [8, -46], [0, -33], [-8, -46]], '#f4f4f4');
      box(c, -15, -6, 30, 6, '#14161c'); disc(c, 0, -3, 3.4, fade(c, 0, -6, 0, 0, '#ffffff', '#b9c0c9'));
      c.restore();
    } else box(c, -15, -6, 30, 5, '#141820');
    for (const d of [-1, 1]) {
      const rs = run ? -sw * d : 0, sh = [d * 17, -44];
      const elbow = [d * (22 + arms * 6) + sin(rs) * 14 - leap * 10, -24 - arms * 40], hand = [d * (24 + arms * 8) + sin(rs) * 22 - leap * 22, -4 - arms * 76 - leap * 10];
      line(c, [sh, elbow, hand], d > 0 ? base : shade, 9);
      disc(c, ...hand, 5, suit > 0.5 ? '#f4f4f4' : '#d8b08c');
    }
    disc(c, 0, -64, 15, fade(c, -10, -80, 10, -50, hi, base, shade));
    if (suit > 0.5) {
      poly(c, [[-11, -70], [11, -70], [9, -58], [0, -53], [-9, -58]], fade(c, 0, -70, 0, -53, '#3a3f4a', '#0b0c10'));
      line(c, [[-5, -68], [4, -66]], rgba(white, 0.55), 1.5);
      line(c, [[0, -79], [0, -71]], '#f4f4f4', 3);
    } else { box(c, -12, -68, 24, 7, '#0e1016'); disc(c, -4, -64, 1.5, '#e8e8e8'); disc(c, 5, -64, 1.5, '#e8e8e8'); }
    c.beginPath(); c.arc(0, -64, 15, -1.4, -0.2); c.lineWidth = 2.5; c.strokeStyle = rgba(white, 0.5); c.stroke();
    if (o.flash) glow(c, 0, -40, 120, white, o.flash);
    c.restore(); c.restore();
  }
  function streaks(c, X, Y, t, v, a, n, seed, col = white, y0 = -Y, y1 = Y) {
    if (a <= 0) return;
    const W = 2 * X + 600, dir = v < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const sp = 0.6 + 0.8 * noise(i + seed + 1), y = lerp(y0, y1, noise(i + seed));
      const x = -X - 300 + frac(noise(i + seed + 2) + t * v * sp / W) * W, len = (60 + 170 * noise(i + seed + 3)) * dir;
      line(c, [[x, y], [x - len * 0.5, y + 3 * sin(t * 3 + i)], [x - len, y]], rgba(col, a * (0.2 + 0.5 * noise(i + seed + 4))), 1 + 2.5 * noise(i + seed + 5));
    }
  }
  function puffs(c, x, y, r, u, seed, col = '#e2d4b8') {
    if (u <= 0 || u >= 1) return;
    c.save(); c.globalAlpha *= 1 - u;
    for (let i = 0; i < 10; i++) {
      const an = i * tau / 10 + noise(i + seed), d = r * ease(u) * (0.5 + 0.6 * noise(i + seed + 1)), rr = r * (0.25 + 0.35 * u) * (0.7 + 0.5 * noise(i + seed + 2));
      const px = x + cos(an) * d, py = y + sin(an) * d * 0.35 - u * 20;
      disc(c, px, py, rr, fade(c, px, py - rr, px, py + rr, light(col, 0.5), col, deep(col, 0.25)));
    }
    c.restore();
  }
  // Wind ribbons: a tapered band along a curve, clear at its tail and bright at its head.
  function ribbon(c, pts, w, col, a) {
    if (a <= 0 || pts.length < 2) return;
    const top = [], bot = [];
    pts.forEach((p, i) => {
      const q = pts[min(i + 1, pts.length - 1)], o = pts[max(i - 1, 0)], dx = q[0] - o[0], dy = q[1] - o[1], l = hypot(dx, dy) || 1, ww = w * sin(PI * (i + 0.5) / pts.length);
      top.push([p[0] - dy / l * ww, p[1] + dx / l * ww]); bot.push([p[0] + dy / l * ww, p[1] - dx / l * ww]);
    });
    poly(c, top.concat(bot.reverse()), fade(c, ...pts[0], ...pts[pts.length - 1], rgba(col, 0), rgba(col, 0.7 * a), rgba(white, 0.9 * a)));
  }

  // ---- Act 1: Eye of the Storm ----
  async function charge({ rotor }) {
    const { X, Y, k, place, vector, shoot } = theatre(), rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('hurricaneger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, fs = wide ? 1 : 1.15, groundY = Y + 30;
    const spread = min(X * 0.6, 470), H0 = min(Y * 1.05, 640);
    const peaks = [0, 1, 2].map(j => { const h = [0.62, 0.82, 0.66][j] * H0, w = (j === 1 ? 260 : 220) * fs, x = (j - 1) * spread; return { x, h, w, top: [x + w * 0.06, groundY - h] }; });
    const kz = wide ? 0.5 : 0.6, eyeY = wide ? -Y * 0.6 : -Y * 0.56, kHome = [0, eyeY - 18 * kz];
    const riftAt = [min(X * 0.45, 420), wide ? -Y * 0.78 : -Y * 0.8], riftW = min(X * 0.7, 460);
    const shipAt = [riftAt[0] - 60, riftAt[1] + 70];
    const comets = Array.from({ length: 30 }, (_, i) => {
      const t0 = 7.4 + i * 0.44 + noise(i + 40) * 0.25, late = t0 > 22;
      const tgt = late ? [peaks[i % 3].x + (noise(i + 41) - 0.5) * 80, peaks[i % 3].top[1] - 120 - 200 * noise(i + 42)] : [lerp(-X * 0.9, X * 0.9, noise(i + 43)), lerp(-Y * 0.1, groundY - 80, noise(i + 44))];
      return { t0, late, from: [shipAt[0] + (noise(i + 45) - 0.5) * 200, shipAt[1]], tgt, fly: 0.9 + 0.4 * noise(i + 46) };
    });
    const flashes = [2.2, 5.1, 9.6, 13.4, 17.8, 24.5, 28.8, 32.2];
    const backClouds = Array.from({ length: 12 }, (_, i) => [lerp(-X - 100, X + 100, (i + noise(i + 60)) / 12), lerp(-Y * 1.02, -Y * 0.3, noise(i + 61)), (0.9 + 0.9 * noise(i + 62)) * fs]);
    const fog = Array.from({ length: 9 }, (_, i) => [lerp(-X - 120, X + 120, i / 8), groundY - 40 - 60 * noise(i + 70), (1 + 0.8 * noise(i + 71)) * fs]);
    const spin = t => t + 4 * ramp(t, 30, 38);
    const fanSpin = t => 0.4 * max(0, t - 35) + 11 * ramp(t, 35.6, 40.5);
    const lightAt = j => 37.6 + [0, 1.3, 0.6][j];

    await shoot(49000, (b, c, t) => {
      const enter = rise(t, 0, 2.6), kzNow = lerp(rect.width / 240 / k, kz, enter), kp = mix(start, kHome, enter), hub = hubOf(...kp, kzNow);
      const dawnU = rise(t, 41, 45), push = rise(t, 40.4, 44.6), flash = max(...flashes.map(f => gate(t, f, f + 0.06, f + 0.12, f + 0.5)));
      const shake = (gate(t, 40.3, 40.4, 40.8, 41.6) + 0.4 * flash) * 5;
      const zoom = 1 + 0.08 * rise(t, 30, 38) * (1 - rise(t, 41, 45));
      for (const ctx of [b, c]) { ctx.translate(sin(t * 53) * shake, cos(t * 47) * shake); ctx.scale(zoom, zoom); }

      // The sky: storm to dawn, lightning in the clouds.
      box(b, -X * 1.2, -Y * 1.2, 2.4 * X, 2.4 * Y, fade(b, 0, -Y, 0, Y, tint('#0a0c1e', '#3b6fb0', dawnU), tint('#2b2350', '#f0a77a', dawnU), tint('#4a3a5e', '#ffe3b4', dawnU)));
      if (flash > 0) box(b, -X * 1.2, -Y * 1.2, 2.4 * X, 2.4 * Y, rgba('#cbbcff', 0.25 * flash));
      for (let i = 0; i < 60; i++) disc(b, lerp(-X, X, noise(i + 80)), lerp(-Y, 0, noise(i + 81)), 1 + noise(i + 82), rgba(white, (0.25 + 0.3 * sin(t * 2 + i)) * (1 - dawnU)));
      if (dawnU > 0) glow(b, -X * 0.3, -Y * 0.2, X * 1.1, '#ffd49a', 0.6 * dawnU);
      rift(b, ...riftAt, riftW, 90, rise(t, 5.4, 8) * (1 - rise(t, 41.2, 43.4)), t);
      const shipIn = rise(t, 8, 11.4), shipGone = phase(t, 40.8, 42.8);
      if (shipGone < 0.05) mothership(b, shipAt[0] + 20 * sin(t * 0.5), lerp(riftAt[1] - 20, shipAt[1], shipIn), 0.75 * fs * lerp(0.3, 1, shipIn), t, shipIn);
      shards(b, ...shipAt, shipGone, 40, 900, ['#6c5a8e', '#2a1f36', violet, eyeC], max(X, Y) * 0.9, 34);
      for (const [cx, cy, r] of backClouds) {
        const d = hypot(cx - hub[0], cy - hub[1]) || 1, out = push * max(X, Y) * 1.5, x = cx + frac(t * 0.006 + noise(cx)) * 60 + (cx - hub[0]) / d * out, y = cy + (cy - hub[1]) / d * out;
        cloud(b, x, y, r, tint('#3a3260', '#ffe6c4', dawnU), tint('#141026', '#d98a7a', dawnU), flash > 0.2 ? '#d8ccff' : '#ffffff', 0.12 + 0.35 * flash);
      }
      for (let f = 0; f < flashes.length; f++) {
        const a = gate(t, flashes[f], flashes[f] + 0.04, flashes[f] + 0.1, flashes[f] + 0.35);
        if (a > 0) { const bx = lerp(-X * 0.8, X * 0.8, noise(f + 90)); bolt(b, bx, -Y * 0.8, bx + (noise(f + 91) - 0.5) * 300, -Y * 0.05, f * 31, a); }
      }
      // Far range behind the three spires.
      for (let i = 0; i < 9; i++) peak(b, lerp(-X - 100, X + 100, i / 8), groundY, H0 * (0.3 + 0.25 * noise(i + 100)), 200 * fs, tint('#5a5a8e', '#ffc8a0', dawnU), tint('#1c1830', '#6a5a7e', dawnU), tint('#8a7ab0', '#ffe8c8', dawnU), i * 13);

      // The giant fan behind the cyclone, then the funnels' back halves, then the spires.
      const R = min(X, Y) * 0.78 * rise(t, 35.2, 38.6), fanA = 0.34 * rise(t, 35.2, 37) * (1 - rise(t, 42.5, 46));
      fan(b, ...hub, R, fanSpin(t), fanA, rise(t, 37, 40.5));
      const grow = j => rise(t, 21.2 + j * 0.25, 28), merge = rise(t, 30, 34.6);
      const funnels = peaks.map((p, j) => ({
        x: p.top[0], y0: p.top[1] - 6, y1: lerp(p.top[1] - min(Y * 0.95, 560) * grow(j), eyeY + 90, merge), r0: 14 * fs, r1: lerp(130, 70, merge) * fs * grow(j),
        lean: -p.top[0] * merge, cols: elementCols[kinds[j]], spin: 1, a: grow(j) * (1 - rise(t, 34, 36.2)), kind: kinds[j], debris: 26, seed: j * 50, ds: fs
      }));
      const big = { x: 0, y0: peaks[1].top[1] - 10, y1: eyeY + 90, r0: 50 * fs, r1: min(X * 0.8, 600), lean: 0, cols: [red, white, blue, '#8fd0ff', yellow, '#c99a4a'],
        spin: 1, a: rise(t, 33.2, 35.6) * (1 - rise(t, 40.6, 43.4)), kind: 'air', debris: 70, seed: 7, n: 24, w: 1.5, ds: 1.4 };
      const T = spin(t);
      for (const v of funnels) vortex(b, v, T, -1);
      vortex(b, big, T, -1);
      peaks.forEach((p, j) => peak(b, p.x, groundY, p.h, p.w, tint('#7a6aa8', '#ffd0a8', dawnU), tint('#221c38', '#7a6a8a', dawnU), j === 1 ? tint('#d8ccff', '#ffffff', dawnU) : tint('#a898d0', '#fff0d8', dawnU), 200 + j * 9));

      // The three on the spires: silhouettes in the lightning, the leap, the change, then up into the funnels.
      const at = [];
      for (let j = 0; j < 3; j++) {
        const p = peaks[j].top, on = rise(t, 10.5 + j * 0.3, 12), lp = phase(t, 19.6 + j * 0.2, 21.4 + j * 0.2), suit = rise(t, 21 + j * 0.2, 21.8 + j * 0.2);
        let pos = [p[0], p[1]], leap = 0, ang = 0;
        if (lp > 0) { pos = curve(p, [p[0], p[1] - 260 * fs], [p[0], p[1] - 160 * fs], ease(lp)); leap = sin(lp * PI); }
        if (t > 21.4 + j * 0.2) {
          const climb = rise(t, 22, 30);
          pos = [lerp(p[0], (j - 1) * 120 * fs, merge) + sin(t * 1.3 + j) * 12, lerp(p[1] - 160 * fs - 160 * climb * fs, eyeY + 300 * fs, merge)];
          ang = 0.15 * sin(t * 2 + j); leap = 0.2;
        }
        at.push(pos);
        const arms = rise(t, 36.4, 37) * (1 - rise(t, 44, 45.5));
        ninja(c, ...pos, 0.85 * fs * on, ang, t, team[j], { suit, leap, arms, alpha: on * (1 - rise(t, 46, 47.6)), flash: gate(t, 21 + j * 0.2, 21.2 + j * 0.2, 21.4 + j * 0.2, 22.2 + j * 0.2), scarf: team[j], crouch: gate(t, 18.4, 19.2, 19.6, 20) * 0.6 });
        if (flash > 0 && t < 21) glow(c, pos[0], pos[1] - 60 * fs, 90 * fs, '#c9b8ff', 0.4 * flash);
      }
      const callout = gate(t, 21.4, 21.8, 24, 24.8);
      if (callout > 0) { c.save(); c.globalAlpha *= callout; label(c, 0, peaks[1].top[1] - 330 * fs, 'SHINOBI CHANGE!', wide ? 48 : 52, white); c.restore(); }
      for (const v of funnels) vortex(c, v, T, 1);
      vortex(c, big, T, 1);

      // Jakanja stars: a rain of comets from the rift. Early ones burst on the ground; late ones glance off the funnels.
      for (const cm of comets) {
        const u = phase(t, cm.t0, cm.t0 + cm.fly);
        if (u <= 0 || t > 41) continue;
        if (u < 1) {
          const p = mix(cm.from, cm.tgt, u), v = [(cm.tgt[0] - cm.from[0]) * 0.18, (cm.tgt[1] - cm.from[1]) * 0.18];
          shuriken(c, ...p, 14 * fs, t * 16 + cm.t0, { tail: v });
        } else {
          const h = phase(t, cm.t0 + cm.fly, cm.t0 + cm.fly + (cm.late ? 1.2 : 0.8));
          if (h >= 1) continue;
          if (cm.late) {
            const dir = cm.tgt[0] > 0 ? 1 : -1, p = [cm.tgt[0] + dir * h * 600, cm.tgt[1] - h * 260 + h * h * 300];
            shuriken(c, ...p, 14 * fs * (1 - 0.4 * h), t * 30, { glow: 0.5 * (1 - h) });
            if (h < 0.3) ring(c, ...cm.tgt, 20 + 90 * h, rgba(white, 1 - h / 0.3), 3);
          } else {
            glow(c, ...cm.tgt, 90 * fs, violet, 1 - h);
            ring(c, ...cm.tgt, 10 + 120 * h * fs, rgba('#d8c8ff', 1 - h), 4 * (1 - h) + 1);
            for (let s2 = 0; s2 < 8; s2++) { const an = s2 * tau / 8 + cm.t0, d = 90 * h * fs; line(c, [polar(...cm.tgt, an, d * 0.6), polar(...cm.tgt, an, d)], rgba('#ffe6ff', 1 - h), 2); }
          }
        }
      }

      // A crosswind: for a moment the air runs the other way, from somewhere unseen.
      const cross = gate(t, 32.8, 33.2, 34.2, 34.9);
      if (cross > 0) for (let i = 0; i < 10; i++) {
        const y = lerp(-Y * 0.5, Y * 0.6, noise(i + 140)), x0 = X + 200 - (2 * X + 600) * phase(t, 32.8 + noise(i + 141) * 0.3, 34.9);
        ribbon(c, Array.from({ length: 10 }, (_, q) => [x0 + q * 60, y + 18 * sin(q * 0.8 + t * 4 + i)]), 10, '#dfe7f0', cross);
      }

      // Three lights up the funnel into the marks; the eye flares.
      for (let j = 0; j < 3; j++) {
        const u = phase(t, lightAt(j) - 1.4, lightAt(j)), from = [at[j][0], at[j][1] - 80 * fs], to = markAt(...kp, kzNow, j);
        if (u > 0 && u < 1) {
          const ctl = [(from[0] + to[0]) / 2 + (j - 1) * 300, min(from[1], to[1]) - 120];
          ribbon(c, Array.from({ length: 10 }, (_, q) => curve(from, ctl, to, ease(max(0, u - (9 - q) * 0.03)))), 9, team[j], 1);
          const p = curve(from, ctl, to, ease(u)); glow(c, ...p, 48, team[j], 1); disc(c, ...p, 6, white);
        }
        const lit = rise(t, lightAt(j), lightAt(j) + 0.3) * (1 - rise(t, 47.4, 48.4));
        if (lit > 0) glow(c, ...markAt(...kp, kzNow, j), 26 * kzNow / 0.6 + 70 * gate(t, lightAt(j), lightAt(j) + 0.1, lightAt(j) + 0.3, lightAt(j) + 1.2), team[j], lit);
      }
      const eye = rise(t, 34, 36) * (1 - rise(t, 45, 47));
      if (eye > 0) glow(b, ...hub, 260 * fs, '#fff2d8', 0.5 * eye);
      const blast = phase(t, 40.3, 43.2);
      if (blast > 0 && blast < 1) {
        glow(c, ...hub, 300 + 400 * blast, orange, 1 - blast);
        for (let q = 0; q < 3; q++) ring(c, ...hub, 60 + max(0, blast - q * 0.08) * hypot(X, Y) * 1.6, rgba([white, '#ffd49a', '#cfeee8'][q], (1 - blast) * 0.8), 10 * (1 - blast) + 2);
        streaks(c, X, Y, t, 2600, 1 - blast, 50, 160, '#fff6e8');
      }

      // Low fog in front of the spires' feet, blown aside by the blast.
      for (const [fx, fy, r] of fog) cloud(c, fx + sin(t * 0.3 + fx) * 30 + push * (fx < 0 ? -1 : 1) * 300, fy, r, tint('#4a4070', '#ffe8cc', dawnU), tint('#1a1630', '#e6b08a', dawnU), '#ffffff', 0.1);

      place(key, kp[0] * zoom, kp[1] * zoom, kzNow * zoom, 0, 1 - rise(t, 47.4, 48.6));
      const wipe = rise(t, 45.4, 48.4);
      if (wipe > 0) { streaks(c, X, Y, t, 2600, wipe, 60, 380, '#cfeee8'); box(c, -X * 1.2, -Y * 1.2, 2.4 * X, 2.4 * Y, rgba(mist, rise(t, 46.4, 48.8))); }
    }).finished;
    if (rotor.isConnected && !reduced()) {
      const veil = pageLayer();
      svgEl('rect', { width: '100%', height: '100%', fill: mist }, veil);
      veil.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 900 }).finished.then(() => veil.remove(), () => veil.remove());
    }
  }

  // ---- Act 2: Inside the Wind. Written on a 46 s score and played faster. A banked flight down the cyclone's wall:
  // air, then water, then earth, the Jakanja's stars sliced in two, a dark counter-spin broken by the three, and out
  // into the dawn. ----
  function packPair({ vector }) {
    return sides.map(s => {
      const g = vector(root.SentaiRobot.render([23], { cradle: false }), -53, -91, 106, 182);
      const svg = g.firstElementChild;
      svg.setAttribute('viewBox', (s < 0 ? 40 : 254) + ' 56 106 182');
      svg.setAttribute('overflow', 'hidden');
      return g;
    });
  }
  const palettes = [
    [0, elementCols.air], [12, elementCols.water], [20, elementCols.earth], [26, [red, blue, yellow, white]],
    [33, ['#6a46a0', '#2a1838', violet, '#3a2550']], [37, [red, blue, yellow, '#fff2d8']]
  ];
  function paletteAt(s) {
    let i = 0;
    while (i + 1 < palettes.length && s >= palettes[i + 1][0]) i++;
    const [t0, cur] = palettes[i], prev = palettes[max(0, i - 1)][1], u = i ? rise(s, t0, t0 + 1.4) : 1;
    return cur.map((col, n) => tint(prev[n], col, u));
  }
  // The cyclone's wall from inside: rings of wind racing toward the camera from a vanishing point that drifts.
  function tunnel(c, X, Y, t, sp, centre, pal, alpha, spinDir) {
    if (alpha <= 0) return;
    const reach = hypot(X, Y) * 1.3, rad = q => 50 + q * q * reach;
    c.save(); c.globalAlpha *= alpha;
    glow(c, ...centre, reach * 0.5, '#cfe6ff', 0.35);
    glow(c, ...centre, 160, white, 0.6);
    for (let j = 0; j < 16; j++) {
      const q = (j + frac(sp)) / 16, r = rad(q), cen = mix(centre, [0, 0], q), fadeA = sin(min(1, q * 1.3) * PI * 0.5) * (1 - pow(q, 8));
      ring(c, ...cen, r, rgba(pal[j % 4], 0.07 * fadeA), 6 + 60 * q * q);
      for (let i = 0; i < 12; i++) {
        const a0 = i * tau / 12 + spinDir * (t * 0.9 + q * 2.6) + noise(i + j * 9) * 0.5, len = 0.35 + 0.4 * noise(i + j * 13 + 7);
        c.beginPath(); c.arc(...cen, r, a0, a0 + len);
        c.strokeStyle = rgba(pal[(i + j) % 4], 0.85 * fadeA); c.lineWidth = (3 + 24 * q * q) * (0.5 + noise(i + j * 3)); c.stroke();
        if (q > 0.4) { c.beginPath(); c.arc(...cen, r, a0 + len * 0.2, a0 + len * 0.6); c.strokeStyle = rgba(white, 0.35 * fadeA); c.lineWidth = 2 + 4 * q; c.stroke(); }
      }
    }
    for (let i = 0; i < 70; i++) {
      const q = frac(noise(i + 900) + sp * (0.8 + 0.6 * noise(i + 901)) / 4), an = noise(i + 902) * tau + spinDir * (t * 0.9 + q * 2.6), q2 = min(1, q + 0.08);
      const p0 = polar(...mix(centre, [0, 0], q), an, rad(q)), p1 = polar(...mix(centre, [0, 0], q2), an + spinDir * 0.2, rad(q2));
      line(c, [p0, p1], rgba(pal[i % 4], 0.8 * q), 1 + 5 * q * q);
    }
    c.restore();
  }
  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y, place, shoot } = sc, halves = packPair(sc);
    for (const p of pieces) p.style.visibility = 'hidden';
    const bs = max(0.85, min(1.15, min(X, Y) / 480)), vz = 0.92 * bs;
    const slots = [[-min(X * 0.5, 360), Y * 0.22], [0, Y * 0.32], [min(X * 0.5, 360), Y * 0.2]];
    const lead = [[12, 20], [0, 12], [20, 26]];           // the stretch of wall that matches each one's element
    const shots = [26.6, 27.3, 27.9, 28.6, 29.2, 30.0, 30.6, 31.3, 32.0].map((t0, i) => ({ t0, j: [1, 0, 2, 1, 2, 0, 1, 2, 0][i], a: noise(i + 950) * 6 }));
    const sky = dawnScene(X, Y);

    const job = shoot(duration, (b, c, ts) => {
      const s = ts * 46000 / duration, pal = paletteAt(s);
      const sp = s * 0.95 - 2.6 * ramp(s, 33, 34.2) + 2.6 * ramp(s, 36.8, 38), spinDir = s > 33.4 && s < 37 ? -1 : 1;
      const bank = 0.2 * sin(s * 0.35) + 0.25 * gate(s, 33, 34, 36.6, 37.6) * sin(s * 3);
      const centre = [sin(s * 0.5) * X * 0.18, cos(s * 0.37) * Y * 0.14 - Y * 0.05];
      const out = rise(s, 38.6, 43);
      box(b, -X * 1.3, -Y * 1.3, 2.6 * X, 2.6 * Y, fade(b, 0, -Y, 0, Y, '#05060c', deep(pal[0], 0.85), '#05060c'));
      if (out > 0) { b.save(); b.globalAlpha *= out; sky(b, s * 0.4, 0.6); b.restore(); }
      b.save(); b.rotate(bank);
      tunnel(b, X, Y, s, sp, centre, pal, 1 - out, spinDir);
      // What the wall carries: leaves, then droplets, then rocks, then dark shards in the counter-spin.
      const kind = s < 12 ? 'air' : s < 20 ? 'water' : s < 26 ? 'earth' : s > 33 && s < 37 ? 'dark' : 'air';
      for (let i = 0; i < 50; i++) {
        const q = frac(noise(i + 960) + sp * 0.25 * (0.7 + 0.6 * noise(i + 961))), an = noise(i + 962) * tau + s * 0.6, r = 50 + q * q * hypot(X, Y) * 1.2;
        const p = polar(...mix(centre, [0, 0], q), an, r);
        b.save(); b.globalAlpha *= (1 - out) * min(1, q * 3);
        bit(b, kind, ...p, 3 + 16 * q * q, an + s * 3 + i, kind === 'air' ? leafC[i % 4] : pal[i % 4]); b.restore();
      }
      // Three shadows run the far wall, then drop out of sight.
      const pace = gate(s, 6, 7.2, 11, 12.4);
      if (pace > 0) for (let i = 0; i < 3; i++) {
        const an = -2.2 + (s - 6) * 0.35 + i * 0.22, p = polar(...centre, an, 150 + 40 * i);
        ninja(b, ...p, 0.38 * bs, an + PI / 2, s, '#05060b', { suit: 0, run: 1, step: s * 13 + i * 2, alpha: pace * 0.85, scarf: '#05060b' });
      }
      b.restore();

      c.save(); c.rotate(bank * 0.6);
      const fly = rise(s, 38.8, 42.4), pos = [];
      for (let j = 0; j < 3; j++) {
        const lv = gate(s, lead[j][0] - 1.2, lead[j][0], lead[j][1] - 1.2, lead[j][1]), sl = slots[j];
        let p = [sl[0] * (1 - 0.35 * lv) + 30 * sin(s * 1.1 + j * 2), sl[1] - 60 * lv * bs + 26 * sin(s * 2 + j)];
        p = mix(p, [centre[0] + (j - 1) * 40, centre[1] + 40], fly);
        pos.push(p);
        const sz = bs * (1.3 + 0.45 * lv) * (1 - 0.8 * fly);
        if (lv > 0.05) glow(c, p[0], p[1] - 70 * sz, 140 * sz, team[j], 0.5 * lv);
        ninja(c, ...p, sz, -0.25 + 0.1 * sin(s * 1.6 + j), s, team[j], { leap: 0.8, arms: gate(s, 35, 35.5, 37, 37.6), scarf: team[j], alpha: 1 - rise(s, 42.4, 43.6) });
      }
      // The two halves, carried by blue and red. SVG doesn't share the canvas's bank, so turn their spots by hand.
      [[0, -1], [1, 1]].forEach(([j, d], h) => {
        const p = pos[j], at = [p[0] + 56 * bs * (1 - fly), p[1] - 150 * bs * (1 - 0.8 * fly)], ba = bank * 0.6;
        place(halves[h], at[0] * cos(ba) - at[1] * sin(ba), at[0] * sin(ba) + at[1] * cos(ba), vz * (1 - 0.7 * fly), ba + 0.12 * d + 0.08 * sin(s * 3), 1 - rise(s, 42.6, 43.6));
        glow(c, ...at, 70 * bs, '#bfe6ff', 0.35);
      });
      // Jakanja stars out of the vanishing point, each cut in two.
      for (const sh of shots) {
        const u = phase(s, sh.t0, sh.t0 + 0.9), tgt = [pos[sh.j][0] + 60, pos[sh.j][1] - 160 * bs];
        if (u <= 0) continue;
        if (u < 1) shuriken(c, ...mix(centre, tgt, u * u), 8 + 50 * u * u * bs, s * 18 + sh.a, { glow: 0.8 });
        else {
          const h = phase(s, sh.t0 + 0.9, sh.t0 + 1.8);
          if (h >= 1) continue;
          for (const d of sides) shuriken(c, tgt[0] + d * 220 * h, tgt[1] - 90 * h + 200 * h * h, 58 * bs, sh.a + d * h * 3, { cut: d, glow: 0.5 * (1 - h) });
          c.save(); c.globalAlpha *= 1 - h;
          c.beginPath(); c.arc(pos[sh.j][0], pos[sh.j][1] - 90 * bs, 150 * bs, -2.4, -0.2); c.lineWidth = 10 * (1 - h) + 2; c.strokeStyle = white; c.stroke();
          c.beginPath(); c.arc(pos[sh.j][0], pos[sh.j][1] - 90 * bs, 150 * bs, -2.1, -0.5); c.lineWidth = 3; c.strokeStyle = team[sh.j]; c.stroke();
          for (let q = 0; q < 10; q++) disc(c, ...polar(...tgt, q * 0.63 + sh.a, 160 * h), 3 * (1 - h), '#ffe6ff');
          c.restore();
        }
      }
      // The dark spin: the three link up and a ring of their wind breaks it.
      const link = gate(s, 35.2, 35.8, 36.8, 37.2);
      if (link > 0) for (let j = 0; j < 3; j++) { const p = [pos[j][0], pos[j][1] - 90 * bs], q = [pos[(j + 1) % 3][0], pos[(j + 1) % 3][1] - 90 * bs]; line(c, [p, q], rgba(team[j], link), 6); line(c, [p, q], rgba(white, link * 0.8), 2); }
      const breakU = phase(s, 36.8, 38.4);
      if (breakU > 0 && breakU < 1) {
        for (let q = 0; q < 3; q++) ring(c, 0, Y * 0.1, 40 + max(0, breakU - q * 0.06) * hypot(X, Y) * 1.3, rgba(team[q], 1 - breakU), 18 * (1 - breakU) + 2);
        glow(c, 0, Y * 0.1, 500 * breakU, white, 1 - breakU);
      }
      c.restore();
      const burst = gate(s, 42, 43, 44, 45.4);
      if (burst > 0) glow(c, 0, 0, max(X, Y) * 1.2, '#fff2d8', burst);
      const wipe = rise(s, 43.6, 46);
      if (wipe > 0) { streaks(c, X, Y, s, 2600, wipe, 50, 760, '#fff1dc'); box(c, -X * 1.3, -Y * 1.3, 2.6 * X, 2.6 * Y, rgba(dawn, rise(s, 44.4, 46))); }
      if (s < 1.3) box(c, -X * 1.3, -Y * 1.3, 2.6 * X, 2.6 * Y, rgba(mist, 1 - rise(s, 0, 1.3)));
    }, () => { for (const p of pieces) p.style.visibility = ''; });
    return job.stop;
  }

  // ---- The dawn: sky, sun and rays, clouds, layered hills. Shared by the end of Act 2 and all of Act 3. ----
  function dawnScene(X, Y) {
    const clouds = Array.from({ length: 10 }, (_, i) => [lerp(-X - 150, X + 150, (i + noise(i + 400)) / 10), lerp(-Y * 0.95, -Y * 0.35, noise(i + 401)), 0.6 + 0.9 * noise(i + 402)]);
    return (c, t, horizon) => {
      const hy = horizon * Y;
      box(c, -X * 1.3, -Y * 1.3, 2.6 * X, 2.6 * Y, fade(c, 0, -Y, 0, hy, '#2a4a8e', '#7a8ac8', '#f2a37a', '#ffe0b0'));
      const sun = [X * 0.28, hy - Y * 0.28], reach = hypot(X, Y) * 1.6;
      c.save(); c.translate(...sun);
      for (let i = 0; i < 14; i++) {
        const a = i * tau / 14 + t * 0.03, w = 0.05 + 0.04 * noise(i + 410);
        poly(c, [[0, 0], polar(0, 0, a - w, reach), polar(0, 0, a + w, reach)], fade(c, 0, 0, cos(a) * X, sin(a) * X, rgba('#fff0c8', 0.32), rgba('#fff0c8', 0)));
      }
      c.restore();
      glow(c, ...sun, X * 0.9, '#fff0c8', 0.9); disc(c, ...sun, 46, fade(c, 0, sun[1] - 46, 0, sun[1] + 46, '#fffdf0', '#ffe6a8'));
      for (const [cx, cy, r] of clouds) cloud(c, cx + frac(t * 0.004 + noise(cx)) * 80, cy, r, '#fff3e6', '#e89a8a', '#ffffff', 0.35);
      [['#9aa6d0', '#c8b8d8', 0.32], ['#6a7aa8', '#9a9ac0', 0.2], ['#3e4c78', '#5a6890', 0.1]].forEach(([top, bot, lift], li) => {
        c.beginPath(); c.moveTo(-X * 1.3, hy + 10);
        for (let i = 0; i <= 16; i++) c.lineTo(-X * 1.3 + 2.6 * X * i / 16, hy - Y * lift - 60 * noise(i + 420 + li * 20) - 30 * sin(i * 1.3 + li));
        c.lineTo(X * 1.3, hy + 10); c.closePath(); c.fillStyle = fade(c, 0, hy - Y * lift - 80, 0, hy, top, bot); c.fill();
      });
    };
  }
  function pine(c, x, base, h) {
    box(c, x - 6, base - h * 0.3, 12, h * 0.3, fade(c, x - 6, 0, x + 6, 0, '#5a3a24', '#2a1a10'));
    for (let i = 0; i < 4; i++) {
      const y = base - h * (0.22 + i * 0.2), w = h * (0.42 - i * 0.08);
      poly(c, [[x - w, y], [x + w, y], [x, y - h * 0.34]], fade(c, x - w, y, x + w, y - h * 0.2, '#4f8a5c', '#2a5a3a', '#16321f'));
      line(c, [[x - w, y], [x, y - h * 0.34]], 'rgba(255,220,170,0.35)', 2);
    }
  }
  // The school hall: steps, lit paper screens, deep eaves and a sweeping roof. shadow (0 to 1) shows a figure bowing
  // behind one screen.
  function hall(c, x, base, W, H, t, shadow, bow) {
    for (let i = 0; i < 3; i++) box(c, x - W * (0.26 + i * 0.04), base + 14 * i, W * (0.52 + i * 0.08), 14, fade(c, 0, base + 14 * i, 0, base + 14 * i + 14, '#d8c4a0', '#9a8462'));
    const L = x - W / 2 + 16, R = x + W / 2 - 16, top = base - H, n = 6;
    box(c, L, top, R - L, H, fade(c, L, top, R, base, '#8a5a34', '#5a3620'));
    for (let p = 0; p < n; p++) {
      const a = lerp(L, R, p / n) + 10, bb = lerp(L, R, (p + 1) / n), h = H * 0.66, py = top + 26;
      box(c, a, py, bb - a, h, fade(c, a, py, a, py + h, '#fff4d8', '#f6dca8', '#e8c088'));
      glow(c, (a + bb) / 2, py + h * 0.55, (bb - a) * 0.7, '#ffd890', 0.25 + 0.05 * sin(t * 3 + p));
      if (p === n - 2 && shadow > 0) {
        c.save(); c.beginPath(); c.rect(a, py, bb - a, h); c.clip();
        ninja(c, (a + bb) / 2, py + h + 4, h / 150, 0, t, '#2a1a10', { suit: 0, bow, alpha: 0.55 * shadow, scarf: '#2a1a10' });
        c.restore();
      }
      for (let q = 1; q < 4; q++) line(c, [[a, py + q * h / 4], [bb, py + q * h / 4]], 'rgba(90,50,20,0.45)', 1.5);
      line(c, [[(a + bb) / 2, py], [(a + bb) / 2, py + h]], 'rgba(90,50,20,0.45)', 1.5);
    }
    for (let p = 0; p <= n; p++) box(c, lerp(L, R, p / n), top, 10, H, fade(c, 0, top, 0, base, '#4a2a16', '#2a160a'));
    box(c, L - 10, top, R - L + 20, 22, 'rgba(20,10,5,0.45)');
    c.beginPath();
    c.moveTo(x - W / 2 - 80, top + 20);
    c.quadraticCurveTo(x - W * 0.44, top - 10, x - W * 0.36, top - 58);
    c.lineTo(x + W * 0.36, top - 58);
    c.quadraticCurveTo(x + W * 0.44, top - 10, x + W / 2 + 80, top + 20);
    c.lineTo(x + W / 2 + 46, top + 6); c.lineTo(x - W / 2 - 46, top + 6); c.closePath();
    c.fillStyle = fade(c, 0, top - 58, 0, top + 20, '#4a5a70', '#2a3444', '#151c26'); c.fill();
    for (let i = 0; i <= 16; i++) { const u = i / 16; line(c, [[lerp(x - W * 0.36, x + W * 0.36, u), top - 56], [lerp(x - W / 2 - 60, x + W / 2 + 60, u), top + 12]], 'rgba(0,0,0,0.22)', 2); }
    line(c, [[x - W * 0.37, top - 60], [x + W * 0.37, top - 60]], '#151c26', 11);
    line(c, [[x - W * 0.37, top - 64], [x + W * 0.37, top - 64]], 'rgba(255,220,170,0.45)', 2);
    for (const d of sides) disc(c, x + d * W * 0.37, top - 64, 9, '#151c26');
  }
  function lantern(c, x, base, s, lit) {
    box(c, x - 8 * s, base - 50 * s, 16 * s, 50 * s, fade(c, x - 8 * s, 0, x + 8 * s, 0, '#c8bca4', '#8a7e68'));
    box(c, x - 18 * s, base - 76 * s, 36 * s, 26 * s, fade(c, x - 18 * s, 0, x + 18 * s, 0, '#d8ccb4', '#9a8e78'));
    box(c, x - 9 * s, base - 70 * s, 18 * s, 14 * s, rgba('#ffd27a', lit)); glow(c, x, base - 63 * s, 60 * s, '#ffc860', lit * 0.8);
    poly(c, [[x - 28 * s, base - 76 * s], [x + 28 * s, base - 76 * s], [x + 6 * s, base - 98 * s], [x - 6 * s, base - 98 * s]], fade(c, 0, base - 98 * s, 0, base - 76 * s, '#b8ac94', '#7a6e58'));
  }

  // ---- Act 3: The Calm. A dawn courtyard. The halves ride the wind in and lock on, one gust rings the bay, the robot
  // lifts off its heels; a giant star falls out of a rift and the thrusters blow it apart; the three drop in on their
  // elements; their medals fly into the key; a shadow bows behind a paper screen; the fan winds down. ----
  async function land({ robot }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc, halves = packPair(sc);
    const frame = vector(root.SentaiRobot.render(22), -200, -223, 400, 560);
    const key = vector(root.SentaiKeys.renderKey('hurricaneger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, kz = 0.42, keyAt = [-min(X - 110, 380), -Y + 210], hub = hubOf(...keyAt, kz);
    const floorY = 40 + 337, hallBase = floorY - 150, HW = min(2 * X * 0.86, 1100);
    const side = X > 650, s3 = side ? 1.05 : 1.2;
    const three = j => side ? [min(X * 0.58, 480) + (j - 1) * 118, floorY + 40] : [(j - 1) * 150, floorY + 230];
    const arrive = j => 31.6 + [1.1, 2.4, 1.7][j];
    const riftAt = [min(X * 0.5, 420), -Y * 0.72], hover = [min(X * 0.42, 340), -170];
    const fanAng = t => 12 * max(0, t - 28.5) - 12 * ramp(t, 36, 40.5);
    const sky = dawnScene(X, Y);
    const leaves = Array.from({ length: 36 }, (_, i) => ({ a: noise(i + 600) * tau, r: 240 + 260 * noise(i + 601), y: lerp(-Y * 0.4, floorY + 40, noise(i + 602)), sp: 0.5 + 0.6 * noise(i + 603) }));

    await shoot(46000, (b, c, t) => {
      const fadeOut = rise(t, 41.5, 46), show = 1 - fadeOut;
      b.globalAlpha = c.globalAlpha = show;
      const lift = rise(t, 12, 13.2) * (1 - rise(t, 15, 16.5)), blastG = gate(t, 19.4, 19.7, 20.4, 21.4);
      const shake = (lift > 0.1 || blastG > 0.1) ? sin(t * 60) * 3 : 0;
      const z = lerp(1, m.a / k, fadeOut), x = lerp(0, (m.e + 200 * m.a) / k - X, fadeOut) + shake;
      const y = lerp(40 - 16 * lift, (m.f + 223 * m.d) / k - Y, fadeOut);

      // The courtyard at dawn.
      sky(b, t, hallBase / Y - 0.05);
      for (const d of sides) { pine(b, d * (X - 60), hallBase + 20, 340); pine(b, d * (X - 210), hallBase + 6, 260); pine(b, d * (X * 0.62), hallBase - 10, 200); }
      box(b, -X * 1.3, hallBase, 2.6 * X, Y * 1.3 - hallBase + 40, fade(b, 0, hallBase, 0, Y, '#d8c4a0', '#b89a72', '#8a7052'));
      for (let r = 0; r < 9; r++) { const yy = hallBase + (Y - hallBase) * pow((r + 1) / 9, 1.7); line(b, [[-X * 1.3, yy], [X * 1.3, yy]], 'rgba(90,64,40,0.28)', 1.5 + r * 0.2); }
      for (let i = -10; i <= 10; i++) line(b, [[i * 46, hallBase], [i * X * 0.36, Y]], 'rgba(90,64,40,0.22)', 1.5);
      box(b, -X * 1.3, hallBase, 2.6 * X, 40, 'rgba(255,230,190,0.25)');
      hall(b, 0, hallBase, HW, 250, t, gate(t, 33.4, 34.2, 35.4, 36.2), 0.6 * gate(t, 34.3, 34.7, 35, 35.4));
      for (const d of sides) lantern(b, d * min(X * 0.48, 430), floorY - 20, 1.3, 0.75 + 0.25 * sin(t * 7 + d));
      fan(b, ...hub, 150, fanAng(t), 0.45 * rise(t, 28.5, 30) * (1 - rise(t, 40, 42)), 1 - rise(t, 36, 40));

      // Leaves circling the robot: the half behind it here, the half in front on the front plane.
      const windSp = t * 0.5 + 2.5 * ramp(t, 9.2, 10.2) - 2.5 * ramp(t, 10.6, 12) + 1.6 * ramp(t, 19.5, 20.3) - 1.6 * ramp(t, 20.6, 22) - 0.4 * ramp(t, 36, 40);
      const leafDraw = (ctx, front) => leaves.forEach((lf, i) => {
        const an = lf.a + windSp * lf.sp, sn = sin(an);
        if ((sn > 0) !== front) return;
        const settle = rise(t, 36 + noise(i + 610) * 2, 40 + noise(i + 611) * 2);
        const px = x + cos(an) * lf.r * z, py = lerp(lf.y + 20 * sin(t + i), floorY + 60 + 50 * noise(i + 612), settle);
        bit(ctx, 'air', px, py, (6 + 4 * noise(i + 613)) * (1 + 0.5 * sn), an * 3 + i, leafC[i % 4]);
      });
      leafDraw(b, false);

      // Thruster flames, behind the robot.
      const jet = max(rise(t, 9.2, 9.6) * (1 - rise(t, 10.4, 11.4)), lift, blastG * 1.4);
      if (jet > 0) for (const d of sides) {
        const p = [x + d * 132 * z, y + 15 * z], len = (110 + 80 * jet + 24 * sin(t * 40 + d)) * z, ja = min(1, jet);
        poly(b, [[p[0] - 24 * z, p[1]], [p[0] + 24 * z, p[1]], [p[0] + d * 12 * z, p[1] + len]], fade(b, p[0], p[1], p[0], p[1] + len, rgba(white, ja), rgba('#9fdcff', ja * 0.8), rgba('#7fd0ff', 0)));
        glow(b, ...p, 90 * z, '#bfe6ff', ja);
      }

      // The halves ride a wind ribbon in, hover behind the shoulders, then lock on.
      const slot = rise(t, 7.6, 9.2);
      sides.forEach((d, j) => {
        const into = [x + d * 107 * z, y - 76 * z], hov = [into[0] + d * 150 * z, into[1] - 30 * z + 12 * sin(t * 2 + j)];
        const from = [d * (X + 220), -Y * 0.5], ctl = [d * X * 0.2, -Y * 0.9], u = rise(t, 0.6, 5.6);
        if (u > 0 && u < 1) ribbon(b, Array.from({ length: 14 }, (_, q) => curve(from, ctl, hov, max(0, u - (13 - q) * 0.03))), 16, j ? red : blue, 1);
        const p = mix(curve(from, ctl, hov, u), into, slot);
        place(halves[j], ...p, lerp(1.2, 1, slot) * z, (1 - slot) * 0.14 * d * sin(t * 1.5), show * rise(t, 0.4, 1.2));
      });
      place(frame, x, y, z, 0, show);

      // The lock-on gust, and the dust as the robot lifts.
      const gust = phase(t, 9.2, 11.4);
      if (gust > 0 && gust < 1) {
        for (let q = 0; q < 3; q++) { const u = clamp(gust - q * 0.08, 0, 1); ring(c, x, y - 76 * z, 80 + u * hypot(X, Y) * 1.2, rgba([white, '#ffe6c4', '#cfeee8'][q], 0.55 * (1 - u)), 22 * (1 - u) + 2); }
        streaks(c, X, Y, t, 2200, 1 - gust, 40, 800);
      }
      for (let q = 0; q < 2; q++) puffs(c, x + (q ? 1 : -1) * 140 * z, floorY, 360 * z, phase(t, 12.2 + q * 0.2, 15), 840 + q * 30);
      const dust = phase(t, 12.2, 14.8);
      if (dust > 0 && dust < 1) { c.beginPath(); c.ellipse(x, floorY, dust * (X + 300), dust * 80, 0, 0, tau); c.lineWidth = 30 * (1 - dust); c.strokeStyle = rgba('#e2d0aa', 0.7 * (1 - dust)); c.stroke(); }

      // The giant star: out of a rift, charging, then blown apart by the thrusters.
      rift(c, ...riftAt, min(X * 0.6, 420), 80, rise(t, 15.4, 16.4) * (1 - rise(t, 21, 22.6)), t);
      const drop = rise(t, 16, 17.4), broken = phase(t, 19.7, 22.4);
      if (t > 15.8 && broken < 0.05) {
        const p = mix(riftAt, hover, drop), r = 110 * (0.5 + 0.5 * drop), ch = rise(t, 17.4, 19.4);
        glow(c, ...p, r * 2.6, violet, 0.4 + 0.6 * ch);
        for (let i = 0; i < 16 * ch; i++) disc(c, ...polar(...p, i * 0.4 + t * 3, r * (1.6 - frac(t * 1.5 + i * 0.1))), 3, '#efe0ff');
        shuriken(c, ...p, r, t * (3 + 12 * ch), { tail: drop < 1 ? [(hover[0] - riftAt[0]) * 0.3, (hover[1] - riftAt[1]) * 0.3] : null, glow: 0.9 });
      }
      shards(c, ...hover, broken, 46, 950, ['#efeaff', '#a89fc8', '#463e60', violet], max(X, Y) * 0.8, 40);
      if (blastG > 0) {
        const u = phase(t, 19.4, 21.2);
        for (let q = 0; q < 2; q++) ring(c, x, y - 76 * z, 60 + max(0, u - q * 0.1) * hypot(X, Y) * 1.3, rgba(white, (1 - u) * 0.8), 14);
        ribbon(c, Array.from({ length: 12 }, (_, q) => { const p = mix([x + 80 * z, y - 120 * z], hover, q / 11); return [p[0], p[1] + sin(q + t * 9) * 14]; }), 70, '#dff4ff', blastG);
      }
      const tw = gate(t, 21.6, 21.9, 22.4, 23.2);
      if (tw > 0) { glow(c, ...riftAt, 60, white, tw); line(c, [[riftAt[0] - 34 * tw, riftAt[1]], [riftAt[0] + 34 * tw, riftAt[1]]], white, 2); line(c, [[riftAt[0], riftAt[1] - 34 * tw], [riftAt[0], riftAt[1] + 34 * tw]], white, 2); }

      // The three drop in on their elements: a small funnel around each, roll call, then the bow.
      const calls = [23.3, 24.4, 24.9];
      const funnelOf = j => { const p = three(j), u = gate(t, calls[j] - 0.4, calls[j] + 0.4, 27.6, 29.4); return { x: p[0], y0: p[1], y1: p[1] - 220 * s3, r0: 12, r1: 70 * s3, cols: elementCols[kinds[j]], spin: 1, a: u, kind: kinds[j], debris: 16, seed: j * 40, n: 12, w: 0.8, ds: 0.8 }; };
      for (let j = 0; j < 3; j++) vortex(c, funnelOf(j), t, -1);
      for (let j = 0; j < 3; j++) {
        const p = three(j), fall = phase(t, 22.4 + j * 0.3, calls[j]), from = [p[0] + 200, -Y - 200], ctl = [p[0] + 60, p[1] - 500];
        if (fall <= 0) continue;
        const at = fall < 1 ? curve(from, ctl, p, ease(fall)) : p;
        if (fall < 1) ribbon(c, Array.from({ length: 12 }, (_, q) => curve(from, ctl, p, ease(max(0, fall - (11 - q) * 0.04)))), 14, team[j], 1);
        const arms = gate(t, calls[j] - 0.1, calls[j] + 0.3, 28.4, 29.2), bow = 0.55 * gate(t, 30, 30.6, 31.4, 32);
        ninja(c, ...at, s3, 0, t, team[j], { leap: fall < 1 ? 0.8 : 0, arms, bow, scarf: team[j], crouch: gate(t, calls[j], calls[j] + 0.1, calls[j] + 0.2, calls[j] + 0.6) * 0.5 });
        if (fall >= 1) puffs(c, p[0], p[1], 120, phase(t, calls[j], calls[j] + 0.8), 870 + j * 10, ['#bfe2ff', '#f4f0ec', '#d8b878'][j]);
      }
      for (let j = 0; j < 3; j++) vortex(c, funnelOf(j), t, 1);
      const callout = gate(t, 26.6, 27, 28.4, 29);
      if (callout > 0) { c.save(); c.globalAlpha *= callout; label(c, side ? three(1)[0] : 0, side ? floorY - 260 : floorY + 340, 'HURRICANEGER!', wide ? 56 : 60, white); c.restore(); }

      // The medals fly into the key's marks.
      place(key, ...keyAt, kz, 0, rise(t, 28.5, 30) * show);
      for (let j = 0; j < 3; j++) {
        const from = [three(j)[0], three(j)[1] - 80 * s3], to = markAt(...keyAt, kz, j), u = phase(t, arrive(j) - 1.5, arrive(j)), ctl = [(from[0] + to[0]) / 2, min(from[1], to[1]) - 240];
        if (u > 0 && u < 1) {
          ribbon(c, Array.from({ length: 10 }, (_, q) => curve(from, ctl, to, ease(max(0, u - (9 - q) * 0.03)))), 8, team[j], 1);
          const p = curve(from, ctl, to, ease(u)), r = 11 * (1 - u * 0.6);
          glow(c, ...p, 44, team[j], 0.9); disc(c, ...p, r, fade(c, p[0], p[1] - r, p[0], p[1] + r, '#fff2b0', '#ffd36a', '#a77a1c')); ring(c, ...p, r, team[j], 3);
        }
        const lit = rise(t, arrive(j), arrive(j) + 0.3);
        if (lit > 0) glow(c, ...markAt(...keyAt, kz, j), 18 + 50 * gate(t, arrive(j), arrive(j) + 0.1, arrive(j) + 0.3, arrive(j) + 1), team[j], lit);
      }
      const flare = gate(t, 34.1, 34.4, 35, 37);
      if (flare > 0) glow(c, ...hub, 180, orange, flare);

      leafDraw(c, true);
      const stamp = rise(t, 39.2, 39.5);
      if (stamp > 0) {
        const sz = lerp(1.8, 1, stamp);
        c.save(); c.globalAlpha *= stamp; c.translate(keyAt[0] + 210, keyAt[1] + 40); c.rotate(-0.12); c.scale(sz, sz);
        box(c, -100, -32, 200, 64, fade(c, 0, -32, 0, 32, rgba('#d8423a', 0.9), rgba('#a82820', 0.9))); c.lineWidth = 4; c.strokeStyle = '#fff1e6'; c.strokeRect(-92, -25, 184, 50);
        label(c, 0, 9, 'GRADUATED', 26, '#fff1e6');
        c.restore();
      }
      if (t < 2.2) box(c, -X * 1.3, -Y * 1.3, 2.6 * X, 2.6 * Y, rgba(dawn, 1 - rise(t, 0, 2.2)));
    }).finished;
  }

  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight = { duration: 40000, wake: false, trail, land };
  themes.hurricaneger = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
