// Timeranger (2000) — The Hourglass Waist, rebuilt for depth (2026-12-18, after Hurricaneger set the bar). Officers of
// the year-3000 time police chase an escaped gang back to the year 2000, where a young man of that year joins them as
// red. One image carries all three acts: a giant hourglass with 3000 in its top bulb and 2000 in its bottom one, and
// the part, the waist belt, is the glass's own narrow middle; when it locks, the sand stops. Act 1 pulls back through
// the glass, the gang breaks out and dives through the neck, the team changes, and the camera circles the glass as it
// turns over. Act 2 chases the gang down the inside of the neck, a glass tunnel of years with sand pouring along its
// walls. Act 3 builds the hourglass round the robot. Premise only (the escape through time, the Chrono Changers, the
// compression freeze); a sixth member is only ever a colourless streak and an empty socket on the key.
// Drawing follows DESIGN.md "Building for depth": glass drawn in a back pass and a front pass so the cities, the sand
// and the robot sit inside it, three layers to every city, three-stop shading and rim light, hundreds of grains.
(function (root) {
  'use strict';
  const { themes, svgEl, pageLayer, lerp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, mix, polar, line, poly, disc, fade, glow,
    theatre, pose, box, ring, label, path, frac, rgba, light, deep, ribbon } = root.SentaiKeyTurnKit.canvas;
  const { sin, cos, PI, abs, min, max, floor, round, ceil } = Math;
  const sides = [-1, 1];

  const red = '#ff3b3b', pink = '#ff6fb8', blue = '#3d8bff', yellow = '#ffd23c', green = '#3fe07a';
  // The key's five marks, left to right. Red is the middle one and lights last, from the year 2000.
  const marks = [pink, blue, red, yellow, green];
  const officers = [0, 1, 3, 4];
  const teal = '#256576', lime = '#a7e571', sand = '#f2c36b', gold = '#ffdf8a', white = '#ffffff', cream = '#fff4c8';
  const gang = '#3a1650', gangTrim = '#ff8a2a', gangEye = '#ffe14a', violet = '#9b4dff', frost = '#c8f2ff';
  const echo = '#d8dde4', brass = '#c9a14a', night = '#0b1230';
  const ease3 = u => u * u * (3 - 2 * u);
  const curve3 = (a, k, b, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * k[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * k[1] + u * u * b[1]];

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
  // The glass as a volume. pass -1 is the back wall: a tint that is clearer in the middle than at the edges, and the
  // far halves of its round cross-sections seen through it. pass 1 is the front wall: a dark rim with a lit edge, broad
  // and thin shine bands, and the near halves of the cross-sections. yaw slides the shine as if the camera moved round.
  function glass(c, g, pass, a, yaw = 0) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a;
    const P = glassPath(g);
    const rings = (from, to, al) => {
      for (const half of [-1, 1]) for (let i = 1; i <= 6; i++) {
        const s = i / 6, [ex, ey] = edge(g, 1, half, s), rx = ex - g.x;
        c.beginPath(); c.ellipse(g.x, ey, rx, rx * 0.14, 0, from, to); c.strokeStyle = rgba('#bff6e6', al * (0.5 + 0.5 * s)); c.lineWidth = 1.6; c.stroke();
      }
      c.beginPath(); c.ellipse(g.x, g.y, g.n, g.n * 0.2, 0, from, to); c.strokeStyle = rgba(white, min(1, al * 1.6)); c.lineWidth = 2; c.stroke();
    };
    if (pass < 0) {
      c.fillStyle = fade(c, g.x - g.b, 0, g.x + g.b, 0, rgba('#5fd0c0', 0.26), rgba('#c8f2ff', 0.05), rgba('#5fd0c0', 0.3)); c.fill(P);
      c.fillStyle = fade(c, 0, g.y - g.ht, 0, g.y + g.hb, rgba(white, 0.08), rgba(white, 0), rgba(white, 0), rgba('#5fd0c0', 0.12)); c.fill(P);
      rings(PI, tau, 0.14);
    } else {
      c.strokeStyle = rgba('#0b3236', 0.85); c.lineWidth = 12; c.stroke(P);
      c.strokeStyle = fade(c, g.x - g.b, g.y - g.ht, g.x + g.b, g.y + g.hb, '#f4fff8', '#6fcab4', '#e8fff4'); c.lineWidth = 3.5; c.stroke(P);
      c.save(); c.clip(P);
      for (const half of [-1, 1]) for (const [side, off, wdt, al] of [[-1, 0.15 + 0.12 * yaw, 30, 0.13], [-1, 0.27 + 0.12 * yaw, 7, 0.32], [1, 0.1 - 0.1 * yaw, 12, 0.12], [1, 0.2 - 0.1 * yaw, 3, 0.3]]) {
        const pts = [];
        for (let s = 0.12; s <= 0.95; s += 0.055) { const [ex, ey] = edge(g, side, half, s); pts.push([lerp(ex, g.x, off), ey]); }
        line(c, pts, rgba(white, al), wdt);
      }
      c.restore();
      rings(0, PI, 0.2);
      glow(c, g.x - g.n * 0.4, g.y - 6, 30, white, 0.5);
    }
    c.restore();
  }
  // The stand: shaded caps top and bottom with the era engraved on their sides, and a turned post each side.
  function stand(c, g, a, labels) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a;
    for (const s of sides) {
      const px = g.x + s * (g.b + 30), y0 = g.y - g.ht, y1 = g.y + g.hb;
      box(c, px - 9, y0, 18, y1 - y0, fade(c, px - 9, 0, px + 9, 0, '#0e3a40', '#5fb6b0', teal, '#06181c'));
      line(c, [[px - 3, y0], [px - 3, y1]], rgba(white, 0.35), 2);
      for (const yy of [y0 + 40, g.y, y1 - 40]) {
        c.beginPath(); c.ellipse(px, yy, 15, 6, 0, 0, tau); c.fillStyle = fade(c, px - 15, yy, px + 15, yy, '#ffe6a0', brass, '#5a4214'); c.fill();
      }
    }
    for (const half of [-1, 1]) {
      const cy = g.y + half * (half < 0 ? g.ht : g.hb), W = g.b + 58, th = 34, top = cy - (half < 0 ? th * 0.7 : th * 0.3);
      box(c, g.x - W, top, 2 * W, th, fade(c, g.x - W, 0, g.x + W, 0, '#0c3036', '#4fa6a2', teal, '#0a2a30', '#04141a'));
      line(c, [[g.x - W, top + 2], [g.x + W, top + 2]], rgba(white, 0.4), 2);
      line(c, [[g.x - W, top + th], [g.x + W, top + th]], rgba('#020a0c', 0.7), 3);
      // The face you see: the underside lip of the top cap, the top face of the bottom one.
      const fy = half < 0 ? top + th : top;
      c.beginPath(); c.ellipse(g.x, fy, W, 12, 0, half < 0 ? 0 : PI, half < 0 ? PI : tau);
      c.fillStyle = fade(c, 0, fy - 12, 0, fy + 12, half < 0 ? '#0a2a30' : '#7fd8cc', half < 0 ? '#041418' : '#2f7e7e'); c.fill();
      if (labels > 0) {
        c.save(); c.globalAlpha *= labels;
        label(c, g.x + 1.5, top + th * 0.76 + 1.5, half < 0 ? '3000' : '2000', 25, '#03100f');
        label(c, g.x, top + th * 0.76, half < 0 ? '3000' : '2000', 25, lime);
        c.restore();
      }
    }
    c.restore();
  }
  function speckle(c, x, y, w, h, n, seed) {
    for (let i = 0; i < n; i++) disc(c, x + noise(i + seed) * w, y + noise(i + seed + 1) * h, 0.7 + 1.5 * noise(i + seed + 2), i % 3 ? rgba('#7a4a18', 0.35) : rgba('#fff8e0', 0.5));
  }
  // Sand: top is how full the top bulb is and bottom how full the bottom one is, each 0 to 1.
  function sandIn(c, g, top, bottom) {
    c.save(); c.clip(glassPath(g));
    const shade = (P, y0, y1) => {
      c.fillStyle = fade(c, 0, y0, 0, y1, '#ffeab0', sand, '#a06a28'); c.fill(P);
      c.save(); c.clip(P);
      c.fillStyle = fade(c, g.x - g.b, 0, g.x + g.b, 0, rgba('#4a2a0c', 0.5), rgba('#4a2a0c', 0), rgba('#4a2a0c', 0.12), rgba('#4a2a0c', 0.6));
      c.fillRect(g.x - g.b, y0 - 20, 2 * g.b, y1 - y0 + 40);
      speckle(c, g.x - g.b, y0, 2 * g.b, y1 - y0, 110, abs(floor(y0)) % 97);
      c.restore();
    };
    if (top > 0.005) {
      const h = g.ht * 0.5 * top, s = g.y - h, P = new Path2D();
      P.moveTo(g.x - g.b, g.y + 6); P.lineTo(g.x - g.b, s); P.quadraticCurveTo(g.x, s + h * 0.6, g.x + g.b, s); P.lineTo(g.x + g.b, g.y + 6); P.closePath();
      shade(P, s, g.y);
      c.beginPath(); c.moveTo(g.x - g.b, s); c.quadraticCurveTo(g.x, s + h * 0.6, g.x + g.b, s); c.strokeStyle = rgba('#fff6d0', 0.75); c.lineWidth = 3; c.stroke();
    }
    if (bottom > 0.005) {
      const h = g.hb * 0.5 * bottom, base = g.y + g.hb, P = new Path2D();
      P.moveTo(g.x - g.b, base); P.lineTo(g.x - g.b, base - h * 0.55); P.quadraticCurveTo(g.x, base - h * 1.5, g.x + g.b, base - h * 0.55); P.lineTo(g.x + g.b, base); P.closePath();
      shade(P, base - h, base);
      c.beginPath(); c.moveTo(g.x - g.b, base - h * 0.55); c.quadraticCurveTo(g.x, base - h * 1.5, g.x + g.b, base - h * 0.55); c.strokeStyle = rgba('#fff6d0', 0.8); c.lineWidth = 3; c.stroke();
    }
    c.restore();
  }
  // Where the falling thread lands on the bottom pile.
  const pileTop = (g, bottom) => g.y + g.hb - g.hb * 0.5 * bottom * 1.025;
  // A falling thread of sand with a splash where it lands. hold, when set, is the moment time stopped: the grains
  // hang where they were and glint.
  function stream(c, x, y0, y1, t, on, hold) {
    if (on <= 0 || y1 <= y0) return;
    const tt = hold === undefined ? t : hold;
    c.save(); c.globalAlpha *= on;
    if (hold === undefined) {
      line(c, [[x, y0], [x, y1]], rgba(sand, 0.55), 4); line(c, [[x - 1, y0], [x - 1, y1]], rgba(cream, 0.6), 1.2);
      glow(c, x, y1, 46, gold, 0.55);
      for (let i = 0; i < 18; i++) {
        const q = frac(noise(i + 40) + t * 2.2), p = polar(x, y1, -PI / 2 + (noise(i + 41) - 0.5) * 2.6, 30 * q);
        disc(c, p[0], p[1] + 46 * q * q, 2 * (1 - q), gold);
      }
    }
    for (let i = 0; i < 64; i++) {
      const q = frac(noise(i) + tt * 1.5 * (0.8 + 0.4 * noise(i + 5))), r = 1.3 + 1.7 * noise(i + 3), p = [x + (noise(i + 9) - 0.5) * 11 * q, lerp(y0, y1, q)];
      disc(c, ...p, r, i % 4 ? gold : cream);
      if (hold !== undefined && sin(t * 5 + i) > 0.85) glow(c, ...p, 12, white, 0.7);
    }
    c.restore();
  }

  // ---- The two eras, each drawn in three layers: far (hazy, small), middle, near (big, shaded, lit windows). ----
  // The year 3000: twin-faced glass towers, a lit face and a shaded one, lime windows, spire lights.
  function city3000(c, x0, x1, base, grow, t, scale, layer = 2, sky = '#2a8a8a') {
    if (grow <= 0) return;
    const n = [22, 16, 11][layer], step = (x1 - x0) / n, hz = [0.6, 0.3, 0][layer], hMul = [0.55, 0.8, 1][layer];
    for (let i = 0; i < n; i++) {
      const sd = i * 7 + layer * 101, x = x0 + (i + 0.5 + (noise(sd + 1) - 0.5) * 0.4) * step, w = step * (0.5 + noise(sd + 3) * 0.35);
      const o = noise(sd + 40) * 0.4, hgt = (140 + noise(sd) * 330) * hMul * scale * rise(grow, o, o + 0.6);
      if (hgt <= 1) continue;
      const top = base - hgt, split = x - w * 0.1, peak = top + w * 0.35;
      poly(c, [[x - w / 2, base], [x - w / 2, peak], [split, top], [split, base]], fade(c, x - w / 2, top, split, base, tint('#9ff4ec', sky, hz), tint('#2a8090', sky, hz), tint('#0e3a48', sky, hz)));
      poly(c, [[split, base], [split, top], [x + w / 2, peak], [x + w / 2, base]], fade(c, split, top, x + w / 2, base, tint('#1f5f70', sky, hz), tint('#08222e', sky, hz), tint('#020c12', sky, hz)));
      if (layer > 0) {
        line(c, [[x - w / 2, peak], [split, top]], rgba('#e8fff8', 0.3 + 0.25 * layer), 1.2 + 0.6 * layer);
        line(c, [[split, top], [split, base]], rgba('#bff8ee', 0.18 * layer), 1);
        const rows = floor(hgt / (15 * scale)) - 2, cols = layer === 2 ? 3 : 2;
        for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
          const on = noise(sd * 3 + r * 5 + q);
          if (on < 0.45) continue;
          disc(c, lerp(x - w / 2 + 3 * scale, split - 3 * scale, (q + 0.5) / cols), peak + (r + 1) * 15 * scale, (layer === 2 ? 1.7 : 1.1) * scale + 0.4, on > 0.86 ? '#eaffd0' : rgba(lime, 0.75));
        }
      }
      if (noise(sd + 70) > 0.55) {
        line(c, [[split, top], [split, top - 16 * scale]], rgba('#bff8ee', 0.8), 1.5);
        glow(c, split, top - 16 * scale, 34 * scale * (1 + layer * 0.3), lime, 0.55 * (1 - hz));
        disc(c, split, top - 16 * scale, (2 + layer) * scale + 0.5, '#e4fff4');
      }
    }
  }
  // Traffic lanes of the year 3000, streaming from a far point out past the near towers.
  function lanes(c, x0, x1, vp, near, t, scale, a) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a;
    for (let j = 0; j < 8; j++) {
      const end = [j % 2 ? x1 + 60 : x0 - 60, near - (noise(j + 20) * 0.6) * (near - vp[1])], ctrl = [lerp(vp[0], end[0], 0.35), lerp(vp[1], end[1], 0.15) - 30 * scale];
      const pts = []; for (let q = 0; q <= 1.0001; q += 0.1) pts.push(curve3(vp, ctrl, end, q));
      line(c, pts, rgba('#c8ffb0', 0.12), 2 * scale);
      for (let i = 0; i < 14; i++) {
        const q = frac(noise(i + j * 31) + t * (0.05 + 0.05 * noise(i + j * 7))), p = curve3(vp, ctrl, end, q * q);
        disc(c, ...p, (0.6 + 3.4 * q * q) * scale, i % 3 ? '#e6ffc8' : '#9ff4ff');
        if (q > 0.5) line(c, [p, curve3(vp, ctrl, end, (q - 0.06) * (q - 0.06))], rgba('#d6ffb0', 0.5 * q), 1.4 * q * scale);
      }
    }
    c.restore();
  }
  // Northern-light ribbons over the year 3000.
  function aurora(c, x0, x1, y, t, a) {
    if (a <= 0) return;
    for (let j = 0; j < 3; j++) {
      const pts = [];
      for (let q = 0; q <= 1.0001; q += 0.05) pts.push([lerp(x0, x1, q), y + j * 30 + 26 * sin(q * 6 + t * 0.6 + j * 2)]);
      ribbon(c, pts, 22 - j * 5, [lime, '#7ff0e8', '#c79bff'][j], 0.35 * a);
    }
  }
  // The year 2000 at night: blocks with a lit and a shaded face, rooftop tanks, warm windows; on the near layer a radio
  // mast with a red lamp and a bell tower. lights runs 0 (dark) to 1. Returns where the bell hangs on the near layer.
  function city2000(c, x0, x1, base, grow, t, lights, layer = 2, swing = 0, sky = night) {
    if (grow <= 0) return null;
    const n = [18, 14, 10][layer], step = (x1 - x0) / n, hz = [0.55, 0.25, 0][layer], sc = [0.5, 0.75, 1][layer];
    for (let i = 0; i < n; i++) {
      const sd = i * 11 + layer * 57, x = x0 + (i + 0.5) * step, w = step * (0.78 + noise(sd + 11) * 0.22), hgt = (70 + noise(sd + 30) * 190) * grow * sc;
      const split = x + w * 0.22, top = base - hgt;
      box(c, x - w / 2, top, split - x + w / 2, hgt, fade(c, x - w / 2, top, split, base, tint('#3a4466', sky, hz), tint('#1a2036', sky, hz), tint('#0c1020', sky, hz)));
      box(c, split, top + 4, x + w / 2 - split, hgt - 4, fade(c, split, top, x + w / 2, base, tint('#141a2e', sky, hz), tint('#06080f', sky, hz)));
      line(c, [[x - w / 2, top], [split, top]], rgba('#aab8e8', 0.25 * (1 - hz)), 1.5);
      if (noise(sd + 4) > 0.6) box(c, x - w * 0.2, top - 12 * sc, w * 0.22, 12 * sc, fade(c, x - w * 0.2, 0, x, 0, tint('#4a5478', sky, hz), tint('#151a2c', sky, hz)));
      const rows = floor(hgt / (22 * sc)) - 1, cols = layer ? 3 : 2, cw = (split - x + w / 2 - 8) / cols;
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
        const on = noise(sd * 31 + r * 7 + q);
        if (on > 0.42 && lights > noise(sd + r * 3 + q * 5)) box(c, x - w / 2 + 5 + q * cw, top + 9 * sc + r * 22 * sc, cw - 4, 9 * sc, tint(on > 0.8 ? '#fff1b8' : '#ffcf6a', sky, hz * 0.6));
      }
    }
    if (layer < 2) return null;
    const mx = lerp(x0, x1, 0.3), mh = 300 * grow;
    for (const d of sides) line(c, [[mx + d * 12, base - 110 * grow], [mx, base - mh]], '#2a3146', 2);
    line(c, [[mx, base - 110 * grow], [mx, base - mh]], '#3a4466', 4);
    if (lights > 0.2 && sin(t * 3) > 0) { glow(c, mx, base - mh, 26, '#ff2a2a', 0.9); disc(c, mx, base - mh, 4, '#ff6a5a'); }
    const bx = lerp(x0, x1, 0.8), bh = 290 * grow;
    box(c, bx - 30, base - bh, 40, bh, fade(c, bx - 30, 0, bx + 10, 0, '#3a4466', '#1d2338'));
    box(c, bx + 10, base - bh, 20, bh, fade(c, bx + 10, 0, bx + 30, 0, '#121626', '#07090f'));
    poly(c, [[bx - 40, base - bh], [bx, base - bh - 62 * grow], [bx + 40, base - bh]], fade(c, bx - 40, 0, bx + 40, 0, '#4a5478', '#262c46', '#0c0f1c'));
    path(c, 'M' + (bx - 16) + ' ' + (base - bh + 54) + ' V' + (base - bh + 16) + ' Q' + bx + ' ' + (base - bh + 2) + ' ' + (bx + 16) + ' ' + (base - bh + 16) + ' V' + (base - bh + 54) + 'Z', '#05070d');
    const bell = [bx, base - bh + 30];
    if (lights > 0.3) glow(c, bell[0], bell[1], 40, '#ffcf6a', 0.4 * lights);
    pose(c, bell[0], bell[1] - 16, 1, swing * 0.5 * sin(t * 7));
    path(c, 'M-15 0 Q-15 -2 -12 -14 Q0 -24 12 -14 Q15 -2 15 0Z', fade(c, -15, -20, 15, 0, '#fff0b0', '#e0b44c', '#6a4a12'), '#5a3a0a', 1.5);
    c.restore();
    return bell;
  }
  // The dark between the times: a deep wash, three faint clock dials turning far back at different depths, stars, and
  // sand motes drifting in three layers. pan shifts the layers by depth (the camera moving round).
  function voidField(c, X, Y, t, pan, a = 1) {
    box(c, -X * 1.5, -Y * 1.5, 3 * X, 3 * Y, fade(c, 0, -Y, 0, Y, '#020a12', '#06182a', '#0a0c22'));
    glow(c, -X * 0.4 - pan * 60, -Y * 0.3, max(X, Y) * 0.9, '#1d5a66', 0.35 * a);
    glow(c, X * 0.5 - pan * 60, Y * 0.5, max(X, Y) * 0.8, '#3a1d66', 0.25 * a);
    for (let j = 0; j < 3; j++) {
      const r = [1.15, 0.82, 0.55][j] * max(X, Y), cx = -pan * (40 + 60 * j), al = [0.05, 0.07, 0.09][j] * a, sp = [0.01, -0.018, 0.03][j];
      ring(c, cx, 0, r, rgba('#7fe0d0', al), 2 + j);
      for (let q = 0; q < 60; q++) {
        const an = q * tau / 60 + t * sp, l = (q % 5 ? 10 : 28) * (1 + j * 0.4);
        line(c, [polar(cx, 0, an, r), polar(cx, 0, an, r - l)], rgba('#9ff0c8', al * 1.7), q % 5 ? 1.2 : 3);
      }
    }
    for (let i = 0; i < 80; i++) disc(c, (noise(i) * 2 - 1) * X * 1.3 - pan * 8, (noise(i + 90) * 2 - 1) * Y * 1.2, 0.7 + noise(i + 7) * 1.2, rgba('#e1f0ff', a * (0.3 + 0.3 * sin(t * 2 + i))));
    for (let i = 0; i < 150; i++) {
      const dz = 1 + (i % 3), x = (frac(noise(i + 300) - pan * 0.06 * dz + t * 0.004 * dz) * 2 - 1) * X * 1.35, y = (frac(noise(i + 301) + t * 0.012 * dz) * 2 - 1) * Y * 1.25;
      disc(c, x, y, 0.5 * dz + noise(i + 302), rgba(i % 4 ? gold : cream, a * (0.1 + 0.1 * dz)));
    }
  }

  // ---- The people. ----
  // An officer, or the young man from 2000, as a shaded figure about 140 units tall with feet at y. o: suit (0 plain
  // clothes to 1 suited), arms (0 down to 1, the changer raised to the face), run, step, alpha, flash, dir, a (lean).
  function officer(c, x, y, s, t, col, o = {}) {
    const suit = o.suit ?? 1, al = o.alpha ?? 1, arms = o.arms || 0, run = o.run || 0, st = o.step || 0;
    if (al <= 0 || s <= 0) return;
    pose(c, x, y, s, o.a || 0); c.scale(o.dir || 1, 1); c.globalAlpha *= al;
    const base = tint('#2a323d', col, suit), shade = deep(base, 0.6), hi = light(base, 0.5);
    const hip = [0, -62], sw = sin(st) * 0.9 * run;
    for (const d of [1, -1]) {
      const ph = d * sw, knee = [hip[0] + 6 * d + sin(ph) * 22, hip[1] + 34], foot = [hip[0] + 6 * d + sin(ph) * 32, -max(0, sin(ph)) * 12 * run];
      line(c, [hip, knee, foot], d > 0 ? deep(base, 0.25) : deep(base, 0.5), 11);
      line(c, [mix(knee, foot, 0.45), foot], suit > 0.5 ? (d > 0 ? '#f2f2f2' : '#b8c0c8') : '#151a22', 7);
      line(c, [foot, [foot[0] + 8, foot[1] + 1]], '#0c0e12', 6);
    }
    path(c, 'M-14 2 L14 2 L19 -46 L-19 -46Z', fade(c, -18, -46, 18, 2, hi, base, shade));
    line(c, [[15, 0], [19, -44]], rgba(white, 0.4), 2.5);
    if (suit > 0.5) {
      poly(c, [[-19, -46], [19, -46], [15, -35], [-15, -35]], fade(c, -19, -46, 19, -35, '#ffffff', '#e8eef2', '#9aa6b0'));
      poly(c, [[-3, -35], [3, -35], [2, -8], [-2, -8]], rgba('#ffffff', 0.85));
      box(c, -14, -7, 28, 6, '#12141a'); disc(c, 0, -4, 3.4, fade(c, 0, -7, 0, -1, '#f2ffe0', lime, '#3c6b2a'));
    } else { line(c, [[-6, -46], [0, -36], [6, -46]], rgba('#0a0c10', 0.6), 2); box(c, -14, -7, 28, 5, '#141820'); }
    for (const d of [-1, 1]) {
      const sh = [d * 17, -44], lift = d > 0 ? arms : arms * 0.8;
      const elbow = mix([d * 22, -22], [d * 28, -40], lift), hand = mix([d * 24, -2], [d * 6, -62], lift);
      line(c, [sh, elbow, hand], d > 0 ? base : shade, 9);
      if (suit > 0.5) line(c, [mix(elbow, hand, 0.4), hand], d > 0 ? '#f4f4f4' : '#b8c0c8', 9);
      disc(c, ...hand, 5, suit > 0.5 ? '#f4f4f4' : '#d8b08c');
      if (d > 0 && arms > 0.2) { box(c, hand[0] - 7, hand[1] + 2, 14, 7, '#20262e'); disc(c, hand[0], hand[1] + 5.5, 2.5, lime); }
    }
    disc(c, 0, -64, 15, fade(c, -10, -80, 10, -50, hi, base, shade));
    if (suit > 0.5) {
      path(c, 'M-10 -73 H10 L2 -64.5 L10 -56 H-10 L-2 -64.5Z', fade(c, 0, -73, 0, -56, '#3a4250', '#06080c'));
      line(c, [[-7, -71], [3, -69]], rgba(white, 0.55), 1.5);
    } else {
      c.beginPath(); c.arc(0, -64, 15, PI, tau); c.fillStyle = '#16120e'; c.fill();
      disc(c, 0, -61, 10, '#d8b08c');
    }
    c.beginPath(); c.arc(0, -64, 15, -1.4, -0.2); c.lineWidth = 2.5; c.strokeStyle = rgba(white, 0.5); c.stroke();
    if (o.flash) glow(c, 0, -40, 120, white, o.flash);
    c.restore();
  }
  // A light rising off a figure as it changes.
  function column(c, x, y, h, w, col, a) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a;
    box(c, x - w / 2, y - h, w, h + 20, fade(c, 0, y + 20, 0, y - h, rgba(col, 0.85), rgba(col, 0.35), rgba(col, 0)));
    box(c, x - w * 0.12, y - h, w * 0.24, h + 20, fade(c, 0, y + 20, 0, y - h, rgba(white, 0.9), rgba(white, 0)));
    glow(c, x, y - h * 0.3, w * 1.6, col, 0.8);
    for (let j = 0; j < 14; j++) { const q = frac(noise(j + 77) + a * 0.7 + j * 0.13); disc(c, x + (noise(j + 78) - 0.5) * w, y - q * h, 2.5 * (1 - q), white); }
    c.restore();
  }
  // A hover pad the officers stand on: a lit disc in perspective.
  function pad(c, x, y, w, col, a) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a;
    glow(c, x, y + 6, w * 1.4, col, 0.35);
    c.beginPath(); c.ellipse(x, y + 9, w * 0.96, w * 0.2, 0, 0, PI); c.strokeStyle = rgba('#03100f', 0.8); c.lineWidth = 5; c.stroke();
    c.beginPath(); c.ellipse(x, y + 4, w, w * 0.22, 0, 0, tau); c.fillStyle = fade(c, x - w, y, x + w, y, '#1a3a44', '#5aa8a8', '#0a1c22'); c.fill();
    c.strokeStyle = rgba(lime, 0.8); c.lineWidth = 2; c.stroke();
    c.restore();
  }
  // The Chrono Changer, close up: a ridged band, a bevelled bezel, a dial ring that turns and a lit hourglass.
  function changer(c, x, y, s, a, t, flash, col = lime, dial = 0) {
    if (s <= 0) return;
    if (flash > 0) for (let j = 0; j < 5; j++) {
      const q = frac(t * 1.1 + j / 5);
      ring(c, x, y, s * (0.9 + q * 2.6), rgba(col, 0.9 * (1 - q)), 5 * flash * (1 - q) + 0.01);
    }
    if (flash > 0) glow(c, x, y, s * 2.4, col, 0.6 * flash);
    pose(c, x, y, s, a);
    path(c, 'M-1.5 -0.3 H1.5 Q1.6 -0.3 1.6 -0.15 V0.15 Q1.6 0.3 1.5 0.3 H-1.5 Q-1.6 0.3 -1.6 0.15 V-0.15 Q-1.6 -0.3 -1.5 -0.3Z',
      fade(c, 0, -0.3, 0, 0.3, '#6a7682', '#232a32', '#090c10'), '#9fb3bd', 0.025);
    for (let j = -6; j <= 6; j++) if (abs(j) > 2) { line(c, [[j * 0.24, -0.26], [j * 0.24, 0.26]], '#06080b', 0.05); line(c, [[j * 0.24 + 0.04, -0.26], [j * 0.24 + 0.04, 0.26]], rgba(white, 0.12), 0.02); }
    line(c, [[-1.5, -0.24], [1.5, -0.24]], rgba(white, 0.25), 0.03);
    const hex = r => [[-0.5 * r, -0.6 * r], [0.5 * r, -0.6 * r], [0.68 * r, -0.3 * r], [0.68 * r, 0.3 * r], [0.5 * r, 0.6 * r], [-0.5 * r, 0.6 * r], [-0.68 * r, 0.3 * r], [-0.68 * r, -0.3 * r]];
    poly(c, hex(1), fade(c, -0.6, -0.6, 0.6, 0.6, '#b8f4f0', '#3a8a90', '#0a2a32'), rgba(white, 0.8), 0.03);
    poly(c, hex(0.82), fade(c, -0.5, -0.5, 0.5, 0.5, '#06181c', teal, '#7fd8d0'));
    disc(c, 0, 0, 0.44, fade(c, 0, -0.44, 0, 0.44, '#0e2a30', '#040a0c'));
    for (let j = 0; j < 12; j++) { const an = j * tau / 12 + dial; line(c, [polar(0, 0, an, 0.34), polar(0, 0, an, j % 3 ? 0.4 : 0.43)], j % 3 ? rgba('#7fd8d0', 0.7) : lime, j % 3 ? 0.02 : 0.04); }
    const lit = tint('#3c6b2a', lime, 0.4 + 0.6 * flash);
    path(c, 'M-0.2 -0.27 H0.2 L0.03 0 L0.2 0.27 H-0.2 L-0.03 0Z', fade(c, 0, -0.27, 0, 0.27, light(lit, 0.5), lit, deep(lit, 0.4)));
    ring(c, 0, 0, 0.44, tint('#8fa3ad', col, flash), 0.04);
    c.beginPath(); c.arc(0, 0, 0.36, PI * 1.1, PI * 1.55); c.strokeStyle = rgba(white, 0.5); c.lineWidth = 0.05; c.stroke();
    c.restore();
  }
  // A member of the escaped gang, about 150 units tall with feet at y: a hunched shaded body, orange armour and spines,
  // yellow eyes. o: reach (an arm out), frozen (0 to 1, turns it to ice), run, dir, alpha.
  function thug(c, x, y, s, t, seed, o = {}) {
    const al = o.alpha ?? 1, reach = o.reach || 0, fr = o.frozen || 0, run = o.run ?? 1;
    if (s <= 0 || al <= 0) return;
    pose(c, x, y, s); c.scale(o.dir || 1, 1); c.globalAlpha *= al;
    const base = tint(gang, '#9ad8ee', fr * 0.75), hi = tint('#8a5ab0', '#f0fcff', fr), sh = tint('#12061c', '#3a6a80', fr), trim = tint(gangTrim, '#e8fbff', fr);
    const step = sin(t * 9 + seed) * 0.45 * run;
    for (const d of [1, -1]) {
      const hip = [d * 12, -46], knee = [d * 16 + 14 * sin(step * d), -22], foot = [d * 14 + 22 * sin(step * d), 0];
      line(c, [hip, knee, foot], d > 0 ? tint(deep(base, 0.2), base, 0.5) : deep(base, 0.5), 15);
      line(c, [foot, [foot[0] + 12, foot[1]]], tint('#120814', '#5a8aa0', fr), 7);
    }
    path(c, 'M-40 -40 Q-52 -100 -12 -118 Q34 -128 48 -86 Q58 -50 34 -38Z', fade(c, -40, -122, 42, -40, hi, base, sh), rgba(trim, 0.8), 2);
    path(c, 'M-26 -98 Q-6 -112 22 -104 L18 -92 Q-4 -100 -22 -88Z', fade(c, -26, -112, 22, -88, light(trim, 0.4), trim, deep(trim, 0.4)));
    for (let j = 0; j < 4; j++) {
      const bx = -38 + j * 9, by = -86 - j * 9;
      poly(c, [[bx, by], [bx - 16 - noise(seed + j) * 10, by - 14 - noise(seed + j + 3) * 8], [bx + 6, by - 6]], fade(c, bx - 16, by - 14, bx, by, light(trim, 0.5), trim, deep(trim, 0.5)));
    }
    const sh0 = [28, -92], elbow = [50 + reach * 22, -76 - reach * 22], hand = [62 + reach * 46, -58 - reach * 44];
    line(c, [sh0, elbow, hand], base, 12); line(c, [[-24, -86], [-42, -60], [-36, -40]], deep(base, 0.45), 11);
    for (let j = -1; j <= 1; j++) line(c, [hand, polar(...hand, -0.6 + j * 0.5 - reach, 12)], trim, 3);
    disc(c, 10, -120, 20, fade(c, -4, -140, 24, -102, hi, base, sh));
    for (let j = 0; j < 3; j++) poly(c, [[-2 + j * 10, -136], [4 + j * 10, -156 - 6 * noise(seed + j)], [8 + j * 10, -134]], trim);
    for (const d of sides) {
      glow(c, 12 + d * 8, -120, 14, gangEye, 0.9 * (1 - fr));
      disc(c, 12 + d * 8, -120, 3.4, tint(gangEye, white, fr));
    }
    c.beginPath(); c.arc(10, -120, 20, -2.2, -0.9); c.lineWidth = 2.5; c.strokeStyle = rgba(white, 0.35 + 0.3 * fr); c.stroke();
    c.restore();
  }
  // Compression-freeze ice: a six-sided crystal round a figure, its faces shaded light to deep, edges and glints. h is
  // its height from the feet at y; grow (0 to 1) builds it up from the feet.
  function crystal(c, x, y, h, a, grow = 1) {
    if (h <= 0 || a <= 0 || grow <= 0) return;
    const w = h * 0.42, top = y - h, e = w * 0.35;
    c.save(); c.globalAlpha *= a;
    if (grow < 1) { c.beginPath(); c.rect(x - w * 1.5, y - h * 1.15 * grow - 2, w * 3, h * 1.15 * grow + 12); c.clip(); }
    glow(c, x, y - h * 0.5, h * 0.9, frost, 0.5);
    poly(c, [[x - w, y - h * 0.08], [x - w, top + h * 0.16], [x - e, top], [x - e, y]], fade(c, x - w, top, x - e, y, rgba('#ffffff', 0.55), rgba(frost, 0.35), rgba('#5aa8c8', 0.45)));
    poly(c, [[x - e, y], [x - e, top], [x + e, top], [x + e, y]], fade(c, x, top, x, y, rgba('#e8fbff', 0.35), rgba(frost, 0.18), rgba('#8fd0ec', 0.35)));
    poly(c, [[x + e, y], [x + e, top], [x + w, top + h * 0.16], [x + w, y - h * 0.08]], fade(c, x + e, top, x + w, y, rgba('#7fb8d8', 0.45), rgba('#3a7aa0', 0.5), rgba('#1a4a6a', 0.55)));
    poly(c, [[x - w, top + h * 0.16], [x - e, top - h * 0.12], [x + e, top - h * 0.12], [x + w, top + h * 0.16], [x + e, top], [x - e, top]], fade(c, x, top - h * 0.12, x, top, rgba(white, 0.7), rgba(frost, 0.4)));
    for (const xx of [x - w, x - e, x + e, x + w]) line(c, [[xx, top + (abs(xx - x) > e ? h * 0.16 : 0)], [xx, y - (abs(xx - x) > e ? h * 0.08 : 0)]], rgba(white, 0.7), max(1, h * 0.012));
    for (let j = 0; j < 3; j++) line(c, [[x - e * 0.6 + j * e * 0.5, top + h * (0.25 + j * 0.2)], [x - e * 0.2 + j * e * 0.5, top + h * (0.12 + j * 0.2)]], rgba(white, 0.6), max(1, h * 0.015));
    c.restore();
  }
  function capsule(c, x, y, s, thaw, seed, t) {
    if (s <= 0) return;
    const grown = rise(thaw, 0.3, 1);
    thug(c, x, y, s * (0.5 + 0.5 * grown), t * rise(thaw, 0.7, 1), seed, { frozen: 1 - rise(thaw, 0.3, 0.8), run: rise(thaw, 0.7, 1) });
    crystal(c, x, y + 4 * s, 180 * s * (0.5 + 0.5 * grown), 1 - rise(thaw, 0.15, 0.6));
  }
  // The gang's prison ship, side on (nose to +x) or from behind (rear true), plated and lit from above.
  function ship(c, x, y, s, a, t, alpha = 1, rear = false) {
    if (s <= 0 || alpha <= 0) return;
    pose(c, x, y, s, a); c.globalAlpha *= alpha;
    const hull = fade(c, 0, -0.6, 0, 0.5, '#7a5aa0', '#2c1a3e', '#0a0612'), lw = 0.025;
    if (rear) {
      for (const d of sides) poly(c, [[d * 1.0, -0.2], [d * 1.75, 0.25], [d * 1.6, 0.36], [d * 0.9, 0.2]], fade(c, d * 0.9, 0, d * 1.75, 0.3, '#3a2650', '#120a1c'), '#b178ff', lw);
      path(c, 'M-1.3 0.1 L-0.8 -0.5 L0.8 -0.5 L1.3 0.1 L0.7 0.45 L-0.7 0.45Z', hull, '#c79bff', lw);
      poly(c, [[-0.8, -0.5], [0.8, -0.5], [0.62, -0.34], [-0.62, -0.34]], rgba(white, 0.16));
      path(c, 'M-0.25 -0.5 L-0.1 -0.98 L0.1 -0.98 L0.25 -0.5Z', fade(c, -0.25, 0, 0.25, 0, '#5a3a7a', '#1a0f26'), '#b178ff', lw);
      line(c, [[-1.05, 0.12], [1.05, 0.12]], rgba('#05020a', 0.7), 0.03);
      for (let j = 0; j < 4; j++) { box(c, -0.36 + j * 0.2, -0.3, 0.1, 0.08, gangTrim); glow(c, -0.31 + j * 0.2, -0.26, 0.12, gangTrim, 0.6); }
      for (const d of sides) {
        disc(c, d * 0.55, 0.06, 0.26, fade(c, d * 0.55, -0.2, d * 0.55, 0.32, '#4a3a5a', '#120a1a'));
        glow(c, d * 0.55, 0.06, 0.9, violet, 0.85 + 0.15 * sin(t * 22 + d));
        disc(c, d * 0.55, 0.06, 0.17, fade(c, d * 0.55, -0.1, d * 0.55, 0.2, '#ffffff', '#e0c8ff', violet));
      }
    } else {
      for (const d of [-0.22, 0.22]) glow(c, -1.5, d, 0.7, violet, 0.8 + 0.2 * sin(t * 20));
      path(c, 'M-1.45 -0.2 L-0.9 -0.42 L0.7 -0.44 L1.55 -0.04 L0.8 0.4 L-0.9 0.42 L-1.45 0.2Z', hull, '#c79bff', lw);
      poly(c, [[-0.9, -0.42], [0.7, -0.44], [1.4, -0.1], [0.6, -0.3], [-0.85, -0.3]], rgba(white, 0.18));
      path(c, 'M-0.5 -0.42 L-0.2 -0.8 L0.3 -0.8 L0.48 -0.43Z', fade(c, -0.5, -0.8, 0.48, -0.42, '#9a7ac0', '#3a2250', '#14081e'), '#b178ff', lw);
      for (let j = 0; j < 6; j++) { box(c, -0.75 + j * 0.24, -0.1, 0.12, 0.08, j % 2 ? gangTrim : '#ffb36a'); glow(c, -0.69 + j * 0.24, -0.06, 0.12, gangTrim, 0.5); }
      line(c, [[-1.2, 0.22], [1.1, 0.06]], '#5a2a7a', 0.04);
    }
    c.restore();
  }
  // A hole torn through time: rings falling away into a dark core, lime and violet arms turning into it.
  function hole(c, x, y, r, t, alpha) {
    if (r <= 1 || alpha <= 0) return;
    c.save(); c.globalAlpha *= alpha;
    glow(c, x, y, r * 2.3, violet, 0.6);
    disc(c, x, y, r, fade(c, x, y - r, x, y + r, '#1a0a30', '#05020a', '#1a0a30'));
    for (let j = 0; j < 6; j++) { const q = frac(j / 6 + t * 0.5); ring(c, x, y, r * (1 - q * 0.9), rgba(j % 2 ? lime : '#c79bff', 0.5 * (1 - q)), max(1, r * 0.03 * (1 - q))); }
    for (let j = 0; j < 5; j++) {
      const pts = [];
      for (let q = 0; q <= 1.0001; q += 0.08) pts.push(polar(x, y, j * tau / 5 + q * 4.2 - t * 2.4, r * (1 - q * 0.9)));
      line(c, pts, rgba(j % 2 ? lime : '#c79bff', 0.85), max(1.5, r * 0.06));
    }
    ring(c, x, y, r, lime, max(2, r * 0.05)); ring(c, x, y, r * 1.06, rgba(white, 0.5), max(1, r * 0.015));
    c.restore();
  }
  // Sparks thrown out from (x, y) as u runs 0 to 1, falling under gravity with short trails.
  function sparks(c, x, y, u, n, R, seed, cols) {
    if (u <= 0 || u >= 1) return;
    c.save(); c.globalAlpha *= 1 - rise(u, 0.55, 1);
    const at = (an, sp, v) => { const q = 1 - (1 - v) * (1 - v); return [x + cos(an) * sp * q, y + sin(an) * sp * q + 140 * v * v]; };
    for (let j = 0; j < n; j++) {
      const an = noise(j + seed) * tau, sp = R * (0.45 + 0.55 * noise(j + seed + 1)), col = cols[j % cols.length];
      const p = at(an, sp, u), pq = at(an, sp, max(0, u - 0.06));
      line(c, [pq, p], rgba(col, 0.7), 2.2); disc(c, ...p, 2, j % 3 ? white : col);
    }
    c.restore();
  }
  const markAt = (x, y, z, i) => [x + z * (i - 2) * 22, y + z * 86];
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  // ---- Act 1: The Glass. The camera pulls back from the sand at the neck to the whole hourglass; the gang breaks out
  // of its ice and dives through a hole torn at the neck; the Chrono Changer fills the screen and the officers change;
  // red changes in 2000 and his light climbs the neck; the camera circles the glass as it turns over. ----
  async function charge({ rotor }) {
    const { X, Y, k, place, vector, shoot } = theatre(), rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('timeranger', 'after'), -120, -106, 240, 545);
    const ht = min(Y - 60, 620), g = { x: 0, y: 0, n: 40, b: min(X - 90, ht * 0.68), ht, hb: ht }, sc = ht / 620;
    const wide = X - g.b > 330;
    // Where the four officers stand (their feet): on pads outside the glass on a wide window, over the city inside its
    // top bulb on a narrow one.
    const slot = j => wide
      ? [(j < 2 ? -1 : 1) * (g.b + (X - g.b) * (j === 0 || j === 3 ? 0.72 : 0.38)), ht * (j % 2 ? 0.02 : -0.3)]
      : [(j - 1.5) * g.b * 0.44, -ht * 0.5];
    const fsz = (wide ? 1 : 0.62) * sc;
    const chAt = wide ? [-X * 0.58, Y * 0.46] : [0, Y * 0.62], chS = wide ? min(X, Y) * 0.2 : X * 0.27;
    const redAt = [-g.b * 0.45, ht * 0.88];
    const suitAt = [15.6, 16.4, 16.9, 17.8], redSu = 22.8;
    const dock = [g.b * 0.55, -ht * 0.86], vaultAt = [-g.b * 0.1, -ht * 0.62], vs = sc;
    const cell = i => [vaultAt[0] + ((i % 4) - 1.5) * 52 * vs, vaultAt[1] + 40 * vs + (floor(i / 4) - 0.5) * 80 * vs];
    const flecks = Array.from({ length: 140 }, (_, i) => ({ an: noise(i + 600) * tau, sp: 0.4 + noise(i + 601), sz: 6 + 16 * noise(i + 602), rot: noise(i + 603) * 6 }));

    await shoot(45000, (b, c, t) => {
      const enter = rise(t, 0, 2.6), pull = rise(t, 0.4, 7.6);
      const Z = lerp(2.7, 1, pull) * (1 + 0.05 * rise(t, 37, 45));
      const yaw = 0.5 * sin(tau * phase(t, 26.5, 36.5)), squash = cos(yaw), pan = sin(yaw);
      const turn = rise(t, 28, 33.4), spin = PI * turn, swap = rise(t, 33.6, 34.8), settle = rise(t, 33.4, 34.6);
      const future = rise(t, 1.2, 7), past = 0.12 + 0.88 * rise(t, 20.2, 22.4), draw = rise(t, 0, 1.4);
      const kz = lerp(rect.width / 240 / k, 0.6, enter) * lerp(1.45, 1, pull), kp = mix(start, [0, 3 * sin(t * 1.1)], enter);
      const pre = turn < 1;
      const topSand = pre ? (t < 12.8 ? 0.55 - 0.06 * phase(t, 0, 12.8) : lerp(0.49, 0.04, rise(t, 13, 16.4))) : lerp(0.7, 0.6, phase(t, 34.6, 45));
      const bottomSand = pre ? 0.62 + 0.08 * phase(t, 0, 12.8) : lerp(0.04, 0.12, phase(t, 34.6, 45));
      const G = (ctx, rot) => { ctx.scale(squash, 1); ctx.rotate(rot); };

      b.globalAlpha = 1;
      voidField(b, X, Y, t, pan);
      b.save(); b.scale(Z, Z);
      // The two eras inside the glass. They turn over with it; as the sand settles a ripple through time puts them
      // back, 3000 above and 2000 below.
      const eras = (rot, alpha) => {
        if (alpha <= 0) return;
        b.save(); b.globalAlpha *= alpha; G(b, rot); b.clip(glassPath(g));
        box(b, -g.b, -ht, 2 * g.b, ht + 2, fade(b, 0, -ht, 0, 0, '#08303f', '#14606e', '#2f9488'));
        aurora(b, -g.b, g.b, -ht * 0.86, t, future);
        const base3 = -ht * 0.2;
        city3000(b, -g.b, g.b, base3 - 70 * sc, future, t, sc * 0.6, 0);
        lanes(b, -g.b, g.b, [g.b * 0.1, base3 - 260 * sc], base3 - 40 * sc, t, sc, future);
        city3000(b, -g.b, g.b, base3 - 30 * sc, future, t, sc * 0.72, 1);
        city3000(b, -g.b, g.b, base3, future, t, sc * 0.86, 2);
        box(b, -g.b, 0, 2 * g.b, ht, fade(b, 0, 0, 0, ht, '#04071a', '#0b1230', '#151c40'));
        for (let i = 0; i < 40; i++) disc(b, (noise(i + 40) * 2 - 1) * g.b, ht * (0.08 + 0.45 * noise(i + 41)), 0.8 + noise(i + 42), rgba('#e1f0ff', 0.6 * past));
        glow(b, g.b * 0.45, ht * 0.32, 70 * sc, '#fff1c8', 0.5 * past); disc(b, g.b * 0.45, ht * 0.32, 16 * sc, fade(b, 0, ht * 0.3, 0, ht * 0.34, '#fffbe8', '#e8dcb0'));
        city2000(b, -g.b, g.b, ht - 70 * sc, 1, t, past * 0.8, 0);
        city2000(b, -g.b, g.b, ht - 40 * sc, 1, t, past * 0.9, 1);
        city2000(b, -g.b, g.b, ht - 18, 1, t, past, 2);
        if (past < 1) box(b, -g.b, 0, 2 * g.b, ht, rgba('#03060e', 0.6 * (1 - past)));
        b.restore();
      };
      if (turn <= 0) eras(0, 1); else { eras(spin, 1 - swap); eras(0, swap); }
      if (t > 33.6 && t < 35.8) for (let j = 0; j < 3; j++) {
        const q = phase(t, 33.6 + j * 0.25, 35 + j * 0.25);
        if (q > 0 && q < 1) { ring(b, g.x, g.y, 40 + q * g.ht, rgba(lime, 1 - q), 9 * (1 - q) + 0.01); ring(b, g.x, g.y, 30 + q * g.ht * 0.96, rgba(white, 1 - q), 2.5 * (1 - q) + 0.01); }
      }

      // The breakout: an ice vault holding the gang cracks and bursts, they thaw and run for their ship, which tears
      // free and dives into a hole torn at the neck.
      const vault = rise(t, 7.4, 8.2) * (1 - rise(t, 9.4, 9.6));
      if (vault > 0) {
        b.save(); b.globalAlpha *= vault;
        for (let i = 0; i < 8; i++) thug(b, ...cell(i), 0.32 * vs, 0, i * 3, { frozen: 1, run: 0 });
        const vw = 120 * vs, vh = 100 * vs, [vx, vy] = vaultAt;
        poly(b, [[vx - vw * 1.7, vy + vh * 1.3], [vx - vw * 1.7, vy - vh * 0.6], [vx - vw * 1.2, vy - vh], [vx + vw * 1.2, vy - vh], [vx + vw * 1.7, vy - vh * 0.6], [vx + vw * 1.7, vy + vh * 1.3]],
          fade(b, vx - vw, vy - vh, vx + vw, vy + vh, rgba('#ffffff', 0.4), rgba(frost, 0.22), rgba('#3a7aa0', 0.4)), rgba(white, 0.85), 2.5);
        line(b, [[vx - vw * 1.2, vy - vh], [vx - vw * 1.4, vy + vh * 1.3]], rgba(white, 0.4), 2);
        line(b, [[vx + vw * 1.2, vy - vh], [vx + vw * 1.4, vy + vh * 1.3]], rgba(white, 0.3), 2);
        const crack = rise(t, 8.6, 9.4), p0 = [vx + vw * 0.4, vy - vh * 0.2];
        for (let j = 0; j < 9; j++) { const a = j * 0.7 + 0.3; line(b, [p0, polar(...p0, a, vw * crack), polar(...p0, a + 0.35, vw * 2 * crack)], rgba(white, 0.9), 2); }
        glow(b, ...p0, vw * 1.5 * crack + 1, frost, crack);
        b.restore();
      }
      // The gang thaws and runs.
      for (let i = 0; i < 8 && t > 9.4 && t < 12.4; i++) {
        const go = 10.4 + noise(i + 5) * 0.8, run = rise(t, go, go + 1.3), p = mix(cell(i), dock, run);
        p[1] -= sin(PI * run) * 90 * vs;
        b.save(); b.globalAlpha *= 1 - rise(t, go + 1.1, go + 1.3);
        capsule(b, ...p, 0.32 * vs * (1 - 0.4 * run), rise(t, 9.5 + noise(i) * 0.5, 10.5 + noise(i) * 0.5), i * 3, t);
        b.restore();
      }
      const shipLift = rise(t, 11.8, 12.4), dive = rise(t, 12.2, 14.8);
      const shipP = mix([dock[0], dock[1] - 24 * shipLift], [g.x, g.y], dive);
      shipP[0] += sin(PI * dive) * g.b * 0.5;
      const holeR = 70 * sc * rise(t, 11.8, 13) * (1 - rise(t, 16.4, 18.4));
      if (t > 7.6 && t < 15) {
        const sz = 58 * sc * (1 - 0.85 * dive), al = rise(t, 7.6, 8.6) * (1 - rise(t, 14.4, 14.9));
        for (let i = 0; i < 24 && t > 12; i++) {
          const q = frac(noise(i + 700) + t * 2), back = polar(...shipP, lerp(0, 2.2, dive) + PI + (noise(i + 701) - 0.5) * 0.5, sz * (1.5 + 2.5 * q));
          disc(b, ...back, sz * 0.12 * (1 - q), rgba(i % 2 ? violet : '#e0c8ff', al * (1 - q)));
        }
        ship(b, ...shipP, sz, lerp(0, 2.2, dive), t, al);
      }
      hole(b, g.x, g.y, holeR, t, 1);
      if (t > 12.8 && t < 16.6) for (let j = 0; j < 70; j++) {
        const q = frac(noise(j) + t * 0.9), p = polar(g.x, g.y, noise(j + 3) * PI - PI + q * 3, (1 - q) * g.b * 0.75);
        disc(b, p[0], min(p[1], -4), 1.6 + 1.6 * noise(j + 4), j % 3 ? gold : cream);
      }

      // The glass, its stand and its sand. The glass is the same both ways up, so once it has turned it is drawn
      // upright; the sand that lay in 2000 is lifted over 3000, hanging in the air while the glass turns.
      b.save(); G(b, pre ? spin : 0); glass(b, g, -1, draw, yaw); b.restore();
      const hang = sin(PI * turn);
      b.save(); G(b, spin); b.globalAlpha *= 1 - settle;
      b.save(); b.globalAlpha *= 1 - 0.75 * hang; sandIn(b, g, pre ? topSand : 0, pre ? bottomSand : 0.7); b.restore();
      if (hang > 0.01) {
        b.save(); b.clip(glassPath(g));
        for (let i = 0; i < 320; i++) {
          const hx = (noise(i + 800) * 2 - 1) * g.b * 0.85, hy = g.hb * (1 - 0.32 * noise(i + 801)), sw = noise(i + 802) * tau + t * (0.6 + noise(i + 803));
          const p = [hx * (1 - 0.5 * hang) + cos(sw) * 40 * hang, lerp(hy, (noise(i + 804) * 2 - 1) * g.hb * 0.7, hang) + sin(sw) * 30 * hang];
          disc(b, ...p, 1.3 + 2 * noise(i + 805), i % 4 ? gold : cream);
          if (i % 9 === 0) glow(b, ...p, 10, white, 0.5 * hang);
        }
        b.restore();
      }
      b.restore();
      if (settle > 0) { b.save(); b.globalAlpha *= settle; b.scale(squash, 1); sandIn(b, g, topSand, bottomSand); b.restore(); }
      b.save(); G(b, pre ? spin : 0); stand(b, g, draw, draw * (1 - gate(t, 27.4, 28, 34, 34.6))); b.restore();
      if (turn > 0 && turn < 1) for (const s of sides) {
        const a0 = spin + (s < 0 ? PI : 0) - PI / 2, pts = [];
        for (let q = 0; q <= 1.0001; q += 0.1) pts.push(polar(g.x, g.y, a0 - q * 0.9, g.ht * 1.08));
        b.save(); b.globalAlpha *= sin(PI * turn) * 0.7; b.scale(squash, 1); line(b, pts, lime, 6); line(b, pts.slice(5), white, 2); b.restore();
      }
      b.restore();

      // Front: in the world, the glass's front wall, the sand thread past the key, the shards, the officers and red.
      c.save(); c.scale(Z, Z);
      const runSand = (1 - rise(t, 12.6, 13.2)) + rise(t, 34.4, 35) * (1 - rise(t, 43.4, 45));
      c.save(); c.scale(squash, 1); stream(c, g.x, 6, pileTop(g, bottomSand) - 4, t, min(1, runSand)); c.restore();
      c.save(); G(c, pre ? spin : 0); glass(c, g, 1, draw, yaw); c.restore();
      if (t > 9.4 && t < 12) {
        const q = phase(t, 9.4, 12);
        for (const f of flecks) {
          const p = polar(...vaultAt, f.an, 60 * vs + f.sp * q * max(X, Y) * 1.1), s = f.sz * vs * (0.5 + 2.5 * q * f.sp);
          c.save(); c.globalAlpha *= 1 - rise(q, 0.6, 1);
          pose(c, ...p, 1, f.rot + q * 6);
          poly(c, [[-s, 0], [0, -s * 0.45], [s * 0.8, s * 0.15], [0, s * 0.55]], fade(c, 0, -s, 0, s, rgba(white, 0.9), rgba(frost, 0.6), rgba('#3a7aa0', 0.6)), rgba(white, 0.7), 1);
          c.restore(); c.restore();
        }
      }
      const toScreen = p => [p[0] * Z, p[1] * Z];
      const flyFrom = [];
      officers.forEach((m, j) => {
        const [ox, oy] = slot(j), su = suitAt[j], col = marks[m];
        const seen = rise(t, 13.8 + j * 0.25, 14.6 + j * 0.25) * (1 - rise(t, 26, 27));
        if (seen <= 0) return;
        pad(c, ox, oy, 46 * fsz / 0.7, col, seen);
        column(c, ox, oy, 190 * fsz, 80 * fsz, lime, gate(t, 13.8 + j * 0.25, 14, 14.4 + j * 0.25, 15 + j * 0.25));
        officer(c, ox, oy, fsz, t, col, { suit: rise(t, su + 0.25, su + 0.6), arms: gate(t, su - 0.9, su - 0.4, su + 0.4, su + 1), alpha: seen, flash: gate(t, su, su + 0.15, su + 0.3, su + 0.8), dir: ox < 0 ? 1 : -1 });
        column(c, ox, oy, 330 * fsz, 90 * fsz, col, gate(t, su, su + 0.25, su + 0.6, su + 1.4));
        flyFrom[m] = toScreen([ox, oy - 140 * fsz]);
      });
      const redSeen = rise(t, 21.4, 22.2) * (1 - rise(t, 26, 27));
      if (redSeen > 0) {
        officer(c, ...redAt, fsz, t, red, { suit: rise(t, redSu + 0.25, redSu + 0.6), arms: gate(t, redSu - 0.9, redSu - 0.4, redSu + 0.4, redSu + 1), alpha: redSeen, flash: gate(t, redSu, redSu + 0.15, redSu + 0.3, redSu + 0.8) });
        column(c, redAt[0], redAt[1], 300 * fsz, 90 * fsz, red, gate(t, redSu, redSu + 0.25, redSu + 0.6, redSu + 1.4));
      }
      c.restore();

      // Screen space: the Chrono Changer close up, the lights flying to the marks, the key and its marks.
      const chIn = rise(t, 13.4, 14.6) * (1 - rise(t, 19.8, 20.8));
      if (chIn > 0) {
        const p = [lerp(chAt[0] - X * 1.2, chAt[0], rise(t, 13.4, 14.6)) + X * 1.4 * rise(t, 19.8, 20.8), chAt[1]];
        changer(c, ...p, chS, -0.12 + 0.08 * sin(t), t, gate(t, 15.2, 15.5, 18.2, 19.2), lime, t * 0.6 + 2 * rise(t, 14.6, 15.4));
      }
      const fly = (from, mk, q, col) => {
        if (q <= 0 || q >= 1 || !from) return;
        const arc = v => { const p = mix(from, mk, ease3(v)); p[1] -= sin(PI * v) * 140; return p; };
        const p = arc(q), pq = arc(max(0, q - 0.08));
        line(c, [pq, p], rgba(col, 0.7), 8); glow(c, ...p, 46, col, 0.95); disc(c, ...p, 6, white);
      };
      officers.forEach((m, j) => fly(flyFrom[m], markAt(kp[0], kp[1], kz, m), phase(t, suitAt[j] + 0.9, suitAt[j] + 1.8), marks[m]));
      const up = phase(t, 23.8, 25.8), redMark = markAt(kp[0], kp[1], kz, 2);
      if (up > 0 && up < 1) {
        const from = toScreen([redAt[0], redAt[1] - 140 * fsz]), neck = toScreen([g.x, g.y + 30]);
        const p = up < 0.6 ? mix(from, neck, rise(up, 0, 0.6)) : mix(neck, redMark, rise(up, 0.6, 1));
        glow(c, ...p, 56, red, 0.95); disc(c, ...p, 7, white);
      }
      for (let i = 0; i < 5; i++) {
        const lit = i === 2 ? t > 25.8 : t > suitAt[officers.indexOf(i)] + 1.8;
        if (!lit) continue;
        const mk = markAt(kp[0], kp[1], kz, i), flash = i === 2 ? gate(t, 25.8, 25.9, 26.2, 27.2) : 0;
        glow(c, ...mk, 26 * kz / 0.6 + 70 * flash, marks[i], 1 - rise(t, 43.5, 44.6));
        disc(c, ...mk, 6 * kz / 0.6, tint(marks[i], white, 0.25));
      }
      // Big grains drifting past the camera while it pulls back out of the glass.
      if (t < 9) for (let i = 0; i < 46; i++) {
        const q = frac(noise(i + 900) + t * 0.22), p = polar(0, 0, noise(i + 901) * tau, (0.15 + q * 1.1) * max(X, Y));
        c.save(); c.globalAlpha *= (1 - rise(t, 6, 9)) * min(1, q * 4) * (1 - q);
        glow(c, ...p, (10 + 40 * q) * (0.6 + noise(i + 902)), gold, 0.5); disc(c, ...p, (3 + 10 * q) * noise(i + 903), cream);
        c.restore();
      }
      place(key, kp[0] * squash, kp[1], kz, 0, 1 - rise(t, 43.5, 44.6));
      if (t > 43.5) box(c, -X, -Y, 2 * X, 2 * Y, rgba('#040a10', rise(t, 43.5, 45)));
    }).finished;
    if (rotor.isConnected && !reduced()) {
      const veil = pageLayer();
      svgEl('rect', { width: '100%', height: '100%', fill: '#040a10' }, veil);
      veil.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 900 }).finished.then(() => veil.remove(), () => veil.remove());
    }
  }

  // ---- Act 2: Down the Neck. Written on a 53 s score and played faster. The belt chases the gang's ship down the
  // inside of the hourglass's neck: a glass tunnel with sand pouring along its walls, year plates counting down to
  // 2000 and brass gear rings, and twice a giant clock hand sweeps across the way. A hit rewinds the story and the
  // team takes another line; later the world stops, its colour drains, and only the five move. ----
  function beltPart({ vector }) {
    const g = vector(root.SentaiRobot.render([21], { cradle: false }), -50, -11, 100, 22);
    const svg = g.firstElementChild;
    svg.setAttribute('viewBox', '150 280 100 22');
    svg.setAttribute('overflow', 'hidden');
    return g;
  }
  // Story time: a hit at 18.4 throws it back to 15.2 over two seconds, and it plays again from there.
  const story = s => s < 18.4 ? s : s < 20.4 ? lerp(18.4, 15.2, rise(s, 18.4, 20.4)) : 15.2 + (s - 20.4);
  // World time: everything but the five stands still from 30 to 35 of the story.
  const world = u => u < 30 ? u : u < 35 ? 30 + (u - 30) * 0.04 : u - 4.8;
  const shots = [3.5, 8.5, 13, 16.8, 25.5, 32.6];
  const throws = [5.5, 10.5, 22, 26.5], knocks = [9.4, 13.8, 31.6, 33.1], knocker = [0, 3, 1, 4];
  const hands = [[7.2, 1], [23.4, -1]];
  const dodge = w => hands.reduce((a, [h0, d]) => a + gate(w, h0 + 1.2, h0 + 1.7, h0 + 2.2, h0 + 2.9) * d, 0);
  const partAt = (w, pass) => [150 * sin(w * 0.7) - 240 * pass * gate(w, 15.2, 16.2, 18.6, 20.6) + 160 * dodge(w), 230 + 45 * sin(w * 1.1) + 70 * abs(dodge(w))];
  const vpAt = w => [90 * sin(w * 0.37), -120 + 50 * cos(w * 0.29)];
  const R = 430;

  // A brass gear ring on the tunnel wall: a shaded band with teeth that turn.
  function gearRing(c, cx, cy, r, d, w, m) {
    const wd = max(3, 34 / d), rot = w * 0.35 * (m % 2 ? 1 : -1);
    ring(c, cx, cy, r, '#5a4214', wd); ring(c, cx, cy, r - wd * 0.2, brass, wd * 0.6); ring(c, cx, cy, r - wd * 0.35, rgba('#ffe6a0', 0.7), max(1, wd * 0.12));
    c.beginPath(); c.arc(cx, cy, r, PI * 1.05, PI * 1.6); c.strokeStyle = rgba(white, 0.5); c.lineWidth = max(1, wd * 0.18); c.stroke();
    const tooth = max(2, 18 / d);
    for (let q = 0; q < 40; q++) {
      const an = q * tau / 40 + rot, a0 = polar(cx, cy, an - 0.03, r + wd * 0.4), a1 = polar(cx, cy, an + 0.03, r + wd * 0.4), b1 = polar(cx, cy, an + 0.022, r + wd * 0.4 + tooth), b0 = polar(cx, cy, an - 0.022, r + wd * 0.4 + tooth);
      poly(c, [a0, a1, b1, b0], sin(an + 2.4) > 0 ? '#e8c870' : '#7a5a1c');
    }
  }
  // A glass plate on the wall with a year etched in it.
  function plate(c, cx, cy, r, d, m, year) {
    const s = 1 / d;
    if (s < 0.07) return;
    const an = m * 2.13 + 0.6, p = polar(cx, cy, an, r * 0.86);
    pose(c, ...p, s * 1.15, an + PI / 2);
    path(c, 'M-84 -28 H84 Q92 -28 92 -20 V20 Q92 28 84 28 H-84 Q-92 28 -92 20 V-20 Q-92 -28 -84 -28Z', fade(c, 0, -28, 0, 28, rgba('#d8ffe8', 0.4), rgba('#3fa6a0', 0.28), rgba('#0a3a40', 0.5)), rgba(white, 0.75), 2.5);
    line(c, [[-80, -22], [80, -22]], rgba(white, 0.6), 2);
    label(c, 2, 16, String(year), 40, rgba('#03201c', 0.7));
    label(c, 0, 14, String(year), 40, m % 5 ? '#c8ffe0' : lime);
    c.restore();
  }
  // A giant clock hand sweeping across the tunnel at depth d, pivoting on the tunnel's centre there.
  function clockHand(c, cx, cy, d, an, a) {
    if (a <= 0) return;
    const L = R / d * 1.1, w0 = 34 / d;
    c.save(); c.globalAlpha *= a;
    pose(c, cx, cy, 1, an);
    poly(c, [[-L * 0.22, -w0 * 0.7], [0, -w0], [L * 0.86, -w0 * 0.35], [L, 0], [L * 0.86, w0 * 0.35], [0, w0], [-L * 0.22, w0 * 0.7]],
      fade(c, 0, -w0, 0, w0, '#ffe6a0', brass, '#4a3410'), '#2a1c06', max(1, 4 / d));
    line(c, [[0, -w0 * 0.55], [L * 0.86, -w0 * 0.2]], rgba(white, 0.55), max(1, 5 / d));
    disc(c, -L * 0.22, 0, w0 * 1.3, fade(c, -L * 0.22, -w0, -L * 0.22, w0, '#ffe6a0', brass, '#4a3410'));
    disc(c, 0, 0, w0 * 1.6, fade(c, -w0, -w0, w0, w0, '#fff2c8', brass, '#3a2808')); disc(c, 0, 0, w0 * 0.5, '#1a1206');
    c.restore(); c.restore();
  }
  // The tunnel down the neck: glass hoops and gear rings racing at the camera from a drifting vanishing point, year
  // plates on the walls, five rivers of sand pouring toward the camera, dust in the middle.
  function glassTunnel(c, w, vp, at, a) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a;
    glow(c, ...vp, 900, '#3a1d66', 0.45); glow(c, ...vp, 420, '#e8ffb0', 0.6); glow(c, ...vp, 120, white, 0.85);
    const scroll = w * 2.4;
    for (let j = 16; j >= 0; j--) {
      const m = ceil(scroll) + j, d = m - scroll + 0.35;
      if (d > 16 || d < 0.22) continue;
      const r = R / d, [cx, cy] = at(d), fa = min(1, (16 - d) / 4) * min(1, d / 0.45);
      c.save(); c.globalAlpha *= fa;
      if (m % 5 === 0) gearRing(c, cx, cy, r, d, w, m);
      else {
        ring(c, cx, cy, r, rgba('#3fa6a0', 0.32), max(2, 30 / d));
        ring(c, cx, cy, r + max(1, 12 / d), rgba('#0a2a30', 0.5), max(1, 6 / d));
        c.beginPath(); c.arc(cx, cy, r, PI * 1.08, PI * 1.55); c.strokeStyle = rgba(white, 0.55); c.lineWidth = max(1, 7 / d); c.stroke();
        c.beginPath(); c.arc(cx, cy, r, PI * 0.1, PI * 0.6); c.strokeStyle = rgba('#071418', 0.6); c.lineWidth = max(1, 12 / d); c.stroke();
      }
      plate(c, cx, cy, r, d, m, max(2000, round(2999 - m * 999 / 98)));
      c.restore();
    }
    for (let k = 0; k < 5; k++) {
      const th = k * tau / 5 + 0.4 + w * 0.15, pts = [];
      for (let q = 0; q <= 24; q++) { const d = 0.3 + q * 0.6; pts.push([...polar(...at(d), th + 0.05 * sin(q * 0.8 + w * 2 + k), R / d * 0.97), d]); }
      for (let q = 23; q >= 0; q--) { const [x1, y1, d1] = pts[q], [x2, y2] = pts[q + 1]; line(c, [[x1, y1], [x2, y2]], rgba(q % 2 ? sand : '#d9a050', 0.3 * min(1, max(0, (14 - d1) / 3)) * min(1, d1 / 1.2)), max(1.5, 16 / d1)); }
      for (let i = 0; i < 70; i++) {
        const d = 0.3 + frac(noise(i + k * 100) - w * 0.5 * (0.8 + 0.4 * noise(i + k * 100 + 1))) * 14;
        const p = polar(...at(d), th + (noise(i + k * 100 + 2) - 0.5) * 0.14 + 0.05 * sin(d * 0.8 + w * 2 + k), R / d * (0.93 + 0.06 * noise(i + k * 100 + 3)));
        c.save(); c.globalAlpha *= min(1, (14.3 - d) / 3);
        disc(c, ...p, min(9, max(0.8, 4 / d)), i % 3 ? gold : i % 2 ? cream : '#c99a4a');
        c.restore();
      }
    }
    for (let i = 0; i < 90; i++) {
      const an = noise(i) * tau + w * 0.6, d = 0.4 + frac(noise(i + 4) - w * 0.45) * 13, rr = (0.25 + 0.6 * noise(i + 6)) * R;
      const p1 = polar(...at(d), an, rr / d), p2 = polar(...at(d + 0.3), an, rr / (d + 0.3));
      c.save(); c.globalAlpha *= min(1, (13.4 - d) / 3) * 0.7;
      line(c, [p1, p2], i % 3 ? gold : white, max(1, 3.5 / d));
      c.restore();
    }
    c.restore();
  }
  // Out over the year 2000 at night: sky and moon, three layers of city sliding at different speeds.
  function nightFlight(c, X, Y, w, a) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a;
    box(c, -X * 1.4, -Y * 1.4, 2.8 * X, 2.8 * Y, fade(c, 0, -Y, 0, Y, '#040818', '#0d1532', '#1c2650'));
    for (let i = 0; i < 90; i++) disc(c, (noise(i + 400) * 2 - 1) * X * 1.3, (noise(i + 401) * 1.6 - 1.1) * Y, 0.7 + noise(i + 402) * 1.3, rgba('#e1f0ff', 0.4 + 0.3 * sin(w * 2 + i)));
    glow(c, X * 0.55, -Y * 0.55, 220, '#fff1c8', 0.45); disc(c, X * 0.55, -Y * 0.55, 46, fade(c, X * 0.5, -Y * 0.6, X * 0.6, -Y * 0.5, '#fffbe8', '#e8dcb0', '#b8ac80'));
    const dw = max(0, w - 35);
    for (let L = 0; L < 3; L++) {
      const sh = -dw * [14, 34, 70][L], base = Y * [0.55, 0.8, 1.05][L];
      city2000(c, -X * 1.6 + sh, X * 1.6 + 600 + sh, base, 1, w, 1, L);
      if (L < 2) box(c, -X * 1.4, base - 10, 2.8 * X, Y, rgba(night, 0.25));
    }
    c.restore();
  }

  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y, place, shoot } = sc, belt = beltPart(sc);
    for (const p of pieces) p.style.visibility = 'hidden';
    const crashAt = [-X * 0.55, Y * 0.35];
    const job = shoot(duration, (b, c, ts) => {
      const s = ts * 53000 / duration, u = story(s), w = world(u), pass = s >= 20.4 ? 1 : 0;
      const vp = vpAt(w), at = d => mix([0, 0], vp, 1 - 1 / (1 + d * 0.7));
      const out = rise(w, 35.4, 36.8), frz = gate(u, 30, 30.3, 34.7, 35), back = gate(s, 18.4, 18.6, 20.1, 20.4);
      const bank = (0.16 * sin(w * 0.33) + 0.07 * sin(w * 0.9)) * (1 - out) + 0.3 * back * sin((s - 18.4) * 3.2);
      const fb = bank * 0.7, turn = p => [p[0] * cos(fb) - p[1] * sin(fb), p[0] * sin(fb) + p[1] * cos(fb)];
      const shipAt = ww => { const p = at(4.5); return [p[0] + 150 * sin(ww * 0.9), p[1] + 50 * cos(ww * 1.3)]; };
      const full = (ctx, col) => box(ctx, -X * 1.4, -Y * 1.4, 2.8 * X, 2.8 * Y, col);

      full(b, fade(b, 0, -Y, 0, Y, '#03050c', '#0a0c1c', '#03050c'));
      b.save(); b.rotate(bank);
      glassTunnel(b, w, vp, at, 1 - out);
      // The clock hands, far off at first, then sweeping through just in front of the camera.
      for (const [h0, dir] of hands) {
        const q = phase(w, h0, h0 + 2.9), d = lerp(7, 0.42, q);
        if (q > 0 && q < 1 && d > 1.3) clockHand(b, ...at(d), d, dir * (-1.9 + q * 3.4), min(1, q * 5) * (1 - out));
      }
      b.restore();
      nightFlight(b, X, Y, w, out);

      // The ship ahead, from behind, its exhaust streaming back at the camera.
      const sp = out > 0 ? mix(shipAt(w), crashAt, rise(w, 35.6, 38)) : shipAt(w);
      const crash = rise(w, 37.6, 38.2), shz = lerp(300 / 4.5, 28, out), sa = 0.2 * cos(w * 0.9) + 0.9 * out;
      b.save(); b.rotate(bank);
      if (crash < 1) for (let i = 0; i < 44; i++) {
        const q = frac(noise(i + 500) + w * 1.3), d = i % 2 ? -1 : 1, e = polar(...sp, sa, d * 0.55 * shz), p = [e[0] + (noise(i + 501) - 0.5) * 90 * q * (1 - out) + d * 40 * q, e[1] + q * q * 300 * (1 - out) + 20 * q];
        b.save(); b.globalAlpha *= (1 - q) * (1 - crash);
        disc(b, ...p, shz * (0.08 + 0.3 * q), rgba(i % 3 ? violet : '#e0c8ff', 0.5)); b.restore();
      }
      ship(b, ...sp, shz, sa, w, 1 - crash, out < 0.5);
      b.restore();
      if (crash > 0 && w < 43.6) {
        const q = phase(w, 37.6, 43.6);
        glow(b, ...crashAt, 160 * (1 - q * 0.6), '#ff9a3a', 0.9 * (1 - q * 0.5));
        sparks(b, crashAt[0], crashAt[1], phase(w, 37.6, 39.4), 60, 260, 520, [gangTrim, '#ffd27a', violet]);
        for (let j = 0; j < 26; j++) {
          const qq = frac(noise(j + 540) + (w - 37.6) * 0.25), r = 20 + 80 * qq, p = [crashAt[0] + (noise(j + 541) - 0.5) * 60 + qq * 140, crashAt[1] - qq * 360];
          if (w - 37.6 < qq * 4) continue;
          disc(b, ...p, r, fade(b, p[0], p[1] - r, p[0], p[1] + r, rgba('#6a6a7a', 0.5 * (1 - qq)), rgba('#2a2a36', 0.6 * (1 - qq)), rgba('#0a0a12', 0.4 * (1 - qq))));
        }
      }
      // The world stops: its colour drains away. Only the five keep theirs.
      if (frz) {
        b.save(); b.globalCompositeOperation = 'saturation'; full(b, rgba('#808080', frz));
        b.globalCompositeOperation = 'source-over'; full(b, rgba('#8aa0c8', 0.16 * frz)); b.restore();
      }

      c.save(); c.rotate(fb);
      for (const [h0, dir] of hands) {
        const q = phase(w, h0, h0 + 2.9), d = lerp(7, 0.42, q);
        if (q > 0 && q < 1 && d <= 1.3) clockHand(c, ...at(d), d, dir * (-1.9 + q * 3.4), 1 - out);
      }
      let [px, py] = partAt(w, pass);
      if (out > 0) [px, py] = mix([px, py], [X * 0.15, -60], rise(w, 35.6, 39));
      let clinging = 0;
      throws.forEach((th, i) => {
        const fl = phase(w, th, th + 1.4), knocked = u > knocks[i];
        if (w < th || (i < 2 && u > knocks[i] + 1.4)) return;
        const grip = [px + (i % 2 ? 70 : -70), py - 10];
        if (fl < 1) { capsule(c, ...mix(shipAt(th + fl * 1.4), grip, fl * fl), lerp(0.06, 0.3, fl), 0, i * 5, w); return; }
        if (!knocked) {
          clinging++;
          thug(c, ...grip, 0.3, w, i * 5, { reach: 0.6 + 0.4 * sin(w * 8 + i), dir: i % 2 ? -1 : 1 });
          return;
        }
        // Knocked off. During the freeze the last two are iced where they hang, then fly off when the world moves.
        const away = i < 2 ? phase(u, knocks[i], knocks[i] + 1.2) : phase(u, 35, 36.4);
        if (away >= 1) return;
        const p = [grip[0] + (i % 2 ? 1 : -1) * away * X, grip[1] - away * 300];
        c.save(); c.globalAlpha *= 1 - away;
        pose(c, ...p, 1, away * 6 * (i % 2 ? 1 : -1));
        thug(c, 0, 0, 0.3, w, i * 5, { frozen: i < 2 ? 0 : 1, run: 0 });
        if (i >= 2) crystal(c, 0, 6, 60, 1);
        c.restore(); c.restore();
      });
      const jit = clinging && !frz ? sin(s * 40) * 7 : 0;
      shots.forEach((sh, i) => {
        if (w < sh || w > sh + 2.2) return;
        const q = phase(w, sh, sh + 1.5), from = shipAt(sh), pa = partAt(sh + 1.5, pass);
        const aim = i === 3 ? partAt(sh + 1.5, 0) : [pa[0] + (i % 2 ? 150 : -150), pa[1] - 40];
        if (q < 1) {
          const p = mix(from, aim, q * q), pq = mix(from, aim, max(0, q - 0.12) ** 2);
          line(c, [pq, p], rgba(violet, 0.7), 4 + 14 * q); glow(c, ...p, 20 + 70 * q, violet, 0.9); disc(c, ...p, 4 + 12 * q, '#f0dcff');
        } else {
          const r = phase(w, sh + 1.5, sh + 2.2);
          ring(c, ...aim, 40 + 220 * r, rgba(violet, 1 - r), 9 * (1 - r) + 0.01);
          glow(c, ...aim, 170, '#c47bff', 0.7 * (1 - r));
          sparks(c, aim[0], aim[1], r, 26, 160, i * 40, ['#e0c8ff', violet, white]);
        }
      });
      // The rewind: a lime sweep turning the wrong way round the screen.
      if (s > 18.1 && s < 18.6) full(c, rgba('#f0ffdc', 0.7 * gate(s, 18.1, 18.3, 18.4, 18.6)));
      if (back) {
        c.save(); c.globalAlpha *= back;
        full(c, rgba(lime, 0.1));
        for (let j = 0; j < 5; j++) { const q = frac(j / 5 + s * 1.4); ring(c, 0, 0, 900 - q * 800, rgba(lime, q), 7 * q + 0.01); }
        const a0 = -s * 5, pts = [];
        for (let q = 0; q <= 1.0001; q += 0.04) pts.push(polar(0, 0, a0 + q * 4, 340));
        ribbon(c, pts, 16, lime, 1);
        const tip = polar(0, 0, a0, 340);
        poly(c, [polar(...tip, a0 - PI / 2 + 0.6, 38), polar(...tip, a0 - PI, 30), polar(...tip, a0 - PI / 2 - 0.6, 38)], white);
        c.restore();
      }

      // The five ride round the belt as streaks of time; they dart out to knock the figures away. The half of the
      // orbit behind the belt is drawn on the back canvas.
      for (let i = 0; i < 5; i++) {
        const tr = [];
        for (let j = 0; j < 14; j++) {
          const uu = u - j * 0.035, a = uu * 2.6 + i * tau / 5;
          let p = [px + 150 * cos(a), py + 60 * sin(a)];
          knocks.forEach((kn, n) => {
            if (knocker[n] === i) p = mix(p, [px + (n % 2 ? 70 : -70), py - 40], gate(uu, kn - 0.45, kn, kn, kn + 0.4));
          });
          tr.push(p);
        }
        const behind = sin(u * 2.6 + i * tau / 5) < 0, ctx = behind ? b : c;
        if (behind) { b.save(); b.rotate(fb); }
        ribbon(ctx, tr.slice().reverse(), 13, marks[i], 1);
        glow(ctx, ...tr[0], 52, marks[i], 0.95); disc(ctx, ...tr[0], 6, white);
        if (behind) b.restore();
      }
      knocks.forEach((kn, n) => {
        const hit = gate(u, kn, kn + 0.05, kn + 0.15, kn + 0.6);
        if (!hit) return;
        const gp = [px + (n % 2 ? 70 : -70), py - 40];
        glow(c, ...gp, 150, marks[knocker[n]], hit); ring(c, ...gp, 30 + 130 * phase(u, kn, kn + 0.6), rgba(white, hit), 5 * hit);
        sparks(c, gp[0], gp[1], phase(u, kn, kn + 0.9), 22, 140, n * 17, [marks[knocker[n]], white]);
      });
      // A sixth streak, colourless, follows the five for a while, then peels away.
      const six = gate(u, 35.5, 36.1, 37.8, 38.6);
      if (six) {
        const tr = [], peel = rise(u, 37.4, 38.6);
        for (let j = 0; j < 14; j++) {
          const a = (u - j * 0.035) * 2.6 + PI * 0.9;
          tr.push(mix([px + 230 * cos(a), py + 90 * sin(a)], [X * 0.9, -Y * 0.8], peel));
        }
        c.save(); c.globalAlpha *= six;
        ribbon(c, tr.slice().reverse(), 10, echo, 0.9); glow(c, ...tr[0], 40, echo, 0.7); disc(c, ...tr[0], 4, white);
        c.restore();
      }
      c.restore();
      const bp = turn([px + jit, py]);
      place(belt, ...bp, 2.5 * (1 - 0.4 * out), fb + 0.15 * cos(w * 0.7) + jit * 0.01);
      glow(c, ...bp, 90, '#ffe9c8', 0.25);
      // The world stops: a still ring that halts as it spreads.
      if (frz) {
        c.save(); c.globalAlpha *= frz;
        const r = 200 + 700 * rise(u, 30, 30.8);
        ring(c, 0, 0, r, lime, 4); ring(c, 0, 0, r * 0.97, white, 1.5);
        c.restore();
      }
      if (w > 35.4 && w < 36.6) full(c, rgba('#fffff0', 0.75 * gate(w, 35.4, 35.7, 35.9, 36.6)));
      if (s < 1.3) full(c, rgba('#040a10', 1 - rise(s, 0, 1.3)));
      if (s > 51.6) full(c, rgba('#070a18', rise(s, 51.6, 53)));
    }, () => { for (const p of pieces) p.style.visibility = ''; });
    return job.stop;
  }

  // ---- Act 3: The Lock. The hourglass is built round the robot: 3000 hangs upside down from the top, 2000 stands at
  // the bottom. The gang cracks the glass; the five hold it while red rings the waist; the belt locks and every grain
  // stops where it is. The camera closes in on the compression freeze; then the millennium night, and one last grain
  // finds the key's empty sixth socket. ----
  const font = {
    '2': [' ### ', '#   #', '    #', '   # ', '  #  ', ' #   ', '#####'],
    '0': [' ### ', '#   #', '#   #', '#   #', '#   #', '#   #', ' ### ']
  };
  // The boss on a screen beamed from the gang's ship. rage shakes it; shut closes shutters over it.
  function boss(c, x, y, sw, sh, t, open, rage, shut) {
    if (open <= 0) return;
    pose(c, x, y, open);
    glow(c, 0, 0, sw * 0.9, violet, 0.4);
    box(c, -sw / 2 - 12, -sh / 2 - 12, sw + 24, sh + 24, fade(c, 0, -sh / 2, 0, sh / 2, '#5a3a7a', '#1a0a26', '#08030e'));
    line(c, [[-sw / 2 - 12, -sh / 2 - 11], [sw / 2 + 12, -sh / 2 - 11]], rgba(white, 0.35), 2);
    c.strokeStyle = gangTrim; c.lineWidth = 3; c.strokeRect(-sw / 2 - 4, -sh / 2 - 4, sw + 8, sh + 8);
    c.save(); c.beginPath(); c.rect(-sw / 2, -sh / 2, sw, sh); c.clip();
    box(c, -sw / 2, -sh / 2, sw, sh, fade(c, 0, -sh / 2, 0, sh / 2, '#3a1a58', '#1a0a2a', '#0a0414'));
    pose(c, rage * sin(t * 50) * 4, sh * 0.2, sh / 200);
    path(c, 'M-110 90 Q-120 -20 -60 -60 Q0 -95 60 -60 Q120 -20 110 90Z', fade(c, -110, -95, 110, 90, '#2a1438', '#0a0410', '#000000'));
    for (let j = 0; j < 5; j++) poly(c, [[-48 + j * 24, -74], [-40 + j * 24, -104 - (j % 2) * 14], [-30 + j * 24, -76]], fade(c, 0, -104, 0, -74, gangTrim, '#3a1400'));
    for (const d of sides) { glow(c, d * 34, -30, 30, gangEye, 0.9); disc(c, d * 34, -30, 9, gangEye); }
    c.beginPath(); c.moveTo(-50, 16); c.quadraticCurveTo(0, 16 + 34 * (1 - rage) - 18 * rage, 50, 16);
    c.strokeStyle = gangTrim; c.lineWidth = 6; c.stroke();
    c.restore();
    for (let j = 0; j < sh; j += 6) line(c, [[-sw / 2, -sh / 2 + j], [sw / 2, -sh / 2 + j]], rgba('#000000', 0.18), 2);
    if (shut > 0) {
      box(c, -sw / 2, -sh / 2, sw, sh * shut, fade(c, 0, -sh / 2, 0, sh / 2, '#5a6070', '#2b2f3a', '#14161c'));
      for (let j = 1; j < 6; j++) if (j / 6 < shut) { line(c, [[-sw / 2, -sh / 2 + j * sh / 6], [sw / 2, -sh / 2 + j * sh / 6]], '#0c0e12', 3); line(c, [[-sw / 2, -sh / 2 + j * sh / 6 + 3], [sw / 2, -sh / 2 + j * sh / 6 + 3]], rgba(white, 0.2), 1.5); }
    }
    c.restore();
    c.restore();
  }

  async function land({ robot }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc, belt = beltPart(sc);
    const frame = vector(root.SentaiRobot.render(20), -200, -223, 400, 560);
    const key = vector(root.SentaiKeys.renderKey('timeranger', 'after'), -120, -106, 240, 545);
    const kz = 0.4, keyAt = [-min(X - 110, 360), -Y + 190], socket = [keyAt[0], keyAt[1] + 114 * kz];
    const waist = 108, g = { x: 0, y: waist, n: 64, b: min(X - 50, 400), ht: waist + Y - 42, hb: Y - 42 - waist };
    const cracks = [[-1, -1, 0.62], [1, -1, 0.46], [-1, 1, 0.55], [1, 1, 0.72]], crackAt = [9, 10.3, 11.1, 12.4];
    const holders = [0, 1, 3, 4];
    const hover = [min(X - 90, g.b + 130), waist - 150], floorAt = [-min(X - 80, g.b + 70), Y - 50];
    const ss = min(1, X / 700), bossAt = [X - 180 * ss, -Y + 130 * ss];
    const holeAt = [0, -Y + 110], lock = 20.5;
    const fireAt = i => [floorAt[0] + 150 + i * 64, Y - 30];
    const sky = i => [(i - 2) * 150, -Y * 0.42];
    const focus = [floorAt[0] + 190, Y - 120];

    await shoot(46000, (b, c, t) => {
      const fadeOut = rise(t, 41.5, 46), show = 1 - fadeOut;
      b.globalAlpha = c.globalAlpha = show;
      const rz = lerp(1, m.a / k, fadeOut), rx = lerp(0, (m.e + 200 * m.a) / k - X, fadeOut), ry = lerp(40, (m.f + 223 * m.d) / k - Y, fadeOut);
      const draw = rise(t, 1.2, 5), sealed = t > lock, drained = min(t, lock);
      const topSand = 0.95 - 0.22 * phase(drained, 3, lock) - 0.14 * phase(drained, 7.5, 14);
      const bottomSand = 0.12 + 0.24 * phase(drained, 3, lock);
      const lights = 0.35 + 0.65 * rise(t, 31, 33);
      const swings = [31.2, 32.6, 33.5, 35.1], swing = swings.reduce((a, s0) => a + gate(t, s0, s0 + 0.2, s0 + 0.8, s0 + 1.6), 0);
      // The camera closes in on the freeze and pulls back for the night.
      const zg = gate(t, 23.6, 25, 29, 30.4), Z = 1 + 0.8 * zg, F = [focus[0] * zg, focus[1] * zg];
      const view = p => [(p[0] - F[0]) * Z, (p[1] - F[1]) * Z];
      const cam = ctx => { ctx.scale(Z, Z); ctx.translate(-F[0], -F[1]); };

      b.save(); cam(b);
      voidField(b, X, Y, t, 0, 0.6);
      // Two eras meet: 3000 hangs upside down from the top of the page, 2000 stands at the bottom. Three layers each.
      const s3 = min(1, Y * 0.42 / 480);
      b.save(); b.translate(0, -Y); b.scale(1, -1);
      box(b, -X * 1.4, -40, 2.8 * X, Y * 0.5, fade(b, 0, -40, 0, Y * 0.5, '#2f9488', rgba('#14606e', 0.6), rgba('#0b3140', 0)));
      for (let L = 0; L < 3; L++) city3000(b, -X * 1.3, X * 1.3, [70, 30, 0][L] * s3, rise(t, 0.4 + L * 0.4, 5), t, s3 * [0.6, 0.75, 0.95][L], L, '#2a6a7a');
      b.restore();
      let bell = null;
      for (let L = 0; L < 3; L++) { const bl = city2000(b, -X * 1.3, X * 1.3, Y - [60, 26, 0][L], rise(t, 0.8 + L * 0.4, 5.4), t, lights * [0.8, 0.9, 1][L], L, min(1, swing)); if (bl) bell = bl; }
      hole(b, ...holeAt, 64 * rise(t, 1, 3.6) * (1 - rise(t, 36, 39)), t, 1);
      glass(b, g, -1, draw);
      sandIn(b, g, topSand, bottomSand);
      // Sand falling round the robot inside the glass; when the belt locks every grain stops where it is.
      b.save(); b.clip(glassPath(g)); b.globalAlpha *= draw * (1 - 0.5 * rise(t, 30, 34));
      const tt = sealed ? lock : t;
      for (let i = 0; i < 170; i++) {
        const x = g.x + (noise(i + 1000) - 0.5) * g.b * 1.7, y = lerp(g.y - g.ht * 0.55, g.y + g.hb, frac(noise(i + 1001) + tt * 0.1 * (0.6 + 0.8 * noise(i + 1002))));
        disc(b, x, y, 1.1 + 1.8 * noise(i + 1003), i % 4 ? gold : cream);
        if (sealed && sin(t * 4 + i * 1.7) > 0.9) glow(b, x, y, 14, white, 0.6);
      }
      b.restore();
      stream(b, g.x, waist + 10, pileTop(g, bottomSand), t, rise(t, 2.6, 4) * (1 - rise(t, 26, 30)), sealed ? lock : undefined);
      stand(b, g, draw, draw);

      // The gang at the glass: they climb on, scoop the sand out through cracks, and are thrown off.
      cracks.forEach(([side, half, s0], i) => {
        const e = edge(g, side, half, s0), spot = [e[0] + side * 56, e[1] + 100];
        const come = rise(t, 6 + i * 0.4, 7.4 + i * 0.4), off = phase(t, 13.6 + i * 0.35, 15 + i * 0.35);
        if (come <= 0) return;
        if (i === 2 && off > 0) {
          // This one is knocked to the floor, where it waits for the compression freeze.
          const p = mix(spot, floorAt, off);
          p[1] -= sin(PI * off) * 120;
          if (t < 25.2) thug(b, ...p, 0.62, t > 24 ? t : 0, 9, { reach: t > 24 ? 0.6 : 0, run: t > 24 ? 0.5 : 0 });
          return;
        }
        if (off >= 1) return;
        const p = mix([side * (X + 140), spot[1] + 80], spot, come);
        b.save(); b.globalAlpha *= 1 - off;
        pose(b, p[0] + side * off * X, p[1] - off * 260, 1, off * 5 * side);
        thug(b, 0, 0, 0.62, t, i * 4 + 1, { reach: gate(t, 7.6 + i * 0.4, 8.2, 13.2, 13.8) * (0.6 + 0.4 * sin(t * 6 + i)), dir: -side, run: 1 - come * 0.7 });
        b.restore(); b.restore();
      });
      boss(b, ...bossAt, 300 * ss, 190 * ss, t, rise(t, 8, 9) * (1 - rise(t, 22.2, 23)), gate(t, lock, lock + 0.2, 21.6, 22), rise(t, 21, 21.5));
      b.restore();

      // The robot and the belt.
      place(frame, ...view([rx, ry]), rz * Z, 0, show);
      const target = [rx, ry + 68 * rz], slide = rise(t, 17.5, lock);
      let bp = mix([X + 160, waist - 260], hover, rise(t, 1, 6));
      bp[1] += 8 * sin(t * 2) * (1 - slide);
      bp = mix(bp, target, slide);
      bp[1] -= sin(PI * slide) * 60;
      place(belt, ...view(bp), lerp(1.6, 1, slide) * (sealed ? rz : 1) * Z, (1 - slide) * 0.12 * sin(t * 1.4), show);

      c.save(); cam(c);
      glass(c, g, 1, draw);
      // Cracks, sand spraying out of them, the colour seams where the five hold them shut.
      cracks.forEach(([side, half, s0], i) => {
        const open = rise(t, crackAt[i], crackAt[i] + 0.4), e = edge(g, side, half, s0);
        if (open <= 0) return;
        const held = rise(t, 13 + i * 0.35, 13.8 + i * 0.35), col = marks[holders[i]], mend = 1 - 0.75 * rise(t, 23, 27);
        c.save(); c.globalAlpha *= mend;
        for (let j = 0; j < 6; j++) {
          const a0 = j * 1.1 + i, p1 = polar(...e, a0, 30 * open), p2 = polar(...e, a0 + 0.4, 70 * open), p3 = polar(...p2, a0 - 0.5, 26 * open);
          line(c, [e, p1, p2, p3], tint('#ffffff', col, held), 2.5 + 2 * held);
          poly(c, [e, p1, polar(...e, a0 + 0.5, 22 * open)], rgba(j % 2 ? white : frost, 0.25 + 0.2 * sin(t * 3 + j)));
        }
        if (held) glow(c, ...e, 80, col, 0.6 * held);
        c.restore();
        const leak = (1 - held) * (t < 15 ? 1 : 0);
        if (leak > 0) for (let j = 0; j < 22; j++) {
          const q = frac(noise(j + i * 20) + t * 1.4), p = [e[0] + side * q * 80, e[1] + q * q * 110 + (noise(j) - 0.5) * 36 * q];
          disc(c, ...p, 1.6 + 1.4 * noise(j + 3), j % 3 ? gold : cream);
        }
      });

      // The five: in from the edges to hold the glass (red at the waist), down to fire the freeze, then rockets.
      for (let i = 0; i < 5; i++) {
        const col = marks[i], hi = holders.indexOf(i);
        let hold = [g.x - 120, waist + 40], dir = 1;
        if (hi >= 0) { const [sd, hf, s0] = cracks[hi], e = edge(g, sd, hf, s0); hold = [e[0] + sd * 40, e[1] + 96]; dir = -sd; }
        const from = [(i - 2) * X * 0.6, i % 2 ? -Y - 60 : Y + 200];
        let p = mix(from, hold, rise(t, 12.2 + i * 0.3, 13.4 + i * 0.3));
        if (i === 2) p = mix(p, [g.x - 120, waist + 20], rise(t, 17.2, 18));
        p = mix(p, fireAt(i), rise(t, 22 + i * 0.2, 24 + i * 0.2));
        if (t > 22) dir = -1;
        const launch = rise(t, 31.4 + i * 0.25, 33.4);
        const on = rise(t, 12.2, 12.8) * (1 - rise(t, 31.4 + i * 0.25, 31.8 + i * 0.25));
        if (on > 0) officer(c, ...p, 0.72, t, col, { alpha: on, arms: hi >= 0 || i === 2 ? gate(t, 13, 13.6, 21, 22) : 0, dir, run: gate(t, 22, 22.4, 23.6, 24.2), step: t * 12 + i });
        if (i === 2 && t > 13.4 && t < 18) {
          const rr = 66 + 6 * sin(t * 5);
          c.save(); c.globalAlpha *= gate(t, 13.4, 14, 17.4, 18);
          ring(c, g.x, waist, rr, red, 7); ring(c, g.x, waist, rr + 6, rgba(white, 0.6), 2); glow(c, g.x, waist, rr * 1.6, red, 0.35);
          c.restore();
        }
        // The compression freeze: every beam meets on the last of the gang.
        const beam = gate(t, 25, 25.5, 26.6, 27.2), hand = [p[0] - 6, p[1] - 66], fp = [floorAt[0], floorAt[1] - 60];
        if (beam) {
          c.save(); c.globalAlpha *= beam;
          line(c, [hand, fp], rgba(col, 0.6), 14); line(c, [hand, fp], col, 6); line(c, [hand, fp], white, 2);
          glow(c, ...hand, 30, col, 0.9);
          c.restore();
        }
        if (launch > 0 && launch < 1) {
          const rp2 = mix([p[0], p[1] - 70], sky(i), ease3(launch)), tail = mix([p[0], p[1] - 70], sky(i), ease3(max(0, launch - 0.18)));
          ribbon(c, [tail, mix(tail, rp2, 0.5), rp2], 10, col, 1);
          glow(c, ...rp2, 60, col, 0.95); disc(c, ...rp2, 7, white);
          for (let j = 0; j < 8; j++) { const q = frac(noise(j + i * 9) + t * 3); disc(c, ...mix(rp2, tail, q), 2.5 * (1 - q), j % 2 ? col : gold); }
        }
      }
      // The lock: rings, a flash at the waist, sparks.
      if (t > lock && t < lock + 1.6) {
        const r = phase(t, lock, lock + 1.6);
        for (let q = 0; q < 3; q++) ring(c, ...target, 40 + max(0, r - q * 0.1) * 360, rgba(q === 1 ? white : lime, 1 - r), 10 * (1 - r) + 0.01);
        glow(c, ...target, 220, white, 1 - r);
        sparks(c, target[0], target[1], r, 40, 220, 77, [lime, gold, white]);
      }

      // The last of the gang, iced from the feet up, shrunk to a figure and put in a case.
      const ice = rise(t, 25.6, 27.2), shrink = rise(t, 27.2, 28.6), drop = rise(t, 28.6, 29.4);
      const caseAt = [floorAt[0], Y - 34], lid = rise(t, 29.6, 30);
      if (t > 25.2 && t < 27.2) {
        thug(c, ...floorAt, 0.62, t, 9, { frozen: 0.9 * ice, run: 0, reach: 0.6 });
        crystal(c, floorAt[0], floorAt[1] + 2, 108, 1, ice);
        for (let j = 0; j < 16; j++) { const q = frac(noise(j + 1300) + t * 2); disc(c, floorAt[0] + (noise(j + 1301) - 0.5) * 70, floorAt[1] - 108 * ice - q * 40, 2 * (1 - q), white); }
        glow(c, floorAt[0], floorAt[1] - 108 * ice, 80, frost, 0.8);
      }
      if (t >= 27.2 && t < 41) {
        const fs = lerp(0.62, 0.1, shrink), fp = mix(floorAt, [caseAt[0], caseAt[1] - 10], drop);
        thug(c, ...fp, fs, 0, 9, { frozen: 1, run: 0, reach: 0.6 * (1 - shrink) });
        crystal(c, fp[0], fp[1] + 4 * fs, 175 * fs, 1);
      }
      if (t > 27.4) {
        c.save(); c.globalAlpha *= rise(t, 27.4, 28);
        box(c, caseAt[0] - 28, caseAt[1] - 16, 56, 32, fade(c, caseAt[0] - 28, 0, caseAt[0] + 28, 0, '#3a5560', '#1b2a33', '#0a1216'));
        c.strokeStyle = lime; c.lineWidth = 2; c.strokeRect(caseAt[0] - 28, caseAt[1] - 16, 56, 32);
        pose(c, caseAt[0] - 28, caseAt[1] - 16, 1, -1.4 * (1 - lid));
        box(c, 0, -7, 56, 7, fade(c, 0, -7, 0, 0, '#5fb6b0', teal));
        c.restore(); c.restore();
        if (lid > 0 && lid < 1) glow(c, ...caseAt, 70, lime, 1 - lid);
      }

      // Millennium night: the bell rings over 2000, the five burst into the year in fireworks that show in the glass,
      // the hole closes.
      if (bell) for (const s0 of swings) if (t > s0 && t < s0 + 2) {
        const q = phase(t, s0, s0 + 2);
        ring(c, ...bell, 30 + 440 * q, rgba('#ffe08a', 1 - q), 5 * (1 - q) + 0.01);
      }
      const burst = rise(t, 33.4, 34.2), fall = rise(t, 38, 40.5);
      if (t > 33.4 && t < 40.5) {
        const dot = min(24, X / 26), cw = dot * 6, top = -Y * 0.42 - dot * 3, dots = [];
        '2000'.split('').forEach((ch, d) => {
          const ox = (d - 1.5) * cw;
          font[ch].forEach((row, r) => row.split('').forEach((cell, q) => {
            if (cell !== '#') return;
            const p = mix([(d - 1.5) * 150, -Y * 0.42], [ox + (q - 2) * dot, top + r * dot], burst);
            p[1] += fall * fall * 260 + sin(t * 3 + q + r) * 2;
            dots.push([p, marks[(d + r + q) % 5]]);
          }));
        });
        c.save(); c.globalAlpha *= 1 - fall;
        for (const [p, col] of dots) { glow(c, ...p, dot * 1.2, col, 0.8); disc(c, ...p, dot * 0.22, white); }
        // The year shows again in the bottom bulb, small and upside down, as a reflection in the glass.
        c.save(); c.clip(glassPath(g)); c.globalAlpha *= 0.3;
        for (const [p, col] of dots) glow(c, p[0] * 0.55, g.y + g.hb * 0.62 - (p[1] + Y * 0.42) * 0.3, dot * 0.7, col, 0.8);
        c.restore();
        c.restore();
        for (let i = 0; i < 5; i++) sparks(c, ...sky(i), phase(t, 33.4 + i * 0.12, 36.4 + i * 0.12), 70, 260 + 40 * i, 2000 + i * 80, [marks[i], white, gold]);
        for (let i = 0; i < 5; i++) sparks(c, (i - 2) * X * 0.36, -Y * (0.6 + 0.12 * (i % 2)), phase(t, 35 + i * 0.5, 37.6 + i * 0.5), 50, 200, 2400 + i * 60, [marks[(i + 2) % 5], white]);
      }
      c.restore();
      // One last grain falls after the sand has stopped: out of the closing hole and into the key's sixth socket.
      place(key, ...keyAt, kz, 0, rise(t, 29, 30.4) * show);
      const grain = phase(t, 38.4, 41.2);
      if (grain > 0 && grain < 1) {
        const p = mix(view(holeAt), socket, grain);
        p[0] += sin(grain * 9) * 30 * (1 - grain);
        glow(c, ...p, 30, gold, 0.9); disc(c, ...p, 3.6, cream);
      }
      const glint = gate(t, 41.2, 41.4, 41.8, 43.4);
      if (glint) { glow(c, ...socket, 80, gold, glint); ring(c, ...socket, 14 + 40 * phase(t, 41.2, 43.4), rgba(white, glint), 3 * glint); }
      if (t < 2.5) box(c, -X * 1.4, -Y * 1.4, 2.8 * X, 2.8 * Y, rgba('#070a18', 1 - rise(t, 0, 2.5)));
    }).finished;
  }

  const flight = { duration: 40000, wake: false, trail, land };
  themes.timeranger = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
