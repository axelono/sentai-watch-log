// Shinkenger (2009) · The Last Stroke. Rebuilt by Claude on the modelled kit (2026-12-26), from the plan agreed with Axel that
// day. A castle town at night, drawn like an old woodblock print, stands as painted stage flats; the red river of the dead
// comes up through every gap between them, and it is the only thing in the picture that is really in 3D. One stagehand in
// black steers a lantern boat with the part (30, the chest crest) through the flood, and holds the river back by writing: the
// samurai houses' banners hang blank, and a character does nothing until its last stroke lands, then becomes what it says.
// 木 a tree, 火 fire, 土 the ground, then 大 by mistake (the wave grows), one more line makes it 天 (the sky takes the wave),
// and 水 goes across the castle gate in the river's own red. The crest stamps the print like its seal and locks into the robot.
// One clock T runs through the three acts. World units are the robot's (it is 535 tall); y up, the camera mostly looks to +z.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, rise, noise, disc, glow, theatre, rgba, light, deep, space, model, rig } = root.SentaiKeyTurnKit.canvas;
  const { aim } = space;
  const { robotLook, mats, lamps, lathe: lathe0, ball: ball0, tube: tube0, plate, block: block0, join, move, texture: texture0, faces: facesOf, paint, robotRig, robot, turn, beams, vec, drawing, sheet, puff, billow, flames, grain, figure } = model;
  const { sin, cos, PI, min, max, floor, hypot, abs, atan2, sqrt, round, exp } = Math;
  const { add, sub, dot, cross, norm, mix: mid, app, mul } = vec;
  const ACT2 = 52, ACT3 = 104, END = 166;
  // On a phone the models come in a light set: the same shapes and movements with fewer faces (kit: canvas.lightSet).
  const LITE = root.SentaiKeyTurnKit.canvas.lightSet(), less = (n, least, k = 0.6) => LITE ? min(n, max(least, round(n * k))) : n;
  let seen = { x0: -800, y0: -500, x1: 800, y1: 500, px: 1 };
  const faces = (c, P, M, pl, B, o) => facesOf(c, P, M, pl, null, { beams: B, ...o, lean: seen });
  const tube = (pts, r, n, m, o) => tube0(pts, r, less(n, 4), m, o), ball = (r, m, n = 12, rows = 7) => ball0(r, m, less(n, 6), less(rows, 4)), lathe = (p, n, m, o) => lathe0(p, less(n, 8), m, o);
  const box = (w, h, d, m, at = [0, 0, 0], tn) => move(block0(w, h, d, m, { bevel: 0 }), { at, turn: tn });
  const texture = (w, h, paint) => { const t = texture0(w, h, paint); t.again = paint; return t; };
  const lazy = f => { let v; return () => v ||= f(); };
  const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const hold = (t, a, b, c, d) => rise(t, a, b) * (1 - rise(t, c, d));
  const unit = x => clamp(x, 0, 1), go = (t, a, b) => unit((t - a) / (b - a));
  const lay = (c, f, mode = 'lighter') => { c.save(); c.globalCompositeOperation = mode; f(); c.restore(); };
  const away = (P, p) => hypot(p[0] - P.pos[0], p[1] - P.pos[1], p[2] - P.pos[2]);
  const spot = (c, P, p, r, col, a) => { if (a <= 0.004) return; const q = P.proj(p); if (q && q[2] > 20) glow(c, q[0], q[1], min(1100, r * P.f / q[2]), col, min(1, a) * unit((q[2] - 20) / 60)); };
  const bump = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a));
  const thud = (T, at, d = 0.7) => T < at || T > at + d ? 0 : (1 - (T - at) / d) ** 2 * sin((T - at) * 42);
  // A smooth path through [t, [numbers]] keys, for cameras and the boat.
  function route(keys) {
    return t => {
      const n = keys.length; if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1];
      let i = 0; while (t > keys[i + 1][0]) i++;
      const [t1, b] = keys[i], [t2, d] = keys[i + 1], [t0, a] = keys[i - 1] || [2 * t1 - t2, b], [t3, e] = keys[i + 2] || [2 * t2 - t1, d], h = t2 - t1, u = (t - t1) / h, u2 = u * u, u3 = u2 * u;
      return b.map((v, k) => { const m1 = i ? (d[k] - a[k]) / (t2 - t0) * h : 0, m2 = i < n - 2 ? (e[k] - v) / (t3 - t1) * h : 0; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * d[k] + (u3 - u2) * m2; });
    };
  }
  // Holds between keys and eases from one to the next: [[t, value], ...].
  const steps = keys => t => { const n = keys.length; if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < n; i++) if (t < keys[i][0]) { const [a, u] = keys[i - 1], [b, v] = keys[i]; return u === v ? u : lerp(u, v, rise(t, a, b)); } return keys[n - 1][1]; };
  // A turn whose local y runs along d (for the brush, the pole, a hand reaching up).
  function along(d, up = [0, 0, 1]) { const y = norm(d); let x = cross(y, up); if (hypot(...x) < 1e-4) x = cross(y, [1, 0, 0]); x = norm(x); const z = cross(x, y); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; }

  // ---- Colours of the print. ----
  const INK = '#1b1411', PAPER = '#efe4c8', SEAL = '#c42a20', GOLD = '#f0c24b';
  const SKY = ['#121c36', '#24365e', '#4a5f8a', '#8f9bb0'], ROOF = '#3d475a', ROOFD = '#262c3a', PLASTER = '#e9e0c9', WOOD = '#5c3b25', WOODD = '#3a2416', LAMP = '#ffcf6a';
  const RED = { deep: [52, 3, 9], mid: [150, 16, 30], lit: [255, 96, 84], foam: [255, 196, 182] }, CLEAR = { deep: [8, 22, 44], mid: [40, 86, 124], lit: [168, 214, 236], foam: [236, 246, 252] };

  // ---- Woodblock pictures, painted once: flat colour, a key line round everything, paper grain over the lot. ----
  const outline = (c, w = 3) => { c.lineWidth = w; c.strokeStyle = INK; c.stroke(); };
  const shape = (c, pts, fill, w = 3) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = fill; c.fill(); if (w) outline(c, w); };
  const bokashi = (c, x0, y0, x1, y1, cols) => { const g = c.createLinearGradient(x0, y0, x1, y1); cols.forEach((v, i) => g.addColorStop(i / (cols.length - 1), v)); return g; };
  const paperGrain = (c, w, h, seed, a = 0.12) => { c.globalCompositeOperation = 'source-atop'; grain.speckle(c, w, h, w * h / 70, seed, ['#000000', '#ffffff', '#6b4a2a'], a, 1.6); for (let i = 0; i < w / 6; i++) { c.fillStyle = rgba('#ffffff', 0.04 * noise(i + seed)); c.fillRect(noise(i + seed + 1) * w, 0, 1 + 2 * noise(i + seed + 2), h); } };
  // A tiled roof seen from the front: a sweep of grey with rows of tiles and a ridge, its eaves lifting at the ends.
  function roof(c, x0, x1, y, h, lift = 10) {
    const w = x1 - x0; shape(c, [[x0 - 12, y + lift * 0.4], [x0 + w * 0.08, y - h], [x1 - w * 0.08, y - h], [x1 + 12, y + lift * 0.4], [x1 - 4, y + 2], [x0 + 4, y + 2]], bokashi(c, 0, y - h, 0, y, [ROOFD, ROOF, '#56627a']), 3);
    c.strokeStyle = rgba(INK, 0.55); c.lineWidth = 1.4; for (let x = x0 + 8; x < x1 - 4; x += 9) { c.beginPath(); c.moveTo(x, y - h + 4); c.lineTo(x + (x - (x0 + x1) / 2) * 0.05, y - 1); c.stroke(); }
    shape(c, [[x0 + w * 0.06, y - h - 6], [x1 - w * 0.06, y - h - 6], [x1 - w * 0.07, y - h + 1], [x0 + w * 0.07, y - h + 1]], ROOFD, 2.5);
  }
  function lattice(c, x, y, w, h, col = WOOD) { shape(c, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], col, 2.5); c.strokeStyle = rgba(INK, 0.7); c.lineWidth = 1.5; for (let i = x + 5; i < x + w; i += 6) { c.beginPath(); c.moveTo(i, y + 2); c.lineTo(i, y + h - 2); c.stroke(); } }
  function windowLit(c, x, y, w, h) { shape(c, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], bokashi(c, 0, y, 0, y + h, ['#ffe7a8', LAMP, '#d8902e']), 2); c.strokeStyle = rgba(INK, 0.8); c.lineWidth = 1.2; for (let i = 1; i < 3; i++) { c.beginPath(); c.moveTo(x + w * i / 3, y); c.lineTo(x + w * i / 3, y + h); c.stroke(); } c.beginPath(); c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.stroke(); }
  // A row of town houses, two storeys, for the flats along the canal. One picture per seed.
  const housePic = seed => texture(720, 300, (c, W, H) => {
    let x = 0, k = 0;
    while (x < W) {
      const w = 110 + 70 * noise(seed * 9 + k), two = noise(seed * 9 + k + 0.3) > 0.3, top = two ? 70 + 20 * noise(k + seed) : 140, x1 = min(W + 20, x + w);
      shape(c, [[x, top], [x1, top], [x1, H], [x, H]], bokashi(c, 0, top, 0, H, [PLASTER, '#d9cdb0']), 3);
      if (two) { roof(c, x, x1, top + 6, 22, 8); windowLit(c, x + w * 0.2, top + 22, w * 0.22, 26); if (noise(k + seed * 3) > 0.4) windowLit(c, x + w * 0.58, top + 22, w * 0.22, 26); }
      roof(c, x - 6, x1 + 6, 172, 26, 14);
      lattice(c, x + 6, 182, w * 0.55, 80); shape(c, [[x + w * 0.65, 182], [x1 - 8, 182], [x1 - 8, 212], [x + w * 0.65, 212]], noise(k + seed) > 0.5 ? '#2b3a62' : '#7a2a22', 2.5);
      c.fillStyle = rgba(PAPER, 0.9); c.font = 'bold 14px serif'; c.fillRect(x + w * 0.65 + 6, 186, 2, 22);
      if (noise(k + seed * 5) > 0.45) { const lx = x + w * 0.9; c.beginPath(); c.ellipse(lx, 228, 9, 13, 0, 0, tau); c.fillStyle = bokashi(c, 0, 215, 0, 241, ['#fff0b8', '#ff9a3a']); c.fill(); outline(c, 2); }
      shape(c, [[x, 262], [x1, 262], [x1, H], [x, H]], '#4a4f57', 2.5);
      x = x1; k++;
    }
    paperGrain(c, W, H, seed * 31);
  });
  // A samurai house's wall: white plaster, a tile cap, black boards below and a small roofed gate; pines behind it.
  const wallPic = seed => texture(720, 300, (c, W, H) => {
    for (let i = 0; i < 5; i++) { const x = 60 + i * 150 + 40 * noise(i + seed), r = 50 + 20 * noise(i + seed + 2); c.beginPath(); c.ellipse(x, 90, r * 1.3, r * 0.7, 0, 0, tau); c.fillStyle = bokashi(c, 0, 40, 0, 140, ['#3f5f4a', '#22382c']); c.fill(); outline(c, 2.5); }
    shape(c, [[0, 140], [W, 140], [W, H], [0, H]], bokashi(c, 0, 140, 0, H, [PLASTER, '#d6caae']), 3); roof(c, -10, W + 10, 146, 18, 6);
    shape(c, [[0, 215], [W, 215], [W, H], [0, H]], '#2b2621', 3); c.strokeStyle = rgba(PAPER, 0.5); c.lineWidth = 1.2; for (let x = 0; x < W; x += 24) { c.beginPath(); c.moveTo(x, 215); c.lineTo(x + 12, H); c.stroke(); c.beginPath(); c.moveTo(x + 24, 215); c.lineTo(x + 12, H); c.stroke(); }
    const gx = 260 + 160 * noise(seed); roof(c, gx - 20, gx + 150, 150, 34, 18); shape(c, [[gx, 152], [gx + 130, 152], [gx + 130, H], [gx, H]], WOODD, 3); shape(c, [[gx + 10, 168], [gx + 120, 168], [gx + 120, H], [gx + 10, H]], WOOD, 2);
    c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(gx + 65, 168); c.lineTo(gx + 65, H); c.stroke();
    paperGrain(c, W, H, seed * 17 + 3);
  });
  // The castle on its hill, far off: a mound with pines, stone walls, a keep of three roofs and lit windows.
  const castlePic = lazy(() => texture(1000, 560, (c, W, H) => {
    shape(c, [[0, H], [60, 380], [260, 300], [520, 270], [760, 300], [940, 380], [W, H]], bokashi(c, 0, 270, 0, H, ['#3a4c48', '#1f2a2a']), 3);
    for (let i = 0; i < 18; i++) { const x = 40 + i * 54 + 20 * noise(i), y = 330 + 50 * abs(i - 9) / 9 + 20 * noise(i + 4); c.beginPath(); c.ellipse(x, y, 30, 14, 0, 0, tau); c.fillStyle = '#273b33'; c.fill(); outline(c, 2); }
    shape(c, [[330, 300], [690, 300], [670, 240], [350, 240]], bokashi(c, 0, 240, 0, 300, ['#8c8a80', '#5e5c55']), 3);
    c.strokeStyle = rgba(INK, 0.6); c.lineWidth = 1.4; for (let y = 250; y < 300; y += 12) for (let x = 340 + (y % 24); x < 680; x += 26) { c.strokeRect(x, y, 26, 12); }
    const tier = (y, w, h) => { shape(c, [[512 - w / 2, y], [512 + w / 2, y], [512 + w / 2, y - h], [512 - w / 2, y - h]], PLASTER, 3); windowLit(c, 512 - w * 0.3, y - h * 0.72, w * 0.16, h * 0.42); windowLit(c, 512 + w * 0.14, y - h * 0.72, w * 0.16, h * 0.42); roof(c, 512 - w / 2 - 14, 512 + w / 2 + 14, y - h + 4, 26, 18); };
    tier(240, 250, 60); tier(154, 190, 54); tier(76, 130, 48);
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(512 + s * 50, 2); c.quadraticCurveTo(512 + s * 66, -6, 512 + s * 60, 16); c.lineTo(512 + s * 46, 14); c.closePath(); c.fillStyle = GOLD; c.fill(); outline(c, 2); }
    paperGrain(c, W, H, 91);
  }));
  // The castle gate: a great tiled roof, posts, two doors of pale cypress with iron bands (the last character goes across them).
  const GATEW = 1024, GATEH = 640, DOOR = [182, 200, 842, 600];
  const gatePic = lazy(() => texture(GATEW, GATEH, (c, W, H) => {
    shape(c, [[0, 560], [W, 560], [W, H], [0, H]], bokashi(c, 0, 560, 0, H, ['#8a877c', '#4d4b45']), 3);
    c.strokeStyle = rgba(INK, 0.6); c.lineWidth = 1.4; for (let y = 568; y < H; y += 18) for (let x = (y % 36); x < W; x += 40) c.strokeRect(x, y, 40, 18);
    for (const x of [120, 842]) { shape(c, [[x, 170], [x + 62, 170], [x + 62, 600], [x, 600]], bokashi(c, x, 0, x + 62, 0, ['#2a1a10', WOOD, '#2a1a10']), 3); }
    shape(c, [[DOOR[0], DOOR[1]], [DOOR[2], DOOR[1]], [DOOR[2], DOOR[3]], [DOOR[0], DOOR[3]]], bokashi(c, 0, 200, 0, 600, ['#e3cfa2', '#d4bb88', '#c2a674']), 3);
    c.strokeStyle = rgba('#7a5a34', 0.5); c.lineWidth = 1.2; for (let x = DOOR[0] + 22; x < DOOR[2]; x += 22) { c.beginPath(); c.moveTo(x + 3 * noise(x), DOOR[1]); c.lineTo(x, DOOR[3]); c.stroke(); }
    c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(512, DOOR[1]); c.lineTo(512, DOOR[3]); c.stroke();
    for (const y of [236, 560]) { shape(c, [[DOOR[0], y], [DOOR[2], y], [DOOR[2], y + 16], [DOOR[0], y + 16]], '#3a3a40', 2.5); for (let x = DOOR[0] + 16; x < DOOR[2]; x += 30) disc(c, x, y + 8, 3.4, '#9aa0a8'); }
    shape(c, [[90, 172], [934, 172], [934, 196], [90, 196]], WOODD, 3);
    roof(c, 40, 984, 160, 96, 46); roof(c, 200, 824, 66, 46, 26);
    for (const s of [-1, 1]) { const x = 512 + s * 300; c.beginPath(); c.moveTo(x, 6); c.quadraticCurveTo(x + s * 26, -8, x + s * 18, 22); c.lineTo(x, 20); c.closePath(); c.fillStyle = GOLD; c.fill(); outline(c, 2); }
    for (const x of [60, 964]) { shape(c, [[x - 18, 470], [x + 18, 470], [x + 14, 560], [x - 14, 560]], '#7c7a70', 2.5); shape(c, [[x - 24, 430], [x + 24, 430], [x + 18, 470], [x - 18, 470]], bokashi(c, 0, 430, 0, 470, ['#fff0b0', LAMP]), 2.5); roof(c, x - 30, x + 30, 432, 14, 6); }
    paperGrain(c, W, H, 77);
  }));
  // A banner, blank: white cloth with a sleeve at the top and a faint border. The characters are written on it as the film plays.
  const bannerPic = lazy(() => texture(140, 400, (c, W, H) => { c.fillStyle = bokashi(c, 0, 0, W, 0, ['#d7cfbd', '#f6f0e2', '#ece4d2', '#d2c8b2']); c.fillRect(0, 0, W, H); c.fillStyle = '#c9bfa8'; c.fillRect(0, 0, W, 18); c.strokeStyle = rgba(INK, 0.6); c.lineWidth = 3; c.strokeRect(2, 2, W - 4, H - 4); paperGrain(c, W, H, 11, 0.08); }));
  // What the first characters become, in the same printed style.
  const treePic = lazy(() => texture(640, 700, (c, W, H) => {
    shape(c, [[300, H], [290, 420], [250, 300], [170, 220], [205, 210], [280, 280], [300, 160], [335, 160], [345, 290], [430, 210], [455, 228], [370, 330], [350, 440], [345, H]], bokashi(c, 280, 0, 360, 0, ['#2e1c10', '#6b452a', '#3a2414']), 3);
    for (const [x, y, r] of [[320, 120, 120], [180, 200, 100], [460, 190, 105], [250, 70, 80], [400, 70, 86], [110, 290, 70], [530, 290, 72]]) { c.beginPath(); for (let k = 0; k < 7; k++) { const a = PI + k / 6 * PI; c.arc(x + cos(a) * r * 0.75, y + sin(a) * r * 0.35, r * 0.32, a - 1.4, a + 1.4); } c.closePath(); c.fillStyle = bokashi(c, 0, y - r * 0.6, 0, y + r * 0.4, ['#6f9a52', '#3b6236', '#22402a']); c.fill(); outline(c, 3); }
    for (let i = 0; i < 6; i++) { const x = 320 + (i - 2.5) * 60; c.beginPath(); c.moveTo(320, H - 20); c.quadraticCurveTo(x, H - 30, x + (i - 2.5) * 30, H); c.lineWidth = 12 - abs(i - 2.5) * 2; c.strokeStyle = '#4a2f1c'; c.stroke(); }
    paperGrain(c, W, H, 23);
  }));
  const flamePic = lazy(() => texture(520, 360, (c, W, H) => {
    for (let k = 0; k < 7; k++) { const x = 40 + k * 72, h = 220 + 110 * noise(k + 3); c.beginPath(); c.moveTo(x - 46, H); c.bezierCurveTo(x - 60, H - h * 0.5, x + 30, H - h * 0.6, x - 4, H - h); c.bezierCurveTo(x + 40, H - h * 0.7, x + 70, H - h * 0.4, x + 46, H); c.closePath(); c.fillStyle = bokashi(c, 0, H - h, 0, H, ['#ffe38a', '#ff8a24', '#d83a12']); c.fill(); outline(c, 3); c.beginPath(); c.moveTo(x - 20, H); c.quadraticCurveTo(x - 10, H - h * 0.4, x, H - h * 0.55); c.quadraticCurveTo(x + 22, H - h * 0.3, x + 22, H); c.fillStyle = '#fff4c4'; c.fill(); }
    paperGrain(c, W, H, 41, 0.08);
  }));
  const earthPic = lazy(() => texture(900, 300, (c, W, H) => {
    const cols = ['#8a6a3c', '#6e4e2a', '#a07c46', '#5a3e22', '#7c5a32'];
    for (let k = 4; k >= 0; k--) { const y0 = 40 + k * 50; c.beginPath(); c.moveTo(0, H); c.lineTo(0, y0); for (let x = 0; x <= W; x += 30) c.lineTo(x, y0 + 10 * sin(x * 0.02 + k * 2) + 6 * noise(x + k)); c.lineTo(W, H); c.closePath(); c.fillStyle = cols[k]; c.fill(); outline(c, 2.5); }
    for (let i = 0; i < 40; i++) { const x = noise(i + 5) * W, y = 60 + noise(i + 6) * 220; c.beginPath(); c.ellipse(x, y, 10 + 12 * noise(i), 6 + 5 * noise(i + 1), 0, 0, tau); c.fillStyle = '#9a958a'; c.fill(); outline(c, 1.6); }
    for (let x = 6; x < W; x += 14) { c.beginPath(); c.moveTo(x, 44); c.lineTo(x + 4, 22 + 10 * noise(x)); c.lineTo(x + 8, 44); c.fillStyle = '#4e7a3a'; c.fill(); }
    paperGrain(c, W, H, 61);
  }));
  // The printed clouds that 天 brings down to take the wave.
  const cloudPic = lazy(() => texture(800, 360, (c, W, H) => {
    for (let k = 0; k < 9; k++) { const x = 90 + k * 80 + 30 * noise(k), y = 120 + 120 * noise(k + 2), r = 60 + 40 * noise(k + 4); c.beginPath(); c.arc(x, y, r, 0, tau); c.fillStyle = bokashi(c, 0, y - r, 0, y + r, ['#fbf6e6', '#d8d8d6', '#a7aebb']); c.fill(); outline(c, 3); c.beginPath(); c.arc(x, y, r * 0.55, PI * 1.1, PI * 1.9); c.lineWidth = 2; c.strokeStyle = rgba(INK, 0.6); c.stroke(); }
    paperGrain(c, W, H, 71, 0.08);
  }));
  // The robot, still only a printed shape in the sky: its drawing in one indigo, like a block printed faintly.
  let giantPic = null; const giantSrc = lazy(() => { const pic = drawing(root.SentaiRobot.render(29, { cradle: false }), 400, 560); pic.ready?.then(() => { giantPic = texture(400, 560, g => { g.drawImage(pic, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#5f6f96'; g.fillRect(0, 0, 400, 560); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.5; g.drawImage(pic, 0, 0); }); }); return pic; });
  let crestPic = null; const crestSrc = lazy(() => { const pic = drawing(root.SentaiRobot.render([30], { cradle: false }), 352, 184, '156 126 88 46'); pic.ready?.then(() => { crestPic = texture(352, 184, g => { g.drawImage(pic, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = SEAL; g.fillRect(0, 0, 352, 184); }); }); return pic; });

  // ---- The town: painted flats standing in the river, like the wings of a stage. Each faces -z. ----
  // A flat is a sheet from x0 to x1 at z, from y0 up to y1. Its back is bare boards and braces (seen when the camera turns).
  const backPic = lazy(() => texture(256, 128, (c, W, H) => { c.fillStyle = bokashi(c, 0, 0, 0, H, ['#9a7a52', '#7a5c3a']); c.fillRect(0, 0, W, H); c.strokeStyle = rgba(INK, 0.45); c.lineWidth = 2; for (let x = 0; x < W; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } c.lineWidth = 6; c.strokeStyle = '#5a3e22'; c.beginPath(); c.moveTo(0, H * 0.3); c.lineTo(W, H * 0.3); c.moveTo(0, H); c.lineTo(W, 0); c.stroke(); grain.speckle(c, W, H, 300, 3, ['#000000', '#ffffff'], 0.12, 2); }));
  const pics = {}; const pic = (kind, seed) => pics[kind + seed] ||= kind === 'house' ? housePic(seed) : wallPic(seed);
  const CANAL = 70, ROWS = [130, 400, 680, 960, 1240], FLATS = [];
  ROWS.forEach((z, r) => { for (const s of [-1, 1]) { const cut = 360 + 120 * noise(r * 5 + s), kind = (k) => (r + k + (s > 0 ? 1 : 0)) % 2 ? 'wall' : 'house'; FLATS.push({ x0: s > 0 ? CANAL : -cut + 14, x1: s > 0 ? cut - 14 : -CANAL, z: z + 18 * noise(r + s), y0: -50, y1: 112, kind: kind(0), seed: r * 2 + (s > 0 ? 1 : 0) }); FLATS.push({ x0: s > 0 ? cut + 16 : -1000, x1: s > 0 ? 1000 : -cut - 16, z: z + 40, y0: -50, y1: 118, kind: kind(1), seed: r * 2 + 11 + (s > 0 ? 1 : 0) }); } });
  const GZ = 1650, GATE = { x0: -270, x1: 270, z: GZ, y0: -30, y1: -30 + 540 * GATEH / GATEW }, CASTLE = { x0: -900, x1: 900, z: 2700, y0: -80, y1: -80 + 1800 * 560 / 1000 };
  const SIDE = [{ x0: -1100, x1: -262, z: GZ + 6, y0: -40, y1: 150, kind: 'wall', seed: 40 }, { x0: 262, x1: 1100, z: GZ + 6, y0: -40, y1: 150, kind: 'wall', seed: 41 }];
  // The paper shivers when something heavy lands (the stamp, the giant's step): a bend that runs along the flat.
  let shiver = 0;
  const flatAt = (f, w = 0) => (u, v) => { const x = lerp(f.x0, f.x1, u), y = lerp(f.y1, f.y0, v); return [x, y, f.z + w * sin(u * 9 + v * 3) * (1 - v) * 8 + shiver * 6 * sin(u * 13 + v * 5 + f.z)]; };
  function flatItem(out, c, P, f, picF, o = {}) {
    const mx = (f.x0 + f.x1) / 2, d = deepOf(P, f.z);
    const q0 = P.proj([f.x0, f.y0, f.z]), q1 = P.proj([f.x1, f.y1, f.z]), q2 = P.proj([mx, f.y1, f.z]);
    if (!q0 && !q1 && !q2) return;
    out.push({ d: d + (o.bias || 0), draw: () => {
      c.save(); if (o.a !== undefined) c.globalAlpha *= o.a;
      sheet(c, P, flatAt(f, o.wave || 0), picF, { nu: o.nu || 3, nv: o.nv || 1, back: o.both ? picF : backPic() });
      o.after?.(); c.restore();
    } });
  }
  // The ground under the town is paper too, a dark printed slate, so the river has something to rise over.
  function floor1(c, P, T) {
    const g = (x, z) => P.proj([x, -2, z]), pts = [[-1400, -600], [1400, -600], [1400, 3200], [-1400, 3200]].map(([x, z]) => [x, -2, z]);
    lie(c, P, pts, T > INK0 ? '#232a38' : '#10131c');
  }

  // ---- The river of the dead: the one thing here that is really in 3D. Its surface is painted pixel by pixel into a small
  // picture (no WebGL): each pixel finds its own ripple, and from it what the water mirrors there (sky, moon, the lit
  // houses, the lanterns, the fire) and how much of its own red shows. The town is then painted far to near, and every
  // stretch of water between two flats is filled from that picture, so the light runs on unbroken from flat to flat. ----
  // Times of the story, used by the water, the boat and the writing.
  const K = { 木: 30.6, 火: 44.8, 土: 63.8, 大: 77.6, 天: 86.0, 水: 119.6 }, WAVE0 = 66, SKYUP = 87.2, INK0 = 105.8;
  const BAN = [{ ch: '木', x: 116, z: 372 }, { ch: '火', x: -116, z: 652 }, { ch: '土', x: 116, z: 932 }, { ch: '天', x: -116, z: 1212 }], BNW = 88;
  const MOAT = 1296;
  const levelAt = T => T < 104 ? lerp(4, 30, rise(T, 6, 18)) + 6 * rise(T, 40, 52) + 10 * rise(T, 92, 100) : lerp(46, 26, rise(T, INK0, 114));
  // The last character draws the river in like a cloth: its tail leaves the far end of the town and runs up to the moat.
  const TAIL = route([[INK0, [-900]], [111.8, [700]], [115.8, [1262]], [117.6, [MOAT + 10]]]), tailZ = T => T < INK0 ? -9000 : TAIL(T)[0];
  // The wave behind the boat: where its crest is and how tall. 大 makes it bigger; 天 lifts it away into the sky.
  const waveZ = T => T < WAVE0 ? 700 : lerp(lerp(790, 850, rise(T, WAVE0, 76)), 916, rise(T, 77.6, 80)) - 160 * rise(T, SKYUP, 96);
  const waveA = T => (T < WAVE0 ? 0 : 230 * rise(T, WAVE0, 75) + 200 * rise(T, K.大 + 0.2, K.大 + 3.4)) * (1 - rise(T, SKYUP, 95.5));
  function heightAt(x, z, T) {
    const tail = tailZ(T); if (z < tail - 130 && z < MOAT) return 0;
    let y = levelAt(T) + 4.4 * sin(0.013 * x + 0.021 * z - 1.5 * T) + 3.4 * sin(0.031 * z - 0.012 * x - 1.9 * T) + 2.2 * sin(0.045 * x + 0.02 * z + 1.7 * T);
    if (T < 16) for (let r = 0; r < ROWS.length; r++) { const dz = z - ROWS[r] - 30; y += 16 * hold(T, 5 + r * 0.7, 8 + r * 0.7, 12, 16) * exp(-dz * dz / 2400); }
    // 木 holds it back: it piles up behind the tree and falls away in front
    const tr = rise(T, K.木, K.木 + 2.4) * (1 - rise(T, 50, 58)); if (tr) y += tr * 30 * (1 / (1 + exp((z - BAN[0].z) / 30)) - 0.4);
    const fr = rise(T, K.火, K.火 + 1.6) * (1 - rise(T, 56, 62)); if (fr) { const dz = z - BAN[1].z - 30; y -= fr * 26 * exp(-dz * dz / 16000); }
    // it heaps up under the wave, and a swell runs on ahead of it
    const wa = waveA(T); if (wa > 0) { const d = z - waveZ(T); y += wa * 0.1 * exp(-d * d / 26000) + (d > 0 ? wa * 0.045 * exp(-d / 170) * sin(d * 0.04 - T * 2.6) : 0); }
    if (T > INK0) {
      const m = rise(T, 110, 121) * unit((z - MOAT + 160) / 160); if (m) y = lerp(y, 7 + 0.7 * sin(0.03 * x + T) + 0.5 * sin(0.05 * z - 1.2 * T), m);
      if (z <= MOAT) y = max(0, y * unit((z - tail + 130) / 130) ** 0.6 * (1 - rise(T, 117.2, 118.4)) + 12 * exp(-(((z - tail) / 60) ** 2)) * (1 - rise(T, 117, 118.2)));
    }
    return y;
  }
  // How red the water is: dark night water at first, red from the gaps out; at the end the moat gives up its last red to the brush.
  function redAt(x, z, T) {
    if (T < 20) { let d = 1e9; for (const z0 of ROWS) d = min(d, abs(z - z0 - 30)); return unit((T - 5.4) / 3.4 - d / 260 - abs(x) / 3000); }
    return T < 115 ? 1 : 1 - rise(T, K.水 - 3.4 + max(0, 5 - hypot(x, z - 1500) / 150) * 0.55, K.水 + 0.6 + max(0, 5 - hypot(x, z - 1500) / 150) * 0.35);
  }
  const MOON = norm([-0.62, 0.6, 0.51]);
  // A tile of ripples: its slopes across and along, and its height, from waves that all fit the tile.
  const RT = 256, ripples = lazy(() => {
    const gx = new Float32Array(RT * RT), gz = new Float32Array(RT * RT), h = new Float32Array(RT * RT), W = list(20, i => { const a = (noise(i + 2) - 0.5) * 2.5 + (i % 5 === 0 ? 1.4 : 0), k = 2 + 13 * noise(i + 40) ** 1.5; return { u: round(k * sin(a)), v: round(k * cos(a)) || 1, p: noise(i + 60) * tau }; });
    for (const w of W) { const kk = hypot(w.u, w.v), am = 1 / kk; for (let j = 0; j < RT; j++) for (let i = 0; i < RT; i++) { const t = (w.u * i + w.v * j) / RT * tau + w.p, e = exp(1.3 * (sin(t) - 1)), n = j * RT + i; h[n] += am * e; const s = 1.3 * cos(t) * e / kk; gx[n] += s * w.u; gz[n] += s * w.v; } }
    return { gx, gz, h };
  });
  // Small copies of what stands in the water, to mirror: [r, g, b, a] of each point.
  // Painted small a second time on a canvas kept in memory: reading the big picture back would stall the page.
  const thumb = (pic, w, h) => { const t = root.document.createElement('canvas'); t.width = w; t.height = h; const c = t.getContext('2d', { willReadFrequently: true }); if (pic.again) { c.lineCap = c.lineJoin = 'round'; c.scale(w / pic.width, h / pic.height); pic.again(c, pic.width, pic.height); } else c.drawImage(pic, 0, 0, w, h); return { w, h, d: c.getImageData(0, 0, w, h).data }; };
  const thumbs = new Map(), thumbOf = (pic, w, h) => { let t = thumbs.get(pic); if (!t) thumbs.set(pic, t = thumb(pic, w, h)); return t; };
  let gateT = null, gateAtT = -9, giantThumb = lazy(() => {
    // the robot as the water sees it: horns, wings, red shoulders, blue arms and shins, red boots
    const R = ['...yy...', '..yyyy..', 'w..ww..w', 'wrrwwrrw', 'wrrbbrrw', 'wbbggbbw', '.bbwwbb.', '.bbggbb.', '.w.rr.w.', '...gg...', '..w..w..', '..w..w..', '..b..b..', '..b..b..', '.rr..rr.', '.rr..rr.'], C = { y: [214, 160, 60], w: [186, 190, 204], r: [196, 40, 44], b: [44, 62, 160], g: [92, 96, 108] }, d = new Uint8ClampedArray(8 * 16 * 4);
    R.forEach((l, j) => [...l].forEach((k, i) => { const v = C[k], n = (j * 8 + i) * 4; if (v) { d[n] = v[0]; d[n + 1] = v[1]; d[n + 2] = v[2]; d[n + 3] = 255; } })); return { w: 8, h: 16, d };
  });
  function gateThumb(T) {
    const k = T < 106 ? 0 : T > 122 ? 1e3 : floor(T * 4); if (gateT && k === gateAtT) return gateT; gateAtT = k; const w = 128, h = 80;
    // the strokes are stamped straight into the small copy, point by point along each path
    const base = thumbOf(gatePic(), w, h); if (T <= 106) return gateT = base; const d = new Uint8ClampedArray(base.d), pr = progress(WRITE[4], T);
    pathOf().水.forEach((st, i) => { for (let j = 0; j <= 60 && j / 60 <= pr[i]; j++) { const u = j / 60, q = strokePt(st, u), x = (512 + 236 * q[0]) / 1024 * w, y = (398 + 182 * q[1]) / 640 * h, r = BW * widthOf(st.kind, u) * 236 / 1024 * w; for (let b = floor(y - r); b <= y + r; b++) for (let a = floor(x - r); a <= x + r; a++) if (a >= 0 && b >= 0 && a < w && b < h && hypot(a + 0.5 - x, b + 0.5 - y) <= r + 0.3) { const n = (b * w + a) * 4; d[n] = 208; d[n + 1] = 20; d[n + 2] = 36; } } });
    return gateT = { w, h, d };
  }
  function mirrors(T) {
    const L = [...FLATS, ...SIDE].map(f => ({ z: f.z, x0: f.x0, x1: f.x1, y0: f.y0, y1: f.y1, t: thumbOf(pic(f.kind, f.seed), 96, 32) }));
    L.push({ ...GATE, t: gateThumb(T) }, { ...CASTLE, t: thumbOf(castlePic(), 128, 72) });
    if (T > LAND - 0.4) L.push({ ...GIANT1, t: giantThumb() });
    return L.sort((a, b) => a.z - b.z);
  }
  // The picture itself. Sheets of points go in (the river round the camera, the wave), nearest first; a depth test keeps the front one.
  const UX = LITE ? 7.4 : 5, UY = LITE ? 5.6 : 3.8, AT = 11; let wet0 = null;
  function basin(X, Y) {
    const ex = X * 1.06 + 20, ey = Y * 1.04 + 20, w = Math.ceil(2 * ex / UX), h = Math.ceil(2 * ey / UY); if (wet0 && wet0.w === w && wet0.h === h) return wet0;
    const cv = root.document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true }), im = g.createImageData(w, h);
    return wet0 = { cv, g, im, w, h, ex, ey, px: new Uint32Array(im.data.buffer), zb: new Float32Array(w * h), pat: null };
  }
  const mesh = (nx, nz) => ({ nx, nz, v: list((nx + 1) * (nz + 1), () => new Float64Array(AT + 3)) });
  // v: x y z, normal, foam (below 0: calm), red, then view x y z.
  function normals(M) {
    const r = M.nx + 1, V = M.v; for (let j = 0; j <= M.nz; j++) for (let i = 0; i <= M.nx; i++) { const a = V[j * r + max(0, i - 1)], b = V[j * r + min(M.nx, i + 1)], e = V[max(0, j - 1) * r + i], g = V[min(M.nz, j + 1) * r + i], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = g[0] - e[0], vy = g[1] - e[1], vz = g[2] - e[2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; if (M.up && y < 0 || M.flip) { x = -x; y = -y; z = -z; } const l = hypot(x, y, z) || 1, v = V[j * r + i]; v[3] = x / l; v[4] = y / l; v[5] = z / l; }
  }
  const SX = LITE ? 22 : 30, SZ = LITE ? 30 : 40, SEA = { ...mesh(SX, SZ), up: true }, GXs = list(SX + 1, i => { const s = i / SX * 2 - 1; return s * (0.55 + 0.45 * s * s); }), GZs = list(SZ + 1, j => { const t = j / SZ; return -60 + 210 * t + 700 * t * t + 7000 * t ** 5; });
  function seaMesh(T, P) {
    const sy = sin(P.yaw), cy = cos(P.yaw), [cx, , cz] = P.pos, r = SX + 1, tail = tailZ(T);
    for (let j = 0; j <= SZ; j++) for (let i = 0; i <= SX; i++) { const v = SEA.v[j * r + i], w = GXs[i] * (abs(GZs[j]) + 110) * 1.7, x = cx + cy * w + sy * GZs[j], z = cz - sy * w + cy * GZs[j]; v[0] = x; v[1] = heightAt(x, z, T); v[2] = z; v[7] = redAt(x, z, T); v[6] = z < tail - 100 && z < MOAT ? -0.86 : T > 105.6 && T < 116 ? max(0.24, 0.6 * exp(-(((z - tail) / 40) ** 2))) : T > 116 && z > MOAT ? -0.62 * rise(T, 116, 121) : T > INK0 ? 0.72 * exp(-(((z - tail) / 44) ** 2)) * (1 - rise(T, 116.5, 118.2)) : 0; }
    normals(SEA); return SEA;
  }
  // The wave: a wall of water that leans over the town. Its section goes up the back, over the crest, round the lip and down the hollow face.
  const WX = LITE ? 26 : 40, WS = LITE ? 18 : 26, WAVE = mesh(WX, WS), SECT = route([[0, [-2.2, -0.12]], [1, [-1.3, 0.24]], [2, [-0.62, 0.72]], [3, [-0.12, 0.98]], [4, [0.2, 1.0]], [5, [0.47, 0.86]], [6, [0.52, 0.68]], [7, [0.34, 0.62]], [8, [0.16, 0.44]], [9, [0.14, 0.24]], [10, [0.34, 0.07]], [11, [0.8, -0.12]]]), HILL = route([[0, [-2.2, -0.12]], [2, [-1, 0.42]], [4, [-0.1, 0.94]], [5, [0.06, 0.92]], [7, [0.3, 0.6]], [9, [0.6, 0.22]], [11, [1.1, -0.12]]]);
  const waveH = (x, T) => waveA(T) * (1 + 0.13 * sin(x * 0.0063 + T * 0.35 + 1) + 0.08 * sin(x * 0.017 - T * 0.5) - 0.2 * unit((abs(x) - 420) / 700)), curlAt = (x, T) => unit(rise(T, WAVE0 + 1, WAVE0 + 7) * (0.72 + 0.34 * sin(x * 0.009 + T * 0.42)) - 0.5 * rise(T, SKYUP, SKYUP + 3));
  function waveAt(x, s, T) { const a = SECT(s * 11), b = HILL(s * 11), k = curlAt(x, T), A = waveH(x, T); return [x, levelAt(T) + A * lerp(b[1], a[1], k) + 3 * sin(x * 0.05 + s * 9 - T * 2), waveZ(T) + 34 * sin(x * 0.005 + 0.8) + A * 0.62 * lerp(b[0], a[0], k)]; }
  function waveMesh(T) {
    const r = WX + 1; for (let j = 0; j <= WS; j++) for (let i = 0; i <= WX; i++) { const v = WAVE.v[j * r + i], s = j / WS, p = waveAt(-1050 + 2100 * i / WX, s, T); v[0] = p[0]; v[1] = p[1]; v[2] = p[2]; v[6] = 0.86 * exp(-(((s * 11 - 5.2) / 0.9) ** 2)) + 0.5 * unit((s * 11 - 9.4) / 1.6); v[7] = 1; }
    WAVE.flip = false; normals(WAVE); const m = WAVE.v[round(WS * 0.36) * r + (WX >> 1)]; if (m[4] < 0) for (const v of WAVE.v) { v[3] = -v[3]; v[4] = -v[4]; v[5] = -v[5]; } return WAVE;
  }
  const RIVER = { deep: [30, 0, 7], mid: [172, 10, 26], glow: [255, 74, 44] }, NIGHT = { deep: [5, 16, 38], mid: [26, 66, 104], glow: [96, 160, 190] };
  function riverPic(T, X, Y, P, lamps1) {
    const W = basin(X, Y), { w, h, ex, ey, px, zb, g, im } = W, { gx, gz, h: hh } = ripples(), M = mirrors(T), nM = M.length, Mi = new Int16Array(420), [cx, cy, cz] = P.pos, cY = cos(P.yaw), sY = sin(P.yaw), cp = cos(P.pitch), sp = sin(P.pitch), nL = lamps1.length;
    for (let k = 0, m = 0; k < 420; k++) { while (m < nM && M[m].z < k * 10 - 600) m++; Mi[k] = m; }
    zb.fill(0); px.fill(0);
    // while the brush drinks, the ripples draw out into long fast currents
    const pull = T > 105.6 && T < 118.6, zf = pull ? 0.42 : 1.35, zs = pull ? 74 : 34;
    const N1 = 5, st = list(8, () => new Float64Array(AT)), warm = T > 130 ? 0.6 : 1;
    const put = (v, o) => { const q = 1 / v[13]; o[0] = (P.f * v[11] * q + ex) / UX; o[1] = (-P.f * v[12] * q + ey) / UY; o[2] = q; for (let k = 0; k < 8; k++) o[3 + k] = v[k] * q; };
    const G = new Float64Array(AT), H = new Float64Array(AT);
    function tri(a, b, e) {
      const x1 = b[0] - a[0], y1 = b[1] - a[1], x2 = e[0] - a[0], y2 = e[1] - a[1], ar = x1 * y2 - x2 * y1; if (abs(ar) < 1e-6) return;
      const lo = max(0, Math.ceil(min(a[1], b[1], e[1]) - 0.5)), hi = min(h - 1, floor(max(a[1], b[1], e[1]) - 0.5)), lf = min(a[0], b[0], e[0]), rt = max(a[0], b[0], e[0]); if (lo > hi || rt < 0 || lf > w) return;
      for (let k = 2; k < AT; k++) { const d1 = b[k] - a[k], d2 = e[k] - a[k]; G[k] = (d1 * y2 - d2 * y1) / ar; H[k] = (d2 * x1 - d1 * x2) / ar; }
      for (let y = lo; y <= hi; y++) {
        const yc = y + 0.5; let l = 1e9, r = -1e9;
        for (let k = 0; k < 3; k++) { const p = k === 0 ? a : k === 1 ? b : e, q = k === 0 ? b : k === 1 ? e : a; if ((p[1] <= yc) !== (q[1] <= yc)) { const t = p[0] + (yc - p[1]) / (q[1] - p[1]) * (q[0] - p[0]); if (t < l) l = t; if (t > r) r = t; } }
        const xa = max(0, Math.ceil(l - 0.5)), xb = min(w - 1, floor(r - 0.5)), dy = yc - a[1];
        for (let x = xa, n = y * w + xa; x <= xb; x++, n++) {
          const dx = x + 0.5 - a[0], q = a[2] + G[2] * dx + H[2] * dy; if (q <= zb[n]) continue; zb[n] = q; const iq = 1 / q;
          const wx = (a[3] + G[3] * dx + H[3] * dy) * iq, wy = (a[4] + G[4] * dx + H[4] * dy) * iq, wz = (a[5] + G[5] * dx + H[5] * dy) * iq, foam = (a[9] + G[9] * dx + H[9] * dy) * iq, red = (a[10] + G[10] * dx + H[10] * dy) * iq;
          let nx = (a[6] + G[6] * dx + H[6] * dy) * iq, ny = (a[7] + G[7] * dx + H[7] * dy) * iq, nz = (a[8] + G[8] * dx + H[8] * dy) * iq;
          let vx = cx - wx, vy = cy - wy, vz = cz - wz; const D = sqrt(vx * vx + vy * vy + vz * vz), iD = 1 / D; vx *= iD; vy *= iD; vz *= iD;
          // two tiles of ripples slide over each other with the current; far off they flatten, so nothing crawls
          const steep = 1 - (ny > 0 ? ny : 0), calm = foam < 0 ? 1 + foam : 1, tz = wz + steep * wy * 1.4, i1 = ((((tz * zf - T * zs) | 0) & 255) << 8) | ((wx * 1.35 + 9 * sin(wz * 0.02) | 0) & 255), i2 = ((((tz * 3.9 + wx * 1.6 - T * 58) | 0) & 255) << 8) | ((wx * 3.6 - wz * 1.3 + T * 17 | 0) & 255), am = calm * 0.17 / (1 + D * 0.0034), am2 = am * 0.62 / (1 + D * D * 0.00002), am3 = D < 420 ? am * 0.5 * (1 - D / 420) : 0, i3 = am3 ? ((((tz * 9.7 - wx * 3.1 - T * 60) | 0) & 255) << 8) | ((wx * 9.1 + wz * 2.7 | 0) & 255) : 0;
          nx -= gx[i1] * am + (gx[i2] * 0.9 + gz[i2] * 0.4) * am2 + gx[i3] * am3; nz -= gz[i1] * am + (gz[i2] * 0.9 - gx[i2] * 0.35) * am2 + gz[i3] * am3; const nl = 1 / sqrt(nx * nx + ny * ny + nz * nz); nx *= nl; ny *= nl; nz *= nl;
          let nv = nx * vx + ny * vy + nz * vz; if (nv < 0.03) nv = 0.03; const rx = 2 * nv * nx - vx, ry0 = 2 * nv * ny - vy, rz = 2 * nv * nz - vz, ry = ry0 < 0.01 ? 0.01 + abs(ry0) * 0.5 : ry0, f1 = 1 - nv, F = 0.05 + 0.85 * f1 * f1 * f1 * (0.4 + 0.6 * f1);
          // what it mirrors: the sky, or the first thing standing in the way
          const e1 = min(1, ry * 1.5), se = sqrt(e1); let mr = 150 - 132 * se, mg = 160 - 132 * se, mb = 186 - 130 * se, hit = 0, lit = 1;
          if (rz > 0.04 || rz < -0.04) { let m = Mi[max(0, min(419, ((wz + 600) * 0.1 | 0)))]; const up = rz > 0; if (up) while (m < nM && M[m].z <= wz + 1) m++; else m--; for (let k = 0; k < 6 && m >= 0 && m < nM; k++, m += up ? 1 : -1) { const o = M[m], t = (o.z - wz) / rz; if (t > 1500) break; const xh = wx + rx * t, yh = wy + ry * t; if (xh < o.x0 || xh > o.x1 || yh > o.y1 || yh < o.y0) continue; const tt = o.t, c4 = ((((o.y1 - yh) / (o.y1 - o.y0) * tt.h) | 0) * tt.w + ((xh - o.x0) / (o.x1 - o.x0) * tt.w | 0)) * 4, d = tt.d; if (d[c4 + 3] < 120) continue; mr = d[c4] * 0.8; mg = d[c4 + 1] * 0.72; mb = d[c4 + 2] * 0.62; hit = 1; break; } }
          const cr = red < 0 ? 0 : red > 1 ? 1 : red, tg = 1 - 0.5 * cr, tb = 1 - 0.52 * cr;
          // its own colour: dark in the troughs, lit through where it is thin, on the crests and the steep faces
          let k = 0.14 + 0.32 * max(0, nx * MOON[0] + ny * MOON[1] + nz * MOON[2]) + 0.26 * hh[i1] * calm * 0.5 + 0.3 * steep * (nz * 0.5 + 0.5), foamy = 0;
          if (foam > 0.02) { const fm = foam * (0.45 + 0.6 * hh[i2] + 0.5 * hh[i1]) - 0.62; if (fm > 0) foamy = min(1, fm * 3); k += foam * 0.24; } if (k > 1) k = 1;
          const A = RIVER, B = NIGHT, c1 = 1 - cr; let R1 = (A.deep[0] + (A.mid[0] - A.deep[0]) * k) * cr + (B.deep[0] + (B.mid[0] - B.deep[0]) * k) * c1, G1 = (A.deep[1] + (A.mid[1] - A.deep[1]) * k) * cr + (B.deep[1] + (B.mid[1] - B.deep[1]) * k) * c1, B1 = (A.deep[2] + (A.mid[2] - A.deep[2]) * k) * cr + (B.deep[2] + (B.mid[2] - B.deep[2]) * k) * c1;
          R1 += (mr - R1) * F; G1 += (mg * tg - G1) * F; B1 += (mb * tb - B1) * F;
          // the moon, broken into glints, then each lamp the same way
          let s = rx * MOON[0] + ry * MOON[1] + rz * MOON[2]; if (s > 0.8 && !hit) { s *= s; s *= s; s *= s; s *= s; const s2 = s * s, s3 = s2 * s2, sg = (s3 * s3 * 1.1 + s3 * 0.3 + s * 0.05) * calm; R1 += 255 * sg; G1 += 226 * sg * (0.7 + 0.3 * c1); B1 += 196 * sg * (0.7 + 0.3 * c1); }
          for (let m = 0; m < nL; m++) { const L = lamps1[m], lx = L.at[0] - wx, ly = L.at[1] - wy, lz = L.at[2] - wz, ld = sqrt(lx * lx + ly * ly + lz * lz); let c0 = (rx * lx + ry * ly + rz * lz) / ld; const near = L.p * L.r / (L.r + ld), wash = 0.07 * near * near * max(0, (nx * lx + ny * ly + nz * lz) / ld); let q2 = 0; if (c0 > 0.6) { c0 *= c0; c0 *= c0; c0 *= c0; const c8 = c0 * c0, cc = c8 * c8; q2 = (cc * cc * 1.25 + c8 * 0.13) * near; } const u = q2 + wash; R1 += L.c[0] * u; G1 += L.c[1] * u; B1 += L.c[2] * u; }
          if (foamy) { R1 += (255 - R1) * foamy * 0.86; G1 += ((250 - 78 * cr) - G1) * foamy * 0.86; B1 += ((250 - 88 * cr) - B1) * foamy * 0.86; }
          px[n] = -16777216 | (B1 > 255 ? 255 : B1) << 16 | (G1 > 255 ? 255 : G1) << 8 | (R1 > 255 ? 255 : R1);
        }
      }
    }
    const quad = (a, b, e, q) => {
      const V = [a, b, e, q]; let n = 0; for (const v of V) if (v[13] > N1) n++; if (!n) return;
      if (n === 4) { V.forEach((v, i) => put(v, st[i])); tri(st[0], st[1], st[2]); tri(st[0], st[2], st[3]); return; }
      const o = []; for (let i = 0; i < 4; i++) { const p = V[i], r = V[(i + 1) % 4], ip = p[13] > N1, ir = r[13] > N1; if (ip) o.push(p); if (ip !== ir) { const u = (N1 + 0.01 - p[13]) / (r[13] - p[13]); o.push(p.map((v, k) => v + (r[k] - v) * u)); } }
      o.forEach((v, i) => put(v, st[i])); for (let i = 1; i < o.length - 1; i++) tri(st[0], st[i], st[i + 1]);
    };
    const run = m => { const r = m.nx + 1; for (const v of m.v) { const dx = v[0] - cx, dy = v[1] - cy, dz = v[2] - cz, z1 = dx * sY + dz * cY; v[11] = dx * cY - dz * sY; v[12] = dy * cp - z1 * sp; v[13] = dy * sp + z1 * cp; } for (let j = 0; j < m.nz; j++) for (let i = 0; i < m.nx; i++) quad(m.v[j * r + i], m.v[j * r + i + 1], m.v[(j + 1) * r + i + 1], m.v[(j + 1) * r + i]); };
    if (waveA(T) > 4) run(waveMesh(T)); run(seaMesh(T, P));
    // the edge of the picture's water grows by a few points, so a silhouette filled from it has no holes
    for (let y = h - 2; y >= 0; y--) for (let n = y * w, e = n + w; n < e; n++) if (!px[n]) px[n] = px[n + w];
    for (let y = 1; y < h; y++) for (let n = y * w, e = n + w; n < e; n++) if (!px[n]) px[n] = px[n - w];
    g.putImageData(im, 0, 0); W.pat = null; return W;
  }
  const waterFill = (c, W) => { if (W.pat) return W.pat; const p = W.pat = c.createPattern(W.cv, 'no-repeat'); p.setTransform(new root.DOMMatrix([UX, 0, 0, UY, -W.ex, -W.ey])); return p; };
  // A flat polygon cut to the screen before it is painted: these run for thousands of units past the picture's edge, and a
  // path that long takes a browser seconds, not milliseconds.
  function lie(c, P, pts, fill, edge, width) {
    let q = space.clipNear(pts.map(P.view), P.near).map(P.screen); const m = 40;
    for (const [k, lim, s] of [[0, seen.x0 - m, 1], [0, seen.x1 + m, -1], [1, seen.y0 - m, 1], [1, seen.y1 + m, -1]]) { const o = []; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], ia = (a[k] - lim) * s >= 0, ib = (b[k] - lim) * s >= 0; if (ia) o.push(a); if (ia !== ib) { const u = (lim - a[k]) / (b[k] - a[k]); o.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); } } q = o; if (q.length < 3) return; }
    c.beginPath(); for (const v of q) c.lineTo(v[0], v[1]); c.closePath(); c.fillStyle = fill; c.fill(); if (edge) { c.lineWidth = width; c.strokeStyle = edge; c.stroke(); }
  }
  // Far to near goes by distance along the street: every flat faces down it, so that order is right for all of them.
  const deepOf = (P, z) => abs(z - P.pos[2]);
  const EDGE = LITE ? [-6000, -1400, -520, -220, -80, 0, 80, 220, 520, 1400, 6000] : [-6000, -1800, -800, -440, -240, -120, -50, 0, 50, 120, 240, 440, 800, 1800, 6000];
  let cuts = null; const cutZ = () => cuts ||= [...new Set([-2600, -1200, -700, 1700, 1780, 1900, 2200, 2700, 3600, 5200, 9000, MOAT, ...[...FLATS, ...SIDE, GATE].map(f => f.z), ...BAN.map(b => b.z), ...list(LITE ? 17 : 27, i => -500 + i * (LITE ? 130 : 82))])].sort((a, b) => a - b);
  function waterOut(out, c, P, T, W) {
    const Z = cutZ(), fill = waterFill(c, W), cz = P.pos[2], tail = tailZ(T), E = z => EDGE.map(e => { const x = P.pos[0] + e; return [x, heightAt(x, z, T), z]; }); let last = null, lz = 0;
    for (let i = 0; i < Z.length - 1; i++) {
      const z0 = Z[i], z1 = Z[i + 1], far1 = abs(z0 - cz) > abs(z1 - cz) ? z0 : z1; if (z1 <= MOAT && (z1 < tail - 125 || T > 118.4)) { groundOut(out, c, P, T, z0, z1, fill); continue; }
      const push = far1 === z1 ? 3 : -3, near = last && lz === z0 && far1 === z1 ? last : E(far1 === z1 ? z0 : z0 + push), back = E(far1 === z1 ? z1 + push : z1); last = far1 === z1 ? null : null; lz = z1;
      out.push({ d: max(abs(z0 - cz), abs(z1 - cz)) - 0.02, draw: () => {
        lie(c, P, [...near, ...back.reverse()], fill);
        for (const f of [...FLATS, ...SIDE]) if (f.z === far1) lap(c, P, T, f.x0, f.x1, f.z, push > 0 ? -1 : 1);
        if (GATE.z === far1) lap(c, P, T, GATE.x0, GATE.x1, GATE.z, push > 0 ? -1 : 1);
      } });
    }
  }
  // Foam where the water laps at a flat: a broken pale line along the paper, and a second one that slides out from it.
  function lap(c, P, T, x0, x1, z, s) {
    if (T < 5 || abs(z - P.pos[2]) > 1100) return; const a = max(x0, P.pos[0] - 620), b = min(x1, P.pos[0] + 620); if (b <= a) return; const n = max(4, round((b - a) / (LITE ? 34 : 22))), red = redAt((a + b) / 2, z, T), col = mixHex('#dff0f8', '#ffb3a4', red);
    for (const [off, w, al] of [[1.5, 1.5, 0.85], [7 + 3 * sin(T * 1.1 + z), 0.8, 0.5]]) { c.beginPath(); let on = false; for (let i = 0; i <= n; i++) { const x = lerp(a, b, i / n), q = P.proj([x, heightAt(x, z, T) + 0.4, z + s * (off + 2.2 * sin(x * 0.11 + T * 1.6))]); const brk = off > 3 && noise(floor(x / 40) + z) < 0.45; if (!q || brk) { on = false; continue; } on ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); on = true; } c.lineWidth = clamp(w * P.f / max(40, abs(z - P.pos[2])), 0.6, 7); c.strokeStyle = rgba(col, al * unit((abs(z - P.pos[2]) - 40) / 160)); c.stroke(); }
  }
  const mixHex = (a, b, u) => tint(a, b, u);
  // The street once the river has left it: a causeway of printed flagstones, wet, with puddles that still hold the sky.
  function groundOut(out, c, P, T, z0, z1, fill) {
    if (max(abs(z0 - P.pos[2]), abs(z1 - P.pos[2])) > 2600) return;
    out.push({ d: max(deepOf(P, z0), deepOf(P, z1)) - 0.01, draw: () => {
      const cx = P.pos[0], near = min(abs(z0 - P.pos[2]), abs(z1 - P.pos[2]));
      lie(c, P, [[cx - 6000, 0, z0], [cx + 6000, 0, z0], [cx + 6000, 0, z1 + 3], [cx - 6000, 0, z1 + 3]], '#2b3342');
      lie(c, P, [[-78, 0.2, z0], [78, 0.2, z0], [78, 0.2, z1], [-78, 0.2, z1]], '#59616c');
      if (near < 900) for (let r = Math.ceil(z0 / 34); r * 34 < z1; r++) { const z = r * 34, zb = min(z1, z + 32), n = 4; for (let i = 0; i < n; i++) { const o = (r % 2 ? 0.5 : 0) + 0.3 * (noise(r * 7 + i) - 0.5), xa = clamp(-76 + (i + o - 0.5) * 152 / n + 10, -76, 76), xb = clamp(-76 + (i + 1 + (r % 2 ? 0.5 : 0) + 0.3 * (noise(r * 7 + i + 1) - 0.5) - 0.5) * 152 / n + 8, -76, 76); if (xb - xa < 6) continue; const k = noise(r * 13 + i * 5); lie(c, P, [[xa, 0.4, z], [xb, 0.4, z + 1], [xb - 1, 0.4, zb], [xa + 1, 0.4, zb - 1]], k > 0.66 ? '#8b919a' : k > 0.33 ? '#777e89' : '#6a717d', near < 500 ? INK : undefined, 1.6); } }
      for (let i = 0; i < 16; i++) { const k = floor(z0) + i * 13, a = P.proj([cx + (noise(k) - 0.5) * 1100, 0.5, lerp(z0, z1, noise(k + 4))]); if (a && a[2] < 900) { const l = (8 + 16 * noise(k + 2)) * P.f / a[2]; c.beginPath(); c.moveTo(a[0] - l, a[1]); c.lineTo(a[0] + l, a[1]); c.lineWidth = max(0.7, 1.2 * P.f / a[2]); c.strokeStyle = i % 3 ? '#1b2230' : '#46526a'; c.stroke(); } }
      for (let i = 0; i < 4; i++) { const k = floor(z0) * 3 + i * 17, x = i < 1 ? (noise(k) - 0.5) * 110 : (i % 2 ? 1 : -1) * (90 + 320 * noise(k)), r = (i < 1 ? 9 : 22) + 26 * noise(k + 3) ** 2, rz = min((z1 - z0) * 0.4, r * 0.42), z = lerp(z0 + rz, z1 - rz, noise(k + 6)); lie(c, P, list(16, j => { const a = j / 16 * tau, q = 1 + 0.18 * sin(a * 3 + k); return [x + cos(a) * r * q, 0.6, z + sin(a) * rz * q]; }), fill, rgba('#cfe0ee', 0.35), 1.2); }
    } });
  }
  // The wave, filled the same way in strips from its back over the lip, with its hands growing out of it as it is painted.
  function waveOut(out, c, P, T, W) {
    if (waveA(T) <= 4) return; const fill = waterFill(c, W), n = LITE ? 26 : 40;
    out.push({ d: deepOf(P, waveZ(T) + waveA(T) * 0.3), draw: () => {
      let a = null; for (let j = 0; j <= WS; j++) { const b = list(n + 1, i => waveAt(-1050 + 2100 * i / n, j / WS, T)); if (a) lie(c, P, [...a, ...b.slice().reverse()], fill, fill, 2.5); a = b; }
      waveHands(c, P, T);
    } });
  }

  // ---- Hands of the river: water that has taken the shape of an arm. A few bones in 3D, drawn as wet tapering strokes: a
  // dark edge, the red, and a lit side. They rise, feel about, close and sink back. ----
  // o: where it comes up, up (which way the arm grows), fwd (which way the palm bends), s size, len of the arm, curl 0..1, fan, lit 0..1.
  function riverHand(c, P, o) {
    const u = norm(o.up), side = norm(cross(u, o.fwd)), f = cross(side, u), s = o.s, at = (p, a, b, d) => [p[0] + (side[0] * a + u[0] * b + f[0] * d) * s, p[1] + (side[1] * a + u[1] * b + f[1] * d) * s, p[2] + (side[2] * a + u[2] * b + f[2] * d) * s];
    const q0 = P.proj(o.at); if (!q0 || abs(q0[0]) > seen.x1 + 200 || q0[2] < 24) return; const px = P.f / q0[2] * s; if (px < 0.12) return;
    const L = o.len || 26, cu = o.curl, fa = o.fan ?? 1, w = o.wave || 0, bones = [], bend = (v, a) => [0, cos(a) * v, sin(a) * v];
    const el = at(o.at, w * 3, L * 0.5, -3), wr = at(o.at, w * 5, L, 2 + 5 * cu), a0 = 0.25 + 0.75 * cu, kn = at(wr, w * 1.5, cos(a0 * 0.6) * 9, sin(a0 * 0.6) * 9);
    bones.push([[at(o.at, 0, -6, 0), 9.4], [el, 6.2], [wr, 5]]);
    for (let k = 0; k < 5; k++) { const th = k === 4, sp = th ? 1.5 : (k - 1.5) * 0.36, r = th ? at(wr, 4.4, 2.6, 1) : at(kn, (k - 1.5) * 2.9, 0, 0), l = th ? 5.6 : [6, 7, 6.6, 5][k], pts = [[th ? wr : at(wr, (k - 1.5) * 1.6, 0, 0), 4.6], [r, th ? 3 : 3.3]]; let p = r, a = a0 * 0.7 + (o.tw ? 0.22 * sin(o.tw + k * 0.8) : 0), x = sp * fa; for (let j = 0; j < 3; j++) { a += (th ? 0.35 : 0.72) * cu + 0.06; const d = bend(l * (1 - j * 0.16), a); p = at(p, x * l * (th ? 0.75 : 0.5) * (1 - 0.3 * j), d[1], d[2]); pts.push([p, 2.7 - j * 0.62]); } bones.push(pts); }
    const Q = bones.map(b => b.map(([p, r]) => { const q = P.proj(p); return q && [q[0], q[1], r * s * P.f / q[2]]; })); if (Q.some(b => b.some(q => !q))) return;
    const lit = o.lit ?? 0.5, dk = tint('#3a0209', '#6a0712', lit), md = tint('#8c0c1a', '#d3202c', lit), hi = tint('#d8404a', '#ffc2b2', lit);
    // tapered limbs: each bone a filled quad with round ends, all of one colour in one path
    const limb = (g, ox, oy) => { c.beginPath(); for (const b of Q) for (let i = 0; i < b.length - 1; i++) { const [x0, y0, r0] = b[i], [x1, y1, r1] = b[i + 1], dx = x1 - x0, dy = y1 - y0, l = hypot(dx, dy) || 1, a = atan2(dy, dx) + PI / 2, R0 = max(0.1, r0 * g), R1 = max(0.1, r1 * g); c.moveTo(x0 + ox * r0 + cos(a) * R0, y0 + oy * r0 + sin(a) * R0); c.arc(x0 + ox * r0, y0 + oy * r0, R0, a, a + PI); c.arc(x1 + ox * r1, y1 + oy * r1, R1, a + PI, a + tau); c.closePath(); if (l < 0) return; } };
    const base = Q[0][0], tip = Q[2][3] || Q[2][2];
    const melt = (a, b, d) => { const g = c.createLinearGradient(base[0], base[1], tip[0], tip[1]); g.addColorStop(0, rgba(a, 0)); g.addColorStop(0.16, rgba(a, 0.25)); g.addColorStop(0.42, a); g.addColorStop(0.72, b); g.addColorStop(1, d); return g; };
    limb(1.22, 0, 0); c.fillStyle = melt('#1c0206', '#1c0206', '#1c0206'); c.fill();
    limb(1, 0, 0); c.fillStyle = melt(dk, tint(dk, md, 0.6), md); c.fill();
    if (px > 0.35) { limb(0.56, -0.3, -0.26); c.fillStyle = bokashi(c, base[0], base[1], tip[0], tip[1], [rgba(md, 0), md, tint(md, hi, 0.5)]); c.fill(); limb(0.17, -0.42, -0.4); c.fillStyle = bokashi(c, base[0], base[1], tip[0], tip[1], [rgba(hi, 0), rgba(hi, 0.8), hi]); c.fill(); }
  }
  const HANDS = list(LITE ? 34 : 54, i => ({ x: (noise(i + 3) - 0.5) * 1300, z: -200 + noise(i + 7) * 1700, s: 0.5 + 0.4 * noise(i + 1), ph: noise(i + 5) * 9, yaw: noise(i + 8) * tau, t0: 7 + 6 * noise(i + 2) }));
  function handsOut(out, c, P, T, boat) {
    const off = T > 104 ? 1 - rise(T, 104, 107) : 1; if (off <= 0) return;
    for (let i = 0; i < HANDS.length; i++) {
      const h = HANDS[i]; if (T < h.t0) continue; const cyc = (T - h.t0 + h.ph) % 7.5, up = bump(cyc, 0, 7.5) ** 0.8 * rise(T, h.t0, h.t0 + 2) * off; if (up < 0.04) continue;
      let x = h.x; if (abs(x) < CANAL + 6 && T > 13) x += 70 * Math.sign(x || 1); if (waveA(T) > 30 && h.z < waveZ(T) + 200) continue;
      const y = heightAt(x, h.z, T), at = [x, y - 2, h.z]; if (!P.proj(at) || abs(h.z - P.pos[2]) > 1000) continue; const to = T > 13 ? norm([boat.at[0] - x, 0, boat.at[2] - h.z]) : [sin(h.yaw), 0, cos(h.yaw)], sw = sin(T * 1.1 + h.ph);
      out.push({ d: deepOf(P, h.z) - 4, draw: () => {
        const q = P.proj([x, y + 0.5, h.z]); if (q) for (const k of [0, 1]) { const r = (7 + 9 * ((T * 0.5 + k * 0.5 + h.ph) % 1)) * h.s * P.f / q[2], tl = max(0.12, (P.pos[1] - y) / q[2]); c.beginPath(); c.ellipse(q[0], q[1], r, r * tl, 0, 0, tau); c.lineWidth = max(0.7, 1.1 * h.s * P.f / q[2]); c.strokeStyle = rgba('#ff9a8a', 0.6 * up * (1 - (T * 0.5 + k * 0.5 + h.ph) % 1)); c.stroke(); }
        riverHand(c, P, { at, up: [to[0] * 0.35 + 0.2 * sw, 1, to[2] * 0.35], fwd: to, s: h.s, len: 30 * up, curl: 0.25 + 0.55 * unit(0.5 + 0.6 * sin(T * 0.9 + h.ph)) * up, fan: 1.1 - 0.5 * up * unit(sin(T * 0.9 + h.ph)), wave: sw, lit: 0.45, tw: T * 1.7 + h.ph });
      } });
    }
  }
  // While the last line is written they come down over the banner from the lip above, closer with every second.
  function overHands(out, c, P, T) {
    const g = rise(T, 81.8, 86) * (1 - rise(T, SKYUP, SKYUP + 1.6)); if (g <= 0) return;
    for (let i = 0; i < (LITE ? 7 : 10); i++) { const r = noise(i * 5 + 3), x = -250 + 270 * ((i * 0.37 + 0.1) % 1), z = 1128 + 60 * r, y = 318 - 74 * g + 26 * noise(i + 8) + 5 * sin(T * 0.9 + i); out.push({ d: deepOf(P, z), draw: () => riverHand(c, P, { at: [x, y, z], up: [clamp((-110 - x) / 260, -0.5, 0.5) + 0.12 * sin(T + i), -1, 0.32], fwd: [0, -0.3, 1], s: 0.95 + 0.5 * r, len: 22 + 34 * g * (0.6 + 0.6 * noise(i + 2)), curl: 0.25 + 0.3 * (0.5 + 0.5 * sin(T * 1.1 + i)), fan: 1.1, wave: sin(T * 0.8 + i), lit: 0.7 + 0.2 * r, tw: T * 1.5 + i }) }); }
  }
  // The wave's hands, back to front: arms low on the hollow face, more above them, and a fringe that hangs over the lip like claws of foam.
  function waveHands(c, P, T) {
    const A = waveA(T), k = unit(A / 200), big = A / 380; if (k < 0.15) return; const g = rise(T, WAVE0 + 1, WAVE0 + 6) * (1 - rise(T, SKYUP + 1, SKYUP + 6));
    const row = (n, s0, sz, lit, len, down, seed) => { for (let i = 0; i < n; i++) { const r = noise(i * 3 + seed), x = ((i + 0.5 + 0.7 * (r - 0.5)) / n - 0.5) * 1700, s = s0 + 0.03 * (noise(i + seed + 5) - 0.5) * 2, p = waveAt(x, s, T), ph = r * 9, open = 0.5 + 0.5 * sin(T * 0.8 + ph), grow1 = g * unit(1.4 * g - 0.4 * noise(i + seed + 9) + 0.1); if (abs(x - P.pos[0]) > 900) continue; const dx = clamp((-20 - x) / 700, -0.6, 0.6), cu = curlAt(x, T); riverHand(c, P, { at: p, up: [dx + 0.12 * sin(T + ph), lerp(0.75, down, cu) + 0.1 * sin(T * 0.7 + ph), 0.85], fwd: [dx, -0.9, 0.5], s: sz * (0.7 + 0.6 * noise(i + seed + 2)) * (0.9 + 0.85 * big), len: len * grow1, curl: 0.3 + 0.28 * open, fan: 1.15 - 0.4 * open, wave: sin(T * 0.9 + ph), lit: lit + 0.15 * r, tw: T * 1.3 + ph }); } };
    const z = LITE ? 0.62 : 1;
    row(round(16 * z), 0.8, 1.5, 0.12, 30, 0.5, 71); row(round(20 * z), 0.7, 1.7, 0.25, 34, 0.35, 131); row(round(20 * z), 0.36, 1.5, 0.5, 26, 0.9, 211); row(round(26 * z), 0.44, 1.9, 0.7, 30, 0.1, 311); row(round(30 * z), 0.5, 1.7, 0.95, 24, -0.35, 401);
  }

  // Where a flat meets the water the paper soaks dark: a band up from the waterline, drawn on the flat.
  function wet(c, P, f, T) {
    const n = 8; c.beginPath(); for (let i = 0; i <= n; i++) { const x = lerp(f.x0, f.x1, i / n), q = P.proj([x, heightAt(x, f.z, T) + 14, f.z - 1]); if (!q) return; i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }
    for (let i = n; i >= 0; i--) { const x = lerp(f.x0, f.x1, i / n), q = P.proj([x, f.y0, f.z - 1]); if (!q) return; c.lineTo(q[0], q[1]); } c.closePath(); c.fillStyle = rgba('#2a0608', 0.55); c.fill();
  }

  // ---- The lantern boat. Bow to +z, the deck at y = 6. The crest rides in the bow, the stagehand stands at the stern. ----
  const BM = { wood: mats.matte('#6a4426', { wrap: 0.3 }), dark: mats.matte('#3a2414'), rope: mats.cloth('#c9b27a'), paper: mats.glow('#ffd27a', { emit: 0.9 }), rim: mats.paint('#2a1a10'), pot: mats.paint('#151214', { spec: 0.8, gloss: 50 }), ink: mats.paint('#050506', { spec: 1, gloss: 70 }) };
  const boatM = lazy(() => {
    const side = [[-88, 15], [-84, -6], [62, -6], [84, 2], [96, 22], [82, 18], [60, 14], [-80, 14]];
    const plank = s => move(plate(side, 3, BM.wood, { bevel: 0.8 }), { at: [s * 23, 0, 0], turn: [0, s * PI / 2, 0] });
    return join(plank(1), plank(-1), box(46, 3, 146, BM.dark, [0, -6, -10]), box(46, 14, 3, BM.wood, [0, 4, -86]), ...list(5, i => box(44, 1.5, 12, BM.wood, [0, 6, -70 + i * 30])),
      box(4, 34, 4, BM.dark, [-17, 22, 30]), box(4, 34, 4, BM.dark, [17, 22, 30]), box(42, 4, 5, BM.dark, [0, 38, 30]), box(3, 70, 3, BM.dark, [0, 40, 86]), box(26, 2, 2, BM.dark, [6, 74, 86]),
      move(lathe([[0, -5], [13, -5], [15, 2], [11, 9], [7, 12], [0, 12]], 12, BM.pot, { hard: true }), { at: [-12, 6, -36] }), move(lathe([[0, 8], [11, 8]], 12, BM.ink), { at: [-12, 6, -36] }));
  });
  const lanternM = lazy(() => join(move(lathe(list(9, i => { const a = -PI / 2 + i / 8 * PI; return [8 * cos(a) + 0.01, 11 * sin(a)]; }), 14, BM.paper), {}), move(lathe([[0, 11], [5, 11], [5, 13], [0, 13]], 10, BM.rim, { hard: true }), {}), move(lathe([[0, -13], [5, -13], [5, -11], [0, -11]], 10, BM.rim, { hard: true }), {})));
  // The crest: part 30 itself, centred on its own middle so it can fly, turn and stamp.
  const crestRaw = lazy(() => robot([30])), crestMid = lazy(() => { const V = crestRaw().V; let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (const v of V) for (let k = 0; k < 3; k++) { a[k] = min(a[k], v[k]); b[k] = max(b[k], v[k]); } return mid(a, b, 0.5); });
  const crestM = lazy(() => move(crestRaw(), { at: crestMid().map(v => -v) }));
  // The boat's place: it rides the water (pitch and roll from it), stops at each banner and runs for the gate.
  const BS0 = 0.75, BOATKEY = [[13, [0, -420, 0]], [18.4, [10, 40, 0.05]], [20.6, [16, 170, 0]], [23.4, [44, 368, 0]], [31.6, [44, 370, 0]], [34.4, [0, 470, -0.12]], [37.2, [-44, 648, 0]], [45.6, [-44, 650, 0]], [49, [0, 760, 0.1]],
    [55.8, [44, 926, 0]], [57, [44, 928, 0]], [66.4, [44, 932, 0]], [70.4, [0, 1060, -0.12]], [73.4, [-44, 1208, 0]], [96.4, [-44, 1212, 0]], [99.6, [0, 1400, 0.05]], [102.2, [0, 1500, 0]], [170, [0, 1504, 0]]];
  const boatPath = route(BOATKEY);
  function boatAt(T) {
    const [x, z, yaw0] = boatPath(T), yaw = yaw0 + 0.02 * sin(T * 0.8), fy = heightAt(x, z + 70, T), by = heightAt(x, z - 70, T), ly = heightAt(x - 20, z, T), ry = heightAt(x + 20, z, T);
    const sway = 1.4 * sin(T * 1.7), y = (fy + by + ly + ry) / 4 + 2 + sway - 6 * hold(T, 19.6, 19.8, 20.4, 21.4) + 3 * thud(T, 22.2, 0.8);
    const R = mul(turn(0, yaw, 0), mul(turn(clamp(-(fy - by) / 140, -0.5, 0.5), 0, 0), turn(0, 0, clamp((ry - ly) / 40, -0.3, 0.3) + 0.03 * sin(T * 1.3))));
    const at = [x, y, z], p = v => add(at, app(R, v), BS0), lamp = p([0, 62, 86]);
    return { at, R, yaw, p, lamp };
  }

  // ---- The stagehand: dressed all in black, a veil over the face, so all it has is its body. ----
  const KS = 0.24, KLOOK = { skin: '#16161c', hair: '#0e0e12', jacket: '#18181f', lapel: '#1e1e26', shirt: '#16161c', tie: '#16161c', trousers: '#121218', shoe: '#0c0c0e', cap: '#121216', peak: '#0c0c0e', dark: '#0c0c0e', buckle: '#2a2a30' };
  const veilM = mats.cloth('#1c1c24', { rim: 0.55, wrap: 0.5, two: true });
  const hoodM = lazy(() => join(move(ball(14, veilM, 10, 7), { at: [0, 14, 1], scale: [1, 1.08, 1.05] }), move(plate([[-12, 0], [12, 0], [11, -30], [-11, -30]], 1.2, veilM), { at: [0, 16, -15] })));
  const KF = lazy(() => figure('person', { look: KLOOK, drop: ['face'], add: { head: hoodM() } }));
  const KL = { rim: '#a6bcff' };
  // The giant brush, about twice the stagehand's height: a bamboo shaft and a head of hair. Its tip is at y = 0, shaft up +y.
  const BS = 0.78, SH = 186, BL = SH * BS, brushM = lazy(() => { const bam = mats.paint('#b89a52', { spec: 0.4 }), knot = mats.paint('#8a6a34'), hair = mats.matte('#2a2220'), wet = mats.paint('#0a0909', { spec: 1, gloss: 60 });
    return join(move(lathe([[0, 0], [3, 2], [7, 9], [8.4, 16], [7.4, 22], [6, 25]], 12, hair), {}), move(lathe([[0, 0], [2.6, 1.6], [5.6, 6]], 12, wet), {}), tube([[0, 24, 0], [0, SH, 0]], 3, 8, bam), ...[44, 70, 96, 122, 148, 174].map(y => move(lathe([[3.3, y], [3.9, y + 1.2], [3.3, y + 2.4]], 8, knot), {})), tube([[0, 25, 0], [0, 28, 0]], 4.6, 8, knot)); });
  const yawTo = (dx, dz) => atan2(-dx, -dz);
  // Hands driven by what they hold: the arms are turned until each hand is on its grip on the brush.
  const ARMS = [['armR', 0], ['armR', 2], ['foreR', 0], ['armL', 0], ['armL', 2], ['foreL', 0], ['armR', 1], ['armL', 1]];
  const palm = (J, s) => mid(J['hand' + s].a, J['hand' + s].z, 0.45);
  function reach(place, pose, gR, gL) {
    const F = KF(), o = { ...pose }; for (const [b] of ARMS) o[b] = [...(o[b] || [0, 0, 0])];
    const cost = () => { const J = F.solve(place, o); return hypot(...sub(palm(J, 'R'), gR)) + hypot(...sub(palm(J, 'L'), gL)) + 4 * (max(0, -o.foreR[0]) + max(0, -o.foreL[0])); };
    let best = cost();
    for (const st of LITE ? [0.5, 0.22, 0.1, 0.04] : [0.6, 0.3, 0.15, 0.07, 0.03]) for (const [b, k] of ARMS) for (const sg of [1, -1]) { const v = o[b][k]; o[b][k] = v + sg * st; const c1 = cost(); if (c1 < best) best = c1; else o[b][k] = v; }
    return o;
  }

  // ---- The characters. Each stroke is a path in a box from -1 to 1 (y down), drawn in the real stroke order. ----
  // kind: 'h' a level line, 'v' a down stroke, 'l' a sweep to the left that thins out, 'r' a sweep to the right that swells
  // before it ends, 'd' a short dot, 'k' a down stroke with a hook at the foot.
  const KANJI = {
    木: [['h', [[-0.82, -0.22], [0, -0.26], [0.82, -0.3]]], ['v', [[0.02, -0.95], [0.02, 0.1], [0.01, 0.95]]], ['l', [[-0.02, -0.18], [-0.3, 0.3], [-0.85, 0.66]]], ['r', [[0.06, -0.16], [0.4, 0.3], [0.86, 0.64]]]],
    火: [['d', [[-0.7, -0.42], [-0.5, -0.12]]], ['d', [[0.68, -0.5], [0.46, -0.16]]], ['l', [[-0.02, -0.95], [0, -0.2], [-0.3, 0.42], [-0.86, 0.86]]], ['r', [[0.04, 0.02], [0.4, 0.46], [0.86, 0.86]]]],
    土: [['h', [[-0.55, -0.22], [0, -0.24], [0.55, -0.26]]], ['v', [[0, -0.86], [0, 0], [0, 0.66]]], ['h', [[-0.92, 0.68], [0, 0.65], [0.92, 0.62]]]],
    天: [['h', [[-0.86, -0.2], [0, -0.23], [0.86, -0.26]]], ['l', [[0, -0.9], [0, -0.3], [-0.3, 0.35], [-0.86, 0.86]]], ['r', [[0.04, -0.12], [0.4, 0.4], [0.86, 0.86]]], ['h', [[-0.6, -0.78], [0, -0.8], [0.6, -0.82]]]],
    水: [['k', [[0.02, -0.96], [0.02, 0.3], [0, 0.86], [-0.22, 0.64]]], ['l', [[-0.78, -0.36], [-0.3, -0.38], [-0.38, 0.0], [-0.86, 0.56]]], ['l', [[0.66, -0.62], [0.42, -0.3], [0.1, -0.04]]], ['r', [[0.12, -0.06], [0.46, 0.4], [0.88, 0.78]]]]
  };
  // When each stroke is drawn: [start, end, stroke, from, to]. A pause is where the brush lifts. 天 is 大 first, then its
  // top line, added last in a hurry (that's the joke: it isn't the right order, but it works).
  const WRITE = [
    { ban: 0, ch: '木', s: [[24.6, 25.6, 0, 0, 1], [25.9, 26.6, 1, 0, 0.45], [28.1, 28.6, 1, 0.45, 1], [28.9, 29.7, 2, 0, 1], [29.9, 30.6, 3, 0, 1]] },
    { ban: 1, ch: '火', s: [[40.9, 41.3, 0, 0, 1], [41.5, 41.9, 1, 0, 1], [42.2, 43.4, 2, 0, 1], [43.8, 44.8, 3, 0, 1]] },
    { ban: 2, ch: '土', s: [[58.6, 59.4, 0, 0, 1], [59.8, 60.7, 1, 0, 0.58], [62.3, 62.8, 1, 0.58, 1], [63.0, 63.8, 2, 0, 1]] },
    { ban: 3, ch: '天', s: [[74.4, 75.0, 0, 0, 1], [75.3, 76.3, 1, 0, 1], [76.6, 77.6, 2, 0, 1], [83.0, 86.0, 3, 0, 1]] },
    { gate: true, ch: '水', s: [[106.0, 109.2, 0, 0, 1], [109.8, 113.0, 1, 0, 1], [113.6, 115.6, 2, 0, 1], [116.2, 119.6, 3, 0, 1]] }
  ];
  const DRY = [59.9, 60.7], GRAB = [26.6, 28.0], DUNK = [60.9, 62.1], TEAR = 83.6;
  // A stroke's path, smoothed, as points with the distance along it (0 to 1).
  const pathOf = lazy(() => { const o = {}; for (const ch in KANJI) o[ch] = KANJI[ch].map(([kind, pts]) => { const f = route(pts.map((p, i) => [i, p])), n = 26, P1 = list(n + 1, i => f(i / n * (pts.length - 1))), L = [0]; for (let i = 1; i <= n; i++) L.push(L[i - 1] + hypot(P1[i][0] - P1[i - 1][0], P1[i][1] - P1[i - 1][1])); return { kind, P: P1, s: L.map(v => v / L[n]) }; }); return o; });
  const strokePt = (st, u) => { const { P: Q, s } = st; let i = 1; while (i < s.length - 1 && s[i] < u) i++; const k = unit((u - s[i - 1]) / ((s[i] - s[i - 1]) || 1)); return [lerp(Q[i - 1][0], Q[i][0], k), lerp(Q[i - 1][1], Q[i][1], k)]; };
  // How wide the brush is along a stroke: it presses in at the start, and each kind ends its own way.
  const widthOf = (kind, u) => { const press = 1 + 0.5 * exp(-u * 26); if (kind === 'l') return press * (1 - 0.86 * u ** 1.4); if (kind === 'r') return (0.55 + 0.9 * u - 0.75 * max(0, u - 0.8) * 5 * u) * (1 + 0.3 * exp(-u * 20)); if (kind === 'd') return 1.4 * sin(PI * min(1, 0.15 + u)) + 0.3; if (kind === 'k') return press * (u > 0.82 ? 1 - (u - 0.82) * 4.4 : 1); return press * (u > 0.9 ? 1 + (u - 0.9) * 4 : 1); };
  // How far each stroke has got at T.
  function progress(w, T) { const o = KANJI[w.ch].map(() => 0); for (const [a, b, k, f, t] of w.s) if (T >= a) o[k] = max(o[k], lerp(f, t, T >= b ? 1 : rise(T, a, b) * 0.7 + go(T, a, b) * 0.3)); return o; }

  // ---- Where the characters are written: a banner (sways, and the last one tears loose) or the castle gate. ----
  const banF = (i, T) => { const b = BAN[i], tr = i === 3 ? rise(T, TEAR, TEAR + 0.7) * (1 - 0.6 * rise(T, 86.4, 90)) : 0;
    const fly = i === 3 ? 1500 * rise(T, 88.4, 93) ** 2 : 0; return (u, v) => { const sw = 2.2 * sin(T * 1.1 + i + v * 2) * v, fl = tr * (10 * v * (1 - u) * sin(T * 6.5 + v * 3 + u) + 22 * v * v * (1 - u)); return [b.x + BNW * (u - 0.5) + sw * 0.3 + fl * 0.4, 206 - 160 * v + fl * 0.3 * u + fly, b.z + sw + fl]; }; };
  const gateAt = (u, v) => flatAt(GATE)(u, v);
  const charSurf = (w, T) => { if (w.gate) return (u, v) => gateAt((512 + 236 * u) / GATEW, (398 + 182 * v) / GATEH); const f = banF(w.ban, T); return (u, v) => f(0.5 + 0.42 * u, 0.55 + 0.42 * BNW / 160 * v); };
  const BW = 0.13;
  // One stroke as wet ink: a filled outline whose width follows the brush, the dry stretch of 土 as loose bristle marks.
  function strokeInk(c, P, S, st, p, col, sheen, dry) {
    const n = max(3, round(p * 28)), L = [], R = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n * p, q = strokePt(st, u), q2 = strokePt(st, min(1, u + 0.02)), q0 = strokePt(st, max(0, u - 0.02)), tx = q2[0] - q0[0], ty = q2[1] - q0[1], tl = hypot(tx, ty) || 1, w = BW * widthOf(st.kind, u);
      const dryHere = dry && u > dry[0] && u < dry[1];
      const a = P.proj(S(q[0] - ty / tl * w, q[1] + tx / tl * w)), b = P.proj(S(q[0] + ty / tl * w, q[1] - tx / tl * w)); if (!a || !b) return;
      L.push(a); R.push(b); if (dryHere) { L.push(null); R.push(null); }
    }
    // the outline in pieces, so a dry stretch leaves gaps
    let start = 0; for (let i = 0; i <= L.length; i++) if (i === L.length || !L[i]) { if (i - start > 1) { c.beginPath(); for (let k = start; k < i; k++) c.lineTo(L[k][0], L[k][1]); for (let k = i - 1; k >= start; k--) c.lineTo(R[k][0], R[k][1]); c.closePath(); c.fillStyle = col; c.fill(); } start = i + 1; }
    if (dry) for (let k = 0; k < 6; k++) { const o = (k / 5 - 0.5) * 1.6; c.beginPath(); let on = false; for (let i = 0; i <= 40; i++) { const u = lerp(dry[0], min(p, dry[1]), i / 40); if (u > p) break; const q = strokePt(st, u), w = BW * widthOf(st.kind, u) * o, s = P.proj(S(q[0], q[1] + w)); if (!s) continue; if (noise(k * 50 + i) < 0.75 - 0.5 * (i / 40)) { on ? c.lineTo(s[0], s[1]) : c.moveTo(s[0], s[1]); on = true; } else on = false; } c.lineWidth = 1.2; c.strokeStyle = col; c.stroke(); }
    if (sheen > 0.02) { c.beginPath(); for (let i = 0; i <= n; i++) { const q = strokePt(st, i / n * p * 0.96), s = P.proj(S(q[0] - 0.02, q[1] - 0.02)); if (s) i ? c.lineTo(s[0], s[1]) : c.moveTo(s[0], s[1]); } c.lineWidth = 1.4; c.strokeStyle = rgba(sheen > 1 ? '#ff9a88' : '#6a6872', min(1, sheen) * 0.7); c.stroke(); }
  }
  // A whole character as it stands at T, with its gold light once the last stroke has landed (it blooms, it doesn't flash).
  function inkOf(c, P, w, T) {
    const S = charSurf(w, T), pr = progress(w, T), sts = pathOf()[w.ch], done = K[w.ch === '天' ? '天' : w.ch], red = w.gate, col = red ? '#9a0f1c' : '#0e0b0c';
    const big = w.ch === '天' ? rise(T, K.大, K.大 + 1.4) * (1 - rise(T, 82.6, 83.2)) : 0;
    sts.forEach((st, k) => { if (pr[k] > 0) strokeInk(c, P, S, st, pr[k], col, red ? 1.5 * (1 - rise(T, done + 2, done + 6)) + 0.4 : 1 - rise(T, w.s.find(s => s[2] === k)[1], w.s.find(s => s[2] === k)[1] + 3), w.ban === 2 && k === 1 ? [0.36, 0.58] : null); });
    const lit = rise(T, done, done + 1.3) * (1 - 0.65 * rise(T, done + 3, done + 6)) + big * 0.7;
    if (lit > 0.01) lay(c, () => { sts.forEach((st, k) => { if (pr[k] <= 0) return; for (let i = 0; i <= 12; i++) { const q = strokePt(st, i / 12 * pr[k]), s = P.proj(S(q[0], q[1])); if (s) glow(c, s[0], s[1], min(red ? 140 : 60, (red ? 60 : 16) * P.f / s[2]), big > 0.3 ? '#ff5030' : GOLD, lit * (red ? 0.32 : 0.5)); } }); });
  }
  // Banners, their poles and cross bars, standing in front of the samurai houses.
  const poleM = lazy(() => BAN.map(b => { const s = Math.sign(b.x), dk = mats.paint('#2a1c12'); return join(tube([[b.x + s * 47, -60, b.z], [b.x + s * 47, 222, b.z]], 2.8, 6, dk), tube([[b.x + s * 49, 207, b.z], [b.x - s * 48, 207, b.z]], 2, 5, dk), move(ball(4.6, mats.metal('#c9a24a'), 8, 5), { at: [b.x + s * 47, 224, b.z] })); }));
  const ID = turn(0, 0, 0);
  function bannerOut(out, c, P, T, B) {
    BAN.forEach((b, i) => {
      const at = [b.x, 140, b.z]; if (!P.proj(at) && !P.proj([b.x, 60, b.z]) && !P.proj([b.x, 220, b.z])) return;
      const w = WRITE[i], gone = i === 3 && T > 93 ? 1 : 0;
      if (i === 3 && T > 93) return;
      out.push({ d: deepOf(P, b.z), draw: () => {
        paint(faces(c, P, poleM()[i], i === 3 ? { at: [0, 1500 * rise(T, 88.4, 93) ** 2, 0], R: ID } : {}, B));
        if (gone >= 1) return;
        if (gone > 0) { c.save(); c.globalAlpha *= 1 - gone; }
        sheet(c, P, banF(i, T), bannerPic(), { nu: i === 3 ? 4 : 1, nv: i === 3 ? 6 : 3 });
        inkOf(c, P, w, T); if (gone > 0) c.restore();
      } });
    });
  }

  // ---- The brush through the film: poling the boat, writing, lifting between strokes, stuck in a hand, in the ink pot. ----
  const restTip = (boat, T, k) => { const cyc = (T * 0.55) % 1, push = sin(cyc * tau); return boat.p([16 * k, -16 + 4 * push, -112 - 18 * push]); };
  function brushAt(T, boat, kroot) {
    const side = Math.sign(boatPath(T)[0] || 1) || 1;
    for (const w of WRITE) {
      const a = w.s[0][0] - 1.3, z = w.s[w.s.length - 1][1] + 1.1; if (T < a || T > z) continue;
      const S = charSurf(w, T), sts = pathOf()[w.ch], at = (seg, f) => { const q = strokePt(sts[seg[2]], lerp(seg[3], seg[4], f)); return S(q[0], q[1]); };
      const lift = (p, h) => w.gate ? p : add(p, [0, 3 * h, -12 * h]);
      const gateTip = p => { const e = add(kroot, [0, 34, 0]), d = sub(p, e), L1 = hypot(...d); return add(e, d, 74 / L1); };
      const fit = p => w.gate ? gateTip(p) : p;
      for (let i = 0; i < w.s.length; i++) {
        const sg = w.s[i];
        if (T >= sg[0] && T <= sg[1]) { let tip = fit(at(sg, rise(T, sg[0], sg[1]) * 0.7 + go(T, sg[0], sg[1]) * 0.3)); if (w.ban === 0 && T > GRAB[0] - 0.05) tip = add(tip, [0, -3, -2]); return { tip, contact: !w.gate, jet: w.gate, w, seg: sg, ink: at(sg, rise(T, sg[0], sg[1]) * 0.7 + go(T, sg[0], sg[1]) * 0.3) }; }
        const nx = w.s[i + 1];
        if (T > sg[1] && nx && T < nx[0]) {
          const e = at(sg, 1), s0 = at(nx, 0), u = rise(T, sg[1], nx[0]);
          if (w.ban === 0 && T < GRAB[1]) { const tug = hold(T, GRAB[0], GRAB[0] + 0.15, GRAB[1] - 0.5, GRAB[1]), yank = rise(T, GRAB[1] - 0.4, GRAB[1]); return { tip: add(mid(e, at(nx, 0), yank * yank * 0.3), [0, -26 * tug + 6 * sin(T * 30) * tug, -10 - 20 * yank]), grab: tug, w }; }
          if (w.ban === 2 && T > DUNK[0] && T < DUNK[1]) { const pot = boat.p([-12, 14, -36]), k = hold(T, DUNK[0], DUNK[0] + 0.4, DUNK[1] - 0.4, DUNK[1]), dip = hold(T, DUNK[0] + 0.35, DUNK[0] + 0.55, DUNK[1] - 0.6, DUNK[1] - 0.4); return { tip: add(mid(lift(e, 1), pot, k), [0, -10 * dip, 0]), dunk: dip, w }; }
          return { tip: fit(mid(lift(e, bump(u, 0, 1) + (u > 0.5 ? 0 : 0)), lift(s0, 0), u) ), w, lifted: 1 };
        }
      }
      // coming in to the first stroke, or going back to the pole after the last
      const first = w.s[0], last = w.s[w.s.length - 1];
      if (T < first[0]) { const u = rise(T, a, first[0]); return { tip: mid(restTip(boat, T, side), fit(lift(at(first, 0), 1 - u * 0.9)), u), w, coming: u }; }
      const u = rise(T, last[1], z); return { tip: mid(fit(lift(at(last, 1), u)), restTip(boat, T, side), u), w, going: u };
    }
    // the boat's last stretch: dipping the brush into the river for red ink
    if (T > 102.6 && T < 104.9) { const k = hold(T, 102.8, 103.4, 104, 104.8), dip = hold(T, 103.3, 103.5, 103.9, 104.1); return { tip: add(mid(restTip(boat, T, side), boat.p([30, -2, 40]), k), [0, -18 * dip, 0]), red: dip }; }
    if (T > 150.8) { const k = rise(T, 151.4, 152.8); return { tip: mid(restTip(boat, T, side), add(kroot, [10, 2, 4]), k), hide: k }; }
    if ((T > 31.6 && T < 37.8) || (T > 45.8 && T < 57.2) || (T > 64.6 && T < 73.2) || (T > 96 && T < 102.6) || T < 23) return { tip: restTip(boat, T, side), pole: 1 };
    return { tip: restTip(boat, T, side), still: 1 };
  }
  // The stagehand's body over the film (the arms come after, from the brush).
  const KP = {
    stand: { body: [0, -6, 0], chest: [-0.08, 0, 0] },
    pole: { body: [0, -16, 0], chest: [-0.32, 0, 0], hips: [0, 0.25, 0], legL: [0.32, 0, 0.12], legR: [-0.2, 0, -0.12] },
    write: { body: [0, -18, 0], chest: [-0.22, 0.06, 0], head: [0.14, 0, 0], legL: [0.42, 0, 0.2], legR: [-0.28, 0, -0.2] },
    hurry: { body: [0, -24, 0], chest: [-0.4, 0.1, 0.06], head: [0.1, 0, 0], legL: [0.5, 0, 0.26], legR: [-0.34, 0, -0.24] },
    tug: { body: [0, -26, 0], chest: [0.3, 0, 0], hips: [0.2, 0, 0], head: [-0.1, 0, 0], legL: [0.66, 0, 0.22], legR: [-0.44, 0, -0.22] },
    look: { body: [0, -4, 0], chest: [0.16, 0, 0], head: [0.48, 0, 0] },
    back: { body: [0, -14, 0], chest: [-0.06, 0.55, 0], head: [0.1, 1.05, 0] },
    brace: { body: [0, -28, 0], chest: [-0.42, 0, 0], legL: [0.52, 0, 0.32], legR: [-0.32, 0, -0.32] },
    dunk: { body: [0, -36, 0], chest: [-0.74, -0.2, 0], head: [-0.2, 0, 0] },
    lunge: { body: [0, -10, 0], chest: [-0.5, 0.2, 0.1], head: [0.3, 0, 0], legL: [0.8, 0, 0.2], shinL: [-0.5, 0, 0], legR: [-0.6, 0, -0.2] },
    stiff: { body: [0, -2, 0], chest: [0.24, 0, 0], head: [0.32, 0, 0], legL: [0.1, 0, 0.16], legR: [-0.05, 0, -0.16] },
    caught: { body: [0, 4, 0], chest: [0.26, 0.1, 0], head: [0.4, 0.2, 0], legL: [0.9, 0, 0.12], shinL: [-1.3, 0, 0], footL: [0.4, 0, 0] },
    hide: { body: [0, -40, 0], chest: [-0.62, -0.3, 0], head: [-0.3, -0.85, 0], legL: [0.6, 0, 0.2], legR: [0.5, 0, -0.2] },
    peek: { body: [0, -38, 0], chest: [-0.55, -0.15, 0], head: [-0.1, -0.05, 0], legL: [0.6, 0, 0.2], legR: [0.5, 0, -0.2] }
  };
  const KTRACK = [[12, 'pole'], [19.3, 'brace', 0.1], [20.4, 'pole'], [21.2, 'brace'], [22, 'pole'], [23.6, 'write'], [26.6, 'tug', 0.15], [28.0, 'write'], [30.7, 'look', 0.3], [32.2, 'pole'], [38.4, 'write'], [44.9, 'look', 0.3], [46.4, 'pole'], [50.6, 'back'], [52, 'pole'],
    [57.4, 'write'], [60.8, 'dunk', 0.2], [62.2, 'write'], [63.9, 'brace', 0.3], [65.2, 'back', 0.6], [67, 'pole'], [69.4, 'back'], [70.4, 'pole'], [73.4, 'hurry'], [77.8, 'stiff', 0.6], [79.3, 'back', 0.4], [80.6, 'stiff', 0.3], [81.6, 'write'], [83.6, 'lunge', 0.3], [86.2, 'look', 0.4],
    [96.2, 'pole'], [102.4, 'stand'], [102.9, 'dunk', 0.6], [104.4, 'write'], [119.8, 'look', 0.4], [126, 'stand'], [129, 'look'], [150.6, 'stand'], [151.5, 'caught', 0.5], [152.6, 'hide', 2.6], [156.8, 'peek', 0.7], [158.6, 'hide'], [170, 'hide']];
  const kposeAt = t => rig.track(KTRACK.map(([a, n, h]) => [a, KP[n], h]), t);
  function stagehand(T, boat) {
    const kroot = boat.p([8, 6, -58]), br = brushAt(T, boat, kroot), F = KF();
    const tipD = sub(br.tip, kroot), face = br.pole || br.still || br.hide ? boat.yaw + PI : yawTo(-tipD[0], -tipD[2]) + 0 * PI;
    const yaw = br.pole ? boat.yaw + PI + 0.5 * Math.sign(boatPath(T)[0] || 1) : br.hide ? boat.yaw + PI - 1.2 : face;
    const place = { x: kroot[0], y: kroot[1], z: kroot[2], yaw, scale: KS };
    let pose = rig.loose(F.solve, kposeAt, T, { seed: 3, sway: T > 152.2 ? 0 : 0.6, ground: false, n: LITE ? 9 : 14, dt: LITE ? 0.085 : 0.055 });
    // the hands slide along the shaft to where they can hold it: the upper one near the chest, the lower one 22 below
    const H0 = add(kroot, [0, 29, 0]), toH = sub(H0, br.tip), dd = clamp(hypot(...toH) - 4, 30, BL - 12), dir = norm(toH), gR = add(br.tip, dir, dd), gL = add(br.tip, dir, dd - 17);
    pose = reach(place, pose, gR, gL);
    return { place, pose, br, dir, gR };
  }

  // ---- What the characters become. ----
  const grow = (T, t0, d = 2.4) => { const u = go(T, t0, t0 + d); if (u <= 0) return 0; const v = u - 1; return 1 + 2.7 * v * v * v + 1.7 * v * v; };
  function treeOut(out, c, P, T) {
    const g = grow(T, K.木); if (g <= 0) return; const b = BAN[0], s = max(0.02, g), f = { x0: 70 - 200 * s, x1: 70 + 200 * s, y0: -30, y1: -30 + 450 * s, z: b.z + 14 };
    flatItem(out, c, P, f, treePic(), { wave: 0.4 * sin(T * 0.9), nu: 3, nv: 2, bias: -6, both: true });
  }
  const FIRE = [{ x0: -360, x1: -40, z: 610 }, { x0: -120, x1: 200, z: 622 }, { x0: 120, x1: 420, z: 606 }];
  function fireOut(out, c, P, T) {
    const g = grow(T, K.火, 1.8) * (1 - rise(T, 58, 63)); if (g <= 0.01) return;
    FIRE.forEach((f, i) => { const y0 = heightAt((f.x0 + f.x1) / 2, f.z, T) - 8, fl = { ...f, y0, y1: y0 + (120 + 30 * sin(T * 2.3 + i)) * g }; flatItem(out, c, P, fl, flamePic(), { wave: 1.2, nu: 4, nv: 2, both: true, after: () => { const q = P.proj([(f.x0 + f.x1) / 2, y0 + 20, f.z - 6]); if (q && q[2] > 120) lay(c, () => flames(c, q[0], q[1], min(900, 300 * P.f / q[2]), min(500, 160 * g * P.f / q[2]), T, { seed: i * 7, a: 0.7 * g, glowing: 0.35 })); } }); });
  }
  // 土: the ground itself gets up. Five banks of printed earth heave out of the river one behind the other, each with a
  // shove, water pouring off them, and stand as a rampart across the whole street until the wave climbs over.
  const BANK = 790, TIERS = [[772, 318, 0.8], [800, 246, 0.55], [828, 174, 0.3], [854, 100, 0]];
  function bankOut(out, c, P, T) {
    const down = rise(T, 74.5, 80); if (T <= K.土 || down >= 1) return;
    TIERS.forEach(([z, h, dl], k) => {
      const t = T - K.土 - dl, u = t <= 0 ? 0 : 1 + (t < 2.4 ? -exp(-t * 3.2) * cos(t * 6) : 0); if (t <= 0) return; const y1 = lerp(-20, h, min(u, 1.2)) - (h + 60) * down + 4 * thud(T, K.土 + 1.5, 0.8);
      for (let i = 0; i < 4; i++) { const x0 = -1240 + i * 620 + (k % 2) * 90 - 45, dy = 10 * sin(i * 2.3 + k * 1.7); flatItem(out, c, P, { x0, x1: x0 + 624, z: z + (i % 2) * 0.5, y0: y1 + dy - 250, y1: y1 + dy }, earthPic(), { nu: 2, nv: 1, wave: 0.2 * down, both: true, after: () => {
        // the river runs off it: pale threads down the bank, thinning as it drains
        const pour = (1 - rise(t, 1, 4.6)) * min(1, t * 3); if (pour <= 0.02) return; for (let m = 0; m < 22; m++) { const x = x0 + 624 * noise(m * 3 + i + k * 7), w = (1.4 + 5 * noise(m + 5) ** 2) * pour, a = P.proj([x, y1 + dy - 14 - 20 * noise(m), z + 1]), b = P.proj([x + 14 * sin(m), max(y1 + dy - 60 - 130 * noise(m + 8), 16), z + 1]); if (!a || !b) continue; c.beginPath(); c.moveTo(a[0], a[1]); c.bezierCurveTo(a[0] + 9, lerp(a[1], b[1], 0.35), b[0] - 12, lerp(a[1], b[1], 0.65), b[0], b[1]); c.lineCap = 'round'; c.lineWidth = max(0.6, w * P.f / a[2]); c.strokeStyle = bokashi(c, 0, a[1], 0, b[1], ['#8e0c1a', '#c41a2a', rgba('#c41a2a', 0)]); c.stroke(); c.lineWidth *= 0.3; c.strokeStyle = bokashi(c, 0, a[1], 0, b[1], [rgba('#ffb0a0', 0.9), rgba('#ffb0a0', 0)]); c.stroke(); }
      } }); }
    });
  }
  const CLOUDS = [{ x0: -700, x1: -60, z: 1000 }, { x0: -260, x1: 380, z: 1030 }, { x0: 200, x1: 860, z: 990 }];
  function cloudOut(out, c, P, T) {
    const dn = rise(T, K.天 + 0.1, K.天 + 2.4), up = rise(T, 92.5, 99); if (dn <= 0 || up >= 1) return;
    CLOUDS.forEach((f, i) => { const y0 = lerp(1300, 420 + 30 * i, dn) + 1100 * up * up + 14 * sin(T * 0.8 + i); flatItem(out, c, P, { ...f, y0, y1: y0 + 280 }, cloudPic(), { nu: 3, nv: 1, wave: 0.5, bias: -10, both: true }); });
  }

  // ---- The robot: first a printed shape among the clouds, then a paper cut-out that comes down, then armour. ----
  const RX = 330, RZ = 1592, RYAW = 0.45, RPLACE = { x: RX, y: 0, z: RZ, yaw: RYAW }, GIANT0 = { x0: 900, x1: 2300, y0: 900, y1: 2860, z: 5600 }, GIANT1 = { x0: RX - 191, x1: RX + 191, y0: 0, y1: 535, z: RZ };
  const LIFT = 134.2, LAND = 140.2, UNFOLD = [140.6, 143.4], LOCK = 147.6;
  const RL = lazy(() => robotLook()), rigA = lazy(() => robotRig(29)), crestChest = lazy(() => move(crestRaw(), { at: [0, -252, 0] }));
  const robotPose = T => { const look = hold(T, 149.6, 151, 154.4, 156.4), away = rise(T, 154.6, 156.4); return { chest: [-0.16 * look, 0.12 * look - 0.12 * away, 0], head: [-0.48 * look - 0.06, 0.55 * look - 0.75 * away + 0.1 * hold(T, 158.4, 158.9, 159.6, 160.4), 0] }; };
  function giantFlat(T) { const u = rise(T, LIFT, LAND), arc = sin(PI * u) * 600, l = k => lerp(GIANT0[k], GIANT1[k], u * u * (1.6 - 0.6 * u)); return { x0: l('x0'), x1: l('x1'), y0: l('y0') + arc, y1: l('y1') + arc, z: l('z') }; }
  function robotOut(out, c, P, T, B) {
    if (T < UNFOLD[0]) return; const a = rise(T, UNFOLD[0], UNFOLD[1]), r = rigA(), place = RPLACE, J = r.solve(place, robotPose(T));
    out.push({ d: deepOf(P, RZ) - 30, draw: () => {
      const fs = r.faces(c, P, place, null, LW, { J, beams: B, lean: seen, look: RL(), alpha: a < 1 ? a : undefined }); if (T >= LOCK) fs.push(...faces(c, P, crestChest(), { at: J.chest.at, R: J.chest.R, scale: 1 }, B, { look: RL() })); paint(fs);
      const on = rise(T, LOCK + 0.2, LOCK + 1.6); if (on > 0) for (const s of [-1, 1]) { const q = P.proj(r.point(J, 'head', [s * 6, 461, -24])); if (q) lay(c, () => glow(c, q[0], q[1], 16 * P.f / q[2], '#ffd870', 0.6 * on)); }
    } });
    return J;
  }

  // ---- The crest's own path: in the bow, up to stamp the print like its seal, held there, then into the robot's chest. ----
  const STAMP = 133.2, FLY = [143.4, LOCK];
  const unproject = (P, sx, sy, d) => { const vz = d, vx = sx * vz / P.f, vy = -sy * vz / P.f, cy = cos(P.yaw), sy1 = sin(P.yaw), cp = cos(P.pitch), sp = sin(P.pitch), dy = vy * cp + vz * sp, z1 = -vy * sp + vz * cp; return [P.pos[0] + vx * cy + z1 * sy1, P.pos[1] + dy, P.pos[2] - vx * sy1 + z1 * cy]; };
  function towards(d) { const z = norm([-d[0], -d[1], -d[2]]), x = norm(cross([0, 1, 0], z)), y = cross(z, x); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; }
  function crestAt(T, boat, P, seal, J) {
    const home = { at: boat.p([0, 52, 36]), R: boat.R, s: 0.6 };
    if (T < 129.6) return home;
    const stampAt = d => unproject(P, seal[0], seal[1], d), Rf = towards(norm(sub(P.pos, stampAt(400))));
    if (T < STAMP) { const u = rise(T, 129.6, STAMP - 0.5), press = rise(T, STAMP - 0.5, STAMP), d = lerp(470, 352, press), to = stampAt(d), arc = [0, 160 * sin(PI * u), 0]; return { at: add(mid(home.at, to, u), arc), R: u < 0.6 ? home.R : Rf, s: 0.8, spin: (1 - u) * 2 * PI * (u > 0.05 ? 1 : 0) }; }
    if (T < FLY[0]) { const back = rise(T, STAMP + 0.1, STAMP + 1.2); return { at: add(stampAt(lerp(352, 430, back)), [0, 4 * sin(T * 1.3), 0]), R: Rf, s: 0.8 }; }
    const target = rigA().point(J, 'chest', crestMid()), u = rise(T, FLY[0], FLY[1]), from = stampAt(430), arc = [0, 120 * sin(PI * u), 0];
    return { at: add(mid(from, target, u), arc), R: u > 0.7 ? J.chest.R : Rf, s: lerp(0.8, 1, u), spin: u < 0.7 ? u / 0.7 * 2 * PI : 0 };
  }

  // ---- The camera. Hard cuts between shots; inside a shot it eases. Some shots ride with the boat (a chase with a reason). ----
  const kr = (T, b) => b.p([8, 6, -58]);
  // A character being written: over the stagehand's shoulder, then in until the banner fills the picture for the last strokes.
  const pen = (i, T, a, z, o = {}) => { const b = BAN[i], s = Math.sign(b.x), u = rise(T, a, z), d = lerp(o.far || 172, o.near || 118, u); return [[b.x - s * lerp(66, 26, u), lerp(128, 122, u), b.z - d], [b.x - s * lerp(20, 3, u), lerp(104, 112, u) + (o.y || 0), b.z], 860, 0]; };
  const SHOTS = [
    [0, (T) => [[0, lerp(150, 116, rise(T, 4.6, 6.4)), lerp(-760, -580, rise(T, 4.6, 6.4))], [0, 170, 1400], 760]],
    [6.4, T => { const r = route([[6.4, [-160, 60, 40, 120, 0, 560]], [9.8, [-60, 32, 210, 160, 4, 640]], [13.2, [30, 44, 140, 0, 30, -260]]])(T); return [r.slice(0, 3), r.slice(3), 640]; }],
    [13.2, (T, b) => [add(b.at, [-50, 34, 160 - 20 * rise(T, 13.2, 19.2)]), add(b.at, [0, 40, 0]), 640]],
    [19.2, (T, b) => [add(b.at, [92, 52, -36]), add(b.at, [0, 22, 12]), 650]],
    [23.4, T => pen(0, T, 23.6, 26.4)],
    [26.4, T => [[40 + 8 * rise(T, 26.4, 28), 92, 236], [92, 92, 372], 800, 0]],
    [28.1, T => pen(0, T, 27.4, 30.2, { far: 136, near: 112 })],
    [30.5, T => [[-150 - 20 * rise(T, 30.5, 34), 110, 70], [70, 210, 372], 600]],
    [34, (T, b) => [add(b.at, [104, 70, -110]), add(b.at, [0, 40, 80]), 640]],
    [38.6, T => pen(1, T, 40, 44)],
    [44.9, T => [[60, 180 + 30 * rise(T, 44.9, 49), 900], [-20, 60, 600], 600]],
    [49, (T, b) => [add(b.at, [50, 80, 130]), add(b.at, [-10, 60, -260]), 600]],
    [52, (T, b) => [add(b.at, [-84, 40, -64]), add(b.at, [24, 44, 170]), 620]],
    [57.4, T => pen(2, T, 57.6, 60.6)],
    [60.8, (T, b) => [b.p([-62, 46, -4]), b.p([-6, 24, -46]), 700, 0]],
    [62.3, T => pen(2, T, 61.6, 63.8, { far: 136, near: 112 })],
    [64, T => [[136, 54 + 20 * rise(T, 64, 69.6), 1080], [84, 70 + 70 * rise(T, 64.4, 67), 800], 600, 30]],
    [69.6, (T, b) => [add(b.at, [78, 34, 150]), add(b.at, [-10, 120, -260]), 600]],
    [73.4, T => pen(3, T, 73.6, 76.6)],
    [77.6, T => [[-210, 70, 1336], [-40, 250 + 60 * rise(T, 77.6, 81), 860], 560]],
    [79.2, (T, b) => [add(kr(T, b), [70, 30, 96]), add(kr(T, b), [-20, 34, -10]), 620]],
    [81.6, T => pen(3, T, 82.6, 85.6, { far: 158, near: 122, y: 8 })],
    [86.4, T => [[70, 44 + 20 * rise(T, 86.4, 96), 1430], [0, 300 + 110 * rise(T, 88, 95), 960], 500, 20]],
    [96, (T, b) => [add(b.at, [62, 62, -170]), [0, 150, 1650], 620]],
    [102.6, (T, b) => [b.p([120, 50, 70]), b.p([30, 4, 40]), 640]],
    [105.6, T => [[-150 + 60 * rise(T, 105.6, 112), 84, 1300], [0, 142, 1650], 840, 10]],
    [112, T => [[10, 150 - 20 * rise(T, 112, 116), 1352], [0, 0, 1040], 600, 0]],
    [116, T => [[0, 74, 1262 + 30 * rise(T, 116, 122)], [0, 150, 1650], 800, 0]],
    [122, T => [[90 - 30 * rise(T, 122, 127.4), 14, 1400], [0, 130, 1650], 640]],
    [127.4, T => [[0, 150, 980 - 20 * rise(T, 127.4, 147)], [0, 290, 2400], 640]],
    [147.6, T => [[RX - 120, 380, 1320 - 40 * rise(T, 147.6, 151)], [RX, 384, RZ], 600]],
    [151, (T, b) => [add(kr(T, b), [-60, 110, -110]), [RX, 400, RZ], 580]],
    [155.8, T => [[-150 + 20 * rise(T, 155.8, 166), 46, 1290], [150, 300, 1600], 520]]
  ];
  let printP = null;
  function shotAt(T, X, Y, b) {
    let i = SHOTS.length - 1; while (i && SHOTS[i][0] > T) i--;
    const tall = Y > X * 1.1; let [pos, at0, f, up = 50] = SHOTS[i][1](T, b); if (tall && (i === 0 || i === 29)) [pos, at0, f] = i ? [[0, 300 - 10 * rise(T, 127.4, 147), 1020], [0, 230, 2200], 640] : [[0, lerp(420, 300, rise(T, 4.6, 6.4)), lerp(-420, -300, rise(T, 4.6, 6.4))], [0, 90, 900], 700]; const at = tall ? add(at0, [0, up, 0]) : at0;
    const shake = 5 * (thud(T, K.土 + 1.5, 0.8) + thud(T, STAMP, 0.6) + thud(T, LAND, 0.9) + thud(T, LOCK, 0.6)), roll = i === 12 ? 0.05 * sin(T * 0.9) : i === 17 ? -0.04 * sin(T * 1.3) : 0;
    // never so low that the water under the lens slips behind it
    pos = [pos[0], max(pos[1], heightAt(pos[0], pos[2], T) + 24), pos[2]];
    const P = aim(add(pos, [0, shake, 0]), at, roll, { f: f * (tall ? 0.74 : 1), near: 6 }); P.shot = i; return P;
  }

  // ---- Particles, all of them big (they're the charm): spray, leaves, embers, clods, ink, paper. ----
  function drops(c, P, n, f, col) { for (let i = 0; i < n; i++) { const d = f(i); if (!d) continue; const q = P.proj(d.p); if (!q) continue; const r = min(d.r, 9) * P.f / q[2]; if (r < 0.3 || q[2] < 46) continue; if (d.leaf === undefined) { const R = min(r, 22); disc(c, q[0], q[1], R, d.col || col); if (R > 4 && d.wet !== false) disc(c, q[0] - R * 0.32, q[1] - R * 0.36, R * 0.3, 'rgba(255,226,214,0.75)'); continue; } const s = min(r, 20) * 1.7, a = d.leaf, x = cos(a) * s, y = sin(a) * s, w = 0.55 * cos(a * 2.3); c.beginPath(); c.moveTo(q[0] - x, q[1] - y); c.quadraticCurveTo(q[0] - y * w, q[1] + x * w, q[0] + x, q[1] + y); c.quadraticCurveTo(q[0] + y * 0.6, q[1] - x * 0.6, q[0] - x, q[1] - y); c.fillStyle = d.col || col; c.fill(); c.lineWidth = 1.4; c.strokeStyle = rgba(INK, 0.7); c.stroke(); } }
  function particles(c, P, T, boat) {
    const n = LITE ? 0.6 : 1;
    // spray at the bow and where hands break the surface
    drops(c, P, round(40 * n), i => { const a = (T * 1.3 + noise(i) * 2) % 1.2, s = noise(i + 4) - 0.5, base = boat.p([s * 50, 0, 80 + 10 * noise(i + 2)]); if (a > 1) return null; return { p: add(base, [s * 30 * a, 28 * a - 50 * a * a + heightAt(base[0], base[2], T) - base[1], 20 * a]), r: (1.6 + 2.2 * noise(i + 9)) * (1 - a) * min(1, a * 8), col: i % 4 ? '#c4202a' : '#ff9a8a' }; }, '#c4202a');
    // leaves off the tree as it grows
    const lv = go(T, K.木, K.木 + 6); if (lv > 0 && lv < 1) drops(c, P, round(70 * n), i => { const a = lv * (0.8 + 0.4 * noise(i)), x = 70 + (noise(i + 1) - 0.5) * 420 * a, y = 250 + 200 * noise(i + 2) - 260 * a * a, z = BAN[0].z + (noise(i + 3) - 0.5) * 160; return { p: [x + 20 * sin(T * 3 + i), y, z], r: 2.6 + 2 * noise(i + 5), leaf: T * (1.5 + noise(i)) + i, col: i % 3 ? '#4f7a3a' : '#8ab05a' }; }, '#4f7a3a');
    // embers from the fire
    const fe = hold(T, K.火 + 0.5, K.火 + 2, 56, 62); if (fe > 0) lay(c, () => drops(c, P, round(90 * n), i => { const f = FIRE[i % 3], a = (T * 0.4 + noise(i)) % 1; return { p: [lerp(f.x0, f.x1, noise(i + 2)) + 30 * sin(T + i), 40 + 260 * a, f.z - 20 + 40 * noise(i + 6)], r: (2.4 + 3 * noise(i + 3)) * (1 - a) * min(1, a * 8) * fe, col: i % 3 ? '#ff8a24' : '#ffd860' }; }, '#ff8a24'));
    // clods thrown up as the bank rises
    const cl = go(T, K.土, K.土 + 2.6); if (cl > 0 && cl < 1) drops(c, P, round(60 * n), i => { const a = cl, x = (noise(i) - 0.5) * 1400, z = BANK + (noise(i + 1) - 0.5) * 60; return { p: [x, 80 + 300 * a * (0.5 + noise(i + 2)) - 460 * a * a, z], r: 3 + 4 * noise(i + 3), col: i % 2 ? '#6e4e2a' : '#a07c46' }; }, '#6e4e2a');
    // the wave's crest throws red spray forward
    const wa = waveA(T); if (wa > 40) drops(c, P, round(150 * n), i => { const a = (T * 0.7 + noise(i)) % 1, x = (noise(i + 1) - 0.5) * 1400, z0 = waveZ(T); return { p: [x, wa * (0.85 + 0.2 * noise(i + 2)) + 120 * a - 260 * a * a, z0 + 40 + 220 * a], r: (2.2 + 4 * noise(i + 3)) * (1 - a) * min(1, a * 8), col: i % 5 ? '#b0101c' : '#ff8070' }; }, '#b0101c');
    // ink flicked off the brush where each stroke lands
    for (const w of WRITE) for (const sg of w.s) { const a = T - sg[0]; if (a < 0 || a > 0.7 || sg[3] > 0) continue; const S = charSurf(w, T), q = strokePt(pathOf()[w.ch][sg[2]], 0), p0 = S(q[0], q[1]); drops(c, P, 12, i => ({ p: add(p0, [(noise(i + sg[0]) - 0.5) * 40 * a, (noise(i + 2 + sg[0]) - 0.3) * 30 * a - 40 * a * a, -20 * a * noise(i + 5)]), r: (w.gate ? 4 : 1.4) * (1 - a) + 0.4 }), w.gate ? '#9a0f1c' : '#0e0b0c'); }
    // paper flakes as the cut-out giant becomes armour
    const pf = go(T, UNFOLD[0] - 0.3, UNFOLD[1] + 2); if (pf > 0 && pf < 1) drops(c, P, round(120 * n), i => { const a = pf, sx = (noise(i) - 0.5) * 380, sy = 535 * noise(i + 1); return { p: [sx * (1 + a), sy + 140 * a * noise(i + 2) - 220 * a * a, RZ - 40 - 200 * a * noise(i + 3)], r: (3 + 3 * noise(i + 4)) * (1 - a), col: i % 3 ? PAPER : '#7686ae' }; }, PAPER);
  }
  // A rope of water through 3D points: dark edge, red body, and pale streaks that run along it the way it flows.
  function stream(c, P, pts, w, T, k = 0, a = 1) {
    const Q = []; pts.forEach((p, i) => { const q = P.proj(p); if (q) Q.push([q[0], q[1], max(0.5, w(i / (pts.length - 1)) * P.f / q[2])]); }); if (Q.length < 3) return;
    const N = Q.map((q, i) => { const a0 = Q[max(0, i - 1)], b0 = Q[min(Q.length - 1, i + 1)], dx = b0[0] - a0[0], dy = b0[1] - a0[1], l = hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
    const body = g => { c.beginPath(); Q.forEach((q, i) => c.lineTo(q[0] + N[i][0] * q[2] * g, q[1] + N[i][1] * q[2] * g)); for (let i = Q.length - 1; i >= 0; i--) c.lineTo(Q[i][0] - N[i][0] * Q[i][2] * g, Q[i][1] - N[i][1] * Q[i][2] * g); c.closePath(); };
    c.save(); c.globalAlpha *= a; body(1.18); c.fillStyle = '#2a0308'; c.fill(); body(1); c.fillStyle = '#8e0a18'; c.fill(); body(0.62); c.fillStyle = '#bd1426'; c.fill();
    const wm = Q.reduce((s, q) => s + q[2], 0) / Q.length; for (const [o, lw, col, al] of [[-0.62, 0.2, '#ff7a66', 0.9], [-0.2, 0.12, '#ffc4b4', 0.95], [0.34, 0.14, '#ff5a4c', 0.8], [0.72, 0.1, '#ff9a88', 0.7]]) { c.beginPath(); Q.forEach((q, i) => c.lineTo(q[0] + N[i][0] * q[2] * o * cos(i * 0.35 + k), q[1] + N[i][1] * q[2] * o * cos(i * 0.35 + k))); c.setLineDash([wm * (3 + 2 * abs(o)), wm * (1.6 + abs(o))]); c.lineDashOffset = -T * wm * 9 + o * 60 + k * 20; c.lineWidth = max(0.7, wm * lw); c.strokeStyle = rgba(col, al); c.stroke(); }
    c.setLineDash([]); c.restore();
  }
  // The last character drinks the river: the water round the boat stands up in three ropes that twist into one at the brush,
  // and goes from its tip onto the gate. The rest of the river is drawn in behind them (tailZ).
  const SPOUT = [[-196, 1420, 0], [212, 1446, 2.1], [168, 1386, 4.2]];
  function jets(c, P, T, sh) {
    const br = sh.br, on = rise(T, 105.6, 106.6) * (1 - rise(T, 118.9, 120)); if (on <= 0.01 || !br.tip) return;
    const tip = br.tip, n = 26, fat = 1 + 0.5 * hold(T, 109, 113, 117, 119);
    SPOUT.map(([x, z, k], i) => ({ x, z, k, i, d: deepOf(P, z) })).sort((a, b) => b.d - a.d).forEach(({ x, z, k, i }) => {
      const y0 = heightAt(x, z, T) - 2, pts = list(n + 1, j => { const u = j / n, e = u * u * (3 - 2 * u), tw = (1 - u) * u * 4, a = k + u * 7 - T * 2.2; return [lerp(x, tip[0], e) + cos(a) * 16 * tw, lerp(y0, tip[1] + 4, u) + (30 + 14 * sin(T * 0.7 + k)) * sin(PI * u) * (0.4 + 0.6 * u), lerp(z, tip[2], e) + sin(a) * 12 * tw]; }), cut1 = max(3, round((n + 1) * on));
      const q = P.proj([x, y0 + 2, z]); if (q) { const tl = max(0.14, (P.pos[1] - y0) / q[2]); for (let r = 0; r < 4; r++) { const u = (r / 4 - T * 0.5 + 200) % 1, R = lerp(16, 62, u) * P.f / q[2]; c.beginPath(); c.ellipse(q[0], q[1], R, R * tl, 0, r, r + 4.4); c.lineWidth = max(0.8, 2 * P.f / q[2] * (1 - u * 0.6)); c.strokeStyle = rgba('#ffb0a0', on * 0.75 * (1 - u)); c.stroke(); } }
      stream(c, P, pts.slice(0, cut1), u => (lerp(17, 4.2, u ** 0.6) + 12 * exp(-u * 16) + 1.6 * sin(u * 16 - T * 9 + k)) * fat * on, T, k);
      // where it leaves the river the water heaps up round its foot
      if (q) { const R = 40 * fat * on * P.f / q[2], tl = max(0.16, (P.pos[1] - y0) / q[2]); c.save(); c.translate(q[0], q[1]); c.scale(1, tl); const g = c.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, '#8e0a18'); g.addColorStop(0.55, '#8e0a18'); g.addColorStop(1, rgba('#8e0a18', 0)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, tau); c.fill(); c.restore(); }
    });
    if (br.jet && br.ink) { const b = br.ink, m = list(15, j => { const u = j / 14, p = mid(tip, b, u); return [p[0], p[1] + 16 * sin(PI * u), p[2]]; }); stream(c, P, m, u => lerp(3.6, 9, u) + 0.8 * sin(u * 14 - T * 16), T, 7); }
  }

  // ---- The print's own margin, its title cartouche and the artist's red seal, at the start and again at the end. ----
  function printFrame(c, T, X, Y, crestP) {
    const a = max(1 - rise(T, 5.2, 6.4), hold(T, 127.4, 129.2, 144.6, 146.6)); if (a <= 0) return;
    const m = 0.06 * min(X, Y) + 10, x0 = -X + m, y0 = -Y + m, x1 = X - m, y1 = Y - m;
    c.save(); c.globalAlpha = a;
    c.beginPath(); c.rect(-X - 2, -Y - 2, 2 * X + 4, 2 * Y + 4); c.rect(x0, y0, x1 - x0, y1 - y0); c.fillStyle = bokashi(c, 0, -Y, 0, Y, ['#efe5cb', '#e6d8b6']); c.fill('evenodd');
    c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x0, y0, x1 - x0, y1 - y0); c.lineWidth = 1; c.strokeRect(x0 - 6, y0 - 6, x1 - x0 + 12, y1 - y0 + 12);
    const cw = 0.07 * min(X, Y) + 14, chh = cw * 4; c.fillStyle = '#efd88a'; c.fillRect(x1 - cw - 18, y0 + 18, cw, chh); c.lineWidth = 2; c.strokeRect(x1 - cw - 18, y0 + 18, cw, chh);
    c.fillStyle = rgba(INK, 0.7); for (let i = 0; i < 3; i++) c.fillRect(x1 - cw * 0.65 - 18, y0 + 30 + i * chh * 0.28, cw * 0.3, chh * 0.16);
    const ss = 0.09 * min(X, Y) + 14, sx = x0 + 22, sy = y1 - 22 - ss, stamped = rise(T, STAMP, STAMP + 0.25);
    c.fillStyle = SEAL; c.fillRect(sx, sy, ss, ss); c.fillStyle = PAPER; c.fillRect(sx + ss * 0.16, sy + ss * 0.16, ss * 0.68, ss * 0.68); c.fillStyle = SEAL; c.fillRect(sx + ss * 0.26, sy + ss * 0.26, ss * 0.48, ss * 0.2); c.fillRect(sx + ss * 0.26, sy + ss * 0.54, ss * 0.2, ss * 0.2); c.fillRect(sx + ss * 0.54, sy + ss * 0.54, ss * 0.2, ss * 0.2);
    if (stamped > 0 && crestPic) { const w = ss * 2.4, h = w * 184 / 352; c.globalAlpha = a * stamped * 0.92; c.drawImage(crestPic, sx + ss + 14, sy + ss - h, w, h); }
    c.restore();
    return [sx + ss + 14 + ss * 1.2, sy + ss - ss * 0.62];
  }
  const sealSpot = (X, Y) => { const m = 0.06 * min(X, Y) + 10, ss = 0.09 * min(X, Y) + 14; return [-X + m + 22 + ss + 14 + ss * 1.2, Y - m - 22 - ss * 0.62]; };

  // ---- Light: the moon ahead, the river's red from below, the boat's lantern, the fire while it burns. ----
  let LW = null;
  function lightsAt(T, boat) {
    const fire = hold(T, K.火, K.火 + 1, 56, 62), pts = [{ at: boat.lamp, col: '#ffb054', power: 1.3, reach: 150 }, { at: [boat.at[0], boat.at[1] - 30, boat.at[2]], col: '#ff2a1c', power: 0.5 * rise(T, 6, 16) * (1 - rise(T, 112, 118)), reach: 260 }];
    if (fire > 0) pts.push({ at: [0, 60, 620], col: '#ff7a24', power: 1.6 * fire, reach: 320 });
    if (T > 140) pts.push({ at: [RX - 60, 420, RZ - 140], col: '#ffe0a0', power: 0.6 * rise(T, LOCK, LOCK + 1.5), reach: 300 });
    return LW = lamps({ sun: { dir: [-0.4, 0.5, -0.75], col: '#c4d0ff', power: 0.55 }, sky: '#40568a', ground: T < 118 ? '#6a1214' : '#2a3a5a', amb: 0.36, rim: '#a8bcff', points: pts });
  }
  // The lamps the river mirrors.
  function glints(T, boat) {
    const L = [{ at: boat.lamp, c: [255, 172, 74], p: 1.5, r: 130 }], fire = hold(T, K.火, K.火 + 1, 56, 62);
    if (fire > 0) L.push({ at: [-120, 90, 612], c: [255, 120, 34], p: 2.2 * fire, r: 260 }, { at: [180, 80, 612], c: [255, 150, 50], p: 1.8 * fire, r: 240 });
    if (boat.at[2] > 1150) for (const s of [-1, 1]) L.push({ at: [s * 238, 96, GZ - 6], c: [255, 206, 110], p: 1.1, r: 190 });
    return L;
  }
  // The boat, the stagehand, the brush and the crest: separate items, kept above the deck they stand on.
  const brushRed = lazy(() => { const M = brushM(); return { V: M.V, F: M.F.map(f => f.m && f.m.col === '#0a0909' ? { ...f, m: mats.paint('#8e0c18', { spec: 1, gloss: 60 }) } : f) }; });
  function boatOut(out, c, P, T, B, boat, sh, cr) {
    const dB = max(0, deepOf(P, boat.at[2]) - 72), rank = p => dB + away(P, p) * 1e-3, rB = rank(boat.at);
    const hull = g => list(20, i => { const a = i / 20 * tau, v = [23 * g * sin(a) * (1 - 0.35 * unit(cos(a)) ** 3), -5, 4 + 88 * g * cos(a)], w = boat.p(v); return [w[0], heightAt(w[0], w[2], T) + 0.5, w[2]]; });
    out.push({ d: rB + 0.034, draw: () => { lie(c, P, hull(1.3), rgba('#140006', 0.3)); lie(c, P, hull(1.12), rgba('#140006', 0.42), rgba(T > 121 ? '#dff0f8' : '#ffb3a4', 0.75), 2.2); paint(faces(c, P, boatM(), { at: boat.at, R: boat.R, scale: BS0 }, B)); } });
    out.push({ d: rank(boat.lamp), draw: () => { paint(faces(c, P, lanternM(), { at: boat.lamp, R: boat.R, scale: BS0 }, B)); spot(c, P, boat.lamp, 70, '#ffb054', 0.55); } });
    const kc = [sh.place.x, sh.place.y + 24, sh.place.z];
    out.push({ d: min(rank(kc), rB + 0.018), draw: () => KF().draw(c, P, sh.place, sh.pose, T, { L: LW }) });
    const tip = sh.br.tip, mid1 = add(tip, sh.dir, 60), R = along(sh.dir);
    out.push({ d: min(rank(mid1), rB + 0.016) + (away(P, mid1) > away(P, kc) ? 0.002 : -0.002), draw: () => paint(faces(c, P, T > 103.6 ? brushRed() : brushM(), { at: tip, R, scale: BS }, B)) });
    if (cr && T < FLY[1]) out.push({ d: T < 129.6 ? min(rank(cr.at), rB + 0.012) : deepOf(P, cr.at[2]) - 20, draw: () => { const R1 = cr.spin ? mul(cr.R, turn(0, cr.spin, 0)) : cr.R; paint(faces(c, P, crestM(), { at: cr.at, R: R1, scale: cr.s }, B, { look: RL() })); lay(c, () => spot(c, P, cr.at, 90 * cr.s, GOLD, 0.22 + 0.4 * hold(T, 129.6, 130.4, 146.6, 147.6))); } });
    // hands that come up and grab: the gunwale early on, then the brush itself
    const grabs = [];
    if (T > 19.2 && T < 22.4) for (const [k, t0, t1] of [[1, 19.3, 20.5], [-1, 19.6, 21.7]]) { const up = hold(T, t0, t0 + 0.3, t1, t1 + 0.6); if (up > 0) { const g0 = boat.p([k * 36, -10, k * 22]); grabs.push({ at: g0, up: [-k * 0.35, 1, 0], fwd: [-k, 0, 0], s: 0.62, len: 34 * up, curl: 0.9 * up, fan: 0.9, lit: 0.6 }); } }
    if (sh.br.grab > 0) { const p = add(sh.br.tip, sh.dir, 20); const w0 = [p[0] - 16, heightAt(p[0], p[2], T) - 3, p[2] - 14], d = sub(p, w0); grabs.push({ at: w0, up: d, fwd: [0.5, 0, 0.9], s: 0.85, len: max(4, hypot(...d) / 0.85 - 8) * sh.br.grab, curl: 1, fan: 0.5, lit: 0.7 }); }
    for (const g of grabs) out.push({ d: rank(g.at) - 0.003, draw: () => { riverHand(c, P, g); } });
  }
  // The sky, and the robot still printed on it. Nothing in the town is drawn over this; it is the paper behind everything.
  // Printed sky: a band of indigo from the horizon up, stars, the moon and long printed clouds, all at fixed directions, so
  // they hold still whichever way the camera turns. The robot's printed shape stands among them, far behind the castle.
  const dirOf = (a, e) => [sin(a) * cos(e), sin(e), cos(a) * cos(e)], far = (P, d) => P.proj(add(P.pos, d, 40000));
  const STARS = list(LITE ? 110 : 180, i => [dirOf((noise(i) - 0.5) * tau, 0.06 + 1.2 * noise(i + 1) ** 1.5), 0.6 + 1.6 * noise(i + 2) ** 3, 0.35 + 0.5 * noise(i + 3)]);
  const BANDS = list(9, i => ({ a: -2.6 + i * 0.62 + 0.2 * noise(i), e: 0.1 + 0.22 * noise(i + 4), w: 0.5 + 0.3 * noise(i + 6), h: 0.05 + 0.03 * noise(i + 8) }));
  const bandPic = lazy(() => texture(512, 96, (c, W, H) => { c.beginPath(); c.moveTo(16, 70); for (let x = 16; x <= W - 40; x += 36) c.arc(x + 18, 64, 18 + 8 * noise(x), PI, 0); c.lineTo(W - 4, 80); c.lineTo(8, 80); c.closePath(); c.fillStyle = PAPER; c.fill(); c.lineWidth = 2.5; c.strokeStyle = rgba(INK, 0.75); c.stroke(); c.lineWidth = 1.2; for (let x = 40; x < W - 40; x += 36) { c.beginPath(); c.arc(x, 66, 9, PI * 1.1, PI * 1.9); c.stroke(); } }));
  const MOOND = norm([-0.62, 0.6, 0.51]);
  function skyOut(c, P, T, X, Y) {
    const hz = far(P, [sin(P.yaw), 0, cos(P.yaw)]), hy = hz ? hz[1] : P.f * Math.tan(P.pitch);
    c.fillStyle = bokashi(c, 0, hy - P.f * 1.3, 0, hy + 10, [SKY[0], SKY[1], SKY[2], SKY[3]]); c.fillRect(-X - 40, -Y - 40, 2 * X + 80, 2 * Y + 80);
    for (const [d, r, a] of STARS) { const q = far(P, d); if (q && abs(q[0]) < X + 20 && abs(q[1]) < Y + 20) disc(c, q[0], q[1], r, rgba('#fff4d0', a)); }
    const mq = far(P, MOOND); if (mq) { const r = 0.07 * P.f; glow(c, mq[0], mq[1], r * 3.4, '#fff2c0', 0.25); c.beginPath(); c.arc(mq[0], mq[1], r, 0, tau); c.fillStyle = bokashi(c, 0, mq[1] - r, 0, mq[1] + r, ['#fbf3d4', '#efe0aa']); c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); }
    for (const b of BANDS) { const l = far(P, dirOf(b.a - b.w / 2, b.e)), r = far(P, dirOf(b.a + b.w / 2, b.e)); if (!l || !r) continue; const dx = r[0] - l[0], dy = r[1] - l[1], L = hypot(dx, dy); if (L < 4 || L > 6 * X) continue; c.save(); c.translate(l[0], l[1]); c.rotate(atan2(dy, dx)); c.globalAlpha *= 0.85; c.drawImage(bandPic(), 0, -L * 0.17, L, L * 0.19); c.restore(); }
    if (giantPic && T < LIFT) { c.save(); c.globalAlpha *= 0.62; sheet(c, P, flatAt(GIANT0), giantPic, { nu: 1, nv: 1 }); c.restore(); }
  }

  // ---- One frame. ----
  function frameAt(c, T, X, Y) {
    const boat = boatAt(T), P = shotAt(T, X, Y, boat); seen = { x0: -X - 4, y0: -Y - 4, x1: X + 4, y1: Y + 4, px: max(0.5, c.canvas.width / (2 * X)) };
    shiver = thud(T, STAMP, 1.6) * 1.4 + thud(T, LAND, 1.2) + 0.4 * thud(T, LOCK, 0.8);
    c.save(); if (P.roll) c.rotate(P.roll);
    skyOut(c, P, T, X, Y); floor1(c, P, T);
    const B = beams(lightsAt(T, boat), P.pos), out = [], sh = stagehand(T, boat);
    flatItem(out, c, P, CASTLE, castlePic(), { nu: 3, nv: 1 });
    flatItem(out, c, P, GATE, gatePic(), { nu: 3, nv: 2, after: () => { wet(c, P, GATE, T); inkOf(c, P, WRITE[4], T); } });
    for (const f of [...SIDE, ...FLATS]) flatItem(out, c, P, f, pic(f.kind, f.seed), { both: true, after: () => wet(c, P, f, T) });
    const W = riverPic(T, X, Y, P, glints(T, boat)); waterOut(out, c, P, T, W); waveOut(out, c, P, T, W); overHands(out, c, P, T); handsOut(out, c, P, T, boat); bannerOut(out, c, P, T, B);
    treeOut(out, c, P, T); fireOut(out, c, P, T); bankOut(out, c, P, T); cloudOut(out, c, P, T);
    const J = robotOut(out, c, P, T, B) || rigA().solve(RPLACE, robotPose(T));
    if (giantPic && T >= LIFT && T < UNFOLD[1]) { const g = giantFlat(T); out.push({ d: deepOf(P, g.z) + 2, draw: () => { c.save(); c.globalAlpha *= 1 - rise(T, UNFOLD[0], UNFOLD[1]); sheet(c, P, flatAt(g, 0.5 * hold(T, LIFT, LIFT + 1, LAND - 1, LAND)), giantPic, { nu: 2, nv: 3 }); c.restore(); } }); }
    const cr = crestAt(T, boat, P, sealSpot(X, Y), J);
    boatOut(out, c, P, T, B, boat, sh, cr);
    out.sort((a, z) => z.d - a.d); for (const q of out) q.draw();
    // the sky takes the wave: a twist of red water climbing from its crest into the clouds
    const sk = hold(T, SKYUP, SKYUP + 1.2, 93, 96); if (sk > 0) for (let k = 0; k < (LITE ? 3 : 5); k++) { const x = (k - (LITE ? 1 : 2)) * (LITE ? 330 : 220), z = waveZ(T), y0 = waveA(T) * 0.9 + 30, y1 = 500 + 600 * rise(T, 92.5, 99); stream(c, P, list(25, j => { const u = j / 24, a = u * 9 - T * 2.4 + k * 2; return [x * (1 + 0.3 * u) + cos(a) * 46 * (1 - 0.5 * u), lerp(y0, y1, u), lerp(z, 1000, u) + sin(a) * 46]; }), u => (30 - 18 * u + 4 * sin(u * 14 - T * 7)) * sk, T, k); }
    jets(c, P, T, sh); particles(c, P, T, boat);
    c.restore();
    printFrame(c, T, X, Y, cr);
  }

  // ---- The page. A frame that throws is skipped, not the act; the canvases keep their scale. ----
  function play(stage, ms, t0, rate, frame, end) {
    let told = false; return stage.shoot(ms, (b, c, t) => { const T = t0 + t * rate; b.save(); c.save(); try { frame(b, c, T); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Shinkenger: skipped a frame', T.toFixed(2), e); } return; } b.restore(); c.restore(); root.SentaiKeyTurnKit.canvas.cover(T > 1.1 && T < END - 1.6); }, end);
  }
  let kept = null; const release = () => { kept?.(); kept = null; };
  function keep(...planes) {
    const page = pageLayer(); if (!page) return; const host = svgEl('foreignObject', { width: innerWidth, height: innerHeight }, page), still = document.createElement('canvas');
    still.width = planes[0].canvas.width; still.height = planes[0].canvas.height; still.style.cssText = 'width:100%;height:100%;display:block'; for (const p of planes) still.getContext('2d')?.drawImage(p.canvas, 0, 0);
    host.appendChild(still); const drop = () => page.remove(); kept = drop; setTimeout(drop, 4000);
  }
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const thin = (g, a, X, Y) => { g.save(); g.globalCompositeOperation = 'destination-in'; g.fillStyle = rgba('#000000', a); g.fillRect(-X * 1.4 - 60, -Y * 1.4 - 60, 2.8 * X + 120, 2.8 * Y + 120); g.restore(); };
  function veil(b, c, T, X, Y) { const a = rise(T, 0, 1); if (a < 1) thin(b, a, X, Y); const z = 1 - rise(T, END - 1.4, END - 0.1); if (z < 1) for (const g of [b, c]) thin(g, z, X, Y); }
  // Models and pictures are made before the shot that needs them, one each frame, so no frame waits.
  const FIRST = [bandPic, castlePic, gatePic, backPic, bannerPic, () => pic('house', 0), () => pic('wall', 1), ...FLATS.map(f => () => pic(f.kind, f.seed)), ...SIDE.map(f => () => pic(f.kind, f.seed)), giantSrc, crestSrc, boatM, lanternM, crestRaw, crestM, brushM, hoodM, KF, pathOf, poleM, ripples, ...[...FLATS, ...SIDE].map(f => () => thumbOf(pic(f.kind, f.seed), 96, 32)), () => thumbOf(castlePic(), 128, 72), () => thumbOf(gatePic(), 128, 80)];
  const LATER = [treePic, flamePic, earthPic, cloudPic, brushRed, rigA, crestChest];
  const READY = [...FIRST, ...LATER];
  let done1 = 0; const make = () => { if (done1 < READY.length) { try { READY[done1](); } catch { /* it is made again where it is used */ } done1++; } };
  const frame1 = () => new Promise(ok => { root.requestAnimationFrame?.(() => ok()); setTimeout(ok, 60); });
  async function charge() {
    while (done1 < FIRST.length) { make(); await frame1(); }
    const st = theatre(), { X, Y } = st; let last;
    await play(st, ACT2 * 1000, 0, 1, (b, c, T) => { last = [b, c]; if (T > 1.2) make(); frameAt(b, T, X, Y); veil(b, c, T, X, Y); }).finished;
    if (last) keep(...last);
  }
  function trail({ pieces, duration }) {
    const st = theatre(), { X, Y } = st; for (const p of pieces) p.style.visibility = 'hidden'; let first = true, last;
    const job = play(st, duration, ACT2, (ACT3 - ACT2) * 1000 / duration, (b, c, T) => { last = [b, c]; if (first) { first = false; release(); } make(); frameAt(b, T, X, Y); }, () => { for (const p of pieces) p.style.visibility = ''; });
    return () => { if (last) try { keep(...last); } catch { /* the stage has already gone */ } job.stop(); };
  }
  async function arrive() {
    const st = theatre(), { X, Y } = st; let first = true;
    await play(st, (END - ACT3) * 1000, ACT3, 1, (b, c, T) => { if (first) { first = false; release(); } make(); frameAt(b, T, X, Y); veil(b, c, T, X, Y); }).finished;
  }
  const flight = { duration: (ACT3 - ACT2) * 1000, wake: false, trail, land: arrive };
  themes.shinkenger = {
    models: LITE ? 'light' : 'full',
    bench: { covers: true, moments: [3, 9, 16, 21, 25, 31, 36, 43, 48, 55, 61, 66, 71, 76, 80, 84, 89, 94, 100, 108, 114, 121, 125, 131, 138, 142, 146, 150, 155, 161], ready: () => { while (done1 < READY.length) make(); } },
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
