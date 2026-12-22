// Gingaman — The Forest Remembers
// ChatGPT's story (PR 214), rebuilt by Claude: a forest where every generation left its sword, and a firefly that knows
// the way. The season key goes into the sacred tree like one more sword and wakes it; its two boughs are the key's antlers.
// Pirates take the forest under the water, five star beasts fight for it, and a robot on the lakebed is handed what is
// left: the collar, the antlers and the swords of 132 earlier generations, which it wears as leaves and swings as one.
// One clock T runs through the three acts. World units: x east, y up, z north; a sword is about 200 tall.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, rise, noise, line, poly, disc, fade, glow, theatre, frac, rgba, light, deep, space, model, soft, ribbon } = root.SentaiKeyTurnKit.canvas;
  const { aim, depthKey, farPoint } = space;
  const { mats, lamps, lathe, ball, tube, plate, block, surface, join, move, mirror, over, faces, paint, spill, puff, billow, flames, robotRig, robotLook, robot, turn, beams, vec, texture, drawing, mat, sheet } = model;
  const { sin, cos, PI, min, max, floor, hypot, abs, sqrt, atan2, sign, pow } = Math;
  const { add, sub, dot, cross, norm, mix: mid, app, mul } = vec;
  const white = '#ffffff', black = '#000000', sides = [-1, 1], five = [0, 1, 2, 3, 4];
  const lazy = f => { let v; return () => v ||= f(); };
  // Lion fire, falcon wind, gorilla water, wolf lightning, wildcat flowers.
  const COL = ['#ff5a2c', '#3fe08a', '#45a8ff', '#ffd84a', '#ff7fc0'];
  const gold = '#ffc861', moss = '#7fd06a', sea = '#7fe6e0';
  const swell = (t, a, w) => { const u = (t - a) / w; return u > 0 && u < 1 ? sin(u * PI) : 0; };
  const hold = (t, a, b, c, d) => rise(t, a, b) * (1 - rise(t, c, d));
  const lay = (c, f, mode = 'lighter') => { c.save(); c.globalCompositeOperation = mode; f(); c.restore(); };
  const veilOf = (c, X, Y, col, a) => { if (a > 0.003) { c.save(); c.globalAlpha *= min(1, a); c.fillStyle = col; c.fillRect(-X * 1.5, -Y * 1.5, X * 3, Y * 3); c.restore(); } };
  const spot = (c, P, p, r, col, a) => { if (a <= 0.004) return; const q = P.proj(p); if (q && q[2] > r * 0.12) glow(c, q[0], q[1], min(2600, r * P.f / q[2]), col, min(1, a)); };
  // A path through places: keys [[t, place], ...], smooth all the way (Catmull-Rom), still before the first and after the last.
  function route(keys) {
    return t => {
      const n = keys.length; if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1];
      let i = 0; while (t > keys[i + 1][0]) i++;
      const [t1, b] = keys[i], [t2, d] = keys[i + 1], [t0, a] = keys[i - 1] || [2 * t1 - t2, b], [t3, e] = keys[i + 2] || [2 * t2 - t1, d], h = t2 - t1, u = (t - t1) / h, u2 = u * u, u3 = u2 * u;
      return b.map((v, k) => { const m1 = i ? (d[k] - a[k]) / (t2 - t0) * h : 0, m2 = i < n - 2 ? (e[k] - v) / (t3 - t1) * h : 0; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * d[k] + (u3 - u2) * m2; });
    };
  }
  // A shot is [t, where, what it looks at, lens]. On a tall phone the lens widens (tall) so a wide thing still fits.
  let vX = 800, vY = 500; const wide = () => vX > vY * 1.05;
  const shots = keys => { const A = route(keys.map(k => [k[0], [...k[1], ...k[2], k[3] || 720]])); return (t, tall = 0.72, roll = 0) => { const v = A(t); return aim(v.slice(0, 3), v.slice(3, 6), roll, { f: v[6] * (wide() ? 1 : tall), near: 6 }); }; };
  const yawTo = d => atan2(d[0], d[2]), pitchTo = d => -atan2(d[1], hypot(d[0], d[2]));
  // A place inside another: at and turn are in the parent's own frame.
  const within = (p, at, r, s = 1) => { const R = p.R || (p.turn ? turn(...p.turn) : turn()), k = p.scale || 1; return { at: add(p.at, app(R, at), k), R: r ? mul(R, r.length === 9 ? r : turn(...r)) : R, scale: k * s }; };
  const placeP = (p, at) => add(p.at, app(p.R || (p.turn ? turn(...p.turn) : turn()), at), p.scale || 1);
  const put = (items, c, P, M, place, B, o = {}) => { const d = depthKey(P, o.from || place.at) - (o.bias || 0); items.push({ d, draw: () => paint(faces(c, P, M, place, null, { beams: B, ...o })) }); };
  // ---- The season key, modelled all round: x from its middle, y up from the tip of the blade, its front at -z. ----
  const KEYH = 545, outline = pts => pts.map(([x, y]) => [x - 120, KEYH - y]);
  const quadTo = (a, q, b, n) => Array.from({ length: n }, (_, i) => { const u = i / n; return [0, 1].map(k => (1 - u) * (1 - u) * a[k] + 2 * u * (1 - u) * q[k] + u * u * b[k]); });
  const keyArt = lazy(() => drawing(root.SentaiKeys.renderKey('gingaman', 'after'), 480, 1090));
  const keyMesh = lazy(() => {
    const steel = mats.metal('#c3c8cb', { metal: 0.6 }), brass = mats.metal('#e8b440', { metal: 0.55 }), dark = mats.metal('#6d7478');
    const crest = outline([[120,6],[136,26],[150,40],[176,30],[176,58],[208,56],[196,84],[230,96],[204,118],[224,140],[194,150],[190,174],[170,196],[150,204],[136,228],[120,254],[104,228],[90,204],[70,196],[50,174],[46,150],[16,140],[36,118],[10,96],[44,84],[32,56],[64,58],[64,30],[90,40],[104,26]]).reverse();
    const blade = outline([[96, 290], [158, 290], [158, 512], [140, 536], [114, 536], [114, 516], [98, 516], [98, 500], [114, 500], [114, 478], [90, 478], [90, 462], [114, 462], [114, 440], [98, 440], [98, 424], [114, 424], [114, 402], [90, 402], [90, 386], [114, 386], [114, 364], [98, 364], [98, 348], [114, 348], [114, 326], [96, 326]]).reverse();
    return { body: join(move(plate(crest, 26, steel, { bevel: 3.5, fan: true }), { at: [0, 0, -13] }), move(block(40, 60, 16, dark, { bevel: 2 }), { at: [0, 262, 0] }), move(block(56, 38, 22, steel, { bevel: 3 }), { at: [0, 253, 0] }), move(plate(blade, 14, brass, { bevel: 1.6, fan: true }), { at: [0, 0, -7] })) };
  });
  // The drawn face lies on the modelled body; it is pinned by hand, because its outline is not a rectangle.
  function drawKey(c, P, k, B, a = 1) {
    const M = keyMesh(), pl = { at: k.at, R: k.R, scale: k.s }; paint(faces(c, P, M.body, pl, null, { beams: B, alpha: a }));
    const n = app(k.R, [0, 0, -1]), ahead = dot(n, sub(P.pos, add(k.at, app(k.R, [0, 400 * k.s, 0])))) > 0, z = ahead ? -13.6 : 13.6, zb = ahead ? -7.4 : 7.4;
    for (const [y0, y1, zz] of [[0, 253, zb], [253, KEYH, z]]) { const p = (u, v) => placeP(pl, [(ahead ? u - 0.5 : 0.5 - u) * 240, lerp(y1, y0, v), zz]); sheetPart(c, P, p, keyArt(), y0, y1, a); }
  }
  function sheetPart(c, P, p, pic, y0, y1, a) {
    const whole = part(pic, y0, y1), cut = whole.done ? fit(whole, seen(P, p, whole)) : whole; c.save(); c.globalAlpha *= a; sheet(c, P, p, cut, { nu: 4, nv: 5, alpha: true, back: null }); c.restore();
  }
  const smaller = new Map();
  function fit(pic, px) { // a picture seen small is drawn from a smaller copy, halved step by step, so it does not break into specks
    let list = smaller.get(pic); if (!list) smaller.set(pic, list = [pic]);
    let i = 0; while (px * 1.5 < list[i].width && list[i].width > 24) { if (!list[i + 1]) { const q = list[i]; list.push(texture(Math.ceil(q.width / 2), Math.ceil(q.height / 2), (c, w, h) => { c.imageSmoothingQuality = 'high'; c.drawImage(q, 0, 0, w, h); })); } i++; }
    return list[i];
  }
  const seen = (P, p, pic) => { // how wide the picture is on screen in pixels, less when it is seen edge on
    const at = (u, v) => { const q = P.view(p(u, v)); return q[2] > P.near ? P.screen(q) : null; }, a = at(0, 0.5), b = at(1, 0.5), d = at(0.5, 0), e = at(0.5, 1); if (!a || !b || !d || !e) return 1e9;
    const x = [(b[0] - a[0]) / pic.width, (b[1] - a[1]) / pic.width], y = [(e[0] - d[0]) / pic.height, (e[1] - d[1]) / pic.height], big = max(hypot(...x), hypot(...y), 1e-6), thin1 = abs(x[0] * y[1] - x[1] * y[0]) / big;
    return pic.width * min(big, 2 * thin1) * min(2, root.devicePixelRatio || 1);
  };
  const cuts = new Map();
  function part(pic, y0, y1) { // a strip of the key's drawing as its own picture, taken once it has decoded
    const id = y0 + ':' + y1; let t = cuts.get(id); if (t && t.done) return t;
    const h = pic.height, sy = (KEYH - y1) / KEYH * h, sh = (y1 - y0) / KEYH * h; t = texture(pic.width, Math.round(sh), c => c.drawImage(pic, 0, sy, pic.width, sh, 0, 0, pic.width, sh)); t.done = false; cuts.set(id, t); pic.ready?.then(() => { const g = t.getContext('2d'); g.clearRect(0, 0, t.width, t.height); g.drawImage(pic, 0, sy, pic.width, sh, 0, 0, pic.width, sh); t.done = true; }); return t;
  }

  // ---- When things happen. ----
  const ACT2 = 72, ACT3 = 158, END = 252;

  // ---- Bodies along a line. secs: [x, y, z, half width, half height, colour?], smooth all the way; the section stands square to the line. ----
  function hide(secs, n, rows, m, { e = 2, up = [0, 1, 0] } = {}) {
    const N = secs.length - 1, one = (k, t) => { const i = min(N - 1, floor(t)), f = t - i, g = j => secs[clamp(j, 0, N)][k], a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); };
    const pt = t => [one(0, t), one(1, t), one(2, t)];
    return surface((u, v) => {
      const t = clamp(v, 0, 1) * N, d = norm(sub(pt(min(N, t + 0.02)), pt(max(0, t - 0.02)))), s = norm(cross(up, d)), w = cross(d, s), a = -u * tau, x = cos(a), y = sin(a), k = 2 / e;
      return add(add(pt(t), s, max(0.01, one(3, t)) * sign(x) * pow(abs(x), k)), w, max(0.01, one(4, t)) * sign(y) * pow(abs(y), k));
    }, n, rows, m, { seam: true });
  }
  // A smooth line through points, n to a step.
  function bend(pts, n = 5) { const f = route(pts.map((p, i) => [i, p])); return Array.from({ length: (pts.length - 1) * n + 1 }, (_, i) => f(i / n)); }
  // ---- The forest: painted leaves and bark, hung in depth. Each palette is painted at four distances into its own haze. ----
  const PAL = {
    morning: { haze: '#a8dcae', leaf: ['#0d3a2c', '#1f6a3c', '#54a546', '#c4e36a'], bark: ['#1c1a16', '#4a3626', '#8a6a42'], fern: ['#14502e', '#8fd45a'] },
    dusk: { haze: '#6d4050', leaf: ['#0a2024', '#17433a', '#3f6e3c', '#d08a4a'], bark: ['#120f14', '#33232a', '#7a4a36'], fern: ['#10362e', '#7a8a44'] },
    night: { haze: '#1d3f5e', leaf: ['#06141f', '#0c2c30', '#1c4a40', '#6a9a80'], bark: ['#080c14', '#1a2230', '#3a4a58'], fern: ['#0c2a2c', '#4a8a70'] },
    under: { haze: '#0f5a70', leaf: ['#04222e', '#0b4650', '#1b6f6c', '#63b8a0'], bark: ['#04161f', '#123a44', '#2f6a68'], fern: ['#07333c', '#2f8a7a'] }
  };
  const FAR = [0, 0.3, 0.58, 0.8], pics = new Map();
  const pic = (id, f) => { let v = pics.get(id); if (!v) pics.set(id, v = f()); return v; };
  function leafShape(c, x, y, l, w, a, col) { const u = cos(a), v = sin(a); c.beginPath(); c.moveTo(x - u * l, y - v * l); c.quadraticCurveTo(x - v * w, y + u * w, x + u * l, y + v * l); c.quadraticCurveTo(x + v * w, y - u * w, x - u * l, y - v * l); c.fillStyle = col; c.fill(); }
  const leafPic = (pal, far, seed) => pic('l' + pal + far + seed, () => texture(256, 256, c => {
    const q = PAL[pal], col = u => { const k = clamp(u, 0, 0.999) * 3, i = floor(k); return tint(tint(q.leaf[i], q.leaf[i + 1], k - i), q.haze, FAR[far]); }, L = [];
    for (let i = 0; i < 16; i++) { const a = noise(i + seed * 31) * tau, r = sqrt(noise(i + seed * 17 + 60)) * 66, x = 128 + cos(a) * r, y = 134 + sin(a) * r * 0.78; const g = c.createRadialGradient(x, y - 6, 4, x, y, 56); g.addColorStop(0, col(0.12)); g.addColorStop(0.7, col(0.02)); g.addColorStop(1, rgba(col(0), 0)); c.fillStyle = g; c.fillRect(x - 60, y - 60, 120, 120); }
    for (let i = 0; i < 300; i++) { const a = noise(i * 1.3 + seed * 7) * tau, r = sqrt(noise(i * 2.1 + seed * 3 + 9)) * 112; L.push([128 + cos(a) * r, 132 + sin(a) * r * 0.8, i]); }
    L.sort((a, b) => b[1] - a[1] + (noise(a[2]) - noise(b[2])) * 60);
    L.forEach(([x, y, i], j) => { const up = 1 - (y - 30) / 210, k = 0.2 + 0.55 * up * (j / 300) + 0.3 * (noise(i + 77) - 0.4); leafShape(c, x, y, 9 + 8 * noise(i + 5), 5 + 3 * noise(i + 6), (noise(i + 8) - 0.5) * 2.6 + 0.5, col(k)); });
  }));
  const barkPic = (pal, far, seed) => pic('b' + pal + far + seed, () => texture(160, 512, c => {
    const q = PAL[pal], h = v => tint(v, q.haze, FAR[far]), side = y => 46 + 30 * pow(y / 512, 9) + 5 * sin(y * 0.02 + seed) + (y > 440 ? (y - 440) * 0.35 : 0), out = [];
    c.beginPath(); for (let y = 0; y <= 512; y += 16) c.lineTo(80 - side(y), y); for (let y = 512; y >= 0; y -= 16) c.lineTo(80 + side(y) * 0.94, y); c.closePath(); c.fillStyle = fade(c, 30, 0, 130, 0, h(q.bark[0]), h(q.bark[1]), h(q.bark[2]), h(q.bark[1]), h(q.bark[0])); c.fill(); c.save(); c.clip();
    for (let i = 0; i < 34; i++) { const x0 = 18 + 124 * noise(i + seed * 9), pts = []; for (let y = -10; y <= 522; y += 26) pts.push([80 + (x0 - 80) * side(y) / 50 + 5 * sin(y * 0.03 + i), y]); line(c, pts, rgba(h(i % 3 ? q.bark[0] : q.bark[2]), i % 3 ? 0.75 : 0.45), 1.5 + 4 * noise(i + seed)); }
    for (let i = 0; i < 26; i++) { const y = 512 * sqrt(noise(i + seed + 40)), x = 34 + 40 * noise(i + seed + 41); disc(c, x, y, 5 + 13 * noise(i + 42), rgba(h(q.leaf[1 + (i % 2)]), 0.5)); }
    c.restore(); return out;
  }));
  const fernPic = (pal, far, seed) => pic('f' + pal + far + seed, () => texture(200, 140, c => {
    const q = PAL[pal], h = v => tint(v, q.haze, FAR[far]);
    for (let j = 0; j < 11; j++) { const a = -PI / 2 + (j - 5) * 0.27 + 0.1 * (noise(j + seed) - 0.5), len = 78 + 44 * noise(j + seed + 3), pts = Array.from({ length: 12 }, (_, i) => { const u = i / 11; return [100 + cos(a) * len * u + sign(cos(a)) * 6 * u, 134 + sin(a) * len * u + 58 * u * u * (0.4 + abs(cos(a)))]; }), col = h(tint(q.fern[0], q.fern[1], 0.15 + 0.7 * (1 - abs(j - 5) / 6) * noise(j + seed + 8) + 0.1));
      line(c, pts, h(q.fern[0]), 2.2); for (let i = 1; i < 12; i++) for (const d of sides) { const b = atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]) + d * 1.1, l = 11 * (1.1 - i / 12); leafShape(c, pts[i][0] + cos(b) * l, pts[i][1] + sin(b) * l, l, 3.6, b, col); } }
  }));
  // A picture standing in the world, its foot (or its middle) at p, w wide.
  function stand(c, P, img, p, w, { foot = true, a = 1, flip = false, lean = 0, tall = 1 } = {}) {
    const q = P.proj(p); if (!q) return; const k = P.f / q[2], pw = w * k, ph = pw * img.height / img.width * tall; if (pw < 1 || pw > 9000) return;
    c.save(); c.globalAlpha *= a; c.translate(q[0], q[1]); if (lean) c.rotate(lean); if (flip) c.scale(-1, 1); c.drawImage(img, -pw / 2, foot ? -ph : -ph / 2, pw, ph); c.restore();
  }
  const farOf = (d, reach) => min(3, floor(d / reach * 4));
  // The trees: an avenue down to the clearing, and a ring round it. [x, z, girth, height, seed]
  const TREES = lazy(() => {
    const o = []; for (let i = 0; i < 74; i++) { const s = i % 2 ? 1 : -1, z = -6700 + i * 70; o.push([s * (430 + 360 * noise(i + 3) + (i % 3) * 420), z, 60 + 46 * noise(i + 8), 1050 + 420 * noise(i + 13), i]); }
    for (let i = 0; i < 150; i++) { const a = i * 2.39996, r = 1350 + 3300 * sqrt((i + 0.5) / 150), x = cos(a) * r, z = sin(a) * r; if (abs(x) < 420 && z < 0) continue; if (z < -1700 && abs(x) < 1500) continue; o.push([x, z, 64 + 46 * noise(i + 31), 1000 + 520 * noise(i + 37), i + 100]); }
    return o;
  });
  function treeItems(items, c, P, pal, X, { reach = 4600, drop, sway = 0, only, a = 1, tall = 1, clearOf = 0 } = {}) {
    const wideX = (X + 500) / P.f;
    for (const t of TREES()) {
      const [x, z, r, h0, s] = t, h = h0 * tall; if (only && !only(t)) continue; const v = P.view([x, h * 0.6, z]); if (clearOf && hypot(x - P.pos[0], z - P.pos[2]) < clearOf) continue; if (v[2] < -300 || abs(v[0]) > max(0, v[2]) * wideX + 700) continue;
      const d = hypot(v[0], v[2]), f = farOf(d, reach), y0 = drop ? drop(t) : 0; if (y0 < -h * 1.5) continue;
      items.push({ d: depthKey(P, [x, 0, z]), draw: () => {
        const b = P.proj([x, y0, z]), e = P.proj([x, y0 + h * 0.9, z]); if (b && e) { const w = r * 3.4 * P.f / b[2], im = barkPic(pal, f, s % 3); c.save(); c.globalAlpha *= a; c.translate(b[0], b[1]); c.rotate(atan2(e[0] - b[0], b[1] - e[1])); const l = hypot(e[0] - b[0], e[1] - b[1]); if (l < 9000) c.drawImage(im, -w / 2, -l, w, l * 1.02); c.restore(); }
      } });
      const n = f > 2 ? 3 : 6; for (let i = 0; i < n; i++) { const an = i * 2.4 + s, rr = (i ? 150 + 130 * noise(i + s) : 0) * (0.4 + 0.6 * tall), p = [x + cos(an) * rr + sway * sin(s + i), y0 + h * (0.78 + 0.3 * noise(i + s + 4)) + (i ? 0 : h * 0.2), z + sin(an) * rr]; items.push({ d: depthKey(P, p) - 40, draw: () => stand(c, P, leafPic(pal, f, (i + s) % 3), p, (620 + 260 * noise(i + s + 6)) * (0.35 + 0.65 * tall), { foot: false, flip: (i + s) % 2 > 0, a }) }); }
    }
  }
  function fernItems(items, c, P, pal, list, reach = 2600) { for (const [x, z, w, s] of list) { const v = P.view([x, 0, z]); if (v[2] < 8 || v[2] > reach || abs(v[0]) > v[2] * 1.6 + 200) continue; items.push({ d: depthKey(P, [x, 0, z]) - 14, draw: () => stand(c, P, fernPic(pal, farOf(v[2], reach), s % 3), [x, -6, z], w, { flip: s % 2 > 0 }) }); } }
  const FERNS = lazy(() => Array.from({ length: 190 }, (_, i) => { const s = i % 2 ? 1 : -1, near1 = i < 120; if (near1) return [s * (120 + 620 * noise(i + 5)), -6600 + i * 47, 130 + 150 * noise(i + 9), i]; const a = i * 2.4, r = 560 + 720 * noise(i + 11); return [cos(a) * r, sin(a) * r, 150 + 140 * noise(i + 9), i]; }));

  // ---- The swords. The blade goes down into the ground at y = 0, the hilt is up. Worn ones are bronze, the oldest are green stone. ----
  const STEEL = ['#dfe9f2', '#a88a62', '#5f7a52', '#fff0cc'].map((v, i) => i === 3 ? mats.metal(v, { metal: 0.3, spec: 1.2, emit: 0.42 }) : i ? mats.metal(v, { metal: 0.35, spec: 0.7 }) : mats.metal(v, { metal: 0.6, spec: 1.3 })), BRASS = ['#f0b64a', '#7d5a36', '#4d6640', '#ffc65a'].map((v, i) => mats.metal(v, { metal: 0.45, emit: i === 3 ? 0.4 : 0 })), WRAP = ['#7a2c22', '#4a3526', '#3c5236', '#c88a3a'].map(v => mats.cloth(v));
  function bladeBody(rows, m, dark) { // a diamond-section blade: rows are [y, half width, half thickness], point first
    const V = [], F = []; for (const [y, w, t] of rows) V.push([-w, y, 0], [0, y, -t], [w, y, 0], [0, y, t]);
    for (let j = 0; j < rows.length - 1; j++) for (let k = 0; k < 4; k++) { const a = j * 4 + k, b = j * 4 + (k + 1) % 4, v = [a, b, b + 4, a + 4], n = norm([[-0.35, 0, -1], [0.35, 0, -1], [0.35, 0, 1], [-0.35, 0, 1]][k]); F.push({ v, n, m: k % 2 ? dark : m }); }
    return { V, F };
  }
  const swordMesh = (age, lit = -1) => pic('s' + age + lit, () => {
    const st = STEEL[age], br = BRASS[age], shade1 = { ...st, c: st.c.map(v => v * 0.62) }, gem = lit >= 0 ? mats.glow(COL[lit]) : age ? mats.matte(['', '#8a5a2a', '#6f9a5a', '#ffe0a0'][age]) : mats.paint('#ffd58a'), N = age ? 5 : 8;
    const horn = s => tube(bend([[s * 6, 121, 0], [s * 24, 121, 0], [s * 38, 131, -1], [s * 44, 147, -2]], age ? 2 : 4), u => 5.4 - 3.6 * u, N - 1, br);
    return join(bladeBody([[-34, 0.6, 0.4], [-14, 8, 2.6], [40, 11, 3.4], [118, 13, 4]], st, shade1), move(block(25, 12, 13, br, { bevel: age ? 1 : 2.4 }), { at: [0, 115, 0] }), horn(-1), horn(1), over(move(ball(6.5, gem, N, age ? 3 : 5), { at: [0, 121, -6] }), 4),
      lathe(age ? [[5, 126], [5.4, 166]] : [[4.6, 126], [5.8, 132], [4.8, 138], [5.8, 144], [4.8, 150], [5.8, 156], [4.8, 162], [5.4, 166]], N, WRAP[age]), move(ball(8, br, N, age ? 4 : 6), { at: [0, 172, 0] }));
  });
  function swordItem(items, c, P, p, R, s, age, B, { lit = -1, bias = 0, a = 1, flat = '#c8d4dc' } = {}) {
    const v = P.view(p); if (v[2] < -150 * s) return; const px = 200 * s * P.f / max(1, v[2]); if (px < 3 || (v[2] > 60 && abs(v[0]) > v[2] * 1.9 + 200)) return;
    items.push({ d: depthKey(P, p) - bias, draw: () => {
      if (px > 34) return paint(faces(c, P, swordMesh(age, lit), { at: p, R, scale: s }, null, { beams: B, alpha: a }));
      const at = q => P.proj(add(p, app(R, q), s)), A = at([0, -34, 0]), H = at([0, 118, 0]), T = at([0, 172, 0]), L = at([-42, 146, 0]), Q = at([42, 146, 0]); if (!A || !H || !T || !L || !Q) return; const w = max(1, px * 0.1), g = lit >= 0 ? COL[lit] : ['#f0b64a', '#8a6238', '#567046', '#ffc65a'][age];
      c.save(); c.globalAlpha *= a; line(c, [A, H], age ? ['', '#a88a62', '#6b8a5c', '#fff0cc'][age] : flat, w); line(c, [L, H, Q], g, w * 0.55); line(c, [H, T], g, w * 0.6); c.restore();
    } });
  }
  // The 132 of the avenue, the oldest first, and the last five in an arc before the tree. place: { at, R, s, age, moss }
  const RANK = lazy(() => Array.from({ length: 132 }, (_, i) => { const s = i % 2 ? 1 : -1, u = i / 131, old = 1 - u; return { at: [s * (105 + 300 * noise(i + 2) * (0.6 + 0.6 * noise(i + 60))), -26 * old - 8, -6180 + i * 37.6], R: turn((noise(i + 4) - 0.5) * 0.75 * old, (noise(i + 5) - 0.5) * 1.5, (noise(i + 6) - 0.5) * 0.9 * old), s: 0.88 + 0.5 * noise(i + 7), age: u < 0.42 ? 2 : u < 0.86 ? 1 : 0, moss: clamp(1.25 - u * 1.5, 0, 1) }; }));
  const FIVE = lazy(() => five.map(i => { const k = [0, -1, 1, -2, 2][i]; return { at: [k * 210, 0, -640 + abs(k) * 74], R: turn(0, k * -0.16, 0), s: 1.25 }; }));
  // Moss that has climbed a hilt: a cushion of tiny leaves.
  const mossPic = (seed, k = 0) => pic('m' + seed + k, () => texture(160, 120, c => { const cols = k ? ['#06242a', '#0f4a48', '#2a7a62', '#7ac09a'] : ['#0c2616', '#1f5226', '#4f8c34', '#b4d466'], L = []; for (let i = 0; i < 900; i++) { const a = noise(i + seed) * tau, r = pow(noise(i * 1.7 + seed + 4), 0.6), q = r * (0.8 + 0.2 * sin(a * 5 + seed)); L.push([80 + cos(a) * q * 74, 70 + sin(a) * q * 40, i]); } L.sort((a, b) => b[1] - a[1]); for (const [x, y, i] of L) { const u = clamp(1 - (y - 16) / 100 + 0.3 * (noise(i + 9) - 0.5), 0, 0.99) * 3, j = floor(u); leafShape(c, x, y, 3 + 3 * noise(i + 3), 2, noise(i + 5) * 6, tint(cols[j], cols[j + 1], u - j)); } }));
  function rankItems(items, c, P, B, { reach = 3000, clearOf = 0 } = {}) {
    RANK().forEach((w, i) => { const v = P.view(w.at); if (v[2] > reach || hypot(w.at[0] - P.pos[0], w.at[2] - P.pos[2]) < clearOf) return; swordItem(items, c, P, w.at, w.R, w.s, w.age, B); if (w.moss > 0.1 && v[2] > 12 && v[2] < 1500) { items.push({ d: depthKey(P, w.at) - 16, draw: () => { stand(c, P, mossPic(i % 4), [w.at[0], -14, w.at[2] - 10], 62 * w.s * (0.8 + 0.7 * w.moss), { tall: 0.6 }); const h = add(w.at, app(w.R, [4, 118, -4]), w.s); if (w.moss > 0.35) stand(c, P, mossPic((i + 1) % 4), h, 38 * w.s * w.moss, { foot: false, tall: 0.7 }); if (w.moss > 0.7) stand(c, P, mossPic((i + 2) % 4), add(w.at, app(w.R, [-3, 60, -4]), w.s), 30 * w.s, { foot: false, tall: 0.8 }); } }); } });
  }

  // ---- The antlers, traced from the key: one side, x outward and y up, 100 units tall. Faces carry p, how far along they are. ----
  const TINES = [[[[4, 0, 0], [20, 24, -4], [36, 48, -4], [47, 70, 2], [46, 98, 12]], 0, 1, 6.6], [[[30, 40, -4], [48, 46, -12], [62, 63, -16]], 0.42, 0.8, 4], [[[42, 60, -2], [56, 72, 6], [59, 92, 12]], 0.62, 0.94, 3.6], [[[47, 74, 3], [36, 88, 12], [29, 101, 16]], 0.74, 1, 3.2]];
  const antlerHalf = m => { const M = antlerMesh(m), n = M.F.length / 2; return { V: M.V, F: M.F.slice(0, n) }; };
  function antlerMesh(m) {
    const one = TINES.map(([pts, p0, p1, r]) => { const L = bend(pts, 6), M = tube(L, u => r * (1 - 0.72 * u), 8, m), n = L.length - 1; M.F.forEach((f, i) => { f.p = lerp(p0, p1, floor(i / 8) / n); }); return M; });
    const half = join(...one); return join(half, mirror(half));
  }
  const cutAt = (M, u) => u >= 1 ? M : { V: M.V, F: M.F.filter(f => f.p <= u) };
  const BARK = mats.matte('#6d4a30'), GILT = mats.metal('#ffc65a', { metal: 0.35, emit: 0.34, spec: 1.2 }), barkAntler = lazy(() => antlerMesh(BARK)), giltAntler = lazy(() => antlerMesh(GILT));
  const deadHalf = lazy(() => { const M = antlerHalf(mats.matte('#7c776c')); return [mirror(M), M]; });
  // The sacred tree: a braided trunk, roots that hold the clearing, a crown of leaves behind its two boughs.
  const treeMesh = lazy(() => {
    const oak = mats.matte('#5c3f2a'), pale = mats.matte('#83603c'), green = mats.matte('#4c7038'), dark1 = mats.matte('#38261c'), out = [hide([[0, -40, 0, 330, 330], [0, 60, 0, 236, 236], [0, 260, 0, 172, 172], [0, 520, 0, 150, 150], [0, 760, 0, 172, 150], [0, 900, 0, 150, 120], [0, 960, 0, 40, 40]], 18, 12, oak, { up: [0, 0, 1] })];
    for (let i = 0; i < 24; i++) { const a = i * tau / 24; out.push(tube(bend(Array.from({ length: 7 }, (_, j) => { const y = -30 + j * 155, r = [318, 214, 168, 152, 150, 160, 130][j] + 4, b = a + j * 0.2 * (i % 2 ? 1 : 0.55) + 0.1 * sin(j + i); return [cos(b) * r, y, sin(b) * r]; }), 3), u => (24 - 11 * u) * (0.6 + 0.7 * noise(i)), 6, i % 5 === 0 ? green : [oak, pale, dark1][i % 3])); }
    return join(...out);
  });
  const rootsMesh = lazy(() => join(...Array.from({ length: 11 }, (_, i) => { const a = -PI / 2 + (i + 0.5) * tau / 11 + 0.16 * sin(i * 3), L = 640 + 420 * noise(i + 3); return tube(bend(Array.from({ length: 6 }, (_, j) => { const u = j / 5, r = 190 + u * L, b = a + 0.28 * sin(u * 5 + i); return [cos(b) * r, 74 * pow(1 - u, 1.6) - 12 + 20 * sin(u * 9 + i) * (1 - u), sin(b) * r]; }), 3), u => 66 * pow(1 - u, 1.2) + 8, 7, mats.matte(i % 3 ? '#573b27' : '#466a35')); })));
  // The keyhole: the root's knee, and on it the steel collar, part 19, with the slot in its top.
  const KNEE = [0, 0, -400], SLOT = 118, COLS = 2.4, KEYS = 0.5;
  const collarMesh = lazy(() => { const M = robot([19]), b = M.V.reduce((o, v) => o.map((q, i) => i < 3 ? min(q, v[i]) : max(q, v[i - 3])), [9e9, 9e9, 9e9, -9e9, -9e9, -9e9]); const m = robotLook(), F = M.F.map(f => ({ ...f, m: typeof f.m === 'string' ? m[f.m] : f.m })), O = move({ V: M.V, F }, { at: [0, -b[1], -(b[2] + b[5]) / 2] }), h = b[4] - b[1]; O.h = h; O.w = b[3] - b[0]; O.d = b[5] - b[2]; O.y0 = b[1]; O.z0 = (b[2] + b[5]) / 2; return O; });
  const kneeMesh = lazy(() => join(hide([[0, -30, 0, 190, 150], [0, 30, 0, 160, 122], [0, 76, 0, 124, 84], [0, 94, 0, 104, 60]], 14, 6, mats.matte('#5f412a'), { up: [0, 0, 1] }), plate([[-92, 0], [92, 0], [92, 52], [-92, 52]].map(([x, y]) => [x, y]), 1, mats.matte('#6a4a30')), ...[-1, 1].flatMap(s => [tube(bend([[s * 150, 10, -70], [s * 118, 74, -60], [s * 104, 100, -20], [s * 118, 70, 60]], 4), u => 20 - 6 * u, 6, mats.matte('#6e4d31'))])));
  // A leaf of gold, a long spindle with a rib, 100 tall.
  const goldLeaf = lazy(() => { const p = s => (u, v) => { const y = v * 100 - 50, w = 21 * pow(max(0, sin(v * PI)), 0.8), x = (u * 2 - 1) * w; return [x * s, y, -s * (3 - abs(x) * 0.34)]; }; const m = { ...mats.metal('#ffd98a', { metal: 0.3, emit: 0.5 }), two: true }; return join(surface(p(1), 6, 8, m), over(tube([[0, -54, -3.4], [0, 0, -4], [0, 48, -3]], 1.4, 5, mats.metal('#c98a34', { emit: 0.25 })), 2)); });
  // The firefly: a dark beetle with its shells open and a lit tail. Its light only breathes.
  const flyMesh = lazy(() => { const dark = mats.paint('#2a1c18', { spec: 0.6 }), red = mats.paint('#c2452e'), lit = mats.glow('#fff0a0', { emit: 1.25 }); return { body: join(hide([[0, 0, -16, 1, 1], [0, 0.5, -13, 5, 4.4], [0, 1, -8, 6.6, 5.4], [0, 1, 0, 6.4, 5.6], [0, 0.6, 4, 6, 5.4]], 10, 8, (u, v) => v > 0.3 && v < 0.62 ? red : dark), hide([[0, 0.6, 3.6, 6, 5.4], [0, 0, 11, 5.6, 5], [0, -1, 17, 3.4, 3.2], [0, -1.6, 20, 0.6, 0.6]], 10, 6, lit), ...sides.flatMap(s => [tube([[s * 2, 3, -14], [s * 6, 8, -21], [s * 11, 9, -26]], 0.5, 4, dark), ...[-8, -3, 2].map(z => tube([[s * 5, -2, z], [s * 11, -3, z - 1], [s * 13, -9, z]], 0.6, 4, dark))])), shell: move(hide([[0, 0, 0, 0.6, 0.6], [0, 0, 5, 4, 1.5], [0, 0, 14, 4.4, 1.6], [0, 0, 22, 1, 0.5]], 8, 6, dark), { at: [3, 0, 0] }) }; });
  function firefly(items, c, P, p, dir, s, t, B, { open = 1, a = 1, power = 1 } = {}) {
    const q = P.proj(p); if (!q) return; const R = turn(-0.12 * open, atan2(-dir[0], -dir[2]), 0), px = 40 * s * P.f / q[2], beat = 0.86 + 0.14 * sin(t * 1.9);
    items.push({ d: depthKey(P, p) - 8 * s, draw: () => {
      if (px > 9) { const M = flyMesh(); paint([...faces(c, P, M.body, { at: p, R, scale: s }, null, { beams: B, alpha: a }), ...sides.flatMap(k => faces(c, P, k > 0 ? M.shell : pic('shellL', () => mirror(M.shell)), { at: add(p, app(R, [k * 1.5, 5, -7]), s), R: mul(R, turn(0.5 * open, k * 1.05 * open, 0)), scale: s }, null, { beams: B, alpha: a }))]);
        if (open > 0.1) for (const k of sides) { const w = sin(t * 23 + 1) * 0.5, at = (x, z) => P.proj(add(p, app(R, [k * x, 5 + x * (0.35 + w), z]), s)), pts = [at(2, -6), at(20, -10), at(34, -2), at(30, 8), at(12, 5)]; if (pts.every(Boolean)) { c.save(); c.globalAlpha *= 0.4 * a * open; poly(c, pts, '#eafff0', '#ffffff', 1); c.restore(); } } }
      const e = P.proj(add(p, app(R, [0, 0, 12]), s)); if (e) lay(c, () => { const r = 46 * s * P.f / e[2]; glow(c, e[0], e[1], r * 2.6, '#ffe27a', 0.42 * a * beat * power); glow(c, e[0], e[1], r * 0.8, '#fff6c0', 0.8 * a * power); });
    } });
  }
  // Leaves in the air: near ones tumble, all of them drift on one wind.
  function drift(c, P, t, n, { box: [w, h, d] = [2600, 1100, 2600], at = P.pos, wind = [60, -34, -20], cols = ['#9fd75a', '#5fae48', '#e3c85a'], size = 15, a = 1, seed = 0, y0 = 0 } = {}) {
    c.save(); c.globalAlpha *= a;
    for (let i = 0; i < n; i++) { const wrap = (v, m, o) => { const k = v - o; return o + k - floor((k + m / 2) / m) * m; }, p = [wrap(noise(i + seed) * w + wind[0] * t + 40 * sin(t + i), w, at[0]), y0 + frac(noise(i + seed + 1) + wind[1] * t / h) * h, wrap(noise(i + seed + 2) * d + wind[2] * t, d, at[2])], q = P.proj(p); if (!q || q[2] < 26) continue; const s = size * (0.6 + 0.8 * noise(i + 3)) * P.f / q[2]; if (s < 0.6 || s > 130) continue; const f = cos(t * (1.4 + noise(i + 5) * 1.6) + i); leafShape(c, q[0], q[1], s, max(0.8, abs(f) * s * 0.55), i + t * (noise(i + 6) - 0.5) * 2, f > 0 ? cols[i % cols.length] : deep(cols[i % cols.length], 0.35)); }
    c.restore();
  }
  function motes(c, P, t, n, col, { box: [w, h, d] = [1800, 700, 1800], size = 3, a = 0.8, seed = 0, rise: up = 8 } = {}) {
    lay(c, () => { for (let i = 0; i < n; i++) { const o = P.pos, x = noise(i + seed) * w, z = noise(i + seed + 1) * d, wx = o[0] + frac((x - o[0]) / w + 0.5 + 0.004 * t * (noise(i) - 0.5)) * w - w / 2, wz = o[2] + frac((z - o[2]) / d + 0.5) * d - d / 2, q = P.proj([wx + 14 * sin(t * 0.7 + i), frac(noise(i + seed + 2) + up * t / h) * h + o[1] - h * 0.4, wz]); if (!q || q[2] < 30) continue; const r = size * P.f / q[2] * (0.5 + noise(i + 4)); if (r > 0.3) glow(c, q[0], q[1], min(60, r * 4), col, a * (0.55 + 0.45 * sin(t * (0.6 + noise(i + 5)) + i)) * min(1, q[2] / 160)); } });
  }
  // Grass and low leaves, always round the camera: [half width, reach] of the patch.
  const tuftPic = (pal, far, seed) => pic('t' + pal + far + seed, () => texture(128, 72, c => { const q = PAL[pal], h = v => tint(v, q.haze, FAR[far]); for (let i = 0; i < 46; i++) { const x = 64 + (noise(i + seed) - 0.5) * 84, l = 26 + 34 * noise(i + seed + 1), b = (x - 64) / 50 + (noise(i + seed + 2) - 0.5) * 0.7; c.beginPath(); c.moveTo(x - 2.4, 72); c.quadraticCurveTo(x + b * 6, 72 - l * 0.6, x + b * 22, 72 - l); c.quadraticCurveTo(x + b * 9 + 2, 72 - l * 0.5, x + 2.4, 72); c.fillStyle = h(tint(q.fern[0], q.fern[1], noise(i + seed + 3) * 0.75)); c.fill(); } c.globalCompositeOperation = 'destination-out'; c.fillStyle = fade(c, 0, 50, 0, 72, '#00000000', '#000000ff'); c.fillRect(0, 50, 128, 22); }));
  function grass(items, c, P, pal, n, { wide = 1100, reach = 1900, y = 0, skip } = {}) { const fx = sin(P.yaw), fz = cos(P.yaw), cx = P.pos[0] + fx * reach * 0.5, cz = P.pos[2] + fz * reach * 0.5, W = wide * 2; for (let i = 0; i < n; i++) { const x = cx - wide + frac(noise(i + 400) - cx / W) * W, z = cz - reach / 2 + frac(noise(i + 900) - cz / reach) * reach; if (skip?.(x, z)) continue; const v = P.view([x, y, z]); if (v[2] < 30 || abs(v[0]) > v[2] * 1.7 + 80) continue; items.push({ d: depthKey(P, [x, y, z]) + 6, draw: () => stand(c, P, tuftPic(pal, farOf(v[2], reach * 1.4), i % 3), [x, y - 5, z], 70 + 80 * noise(i + 33), { flip: i % 2 > 0, a: min(1, (reach - v[2]) / 500 + 0.15) }) }); } }
  // Ground: a floor that fades into the haze, with patches of moss, light and shade lying on it.
  function floorOf(c, P, X, Y, cols, patches = 0, seed = 0, tones = ['#8fd45a', '#0a2a1c']) {
    const y = clamp(P.horizon, -Y * 1.2, Y * 1.2); c.fillStyle = fade(c, 0, y, 0, max(y + 1, Y), ...cols); c.fillRect(-X * 1.2, y, X * 2.4, Y * 1.2 - y + 10);
    for (let i = 0; i < patches; i++) { const z = P.pos[2] - 100 + frac(noise(i + seed) - P.pos[2] / 3000) * 3000, x = P.pos[0] + frac(noise(i + seed + 1) - P.pos[0] / 2600) * 2600 - 1300; spill(c, P, [x, 0, z], 90 + 190 * noise(i + seed + 2), tones[i % 2], i % 2 ? 0.5 : 0.22, 'source-over'); }
  }
  // ---- The five star beasts, each with a body of its own. They face -z, stand on y = 0 and are about 130 tall at scale 1. ----
  const fur = (col, o) => mat(col, { spec: 0.08, gloss: 10, wrap: 0.34, rim: 0.5, ...o }), claw = mats.paint('#f1ead2'), EYE = COL.map((_, i) => mats.glow(['#ff9d14', '#ffc814', '#38a8ff', '#ffc21a', '#9be03a'][i], { emit: 0.95 })), night = mats.matte('#0f0d14');
  const spike = (len, w, m, flat = 0.55) => { // one lock of fur or a feather's tip: four sides to a point, growing along -y
    const V = [[-w, 0, 0], [0, 0, -w * flat], [w, 0, 0], [0, 0, w * flat], [0, -len, 0]], F = []; for (let k = 0; k < 4; k++) { const a = k, b = (k + 1) % 4, n = norm([[-0.6, 0.2, -1], [0.6, 0.2, -1], [0.6, 0.2, 1], [-0.6, 0.2, 1]][k]); F.push({ v: [a, 4, b], n, m }); } return fixed({ V, F });
  };
  // Faces turned to agree with their own direction.
  function fixed(M) { for (const f of M.F) { const [a, b, d] = f.v.map(i => M.V[i]), n = cross(sub(b, a), sub(d, a)), w = f.n || f.N[0]; if (dot(n, w) > 0) { f.v = [...f.v].reverse(); if (f.N) f.N = [...f.N].reverse(); } } return M; }
  // A mesh that grows along -y, planted at a point and turned to grow along dir.
  function grow(M, at, dir) { const d = norm(dir), y = d.map(v => -v), z0 = abs(y[2]) < 0.94 ? [0, 0, 1] : [0, 1, 0], x = norm(cross(y, z0)), z = cross(x, y), R = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; return { V: M.V.map(v => add(app(R, v), at)), F: M.F.map(f => ({ ...f, n: f.n && app(R, f.n), N: f.N && f.N.map(n => app(R, n)) })) }; }
  // Flat spots laid on a body, at corners of its own mesh.
  function dots(M, n, seed, r, m, ok) { const N = []; for (const f of M.F) f.N?.forEach((q, i) => { N[f.v[i]] = q; }); const out = []; for (let i = 0; i < n * 4 && out.length < n; i++) { const k = floor(noise(i + seed) * M.V.length), p = M.V[k]; if (!N[k] || !ok(p, N[k])) continue; out.push(over(grow(move(ball(r * (0.7 + 0.6 * noise(i + seed + 3)), m, 6, 4), { scale: [1, 0.16, 1.3] }), p, N[k]), 3)); } return join(...out); }
  function vane(len, w, m, rib, bendy = 0.1) { // a feather along +x, its flat side up
    const at = (u, k) => [len * u, -bendy * len * u * u, k * w * pow(max(0.02, sin(min(1, u * 1.04 + 0.05) * PI)), 0.55) - 0.12 * len * u * u * 0.6], V = [], F = [], n = 3;
    for (let i = 0; i <= n; i++) for (const k of [-1, 0, 1]) { const p = at(i / n, k); if (!k) p[1] += w * 0.14; V.push(p); }
    for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) { const a = i * 3 + k; F.push({ v: [a, a + 1, a + 4, a + 3], n: norm([0, 1, k ? 0.3 : -0.3]), m: k ? m : rib }); } return fixed({ V, F });
  }
  // Limbs: segments [length, width at the top, at the bottom, depth top, depth bottom, rest angle], then a paw.
  const limb = (segs, m) => segs.map(([l, w0, w1, d0, d1]) => hide([[0, d0 * 0.7, 0, w0 * 0.45, d0 * 0.45], [0, d0 * 0.2, 0, w0, d0], [0, -l * 0.4, 0, lerp(w0, w1, 0.45), lerp(d0, d1, 0.4)], [0, -l * 0.85, 0, w1, d1], [0, -l - d1 * 0.5, 0, w1 * 0.6, d1 * 0.6]], 9, 6, m, { up: [0, 0, 1] }));
  const paw = (w, l, m) => join(hide([[0, 1, w * 0.9, w * 0.5, 3], [0, 2, w * 0.4, w * 0.95, 6], [0, 1, -l * 0.45, w, 5.4], [0, 0, -l * 0.8, w * 0.7, 3.4]], 9, 5, m), ...[-1, 0, 1].flatMap(k => [move(ball(w * 0.36, m, 7, 5), { at: [k * w * 0.6, 0.6, -l * 0.82], scale: [1, 0.9, 1.35] }), move(spike(6, 1.3, claw, 1), { at: [k * w * 0.6, 0, -l * 0.82 - w * 0.36], turn: [1.15, 0, 0] })]));
  const ring = (n, f) => Array.from({ length: n }, (_, i) => f(i * tau / n, i));
  const eyes = (i, x, y, z, r, tilt = 0.35) => sides.flatMap(s => [over(move(ball(r, EYE[i], 8, 5), { at: [s * x, y, z], turn: [0, s * 0.5, s * tilt], scale: [1.35, 0.72, 0.6] }), 3), over(move(ball(r * 0.42, night, 6, 4), { at: [s * (x + r * 0.12), y - r * 0.05, z - r * 0.5], scale: [0.8, 1.3, 0.6] }), 5)]);
  const FRONT = { x: 17, y: 96, z: -34, segs: [[45, 12, 8.4, 14, 9, -0.2], [44, 8, 6.6, 8.6, 6.8, 0.2]] }, BACK = { x: 15, y: 101, z: 44, segs: [[42, 13, 9, 18, 10, 0.42], [39, 8.6, 5.6, 9.6, 6, -1.06], [27, 5.6, 6, 6, 5.6, 0.64]] };
  function quadBeast(i, o) { // a cat or a dog from its measurements; o.head() gives [neck and head, jaw, jaw hinge]
    const k = o.thick || 1, legs = (L, m) => ({ ...L, y: L.y * (o.leg || 1), segs: L.segs.map(([l, a, b, d, e, r]) => [l * (o.leg || 1), a * k, b * k, d * k, e * k, r]), m });
    const F = legs(FRONT, o.sock || o.body), B = legs(BACK, o.sock || o.body), [cw, ch, mw, mh, hw, hh] = o.girth, y = F.y, L = o.long || 1;
    const torso = join(hide([[0, y + 6, -62 * L, 1, 1], [0, y + 4, -56 * L, cw * 0.7, ch * 0.72], [0, y, -34 * L, cw, ch], [0, y + 1, -8, mw * 1.02, mh * 1.05], [0, y + 4 + (o.arch || 0), 18, mw, mh], [0, B.y + (o.arch || 0) * 0.4, 44, hw, hh], [0, B.y + 2, 60, hw * 0.72, hh * 0.74], [0, B.y + 5, 69, 1, 1]], 16, 16, o.coat || o.body), ...(o.extra ? o.extra(y, B.y) : []));
    if (o.spots) Object.assign(torso, join(torso, o.spots(torso)));
    return { kind: 'quad', torso, F, B, meshF: limb(F.segs, F.m).map((M, j) => j ? M : M), meshB: limb(B.segs, B.m), pawF: paw(9 * k, 22 * k, o.toe || F.m), pawB: paw(8 * k, 20 * k, o.toe || B.m), neck: [0, y + 10, -46 * L], head: o.head(), tail: { at: [0, B.y + 8, 64], ...o.tail } };
  }
  const BEASTS = [
    lazy(() => { // Lion: heavy in the shoulder, a mane of flames in four rings
      const body = fur('#a8462a'), dark = fur('#5a1f1c'), cream = fur('#e0a868'), M = [fur('#5e1512'), fur('#c42f1a'), fur('#ff6a24'), fur('#ffb23c')];
      return quadBeast(0, { body, sock: body, toe: cream, thick: 1.16, girth: [26, 30, 21, 24, 21, 25], coat: (u, v) => { const a = sin(-u * tau); return a < -0.55 ? cream : v > 0.3 && frac(v * 9) < 0.22 && a > -0.1 ? dark : body; }, tail: { n: 9, len: 92, r: 3.6, m: body, tuft: M[2], lift: 0.5 }, head: () => {
        const H = [0, 34, -34], mane = [0, 1, 2, 3, 4].flatMap(j => ring([17, 18, 17, 15, 13][j], (a0, q) => { const a = a0 + j * 0.4, r = [25, 27, 26, 23, 18][j], z = [16, 4, -9, -21, -31][j], l = [44, 46, 40, 31, 19][j] * (0.85 + 0.35 * noise(q + j * 9)), low = 1 + 0.35 * max(0, -sin(a)), yc = [14, 22, 29, 33, 35][j]; return grow(spike(l * low, [12, 11.5, 10.5, 9, 6.6][j], M[min(3, j)], 0.5), [cos(a) * r, yc + sin(a) * r, z], [cos(a) * 0.62, sin(a) * 0.62 - 0.12, 0.72 - 0.1 * j]); }));
        const skull = join(hide([[0, 6, 6, 20, 24], [0, 20, -8, 22, 24], [0, 34, -18, 22, 21], [0, 37, -32, 18.5, 17], [0, 34, -43, 13, 12], [0, 30, -54, 10.5, 9], [0, 29, -60, 7, 6.4], [0, 29, -62.5, 1, 1]], 16, 14, (u, v) => v > 0.62 && sin(-u * tau) < 0.12 ? cream : body), ...eyes(0, 9.6, 41, -44, 3.6), over(move(plate([[-6.4, 3], [6.4, 3], [2, -3.6], [-2, -3.6]], 4, night, { bevel: 1 }), { at: [0, 33, -64] }), 3), ...sides.flatMap(s => [move(hide([[0, 0, 0, 7, 3], [0, 6, 0, 7, 3], [0, 13, 0, 3.6, 2]], 8, 4, dark, { up: [0, 0, 1] }), { at: [s * 17, 50, -24], turn: [0, 0, -s * 0.55] }), over(tube([[s * 5, 46, -46], [s * 10, 48.6, -42], [s * 15, 47, -36]], 0.8, 5, fur('#8a3420')), 1), move(spike(8, 1.5, claw, 1), { at: [s * 5, 25, -55] })]));
        return [join(skull, ...mane), join(hide([[0, 20, -26, 10, 5], [0, 19, -40, 10, 5], [0, 19.5, -52, 7.6, 4], [0, 20.5, -58, 3, 2]], 10, 6, cream), ...sides.map(s => move(spike(6, 1.3, claw, 1), { at: [s * 4.4, 21, -55], turn: [PI, 0, 0] }))), [0, 22, -28]];
      } });
    }),
    null, null,
    lazy(() => { // Wolf: narrow and long in the leg, a ruff, upright ears, lightning down its flanks
      const body = fur('#3b4258'), pale = fur('#c9c2a4'), mark = mats.glow('#ffd84a', { emit: 0.8 }), dark = fur('#1d2130');
      return quadBeast(3, { body, sock: dark, toe: pale, thick: 0.84, leg: 1.12, girth: [19, 27, 14, 18, 15, 21], coat: (u, v) => { const a = sin(-u * tau); return a < -0.45 ? pale : a > 0.62 ? dark : body; }, extra: (y) => sides.flatMap(s => [[-40, 1], [-6, 0.8], [28, 0.72]].map(([z, k]) => over(move(tube([[0, 14, 6], [0, 5, -5], [0, 3, 5], [0, -9, -6]], u => 1.9 * k * (1.1 - u * 0.7), 4, mark), { at: [s * (z < -20 ? 19.8 : 15.4), y + 2, z] }), 3))),
        tail: { n: 8, len: 78, r: 9, m: body, tuft: pale, lift: -0.5, bushy: true }, head: () => {
          const ruff = [0, 1, 2].flatMap(j => ring(13, (a0, q) => { const a = a0 + j * 0.5; return grow(spike([30, 27, 20][j] * (0.8 + 0.4 * noise(q + j * 5)), [9, 8, 6.6][j], j === 1 ? pale : body, 0.5), [cos(a) * [14, 14, 12][j], [8, 17, 28][j] + sin(a) * [17, 16, 13][j], [8, -2, -11][j]], [cos(a) * 0.5, sin(a) * 0.5 - 0.2, 0.8]); }));
          return [join(hide([[0, 2, 10, 14, 17], [0, 18, -6, 14, 17], [0, 36, -18, 14, 14], [0, 42, -30, 13, 11.6], [0, 39, -41, 8.4, 8], [0, 36, -54, 6.2, 5.8], [0, 34.6, -68, 4.8, 4.6], [0, 34.4, -71, 1, 1]], 14, 14, (u, v) => sin(-u * tau) < -0.1 && v > 0.36 ? pale : v > 0.72 ? dark : body), ...eyes(3, 7.6, 44, -39, 2.8, 0.5), over(move(ball(3, night, 7, 5), { at: [0, 37, -71] }), 2), ...sides.flatMap(s => [move(spike(26, 7.4, body, 0.5), { at: [s * 9, 48, -24], turn: [PI - 0.12, 0, s * 0.2] }), over(move(spike(17, 4, mark, 0.4), { at: [s * 9, 49, -26.4], turn: [PI - 0.12, 0, s * 0.2] }), 3), move(spike(6, 1, claw, 1), { at: [s * 3, 32, -64] })]), ...ruff), join(hide([[0, 30, -30, 7, 4], [0, 29, -44, 5.4, 3.4], [0, 29.4, -60, 3.8, 2.6], [0, 30, -66, 1, 1]], 9, 6, pale)), [0, 32, -32]];
        } });
    }),
    lazy(() => { // Wildcat: small and round-headed, a high back, tufted ears, a very long tail, petals for spots
      const body = fur('#d98aa6'), pale = fur('#f7dfe0'), rose = fur('#8c2f62');
      return quadBeast(4, { body, sock: body, toe: pale, thick: 0.86, leg: 0.92, long: 0.92, arch: 9, girth: [18, 21, 16, 19, 18, 22], coat: (u, v) => { const a = sin(-u * tau); return a < -0.5 ? pale : body; }, spots: M => dots(M, 34, 5, 3.6, rose, (p, n) => n[1] > -0.25 && p[2] > -50), tail: { n: 12, len: 132, r: 5, m: body, tuft: rose, lift: 0.95, band: rose }, head: () => {
        const cheeks = sides.flatMap(s => [0, 1, 2].map(j => move(spike(17 - j * 2, 4.4, j % 2 ? body : pale, 0.6), { at: [s * 15, 26 - j * 5, -20 + j * 4], turn: [0.5, 0, s * (1.25 - j * 0.3)] })));
        return [join(hide([[0, 0, 8, 13, 15], [0, 14, -6, 13, 14], [0, 28, -14, 18, 16], [0, 31, -26, 17.4, 15.4], [0, 28, -36, 11.6, 10.4], [0, 25, -42, 7.4, 6.4], [0, 24.6, -44.6, 1, 1]], 16, 13, (u, v) => sin(-u * tau) < 0 && v > 0.55 ? pale : body), ...eyes(4, 8.4, 33, -36.5, 4, 0.3), over(move(plate([[-3, 1.6], [3, 1.6], [0, -2.4]], 2.4, rose, { bevel: 0.6 }), { at: [0, 28.6, -45] }), 3), ...sides.flatMap(s => [move(spike(22, 8.6, body, 0.45), { at: [s * 11, 41, -20], turn: [PI - 0.1, 0, s * 0.36] }), over(move(spike(14, 5, rose, 0.3), { at: [s * 11, 42, -22.6], turn: [PI - 0.1, 0, s * 0.36] }), 3), move(spike(15, 1.3, rose, 1), { at: [s * 18, 60, -18], turn: [PI, 0, s * 0.2] })]), ...[-1, 0, 1].map(k => over(tube([[k * 5, 46.6, -20], [k * 4, 45, -29], [k * 3, 40, -35]], 1.5, 5, rose), 2)), ...cheeks), hide([[0, 18, -20, 8, 4], [0, 17.6, -32, 7, 3.6], [0, 18.6, -40, 3.6, 2.4]], 9, 5, pale), [0, 20, -22]];
      } });
    })
  ];
  BEASTS[2] = lazy(() => { // Gorilla: a hill of shoulders on long arms, a silver back, a deep brow
    const body = fur('#27477e'), dark = fur('#142443'), silver = fur('#a9cdea'), face = mats.matte('#1b2434', { spec: 0.2 });
    const torso = join(hide([[0, 44, 50, 1, 1], [0, 48, 42, 24, 20], [0, 62, 26, 28, 26], [0, 86, 4, 33, 29], [0, 108, -16, 42, 30], [0, 120, -30, 34, 24], [0, 122, -42, 16, 15], [0, 122, -48, 1, 1]], 18, 16, (u, v) => { const a = sin(-u * tau); return a > 0.25 && v > 0.14 && v < 0.64 ? silver : a < -0.35 && v > 0.4 ? face : body; }), ...sides.flatMap(s => Array.from({ length: 12 }, (_, i) => { const u = i / 11; return grow(spike(26 + 10 * noise(i), 8, i % 3 ? body : silver, 0.45), [s * (26 + 13 * sin(u * 2.4)), lerp(70, 116, u), lerp(26, -14, u)], [s * 0.5, -0.8, 0.5]); })));
    const A = { x: 41, y: 114, z: -20, segs: [[54, 19, 14, 19, 14, -0.06], [52, 17, 12, 17, 12, 0.1]] }, L = { x: 19, y: 52, z: 28, segs: [[28, 16, 12, 18, 13, 0.5], [22, 12, 9, 13, 10, -0.6]] };
    const fist2 = join(hide([[0, 6, 10, 8, 8], [0, 2, 0, 13, 9.4], [0, 1, -10, 13.4, 9], [0, 0, -17, 10, 6]], 9, 5, face), ...[-1.5, -0.5, 0.5, 1.5].map(k => move(ball(4.4, face, 7, 5), { at: [k * 6.2, 0, -17], scale: [1, 1.2, 1.2] })));
    const head = [join(hide([[0, -8, 20, 24, 20], [0, 2, 4, 24, 22], [0, 12, -8, 21, 22], [0, 15, -20, 18, 18], [0, 8, -29, 14, 13], [0, 2, -36, 10.6, 9], [0, 1, -39, 1, 1]], 16, 12, (u, v) => v > 0.62 ? face : body), hide([[0, 14, 14, 6, 8], [0, 24, 6, 13, 12], [0, 27, -6, 12, 9], [0, 22, -18, 8, 4]], 12, 6, body), over(tube(bend([[-17, 15, -20], [-10, 19.5, -28], [0, 18, -30.5], [10, 19.5, -28], [17, 15, -20]], 4), 4.4, 7, dark), 3), ...eyes(2, 6.6, 11.2, -33.4, 2.7, 0.2), ...sides.flatMap(s => [over(move(ball(2, night, 6, 4), { at: [s * 3.4, 4.4, -38.4] }), 4), move(ball(6, face, 8, 5), { at: [s * 21, 10, -8], scale: [0.5, 1, 0.8] })])), hide([[0, -8, -10, 14, 7], [0, -9, -24, 12.6, 7], [0, -7, -34, 8, 4.6], [0, -6, -37, 1, 1]], 12, 6, face), [0, -4, -12]];
    return { kind: 'ape', torso, F: A, B: L, meshF: limb(A.segs, body).map((M, j) => join(M, ...ring(9, (a, i) => grow(spike(24, 6, i % 2 ? body : dark, 0.5), [cos(a) * (j ? 13 : 15), j ? -8 - 12 * (i % 3) : -26 - 8 * (i % 3), sin(a) * (j ? 13 : 15)], [cos(a) * 0.42, -0.9, sin(a) * 0.42 + 0.1])))), meshB: limb(L.segs, dark), pawF: fist2, pawB: move(fist2, { scale: [0.9, 0.9, 1.1] }), neck: [0, 128, -36], head };
  });
  BEASTS[1] = lazy(() => { // Falcon: a keel of a body, wings of three joints, a hooked beak and a fan of a tail
    const body = fur('#1f7a54'), cream = fur('#e6e6b4'), F1 = fur('#17503f', { two: true }), F2 = fur('#2f9a66', { two: true }), F3 = fur('#a4f0b0', { two: true }), beak = mats.paint('#f2b73c');
    const torso = join(hide([[0, 0, 60, 1, 1], [0, 0, 48, 9, 7], [0, -2, 20, 18, 16], [0, -4, -12, 21, 21], [0, 2, -36, 14, 15], [0, 7, -48, 12.6, 12.6], [0, 9, -60, 12, 11.6], [0, 7.6, -69, 7.4, 7.4], [0, 6, -73, 2, 2]], 14, 16, (u, v) => sin(-u * tau) < -0.15 && v < 0.86 ? (frac(v * 11) < 0.3 ? F2 : cream) : body), over(hide([[0, 9, -68, 6.6, 6], [0, 8.6, -76, 5, 5.4], [0, 5, -84, 3, 3.6], [0, -1, -87, 0.8, 1]], 8, 6, beak), 2), ...eyes(1, 9.6, 12.4, -64, 3, 0.2), ...sides.map(s => over(tube([[s * 11.6, 6, -58], [s * 10.6, 1, -62], [s * 9, -3, -60]], 2, 5, F1), 2)), ...[0, 1, 2, 3, 4, 5].map(j => move(spike(26 - j, 4.6, j % 2 ? F3 : F2, 0.5), { at: [0, 20 - j * 0.6, -58 + j * 5], turn: [-1.05, 0, 0] })));
    const tail = join(...[-3, -2, -1, 0, 1, 2, 3].map(k => move(vane(66 - abs(k) * 3, 9, k % 2 ? F2 : F1, F3), { at: [0, 0.4 * abs(k), 0], turn: [0, -PI / 2 + k * 0.15, 0] })));
    const wing = [[46, [[0, 58, 12], [10, 62, 12], [20, 66, 12], [30, 70, 12], [40, 72, 12]]], [52, [[2, 74, 12], [13, 78, 12], [24, 84, 12], [35, 90, 12], [46, 94, 12]]], [10, [[-2, 98, 11.5], [2, 106, 11.5], [6, 112, 11], [9, 116, 10.5], [11, 114, 10], [12, 106, 9]]]].map(([l, fs], j) => ({ l, M: join(hide([[-2, 0, 0, 5, 5], [l * 0.3, 0, 0, 7 - j, 5.4 - j], [l, 0, 0, 5 - j, 4 - j]], 8, 4, body), ...fs.map(([x, len, w], q) => move(vane(len, w, q % 2 ? F2 : F1, F3), { at: [x, -0.6 - q * 0.25, 3], turn: [0, j < 2 ? -PI / 2 + 0.2 + j * 0.16 : -PI / 2 + 0.44 + q * 0.21, 0] })), ...(j < 2 ? [0, 1, 2, 3, 4].map(q => over(move(vane(34, 8.6, q % 2 ? body : F2, F3), { at: [q * l / 4.6, 2.6, 1], turn: [0, -PI / 2 + 0.2, 0] }), 3)) : [])) }));
    return { kind: 'bird', torso, tail, wing, wingL: wing.map(w => ({ l: w.l, M: mirror(w.M) })), foot: join(...sides.map(s => join(tube([[s * 8, -16, 14], [s * 9, -30, 6]], 3, 6, beak), ...[-1, 0, 1].map(k => tube(bend([[s * 9, -30, 6], [s * 9 + k * 7, -34, -5], [s * 9 + k * 8, -42, -9]], 3), u => 2 * (1.05 - u), 5, beak))))) };
  });
  // place: { at, yaw, pitch, roll, s }. pose: { F: [[a, b], [a, b]], B: [...], head: [rx, ry, rz], jaw, wave, flap }. Angles are added to a rest.
  function beastFaces(c, P, i, place, pose, B, o = {}) {
    const A = BEASTS[i](), R0 = turn(place.pitch || 0, place.yaw || 0, place.roll || 0), root1 = { at: place.at, R: R0, scale: place.s }, out = [], add1 = (M, pl) => { for (const f of faces(c, P, M, pl, null, { beams: B, ...o })) out.push(f); }, w = pose.wave || 0;
    if (A.kind === 'bird') {
      add1(A.torso, root1); add1(A.foot, root1); add1(A.tail, within(root1, [0, 1, 46], [pose.fan || 0.06, 0, 0]));
      const f = pose.flap || 0; for (const s of sides) { let q = within(root1, [s * 13, 7, -18], [0, s * (pose.sweep || 0), s * f]); (s > 0 ? A.wing : A.wingL).forEach((b, j) => { if (j) q = within(q, [s * [46, 52][j - 1], 0, 0], [0, -s * (pose.sweep || 0) * [0, 1.1, 0.9][j], s * f * [0, -0.35, -0.5][j] + s * (pose.curl || 0)]); add1(b.M, q); }); }
      return out;
    }
    add1(A.torso, root1); const H = within(root1, A.neck, pose.head || [0, 0, 0]); add1(A.head[0], H); add1(move(A.head[1], { at: A.head[2].map(v => -v) }), within(H, A.head[2], [-(pose.jaw || 0) * 0.55, 0, 0]));
    for (const [L, M, pw, ps] of [[A.F, A.meshF, A.pawF, pose.F], [A.B, A.meshB, A.pawB, pose.B]]) sides.forEach((s, j) => {
      let q = root1, p = [s * L.x, L.y, L.z]; L.segs.forEach((g, n) => { const extra = ps?.[j]?.[n] || 0; q = within(q, p, [g[5] + extra, 0, n || !ps?.[j]?.[3] ? 0 : s * ps[j][3]]); add1(M[n], q); p = [0, -g[0], 0]; });
      const e = placeP(q, p); add1(pw, { at: e, R: pose.loose ? mul(q.R, turn(-0.3, 0, 0)) : mul(turn(0, place.yaw || 0, 0), turn((place.pitch || 0) * 0.5, 0, 0)), scale: place.s });
    });
    if (A.tail) { const T = A.tail, pts = Array.from({ length: T.n + 1 }, (_, n) => { const u = n / T.n, a = -0.9 + T.lift * u * 2.4 + 0.25 * sin(w * 1.6 - u * 3); return [16 * u * sin(w * 1.1 - u * 3.4), 0, 0, a]; }); let y = 0, z = 0; const L = pts.map((q, n) => { if (n) { y += sin(q[3]) * T.len / T.n; z += cos(q[3]) * T.len / T.n; } return [q[0], y, z]; }), M = tube(L, u => T.bushy ? 2.5 + T.r * sin(min(1, u * 0.95 + 0.08) * PI) : T.r * (1 - 0.5 * u), 7, T.m), n = M.F.length; M.F.forEach((f, q) => { const u = q / n; f.m = u > (T.bushy ? 0.72 : 0.9) || (T.band && floor(q / 7) % 3 === 2) ? T.tuft : T.m; }); add1(join(M, T.bushy ? null : move(ball(T.r * (T.band ? 1.05 : 1.7), T.tuft, 8, 6), { at: L[T.n], scale: [1, 1, 1.5] })), within(root1, T.at, null)); }
    return out;
  }
  // Where a front paw is, in the world.
  function pawAt(i, place, pose, j) { const A = BEASTS[i](), root1 = { at: place.at, R: turn(place.pitch || 0, place.yaw || 0, place.roll || 0), scale: place.s }, s = sides[j], L = A.F; let q = root1, p = [s * L.x, L.y, L.z]; L.segs.forEach((g, n) => { q = within(q, p, [g[5] + (pose.F?.[j]?.[n] || 0), 0, n || !pose.F?.[j]?.[3] ? 0 : s * pose.F[j][3]]); p = [0, -g[0], 0]; }); return placeP(q, p); }
  const beastItem = (items, c, P, i, place, pose, B, o = {}) => { const mid1 = add(place.at, [0, 80 * place.s, 0]); items.push({ d: depthKey(P, mid1) - (o.bias || 0), draw: () => paint(beastFaces(c, P, i, place, pose, B, o)) }); };
  // Gaits: a gallop, a walk, and a watchful stand.
  const gallop = p => { const a = sin(p * tau), b = sin(p * tau - 0.7), d = sin(p * tau + 2.4), e = sin(p * tau + 1.8); return { F: [[a * 0.85, -0.45 * max(0, cos(p * tau))], [b * 0.85, -0.45 * max(0, cos(p * tau - 0.7))]], B: [[d * 0.7, -0.3 * max(0, -d)], [e * 0.7, -0.3 * max(0, -e)]], head: [0.08 * a, 0, 0], wave: p * tau, loose: true, lift: 10 * abs(sin(p * PI + 0.4)), tip: 0.09 * sin(p * tau + 0.9) }; };
  const walk = p => { const f = q => { const s = sin(q * tau); return [s * 0.32, -0.34 * max(0, cos(q * tau))]; }; return { F: [f(p), f(p + 0.5)], B: [f(p + 0.75), f(p + 0.25)], head: [0.04 * sin(p * tau * 2), 0, 0], wave: p * 5 }; };
  const watch = (t, i) => ({ F: [[0.02 * sin(t + i), 0], [-0.03, 0]], B: [[0, 0], [0.05, 0]], head: [0.05 * sin(t * 0.7 + i), 0.16 * sin(t * 0.43 + i * 2), 0], wave: t + i, flap: 0.12 + 0.05 * sin(t * 1.2), curl: 0.02, sweep: 0.15 });

  // What each of them commands, at a point in the world: fire, wind, water, lightning, flowers. s is its reach.
  function element(c, P, i, p, s, t, a) {
    const q = P.proj(p); if (!q || a <= 0.01 || q[2] < s * 0.2) return; const k = P.f / q[2] * s, [x, y] = q;
    c.save(); c.globalAlpha *= a;
    if (i === 0) flames(c, x, y + 0.2 * k, k * 0.9, k * 1.5, t, { seed: 3, glowing: 0.5 });
    if (i === 1) lay(c, () => { for (let j = 0; j < 7; j++) { const h = frac(j / 7 + t * 0.12), r = k * (0.35 + 0.6 * h), y1 = y + k * (0.3 - 1.5 * h), a0 = t * 2.4 + j * 2; ribbon(c, Array.from({ length: 15 }, (_, n) => [x + cos(a0 + n * 0.2) * r, y1 + sin(a0 + n * 0.2) * r * 0.26]), k * 0.05, COL[1], sin(h * PI) * 0.9); } });
    if (i === 2) { // a crown of water: arcs that leap out and fall back, with drops thrown off
      for (const back of [true, false]) for (let j = 0; j < 11; j++) { const b = j * tau / 11 + t * 0.5; if ((sin(b) < 0) !== back) continue; const h = 0.95 + 0.35 * sin(t * 1.7 + j * 2), L = Array.from({ length: 12 }, (_, n) => { const u = n / 11, r = k * (0.12 + 0.62 * u); return [x + cos(b) * r, y + k * 0.35 + sin(b) * r * 0.3 - k * h * 3.4 * u * (1 - u) * 1.05]; }); for (let n = 1; n < 12; n++) { const w = k * 0.1 * sin(n / 12 * PI) + 1; line(c, [L[n - 1], L[n]], rgba(back ? '#1b66b8' : '#3a9cf0', 0.75), w); if (!back) line(c, [[L[n - 1][0], L[n - 1][1] - w * 0.2], [L[n][0], L[n][1] - w * 0.2]], rgba('#d8f2ff', 0.8), w * 0.32); } }
      for (let j = 0; j < 22; j++) { const u = frac(noise(j) + t * 0.55), b = j * 2.4; disc(c, x + cos(b) * k * 0.95 * u, y + k * 0.3 - k * (3.4 * u - 3.4 * u * u) * (0.8 + 0.4 * noise(j + 3)), k * 0.026 * (1 + noise(j)), '#cfeeff'); }
    }
    if (i === 3) lay(c, () => { const n = floor(t * 7); for (let j = 0; j < 4; j++) { const b = noise(n + j * 7) * tau, L = [[x, y - k * 0.4]]; for (let m = 1; m < 6; m++) L.push([x + cos(b) * k * m * 0.17 + (noise(n + j + m * 3) - 0.5) * k * 0.2, y - k * 0.4 + sin(b) * k * m * 0.15 + (noise(n + j + m * 5) - 0.5) * k * 0.2]); line(c, L, rgba(COL[3], 0.5), k * 0.06); line(c, L, '#fffbe0', k * 0.018); } glow(c, x, y - k * 0.4, k * 0.9, COL[3], 0.4); });
    if (i === 4) for (let j = 0; j < 30; j++) { const u = frac(noise(j) + t * 0.16), b = j * 2.4 + t * 1.3, r = k * (0.25 + 0.65 * u); leafShape(c, x + cos(b) * r, y - k * (1.6 * u - 0.35) + sin(b) * r * 0.28, k * 0.075, k * 0.05 * (0.3 + abs(cos(t * 2 + j))), b + t, ['#ff9ccc', '#ffd3e6', '#f0609e'][j % 3]); }
    c.restore();
  }
  // ---- The pirates' flagship: bow at -x, its keel at y = 0, about 820 long at scale 1. It is built in two halves that part at x = 0,
  // with its masts and sails hung on separately, so what the beasts do to it stays done. ----
  const TIMBER = mats.matte('#6a3a30', { spec: 0.1 }), TIMBER2 = mats.matte('#4c2828', { spec: 0.1 }), DECK = mats.matte('#a8794c'), IRON = mats.metal('#3a4058', { metal: 0.5 }), TRIM = mats.metal('#d99a3e', { metal: 0.4 }), BONE = mats.paint('#eadfc0'), SAIL = mat('#a5253a', { spec: 0.02, wrap: 0.5, two: true, rim: 0.1 }), SAIL2 = mat('#7c1830', { spec: 0.02, wrap: 0.5, two: true, rim: 0.1 }), LAMP = mats.glow('#ffb650', { emit: 1.1 }), ROPE = mats.matte('#c9a878');
  const beamAt = x => { const u = x < 0 ? -x / 400 : x / 420; return 74 * (x < 0 ? pow(max(0, 1 - pow(u, 2.2)), 0.7) : 1 - 0.34 * u * u); }, railAt = x => 118 + (x < 0 ? 62 * pow(-x / 400, 2) : 46 * pow(x / 420, 1.6)), keelAt = x => x < 0 ? 96 * pow(-x / 400, 2.6) : 40 * pow(x / 420, 3);
  const hullSide = s => { const p = (u, v) => { const x = s * u * (s < 0 ? 398 : 418), a = lerp(-1, 1, v) * PI / 2, w = beamAt(x), k = pow(cos(a), 0.62); return [x, lerp(railAt(x), keelAt(x), k), sign(sin(a)) * pow(abs(sin(a)), 0.7) * w]; }; return s < 0 ? surface((u, v) => p(u, v), 14, 14, (u, v) => { const k = abs(v - 0.5) * 2; return k > 0.86 ? TRIM : floor(v * 14) % 2 ? TIMBER : TIMBER2; }) : surface((u, v) => p(u, 1 - v), 14, 14, (u, v) => { const k = abs(v - 0.5) * 2; return k > 0.86 ? TRIM : floor(v * 14) % 2 ? TIMBER : TIMBER2; }); };
  const HALF = s => lazy(() => {
    const L = s < 0 ? 380 : 410, deck = surface((u, v) => { const x = s * u * L, w = beamAt(x) * 0.96; return s > 0 ? [x, railAt(x) - 14, (v * 2 - 1) * w] : [x, railAt(x) - 14, (1 - v * 2) * w]; }, 10, 4, (u, v) => floor(v * 4) % 2 ? DECK : mats.matte('#93663e')), out = [hullSide(s), deck];
    for (const z of sides) for (let j = 0; j < 5; j++) { const x = s * (34 + j * 62), w = beamAt(x), y = railAt(x); out.push(over(move(block(20, 18, 5, TIMBER2, { bevel: 1 }), { at: [x, y - 56, z * w * 0.955] }), 4), move(lathe([[7.5, 0], [6, 12], [5.4, 26], [7, 27], [7, 31]], 8, IRON), { at: [x, y - 47, z * w * 0.95], turn: [z * PI / 2, 0, 0] })); if (j < 4) out.push(over(move(block(9, 9, 3, LAMP, { bevel: 0.6 }), { at: [x + s * 31, y - 34, z * beamAt(x + s * 31) * 0.985] }), 5)); }
    for (const z of sides) out.push(tube(Array.from({ length: 11 }, (_, i) => { const x = s * i / 10 * L; return [x, railAt(x) + 16, z * beamAt(x)]; }), 3, 5, TRIM), ...Array.from({ length: 9 }, (_, i) => { const x = s * (i + 0.6) / 9.6 * L, y = railAt(x); return tube([[x, y - 2, z * beamAt(x)], [x, y + 16, z * beamAt(x)]], 2, 4, TIMBER); }));
    // The raw edge where the keel will break.
    out.push(...Array.from({ length: 9 }, (_, i) => move(plate([[-8, 0], [8, 0], [2 + 3 * sin(i), 20 + 14 * noise(i)], [-5, 12]], 5, i % 2 ? DECK : TIMBER2), { at: [0, 20 + (i % 3) * 32, (i - 4) * 14], turn: [0, 0, s * -PI / 2] })));
    if (s < 0) { // a horned skull for a figurehead, under the bowsprit
      out.push(tube([[-360, 170, 0], [-470, 214, 0], [-560, 240, 0]], u => 9 - 5 * u, 6, TIMBER), move(join(hide([[0, 30, 0, 12, 12], [0, 24, 0, 27, 27], [0, 2, -2, 30, 29], [0, -14, -8, 21, 20], [0, -34, -12, 13, 13], [0, -38, -12, 3, 3]], 12, 8, BONE, { up: [0, 0, 1] }), ...sides.flatMap(k => [over(move(ball(9, mats.glow('#b04cff', { emit: 1 }), 8, 5), { at: [k * 11.5, 4, -26], scale: [1, 1.1, 0.5] }), 6), tube(bend([[k * 24, 16, 0], [k * 50, 22, -4], [k * 62, 46, -16], [k * 54, 70, -30]], 4), u => 8 * (1.05 - u), 6, IRON)]), ...[-2, -1, 0, 1, 2].map(k => over(move(block(4, 10, 3, TIMBER2), { at: [k * 5, -36, -25] }), 5))), { at: [-420, 158, 0], turn: [0, PI / 2, 0], scale: 1.1 }));
    } else { // the stern castle with lit windows
      out.push(move(block(130, 70, 128, TIMBER, { bevel: 3 }), { at: [338, 128, 0] }), move(block(96, 46, 112, TIMBER2, { bevel: 3 }), { at: [356, 196, 0] }), move(block(146, 7, 140, TRIM, { bevel: 2 }), { at: [336, 196, 0] }), move(block(110, 7, 124, TRIM, { bevel: 2 }), { at: [354, 241, 0] }));
      for (const z of sides) for (let j = 0; j < 4; j++) out.push(over(move(block(16, 26, 3, LAMP, { bevel: 1 }), { at: [290 + j * 31, 150, z * 64] }), 6), j < 3 ? over(move(block(15, 18, 3, LAMP, { bevel: 1 }), { at: [326 + j * 29, 208, z * 56] }), 6) : null);
      for (let j = 0; j < 5; j++) out.push(over(move(block(3, 26, 15, LAMP, { bevel: 1 }), { at: [403.5, 150, -48 + j * 24] }), 6)); for (const z of sides) out.push(tube([[402, 246, z * 50], [410, 276, z * 52]], 2.4, 5, IRON), move(ball(9, LAMP, 8, 6), { at: [410, 284, z * 52] }));
    }
    return join(...out);
  });
  const HULL = [HALF(-1), HALF(1)];
  // Masts: [x, height, half]. Each has two sails; torn ones have lost most of their cloth.
  const MASTS = [[-205, 430, 0], [62, 520, 1], [236, 400, 1]];
  const mastMesh = j => pic('mast' + j, () => { const h = MASTS[j][1], out = [tube([[0, 0, 0], [0, h, 0]], u => 9 - 5 * u, 8, TIMBER), move(ball(6, TRIM, 7, 5), { at: [0, h + 4, 0] }), move(lathe([[8, 0], [20, 8], [21, 20]], 9, TIMBER2), { at: [0, h * 0.8, 0] })]; for (const [y, w] of [[0.93, 0.66], [0.6, 1]]) out.push(tube([[4, h * y, -92 * w], [4, h * y, 92 * w]], u => 5 - 3 * abs(u - 0.5), 6, TIMBER2)); for (const z of sides) out.push(tube([[0, h * 0.82, 0], [18, -4, z * 70]], 1, 3, ROPE), tube([[0, h * 0.82, 0], [-24, -4, z * 70]], 1, 3, ROPE)); return join(...out); });
  const sailMesh = (j, k, torn) => pic('sail' + j + k + torn, () => { const h = MASTS[j][1], [y1, y0, w1, w0] = k ? [h * 0.58, h * 0.16, 88, 82] : [h * 0.91, h * 0.64, 56, 78], p = (u, v) => { const z = lerp(-1, 1, u) * lerp(w0, w1, v), belly = 26 * sin(v * PI * 0.9 + 0.25) * (1 - pow(abs(2 * u - 1), 2.4)); return [-7 - belly, lerp(y0, y1, v) - 7 * pow(abs(2 * u - 1), 2) * (1 - v), z]; };
    const keepIt = (u, v) => !torn || v > 0.86 || noise(floor(u * 12) * 3.1 + j) * 0.8 < v - 0.18 && abs(u - 0.32 - 0.36 * v) > 0.09, cloth = surface(p, 12, 9, (u, v) => keepIt(u, v) ? (floor(u * 6) % 2 ? SAIL : SAIL2) : null);
    if (torn || !(k === 1)) return cloth; const at = (x, y) => { const q = p(0.5 + x / 176, (y - y0) / (y1 - y0)); return [q[0] - 3, y, -x]; }, cy = (y0 + y1) / 2 + 8;
    const badge = [[0, 0, 24], [-9, 3, 7], [9, 3, 7]].map(([x, y, r], n) => over(grow(move(ball(r, n ? SAIL2 : BONE, 10, 6), { scale: [1, 0.14, n ? 1.1 : 1.05] }), at(x, cy + y), [-1, 0, 0]), 6 + n * 3)); return join(cloth, ...badge, over(grow(move(ball(11, BONE, 8, 5), { scale: [1.2, 0.2, 1] }), at(0, cy - 24), [-1, 0, 0]), 6), ...sides.map(s => over(tube([at(-40, cy - s * 26 - 16), at(0, cy - 18), at(40, cy + s * 26 - 16)], 4, 5, BONE), 5))); });
  // state: { torn: [mast 0..2] 0-1, fall: [angle of each mast], split 0-1, vines 0-1 }.
  function ship(items, c, P, pl, st, B, o = {}) {
    const S = pl.scale, R0 = pl.R || turn(...(pl.turn || [0, 0, 0])), cut = st.split || 0, base = { at: pl.at, R: R0, scale: S }, halves = [0, 1].map(i => { const s = i ? 1 : -1; return within(base, [s * cut * 210, -cut * cut * 150, 0], [0, s * cut * 0.2, s * cut * 0.62]); }), bias = o.bias || 0;
    const mid1 = P.view(pl.at); if (mid1[2] < -700 * S) return halves;
    halves.forEach((h, i) => { const all = []; const push = (M, q) => { for (const f of faces(c, P, M, q, null, { beams: B, ...o })) all.push(f); };
      push(HULL[i](), h); MASTS.forEach(([x, , half], j) => { if (half !== i) return; const m = within(h, [x, railAt(x) - 14, 0], [0, 0, st.fall?.[j] || 0]); push(mastMesh(j), m); for (const k of [0, 1]) push(sailMesh(j, k, st.torn?.[j] ? 1 : 0), m); });
      items.push({ d: depthKey(P, placeP(h, [i ? 190 : -190, 160, 0])) - bias, draw: () => paint(all) }); });
    return halves;
  }
  const linkMesh = lazy(() => tube(Array.from({ length: 12 }, (_, i) => { const a = i * tau / 12; return [cos(a) * 9 + 0, sin(a) * 15, 0]; }), 3.6, 5, mats.metal('#59607a', { metal: 0.55, spec: 1 }), { closed: true }));
  const anchorMesh = lazy(() => { const m = mats.metal('#3d445c', { metal: 0.55, spec: 1.2 }); return join(tube([[0, 0, 0], [0, 150, 0]], u => 11 - 3 * u, 8, m), tube(Array.from({ length: 12 }, (_, i) => { const a = i * tau / 12; return [cos(a) * 17, 168 + sin(a) * 17, 0]; }), 4.6, 6, m, { closed: true }), tube([[0, 128, -56], [0, 128, 56]], 6, 7, m), tube(bend([[-92, 66, 0], [-72, 20, 0], [0, -8, 0], [72, 20, 0], [92, 66, 0]], 4), u => 13 - 9 * abs(u - 0.5), 8, m), ...sides.map(s => move(plate([[-26, -14], [26, -14], [0, 46]], 10, m, { bevel: 2 }), { at: [s * 84, 48, 5], turn: [0, PI / 2, s * -0.4] })), over(move(ball(11, mats.glow('#ff5a4a'), 8, 5), { at: [0, 0, -10] }), 4)); });
  // A chain from a to b that sags by bow, n links.
  function chain(items, c, P, a, b, bow, s, B, upto = 1) {
    const L = hypot(...sub(b, a)), n = min(46, max(6, Math.round(L / (23 * s)))), at = u => { const q = mid(a, b, u); q[1] -= bow * 4 * u * (1 - u); return q; };
    for (let i = 0; i < n * upto; i++) { const u = (i + 0.5) / n, p = at(u), d = norm(sub(at(u + 0.01), at(u - 0.01))), x = norm(cross(d, abs(d[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0])), z = cross(x, d), k = i % 2, X1 = k ? x : z, Z1 = k ? z : x.map(v => -v), R = [X1[0], d[0], Z1[0], X1[1], d[1], Z1[1], X1[2], d[2], Z1[2]], sc = L / n / 23; put(items, c, P, linkMesh(), { at: p, R, scale: sc }, B, { bias: 0 }); }
  }
  // ================= Act 1: the 133rd sword. =================
  const C1 = { clear: 20.5, key: 33, turn: 40.6, up: 43.6, blades: 50.5, wake: 59 };
  const skyDawn = lazy(() => texture(64, 512, (c, w, h) => { c.fillStyle = fade(c, 0, 0, 0, h, '#5fb0b8', '#a9dcc0', '#f2edb4', '#fff2c4'); c.fillRect(0, 0, w, h); }));
  const flyWay = route([[0, [40, 160, -6560]], [3, [-30, 170, -6050]], [7, [70, 130, -5000]], [11, [-80, 180, -3900]], [15, [60, 140, -2900]], [18.5, [-40, 190, -2050]], [23, [120, 420, -1000]], [28, [-60, 900, -420]], [32, [90, 620, -700]], [35, [-120, 420, -760]], [39, [130, 330, -640]], [43, [-90, 480, -620]]]);
  const cam1 = shots([[0, [0, 150, -6760], [0, 160, -5800], 640], [4, [26, 132, -6260], [-20, 160, -5300], 640], [9, [-34, 120, -4900], [40, 160, -3900], 640], [14, [38, 126, -3560], [-30, 170, -2500], 640], [18, [0, 140, -2500], [0, 260, -1200], 640], [21, [-60, 190, -2060], [0, 520, -200], 620], [27, [120, 460, -2150], [0, 760, 0], 620], [32, [60, 520, -1900], [0, 720, 0], 640], [35.5, [330, 330, -1130], [0, 240, -400], 720], [40, [230, 300, -900], [0, 220, -400], 760], [43, [170, 290, -940], [0, 230, -390], 760], [47, [-110, 420, -1500], [0, 1020, -80], 640], [50, [-40, 340, -1720], [0, 1080, -80], 640]]);
  const camBlades = shots([[50.5, [-620, 120, -1010], [-330, 130, -520], 760], [54.5, [0, 104, -1060], [40, 130, -520], 760], [58.8, [560, 130, -1040], [330, 150, -480], 760]]);
  const camWake = shots([[58.8, [0, 92, -1500], [0, 330, 200], 640], [62, [0, 84, -1640], [0, 760, 800], 560], [68, [40, 110, -1900], [60, 960, 800], 520], [72, [20, 130, -2000], [60, 1000, 800], 520]]);
  // Where the beasts stand behind the tree, and when each gets up: the falcon is in the air.
  const POSTS = [[[-1250, 0, 1500], -0.3, 17.5], [[640, 3500, 900], 0.2, 9.5], [[1420, 0, 1500], 0.3, 18.5], [[-2900, 0, 1750], -0.6, 17], [[3000, 0, 1900], 0.55, 16.5]];
  const WAKE = [63.4, 60.6, 61.6, 60.9, 62.4];
  function dawnLight(P, T, extra = []) { return beams(lamps({ sun: { dir: [0.42, 0.72, -0.55], col: '#fff0c4', power: 0.92 }, amb: 0.42, sky: '#c4ecd0', ground: '#33502c', rim: '#fff6cc', haze: ['#b4dfb4', 1200, 7600, 0.72], points: extra }), P.pos); }
  function forestSky(c, P, X, Y) { const h = P.horizon; c.drawImage(skyDawn(), 0, 0, 64, 512, -X * 1.3, min(-Y * 1.2, h - 1700), X * 2.6, h + 40 - min(-Y * 1.2, h - 1700)); const s = farPoint(P, 0.35, 0.42); if (s) lay(c, () => glow(c, s[0], s[1], 620, '#fff2b8', 0.55)); }
  // The sacred tree with its boughs; gild is how far the gold has climbed them, dim turns it to cold stone.
  function sacred(items, c, P, B, T, { gild = 0, y = 0, leafA = 1, antlers = 1, pal = 'morning', knee = true, bare = 0, collarAt } = {}) {
    put(items, c, P, rootsMesh(), { at: [0, y, 0] }, B, { bias: -200 }); put(items, c, P, treeMesh(), { at: [0, y, 0] }, B, { bias: 60 });
    if (knee) { put(items, c, P, kneeMesh(), { at: [0, y, KNEE[2]] }, B, { bias: 40 }); if (!collarAt) items.push({ d: depthKey(P, [0, y + 90, KNEE[2]]) - 60, draw: () => draw1(c, P, collarMesh(), { at: [0, y + 90, KNEE[2]], scale: COLS }, B) }); }
    if (antlers > 0) { const pl = { at: [0, y + 860, -30], scale: 8.8 }; items.push({ d: depthKey(P, [0, y + 1300, -30]) - 20, draw: () => { paint([...faces(c, P, cutAt(barkAntler(), antlers), pl, null, { beams: B }), ...(gild > 0 ? faces(c, P, move1(cutAt(giltAntler(), gild)), pl, null, { beams: B }) : [])]); } }); }
    if (bare < 1) for (let i = 0; i < 34; i++) { const a = i * 2.4, r = 330 + 640 * sqrt(noise(i + 4)), p = [cos(a) * r, y + 1060 + 420 * noise(i + 9) - r * 0.24, 200 + abs(sin(a)) * r * 0.9]; items.push({ d: depthKey(P, p), draw: () => stand(c, P, leafPic(pal, farOf(max(1, P.view(p)[2]), 5200), i % 3), p, 560 + 200 * noise(i), { foot: false, flip: i % 2 > 0, a: 1 - bare }) }); }
    if (leafA > 0) { const p = [0, y + 1420, -60]; items.push({ d: depthKey(P, p) - 40, draw: () => { const q = P.proj(p); if (q) lay(c, () => glow(c, q[0], q[1], 520 * P.f / q[2], gold, 0.3 + 0.35 * gild)); draw1(c, P, goldLeaf(), { at: p, turn: [0, 0.5 * sin(T * 0.4), 0], scale: 3 * leafA }, B); } }); }
  }
  const move1 = M => over(M, 0.6);
  const FLOOR = ['#cfe39a', '#5f9a4c', '#1f5a34', '#0c2c22'];
  const veinPaths = lazy(() => five.map(i => { const w = FIVE()[i].at, a = atan2(w[2] + 380, w[0]); return bend([[0, 100, KNEE[2] - 40], [w[0] * 0.32, 40, -480 - 30 * (i % 2)], [w[0] * 0.7, 26, w[2] + 46], [w[0], 20, w[2] + 6]], 8); }));
  function vein(c, P, L, u, col, w, a = 1) { if (u <= 0 || a <= 0) return; const n = max(2, Math.ceil(L.length * u)), q = L.slice(0, n).map(P.proj); lay(c, () => { for (let i = 1; i < q.length; i++) if (q[i] && q[i - 1]) { const k = P.f / q[i][2] * w; line(c, [q[i - 1], q[i]], rgba(col, 0.3 * a), k * 3); line(c, [q[i - 1], q[i]], rgba(light(col, 0.4), 0.9 * a), k); } const e = q[n - 1]; if (e && u < 1) glow(c, e[0], e[1], P.f / e[2] * w * 9, col, 0.9 * a); }); }
  // The key on its way: off the page and up through the leaves, then down the light into the root's knee, and round.
  function keyPose(T) {
    if (T < 12) { const u = rise(T, 1.6, 6); return null; }
    const y = lerp(1500, 330, rise(T, 31.5, 37)) - (330 - (SLOT + 32 - 145)) * rise(T, 37.6, 40), a = 0.16 * sin(T * 1.1) * (1 - rise(T, 36, 37.6)), tw = -0.35 + 2.2 * (1 - rise(T, 31.5, 37.2)) + 0.35 * rise(T, 36, 37.6) + rise(T, C1.turn, C1.turn + 2.4) * PI / 2;
    return { at: [0, y, KNEE[2]], R: turn(0, tw, a), s: KEYS };
  }
  function keyInRoot(items, c, P, B, T, y0 = 0) {
    const k = keyPose(T); if (!k) return; k.at = add(k.at, [0, y0, 0]); const top = [0, y0 + 90 + collarMesh().h * COLS, KNEE[2]];
    items.push({ d: depthKey(P, top) - 90, draw: () => { const a = P.proj(add(top, [-30, 0, 0])), b = P.proj(add(top, [30, 0, 0])); if (!a || !b) return; const g = P.f / a[2];
      poly(c, [[-22, -9], [22, -9], [22, 9], [-22, 9]].map(([x, z]) => P.proj(add(top, [x, 0.6, z]))), '#120d0a', '#f0c060', 1.6 * g);
      if (k.at[1] < top[1]) { const sl = [[-3000, 0], [3000, 0]].map(([x]) => { const u = (x - a[0]) / (b[0] - a[0] || 1); return [x, a[1] + (b[1] - a[1]) * clamp(u, 0, 1)]; }); c.save(); c.beginPath(); c.moveTo(-4000, -4000); c.lineTo(4000, -4000); c.lineTo(4000, sl[1][1]); c.lineTo(b[0], b[1]); c.lineTo(a[0], a[1]); c.lineTo(-4000, sl[0][1]); c.closePath(); c.clip(); drawKey(c, P, k, B); c.restore(); } else drawKey(c, P, k, B);
      const lit = rise(T, C1.turn, C1.turn + 1.6); if (lit) lay(c, () => { const q = P.proj(top); glow(c, q[0], q[1], 190 * g, gold, 0.4 * lit); glow(c, q[0], q[1], 46 * g, '#fff4c8', 0.55 * lit); });
    } });
  }
  function act1(b, c, T, X, Y, o = {}) {
    const cut = T < C1.blades ? 0 : T < C1.wake ? 1 : 2, P = [cam1, camBlades, camWake][cut](T, cut === 1 ? 0.9 : cut ? 0.8 : T > 34 && T < 44 ? 0.95 : 0.72), items = [], five1 = i => T - (C1.blades + 0.5 + [2, 1, 3, 0, 4][i] * 1.55);
    const fp = T < 44 ? flyWay(T) : T < 59 ? [0, -999, 0] : [150 * sin(T * 0.7), 210 + 40 * sin(T), -1150], lit = rise(T, C1.turn, C1.up), pts = [{ at: fp, col: '#ffe69a', power: 0.9, reach: 150 }];
    if (lit) pts.push({ at: [0, 170, KNEE[2] - 60], col: '#ffc860', power: 1.2 * lit * (1 - 0.6 * rise(T, 50, 52)), reach: 420 }); if (cut) for (const i of five) { const a = rise(five1(i), 0, 0.8); if (a) pts.push({ at: add(FIVE()[i].at, [0, 120, -90]), col: COL[i], power: 0.8 * a, reach: 200 }); }
    const B = dawnLight(P, T, pts), BB = beams(lamps({ sun: { dir: [0.5, 0.6, -0.62], col: '#fff0c4', power: 1.05 }, amb: 0.4, sky: '#c4ecd0', ground: '#4a6a3c', rim: '#fff6cc', haze: ['#b4dfb4', 2600, 9000, 0.4] }), P.pos), dark = rise(T, 68.6, 72);
    forestSky(b, P, X, Y); floorOf(b, P, X, Y, FLOOR, 30, 3);
    for (const a of [-0.5, 0.34]) { const q = farPoint(P, a, 0.02); if (q) lay(b, () => glow(b, q[0], q[1], 700, '#fff6c0', 0.28)); }
    treeItems(items, b, P, 'morning', X, { reach: 5200, clearOf: cut === 2 ? 1500 : 0, sway: 7 * sin(T * 0.6) + (cut === 2 ? 60 * swell(T, 59.6, 5) * sin(T * 5) : 0) }); fernItems(items, b, P, 'morning', FERNS()); grass(items, b, P, 'morning', 330, { skip: (x, z) => hypot(x, z) < 420 }); rankItems(items, b, P, B, { clearOf: cut === 2 ? 480 : 0 });
    if (T > 15) { sacred(items, b, P, B, T, { gild: rise(T, C1.up, 49) }); FIVE().forEach((w, i) => { const a = rise(five1(i), 0, 1); swordItem(items, b, P, w.at, w.R, w.s, 0, B, { lit: a > 0.3 ? i : -1, bias: 10 }); if (w && P.view(w.at)[2] > 40) { items.push({ d: depthKey(P, w.at) - 16, draw: () => stand(b, P, mossPic(i % 4), add(w.at, [0, -14, -12]), 130, { tall: 0.6 }) }); if (a > 0) items.push({ d: depthKey(P, w.at) - 30, draw: () => { element(b, P, i, add(w.at, [0, i === 0 ? 0 : 60, i ? -8 : -30]), 150, T, a * (cut === 2 ? 0.8 : 1)); spot(b, P, add(w.at, [0, 150, -20]), 170, COL[i], 0.3 * a); } }); } }); }
    if (cut === 2) for (const i of five) { const [at, yaw, s] = POSTS[i], u = rise(T, WAKE[i], WAKE[i] + 3.6), eye = rise(T, WAKE[i] - 1.4, WAKE[i]); if (!eye) continue; const crouch = 1 - u, p = i === 1 ? add(at, [420 * sin(T * 0.4), -900 * crouch + 90 * sin(T * 0.9), 0]) : add(at, [0, -118 * s * crouch * 0.62, 0]), ps = watch(T, i); ps.head = [ps.head[0] - 0.55 * crouch + (T > 69 ? 0.34 * rise(T, 69, 70.5) : 0), ps.head[1], 0]; if (i === 1) { ps.flap = 0.18 + 0.42 * sin(T * 3); ps.curl = 0.1 * sin(T * 3 - 0.8); } if (i !== 1) ps.head[0] -= 0.42 * rise(T, WAKE[i] + 1, WAKE[i] + 3) * (1 - rise(T, 69, 70.5)); if (i === 0) ps.jaw = swell(T, 66.6, 2.6); const its = [], gy = P.proj([at[0], 0, at[2] - 40 * s]); beastItem(its, b, P, i, { at: p, yaw, s, pitch: i === 1 ? 0.25 : 0 }, ps, BB); its.forEach(q => items.push({ d: q.d, draw: () => { b.save(); if (gy && i !== 1) { b.beginPath(); b.rect(-X * 1.3, -Y * 1.5, X * 2.6, gy[1] + Y * 1.5); b.clip(); } q.draw(); b.restore(); } })); }
    if (T > 30 && T < C1.blades) keyInRoot(items, b, P, B, T); if (cut !== 1) firefly(items, b, P, fp, sub(T < 44 ? flyWay(T + 0.15) : add(fp, [cos(T * 0.7), 0, 0]), fp), T < 44 ? 1.15 : 1, T, B);
    paint(items);
    if (cut < 2 && T > C1.up) veinPaths().forEach((L, i) => vein(b, P, L, cut ? rise(five1(i), -1.1, 0.1) : 0, cut ? COL[i] : gold, 7, cut ? 1 - 0.7 * rise(five1(i), 0.4, 2) : 1));
    if (cut === 0 && T > C1.turn + 1) vein(b, P, TRUNK(), rise(T, C1.turn + 1, C1.up + 0.6), gold, 12, 1 - rise(T, 46, 49));
    const sx = X * 0.42 - P.yaw * 500, sy = -Y - 120; soft.shafts(c, sx, sy, { angle: PI * 0.58, spread: 1.1, length: 2300, n: 9, width: 240, col: '#fff3b6', a: 0.34 * (1 - dark), t: T, seed: 4, motes: 0 });
    motes(c, P, T, 60, '#ffeaa0', { size: 2.2, a: 0.7 }); drift(b, P, T, 60, { size: 12, a: 0.95 }); veilOf(b, X, Y, '#1a1024', 0.6 * dark);
    if (T < 8) offPage(b, c, P, T, B, o);
  }
  const TRUNK = lazy(() => bend([[0, 130, KNEE[2] - 20], [30, 190, -270], [-40, 330, -190], [36, 520, -160], [-20, 720, -176], [0, 880, -150]], 8));
  // The key as the page had it, carried up into the leaves by nothing but the light, the firefly circling it.
  function offPage(b, c, P, T, B, o) {
    const f = o.from || { x: 0, y: 0, w: 120 }, u = rise(T, 1.2, 6.4), z = 620, k = f.w / 240 / P.f * z, x = lerp(f.x, 60, u) * z / P.f, y = -(f.y + 0) * z / P.f, cs = add(P.pos, [0, 0, 0]);
    const F = norm([sin(P.yaw) * cos(P.pitch), sin(P.pitch), cos(P.yaw) * cos(P.pitch)]), Rt = [cos(P.yaw), 0, -sin(P.yaw)], Up = cross(F, Rt), base = add(add(add(P.pos, F, z + 900 * u), Rt, x), Up, y - KEYH / 2 * k + u * u * 1500), R = mul([Rt[0], Up[0], F[0], Rt[1], Up[1], F[1], Rt[2], Up[2], F[2]], turn(0, u * 5, 0));
    const q = P.proj(add(base, Up, KEYH * 0.6 * k)); if (q && q[1] > -2600) { lay(b, () => glow(b, q[0], q[1], 420, gold, 0.35 * rise(T, 0.6, 2))); drawKey(b, P, { at: base, R, s: k }, beams(lamps({ sun: { dir: [-0.4, 0.8, -0.7], power: 0.9 }, amb: 0.6, sky: '#e8fff0', ground: '#6a8a5a' }), P.pos)); }
  }
  const draw1 = (c, P, M, pl, B) => paint(faces(c, P, M, pl, null, { beams: B }));
  // ================= Act 2: one ship, five beasts, and the water. =================
  const C2 = { ship: 72, falcon: 84, pass: 89.4, ape: 94, wolf: 105, deck: 110.6, cat: 114.6, lion: 123, curse: 131.4, water: 136.4, crack: 147, sink: 150.2 };
  const skyDusk = lazy(() => texture(64, 512, (c, w, h) => { c.fillStyle = fade(c, 0, 0, 0, h, '#241a3a', '#4a2848', '#9a3f48', '#e8773c', '#ffc46a'); c.fillRect(0, 0, w, h); }));
  const dusk = lazy(() => [0, 1, 2, 3].map(i => puff(i * 7 + 2, { hi: '#ff9a5a', mid: '#8a4552', lo: '#2e1c34', from: [0.6, 0.8], size: 256 })));
  const smoke = lazy(() => [0, 1, 2].map(i => puff(i * 5 + 1, { hi: '#c07a5a', mid: '#4a3038', lo: '#160e16', from: [0, 1] }))), bane = lazy(() => [0, 1, 2].map(i => puff(i * 3 + 4, { hi: '#c88aff', mid: '#5a2a8a', lo: '#1a0a30', from: [0, -1] }))), spray1 = lazy(() => [0, 1].map(i => puff(i * 9 + 3, { hi: '#ffffff', mid: '#c8e8ee', lo: '#7ab4c4', from: [-0.4, -0.8] })));
  const SUN2 = [-0.62, 0.3, 0.55];
  const duskLight = (P, extra = [], near1 = 5000) => beams(lamps({ sun: { dir: [-0.6, 0.42, -0.35], col: '#ffb070', power: 1.15 }, amb: 0.4, sky: '#8a7ab0', ground: '#4a3040', rim: '#ffca8a', haze: ['#7a4250', near1, 21000, 0.6], points: extra }), P.pos);
  function duskSky(c, P, X, Y, t) {
    const h = P.horizon, top = min(-Y * 1.2, h - 1500); c.drawImage(skyDusk(), 0, 0, 64, 512, -X * 1.3, top, X * 2.6, h + 30 - top); if (h < Y) { c.fillStyle = fade(c, 0, h, 0, Y * 1.2, '#7a4250', '#2c3036', '#12211f'); c.fillRect(-X * 1.3, h + 28, X * 2.6, Y * 1.3 - h); }
    const s = farPoint(P, atan2(SUN2[0], SUN2[2]), 0.09); if (s) lay(c, () => { glow(c, s[0], s[1], 760, '#ff8a3a', 0.6); glow(c, s[0], s[1], 130, '#ffe2a0', 0.95); });
    for (let i = 0; i < 330; i++) { const a = i * 2.4, r = 14500 - i * 29; if (hypot(cos(a) * r - P.pos[0], sin(a) * r - P.pos[2]) > 2800) stand(c, P, leafPic('dusk', i < 210 ? 3 : 2, i % 3), [cos(a) * r, 420, sin(a) * r], 1900 + 700 * noise(i), { foot: false, tall: 0.6 }); }
    for (let i = 0; i < 26; i++) { const q = farPoint(P, i * 0.62 + t * 0.002, 0.05 + 0.42 * noise(i + 3)); if (!q || abs(q[0]) > X + 700) continue; c.save(); c.translate(q[0], q[1]); c.scale(1, 0.34); billow(c, dusk()[i % 4], 0, 0, 260 + 260 * noise(i + 9), 0.72, 0); c.restore(); }
  }
  // Trees that the anchor has torn down: an avenue from where it hit to where it holds.
  const HIT = [-2300, 0, -700], HOLD = [900, 0, -900], hitAt = 79.6, dragged = T => mid(HIT, HOLD, rise(T, hitAt + 0.2, 83.6));
  const fell = T => ([x, z, , h]) => { if (T < hitAt) return 0; const p = dragged(min(T, 84)), u = clamp((x - HIT[0]) / (HOLD[0] - HIT[0]), 0, 1), q = mid(HIT, HOLD, u), d = hypot(x - q[0], z - q[2]); return d < 300 && x < p[0] + 120 ? -h * 1.6 * (T > 84 ? 1 : rise(T, hitAt, hitAt + 0.9 + 3 * u)) : 0; };
  // Where the ship is and what has been done to it by T.
  function flagship(T) {
    const y = lerp(7400, 3900, rise(T, 71, 78.6)) - 800 * rise(T, 97, 103) - 800 * rise(T, 116.5, 121) - 100 * rise(T, 124, 131), pull = rise(T, 97, 103), lift1 = 40 * sin(T * 0.8);
    return { at: [lerp(-2300, -600, rise(T, 73, 82)) + 300 * pull - 1700 * rise(T, 121.5, 126), y + lift1, 900 - 200 * pull], turn: [0.05 * sin(T * 0.6), -0.3 - 0.3 * rise(T, 82, 84) + 0.28 * rise(T, 94, 100), 0.03 * sin(T * 0.7) + 0.24 * pull - 0.16 * rise(T, 116.5, 121)], scale: 5,
      st: { torn: [T > 90.3, T > 87.2, T > 91.6], fall: [0, 1.25 * pow(rise(T, 112, 114.2), 1.5), 0], vines: rise(T, 116.2, 121), burn: rise(T, 127, 131) } };
  }
  const shipPt = (s, p) => placeP({ at: s.at, R: turn(...s.turn), scale: s.scale }, p), chainFoot = [-120, 100, 0];
  function woods(items, c, P, X, T, o = {}) { treeItems(items, c, P, 'dusk', X, { reach: 9000, drop: fell(T), sway: 8 * sin(T), tall: 0.62, clearOf: 900, ...o });
    for (let i = 0; i < 240; i++) { const a = i * 2.39996 + 1, r = 1100 + 4300 * sqrt((i + 0.5) / 240), x = cos(a) * r, z = sin(a) * r, p = [x, 420 + 170 * noise(i + 3), z], v = P.view(p); if (v[2] < 500 || abs(v[0]) > v[2] * (X + 400) / P.f + 600 || hypot(x - P.pos[0], z - P.pos[2]) < 1000) continue; if (T > hitAt && x > HIT[0] - 300 && x < dragged(min(T, 84))[0] + 200 && abs(z + 800) < 380) continue; items.push({ d: depthKey(P, p), draw: () => stand(c, P, leafPic('dusk', farOf(v[2], 9000), i % 3), p, 760 + 320 * noise(i + 6), { foot: false, flip: i % 2 > 0, tall: 0.8 }) }); }
  }
  // Splinters, leaves or water thrown up from a point: u is 0 to 1.
  function burst(c, P, p, u, r, cols, n, seed = 0, up = 1.4, size = 26) { if (u <= 0 || u >= 1) return; for (let i = 0; i < n; i++) { const a = i * 2.4 + seed, v = 0.35 + 0.65 * noise(i + seed), q = P.proj([p[0] + cos(a) * r * v * u, p[1] + r * (up * v * u * 2 - 2.1 * u * u) * (0.6 + 0.6 * noise(i + 7)), p[2] + sin(a) * r * v * u]); if (!q) continue; const s = size * P.f / q[2] * (0.5 + noise(i + 5)); if (s > 0.5) leafShape(c, q[0], q[1], min(140, s), min(60, s * 0.4), a + u * 9 * (noise(i) - 0.5), rgba(cols[i % cols.length], min(1, (1 - u) * 3))); } }
  function clouds1(c, P, p, pics1, r, n, a, spread, t, seed = 0) { for (let i = 0; i < n; i++) { const b = i * 2.4 + seed, d = spread * sqrt((i + 0.5) / n), q = P.proj([p[0] + cos(b) * d, p[1] + (noise(i + seed) - 0.3) * spread * 0.5, p[2] + sin(b) * d]); if (q && q[2] > r * 0.4) billow(c, pics1[i % pics1.length], q[0], q[1], r * P.f / q[2] * (0.6 + 0.7 * noise(i + seed + 2)), a, t * 0.05 * (i % 2 ? 1 : -1) + i); } }
  const camShip = shots([[72, [-4900, 2700, -4300], [-2100, 5000, 900], 600], [76, [-4900, 2700, -4500], [-1700, 4100, 900], 600], [79.2, [-4100, 1900, -3700], [-1700, 1900, 200], 600], [81.5, [-2700, 1600, -3300], [-900, 1300, 0], 600], [84.4, [-1500, 1500, -3700], [-100, 1700, 200], 600]]);
  const TURNS = { };
  function act2(b, c, T, X, Y) {
    if (T < C2.water) return battle(b, c, T, X, Y); return drown(b, c, T, X, Y);
  }
  // ---- The fight. ----
  const GOR = [2500, 0, -300], GS = 27;
  function chainNow(items, c, P, T, S, B) {
    const top = shipPt(S, chainFoot); let end, bow = 0;
    if (T < hitAt) { const u = pow(rise(T, 77.4, hitAt), 1.5); if (T < 77.4) return; end = mid(add(top, [0, -200, 0]), add(HIT, [0, 40, 0]), u); bow = 120 * (1 - u); } else { end = add(dragged(T), [0, 60, 0]); bow = 160 * (1 - rise(T, 84, 97)); }
    let hands = null;
    if (T > 96.5 && T < 123) { hands = gorHand(T); const u = rise(T, 96.5, 97.6); end = mid(end, hands, u); }
    chain(items, c, P, top, end, bow, 5.4, B); const s = 5; if (T < 97) put(items, c, P, anchorMesh(), { at: add(end, [0, -170 * s * 0.98, 0]), turn: [0, 0.6, T < hitAt ? 0.1 * sin(T * 4) : 0.35], scale: s }, B); return { top, end };
  }
  const heave = T => T < 97.4 ? 0 : 0.5 + 0.5 * sin((min(T, 103.4) - 97.4) * 2.1 - PI / 2);
  const gorPlace = T => { const u = rise(T, 94, 96.4), h = heave(T); return { at: add(GOR, [260 * h, -1500 * (1 - u), 0]), yaw: PI / 2 - 0.5, s: GS, pitch: 0.5 * u + 0.2 * h }; };
  const gorPose = T => { const u = rise(T, 94, 96.4), h = heave(T); return { F: [[0.78 * u - 0.62 * h, 0.12 + 0.78 * h, 0, -0.12], [0.62 * u - 0.7 * h, 0.3 + 0.8 * h, 0, -0.12]], B: [[-0.45 * u, 0.1], [-0.62 * u, 0.3]], head: [-0.35 + 0.25 * h, 0.2, 0], jaw: h * 0.8, wave: T }; };
  const gorHand = T => mid(pawAt(2, gorPlace(T), gorPose(T), 0), pawAt(2, gorPlace(T), gorPose(T), 1), 0.5);
  function battle(b, c, T, X, Y) {
    const S = flagship(T), items = []; let P, extra = [], near1 = 5000;
    const cut = T < C2.falcon ? 0 : T < C2.pass ? 1 : T < C2.ape ? 2 : T < C2.wolf ? 3 : T < C2.deck ? 4 : T < C2.cat ? 5 : T < C2.lion ? 6 : T < C2.curse ? 7 : 8;
    if (cut === 0) P = camShip(T, 0.62);
    if (cut === 1) P = aim(shipPt(S, [214, 372, -70 - 30 * rise(T, 84, 89)]), shipPt(S, [0, 325, 6]), 0, { f: wide() ? 560 : 470, near: 6 });
    if (cut === 2) { const a = lerp(-0.6, 0.35, rise(T, 89.4, 94)); P = aim(add(S.at, [sin(a) * 4300 - 1200, 1500, -cos(a) * 4300]), add(S.at, [0, 1300, 0]), 0, { f: wide() ? 640 : 430, near: 6 }); }
    if (cut === 3) { const u = rise(T, 94, 105); P = aim(mid([-300, 1500, -5600], [-100, 1300, -5000], u), mid([1100, 2300, 0], [900, 2500, 200], u), 0, { f: wide() ? 600 : 420, near: 6 }); }
    if (cut === 4) { const u = rise(T, 105, 110.6), q = mid(gorHand(T), shipPt(S, chainFoot), 0.15 + 0.75 * u); P = aim(add(q, [-700 + 300 * u, 500 - 200 * u, -2900]), add(q, [-150, 330, 0]), 0, { f: wide() ? 640 : 460, near: 6 }); }
    if (cut === 5) P = aim(shipPt(S, [-330, 300, -420]), shipPt(S, [40, 230, 0]), 0, { f: wide() ? 560 : 400, near: 6 });
    if (cut === 6) { const a = lerp(-0.62, -0.2, rise(T, 114.6, 123)); P = aim(add(S.at, [sin(a) * 4400, 300, -cos(a) * 4400]), add(S.at, [120, 520, 0]), 0, { f: wide() ? 660 : 430, near: 6 }); }
    if (cut === 7) { const u = rise(T, 123, 131.4); P = aim(mid([-600, 1250, -5600], [-300, 1450, -6200], u), mid([-300, 1900, 0], [-700, 2050, 200], u), 0, { f: wide() ? 620 : 430, near: 6 }); }
    if (cut === 8) { const u = rise(T, 131.4, 136.4); P = aim(mid([-500, 1500, -4300], [-250, 1450, -3500], u), mid([-900, 1900, 0], [0, 1300, 0], u), 0, { f: wide() ? 620 : 430, near: 6 }); }
    const fire = cut === 7 ? rise(T, 125.6, 128) : cut === 8 ? 1 : 0; if (fire) extra.push({ at: [-1300, 900, -200], col: '#ff7a2a', power: 1.2 * fire, reach: 2600 }); if (cut === 5) extra.push({ at: shipPt(S, [40, 260, 0]), col: '#ffe27a', power: 1.4 * swell(T, 110.8, 3), reach: 700 }); if (cut === 8) extra.push({ at: [0, 1500, -200], col: '#a050ff', power: 0.9 * rise(T, 132.4, 134), reach: 1200 });
    const B = duskLight(P, extra, near1); duskSky(b, P, X, Y, T);
    if (cut !== 5 && cut !== 1) { woods(items, b, P, X, T); sacred(items, b, P, B, T, { gild: cut === 8 ? 1 - rise(T, 132.6, 135.6) : 1, pal: 'dusk', knee: cut > 6, bare: 0 }); } else if (cut === 1) woods(items, b, P, X, T);
    const halves = ship(items, b, P, { at: S.at, turn: S.turn, scale: S.scale }, S.st, B, { bias: cut === 1 || cut === 5 ? -300 : 0 });
    const ch = T > 77.2 && T < 123 && cut !== 5 && cut !== 1 ? chainNow(items, b, P, T, S, B) : null;
    for (let i = 0; i < 9; i++) if (cut < 3 || cut === 7) { const f = [i * 900 - 3600 + 60 * T % 900, 3700 + 500 * noise(i), 3400 + 900 * noise(i + 4)]; if (cut === 0) items.push({ d: depthKey(P, f), draw: () => clouds1(b, P, f, dusk(), 900, 3, 0.5, 700, T, i) }); }
    // The falcon: straight at the mainsail and through it, then round for the other two.
    if (cut === 1) { const u = (T - 84) / 5, q = route([[0, [-2100, 520, 900]], [0.35, [-1250, 420, 420]], [0.62, [-60, 340, 0]], [0.8, [150, 350, 90]], [1.06, [420, 470, 330]]]), p = shipPt(S, q(u)), d = norm(sub(shipPt(S, q(u + 0.02)), p)), fl = u < 0.4 ? 0.7 * sin(T * 6.4) : u < 0.66 ? -0.15 : 0.4 * sin(T * 6); beastItem(items, b, P, 1, { at: p, yaw: yawTo(d) + PI, pitch: -pitchTo(d) * -1, roll: u < 0.62 ? 0.9 * rise(u, 0.4, 0.58) : 0.9 * (1 - rise(u, 0.66, 0.9)), s: 8 }, { flap: fl, curl: -0.2 * cos(T * 6.4), sweep: u > 0.4 && u < 0.7 ? 0.9 : 0.15 }, B, { bias: u > 0.62 ? 600 : 0 }); }
    if (cut === 2) { const q = route([[89.4, [-520, 300, 420]], [90.3, [-205, 290, 0]], [91, [40, 250, -380]], [91.7, [236, 270, 0]], [92.4, [300, 420, 420]], [94, [-300, 620, -160]]]), p = shipPt(S, q(T)), d = norm(sub(shipPt(S, q(T + 0.05)), p)); beastItem(items, b, P, 1, { at: p, yaw: yawTo(d) + PI, pitch: pitchTo(d) * -1, roll: 0.7 * sin(T * 1.7), s: 12 }, { flap: 0.6 * sin(T * 6), curl: -0.2 * cos(T * 6), sweep: 0.3 }, B); const L = Array.from({ length: 22 }, (_, i) => P.proj(shipPt(S, q(T - 1.5 + i * 0.07)))).filter(Boolean).map(v => v.slice(0, 2)); items.push({ d: depthKey(P, p) + 20, draw: () => lay(b, () => { ribbon(b, L, 26, COL[1], 0.8); }) }); }
    // The gorilla: both hands on the chain, and it comes down link by link.
    if (cut >= 3 && cut < 7) { beastItem(items, b, P, 2, gorPlace(T), gorPose(T), B); if (cut === 3) for (const x of [-500, 700]) items.push({ d: depthKey(P, [GOR[0] + x, 0, -900]), draw: () => element(b, P, 2, [GOR[0] + x, 700, -900], 1100, T + x, 0.8 * rise(T, 97.4, 98.6)) }); }
    if (cut === 4) { const u = rise(T, 105.2, 110.8), a = gorHand(T), z = shipPt(S, chainFoot), q = v => add(mid(a, z, v), [0, 40, 0]), p = q(u), d = norm(sub(q(u + 0.02), p)), gp = gallop(T * 1.7); beastItem(items, b, P, 3, { at: add(p, [0, gp.lift * 7 - 10, 0]), yaw: yawTo(d) + PI, pitch: d[1] * 0.85 + gp.tip * 0.6, s: 11 }, gp, B, { bias: 300 }); items.push({ d: 1, draw: () => lay(b, () => { for (let j = 0; j < 5; j++) { const n = floor(T * 7) + j * 11, w0 = P.proj(q(max(0, u - 0.06 - 0.05 * j))), w1 = P.proj(q(max(0, u - 0.16 - 0.05 * j))); if (w0 && w1) root.SentaiKeyTurnKit.canvas.bolt(b, w0[0], w0[1], w1[0] - 30 + 60 * noise(n), w1[1] + 40 * noise(n + 1), n, 0.75, COL[3]); } }) }); }
    if (cut === 5) { const u = rise(T, 110.6, 111.6), p = shipPt(S, mid([-150, 190, -40], [-40, 118, 10], u)); beastItem(items, b, P, 3, { at: add(p, [0, 380 * sin(u * PI), 0]), yaw: -PI / 2 + 0.5, s: 7.6, pitch: 0.1 }, { ...watch(T, 3), jaw: rise(T, 111, 111.5), head: [0.35 * rise(T, 111, 111.6), 0, 0] }, B, { bias: 200 }); const k = hold(T, 111.2, 111.7, 112.8, 113.4), m0 = P.proj(shipPt(S, [62, 330, 0])), m1 = P.proj(shipPt(S, [62, 110, 0])); if (k && m0 && m1) items.push({ d: 1, draw: () => { root.SentaiKeyTurnKit.canvas.bolt(b, m0[0], -Y * 1.2, m1[0], m1[1], floor(T * 6), k, COL[3]); root.SentaiKeyTurnKit.canvas.bolt(b, m0[0] + 90, -Y * 1.2, m0[0], m0[1], floor(T * 6) + 40, k * 0.8, COL[3]); } }); }
    // The wildcat: up the hull in two bounds, and vines grow where it has been.
    if (cut === 6) { vines(items, b, P, S, T, B); const q = route([[114.6, [-2600, 300, -1200]], [115.8, [-1300, 1500, -500]], [117, shipPt(S, [170, 70, -92])], [118.6, shipPt(S, [-60, 90, -100])], [120, shipPt(S, [-190, 210, -60])], [121.4, shipPt(S, [-90, 128, 0])], [123, shipPt(S, [-90, 128, 0])]]), p = q(T), d = norm(sub(q(T + 0.08), sub(p, [0.01, 0, 0]))), g = T < 121 ? gallop(T * 0.9) : watch(T, 4); beastItem(items, b, P, 4, { at: p, yaw: T < 121.2 ? yawTo(d) + PI : 0.4, pitch: T < 121 ? -pitchTo(d) * 0.7 : 0, s: 8.4 }, g, B, { bias: 900 }); }
    if (cut === 7 || cut === 8) { vines(items, b, P, S, 122, B); }
    if (cut === 7) lionStand(items, b, P, T, S, B);
    if (cut === 8) { const q = rise(T, 131.6, 134.6); for (let i = 0; i < 20; i++) { const u = clamp(q * 1.5 - i * 0.025, 0, 1), a = i * 2.4, top = shipPt(S, [-420, 60, 0]), p = add(mid(top, [0, 1500 - 60 * i, -60], u), [cos(a) * (120 + 240 * u), 60 * sin(a * 2 + T), sin(a) * (120 + 240 * u)]); if (u > 0) items.push({ d: depthKey(P, p) - 100, draw: () => { const s = P.proj(p); if (s) billow(b, bane()[i % 3], s[0], s[1], (170 + 150 * noise(i)) * P.f / s[2], 0.62 * (1 - 0.5 * rise(T, 135, 136.4)), T * 0.3 + i); } }); } }
    if (S.st.burn > 0) for (let i = 0; i < 11; i++) { const x = -330 + i * 66, p = shipPt(S, [x, 112, -30 + 60 * noise(i)]); items.push({ d: depthKey(P, p) - 420, draw: () => { const s = P.proj(p); if (!s) return; const k = P.f / s[2]; billow(b, smoke()[i % 3], s[0] + 160 * k, s[1] - (900 + 300 * noise(i)) * k * S.st.burn, 620 * k, 0.5 * S.st.burn, T * 0.2 + i); flames(b, s[0], s[1] + 40 * k, 330 * k, (500 + 400 * noise(i)) * k * S.st.burn, T, { seed: i, a: 0.95, glowing: 0.25 }); } }); }
    paint(items);
    if (cut === 0) { const u = (T - hitAt) / 2.6; clouds1(b, P, add(dragged(T), [0, 700, 0]), smoke(), 520, 9, 0.55 * hold(T, hitAt, hitAt + 0.4, 81, 83), 700, T); burst(c, P, add(HIT, [0, 700, 0]), u, 2300, ['#3f7a3c', '#7aa04a', '#5a3a2a', '#c8884a'], 170, 3, 1.5, 95); for (let j = 1; j < 5; j++) burst(c, P, add(mid(HIT, HOLD, j / 4), [0, 700, 0]), (T - hitAt - 0.5 - j * 0.8) / 2.2, 1700, ['#3f7a3c', '#7aa04a', '#5a3a2a', '#c8884a'], 100, j * 9, 1.4, 85); }
    if (cut === 1) burst(c, P, shipPt(S, [40, 330, 0]), (T - 87.1) / 2.4, 1500, ['#a5253a', '#7c1830', '#e04a5a', '#c9f7d4'], 90, 5, 1.1, 90);
    if (cut === 2) for (const [t0, x] of [[90.3, -205], [91.7, 236]]) burst(c, P, shipPt(S, [x, 290, 0]), (T - t0) / 2.4, 1300, ['#a5253a', '#7c1830', '#e04a5a'], 70, x, 1.1, 80);
    if (cut === 5) { const k = (T - 112) / 2.4; burst(c, P, shipPt(S, [62, 130, 0]), k, 900, ['#6a3a30', '#a8794c', '#ffe27a'], 70, 4, 1.4, 50); const m = P.proj(shipPt(S, [62, 160, 0])); if (m) lay(c, () => glow(c, m[0], m[1], 420, COL[3], 0.5 * hold(T, 111.2, 111.8, 112.8, 114))); }
    drift(c, P, T, cut === 0 ? 26 : 46, { box: [3600, 2400, 3600], y0: max(0, P.pos[1] - 1100), size: 22, cols: ['#d8a04a', '#7a9a4a', '#c86a3a'], wind: [240, -90, 60], a: 0.9 });
    lay(c, () => { for (let i = 0; i < 46 * (fire ? 1 : 0.4); i++) { const x = (noise(i + 3) * 2 - 1) * X + 40 * sin(T + i), y = Y - frac(noise(i) + T * (0.08 + 0.08 * noise(i + 6))) * 2 * Y; glow(c, x, y, 7 + 7 * noise(i + 8), '#ffb050', 0.8); } });
    if (cut === 8) veilOf(b, X, Y, '#241038', 0.42 * rise(T, 133, 136.4));
  }
  // Vines that wind along the hull behind the cat, with flowers opening on them.
  function vines(items, c, P, S, T, B, rootless = false) {
    const g = rise(T, 116.4, 121.4), pl = { at: S.at, R: turn(...S.turn), scale: S.scale }; if (g <= 0) return; const m = pic('vineM', () => [mats.matte('#2f7a3a'), mats.matte('#4f9a44')]);
    for (let j = 0; j < 5; j++) { const pts = pic('vine' + j, () => Array.from({ length: 64 }, (_, i) => { const u = i / 63, x = lerp(300 - j * 24, -330 + j * 34, u), a = u * 13 + j * 1.9, w = beamAt(x) + 7, yc = (railAt(x) + keelAt(x)) / 2, h = (railAt(x) - keelAt(x)) / 2 + 9; return [x, yc + cos(a) * h, sin(a) * w]; })), root1 = [[340 - j * 60, -560, -40 + j * 20], [320 - j * 40, -260, -80], ...pts], M = pic('vineT' + j, () => { const L = root1, t = tube(L, u => 8.5 * (1 - 0.55 * u), 6, m[j % 2]); t.F.forEach((f, i) => { f.p = floor(i / 6) / L.length; }); return t; });
      items.push({ d: depthKey(P, add(S.at, [0, 500, 0])) - 500, draw: () => { const V0 = cutAt(M, g), V = rootless ? { V: V0.V, F: V0.F.filter(f => f.p > 0.05) } : V0, fs = faces(c, P, V, pl, null, { beams: B }), hub = depthKey(P, add(S.at, [0, 300, 0])); paint(fs.filter(f => f.d < hub + 90)); for (let k = 2; k < 64 * g; k += 3) { const p = placeP(pl, pts[k]), v = P.view(p); if (hypot(...v) > hub + 60) continue; const q = P.proj(p); if (!q) continue; const s = 105 * P.f / q[2] * min(1, (64 * g - k) / 8); if (k % 6 === 2) for (let n = 0; n < 5; n++) leafShape(c, q[0] + cos(n * tau / 5 + k) * s * 0.55, q[1] + sin(n * tau / 5 + k) * s * 0.55, s * 0.52, s * 0.42, n * tau / 5 + k, n % 2 ? '#ff9ccc' : '#ffc4e0'); else leafShape(c, q[0], q[1], s * 0.9, s * 0.5, k, k % 2 ? '#5fae48' : '#2f7a3a'); if (k % 6 === 2) disc(c, q[0], q[1], s * 0.22, '#ffe27a'); } } }); }
  }
  // The lion between the ship and the tree: it takes the broadside's fire into its mane and gives it back.
  function lionStand(items, c, P, T, S, B) {
    const u = rise(T, 123, 125), at = [1500, 0, -200], roar = hold(T, 125.4, 126.2, 129.6, 131); const at2 = add(at, [0, 0, 0]);
    beastItem(items, c, P, 0, { at: add(at2, [2600 * (1 - u), 400 * sin(u * PI), 0]), yaw: PI / 2 - 0.45, pitch: 0.12 * roar, s: 23 }, { ...(u < 1 ? gallop(T * 0.9) : watch(T, 0)), jaw: roar, head: [0.42 * roar, -0.12, 0] }, B);
    const ringN = 17; for (let i = 0; i < ringN; i++) { const a = lerp(-1.25, 1.25, i / (ringN - 1)), g = rise(T, 125.8 + abs(a) * 0.9, 127.6 + abs(a) * 0.9), p = [-2300 + sin(a) * 2300, 640, 300 + cos(a) * 1100]; if (g > 0) items.push({ d: depthKey(P, p), draw: () => { const q = P.proj(p); if (q) { const k = P.f / q[2]; flames(c, q[0], q[1], 700 * k, (1700 + 900 * noise(i)) * k * g, T, { seed: i * 3, glowing: 0.3 }); } } }); }
    for (let i = 0; i < 6; i++) { const t0 = 123.6 + i * 0.36, v = (T - t0) / 0.9; if (v <= 0 || v >= 1) continue; const a = shipPt(S, [-260 + i * 96, 70, -78]), z = [-900 + i * 420, 700, -700], p = mid(a, z, v); items.push({ d: depthKey(P, p), draw: () => { const q = P.proj(p); if (q) { const k = P.f / q[2]; for (let n = 5; n >= 0; n--) { const w = P.proj(mid(a, z, max(0, v - n * 0.05))); if (w) billow(c, smoke()[n % 3], w[0], w[1], 90 * k * (1 + n * 0.2), 0.5); } disc(c, q[0], q[1], 60 * k, fade(c, q[0] - 40 * k, q[1] - 50 * k, q[0] + 40 * k, q[1] + 50 * k, '#6a6a80', '#1a1a26')); } } }); }
  }
  // ---- The water. The surface stays where it is and the forest goes down past it: one camera, half above and half below. ----
  const LVL = { }, sinkAt = T => 2300 * pow(clamp((T - 136.8) / 15.2, 0, 1), 1.35), GOES = [143.4, 138.6, 141, 139.8, 142.2];
  const seaLight = (P, near1 = 300, far1 = 5200, extra = [], most = 0.9) => beams(lamps({ sun: { dir: [-0.15, 1, -0.3], col: '#9fe6e0', power: 0.8 }, amb: 0.5, sky: '#4fb0b8', ground: '#0a2a3a', rim: '#aef0ea', haze: ['#0b4a60', near1, far1, most], points: extra }), P.pos);
  function deepSea(c, X, Y, top, t, dark = 0) { c.fillStyle = fade(c, 0, top, 0, max(top + 200, Y), tint('#3fa7ac', '#0d3a50', dark), tint('#12586e', '#062235', dark), tint('#052a3e', '#020f1c', dark)); c.fillRect(-X * 1.3, top - 40, X * 2.6, Y * 1.4 - top); soft.shafts(c, X * 0.2, top - 160, { angle: PI * 0.54, spread: 1.2, length: Y * 2.4, n: 11, width: 210, col: '#a8f4ea', a: 0.3 * (1 - dark * 0.7), t, seed: 9, motes: 0 }); }
  function bubbles(c, P, t, n, o = {}) { motes(c, P, t, n, '#c8fff6', { size: 2.4, a: 0.65, rise: 60, ...o }); }
  function drown(b, c, T, X, Y) {
    if (T > C2.sink) return falling(b, c, T, X, Y);
    const u = rise(T, 136.4, 150.2), y0 = -sinkAt(T), P = aim(mid([-260, 26, -3900], [-120, 20, -3000], u), mid([0, 640, 0], [0, 120, 0], u), 0, { f: wide() ? 640 : 460, near: 6 }), h = P.horizon, wave = x => h + 9 * sin(x * 0.011 + T * 1.7) + 6 * sin(x * 0.027 - T * 2.3), edge = Array.from({ length: 41 }, (_, i) => { const x = lerp(-X * 1.2, X * 1.2, i / 40); return [x, wave(x)]; });
    const S = flagship(134), world = (cx, pal, B, under) => { const items = [];
      treeItems(items, cx, P, pal, X, { reach: 8000, tall: 0.62, clearOf: 1500, only: ([x, z]) => z > -500 || abs(x) > 1900 - z * 0.2, drop: () => y0, sway: 6 * sin(T) }); sacred(items, cx, P, B, T, { y: y0, pal, gild: 0, knee: under, bare: 0, leafA: 1, antlers: T < C2.crack ? 1 : 0 });
      for (const i of five) { const [at, yaw, s] = POSTS[i], a = 1 - rise(T, GOES[i], GOES[i] + 1.7); if (a > 0.01) { const ps = watch(T, i); ps.head = [ps.head[0] - 0.5 * rise(T, GOES[i] - 2.2, GOES[i] - 0.4), 0, 0]; if (i === 1) { ps.flap = 0.5 * sin(T * 3.4); ps.curl = -0.15 * cos(T * 3.4); } beastItem(items, cx, P, i, { at: add([at[0] * 1.2, 0, at[2] + 500], [0, i === 1 ? 2300 + 80 * sin(T) : y0 * 0.5, 0]), yaw, s: s * 1.15 }, ps, B, { alpha: a }); } }
      if (under) FIVE().forEach((w, i) => swordItem(items, cx, P, add(w.at, [0, y0, 0]), w.R, w.s, 0, B, { lit: T > GOES[i] + 2 ? i : -1 }));
      if (T >= C2.crack) for (const j of [0, 1]) { const s = j ? 1 : -1, v = T - C2.crack, at = [s * (26 + 120 * v), 860 - sinkAt(C2.crack) + 60 * v - 190 * v * v, -30 - 60 * v]; put(items, cx, P, deadHalf()[j], { at, turn: [0.1 * v, 0, -s * 0.34 * v], scale: 8.8 }, B); }
      if (!under) ship(items, cx, P, { at: add(S.at, [0, 900, 3000]), turn: S.turn, scale: 5 }, S.st, B); paint(items); };
    duskSky(b, P, X, Y, T); world(b, 'dusk', duskLight(P), false);
    b.save(); b.beginPath(); b.moveTo(-X * 1.3, Y * 1.4); for (const q of edge) b.lineTo(...q); b.lineTo(X * 1.3, Y * 1.4); b.closePath(); b.clip(); deepSea(b, X, Y, h, T); world(b, 'under', seaLight(P, 700, 6200), true); for (let i = 0; i < 9; i++) line(b, edge.map(([x, y]) => [x, y + 8 + i * i * 2.2 + 3 * sin(x * 0.02 + i + T)]), rgba('#c8fff4', 0.2 - i * 0.02), 2); bubbles(b, P, T, 70, { box: [1800, 900, 1800] }); b.restore();
    line(b, edge.map(([x, y]) => [x, y + 5]), rgba('#0a4a58', 0.7), 12); line(b, edge, '#dffcf4', 4.5); lay(b, () => line(b, edge.map(([x, y]) => [x, y - 5]), rgba('#ffb878', 0.35), 7));
    // Each beast lets go of its body and its light runs down into its sword.
    for (const i of five) { const g = GOES[i], v = (T - g) / 2.6; if (v <= 0 || v >= 1.15) continue; const at = POSTS[i][0], a0 = [at[0] * 1.2, i === 1 ? 2300 : 1700 + y0 * 0.5, at[2] + 500], z = add(FIVE()[i].at, [0, y0 + 140, 0]); lay(c, () => { for (let n = 0; n < 70; n++) { const w = clamp(v * 1.7 - noise(n + i * 9) * 0.7, 0, 1); if (w <= 0 || w >= 1) continue; const e = w * w * (3 - 2 * w), spread = (1 - e) * 900, p = add(mid(a0, z, e), [(noise(n) - 0.5) * spread, (noise(n + 3) - 0.5) * spread + 300 * sin(w * PI), 0]), q = P.proj(p); if (q) glow(c, q[0], q[1], (9 + 13 * noise(n + 5)) * (0.7 + sin(w * PI)), COL[i], 0.9); } }); spot(c, P, z, 420, COL[i], 0.8 * hold(T, g + 2, g + 2.6, g + 3.4, g + 5)); }
    if (T > C2.crack) for (const s of sides) burst(c, P, [s * 330, 0, -120], (T - 148.3 - (s > 0 ? 0.25 : 0)) / 1.7, 760, ['#e8fffa', '#9fe0de'], 60, s * 5, 1.5, 26);
    drift(c, P, T, 30, { box: [3000, 900, 3000], y0: 0, size: 22, cols: ['#d8a04a', '#7a9a4a', '#c86a3a'], wind: [160, -60, 0] }); veilOf(b, X, Y, '#241038', 0.42 * (1 - rise(T, 136.4, 138.2)));
  }
  // Under: the two boughs, the collar and the leaf sink together, and the boughs catch in the collar's ends.
  const JOIN = 154.4, boughAt = [[[-46, 10, 0], 0], [[46, 10, 0], 0]];
  // The collar with an antler standing on each end: u is how near they are, gilt lights them.
  function regalia(items, c, P, B, at, R, s, { u = 1, gild = 0, T = 0, size = 1.5 } = {}) {
    const root1 = { at, R, scale: s }; items.push({ d: depthKey(P, at), draw: () => { const all = faces(c, P, collarMesh(), root1, null, { beams: B }); for (const j of [0, 1]) { const k = j ? 1 : -1, off = 1 - u, q = within(root1, [k * (24 + 130 * off), 20 + 46 * off, 60 * off * k], [0.5 * off, 0.4 * off * k, -k * (0.1 + 1.1 * off)], size); all.push(...faces(c, P, deadHalf()[j], q, null, { beams: B, seam: 2.2 })); if (gild > 0) all.push(...faces(c, P, move1(cutAt(giltHalf()[j], gild)), q, null, { beams: B, seam: 2.2 })); } paint(all); } });
  }
  const giltHalf = lazy(() => { const M = antlerHalf(GILT); return [mirror(M), M]; });
  function falling(b, c, T, X, Y) {
    const u = (T - C2.sink) / (ACT3 - C2.sink), y = lerp(-500, -2600, u), dark = rise(T, 151, 158), P = aim([-520 + 380 * u, y + 230 - 260 * u, -1250 + 130 * u], [40, y - 30, 0], 0, { f: wide() ? 700 : 560, near: 6 }), items = [], leafP = [230 * sin(T * 0.9), y - 210 + 90 * cos(T * 0.9), -120], B = seaLight(P, 900, 4600, [{ at: leafP, col: '#ffd070', power: 1.3, reach: 330 }]);
    deepSea(b, X, Y, -Y * 1.15, T, dark); for (let i = 0; i < 26; i++) { const a = i * 0.9, r = 1500 + 900 * noise(i), p = [(noise(i + 3) - 0.5) * 5200, y - 900 + frac(noise(i) + u * 0.8) * 2600, 1100 + r]; items.push({ d: depthKey(P, p), draw: () => stand(b, P, i % 2 ? leafPic('under', 2, i % 3) : barkPic('under', 2, i % 3), p, i % 2 ? 900 : 300, { foot: false, a: 0.6 * (1 - dark * 0.6), lean: a }) }); }
    for (let i = 0; i < 16; i++) { const p = [(noise(i + 13) - 0.5) * 2600, y - 700 + frac(noise(i + 5) + u * 0.45) * 1500, 200 + 900 * noise(i + 9)]; swordItem(items, b, P, p, turn(noise(i) * 3 + T * 0.2, i, 2.4 + noise(i + 2)), 1, i % 3, B, { a: 0.9 }); }
    const j = rise(T, 151, JOIN), R = turn(0.3 * sin(T * 0.7), 0.5 - 0.9 * u, 0.28 * sin(T * 0.6) * (1 - 0.5 * j)); regalia(items, b, P, B, [0, y, 0], R, COLS, { u: j * j }); items.push({ d: depthKey(P, leafP), draw: () => { spot(b, P, leafP, 420, gold, 0.6); draw1(b, P, goldLeaf(), { at: leafP, turn: [0.9, T * 1.2, 0.6 * sin(T)], scale: 1.5 }, B); } }); paint(items);
    const k = (T - JOIN) / 1.4; if (k > 0 && k < 1) lay(c, () => { for (const s of sides) { const q = P.proj(add([0, y, 0], app(R, [s * 24, 20, 0]), COLS)); if (q) for (let n = 0; n < 16; n++) { const a = n * 2.4, r = 190 * k * (0.5 + noise(n)); glow(c, q[0] + cos(a) * r, q[1] + sin(a) * r - 60 * k, 11, '#ffe2a0', 1 - k); } } });
    bubbles(c, P, T, 80, { box: [1500, 1100, 1500], rise: 120 }); veilOf(b, X, Y, '#020f1c', 0.5 * rise(T, 156, 158));
  }
  // ================= Act 3: what is left of the forest, worn. =================
  const C3 = { palm: 165.4, lock: 172, climb: 175.4, top: 190.4, gather: 208.6, cut: 221.4, home: 230, last: 236.6 };
  const bot = lazy(() => robotRig(18)), botLook = lazy(() => robotLook()), RS = COLS;
  const neckAt = J => ({ at: bot().point(J, 'chest', [0, collarMesh().y0, collarMesh().z0]), R: J.chest.R });
  const KNEEL = { legL: [1.36, 0, 0.1], shinL: [-1.36, 0, 0], legR: [0.02, 0, -0.12], shinR: [-1.62, 0, 0], footR: [0.9, 0, 0], armL: [0.62, 0, 0.12], foreL: [0.86, 0, -0.1], handL: [0.1, 0, 0], armR: [0.35, 0, -0.16], foreR: [0.5, 0, 0], chest: [-0.3, 0, 0], head: [-0.38, 0, 0] }, STAND = { armL: [0.1, 0, 0.18], armR: [0.1, 0, -0.18], foreL: [0.22, 0, 0], foreR: [0.22, 0, 0], legL: [0.02, 0, 0.09], legR: [0.02, 0, -0.09] };
  const poseMix = (A, Q, u) => { const o = {}; for (const k of new Set([...Object.keys(A), ...Object.keys(Q)])) o[k] = mid(A[k] || [0, 0, 0], Q[k] || [0, 0, 0], u); return o; };
  // The 132: where each stands on the lakebed, and the twig it takes. Slots are in one antler's own units.
  const BED = lazy(() => Array.from({ length: 132 }, (_, i) => { const a = i * 2.39996 + 0.6, r = 330 + 1750 * sqrt((i + 2) / 134); return { at: [cos(a) * r, -10 - 26 * noise(i + 3), sin(a) * r + 60], R: turn((noise(i + 4) - 0.5) * 0.7, noise(i + 5) * 6, (noise(i + 6) - 0.5) * 0.8), s: 0.95 + 0.4 * noise(i + 7), age: RANK()[i].age }; }));
  const basisY = d0 => { const d = norm(d0), y = d.map(v => -v), z0 = abs(y[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0], x = norm(cross(y, z0)), z = cross(x, y); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; };
  const SLOTS = lazy(() => Array.from({ length: 132 }, (_, i) => { const j = i % 2, n = i >> 1, k = [0, 1, 2, 3, 0][n % 5], [pts] = TINES[k], u = (k ? 0.12 : 0.42) + (k ? 0.88 : 0.58) * noise(n * 3 + 2), L = bend(pts, 6), p = L[min(L.length - 1, floor(u * (L.length - 1)))], a = noise(n + 9) * tau, o = [cos(a) * 9, sin(a) * 9, (noise(n + 4) - 0.5) * 22], q = add(p, o), d = norm([q[0] - 22 + (noise(n + 5) - 0.5) * 44, q[1] - 34 + 22 * noise(n + 6), (noise(n + 7) - 0.5) * 64]); const far1 = 3 + 20 * noise(n + 12), z = add(q, d, far1); return { j, twig: [p[0] * (j ? 1 : -1), p[1], p[2]], at: [z[0] * (j ? 1 : -1), z[1], z[2]], d: [d[0] * (j ? 1 : -1), d[1], d[2]] }; }));
  // The one sword the 132 make, in the hand's frame, its point along +y; the five of this generation are its guard.
  const GRAND = lazy(() => Array.from({ length: 132 }, (_, i) => { const row = floor(i / 4), k = i % 4, u = row / 32, w = 100 * (1 - 0.55 * u * u) * (u > 0.93 ? 0.4 : 1); return [[(k - 1.5) / 1.5 * w, 190 + u * 1560 + (k % 2) * 26, (k % 2 ? 9 : -9)], 1.35]; }));
  const antlerRoot = (N, j, size) => within({ at: N.at, R: N.R, scale: COLS }, [(j ? 1 : -1) * 24, 20, 0], [0, 0, -(j ? 1 : -1) * 0.1], size);
  // The twigs that hold the blades, gold like the boughs.
  function twigs(c, P, N, size, on) { c.beginPath(); let w = 1; for (let i = 0; i < 132; i++) { if (!on(i)) continue; const q = SLOTS()[i], r = antlerRoot(N, q.j, size), a = P.proj(placeP(r, q.twig)), b = P.proj(placeP(r, q.at)); if (a && b) { c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); w = 15 * P.f / a[2]; } } c.strokeStyle = '#d99a3c'; c.lineWidth = w; c.stroke(); }
  function robotItems(items, c, P, B, place, J) { items.push({ d: depthKey(P, J.chest.at), draw: () => paint(bot().faces(c, P, place, null, null, { beams: B, look: botLook(), J })) }); }
  const shoulderTop = J => bot().point(J, 'chest', [-86, 421, 0]);
  function act3(b, c, T, X, Y) { if (T < C3.top) return bed(b, c, T, X, Y); if (T < C3.last) return lake(b, c, T, X, Y); return last(b, c, T, X, Y); }
  const camBed = shots([[158, [-900, 420, -1900], [0, 560, 0], 640], [161.5, [-520, 520, -1500], [-60, 520, -100], 660], [164.6, [-250, 760, -900], [-190, 500, -260], 700], [167.4, [-200, 740, -860], [-170, 540, -230], 700], [170.6, [140, 760, -1250], [0, 830, 0], 660], [174, [60, 700, -1330], [0, 960, 0], 660], [181, [-560, 360, -1900], [0, 1180, 0], 600], [186, [-300, 220, -2250], [0, 1450, 0], 580], [190.4, [-160, 260, -2400], [0, 1900, 0], 580]]);
  // One of the 132 at T: on the bed, in the air, or on its twig (N is the neck).
  function bladeAt(i, T, N, size) {
    const w = BED()[i], t0 = C3.climb + i * 0.07, v = clamp((T - t0) / 3.1, 0, 1), q = SLOTS()[i], root1 = antlerRoot(N, q.j, size), z = placeP(root1, q.at), Rz = basisY(app(root1.R, q.d)), sz = 1.7;
    if (v <= 0) return { at: w.at, R: w.R, s: w.s, age: w.age, v }; if (v >= 1) return { at: z, R: Rz, s: sz, age: 3, v };
    const e = v * v * (3 - 2 * v), a0 = atan2(w.at[2], w.at[0]), r0 = hypot(w.at[0], w.at[2]), a1 = atan2(z[2], z[0]) + tau * 0.85, a = lerp(a0 < a1 - tau ? a0 + tau : a0, a1, e), r = lerp(r0, hypot(z[0], z[2]), e) + 180 * sin(e * PI), p = [cos(a) * r, lerp(w.at[1], z[1], e * e * 0.6 + e * 0.4), sin(a) * r], u = rise(v, 0.6, 1);
    return { at: mid(p, z, u), R: v < 0.7 ? basisY(norm([sin(a), -1.2, -cos(a)])) : Rz, s: lerp(w.s, sz, e), age: v > 0.12 ? 3 : w.age, v };
  }
  function bed(b, c, T, X, Y) {
    const P = camBed(T, 0.74), items = [], up1 = rise(T, 178.4, 184.6), palm = rise(T, 158, 162), pose = poseMix({ ...KNEEL, foreL: mid([0.3, 0, 0], KNEEL.foreL, palm), head: [lerp(-0.6, -0.42, palm) + 0.34 * rise(T, 171.6, 173.4), 0, 0] }, STAND, up1), rose = 1500 * pow(rise(T, 186.4, 192), 1.6), place = { x: 0, y: rose, z: 0, yaw: 0.72 - 0.72 * up1, scale: RS }, J = bot().solve(place, pose), N = neckAt(J), hand = bot().point(J, 'handL', [87, 214, -22]), size = lerp(1.5, 4.2, rise(T, 173.2, 182)), gild = rise(T, 172.6, 180);
    const u = clamp((T - 158) / (C3.palm - 158), 0, 1), lf = T < C3.palm ? add(hand, [260 * sin(T * 1.3) * (1 - u), 900 * pow(1 - u, 1.2) + 16, 160 * cos(T * 1.3) * (1 - u)]) : add(hand, [0, 14, 0]), leafA = 1 - rise(T, 176, 178.6), pts = [{ at: add(lf, [0, 60, -60]), col: '#ffd070', power: 1.15 * leafA, reach: 300 }]; if (gild > 0) pts.push({ at: add(N.at, [0, 520, -260]), col: '#ffd070', power: 1.3 * gild, reach: 900 });
    const B = seaLight(P, 1500, 6500, pts, 0.85), dark = 0.62 - 0.4 * rise(T, 176, 190); deepSea(b, X, Y, -Y * 1.15, T, dark);
    const h = clamp(P.horizon + 60, -Y * 1.2, Y * 1.3), fl = b.createLinearGradient(0, h - 90, 0, Y * 1.1); fl.addColorStop(0, '#0b3f5200'); fl.addColorStop(0.16, '#0e4454'); fl.addColorStop(0.5, '#1d5a5c'); fl.addColorStop(1, '#0c2c38'); b.fillStyle = fl; b.fillRect(-X * 1.3, h - 90, X * 2.6, Y * 1.4 - h + 90);
    for (let i = 0; i < 26; i++) { const p = [(noise(i + 3) - 0.5) * 3800, 0, noise(i + 8) * 3600 - 1500]; spill(b, P, p, 150 + 220 * noise(i), i % 2 ? '#7fd6c8' : '#062430', i % 2 ? 0.16 + 0.08 * sin(T * 0.7 + i) : 0.4, i % 2 ? 'lighter' : 'source-over'); }
    for (let i = 0; i < 34; i++) { const a = i * 2.4, r = 1700 + 2300 * noise(i + 2), p = [cos(a) * r, 0, 500 + abs(sin(a)) * r]; if (i % 3) items.push({ d: depthKey(P, p), draw: () => stand(b, P, fernPic('under', farOf(max(1, P.view(p)[2]), 6000), i % 3), p, 420 + 300 * noise(i), { lean: 0.08 * sin(T * 0.8 + i) }) }); else items.push({ d: depthKey(P, p), draw: () => stand(b, P, barkPic('under', 2, i % 3), p, 330, { tall: 1.3 + noise(i), lean: 0.3 * (noise(i + 5) - 0.5) }) }); }
    grass(items, b, P, 'under', 130, { wide: 1700, reach: 2600, skip: (x, z) => hypot(x, z) < 260 }); shadowOf(b, P, hypot(place.x, 0), 520, rose);
    robotItems(items, b, P, B, place, J); items.push({ d: depthKey(P, J.chest.at) - 90, draw: () => { for (const [q, w, f] of [[shoulderTop(J), 120, 0], [bot().point(J, 'chest', [104, 426, 0]), 104, 1], [bot().point(J, 'head', [6, 512, 0]), 80, 2]]) stand(b, P, mossPic(f, 1), add(q, [0, -w * 0.2, -20]), w, { tall: 0.62 }); } });
    // The regalia comes down behind the head and closes on the neck.
    const s1 = rise(T, 166.4, C3.lock), from = add(N.at, [260 * (1 - s1) * sin(T), 1900 * pow(1 - s1, 1.3), 90 * (1 - s1)]), Rr = s1 < 1 ? mul(N.R, turn(0.4 * (1 - s1) * sin(T * 1.4), 1.3 * (1 - s1), 0.3 * (1 - s1))) : N.R; if (T > 166.4) items.push({ d: depthKey(P, J.chest.at) - (s1 < 0.94 ? -260 : 60), draw: () => { const l = []; regalia(l, b, P, B, from, Rr, COLS, { gild, size }); l[0].draw(); } });
    for (let i = 0; i < 132; i++) { const w = bladeAt(i, T, N, size); swordItem(items, b, P, w.at, w.R, w.s, w.age, B, { flat: '#f2ead0' }); if (w.v > 0 && w.v < 0.25) { const g = P.proj(BED()[i].at); if (g) items.push({ d: depthKey(P, BED()[i].at) - 30, draw: () => billow(b, silt()[i % 2], g[0], g[1] - 20, 170 * (0.4 + w.v * 4) * P.f / g[2], 0.42 * (1 - w.v * 4)) }); } }
    if (T > C3.climb) items.push({ d: depthKey(P, N.at) - 62, draw: () => twigs(b, P, N, size, i => bladeAt(i, T, N, size).v > 0.8) });
    if (leafA > 0) items.push({ d: depthKey(P, lf) - 40, draw: () => { spot(b, P, lf, 330, gold, 0.55 * leafA); draw1(b, P, goldLeaf(), { at: lf, turn: T < C3.palm ? [0.8, T * 1.4, 0.7 * sin(T)] : [1.35, 0.4, 0.5], scale: 1.25 * leafA }, B); } });
    paint(items); const eye = rise(T, 167, 168.4); for (const s of sides) spot(c, P, bot().point(J, 'head', [s * 13, 478, -20]), 46, '#ffd98a', 0.8 * eye); if (gild) lay(c, () => { const q = P.proj(add(N.at, [0, 600, 0])); if (q) glow(c, q[0], q[1], 1100 * P.f / q[2], gold, 0.3 * gild); });
    const k = (T - C3.lock) / 1.6; if (k > 0 && k < 1) { const q = P.proj(N.at); if (q) lay(c, () => { for (let n = 0; n < 40; n++) { const a = n * 2.4, r = 420 * P.f / q[2] * k * (0.4 + noise(n)); glow(c, q[0] + cos(a) * r, q[1] + sin(a) * r * 0.5, 14, '#ffe2a0', 1 - k); } }); }
    bubbles(c, P, T, 80, { box: [2600, 1800, 2600], rise: 70 + 160 * rise(T, 176, 186) }); veilOf(b, X, Y, '#020f1c', 0.5 * (1 - rise(T, 158, 160))); lay(c, () => { c.fillStyle = fade(c, 0, -Y, 0, Y, '#bffcf0', '#4fb8c0'); c.globalAlpha = 0.28 * rise(T, 188.4, C3.top); c.fillRect(-X * 1.2, -Y * 1.2, X * 2.4, Y * 2.4); });
  }
  const silt = lazy(() => [0, 1].map(i => puff(i * 4 + 6, { hi: '#7ab4ac', mid: '#3a7078', lo: '#0c3040', from: [0, -1] })));
  function shadowOf(c, P, x, r, h) { spill(c, P, [x, 0, 30], r * (1 + h / 900), '#021018', 0.75 * (1 - rise(h, 0, 900)), 'source-over'); }

  // ---- Night over the lake. ----
  const MOON = [-0.1, 0.36], skyNight = lazy(() => texture(64, 512, (c, w, h) => { c.fillStyle = fade(c, 0, 0, 0, h, '#050a20', '#0c1f45', '#1f4468', '#5a8c98', '#bcd8c4'); c.fillRect(0, 0, w, h); })), pale1 = lazy(() => [0, 1, 2].map(i => puff(i * 6 + 5, { hi: '#dcecf0', mid: '#6a8aa4', lo: '#1c3450', from: [0, -1], size: 224 })));
  const moonLight = (P, pts = []) => beams(lamps({ sun: { dir: [-0.3, 0.6, 0.3], col: '#cfe4ff', power: 0.75 }, amb: 0.42, sky: '#7fa8d0', ground: '#1c3a44', rim: '#e6f2ff', haze: ['#2c5570', 5200, 16000, 0.5], points: pts }), P.pos);
  function nightSky(c, P, X, Y, T, az = MOON[0]) {
    const h = P.horizon, top = min(-Y * 1.2, h - 1500); c.drawImage(skyNight(), 0, 0, 64, 512, -X * 1.3, top, X * 2.6, h + 4 - top); if (h < Y * 1.3) { c.fillStyle = '#12384a'; c.fillRect(-X * 1.3, h, X * 2.6, Y * 1.4 - h); }
    for (let i = 0; i < 170; i++) { const q = farPoint(P, noise(i) * 5 - 2.5, 0.05 + 1.15 * noise(i + 9)); if (q && abs(q[0]) < X && q[1] < h) disc(c, q[0], q[1], 0.8 + 1.7 * noise(i + 4), rgba('#ffffff', 0.35 + 0.4 * noise(i + 5) + 0.2 * sin(T * 0.8 + i))); }
    const m = farPoint(P, az, MOON[1]); if (m) { lay(c, () => { glow(c, m[0], m[1], 620, '#bcd8ff', 0.5); }); disc(c, m[0], m[1], 96, '#f3f1dc'); for (const [x, y, r] of [[-30, -20, 22], [24, 14, 30], [-14, 40, 14], [40, -34, 12]]) disc(c, m[0] + x, m[1] + y, r, '#dcdcc850'); }
    for (let i = 0; i < 12; i++) { const q = farPoint(P, i * 0.55 - 3.2 + T * 0.003, 0.06 + 0.16 * noise(i + 3)); if (!q || abs(q[0]) > X + 600) continue; c.save(); c.translate(q[0], q[1]); c.scale(1, 0.25); billow(c, pale1()[i % 3], 0, 0, 330 + 200 * noise(i), 0.5); c.restore(); }
    for (let i = 0; i < 60; i++) { const a = (i / 60 - 0.5) * 3.2 + 0.03 * noise(i), r = 11000 + 1500 * noise(i + 3); stand(c, P, leafPic('night', 2 + (i % 2), i % 3), [P.pos[0] + sin(a) * r, 130, P.pos[2] + cos(a) * r], 1500 + 700 * noise(i), { foot: false, tall: 0.55 }); }
  }
  // Still water: the picture above the waterline, turned over and pulled about in strips, then tinted, with the moon's road on it.
  function mirrorLake(c, P, X, Y, T, h, rough = 1) {
    const M = c.getTransform(), W = c.canvas.width, H = c.canvas.height, hp = Math.round(M.d * h + M.f), st = max(2, Math.round(M.d * 5)); if (hp < H && hp > 4) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); for (let y = 0; y < H - hp; y += st) { const src = hp - st - y * 0.94; if (src < 0) break; const d = (sin(y * 0.055 / M.d - T * 2.2) + sin(y * 0.021 / M.d + T * 1.3)) * (1.5 + y * 0.022) * rough; c.drawImage(c.canvas, 0, src, W, st, d - 6, hp + y, W + 12, st + 0.6); } c.restore(); }
    c.fillStyle = fade(c, 0, h, 0, Y * 1.1, '#3f7a8c55', '#0c3a50a8', '#04182ae6'); c.fillRect(-X * 1.2, h, X * 2.4, Y * 1.2 - h);
    lay(c, () => { for (let i = 0; i < 90; i++) { const u = noise(i + 2), y = h + 4 + (Y - h) * u * u, w = (10 + 130 * u) * (0.5 + noise(i + 6)), x = (noise(i + 4) - 0.5) * 2 * X + 14 * sin(T + i), a = 0.12 + 0.12 * sin(T * 1.6 + i * 2); line(c, [[x - w, y], [x + w, y]], rgba('#bfe8f0', max(0, a)), 1 + 2 * u); } });
  }
  // A scene standing in the lake: the sky's reflection, the things above their waterline, then their own reflection.
  function overWater(b, P, X, Y, T, items, rough) { const h = P.horizon, q = P.proj([0, 0, -200]), yw = q ? max(h, q[1]) : Y * 2; if (h < Y) mirrorLake(b, P, X, Y, T, h, 0.7 * rough); b.save(); if (yw < Y) { b.beginPath(); b.rect(-X * 1.3, -Y * 1.5, X * 2.6, yw + Y * 1.5); b.clip(); } paint(items); b.restore(); if (yw < Y) mirrorLake(b, P, X, Y, T, yw, rough); }
  const rings = (c, P, x, z, T, n, r, col, a) => { for (let i = 0; i < n; i++) { const u = frac(T * 0.16 + i / n); space.ringOn(c, P, x, z, r * (0.25 + u), rgba(col, a * (1 - u)), 2.4 * (1 - u) + 0.6, 1, 36); } };
  const camLake = shots([[190.4, [-200, 50, -3000], [0, 420, 0], 700], [196, [-300, 60, -2600], [0, 560, 0], 700], [201, [-700, 80, -2300], [0, 960, 0], 600], [207, [700, 110, -2300], [0, 1010, 0], 600], [212, [1500, 140, -2700], [100, 1250, 600], 580], [216, [700, 110, -3100], [60, 1650, 700], 560], [220, [340, 100, -3200], [30, 1700, 900], 560], [226, [160, 110, -3300], [0, 1250, 900], 560], [230, [240, 120, -3000], [0, 1000, 400], 600], [236.6, [420, 140, -2700], [0, 860, 0], 640]]);
  const wreck = T => { const st = { torn: [1, 1, 1], fall: [0, 1.25, 0], split: rise(T, C3.cut + 0.15, C3.cut + 5) }, dn = 1.5 * pow(clamp((T - C3.cut - 1) / 6.4, 0, 1), 1.8); return { at: [lerp(2600, 0, rise(T, 207, 216)), lerp(3300, 1750, rise(T, 207, 217)) + 30 * sin(T * 0.8) - 2600 * dn, 2500], turn: [0.04 * sin(T * 0.7), 0.06, 0.05 * sin(T * 0.6)], scale: 5, st }; };
  function lake(b, c, T, X, Y) {
    const P = camLake(T, 0.68), items = [], h = P.horizon, rose = lerp(-2500, -520, rise(T, 191.4, 200.4)), turnU = rise(T, 208.4, 213.4), g = rise(T, 210, 215.4), arm = rise(T, 209.4, 214), sw = pow(rise(T, C3.cut - 0.75, C3.cut + 0.3), 1.3), back = rise(T, C3.home - 0.4, 234), yaw = PI * turnU * 1 - PI * rise(T, 231, 236);
    const pose = { ...STAND, armR: mid(STAND.armR, [2.86 - 1.75 * sw, 0, -0.1], arm * (1 - back)), foreR: mid(STAND.foreR, [0.12, 0, 0], arm * (1 - back)), armL: mid(STAND.armL, [0.5 + 0.6 * sw, 0, 0.4], arm * (1 - back)), chest: [0.1 * arm * (1 - sw) * (1 - back) - 0.3 * sw * (1 - back), 0.3 * sw * (1 - back), 0], head: [0.24 * arm * (1 - sw) * (1 - back), 0, 0] };
    const place = { x: 0, y: rose + 8 * sin(T * 0.9), z: 0, yaw, scale: RS }, J = bot().solve(place, pose), N = neckAt(J), size = 4.2, hand = bot().point(J, 'handR', [-87, 205, -14]), dirY = norm(app(J.handR.R, [0, -0.5, -0.9])), GR = basisY(dirY.map(v => -v)), grand = { at: hand, R: GR, scale: 1 };
    const pts = [{ at: add(N.at, [0, 600, -200]), col: '#ffd070', power: 1.1, reach: 800 }]; if (T > 207) pts.push({ at: add(hand, dirY, 700), col: '#ffe0a0', power: 1.2 * g * (1 - back), reach: 1100 }); const B = moonLight(P, pts);
    nightSky(b, P, X, Y, T); const S = wreck(T); if (T > 206.6 && S.at[1] > -900) { ship(items, b, P, S, S.st, B); if (S.st.split < 0.5) vines(items, b, P, S, 122, B, true); for (let i = 0; i < 9; i++) { const x = -300 + i * 72, s = x < 0 ? -1 : 1, k0 = S.st.split, p = placeP({ at: S.at, R: turn(...S.turn), scale: 5 }, [x + s * k0 * 210, 118 - k0 * k0 * 150, 0]); items.push({ d: depthKey(P, p) - 380, draw: () => { const q = P.proj(p); if (!q) return; const k = P.f / q[2]; billow(b, smoke()[i % 3], q[0] + 120 * k, q[1] - 800 * k, 560 * k, 0.5, T * 0.2 + i); flames(b, q[0], q[1] + 40 * k, 300 * k, (380 + 300 * noise(i)) * k, T, { seed: i, glowing: 0.2 }); } }); } }
    robotItems(items, b, P, B, place, J); items.push({ d: depthKey(P, N.at) - 40, draw: () => { const l = []; regalia(l, b, P, B, N.at, N.R, COLS, { gild: 1, size }); l[0].draw(); const q = shoulderTop(J); stand(b, P, mossPic(0), add(q, [0, -22, -20]), 120, { tall: 0.62 }); } });
    // The blades: on the twigs, then down the arm into one sword, and after the cut away into the water like leaves.
    const flat = '#fff0c8'; if (T < 214) items.push({ d: depthKey(P, N.at) - 42, draw: () => twigs(b, P, N, size, i => T < 209.6 + (i % 33) * 0.1 + noise(i) * 0.4 + 0.3) });
    for (let i = 0; i < 132; i++) {
      const q = SLOTS()[i], root1 = antlerRoot(N, q.j, size), z = placeP(root1, q.at), Rz = basisY(app(root1.R, q.d)), v = clamp((T - 209.6 - (i % 33) * 0.1 - noise(i) * 0.4) / 2.2, 0, 1); let p = z, R = Rz, s = 1.7;
      if (v > 0) { const [gp, gs] = GRAND()[i], w = placeP(grand, gp), e = v * v * (3 - 2 * v); p = add(mid(z, w, e), [sin(i) * 260 * sin(e * PI), 330 * sin(e * PI), cos(i * 1.7) * 260 * sin(e * PI)]); R = v < 0.75 ? basisY(sub(w, z)) : basisY(dirY); s = lerp(1.7, gs, e); }
      const t1 = C3.home - 1.2 + noise(i + 3) * 2.6, f = (T - t1) / 4.4; if (f > 0) { if (f >= 1) continue; const w = placeP(grand0(), GRAND()[i][0]), a = i * 2.4; p = [w[0] + cos(a) * 900 * f + 60 * sin(T * 2 + i), w[1] + 200 * f - (w[1] + 500) * f * f, w[2] + sin(a) * 900 * f]; R = turn(T * 1.4 + i, a, 1.2 * sin(T + i)); }
      if (p[1] < -160) continue; swordItem(items, b, P, p, R, s, 3, B, { flat, a: f > 0 ? 1 - rise(f, 0.85, 1) : 1 });
    }
    if (g > 0.02 && T < C3.home + 1) five.forEach(i => { const k = [0, -1, 1, -2, 2][i], a = rise(T, 213 + i * 0.35, 214.4 + i * 0.35) * (1 - rise(T, C3.home - 1, C3.home + 0.6)); if (a > 0) { const p = placeP(grand, [k * 66, 178 - abs(k) * 16, -26]); swordItem(items, b, P, p, basisY(norm(add(dirY, app(GR, [1, 0, 0]), k * 0.75))), 1.5 * a, 0, B, { lit: i, bias: 60 }); items.push({ d: depthKey(P, p) - 90, draw: () => spot(b, P, p, 170, COL[i], 0.45 * a) }); } });
    overWater(b, P, X, Y, T, items, 1 + 2 * swell(T, 224, 6));
    if (T > 194) rings(b, P, 0, 0, T, 5, 900, '#d8f4f4', 0.5); const br = (T - 192.6) / 2.2; for (const s of sides) burst(c, P, [s * 560, 0, 0], br - s * 0.04, 420, ['#e8fffa', '#9fd8e0'], 26, s, 1.5, 14); burst(c, P, [0, 0, 0], (T - 196.4) / 2.6, 900, ['#e8fffa', '#9fd8e0'], 80, 5, 1.2, 18);
    if (T > 197 && T < 206) lay(c, () => { for (let i = 0; i < 70; i++) { const q0 = placeP(antlerRoot(N, i % 2, size), SLOTS()[i].at), u = frac(noise(i) + T * 0.5), q = P.proj([q0[0], q0[1] - 700 * u * u, q0[2]]); if (q && q0[1] - 700 * u * u > 0) line(c, [[q[0], q[1]], [q[0], q[1] - 16]], rgba('#dffaff', 0.5 * (1 - rise(T, 203, 206))), 1.8); } });
    const am = P.proj(add(N.at, [0, 620, 0])); if (am) lay(c, () => glow(c, am[0], am[1], 1200 * P.f / am[2], gold, 0.24 * (1 - g)));
    // The cut: the arc hangs in the air, then the seam of light opens.
    const k = hold(T, C3.cut - 0.3, C3.cut + 0.1, C3.cut + 0.4, C3.cut + 1.7); if (k > 0) { const n = 34, L = Array.from({ length: n }, (_, i) => { const a = lerp(2.86, 1.1, i / (n - 1) * rise(T, C3.cut - 0.75, C3.cut + 0.2)); return P.proj([-120, N.at[1] + 100 - cos(a) * 1950, sin(a) * 1950]); }).filter(Boolean).map(v => v.slice(0, 2)); lay(c, () => { if (L.length > 3) { ribbon(c, L, 74, '#ffc861', k); ribbon(c, L, 26, '#fff0c0', k); } const a = P.proj(add(S.at, [0, 900, -200])), z = P.proj(add(S.at, [0, 0, -200])); if (a && z) { line(c, [a, z], rgba('#ffc861', 0.5 * k), 40 * k); line(c, [a, z], rgba('#fff6d8', 0.95 * k), 9 * k); } }); }
    burst(c, P, add(S.at, [0, 600, -300]), (T - C3.cut - 0.1) / 2.6, 1700, ['#6a3a30', '#a8794c', '#ffce6a', '#a5253a'], 90, 7, 0.9, 60);
    for (const s of sides) for (const j of [0, 1]) { const t0 = 225.4 + j * 0.7 + (s > 0 ? 0.3 : 0), at = [s * (1300 + j * 700), 0, 2500]; burst(c, P, at, (T - t0) / 3, 2300, ['#f0fffc', '#a8dce6', '#dff6f8'], 110, s * 7 + j, 1.3, 60); const q = P.proj(at), a = hold(T, t0, t0 + 0.7, t0 + 1.4, t0 + 4); if (q && a > 0) for (let n = 0; n < 5; n++) billow(c, spray1()[n % 2], q[0] + (n - 2) * 90, q[1] - 30 - 40 * a, 90, 0.26 * a, n); }
    lay(b, () => { for (let i = 0; i < 7; i++) { c.globalAlpha = 1; } }); for (let i = 0; i < 9; i++) { const x = ((noise(i) * 2 + T * 0.012 * (1 + noise(i + 2))) % 2 - 1) * (X + 400); c.save(); c.translate(x, h + 8); c.scale(1, 0.16); billow(c, pale1()[i % 3], 0, 0, 420, 0.32); c.restore(); }
    lay(c, () => { c.fillStyle = fade(c, 0, -Y, 0, Y, '#bffcf0', '#4fb8c0'); c.globalAlpha = 0.28 * (1 - rise(T, C3.top, C3.top + 1.4)); c.fillRect(-X * 1.2, -Y * 1.2, X * 2.4, Y * 2.4); });
  }
  // Where the great sword stood when it came apart.
  const grand0 = lazy(() => { const J = bot().solve({ x: 0, y: -520, z: 0, yaw: PI, scale: RS }, { ...STAND, armR: [1.11, 0, -0.1], foreR: [0.12, 0, 0] }), dirY = norm(app(J.handR.R, [0, -0.5, -0.9])); return { at: bot().point(J, 'handR', [-87, 205, -14]), R: basisY(dirY.map(v => -v)), scale: 1 }; });

  // ---- The last shot: the firefly of the first one, a small sword in moss, and where that moss is growing. ----
  function last(b, c, T, X, Y) {
    const place = { x: 0, y: -520, z: 0, yaw: 0.12, scale: RS }, J = bot().solve(place, { ...STAND, head: [0, -0.12 * rise(T, 246, 249), 0.03] }), N = neckAt(J), sh = shoulderTop(J), foot = add(sh, [-6, 12, -14]), swS = 0.5, hilt = add(foot, [0, 176 * swS, 0]);
    const u = rise(T, 243, 250.4), d0 = [-26, 58, -215], d1 = [330, -210, -1560], P = aim(add(foot, [lerp(d0[0], d1[0], pow(u, 1.5)), lerp(d0[1], d1[1], u), lerp(d0[2], d1[2], pow(u, 1.7))]), mid(add(foot, [-22, 48, 0]), [0, 900, 0], u), 0, { f: wide() ? 720 : lerp(620, 470, u), near: 4 }), items = [], h = P.horizon;
    const land = rise(T, 238.4, 242.4), fp = add(mid(add(hilt, [130 * cos(T * 1.5), 60 + 26 * sin(T * 2.1), -60 + 70 * sin(T * 1.5)]), add(hilt, [0, 5, -1]), land), [0, 14 * sin(land * PI), 0]), B = moonLight(P, [{ at: add(fp, [4, 6, -16]), col: '#ffe08a', power: 1.25, reach: 46 }, { at: add(N.at, [0, 600, -200]), col: '#ffd070', power: 0.7, reach: 700 }]);
    nightSky(b, P, X, Y, T, -0.3); robotItems(items, b, P, B, place, J); items.push({ d: depthKey(P, N.at) - 20, draw: () => { const l = []; regalia(l, b, P, B, N.at, N.R, COLS, { gild: 1, size: 4.2 }); l[0].draw(); } });
    items.push({ d: 3, draw: () => {
      for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 56 * sqrt((i + 0.5) / 40), p = add(foot, [cos(a) * r, -10 - r * r * 0.007 + 6 * noise(i), sin(a) * r * 0.62]); stand(b, P, mossPic(i % 4), add(p, [0, -8, 0]), 44 + 22 * noise(i), { tall: 0.62 }); }
      const l = []; swordItem(l, b, P, add(foot, [0, 4, -30]), turn(0.04, 0.2, 0.08), swS, 0, B); l.forEach(q => q.draw()); for (let i = 0; i < 9; i++) { const p = add(foot, [(i - 4) * 8 + 4 * sin(i * 3), -16, -40 - 5 * (i % 2)]); stand(b, P, i % 4 === 1 ? fernPic('morning', 0, i % 3) : mossPic(i % 4), p, 26 + 9 * noise(i), { tall: 0.8, flip: i % 2 > 0 }); }
      const f = []; firefly(f, b, P, add(fp, [0, 4, -30]), land > 0.98 ? [0.5, 0, -0.7] : [-sin(T * 1.5), 0, cos(T * 1.5)], 0.42, T, B, { open: 1 - rise(T, 242, 243), power: 0.8 + 0.5 * u }); f.forEach(q => q.draw());
    } });
    overWater(b, P, X, Y, T, items, 0.7); if (u > 0.4) rings(b, P, 0, 0, T, 4, 800, '#d8f4f4', 0.35);
    if (u < 0.6) lay(b, () => { for (let i = 0; i < 26; i++) { const x = (noise(i) * 2 - 1) * X, y = (noise(i + 5) * 2 - 1) * Y; glow(b, x + 20 * sin(T * 0.4 + i), y + 14 * cos(T * 0.3 + i), 14 + 26 * noise(i + 3), i % 3 ? '#9fd8ff' : gold, 0.16 * (1 - u / 0.6)); } });
    for (let i = 0; i < 8; i++) { const x = ((noise(i) * 2 + T * 0.012) % 2 - 1) * (X + 400); if (h < Y + 60) { c.save(); c.translate(x, h + 6); c.scale(1, 0.16); billow(c, pale1()[i % 3], 0, 0, 420, 0.3 * u); c.restore(); } }
  }
  // ---- The three acts on the page. ----
  // Shots melt into each other: the last picture before a change is kept and fades off over the next one, so nothing blinks.
  const CUTS = [[C1.blades, 0.6], [C1.wake, 0.7], [ACT2, 0.8], [C2.falcon, 0.4], [C2.pass, 0.4], [C2.ape, 0.4], [C2.wolf, 0.4], [C2.deck, 0.35], [C2.cat, 0.4], [C2.lion, 0.4], [C2.curse, 0.5], [C2.water, 0.8], [C2.sink, 0.7], [ACT3, 0.9], [C3.top, 0.8], [C3.last, 0.9]], last1 = { T: -9, pic: null };
  function melt(b, c, T) {
    for (const [t0, w] of CUTS) {
      if (T < t0 && T > t0 - 0.24) { const p = last1.pic ||= document.createElement('canvas'), cv = b.canvas; if (p.width !== cv.width || p.height !== cv.height) { p.width = cv.width; p.height = cv.height; } const g = p.getContext('2d'); if (!g) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, p.width, p.height); g.drawImage(b.canvas, 0, 0); g.drawImage(c.canvas, 0, 0); last1.T = T; return; }
      if (T >= t0 && T < t0 + w && last1.pic && t0 - last1.T < 0.4 && T > last1.T) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1 - rise(T, t0, t0 + w); c.drawImage(last1.pic, 0, 0); c.restore(); }
    }
  }
  function frameAt(b, c, T, X, Y, o = {}) { vX = X; vY = Y; if (T < ACT2) act1(b, c, T, X, Y, o); else if (T < ACT3) act2(b, c, T, X, Y, o); else act3(b, c, T, X, Y); melt(b, c, T); }
  // A frame that throws is skipped, not the act; the canvases keep their scale.
  function play(sc1, ms, t0, rate, frame, end) {
    let told = false; return sc1.shoot(ms, (b, c, t) => { b.save(); c.save(); try { frame(b, c, t0 + t * rate); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Gingaman: skipped a frame', e); } return; } b.restore(); c.restore(); }, end);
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
  // Models and pictures are made before the shot that needs them, one a frame, so no cut waits.
  const READY = [() => keyArt(), () => keyMesh(), () => TREES(), () => FERNS(), () => RANK(), () => skyDawn(), () => flyMesh(), ...[0, 1, 2].map(i => () => swordMesh(i)), ...[0, 1, 2, 3].map(f => () => [0, 1, 2].forEach(s => leafPic('morning', f, s))), ...[0, 1, 2, 3].map(f => () => [0, 1, 2].forEach(s => { barkPic('morning', f, s); fernPic('morning', f, s); tuftPic('morning', f, s); })), () => [0, 1, 2, 3].forEach(i => mossPic(i)), () => treeMesh(), () => rootsMesh(), () => kneeMesh(), () => collarMesh(), () => goldLeaf(), () => [barkAntler(), giltAntler()], () => five.forEach(i => swordMesh(0, i)), ...five.map(i => () => BEASTS[i]()), () => skyDusk(), () => dusk(), ...[0, 1, 2, 3].map(f => () => [0, 1, 2].forEach(s => { leafPic('dusk', f, s); barkPic('dusk', f, s); })), () => HULL[0](), () => HULL[1](), ...[0, 1, 2].map(j => () => { mastMesh(j); for (const k of [0, 1]) for (const q of [0, 1]) sailMesh(j, k, q); }), () => [linkMesh(), anchorMesh()], () => smoke(), () => bane(), () => spray1(), ...[0, 1, 2, 3].map(f => () => [0, 1, 2].forEach(s => { leafPic('under', f, s); barkPic('under', f, s); fernPic('under', f, s); tuftPic('under', f, s); })), () => [deadHalf(), giltHalf()], () => bot(), () => [0, 1, 2].forEach(i => mossPic(i, 1)), () => [BED(), SLOTS(), GRAND(), silt(), swordMesh(3)], () => skyNight(), () => pale1(), () => [2, 3].forEach(f => [0, 1, 2].forEach(s => leafPic('night', f, s))), () => grand0()];
  let done1 = 0; const prepare = () => { if (done1 < READY.length) { const f = READY[done1++]; try { f(); } catch { /* it is made again where it is used */ } } };

  // Act 1: the key leaves the page and goes up into the leaves and comes down into the root.
  async function charge({ rotor }) {
    while (done1 < 18) prepare();
    const sc1 = theatre(), { X, Y, k } = sc1, r = rotor.getBoundingClientRect(), from = { x: (r.left + r.width / 2) / k - X, y: (r.top + r.height / 2) / k - Y, w: r.width / k }; let last;
    await play(sc1, ACT2 * 1000, 0, 1, (b, c, T) => { last = [b, c]; if (T > 1.2) prepare(); frameAt(b, c, T, X, Y, { from }); veil(b, c, T, X, Y); }).finished;
    if (last) keep(...last);
  }
  // Act 2: one ship, five beasts, the water. The part on the page waits; the collar in the picture is that part.
  function trail({ pieces, duration }) {
    const sc1 = theatre(), { X, Y } = sc1; for (const p of pieces) p.style.visibility = 'hidden'; let first = true, last;
    const job = play(sc1, duration, ACT2, (ACT3 - ACT2) * 1000 / duration, (b, c, T) => { last = [b, c]; if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); }, () => { for (const p of pieces) p.style.visibility = ''; });
    return () => { if (last) try { keep(...last); } catch { /* the stage has already gone */ } job.stop(); };
  }
  // Act 3: the lakebed, the 132 blades, the cut, the shoulder.
  async function arrive() {
    const sc1 = theatre(), { X, Y } = sc1; let first = true;
    await play(sc1, (END - ACT3) * 1000, ACT3, 1, (b, c, T) => { if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); veil(b, c, T, X, Y); }).finished;
  }
  const flight = { duration: (ACT3 - ACT2) * 1000, wake: false, trail, land: arrive };
  themes.gingaman = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
