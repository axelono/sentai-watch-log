// Kyuranger, "Galaxy Jackpot" (Claude, 2026-12-22; replaces "The Nine Lights"). Season 38 in the log, part 38 the gauntlet
// stripes, a mirrored pair. Axel's plan (2026-12-20): luck drives it, "make it a pinball machine like it's getting played in
// the galaxy", and for the end "we look up at the pinball screen, the robot appears and like a regular pinball machine an
// animation plays where the part goes on to the robot".
// The long game (Axel, 2026-12-22): pops, a maze on the screen, ball locks, a mini table, a mission and multiball earn the nine lights.
// One machine and one clock run through all three acts: T counts on from the click to the last dot, and every act draws the
// same table at its own stretch of T, so there is nothing to hand over. docs/DESIGN.md has the rules, KEYS.md the story.
// Optional WebGL 2 table study (ChatGPT). Add &renderer=webgl to the Kyuranger preview.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, line, poly, disc, fade, glow, theatre, box, ring, ease, rgba, light, deep, ribbon, space, soft, rig, model } = root.SentaiKeyTurnKit.canvas;
  const { aim, depthKey } = space, { bloom } = soft, { track, sym, blend } = rig;
  const { mat, mats, lamps, join, move, over, faces: meshFaces, paint, shadow, spill, turn, beams, puff, billow, robotRig, crown, globe, blackHole, lens: warpRound, dotMatrix, fbm, raster, pin, vec } = model, { cover } = root.SentaiKeyTurnKit.canvas;
  let sceneView = null;
  const faces = (c, P, M, place, L, o = {}) => sceneView?.gpu && sceneView.canvas===c
    ? sceneView.gpu.submit(M,place,o,sceneView.slot?9:M===socket()?13:0)
    : sceneView?.canvas === c && M.F.length >= 32
    ? meshFaces(c, P, M, place, L, { ...o, lean: o.lean || sceneView.lean })
    : meshFaces(c, P, M, place, L, o);
  const closer = (k, list) => { for (const f of list) f.d -= k; return list; }; // painted a little later than their distance says
  const LITE = root.SentaiKeyTurnKit.canvas.lightSet();
  const DETAIL = LITE ? 0.6 : 1;
  const less = (n, least, k = DETAIL) => min(n, max(least, Math.round(n * k)));
  const bare = o => LITE ? { ...o, bevel: 0 } : o;
  const block = (w, h, d, m, o) => model.block(w, h, d, m, bare(o));
  const lathe = (p, n, m, o) => model.lathe(p, less(n, 5), m, o);
  const tube = (pts, r, n, m, o) => model.tube(pts, r, o?.whole ? n : less(n, 4, LITE ? 0.65 : DETAIL), m, o);
  const plate = (p, h, m, o) => model.plate(p, h, m, bare(o));
  const ball = (r, m, n = 14, rows = 8) => model.ball(r, m, less(n, 5), less(rows, 3));
  const surface = (fn, nu, nv, m, o) => model.surface(fn, Math.min(nu, less(nu, 5)), Math.min(nv, less(nv, 3)), m, o);
  const { sin, cos, PI, min, max, floor, hypot, abs, pow, atan2, sqrt, sign, exp } = Math;
  const { add, sub, dot, cross, norm, mix: mid, mul, app } = vec;
  const white = '#ffffff', black = '#000000', sides = [-1, 1], ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const navy = '#1d2770', gold = '#f2c94c', goldH = '#fff0b8', red = '#ff4a34', jark = '#ff2f4a';
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const benchOff = name => root.SentaiKeyOff?.has(name);
  // Made on first use, or before it: warm() makes what is still missing, a few milliseconds' worth at a time, so that no model
  // or picture has to be made in the middle of a shot. It says whether there is more to do.
  const made = [], lazy = f => { let v; const get = () => v ||= f(); made.push(get); return get; };
  let warmed = 0;
  const warm = (ms = 8) => { const end = Date.now() + ms; while (warmed < made.length && Date.now() < end) made[warmed++](); return warmed < made.length; };
  const full = (c, X, Y, col) => box(c, -X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6, col);

  // ---- Cameras. A framing is { at, to, f }; view(at, to, w, h) shows at least w by h world units round its target. ----
  const viewer = (X, Y) => (at, to, w, h) => ({ at, to, f: hypot(...sub(to, at)) * min(2 * X / w, 2 * Y / h) });
  const between = (a, b, u) => ({ at: mid(a.at, b.at, u), to: mid(a.to, b.to, u), f: lerp(a.f, b.f, u) });
  const eyeOf = (s, near = 5) => aim(s.at, s.to, 0, { f: s.f, near });
  // [[when, framing or T => framing, seconds to get there (0 is a cut)], ...]
  function dolly(list, T) {
    const of = q => typeof q === 'function' ? q(T) : q; let s = of(list[0][1]);
    for (const [at, q, over1] of list.slice(1)) if (T >= at) { const u = over1 ? rise(T, at, at + over1) : 1; s = u >= 1 ? of(q) : between(s, of(q), u); }
    return s;
  }
  // A stage that skips a frame, not the scene, when something throws (the pixel scale under the first save stays).
  // From its second `from` (never its first three frames) to its second `solid` the picture hides the page, which then isn't
  // painted (kit: canvas.cover); an act with no `solid` hands the hidden page on to the next one.
  function play(sc, ms, frame, end, from = 0, solid = Infinity) {
    let told = false, frames = 0;
    return sc.shoot(ms, (b, c, t) => {
      if (++frames > 3 && t > from) cover(t < solid, solid === Infinity && t * 1000 > ms - 700 ? 1500 : 0);
      try { frame(b, c, t); } catch (e) {
        for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); }
        if (!told) { told = true; root.console?.warn?.('Kyuranger: skipped a frame', e); }
      }
    }, end);
  }
  // Keeps an act's last picture on the page until the next act's stage is up.
  let kept = null;
  function keep(...planes) {
    const page = pageLayer();
    if (!page) return;
    const host = svgEl('foreignObject', { width: innerWidth, height: innerHeight }, page), pic = document.createElement('canvas');
    pic.width = planes[0].canvas.width; pic.height = planes[0].canvas.height; pic.style.cssText = 'width:100%;height:100%;display:block';
    for (const p of planes) pic.getContext('2d')?.drawImage(p.canvas, 0, 0);
    host.appendChild(pic);
    const drop = () => page.remove();
    kept = drop; setTimeout(drop, 4000);
  }
  const release = () => { kept?.(); kept = null; };

  // ================================= The machine =================================
  // World units: x across the table, z up it (the player stands at z < 0), y up from the glass. The playfield is a sheet of
  // glass 600 wide and 1180 long with a galaxy turning underneath it; the ball lane runs up the right side.
  const CX = -25, HOLE = [CX, 440], ARCH = 930, ARX = 298, ARZ = 248, LANE = 276, BR = 20;
  const archAt = (a, dx = 0) => [(ARX - dx) * cos(a), ARCH + (ARZ - dx) * sin(a)];
  const OUTLINE = [[-300, 0], ...Array.from({ length: 25 }, (_, i) => archAt(PI - PI * i / 24)), [300, 0]];
  const BUMP = [ // the planets: where, how big, how high their middles sit, how close the ball comes, the colour they light in
    { at: [-130, 860], r: 54, y: 82, k: 82, col: '#ffb56a', air: '#ffd9a8', spin: 0.16 },
    { at: [95, 985], r: 42, y: 62, k: 64, col: '#ff6a4e', air: '#ff9a7a', spin: -0.22 },
    { at: [85, 775], r: 39, y: 58, k: 60, col: '#55c8ff', air: '#9be4ff', spin: 0.3 } ];
  const SUN = norm([-0.45, 0.8, -0.42]), RINGR = turn(-0.2, 0, 0.12), RIDE = 100;
  const PIV = [CX - 100, CX + 100], PZ = 128, FL = 80, MOONZ = 22;
  const SLOTS = [...[590, 655, 720].map(z => ({ at: [-272, z], yaw: -PI / 2 })), ...[590, 655, 720].map(z => ({ at: [231, z], yaw: PI / 2 }))];
  const CAP = [CX, 612];                                               // the big ship stands on the ninth constellation

  // Nine constellations in a ring round the middle of the galaxy. Five are the shapes of the first episode's heroes.
  const plainStar = '#b9ccff', haloOf = s => s.col === plainStar ? '#7492f0' : s.col;
  const SIGNS = [
    { col: '#ff5a3a', pts: [[-0.9, 0.45], [-0.75, 0.8], [-0.45, 0.88], [-0.32, 0.55], [-0.52, 0.28], [-0.3, 0.02], [0.4, 0.14], [0.88, -0.12], [0.36, -0.3]], ln: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 5]] },
    { col: '#4f92ff', pts: [[0, 0.9], [-0.22, 0.5], [0.18, 0.42], [-0.34, 0], [0.28, -0.1], [-0.1, -0.5], [0.34, -0.72]], ln: [[0, 1], [1, 2], [1, 3], [2, 4], [3, 5], [4, 5], [5, 6]] },
    { col: plainStar, pts: [[-0.85, 0.4], [-0.45, -0.38], [0, 0.18], [0.42, -0.45], [0.86, 0.3]], ln: [[0, 1], [1, 2], [2, 3], [3, 4]] },
    { col: '#b79bff', pts: [[0, 0], [-0.26, 0.15], [-0.55, 0.4], [-0.9, 0.78], [0.26, 0.15], [0.56, 0.46], [0.82, 0.86], [0, -0.28], [-0.16, -0.62]], ln: [[0, 1], [1, 2], [2, 3], [0, 4], [4, 5], [5, 6], [0, 7], [7, 8]] },
    { col: plainStar, pts: [[-0.8, 0.3], [-0.66, -0.2], [-0.25, -0.52], [0.22, -0.54], [0.64, -0.24], [0.82, 0.28]], ln: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]] },
    { col: plainStar, pts: [[0.05, 0.86], [0, 0.2], [-0.78, 0.34], [0.72, 0], [-0.06, -0.84]], ln: [[0, 1], [1, 2], [1, 3], [1, 4]] },
    { col: plainStar, pts: [[0.3, 0.82], [-0.06, 0.5], [0.34, 0.34], [-0.34, -0.5], [0.12, -0.68]], ln: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4]] },
    { col: '#ffe14a', pts: [[-0.9, 0.62], [-0.42, 0.3], [0, 0], [0.42, -0.3], [0.82, -0.72], [0.2, -0.1]], ln: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 3]] },
    { col: '#4fe28a', pts: [[-0.82, 0], [-0.32, 0.16], [0.3, 0.12], [0.82, -0.06], [0.3, -0.22]], ln: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 1]] } ];
  const RR = 186, SR = 54;
  SIGNS.forEach((s, i) => { const a = PI / 2 + i * tau / 9; s.at = [HOLE[0] + RR * cos(a), HOLE[1] + RR * sin(a)]; s.p = s.pts.map(([x, y]) => [s.at[0] + x * SR * 0.86, s.at[1] + y * SR * 0.86]); });

  // ---- The score: when things happen, in seconds of T. ----
  // The long game (Axel, 2026-12-22: "it has to light up 9 constellations yet it does very little to earn that reward"): the planets
  // charge one constellation knock by knock, a maze on the screen wins three, the ships light the lock, two steel balls are locked on
  // the ringed planet, the ramp leads to a mini table outside the wall, the screen picks a mission, and multiball finishes the rest.
  const Z = 38.6, ACT2 = 40.6, ACT3 = 86.4 + Z; // Z: what the long game added, for everything from the last shot at the big ship on
  const CLICK = 6.4, FIRE = 36, HITS = [[41.2, 0], [42.1, 1], [42.95, 2], [43.8, 1], [44.65, 0], [45.5, 1], [46.3, 2]], SINK = 51.15, MAZE = 52.4, KICK = 67.6, RAMP = 85.9, RIDE0 = 86.4, OUT = 87.1, IN = 87.9, HOME = 97.5, PICK = 99.9, PYL = [105.3, 107.9], RIDE2 = 112.6, SAVE = 113.2, DENT = 114.4, SMASH = 79.2 + Z, OPEN = 87.2 + Z, SHOT = 100.9 + Z, SPIN0 = 101.8 + Z, GONE = 107.8 + Z, SCREEN = 111 + Z, FINAL = SCREEN + 34, END = FINAL + 16;
  const riding = T => T > RIDE0 - 0.4 && T < IN || T > RIDE2 && T < 114.2;
  const SCOOP = [136, 690], POSTS = [[CX + 60, 590], [CX - 60, 590]], MY = 96, MINI = [-480, 800], MOONS = [[-534, 868], [-426, 868], [-480, 800]].map(at => ({ at, r: 21, k: 45 })), MHITS = [[88.6, 1], [89.3, 0], [90, 2], [92.5, 1], [93.2, 0], [93.9, 2]], TOPSTAR = 96.4;
  // which knocks charge which constellation, and the way the light runs to it under the glass
  const SHIPT = [72.23, 72.5, 72.77], LIGHTS = [[1, HITS.map(q => q[0]), [[-130, 790], [-150, 700]]], [8, [67.9], [SCOOP, [140, 650]]], [7, [68.25], [SCOOP, [178, 610], [176, 530]]], [6, [68.6], [SCOOP, [214, 600], [222, 470], [190, 390]]],
    [3, [73.2, 111], [[-262, 840], [-283, 620], [-270, 440]]], [5, [76.45, 109.55], [[186, 890], [216, 620], [226, 380], [120, 210]]], [4, [74.6, RIDE2], [[-130, 690], [-222, 660], [-287, 460], [-262, 300], [-150, 236]]],
    [2, [...MHITS.map(q => q[0]), TOPSTAR], [[-296, 560], [-280, 520]]], [0, [...PYL, DENT, SMASH + 2], [[CX, 600], [CX, 625]]]];
  LIGHTS.forEach(([k, at, way]) => { const s = SIGNS[k]; s.hits = at; s.hit = at[at.length - 1]; s.way = [...way, s.at]; });
  const litAt = (k, T) => { const h = SIGNS[k].hits, d = k ? h.length > 1 ? 0.5 : 1.05 : 0.6; return h.reduce((q, t, i) => q + phase(T, t + 0.45, t + 0.45 + (!k && i === h.length - 1 ? 1.4 : d)), 0) / h.length; };

  // ---- The ball. Between knocks it flies the way a ball does on a sloping table; the knocks on the planets are solved so
  // that each one pushes straight out from the planet's middle. ----
  const G = 260;
  const fly = (p, q, a, b, y, g = G) => T => { const t = T - a, D = b - a, v = (q[1] - p[1]) / D + g * D / 2; return [lerp(p[0], q[0], t / D), p[1] + v * t - g * t * t / 2, y]; };
  const flyV = (p, q, D, end, g) => { const v = (q[1] - p[1]) / D + g * D / 2; return [(q[0] - p[0]) / D, end ? v - g * D : v]; };
  // Where the ball meets each bumper in turn, so that every knock pushes straight out from its middle. seq is [[when, which], ...].
  function knocksOf(bumps, seq, from, t0, to, t1, g = G, shy = 0.03) {
    const a = seq.map((_, i) => 0.6 + i * 0.8), at = i => { const q = bumps[seq[i][1]]; return [q.at[0] + q.k * cos(a[i]), q.at[1] + q.k * sin(a[i])]; }, times = [t0, ...seq.map(q => q[0]), t1], n = seq.length;
    const clear = (p, q, D, skip) => { let bad = 0; const v = flyV(p, q, D, false, g); for (let j = 1; j < 8; j++) { const t = D * j / 8, x = p[0] + v[0] * t, z = p[1] + v[1] * t - g * t * t / 2; bumps.forEach(b => { const d = b.k - hypot(x - b.at[0], z - b.at[1]); if (d > 2) bad += d * shy; }); } return bad; };
    for (let m = 0; m < 14; m++) for (let i = 0; i < n; i++) {
      let best = 1e9, pick = a[i];
      for (let j = 0; j < 180; j++) {
        a[i] = j / 180 * tau; const p = at(i), p0 = i ? at(i - 1) : from, p1 = i < n - 1 ? at(i + 1) : to, D0 = times[i + 1] - times[i], D1 = times[i + 2] - times[i + 1], vi = flyV(p0, p, D0, true, g), vo = flyV(p, p1, D1, false, g), nx = cos(a[i]), nz = sin(a[i]), jx = vo[0] - vi[0], jz = vo[1] - vi[1];
        if (vi[0] * nx + vi[1] * nz > -10 || vo[0] * nx + vo[1] * nz < 10) continue;
        const e = abs(jx * nz - jz * nx) / (hypot(jx, jz) + 1) + clear(p0, p, D0) + clear(p, p1, D1); if (e < best) { best = e; pick = a[i]; }
      }
      a[i] = pick;
    }
    return seq.map((_, i) => at(i));
  }
  const INL = CX + 224, INLL = CX - 224; // the middle of the two lanes beside the slingshots
  const bend3 = pts => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const p = pts[max(0, i - 1)], a = pts[i], b = pts[i + 1], e = pts[min(pts.length - 1, i + 2)]; for (let j = 0; j < 7; j++) { const t = j / 7; out.push([0, 1, 2].map(k => 0.5 * (2 * a[k] + (b[k] - p[k]) * t + (2 * p[k] - 5 * a[k] + 4 * b[k] - e[k]) * t * t + (3 * a[k] - p[k] - 3 * b[k] + e[k]) * t * t * t))); } } out.push(pts[pts.length - 1]); return out; };
  const onRing = (a, q) => add([BUMP[0].at[0], BUMP[0].y, BUMP[0].at[1]], app(RINGR, [q * cos(a), BR + 1, q * sin(a)]));
  const WIRE_IN = lazy(() => bend3([onRing(-PI, RIDE), [-280, 126, 880], [-345, 148, 916], [-388, 144, 930], [-402, MY + BR, 918]])), WIRE_OUT = lazy(() => bend3([[-480, MY + BR, 640], [-476, 116, 606], [-432, 116, 552], [-362, 116, 500], [-300, 112, 446], [-262, 72, 396], [INLL, 24, 350], [INLL, BR, 312]]));
  const alongWire = (pts, u) => { const q = clamp(u, 0, 0.9999) * (pts.length - 1), i = floor(q); return mid(pts[i], pts[i + 1], q - i); };
  const xzy = p => [p[0], p[2], p[1]], HEEL = { R: [70, 168], L: [-120, 168] }, TIP = { R: [2, 127], L: [-52, 127] }, MHEEL = { R: [-415, 721], L: [-545, 721] }, MTIP = { R: [-461, 700], L: [-499, 700] };
  const roll = (p, q, a, b, y) => T => { const u = phase(T, a, b); return [lerp(p[0], q[0], u * u), lerp(p[1], q[1], u * u), y]; };
  const settle = (p, a, y) => T => { const u = T - a; return [p[0], p[1] + 9 * abs(sin(u * 6)) * exp(-u * 4), y]; }, slide = (p, q, a, b, y) => T => { const u = phase(T, a, b); return [lerp(p[0], q[0], u), lerp(p[1], q[1], u), y]; };
  const lap = (a, b, end) => T => { const u = phase(T, a, b); return archAt(PI - (PI - end) * (1.45 * u - 0.45 * u * u), 22); }, gulp = (a, b) => T => { const u = phase(T, a, b), q = 2 * sin(u * PI); return [SCOOP[0] + q * cos(u * 14), SCOOP[1] + q * sin(u * 14), lerp(BR, -46, u * u)]; };
  // A way through points at an even pace, and a flight that swings out a little to one side.
  const runOf = (pts, a, b, y) => { const W = bend3(pts.map(p => [p[0], p[1], y])), L = [0]; for (let i = 1; i < W.length; i++) L.push(L[i - 1] + hypot(W[i][0] - W[i - 1][0], W[i][1] - W[i - 1][1])); return T => { const d = phase(T, a, b) * L[L.length - 1]; let i = 1; while (i < L.length - 1 && L[i] < d) i++; return mid(W[i - 1], W[i], clamp((d - L[i - 1]) / (L[i] - L[i - 1] || 1), 0, 1)); }; };
  const swing = (f, a, b, out) => T => { const q = f(T); return [q[0] + out * sin(phase(T, a, b) * PI), q[1], q[2]]; };
  // The ramp's rails and rungs carry the ball: how high its middle is at z.
  const RAMPY = [[682, 20], [699, 44], [719, 72], [734, 82.6], [758, 82.6]], rampY = z => { const i = clamp(RAMPY.findIndex(q => q[0] > z), 1, 4), [a, b] = [RAMPY[i - 1], RAMPY[i]]; return lerp(a[1], b[1], clamp((z - a[0]) / (b[0] - a[0]), 0, 1)); };
  const PATH = lazy(() => {
    const top = archAt(2.05, 22), S = [], seg = (a, b, f) => S.push({ a, b, f }), { R: hR, L: hL } = HEEL, { R: tR, L: tL } = TIP, tipL = tL, my = MY + BR, MG = 170, side = archAt(0.75, 22);
    const K = knocksOf(BUMP, HITS, top, 40.1, hL, 48.2), KM = [knocksOf(MOONS, MHITS.slice(0, 3), [-402, 918], IN, MHEEL.R, 91.1, MG, 2), [[-403.5, 829], [-505, 902], [-480, 845]]];
    const chain = (pts, times, y, g) => times.slice(1).forEach((t, i) => seg(times[i], t, fly(pts[i], pts[i + 1], times[i], t, y, g)));
    seg(-1, FIRE + 0.06, () => [LANE, 42]);
    seg(FIRE + 0.06, 37.5, T => { const u = phase(T, FIRE + 0.06, 37.5); return [LANE, 42 + (ARCH - 42) * (1.25 * u - 0.25 * u * u)]; });
    seg(37.5, 40.1, T => archAt(2.05 * (1 - (1 - phase(T, 37.5, 40.1)) ** 2), 22));
    chain([top, ...K, hL], [40.1, ...HITS.map(q => q[0]), 48.2]);
    // into the scoop, and out again after the maze
    seg(48.2, 49.2, settle(hL, 48.2)); seg(49.2, 50, roll(hL, tL, 49.2, 50)); seg(50, SINK, fly(tL, SCOOP, 50, SINK)); seg(SINK, SINK + 0.75, gulp(SINK, SINK + 0.75)); seg(SINK + 0.75, KICK - 0.1, () => [SCOOP[0], SCOOP[1], -60]);
    seg(KICK - 0.1, KICK + 0.15, T => [SCOOP[0], SCOOP[1], lerp(-46, BR, phase(T, KICK - 0.1, KICK + 0.15))]); seg(KICK + 0.15, 69.4, fly(SCOOP, hR, KICK + 0.15, 69.4)); seg(69.4, 70.3, settle(hR, 69.4)); seg(70.3, 71.1, roll(hR, tR, 70.3, 71.1));
    // the ships, a lap under the arch, down the right lane
    seg(71.1, 72.1, fly(tR, [-236, 556], 71.1, 72.1)); seg(72.1, 72.9, slide([-236, 556], [-236, 770], 72.1, 72.9)); seg(72.9, 73.55, T => { const u = phase(T, 72.9, 73.55); return [lerp(-236, -276, sin(u * PI / 2)), lerp(770, ARCH, u)]; });
    seg(73.55, 75.6, lap(73.55, 75.6, 0.75)); seg(75.6, 77.6, swing(fly(side, [INL, 352], 75.6, 77.6), 75.6, 77.6, -14)); seg(77.6, 78.1, slide([INL, 352], [INL, 244], 77.6, 78.1)); seg(78.1, 79, slide([INL, 244], hR, 78.1, 79));
    // while the steel balls are locked it waits; then the ramp, a quarter of the ring and the wire to the mini table
    seg(79, 84, settle(hR, 79)); seg(84, 84.8, roll(hR, tR, 84, 84.8)); seg(84.8, RAMP, fly(tR, [-130, 682], 84.8, RAMP)); const climb = (a, b) => T => { const u = phase(T, a, b); const z = lerp(682, 758, u); return [lerp(-130, -132.5, u), z, rampY(z)]; };
    seg(RAMP, RIDE0, climb(RAMP, RIDE0)); seg(RIDE0, OUT, T => xzy(onRing(-PI / 2 - PI / 2 * phase(T, RIDE0, OUT), RIDE))); seg(OUT, IN, T => xzy(alongWire(WIRE_IN(), phase(T, OUT, IN))));
    chain([[-402, 918], ...KM[0], MHEEL.R], [IN, 88.6, 89.3, 90, 91.1], my, MG); seg(91.1, 91.4, settle(MHEEL.R, 91.1, my)); seg(91.4, 91.8, roll(MHEEL.R, MTIP.R, 91.4, 91.8, my));
    // the moons stand too close for a second round between them, so it goes round the outside
    { const [p, q, r] = KM[1]; seg(91.8, 92.5, fly(MTIP.R, p, 91.8, 92.5, my, MG)); seg(92.5, 93.2, runOf([p, [-379, 868], [-398, 908], [-440, 926], [-480, 920], q], 92.5, 93.2, my)); seg(93.2, 93.9, runOf([q, [-494, 926], [-481, 904], r], 93.2, 93.9, my)); seg(93.9, 95, runOf([r, [-481, 888], [-520, 924], [-568, 902], [-582, 860], [-574, 800], [-557, 750], MHEEL.L], 93.9, 95, my)); } seg(95, 95.3, settle(MHEEL.L, 95, my)); seg(95.3, 95.7, roll(MHEEL.L, MTIP.L, 95.3, 95.7, my)); seg(95.7, TOPSTAR, runOf([MTIP.L, [-440, 764], [-384, 834], [-388, 884], [-424, 918], [-480, 918]], 95.7, TOPSTAR, my)); seg(TOPSTAR, HOME, runOf([[-480, 918], [-536, 918], [-574, 884], [-578, 830], [-556, 768], [-516, 726], [-482, 690], [-480, 664], [-480, 640]], TOPSTAR, HOME, my));
    seg(HOME, 99.3, T => { const u = phase(T, HOME, 99.3); return xzy(alongWire(WIRE_OUT(), 0.5 * u + 0.5 * u * u)); }); seg(99.3, 99.6, slide([INLL, 312], [INLL, 244], 99.3, 99.6)); seg(99.6, 100.2, slide([INLL, 244], hL, 99.6, 100.2));
    // the fortress, with steel balls all over the place
    seg(100.2, 103.8, settle(hL, 100.2)); seg(103.8, 104.6, roll(hL, tL, 103.8, 104.6)); const f1 = [POSTS[0][0], 560], f2 = [POSTS[1][0], 560];
    seg(104.6, PYL[0], fly(tL, f1, 104.6, PYL[0])); seg(PYL[0], 106.7, fly(f1, hR, PYL[0], 106.7)); seg(106.7, 107.2, roll(hR, tR, 106.7, 107.2)); seg(107.2, PYL[1], fly(tR, f2, 107.2, PYL[1])); seg(PYL[1], 109.6, fly(f2, hL, PYL[1], 109.6)); seg(109.6, 110.6, settle(hL, 109.6));
    seg(110.6, 111.2, roll(hL, tL, 110.6, 111.2)); seg(111.2, 112.1, fly(tL, [-130, 682], 111.2, 112.1)); seg(112.1, RIDE2, climb(112.1, RIDE2)); seg(RIDE2, 113.8, T => xzy(onRing(-PI / 2 - (tau + 0.88) * phase(T, RIDE2, 113.8), RIDE))); const off = onRing(-2.45, RIDE), lee = [-222, 780];
    seg(113.8, 114.2, T => { const u = phase(T, 113.8, 114.2); return [lerp(off[0], lee[0], u), lerp(off[2], lee[1], u), lerp(off[1], BR, u * u)]; }); seg(114.2, 115.4, fly(lee, hL, 114.2, 115.4)); seg(115.4, 116, settle(hL, 115.4)); seg(116, 116.8, roll(hL, tL, 116, 116.8)); seg(116.8, SMASH, fly(tL, [CX, 560], 116.8, SMASH));
    seg(SMASH, 81.4 + Z, fly([CX, 560], hL, SMASH, 81.4 + Z)); seg(81.4 + Z, 100 + Z, settle(hL, 81.4 + Z)); seg(100 + Z, SHOT, roll(hL, tL, 100 + Z, SHOT));
    const orbit = T => { const u = phase(T, SPIN0, GONE), r = 172 * pow(1 - u, 0.72) + 6, a = -2.3 + tau * 3.6 * (0.45 * u + 0.55 * u * u * u); return [HOLE[0] + r * cos(a), HOLE[1] + r * sin(a), lerp(BR, 48, rise(u, 0, 0.35))]; }, in0 = orbit(SPIN0);
    seg(SHOT, SPIN0, T => { const u = phase(T, SHOT, SPIN0), k = [-150, 210], q = (i) => (1 - u) * (1 - u) * tipL[i] + 2 * u * (1 - u) * k[i] + u * u * in0[i]; return [q(0), q(1)]; });
    seg(SPIN0, GONE, orbit);
    // how it has rolled by now, sixty times a second
    const N = Math.ceil(GONE * 60) + 2, R = new Array(N); let r0 = ID, last = null;
    for (let i = 0; i < N; i++) { const p = where(S, i / 60); if (last) { const dx = p[0] - last[0], dz = p[2] - last[2], l = hypot(dx, dz); if (l > 0.02 && l < 60) r0 = mul(spinOn([dz / l, 0, -dx / l], l / BR), r0); } last = p; R[i] = r0; }
    return { S, R, K, KM };
  });
  const where = (S, T) => { const s = S.find(q => T < q.b) || S[S.length - 1], p = s.f(clamp(T, s.a, s.b)); return [p[0], p[2] ?? BR, p[1]]; };
  const spinOn = ([x, y, z], a) => { const c = cos(a), s = sin(a), k = 1 - c; return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k]; };
  const ballAt = T => where(PATH().S, T), ballR = T => PATH().R[clamp(floor(T * 60), 0, PATH().R.length - 1)];
  // The two steel balls: served, locked on the ringed planet, let go together.
  const STEEL = lazy(() => [0, 1].map(i => {
    const S = [], seg = (a, b, f) => S.push({ a, b, f }), t0 = 78.9 + i * 1.7, park = [0.5, 1.2][i], a0 = 2.0, end = archAt(2.2, 22), dur = 1.6, { R: hR, L: hL } = HEEL, { R: tR, L: tL } = TIP;
    seg(t0, t0 + 1, T => { const u = phase(T, t0, t0 + 1); return [LANE, 42 + (ARCH - 42) * (1.2 * u - 0.2 * u * u)]; }); seg(t0 + 1, t0 + 2.3, T => archAt(2.2 * (1 - (1 - phase(T, t0 + 1, t0 + 2.3)) ** 1.6), 22));
    seg(t0 + 2.3, t0 + 2.85, T => { const u = phase(T, t0 + 2.3, t0 + 2.85), q = onRing(a0, 76); return [lerp(end[0], q[0], u), lerp(end[1], q[2], u), lerp(BR, q[1], u) + 46 * sin(u * PI)]; });
    const free = PYL[0] + 0.4 + i * 0.7; seg(t0 + 2.85, free, T => { const u = phase(T, t0 + 2.85, t0 + 2.85 + dur); if (!i) return xzy(onRing(a0 + (park - a0 - tau) * (1 - (1 - u) ** 2), 76)); const w = phase(u, 0, 0.42); return xzy(onRing(w < 1 ? lerp(a0, 1.05, w * w) : 1.2 - 0.15 * cos((u - 0.42) * 9) * exp(-(u - 0.42) * 7), 76)); }); // the second one runs up against the first
    // let go, they run back round the ring, over the ramp's end, and drop off on the left, clear of the big ship
    const off1 = 0.55 + i * 0.25, down = [[-196, 790], [-216, 790]][i], a1 = -2.45; seg(free, free + off1, T => { const u = phase(T, free, free + off1); if (u < 0.75) return xzy(onRing(lerp(park, a1, (u / 0.75) ** 1.5), 76)); const w = (u - 0.75) / 0.25, q = onRing(a1, 76); return [lerp(q[0], down[0], w), lerp(q[2], down[1], w), lerp(q[1], BR, w) + 16 * sin(w * PI)]; });
    if (!i) { // left flipper, right spinner, down the right lane, off the flipper and nearly gone; the moon is there; a dent in the big ship
      seg(free + off1, 107.6, fly(down, hL, free + off1, 107.6)); seg(107.6, 107.9, settle(hL, 107.6)); seg(107.9, 108.3, roll(hL, tL, 107.9, 108.3)); seg(108.3, 108.95, fly(tL, [187, 592], 108.3, 108.95)); seg(108.95, 109.5, fly([187, 592], [194, 862], 108.95, 109.5)); seg(109.5, 111.8, swing(fly([194, 862], [INL, 352], 109.5, 111.8), 109.5, 111.8, -11)); seg(111.8, 112.1, slide([INL, 352], [INL, 244], 111.8, 112.1)); seg(112.1, 112.6, slide([INL, 244], hR, 112.1, 112.6)); seg(112.6, 112.95, slide(hR, tR, 112.6, 112.95)); seg(112.95, SAVE, runOf([tR, [-18, 110], [CX, 88], [CX, 66]], 112.95, SAVE));
      seg(SAVE, DENT, fly([CX, 66], [CX, 560], SAVE, DENT)); { const f = fly([CX, 560], [CX + 6, -40], DENT, 116.5); seg(DENT, 116.5, T => { const q = f(T); return [q[0], q[1], q[1] < 30 ? BR - 14 * rise(30 - q[1], 0, 26) : BR]; }); }
    } else { // right flipper, left spinner, round the arch, home in the scoop
      seg(free + off1, 108.6, fly(down, hL, free + off1, 108.6)); seg(108.6, 108.9, settle(hL, 108.6)); seg(108.9, 109.3, roll(hL, tL, 108.9, 109.3)); seg(109.3, 110.2, fly(tL, [-236, 556], 109.3, 110.2)); seg(110.2, 110.8, slide([-236, 556], [-236, 770], 110.2, 110.8)); seg(110.8, 111.3, T => { const u = phase(T, 110.8, 111.3); return [lerp(-236, -276, sin(u * PI / 2)), lerp(770, ARCH, u)]; });
      seg(111.3, 113, lap(111.3, 113, 0.75)); seg(113, 114.2, swing(fly(archAt(0.75, 22), [187, 604], 113, 114.2), 113, 114.2, -4)); seg(114.2, 114.6, fly([187, 604], SCOOP, 114.2, 114.6)); /* off a ship and in */ seg(114.6, 115.2, gulp(114.6, 115.2)); }
    return S;
  }));
  const steelAt = (i, T) => { const S = STEEL()[i]; return T < S[0].a || T >= S[S.length - 1].b ? null : where(S, T); };
  const calmBall = (T, back = 0.5, on = 0.35) => { let s = [0, 0, 0]; for (let i = 0; i < 6; i++) s = add(s, ballAt(clamp(T - back + (back + on) * i / 5, 0, GONE)), 1 / 6); return s; };
  // Flippers: 0 at rest, 1 up. They hold the ball, let it roll to the tip and hit it.
  const flip = (T, right) => max(...(right ? [[69.2, 70.3], [71.06, 71.5], [78.8, 84], [84.76, 85.2], [106.5, 106.72], [107.16, 107.5], [113.14, 113.5]] : [[48, 49.2], [49.96, 50.4], [100, 103.8], [104.56, 105], [107.4, 107.9], [108.26, 108.9], [109.26, 110.6], [111.16, 111.6], [113.14, 113.5], [115.2, 116], [116.76, 117.2], [81.2 + Z, 100 + Z], [100.86 + Z, 101.4 + Z]]).map(([a, b]) => phase(T, a + 0.04, a + 0.16) * (1 - phase(T, b, b + 0.16))));
  const flipDir = (T, right) => { const a = lerp(-0.47, 0.46, flip(T, right)); return right ? PI - a : a; };
  const flipM = (T, right) => max(...(right ? [[90.9, 91.4], [91.76, 92.1]] : [[94.8, 95.3], [95.66, 96]]).map(([a, b]) => phase(T, a + 0.04, a + 0.16) * (1 - phase(T, b, b + 0.16))));
  // The moon swings in its groove; it is at the gap at exactly the right moment.
  const moonX = T => CX + (T < SAVE ? 150 * sin((T - SAVE) * 0.62) : 44 * sin((T - SAVE) * 3.4) * exp(-(T - SAVE) * 0.9) + 120 * sin((T - SAVE) * 0.5) * rise(T, SAVE + 1, SAVE + 6));
  const capUp = T => rise(T, 102.9, 104.3) * (1 - rise(T, 79.9 + Z, 81.1 + Z)), postUp = (i, T) => rise(T, 103.1 + i * 0.2, 104.2 + i * 0.2) * (1 - phase(T, PYL[i] + 0.05, PYL[i] + 0.4) ** 2);
  const shipUp = (i, T) => { const up = 12.2 + i * 0.22, base = rise(T, up, up + 0.45), down = i < 3 ? phase(T, SHIPT[i] + 0.1, SHIPT[i] + 0.5) ** 2 : 0; return base * (1 - down); };

  // ---- Paintings: made once, a piece at a time while the key is still on its way in. ----
  const galaxy = raster.slow(720, 720, (u, v, o) => {
    const x = u * 2 - 1, y = v * 2 - 1, r = hypot(x, y); if (r > 1) { o[0] = o[1] = o[2] = o[3] = 0; return; }
    const w = fbm(x * 3 + 9, y * 3 + 4, 4, 0, 5) - 0.5, n = fbm(x * 9 + 3 + w * 2, y * 9 + 7, 4, 0, 9), a = atan2(y, x) * 2 + 5.4 * Math.log(r + 0.07) + w * 2.6, arm = pow(0.5 + 0.5 * cos(a), 2.4), fil = fbm(a * 1.1 + 20, Math.log(r + 0.05) * 9 + w * 5, 4, 0, 61), lane = pow(max(0, cos(a + 0.8)), 6) * (0.5 + n), dot1 = pow(max(0, noise(floor(u * 720) * 3.1 + floor(v * 720) * 7.7) - 0.965) * 28, 2), core = exp(-r * r / 0.0045), halo = exp(-r * r / 0.05);
    const d = (exp(-r * 1.9) * (0.035 + 2.3 * arm * pow(0.2 + 1.2 * fil, 2.4)) * (0.3 + 1.4 * n) + halo * 0.16 + core * 1.3 + dot1 * (0.25 + arm) * exp(-r * 1.2)) * (1 - min(0.86, lane * 1.15 * (1 - core))), warm = clamp(core * 1.3 + halo * 0.75, 0, 1), pinkk = pow(max(0, n - 0.5) * 2, 2) * arm * exp(-r * 1.6) * 2.6, edge = 1 - clamp((r - 0.62) / 0.38, 0, 1) ** 1.3;
    const s = q => 1 - exp(-q * 2.3);
    o[0] = s(d * lerp(0.42, 1, warm) + pinkk * 0.55); o[1] = s(d * lerp(0.56, 0.8, warm) + pinkk * 0.12); o[2] = s(d * lerp(1.12, 0.52, warm) + pinkk * 0.42); o[3] = edge;
  }, 10);
  const skyBand = raster.slow(480, 270, (u, v, o) => { // the galaxy seen from inside: a band with dust lanes
    const x = u * 6, y = (v - 0.5) * 2, w = fbm(x * 1.3, v * 4, 4, 0, 21) - 0.5, n = fbm(x * 3 + w, v * 11, 5, 0, 27), z = y + w * 0.5, band = exp(-z * z / 0.1), dust = clamp(1 - abs(fbm(x * 2, v * 7, 4, 0, 33) - 0.5) * 7, 0, 1) * exp(-((z + 0.05) ** 2) / 0.03), hot = exp(-((u - 0.5) ** 2) / 0.05);
    const d = band * (0.2 + 0.9 * n) * (0.45 + 0.8 * hot) * (1 - 0.85 * dust), edge = min(1, u * 5, (1 - u) * 5, v * 4, (1 - v) * 4);
    o[0] = d * lerp(0.42, 0.95, hot) + 0.05 * band; o[1] = d * lerp(0.44, 0.68, hot); o[2] = d * lerp(0.95, 0.62, hot) + 0.08 * band; o[3] = edge * clamp(band * 1.2, 0, 1);
  }, 3);
  const landTex = [
    lazy(() => raster(384, 192, (u, v, o) => { const w = fbm(u * 6, v * 5, 4, 6, 2) - 0.5, y = v * 30 + w * 5, b = 0.5 + 0.5 * sin(y) * cos(y * 0.37 + 1), n = fbm(u * 10, v * 40 + w * 5, 4, 10, 6), storm = exp(-(((u - 0.32) * 13) ** 2 + ((v - 0.62) * 17) ** 2)), k = 0.55 + 0.45 * b * (0.6 + 0.8 * n); o[0] = k * 0.98; o[1] = k * lerp(0.62, 0.8, b * n * 1.6) - storm * 0.28; o[2] = k * lerp(0.3, 0.56, b) - storm * 0.2; })),
    lazy(() => raster(320, 160, (u, v, o) => { const n = fbm(u * 5, v * 4, 5, 5, 12), m = fbm(u * 14, v * 11, 4, 14, 14), crack = pow(1 - abs(fbm(u * 7, v * 6, 4, 7, 18) * 2 - 1), 12), cap = clamp((abs(v - 0.5) - 0.42) * 16 + (m - 0.5) * 2, 0, 1); o[0] = lerp(0.5 + 0.5 * n * (0.6 + 0.7 * m) + crack * 0.4, 0.97, cap); o[1] = lerp(0.14 + 0.3 * n * m + crack * 0.34, 0.93, cap); o[2] = lerp(0.1 + 0.16 * n * m, 0.9, cap); })),
    lazy(() => raster(320, 160, (u, v, o) => { const n = fbm(u * 5, v * 4, 5, 5, 40), land = clamp((n - 0.53) * 12, 0, 1), m = fbm(u * 16, v * 12, 3, 16, 44), cl = clamp((fbm(u * 8, v * 9, 5, 8, 47) - 0.52) * 6, 0, 1); o[0] = lerp(lerp(0.05, 0.42, land * m * 1.5), 0.96, cl); o[1] = lerp(lerp(0.34, 0.7 * (0.5 + m * 0.7), land), 0.98, cl); o[2] = lerp(lerp(0.78, 0.36, land), 1, cl); })) ];
  const moonTex = (() => { const pits = Array.from({ length: 46 }, (_, i) => [noise(i + 3), 0.08 + 0.84 * noise(i + 60), 0.012 + 0.05 * noise(i + 90) ** 2]); return raster.slow(256, 128, (u, v, o) => { let k = 0.62 + 0.3 * fbm(u * 8, v * 6, 5, 8, 70); for (const [a, b, r] of pits) { let du = abs(u - a); du = min(du, 1 - du) * 2 * sin(v * PI); const d = hypot(du, v - b) / r; if (d < 1.3) k += d < 0.85 ? -0.2 : 0.2 * (1.3 - d) / 0.45; } o[0] = k; o[1] = k * 0.97; o[2] = k * 0.92; }, 4); })();
  const ballTex = lazy(() => raster(192, 96, (u, v, o) => { // the capsule: glass above, navy enamel below, a gold band between
    const band = abs(v - 0.5) < 0.085, mark = v < 0.36 && (abs(((u * 4 + v * 1.2) % 1) - 0.5) < 0.17), rib = v > 0.6 && abs(((u * 6) % 1) - 0.5) < 0.05; const q = band ? [1, 0.8, 0.3] : mark ? [1, 0.2, 0.14] : v < 0.5 ? [0.92, 0.96, 1] : rib ? [1, 0.82, 0.36] : [0.16, 0.27, 0.84]; o[0] = q[0]; o[1] = q[1]; o[2] = q[2]; }));
  const keyPic = lazy(() => model.drawing(root.SentaiKeys.renderKey('kyuranger', 'after'), 480, 1090));
  const PREP = [...galaxy.steps, () => chromeTex(), landTex[0], landTex[1], landTex[2], ...moonTex.steps, ...skyBand.steps, ballTex, () => PATH(), () => blackHoleWarm()];
  const blackHoleWarm = lazy(() => model.lightPath(6, 1) || 1);
  const prep = n => PREP[n]?.();

  // ---- Solid pieces. flat() lays a plate's outline on the table: its [x, y] become x and z, its front looks up. ----
  const flat = (pts, top, depth, m, o) => move(plate(pts, depth, m, { bevel: 1.4, ...o }), { turn: [PI / 2, 0, 0], at: [0, top, 0] });
  const steelM = mats.metal('#c6ccd6', { metal: 0.6 }), trimS = mats.metal('#8892ac', { metal: 0.5, spec: 1.1 }), darkM = mats.plastic('#141832'), navyM = mats.paint(navy, { spec: 0.7, gloss: 50 }), goldM = mats.metal('#e6b93e', { metal: 0.55, spec: 1.2 }), rubberM = mats.matte('#e9e4d4'), ironM = mat('#2a2f3c', { spec: 0.9, gloss: 34, metal: 0.45, rim: 0.5 }), hullM = mat('#4a5064', { spec: 1.1, gloss: 40, metal: 0.5, rim: 0.6 });
  const capsule2 = (l, r0, r1, n = 9) => [...Array.from({ length: n }, (_, i) => { const a = PI / 2 + PI * i / (n - 1); return [r0 * cos(a), r0 * sin(a)]; }), ...Array.from({ length: n }, (_, i) => { const a = -PI / 2 + PI * i / (n - 1); return [l + r1 * cos(a), r1 * sin(a)]; })];
  const flipper = lazy(() => join(flat(capsule2(FL - 9, 17, 10), 21, 16, rubberM, { bevel: 2.4 }), over(flat(capsule2(FL - 11, 12.5, 6.4), 25, 5, 'enamel', { bevel: 1.6 }), 6), over(move(lathe([[0, 0], [6, 0], [6, 2.4], [3, 4], [0, 4.4]], 14, goldM), { at: [0, 25, 0] }), 12), over(flat(model.star(5.4, 2.3).map(([x, y]) => [x + 32, y]), 26, 1.4, goldM, { bevel: 0.3, fan: true }), 12)));
  const segs = (z0, z1, n, f) => join(...Array.from({ length: n }, (_, i) => f(lerp(z0, z1, i / n), lerp(z0, z1, (i + 1) / n))));
  const rail = s => segs(-70, 1230, 9, (a, b) => { const l = b - a; return join(move(block(16, 176, l, navyM, { bevel: 2, y: -134 }), { at: [s * 312, 0, (a + b) / 2] }), over(move(block(20, 7, l, trimS, { bevel: 2, y: 42 }), { at: [s * 312, 0, (a + b) / 2] }), 4), over(move(block(4, 5, l - 5, 'neon', { bevel: 1.4, y: 22 }), { at: [s * 302.5, 0, (a + b) / 2] }), 4)); });
  const rails = sides.map(s => lazy(() => rail(s)));
  const backWall = lazy(() => join(move(block(640, 176, 16, navyM, { bevel: 2, y: -134 }), { at: [0, 0, 1206] }), ...[0, 1].map(k => over(surface((u, v) => { const [x, z] = archAt(PI * (k ? 1 - u : u), k ? 0 : 3); return [x, lerp(0, 40, v), z]; }, 30, 1, k ? darkM : steelM), 0)), over(tube(Array.from({ length: 31 }, (_, i) => { const [x, z] = archAt(PI * i / 30); return [x, 41, z]; }), 3.2, 6, goldM), 4)));
  const apron = lazy(() => join(move(block(640, 190, 20, navyM, { bevel: 3, y: -142 }), { at: [0, 0, -78] }), move(block(572, 8, 58, navyM, { bevel: 2, y: 30 }), { at: [-26, 0, -38] }), over(move(block(640, 9, 26, trimS, { bevel: 3.4, y: 44 }), { at: [0, 0, -80] }), 5), over(move(block(520, 2, 3, goldM, { bevel: 0.6, y: 38 }), { at: [-30, 0, -14] }), 6), ...[-1, 1].flatMap(s => [0, 1, 2].map(i => over(flat(model.star(7 - i, 3 - i * 0.4).map(([x, y]) => [x + CX + s * (90 + i * 52), y - 38]), 40, 1.6, goldM, { bevel: 0.4, fan: true }), 8)))));
  const socket = lazy(() => move(join(lathe([[34, 0], [34, 5], [29, 9], [26, 16], [21, 18], [21, 11], [0, 11]], 28, goldM), over(lathe([[37, 0], [37, 3], [34, 4]], 28, steelM), 1), over(move(block(8, 1.2, 25, mats.matte('#04050c'), { bevel: 0.3 }), { at: [0, 11, 0] }), 8)), { at: [CX, 38, -38] }));
  const post = (x, z, h = 26, r = 6) => move(lathe([[r, 0], [r, h * 0.3], [r + 2.4, h * 0.36], [r + 2.4, h * 0.62], [r, h * 0.7], [r, h - 3], [r * 0.5, h], [0, h]], 10, i => rubberM), { at: [x, 0, z] });
  const sling = s => { const A = [CX + s * 148, 236], B = [CX + s * 193, 264], C = [CX + s * 193, 326], pts = [A, B, C]; return join(flat(pts, 30, 5, 'plastic', { bevel: 1.2 }), ...pts.map(p => post(p[0], p[1], 34, 5)), over(tube([[A[0] - s * 7, 16, A[1]], [C[0] - s * 7, 16, C[1] + 5]], 3.6, 7, rubberM), 0), over(flat(model.star(12, 5).map(([x, y]) => [x + CX + s * 181, y + 276]), 32, 1.4, goldM, { bevel: 0.4, fan: true }), 8)); };
  const wallB = (x0, z0, x1, z1, h, m, w = 6) => { const l = hypot(x1 - x0, z1 - z0), n = max(1, Math.round(l / 90)); return join(...Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n; return move(join(block(w, h - 4, l / n, m, { bevel: 1 }), over(block(w + 2, 5, l / n, goldM, { bevel: 1.2, y: h - 5 }), 3)), { at: [lerp(x0, x1, u), 0, lerp(z0, z1, u)], turn: [0, atan2(x1 - x0, z1 - z0), 0] }); })); };
  const fixtures = lazy(() => join(wallB(252, 40, 252, 905, 34, navyM), ...sides.flatMap(s => [sling(s), wallB(CX + s * 250, 218, CX + s * 250, 330, 24, navyM, 5), wallB(CX + s * 250, 218, CX + s * 122, 146, 22, navyM, 5)])));
  const rampM = lazy(() => join(...sides.map(s => tube([[-130 + s * 24, 3, 678], [-130 + s * 24, 16, 700], [-130 + s * 24, 50, 728], [-130 + s * 27, 76, 741]], 2.8, 7, goldM)), ...[[5, 696], [38, 718], [66, 738]].map(([y, z]) => tube([[-154, y, z], [-130, y - 7, z], [-106, y, z]], 1.8, 6, steelM)), ...sides.map(s => tube([[-130 + s * 24, 0, 730], [-130 + s * 24, 52, 730]], 2.4, 6, steelM))));
  const pedestal = q => join(lathe([[q.k - BR, 0], [q.k - BR, 3], [q.k - BR - 5, 6], [q.r * 0.62, 6]], 30, 'cap'), over(lathe([[q.r * 0.6, 4], [q.r * 0.52, 12], [q.r * 0.5, q.y - q.r * 0.72], [q.r * 0.66, q.y - q.r * 0.62]], 22, navyM), 1), over(lathe([[q.r * 0.68, 7], [q.r * 0.71, 9.5], [q.r * 0.68, 12], [q.r * 0.64, 9.5]], 26, goldM), 2));
  const skirt = q => lathe([[q.k - BR + 2, 0], [q.k - BR + 4, 2], [q.k - BR + 2, 5], [q.k - BR - 4, 5], [q.k - BR - 6, 2]], 30, steelM);
  const bumperM = BUMP.map(q => lazy(() => pedestal(q))), skirtM = BUMP.map(q => lazy(() => skirt(q)));
  // A Jark Matter ship, nose down in its slot like a drop target: a hooked hull, two blades, one slit of an eye.
  const raider = lazy(() => { const hull = [[-15, 2], [15, 2], [21, 26], [15, 47], [6, 60], [-6, 60], [-15, 47], [-21, 26]], blade = [[15, 12], [27, 27], [30.5, 52], [24.5, 41], [18, 36]];
    return join(move(crown(hull, 13, hullM, { bevel: 2.6, rise: 7, x: 0, y: 0.05 }), { at: [0, 0, -4] }), ...sides.map(s => move(plate(blade.map(([x, y]) => [s * x, y]), 6, ironM, { bevel: 1.4, fan: true }), { at: [0, 0, 1] })), over(move(plate([[-13, 33], [0, 28], [13, 33], [11, 37.5], [0, 34], [-11, 37.5]], 2.4, 'eye', { bevel: 0.4, fan: true }), { at: [0, 0, -13.2] }), 16), over(move(plate([[-3, 6], [3, 6], [5, 20], [-5, 20]], 2, ironM, { bevel: 0.6 }), { at: [0, 0, -8.6] }), 8), over(move(plate([[-6, 47], [6, 47], [3, 58], [-3, 58]], 2, 'trim', { bevel: 0.6 }), { at: [0, 0, -9.4] }), 9)); });
  const captain = lazy(() => { const hull = [[-30, 2], [30, 2], [44, 40], [36, 78], [16, 104], [-16, 104], [-36, 78], [-44, 40]], blade = [[34, 20], [66, 44], [82, 100], [60, 76], [38, 64]], horn = s => tube([[s * 14, 98, 2], [s * 26, 118, 0], [s * 26, 138, -6], [s * 14, 154, -12]], u => 6 * (1 - u) + 0.4, 9, ironM);
    return join(move(crown(hull, 26, hullM, { bevel: 4.4, rise: 14, x: 0, y: 0.06 }), { at: [0, 0, -8] }), ...sides.flatMap(s => [move(plate(blade.map(([x, y]) => [s * x, y]), 11, ironM, { bevel: 2.4, fan: true }), { at: [0, 0, 2] }), horn(s)]), over(move(plate([[-27, 58], [0, 46], [27, 58], [23, 68], [0, 59], [-23, 68]], 4, 'eye', { bevel: 0.7, fan: true }), { at: [0, 0, -26] }), 30), over(move(lathe([[0, 0], [11, 0], [9, 5], [0, 7]], 18, 'eye2'), { at: [0, 30, -21], turn: [-PI / 2, 0, 0] }), 30), over(move(plate([[-14, 78], [14, 78], [8, 98], [-8, 98]], 3, 'trim', { bevel: 0.8 }), { at: [0, 0, -20] }), 20)); });
  // The stripes: one forearm's pair, as the two square bands they are on the robot, each in a front and a back half.
  const bandHalf = (f, m, t = 5.4, W = 45, D = 38, H = 9) => join(...[-8, 8].flatMap(y => [move(block(W, H, t, m, { bevel: 1.5, y: y - H / 2 }), { at: [0, 0, f * (D / 2 - t / 2)] }), ...sides.map(q => move(block(t, H, D / 2, m, { bevel: 1.2, y: y - H / 2 }), { at: [q * (W / 2 - t / 2), 0, f * D / 4] }))]));
  const halves = lazy(() => [bandHalf(-1, 'stripe'), bandHalf(1, 'stripe')]), stripes = lazy(() => join(...halves())), ARM = [87, 273, -0.5];
  const stripeLook = (e = 0.25) => ({ stripe: mat('#e02a20', { spec: 0.9, gloss: 40, emit: e, rim: 0.6 }) });
  const cupHalf = (up, m) => lathe(Array.from({ length: 8 }, (_, i) => { const a = up ? PI / 2 * i / 7 : -PI / 2 + PI / 2 * i / 7; return [BR * cos(a) + (i === (up ? 7 : 0) ? 0 : 0), BR * sin(a)]; }), 26, m);
  const dome = lazy(() => cupHalf(true, mat('#cfe2ff', { spec: 1.6, gloss: 90, rim: 1.6, alpha: 0.24, wrap: 0.4, emit: 0.04 }))), cup = lazy(() => join(cupHalf(false, navyM), over(lathe([[BR - 0.4, 0], [0, 0]], 26, mats.metal('#ffd66a', { two: true })), 0))), belt = lazy(() => join(lathe([[BR - 0.5, -3.4], [BR + 1.6, -2.6], [BR + 1.6, 2.6], [BR - 0.5, 3.4]], 30, goldM), over(move(lathe([[0, 0], [4.4, 0], [3.6, 2], [0, 2.6]], 12, 'gem'), { at: [0, 0, -BR - 1], turn: [-PI / 2, 0, 0] }), 6), ...[1, 2, 3].map(i => over(move(block(3, 6.4, 2, goldM, { bevel: 0.6, y: -3.2 }), { at: [sin(i * PI / 2) * (BR + 1.6), 0, -cos(i * PI / 2) * (BR + 1.6)], turn: [0, -i * PI / 2, 0] }), 3))));
  // The plunger: a knob, a rod, a spring that really shortens, a rubber tip.
  const rod = lazy(() => move(join(lathe([[0, 0], [2.8, 0], [2.8, 130], [0, 130]], 10, steelM), move(lathe([[0, -16], [11, -14], [14, -6], [12, 0], [4, 3]], 20, 'knob'), {}), over(move(lathe([[0, 0], [10, 0], [11, 3], [11, 9], [8, 12], [0, 12]], 16, rubberM), { at: [0, 126, 0] }), 1)), { turn: [PI / 2, 0, 0] }));
  const knobM = lazy(() => move(join(lathe([[0, -16], [11, -14], [14, -6], [12, 0], [4, 3]], 20, 'knob'), over(lathe([[4, 2], [2.8, 4], [2.8, 12]], 10, steelM), 1)), { turn: [PI / 2, 0, 0] }));
  const spring = (z0, z1) => tube(Array.from({ length: 101 }, (_, i) => { const a = i / 100 * tau * 8; return [cos(a) * 8.4, sin(a) * 8.4, lerp(z0, z1, i / 100)]; }), 1.7, 5, steelM);

  // ---- The rest of the hardware (Axel, 2026-12-22: "the table feels empty"): star lanes under the arch, two spinners, a belt of
  // rocks round the red and the blue planet, a space station, a rocket and a dish by the flippers, lamps on the walls, and a
  // wire track right round the table with a comet running on it. ----
  const LANES = [-121, -42, 38], SPINS = [{ at: [-262, 850], w: 27, t: [73.22, 111], dir: [-1, -1] }, { at: [194, 905], w: 31, t: [76.435, 109.5, 113.565], dir: [1, -1, 1] }], STATION = [-224, 1010], YARD = 236, BELT = [92, 880, 74, 186], CUPS = [[430, '#ffb45a'], [700, '#5ac8ff'], [960, '#b48aff']];
  const laneM = lazy(() => join(...[[-160, 40], [-82, 6], [-2, 0], [78, 2]].map(([x, low]) => { const pts = [...Array.from({ length: 7 }, (_, i) => [x + 5.5 * cos(PI * i / 6), 1117 - low + 5.5 * sin(PI * i / 6)]), ...Array.from({ length: 7 }, (_, i) => [x + 5.5 * cos(PI + PI * i / 6), 1092 - low + 5.5 * sin(PI + PI * i / 6)])]; return join(flat(pts, 25, 25, navyM, { bevel: 1 }), over(flat(pts.map(([a, z]) => [x + (a - x) * 1.25, 1104.5 - low + (z - 1104.5 + low) * 1.06]), 29, 4, goldM, { bevel: 1 }), 5)); })));
  const spinPost = q => join(...sides.map(k => post(q.at[0] + k * (q.w + 5), q.at[1], 48, 3.4))), spinPosts = SPINS.map(q => lazy(() => spinPost(q)));
  const spinPlate = SPINS.map(q => lazy(() => join(move(block(q.w * 2 - 2, 34, 2.4, 'spin', { bevel: 1, y: -17 }), {}), tube([[-q.w - 5, 0, 0], [q.w + 5, 0, 0]], 1.6, 6, steelM), ...sides.map(f => over(move(plate(model.star(12, 5), 1.4, goldM, { bevel: 0.3, fan: true }), { at: [0, 0, f * 2], turn: [0, f > 0 ? PI : 0, 0] }), 4)))));
  // The ball lifts the plate and goes under it, then the plate whirls, and it comes to rest hanging down.
  const spun = (q, T) => q.t.reduce((a, t, i) => a + q.dir[i] * (1.45 * ease(phase(T, t - 0.12, t - 0.03)) + (T > t + 0.1 ? (4 * tau - 1.45) * (1 - exp(-(T - t - 0.1) * 1.1)) : 0)), 0);
  const rocks = [0, 1, 2, 3].map(k => lazy(() => surface((u, v) => { const a = u * tau, b = (v - 0.5) * PI, q = 1 + 0.2 * sin(2 * a + k * 2) * cos(b * 2) + 0.16 * sin(3 * a + k + b * 3); return [cos(a) * cos(b) * q, sin(b) * (0.78 + 0.1 * sin(k)), sin(a) * cos(b) * q * 0.9]; }, 8, 5, mat(['#a08a78', '#7f7f94', '#b09a7c', '#8a7488'][k], { spec: 0.25, gloss: 12, rim: 0.7 }), { seam: true })));
  const ROCKS = Array.from({ length: 26 }, (_, i) => ({ a: (i + 0.35 * noise(i + 5)) / 26 * tau, k: 0.9 + 0.22 * noise(i + 6), y: 60 + 22 * noise(i + 7), r: 4.4 + 7 * noise(i + 8) ** 2, tip: [noise(i + 9) * 6, noise(i + 10) * 6], m: i % 4 }));
  const mast = lazy(() => join(lathe([[17, 0], [17, 4], [9, 8], [4, 12], [3.4, 60], [0, 60]], 16, navyM), over(lathe([[19, 0], [19, 3], [17, 4.4]], 16, goldM), 1)));
  const wheelM = lazy(() => { const w = mats.plastic('#dfe4f4'); return join(tube(Array.from({ length: 24 }, (_, i) => [27 * cos(i * tau / 24), 0, 27 * sin(i * tau / 24)]), 6.6, 9, w, { closed: true }), ...[0, 1, 2].map(i => tube([[6 * cos(i * tau / 3), 0, 6 * sin(i * tau / 3)], [23 * cos(i * tau / 3), 0, 23 * sin(i * tau / 3)]], 2.2, 6, steelM)), lathe([[0, -14], [7, -13], [10, -6], [10, 6], [7, 14], [3, 17], [2, 20], [1, 34], [0, 34]], 16, w), ...sides.map(k => over(move(block(26, 1.4, 11, 'spin', { bevel: 0.4 }), { at: [k * 15, 24, 0] }), 2)), ...Array.from({ length: 12 }, (_, i) => { const a = (i + 0.5) * tau / 12; return over(move(block(5, 2.6, 1.2, 'win', { bevel: 0.3, y: -1.3 }), { at: [33.2 * cos(a), 0, 33.2 * sin(a)], turn: [0, -a + PI / 2, 0] }), 4); })); });
  const yardPts = k => [[277, 34], [277, 186], [246, 186], [182, 122], [182, 34]].map(([x, z]) => [CX + k * x, z]);
  const yardM = lazy(() => join(...sides.flatMap(k => { const q = yardPts(k), m = [CX + k * 236, 92]; return [flat(q, 13, 13, navyM, { bevel: 1.6 }), over(tube([...q, q[0]].map(([x, z]) => [m[0] + (x - m[0]) * 0.93, 13.4, m[1] + (z - m[1]) * 0.93]), 1.5, 5, goldM), 5), ...(k < 0 ? [over(move(lathe([[25, 0], [25, 3], [20, 5], [0, 5]], 22, steelM), { at: [m[0], 13, m[1] - 6] }), 4)] : [over(flat(model.star(21, 9).map(([x, z]) => [CX + 246 + x, 68 + z]), 15, 2, goldM, { bevel: 0.5, fan: true }), 6)]), ...[0, 1, 2].map(i => over(move(lathe([[5, 0], [5, 2], [3, 4], [0, 4.6]], 12, 'win'), { at: [CX + k * (262 - i * 1), 13, 128 + i * 20] }), 5))]; })));
  const rocketM = lazy(() => { const w = mats.plastic('#eef0f8'), fin = [[9, 4], [24, -4], [24, 8], [10, 30]]; return join(lathe([[0, 6], [7, 6], [11, 14], [13, 30], [12, 48], [8.5, 62]], 16, w), lathe([[8.6, 62], [5, 73], [1.6, 80], [0, 82]], 16, mats.plastic('#e0342c')), over(lathe([[13.2, 24], [13.6, 27], [13.2, 30]], 16, mats.plastic('#e0342c')), 2), lathe([[4, 0], [6.4, 0], [5, 7]], 12, ironM), ...[0, 1, 2].map(i => move(plate(fin, 3, mats.plastic('#e0342c'), { bevel: 0.8 }), { turn: [0, i * tau / 3 + 0.5, 0] })), over(move(lathe([[5.6, 0], [5.6, 1.6], [4, 2.2]], 14, goldM), { at: [0, 46, -11.6], turn: [-PI / 2, 0, 0] }), 8), over(move(lathe([[0, 0], [4.2, 0], [3, 1.8], [0, 2.2]], 14, 'win'), { at: [0, 46, -11.8], turn: [-PI / 2, 0, 0] }), 9)); });
  const dishM = lazy(() => join(lathe([[9, 0], [6, 6], [4, 26], [0, 27]], 14, steelM), move(join(lathe([[3, 0], [14, 4], [22, 11], [26, 19]], 22, mats.plastic('#dfe4f4', { two: true })), over(tube([[0, 2, 0], [0, 24, 0]], 1.2, 6, goldM), 6), over(move(ball(3.6, 'win', 10, 6), { at: [0, 26, 0] }), 8)), { at: [0, 32, 0], turn: [-0.95, 0, 0] })));
  const cupM = lazy(() => join(lathe([[17, 0], [17, 4], [14, 6]], 18, goldM), over(lathe([[14, 5], [13.4, 12], [9, 19], [0, 22]], 18, 'cup'), 1)));
  const scoopM = lazy(() => join(lathe([[23, 0], [31, 0], [31, 4], [25, 6], [22, 1]], 30, goldM), over(move(surface((u, v) => { const a = PI * (0.08 + 0.84 * u), q = lerp(30, 16, v * v); return [q * cos(a), lerp(3, 40, sin(v * PI / 2)), q * sin(a) + 2]; }, 16, 5, mats.paint('#2f6ad0', { spec: 0.9, two: true })), {}), 0), over(tube(Array.from({ length: 17 }, (_, i) => { const a = PI * (0.08 + 0.84 * i / 16); return [16 * cos(a), 40, 16 * sin(a) + 2]; }), 2, 6, goldM), 3)));
  const pylonM = lazy(() => join(lathe([[12, 0], [12, 6], [8, 10], [7, 40], [11, 46], [11, 50]], 8, hullM, { hard: true }), lathe([[10, 50], [13, 58], [0, 82]], 6, 'eye', { hard: true }), ...[0, 1, 2, 3].map(i => move(plate([[8, 4], [18, 0], [16, 30], [8, 40]], 3, ironM, { bevel: 0.8 }), { turn: [0, i * PI / 2 + PI / 4, 0] }))));
  // The mini table: a tray of its own, hung on an arm outside the left wall, with three moons and two small flippers.
  const TRAY = [[-128, -152], [-128, 92], [-104, 142], [-52, 166], [52, 166], [104, 142], [128, 92], [128, -152], [44, -188], [-44, -188]].map(([x, z]) => [MINI[0] + x, MINI[1] + z]);
  const trayM = lazy(() => { const ring3 = y => [...TRAY, TRAY[0]].map(([x, z]) => [x, y, z]), n = TRAY.length; return join(flat(TRAY, MY - 1, 16, navyM, { bevel: 2 }), over(tube(ring3(MY - 9), 3.4, 6, 'neon'), 4)); });
  const trayTop = lazy(() => { const wall = (a, b) => wallB(TRAY[a][0], TRAY[a][1], TRAY[b][0], TRAY[b][1], 24, trimS, 6), up = M => move(M, { at: [0, MY - 1, 0] }), gutter = k => wallB(MINI[0] + k * 126, 712, MINI[0] + k * 88, 694, 18, navyM, 5); return join(...[[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]].map(([a, b]) => up(wall(a, b))), up(gutter(1)), up(gutter(-1)), ...sides.map(k => up(wallB(MINI[0] + k * 126, 650, MINI[0] + k * 44, 613, 18, trimS, 6)))); });
  const armM = lazy(() => join(move(block(110, 14, 34, navyM, { bevel: 3, y: -7 }), { at: [-352, 62, 800], turn: [0, 0, -0.5] }), move(block(110, 10, 22, trimS, { bevel: 3, y: -5 }), { at: [-352, 50, 700], turn: [0, 0, -0.55] })));
  const moonBase = lazy(() => join(...MOONS.map(q => move(join(lathe([[21, 0], [21, 3], [17, 7], [10, 8]], 22, 'cap'), over(lathe([[22, 5], [24, 7.5], [22, 10], [19, 7.5]], 24, steelM), 2)), { at: [q.at[0], MY, q.at[1]] }))));
  const wireOf = pts => { const n = pts.length, side = pts.map((p, i) => { const d = sub(pts[min(n - 1, i + 1)], pts[max(0, i - 1)]); return norm([d[2], 0, -d[0]]); }), rise1 = pts.map((p, i) => { const u = cross(norm(sub(pts[min(n - 1, i + 1)], pts[max(0, i - 1)])), side[i]); return u[1] < 0 ? u.map(v => -v) : u; }), out = []; for (let i = 0; i < n - 1; i += 5) { const j = min(n - 1, i + 5), run = (k, y) => pts.slice(i, j + 1).map((p, m) => add(add(p, side[i + m], k), rise1[i + m], y)); out.push({ mid: pts[(i + j) >> 1], M: join(tube(run(11, -17), 1.8, 5, goldM), tube(run(-11, -17), 1.8, 5, goldM), tube(run(22.5, 2), 1.5, 5, steelM), tube(run(-22.5, 2), 1.5, 5, steelM), tube([[22.5, 2], [16, -16.5], [0, -23], [-16, -16.5], [-22.5, 2]].map(([k, y]) => add(add(pts[i], side[i], k), rise1[i], y)), 1.4, 5, steelM)) }); } return out; };
  const wires = lazy(() => [...wireOf(WIRE_IN().slice(5, -6)), ...wireOf(WIRE_OUT())]);
  const chromeTex = lazy(() => raster(128, 64, (u, v, o) => { const h = 0.5 - v, w = fbm(u * 6, v * 5, 3, 0, 71) * 0.12, k = h + w; const q = k > 0.03 ? lerp(0.62, 1, clamp(k * 2.4, 0, 1)) : k > -0.03 ? 0.14 : lerp(0.3, 0.52, clamp(-k * 2, 0, 1)); o[0] = q * 0.94; o[1] = q * 0.97; o[2] = min(1, q * 1.08); o[3] = 1; }));
  const TRACK = lazy(() => { const y = u => 82 - 28 * sin(PI * u) ** 2, side = k => Array.from({ length: 12 }, (_, i) => { const z = lerp(212, 900, i / 11); return [k * 301, i < 2 ? [36, 66][i] : 82, z]; }), back = Array.from({ length: 27 }, (_, i) => { const u = i / 26, [x, z] = archAt(PI * u, -2); return [x, y(u), z]; }); return [...side(1), ...back, ...side(-1).reverse()]; });
  const trackM = lazy(() => { const pts = TRACK(), n = pts.length, out = pts.map((p, i) => { const d = norm(sub(pts[min(n - 1, i + 1)], pts[max(0, i - 1)])); return norm([d[2], 0, -d[0]]); }), cut = []; for (let i = 0; i < n - 1; i += 5) { const j = min(n - 1, i + 5), run = k => pts.slice(i, j + 1).map((p, m) => add(p, out[i + m], k)); cut.push({ mid: pts[(i + j) >> 1], M: join(tube(run(7), 1.7, 5, steelM), tube(run(-7), 1.7, 5, steelM), ...pts.slice(i, j).map((p, m) => tube([add(p, out[i + m], 7), add(p, [0, -4, 0]), add(p, out[i + m], -7)], 1.2, 4, goldM)), ...[i + 2].filter(m => m < n && !CUPS.some(([z]) => abs(pts[m][0]) > 250 && abs(pts[m][2] - z) < 24)).map(m => tube([add(pts[min(m, n - 1)], [0, -4, 0]), [pts[min(m, n - 1)][0], 40, pts[min(m, n - 1)][2]]], 1.6, 5, steelM))) }); } return cut; });
  const trackAt = u => { const pts = TRACK(), q = clamp(u, 0, 0.9999) * (pts.length - 1), i = floor(q); return mid(pts[i], pts[i + 1], q - i); };
  const cometAt = T => T < 14 ? -1 : ((T - 14) % 10.5) / 7.2; // 0 to 1 on the track, more than 1 under the table
  // Whatever lets go of the table goes round the hole and in: where something that stood at p is after u of the way.
  const fallIn = (p, u) => { const e = u * u, dx = p[0] - HOLE[0], dz = p[2] - HOLE[1], q = hypot(dx, dz) * pow(1 - e, 0.7) + 12 * e, a = atan2(dz, dx) + 2.8 * e * e + 0.9 * e; return [HOLE[0] + q * cos(a), lerp(p[1], 46, ease(u)) + 22 * sin(u * PI) * (1 - e), HOLE[1] + q * sin(a)]; };

  const runAway = (p, u) => { const q0 = hypot(p[0] - HOLE[0], p[2] - HOLE[1]), a = atan2(p[2] - HOLE[1], p[0] - HOLE[0]) + 2.4 * u + 4.6 * u * u, q = u < 0.3 ? lerp(q0, 200, ease(u / 0.3)) : 12 + 188 * (1 - ((u - 0.3) / 0.7) ** 1.7); return [HOLE[0] + q * cos(a), lerp(p[1], 58, ease(phase(u, 0, 0.32))), HOLE[1] + q * sin(a)]; };

  // The backbox and its screen: 100 dots by 120.
  const COLS = 100, ROWS = 120, DOT = 5.6, SCR = { x0: -280, y0: 206, z: 1232 }, SH = ROWS * DOT;
  const dots = lazy(() => dotMatrix(COLS, ROWS, { fine: 2 }));
  const cabinet = lazy(() => { const Z = SCR.z, top = SCR.y0 + SH, bar = (x, y, w, h, d, m, z = 0, b = 4) => move(block(w, h, d, m, { bevel: b }), { at: [x, y, Z + z + d / 2] });
    return join(bar(0, 24, 690, top + 60 - 24, 110, navyM, 10, 5), over(join(...sides.map(s => bar(s * 313, SCR.y0 - 6, 62, SH + 12, 30, navyM, -20)), bar(0, top, 690, 62, 30, navyM, -20), bar(0, 24, 690, SCR.y0 - 24, 34, navyM, -24)), 400)
      ); });
  const cabTrim = lazy(() => { const Z = SCR.z, top = SCR.y0 + SH, bar = (x, y, w, h, d, m, z = 0, b = 4) => move(block(w, h, d, m, { bevel: b }), { at: [x, y, Z + z + d / 2] });
    return join(...sides.map(s => over(bar(s * 283, SCR.y0 - 4, 5, SH + 8, 8, goldM, -24, 1.6), 6)), ...[SCR.y0 - 6, top].map(y => over(bar(0, y, 572, 5, 8, goldM, -24, 1.6), 6)),
      ...sides.flatMap(s => [over(move(lathe([[74, 0], [74, 5], [66, 8], [60, 3], [0, 3]], 34, m => m === 3 ? darkM : goldM, { hard: true }), { at: [s * 236, 114, Z - 24], turn: [-PI / 2, 0, 0] }), 14)]),
      ...sides.map(s => over(bar(s * 338, 24, 8, top + 36, 40, 'neon', -14, 2), 6))); });
  const topper = lazy(() => { const y = SCR.y0 + SH + 130, Z = SCR.z; return join(move(lathe([[62, -8], [76, -6], [78, 0], [76, 6], [62, 8], [60, 0]], 40, goldM), { at: [0, y, Z + 30], turn: [PI / 2, 0, 0] }), ...[0, 1, 2, 3].map(i => move(ball(11, goldM, 12, 8), { at: [78 * cos(i * PI / 2 + PI / 4), y + 78 * sin(i * PI / 2 + PI / 4), Z + 30] })), over(move(plate(model.star(46, 19), 12, 'neon', { bevel: 3, fan: true }), { at: [0, y, Z + 22] }), 4), move(block(40, 70, 24, navyM), { at: [0, y - 140, Z + 30] })); });

  // ================================= Drawing the machine =================================
  const STARS = Array.from({ length: 620 }, (_, i) => { const u = noise(i * 3 + 11) * 2 - 1, a = noise(i * 3 + 12) * tau, r = sqrt(1 - u * u); return [r * cos(a), u, r * sin(a), noise(i * 3 + 13) ** 2.6]; });
  const DEEP = Array.from({ length: 360 }, (_, i) => [(noise(i + 40) - 0.5) * 1500, -30 - 420 * noise(i + 41), -300 + 1700 * noise(i + 42), noise(i + 43) ** 2]);
  const starsIn = (c, X, Y, list, at, size, a = 1) => { const bins = [[], [], []]; for (const s of list) { const q = at(s); if (!q || abs(q[0]) > X * 1.05 || abs(q[1]) > Y * 1.05) continue; const m = s[3]; bins[m > 0.5 ? 2 : m > 0.14 ? 1 : 0].push([q[0], q[1], (0.7 + 2 * m) * size]); } bins.forEach((bin, j) => { if (!bin.length) return; c.fillStyle = rgba(['#a9b8ff', '#dfe6ff', white][j], [0.45, 0.75, 1][j] * a); c.beginPath(); for (const [x, y, r] of bin) c.rect(x - r, y - r, r * 2, r * 2); c.fill(); }); };
  const seen = (P, p, r, X, Y) => { const v = P.view(p); return v[2] > -r && abs(v[0]) < max(0, v[2]) * X / P.f + r * 1.3 && abs(v[1]) < max(0, v[2]) * Y / P.f + r * 1.3; };
  const floorOf = (P, pts, y = 0) => space.clipNear(pts.map(p => P.view([p[0], y, p[1]])), P.near).map(P.screen);
  const pathOf = (c, q) => q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
  const roundPts = (at, r, n = 30) => Array.from({ length: n }, (_, i) => [at[0] + r * cos(i * tau / n), at[1] + r * sin(i * tau / n)]);
  const onFloor = (c, P, pts, y, fill, edge, w) => space.face(c, P, pts.map(p => [p[0], y, p[1]]), fill, edge, w);
  const along2 = (way, u) => { let L = 0; const l = way.slice(1).map((p, i) => { const d = hypot(p[0] - way[i][0], p[1] - way[i][1]); L += d; return d; }); let s = u * L; for (let i = 0; i < l.length; i++) { if (s <= l[i] || i === l.length - 1) return [lerp(way[i][0], way[i + 1][0], min(1, s / l[i])), lerp(way[i][1], way[i + 1][1], min(1, s / l[i]))]; s -= l[i]; } };
  const smoothWay = way => { const out = []; for (let i = 0; i < way.length - 1; i++) { const p = way[max(0, i - 1)], a = way[i], b = way[i + 1], e = way[min(way.length - 1, i + 2)]; for (let j = 0; j < 8; j++) { const t = j / 8, f = k => 0.5 * (2 * a[k] + (b[k] - p[k]) * t + (2 * p[k] - 5 * a[k] + 4 * b[k] - e[k]) * t * t + (3 * a[k] - p[k] - 3 * b[k] + e[k]) * t * t * t); out.push([f(0), f(1)]); } } out.push(way[way.length - 1]); return out; };
  LIGHTS.forEach(([k]) => { SIGNS[k].way = smoothWay(SIGNS[k].way); });

  // One constellation set in the glass: grey until its light arrives, then star by star, and it stays lit.
  function star9(c, P, k, T, a = 1) {
    const s = SIGNS[k], v = P.view([s.at[0], 0, s.at[1]]); if (v[2] < P.near + 30) return;
    const u = P.f / v[2], lit = litAt(k, T), big = k ? 1 : 1.15, n = s.ln.length, tintA = ease(lit) * a, live = litAt(k, T) >= 1 ? 1 : 0;
    onFloor(c, P, roundPts(s.at, SR + 5), 0.4, rgba('#060922', 0.5), rgba(tint('#5e6aa8', gold, tintA), 0.55 + 0.3 * tintA), max(1, 1.5 * u));
    if (tintA > 0) { onFloor(c, P, roundPts(s.at, SR + 3), 0.5, q => { const x = q.reduce((m, p) => m + p[0], 0) / q.length, y = q.reduce((m, p) => m + p[1], 0) / q.length, g = c.createRadialGradient(x, y, 0, x, y, 56 * u); g.addColorStop(0, rgba(s.col, 0.42 * tintA)); g.addColorStop(1, rgba(s.col, 0.06 * tintA)); return g; }); }
    s.ln.forEach(([i, j], m) => { const p = s.p[i], q = s.p[j], w = clamp(lit * n - m, 0, 1), P3 = p2 => [p2[0], 0.6, p2[1]], e = [lerp(p[0], q[0], w), lerp(p[1], q[1], w)]; space.seg(c, P, P3(p), P3(q), rgba('#aebaf4', 0.75), max(1, 1.8 * u)); if (w > 0) { space.seg(c, P, P3(p), P3(e), rgba(s.col, 0.4 * a), 7 * u * big); space.seg(c, P, P3(p), P3(e), rgba(light(s.col, 0.65), a), 2.4 * u * big); } });
    s.p.forEach((p, i) => { const on = max(live, clamp(lit * (n + 1) - i, 0, 1)), r = (i % 3 ? 6.6 : 8.6) * big, q = P.proj([p[0], 0.7, p[1]]); if (!q) return; onFloor(c, P, model.star(r, r * 0.46).map(z => [z[0] + p[0], z[1] + p[1]]), 0.8, on > 0.02 ? tint('#4c58a0', light(s.col, 0.7), on) : '#4c58a0', rgba(on > 0.5 ? white : '#ccd4ff', 0.95), max(0.9, 1.2 * u)); if (on > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, q[0], q[1], 24 * u * big, haloOf(s), 0.62 * on * a); c.restore(); } });
  }
  // The way from what was hit to its constellation: an engraved line, a light that runs along it, and it stays warm.
  function runner(c, P, k, T) {
    const s = SIGNS[k], hit = s.hits.reduce((a, t) => T >= t ? t : a, s.hits[0]), u = phase(T, hit, hit + 0.55), pts = s.way.map(p => P.proj([p[0], 0.4, p[1]])); if (pts.some(p => !p)) return;
    const z = P.f / pts[pts.length >> 1][2]; line(c, pts, rgba(gold, 0.24), max(0.8, 1.7 * z)); if (u <= 0) return;
    const n = Math.ceil(u * (pts.length - 1)), head = along2(s.way, u), h = P.proj([head[0], 0.6, head[1]]), on = pts.slice(0, n); if (h) on.push(h); const old = 1 - 0.72 * rise(T, hit + 1.4, hit + 3); line(c, on, rgba(haloOf(s), 0.4 * old), 5 * z); line(c, on, rgba(light(s.col, 0.5), 0.8 * old), 1.9 * z); if (h && u < 1) bloom(c, h[0], h[1], 24 * z, s.col, 1);
  }
  // Lamps set in the glass: they come on with what the ball does and stay on.
  const lidAt = T => rise(T, OPEN - 0.9, OPEN + 0.1); // the glass over the hole clouds before it folds down
  function inserts(c, P, T, on, rest, open) {
    const u = (x, z) => P.f / max(60, P.view([x, 0, z])[2]), lampOn = (pts, col, k, at) => { onFloor(c, P, pts, 0.55, tint(tint('#141a44', col, 0.22 * on), light(col, 0.35), k * rest), rgba(tint('#8c98d8', goldH, k), 0.4 + 0.4 * k), max(0.8, 1.2 * u(...at))); if (k > 0.05) { const q = P.proj([at[0], 0.6, at[1]]); if (q) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, q[0], q[1], 24 * P.f / q[2], col, 0.42 * k * rest); c.restore(); } } };
    const chevron = (x, z, w, h, dir = 1) => [[x - w, z - h * dir], [x, z], [x + w, z - h * dir], [x + w, z + h * 0.5 * dir], [x, z + h * 1.5 * dir], [x - w, z + h * 0.5 * dir]], shotZ = T < FIRE ? 0 : T < 37.5 ? ballAt(T)[2] : 2000, count = SIGNS.filter(s => T > s.hit + 0.5).length;
    for (let i = 0; i < 9; i++) { const z = 120 + i * 88; lampOn(chevron(LANE, z, 11, 9), '#ff9a4c', shotZ > z ? 1 - 0.55 * rise(T, 39, 41) : 0, [LANE, z]); }
    for (const k of sides) for (let i = 0; i < 3; i++) { const x = CX + k * 227, z = 244 + i * 26; lampOn(chevron(x, z, 9, 7, -1), '#5ac8ff', rise(T, 0, 1) * (count > i * 3 + (k > 0 ? 1 : 0) ? 1 : 0), [x, z]); }
    [640, 657].forEach((z, i) => lampOn(chevron(-130, z, 13, 8), '#ffb45a', gate(T, 79 + i * 0.2, 79.4 + i * 0.2, 112.6, 114), [-130, z]));
    LANES.forEach((x, i) => { const t = [40.62, 74.35, 74.62][i], k = rise(T, t, t + 0.35); lampOn(model.star(13, 5.8).map(q => [x + q[0], 1072 + q[1]]), '#ffe14a', k, [x, 1072]); });
    const at = [CX, 176], k = rise(T, 12.6, 14); for (const [r1, r2, turnBy] of [[30, 6, PI / 4], [38, 8, 0]]) onFloor(c, P, Array.from({ length: 8 }, (_, i) => { const a = turnBy + PI / 2 + i * PI / 4, q = i % 2 ? r2 : r1; return [at[0] + q * cos(a), at[1] + q * sin(a)]; }), 0.55, rgba(tint('#39427c', gold, 0.75 * k * rest), 0.85), rgba(goldH, 0.7), max(0.8, u(...at))); space.ringOn(c, P, at[0], at[1], 24, rgba(gold, 0.55), max(1, 1.5 * u(...at)), 0.5, 36);
    const shown = 1 - (T < GONE ? lidAt(T) : open); if (shown > 0) { c.save(); c.globalAlpha *= shown; space.ringOn(c, P, HOLE[0], HOLE[1], 104, rgba('#a9b6f4', 0.3), max(1, 1.2 * u(...HOLE)), 0.4, 56); SIGNS.forEach((s, i) => { const a = PI / 2 + i * tau / 9, q = [HOLE[0] + 104 * cos(a), HOLE[1] + 104 * sin(a)]; lampOn(roundPts(q, 9, 14), s.col, rise(T, s.hit + 0.5, s.hit + 1.1), q); }); c.restore(); }
  }
  // The big planet's rings, one half at a time so the planet and the ball can stand between them.
  function planet(c,P,at,r,pic,o) {
    return sceneView?.gpu ? sceneView.gpu.orb(at,r,pic,o) : globe(c,P,at,r,pic,o);
  }
  function decal(c,P,points,pic,opts,live=false) {
    if(sceneView?.gpu) sceneView.gpu.print(points,pic,live?5:6);
    else pin(c,P,points,pic,opts);
  }
  function saturn(c, P, q, T, back) {
    const o = [q.at[0], q.y, q.at[1]], d0 = P.view(o)[2], n = 56, pt = (a, r) => add(o, app(RINGR, [r * cos(a), 0, r * sin(a)])), hitA = rise(T, 81, 82.5) * (1 - rise(T, 84 + Z, 88 + Z) * 0.4);
    for (let i = 0; i < n; i++) { const a0 = i * tau / n, a1 = (i + 1.04) * tau / n, m = pt((a0 + a1) / 2, 92); if ((P.view(m)[2] > d0) !== back) continue; const v = sub(m, o), s0 = dot(v, SUN), off = hypot(...add(v, SUN, -s0)), dim = s0 < 0 ? 0.42 + 0.58 * clamp((off - q.r * 0.86) / 12, 0, 1) : 1; for (const [r0, r1, col, al] of [[68, 78, '#8a6a4c', 0.7], [79, 95, '#e9c793', 0.92], [96, 99, '#5c4736', 0.5], [100, 114, '#d2a878', 0.88], [116, 120, '#f6e2ba', 0.7]]) space.face(c, P, [pt(a0, r0), pt(a1, r0), pt(a1, r1), pt(a0, r1)], rgba(tint(black, tint(col, white, 0.25 * hitA), dim), al)); }
  }

  // Where a ball that rides on the rings goes in the painting order: after their front half too, unless the planet hides it.
  function onTop(P, p, d) {
    const q = BUMP[0], o = [q.at[0], q.y, q.at[1]], v = sub(p, o), up = app(RINGR, [0, 1, 0]); if (hypot(v[0], v[2]) > 135 || dot(v, up) < 4 || dot(sub(P.pos, o), up) < 20) return d;
    const z = depthKey(P, o), a = P.proj(p), m = P.proj(o); return !a || !m || d > z && hypot(a[0] - m[0], a[1] - m[1]) < (q.r + BR) * P.f / m[2] ? d : min(d, z - 60);
  }

  // Keep the optional paintings off the normal Canvas preload list.
  const webglPreview=/(?:^|[?&])renderer=webgl(?:&|$)/.test(root.location?.search||'');
  const finishArt=webglPreview ? lazy : () => null;
  // A screen-printed brass orrery. All lettering, routes and stops share the
  // actual coordinates of the machine, including the off-centre jackpot.
  const playPrint=finishArt(()=>model.texture(LITE?768:1200,LITE?1536:2400,(g,w,h)=>{
    g.setTransform(w/600,0,0,-h/1200,w/2,h);
    const edge='#ffc876', cool='#75ddff';
    const arc=(x,z,r,ink,weight,a=0,end=tau)=>{
      g.beginPath(); g.arc(x,z,r,a,end); g.strokeStyle=ink; g.lineWidth=weight; g.stroke();
    };
    function dial(x,z,r,count,col){
      for (const [d,stroke,a] of [[-6,4,.42],[-3,.8,.86],[1,1.6,.6],[9,.9,.44]]) arc(x,z,r+d,rgba(col,a),stroke);
      g.save(); g.translate(x,z);
      for (let i=0;i<count;i++) {
        g.rotate(tau/count);
        g.fillStyle=rgba(col,i%4?.58:.93); g.fillRect(r+2,-.65,i%4?3:6.6,1.3);
        if(i%12===0) poly(g,[[r+22,0],[r+9,3],[r+12,0],[r+9,-3]],rgba(col,.82));
      }
      g.restore();
    }
    for(const s of sides){
      const x=CX+s*258;
      for(let k=0;k<5;k++){
        const a=x-s*k*4;
        line(g,[[CX+s*(89+k*6),109],[a,229],[a,638+k*26],[CX+s*195,706+k*25]],rgba(k%2?cool:edge,.55),k===0?2:1);
      }
      for(let j=0;j<17;j++){
        const z=260+j*25;
        poly(g,[[x-s*27,z],[x-s*12,z+10],[x-s*12,z+14],[x-s*27,z+5]],rgba(s<0?'#fb4671':cool,.72));
      }
      dial(PIV[s<0?0:1],PZ,20,24,edge);
    }
    for (const q of BUMP) {
      const [x,z]=q.at;
      const sun=g.createRadialGradient(x,z,8,x,z,q.k+60);
      sun.addColorStop(0,rgba(q.col,.56)); sun.addColorStop(1,rgba(q.col,0));
      disc(g,x,z,q.k+60,sun); dial(x,z,q.k+12,60,q.col);
      for(let i=0;i<5;i++) arc(x,z,q.k+26,rgba(edge,.73),2,i*tau/5,i*tau/5+.82);
    }
    dial(...HOLE,145,144,edge);
    for(let i=0;i<9;i++) {
      const a=i*tau/9;
      arc(...HOLE,196,rgba(cool,.45),1,a+.038,a+tau/9-.038);
      arc(...HOLE,201,rgba(edge,.59),2,a+.068,a+tau/9-.068);
      const p=(r,s)=>[CX+r*cos(a)+s*sin(a),HOLE[1]+r*sin(a)-s*cos(a)];
      poly(g,[p(195,0),p(208,5),p(219,0),p(208,-5)],'#193267b0','#ffd281cf',1.4);
      disc(g,...p(208,0),2.4,'#fff5d1');
    }
    for(let i=0;i<16;i++){
      const z=73+51*i;
      line(g,[[262,z],[276,z+10],[290,z]],rgba(i%2?edge:cool,.8),2.4);
    }
    for(let i=0;i<960;i++){
      const x=560*noise(i*3)-280,z=40+1050*noise(i*3+1),r=.32+noise(i*3+2)*.65;
      disc(g,x,z,r,i%3?'#b7d1ff82':'#ffe0aa90');
    }
  }));
  const playGlass=finishArt(()=>({
    V:OUTLINE.map(([x,z])=>[x,0,z]),
    F:[{v:OUTLINE.map((_,i)=>i),n:[0,1,0],m:navyM}]
  }));

  function goldLeaf(c,x0,y0,x1,y1) {
    return fade(c,x0,y0,x1,y1,'#653316','#fbd67b','#fff6c3','#a65c17','#eca64b','#ffeeb7','#99532a');
  }
  function starCut(g,x,y,r,points=5) {
    const at=i=>{const a=i*PI/points-PI/2, k=r*(i%2?.44:1);return [x+k*cos(a),y+k*sin(a)];};
    for(let i=0;i<points*2;i++) poly(g,[[x,y],at(i),at(i+1)],i%2?'#e89036':'#fff5af');
  }
  function steelRim(g,x,y,r,d,col) {
    g.strokeStyle=col; g.lineWidth=d;
    g.beginPath(); g.arc(x,y,r,0,tau); g.stroke();
  }
  // A pair of recessed speaker grilles under the scoreboard. Nine jewels
  // in each upright fill from the bottom in the order the signs are won.
  const hornArt=finishArt(()=>model.texture(384,384,(g,w)=>{
    const c=w/2, brass=goldLeaf(g,60,40,330,320);
    disc(g,c,c,190,'#090d26');
    for (const r of [187,171,128,78,62]) steelRim(g,c,c,r,r===171?13:5,brass);
    const cone=g.createRadialGradient(c,c,64,c,c,165);
    cone.addColorStop(0,'#a26a39'); cone.addColorStop(.24,'#172957'); cone.addColorStop(.7,'#060822'); cone.addColorStop(1,'#554888');
    disc(g,c,c,159,cone);
    for(let j=-14;j<=14;j++)for(let i=-13;i<=13;i++){
      const x=i*12+6*(j&1),y=j*10,d=x*x+y*y;
      if(d<148*148 && d>63*63) disc(g,c+x,c+y,4,'#03071c');
    }
    for(let i=0;i<32;i++) {
      const a=i*tau/32;
      disc(g,c+171*cos(a),c+171*sin(a),4,i%4?'#86401d':'#ffedb3');
    }
    steelRim(g,c,c,68,11,brass); disc(g,c,c,60,'#193477'); starCut(g,c,c,53);
  }));
  const lampArt=finishArt(()=>model.texture(128,1728,(g,w,h)=>{
    g.fillStyle=fade(g,0,0,w,0,'#0e1529','#30528e','#132150','#04061f');
    g.fillRect(0,0,w,h);
    const cols=['#ee6f4f','#73c5ff','#efc32c','#79ffc7','#e595ff','#6791ff','#ffb75a','#fc81b8','#fff9c2'];
    for(let i=0;i<9;i++) {
      const y=h-(i+.5)*192, col=cols[i], brass=goldLeaf(g,0,y-50,w,y+40);
      poly(g,[[64,y-92],[123,y],[64,y+92],[5,y]],'#080d28',brass,3);
      disc(g,64,y,53,brass); disc(g,64,y,45,'#1f1635');
      const gem=g.createRadialGradient(54,y-17,2,63,y,42);
      gem.addColorStop(0,'#fffbd1');gem.addColorStop(.48,col);gem.addColorStop(1,tint(col,'#120843',.78));
      disc(g,64,y,40,gem); starCut(g,64,y,34);
      for(const s of sides) {
        disc(g,64+s*41,y+74,8,brass);
        disc(g,62+s*41,y+72,3,'#302135');
      }
    }
  }));
  const crownArt=finishArt(()=>model.texture(1160,104,(g,w,h)=>{
    const metal=goldLeaf(g,0,0,w,0);
    g.fillStyle=fade(g,0,0,0,h,'#314b93','#111739','#14174b','#08132e');
    g.fillRect(0,0,w,h);
    for(const s of sides){
      g.save();g.translate(w/2,52);g.scale(s,1);
      for(let j=0;j<3;j++){
        const a=18*j;
        poly(g,[[85+a,-14+a],[151+a,-47+a],[562,-47+a],[562,-37+a],[151+a,-37+a]],j===1?'#dd4949':metal);
      }
      for(let i=0;i<12;i++) starCut(g,166+34*i,26,10);
      g.restore();
    }
    for(let i=-1;i<=1;i++) starCut(g,580+i*61,50,i?22:45);
  }));
  const launchArt=finishArt(()=>model.texture(1280,120,(g,w,h)=>{
    const brass=goldLeaf(g,0,0,w,h);
    for(let i=0;i<4;i++) {
      const y=9+i*33;
      g.fillStyle=i%3?'#69cfffaa':brass; g.fillRect(9,y,w-18,3);
    }
    for (const s of sides) {
      g.save();g.translate(640,60);g.scale(s,1);
      for(let j=0;j<8;j++) {
        const x=100+j*62;
        poly(g,[[x,-29],[x+25,0],[x,29],[x+39,29],[x+59,0],[x+39,-29]],j%2?'#1169ad':'#b22b44',brass,3);
      }
      g.restore();
    }
  }));
  const miniArt=finishArt(()=>model.texture(512,704,(g,w,h)=>{
    g.translate(w/2,332);g.scale(2,-2);
    for(const [j,q] of MOONS.entries()) {
      const x=q.at[0]-MINI[0],y=q.at[1]-MINI[1];
      const ink=['#6cafff','#e96e59','#f0b85c'][j];
      for(const r of [27,31,39]) steelRim(g,x,y,r,r===31?2:.6,ink);
      for(let i=0;i<16;i++) disc(g,x+35*cos(i*tau/16),y+35*sin(i*tau/16),1,ink);
    }
    for (const s of sides) {
      for(let j=0;j<3;j++) {
        const x=s*(90+7*j);
        line(g,[[s*48,-126],[x,-82],[x,75],[s*64,116]],j%2?'#7ed2ed':'#e2b563',1.6);
      }
      for(let j=0;j<5;j++) starCut(g,s*77,-53+18*j,5);
    }
  }));

  // Galaxy Jackpot · WebGL 2. Draw the physical machine in the same coordinates
  // as the choreography. +z looks down the table, y is height above the glass.
  const tableVertex = `#version 300 es
    layout(location=0) in vec3 p;
    layout(location=1) in vec3 normal;
    uniform mat3 rotation, view;
    uniform vec4 place, lens;
    uniform vec3 eye;
    out vec3 w,n,local;
    void main(){
      local=p;
      w=rotation*(p*place.w)+place.xyz;
      n=rotation*normal;
      vec3 v=view*(w-eye);
      gl_Position=vec4(v.xy*lens.xy, v.z*lens.z+lens.w, v.z);
    }`;

  const tableFragment = `#version 300 es
    precision highp float;
    in vec3 w,n,local;
    out vec4 pixel;
    uniform vec3 eye, orb;
    uniform vec4 base, finish, clock, sink;
    uniform int mode;
    uniform float progress[9];
    uniform sampler2D art;
    const float TAU=6.28318531;
    const vec3 honey=vec3(1.,.69,.21), ice=vec3(.23,.78,1.), violet=vec3(.65,.33,1.);
    float stripe(float d,float width) {
      float a=max(.0001,fwidth(d));
      return 1.-smoothstep(width-a,width+a,abs(d));
    }
    float spot(vec3 d,float falloff) {return 1./(1.+dot(d,d)*falloff);}
    // Three strip lights over the glass, gold rails and a violet return from
    // the sky. Specular glints travel over the wire loops as the camera tilts.
    vec3 room(vec3 r) {
      vec3 c=mix(vec3(.025,.035,.105),vec3(.26,.42,.82),smoothstep(-.4,.86,r.y));
      float bar=abs(abs(r.x+.23*r.z)-.54);
      c+=vec3(.83,.95,1.)*(.32*stripe(bar,.106)+.98*stripe(bar,.032))*smoothstep(.04,.54,r.y);
      c+=honey*stripe(r.y+.21,.065)*(.35+.65*abs(r.x));
      c+=violet*stripe(r.z-.25,.14)*.23;
      return c;
    }
    float fall(vec2 d,float r) {return r*r/(r*r+dot(d,d));}
    void main() {
      vec3 N=normalize(n), V=normalize(eye-w);
      if(dot(N,V)<0.) N=-N;
      float power=clock.y, t=clock.x, lit=clock.z;
      vec3 R=reflect(-V,N);
      float rim=pow(max(0.,1.-dot(N,V)),3.);
      float alpha=base.a;
      vec3 col=base.rgb;
      if (mode==5 || mode==6 || mode==12) {
        // Screen and baked enamel printing. The dots are still the film's
        // own live display, seen through smoked glass at the same angle.
        vec4 image=texture(art,vec2(local.x,1.-local.y));
        col=image.rgb;
        alpha*=image.a;
        if(mode==12) {
          int i=clamp(int(local.y*9.),0,8);
          vec2 off=vec2(local.x-.5,(fract(local.y*9.)-.5)*1.5);
          float glare=exp(-12.*dot(off,off));
          col*=.64+.52*power;
          col=mix(col*vec3(.29,.42,.66),col*(1.+.81*glare)+honey*.19,progress[i]);
        }
        if (mode==5) {
          float streak=exp(-45.*pow(abs(local.x+.25*local.y+.08*R.x-.26),2.));
          col=col*vec3(1.14,1.06,.98)+vec3(.04,.06,.12)*(.14+streak*.58)+room(R)*.016;
          col+=honey*(.022+.05*lit)*smoothstep(.26,.56,abs(local.x-.5));
        }
        if(alpha<.01) discard;
        pixel=vec4(col,alpha); return;
      }
      if(mode==7) {
        // Fired ceramic under the playfield. The rolling ball itself is a lamp.
        vec2 p=w.xz, st=vec2(p.x/600.+.5,1.-p.y/1200.);
        vec4 print=texture(art,st);
        float glint=clock.w*fall(p-orb.xz,31.);
        if (sink.w>0.) {
          vec3 gap=sink.xyz-eye; float d=length(cross(gap,V));
          print.a*=smoothstep(sink.w*2.2,sink.w*3.9,d);
          if (d<sink.w*2.15) discard;
        }
        float banks=fall(vec2(abs(p.x)-299.,0.),15.);
        float sheen=stripe(R.x+.27*R.z-.47,.066)+.42*stripe(R.x+.27*R.z-.34,.017);
        vec3 wash=honey*fall(p-vec2(-130.,860.),66.)+ice*fall(p-vec2(85.,775.),52.)+
          vec3(1.,.18,.04)*fall(p-vec2(95.,985.),57.);
        vec3 paint=print.rgb*(.41+.67*power);
        vec3 reflected=(wash*.18+ice*banks*.23+violet*sheen*.062)*power+
           vec3(1.,.63,.16)*glint*.7+vec3(.14,.3,.52)*rim*.35;
        alpha=clamp(print.a+max(reflected.r,max(reflected.g,reflected.b)),0.,1.);
        pixel=vec4((paint*print.a+reflected)/max(.001,alpha),alpha);
        return;
      }
      if(mode==8){
        // Pattern of radial grooves in the rings, including the planet's shadow.
        float r=length(local.xz);
        vec3 sun=normalize(vec3(-.45,.8,-.42));
        vec3 v=local;
        float eclipse=dot(v,sun)<0. ? smoothstep(40.,56.,length(v-sun*dot(v,sun))) : 1.;
        if(r<68.||r>120.||abs(r-98.)<2.1||abs(r-78.)<.8) discard;
        vec3 gold=mix(vec3(.55,.28,.14),vec3(1.,.88,.62),.5+.4*sin(r*.31)+.1*sin(r*2.7));
        col=(gold*(.66+.35*eclipse)+.12*room(R)+honey*.36*stripe(r-118.,1.5))*(.47+.62*power);
        pixel=vec4(col,.83); return;
      }
      if(mode==9 && w.y<0.) discard; // mechanical targets rising from their slots
      if(sink.w>0.) {
        vec3 toHole=sink.xyz-w;
        float d=dot(toHole,V);
        if(d>0. && length(toHole-d*V)<sink.w) discard;
      }
      vec3 S=normalize(vec3(-.48,.82,-.38));
      float light=max(0.,dot(N,S));
      float metal=finish.x, gloss=finish.y, strength=finish.z, emit=finish.w;
      vec3 flash=vec3(1.,.88,.65)*clock.w*spot(orb+vec3(0.,10.,0.)-w,.00024);
      if(mode==2 || mode==3 || mode==4) {
        vec3 dir=normalize(local);
        vec2 uv=vec2(atan(dir.x,dir.z)/TAU+.5,acos(clamp(dir.y,-1.,1.))/3.14159265);
        vec3 land=texture(art,uv).rgb;
        if(mode==2) {
          // Cloud bands and a sunlit atmospheric limb, on real spheres.
          float clouds=sin(uv.y*117.+sin(dir.z*12.+dir.x*13.)*.95);
          col=land*(.93+.07*clouds)*(.29+light*(.43+power*.61)+emit);
          col+=base.rgb*(.33+power*.58)*rim+vec3(.09,.17,.38)*pow(1.-light,4.)*.26;
          col+=flash*.35+pow(max(0.,dot(R,S)),54.)*.27;
          pixel=vec4(col,1.);return;
        }
        if(mode==3) {
          col=land*(.55+.7*light)+room(R)*(.19+.4*rim)+vec3(.2,.09,.03);
          col+=honey*pow(rim,.53)*.67;
        } else col=room(R)*1.2+.18*land+vec3(.07,.08,.10);
        col+=vec3(1.,.96,.82)*pow(max(dot(R,S),0.),18.)*1.5;
        pixel=vec4(col,1.);return;
      }
      // Satin blue lacquer, red flipper inserts, anodised metal and clear caps.
      vec3 env=room(R);
      if(mode==1) {
        float x=abs(w.x);
        float rail=smoothstep(290.,303.,x);
        float len=mod(w.z+70.,144.444);
        float joint=stripe(len-4.,1.5)+stripe(len-140.,1.5);
        float stripe1=stripe(w.y+17.,2.)+stripe(w.y+24.,.7)+stripe(w.y+109.,1.8);
        float fin=stripe(mod(w.z+1.6*w.y,44.)-22.,3.)*step(-97.,w.y)*step(w.y,-40.);
        float pcb=rail*clamp(stripe1+fin*.34+joint*.67,0.,1.);
        col=mix(vec3(.06,.095,.275),vec3(.105,.19,.46),clamp(N.y+.3,0.,1.));
        col=mix(col,honey,pcb);
        if (w.z>1190. && x>279.) {
          float rib=stripe(mod(w.y+14.,28.)-14.,1.1);
          col+=vec3(.14,.20,.26)*rib;
        }
      }
      if(mode==13) {
        // The nine contacts in the key switch close around the spindle
        // during the turn. At full power they settle to a steady warm gold.
        vec2 p=w.xz-vec2(-25.,-38.);
        float r=length(p);
        float a=atan(p.x,p.y)/TAU+.5;
        float ticks=stripe(fract(a*36.)-.5,.07);
        float pad=stripe(fract(a*9.)-.5,.26);
        float powerOn=smoothstep(a-.08,a+.04,smoothstep(6.4,7.95,t)*1.18-.09);
        if(r>24. && r<32.) {
          col*=.33+.65*ticks;
          col+=stripe(r-27.5,1.56)*pad*mix(vec3(.11,.22,.4),vec3(1.,.63,.14),powerOn);
        }
        if(r>16. && r<21.5) col*=.21;
      }
      if(mode==10 && local.y>23.) {
        float chevron=abs(mod(local.x-.7*abs(local.z),16.)-8.);
        col=mix(col,vec3(1.,.85,.48),stripe(chevron,1.35)*smoothstep(9.,16.,local.x));
      }
      vec3 key=vec3(.46,.48,.69)*(.27+.39*power)+light*vec3(.99,.92,.78)*(.24+.52*power);
      vec3 albedo=col;
      col*=key*(1.-.61*metal)+emit*.84;
      if (metal>.25) {
        float y=R.y+.13*R.x;
        vec3 reflected=mix(vec3(.021,.037,.13),vec3(.66,.78,.96),smoothstep(-.08,.04,y));
        reflected*=1.-.53*smoothstep(.18,.64,y);
        reflected+=honey*stripe(y+.23,.043)+vec3(.91,.96,1.)*stripe(y-.12,.039);
        col+=metal*reflected*albedo*.75;
      }
      col+=albedo*flash*.54;
      col+=ice*.17*power*spot(abs(w)-vec3(307.,40.,abs(w.z)),.0003);
      float spec=pow(max(0.,dot(R,S)),max(8.,gloss));
      col+=env*mix(vec3(.78,.89,1.),albedo,metal)*(.08*strength+.32*metal+.25*rim);
      col+=spec*.66*strength*vec3(1.,.97,.91);
      col+=rim*vec3(.19,.36,.62)*(.18+strength*.28);
      col+=spot(w-sink.xyz,.000019)*vec3(1.,.4,.08)*min(1.,sink.w*.06);
      if(mode==14){
        vec2 p=local.xz;
        float h=length(p);
        col+=stripe(h-12.,.36)*vec3(.85,.53,.28)+stripe(h-8.,.38)*honey;
      }
      if(mode==11) {
        col=env*.62+mix(vec3(.07,.17,.41),ice,rim)*.55+spec;
        alpha=min(.94,.14+rim*.68+env.b*.17);
      }
      col=col/(1.+max(col-.74,vec3(0.))*.59);
      pixel=vec4(col,alpha);
    }`;

  // Submit the kit's solids directly. Static models keep a buffer after the
  // second use. Fleeting meshes (a bending spring, a stretching ship) share
  // a stream buffer instead of allocating a GPU resource every frame.
  function machineGL(canvas,gl) {
    const msaa=gl.getContextAttributes().antialias;
    const pixels=msaa?(LITE?680000:1650000):(LITE?312000:864000);
    const program=gl.createProgram();
    for (const [type,text] of [[gl.VERTEX_SHADER,tableVertex],[gl.FRAGMENT_SHADER,tableFragment]]) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,text); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader); gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const u={};
    for(const id of ['rotation','view','place','lens','eye','orb','base','finish','clock','sink','mode'])
      u[id]=gl.getUniformLocation(program,id);
    u.progress=gl.getUniformLocation(program,'progress[0]');
    const stream=gl.createBuffer(), cache=new WeakMap(), pictures=new WeakMap();
    const mat3=m=>[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]];
    const zero=[0,0,0], quad={V:[[0,0,0],[1,0,0],[1,1,0],[0,1,0]],F:[{v:[0,1,2,3],n:[0,0,-1]}]};
    const sphere=model.ball(1,steelM,LITE?28:48,LITE?16:28);
    const halo=model.surface((x,y)=>{const a=x*tau,r=68+52*y;return [r*cos(a),0,r*sin(a)];},LITE?64:100,1,goldM);
    const opaque=[],glass=[];
    let cam, extentX, extentY, stage;
    gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    const toRGB=(hex)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);

    function geometry(M) {
      let mesh=cache.get(M);
      if(mesh) {
        if(!mesh.buffer) {
          mesh.buffer=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);
          gl.bufferData(gl.ARRAY_BUFFER,mesh.data,gl.STATIC_DRAW);
          mesh.data=null;
        }
        return mesh;
      }
      const groups=new Map();
      for (const f of M.F) {
        if(!f.v || f.v.length<3) continue;
        let a=groups.get(f.m);
        if(!a) groups.set(f.m,a=[]);
        const point=j=>{
          const p=M.V[f.v[j]], N=f.n || f.N[j];
          a.push(p[0],p[1],p[2],N[0],N[1],N[2]);
        };
        for (let j=2;j<f.v.length;j++) { point(0); point(j-1); point(j); }
      }
      let size=0;
      for(const a of groups.values()) size+=a.length;
      const data=new Float32Array(size), ranges=[];
      let i=0;
      for (const [material,values] of groups) {
        data.set(values,i); ranges.push({material,first:i/6,count:values.length/6}); i+=values.length;
      }
      mesh={ranges,data}; cache.set(M,mesh); return mesh;
    }

    function image(pic,live) {
      let id=pictures.get(pic);
      if (!id) {
        id=gl.createTexture(); pictures.set(pic,id); gl.bindTexture(gl.TEXTURE_2D,id);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,live?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      } else { gl.bindTexture(gl.TEXTURE_2D,id); if (!live) return; }
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pic);
      if (!live) gl.generateMipmap(gl.TEXTURE_2D);
    }

    function submit(M,place={},opts={},mode=0,pic=null,override=null) {
      const mesh=geometry(M), at=place.at || zero, R=place.R || (place.turn?turn(...place.turn):ID);
      const modelMatrix=mat3(R), scale=place.scale || 1;
      for (const group of mesh.ranges) {
        const name=group.material;
        const m=override || (typeof name==='string'?opts.look?.[name]:name);
        if (!m) continue;
        const alpha=m.alpha*(opts.alpha??1)*stage.globalAlpha;
        if(alpha<=.001) continue;
        const style=mode || (m===navyM?1:name==='enamel'?10:name==='knob'?14:m.alpha<.5?11:0);
        const part={mesh,at,modelMatrix,scale,group,m,alpha,style,pic,d:depthKey(cam,at)};
        if(alpha<.999 || style===7 || style===8 || style===6) glass.push(part); else opaque.push(part);
      }
      return [];
    }
    function orb(at,r,pic,o) {
      const q=cam.proj(at);
      if (!q) return null;
      const kind=pic===ballTex()?3:pic===chromeTex()?4:2;
      submit(sphere,{at,R:o.R,turn:o.turn,scale:r},{},kind,pic,
        {...steelM,c:toRGB(o.air || white).map(x=>x*x),emit:o.emit||0});
      return {x:q[0],y:q[1],r:r*cam.f/q[2]};
    }
    function print(q,pic,mode) {
      const a=sub(q[1],q[0]), d=sub(q[3],q[0]), n=norm(cross(a,d));
      submit(quad,{at:q[0],R:mat3([...a,...d,...n])},{},mode,pic,navyM);
    }
    function begin(b,P,X,Y,T,on,ball,ballOn,hole,size) {
      cam=P; extentX=X; extentY=Y; stage=b;
      const px=min(max(.15,b.getTransform().a),sqrt(pixels/(4*X*Y)));
      const w=Math.round(2*X*px),h=Math.round(2*Y*px);
      if(canvas.width!==w || canvas.height!==h) { canvas.width=w;canvas.height=h; }
      gl.viewport(0,0,w,h);
      gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      const cy=cos(P.yaw), sy=sin(P.yaw), cp=cos(P.pitch), sp=sin(P.pitch);
      gl.uniformMatrix3fv(u.view,false,[cy,-sy*sp,sy*cp,0,cp,sp,-sy,-cy*sp,cy*cp]);
      gl.uniform3fv(u.eye,P.pos);
      const far=8500;
      gl.uniform4f(u.lens,P.f/X,P.f/Y,(far+P.near)/(far-P.near),-2*far*P.near/(far-P.near));
      gl.uniform4f(u.clock,T,on,rise(T,CLICK,CLICK+3),ballOn?1:0);
      gl.uniform1fv(u.progress,SIGNS.map((_,i)=>litAt(i,T)));
      gl.uniform3fv(u.orb,ball); gl.uniform4f(u.sink,...hole,size*5.1);
    }
    function finish() {
      let bound=null;
      const draw=p=>{
        const {mesh,at,modelMatrix,scale,group,m,alpha,style,pic}=p;
        if(bound!==mesh) {
          gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer || stream);
          if (!mesh.buffer) gl.bufferData(gl.ARRAY_BUFFER,mesh.data,gl.STREAM_DRAW);
          gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);
          gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);
          bound=mesh;
        }
        gl.uniformMatrix3fv(u.rotation,false,modelMatrix);
        gl.uniform4f(u.place,...at,scale);
        gl.uniform4f(u.base,sqrt(m.c[0]),sqrt(m.c[1]),sqrt(m.c[2]),alpha);
        gl.uniform4f(u.finish,m.metal,m.gloss,m.spec,m.emit);
        gl.uniform1i(u.mode,style);
        if(pic) image(pic,style===5);
        gl.drawArrays(gl.TRIANGLES,group.first,group.count);
      };
      opaque.forEach(draw);
      gl.depthMask(false); gl.enable(gl.BLEND);
      glass.sort((a,b)=>b.d-a.d).forEach(draw);
      gl.depthMask(true); gl.disable(gl.BLEND);
      opaque.length=glass.length=0;
      if (gl.isContextLost()) throw Error('Context lost');
      stage.drawImage(canvas,-extentX,-extentY,extentX*2,extentY*2);
      stage=null;
    }
    return {begin,submit,orb,print,finish,
      rings:at=>submit(halo,{at,R:RINGR},{},8),
      close:()=>gl.getExtension('WEBGL_lose_context')?.loseContext()};
  }

  // One private context for a run. No context on reduced motion, no renderer
  // dependencies for other seasons. A lost context leaves the clock running
  // and the original painter takes over, even halfway through a shot.
  let table=null, unavailable=false, idle=0;
  const stopTable=()=>{
    clearTimeout(idle);
    const old=table; table=null;
    old?.close();
  };
  function tableForFilm() {
    if (unavailable || reduced() || !webglPreview) return null;
    if (!table) {
      const canvas=document.createElement('canvas');
      const options={alpha:true,premultipliedAlpha:true};
      // Ask for MSAA on a hardware device. Allow a smaller single-sampled
      // surface for an explicit experiment on software-only browsers.
      const gl=canvas.getContext('webgl2',{...options,antialias:true,failIfMajorPerformanceCaveat:true})
        || canvas.getContext('webgl2',{...options,antialias:false});
      if (!gl) { unavailable=true; return null; }
      try { table=machineGL(canvas,gl); }
      catch (error) { gl.getExtension('WEBGL_lose_context')?.loseContext(); throw error; }
      const mine=table;
      canvas.addEventListener('webglcontextlost',()=>{
        if (table===mine) { table=null; unavailable=true; }
      });
    }
    clearTimeout(idle); idle=setTimeout(stopTable,5000);
    return table;
  }
  function scene(b,c,P,X,Y,T,o) {
    let gpu, drawing=false;
    try {
      gpu=tableForFilm();
      drawing=true;
      if(webglPreview) b.canvas.dataset.renderer=gpu?'webgl2':'canvas';
      return drawScene(b,c,P,X,Y,T,o,gpu);
    } catch(err) {
      if(drawing && !gpu) throw err;
      unavailable=true; stopTable();
      console.warn('Kyuranger switched to Canvas.',err);
      b.canvas.dataset.renderer='canvas';
      return drawScene(b,c,P,X,Y,T,o,null);
    } finally { sceneView=null; }
  }

  function drawScene(b, c, P, X, Y, T, o = {},gpu=null) {
    sceneView = { gpu, canvas: b, lean: { x0: -X - 2, y0: -Y - 2, x1: X + 2, y1: Y + 2, px: b.getTransform().a, grain: LITE ? 2 : 1 } };
    const pw = rise(T, CLICK + 0.3, CLICK + 3.4), rest = max(1 - 0.8 * rise(T, GONE + 0.4, SCREEN + 0.4), rise(T, SCREEN + 18.8, SCREEN + 20.6)), on = pw * rest, front = lerp(-140, 1400, phase(T, CLICK + 0.5, CLICK + 4.2)), hub = [HOLE[0], 0, HOLE[1]], items = [];
    const open = rise(T, OPEN, OPEN + 3.4) * (1 - rise(T, GONE + 1, GONE + 2.8)), size = 7.6 * rise(T, OPEN + 1.6, OPEN + 7) * (1 - rise(T, GONE + 0.7, GONE + 2.6)), eye = P.pos, ball = ballAt(T), ballOn = T > 30.6 && T < GONE - 0.1 && (T < SINK + 0.7 || T > KICK - 0.1), away = ball[0] < -308;
    gpu?.begin(b,P,X,Y,T,on,ball,ballOn,[HOLE[0],lerp(-30,46,rise(T,OPEN+1.6,OPEN+6)),HOLE[1]],size);
    // --- space outside, the galaxy under the table, and the dark round it
    full(b, X, Y, fade(b, 0, -Y, 0, Y, '#04051a', '#090b2c', '#050618'));
    if (!benchOff('galaxy')) {
      for (const [az, el, k, rot, al] of [[0.1, 0.24, 2.6, -0.16, 0.8], [-1.15, -0.35, 2.3, 0.5, 0.75], [1.05, -0.5, 2.4, -0.62, 0.85], [2.9, -0.4, 2.4, 0.2, 0.7]]) { const bandAt = space.farPoint(P, az, el); if (!bandAt || abs(bandAt[0]) > P.f * k * 0.6 + X || abs(bandAt[1]) > P.f * k * 0.5 + Y) continue; const w = P.f * k; b.save(); b.globalAlpha *= al; b.translate(bandAt[0], bandAt[1]); b.rotate(rot); b.drawImage(skyBand(), -w / 2, -w * 0.28, w, w * 0.56); b.restore(); }
      starsIn(b, X, Y, STARS, s => P.proj([eye[0] + s[0] * 1e5, eye[1] + s[1] * 1e5, eye[2] + s[2] * 1e5]), 1);
      const spinG = -0.024 * T, GR = 700, deepY = -120 - 40 * open; b.save(); b.globalAlpha *= (0.16 + 0.84 * on) * (1 - 0.35 * open);
      model.sheet(b, P, (u, v) => { const x = (u - 0.5) * 2 * GR, z = (0.5 - v) * 2 * GR; return [HOLE[0] + x * cos(spinG) - z * sin(spinG), deepY, HOLE[1] + x * sin(spinG) + z * cos(spinG)]; }, galaxy(), { nu: 12, nv: 12 }); b.restore();
      starsIn(b, X, Y, DEEP, s => P.proj(s), 1, 0.4 + 0.6 * on);
    }
    const field = floorOf(P, OUTLINE);
    if (field.length > 2) { b.save(); b.beginPath(); b.rect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6); pathOf(b, field); b.closePath(); b.fillStyle = rgba('#03040f', 0.55); b.fill('evenodd'); b.restore(); }
    // --- lamps
    const L = lamps({ sky: '#8ea2f0', ground: '#2c2250', amb: 0.16 + 0.34 * on, rim: '#cfe0ff', sun: { dir: [-0.45, 0.8, -0.42], col: '#f2f0ff', power: 0.14 + 0.66 * on }, points: [{ at: [HOLE[0], 70, HOLE[1]], col: size > 1 ? '#ffb060' : '#ffd6a0', power: 0.22 * on + 0.75 * min(1, size / 7), reach: 260 }, { at: [0, 470, 1040], col: '#ffa040', power: 0.1 + 0.2 * rise(T, SCREEN, SCREEN + 2), reach: 420 }] });
    if (ballOn && T > 30) L.points.push({ at: add(ball, [0, 26, 0]), col: '#ffe2b0', power: 0.32, reach: 80 });
    const B = beams(L, eye), put = (M, place = {}, look, more) => items.push(...faces(b, P, M, place, L, { look, beams: B, ...more }));
    const solid = (M, place = {}, look) => paint(faces(b, P, M, place, L, { look, beams: B })), neon = mats.glow(tint('#20264e', '#ffcf6a', on)), sideNeon = mats.glow(tint('#2a3060', tint('#20264e', '#ffcf6a', on), rise(front, 500, 1390)));
    // --- the box it stands in: whatever is behind the playfield goes first, a wall between it and us goes last
    const near = sides.map(s => s * eye[0] > 306), frontOn = 1 - rise(T, 111.7, 112.1) * (1 - rise(T, SAVE + 0.8, SAVE + 1.25)), noFront = frontOn <= 0, lowFront = eye[2] < -60 && !noFront;
    const late = [[], []], sideList = x => abs(x) > 150 && near[x < 0 ? 0 : 1] ? late[x < 0 ? 0 : 1] : items; // what stands on a wall between it and us is painted after that wall
    const gala = T - SCREEN - 18.6; if (gala > 0 && gala < 13) skyShow(b, P, gala);
    if (eye[2] < 1190) { solid(topper(), {}, { neon }); solid(cabinet(), {}, { neon }); solid(cabTrim(), {}, { neon }); namePlate(b, P, on); solid(backWall(), {}, { neon }); corners(b, P, on); drawScreen(b, c, P, X, Y, T); }
    if (!near[0]) mini();
    sides.forEach((s, i) => { if (!near[i]) solid(rails[i](), {}, { neon: sideNeon }); });
    if (front < 1390 && pw > 0) for (const s of sides) { const a = P.proj([s * 302, 24, clamp(front, 0, 1200)]); if (a) bloom(b, a[0], a[1], 60 * P.f / a[2], gold, 0.8 * (1 - phase(front, 1150, 1390))); }
    // --- the glass, and everything set into it
    if (field.length > 2) {
      b.save(); b.beginPath(); pathOf(b, field); b.closePath(); b.fillStyle = fade(b, -X * 0.4, -Y, X * 0.3, Y, rgba('#4a5ac8', 0.13), rgba('#0a0f3a', 0.26), rgba('#0b0e34', 0.34)); b.fill(); b.clip();
      for (const [x, w, al] of [[-210, 90, 0.05], [-90, 26, 0.045], [120, 130, 0.035]]) onFloor(b, P, [[x, 0], [x + w, 0], [x + w + 330, 1180], [x + 330, 1180]], 0, rgba(white, al)); b.restore();
      BUMP.forEach((q, i) => { [q.k + 8, q.k + 26].forEach((r, j) => space.ringOn(b, P, q.at[0], q.at[1], r, rgba(j ? '#8f9ce0' : q.col, 0.4), max(1, 1.4 * P.f / max(60, P.view([q.at[0], 0, q.at[1]])[2])), 0.4, 48)); });
      space.ringOn(b, P, HOLE[0], HOLE[1], RR, rgba(gold, 0.3 + 0.4 * rise(T, 83 + Z, 85 + Z)), max(1, 2 * P.f / max(60, P.view(hub)[2])), 0.4, 72);
      const slot = (at, yaw, w, d, col) => { const e = [cos(yaw), -sin(yaw)], f = [sin(yaw), cos(yaw)], k = (i, j) => [at[0] + e[0] * i * w + f[0] * j * d, at[1] + e[1] * i * w + f[1] * j * d]; onFloor(b, P, [k(-1, -1), k(1, -1), k(1, 1), k(-1, 1)], 0.5, '#02030a', col, 1.6); };
      SLOTS.forEach((s, i) => { slot(s.at, s.yaw, 30, 9, rgba('#9aa4d0', 0.7)); const down = i < 3 && T > SHIPT[i] + 0.3, off = s.yaw < 0 ? 1 : -1, q = [0, 1, 2].map(j => [s.at[0] + off * (j === 1 ? 24 : 42), s.at[1] + (j - 1) * 11]); onFloor(b, P, [q[0], q[1], q[2]], 0.6, down ? gold : tint('#2a1020', jark, on * shipUp(i, T)), rgba(white, 0.35), 1); });
      if (T > 102.1 && T < 90 + Z) { slot(CAP, 0, 48 * rise(T, 102.1, 102.9), 13, rgba('#9aa4d0', 0.7)); POSTS.forEach(q => slot(q, 0, 13 * rise(T, 102.3, 103), 13, rgba('#9aa4d0', 0.7))); }
      onFloor(b, P, [[CX - 176, MOONZ - 11], [CX + 168, MOONZ - 11], [CX + 168, MOONZ + 11], [CX - 176, MOONZ + 11]], 0.5, '#04050f', rgba('#cfd6f0', 0.8), 2);
      inserts(b, P, T, on, rest, open);
      for (const [k] of LIGHTS) runner(b, P, k, T);
      { const a = T < GONE ? 1 - lidAt(T) : open > 0 ? 0 : 1; if (a > 0) { b.save(); b.globalAlpha *= a; for (let k = 0; k < 9; k++) star9(b, P, k, T, rest); b.restore(); } }
      // all nine: a gold light goes round the ring once and stays
      const go = phase(T, 83.2 + Z, 85.4 + Z); if (go > 0) { const pts = Array.from({ length: Math.ceil(72 * go) + 1 }, (_, i) => { const a = PI / 2 - min(i / 72, go) * tau; return P.proj([HOLE[0] + RR * cos(a), 0.6, HOLE[1] + RR * sin(a)]); }).filter(Boolean); if (pts.length > 1) { const z = P.f / pts[0][2]; line(b, pts, rgba(gold, 0.35 * rest), 8 * z); line(b, pts, rgba(goldH, 0.8 * rest), 2.4 * z); if (go < 1) bloom(b, ...pts[pts.length - 1].slice(0, 2), 34 * z, gold, 1); } }
    }
    // --- the middle of the table opens: nine petals of glass fold down into the dark
    const lid = lidAt(T); if (open > 0 || lid > 0 && T < OPEN + 1) {
      const R0 = 124, q = floorOf(P, roundPts(HOLE, R0, 48), 0.5); if (open > 0 && q.length > 2) { const m = P.proj([HOLE[0], -6, HOLE[1]]), rr = R0 * P.f / (m ? m[2] : 400), g = b.createRadialGradient(m ? m[0] : 0, m ? m[1] : 0, 0, m ? m[0] : 0, m ? m[1] : 0, rr); g.addColorStop(0, rgba('#000004', open)); g.addColorStop(0.75, rgba('#03031a', 0.92 * open)); g.addColorStop(1, rgba('#0a0a34', 0.7 * open)); poly(b, q, g, rgba(gold, 0.9 * open), 2.4 * P.f / max(80, P.view(hub)[2])); }
      b.save(); b.globalAlpha *= lid; for (let i = 0; i < 9; i++) { const u = rise(T, OPEN + i * 0.12, OPEN + 1.7 + i * 0.12), a0 = i * tau / 9, a1 = (i + 1) * tau / 9, am = (a0 + a1) / 2, h = u * 1.75, tip = [HOLE[0] + cos(am) * R0 * (1 - cos(h)), -sin(h) * R0, HOLE[1] + sin(am) * R0 * (1 - cos(h))], e = a => [HOLE[0] + cos(a) * R0, 0.6, HOLE[1] + sin(a) * R0]; if (u >= 1) continue; space.face(b, P, [e(a0), e(am), e(a1), tip], q2 => space.vfade(b, q2, rgba('#5a6ad8', 0.5 * (1 - u * 0.7)), rgba('#222a78', 0.62 * (1 - u * 0.6)), rgba('#a8b8ff', 0.5 * (1 - u))), rgba(goldH, 0.8 * (1 - u)), 1.4); } b.restore();
      b.save(); if (T < GONE) b.globalAlpha *= lid; for (let k = 0; k < 9; k++) star9(b, P, k, T, rest); b.restore();
    }
    if (gpu && field.length>2) gpu.submit(playGlass(),{},{},7,playPrint());
    // --- shadows on the glass
    const dark = (x, z, r, a) => { if (seen(P, [x, 0, z], r, X, Y)) spill(b, P, [x, 0.9, z], r, black, a, 'source-over'); };
    BUMP.forEach(q => dark(q.at[0] + 12, q.at[1] + 10, q.r * 1.7, 0.5)); dark(moonX(T) + 5, MOONZ + 3, 32, 0.5);
    if (ballOn && !away && ball[1] > 0) dark(ball[0] + 5 + ball[1] * 0.2, ball[2] + 4 + ball[1] * 0.2, BR * 1.5, 0.55);
    // --- what stands on it
    put(fixtures(), {}, { plastic: mats.glass('#3a4cc0', { alpha: 0.72, rim: 0.9 }) }); put(rampM());
    BUMP.forEach((q, i) => {
      const at = [q.at[0], q.y, q.at[1]]; if (!seen(P, at, q.k + 40, X, Y)) return;
      const hits = HITS.filter(h => h[1] === i).map(h => h[0]), lit = rise(T, hits[0], hits[0] + 0.7) * rest, sink = max(...hits.map(h => gate(T, h - 0.03, h, h + 0.09, h + 0.42))), jolt = hits.reduce((s, h) => s + (T > h ? sin((T - h) * 26) * exp(-(T - h) * 4) * 3 : 0), 0), awake = rise(T, 11.4 + i * 0.5, 13 + i * 0.5);
      put(bumperM[i](), { at: [q.at[0], 0, q.at[1]] }, { cap: mats.glow(tint(tint('#1a1f4a', q.col, 0.35 * awake * rest), light(q.col, 0.35), lit)) }); put(skirtM[i](), { at: [q.at[0], 14 - 10 * sink, q.at[1]] });
      const p2 = [at[0] + jolt * 0.6, at[1] + jolt, at[2]], d = depthKey(P, p2); if(!i && gpu) gpu.rings(p2); else if (!i) items.push({ d: d + 135, draw: () => saturn(b, P, { ...q, at: [p2[0], p2[2]], y: p2[1] }, T, true) }, { d: d - 58, draw: () => saturn(b, P, { ...q, at: [p2[0], p2[2]], y: p2[1] }, T, false) });
      items.push({ d: d - 4, draw: () => { const g = planet(b, P, p2, q.r, landTex[i](), { R: mul(i ? turn(0.25, 0, -0.2) : RINGR, turn(0, T * q.spin, 0)), L, air: q.air, airy: 0.9 + lit * 0.9, emit: 0.03 + 0.05 * awake + 0.09 * lit, gloss: i === 2 ? 0.5 : 0 }); if (g && lit > 0) { b.save(); b.globalCompositeOperation = 'lighter'; glow(b, g.x, g.y, g.r * 2.2, q.col, 0.34 * lit); b.restore(); } } });
    });
    const mz = [moonX(T), 25, MOONZ], bonk = T > SAVE ? exp(-(T - SAVE) * 5) * 5 * abs(sin((T - SAVE) * 16)) : 0; if (seen(P, mz, 40, X, Y)) items.push({ d: depthKey(P, mz), draw: () => { planet(b, P, [mz[0], mz[1], mz[2] - bonk], 24, moonTex(), { turn: [0.2, 0, -(mz[0] - CX) / 24], L, air: '#cfd8ff', airy: 0.35, emit: 0.05 }); } });
    // the ships: up in their slots, knocked back and down, or torn out by the hole
    const shipLook = (e, hot) => ({ eye: mats.glow(tint('#3a0a16', hot ? '#ffd0c0' : '#ff3a50', e)), eye2: mats.glow(tint('#3a0a16', '#ff7a5a', e)), trim: mats.paint('#8c1a2c', { emit: 0.12 }) });
    const eyeGlow = (p, r, a) => { const q = P.proj(p); if (q && a > 0) { b.save(); b.globalCompositeOperation = 'lighter'; glow(b, q[0], q[1], r * P.f / q[2], jark, a); b.restore(); } };
    const inSlot = (at, up, height, list) => { if (up <= 0) return;
      if(gpu) { sceneView.slot=true; list(-height*(1-up)); sceneView.slot=false; return; } if (up >= 0.999) { items.push(...list(0)); return; } const all = list(-height * (1 - up)), lip = P.proj([at[0], 0, at[1]]); if (!lip) return; items.push({ d: depthKey(P, [at[0], 20, at[1]]), draw: () => { b.save(); b.beginPath(); b.rect(-X * 2, -Y * 3, X * 4, lip[1] + 6 + Y * 3); b.clip(); paint(all); b.restore(); } }); };
    SLOTS.forEach((s, i) => {
      if (T < 12) return; const j = i - 3, t0 = 92.4 + Z + j * 1.15, tear = i > 2 ? phase(T, t0, t0 + 2.7) : 0; if (tear >= 1 || !seen(P, [s.at[0], 30, s.at[1]], tear > 0 ? 600 : 60, X, Y)) return;
      const up = shipUp(i, T), look = shipLook(on * (0.65 + 0.35 * sin(T * 0.9 + i)) * up), hitT = i < 3 ? SHIPT[i] : 1e9, lean = 0.42 * phase(T, hitT, hitT + 0.1), watch = 0.22 * sin(T * 0.5 + i) * (i > 2 ? 1 : 1 - phase(T, 71, 71.5));
      if (tear <= 0) { inSlot(s.at, up, 66, y => faces(b, P, raider(), { at: [s.at[0], y + 2, s.at[1]], turn: [lean, s.yaw + watch, 0] }, L, { look, beams: B })); if (up > 0.9) items.push({ d: depthKey(P, [s.at[0], 34, s.at[1]]) - 24, draw: () => eyeGlow([s.at[0] - sin(s.yaw) * 14, 36, s.at[1] - cos(s.yaw) * 14], 26, 0.45 * on * (1 - lean * 2)) }); return; }
      const e = tear * tear, a0 = atan2(s.at[1] - HOLE[1], s.at[0] - HOLE[0]), r0 = hypot(s.at[1] - HOLE[1], s.at[0] - HOLE[0]), r = r0 * pow(1 - e, 0.7) + 14 * e, a = a0 + 2.6 * e * e + 0.8 * e, at = [HOLE[0] + r * cos(a), lerp(2, 44, rise(tear, 0.05, 0.5)) + 26 * sin(tear * PI) * (1 - e), HOLE[1] + r * sin(a)], long = 1 + 2.6 * pow(tear, 4), thin = 1 - 0.72 * pow(tear, 3), inw = norm([HOLE[0] - at[0], 46 - at[1], HOLE[1] - at[2]]), lay = rise(tear, 0.12, 0.6), y1 = norm(mid([0, 1, 0], inw, lay)), z1 = norm(cross([-sin(a), 0.01, cos(a)], y1)), x1 = cross(y1, z1);
      put(move(raider(), { scale: [thin, long, thin] }), { at, R: [x1[0], y1[0], z1[0], x1[1], y1[1], z1[1], x1[2], y1[2], z1[2]] }, look, { alpha: 1 - phase(tear, 0.93, 1) });
    });
    const cu = capUp(T); if (cu > 0) { const hitU = phase(T, SMASH, SMASH + 0.18), rock = (T > SMASH ? 0.3 * ease(hitU) + 0.05 * sin((T - SMASH) * 22) * exp(-(T - SMASH) * 3) : 0), dir = clamp((ball[0] - CAP[0]) * 0.0016, -0.4, 0.4) * (T < SMASH ? 1 : 0), dead = rise(T, SMASH + 0.1, SMASH + 0.9), charge = gate(T, 76.2 + Z, 77.1 + Z, 77.15 + Z, 77.6 + Z), look = shipLook(1 - dead, charge > 0.5);
      inSlot(CAP, cu, 160, y => faces(b, P, captain(), { at: [CAP[0], y, CAP[1]], turn: [rock, -dir, 0.05 * dead] }, L, { look, beams: B })); if (cu > 0.95) items.push({ d: depthKey(P, [CAP[0], 50, CAP[1]]) - 70, draw: () => { eyeGlow([CAP[0], 56, CAP[1] - 40], 70 + 60 * charge, (0.5 + 0.4 * charge) * (1 - dead)); eyeGlow([CAP[0], 30, CAP[1] - 36], 40 + 40 * charge, (0.3 + 0.6 * charge) * (1 - dead)); } });
      if (dead > 0) for (let i = 0; i < 9; i++) { const u = clamp((T - SMASH - i * 0.12) / 1.9, 0, 1), p = P.proj([CAP[0] + (noise(i) - 0.5) * 90, 40 + 80 * noise(i + 9) * cu + 90 * u, CAP[1] - 20]); if (p && u > 0 && u < 1) items.push({ d: depthKey(P, [CAP[0], 50, CAP[1]]) - 90, draw: () => billow(b, smoke()[i % 2], p[0], p[1], P.f / p[2] * (16 + 34 * u), 0.55 * (1 - u), i) }); } }
    extras();
    // flippers
    const enamel = mats.paint('#d23428', { emit: 0.1 * on, spec: 0.8 }); [0, 1].forEach(i => { const a = flipDir(T, !!i), at = [PIV[i], 4, PZ]; if (!seen(P, at, 110, X, Y)) return; shadow(b, P, flipper(), { at, turn: [0, -a, 0] }, L, { level: 0.6, a: 0.42, rays: 2, size: 0.06 }); put(flipper(), { at, turn: [0, -a, 0] }, { enamel }); });
    // the plunger, the key and the front of the box
    let plunger;
    if (eye[2] < 330) { const pull = pullAt(T), head = 20 - 62 * pull; if (seen(P, [LANE, 20, 0], 160, X, Y)) { plunger = () => [...faces(b, P, rod(), { at: [LANE, 20, head - 138] }, L, { beams: B, look: { knob: mats.paint('#c9302a', { spec: 0.9 }) } }), ...faces(b, P, spring(-62, head - 4), { at: [LANE, 20, 0] }, L, { beams: B })]; items.push(...plunger()); } if (!lowFront && !noFront) solidFront(); }
    function solidFront() { b.save(); b.globalAlpha *= frontOn; paint(faces(b, P, apron(), {}, L, { beams: B })); if (lowFront) doorArt().forEach((pic, i) => { b.save(); b.globalAlpha *= i ? on : 1; decal(b, P, [[-250, -136, -88.6], [250, -136, -88.6], [250, 34, -88.6], [-250, 34, -88.6]], pic, { alpha: true, nu: 9, nv: 4, steady: true }); b.restore(); }); if (lowFront) { const z = 20 - 62 * pullAt(T) - 138; paint(faces(b, P, move(lathe([[0, 0], [17, 0], [17, 4], [9, 7], [4, 7]], 22, goldM), { at: [LANE, 20, -88], turn: [-PI / 2, 0, 0] }), {}, L, { beams: B })); solid(join(move(block(5.6, 5.6, -92 - z, steelM, { bevel: 1.6, y: -2.8 }), { at: [LANE, 20, (z - 92) / 2] })), {}); solid(knobM(), { at: [LANE, 20, z] }, { knob: mats.paint('#d9352c', { spec: 0.9, emit: 0.08 }) }); } if (T < 34) paint(faces(b, P, socket(), {}, L, { beams: B })); b.restore(); }
    function steel(at) { const q = P.proj(at); if (!q) return; const z = P.f / q[2]; planet(b, P, at, BR, chromeTex(), { R: ID, L, gloss: 2.2, emit: 0.2, air: '#dfe8ff', airy: 0.8 }); disc(b, q[0] - 6 * z, q[1] - 8 * z, 3 * z, rgba(white, 0.9)); }
    // The mini table and its wires, outside the wall: before the wall when we look from inside, after it from outside.
    function mini() {
      if (!seen(P, [MINI[0], MY, MINI[1]], 260, X, Y) && !(T > OUT - 0.3 && T < 99)) return; const live = rise(T, 80, 82), glow1 = 0.25 + 0.75 * on, list = [], add3 = (M, place = {}, look) => list.push(...faces(b, P, M, place, L, { look, beams: B })), won = rise(T, TOPSTAR, TOPSTAR + 0.8);
      solid(armM());
      const border={neon:mats.glow(tint('#20264e',tint('#5ac8ff',gold,won),glow1))};
      // The hand-painted mini field sits between its tray and its raised rails.
      if (gpu) paint(meshFaces(b,P,trayM(),{},L,{beams:B,look:border,lean:sceneView.lean}));
      else solid(trayM(),{},border);
      // its glass, painted: orbits, stars, the star it is all about
      const fy = MY + 0.2, z1 = P.f / max(60, P.view([MINI[0], MY, MINI[1]])[2]); onFloor(b, P, TRAY.map(([x, z]) => [MINI[0] + (x - MINI[0]) * 0.95, MINI[1] + (z - MINI[1]) * 0.96]), fy, q => fade(b, 0, min(...q.map(p => p[1])), 0, max(...q.map(p => p[1])), '#141a5a', '#1b1046', '#0a0c30'), rgba(gold, 0.5), 1.4 * z1);
      for (let i = 0; i < 34; i++) { const q = P.proj([MINI[0] + (noise(i + 300) - 0.5) * 220, fy, MINI[1] - 150 + noise(i + 301) * 290]); if (q) disc(b, q[0], q[1], (0.5 + noise(i + 302)) * z1, rgba(white, 0.7)); }
      for (const q of [56, 88]) space.ringOn(b, P, MINI[0], MINI[1] + 40, q, rgba('#7fa8ff', 0.4), max(1, 1.3 * z1), fy, 40);
      MOONS.forEach((q, i) => { const k = MHITS.reduce((a, h) => a + (h[1] === i ? rise(T, h[0], h[0] + 0.3) : 0), 0); space.ringOn(b, P, q.at[0], q.at[1], 32, rgba(['#ffb45a', '#5ac8ff', '#c79bff'][i], 0.35 + 0.3 * k), max(1, 2 * z1), fy, 30); });
      for (let i = 0; i < 7; i++) { const x = MINI[0] + (i - 3) * 17, z = 742 - abs(i - 3) * 3, k = rise(T, SIGNS[2].hits[i], SIGNS[2].hits[i] + 0.3); onFloor(b, P, model.star(6.4, 2.9).map(q => [x + q[0], z + q[1]]), fy, tint('#2a3270', '#ffe14a', k), rgba(goldH, 0.5), 0.8 * z1); }
      if(gpu) {
        const [x,z]=MINI;
        gpu.print([[x-128,MY+.5,z-186],[x+128,MY+.5,z-186],[x+128,MY+.5,z+166],[x-128,MY+.5,z+166]],miniArt(),6);
      }
      add3(trayTop()); add3(moonBase(), {}, { cap: mats.glow(tint('#1a1f4a', '#7fd0ff', 0.3 + 0.7 * live * rest)) });
      MOONS.forEach((q, i) => { const hop = MHITS.reduce((a, h) => a + (h[1] === i && T > h[0] ? sin((T - h[0]) * 26) * exp(-(T - h[0]) * 5) * 3 : 0), 0), at = [q.at[0], MY + 26 + hop, q.at[1]]; list.push({ d: depthKey(P, at) - 3, draw: () => planet(b, P, at, q.r, [moonTex, landTex[1], landTex[0]][i](), { turn: [0.2, T * (0.3 + i * 0.1), 0.1], L, air: ['#dfe8ff', '#ffb08a', '#ffd9a8'][i], airy: 0.7, emit: 0.07 }) }); });
      const hitS = T > TOPSTAR ? 16 * (1 - exp(-(T - TOPSTAR) * 0.9)) : 0; add3(move(plate(model.star(24, 10.5), 6, 'star', { bevel: 1.6, fan: true }), {}), { at: [MINI[0], MY + 32, 946], turn: [0, hitS, 0] }, { star: mats.paint('#f2c94c', { emit: 0.25 + 0.5 * won, spec: 1 }) });
      const enamel = mats.paint('#d23428', { emit: 0.12, spec: 0.8 }); [0, 1].forEach(i => { const f = lerp(-0.47, 0.46, flipM(T, i)), a = i ? PI - f : f; add3(flipper(), { at: [MINI[0] + (i ? 70 : -70), MY + 2, 690], turn: [0, -a, 0], scale: 0.62 }, { enamel }); });
      for (const q of wires()) if (seen(P, q.mid, 60, X, Y)) add3(q.M);
      if (ballOn && away) { const q = P.proj([ball[0] + 4, fy + 0.4, ball[2] + 3]); if (q && ball[0] < -360 && ball[2] > 620) onFloor(b, P, roundPts([ball[0] + 5, ball[2] + 3], 19, 18), fy + 0.4, rgba(black, 0.4)); list.push({ d: depthKey(P, ball) - 6, draw: () => drawBall(b, P, ball, ballR(T), L, B, T) }); }
      paint(list);
      const m = P.proj([MINI[0], MY + 32, 946]); if (m && won > 0) { b.save(); b.globalCompositeOperation = 'lighter'; glow(b, m[0], m[1], 70 * P.f / m[2], gold, 0.6 * won * rest); b.restore(); }
    }
    function extras() {
      const near2 = (x, y, z, q) => seen(P, [x, y, z], q, X, Y);
      // the scoop: a hole with a hood, and the screen's game under it
      if (near2(SCOOP[0], 20, SCOOP[1], 70)) { const q = rise(T, 48, 49) * (1 - rise(T, KICK + 0.6, KICK + 1.6)); onFloor(b, P, roundPts(SCOOP, 24, 28), 0.7, '#010108', rgba(tint('#5a6ad8', '#7fd8ff', q), 0.9), 2); put(scoopM(), { at: [SCOOP[0], 0.4, SCOOP[1]], turn: [0, 0.55, 0] }); const g = P.proj([SCOOP[0], 4, SCOOP[1]]); if (g && q > 0) { b.save(); b.globalCompositeOperation = 'lighter'; glow(b, g[0], g[1], 60 * P.f / g[2], '#5ac8ff', 0.55 * q); b.restore(); } }
      // the fortress: two pylons that hold a shield up in front of the big ship
      POSTS.forEach((q, i) => { const up = postUp(i, T); if (up > 0) inSlot(q, up, 84, y => faces(b, P, pylonM(), { at: [q[0], y, q[1]], turn: [T > PYL[i] ? 0.4 * phase(T, PYL[i], PYL[i] + 0.12) : 0, 0, 0] }, L, { look: { eye: mats.glow(tint('#5a0a18', '#ff5a6a', up)) }, beams: B })); if (up > 0.9) items.push({ d: depthKey(P, [q[0], 40, q[1]]) - 20, draw: () => eyeGlow([q[0], 64, q[1] - 6], 46, 0.6) }); });
      const wall = rise(T, 104, 104.6) * (1 - rise(T, PYL[1], PYL[1] + 0.5)); if (wall > 0) items.push({ d: depthKey(P, [CX, 40, 570]) - 60, draw: () => { const ripple = T > PYL[0] ? sin((T - PYL[0]) * 18) * exp(-(T - PYL[0]) * 3) * 6 : 0, half = T > PYL[0] ? 0.55 : 1, at = (u, y) => [lerp(CX - 60, CX + 60, u), y, 584 - (26 + ripple) * sin(u * PI)]; b.save(); b.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) space.face(b, P, [at(i / 8, 4 + j * 22), at((i + 1) / 8, 4 + j * 22), at((i + 1) / 8, 26 + j * 22), at(i / 8, 26 + j * 22)], rgba(jark, (0.12 + 0.1 * noise(i * 5 + j)) * wall * half), rgba('#ff9aa8', 0.5 * wall * half), 1); b.restore(); } });
      const lit = 0.25 + 0.75 * on, win = { win: mats.glow(tint('#2a2f50', '#ffe9a8', on)), spin: mats.paint('#2f6ad0', { emit: 0.12 * on, spec: 0.9 }) };
      if (near2(-40, 20, 1105, 150)) put(laneM());
      SPINS.forEach((q, i) => { if (!near2(q.at[0], 34, q.at[1], 60)) return; put(spinPosts[i]()); put(spinPlate[i](), { at: [q.at[0], 41, q.at[1]], turn: [spun(q, T), 0, 0] }, win); });
      put(yardM(), {}, win);
      const st = [STATION[0], 0, STATION[1]]; if (near2(st[0], 50, st[2], 80)) { dark(st[0] + 6, st[2] + 5, 30, 0.45); put(mast(), { at: st }); put(wheelM(), { at: [st[0], 72 + 2 * sin(T * 0.8), st[2]], R: mul(turn(-0.12, 0, 0.14), turn(0, T * 0.4, 0)) }, win); }
      const dish = [CX + 214, 13, 112]; if (near2(...dish, 70)) { put(dishM(), { at: dish, turn: [0, 0.9 * sin(T * 0.35), 0], scale: 0.62 }, win); }
      // the rocket waits on its pad; when the hole opens it makes a run for it and doesn't get away
      const pad = [CX - YARD, 18, 86], up = phase(T, 88.6 + Z, 91.6 + Z), gone = phase(T, 92.6 + Z, 99.2 + Z); if (gone < 1) { const y = 150 * up * up, p0 = [pad[0], pad[1] + y, pad[2]], p1 = gone > 0 ? runAway(p0, gone) : p0, p2 = runAway(p0, min(1, gone + 0.02)), way = gone > 0 ? norm(sub(p2, p1)) : [0, 1, 0], y1 = norm(mid([0, 1, 0], way, rise(gone, 0, 0.3))), z1 = norm(cross([1, 0.01, 0], y1)), x1 = cross(y1, z1), k = 1 - 0.65 * gone ** 4;
        if (near2(...p1, 90)) { if (up <= 0) dark(pad[0] + 6, pad[2] + 4, 26, 0.45); else { const f0 = P.proj(p1), f1 = P.proj(add(p1, y1, -(34 + 5 * sin(T * 9)) * k)); if (f0 && f1) items.push({ d: depthKey(P, p1) + 4, draw: () => { const z = P.f / f0[2] * k; b.save(); b.globalCompositeOperation = 'lighter'; ribbon(b, [f1.slice(0, 2), [(f0[0] + f1[0]) / 2, (f0[1] + f1[1]) / 2], f0.slice(0, 2)], 10 * z, '#ffb04a', 0.95); glow(b, f0[0], f0[1], 34 * z, '#ff9a3a', 0.7); b.restore(); } }); }
          put(rocketM(), { at: p1, R: [x1[0], y1[0], z1[0], x1[1], y1[1], z1[1], x1[2], y1[2], z1[2]], scale: k }, win, { alpha: 1 - phase(gone, 0.93, 1) }); } }
      // the belt of rocks, and the hole taking them one after another
      ROCKS.forEach((q, i) => { const a = q.a + T * 0.15, u = phase(T, 91.8 + Z + (i * 7 % 26) * 0.24, 94.8 + Z + (i * 7 % 26) * 0.24); if (u >= 1) return; const small = 1 - 0.32 * sin(a) ** 2, p0 = [BELT[0] + BELT[2] * q.k * cos(a), q.y + 3 * sin(T + i) + (cos(a) > 0 ? 16 * exp(-(((sin(a) * BELT[3] * q.k - 25) / 46) ** 2)) : 0), BELT[1] + BELT[3] * q.k * sin(a)], p1 = u > 0 ? fallIn(p0, u) : p0; if (!near2(...p1, 20)) return; if (u <= 0) onFloor(b, P, roundPts([p1[0] + 8, p1[2] + 7], q.r * small * 1.1, 9), 0.9, rgba(black, 0.3)); put(rocks[q.m](), { at: p1, turn: [q.tip[0] + T * 0.5, q.tip[1] + T * 0.34, 0], scale: q.r * small * (1 - 0.7 * u ** 3) }); });
      // lamps along the walls, the wire track and the comet
      for (const k of sides) CUPS.forEach(([z, col], i) => { if (!near2(k * 312, 58, z, 40)) return; const a = lit * (0.4 + 0.6 * rise(T, HITS[i][0], HITS[i][0] + 0.8)) * rest, pos = [k * 312, 49, z]; sideList(k * 312).push(...faces(b, P, cupM(), { at: pos }, L, { beams: B, look: { cup: mats.glow(tint(tint('#1a1f4a', col, 0.3), light(col, 0.08), a), { alpha: 0.94 }) } })); const g = P.proj([pos[0], 60, z]); if (g && on > 0) sideList(k * 312).push({ d: depthKey(P, pos) - 20, draw: () => { b.save(); b.globalCompositeOperation = 'lighter'; glow(b, g[0], g[1], 46 * P.f / g[2], col, 0.5 * a * on); b.restore(); } }); });
      for (const q of trackM()) if (near2(...q.mid, 160)) sideList(q.mid[0]).push(...faces(b, P, q.M, {}, L, { beams: B }));
      const cu = cometAt(T); if (cu >= 0 && cu < 1.12 && T < 93 + Z) { const list = Array.from({ length: 12 }, (_, i) => cu - 0.1 * (1 - i / 11)).filter(x => x > 0.004 && x < 0.996).map(x => add(trackAt(x), [0, 9, 0])), pts = list.map(w => P.proj(w)).filter(Boolean); if (pts.length > 1) { const h = pts[pts.length - 1], z = P.f / h[2], al = phase(cu, 0, 0.09), head = al * (1 - phase(cu, 0.94, 0.995)); sideList(list[list.length - 1][0]).push({ d: depthKey(P, list[list.length - 1]) - 12, draw: () => { b.save(); b.globalCompositeOperation = 'lighter'; b.globalAlpha *= al; for (let i = 1; i < pts.length; i++) { const e = (i / (pts.length - 1)) ** 1.6; line(b, [pts[i - 1].slice(0, 2), pts[i].slice(0, 2)], rgba('#4ab4ff', 0.34 * e), 13 * z * e); line(b, [pts[i - 1].slice(0, 2), pts[i].slice(0, 2)], rgba('#c4f0ff', 0.8 * e), 4.6 * z * e); }; b.restore(); if (head > 0) { bloom(b, h[0], h[1], 24 * z, '#7fd8ff', 0.8 * head); disc(b, h[0], h[1], 6.4 * z, rgba('#f4fdff', head)); } } }); } }
    }
    // --- the black hole, with everything behind it bent round it
    if (size > 0.05) { const at = [HOLE[0], lerp(-30, 46, rise(T, OPEN + 1.6, OPEN + 6)), HOLE[1]], d = depthKey(P, at); items.push({ d, draw: () => { const v = P.proj(at); if (!v) return; const u = P.f / v[2]; warpRound(b, v[0], v[1], size * 5.2 * 1.42 * u, size * 27 * u); const rot = turn(0.13, 0, 0.1); blackHole(b, P, at, size, { t: T, R: rot, spin: 1, power: rise(T, OPEN + 2.4, OPEN + 7) * (1 - 0.75 * rise(T, GONE + 0.2, GONE + 2)), warm: lerp(0.8, 1.06, rise(T, OPEN + 3, OPEN + 8)) }); b.save(); b.globalCompositeOperation = 'lighter'; glow(b, v[0], v[1], size * 26 * u, '#ff9a48', 0.2 * min(1, size / 7)); b.restore(); } }); }
    if (!benchOff('effects') && T > OPEN + 1 && T < GONE + 1) dustIn(items, b, P, T);
    // --- the balls
    const low = p => p && (p[1] < 0 ? [p[0], 0, p[2]] : p), trail = q => tail(q, P, T, t => low(ballAt(max(FIRE, t)))), round = T > SPIN0; // round the black hole the tail goes behind it with the ball
    if (ballOn && round && !benchOff('effects')) items.push({ d: depthKey(P, ball) + 1, draw: () => trail(b) });
    if (ballOn && T >= 31 && !away) { const dive = T > SPIN0 ? rise(T, GONE - 1.3, GONE - 0.1) : 0, d = depthKey(P, ball), q = P.proj(ball); if (q) items.push({ d: onTop(P, ball, d - (riding(T) ? 0 : 6)), draw: () => downHole(b, P, ball, X, Y, () => drawBall(b, P, ball, ballR(T), L, B, T, 1 - 0.82 * dive, dive)) }); }
    for (const i of [0, 1]) { const at = steelAt(i, T); if (at) items.push({ d: onTop(P, at, depthKey(P, at) - (at[1] > BR + 4 ? 0 : 6)), draw: () => downHole(b, P, at, X, Y, () => steel(at)) });
      const S = STEEL()[i], from = S[0].a, end = S[S.length - 1].b - 0.001; if (T > from && T < end + 0.4 && !benchOff('effects')) { const p = steelAt(i, min(T, end)); items.push({ d: onTop(P, p, depthKey(P, p)) + 1, draw: () => tail(b, P, T, t => low(steelAt(i, max(from, min(t, end)))), '#b8d4ff') }); }
    }
    paint(items);
    if (T < 31 && T > 21) { capsuleShot(b, c, P, X, Y, T, L, B); if (plunger && perchAt(T)[2] > 22) paint(plunger()); }
    if (eye[2] < 330) { if (lowFront) solidFront(); if (T < 34 && !gpu) keyStand(b, c, P, T, o.key); }
    sides.forEach((s, i) => { if (near[i]) { solid(rails[i](), {}, { neon: sideNeon }); paint(late[i]); } });
    if (near[0]) mini();
    if(gpu) {
      if (eye[2]<1190) {
        const print=(x0,x1,y0,y1,z,art,mode=6)=>gpu.print([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],art,mode);
        for (const s of sides) {
          print(s*236-62,s*236+62,52,176,SCR.z-34,hornArt());
          print(s*311-24,s*311+24,SCR.y0,SCR.y0+SH,SCR.z-25,lampArt(),12);
        }
        print(-284,284,SCR.y0+SH+6,SCR.y0+SH+57,SCR.z-26,crownArt());
      }
      if (eye[2]<330 && !noFront) {
        b.save(); b.globalAlpha*=frontOn;
        gpu.print([[-307,38.2,-65],[253,38.2,-65],[253,38.2,-12],[-307,38.2,-12]],launchArt(),6);
        b.restore();
      }
      gpu.finish();
      if(eye[2]<330 && T<34) keyStand(b,c,P,T,o.key);
    }
    if (gala > 0 && gala < 13) starRain(b, P, gala);
    // --- light in the air: the ball's tail, shots, knocks
    if (!benchOff('effects')) {
      if (ballOn && T > FIRE && !round) trail(c);
      for (const [t0, from, to, d] of BOLTS) { const u = phase(T, t0, t0 + d); if (u <= 0 || u >= 1) continue; const p = P.proj(mid(from, to, u)), q = P.proj(mid(from, to, max(0, u - 0.13))); if (p && q) { const z = P.f / p[2]; line(c, [q.slice(0, 2), p.slice(0, 2)], rgba(jark, 0.55), 13 * z); line(c, [q.slice(0, 2), p.slice(0, 2)], '#ffd8d0', 4 * z); glow(c, p[0], p[1], 34 * z, jark, 0.8); } }
      for (const [t0, at, col, big] of KNOCKS()) { const u = phase(T, t0, t0 + 0.75); if (u <= 0 || u >= 1) continue; const p = P.proj(at); if (!p) continue; const z = P.f / p[2] * big, e = 1 - (1 - u) ** 3; c.save(); c.globalCompositeOperation = 'lighter'; glow(c, p[0], p[1], 70 * z, col, 0.7 * (1 - u)); ring(c, p[0], p[1], (14 + 44 * e) * z, rgba(col, (big > 1 ? 0.5 : 0.8) * (1 - u)), (big > 1.5 ? 1.5 : big > 1 ? 2 : 3.4) * z * (1 - u) + 0.5); for (let i = 0; i < 16; i++) { const a = noise(i + t0) * tau, r = (18 + 74 * noise(i + 3 + t0) * e) * z; line(c, [[p[0] + cos(a) * r, p[1] + sin(a) * r * 0.8], [p[0] + cos(a) * (r + 13 * z * (1 - u)), p[1] + sin(a) * (r + 13 * z * (1 - u)) * 0.8]], rgba(i % 3 ? goldH : col, 1 - u), max(1, 2 * z)); } c.restore(); }
    }
    sceneView = null;
  }
  // The jackpot party round the machine: two slow searchlights and bursts of stars in the sky behind it, and gold stars thrown out
  // over the table. All of it swells and fades, nothing flashes.
  function skyShow(b, P, t) {
    const a = rise(t, 0, 1.4) * (1 - rise(t, 9.4, 11.6)); b.save(); b.globalCompositeOperation = 'lighter';
    for (const k of sides) for (const [off, wide, al] of [[0, 0.1, 0.2], [0.42, 0.075, 0.13]]) { const g = k * (0.42 + off + 0.2 * sin(t * 0.5 + off * 5)), o = P.proj([k * 250, 900, 1300]), at = q => P.proj([k * 250 + sin(q) * 1500, 900 + cos(q) * 1500, 1300]), p = at(g - wide), q = at(g + wide), m = at(g); if (o && p && q && m) poly(b, [o.slice(0, 2), p.slice(0, 2), q.slice(0, 2)], fade(b, o[0], o[1], m[0], m[1], rgba('#ffe6a0', al * 1.9 * a), rgba('#ffb84a', al * 0.7 * a), rgba('#ffb84a', 0))); }
    for (let i = 0; i < 11; i++) { const t0 = 0.5 + i * 0.82, u = (t - t0) / 2.4; if (u <= 0 || u >= 1) continue; const c0 = [(i % 2 ? 1 : -1) * (380 + 420 * noise(i + 400)), 620 + 620 * noise(i + 401), 1750], col = SIGNS[i % 9].col, e = 1 - (1 - u) ** 3, n = 30; const mid0 = P.proj(c0); if (mid0) glow(b, mid0[0], mid0[1], 330 * P.f / mid0[2] * e, col, 0.2 * (1 - u) * min(1, u * 8));
      for (let j = 0; j < n; j++) { const y = 1 - 2 * (j + 0.5) / n, q = sqrt(1 - y * y), g = j * 2.39996, R = (230 + 60 * noise(i * 31 + j)) * e, p = P.proj([c0[0] + cos(g) * q * R, c0[1] + y * R - 120 * u * u, c0[2] + sin(g) * q * R]), p2 = P.proj([c0[0] + cos(g) * q * R * 0.86, c0[1] + y * R * 0.86 - 120 * u * u, c0[2] + sin(g) * q * R * 0.86]); if (!p || !p2) continue; const z = P.f / p[2], k = (1 - u) ** 0.8 * min(1, u * 10); line(b, [p2.slice(0, 2), p.slice(0, 2)], rgba(col, 0.5 * k), 5 * z); b.fillStyle = rgba(light(col, 0.6), k); b.beginPath(); model.star(13 * z, 5.6 * z).forEach(([x, h]) => b.lineTo(p[0] + x, p[1] - h)); b.fill(); } }
    b.restore();
  }
  function starRain(b, P, t) {
    const list = []; for (let i = 0; i < 130; i++) { const per = 3.3, t0 = 0.5 + noise(i + 500) * per, k = i % 2 ? 1 : -1, n = floor((t - t0) / per), u = (t - t0) - n * per; if (t < t0 || t0 + n * per > 8.6) continue; const vx = k * (330 * noise(i + n * 7 + 501) - 50), vy = 560 + 260 * noise(i + 502), vz = -(170 + 260 * noise(i + 503)), p = [k * 340 + vx * u, 300 + vy * u - 340 * u * u, 1190 + vz * u]; if (p[1] < 4) continue; const q = P.proj(p); if (q) list.push([q, u, i]); }
    list.sort((a, c) => c[0][2] - a[0][2]); for (const [q, u, i] of list) { const z = P.f / q[2], w = cos(u * (5 + 4 * noise(i + 504)) + i), r0 = 13 + 7 * noise(i + 505), a = u * 2 + i, pts = model.star(r0 * z, r0 * 0.45 * z).map(([x, h]) => [x * cos(a) - h * sin(a), x * sin(a) + h * cos(a)]).map(([x, h]) => [q[0] + x * (0.25 + 0.75 * abs(w)), q[1] + h]); poly(b, pts, w > 0 ? tint(gold, goldH, 0.5 * w) : tint(gold, '#a86a1c', -0.8 * w), rgba('#7a4a10', 0.55), max(0.6, 1.1 * z)); }
  }
  // The lettering under the screen, and the two painted plates that fill the corners behind the arch.
  const plateArt = lazy(() => { const make = lit => model.texture(700, 220, (g, w, h) => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'italic 900 78px ' + FONT; g.lineJoin = 'round'; const text = 'KYURANGER'; g.strokeStyle = lit ? '#7a3a08' : '#0b0f30'; g.lineWidth = 16; g.strokeText(text, w / 2, h / 2, 640); g.strokeStyle = lit ? goldH : '#4a568e'; g.lineWidth = 5; g.strokeText(text, w / 2, h / 2, 640); g.fillStyle = lit ? fade(g, 0, 70, 0, 150, '#fff6d8', gold, '#ff8a3a') : '#2a3368'; g.fillText(text, w / 2, h / 2, 640); for (let i = 0; i < 9; i++) { g.fillStyle = lit ? gold : '#39427c'; g.beginPath(); model.star(11, 4.6).forEach(([x, y]) => g.lineTo(w / 2 + (i - 4) * 62 + x, 190 - y)); g.fill(); } }); return [make(false), make(true)]; });
  const doorArt = lazy(() => [false, true].map(lit => model.texture(1000, 340, (g, w, h) => { // the front of the box: a coin door that takes keys
    const edge = lit ? gold : '#39427c', ink = lit ? goldH : '#5562a0'; g.lineJoin = 'round';
    for (const q of [0, 1]) { g.save(); if (q) { g.translate(w, 0); g.scale(-1, 1); } for (let i = 0; i < 5; i++) { g.strokeStyle = rgba(edge, 0.9 - i * 0.16); g.lineWidth = 9 - i * 1.5; g.beginPath(); g.moveTo(0, 60 + i * 44); g.lineTo(200 - i * 22, 60 + i * 44); g.lineTo(290 - i * 22, 150 + i * 44); g.lineTo(290 - i * 22, h); g.stroke(); } g.restore(); }
    box(g, 330, 26, 340, 290, fade(g, 330, 26, 330, 316, '#59627f', '#2b3150', '#161a30')); g.strokeStyle = edge; g.lineWidth = 7; g.strokeRect(330, 26, 340, 290);
    for (const x of [415, 585]) { box(g, x - 46, 56, 92, 104, '#0b0d1c'); g.strokeStyle = '#8c96b8'; g.lineWidth = 4; g.strokeRect(x - 46, 56, 92, 104); box(g, x - 5, 72, 10, 66, lit ? '#ff7a3a' : '#04050c'); if (lit) glow(g, x, 105, 46, '#ff7a3a', 0.7); box(g, x - 34, 226, 68, 62, '#05060f'); g.strokeRect(x - 34, 226, 68, 62); }
    g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 30px ' + FONT; g.fillText('1 KEY 1 GAME', w / 2, 193, 300); })));
  function namePlate(b, P, on) { const z = SCR.z - 26, q = [[-150, 58], [150, 58], [150, 164], [-150, 164]].map(([x, y]) => [x, y, z]); plateArt().forEach((pic, i) => { const a = i ? on : 1; if (a <= 0) return; b.save(); b.globalAlpha *= a; decal(b, P, q, pic, { alpha: true, nu: 4, nv: 2, steady: true }); b.restore(); }); const m = P.proj([0, 108, z]); if (m && on > 0) { b.save(); b.globalCompositeOperation = 'lighter'; glow(b, m[0], m[1], 190 * P.f / m[2], gold, 0.16 * on); b.restore(); } }
  function corners(b, P, on) {
    for (const s of sides) { const arc = Array.from({ length: 13 }, (_, i) => archAt(PI / 2 * (i / 12))).map(([x, z]) => [s * x, z]), pts = [...arc, [0, 1198], [s * 304, 1198], [s * 304, ARCH]];
      for (let i = 0; i < 12; i++) { const [a, z0] = arc[i], [a2, z2] = arc[i + 1], far = q => i < 6 ? [s * 304, q] : [q, 1198]; onFloor(b, P, i < 6 ? [arc[i], arc[i + 1], [s * 304, lerp(ARCH, 1198, (i + 1) / 6)], [s * 304, lerp(ARCH, 1198, i / 6)]] : [arc[i], arc[i + 1], [s * lerp(304, 0, (i - 5) / 6), 1198], [s * lerp(304, 0, (i - 6) / 6), 1198]], 42, tint(tint('#141a4c', '#2c3a9c', 0.4 + 0.5 * noise(i)), '#4c5cd0', 0.25 * on)); }
      for (const [x, z, r] of [[262, 1158, 24], [205, 1172, 13], [280, 1086, 12]]) onFloor(b, P, model.star(r, r * 0.45).map(q => [s * x + q[0], z + q[1]]), 42.6, tint('#5a4a2a', gold, 0.3 + 0.7 * on), goldH, 1);
    }
  }
  const smoke = lazy(() => [0, 1].map(i => puff(i * 7 + 2, { hi: '#a8a4c8', mid: '#4c4868', lo: '#14122a' })));
  const pullAt = T => ease(phase(T, 31.8, 34.8)) * (T < FIRE ? 1 + 0.012 * sin(T * 40) * rise(T, 34.6, 35.4) : max(0, 1 - (T - FIRE) / 0.06) - 0.1 * sin((T - FIRE) * 50) * exp(-(T - FIRE) * 9));
  const BOLTS = [[76.55, [214, 36, 720], [-230, 20, 640], 0.75], [76.9, [214, 36, 655], [-230, 20, 560], 0.75], [77.2, [214, 36, 590], [-230, 20, 470], 0.75], [77.15 + Z, [CX, 56, 570], [2, 22, 196], 1.34]];
  const KNOCKS = lazy(() => { const K = PATH().K, h = p => [p[0], 24, p[1]]; const tip = (t, right) => [t, right ? [2, 22, 118] : [-52, 22, 118], goldH, 0.6]; return [...K.map((p, i) => { const q = BUMP[HITS[i][1]]; return [HITS[i][0], h([lerp(q.at[0], p[0], 0.76), lerp(q.at[1], p[1], 0.76)]), q.col, 1]; }), ...PATH().KM.flat().map((p, i) => { const q = MOONS[MHITS[i][1]]; return [MHITS[i][0], [lerp(q.at[0], p[0], 0.6), MY + 24, lerp(q.at[1], p[1], 0.6)], '#9ad0ff', 0.7]; }),
      ...[590, 655, 720].map((z, i) => [SHIPT[i], [-254, 30, z], jark, 0.85]), tip(50), tip(71.1, 1), tip(84.8, 1), tip(104.6), tip(107.2, 1), tip(108.3), tip(109.3), tip(111.2), tip(116.8), [108.95, [206, 28, 592], jark, 0.5], [114.2, [206, 28, 604], jark, 0.5], tip(SHOT), [KICK, [SCOOP[0], 26, SCOOP[1]], '#7fd8ff', 1.1], [TOPSTAR, [-480, MY + 30, 936], '#ffe14a', 1],
      ...PYL.map((t, i) => [t, [POSTS[i][0], 34, POSTS[i][1] - 14], jark, 1.2]), [SAVE, [CX, 28, 46], '#dfe8ff', 1.3], [DENT, [CX, 40, 578], '#ffb060', 1.3], [78.5 + Z, [-1, 24, 200], jark, 0.8], [SMASH, [CX, 40, 578], '#ffb060', 2]]; });
  // Specks torn off the table and drawn round and in.
  function dustIn(items, b, P, T) {
    const a = gate(T, OPEN + 1.4, OPEN + 4, SPIN0 + 2, GONE), back = [], fr = [], d0 = P.view([HOLE[0], 46, HOLE[1]])[2]; if (a <= 0) return;
    const spot = (i, q) => { const rr = 330 * pow(1 - q, 0.8) + 36, aa = noise(i + 702) * tau + 1.4 * q + 3.4 * q * q * q; return P.proj([HOLE[0] + rr * cos(aa), lerp(6 + 16 * noise(i + 703), 40, q * q), HOLE[1] + rr * sin(aa)]); };
    for (let i = 0; i < 150; i++) { const per = 4 + 3.4 * noise(i + 701), u = (T / per + noise(i + 700)) % 1, len = 0.03 + 0.09 * u, L = [0, 1, 2, 3, 4, 5, 6].map(j => spot(i, max(0, u - len * (1 - j / 6)))); if (L.some(q => !q)) continue; (L[6][2] > d0 ? back : fr).push([L, min(1, u * 4) * (1 - phase(u, 0.88, 1)), i]); }
    const go = list => () => { b.save(); b.globalCompositeOperation = 'lighter'; b.lineCap = 'round'; for (const [L, k, i] of list) for (let j = 1; j < 7; j++) line(b, [L[j - 1].slice(0, 2), L[j].slice(0, 2)], rgba(['#ffcf90', '#cfd8ff', '#ff9a4c'][i % 3], 0.6 * k * a * (j / 6) ** 2), max(0.7, 1.5 * j / 6 * P.f / L[j][2])); b.restore(); };
    items.push({ d: 1e4, draw: go(back) }, { d: depthKey(P, [HOLE[0], 46, HOLE[1]]) - 30, draw: go(fr) });
  }
  // The capsule rolling: a marble when it is small, the real thing when we are close.
  // A ball going down the scoop shows through the hole and above its back half, never over the floor in front of it.
  function downHole(b, P, at, X, Y, draw) {
    if (at[1] >= BR - 0.5 || hypot(at[0] - SCOOP[0], at[2] - SCOOP[1]) > 28) return draw();
    const rim = roundPts(SCOOP, 24, 28).map(p => P.proj([p[0], 0, p[1]])); if (rim.some(p => !p)) return draw();
    const y = rim.reduce((a, p) => a + p[1], 0) / rim.length, turn = rim.reduce((a, p, i) => { const q = rim[(i + 1) % rim.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0);
    b.save(); b.beginPath(); pathOf(b, turn > 0 ? rim : rim.reverse()); b.closePath(); if (at[1] > -BR) b.rect(-X * 2, -Y * 3, X * 4, y + Y * 3); b.clip(); draw(); b.restore();
  }
  function drawBall(b, P, at, R, L, B, T, s = 1, deepRed = 0) {
    const q = P.proj(at); if (!q) return; const r = BR * P.f / q[2] * s;
    b.save(); b.globalCompositeOperation = 'lighter'; glow(b, q[0], q[1], r * (T > SHOT ? 3.6 : 2.7), deepRed > 0.3 ? '#ff3a18' : '#ffcf7a', (T > SHOT ? 0.85 : 0.55) * (1 - deepRed * 0.5)); b.restore();
    if (r > 46 && T < 40) { capsuleBody(b, P, at, R, L, B, 0, s); return; }
    planet(b, P, at, BR * s, ballTex(), { R, L, gloss: 1.4, emit: 0.34 * (1 - deepRed), air: deepRed > 0.2 ? '#ff4a20' : '#fff2d0', airy: 0.8 });
  }
  function capsuleBody(b, P, at, R, L, B, gap = 0, s = 1, twist = 0) {
    const up = app(R, [0, 1, 0]), look = { ...stripeLook(0.42), gem: mats.glow('#ff6a4a') }, back = faces(b, P, cup(), { at: add(at, up, -gap * 0.2), R, scale: s }, L, { beams: B });
    back.push(...closer(3, faces(b, P, stripes(), { at: add(at, up, (4 + gap * 0.1) * s), R, scale: 0.6 * s }, L, { look, beams: B })), ...closer(1, faces(b, P, belt(), { at, R: mul(R, turn(0, twist, 0)), scale: s }, L, { look, beams: B })));
    paint(back); const top = add(at, up, gap); paint(faces(b, P, dome(), { at: top, R, scale: s }, L, { beams: B, seam: 0 }));
    const h = P.proj(add(top, norm([-0.5, 0.75, -0.5]), BR * 0.72 * s)); if (h) { const z = P.f / h[2] * s; b.save(); b.translate(h[0], h[1]); b.rotate(-0.5); b.scale(1, 0.45); disc(b, 0, 0, 4.6 * z, rgba(white, 0.85)); b.restore(); }
  }
  function tail(c, P, T, of, col) {
    const pts = []; for (let i = 13; i >= 0; i--) { const q = P.proj(of(T - i * 0.028)); if (q) pts.push(q); } if (pts.length < 3) return;
    const l = hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]); if (l < 12) return; const z = P.f / pts[pts.length - 1][2]; c.save(); c.globalCompositeOperation = 'lighter'; ribbon(c, pts.slice(0, -1).map(p => p.slice(0, 2)), (T > SPIN0 ? 17 : 13) * z, col || (T > SPIN0 ? '#ffd08a' : '#ffb84a'), (T > SPIN0 ? 0.85 : 0.5) * min(1, l / 60)); c.restore();
  }

  // ---- The key: out of the page's socket, down into the lock on the front of the machine, one full turn. ----
  const KS = 150 / 545, KZ = -38;
  const keyDrop = T => 176 * (1 - ease(phase(T, 3.0, 5.9)));
  function keyStand(b, c, P, T, start) {
    const pic = keyPic(), drop = keyDrop(T), tipY = 14 + drop, topY = tipY + 150, w = 240 * KS / 2, yaw = tau * ease(phase(T, CLICK, CLICK + 1.5)), go = rise(T, 0.3, 2.9), lit = rise(T, CLICK + 0.2, CLICK + 1.6), bowY = topY - 106 * KS;
    const e = [cos(yaw), sin(yaw)], y0 = max(tipY, 49), at = (s, y, z = 0) => [CX + s * w * e[0] - z * e[1], y, KZ + s * w * e[1] + z * e[0]], cut = (y0 - tipY) / 150;
    if (go < 1 && start) { const o = P.proj([CX, bowY, KZ]), z1 = P.f / o[2] * KS, x = lerp(start.at[0], o[0], go), y = lerp(start.at[1], o[1], go), z = lerp(start.z, z1, go); glow(b, x, y, 260 * z, '#8a9aff', 0.4 * go); b.drawImage(pic, x - 120 * z, y - 106 * z, 240 * z, 545 * z); return; }
    const back = P.proj([CX, bowY, KZ]); if (!back) return; const z = P.f / back[2]; b.save(); b.globalCompositeOperation = 'lighter'; glow(b, back[0], back[1], 78 * z, tint('#8a9aff', gold, lit), 0.4 + 0.2 * lit); b.restore();
    const edge = abs(e[0]); for (const k of edge < 0.9999 ? [1.6, 0.8, 0, -0.8, -1.6] : [0]) pin(b, P, [at(-1, y0, k), at(1, y0, k), at(1, topY, k), at(-1, topY, k)], pic, { alpha: true, nu: 2, nv: 4, steady: true, part: [0, 0, pic.width, pic.height * (1 - cut)] });
    if (lit > 0 && edge > 0.5) { const pts = [[62, 132], [92, 112], [118, 124], [142, 104], [168, 116], [178, 142]].map(([x, y]) => P.proj(at((x - 120) / 120, topY - y * KS, -0.5))); if (pts.every(Boolean)) { c.save(); c.globalAlpha *= (edge - 0.5) * 2 * rise(T, CLICK + 1, CLICK + 1.8); c.globalCompositeOperation = 'lighter'; line(c, pts, rgba(goldH, 0.7), 1.2 * z); pts.forEach(p => glow(c, p[0], p[1], 9 * z, gold, 0.9)); c.restore(); } }
  }
  // Two red glints leave the key, fall into the open capsule as the stripes, and it shuts.
  const NEST = [LANE, BR, 42], PERCH = [LANE - 34, 128, -6], perchAt = T => { const u = phase(T, 29.9, 30.9); return add(mid(PERCH, NEST, ease(u)), [0, 26 * sin(u * PI) * (1 - u) + 2.4 * sin(T * 1.6) * (1 - u), 0]); };
  function capsuleShot(b, c, P, X, Y, T, L, B) {
        const shut = rise(T, 27.0, 28.1), gap = 30 * rise(T, 21, 22) * (1 - shut), tw = 1.05 * rise(T, 28.2, 28.9), u9 = ease(phase(T, 29.9, 30.9)), tilt = turn(-0.22 * (1 - u9), (0.35 + 0.25 * sin(T * 0.7)) * (1 - u9), 0.12 * (1 - u9)), at = perchAt(T), fall = phase(T, 23.2, 26.6);
    if (T > 31) return;
    const up = app(tilt, [0, 1, 0]), R = tilt, look = { ...stripeLook(0.42), gem: mats.glow(tint('#5a2018', '#ff6a4a', rise(T, 28.7, 29.4))) }, items = [...faces(b, P, cup(), { at, R }, L, { beams: B }), ...closer(1, faces(b, P, belt(), { at, R: mul(R, turn(0, tw, 0)) }, L, { look, beams: B }))];
    if (fall > 0) { const e = ease(fall), from = [CX, 134, KZ - 6], over1 = add(at, up, 74), hold = add(at, up, 4), p = e < 0.62 ? add(mid(from, over1, e / 0.62), [0, 70 * sin(e / 0.62 * PI), -30 * sin(e / 0.62 * PI)]) : mid(over1, hold, ease((e - 0.62) / 0.38)), spin1 = (1 - ease(phase(fall, 0.3, 0.95))) * 7, s = lerp(0.24, 0.6, rise(fall, 0, 0.4)); const q = P.proj(p); if (q) { b.save(); b.globalCompositeOperation = 'lighter'; glow(b, q[0], q[1], 60 * P.f / q[2] * s * 1.4, red, 0.8 * (1 - 0.6 * shut)); b.restore(); }
      items.push(...closer(4, faces(b, P, stripes(), { at: p, R: mul(R, turn(0, spin1, spin1 * 0.4)), scale: s }, L, { look, beams: B }))); }
    const meet = phase(T, 30.2, 31); if (meet > 0) { const q = P.proj(at); if (q) { b.save(); b.globalCompositeOperation = 'lighter'; glow(b, q[0], q[1], BR * 2.7 * P.f / q[2], '#ffcf7a', 0.55 * meet); b.restore(); } } // it takes on the light it has as the ball
    paint(items); const top = add(at, up, gap); paint(faces(b, P, dome(), { at: top, R: mul(R, turn(0.5 * (1 - shut), 0, 0)) }, L, { beams: B, seam: 0 }));
    const done = rise(T, 28.8, 30), q = P.proj(at); if (q) { b.save(); b.globalCompositeOperation = 'lighter'; glow(b, q[0], q[1], 70 * P.f / q[2], '#ffc060', 0.4 * done * (1 - meet)); b.restore(); const h = P.proj(add(top, norm([-0.5, 0.75, -0.5]), BR * 0.74)); if (h) { b.save(); b.translate(h[0], h[1]); b.rotate(-0.5); b.scale(1, 0.45); disc(b, 0, 0, 4.4 * P.f / h[2], rgba(white, 0.8)); b.restore(); } }
  }

  // ================================= The screen: 100 by 120 dots =================================
  // Everything on it is painted in red (how bright a dot is) and blue (the second colour, kept for the stripes).
  const FONT = "'Arial Black', 'Helvetica Neue', Arial, sans-serif", R1 = v => 'rgb(' + (clamp(v, 0, 1) * 255 | 0) + ',0,0)', B1 = v => 'rgb(0,0,' + (clamp(v, 0, 1) * 255 | 0) + ')';
  const say = (g, str, x, y, size, col, w) => { g.fillStyle = col; g.font = '900 ' + size + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; w ? g.fillText(str, x, y, w) : g.fillText(str, x, y); };
  const dotStar = (g, x, y, r, col, turn1 = 0) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 10; i++) { const a = turn1 - PI / 2 + i * PI / 5, q = i % 2 ? r * 0.44 : r; g.lineTo(x + cos(a) * q, y + sin(a) * q); } g.closePath(); g.fill(); };
  const drift = (g, t, a = 1) => { for (let i = 0; i < 46; i++) { const z = 0.3 + noise(i + 8), x = (noise(i) * 110 - t * 5 * z) % 110, y = noise(i + 4) * 120; g.fillStyle = R1(a * (0.24 + 0.5 * noise(i + 6))); g.fillRect((x + 110) % 110 - 4, y, 1.1, 1.1); } };
  const pips = (g, x, y, r, n, size) => { for (let i = 0; i < 9; i++) { const a = -PI / 2 - i * tau / 9; dotStar(g, x + r * cos(a), y + r * sin(a), size, R1(n[i] ? 1 : 0.24)); } };
  const litNow = T => SIGNS.map(s => T > s.hit + 0.9);
  // The maze: the capsule is a ball on the screen, three big stars to eat, three ships after it. Corridors are lines on a grid.
  const MZ = [[0, 0, 8, 0], [0, 9, 8, 9], [0, 0, 0, 4], [8, 0, 8, 4], [0, 7, 0, 9], [8, 7, 8, 9], [0, 2, 8, 2], [0, 4, 2, 4], [6, 4, 8, 4], [2, 0, 2, 7], [6, 0, 6, 7], [4, 0, 4, 2], [2, 6, 6, 6], [0, 7, 8, 7], [4, 7, 4, 9], [4, 4, 4, 6], [3, 4, 5, 4]], mzx = i => 6 + 11 * i, mzy = j => 17.5 + 10.6 * j;
  const MWAY = [[4, 9], [4, 7], [2, 7], [2, 4], [0, 4], [0, 2], [2, 2], [2, 0], [4, 0], [4, 2], [6, 2], [6, 0], [8, 0], [8, 4], [6, 4], [6, 7], [8, 7], [8, 9], [4, 9]], MSTAR = [[0, 4], [8, 0], [8, 9]], legs = pts => pts.slice(1).map((p, i) => abs(p[0] - pts[i][0]) + abs(p[1] - pts[i][1])), MLEN = legs(MWAY).reduce((a, b) => a + b, 0);
  const onWay = (pts, d) => { const l = legs(pts); let q = clamp(d, 0, 1e6); for (let i = 0; i < l.length; i++) { if (q <= l[i] || i === l.length - 1) { const u = min(1, q / l[i]); return [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)]; } q -= l[i]; } };
  const reach = q => { let d = 0; const l = legs(MWAY); for (let i = 0; i < MWAY.length; i++) { if (MWAY[i][0] === q[0] && MWAY[i][1] === q[1] && i) return d + l[i - 1]; if (i) d += l[i - 1]; } return d; };
  const MRUN = 11.6, MGO = 1.6, mdist = m => MLEN * clamp((m - MGO) / MRUN, 0, 1), MEAT = MSTAR.map(q => MGO + MRUN * reach(q) / MLEN);
  const dotShip = (g, x, y, k, col, eye) => { g.fillStyle = col; g.beginPath(); for (const [a, b] of [[0, -4.4], [2.6, -2], [4.6, -4], [4, 2.4], [1.6, 4.4], [-1.6, 4.4], [-4, 2.4], [-4.6, -4], [-2.6, -2]]) g.lineTo(x + a * k, y + b * k); g.closePath(); g.fill(); g.fillStyle = eye; g.fillRect(x - 2.2 * k, y - 0.7 * k, 4.4 * k, 1.5 * k); };
  const dotBall = (g, x, y, q, a = 1) => { g.fillStyle = R1(a); g.beginPath(); g.arc(x, y, q, 0, tau); g.fill(); g.fillStyle = B1(a); g.fillRect(x - q * 0.8, y - q * 0.28, q * 1.6, q * 0.56); };
  function maze(g, m) {
    const inU = ease(phase(m, 0, 0.9)), outU = ease(phase(m, 14, 14.7)); if (m < 1.5) { say(g, 'STAR', 50, lerp(-20, 44, inU), 30, R1(1 - phase(m, 1.2, 1.5)), 92); say(g, 'MAZE', 50, lerp(140, 76, inU), 30, R1(1 - phase(m, 1.2, 1.5)), 92); }
    const show1 = rise(m, 1.1, 1.7) * (1 - rise(m, 13.5, 14)); if (show1 > 0) {
      const lay = (w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'square'; g.beginPath(); for (const [a, b, c, d] of MZ) { g.moveTo(mzx(a), mzy(b)); g.lineTo(mzx(c), mzy(d)); } g.stroke(); g.lineCap = 'round'; };
      lay(9.8, R1(0.42 * show1)); lay(7.4, '#000000');
      const d = mdist(m), way = new Map(); { let q = 0; for (let i = 1; i < MWAY.length; i++) { const [a, b] = MWAY[i - 1], [c, e] = MWAY[i], n = abs(c - a) + abs(e - b); for (let j = 0; j <= n; j++) { const id = lerp(a, c, j / n) + ',' + lerp(b, e, j / n); if (!way.has(id)) way.set(id, q + j); } q += n; } }
      const seenP = new Set(); g.fillStyle = R1(0.72 * show1); for (const [a, b, c, e] of MZ) { const n = max(abs(c - a), abs(e - b)); for (let j = 0; j <= n; j++) { const x = lerp(a, c, j / n), y = lerp(b, e, j / n), id = x + ',' + y; if (seenP.has(id)) continue; seenP.add(id); if (MSTAR.some(q => q[0] === x && q[1] === y) || (way.get(id) ?? 1e9) <= d + 0.2 && m > MGO) continue; g.fillRect(mzx(x) - 0.9, mzy(y) - 0.9, 1.8, 1.8); } }
      MSTAR.forEach((q, i) => { const u = phase(m, MEAT[i], MEAT[i] + 0.8), home = [32 + i * 18, 6.4]; if (u <= 0) dotStar(g, mzx(q[0]), mzy(q[1]), 5 + 0.7 * sin(m * 3), R1(show1), m * 0.8); else dotStar(g, lerp(mzx(q[0]), home[0], ease(u)), lerp(mzy(q[1]), home[1], ease(u)) , lerp(9, 6, u), R1(show1), u * 6); if (u < 1) { g.strokeStyle = R1(0.4 * show1); g.lineWidth = 0.8; g.beginPath(); g.arc(home[0], home[1], 5, 0, tau); g.stroke(); } if (u > 0 && u < 0.6) for (let j = 0; j < 8; j++) { const a = j * tau / 8; g.fillStyle = R1(1 - u / 0.6); g.fillRect(mzx(q[0]) + cos(a) * (5 + 26 * u) - 1, mzy(q[1]) + sin(a) * (5 + 26 * u) - 1, 2, 2); } });
      // the hunters: one on its tail, held off a little by every star; two on rounds of their own
      const stun = MEAT.reduce((a, t) => a + 1.3 * phase(m, t, t + 0.7) * (1 - phase(m, t + 2.2, t + 4.4)), 0), hot = MEAT.some(t => m > t && m < t + 1.3), lag = lerp(6.4, 2.3, phase(m, 2, 9)) + stun * 2, h1 = onWay(MWAY, max(0, d - lag)), h2 = [4 + 2 * clamp(1.4 * sin(m * 0.92 + 2.3), -1, 1), 6], h3 = [1.2 + 1.2 * clamp(1.4 * sin(m * 0.8), -1, 1), 9];
      [m > 3.4 ? h1 : null, h2, h3].forEach((q, i) => { if (q) dotShip(g, mzx(q[0]), mzy(q[1]), 0.86, hot ? R1(0.4 * show1) : B1(0.86 * show1), hot ? R1(0.9) : '#000000'); });
      if (m > MGO - 0.5) { const p = onWay(MWAY, d), drop = 1 - ease(phase(m, MGO - 0.5, MGO)), leave = phase(m, MGO + MRUN, MGO + MRUN + 0.4) ** 2; dotBall(g, mzx(p[0]), mzy(p[1]) - 90 * drop + 30 * leave, 3.7, show1); }
    }
    if (m > 13.6) { drift(g, m); const u = ease(phase(m, 13.6, 14.1)); [0, 1, 2].forEach(i => dotStar(g, 22 + i * 28, lerp(-20, 44, u), 13, R1(1), (1 - u) * 5)); say(g, '3 LIT!', 50, lerp(140, 82, u), 30, R1(1), 90); }
  }
  // Which mission: three planets run past like the reels of a fruit machine, and it is the fortress.
  function mission(g, m) {
    drift(g, m); const up = ease(phase(m, 0, 0.5)); say(g, 'MISSION', 50, lerp(-14, 13, up), 17, R1(0.9), 90);
    const pos = 9 * (1 - (1 - phase(m, 0.3, 2.2)) ** 2.6), stop = rise(m, 2.2, 2.5); g.save(); g.beginPath(); g.rect(4, 28, 92, 58); g.clip();
    for (let i = floor(pos) - 1; i <= floor(pos) + 2; i++) { const x = 50 + (i - pos) * 58, k = ((i % 3) + 3) % 3, y = 57; if (k === 0) { dotShip(g, x, y + 1, 4.2 + 0.7 * stop, B1(0.95), '#000000'); g.fillStyle = B1(0.9); for (const q of sides) g.fillRect(x + q * 24 - 2.5, y - 8, 5, 27); } else { g.fillStyle = R1(k === 1 ? 0.62 : 0.8); g.beginPath(); g.arc(x, y, k === 1 ? 15 : 19, 0, tau); g.fill(); g.fillStyle = R1(0.34); if (k === 1) { g.strokeStyle = R1(1); g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, 27, 7, -0.25, 0, tau); g.stroke(); } else { g.beginPath(); g.ellipse(x - 6, y - 5, 8, 5, 0.4, 0, tau); g.ellipse(x + 7, y + 7, 6, 4, -0.3, 0, tau); g.fill(); } } }
    g.restore(); g.strokeStyle = R1(0.5 + 0.5 * stop); g.lineWidth = 2; g.strokeRect(4, 28, 92, 58); for (const q of sides) { g.fillStyle = R1(1); g.beginPath(); g.moveTo(50 + q * 47, 57); g.lineTo(50 + q * 41, 53); g.lineTo(50 + q * 41, 61); g.fill(); }
    if (stop > 0) say(g, 'FORTRESS', 50, lerp(134, 103, ease(phase(m, 2.2, 2.7))), 20, R1(1), 94);
  }
  // Words that come up for a few seconds while the table plays: [from, to, line, line].
  const WORDS = [[72.9, 78, 'LOCK', 'IS LIT'], [81.7, 83.3, 'BALL 1', 'LOCKED'], [83.4, 86, 'BALL 2', 'LOCKED'], [87.2, 95.6, 'MINI', 'TABLE'], [105.5, 109, 'MULTI', 'BALL'], [117.9, 120.4, 'SMASH', 'HIT!']];
  function board(g, T) {
    if (T > MAZE - 0.6 && T < MAZE + 14.9) { maze(g, T - MAZE); return; }
    if (T > PICK && T < PICK + 4.2) { mission(g, T - PICK); return; }
    const word = WORDS.find(q => T >= q[0] && T < q[1]); if (word) { const u = ease(phase(T, word[0], word[0] + 0.45)) * (1 - ease(phase(T, word[1] - 0.4, word[1]))); drift(g, T); say(g, word[2], 50, lerp(-22, 42, u), 30, R1(1), 94); say(g, word[3], 50, lerp(142, 78, u), 30, R1(1), 94); return; }
    if (T < CLICK + 0.3) { const a = rise(T, 0.6, 2); say(g, 'INSERT', 50, 17, 23, R1(a), 92); say(g, 'KEY', 50, 98, 34, R1(a), 84); return; }
    if (T < 11.4) { drift(g, T, rise(T, 9, 11)); return; }
    const n = litNow(T), count = n.filter(Boolean).length;
    if (T < ACT2 - 1.5) { drift(g, T); const u = ease(phase(T, 11.6, 12.6)); say(g, 'PLAYER 1', 50, lerp(-12, 15, u), 15, R1(0.9), 88); pips(g, 50, 68, 37 * u, n, 7); say(g, '9', 50, 65, 36, R1(u)); say(g, 'TO LIGHT', 50, 113, 11, R1(0.75 * rise(T, 12.4, 13))); return; }
    if (T >= SAVE && T < SAVE + 4.2) { const u = ease(phase(T, SAVE, SAVE + 0.5)) * (1 - ease(phase(T, SAVE + 3.6, SAVE + 4.2))); drift(g, T); say(g, 'LUCKY!', 50, lerp(140, 60, u), 28, R1(1), 94); return; }
    if (T < 84.6 + Z) { drift(g, T); pips(g, 50, 62, 47, n, 7); say(g, String(count), 50, 59, 58, R1(1)); say(g, 'LIT', 50, 91, 13, R1(0.75)); return; }
    if (T < GONE - 1) { const u = ease(phase(T, 84.6 + Z, 85.4 + Z)); drift(g, T); say(g, 'JACKPOT', 50, lerp(-14, 40, u), 24, R1(1), 94); say(g, 'IS LIT', 50, lerp(134, 72, u), 21, R1(0.85), 78); return; }
    drift(g, T, 1 - rise(T, GONE - 1, GONE + 1.4));
  }

  // ---- The show after the jackpot: the robot, the capsule bouncing round it, and the part going on. s runs from 0 to 27. ----
  const rig37 = lazy(() => { const on = (sg, m) => over(move(join(bandHalf(-1, m, 6, 57, 46, 10), bandHalf(1, m, 6, 57, 46, 10)), { at: [sg * ARM[0], ARM[1], ARM[2]] }), 40); return robotRig(37, { add: { foreL: on(1, 'sL'), foreR: on(-1, 'sR') } }); });
  const redM = (v, o) => mat('#' + (v * 255 | 0).toString(16).padStart(2, '0') + '0000', { spec: 0.5, gloss: 24, rim: 0.1, wrap: 0.25, ...o }), blueM = (e = 0.42) => mat('#ff00ff', { emit: e, spec: 0, rim: 0, wrap: 1 });
  const dotLook = lazy(() => ({ frame: redM(0.92), steel: redM(0.6), dark: redM(0.26), red: redM(0.66), cobalt: redM(0.44), ivory: redM(0.98), gold: redM(0.86), white: redM(1), green: mats.glow('#ff0000'), lens: mats.glow('#ff0000'), seam: redM(0.08), stripe: blueM() }));
  const dotLamps = lazy(() => lamps({ sky: '#ff0000', ground: '#500000', amb: 0.34, rim: '#ff0000', sun: { dir: [-0.5, 0.62, -0.75], col: '#ff0000', power: 0.92 }, points: [{ at: [-500, 700, -1200], col: '#0000ff', power: 0.5, reach: 4000 }] }));
  const RS = 104 / 560, CLAMP1 = 14.2, CLAMP2 = 18.4, BIG = 20.6;
  const POSE = { guard: { chest: [0, 0.1, 0], armL: [0.35, 0, 0.3], foreL: [1.1, 0, 0], armR: [0.35, 0, -0.3], foreR: [1.1, 0, 0], legL: [0, 0, 0.1], footL: [0, 0, -0.1], legR: [0, 0, -0.1], footR: [0, 0, 0.1] },
    hold: { armR: [1.05, 0, -0.12], foreR: [0.62, 0, 0], armL: [0.1, 0, 0.2], foreL: [0.4, 0, 0], chest: [0, -0.14, 0], head: [0.05, 0.25, 0], legL: [0, 0, 0.1], footL: [0, 0, -0.1], legR: [0, 0, -0.1], footR: [0, 0, 0.1] },
    punch: { armL: [0, 0, 2.62], foreL: [0, 0, 0.18], armR: [0.3, 0, -0.32], foreR: [1.5, 0, 0.3], chest: [0, 0, 0.09], head: [-0.24, -0.2, 0], legL: [0, 0, 0.16], footL: [0, 0, -0.16], legR: [0, 0, -0.16], footR: [0, 0, 0.16] },
    flex: sym({ armL: [0, 0, 1.42], foreL: [0, 0, 1.5], chest: [-0.04, 0, 0], head: [-0.05, 0, 0], legL: [0, 0, 0.12], footL: [0, 0, -0.12] }),
    proud: sym({ armL: [0, 0, 0.95], foreL: [0, 0, 0.5], chest: [-0.05, 0, 0], head: [-0.06, 0, 0], legL: [0, 0, 0.14], footL: [0, 0, -0.14] }) };
  const poseAt = s => track([[0, {}], [7.4, {}, 0.2], [8.2, POSE.guard, 3.4], [12.6, POSE.hold, 3], [16.4, POSE.guard, 0.6], [17.7, POSE.punch, 1.7], [20.3, POSE.flex, 0.9], [23.4, POSE.proud, 2.2], [26.4, POSE.flex, 1], [28.6, POSE.proud, 1.4], [31, {}]], s);
  const commas = n => String(floor(n)).replace(/\B(?=(\d{3})+$)/g, ','), outlined = (g, str, x, y, size, col, w) => { g.font = '900 ' + size + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeStyle = '#000000'; g.lineWidth = size * 0.22; g.strokeText(str, x, y, w); say(g, str, x, y, size, col, w); };
  // A multiplier lands: it comes in huge, hits, shakes and stays until its time is up.
  function times(g, s, t0, t1, n, x, y, size) { if (s < t0 || s >= t1) return; const u = phase(s, t0, t0 + 0.28), k = lerp(3.2, 1, u * u), hop = u < 1 ? 0 : 1 + 0.16 * sin((s - t0 - 0.28) * 26) * exp(-(s - t0 - 0.28) * 6), q = size * (u < 1 ? k : hop) * (1 - phase(s, t1 - 0.25, t1)); if (q < 2) return; outlined(g, 'x' + n, x, y, q, u < 0.5 ? R1(0.6) : R1(1), 96); const h = phase(s, t0 + 0.28, t0 + 0.8); if (h > 0 && h < 1) for (let i = 0; i < 12; i++) { const a = i * tau / 12; g.fillStyle = R1(1 - h); g.fillRect(x + cos(a) * size * (0.7 + 0.8 * h) - 1.2, y + sin(a) * size * (0.5 + 0.7 * h) - 1.2, 2.4, 2.4); } }
  // Stars thrown up from the bottom of the screen on both sides.
  function coins(g, s) { const a = 1 - rise(s, 28.6, 30); if (a <= 0) return; for (let i = 0; i < 34; i++) { const per = 2.1 + noise(i + 80), t = s - 19.4 - noise(i + 81) * 2; if (t < 0) continue; const u = t % per, k = i % 2 ? 1 : -1, x = 50 + k * (46 - u * (8 + 16 * noise(i + 82))), y = 122 - (92 + 40 * noise(i + 83)) * u + 54 * u * u; dotStar(g, x, y, 2.6 + 2.4 * noise(i + 84), R1(a * (0.6 + 0.4 * noise(i + 85))), u * 5 * k); } }
  // The big jackpot: both multipliers over the robot, the word along the bottom letter by letter, the score running up to all nines.
  function party(g, s) {
    if (s > 15.9 && s < 19.2) times(g, 1e3 + s, 1e3, 1e3 + 19.2, 10, 16.5, 13, 16);
    times(g, s, CLAMP2 + 0.25, 19.5, 100, 34, 92, 40);
    const off = ease(phase(s, 29, 30)); if (s < 19.2 || off >= 1) return;
    const a = ease(phase(s, 19.4, 20)); outlined(g, 'x10', lerp(-24, 16.5, a) - 44 * off, 13, 16, R1(0.9), 27); outlined(g, 'x100', lerp(130, 81, a) + 48 * off, 13, 16, R1(0.9), 33);
    'JACKPOT'.split('').forEach((q, i) => { const t0 = BIG + i * 0.13, u = phase(s, t0, t0 + 0.24); if (u <= 0) return; const wave = s > 22.4 ? 1.6 * sin(s * 4 - i * 0.7) : 0; outlined(g, q, 8.2 + i * 13.95, lerp(60, 95, u * u) + wave * (1 - off) + 50 * off, lerp(46, 25, u * u), R1(1), lerp(30, 15.4, u)); });
    const pay = phase(s, BIG + 1.1, 25.6), n = 888888888 + (9999999999 - 888888888) * pay ** 1.6; if (s > BIG + 0.9) outlined(g, commas(n), 50, 113 + 40 * off, 11.5, R1(1), 96);
  }
  const CAPWAY = [[7.9, 112, 6], [8.6, 92, 44], [9.3, 34, 9], [10.0, 8, 66], [10.7, 50, 40]];
  const dotLean = k => ({ x0: -60 / k, x1: 60 / k, y0: -130 / k, y1: 130 / k, px: 2 * k, grain: 2 }); // the robot on the screen, k dots to its unit
  function show(g, s) {
    const rg = rig37(), look = { ...dotLook(), sL: s >= CLAMP2 ? blueM() : null, sR: s >= CLAMP1 ? blueM() : null }, L = dotLamps(), pose = { ...poseAt(s) }, close = s > 12 && s < 15.9;
    const robotIn = (P, scale, place = {}) => { g.save(); g.scale(scale, scale); paint(rg.faces(g, P, place, pose, L, { look, detail: false, lean: dotLean(scale) })); g.restore(); };
    if (!close) {
      const rays = gate(s, 19.2, 20.4, 29, 30.6), w1 = rise(s, 19.3, 20.4) * (1 - rise(s, 29.2, 30.8)); if (rays > 0) for (let i = 0; i < 12; i++) { const a = i * tau / 12 + s * 0.16; g.fillStyle = R1(0.21 * rays); g.beginPath(); g.moveTo(50 + cos(a + 0.12) * 30, 50 + sin(a + 0.12) * 34); g.lineTo(50 + cos(a) * 120, 52 + sin(a) * 120); g.lineTo(50 + cos(a + 0.24) * 120, 52 + sin(a + 0.24) * 120); g.fill(); }
      drift(g, s, 1 - rise(s, 30, 31.6));
      if (s > 19) coins(g, s); g.save(); g.translate(50, lerp(12, 5, w1)); g.scale(1 - 0.29 * w1, 1 - 0.29 * w1); g.translate(-50, -12);
      const ground = rise(s, 4.2, 5) * (1 - rise(s, 30, 31.6)); if (ground > 0) { g.fillStyle = R1(0.3); g.beginPath(); g.ellipse(50, 160 - 8 * ground, 96, 46, 0, 0, tau); g.fill(); g.strokeStyle = R1(0.75); g.lineWidth = 1.3; g.stroke(); }
      if (s < 4.8) { // the shot drops in and the word comes up to meet it
        const x = 50 + 9 * sin(s * 1.6), y = s < 0.8 ? lerp(-8, 104, (s / 0.8) ** 2) : 104 - 62 * abs(sin((s - 0.8) * 2.7)) * exp(-(s - 0.8) * 0.75), away = phase(s, 3.9, 4.6); g.fillStyle = R1(1); g.beginPath(); g.arc(x, y - 130 * away * away, 6.5, 0, tau); g.fill(); g.fillStyle = B1(1); g.fillRect(x - 4, y - 1.5 - 130 * away * away, 8, 3);
        'JACKPOT'.split('').forEach((q, i) => { const u = ease(phase(s, 0.9 + i * 0.13, 1.6 + i * 0.13)) - ease(phase(s, 3.7 + i * 0.05, 4.3 + i * 0.05)); say(g, q, 8.5 + i * 13.8, lerp(146, 58, u), 21, R1(1), 13); });
        const pay = min(1, max(0, (s - 1.8) / 1.5)); if (pay > 0 && s < 3.9) say(g, commas(888888888 * pay), 50, 80, 10, R1(0.85), 92); g.restore(); return;
      }
      // the robot, drawn up from its feet by one bright line
      const up = lerp(118, 2, ease(phase(s, 4.9, 7.2))), P = aim([0, 280, -3000], [0, 280, 0], 0, { f: 3000 * RS * 10, near: 10 }), punch1 = s > CLAMP2 ? sin((s - CLAMP2) * 40) * exp(-(s - CLAMP2) * 9) * 2 : 0;
      g.save(); g.beginPath(); g.rect(0, up, 100, 120); g.clip(); g.translate(50, 12 + 255 * RS + punch1); robotIn(P, 0.1); g.restore();
      if (s < 7.3) { g.fillStyle = R1(1); g.fillRect(6, up - 1, 88, 2); }
      // the capsule plays pinball round it, then opens in front of its chest
      if (s > 7.9 && s < 12) { let p = null, i = CAPWAY.findIndex((q, j) => CAPWAY[j + 1] && s < CAPWAY[j + 1][0]); if (i >= 0) { const [a, x0, y0] = CAPWAY[i], [e, x1, y1] = CAPWAY[i + 1], u = phase(s, a, e); p = [lerp(x0, x1, u), lerp(y0, y1, u) - 9 * sin(u * PI)]; } else p = [50, 40];
        const crack = ease(phase(s, 11, 11.6)), gone = phase(s, 11.6, 12); for (const q of sides) { g.save(); g.translate(p[0], p[1] + q * 13 * crack); g.fillStyle = R1((q < 0 ? 1 : 0.7) * (1 - gone)); g.beginPath(); g.arc(0, 0, 9, q < 0 ? PI : 0, q < 0 ? tau : PI); g.fill(); g.fillStyle = R1(1 - gone); g.fillRect(-9, q < 0 ? -1.8 : 0, 18, 1.8); g.restore(); }
        for (const [t0, x, y] of CAPWAY.slice(1, 4)) { const u = phase(s, t0, t0 + 0.4); if (u > 0 && u < 1) for (let j = 0; j < 7; j++) { const a = j * tau / 7; g.fillStyle = R1(1 - u); g.fillRect(x + cos(a) * (4 + 14 * u) - 0.8, y + sin(a) * (4 + 14 * u) - 0.8, 1.8, 1.8); } }
        for (const q of sides) { const u = ease(phase(s, 11.2, 12)); g.fillStyle = B1(1); for (const k of [-1, 1]) { g.save(); g.translate(p[0] + q * (5 + 26 * u), p[1] + k * 3.4 - 6 * u); g.rotate(q * (0.2 + 2 * u)); g.fillRect(-4.5, -1.6, 9, 3.2); g.restore(); } } }
      // the second pair swings once round the raised arm and closes on it
      if (s > 16.2 && s < CLAMP2) { const J = rg.solve({}, pose), at = rg.point(J, 'foreL', ARM), u = phase(s, 16.2, CLAMP2), a = -2.4 + 8.6 * ease(u), r = 190 * (1 - ease(phase(u, 0.55, 1))), p = [at[0] + r * cos(a), at[1] + r * 0.5 * sin(a) + 40 * (1 - u), at[2] - 60 * (1 - u)]; g.save(); g.translate(50, 12 + 255 * RS); g.scale(0.1, 0.1); paint(faces(g, P, stripes(), { at: p, R: mul(J.foreL.R, turn(0, (1 - ease(u)) * 6, 0)), scale: 1.3 }, L, { look, detail: false })); g.restore(); }
      const hit = phase(s, CLAMP2, CLAMP2 + 0.7); if (hit > 0 && hit < 1) { const J = rg.solve({}, pose), at = rg.point(J, 'foreL', ARM), x = 50 + at[0] * RS, y = 12 + (535 - at[1]) * RS; for (let i = 0; i < 14; i++) { const a = i * tau / 14; g.strokeStyle = R1(1 - hit); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + cos(a) * (12 + 22 * hit), y + sin(a) * (12 + 22 * hit)); g.lineTo(x + cos(a) * (17 + 34 * hit), y + sin(a) * (17 + 34 * hit)); g.stroke(); } }
      // nine stars take their places round it
      const nine = rise(s, 22.6, 24.4) * (1 - rise(s, 28.6, 30)); if (nine > 0) for (let i = 0; i < 9; i++) { const a = -PI / 2 + i * tau / 9 + s * 0.12, r = lerp(110, 54, nine); dotStar(g, 50 + r * cos(a) * 1.02, 60 + r * sin(a), 7, R1(1), s * 0.4); }
      g.restore(); party(g, s); return;
    }
    // close: the near forearm fills the screen and the first pair clamps on
    const J = rg.solve({}, pose), at = rg.point(J, 'foreR', [-87, 262, 0]), P = aim(add(at, [lerp(-150, -60, rise(s, 12, 15.6)), 70, -520]), add(at, [6, 0, 0]), 0, { f: 3300, near: 10 }), iris = ease(phase(s, 12, 12.6)) - ease(phase(s, 15.4, 15.9)), clunk = s > CLAMP1 ? sin((s - CLAMP1) * 44) * exp(-(s - CLAMP1) * 8) * 2.4 : 0, hit = phase(s, CLAMP1, CLAMP1 + 0.9);
    g.save(); g.beginPath(); g.arc(50, 60, 82 * iris, 0, tau); g.clip(); g.fillStyle = R1(0.16); g.fillRect(0, 0, 100, 120); for (let i = 0; i < 26; i++) { const y = noise(i + 2) * 120, x = 150 - ((s * (70 + 60 * noise(i)) + noise(i + 5) * 200) % 200); g.fillStyle = R1(0.36); g.fillRect(x, y, 12 + 18 * noise(i + 9), 1.2); }
    if (hit > 0 && hit < 1) for (let i = 0; i < 18; i++) { const a = i * tau / 18; g.strokeStyle = R1(1 - hit); g.lineWidth = 2.4; g.beginPath(); g.moveTo(50 + cos(a) * (26 + 26 * hit), 60 + sin(a) * (26 + 26 * hit)); g.lineTo(50 + cos(a) * (34 + 50 * hit), 60 + sin(a) * (34 + 50 * hit)); g.stroke(); }
    g.save(); g.translate(50 + clunk, 60); robotIn(P, 0.1);
    if (s < CLAMP1) { const Rf = J.foreR.R, home = rg.point(J, 'foreR', [-ARM[0], ARM[1], ARM[2]]), near1 = ease(phase(s, 12.5, 13.5)), snap = phase(s, CLAMP1 - 0.22, CLAMP1) ** 2; g.save(); g.scale(0.1, 0.1); [-1, 1].forEach((f, i) => { const gap = 46 * (1 - snap), d = app(Rf, [0, 0, f]); paint(faces(g, P, halves()[i], { at: add(add(home, d, gap), [-190 * (1 - near1), 120 * (1 - near1), -60 * (1 - near1)]), R: mul(Rf, turn(0, (1 - near1) * 4, (1 - near1) * 1.2)) }, L, { look, detail: false })); }); g.restore(); }
    g.restore(); times(g, s, CLAMP1 + 0.25, 15.7, 10, 72, 96, 34); g.restore();
  }
  function drawScreen(b, c, P, X, Y, T) {
    if (benchOff('screen')) return;
    const y0 = SCR.y0, y1 = y0 + SH, q = [[SCR.x0, y0], [-SCR.x0, y0], [-SCR.x0, y1], [SCR.x0, y1]].map(([x, y]) => [x, y, SCR.z]); if (!seen(P, [0, (y0 + y1) / 2, SCR.z], 480, X, Y)) return;
    const D = dots(), v = P.view([0, (y0 + y1) / 2, SCR.z]); if (v[2] < 60) return;
    if (!benchOff('screen render')) D.show(floor(T * 15), g => T < SCREEN ? board(g, T) : show(g, min(34, T - SCREEN)));
    const px = DOT * P.f / v[2] * (min(innerWidth, innerHeight) / 1000) * min(root.devicePixelRatio || 1, 1.6), big = px > 2.6;
    if (!benchOff('screen image')) decal(b, P, q, big ? D.pic : D.plain, { alpha: true, nu: 5, nv: 5, steady: true },true);
    const m = P.proj([0, (y0 + y1) / 2, SCR.z]); if (m && !benchOff('screen glow')) { b.save(); b.globalCompositeOperation = 'lighter'; glow(b, m[0], m[1], 470 * P.f / m[2], '#ff9a34', T < CLICK ? 0.16 : 0.1 + 0.08 * rise(T, SCREEN, SCREEN + 2)); b.restore(); }
  }

  // ================================= The camera, for the whole run =================================
  const cams = {};
  function camera(X, Y) {
    const id = X + ':' + Y; if (cams[id]) return cams[id];
    const v = viewer(X, Y), wide = X > Y, w = (a, n) => wide ? a : n;
    const over1 = v([CX, 1010, -430], [CX + 10, 0, w(560, 590)], w(1300, 720), w(880, 1240)), keyC = v([CX, 330, -600], [CX, 322, KZ], w(330, 215), w(250, 330)), keyD = v([CX, 190, -520], [CX, 120, KZ], w(330, 220), w(270, 330)), keyE = v([CX + 40, 330, -420], [CX, 92, KZ + 40], w(360, 250), w(250, 330));
    const follow = T => { const p = calmBall(T); return v([p[0] - 70, 190, p[2] - 330], [lerp(p[0], CX, 0.3), 10, p[2] + 70], w(520, 330), w(400, 420)); };
    const planets = T => { const p = calmBall(T, 0.7, 0.5); return v([lerp(CX, p[0], 0.2), 560, 330], [lerp(-15, p[0], 0.25), 12, lerp(800, p[2], 0.3)], w(820, 480), w(520, 620)); };
    const flippers = v([CX, w(300, 370), -240], [CX, w(8, 40), w(290, 440)], w(700, 480), w(430, 560)), bank = T => { const p = calmBall(T, 0.3, 0.3); return v([10, 250, 440], [-205, 4, lerp(660, p[2], 0.35)], w(460, 300), w(330, 380)); };
    const upper = T => { const p = calmBall(T, 0.5, 0.4); return v([CX + 20, 640, 260], [lerp(0, p[0], 0.5), 10, lerp(760, p[2], 0.4)], w(860, 500), w(560, 660)); };
    const ringC = T => { const a = -1.15 - (T - 86) * 0.12; return v([-130 + 330 * cos(a), 235, 860 + 330 * sin(a)], [-130, 78, 860], w(420, 280), w(300, 340)); };
    const drain = T => v([CX + 40, 128, -210], [CX, w(36, 60), 190], w(430, 270), w(300, 400)), drain2 = v([CX - 96, 84, -150], [CX + 4, 24, 58], w(270, 175), w(190, 240));
    const capt = v([CX + 130, 96, 330], [CX, 56, 620], w(330, 230), w(240, 300)), capt2 = v([CX - 150, 60, 420], [CX, 58, 610], w(330, 220), w(230, 290)), nine = v([CX, 820, 90], [CX, 0, w(440, 455)], w(840, 520), w(520, 660));
    const hero = T => { const a = -1.2 - (T - 94 - Z) * 0.03; return v([HOLE[0] + 400 * cos(a), 172, HOLE[1] + 400 * sin(a)], [HOLE[0] - w(0, 12), w(58, 112), HOLE[1]], w(520, 330), w(300, 420)); }, last = T => v([HOLE[0] - 90, 360 - 90 * rise(T, 105 + Z, 108 + Z), HOLE[1] - 470], [HOLE[0], 34, HOLE[1]], w(600, 420), w(400, 500));
    const quiet = v([HOLE[0] - 40, 250, HOLE[1] - 420], [HOLE[0], 30, HOLE[1]], w(560, 380), w(380, 460)), midY = SCR.y0 + SH / 2, screen = v([0, midY - 190, 250], [0, midY + 4, SCR.z], w(700, 640), w(760, 800)), screen2 = v([0, midY - 60, 160], [0, midY, SCR.z], w(620, 600), w(700, 730));
    const scoop = v([CX - 40, 150, 380], [130, 8, 700], w(420, 270), w(300, 380)), scoopHi = v([CX + 20, 620, 90], [CX + 60, 0, w(500, 520)], w(780, 480), w(500, 640)), locks = v([CX + 60, 470, 430], [-60, 30, w(880, 900)], w(720, 430), w(460, 560)), fort = v([CX + 30, 230, 190], [CX, 40, 600], w(420, 300), w(300, 400)), all = v([CX, 960, -190], [CX - 4, 0, w(455, 500)], w(1000, 860), w(640, 1110));
    const miniC = T => v([-440 + 14 * sin(T * 0.3), 430, 470], [-474, MY, w(792, 800)], w(520, 370), w(330, 440)), homeC = v([-200, 420, -60], [-240, 40, 420], w(620, 420), w(420, 560)), party = v([0, w(560, 500), -420], [0, w(500, 470), 1080], w(1500, 900), w(880, 1380));
    const LIST = [[0, keyC], [2.8, keyD, 3.2], [7.0, keyE, 1.8], [8.8, over1, 5.6],
      [17, v([90, 150, 40], [-40, 6, 420], w(620, 380), w(400, 500)), 3], [19.4, v([-70, 210, 350], [40, 26, 800], w(640, 400), w(420, 520)), 3.4],
      [23, v([70, 330, -400], [112, 92, -20], w(520, 372), w(330, 420)), 0], [24.6, v([PERCH[0] + 150, 268, -190], add(PERCH, [-4, 12, 0]), w(230, 118), w(128, 160)), 2.6], [29.7, v([PERCH[0] + 60, 270, -240], [LANE - 14, 60, 20], w(280, 180), w(190, 240)), 1.3],
      [31.1, v([LANE - 130, 230, -390], [LANE - 14, 6, -70], w(400, 250), w(270, 340)), 1.4], [33.4, v([LANE - 60, 250, -420], [LANE - 14, 10, -30], w(400, 270), w(300, 370)), 2.4], [FIRE + 0.1, follow, 0.7], [38.2, planets, 1.9],
      [46.7, flippers, 1.4], [50.1, scoop, 0.9], [51.7, screen, 1.7], [54, screen2, 2], [66.6, scoopHi, 1.3], [69.2, flippers, 1.3], [71.15, bank, 0.9], [73.4, upper, 1.2], [77.0, flippers, 1.4], [79.3, locks, 1.4], [84.2, ringC, 1.2], [87.0, miniC, 1.2], [97.6, homeC, 1.4], [99.8, screen, 1.5], [102.5, fort, 1.5], [105.5, all, 1.2], [112.2, drain, 0.7], [113.3, all, 0.9],
      [115.2, flippers, 1.2], [78.3 + Z, capt2, 0.8], [81.9 + Z, nine, 1.6], [91 + Z, hero, 3.6], [100.0 + Z, last, 1.6], [108.0 + Z, quiet, 1.6], [109.6 + Z, screen, 3.2], [SCREEN + 5, screen2, 6], [SCREEN + 18.9, party, 1.8], [SCREEN + 28.2, screen2, 3]];
    return cams[id] = T => dolly(LIST, T);
  }
  const jolt = T => { let s = 0; for (const [t0, , , big] of KNOCKS()) if (T > t0 && T < t0 + 0.6) s += big * 5 * exp(-(T - t0) * 8) * sin((T - t0) * 60); if (T > FIRE) s += 7 * exp(-(T - FIRE) * 7) * sin((T - FIRE) * 70); if (T > CLICK + 1.4) s += 3 * exp(-(T - CLICK - 1.4) * 9) * sin((T - CLICK - 1.4) * 60); return s; };
  function shot(b, c, X, Y, T, o) { const j = jolt(T); for (const q of [b, c]) q.translate(j * 0.4, j); const P = eyeOf(camera(X, Y)(T)); scene(b, c, P, X, Y, T, o); return P; }

  // ================================= Act 1, "Insert key" (40.6 s) =================================
  async function charge({ rotor }) {
    const pic = keyPic(); await Promise.race([pic.ready, new Promise(r => setTimeout(r, 700))]);
    const sc = theatre(), { X, Y, k } = sc, rect = rotor.getBoundingClientRect(), start = { at: [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y], z: rect.width / 240 / k };
    let last, step = 0, more = true;
    await play(sc, ACT2 * 1000, (b, c, t) => {
      last = [b, c]; if (t > 0.05 && (step < PREP.length || more)) { // one thing a frame, and in a hurry after 5 s
        const end = Date.now() + (t > 5 ? 40 : 0); do { if (step < PREP.length) prep(step++); else more = warm(); } while ((step < PREP.length || more) && Date.now() < end);
        if (t > 6) while (step < PREP.length) prep(step++);
      }
      const a = rise(t, 0, 1.3);
      if (t < 1.4) { b.save(); b.globalAlpha = a; full(b, X, Y, '#05061a'); b.restore(); }
      if ((step < PREP.length || more) && t < 6) { waiting(b, c, X, Y, t, start); return; }
      b.globalAlpha = c.globalAlpha = 1; shot(b, c, X, Y, t, { key: start });
    }, undefined, 1.6).finished;
    if (last) keep(...last);
  }
  // While the paintings are being made the key is already on its way, over plain dark.
  function waiting(b, c, X, Y, t, start) {
    const P = eyeOf(camera(X, Y)(t)); b.globalAlpha = 1; b.save(); b.globalAlpha = rise(t, 0, 1.3); full(b, X, Y, fade(b, 0, -Y, 0, Y, '#04051a', '#090b2c', '#050618')); b.restore();
    keyStand(b, c, P, t, start);
  }

  // ================================= Act 2, "Nine to light" (84.4 s) =================================
  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y } = sc, len = ACT3 - ACT2; let first = true, last;
    for (const p of pieces) p.style.visibility = 'hidden';
    const job = play(sc, duration, (b, c, s) => { last = [b, c]; if (first) { first = false; release(); } shot(b, c, X, Y, ACT2 + s * 1000 / duration * len, {}); }, () => { for (const p of pieces) p.style.visibility = ''; });
    let ended = false; return () => { if (ended) return; ended = true; if (last) keep(...last); job.stop(); };
  }

  // ================================= Act 3, "Jackpot" (74.6 s) =================================
  async function land({ robot: bayRobot }) {
    const sc = theatre(), { X, Y, k, place, vector } = sc, drawn = vector(root.SentaiRobot.render(38), -200, -223, 400, 560), done = model.drawing(root.SentaiRobot.render(38, { cradle: false }), 800, 1120), view = viewer(X, Y);
    const bay = () => { const m = bayRobot?.getScreenCTM?.(); return m ? [(m.e + 200 * m.a) / k - X, (m.f + 223 * m.d) / k - Y, m.a / k] : [0, 0, 1]; };
    const F = FINAL, UNIT = RS * DOT, spot = [0, SCR.y0 + SH - (12 + 223 * RS) * DOT, SCR.z], D9 = 1500; let first = true, to;
    await play(sc, (END - ACT3) * 1000, (b, c, s) => {
      const T = ACT3 + s; if (first) { first = false; release(); }
      if (T < F) { place(drawn, 0, 0, 0.001, 0, 0); shot(b, c, X, Y, T, {}); return; }
      // into the screen: the dots line up with the bay, and from the feet up they sharpen into the robot itself
      if (T > F + 9 || !to) { const [mx, my, mk] = bay(); to = { mx, my, f: mk / UNIT * D9 }; }
      const go = rise(T, F, F + 5), sharp = ease(phase(T, F + 4.4, F + 8.6)), out = rise(T, F + 10.6, F + 14.2), swap = rise(T, F + 8.8, F + 9.8);
      for (const q of [b, c]) q.translate(to.mx * go, to.my * go);
      const P = eyeOf(between(camera(X, Y)(T), { at: [spot[0], spot[1], SCR.z - D9], to: spot, f: to.f }, go)); scene(b, c, P, X * 1.2, Y * 1.2, T);
      const at = (x, y) => P.proj([(x - 200) * UNIT, SCR.y0 + SH - (12 + y * RS) * DOT, SCR.z]), A = at(0, 0), B2 = at(400, 560), h = B2[1] - A[1], yl = B2[1] - h * lerp(0.04, 1.14, sharp);
      if (sharp > 0) {
        const m = [(A[0] + B2[0]) / 2, (A[1] + B2[1]) / 2], w = B2[0] - A[0], s2 = P.f / A[2]; b.save(); b.beginPath(); b.rect(-X * 3, yl, X * 6, Y * 6); b.clip();
        poly(b, [at(-68.6, -64.6), at(468.6, -64.6), at(468.6, 581.5), at(-68.6, 581.5)].map(p => p.slice(0, 2)), fade(b, 0, A[1], 0, B2[1], '#0b0d2e', '#12143c', '#080922')); glow(b, m[0], m[1], w * 0.8, '#4050c0', 0.35); b.drawImage(done, A[0], A[1], w, h); b.restore();
        if (sharp < 1) { b.save(); b.globalCompositeOperation = 'lighter'; box(b, A[0] - 40 * s2, yl - 2.2 * s2, w + 80 * s2, 4.4 * s2, fade(b, A[0] - 40 * s2, 0, B2[0] + 40 * s2, 0, rgba(gold, 0), goldH, rgba(gold, 0))); glow(b, m[0], yl, w * 0.5, gold, 0.35); b.restore(); }
      }
      if (swap > 0) { const o = at(200, 223); place(drawn, o[0] + to.mx * go, o[1] + to.my * go, P.f / o[2] * UNIT, 0, swap * (1 - rise(T, F + 13, F + 14.2))); } else place(drawn, 0, 0, 0.001, 0, 0);
      if (out > 0) for (const q of [b, c]) { q.save(); q.globalCompositeOperation = 'destination-out'; full(q, X * 2, Y * 2, rgba(black, out)); q.restore(); }
    }, undefined, 0, F + 10 - ACT3).finished;
    stopTable();
  }

  const flight = { duration: (ACT3 - ACT2) * 1000, wake: false, trail, land };
  themes.kyuranger = {
    models: LITE ? 'light' : 'full', // which set this device got, for the readouts
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; },
    bench: {
      covers: true,
      moments: [10, 20, 30, 50, 70, 90, 110, 120, 140, 150],
      layers: {
        galaxy: [10, 20, 30, 50, 70, 90, 110, 120, 140, 150],
        screen: [50, 54, 60, 100, 110, 120, 140, 150],
        'screen render': [50, 54, 60, 100, 110, 120, 140, 150],
        'screen image': [50, 54, 60, 100, 110, 120, 140, 150],
        'screen glow': [50, 54, 60, 100, 110, 120, 140, 150],
        effects: [30, 50, 70, 90, 110, 120, 140, 150]
      },
      ready: () => { PREP.forEach(f => f()); warm(1e4); }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
