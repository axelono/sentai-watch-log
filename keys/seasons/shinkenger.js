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
  const { robotLook, mats, lamps, lathe: lathe0, ball: ball0, tube: tube0, plate, block: block0, join, move, texture, faces: facesOf, paint, robotRig, robot, turn, beams, vec, drawing, sheet, puff, billow, flames, grain, figure } = model;
  const { sin, cos, PI, min, max, floor, hypot, abs, atan2, sqrt, round, exp } = Math;
  const { add, sub, dot, cross, norm, mix: mid, app, mul } = vec;
  const ACT2 = 52, ACT3 = 104, END = 166;
  // On a phone the models come in a light set: the same shapes and movements with fewer faces (kit: canvas.lightSet).
  const LITE = root.SentaiKeyTurnKit.canvas.lightSet(), less = (n, least, k = 0.6) => LITE ? min(n, max(least, round(n * k))) : n;
  let seen = { x0: -800, y0: -500, x1: 800, y1: 500, px: 1 };
  const faces = (c, P, M, pl, B, o) => facesOf(c, P, M, pl, null, { beams: B, ...o, lean: seen });
  const tube = (pts, r, n, m, o) => tube0(pts, r, less(n, 4), m, o), ball = (r, m, n = 12, rows = 7) => ball0(r, m, less(n, 6), less(rows, 4)), lathe = (p, n, m, o) => lathe0(p, less(n, 8), m, o);
  const box = (w, h, d, m, at = [0, 0, 0], tn) => move(block0(w, h, d, m, { bevel: 0 }), { at, turn: tn });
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
  const paperGrain = (c, w, h, seed, a = 0.12) => { grain.speckle(c, w, h, w * h / 70, seed, ['#000000', '#ffffff', '#6b4a2a'], a, 1.6); for (let i = 0; i < w / 6; i++) { c.fillStyle = rgba('#ffffff', 0.04 * noise(i + seed)); c.fillRect(noise(i + seed + 1) * w, 0, 1 + 2 * noise(i + seed + 2), h); } };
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
    const mx = (f.x0 + f.x1) / 2, cx = clamp(P.pos[0], f.x0, f.x1), d = hypot(cx - P.pos[0], (f.y0 + f.y1) / 2 - P.pos[1], f.z - P.pos[2]);
    const q0 = P.proj([f.x0, f.y0, f.z]), q1 = P.proj([f.x1, f.y1, f.z]), q2 = P.proj([mx, f.y1, f.z]);
    if (!q0 && !q1 && !q2) return;
    out.push({ d: d + (o.bias || 0), draw: () => {
      c.save(); if (o.a !== undefined) c.globalAlpha *= o.a;
      sheet(c, P, flatAt(f, o.wave || 0), picF, { nu: o.nu || 3, nv: o.nv || 1, back: o.both ? picF : backPic() });
      // the board's edge, where the flat stops: cream card, a few units thick
      for (const x of [f.x0, f.x1]) { const a = P.proj([x, f.y1, f.z]), b = P.proj([x, f.y0, f.z]), e = P.proj([x, f.y1, f.z + 5]), g = P.proj([x, f.y0, f.z + 5]); if (a && b && e && g) { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(e[0], e[1]); c.lineTo(g[0], g[1]); c.lineTo(b[0], b[1]); c.closePath(); c.fillStyle = '#d8c9a4'; c.fill(); } }
      o.after?.(); c.restore();
    } });
  }
  // The ground under the town is paper too, a dark printed slate, so the river has something to rise over.
  function floor1(c, P) {
    const g = (x, z) => P.proj([x, -2, z]), pts = [[-1400, -600], [1400, -600], [1400, 3200], [-1400, 3200]].map(([x, z]) => [x, -2, z]);
    space.face(c, P, pts, '#2a2f38');
  }

  // ---- The river of the dead: a sheet of red water over the whole town, the one thing here that is really in 3D. ----
  const NX = LITE ? 18 : 28, NZ = LITE ? 22 : 34, CH = LITE ? 3 : 4;
  // Times of the story, used by the water, the boat and the writing.
  const K = { 木: 30.6, 火: 44.8, 土: 63.8, 大: 77.6, 天: 86.0, 水: 119.6 }, WAVE0 = 66, SKYUP = 87.2, INK0 = 104.6;
  const BAN = [{ ch: '木', x: 98, z: 372 }, { ch: '火', x: -98, z: 652 }, { ch: '土', x: 98, z: 932 }, { ch: '天', x: -98, z: 1212 }];
  const levelAt = T => T < 104 ? lerp(4, 30, rise(T, 6, 18)) + 6 * rise(T, 40, 52) + 10 * rise(T, 92, 100) : lerp(46, -14, rise(T, INK0 + 1, 118.4));
  // The wave behind the boat: where its crest is and how tall. 大 makes it bigger; 天 lifts it away into the sky.
  const waveZ = T => T < WAVE0 ? 700 : lerp(lerp(840, 980, rise(T, WAVE0, 76)), 1080, rise(T, 78, 85)) - 120 * rise(T, SKYUP, 96);
  const waveA = T => (T < WAVE0 ? 0 : 200 * rise(T, WAVE0, 75) + 150 * rise(T, K.大 + 0.2, K.大 + 3.4)) * (1 - 0.92 * rise(T, SKYUP, 95.5));
  function heightAt(x, z, T) {
    let y = levelAt(T) + 5 * sin(0.012 * x + 0.9 * T) + 4 * sin(0.017 * z - 1.3 * T) + 3 * sin(0.02 * (x + z) + 2.1 * T);
    if (T < 16) for (let r = 0; r < ROWS.length; r++) { const dz = z - ROWS[r] - 30; y += 16 * hold(T, 5 + r * 0.7, 8 + r * 0.7, 12, 16) * exp(-dz * dz / 2400); }
    // 木 holds it back: it piles up behind the tree and falls away in front
    const tr = rise(T, K.木, K.木 + 2.4) * (1 - rise(T, 50, 58)); if (tr) y += tr * 30 * (1 / (1 + exp((z - BAN[0].z) / 30)) - 0.4);
    const fr = rise(T, K.火, K.火 + 1.6) * (1 - rise(T, 56, 62)); if (fr) { const dz = z - BAN[1].z - 30; y -= fr * 26 * exp(-dz * dz / 16000); }
    const wa = waveA(T); if (wa > 0) { const d = z - waveZ(T), s = d < 0 ? 260 : 80; y += wa * exp(-d * d / (s * s)) * (1 + 0.12 * sin(x * 0.02 + T * 2)); if (d > 0) y += wa * 0.06 * exp(-d / 60) * sin(x * 0.05 - T * 6); }
    // the earth bank holds the river behind it until the wave climbs over
    const er = rise(T, K.土, K.土 + 2) * (1 - rise(T, 74, 80)); if (er && z > BAN[2].z + 40) y -= er * 14 * unit((z - BAN[2].z - 40) / 80);
    // the last character drinks the river up: the town drains and only the moat before the gate stays
    if (T > 112) { const m = rise(T, K.水, K.水 + 3); if (z > GZ - 260) y = lerp(y, 6 + 1.2 * sin(0.03 * x + T), m); }
    return y;
  }
  // The water is sampled on a grid that rides with the camera: fine close to the lens, coarse far off, so it stays smooth.
  const GXs = list(NX + 1, i => { const s = i / NX * 2 - 1; return s * (0.7 + 0.5 * s * s); }), GZs = list(NZ + 1, j => { const t = j / NZ; return -50 + 160 * t + 3900 * t * t; });
  const GV = list((NX + 1) * (NZ + 1), () => [0, 0, 0]); let gT = -1, gP = null;
  function heights(T, P) {
    if (T === gT && P === gP) return; gT = T; gP = P; const sy = sin(P.yaw), cy = cos(P.yaw), cx = P.pos[0], cz = P.pos[2];
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const v = GV[j * (NX + 1) + i], w = GXs[i] * (abs(GZs[j]) + 90) * 1.9, x = cx + cy * w + sy * GZs[j], z = cz - sy * w + cy * GZs[j]; v[0] = x; v[2] = z; v[1] = heightAt(x, z, T); }
  }
  const MOON = norm([-0.62, 0.6, 0.51]);
  // Its colour: red by default, clear night water where the last character has turned the moat into water.
  function waterOut(out, c, P, T, boat) {
    heights(T, P); const row = NX + 1, clean = rise(T, K.水 + 0.4, K.水 + 4), lamp = boat.lamp, red = T < 108 ? 1 : 1 - rise(T, 108, 118) * 0.3;
    for (let j = 0; j < NZ; j++) for (let i0 = 0; i0 < NX; i0 += CH) {
      const i1 = min(NX, i0 + CH), A0 = GV[j * row + i0], A1 = GV[(j + 1) * row + i1], m0 = mid(A0, A1, 0.5);
      if (A0[1] < -8 && A1[1] < -8 && GV[j * row + i1][1] < -8) continue;
      if (!P.proj(A0) && !P.proj(A1) && !P.proj(GV[(j + 1) * row + i0]) && !P.proj(GV[j * row + i1])) continue;
      out.push({ d: away(P, m0) + 20, draw: () => {
        for (let i = i0; i < i1; i++) {
          const a = GV[j * row + i], b = GV[j * row + i + 1], e = GV[(j + 1) * row + i + 1], g = GV[(j + 1) * row + i];
          if (a[1] < -6 && b[1] < -6 && e[1] < -6 && g[1] < -6) continue;
          const qa = P.proj(a), qb = P.proj(b), qe = P.proj(e), qg = P.proj(g), near = !qa || !qb || !qe || !qg || qa[2] < 40 || qb[2] < 40 || qe[2] < 40 || qg[2] < 40;
          if (near && P.view(a)[2] < 6 && P.view(b)[2] < 6 && P.view(e)[2] < 6 && P.view(g)[2] < 6) continue;
          let n = norm(cross(sub(g, a), sub(b, a))); if (n[1] < 0) n = [-n[0], -n[1], -n[2]]; const m = mid(mid(a, b, 0.5), mid(g, e, 0.5), 0.5), v = norm(sub(P.pos, m));
          const hh = norm(add(MOON, v)), sp = max(0, dot(n, hh)) ** 240, df = max(0, dot(n, MOON)), steep = 1 - n[1], lp = sub(lamp, m), ld = hypot(...lp), ls = max(0, dot(n, norm(add(norm(lp), v)))) ** 40 * 120 / (ld + 80);
          let dzr = 1e9; for (const z0 of ROWS) dzr = min(dzr, abs(m[2] - z0 - 30)); const redd = T > 20 ? 1 : unit((T - 5.4) / 4 - dzr / 260 - abs(m[0]) / 3000), crest = waveA(T) > 30 ? unit((m[1] - levelAt(T)) / waveA(T) - 0.72) * 3 : 0;
          const k = unit(0.22 + 0.5 * df + 0.25 * steep), cl = abs(m[2] - GZ + 120) < 200 ? clean : 0, A = cl ? mixC(RED, CLEAR, cl) : redd < 1 ? mixC(CLEAR, RED, redd) : RED;
          const r = A.deep[0] + (A.mid[0] - A.deep[0]) * k + (A.lit[0] - A.mid[0]) * sp * 1.6 + 200 * ls + (A.foam[0] - A.mid[0]) * unit(crest) * 0.55;
          const gg = A.deep[1] + (A.mid[1] - A.deep[1]) * k + (A.lit[1] - A.mid[1]) * sp * 1.6 + 120 * ls + (A.foam[1] - A.mid[1]) * unit(crest) * 0.55;
          const bb = A.deep[2] + (A.mid[2] - A.deep[2]) * k + (A.lit[2] - A.mid[2]) * sp * 1.6 + 60 * ls + (A.foam[2] - A.mid[2]) * unit(crest) * 0.55;
          const col = 'rgb(' + (min(255, r * red + (1 - red) * 90) | 0) + ',' + (min(255, gg) | 0) + ',' + (min(255, bb) | 0) + ')';
          if (near) { space.face(c, P, [a, b, e, g], col, col, 1.1); continue; } c.beginPath(); c.moveTo(qa[0], qa[1]); c.lineTo(qb[0], qb[1]); c.lineTo(qe[0], qe[1]); c.lineTo(qg[0], qg[1]); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 1.1; c.strokeStyle = col; c.stroke();
        }
      } });
    }
  }
  const mixC = (A, B, u) => ({ deep: A.deep.map((v, i) => lerp(v, B.deep[i], u)), mid: A.mid.map((v, i) => lerp(v, B.mid[i], u)), lit: A.lit.map((v, i) => lerp(v, B.lit[i], u)), foam: A.foam.map((v, i) => lerp(v, B.foam[i], u)) });
  // Where a flat meets the water the paper soaks dark: a band up from the waterline, drawn on the flat.
  function wet(c, P, f, T) {
    const n = 8; c.beginPath(); for (let i = 0; i <= n; i++) { const x = lerp(f.x0, f.x1, i / n), q = P.proj([x, heightAt(x, f.z, T) + 14, f.z - 1]); if (!q) return; i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }
    for (let i = n; i >= 0; i--) { const x = lerp(f.x0, f.x1, i / n), q = P.proj([x, f.y0, f.z - 1]); if (!q) return; c.lineTo(q[0], q[1]); } c.closePath(); c.fillStyle = rgba('#2a0608', 0.55); c.fill();
  }

  // ---- Hands in the water. Three shapes (open, grasping, half shut), modelled once; many of them rise, reach and sink. ----
  const handM = lazy(() => [0, 1, 2].map(k => { const m = mats.paint('#b0141f', { spec: 1.1, gloss: 60, rim: 0.5, emit: 0.12 }), curl = [0.08, 0.95, 0.5][k], fan = [1, 0.35, 0.6][k];
    const finger = (x, len, a) => { let p = [x, 15, 0], ang = 0; const pts = [p]; for (let i = 0; i < 3; i++) { ang += curl * 0.62; p = add(p, [a * fan * len / 6, len / 3 * cos(ang), -len / 3 * sin(ang)]); pts.push(p); } return tube(pts, 1.7, 5, m); };
    return join(move(ball(8, m, 8, 5), { at: [0, 8, 0], scale: [1, 1.05, 0.42] }), tube([[0, -16, 0], [0, -2, 0], [0, 4, 0]], 4.4, 6, m), finger(-5, 14, -1.1), finger(-1.7, 17, -0.35), finger(1.7, 16, 0.35), finger(5, 12, 1.1), tube([[6, 3, 0], [11 + 3 * fan, 8, -2 * curl], [13 + 4 * fan, 13, -5 * curl]], 2, 5, m)); }));
  const HANDS = list(LITE ? 26 : 44, i => ({ x: (noise(i + 3) - 0.5) * 1500, z: -200 + noise(i + 7) * 1900, k: i % 3, s: 0.55 + 0.35 * noise(i + 1), ph: noise(i + 5) * 9, yaw: noise(i + 8) * tau, t0: 8 + 6 * noise(i + 2) }));
  function handsOut(out, c, P, T, B, boat) {
    const L = HANDS.length, off = T > 116 ? 1 - rise(T, 112, 117) : 1; if (off <= 0) return;
    for (let i = 0; i < L; i++) {
      const h = HANDS[i]; if (T < h.t0) continue; const cyc = (T - h.t0 + h.ph) % 6.5, up = bump(cyc, 0, 6.5) * rise(T, h.t0, h.t0 + 2) * off;
      // they gather where the boat is, and never come up through a flat
      let x = h.x, z = h.z + (T > 20 && T < 104 ? (boat.at[2] - 300) * 0.0 : 0); if (abs(x) < CANAL + 10 && T > 20 && T < 50) x += 60 * Math.sign(x || 1);
      if (up < 0.05) continue; const y = heightAt(x, z, T) - 18 + 30 * up * h.s, q = P.proj([x, y, z]); if (!q) continue;
      const lean = 0.5 * sin(T * 1.3 + h.ph), R = mul(turn(0, h.yaw + 0.4 * sin(T * 0.6 + i), 0), turn(lean * 0.5 - 0.3, 0, lean * 0.3));
      out.push({ d: away(P, [x, y, z]) - 4, draw: () => paint(faces(c, P, handM()[h.k], { at: [x, y, z], R, scale: h.s }, B)) });
    }
  }
  // On the wave's front the hands are bigger and many more, all reaching for the boat.
  function waveHands(out, c, P, T, B) {
    const A = waveA(T); if (A < 30) return; const zc = waveZ(T), n = LITE ? 12 : 24;
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1) - 0.5) * 1300 + 40 * sin(i * 2.1), up = 0.35 + 0.65 * noise(i + 31), z = zc + 40 + 30 * noise(i + 4), y = heightAt(x, z, T) * (0.55 + 0.4 * up) + 10 * sin(T * 2 + i);
      if (!P.proj([x, y, z])) continue; const R = mul(turn(0, PI + 0.5 * (noise(i) - 0.5), 0), turn(-0.9 + 0.3 * sin(T * 1.7 + i), 0, 0.3 * sin(T + i)));
      out.push({ d: away(P, [x, y, z]) - 30, draw: () => paint(faces(c, P, handM()[i % 3], { at: [x, y, z], R, scale: 1.3 + 0.9 * noise(i + 9) * (A / 300) }, B)) });
    }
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
  const BS = 0.78, BL = 118 * BS, brushM = lazy(() => { const bam = mats.paint('#b89a52', { spec: 0.4 }), knot = mats.paint('#8a6a34'), hair = mats.matte('#2a2220'), wet = mats.paint('#0a0909', { spec: 1, gloss: 60 });
    return join(move(lathe([[0, 0], [3, 2], [7, 9], [8.4, 16], [7.4, 22], [6, 25]], 12, hair), {}), move(lathe([[0, 0], [2.6, 1.6], [5.6, 6]], 12, wet), {}), tube([[0, 24, 0], [0, BL, 0]], 3.2, 8, bam), ...[44, 70, 96].map(y => move(lathe([[3.3, y], [3.9, y + 1.2], [3.3, y + 2.4]], 8, knot), {})), tube([[0, 25, 0], [0, 28, 0]], 4.6, 8, knot)); });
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
    return (u, v) => { const sw = 2.2 * sin(T * 1.1 + i + v * 2) * v, fl = tr * (10 * v * (1 - u) * sin(T * 6.5 + v * 3 + u) + 22 * v * v * (1 - u)); return [b.x - 26 + 52 * u + sw * 0.3 + fl * 0.4, 210 - 146 * v + fl * 0.3 * u, b.z + sw + fl]; }; };
  const gateAt = (u, v) => flatAt(GATE)(u, v);
  const charSurf = (w, T) => { if (w.gate) return (u, v) => gateAt((512 + 236 * u) / GATEW, (398 + 182 * v) / GATEH); const f = banF(w.ban, T); return (u, v) => f(0.5 + 0.4 * u, 0.5 + 0.143 * v); };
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
  const poleM = lazy(() => BAN.map(b => { const s = Math.sign(b.x), dk = mats.paint('#2a1c12'); return join(tube([[b.x + s * 28, -60, b.z], [b.x + s * 28, 224, b.z]], 2.4, 6, dk), tube([[b.x + s * 30, 211, b.z], [b.x - s * 30, 211, b.z]], 1.7, 5, dk), move(ball(4, mats.metal('#c9a24a'), 8, 5), { at: [b.x + s * 28, 226, b.z] })); }));
  function bannerOut(out, c, P, T, B) {
    BAN.forEach((b, i) => {
      const at = [b.x, 140, b.z]; if (!P.proj(at) && !P.proj([b.x, 60, b.z]) && !P.proj([b.x, 220, b.z])) return;
      const w = WRITE[i], gone = i === 3 ? rise(T, 89, 92) : 0;
      out.push({ d: away(P, at), draw: () => {
        paint(faces(c, P, poleM()[i], {}, B));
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
    const H0 = add(kroot, [0, 29, 0]), toH = sub(H0, br.tip), dd = clamp(hypot(...toH), 30, BL - 5), dir = norm(toH), gR = add(br.tip, dir, dd), gL = add(br.tip, dir, dd - 17);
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
  const BANK = 790;
  function bankOut(out, c, P, T) {
    const u = rise(T, K.土, K.土 + 1.6), down = rise(T, 75, 80); if (u <= 0 || down >= 1) return;
    const top = lerp(-90, 130, u) - 220 * down + 6 * thud(T, K.土 + 1.5, 0.8);
    for (const [x0, x1] of [[-1100, -60], [-80, 80], [60, 1100]]) flatItem(out, c, P, { x0, x1, z: BANK + (x0 === -80 ? -4 : 0), y0: top - 240, y1: top }, earthPic(), { nu: 3, nv: 1, wave: 0.2 * down, both: true });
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
    out.push({ d: away(P, [RX, min(P.pos[1], 535), RZ]) + 40, draw: () => {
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
  const SHOTS = [
    [0, (T) => [[0, lerp(150, 116, rise(T, 4.6, 6.4)), lerp(-760, -580, rise(T, 4.6, 6.4))], [0, 170, 1400], 760]],
    [6.4, T => { const r = route([[6.4, [-160, 60, 40, 120, 0, 560]], [9.8, [-60, 32, 210, 160, 4, 640]], [13.2, [30, 44, 140, 0, 30, -260]]])(T); return [r.slice(0, 3), r.slice(3), 640]; }],
    [13.2, (T, b) => [add(b.at, [-50, 34, 160 - 20 * rise(T, 13.2, 19.2)]), add(b.at, [0, 40, 0]), 640]],
    [19.2, (T, b) => [add(b.at, [92, 52, -36]), add(b.at, [0, 22, 12]), 650]],
    [23.4, (T, b) => [add(kr(T, b), [-62, 54, -92]), [92, 138, 372], 660]],
    [26.4, (T, b) => [add(kr(T, b), [80, 36, 10]), add(kr(T, b), [34, 44, 52]), 660]],
    [28.1, (T, b) => [add(kr(T, b), [-62, 54, -92]), [92, 138, 372], 660]],
    [30.5, T => [[-150 - 20 * rise(T, 30.5, 34), 110, 70], [70, 210, 372], 600]],
    [34, (T, b) => [add(b.at, [104, 70, -110]), add(b.at, [0, 40, 80]), 640]],
    [38.6, (T, b) => [add(kr(T, b), [62, 54, -92]), [-92, 138, 652], 660]],
    [44.9, T => [[60, 180 + 30 * rise(T, 44.9, 49), 900], [-20, 60, 600], 600]],
    [49, (T, b) => [add(b.at, [50, 80, 130]), add(b.at, [-10, 60, -260]), 600]],
    [52, (T, b) => [add(b.at, [-84, 40, -64]), add(b.at, [24, 44, 170]), 620]],
    [57.4, (T, b) => [add(kr(T, b), [-62, 54, -92]), [92, 138, 932], 660]],
    [60.8, (T, b) => [b.p([-56, 44, -6]), b.p([-12, 14, -36]), 760]],
    [62.3, (T, b) => [add(kr(T, b), [-62, 54, -92]), [92, 138, 932], 660]],
    [64, T => [[420, 160 + 70 * rise(T, 65, 69.6), 1060], [0, 60 + 120 * rise(T, 65, 69.6), 770], 560]],
    [69.6, (T, b) => [add(b.at, [-74, 50, 160]), add(b.at, [0, 130, -260]), 600]],
    [73.4, (T, b) => [add(kr(T, b), [64, 52, -92]), [-92, 138, 1212], 660]],
    [77.6, T => [[-210, 70, 1336], [-40, 250 + 60 * rise(T, 77.6, 81), 860], 560]],
    [79.2, (T, b) => [add(kr(T, b), [70, 30, 96]), add(kr(T, b), [-20, 34, -10]), 620]],
    [81.6, (T, b) => [add(kr(T, b), [70, 44, -80]), [-92, 160, 1212], 640]],
    [86.4, T => [[220, 50 + 30 * rise(T, 86.4, 96), 1366], [0, 520 + 140 * rise(T, 88, 95), 900], 520]],
    [96, (T, b) => [add(b.at, [62, 62, -170]), [0, 150, 1650], 620]],
    [102.6, (T, b) => [b.p([120, 50, 70]), b.p([30, 4, 40]), 640]],
    [105.6, T => [[-170 + 40 * rise(T, 105.6, 112), 80, 1306], [0, 140, 1650], 600]],
    [112, T => [[300, 220 + 30 * rise(T, 112, 116), 1000], [0, 60, 1400], 560]],
    [116, T => [[0, 70, 1250 + 20 * rise(T, 116, 122)], [0, 150, 1650], 620]],
    [122, T => [[90 - 30 * rise(T, 122, 127.4), 14, 1400], [0, 130, 1650], 640]],
    [127.4, T => [[0, 150, 980 - 20 * rise(T, 127.4, 147)], [0, 290, 2400], 640]],
    [147.6, T => [[RX - 120, 380, 1320 - 40 * rise(T, 147.6, 151)], [RX, 384, RZ], 600]],
    [151, (T, b) => [add(kr(T, b), [-60, 110, -110]), [RX, 400, RZ], 580]],
    [155.8, T => [[-150 + 20 * rise(T, 155.8, 166), 46, 1290], [150, 300, 1600], 520]]
  ];
  let printP = null;
  function shotAt(T, X, Y, b) {
    let i = SHOTS.length - 1; while (i && SHOTS[i][0] > T) i--;
    const tall = Y > X * 1.1; let [pos, at0, f] = SHOTS[i][1](T, b); if (tall && (i === 0 || i === 29)) [pos, at0, f] = i ? [[0, 300 - 10 * rise(T, 127.4, 147), 1020], [0, 230, 2200], 640] : [[0, lerp(420, 300, rise(T, 4.6, 6.4)), lerp(-420, -300, rise(T, 4.6, 6.4))], [0, 90, 900], 700]; const at = tall ? add(at0, [0, 50, 0]) : at0;
    const shake = 5 * (thud(T, K.土 + 1.5, 0.8) + thud(T, STAMP, 0.6) + thud(T, LAND, 0.9) + thud(T, LOCK, 0.6)), roll = i === 12 ? 0.05 * sin(T * 0.9) : i === 17 ? -0.04 * sin(T * 1.3) : 0;
    const P = aim(add(pos, [0, shake, 0]), at, roll, { f: f * (tall ? 0.74 : 1), near: 6 }); P.shot = i; return P;
  }

  // ---- Particles, all of them big (they're the charm): spray, leaves, embers, clods, ink, paper. ----
  function drops(c, P, n, f, col) { for (let i = 0; i < n; i++) { const d = f(i); if (!d) continue; const q = P.proj(d.p); if (!q) continue; const r = d.r * P.f / q[2]; if (r < 0.3) continue; disc(c, q[0], q[1], r, d.col || col); } }
  function particles(c, P, T, boat) {
    const n = LITE ? 0.6 : 1;
    // spray at the bow and where hands break the surface
    drops(c, P, round(40 * n), i => { const a = (T * 1.3 + noise(i) * 2) % 1.2, s = noise(i + 4) - 0.5, base = boat.p([s * 50, 0, 80 + 10 * noise(i + 2)]); if (a > 1) return null; return { p: add(base, [s * 30 * a, 28 * a - 50 * a * a + heightAt(base[0], base[2], T) - base[1], 20 * a]), r: (1.6 + 2.2 * noise(i + 9)) * (1 - a) * min(1, a * 8), col: i % 4 ? '#c4202a' : '#ff9a8a' }; }, '#c4202a');
    // leaves off the tree as it grows
    const lv = go(T, K.木, K.木 + 6); if (lv > 0 && lv < 1) drops(c, P, round(70 * n), i => { const a = lv * (0.8 + 0.4 * noise(i)), x = 70 + (noise(i + 1) - 0.5) * 420 * a, y = 250 + 200 * noise(i + 2) - 260 * a * a, z = BAN[0].z + (noise(i + 3) - 0.5) * 160; return { p: [x + 20 * sin(T * 3 + i), y, z], r: 2.6 + 2 * noise(i + 5), col: i % 3 ? '#4f7a3a' : '#8ab05a' }; }, '#4f7a3a');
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
  // The last character drinks the river: streams rise out of the town into the brush, and the ink goes from its tip onto the gate.
  const SOURCES = [[0, 560], [-320, 780], [330, 980], [-60, 1120], [-520, 1300], [480, 1340], [0, 360]];
  function ribbon(c, P, a, b, lift, w0, w1, T, k) {
    const n = 22, pts = list(n + 1, i => { const u = i / n, m = mid(a, b, u); return [m[0] + sin(u * 7 + T * 3 + k) * 6 * (1 - u), m[1] + lift * sin(PI * u), m[2]]; }).map(p => P.proj(p));
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[i + 1]; if (!p || !q) continue; const u = i / n, w = lerp(w0, w1, u) * P.f / p[2] * (1 + 0.25 * sin(u * 20 - T * 14 + k)); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.lineWidth = max(0.6, w); c.strokeStyle = i % 2 ? '#a3121f' : '#b8172a'; c.stroke(); }
    c.beginPath(); pts.forEach((p, i) => p && (i ? c.lineTo(p[0] - 1, p[1] - 1) : c.moveTo(p[0] - 1, p[1] - 1))); c.lineWidth = 1.2; c.strokeStyle = rgba('#ff9a88', 0.6); c.stroke();
  }
  function jets(c, P, T, sh) {
    const br = sh.br, on = T > 105.4 && T < 119.8 ? 1 - rise(T, 118.8, 119.8) : 0; if (on <= 0) return;
    const drink = br.jet ? 1 : 0.35;
    SOURCES.forEach(([x, z], k) => { if (k > 3 && LITE) return; const a = [x, heightAt(x, z, T), z]; ribbon(c, P, a, add(br.tip, [0, 6, 0]), 140 + 60 * noise(k), 12 * on * drink, 3 * on, T, k); });
    if (br.jet && br.ink) { ribbon(c, P, br.tip, br.ink, 30, 5, 12, T, 9); const q = P.proj(br.ink); if (q) lay(c, () => glow(c, q[0], q[1], 40 * P.f / q[2], '#ff3a30', 0.5)); }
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
  // The boat, the stagehand, the brush and the crest: separate items, kept above the deck they stand on.
  const brushRed = lazy(() => { const M = brushM(); return { V: M.V, F: M.F.map(f => f.m && f.m.col === '#0a0909' ? { ...f, m: mats.paint('#8e0c18', { spec: 1, gloss: 60 }) } : f) }; });
  function boatOut(out, c, P, T, B, boat, sh, cr) {
    const dB = away(P, boat.at);
    out.push({ d: dB + 34, draw: () => { paint(faces(c, P, boatM(), { at: boat.at, R: boat.R, scale: BS0 }, B)); } });
    out.push({ d: away(P, boat.lamp), draw: () => { paint(faces(c, P, lanternM(), { at: boat.lamp, R: boat.R, scale: BS0 }, B)); spot(c, P, boat.lamp, 70, '#ffb054', 0.55); } });
    const kc = [sh.place.x, sh.place.y + 24, sh.place.z];
    out.push({ d: min(away(P, kc), dB + 18), draw: () => KF().draw(c, P, sh.place, sh.pose, T, { L: LW }) });
    const tip = sh.br.tip, mid1 = add(tip, sh.dir, 60), R = along(sh.dir);
    out.push({ d: min(away(P, mid1), dB + 16) + (away(P, mid1) > away(P, kc) ? 2 : -2), draw: () => paint(faces(c, P, T > 103.6 ? brushRed() : brushM(), { at: tip, R, scale: BS }, B)) });
    if (cr && T < FLY[1]) out.push({ d: T < 129.6 ? min(away(P, cr.at), dB + 12) : away(P, cr.at) - 20, draw: () => { const R1 = cr.spin ? mul(cr.R, turn(0, cr.spin, 0)) : cr.R; paint(faces(c, P, crestM(), { at: cr.at, R: R1, scale: cr.s }, B, { look: RL() })); lay(c, () => spot(c, P, cr.at, 90 * cr.s, GOLD, 0.22 + 0.4 * hold(T, 129.6, 130.4, 146.6, 147.6))); } });
    // hands that come up and grab: the gunwale early on, then the brush itself
    const grabs = [];
    if (T > 19.2 && T < 22.4) for (const [k, t0, t1] of [[1, 19.3, 20.5], [-1, 19.6, 21.7]]) { const up = hold(T, t0, t0 + 0.3, t1, t1 + 0.6); if (up > 0) grabs.push({ at: boat.p([k * 25, 4 + 8 * up, k * 22]), R: mul(boat.R, turn(-0.6, 0, k * 0.4)), s: 0.75, up }); }
    if (sh.br.grab > 0) { const p = add(sh.br.tip, sh.dir, 20); grabs.push({ at: p, R: along(sub(p, [p[0] + 10, p[1] - 60, p[2] - 10])), s: 1, up: sh.br.grab }); }
    for (const g of grabs) out.push({ d: away(P, g.at) - 3, draw: () => { const w = [g.at[0], heightAt(g.at[0], g.at[2], T), g.at[2] + 4], q0 = P.proj(w), q1 = P.proj(add(g.at, [0, -6, 0])); if (q0 && q1) { c.beginPath(); c.moveTo(q0[0], q0[1]); c.quadraticCurveTo((q0[0] + q1[0]) / 2 + 6, (q0[1] + q1[1]) / 2, q1[0], q1[1]); c.lineWidth = 3.2 * g.s * P.f / q1[2]; c.strokeStyle = '#a3121f'; c.stroke(); c.lineWidth *= 0.3; c.strokeStyle = rgba('#ff8a78', 0.5); c.stroke(); } paint(faces(c, P, handM()[1], { at: g.at, R: g.R, scale: g.s }, B)); } });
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
    skyOut(c, P, T, X, Y); floor1(c, P);
    const B = beams(lightsAt(T, boat), P.pos), out = [], sh = stagehand(T, boat);
    flatItem(out, c, P, CASTLE, castlePic(), { nu: 3, nv: 1 });
    flatItem(out, c, P, GATE, gatePic(), { nu: 3, nv: 2, after: () => { wet(c, P, GATE, T); inkOf(c, P, WRITE[4], T); } });
    for (const f of [...SIDE, ...FLATS]) flatItem(out, c, P, f, pic(f.kind, f.seed), { both: true, after: () => wet(c, P, f, T) });
    waterOut(out, c, P, T, boat); handsOut(out, c, P, T, B, boat); waveHands(out, c, P, T, B); bannerOut(out, c, P, T, B);
    treeOut(out, c, P, T); fireOut(out, c, P, T); bankOut(out, c, P, T); cloudOut(out, c, P, T);
    const J = robotOut(out, c, P, T, B) || rigA().solve(RPLACE, robotPose(T));
    if (giantPic && T >= LIFT && T < UNFOLD[1]) { const g = giantFlat(T); out.push({ d: away(P, [(g.x0 + g.x1) / 2, 260, g.z]) + 60, draw: () => { c.save(); c.globalAlpha *= 1 - rise(T, UNFOLD[0], UNFOLD[1]); sheet(c, P, flatAt(g, 0.5 * hold(T, LIFT, LIFT + 1, LAND - 1, LAND)), giantPic, { nu: 2, nv: 3 }); c.restore(); } }); }
    const cr = crestAt(T, boat, P, sealSpot(X, Y), J);
    boatOut(out, c, P, T, B, boat, sh, cr);
    out.sort((a, z) => z.d - a.d); for (const q of out) q.draw();
    // the sky takes the wave: a twist of red water climbing from its crest into the clouds
    const sk = hold(T, SKYUP, SKYUP + 1.2, 93, 96); if (sk > 0) for (let k = 0; k < (LITE ? 3 : 5); k++) { const x = (k - 2) * 220, z = waveZ(T); ribbon(c, P, [x, waveA(T) * 0.9 + 40, z], [x * 1.3 + 60 * sin(T + k), 480 + 600 * rise(T, 92.5, 99), 1000], 120, 26 * sk, 8 * sk, T, k); }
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
  const FIRST = [bandPic, castlePic, gatePic, backPic, bannerPic, () => pic('house', 0), () => pic('wall', 1), ...FLATS.map(f => () => pic(f.kind, f.seed)), ...SIDE.map(f => () => pic(f.kind, f.seed)), giantSrc, crestSrc, boatM, lanternM, crestRaw, crestM, brushM, hoodM, KF, handM, pathOf, poleM];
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
