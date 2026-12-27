// GoGoFive (1999) — Night City. Five siblings run a rescue team. A meteor wakes a family of demons under the city, and
// every disaster they cause drops a red pin on the dispatch map. Here the map tilts up into a city in 3D at night, lit
// only by fire, searchlights and the rescue beacon. Each pin lands as a pillar of light that turns ice blue once its
// rescue is done. Act 1: the strike and the call. Act 2: the knee caps run the burning streets. Act 3: Bay Area 55.
// The city is one world for the first two acts, seen by a perspective camera and drawn far to near. Act 3 uses the same
// camera inside the hangar, with a model of the city on its floor and the map on its wall.
// Rebuilt on the modelled kit on 2026-12-21 (keys/key-models.js): the same acts, shots, cameras and timing as the Night
// City of 2026-12-18, with everything on screen modelled and lit by what burns, shines or glows in the scene.
(function (root) {
  'use strict';
  const { themes, svgEl, pageLayer, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, mix, polar, line, poly, disc, fade, glow, theatre, pose, box, ring, label, path,
    frac, rgba, light, deep, curve, ramp, cover, bolt: zap, ribbon, space, rig, model } = root.SentaiKeyTurnKit.canvas;
  const { mat, mats, lamps, beams, shine, css, block, lathe, loft, ball, tube, plate, surface, join, move, over, mirror, texture, grain, details, paint, spill, outline,
    sheet, figure, highrise, crate, slab, puff, billow, flames, robot, robotAt, robotLook, turn, vec } = model;
  const { sin, cos, PI, abs, min, max, floor, hypot, atan2, exp, pow } = Math;
  // On a phone: suited figures keep their simpler bodies up close, and faces a few pixels wide get one colour (kit: canvas.lightSet).
  const LITE = root.SentaiKeyTurnKit.canvas.lightSet(), FINE = LITE ? 700 : 300;
  // What a canvas shows, in the units it is drawn in now (true under any roll or zoom), and its pixels to a unit.
  const shown = c => {
    const m = c.getTransform(), det = m.a * m.d - m.b * m.c || 1, at = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => { const x = i * c.canvas.width - m.e, y = j * c.canvas.height - m.f; return [(m.d * x - m.c * y) / det, (m.a * y - m.b * x) / det]; });
    return { x0: min(...at.map(p => p[0])), y0: min(...at.map(p => p[1])), x1: max(...at.map(p => p[0])), y1: max(...at.map(p => p[1])), px: hypot(m.a, m.b), grain: LITE ? 2 : 1 };
  };
  // Every model here is drawn the lean way (kit: faces' lean): once a face, and only what the canvas shows.
  const faces = (c, P, M, place, L, o) => model.faces(c, P, M, place, L, { lean: shown(c), ...o }), draw = (c, P, M, place, L, o) => paint(faces(c, P, M, place, L, o));
  const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const rot = (p, a) => [p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)];
  const wrap = a => a - tau * Math.round(a / tau);
  const lazy = make => { let v; return () => v ||= make(); };
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const red = '#ff4a3d', blue = '#3c9dff', green = '#38e08c', yellow = '#ffd23c', pink = '#ff6cae';
  const members = [red, blue, green, yellow, pink];
  const suits = ['#e2352a', '#2f7fe6', '#22b86c', '#f2bd22', '#f0589c'];  // the same five as paint, for modelled things
  const ice = '#95e3ef', siren = '#ff2b1c', rust = '#bb532e', night = '#060b19', white = '#f4fbff';
  const eye = '#ff1f3d', hex = '#7a2bff', ink = '#05070f', fire = '#ff6a2a', ember = '#ffb43a', lamp = '#ffd68c';
  const magma = '#ff3d12', moon = '#cfe0ff';
  const sides = [-1, 1];

  // Paint the station's metalwork and glass once, at half resolution on small screens.
  const mural = (w, h, fn) => lazy(() => {
    const k = LITE ? 0.5 : 1;
    return texture(w * k, h * k, c => { c.scale(k, k); fn(c, w, h); });
  });
  function stripes(c, x, y, w, h, col = '#ffb338') {
    box(c, x, y, w, h, '#100f1b');
    for (let i = 0; i + 1.8 * h <= w; i += 1.6 * h) {
      poly(c, [[x + i, y + h], [x + i + h, y], [x + i + 1.8 * h, y], [x + i + 0.8 * h, y + h]], col);
    }
  }
  function vent(c, x, y, w, rows, dy) {
    box(c, x - 2, y - 3, w + 4, rows * dy + 6, '#050d1b');
    for (let i = 0; i < rows; i++) {
      const yy = y + i * dy;
      box(c, x, yy, w, dy * 0.7, fade(c, 0, yy, 0, yy + dy * 0.7, '#8daabe', '#273751', '#121c32'));
    }
  }
  // The opening chart and the board in the bay use the same sweep, range marks and emergency orange.
  function stationGrid(c, x, y, r) {
    for (let i = 1; i <= 4; i++) ring(c, x, y, r * i / 4, rgba(ice, i === 4 ? 0.65 : 0.24), 1.6);
    for (let j = 0; j < 120; j++) {
      const a = j / 120 * tau;
      line(c, [polar(x, y, a, r), polar(x, y, a, r + (j % 5 ? 6 : 16))], j % 15 ? rgba(ice, 0.56) : lamp, j % 5 ? 1 : 3);
    }
  }
  const chart = mural(1728, 1080, (c, w, h) => {
    glow(c, w / 2, h / 2, 820, '#007cca', 0.44);
    for (let y = 0; y <= h; y += 36) line(c, [[0, y], [w, y]], rgba(ice, 0.085), 1);
    for (let x = 0; x <= w; x += 36) line(c, [[x, 0], [x, h]], rgba(ice, 0.085), 1);
    stationGrid(c, w / 2, h / 2, 403);
    for (const d of sides) {
      const x = w / 2 + d * 616;
      box(c, x - 85, 92, 170, 898, rgba('#041826', 0.72));
      for (let j = 0; j < 76; j++) box(c, x - d * 81, 94 + j * 11.9, d * (j % 5 ? 8 : 22), 2, rgba(ice, 0.6));
      label(c, x + d * 8, 148, d < 0 ? 'BAY 55' : 'RESCUE', 27, white);
      stripes(c, x - 54, 171, 108, 8);
      for (let j = 0; j < 5; j++) {
        const y = 250 + j * 96;
        if (d < 0) {
          label(c, x - 30, y, '0' + (j + 1), 31, members[j]);
          for (let i = 0; i < 6; i++) box(c, x + i * 9, y - 12 - i * 2, 6, 12 + i * 2, rgba(members[j], 0.9 - i * 0.1));
        } else {
          for (let i = 0; i < 21; i++) box(c, x - 50 + i * 5, y, 3, -42 * noise(i * 3 + j * 11), rgba(ice, 0.74));
        }
        box(c, x - 54, y + 18, 108, 1.5, rgba(ice, 0.5));
      }
      stationGrid(c, x, 826, 52);
      label(c, x, 958, d < 0 ? 'TX' : 'RX', 20, ice);
    }
  });
  function chartGlass(c, X, Y, t, a) {
    const stacked = Y / X > 1.44;
    const k = min(X / (stacked ? 490 : 728), Y / 466, 1.12);
    c.save(); c.globalAlpha *= a; c.scale(k, k);
    // Keep the off-axis instruments out of the stacked view.
    const pic = chart();
    if (stacked) c.drawImage(pic, pic.width * 364 / 1728, 0, pic.width * 1000 / 1728, pic.height, -500, -540, 1000, 1080);
    else c.drawImage(pic, -864, -540, 1728, 1080);
    if (stacked) {
      // Stack the two side readouts above and below the city in portrait.
      for (const d of sides) {
        const y = d * (Y / k - 141);
        box(c, -355, y - 60, 710, 120, '#071827');
        box(c, -355, y - 60, 710, 2, rgba(ice, 0.55));
        label(c, -250, y + 10, d < 0 ? 'BAY 55' : 'RESCUE', 36, white);
        for (let i = 0; i < 5; i++) {
          const x = -106 + i * 98;
          if (d < 0) label(c, x, y + 12, '0' + (i + 1), 38, members[i]);
          else for (let j = 0; j < 8; j++) box(c, x + j * 8 - 32, y + 26, 6, -56 * noise(i * 10 + j), members[i]);
        }
      }
    }
    c.rotate(t * 0.82 - 2.6);
    for (let i = 0; i < 12; i++) {
      const u = i * -0.035;
      poly(c, [[0, 0], polar(0, 0, u, 402), polar(0, 0, u - 0.036, 402)], rgba(ice, 0.25 - i * 0.02));
    }
    box(c, 0, -1, 403, 2, ice);
    c.restore();
  }


  // A stage whose frame is skipped, not the scene, when something throws (the pixel scale under the first save stays).
  // The picture fills the screen from its first frame to the second `solid`; so long the page behind it is not painted
  // (`settle`: only from its fourth frame and 0.4 s on. Hiding the page costs a phone much, and so does the first frame.)
  // (kit: canvas.cover). An act that ends dark with no `solid` hands the hidden page on to the next one.
  function play(sc, ms, frame, end, solid = Infinity, settle = false) {
    let told = false, frames = 0;
    return sc.shoot(ms, (b, c, t) => {
      if (!settle || (++frames > 3 && t > 0.4)) cover(t < solid, solid === Infinity && t * 1000 > ms - 700 ? 1500 : 0);
      if (t < solid) box(b, -sc.X, -sc.Y, 2 * sc.X, 2 * sc.Y, night); // nothing shows through where a roll leaves a corner bare
      try { frame(b, c, t); } catch (e) {
        for (const x of [b, c]) { for (let i = 0; i < 40; i++) x.restore(); x.save(); }
        if (!told) { told = true; root.console?.warn?.('GoGoFive: skipped a frame', e); }
      }
    }, end);
  }

  // ---- Smoke, dust, steam and cloud, painted once and lit from the side their light comes from. ----
  const cloudset = (n, seed, o) => lazy(() => Array.from({ length: n }, (_, i) => puff(seed + i * 11, o)));
  const smokeLit = cloudset(4, 3, { hi: '#ff8a3c', mid: '#74301e', lo: '#1a1018', from: [0.1, 1] }), smokeDark = cloudset(4, 61, { hi: '#5a3a40', mid: '#2a1f2e', lo: '#0d0a14', from: [0.1, 1] });
  const smokeMagma = cloudset(4, 31, { hi: '#ff5a26', mid: '#6a1c14', lo: '#150b13', from: [0, 1] }), dustPics = cloudset(3, 91, { hi: '#f4dcb8', mid: '#a5836a', lo: '#4a342e', from: [0.5, -0.9] });
  const steamPics = cloudset(3, 131, { hi: '#ffffff', mid: '#c4d0e2', lo: '#6f7c94', from: [0, -1] }), cloudNight = cloudset(3, 171, { hi: '#6f86c6', mid: '#2c3a68', lo: '#111831', from: [0.7, -0.8] }), cloudStorm = cloudset(3, 211, { hi: '#ff8246', mid: '#84301f', lo: '#220f18', from: [0, 1] });
  const spray = cloudset(2, 251, { hi: '#ffffff', mid: '#dcecff', lo: '#8fb6e6', from: [0.4, -1], lobes: 30 });

  // ---- Shared pieces: the demons' eyes and sigil, the map pin, the GoGo Brace, the team, the knee caps. ----
  // A demon's pair of eyes: a lit iris behind a slit, under a heavy lid.
  function eyes(c, x, y, s, open, col = eye) {
    if (open <= 0.01 || s <= 0) return;
    for (const d of sides) {
      const ex = x + d * s * 1.05;
      glow(c, ex, y, s * 2.4, col, 0.55 * open);
      if (s < 1.2) { disc(c, ex, y, s * 0.7, col); continue; }
      pose(c, ex, y, s); c.scale(d, max(0.06, open));
      path(c, 'M-0.84 -0.02 Q-0.3 -0.5 0.12 -0.47 Q0.62 -0.36 0.9 0.04 Q0.5 0.36 0.02 0.36 Q-0.46 0.3 -0.84 -0.02Z', fade(c, 0, -0.47, 0, 0.36, '#5a0412', col, '#ff8a6a'));
      c.fillStyle = '#ffd9b0'; c.beginPath(); c.ellipse(0.08, 0.02, 0.24, 0.3, 0, 0, tau); c.fill();
      c.fillStyle = ink; c.beginPath(); c.ellipse(0.08, 0, 0.085, 0.34, 0.1, 0, tau); c.fill();
      path(c, 'M-0.98 -0.06 Q-0.34 -0.66 0.2 -0.62 Q0.74 -0.5 1.06 0.08 Q0.6 -0.3 0.12 -0.34 Q-0.4 -0.36 -0.98 -0.06Z', fade(c, 0, -0.62, 0, -0.2, '#3a1420', '#0a0409'));
      disc(c, -0.06, -0.12, 0.05, '#ffffff');
      c.restore();
    }
  }
  // The demons' sigil, cut like a branding iron: a dark edge, a hot face and a lit lip.
  function sigil(c, x, y, r, col, a = 0, alpha = 1) {
    if (r <= 0 || alpha <= 0) return;
    pose(c, x, y, r, a); c.globalAlpha *= alpha;
    glow(c, 0, 0, 2.1, col, 0.6);
    const hot = fade(c, 0, -1.4, 0, 1.2, light(col, 0.55), col, deep(col, 0.45));
    ring(c, 0.035, 0.05, 1, 'rgba(20,0,6,.8)', 0.17); ring(c, 0, 0, 1, hot, 0.12); ring(c, -0.012, -0.016, 1.035, light(col, 0.6), 0.02);
    for (const d of sides) {
      c.save(); c.scale(d, 1);
      for (const [q, f] of [[0.05, 'rgba(20,0,6,.8)'], [0, hot]]) { c.save(); c.translate(q * d, q); path(c, 'M0.38 -0.92 Q0.95 -1.5 1.32 -1.05 Q0.98 -1.12 0.72 -0.64Z', f); path(c, 'M0.92 0.4 L1.32 0.55 L0.96 0.66Z', f); c.restore(); }
      line(c, [[0.5, -1.02], [0.9, -1.27], [1.2, -1.13]], light(col, 0.7), 0.02);
      c.restore();
    }
    path(c, 'M-0.6 0 Q0 -0.46 0.6 0 Q0 0.46 -0.6 0Z', '#1a0208'); path(c, 'M-0.52 0 Q0 -0.37 0.52 0 Q0 0.37 -0.52 0Z', fade(c, 0, -0.3, 0, 0.3, '#7a0a18', eye, '#ff9a7a'));
    c.fillStyle = ink; c.beginPath(); c.ellipse(0, 0, 0.055, 0.27, 0, 0, tau); c.fill(); disc(c, -0.1, -0.1, 0.035, '#ffffff');
    c.restore();
  }

  // A map pin in enamel, one unit wide or so with its point at the origin: the demons' red one has horns and an eye, the
  // rescued one a tick. state 0 to 1 turns it over from the first to the second.
  const pinBody = (m, front) => {
    const b = lathe([[0, 0], [0.1, 0.16], [0.3, 0.62], [0.52, 1.0], [0.63, 1.3], [0.62, 1.52], [0.5, 1.82], [0.27, 2.0], [0, 2.05]], 16, m);
    return join(b, move(lathe([[0.46, 0], [0.44, 0.08], [0.36, 0.1], [0.34, 0.03], [0, 0.03]], 18, front[0]), { at: [0, 1.4, -0.57], turn: [-PI / 2, 0, 0] }), ...front.slice(1));
  };
  const pinRed = lazy(() => pinBody(mats.paint('#e01430', { emit: 0.35 }), [mats.paint('#2a0610'), move(ball(0.17, mats.glow('#ff5a4a'), 10, 6), { at: [0, 1.4, -0.64] }),
    ...sides.map(d => tube([[d * 0.34, 1.78, -0.1], [d * 0.56, 2.0, -0.1], [d * 0.62, 2.3, -0.12], [d * 0.5, 2.5, -0.14]], u => 0.13 * (1 - u) + 0.01, 7, mats.paint('#b30c26', { emit: 0.2 })))]));
  const pinIce = lazy(() => pinBody(mats.paint('#7fd6e6', { emit: 0.45 }), [mats.paint('#0d3a4c'), move(join(move(block(0.1, 0.34, 0.08, mats.glow('#f4fbff'), { bevel: 0.02 }), { at: [-0.13, -0.16, 0], turn: [0, 0, 0.8] }), move(block(0.1, 0.58, 0.08, mats.glow('#f4fbff'), { bevel: 0.02 }), { at: [-0.08, -0.17, 0], turn: [0, 0, -0.62] })), { at: [0, 1.4, -0.68] })]));
  const pinLight = lazy(() => lamps({ sky: '#c8d8ff', ground: '#6a3a30', amb: 0.55, rim: '#ffffff', sun: { dir: [-0.5, 0.7, -0.7], power: 0.8 } }));
  function mapPin(c, P, at, s, state, yaw) {
    const q = P.proj(at), dx = at[0] - P.pos[0], dz = at[2] - P.pos[2], tip = yaw === undefined ? Math.atan2(P.pos[1] - at[1] - s, hypot(dx, dz)) * 0.85 : 0;
    yaw ??= Math.atan2(dx, dz);
    if (!q || s <= 0) return;
    const turned = state > 0.5, k = P.f / q[2] * s;
    glow(c, q[0], q[1] - 1.38 * k, k * 1.9, turned ? ice : eye, 0.5);
    draw(c, P, (turned ? pinIce : pinRed)(), { at, turn: [tip * cos((turned ? state - 1 : state) * PI), yaw + (turned ? state - 1 : state) * PI, 0], scale: s }, pinLight());
  }

  // The GoGo Brace: the wrist band the team starts with. Its face carries the rescue beacon.
  const braceMesh = lazy(() => {
    const gun = mats.metal('#4a5468', { metal: 0.6 }), dark = mats.plastic('#1b2130'), rim = mats.metal('#dfe6ee'), rusty = mats.paint(rust, { spec: 0.8 }), out = [], R = 1.32, zc = 1.02;
    for (let i = 0; i < 19; i++) { // the band's links, round the wrist
      const a = -PI / 2 + (i - 9) * 0.31; if (abs(i - 9) < 2) continue;
      out.push(move(block(0.36, 0.66, 0.12, i % 2 ? gun : dark, { bevel: 0.035, y: -0.33 }), { at: [cos(a) * R, 0, zc + sin(a) * R], turn: [0, -a - PI / 2, 0] }));
      for (const y of [-0.24, 0.24]) out.push(over(move(block(0.05, 0.05, 0.02, rim, { bevel: 0.01, y: -0.025 }), { at: [cos(a) * (R + 0.07), y, zc + sin(a) * (R + 0.07)], turn: [0, -a - PI / 2, 0] }), 0.1));
    }
    out.push(move(block(1.2, 1.12, 0.34, rim, { bevel: 0.1, y: -0.56 }), { at: [0, 0, -0.32] }), move(block(1.08, 1.0, 0.1, rusty, { bevel: 0.07, y: -0.5 }), { at: [0, 0, -0.51] }));
    for (const x of sides) for (const y of sides) out.push(over(move(lathe([[0, 0], [0.045, 0], [0.045, 0.02], [0, 0.03]], 8, rim), { at: [x * 0.46, y * 0.42, -0.565], turn: [-PI / 2, 0, 0] }), 0.1));
    out.push(over(move(block(0.8, 0.74, 0.05, mats.glass('#0b1a2e', { alpha: 1, metal: 0.25 }), { bevel: 0.03, y: -0.37 }), { at: [0, 0.03, -0.575] }), 0.1));
    out.push(over(move(block(0.54, 0.1, 0.12, mats.metal('#8fd6e2'), { bevel: 0.03 }), { at: [0, -0.24, -0.64] }), 0.2));
    for (const x of sides) out.push(move(block(0.08, 0.3, 0.16, gun, { bevel: 0.03, y: -0.15 }), { at: [x * 0.64, 0, -0.34] }));
    for (const d of [-1, 0, 1]) out.push(over(move(block(0.035, 0.12, 0.02, mats.glow(ice), { bevel: 0.008 }), { at: [d * 0.2, 0.2, -0.61], turn: [0, 0, -d * 0.7] }), 0.2));
    return join(...out);
  });
  // Enamel doors, valve gauges and hose reels in the changing bay. All the stock
  // is drawn behind the existing uprights, so the moving work light stays visible.
  function dial(c, x, y, r, a) {
    disc(c, x, y, r, fade(c, x, y - r, x, y + r, '#f3faff', '#102039', '#527698'));
    disc(c, x, y, r * 0.85, '#071525');
    for (let i = 0; i < 17; i++) {
      const h = PI * (0.75 + i * 1.5 / 16);
      line(c, [polar(x, y, h, r * 0.72), polar(x, y, h, r * (i % 4 ? 0.6 : 0.45))], i > 12 ? fire : ice, 2.6);
    }
    line(c, [[x, y], polar(x, y, a, r * 0.64)], '#ff9463', 4);
    disc(c, x, y, 4, white);
  }
  function pipe(c, pts, r, col) {
    line(c, pts.map(([x, y]) => [x + r * 0.4, y + r * 0.5]), rgba('#030716', 0.8), r * 1.34);
    line(c, pts, deep(col, 0.52), r);
    line(c, pts.map(([x, y]) => [x - r * 0.1, y - r * 0.1]), col, r * 0.64);
    line(c, pts.map(([x, y]) => [x - r * 0.21, y - r * 0.21]), light(col, 0.47), r * 0.12);
  }
  const locker = mural(384, 1480, (c, w, h) => {
    box(c, 0, 0, w, h, fade(c, 0, 0, w, 0, '#061022', '#324c64', '#09111d'));
    for (let j = 0; j < 5; j++) pipe(c, [[-12, 55 + j * 38], [w + 12, 55 + j * 38]], 29, j === 3 ? '#c74831' : '#315777');
    vent(c, 23, 258, 338, 10, 16);
    box(c, 28, 439, 328, 15, '#a3f5ff');
    glow(c, 190, 446, 194, '#48c4ff', 0.5);
    for (const d of sides) {
      const x = 192 + d * 150;
      pipe(c, [[x, 477], [x, 1394]], 30, '#5f6e84');
      for (let y = 525; y < 1430; y += 180) box(c, x - 22, y, 44, 22, '#151d31');
    }
    box(c, 72, 514, 240, 840, fade(c, 0, 514, 0, 1354, '#0c1627', '#245174', '#081223'));
    box(c, 72, 524, 240, 155, fade(c, 0, 524, 0, 679, '#ed6937', '#9c2d1a', '#43171d'));
    stripes(c, 72, 688, 240, 18);
    dial(c, 136, 786, 51, -1.13); dial(c, 246, 786, 51, -2.34);
    for (let j = 0; j < 5; j++) {
      const x = 104 + j * 43;
      disc(c, x, 875, 17, night); disc(c, x, 875, 10, members[j]); glow(c, x, 875, 26, members[j], 0.6);
    }
    for (let j = 0; j < 6; j++) {
      const r = 103 - 14 * j;
      ring(c, 192, 1068, r, '#341421', 14);
      ring(c, 192, 1066, r, '#b1472e', 10);
      ring(c, 192, 1063, r, '#f48052', 2);
    }
    disc(c, 192, 1068, 36, '#8298ab'); disc(c, 192, 1068, 23, '#1d2b43');
    pipe(c, [[280, 1070], [280, 1240], [252, 1268], [244, 1268]], 16, '#d05731');
    vent(c, 88, 1210, 140, 9, 12);
    stripes(c, 25, 1390, 337, 24);
    grain.speckle(c, w, h, 2800, 17, ['#080a12', '#fff5d7'], 0.12, 3);
  });
  const braceDial = mural(360, 330, (c, w, h) => {
    box(c, 0, 0, w, h, fade(c, 0, 0, w, h, '#527098', '#0a2034', '#020a1b', '#465f7a'));
    stationGrid(c, 180, 166, 140);
    for (const d of sides) {
      const x = 180 + 151 * d;
      for (let j = 0; j < 9; j++) box(c, x - 8, 51 + 25 * j, 16, 15, j < 3 ? '#ffbd43' : ice);
    }
    stripes(c, 58, 292, 244, 14);
    poly(c, [[0, 0], [149, 0], [0, 215]], rgba(white, 0.14));
  });


  const braceDome = lazy(() => move(lathe([[0.205, 0], [0.205, 0.12], [0.185, 0.21], [0.13, 0.28], [0.06, 0.31], [0, 0.315]], 18, 'dome'), { at: [0, -0.14, -0.66] }));
  function brace(c, x, y, s, a, t, call) {
    if (s <= 0) return;
    for (let j = 0; j < 4; j++) {
      const q = frac(t * 1.3 + j / 4);
      ring(c, x, y, s * (1 + q * 1.9), ice, 4 * call * (1 - q) + 0.01);
    }
    const P = stageCam(), f = call * (0.5 + 0.5 * sin(t * 5)), L = lamps({ sky: '#a8c4f4', ground: '#25304c', amb: 0.5, rim: '#bfe9ff', sun: { dir: [-0.6, 0.7, -0.7], power: 0.7 }, points: [{ at: [x + s * 2.4 * cos(t * 1.1), -y + s * 1.4, -s * 2.2], col: '#cfeeff', power: 0.8, reach: s * 1.8 }, { at: [x, -y - s * 0.02, -s * 0.9], col: siren, power: 0.9 * f + 0.05, reach: s * 0.35 }] });
    const place = { at: [x, -y, 0], turn: [0.1 + 0.05 * sin(t * 0.9), 0.2 * sin(t * 0.7 + 0.4), a], scale: s };
    draw(c, P, braceMesh(), place, L);
    const R = turn(...place.turn);
    const glass = [[-0.36, -0.3], [0.36, -0.3], [0.36, 0.36], [-0.36, 0.36]].map(([u, v]) =>
      vec.app(R, [u, v, -0.6]).map((q, i) => place.at[i] + s * q));
    model.pin(c, P, glass, braceDial(), { nu: 2, nv: 2 });
    draw(c, P, braceDome(), place, L, { look: { dome: mats.glass(tint('#8a1c14', siren, f), { alpha: 0.96, emit: 0.35 + 0.65 * f, metal: 0.1 }) } });
    glow(c, x, y + 0.02 * s, 0.75 * s, siren, f * 0.7);
  }
  // A camera for things that stand on the stage itself: at z = 0 one world unit is one stage unit, y up.
  const stageCam = lazy(() => space.aim([0, 0, -1700], [0, 0, 0], 0, { f: 1700, near: 8 }));

  // The five: in work clothes, then in the rescue suit in their colour. The kit's bodies, with this team's own pieces: a
  // white yoke, a round badge, a lamp on the helmet and the brace on the wrist. The youngest sibling wears her hair long.
  const gear = lazy(() => {
    const gun = mats.metal('#4a5468'), cuff = over(join(lathe([[6.6, -4.5], [7, -4], [7, 4], [6.6, 4.5]], 12, gun), move(block(9, 9, 3.4, mats.paint(rust), { bevel: 1, y: -4.5 }), { at: [0, 0, -7.6] }), move(ball(2.1, mats.glow('#ff6a4e'), 8, 5), { at: [0, 0, -9.6], scale: [1, 1, 0.7] })), 4);
    return { cuff: move(cuff, { at: [0, -21, 0] }), hair: loft([{ y: -13, rx: 7.4, rz: 3.4, z: 7.6 }, { y: -4, rx: 9.4, rz: 5, z: 6.4 }, { y: 8, rx: 10, rz: 7, z: 4 }, { y: 18, rx: 9.6, rz: 9, z: 2 }]).mesh(12, 4, 'hair') };
  });
  const yoke = lazy(() => {
    const L = loft([{ y: 29.5, rx: 22, rz: 12.2, z: -0.4, e: 2.6 }, { y: 31, rx: 22.3, rz: 12.4, z: -0.4, e: 2.6 }, { y: 38.6, rx: 19, rz: 10.2, z: 0.4, e: 2.3 }, { y: 43, rx: 9.6, rz: 8, z: 0.8 }]);
    const badge = join(lathe([[5.4, 0], [5.4, 1], [4.6, 1.8], [0, 2]], 16, 'trim'), over(move(lathe([[3.4, 0], [3.2, 0.9], [0, 1.1]], 14, 'suit'), { at: [0, 1.6, 0] }), 2));
    return join(over(L.mesh(18, 3, 'trim', { caps: false }), 2), over(move(badge, { at: [-9.4, 22, -11.4], turn: [-PI / 2, 0, 0] }), 4), over(loft([{ y: 2, rx: 14.5, rz: 9.9, e: 2.5 }, { y: 5.5, rx: 14.9, rz: 10.1, e: 2.5 }]).mesh(18, 1, 'trim', { caps: false }), 1));
  });
  const topLamp = lazy(() => over(join(move(block(7, 2.4, 8, 'dark', { bevel: 0.9 }), { at: [0, 25.2, -2.4] }), move(lathe([[2.4, 0], [2.3, 1.6], [1.5, 2.7], [0, 3.1]], 10, mats.glow('#9fe6f2')), { at: [0, 27.4, -2.4] })), 3));
  const crewFigures = lazy(() => suits.map((suit, i) => ({
    work: figure('person', { look: { jacket: '#3d4860', lapel: '#475470', trousers: '#2a3246', shirt: '#59678a', tie: '#59678a', skin: ['#d9a27c', '#dba884', '#d29a74', '#deac88', '#e6b892'][i], hair: ['#1a1416', '#14120f', '#2a1c14', '#1c1618', '#2a1a18'][i], shoe: '#14161c' }, drop: ['cap', 'badge'], add: { foreL: gear().cuff, ...(i === 4 ? { head: gear().hair } : {}) }, build: [1.03, 1, 1.06, 0.97, 0.9][i] }),
    suit: figure('ranger', { look: { suit, trim: '#eef2f8', dark: '#1b2130', glove: '#eef2f8', boot: '#eef2f8', accent: '#e8edf4', buckle: '#c9d2de', visor: '#0f1626' }, drop: ['vee', 'badge'], add: { chest: yoke(), head: topLamp(), foreL: gear().cuff }, build: [1.03, 1, 1.06, 0.97, 0.9][i] })
  })));

  // Part 20, the knee caps. In the bay they are the robot's own drawing; in the air they are cut from the same outline as
  // solid armour, one unit to a unit of the drawing, with the cap's middle at the origin.
  function capPair({ vector }) {
    return sides.map(s => {
      const g = vector(root.SentaiRobot.render([20], { cradle: false }), -24, -19, 48, 38);
      const svg = g.firstElementChild;
      svg.setAttribute('viewBox', (s < 0 ? 144 : 208) + ' 396 48 38');
      svg.setAttribute('overflow', 'hidden');
      return g;
    });
  }
  const capMesh = lazy(() => {
    const m = mats.paint('#d2332f', { spec: 1.1, gloss: 50, rim: 0.4 }), steel = mats.metal('#8f99a4'), dark = mats.plastic('#1a1d24'), A = [[-18, 17], [18, 17], [22, -5], [14, -17], [-14, -17], [-22, -5]];
    const V = [...A.map(p => [p[0], p[1], 0]), ...A.map(p => [p[0] * 0.9, p[1] * 0.88, -4]), [-9.5, 1.5, -11], [10, 4.5, -11]], F = [], add = (...v) => { let n = [0, 0, 0]; for (let i = 0; i < v.length; i++) { const a = V[v[i]], b = V[v[(i + 1) % v.length]]; n = [n[0] + (a[1] - b[1]) * (a[2] + b[2]), n[1] + (a[2] - b[2]) * (a[0] + b[0]), n[2] + (a[0] - b[0]) * (a[1] + b[1])]; } n = vec.norm(n.map(q => -q)); const o = v.reduce((q, i) => [q[0] + V[i][0], q[1] + V[i][1], q[2] + V[i][2] + 2], [0, 0, 0]); if (vec.dot(n, o) < 0) { v.reverse(); n = n.map(q => -q); } F.push({ v, n, m }); };
    for (let i = 0; i < 6; i++) add(i, (i + 1) % 6, 6 + (i + 1) % 6, 6 + i);
    add(6, 7, 13, 12); add(7, 8, 13); add(8, 9, 13); add(9, 10, 12, 13); add(10, 11, 12); add(11, 6, 12);
    const rivet = (x, y) => over(move(lathe([[0, 0], [1.7, 0], [1.5, 0.8], [0, 1.1]], 8, steel), { at: [x, y, -4.6], turn: [-PI / 2, 0, 0] }), 3);
    const one = join({ V, F }, move(plate(A.map(p => [p[0] * 1.06, p[1] * 1.07]), 8, dark, { bevel: 1 }), { at: [0, 0, 0.4] }), rivet(-14, 13), rivet(14, 13), rivet(-11.6, -13), rivet(11.6, -13), ...sides.map(s => move(block(5, 13, 6, steel, { bevel: 1.2, y: -6.5 }), { at: [s * 22, 3, 4] })));
    // Retroreflective V and the five stripes are painted on the actual
    // facets. Keep the fold and the four bolts clear, even when the plates bank.
    function safetyPaint(lower, flipped) {
      return (c, pt, { ink }) => {
        const at = (x, y) => pt(x, flipped ? 1 - y : y);
        const mark = (a, b, inset, col) => {
          const v = lower ? 0.18 : 0.15;
          poly(c, [at(inset, a), at(0.5, a + v), at(1 - inset, a),
            at(1 - inset, b), at(0.5, b + v), at(inset, b)], col);
        };
        if (lower) {
          mark(0.17, 0.62, 0.09, ink('#631221'));
          mark(0.18, 0.31, 0.1, ink('#ffac4d'));
          mark(0.39, 0.55, 0.1, ink('#fff9da'));
        } else {
          for (let i = 0; i < 5; i++) {
            const x = 0.23 + i * 0.1;
            poly(c, [at(x, 0.28), at(x + 0.06, 0.28), at(x + 0.13, 0.69), at(x + 0.07, 0.69)], ink('#ffca6f'));
          }
          line(c, [at(0.04, 0.89), at(0.96, 0.89)], ink('#ffe4ce', 0.8), 1.6);
        }
      };
    }
    const pair = [mirror(one), one];
    pair.forEach((part, i) => {
      part.F[6].d = safetyPaint(false, !i);
      part.F[9].d = safetyPaint(true, !i);
    });
    return pair;
  });
  // A strap closing over a knee cap, in the robot's units round the cap's middle: prog 0 to 1 draws it across.
  const webbing = mats.cloth('#39435a'), stitch = mats.glow('#8fd6e2', { emit: 0.7 }), buckle = lazy(() => join(block(9, 11, 5, mats.metal('#c98a5a'), { bevel: 1.4, y: -5.5 }), over(move(block(5, 6, 2, mats.paint(rust), { bevel: 0.7, y: -3 }), { at: [0, 0, -3.4] }), 2)));
  function strapMesh(prog, side) {
    const out = [];
    for (const dy of [8, -8]) {
      const a = -27 * side, e = lerp(-27, 27, prog) * side, at = u => { const x = lerp(a, e, u); return [x, dy + 3.4 * (1 - (x / 27) ** 2), -5 - 11 * (1 - (x / 27) ** 2)]; };
      const band = (w, m, up) => surface((u, v) => { const p = at(side > 0 ? u : 1 - u); return [p[0], p[1] + (v - 0.5) * w, p[2] - up]; }, 8, 1, m);
      out.push(over(band(6.4, { ...webbing, two: true }, 0), 4), over(band(0.8, { ...stitch, two: true }, 0.5), 5));
      if (prog >= 1) out.push(over(move(buckle(), { at: [e - 5 * side, dy, -8.4] }), 6));
    }
    return join(...out);
  }

  // ---- The camera and the boxes come from the kit (SentaiKeyTurnKit.canvas.space). World units: x east, y up, z north. ----
  const F = 700, NEAR = 6, FAR = 5800, lens = { f: F, near: NEAR };
  const { aim: lensAim, face, seg, ringOn, vfade, dist, depthKey: dd } = space;
  const aim = (pos, at, roll = 0) => lensAim(pos, at, roll, lens);

  // ---- The city: a grid of blocks with two avenues (x = 0 and x = 1600) and a river (z 1540 to 1820). ----
  const CELL = 160, crater = [800, 0, 2300];
  // The five disaster sites: the blaze, the flood, the gas fire in the quake crack, the leaning tower, the whirlwind.
  const sites = [[-160, 0, 700], [700, 0, 1680], [1600, 0, 2150], [1760, 0, 2720], [1380, 0, 3360]];
  // Which member's crew answers each site: fire squad (red), paramedics (pink), chemical crew (blue), air corps (green),
  // police (yellow).
  const crew = [0, 4, 1, 2, 3];
  const WALLS = ['#5d6a85', '#6b7488', '#857a70', '#50607c', '#7b655f', '#76809a', '#5f6f74', '#8b8b90'];
  const city = [];
  for (let gx = -12; gx <= 18; gx++) for (let gz = -5; gz <= 27; gz++) {
    if (gx === 0 || gx === 10 || gz === 10 || gz === 11 || ((gx === 8 || gx === 9) && gz === 21)) continue;
    const cx = gx * CELL + (noise(gx * 31 + gz) - 0.5) * 10, cz = gz * CELL + (noise(gx * 17 + gz * 5) - 0.5) * 10;
    if (hypot(cx - crater[0], cz - crater[2]) < 250) continue;
    const hw = 40 + noise(gx * 3 + gz * 11) * 13, hd = 40 + noise(gx * 13 + gz * 3) * 13, dt = hypot(cx - 1000, cz - 2500);
    let h = 60 + noise(gx * 7.1 + gz * 13.3) * 140 + 380 * exp(-dt * dt / 1.6e6) * (0.35 + 0.65 * noise(gx * 3.7 + gz * 29.1));
    const tower = gx === 11 && gz === 17, seed = gx * 97 + gz * 13;
    if (tower) h = 640;
    city.push({ x0: cx - hw, x1: cx + hw, z0: cz - hd, z1: cz + hd, y1: h, h, cx, cz, seed, tower, r: hypot(hw, hd, h / 2), col: tower ? '#76809a' : WALLS[floor(noise(seed + 2) * WALLS.length)], style: tower ? 1 : h > 280 ? [1, 2, 3][floor(noise(seed + 3) * 3)] : [0, 0, 1, 2, 3][floor(noise(seed + 3) * 5)] });
  }
  const towerB = city.find(b => b.tower);
  // Fires on the faces of buildings along the two avenues, and one at each site but the flood. out is the side of the
  // wall a fire burns on.
  const blazes = [];
  for (const b of city) {
    const n = noise(b.seed + 3), onAve = (ax, z0, z1) => abs(b.cx - ax) < 250 && b.cz > z0 && b.cz < z1;
    const ave = onAve(0, 150, 1500) ? 0 : onAve(1600, 1850, 3600) ? 1600 : null;
    if (ave !== null && n > 0.5 && !b.tower) {
      const x = b.cx < ave ? b.x1 + 3 : b.x0 - 3;
      blazes.push({ p: [x, (0.15 + 0.55 * noise(b.seed + 4)) * b.h, b.cz + (noise(b.seed + 5) - 0.5) * 40], out: b.cx < ave ? 1 : -1, s: 0.8 + 0.7 * noise(b.seed + 6), seed: n * 90 });
    }
  }
  for (const [i, sp] of sites.entries()) if (i !== 1) blazes.push({ p: [sp[0] + (i === 0 ? 52 : 0), i === 0 ? 120 : 6, sp[2]], out: i === 0 ? 1 : 0, s: i === 2 ? 1.5 : 2.2, seed: i * 17, site: i });
  for (const b of city) {
    b.near = blazes.map((z, i) => [i, hypot(b.cx - z.p[0], b.cz - z.p[2])]).filter(([, d]) => d < 330).sort((p, q) => p[1] - q[1]).slice(0, 5).map(([i]) => i);
    b.sites = sites.map((z, i) => [i, hypot(b.cx - z[0], b.cz - z[2])]).filter(([, d]) => d < 420).map(([i]) => i);
    b.crater = hypot(b.cx - crater[0], b.cz - crater[2]) < 1300;
  }
  const lamps1 = [];
  for (let z = -600; z <= 4200; z += 110) if (z < 1500 || z > 1860) lamps1.push([-94, 32, z, 1], [94, 32, z, -1], [1506, 32, z, 1], [1694, 32, z, -1]);
  for (let x = -1900; x <= 2800; x += 130) lamps1.push([x, 28, 1528, 0], [x, 28, 1834, 0]);
  const ROADS = [[-100, 100, -3000, 5200], [1500, 1700, -3000, 5200], [-3200, 5200, 1500, 1540], [-3200, 5200, 1820, 1866]];
  const farLights = Array.from({ length: 420 }, (_, i) => { const a = noise(i + 2100) * tau, r = 3300 + noise(i + 2101) * 7000; return [800 + r * cos(a), 10 + 40 * noise(i + 2102), 1950 + r * sin(a)]; });
  // The low roofs beyond the blocks, out toward the horizon.
  const suburbs = [];
  for (let gx = -34; gx <= 44; gx++) for (let gz = -18; gz <= 50; gz++) {
    if ((gx >= -12 && gx <= 18 && gz >= -5 && gz <= 27) || gx === 0 || gx === 10 || gz === 10 || gz === 11) continue;
    const n = noise(gx * 5.3 + gz * 9.7);
    if (n < 0.14) continue;
    const two = noise(gx * 1.9 + gz * 4.3) > 0.45; // a block holds one long roof or two short ones
    for (const d of two ? sides : [0]) { const m = noise(gx * 3.3 + gz * 8.1 + d * 5), hw = d ? 20 + 12 * m : 30 + 30 * m, hd = 28 + 30 * noise(gx * 2.7 + gz + d); suburbs.push([gx * CELL + d * 36 + (n - 0.5) * 26, gz * CELL + (noise(gx + gz * 7 + d) - 0.5) * 34, hw, hd, 12 + 34 * m * m, m]); }
  }

  // ---- The light in the city. ----
  // Everything that burns or shines becomes a lamp: fires, the crater, the pins' pillars and whatever a shot adds (w.lights).
  function cityLight(P, w) {
    const { storm = 0, dawn = 0, map = 0 } = w, bA = w.blazeA || [], points = [], ids = { fire: [], site: [], crater: -1, extra: [] };
    const add = (at, col, power, reach) => power > 0.02 ? points.push({ at, col, power, reach }) - 1 : -1;
    blazes.forEach((z, i) => { ids.fire[i] = add([z.p[0] + z.out * 22, z.p[1] + 26, z.p[2]], '#ff7a2c', 1.05 * (bA[i] || 0) * z.s, z.site === undefined ? 95 : 130); });
    (w.pillars || []).forEach((pl, i) => { ids.site[i] = pl.fall >= 1 ? add([pl.p[0], 90, pl.p[2]], pl.state > 0.5 ? ice : '#ff4058', 0.85 * pl.a, 130) : -1; });
    ids.crater = add([crater[0], 190, crater[2]], '#ff5a20', 2.8 * (w.crater || 0), 260);
    for (const q of w.lights || []) ids.extra.push(add(q.at, q.col, q.power, q.reach));
    const L = lamps({ sky: tint(tint('#5470b8', '#6a5c86', storm), '#ffc8a0', dawn), ground: tint('#2a2c48', '#5e3228', storm), amb: 1.1, rim: tint('#8aa8e8', '#ff9a6a', storm * 0.7), sun: { dir: [0.62, 0.74, -0.32], col: tint(moon, '#c8d0f0', storm), power: 0.66 + 0.4 * dawn }, points,
      haze: [tint(tint('#161f42', '#5a2820', storm), '#c88a78', dawn), 800, 5400, 0.66 * (1 - map)] });
    return { L, B: beams(L, P.pos), ids };
  }
  // The few lamps that matter to one thing standing at p.
  function litBy(K, p, n = 7) {
    const B = K.B, r = B.pts.map(q => [q, q.k / (1 + ((q.x - p[0]) ** 2 + (q.y - p[1]) ** 2 + (q.z - p[2]) ** 2) * q.reach)]).filter(q => q[1] > 0.01).sort((a, b) => b[1] - a[1]).slice(0, n);
    return { ...B, pts: r.map(q => q[0]) };
  }

  // ---- The demon family on the far skyline: a horned lord, his broad elder, a tall thin one and a hunched one. Each is its
  // own body, seen only as a dark shape with a burning edge. Units: 1 is its height without the horns, facing -z. ----
  const family = [[-700, 1.0], [350, 1.3], [1350, 0.85], [2450, 1.1]];
  const demonMeshes = lazy(() => {
    const hide = mat('#1c0d18', { spec: 0.12, gloss: 10, wrap: 0.1, rim: 1.5 }), plateM = mat('#2a1220', { spec: 0.6, gloss: 26, rim: 1.9, metal: 0.2 }), horn = mat('#3a1c22', { spec: 0.8, gloss: 30, rim: 2.2 });
    const S = (y, rx, rz, z = 0, e = 2) => ({ y, rx, rz, z, e }), fold = (n, a) => (u, v) => a * (1 - v) * sin(u * tau * n) + 0.004 * sin(u * 60 + v * 9);
    const hornOf = (pts, r) => sides.map(d => tube(pts.map(p => [p[0] * d, p[1], p[2] || 0]), u => r * (1 - u) ** 0.8 + 0.002, 6, horn));
    const spikes = (list, l, r) => list.flatMap(([x, y, a]) => sides.map(d => tube([[d * x, y, 0], [d * (x + l * 0.5 * cos(a)), y + l * 0.5 * sin(a), 0], [d * (x + l * cos(a * 1.25)), y + l * sin(a * 1.25), 0]], u => r * (1 - u) + 0.001, 4, plateM)));
    const arms = (sh, hand, r) => sides.flatMap(d => { const el = [(sh[0] + hand[0]) / 2 * d + d * 0.05, (sh[1] + hand[1]) / 2, 0.02], h = [d * hand[0], hand[1], -0.09]; return [tube([[d * sh[0], sh[1], 0], el, h], u => r * (1 - 0.35 * u), 6, hide), ...[-1, 0, 1].map(i => tube([h, [h[0] + d * 0.012 + i * 0.014, h[1] - 0.05, h[2] - 0.02], [h[0] + i * 0.02, h[1] - 0.1, h[2] - 0.03]], u => 0.011 * (1 - u) + 0.001, 3, horn))]; });
    const head = (y, r, jaw = 0.8) => join(loft([S(y - r * 1.1, r * 0.35, r * 0.4, -r * 0.3), S(y - r * 0.6, r * jaw, r * 0.86, -r * 0.2), S(y, r, r * 1.02), S(y + r * 0.6, r * 0.8, r * 0.85), S(y + r, r * 0.2, r * 0.22)]).mesh(10, 6, hide), ...sides.map(d => move(block(r * 0.85, r * 0.22, r * 0.4, plateM, { bevel: r * 0.06 }), { at: [d * r * 0.45, y + r * 0.2, -r * 0.92], turn: [0.3, d * -0.2, d * 0.35] })));
    return [
      { at: 0.87, eye: 0.03, M: join(loft([S(0, 0.25, 0.2), S(0.2, 0.2, 0.16), S(0.48, 0.17, 0.13), S(0.66, 0.24, 0.14, 0, 2.3), S(0.74, 0.2, 0.12), S(0.79, 0.07, 0.07)]).mesh(18, 7, hide, { bump: fold(8, 0.022) }), head(0.86, 0.085), ...hornOf([[0.05, 0.91], [0.13, 0.95], [0.2, 1.05], [0.21, 1.2], [0.15, 1.3]], 0.034), ...spikes([[0.2, 0.7, 0.5], [0.22, 0.64, 0.15]], 0.15, 0.035), ...arms([0.22, 0.68], [0.29, 0.38], 0.042)) },
      { at: 0.86, eye: 0.026, M: join(loft([S(0, 0.31, 0.24), S(0.24, 0.27, 0.2), S(0.5, 0.25, 0.18), S(0.68, 0.33, 0.18, 0, 2.5), S(0.77, 0.27, 0.15, 0, 2.3), S(0.81, 0.09, 0.09)]).mesh(18, 7, hide, { bump: fold(11, 0.016) }), head(0.87, 0.092, 0.95), move(lathe([[0.4, 0], [0.36, 0.06], [0.22, 0.16], [0.13, 0.17]], 18, plateM), { at: [0, 0.64, 0], scale: [0.98, 0.9, 0.56] }), ...[0, 1, 2, 3, 4].map(i => { const a = (i - 2) * 0.42; return tube([[sin(a) * 0.075, 0.93, 0], [sin(a) * 0.11, 1.0, 0], [sin(a) * 0.15, 1.05 + 0.05 * cos(a * 2), 0]], u => 0.022 * (1 - u) + 0.002, 7, horn); }), ...spikes([[0.33, 0.7, 0.25]], 0.13, 0.05), ...arms([0.31, 0.68], [0.36, 0.34], 0.06)) },
      { at: 0.88, eye: 0.03, M: join(loft([S(0, 0.2, 0.17), S(0.25, 0.13, 0.11), S(0.5, 0.11, 0.09), S(0.68, 0.19, 0.11, 0, 2.2), S(0.76, 0.13, 0.09), S(0.81, 0.045, 0.05)]).mesh(18, 7, hide, { bump: fold(6, 0.026) }), head(0.88, 0.075, 0.62), ...hornOf([[0.04, 0.94], [0.08, 1.04], [0.2, 1.14], [0.34, 1.17], [0.42, 1.3]], 0.028), ...sides.map(d => move(plate([[0, 0], [0.2, 0.2], [0.13, -0.06], [0.24, -0.02], [0.13, -0.2], [0.03, -0.26]].map(([x, y]) => [x * d, y]), 0.02, plateM, { fan: true }), { at: [d * 0.12, 0.66, 0.08] })), ...arms([0.17, 0.7], [0.26, 0.3], 0.03)) },
      { at: 0.8, eye: 0.03, M: join(loft([S(0, 0.29, 0.24), S(0.2, 0.25, 0.22), S(0.42, 0.25, 0.22, 0.02), S(0.6, 0.29, 0.22, 0.04, 2.2), S(0.72, 0.23, 0.18, 0.02), S(0.78, 0.09, 0.09, -0.05)]).mesh(18, 7, hide, { bump: (u, v) => fold(9, 0.02)(u, v) + (noise(floor(u * 18) * 3 + floor(v * 7)) - 0.5) * 0.02 }), move(head(0, 0.1, 1.05), { at: [0, 0.79, -0.08] }), ...hornOf([[0.07, 0.83, -0.08], [0.17, 0.86, -0.09], [0.24, 0.8, -0.15], [0.2, 0.72, -0.2]], 0.036), ...[0, 1, 2].map(i => tube([[(i - 1) * 0.1, 0.74, 0.14], [(i - 1) * 0.14, 0.84, 0.19], [(i - 1) * 0.16, 0.95 + (i === 1 ? 0.05 : 0), 0.2]], u => 0.034 * (1 - u) + 0.002, 7, plateM)), ...spikes([[0.27, 0.62, 0.7]], 0.14, 0.045), ...arms([0.27, 0.6], [0.34, 0.22], 0.055)) }
    ];
  });
  const familyLight = lazy(() => lamps({ sky: '#5a2a30', ground: '#ff5a24', amb: 0.5, rim: '#ff5030', sun: { dir: [0.05, -0.15, -1], col: '#ff5a2a', power: 0.32 } }));
  function familyDraw(c, P, a, sink, t) {
    if (a <= 0) return;
    family.forEach(([fx, hs], i) => {
      const H = 1200 * hs, at = [fx, -H * sink, 5600], base = P.proj(at), D = demonMeshes()[i];
      if (!base || abs(base[0]) > 2600) return;
      const kk = P.f / base[2] * H, sway = 0.05 * sin(t * 0.4 + i * 2);
      glow(c, base[0], base[1] - kk * 0.5, kk * 0.95, fire, 0.32 * a);
      draw(c, P, D.M, { at, turn: [0, P.yaw * 0.6 + sway + [0.25, 0, -0.15, -0.3][i], 0], scale: H }, familyLight(), { alpha: a });
      const e = P.proj([fx, H * (D.at - sink) , 5600]);
      if (e) eyes(c, e[0], e[1], kk * D.eye, a * (0.6 + 0.4 * sin(t * 1.3 + i)));
    });
  }

  // ---- Drawing the world. ----
  const moonPic = lazy(() => texture(160, 160, (c, w) => {
    const g = c.createRadialGradient(62, 58, 6, 80, 80, 80); [[0, '#ffffff'], [0.55, '#e3eaf6'], [0.86, '#a7b3cc'], [0.97, '#6f7b98'], [1, '#6f7b9800']].forEach(([k, v]) => g.addColorStop(k, v));
    c.fillStyle = g; c.beginPath(); c.arc(80, 80, 79, 0, tau); c.fill(); c.save(); c.beginPath(); c.arc(80, 80, 77, 0, tau); c.clip();
    for (let i = 0; i < 6; i++) { const x = 20 + 120 * noise(i + 3), y = 20 + 110 * noise(i + 13), r = 12 + 20 * noise(i + 23), q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(110,124,156,.4)'); q.addColorStop(1, 'rgba(110,124,156,0)'); c.fillStyle = q; c.fillRect(0, 0, w, w); }
    for (let i = 0; i < 26; i++) { const x = w * noise(i + 40), y = w * noise(i + 70), r = 2 + 7 * noise(i + 90) ** 2; disc(c, x, y, r, 'rgba(120,134,164,.35)'); c.beginPath(); c.arc(x + 0.6, y + 0.6, r, 0.2, 2.2); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1; c.stroke(); c.beginPath(); c.arc(x, y, r, 3.4, 5.4); c.strokeStyle = 'rgba(70,84,116,.5)'; c.stroke(); }
    c.restore();
  }));
  // A distant belt of port lights. It repeats around the horizon, so the same towers
  // reappear on the return flight. Keep the hot edge behind the smoke silhouettes.
  const port = mural(1536, 320, (c, w, h) => {
    for (let i = 0; i < 460; i++) {
      const x = w * noise(i), y = 206 - 115 * noise(i + 3) + 30 * sin(x / 145);
      const r = 7 + 94 * noise(i + 8), a = noise(i + 45);
      c.save(); c.translate(x, y); c.scale(1, 0.07 + a * 0.13);
      glow(c, 0, 0, r, i % 4 ? '#2a152c' : '#ffac71', 0.04 + a * 0.22);
      c.restore();
    }
    for (let j = 0; j < 2; j++) {
      const base = j ? 308 : 283;
      for (let i = 0; i < 120; i++) {
        const x = i * w / 120, id = j * 120 + i, high = 12 + 70 * noise(id + 52) ** 4;
        const y = base - high, col = j ? '#111128' : '#2d1e37', dx = 9 + 12 * noise(id);
        box(c, x, y, dx, h - y, col);
        box(c, x, y, 2.5, high, '#6d3b49');
        if (high > 58) {
          box(c, x + 4, y - 10, dx - 7, 11, col);
          box(c, x + 7, y - 32, 1.6, 24, col);
          disc(c, x + 8, y - 32, 1.7, '#ff603d'); glow(c, x + 8, y - 32, 8, siren, 0.7);
        }
        for (let k = 5; k < high; k += 6) {
          const a = noise(id * 21 + k);
          if (a > 0.45) box(c, x + 3, y + k, (dx - 4) * a, 1.8, a > 0.84 ? '#ffd392' : '#5184ae');
        }
      }
    }
    box(c, 0, 276, w, 44, fade(c, 0, 276, 0, 320, 'rgba(255,95,48,0)', 'rgba(255,95,48,.44)'));
  });
  function horizon(c, P, X, Y, w) {
    if (P.pitch < -1.05 || w.map === 1) return;
    const base = P.horizon + P.pos[1] * P.f / 12000;
    if (base < -Y - 340 || base > Y + 620) return;
    const storm = w.storm || 0, k = tau * P.f / 4;
    const left = -frac(P.yaw * 4 / tau) * k;
    c.save(); c.globalAlpha *= (1 - (w.map || 0)) * (0.34 + 0.2 * storm) * rise(P.pitch, -1.05, -0.72);
    for (let x = left - k; x < X + 360; x += k) {
      if (x + k < -X - 360) continue;
      c.drawImage(port(), x, base - 171, k + 0.8, 172);
    }
    c.restore();
  }

  // A brush of broken street light instead of a flat mirror. The brightest flecks
  // run below the lamp heads. Batch all the paint of one colour into one path.
  const asphalt = lazy(() => {
    const sets = Array.from({ length: 6 }, () => []);
    for (const [x, , z, side] of lamps1) {
      if (!side) continue;
      const warm = (z + 600) % 330 !== 0;
      const n = LITE ? 18 : 33;
      sets[0].push([x + side * 6, z, 6, 54], [x + side * 36, z, 2, 53]);
      for (let i = 0; i < n; i++) {
        const id = x + 4 * z + i * 7;
        const u = noise(id + 11), v = noise(id + 1);
        const end = z < 1500 ? 1499 : 4350, start = z < 1500 ? -600 : 1868;
        const long = i % 4 === 0, dz = long ? 8 + 28 * v : 0.14 + 0.56 * v;
        const zz = z + (u - 0.5) * 122;
        if (zz + dz > end || zz - dz < start) continue;
        const offset = 9 + noise(id + 5) ** 2 * 74;
        sets[long ? 1 : i % 3 ? (warm ? 2 : 3) : i % 2 ? 4 : 5].push([x + side * offset, zz, long ? 0.4 + 1.9 * u : 0.8 + 6 * u, dz]);
      }
    }
    return sets;
  });
  function wet(c, P, X, Y, lit) {
    if (lit <= 0 || P.pos[1] >= 450) return;
    c.save(); c.globalAlpha *= lit * (1 - rise(P.pos[1], 120, 450)); c.globalCompositeOperation = 'lighter';
    const inks = ['#132638', '#141628', '#7c3420', '#264f72', '#bd7951', '#5289bc'];
    asphalt().forEach((q, i) => flats(c, P, q, 1.14, rgba(inks[i], i < 2 ? 0.55 : 0.53), X, Y, 1300));
    c.restore();
  }

  // Light boxes under the awnings. Backlit shelves, panes, transoms and awning reflections.
  const shopGlass = ['#ffbc6b', '#76e2ff', '#ff7151'].map((col, j) => mural(384, 84, (c, w, h) => {
    box(c, 0, 0, w, h, '#132038');
    for (let i = 0; i < 3; i++) {
      const x = i * 128 + 6;
      box(c, x, 6, 116, 74, fade(c, 0, 6, 0, 80, '#17233c', col, '#2d2b42', '#110e20'));
      for (let q = 0; q < 2; q++) {
        for (let k = 0; k < 13; k++) {
          const y = 57 + q * 14, n = noise(k + q * 21 + i * 7 + j * 3);
          box(c, x + 2 + k * 8.5, y, 6, -n * 17, n > 0.66 ? '#372239' : col);
        }
        box(c, x, 57 + q * 14, 116, 3, '#131526');
      }
      box(c, x + 54, 6, 4, 76, '#15162a');
      box(c, x, 19, 116, 3, '#10172e');
      box(c, x + 8, 10, 96, 3, white);
      poly(c, [[x + 41, 4], [x + 77, 4], [x + 36, 77], [x + 5, 77]], rgba(white, 0.12));
    }
    box(c, 0, 1, w, 3, col);
  }));
  function storefront(c, P, s, d, lit) {
    if (d > 670 || s.xf || P.pos[1] > 320 || lit <= 0) return;
    const [x, , z] = P.pos, y = min(27, s.h * 0.3) * 0.72;
    const a = lit * (1 - rise(d, 400, 670)) * (1 - rise(P.pos[1], 175, 320));
    const front = (ax, az, bx, bz, col) => {
      const q = [[ax, 1.4, az], [bx, 1.4, bz], [bx, y, bz], [ax, y, az]];
      const p = q.map(P.proj);
      if (p.some(v => !v) || abs(p[1][0] - p[0][0]) < 24) return;
      c.save(); c.globalAlpha *= a;
      model.pin(c, P, q, shopGlass[col](), { nu: LITE ? 3 : 6, nv: 1 });
      c.restore();
    };
    const col = floor(noise(s.seed + 8) * 3);
    if (x < s.x0 || x > s.x1) {
      const sx = x < s.x0 ? s.x0 : s.x1;
      front(sx, s.z0 + 4, sx, s.z1 - 4, col);
    }
    if (z < s.z0 || z > s.z1) {
      const sz = z < s.z0 ? s.z0 : s.z1;
      front(s.x0 + 4, sz, s.x1 - 4, sz, (col + 1) % 3);
    }
  }


  function sky(c, P, X, Y, t, w) {
    const hz = clamp(P.horizon, -Y - 300, Y + 300), storm = w.storm || 0, dawn = w.dawn || 0;
    box(c, -X - 300, -Y - 300, 2 * X + 600, 2 * Y + 600, fade(c, 0, -Y - 300, 0, hz,
      tint('#02040c', '#1d2a55', dawn), tint(tint('#0a1430', '#2a0c22', storm), '#c86a5a', dawn), tint(tint('#1c2650', '#7a2a1a', storm), '#ffc08a', dawn)));
    const dark = (1 - dawn) * (1 - storm * 0.6);
    const far = (az, el) => P.proj([P.pos[0] + 1e5 * sin(az) * cos(el), P.pos[1] + 1e5 * sin(el), P.pos[2] + 1e5 * cos(az) * cos(el)]);
    if (dark > 0) for (let i = 0; i < 190; i++) {
      const s = far(noise(i + 11) * tau, 0.05 + noise(i + 311) * 1.35);
      if (s && abs(s[0]) < X + 300 && abs(s[1]) < Y + 300) { const r = 0.6 + noise(i + 7) * 1.4; disc(c, s[0], s[1], r, rgba(['#dceaff', '#fff0d8', '#c4d4ff'][i % 3], dark * (0.36 + 0.22 * sin(t * 1.2 + i)))); if (i % 19 === 0) glow(c, s[0], s[1], 9, moon, 0.5 * dark); }
    }
    const m = far(0.45, 0.42);
    if (m && dark > 0) { glow(c, m[0], m[1], 230, moon, 0.34 * dark); glow(c, m[0], m[1], 90, moon, 0.4 * dark); c.drawImage(moonPic(), m[0] - 40, m[1] - 40, 80, 80); }
    box(c, -X - 300, hz - 260, 2 * X + 600, 320, fade(c, 0, hz - 260, 0, hz + 60, rgba(fire, 0), rgba(fire, 0.3 * storm + 0.06), rgba(fire, 0)));
    // banks of cloud: pale tops under the moon, lit from below once the city burns
    for (let j = 0; j < 10; j++) {
      const s = far(-1.35 + j * 0.36 + t * 0.004 + noise(j) * 0.2, 0.1 + noise(j + 3) * 0.13), r0 = 1.1 + noise(j + 8) * 0.9;
      if (!s || abs(s[0]) > X + 420 || abs(s[1]) > Y + 420) continue;
      for (let q = 0; q < 7; q++) {
        const u = (q - 3) / 3, r = (62 + 46 * noise(j * 7 + q)) * r0 * (1 - 0.45 * u * u), px = s[0] + u * 170 * r0, py = s[1] + (noise(j * 5 + q) - 0.5) * 34 * r0, an = noise(j + q * 3) * 0.7 - 0.35;
        c.save(); c.translate(px, py); c.scale(1.35, 0.62);
        if (storm < 1) billow(c, cloudNight()[(j + q) % 3], 0, 0, r, 0.62 * (1 - storm), an);
        if (storm > 0) billow(c, cloudStorm()[(j + q) % 3], 0, 0, r, 0.8 * storm, an);
        c.restore();
      }
    }
  }
  // Quads lying in the world, many to a fill: list holds [x, z, half width, half depth], y the height.
  function flats(c, P, list, y, style, X, Y, reach = 6500) {
    const o = P.view([0, y, 0]), ex = P.view([1, y, 0]).map((v, i) => v - o[i]), ez = P.view([0, y, 1]).map((v, i) => v - o[i]), k = P.f, bx = X + 60, by = Y + 60;
    c.beginPath();
    for (const q of list) {
      const x = o[0] + ex[0] * q[0] + ez[0] * q[1], yy = o[1] + ex[1] * q[0] + ez[1] * q[1], z = o[2] + ex[2] * q[0] + ez[2] * q[1], r = q[2] + q[3];
      if (z < -r || z > reach || abs(x) - r > max(z + r, 0) * bx / k || abs(yy) - r > max(z + r, 0) * by / k) continue;
      const ux = ex[0] * q[2], uy = ex[1] * q[2], uz = ex[2] * q[2], wx = ez[0] * q[3], wy = ez[1] * q[3], wz = ez[2] * q[3];
      if (z - abs(uz) - abs(wz) > P.near) { // all of it in front of the camera, as nearly always
        const a = k / (z - uz - wz), b = k / (z + uz - wz), d = k / (z + uz + wz), e = k / (z - uz + wz);
        c.moveTo((x - ux - wx) * a, (uy + wy - yy) * a); c.lineTo((x + ux - wx) * b, (wy - uy - yy) * b); c.lineTo((x + ux + wx) * d, (-uy - wy - yy) * d); c.lineTo((x - ux + wx) * e, (uy - wy - yy) * e); continue;
      }
      const vs = space.clipNear([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + ux * a + wx * b, yy + uy * a + wy * b, z + uz * a + wz * b]), P.near); if (vs.length < 3) continue;
      vs.forEach((v, i) => { const sx = k * v[0] / v[2], sy = -k * v[1] / v[2]; if (i) c.lineTo(sx, sy); else c.moveTo(sx, sy); });
    }
    c.fillStyle = style; c.fill();
  }
  const kerbs = city.map(b => [b.cx, b.cz, 62, 62]);
  const paintMarks = []; // zebra crossings, on both avenues
  for (const ax of [0, 1600]) for (let gz = -3; gz <= 27; gz += 3) { const z = gz * CELL + 80; if (z > 1440 && z < 1920) continue; for (let i = 0; i < 9; i++) paintMarks.push([ax - 76 + i * 19, z, 5, 15]); }
  const patches = Array.from({ length: 150 }, (_, i) => [(i % 2 ? 1600 : 0) + (noise(i + 40) - 0.5) * 170, -500 + 4700 * noise(i + 41), 6 + 22 * noise(i + 42), 4 + 26 * noise(i + 43)]).filter(q => q[1] < 1480 || q[1] > 1880);
  function ground(c, P, t, w, K) {
    const { X, Y } = w, [px, , pz] = P.pos, R = 12000, map = w.map || 0, storm = w.storm || 0, edge = P.proj([px + R * 0.97 * sin(P.yaw), 0, pz + R * 0.97 * cos(P.yaw)]), hz = clamp(edge ? edge[1] : P.horizon, -Y - 200, Y + 200), on = 1 - map;
    const near = tint('#0a0f1c', '#140f14', storm), hazeCol = tint(tint('#141c3c', '#6a2c20', storm), '#c88a78', w.dawn || 0);
    face(c, P, [[-6 * R, -R], [6 * R, -R], [6 * R, R], [-6 * R, R]].map(([u, v]) => [px + u * cos(P.yaw) + v * sin(P.yaw), 0, pz - u * sin(P.yaw) + v * cos(P.yaw)]), fade(c, 0, hz, 0, hz + max(260, Y * 1.1), hazeCol, tint(hazeCol, near, 0.62), near, near));
    if (on > 0 && P.pos[1] > 230) { // the low town beyond the blocks
      c.save(); c.globalAlpha *= on;
      const band = (a, b) => fade(c, 0, hz, 0, hz + Y, tint(hazeCol, a, 0.25), a, b), near2 = suburbs.filter(q => (q[0] - px) ** 2 + (q[1] - pz) ** 2 < 6200 * 6200);
      const o = P.view([0, 0, 0]), ex = P.view([1, 0, 0]).map((v, i) => v - o[i]), ey = P.view([0, 1, 0]).map((v, i) => v - o[i]), ez = P.view([0, 0, 1]).map((v, i) => v - o[i]), k = P.f, litWin = [];
      c.beginPath();
      for (const [x, z, hw, hd, h, n] of near2) {
        const vx = o[0] + ex[0] * x + ez[0] * z, vy = o[1] + ex[1] * x + ez[1] * z, vz = o[2] + ex[2] * x + ez[2] * z; if (vz < 120 || abs(vx) * k > (X + 120) * vz || abs(vy) * k > (Y + 120) * vz) continue;
        const sz = pz < z ? -hd : hd, sx = px < x ? -hw : hw;
        // the two walls that face the camera: from (x1, z1) to (x2, z2), up by h
        for (let i = 0; i < 2; i++) {
          const x1 = i ? sx : -hw, z1 = i ? -hd : sz, x2 = i ? sx : hw, z2 = i ? hd : sz, ax = vx + ex[0] * x1 + ez[0] * z1, ay = vy + ex[1] * x1 + ez[1] * z1, az = vz + ex[2] * x1 + ez[2] * z1, bx = vx + ex[0] * x2 + ez[0] * z2, by = vy + ex[1] * x2 + ez[1] * z2, bz = vz + ex[2] * x2 + ez[2] * z2, hx = ey[0] * h, hy = ey[1] * h, hz1 = ey[2] * h;
          c.moveTo(k * ax / az, -k * ay / az); c.lineTo(k * bx / bz, -k * by / bz); c.lineTo(k * (bx + hx) / (bz + hz1), -k * (by + hy) / (bz + hz1)); c.lineTo(k * (ax + hx) / (az + hz1), -k * (ay + hy) / (az + hz1));
        }
        if (n > 0.35 && w.lit) { const dx = (n - 0.6) * 90, y = h * 0.5, q2 = vz + ex[2] * dx + ey[2] * y + ez[2] * sz; litWin.push([k * (vx + ex[0] * dx + ey[0] * y + ez[0] * sz) / q2, -k * (vy + ex[1] * dx + ey[1] * y + ez[1] * sz) / q2, clamp(k / vz * 4, 0.5, 2.4)]); }
      }
      c.fillStyle = band(tint('#0f1730', '#2a1518', storm), tint('#0f1730', '#1c1118', storm)); c.fill();
      for (const h of [16, 26, 40]) flats(c, P, near2.filter(q => abs(q[4] - h) < (h === 40 ? 9 : 5.01)), h, band(tint('#25335c', '#4a2826', storm), tint('#2a3a66', '#3a2a36', storm)), X, Y);
      if (w.lit > 0) { c.beginPath(); for (const [x, y, r] of litWin) c.rect(x - r, y - r * 0.7, r * 2, r * 1.4); c.fillStyle = rgba(lamp, 0.62 * w.lit); c.fill(); }
      c.restore();
    }
    // Warm smog catches city lights below the port, behind the last row of towers.
    if (hz > -Y - 250 && hz < Y + 150 && on > 0) {
      const col = tint('#6587f1', '#ff7a44', storm);
      box(c, -X - 300, hz - 60, X * 2 + 600, 145, fade(c, 0, hz - 60, 0, hz + 85,
        rgba(col, 0), rgba(col, 0.26 * on), rgba(col, 0.09 * on), rgba(col, 0)));
    }
    // The last lights out to the horizon, in two batches.
    const lit = (w.lit || 0) * on;
    if (lit > 0) for (const [lo, hi, al] of [[0, 260, 0.4], [260, 420, 0.7]]) {
      c.beginPath();
      for (let i = lo; i < hi; i++) {
        const s = P.proj(farLights[i]);
        if (!s || abs(s[0]) > X + 50 || abs(s[1]) > Y + 50) continue;
        const rr = clamp(F / s[2] * 8, 0.5, 2.6);
        c.moveTo(s[0] + rr, s[1]); c.arc(s[0], s[1], rr, 0, tau);
      }
      c.fillStyle = rgba(lamp, al * lit); c.fill();
    }
    for (const [x0, x1, z0, z1] of ROADS) face(c, P, [[x0, 0.5, z0], [x1, 0.5, z0], [x1, 0.5, z1], [x0, 0.5, z1]], fade(c, 0, hz, 0, hz + max(240, Y * 0.9), tint(hazeCol, '#0d1424', 0.35), tint('#0f1628', '#1c1724', storm), tint('#0b111e', '#12131f', storm), tint('#0b111e', '#0f131f', storm)), map ? rgba(ice, 0.5 * map) : null, 1.2);
    if (on > 0) {
      c.save(); c.globalAlpha *= on;
      flats(c, P, kerbs, 1, fade(c, 0, hz, 0, hz + Y * 1.4, tint(hazeCol, '#2a3450', 0.3), tint('#222c46', '#2e2228', storm), tint('#263150', '#2c2630', storm)), X, Y, 5200);
      if (P.pos[1] < 700) {
        flats(c, P, patches, 1.1, 'rgba(0,0,0,.2)', X, Y, 1500);
        for (const ax of [0, 1600]) for (const d of sides) { seg(c, P, [ax + d * 97, 1.4, max(-600, pz - 200)], [ax + d * 97, 1.4, 1500], rgba('#c9d6ea', 0.0), 1); }
        wet(c, P, X, Y, w.lit);
        flats(c, P, paintMarks, 1.2, rgba('#c9d6ea', 0.3), X, Y, 2000);
        for (const ax of [0, 1600]) for (const d of sides) for (const [a, b] of [[-600, 1500], [1866, 4300]]) { const z0 = max(a, pz + 8); if (z0 < b) { const q = [[ax + d * 84, 1.2, z0], [ax + d * 87, 1.2, z0], [ax + d * 87, 1.2, b], [ax + d * 84, 1.2, b]]; face(c, P, q, rgba('#c9d6ea', 0.26)); } }
      }
      c.restore();
    }
    for (const ax of [0, 1600]) for (let j = 0; j < 34; j++) {
      const z = floor(pz / 80) * 80 + j * 80 - 480;
      if (z > 1500 && z < 1866) continue;
      const q = [[ax - 2, 1.3, z], [ax + 2, 1.3, z], [ax + 2, 1.3, z + 34], [ax - 2, 1.3, z + 34]], v = P.view(q[0]);
      if (v[2] > 4 && v[2] < 2600) face(c, P, q, rgba('#dbe5f4', 0.42 * on));
    }
    river(c, P, t, w, on);
    // light lying on the streets: fires, the crater, the pillars
    if (on > 0) {
      const bA = w.blazeA || [], pools = [];
      blazes.forEach((z, i) => { if (bA[i] > 0.02) { const s = P.view([z.p[0], 0, z.p[2]]); if (s[2] > -200 && s[2] < 4200) pools.push([s[2], [z.p[0] + z.out * 40, 1.5, z.p[2]], (z.site === undefined ? 120 + 40 * z.s : 190), '#ff6a1e', 0.24 * bA[i] * (0.92 + 0.08 * sin(t * 5 + z.seed))]); } });
      for (const pl of w.pillars || []) if (pl.fall >= 1 && pl.a > 0) pools.push([0, [pl.p[0], 1.6, pl.p[2]], 190, pl.state > 0.5 ? ice : '#ff3350', 0.42 * pl.a]);
      for (const q of w.lights || []) if (q.pool) pools.push([0, [q.at[0], 1.6, q.at[2]], q.pool, q.col, 0.5 * min(1, q.power)]);
      for (const [, at, r, col, a] of pools) spill(c, P, at, r, col, a * on);
      if (w.crater > 0) { spill(c, P, [crater[0], 1.5, crater[2]], 620, '#ff4a16', 0.42 * w.crater * on); }
    }
  }
  // Paint the jagged reflections of the two waterfronts in one strip per bank.
  // In the fork shot we look along the river, so the glints must run across it.
  const quay = mural(1024, 256, (c, w, h) => {
    for (let j = 0; j < 18; j++) {
      const x = 22 + j * 57, col = [lamp, fire, '#6abfff', '#7beeff', '#f86543'][j % 5];
      c.save(); c.translate(x, 237); c.scale(0.24, 1); glow(c, 0, 0, 233, col, 0.46); c.restore();
      for (let k = 0; k < 85; k++) {
        const u = k / 85, n = j * 97 + k;
        const y = h * (1 - u), r = 3 + noise(n + 5) * 20;
        const dx = x + (noise(n + 24) - 0.5) * (34 + u * 31);
        box(c, dx - r / 2, y, r, 0.85 + 2 * noise(n), rgba(k % 6 ? col : white, 0.86 * (1 - u)));
      }
    }
  });
  function waterLights(c, P, t, wy, alpha) {
    const [x, y, z] = P.pos;
    if (y > 520 || abs(z - 1680) > 1000 || !alpha) return;
    const a = alpha * (1 - rise(y, 230, 520)) * (1 - rise(abs(z - 1680), 420, 1000));
    c.save(); c.globalAlpha *= a; c.globalCompositeOperation = 'lighter';
    const x0 = floor(x / 720) * 720;
    for (let start = x0 - 1440; start <= x0 + 1440; start += 720) for (const d of sides) {
      const offset = sin(2.8 * t + d) * 1.7;
      if (start < -3200 || start + 720 > 5200) continue;
      // Keep both rows where the camera can cut through a strip. The long
      // view upriver needs fewer triangles on the light set.
      const far = LITE && P.view([start + 360, wy, 1680 + 74 * d])[2] > 415;
      sheet(c, P, (u, v) => [start + 720 * u + offset * (1 - v), wy + 1.1, 1680 + d * (12 + 124 * v)], quay(),
        { nu: far ? 4 : LITE ? 5 : 9, nv: far ? 1 : 2, alpha: true });
    }
    c.restore();
  }

  // A curling, much hotter layer among the large tongues of nearby fires.
  const cinders = mural(192, 256, (c, w, h) => {
    for (let i = 0; i < 110; i++) {
      const x = w * (0.13 + 0.74 * noise(i * 31)), y = h * (0.51 + 0.43 * noise(i * 13 + 2));
      const r = 9 + noise(i * 5 + 7) * 68;
      c.save(); c.translate(x, y); c.scale(0.57, 1);
      glow(c, 0, 0, r * 0.63, i % 3 ? '#ff8c29' : '#fff3a2', 0.56);
      c.restore();
      const dx = 29 * sin(i * 7), l = r * 1.7;
      c.beginPath(); c.moveTo(x, y);
      c.bezierCurveTo(x + dx, y - l * 0.53, x - dx * 0.65, y - l * 0.45, x + 3, y - l);
      c.quadraticCurveTo(x - dx * 0.21, y - l * 0.52, x - 9, y);
      c.fillStyle = fade(c, 0, y, 0, y - l, 'rgba(255,153,32,0)', 'rgba(255,232,98,.42)', 'rgba(255,96,12,0)');
      c.fill();
    }
    for (let i = 0; i < 120; i++) disc(c, noise(i * 3) * w, noise(i * 7) * h, 0.4 + noise(i) * 1.6, rgba('#fff997', 0.85));
  });


  // The river between its stone banks: dark water with the sky's colour, long glints and the lights standing in it.
  function river(c, P, t, w, on) {
    const { X, Y } = w, map = w.map || 0, storm = w.storm || 0, wy = -9 * on, far = P.pos[2] < 1540 ? 1820 : P.pos[2] > 1820 ? 1540 : null;
    face(c, P, [[-3200, wy + 1, 1540], [5200, wy + 1, 1540], [5200, wy + 1, 1820], [-3200, wy + 1, 1820]], q => vfade(c, q, tint('#081226', '#08122a', storm), tint('#10305a', '#123058', storm), tint('#0a1a3a', '#152448', storm)), map ? rgba(blue, 0.8 * map) : null, 2);
    if (on <= 0) return;
    for (const z of far === null ? [1540, 1820] : [far]) {
      face(c, P, [[-3200, wy, z], [5200, wy, z], [5200, 2, z], [-3200, 2, z]], q => vfade(c, q, '#0a0e1a', tint('#2c3752', '#4a3036', storm), tint('#46557a', '#7a4a42', storm)));
      seg(c, P, [-3200, 2, z], [5200, 2, z], rgba(tint('#8fa4cc', '#e09a78', storm), 0.5), 1.4);
    }
    waterLights(c, P, t, wy, (w.lit || 0) * on);
    // the street lamps on both banks, drawn out in the water
    c.save(); c.globalCompositeOperation = 'lighter'; c.beginPath();
    for (const L of lamps1) if (!L[3]) { const back = L[2] < 1600, a = P.proj([L[0], wy, back ? 1552 : 1808]), s = P.proj([L[0], wy, back ? 1640 : 1700]); if (!a || !s || a[2] > 3600 || abs(a[0]) > X + 80) continue; const q = P.f / a[2] * 3, sway = q * sin(t * 1.6 + L[0]); c.moveTo(a[0] - q, a[1]); c.quadraticCurveTo(a[0] + sway, (a[1] + s[1]) / 2, s[0] - q * 0.3, s[1]); c.lineTo(s[0] + q * 0.3, s[1]); c.quadraticCurveTo(a[0] + sway + q * 2, (a[1] + s[1]) / 2, a[0] + q, a[1]); }
    c.fillStyle = rgba('#c8904a', 0.4 * (w.lit || 0) * on); c.fill(); c.restore();
    // two layers of glints: the sky's and the fires'
    for (const [n0, col, al] of [[0, tint('#9fc4ff', '#ffa878', storm * 0.3), 0.3], [400, tint(ice, fire, 0.4 + 0.45 * storm), 0.5]]) {
      c.beginPath();
      for (let i = 0; i < 150; i++) {
        const k = i + n0, x = (P.pos[0] - 1500) + frac(noise(k) + (t * 0.012 * (0.5 + noise(k + 1)) * 3000 - P.pos[0] + 1500) / 3000) * 3000, z = 1550 + noise(k + 5) * 260, s = P.proj([x, wy + 2, z]);
        if (!s || s[2] > 3000 || abs(s[0]) > X + 60 || abs(s[1]) > Y + 60) continue;
        const q = P.f / s[2], l = q * (10 + 20 * noise(k + 7)) * (0.55 + 0.45 * sin(t * 1.8 + k)), h = max(0.5, q * 1.3);
        c.moveTo(s[0] - l, s[1]); c.quadraticCurveTo(s[0], s[1] - h, s[0] + l, s[1]); c.quadraticCurveTo(s[0], s[1] + h * 0.6, s[0] - l, s[1]);
      }
      c.fillStyle = rgba(col, al * on); c.fill();
    }
  }
  // A fire on a building's face or on the ground: it burns out of several openings, with a column of smoke lit from below.
  const LICKS = [[0, 0, 1], [27, -24, 0.7], [-25, 20, 0.78], [8, 52, 0.55], [-12, -40, 0.5]];
  function blaze(c, P, z, a, t) {
    const s = P.proj(z.p);
    if (!s || a <= 0) return;
    const k = F / s[2] * z.s, [x, y] = s;
    if (k < 0.015) return;
    const n = k > 0.3 ? 9 : k > 0.1 ? 6 : 4;
    for (let j = 0; j < n; j++) {
      const q = frac(t * 0.085 + j / n + z.seed * 0.13), p = P.proj([z.p[0] + z.out * 14 + sin(j * 3 + t * 0.3) * 58 * q, z.p[1] + 70 + q * 480 * z.s, z.p[2] + cos(j * 2) * 40 * q]);
      if (!p) continue;
      const r = min(900, F / p[2] * (30 + q * 104) * z.s), al = a * min(1, q * 7) * (1 - q) ** 0.7, an = j + q * 1.4 * (j % 2 ? 1 : -1);
      if (q > 0.16) billow(c, smokeDark()[j % 4], p[0], p[1], r, 0.85 * al, an);
      if (q < 0.75) billow(c, smokeLit()[(j + 1) % 4], p[0], p[1], r, 0.95 * al * (1 - q / 0.75), an);
    }
    glow(c, x, y - 26 * k, 175 * k, fire, 0.5 * a);
    if (z.out && k > 0.3) for (const [dz, dy, sc] of [...LICKS].sort((p, q) => (q[0] - p[0]) * cos(P.yaw))) { const p = P.proj([z.p[0] + z.out * 3, z.p[1] + dy * z.s * 0.8, z.p[2] + dz * z.s]); if (p) { const q = F / p[2] * z.s; flames(c, p[0], p[1], 44 * q * sc, 88 * q * sc * a, t, { seed: z.seed + dz, a: min(1, a * 1.1), lean: z.out * 9 * q * sc, glowing: 0.2 }); } }
    else { flames(c, x, y, 66 * k, 100 * k * a, t, { seed: z.seed, a: min(1, a * 1.1), glowing: 0.25 }); if (k > 0.45) flames(c, x + 26 * k, y + 5 * k, 40 * k, 62 * k * a, t + 3, { seed: z.seed + 5, a, glowing: 0 }); }
    if (k > 0.48 && k < 13 && a > 0.04 && abs(x) < 1100 + k * 60 && abs(y) < 1300 + k * 150) {
      const r = k * (81 + 10 * sin(t * 4 + z.seed)), h = k * a * (124 + 17 * sin(t * 5 + z.seed));
      c.save(); c.globalCompositeOperation = 'lighter';
      c.globalAlpha *= 0.65 * a * rise(k, 0.48, 0.89) * (1 - rise(k, 8, 13));
      c.drawImage(cinders(), x - 0.5 * r + k * 6 * sin(t * 2 + z.seed), y - h * 0.95, r, h);
      c.restore();
    }
  }
  // A disaster's pin landed as a pillar of light: red while the demons hold it, ice blue once the rescue is done.
  function pillar(c, P, pl, t) {
    const [x, , z] = pl.p, col = pl.state > 0.5 ? ice : eye;
    if (pl.fall < 1) {
      const hy = lerp(2800, 380, pl.fall * pl.fall), pts = [];
      for (let j = 0; j < 6; j++) { const s = P.proj([x, hy + 900 * (1 - j / 5), z]); if (s) pts.push([s[0], s[1]]); }
      const s = P.proj([x, hy, z]);
      if (pts.length > 1) ribbon(c, pts, s ? max(3, F / s[2] * 30) : 6, eye, 1);
      if (s) mapPin(c, P, [x, hy, z], max(80, 5 * s[2] / F), 0);
      return;
    }
    const base = P.proj([x, 0, z]), top = P.proj([x, pl.H, z]), head = P.proj([x, pl.H * 0.4, z]);
    if (!base) return;
    const w = clamp(F / base[2] * 14, 1.6, 16);
    c.save(); c.globalAlpha *= pl.a * rise(base[2], 250, 900); c.globalCompositeOperation = 'lighter';
    if (top) {
      const dx = top[0] - base[0], dy = top[1] - base[1], L = hypot(dx, dy) || 1, nx = -dy / L * w, ny = dx / L * w;
      for (const [q, al, cc] of [[2.6, 0.2, col], [1.5, 0.3, col], [0.8, 0.5, col], [0.34, 0.8, white]]) poly(c, [[base[0] - nx * q, base[1] - ny * q], [base[0] + nx * q, base[1] + ny * q], [top[0] + nx * 0.4 * q, top[1] + ny * 0.4 * q], [top[0] - nx * 0.4 * q, top[1] - ny * 0.4 * q]],
        fade(c, base[0], base[1], top[0], top[1], rgba(cc, al), rgba(cc, al * 0.6), rgba(cc, 0)));
      for (let i = 0; i < 9; i++) { const q = frac(noise(i + pl.p[0]) + t * 0.09), p = mix(base, top, q * 0.8), an = t * 0.8 + i * 2.1; disc(c, p[0] + w * 1.6 * cos(an), p[1], max(0.7, w * 0.14), rgba(white, 0.7 * (1 - q))); }
    }
    glow(c, base[0], base[1], w * 10, col, 0.6);
    const land = phase(pl.since, 0, 1.4);
    if (land < 1) ringOn(c, P, x, z, 30 + 340 * land, rgba(col, 1 - land), 5 * (1 - land) + 0.5);
    ringOn(c, P, x, z, 80 + 50 * frac(t * 0.7), rgba(col, 0.45 * (1 - frac(t * 0.7))), 2);
    c.restore();
    if (head) mapPin(c, P, [x, pl.H * 0.4, z], max(52, 3 * head[2] / F), pl.state);
  }
  // The meteor's crater: a rim of broken ground round a pit of magma, with a smoke column and the demons' faces forming in it.
  const craterMesh = lazy(() => {
    const rock = mat('#4a3a3a', { spec: 0.1, gloss: 8, rim: 0.1 }), n = 34, R = a => 1 + 0.09 * sin(a * 5) + 0.1 * (noise(floor(a * 5.4)) - 0.5);
    const rim = lathe([[196, 3], [207, 17], [220, 33], [232, 30], [248, 14], [272, 0]].reverse(), n, rock), out = [move(rim, {})];
    rim.V.forEach((v, i) => { const a = atan2(v[2], v[0]), k = R(a), up = v[1] * (0.6 + 0.9 * noise(floor((a + PI) * 7) + i % 6)); v[0] *= k; v[2] *= k; v[1] = up; });
    out[0] = rim;
    for (let i = 0; i < 17; i++) { const a = i * tau / 17 + noise(i) * 0.2, r = 214 + 26 * noise(i + 5), w = 34 + 34 * noise(i + 9); out.push(move(block(w, 7, 30 + 24 * noise(i + 3), mat(i % 3 ? '#4d4a55' : '#6a5a52', { spec: 0.1, gloss: 9 }), { bevel: 1.4 }), { at: [cos(a) * r, 14, sin(a) * r], turn: [0.5 + 0.5 * noise(i + 11), -a - PI / 2, 0.3 * (noise(i + 13) - 0.5)] })); }
    return join(...out);
  });
  const lavaPic = lazy(() => texture(384, 384, (c, w) => {
    const g = c.createRadialGradient(w / 2, w / 2, 8, w / 2, w / 2, w / 2); [[0, '#fff0b0'], [0.24, '#ffc040'], [0.55, '#ff5a16'], [0.9, '#b01c06'], [1, '#7a1004']].forEach(([k, v]) => g.addColorStop(k, v));
    c.beginPath(); c.arc(w / 2, w / 2, w / 2 - 1, 0, tau); c.clip(); c.fillStyle = g; c.fillRect(0, 0, w, w);
    for (let i = 0; i < 70; i++) { const a = noise(i + 5) * tau, d = sqrtN(noise(i + 6)) * w * 0.48, x = w / 2 + cos(a) * d, y = w / 2 + sin(a) * d, r = 9 + 24 * noise(i + 7), pts = []; for (let q = 0; q < 8; q++) pts.push([x + cos(q * tau / 8) * r * (0.6 + 0.6 * noise(i * 9 + q)), y + sin(q * tau / 8) * r * (0.5 + 0.5 * noise(i * 7 + q))]); poly(c, pts, rgba('#2a0806', 0.35 + 0.5 * d / w), 'rgba(255,190,80,.55)', 1.6); }
  }));
  const sqrtN = Math.sqrt;
  function craterDraw(c, P, w, t, K) {
    const m = w.crater || 0;
    if (m <= 0) return;
    const [cx, , cz] = crater, s = P.proj([cx, 20, cz]);
    c.save(); c.globalAlpha *= m;
    sheet(c, P, (u, v) => { const r = 210; return [cx + (u - 0.5) * 2 * r, 5 + 3 * sin(t * 1.3 + u * 9 + v * 6), cz - (v - 0.5) * 2 * r]; }, lavaPic(), { nu: 6, nv: 6, alpha: true });
    if (s) glow(c, s[0], s[1], F / s[2] * 420, magma, 0.75);
    draw(c, P, craterMesh(), { at: [cx, 0, cz] }, K.L, { beams: litBy(K, [cx, 60, cz], 5), alpha: m });
    if (s) glow(c, s[0], s[1], F / s[2] * 680, magma, 0.4);
    for (let j = 0; j < 26; j++) {
      const q = frac(j / 26 + t * 0.04), p = P.proj([cx + sin(j * 2.1 + t * 0.2) * (60 + q * 300), 90 + q * 1950, cz + cos(j * 1.3) * (60 + q * 220)]);
      if (!p) continue;
      const r = F / p[2] * (105 + q * 330), al = min(1, q * 8) * (1 - q) ** 0.8, an = j * 1.3 + q * (j % 2 ? 1 : -1);
      billow(c, smokeDark()[j % 4], p[0], p[1], r, 0.72 * al, an);
      if (q < 0.62) billow(c, smokeMagma()[(j + 2) % 4], p[0], p[1], r, 0.95 * al * (1 - q / 0.62), an);
    }
    for (let j = 0; j < 44; j++) {
      const q = frac(noise(j + 70) + t * 0.6), v = 200 + 300 * noise(j + 71), an = noise(j + 72) * tau, at = k => [cx + cos(an) * k * 160, v * k * 2 - 900 * k * k, cz + sin(an) * k * 160], p = P.proj(at(q)), p0 = P.proj(at(max(0, q - 0.05)));
      if (p && p0) line(c, [p0, p], rgba(q < 0.4 ? '#ffe08a' : ember, 1 - q), max(0.8, F / p[2] * 8 * (1 - q)));
    }
    c.restore();
    const open = w.faces || 0;
    if (open > 0) for (let f = 0; f < 4; f++) {
      const p = P.proj([cx + (f - 1.5) * 280 * (w.faceSize || 1), 760 + (f % 2) * 300 + 40 * sin(t * 0.6 + f), cz + 80]);
      if (!p) continue;
      const r = F / p[2] * 70 * (w.faceSize || 1), a = 0.7 * open;
      // smoke gathers into a skull: a brow, cheeks, a jaw and two curling horns
      for (const [dx, dy, q, i] of [[0, -0.5, 1.5, 0], [-0.75, 0.35, 0.85, 1], [0.75, 0.35, 0.85, 2], [0, 1.25, 0.8, 3]]) billow(c, smokeDark()[(i + f) % 4], p[0] + dx * r, p[1] + dy * r, r * q, a, f + 0.12 * sin(t * 0.8 + i));
      for (const d of sides) for (let i = 0; i < 6; i++) { const u = i / 5; billow(c, smokeDark()[(i + f) % 4], p[0] + d * r * (0.8 + 1.0 * sin(u * 2.2)), p[1] - r * (1.0 + 1.7 * u) + r * 0.1 * sin(t + i), r * 0.5 * (1.05 - u), a, i + f); }
      glow(c, p[0], p[1], r * 3, eye, 0.25 * open);
      eyes(c, p[0], p[1], r * 0.5, open * (0.62 + 0.38 * sin(t * 0.9 + f * 1.7)));
    }
  }
  // A beam of light from src to dst with a lit spot where it lands (the searchlights).
  function cone(c, P, src, dst, r, col, a) {
    if (a <= 0) return;
    const ax = [dst[0] - src[0], dst[1] - src[1], dst[2] - src[2]], L = hypot(...ax), n = ax.map(v => v / L);
    const up = abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    let u = [n[1] * up[2] - n[2] * up[1], n[2] * up[0] - n[0] * up[2], n[0] * up[1] - n[1] * up[0]];
    const ul = hypot(...u); u = u.map(v => v / ul);
    const v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
    const sp = P.proj(src), dp = P.proj(dst);
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const [q, al] of [[1, 0.075], [0.66, 0.06], [0.34, 0.06]]) {
      const fill = sp && dp ? fade(c, sp[0], sp[1], dp[0], dp[1], rgba(col, 2.1 * al * a), rgba(col, 0.42 * al * a)) : rgba(col, 0.7 * al * a);
      for (let j = 0; j < 10; j++) {
        const a0 = j / 10 * tau, a1 = (j + 1) / 10 * tau, rim = an => dst.map((d, i) => d + (u[i] * cos(an) + v[i] * sin(an)) * r * q);
        face(c, P, [src, rim(a0), rim(a1)], fill);
      }
    }
    if (sp) { glow(c, sp[0], sp[1], clamp(F / sp[2] * 60, 8, 30), col, 0.55 * a); disc(c, sp[0], sp[1], clamp(F / sp[2] * 7, 1, 5), rgba('#ffffff', min(1, a))); }
    c.restore();
    if (dst[1] < 5) { spill(c, P, [dst[0], 3, dst[2]], r * 1.5, col, 0.36 * a); spill(c, P, [dst[0], 3, dst[2]], r * 0.9, col, 0.3 * a); }
  }

  // ---- The five crews' vehicles, modelled: x right, z forward, y up from the road, about ten units to a metre. ----
  const wheels = (list, r = 7.4, w = 5) => {
    const one = d => join(move(lathe([[0, 0], [r * 0.5, 0], [r * 0.56, 0.9], [r * 0.86, 0.9], [r, 1.7], [r, w - 1], [r * 0.86, w], [0, w]], 14, i => i < 2 ? 'steel' : 'tyre', { hard: true }), { turn: [0, 0, d > 0 ? PI / 2 : -PI / 2], at: [d * w / 2, 0, 0] }));
    return list.flatMap(([x, z]) => sides.map(d => move(one(-d), { at: [d * x, r, z] })));
  };
  const pane = (w, h, at, turn1) => over(move(block(w, h, 0.8, 'glass', { bevel: 0.3 }), { at, turn: turn1 }), 1.5);
  const bar1 = (w, at) => join(move(block(w, 2, 6, 'dark', { bevel: 0.6 }), { at }), ...sides.map(d => move(block(w * 0.4, 4, 5, d < 0 ? 'bar1' : 'bar2', { bevel: 1.4 }), { at: [at[0] + d * w * 0.24, at[1] + 1.6, at[2]] })), move(block(w * 0.13, 3.4, 5, 'steel', { bevel: 0.6 }), { at: [at[0], at[1] + 1.6, at[2]] }));
  const nose = (w, y, z) => join(...sides.map(d => over(move(lathe([[0, 0.6], [1.9, 0.6], [2.3, 0], [2.3, -1.4]].reverse(), 10, 'lampw'), { at: [d * w, y, z], turn: [PI / 2, 0, 0] }), 2)));
  const tails = (w, y, z) => join(...sides.map(d => over(move(block(3, 3, 1, 'tail', { bevel: 0.4 }), { at: [d * w, y, z] }), 2)));
  const shutter = { m: 'body', d: details.all(details.panel({ inset: 0.05, u: [0.25, 0.5, 0.75], a: 0.5 }), details.vent(0.07, 0.2, 0.23, 0.84, 6), details.vent(0.28, 0.2, 0.48, 0.84, 6), details.vent(0.53, 0.2, 0.73, 0.84, 6)) };
  const RIGS = {
    truck: lazy(() => join(...wheels([[13, 35], [13, -26], [13, -38]]),
      move(block(27, 5, 100, 'dark', { bevel: 1 }), { at: [0, 5, -6] }), move(block(30, 17, 62, 'body', { bevel: 1.6, sides: { left: shutter, right: shutter, front: { m: 'body', d: details.all(details.panel({ inset: 0.08, u: [0.5] }), details.vent(0.14, 0.2, 0.46, 0.8, 7), details.vent(0.54, 0.2, 0.86, 0.8, 7)) } } }), { at: [0, 9, -17] }),
      over(move(block(30.8, 2.6, 62, 'white', { bevel: 0.4 }), { at: [0, 11.4, -17] }), 1), move(block(30, 24, 27, 'body', { bevel: 2.4 }), { at: [0, 8, 32] }), over(move(block(30.8, 2.6, 27.4, 'white', { bevel: 0.4 }), { at: [0, 11.4, 32] }), 1),
      pane(26, 10, [0, 19, 45.8], [-0.06, 0, 0]), ...sides.flatMap(d => [pane(9, 9, [d * 15.2, 19.5, 38], [0, PI / 2, 0]), pane(9, 9, [d * 15.2, 19.5, 26], [0, PI / 2, 0]), move(block(1.2, 6, 3, 'dark', { bevel: 0.4 }), { at: [d * 17.6, 20, 44] })]),
      move(block(31, 4, 3, 'steel', { bevel: 0.9 }), { at: [0, 5.4, 46] }), nose(11, 13, 46), tails(12, 11, -48.6), bar1(22, [0, 32, 36]),
      // the turntable and its ladder
      move(lathe([[0, 0], [9, 0], [9, 2.4], [7, 4], [0, 4]], 14, 'steel'), { at: [0, 26, -34] }), ...[0, 1].flatMap(k => sides.map(d => move(block(1.4 - k * 0.3, 3, 86 - k * 10, 'white', { bevel: 0.3 }), { at: [d * (5 - k * 1.4), 30 + k * 3.2, -12 + k * 4] }))),
      ...Array.from({ length: 13 }, (_, i) => move(block(9.4, 0.9, 1.2, 'steel', { bevel: 0 }), { at: [0, 31.4, -50 + i * 6.4] })), move(block(12, 6, 9, 'body', { bevel: 1 }), { at: [0, 29, 32] }))),
    foam: lazy(() => join(...wheels([[13, 33], [13, -24], [13, -36]]), move(block(27, 5, 90, 'dark', { bevel: 1 }), { at: [0, 5, -4] }), move(block(30, 9, 64, 'body', { bevel: 1.4, sides: { left: shutter, right: shutter } }), { at: [0, 9, -12] }),
      move(lathe([[0, -33], [9, -32], [12.6, -28], [12.8, 0], [12.6, 26], [9, 30], [0, 31]], 18, 'white'), { at: [0, 27, -13], turn: [PI / 2, 0, 0] }), ...[-34, -13, 8].map(z => over(move(lathe([[13.1, -1.4], [13.3, 0], [13.1, 1.4]], 18, 'steel'), { at: [0, 27, z], turn: [PI / 2, 0, 0] }), 1.5)),
      ...sides.map(d => move(block(1, 1, 56, 'steel', { bevel: 0.2 }), { at: [d * 6, 41, -13] })), move(block(30, 23, 24, 'body', { bevel: 2.4 }), { at: [0, 8, 32] }), over(move(block(30.8, 2.6, 24.4, 'white', { bevel: 0.4 }), { at: [0, 12, 32] }), 1), pane(26, 10, [0, 18, 44.3], [-0.06, 0, 0]),
      ...sides.map(d => pane(11, 9, [d * 15.2, 18.6, 34], [0, PI / 2, 0])), move(block(31, 4, 3, 'steel', { bevel: 0.9 }), { at: [0, 5.4, 44.5] }), nose(11, 12.6, 44.6), tails(12, 11, -45), bar1(20, [0, 31, 28]),
      move(lathe([[5, 0], [5, 4], [3, 6], [0, 6]], 12, 'steel'), { at: [0, 39, 14] }), move(tube([[0, 45, 14], [0, 48, 22], [0, 50, 34]], u => 2.6 - 0.8 * u, 9, 'body'), {}), move(lathe([[0, 0], [2.6, 0], [2.6, 3], [0, 3]], 10, 'steel'), { at: [0, 50, 34], turn: [PI / 2 - 0.2, 0, 0] }))),
    heli: lazy(() => {
      const S = (y, rx, rz, z = 0, e = 2.2) => ({ y, rx, rz, z, e }), hull = move(loft([S(-26, 3, 3.6, -3), S(-19, 7.4, 8.4, -1), S(-6, 11.2, 11.4), S(8, 11, 11.2), S(18, 8.4, 8.6, 1), S(25, 4, 4.6, 2.2), S(27, 0.6, 0.8, 2.6)]).mesh(18, 10, (u, v) => v > 0.66 && (u < 0.34 || u > 0.66) ? 'glass' : (abs(v - 0.42) < 0.09 ? 'white' : 'body')), { turn: [PI / 2, 0, 0] });
      return join(hull, move(tube([[0, 2, -22], [0, 4, -44], [0, 6, -68]], u => 4.4 - 2.8 * u, 10, 'body'), {}), move(plate([[-5, -4], [5, -4], [1, 18], [-6, 20]], 1.6, 'body', { bevel: 0.4 }), { at: [0.8, 6, -66], turn: [0, PI / 2, 0] }), move(block(18, 1.2, 6, 'white', { bevel: 0.4 }), { at: [0, 5, -58] }), move(block(9, 6, 20, 'white', { bevel: 1.8 }), { at: [0, 9, -4] }), move(lathe([[1.8, 0], [1.4, 5], [2.6, 5.6], [0, 7]], 10, 'steel'), { at: [0, 13, 0] }),
        ...sides.flatMap(d => [tube([[d * 9, -15, -20], [d * 9, -15.6, 14], [d * 9, -13, 21]], 0.8, 6, 'steel'), tube([[d * 6, -7, -9], [d * 9, -15, -11]], 0.7, 5, 'steel'), tube([[d * 6, -7, 8], [d * 9, -15, 9]], 0.7, 5, 'steel'), over(move(block(0.8, 11, 11, 'white', { bevel: 0.3 }), { at: [d * 11, -5, 0] }), 1)]), move(lathe([[0, 0], [3, 0.6], [3.2, 3], [0, 3.4]], 12, 'lampw'), { at: [0, -12.6, 13] }));
    }),
    patrol: lazy(() => join(...wheels([[10.4, 17], [10.4, -16]], 5.4, 4), move(block(24, 9, 54, 'white', { bevel: 2.6 }), { at: [0, 4.4, 0] }), over(move(block(24.6, 2.4, 54.2, 'body', { bevel: 0.6 }), { at: [0, 8, 0] }), 1.2), move(block(20, 9, 26, 'glass', { bevel: 3.4 }), { at: [0, 12.6, -2] }), move(block(17.6, 1.4, 18, 'white', { bevel: 0.6 }), { at: [0, 21, -2.4] }), ...sides.flatMap(d => [-14.4, -2, 10].map(z => over(move(block(0.8, 8, 1.6, 'white', { bevel: 0.2 }), { at: [d * 9.7, 13, z], turn: [0, 0, d * 0.1] }), 2))),
      move(block(22, 2.6, 2, 'dark', { bevel: 0.5 }), { at: [0, 4.6, 27] }), nose(8.6, 9.4, 27), tails(9, 9, -27.4), bar1(14, [0, 22, -2]))),
    ambulance: lazy(() => join(...wheels([[13, 24], [13, -22]], 6.6), move(block(28, 4, 66, 'dark', { bevel: 1 }), { at: [0, 4.4, -2] }), move(block(30, 29, 54, 'white', { bevel: 2.4, sides: { left: { m: 'white', d: details.panel({ inset: 0.05, u: [0.55], a: 0.35 }) }, right: { m: 'white', d: details.panel({ inset: 0.05, u: [0.45], a: 0.35 }) } } }), { at: [0, 7, -9] }), over(move(block(30.8, 5, 54, 'body', { bevel: 0.6 }), { at: [0, 13, -9] }), 1), over(move(block(30.6, 1.4, 54, 'body', { bevel: 0.3 }), { at: [0, 21, -9] }), 1),
      move(block(28, 18, 20, 'body', { bevel: 3 }), { at: [0, 7, 25] }), pane(24, 8.6, [0, 16.4, 34.6], [-0.3, 0, 0]), ...sides.flatMap(d => [pane(8, 7.6, [d * 14.2, 16.6, 26], [0, PI / 2, 0]), pane(10, 7, [d * 15.2, 26, -4], [0, PI / 2, 0])]), nose(10.6, 11.6, 35), tails(12, 12, -36.4), bar1(20, [0, 36, 10]), ...sides.map(d => over(move(plate([[-1.5, -5], [1.5, -5], [1.5, -1.5], [5, -1.5], [5, 1.5], [1.5, 1.5], [1.5, 5], [-1.5, 5], [-1.5, 1.5], [-5, 1.5], [-5, -1.5], [-1.5, -1.5]], 0.6, 'ice', { fan: true }), { at: [d * 15.5, 26.4, -22], turn: [0, d * -PI / 2, 0] }), 2)))),
  };
  const rigLook = new Map();
  function rigDraw(c, P, kind, pos, head, col, t, K) {
    const ch = cos(head), sh = sin(head), xf = p => [pos[0] + p[0] * ch + p[2] * sh, pos[1] + p[1], pos[2] - p[0] * sh + p[2] * ch], flying = kind === 'heli', beat = 0.5 + 0.5 * sin(t * 7);
    if (!rigLook.has(col)) rigLook.set(col, { body: mats.paint(col, { spec: 0.9, rim: 0.3 }), white: mats.paint('#eef2f8', { spec: 0.7 }), dark: mats.plastic('#1a1f2a'), glass: mats.glass('#16283c', { alpha: 1, metal: 0.5, rim: 0.9 }), steel: mats.metal('#aab3c0'), tyre: mats.matte('#15161a'), lampw: mats.glow('#fff2cc'), tail: mats.glow('#e02a20'), ice: mats.glow(ice) });
    const look = { ...rigLook.get(col), bar1: mat(siren, { emit: 0.35 + 0.75 * beat, spec: 0.6 }), bar2: mat(kind === 'heli' ? white : '#3c8dff', { emit: 0.35 + 0.75 * (1 - beat), spec: 0.6 }) };
    if (!flying) {
      for (const [q, a] of [[1.15, 0.2], [1, 0.25], [0.85, 0.3]]) { const sp = []; for (let j = 0; j < 14; j++) sp.push(xf([20 * q * cos(j / 14 * tau), 0.9, (kind === 'patrol' ? 0 : -3) + (kind === 'patrol' ? 32 : 56) * q * sin(j / 14 * tau)])); face(c, P, sp, rgba('#000000', a)); }
      c.save(); c.globalCompositeOperation = 'lighter';
      for (const d of sides) for (const [q, a] of [[1, 0.05], [0.6, 0.07]]) face(c, P, [xf([d * 9, 1, 44]), xf([d * 30 - 52 * q, 1, 250]), xf([d * 30, 1, 292]), xf([d * 30 + 52 * q, 1, 250])], rgba(lamp, a));
      c.restore();
      for (const [col2, d, a] of [[siren, -1, beat], [blue, 1, 1 - beat]]) spill(c, P, xf([d * 46, 1.4, 10]), 80, col2, 0.3 * a);
    } else { const g = P.proj([pos[0], 1, pos[2]]); if (g) spill(c, P, [pos[0] + 40 * sh, 2, pos[2] + 40 * ch], 60, '#e8f4ff', 0.25); }
    const B = litBy(K, [pos[0], pos[1] + 24, pos[2]], 6), L = K.L;
    draw(c, P, RIGS[kind](), { at: pos, turn: [0, head, 0] }, L, { look, beams: { ...B, amb: B.amb * (flying ? 2.3 : 1.25) } });
    const kk = q => F / q[2];
    if (!flying) {
      const s = P.proj(xf([0, { truck: 36, foam: 36, patrol: 26, ambulance: 40 }[kind], { truck: 36, foam: 28, patrol: -2, ambulance: 10 }[kind]]));
      if (s) { glow(c, s[0] - 7 * kk(s), s[1], 34 * kk(s), siren, 0.25 + 0.55 * beat); glow(c, s[0] + 7 * kk(s), s[1], 34 * kk(s), blue, 0.25 + 0.55 * (1 - beat)); }
      for (const d of sides) { const hl = P.proj(xf([d * 10, 12, kind === 'patrol' ? 28 : 47])); if (hl) glow(c, hl[0], hl[1], kk(hl) * 24, lamp, 0.75); }
    } else {
      const hs = P.proj(xf([0, 20, 0])), disk = r => { const pts = []; for (let j = 0; j < 24; j++) pts.push(xf([r * cos(j / 24 * tau), 20, r * sin(j / 24 * tau)])); return pts; };
      face(c, P, disk(56), rgba('#e8f0ff', 0.05)); face(c, P, disk(42), rgba('#e8f0ff', 0.05));
      for (let j = 0; j < 8; j++) { const a = t * 30 + (j % 4) * PI / 2 - (j > 3 ? 0.12 : 0), pt = (r, o) => xf([r * cos(a + o), 20, r * sin(a + o)]); face(c, P, [pt(4, 0.3), pt(56, 0.035), pt(56, -0.035), pt(4, -0.3)], rgba('#c8d2e0', j > 3 ? 0.16 : 0.42)); }
      const tr = P.proj(xf([3, 14, -66])); if (tr) { for (let j = 0; j < 4; j++) { const a = t * 37 + j * PI / 2, r1 = kk(tr) * 8; line(c, [tr, [tr[0] + cos(a) * r1 * 0.45, tr[1] + sin(a) * r1]], rgba('#c8d2e0', 0.4), max(0.7, kk(tr) * 1)); } }
      if (hs) { glow(c, hs[0], hs[1] + kk(hs) * 34, kk(hs) * 14, red, 0.3 + 0.6 * beat); if (tr) glow(c, tr[0], tr[1] - kk(tr) * 9, kk(tr) * 7, '#ffffff', 0.5 * (1 - beat)); }
    }
  }

  // ---- The buildings nobody can see. hideBlocks() marks (s.hid) each one that nearer buildings paint over completely, so
  // world() can leave it out: in the street shots that is most of the city. It looks only at what the canvas shows, cut into
  // small cells. Nearest first, a building is looked up in the cells, then fills those that lie wholly inside its own walls.
  // Every doubt counts as seen (a building's outline is taken with room for its signs, balconies, roof plant and fire
  // glow, and a cell on an edge stays open), so the picture is the same with or without it and nothing pops. ----
  const hideBlocks = (() => {
    const N = 200, WALL4 = [[0, 1, 5, 4], [3, 2, 6, 7], [2, 0, 4, 6], [1, 3, 7, 5]];
    let full = new Uint8Array(0), nx, ny, x0, y0, cell;
    const cut = (q, y) => { // where the level line y crosses an outline: [left, right], or null
      let l = Infinity, r = -Infinity;
      for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; if ((a[1] <= y) === (b[1] <= y)) continue; const x = a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); l = min(l, x); r = max(r, x); }
      return l <= r ? [l, r] : null;
    };
    const rows = q => { let t = Infinity, u = -Infinity; for (const p of q) { t = min(t, p[1]); u = max(u, p[1]); } return [max(0, floor((t - y0) / cell)), min(ny - 1, floor((u - y0) / cell))]; };
    const fill = q => { // the cells wholly inside, a pixel in from the edge
      const [j0, j1] = rows(q);
      for (let j = j0; j <= j1; j++) { const a = cut(q, y0 + j * cell - 1), b = cut(q, y0 + (j + 1) * cell + 1); if (a && b) { const l = max(0, Math.ceil((max(a[0], b[0]) + 1 - x0) / cell)), r = min(nx, floor((min(a[1], b[1]) - 1 - x0) / cell)); if (r > l) full.fill(1, j * nx + l, j * nx + r); } }
    };
    const covered = q => { // is every cell it touches full?
      const [j0, j1] = rows(q);
      for (let j = j0; j <= j1; j++) {
        const y = y0 + j * cell; let l = Infinity, r = -Infinity;
        for (const e of [cut(q, y), cut(q, y + cell)]) if (e) { l = min(l, e[0]); r = max(r, e[1]); }
        for (const p of q) if (p[1] >= y && p[1] <= y + cell) { l = min(l, p[0]); r = max(r, p[0]); }
        for (let i = max(0, floor((l - x0) / cell)), i1 = min(nx - 1, floor((r - x0) / cell)); i <= i1; i++) if (!full[j * nx + i]) return false;
      }
      return true;
    };
    const open = p => { const i = floor((p[0] - x0) / cell), j = floor((p[1] - y0) / cell); return i >= 0 && i < nx && j >= 0 && j < ny && !full[j * nx + i]; };
    return (b, P, list, bA) => { // list: { s, d, i } of every building in frame
      for (const { s } of list) s.hid = false;
      if (b.globalAlpha < 1) return;
      const v0 = shown(b), wd = v0.x1 - v0.x0, ht = v0.y1 - v0.y0; x0 = v0.x0; y0 = v0.y0;
      cell = max(wd, ht) / N; nx = Math.ceil(wd / cell); ny = Math.ceil(ht / cell);
      if (full.length < nx * ny) full = new Uint8Array(nx * ny); else full.fill(0);
      const near = P.near + 1.6;
      // The order world() paints in, from its end: what comes first here is painted last.
      for (const { s } of list.slice().sort((p, q) => p.d - q.d || q.i - p.i)) {
        const pad = s.near.some(i => bA[i] > 0) ? 32 : 17, o = [s.x0 - pad, s.x1 + pad, s.z0 - pad, s.z1 + pad], top = s.h + (P.pos[1] > s.h - 20 || s.xf ? 80 : pad), out = [];
        for (let i = 0; i < 8; i++) { const p = [o[i & 1], i & 4 ? top : 0, o[i & 2 ? 3 : 2]]; out.push(P.view(s.xf ? s.xf(p) : p)); }
        if (out.every(v => v[2] > near)) {
          const q = out.map(P.screen);
          if (!q.some(open) && covered(outline(q))) { s.hid = true; continue; } // most of what shows is told by one corner
          if (P.f * s.r < 2 * cell * out[0][2]) continue; // too small to hide anything
        }
        const V = space.corners(s), v = V.map(P.view);
        if (v.every(q => q[2] > near)) { fill(outline(v.map(P.screen))); continue; }
        for (const f of WALL4) { // beside the camera: wall by wall, cut upright where highrise() cuts them
          const q = f.map(i => v[i]), dz = q[1][2] - q[0][2]; let u0 = 0, u1 = 1;
          for (const z of [q[0][2], q[3][2]]) if (abs(dz) < 1e-6) { if (z <= near) u1 = -1; } else { const u = (near - z) / dz; if (dz > 0) u0 = max(u0, u); else u1 = min(u1, u); }
          if (u1 - u0 < 1e-3) continue;
          const e = [mix3(q[0], q[1], u0), mix3(q[0], q[1], u1), mix3(q[3], q[2], u1), mix3(q[3], q[2], u0)].map(P.screen);
          if (-space.area(e) > 3) fill(e);
        }
      }
    };
  })();

  // Everything in the city for one frame, back to front on the back plane; embers float on the front plane.
  // w: { t, X, Y, lit, map, storm, dawn, blazeA, crater, faces, faceSize, pillars, items, family, sink, tilt, embers, lights,
  // wash(x, y) }. items may be a function of the frame's light, for modelled things that need it.
  const lampHead = lazy(() => join(move(block(3, 1.6, 9, mats.plastic('#2c3342'), { bevel: 0.5 }), { at: [0, 0.4, 0] }), move(block(2.4, 0.8, 7.4, mats.glow('#ffe6b0'), { bevel: 0.2 }), { at: [0, -0.4, 0] })));
  function world(b, c, P, w) {
    const { t, X, Y } = w, K = cityLight(P, w), lit = (w.lit || 0) * (1 - (w.map || 0));
    sky(b, P, X, Y, t, w);
    horizon(b, P, X, Y, w);
    familyDraw(b, P, w.family || 0, w.sink || 0, t);
    ground(b, P, t, w, K);
    const items = (typeof w.items === 'function' ? w.items(K) : w.items || []).slice(), cull = max(X, Y) / F + 0.35, bA = w.blazeA || [], pts = K.B.pts;
    if (towerB) towerB.xf = w.tilt ? (th => p => { const dx = p[0] - towerB.x0; return [towerB.x0 + dx * cos(th) - p[1] * sin(th), dx * sin(th) + p[1] * cos(th), p[2]]; })(w.tilt) : null;
    const seen = [];
    for (const s of city) {
      const v = P.view([s.cx, s.h * 0.5, s.cz]), z0 = max(0, v[2]);
      if (v[2] < -s.r || v[2] > FAR || abs(v[0]) > z0 * (X / F + 0.02) + s.r * 1.2 || abs(v[1]) > z0 * (Y / F + 0.02) + s.r * 1.2 + (s.tower ? 400 : 0)) { if (abs(v[0]) > z0 * cull + s.r || abs(v[1]) > z0 * cull + s.r + (s.tower ? 400 : 0) || !w.roll) continue; }
      if (v[2] < -s.r || v[2] > FAR || (v[2] > 0 && s.r * F / v[2] < 1.2)) continue;
      s.hid = false; seen.push({ s, v, d: hypot(v[0], v[1], v[2]), i: seen.length });
    }
    highrise.bake(w.map > 0 ? -1 : w.far ?? lit, w.next);
    if (!(w.map > 0)) hideBlocks(b, P, seen, bA); // the map's blocks are see-through
    for (const { s, v, d } of seen) {
      if (s.hid) continue;
      const sel = [], fires = [];
      if (s.crater && K.ids.crater >= 0) sel.push(pts[K.ids.crater]);
      for (const i of s.near) if (K.ids.fire[i] >= 0) { const q = blazes[i].p, r = 62 * blazes[i].s; sel.push(pts[K.ids.fire[i]]); if (s.xf || hypot(max(s.x0 - q[0], 0, q[0] - s.x1), max(0, q[1] + 12 - s.h), max(s.z0 - q[2], 0, q[2] - s.z1)) < r * 0.86) fires.push([q, bA[i], r]); }
      for (const i of s.sites) if (K.ids.site[i] >= 0) sel.push(pts[K.ids.site[i]]);
      for (const i of K.ids.extra) if (i >= 0) { const q = pts[i]; if ((q.x - s.cx) ** 2 + (q.z - s.cz) ** 2 < 9 / q.reach) sel.push(q); }
      const burn = fires.length ? p => { let m = 0; for (const [q, a, r] of fires) m = max(m, a * (1.15 - hypot(p[0] - q[0], p[1] - q[1] - 12, p[2] - q[2]) / r)); return m; } : null;
      const wash = w.wash && v[2] > 20 ? w.wash(F * v[0] / v[2], -F * v[1] / v[2]) : null;
      items.push({ d, draw: () => {
        highrise(b, P, s, { B: { ...K.B, pts: sel }, col: s.col, style: s.style, lit: w.lit, map: w.map, t, burn, wash, lean: true }, v[2]);
        if (s.h > 215 && !s.xf && lit > 0 && d > 350 && d < 4100 && s.style !== 1) {
          const q = P.proj([s.x0, s.h + 6, s.z0]);
          if (q && abs(q[0]) < X + 60 && abs(q[1]) < Y + 60) {
            const r = clamp(4 * F / d, 1.4, 4.6), a = lit * (0.64 + 0.35 * sin(2 * t + s.seed));
            glow(b, q[0], q[1], 6 * r, siren, a);
            disc(b, q[0], q[1], r, rgba('#ffb493', a));
          }
        }
        if (d < 670) storefront(b, P, s, d, lit);
      } });
    }
    if (lit > 0) for (const L of lamps1) {
      const d = dist(P, L);
      if (d < 0 || d > 4600) continue;
      const s0 = P.proj(L); if (s0 && (abs(s0[0]) > X * 1.3 + 200 || abs(s0[1]) > Y * 1.5 + 400)) continue;
      items.push({ d, draw: () => {
        const s = P.proj(L); if (!s) return;
        const k = F / s[2];
        if (s[2] < 1500 && L[3]) { // a post with an arm over the kerb
          const x = L[0] - L[3] * 7, m = css([0.17, 0.2, 0.28].map((q, i) => q + 0.12 * [1, 0.45, 0.3][i] * (w.storm || 0)));
          seg(b, P, [x, 0, L[2]], [x, L[1] + 3, L[2]], m, max(0.8, k * 1.6)); seg(b, P, [x, L[1] + 3, L[2]], [L[0], L[1] + 2.4, L[2]], m, max(0.7, k * 1.1));
          if (s[2] < 760) { draw(b, P, lampHead(), { at: [L[0], L[1] + 1, L[2]], turn: [0, PI / 2, 0] }, K.L); spill(b, P, [L[0] + L[3] * 4, 1.6, L[2]], 40, '#ffc878', 0.36 * lit); }
        }
        if (s[2] < 1500) glow(b, s[0], s[1], k * 30, lamp, 0.5 * lit);
        if (s[2] > 620 || !L[3]) disc(b, s[0], s[1], max(0.7, k * 2.6), rgba('#ffe9bd', lit)); else glow(b, s[0], s[1], k * 8, '#fff2cf', 0.9 * lit);
      } });
    }
    blazes.forEach((z, i) => { if (bA[i] > 0) { const d = dist(P, z.p); if (d > 0) items.push({ d: d - 30, draw: () => blaze(b, P, z, bA[i], t) }); } });
    if (w.crater) items.push({ d: dd(P, crater), draw: () => craterDraw(b, P, w, t, K) });
    for (const pl of w.pillars || []) if (pl.a > 0) items.push({ d: dd(P, pl.p) - 60, draw: () => pillar(b, P, pl, t) });
    items.sort((p, q) => q.d - p.d);
    for (const it of items) it.draw();
    // Embers from every fire that is burning.
    const live = blazes.map((z, i) => i).filter(i => bA[i] > 0.2);
    if (live.length) {
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < (w.embers ?? 300); i++) {
        const e = live[i % live.length], z = blazes[e], q = frac(noise(i + 40) + t * (0.1 + 0.1 * noise(i + 41)));
        const at = q2 => P.proj([z.p[0] + sin(i * 2.3 + t * 0.7) * 70 * q2 + (noise(i + 42) - 0.5) * 70, z.p[1] + q2 * 560, z.p[2] + cos(i * 1.7 + t * 0.5) * 70 * q2 + (noise(i + 43) - 0.5) * 70]), p = at(q);
        if (!p || p[2] > 3200 || abs(p[0]) > X + 80 || abs(p[1]) > Y + 80) continue;
        const r = max(0.6, F / p[2] * (2.6 - 1.8 * q)), a = (1 - q) * bA[e], p0 = r > 1.4 ? at(max(0, q - 0.012)) : null;
        if (p0) { glow(c, p[0], p[1], r * 5, ember, 0.4 * a); const nx = -(p[1] - p0[1]), ny = p[0] - p0[0], nl = max(1, hypot(nx, ny)), hw = min(r, 3.6) * 0.62; poly(c, [p0, [p[0] + nx / nl * hw, p[1] + ny / nl * hw], [p[0] - ny / nl * hw * 0.8, p[1] + nx / nl * hw * 0.8], [p[0] - nx / nl * hw, p[1] - ny / nl * hw]], rgba(q < 0.5 ? '#ffd98a' : ember, a)); } else disc(c, p[0], p[1], r, rgba(q < 0.5 ? ember : fire, a));
      }
      c.restore();
    }
    return K;
  }
  const bank = (ctxs, roll) => { for (const x of ctxs) { x.save(); x.rotate(roll); } };
  const unbank = ctxs => { for (const x of ctxs) x.restore(); };

  // ---- Act 1: The Strike. The map tilts up into the city; a meteor lands; the demons' faces form in the smoke; the
  // dispatch radar drops the pins as pillars; five crews answer; the tube to Bay Area 55; the braces; the beacon. ----
  const G = [800, 0, 1950], SWEEP0 = -PI / 2, SWEEP = 6.5, RADAR = 16.6;
  const landAt = i => {
    const a = wrap(atan2(sites[i][2] - G[2], sites[i][0] - G[0]) - SWEEP0);
    return RADAR + (a < 0 ? a + tau : a) / tau * SWEEP;
  };
  const IMPACT = 11.4, M0 = [-2600, 3600, 5400];
  const meteor = u => mix3(M0, crater, pow(clamp(u, 0, 1), 1.5));
  const SHOTS = [
    [3.2, 9.4, [800, 1150, -650], [800, 260, 2050]],
    [12.4, 16.2, [640, 640, 760], [820, 640, 2700]],
    [16.2, 20.4, [2150, 1750, -350], [850, 0, 1950]],
    [20.4, 23.8, [2500, 1450, 750], [800, 0, 1950]],
    [42.2, 42.21, [-380, 1450, -700], [800, 180, 2000]],
    [42.21, 48.9, [-150, 1250, -330], [800, 180, 2000]],
  ];
  const JOBS = ['FIRE SQUAD', 'CHEMICAL CREW', 'AIR CORPS', 'POLICE', 'PARAMEDICS'];
  // The five crews, a short shot each: a vehicle on its way to its site and where the camera rides.
  function jobShot(j, u, t) {
    if (j === 0) {
      const v = [26, 0, lerp(250, 560, u)];
      return { kind: 'truck', v, head: 0, P: aim([-38, 92 + 2 * sin(t * 30), v[2] - 190], [30, 44, v[2] + 240]) };
    }
    if (j === 1) {
      const v = [1626, 0, lerp(1880, 2030, u)];
      return { kind: 'foam', v, head: 0, P: aim([1716, 120, v[2] - 210], [1600, 70, 2150]) };
    }
    if (j === 2) {
      const v = [lerp(1380, 1560, u), 380, lerp(2420, 2560, u)];
      return { kind: 'heli', v, head: 0.78, P: aim([v[0] - 120, 470, v[2] - 150], [1760, 430, 2720]) };
    }
    if (j === 3) {
      const v = [lerp(940, 1230, u), 0, 3280];
      return { kind: 'patrol', v, head: PI / 2, P: aim([v[0] - 380, 780, 3020], [v[0] + 200, 30, 3330]) };
    }
    const v = [lerp(380, 600, u), 0, 1516];
    return { kind: 'ambulance', v, head: PI / 2, P: aim([v[0] + 150, 170, 1720], [v[0] - 40, 30, 1516]) };
  }
  // The city in Act 1 at time t: pins fall as the radar passes them, fires catch after the impact.
  function act1State(t, X, Y) {
    const pillars = sites.map((p, i) => ({ p, state: 0, a: rise(t, landAt(i) - 1, landAt(i) - 0.9), fall: phase(t, landAt(i) - 0.9, landAt(i)), since: t - landAt(i), H: 1600 }));
    const blazeA = blazes.map(z => z.site !== undefined ? rise(t, landAt(z.site), landAt(z.site) + 1.2) : rise(t, IMPACT + 1 + noise(z.seed) * 6, IMPACT + 2.4 + noise(z.seed) * 6) * 0.85);
    // far: the lights the pictures of far walls are made for, one step at the impact; next: made ahead, a few in every frame
    return { t, X, Y, far: t < 7.5 || t > IMPACT + 1 ? undefined : t < IMPACT + 0.4 ? 1 : 0.7, next: t > 5 && t < 8 ? 1 : t > 9.6 && t < IMPACT + 0.4 ? 0.7 : undefined, lit: rise(t, 2.6, 7.5) * (1 - 0.3 * rise(t, IMPACT, IMPACT + 1)), map: 1 - rise(t, 3.2, 8), storm: rise(t, IMPACT, 16), blazeA, crater: rise(t, IMPACT, IMPACT + 0.4), pillars, lights: [] };
  }
  // The dispatch radar on the city: a wedge sweeping round the centre and rings on the ground.
  function radar(c, P, th, on, t) {
    if (on <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= on;
    for (let j = 0; j < 12; j++) {
      const a0 = th - (j + 1) * 0.05, a1 = th - j * 0.05, R = 2700;
      face(c, P, [[G[0], 3, G[2]], [G[0] + R * cos(a0), 3, G[2] + R * sin(a0)], [G[0] + R * cos(a1), 3, G[2] + R * sin(a1)]], rgba(ice, 0.12 * (1 - j / 12)));
    }
    seg(c, P, [G[0], 4, G[2]], [G[0] + 2700 * cos(th), 4, G[2] + 2700 * sin(th)], rgba(ice, 0.35), 7);
    seg(c, P, [G[0], 4, G[2]], [G[0] + 2700 * cos(th), 4, G[2] + 2700 * sin(th)], rgba(white, 0.8), 2.5);
    for (let r = 600; r <= 2400; r += 600) ringOn(c, P, G[0], G[2], r, rgba(ice, 0.3), 1.5, 3, 60);
    for (let j = 0; j < 72; j++) { const a = j * tau / 72, r0 = 2400, r1 = j % 6 ? 2440 : 2500; seg(c, P, [G[0] + r0 * cos(a), 3, G[2] + r0 * sin(a)], [G[0] + r1 * cos(a), 3, G[2] + r1 * sin(a)], rgba(ice, 0.35), 1.2); }
    const echo = frac(t * 0.5);
    ringOn(c, P, G[0], G[2], 2700 * echo, rgba(ice, 0.5 * (1 - echo)), 3, 3, 60);
    c.restore();
  }
  function radarRings(c, dome, t, on) {
    if (on <= 0) return;
    for (let j = 0; j < 3; j++) { const q = frac(t * 0.6 + j / 3); ring(c, ...dome, 30 + q * 260, rgba(ice, on * (1 - q)), 3); }
    glow(c, ...dome, 70, ice, on * (0.75 + 0.25 * sin(t * 4)));
  }
  // The beacon wakes: its red beam turns faster and faster and sweeps the smoke over the city.
  const beaconAt = t => ({ on: rise(t, 42.4, 43.2) * (1 - rise(t, 46.6, 47.6)), spin: 1.4 * ramp(t, 42.4, 45.4) + PI / 2 });
  const inBeam = (x, y, dome, spin, w) => { const a = atan2(y - dome[1], x - dome[0]); return max(0, 1 - min(abs(wrap(a - spin)), abs(wrap(a - spin - PI))) / w); };
  function beacon(c, dome, X, Y, t) {
    const { on, spin } = beaconAt(t);
    if (on <= 0) return;
    const L = 2.6 * max(X, Y);
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 90; i++) {
      const p = [(noise(i + 800) * 2 - 1) * X + 30 * sin(t * 0.3 + i), (noise(i + 801) * 1.6 - 0.6) * Y], hit = inBeam(p[0], p[1], dome, spin, 0.14);
      if (hit > 0) glow(c, p[0], p[1], 46 + 80 * noise(i + 802), siren, 0.4 * hit * on);
    }
    for (const d of [0, PI]) {
      const a = spin + d, tip = polar(...dome, a, L);
      for (const [w, al] of [[0.12, 0.24], [0.085, 0.36], [0.05, 0.36]]) poly(c, [dome, polar(...dome, a - w, L), polar(...dome, a + w, L)], fade(c, ...dome, ...tip, rgba(siren, al * on), rgba(siren, al * 0.4 * on), rgba(siren, 0)));
      poly(c, [dome, polar(...dome, a - 0.022, L), polar(...dome, a + 0.022, L)], fade(c, ...dome, ...tip, rgba(white, 0.65 * on), rgba(siren, 0)));
    }
    glow(c, ...dome, 130, siren, on * (0.85 + 0.15 * sin(t * 6)));
    c.restore();
  }
  function foamArc(c, P, from, to, t) {
    for (let i = 0; i < 80; i++) {
      const q = frac(noise(i + 900) + t * 1.4), p = mix3(from, [to[0], 10, to[2]], q);
      p[1] += 160 * sin(q * PI); p[0] += (noise(i + 901) - 0.5) * 34 * q; p[2] += (noise(i + 902) - 0.5) * 34 * q;
      const s = P.proj(p);
      if (s) billow(c, spray()[i % 2], s[0], s[1], clamp(F / s[2] * (5 + 16 * q), 1, 34), 0.8 * (1 - q * 0.5), i + q * 3);
    }
    for (let i = 0; i < 12; i++) { const a = i * 2.4, s = P.proj([to[0] + 34 * cos(a) * noise(i + 3), 8 + 8 * noise(i), to[2] - 16 + 26 * sin(a)]); if (s) billow(c, spray()[i % 2], s[0], s[1], F / s[2] * (17 + 9 * noise(i + 7)), 0.9, a + t * 0.2); }
  }
  // The whirlwind: debris spiralling up a funnel of dust over the plaza.
  const wreck = lazy(() => [block(1.5, 0.4, 1, mats.matte('#6a6478'), { bevel: 0.08 }), block(0.7, 0.9, 0.7, mats.matte('#7a6a5c'), { bevel: 0.1 }), plate([[-0.8, -0.5], [0.7, -0.6], [0.9, 0.4], [-0.5, 0.7]], 0.14, mats.metal('#8f97a8'), {})]);
  function whirl(c, P, at, t, a) {
    if (a <= 0) return;
    const base = P.proj(at); if (!base || base[2] > 4200) return;
    c.save(); c.globalAlpha *= a;
    const L = familyLight(), axis = y => [at[0] + sin(t + y / 115) * y / 15, at[2]];
    for (const back of [true, false]) {
      for (let j = 0; j < 15; j++) for (let q = 0; q < 4; q++) {
        const y = j * 44, r = 22 + j * 9, an = q * tau / 4 + t * (3.4 - j * 0.09) - j * 0.35, [ax, az] = axis(y), p = [ax + r * cos(an), y, az + r * sin(an)];
        if ((dist(P, p) > dist(P, [ax, y, az])) !== back) continue;
        const s = P.proj(p); if (s) billow(c, dustPics()[(j + q) % 3], s[0], s[1], F / s[2] * (17 + j * 3.4), 0.34 + (back ? 0.1 : 0), an);
      }
      for (let j = 0; j < 14; j++) {
        const y = j * 46, r = 24 + j * 9; let run = [];
        const flush = () => { if (run.length > 1) line(c, run, rgba(back ? '#8a7a9c' : '#e2d6ee', 0.16 + 0.02 * j), 1.6 + j * 0.3); run = []; };
        for (let q = 0; q <= 16; q++) { const an = q / 16 * tau + t * 4 - j * 0.3, [ax, az] = axis(y), p = [ax + r * cos(an), y, az + r * sin(an)], s = P.proj(p); if (s && (dist(P, p) > dist(P, [ax, y, az])) === back) run.push(s); else flush(); }
        flush();
      }
      for (let i = 0; i < 46; i++) {
        const q = frac(noise(i + 950) + t * 0.25), an = t * 4 + i * 2.4, r = 30 + q * 130, [ax, az] = axis(q * 640), p = [ax + r * cos(an), q * 640, az + r * sin(an)], s = P.proj(p);
        if (!s || (dist(P, p) > dist(P, [ax, p[1], az])) !== back) continue;
        if (F / s[2] > 0.3) draw(c, P, wreck()[i % 3], { at: p, turn: [an * 2, an + i, i], scale: 7 + 6 * noise(i) }, L); else box(c, s[0] - F / s[2] * 5, s[1] - F / s[2] * 3, max(1, F / s[2] * 10), max(1, F / s[2] * 6), '#5a5468');
      }
    }
    c.restore();
  }
  // The flood: the river heaves up over its banks, a lit swell ringed with foam.
  const waterM = mat('#1f62b8', { spec: 1.1, gloss: 26, rim: 0.6, emit: 0.16, two: true });
  function flood(c, P, at, t, a, K) {
    if (a <= 0) return;
    const R = an => (236 + 22 * sin(t * 1.6 + an * 5) + 12 * sin(an * 9 - t)) * (0.6 + 0.4 * a), y = (r, an) => 4 + 17 * (1 - r ** 4) * a + 3.4 * sin(t * 2 + an * 4 + r * 7) * r * (1.15 - r) * 2 + 2.6 * sin(t * 1.7 - an * 2 + r * 11) * (1 - r);
    const swell = surface((u, v) => { const an = u * tau, r = 1 - v; return [at[0] + R(an) * r * cos(an), y(r, an), at[2] + R(an) * 0.8 * r * sin(an)]; }, 56, 9, waterM, { seam: true });
    c.save(); c.globalAlpha *= min(1, a * 4);
    for (let j = 0; j < 40; j++) { const an = j * tau / 40, s = P.proj([at[0] + R(an) * 1.02 * cos(an), 3, at[2] + R(an) * 0.82 * sin(an)]); if (s && F / s[2] > 0.1) billow(c, spray()[j % 2], s[0], s[1], min(120, F / s[2] * (9 + 6 * noise(j) + 3 * sin(t * 2 + j))), 0.6, j); }
    draw(c, P, swell, {}, K.L, { beams: { ...litBy(K, [at[0], 40, at[2]], 6), amb: 1.5 } });
    for (const [r0, wd, al] of [[0.985, 3.4, 0.85], [0.86, 1.6, 0.45], [0.66, 1.1, 0.3]]) for (let j = 0; j < 72; j++) { const at2 = an => [at[0] + R(an) * (r0 + 0.02 * sin(an * 11 + t)) * cos(an), y(r0, an) + 1.4, at[2] + R(an) * 0.8 * (r0 + 0.02 * sin(an * 11 + t)) * sin(an)]; if (r0 < 0.9 && noise(j * 3 + r0 * 50) > 0.6) continue; seg(c, P, at2(j / 72 * tau), at2((j + 1.04) / 72 * tau), rgba('#eaf6ff', al * (0.55 + 0.45 * noise(j + 5))), wd * (0.6 + 0.8 * noise(j + 9))); }
    for (let j = 0; j < 46; j++) { const an = noise(j + 970) * tau, r = sqrtN(noise(j + 971)) * 0.92, p = [at[0] + R(an) * r * cos(an), y(r, an) + 2, at[2] + R(an) * 0.8 * r * sin(an)], s = P.proj(p); if (!s) continue; const l = F / s[2] * (12 + 18 * noise(j)), h = max(0.5, F / s[2] * 1.6), al = 0.25 + 0.4 * (0.5 + 0.5 * sin(t * 2.2 + j)); c.beginPath(); c.moveTo(s[0] - l, s[1]); c.quadraticCurveTo(s[0], s[1] - h * 1.4, s[0] + l, s[1]); c.quadraticCurveTo(s[0], s[1] + h * 0.4, s[0] - l, s[1]); c.fillStyle = rgba('#eaf6ff', al); c.fill(); }
    c.restore();
  }

  // The tube under the streets to Bay Area 55, seen in cutaway: the burning skyline, the earth, five capsules.
  const earthPic = lazy(() => texture(900, 700, (c, w, h) => {
    c.fillStyle = fade(c, 0, 0, 0, h, '#4a3230', '#33222a', '#1c1420', '#0e0b14'); c.fillRect(0, 0, w, h);
    for (let j = 0; j < 9; j++) { const y = 26 + j * 78, pts = [[0, h]]; for (let q = 0; q <= 40; q++) pts.push([q * w / 40, y + 14 * sin(q * 0.5 + j * 2) + 8 * noise(q + j * 50)]); pts.push([w, h]); poly(c, pts, rgba(['#5c4038', '#3c2a30', '#4e3a34', '#2c2028'][j % 4], 0.34)); line(c, pts.slice(1, -1), rgba('#c89a7a', 0.13), 1.4); line(c, pts.slice(1, -1).map(p => [p[0], p[1] + 3]), 'rgba(0,0,0,.3)', 3); }
    for (let i = 0; i < 210; i++) { const x = noise(i + 500) * w, y = 12 + noise(i + 501) * h, r = 3 + 15 * noise(i + 502) ** 2, pts = []; for (let q = 0; q < 9; q++) { const a = q * tau / 9; pts.push([x + cos(a) * r * (0.8 + 0.4 * noise(i * 9 + q)), y + sin(a) * r * 0.72 * (0.8 + 0.4 * noise(i * 7 + q))]); } const col = ['#6a5450', '#54464c', '#7a6458', '#463a44'][i % 4], dk = 1 - 0.6 * y / h; poly(c, pts.map(p => [p[0] + 1.5, p[1] + 2.5]), 'rgba(0,0,0,.4)'); poly(c, pts, fade(c, x, y - r, x, y + r, tint(col, '#ffffff', 0.22 * dk), tint('#140e16', col, dk), '#17101a')); }
    // Fractured shale, a warmer exposed seam, then the municipal pipes below the road.
    for (let j = 0; j < 13; j++) {
      const y = 18 + j * 46;
      for (let i = 0; i < 55; i++) {
        const seed = j * 119 + i * 43, x = i * 17, l = 8 + 48 * noise(seed);
        const ay = y + 13 * sin(i * 0.23 + j) + 12 * noise(seed + 11);
        const pts = [[x, ay], [x + l * 0.7, ay - 8], [x + l, ay - 7], [x + l * 0.7, ay - 3], [x + 4, ay + 6]];
        poly(c, pts, rgba('#0e091a', 0.12 + noise(seed + 4) * 0.28));
        line(c, pts.slice(0, 3), rgba('#ffaf72', 0.1 + noise(seed + 17) * 0.24), 0.8);
      }
    }
    pipe(c, [[0, 12], [w, 12]], 10, '#97492c');
    pipe(c, [[0, 26], [w, 26]], 7, '#537184');
    for (let i = 0; i < w; i += 41) {
      box(c, i, 4, 6, 29, '#221627'); box(c, i + 1, 5, 2, 26, '#93939b');
      if (i % 123 === 0) stripes(c, i + 6, 30, 46, 5);
    }
    grain.speckle(c, w, h, 5200, 3, ['#000000', '#c8a488'], 0.24, 2.4);
  }));
  const capsules = lazy(() => suits.map(col => {
    const S = (y, r, e = 2.4) => ({ y, rx: r, rz: r, e }), body = mats.paint(col, { spec: 1.1, rim: 0.4 }), trim = mats.metal('#dfe6ee'), dark = mats.plastic('#1b2130'), up = PI / 2;
    return join(move(loft([S(-46, 7), S(-43, 12.5), S(-34, 15.5), S(18, 15.5), S(32, 13.5), S(41, 8.6), S(45, 1)]).mesh(16, 9, body), { turn: [0, 0, -up] }), over(move(loft([S(13, 15.9), S(31, 14.1), S(39, 10)]).patch(-0.02 - up * 1.1, 0.02 + up * 1.1, 0.05, 0.95, mats.glass('#17324a', { alpha: 1, metal: 0.45, rim: 0.9 }), { nu: 8, nv: 3, lift: 0.5 }), { turn: [0, 0, -up] }), 2),
      ...[-30, -8].map(x => over(move(lathe([[15.8, -1.6], [16.5, -1], [16.5, 1], [15.8, 1.6]], 16, trim), { at: [x, 0, 0], turn: [0, 0, up] }), 1.5)), over(move(block(24, 5, 1.4, mats.glow('#d8f4ff'), { bevel: 0.5 }), { at: [-19, 1, -15.8] }), 2), move(plate([[0, 0], [20, 0], [4, 11], [-3, 11]], 2, body, { bevel: 0.6 }), { at: [-42, 13, -1] }), move(lathe([[9, 0], [10, 2], [7.6, 5], [0, 4]], 12, dark), { at: [-46, 0, 0], turn: [0, 0, up] }), over(move(ball(3, mats.glow('#fff2cc'), 8, 5), { at: [42.4, -2, 0] }), 2));
  }));
  const collar = lazy(() => lathe([[37, -4], [42, -3], [43, 0], [42, 3], [37, 4]], 20, mats.metal('#8fa0b8')));
  const archway = lazy(() => {
    const out = [], hull1 = mats.metal('#5a6a86', { metal: 0.45 }), edge = mats.paint('#2c3a54'), pts = [];
    for (let i = 0; i <= 5; i++) pts.push([-138, -120 + i * 32, 0]); for (let i = 1; i <= 11; i++) { const a = PI - i * PI / 12; pts.push([138 * cos(a), 40 + 78 * sin(a), 0]); } for (let i = 0; i <= 5; i++) pts.push([138, 40 - i * 32, 0]);
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], L = hypot(b[0] - a[0], b[1] - a[1]), an = atan2(b[1] - a[1], b[0] - a[0]); out.push(move(block(L * 1.06, 26, 62, i % 2 ? hull1 : edge, { bevel: 3, y: -13 }), { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -8], turn: [0, 0, an] })); if (i % 2) out.push(over(move(lathe([[0, 0], [3, 0], [2.6, 1.6], [0, 2]], 8, mats.metal('#c8d2e0')), { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -39.6], turn: [-PI / 2, 0, 0] }), 2)); }
    out.push(move(block(306, 10, 90, edge, { bevel: 2.4 }), { at: [0, -130, -14] }), move(block(230, 44, 10, mats.plastic('#121a2a'), { bevel: 3 }), { at: [0, -182, -44] }), ...sides.map(d => move(block(8, 20, 8, hull1, { bevel: 1 }), { at: [d * 90, -142, -40] })));
    return join(...out);
  });
  const lampDome = lazy(() => join(lathe([[9, 0], [9, 3], [7, 4], [0, 4]], 12, mats.metal('#aab6c8')), lathe([[6.6, 4], [6.6, 9], [4.4, 14], [0, 15.6]], 12, 'dome')));
  function tubeScene(b, c, X, Y, t) {
    const u = t - 33, sy = -Y * 0.42, A = [-X * 0.74, sy + 14], Kp = [-X * 0.58, Y * 0.8], B = [X * 0.5, Y * 0.28], P = stageCam();
    const zoom = lerp(1.15, 1, rise(t, 33, 34.2)), cam = mix([-X * 0.2, 0], [X * 0.15, Y * 0.1], rise(t, 33.6, 36.8));
    for (const x of [b, c]) { x.save(); x.scale(zoom, zoom); x.translate(-cam[0] * 0.4, -cam[1] * 0.4); }
    box(b, -X * 1.6, -Y * 1.6, 3.2 * X, sy + Y * 1.6, fade(b, 0, -Y, 0, sy, '#0c0818', '#2a1020', '#6a2018'));
    for (let i = 0; i < 9; i++) for (let q = 0; q < 3; q++) { b.save(); b.translate((i / 8 - 0.5) * 3 * X + q * 60, sy - 130 - 210 * noise(i + 3) + 26 * q); b.scale(1.5, 0.6); billow(b, cloudStorm()[(i + q) % 3], 0, 0, 130 + 60 * noise(i + q), 0.6, i); b.restore(); }
    // two rows of buildings standing on the cut street, burning here and there
    const row = [], points = [];
    for (let z = 330; z >= 60; z -= 270) for (let i = 0, x = -X * 1.6 - (z > 100 ? 30 : 0); x < X * 1.6; i++) {
      const k = i + (z > 100 ? 40 : 0), bw = 66 + noise(k + 400) * 90, h = (z > 100 ? 150 : 80) + noise(k + 401) * 250;
      row.push({ x0: x, x1: x + bw - 9, z0: z, z1: z + 150, y0: -sy, y1: -sy + h, seed: k * 31, col: WALLS[k % WALLS.length], style: k % 4, fireOn: noise(k + 402) > 0.62 });
      if (row[row.length - 1].fireOn && z < 100) points.push({ at: [x + bw / 2, -sy + h * 0.7, z - 50], col: '#ff7a2c', power: 1.3, reach: 110 });
      x += bw;
    }
    const L = lamps({ sky: '#6a4a68', ground: '#7a3424', amb: 0.8, rim: '#ff9a6a', sun: { dir: [0.3, 0.6, -0.7], col: '#c8b4e0', power: 0.22 }, points }), Bm = beams(L, P.pos);
    highrise.bake(-1);
    for (const s of row) {
      const pts = Bm.pts.filter(q => abs(q.x - (s.x0 + s.x1) / 2) < 330), hot = points.find(q => q.at[0] > s.x0 && q.at[0] < s.x1);
      highrise(b, P, s, { B: { ...Bm, pts }, col: s.col, style: s.style, lit: 0.85, t, burn: hot && s.z0 < 100 ? p => 1.1 - hypot(p[0] - hot.at[0], p[1] - hot.at[1]) / 60 : null, lean: true }, 1700);
      if (s.fireOn) { const m = [(s.x0 + s.x1) / 2, s.z0 < 100 ? s.y0 + (s.y1 - s.y0) * 0.66 : s.y1, s.z0 - 2], q = P.proj(m); for (let j = 0; j < 6; j++) { const v = frac(t * 0.1 + j / 6 + s.seed); billow(b, (v < 0.4 ? smokeLit() : smokeDark())[j % 4], q[0] + 20 * sin(j + t * 0.4) + 40 * v, q[1] - 50 - v * 220, 24 + 66 * v, 0.8 * (1 - v) * min(1, v * 6), j + v); } flames(b, q[0], q[1], 46, 78, t, { seed: s.seed }); }
    }
    // the street in section, then the earth under it
    const g0 = P.proj([0, -sy, 0])[1];
    slab(b, P, [[-X * 1.7, -sy, -26], [X * 1.7, -sy, -26], [X * 1.7, -sy, 60], [-X * 1.7, -sy, 60]], mat('#4a5468', { spec: 0.1 }), Bm, { nu: 8, nv: 1 });
    box(b, -X * 1.6, g0, 3.2 * X, 30, fade(b, 0, g0, 0, g0 + 30, '#69738a', '#2b3346', '#141926')); box(b, -X * 1.6, g0, 3.2 * X, 2.2, 'rgba(255,170,120,.5)');
    for (let i = 0; i < 26; i++) box(b, -X * 1.6 + i * X * 3.2 / 26, g0 + 3, 1.6, 26, 'rgba(0,0,0,.35)');
    b.drawImage(earthPic(), -X * 1.6, g0 + 30, 3.2 * X, Y * 2.2);
    const pts = [];
    for (let q = 0; q <= 48; q++) pts.push(curve(A, Kp, B, q / 48));
    // the bore, the tube's far wall and its rail, the capsules inside it, then its collars and the glass in front
    line(b, pts, 'rgba(0,0,0,.55)', 112); line(b, pts, '#0a0d16', 98); line(b, pts, '#16263a', 82); line(b, pts, '#24405a', 66); line(b, pts, '#1b3048', 46);
    const off = (d, w, col, cc = b) => line(cc, pts.map((p, q) => { const o = pts[min(q + 1, 48)], n = pts[max(q - 1, 0)], a = atan2(o[1] - n[1], o[0] - n[0]); return polar(p[0], p[1], a + PI / 2, d); }), col, w);
    off(-54, 7, '#441723'); off(-54, 3, '#e6663b'); off(53, 3, '#5389a9');
    off(24, 5, '#0a1018'); off(22, 2.4, '#8fb6d0'); off(-30, 3, rgba(ice, 0.35));
    const TL = lamps({ sky: '#9fd4e8', ground: '#22384e', amb: 0.7, rim: '#d8f6ff', sun: { dir: [-0.3, 0.8, -0.6], col: '#dff4ff', power: 0.75 } }), heads = [];
    for (let i = 0; i < 5; i++) {
      const q = rise(t, 33.3 + i * 0.24, 36.3 + i * 0.12), p = curve(A, Kp, B, q), p2 = curve(A, Kp, B, min(1, q + 0.01)), a = atan2(p2[1] - p[1], p2[0] - p[0]);
      if (q <= 0 || q >= 1) continue;
      const tail = [];
      for (let j = 0; j < 8; j++) tail.push(curve(A, Kp, B, max(0, q - 0.12 + j * 0.015)));
      ribbon(b, tail, 18, members[i], 1); glow(b, p[0], p[1], 110, members[i], 0.75); heads.push([p, a, i]);
      draw(b, P, capsules()[i], { at: [p[0], -p[1], 0], turn: [0.25, 0.1, -a], scale: 1.1 }, TL);
      const n = [p[0] + cos(a) * 50, p[1] + sin(a) * 50]; glow(c, n[0], n[1], 60, lamp, 0.7);
    }
    for (let q = 2; q < 47; q += 4) { const [x, y] = pts[q], a = atan2(pts[q + 1][1] - pts[q - 1][1], pts[q + 1][0] - pts[q - 1][0]); draw(b, P, collar(), { at: [x, -y, 0], R: vec.mul(turn(0, 0, -a), turn(0, 0, PI / 2)) }, TL); }
    off(-24, 7, rgba(white, 0.16), c); off(-27, 2.6, rgba(white, 0.55), c); off(16, 3, rgba(ice, 0.16), c);
    // Bay Area 55's mouth at the tube's end.
    const M = [B[0] + 70, B[1] + 10];
    pose(b, M[0], M[1], 1);
    path(b, 'M-128 124 V-40 Q-128 -108 0 -110 Q128 -108 128 -40 V124Z', fade(b, 0, -110, 0, 124, '#07101c', '#0f2236', '#1d4560'));
    for (let j = 0; j < 5; j++) { const k = 1 - j * 0.17; path(b, `M${-120 * k} 118 V${-30 * k} Q${-120 * k} ${-100 * k} 0 ${-100 * k} Q${120 * k} ${-100 * k} ${120 * k} ${-30 * k} V118`, null, rgba(ice, 0.16 + 0.1 * j), 5 - j * 0.7); }
    for (const d of sides) poly(b, [[d * 100, 122], [d * 84, 122], [d * 22, 40], [d * 26, 40]], rgba(ice, 0.35)); glow(b, 0, 36, 120, '#bfeeff', 0.8);
    b.restore();
    const ML = lamps({ sky: '#a8bce0', ground: '#33405c', amb: 0.62, rim: '#cfeaff', sun: { dir: [-0.5, 0.75, -0.6], power: 0.7 }, points: [{ at: [M[0], -M[1], -60], col: ice, power: 0.8, reach: 90 }] });
    draw(b, P, archway(), { at: [M[0], -M[1], 0] }, ML);
    for (let j = 0; j < 6; j++) { const d = j - 2.5, x = d * 40, y = 118 - d * d * 4.6, f = 0.5 + 0.5 * sin(t * 4 + j * 1.05), col = j % 2 ? siren : ice; draw(b, P, lampDome(), { at: [M[0] + x, -M[1] + y + 10, -14], turn: [0, 0, -d * 0.16], scale: 0.9 }, ML, { look: { dome: mat(col, { emit: 0.45 + 0.6 * f, spec: 0.8 }) } }); glow(b, M[0] + x, M[1] - y - 20, 24, col, 0.4 + 0.5 * f); }
    const sg = P.proj([M[0], -M[1] - 160, -50]); label(b, sg[0], sg[1] + 10, 'BAY AREA 55', 29, ice);
    for (let i = 0; i < 26; i++) {
      const q = frac(noise(i + 600) + u * 0.6), p = [A[0] + (noise(i + 601) - 0.5) * 110, A[1] + 6 + q * 120];
      billow(c, dustPics()[i % 3], p[0], p[1], 8 + 26 * q, 0.6 * (1 - q), i);
    }
    glow(b, -X * 0.2, Y * 1.1, Y, '#000000', 0.5);
    for (const x of [b, c]) x.restore();
    if (u < 0.5) box(c, -X, -Y, 2 * X, 2 * Y, rgba(night, 1 - rise(u, 0, 0.5)));
  }
  // The braces: a close look at the band, then the five in a row; a light passes and suits them; their lights go to
  // the five marks on the key.
  const down = { legL: [0, 0, 0.06], legR: [0, 0, -0.06], armR: [0.06, 0, -0.14], foreR: [0.16, 0, 0] };
  const raised = arm => ({ ...down, armL: [lerp(0.05, 0.12, arm), 0, lerp(0.14, 2.2, arm)], foreL: [lerp(0.15, 0.1, arm), 0, 0.05 * arm], head: [-0.06 * arm, -0.12 * arm, 0], chest: [-0.04 * arm, 0, 0.03 * arm] });
  function braceScene(b, c, X, Y, t, marks) {
    const u = t - 37, P = stageCam(), feet = Y * 0.86, s = min(2.4, Y * 1.1 / 200, X * 0.0045), sweep = lerp(-X - 160, X + 160, phase(t, 39.1, 40.4)), show = rise(t, 38.4, 39), gap = min(190, X * 0.38), inside = sweep > -X && sweep < X ? 1 : 0;
    const RL = lamps({ sky: '#7f9fdc', ground: '#26365c', amb: 0.55, rim: '#a8d8ff', sun: { dir: [-0.45, 0.7, -0.75], col: '#dfeaff', power: 0.55 }, points: [{ at: [sweep, -feet + 130 * s, -170], col: '#dff6ff', power: 1.9 * inside, reach: 130 }, { at: [0, 200, -500], col: '#8fc4ff', power: 0.5, reach: 700 }] });
    const Bm = beams(RL, P.pos), wallM = mat('#22345c', { spec: 0.2, gloss: 14 }), W = X * 1.7;
    box(b, -X, -Y, 2 * X, 2 * Y, fade(b, 0, -Y, 0, Y, '#050a18', '#0b1630', '#060a14'));
    slab(b, P, [[-W, -feet, 620], [W, -feet, 620], [W, Y * 1.6, 620], [-W, Y * 1.6, 620]], wallM, Bm, { nu: 8, nv: 5, dim: (x, y) => 0.75 - 0.5 * y });
    const panel = P.proj([X * 0.32, -feet, 620]), step = panel[0], height = min(2.25 * Y, step * 5);
    b.save(); b.globalAlpha *= 0.78;
    b.textAlign = 'center'; b.font = 'italic 900 ' + min(step * 0.3, height * 0.09) + 'px sans-serif';
    for (let i = -5; i < 5; i++) {
      const left = i * step, top = panel[1] - height;
      b.drawImage(locker(), left, top, step, height);
      b.fillStyle = '#ffeed4';
      b.fillText(String(i + 6).padStart(2, '0'), left + step * 0.48, top + height * 0.438);
      if (top > -Y) {
        box(b, left, top - 14, step, 13, '#141e2c');
        strip(b, left + 12, top - 27, step - 24, '#73c5ff');
      }
      box(b, left, top, step, height, fade(b, 0, top, 0, panel[1], '#070e20', 'rgba(7,14,32,.06)', 'rgba(7,14,32,.52)'));
    }
    b.restore();
    slab(b, P, [[-W, -feet, -420], [W, -feet, -420], [W, -feet, 620], [-W, -feet, 620]], mat('#1c2c4e', { spec: 0.7, gloss: 26, metal: 0.25 }), Bm, { nu: 9, nv: 7 });
    for (let j = -8; j <= 8; j++) seg(b, P, [j * 150, -feet + 0.6, -420], [j * 150, -feet + 0.6, 620], rgba(ice, 0.1), 1.2);
    for (let j = 0; j < 8; j++) seg(b, P, [-W, -feet + 0.6, -380 + j * 140], [W, -feet + 0.6, -380 + j * 140], rgba(ice, 0.1), 1.2);
    for (let j = 0; j < 9; j++) {
      const x = (j - 4) * X * 0.32, f = 0.13 + 0.05 * sin(t * 1.4 + j), q = [P.proj([x - 20, 0, 600]), P.proj([x + 20, 0, 600])];
      crate(b, P, { x0: x - 34, x1: x - 24, z0: 590, z1: 620, y0: -feet, y1: Y * 1.6 }, wallM, Bm); crate(b, P, { x0: x + 24, x1: x + 34, z0: 590, z1: 620, y0: -feet, y1: Y * 1.6 }, wallM, Bm);
      box(b, q[0][0], -Y, q[1][0] - q[0][0], Y + P.proj([x, -feet, 600])[1], fade(b, q[0][0], 0, q[1][0], 0, rgba(ice, f * 0.4), rgba(ice, f * 2.2), rgba(ice, f * 0.4)));
      const f0 = P.proj([x, -feet, 600]); b.save(); b.globalCompositeOperation = 'lighter'; poly(b, [[f0[0] - 16, f0[1]], [f0[0] + 16, f0[1]], [f0[0] * 1.12 + 30, f0[1] + 90], [f0[0] * 1.12 - 30, f0[1] + 90]], fade(b, 0, f0[1], 0, f0[1] + 90, rgba(ice, f), rgba(ice, 0))); b.restore();
    }
    glow(b, 0, -Y * 0.1, max(X, Y) * 0.9, '#1c3a6a', 0.5);
    const close = 1 - rise(t, 38.2, 39);
    if (close > 0) { if (close < 1) box(b, -X, -Y, 2 * X, 2 * Y, rgba('#070d1e', 0.55 * close)); else box(b, -X, -Y, 2 * X, 2 * Y, rgba('#070d1e', 0.55)); c.save(); c.globalAlpha *= close; brace(c, 0, -Y * 0.1 - 40 * (1 - close), lerp(110, 170, rise(t, 37, 38.2)) * (0.6 + 0.4 * close), 0, t, 1); c.restore(); }
    if (show > 0) for (let i = 0; i < 5; i++) {
      const x = (i - 2) * gap, arm = rise(t, 38.6 + i * 0.08, 39 + i * 0.08), F2 = crewFigures()[i], place = { x, y: -feet, z: 0, yaw: 0, scale: s * 1.08 }, pose1 = rig.idle(raised(arm), t, i, 1), suit = rise(sweep - x, -30, 70);
      glow(b, x, feet - 120 * s, 110 * s, members[i], 0.25 * suit * show);
      F2.suit.shadow(b, P, place, pose1, RL, { level: -feet, a: 0.5 * show, size: 0.12, hull: true });
      let J = null;
      for (const [who, x0, x1] of [[F2.suit, -X * 2, sweep], [F2.work, sweep, X * 2]]) {
        if (who === F2.suit ? sweep < x - 90 * s : sweep > x + 130 * s) continue;
        c.save(); c.beginPath(); c.rect(x0, -Y * 1.2, x1 - x0, Y * 2.4); c.clip();
        J = who.draw(c, P, place, pose1, t, { L: RL, alpha: show, lean: shown(c), fine: who === F2.suit ? FINE : 170 }) || J; c.restore();
      }
      const hand = J?.joints.handL || [x + 28 * s, feet - 160 * s - 40 * s * arm];
      if (arm > 0.5 && suit < 0.5) glow(c, hand[0] - 12 * s, hand[1] + 26 * s, 30 * s, ice, (arm - 0.5) * 2 * show);
      const go = phase(t, 40.5 + i * 0.12, 41.4 + i * 0.12), from = hand;
      if (go > 0 && go < 1) {
        const head = mix(from, marks[i], go * go), tail = [];
        for (let j = 0; j < 7; j++) tail.push(mix(from, marks[i], max(0, go * go - 0.25 + j * 0.04)));
        ribbon(c, tail, 16, members[i], 1); glow(c, ...head, 60, members[i], 1); glow(c, ...head, 22, white, 1);
      }
      if (go >= 1) glow(c, ...marks[i], 30, members[i], 0.9);
    }
    if (inside) {
      for (const [w, a] of [[90, 0.16], [44, 0.22], [12, 0.4]]) box(c, sweep - w, -Y, 2 * w, 2 * Y, fade(c, sweep - w, 0, sweep + w, 0, rgba(ice, 0), rgba(white, a), rgba(ice, 0)));
      glow(c, sweep, feet - 120 * s, 200, ice, 0.5);
      for (let i = 0; i < 22; i++) { const q = frac(noise(i + 30) + t * 0.8), y = lerp(feet, -Y * 0.5, noise(i + 31)); disc(c, sweep - q * 130, y - 30 * q, 1 + 2.4 * (1 - q), rgba(white, 0.8 * (1 - q))); }
    }
    if (u < 0.5) box(c, -X, -Y, 2 * X, 2 * Y, rgba(night, 1 - rise(u, 0, 0.5)));
  }
  // The meteor: a cracked, burning rock with its own fire on it.
  const rock = lazy(() => { const hot = mats.glow('#ff9a3a'), crust = mat('#5a3a34', { spec: 0.2, gloss: 10, rim: 1.2 }), M = surface((u, v) => { const a = -u * tau, b = (v - 0.5) * PI, q = floor(u * 11.999) * 7 + floor(v * 7.999) * 3, r = 1 + 0.34 * (noise(q) - 0.5) + 0.1 * sin(a * 3 + b * 4); return [cos(a) * cos(b) * r, sin(b) * r, sin(a) * cos(b) * r * 1.15]; }, 12, 8, (u, v) => noise(floor(u * 12) * 5 + floor(v * 8) * 11) > 0.74 ? hot : crust, { seam: true }); return M; });
  function meteorDraw(c, P, mu, t) {
    const at = meteor(mu), s = P.proj(at), tail = [];
    for (let j = 0; j < 9; j++) { const q = P.proj(meteor(max(0, mu - 0.16 + j * 0.02))); if (q) tail.push([q[0], q[1]]); }
    if (tail.length > 1) ribbon(c, tail, s ? max(8, F / s[2] * 90) : 20, fire, 1);
    for (let j = 22; j > 0; j--) { const back = j / 22 * 0.15 * (0.6 + 0.4 * mu), q = P.proj(meteor(max(0, mu - back))); if (!q) continue; const r = max(4, F / q[2] * (60 + 150 * j / 22)), a = (1 - j / 23) ** 0.8, w = (noise(j + floor(t * 8)) - 0.5) * r * 0.2; billow(c, (j > 13 ? smokeDark() : smokeLit())[j % 4], q[0] + w, q[1] - w, r, (j > 13 ? 0.45 : 0.6) * a, j + t); if (j < 12) glow(c, q[0], q[1], r * 1.3, fire, 0.4 * a); }
    if (!s) return;
    glow(c, s[0], s[1], max(40, F / s[2] * 400), ember, 1);
    const r = max(46, 5 * s[2] / F), cam = vec.norm(vec.sub(P.pos, at));
    draw(c, P, rock(), { at, turn: [t * 1.9, t * 1.2, 0.4], scale: r }, lamps({ sky: '#6a78b0', ground: '#ff7a2c', amb: 0.8, rim: '#ffb060', points: [{ at: [at[0] + cam[0] * r - r, at[1] - r * 2, at[2] + cam[2] * r * 1.5], col: '#ffc060', power: 2, reach: r * 2 }] }));
    const p0 = P.proj(meteor(min(1, mu + 0.004))), dir = p0 ? atan2(p0[1] - s[1], p0[0] - s[0]) : 0, k = F / s[2] * r;
    glow(c, s[0] + cos(dir) * k * 0.7, s[1] + sin(dir) * k * 0.7, k * 2.1, '#fff0b8', 0.95);
  }
  async function charge({ rotor }) {
    const sc = theatre(), { X, Y, k, place, vector } = sc, rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('gogofive', 'after'), -120, -106, 240, 545);
    const home = [0, -Y * 0.6], KZ = 0.46;
    await play(sc, 49000, (b, c, t) => {
      if (t > 46.6) warm(b, forStreets);
      else if (t > 30 && t < 33) warm(b, [earthPic, braceDial, locker]);
      const enter = rise(t, 0, 2.6), z = lerp(rect.width / 240 / k, KZ, enter);
      const [x, y] = mix(start, [home[0], home[1] + 8 * sin(t * 1.3)], enter);
      const dome = [x, y - 4 * z], marks = [0, 1, 2, 3, 4].map(i => [x + z * (i - 2) * 22, y + z * 74]);
      const job = t >= 24 && t < 33 ? min(4, floor((t - 24) / 1.8)) : -1;
      let keyA = 1 - rise(t, 23.4, 23.9) + rise(t, 40.2, 40.6) - rise(t, 46.6, 47.8);
      if (t >= 33 && t < 40.2) keyA = 0;
      place(key, x, y, z, 0, clamp(keyA, 0, 1));
      if (t >= 33 && t < 37) tubeScene(b, c, X, Y, t);
      else if (t >= 37 && t < 42.2) braceScene(b, c, X, Y, t, marks);
      else if (job >= 0) {
        const w = act1State(t, X, Y), u = (t - 24 - job * 1.8) / 1.8, sh = jobShot(job, u, t), site = sites[crew.indexOf(job)], P = sh.P;
        w.lit = 0.85; w.map = 0; w.storm = 1;
        if (job === 2) w.lights.push({ at: [1690, 330, 2640], col: '#e8f4ff', power: 1.1, reach: 80 });
        w.items = K => {
          const items = [{ d: dd(P, sh.v), draw: () => rigDraw(b, P, sh.kind, sh.v, sh.head, suits[job], t, K) }];
          if (job === 1) items.push({ d: dd(P, site) - 60, draw: () => foamArc(b, P, [sh.v[0], 50, sh.v[2] + 34], site, t) });
          if (job === 3) items.push({ d: dd(P, site), draw: () => whirl(b, P, site, t, 1) });
          if (job === 4) items.push({ d: dd(P, site) + 60, draw: () => flood(b, P, site, t, 1, K) });
          return items;
        };
        world(b, c, P, w);
        if (job === 2) cone(c, P, [sh.v[0] + 8, sh.v[1] - 12, sh.v[2] + 10], [1700, 300, 2700], 60, '#e8f4ff', 0.9);
        if (job === 0) cone(c, P, [sh.v[0] - 10, 34, sh.v[2] + 40], [-108, 120, 700], 40, ice, 0.4);
        // the crew's name plate slides in with each cut
        const lx = -X + 24 - 440 * (1 - rise(u, 0, 0.16)), ly = Y - 110;
        c.save(); c.translate(lx, ly);
        poly(c, [[0, 0], [368, 0], [393, 23], [393, 68], [0, 68]], fade(c, 0, 0, 0, 68, '#516276', '#0c1a2c', '#060d1d'), members[job], 2);
        box(c, 6, 6, 65, 56, members[job]);
        label(c, 39, 46, '0' + (job + 1), 34, ink);
        label(c, 228, 46, JOBS[job], 31, white);
        stripes(c, 80, 62, 296, 7, members[job]);
        c.restore();
        if (job === 0 && u < 0.2) box(c, -X, -Y, 2 * X, 2 * Y, rgba(night, 1 - rise(u, 0, 0.2)));
      } else {
        const w = act1State(t, X, Y);
        let pos = [800, 3700, 1750], look = [800, 0, 1750.5];
        for (const [a, bb, p, l] of SHOTS) { const q = rise(t, a, bb); pos = mix3(pos, p, q); look = mix3(look, l, q); }
        if (t < 33) pos = [pos[0] + 400 * sin(t * 0.07) * rise(t, 20, 23.8), pos[1], pos[2]];
        const mu = phase(t, 8.6, IMPACT), head = meteor(mu);
        look = mix3(look, head, 0.32 * gate(t, 8.2, 9.4, IMPACT, 12.4));
        const roll = -0.22 * gate(t, 8, 9.6, 11.6, 13.2);
        const quake = 16 * gate(t, IMPACT, IMPACT + 0.1, 12.6, 15.5) + 4 * gate(t, 17, 18, 22, 24);
        pos = [pos[0] + (noise(floor(t * 40)) - 0.5) * quake, pos[1] + (noise(floor(t * 40) + 9) - 0.5) * quake, pos[2]];
        const P = aim(pos, look, roll);
        w.roll = roll;
        bank([b, c], roll);
        w.family = rise(t, 13, 15.5); w.sink = rise(t, 44.6, 47.5);
        w.faces = rise(t, 13.6, 15.6) * (1 - rise(t, 44.6, 46.6)); w.faceSize = lerp(1, 0.4, rise(t, 44.6, 46.6));
        if (mu > 0 && mu < 1) w.lights.push({ at: head, col: '#ffa050', power: 2.2 * mu * mu, reach: 420, pool: 0 });
        const blast = gate(t, IMPACT, IMPACT + 0.12, IMPACT + 0.3, IMPACT + 2);
        if (blast) w.lights.push({ at: [crater[0], 420, crater[2]], col: '#ffd8a0', power: 5 * blast, reach: 700, pool: 1500 });
        if (t > 42.2) { const { on, spin } = beaconAt(t); if (on > 0) w.wash = (sx, sy) => { const h = inBeam(sx, sy, dome, spin, 0.16) * on; return h > 0 ? [0.62 * h, 0.07 * h, 0.05 * h] : null; }; }
        if (t > 16 && t < 24) {
          const th = SWEEP0 + (t - RADAR) / SWEEP * tau, on = rise(t, 16, 16.8) * (1 - rise(t, 23, 24));
          w.items = [{ d: 1e6, draw: () => radar(b, P, th, on, t) }];
        }
        world(b, c, P, w);
        if (w.map) chartGlass(b, X, Y, t, w.map);
        if (mu > 0 && mu < 1) meteorDraw(c, P, mu, t);
        const dust = phase(t, IMPACT + 0.05, 15.6);
        if (dust > 0 && dust < 1) for (let j = 0; j < 54; j++) {
          const a = j / 54 * tau + noise(j) * 0.3, r = 2500 * (1 - pow(1 - dust, 2.2)) * (0.85 + 0.2 * noise(j + 1)), at = [crater[0] + cos(a) * r, 200 + 90 * noise(j + 2) + 140 * dust, crater[2] + sin(a) * r];
          const p = P.proj(at);
          if (!p) continue;
          const rr = min(700, F / p[2] * (130 + 190 * dust)), al = (1 - dust) ** 0.8;
          billow(c, dustPics()[j % 3], p[0], p[1], rr, 0.85 * al, a + dust * 2); if (j % 2) billow(c, dustPics()[(j + 1) % 3], p[0], p[1] - rr * 0.6, rr * 0.7, 0.6 * al, a - dust * 2);
          if (dust < 0.35) glow(c, p[0], p[1], rr * 1.1, fire, 0.5 * (1 - dust / 0.35));
        }
        if (blast) { const p = P.proj([crater[0], 80, crater[2]]); if (p) { glow(c, p[0], p[1], F / p[2] * 2400, '#ffcf90', blast); glow(c, p[0], p[1], F / p[2] * 900, '#fff4dc', blast); } }
        unbank([b, c]);
        if (t > 42.2) beacon(c, dome, X, Y, t);
        if (t > 16 && t < 24) radarRings(c, dome, t, rise(t, 16, 16.8) * (1 - rise(t, 23, 24)));
        if (t > 42.2 && t < 42.7) box(c, -X, -Y, 2 * X, 2 * Y, rgba(night, 1 - rise(t, 42.2, 42.7)));
      }
      if (t > 46.6) box(c, -X, -Y, 2 * X, 2 * Y, rgba(night, rise(t, 46.6, 48.9)));
    }, undefined, Infinity, true).finished;
    if (rotor.isConnected && !reduced()) {
      const veil = pageLayer();
      svgEl('rect', { width: '100%', height: '100%', fill: night }, veil);
      setTimeout(() => veil.remove(), 1500); // the next act paints over it, dark from its first frame
    }
  }

  // ---- Act 2: The Run. The knee caps fly the burning streets, faster and faster: the avenue, the river, the magma
  // streets, under the leaning tower, and out on a cable. Every site they pass is rescued and turns ice blue. ----
  const ROUTE = (() => {
    let pts = [[0, -500], [0, 1560], [0, 1680], [120, 1680], [1480, 1680], [1600, 1680], [1600, 1800], [1600, 4200]];
    for (let it = 0; it < 4; it++) {
      const out = [pts[0]];
      for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; out.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]], [0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]); }
      out.push(pts[pts.length - 1]); pts = out;
    }
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { pts, len, total: len[len.length - 1] };
  })();
  function along(s) {
    const { pts, len, total } = ROUTE;
    s = clamp(s, 0, total - 1);
    let lo = 0, hi = len.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (len[m] <= s) lo = m; else hi = m; }
    const a = pts[lo], b = pts[hi], u = (s - len[lo]) / (len[hi] - len[lo] || 1), L = hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), (b[0] - a[0]) / L, (b[1] - a[1]) / L];
  }
  const nearestS = (x, z) => { let best = 0, d = 1e9; for (let s = 0; s < ROUTE.total; s += 20) { const p = along(s), e = hypot(p[0] - x, p[1] - z); if (e < d) { d = e; best = s; } } return best; };
  const siteS = sites.map(p => nearestS(p[0], p[2]));
  const travel = t => 100 * t + 85 * ramp(t, 3, 14) - 150 * ramp(t, 33, 37);
  const onAvenue = s => s < 1900 || s > 3900 ? 1 : 0;
  const weave = s => onAvenue(s) * 36 * sin(s / 230);
  const SCORE2 = 44;
  // People waiting at lit windows along the route; each is saved as the caps pass.
  const saves = [[-104, 150, 420], [104, 230, 980], [-104, 90, 1330], [1496, 160, 2380], [1704, 250, 3060], [1496, 120, 3500]].map((p, i) => ({ p, s: nearestS(p[0], p[2]), out: p[0] < 0 || (p[0] > 1000 && p[0] < 1600) ? 1 : -1, i }));
  const HITS = [2.5, 4.6, 6.6, 8.9, 11.2, 13.2, 15.5, 17.6, 19.8, 21.9, 24.2, 26.1, 28.1, 30.3, 32.2, 34.6];
  const CROSS = [2000, 2290, 2540];
  const ANCHORS = [[1512, 0, 2620], [1530, 0, 2700], [1512, 0, 2790], [1450, 230, 2560], [1450, 230, 2860]];
  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y } = sc;
    for (const p of pieces) p.style.visibility = 'hidden';
    const strikes = HITS.map((h, i) => {
      const [x, z, tx, tz] = along(travel(h) + 330 + 80 * noise(i + 10)), d = (noise(i + 11) > 0.5 ? 1 : -1) * (40 + 70 * noise(i + 12));
      return { h, p: [x - tz * d, 0, z + tx * d], seed: i * 31 };
    });
    const job = play(sc, duration, (b, c, ts) => {
      const t = ts * SCORE2 * 1000 / duration; if (t > 41.5) warm(b, forHangar);
      const s = travel(t), lift = rise(t, 33.2, 39.5);
      const [x, z, tx, tz] = along(s), wv = weave(s), river1 = gate(s, 2100, 2350, 3500, 3750);
      const alt = lerp(64, 130, river1) + 12 * sin(s * 0.005);
      const ahead = along(s + 320), wv2 = weave(s + 320);
      let pos = [x - tz * wv, alt, z + tx * wv], look = [ahead[0] - ahead[3] * wv2, alt - 20 + 60 * river1, ahead[1] + ahead[2] * wv2];
      let roll = clamp(-wrap(atan2(ahead[2], ahead[3]) - atan2(tx, tz)) * 1.5 - 0.09 * cos(s / 230) * onAvenue(s), -0.45, 0.45);
      // The caps, side by side ahead of the camera; they fork over the river and jump the cracks in the magma streets.
      const cs = s + 175, [cxw, czw, ctx, ctz] = along(cs), cw = weave(cs), fork = gate(cs, 2250, 2550, 3250, 3600);
      const capW = [0, 1].map(j => {
        const lat = (j ? -24 : 24) + cw + (j ? -8 : 230) * fork;
        let y = alt - 12 + 6 * sin(t * 3 + j * 2);
        y = j ? lerp(y, 14, fork) : y + 300 * fork;
        if (abs(cxw - 1600) < 120) for (const g of CROSS) y += 80 * sin(PI * clamp((czw - g + 70) / 140, 0, 1));
        return [cxw - ctz * lat, y, czw + ctx * lat];
      });
      // Lifted out: a helicopter's cable winches the caps up and the city falls away below.
      const heli = [cxw, alt + 520 + 30 * sin(t), czw + 60], hook = rise(t, 34, 35.2);
      if (lift > 0 || hook > 0) {
        const up = 900 * rise(t, 35.2, 41);
        capW.forEach((p, j) => { p[0] = lerp(p[0], heli[0] + (j ? -16 : 16), hook); p[2] = lerp(p[2], heli[2], hook); p[1] = lerp(p[1], heli[1] - 300, hook) + up * hook; });
        heli[1] += up;
        const mid = mix3(capW[0], capW[1], 0.5);
        pos = mix3(pos, [mid[0] - 900, 1400 + up * 0.5, mid[2] - 1500], lift);
        look = mix3(look, mix3(mid, [900, 0, 2300], rise(t, 37, 41.5)), lift);
        roll *= 1 - lift;
      }
      const P = aim(pos, look, roll);
      const siteState = sites.map((p, i) => rise(s, siteS[i] - 60, siteS[i] + 80));
      const blazeA = blazes.map(zb => (0.92 + 0.08 * sin(t * 7 + zb.seed)) * (zb.site !== undefined ? 1 - 0.75 * siteState[zb.site] : 1) * (1 - 0.5 * rise(t, 38, 43)));
      const w = { t, X, Y, roll, lit: 0.85, storm: 1, blazeA, crater: 1, faces: 0.5 * (1 - rise(t, 30, 36)), faceSize: 0.8, embers: 340,
        tilt: 0.46 * rise(t, 25.8, 27.2) * (1 - 0.1 * rise(t, 31, 34)),
        pillars: sites.map((p, i) => ({ p, state: siteState[i], a: 1, fall: 1, since: 9, H: 1600 })), lights: [] };
      // Searchlights cutting through the smoke, and what each strike and each jet of lava throws on the walls.
      const sl = gate(t, 5, 6.5, 33, 36), beams2 = [0, 1, 2].map(j => {
        const [hx, hz] = along(s + 700 + j * 260);
        return { src: [hx + 360 * cos(t * 0.4 + j * 2.1), 560 + 60 * j, hz + 300 * sin(t * 0.4 + j * 2.1)], dst: [hx + 240 * sin(t * 0.9 + j), 0, hz + 240 * cos(t * 0.7 + j * 1.3)] };
      });
      for (const q of beams2) w.lights.push({ at: [q.dst[0], 40, q.dst[2]], col: '#dcecff', power: 0.7 * sl, reach: 70 });
      for (const k of strikes) { const u = t - k.h; if (u >= 0 && u < 5) w.lights.push({ at: [k.p[0], 60, k.p[2]], col: '#9a6aff', power: 1.5 * exp(-u * 2.4) + 0.2 * (1 - rise(u, 3.5, 5)), reach: 100 }); }
      if (s > 3500 && s < 5200) for (const g of CROSS) w.lights.push({ at: [1600, 60, g], col: '#ff5a1e', power: 1.1 * rise(clamp(czw + 280, 1850, 2950), g, g + 120), reach: 130 });
      const hold = gate(t, 26.6, 27.2, 30.6, 32.2);
      if (hold > 0) ANCHORS.forEach((q, i) => w.lights.push({ at: [q[0] + 30, q[1] + 30, q[2]], col: members[i], power: 0.7 * hold, reach: 70 }));
      w.items = K => {
        const items = [];
        for (const k of strikes) { const u = t - k.h; if (u >= 0 && u <= 6) items.push({ d: dd(P, k.p) - 50, draw: () => scorch(b, P, k, u, t, K) }); }
        for (const sv of saves) { const d = dist(P, sv.p); if (d > 0 && d < 3000) items.push({ d: d - 60, draw: () => rescue(b, P, sv, s, t, K) }); }
        if (s > 3500 && s < 5200) items.push({ d: dd(P, [1600, 0, czw + 200]), draw: () => magmaStreets(b, P, czw, t, K) });
        items.push({ d: dd(P, sites[1]) + 120, draw: () => flood(b, P, sites[1], t, 1 - 0.7 * siteState[1], K) });
        items.push({ d: dd(P, sites[4]), draw: () => whirl(b, P, sites[4], t, 1 - siteState[4]) });
        if (lift > 0) items.push({ d: dd(P, heli), draw: () => rigDraw(b, P, 'heli', heli, 0.3, suits[2], t, K) });
        return items;
      };
      bank([b, c], roll);
      const K = world(b, c, P, w);
      for (const q of beams2) cone(c, P, q.src, q.dst, 70, '#e8f4ff', 0.75 * sl);
      // The five hold the leaning tower with their beams while the caps pass under.
      if (hold > 0 && towerB.xf) for (let i = 0; i < 5; i++) {
        const from = ANCHORS[i], to = towerB.xf([towerB.x0 + 4, 560 - i * 40, 2690 + (i - 2) * 18]);
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= hold;
        seg(c, P, from, to, rgba(members[i], 0.16), 34); seg(c, P, from, to, rgba(members[i], 0.35), 20); seg(c, P, from, to, rgba(members[i], 0.8), 7); seg(c, P, from, to, rgba(white, 0.9), 2);
        for (let q = 0; q < 7; q++) { const p = P.proj(mix3(from, to, frac(q / 7 + t * 0.55))); if (p) glow(c, p[0], p[1], clamp(F / p[2] * 14, 3, 26), members[i], 0.9); }
        for (const e of [from, to]) { const p = P.proj(e); if (p) { glow(c, p[0], p[1], F / p[2] * 70, members[i], 0.9); glow(c, p[0], p[1], F / p[2] * 22, white, 0.9); } }
        c.restore();
      }
      for (const k of strikes) {
        const u = t - k.h;
        if (u < 0 || u > 0.45) continue;
        const p = P.proj(k.p);
        if (p) { zap(c, p[0] + 260 * (noise(k.seed) - 0.5), -Y * 1.3, p[0], p[1], k.seed, 1 - u / 0.45, '#b98cff'); glow(c, p[0], p[1], 160, '#b98cff', 0.7 * (1 - u / 0.45)); }
      }
      if (hook > 0) {
        const hp = P.proj([heli[0], heli[1] - 12, heli[2]]);
        for (const cp of capW) { const q = P.proj([cp[0], cp[1] + 14, cp[2]]); if (hp && q) { line(c, [hp, q], rgba('#0b0f18', 0.6 * hook), 2.6); line(c, [hp, q], rgba('#dbe2ec', 0.85 * hook), 1.2); } }
      }
      // Speed lines from the vanishing point.
      const vp = P.proj(look), speed = 0.5 + 0.5 * rise(t, 3, 14);
      if (vp && lift < 1) for (let i = 0; i < 70; i++) {
        const a = noise(i + 1200) * tau, r0 = frac(noise(i + 1201) + t * speed * (0.6 + 0.6 * noise(i + 1202))) * max(X, Y) * 1.3;
        line(c, [polar(vp[0], vp[1], a, r0), polar(vp[0], vp[1], a, r0 * 1.18 + 20)], rgba(tint(ember, white, noise(i)), 0.3 * (r0 / max(X, Y)) * (1 - lift)), 1.5);
      }
      // The caps themselves, turned a little as they fly so the light runs over their facets.
      capW.forEach((cp, j) => {
        const q = P.proj(cp);
        if (!q) return;
        if (cp[1] < 220 && lift < 0.2) { const g = [cp[0], (abs(cp[2] - 1680) < 130 && cp[0] > 100 && cp[0] < 1500) ? -6 : 2, cp[2]]; spill(c, P, g, 26, '#000000', 0.5 * (1 - cp[1] / 260), 'source-over'); }
        const bankA = 0.08 * sin(t * 4 + j) - 0.25 * (j ? 1 : -1) * gate(cs, 2250, 2400, 3300, 3550), sway = 0.34 * sin(t * 1.3 + j * 1.9) + (j ? -0.12 : 0.12);
        glow(c, q[0], q[1], F / q[2] * 40, fire, 0.28);
        draw(c, P, capMesh()[j ? 0 : 1], { at: cp, turn: [0.16 * sin(t * 1.7 + j * 2.4) - 0.08, P.yaw + sway, -bankA], scale: min(0.75, 4 * q[2] / F) }, K.L, { beams: { ...litBy(K, cp, 6), amb: 0.72 } });
      });
      unbank([b, c]);
      // Ash falling across the frame.
      for (let i = 0; i < 140; i++) {
        const q = frac(noise(i + 1300) + t * (0.2 + 0.2 * noise(i + 1301))), px = (noise(i + 1302) * 2.4 - 1.2) * X - q * 200, py = -Y + q * 2 * Y, r = 0.8 + 1.9 * noise(i + 1303) ** 2, an = t * 2 + i;
        c.fillStyle = rgba(i % 4 ? '#c8b8b0' : '#ffb070', 0.34 * (1 - lift)); c.beginPath(); c.ellipse(px, py, r * 2.2, r * (0.4 + 0.6 * abs(sin(an))), 1.9 + 0.6 * sin(an), 0, tau); c.fill();
      }
      if (t < 1.3) box(c, -X, -Y, 2 * X, 2 * Y, rgba(night, 1 - rise(t, 0, 1.3)));
      if (t > 41.8) box(c, -X, -Y, 2 * X, 2 * Y, rgba('#08111f', rise(t, 41.8, 44)));
    }, () => { for (const p of pieces) p.style.visibility = ''; });
    return job.stop;
  }
  // Where a demon's bolt lands: the road burned open, its edge heaved up, violet light in the cracks and eyes in the dark.
  const shards = lazy(() => join(...Array.from({ length: 13 }, (_, i) => { const a = i * tau / 13 + noise(i + 2) * 0.3, r = 0.86 + 0.2 * noise(i + 4); return move(block(0.24 + 0.2 * noise(i + 6), 0.07, 0.2 + 0.16 * noise(i + 8), mat('#2a2d3a', { spec: 0.1, gloss: 8 }), { bevel: 0.015 }), { at: [cos(a) * r, 0.05, sin(a) * r], turn: [0.45 + 0.5 * noise(i + 10), -a - PI / 2, (noise(i + 12) - 0.5) * 0.5] }); })));
  function scorch(c, P, k, u, t, K) {
    const r = 70 * rise(u, 0, 0.3), a = 1 - rise(u, 4.5, 6);
    if (r <= 0) return;
    const hole = q => { const pts = []; for (let j = 0; j < 22; j++) { const rr = r * q * (0.78 + 0.34 * noise(floor(j) + k.seed)); pts.push([k.p[0] + rr * cos(j / 22 * tau), 2, k.p[2] + rr * sin(j / 22 * tau)]); } return pts; };
    c.save(); c.globalAlpha *= a;
    spill(c, P, [k.p[0], 1.8, k.p[2]], r * 1.7, '#000000', 0.6, 'source-over'); spill(c, P, [k.p[0], 1.9, k.p[2]], r * 2.5, hex, 0.34 * (1 - rise(u, 0.3, 3)) + 0.12);
    face(c, P, hole(1), '#1a0a24', rgba('#a06aff', 0.75), 2); face(c, P, hole(0.8), q => vfade(c, q, '#0a0410', '#1c0a34', '#0a0410')); face(c, P, hole(0.55), '#040207');
    for (let j = 0; j < 9; j++) { const an = j * tau / 9 + noise(j + k.seed) * 0.5, L = r * (1.05 + 0.5 * noise(j + k.seed + 5)); let p = [k.p[0] + cos(an) * r * 0.7, 2.2, k.p[2] + sin(an) * r * 0.7]; for (let q = 1; q <= 3; q++) { const a2 = an + (noise(j * 5 + q + k.seed) - 0.5) * 0.5, rr = lerp(r * 0.7, L, q / 3), n = [k.p[0] + cos(a2) * rr, 2.2, k.p[2] + sin(a2) * rr], s = P.view(n); if (s[2] > 12) { const ln = hypot(n[0] - p[0], n[2] - p[2]) || 1, sx = -(n[2] - p[2]) / ln, sz = (n[0] - p[0]) / ln, wq = clamp(s[2] / 220, 0.2, 1), wa = [0, 3.4, 2, 1][q] * wq, wb = [0, 2, 1, 0][q] * wq; for (const [g, col] of [[1.7, 'rgba(5,2,9,.85)'], [0.7, rgba('#9a5cff', 0.85 * (1 - 0.6 * rise(u, 1, 4)))]]) face(c, P, [[p[0] + sx * wa * g, 2.2, p[2] + sz * wa * g], [n[0] + sx * wb * g, 2.2, n[2] + sz * wb * g], [n[0] - sx * wb * g, 2.2, n[2] - sz * wb * g], [p[0] - sx * wa * g, 2.2, p[2] - sz * wa * g]], col); } p = n; } }
    const s = P.proj([k.p[0], 6, k.p[2]]);
    if (s && s[2] < 1300 && s[2] > 40) draw(c, P, shards(), { at: [k.p[0], 0, k.p[2]], turn: [0, k.seed, 0], scale: r * 0.92 }, K.L, { beams: litBy(K, [k.p[0], 20, k.p[2]], 5), alpha: a });
    if (s) {
      glow(c, s[0], s[1], F / s[2] * 220, hex, 0.55 * (1 - rise(u, 0.3, 2)) + 0.2);
      for (let j = 0; j < 4; j++) { const q = frac(t * 0.16 + j / 4 + k.seed), p = P.proj([k.p[0] + 24 * sin(j * 2 + t * 0.6), 8 + q * 120, k.p[2] + 14 * cos(j * 3)]); if (p) billow(c, smokeDark()[j], p[0], p[1], min(400, F / p[2] * (22 + 40 * q)), 0.55 * (1 - q) * min(1, q * 6), j + q); }
      eyes(c, s[0], s[1] - F / s[2] * 6, min(26, F / s[2] * 16), rise(u, 0.5, 1.2));
    }
    c.restore();
  }
  // Someone waiting on a burning building's balcony, waving; the fire's light on them turns to ice blue as they are saved.
  const folk = lazy(() => [['#c8b04a', '#3a4a6a', '#1c1614'], ['#4a7ab0', '#2a2c38', '#4a2c1c'], ['#d8d8dc', '#5a4a3a', '#141218'], ['#8a4a6a', '#2c3448', '#2a1a14'], ['#5a9a7a', '#33302c', '#7a7a80'], ['#d07a4a', '#2a3a52', '#1a1614']].map(([jacket, trousers, hair]) => figure('person', { look: { jacket, trousers, hair, shirt: '#e6e8ee', tie: '#e6e8ee' }, drop: ['cap', 'badge'] })));
  const balcony = lazy(() => { const con = mat('#7d8494', { spec: 0.1, gloss: 8 }), rail = mats.metal('#9aa4b4'); return join(move(block(32, 3, 34, con, { bevel: 0.6 }), { at: [0, -22, 0] }), move(block(32, 3, 34, con, { bevel: 0.6 }), { at: [0, 21, 0] }), move(block(32, 40, 2, 'room', { bevel: 0.2 }), { at: [0, -19, 15] }), move(block(2, 40, 30, con, { bevel: 0.3 }), { at: [-15, -19, 1] }), move(block(32, 1.6, 1.6, rail, { bevel: 0.4 }), { at: [0, -6, -16] }), move(block(1.6, 1.6, 32, rail, { bevel: 0.4 }), { at: [15.4, -6, 0] }), ...[-13, -8, -3, 2, 7, 12].map(x => move(block(0.9, 13, 0.9, rail, { bevel: 0 }), { at: [x, -19, -16] })), ...[-10, -4, 2, 8].map(z => move(block(0.9, 13, 0.9, rail, { bevel: 0 }), { at: [15.4, -19, z] }))); });
  const balconyM = lazy(() => mirror(balcony()));
  function rescue(c, P, sv, s, t, K) {
    const p = P.proj(sv.p);
    if (!p) return;
    const kk = F / p[2], saved = rise(s, sv.s - 40, sv.s + 20), u = phase(s, sv.s - 40, sv.s + 160), at = [sv.p[0] + sv.out * 15, sv.p[1], sv.p[2]];
    if (kk > 0.12) {
      const glowC = tint('#ff8a3c', '#a8ecf6', saved), L0 = litBy(K, at, 4), B = { ...L0, pts: [...L0.pts, beams(lamps({ points: [{ at: [at[0] + sv.out * 8, at[1] + 14, at[2] - 30], col: glowC, power: 1.3, reach: 26 }] }), P.pos).pts[0]] };
      draw(c, P, sv.out > 0 ? balcony() : balconyM(), { at, turn: [0, 0, 0] }, K.L, { beams: B, look: { room: mats.glow(glowC, { emit: 0.85 }) } });
      if (saved < 1 && kk > 0.35) folk()[sv.i].draw(c, P, { x: at[0] - sv.out * 1, y: at[1] - 19, z: at[2] - 3, yaw: sv.out * -0.15, scale: 0.198 }, { armL: [0.2, 0, 2.5 + 0.35 * sin(t * 6)], foreL: [0.3, 0, 0.35 * sin(t * 6 + 0.6)], armR: [0.7, 0, -0.3], foreR: [0.9, 0, 0], legL: [0, 0, 0.05], legR: [0, 0, -0.05], chest: [0, 0.06 * sin(t * 3), 0.05 * sin(t * 3)] }, t, { lean: shown(c), L: { ...K.L, points: [...K.L.points.filter(q => hypot(q.at[0] - at[0], q.at[2] - at[2]) < 260).slice(0, 3), { at: [at[0] + sv.out * 10, at[1] + 20, at[2] - 40], col: glowC, power: 1.6, reach: 34 }] }, alpha: 1 - saved });
      else if (saved < 1) { disc(c, p[0], p[1] - 10 * kk, 4.4 * kk, ink); box(c, p[0] - 5 * kk, p[1] - 6 * kk, 10 * kk, 24 * kk, ink); }
    } else box(c, p[0] - 16 * kk, p[1] - 22 * kk, 32 * kk, 40 * kk, rgba(tint(fire, ice, saved), 0.85));
    glow(c, p[0], p[1], kk * 46, saved > 0.5 ? ice : fire, 0.35);
    if (u > 0 && u < 1) { ring(c, p[0], p[1], kk * (20 + 120 * u), rgba(ice, 1 - u), 4 * kk * (1 - u) + 0.5); glow(c, p[0], p[1], kk * 140, ice, 1 - u); for (let i = 0; i < 14; i++) { const an = noise(i + sv.i * 20) * tau, d = kk * (20 + 100 * ease01(u) * (0.5 + noise(i + 7))); glow(c, p[0] + cos(an) * d, p[1] + sin(an) * d, kk * 9 * (1 - u), ice, 1 - u); } }
  }
  const ease01 = u => u * (2 - u);
  // The magma streets: a crack racing ahead along the avenue, cross cracks with lava geysers, and claws reaching out.
  const claw = lazy(() => { const hide = mat('#16080c', { spec: 0.3, gloss: 16, rim: 0.4 }), nail = mat('#0d070a', { spec: 1.2, gloss: 40, rim: 0.9 }); return join(...[-0.5, 0, 0.5].map((d, i) => join(tube([[d * 0.8, -0.3, 0.1], [d * 1.05, 0.12, 0.12], [d * 1.12, 0.42, 0.02], [d * 1.02, 0.62, -0.16]], u => 0.115 - 0.03 * u + 0.02 * sin(u * 9), 9, hide), move(ball(0.115, hide, 9, 6), { at: [d * 1.1, 0.4, 0.02] }), tube([[d * 1.02, 0.6, -0.14], [d * 0.96, 0.84, -0.24], [d * 0.9 + 0.12, 1.06, -0.46]], u => 0.09 * (1 - u) + 0.004, 8, nail))), move(ball(0.42, hide, 12, 7), { at: [0, -0.24, 0.12], scale: [1.5, 0.8, 0.8] })); });
  const heave = lazy(() => [0, 1, 2].map(i => block(30 + 14 * i, 5, 24 + 6 * i, mat('#262833', { spec: 0.12, gloss: 9 }), { bevel: 1 })));
  function magmaStreets(c, P, capZ, t, K) {
    const front = clamp(capZ + 280 + 60 * sin(t * 2), 1850, 2950), main = [];
    for (let z = 1850; z <= front; z += 28) main.push([1600 + 55 * sin(z * 0.018) + 22 * (noise(z) - 0.5), 2, z]);
    // Each crack in passes (heat on the road, torn edge, magma, hot core), as one tapering strip lying on the ground.
    const strip = (pts, w, col, y = 2) => { const l = [], r = []; pts.forEach((p, i) => { const a = pts[max(0, i - 1)], b = pts[min(pts.length - 1, i + 1)], L = hypot(b[0] - a[0], b[2] - a[2]) || 1, k = w * clamp(P.view(p)[2] / 230, 0.16, 1) * (1 + 0.28 * sin(i * 1.7 + p[0] * 0.03)) * min(1, (pts.length - i) / 3, (i + 1.5) / 2); l.push([p[0] - (b[2] - a[2]) / L * k, y, p[2] + (b[0] - a[0]) / L * k]); r.push([p[0] + (b[2] - a[2]) / L * k, y, p[2] - (b[0] - a[0]) / L * k]); }); for (let i = 1; i < pts.length; i++) face(c, P, [l[i - 1], r[i - 1], r[i], l[i]], col, col, 1); };
    const crack = (pts, w) => { if (pts.length < 2 || w <= 0) return; strip(pts, w * 1.5, '#1c0806'); strip(pts, w * 1.15, '#6e180a', 2.1); strip(pts, w * 0.95, '#c22c0a', 2.15); strip(pts, w * 0.78, '#e8420e', 2.2); strip(pts, w * 0.62, '#fa5614', 2.22); strip(pts, w * 0.46, '#ff6c1c', 2.25); strip(pts, w * 0.32, '#ff8628', 2.3); strip(pts, w * 0.18, '#ffa840', 2.35); strip(pts, w * 0.08, '#ffd070', 2.4); };
    const items = [];
    for (let i = 1; i < main.length; i += 2) { const p = main[i], v = P.view(p); if (v[2] > 20 && v[2] < 760) spill(c, P, p, 60, magma, 0.2); }
    crack(main, 6.5);
    for (const g of CROSS) if (front > g) {
      const open = rise(front, g, g + 120), pts = [];
      for (let x = 1500; x <= 1700; x += 20) pts.push([x, 2, g + 14 * sin(x * 0.07)]);
      spill(c, P, [1600, 1.8, g], 190, magma, 0.28 * open);
      crack(pts, 8 * open);
      for (let i = 0; i < 7; i++) { const x = 1510 + i * 30, d = i % 2 ? 1 : -1, z = g + 14 * sin(x * 0.07) + d * 20; items.push({ at: [x, -1, z], M: heave()[i % 3], turn: [d * 0.42 * open, noise(i + g) * 0.8, (noise(i + g + 3) - 0.5) * 0.4], scale: 0.3 + 0.35 * open }); }
    }
    for (let i = 2; i < main.length; i += 3) { const d = i % 2 ? 1 : -1, p = main[i]; items.push({ at: [p[0] + d * 14, -1, p[2]], M: heave()[i % 3], turn: [0, 0.3 * (noise(i) - 0.5), d * 0.4], scale: 0.42 }); }
    for (let i = 0; i < main.length; i += 5) {
      const up = 0.5 + 0.5 * sin(t * 2.4 + i);
      if (up >= 0.15) items.push({ at: [main[i][0], -2, main[i][2]], M: claw(), R: [cos(0.4 * sin(t + i)), 0, sin(0.4 * sin(t + i)), 0, 0.35 + 0.75 * up, 0, -sin(0.4 * sin(t + i)), 0, cos(0.4 * sin(t + i))], scale: 46, claw: true });
    }
    for (const q of items) q.d = dist(P, q.at);
    for (const q of items.filter(o => o.d > 8 && o.d < (o.claw ? 1500 : 900)).sort((a, b) => b.d - a.d)) {
      const B = litBy(K, q.at, 4), heat = beams(lamps({ points: [{ at: [q.at[0], -14, q.at[2] - 10], col: '#ff5a1e', power: q.claw ? 1 : 1.5, reach: 26 }] }), P.pos).pts[0];
      draw(c, P, q.M, { at: q.at, turn: q.turn, R: q.R, scale: q.scale }, K.L, { beams: { ...B, pts: [...B.pts, heat] } });
    }
    for (const g of CROSS) if (front > g) {
      const open = rise(front, g, g + 120), s = P.proj([1600, 4, g]);
      if (s) glow(c, s[0], s[1], F / s[2] * 220 * open, magma, 0.3);
      for (let i = 0; i < 46; i++) {
        const q = frac(noise(i + g) + t * 0.9), vx = (noise(i + g + 1) - 0.5) * 120, vz = (noise(i + g + 2) - 0.5) * 60, v = 420 + 260 * noise(i + g + 3), at = u => P.proj([1600 + (noise(i + g + 4) - 0.5) * 180 + vx * u, v * u - 380 * u * u, g + vz * u]);
        const p = at(q), p0 = at(max(0, q - 0.03)); if (!p || !p0) continue;
        const r = clamp(F / p[2] * 9 * (1 - q * 0.5), 0.8, 9), a = open * (1 - q * 0.7);
        if (r > 2) glow(c, p[0], p[1], r * 3.6, magma, 0.5 * a);
        const dx = p[0] - p0[0], dy = p[1] - p0[1], dl = max(1, hypot(dx, dy)), hw = min(r, 6) * 0.62, nx = -dy / dl * hw, ny = dx / dl * hw, hot = (g1, col) => poly(c, [p0, [p[0] + nx * g1, p[1] + ny * g1], [p[0] + (nx * 0.6 + dx / dl * hw) * g1, p[1] + (ny * 0.6 + dy / dl * hw) * g1], [p[0] + (-nx * 0.6 + dx / dl * hw) * g1, p[1] + (-ny * 0.6 + dy / dl * hw) * g1], [p[0] - nx * g1, p[1] - ny * g1]], col); hot(1, rgba(q < 0.5 ? '#ff7a1c' : magma, a)); if (r > 1.6) hot(0.5, rgba('#ffd890', a * (1 - q)));
      }
    }
  }

  // ---- Act 3: Bay Area 55. The hangar in the same camera: a model of the city on its floor and the map high on its
  // far wall. The volcano rises outside, the demons cut the power and their sigil forms over the last red pin. The
  // five crank the power back, strap the caps on and raise a rainbow with their hoses; the beacon burns the sigil off,
  // the last pin turns ice blue and dawn comes up. ----
  const HW = 1700, HD = 2600, HH = 3500;
  const wallAt = (x, z, out = 0) => [(x - 800) * 0.5, 1980 + z * 0.32, HD - 4 - out];
  const model1 = city.filter(b => b.cx > -700 && b.cx < 2500 && b.cz > 100 && b.cz < 3800 && noise(b.seed + 77) > 0.5).map(b => {
    const m = 0.14, ox = -980, oz = 820, oy = 236, cx = 800, cz = 1950;
    return { x0: ox + (b.x0 - cx) * m, x1: ox + (b.x1 - cx) * m, z0: oz + (b.z0 - cz) * m, z1: oz + (b.z1 - cz) * m, y0: oy, y1: oy + b.h * m, cx: ox + (b.cx - cx) * m, cz: oz + (b.cz - cz) * m, seed: b.seed };
  });
  const toModel = p => [-980 + (p[0] - 800) * 0.14, 236, 820 + (p[2] - 1950) * 0.14];
  // Seams, rivets and wear for the bay's plating and its floor, see-through so the lamps' light shows under them.
  const plating = lazy(() => texture(512, 512, (c, w) => {
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const x = i * w / 4, y = j * w / 4, s = w / 4, k = noise(i * 5 + j * 9); c.fillStyle = k > 0.5 ? `rgba(255,255,255,${(k - 0.5) * 0.09})` : `rgba(0,0,0,${(0.5 - k) * 0.3})`; c.fillRect(x, y, s, s);
      
      for (let q = 0; q < 3; q++) if (noise(q + k * 40) > 0.5) { const sx = x + s * noise(q + k * 31); c.fillStyle = fade(c, 0, y, 0, y + s * 0.8, 'rgba(0,0,0,.28)', 'rgba(0,0,0,0)'); c.fillRect(sx, y + 4, 3 + 7 * noise(q + k), s * 0.8); }
    }
    grain.speckle(c, w, w, 1800, 7, ['#000000', '#ffffff'], 0.1, 2);
  }));
  const tiles = lazy(() => texture(768, 768, (c, w) => {
    const n = 8; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i * w / n, y = j * w / n, s = w / n, k = noise(i * 3 + j * 7 + 2); c.fillStyle = k > 0.5 ? `rgba(255,255,255,${(k - 0.5) * 0.07})` : `rgba(0,0,0,${(0.5 - k) * 0.25})`; c.fillRect(x, y, s, s); }
    for (let i = 0; i < 120; i++) { const x = noise(i + 4) * w, y = noise(i + 5) * w, a = noise(i + 6) * tau, l = 10 + 40 * noise(i + 7); line(c, [[x, y], [x + cos(a) * l, y + sin(a) * l]], i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.18)', 1); }
  }));
  const steelM = mat('#3c4a68', { spec: 0.35, gloss: 20, metal: 0.12 }), ribM = mat('#3d4d70', { spec: 0.4, gloss: 22, metal: 0.15 }), floorM = mat('#263450', { spec: 0.4, gloss: 30, metal: 0.08 }), darkM = mat('#1e2740', { spec: 0.3, gloss: 16 }), roofM = mat('#1a2338', { spec: 0.1 });
  // The bay's light for one frame: its ceiling rows, what glows in the windows, the map, the sigil and the beacon.
  function bayLight(P, st) {
    const pw = st.power, dawn = st.dawn, lv = st.magma, row = r => clamp(pw * 4 - r, 0, 1), points = [];
    for (let r = 0; r < 4; r++) if (row(r) > 0) points.push({ at: [0, HH - 700, -1500 + r * 1100], col: '#cfe0ff', power: (r === 1 ? 0.9 : r ? 0.3 : 0.16) * row(r) * (1 - 0.35 * dawn), reach: 1100 });
    for (const d of sides) for (const z of [-900, 500, 1800]) if (max(lv, dawn) > 0) points.push({ at: [d * (HW - 120), 800, z], col: dawn > 0.3 ? '#ffcf9a' : '#ff5520', power: 0.8 * max(lv * (1 - dawn), dawn * 1.1), reach: 520 });
    points.push({ at: [0, 1250, -560], col: '#dbe7ff', power: 0.62 * row(1) * (1 - 0.3 * dawn), reach: 640 }, { at: [0, 2500, HD - 500], col: ice, power: 0.3, reach: 700 });
    for (const q of st.lights || []) if (q.power > 0.02) points.push(q);
    const L = lamps({ sky: tint(tint('#0e1730', '#33477a', pw), '#d8b8a4', dawn * 0.6), ground: tint(tint('#1a0e14', '#1a2238', pw), '#6a5048', dawn * 0.6), amb: 0.62, env: 0.6, rim: tint(tint('#ff6a3a', '#a9d4ff', pw), '#ffd8b0', dawn), points });
    return { L, B: beams(L, P.pos) };
  }
  const nearLamps = (K, p, n) => litBy(K, p, n);
  const ribPieces = lazy(() => { const out = []; for (const d of sides) for (let z = -2200; z <= 2400; z += 520) out.push([d, z]); return out; });
  // Bay Area 55. The instrument surround, fire doors and gallery are one relief on
  // the end wall. Leave the screen clear for the live map, sigil and moving pins.
  function girder(c, x, y, w, h, n) {
    box(c, x, y, w, h, '#06101f');
    for (let j = 0; j < n; j++) {
      const a = y + j * h / n, b = a + h / n;
      for (const d of sides) {
        const p = [[x + 7, d < 0 ? a : b], [x + w - 7, d < 0 ? b : a]];
        line(c, p, '#445675', 14); line(c, p.map(([u, v]) => [u, v - 5]), '#99afc4', 3);
      }
      box(c, x, a, w, 9, '#28394f'); box(c, x, a, w, 2, '#bcddec');
    }
    for (const a of [x, x + w - 14]) box(c, a, y, 14, h, fade(c, a, 0, a + 14, 0, '#a2bfd0', '#415677', '#152139'));
  }
  function strip(c, x, y, w, col) {
    box(c, x - 6, y - 8, w + 12, 30, '#030913');
    box(c, x, y, w, 14, col);
    box(c, x + 6, y + 3, w - 12, 6, white);
    c.save(); c.translate(x + w / 2, y + 5); c.scale(w / 87, 0.75); glow(c, 0, 0, 89, col, 0.75); c.restore();
  }
  const station = mural(1700, 1750, (c, w, h) => {
    box(c, 0, 0, w, h, fade(c, 0, 0, 0, h, '#17253c', '#476882', '#122b40', '#101729'));
    for (let i = 0; i < 4; i++) pipe(c, [[0, 38 + i * 22], [w, 38 + i * 22]], 18, i === 1 ? '#98301c' : '#59738d');
    // The segmented blast doors and their runners end under the catwalk.
    for (let i = 0; i < 7; i++) {
      const x = 290 + 160 * i;
      box(c, x, 920, 154, 830, fade(c, x, 0, x + 154, 0, '#17253b', '#32516c', '#253b55', '#0a142a'));
      for (let y = 977; y < h; y += 74) {
        box(c, x + 9, y, 134, 3, '#607990'); box(c, x + 9, y + 4, 134, 8, '#101d30');
      }
      vent(c, x + 20, 1535, 118, 10, 14);
    }
    box(c, 270, 892, 1160, 160, fade(c, 0, 892, 0, 1052, '#010814', 'rgba(4,14,24,0)'));
    for (const d of sides) {
      c.save(); if (d > 0) { c.translate(w, 0); c.scale(-1, 1); }
      girder(c, 22, 0, 126, h, 11);
      for (let i = 0; i < 3; i++) {
        const x = 169 + 36 * i;
        pipe(c, [[x, -10], [x, 662], [x + 156, 818], [x + 460, 818]], 28, ['#b84126', '#7d8fa1', '#27577a'][i]);
        for (let y = 80; y < 663; y += 112) box(c, x - 20, y, 40, 20, '#182a40');
      }
      girder(c, 165, 926, 106, 824, 6);
      box(c, 270, 80, 87, 742, '#09182d');
      box(c, 277, 94, 29, 678, '#b34329');
      for (let y = 168; y < 761; y += 97) box(c, 276, y, 31, 49, '#ffac46');
      for (const x of [290, 537]) {
        box(c, x, 962, 26, 788, '#05111e');
        box(c, x + 6, 982, 11, 648, '#72cbd7');
      }
      box(c, 320, 1000, 212, 451, '#142037');
      box(c, 328, 1012, 196, 280, fade(c, 0, 1012, 0, 1292, '#fc7139', '#9b2317', '#501629'));
      stripes(c, 328, 1294, 196, 22);
      vent(c, 334, 1330, 187, 6, 15);
      strip(c, 343, 968, 162, ice);
      strip(c, 330, 1496, 190, '#ff8947');
      c.restore();
      const x = 850 + d * 424;
      c.fillStyle = '#ffdfaa'; c.font = 'italic 900 145px sans-serif'; c.textAlign = 'center';
      c.fillText('55', x - 5, 1214);
      label(c, x, 1258, 'BAY AREA', 32, '#ffd28e');
    }
    for (const y of [76, 765]) {
      box(c, 292, y, 1116, 52, fade(c, 0, y, 0, y + 52, '#89a6c0', '#1c354c', '#060b19'));
      for (const x of [315, 1096]) vent(c, x, y + 11, 283, 3, 10);
    }
    // Guard rails and working lamps below the dispatch board.
    for (let x = 0; x < w; x += 68) box(c, x, 826, 6, 70, '#ac7334');
    for (const y of [825, 863]) box(c, 0, y, w, 6, '#ffc365');
    box(c, 0, 894, w, 44, '#060e21');
    stripes(c, 0, 898, w, 23, '#ca8436');
    for (const x of [83, 482, 850, 1218, 1617]) strip(c, x - 69, 901, 138, ice);
    grain.speckle(c, w, h, 6800, 41, ['#03132a', '#e5f3ff'], 0.13, 5);
  });
  // One long service gallery per side. The windows and their mullions are still
  // cut out by the physical wall, with lava and sunrise independent of mains power.
  const service = mural(1750, 1750, (c, w, h) => {
    box(c, 0, 0, w, h, fade(c, 0, 0, 0, h, '#091122', '#36546e', '#101e31', '#213348'));
    for (let j = 0; j < 5; j++) pipe(c, [[-10, 105 + j * 52], [w + 10, 105 + j * 52]], 40, ['#2d4656', '#7b8797', '#963324', '#582928', '#184762'][j]);
    for (let i = 0; i < 5; i++) {
      const x = i * 400;
      box(c, x + 71, 367, 314, 454, fade(c, x + 71, 367, x + 385, 821, '#466582', '#15223a'));
      vent(c, x + 92, 390, 271, 12, 16);
      dial(c, x + 167, 699, 79, -1.95 + i * 0.31);
      for (let j = 0; j < 4; j++) box(c, x + 275, 645 + j * 32, 71, 19, j === 2 ? ice : '#43718b');
      girder(c, x, 0, 67, 940, 6);
      strip(c, x + 113, 874, 211, '#9edfff');
      // Recesses line up with the four window bays in view.
      girder(c, x + 283, 1068, 89, 585, 5);
      vent(c, x + 13, 1638, 260, 7, 14);
    }
    stripes(c, 0, 958, w, 34);
    for (const y of [1014, 1057, 1594]) pipe(c, [[0, y], [w, y]], 25, y === 1014 ? '#c4441c' : '#687e94');
    grain.speckle(c, w, h, 4200, 12, ['#020a14', '#ffdeaa'], 0.15, 4);
  });
  const apron = mural(1360, 1440, c => {
    c.translate(680, 1040);
    for (const d of sides) {
      const x = d * 422;
      for (let i = 0; i < 11; i++) {
        const y = 224 - 113 * i;
        box(c, x - 54, y, 108, 100, '#07162b');
        vent(c, x - 40, y + 8, 80, 7, 12);
        box(c, x - d * 84, y, 6, 107, '#ffa335');
        box(c, x + d * 76, y, 4, 110, '#9ddded');
      }
      for (const z of [50, -270, -590, -910]) strip(c, x - 46, z, 92, '#ffd687');
    }
    for (const [r, a, col] of [[350, 40, '#031321'], [371, 5, '#9cf4ff'], [329, 3, '#81daff'], [349, 18, '#345875'], [216, 22, '#081222'], [213, 5, '#4c7395']]) ring(c, 0, 0, r, col, a);
    for (let i = 0; i < 96; i++) {
      const a = i * tau / 96;
      line(c, [polar(0, 0, a, 339), polar(0, 0, a - 0.025, 360)], i % 12 < 3 ? ice : '#e59f46', 9);
    }
  });
  // Heat seen through the inspection ports, with the existing lava lip as datum.
  const slag = mural(320, 400, (c, w, h) => {
    box(c, 0, 0, w, h, fade(c, 0, 0, 0, h, '#ffe979', '#ff7e1b', '#ff5211', '#b5230b'));
    for (let j = 0; j < 40; j++) {
      const p = [];
      for (let i = 0; i <= 24; i++) {
        const k = i + 81 * j;
        p.push([w * i / 24, j * 10 + 13 * sin(i * 0.56 + j * 0.3) + 6 * sin(i + j * 0.57) + 9 * noise(k)]);
      }
      line(c, p, rgba(j % 3 ? '#9b180e' : '#ffed75', 0.24), 1 + 7 * noise(j + 15));
    }
    grain.speckle(c, w, h, 1400, 4, ['#9c1704', '#ffff90'], 0.6, 3);
  });
  const morning = mural(640, 640, (c, w, h) => {
    box(c, 0, 0, w, h, fade(c, 0, 0, 0, h, '#366ca8', '#f28364', '#ffd587', '#ffac50'));
    for (let j = 0; j < 270; j++) {
      const x = noise(j * 3) * w, y = 32 + noise(j * 3 + 7) * 282 + 25 * sin(x / 90);
      c.save(); c.translate(x, y); c.scale(1, 0.1);
      glow(c, 0, 0, 24 + 160 * noise(j * 2), j % 3 ? '#fff1aa' : '#ab4776', 0.62);
      c.restore();
    }
    for (let j = 0; j < 4; j++) {
      const edge = [];
      for (let i = 0; i <= 35; i++) {
        const u = i / 35;
        edge.push([u * w, 350 + 63 * j + 75 * sin(5 * u + j * 1.5) + 26 * sin(14 * u + j) + noise(i * 4 + j) * 36]);
      }
      poly(c, [[0, h], ...edge, [w, h]], ['#e77b52', '#ab5262', '#614766', '#333252'][j]);
      line(c, edge, rgba('#ffe9aa', 0.56), 3);
    }
    glow(c, 352, 287, 261, '#ffdd88', 0.86);
    disc(c, 352, 287, 54, '#fffad6');
  });
  function windowPaint(c, P, at, z0, z1, level, i, t, dawn, d) {
    const corners = (bottom, top) => [at(z0, bottom), at(z1, bottom), at(z1, top), at(z0, top)];
    if (level > 444) {
      c.save(); c.globalAlpha *= 0.76 * rise(level, 444, 540);
      model.pin(c, P, corners(354, level - 62), slag(), { nu: 3, nv: 2 });
      for (let j = 0; j < (LITE ? 6 : 13); j++) {
        const u = frac(t * 0.19 + noise(i + j));
        const q = P.proj(at(z0 + noise(27 * i + j + 1) * 560, level + u * 240));
        if (q) disc(c, q[0], q[1], 6 * F / q[2], rgba('#fffdb8', 1 - u));
      }
      c.restore();
    }
    if (dawn <= 0) return;
    c.save(); c.globalAlpha *= dawn;
    const sky = morning(), sun = i === 2 && d > 0, left = sun ? 0 : i < 2 ? 0.02 : 0.65;
    // Only the central port looks into the sun. Neighbouring panes see the foothills.
    model.pin(c, P, corners(380, 1240), sky, { nu: 4, nv: 2, steady: true,
      part: [sky.width * left, 0, sky.width * (sun ? 1 : 0.33), sky.height] });
    c.restore();
  }


  function bayPaint(c, P, st) {
    c.save();
    c.globalAlpha *= 0.1 + 0.74 * st.power - 0.21 * st.dawn;
    model.pin(c, P, [[-HW, 0, HD], [HW, 0, HD], [HW, HH, HD], [-HW, HH, HD]], station(), { nu: 2, nv: 3 });
    c.globalAlpha *= 0.86;
    for (const d of sides) {
      sheet(c, P, (u, v) => [d * HW, (1 - v) * HH, lerp(-900, HD, u)], service(),
        { nu: LITE ? 12 : 23, nv: LITE ? 4 : 7 });
    }
    sheet(c, P, (u, v) => [lerp(-HW, HW, u), 1, lerp(HD, -1000, v)], apron(),
      { nu: LITE ? 6 : 10, nv: LITE ? 14 : 22, alpha: true });
    c.restore();
  }


  function hangar(b, c, P, t, st, K, X, Y) {
    // Skip the grain hidden beneath the phone's station murals. Keep the lighting pass underneath.
    const { L, B } = K, pw = st.power, dawn = st.dawn, lv = st.magma, wall = { tex: LITE ? null : plating(), cut: [3, 3] };
    box(b, -X, -Y, 2 * X, 2 * Y, '#04070d');
    const post = (c1, P1, s, m, B1) => crate(c1, P1, s, m, B1, null, LITE ? 3 : 1, true); // boxes painted once a side, without the specks
    slab(b, P, [[-HW, HH, HD], [HW, HH, HD], [HW, HH, -2580], [-HW, HH, -2580]], roofM, B, { nu: 4, nv: 8, lean: true });
    slab(b, P, [[-HW, 0, HD], [HW, 0, HD], [HW, HH, HD], [-HW, HH, HD]], steelM, B, { nu: LITE ? 6 : 8, nv: LITE ? 6 : 8, lean: true, ...wall });
    for (const d of sides) slab(b, P, d < 0 ? [[-HW, 0, -2580], [-HW, 0, HD], [-HW, HH, HD], [-HW, HH, -2580]] : [[HW, 0, HD], [HW, 0, -2580], [HW, HH, -2580], [HW, HH, HD]], steelM, B, { nu: LITE ? 12 : 18, nv: LITE ? 6 : 8, lean: true, tex: LITE ? null : plating(), cut: [8, 3] });
    slab(b, P, [[-HW, 0, -2580], [HW, 0, -2580], [HW, 0, HD], [-HW, 0, HD]], floorM, B, { nu: LITE ? 9 : 12, nv: LITE ? 13 : 18, lean: true, tex: LITE ? null : tiles(), cut: [4, 8] });
    bayPaint(b, P, st);
    // Seams of the plates, true to the camera, each with its lit edge, and rivets on the near plates.
    const seams = (at, n, m, gap, dk, lt, rivets) => {
      for (const [col, w, off] of [[dk, 7, 0], [lt, 2.2, 5]]) { b.beginPath(); const put = (p, q) => { const vp = [P.view(p), P.view(q)]; if (vp[0][2] < 20 && vp[1][2] < 20) return; if (vp[0][2] < 20 || vp[1][2] < 20) { const i = vp[0][2] < 20 ? 0 : 1, z = (20 - vp[i][2]) / (vp[1 - i][2] - vp[i][2]); vp[i] = vp[i].map((x, e) => lerp(x, vp[1 - i][e], z)); } const [e, g] = vp.map(P.screen), wd = [vp[0][2], vp[1][2]].map(z => clamp(F / z * w / 2, 0.3, 5)), l = max(1, hypot(g[0] - e[0], g[1] - e[1])), nx = -(g[1] - e[1]) / l, ny = (g[0] - e[0]) / l; b.moveTo(e[0] + nx * wd[0], e[1] + ny * wd[0]); b.lineTo(g[0] + nx * wd[1], g[1] + ny * wd[1]); b.lineTo(g[0] - nx * wd[1], g[1] - ny * wd[1]); b.lineTo(e[0] - nx * wd[0], e[1] - ny * wd[0]); b.closePath(); };
        for (let i = 0; i <= n; i++) put(at(i / n, 0, off), at(i / n, 1, off)); for (let j = 0; j <= m; j++) put(at(0, j / m, off), at(1, j / m, off)); b.fillStyle = col; b.fill(); }
      if (rivets) for (const [col, rr, o] of [['rgba(0,0,0,.5)', 7, 2], [rivets, 5, 0]]) { b.beginPath(); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (let q = 0; q < 5; q++) for (const e of [0.06, 0.94]) { const p = P.proj(at((i + 0.1 + q * 0.2) / n, (j + e) / m, 0)); if (!p || p[2] > 5200 || abs(p[0]) > X || abs(p[1]) > Y) continue; const r = F / p[2] * rr; if (r < 0.5) continue; b.moveTo(p[0] + r + o * 0.4, p[1] + o * F / p[2]); b.arc(p[0] + o * 0.4, p[1] + o * F / p[2], r, 0, tau); } b.fillStyle = col; b.fill(); }
    };
    const edge = rgba(tint(tint('#7a4a4a', '#9ab4e0', pw), '#ffd8b0', dawn), 0.2), dkS = 'rgba(2,5,12,.72)', riv = rgba(tint(tint('#8a5450', '#8fa6d0', pw), '#e8c8a8', dawn), 0.5);
    seams((u, v, o) => [lerp(-HW, HW, u), 0.6, lerp(-2580, HD, v) + o], 14, 21, 0, dkS, edge);
    seams((u, v, o) => [lerp(-HW, HW, u) + o, lerp(0, HH, v) - o, HD - 1], 8, 8, 0, dkS, edge, riv);
    for (const d of sides) seams((u, v, o) => [d * (HW - 1), lerp(0, HH, v) - o, lerp(-2580, HD, u) + o], 13, 7, 0, dkS, edge, riv);
    for (const [r, w] of [[500, 4], [520, 1.4], [900, 3], [920, 1.2]]) ringOn(b, P, 0, 0, r, rgba(ice, 0.24 * pw + 0.04), w * 0.7, 1, 72);
    for (let j = 0; j < 24; j++) { const a = j * tau / 24, r0 = 930, r1 = j % 3 ? 965 : 1000; seg(b, P, [r0 * cos(a), 1, r0 * sin(a)], [r1 * cos(a), 1, r1 * sin(a)], rgba('#ffd23c', 0.2 + 0.25 * pw), 3); }
    for (const x of [-300, 300]) for (let z = -1200; z < 2500; z += 230) face(b, P, [[x - 9, 1, z], [x + 9, 1, z], [x + 9, 1, z + 130], [x - 9, 1, z + 130]], rgba('#ffd23c', 0.12 + 0.16 * pw));
    for (const lx of [-750, 750]) { const e = clamp(pw * 4 - 2, 0, 1) * (1 - 0.5 * dawn); for (const [r, al] of [[430, 0.10], [400, 0.10]]) face(b, P, Array.from({ length: 40 }, (_, j) => [lx * 0.6 + r * cos(j * tau / 40), 1.2, r * sin(j * tau / 40)]), rgba('#cfe0ff', al * e)); }
    // Light from the windows and lamps lying on the polished floor.
    if (max(lv, dawn) > 0) for (const d of sides) for (const z0 of [-900, -100, 700, 1500]) spill(b, P, [d * (HW - 420), 1.5, z0 + 280], 520, dawn > 0.3 ? '#ffc48a' : '#ff4a1a', 0.3 * max(lv, dawn));
    // Windows on the side walls: the magma rising outside, then cooling into steam, then dawn. Deep frames, heavy bars.
    for (const d of sides) for (const [i, z0] of [-1700, -900, -100, 700, 1500].entries()) {
      const xw = d * (HW + 60), at = (z, y) => [xw, y, z], y0 = 380, y1 = 1240, z1 = z0 + 560, level = lerp(y0 - 40, y1 - 210, lv * (1 - dawn));
      const inner = [at(z0, y0), at(z1, y0), at(z1, y1), at(z0, y1)];
      // Include the full frame thickness and the furnace glow in the visibility test.
      if (LITE) {
        const far = P.view([d * (HW - 100), y1, z1 + 40]);
        if (far[2] <= 0 || d * far[0] > X * far[2] / F + 700) continue;
      }
      face(b, P, [[d * (HW - 2), y0, z0], [d * (HW - 2), y0, z1], [d * (HW - 2), y1, z1], [d * (HW - 2), y1, z0]], '#0a101c');
      const q = face(b, P, inner, q1 => vfade(b, q1, tint(tint('#101c34', '#ff7a2c', lv), '#ffb070', dawn), tint(tint('#0c1630', '#8a2412', lv * 0.9), '#ffd8a0', dawn), tint(tint('#0c1630', '#2a0e1c', lv), '#8ab8e8', dawn)));
      if (q && q.length > 2) {
        b.save(); b.beginPath(); q.forEach((p, k) => k ? b.lineTo(...p) : b.moveTo(...p)); b.closePath(); b.clip();
        // far hills and the volcano, then the lava climbing the glass
        const hill = (z) => 560 + 190 * noise(i * 3 + d + 9) + 150 * sin(z * 0.004 + i * 2 + d) + 60 * sin(z * 0.013 + i);
        const ridge = []; for (let k = 0; k <= 10; k++) { const z = lerp(z0 - 20, z1 + 20, k / 10); ridge.push([d * (HW + 500), hill(z), z]); }
        face(b, P, [[d * (HW + 500), 0, z0 - 300], ...ridge.map((p, k) => [p[0], p[1], lerp(z0 - 300, z1 + 300, k / 10)]), [d * (HW + 500), 0, z1 + 300]], tint(tint('#0a1224', '#3a0f12', lv), '#8a6a7a', dawn));
        if (lv * (1 - dawn) > 0.02) for (const [dy, col, a] of [[0, '#c02408', 1], [-34, '#ff4a14', 1], [-90, '#ff8a28', 0.9], [-170, '#ffc860', 0.75]]) { const lip = []; for (let k = 0; k <= 12; k++) { const z = lerp(z0, z1, k / 12); lip.push(at(z, level + dy + 16 * sin(z * 0.02 + t * 1.3 + dy) + 9 * sin(z * 0.047 - t))); } face(b, P, [at(z0, y0 - 60), ...lip, at(z1, y0 - 60)], rgba(col, a * (1 - dawn))); }
        windowPaint(b, P, at, z0, z1, level, i, t, dawn, d);
        if (dawn > 0) {
          const s = P.proj([d * (HW + 500), 640, z0 + 280]);
          if (s) glow(b, s[0], s[1], F / s[2] * 900, '#fff0c8', 0.44 * dawn);
        }
        b.restore();
      }
      const s = P.proj([d * (HW - 2), 700, z0 + 280]);
      if (s) glow(b, s[0], s[1], F / s[2] * 700, dawn > 0.3 ? '#ffc890' : magma, 0.3 * max(lv, dawn));
      const fr = (za, zb, ya, yb, dep = 44) => post(b, P, { x0: d > 0 ? HW - dep : -HW - 60, x1: d > 0 ? HW + 60 : -HW + dep, z0: za, z1: zb, y0: ya, y1: yb }, ribM, B);
      const bars = [[z1, z1 + 26, y0 - 26, y1 + 26], [z0 + 372, z0 + 384, y0, y1, 6], [z0 + 184, z0 + 196, y0, y1, 6], [z0, z1, y0 + 420, y0 + 432, 6], [z0, z1, y1, y1 + 26], [z0, z1, y0 - 26, y0], [z0 - 26, z0, y0 - 26, y1 + 26]];
      for (const o of bars) fr(...o);
    }
    mapWall(b, P, t, st, K);
    // Ribs on the walls and beams across the ceiling, pipes, the model table, the model city and its five little pillars.
    const items = [];
    for (const [d, z] of ribPieces()) {
      const D = dd(P, [d * HW, 800, z]); if (P.view([d * HW, 800, z])[2] < 40) continue;
      if (LITE) {
        const far = P.view([d * (HW - 100), HH, z + 84]);
        if (d * far[0] > X * far[2] / F + 190) continue;
      }
      items.push({ d: D, draw: () => {
        const Bn = nearLamps(K, [d * HW, 900, z], 6);
        for (const [y0, y1] of [[1900, HH], [900, 1900], [300, 900], [0, 300]]) { post(b, P, { x0: d > 0 ? HW - 46 : -HW, x1: d > 0 ? HW : -HW + 46, z0: z + 24, z1: z + 46, y0, y1 }, darkM, Bn); post(b, P, { x0: d > 0 ? HW - 60 : -HW + 44, x1: d > 0 ? HW - 44 : -HW + 60, z0: z, z1: z + 70, y0, y1 }, ribM, Bn); }
        post(b, P, { x0: d > 0 ? HW - 92 : -HW, x1: d > 0 ? HW : -HW + 92, z0: z - 14, z1: z + 84, y0: 0, y1: 130 }, darkM, Bn);
        const e = P.proj([d * (HW - 66), 1500, z + 35]), warn = st.warn || 0; if (e) { const r = F / e[2] * 26; disc(b, e[0], e[1], r, tint('#3a1418', siren, warn)); if (warn > 0) glow(b, e[0], e[1], r * 7, siren, 0.8 * warn); }
      } });
    }
    for (let z = -200; z <= 2400; z += 520) items.push({ d: dd(P, [0, HH, z]), draw: () => { const Bn = nearLamps(K, [0, HH - 300, z], 5); post(b, P, { x0: -HW, x1: HW, z0: z, z1: z + 60, y0: HH - 110, y1: HH - 90 }, ribM, Bn); post(b, P, { x0: -HW, x1: HW, z0: z + 22, z1: z + 38, y0: HH - 90, y1: HH }, darkM, Bn); } });
    for (const d of sides) for (const [y, r] of [[1420, 24], [1490, 14], [250, 20]]) items.push({ d: dd(P, [d * HW, y, 2300]) + 300, draw: () => { const a = [d * (HW - 74), y, 40], e = [d * (HW - 74), y, HD], v = P.view(a), w0 = F / v[2] * r * 2, p0 = P.proj(a), p1 = P.proj(e); if (!p0 || !p1) return; const w1 = F / p1[2] * r * 2, k = shine(steelM, [-d, 0.3, 0], [d * (HW - 74), y, 900], B); poly(b, [[p0[0], p0[1] - w0 / 2], [p1[0], p1[1] - w1 / 2], [p1[0], p1[1] + w1 / 2], [p0[0], p0[1] + w0 / 2]], fade(b, 0, p0[1] - w0 / 2, 0, p0[1] + w0 / 2, css(k.map(q => q * 0.7)), css(k.map(q => min(1, q * 1.5))), css(k.map(q => q * 0.35)))); } });
    items.push({ d: dd(P, [-980, 100, 820]) + 300, draw: () => {
      const Bn = nearLamps(K, [-980, 300, 700], 7);
      spill(b, P, [-980, 1.5, 820], 420, '#000000', 0.6, 'source-over');
      for (const [x0, x1, z0, z1, y0, y1, m] of [[-1230, -730, 550, 1090, 0, 26, darkM], [-1190, -770, 590, 1050, 26, 190, steelM], [-1260, -700, 520, 1120, 190, 228, darkM], [-1246, -714, 534, 1106, 228, 234, mat('#22304e', { spec: 0.6, gloss: 30 })]]) post(b, P, { x0, x1, z0, z1, y0, y1 }, m, Bn);
      const rim = [[-1260, 210, 519], [-700, 210, 519]]; seg(b, P, ...rim, rgba(ice, 0.35 + 0.5 * pw), 3); for (let i = 0; i < 9; i++) { const p = P.proj([-1200 + i * 55, 110, 588]); if (p) disc(b, p[0], p[1], max(0.8, F / p[2] * 7), [ice, '#ffd23c', siren][i % 3]); }
      const g = P.proj([-980, 236, 820]); if (g) glow(b, g[0], g[1], F / g[2] * 420, ice, 0.25 + 0.2 * pw);
    } });
    const tableB = nearLamps(K, [-980, 420, 700], 7); tableB.pts = [...tableB.pts, beams(lamps({ points: [{ at: [-980, 420, 640], col: ice, power: 0.8, reach: 260 }] }), P.pos).pts[0]];
    const toy = [mat('#8fa2c4', { spec: 0.4 }), mat('#7488ae', { spec: 0.4 }), mat('#a9b6cc', { spec: 0.4 })];
    for (const m of model1) items.push({ d: dd(P, [m.cx, 260, m.cz]), draw: () => { post(b, P, m, toy[m.seed % 3 < 0 ? 0 : m.seed % 3], tableB); if (m.y1 - m.y0 > 20) { const p = P.proj([m.cx, lerp(m.y0, m.y1, 0.6), m.z0 - 0.5]); if (p) box(b, p[0] - F / p[2] * 3, p[1], max(0.8, F / p[2] * 6), max(0.8, F / p[2] * 2), rgba(lamp, 0.8)); } } });
    for (const sp of sites) {
      const mp2 = toModel(sp);
      items.push({ d: dd(P, mp2) - 20, draw: () => {
        const a = P.proj(mp2), top = P.proj([mp2[0], mp2[1] + 160, mp2[2]]);
        if (!a || !top) return;
        b.save(); b.globalCompositeOperation = 'lighter';
        const w = F / a[2]; for (const [q, al] of [[12, 0.25], [6, 0.45], [2, 0.9]]) line(b, [a, top], fade(b, a[0], a[1], top[0], top[1] - 0.01, rgba(q > 2 ? ice : white, al), rgba(ice, 0.05)), w * q); glow(b, a[0], a[1], w * 40, ice, 0.8);
        b.restore();
      } });
    }
    items.sort((p, q) => q.d - p.d);
    for (const it of items) it.draw();
    // Ceiling lamps: out in the power cut, back a row at a time as the five crank it.
    for (let r = 0; r < 4; r++) for (let j = 0; j < 6; j++) {
      const on = clamp(pw * 4 - r, 0, 1), x = -1250 + j * 500, z = -1500 + r * 1100, s = P.proj([x, HH - 150, z]);
      if (!s) continue;
      const k = F / s[2];
      post(b, P, { x0: x - 70, x1: x + 70, z0: z - 34, z1: z + 34, y0: HH - 146, y1: HH - 104 }, darkM, B); seg(b, P, [x, HH - 104, z], [x, HH, z], '#1a2336', max(0.8, k * 6));
      face(b, P, [[x - 58, HH - 147, z + 26], [x + 58, HH - 147, z + 26], [x + 58, HH - 147, z - 26], [x - 58, HH - 147, z - 26]], tint('#222833', '#fff4dc', on));
      if (on > 0) { glow(c, s[0], s[1], k * 260, '#e8f0ff', 0.35 * on); glow(c, s[0], s[1], k * 90, '#ffffff', 0.5 * on); }
    }
    // Shafts of light from the lamps over the bay, and dust turning in them.
    const shaft = clamp(pw * 4 - 2, 0, 1) * (1 - 0.6 * dawn);
    for (const lx of [-750, 750]) for (const lz of [-400, 700]) cone(b, P, [lx, HH - 110, lz], [lx * 0.6, 0, lz * 0.5], 420, '#cfe0ff', 0.27 * shaft);
    if (dawn > 0) for (const d of sides) for (const z0 of [-100, 700, 1500]) { b.save(); b.globalCompositeOperation = 'lighter'; face(b, P, [[d * (HW - 40), 1240, z0], [d * (HW - 40), 1240, z0 + 560], [d * (HW - 1300), 0, z0 + 420], [d * (HW - 1300), 0, z0 - 140]], rgba('#ffc88a', 0.06 * dawn)); b.restore(); }
    for (const [lo, hi, al] of [[0, 110, 0.25], [110, 190, 0.5]]) {
      b.beginPath();
      for (let i = lo; i < hi; i++) {
        const q = frac(noise(i + 2400) + t * 0.012 * (0.5 + noise(i + 2401))), p = [(noise(i + 2402) - 0.5) * 2600 + 60 * sin(t * 0.3 + i), 80 + q * 2600, (noise(i + 2403) - 0.4) * 2800];
        const sp = P.proj(p);
        if (!sp) continue;
        const r = clamp(F / sp[2] * 5, 0.6, 3.5);
        b.moveTo(sp[0] + r, sp[1]); b.arc(sp[0], sp[1], r, 0, tau);
      }
      b.fillStyle = rgba(tint('#cfe0ff', '#ffc890', max(lv * 0.6, dawn)), al * (0.35 + 0.65 * pw)); b.fill();
    }
  }
  // The blocks are fixed on the glass. Bake this layer once for the light set
  // instead of reprojecting hundreds of tiny polygons behind the live pins.
  const districts = mural(840, 520, (c, w, h) => {
    c.scale(w / 4200, -h / 3900); c.translate(1300, -3900);
    for (const m of city) {
      if (m.cx < -1250 || m.cx > 2850 || m.cz < 40 || m.cz > 3860) continue;
      box(c, m.x0, m.z0, m.x1 - m.x0, m.z1 - m.z0, '#2f7fa8');
    }
  });
  // The wall map: a deep glass screen in a steel frame, the blocks, avenues and river in light, and the pins standing off it.
  function mapWall(b, P, t, st, K) {
    const B = nearLamps(K, [0, 2400, HD - 300], 6), F4 = (x0, x1, z0, z1, out = 0) => [wallAt(x0, z0, out), wallAt(x1, z0, out), wallAt(x1, z1, out), wallAt(x0, z1, out)];
    const [bx0, by0] = wallAt(-1300, 0), [bx1, by1] = wallAt(2900, 3900);
    for (const [x0, x1, y0, y1] of [[bx0 - 70, bx1 + 70, by1, by1 + 60], [bx0 - 70, bx1 + 70, by0 - 60, by0], [bx0 - 70, bx0, by0 - 60, by1 + 60], [bx1, bx1 + 70, by0 - 60, by1 + 60]]) crate(b, P, { x0, x1, y0, y1, z0: HD - 90, z1: HD }, ribM, B);
    face(b, P, F4(-1300, 2900, 0, 3900), q => vfade(b, q, '#05101e', '#0a2036', '#0e2c4c'), rgba(ice, 0.8), 3);
    const on = 0.35 + 0.65 * st.power;
    const centre = P.proj(wallAt(800, 1950));
    if (centre) {
      const k = F / centre[2];
      b.save(); b.translate(centre[0], centre[1]); b.scale(k, k); b.globalAlpha *= on * 0.46;
      stationGrid(b, 0, 0, 510);
      b.restore();
    }
    if (LITE) {
      b.save(); b.globalAlpha *= 0.42 * on;
      model.pin(b, P, F4(-1300, 2900, 0, 3900, 2), districts(), { nu: 1, nv: 1, alpha: true });
      b.restore();
    } else {
      const blocksPath = new Path2D();
      for (const m of city) { if (m.cx < -1250 || m.cx > 2850 || m.cz < 40 || m.cz > 3860) continue; const q = F4(m.x0, m.x1, m.z0, m.z1, 2).map(P.proj); if (q.some(p => !p)) continue; blocksPath.moveTo(...q[0].slice(0, 2)); for (const p of q.slice(1)) blocksPath.lineTo(p[0], p[1]); blocksPath.closePath(); }
      b.fillStyle = rgba('#2f7fa8', 0.42 * on); b.fill(blocksPath);
    }
    face(b, P, F4(-1300, 2900, 1540, 1820, 3), rgba(blue, 0.55 * on)); for (const ax of [0, 1600]) face(b, P, F4(ax - 34, ax + 34, 0, 3900, 3), rgba(ice, 0.42 * on));
    for (let j = 0; j < 10; j++) seg(b, P, wallAt(-1300, 400 * j), wallAt(2900, 400 * j), rgba(ice, 0.12), 1);
    for (let j = 0; j < 11; j++) seg(b, P, wallAt(-1300 + 420 * j, 0), wallAt(-1300 + 420 * j, 3900), rgba(ice, 0.12), 1);
    const sweep = frac(t * 0.12) * 3900; seg(b, P, wallAt(-1300, sweep), wallAt(2900, sweep), rgba(ice, 0.3 * on), 2);
    const gl = F4(-1300, 200, 2300, 3900, 4); face(b, P, [gl[0], gl[1], gl[2], wallAt(-1300, 3900, 4)].map((p, i) => i === 1 ? wallAt(-600, 2300, 4) : p), rgba('#ffffff', 0.035));
    const mp = P.proj(wallAt(800, 3900));
    if (mp) label(b, mp[0], mp[1] - F / mp[2] * 60, st.done > 0.5 ? 'RESCUE COMPLETE' : 'DISPATCH', F / mp[2] * 90, st.done > 0.5 ? ice : '#ff8a96');
    for (const sp of sites) mapPin(b, P, wallAt(sp[0], sp[2], 26), 62, 1, 0);
  }

  // The crank wheel on its stand: a rim with grips, six spokes and a hub, one unit across its radius, facing -z.
  const wheelMesh = lazy(() => {
    const rimM = mats.metal('#a33a34', { metal: 0.4 }), steel = mats.metal('#aab6c8'), hub = mats.metal('#5a6a88');
    return join(tube(Array.from({ length: 30 }, (_, i) => [cos(i * tau / 30), sin(i * tau / 30), 0]), 0.07, 9, rimM, { closed: true }), ...Array.from({ length: 6 }, (_, i) => { const a = i * tau / 6; return join(tube([[cos(a) * 0.14, sin(a) * 0.14, 0], [cos(a) * 0.96, sin(a) * 0.96, 0]], u => 0.05 - 0.014 * u, 7, steel), move(lathe([[0, 0], [0.05, 0], [0.065, 0.06], [0.06, 0.26], [0, 0.28]], 9, mats.plastic('#1c2230')), { at: [cos(a + 0.52), sin(a + 0.52), -0.04], turn: [-PI / 2, 0, 0] })); }), move(lathe([[0, 0.16], [0.12, 0.15], [0.2, 0.06], [0.21, -0.1], [0, -0.1]].reverse(), 14, hub), { turn: [-PI / 2, 0, 0] }), move(lathe([[0.07, 0.15], [0.05, 0.2], [0, 0.21]], 8, mats.glow(ice)), { turn: [-PI / 2, 0, 0] }));
  });
  const nozzle = lazy(() => move(join(lathe([[2.6, -14], [2.8, -4], [3.6, -3], [3.6, 2], [2.4, 4], [2, 16], [2.7, 18], [2.7, 20], [0, 20]], 10, mats.metal('#d8b04a')), move(block(2.4, 7, 2.4, mats.plastic('#1b2130'), { bevel: 0.5 }), { at: [0, -8, 4] })), {}));
  // What the next act needs first, made one thing a frame in the dark end of the act before, and painted once, a speck
  // under the picture, so that nothing is new to the browser when the act opens.
  const robot19 = lazy(() => robot(19)), warmHeld = [];
  const warm = (c, list) => { const make = list.find(f => !warmHeld.includes(f)); if (!make) return; warmHeld.push(make); const v = make(); if (v?.getContext) c.drawImage(v, 0, 0, 1, 1); };
  const forStreets = [quay, asphalt, ...shopGlass, claw, balcony, balconyM, heave, folk, shards], forHangar = [station, service, slag, morning, apron, ...(LITE ? [districts] : [plating, tiles]), robot19, wheelMesh, nozzle, ribPieces, () => crewFigures()];
  async function land({ robot: bayRobot }) {
    const m = bayRobot.getScreenCTM();
    if (!m) return;
    const sc = theatre(), { X, Y, k, place, vector } = sc;
    const frame = vector(root.SentaiRobot.render(19), -200, -223, 400, 560), caps = capPair(sc);
    const key = vector(root.SentaiKeys.renderKey('gogofive', 'after'), -120, -106, 240, 545);
    const keyAt = [-min(X - 130, 330), -Y + 150], fx = clamp(X / 760, 0.55, 1);
    const crewAt = [[-900, -260], [-560, -520], [560, -520], [900, -260], [1220, 120]].map(([cx, cz]) => [cx * fx, cz]);
    const armour = robot19(), look = robotLook(), U = 1200 / 560, FOOT = 722 - 312 * U; // the drawing's units in the bay, and where its soles are
    let bay;
    await play(sc, 48000, (b, c, t) => {
      const fadeOut = rise(t, 41.5, 48), show = 1 - fadeOut, flat1 = rise(t, 39.8, 41.4);
      const rest = phase(t, 39, 41), drift = min(t, 39) + 2 * (rest - rest ** 3 + rest ** 4 / 2); // the camera comes to rest as the bay fades
      const push = rise(t, 0, 9), quake = 10 * gate(t, 3, 5, 10.6, 11.4) + 14 * gate(t, 11.2, 11.3, 11.6, 12.4);
      const camPos = [lerp(-320, 0, push) + 60 * sin(drift * 0.12) * push + (noise(floor(t * 40)) - 0.5) * quake, lerp(1080, 808, push) + (noise(floor(t * 40) + 3) - 0.5) * quake, lerp(-2400, -1500, push)];
      const P = aim(camPos, [camPos[0] * 0.5, lerp(880, 808, push), 1200]);
      // The power comes back in eight pulls of the crank, each easing in.
      const pull = phase(t, 14.6, 20.2) * 8, steps = (floor(pull) + (pull < 8 ? rise(frac(pull), 0, 0.35) - 1 : 0)) / 8, cut = rise(t, 11.2, 11.5), dark = cut * (1 - max(0, steps)) * (t < 21 ? 1 : 0);
      const warn = dark * (0.5 + 0.5 * sin(t * 1.7 - 1)), kOn = rise(t, 30, 31.4), calm = rise(t, 35, 37), lock = rise(t, 31.8, 32.6), hose = gate(t, 26.6, 27.6, 32.2, 33.4), crank = gate(t, 13.8, 14.4, 20.2, 20.8);
      const st = { power: 1 - dark, magma: rise(t, 2, 10) * (1 - 0.8 * rise(t, 27, 33)), dawn: rise(t, 36.4, 41), done: rise(t, 36.3, 36.4), warn, lights: [] };
      const form = rise(t, 4, 10), burn = rise(t, 32.4, 35.4), sgAt = wallAt(crater[0], crater[2]);
      st.lights.push({ at: [sgAt[0], sgAt[1], HD - 420], col: '#ff2a48', power: 1.1 * form * (1 - burn), reach: 520 }, { at: [0, 1600, -300], col: tint(siren, ice, calm), power: 0.4 * kOn * (1 - 0.5 * st.dawn), reach: 900 });
      if (warn > 0) for (const d of sides) st.lights.push({ at: [d * 1300, 1500, 200], col: siren, power: 0.42 * warn, reach: 700 });
      if (hose > 0) st.lights.push({ at: [0, 1900, -500], col: '#e8f8ff', power: 0.5 * hose, reach: 700 });
      const K = bayLight(P, st);
      if (!LITE || t < 41) hangar(b, c, P, t, st, K, X, Y);
      else { // on a phone the bay behind them is one still picture for its last seconds, made before the page paints again behind it
        if (!bay) { hangar(b, c, P, t, st, K, X, Y); bay = [b, c].map(q => texture(q.canvas.width, q.canvas.height, e => e.drawImage(q.canvas, 0, 0))); }
        else [b, c].forEach((q, i) => { q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.drawImage(bay[i], 0, 0); q.restore(); });
      }
      // The robot frame stands where its feet meet the floor in this camera; then the camera eases to the real bay.
      const A = P.proj([0, 722, 0]), z0 = A ? F * U / A[2] : 1;
      const z = lerp(z0, m.a / k, fadeOut), x = lerp(A ? A[0] : 0, (m.e + 200 * m.a) / k - X, fadeOut), y = lerp(A ? A[1] : 40, (m.f + 223 * m.d) / k - Y, fadeOut);
      const knee = s => [x + s * 32 * z, y + 192 * z];
      place(frame, x, y, z, 0, flat1 * show);
      // The caps arrive from either side, wait out the power cut, then go on the knees and the straps close.
      const fit = rise(t, 21, 24), capAt = sides.map((s, j) => {
        const kp = knee(s), hover = [kp[0] + s * 170 * z, kp[1] - 40 * z + 10 * sin(t * 2 + j)];
        let p = mix([s * (X + 200), kp[1] - 160], hover, rise(t, 0.5, 6));
        p = mix(p, kp, fit);
        const zc = lerp(1.45, 1, fit) * z; place(caps[j], ...p, zc, (1 - fit) * 0.15 * s * sin(t * 1.6), flat1 * show);
        return { p, zc, kp };
      });
      if (flat1 < 1 || fadeOut <= 0) {
        const rB = nearLamps(K, [0, 700, -200], 9), standAt = [0, FOOT, 0], fromTop = [0, HH - 400, -400];
        spill(b, P, [0, 1.5, 20], 430, '#000000', 0.55, 'source-over');
        model.shadow(b, P, armour, { at: standAt, scale: U }, K.L, { from: fromTop, level: 1, a: 0.4 * st.power, size: 260, rays: 3, reach: 900, least: 5 });
        const parts = faces(b, P, armour, { at: standAt, scale: U }, K.L, { look, beams: { ...rB, amb: rB.amb * 1.15 } }), D0 = dist(P, [0, 700, -60]);
        capAt.forEach(({ p, zc }, j) => {
          const s = sides[j], dz = lerp(-150, 0, fit), v = (A[2] + dz) / F, yaw = (1 - fit) * (0.5 * sin(t * 1.1 + j * 2) - s * 0.35), sc1 = zc * v, zz = dz - 11 * U * fit; // back from the stage to the bay
          const at = [P.pos[0] + (p[0] * v * cos(P.yaw) + (A[2] + dz) * sin(P.yaw)), 0, zz], pv = P.view([0, 0, zz]); at[0] = p[0] * ((pv[2]) / F) + P.pos[0] * 1 + (zz - P.pos[2]) * Math.tan(P.yaw); at[1] = P.pos[1] - p[1] * pv[2] / F + (zz - P.pos[2]) * Math.tan(P.pitch);
          parts.push(...faces(b, P, capMesh()[j], { at, turn: [(1 - fit) * 0.2 * sin(t * 1.4 + j), yaw, -(1 - fit) * 0.15 * s * sin(t * 1.6)], scale: sc1 }, K.L, { beams: rB }).map(f => { f.d -= 30 * fit; return f; }));
          const go = 23.6 + j * 0.5, prog = rise(t, go, go + 1.8);
          if (prog > 0) parts.push(...faces(b, P, strapMesh(prog, s), { at: [at[0], at[1], at[2] - 4 * U], scale: U }, K.L, { beams: rB }).map(f => { f.d -= 60; return f; }));
        });
        paint(parts);
        if (D0 < 0) return;
      }
      // The demons' sigil forms over the last red pin (the crater) and burns away in the beacon's beam.
      const sg = P.proj(sgAt);
      if (sg) {
        const r = F / sg[2] * 230 * form, flip = rise(t, 35, 35.8);
        mapPin(b, P, [sgAt[0], sgAt[1] - 40, HD - 40], 74, flip, 0);
        for (let i = 0; i < 9; i++) { const a = i * tau / 9 + t * 0.12; billow(b, smokeDark()[i % 4], sg[0] + cos(a) * r * 0.95, sg[1] + sin(a) * r * 0.95, r * 0.62, 0.55 * form * (1 - burn), a); }
        sigil(b, sg[0], sg[1], r * (1 + 0.15 * burn), tint(eye, '#ffffff', burn), t * 0.2, form * (1 - burn));
        if (burn > 0 && burn < 1) for (let i = 0; i < 70; i++) {
          const a = noise(i + 1400) * tau, q = frac(noise(i + 1401) + t * 0.8), p = polar(sg[0], sg[1], a, r * (0.6 + q));
          disc(b, p[0], p[1] - 14 * q, 1.4 + 2.6 * (1 - q), rgba(i % 3 ? ember : '#fff0c0', (1 - q) * (1 - burn))); if (i % 5 === 0) glow(b, p[0], p[1], 16, fire, (1 - q) * (1 - burn));
        }
        eyes(b, sg[0], sg[1] - F / sg[2] * 300, F / sg[2] * 60, form * (1 - rise(t, 31, 33)));
      }
      // The crank wheel on the right: the five haul it round to bring the power back.
      const wAt = [1150 * fx, 420, 900], wheel = P.proj(wAt), turn1 = ramp(t, 14.4, 15.6) * 3 - 3 * ramp(t, 20.2, 21), wB = nearLamps(K, [wAt[0], 420, 700], 7);
      if (wheel) {
        spill(b, P, [wAt[0], 1.5, 920], 250, '#000000', 0.5, 'source-over');
        for (const d of sides) crate(b, P, { x0: wAt[0] + d * 70 - 22, x1: wAt[0] + d * 70 + 22, z0: 930, z1: 990, y0: 0, y1: 440 }, ribM, wB);
        crate(b, P, { x0: wAt[0] - 150, x1: wAt[0] + 150, z0: 900, z1: 1020, y0: 0, y1: 36 }, darkM, wB); crate(b, P, { x0: wAt[0] - 92, x1: wAt[0] + 92, z0: 926, z1: 994, y0: 380, y1: 460 }, steelM, wB);
        draw(b, P, wheelMesh(), { at: wAt, turn: [0, 0, -turn1], scale: 230 }, K.L, { beams: wB });
        if (crank > 0) glow(b, wheel[0], wheel[1], F / wheel[2] * 260, ice, 0.3 * crank);
      }
      // The five on the floor: they brace, haul the crank, then hose the bay into a rainbow.
      const crewItems = crewAt.map(([cx, cz], i) => ({ cx, cz, i, d: dist(P, [cx, 200, cz]) })).filter(q => q.d > 0).sort((p, q) => q.d - p.d);
      for (const { cx, cz, i } of crewItems) {
        const p = P.proj([cx, 0, cz]);
        if (!p) continue;
        const s = F / p[2] * 400 / 200, col = members[i], arm = max(rise(t, 1, 2) * 0.4, crank, hose), haul = crank * sin(t * 4.5 + i * 0.4), cl = nearLamps(K, [cx, 260, cz], 7);
        const body = { x: cx, y: 0, z: cz, yaw: -0.22 * sign1(cx) * (1 - 0.4 * hose), scale: 2.1 };
        const pull1 = { ...down, chest: [0.12 - 0.22 * haul, 0.1, 0], hips: [0, 0.12, 0], root: [0, -5 - 3 * haul, 0], armL: [0.6 + 0.2 * haul, 0, 1.6], foreL: [0.3 + 0.3 * haul, 0, 0.1], armR: [1.1 + 0.2 * haul, 0, 0.3], foreR: [0.7 + 0.3 * haul, 0, 0], legL: [0.24, 0, 0.24], shinL: [-0.3, 0, 0], legR: [-0.2, 0, -0.2], shinR: [-0.14, 0, 0] };
        const spray1 = { ...down, chest: [-0.1, 0.12, 0], armL: [1.2, 0, 1.25], foreL: [0.2, 0, 0.2], armR: [1.5, 0, 0.55], foreR: [0.9, 0, 0], legL: [0.2, 0, 0.24], shinL: [-0.24, 0, 0], legR: [-0.2, 0, -0.2], shinR: [-0.1, 0, 0], head: [-0.2, -0.1, 0] };
        let pose1 = rig.blend(raised(arm * (1 - crank) * (1 - hose)), pull1, crank); pose1 = rig.idle(rig.blend(pose1, spray1, hose), t, i * 2, 1);
        spill(b, P, [cx, 2, cz], 150, '#000000', 0.5, 'source-over'); spill(b, P, [cx, 2, cz], 260, col, 0.16 + 0.12 * st.power);
        const F2 = crewFigures()[i].suit; F2.shadow(b, P, body, pose1, K.L, { from: [0, HH - 500, 300], level: 2, a: 0.34 * st.power, size: 200, rays: 3, hull: true });
        const J = F2.draw(c, P, body, pose1, t, { L: { ...K.L, points: strongest(K.L.points, [cx, 260, cz], 6), amb: K.L.amb * 1.25 }, lean: shown(c), fine: FINE }), hand = J?.joints.handL || [p[0] + 30 * s, p[1] - 200 * s];
        void cl;
        if (crank && wheel) { const end = polar(wheel[0], wheel[1], turn1 + i * tau / 5, F / wheel[2] * 230), midp = [(hand[0] + end[0]) / 2, (hand[1] + end[1]) / 2 + 26 * (1 - abs(haul))], rope = []; for (let q = 0; q <= 12; q++) rope.push(curve(hand, midp, end, q / 12)); line(c, rope, rgba('#0a0e18', 0.7 * crank), 6); line(c, rope, rgba(col, 0.95 * crank), 3.6); line(c, rope.map(q => [q[0], q[1] - 1]), rgba(white, 0.5 * crank), 1); }
        if (hose > 0) {
          const top = [lerp(-X * 0.2, X * 0.2, i / 4), y - 300 * z - 50 * i], end = [x + (i - 2) * 60 * z, y - 120 * z], pts = [];
          for (let q = 0; q <= 16; q++) pts.push(curve(hand, top, end, q / 16 * rise(t, 26.6, 27.8)));
          // the hose snakes back over the floor behind them, and its nozzle sits in the hand
          const hs = F / p[2], back = [p[0] + sign1(cx) * 120 * hs, p[1] + 10 * hs], out = [p[0] + sign1(cx) * 520 * hs, p[1] + 60 * hs], coil = []; for (let q = 0; q <= 14; q++) coil.push(q < 8 ? curve(hand, [hand[0] + sign1(cx) * 60 * hs, (hand[1] + p[1]) / 2], back, q / 7) : curve(back, [back[0] + sign1(cx) * 160 * hs, back[1] - 40 * hs], out, (q - 7) / 7));
          line(b, coil, rgba('#0a0e18', hose), 20 * hs); line(b, coil, rgba('#d8dde6', hose), 15 * hs); line(b, coil.map(q => [q[0], q[1] - 3 * hs]), rgba('#ffffff', 0.6 * hose), 4 * hs); line(b, coil, rgba(col, 0.8 * hose), 3 * hs);
          const an = atan2(pts[1][1] - hand[1], pts[1][0] - hand[0]), hp = P.view([cx, 300, cz])[2]; if (hose > 0.3) draw(c, stageCam(), nozzle(), { at: [hand[0], -hand[1], 0], turn: [0, 0, -an - PI / 2], scale: 2 * F / hp }, pinLight());
          c.save(); c.globalCompositeOperation = 'lighter';
          line(c, pts, rgba(tint(col, '#ffffff', 0.3), 0.22 * hose), 22 * s); line(c, pts, rgba(tint(col, '#ffffff', 0.45), 0.45 * hose), 11 * s); line(c, pts, rgba(white, 0.7 * hose), 3 * s);
          c.restore();
          for (let j = 0; j < 26; j++) { const q = frac(noise(j + i * 50) + t * 1.3), d = curve(hand, top, end, q * rise(t, 26.6, 27.8)); billow(c, spray()[j % 2], d[0] + (noise(j + 2) - 0.5) * 26 * (0.4 + q), d[1] + (noise(j + 3) - 0.5) * 26 * (0.4 + q), (5 + 17 * q) * (0.6 + 0.5 * noise(j)), 0.5 * hose * (1 - q * 0.4), j + q * 2); }
        }
      }
      // The rainbow arch in the spray over the robot, and steam as the lava cools outside.
      const arch = gate(t, 27.6, 29, 32.6, 34.4);
      if (arch > 0) {
        for (let i = 0; i < 16; i++) { const a = PI * lerp(1.08, 1.92, frac(noise(i + 60) + t * 0.02)); billow(c, spray()[i % 2], ...polar(x, y + 40 * z, a, 290 * z), (46 + 30 * noise(i)) * z, 0.16 * arch, i + t * 0.2); }
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= arch;
        const R0 = 337 * z, R1 = 232 * z, g = c.createRadialGradient(x, y + 40 * z, R1, x, y + 40 * z, R0), hues = ['#ff6cae', '#7a6cff', '#3c9dff', '#38e08c', '#ffd23c', '#ff9a3d', '#ff4a3d'];
        g.addColorStop(0, rgba(hues[0], 0)); hues.forEach((h, j) => g.addColorStop(0.08 + 0.84 * (j + 0.5) / 7, rgba(h, 0.36))); g.addColorStop(1, rgba(hues[6], 0));
        c.beginPath(); c.arc(x, y + 40 * z, (R0 + R1) / 2, PI * 1.08, PI * 1.92); c.lineCap = 'butt'; c.strokeStyle = g; c.lineWidth = R0 - R1; c.stroke();
        for (let i = 0; i < 40; i++) { const a = PI * lerp(1.08, 1.92, noise(i + 20)), p = polar(x, y + 40 * z, a, lerp(R1, R0, noise(i + 21))); disc(c, p[0], p[1] + 20 * frac(t * 0.3 + noise(i)), 0.8 + 1.6 * noise(i + 22), rgba(white, 0.4 + 0.35 * sin(t * 2 + i))); }
        c.restore();
      }
      const steam = gate(t, 28, 30, 36, 39);
      if (steam > 0) for (const d of sides) for (let i = 0; i < 16; i++) {
        const q = frac(noise(i + 1500 + d) + t * 0.12), s = P.proj([d * (HW - 60), 700 + q * 1000, -1400 + (i % 5) * 800]);
        if (!s) continue;
        billow(c, steamPics()[i % 3], s[0] - d * q * 60, s[1], F / s[2] * (170 + 320 * q), 0.5 * steam * (1 - q) * min(1, q * 6), i + q * d);
      }
      for (const [j, { kp }] of capAt.entries()) {
        const s = sides[j], go = 23.6 + j * 0.5, snap = gate(t, go + 1.8, go + 1.9, go + 2.1, go + 2.8);
        if (snap) { glow(c, kp[0] + 26 * s * z, kp[1], 80, '#ffffff', snap); ring(c, ...kp, 30 + 70 * phase(t, go + 1.8, go + 2.8), ice, 5 * snap); for (let i = 0; i < 12; i++) { const a = i * tau / 12 + j, r0 = 24 + 60 * phase(t, go + 1.8, go + 2.8); line(c, [polar(kp[0], kp[1], a, r0), polar(kp[0], kp[1], a, r0 + 16 * snap)], rgba('#ffe9b0', snap), 2.4); } }
      }
      // The power cut: the lamps die and only the emergency lights breathe, then light comes back a step at a time.
      if (dark > 0) box(c, -X, -Y, 2 * X, 2 * Y, rgba('#02040a', 0.42 * dark));
      // The beacon: red and fast until it locks onto the sigil, then calm and ice blue.
      if (kOn > 0 && sg) {
        const kz = 0.42, dome = [keyAt[0], keyAt[1] - 4 * kz], target = atan2(sg[1] - dome[1], sg[0] - dome[0]);
        const spin = lerp(t * 4, target, lock), col = calm > 0.5 ? ice : siren, L = hypot(sg[0] - dome[0], sg[1] - dome[1]) * (lock > 0.5 ? 1 : 2.4);
        if (calm < 1) {
          c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= kOn * (1 - calm);
          const tip = polar(...dome, spin, L);
          for (const [w, al] of [[0.085, 0.3], [0.06, 0.4], [0.034, 0.5]]) poly(c, [dome, polar(...dome, spin - w, L), polar(...dome, spin + w, L)], fade(c, ...dome, ...tip, rgba(siren, al * 1.5), rgba(siren, al), rgba('#ff8a7a', lock * al)));
          line(c, [dome, tip], rgba(white, 0.7 * lock), 3);
          for (let i = 0; i < 16; i++) { const q = frac(noise(i + 5) + t * 0.5), p = mix(dome, tip, q); disc(c, p[0] + (noise(i + 6) - 0.5) * 30 * q, p[1] + (noise(i + 7) - 0.5) * 30 * q, 1.4, rgba(white, 0.6 * lock)); }
          if (lock > 0.5) { glow(c, ...tip, 140, siren, lock); glow(c, ...tip, 50, '#fff0c0', lock * (1 - burn)); }
          c.restore();
        }
        glow(c, ...dome, 90 + 60 * calm, col, kOn * (0.8 + 0.2 * sin(t * (5 - 3 * calm))));
        place(key, ...keyAt, kz, 0, kOn * show);
      } else place(key, ...keyAt, 0.42, 0, 0);
      const clear = rise(t, 36.4, 39.5);
      if (clear > 0 && clear < 1) { ring(c, x, y, clear * 1.6 * max(X, Y), rgba(ice, 0.35), 40 * (1 - clear)); ring(c, x, y, clear * 1.6 * max(X, Y), ice, 12 * (1 - clear)); }
      if (t < 2.5) box(c, -X, -Y, 2 * X, 2 * Y, rgba('#08111f', 1 - rise(t, 0, 2.5)));
      // The bay fades as one picture, so nothing shows through anything else on the way out.
      if (fadeOut > 0) for (const q of [b, c]) { q.save(); q.globalCompositeOperation = 'destination-out'; box(q, -X, -Y, 2 * X, 2 * Y, rgba('#000000', fadeOut)); q.restore(); }
    }, undefined, 41.3).finished;
  }
  const sign1 = v => v < 0 ? -1 : 1;
  const strongest = (points, p, n) => points.filter(q => q.power > 0.02).map(q => [q, q.power / (1 + ((q.at[0] - p[0]) ** 2 + (q.at[1] - p[1]) ** 2 + (q.at[2] - p[2]) ** 2) / (q.reach * q.reach))]).sort((a, b) => b[1] - a[1]).slice(0, n).map(q => q[0]);

  const flight = { duration: 41000, wake: false, trail, land };
  themes.gogofive = {
    models: LITE ? 'light' : 'full',
    bench: { covers: true, moments: [21, 40, 53, 75, 87, 108] },
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
