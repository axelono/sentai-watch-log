// Sun Vulcan (1981) · The Sun Forge. Rebuilt by Claude on the modelled kit (2026-12-25); replaces ChatGPT's Operation Daybreak.
// Vulcan is the god of the forge, and this team runs on the sun. One headland, one day: at dawn the season key wakes a solar
// forge whose twelve rows of mirrors fan round a tower like the twelve rays round the key's sun. The sky heats the steel, the
// land shapes it and the sea cools it, the three marks of the key, red, yellow and blue. Black Magma's machine comes out of the
// sea for the new part and the mirrors turn on it. At dusk the patrol ship brings the hip frame (part 2) to the robot's spine
// in its dock, the mirrors weld it on with the last of the sun and fold away for the night.
// One clock T runs through the three acts. World units: x east, y up, z north; sea level is y = 0, the headland's top y = 420.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, rise, noise, line, disc, fade, glow, theatre, frac, rgba, light, deep, space, model } = root.SentaiKeyTurnKit.canvas;
  const { aim, depthKey, farPoint, face: flat } = space;
  const { mats, lamps, lathe: lathe0, ball: ball0, tube: tube0, plate: plate0, block: block0, surface, join, move, faces: facesOf, paint, puff, billow, robotRig, robotLook, robot, turn, beams, vec, drawing, sheet } = model;
  const { sin, cos, PI, min, max, floor, hypot, abs, atan2, pow, asin } = Math;
  const { add, sub, dot, cross, norm, mix: mid, app, mul } = vec;
  const white = '#ffffff', black = '#000000', sides = [-1, 1];
  // The key's three marks: Eagle's red for the sky, Panther's yellow for the land, Shark's blue for the sea.
  const RED = '#ff4a3c', YEL = '#ffcf3a', BLU = '#3fc0ff', gold = '#ffc861';
  const TOP = 420, ACT2 = 52, ACT3 = 116, END = 174;
  // ---- The parts of the stage that will be seen, so nothing out of sight costs anything (kit: faces(…, { lean })). ----
  let seen1 = { x0: -800, y0: -500, x1: 800, y1: 500, px: 1 };
  const faces = (c, P, M, pl, L, o) => facesOf(c, P, M, pl, L, { ...o, lean: seen1 });
  // On a phone the models come in a light set: the same shapes and movements with fewer faces (kit: canvas.lightSet).
  const LITE = root.SentaiKeyTurnKit.canvas.lightSet(), less = (n, least, k = 0.6) => LITE ? min(n, max(least, Math.round(n * k))) : n, bare = o => LITE ? { ...o, bevel: 0 } : o;
  const tube = (pts, r, n, m, o) => tube0(pts, r, less(n, 4, 0.6), m, o), ball = (r, m, n = 14, rows = 8) => ball0(r, m, less(n, 6), less(rows, 4)), lathe = (p, n, m, o) => lathe0(p, less(n, 6), m, o), plate = (p, h, m, o) => plate0(p, h, m, bare(o)), block = (w, h, d, m, o) => block0(w, h, d, m, bare(o));
  const without = name => !!root.SentaiKeyOff?.has(name);
  const lazy = f => { let v; return () => v ||= f(); };
  const swell = (t, a, w) => { const u = (t - a) / w; return u > 0 && u < 1 ? sin(u * PI) : 0; };
  const hold = (t, a, b, c, d) => rise(t, a, b) * (1 - rise(t, c, d));
  const lay = (c, f, mode = 'lighter') => { c.save(); c.globalCompositeOperation = mode; f(); c.restore(); };
  const spot = (c, P, p, r, col, a) => { if (a <= 0.004) return; const q = P.proj(p); if (q && q[2] > 20) glow(c, q[0], q[1], min(1300, r * P.f / q[2]), col, min(1, a)); };
  const at3 = (p, R, s, v) => add(p, app(R, v), s);

  // ---- Cameras: a shot is [t, where, looking at, lens]; a smooth path runs through them (Catmull-Rom). ----
  function route(keys) {
    return t => {
      const n = keys.length; if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1];
      let i = 0; while (t > keys[i + 1][0]) i++;
      const [t1, b] = keys[i], [t2, d] = keys[i + 1], [t0, a] = keys[i - 1] || [2 * t1 - t2, b], [t3, e] = keys[i + 2] || [2 * t2 - t1, d], h = t2 - t1, u = (t - t1) / h, u2 = u * u, u3 = u2 * u;
      return b.map((v, k) => { const m1 = i ? (d[k] - a[k]) / (t2 - t0) * h : 0, m2 = i < n - 2 ? (e[k] - v) / (t3 - t1) * h : 0; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * d[k] + (u3 - u2) * m2; });
    };
  }
  let vX = 800, vY = 500; const wide = () => vX > vY * 1.05;
  const shots = keys => { const A = route(keys.map(k => [k[0], [...k[1], ...k[2], k[3] || 720]])); return (t, tall = 0.9) => { const v = A(t); return aim(v.slice(0, 3), v.slice(3, 6), 0, { f: v[6] * (wide() ? 1 : tall), near: 8 }); }; };
  // A point in front of the camera (view space) back in the world.
  function unview(P, v) {
    const cy = cos(P.yaw), sy = sin(P.yaw), cp = cos(P.pitch), sp = sin(P.pitch), dy = v[1] * cp + v[2] * sp, z1 = -v[1] * sp + v[2] * cp;
    return [P.pos[0] + v[0] * cy + z1 * sy, P.pos[1] + dy, P.pos[2] - v[0] * sy + z1 * cy];
  }

  // ---- The sun's day. Elevation and bearing in degrees (bearing from north toward east, so 90 is due east). ----
  const deg = PI / 180;
  function sunAt(T) {
    let el, az;
    if (T < 24) { el = lerp(-7, -1.2, T / 24); az = 97; }
    else if (T < ACT2) { el = lerp(-1.2, 9, rise(T, 24, ACT2)); az = 97; }
    else if (T < ACT3) { el = lerp(9, 58, rise(T, ACT2, ACT3 - 4)); az = lerp(97, 150, rise(T, ACT2, ACT3)); }
    else if (T < 150) { el = lerp(58, 12, rise(T, ACT3, 150)); az = lerp(150, 196, rise(T, ACT3, 150)); }
    else { el = lerp(12, -0.6, rise(T, 150, 171)); az = lerp(196, 204, rise(T, 150, 171)); }
    const e = el * deg, a = az * deg, dir = [cos(e) * sin(a), sin(e), cos(e) * cos(a)];
    // How warm: low sun is red-gold, high sun is white; evening is redder than morning.
    const low = 1 - rise(el, 2, 26), eve = T > 140 ? 1 : 0;
    const col = tint(tint('#fff6e6', '#ffb060', low), '#ff7a48', low * eve * 0.6);
    return { el, az: a, e, dir, col, power: rise(el, -2, 6) * (0.85 + 0.35 * rise(el, 6, 40)), day: rise(el, -4, 22), eve };
  }
  // Sky colours from the top down to the horizon, mixed by the sun's height.
  function skyCols(S) {
    const night = ['#050a1e', '#141f48', '#3a3868', '#8a5260'], dawn = ['#1c2d62', '#4a5a96', '#c47a84', '#ffb478'], day = ['#1d5ab8', '#3f86d6', '#8fc3ee', '#dcefff'], dusk = ['#24245a', '#6a4a86', '#e0706a', '#ffa25a'];
    const a = S.eve ? dusk : dawn, k1 = rise(S.el, -6, 1), k2 = rise(S.el, 3, 22);
    return night.map((c, i) => tint(tint(c, a[i], k1), day[i], k2));
  }

  // ---- The headland: a high plateau with cliffs, the sea all round but the land to the west. ----
  const RIM = lazy(() => Array.from({ length: 44 }, (_, i) => { const a = i / 44 * tau, w = sin(a) < -0.55 ? 1 : 0, r = 2600 + 150 * sin(a * 3 + 1) + 90 * sin(a * 7) + (w ? 9000 * pow(-sin(a) - 0.55, 0.6) : 0); return [sin(a) * r, cos(a) * r, a, w]; }));
  function landScene(items, b, P, S) {
    const rim = RIM(), ground = tint(tint('#2a2420', '#7a5e44', S.day), '#5a3a2a', S.eve * 0.4);
    // Cliff walls, each a slab from the rim down to the sea, lit by how it faces the sun.
    for (let i = 0; i < rim.length; i++) {
      const p = rim[i], q = rim[(i + 1) % rim.length]; if (p[3] && q[3]) continue;
      const nx = -(q[1] - p[1]), nz = q[0] - p[0], nl = hypot(nx, nz) || 1, n = [nx / nl, 0, nz / nl];
      if (dot(n, sub(P.pos, [p[0], 200, p[1]])) < 0) continue;
      const lit = max(0, dot(n, S.dir)) * S.power, base = tint(tint('#141218', '#4a3c34', S.day * 0.8), '#b07a52', lit * 0.7), toe = 1.05, pts = [[p[0], TOP, p[1]], [q[0], TOP, q[1]], [q[0] * toe, 0, q[1] * toe], [p[0] * toe, 0, p[1] * toe]];
      const mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2;
      items.push({ d: depthKey(P, [mx, 140, mz]) + 400, draw: () => flat(b, P, pts, s => { const ys = s.map(q => q[1]); return fade(b, 0, min(...ys), 0, max(...ys), light(base, 0.12), base, deep(base, 0.4)); }, rgba(deep(base, 0.5), 0.6), 1) });
      // Strata: two seams along the face.
      for (const h of [140, 290]) { const g = 1 + (TOP - h) / TOP * 0.05; items.push({ d: depthKey(P, [mx, h, mz]) + 380, draw: () => space.seg(b, P, [p[0] * g, h, p[1] * g], [q[0] * g, h, q[1] * g], rgba(deep(base, 0.6), 0.5), 2) }); }
    }
    if (P.pos[1] > TOP) items.push({ d: 1e5 - 1, draw: () => {
      flat(b, P, rim.map(r => [r[0], TOP, r[1]]), s => { const ys = s.map(q => q[1]), y0 = min(...ys), y1 = max(...ys); return fade(b, 0, y0, 0, y1, tint(ground, skyCols(S)[3], 0.25), ground, deep(ground, 0.25)); });
      // Rock and scrub on the top, more of it near the camera; a pale lip along the cliff edge.
      for (const g of GROUND()) { const q = P.proj(g.p); if (!q || q[2] > 5200) continue; const r = g.r * P.f / q[2]; if (r < 0.6) continue; b.fillStyle = rgba(g.light ? tint(light(ground, 0.14), S.col, 0.12 * S.power) : g.k > 0.5 ? tint(ground, '#4a5a2a', 0.5) : deep(ground, 0.14), 0.55); b.beginPath(); b.ellipse(q[0], q[1], r * 1.6, r * 0.55 * (0.4 + 0.6 * abs(P.pitch) + 0.3), 0, 0, tau); b.fill(); }
      for (let i = 0; i < rim.length; i++) { const p = rim[i], q = rim[(i + 1) % rim.length]; if (p[3] && q[3]) continue; space.seg(b, P, [p[0], TOP, p[1]], [q[0], TOP, q[1]], rgba(light(ground, 0.3), 0.7), 2.5); }
    } });
  }
  const GROUND = lazy(() => Array.from({ length: LITE ? 600 : 1000 }, (_, i) => { const a = noise(i + 21) * tau, r = 300 + 2200 * Math.sqrt(noise(i + 22)); return { p: [sin(a) * r, TOP + 2, cos(a) * r], r: 8 + 26 * noise(i + 23), light: noise(i + 24) > 0.6, k: noise(i + 25) }; }));
  // The sky above the horizon and the sea below it, with the sun's road on the water.
  function skyAndSea(b, c, P, X, Y, S, T) {
    const cols = skyCols(S), h = clamp(P.horizon, -Y * 1.6, Y * 1.6), top = min(-Y * 1.2, h - 1400);
    b.fillStyle = fade(b, 0, top, 0, h, cols[0], cols[1], cols[2]); b.fillRect(-X * 1.3, top, X * 2.6, h - top + 2);
    const band = b.createLinearGradient(0, h - 260, 0, h); band.addColorStop(0, rgba(cols[3], 0)); band.addColorStop(1, rgba(cols[3], 0.9)); b.fillStyle = band; b.fillRect(-X * 1.3, h - 260, X * 2.6, 262);
    const seaTop = tint(tint('#06122a', '#2a4a78', S.day), cols[3], 0.35 * (1 - S.day * 0.6)), seaLow = tint('#020812', '#103a66', S.day);
    if (h < Y * 1.3) { b.fillStyle = fade(b, 0, h, 0, Y * 1.3, seaTop, tint(seaTop, seaLow, 0.6), seaLow); b.fillRect(-X * 1.3, h, X * 2.6, Y * 1.3 - h); }
    // Stars while it is still dark.
    const night = 1 - rise(S.el, -5, 1);
    if (night > 0.02) for (let i = 0; i < 120; i++) { const q = farPoint(P, noise(i) * tau, 0.08 + 1.2 * noise(i + 9)); if (q && abs(q[0]) < X * 1.2 && q[1] < h - 20) disc(b, q[0], q[1], 0.7 + 1.5 * noise(i + 4), rgba(white, night * (0.3 + 0.5 * noise(i + 5)) * (0.8 + 0.2 * sin(T * 0.9 + i)))); }
    // Far clouds along the horizon, their bellies lit by the sun.
    for (let i = 0; i < 14; i++) { const q = farPoint(P, (i * 26 + 20 * noise(i)) * deg, (2 + 7 * noise(i + 3)) * deg); if (!q || abs(q[0]) > X * 1.5 || q[1] > h) continue; b.save(); b.translate(q[0], q[1]); b.scale(1, 0.3); billow(b, clouds()[i % 3], 0, 0, 160 + 200 * noise(i + 1), 0.4 + 0.3 * S.day); b.restore(); }
    const s = farPoint(P, S.az, S.e);
    if (s) {
      // The disc sits on the horizon line and sinks behind it; the light round it builds and settles, never jumps.
      const r = 46, glowA = clamp((S.el + 6) / 10, 0, 1);
      lay(c, () => { glow(c, s[0], s[1], 900, S.col, 0.32 * glowA); glow(c, s[0], s[1], 300, tint(S.col, white, 0.3), 0.5 * glowA); });
      if (s[1] - r < h) { b.save(); b.beginPath(); b.rect(-X * 1.4, -Y * 3, X * 2.8, h + Y * 3); b.clip(); disc(b, s[0], s[1], r, tint(S.col, white, 0.55 * rise(S.el, 0, 12))); b.restore(); }
      // The road of light on the water.
      if (s[1] < h + 60 && h < Y * 1.2) lay(c, () => {
        for (let i = 0; i < 150; i++) { const u = noise(i + 1), y = h + 3 + (Y * 1.2 - h) * u * u, w = (6 + 90 * u) * (0.4 + noise(i + 5)), x = s[0] + (noise(i + 7) - 0.5) * (40 + 420 * u) + 10 * sin(T * 1.3 + i), a = (0.18 + 0.4 * noise(i + 3)) * (0.6 + 0.4 * sin(T * 2.1 + i * 2.3)) * glowA;
          line(c, [[x - w, y], [x + w, y]], rgba(tint(S.col, white, 0.3), a), 1 + 2.5 * u); }
      });
    }
    // Swell on the water, small far away and bigger close by.
    if (h < Y * 1.2) for (let i = 0; i < 60; i++) { const u = noise(i + 11), y = h + 4 + (Y * 1.25 - h) * u * u, w = (8 + 120 * u), x = (noise(i + 13) - 0.5) * 2.4 * X + 16 * sin(T * 0.7 + i); line(b, [[x - w, y], [x + w, y + 2 * u]], rgba(light(seaTop, 0.3), 0.18 + 0.16 * sin(T * 1.1 + i)), 1 + 2 * u); }
    return h;
  }
  const clouds = lazy(() => [0, 1, 2].map(i => puff(i * 5 + 3, { hi: '#ffe0c0', mid: '#8a7a8e', lo: '#2a2c48', from: [0.4, -1], size: 160 })));
  const steams = lazy(() => [0, 1, 2].map(i => puff(i * 7 + 11, { hi: '#ffffff', mid: '#c8ccd4', lo: '#6a7080', from: [0.3, -1], size: 160 })));

  // ---- The forge: a tower on the headland and twelve rows of mirrors fanned round it like the key's rays. ----
  const FOCUS = [0, TOP + 1080, 0], PED = [-330, TOP, 0], PEDH = 190, MOULD = [2280, TOP, 0];
  const ROWS = 12, PER = LITE ? 6 : 8, rowAz = i => (15 + 30 * i) * deg;
  const MIRRORS = lazy(() => { const out = []; for (let i = 0; i < ROWS; i++) for (let j = 0; j < PER; j++) { if ((i === 2 || i === 3) && j >= PER - 2) continue; const r = 560 + j * (1700 / (PER - 1)), a = rowAz(i) + (j % 2 ? 0.025 : -0.025), p = [sin(a) * r, TOP + 105, cos(a) * r]; out.push({ i, j, r, p, foot: [p[0], TOP, p[2]], seed: i * 13 + j }); } return out; });
  const towerMesh = lazy(() => {
    const stone = mats.matte('#c9c0b0', { spec: 0.08 }), steel = mats.metal('#8a8f96', { metal: 0.5 }), brass = mats.metal('#d8a640', { metal: 0.6 }), dark = mats.matte('#2a2a30');
    const body = lathe([[0, 0], [250, 0], [250, 40], [205, 70], [160, 860], [175, 880], [175, 930], [0, 930]], 16, stone);
    const gallery = move(lathe([[0, 0], [235, 0], [235, 26], [0, 26]], 18, steel), { at: [0, 930, 0] });
    const cradle = move(lathe([[0, 0], [120, 0], [150, 50], [165, 120], [150, 128], [128, 60], [0, 60]], 16, brass), { at: [0, 956, 0] });
    const ribs = join(...Array.from({ length: 8 }, (_, k) => { const a = k / 8 * tau; return tube([[sin(a) * 160, 880, cos(a) * 160], [sin(a) * 232, 930, cos(a) * 232]], 7, 6, steel); }));
    const bands = join(...[200, 480, 760].map(y => move(lathe([[0, 0], [208 - y * 0.055, 0], [208 - y * 0.055, 14], [0, 14]], 16, dark), { at: [0, y, 0] })));
    const door = move(block(110, 170, 30, dark, { bevel: 6 }), { at: [-232, 100, 0], turn: [0, PI / 2, 0] });
    // The yard at its foot: a control hut with a lit window, two tanks and the pipe between them.
    const tin = mats.paint('#9aa6ae', { spec: 0.3 }), red = mats.paint('#b8432e'), win = mats.glow('#ffd690', { emit: 0.7 });
    const hut = join(move(block(150, 90, 110, tin, { bevel: 4 }), { at: [-60, 45, 330] }), move(block(170, 12, 130, red, { bevel: 2 }), { at: [-60, 96, 330] }), move(block(60, 28, 4, win, { bevel: 0 }), { at: [-60, 55, 274] }));
    const tanks = join(...[[230, -260], [330, -170]].map(([x, z]) => move(lathe([[0, 0], [52, 0], [52, 110], [40, 128], [0, 132]], 12, tin), { at: [x, 0, z] })), tube([[230, 80, -260], [330, 80, -170], [330, 80, -60], [200, 80, -30]], 7, 6, steel));
    return join(body, gallery, cradle, ribs, bands, door, hut, tanks);
  });
  const pedMesh = lazy(() => {
    const stone = mats.matte('#a69a88', { spec: 0.06 }), brass = mats.metal('#e0b04a', { metal: 0.6 }), dark = mats.matte('#1e1c20');
    return join(move(block(170, PEDH - 20, 170, stone, { bevel: 8 }), { at: [0, (PEDH - 20) / 2, 0] }), move(block(200, 22, 200, brass, { bevel: 4 }), { at: [0, PEDH - 10, 0] }), move(block(28, 6, 80, dark, { bevel: 1 }), { at: [0, PEDH + 2, 0] }));
  });
  // The mirrors: where each one points at T, as a normal. Stowed face down; awake it faces between the sun and its target.
  function mirrorState(m, T, S) {
    const wake = rise(T, 16 + m.i * 0.45 + m.j * 0.22, 19.5 + m.i * 0.45 + m.j * 0.22), rows = (m.i + 6) % 12; // wakes in a wave round the field
    const sleep = rise(T, 152 + rows * 0.7 + m.j * 0.12, 155.5 + rows * 0.7 + m.j * 0.12);
    // What it aims the sun at: the focus, then the machine, then the focus, then the hip frame in the dock.
    const at = T < 78.5 + m.seed % 7 * 0.12 ? FOCUS : T < 96 + m.i * 0.1 ? monsterHit(T) : T < 138 + m.i * 0.25 ? FOCUS : HIPWELD();
    const toT = norm(sub(at, m.p)), sunD = S.el > -3 ? S.dir : norm([S.dir[0], 0.05, S.dir[2]]), want = norm(add(sunD, toT));
    const az = atan2(want[0], want[2]), el = asin(clamp(want[1], -1, 1)), up = wake * (1 - sleep), e1 = lerp(-PI / 2, el, up);
    return { n: [cos(e1) * sin(az), sin(e1), cos(e1) * cos(az)], up, at, lit: up > 0.9 && S.el > -0.6 ? clamp((S.el + 0.6) / 2.5, 0, 1) * up : 0 };
  }
  // Each mirror is a square on a post: its back is a dark frame, its face shows the sky it reflects and the sun when it lines up.
  function mirrorItems(items, b, P, S, T, list, cols) {
    if (without('mirrors')) return;
    const s = 84;
    for (const m of list) {
      const v = P.view(m.p); if (v[2] < 30 || abs(v[0]) > v[2] * 2.2 + 200 || abs(v[1]) > v[2] * 2.2 + 300) continue;
      const st = m.st, n = st.n, u = norm(cross([0, 1, 0], abs(n[1]) > 0.98 ? [1, 0, 0] : n)), w = cross(n, u), c4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, k]) => add(add(m.p, u, a * s), w, k * s * 0.8));
      const eye = norm(sub(P.pos, m.p)), front = dot(n, eye) > 0;
      items.push({ d: depthKey(P, m.p), draw: () => {
        const ft = P.proj(m.foot), hd = P.proj(m.p); if (ft && hd) line(b, [[ft[0], ft[1]], [hd[0], hd[1]]], '#3a3836', max(1.2, 9 * P.f / ft[2]));
        if (front) {
          const rr = sub(add(eye, n, -2 * dot(eye, n)), [0, 0, 0]).map(x => -x), elv = rr[1], sky = elv > 0.25 ? cols[0] : elv > 0.08 ? cols[1] : elv > -0.02 ? cols[3] : '#2a3a54', glint = pow(max(0, dot(rr, S.dir)), 900) * S.power + 0.6 * st.lit * pow(max(0, dot(rr, norm(sub(st.at, m.p)))), 60);
          const col = tint(tint(sky, '#9cb6d0', 0.15), tint(S.col, white, 0.5), clamp(glint, 0, 1));
          flat(b, P, c4, q => fade(b, q[0][0], q[0][1], q[2][0], q[2][1], light(col, 0.25), col, deep(col, 0.25)), '#20242a', max(0.8, 2.5 * P.f / v[2]));
          if (v[2] < 2600) { const ww = max(0.6, 1.6 * P.f / v[2]), sc = rgba('#1a2028', 0.55); space.seg(b, P, mid(c4[0], c4[1], 0.5), mid(c4[3], c4[2], 0.5), sc, ww); space.seg(b, P, mid(c4[0], c4[3], 0.5), mid(c4[1], c4[2], 0.5), sc, ww); }
        } else flat(b, P, c4, tint('#2c3036', '#6a6058', 0.3 * S.day), '#141618', max(0.8, 2 * P.f / v[2]));
      } });
    }
  }
  // Light from each mirror to what it aims at: thin gold beams that thicken toward the target, with dust drifting in them.
  function mirrorBeams(c, P, S, T, list, power = 1) {
    if (without('mirrors') || power <= 0.01) return;
    lay(c, () => {
      for (const m of list) {
        const st = m.st; if (st.lit < 0.02) continue;
        const a = P.proj(m.p), z = P.proj(st.at); if (!a || !z) continue;
        const g = c.createLinearGradient(a[0], a[1], z[0], z[1]), col = tint(S.col, white, 0.25), k = st.lit * power;
        g.addColorStop(0, rgba(col, 0.05 * k)); g.addColorStop(0.7, rgba(col, 0.13 * k)); g.addColorStop(1, rgba(col, 0.3 * k));
        c.strokeStyle = g; c.lineWidth = clamp(18 * P.f / max(a[2], 200), 1.2, 9); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(z[0], z[1]); c.stroke();
      }
      // Dust in the beams: each mote rides one beam toward the target.
      const L = list.length; for (let i = 0; i < (LITE ? 140 : 260); i++) { const m = list[(i * 37) % L], st = m.st; if (st.lit < 0.05) continue; const u = frac(T * (0.05 + 0.05 * noise(i)) + noise(i + 3)), p = add(mid(m.p, st.at, u), [30 * sin(i * 1.7 + T), 30 * sin(i * 2.3), 30 * cos(i * 1.1)]), q = P.proj(p); if (q) disc(c, q[0], q[1], max(0.7, 9 * P.f / q[2]), rgba(tint(S.col, white, 0.5), 0.5 * st.lit * power * (1 - u * 0.4))); }
    });
  }
  // Steel melting in the brass cradle on the tower, a pool that brightens with the heat and empties as it pours.
  function crucible(c, P, T, k) {
    if (k <= 0.01) return; const y = TOP + 1016, n = 28, pts = []; for (let i = 0; i < n; i++) { const a = i / n * tau, q = P.proj([cos(a) * 128, y, sin(a) * 128]); if (!q) return; pts.push(q); }
    const ctr = P.proj([0, y, 0]); if (!ctr) return; const g = c.createRadialGradient(ctr[0], ctr[1], 0, ctr[0], ctr[1], max(4, 140 * P.f / ctr[2]));
    g.addColorStop(0, rgba('#fffbe8', k)); g.addColorStop(0.45, rgba('#ffc24a', k)); g.addColorStop(1, rgba('#d0400e', k));
    c.fillStyle = g; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill();
    lay(c, () => { for (let i = 0; i < 18; i++) { const a = noise(i) * tau, r = 100 * noise(i + 2), q = P.proj([cos(a + T * 0.3) * r, y + 2, sin(a + T * 0.3) * r]); if (q) glow(c, q[0], q[1], 40 * P.f / q[2], '#fff2c0', 0.4 * k * (0.5 + 0.5 * sin(T * 1.7 + i))); } });
  }
  // The second sun: the mirrors' light gathered over the tower. It only ever builds and settles.
  function focusGlow(c, P, k, col) {
    if (k <= 0.01) return; const q = P.proj(FOCUS); if (!q) return; const r = P.f / q[2];
    lay(c, () => { glow(c, q[0], q[1], min(900, 1600 * r), col, 0.16 * k); glow(c, q[0], q[1], min(240, 520 * r), tint(col, white, 0.4), 0.3 * k); glow(c, q[0], q[1], min(120, 160 * r), white, 0.7 * k); });
    disc(c, q[0], q[1], min(40, 46 * r) * (0.6 + 0.4 * k), rgba('#fffaf0', 0.9 * k));
  }

  // ---- The season key, modelled all round: x from its middle, y up from the tip of the blade, its front at -z. ----
  const KEYH = 545, outline = pts => pts.map(([x, y]) => [x - 120, KEYH - y]);
  const keyArt = lazy(() => drawing(root.SentaiKeys.renderKey('sunvulcan', 'after'), 480, 1090));
  const keyMesh = lazy(() => {
    const steel = mats.metal('#c58a62', { metal: 0.5 }), brass = mats.metal('#e8b440', { metal: 0.55 }), dark = mats.metal('#6d6458');
    const bow = outline([[112, 16], [128, 16], [231, 234], [228, 248], [218, 252], [22, 252], [12, 248], [9, 234]]).reverse();
    const blade = outline([[96, 290], [158, 290], [158, 512], [140, 536], [114, 536], [114, 516], [98, 516], [98, 500], [114, 500], [114, 478], [90, 478], [90, 462], [114, 462], [114, 440], [98, 440], [98, 424], [114, 424], [114, 402], [90, 402], [90, 386], [114, 386], [114, 364], [98, 364], [98, 348], [114, 348], [114, 326], [96, 326]]).reverse();
    return join(move(plate0(bow, 26, steel, { bevel: 3.5 }), { at: [0, 0, -13] }), move(block0(40, 60, 16, dark, { bevel: 2 }), { at: [0, 262, 0] }), move(block0(56, 38, 22, steel, { bevel: 3 }), { at: [0, 253, 0] }), move(plate0(blade, 14, brass, { bevel: 1.6, fan: true }), { at: [0, 0, -7] }));
  });
  function drawKey(c, P, k, B, a = 1) {
    paint(faces(c, P, keyMesh(), { at: k.at, R: k.R, scale: k.s }, null, { beams: B, alpha: a }));
    const n = app(k.R, [0, 0, -1]), ahead = dot(n, sub(P.pos, add(k.at, app(k.R, [0, 400 * k.s, 0])))) > 0; if (!ahead) return;
    const p = (u, v) => at3(k.at, k.R, k.s, [(u - 0.5) * 240, lerp(KEYH, 0, v), -13.8]);
    c.save(); c.globalAlpha *= a; sheet(c, P, p, keyArt(), { nu: 3, nv: 6, alpha: true, back: null }); c.restore();
  }
  // Points on the key's face (in the drawing's own 240 x 545 box) in the world.
  const keyPoint = (k, x, y) => at3(k.at, k.R, k.s, [x - 120, KEYH - y, -16]);

  // ---- The hip frame, part 2, as the bay's robot has it, set about its own middle. ----
  const RS = 3, HIP = lazy(() => move(robot([2]), { at: [0, -240, -6] }));
  const hot = mats.metal('#ff7a2a', { emit: 1, metal: 0.2, spec: 0.6 });
  // Steel from white heat down to cold: the material is changed in place, so every face drawn with it follows.
  function heat(m, k, cold = '#8a9096') { const col = k > 0.66 ? tint('#ffb040', '#fff6d8', (k - 0.66) / 0.34) : k > 0.33 ? tint('#c02a10', '#ffb040', (k - 0.33) / 0.33) : tint(cold, '#c02a10', k / 0.33); m.c = [1, 3, 5].map(i => pow(parseInt(col.slice(i, i + 2), 16) / 255, 2)); m.emit = clamp(k * 1.3, 0, 1); m.metal = lerp(0.55, 0.1, k); m.spec = lerp(1.4, 0.3, k); }

  // ---- Black Magma's machine: an iron hulk with a furnace mouth, two stacks and two long claws. Built, not borrowed. ----
  const IRON = mats.metal('#4a4c56', { metal: 0.6, spec: 1.1 }), IRONHOT = mats.metal('#4a4c56', { metal: 0.6 }), RIVET = mats.metal('#8a7a60', { metal: 0.7 }), VISOR = mats.glow('#ff3a26'), BLACK = mats.matte('#141218');
  const monBody = lazy(() => {
    const barrel = lathe([[0, 0], [220, 0], [250, 120], [270, 330], [240, 480], [170, 560], [0, 560]], 14, IRONHOT);
    const bands = join(...[90, 250, 400].map(y => move(lathe([[0, 0], [258 + (y > 300 ? -10 : 8), 0], [262 + (y > 300 ? -10 : 8), 18], [0, 18]], 14, RIVET), { at: [0, y, 0] })));
    const head = move(join(ball(150, IRONHOT, 14, 8), move(block(220, 34, 60, VISOR, { bevel: 8 }), { at: [0, 10, -128] }), move(block(240, 20, 70, BLACK, { bevel: 4 }), { at: [0, 46, -122] })), { at: [0, 600, -30], scale: [1, 0.78, 1] });
    const stacks = join(...sides.map(s => move(lathe([[0, 0], [52, 0], [52, 300], [70, 320], [70, 360], [48, 360], [48, 340], [0, 340]], 10, IRON), { at: [s * 120, 420, 150], turn: [0.18, 0, s * 0.12] })));
    const furnace = move(join(lathe([[0, 0], [120, 0], [120, 30], [0, 30]], 12, RIVET), move(lathe([[0, 0], [92, 0], [92, 8], [0, 8]], 12, VISOR), { at: [0, -6, 0] })), { at: [0, 290, -250], turn: [PI / 2, 0, 0] });
    const pads = join(...sides.map(s => move(ball(130, IRON, 12, 7), { at: [s * 300, 470, 0], scale: [1, 0.6, 1] })));
    return join(barrel, bands, head, stacks, furnace, pads);
  });
  const monArm = lazy(() => join(tube([[0, 0, 0], [0, -300, 0]], 62, 10, IRONHOT), move(ball(78, RIVET, 10, 6), { at: [0, -300, 0] })));
  const monFore = lazy(() => join(tube([[0, 0, 0], [0, -310, -10]], t => 66 - 18 * t, 10, IRONHOT), move(block(150, 60, 120, IRON, { bevel: 12 }), { at: [0, -320, -10] })));
  const monClaw = lazy(() => plate([[0, 0], [40, -30], [60, -150], [20, -210], [10, -140], [-10, -40]], 34, IRON, { bevel: 6 }));
  // Where it is at T: it rises out of the sea by the cliff, reaches for the mould, burns under the mirrors, falls back.
  const MON0 = [2980, 0, 260], MS = 1.35;
  function monsterAt(T) {
    const up = rise(T, 70, 77.5), fall = rise(T, 93.5, 99.5), lean = rise(T, 76, 80) * (1 - fall * 0.2), y = lerp(-1100, -120, up) - 1200 * pow(fall, 1.6);
    const yaw = PI / 2 + 0.2 * sin(T * 0.3), R = mul(turn(0, yaw, 0), turn(-0.18 * lean + 1.1 * fall * fall, 0, 0.12 * sin(T * 0.6) * (1 - fall))), place = { at: [MON0[0] - 140 * lean + 260 * fall, y, MON0[2]], R, scale: MS };
    const reach = rise(T, 77, 81) * (1 - rise(T, 84, 88)), flail = rise(T, 84, 88) * (1 - fall);
    return { place, reach, flail, burn: rise(T, 81.5, 90) * (1 - rise(T, 101, 108) * 0.8), fall, on: T > 69 && T < 103 };
  }
  const monsterHit = T => { const m = monsterAt(T); return at3(m.place.at, m.place.R, MS, [0, 330, -120]); };
  function monsterItems(items, b, c, P, B, T) {
    const m = monsterAt(T); if (!m.on || without('monster')) return m;
    const { at, R } = m.place;
    heat(IRONHOT, 0.62 * clamp(m.burn, 0, 1), '#4a4c56'); IRONHOT.metal = lerp(0.6, 0.2, m.burn); IRONHOT.spec = lerp(1.1, 0.4, m.burn);
    const parts = [{ M: monBody(), pl: m.place }];
    for (const s of sides) {
      const sh = at3(at, R, MS, [s * 300, 470, 0]), wob = sin(T * 2.2 + s) * 0.08 * (1 - m.reach), rx = -0.4 - 1.25 * m.reach * (s < 0 ? 1 : 0.55) + m.flail * 0.7 * sin(T * 3.1 + s * 2) + 0.5 * m.fall, rz = s * (0.32 + 0.3 * m.flail);
      const R1 = mul(R, turn(rx + wob, 0, rz)), el = at3(sh, R1, MS, [0, -300, 0]), R2 = mul(R1, turn(-0.9 + 0.6 * m.reach - 0.4 * m.flail, 0, 0)), wr = at3(el, R2, MS, [0, -320, -10]), open = 0.25 + 0.4 * m.reach * (1 - m.flail);
      parts.push({ M: monArm(), pl: { at: sh, R: R1, scale: MS } }, { M: monFore(), pl: { at: el, R: R2, scale: MS } });
      for (const k of sides) parts.push({ M: monClaw(), pl: { at: at3(wr, R2, MS, [k * 40, -20, 0]), R: mul(R2, turn(0, k < 0 ? PI : 0, k * open)), scale: MS } });
    }
    // Anything below the waterline is cut off at the water, so it stands in the sea and does not show through it.
    const wl = P.proj([at[0], 0, at[2]]);
    items.push({ d: depthKey(P, add(at, [0, 300, 0])), draw: () => {
      b.save(); if (wl) { b.beginPath(); b.rect(-5000, -5000, 10000, wl[1] + 5000); b.clip(); }
      const all = []; for (const p of parts) all.push(...faces(b, P, p.M, p.pl, null, { beams: B })); paint(all); b.restore();
    } });
    return m;
  }

  // ---- The patrol ship: the steel-blue cutter with its orange stripe and turning radar bar, now modelled. ----
  const SHIPL = 540;
  const shipMesh = lazy(() => {
    const hull = mats.paint('#416789', { spec: 0.4 }), stripe = mats.paint('#ff7a3a'), deck = mats.matte('#5a5c60'), super1 = mats.paint('#b9d0dc'), dark = mats.matte('#1c2a38'), brass = mats.metal('#e0b04a');
    const half = u => u < 0.18 ? 70 * pow(u / 0.18, 0.55) : u > 0.92 ? 70 - 14 * (u - 0.92) / 0.08 : 70;
    const body = surface((u, v) => { const x = (u - 0.5) * SHIPL, th = v * PI, w = half(u) + 0.5, sheer = 46 + 20 * pow(max(0, 0.3 - u) / 0.3, 2); return [x, sheer - 62 * sin(th) - (u < 0.1 ? (0.1 - u) * 120 * sin(th) : 0), w * cos(th)]; }, less(18, 10), less(8, 5), (u, v) => v > 0.2 && v < 0.27 || v > 0.73 && v < 0.8 ? stripe : hull);
    const top = []; for (let k = 0; k <= 16; k++) { const u = k / 16; top.push([(u - 0.5) * SHIPL, half(u)]); } for (let k = 16; k >= 0; k--) { const u = k / 16; top.push([(u - 0.5) * SHIPL, -half(u)]); }
    const deckM = move(plate0(top, 6, deck, { fan: true }), { at: [0, 46, 0], turn: [PI / 2, 0, 0] });
    const bridge = join(move(block(150, 70, 104, super1, { bevel: 6 }), { at: [40, 82, 0] }), move(block(96, 46, 90, super1, { bevel: 5 }), { at: [52, 140, 0] }), move(block(98, 16, 92, dark, { bevel: 2 }), { at: [56, 152, 0] }));
    const funnel = move(block(46, 60, 40, super1, { bevel: 8 }), { at: [-40, 110, 0] });
    const mast = join(tube([[60, 160, 0], [60, 270, 0]], 5, 6, super1), tube([[60, 238, -30], [60, 238, 30]], 3, 5, super1), move(ball(8, brass, 8, 5), { at: [60, 276, 0] }));
    const gun = join(move(lathe([[0, 0], [26, 0], [24, 18], [0, 22]], 10, super1), { at: [170, 46, 0] }), tube([[170, 60, 0], [235, 64, 0]], 4, 6, dark));
    const crane = join(tube([[-150, 46, 0], [-150, 120, 0]], 7, 6, brass), tube([[-150, 116, 0], [-252, 196, 0]], 5, 6, brass));
    return join(body, deckM, bridge, funnel, mast, gun, crane);
  });
  const radarBar = lazy(() => block(70, 6, 10, mats.paint('#e8eef2'), { bevel: 1 }));
  function shipItems(items, b, c, P, B, T, place, o = {}) {
    if (!place) return; const R = turn(0, place.yaw, 0.03 * sin(T * 1.1)), at = add(place.at, [0, 4 * sin(T * 1.3), 0]);
    items.push({ d: depthKey(P, at) - 40, draw: () => paint([...faces(b, P, shipMesh(), { at, R, scale: 1 }, null, { beams: B }), ...faces(b, P, radarBar(), { at: at3(at, R, 1, [60, 250, 0]), R: mul(R, turn(0, T * 2.4, 0)), scale: 1 }, null, { beams: B })]) });
    // The wake behind it and the bow wave.
    if (o.speed > 0.05) items.push({ d: depthKey(P, at) + 300, draw: () => { for (let i = 0; i < 26; i++) { const u = i / 26, back = -SHIPL * 0.5 - u * 900 * o.speed, w = 60 + 260 * u, p1 = P.proj(at3(at, R, 1, [back, 0, -w])), p2 = P.proj(at3(at, R, 1, [back, 0, w])), p0 = P.proj(at3(at, R, 1, [back + 60, 0, 0])); if (p0 && p1) line(b, [p0, p1], rgba(white, 0.4 * (1 - u) * o.speed), 2.5 * (1 - u) + 0.6); if (p0 && p2) line(b, [p0, p2], rgba(white, 0.4 * (1 - u) * o.speed), 2.5 * (1 - u) + 0.6); } } });
    // Mast lamp and searchlight.
    if (o.lamp > 0) spot(c, P, at3(at, R, 1, [60, 278, 0]), 70, '#ffe6a0', o.lamp);
    if (o.search > 0) { const sp = at3(at, R, 1, [70, 150, 0]), dir = o.aim ? norm(sub(o.aim, sp)) : app(R, norm([cos(T * 0.5), -0.12, sin(T * 0.5)])), end = add(sp, dir, o.reach || 2200), a = P.proj(sp), z = P.proj(end); if (a && z) lay(c, () => { const g = c.createLinearGradient(a[0], a[1], z[0], z[1]); g.addColorStop(0, rgba('#fff2c8', 0.4 * o.search)); g.addColorStop(1, rgba('#fff2c8', 0)); c.strokeStyle = g; c.lineWidth = max(3, 90 * P.f / max(z[2], 300)); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(z[0], z[1]); c.stroke(); glow(c, a[0], a[1], 60 * P.f / a[2], '#fff6d8', 0.8 * o.search); }); }
  }
  // Where the ship is: patrolling at dawn, standing by under the cliff, hauling the part up, carrying it home to the dock.
  // Where the ship is: patrolling at dawn, standing by under the cliff, hauling the part up, bringing it to the dock, and out to sea at dusk.
  // It heads where it is going (its bow is at -x); standing still it keeps its last heading.
  const D24 = [sin(24 * deg), 0, cos(24 * deg)], D114 = [sin(114 * deg), 0, cos(114 * deg)], D204 = [sin(204 * deg), 0, cos(204 * deg)];
  const PARK = lazy(() => add(add(BOT, D24, 640), D114, 200));
  const WAY = lazy(() => { const pk = PARK(), circ = a => [sin(a * deg) * 3900, 0, cos(a * deg) * 3900]; return route([[0, circ(150)], [26, circ(131)], [ACT2, circ(112)], [64, [3700, 0, -1100]], [82, [3560, 0, -440]], [104, [3520, 0, -380]], [109.5, [3330, 0, 40]], [ACT3 - 0.01, [3330, 0, 40]], [ACT3, [5100, 0, -1500]], [124, add(pk, D114, 760)], [130, pk], [160, pk], [166, add(pk, D204, 420)], [END + 4, add(pk, D204, 2700)]]); });
  function shipAt(T) {
    const W = WAY(), at = W(T); let yaw = 0.419, d = null;
    for (const k of [0.3, 1, 2.5, 5, 8]) { const v = sub(at, W(T - k)); if (hypot(v[0], v[2]) > 6 && (T - k < ACT3) === (T < ACT3)) { d = v; break; } }
    if (!d) { const v = sub(W(T + 1.5), at); if (hypot(v[0], v[2]) > 6) d = v; }
    if (d) yaw = atan2(d[2], -d[0]);
    const v = sub(W(T + 0.4), W(T - 0.4)); return { at, yaw, speed: clamp(hypot(v[0], v[2]) / 90, 0, 1) };
  }
  // The crane hook at the ship's stern, in the world.
  const hookOf = s => at3(s.at, turn(0, s.yaw, 0), 1, [-252, 196, 0]);

  // ---- The dock: the spine stands in a gantry at the foot of the cliff, waiting for its hip frame. ----
  const BOT = [3060, 0, -1490], BOTYAW = -156 * deg, BOTR = turn(0, BOTYAW, 0), BOTPL = { x: BOT[0], y: BOT[1], z: BOT[2], yaw: BOTYAW, scale: RS };
  const bot1 = lazy(() => robotRig(1)), bot2 = lazy(() => robotRig(2)), botLook = lazy(() => robotLook());
  const SEAT = lazy(() => bot2().solve(BOTPL, {}).hips), HIPWELD = () => SEAT().at;
  const gantry = lazy(() => {
    const steel = mats.paint('#d06a2a', { spec: 0.3 }), dark = mats.matte('#2a2a2e'), con = mats.matte('#8a8880');
    const post = (x, z) => join(...[0, 1, 2, 3].map(k => move(block(40, 366, 40, steel, { bevel: 3 }), { at: [x, 183 + k * 365, z] }))), leg = x => join(post(x, -80), post(x, 80), ...[160, 420, 680, 940, 1200].map(y => move(block(22, 18, 170, steel, { bevel: 2 }), { at: [x, y, 0] })));
    const beam = move(block(560, 56, 200, steel, { bevel: 5 }), { at: [0, 1480, 0] });
    const quay = move(block(900, 40, 420, con, { bevel: 6 }), { at: [0, 20, 260] });
    // Arms that hold the spine at its middle.
    const arms = join(...sides.map(s => move(block(190, 26, 30, steel, { bevel: 3 }), { at: [s * 140, 1050, 30] })));
    return join(leg(-240), leg(240), beam, quay, arms, move(block(120, 36, 120, dark, { bevel: 3 }), { at: [0, 1432, 0] }));
  });
  function dockItems(items, b, P, B, T, hipAt) {
    if (without('dock')) return;
    items.push({ d: depthKey(P, add(BOT, [0, 800, 0])) + 30, draw: () => paint(faces(b, P, gantry(), { at: BOT, R: BOTR, scale: 1 }, null, { beams: B })) });
    const done = hipAt == null;
    items.push({ d: depthKey(P, add(BOT, [0, 1000, 0])), draw: () => paint((done ? bot2() : bot1()).faces(b, P, BOTPL, {}, null, { beams: B, look: botLook(), lean: seen1, detail: !LITE })) });
    // The trolley's cable down to whatever it holds.
    if (!done && T > 131) { const top = at3(BOT, BOTR, 1, [0, 1414, 0]), a = P.proj(top), z = P.proj(add(hipAt, [0, 60, 0])); if (a && z) items.push({ d: depthKey(P, hipAt) - 5, draw: () => line(b, [[a[0], a[1]], [z[0], z[1]]], '#1a1a1c', max(1, 6 * P.f / a[2])) }); }
  }

  // ---- Light for the models: the sun as it is at T, the sky's colours, and any lamps given. ----
  function dayLight(P, S, pts = []) {
    const cols = skyCols(S);
    return beams(lamps({ sun: S.el > -4 ? { dir: S.dir[1] < 0.05 ? norm([S.dir[0], 0.05, S.dir[2]]) : S.dir, col: S.col, power: 0.15 + 1.0 * S.power } : null, amb: 0.42 + 0.15 * S.day, sky: cols[1], ground: tint('#2a2420', '#7a5e44', S.day), rim: cols[3], haze: [cols[3], 2500, 16000, 0.5], points: pts }), P.pos);
  }
  // Sparks that fall from a point: hot, then orange, then gone, with gravity.
  function sparks(c, P, from, T, n, o = {}) {
    lay(c, () => { for (let i = 0; i < n; i++) { const life = 1.1 + noise(i + 3), t = frac(T / life + noise(i)) * life, a = noise(i + 7) * tau, sp = (o.speed || 260) * (0.4 + noise(i + 9)), v = [cos(a) * sp, (o.up || 160) * (0.3 + noise(i + 1)), sin(a) * sp], p = add(from, [v[0] * t, v[1] * t - 480 * t * t, v[2] * t]); if (p[1] < (o.floor ?? -1e9)) continue; const q = P.proj(p); if (!q) continue; const k = 1 - t / life, r = max(0.8, (o.size || 9) * P.f / q[2]); disc(c, q[0], q[1], r, rgba(k > 0.6 ? '#fff3c4' : k > 0.3 ? '#ffb040' : '#ff6020', min(1, k * 1.4) * (o.a ?? 1))); } });
  }
  // A rising column of steam where hot steel meets the sea.
  function steam(items, b, P, at, T, t0, k, size = 1) {
    if (k <= 0.01) return;
    for (let i = 0; i < (LITE ? 10 : 16); i++) { const life = 4 + 2 * noise(i), t = frac((T - t0) / life + noise(i + 2)) * life, u = t / life, p = add(at, [(noise(i + 4) - 0.5) * 300 * size + 120 * u * sin(i), 60 + 900 * size * u, (noise(i + 6) - 0.5) * 300 * size]), q = P.proj(p); if (!q) continue; items.push({ d: depthKey(P, p) - 50, draw: () => billow(b, steams()[i % 3], q[0], q[1], min(1100, (180 + 520 * u) * size * P.f / q[2]), k * 0.75 * sin(u * PI) ** 0.6, i + u) }); }
  }
  // Dust in the air round the camera, so the air has depth.
  function motes(c, P, T, n, col, a) {
    lay(c, () => { for (let i = 0; i < n; i++) { const p = add(P.pos, [(noise(i) - 0.5) * 1600 + 40 * sin(T * 0.3 + i), (noise(i + 2) - 0.5) * 900 + 30 * sin(T * 0.4 + i * 2), 200 + noise(i + 4) * 1600]), v = P.view(p); if (v[2] < 40) continue; const q = P.screen(v); disc(c, q[0], q[1], clamp(7 * P.f / v[2], 0.6, 4), rgba(col, a * (0.3 + 0.5 * noise(i + 6)))); } });
  }
  function fieldLines(items, b, P, T, wire, glowK) {
    items.push({ d: 1e5 - 2, draw: () => {
      space.ringOn(b, P, 0, 0, 380, rgba(tint('#7a6030', gold, glowK), 0.9), 4, TOP + 1, 64);
      for (let i = 0; i < ROWS; i++) { const a = rowAz(i), w = wire(i), r1 = 380 + 2000 * w; space.seg(b, P, [sin(a) * 380, TOP + 1, cos(a) * 380], [sin(a) * 2380, TOP + 1, cos(a) * 2380], '#5a4a30', 2.5); if (w > 0) space.seg(b, P, [sin(a) * 380, TOP + 1, cos(a) * 380], [sin(a) * r1, TOP + 1, cos(a) * r1], rgba(gold, 0.9 * (1 - 0.6 * rise(T, 26, 32))), 3.5); }
    } });
  }
  const forge = (items, b, P, B) => {
    items.push({ d: depthKey(P, [0, 700, 0]), draw: () => paint(faces(b, P, towerMesh(), { at: [0, TOP, 0] }, null, { beams: B })) });
    items.push({ d: depthKey(P, add(PED, [0, 80, 0])), draw: () => paint(faces(b, P, pedMesh(), { at: PED }, null, { beams: B })) });
  };

  // ================= Act 1: first light. The key wakes the forge and the field turns to meet the sun. =================
  const C1 = { seat: 8.5, turn: 10.5, marks: 13.6, rays: 15.6, sunrise: 26, fill: 33, ship: 39, up: 46 };
  const cam1 = shots([
    [0, [-860, 720, -60], [-330, 640, 0], 760], [6, [-800, 700, -40], [-330, 650, 0], 760], [C1.turn, [-790, 690, -20], [-330, 650, 0], 760], [C1.marks + 0.6, [-330, 700, -500], [-330, 650, 0], 760],
    [17.5, [-900, 1100, -1300], [-200, 600, 0], 700], [23, [-2800, 3000, -2600], [200, 400, 0], 640], [C1.sunrise, [-3400, 2100, -900], [900, 600, 0], 640],
    [C1.fill + 2, [-2600, 1500, -300], [1200, 800, 0], 660], [C1.ship - 1, [2450, 320, -1500], [3307, 100, -2067], 700], [43, [2500, 400, -1300], [3480, 110, -1750], 700],
    [C1.up, [-500, 1350, -900], [0, 1300, 0], 680], [ACT2, [-330, 1500, -320], [0, 1470, 0], 720]
  ]);
  // The key: off the page, down into the brass slot on the pedestal, a quarter turn, while the camera walks round with it.
  function keyAt(T, from) {
    const slot = [PED[0], TOP + PEDH + 4, PED[2]], s = 0.4, sink = rise(T, 6.2, C1.seat), turnU = rise(T, C1.turn, C1.marks), yaw = PI / 2 + turnU * PI / 2;
    const seated = { at: add(slot, [0, -253 * s * sink - 40 * (1 - sink), 0]), R: turn(0, -yaw + PI, 0), s };
    const u = rise(T, 1.2, 6.2); if (u >= 1 || !from) return seated;
    const P0 = cam1(0.0001), z0 = 700, s0 = from.w / 240 * z0 / P0.f, c0 = unview(P0, [from.x * z0 / P0.f, -from.y * z0 / P0.f, z0]), start = add(c0, [0, -KEYH * 0.5 * s0, 0]);
    const R0 = turn(0, P0.yaw, 0), e = u * u * (3 - 2 * u), Rk = R0.map((v, i) => lerp(v, seated.R[i], e));
    return { at: mid(start, add(slot, [0, -40, 0]), e), R: Rk, s: lerp(s0, s, e) };
  }
  function act1(b, c, T, X, Y, o = {}) {
    const S = sunAt(T), P = cam1(T), items = [], cols = skyCols(S), list = MIRRORS();
    for (const m of list) m.st = mirrorState(m, T, S);
    const marks = [0, 1, 2].map(i => rise(T, C1.marks + i * 0.5, C1.marks + 0.5 + i * 0.5)), rays = rise(T, C1.rays, C1.rays + 2.2);
    const focus = clamp(list.reduce((s, m) => s + m.st.lit, 0) / list.length, 0, 1);
    const pts = [{ at: add(PED, [-160, PEDH + 120, -60]), col: '#ffd9a0', power: 0.9 * (1 - rise(T, 24, 30)) + 0.8 * rays * (1 - rise(T, 30, 36)), reach: 320 }]; if (focus > 0) pts.push({ at: FOCUS, col: '#fff0c0', power: 0.9 * focus, reach: 380 });
    const B = dayLight(P, S, pts);
    skyAndSea(b, c, P, X, Y, S, T); landScene(items, b, P, S);
    // The brass ring round the tower and the twelve cable lines under the rows: the key's sun drawn on the ground.
    fieldLines(items, b, P, T, i => rise(T, C1.rays + 0.6 + ((i + 6) % 12) * 0.12, C1.rays + 2.4 + ((i + 6) % 12) * 0.12), rays);
    forge(items, b, P, B);
    mirrorItems(items, b, P, S, T, list, cols);
    shipItems(items, b, c, P, B, T, shipAt(T), { speed: 0.8, lamp: 1 - rise(T, 30, 40) * 0.7, search: 1 - rise(T, 26, 34) });
    const K = keyAt(T, o.from), lid = P.proj([PED[0] - 100, TOP + PEDH + 2, PED[2] - 100]), lid2 = P.proj([PED[0] + 100, TOP + PEDH + 2, PED[2] + 100]); items.push({ d: depthKey(P, add(K.at, [0, 400 * K.s, 0])) - 60, draw: () => { b.save(); if (T > 6 && lid && lid2) { const yl = max(lid[1], lid2[1]); b.beginPath(); b.rect(-5000, -5000, 10000, yl + 5000 - (yl - min(lid[1], lid2[1])) * 0.5); b.clip(); } drawKey(b, P, K, beams(lamps({ sun: { dir: [-0.6, 0.7, -0.4], col: '#ffe6c0', power: 0.7 + 0.4 * S.power }, amb: 0.55, sky: '#c8d4f0', ground: '#6a5a48' }), P.pos)); b.restore(); } });
    paint(items);
    // The three marks and the twelve rays on the key light, then the ring takes it out to the rows.
    if (T > C1.marks - 1 && T < 30) { const k = 1 - rise(T, 24, 30); [RED, YEL, BLU].forEach((col, i) => spot(c, P, keyPoint(K, 92 + i * 28, 208), 30, col, 0.9 * marks[i] * k)); if (rays) lay(c, () => { for (let i = 0; i < 12; i++) { const a = i * PI / 6, r2 = i % 2 ? 46 : 54, p1 = P.proj(keyPoint(K, 120 + cos(a) * 34, 146 + sin(a) * 34)), p2 = P.proj(keyPoint(K, 120 + cos(a) * r2, 146 + sin(a) * r2)); if (p1 && p2) line(c, [p1, p2], rgba('#fff0b0', rays * k), max(1.5, 6 * P.f / p1[2])); } spot(c, P, keyPoint(K, 120, 146), 60, gold, 0.6 * rays * k); }); }
    crucible(b, P, T, rise(T, 40, 50)); mirrorBeams(c, P, S, T, list); focusGlow(c, P, focus, S.col);
    if (T > C1.up) sparks(c, P, add(FOCUS, [0, -40, 0]), T, LITE ? 50 : 90, { speed: 120, up: 120, size: 6, a: rise(T, C1.up, 50) });
    motes(c, P, T, LITE ? 50 : 90, tint(S.col, white, 0.4), 0.35 + 0.4 * S.day);
  }

  // ================= Act 2: the forge. Heat from the sky, a shape cut in the land, the sea to cool it. =================
  const C2 = { tip: 57, pour: 58.5, fill: 64, rise: 70, reach: 77, turn: 79, burn: 82, fall: 93.5, slab: 101, sink: 103.5, haul: 108, aboard: 113 };
  const cam2 = shots([
    [ACT2, [-330, 1500, -320], [0, 1470, 0], 720], [C2.tip, [-120, 1560, -420], [40, 1450, 0], 720], [C2.pour + 1, [600, 1350, -800], [230, 1000, 40], 700],
    [62, [900, 820, -900], [600, 430, 30], 680], [C2.fill - 0.5, [1500, 700, -760], [1800, 430, 20], 700], [C2.fill + 2.5, [1980, 640, -430], [2290, 450, 0], 720], [C2.rise + 1, [1500, 900, -900], [2700, 620, 150], 640], [C2.rise + 5, [1450, 860, -980], [2750, 760, 180], 640],
    [C2.reach + 2.5, [1650, 820, -880], [2650, 680, 120], 660], [C2.turn + 1.5, [-700, 1600, -1900], [2000, 600, 0], 600], [C2.burn + 6, [-200, 1250, -1700], [2600, 640, 150], 620],
    [C2.fall + 1.5, [1700, 560, -1500], [2950, 300, 200], 660], [C2.slab + 1, [2150, 640, -650], [2550, 380, 0], 700], [C2.sink + 2, [3150, 300, -1150], [2880, 60, 0], 700],
    [C2.haul + 2, [3500, 180, -1150], [3300, 180, 0], 720], [ACT3, [3700, 220, -900], [3300, 260, 0], 720]
  ]);
  // The crucible tips and the steel runs down a channel on the tower, then across the rock to the mould by the cliff.
  const CHAN = lazy(() => [[120, TOP + 1030, 0], [200, TOP + 980, 0], [215, TOP + 760, 30], [235, TOP + 420, 60], [255, TOP + 90, 60], [320, TOP + 8, 40], [900, TOP + 6, 20], [1600, TOP + 6, 30], [2080, TOP + 6, 0]]);
  const pointOn = (L, u) => { const n = L.length - 1, x = clamp(u, 0, 1) * n, i = min(n - 1, floor(x)); return mid(L[i], L[i + 1], x - i); };
  const mouldMesh = lazy(() => { const rock = mats.matte('#25211f', { spec: 0.1 }), lip = mats.matte('#3a332e'); return join(move(block(560, 70, 300, rock, { bevel: 10 }), { at: [0, 35, 0] }), move(block(580, 16, 20, lip, { bevel: 4 }), { at: [0, 74, -150] }), move(block(580, 16, 20, lip, { bevel: 4 }), { at: [0, 74, 150] })); });
  // Where the part is through the act: in the mould, then the slab tips it down the chute into the sea, then the crane has it.
  function hipAt2(T) {
    const s = rise(T, C2.slab, C2.slab + 2.4), dive = rise(T, C2.slab + 1.6, C2.sink), haul = rise(T, C2.haul, C2.aboard);
    const inMould = add(MOULD, [0, 74, 0]), lip = [2620, TOP + 20, 0], sea = [2900, -60, 40];
    if (T < C2.slab + 1.6) return { at: mid(inMould, add(inMould, [60, 20, 0]), s), R: turn(PI / 2, 0, -0.5 * s) };
    if (T < C2.haul) return { at: dive < 0.5 ? mid(add(inMould, [60, 20, 0]), lip, dive * 2) : mid(lip, sea, (dive - 0.5) * 2), R: turn(PI / 2 + 0.6 * dive, 0, -0.5 - 1.1 * dive) };
    const s1 = shipAt(T), h = hookOf(s1); return { at: mid(sea, add(h, [0, -90, 0]), haul), R: turn(0.3 * sin(T * 1.6) * (1 - haul * 0.6), s1.yaw + PI / 2, 0.08 * sin(T * 1.1)) };
  }
  function act2(b, c, T, X, Y) {
    const S = sunAt(T), P = cam2(T), items = [], cols = skyCols(S), list = MIRRORS();
    for (const m of list) m.st = mirrorState(m, T, S);
    const focus = clamp(list.reduce((s, m) => s + (m.st.at === FOCUS ? m.st.lit : 0), 0) / list.length, 0, 1);
    const flow = rise(T, C2.pour, C2.pour + 5.5), drain = rise(T, C2.fill + 2, C2.fill + 6), level = rise(T, C2.fill - 1.5, C2.fill + 4);
    // How hot the part is: white in the mould, red when the slab tips, then the sea takes the heat out of it.
    const k = T < C2.slab ? 1 - 0.25 * rise(T, C2.fill + 6, C2.slab) : T < C2.sink ? 0.72 - 0.2 * rise(T, C2.slab, C2.sink) : 0.52 * (1 - rise(T, C2.sink, C2.sink + 4.5));
    heat(hot, k);
    const hip = hipAt2(T), hipP = add(hip.at, [0, 10, 0]);
    const pts = [{ at: FOCUS, col: '#fff0c0', power: 0.8 * focus, reach: 380 }, { at: add(hipP, [0, 120, 0]), col: '#ff9a40', power: 1.4 * k * (T > C2.fill - 2 ? 1 : 0), reach: 520 }];
    const B = dayLight(P, S, pts);
    skyAndSea(b, c, P, X, Y, S, T); landScene(items, b, P, S);
    fieldLines(items, b, P, T, () => 0, 0.4); forge(items, b, P, B);
    // The channel: a dark groove the whole way, and the molten run in it as a glowing ribbon that flows to the mould.
    const L = CHAN(); items.push({ d: depthKey(P, [1000, TOP, 0]) - 5, draw: () => { for (let i = 0; i < L.length - 1; i++) space.seg(b, P, L[i], L[i + 1], '#141012', 5); } });
    if (flow > 0 && drain < 1) items.push({ d: depthKey(P, [800, TOP + 200, 0]) - 6, draw: () => {
      let prev = null;
      for (let j = 0; j <= 80; j++) { const u = drain + (flow - drain) * j / 80, q = P.proj(pointOn(L, u)); if (!q) { prev = null; continue; } const r = max(2, 40 * P.f / q[2]); if (prev) { line(b, [prev, q], '#ff7a1a', r * 1.4); line(b, [prev, q], '#fff0b0', r * 0.55); } prev = q; }
      lay(b, () => { for (let j = 0; j < 40; j++) { const u = frac(T * 0.5 + j / 40) * (flow - drain) + drain, q = P.proj(pointOn(L, u)); if (q) glow(b, q[0], q[1], 70 * P.f / q[2], '#ffd27a', 0.5); } });
    } });
    if (flow > 0 && drain < 1) sparks(c, P, pointOn(L, flow), T, LITE ? 40 : 70, { speed: 180, up: 220, size: 7, floor: TOP });
    // The mould in the black rock by the cliff, and the part in it, filling level by level.
    items.push({ d: depthKey(P, MOULD) + 20, draw: () => paint(faces(b, P, mouldMesh(), { at: MOULD, R: turn(0, 0, -0.5 * rise(T, C2.slab, C2.slab + 2.4)) }, null, { beams: B })) });
    if (T > C2.fill - 2) items.push({ d: depthKey(P, hipP) - 10, draw: () => { const s = T < C2.fill + 4 ? RS * (0.4 + 0.6 * level) : RS; paint(faces(b, P, HIP(), { at: hipP, R: hip.R, scale: s }, null, { beams: B, look: { frame: hot } })); if (k > 0.2) spot(c, P, hipP, 520, '#ff9a3a', 0.55 * k); } });
    if (T > C2.fill - 1 && T < C2.slab) sparks(c, P, add(hipP, [0, 30, 0]), T, LITE ? 30 : 60, { speed: 140, up: 260, size: 8, floor: TOP, a: 0.8 });
    // The field: the beams leave the tower and close on the machine.
    mirrorItems(items, b, P, S, T, list, cols);
    const m = monsterItems(items, b, c, P, B, T);
    if (m.on && m.burn > 0) { const hit = monsterHit(T); lay(c, () => { const q = P.proj(hit); if (q) { glow(c, q[0], q[1], min(1200, 900 * P.f / q[2] * (0.5 + 0.5 * m.burn)), '#ff8a3a', 0.4 * m.burn); glow(c, q[0], q[1], min(500, 260 * P.f / q[2]), '#fff0c0', 0.6 * m.burn); } }); sparks(c, P, hit, T, LITE ? 40 : 80, { speed: 220, up: 120, size: 10, floor: 0, a: m.burn }); for (let i = 0; i < 3; i++) steam(items, b, P, add(m.place.at, [(i - 1) * 160, 460, 0]), T, 82 + i, m.burn * 0.7 * (1 - m.fall), 0.5); }
    // Where the machine and the part go into the sea, the water boils.
    const boom = rise(T, C2.fall + 3.5, C2.fall + 5) * (1 - rise(T, 104, 112)), hiss = rise(T, C2.sink - 0.4, C2.sink + 0.6) * (1 - rise(T, C2.sink + 7, C2.sink + 12));
    steam(items, b, P, [MON0[0] + 260, 0, MON0[2]], T, C2.fall + 3.5, boom, 1.6); steam(items, b, P, [2900, 0, 40], T, C2.sink, hiss, 0.9);
    if (boom > 0) ringsOn(b, P, MON0[0] + 260, MON0[2], T - C2.fall - 3.5, 900, boom);
    if (hiss > 0) ringsOn(b, P, 2900, 40, T - C2.sink, 420, hiss);
    // The ship stands by under the cliff, its searchlight on the machine, then comes in and hauls the part up.
    const s = shipAt(T); shipItems(items, b, c, P, B, T, s, { speed: s.speed, lamp: 0.6, search: hold(T, C2.rise + 1, C2.rise + 3, C2.burn + 1, C2.burn + 4), aim: m.on ? monsterHit(T) : null });
    if (T > C2.haul - 0.5) { const h = hookOf(s); items.push({ d: depthKey(P, h) - 20, draw: () => { const a = P.proj(h), z = P.proj(add(hip.at, [0, 40, 0])); if (a && z) line(b, [[a[0], a[1]], [z[0], z[1]]], '#20201e', max(1, 4 * P.f / a[2])); } }); }
    paint(items); crucible(b, P, T, 1 - rise(T, C2.pour + 1, C2.pour + 5));
    mirrorBeams(c, P, S, T, list, 1); focusGlow(c, P, focus * (1 - drain * 0.4), S.col);
    if (T < C2.pour + 2) { const q = P.proj(add(FOCUS, [0, -50, 0])); if (q) lay(c, () => glow(c, q[0], q[1], 260 * P.f / q[2], '#ff9a40', 0.7 * rise(T, ACT2, C2.tip))); sparks(c, P, add(FOCUS, [0, -60, 0]), T, LITE ? 50 : 90, { speed: 120, up: 180, size: 6 }); }
    if (T > C2.sink && T < C2.haul + 2) { const q = P.proj([2900, 0, 40]); if (q) lay(c, () => glow(c, q[0], q[1], min(900, 400 * P.f / q[2]), '#ff7a2a', 0.5 * k)); }
    if (T > C2.haul) { const q = P.proj(hip.at); if (q) lay(c, () => { for (let i = 0; i < 26; i++) { const t = frac(T * 0.9 + noise(i)), x = q[0] + (noise(i + 1) - 0.5) * 300 * P.f / q[2], y = q[1] + t * 200 * P.f / q[2]; disc(c, x, y, max(0.8, 5 * P.f / q[2]), rgba('#d8f0ff', 0.6 * (1 - t))); } }); }
    motes(c, P, T, LITE ? 40 : 70, tint(S.col, white, 0.5), 0.3);
  }
  function ringsOn(b, P, x, z, t, r, a) { for (let i = 0; i < 4; i++) { const u = frac(t * 0.22 + i / 4); space.ringOn(b, P, x, z, r * (0.2 + u), rgba(white, 0.45 * a * (1 - u)), 3 * (1 - u) + 0.8, 1, 40); } }

  // ================= Act 3: the dock. The ship brings the part home and the last of the sun welds it on. =================
  const C3 = { dock: 130, lift: 131, set: 138, weld: 139.5, cool: 149, fold: 152, lamp: 161, out: 162 };
  const cam3 = shots([
    [ACT3, [5600, 160, -600], [4700, 120, -1350], 680], [124, [4900, 200, -500], [3900, 200, -1150], 660], [C3.dock, [4250, 520, -300], [3300, 650, -1200], 660],
    [C3.set, [3800, 840, -460], [3060, 760, -1490], 680], [C3.weld + 2, [4500, 650, 400], [2900, 650, -1500], 620], [C3.cool, [3700, 900, -620], [3060, 760, -1490], 680],
    [C3.fold + 4, [4400, 340, 150], [2900, 650, -1500], 620], [C3.out, [3640, 320, -480], [2950, 640, -1800], 640], [END, [3540, 270, -650], [2930, 600, -1900], 660]
  ]);
  function hipAt3(T) {
    const s = shipAt(T), h = hookOf(s), lift = rise(T, C3.lift, C3.set), seat = SEAT();
    if (T < C3.lift) return { at: add(h, [0, -90, 0]), R: turn(0.08 * sin(T * 1.4), s.yaw + PI / 2, 0.05 * sin(T)) };
    const hang = at3(BOT, BOTR, 1, [0, 400, -60]), up = lift < 0.45 ? mid(add(h, [0, -90, 0]), hang, lift / 0.45) : mid(hang, seat.at, (lift - 0.45) / 0.55);
    return { at: up, R: lift < 0.6 ? turn(0.1 * sin(T) * (1 - lift), lerp(s.yaw + PI / 2, BOTYAW, rise(lift, 0.1, 0.6)), 0) : seat.R, done: T >= C3.set };
  }
  function act3(b, c, T, X, Y) {
    const S = sunAt(T), P = cam3(T), items = [], cols = skyCols(S), list = MIRRORS();
    for (const m of list) m.st = mirrorState(m, T, S);
    const weldA = clamp(list.reduce((s, m) => s + (m.st.at !== FOCUS ? m.st.lit : 0), 0) / list.length, 0, 1);
    const hip = hipAt3(T), k = T < C3.weld ? 0 : T < C3.cool ? 0.85 * rise(T, C3.weld, C3.weld + 3) : 0.85 * (1 - rise(T, C3.cool, C3.fold + 3));
    const s = shipAt(T), lamp = rise(T, C3.lamp, C3.lamp + 1.6);
    const pts = [{ at: add(HIPWELD(), [0, 40, -160]), col: '#ffc070', power: 1.4 * weldA, reach: 700 }]; if (lamp) pts.push({ at: at3(s.at, turn(0, s.yaw, 0), 1, [60, 278, 0]), col: '#ffe6a0', power: 0.5 * lamp, reach: 300 });
    const B = dayLight(P, S, pts);
    skyAndSea(b, c, P, X, Y, S, T); landScene(items, b, P, S);
    items.push({ d: depthKey(P, [0, 700, 0]), draw: () => paint(faces(b, P, towerMesh(), { at: [0, TOP, 0] }, null, { beams: B })) });
    mirrorItems(items, b, P, S, T, list, cols);
    dockItems(items, b, P, B, T, hip.done ? null : hip.at);
    // Before it is set the part hangs from the ship's crane, then from the gantry's trolley; once set it glows as it is welded.
    if (!hip.done) items.push({ d: depthKey(P, hip.at) - 30, draw: () => paint(faces(b, P, bot2().bones.hips, { at: hip.at, R: hip.R, scale: RS }, null, { beams: B, look: botLook() })) });
    else if (k > 0.02) { heat(hot, k * 0.6); items.push({ d: depthKey(P, HIPWELD()) - 40, draw: () => paint(faces(b, P, bot2().bones.hips, { at: SEAT().at, R: SEAT().R, scale: RS }, null, { beams: B, look: { frame: hot }, alpha: min(1, k * 2) })) }); }
    if (T < C3.lift + 0.5) items.push({ d: depthKey(P, hookOf(s)) - 25, draw: () => { const a = P.proj(hookOf(s)), z = P.proj(add(hip.at, [0, 40, 0])); if (a && z) line(b, [[a[0], a[1]], [z[0], z[1]]], '#20201e', max(1, 4 * P.f / a[2])); } });
    shipItems(items, b, c, P, B, T, s, { speed: s.speed, lamp: 0.4 + 0.6 * lamp, search: 0 });
    paint(items);
    mirrorBeams(c, P, S, T, list, 0.6);
    if (k > 0.05) { const w = HIPWELD(); spot(c, P, w, 900, '#ffb060', 0.35 * k); spot(c, P, w, 260, '#fff4d0', 0.6 * k); for (const sx of [-1, 0, 1]) sparks(c, P, at3(w, BOTR, 1, [sx * 130, -30, -40]), T + sx, LITE ? 30 : 60, { speed: 160, up: 80, size: 9, floor: 0, a: k }); }
    if (T > C3.weld + 1 && T < C3.fold + 6) steam(items, b, P, add(BOT, [0, 0, -200]), T, C3.weld, 0.4 * hold(T, C3.weld + 1, C3.weld + 4, C3.fold, C3.fold + 6), 0.7);
    motes(c, P, T, LITE ? 30 : 60, tint(S.col, white, 0.4), 0.3);
  }

  // ---- The three acts on the page. ----
  // Shots melt into each other: the last picture before a change is kept and fades off over the next one, so nothing blinks.
  const CUTS = [[ACT2, 0.8], [ACT3, 0.9]], last1 = { T: -9, pic: null };
  function melt(b, c, T) {
    for (const [t0, w] of CUTS) {
      if (T < t0 && T > t0 - 0.24) { const p = last1.pic ||= document.createElement('canvas'), cv = b.canvas; if (p.width !== cv.width || p.height !== cv.height) { p.width = cv.width; p.height = cv.height; } const g = p.getContext('2d'); if (!g) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, p.width, p.height); g.drawImage(b.canvas, 0, 0); g.drawImage(c.canvas, 0, 0); last1.T = T; return; }
      if (T >= t0 && T < t0 + w && last1.pic && t0 - last1.T < 0.4 && T > last1.T) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1 - rise(T, t0, t0 + w); c.drawImage(last1.pic, 0, 0); c.restore(); }
    }
  }
  function frameAt(b, c, T, X, Y, o = {}) {
    vX = X; vY = Y; seen1 = { x0: -X - 2, y0: -Y - 2, x1: X + 2, y1: Y + 2, px: b.getTransform().a, grain: LITE ? 2 : 1 };
    if (T < ACT2) act1(b, c, T, X, Y, o); else if (T < ACT3) act2(b, c, T, X, Y); else act3(b, c, T, X, Y);
    melt(b, c, T);
  }
  // A frame that throws is skipped, not the act; the canvases keep their scale.
  function play(sc1, ms, t0, rate, frame, end) {
    let told = false; return sc1.shoot(ms, (b, c, t) => { b.save(); c.save(); try { frame(b, c, t0 + t * rate); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Sun Vulcan: skipped a frame', e); } return; } b.restore(); c.restore(); const T = t0 + t * rate; root.SentaiKeyTurnKit.canvas.cover(T > 1.1 && T < END - 1.6); }, end);
  }
  // Keeps an act's last picture on the page until the next act's stage is up.
  let kept = null; const release = () => { kept?.(); kept = null; };
  function keep(...planes) {
    const page = pageLayer(); if (!page) return; const host = svgEl('foreignObject', { width: innerWidth, height: innerHeight }, page), still = document.createElement('canvas');
    still.width = planes[0].canvas.width; still.height = planes[0].canvas.height; still.style.cssText = 'width:100%;height:100%;display:block'; for (const p of planes) still.getContext('2d')?.drawImage(p.canvas, 0, 0);
    host.appendChild(still); const drop = () => page.remove(); kept = drop; setTimeout(drop, 4000);
  }
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  // The picture comes up out of the page, and at the end the bay comes back through it.
  const thin = (g, a, X, Y) => { g.save(); g.globalCompositeOperation = 'destination-in'; g.fillStyle = rgba(black, a); g.fillRect(-X * 1.4 - 60, -Y * 1.4 - 60, 2.8 * X + 120, 2.8 * Y + 120); g.restore(); };
  function veil(b, c, T, X, Y) { const a = rise(T, 0, 1) * (1 - rise(T, END - 1.4, END - 0.1)); if (a < 1) for (const g of [b, c]) thin(g, a, X, Y); }
  // Models and pictures are made before the shot that needs them, one each frame, so no cut and no frame waits.
  const FIRST = [() => keyArt(), () => keyMesh(), () => towerMesh(), () => pedMesh(), () => MIRRORS(), () => RIM(), () => clouds(), () => shipMesh(), () => radarBar()];
  const READY = [...FIRST, () => mouldMesh(), () => HIP(), () => steams(), () => monBody(), () => monArm(), () => monFore(), () => monClaw(), () => gantry(), () => bot1(), () => bot2(), () => SEAT()];
  let done1 = 0; const prepare = () => { if (done1 < READY.length) { const f = READY[done1++]; try { f(); } catch { /* it is made again where it is used */ } } };
  /*TEST*/
  // Act 1: the key leaves the page and goes into the forge's pedestal.
  async function charge({ rotor }) {
    while (done1 < FIRST.length) prepare();
    const sc1 = theatre(), { X, Y, k } = sc1, r = rotor.getBoundingClientRect(), from = { x: (r.left + r.width / 2) / k - X, y: (r.top + r.height / 2) / k - Y, w: r.width / k }; let last;
    await play(sc1, ACT2 * 1000, 0, 1, (b, c, T) => { last = [b, c]; if (T > 1.2) prepare(); frameAt(b, c, T, X, Y, { from }); veil(b, c, T, X, Y); }).finished;
    if (last) keep(...last);
  }
  // Act 2: the forge. The part on the page waits; the part in the picture is that part.
  function trail({ pieces, duration }) {
    const sc1 = theatre(), { X, Y } = sc1; for (const p of pieces) p.style.visibility = 'hidden'; let first = true, last;
    const job = play(sc1, duration, ACT2, (ACT3 - ACT2) * 1000 / duration, (b, c, T) => { last = [b, c]; if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); }, () => { for (const p of pieces) p.style.visibility = ''; });
    return () => { if (last) try { keep(...last); } catch { /* the stage has already gone */ } job.stop(); };
  }
  // Act 3: the dock, the weld, the night.
  async function arrive() {
    const sc1 = theatre(), { X, Y } = sc1; let first = true;
    await play(sc1, (END - ACT3) * 1000, ACT3, 1, (b, c, T) => { if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); veil(b, c, T, X, Y); }).finished;
  }
  const flight = { duration: (ACT3 - ACT2) * 1000, wake: false, trail, land: arrive };
  themes.sunvulcan = {
    models: LITE ? 'light' : 'full', // which set this device got, for the readouts
    bench: { covers: true, moments: [20, 34, 66, 88, 100, 128, 145, 165], layers: { mirrors: [20, 34, 88, 145], monster: [88, 100], dock: [128, 145, 165] }, ready: () => { while (done1 < READY.length) prepare(); } },
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
