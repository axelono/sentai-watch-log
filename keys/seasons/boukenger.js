// Boukenger — The Altar Below
// The season key unlocks a brass map case. The old map runs out of it, its land stands up and its sea turns to water, and
// the key's own compass needle leads the part, the crown fins, to a door on the sea floor. A temple full of traps tries to
// stop it, and the Hazard Level climbs the deeper it goes, so the crown looks like the dangerous thing. It isn't: the
// needle was reading what the crown belongs to. The altar is the forehead of a giant.
// One clock T runs through the three acts. The map has its own small scale; the temple, the shaft and the crown share the
// robot's units (it stands 535 tall, the crown is 104 wide).
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, line, poly, disc, fade, glow, theatre, ease, frac, rgba, light, deep, label, space, model } = root.SentaiKeyTurnKit.canvas;
  const { aim, camera, depthKey, area, face, seg, ringOn } = space;
  const { mat, mats, lamps, lathe, ball, tube, plate, block, join, move, mirror, over, faces, paint, item, shadow, spill, puff, billow, flames, robot, robotRig, robotLook, solidsOf, turn, beams, shine, fillLit, css, vec, texture, raster, fbm, grain, pin, slab, crate, globe, surface, loft } = model;
  const { sin, cos, PI, min, max, floor, ceil, hypot, abs, pow, round, sqrt, exp, atan2, sign } = Math;
  const { add, sub, dot, cross, norm, mix: mid, app, mul } = vec;
  const white = '#ffffff', black = '#000000', UP = [0, 1, 0], sides = [-1, 1];
  const lazy = f => { let v; return () => v ||= f(); };
  const copper = '#9b5131', teal = '#75d7d3', gold = '#f2c14e', hot = '#ff4a30', ember = '#ff9a3c', abyss = '#03121a';
  const swell = (t, a, w) => { const u = (t - a) / w; return u > 0 && u < 1 ? sin(u * PI) : 0; };
  const lay = (c, f, mode = 'lighter') => { c.save(); c.globalCompositeOperation = mode; f(); c.restore(); };
  const spot = (c, P, p, r, col, a) => { if (a <= 0.004) return; const q = P.proj(p); if (q && q[2] > r * 0.15) glow(c, q[0], q[1], min(2600, r * P.f / q[2]), col, a); };
  // A shape of the world as a path, cut at the eye and then at a frame a little outside the stage (a clip as wide as the
  // horizon costs a browser dearly).
  function trace(c, P, pts) {
    let q = space.clipNear(pts.map(P.view), P.near).map(P.screen); const E = 1700;
    for (const [i, s] of [[0, 1], [0, -1], [1, 1], [1, -1]]) { const out = []; for (let k = 0; k < q.length; k++) { const a = q[k], b = q[(k + 1) % q.length], da = E - a[i] * s, db = E - b[i] * s; if (da >= 0) out.push(a); if (da >= 0 !== db >= 0) { const u = da / (da - db); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); } } q = out; }
    c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
  }
  // A path through places: keys [[t, place], ...], smooth all the way (Catmull-Rom), and still before the first and after the last.
  function route(keys) {
    return t => {
      const n = keys.length; if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1];
      let i = 0; while (t > keys[i + 1][0]) i++;
      const [t1, b] = keys[i], [t2, d] = keys[i + 1], [t0, a] = keys[i - 1] || [2 * t1 - t2, b], [t3, e] = keys[i + 2] || [2 * t2 - t1, d], h = t2 - t1, u = (t - t1) / h, u2 = u * u, u3 = u2 * u;
      return b.map((v, k) => { const m1 = i ? (d[k] - a[k]) / (t2 - t0) * h : 0, m2 = i < n - 2 ? (e[k] - v) / (t3 - t1) * h : 0; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * d[k] + (u3 - u2) * m2; });
    };
  }
  // The world point on the level y under a point of the screen, or null above the horizon.
  function under(P, sx, sy, y, far = 6000) {
    const cy = cos(P.yaw), sy1 = sin(P.yaw), cp = cos(P.pitch), sp = sin(P.pitch), vx = sx / P.f, vy = -sy / P.f, dy = vy * cp + sp, z1 = -vy * sp + cp, dx = vx * cy + z1 * sy1, dz = -vx * sy1 + z1 * cy;
    if (dy >= -1e-5) return null; const k = (y - P.pos[1]) / dy; return k > 0 && k * hypot(dx, dz) < far ? [P.pos[0] + dx * k, y, P.pos[2] + dz * k] : null;
  }

  // The survey set. An eight-point rose, divided limb and little enamel
  // lozenges recur on the portable instruments, chart and temple locks.
  const lite = root.SentaiKeyTurnKit.canvas.lightSet();
  const { box } = root.SentaiKeyTurnKit.canvas;
  const leaf = '#ffdd87', jade = '#20565a', soot = '#251421';
  const study = (w, h, draw) => lazy(() => {
    const k = lite ? 0.5 : 1;
    return texture(w * k, h * k, c => { c.scale(k, k); draw(c, w, h); });
  });
  function rose(c, x, y, r, dark, light1, fill) {
    c.save(); c.translate(x, y); c.scale(r / 100, r / 100);
    for (const [s, w] of [[98, 3], [89, 1.4], [72, 2], [63, 1]]) ring2(c, 0, 0, s, dark, w);
    for (let i = 0; i < 64; i++) {
      c.rotate(tau / 64); box(c, -1, -87, 2, i % 4 ? 6 : 14, dark);
    }
    for (let i = 0; i < 8; i++) {
      c.rotate(tau / 8); const l = i % 2 ? 104 : 61;
      poly(c, [[0, -l], [12, -13], [0, 0], [-12, -13]], light1, dark, 2);
      poly(c, [[0, -l], [12, -13], [0, 0]], dark);
    }
    disc(c, 0, 0, 14, dark); disc(c, 0, 0, 9, fill); disc(c, -3, -3, 3, light1);
    c.restore();
  }
  const hide = study(1536, 1024, (c, w, h) => {
    // A weathered leather pad, its edge and the ghosts of earlier surveys.
    box(c, 0, 0, w, h, fade(c, 0, 0, w, h, '#120d19', '#4b251b', '#1c1622', '#100912'));
    for (let i = 0; i < 280; i++) {
      const x = noise(i * 3) * w, y = noise(i + 40) * h;
      glow(c, x, y, 50 + 180 * noise(i + 55), i % 3 ? '#150d18' : '#ac5329', 0.21);
    }
    for (const x of [84, w - 84]) for (const y of [112, h - 112]) {
      for (let i = 0; i < 24; i++) {
        const a = i * tau / 24;
        line(c, [[x, y], [x + 1500 * cos(a), y + 1500 * sin(a)]], '#fdc9761d', 1.4);
      }
      for (const r of [127, 131, 166, 245]) ring2(c, x, y, r, '#fbb77133', 2);
      rose(c, x, y, 110, '#cca76061', '#f8d69252', jade);
    }
    for (let i = 0; i < 1800; i++) {
      const x = noise(i * 9) * w, y = noise(i * 5) * h;
      line(c, [[x, y], [x + 2 + noise(i) * 82, y - noise(i + 3) * 19]], '#ffc97e0d', 1.2);
    }
    grain.speckle(c, w, h, 44000, 1, ['#ffce87', black], 0.14, 2);
  });
  const bezel = study(384, 384, (c, w, h) => {
    c.translate(w / 2, h / 2);
    for (const r of [103, 135, 140]) ring2(c, 0, 0, r, '#ffdc96', 2);
    for (let i = 0; i < 64; i++) {
      c.rotate(tau / 64);
      box(c, -1.5, -129, 3, i % 4 ? 7 : 17, '#fff2c1');
      if (!(i % 8)) poly(c, [[0, -99], [10, -79], [0, -63], [-10, -79]], '#59211c', leaf, 2);
    }
    rose(c, 0, 0, 57, '#4c1921', leaf, teal);
    c.beginPath(); c.arc(0, 0, 136, PI * 1.05, PI * 1.78);
    c.fillStyle = fade(c, -110, -100, -20, -10, '#ffffffb0', '#ffdfa400'); c.fill();
  });
  const scrollCase = study(512, 448, (c, w, h) => {
    const rib = fade(c, 0, 0, 0, h, '#543025', '#ffe4a2', '#80471e', '#a05727', '#ffd076', '#3d1720');
    box(c, 0, 0, w, h, fade(c, 0, 0, 0, h, '#151423', '#246968', '#144246', '#091d27', '#277978', '#170e17'));
    for (let i = 0; i < 2; i++) {
      const x = 256 * i;
      for (let j = 0; j < 2; j++) {
        const y = 224 * j;
        for (const s of [6, 12]) {
          c.lineWidth = 2; c.strokeStyle = '#d6984a'; c.strokeRect(x + 21 + s, y + s, 214 - s * 2, 224 - 2 * s);
        }
        for (let n = 0; n < 8; n++) {
          const a = n * tau / 8;
          line(c, [[x + 128, y + 112], [x + 128 + 89 * cos(a), y + 112 + 89 * sin(a)]], '#d99852', 2);
        }
        // Space each rose between a pair of brass ribs.
        c.save(); c.translate(x + 128, y + 112); c.scale(1.1, 1);
        rose(c, 0, 0, 88, '#cf8332', '#ffe99e', '#6ee3c9'); c.restore();
      }
      box(c, x - 19, 0, 38, h, rib); box(c, x + 18, 0, 3, h, leaf);
    }
    for (let j = 0; j < h; j += 4) box(c, 0, j, w, 1, rgba(white, noise(j) * 0.12));
    box(c, 0, 0, w, h, fade(c, 0, 0, 0, h, '#06071a96', '#fff38813', '#fff8bf76', '#00000015', '#05041596'));
    grain.speckle(c, w, h, 23000, 24, [leaf, black], 0.25, 2);
  });
  function enamel(c, P, k, ahead) {
    const side = ahead ? 1 : -1;
    const at = (x, y) => add(k.at, app(k.R, [side * x, 421 + y, -side * 16]), k.s);
    const p = P.proj(at(0, 0));
    if (!p || P.f * k.s / p[2] < 0.15) return;
    pin(c, P, [at(-95, -95), at(95, -95), at(95, 95), at(-95, 95)], bezel(), { alpha: true });
  }
  function inlaidCase(c, P) {
    // Two sleeves stop before the lock. Paint the visible arc with the
    // engraved pattern fixed to the barrel as the lens travels over it.
    const dy = P.pos[1] - CASE[1], dz = P.pos[2] - CASE[2];
    if (hypot(dy, dz) < 40 || P.view(CASE)[2] < 60) return;
    for (const side of sides) {
      const pic = scrollCase(), start = atan2(dy, -dz);
      const point = (x, a) => [side * x, CASE[1] + 34 * sin(a), CASE[2] - 34 * cos(a)];
      for (let i = -3; i < 6; i++) {
        const a = i * tau / 12, b = a + tau / 12;
        if (cos(start - (a + b) / 2) < 0.18) continue;
        for (const [x, y] of [[48, 231], [256, 461]]) {
          const left = side > 0 ? x : y, right = side > 0 ? y : x;
          pin(c, P, [point(left, a), point(right, a), point(right, b), point(left, b)], pic,
            { nu: lite ? 2 : 4, nv: 1, part: [0, ((5 - i + 12) % 12) * pic.height / 12, pic.width, pic.height / 12] });
        }
      }
    }
  }

  // ---- When things happen. ----
  const ACT2 = 56, ACT3 = 140, END = 221;

  // ---- The season key, modelled all round: x from its middle, y up from the tip of the blade, its front at -z. ----
  const KEYH = 545, HUB = [0, 421];
  const keyMesh = lazy(() => {
    const steel = mats.metal('#c3c8cb', { metal: 0.6 }), enamel = mats.paint(copper, { spec: 0.7, gloss: 30 }), brass = mats.metal('#e8b440', { metal: 0.55 }), line1 = mats.paint(teal, { emit: 0.3 }), dark = mats.metal('#6d7478'), pearl = mats.paint('#f3ecd2'), gem = mats.paint(teal, { emit: 0.5 });
    const rim = k => Array.from({ length: 96 }, (_, i) => { const a = i * tau / 96; let b = 0; for (const q of [-PI / 2, 0, PI / 2, PI]) { const d = atan2(sin(a - q), cos(a - q)); b += exp(-(d * d) / 0.012); } const r = (104 + 14 * b) * k; return [cos(a) * r, 417 - sin(a) * r]; });
    const parts = [move(plate(rim(1), 22, steel, { bevel: 4 }), { at: [0, 0, -11] }), move(block(40, 42, 18, dark, { bevel: 3 }), { at: [0, 270, 0] }), move(block(56, 38, 26, steel, { bevel: 4 }), { at: [0, 252, 0] }),
      move(block(44, 246, 14, brass, { bevel: 2.5 }), { at: [16, 9, 0] })];
    for (const [y, h, w] of [[219, 36, 18], [181, 16, 16], [143, 16, 24], [105, 16, 16], [67, 16, 24], [29, 16, 16]]) parts.push(move(block(w + 6, h, 12, brass, { bevel: 1.6 }), { at: [-6 - w / 2 + 3, y, 0] }));
    const bow = parts.shift(), side0 = over(move(plate(rim(0.84), 6, enamel, { bevel: 2.5 }), { at: [0, 0, -14] }), 4), side1 = join(over(tube(Array.from({ length: 48 }, (_, i) => [cos(i * tau / 48) * 62, 421 + sin(i * tau / 48) * 62, -14.6]), 2.1, 6, line1, { closed: true }), 10),
      ...Array.from({ length: 8 }, (_, i) => over(move(block(3, 12, 3, line1, { bevel: 0.6 }), { at: [cos(i * tau / 8) * 62 , 421 + sin(i * tau / 8) * 62, -15], turn: [0, 0, i * tau / 8 + PI / 2] }), 10)).map((M, i) => move(M, { at: [-sin(i * tau / 8 + PI / 2) * -6, -cos(i * tau / 8 + PI / 2) * 6, 0] })),
      ...[-44, -22, 0, 22, 44].map(x => over(move(ball(8, pearl, 10, 6), { at: [x, 345, -14] }), 12)), over(move(lathe([[0, 0], [17, 0], [17, 6], [12, 9], [0, 9]], 18, steel), { at: [0, 319, -10], turn: [-PI / 2, 0, 0] }), 12), over(move(ball(9.5, gem, 12, 6), { at: [0, 319, -16] }), 18));
    parts.push(...sides.map(s => over(move(block(3, 226, 1.6, mats.metal('#a87418'), { bevel: 0.4 }), { at: [18, 18, s * 7.2] }), 6)));
    const back = M => move(M, { turn: [0, PI, 0] }); return { body: join(...parts), bow, front: [side0, side1], back: [back(side0), back(side1)] };
  });
  const sorted = (c, P, M, pl, L, o) => { for (const f of faces(c, P, M, pl, L, o).sort((p, q) => q.d - p.d)) f.draw(); };
  function drawKey(c, P, k, B) { // in the order its layers lie, so nothing on its face sinks into it
    const M = keyMesh(), pl = { at: k.at, R: k.R, scale: k.s }, o = { beams: B }, ahead = dot(app(k.R, [0, 0, -1]), sub(P.pos, add(k.at, app(k.R, [0, 417 * k.s, 0])))) > 0;
    sorted(c, P, M.body, pl, null, o); sorted(c, P, M.bow, pl, null, o); for (const m of ahead ? M.front : M.back) sorted(c, P, m, pl, null, o);
    enamel(c, P, k, ahead);
    if (k.needle) sorted(c, P, needleMesh(), { at: add(k.at, app(k.R, [0, 421 * k.s, (ahead ? -21 : 21) * k.s])), R: mul(k.R, NEEDLED), scale: k.s * 1.02 }, null, o);
  }
  // Its needle, which leaves it and leads the way: a long lozenge along +z (its point), as long as it is asked to be.
  const needleMesh = lazy(() => {
    const A = mats.paint('#8ff0ea', { emit: 0.55, spec: 0.9 }), B = mats.paint('#2f8f92', { emit: 0.22 }), g = mats.metal(gold), V = [[0, 0, 54], [12, 0, 0], [0, 0, -54], [-12, 0, 0], [0, 5, 0], [0, -5, 0]], F = [];
    for (const [i, j, m] of [[0, 1, A], [1, 2, B], [2, 3, B], [3, 0, A]]) for (const t of [4, 5]) { let v = [i, j, t], n = norm(cross(sub(V[j], V[i]), sub(V[t], V[i]))); const c1 = mid(mid(V[i], V[j], 0.5), V[t], 1 / 3); if (dot(n, c1) < 0) n = n.map(q => -q); const w = cross(sub(V[v[1]], V[v[0]]), sub(V[v[2]], V[v[0]])); if (dot(w, n) > 0) v = [v[0], v[2], v[1]]; F.push({ v, n, m }); }
    return join({ V, F }, move(lathe([[0, -6.5], [6, -6], [7.5, 0], [6, 6], [0, 6.5]], 14, g), {}));
  });
  const NEEDLED = (() => { const a = 0.66, y = [0, 0, -1], z = [sin(a), cos(a), 0], x = cross(y, z); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; })(); // as it lies on the key's face
  const yawTo = d => atan2(d[0], d[2]), pitchTo = d => -atan2(d[1], hypot(d[0], d[2]));
  // The needle at a place, pointing along d, with the light it trails.
  function needle(items, c, front, P, at, d, s, B, a = 1) {
    if (a <= 0) return; const R = turn(pitchTo(d), yawTo(d), 0);
    items.push({ d: depthKey(P, at) - 14 * s, draw: () => { lay(c, () => spot(c, P, at, 120 * s, teal, 0.5 * a)); for (const f of faces(c, P, needleMesh(), { at, R, scale: s }, null, { beams: B, alpha: a }).sort((p, q) => q.d - p.d)) f.draw(); const tip = add(at, norm(d), 52 * s); lay(front, () => { spot(front, P, tip, 46 * s, '#c8fffb', 0.75 * a); }); } });
  }

  // A flash on the bevel travels with the fins rather than the screen.
  // In profile only the solid is visible. Keep the engraving off the edge.
  function gilt(c, P, at, R, scale, a) {
    const eye = norm(sub(P.pos, at)), normal = app(R, [0, 0, -1]);
    const facing = dot(normal, eye), side = facing > 0 ? 1 : -1;
    const alpha = a * rise(abs(facing), 0.18, 0.65);
    if (alpha < 0.02) return;
    const p = (x, y) => P.proj(add(at, app(R, [x, 35 - y, -3 * side]), scale));
    const m = p(0, 55), l = p(-52, 12), r = p(52, 12);
    if (!m || !l || !r || !p(0, 20)) return;
    const patch = (points, col) => {
      const q = points.map(([x, y]) => p(x, y));
      if (q.every(Boolean)) poly(c, q, col);
    };
    c.save(); c.globalAlpha *= alpha;
    for (const s of sides) {
      const [x, y] = s < 0 ? l : r;
      const shine1 = fade(c, x, y, m[0], m[1], '#fff7bf', '#ffcf3c', '#bd4c12', '#ffe97a', '#b72f0a');
      patch([[s * 49, 14], [s * 32, 17], [0, 49], [s * 6, 57]], shine1);
      patch([[s * 49, 14], [s * 32, 17], [s * 16, 34]], '#fffdd3ed');
      patch([[s * 43, 20], [s * 5, 56], [s * 8, 48]], '#993014ad');
      for (let i = 0; i < 5; i++) {
        const q = i * 4;
        patch([[s * (15 + q), 37 - q], [s * (17 + q), 35 - q], [s * (22 + q), 35 - q]], '#82400cce');
      }
    }
    patch([[0, 24], [0, 48], [-3, 46]], '#fff8bc');
    patch([[0, 24], [3, 46], [0, 48]], '#a5450c');
    patch([[-6, 44], [6, 44], [0, 56]], '#851922');
    patch([[-5, 45], [5, 45], [0, 54]], '#fa3f13');
    patch([[-5, 45], [2, 45], [0, 49]], '#fff297');
    c.restore();
  }
  // The two locks have the same recessed compass dial. The larger,
  // submerged one is oxidised and the smaller one still holds its gold.
  function dial(c, x, y, r, wet) {
    c.save(); c.translate(x, y); c.scale(r / 256, r / 256);
    const dark = wet ? '#092938' : '#2d1624', patina = wet ? '#208184' : '#633624';
    const bronze = fade(c, -180, -202, 164, 210, '#65372b', '#ffdd83', '#a96229', '#fff3aa', '#65321f');
    disc(c, 0, 0, 263, '#090d18');
    disc(c, 0, 0, 254, fade(c, 0, -250, 0, 250, patina, dark, '#122731', patina));
    for (const [rad, w] of [[254, 9], [242, 2], [203, 6], [191, 2], [152, 7], [143, 2]]) ring2(c, 0, 0, rad, bronze, w);
    for (let i = 0; i < 48; i++) {
      c.rotate(tau / 48);
      box(c, -2, -239, 4, i % 2 ? 12 : 26, leaf);
      if (!(i % 4)) {
        poly(c, [[-10, -227], [0, -242], [10, -227], [0, -210]], jade, leaf, 2.3);
        sign2(c, 0, -175, 12, i / 4, '#030919', '#ffca73');
      }
    }
    for (let j = 0; j < 16; j++) {
      c.rotate(tau / 16);
      poly(c, [[0, -136], [16, -92], [0, -55], [-16, -92]], '#081a24', '#ffce764f', 2);
      poly(c, [[0, -136], [16, -92], [0, -55]], '#75e4dfa5');
    }
    ring2(c, 0, 0, 106, '#ffdf936c', 1.8);
    disc(c, 0, 0, 64, dark); ring2(c, 0, 0, 64, bronze, 2);
    c.restore();
  }
  function dressedStone(c, w, h, cols, rows, seed) {
    const dx = w / cols, dy = h / rows;
    c.save();
    for (let j = 0; j < rows; j++) for (let i = -1; i < cols; i++) {
      const x = (i + (j % 2) * 0.5) * dx, y = j * dy, k = seed + 113 * j + 17 * i;
      const shape = [[x, y + 3], [x + 3, y], [x + dx - 2, y], [x + dx, y + 5],
        [x + dx - 4, y + dy - 3], [x + 5, y + dy - 1], [x + 1, y + dy - 6]];
      poly(c, shape, fade(c, x, y, x + dx * 0.4, y + dy, '#ffcf8244', '#b5682b09', '#16112770'), '#140e1c6b', 2.5);
      line(c, shape.slice(0, 3), '#ffde9e88', 2.1);
      if (noise(k) < 0.64) {
        const a = x + dx * 0.72 * noise(k + 31);
        line(c, [[a, y], [a + 5, y + dy * 0.17], [a + 2, y + dy * 0.25], [a + 10, y + dy * 0.49]], '#170f2285', 1.5);
      }
      for (let m = 0; m < 21; m++) {
        const a = x + noise(k + m) * dx, b = y + noise(31 * m + k) * dy;
        box(c, a, b, 1 + noise(k + 11 * m) * dx * 0.19, 1.7, m % 2 ? '#2a162039' : '#ffeac036');
      }
    }
    c.restore();
  }
  const band = study(512, 128, (c, w, h) => {
    box(c, 0, 0, w, h, fade(c, 0, 0, 0, h, '#fbd693ac', '#133443ca', '#0829329a', '#45212add'));
    for (const y of [4, 16, 104, 118]) box(c, 0, y, w, 4, '#e6a446dc');
    for (let i = 0; i < 6; i++) {
      const x = (i + 0.5) * w / 6;
      sign2(c, x, 60, 23, i, '#210f20', '#ffdd8cec');
      poly(c, [[x + 36, 60], [x + 42, 41], [x + 48, 60], [x + 42, 79]], teal, leaf, 2);
    }
  });
  const tile = study(224, 224, (c, w, h) => {
    dressedStone(c, w, h, 1, 1, 6);
    for (const d of [7, 14]) {
      c.strokeStyle = d === 7 ? '#4a211d' : '#e6aa5b'; c.lineWidth = 4;
      c.strokeRect(d, d, w - 2 * d, h - 2 * d);
    }
    disc(c, 112, 112, 80, '#192732ac');
    rose(c, 112, 112, 79, '#c0813b', '#ffdf88', teal);
  });

  // ---- The crown fins, part 27, about their own middle (robot units). ----
  const CROWNY = 500, CROWNZ = -18;
  const crownMesh = lazy(() => move(robot([27]), { at: [0, -CROWNY, -CROWNZ] })), crownBits = lazy(() => solidsOf(crownMesh())), crownL = lamps({ sun: { dir: [0, 1, 0], col: '#fff2d8', power: 0.95 }, sky: '#ffe9bf', ground: '#7a4a24', amb: 0.62, rim: '#fff6d8' }), looks = lazy(() => robotLook()), goldLook = lazy(() => robotLook({ gold: mats.metal('#ffcb52', { metal: 0.3, emit: 0.16, spec: 1.1 }), red: mats.paint('#e8402c', { emit: 0.25 }) }));
  function crown(items, c, front, P, at, R, s, B, shine1 = 0.5, a = 1) {
    items.push({ d: depthKey(P, at) - 20 * s, draw: () => { lay(c, () => { spot(c, P, at, 170 * s, gold, 0.42 * shine1 * a); spot(c, P, at, 80 * s, '#fff0b8', 0.4 * shine1 * a); }); crownL.sun.dir = norm(add(norm(sub(P.pos, at)), [-0.5, 0.75, 0])); const own = beams(crownL, P.pos), ahead = dot(app(R, [0, 0, -1]), sub(P.pos, at)) > 0, bits = crownBits(); void B; for (const M of ahead ? bits : [...bits].reverse()) sorted(c, P, M, { at, R, scale: s }, null, { beams: own, look: goldLook(), alpha: a });
      gilt(c, P, at, R, s, a);
    } });
  }
  // Sparks the crown leaves where it has been: wayAt(t) is its place, t the time now.
  function wake(c, P, wayAt, t, s = 1, n = 70, col = '#ffd87a') {
    lay(c, () => { c.beginPath(); const q2 = []; for (let i = 0; i < n; i++) { const k = floor(t * 34) - i, age = t - k / 34; if (k < 0) break; const p = wayAt(k / 34), q = P.proj([p[0] + (noise(k * 3.1) - 0.5) * (30 + 60 * age) * s, p[1] + ((noise(k * 5.3) - 0.5) * 26 - 26 * age * age) * s, p[2] + (noise(k * 7.7) - 0.5) * 30 * s]); if (!q) continue; const r = min(9, (3.2 - 1.4 * age) * s * P.f / q[2]); if (r <= 0.2) continue; c.globalAlpha = max(0, 1 - age / 2); disc(c, q[0], q[1], r, col); if (i % 6 === 0) q2.push([q, r]); } for (const [q, r] of q2) glow(c, q[0], q[1], r * 6, col, 0.3); });
  }

  // ---- The Hazard Level: brass number drums that roll over, one plate at the top of the stage. ----
  const LEVELS = [[17, 0], [22, 48], [30, 130], [ACT2, 150], [ACT2 + 12, 240], [ACT2 + 22, 330], [ACT2 + 44, 480], [ACT2 + 59, 610], [ACT2 + 73, 760], [ACT3, 870], [ACT3 + 6, 960], [ACT3 + 10.4, 999]];
  function levelAt(T) { let i = 0; if (T <= LEVELS[0][0]) return 0; while (i < LEVELS.length - 2 && T > LEVELS[i + 1][0]) i++; const [a, p] = LEVELS[i], [b, q] = LEVELS[i + 1]; return lerp(p, q, rise(T, a, b)); }
  function drums(c, x, y, s, T, a) {
    if (a <= 0.01) return; const extra = rise(T, OVER, OVER + 1.6), lv = T > OVER + 1.4 ? 999 + 8002 * rise(T, OVER + 1.4, OVER + 7) : levelAt(T), n = 3 + extra, W1 = 46, wide = 64 + n * W1, hotness = round(clamp(lv / 999, 0, 1) * 10) / 10, col = tint('#ffd98a', hot, hotness * 0.85), done = rise(T, CALM, CALM + 1.4);
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    glow(c, 0, 10, wide * 0.9, done ? teal : col, 0.16 + 0.12 * hotness);
    const R1 = (l, t, w, h, r) => { c.beginPath(); c.moveTo(l + r, t); c.arcTo(l + w, t, l + w, t + h, r); c.arcTo(l + w, t + h, l, t + h, r); c.arcTo(l, t + h, l, t, r); c.arcTo(l, t, l + w, t, r); c.closePath(); };
    R1(-wide / 2, -52, wide, 112, 16); c.fillStyle = fade(c, 0, -52, 0, 60, '#e2b05e', '#9a6428', '#4a2a10'); c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#ffe2a0'; c.stroke();
    R1(-wide / 2 + 5, -47, wide - 10, 101, 11);
    c.strokeStyle = '#562919'; c.lineWidth = 2; c.stroke();
    R1(-wide / 2 + 22, -41, wide - 44, 26, 6);
    c.fillStyle = fade(c, 0, -41, 0, -15, '#081723', '#226163', '#103139'); c.fill();
    c.strokeStyle = leaf; c.lineWidth = 1.4; c.stroke();
    for (const i of sides) {
      for (let j = 0; j < 7; j++) box(c, i * (wide / 2 - 13) - 3, j * 7 - 17, 6, 2, '#422025');
    }
    for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { disc(c, i * (wide / 2 - 13), 4 + j * 43, 4.4, '#3a200c'); disc(c, i * (wide / 2 - 13) - 0.8, 3 + j * 43, 3.2, '#f6d896'); }
    label(c, 0, -27, 'HAZARD LEVEL', 19, '#ffeba4', 800);
    const digits = max(3, ceil(n - 0.01));
    for (let k = 0; k < digits; k++) { // k = 0 is the last figure
      const open = k < 3 ? 1 : extra, cx = (n - 1) / 2 * W1 - k * W1, v = lv / pow(10, k), whole = floor(v), carry = k === 0 ? v - whole : max(0, (lv % pow(10, k)) - (pow(10, k) - 1)), f = ease(clamp(carry, 0, 1));
      c.save(); R1(cx - 20, -12, 40 * open + 0.01, 60, 6); c.clip(); c.fillStyle = fade(c, 0, -12, 0, 48, '#050607', '#2b2f33', '#050607'); c.fillRect(cx - 22, -14, 44, 64);
      for (const j of [0, 1]) { const yy = 18 + (j - f) * 52; c.save(); c.translate(cx, yy); c.scale(1, max(0.2, 1 - abs(j - f) * 0.5)); label(c, 0, 16, String((whole + j) % 10), 46, done > 0 ? tint(col, '#8ff0ea', round(done * 10) / 10) : col, 800); c.restore(); }
      c.fillStyle = fade(c, 0, -12, 0, 48, 'rgba(0,0,0,.65)', 'rgba(0,0,0,0)', 'rgba(0,0,0,.65)'); c.fillRect(cx - 22, -14, 44, 64); c.restore();
      R1(cx - 20, -12, 40 * open + 0.01, 60, 6); c.lineWidth = 2; c.strokeStyle = '#3a200c'; c.stroke();
    }
    c.restore();
  }
  const OVER = ACT3 + 11, CALM = 179;
  // ---- The old map. x runs across it, z up it (away from us), its sheet lies at y = 0 and its land stands up out of it.
  // It comes out of a brass case at its near edge; its far edge stays rolled until the last shot. ----
  const MX = 460, ZN = -700, ZROLL = 600, ZF = 1240, CASE = [0, 34, -748], HOLE = CASE[1] + 40, KS = 0.62, SPOT = [40, 330];
  const KEYIN = [1.0, 5.0], LOCK1 = 5.0, TWIST = [5.5, 6.7], UNROLL = [7.0, 13.2], LEAVE = [13.4, 16], WAVE0 = 16, WAVE = [16, 25.5], DROP = 35.2;
  const isles = [[-120, 40, 95], [150, -110, 62], [-40, 180, 34], [235, 215, 74], [-215, 470, 88], [130, 470, 40], [60, 60, 26]];
  function land(x, z) { // above 0 is land
    const n = fbm(x / 150 + 9, z / 150 + 5, 4) - 0.5;
    let e = max((-395 + 55 * sin(x / 110) - z) / 210, (-265 + 60 * sin(z / 95) - x) / 180 - max(0, (z - 260) / 170), (x - 315 + 60 * sin(z / 120 + 1)) / 190 - max(0, (z - 90) / 130));
    for (const [a, b, r] of isles) e = max(e, (1 - hypot(x - a, z - b) / r) * r / 95);
    return z > ZROLL - 20 ? -1 : e + n * 0.95 - 0.06;
  }
  const height = (x, z) => { const e = land(x, z); if (e <= 0) return 0; const r = 1 - abs(2 * fbm(x / 74 + 40, z / 74 + 12, 4) - 1); return (6 + pow(e, 1.25) * 96 * (0.35 + 1.25 * r * r)) * min(1, (MX - abs(x)) / 50) * min(1, (z - ZN + 14) / 40); };
  // A translucent wash sampled from the very same relief as the 3D islands.
  // Keep the uncharted leaf free of coastlines, even on the last unroll.
  function soundings(c) {
    const w = MX * 2, h = ZROLL - ZN, px = lite ? 6 : 4;
    const wash = texture(ceil(w / px), ceil(h / px), (g, n, m) => {
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
        const x = (i + 0.5) * w / n - MX, z = (j + 0.5) * h / m + ZN;
        const e = land(x, z), r = noise(i * 31 + j);
        const k = clamp(0.49 + 0.44 * sin(e * 11) + r * 0.07, 0, 1);
        const col = e > 0 ? tint('#f6cc7e', '#9a6034', clamp(e * 0.72 + r * 0.23, 0, 1))
          : e > -0.12 ? '#f6e6af' : e > -0.45 ? tint('#64b6a1', '#aad7b2', k) : tint('#286681', '#51918a', k);
        box(g, i, j, 1, 1, col);
      }
    });
    c.save(); c.globalAlpha = 0.78; c.drawImage(wash, -MX, ZN, w, h);
    for (let i = 0; i < 920; i++) {
      const x = (noise(i * 7) - 0.5) * (w - 90), z = ZN + 35 + noise(i * 13) * (h - 70);
      if (land(x, z) > -0.17) continue;
      c.beginPath(); c.moveTo(x - 10, z);
      for (let j = -1; j <= 1; j++) c.quadraticCurveTo(x + j * 7, z + 5, x + j * 7 + 4, z);
      c.strokeStyle = i % 3 ? '#ffe9b477' : '#103440a8'; c.lineWidth = 1.2; c.stroke();
    }
    for (let x = -400; x <= 400; x += 100) line(c, [[x, ZN], [x, ZROLL]], '#56241676', 0.95);
    for (let z = ZN; z <= ZROLL; z += 100) line(c, [[-MX, z], [MX, z]], '#56241676', 0.95);
    c.restore();
  }
  function margins(c) {
    for (let i = 0; i < 4; i++) {
      const z = ZN + (i + 1) * 381;
      box(c, -MX, z - 10, 2 * MX, 25, fade(c, 0, z - 10, 0, z + 15, '#33101900', '#64251a42', '#fffad345', '#fffbd000'));
      box(c, -MX, z, MX * 2, 1, '#49221657');
    }
    for (const s of sides) {
      const x = s * (MX - 19);
      for (let z = ZN + 22; z < ZF - 22; z += 20)
        box(c, x - 4, z, 8, 10, '#582825');
      box(c, x - 14, ZN + 20, 28, ZF - ZN - 40,
        fade(c, x - 14, 0, x + 14, 0, '#33131300', '#70321562', '#33131300'));
    }
    for (let x = -MX + 24; x < MX - 24; x += 20)
      for (const z of [ZN + 19, ZF - 19]) box(c, x, z - 4, 10, 8, '#582825');
    for (let i = 0; i < 110; i++) {
      const x = (noise(i * 3) - 0.5) * MX * 2, z = ZN + noise(i + 19) * (ZF - ZN);
      glow(c, x, z, 10 + 80 * noise(i + 23), '#a44816', 0.16);
    }
    rose(c, -250, 250, 83, '#5c291e', '#fce5ac', '#b8291b');
    rose(c, 305, -488, 105, '#642c20', '#ffe3a3', '#167472');
    ring2(c, ...SPOT, 39, '#fff3bc', 2);
    for (let j = 0; j < 32; j++) {
      const a = j * tau / 32, p = r => [SPOT[0] + cos(a) * r, SPOT[1] + sin(a) * r];
      line(c, [p(41), p(j % 4 ? 44 : 50)], '#952921', 2.3);
    }
  }
  // The back of the chart is visible at the horizon. Narrow gold rules
  // wrap the actual spool and the seam moves with the original roll.
  function spool(c, P, at, r, spin) {
    if (r < 2 || P.view(at)[2] < 50) return;
    const a = atan2(P.pos[1] - at[1], at[2] - P.pos[2]);
    const pos = (x, t) => [x, at[1] + sin(t) * r, at[2] - cos(t) * r];
    const arc = (x, y, col) => {
      const q = Array.from({length: 11}, (_, i) => a - 1.48 + 2.96 * i / 10);
      face(c, P, [...q.map(t => pos(x, t)), ...q.reverse().map(t => pos(y, t))], col);
    };
    for (const x of [-430, -323, 323, 430]) {
      arc(x - 9, x + 9, '#71351b95'); arc(x - 5, x + 5, '#1c4749ba'); arc(x - 6, x - 4, '#fff1a9ba');
    }
    for (let i = 0; i < 32; i++) {
      const t = spin + i * tau / 32;
      if (cos(t - a) > 0.16)
        seg(c, P, pos(-MX, t), pos(MX, t), i % 8 ? '#57281323' : '#793e284e', i % 8 ? 0.85 : 2);
    }
  }

  // The sheet as it was drawn: brown ink on old paper, soundings, a rose, a ring round the spot.
  const PXM = lite ? 0.8 : 1.25;
  const chart = lazy(() => texture(round(2 * MX * PXM), round((ZF - ZN) * PXM), (c, w, h) => {
    grain.paper('#e6d2a4', 3, 1)(c, w, h); c.save(); c.scale(PXM, PXM); c.translate(MX, ZF); c.scale(1, -1); const ink = '#5a3518', S = 9;
    c.fillStyle = 'rgba(120,150,130,.20)'; c.fillRect(-MX, ZN, 2 * MX, ZROLL - ZN);
    soundings(c);
    const cut = (a, b) => a / (a - b);
    c.beginPath(); const hatch = [];
    for (let z = ZN; z < ZROLL - 30; z += S) for (let x = -MX; x < MX; x += S) { const a = land(x, z), b = land(x + S, z), d = land(x, z + S), e = land(x + S, z + S), p = []; if ((a > 0) !== (b > 0)) p.push([x + S * cut(a, b), z]); if ((d > 0) !== (e > 0)) p.push([x + S * cut(d, e), z + S]); if ((a > 0) !== (d > 0)) p.push([x, z + S * cut(a, d)]); if ((b > 0) !== (e > 0)) p.push([x + S, z + S * cut(b, e)]); if (p.length > 1) { c.moveTo(...p[0]); c.lineTo(...p[1]); hatch.push(p[0]); } }
    c.lineCap = 'round'; c.lineWidth = 2.6; c.strokeStyle = ink; c.stroke();
    c.beginPath(); for (const p of hatch) { c.moveTo(p[0] - 6, p[1]); c.lineTo(p[0] - 15 - 6 * noise(p[0]), p[1]); } c.lineWidth = 0.8; c.strokeStyle = 'rgba(90,53,24,.55)'; c.stroke();
    for (let i = 0; i < 900; i++) { const x = -MX + 2 * MX * noise(i * 2.1), z = ZN + (ZROLL - ZN) * noise(i * 3.7), h1 = height(x, z); if (h1 > 46) { const s = min(26, h1 * 0.22); poly(c, [[x - s * 0.7, z - s * 0.4], [x, z + s], [x + s * 0.7, z - s * 0.4]], '#e0c894', ink, 1.6); c.beginPath(); for (let k = 0; k < 3; k++) { c.moveTo(x + s * 0.12 * k, z + s * (0.8 - 0.25 * k)); c.lineTo(x + s * (0.2 + 0.14 * k), z - s * 0.3); } c.lineWidth = 0.9; c.stroke(); } else if (h1 > 9 && i % 2) { disc(c, x, z + 4, 4, 'rgba(110,120,60,.55)'); line(c, [[x, z], [x, z - 5]], ink, 1); } else if (h1 === 0 && land(x, z) < -0.35 && i % 3 === 0) { c.beginPath(); c.moveTo(x - 9, z); c.quadraticCurveTo(x - 4, z + 5, x, z); c.quadraticCurveTo(x + 4, z + 5, x + 9, z); c.lineWidth = 1; c.strokeStyle = 'rgba(70,90,90,.6)'; c.stroke(); c.strokeStyle = ink; } }
    c.lineWidth = 0.8; c.strokeStyle = 'rgba(110,60,24,.35)'; for (let i = 0; i < 16; i++) { const a = i * tau / 16; line(c, [[-250, 250], [-250 + cos(a) * 1500, 250 + sin(a) * 1500]], 'rgba(110,60,24,.22)', 0.9); }
    margins(c);
    for (const r of [26, 34]) ring2(c, SPOT[0], SPOT[1], r, '#a8301c', 3); for (const s of sides) line(c, [[SPOT[0] - 13, SPOT[1] - 13 * s], [SPOT[0] + 13, SPOT[1] + 13 * s]], '#a8301c', 5);
    for (const [m, l] of [[14, 4], [24, 1.2]]) { c.strokeStyle = ink; c.lineWidth = l; c.strokeRect(-MX + m, ZN + m, 2 * MX - 2 * m, ZF - ZN - 2 * m); }
    c.restore();
  }));
  function ring2(c, x, y, r, col, w) { c.beginPath(); c.arc(x, y, r, 0, tau); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
  // The land in squares, each with the moment the wave of light reaches it, its colour and its trees.
  const G = 21, cells = lazy(() => {
    const nx = ceil(2 * MX / G), nz = ceil((ZROLL - 40 - ZN) / G), H = [], out = [], at = (i, j) => [-MX + i * 2 * MX / nx, ZN + j * G];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) H.push(height(...at(i, j)));
    for (let j = nz - 1; j >= 0; j--) { const row = []; for (let i = 0; i < nx; i++) { const k = j * (nx + 1) + i, hs = [H[k], H[k + 1], H[k + nx + 2], H[k + nx + 1]]; if (max(...hs) <= 0) continue;
      const v = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b], q) => { const p = at(a, b); return [p[0], hs[q], p[1]]; }), top = max(...hs), n = noise(i * 7.1 + j * 3.3), steep = top - min(...hs);
      const col = top < 11 ? tint('#e2c78a', '#c9b070', n) : top < 78 && steep < 40 ? tint('#4f7d34', '#2f5c2c', clamp(top / 70 + 0.3 * n, 0, 1)) : top < 128 ? tint('#8a6b4c', '#6c5240', n) : tint('#f2efe6', '#b7aa9c', n * 0.6);
      row.push({ v, m: mats.matte(col), key: lin2(col), x: v[0][0] + G / 2, z: v[0][2] + G / 2, h: hs, far: 0, trees: top > 12 && top < 80 && steep < 34 ? [0, 1, 2].map(q => [0.15 + 0.7 * noise(i * 3 + j * 5 + q), 0.15 + 0.7 * noise(i * 11 + j * 2 + q), 3.2 + 3 * noise(i + j * 9 + q)]) : null }); }
      row.sort((a, b) => abs(b.x) - abs(a.x)); out.push(row); }
    return out;
  });
  const lin2 = col => mats.matte(col).c, PAPER = lin2('#e6d2a4');
  const waveAt = T => 1500 * phase(T, WAVE[0], WAVE[1]) ** 1.25; // how far the wave has run from the key
  const reached = (x, z, T) => { const d = hypot(x, z - CASE[2]); return T >= WAVE[1] ? 1 : ease(clamp((waveAt(T) - d) / 170, 0, 1)); };
  function terrain(c, P, T, B, back = null) { // back(x, z): 0 to 1, how much of it has gone back to paper
    const y0 = P.pos[1];
    for (const row of cells()) for (const q of row) {
      let u = reached(q.x, q.z, T); if (back) u *= 1 - back(q.x, q.z); if (u <= 0.002) continue;
      const m0 = P.view([q.x, 0, q.z]); if (m0[2] < -G || abs(m0[0]) > max(40, m0[2]) * 1.6 + 60) continue;
      const pop = u < 1 ? u + 0.22 * sin(u * PI) * u : 1, V = q.v.map(p => [p[0], p[1] * pop + 0.4, p[2]]), vs = V.map(P.view); if (vs.some(v => v[2] <= P.near)) continue; const s = vs.map(P.screen); if (area(s) >= 0) continue;
      const n = norm(cross(sub(V[3], V[0]), sub(V[1], V[0]))), nn = n[1] < 0 ? n.map(v => -v) : n, w = min(1, u * 1.3), mm = u < 1 ? { ...q.m, c: mid(PAPER, q.key, w) } : q.m;
      const A = -area(s); if (A < 5) { poly(c, s, css(shine(mm, nn, V[0], B))); continue; }
      fillLit(c, s, V.map(p => shine(mm, nn, p, B)));
      if (q.trees && u > 0.6 && A > 60) { const k = P.f / m0[2]; for (const [a, b, r0] of q.trees) { const p = P.proj(add(mid(mid(V[0], V[1], a), mid(V[3], V[2], a), b), UP, r0 * 0.7 * u)), r = r0 * k * (u - 0.6) * 2.5; if (!p || r < 0.8) continue; const k1 = shine(TREE, [-0.5, 0.75, -0.4], V[0], B), k2 = shine(TREE, [0.5, 0, 0.5], V[0], B); if (r < 2) { disc(c, p[0], p[1], r, css(k2)); continue; }
        const [x, y] = p;
        poly(c, [[x - r, y + r * 0.7], [x - r * 0.06, y - r * 1.4], [x + r, y + r], [x, y + r * 1.2]], css(k2));
        poly(c, [[x - r, y + r * 0.7], [x - r * 0.06, y - r * 1.4], [x, y + r * 0.7]], css(k1));
        if (r > 4) line(c, [[x - 0.7 * r, y + r * 0.1], [x, y - r * 1.33]], '#ecdb86a3', r * 0.13); } }
    }
  }
  const TREE = mats.matte('#368353');
  // ---- Water: a net thrown from the eye onto the level sea, so it is as fine near as far. Its swell comes from a sum of
  // waves, and what is too small to see goes flat. ----
  const WAVES = [[0.021, 0.8, 0.5, 1.6], [0.034, -0.4, 0.9, 1.2], [0.062, 0.95, -0.2, 0.75], [0.11, 0.3, 0.95, 0.42], [0.21, -0.8, 0.5, 0.24], [0.4, 0.6, 0.8, 0.13], [0.8, -0.3, -0.95, 0.07]].map(([k, x, z, a]) => [k, x / hypot(x, z), z / hypot(x, z), a]);
  function water(c, P, T, X, Y, o = {}) { // o: { y, k (how big its waves are), sun (direction), deep, shoal, sky, glint, far, calm, paper(x, z) }
    const y = o.y || 0, k0 = o.k || 1, cols = max(34, round(66 * X / 700)), ys = [], hy = P.horizon ?? 0, top = max(-Y * 1.12, -P.f * Math.tan(P.pitch) * -1 + 2, -1e5), far = o.far || 6000;
    const hz = -P.f * Math.tan(-P.pitch) , y0 = max(-Y * 1.12, hz + 1.5); void hy; void top; const y1 = Y * 1.12; if (y0 >= y1) return;
    const N = o.rows || 56; for (let j = 0; j <= N; j++) { const u = j / N; ys.push(lerp(y0, y1, y0 > -Y * 1.1 ? pow(u, 1.75) : u)); }
    const sun = norm(o.sun || [0.3, 0.35, 1]), DP = o.deep || [0.012, 0.09, 0.12], SH = o.shoal || [0.09, 0.42, 0.4], SK = o.sky || [0.75, 0.55, 0.42], GL = o.glint || [1, 0.8, 0.5], X1 = X * 1.12, grid = [];
    for (let j = 0; j <= N; j++) { const row = []; for (let i = 0; i <= cols; i++) { const sx = -X1 + 2 * X1 * i / cols, p = under(P, sx, ys[j], y, far); if (!p) { row.push(null); continue; }
      const D = hypot(p[0] - P.pos[0], p[1] - P.pos[1], p[2] - P.pos[2]), fine = 14 * D / P.f / max(0.12, abs(P.pos[1] - y) / D); let gx = 0, gz = 0, hh = 0;
      for (const [w, dx, dz, a] of WAVES) { const kk = w / k0, fadeA = clamp(1.5 - fine * kk * 0.42, 0, 1); if (fadeA <= 0) continue; const ph = (dx * p[0] + dz * p[2]) * kk + T * sqrt(kk) * 7.5 * (o.pace || 1), am = a * fadeA * (o.calm ?? 1); gx += dx * am * cos(ph) * w * 13; gz += dz * am * cos(ph) * w * 13; hh += am * sin(ph); }
      const n = norm([-gx, 1, -gz]), v = [(P.pos[0] - p[0]) / D, (P.pos[1] - p[1]) / D, (P.pos[2] - p[2]) / D], nv = max(0, dot(n, v)), F = 0.03 + 0.97 * pow(1 - nv, 4.2), hx = norm([sun[0] + v[0], sun[1] + v[1], sun[2] + v[2]]), sp = pow(max(0, dot(n, hx)), 40) * 0.42 + pow(max(0, dot(n, hx)), 12) * 0.12;
      const e = o.shore ? clamp(1 + land(p[0], p[2]) * 2.4, 0, 1) : 0, foam = o.shore && e > 0.86 ? (e - 0.86) * 4.2 * (0.6 + 0.4 * sin(T * 1.6 + p[0] * 0.06 + p[2] * 0.05)) : max(0, hh - 1.75) * 0.25, K = [0, 1, 2].map(q => { const body = lerp(DP[q], SH[q], clamp(e * e * 0.9 + 0.09 * hh, 0, 1)); return sqrt(clamp(lerp(body, SK[q] * SK[q], F * 0.8) + GL[q] * sp + foam * 0.7, 0, 1)); });
      const hzA = o.haze ? clamp((D - o.haze[1]) / (o.haze[2] - o.haze[1]), 0, 1) : 0; if (hzA > 0) for (let q = 0; q < 3; q++) K[q] = lerp(K[q], o.haze[0][q], hzA);
      row.push([sx, ys[j], K]); } grid.push(row); }
    for (let j = 0; j < N; j++) for (let i = 0; i < cols; i++) { const q = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]]; if (q.some(a => !a)) continue; fillLit(c, q, q.map(a => a[2])); }
    ripples(c, grid, N, cols, T, o.shore);
    lay(c, () => { const az = atan2(sun[0], sun[2]) - P.yaw; c.beginPath(); for (let i = 0; i < 420; i++) { const tw = sin(T * (1.2 + 1.6 * noise(i + 3)) + i * 2.4); if (tw < 0.35) continue; const u = noise(i * 1.7), sy = lerp(y0, y1, u * u * 0.9 + 0.01), sx = P.f * Math.tan(clamp(az, -1.2, 1.2)) * (1 - u * 0.7) + (noise(i * 2.9) - 0.5) * (260 + 900 * u), w = (1.5 + 9 * u) * (tw - 0.3); c.moveTo(sx - w, sy); c.lineTo(sx + w, sy); } c.lineWidth = 1.7; c.strokeStyle = rgba(o.spark || '#ffe6b4', 0.62 * (o.sparkle ?? 1)); c.stroke(); });
  }
  // The outline of part of the sheet on screen (from z0 to z1), cut at the eye, to paint inside.
  const sheetPath = (c, P, z0, z1, x = MX) => trace(c, P, [[-x, 0, z0], [x, 0, z0], [x, 0, z1], [-x, 0, z1]]);
  const wavePath = (c, P, r, n = 72) => trace(c, P, Array.from({ length: n }, (_, i) => { const a = i * tau / n; return [sin(a) * r, 0, CASE[2] + cos(a) * r]; }));

  // The rolled part: a fat cylinder of paper with the picture's back on it, a dark spiral at each end and turned wooden knobs.
  const rollMesh = lazy(() => join(lathe([[1, -MX], [1, -MX * 0.5], [1, 0], [1, MX * 0.5], [1, MX]], 26, u => u > 0.93 ? mats.matte('#a98a58') : mats.matte(floor(u * 13) % 2 ? '#e0c78f' : '#d8bd83'))));
  const knob = lazy(() => lathe([[0, 0], [7, 0], [9, 5], [6, 10], [12, 16], [15, 25], [11, 35], [0, 39]], 14, mats.paint('#6b2f1c', { spec: 0.9 })));
  function roll(items, c, P, z, r, turn1, B) {
    if (r < 1) return; const at = [0, r, z + r * 0.4], R = mul(turn(0, 0, PI / 2), turn(0, turn1, 0)), M = rollMesh(), S = { V: M.V.map(v => [v[0] * r, v[1], v[2] * r]), F: M.F };
    items.push({ d: depthKey(P, at), draw: () => { for (const f of faces(c, P, S, { at, R }, null, { beams: B }).sort((p, q) => q.d - p.d)) f.draw();
      spool(c, P, at, r, turn1);
      for (const s of sides) { const pts = []; for (let k = 0; k <= 70; k++) { const a = -k * 0.36 * s + turn1, q = r * (1 - k / 74); pts.push([s * MX, at[1] + sin(a) * q, at[2] + cos(a) * q]); } if (sign(P.pos[0] - s * MX) === s) { const e = pts.slice(0, 18).map(P.proj); if (e.every(Boolean)) poly(c, e, '#a88a58'); const l = pts.map(P.proj).filter(Boolean); line(c, l, '#6a4a22', 1.4); }
        for (const f of faces(c, P, knob(), { at: [s * MX, at[1], at[2]], R: turn(0, 0, -s * PI / 2), scale: 0.9 }, null, { beams: B }).sort((p, q) => q.d - p.d)) f.draw(); } } });
  }
  // The brass case the map lives in, with the lock on top of it. lid opens its lip.
  const caseMesh = lazy(() => { const b = mats.metal('#b8813a', { metal: 0.6 }), d = mats.metal('#6a4420', { metal: 0.5 }), g = mats.metal('#e8bd62', { metal: 0.6 }), X = MX + 26, tubeX = (r, x0, x1, m, n = 28) => move(lathe([[0, x0], [r, x0], [r, x1], [0, x1]], n, m, { hard: true }), { turn: [0, 0, PI / 2] });
    return join(tubeX(34, -X, X, b), ...[-X - 14, -X * 0.5 - 8, X * 0.5 - 8, X - 4].map(x => tubeX(38.5, x, x + 18, g)), ...[-0.75, -0.25, 0.25, 0.75].map(k => tubeX(35.2, X * k - 3, X * k + 3, d)),
      move(block(92, 20, 62, g, { bevel: 5 }), { at: [0, 26, 0] }), move(lathe([[0, 0], [27, 0], [27, 5], [23, 9], [17, 9], [17, 4], [0, 4]], 26, d), { at: [0, 45, 0] }), ...[[-36, -22], [36, -22], [-36, 22], [36, 22]].map(([x, z]) => move(ball(4, d, 8, 5), { at: [x, 46, z] }))); });

  // Where the season key is: it comes off the page, shows itself all round, goes down edge-on into the lock of the case and
  // is turned a quarter, which brings its face back to us.
  const DEEP = 226 * KS, keySeat = [CASE[0], HOLE + 12 - DEEP, CASE[2]];
  function keyPose(T, P, from) {
    const go = rise(T, KEYIN[0], KEYIN[1] - 1.1), down = rise(T, KEYIN[1] - 1.2, KEYIN[1]), twist = rise(T, ...TWIST), spin = -PI * 1.5 * rise(T, KEYIN[0] + 0.2, KEYIN[1] - 1.2) - PI / 2 * twist, over1 = [keySeat[0], keySeat[1] + DEEP + 30, keySeat[2]];
    if (go >= 1) return { at: mid(over1, keySeat, down), R: turn(0, spin, 0), s: KS };
    const s0 = from.w / 240, d = P.f * KS / s0, dir = P.screen ? null : null; void dir; const cy = cos(P.yaw), sy = sin(P.yaw), cp = cos(P.pitch), sp = sin(P.pitch), vx = from.x * d / P.f, vy = -from.y * d / P.f, y2 = vy * cp + d * sp, z1 = -vy * sp + d * cp, centre = [P.pos[0] + vx * cy + z1 * sy, P.pos[1] + y2, P.pos[2] - vx * sy + z1 * cy];
    const face0 = turn(-P.pitch * (1 - go), P.yaw * (1 - go) + spin, 0), at0 = add(centre, app(turn(-P.pitch, P.yaw, 0), UP), -272.5 * KS), p = mid(at0, over1, go); p[1] += 60 * sin(PI * go); return { at: p, R: face0, s: KS };
  }

  // ---- The map scene. drop lowers the whole sheet away under us. ----
  const mapLamps = lazy(() => lamps({ sun: { dir: [-0.62, 0.62, -0.28], col: '#ffe2b0', power: 0.95 }, sky: '#9fb4c8', ground: '#6a4a2c', amb: 0.36, rim: '#ffe6c0', points: [{ at: [0, 300, -1100], col: '#ffb060', power: 0.9, reach: 520 }, { at: [0, -9999, 0], col: '#ffcf70', power: 0.5, reach: 120 }] }));
  const rollZ = T => lerp(ZN - 20, ZROLL, rise(T, ...UNROLL)), rollR = z => 11 + 40 * sqrt(clamp((ZF - z) / (ZF - ZN), 0, 1));
  const guide = route([[LEAVE[0], [0, HOLE - DEEP + 421 * KS + 12, CASE[2] - 16]], [15, [0, 250, -720]], [17.5, [0, 220, -560]], [20.5, [40, 170, -330]], [23.5, [70, 120, -120]], [26.5, [20, 86, 60]], [29.5, [36, 60, 215]], [32, [SPOT[0], 46, SPOT[1] + 6]], [40, [SPOT[0], 46, SPOT[1] + 6]]]);
  const carried = route([[0, [150, 26, -640]], [17.4, [150, 26, -640]], [19.4, [90, 130, -560]], [21.5, [40, 150, -390]], [24.5, [60, 104, -170]], [27.5, [10, 66, 10]], [30.5, [30, 48, 150]], [33, [SPOT[0] - 4, 40, SPOT[1] - 62]], [40, [SPOT[0] - 4, 40, SPOT[1] - 62]]]);
  function mapScene(b, c, T, P, X, Y, o = {}) {
    const L = mapLamps(), items = [], sea = waveAt(T), zr = o.rollZ ?? rollZ(T), rr = rollR(zr), cr = o.crown === undefined ? carried(T) : o.crown; L.points[1].at = cr ? add(cr, UP, 10) : [0, -9999, 0]; L.points[0].power = 0.9 * (1 - rise(T, 18, 25)); const B = beams(L, P.pos);
    if (zr > ZN + 1) { // the sheet
      b.save(); sheetPath(b, P, ZN, zr); b.fillStyle = '#d9c08c'; b.fill(); b.clip(); const pic = chart(), rows = 11, H = ZF - ZN;
      for (let j = rows - 1; j >= 0; j--) { const z0 = ZN + H * j / rows, z1 = z0 + H / rows; if (z0 > zr) continue; for (const s of [-1, 0, 1]) { const x0 = (s - 0.5) * 2 * MX / 3, x1 = x0 + 2 * MX / 3, W4 = [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]]; pin(b, P, W4, pic, { nu: 5, nv: 5, part: [(x0 + MX) * PXM, (ZF - z1) * PXM, (x1 - x0) * PXM, (z1 - z0) * PXM], cols: W4.map(p => shine(WHITE1, UP, p, B)), soak: 0.8 }); } }
      const e = P.proj([0, 0, zr]); if (e) { c.save(); b.fillStyle = fade(b, 0, e[1] - 4, 0, e[1] + min(90, 90 * P.f / e[2]), 'rgba(50,26,8,.55)', 'rgba(50,26,8,0)'); b.fillRect(-X * 2, e[1] - 4, X * 4, 100 * P.f / e[2]); c.restore(); }
      if (sea > 30) { b.save(); if (o.pool) { trace(b, P, Array.from({ length: 48 }, (_, i) => [o.pool[0] + cos(i * tau / 48) * o.pool[2], 0, o.pool[1] + sin(i * tau / 48) * o.pool[2]])); } else wavePath(b, P, min(sea, 1480)); b.clip(); sheetPath(b, P, ZN + 4, o.pool ? zr - 4 : min(zr, ZROLL - 6), MX - 5); b.clip(); water(b, P, T, X, Y, { y: 0.3, k: 0.62, pace: 0.62, sun: [-0.62, 0.5, 0.7], sky: [1, 0.69, 0.38], deep: [0.006, 0.092, 0.16], shoal: [0.015, 0.61, 0.47], shore: true, far: 2600, ...o.water }); b.restore();
        if (sea < 1480) lay(b, () => { for (const [w, a] of [[26, 0.1], [12, 0.25], [4, 0.8]]) { b.save(); sheetPath(b, P, ZN, zr); b.clip(); wavePath(b, P, sea); b.lineWidth = w; b.strokeStyle = rgba('#bff8f0', a); b.stroke(); b.restore(); } }); }
      b.restore(); if (sea > 30) terrain(b, P, T, B, o.back); if (o.pool) lay(b, () => { const l = []; for (let i = 0; i <= 60; i++) { const q = P.proj([o.pool[0] + cos(i * tau / 60) * o.pool[2], 1, o.pool[1] + sin(i * tau / 60) * o.pool[2]]); if (q && q[2] > 60) l.push(q); } if (l.length > 40) { b.save(); sheetPath(b, P, ZN, zr); b.clip(); line(b, l, 'rgba(190,248,240,.22)', 12); line(b, l, 'rgba(230,255,250,.6)', 2.5); b.restore(); } });
    }
    // the ring on the water over the place
    const at = P.proj([SPOT[0], 1, SPOT[1]]), mark = o.ring ?? gate(T, 25, 27, DROP + 1, DROP + 2); if (at && mark > 0) lay(b, () => { for (let i = 0; i < 3; i++) { const u = frac(T * 0.28 + i / 3); ringOn(b, P, SPOT[0], SPOT[1], 16 + 90 * u, rgba('#ff8a5a', mark * (1 - u) * 0.8), 3, 1.5, 48); } spot(b, P, [SPOT[0], 2, SPOT[1]], 70, hot, 0.5 * mark); });
    if (T > UNROLL[0]) roll(items, b, P, zr, rr, (zr - ZN) / max(12, rr), B);
    const kz = CASE[2]; if (P.view([0, 40, kz])[2] > -200) items.push({ d: depthKey(P, [0, 30, kz]), draw: () => { for (const f of faces(b, P, caseMesh(), { at: CASE }, null, { beams: B }).sort((p, q) => q.d - p.d)) f.draw(); inlaidCase(b, P); const l1 = rise(T, TWIST[1] - 0.2, TWIST[1] + 0.4) * (1 - rise(T, 20, 24)); lay(b, () => spot(b, P, [0, HOLE + 6, kz], 90, '#ffd890', 0.7 * l1)); } });
    if (o.key) items.push({ d: depthKey(P, [0, 60, kz]) - 40, draw: () => { const k = o.key; b.save(); if (T > KEYIN[1] - 1.4) { const y = HOLE + 5; trace(b, P, [[-900, y, kz], [900, y, kz], [900, y + 900, kz], [-900, y + 900, kz]]); b.clip(); } drawKey(b, P, { ...k, needle: T < LEAVE[0] }, B); b.restore(); } });
    if (o.actor) o.actor(items);
    if (cr) { const up = rise(T, 17.4, 19.4), R = o.crownR || mul(turn(0, -0.25 + 0.25 * up, 0), turn(PI / 2 * 0.86 * (1 - up) , 0, 0.12 * sin(T * 1.1) * up)); if (up < 0.4 && !o.crownR) items.push({ d: depthKey(P, cr) + 30, draw: () => { shadow(b, P, crownMesh(), { at: cr, R, scale: 0.8 }, L, { level: 0.3, a: 0.4 * (1 - 2.5 * up) }); } }); crown(items, b, c, P, cr, R, o.crownS || 0.8, B, 0.3 + 0.7 * up); if (up > 0.1 && !o.crownR) wake(c, P, t => carried(t), T, 0.6); }
    if (T > LEAVE[0] && !o.still) { const g = guide(T), look = T < 15.4 ? [sin(T * 5) * (1 - phase(T, 13.4, 15.4)), 0, 1] : T > 32 ? [0.1 * sin(T * 3), 0, 1] : sub(guide(T + 0.4), g); needle(items, b, c, P, g, look, 0.42 + 0.3 * rise(T, 14, 16), B); }
    paint(items);
    if (sea > 300 && !o.still) for (let i = 0; i < 15; i++) { const x = [-330, -400, 370, 420, -300, 330, -380, 400, -250, 290, -420, 380, -340, 420, 340][i], z = -620 + i * 74, p = [x + 14 * T * 0.4 - 60, 120 + 60 * noise(i), z], q = P.proj(p); if (!q || q[2] < 90) continue; const a = reached(x, z, T - 1.5) * 0.6 * min(1, (q[2] - 90) / 160) * (o.clouds ?? 1); const r = (46 + 34 * noise(i + 4)) * P.f / q[2]; for (let k = 0; k < 6; k++) glow(c, q[0] + (k - 2.5) * r * 0.5, q[1] + r * 0.16 * (k % 2) - r * 0.3 * sin(k * 0.62), r * (0.75 + 0.35 * noise(i * 6 + k)), '#fff0dc', a * 0.62); }
  }
  const WHITE1 = mats.matte('#ffffff', { rim: 0 });
  // Narrow banks of cold cloud, backlit from the same spot on the
  // horizon as the reflection on the water. Move with the map lens.
  const sunrise = study(2048, 672, (c, w, h) => {
    box(c, 0, 0, w, h, fade(c, 0, 0, 0, h, '#142442', '#155683', '#6c9fb6', '#fba273', '#fff199'));
    for (let j = 0; j < 36; j++) {
      const x = noise(j + 74) * w, y = 155 + j * 13.6, len = 78 + 390 * noise(j + 47);
      const tall = (21 + noise(j) * 66) * (1 - j / 48);
      const outline = [];
      for (let i = 0; i <= 104; i++) {
        const u = i / 104, f = 0.68 + 0.25 * sin(u * 13 + j) + 0.07 * sin(u * 59) + 0.08 * noise(j * 172 + i);
        outline.push([x + len * (u - 0.5), y - tall * f * sin(PI * u) ** 1.2]);
      }
      c.globalAlpha = 0.33 + 0.5 * noise(j + 19);
      poly(c, outline, fade(c, x, y - tall, x, y, '#293451', '#675076', '#f88560', '#ffe1a0'));
      line(c, outline, '#ffe2aa9c', 1.4);
      for (let i = 0; i < 23; i++) {
        const u = noise(i + j * 31), a = x + len * (u - 0.5), b = y + noise(i * 7 + j) * 21, k = 16 + noise(i + 72) * 95;
        poly(c, [[a, b], [a + k, b - 2], [a + k * 0.32, b + 1.6]], i % 3 ? '#ffd7a38c' : '#90466283');
      }
    }
    c.globalAlpha = 1;
    glow(c, w / 2, h - 44, 392, '#ff8a39', 0.89);
    for (let i = 0; i < 60; i++) {
      const a = i * PI / 60, r = 55 + noise(i * 17) * 530;
      const p = t => [w / 2 - r * cos(t), h - 44 - r * sin(t)];
      poly(c, [[w / 2, h - 44], p(a), p(a + 0.029)], '#fff6b11b');
    }
    glow(c, w / 2, h - 44, 177, '#fff283', 0.96);
    disc(c, w / 2, h - 44, 38, '#ffffed');
    for (let i = 0; i < 105; i++) {
      const x = w * noise(i + 17), y = h - 7 - 82 * noise(i), len = 38 + noise(i + 42) * 226;
      poly(c, [[x, y], [x + len, y - 1], [x + 0.31 * len, y + 3]], i % 4 ? '#fff7a775' : '#ff927055');
    }
    grain.speckle(c, w, h, 28000, 45, ['#ffd19e', '#36213f'], 0.13, 1.9);
  });
  function daybreak(c, P, X, Y, hz, T) {
    const size = max(0.86, P.f / 900, X / 730), x = X * 0.24 + 26 * sin(T * 0.08);
    if (hz < -Y * 1.3) return;
    box(c, -X * 1.3, -Y * 1.3, 2.6 * X, 2.6 * Y, '#142442');
    c.drawImage(sunrise(), x - 1024 * size, hz - 672 * size, 2048 * size, 672 * size + 1);
    box(c, -X * 1.3, hz, X * 2.6, Y * 2.6,
      fade(c, 0, hz, 0, hz + 370, '#ffce86', '#4296a2', '#114158'));
    glow(c, x, hz - 30, 320 * size, '#ffb450', 0.26);
  }
  // Small facets between the water grid's samples pick out the ridges of
  // the swell. Draw within the sea's clip so they follow the paper edge.
  function ripples(c, grid, rows, cols, T, sun) {
    c.save(); c.globalCompositeOperation = 'screen';
    for (let j = 2; j < rows; j++) {
      const row = grid[j], h = grid[j + 1][0] && row[0] ? grid[j + 1][0][1] - row[0][1] : 4;
      for (let i = 1; i < cols; i += lite ? 3 : 2) {
        const p = row[i], l = row[i - 1], r = row[i + 1];
        if (!p || !l || !r) continue;
        const u = noise(i + j * 47), v = 0.5 + 0.5 * sin(u * tau + T * 1.55);
        const [x, y, k] = p, d = (r[0] - x) * (0.3 + u), a = (k[0] + k[1] - l[2][0] - r[2][1]) * 1.8;
        if (a < 0.042) continue;
        const sy = y + v * h;
        c.globalAlpha = min(0.53, a) * (0.3 + 0.7 * v);
        poly(c, [[x - d, sy], [x + 0.5 * d, sy - 1], [x + d, sy], [x - d * 0.33, sy + 1.8 + u]],
          sun && k[0] > 0.42 ? '#ffcf85' : '#73efea');
      }
    }
    c.restore();
  }

  function mapSky(b, X, Y, P, T) { // the dark of a tent at night, and a morning sky once the sea is real
    const day = rise(T, 19, 26), hz = P.f * Math.tan(P.pitch) ; b.fillStyle = fade(b, 0, -Y, 0, Y, tint('#0d0907', '#3a6f96', day), tint('#1d120b', '#dba87a', day), tint('#0a0604', '#2a3a44', day)); b.fillRect(-X * 1.3, -Y * 1.3, X * 2.6, Y * 2.6);
    if (day > 0) { b.save(); b.globalAlpha = day; daybreak(b, P, X, Y, hz, T); b.restore(); }
    if (day < 1) {
      b.save(); b.globalAlpha = 0.92 * (1 - day);
      b.drawImage(hide(), -X * 1.06, -Y * 1.06, X * 2.12, Y * 2.12);
      glow(b, 0, -Y * 0.4, 690, '#e79746', 0.28); b.restore();
    }
    if (day < 1) lay(b, () => { for (let i = 0; i < 70; i++) { const u = noise(i * 3.3) * tau, x = (noise(i) * 2 - 1) * X + 30 * sin(T * 0.3 + u), y = (noise(i + 50) * 2 - 1) * Y + 20 * cos(T * 0.22 + u); disc(b, x, y, 1 + 1.6 * noise(i + 9), rgba('#ffcf90', 0.22 * (1 - day))); } glow(b, 0, -Y * 0.2, 900, '#c87830', 0.3 * (1 - day)); });
  }
  // ---- Old stone. A stone face is lit in patches and carries its joints as a see-through picture. ----
  const rock = (col, o) => mats.matte(col, { wrap: 0.22, spec: 0.05, gloss: 10, rim: 0.1, ...o });
  const S_ = new Map(), st = col => { let m = S_.get(col); if (!m) S_.set(col, m = rock(col)); return m; };
  const joints = (cols, rows, seed, o = {}) => lazy(() => texture(384, 384, (c, w, h) => { // blocks, chips, stains; o.rune carves a band of signs
    const tw = w / cols, th = h / rows;
    for (let j = 0; j < rows; j++) for (let i = -1; i < cols; i++) { const x = (i + (j % 2) * 0.5) * tw, y = j * th, k = noise(i * 7 + j * 13 + seed); c.fillStyle = k > 0.5 ? rgba(white, (k - 0.5) * 0.24) : rgba(black, (0.5 - k) * 0.5); c.fillRect(x, y, tw, th); line(c, [[x + 1, y + th], [x + 1, y + 1], [x + tw, y + 1]], 'rgba(0,0,0,.62)', 3.4); line(c, [[x + 4, y + th - 3], [x + 4, y + 4], [x + tw - 3, y + 4]], 'rgba(255,240,215,.2)', 1.6); if (k > 0.66) { const a = x + tw * noise(k * 91); line(c, [[a, y], [a + tw * 0.07, y + th * 0.4], [a - tw * 0.02, y + th * 0.8]], 'rgba(0,0,0,.45)', 1.6); } }
    dressedStone(c, w, h, cols, rows, seed);
    if (o.rune) { const y = h * 0.4, hh = h * 0.2; c.clearRect(0, y, w, hh); c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(0, y, w, hh); for (const q of [y, y + hh]) { line(c, [[0, q], [w, q]], 'rgba(0,0,0,.7)', 5); line(c, [[0, q + 4], [w, q + 4]], 'rgba(255,240,215,.25)', 2); } for (let i = 0; i < 6; i++) sign2(c, (i + 0.5) * w / 6, y + hh / 2, hh * 0.32, i + seed, 'rgba(255,236,205,.3)', 'rgba(0,0,0,.8)'); }
    for (let i = 0; i < 26; i++) { const x = noise(i * 3 + seed) * w, y = noise(i * 5 + seed) * h, r = 14 + 46 * noise(i + seed), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, i % 3 ? 'rgba(0,0,0,.16)' : 'rgba(120,150,110,.14)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    if (o.rune) { c.globalAlpha = 0.79; c.drawImage(band(), 0, h * 0.4, w, h * 0.2); c.globalAlpha = 1; }
    grain.speckle(c, w, h, 900, seed, [black, white], 0.2, 2.4);
  }));
  // One carved sign: an eye, a needle, a wave, a crown, a sun, a gate.
  function sign2(c, x, y, r, k, hi, lo) {
    for (const [d, col] of [[r * 0.07, hi], [0, lo]]) { c.save(); c.translate(x + d, y + d); c.beginPath(); const q = ((floor(k) % 6) + 6) % 6;
      if (q === 0) { c.ellipse(0, 0, r, r * 0.55, 0, 0, tau); c.moveTo(r * 0.3, 0); c.arc(0, 0, r * 0.3, 0, tau); } else if (q === 1) { c.moveTo(0, -r); c.lineTo(r * 0.35, 0); c.lineTo(0, r); c.lineTo(-r * 0.35, 0); c.closePath(); } else if (q === 2) { for (const v of [-0.5, 0, 0.5]) { c.moveTo(-r, v * r); c.quadraticCurveTo(-r * 0.5, v * r - r * 0.5, 0, v * r); c.quadraticCurveTo(r * 0.5, v * r + r * 0.5, r, v * r); } } else if (q === 3) { c.moveTo(-r, -r * 0.8); c.lineTo(0, r * 0.8); c.lineTo(r, -r * 0.8); c.moveTo(-r * 0.45, -r * 0.8); c.lineTo(0, r * 0.1); c.lineTo(r * 0.45, -r * 0.8); } else if (q === 4) { c.arc(0, 0, r * 0.45, 0, tau); for (let i = 0; i < 8; i++) { const a = i * tau / 8; c.moveTo(cos(a) * r * 0.62, sin(a) * r * 0.62); c.lineTo(cos(a) * r, sin(a) * r); } } else { c.moveTo(-r * 0.8, r); c.lineTo(-r * 0.8, -r); c.lineTo(r * 0.8, -r); c.lineTo(r * 0.8, r); c.moveTo(-r * 0.3, r); c.lineTo(-r * 0.3, -r * 0.3); c.lineTo(r * 0.3, -r * 0.3); c.lineTo(r * 0.3, r); }
      c.lineWidth = r * 0.17; c.strokeStyle = col; c.lineJoin = 'round'; c.stroke(); c.restore(); }
  }
  const T1 = joints(3, 5, 1), T2 = joints(4, 5, 9, { rune: true }), T3 = joints(2, 2, 21), T4 = joints(5, 9, 33);
  // panel: a flat piece of the world as an item, lit in nu by nv patches.
  function panel(items, c, P, w, m, B, tex, o = {}) {
    const n = cross(sub(w[3], w[0]), sub(w[1], w[0])); if (!o.two && dot(n, sub(P.pos, w[0])) <= 0) return; const v = w.map(P.view); if (v.every(q => q[2] <= P.near)) return;
    const s = v.map(q => q[2] > P.near ? P.screen(q) : null); if (s.every(Boolean)) { const lim = max(vX, vY) * 1.25 + 60; if (s.every(q => q[0] < -lim) || s.every(q => q[0] > lim) || s.every(q => q[1] < -lim) || s.every(q => q[1] > lim)) return; }
    const mm = mid(mid(w[0], w[2], 0.5), mid(w[1], w[3], 0.5), 0.5); const dd = min(depthKey(P, mm), ...w.map(q => depthKey(P, q))); items.push({ d: (o.d ?? depthKey(P, mm)) - (o.bias || 0), draw: () => slab(c, P, w, m, B, { nu: o.nu || 3, nv: o.nv || 3, tex: tex && dd < (o.fine || 2600) ? tex() : null, cut: o.cut || [5, 5] }) });
  }
  const pilaster = study(168, 768, (c, w, h) => {
    box(c, 0, 0, w, h, fade(c, 0, 0, w, 0, '#0c142892', '#a9dfc61a', '#0e243c86'));
    dressedStone(c, w, h, 1, 6, 187);
    for (const x of [13, 145]) {
      box(c, x, 0, 10, h, '#1e1825bc'); box(c, x + 9, 0, 3, h, '#e9c4959e');
    }
    for (const y of [18, 340, 702]) {
      box(c, 0, y, w, 48, '#10172990');
      for (const dy of [0, 40]) box(c, 0, y + dy, w, 6, '#c78545dc');
      for (let i = 0; i < 5; i++) sign2(c, 21 + i * 31, y + 22, 10, i, '#122134', '#ffc174c9');
    }
    for (const y of [207, 540]) {
      poly(c, [[84, y - 114], [128, y], [84, y + 114], [40, y]], '#081a2b8c', '#c0814999', 4);
      rose(c, 84, y, 46, '#a3723c', '#e5db9b', teal);
    }
    box(c, 0, 0, w, h, fade(c, 0, 480, 0, h, '#04213200', '#084059b8'));
  });
  // Apply after the corresponding stone, with its transform. In the lower
  // hall a few of these piers have sunk at an angle.
  function column(c, P, s, d) {
    const wide = s.x1 - s.x0, deep = s.z1 - s.z0;
    if (d > (lite ? 1380 : 1900) || s.y1 - s.y0 < 380 || wide > 200 || deep > 214) return;
    const q = space.corners(s);
    for (const order of [[0, 1, 5, 4], [3, 2, 6, 7], [2, 0, 4, 6], [1, 3, 7, 5]]) {
      const w = order.map(i => q[i]), n = cross(sub(w[3], w[0]), sub(w[1], w[0]));
      if (dot(sub(P.pos, w[0]), n) <= 0) continue;
      c.save(); c.globalAlpha = 0.86 * (1 - rise(d, 850, lite ? 1380 : 1900));
      pin(c, P, w, pilaster(), { nu: 2, nv: lite ? 4 : 7, alpha: true }); c.restore();
    }
  }
  const arch = study(272, 360, (c, w, h) => {
    box(c, 0, 0, w, h, fade(c, 0, 0, 0, h, '#121323', '#0a1323', '#13414a', '#09222e'));
    for (let j = 0; j < 5; j++) {
      const k = j * 24;
      line(c, [[k, h], [k, 89 + k], [136, k + 4], [272 - k, 89 + k], [272 - k, h]], '#6196a042', 10 - j);
      for (const x of [k + 9, 263 - k]) {
        disc(c, x, h - 32 - 21 * j, 6 - j, '#ffca78');
        glow(c, x, h - 32 - 21 * j, 27 - j, '#ff8137', 0.69);
      }
      box(c, 0, h - 4 - j * 11, w, 3, '#94b0b356');
    }
    rose(c, 136, 130, 40, '#906341', '#e3a655', teal);
  });
  // A narrow view down a receding arcade rather than a black cutout.
  function opening(c, P, q, a) {
    const path = face(c, P, q, '#050a14');
    if (!path || abs(area(path)) < 60) return;
    const top = [q[0], q[1]].map(p => [p[0], q[3][1], p[2]]);
    c.save(); c.clip(); c.globalAlpha = a;
    pin(c, P, [q[0], q[1], top[1], top[0]], arch(), { nu: 1, nv: 1 }); c.restore();
    face(c, P, q, '#ffffff00', rgba('#e9b46c', a * 0.64), 2.6);
  }
  const plinth = study(384, 768, (c, w, h) => {
    box(c, 0, 0, w, h, fade(c, 0, 0, w, 0, '#0c1829c9', '#19505a90', '#071626dc'));
    dressedStone(c, w, h, 2, 4, 57);
    for (const y of [21, 696]) c.drawImage(band(), 0, y, w, 56);
    for (const y of [92, 675]) box(c, 0, y, w, 9, '#f4b353ce');
    for (const s of sides) {
      const x = w / 2 + 138 * s;
      box(c, x - 11, 96, 22, 587, '#18182a');
      box(c, x - 6, 96, 6, 587, '#be7436');
      for (let i = 0; i < 11; i++) disc(c, x, 131 + 50 * i, 5, '#fdbd66');
    }
    poly(c, [[192, 110], [308, 384], [192, 655], [76, 384]], '#15323eeb', '#b47240', 9);
    rose(c, 192, 384, 110, '#c98045', '#ffe093', teal);
    sign2(c, 192, 227, 24, 1, black, leaf); sign2(c, 192, 540, 24, 3, black, leaf);
  });
  function relief(c, P) {
    // Same fourteen faces and vertical courses as the column under the robot.
    for (let j = 0; j < 5; j++) {
      const y = -14 - j * 420;
      for (let i = 0; i < 14; i++) {
        const p = (k, h) => [150.6 * cos(k * tau / 14), y + h, 150.6 * sin(k * tau / 14)];
        const n = p(i + 0.5, 0);
        if (n[0] * P.pos[0] + n[2] * P.pos[2] < 150 * 150) continue;
        const mid1 = P.proj(p(i + 0.5, -222));
        if (!mid1 || abs(mid1[1]) > vY * 1.3 + 300 * P.f / mid1[2]) continue;
        c.save(); c.globalAlpha = 0.87 * (1 - 0.17 * j);
        pin(c, P, [p(i + 1, -418), p(i, -418), p(i, -33), p(i + 1, -33)], plinth(), { nu: 1, nv: 2, alpha: true });
        c.restore();
      }
    }
  }
  const cascade = study(320, 1152, (c, w, h) => {
    for (let i = 0; i < 116; i++) {
      const x = noise(i) * w, r = noise(i * 23) * 14 + 1, col = ['#3697a5', '#6cced3', '#d4fff6', '#ffffff'][i % 4];
      const q = [[x, 0]];
      for (let j = 0; j <= 28; j++) q.push([x + 5 * sin(i + j * 0.62) + 12 * noise(i + j) * j / 28, h * j / 28]);
      line(c, q, rgba(col, 0.16 + 0.38 * noise(i + 41)), r);
    }
    for (let i = 0; i < 790; i++) {
      const x = noise(i * 53) * w, y = noise(i + 56) * h;
      box(c, x, y, 1 + noise(i) * 4, 10 + 85 * noise(i + 9), '#eeffff75');
    }
    c.globalCompositeOperation = 'destination-in';
    box(c, 0, 0, w, h, fade(c, 0, 0, w, 0, '#00000000', black, black, black, '#00000000'));
    box(c, 0, 0, w, h, fade(c, 0, 0, 0, h, '#00000000', black, black, black, '#00000000'));
  });
  function whitewater(c, top, low, fall, w0, w1, T, i) {
    const h = fall - top[1];
    if (h < 10) return;
    const x = lerp(top[0], low[0], h / max(1, low[1] - top[1])), w = max(w0, w1);
    c.save();
    const edge = s => Array.from({ length: 27 }, (_, j) => {
      const u = j / 26, foam = 0.09 * sin(2 * j - T * 14 + i) + 0.06 * cos(j * 7 - T * 19);
      return [lerp(top[0], x, u) + s * lerp(w0, w1, u) * (1.08 + foam), top[1] + u * h];
    });
    const left = edge(-1), right = edge(1);
    poly(c, [...left, ...right.reverse()], fade(c, x - w, 0, x + w, 0, '#3bc6dd80', '#b4fffbba', '#2382ab85'));
    c.clip();
    const y = top[1] + frac(T * 0.63 + i * 0.3) * h;
    for (const dy of [y - h, y, y - h * 0.5, y - h * 1.5]) c.drawImage(cascade(), x - 1.4 * w, dy, 2.8 * w, h);
    c.restore();
    if (abs(low[1] - fall) < 10) for (let j = 0; j < 9; j++) {
      const v = frac(T * 1.8 + noise(i + j * 8));
      billow(c, foamP()[j % 2], x + (j / 4 - 1) * w1 * 1.4, fall - w1 * v, w1 * (0.66 + v), 0.48 * sin(v * PI), j);
    }
  }

  const boxy = (items, c, P, s, col, B, bias = 0) => { const at = [(s.x0 + s.x1) / 2, ((s.y0 || 0) + s.y1) / 2, (s.z0 + s.z1) / 2], v = P.view(at); const r = hypot(s.x1 - s.x0, s.y1 - (s.y0 || 0), s.z1 - s.z0) / 2; if (v[2] < -r || abs(v[0]) > (max(0, v[2]) + r) * vX * 1.15 / P.f + r) return; items.push({ d: depthKey(P, at) - bias, draw() {
      crate(c, P, s, typeof col === 'string' ? st(col) : col, B);
      if (s.y1 - s.y0 >= 380) column(c, P, s, v[2]);
    } }); };
  const thing = (items, c, P, M, pl, B, o = {}) => { const v = P.view(pl.at); if (v[2] < -(o.r || 300)) return; items.push({ d: depthKey(P, o.from || pl.at) - (o.bias || 0), draw() {
      sorted(c, P, M, pl, null, { beams: B, look: o.look, alpha: o.a });
      if (o.trim) o.trim(c, P, pl);
    } }); };

  // The guardians: tall stone sentries of the temple, both hands on a sword that stands before them. Feet at y = 0, 640 tall,
  // facing -z. Five solids, so one can break where a neck, a waist or a sword breaks.
  const guard = lazy(() => {
    const A = 'a', D = 'd', H = 'h';
    // Put the carving on the original solids, including the breakaway head.
    const b = (w, h, d, x, y, z, m = A, bevel = 6, t) => {
      const art = y === 398 ? tile : [0, 262, 552, 572].includes(y) ? band : null;
      const sides = art ? { front: { tex: art(), texAlpha: true, cut: [1, 1] } } : {};
      return move(block(w, h, d, m, { bevel, sides }), { at: [x, y, z], turn: t });
    };
    const legs = join(b(210, 34, 170, 0, 0, 0, D, 5), ...sides.flatMap(s => [b(62, 128, 76, s * 44, 34, 6, A, 9), b(72, 26, 104, s * 44, 34, -14, H, 6), b(74, 30, 88, s * 44, 116, 2, H, 9)]), move(loft([{ y: 150, rx: 84, rz: 52, e: 3 }, { y: 230, rx: 74, rz: 46, e: 3 }, { y: 262, rx: 66, rz: 42, e: 3 }]).mesh(16, 5, A), {}), ...[-52, -26, 0, 26, 52].map(x => b(18, 92, 12, x, 156, -52, x % 52 ? D : H, 3)));
    const trunk = join(move(loft([{ y: 258, rx: 66, rz: 42, e: 3 }, { y: 320, rx: 92, rz: 54, e: 3.4 }, { y: 420, rx: 112, rz: 60, e: 3.6 }, { y: 458, rx: 70, rz: 46, e: 3 }]).mesh(18, 7, A), {}), b(120, 20, 98, 0, 262, 0, H, 5), ...sides.flatMap(s => [b(70, 60, 104, s * 128, 398, 0, H, 14), move(tube([[s * 132, 410, 0], [s * 140, 340, -20], [s * 104, 300, -62], [s * 30, 316, -92]], u => 27 - 7 * u, 9, A), {})]), b(64, 40, 34, 0, 300, -96, H, 9), ...[0, 1, 2].map(i => b(96 - i * 26, 12, 14, 0, 400 - i * 26, -62, D, 3)));
    const sword = join(
      move(plate([[0, 290], [11, 247], [0, 52], [-11, 247]], 2, D), { at: [0, 0, -110] }),
      b(4, 162, 2, 0, 111, -112, H, 0),
      b(16, 66, 16, 0, 318, -100, D, 4), b(96, 18, 24, 0, 306, -100, H, 5), move(plate([[-23, 300], [23, 300], [23, 60], [0, 30], [-23, 60]], 15, A, { bevel: 5 }), { at: [0, 0, -108] }));
    const head = join(b(66, 26, 62, 0, 452, 0, D, 6), move(loft([{ y: 470, rx: 44, rz: 42, e: 3 }, { y: 510, rx: 54, rz: 48, e: 3 }, { y: 566, rx: 50, rz: 46, e: 3 }]).mesh(16, 5, A), {}), b(118, 20, 104, 0, 552, 0, H, 5), b(94, 40, 84, 0, 572, 0, A, 8), b(60, 30, 60, 0, 612, 0, H, 7), b(92, 14, 14, 0, 534, -46, H, 4), b(15, 40, 20, 0, 496, -52, H, 5), ...sides.flatMap(s => [b(29, 9, 8, s * 25, 517, -47, D, 2), b(21, 3, 3, s * 25, 519, -52, H, 0), b(20, 74, 22, s * 58, 470, -8, D, 5)]), b(44, 7, 10, 0, 484, -47, D, 2));
    return { legs, trunk, sword, head, all: join(legs, trunk, sword, head), body2: join(legs, trunk, sword), headOnly: move(head, { at: [0, -540, 0] }) };
  });
  const stoneLook = (a, d, h) => ({ a: rock(a), d: rock(d), h: rock(h) });

  // ---- The door on the sea floor. Its sill is at z = 0, y = 0; the way in runs along +z. ----
  const GATEW = 170, GATEH = 500, LOCKY = 330, FIT1 = 45.6, GLOWUP = [45.8, 48.4], OPEN = [48.6, 52.8], INTO = [52, ACT2];
  const leafArt = lit1 => lazy(() => texture(680, 1000, (c, w, h) => { // both leaves side by side: rings round a slot the shape of the crown
    const stroke = (f, wd) => { for (const [d, col, k] of lit1 ? [[0, '#ffdf90', 1]] : [[4, 'rgba(255,240,210,.35)', 1], [0, 'rgba(0,0,0,.75)', 1]]) { c.save(); c.translate(d, d); c.beginPath(); f(); c.lineWidth = wd * k; c.strokeStyle = col; c.lineJoin = 'round'; c.stroke(); c.restore(); } }, cx = w / 2, cy = (1 - LOCKY / GATEH) * h;
    if (!lit1) { grain.stone('#8f8a78', 5, 4, 6, 0.006)(c, w, h); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, 0, w, h); }
    if (!lit1) {
      dressedStone(c, w, h, 4, 6, 100);
      for (const x of [13, w - 21]) box(c, x, 0, 8, h, '#ce9244');
      for (const y of [16, h - 24]) box(c, 0, y, w, 8, '#ce9244');
      dial(c, cx, cy, 268, true);
      for (const s of sides) {
        rose(c, cx + s * 255, 84, 51, '#381d13', leaf, teal);
        rose(c, cx + s * 255, 596, 51, '#381d13', leaf, teal);
      }
    }
    for (const [r, l] of [[150, 9], [196, 5], [262, 12]]) stroke(() => c.arc(cx, cy, r, 0, tau), l);
    for (let i = 0; i < 24; i++) { const a = i * tau / 24; stroke(() => { c.moveTo(cx + cos(a) * 204, cy + sin(a) * 204); c.lineTo(cx + cos(a) * (i % 2 ? 236 : 252), cy + sin(a) * (i % 2 ? 236 : 252)); }, 7); }
    for (let j = 0; j < 4; j++) { const y = h * 0.68 + j * 78; stroke(() => { c.moveTo(30, y); c.lineTo(w - 30, y); }, 6); for (let i = 0; i < 7; i++) if (!lit1) sign2(c, (i + 0.5) * w / 7, y + 38, 22, i * 5 + j * 3, 'rgba(255,240,210,.3)', 'rgba(0,0,0,.75)'); else sign2(c, (i + 0.5) * w / 7, y + 38, 22, i * 5 + j * 3, '#ffdf90', '#ffdf90'); }
    const V = [[194, 58], [148, 12], [168, 16], [200, 48], [232, 16], [252, 12], [206, 58]].map(([x, y]) => [cx + (x - 200) * 2.05, cy + (y - 35) * 2.05]); poly(c, V, lit1 ? '#fff0c0' : '#0a0806', lit1 ? '#ffdf90' : 'rgba(255,240,210,.5)', 5);
    if (!lit1) stroke(() => { c.moveTo(cx, 0); c.lineTo(cx, h); }, 6);
  }));
  const artA = leafArt(false), artB = leafArt(true);
  const deepLamps = lazy(() => lamps({ sun: { dir: [-0.3, 0.9, -0.42], col: '#7fd6d8', power: 0.5 }, sky: '#3f93a0', ground: '#0a2a30', amb: 0.42, rim: '#9ff0f0', haze: ['#063440', 500, 2500, 0.94], points: [{ at: [0, 300, -200], col: '#ffc060', power: 1.2, reach: 230 }, { at: [0, 220, 260], col: '#ff9a40', power: 0, reach: 420 }, { at: [-420, 230, -190], col: '#6ff0e0', power: 0, reach: 200 }, { at: [420, 230, -190], col: '#6ff0e0', power: 0, reach: 200 }] }));
  const doorCrown = route([[DROP + 1.4, [-90, 420, -1180]], [38.5, [-60, 380, -960]], [41.5, [40, 330, -640]], [44, [0, LOCKY + 8, -190]], [FIT1, [0, LOCKY, -20]], [OPEN[0] + 0.4, [0, LOCKY, -20]], [51, [0, LOCKY - 10, -210]], [53, [0, 280, -90]], [54.4, [0, 250, 260]], [55.2, [0, 246, 560]], [57, [34, 236, 1290]]]);
  const doorNeedle = route([[DROP + 1.2, [60, 380, -980]], [39.5, [70, 330, -720]], [42.5, [130, 330, -420]], [45.5, [150, 330, -260]], [49, [150, 300, -260]], [51.5, [30, 250, -100]], [53.4, [0, 240, 180]], [ACT2, [0, 240, 1100]]]);
  const fishes = Array.from({ length: 74 }, (_, i) => [noise(i * 1.3), noise(i * 2.7), noise(i * 3.9), noise(i * 5.1)]), motes = Array.from({ length: 240 }, (_, i) => [noise(i * 1.1 + 400), noise(i * 1.9 + 400), noise(i * 2.3 + 400), noise(i * 3.1 + 400)]);
  function deepScene(b, c, T, P, X, Y) {
    const L = deepLamps(), cr = doorCrown(T), u = phase(T, 36, 56), wake1 = rise(T, 40, 43), open = rise(T, ...OPEN), items = []; L.points[0].at = add(cr, [0, 10, -40]); L.points[1].power = 1.7 * open; for (const i of [2, 3]) L.points[i].power = 1.3 * wake1; const B = beams(L, P.pos), hz = P.f * Math.tan(P.pitch);
    b.fillStyle = fade(b, 0, -Y, 0, Y, '#1499a1', '#092f4a', '#090f24'); b.fillRect(-X * 1.3, -Y * 1.3, X * 2.6, Y * 2.6); void hz; void u;
    root.SentaiKeyTurnKit.canvas.soft.shafts(b, -X * 0.34, -Y * 1.23,
      { angle: 1.25, spread: 0.72, length: 2600, n: 10, width: 150, col: '#85ffed', a: 0.34, t: T, seed: 3, motes: 0 });
    // the sea floor and the steps
    for (let i = -4; i < 5; i++) for (let j = 0; j < 5; j++) { const x = i * 320, z = -1400 + j * 280, w = [[x, bed(x, z), z], [x + 320, bed(x + 320, z), z], [x + 320, bed(x + 320, z + 280), z + 280], [x, bed(x, z + 280), z + 280]]; panel(items, b, P, w, st('#8a8f74'), B, null, { nu: 2, nv: 2, d: 6000 - j }); }
    for (let i = 0; i < 6; i++) boxy(items, b, P, { x0: -330 - (5 - i) * 24, x1: 330 + (5 - i) * 24, y0: -70, y1: -60 + i * 12, z0: -250 + i * 32, z1: -210 + i * 32 }, i % 2 ? '#8d8a76' : '#a09c86', B, -60);
    boxy(items, b, P, { x0: -GATEW, x1: GATEW, y0: -40, y1: 0, z0: -90, z1: 20 }, '#a09c86', B, -60);
    // the front: a cliff cut into piers, beams and a great brow over the door
    const wl = '#486c72', wd = '#394257', wh = '#dbac76';
    for (const s of sides) { const q = (x0, x1, y0, y1, z, tex, o) => panel(items, b, P, s > 0 ? [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]] : [[-x1, y0, z], [-x0, y0, z], [-x0, y1, z], [-x1, y1, z]], st(wl), B, tex, { nu: 4, nv: 5, ...o });
      q(GATEW + 46, 640, -40, 380, 60, T1); q(GATEW + 46, 640, 380, 800, 60, T2); q(640, 1240, -60, 420, 150, T4); q(640, 1240, 420, 980, 150, T1);
      boxy(items, b, P, { x0: min(s * (GATEW + 2), s * (GATEW + 60)), x1: max(s * (GATEW + 2), s * (GATEW + 60)), y0: -10, y1: GATEH + 30, z0: -34, z1: 70 }, wh, B, 20);
      for (const [x, w] of [[330, 62], [560, 70]]) { boxy(items, b, P, { x0: s * x - w / 2, x1: s * x + w / 2, y0: -30, y1: 660, z0: -40, z1: 60 }, wl, B, 16); boxy(items, b, P, { x0: s * x - w * 0.72, x1: s * x + w * 0.72, y0: 618, y1: 668, z0: -56, z1: 60 }, wh, B, 24); boxy(items, b, P, { x0: s * x - w * 0.72, x1: s * x + w * 0.72, y0: -40, y1: 16, z0: -58, z1: 60 }, wh, B, 24); }
      const g = s * 445; thing(items, b, P, guard().all, { at: [g, -20, -170], scale: 0.86 }, B, { look: GREEN1, bias: 60 });
      const eye = T > 40 ? wake1 : 0; if (eye > 0) items.push({ d: depthKey(P, [g, 420, -300]), draw: () => lay(b, () => { for (const e of sides) spot(b, P, [g + e * 21, 429, -213], 60, '#7ff6e6', 0.75 * eye); spot(b, P, [g, 260, -240], 260, teal, 0.16 * eye); }) });
    }
    boxy(items, b, P, { x0: -GATEW - 90, x1: GATEW + 90, y0: GATEH + 26, y1: GATEH + 110, z0: -64, z1: 60 }, wh, B, 40); boxy(items, b, P, { x0: -640, x1: 640, y0: 668, y1: 740, z0: -70, z1: 60 }, wd, B, 10); boxy(items, b, P, { x0: -560, x1: 560, y0: 740, y1: 830, z0: -44, z1: 80 }, wl, B, 6); boxy(items, b, P, { x0: -700, x1: 700, y0: 830, y1: 868, z0: -84, z1: 80 }, wh, B, 8);
    // what shows between the leaves: the first hall, warm and dry, behind a standing skin of water
    items.push({ d: depthKey(P, [0, 240, 40]) + 60, draw: () => { const q = [[-GATEW, 0, 40], [GATEW, 0, 40], [GATEW, GATEH, 40], [-GATEW, GATEH, 40]].map(P.proj); if (!q.every(Boolean) || open <= 0) return; b.save(); b.beginPath(); q.forEach((p, i) => i ? b.lineTo(p[0], p[1]) : b.moveTo(p[0], p[1])); b.closePath(); b.clip(); hallGlimpse(b, P, T); lay(b, () => { for (let i = 0; i < 16; i++) { const y0 = 30 + i * 31, l = []; for (let k = 0; k <= 14; k++) { const p = P.proj([-GATEW + k * GATEW / 7, y0 + 9 * sin(k * 0.9 + T * 1.7 + i * 1.3), 38]); if (p) l.push(p); } line(b, l, rgba('#9ff4ee', 0.2), 2.2); } }); b.restore(); } });
    for (const s of sides) { // the leaves swing in on their outer edges
      const a = s * open * 1.36, hx = s * GATEW, F = p => [hx + (p[0] - hx) * cos(a) + p[1] * 0 - (p[2]) * sin(-a) * 0 + (p[2] - 20) * sin(a) * s * 0, p[1], 20 + (p[2] - 20) + abs(p[0] - hx) * sin(abs(a))], w = (s < 0 ? [[-GATEW, 0], [0, 0], [0, GATEH], [-GATEW, GATEH]] : [[0, 0], [GATEW, 0], [GATEW, GATEH], [0, GATEH]]).map(([x, y]) => F([x, y, 20])), part = s < 0 ? [0, 0, 340, 1000] : [340, 0, 340, 1000], gl = rise(T, ...GLOWUP) * (1 - 0.6 * open);
      items.push({ d: depthKey(P, mid(w[0], w[2], 0.5)) + 10, draw: () => { pin(b, P, w, artA(), { nu: 5, nv: 8, part, cols: w.map(p => shine(WHITE1, norm([sin(a) * -0.8, 0, -cos(a)]), p, B)) }); if (gl > 0) { b.save(); const run = P.proj([0, LOCKY, 20]); b.beginPath(); if (run) b.arc(run[0], run[1], 20 + 900 * rise(T, GLOWUP[0], GLOWUP[1]) * P.f / run[2], 0, tau); b.clip(); b.globalAlpha = gl; b.globalCompositeOperation = 'lighter'; pin(b, P, w, artB(), { nu: 5, nv: 8, part, alpha: true }); b.restore(); } } }); }
    if (T > FIT1 - 1) items.push({ d: depthKey(P, [0, LOCKY, -40]) - 40, draw: () => lay(b, () => spot(b, P, [0, LOCKY, -10], 420, '#ffc860', 0.5 * gate(T, FIT1, GLOWUP[1], OPEN[1] - 1, OPEN[1] + 1))) });
    crown(items, b, c, P, cr, turn(0.12 * sin(T * 1.3) * (1 - gate(T, FIT1 - 1, FIT1, OPEN[0], OPEN[0] + 1)), 0.2 * sin(T * 0.7) * (1 - gate(T, FIT1 - 1.4, FIT1, OPEN[0], OPEN[0] + 1)), 0.1 * sin(T * 0.9) * (1 - gate(T, FIT1 - 1, FIT1, OPEN[0], OPEN[0] + 1))), 0.86, B, 0.9);
    const np = doorNeedle(T); needle(items, b, c, P, np, T > 45 && T < 49.5 ? sub([0, LOCKY, 0], np) : [0.12 * sin(T * 2.3), -0.06, 1], 0.9, B);
    // weed, fish and drifting snow
    for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, x = s * (260 + 640 * noise(i + 2)), z = -330 - 720 * noise(i + 12), h1 = 150 + 260 * noise(i + 22), n = 9, y0 = bed(x, z); items.push({ d: depthKey(P, [x, 100, z]), draw: () => { const L1 = [], R1 = []; for (let k = 0; k <= n; k++) { const v = k / n, q = P.proj([x + 34 * v * sin(T * 0.8 + v * 3 + i), y0 + h1 * v, z]); if (!q) return; const w = 13 * (1 - v * 0.75) * P.f / q[2] * (1 + 0.4 * sin(k * 2.4 + i)); L1.push([q[0] - w, q[1]]); R1.unshift([q[0] + w, q[1]]); } poly(b, [...L1, ...R1], i % 3 ? '#0d4a44' : '#12594a'); } }); }
    paint(items);
    const burst = rise(T, 40.2, 42.4); b.beginPath(); const hi = []; for (const [i, [p, q, r, s]] of fishes.entries()) { const a = p * tau + T * 0.55, R1 = 200 + 150 * q + 900 * burst * r, at = [cos(a) * R1 + (r - 0.5) * 900 * burst, 270 + 260 * (s - 0.4) + 14 * sin(T * 2 + i) + 260 * burst * s, -430 + sin(a) * R1 * 0.7], z = P.proj(at), z2 = P.proj(add(at, [-sin(a) * 26, 0, cos(a) * 18])); if (!z || !z2 || z[2] < 60) continue; const dx = z2[0] - z[0], dy = z2[1] - z[1], l = 26 * P.f / z[2], m = hypot(dx, dy) || 1, ux = dx / m, uy = dy / m, w = l * 0.24, e = max(0.35, m / (32 * P.f / z[2])) * l, tl = sin(T * 13 + i) * w * 0.5; b.moveTo(z[0] + ux * e * 0.5, z[1] + uy * e * 0.5); b.quadraticCurveTo(z[0] - uy * w, z[1] + ux * w, z[0] - ux * e * 0.4, z[1] - uy * e * 0.4); b.lineTo(z[0] - ux * e * 0.72 - uy * (w + tl), z[1] - uy * e * 0.72 + ux * (w + tl)); b.lineTo(z[0] - ux * e * 0.72 + uy * (w - tl), z[1] - uy * e * 0.72 - ux * (w - tl)); b.lineTo(z[0] - ux * e * 0.4, z[1] - uy * e * 0.4); b.quadraticCurveTo(z[0] + uy * w, z[1] - ux * w, z[0] + ux * e * 0.5, z[1] + uy * e * 0.5); if (i % 3 === 0) hi.push([z[0], z[1], l]); }
    b.fillStyle = '#0b3e48'; b.fill(); lay(b, () => { for (const [x, y, l] of hi) glow(b, x, y, l * 0.5, '#9fe8e0', 0.5); });
    root.SentaiKeyTurnKit.canvas.soft.shafts(b, -X * 0.25, -Y * 1.15, { angle: 1.45, spread: 0.8, length: 1700, n: 9, width: 90, col: '#a8f4ea', a: 0.2, t: T, seed: 3, motes: 0 });
    lay(c, () => { for (const [i, [p, q, r, s]] of motes.entries()) { const at = [P.pos[0] + (frac(p + T * 0.012) - 0.5) * 900, P.pos[1] + (frac(q - T * 0.02) - 0.5) * 620, P.pos[2] + 60 + r * 800], z = P.proj(at); if (z) disc(c, z[0], z[1], min(7, (0.9 + 1.6 * s) * P.f / z[2]), rgba('#c8f4ec', 0.16 + 0.3 * s)); } });
    if (open > 0) { lay(c, () => { for (let i = 0; i < 130; i++) { const t0 = OPEN[0] + 0.1 + noise(i * 1.9) * 3.4, t = T - t0; if (t <= 0 || t > 2.8) continue; const s = i % 2 ? 1 : -1, at = [s * (20 + 170 * noise(i + 7)) + 20 * sin(t * 5 + i), noise(i + 3) * 460 + 190 * t, -20 - 90 * t * noise(i + 5)], z = P.proj(at); if (!z) continue; const r = (3 + 9 * noise(i + 11)) * P.f / z[2]; c.beginPath(); c.arc(z[0], z[1], r, 0, tau); c.fillStyle = rgba('#8fe8e4', 0.14 * (1 - t / 2.8)); c.fill(); c.lineWidth = max(0.8, r * 0.16); c.strokeStyle = rgba('#d8fffa', 0.65 * (1 - t / 2.8)); c.stroke(); } }); for (let i = 0; i < 12; i++) { const t = T - OPEN[0] - i * 0.16; if (t <= 0 || t > 4) continue; const s = i % 2 ? 1 : -1, z = P.proj([s * (40 + 40 * i + 70 * t), 20 + 24 * t, -60 - 60 * t]); if (z) billow(c, silt()[i % 2], z[0], z[1], (70 + 60 * t) * P.f / z[2], 0.42 * (1 - t / 4), i); } }
  }
  const GREEN1 = stoneLook('#437575', '#162c3d', '#ebbe78'), silt = lazy(() => [0, 1].map(i => puff(i * 9 + 60, { hi: '#a8b8a4', mid: '#5f7a72', lo: '#12363a', lobes: 90 })));
  const bed = (x, z) => -58 + 30 * fbm(x / 240 + 3, z / 240 + 8, 3) + max(0, abs(x) - 700) * 0.18;
  function hallGlimpse(b, P, T) { // the start of the first hall, seen from outside
    const q = P.proj([0, 250, 300]); b.fillStyle = '#1a0d06'; b.fillRect(-3000, -3000, 6000, 6000); if (!q) return; lay(b, () => { for (let i = 5; i >= 0; i--) for (const s of sides) spot(b, P, [s * 150, 280, 160 + i * 300], 330, ember, 0.5); }); for (let i = 5; i >= 0; i--) for (const s of sides) { const z = 160 + i * 300, w = [[s * 120, 0, z], [s * 190, 0, z], [s * 190, 520, z], [s * 120, 520, z]].map(P.proj); if (w.every(Boolean)) { const k = 1 / (1 + i * 0.6); poly(b, w, tint('#1a0d06', '#a8703c', k)); const f = P.proj([s * 150, 270, z - 8]); if (f) flames(b, f[0], f[1], 34 * P.f / f[2], 74 * P.f / f[2], T, { seed: i * 3 + s, glowing: 0.4 }); } }
  }
  const doorKeys = [[DROP, [30, 470, -1620], [0, 330, -400]], [38, [30, 420, -1520], [0, 340, 0]], [42, [-70, 250, -1130], [0, 330, 0]], [45.2, [-50, 250, -760], [0, 320, 0]], [48.6, [0, 270, -690], [0, 300, 0]]];
  // The map falls away: the sea on it stays where it is, closes over the lens, and the sheet sinks under us.
  function dropScene(b, c, T, P, X, Y) {
    const u = T - DROP, level = lerp(Y * 1.25, -Y * 1.3, rise(u, 0.1, 1.9)), Q = inCam()(T);
    if (level > -Y * 1.25) { mapSky(b, X, Y, P, T); mapScene(b, b, T, P, X, Y, { key: keyPose(T, P, { x: 0, y: 0, w: 130 }) }); }
    b.save(); b.beginPath(); const edge1 = []; for (let i = 0; i <= 40; i++) { const x = -X * 1.2 + i * X * 0.06; edge1.push([x, level + 16 * sin(x * 0.011 + T * 5) + 9 * sin(x * 0.027 - T * 7)]); } edge1.forEach((p, i) => i ? b.lineTo(...p) : b.moveTo(...p)); b.lineTo(X * 1.3, Y * 1.4); b.lineTo(-X * 1.3, Y * 1.4); b.closePath(); b.clip(); deepScene(b, b, T, Q, X, Y);
    const fall = 52 * u * u + 14 * u, a = 1 - rise(u, 2.6, 5.2); if (a > 0) { const P2 = camera([P.pos[0], P.pos[1] + fall, P.pos[2]], P.yaw, P.pitch * (1 - 0.3 * rise(u, 1, 4)), 0, { f: P.f, near: 6 }); b.globalAlpha = a; mapScene(b, b, T, P2, X, Y, { still: true, crown: null, ring: 0, water: { sky: [0.2, 0.55, 0.6], sparkle: 0 }, clouds: 0 }); sheetPath(b, P2, ZN - 60, rollZ(T) + 50, MX + 20); b.fillStyle = rgba('#063c48', 0.25 + 0.6 * rise(u, 0.4, 3.4)); b.fill(); b.globalAlpha = 1; }
    b.restore(); if (level > -Y * 1.2 && level < Y * 1.2) { line(c, edge1, 'rgba(220,255,250,.85)', 7); line(c, edge1.map(p => [p[0], p[1] + 12]), 'rgba(90,200,200,.5)', 22); }
    lay(c, () => { for (let i = 0; i < 90; i++) { const t = u - 0.2 - 1.6 * noise(i * 2.2); if (t <= 0 || t > 2) continue; const x = (noise(i) * 2 - 1) * X, y = level + 60 + 500 * noise(i + 5) - 260 * t + 200 * t * t * 0; if (y < level) continue; const r = 4 + 12 * noise(i + 9); c.beginPath(); c.arc(x + 14 * sin(t * 6 + i), y, r, 0, tau); c.lineWidth = 2; c.strokeStyle = rgba('#d8fffa', 0.55 * (1 - t / 2)); c.stroke(); } });
  }
  // ---- The trap run. Eight rooms, each its own place with its own way(u) for the crown, its own camera and its own light;
  // u is the room's own time. The camera follows because the temple is coming down behind us, and there is only forward. ----
  const RUN = [[ACT2 - 1.1, ACT2 + 11.2], [ACT2 + 11.2, ACT2 + 21.6], [ACT2 + 21.6, ACT2 + 30], [ACT2 + 30, ACT2 + 44.4], [ACT2 + 44.4, ACT2 + 56.6], [ACT2 + 56.6, ACT2 + 63.2], [ACT2 + 63.2, ACT2 + 74], [ACT2 + 74, ACT3]];
  const room = o => lamps({ amb: 0.27, sky: '#76758a', ground: '#3c2c24', rim: '#ffd9a8', haze: ['#120a06', 500, 3000, 0.96], points: [], ...o });
  // The lamps that matter now: the crown's own light and the torches nearest to where we look.
  function lit(L, P, crownAt, fires, focus, o = {}) {
    const near = fires.filter(f => f[3] > 0.02).map(f => [hypot(f[0] - focus[0], f[1] - focus[1], f[2] - focus[2]), f]).sort((a, b) => a[0] - b[0]), n1 = o.n || 6, edge1 = near[n1]?.[0] ?? 1e9;
    L.points = [{ at: add(crownAt, [0, 20, 0]), col: '#ffd070', power: o.crown ?? 0.75, reach: o.reach || 190 }, ...near.slice(0, n1).map(([d1, f]) => ({ at: [f[0], f[1] + 30, f[2]], col: o.col || '#ffb274', power: (o.power || 0.85) * f[3] * clamp((edge1 - d1) / 260, 0, 1), reach: o.far || 330 })), ...(o.more || [])]; return beams(L, P.pos);
  }
  function torch(items, c, P, f, T, seed, B, s = 1) { // [x, y, z, how lit]
    const v = P.view(f); if (f[3] === 0 || v[2] < 30 || v[2] > 5200 || abs(v[0]) > v[2] * vX * 1.2 / P.f + 200) return; items.push({ d: depthKey(P, f) - 12, draw: () => { const k = P.f / v[2], q = P.screen(v); crate(c, P, { x0: f[0] - 13 * s, x1: f[0] + 13 * s, y0: f[1] - 26 * s, y1: f[1] - 4 * s, z0: f[2] - 13 * s, z1: f[2] + 13 * s }, st('#4a2c18'), B); if (f[3] > 0.02) {
      const r = min(310, 106 * k * s);
      glow(c, q[0], q[1] - 0.42 * r, r, '#ff611e', 0.37 * f[3]);
      flames(c, q[0], q[1] + 2 * k, 38 * s * k, 92 * s * k * f[3], T, { seed, a: min(1, f[3] * 1.4), glowing: 0.72 });
    } } });
  }
  const M1 = '#87604c', M2 = '#443145', M3 = '#c69a65', dustP = lazy(() => [0, 1, 2].map(i => puff(i * 7 + 21, { hi: '#e2b98a', mid: '#8a6040', lo: '#2a1a10', lobes: 100 })));
  // dust thrown from a place: born at t0, n puffs, r wide
  function burstDust(items, c, P, at, t, r, n = 7, a = 0.6, life = 2.4) { if (t <= 0 || t > life) return; const u = t / life; for (let i = 0; i < n; i++) { const p = [at[0] + (noise(i + at[2]) - 0.5) * r * (1 + 2.4 * u), at[1] + r * 0.2 * noise(i + 5) + r * 0.7 * u * noise(i + 8), at[2] + (noise(i + 11 + at[0]) - 0.5) * r * (0.8 + 2 * u)], q = P.proj(p); if (!q || q[2] < 40) continue; items.push({ d: q[2] - 40, draw: () => billow(c, dustP()[i % 3], q[0], q[1], r * (0.35 + 0.75 * u) * P.f / q[2], a * (1 - u) * min(1, t * 6) * min(1, (q[2] - 40) / 200), i + u) }); } }
  const chip = lazy(() => [0, 1, 2, 3].map(i => warpy(block(60, 44, 52, 'a', { bevel: 9 }), i)));
  const warpy = (M, k) => ({ V: M.V.map((v, i) => [v[0] * (0.8 + 0.45 * noise(i * 0.7 + k * 9)), v[1] * (0.8 + 0.4 * noise(i * 1.1 + k * 5)), v[2] * (0.8 + 0.45 * noise(i * 1.7 + k * 3))]), F: M.F });
  function rubble(items, c, P, B, at, t, o = {}) { // stones thrown out from a break: o.v (which way), o.n, o.s, o.floor, o.look
    if (t <= 0 || t > (o.life || 3)) return; const n = o.n || 9, v = o.v || [0, 0, 1]; for (let i = 0; i < n; i++) { const a = [noise(i * 1.9 + at[0]) - 0.5, noise(i * 2.3 + at[2]), noise(i * 3.1 + at[1]) - 0.5], sp = o.sp || 520; let p = [at[0] + (a[0] * (o.w || 200)) + (a[0] * 1.3 + v[0]) * sp * t, at[1] + a[1] * (o.h || 200) + (a[1] * 0.9 + v[1]) * sp * t - 620 * t * t, at[2] + (a[2] * 0.9 + v[2]) * sp * t]; const fl = o.floor ? o.floor(p) : -1e5; if (p[1] < fl + 14) p = [p[0], fl + 14, p[2]]; const s = (o.s || 1) * (0.45 + 0.9 * noise(i + 7)); if (P.view(p)[2] < 170 * s) continue; thing(items, c, P, chip()[i % 4], { at: p, turn: [t * 5 * a[0], t * 4 * a[1], t * 6 * a[2]], scale: s }, B, { look: o.look || BROWN, bias: 20 }); }
  }
  const BROWN = stoneLook('#a08268', '#685040', '#c4a484'), IRON = stoneLook('#7c7a80', '#4a4850', '#b4b0ac');
  const motesIn = (c, P, T, col, n = 130, box1 = 700) => lay(c, () => { for (let i = 0; i < n; i++) { const at = [P.pos[0] + (frac(noise(i * 1.3) + T * 0.013) - 0.5) * box1 * 1.6, P.pos[1] + (frac(noise(i * 2.1) + T * 0.01) - 0.5) * box1, P.pos[2] + sin(P.yaw + 1.57) * 0 + cos(P.yaw) * (50 + noise(i * 3.7) * 900)], z = P.proj(at); if (z) disc(c, z[0], z[1], min(5, 1.8 * P.f / z[2]), rgba(col, 0.4)); } });
  const flood = (b, X, Y, top, mid1, low) => { b.fillStyle = fade(b, 0, -Y, 0, Y, top, mid1, low); b.fillRect(-X * 1.4, -Y * 1.4, X * 2.8, Y * 2.8); };
  // The crown and the needle in a room: where they are at u, and how the crown banks into its turns.
  function pair(items, b, c, P, way1, u, T, B, o = {}) {
    const p = way1(u), q = way1(u + 0.12), r = way1(u - 0.12), d = sub(q, r), back = o.back ? PI : 0, bank = clamp(-d[0] / 260, -0.6, 0.6) + 0.06 * sin(T * 2.3), R = o.R || turn(clamp(-d[1] / 420, -0.7, 0.7) * (back ? -1 : 1) - 0.1, back, bank); crown(items, b, c, P, p, R, o.s || 0.9, B, o.glow ?? 0.8);
    if (o.n !== false) { const nu = u + (o.ahead || 0.42), np = o.needleAt ? o.needleAt(u) : way1(nu), nd = o.needleDir ? o.needleDir(u) : sub(way1(nu + 0.15), way1(nu)); needle(items, b, c, P, np, nd, o.ns || 0.85, B); }
    wake(c, P, t => way1(t), u, o.wake || 1, 60);
  }

  // 1. The long hall. Torches catch ahead of the crown; then the floor gives under its shadow and spears come up.
  const inKeys = [[52, [0, 262, -560], [0, 270, 60]], [54.4, [0, 258, -200], [0, 252, 500]], [55.2, [0, 256, 60], [0, 250, 800]], [57, [50, 262, 890], [0, 246, 1600]], [59.4, [-110, 286, 1980], [20, 240, 2700]], [62, [110, 322, 3130], [-10, 190, 3800]], [64.6, [-90, 330, 4330], [0, 190, 5000]], [66.6, [0, 300, 5250], [0, 230, 6000]], [68, [0, 290, 5890], [0, 230, 6600]]];
  const inCam = lazy(() => shots([...doorKeys, ...inKeys])), hallCrown = route([[51, [0, LOCKY - 10, -210]], [53, [0, 280, -90]], [54.4, [0, 250, 260]], [55.2, [0, 246, 560]], [57, [34, 236, 1290]], [59.4, [-60, 226, 2370]], [62, [66, 238, 3520]], [64.6, [-40, 226, 4720]], [66.6, [0, 226, 5650]], [68, [0, 226, 6300]]]);
  const spear = lazy(() => join(move(lathe([[0, 0], [9, 0], [9, 150], [0, 150]], 6, 'd', { hard: true }), {}), move(lathe([[19, 146], [13, 176], [0, 246]], 6, 'h'), {}), move(lathe([[15, 138], [15, 150]], 6, 'a', { hard: true }), {}))), BRONZE = { a: mats.metal('#c89048', { metal: 0.5 }), d: mats.matte('#5a3a20'), h: mats.metal('#d9c9a4', { metal: 0.6 }) };
  function room1(b, c, u, T, X, Y) {
    const P = inCam()(T), L = ROOM1, cr = hallCrown(T), items = [], fires = [], N = 20; for (let i = 0; i < N; i++) for (const s of sides) { const z = 160 + i * 300; fires.push([s * (i ? 236 : 176), 300, z - 58, rise(cr[2] + 1000, z - 100, z + 260)]); if (i % 2) fires.push([s * 690, 330, z + 150, 0.9 * rise(cr[2] + 700, z, z + 400)]); } const B = lit(L, P, cr, fires, add(P.pos, [0, 0, 620]), { n: 8, crown: 0.6, reach: 200, power: 0.62 });
    flood(b, X, Y, '#07050a', '#130b0a', '#070406'); const z0 = P.pos[2], first = 2100, seg1 = 300;
    for (let i = -1; i < N + 1; i++) { const z = 10 + i * seg1; if (z + seg1 < z0 - 50 || z > z0 + 4600) continue; for (const s of sides) { const x = s * 720, w = s < 0 ? [[x, 0, z], [x, 0, z + seg1], [x, 460, z + seg1], [x, 460, z]] : [[x, 0, z + seg1], [x, 0, z], [x, 460, z], [x, 460, z + seg1]], w2 = w.map(p => [p[0], p[1] < 1 ? 460 : 920, p[2]]); panel(items, b, P, w, st(M1), B, i % 2 ? T1 : T2, { nu: 3, nv: 3, bias: -300 }); panel(items, b, P, w2, st(M2), B, T1, { nu: 2, nv: 2, bias: -300 });
        if (i >= 0) for (const [px, hw] of [[s * (i ? 236 : 176), 44], [s * 500, 52]]) { const zc = z + 150; if (P.view([px, 200, zc])[2] < -80) continue; const w3 = hw + 1; boxy(items, b, P, { x0: px - hw, x1: px + hw, y0: 40, y1: 800, z0: zc - hw, z1: zc + hw }, M1, B); panel(items, b, P, [[px - hw, 40, zc - w3], [px + hw, 40, zc - w3], [px + hw, 420, zc - w3], [px - hw, 420, zc - w3]], st(M1), B, SIGNS, { nu: 2, nv: 4, bias: 60 }); boxy(items, b, P, { x0: px - hw - 16, x1: px + hw + 16, y0: 0, y1: 46, z0: zc - hw - 16, z1: zc + hw + 16 }, M3, B, 70); boxy(items, b, P, { x0: px - hw - 18, x1: px + hw + 18, y0: 420, y1: 466, z0: zc - hw - 18, z1: zc + hw + 18 }, M3, B, 70); } }
      boxy(items, b, P, { x0: -720, x1: 720, y0: 800, y1: 870, z0: z + 110, z1: z + 190 }, M2, B, -30);
      for (let k = 0; k < 2; k++) { const zz = z + k * 150, trap = zz > first && zz < 5000 && (i * 2 + k) % 2 === 0, sink = trap ? 26 * rise(cr[2], zz - 150, zz - 20) : 0; panel(items, b, P, [[-720, 0, zz], [720, 0, zz], [720, 0, zz + 150], [-720, 0, zz + 150]], st(k ? '#8e7a64' : '#9c866e'), B, trap ? null : T3, { nu: 8, nv: 2, d: 7000 - zz * 0.1, cut: [8, 3] });
        if (trap) { for (let x = -4; x <= 4; x++) { const px = x * 92, up = rise(cr[2], zz + 30 + 24 * noise(x + zz), zz + 150 + 24 * noise(x + zz)); items.push({ d: 6900 - zz * 0.1, draw: () => { face(b, P, [[px - 32, 1, zz + 43], [px + 32, 1, zz + 43], [px + 32, 1, zz + 107], [px - 32, 1, zz + 107]], '#0a0503', rgba('#ffcf90', 0.25 + 0.5 * gate(cr[2], zz - 300, zz - 60, zz + 100, zz + 500)), 2); } }); if (up > 0.02) thing(items, b, P, spear(), { at: [px, -246 * (1 - up), zz + 75], scale: 1 }, B, { look: BRONZE, r: 60, from: [px, 100, zz + 75] }); } if (sink > 1) burstDust(items, b, P, [0, 10, zz + 75], (cr[2] - zz) / 460, 150, 5, 0.3, 1.2); } } }
    fires.forEach((f, i) => torch(items, b, P, f, T, i * 1.7, B)); pair(items, b, c, P, hallCrown, T, T, B, { ahead: 0.36, s: 1.1 }); paint(items); motesIn(c, P, T, '#ffcf90');
  }
  const SIGNS = lazy(() => texture(128, 512, (c, w, h) => {
    box(c, 0, 0, w, h, fade(c, 0, 0, w, 0, '#270f20cd', '#8a3f20a0', '#1a373cdb', '#1a373cdb', '#903b22a0', '#270f20cd'));
    for (const x of [11, 111]) box(c, x, 0, 5, h, leaf);
    for (let i = 0; i < 5; i++) {
      const y = (i + 0.5) * h / 5;
      ring2(c, 64, y, 43, '#cb8d4d', 2.2);
      for (const s of sides) disc(c, 64 + s * 40, y - 40, 4, teal);
    }
    for (let j = 0; j < 5; j++) { sign2(c, w / 2, (j + 0.5) * h / 5, w * 0.27, j * 7 + 3, '#1a0c18', '#ffce80'); line(c, [[8, j * h / 5], [w - 8, j * h / 5]], 'rgba(0,0,0,.6)', 4); } line(c, [[8, 0], [8, h]], 'rgba(0,0,0,.45)', 3); line(c, [[w - 8, 0], [w - 8, h]], 'rgba(0,0,0,.45)', 3); }));
  const ROOM1 = room({ haze: ['#160b05', 700, 3600, 0.97] });

  // 2. The ramp. The camera flies backwards ahead of it all: a stone face the width of the passage comes rolling after the crown,
  // through every arch, until the floor ends and it goes over the edge.
  const SL = 0.17, EDGE = 5700, faceBall = lazy(() => texture(768, 384, (c, w, h) => { c.fillStyle = '#b3a694'; c.fillRect(0, 0, w, h); grain.stone('#b3a694', 8, 4, 1, 0.002)(c, w, h); grain.speckle(c, w, h, 2600, 4, ['#3a3028', '#efe6d8'], 0.3, 6); for (const x of [w * 0.25, w * 0.75]) { c.save(); c.translate(x, h * 0.5); const cut = (f, wd, fill) => { for (const [d, col] of [[3, 'rgba(255,240,215,.6)'], [0, 'rgba(24,16,12,.92)']]) { c.save(); c.translate(d, d); c.beginPath(); f(); c.lineWidth = wd; c.strokeStyle = col; c.lineCap = c.lineJoin = 'round'; c.stroke(); if (fill && !d) { c.fillStyle = fill; c.fill(); } c.restore(); } };
      for (let i = -3; i <= 3; i++) cut(() => c.rect(i * 32 - 14, -112, 28, 30), 5); cut(() => { c.moveTo(-124, -76); c.lineTo(124, -76); }, 9); cut(() => { c.moveTo(-124, -118); c.lineTo(124, -118); }, 7); // a band of blocks over a heavy brow
      for (const s of sides) { cut(() => { c.moveTo(s * 12, -46); c.quadraticCurveTo(s * 60, -66, s * 104, -38); }, 13); cut(() => { c.moveTo(s * 26, -18); c.quadraticCurveTo(s * 60, -42, s * 94, -16); c.quadraticCurveTo(s * 60, 2, s * 26, -18); }, 5); disc(c, s * 60, -20, 9, 'rgba(24,16,12,.92)'); cut(() => { c.moveTo(s * 40, 16); c.quadraticCurveTo(s * 66, 34, s * 60, 66); }, 5); cut(() => c.rect(s * 132 - 13, -44, 26, 84), 6); cut(() => { c.arc(s * 132, 56, 11, 0, tau); }, 5); }
      cut(() => { c.moveTo(-9, -40); c.lineTo(-24, 26); c.quadraticCurveTo(0, 42, 24, 26); c.lineTo(9, -40); }, 7); for (const s of sides) disc(c, s * 12, 27, 5, 'rgba(24,16,12,.92)'); cut(() => { c.moveTo(-52, 72); c.quadraticCurveTo(-22, 52, 0, 60); c.quadraticCurveTo(22, 52, 52, 72); c.quadraticCurveTo(0, 104, -52, 72); }, 7); cut(() => { c.moveTo(-50, 72); c.quadraticCurveTo(0, 82, 50, 72); }, 6); c.restore(); } }));
  const rampY = z => -SL * min(z, EDGE), crownZ2 = u => 200 + 300 * u + 340 * u * min(1, u / 3) - 0, way2 = u => { const z = 200 + 610 * u, off = rise(z, EDGE - 150, EDGE + 500); return [70 * sin(u * 1.7) * (1 - off) + 420 * off, rampY(z) + 190 + 26 * sin(u * 2.6) + 250 * off, z + 0]; };
  const ballZ = u => { const g = lerp(1750, 480, rise(u, 0, 5.4)), z = 200 + 610 * u - g; return z; }, BR = 226; void crownZ2;
  const ROOM2 = room({ sky: '#a08a90', ground: '#5a4034', amb: 0.4, haze: ['#1a0a05', 600, 3400, 0.96] }), ARCH = [1500, 2250, 3000, 3750, 4500, 5150];
  function room2(b, c, u, T, X, Y) {
    const cr = way2(u), over1 = rise(u, 8.3, 9.9), camZ = 200 + 610 * u + 540, stop = min(camZ, EDGE + 900), P = aim([36 * sin(u * 0.8), rampY(stop) + 250 + 120 * over1 - max(0, stop - EDGE) * 0.02, stop], [0, rampY(stop - 900) + 170 - 420 * over1, stop - 900], 0, { f: 700, near: 8 }), items = [], fires = [];
    let bz = ballZ(u), by = rampY(bz) + BR; const tEdge = 8.55; if (bz > EDGE) { const t = u - ballOff(); bz = EDGE + 560 * t; by = rampY(EDGE) + BR - 520 * t * t; } void tEdge;
    for (let i = 0; i < 20; i++) for (const s of sides) { const z = 300 + i * 300 + (s > 0 ? 150 : 0); if (z < EDGE - 40) fires.push([s * 236, rampY(z) + 330, z, 1 - rise(bz, z - 60, z + 80)]); } const B = lit(ROOM2, P, cr, fires, [0, rampY(stop - 700) + 200, stop - 700], { n: 6, power: 0.45 });
    flood(b, X, Y, '#0c0503', '#1a0b05', '#0c0503');
    for (let i = -8; i < 19; i++) { const za = i * 300, zb = za + 300; if (za >= EDGE || zb < stop - 4200 || za > stop) continue; const ya = rampY(za), yb = rampY(zb); panel(items, b, P, [[260, yb, zb], [-260, yb, zb], [-260, ya, za], [260, ya, za]], st('#97796a'), B, T3, { nu: 4, nv: 2, d: 7000 + za * -0.1 }); panel(items, b, P, [[260, ya + 560, za], [-260, ya + 560, za], [-260, yb + 560, zb], [260, yb + 560, zb]], st('#5a4640'), B, T3, { nu: 3, nv: 2, bias: -300 });
      for (const s of sides) { const x = s * 260, w = s < 0 ? [[x, ya, za], [x, yb, zb], [x, yb + 560, zb], [x, ya + 560, za]] : [[x, yb, zb], [x, ya, za], [x, ya + 560, za], [x, yb + 560, zb]]; panel(items, b, P, w, st('#9a7a68'), B, i % 3 ? T1 : T2, { nu: 3, nv: 4, bias: -160 }); } }
    if (stop > EDGE - 700) { const y = rampY(EDGE); panel(items, b, P, [[900, y - 1500, EDGE], [-900, y - 1500, EDGE], [-900, y, EDGE], [900, y, EDGE]], st('#7c6458'), B, T4, { nu: 6, nv: 7, d: 9000 }); for (const s of sides) panel(items, b, P, s > 0 ? [[900, y, EDGE], [262, y, EDGE], [262, y + 900, EDGE], [900, y + 900, EDGE]] : [[-262, y, EDGE], [-900, y, EDGE], [-900, y + 900, EDGE], [-262, y + 900, EDGE]], st('#7c6458'), B, T1, { nu: 3, nv: 4, d: 8999 }); boxy(items, b, P, { x0: -300, x1: 300, y0: y + 560, y1: y + 900, z0: EDGE - 60, z1: EDGE + 6 }, '#7c6458', B, -200); }
    for (const [k, z] of ARCH.entries()) { const y = rampY(z), hit = bz > z - BR * 0.92, bk = u - whenBall(z - BR * 0.92); if (z > stop - 30) continue; if (!hit) { for (const s of sides) boxy(items, b, P, { x0: s * 218 - 34, x1: s * 218 + 34, y0: y - 10, y1: y + 420, z0: z - 40, z1: z + 40 }, '#b0957e', B); boxy(items, b, P, { x0: -262, x1: 262, y0: y + 400, y1: y + 490, z0: z - 46, z1: z + 46 }, '#c0a68c', B, 3); } else { rubble(items, b, P, B, [0, y + 220, z], bk, { v: [0, 0.35, 1.1], n: 16, w: 430, h: 360, s: 1.7, floor: p => p[2] < EDGE ? rampY(p[2]) : -1e5, sp: 560, life: 2.6 }); burstDust(items, b, P, [0, y + 120, z + 60], bk, 330, 9, 0.62, 2.2); } }
    const at = [0, by, bz], fallen = bz > EDGE; if (P.view(at)[2] > -BR) { items.push({ d: depthKey(P, at) - (fallen ? 0 : 20), draw: () => { const q = P.proj([0, rampY(bz) + 2, bz]); if (!fallen && q) { b.save(); b.beginPath(); b.ellipse(q[0], q[1], BR * 1.05 * P.f / q[2], BR * 0.3 * P.f / q[2], 0, 0, tau); b.fillStyle = 'rgba(0,0,0,.45)'; b.fill(); b.restore(); } globe(b, P, at, BR, faceBall(), { R: turn(ballZr(bz), 0, 0), L: ROOM2, res: 384 }); } });
      if (!fallen) for (let i = 0; i < 8; i++) { const v = frac(u * 1.3 + i / 8), q = P.proj([(noise(i) - 0.5) * 440, rampY(bz) + 20 + 80 * v, bz + 130 + 130 * v]); if (q) items.push({ d: q[2] - 30, draw: () => billow(b, dustP()[i % 3], q[0], q[1], (70 + 90 * v) * P.f / q[2], 0.42 * sin(PI * v), i) }); } }
    fires.forEach((f, i) => torch(items, b, P, f, T, i * 2.1, B)); pair(items, b, c, P, way2, u, T, B, { back: true, ahead: 0.26, s: 1.15 }); paint(items); if (fallen && u - ballOff() > 1.1) { const q = P.proj([0, rampY(EDGE) - 1100, EDGE + 700]); if (q) lay(b, () => glow(b, q[0], q[1], 500, '#ff8a40', 0.12)); } motesIn(c, P, T, '#ffb878', 90);
  }
  const ballZr = z => z / BR, whenBall = lazy2(z => { let a = 0, b = 12; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (ballZ(m) < z) a = m; else b = m; } return a; }), ballOff = () => whenBall(EDGE);
  function lazy2(f) { const m = new Map(); return k => { let v = m.get(k); if (v === undefined) m.set(k, v = f(k)); return v; }; }

  // 3. The lock. Five stone cogs as big as houses, each with one gap; every one clicks round, holds its gap still for a
  // breath as the crown reaches it, and turns on.
  // The clockwork lock. Its missing sector has to be a real gap in the
  // engraving too. The hub sits on a different plane from the spokes.
  const gearFace = study(1200, 1200, (c, w) => {
    c.translate(w / 2, w / 2);
    for (let i = 0; i < 22; i++) {
      const a = (i + 0.5) * tau / 22;
      if (abs(atan2(sin(a), cos(a))) < NOTCH) continue;
      c.save(); c.rotate(-a);
      const p = (x, k) => [cos(k) * x, sin(k) * x];
      const inset = (r, R, k, col) => poly(c, [p(r, -k), p(R, -k), p(R, k), p(r, k)], col);
      inset(176, 477, 0.105, '#0a1d2a9e');
      inset(184, 470, 0.087, fade(c, 180, 0, 480, 0, '#34605e', '#1a353d', '#447474'));
      for (const s of sides) line(c, [p(182, 0.088 * s), p(470, 0.088 * s)], '#ffdda0b8', 4);
      if (i % 2) {
        poly(c, [[218, 0], [406, -16], [436, 0], [406, 16]], '#f6b949', '#411a11', 4);
        poly(c, [[218, 0], [406, -16], [436, 0]], '#fffbc0');
      } else for (let m = 0; m < 3; m++) sign2(c, 273 + m * 66, 0, 18, m + i, '#1c0d1b', '#a5c4b4');
      disc(c, 460, 0, 11, '#312436'); disc(c, 460, -2, 6, leaf);
      c.restore();
    }
    for (const r of [518, 537, 570]) ring2(c, 0, 0, r, '#6b3425aa', 6);
    for (let j = 0; j < 120; j++) {
      c.rotate(tau / 120);
      if (j % 3) box(c, 520, 0, 13, 4, '#ffe28d');
      else {
        disc(c, 551, 0, 14, '#32160d'); disc(c, 550, -2, 10, '#d79838'); disc(c, 547, -4, 5, '#fff3a5');
      }
    }
  });
  const boss = study(288, 288, c => {
    disc(c, 144, 144, 142, jade);
    rose(c, 144, 144, 132, '#cf7b2e', '#fff0b1', teal);
    grain.speckle(c, 288, 288, 1000, 2, [black, leaf], 0.18, 2);
  });
  function clockwork(c, P, pl) {
    const R = turn(...pl.turn), z = pl.at[2] - P.pos[2];
    if (z < 74 || z > 3200) return;
    const quad = (r, d) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([x, y]) => add(pl.at, app(R, [x, y, -d])));
    c.save(); c.globalAlpha = 0.9 * (1 - rise(z, 1350, 3200)) * rise(z, 74, 165);
    pin(c, P, quad(600, 36), gearFace(), { nu: 4, nv: 4, alpha: true });
    pin(c, P, quad(144, 67), boss(), { nu: 2, nv: 2, alpha: true });
    c.restore();
  }
  // The silver lip and the inset follow the same radius and pivot as the
  // moving blade, including the last one falling through the bridge.
  function bladeTrim(c, P, origin, angle) {
    const R = turn(0, 0, angle), z = P.view(origin)[2];
    if (z < 70 || z > 3100) return;
    const at = (t, v) => P.proj(add(origin, app(R, [sin(t) * 292 * (1 - 0.1 * v),
      -580 - cos(t) * (200 - 104 * v) + v * 6, -13 * min(1, v * 2.2)])));
    const strip = (v, u, colour) => {
      const edge = k => Array.from({ length: 21 }, (_, i) => at(lerp(-1.225, 1.225, i / 20), k));
      const q = [...edge(v), ...edge(u).reverse()];
      if (q.every(Boolean)) poly(c, q, colour);
    };
    const left = at(-1, 0), right = at(1, 0);
    if (!left || !right) return;
    c.save(); c.globalAlpha = (1 - rise(z, 1300, 3100)) * rise(z, 70, 150);
    const flash = fade(c, left[0], left[1], right[0], right[1], '#5288ae', '#dcffff', '#86c7de', '#ffffff', '#499bcd');
    strip(0.02, 0.22, flash); strip(0.26, 0.31, '#162036');
    strip(0.36, 0.88, '#0c3146cc'); strip(0.82, 0.89, '#ffd979');
    for (const s of sides) for (let i = 0; i < 5; i++) {
      const t = (i + 2) * 0.164 * s;
      const q = [at(t - 0.056, 0.6), at(t, 0.76), at(t + 0.056, 0.6), at(t, 0.44)];
      if (q.every(Boolean)) poly(c, q, i % 2 ? teal : leaf);
    }
    c.restore();
  }
  // A layered gorge below the crossing. The centre stays clear behind the
  // blade tips. Blue mist rises as the lens follows the bridge into the pit.
  const ravine = study(1600, 1200, (c, w, h) => {
    box(c, 0, 0, w, h, fade(c, 0, 0, 0, h, '#08091d', '#2d4f68', '#468e9c', '#001e34'));
    for (let j = 0; j < 3; j++) for (const s of sides) {
      c.save(); c.translate(s < 0 ? 0 : w, 0); c.scale(-s, 1);
      const a = ['#19334690', '#152338bb', '#090c1aea'][j], step = 42 + 16 * j;
      for (let i = 0; i < 12; i++) {
        const seed = i * 29 + j * 9 + s * 7, x = i * step, end = 740 - 163 * j;
        if (x > end) break;
        const top = 46 + 487 * x / end + 252 * noise(seed);
        box(c, x, top, step + 2, h - top, a);
        box(c, x + step - 6, top, 5, h - top, '#6091aa3b');
        for (let y = top; y < h; y += 123) {
          box(c, x - 5, y, step + 9, 8, a);
          box(c, x + 9, y + 15, step - 18, 60, '#04081568');
          if ((i + j) % 4 === 0) glow(c, x + step / 2, y + 57, 14, '#ff7626', 0.4);
        }
        if (i % 4 === 2) box(c, x, top, 21, h - top, fade(c, x, 0, x + 21, 0, '#79e1f200', '#92f2ff54', '#89ddee12'));
      }
      c.restore();
    }
    for (let i = 0; i < 130; i++) {
      c.save(); c.translate(w * noise(i + 2), h * (0.52 + 0.47 * noise(i + 20))); c.scale(1.8, 0.38);
      glow(c, 0, 0, 80 + 120 * noise(i), '#68bdeb', 0.14); c.restore();
    }
  });

  const WR = 640, NOTCH = 0.52, wheel = lazy(() => { const out = [], n = 22; for (let i = 0; i < n; i++) { const a0 = i * tau / n, a1 = (i + 1) * tau / n, m = (a0 + a1) / 2; if (abs(atan2(sin(m), cos(m))) < NOTCH) continue; const at = (r, a) => [cos(a) * r, sin(a) * r]; out.push(move(plate([at(150, a0 + 0.012), at(500, a0 + 0.006), at(503, m), at(500, a1 - 0.006), at(150, a1 - 0.012)], 64, i % 2 ? 'a' : 'b', { bevel: 9 }), { at: [0, 0, -32] })); if (i % 2) out.push(over(move(plate([at(230, m - 0.05), at(420, m - 0.028), at(420, m + 0.028), at(230, m + 0.05)], 10, 'g', { bevel: 3 }), { at: [0, 0, -40] }), 8), over(move(plate([at(230, m - 0.05), at(420, m - 0.028), at(420, m + 0.028), at(230, m + 0.05)], 10, 'g', { bevel: 3 }), { at: [0, 0, -40], turn: [0, PI, 0] }), 0)); }
    const N = 40; for (let i = 0; i < N; i++) { const a0 = i * tau / N, a1 = (i + 1) * tau / N, at = (r, a) => [cos(a) * r, sin(a) * r]; out.push(move(plate([at(506, a0), at(588, a0), at(588, a1), at(506, a1)], 92, 'g', { bevel: 6 }), { at: [0, 0, -46] })); } for (let i = 0; i < 20; i++) { const a = i * tau / 20; out.push(move(block(74, 66, 78, 'a', { bevel: 10 }), { at: [cos(a) * 584 - sin(a) * 0, sin(a) * 584, 0], turn: [0, 0, a - PI / 2] })); } out.push(move(lathe([[0, 0], [150, 0], [150, 26], [104, 40], [104, 92], [150, 106], [150, 132], [0, 132]], 26, 'g'), { at: [0, 0, 66], turn: [-PI / 2, 0, 0] })); return { V: join(...out).V, F: join(...out).F.filter(f => f.v.length > 2) }; });
  const LOCKS = [0, 1, 2, 3, 4].map(k => ({ z: 900 + k * 800, a: [2.3, 0.35, -1.25, 3.6, 1.35][k], t: 1.55 + k * 1.32, dir: k % 2 ? -1 : 1 })), HOLDR = 325, way3 = (() => { const K = [[-0.4, [0, 40, -300]], [0.4, [-60, 60, 250]], ...LOCKS.map(w => [w.t, [cos(w.a) * HOLDR, sin(w.a) * HOLDR, w.z]]), [8.6, [0, 60, 5000]], [9.8, [0, 0, 6000]]]; return route(K); })();
  const click = t => { const s = 0.62, k = floor(t / s), f = t / s - k; return 0.36 * (k + rise(f, 0, 0.42)); }; // a turn made in clicks
  const wheelTurn = (w, u) => { const t = u - w.t; return w.a + w.dir * (t < -0.35 ? -click(-0.35 - t) : t > 0.95 ? click(t - 0.95) : 0); };
  const ROOM3 = room({ sky: '#5a7f8c', ground: '#1c2a30', amb: 0.3, rim: '#bfe8ea', haze: ['#071318', 700, 4600, 0.97], sun: { dir: [-0.5, 0.75, -0.55], col: '#8fc4d0', power: 0.42 } }), COG = { a: rock('#5e8c85'), b: rock('#385568'), g: mats.metal('#ed943d', { metal: 0.29, rim: 0.46 }) };
  const view3 = route([[-0.4, [0, 60, -900]], [0.4, [0, 90, -520]], ...LOCKS.map(w => [w.t + 0.68, [cos(w.a) * HOLDR * 0.96, sin(w.a) * HOLDR * 0.96, w.z]]), [8.9, [0, 40, 4560]], [9.8, [0, 20, 5300]]]);
  function room3(b, c, u, T, X, Y) {
    const cr = way3(u), at = view3(u), to = mid(way3(u + 0.5), add(at, [0, 0, 900]), 0.35), P = aim(at, to, 0, { f: wide() ? 640 : 760, near: 8 }), items = [], fires = LOCKS.map(w => [0, 0, w.z - 90, 0.75]), B = lit(ROOM3, P, cr, fires, add(at, [0, 0, 500]), { n: 3, col: '#ffb45a', crown: 1.1, reach: 260, far: 300 });
    flood(b, X, Y, '#04090c', '#0a1a20', '#04090c');
    for (let j = 0; j < 9; j++) { const z = -200 + j * 760; if (z + 760 < at[2] || z > at[2] + 4600) continue; for (let i = 0; i < 14; i++) { const a0 = i * tau / 14, a1 = a0 + tau / 14, R1 = 1150, p = (a, zz) => [cos(a) * R1, sin(a) * R1, zz]; panel(items, b, P, [p(a1, z), p(a1, z + 760), p(a0, z + 760), p(a0, z)], st('#5c6a6c'), B, T4, { nu: 2, nv: 2, d: 8000 - j, two: true, fine: 9000, cut: [3, 3] }); } }
    for (const [k, w] of LOCKS.entries()) { if (w.z < at[2] - 60) continue; const pl = { at: [0, 0, w.z], turn: [0, 0, wheelTurn(w, u)] }; thing(items, b, P, wheel(), pl, B, { look: COG, r: 900, trim: clockwork }); const hold = gate(u, w.t - 0.35, w.t - 0.1, w.t + 0.7, w.t + 1); if (hold > 0) items.push({ d: depthKey(P, [0, 0, w.z]) - 30, draw: () => lay(b, () => { const e = []; for (let i = 0; i <= 10; i++) e.push([lerp(-NOTCH, NOTCH, i / 10), 498]); for (let i = 10; i >= 0; i--) e.push([lerp(-NOTCH, NOTCH, i / 10), 156]); const q = e.map(([a, r]) => P.proj([cos(a * 0.9 + w.a) * r, sin(a * 0.9 + w.a) * r, w.z - 40])); if (q.every(Boolean)) { const k = hold * clamp((q[0][2] - 260) / 500, 0, 1); line(b, [...q, q[0]], rgba(teal, 0.2 * k), 26 * P.f / q[0][2] + 3); line(b, [...q, q[0]], rgba('#bffaf4', 0.6 * k), 4 * P.f / q[0][2] + 1); } }) }); void k; }
    for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, z = 520 + i * 760; if (z < at[2] + 60) continue; thing(items, b, P, wheel(), { at: [s * 1010, (i % 3 - 1) * 420, z + 200], turn: [0, 0, s * click(u + i * 0.31) * 1.25 + i], scale: 0.62 }, B, { look: COG, r: 700 }); }
    pair(items, b, c, P, way3, u, T, B, { ahead: 0.42 }); paint(items); motesIn(c, P, T, '#bfe8ea', 120, 900);
  }

  // 4. The bridge of blades. Crescents as wide as the bridge swing through it; the last one cuts it, the stones go, and the
  // crown dives after them into a drowned hall and skims its water.
  const blade = lazy(() => { const E = (t, v) => { const a = lerp(-1.24, 1.24, t), r = lerp(1, 0.9, v), h = lerp(200, 96, v); return [sin(a) * 292 * r, -580 - cos(a) * h + (v > 0 ? 6 * v : 0)]; }, skin = s => surface((t, v) => { const q = E(s < 0 ? t : 1 - t, v); return [q[0], q[1], s * 13 * min(1, v * 2.2)]; }, 20, 3, (t, v) => v < 0.33 ? 'h' : 'a');
    return join(skin(-1), skin(1), move(block(34, 620, 34, 'd', { bevel: 6 }), { at: [0, -660, 0] }), move(block(150, 62, 46, 'g', { bevel: 9 }), { at: [0, -700, 0] }), ...sides.map(s => move(block(26, 90, 36, 'g', { bevel: 6 }), { at: [s * 62, -690, 0], turn: [0, 0, s * 0.5] })), move(block(70, 74, 70, 'g', { bevel: 10 }), { at: [0, -30, 0] })); });
  const STEEL = { a: mats.metal('#c4ccd2', { metal: 0.55 }), h: mats.metal('#f4f8fa', { metal: 0.3, spec: 2 }), d: mats.matte('#4a3626'), g: mats.metal('#b88a48', { metal: 0.5 }) }, BLADES = [900, 1500, 2100, 2700, 3300, 3900, 4500], CUTU = 7.35, WY = -1720;
  const swing = (k, u) => 0.98 * cos((u - BLADEAT[k]) * 1.9 + PI / 2 * (k % 2 ? 1 : -1)), BLADEAT = BLADES.map(z => (z - 250) / 600);
  const way4 = route([[-0.4, [0, 210, -100]], ...BLADES.slice(0, 6).map((z, k) => [BLADEAT[k], [k % 2 ? 46 : -46, 205 + 14 * (k % 2), z]]), [7.7, [0, 170, 4760]], [8.5, [0, -260, 5080]], [9.4, [0, -1180, 5420]], [10.1, [0, WY + 110, 5980]], [11.4, [70, WY + 84, 7180]], [12.8, [-80, WY + 88, 8420]], [14.6, [0, WY + 100, 10000]]]);
  const eye4 = route([[-0.4, [0, 300, -640]], [1, [0, 292, 320]], [3.5, [26, 296, 1780]], [6, [-20, 300, 3260]], [7.6, [0, 330, 4180]], [8.6, [0, 200, 4560]], [9.5, [0, -640, 4820]], [10.3, [0, WY + 250, 5400]], [11.4, [30, WY + 170, 6560]], [12.8, [-40, WY + 160, 7780]], [14.6, [0, WY + 165, 9340]]]);
  const ROOM4 = room({ sky: '#7a90ac', ground: '#141820', amb: 0.24, rim: '#d8e8ff', haze: ['#070a12', 700, 4200, 0.97], sun: { dir: [0.25, 0.95, -0.35], col: '#b8ccea', power: 0.5 } });
  function room4(b, c, u, T, X, Y) {
    const cr = way4(u), at = eye4(u), dive = gate(u, 8, 8.9, 9.5, 10.4), to = mid(way4(u + 0.35), add(at, [0, -60, 900]), 0.3), P = aim(at, to, 0, { f: 700, near: 8 }), low = rise(at[1], 0, WY + 500), items = [], glowY = WY + 26, fires = []; for (let i = 0; i < 12; i++) for (const s of sides) fires.push([s * 330, WY + 300, 5900 + i * 420, rise(cr[2] + 1300, 5900 + i * 420, 6200 + i * 420)]);
    ROOM4.haze = low > 0.5 ? ['#04161a', 600, 3600, 0.96] : ['#070a12', 700, 4200, 0.97]; ROOM4.sky = low > 0.5 ? '#5aa6a4' : '#7a90ac'; const B = lit(ROOM4, P, cr, fires, add(at, [0, 0, 700]), { n: 5, crown: 1.2, reach: 230 }); void dive; void glowY;
    flood(b, X, Y, low > 0.5 ? '#041014' : '#06080e', low > 0.5 ? '#0a2a2e' : '#0d1320', '#030508');
    if (low < 0.98) { // shafts of day, then the bridge
      b.save(); b.globalAlpha = 0.85 * (1 - low);
      b.drawImage(ravine(), -1.25 * X - 0.7 * at[0], -1.22 * Y - dive * Y * 0.22, 2.5 * X, 2.65 * Y); b.restore();
      root.SentaiKeyTurnKit.canvas.soft.shafts(b, X * 0.1, -Y * 1.2, { angle: 1.6, spread: 0.5, length: 1700, n: 6, width: 120, col: '#a8c0e8', a: 0.16 * (1 - low), t: T, seed: 8, motes: 0 });
      for (let i = -3; i < 30; i++) { const z = i * 160, t = u - CUTU + 0.35 - abs(z - 4560) / 1500 + (z > 4560 ? 0.1 : 0); if (z + 160 < at[2] - 60 && t <= 0) continue; const f = t > 0 ? 900 * t * t : 0; if (f > 2600) continue; const s = noise(i * 3.3) - 0.5, y = -f, box1 = { x0: -118 - 10 * noise(i), x1: 118 + 10 * noise(i + 4), y0: -44, y1: 0, z0: z + 2, z1: z + 158 }, tl = t > 0 ? t * 1.3 * s : 0; const xf = p => { const yy = p[1] + 22, zz = p[2] - z - 80; return [p[0] + f * 0.05 * s, y - 22 + yy * cos(tl) - zz * sin(tl) + p[0] * tl * 0.4, z + 80 + yy * sin(tl) + zz * cos(tl)]; }; if (hypot(0, y - at[1], z - at[2]) > 5000) continue; items.push({ d: depthKey(P, [0, y, z + 80]) + 60, draw() {
          crate(b, P, { ...box1, xf }, st(i % 2 ? '#657594' : '#595c6f'), B);
          if (abs(z - at[2]) < 1500 && t < 0.45) {
            const q = [[-112, 0, z + 4], [112, 0, z + 4], [112, 0, z + 156], [-112, 0, z + 156]].map(xf);
            pin(b, P, q, T3(), { nu: 2, nv: 3, alpha: true });
            for (const side of sides) seg(b, P, xf([side * 97, 0, z + 4]), xf([side * 97, 0, z + 156]), '#ffdc8aba', 3);
          }
        } });
        if (t <= 0 && i % 2 === 0) for (const sd of sides) boxy(items, b, P, { x0: sd * 112 - 9, x1: sd * 112 + 9, y0: 0, y1: 62, z0: z + 60, z1: z + 100 }, '#9aa2b0', B); if (t <= 0 && i % 4 === 1) boxy(items, b, P, { x0: -44, x1: 44, y0: -2000, y1: -44, z0: z + 30, z1: z + 130 }, '#5c6472', B, -40); }
      for (const [k, z] of BLADES.entries()) { if (z < at[2] - 40) continue; const last = k === 6, sw = last && u > CUTU - 0.6 ? lerp(swing(k, CUTU - 0.6), 0, pow(phase(u, CUTU - 0.6, CUTU), 1.6)) : swing(k, u), drop = last ? 230 * pow(phase(u, CUTU - 0.6, CUTU), 2) + 900 * max(0, u - CUTU) ** 2 : 0, piv = [0, 850 - drop, z]; thing(items, b, P, blade(), { at: piv, turn: [0, 0, sw] }, B, { look: STEEL, r: 900, from: [0, 220, z], trim: () => bladeTrim(b, P, piv, sw) }); boxy(items, b, P, { x0: -520, x1: 520, y0: 850, y1: 930, z0: z - 40, z1: z + 40 }, '#6a7280', B); const v = abs(sin((u - BLADEAT[k]) * 1.9 + PI / 2 * (k % 2 ? 1 : -1))); if (v > 0.5 && !last) items.push({ d: depthKey(P, [0, 220, z]) + 10, draw: () => { for (let g = 1; g < 4; g++) { const a = swing(k, u - 0.035 * g), l = []; for (let i = 0; i <= 10; i++) { const t = lerp(-1.22, 1.22, i / 10), p = [sin(t) * 290, -580 - cos(t) * 200]; const q = P.proj([p[0] * cos(a) - p[1] * sin(a), 850 + p[0] * sin(a) + p[1] * cos(a), z]); if (q) l.push(q); } line(b, l, rgba('#dfeaff', 0.16 * (1 - g / 4)), 12); } } }); }
      const cutT = u - CUTU; burstDust(items, b, P, [0, 10, 4500], cutT, 150, 7, 0.34, 1.4); rubble(items, b, P, B, [0, 0, 4500], cutT, { v: [0, 0.6, -0.2], n: 16, w: 200, h: 40, s: 1.2, look: IRON, sp: 480 }); if (cutT > 0 && cutT < 0.9) items.push({ d: depthKey(P, [0, 0, 4500]) - 60, draw: () => lay(b, () => { for (let i = 0; i < 60; i++) { const a = noise(i) * tau, v = 300 + 700 * noise(i + 3), q = P.proj([cos(a) * v * cutT, sin(a) * v * cutT * 0.8 + 40 - 700 * cutT * cutT, 4480]); if (q) disc(b, q[0], q[1], 3 * (1 - cutT), '#ffe2a8'); } }) }); }
    if (at[1] < 200) { // the drowned hall
      items.push({ d: 1e5, draw: () => { water(b, P, T, X, Y, { y: WY, k: 9, pace: 0.5, sun: [0.1, 0.4, 1], deep: [0.002, 0.03, 0.036], shoal: [0.02, 0.2, 0.2], sky: [0.16, 0.42, 0.42], glint: [1, 0.72, 0.36], spark: '#ffcf90', sparkle: 0.7 * rise(u, 9.8, 10.6), far: 7000, haze: [[0.016, 0.086, 0.1], 900, 4400] }); } });
      for (let i = -1; i < 13; i++) { const z = 5400 + i * 420; if (z < at[2] - 420 || z > at[2] + 4200) continue; for (const s of sides) { const lean = i === 4 && s > 0 ? 0.24 : i === 7 && s < 0 ? -0.2 : 0, x = s * 330; boxy(items, b, P, { x0: x - 52, x1: x + 52, y0: WY - 60, y1: WY + 900, z0: z + 20, z1: z + 124, xf: lean ? p => [p[0] - (p[1] - WY) * lean, p[1], p[2]] : undefined }, '#7f9a94', B); boxy(items, b, P, { x0: x - 70, x1: x + 70, y0: WY + 330, y1: WY + 372, z0: z + 2, z1: z + 142, xf: lean ? p => [p[0] - (p[1] - WY) * lean, p[1], p[2]] : undefined }, '#a8bdb0', B, 4); panel(items, b, P, s > 0 ? [[700, WY, z + 420], [700, WY, z], [700, WY + 900, z], [700, WY + 900, z + 420]] : [[-700, WY, z], [-700, WY, z + 420], [-700, WY + 900, z + 420], [-700, WY + 900, z]], st('#5f7f7a'), B, T2, { nu: 2, nv: 3, bias: -300 }); } }
      for (let i = 0; i < 16; i++) { const t = u - 9.1 - 0.18 * i, x = (noise(i * 2.7) - 0.5) * 560, z = 5150 + 90 * i + 200 * noise(i); if (t <= 0 || t > 1.8) continue; items.push({ d: depthKey(P, [x, WY, z]), draw: () => { const q = P.proj([x, WY, z]); if (!q || q[2] < 420) return; const k = P.f / q[2]; lay(b, () => { for (let j = 0; j < 24; j++) { const a = noise(j + i) * tau, h1 = (260 + 300 * noise(j * 3 + i)) * t - 420 * t * t; if (h1 < 0) continue; disc(b, q[0] + cos(a) * (30 + 130 * t) * k, q[1] - h1 * k, (5 + 7 * noise(j)) * k, rgba('#d8fff8', 0.6 * (1 - t / 1.8))); } }); ringOn(b, P, x, z, 60 + 240 * t, rgba('#cffaf2', 0.5 * (1 - t / 1.8)), 4 * k + 1, WY + 3, 30); } }); }
      if (u > 9.9) items.push({ d: depthKey(P, cr) + 40, draw: () => lay(b, () => { const age = n => way4(u - n * 0.035); for (const s of sides) { const l = []; for (let n = 0; n < 26; n++) { const p = age(n), q = P.proj([p[0] + s * (16 + n * 11), WY + 3 + 26 * sin(PI * min(1, n / 9)), p[2]]); if (q) l.push(q); } if (l.length > 2) { line(b, l, 'rgba(190,255,246,.28)', 14); line(b, l, 'rgba(230,255,250,.42)', 3); } } for (let j = 0; j < 70; j++) { const v = frac(noise(j) + u * 1.5), p = age(v * 16), q = P.proj([p[0] + (noise(j + 3) - 0.5) * (60 + 300 * v), WY + 8 + 190 * v * (1 - v) * (0.4 + noise(j + 6)), p[2]]); if (q) disc(b, q[0], q[1], (3 + 5 * noise(j + 9)) * P.f / q[2], rgba('#e6fffa', 0.6 * (1 - v))); } }) }); }
    fires.forEach((f, i) => at[1] < -200 && torch(items, b, P, f, T, i * 2.3, B)); pair(items, b, c, P, way4, u, T, B, { ahead: 0.38 }); paint(items); motesIn(c, P, T, low > 0.5 ? '#a8f0e4' : '#d0dcf4', 110);
  }
  // 5. The guardians. Two ranks of stone sentries, taller than the hall of the door, and each knocks down the next. We fly
  // backwards ahead of them; the last one falls across our way.
  const GS = 1.75, GAP = 640, FALL0 = 0.35, STEPT = 0.86, ranks = sides.flatMap(s => Array.from({ length: 9 }, (_, k) => ({ s, k, x: s * 455, z: 300 + k * GAP + (s > 0 ? GAP / 2 : 0), t: FALL0 + (k + (s > 0 ? 0.5 : 0)) * STEPT })));
  const lean = t => t <= 0 ? 0 : t < 0.98 ? 0.55 * pow(t / 0.98, 2.3) : 0.55 + 0.8 * pow(phase(t, 0.98, 1.75), 1.5); // tips, meets the next one, slides down its back
  const way5 = u => { const z = 120 + 60 * min(u, 1) + (u > 0.4 ? 745 * ramp2(u - 0.4, 0.9) : 0); return [120 * sin(u * 1.25), 330 + 70 * sin(u * 0.9 + 1), z]; }, ramp2 = (t, k) => t < k ? t * t / (2 * k) : t - k / 2;
  const ROOM5 = room({ sky: '#90809a', ground: '#3a2a2c', amb: 0.3, rim: '#ffd8b0', haze: ['#140d14', 900, 4700, 0.95], sun: { dir: [-0.62, 0.7, 0.42], col: '#ffc890', power: 0.62 } }), GUARDS = stoneLook('#879391', '#263346', '#e2a250');
  function room5(b, c, u, T, X, Y) {
    const cr = way5(u), cz = cr[2] + 620 + 130 * rise(u, 0, 2), end = rise(u, 9.3, 10.6), shake = u > FALL0 + 1 ? 5 * abs(sin(u * PI / (STEPT / 2))) * (1 - rise(u, 11, 12)) : 0, P = aim([-60 + 150 * sin(u * 0.5), 250 + 90 * sin(u * 0.4) - 60 * end + shake, cz], [30 * sin(u * 0.8), 470 - 60 * end, cz - 1000], 0, { f: wide() ? 610 : 640, near: 8 }), items = [], fires = []; for (let i = 0; i < 17; i++) for (const s of sides) fires.push([s * 860, 260, 200 + i * 560, 0.9]);
    const B = lit(ROOM5, P, cr, fires, [0, 300, cz - 900], { n: 5, crown: 1.1, reach: 260, far: 420 }); flood(b, X, Y, '#0d0810', '#241620', '#0c0709');
    root.SentaiKeyTurnKit.canvas.soft.shafts(b, X * 0.7, -Y * 1.2, { angle: 2.05, spread: 0.5, length: 1900, n: 7, width: 130, col: '#ffc890', a: 0.2, t: T, seed: 14, motes: 0 });
    for (let i = -3; i < 18; i++) { const z = i * 560; if (z > cz || z < cz - 5000) continue; panel(items, b, P, [[1000, 0, z + 560], [-1000, 0, z + 560], [-1000, 0, z], [1000, 0, z]], st(i % 2 ? '#8b7b70' : '#7f7068'), B, T3, { nu: 6, nv: 3, d: 8000 - i * -1, cut: [6, 4] }); for (const s of sides) { const x = s * 960, w = s < 0 ? [[x, 0, z], [x, 0, z + 560], [x, 700, z + 560], [x, 700, z]] : [[x, 0, z + 560], [x, 0, z], [x, 700, z], [x, 700, z + 560]]; panel(items, b, P, w, st('#83746c'), B, T4, { nu: 3, nv: 3, bias: -500 }); panel(items, b, P, w.map(p => [p[0], p[1] + 700, p[2]]), st('#6c5f5a'), B, T1, { nu: 2, nv: 2, bias: -500 }); boxy(items, b, P, { x0: s * 940 - 44, x1: s * 940 + 44, y0: 0, y1: 1400, z0: z - 40, z1: z + 40 }, '#988a7c', B); } }
    for (const g of ranks) { if (g.z > cz + 80 || g.z < cz - 4600) continue; const t = u - g.t, a = lean(t), hit = t - 0.98, down = t - 1.75, G = guard(), R = turn(a, PI, 0), pivot = [g.x, 0, g.z + 85 * GS], at = add(pivot, app(R, [0, 0, 85 * GS])); // it tips over its toes
      const headOff = hit > 0 && (g.k * 3 + (g.s > 0 ? 1 : 0)) % 2 === 0, M = headOff ? G.body2 : G.all; boxy(items, b, P, { x0: g.x - 210, x1: g.x + 210, y0: -4, y1: 6, z0: g.z - 190, z1: g.z + 190 }, '#6c5f56', B, -100);
      thing(items, b, P, M, { at, R, scale: GS }, B, { look: GUARDS, r: 1300, from: add(at, app(R, [0, 330 * GS, 0])) });
      if (headOff) { const h = 0.55, R0 = turn(h, PI, 0), p0 = add(pivot, app(R0, [0, 540 * GS, 85 * GS])), v = [g.s * -190, 210, 720], y = max(52 * GS, p0[1] + v[1] * hit - 520 * hit * hit), roll1 = y > 53 * GS ? hit : hit; if (hit < 4) thing(items, b, P, G.headOnly, { at: [p0[0] + v[0] * hit, y, p0[2] + v[2] * hit], turn: [0.55 + roll1 * 2.6, PI + hit * 0.7, hit], scale: GS }, B, { look: GUARDS, r: 300 }); }
      if (hit > 0 && hit < 2.6) { const p = add(pivot, app(turn(0.55, PI, 0), [0, 470 * GS, 85 * GS])); rubble(items, b, P, B, p, hit, { v: [-g.s * 0.2, 0.2, 0.8], n: 9, w: 260, h: 160, s: 1.7, look: GUARDS, floor: () => 0, sp: 460, life: 2.6 }); burstDust(items, b, P, p, hit, 230, 5, 0.42, 1.9); }
      if (down > -0.05) burstDust(items, b, P, [g.x, 20, g.z + 700], down, 420, 7, 0.5, 2.6);
    }
    if (u > 9.1) { const t = u - 9.1, a = 1.36 * pow(phase(t, 0, 1.25), 2.1), R = mul(turn(0, -PI / 2, 0), turn(a, PI, 0)), piv = [-600, -40, 7560]; void R; const Rz = mul(turn(0, 0, -a), turn(0, PI / 2 + PI, 0)); thing(items, b, P, guard().all, { at: piv, R: Rz, scale: GS * 1.15 }, B, { look: GUARDS, r: 1500, from: [0, 200, 7560] }); burstDust(items, b, P, [120, 30, 7500], t - 1.25, 620, 12, 0.85, 2.6); }
    fires.forEach((f, i) => torch(items, b, P, f, T, i * 1.9, B, 1.5)); pair(items, b, c, P, way5, u, T, B, { back: true, ahead: 0.24, s: 1.35 }); paint(items); motesIn(c, P, T, '#ffd8a8', 120);
  }

  // 6. Three doors. The needle goes round, doubts, and picks; the other two show what they were.
  const PICK = 3.1, way6 = route([[-0.3, [0, 220, -260]], [1.2, [0, 230, 420]], [3.0, [0, 236, 620]], [4.3, [-90, 230, 700]], [5.4, [-430, 226, 1260]], [6.6, [-470, 220, 1900]]]), ROOM6 = room({ sky: '#6a8088', ground: '#2c2a26', amb: 0.3, haze: ['#0b0f12', 800, 3400, 0.95] });
  const spinNeedle = u => u < 0.9 ? 0.1 * sin(u * 4) : u < 2.3 ? lerp(0, tau * 1.18, ease(phase(u, 0.9, 2.3))) : u < PICK ? lerp(0.18 * tau, -0.02 * tau, ease(phase(u, 2.3, 2.7))) + 0.07 * sin((u - 2.7) * 9) : lerp(-0.02 * tau, -0.72, ease(phase(u, PICK, PICK + 0.4)));
  function room6(b, c, u, T, X, Y) {
    const cr = way6(u), go = rise(u, 4.2, 6.4), P = aim([lerp(30, -330, go), lerp(270, 240, go), lerp(-330 + 460 * rise(u, 0, 2), 1120, go * go)], [lerp(0, -470, rise(u, 3.6, 5)), 262, lerp(1400, 2200, go)], 0, { f: wide() ? 640 : 560, near: 8 }), items = [], D = [[-460, 0], [0, 1], [460, 2]], Z = 1500, fires = [[-240, 330, Z - 30, 1], [240, 330, Z - 30, 1], [-760, 330, 1100, 1], [760, 330, 1100, 1]], fire = gate(u, 3.9, 4.2, 6.4, 6.8), more = [{ at: [470, 240, Z + 40], col: '#ff7a30', power: 1.8 * fire, reach: 380 }, { at: [-460, 240, Z + 160], col: '#7ff6e6', power: 1.4 * rise(u, PICK + 0.2, PICK + 0.9), reach: 340 }], B = lit(ROOM6, P, cr, fires, [0, 250, 1200], { n: 4, crown: 1.1, reach: 260, more, far: 380 });
    flood(b, X, Y, '#07090b', '#101417', '#060606'); for (let i = -2; i < 6; i++) { const z = i * 300; panel(items, b, P, [[-900, 0, z], [900, 0, z], [900, 0, z + 300], [-900, 0, z + 300]], st(i % 2 ? '#7d7f78' : '#888a80'), B, T3, { nu: 6, nv: 2, d: 7000 - i, cut: [6, 3] }); panel(items, b, P, [[-900, 780, z + 300], [900, 780, z + 300], [900, 780, z], [-900, 780, z]], st('#4c504e'), B, T3, { nu: 3, nv: 1, d: 6990 - i }); for (const s of sides) { const x = s * 900; panel(items, b, P, s < 0 ? [[x, 0, z], [x, 0, z + 300], [x, 780, z + 300], [x, 780, z]] : [[x, 0, z + 300], [x, 0, z], [x, 780, z], [x, 780, z + 300]], st('#767a74'), B, T2, { nu: 2, nv: 4, bias: -200 }); } }
    const wallz = (x0, x1, y0, y1, tex) => panel(items, b, P, [[x0, y0, Z], [x1, y0, Z], [x1, y1, Z], [x0, y1, Z]], st('#8a8c82'), B, tex, { nu: 3, nv: 3 }); wallz(-900, -590, 0, 460, T1); wallz(-330, -130, 0, 460, T1); wallz(130, 330, 0, 460, T1); wallz(590, 900, 0, 460, T1); wallz(-900, -300, 460, 780, T2); wallz(-300, 300, 460, 780, T2); wallz(300, 900, 460, 780, T2);
    for (const [x, k] of D) { items.push({ d: depthKey(P, [x, 230, Z]) + 90, draw: () => { b.save(); trace(b, P, [[x - 130, 0, Z], [x + 130, 0, Z], [x + 130, 460, Z], [x - 130, 460, Z]]); b.clip(); b.fillStyle = '#040506'; b.fillRect(-X * 2, -Y * 2, X * 4, Y * 4); const m = P.proj([x, 230, Z + 500]); if (m) { if (k === 0) lay(b, () => { const a = rise(u, PICK, PICK + 0.8); glow(b, m[0], m[1], 460 * P.f / m[2], teal, 0.8 * a); glow(b, m[0], m[1], 200 * P.f / m[2], '#d8fffa', 0.6 * a); }); if (k === 2 && fire > 0) { const q = P.proj([x, 0, Z + 60]); if (q) for (let j = 0; j < 3; j++) flames(b, q[0] + (j - 1) * 70 * P.f / q[2], q[1] + 10, 190 * P.f / q[2], (520 + 60 * j) * P.f / q[2] * fire, T, { seed: j * 5, a: fire, glowing: 0.3 }); } } b.restore(); } });
      for (const s of sides) {
        const a = x + s * 152;
        panel(items, b, P, [[a - 20, 0, Z - 61], [a + 20, 0, Z - 61], [a + 20, 470, Z - 61], [a - 20, 470, Z - 61]],
          st('#5f423e'), B, SIGNS, { bias: 61, nu: 1, nv: 2 });
      }
      for (const s of sides) boxy(items, b, P, { x0: x + s * 152 - 24, x1: x + s * 152 + 24, y0: 0, y1: 480, z0: Z - 60, z1: Z + 10 }, '#a5a698', B, 6); boxy(items, b, P, { x0: x - 200, x1: x + 200, y0: 470, y1: 560, z0: Z - 74, z1: Z + 10 }, '#b2b3a2', B, 8); const wq = [[x - 90, 480, Z - 75], [x + 90, 480, Z - 75], [x + 90, 552, Z - 75], [x - 90, 552, Z - 75]]; items.push({ d: depthKey(P, [x, 510, Z - 75]) - 30, draw: () => pin(b, P, wq, badge(k), { nu: 3, nv: 2, alpha: true }) });
      if (k === 1) { const t = u - 3.45, y = max(0, 470 - 1500 * max(0, t) ** 2); if (t > -0.1) { boxy(items, b, P, { x0: x - 128, x1: x + 128, y0: y, y1: y + 470, z0: Z - 40, z1: Z + 30 }, '#6e716a', B, 2); if (t > 0.56) burstDust(items, b, P, [x, 10, Z - 60], t - 0.56, 240, 6, 0.5, 1.8); } } }
    if (fire > 0) lay(c, () => spot(c, P, [460, 230, Z - 30], 520, ember, 0.4 * fire)); fires.forEach((f, i) => torch(items, b, P, f, T, i * 3.1, B)); const na = spinNeedle(u); pair(items, b, c, P, way6, u, T, B, { s: 1.05, ns: 1.35 + 0.5 * gate(u, 0.6, 1.2, 3.8, 4.4), needleAt: v => v < 4 ? add(way6(v), [0, 118, 60]) : mid(add(way6(v), [0, 118, 60]), way6(v + 0.4), rise(v, 4, 4.8)), needleDir: () => u < 4.2 ? [sin(na), 0.04, cos(na)] : sub(way6(u + 0.4), way6(u + 0.2)) }); paint(items); motesIn(c, P, T, '#c8e8e4', 100);
  }
  const badge = lazy2(k => texture(180, 72, (c, w, h) => {
    box(c, 0, 0, w, h, '#0e323b'); box(c, 0, 0, w, 5, leaf); box(c, 0, h - 5, w, 5, leaf);
    sign2(c, w / 2, h / 2, 26, [1, 0, 4][k], black, leaf); for (const s of sides) sign2(c, w / 2 + s * 62, h / 2, 15, 2, 'rgba(255,240,210,.4)', 'rgba(0,0,0,.7)'); }));

  // 7. The hourglass room. The door drops, sand pours from four mouths and the roof comes down on its spikes; the only way
  // out is a slot in the roof the shape of the crown.
  const sandY = u => 470 * ease(phase(u, 1.6, 9.0)) - 30, roofY = u => 830 - 210 * ease(phase(u, 2.4, 8.4)), SLOT = 8.55, HATCH = [8.9, 9.9], way7 = route([[-0.3, [-60, 200, -520]], [1.0, [0, 220, -60]], [3, [120, 270, 60]], [5, [-110, 380, 30]], [7, [70, 490, -30]], [8.2, [0, 560, 0]], [SLOT, [0, 612, 0]], [9.4, [0, 616, 0]], [10.8, [0, 1300, 0]]]);
  const ROOM7 = room({ sky: '#9a8a70', ground: '#5a4024', amb: 0.32, haze: ['#1a1008', 900, 2600, 0.8] }), RS = 430, SAND = mats.matte('#cda671', { wrap: 0.35 });
  const roofMesh = lazy(() => { const bits = []; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) if (hypot(i, j) > 1.7) bits.push(move(lathe([[0, -120], [21, 0]], 5, 'h'), { at: [i * 94, 0, j * 94] })); return [-1, 1].map(s => join(...bits.map(M => ({ V: M.V, F: M.V[0] && sign(M.V[0][0] || 1) === s ? M.F : [] })))); });
  const mouths = [[-250, -250], [250, -250], [-250, 250], [250, 250]];
  function room7(b, c, u, T, X, Y) {
    const cr = way7(u), sy = sandY(u), ry = roofY(u), open = rise(u, ...HATCH), up = rise(u, 9.5, 10.8), eye = [lerp(-250, 0, up) + 40 * sin(u * 0.5), max(250, sy + 130) + 560 * up * up, lerp(-385, -150, up)], P = aim(eye, [lerp(60, 0, up), lerp(max(330, sy + 210), 1700, up), lerp(140, 30, up)], 0, { f: wide() ? 560 : 520, near: 8 }), items = [], fires = [[-300, 330, 404, 1 - rise(sy, 260, 330)], [300, 330, 404, 1 - rise(sy, 260, 330)], [-404, 330, 120, 1 - rise(sy, 260, 330)], [404, 330, 120, 1 - rise(sy, 260, 330)]], B = lit(ROOM7, P, cr, fires, [0, 300, 100], { n: 4, crown: 0.8, reach: 300, far: 330, more: [{ at: [0, ry + 200, 0], col: '#fff0c8', power: 0.7 * open, reach: 420 }] });
    flood(b, X, Y, '#0c0805', '#1a1109', '#0c0805');
    const wl = [[[-RS, RS], [RS, RS]], [[RS, RS], [RS, -RS]], [[RS, -RS], [-RS, -RS]], [[-RS, -RS], [-RS, RS]]]; for (const [k, [p, q]] of wl.entries()) for (const [y0, y1, tex] of [[0, 330, T1], [330, 620, T2], [620, 960, T1]]) for (const h of [0, 1]) { const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], a = h ? m : p, e = h ? q : m; panel(items, b, P, [[a[0], y0, a[1]], [e[0], y0, e[1]], [e[0], y1, e[1]], [a[0], y1, a[1]]], st('#a88f6c'), B, tex, { nu: 3, nv: 3, d: 6000 - k }); }
    { const y = 420 * (1 - pow(rise(u, 0.5, 0.9), 2)), q = [[-90, y - 10, -RS + 2], [90, y - 10, -RS + 2]]; void q; } // the door behind us has dropped
    // sand: a level that rises, with a cone under each mouth
    const cone = (x, z) => { let h1 = 0; for (const [a, d] of mouths) h1 = max(h1, (d < 0 ? 90 : 190) * exp(-hypot(x - a, z - d) / 105) * rise(u, 1.4, 3) * (1 - 0.6 * rise(u, 7, 9.5))); return sy + h1 + 7 * fbm(x / 60 + u * 0.05, z / 60, 2); }, n = 18; if (sy > -28) for (let j = n - 1; j >= 0; j--) for (let i = 0; i < n; i++) { const f = k => -RS + 2 * RS * k / n, w = [[f(i), f(j)], [f(i + 1), f(j)], [f(i + 1), f(j + 1)], [f(i), f(j + 1)]].map(([x, z]) => [x, cone(x, z), z]), v = w.map(P.view); if (v.some(q => q[2] <= P.near)) continue; const s = v.map(P.screen); if (area(s) >= 0) continue; const nn = norm(cross(sub(w[3], w[0]), sub(w[1], w[0]))); items.push({ d: 5000 + hypot(...v[0]) * 0.5, draw: () => fillLit(b, s, w.map(p => shine(SAND, nn[1] < 0 ? nn.map(q => -q) : nn, p, B))) }); }
    if (sy < 20) panel(items, b, P, [[-RS, 0, -RS], [RS, 0, -RS], [RS, 0, RS], [-RS, 0, RS]], st('#a08a68'), B, T3, { nu: 6, nv: 6, d: 5900 });
    for (const [k, [x, z]] of mouths.entries()) { if (z < 0) continue; const on = rise(u, 1.2 + k * 0.12, 1.8 + k * 0.12) * (1 - rise(u, 9.6, 10.2)), y1 = lerp(ry - 20, cone(x, z), rise(u, 1.2 + k * 0.12, 1.75 + k * 0.12)); if (on <= 0) continue; items.push({ d: depthKey(P, [x, 300, z]), draw: () => { const a = P.proj([x, ry - 10, z]), e = P.proj([x, y1, z]); if (!a || !e) return; const w0 = 26 * P.f / a[2] * on, w1 = 40 * P.f / e[2] * on; poly(b, [[a[0] - w0, a[1]], [a[0] + w0, a[1]], [e[0] + w1, e[1]], [e[0] - w1, e[1]]], fade(b, e[0] - w1, 0, e[0] + w1, 0, '#8a6430', '#f0c67c', '#a87c40')); for (let i = 0; i < 46; i++) { const v = frac(noise(i + k * 50) + u * 1.5), yy = lerp(a[1], e[1], v * v), ww = lerp(w0, w1, v) * 1.5; disc(b, lerp(a[0], e[0], v) + (noise(i * 3 + k) - 0.5) * 2 * ww, yy, 1.2 + 2 * noise(i), i % 2 ? '#ffe0a0' : '#b88848'); } glow(b, e[0], e[1], 130 * P.f / e[2], '#e8bc74', 0.3 * on); } }); }
    // the roof: two halves on spikes, with the slot between them
    for (const s of sides) { const dx = s * 440 * open; panel(items, b, P, (s < 0 ? [[-RS, ry, RS], [0, ry, RS], [0, ry, -RS], [-RS, ry, -RS]] : [[0, ry, RS], [RS, ry, RS], [RS, ry, -RS], [0, ry, -RS]]).map(p => [p[0] + dx, p[1], p[2]]), st('#8c785a'), B, T3, { nu: 5, nv: 8, bias: -120, d: 1200 }); if (open < 0.9) thing(items, b, P, roofMesh()[s < 0 ? 0 : 1], { at: [dx, ry, 0] }, B, { look: SPIKES, r: 900, from: [s * 200, ry - 60, 100] }); if (open > 0) boxy(items, b, P, { x0: (s < 0 ? -RS : 0) + dx, x1: (s < 0 ? 0 : RS) + dx, y0: ry + 1, y1: ry + 60, z0: -RS, z1: RS }, '#a08a68', B, -130); }
    items.push({ d: 1100, draw: () => { if (open > 0.6) return; const k = 1.12, V = [[194, 58], [148, 12], [168, 16], [200, 48], [232, 16], [252, 12], [206, 58]].map(([x, y]) => [(x - 200) * k, ry - 1.5, (35 - y) * k]), g = rise(u, SLOT, SLOT + 0.4); face(b, P, V, g > 0 ? tint('#0a0603', '#ffd87a', g) : '#0a0603', rgba('#ffe0a0', 0.5 + 0.5 * g), 3); for (const r of [84, 104]) { const l = []; for (let i = 0; i <= 40; i++) { const q = P.proj([cos(i * tau / 40) * r, ry - 1.5, sin(i * tau / 40) * r]); if (q) l.push(q); } line(b, l, rgba(tint('#3a2410', '#ffe0a0', g), 0.95), 4); } if (g > 0) lay(b, () => spot(b, P, [0, ry - 6, 0], 300, '#ffd070', 0.6 * g * (1 - open))); } });
    if (open > 0) items.push({ d: 5995, draw: () => { const q = P.proj([0, ry + 700, 0]); if (q) lay(b, () => { glow(b, q[0], q[1], 900 * P.f / q[2], '#ffe8b8', 0.7 * open); }); } });
    fires.forEach((f, i) => torch(items, b, P, f, T, i * 3.3, B)); const flat = rise(u, 7.6, 8.4) * (1 - rise(u, 9.5, 10.2)); pair(items, b, c, P, way7, u, T, B, { s: 1.12, R: turn(-PI / 2 * flat, 0, 0.14 * sin(T * 2) * (1 - flat)), needleAt: v => add(way7(v), [70 * (1 - rise(v, 9.4, 10)), 96 * (1 - rise(v, 7.6, 8.4)) + 0, 40]), needleDir: () => u < 5.2 ? [sin(u * 1.4) * (1 - rise(u, 4, 5.2)), 0.2 + 2 * rise(u, 4, 5.2), 0.3] : [0.02, 1, 0.05] }); paint(items); motesIn(c, P, T, '#f4cf8c', 170, 520);
  }
  const SPIKES = { h: mats.metal('#b8aea0', { metal: 0.45 }) };

  // 8. The great stair, down into the dark, with the sea coming after us and putting the torches out one by one. A slab
  // falls behind the crown, and the water breaks on it.
  const TREAD = 92, RISE = 50, stairY = z => -RISE * floor(z / TREAD), slope8 = z => -RISE * z / TREAD, way8 = u => { const z = 100 + 690 * u; return [90 * sin(u * 1.6) * (1 - rise(u, 7, 8.4)), slope8(z) + 190 + 16 * sin(u * 3), z]; }, wet = u => 100 + 690 * u - lerp(1500, 330, rise(u, 0, 7.6)), GATEZ = 6050, SHUT = 8.95;
  const ROOM8 = room({ sky: '#8aa0b0', ground: '#3a4248', amb: 0.42, haze: ['#070c11', 800, 4300, 0.96] });
  function room8(b, c, u, T, X, Y) {
    const cr = way8(u), camz = 100 + 690 * u + 470, P = aim([40 * sin(u * 0.7), slope8(camz) + 250, camz], [0, slope8(camz - 900) + 190, camz - 900], 0, { f: 660, near: 8 }), wz = min(wet(u), GATEZ - 40 + 0), items = [], fires = []; for (let i = 0; i < 24; i++) for (const s of sides) { const z = 160 + i * 290; if (abs(z - GATEZ) > 120) fires.push([s * 372, slope8(z) + 330, z, 1 - rise(wz, z - 60, z + 60)]); }
    const B = lit(ROOM8, P, cr, fires, [0, slope8(camz - 700) + 220, camz - 700], { n: 6, power: 0.45, more: [{ at: [0, slope8(wz) + 260, wz + 160], col: '#7fe6e0', power: 0.8, reach: 330 }] }); flood(b, X, Y, '#04070a', '#0a1218', '#04070a');
    const i1 = floor(camz / TREAD); for (let i = i1 - 44; i <= i1; i++) { const z = i * TREAD, y = -RISE * i; if (z + TREAD < wz - 60 && u < SHUT) continue; panel(items, b, P, [[420, y, z + TREAD], [-420, y, z + TREAD], [-420, y, z], [420, y, z]], st(i % 2 ? '#aeb6bb' : '#a0a9af'), B, null, { nu: 5, nv: 1, d: 9000 - i * -10 }); panel(items, b, P, [[420, y - RISE, z + TREAD], [-420, y - RISE, z + TREAD], [-420, y, z + TREAD], [420, y, z + TREAD]], st('#5a646d'), B, null, { nu: 5, nv: 1, d: 9000 - i * -10 - 5 }); }
    for (let i = 0; i < 26; i++) { const z = i * 290; if (z > camz || z < camz - 4600) continue; const ya = slope8(z), yb = slope8(z + 290); for (const s of sides) { const x = s * 420, w = s < 0 ? [[x, ya - 60, z], [x, yb - 60, z + 290], [x, yb + 620, z + 290], [x, ya + 620, z]] : [[x, yb - 60, z + 290], [x, ya - 60, z], [x, ya + 620, z], [x, yb + 620, z + 290]]; panel(items, b, P, w, st('#7d8892'), B, i % 2 ? T1 : T2, { nu: 2, nv: 4, bias: -260 }); if (i % 3 === 0) boxy(items, b, P, { x0: s * 392 - 30, x1: s * 392 + 30, y0: ya - 60, y1: ya + 700, z0: z + 120, z1: z + 180 }, '#97a2aa', B); } if (i % 3 === 0) boxy(items, b, P, { x0: -420, x1: 420, y0: ya + 590, y1: ya + 670, z0: z + 120, z1: z + 180 }, '#77828c', B); }
    // the sea: a front that climbs, curls and tears itself to foam on the steps
    if (u < SHUT + 0.06) { const n = 16, m = 8, front = (i, j) => { const x = -420 + 840 * i / n, v = j / m, w1 = 40 * sin(i * 0.9 + T * 5) + 26 * sin(i * 1.7 - T * 6.3), z = wz + w1 + 150 * sin(v * PI) * 0.9 - 130 * v * v + 60 * v ** 5, y = slope8(wz) - 50 + (500 + 56 * sin(i * 0.7 + T * 3.7)) * v; return [x, y, z]; }; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const w = [front(i + 1, j), front(i, j), front(i, j + 1), front(i + 1, j + 1)], v = w.map(P.view); if (v.some(q => q[2] <= P.near)) continue; const nn = norm(cross(sub(w[3], w[0]), sub(w[1], w[0]))), s = v.map(P.screen), f = j / m, foam = clamp((f - 0.72) * 3.4 + (j === 0 ? 0.7 : 0), 0, 1); items.push({ d: hypot(...mid(v[0], v[2], 0.5)), draw: () => fillLit(b, s, [[i + 1, j], [i, j], [i, j + 1], [i + 1, j + 1]].map(([x, y], z) => { const p = w[z], k = shine(SEA8, norm(cross(sub(front(x, y + 0.5), front(x, y - 0.5)), sub(front(x - 0.5, y), front(x + 0.5, y)))), p, B); void nn; return [0, 1, 2].map(q => min(1, lerp(k[q], [0.86, 0.97, 0.96][q], foam))); })) }); }
      for (let i = 0; i < 44; i++) { const x = -410 + 820 * noise(i * 1.9), top = i % 3, v = frac(noise(i) + u * 1.5), p = [x, slope8(wz) + (top ? 420 : 10) + 90 * v, wz + (top ? -20 : 150) + 130 * v], q = P.proj(p); if (q && q[2] > 60) items.push({ d: q[2] - 30, draw: () => billow(c, foamP()[i % 2], q[0], q[1], (54 + 74 * v) * P.f / q[2], 0.42 * sin(PI * v), i) }); }
      items.push({ d: depthKey(P, [0, slope8(wz) + 200, wz]) - 160, draw: () => { for (let i = 0; i < 130; i++) { const v = frac(noise(i * 2.3) + u * (0.9 + noise(i))), q = P.proj([-430 + 860 * noise(i * 1.3), slope8(wz) + 290 * noise(i + 7) + 420 * v - 330 * v * v, wz + 80 + 420 * v]); if (q && q[2] > 40) disc(b, q[0], q[1], min(9, (3 + 5 * noise(i + 2)) * P.f / q[2]), rgba('#e4fffb', 0.75 * (1 - v))); } } }); }
    // the slab
    { const z = GATEZ, y = slope8(z), t = u - SHUT + 0.42, dy = 560 * (1 - clamp(t / 0.42, 0, 1) ** 2), hit = u - SHUT; for (const s of sides) boxy(items, b, P, { x0: s * 330 - 100, x1: s * 330 + 100, y0: y - 80, y1: y + 700, z0: z - 50, z1: z + 50 }, '#9aa5ac', B); boxy(items, b, P, { x0: -430, x1: 430, y0: y + 470, y1: y + 720, z0: z - 56, z1: z + 56 }, '#a8b3b8', B, 4); if (t > 0) { const w = [[230, y - 90 + dy, z + 20], [-230, y - 90 + dy, z + 20], [-230, y + 480 + dy, z + 20], [230, y + 480 + dy, z + 20]]; items.push({ d: depthKey(P, [0, y + 200, z]), draw: () => { b.save(); trace(b, P, [[230, y - 90, z + 20], [-230, y - 90, z + 20], [-230, y + 470, z + 20], [230, y + 470, z + 20]]); b.clip(); slab(b, P, w, st('#8d979e'), B, { nu: 4, nv: 5, tex: T2(), cut: [5, 6] }); b.restore(); } }); }
      if (hit > 0) { burstDust(items, b, P, [0, y - 60, z + 70], hit, 260, 7, 0.4, 1.6); for (let i = 0; i < 9; i++) { const sx = (noise(i * 3) - 0.5) * 2, x = sx > 0 ? 226 : -226, y1 = y + 440 * noise(i + 4) - 40; items.push({ d: depthKey(P, [x, y1, z + 30]) - 30, draw: () => lay(b, () => { for (let k = 0; k < 14; k++) { const v = frac(noise(k + i * 9) + u * 2.2), q = P.proj([x - sign(x) * 90 * v, y1 + 40 * v - 240 * v * v, z + 30 + 330 * v]); if (q) disc(b, q[0], q[1], (3 + 5 * noise(k)) * P.f / q[2], rgba('#d4fff8', 0.7 * (1 - v) * min(1, hit * 3))); } }) }); } } }
    fires.forEach((f, i) => torch(items, b, P, f, T, i * 1.3, B)); pair(items, b, c, P, way8, u, T, B, { back: true, ahead: 0.24, s: 1.35 }); paint(items); motesIn(c, P, T, '#c8ece8', 90);
  }
  const SEA8 = mats.paint('#1f8a94', { spec: 1, gloss: 34, wrap: 0.4, two: true }), foamP = lazy(() => [0, 1].map(i => puff(i * 5 + 90, { hi: '#ffffff', mid: '#e6f6f4', lo: '#9cc8cc', lobes: 70 })));
  // ---- Act 3. The altar is a brow. A small round room, a block of stone with a slot in its face, and a needle that will not
  // point at the crown: it points straight down. Then the floor goes, and ring after ring of torches lights the shaft below,
  // with the giant standing in it, stone from head to foot. All in the robot's own units, its soles at y = 0, facing -z. ----
  const FLOORY = 448, CR = 270, SR = 1500, TOPY = 1150, TIP = [ACT3 + 9.2, ACT3 + 10.8], CRACK = ACT3 + 12, FALLS = ACT3 + 13.2, RINGT = ACT3 + 14.6, DOCK = [ACT3 + 27.6, ACT3 + 30.2], LOCKT = 170.2, SHED = LOCKT + 1.1, AWAKE = [LOCKT + 7.6, LOCKT + 10.4], SEA3 = 180.5, RISEUP = 187.2;
  const rigs = lazy(() => ({ a: robotRig(26), b: robotRig(27) }));
  // The giant as loose solids, each with its bone, its middle and the moment its stone breaks.
  const bits3 = lazy(() => { const out = [], rg = rigs().b; for (const bone in rg.bones) for (const M of solidsOf(rg.bones[bone])) { const m = [0, 0, 0]; for (const v of M.V) for (let i = 0; i < 3; i++) m[i] += v[i] / M.V.length; const h = REST_[bone] + m[1], k = out.length, big = max(...M.V.map(v => hypot(...sub(v, m)))); out.push({ bone, M, C: { V: M.V.map(v => sub(v, m)), F: M.F }, m, h, big, crest: bone === 'head' && h > 476 && M.F.some(f => f.m === 'gold'), t: SHED + (1 - h / 535) * 5.6 + 0.9 * noise(k * 3.7), n: k }); } return out; });
  const REST_ = { hips: 241, chest: 252, head: 436, armL: 397, armR: 397, foreL: 305, foreR: 305, handL: 236, handR: 236, legL: 241, legR: 241, shinL: 123, shinR: 123, footL: 29, footR: 29 };
  const stoneAll = (k, e = 0) => { const q = ['#b7d4cf', '#638492', '#b7bfb3', '#35435c']; return Object.fromEntries(['frame', 'steel', 'dark', 'red', 'cobalt', 'ivory', 'gold', 'white', 'green', 'lens', 'seam'].map((n, i) => [n, rock(e ? tint(q[(i + k) % 4], '#ffb04a', e) : q[(i + k) % 4], { emit: e * 0.42 })])); };
  const LOOK3 = lazy(() => ({ stone: stoneAll(0), stone2: stoneAll(2), hot1: stoneAll(0, 0.35), hot2: stoneAll(0, 0.75), real: robotLook() }));
  const STILL = { head: [-0.06, 0, 0] }, PROUD = { head: [0.1, 0, 0], chest: [0.04, 0, 0], armL: [0.1, 0, 0.26], armR: [0.1, 0, -0.26], foreL: [0.55, 0, 0.05], foreR: [0.55, 0, -0.05], legL: [0, 0, 0.07], legR: [0, 0, -0.07] }, LOOKUP = { ...PROUD, head: [0.42, 0, 0], chest: [0.12, 0, 0], armL: [0.05, 0, 0.42], armR: [0.05, 0, -0.42], foreL: [0.8, 0, 0.1], foreR: [0.8, 0, -0.1] };
  const poseMix3 = (a, b, u) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = mid(a[k] || [0, 0, 0], b[k] || [0, 0, 0], u); return o; };
  const giantL = lamps({ sun: { dir: [-0.5, 0.62, -0.72], col: '#fff0dc', power: 0.8 }, sky: '#a9c4cc', ground: '#5a4434', amb: 0.42, rim: '#bff4f0', points: [{ at: [0, 510, -130], col: '#ffd070', power: 0, reach: 240 }] });
  // The giant above a level of water: what is under it folds up into the surface.
  function waded(c, P, J, level, B, look) { const out = [], g = rigs().b.bones; for (const bone in g) { const M = g[bone], q = J[bone], V = M.V.map(v => add(q.at, app(q.R, v), q.scale || 1)), F = []; for (const f of M.F) { if (f.v.every(i => V[i][1] < level)) continue; F.push(f.n ? { ...f, n: app(q.R, f.n) } : { ...f, N: f.N.map(n => app(q.R, n)) }); } if (F.length) out.push(...faces(c, P, { V: V.map(w => w[1] < level ? [w[0], level, w[2]] : w), F }, { at: [0, 0, 0] }, null, { beams: B, look })); } return out; }
  const giantPose = T => poseMix3(poseMix3(STILL, PROUD, rise(T, ...AWAKE)), LOOKUP, rise(T, 183, 185.6));
  function giant(items, c, P, T, J, B) {
    const L = LOOK3(); for (const q of bits3()) { if (q.crest && T < SHED + 0.6) continue; const pl = { at: J[q.bone].at, R: J[q.bone].R, scale: 1 }, t = T - q.t; let look = t > 0 || q.crest ? L.real : t > -0.45 ? L.hot2 : t > -1.1 ? L.hot1 : q.n % 3 ? L.stone : L.stone2; items.push(...faces(c, P, q.M, pl, null, { beams: B, look }));
      if (t > 0 && t < 2.4 && !q.crest) { const w = add(pl.at, app(pl.R, q.m)), out = norm([w[0] * 1.2 + (noise(q.n) - 0.5) * 60, 30, w[2] - 60]), v = 60 + 130 * noise(q.n + 4), at = [w[0] + out[0] * v * t, w[1] + 40 * t - 330 * t * t, w[2] + out[2] * v * t]; items.push(...faces(c, P, q.C, { at, turn: [t * 3 * (noise(q.n + 1) - 0.3), t * 2 * (noise(q.n + 2) - 0.5), t * 3 * (noise(q.n + 3) - 0.5)], scale: 1.05 }, null, { beams: B, look: L.stone })); } }
  }
  // The block of stone the little room takes for an altar: a crust over the giant's head.
  const crust = lazy(() => { const P1 = (w, h, d, x, y, z, t, tilt = 0) => ({ M: block(w, h, d, 'a', { bevel: 5 }), at: [x, y, z], t, tilt }); return [P1(46, 108, 92, -56, 444, 4, 0.2), P1(46, 108, 92, 56, 444, 4, 0.5), P1(150, 26, 108, 0, 552, 6, 0), P1(150, 30, 60, 0, 436, -20, 0.8), P1(44, 24, 100, -48, 578, 6, 0.3), P1(44, 24, 100, 48, 578, 6, 0.1), P1(120, 100, 26, 0, 452, 48, 0.6)]; });
  const slotArt = lazy(() => texture(512, 512, (c, w, h) => { grain.stone('#737263', 3, 1, 1, 0.01)(c, w, h);
    dressedStone(c, w, h, 2, 2, 83);
    for (const s of sides) for (const j of sides) rose(c, 256 + s * 212, 256 + j * 212, 37, '#342027', leaf, teal);
    dial(c, 256, 256, 230, false);
     for (const [d, col] of [[4, 'rgba(255,250,225,.4)'], [0, 'rgba(0,0,0,.78)']]) for (const [r, l] of [[232, 9], [206, 4]]) { c.beginPath(); c.arc(w / 2 + d, h / 2 + d, r, 0, tau); c.lineWidth = l; c.strokeStyle = col; c.stroke(); } for (let i = 0; i < 16; i++) { const a = i * tau / 16; line(c, [[w / 2 + cos(a) * 210, h / 2 + sin(a) * 210], [w / 2 + cos(a) * 228, h / 2 + sin(a) * 228]], 'rgba(0,0,0,.7)', 5); } poly(c, [[194, 58], [148, 12], [168, 16], [200, 48], [232, 16], [252, 12], [206, 58]].map(([x, y]) => [w / 2 + (x - 200) * 3.55, h / 2 + (y - 35) * 3.55]), '#0c0b08', 'rgba(255,250,225,.55)', 5); }));
  const crownIn = route([[ACT3 - 0.5, [-170, 560, -330]], [ACT3 + 2.5, [-70, 540, -180]], [ACT3 + 5, [20, 520, -120]], [ACT3 + 7.5, [0, 512, -104]], [ACT3 + 13, [0, 512, -104]], [ACT3 + 16, [0, 560, -150]], [ACT3 + 21, [0, 600, -210]], [DOCK[0], [0, 540, -130]], [DOCK[1], [0, CROWNY, -66]], [LOCKT, [0, CROWNY, -50]], [SHED - 0.3, [0, CROWNY, -50]], [SHED + 0.5, [0, CROWNY, CROWNZ]], [SHED + 1, [0, CROWNY, CROWNZ]]]);
  const ROOM9 = room({ sky: '#5f7480', ground: '#2a2620', amb: 0.24, haze: ['#070b10', 900, 5200, 0.97] }), LEVELS3 = [720, 420, 120, -180, -480, -800, -1140, -1500, -1880];
  const ringLit = (k, T) => rise(T, RINGT + k * 0.86, RINGT + k * 0.86 + 0.8);
  function shaftScene(b, c, T, P, X, Y) {
    const cr = crownIn(T), items = [], gone = T > FALLS, reveal = rise(T, FALLS, FALLS + 2), sea = lerp(-1900, 360, pow(phase(T, SEA3, RISEUP + 0.3), 1.35)), day = rise(T, 181, 184.5), near = [], J = rigs().b.solve({}, giantPose(T)), lockGlow = gate(T, LOCKT, LOCKT + 0.5, LOCKT + 4, LOCKT + 8);
    // torches: two in the little room, then the rings of the shaft
    const fires = [[-190, 545, 120, 1 - rise(T, FALLS, FALLS + 0.5)], [190, 545, 120, 1 - rise(T, FALLS, FALLS + 0.5)]]; const more = []; if (T > RINGT) LEVELS3.forEach((y, k) => { const a = ringLit(k, T) * (1 - rise(sea, y - 100, y + 60)); if (a <= 0) return; more.push({ at: [-420, y + 160, -760], col: '#ffab5c', power: 0.42 * a, reach: 430 }, { at: [520, y + 120, -560], col: '#ff9a50', power: 0.3 * a, reach: 430 }); for (let i = 0; i < 16; i++) { const an = i * tau / 16 + k * 0.196; near.push([sin(an) * (SR - 70), y + 74, cos(an) * (SR - 70), a, i + k * 3]); } });
    more.push({ at: [0, CROWNY + 10, -120], col: '#ffd070', power: 1.5 * lockGlow, reach: 240 }, { at: [0, TOPY, -300], col: '#bfe6f4', power: 1.5 * day, reach: 900 }); const B = lit(ROOM9, P, cr, fires, [0, 520, 0], { n: 2, crown: T < LOCKT ? 0.85 : 0, reach: 170, power: 0.8, far: 260, more });
    flood(b, X, Y, '#081826', '#0d2232', '#060817');
    // Filtered daylight behind the outline, only after the floor gives way.
    if (T > FALLS) {
      const p = P.proj([0, 310, 20]);
      if (p) glow(b, p[0], p[1], min(1300, P.f * 760 / p[2]), '#2ebcca', 0.46 * rise(T, FALLS, FALLS + 4));
    }
    if (T > CRACK - 0.2) { // the shaft: walls in ledges, arches in the walls, the giant's pillar going down out of sight
      const n = 20; for (let k = 0; k < LEVELS3.length; k++) { const y0 = LEVELS3[k], y1 = k ? LEVELS3[k - 1] : TOPY, a = ringLit(k, T), BB = B; if (a <= 0 && day <= 0 && T < RINGT + 9) continue; for (let i = 0; i < n; i++) { const a0 = (i - 0.5) * tau / n + k * 0.157, a1 = a0 + tau / n, p = (an, y, r) => [sin(an) * r, y, cos(an) * r], w = [p(a0, y0, SR), p(a1, y0, SR), p(a1, y1, SR), p(a0, y1, SR)], m = (a0 + a1) / 2; if (dot([sin(m), 0, cos(m)], sub([0, P.pos[1], 0], P.pos)) * 0 + (P.view(p(m, (y0 + y1) / 2, SR))[2]) < -200) continue; panel(items, b, P, w, st('#384258'), glowB(BB, y0, a, m), k % 2 ? T2 : T4, { nu: 2, nv: 3, fine: 9000, cut: [2, 2], bias: -400 });
          panel(items, b, P, [p(a0, y0, SR - 130), p(a1, y0, SR - 130), p(a1, y0, SR), p(a0, y0, SR)], st('#8c8576'), glowB(BB, y0, a, m), null, { nu: 1, nv: 1, bias: -200, two: true }); panel(items, b, P, [p(a0, y0 - 46, SR - 130), p(a1, y0 - 46, SR - 130), p(a1, y0, SR - 130), p(a0, y0, SR - 130)], st('#ba7644'), glowB(BB, y0, a, m), null, { nu: 1, nv: 1, bias: -199, two: true });
          if (i % 2 && a > 0.05) { const h1 = (y1 - y0) * 0.56, q = [p(m - 0.045, y0, SR - 6), p(m + 0.045, y0, SR - 6), p(m + 0.045, y0 + h1 * 0.8, SR - 6), p(m, y0 + h1, SR - 6), p(m - 0.045, y0 + h1 * 0.8, SR - 6)]; items.push({ d: depthKey(P, q[0]) + 380, draw: () => opening(b, P, q, a) }); } } }
      const col = lathe2(); thing(items, b, P, col, { at: [0, 0, 0] }, B, { look: PILLAR, r: 2600, bias: -200, trim: relief });
    }
    if (T < FALLS + 3.4) { // the little room, and how it goes
      const N = 18; for (let ring1 = 0; ring1 < 3; ring1++) for (let i = 0; i < N; i++) { const r0 = [62, 132, 202][ring1], r1 = r0 + 70, a0 = i * tau / N, a1 = a0 + tau / N, t = T - FALLS - 0.5 * noise(i * 3 + ring1 * 7) - 0.22 * (2 - ring1), y = FLOORY - (t > 0 ? 420 * t * t : 0) + (T > CRACK && t <= 0 ? 1.6 * sin(T * 31 + i * 2 + ring1) * rise(T, CRACK, FALLS) : 0), k = t > 0 ? t * (noise(i + ring1 * 5) - 0.5) : 0, p = (an, r, dy) => { const x = sin(an) * r, z = cos(an) * r, m = (a0 + a1) / 2, cx = sin(m) * (r0 + 35), cz = cos(m) * (r0 + 35); return [cx + (x - cx), y + dy + (r - r0 - 35) * k * 1.6, cz + (z - cz)]; }; if (t > 3) continue; panel(items, b, P, [p(a0, r0, 0), p(a1, r0, 0), p(a1, r1, 0), p(a0, r1, 0)].reverse(), st((i + ring1) % 2 ? '#715849' : '#586967'), B, ring1 === 1 ? tile : T3, { nu: 2, nv: 2, cut: [2, 2], bias: -20, two: true }); panel(items, b, P, [p(a0, r0, -30), p(a1, r0, -30), p(a1, r0, 0), p(a0, r0, 0)], st('#5d6058'), B, null, { nu: 1, nv: 1, two: true, bias: -21 }); if (t <= 0 && T > CRACK) { const g = rise(T, CRACK, FALLS); items.push({ d: depthKey(P, p(a0, r0 + 35, 0)) - 5, draw: () => lay(b, () => { seg(b, P, p(a0, r0, 1), p(a0, r1, 1), rgba('#ffc060', 0.8 * g), 2.5); seg(b, P, p(a0, r0, 1), p(a1, r0, 1), rgba('#ffc060', 0.8 * g), 2.5); }) }); } }
      for (let i = 0; i < 14; i++) { const a0 = (i - 0.5) * tau / 14, a1 = a0 + tau / 14, m = (a0 + a1) / 2, t = T - FALLS - 0.35 - 0.4 * noise(i * 5), dy = t > 0 ? 380 * t * t : 0, out = 1 + (t > 0 ? 0.1 * t : 0); if (t > 2.6) continue; const p = (an, y) => [sin(an) * CR * out, y - dy, cos(an) * CR * out]; panel(items, b, P, [p(a0, FLOORY), p(a1, FLOORY), p(a1, FLOORY + 230), p(a0, FLOORY + 230)], st('#83867a'), B, i % 2 ? T2 : T1, { nu: 2, nv: 3, bias: -30, cut: [3, 3] }); }
      fires.forEach((f, i) => torch(items, b, P, f, T, i * 2.2, B, 0.6)); burstDust(items, b, P, [0, FLOORY - 40, -40], T - FALLS, 230, 9, 0.4, 2.6);
    }
    { const L = LOOK3(); for (const q of crust()) { const t = T - SHED + 0.7 - q.t, w = [q.at[0] + sign(q.at[0]) * 90 * max(0, t), q.at[1] + (t > 0 ? 60 * t - 340 * t * t : 0), q.at[2] - 40 * max(0, t)]; if (t < 2.6) thing(items, b, P, q.M, { at: w, turn: t > 0 ? [t * 2, t, -t * 1.6 * sign(q.at[0] || 1)] : undefined }, B, { look: { a: t > -0.7 && t < 0.15 ? L.hot1.frame : L.stone.steel }, r: 200, bias: 4 }); }
      const t = T - SHED + 0.35; if (t < 2.4) { const z0 = -48 - 60 * max(0, t), dy = t > 0 ? 50 * t - 330 * t * t : 0, a = max(0, t) * 1.7, W4 = [[-74, -72], [74, -72], [74, 72], [-74, 72]].map(([x, y]) => [x, CROWNY + 6 + y * cos(a) + dy, z0 - y * sin(a)]); items.push({ d: depthKey(P, [0, CROWNY, z0]) - 12, draw: () => { pin(b, P, W4, slotArt(), { nu: 4, nv: 4, cols: W4.map(p => shine(WHITE1, [0, sin(a), -cos(a)], p, B)) }); if (lockGlow > 0 && t < 0.2) lay(b, () => { spot(b, P, [0, CROWNY, -60], 150, '#ffcf70', lockGlow); for (const r of [58, 66]) { const l = []; for (let i = 0; i <= 40; i++) { const q = P.proj([cos(i * tau / 40) * r, CROWNY + 6 + sin(i * tau / 40) * r, z0 - 2]); if (q) l.push(q); } line(b, l, rgba('#ffe0a0', 0.9 * lockGlow), 4); } }); } }); } }
    if (T > CRACK - 0.5) { giantL.sun.power = 0.34 + 0.5 * rise(T, LOCKT, AWAKE[1]); giantL.points[0].power = 1.1 * lockGlow; giant(items, b, P, T, J, beams(giantL, P.pos)); }
    if (T > SHED - 0.4) lay(c, () => { const hh = lerp(560, -20, phase(T, SHED - 0.4, SHED + 5.4)), a = gate(T, SHED - 0.4, SHED, SHED + 4.8, SHED + 5.8); if (a > 0) for (let i = 0; i < 80; i++) { const v = frac(noise(i) + T * 0.9), p = [(noise(i + 3) - 0.5) * 230, hh + 40 - 150 * v * v + 60 * noise(i + 9), -40 - 50 * v], q = P.proj(p); if (q) disc(c, q[0], q[1], (1 + 2.2 * noise(i + 5)) * P.f / q[2], rgba('#ffd88a', a * (1 - v))); } });
    for (const f of near) { const v = P.view(f); if (v[2] < 60) continue; items.push({ d: hypot(...v) - 60, draw: () => { const k = P.f / v[2], q = P.screen(v); crate(b, P, { x0: f[0] - 26, x1: f[0] + 26, y0: f[1] - 74, y1: f[1] - 6, z0: f[2] - 26, z1: f[2] + 26 }, st('#6a5236'), B); glow(b, q[0], q[1] - 74 * k, min(420, 245 * k), '#ff5b0d', 0.48 * f[3]);
      flames(b, q[0], q[1], 80 * k, 170 * k * f[3], T, { seed: f[4], a: f[3], glowing: 0.76 }); } }); }
    // the sea finds the way in
    const pour = rise(T, SEA3 - 1.5, SEA3 + 2); if (pour > 0) for (let i = 0; i < 9; i++) { const an = 0.35 + i * tau / 9, x = sin(an) * (SR - 170), z = cos(an) * (SR - 170), w = (40 + 90 * noise(i)) * pour; items.push({ d: depthKey(P, [x, 0, z]) - 80, draw: () => { const top = P.proj([x, TOPY, z]), low = P.proj([x, max(sea, -1900), z]); if (!top || !low) return; if (T < SEA3 - 1.4 + 0.1 * i) return; const k0 = P.f / top[2], k1 = P.f / low[2], fall = lerp(top[1], low[1], rise(T, SEA3 - 1.5 + 0.1 * i, SEA3 + 0.4 + 0.1 * i)); poly(b, [[top[0] - w * k0, top[1]], [top[0] + w * k0, top[1]], [low[0] + w * 1.5 * k1, fall], [low[0] - w * 1.5 * k1, fall]], fade(b, low[0] - w * k1, 0, low[0] + w * k1, 0, rgba('#2f8f9a', 0.75), rgba('#d8fbf6', 0.9), rgba('#2b7f8c', 0.75))); whitewater(b, top, low, fall, w * k0, w * 1.5 * k1, T, i); if (fall - top[1] < 200) return; for (let j = 0; j < 30; j++) { const v = frac(noise(j + i * 9) + T * 0.9), yy = lerp(top[1], fall, v * v); line(b, [[lerp(top[0], low[0], v) + (noise(j) - 0.5) * 2.4 * w * k1, yy], [lerp(top[0], low[0], v) + (noise(j) - 0.5) * 2.4 * w * k1, yy + 60 * k1 * (0.5 + v)]], 'rgba(240,255,252,.5)', 2); } lay(b, () => glow(b, low[0], fall, w * 4 * k1, '#c8fff6', 0.5)); } }); }
    if (T < SHED + 0.6) crown(items, b, c, P, cr, turn(0.05 * sin(T * 1.7) * (1 - rise(T, ...DOCK)), 0.16 * sin(T * 0.8) * (1 - rise(T, ...DOCK)), 0.05 * sin(T * 1.2) * (1 - rise(T, ...DOCK))), 1, B, 0.8);
    const goN = 1 - rise(T, DOCK[1] - 0.6, DOCK[1] + 0.4); if (goN > 0) { const r = lerp(95, 100, rise(T, ACT3 + 5, ACT3 + 7)), an = 1.15 * (T - ACT3 - 4), orbit = 1 - rise(T, ACT3 + 7.4, ACT3 + 8.8), at = T < ACT3 + 4 ? add(crownIn(T + 0.5), [0, 30, 20]) : [lerp(100, cr[0] + sin(an) * r, orbit), cr[1] + 8 + 22 * orbit, lerp(-66, cr[2] - cos(an) * r * 0.5, orbit)], down = rise(T, ...TIP), look = sub(cr, at), d = norm(mid(norm(look), [0.02 * sin(T * 4) * down, -1, 0.02], down)); needle(items, b, c, P, at, d, 0.5 + 0.55 * rise(T, FALLS, FALLS + 3), B, goN); if (down > 0.5) items.push({ d: depthKey(P, at) + 6, draw: () => lay(b, () => { const p = P.proj(add(at, [0, -30, 0])), q = P.proj(add(at, [0, -60 - 900 * rise(T, TIP[1] - 0.2, TIP[1] + 1.6), 0])); if (p && q) { line(b, [p, q], rgba(teal, 0.2 * goN), 22); line(b, [p, q], rgba('#c8fffb', 0.65 * goN), 3.5); } }) }); }
    paint(items);
    if (sea > -1880) { b.save(); b.beginPath(); const v = Array.from({ length: 60 }, (_, i) => P.view([sin(i * tau / 60) * (SR - 128), sea, cos(i * tau / 60) * (SR - 128)])), q = space.clipNear(v, P.near); q.map(P.screen).forEach((p, i) => i ? b.lineTo(p[0], p[1]) : b.moveTo(p[0], p[1])); b.closePath(); b.clip(); if (P.pos[1] > sea + 4) water(b, P, T, X, Y, { y: sea, k: 14, pace: 1.1, sun: [0.1, 0.8, 0.5], deep: [0.004, 0.07, 0.09], shoal: [0.05, 0.4, 0.42], sky: [0.4, 0.66, 0.7], glint: [1, 0.86, 0.6], spark: '#d8fff8', far: 5000 }); b.restore();
      // whoever stands above it stays above it
      if (sea > -40) { paint(waded(b, P, J, sea, beams(giantL, P.pos), LOOK3().real)); lay(b, () => { for (let i = 0; i < 4; i++) { const u = frac(T * 0.5 + i / 4); ringOn(b, P, 0, 0, 90 + 260 * u, rgba('#d8fff8', 0.6 * (1 - u)), 5, sea + 2, 40); } }); } }
    if (day > 0) { root.SentaiKeyTurnKit.canvas.soft.shafts(b, X * 0.05, -Y * 1.25, { angle: 1.57, spread: 0.7, length: 2100, n: 9, width: 140, col: '#d0f0f8', a: 0.26 * day, t: T, seed: 6, motes: 0 }); }
    motesIn(c, P, T, '#ffe0b0', 110, 900);
  }
  const PILLAR = { a: rock('#4f5f68'), b: rock('#a7824b') }, lathe2 = lazy(() => join(...[0, 1, 2, 3, 4].map(i => move(lathe([[150, -420], [150, -30], [176, -24], [176, 0], [150, 0.5]], 14, u => 'a', { hard: false }), { at: [0, -14 - i * 420, 0] })), lathe([[0, -14], [190, -14], [190, -1], [0, -1]], 18, 'b', { hard: true })));
  // The light a ring of torches lays on its own stretch of wall.
  const glowB = (B, y, a, m) => ({ ...B, pts: [...B.pts.slice(0, 1), { x: sin(m) * (SR - 330), y: y + 150, z: cos(m) * (SR - 330), r: 1, g: 0.42, b: 0.13, k: (1.05 - 0.085 * LEVELS3.indexOf(y)) * a, reach: 1 / (330 * 330), a: null, cone: 0, edge: 1 }, ...B.pts.slice(-1)], haze: null });
  const shaftCam = lazy(() => shots([[ACT3, [-190, 610, -196], [0, 520, 30]], [ACT3 + 3.5, [-130, 590, -210], [0, 512, 20]], [ACT3 + 8, [40, 548, -236], [16, 506, 0]], [ACT3 + 11, [70, 552, -238], [24, 488, 0]], [ACT3 + 13.4, [40, 620, -250], [0, 470, -20]], [ACT3 + 16, [-60, 760, -520], [0, 380, 0]], [ACT3 + 19.5, [-260, 760, -900], [0, 235, 0], 640], [ACT3 + 23.4, [-120, 520, -1060], [0, 262, 0], 640], [ACT3 + 26, [60, 420, -760], [0, 380, 0]], [LOCKT - 0.8, [44, 500, -290], [0, 498, 0]], [LOCKT + 1.2, [30, 494, -270], [0, 494, 0]], [LOCKT + 4.2, [-110, 330, -480], [0, 330, 0]], [LOCKT + 7, [-200, 130, -640], [0, 220, 0]], [LOCKT + 10.4, [-160, 90, -900], [0, 290, 0]], [183.4, [60, 330, -1180], [0, 250, 0]], [RISEUP, [90, 760, -1000], [0, 330, 0]], [RISEUP + 1.4, [90, 960, -900], [0, 480, 0]]]));

  // ---- The last shot, one crane. Dawn on the real sea; the giant comes up facing us, turns, and wades out. The lens rises until
  // the sea is ink and the land is paper, and ahead of it the last fold of the map opens on nothing at all. ----
  const DAWN = RISEUP + 0.8, RK = 0.27, TURNB = [194.6, 197], FOLD = [209.5, 216], INK = [201, 209.5];
  const wade = route([[DAWN, [SPOT[0], -150, SPOT[1]]], [DAWN + 0.6, [SPOT[0], -120, SPOT[1]]], [DAWN + 3.4, [SPOT[0], -66, SPOT[1]]], [196.6, [SPOT[0], -64, SPOT[1]]], [200, [34, -62, 352]], [206, [14, -62, 424]], [212, [4, -62, 500]], [217, [0, -61, 566]], [END, [0, -61, 640]]]);
  const seaCam = lazy(() => shots([[DAWN, [100, 24, 150], [40, 42, 330]], [192.4, [92, 27, 160], [40, 48, 330]], [196.4, [60, 60, 130], [38, 44, 350]], [199.6, [0, 200, 60], [28, 20, 390]], [204, [-40, 560, 10], [10, 0, 430]], [208, [-30, 760, 60], [0, 0, 540]], [212, [-60, 500, 150], [0, 20, 650]], [215.6, [-76, 292, 266], [0, 52, 780]], [END, [-60, 262, 330], [0, 62, 850]]])), seaCamTall = lazy(() => shots([[DAWN, [104, 26, 128], [40, 46, 330]], [192.4, [96, 30, 138], [40, 52, 330]], [196.4, [60, 66, 100], [38, 46, 350]], [199.6, [0, 240, 20], [28, 20, 390]], [204, [-40, 760, -60], [10, 0, 430]], [208, [-30, 1050, 20], [0, 0, 540]], [212, [-50, 700, 80], [0, 0, 640]], [215.6, [-60, 440, 170], [0, 40, 740], 980], [END, [-50, 400, 236], [0, 46, 800], 1040]]));
  const stride = T => { const w = rise(T, TURNB[0] + 1.2, 198), a = (T - 196) * 3.1, s = sin(a), q = cos(a); return { head: [0.05, 0, 0.02 * s], chest: [-0.05 * w, 0.09 * s * w, 0.03 * s * w], armL: [-0.42 * s * w + 0.05, 0, 0.2], armR: [0.42 * s * w + 0.05, 0, -0.2], foreL: [0.5 + 0.2 * w, 0, 0], foreR: [0.5 + 0.2 * w, 0, 0], legL: [0.36 * s * w, 0, 0.03], legR: [-0.36 * s * w, 0, -0.03], shinL: [-0.4 * max(0, q) * w, 0, 0], shinR: [-0.4 * max(0, -q) * w, 0, 0] }; };
  function lastScene(b, c, T, X, Y) {
    const P = (wide() ? seaCam() : seaCamTall())(T), at = wade(T), ink = rise(T, ...INK), pr = T < INK[0] ? 1e4 : exp(lerp(Math.log(1500), Math.log(128), ink)), zr = lerp(ZROLL, ZF - 4, ease(phase(T, ...FOLD))), yaw = PI * rise(T, ...TURNB);
    mapSky(b, X, Y, P, 60); if (ink > 0) { b.save(); b.globalAlpha = ink; b.drawImage(hide(), -X * 1.06, -Y * 1.06, X * 2.12, Y * 2.12); b.restore(); b.fillStyle = rgba('#1a110b', ink * 0.18); b.fillRect(-X * 1.3, -Y * 1.3, X * 2.6, Y * 2.6); lay(b, () => glow(b, 0, 0, 1100, '#c87830', 0.28 * ink)); }
    mapScene(b, c, T, P, X, Y, { still: true, crown: null, ring: 0, rollZ: zr, pool: T < INK[0] ? null : [at[0], at[2], pr], back: T < INK[0] ? null : (x, z) => rise(hypot(x - at[0], z - at[2]), pr * 0.82, pr + 60), key: { at: keySeat, R: turn(0, 0, 0), s: KS }, actor: items => {
      const L = mapLamps(), B = beams(L, P.pos), J = rigs().b.solve({ x: at[0], y: at[1], z: at[2], yaw, scale: RK }, stride(T)); giantL.sun.power = 0.85; giantL.points[0].power = 0; items.push(...waded(b, P, J, 0.6, beams(giantL, P.pos), looks()));
      items.push({ d: depthKey(P, [at[0], 0, at[2]]) + 90, draw: () => { lay(b, () => { for (let i = 0; i < 5; i++) { const u = frac(T * 0.42 + i / 5); ringOn(b, P, at[0], at[2], 22 + 70 * u, rgba('#f0fffa', 0.55 * (1 - u)), 3, 1, 40); } }); b.save(); b.globalAlpha = 0.8; for (let i = 0; i < 26; i++) { const a = i * tau / 26, q = P.proj([at[0] + cos(a) * (24 + 5 * sin(i * 3 + T * 2)), 1, at[2] + sin(a) * (17 + 4 * sin(i * 2 + T * 3))]); if (q) disc(b, q[0], q[1], (3 + 3 * noise(i)) * P.f / q[2], rgba('#eafff8', 0.5)); } b.restore(); } });
      const t = T - DAWN; if (t < 4.4) items.push({ d: depthKey(P, at) - 40, draw: () => { for (let i = 0; i < 260; i++) { const t0 = 0.2 + 2.6 * noise(i * 1.7), s = t - t0; if (s <= 0 || s > 1.7) continue; const a = noise(i) * tau, v = 26 + 46 * noise(i + 3), q = P.proj([at[0] + cos(a) * (14 + v * s), max(0, (96 + 70 * noise(i + 7)) * s - 98 * s * s), at[2] + sin(a) * (10 + v * s)]); if (q) disc(b, q[0], q[1], (1 + 2.6 * noise(i + 9)) * P.f / q[2], rgba('#f2fffb', 0.8 * (1 - s / 1.7))); } } });
      if (T > 198.4) { const swing1 = rise(T, FOLD[0] - 0.6, FOLD[0] + 1.4), a = lerp(PI * 0.9, 0, swing1) + 0.5 * (1 - swing1) * sin(T * 1.6) + 0.22 * sin((T - FOLD[0] - 1.4) * 4.2) * exp(-max(0, T - FOLD[0] - 1.4) * 1.1) * swing1, k = rise(T, 198.4, 200), s = 0.5 + 0.35 * rise(T, 202, 210); needle(items, b, c, P, [at[0], 148 - 26 * rise(T, 204, 212), at[2] + 20], [sin(a), 0, cos(a)], s, B, k); }
    } });
    if (T < DAWN + 1.6) { c.fillStyle = rgba('#d8f2f0', 1 - rise(T, DAWN, DAWN + 1.6)); c.fillRect(-X * 1.3, -Y * 1.3, X * 2.6, Y * 2.6); }
  }
  function endScene(b, c, T, X, Y) {
    if (T >= DAWN) return lastScene(b, c, T, X, Y); const P0 = shaftCam()(T), P = wide() ? P0 : camera(P0.pos, P0.yaw, P0.pitch, 0, { f: P0.f * lerp(1, 1.3, gate(T, ACT3 + 14, ACT3 + 18, ACT3 + 25, DOCK[1])), near: 6 }); shaftScene(b, c, T, P, X, Y);
    const u = rise(T, RISEUP - 1.2, DAWN); if (u > 0) { c.fillStyle = rgba('#d8f2f0', u); c.fillRect(-X * 1.3, -Y * 1.3, X * 2.6, Y * 2.6); } const a = 1 - rise(T, ACT3, ACT3 + 0.7); if (a > 0) { c.fillStyle = rgba('#050302', a); c.fillRect(-X * 1.4, -Y * 1.4, X * 2.8, Y * 2.8); }
  }
  // ---- Cameras. A shot: [t, where, what it looks at, lens]. On a tall phone the lens widens so a wide thing still fits. ----
  let vX = 700, vY = 500; const wide = () => vX > vY * 1.05;
  const shots = keys => { const A = route(keys.map(k => [k[0], [...k[1], ...k[2], k[3] || 720]])); return t => { const v = A(t); return aim(v.slice(0, 3), v.slice(3, 6), 0, { f: v[6], near: 6 }); }; };
  const mapCam = lazy(() => shots([[0, [0, 290, -1330], [0, 215, -720]], [4.2, [-70, 270, -1200], [0, 215, -735]], [5.6, [-90, 290, -1130], [0, 185, -735]], [7.4, [-110, 330, -1190], [0, 165, -720]], [10.4, [-60, 680, -1210], [0, 20, -400]], [13.4, [-70, 560, -1180], [0, 90, -500]], [16.2, [-190, 440, -1040], [10, 70, -480]], [18.4, [-215, 360, -850], [30, 50, -330]], [20.6, [-120, 290, -640], [40, 40, -140]], [23, [-30, 215, -460], [50, 30, 60]], [26.4, [-10, 130, -190], [26, 34, 250]], [29.6, [10, 94, -10], [36, 26, 330]], [33, [SPOT[0] - 30, 76, 118], [SPOT[0], 34, 420]], [60, [SPOT[0] - 30, 76, 118], [SPOT[0], 34, 420]]]));
  const mapCamTall = lazy(() => shots([[0, [0, 290, -1380], [0, 190, -720], 1050], [4.2, [-70, 270, -1240], [0, 195, -735], 1050], [5.6, [-90, 290, -1160], [0, 175, -735], 1000], [7.4, [-110, 370, -1260], [0, 155, -720], 850], [10.4, [-60, 960, -1420], [0, 0, -300]], [13.4, [-70, 840, -1340], [0, 60, -420]], [16.2, [-190, 580, -1140], [10, 60, -480]], [18.4, [-215, 430, -880], [30, 50, -330]], [20.6, [-110, 330, -680], [40, 40, -140]], [23, [-20, 240, -500], [40, 30, 60]], [26.4, [-10, 150, -230], [26, 34, 250]], [29.6, [10, 104, -40], [36, 26, 330]], [33, [SPOT[0] - 20, 80, 92], [SPOT[0], 34, 420]], [60, [SPOT[0] - 20, 80, 92], [SPOT[0], 34, 420]]]));
  function frameAt(b, c, T, X, Y, o = {}) {
    vX = X; vY = Y;
    if (T >= ACT3) { endScene(b, c, T, X, Y); hud(c, T, X, Y); return; }
    if (T >= RUN[0][0]) { runScene(b, c, T, X, Y); hud(c, T, X, Y); return; }
    if (T >= DROP + 5.4) { deepScene(b, c, T, inCam()(T), X, Y); hud(c, T, X, Y); return; }
    const P = (wide() ? mapCam() : mapCamTall())(T); if (T >= DROP) { dropScene(b, c, T, P, X, Y); hud(c, T, X, Y); return; } mapSky(b, X, Y, P, T); mapScene(b, c, T, P, X, Y, { key: keyPose(T, P, o.from || { x: 0, y: 0, w: 130 }) });
    hud(c, T, X, Y);
  }
  const hud = (c, T, X, Y) => drums(c, 0, -Y + 96, wide() ? 1.2 : 1.35, T, rise(T, 15.5, 17) * (1 - rise(T, 185, 186.6)));
  function runScene(b, c, T, X, Y) {
    const rooms = [room1, room2, room3, room4, typeof room5 === 'function' ? room5 : null, typeof room6 === 'function' ? room6 : null, typeof room7 === 'function' ? room7 : null, typeof room8 === 'function' ? room8 : null]; let i = 0; while (i < 7 && T >= RUN[i][1]) i++;
    if (rooms[i]) rooms[i](b, c, T - RUN[i][0], T, X, Y); const a = max(i ? 1 - rise(T, RUN[i][0], RUN[i][0] + 0.5) : 0, rise(T, RUN[i][1] - 0.4, RUN[i][1])); if (a > 0) for (const g of [c]) { g.fillStyle = rgba('#050302', a); g.fillRect(-X * 1.4, -Y * 1.4, X * 2.8, Y * 2.8); }
  }

  // ---- The three acts on the page. ----
  function play(sc, ms, t0, rate, frame, end) {
    let told = false; return sc.shoot(ms, (b, c, t) => { try { frame(b, c, t0 + t * rate); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Boukenger: skipped a frame', e); } } }, end);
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
  function veil(b, c, T, X, Y) { const a = rise(T, 0, 1.1) * (1 - rise(T, END - 1.5, END - 0.1)); if (a < 1) for (const g of [b, c]) thin(g, a, X, Y); }
  // The pictures a room needs are painted before it is reached, one a frame, so no cut waits for them.
  const READY = [() => chart(), () => cells(), () => keyMesh(), () => artA(), () => artB(), () => T1(), () => T2(), () => T3(), () => T4(), () => guard(), () => SIGNS(), () => faceBall(), () => dustP(), () => wheel(), () => blade(), () => roofMesh(), () => foamP(), () => rigs(), () => bits3(), () => LOOK3(), () => slotArt()];
  let done1 = 0; const prepare = () => { if (done1 < READY.length) READY[done1++](); };

  // Act 1: the key leaves the page and goes down into the lock of the map case.
  async function charge({ rotor }) {
    while (done1 < 3) prepare();
    const sc = theatre(), { X, Y, k } = sc, r = rotor.getBoundingClientRect(), from = { x: (r.left + r.width / 2) / k - X, y: (r.top + r.height / 2) / k - Y, w: r.width / k }; let last;
    await play(sc, ACT2 * 1000, 0, 1, (b, c, T) => { last = [b, c]; if (T > 1.4) prepare(); frameAt(b, c, T, X, Y, { from }); veil(b, c, T, X, Y); }).finished;
    if (last) keep(...last);
  }
  // Act 2: the trap run. The part on the page waits; the crown in the picture is that part.
  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y } = sc; for (const p of pieces) p.style.visibility = 'hidden'; let first = true, last;
    const job = play(sc, duration, ACT2, (ACT3 - ACT2) * 1000 / duration, (b, c, T) => { last = [b, c]; if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); }, () => { for (const p of pieces) p.style.visibility = ''; });
    return () => { if (last) try { keep(...last); } catch { /* the stage has already gone */ } job.stop(); };
  }
  // Act 3: the altar, the shaft, the sea.
  async function arrive() {
    const sc = theatre(), { X, Y } = sc; let first = true;
    await play(sc, (END - ACT3) * 1000, ACT3, 1, (b, c, T) => { if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); veil(b, c, T, X, Y); }).finished;
  }
  const flight = { duration: (ACT3 - ACT2) * 1000, wake: false, trail, land: arrive };
  themes.boukenger = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
