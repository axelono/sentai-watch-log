// Liveman — What Is a Life Worth?
// ChatGPT's story (PR 208), rebuilt by Claude: eight friends build a camera drone and it keeps what three of them throw
// away. The season key sits in the drone's back; turning it starts the film, and starts it again two years later.
// The enemy is a machine that works out what everybody will do. Its answers hang in the air as glass copies, a second
// ahead of the people they copy, and it never misses, until somebody does the one thing it has no number for.
// One clock T runs through the three acts. World units: x east, y up, z north; a person is about 185 tall.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, rise, noise, line, poly, disc, fade, glow, theatre, frac, rgba, light, deep, label, space, model, rig } = root.SentaiKeyTurnKit.canvas;
  const { aim, depthKey, area, face, seg } = space;
  const { mats, lamps, lathe, ball, tube, plate, block, loft, surface, join, move, mirror, over, warp, faces, paint, shadow, spill, puff, billow, robotRig, robotLook, solidsOf, turn, beams, shine, css, vec, texture, drawing, fbm, slab, figure, mat, sheet, details } = model;
  const { sin, cos, PI, min, max, floor, hypot, abs, sqrt, exp, atan2, sign, tan } = Math;
  const { add, sub, dot, cross, norm, mix: mid, app, mul } = vec;
  const { poses, blend, cycle, idle, track } = rig;
  const white = '#ffffff', black = '#000000', sides = [-1, 1];
  const lazy = f => { let v; return () => v ||= f(); };
  const hex = q => '#' + q.slice(0, 3).map(v => (clamp(v, 0, 1) * 255 | 0).toString(16).padStart(2, '0')).join('');
  const violet = '#b46bff', cold = '#dcd2ff', glassy = '#9feaff', gold = '#ffc45c';
  // The eight, in the order they stand for the portrait. The last three are the ones who leave.
  const COL = ['#e23b32', '#e8863a', '#f2c230', '#f1e6cf', '#2f7fe6', '#8f7ad8', '#e0468e', '#6f8aa0'];
  const STAY = [0, 1, 2, 3, 4], LEAVE = [5, 6, 7], LEFT = [0, 2, 4];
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
  // The same shape blown in glass, for the machine's answers.
  const GLASS = mats.glass(glassy, { alpha: 0.3, emit: 0.34, rim: 1.3, spec: 1.4 }), glassed = new WeakMap();
  const inGlass = M => { let g = glassed.get(M); if (!g) glassed.set(M, g = { V: M.V, F: M.F.map(f => ({ v: f.v, n: f.n, N: f.N, m: GLASS, bias: f.bias })) }); return g; };
  const GLASSLOOK = Object.fromEntries(['skin', 'hair', 'jacket', 'lapel', 'shirt', 'tie', 'trousers', 'shoe', 'dark', 'cap', 'peak', 'buckle', 'pupil', 'brow', 'calm', 'nose', 'suit', 'frame', 'steel', 'red', 'cobalt', 'ivory', 'gold', 'white', 'green', 'lens', 'seam', 'specs', 'visor'].map(k => [k, GLASS]));

  // ---- When things happen. ----
  const ACT2 = 76, ACT3 = 158, END = 250;

  // ---- The academy key, modelled all round: x from its middle, y up from the tip of the blade, its front at -z. ----
  const KEYH = 545, outline = pts => pts.map(([x, y]) => [x - 120, KEYH - y]);
  const quadTo = (a, q, b, n) => Array.from({ length: n }, (_, i) => { const u = i / n; return [0, 1].map(k => (1 - u) * (1 - u) * a[k] + 2 * u * (1 - u) * q[k] + u * u * b[k]); });
  const keyArt = lazy(() => drawing(root.SentaiKeys.renderKey('liveman', 'after'), 480, 1090));
  const keyMesh = lazy(() => {
    const steel = mats.metal('#c3c8cb', { metal: 0.6 }), brass = mats.metal('#e8b440', { metal: 0.55 }), dark = mats.metal('#6d7478');
    const crest = outline([...quadTo([14, 34], [66, 34], [92, 12], 5), ...quadTo([92, 12], [120, 28], [148, 12], 5), ...quadTo([148, 12], [174, 34], [226, 34], 5), [226, 34], ...quadTo([226, 132], [226, 206], [120, 256], 9), ...quadTo([120, 256], [14, 206], [14, 132], 9), [14, 132]]).reverse();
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
  // ---- The eight. One jacket colour each over the academy's navy, and hair and glasses of their own. ----
  const HAIR = ['#2a1a14', '#7a3a1c', '#1d1b22', '#3b2417', '#46301e', '#14141c', '#a83224', '#5a4630'], SKIN = ['#e9b48c', '#dca27a', '#b97a52', '#efc3a0', '#c98d63', '#efc5a4', '#f0c09c', '#c08560'];
  const TALL = [1, 0.97, 1.05, 0.95, 1.02, 1, 0.98, 1.08], BUILD = [1, 0.96, 1.05, 0.9, 1.06, 0.94, 0.9, 1.08];
  const spike = (x, y, z, rx, rz, l, w = 3.4) => move(tube([[0, 0, 0], [0, l * 0.55, 0.6], [0, l, 2]], u => w * (1 - u) + 0.2, 5, 'hair'), { at: [x, y, z], turn: [rx, 0, rz] });
  const rims = () => join(...sides.map(s => move(tube(Array.from({ length: 12 }, (_, i) => [cos(i * tau / 12) * 3.6, sin(i * tau / 12) * 3.3, 0]), 0.55, 4, 'specs', { closed: true }), { at: [s * 4.2, 13.2, -11] })), move(block(2, 0.8, 0.8, 'specs', { bevel: 0.2 }), { at: [0, 13.4, -11] }), ...sides.map(s => move(block(0.7, 0.8, 11, 'specs', { bevel: 0.2 }), { at: [s * 8.6, 13.4, -5.6] })));
  const tail = (l, w = 3.6) => tube([[0, 20, 9], [0, 22, 14], [0, 16, 18.5], [1, 6, 18], [0, 6 - l, 13]], u => w * (0.55 + sin(u * PI) * 0.8) * (1 - u * 0.55), 7, 'hair');
  const longHair = l => loft([{ y: 18, rx: 10.2, rz: 5, z: 6 }, { y: 6, rx: 11.6, rz: 4.6, z: 7 }, { y: -6, rx: 11.4, rz: 4.2, z: 8 }, { y: -l, rx: 7, rz: 2.4, z: 9 }].map(q => ({ e: 2.2, x: 0, ...q })).reverse()).mesh(12, 5, 'hair');
  const fringe = (...xs) => join(...xs.map((x, i) => move(tube([[0, 0, 0], [0, -2.8, -1.4], [x * 0.12, -5.4, -1.5]], u => 3 * (1 - u) + 0.4, 5, 'hair'), { at: [x, 22.6, -8.4 + abs(x) * 0.25] })));
  const HEADS = [
    () => join(spike(0, 24, 2, 0.5, 0, 9), spike(-5, 24, 0, 0.1, 0.5, 8), spike(5, 24, 0, 0.1, -0.5, 9), spike(-8, 19, 4, 0.4, 0.9, 8), spike(8, 19, 4, 0.4, -0.9, 8), spike(0, 23, -6, -0.7, 0.2, 7), fringe(-5, 0, 5)),
    () => join(rims(), ...[[-6, 24], [0, 26.4], [6, 24], [-9, 18], [9, 18], [-3, 25], [3.4, 25.4]].map(([x, y], i) => move(ball(4.6, 'hair', 7, 5), { at: [x, y, (i % 3 - 1) * 5 - 1] }))),
    () => join(fringe(-6, -2, 3), ...sides.map(s => move(block(2.4, 8, 4, 'hair', { bevel: 0.8 }), { at: [s * 8.9, 6, -1] })), over(move(tube(Array.from({ length: 14 }, (_, i) => [cos(i * tau / 14) * 10.4, 0, sin(i * tau / 14) * 11.7 + 0.4]), 1.5, 5, 'accent', { closed: true }), { at: [0, 18.6, 0], turn: [0.1, 0, 0] }), 6)),
    () => join(move(tail(20, 4.6), { turn: [0, 1.1, 0] }), fringe(-7, -4, 3, 6), ...sides.map(s => move(tube([[s * 9, 19, -3], [s * 10.2, 9, -4.6], [s * 9.2, 0, -4]], u => 2.7 * (1 - u * 0.6), 6, 'hair'))), move(ball(3.4, 'accent', 8, 5), { at: [10, 21.4, 5] })),
    () => join(...[-7, -2.4, 2.4, 7].map(x => spike(x, 22, -5 + abs(x) * 0.5, -0.9, -x * 0.05, 6.4, 3.8))),
    () => join(rims(), fringe(-7, -4, 0, 4, 7), ...sides.map(s => move(block(3, 12, 8, 'hair', { bevel: 1 }), { at: [s * 8.8, 5, 1] }))),
    () => join(longHair(24), fringe(-7, -3, 4), ...sides.map(s => move(tube([[s * 9, 19, -4], [s * 10.6, 8, -5], [s * 9.6, -6, -4]], u => 2.8 * (1 - u * 0.6), 6, 'hair')))),
    () => join(spike(-4, 25, -2, -0.4, 0.3, 6), spike(2, 26, -2, -0.4, -0.2, 7), spike(7, 23, 0, -0.1, -0.7, 6), fringe(4, 7))
  ];
  const HEM = lazy(() => over(loft([{ y: 3, rx: 16.6, rz: 11.6 }, { y: 12, rx: 15.6, rz: 11 }, { y: 20, rx: 15, rz: 10.6 }].map(q => ({ z: 0, e: 2.6, x: 0, ...q }))).mesh(14, 2, 'jacket', { caps: false }), 5));
  // A plain, soft face: two dark round eyes with one point of light, raised brows, a small nose and a closed mouth. No
  // whites and no teeth, which stare on a face this simple. They blink: the eyes go and the lids show.
  // Each feature is one flat piece on the skin, so it still shows when the face is small.
  const flat = M => ({ ...M, F: M.F.slice(0, 1) }); // its front alone
  const oval = (rx, ry, m, n = 12) => flat(plate(Array.from({ length: n }, (_, i) => [-cos(i * tau / n) * rx, -sin(i * tau / n) * ry]), 0.3, m));
  const bow = (w, y0, y1, r, m) => { const P1 = Array.from({ length: 9 }, (_, i) => { const a = i / 4 - 1; return [a * w, lerp(y1, y0, a * a), r * (0.35 + 0.65 * sqrt(1 - a * a))]; }); return flat(plate([...P1.map(([x, y, q]) => [x, y - q]), ...P1.map(([x, y, q]) => [x, y + q]).reverse()], 0.3, m)); };
  const FACE = lazy(() => join(
    ...sides.flatMap(s => { const on = (M, x, y, z, bias) => over(move(M, { at: [s * x, y, z], turn: [0, s * -0.3, 0] }), bias); return [on(oval(1.35, 1.85, 'pupil'), 3.5, 12.2, -10.2, 6), over(move(oval(0.5, 0.55, 'glint', 8), { at: [s * 3.5 - 0.45, 12.95, -10.6] }), 9), on(bow(1.7, 0.5, -0.5, 0.42, 'lid'), 3.5, 11.9, -10.3, 6), on(bow(1.9, -0.4, 0.5, 0.5, 'brow'), 3.6, 15.7, -10.3, 5), on(oval(1.5, 0.9, 'blush'), 5.5, 8.9, -8.7, 3)]; }),
    over(move(bow(1, 0.4, -0.4, 0.4, 'nose'), { at: [0, 9.3, -10.6] }), 5),
    over(move(bow(2.7, 0.8, -0.8, 0.46, 'smile'), { at: [0, 6.1, -10], turn: [0.1, 0, 0] }), 5), over(move(bow(1.7, 0.1, -0.1, 0.42, 'calm'), { at: [0, 5.8, -9.9], turn: [0.1, 0, 0] }), 5)));
  const INK = mats.matte('#231a18', { spec: 0, rim: 0 }), LIPS = SKIN.map(q => tint(q, '#7a2a24', 0.55)), BLUSH = SKIN.map(q => tint(q, '#e8604c', 0.24));
  const coatOf = (i, o = {}) => ({ skin: SKIN[i], hair: HAIR[i], jacket: COL[i], shirt: '#f4f1ea', tie: '#1d2f57', trousers: '#26345a', shoe: '#1b1d26', specs: mats.metal('#2a2d38'), pupil: INK, glint: mats.paint('#ffffff', { emit: 0.5 }), brow: HAIR[i], calm: LIPS[i], nose: tint(SKIN[i], '#8a3a24', 0.3), accent: i === 2 ? COL[2] : i === 3 ? '#e0563c' : '#e0b445', ...o });
  const KIDS = lazy(() => HEADS.map((h, i) => figure('person', { look: coatOf(i), tall: TALL[i], build: BUILD[i], drop: ['cap', 'face'], add: { head: join(h(), FACE()), hips: HEM() } })));
  const GLAD = lazy(() => COL.map((_, i) => coatOf(i, { smile: tint(SKIN[i], '#5e1c18', 0.72), calm: undefined, blush: BLUSH[i] })));
  const JACKET1 = lazy(() => coatOf(1, { jacket: COL[6] })), SHIRT6 = lazy(() => coatOf(6, { jacket: '#efe9dc', lapel: '#e2dac8' }));
  const glad = (k, i) => ({ ...k, smile: GLAD()[i].smile, calm: undefined, blush: BLUSH[i] }), GLAD1 = lazy(() => glad(JACKET1(), 1)), GLAD6 = lazy(() => glad(SHIRT6(), 6));
  // The black coats of the three who left, with a cold visor and a violet line down the front.
  const DARKS = lazy(() => LEAVE.map(i => ({ ...coatOf(i, { jacket: '#15121f', lapel: '#2c2342', shirt: '#0d0b14', tie: mats.glow(violet, { emit: 0.9 }), trousers: '#100e18', shoe: '#0a0910', buckle: mats.glow(violet) }) })));
  const VISOR = lazy(() => move(surface((u, v) => { const a = (u - 0.5) * 2.5; return [-sin(a) * 9.6, 10.8 + v * 5.2, -cos(a) * 11.6]; }, 8, 2, mats.metal('#c9b8ff', { emit: 0.5 }), { more: { bias: 6 } }), {}));
  const DARKKIDS = lazy(() => LEAVE.map((i, k) => figure('person', { look: DARKS()[k], tall: TALL[i], build: BUILD[i], drop: ['cap', 'face'], add: { head: join(HEADS[i](), FACE(), VISOR()), chest: join(...sides.map(s => move(block(12, 5, 15, 'dark', { bevel: 1.6 }), { at: [s * 19, 38, 0], turn: [0, 0, -s * 0.22] }))), hips: loft([{ y: -34, rx: 20, rz: 15, z: 1 }, { y: -10, rx: 17.4, rz: 12.6, z: 0 }, { y: 6, rx: 15.4, rz: 10.8, z: 0 }].map(q => ({ e: 2.6, x: 0, ...q }))).mesh(14, 4, 'jacket') } })));
  // One of the eight as an item: who, where, pose, and o: { look, dark, glass (0-1), L, alpha }.
  const COATS = lazy(() => COL.map((_, i) => coatOf(i))), shut = new Map(), blinkOf = k => { if (!shut.has(k)) shut.set(k, { ...k, pupil: undefined, glint: undefined, lid: INK }); return shut.get(k); };
  function kid(items, c, P, i, place, pose, t, L, o = {}) {
    if (!o.dark && !o.glass) { const k = o.look || COATS()[i]; o = { ...o, look: frac(t * 0.23 + i * 0.37) < 0.034 ? blinkOf(k) : k }; }
    const F = o.dark ? DARKKIDS()[i - 5] : KIDS()[i], v = P.view([place.x, (place.y || 0) + 90 * (place.scale || 1), place.z]); if (v[2] < 12) return null; const p = { scale: 1, yaw: 0, y: 0, ...place };
    if (o.glass) { items.push({ d: hypot(...v) + (o.bias || 0), draw: () => { const q = P.screen(v); lay(c, () => glow(c, q[0], q[1], 150 * p.scale * P.f / v[2], glassy, 0.22 * o.glass)); F.draw(c, P, p, pose, t, { L, look: GLASSLOOK, alpha: o.glass }); } }); return null; }
    items.push({ d: hypot(...v) + (o.bias || 0), draw: () => F.draw(c, P, p, pose, t, { L, look: o.look, alpha: o.alpha }) }); return F;
  }
  const kidShadow = (c, P, i, place, pose, L, o = {}) => { try { KIDS()[i].shadow(c, P, { scale: 1, yaw: 0, y: 0, ...place }, pose, L, { a: 0.34, rays: 3, level: place.y || 0, ...o }); } catch { /* a sun below the floor throws none */ } };

  // ---- The drone. Its lens looks along -z; the key goes into its back. Eight studs round the lens, one per builder. ----
  const droneMesh = lazy(() => {
    const shell = mats.paint('#ef7d2c', { spec: 0.7 }), cream = mats.paint('#f3ead6'), dark = mats.plastic('#23262f'), steel = mats.metal('#aeb6bd'), tealM = mats.paint('#2c8f9c'), tz = (M, z) => move(M, { at: [0, 0, z], turn: [-PI / 2, 0, 0] });
    const hull = warp(ball(25, shell, 20, 12), (x, y, z) => [x * 1.02, y * 0.74, z * 0.92]);
    const belt = over(tube(Array.from({ length: 28 }, (_, i) => [cos(i * tau / 28) * 25.6, 0, sin(i * tau / 28) * 23]), 1.9, 6, cream, { closed: true }), 4);
    const lens = tz(lathe([[14.4, 0], [15.4, 2], [15.4, 8], [13.4, 10], [12, 9], [11.4, 5], [0, 5]], 26, dark), -19), ringM = over(tz(lathe([[12.4, 9.4], [14, 9.8], [14.8, 8.6]], 26, steel), -19), 4);
    const studs = COL.map((col, i) => { const a = i * tau / 8 + PI / 8; return over(move(ball(1.7, mats.paint(col, { emit: 0.25 }), 7, 5), { at: [cos(a) * 14.6, sin(a) * 14.6, -26.4] }), 8); });
    const arms = sides.flatMap(sx => sides.map(sz => join(tube([[sx * 16, 6, sz * 10], [sx * 30, 11, sz * 19], [sx * 37, 12, sz * 24]], 2.3, 7, cream), move(lathe([[0, 0], [4, 0], [4.4, 2], [4, 7], [2, 9], [0, 9]], 12, dark), { at: [sx * 37, 10, sz * 24] }))));
    const feet = sides.map(s => join(tube([[s * 10, -14, -8], [s * 15, -23, -10], [s * 15, -24, 10], [s * 10, -14, 8]], 1.5, 6, steel)));
    const patch1 = over(move(block(11, 7, 1, tealM, { bevel: 0.4 }), { at: [15, 11.6, -9], turn: [0.5, 0.9, 0] }), 5), slot = join(tz(lathe([[10, 0], [10.6, 2.4], [8.6, 3.4], [7, 2.6], [0, 2.6]], 20, steel), 24).F ? move(lathe([[0, 3], [7, 3], [8.6, 3.6], [10.6, 2.4], [10.6, 0]].reverse(), 20, steel), { at: [0, 0, 20], turn: [PI / 2, 0, 0] }) : null, over(move(oval(2.8, 2.8, mats.matte('#0a0b10')), { at: [0, 0, 23.4], turn: [0, PI, 0] }), 9));
    return join(hull, belt, lens, ringM, ...studs, ...arms, ...feet, patch1, slot);
  });
  const lensGlass = lazy(() => move(warp(ball(11.6, mats.metal('#18324e', { spec: 2.2, gloss: 80, metal: 0.6, rim: 0.7 }), 16, 10), (x, y, z) => [x, y, z * 0.42]), { at: [0, 0, -23.4] }));
  const SUNK = 140, KEYSEAT = 0.062; // the key's size against the drone's
  // Draws only what is outside the drone's back, so the blade really goes in.
  function outside(c, P, pl, draw) {
    const A = P.proj(placeP(pl, [0, 0, 24])), E = P.proj(placeP(pl, [0, 0, 60])); if (!A || !E) return draw(); const dx = E[0] - A[0], dy = E[1] - A[1], l = hypot(dx, dy); if (l < 1) return draw(); const u = dx / l * 3000, v = dy / l * 3000;
    c.save(); c.beginPath(); c.moveTo(A[0] - v, A[1] + u); c.lineTo(A[0] - v + u, A[1] + u + v); c.lineTo(A[0] + v + u, A[1] - u + v); c.lineTo(A[0] + v, A[1] - u); c.closePath(); c.clip(); try { draw(); } finally { c.restore(); }
  }
  // o: { spin (rotors 0-1), on (its light 0-1), key (0 out - 1 seated, null none), twist }
  function drone(items, c, P, place, t, B, o = {}) {
    const { spin = 1, on = 1, key = 1, twist = 1 } = o, s = place.scale || 1, d = depthKey(P, place.at) - (o.bias || 0), pl = { ...place, R: place.R || turn(...(place.turn || [0, 0, 0])) };
    items.push({ d, draw: () => {
      const backSide = dot(app(pl.R, [0, 0, 1]), norm(sub(P.pos, pl.at))) > 0.5, putKey = () => { if (key == null) return; const R = mul(pl.R, mul(turn(0, 0, -PI / 2 * twist), turn(PI / 2, 0, 0))); drawKey(c, P, { at: placeP(pl, [0, 0, 22 - SUNK * KEYSEAT * key + (1 - key) * 60]), R, s: KEYSEAT * s }, B); };
      if (!backSide) putKey();
      paint([...faces(c, P, droneMesh(), pl, null, { beams: B }), ...faces(c, P, lensGlass(), pl, null, { beams: B })]);
      for (const sx of sides) for (const sz of sides) rotor(c, P, placeP(pl, [sx * 37, 20, sz * 24]), app(pl.R, [0, 1, 0]), 21 * s, t * 23 * sx * sz + sz, spin);
      if (on > 0) lay(c, () => { spot(c, P, placeP(pl, [0, 0, -30]), 26 * s, '#7fe8ff', 0.5 * on); spot(c, P, placeP(pl, [-9, 13, -20]), 9 * s, '#ff4a3c', 0.9 * on); });
      if (backSide) outside(c, P, pl, putKey);
    } });
  }
  function rotor(c, P, at, up, r, a, spin) {
    const x = norm(cross(up, abs(up[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0])), z = cross(up, x), at2 = (k, q) => add(add(at, x, cos(q) * r * k), z, sin(q) * r * k);
    if (spin > 0.15) face(c, P, Array.from({ length: 22 }, (_, i) => at2(1, i * tau / 22)), rgba('#e8f4ff', 0.16 * spin), rgba('#ffffff', 0.4 * spin), 1);
    for (let k = 0; k < 2; k++) { const q = a + k * PI; face(c, P, [at2(0.12, q - 0.6), at2(1, q - 0.1), at2(1, q + 0.09), at2(0.12, q + 0.6)], rgba('#f3ead6', lerp(0.95, 0.45, spin))); }
  }

  // ---- The three machines they built. Each is parts on joints; the same shapes, small, stand on the students' bench. ----
  const RED = '#d6322b', BLUE = '#2a72d8', AMB = '#f0b020';
  const alongZ = M => move(M, { turn: [-PI / 2, 0, 0] }); // built up the y axis, laid along -z (its belly was -z, now it is down)
  const sc = (y, rx, rz, z = 0, e = 2.3) => ({ y, rx, rz, z, e, x: 0 });
  const badge = (r, col) => join(lathe([[r, 0], [r * 1.05, 1.4], [r * 0.8, 2.6], [0, 2.6]], 18, mats.metal('#d9b04a')), move(lathe([[r * 0.72, 0], [r * 0.66, 1.2], [0, 1.2]], 16, mats.paint(col, { emit: 0.2 })), { at: [0, 2.4, 0] }));
  const falconParts = lazy(() => {
    const red = mats.paint(RED, { spec: 0.8, metal: 0.15 }), ivory = mats.paint('#f2ede0'), steel = mats.metal('#8d969f'), dark = mats.metal('#343a46'), au = mats.metal('#f0b83a'), eye = mats.glow('#fff0a0'), R2 = mats.paint('#8f1a20', { spec: 0.6 });
    const body = join(alongZ(loft([sc(-150, 20, 14), sc(-110, 36, 24), sc(-30, 46, 32), sc(50, 36, 30), sc(98, 24, 24, 4), sc(120, 20, 20, 6)]).mesh(16, 10, red)), alongZ(loft([sc(-40, 34, 10, -22), sc(40, 28, 10, -20), sc(110, 14, 8, -8)]).mesh(12, 4, ivory)),
      ...sides.map(s => move(alongZ(lathe([[9, -60], [15, -50], [17, 0], [14, 34], [9, 38], [0, 34]], 14, steel)), { at: [s * 40, 8, 92] })), over(move(badge(13, RED), { at: [0, 30, 14] }), 6), move(plate([[0, 0], [54, 0], [70, 46], [44, 50]], 5, red, { bevel: 1.2 }), { at: [2.5, 22, 80], turn: [0, -PI / 2, 0] }));
    const head = join(alongZ(loft([sc(-24, 20, 20), sc(0, 25, 25, 2), sc(24, 23, 23, 2), sc(44, 14, 15, -1)]).mesh(16, 8, ivory)), alongZ(loft([sc(-18, 21, 12, 17), sc(4, 24, 12, 18), sc(26, 19, 9, 17), sc(38, 9, 5, 13)]).mesh(12, 5, red)), alongZ(loft([sc(34, 13, 14, 0), sc(52, 9, 10, -2), sc(68, 4, 6, -9), sc(74, 1, 2, -14)]).mesh(10, 5, au)),
      ...sides.map(s => over(move(ball(5, eye, 9, 6), { at: [s * 20, 9, -20], scale: [0.6, 0.8, 1.2] }), 7)), ...sides.map(s => over(move(block(3, 5, 26, dark, { bevel: 1 }), { at: [s * 22, 15, -18], turn: [0.24, s * 0.12, 0] }), 8)));
    // A wing in two joints: arm and hand, with swept feathers cut in plate.
    const feathers = (n, l0, l1, w, m) => join(...Array.from({ length: n }, (_, i) => { const u = i / (n - 1), l = lerp(l0, l1, u), x = u * w; return move(plate([[0, 0], [w / n * 1.25, 0], [w / n * 1.1 + l * 0.22, -l], [l * 0.24, -l * 0.9]], 3.4, m, { bevel: 0.8 }), { at: [x, 0, 0] }); }));
    const flat = M => move(M, { turn: [PI / 2, 0, 0] }); // y back to z: a feather's length runs toward the tail
    const inner = join(flat(move(feathers(6, 74, 98, 120, red), {})), move(plate([[0, -8], [128, -16], [130, 10], [0, 22]], 11, ivory, { bevel: 3 }), { at: [0, 5, 0], turn: [PI / 2, 0, 0] }), over(move(block(70, 3, 5, au, { bevel: 1 }), { at: [62, 11, -2] }), 4));
    const outer = join(flat(move(feathers(7, 104, 44, 170, R2), {})), move(plate([[0, -14], [150, 10], [186, 40], [120, 24], [0, 16]], 8, red, { bevel: 2.4 }), { at: [0, 4, 0], turn: [PI / 2, 0, 0] }));
    const tailF = join(...[-1, 0, 1].map(k => move(flat(plate([[-13, 0], [13, 0], [18, -78], [0, -92], [-18, -78]], 4, k ? red : ivory, { bevel: 1 })), { at: [k * 15, k ? 0 : 4, 0], turn: [0, k * -0.24, 0] })));
    const claw = join(tube([[0, 0, 0], [0, -22, 4], [0, -40, -4]], 6, 8, steel), ...[-1, 0, 1].map(k => tube([[0, -38, -4], [k * 9, -48, -16], [k * 13, -60, -16]], u => 4.4 * (1 - u) + 0.6, 6, au)), tube([[0, -38, 0], [0, -48, 12], [0, -58, 12]], u => 4.4 * (1 - u) + 0.6, 6, au));
    return { body, head, innerL: inner, outerL: outer, innerR: mirror(inner), outerR: mirror(outer), tail: tailF, claw };
  });
  // Every machine answers with its parts in the world: [mesh, place]. flap, look: how it moves now.
  function falconAt(p, t, o = {}) {
    const F = falconParts(), beat = (o.flap ?? 0.35) * sin(t * (o.rate || 5)), fold = o.fold || 0, out = [[F.body, within(p, [0, 0, 0])], [F.head, within(p, [0, 10, -132], [o.nod || 0, o.look || 0, 0])], [F.tail, within(p, [0, 4, 148], [0.1 + 0.1 * sin(t * 2.1), 0, 0])]];
    for (const s of sides) { const k = s > 0 ? 'L' : 'R', arm = within(p, [s * 34, 14, -30], [0, s * fold * 1.1, s * (0.14 + beat)]), hand = within(arm, [s * 128, 5, 0], [0, s * (0.25 + fold * 1.1), s * (beat * 1.2 - 0.1)]); out.push([F['inner' + k], arm], [F['outer' + k], hand]); }
    for (const s of sides) out.push([F.claw, within(p, [s * 18, -20, 26], [o.grab ? -0.5 : 0.9, 0, 0])]);
    return out;
  }
  const lionParts = lazy(() => {
    const y1 = mats.paint(AMB, { spec: 0.7, metal: 0.15 }), y2 = mats.paint('#c97a14', { spec: 0.6 }), ivory = mats.paint('#f2ede0'), steel = mats.metal('#8d969f'), dark = mats.metal('#2f3440'), eye = mats.glow('#8ff4ff'), br = mats.paint('#7a2e18', { spec: 0.5 });
    const chest = join(alongZ(loft([sc(-46, 40, 42, 0, 2.6), sc(0, 48, 52, 0, 2.6), sc(40, 44, 50, 4, 2.6), sc(58, 30, 36, 8)]).mesh(16, 7, y1)), over(move(badge(14, AMB), { at: [0, 0, 0], turn: [0, 0, -PI / 2] }), 5), ...sides.map(s => over(move(badge(13, AMB), { at: [s * 47, 8, -6], turn: [0, 0, s * -PI / 2] }), 6)), move(block(62, 14, 70, ivory, { bevel: 4 }), { at: [0, -56, -6] }), move(block(30, 10, 80, y2, { bevel: 3 }), { at: [0, 46, 0] }));
    const rear = join(alongZ(loft([sc(-58, 22, 28), sc(-36, 38, 42, 0, 2.6), sc(10, 40, 40, 0, 2.6), sc(52, 32, 34, 0, 2.6)]).mesh(16, 7, y1)), move(block(24, 9, 70, y2, { bevel: 3 }), { at: [0, 34, 0] }));
    const thigh = join(lathe([[0, -70], [15, -68], [17, -44], [25, -14], [24, 14], [12, 24], [0, 24]], 14, y1), over(move(lathe([[14, 0], [13, 4], [0, 5]], 14, steel), { at: [23, 2, 0], turn: [0, 0, -PI / 2] }), 5), over(move(lathe([[14, 0], [13, 4], [0, 5]], 14, steel), { at: [-23, 2, 0], turn: [0, 0, PI / 2] }), 5));
    const shin = join(lathe([[0, -62], [12, -60], [13, -30], [16, 0], [12, 10], [0, 10]], 12, ivory), move(block(26, 14, 14, y2, { bevel: 3 }), { at: [0, -16, -12] }));
    const paw = join(move(block(36, 18, 48, y1, { bevel: 6 }), { at: [0, -16, -8] }), ...[-1, 0, 1].map(k => move(tube([[0, 0, 0], [0, -2, -10], [0, -9, -15]], u => 3.8 * (1 - u) + 0.4, 6, steel), { at: [k * 11, -5, -30] })));
    const mane = join(...Array.from({ length: 15 }, (_, i) => { const a = i * tau / 15, r = 46 + (i % 2) * 9; return move(plate([[-13, 0], [13, 0], [5, 40], [-5, 40]], 9, i % 2 ? br : y2, { bevel: 2.4 }), { at: [sin(a) * r * 0.66, cos(a) * r * 0.66, 8 + (i % 2) * 9], turn: [0, 0, -a] }); }), move(alongZ(lathe([[0, -20], [42, -16], [44, 4], [30, 14]], 16, br)), {}));
    const head = join(alongZ(loft([sc(-16, 32, 32), sc(10, 32, 33, 0, 2.6), sc(28, 27, 27, 0, 2.6), sc(38, 21, 18, -5, 2.6), sc(60, 17, 12, -8, 2.6), sc(66, 12, 7, -8)]).mesh(16, 9, y1)), over(move(block(17, 9, 7, dark, { bevel: 2.4 }), { at: [0, 0, -66] }), 6), move(block(12, 10, 46, ivory, { bevel: 3 }), { at: [0, 13, -36], turn: [-0.3, 0, 0] }),
      ...sides.flatMap(s => [over(move(block(13, 6, 5, eye, { bevel: 1.4 }), { at: [s * 16, 13, -29], turn: [0, s * 0.45, s * 0.3] }), 9), over(move(block(20, 5, 9, y2, { bevel: 1.6 }), { at: [s * 17, 20, -26], turn: [0, s * 0.45, s * 0.3] }), 9), move(lathe([[0, 0], [11, 0], [9, 12], [0, 15]], 10, y1), { at: [s * 25, 27, -2], turn: [0, 0, s * -0.5] }), ...[0, 1].map(k => move(tube([[0, 0, 0], [0, -11, 0]], u => 3 * (1 - u) + 0.3, 6, ivory), { at: [s * (6 + k * 6), -14, -58 + k * 8] }))]));
    const jaw = join(alongZ(loft([sc(-4, 22, 9, 0, 2.6), sc(24, 17, 8, 0, 2.6), sc(40, 11, 5, 1)]).mesh(12, 5, ivory)), ...sides.map(s => move(tube([[0, 0, 0], [0, 10, 0]], u => 2.8 * (1 - u) + 0.3, 6, ivory), { at: [s * 8, 4, -32] })));
    const tuft = move(ball(13, br, 9, 6), { scale: [1, 1, 1.7] });
    return { chest, rear, thigh, shin, paw, mane, head, jaw, tuft, tailM: y1, steel };
  });
  function lionAt(p, ph, o = {}) { // ph: gallop phase in turns; o.stand 0-1 stills the legs; o.open the jaw
    const F = lionParts(), st = o.stand || 0, go = 1 - st, wave = sin(ph * tau), out = [], bob = abs(sin(ph * PI + 0.4)) * 18 * go, bend = wave * 0.16 * go, rootP = within(p, [0, 150 + bob - (o.low || 0), 0], [(o.pitch || 0) + 0.07 * wave * go, 0, o.roll || 0]);
    const front = within(rootP, [0, 0, -62], [bend, 0, 0]), back = within(rootP, [0, -2, 62], [-bend, 0, 0]); out.push([F.chest, front], [F.rear, back]);
    const leg = (hip, x, y, z, off, fore) => { const q = (ph + off) * tau, a = sin(q) * 0.85 * go + (fore ? 0.05 : -0.1) * st, lift = max(0, cos(q)) * go; const th = within(hip, [x, y, z], [a + (o.crouch || 0) * (fore ? 0.9 : -0.6), 0, 0]), sh = within(th, [0, -64, 0], [(fore ? -1 : 1) * (0.2 * st + 1.1 * lift) - (o.crouch || 0) * (fore ? 1.7 : -1.5), 0, 0]), pw = within(sh, [0, -56, 0], [-a * 0.4 + (fore ? 0.7 : -0.8) * lift - 0.05, 0, 0]); out.push([F.thigh, th], [F.shin, sh], [F.paw, pw]); };
    leg(front, 40, -22, -12, 0, true); leg(front, -40, -22, -12, 0.13, true); leg(back, 34, -16, 16, 0.52, false); leg(back, -34, -16, 16, 0.64, false);
    const hd = within(front, [0, 34, -58], [(o.nod || 0) - bend, o.look || 0, 0]); out.push([F.mane, within(hd, [0, 6, 4])], [F.head, within(hd, [0, 6, -14])], [F.jaw, within(hd, [0, -14, -36], [-(o.open || 0) * 0.6, 0, 0])]);
    let q = within(back, [0, 18, 52], [-0.7, 0, 0]); for (let i = 0; i < 5; i++) { out.push([tailBit(), q]); q = within(q, [0, 0, 30], [0.24 + 0.1 * sin(ph * tau + i), 0.16 * sin(ph * 3 + i * 0.8), 0]); } out.push([F.tuft, q]);
    out.jaws = placeP(hd, [0, -16, -88]); out.mouth = hd; return out;
  }
  const tailBit = lazy(() => alongZ(move(lathe([[0, -32], [6.4, -30], [7.4, -4], [0, 0]], 9, lionParts().tailM), {})));
  const dolphinParts = lazy(() => {
    const b1 = mats.paint(BLUE, { spec: 0.95, gloss: 50, metal: 0.18 }), b2 = mats.paint('#174a9c', { spec: 0.8 }), ivory = mats.paint('#eef3f6', { spec: 0.7 }), steel = mats.metal('#8d969f'), eye = mats.glow('#fff0a0');
    const S = [sc(-170, 9, 13), sc(-140, 13, 20), sc(-90, 27, 34), sc(-20, 42, 47), sc(40, 46, 48), sc(88, 38, 39), sc(118, 28, 29, -2), sc(132, 16, 14, -8), sc(158, 13, 9, -10), sc(172, 6, 5, -9)];
    const skin = alongZ(loft(S).mesh(20, 18, b1)), belly = over(alongZ(loft(S.slice(1, 9).map(q => ({ ...q, rx: q.rx * 0.8, rz: q.rz * 0.5, z: q.z - q.rz * 0.56 }))).mesh(14, 10, ivory)), 30), seam = [-104, 34].map(z => tube(Array.from({ length: 22 }, (_, i) => { const k = z < 0 ? 0.76 : 1; return [cos(i * tau / 22) * 47 * k, sin(i * tau / 22) * 49 * k, z + 8]; }), 2.4, 5, steel, { closed: true }));
    const fin = move(plate([[0, 0], [70, 0], [92, 56], [62, 44], [30, 26]], 9, b2, { bevel: 2.6 }), { at: [4.5, 42, -20], turn: [0, -PI / 2, 0] }), trims = sides.flatMap(s => [over(move(ball(5, eye, 9, 6), { at: [s * 31, 4, -98], scale: [0.6, 1, 1.3] }), 8), over(move(badge(14, BLUE), { at: [s * 45, 10, -8], turn: [0, 0, s * -PI / 2] }), 7), move(plate([[0, 0], [30, 0], [70, -62], [44, -56]], 8, b2, { bevel: 2.4 }), { at: [s * 34 + 4, -16, -58], turn: [0.5, -PI / 2 - s * 0.9 + (s < 0 ? 0 : 0), 0] })]);
    const fluke = join(...sides.map(s => { const pts = [[0, 0], [22, 16], [88, 52], [64, 8], [0, -20]].map(([x, y]) => [x * s, y]); return move(plate(s > 0 ? pts.reverse() : pts, 8, b2, { bevel: 2.4, fan: true }), { at: [0, 4, 176], turn: [PI / 2, 0, 0] }); }));
    return join(skin, belly, ...seam, fin, ...trims, fluke);
  });
  function dolphinAt(p, t, o = {}) { // its back arches: every point is bent along the body
    const a = (o.arch ?? 0.5), f = (z, y) => { const u = (z + 20) / 170; return [y * 1 + -a * 46 * u * u + sin(t * (o.rate || 6) - u * 2) * 20 * max(0, u) ** 2, z]; };
    return [[warp(dolphinParts(), (x, y, z) => { const [yy, zz] = f(z, y); return [x, yy, zz]; }), p]];
  }
  const machine3 = (items, c, P, list, B, o = {}) => { if (!list.length) return; const d = depthKey(P, o.from || list[0][1].at) - (o.bias || 0); items.push({ d, draw: () => paint(list.flatMap(([M, pl]) => faces(c, P, o.glass ? inGlass(M) : M, pl, null, { beams: B, alpha: o.glass ? o.glass : o.alpha }))) }); };

  // ---- The machine that counts: three toothed rings turning about each other round a black crystal. ----
  const engineParts = lazy(() => {
    const hull = mats.metal('#4a4463', { metal: 0.6 }), dark = mats.metal('#221d33'), lamp = mats.glow(violet, { emit: 1 }), pale = mats.metal('#b9b2cf');
    const ringOf = (r, w, n, k) => join(tube(Array.from({ length: 48 }, (_, i) => [cos(i * tau / 48) * r, sin(i * tau / 48) * r, 0]), w, 7, hull, { closed: true }), ...Array.from({ length: n }, (_, i) => { const a = i * tau / n; return move(join(block(w * 1.3, w * 1.5, w * 2.5, i % 3 ? dark : pale, { bevel: 0 }), over(move(block(w * 0.6, w * 0.4, w * 2.7, lamp, { bevel: 0 }), { at: [0, w * 0.5, 0] }), 6)), { at: [cos(a) * (r + w * 0.4), sin(a) * (r + w * 0.4), 0], turn: [0, 0, a - PI / 2] }); }));
    const crystal = lathe([[0, -150], [62, -64], [92, 0], [62, 72], [0, 150]], 7, mats.metal('#1a1430', { spec: 2.4, gloss: 60, rim: 1 }), { hard: true });
    return { rings: [ringOf(420, 30, 30), ringOf(300, 25, 24), ringOf(196, 20, 18)], crystal };
  });
  // o: { calm (1 whole, 0 lost), open (rings apart 0-1), aim: where it looks, heat }
  function engineAt(p, t, o = {}) {
    const E = engineParts(), w = o.wild || 0, out = o.gone ? [] : [[E.crystal, within(p, [0, 0, 0], [0.2 * w * sin(t * 3), t * 0.4, 0.3 * w * sin(t * 2.3)])]];
    E.rings.forEach((M, i) => { const r = [[0.32 * sin(t * 0.31) + 0.12, t * 0.12, t * 0.2], [1.2 + 0.2 * sin(t * 0.4), t * -0.18, t * -0.31], [0.5, t * 0.34 + 1, t * 0.5]][i], k = w * 0.5; out.push([M, within(p, o.fall ? o.fall(i) : [0, 0, 0], [r[0] + k * sin(t * (1.9 + i)), r[1] + k * sin(t * (1.3 + i * 0.7)), r[2]])]); });
    return out;
  }
  const engineGlow = (c, P, p, k) => lay(c, () => { spot(c, P, p.at, 560 * p.scale, violet, 0.36 * k); spot(c, P, p.at, 150 * p.scale, cold, 0.7 * k); });
  const dartMesh = lazy(() => { const h = mats.metal('#4a4463', { metal: 0.5 }), d = mats.metal('#241f36'), l = mats.glow(violet); return join(alongZ(loft([sc(-60, 26, 9), sc(-20, 30, 13), sc(30, 14, 9), sc(80, 1, 1)]).mesh(8, 4, h)), ...sides.map(s => { const q = [[0, 0], [78, -64], [66, -76], [0, -52]].map(([x, y]) => [x * s, y]); return move(plate(s > 0 ? q.reverse() : q, 7, d, { bevel: 2 }), { at: [s * 14, 3, -10], turn: [PI / 2, 0, 0] }); }), over(move(block(12, 8, 34, l, { bevel: 2 }), { at: [0, 9, 10] }), 4), move(block(34, 8, 5, l, { bevel: 1 }), { at: [0, 0, 60] })); });

  const dartFar = lazy(() => { const h = mats.metal('#4a4463', { metal: 0.5, two: true }), d = mats.metal('#241f36', { two: true }), l = mats.glow(violet), V = [[0, 0, -80], [22, 0, 40], [0, 12, 30], [-22, 0, 40], [0, -10, 30], [90, 3, 58], [-90, 3, 58], [14, 3, 44], [-14, 3, 44], [14, 3, -6], [-14, 3, -6]], F = [[0, 2, 1, h], [0, 3, 2, h], [0, 1, 4, h], [0, 4, 3, h], [1, 2, 3, l], [1, 3, 4, l], [9, 5, 7, d], [10, 8, 6, d]].map(([a, b, c, m]) => ({ v: [a, b, c], n: norm(cross(sub(V[b], V[a]), sub(V[c], V[a]))), m })); return { V, F }; });
  // ---- The robot: eight parts installed, and the head frame, part 9, on its own. ----
  const RS = 5.2, bot = lazy(() => robotRig(8)), botAll = lazy(() => robotRig(9)), botLook = lazy(() => robotLook()), HEADMID = [0, 466, 0];
  const headMesh = lazy(() => move(join(model.robot([9]), move(block(8, 20, 8, 'steel', { bevel: 1.4 }), { at: [0, 442, 6] })), { at: HEADMID.map(v => -v) }));
  const headOf = (items, c, P, place, B, o = {}) => { const d = depthKey(P, place.at) - (o.bias || 0), s = place.scale || 1; items.push({ d, draw: () => { lay(c, () => spot(c, P, place.at, 100 * s, gold, 0.3 * (o.shine ?? 1))); paint(faces(c, P, headMesh(), place, null, { beams: B, look: botLook() })); } }); };
  // ---- The academy: one island, one set of buildings, seen at five hours of its life. ----
  const HOURS = {
    morning: { top: '#2f7fd0', mid: '#8fcdf0', low: '#fdeec6', sun: [-0.45, 0.5, 0.74], sunCol: '#fff0c8', sea: ['#7fc9d6', '#2a86ac', '#0f4a78'], power: 1.05, amb: 0.56, sky: '#cfe6ff', gr: '#8a7a5c', grass: '#6fa24a', pave: '#e2d8c2', cloud: ['#ffffff', '#d8e6f2', '#9db8cf'], lit: 0 },
    noon: { top: '#1f6cc4', mid: '#6cb8ec', low: '#d8f0f6', sun: [0.5, 0.78, -0.5], sunCol: '#fff8e2', sea: ['#6cc6d4', '#1f82b0', '#0c4474'], power: 1.12, amb: 0.56, sky: '#cfe6ff', gr: '#8a7a5c', grass: '#74aa4c', pave: '#ebe2cc', cloud: ['#ffffff', '#dcebf5', '#9fc0d8'], lit: 0 },
    gold: { top: '#4a5aa8', mid: '#e79a78', low: '#ffd88a', sun: [0.62, 0.2, 0.74], sunCol: '#ffc884', sea: ['#f3b482', '#7a6aa0', '#2c3a72'], power: 1.1, amb: 0.5, sky: '#ffd0b4', gr: '#7a5a5c', grass: '#8a8a44', pave: '#e8c49c', cloud: ['#ffe2b8', '#e08c78', '#6a5490'], lit: 0.4 },
    night: { top: '#050818', mid: '#0f1d44', low: '#28406e', sun: [-0.4, 0.8, 0.3], sunCol: '#9fb8ff', sea: ['#2a4470', '#13244c', '#060c22'], power: 0.34, amb: 0.34, sky: '#7f9ae0', gr: '#1c2240', grass: '#1f3a3c', pave: '#5c6890', cloud: ['#48609a', '#223460', '#0c1430'], lit: 1 },
    dusk: { top: '#171436', mid: '#5a2f5e', low: '#e0684a', sun: [0.2, 0.12, -0.97], sunCol: '#ff9464', sea: ['#b8584e', '#4a2c5a', '#181536'], power: 0.72, amb: 0.4, sky: '#c88aa8', gr: '#3a2440', grass: '#3f4038', pave: '#9a7484', cloud: ['#f08a66', '#7a3e60', '#2a1c40'], lit: 0.9 },
    war: { top: '#231c3c', mid: '#5d4a70', low: '#c08a86', sun: [-0.5, 0.55, -0.5], sunCol: '#ffd9c0', sea: ['#8a7c92', '#40466e', '#191d3e'], power: 0.86, amb: 0.5, sky: '#c4b2dc', gr: '#4a3a48', grass: '#566a48', pave: '#b4a49e', cloud: ['#b096ac', '#5e4a6c', '#2c2440'], lit: 0.35 },
    dawn: { top: '#3a78c4', mid: '#f0b8a4', low: '#fff0bc', sun: [0.66, 0.3, 0.7], sunCol: '#ffe2a8', sea: ['#fbdcae', '#5aa6bc', '#1f5a8c'], power: 1.12, amb: 0.56, sky: '#e6dcf6', gr: '#8a7060', grass: '#7aa450', pave: '#f0dcc0', cloud: ['#fff2dc', '#f2b8a8', '#8a86b8'], lit: 0 }
  };
  const blendHour = (a, b, u) => { if (u <= 0) return a; if (u >= 1) return b; const o = {}; for (const k in a) o[k] = typeof a[k] === 'string' ? tint(a[k], b[k], u) : Array.isArray(a[k]) ? a[k].map((v, i) => typeof v === 'string' ? tint(v, b[k][i], u) : lerp(v, b[k][i], u)) : lerp(a[k], b[k], u); return o; };
  const lampsOf = (H, more = {}) => lamps({ sun: { dir: H.sun[1] < 0.1 ? [H.sun[0], 0.1, H.sun[2]] : H.sun, col: H.sunCol, power: H.power }, sky: H.sky, ground: H.gr, amb: H.amb, rim: H.low, haze: [tint(H.mid, H.low, 0.5), 2600, 11000, 0.62], ...more });
  const SEA = -150, FOUNT = [0, 0, 0], PAD = [0, 0, -2500], PADR = 560, RAIL = [1500, 0, -120], SHEL = [-1250, 0, -420];

  const clouds = lazy(() => [0, 1, 2].map(s => puff(s * 7 + 3, { hi: '#ffffff', mid: '#cfd6e2', lo: '#8c98b4', size: 200, lobes: 40 })));
  const cloudTint = new Map();
  function cloudIn(H, k) { const id = H.cloud.join() + k; let t = cloudTint.get(id); if (!t) { if (cloudTint.size > 30) cloudTint.clear(); cloudTint.set(id, t = puff(k * 7 + 3, { hi: H.cloud[0], mid: H.cloud[1], lo: H.cloud[2], size: 200, lobes: 44, from: [H.sun[0] > 0 ? 0.7 : -0.7, 0.7] })); } return t; }
  // Sky, sun, clouds and the sea to the horizon. big covers a stage that has been turned.
  function skySea(c, P, H, T, X, Y, o = {}) {
    const E = o.big ? hypot(X, Y) * 1.05 : 0, x = E || X * 1.05, y = E || Y * 1.05, h = clamp(P.horizon, -y * 3, y * 3), k = P.f / 700;
    c.fillStyle = fade(c, 0, h - 760 * k, 0, h, H.top, H.mid, H.low); c.fillRect(-x, -y, 2 * x, max(0, min(2 * y, h + y + 2)));
    if (h < -y) c.fillRect(-x, -y, 2 * x, 1);
    const S = P.proj(add(P.pos, H.sun, 1e5)); if (S && H !== HOURS.night) { glow(c, S[0], S[1], 520 * k, H.sunCol, 0.55); glow(c, S[0], S[1], 190 * k, '#fffbe8', 0.9); disc(c, S[0], S[1], 34 * k, '#fffdf2'); }
    if (H.lit > 0.95) { c.fillStyle = '#eaf2ff'; for (let i = 0; i < 170; i++) { const q = space.farPoint(P, noise(i) * tau, 0.04 + noise(i + 400) * 1.2); if (q && q[1] < h) { const r = 0.8 + 1.6 * noise(i + 90) ** 3; c.globalAlpha = 0.35 + 0.6 * noise(i + 31); c.fillRect(q[0], q[1], r, r); } } c.globalAlpha = 1; }
    if (!o.clear) { c.save(); for (let i = 0; i < 26; i++) { const az = noise(i * 3.7) * tau + T * 0.0016 * (1 + noise(i)), el = 0.035 + 0.44 * noise(i * 5.1) ** 1.7, q = space.farPoint(P, az, el), w = (120 + 270 * noise(i + 77)) * k * (0.5 + el * 2.2); if (!q || abs(q[0]) > x + w * 2) continue; c.save(); c.translate(q[0], q[1]); c.scale(1, 0.34 + 0.12 * noise(i + 5)); c.globalAlpha = (o.clouds ?? 0.86); for (let j = 0; j < 4; j++) c.drawImage(cloudIn(H, (i + j) % 3), (j - 1.9) * w * 0.52 - w, -w * (1 - 0.28 * (j % 2)) - w * 0.1, 2 * w, 2 * w); c.restore(); } c.restore(); }
    if (h < y) {
      c.fillStyle = fade(c, 0, h, 0, max(h + 60, min(y, h + 620 * k)), H.sea[0], H.sea[1], H.sea[2]); c.fillRect(-x, h, 2 * x, y - h + 2);
      if (S) lay(c, () => { for (let i = 0; i < 46; i++) { const u = noise(i * 2.3) ** 1.6, yy = h + 3 + u * 300 * k, w = (8 + 70 * u) * k * (0.6 + 0.4 * sin(T * 1.3 + i)); c.fillStyle = rgba(H.sunCol, 0.34 * (1 - u)); c.fillRect(S[0] + (noise(i * 7.7) - 0.5) * (60 + 260 * u) * k - w, yy, 2 * w, 1.4 + 2.6 * u); } });
      waves(c, P, H, T, x, y, h);
    }
  }
  function waves(c, P, H, T, x, y, h) { // crests on the real sea plane, in rings of distance so near and far are both busy
    const below = P.pos[1] - SEA; if (below < 8) return; const L1 = [], L2 = [];
    for (let i = 0; i < 520; i++) {
      const band = 60 * 1.7 ** (i % 10), a = P.yaw + (noise(i * 3.3) - 0.5) * 2.5, d = band * (0.8 + noise(i * 1.9)) + below * 0.8, wx = P.pos[0] + sin(a) * d, wz = P.pos[2] + cos(a) * d, g = band * 0.7, sx = floor(wx / g + noise(i)) * g + (T * 14) % g, sz = floor(wz / g + noise(i + 9)) * g;
      if (onLand(sx, sz, 60)) continue;
      const l = band * (0.12 + 0.12 * noise(i + 50)), b = 3 + 3 * sin(T * 1.5 + i), p = [[-1, 0], [-0.3, 1], [0.3, 1], [1, 0]].map(([u, v]) => P.proj([sx + u * l, SEA + v * b, sz + u * l * 0.16])); if (p.some(q => !q) || p[0][1] < h || abs(p[0][0]) > x * 1.1) continue; (i % 3 ? L1 : L2).push([p, min(5, 2.4 * P.f / p[1][2] * 1.2 + 0.7)]);
    }
    for (const [L, col, a] of [[L1, H.sea[0], 0.5], [L2, '#ffffff', H.lit > 0.95 ? 0.14 : 0.36]]) { c.strokeStyle = rgba(col, a); for (const [p, w] of L) { c.lineWidth = w; c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (const q of p.slice(1)) c.lineTo(q[0], q[1]); c.stroke(); } }
  }
  const shoreR = a => 2150 + 190 * sin(a * 2 + 0.6) + 120 * sin(a * 3 + 2) + 60 * sin(a * 7), SHORE = lazy(() => Array.from({ length: 64 }, (_, i) => { const a = i * tau / 64, r = shoreR(a); return [cos(a) * r, 0, sin(a) * r * 1.06 + 100]; }));
  const onLand = (x, z, pad = 0) => { const a = atan2((z - 100) / 1.06, x), r = hypot(x, (z - 100) / 1.06); return r < shoreR(a) + 130 + pad || hypot(x - PAD[0], z - PAD[2]) < PADR + 40 + pad || (abs(x) < 190 && z < 0 && z > PAD[2]); };
  const grow = (pts, k, y) => pts.map(p => [p[0] * k, y, (p[2] - 100) * k + 100]);
  const circle = (x, y, z, r, n = 48) => Array.from({ length: n }, (_, i) => [x + cos(i * tau / n) * r, y, z + sin(i * tau / n) * r]);
  // The ground, drawn before everything that stands on it.
  function ground(c, P, H, T, o = {}) {
    const dk = (col, k) => k < 0 ? deep(col, -k) : light(col, k), shade = col => q => space.vfade(c, q, dk(col, -0.12), col, tint(col, H.low, 0.28)), m = 0.32 + 0.34 * H.power * max(0.35, H.sun[1] + 0.5), T1 = col => tint(tint(black, col, min(1, m + 0.18)), H.sunCol, 0.08);
    const foam = 1.05 + 0.006 * sin(T * 0.9); face(c, P, grow(SHORE(), foam, SEA + 1), rgba(white, H.lit > 0.95 ? 0.14 : 0.5)); face(c, P, grow(SHORE(), 1.036, SEA + 2), T1('#d8bf8c')); face(c, P, grow(SHORE(), 1.012, SEA * 0.4), T1('#cfae78'));
    const S = SHORE(), wall = T1('#8f8578'); for (let i = 0; i < 64; i++) { const a = S[i], b = S[(i + 1) % 64]; const n = [a[0] + b[0], 0, a[2] + b[2]]; if ((P.pos[0] - a[0]) * n[0] + (P.pos[2] - a[2]) * n[2] > 0) face(c, P, [[a[0], -60, a[2]], [b[0], -60, b[2]], b, a], q => space.vfade(c, q, deep(wall, 0.4), wall, light(wall, 0.12))); }
    // the pad stands on its own pier in the water
    for (let i = 0; i < 30; i++) { const a0 = i * tau / 30, a1 = (i + 1) * tau / 30, p = a => [PAD[0] + cos(a) * PADR, PAD[2] + sin(a) * PADR], [x0, z0] = p(a0), [x1, z1] = p(a1); if ((P.pos[0] - x0) * cos(a0) + (P.pos[2] - z0) * sin(a0) > 0) face(c, P, [[x0, SEA, z0], [x1, SEA, z1], [x1, 0, z1], [x0, 0, z0]], q => space.vfade(c, q, deep(wall, 0.55), wall, light(wall, 0.2))); }
    for (const s of sides) if ((P.pos[0] - s * 170) * s > 0) face(c, P, [[s * 170, SEA, -1900], [s * 170, SEA, PAD[2] + 500], [s * 170, 0, PAD[2] + 500], [s * 170, 0, -1900]], deep(wall, 0.3));
    face(c, P, SHORE(), shade(T1(H.grass)));
    const pv = T1(H.pave), pv2 = deep(pv, 0.14), ln = deep(pv, 0.26);
    face(c, P, circle(0, 0.5, 0, 980), shade(pv)); face(c, P, [[-170, 0.5, -700], [170, 0.5, -700], [170, 0.5, PAD[2] + 480], [-170, 0.5, PAD[2] + 480]], shade(pv)); face(c, P, [[700, 0.5, -330], [1760, 0.5, -330], [1760, 0.5, 90], [700, 0.5, 90]], shade(pv)); face(c, P, [[-700, 0.5, -560], [-1300, 0.5, -560], [-1300, 0.5, -280], [-700, 0.5, -280]].reverse(), shade(pv)); face(c, P, [[-260, 0.5, 800], [260, 0.5, 800], [260, 0.5, 1200], [-260, 0.5, 1200]], shade(pv));
    face(c, P, circle(PAD[0], 1, PAD[2], PADR), shade(tint(pv, '#8a93a8', 0.4)));
    const near = P.f / 700; for (const r of [320, 480, 640, 800, 978]) space.ringOn(c, P, 0, 0, r, ln, 2.2 * near, 1, 60); for (let i = 0; i < 48; i++) { const a = i * tau / 48; seg(c, P, [cos(a) * 320, 1, sin(a) * 320], [cos(a) * 978, 1, sin(a) * 978], rgba(ln, 0.7), 1.5 * near); }
    for (let i = 0; i < 16; i += 2) { const a = i * tau / 16, w = tau / 16; face(c, P, [[cos(a) * 490, 1, sin(a) * 490], [cos(a + w) * 490, 1, sin(a + w) * 490], [cos(a + w) * 630, 1, sin(a + w) * 630], [cos(a) * 630, 1, sin(a) * 630]], rgba(tint(pv2, '#3f8f9c', 0.5), 0.5)); }
    for (let z = -720; z > PAD[2] + 480; z -= 88) seg(c, P, [-170, 1, z], [170, 1, z], rgba(ln, 0.7), 1.8 * near); for (const x of [-170, -84, 0, 84, 170]) seg(c, P, [x, 1, -700], [x, 1, PAD[2] + 480], rgba(ln, abs(x) > 160 ? 1 : 0.5), 1.8 * near);
    for (let x = 1000; x < 1760; x += 84) seg(c, P, [x, 1, -330], [x, 1, 90], rgba(ln, 0.7), 1.8 * near); for (let z = -330; z <= 90; z += 84) seg(c, P, [900, 1, z], [1760, 1, z], rgba(ln, 0.6), 1.8 * near);
    for (const [r, w, col] of [[PADR - 24, 7, '#f0c040'], [PADR * 0.62, 5, white], [PADR * 0.58, 2, white]]) space.ringOn(c, P, PAD[0], PAD[2], r, rgba(T1(col), 0.85), w * near, 2, 60); for (const s of sides) { seg(c, P, [PAD[0] + s * 120, 2, PAD[2] - 190], [PAD[0] + s * 120, 2, PAD[2] + 190], rgba(T1(white), 0.8), 22 * near * 0.6); } seg(c, P, [PAD[0] - 120, 2, PAD[2]], [PAD[0] + 120, 2, PAD[2]], rgba(T1(white), 0.8), 14 * near);
    // tufts of grass near the eye
    const g1 = [], cell = 90; for (let i = 0; i < 260; i++) { const gx = (floor(P.pos[0] / cell) + (i % 20) - 10 + noise(i)) * cell, gz = (floor(P.pos[2] / cell) + floor(i / 20) * 1.6 - 8 + noise(i + 7)) * cell; if (hypot(gx, gz) < 1000 || gz < -1950 || abs(gx) < 190 || !onLand(gx, gz, -260) || (gx > 690 && gz > -340 && gz < 100) || (gx < -690 && gx > -1310 && gz > -570 && gz < -270)) continue; const a = P.proj([gx, 0, gz]), b = P.proj([gx + 5 * sin(T + i), 17, gz]); if (a && b && a[2] < 2200) g1.push([a, b]); } if (g1.length) { c.beginPath(); for (const [a, b] of g1) { const w = min(9, 7 * P.f / a[2]); c.moveTo(a[0] - w, a[1]); c.lineTo(b[0], b[1]); c.lineTo(a[0] + w, a[1]); } c.fillStyle = light(T1(H.grass), 0.12); c.fill(); }
  }

  // ---- What stands on it. ----
  const domeMesh = (r, n, rows) => { // glass panes between white ribs
    const pane = mats.metal('#3f8ea6', { metal: 0.6, spec: 1.6, rim: 0.6 }), rib = mats.paint('#f4efe2'), fu = i => { const k = floor(i / 2); return (k + (i % 2 ? 0.88 : 0)) / n; }, fv = j => { const k = floor(j / 2); return (k + (j % 2 ? 0.86 : 0)) / rows; };
    return surface((u, v) => { const a = fu(Math.round(u * n * 2)) * tau, b = min(1, fv(Math.round(v * rows * 2))) * PI / 2; return [cos(a) * cos(b) * r, sin(b) * r * 0.92, sin(a) * cos(b) * r]; }, n * 2, rows * 2, (u, v) => floor(u * n * 2) % 2 || floor(v * rows * 2) % 2 ? rib : pane, { seam: true });
  };
  const wallRing = (r, h) => { const w = mats.paint('#efe8d8', { wrap: 0.3 }), win = mats.metal('#2c6f86', { metal: 0.5, emit: 0.05 }), tr = mats.paint('#2c8f9c'); return join(lathe([[r + 26, 0], [r + 26, 34], [r + 8, 40], [r + 8, h * 0.72]], 36, w, { hard: true }), lathe([[r + 8, h * 0.72], [r + 22, h * 0.76], [r + 22, h * 0.92], [r - 6, h]], 36, w), over(join(...Array.from({ length: 18 }, (_, i) => { const a = i * tau / 18 + tau / 36; return move(block(r * 0.2, h * 0.4, 8, win, { bevel: 2 }), { at: [cos(a) * (r + 6), h * 0.24, sin(a) * (r + 6)], turn: [0, PI / 2 - a, 0] }); })), 14), over(lathe([[r + 24, h * 0.8], [r + 24, h * 0.87]], 36, tr, { hard: true }), 8)); };
  const DOMES = [[0, 1560, 520, 230], [-960, 1160, 330, 170], [960, 1180, 360, 180]];
  const domes = lazy(() => DOMES.map(([x, z, r, h], i) => ({ at: [x, 0, z], h, r, top: domeMesh(r, i ? 14 : 18, i ? 4 : 5), wall: wallRing(r, h) })));
  const towerMesh = lazy(() => { const w = mats.paint('#efe8d8'), t = mats.paint('#2c8f9c'), g = mats.metal('#3f8ea6', { metal: 0.6 }), s = mats.metal('#c3c8cb'); return join(lathe([[110, 0], [84, 60], [62, 500], [58, 980], [150, 1080], [160, 1130]], 18, w), lathe([[160, 1130], [166, 1150], [166, 1230], [156, 1246]], 18, g, { hard: true }), lathe([[156, 1246], [120, 1290], [40, 1330], [12, 1350], [9, 1640], [0, 1660]], 18, w), move(lathe([[0, 0], [40, 8], [86, 34], [92, 44]], 18, s), { at: [0, 1400, 0], turn: [1, 0.4, 0] }), over(lathe([[70, 300], [68, 360]], 18, t, { hard: true }), 6), over(lathe([[63, 700], [62, 760]], 18, t, { hard: true }), 6)); });
  const porch = lazy(() => { const w = mats.paint('#f6f0e2'), t = mats.paint('#2c8f9c'), g = mats.metal('#23566c', { metal: 0.5 }); return join(...sides.map(s => move(block(44, 210, 60, w, { bevel: 6 }), { at: [s * 170, 0, 0] })), move(block(420, 44, 110, w, { bevel: 8 }), { at: [0, 210, 0] }), move(block(384, 14, 116, t, { bevel: 4 }), { at: [0, 232, 0] }), move(block(296, 210, 10, g, { bevel: 1 }), { at: [0, 0, 30] })); });
  const crest = lazy(() => texture(320, 320, (c, w, h) => { const pic = keyArt(), put1 = () => { c.clearRect(0, 0, w, h); c.drawImage(pic, 0, 0, 480, 520, 12, 0, 296, 320); }; put1(); pic.ready?.then(put1); }));
  const crestAt = px => crest.up || !keyArt().ready ? fit(crest(), px) : (keyArt().ready.then(() => { crest(); crest.up = true; }), crest());
  const treesOf = f => [0, 1, 2].map(k => { const l1 = mats.matte(['#4f8a3c', '#5f9a40', '#437a3a'][k]), l2 = mats.matte(['#6aa648', '#7cb450', '#58923f'][k]), b = mats.matte('#6a4a30'); return join(lathe([[11, 0], [8, 40], [6, 100], [0, 104]], f ? 4 : 7, b), move(ball(62, l1, f ? 6 : 9, f ? 4 : 6), { at: [0, 140, 0], scale: [1, 0.86, 1] }), move(ball(44, l2, f ? 5 : 8, f ? 3 : 5), { at: [30, 178, -14] }), move(ball(40, l2, f ? 5 : 8, f ? 3 : 5), { at: [-30, 170, 18] })); }), treeMesh = lazy(() => treesOf(0)), treeFar = lazy(() => treesOf(1));
  const postMesh = lazy(() => { const s = mats.paint('#e9e2d0'), l = mats.glow('#ffe2a0', { emit: 0.9 }); return join(lathe([[10, 0], [10, 14], [4.5, 22], [3.6, 210], [0, 212]], 8, s), move(ball(17, l, 10, 7), { at: [0, 224, 0] })); });
  const TREES = lazy(() => Array.from({ length: 44 }, (_, i) => { const a = i * 2.4 + 0.3, r = 1090 + 860 * noise(i + 3); return [cos(a) * r, sin(a) * r, 0.9 + 0.8 * noise(i + 40), i % 3]; }).filter(([x, z]) => abs(x) > 260 && onLand(x, z, -330) && !(x > 640 && z > -420 && z < 190) && !(x < -640 && z < -160 && z > -700) && !DOMES.some(d => hypot(x - d[0], z - d[1]) < d[2] + 130)));
  const POSTS = [...[-800, -1080, -1360, -1640, -1900].flatMap(z => sides.map(s => [s * 205, z])), ...[0.3, 1.1, 2.04, 2.84, 3.5, 5.9].map(a => [cos(a) * 1010, sin(a) * 1010])];
  const poolMesh = lazy(() => { const w = mats.paint('#f2ebdc'), t = mats.paint('#2c8f9c'); return join(lathe([[262, 0], [262, 30], [256, 38], [226, 38], [222, 32], [222, 8]], 40, w), over(lathe([[263, 9], [263, 21]], 40, t, { hard: true }), 4), lathe([[60, 8], [54, 40], [30, 58], [22, 92], [44, 104], [48, 112], [0, 112]], 18, w)); });
  const shelterMesh = lazy(() => { const con = mats.matte('#c8c0b0'), d = mats.metal('#3c4450'), y = mats.paint('#f0b020'), arch = (r, n = 10) => Array.from({ length: n + 1 }, (_, i) => [cos(i * PI / n) * r, sin(i * PI / n) * r]); // it opens to the east (+x)
    const ringF = Array.from({ length: 10 }, (_, i) => { const a = arch(300)[i], b = arch(300)[i + 1], A = arch(220)[i], B2 = arch(220)[i + 1]; return move(plate([A, a, b, B2], 90, con, { bevel: 4 }), {}); });
    return move(join(...ringF, surface((u, v) => { const a = u * PI; return [cos(a) * 300, sin(a) * 300, 90 + v * 420]; }, 12, 3, con), surface((u, v) => { const a = (1 - u) * PI; return [cos(a) * 222, sin(a) * 222, 80 + v * 420]; }, 12, 3, mats.matte('#6c6660', { two: true })), ...sides.map(s => move(block(26, 150, 40, d, { bevel: 4 }), { at: [s * 236, 0, -6] })), over(move(block(330, 20, 8, y, { bevel: 2 }), { at: [0, 252, -10] }), 8)), { turn: [0, -PI / 2, 0] }); });
  const railMesh = lazy(() => { const s = mats.paint('#f2ebdc'), t = mats.metal('#c3c8cb'); return join(...Array.from({ length: 11 }, (_, i) => move(block(10, 92, 10, s, { bevel: 2 }), { at: [0, 0, -350 + i * 46] })), ...[30, 60].map(y => tube([[0, y, -350], [0, y, 112]], 2.6, 6, t)), move(block(17, 9, 480, s, { bevel: 3 }), { at: [0, 90, -119] })); });
  function buildings(items, c, P, H, T, B, o = {}) {
    const see = (at, r, far = 9000) => { const v = P.view(at); return v[2] > -r && v[2] < far && abs(v[0]) < max(0, v[2]) * (vX / P.f + 0.25) + r * 1.5; };
    for (const d of domes()) if (see([d.at[0], 200, d.at[2]], d.r + 80)) {
      put(items, c, P, d.wall, { at: d.at }, B, { from: [d.at[0], 100, d.at[2] - d.r * 0.6] }); put(items, c, P, d.top, { at: [d.at[0], d.h - 4, d.at[2]] }, B, { from: [d.at[0], 200, d.at[2] - d.r * 0.55] });
      if (H.lit > 0.05) items.push({ d: depthKey(P, [d.at[0], 200, d.at[2] - d.r]) - 20, draw: () => lay(c, () => spot(c, P, [d.at[0], d.h + 40, d.at[2] - d.r * 0.7], d.r * 1.3, '#ffcf88', 0.42 * H.lit)) });
    }
    if (see([460, 700, 2000], 700)) put(items, c, P, towerMesh(), { at: [470, 0, 1960] }, B);
    if (see([0, 100, 980], 300)) { put(items, c, P, porch(), { at: [0, 0, 1010] }, B); items.push({ d: depthKey(P, [0, 330, 900]), draw: () => { const p = (u, v) => [(u - 0.5) * 190, 440 - v * 190, 962]; sheet(c, P, p, crestAt(seen(P, p, crest())), { nu: 4, nv: 4, alpha: true }); } }); }
    for (const [x, z, s, k] of TREES()) if (!o.clearing?.(x, z) && see([x, 100, z], 120, 6000)) put(items, c, P, (P.view([x, 100, z])[2] > 1500 * P.f / 700 ? treeFar() : treeMesh())[k], { at: [x, 0, z], scale: s, turn: [0, x, 0.02 * sin(T * 0.8 + x)] }, B);
    for (const [x, z] of POSTS) if (!o.clearing?.(x, z) && see([x, 100, z], 60, 4200)) { put(items, c, P, postMesh(), { at: [x, 0, z] }, B); if (H.lit > 0.3) items.push({ d: depthKey(P, [x, 224, z]) - 24, draw: () => lay(c, () => spot(c, P, [x, 224, z], 130, '#ffd890', 0.6 * H.lit)) }); }
    if (see(FOUNT, 280)) { items.push({ d: depthKey(P, FOUNT) + 230, draw: () => { paint(faces(c, P, poolMesh(), { at: FOUNT }, null, { beams: B })); water(c, P, H, T); } }); }
    if (see(SHEL, 500)) put(items, c, P, shelterMesh(), { at: SHEL }, B);
    if (see([1760, 60, -120], 420, 3600)) put(items, c, P, railMesh(), { at: [1752, 0, 0] }, B);
  }
  function water(c, P, H, T) { // the pool's surface and the jets of the fountain
    const q = face(c, P, circle(0, 29, 0, 223, 40), k => space.vfade(c, k, light(H.sea[1], 0.1), H.sea[0], light(H.sea[0], 0.3))); if (!q) return;
    for (let i = 0; i < 6; i++) space.ringOn(c, P, 0, 0, 40 + ((T * 34 + i * 31) % 180), rgba(white, 0.5 * (1 - ((T * 34 + i * 31) % 180) / 180)), 1.6 * P.f / 700, 30, 40);
    paint(faces(c, P, move(lathe([[30, 58], [22, 92], [44, 104], [48, 112], [0, 112]], 14, mats.paint('#f2ebdc')), {}), { at: FOUNT }, lampsOf(H), {}));
    c.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i * tau / 12, pts = []; for (let j = 0; j <= 9; j++) { const u = j / 9, r = 30 + 140 * u, s = P.proj([cos(a) * r, 112 + 150 * u * (1 - u) * 1.5 - 82 * u * u, sin(a) * r]); if (s) pts.push(s); } if (pts.length > 1) { line(c, pts, rgba('#dff6ff', 0.55), 3 * P.f / 700); line(c, pts, rgba(white, 0.5), 1.2 * P.f / 700); } }
    c.fillStyle = rgba(white, 0.8); for (let i = 0; i < 90; i++) { const u = frac(T * 0.9 + noise(i)), a = floor(noise(i + 5) * 12) * tau / 12 + (noise(i + 9) - 0.5) * 0.1, r = 30 + 150 * u, s = P.proj([cos(a) * r, 112 + 225 * u * (1 - u) - 82 * u * u + 8 * noise(i), sin(a) * r]); if (s) c.fillRect(s[0], s[1], 2, 2); }
  }
  // Glitter, dust, smoke: things in the air round the eye.
  function motes(c, P, T, col, n, a, reach = 900) { lay(c, () => { c.fillStyle = rgba(col, a); for (let i = 0; i < n; i++) { const p = [0, 1, 2].map(k => { const s = P.pos[k] / reach + noise(i * 3.1 + k * 17) + T * [0.012, 0.007, 0.01][k] * (0.5 + noise(i + k)); return P.pos[k] + (frac(s) - 0.5) * reach * (1) ; }), q = P.proj(p); if (q) { const r = min(4, 2.2 * P.f / q[2]); c.fillRect(q[0], q[1], r, r); } } }); }
  const smokeP = lazy(() => [0, 1, 2].map(k => puff(k + 20, { hi: '#cbb4b4', mid: '#5d4c5e', lo: '#1f1828', size: 160 }))), steamP = lazy(() => [0, 1, 2].map(k => puff(k + 40, { hi: '#ffffff', mid: '#dfe8f0', lo: '#a4b6c8', size: 160 }))), fireP = lazy(() => [0, 1].map(k => puff(k + 60, { hi: '#fff0b0', mid: '#ff9a3c', lo: '#c03a18', size: 160 })));
  // A burst that opens over about a second and drifts off as smoke; it never lights the screen.
  function burst(items, c, P, at, age, r, seed = 0, o = {}) {
    if (age <= 0 || age > 5) return; items.push({ d: depthKey(P, at) - r * 0.5, draw: () => {
      const g = 1 - exp(-age * 2.4); for (let i = 0; i < 15; i++) { const a = noise(seed + i) * tau, e = (noise(seed + i * 3) - 0.3) * 1.4, q = P.proj([at[0] + cos(a) * cos(e) * r * g * noise(i + seed + 5), at[1] + sin(e) * r * g * 0.8 + age * r * 0.12, at[2] + sin(a) * cos(e) * r * g * noise(i + seed + 9)]); if (!q) continue; const s = r * (0.3 + 0.5 * g) * P.f / q[2], fire = max(0, 1 - age * 0.9); billow(c, (o.steam ? steamP() : smokeP())[i % 3], q[0], q[1], s, 0.7 * (1 - age / 5) * min(1, age * 5), i + age * 0.2); if (fire > 0 && !o.steam && i < 9) lay(c, () => billow(c, fireP()[i % 2], q[0], q[1], s * 0.72, fire * 0.8 * min(1, age * 5), i)); }
      c.fillStyle = o.steam ? '#ffffff' : '#ffd890'; for (let i = 0; i < 50; i++) { const a = noise(seed + i * 7) * tau, v = r * (0.8 + 1.4 * noise(i + seed)) * g, q = P.proj([at[0] + cos(a) * v, at[1] + v * noise(i + 60) - 90 * age * age, at[2] + sin(a) * v]); if (q && age < 2.4) { const s = min(6, 5 * P.f / q[2]); c.globalAlpha = 1 - age / 2.4; c.fillRect(q[0], q[1], s, s); } } c.globalAlpha = 1;
    } });
  }
  // One frame of the island. o: { hour, L, items (what else stands there), big, before }
  function island(b, c, P, T, X, Y, o = {}) {
    const H = o.hour, L = o.L || lampsOf(H), B = beams(L, P.pos), items = []; skySea(b, P, H, T, X, Y, o); ground(b, P, H, T); o.floor?.(b, P, L, B); buildings(items, b, P, H, T, B, o); o.fill?.(items, L, B); paint(items); return { L, B };
  }
  // ---- The workshop under the dome: a round room of glass, one long bench, everything they ever half finished. ----
  const ROOM = 520, BENCH = 86;
  const benchMesh = lazy(() => { const top = mats.paint('#c98d54', { spec: 0.3 }), w = mats.paint('#efe8d8'), t = mats.paint('#2c8f9c'), s = mats.metal('#aeb6bd'); return join(move(block(440, 9, 150, top, { bevel: 2.4 }), { at: [0, BENCH - 9, 0] }), ...sides.map(q => move(block(96, BENCH - 9, 124, w, { bevel: 4 }), { at: [q * 158, 0, 0] })), ...sides.flatMap(q => [10, 32, 54].map(y => over(join(move(block(82, 18, 4, t, { bevel: 1 }), { at: [q * 158, y, -63] }), move(block(24, 3, 4, s, { bevel: 1 }), { at: [q * 158, y + 8, -66] })), 4)))); });
  const stoolMesh = lazy(() => { const s = mats.metal('#aeb6bd'), r = mats.paint('#2c8f9c'); return join(lathe([[22, 0], [23, 4], [3, 7], [3, 50], [20, 53], [21, 59], [0, 60]], 14, r), lathe([[14, 20], [15.4, 22], [14, 24]], 14, s)); });
  const deskLamp = lazy(() => { const s = mats.paint('#e23b32'), m = mats.metal('#aeb6bd'), g = mats.glow('#fff0c0'); return join(lathe([[16, 0], [16, 3], [3, 6], [0, 6]], 14, s), tube([[0, 5, 0], [-10, 34, 0], [16, 60, 0]], 1.5, 6, m), move(lathe([[15, 0], [13, 8], [5, 17], [0, 18]], 14, s), { at: [21, 50, 0], turn: [0, 0, 0.45] }), move(ball(6, g, 8, 5), { at: [22, 53, 0] })); });
  const shelfMesh = lazy(() => { const w = mats.paint('#c98d54'), cols = ['#2c8f9c', '#e23b32', '#f0b020', '#efe8d8', '#2a72d8', '#6fa24a']; return join(...[0, 62, 124].map(y => move(block(210, 6, 46, w, { bevel: 1 }), { at: [0, y, 0] })), ...sides.map(s => move(block(6, 184, 46, w, { bevel: 1 }), { at: [s * 105, 0, 0] })), ...Array.from({ length: 26 }, (_, i) => { const r = i % 2, h = 26 + 20 * noise(i); return move(block(6 + 5 * noise(i + 4), h, 30, mats.cloth(cols[i % 6]), { bevel: 0.8 }), { at: [-92 + floor(i / 2) * 14.4, 6 + r * 62, -2], turn: [0, 0, noise(i) > 0.8 ? 0.16 : 0] }); })); });
  const sketch = lazy(() => texture(560, 300, (c, w, h) => { // the blackboard: how the drone was thought up
    c.fillStyle = '#1f4a44'; c.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { c.fillStyle = rgba('#dff0e8', 0.025); c.fillRect(noise(i) * w, noise(i + 9) * h, 160 * noise(i + 3), 14); }
    c.strokeStyle = '#eef6ee'; c.lineWidth = 3; const E = (x, y, a, b) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, tau); c.stroke(); }; E(170, 160, 66, 46); E(170, 164, 30, 30); E(170, 164, 18, 18); for (const s of sides) { line(c, [[170 + s * 60, 140], [170 + s * 108, 112]], '#eef6ee', 3); E(170 + s * 112, 104, 40, 8); }
    for (let i = 0; i < 8; i++) { const a = i * tau / 8 + PI / 8; disc(c, 170 + cos(a) * 38, 164 + sin(a) * 38, 5, COL[i]); } c.lineWidth = 2; for (let i = 0; i < 7; i++) line(c, Array.from({ length: 9 }, (_, k) => [350 + k * 20, 66 + i * 26 + (noise(i * 9 + k) - 0.5) * 9]).slice(0, 5 + floor(noise(i) * 5)), rgba('#eef6ee', 0.75), 2.4);
    E(470, 230, 30, 30); line(c, [[470, 230], [492, 210]], '#ffd27a', 3); c.strokeStyle = '#b98a52'; c.lineWidth = 12; c.strokeRect(0, 0, w, h);
  }));
  function room(b, c, P, T, X, Y, o = {}) {
    const H = o.hour, night = H === HOURS.night, L = o.L || lamps({ sun: { dir: H.sun, col: H.sunCol, power: H.power * 0.72 }, sky: H.sky, ground: '#8a6a4c', amb: H.amb * 0.94, rim: H.low, points: [{ at: [-120, 146, 30], col: '#ffd9a0', power: night ? 1.15 : 0.12, reach: 190 }] }), B = beams(L, P.pos), items = [];
    skySea(b, P, H, T, X, Y, { ...o, clouds: 0.8 }); o.outside?.(L, B);
    const n = 28, at = (i, y, r = ROOM) => [cos(i * tau / n) * r, y, sin(i * tau / n) * r], dim = (col, k = 1) => hex(shine(mats.matte(col), [0, 1, 0], [0, 60, 200], B).map(v => v * k)), wall = dim('#efe4cf'), rib = dim('#fbf6ea', 0.94), k0 = P.f / 700;
    const tl = dim('#2c8f9c'), D = i => depthKey(P, at(i + 0.5, 120)), segs = Array.from({ length: n }, (_, i) => i).sort((p, q) => D(q) - D(p));
    // the glass of the dome, then its ribs
    for (let i = 0; i < n; i++) for (const [e0, e1] of [[0, 0.4], [0.4, 0.8], [0.8, 1.2]]) { const p = (q, e) => [cos(q * tau / n) * ROOM * cos(e), 270 + sin(e) * ROOM * 0.8, sin(q * tau / n) * ROOM * cos(e)]; face(b, P, [p(i, e0), p(i + 1, e0), p(i + 1, e1), p(i, e1)], rgba(night ? '#1b2c58' : '#dff4ff', night ? 0.2 : 0.1 + 0.08 * noise(i + e0 * 9))); }
    for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const e0 = j * 0.25, e1 = e0 + 0.25, p = e => [cos(i * tau / n) * ROOM * cos(e), 270 + sin(e) * ROOM * 0.8, sin(i * tau / n) * ROOM * cos(e)], v = P.view(p(e0)), w = v[2] > 40 ? 11 * P.f / v[2] : 14 * k0; if (i % 2 && j > 3) continue; seg(b, P, p(e0), p(e1), deep(rib, 0.24), w * 1.25); seg(b, P, p(e0), p(e1), rib, w * 0.8); }
    for (const e of [0.4, 0.8, 1.2]) space.ringOn(b, P, 0, 0, ROOM * cos(e), rib, 6 * k0, 270 + sin(e) * ROOM * 0.8, 56); const top = P.proj([0, 270 + ROOM * 0.8, 0]); if (top) disc(b, top[0], top[1], 40 * P.f / top[2], rib);
    const fl = dim('#b9835a'); face(b, P, circle(0, 0, 0, ROOM, 40), q => space.vfade(b, q, deep(fl, 0.18), fl, light(fl, 0.14))); for (let i = -9; i <= 9; i++) { const x = i * 54, z = sqrt(max(0, ROOM * ROOM - x * x)); seg(b, P, [x, 0.5, -z], [x, 0.5, z], rgba(deep(fl, 0.4), 0.55), 1.6 * k0); } face(b, P, circle(0, 0.6, 0, 300, 36), rgba(dim('#2c6f7c'), 0.55));
    for (const i of segs) {
      const lo = [at(i, 0), at(i + 1, 0)], q = (y0, y1, col) => face(b, P, [at(i, y0), at(i + 1, y0), at(i + 1, y1), at(i, y1)], col); const kk = 0.86 + 0.14 * noise(i); q(0, 104, z => space.vfade(b, z, deep(wall, 0.34 * kk), deep(wall, 0.08), wall)); q(82, 92, tl); q(104, 252, rgba(night ? '#16244c' : '#d8f0fb', night ? 0.3 : 0.12)); q(252, 274, rib); if (lo) seg(b, P, at(i, 104), at(i, 252), rib, 7 * k0); }
    const pt = (u, v) => { const a = lerp(1.98, 1.16, u); return [cos(a) * (ROOM - 14), 250 - v * 150, sin(a) * (ROOM - 14)]; }; if (P.view(pt(0.5, 0.5))[2] > 0) sheet(b, P, pt, sketch(), { nu: 10, nv: 4, alpha: true, dim: 1 });
    if (night) { b.save(); b.globalAlpha = 0.45; if (P.view(pt(0.5, 0.5))[2] > 0) face(b, P, [pt(0, 1), pt(1, 1), pt(1, 0), pt(0, 0)], '#0a1230'); b.restore(); }
    if (o.bare) { o.fill?.(items, L, B); paint(items); return { L, B }; }
    spill(b, P, [-110, 1, 0], night ? 330 : 420, night ? '#ffc070' : H.sunCol, night ? 0.32 : 0.14);
    shadow(b, P, benchMesh(), {}, L, { a: 0.3 });
    put(items, b, P, benchMesh(), { at: [0, 0, 0] }, B); put(items, b, P, shelfMesh(), { at: [-392, 0, 250], turn: [0, 2.15 - PI / 2 - 1.1, 0] }, B); put(items, b, P, deskLamp(), { at: [-150, BENCH, 30] }, B, { bias: 24 }); items.push({ d: depthKey(P, [-128, BENCH + 53, 30]) - 30, draw: () => lay(b, () => spot(b, P, [-128, BENCH + 53, 30], 90, '#ffdca0', night ? 0.75 : 0.2)) });
    { const sm = 0.075, tp = (x, z, yaw, y = 0) => ({ at: [x, BENCH + y, z], turn: [0, yaw, 0], scale: sm }); machine3(items, b, P, falconAt({ ...tp(150, 38, 2.6, 9), turn: [0.05, 2.7, 0] }, 0, { flap: 0.1 }), B, { bias: 20 }); machine3(items, b, P, lionAt(tp(196, 10, 2.2), 0.1, { stand: 1 }), B, { bias: 20 }); if (!o.noFish) machine3(items, b, P, dolphinAt(tp(158, -22, 2.4, 5), 0), B, { bias: 20 }); }
    o.fill?.(items, L, B); paint(items); return { L, B };
  }
  const beaker = lazy(() => { const g = mats.glass('#c8f4ff', { alpha: 0.5, emit: 0.2 }); return lathe([[13, 0], [15, 3], [13, 12], [5, 28], [5, 38], [6.4, 40]], 16, g); }), brew = lazy(() => lathe([[0, 1.6], [12.6, 1.6], [11.6, 11], [0, 11]], 16, mats.glow('#58e0a8', { emit: 0.7 })));

  // ---- What the drone sees: its frame, its red lamp and the date it was set to. ----
  function finder(c, X, Y, T, o = {}) {
    const a = o.a ?? 1; if (a <= 0) return; const x = min(X - 56, 1100), y = Y - 56, l = 58; c.save(); c.globalAlpha *= a; c.lineCap = 'square'; for (const sx of sides) for (const sy of sides) { const q = [[sx * x, sy * (y - l)], [sx * x, sy * y], [sx * (x - l), sy * y]]; line(c, q, rgba(black, 0.35), 8); line(c, q, rgba(white, 0.9), 4); }
    if (!o.stopped) { c.globalAlpha *= 0.55 + 0.45 * (0.5 + 0.5 * sin(T * 2.4)); disc(c, -x + 42, -y + 42, 13, '#ff3b30'); c.globalAlpha = a; } c.font = '700 40px "Courier New", ui-monospace, monospace'; c.textAlign = 'right'; c.fillStyle = rgba('#3a1400', 0.5); c.fillText(o.date || "'86  5 12", x - 28, y - 28); c.fillStyle = '#ffa04a'; c.fillText(o.date || "'86  5 12", x - 31, y - 31); c.restore();
  }
  // The lens's own shutter: six blades round an opening u (0 shut, 1 past the corners).
  function iris(c, X, Y, u) {
    if (u >= 1) return; const R = hypot(X, Y) * 1.15, r = R * max(0, u), n = 7, twist = (1 - u) * 1.5; c.save(); c.beginPath(); c.rect(-X * 1.3, -Y * 1.3, X * 2.6, Y * 2.6); for (let i = 0; i <= n; i++) { const a = -i * tau / n + twist; c.lineTo(cos(a) * (r + 0.01), sin(a) * (r + 0.01)); } c.closePath(); c.fillStyle = '#07080e'; c.fill('evenodd'); if (r > 4) { c.strokeStyle = '#2a2d3a'; c.lineWidth = 5; for (let i = 0; i < n; i++) { const a = -i * tau / n + twist; line(c, [[cos(a) * r, sin(a) * r], [cos(a - 1.05) * (r + R), sin(a - 1.05) * (r + R)]], '#1d202c', 6); } } c.restore();
  }

  // ---- Poses. ----
  const sym2 = p => { const o = { ...p }; for (const k in p) if (k.endsWith('L') && !(k.slice(0, -1) + 'R' in p)) { const r = p[k]; o[k.slice(0, -1) + 'R'] = [r[0], -(r[1] || 0), -(r[2] || 0)]; } return o; };
  const PEEK = sym2({ hips: [-0.34, 0, 0], chest: [-0.3, 0, 0], head: [-0.5, 0, 0], armL: [0.7, 0, 0.3], foreL: [0.5, 0, 0] }), WAVE = { ...PEEK, armR: [2.3, 0, -0.5], foreR: [0.6, 0, 0.3] };
  const SITLEAN = sym2({ root: [0, -31, 0], hips: [-0.36, 0, 0], chest: [-0.62, 0, 0], head: [-0.42, 0.75, 0.3], legL: [1.5, 0, 0.12], shinL: [-1.5, 0, 0], armL: [1.75, 0, 0.3], foreL: [0.5, 0.4, -1] }), NOLEGS = { trousers: null, shoe: null };
  const HAIL = { ...poses.stand, armR: [2.7, 0, -0.35], foreR: [0.3, 0, 0], chest: [0.05, 0, 0.06], head: [0.08, 0, 0.06] }, CHEER = poses.victory, FIST = { ...poses.stand, armL: [1.1, 0, 0.5], foreL: [2, 0, 0], chest: [0.02, 0.18, 0] }, HUG = { ...poses.stand, armL: [0.5, 0, 1.25], foreL: [0.3, 0, 0], chest: [0, 0, -0.06], head: [0, 0, 0.08] }, HUGR = { ...poses.stand, armR: [0.5, 0, -1.25], foreR: [0.3, 0, 0], chest: [0, 0, 0.06], head: [0, 0, -0.08] }, CARRY = sym2({ ...poses.stand, armL: [0.9, 0, 0.16], foreL: [0.75, 0, -0.2] }), STOP = { ...poses.stand, chest: [-0.1, 0.2, 0], armR: [1.5, 0, -0.14], foreR: [0.12, 0, 0], legL: [0.4, 0, 0.05], legR: [-0.35, 0, -0.05], shinR: [-0.2, 0, 0] };
  const LOOKUP = { ...poses.stand, head: [0.42, 0, 0], chest: [0.08, 0, 0] };

  // ---- The portrait on the terrace, taken twice. who: the ones who are there. ----
  const SEATS = [[-196, 0, FIST], [-122, 0, HUG], [-48, 0, HUGR], [26, 0, HAIL], [100, 0, poses.stand], [-158, 62, HAIL], [-12, 62, poses.stand], [82, 62, CHEER]]; // [along z, back, pose]; the back row stands on the bench
  const seatAt = i => { const [z, back] = SEATS[i]; return { x: 1600 + back, y: back ? 34 : 0, z: z - 60, yaw: rig.face([1600 + back, 0, z - 60], [1000, 0, -110]) }; };
  const PORT = () => aim([1180, 124, -110], [1680, 118, -110], 0, { f: wide() ? 860 : 940 });
  const plinth = lazy(() => move(block(60, 34, 400, mats.paint('#c98d54'), { bevel: 4 }), { at: [1662, 0, -98] }));
  function portrait(b, c, P, T, X, Y, o = {}) {
    const H = o.hour || HOURS.gold; return island(b, c, P, T, X, Y, { hour: H, big: o.big, L: lampsOf(H, { sun: { dir: [-0.62, 0.62, -0.42], col: H.sunCol, power: 1 } }), floor: (g, Q, L) => { for (const i of o.who) { const w = o.at?.[i] || seatAt(i); if (!w.y) kidShadow(g, Q, i, w, SEATS[i][2], L, { a: 0.26 }); } }, fill: (items, L, B) => {
      put(items, b, P, plinth(), { at: [0, 0, 0] }, B, { from: [1662, 20, -98] }); for (const i of o.who) { const w = o.at?.[i], p = w || seatAt(i), pose = o.pose?.[i] || idle(SEATS[i][2], T, i); kid(items, b, P, i, p, pose, T, L, { look: o.look ? o.look(i) : i === 1 ? GLAD1() : i === 6 ? GLAD6() : GLAD()[i] }); } o.more?.(items, L, B);
    } });
  }
  // A print: a scene painted once into its own picture, on card with a white border.
  function print(paintIt) { return lazy(() => texture(760, 620, c => { const w = 760, h = 620, m = 34, iw = w - 2 * m, ih = 490, x0 = vX, y0 = vY; c.fillStyle = '#f8f3e6'; c.fillRect(0, 0, w, h); c.save(); c.beginPath(); c.rect(m, m, iw, ih); c.clip(); c.translate(w / 2, m + ih / 2); const k = ih / 1000; c.scale(k, k); vX = iw / 2 / k; vY = 500; try { paintIt(c, vX, vY); } finally { vX = x0; vY = y0; } c.restore(); c.strokeStyle = rgba(black, 0.25); c.lineWidth = 2; c.strokeRect(m, m, iw, ih); })); }
  const PHOTO1 = print((c, X, Y) => portrait(c, c, aim([1180, 124, -110], [1680, 118, -110], 0, { f: 880 }), 44, X, Y, { who: [0, 1, 2, 3, 4, 5, 6, 7] }));
  const backCard = lazy(() => texture(64, 52, (c, w, h) => { c.fillStyle = '#e4dcc8'; c.fillRect(0, 0, w, h); }));
  // A photo in the world: its middle, its turn, its half width; bend curls it.
  function photo(c, P, pic, at, R, s, L, bend = 0, a = 1) { const p = (u, v) => add(at, app(R, [(u - 0.5) * 2 * s, (0.5 - v) * 1.63 * s, bend * s * (cos((u - 0.5) * 2.4) - 0.6)])); c.save(); c.globalAlpha *= a; sheet(c, P, p, pic, { nu: 7, nv: 5, L, back: backCard(), m: mats.matte(white, { wrap: 0.6 }) }); c.restore(); }

  // ---- Act 1. ----
  const C1 = { key: 0, eyes: 8, pop: 15, coat: 21.5, fish: 30, line: 38, sky: 49 };
  const DRONE1 = [20, BENCH + 26, -14], keyCam = lazy(() => shots([[0, [112, 160, 140], [20, 116, 30]], [3, [80, 134, 78], [21, 113, 18]], [5.2, [70, 130, 66], [21, 112, 14]], [6.4, [84, 134, -66], [20, 112, -14]], [7.5, [30, 114, -110], [20, 112, -14]], [8, [20, 112, -62], [20, 112, -14]]]));
  function act1(b, c, T, X, Y, o) {
    if (T < C1.eyes) { // the key goes into the drone's back and wakes it
      const P = keyCam()(T, 0.82), L = lamps({ sun: { dir: [0.5, 0.7, 0.5], col: '#ffe9c4', power: 0.95 }, sky: '#cfe6ff', ground: '#8a6a4c', amb: 0.5, rim: '#fff0d0' }), B = beams(L, P.pos), sit = rise(T, 1, 4), tw = rise(T, 4.5, 5.6), wake = rise(T, 5.3, 6.6), pl = { at: DRONE1, turn: [0, 0, 0], scale: 1 };
      room(b, c, P, T, X, Y, { hour: HOURS.morning, fill: (items, L0, B0) => {
        drone(items, b, P, pl, T, B0, { spin: wake, on: wake, key: sit >= 1 ? 1 : null, twist: tw });
        if (sit < 1) { const Rk = mul(turn(0, 0, 0), turn(PI / 2, 0, 0)), goal = [DRONE1[0], DRONE1[1], DRONE1[2] + 22 - SUNK * KEYSEAT], z0 = 150, f = o.from || { x: 0, y: 0, w: 120 }, cy = cos(P.yaw), sy = sin(P.yaw), cp = cos(P.pitch), sp = sin(P.pitch), un = (sx, syy, z) => { const vx = sx / P.f * z, vy = -syy / P.f * z, dy = vy * cp + z * sp, z1 = -vy * sp + z * cp; return [P.pos[0] + vx * cy + z1 * sy, P.pos[1] + dy, P.pos[2] - vx * sy + z1 * cy]; }; const face0 = turn(-P.pitch, P.yaw, 0), s0 = f.w / 240 * z0 / P.f, u = rise(T, 0.7, 3), q = u * u * (3 - 2 * u); const start = sub(un(f.x, f.y, z0), app(face0, [0, 420 * s0, 0])), via = add(goal, [0, 0, 24]), at = mid(mid(start, via, q), goal, rise(T, 2.9, 4)), R = slerpR(face0, Rk, q); items.push({ d: 0, draw: () => { const go = () => drawKey(b, P, { at, R, s: lerp(s0, KEYSEAT, q) }, B0); if (T > 3) outside(b, P, { ...pl, R: turn(0, 0, 0) }, go); else go(); } }); }
      } });
      if (T > 7.2) iris(c, X, Y, 1 - rise(T, 7.2, 7.95)); return;
    }
    const rec = T < 69;
    if (T < C1.pop) { // eight faces over the lens
      eyesUp(b, c, T, X, Y, { who: [0, 1, 2, 3, 4, 5, 6, 7], hour: HOURS.morning, t0: C1.eyes }); iris(c, X, Y, rise(T, 8.1, 9.6));
    } else if (T < C1.coat) { // the experiment
      const t = T - C1.pop, P = aim([-20 + 10 * sin(T * 0.7), 146 + 4 * sin(T * 1.3), -222 + 12 * t], [16, 126, 20], 0, { f: wide() ? 760 : 520 }), go = 2.7, soot = t > go + 0.35, who = [[0, -92, 96, 0.15], [5, -28, 104, 0], [1, 44, 104, 0], [3, 116, 96, -0.2]];
      room(b, c, P, T, X, Y, { hour: HOURS.noon, fill: (items, L, B) => {
        for (const [i, x, z, y] of who) { const back = rise(t, go, go + 0.25) * (1 - rise(t, go + 1.8, go + 2.8)), pose = blend(blend(PEEK, idle(poses.stand, T, i), 0.2 + 0.3 * rise(t, 0, 2)), { ...LOOKUP, armL: [1.5, 0, 0.9], foreL: [1.3, 0, 0], armR: [1.5, 0, -0.9], foreR: [1.3, 0, 0], chest: [0.3, 0, 0] }, back); kid(items, b, P, i, { x, z: z + 16 * back, yaw: y }, t > go + 2.6 ? blend(pose, i % 2 ? CHEER : FIST, rise(t, go + 2.6, go + 3.3)) : pose, T, L, { look: soot ? SOOT()[i] : t < go - 0.5 ? undefined : GLAD()[i] }); }
        put(items, b, P, brew(), { at: [10, BENCH, -8], scale: 1.5 }, B, { bias: 40 }); put(items, b, P, beaker(), { at: [10, BENCH, -8], scale: 1.5 }, B, { bias: 44 });
        if (t < go) items.push({ d: depthKey(P, [10, 130, -8]) - 50, draw: () => { const g = rise(t, 0.6, go); for (let i = 0; i < 60; i++) { const u = frac(T * 0.8 + noise(i)), q = P.proj([10 + (noise(i + 9) - 0.5) * 24 * (0.4 + u), BENCH + 56 + u * 40 * g * noise(i + 4), -8]); if (q) disc(b, q[0], q[1], (1 + 5 * noise(i + 2)) * g * P.f / q[2] * 0.5, i % 2 ? '#d8fff0' : '#8af0c8'); } } });
        else burst(items, b, P, [10, 128, -14], t - go, 80, 5, { steam: true });
      } });
    } else if (T < C1.fish) { // a friend's jacket over a friend who has fallen asleep
      const t = T - C1.coat, P = aim([112 - 6 * t, 146, -150 + 5 * t], [-52, 104, 60], 0, { f: wide() ? 700 : 520 }), lay1 = rise(t, 3.4, 5), wx = lerp(330, 44, rise(t, 0.2, 2.9)), away = rise(t, 5.6, 8.4), six = { x: wx + 250 * away, z: 112 + 10 * away, yaw: lerp(lerp(PI / 2, 0.25, rise(t, 2.5, 3.2)), -PI / 2, rise(t, 5.3, 6)) };
      room(b, c, P, T, X, Y, { hour: HOURS.night, fill: (items, L, B) => {
        put(items, b, P, stoolMesh(), { at: [-40, 0, 104] }, B); kid(items, b, P, 1, { x: -40, z: 92, yaw: 0 }, blend(SITLEAN, { ...SITLEAN, chest: [-0.58, 0, 0] }, 0.5 + 0.5 * sin(T * 1.7)), T, L); kid(items, b, P, 1, { x: -40, z: 92, yaw: 0 }, blend(SITLEAN, { ...SITLEAN, chest: [-0.58, 0, 0] }, 0.5 + 0.5 * sin(T * 1.7)), T, L, { bias: 90, look: { ...coatOf(1), ...NOLEGS } });
        const moving = t < 2.9 || t > 5.9, pose6 = blend(moving ? cycle('walk', T * 0.95) : idle(poses.stand, T, 6), CARRY, t < 5 ? 0.75 : 0); if (t > 3) pose6.chest = add(pose6.chest || [0, 0, 0], [-0.42 * swell(t, 3, 2.4), 0, 0]); kid(items, b, P, 6, six, pose6, T, L, { look: GLAD6() });
        // the jacket: carried over her arms, then spread across the sleeper's back
        const hand = [six.x, 112, six.z - 34], mover = t < 5.4; items.push({ d: depthKey(P, [-40, 110, 78]) - 92, draw: () => jacketCloth(b, P, mover ? hand : [44, 112, 78], lay1, T, L) });
      } }); veilOf(c, X, Y, '#040817', 0.16);
    } else if (T < C1.line) { // the dolphin in the fountain
      const t = T - C1.fish, P = aim([-300 + 22 * t, 96, -470 + 10 * t], [6, 122 + 30 * swell(t, 1.6, 2.8), 0], 0, { f: wide() ? 700 : 500 }), leap = (t - 1.7) / 1.9, leap2 = (t - 5) / 1.9;
      island(b, c, P, T, X, Y, { hour: HOURS.noon, floor: (g, Q, L) => { kidShadow(g, Q, 4, { x: 330, z: -110 }, poses.stand, L); kidShadow(g, Q, 3, { x: 270, z: 170 }, poses.stand, L); kidShadow(g, Q, 7, { x: -330, z: 90 }, poses.stand, L); }, fill: (items, L, B) => {
        const wet = rise(t, 2.6, 3); for (const [i, x, z, p] of [[4, 330, -110, STOP], [3, 270, 170, CHEER], [7, -330, 90, HAIL], [2, -300, 200, FIST]]) kid(items, b, P, i, { x: x + wet * 14 * sign(x), z, yaw: rig.face([x, 0, z], [0, 0, 0]) }, blend(idle(poses.stand, T, i), blend(p, CHEER, rise(t, 3, 3.8)), rise(t, 1.6, 2.4)), T, L, { look: GLAD()[i] });
        for (const [u, dir] of [[leap, 1], [leap2, -1]]) if (u > -0.1 && u < 1.1) { const a = lerp(-150, 170, u) * dir, y = 26 + 640 * u * (1 - u) * 0.62, slope = atan2(640 * 0.62 * (1 - 2 * u), 320); machine3(items, b, P, dolphinAt({ at: [a, y, -40 + a * 0.3], turn: [slope, -dir * (PI / 2 + 0.29), 0], scale: 0.62 }, T, { arch: 0.6 }), B, { bias: 40 }); }
        for (const [t0, x] of [[1.7, -150], [3.6, 170], [5, 150], [6.9, -170]]) splash(items, b, P, [x, 30, -40 + x * 0.3], t - t0, 1);
      } });
    } else if (T < C1.sky) { // the portrait
      const t = T - C1.line, click = 7.4, late = rise(t, 1.4, 5), jump = swell(t, 4.7, 0.9), P = PORT(); const s7 = seatAt(7), at = { 7: late < 1 || jump ? { ...s7, x: lerp(1300, s7.x, late), z: lerp(330, s7.z, late), y: s7.y * rise(t, 4.8, 5.3) + 50 * jump, yaw: late < 0.97 ? rig.face([1300, 0, 330], [s7.x, 0, s7.z]) : s7.yaw } : s7 }, pose = { 7: late < 0.97 ? cycle('run', T * 1.7) : blend(cycle('run', T * 1.7), idle(CHEER, T, 7), rise(t, 5, 5.6)) };
      const out = t > click + 0.5; if (!out || t < click + 2.5) portrait(b, c, P, T, X, Y, { who: [0, 1, 2, 3, 4, 5, 6, 7], at, pose });
      // the timer: a ring of eight lamps going out one after another
      if (t < click + 0.3) { const left = clamp((click - t) / (click - 1), 0, 1), a = rise(t, 0.6, 1.1) * (1 - rise(t, click, click + 0.3)); c.save(); c.globalAlpha *= a; for (let i = 0; i < 8; i++) { const q = i * tau / 8 - PI / 2, on = left * 8 > i ? 1 : 0.16; glow(c, cos(q) * 62, -Y + 150 + sin(q) * 62, 34, COL[i], 0.5 * on); disc(c, cos(q) * 62, -Y + 150 + sin(q) * 62, 12, rgba(COL[i], on)); } c.restore(); }
      if (t > click) { const u = rise(t, click + 0.1, click + 1.5), dev = rise(t, click + 0.5, click + 2.6); veilOf(c, X, Y, '#20140f', max(0.82 * u, rise(t, click + 1, click + 2.4))); if (u > 0) { const w = min(620, X * 0.94), s = lerp(1.5, 1, u), pic = PHOTO1(); c.save(); c.translate(0, lerp(Y + 500, 0, u)); c.rotate(-0.045 * u); c.scale(s, s); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 40; c.drawImage(pic, -w * 0.86, -w * 0.7, w * 1.72, w * 1.4); c.shadowBlur = 0; c.globalAlpha = 1 - dev; c.fillStyle = '#5a4a42'; c.fillRect(-w * 0.86 + 34 * w * 1.72 / 760, -w * 0.7 + 34 * w * 1.4 / 620, 692 * w * 1.72 / 760, 490 * w * 1.4 / 620); c.restore(); } }
    } else nightCourt(b, c, T, X, Y);
    if (T > 9 && rec && !(T > C1.line + 7.4 && T < C1.sky)) finder(c, X, Y, T, { a: rise(T, 9, 9.8) * (1 - rise(T, 67.5, 69)) * (T > C1.line + 7 && T < C1.sky ? 1 - rise(T, C1.line + 7, C1.line + 7.4) : 1), date: ["'84  5 12", "'84  9 03", "'84 11 27", "'85  7 19", "'85 10 04", "'86  1 30"][T < C1.pop ? 0 : T < C1.coat ? 1 : T < C1.fish ? 2 : T < C1.line ? 3 : T < C1.sky ? 4 : 5] });
  }
  const slerpR = (A, B, u) => { const x = norm(mid([A[0], A[3], A[6]], [B[0], B[3], B[6]], u)), y0 = mid([A[1], A[4], A[7]], [B[1], B[4], B[7]], u), y = norm(sub(y0, x.map(v => v * dot(x, y0)))), z = cross(x, y); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; };
  const SOOT = lazy(() => COL.map((col, i) => ({ ...GLAD()[i], skin: tint(SKIN[i], '#2a2a34', 0.62), hair: '#17171f', jacket: tint(i === 1 ? COL[1] : col, '#2a2a34', 0.4), shirt: '#b8b4b0' })));
  function eyesUp(b, c, T, X, Y, o) { // from the bench, looking straight up at whoever is there
    const t = T - o.t0, cx = 20, P = aim([cx + 3 * sin(T * 0.8), 52, -6], [cx, 600, 10 + 14 * sin(T * 0.5)], 0, { f: wide() ? 640 : 470 });
    room(b, c, P, T, X, Y, { hour: o.hour, bare: true, L: lamps({ sun: { dir: [0.3, 0.9, 0.2], col: '#fff2d8', power: 0.5 }, sky: '#d8ecff', ground: '#ffe6c4', amb: 1.02, rim: '#fff4dc' }), fill: (items, L) => { for (const i of o.who) { const a = i * tau / 8 + 0.35, r = (wide() && abs(cos(a)) > 0.6 ? (o.who.length < 5 ? 128 : 142) : 110) + 5 * sin(T * 1.1 + i), come = rise(t, 0.2 + noise(i) * 0.8, 1.6 + noise(i) * 0.9), x = cx + cos(a) * (r + 120 * (1 - come)), z = sin(a) * (r + 120 * (1 - come)); const bob = 0.07 * sin(T * 2.1 + i * 2); kid(items, b, P, i, { x, z, yaw: rig.face([x, 0, z], [cx, 0, 0]) }, blend(idle(PEEK, T, i), { ...WAVE, armR: [2.3, 0, -0.5 + 0.3 * sin(T * 6 + i)], head: [-0.5, 0, bob * 2] }, (o.wave ?? 1) * (i % 3 === 0 ? hold(t, 2, 2.6, 5.4, 6) : i % 3 === 1 ? hold(t, 3.4, 4, 6, 6.6) : 0)), T, L, { look: o.look ? o.look(i) : GLAD()[i] }); } } });
  }
  function jacketCloth(c, P, at, u, T, L) { // half folded over an arm, then open across a back
    const pic = cloth6(), up = 34 * sin(u * PI), p = (a, d) => { const k = 2 * abs(a - 0.5), A = [at[0] + (a - 0.5) * 44, at[1] + 6 - k * 5 - 58 * max(0, d - 0.35), at[2] - 7 + (d < 0.35 ? d * 30 : 10) + 1.4 * sin(a * 8 + T)], B = [-40 + (a - 0.5) * 66, lerp(127, 86, d) - 30 * k * k + 1.2 * sin(a * 11), lerp(44, 106, d)]; return add(mid(A, B, u), [0, 1, 0], up); };
    sheet(c, P, p, pic, { nu: 10, nv: 8, L, back: pic, m: mats.cloth(white, { two: true }) });
  }
  const cloth6 = lazy(() => texture(160, 160, (c, w, h) => { c.fillStyle = COL[6]; c.fillRect(0, 0, w, h); c.fillStyle = deep(COL[6], 0.22); c.fillRect(0, 0, w, 14); c.fillRect(74, 0, 12, h); for (let i = 0; i < 26; i++) line(c, [[noise(i) * w, 0], [noise(i) * w + 14 * (noise(i + 4) - 0.5), h]], rgba(black, 0.06), 3); disc(c, 118, 40, 9, '#e0b445'); }));
  function splash(items, c, P, at, age, k) { if (age < 0 || age > 1.7) return; items.push({ d: depthKey(P, at) - 90, draw: () => { c.fillStyle = '#eefaff'; for (let i = 0; i < 130; i++) { const a = noise(i) * tau, v = (90 + 170 * noise(i + 5)) * k, up = (230 + 330 * noise(i + 9)) * k, q = P.proj([at[0] + cos(a) * v * age, at[1] + up * age - 460 * k * age * age, at[2] + sin(a) * v * age]); if (!q || at[1] + up * age - 460 * k * age * age < at[1] - 20 * k) continue; const s = (2 + 7 * noise(i + 3)) * k * P.f / q[2]; c.globalAlpha = 0.85 * (1 - age / 1.7); c.beginPath(); c.arc(q[0], q[1], s, 0, tau); c.fill(); } c.globalAlpha = 1; } }); }

  // The night the machine comes. It shows three of them what they could be, in glass, and they walk into it.
  const ZC = -760, ENG1 = { at: [160, 1650, 500], scale: 1.7 }, GPOS = [[-150, 330 + ZC], [0, 300 + ZC], [150, 330 + ZC]], courtCam = lazy(() => shots([[49, [-120, 60, -760 + ZC], [40, 420, 500 + ZC]], [53.5, [-60, 90, -640 + ZC], [60, 560, 600 + ZC]], [57, [-96, 150, -600 + ZC], [0, 150, 160 + ZC]], [61, [-150, 128, -280 + ZC], [0, 140, 250 + ZC]]]));
  function nightCourt(b, c, T, X, Y) {
    const H = HOURS.night, come = rise(T, 49.4, 54), show = rise(T, 54.5, 56.5), walk = rise(T, 56.6, 62), e = { ...ENG1, at: add(ENG1.at, [0, 1500 * (1 - come), 300 * (1 - come)]) }, pool = 0.75 * rise(T, 52, 55), Lp = lampsOf(H, { points: [{ at: [0, 900, 300 + ZC], col: '#c9a4ff', power: 1.7 * pool, reach: 900 }], amb: 0.42 });
    const near = T >= 61.6 && T < 68.6, last = T >= 68.6, enter = rise(T, 66.6, 68), P = near ? aim([-150 + 6 * (T - 61.6), 142, 190 + ZC], [16, 134, 262 + ZC], 0, { f: wide() ? 760 : 560 }) : last ? aim([-40, 64, -30 - 5 * (T - 68.6) + ZC], [4, 50, 140 + ZC], 0, { f: wide() ? 620 : 520 }) : courtCam()(T, 0.8);
    const beamIt = () => lay(b, () => { const p0 = P.proj(e.at), l = P.proj([-330, 0, 330 + ZC]), r = P.proj([330, 0, 330 + ZC]); if (p0 && l && r) { b.beginPath(); b.moveTo(p0[0] - 20, p0[1]); b.lineTo(l[0], l[1]); b.lineTo(r[0], r[1]); b.lineTo(p0[0] + 20, p0[1]); b.closePath(); b.fillStyle = fade(b, p0[0], p0[1], (l[0] + r[0]) / 2, l[1], rgba('#c9a4ff', 0.36 * pool), rgba('#a884ff', 0.12 * pool)); b.fill(); } });
    island(b, c, P, T, X, Y, { hour: H, L: Lp, floor: (g, Q) => { spill(g, Q, [0, 2, 330 + ZC], 470, '#b48cff', 0.6 * pool); }, fill: (items, L, B) => {
      engineGlow(b, P, e, 0.8 * come); if (come > 0) { const Be = beams(lamps({ sun: { dir: [-0.4, -0.7, -0.6], col: '#cdb4ff', power: 0.8 }, sky: '#8a78d8', ground: '#cdb4ff', amb: 0.6, rim: cold }), P.pos); machine3(items, b, P, engineAt(e, T), Be); }
      items.push({ d: depthKey(P, [0, 300, 700 + ZC]), draw: beamIt });
      LEAVE.forEach((i, k) => { const g = GPOS[k], ent = k === 1 ? enter : rise(T, 61.6, 63.2), x0 = [-130, 20, 170][k], z0 = [-250, -330, -260][k] + ZC, u = k === 1 ? walk * 0.8 + 0.2 * rise(T, 66, 67.6) : walk, x = lerp(x0, g[0], u), z = lerp(z0, g[1], u), going = T > 56.6 && u < 0.995 && !(k === 1 && near && T < 66), leave = last ? min(150, (T - 68.6) * 62) : 0, up = last ? 26 * max(0, T - 71) ** 2 : 0, yaw = rig.face([x0, 0, z0], [g[0], 0, g[1]]);
        if (show > 0 && ent < 1) kid(items, b, P, i, { x: g[0], z: g[1], yaw, scale: 1.12 + 0.05 * sin(T + k) }, idle(sym2({ ...poses.stand, armL: [0.1, 0, 0.34], chest: [0.1, 0, 0], head: [0.1, 0, 0] }), T, i), T, L, { dark: true, bias: ent > 0 ? -70 : 0, glass: 0.95 * show * (1 - rise(ent, 0.55, 1)) + 1.1 * swell(ent, 0.1, 0.8) });
        if (k === 1 && near) { const look = 1 - rise(T, 64.6, 65.6), open = rise(T, 65, 65.7), pose = blend(idle(poses.stand, T, 6), { ...poses.stand, armL: [1.05, 0, -0.1], foreL: [1.25, 0, -0.3], head: [-0.42, 0.2, 0] }, look); if (going) Object.assign(pose, blend(cycle('walk', T * 0.9), poses.stand, 0.3)); if (ent < 0.5) kid(items, b, P, i, { x, z, yaw: yaw + 0.25 * look }, pose, T, L, { look: SHIRT6() }); const F = KIDS()[6], J = F.solve({ x, z, y: 0, yaw: yaw + 0.25 * look, scale: 1 }, pose), h = add(J.handL.z, [0, 4, -8]); const fall = max(0, T - 65.2), at = fall ? [h[0] - 12 * fall + 13 * sin(fall * 5), max(4, h[1] - 60 * fall), h[2] - 20 * fall] : h; items.push({ d: depthKey(P, at) - 30, draw: () => { lay(b, () => spot(b, P, at, 60, gold, 0.4 * (1 - open))); photo(b, P, PHOTO1(), at, mul(turn(0, P.yaw + 0.25, 0), turn(-0.25 + 0.9 * min(1.2, fall), 0, 0.12 + 0.6 * sin(fall * 4) * min(1, fall))), 19, L, 0.1); } }); }
        else if (ent < 0.5) kid(items, b, P, i, { x, z, yaw }, going ? cycle('walk', T * 0.9 + k * 0.3) : idle(LOOKUP, T, i), T, L, { look: i === 6 ? SHIRT6() : undefined });
        if (ent >= 0.5) kid(items, b, P, i, { x: g[0], y: up, z: g[1] + leave, yaw: last ? PI : yaw }, last ? blend(cycle('walk', T * 0.85 + k * 0.33), sym2({ ...poses.stand, armL: [0, 0, 0.4], head: [0.2, 0, 0] }), rise(T, 70.4, 71.2)) : idle(poses.stand, T, i), T, L, { dark: true }); });
      if (!near && !last) for (const [i, x, z] of [[0, -40, -470], [1, -190, -430], [2, 110, -480], [3, -270, -500], [4, 210, -440]]) kid(items, b, P, i, { x, z: z + ZC, yaw: PI }, i === 0 ? blend(idle(LOOKUP, T, i), STOP, rise(T, 57.4, 58.6)) : idle(LOOKUP, T, i), T, L, { look: i === 1 ? JACKET1() : undefined });
      if (last) items.push({ d: 20, draw: () => { lay(b, () => spill(b, P, [4, 1, 84 + ZC], 90, gold, 0.34)); photo(b, P, PHOTO1(), [6, 3, 74 + ZC], mul(turn(0, 0.34, 0), turn(PI / 2 - 0.1, 0, 0)), 44, lamps({ sun: { dir: [0, 1, -0.4], col: '#ffe2b0', power: 0.7 }, sky: '#a8b8ff', ground: '#8080a0', amb: 1 }), 0.1); } });
    } });
    motes(c, P, T, '#cbb0ff', 60, 0.5 * pool, 700); if (T > 74) veilOf(c, X, Y, '#07080e', rise(T, 74.4, 76));
  }
  // ---- Act 2. ----
  // Light with a body: from one place in the world to another, w wide.
  function ray(c, P, a, b, w, a1, col = violet) {
    if (a1 <= 0) return; const q = [a, b].map(P.view); if (q[0][2] < 12 && q[1][2] < 12) return; const cut = (u, v) => { const k = (14 - u[2]) / (v[2] - u[2]); return [0, 1, 2].map(i => u[i] + (v[i] - u[i]) * k); }; if (q[0][2] < 14) q[0] = cut(q[0], q[1]); if (q[1][2] < 14) q[1] = cut(q[1], q[0]);
    const [A, B] = q.map(P.screen), n = norm([B[1] - A[1], A[0] - B[0], 0]), wa = min(700, w * P.f / q[0][2]), wb = min(700, w * P.f / q[1][2]); lay(c, () => { for (const [k, cc, aa] of [[2.6, col, 0.16], [1.5, col, 0.3], [0.8, cold, 0.55], [0.36, white, 0.9]]) poly(c, [[A[0] + n[0] * wa * k, A[1] + n[1] * wa * k], [B[0] + n[0] * wb * k, B[1] + n[1] * wb * k], [B[0] - n[0] * wb * k, B[1] - n[1] * wb * k], [A[0] - n[0] * wa * k, A[1] - n[1] * wa * k]], rgba(cc, aa * a1)); });
  }
  const C2 = { run: 76, turn: 82.4, shot: 88.4, fall: 94, dark: 107, eyes: 110.4, room: 117, sky: 125, fal: 131, lion: 139, dol: 147, land: 154 };
  // The dart the three leave in, standing on the pad.
  const SHIP = { at: [0, 0, PAD[2] - 120], scale: 5.2 }, shipLegs = lazy(() => { const s = mats.metal('#5a5474'); return join(...[[0, -30], [-20, 34], [20, 34]].map(([x, z]) => tube([[x, 2, z], [x * 1.5, -16, z * 1.3], [x * 1.6, -30, z * 1.4]], 2.4, 7, s)), move(block(18, 1.6, 44, s, { bevel: 0.5 }), { at: [0, -18, -52], turn: [0.62, 0, 0] })); });
  const shipAt = up => ({ at: [0, 30 * 5.2 + 2600 * up * up, SHIP.at[2] - 900 * up * up], scale: 5.2, turn: [-0.3 * min(1, up * 3), PI, 0] });
  const GUN = lazy(() => join(lathe([[5.6, -31], [7.4, -29], [8, -8], [6.6, 0], [0, 1]], 12, mats.metal('#4a4463')), lathe([[0, -34], [4.4, -33.4], [5.4, -30.6], [5.4, -29]], 12, mats.glow('#d9b8ff'))));
  const GUNKID = lazy(() => figure('person', { look: DARKS()[1], tall: TALL[6], build: BUILD[6], drop: ['cap'], add: { head: join(HEADS[6](), VISOR()), chest: join(...sides.map(s => move(block(12, 5, 15, 'dark', { bevel: 1.6 }), { at: [s * 19, 38, 0], turn: [0, 0, -s * 0.22] }))), foreR: GUN(), hips: loft([{ y: -34, rx: 20, rz: 15, z: 1 }, { y: -10, rx: 17.4, rz: 12.6, z: 0 }, { y: 6, rx: 15.4, rz: 10.8, z: 0 }].map(q => ({ e: 2.6, x: 0, ...q }))).mesh(14, 4, 'jacket') } }));
  const AIMING = { ...poses.stand, armR: [1.56, 0, -0.04], foreR: [0.02, 0, 0], chest: [0, 0.16, 0], head: [0, -0.1, 0], legL: [0.12, 0, 0.12], legR: [-0.16, 0, -0.1] }, WIDE = sym2({ chest: [-0.06, 0, 0], head: [-0.06, 0, 0], armL: [0.12, 0, 1.5], foreL: [0.1, 0, 0], legL: [0, 0, 0.26], shinL: [0, 0, 0] });
  const CROUCH = sym2({ ...poses.kneel, chest: [-0.5, 0, 0], head: [-0.1, 0, 0], armL: [1.5, 0, 0.5], foreL: [1.7, 0, 0] }), GRIEF = { ...poses.kneel, chest: [-0.55, 0, 0], head: [-0.55, 0, 0], armL: [0.9, 0, 0], foreL: [0.5, 0, 0], armR: [0.9, 0, 0], foreR: [0.5, 0, 0] };
  const THREEX = [-160, 0, 160], TRIO = [[0, -132, -2004], [2, -236, -1948], [4, 158, -1982]], GUNZ = PAD[2] + 130;
  function theThree(items, c, P, T, L, up = 0) {
    const Be = beams(L, P.pos), sp = shipAt(up); put(items, c, P, dartMesh(), sp, Be, { from: [0, 160, SHIP.at[2]] }); if (up < 0.02) put(items, c, P, shipLegs(), { ...sp, turn: [0, PI, 0] }, Be, { from: [0, 40, SHIP.at[2] + 60] }); items.push({ d: depthKey(P, sp.at) - 30, draw: () => lay(c, () => spot(c, P, add(sp.at, [0, 0, -300]), 420, violet, 0.4 + 0.3 * min(1, up * 4))) });
  }
  const padCam = lazy(() => shots([[76, [10, 128, -760], [0, 104, -1500]], [79, [-30, 118, -1110], [0, 110, -2100]], [82.4, [-10, 150, -1600], [0, 122, -2500]]]));
  function act2(b, c, T, X, Y, o) {
    const H = HOURS.dusk;
    if (T < C2.shot) {
      const close = T > 85.4, turned = rise(T, 82.6, 84.4), raise = rise(T, 86.2, 88), P = T < C2.turn ? padCam()(T, 0.8) : close ? aim([-70 + 5 * (T - 85.4), 132, GUNZ + 190], [6, 140, GUNZ], 0, { f: wide() ? 860 : 640 }) : aim([-10 + 6 * (T - 82.4), 168, -1590], [0, 112, -2460], 0, { f: wide() ? 960 : 700 });
      island(b, c, P, T, X, Y, { hour: H, L: close ? lampsOf(H, { sun: { dir: [-0.5, 0.45, 0.8], col: '#d8a8d0', power: 0.6 } }) : null, floor: (g, Q, L) => { if (T < 85.4) for (const i of STAY) kidShadow(g, Q, i, runAt(i, T), poses.stand, L, { a: 0.2 }); }, fill: (items, L, B) => {
        theThree(items, b, P, T, L); LEAVE.forEach((i, k) => { const x = THREEX[k], yaw = lerp(0, PI, turned), F = k === 1 ? GUNKID() : DARKKIDS()[k], pose = k === 1 ? blend(idle(poses.stand, T, i), AIMING, raise) : idle(poses.stand, T, i), z = GUNZ - (k === 1 ? 0 : 40), v = P.view([x, 90, z]); if (v[2] > 12) items.push({ d: hypot(...v), draw: () => { const q = F.draw(b, P, { x, y: 0, z, yaw, scale: 1 }, pose, T, { L }); if (k === 1 && q && raise > 0.4 && q.joints.handR) lay(b, () => glow(b, q.joints.handR[0], q.joints.handR[1], (30 + 90 * rise(T, 87, 88.4)) * P.f / v[2], '#c9a4ff', rise(T, 86.8, 88.4))); } }); });
        for (const i of STAY) { const w = runAt(i, T), stop = rise(T, 82, 82.8); kid(items, b, P, i, w, blend(cycle('run', T * 1.75 + i * 0.27), idle(i === 0 ? STOP : poses.stand, T, i), stop), T, L, { look: i === 1 ? JACKET1() : undefined }); }
      } });
    } else if (T < C2.fall) { // the shot the whole key is built round: from behind the ones who are being kept safe
      const t = T - C2.shot, P = STAND(t); stand1(b, c, P, T, t, X, Y);
    } else if (T < C2.dark) { // the drone lies on its side, still recording
      const t = T - C2.fall, spin = 1 - rise(t, 0, 1.5), roll = PI / 2 * rise(t, 0, 1.4) + 4.4 * spin * (1 - rise(t, 0.2, 1.5)), y = 15 + 70 * spin * spin, up = rise(t, 3.4, 8.6), P = aim([-150, y, -1868], [30, y + 34 - 60 * spin, -2300], 0, { f: wide() ? 640 : 560 }), kn = rise(t, 1.2, 2.6);
      for (const g of [b, c]) { g.save(); g.rotate(roll); }
      island(b, c, P, T, X, Y, { hour: H, big: true, floor: (g, Q, L, B) => { for (let i = 0; i < 26; i++) space.ringOn(g, Q, -150 + (noise(i) - 0.5) * 900, -1980 - noise(i + 4) * 700, 24 * frac(T * 0.9 + noise(i + 7)), rgba('#ffd2c0', 0.35 * (1 - frac(T * 0.9 + noise(i + 7)))), 1.4, 1, 14); }, fill: (items, L, B) => {
        theThree(items, b, P, T, L, up * 0.95); for (const [i, x, z] of [[0, 34, -2098], [2, 150, -2140], [4, -42, -2170]]) { const from = TRIO.find(q => q[0] === i); kid(items, b, P, i, { x: lerp(from[1], x, kn), z: lerp(from[2], z, kn), yaw: rig.face([x, 0, z], [44, 0, -2132]) }, kn < 1 ? blend(cycle('run', T * 1.6), GRIEF, rise(kn, 0.6, 1)) : { ...GRIEF, chest: [-0.55 + 0.04 * sin(T * 3 + i), 0, 0] }, T, L); }
        items.push({ d: depthKey(P, [40, 8, -2120]) - 40, draw: () => coatOnFloor(b, P, [34, 3, -2076], L) });
        const kf = rise(t, 0.3, 1.2), kp = { at: [-92 + 0 * kf, 5, -1960], R: mul(turn(0, 0.9, 0), turn(-PI / 2 + 0.55, 0, 0)), s: KEYSEAT }; items.push({ d: 60, draw: () => drawKey(b, P, kp, B) });
      } });
      rain(c, X, Y, T, rise(t, 2, 5)); for (const g of [b, c]) g.restore();
      cracks(c, X, Y, 1); veilOf(c, X, Y, '#d9c6ff', 0.3 * (1 - rise(t, 0, 1.1))); veilOf(c, X, Y, '#0b0a18', 0.12 + 0.34 * rise(t, 6, 11)); iris(c, X, Y, 1 - rise(t, 9.4, 11.7));
    } else if (T < C2.eyes) veilOf(c, X, Y, '#07080e', 1);
    else if (T < C2.room) { eyesUp(b, c, T, X, Y, { who: LEFT, hour: HOURS.morning, t0: C2.eyes, look: i => COATS()[i], wave: 0 }); cracks(c, X, Y, 0.35); iris(c, X, Y, rise(T, C2.eyes, C2.eyes + 1.5)); }
    else if (T < C2.sky) after(b, c, T, X, Y);
    else war(b, c, T, X, Y);
    const seen = T < C2.fall ? rise(T, 76.6, 77.6) * (1 - (T > 85.4 && T < 88.4 ? 1 : 0)) : T < C2.dark ? 1 : T < C2.eyes ? 1 : T < C2.room ? 1 : 0;
    if (seen) finder(c, X, Y, T, { a: seen * (T > C2.dark - 1 && T < C2.eyes ? 0.8 : 1), stopped: T > 105 && T < C2.eyes + 0.6, date: T < 107.6 ? "'86  2 18" : T > 110 ? "'88  2 27" : dateRoll(T) });
    if (T < 77.2) veilOf(c, X, Y, '#07080e', 1 - rise(T, 76, 77.2));
  }
  const dateRoll = T => { const u = rise(T, 107.6, 110), d = floor(u * 739) , y = d < 317 ? 86 : d < 682 ? 87 : 88, m0 = (49 + d) % 365, m = floor(m0 / 30.5) + 1, day = floor(m0 % 30.5) + 1; return "'" + y + ' ' + String(min(12, m)).padStart(2, ' ') + ' ' + String(day).padStart(2, '0'); };
  const runAt = (i, T) => { const x = [-70, 64, 0, -128, 126][i], z = [-1080, -980, -1130, -900, -950][i], u = clamp((T - 76) / 6.6, 0, 1), e = u - 0.12 * u * u * u; return { x: lerp(x, [-96, -10, 60, 150, 236][i] - 50, u), z: z - 1100 * e, yaw: 0 }; };
  function coatOnFloor(c, P, at, L) { sheet(c, P, (a, d) => [at[0] + (a - 0.5) * 80 + 8 * sin(d * 5), at[1] + 7 * abs(sin(a * 7 + d * 3)) * (1 - abs(a - 0.5)), at[2] - (d - 0.5) * 74 + 6 * sin(a * 6)], cloth6(), { nu: 10, nv: 8, L, back: cloth6(), m: mats.cloth(white, { two: true }) }); }
  function rain(c, X, Y, T, a) { if (a <= 0) return; c.strokeStyle = rgba('#cfd6f2', 0.32 * a); c.lineWidth = 2; c.beginPath(); const R = hypot(X, Y); for (let i = 0; i < 240; i++) { const x = (noise(i) * 2 - 1) * R, u = frac(noise(i + 9) + T * (1.5 + noise(i + 3))), y = (u * 2 - 1) * R, l = 30 + 46 * noise(i + 5); c.moveTo(x, y); c.lineTo(x - l * 0.12, y + l); } c.stroke(); }
  // The lens broke when it hit the ground.
  const crackPts = lazy(() => Array.from({ length: 11 }, (_, i) => { const a = i * 0.571 * 2 + noise(i) * 0.4, out = []; let r = 6, q = a; for (let j = 0; j < 9; j++) { out.push([cos(q) * r, sin(q) * r]); r += 40 + 90 * noise(i * 9 + j) + j * 22; q += (noise(i * 5 + j * 3) - 0.5) * 0.36; } return out; }));
  function cracks(c, X, Y, a) { if (a <= 0) return; c.save(); c.translate(X * 0.46, -Y * 0.36); c.globalAlpha *= a; for (const p of crackPts()) { line(c, p, 'rgba(8,10,22,.6)', 5); line(c, p, 'rgba(232,246,255,.7)', 1.8); for (let j = 2; j < 7; j += 2) line(c, [p[j], [p[j][0] + 70 * (noise(j + p[1][0]) - 0.5), p[j][1] + 80 * (noise(j + p[1][1]) - 0.3)]], 'rgba(232,246,255,.5)', 1.4); } c.restore(); }
  // Two friends step in. The robot will stand here too, in the same frame, sixteen times their size.
  const STAND = t => aim([0, 58 - 10 * rise(t, 0, 4), -1826 - 14 * rise(t, 0, 6)], [0, 108, -2400], 0, { f: wide() ? 620 : 520 });
  function stand1(b, c, P, T, t, X, Y) {
    const inn = rise(t, 0.9, 2.5), fire = rise(t, 2.2, 3.3), gone = 0, li = fire * (1 - gone), muzzle = [30, 122, GUNZ + 74], hit = [0, 118, -2150], H = HOURS.dusk, L = lampsOf(H, { power: 0.5, points: [{ at: [0, 120, -2196], col: '#d9c2ff', power: 3.1 * li, reach: 260 }] });
    island(b, c, P, T, X, Y, { hour: H, L, floor: (g, Q) => { spill(g, Q, [0, 2, -2160], 620, '#c9a8ff', 0.8 * li); lay(g, () => { for (const [x, w] of [[-60, 46], [60, 44]]) face(g, Q, [[x - w * 0.5, 2, -2076], [x + w * 0.5, 2, -2076], [x * 2.6 + w * 2, 2, -1800], [x * 2.6 - w * 2, 2, -1800]], rgba('#120c26', 0.6 * li * inn)); }, 'source-over'); }, fill: (items, L2, B) => {
      theThree(items, b, P, T, L2); LEAVE.forEach((i, k) => { const F = k === 1 ? GUNKID() : DARKKIDS()[k], x = THREEX[k] * 1.5, z = GUNZ - (k === 1 ? 0 : 60); items.push({ d: depthKey(P, [x, 90, z]), draw: () => F.draw(b, P, { x: k === 1 ? 24 : x, y: 0, z, yaw: PI, scale: 1 }, k === 1 ? AIMING : idle(poses.stand, T, i), T, { L: L2 }) }); });
      items.push({ d: depthKey(P, [0, 120, -2200]), draw: () => { ray(b, P, muzzle, mid(muzzle, [0, 124, -2168], rise(t, 2.1, 2.7)), 17, li); lay(b, () => { spot(b, P, [0, 122, -2180], 560, '#b48cff', 0.75 * li); spot(b, P, [0, 122, -2180], 230, cold, 0.85 * li); }); } });
      for (const [i, s] of [[1, -1], [3, 1]]) { const u = inn, x = lerp(s * 520, s * 60, u), z = lerp(-1930, -2076, u), pose = u < 1 ? blend(cycle('run', T * 1.8 + i), WIDE, rise(u, 0.55, 1)) : { ...WIDE, chest: [-0.06 - 0.08 * li + 0.02 * sin(T * 21) * li, 0, 0] }; kid(items, b, P, i, { x, z, yaw: lerp(s * -1.1, 0, rise(u, 0.5, 1)) }, pose, T, L2, { look: i === 1 ? JACKET1() : undefined }); }
      for (const [i, x, z] of TRIO) kid(items, b, P, i, { x, z, yaw: x * 0.0012 }, blend(poses.stand, { ...CROUCH, head: [0.1 + 0.05 * sin(T + i), 0, 0] }, rise(t, 0.4, 1.5)), T, L2);
    } });
    lay(c, () => { for (let i = 0; i < 90; i++) { const u = frac(T * 0.5 + noise(i)), a = noise(i + 6) * tau, r = 60 + 900 * u, q = P.proj([cos(a) * r * 0.7, 122 + sin(a) * r * 0.5, -2170 + 320 * u]); if (q) disc(c, q[0], q[1], 1.5 + 3.5 * noise(i + 2), rgba('#e4d2ff', 0.8 * li * (1 - u))); } });
    veilOf(c, X, Y, '#d9c6ff', 0.3 * rise(t, 3, 5.4));
  }

  // ---- Two years on. ----
  const stand0 = { stand: 1 };
  function giantsOutside(items, b, P, T, B) {
    machine3(items, b, P, falconAt({ at: [-560, 330, -1240], turn: [0.1, 2.5, 0], scale: 2.4 }, T, { flap: 0.05, rate: 1.4 }), B); machine3(items, b, P, lionAt({ at: [40, 0, -1100], turn: [0, 2.9, 0], scale: 1.9 }, 0.1, stand0), B); machine3(items, b, P, dolphinAt({ at: [640, 240, -1080], turn: [0, 2.2, 0], scale: 2.2 }, T, { rate: 1.2 }), B);
  }
  function after(b, c, T, X, Y) {
    const t = T - C2.room, P = afterCam()(T, 0.76), alarm = rise(T, 122, 123.6);
    const H = blendHour(HOURS.morning, HOURS.war, rise(T, 121, 124)); room(b, c, P, T, X, Y, { hour: H, noFish: true, outside: (L, B) => { const out = []; giantsOutside(out, b, P, T, B); paint(out); }, fill: (items, L, B) => {
      for (const [x, z] of [[-150, -168], [-60, -178], [30, -180], [120, -170], [206, -150]]) put(items, b, P, stoolMesh(), { at: [x, 0, z] }, B);
      items.push({ d: depthKey(P, [-60, 62, -178]) - 26, draw: () => sheet(b, P, (a, d) => { const k = 2 * abs(a - 0.5), v = d; return [-60 + (a - 0.5) * 58, 64 - 26 * max(0, v - 0.55) * 2 - 8 * k * k, -160 - 40 * min(v, 0.55) - 4 * v]; }, cloth6(), { nu: 8, nv: 8, L, back: cloth6(), m: mats.cloth(white, { two: true }) }) });
      machine3(items, b, P, dolphinAt({ at: [120, 72, -170], turn: [0, 2.6, 0], scale: 0.1 }, 0), B, { bias: 30 });
      for (const [i, x, z, yaw] of [[0, -250, -326, 0.5], [2, -150, -372, 0.3], [4, -330, -250, 0.8]]) kid(items, b, P, i, { x, z, yaw }, idle(i === 0 ? { ...LOOKUP, armL: [0.9, 0, 0.1], foreL: [1.2, 0, 0] } : LOOKUP, T, i), T, L);
      drone(items, b, P, { at: [-66 + 16 * sin(T), 206 + 6 * sin(T * 1.7), -250], turn: [0.06, 0.4 + 0.2 * sin(T * 0.8), 0] }, T, B);
    } }); if (alarm > 0) lay(c, () => { c.fillStyle = rgba('#8a5cff', 0.1 * alarm); c.fillRect(-X, -Y, 2 * X, 2 * Y); });
  }
  const afterCam = lazy(() => shots([[117, [96, 116, -62], [64, 66, -180]], [119.6, [6, 118, -66], [-50, 70, -200]], [122.4, [20, 150, 70], [-150, 190, -420]], [125, [30, 158, 60], [-150, 235, -520]]]));

  // ---- The invasion. Whatever anyone is about to do, the machine has already hung in the air in glass. ----
  const ENGW = { at: [350, 2500, 1500], scale: 3.1 }, AHEAD = 1.15;
  const EYE = () => ENGW.at;
  // The dive, the run and the leap, as places over time; the glass copy is the same path a little later.
  const falWay = lazy(() => route([[125, [-560, 330, -1240]], [126.6, [-560, 420, -1240]], [128.4, [-900, 760, -900]], [130.6, [-1500, 1300, 200]], [132.6, [-800, 1500, 600]], [134.4, [350, 1240, 60]], [136.4, [900, 1000, -900]], [138, [620, 720, -1300]], [139.6, [900, 260, -1900]], [141, [1080, 40, -2060]]]));
  const lionWay = lazy(() => route([[138.6, [420, 0, -250]], [140.2, [60, 0, -640]], [141.6, [-20, 0, -1080]], [143.2, [30, 0, -1500]], [144.8, [-20, 0, -1900]], [146.2, [30, 0, -2160]], [147.6, [80, 0, -2290]]]));
  const dolWay = lazy(() => route([[146.6, [980, -420, -2560]], [148.2, [760, -260, -2500]], [149.4, [470, 260, -2360]], [150.6, [90, 560, -2120]], [152, [-330, 500, -1800]], [153.4, [-760, 150, -1560]], [154.6, [-1090, -20, -1400]]]));
  const HITS = { fal: 136.9, lion: 146, dol: 152 };
  const going = (way, t, dt = 0.14) => norm(sub(way(t + dt), way(t - dt)));
  const noseTo = d => { const z = d.map(v => -v), x = norm(cross([0, 1, 0], z)), y = cross(z, x); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; };
  const bankOf = (way, t) => { const a = going(way, t - 0.3), b2 = going(way, t + 0.3); return clamp((a[0] * b2[2] - a[2] * b2[0]) * 1.1, -0.9, 0.9); };
  const flying = (way, t, s) => ({ at: way(t), R: mul(noseTo(going(way, t)), turn(0, 0, -bankOf(way, t))), scale: s });
  // Where the head frame is: in the claws, in the jaws, on the beak, on the ground.
  const REST = [-690, 142, -330];
  function headAt(T) {
    const F = falWay(), L = lionWay(), D = dolWay(), claw = t => { const p = flying(F, t, 2.4); return { at: placeP(p, [0, -118, -6]), R: mul(p.R, turn(0.4, 0, 0)) }; }, jaw = t => { const m = lionAt({ at: L(t), R: noseTo(going(L, t)), scale: 1.9 }, t * 1.7, {}); return { at: add(m.jaws, [0, -16, 0]), R: mul(m.mouth.R, turn(PI / 2, 0, 0)) }; }, beak = t => { const p = flying(D, t, 2.2); return { at: placeP(p, [0, 34, -190]), R: mul(p.R, turn(0.3, 0, t * 1.4)) }; };
    const toss = (a, b, t0, t1, up, spin) => { const u = clamp((T - t0) / (t1 - t0), 0, 1); return { at: add(mid(a.at, b.at, u), [0, 1, 0], up * 4 * u * (1 - u)), R: mul(slerpR(a.R, b.R, u), turn(spin * u * tau, 0, 0)) }; };
    if (T < 137.1) return claw(max(T, 126.4)); if (T < 140.2) return toss(claw(137.1), jaw(140.2), 137.1, 140.2, 60, 2); if (T < 146.1) return jaw(T); if (T < 149) return toss(jaw(146.1), beak(149), 146.1, 149, -40, 1); if (T < 152.1) return beak(T);
    return toss(beak(152.1), { at: REST, R: mul(turn(0, 2.4, 0), turn(-0.5, 0, 0)) }, 152.1, 154.4, 260, 2);
  }
  const DARTS = 26, dartWay = (i, T) => { const a = T * (0.24 + 0.16 * noise(i)) * (i % 2 ? 1 : -1) + noise(i + 3) * tau, r = 900 + 1700 * noise(i + 8), y = 520 + 1150 * noise(i + 1) + 120 * sin(T * 0.9 + i); return [cos(a) * r, y, sin(a) * r * 0.9 - 300, a + (i % 2 ? 0 : PI)]; };
  function darts(items, c, P, T, B, n = DARTS) { for (let i = 0; i < n; i++) { const [x, y, z, a] = dartWay(i, T), v = P.view([x, y, z]); if (v[2] < 60 || abs(v[0]) > v[2] * 2) continue; put(items, c, P, v[2] > 1100 ? dartFar() : dartMesh(), { at: [x, y, z], turn: [0.12 * sin(T + i), PI - a, 0.4], scale: 1.5 }, B); } }
  function lock(items, c, P, at, T, a, r) { if (a <= 0) return; items.push({ d: depthKey(P, at) - r, draw: () => { const q = P.proj(at); if (!q) return; const R = min(420, r * P.f / q[2]) * (1.5 - 0.5 * a); ray(c, P, EYE(), at, 5, 0.32 * a); c.save(); c.translate(q[0], q[1]); c.rotate(T * 0.7); c.globalAlpha *= a; c.lineCap = 'butt'; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(0, 0, R, k * PI / 2 + 0.25, k * PI / 2 + 1.1); c.lineWidth = 7; c.strokeStyle = rgba(violet, 0.55); c.stroke(); c.lineWidth = 2.4; c.strokeStyle = cold; c.stroke(); } c.restore(); } }); }
  const strike = (items, c, P, at, T, t0) => { const a = rise(T, t0 - 0.28, t0) * (1 - rise(T, t0 + 0.7, t0 + 1.3)); if (a > 0) items.push({ d: depthKey(P, at) - 200, draw: () => { ray(c, P, EYE(), at, 46, a); lay(c, () => spot(c, P, at, 420, violet, 0.6 * a)); } }); };
  function engineIn(items, c, P, T, o = {}) { const p = { ...ENGW, ...(o.p || {}) }, Be = beams(lamps({ sun: { dir: [-0.5, 0.4, -0.7], col: '#ffe0d0', power: 0.7 }, sky: '#a08cd8', ground: '#6a4a8a', amb: 0.62, rim: cold, haze: ['#6d5a80', 3000, 12000, 0.4] }), P.pos); items.push({ d: depthKey(P, p.at) + 900, draw: () => engineGlow(c, P, p, 0.8) }); machine3(items, c, P, engineAt(p, T, o), Be); }
  const relayCam = lazy(() => { const F = falWay(), L = lionWay(), D = dolWay(); return T => {
    const k = wide() ? 1 : 0.74; if (T < 129) return aim([-1050 + 30 * (T - 125), 120, -2050], mid([-330, 560, -900], [-700, 800, -700], rise(T, 126.6, 129)), 0, { f: 640 * k });
    if (T < 138.4) { const a = F(T), g = going(F, T), s = cross([0, 1, 0], g), w = add(add(add(a, g, -640), s, lerp(980, -900, rise(T, 131.5, 135))), [0, 1, 0], 330); return aim(w, add(a, g, 330), 0, { f: 680 * k }); }
    if (T < 146.8) { const a = L(T), z = lerp(-1230, a[2] - 1020, rise(T, 139.8, 141.4)); return aim([lerp(300, -500, rise(T, 139.2, 141)), lerp(150, 120, rise(T, 140, 142)), max(-3150, z)], add(a, [0, lerp(420, 200, rise(T, 138.6, 140)), -120]), 0, { f: lerp(640, 800, rise(T, 140, 142)) * k }); }
    if (T < 153.2) { const a = D(T); return aim([-520 + 30 * (T - 147), -84, -3260], add(mid(a, [60, 160, -2200], 0.42), [0, 60, 0]), 0, { f: 660 * k }); }
    return aim([-880, 74, -760 + 6 * (T - 153)], add(headAt(T).at, [0, lerp(60, 70, rise(T, 154, 156)), 0]), 0, { f: lerp(560, 640, rise(T, 154, 157)) * k });
  }; });
  function war(b, c, T, X, Y) {
    const cut = T < 129 ? 0 : T < 138.4 ? 1 : T < 146.8 ? 2 : T < 153.2 ? 3 : 4, P = relayCam()(T), H = HOURS.war;
    island(b, c, P, T, X, Y, { hour: H, clearing: cut === 2 ? (x, z) => x < -240 && z < -900 : null, fill: (items, L, B) => {
      engineIn(items, b, P, T, { p: { at: [350, 2500 + 1800 * (1 - rise(T, 123, 128)), 1500] } }); darts(items, b, P, T, B);
      const F = falWay(), Lw = lionWay(), D = dolWay(), head = headAt(T);
      headOf(items, b, P, { at: head.at, R: head.R, scale: RS * 0.72 }, B, { bias: T > 154 ? 240 : 30, shine: 1 });
      if (cut < 2 || T < 142) { const hurt = rise(T, HITS.fal, HITS.fal + 0.5), p = flying(F, T, 2.4); if (T < 126.4) p.R = turn(0.1 * (1 - rise(T, 125.4, 126.4)), 2.5, 0); else if (T < 128) p.R = slerpR(turn(0, 2.5, 0), noseTo(going(F, T)), rise(T, 126.4, 128)); if (hurt) p.R = mul(p.R, turn(0, 0, 0.9 * hurt * sin((T - HITS.fal) * 3))); machine3(items, b, P, falconAt(p, T, { flap: T < 129 ? 0.5 : 0.24, rate: T < 129 ? 7 : 4.4, grab: T < 137.1, fold: 0.4 * hurt }), B);
        if (T > 130 && T < HITS.fal + 0.2) { const g = flying(F, T + AHEAD, 2.4), a = rise(T, 130, 131.4); machine3(items, b, P, falconAt(g, T + AHEAD, { flap: 0.24, rate: 4.4 }), B, { glass: 1.7 * a }); lock(items, b, P, g.at, T, rise(T, 133, 135.2), 330); }
        strike(items, b, P, F(HITS.fal + 0.05), T, HITS.fal); burst(items, b, P, F(HITS.fal), T - HITS.fal, 260, 3); if (hurt && T < 141) for (let i = 0; i < 7; i++) burst(items, b, P, F(HITS.fal + i * 0.55), T - HITS.fal - i * 0.55, 110, i * 7); }
      if (cut === 1) { for (const [t0, i] of [[132, 2], [134.6, 5]]) { const w = F(t0 + 0.34), q = add(w, [180 * (i - 3), 60, 240]); burst(items, b, P, q, T - t0, 170, i); if (T < t0) put(items, b, P, dartMesh(), { at: add(q, [0, 0, (t0 - T) * -260]), turn: [0, PI, 0], scale: 1.6 }, B); } }
      if (T > 138.4 && T < 156) { const st = rise(T, HITS.lion + 0.1, HITS.lion + 1.3), at = Lw(T), p = { at, R: noseTo(going(Lw, min(T, 146.4))), scale: 1.9 }, hop = 150 * swell(T, 138.9, 1.5); machine3(items, b, P, lionAt({ ...p, at: add(at, [0, hop, 0]) }, T * 1.7 * (1 - st * 0.0), { stand: st, crouch: st * 0.75, low: 56 * st, nod: -0.3 * st, open: T < 140.2 ? rise(T, 139, 139.9) : 0.25, roll: 0.16 * st }), B);
        if (T > 140.8 && T < HITS.lion) { const g = T + AHEAD; machine3(items, b, P, lionAt({ at: Lw(g), R: noseTo(going(Lw, min(g, 146.8))), scale: 1.9 }, g * 1.7, {}), B, { glass: 1.7 * rise(T, 140.8, 142) }); lock(items, b, P, add(Lw(g), [0, 260, 0]), T, rise(T, 143, 144.8), 330); }
        strike(items, b, P, add(Lw(HITS.lion), [0, 250, 0]), T, HITS.lion); burst(items, b, P, add(Lw(HITS.lion), [0, 160, 0]), T - HITS.lion, 240, 9); if (cut === 2) for (let i = 0; i < 22; i++) { const t0 = 140 + i * 0.28; if (T > t0) burst(items, b, P, add(Lw(t0), [(i % 2 - 0.5) * 120, 8, 40]), T - t0, 34, i, { steam: true }); } }
      if (T > 146.6 && T < 156) { const p = flying(D, T, 2.2), hurt = rise(T, HITS.dol, HITS.dol + 0.6); if (p.at[1] > -330) { machine3(items, b, P, dolphinAt({ ...p, R: mul(p.R, turn(0, 0, 1.3 * hurt)) }, T, { arch: 0.7 - 1.1 * hurt }), B); }
        if (T > 147.4 && T < HITS.dol) { const g = flying(D, T + AHEAD, 2.2); machine3(items, b, P, dolphinAt(g, T + AHEAD, { arch: 0.7 }), B, { glass: 1.7 * rise(T, 147.4, 148.8) }); lock(items, b, P, g.at, T, rise(T, 149.4, 151), 330); }
        splash(items, b, P, [600, SEA, -2430], T - 148.5, 3.4); splash(items, b, P, [540, SEA, -2400], T - 149, 2.6); strike(items, b, P, D(HITS.dol), T, HITS.dol); burst(items, b, P, D(HITS.dol), T - HITS.dol, 230, 12); splash(items, b, P, [-1040, SEA, -1440], T - 154.5, 3); }
      if (cut === 4) { crowd(items, b, P, T, L); burst(items, b, P, [REST[0], 20, REST[2]], T - 154.4, 90, 4, { steam: true }); drone(items, b, P, { at: add([-770, 330, -400], [60 * (1 - rise(T, 154.6, 156)), 170 * (1 - rise(T, 154.6, 156)), 10 * sin(T * 2)]), turn: [0.5, -2.2, 0] }, T, B); }
    } });
    motes(c, P, T, '#ffd0b0', 70, 0.5, 900); if (cut === 4) veilOf(c, X, Y, '#07080e', rise(T, 157, 158));
  }
  // The people in the shelter: academy staff and children, and the three.
  const FOLK = lazy(() => [['#6f8f5a', '#2a1c14', 1], ['#b06a5a', '#7a7a80', 1], ['#5a7ab0', '#1d1b22', 0.62], ['#d8b060', '#5a3a20', 0.66], ['#8a6aa0', '#3a2a20', 0.98], ['#5f9a9a', '#c9c4bc', 0.96]].map(([jacket, hair, s], i) => ({ F: figure('person', { look: { jacket, hair, skin: SKIN[(i * 3) % 8], trousers: '#3c4256', tie: jacket }, drop: ['cap', 'badge'] }), s })));
  function crowd(items, c, P, T, L, o = {}) { FOLK().forEach(({ F, s }, i) => { const [x, z] = [[-1130, -560], [-1160, -500], [-1090, -520], [-1100, -340], [-1140, -300], [-1190, -420]][i], v = P.view([x, 90, z]); if (v[2] < 14) return; items.push({ d: hypot(...v), draw: () => F.draw(c, P, { x, y: 0, z, yaw: -PI / 2 + 0.2 * (i % 3 - 1), scale: s }, blend(poses.stand, { ...CROUCH, head: [0.12, 0, 0] }, i % 2 ? 0.92 : 0.6), T + i, { L }) }); }); for (const [i, x, z] of [[0, -1010, -470], [2, -1006, -376], [4, -1040, -420]]) if (o.three !== false) kid(items, c, P, i, { x, z, yaw: -PI / 2 }, o.pose?.[i] || idle(blend(poses.stand, LOOKUP, 1), T, i), T, L); }
  // ---- Act 3. ----
  const C3 = { fight: 158, eye: 169.5, stand: 178, fire: 180.4, crack: 187.4, glass: 191, head: 201.5, giant: 211, blow: 220.6, calm: 227.5, pose: 234, click: 242.4 };
  const ENGP = lazy(() => route([[158, [1500, 2350, 900]], [168, [1700, 2300, 700]], [172.5, [3500, 1650, -300]], [176, [4100, 1400, -420]], [212, [4100, 1400, -420]], [219, [3500, 1550, -420]], [260, [3500, 1550, -420]]]));
  const engNow = T => ({ at: ENGP()(T), scale: 3.1 });
  const SHOT = [1250, 0, -420], ROBP = lazy(() => route([[158, [-200, 0, -950]], [160.4, [120, 0, -700]], [161.6, [330, 0, -480]], [164, [180, 0, -560]], [166.4, [560, 0, -300]], [168, [420, 0, -420]], [178.7, [420, 0, -420]], [180.4, SHOT], [201, SHOT], [213, SHOT], [216, [1700, 0, -420]], [219.4, [2250, SEA, -420]], [260, [2250, SEA, -420]]]));
  const eastYaw = -PI / 2; // facing the sea and the machine; the shelter is behind its back
  const SWING = { hips: [0, -0.5, 0], chest: [-0.12, -0.5, 0], armR: [1.75, 0, -0.1], foreR: [0.05, 0, 0], armL: [0.5, 0, 0.4], foreL: [1.7, 0, 0], legL: [0.5, 0, 0.16], shinL: [-0.5, 0, 0], legR: [-0.45, 0, -0.14], shinR: [-0.15, 0, 0], footR: [0.35, 0, 0] }, WIND = { hips: [0, 0.4, 0], chest: [0.05, 0.6, 0], armR: [-0.5, 0, -0.5], foreR: [2, 0, 0], armL: [1.2, 0, 0.2], foreL: [0.9, 0, 0], legL: [0.35, 0, 0.18], shinL: [-0.4, 0, 0], legR: [-0.25, 0, -0.2], shinR: [-0.35, 0, 0] }, HURTP = { hips: [0.1, 0.2, 0], chest: [-0.4, 0.3, 0.14], armR: [0.4, 0, -1], foreR: [1.2, 0, 0], armL: [0.8, 0, 0.6], foreL: [1.4, 0, 0], legL: [0.7, 0, 0.2], shinL: [-1, 0, 0], legR: [-0.3, 0, -0.2], shinR: [-0.7, 0, 0] };
  const BSTAND = sym2({ armL: [0.05, 0, 0.14], foreL: [0.16, 0, 0], legL: [0, 0, 0.07], footL: [0, 0, -0.07] }), BWIDE = sym2({ chest: [-0.05, 0, 0], armL: [0.1, 0, 1.42], foreL: [0.12, 0, 0], legL: [0, 0, 0.3], footL: [0, 0, -0.3] }), BKNEEL = { hips: [-0.1, 0, 0], chest: [-0.34, 0, 0], armL: [0.5, 0, 0.3], foreL: [0.8, 0, 0], armR: [0.6, 0, -0.16], foreR: [0.4, 0, 0], legL: [1.5, 0, 0.1], shinL: [-1.45, 0, 0], legR: [0, 0, -0.06], shinR: [-1.5, 0, 0], footR: [-0.6, 0, 0] };
  // The fight as a pose track; the glass robot plays the same track a second early.
  const FIGHT = [[158, 'ready'], [159.8, WIND], [161, SWING, 0.5], [162.2, HURTP, 0.6], [164.4, WIND, 0.2], [166, SWING, 0.6], [167.4, HURTP, 0.6], [169.4, 'ready']];
  const robotIn = (items, c, P, place, pose, B, o = {}) => { const R = o.head ? botAll() : bot(), pl = { scale: RS, y: 0, yaw: 0, ...place }, d = o.d ?? depthKey(P, [pl.x, pl.y + 900, pl.z]), own = o.glass ? B : beams({ ...B.L, amb: B.L.amb + 0.14, rim: '#fff6ee', env: 1.35, sun: { ...B.L.sun, power: B.L.sun.power * 1.3 } }, P.pos); items.push({ d: d - (o.bias || 0), draw: () => paint(R.faces(c, P, pl, pose, null, { beams: own, look: o.glass ? GLASSLOOK : botLook(), alpha: o.glass || 1 })) }); return pl; };
  const boneAt = (pl, pose, b, p, head = true) => { const R = head ? botAll() : bot(), J = R.solve(pl, pose); return R.point(J, b, p); };

  // The glass that hangs over the island when the machine loses count: a robot that struck, friends who ran, three beasts.
  const FROZEN = lazy(() => {
    const list = [], add1 = (M, p) => list.push([M, p]), gl = { x: 2500, y: 0, z: -420, yaw: eastYaw, scale: RS }; for (const q of bot().parts(gl, SWING)) add1(q.M, q.place);
    for (const q of falconAt({ at: [-500, 1420, -900], turn: [0.1, -2, 0.3], scale: 2.4 }, 1.2, { flap: 0.4 })) add1(...q); for (const q of lionAt({ at: [-60, 330, -1300], turn: [0.24, -1.9, 0], scale: 1.9 }, 0.2)) add1(...q); for (const q of dolphinAt({ at: [1750, 760, -1500], turn: [0.3, -1.4, 0], scale: 2.2 }, 1)) add1(...q);
    const pts = []; for (const [M, p] of list) { const R = p.R || turn(...p.turn), n = M.V.length, step = max(1, floor(n / 44)); for (let i = floor(noise(n) * step); i < n; i += step) pts.push(add(p.at, app(R, M.V[i]), p.scale || 1)); } return { list, pts };
  });
  function frozen(items, c, P, T, B, a) { if (a <= 0) return; const G = GLASS, by = FROZEN().list; items.push({ d: 1500, draw: () => paint(by.flatMap(([M, p]) => faces(c, P, inGlass(M), p, null, { beams: B, alpha: a }))) }); }
  function glassCracks(c, P, u) { if (u <= 0) return; const { pts } = FROZEN(), n = pts.length; c.beginPath(); for (let i = 0; i < n; i++) { if (i % 5 || noise(i * 3) > u) continue; for (let k = 1; k < 4; k++) { const a = pts[i], b = pts[(i + k * 3) % n]; if (hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 420) continue; const m = add(mid(a, b, 0.5), [40 * (noise(i + k) - 0.5), 40 * (noise(i * 2 + k) - 0.5), 0]), A = P.proj(a), M = P.proj(m), Q = P.proj(b); if (A && M && Q) { c.moveTo(A[0], A[1]); c.lineTo(M[0], M[1]); c.lineTo(Q[0], Q[1]); } } } c.lineWidth = 2.2; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke(); }
  // The panes it breaks into: under fifty, big enough to follow one of them all the way down.
  const PANES = lazy(() => { const { pts } = FROZEN(), n = 48; return Array.from({ length: n }, (_, i) => { const p = pts[floor((i + 0.5 * noise(i)) * pts.length / n)], sides1 = 4 + floor(noise(i + 40) * 2.99), z = 85 + 150 * noise(i * 3 + 7) ** 1.5; return { p, i, a: noise(i) * tau, v: 40 + 210 * noise(i + 9), e: noise(i + 5), z, cut: Array.from({ length: sides1 }, (_, k) => { const a = (k + 0.6 * noise(i * 7 + k)) * tau / sides1, r = z * (0.65 + 0.5 * noise(i * 5 + k)); return [cos(a) * r, sin(a) * r * (0.7 + 0.5 * noise(i + 60)), 0]; }) }; }); });
  function shards(c, P, age) { // slow: they turn over and fall like leaves
    if (age <= 0) return; const out = 1 - exp(-age * 0.7), list = [];
    for (const q of PANES()) { const { i, p } = q, y = p[1] + (q.e - 0.35) * 160 * out - 24 * age * age * (0.6 + 0.8 * noise(i + 2)); if (y < SEA - 100) continue; const w = [p[0] + cos(q.a) * q.v * out, y, p[2] + sin(q.a) * q.v * out], R = turn(age * (0.45 + 0.8 * noise(i + 3)) + i, age * (0.3 + 0.6 * noise(i + 4)), i + age * 0.2), v = P.view(w); if (v[2] < 60) continue; const S = q.cut.map(u => P.proj(add(w, app(R, u)))); if (S.some(r => !r)) continue; list.push({ S, d: v[2], lit: abs(dot(app(R, [0, 0, 1]), [0.36, 0.48, -0.8])) }); }
    list.sort((a, b) => b.d - a.d); c.lineJoin = 'round';
    for (const { S, lit } of list) { c.beginPath(); S.forEach((r, k) => k ? c.lineTo(r[0], r[1]) : c.moveTo(r[0], r[1])); c.closePath(); c.fillStyle = `rgba(${floor(lerp(120, 236, lit))},${floor(lerp(190, 250, lit))},${floor(lerp(222, 255, lit))},${(0.34 + 0.4 * lit * lit).toFixed(2)})`; c.fill(); c.lineWidth = 1.8; c.strokeStyle = 'rgba(240,252,255,.9)'; c.stroke(); }
  }
  const HOUR3 = T => blendHour(HOURS.war, HOURS.dawn, rise(T, 205, 226));
  const fightCam = T => T < 164.2 ? aim([-1500 + 24 * (T - 158), 46, -2300], [240, 1330, -300], 0, { f: wide() ? 780 : 540 }) : aim([1650, 60, -2250 + 20 * (T - 164)], [420, 1350, -200], 0, { f: wide() ? 660 : 460 });
  const eyeCam = lazy(() => shots([[169.5, [-900, 1450, -1700], [1900, 1350, -300], 620], [174, [-700, 1750, -1350], [2600, 1200, -360], 640], [178.2, [-520, 1850, -1150], [2300, 1100, -400], 640]]));
  const headCam = lazy(() => shots([[201.5, [-900, 260, -1900], [500, 1000, -500], 620], [205, [500, 1500, -2300], [1100, 1900, -500], 640], [208, [2150, 2640, -1350], [1230, 2430, -420], 640], [211, [2280, 2520, -1050], [1240, 2440, -420], 760]]));
  const lastCam = T => T < 216.2 ? aim([1700, 26, -1900 + 14 * (T - 211)], [lerp(1300, 1700, rise(T, 213, 216)), 1420, -420], 0, { f: wide() ? 520 : 380 }) : T < 222 ? aim([1700 - 20 * (T - 216), 900, -3000], [2900, 1450, -420], 0, { f: wide() ? 620 : 420 }) : aim([700, 1300 - 60 * (T - 222), -3500 + 50 * (T - 222)], [3000, 800, -300], 0, { f: wide() ? 600 : 420 });
  // Its rings come off one at a time and go down into the sea.
  const fallOf = T => i => { const t = max(0, T - C3.blow - 0.3 - i * 0.55); return [(i - 1) * 60 * t, -34 * t * t * 1.5, (i % 2 ? 1 : -1) * 46 * t]; };
  function act3(b, c, T, X, Y) {
    if (T < C3.stand) {
      const eye = T >= C3.eye, P = eye ? eyeCam()(T, 0.7) : fightCam(T), H = HOURS.war, e = engNow(T);
      island(b, c, P, T, X, Y, { hour: H, fill: (items, L, B) => {
        engineIn(items, b, P, T, { p: e }); darts(items, b, P, T, B, 16); headOf(items, b, P, { at: REST, R: mul(turn(0, 2.4, 0), turn(-0.5, 0, 0)), scale: RS * 0.72 }, B); fallen(items, b, P, T, B, 0);
        const at = ROBP()(T), g = min(T + AHEAD, 169.4), ga = ROBP()(g), yaw = t => rig.face(ROBP()(t), engNow(t).at), pose = track(FIGHT, T);
        if (!eye) { const pl = robotIn(items, b, P, { x: at[0], z: at[2], yaw: yaw(T) }, pose, B); if (T > 158.4 && T < 167) { robotIn(items, b, P, { x: ga[0], z: ga[2], yaw: yaw(g) }, track(FIGHT, g), B, { glass: 0.95 * rise(T, 158.4, 159.4), bias: -120 }); }
          for (const [t0, r] of [[161.5, 1], [166.5, 2]]) { const hitAt = boneAt({ x: ROBP()(t0)[0], y: 0, z: ROBP()(t0)[2], yaw: yaw(t0), scale: RS }, SWING, 'foreR', [-88, 270, 0], false), a = rise(T, t0 - 0.3, t0) * (1 - rise(T, t0 + 0.7, t0 + 1.2)); lockAt(items, b, P, e.at, hitAt, T, rise(T, t0 - 1.6, t0 - 0.6) * (1 - rise(T, t0, t0 + 0.3)), 420); if (a > 0) items.push({ d: depthKey(P, hitAt) - 300, draw: () => { ray(b, P, e.at, hitAt, 60, a); lay(b, () => spot(b, P, hitAt, 700, violet, 0.6 * a)); } }); burst(items, b, P, hitAt, T - t0, 420, r); }
        } else { // it has turned its back on the robot to look at the shelter: the way is open, and the glass robot takes it
          const go = rise(T, 172.6, 176.4), gl = [lerp(420, 2500, go), 0, -420], see = 1.1 * rise(T, 171.4, 172.6), notice = rise(T, 175.2, 177.4); robotIn(items, b, P, { x: 420, z: -420, yaw: lerp(yaw(170), eastYaw + 2.5, notice * 0.7) }, blend(blend(track(FIGHT, T), WIND, rise(T, 171.6, 173.4) * (1 - notice)), BSTAND, notice), B); robotIn(items, b, P, { x: gl[0], z: gl[2], yaw: eastYaw }, go < 0.96 && go > 0.02 ? blend(cycle('run', T * 0.8), WIND, 0.3 + 0.4 * go) : go >= 0.96 ? blend(WIND, SWING, rise(T, 176.3, 177)) : WIND, B, { glass: see });
          items.push({ d: 3000, draw: () => { const a = rise(T, 173, 177.6); ray(b, P, e.at, [SHEL[0] + 60, 150, SHEL[2]], 7, 0.5 * a); lay(b, () => { spot(b, P, e.at, 700, violet, 0.7 * a); spot(b, P, [SHEL[0], 150, SHEL[2]], 420, violet, 0.5 * a); }); } });
        }
      } });
      motes(c, P, T, '#e0c8ff', 60, 0.5, 1600);
    } else if (T < C3.glass) stand2(b, c, T, X, Y);
    else if (T < C3.head) { // everything it was sure of comes down
      const t = T - C3.glass, P = aim([500 + 40 * t, 330 + 40 * t, -4100 + 60 * t], [1150, 1000 - 36 * t, -500], 0, { f: wide() ? 640 : 460 }), H = HOURS.war, brk = rise(t, 1, 1.3);
      island(b, c, P, T, X, Y, { hour: H, fill: (items, L, B) => {
        engineIn(items, b, P, T, { p: engNow(T), wild: rise(t, 1, 4) }); darts(items, b, P, T, B, 14); fallen(items, b, P, T, B, 0); headOf(items, b, P, { at: REST, R: mul(turn(0, 2.4, 0), turn(-0.5, 0, 0)), scale: RS * 0.72 }, B); robotIn(items, b, P, { x: SHOT[0], z: SHOT[2], yaw: eastYaw }, blend(BWIDE, BKNEEL, rise(t, 1.6, 4)), B); frozen(items, b, P, T, B, 0.85 * (1 - brk));
      } });
      if (brk < 1) glassCracks(c, P, 0.35 + 0.65 * rise(t, 0, 1)); shards(c, P, t - 1); lay(c, () => { const q = P.proj([900, 1200, -900]); if (q) glow(c, q[0], q[1], 900, '#bfeeff', 0.3 * swell(t, 0.6, 5)); });
    } else if (T < C3.giant) { // the head goes home
      const P = headCam()(T, 0.68), H = HOUR3(T), rob = { x: SHOT[0], y: 0, z: SHOT[2], yaw: eastYaw, scale: RS }, up = rise(T, 204.4, 207), pose = blend(BKNEEL, BSTAND, up), neck = boneAt(rob, pose, 'head', HEADMID), seat = rise(T, 208.4, 209.8), way = headFly()(T), k = lerp(RS * 0.72, RS, rise(T, 206, 208.4)), hAt = T < 206.6 ? way : mid(way, neck, rise(T, 206.6, 208.4)), above = [0, 330 * (1 - seat) * rise(T, 206.4, 208), 0], hR = slerpR(mul(turn(0, 2.4, 0), turn(-0.5, 0, 0)), turn(0, eastYaw, 0), rise(T, 202.6, 206));
      island(b, c, P, T, X, Y, { hour: H, fill: (items, L, B) => {
        engineIn(items, b, P, T, { p: engNow(T), wild: 1 }); darts(items, b, P, T, B, 10); fallen(items, b, P, T, B, rise(T, 201.8, 203.4)); robotIn(items, b, P, rob, pose, B, { head: seat >= 1 }); if (seat < 1) headOf(items, b, P, { at: add(hAt, above), R: hR, scale: k }, B, { bias: 60 });
        { const h = add(add(hAt, above), [0, 0, 0]), go = rise(T, 209.9, 212), pf = add(h, [90 * go, 270 + 900 * go, 300 * go]), R = noseTo(norm([-sin(eastYaw), 0.1, 0.05])); if (T > 202.4) machine3(items, b, P, falconAt({ at: pf, R, scale: 2.4 }, T, { flap: 0.5, rate: 6, grab: go < 0.1 }), B, { bias: 100 }); }
        if (T > 209.4) items.push({ d: depthKey(P, neck) - 260, draw: () => lay(b, () => { const run = rise(T, 209.7, 211.4); spot(b, P, boneAt(rob, pose, 'chest', [0, lerp(436, 240, run), -14]), 420, gold, 0.8 * swell(T, 209.5, 2.6)); spot(b, P, neck, 700, gold, 0.55 * swell(T, 209.4, 2.4)); }) });
        drone(items, b, P, { at: add(neck, [-330, 40 + 20 * sin(T * 2), 330]), turn: [0.05, rig.face([-330, 0, 330], [0, 0, 0]), 0], scale: 2.4 }, T, B);
      } });
      shards(c, P, T - C3.glass - 1); motes(c, P, T, '#fff0d0', 60, 0.6, 1400);
    } else if (T < C3.pose) { // nothing left ahead of it
      const P = lastCam(T), H = HOUR3(T), at = ROBP()(T), walking = T > 213 && T < 219.4, wind = rise(T, 218.4, 219.8), hit = rise(T, C3.blow - 0.36, C3.blow), rest = rise(T, 223, 226), pose = blend(blend(blend(walking ? blend(cycle('walk', (T - 213) * 0.55), BSTAND, 0.2) : BSTAND, WIND, wind), SWING, hit), BSTAND, rest), rob = { x: at[0], y: at[1], z: at[2], yaw: eastYaw, scale: RS }, e = engNow(T), over1 = T > C3.blow;
      island(b, c, P, T, X, Y, { hour: H, fill: (items, L, B) => {
        const Bn = B; if (T < 233) engineIn(items, b, P, T, { p: e, wild: over1 ? 0.4 : 1, gone: T > C3.blow + 0.7, fall: over1 ? fallOf(T) : null }); darts(items, b, P, T, Bn, floor(9 * (1 - rise(T, C3.blow, 224)))); robotIn(items, b, P, rob, pose, B, { head: true });
        const grip = rise(T, 214, 217.6), off = rise(T, C3.blow + 0.4, 226), ring = (a, r) => add(e.at, [0, sin(a) * r, cos(a) * r]); // each one drags at a ring
        machine3(items, b, P, falconAt({ at: mid([900, 2300, -1500], add(ring(1.9, 1330), [-160, 170, 0]), grip).map((v, i) => v + off * [-2600, 700, -900][i]), R: noseTo(norm([lerp(1, -1, off), 0.15, -0.3])), scale: 2.4 }, T, { flap: 0.5, rate: 7, grab: true }), B);
        const lj = clamp((T - 214.4) / 2.6, 0, 1), lb = clamp((T - C3.blow - 0.3) / 2.4, 0, 1), lg = add(ring(-2.2, 1330), [-420, -120, 0]); machine3(items, b, P, lionAt({ at: lb > 0 ? add(mid(lg, [1500, 0, -900], lb), [0, 1600 * lb * (1 - lb), 0]) : add(mid([1500, 0, -900], lg, lj), [0, 1500 * lj * (1 - lj), 0]), R: noseTo(lb > 0 ? norm([-1, 0, -0.4]) : norm([1, 0.12, 0.1])), scale: 1.9 }, T * (lj > 0.98 && !lb ? 0.4 : 1.6), { open: 1 - lj, stand: lb >= 1 ? 1 : 0 }), B);
        const dj = ((T - 215.6) % 60) / 4.8; if (dj > 0 && dj < 1) { const y = SEA - 200 + 7000 * dj * (1 - dj); machine3(items, b, P, dolphinAt({ at: [lerp(2500, 4300, dj), y, lerp(-2100, -900, dj)], R: noseTo(norm([1800, 7000 * (1 - 2 * dj), 1200])), scale: 2.2 }, T, { arch: 0.7 }), B); splash(items, b, P, [2540, SEA, -2060], T - 215.8, 4); splash(items, b, P, [4250, SEA, -920], T - 220.2, 4); }
        if (T > 212 && T < C3.blow) for (let i = 0; i < 5; i++) { const t0 = 212.4 + i * 1.7, a = rise(T, t0, t0 + 0.25) * (1 - rise(T, t0 + 0.7, t0 + 1.1)); if (a > 0) items.push({ d: 1200, draw: () => ray(b, P, e.at, [at[0] + 300 * (i - 2), 900 + 1700 * noise(i), at[2] + (i % 2 ? 1 : -1) * 1900], 34, 0.8 * a) }); }
        const fist = boneAt(rob, SWING, 'handR', [-90, 214, 0]); burst(items, b, P, add(e.at, [-300, 0, 0]), T - C3.blow, 760, 31); for (let i = 0; i < 6; i++) burst(items, b, P, add(e.at, [300 * (noise(i) - 0.7), 900 * (noise(i + 3) - 0.5), 900 * (noise(i + 6) - 0.5)]), T - C3.blow - 0.4 - i * 0.4, 420, i * 9);
        for (let i = 0; i < 3; i++) splash(items, b, P, [3500 + (i - 1) * 300, SEA, -420 + (i % 2 ? 500 : -500)], T - C3.blow - 6.1 - i * 0.55, 7); splash(items, b, P, [2250, SEA, -420], T - 218.8, 4);
      } });
      motes(c, P, T, '#fff0c8', 70, 0.6 * rise(T, 222, 226), 1600);
    } else { // the timer again
      const t = T - C3.pose, step = swell(t, 3.4, 1.1), P = PORT(), shk = 5 * step * (t > 4 ? 1 : 0) * sin(T * 40), late = rise(t, 0, 1.8), u = rise(T, C3.click + 0.2, C3.click + 1.8), out = u >= 1;
      if (!out) { b.save(); b.translate(0, shk); portrait2(b, c, P, T, X, Y, t); b.restore(); }
      const left = clamp((C3.click - T) / 6.2, 0, 1), a = rise(t, 1.4, 2) * (1 - rise(T, C3.click, C3.click + 0.3)); if (a > 0) { c.save(); c.globalAlpha *= a; for (let i = 0; i < 8; i++) { const q = i * tau / 8 - PI / 2, on = left * 8 > i ? 1 : 0.16; glow(c, cos(q) * 62, -Y + 150 + sin(q) * 62, 34, COL[i], 0.5 * on); disc(c, cos(q) * 62, -Y + 150 + sin(q) * 62, 12, rgba(COL[i], on)); } c.restore(); finder(c, X, Y, T, { a, date: "'88  2 28" }); }
      if (u > 0) lastPrint(b, c, T, X, Y, u);
    }
    if (T < 159) veilOf(c, X, Y, '#07080e', 1 - rise(T, 158, 159));
  }
  const headFly = lazy(() => route([[202.6, REST], [203.6, [-640, 520, -420]], [205, [100, 1500, -900]], [206.6, [1100, 2800, -700]], [220, [1250, 2850, -420]]]));
  function lockAt(items, c, P, from, at, T, a, r) { if (a <= 0) return; items.push({ d: depthKey(P, at) - r, draw: () => { const q = P.proj(at); if (!q) return; ray(c, P, from, at, 8, 0.4 * a); const R = min(420, r * P.f / q[2]); c.save(); c.translate(q[0], q[1]); c.rotate(T * 0.7); c.globalAlpha *= a; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(0, 0, R, k * PI / 2 + 0.25, k * PI / 2 + 1.1); c.lineWidth = 6; c.strokeStyle = rgba(violet, 0.6); c.stroke(); c.lineWidth = 2; c.strokeStyle = cold; c.stroke(); } c.restore(); } }); }
  // The three beasts where they fell, and getting up again (u).
  function fallen(items, c, P, T, B, u) {
    if (T < 202.4) machine3(items, c, P, falconAt({ at: [1080, 90 + 60 * u, -1980], turn: [0.05, 0.9, 0.34 * (1 - u)], scale: 2.4 }, T, { flap: 0.03 + 0.3 * u, fold: 0.5 * (1 - u) }), B);
    machine3(items, c, P, lionAt({ at: [80, 0, -2290], turn: [0, -0.4, 0], scale: 1.9 }, 0.1, { stand: 1, crouch: 0.75 * (1 - u), low: 56 * (1 - u), nod: -0.3 + 0.6 * u, roll: 0.16 * (1 - u), open: 0.5 * u }), B);
    machine3(items, c, P, dolphinAt({ at: [-1250, SEA + 60, -1700], turn: [0.1, 1, 0.8 * (1 - u)], scale: 2.2 }, T, { rate: 1.6 + 3 * u }), B);
  }
  // The same shot as at the pad: the same three in the same places, and somebody in front of them.
  function stand2(b, c, T, X, Y) {
    const t = T - C3.stand, Q0 = STAND(min(t, 6)), inn = rise(t, 0.7, 2.4), li = rise(t, 2.2, 3.4), H = HOURS.war, ox = -1130, dz = -420; // the pad's -z is east here
    const P = aim([ox, Q0.pos[1] + 6, dz], [ox + 575, 128 + 104 * rise(t, 0, 3), dz], 0, { f: Q0.f }), toW = (x, z) => [ox + (-1826 - z), dz + x], e = engNow(T), rob = { x: lerp(560, SHOT[0], inn), z: SHOT[2] + 900 * (1 - inn) * -1, yaw: eastYaw - 0.5 * (1 - inn) }, pose = inn < 1 ? blend(cycle('run', T * 0.75), BWIDE, rise(inn, 0.5, 1)) : { ...BWIDE, chest: [-0.05 - 0.05 * li + 0.012 * sin(T * 17) * li, 0, 0] };
    const L = lampsOf(H, { power: 0.55, points: [{ at: [SHOT[0] + 420, 1200, SHOT[2]], col: '#d9c2ff', power: 3 * li, reach: 1700 }] }), hitP = [SHOT[0] + 260, 1420, SHOT[2]];
    island(b, c, P, T, X, Y, { hour: H, L, clearing: (x, z) => abs(z - dz) < 520 && x < 1500, floor: (g, Q) => { spill(g, Q, [SHOT[0] + 200, 2, SHOT[2]], 2300, '#c9a8ff', 0.7 * li); lay(g, () => { for (const s of sides) face(g, Q, [[SHOT[0], 2, dz + s * 130], [SHOT[0], 2, dz + s * 330], [ox, 2, dz + s * 900], [ox, 2, dz + s * 330]], rgba('#120c26', 0.5 * li * inn)); face(g, Q, [[SHOT[0] - 60, 2, dz - 700], [SHOT[0] - 60, 2, dz + 700], [ox, 2, dz + 1500], [ox, 2, dz - 1500]], rgba('#120c26', 0.3 * li * inn)); }, 'source-over'); }, fill: (items, L2, B) => {
      engineIn(items, b, P, T, { p: e }); robotIn(items, b, P, rob, pose, B); if (t < 9.6) robotIn(items, b, P, { x: 2700, z: 60, yaw: eastYaw }, SWING, B, { glass: 0.7 });
      items.push({ d: depthKey(P, [SHOT[0] + 330, 900, dz]), draw: () => { ray(b, P, e.at, mid(e.at, hitP, rise(t, 2.1, 2.8)), 150, li); lay(b, () => { spot(b, P, hitP, 3000, '#b48cff', 0.7 * li); spot(b, P, hitP, 1300, cold, 0.8 * li); }); } });
      for (const [i, x, z] of TRIO) { const [wx, wz] = toW(x, z); kid(items, b, P, i, { x: wx, z: wz, yaw: eastYaw }, blend(poses.stand, { ...CROUCH, head: [0.16 + 0.05 * sin(T + i), 0, 0] }, rise(t, -0.6, 0.6)), T, L2); }
      FOLK().forEach(({ F, s }, i) => { const x = [-330, 300, 372, -400, 250, -300][i], z = [-2090, -2060, -1980, -1990, -2130, -2160][i], [wx, wz] = toW(x, z); items.push({ d: depthKey(P, [wx, 80, wz]), draw: () => F.draw(b, P, { x: wx, y: 0, z: wz, yaw: eastYaw, scale: s }, { ...CROUCH, chest: [-0.62, 0, 0], head: [-0.2, 0, 0] }, T + i, { L: L2 }) }); });
    } });
    lay(c, () => { for (let i = 0; i < 150; i++) { const u = frac(T * 0.34 + noise(i)), a = noise(i + 6) * tau, r = 300 + 3000 * u, q = P.proj([SHOT[0] + 260 - 1700 * u, 1300 + sin(a) * r * 0.5, dz + cos(a) * r * 0.8]); if (q) disc(c, q[0], q[1], 1.5 + 4 * noise(i + 2), rgba('#e4d2ff', 0.8 * li * (1 - u))); } });
    // It holds. What gives is the picture of what should have happened.
    const cr = rise(T, C3.crack, C3.glass - 0.3); if (cr > 0) { c.save(); c.globalAlpha = 0.9 * cr; const q = P.proj([2700, 1500, 60]); if (q) { c.translate(q[0], q[1]); for (const p of crackPts()) line(c, p.slice(0, 2 + floor(cr * 7)), 'rgba(235,250,255,.85)', 2); } c.restore(); }
    veilOf(c, X, Y, '#d9c6ff', 0.24 * rise(t, 3, 5.4) * (1 - 0.5 * rise(t, 8, 12)));
  }
  // The second portrait. The robot is in it as far as the shins.
  const FEET = t => { const k = rise(t, 3.2, 4.2); return { x: 1990 - 90 * k, y: 0, z: -96, yaw: PI / 2, scale: RS }; };
  function portrait2(b, c, P, T, X, Y, t, o = {}) {
    const s = LEFT.reduce((q, i) => { const w = seatAt(i), k = rise(t, 0.2 + i * 0.3, 2.2 + i * 0.3); q.at[i] = { ...w, x: lerp(1330, w.x, k), z: lerp(w.z + (i - 2) * 60, w.z, k), yaw: k < 0.97 ? eastYaw : w.yaw }; q.pose[i] = k < 0.97 ? cycle('walk', T * 0.95 + i * 0.3) : idle(blend(poses.stand, i === 0 ? FIST : i === 4 ? HAIL : poses.stand, rise(t, 5.6, 6.6)), T, i); return q; }, { at: {}, pose: {} }), lift = swell(t, 3.2, 1.1), pose = { ...BSTAND, legR: [0, 0, -0.17], footR: [0, 0, 0.17], footL: [0, 0, -0.17], legL: [0.34 * lift, 0, 0.17], shinL: [-0.5 * lift, 0, 0] };
    return portrait(b, c, P, T, X, Y, { hour: HOURS.dawn, who: LEFT, at: s.at, pose: s.pose, look: i => t > 5.6 ? GLAD()[i] : COATS()[i], more: (items, L, B) => { { const j = [1664, 36, -182]; items.push({ d: depthKey(P, j) - 60, draw: () => sheet(b, P, (a, d) => [j[0] - 30 + 60 * max(0, 0.5 - d) * 1.2 + (d < 0.5 ? 0 : 1), j[1] + 1 - 34 * max(0, d - 0.5) * 1.6 + 2 * sin(a * 9), j[2] + (0.5 - a) * 52], cloth6(), { nu: 8, nv: 8, L, back: cloth6(), m: mats.cloth(white, { two: true }) }) }); machine3(items, b, P, dolphinAt({ at: [1650, 56, -34], turn: [0, 1.9, 0], scale: 0.2 }, 0), B, { bias: 60 }); } robotIn(items, b, P, FEET(t), pose, B, { head: true, d: depthKey(P, [2000, 100, -96]) }); burst(items, b, P, [1880, 10, -250], t - 4.25, 90, 3, { steam: true }); } });
  }
  const PHOTO2 = print((c, X, Y) => portrait2(c, c, aim([1180, 124, -110], [1680, 118, -110], 0, { f: 880 }), C3.click, X, Y, 8.4));
  function lastPrint(b, c, T, X, Y, u) { // it develops slowly: first the light, then the feet, then the three, and the two spaces between them
    const w = wide() ? min(500, X * 0.56) : min(560, X * 0.98), z = 1 + 0.2 * rise(T, C3.click + 2.4, END), fx = wide() ? w * 0.72 : 0, fy = wide() ? w * 0.06 : w * 0.72;
    c.save(); c.globalAlpha = u; c.fillStyle = fade(c, 0, -Y, 0, Y, '#c98d54', '#a86c3c', '#7a4a28'); c.fillRect(-X * 1.1, -Y * 1.1, 2.2 * X, 2.2 * Y); c.translate(fx * 0.7 * (1 - z), fy * (1 - z)); c.scale(z, z); for (let i = 0; i < 40; i++) line(c, Array.from({ length: 9 }, (_, k) => [-X * 1.05 + k * X * 0.27, (noise(i) * 2 - 1) * Y + 9 * sin(k * 0.8 + i)]), rgba('#4a2812', 0.12 + 0.12 * noise(i + 3)), 1 + 3 * noise(i + 7));
    const dev = rise(T, C3.click + 2, C3.click + 5.6), put1 = (pic, x, y, a, s, d) => { c.save(); c.globalAlpha = 1; c.translate(x, y); c.rotate(a); c.scale(s, s); c.shadowColor = 'rgba(30,12,4,.55)'; c.shadowBlur = 34; c.shadowOffsetY = 10; c.drawImage(pic, -w * 0.86, -w * 0.7, w * 1.72, w * 1.4); c.shadowColor = 'transparent'; if (d < 1) { c.globalAlpha = 1 - d; c.fillStyle = '#6a5a50'; c.fillRect(-w * 0.86 + 34 * w * 1.72 / 760, -w * 0.7 + 34 * w * 1.4 / 620, 692 * w * 1.72 / 760, 490 * w * 1.4 / 620); } c.restore(); };
    put1(PHOTO1(), wide() ? -w * 0.8 : -w * 0.06, (wide() ? -w * 0.1 : -w * 0.8) - (1 - u) * 1100, -0.1, wide() ? 0.86 : 0.88, 1); put1(PHOTO2(), fx, fy + (1 - u) * (Y + 800), 0.035, 1, dev); c.restore();
  }
  // ---- The three acts on the page. ----
  // Shots melt into each other: the last picture before a change is kept and fades off over the next one, so nothing blinks.
  const CUTS = [[C1.pop, 0.7], [C1.coat, 0.7], [C1.fish, 0.7], [C1.line, 0.7], [C1.sky, 0.8], [61.6, 0.4], [68.6, 0.5], [C2.turn, 0.4], [85.4, 0.4], [C2.shot, 0.4], [C2.fall, 0.3], [C2.room, 0.7], [C2.sky, 0.6], [129, 0.4], [138.4, 0.4], [146.8, 0.4], [153.2, 0.4], [164.2, 0.4], [C3.eye, 0.5], [C3.stand, 0.5], [C3.glass, 0.5], [C3.head, 0.6], [C3.giant, 0.5], [216.2, 0.4], [222, 0.5], [C3.pose, 0.9]], last1 = { T: -9, pic: null };
  function melt(b, c, T) {
    for (const [t0, w] of CUTS) {
      if (T < t0 && T > t0 - 0.24) { const p = last1.pic ||= document.createElement('canvas'), cv = b.canvas; if (p.width !== cv.width || p.height !== cv.height) { p.width = cv.width; p.height = cv.height; } const g = p.getContext('2d'); if (!g) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, p.width, p.height); g.drawImage(b.canvas, 0, 0); g.drawImage(c.canvas, 0, 0); last1.T = T; return; }
      if (T >= t0 && T < t0 + w && last1.pic && t0 - last1.T < 0.4 && T > last1.T) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1 - rise(T, t0, t0 + w); c.drawImage(last1.pic, 0, 0); c.restore(); }
    }
  }
  function frameAt(b, c, T, X, Y, o = {}) { vX = X; vY = Y; if (T < ACT2) act1(b, c, T, X, Y, o); else if (T < ACT3) act2(b, c, T, X, Y, o); else act3(b, c, T, X, Y); melt(b, c, T); }
  // A frame that throws is skipped, not the act; the canvases keep their scale.
  function play(sc1, ms, t0, rate, frame, end) {
    let told = false; return sc1.shoot(ms, (b, c, t) => { b.save(); c.save(); try { frame(b, c, t0 + t * rate); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Liveman: skipped a frame', e); } return; } b.restore(); c.restore(); }, end);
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
  const READY = [() => keyArt(), () => keyMesh(), () => droneMesh(), () => benchMesh(), () => shelfMesh(), () => sketch(), () => falconParts(), () => lionParts(), () => dolphinParts(), ...COL.map((_, i) => () => HEADS[i]()), () => KIDS(), () => GLAD(), () => domes(), () => towerMesh(), () => treeMesh(), () => crest(), () => poolMesh(), () => railMesh(), () => steamP(), () => smokeP(), () => fireP(), () => cloth6(), () => PHOTO1(), () => engineParts(), () => DARKKIDS(), () => shelterMesh(), () => GUNKID(), () => dartMesh(), () => bot(), () => headMesh(), () => FOLK(), () => FROZEN(), () => botAll(), () => PHOTO2()];
  let done1 = 0; const prepare = () => { if (done1 < READY.length) { const f = READY[done1++]; try { f(); } catch { /* it is made again where it is used */ } } };

  // Act 1: the key leaves the page and goes into the drone's back.
  async function charge({ rotor }) {
    while (done1 < 9) prepare();
    const sc1 = theatre(), { X, Y, k } = sc1, r = rotor.getBoundingClientRect(), from = { x: (r.left + r.width / 2) / k - X, y: (r.top + r.height / 2) / k - Y, w: r.width / k }; let last;
    await play(sc1, ACT2 * 1000, 0, 1, (b, c, T) => { last = [b, c]; if (T > 1.2) prepare(); frameAt(b, c, T, X, Y, { from }); veil(b, c, T, X, Y); }).finished;
    if (last) keep(...last);
  }
  // Act 2: the pad, two years, the invasion. The part on the page waits; the head frame in the picture is that part.
  function trail({ pieces, duration }) {
    const sc1 = theatre(), { X, Y } = sc1; for (const p of pieces) p.style.visibility = 'hidden'; let first = true, last;
    const job = play(sc1, duration, ACT2, (ACT3 - ACT2) * 1000 / duration, (b, c, T) => { last = [b, c]; if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); }, () => { for (const p of pieces) p.style.visibility = ''; });
    return () => { if (last) try { keep(...last); } catch { /* the stage has already gone */ } job.stop(); };
  }
  // Act 3: the glass, the head, the photograph.
  async function arrive() {
    const sc1 = theatre(), { X, Y } = sc1; let first = true;
    await play(sc1, (END - ACT3) * 1000, ACT3, 1, (b, c, T) => { if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); veil(b, c, T, X, Y); }).finished;
  }
  const flight = { duration: (ACT3 - ACT2) * 1000, wake: false, trail, land: arrive };
  themes.liveman = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
