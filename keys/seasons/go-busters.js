// Go-Busters, "Reboot" (Claude, 2026-12-21; replaces "Countdown to Transfer"). Season 33 in the log, part 33 the shin rails,
// a mirrored pair. Axel's plan (2026-12-20): "go-busters is an advanced megaranger as megaranger leaned on older late 90s
// technology this can go modern", so clean glass and light, no pixels and no wireframe grid.
// Act 1: the rails are a hologram in Hyper Space. Act 2: they come through a window layer by layer while the virus attacks.
// Act 3: they turn solid, the virus came through too and beats them to the robot; the rails go on and start it again, and
// it stamps the clean signal down into the streets. Built on canvas.model; docs/DESIGN.md has the story and the timings.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, line, poly, disc, fade, glow, theatre, box, ring, ease, frac, rgba, light, deep, curve, ramp, space, soft, rig, model } = root.SentaiKeyTurnKit.canvas;
  const { aim, depthKey } = space, { bloom } = soft, { track, idle, cycle, sym, blend } = rig;
  const { mat, mats, lamps, block, lathe, ball, tube, plate, loft, join, move, over, texture, details, faces, paint, draw, shadow, spill, slab, crate, puff, billow, figure, robotRig, robotLook, turn, beams, fillLit, vec } = model;
  const { sin, cos, PI, min, max, floor, hypot, abs, pow, round, atan2, sqrt, sign, exp } = Math;
  const { add, sub, dot, cross, norm, mix: mid } = vec, app = vec.app;
  const white = '#ffffff', black = '#000000', sides = [-1, 1];

  const lime = '#9be15d', limeH = '#e2ffc6', ice = '#bfeaff', ink = '#0a1420', vir = '#ff2d4f', virD = '#7a0a1e';
  const BLUE = 0, RED = 1, YEL = 2, team = ['#2f7bea', '#e5322d', '#f6c62e'];   // the key's three marks, left to right
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const lazy = f => { let v; return () => v ||= f(); };
  const full = (c, X, Y, col) => box(c, -X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6, col);
  const SANS = "'Helvetica Neue', 'Segoe UI', Roboto, Arial, sans-serif";
  const text = (c, x, y, str, size, col, { align = 'left', weight = 500 } = {}) => { c.fillStyle = col; c.font = weight + ' ' + size + 'px ' + SANS; c.textAlign = align; c.fillText(str, x, y); };
  const mul = (A, B) => vec.mul(A, B), ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];

  // ---- Cameras. A framing is { at, to, f }; view(X, Y) makes one that shows at least w by h world units round its target. ----
  const viewer = (X, Y) => (at, to, w, h) => ({ at, to, f: hypot(...sub(to, at)) * min(2 * X / w, 2 * Y / h) });
  const between = (a, b, u) => ({ at: mid(a.at, b.at, u), to: mid(a.to, b.to, u), f: lerp(a.f, b.f, u) });
  const lens = (s, near = 3) => aim(s.at, s.to, 0, { f: s.f, near });
  // [[time, framing, seconds to get there], ...]
  function dolly(keys, t) {
    let s = keys[0][1];
    for (const [at, to, over1] of keys.slice(1)) if (t > at) s = between(s, to, rise(t, at, at + over1));
    return s;
  }

  const seen = (P, p, r, X, Y) => { const v = P.view(p); return v[2] > -r && abs(v[0]) < max(0, v[2]) * X / P.f + r * 1.3 && abs(v[1]) < max(0, v[2]) * Y / P.f + r * 1.3; };

  // A stage that skips a frame, not the scene, when something throws (the pixel scale under the first save stays).
  function play(sc, ms, frame, end) {
    let told = false;
    return sc.shoot(ms, (b, c, t) => {
      try { frame(b, c, t); } catch (e) {
        for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); }
        if (!told) { told = true; root.console?.warn?.('Go-Busters: skipped a frame', e); }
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

  // ---- Glass. ----
  // Paint a flat picture w by h (units, y down) on the parallelogram tl, tr, bl of the screen.
  function onto(c, tl, tr, bl, w, h, paintIt) {
    c.save(); c.transform((tr[0] - tl[0]) / w, (tr[1] - tl[1]) / w, (bl[0] - tl[0]) / h, (bl[1] - tl[1]) / h, tl[0], tl[1]);
    paintIt(c, w, h); c.restore();
  }
  // A pane of glass standing in the world: at is its middle, w by h its size, yaw turns it (0 faces -z). col tints it;
  // paintIt draws what is on it. Seen from behind it shows the same thing the right way round, tinted back.
  function pane(c, P, at, w, h, { yaw = 0, pitch = 0, col = ice, back = col, a = 1, body = 0.2, paint: paintIt, paintBack = paintIt } = {}) {
    if (a <= 0.003) return;
    const R = turn(pitch, yaw, 0), u = app(R, [w / 2, 0, 0]), v = app(R, [0, h / 2, 0]), k = (i, j) => P.proj([at[0] + u[0] * i + v[0] * j, at[1] + u[1] * i + v[1] * j, at[2] + u[2] * i + v[2] * j]);
    let q = [k(-1, 1), k(1, 1), k(1, -1), k(-1, -1)];
    if (q.some(p => !p)) return;
    const flip = space.area(q) < 0; if (flip) q = [q[1], q[0], q[3], q[2]];
    if (abs(space.area(q)) < 4) return;
    const cc = flip ? back : col, s = P.f / q[0][2], mixq = (A, B, e) => [lerp(A[0], B[0], e), lerp(A[1], B[1], e)];
    c.save(); c.globalAlpha *= a;
    poly(c, q, fade(c, ...q[0].slice(0, 2), ...q[2].slice(0, 2), rgba(light(cc, 0.35), body * 1.5), rgba(cc, body), rgba(cc, body * 1.7)));
    if (paintIt) onto(c, q[0], q[1], q[3], w, h, flip ? paintBack : paintIt);
    poly(c, [mixq(q[0], q[1], 0.06), mixq(q[0], q[1], 0.34), mixq(q[3], q[2], 0.1), mixq(q[0], q[3], 0.86)], rgba(white, 0.09));
    const off = 1.6 * s, e = flip ? -off : off; // the edge of the glass, thick enough to catch light
    poly(c, [q[1], [q[1][0] + e, q[1][1] + off * 0.6], [q[2][0] + e, q[2][1] + off * 0.6], q[2]], rgba(light(cc, 0.3), 0.55)); poly(c, [q[3], q[2], [q[2][0] + e, q[2][1] + off * 0.6], [q[3][0] + e, q[3][1] + off * 0.6]], rgba(deep(cc, 0.1), 0.5));
    line(c, [q[3], q[0], q[1], q[2]].map(p => [p[0], p[1]]), rgba(light(cc, 0.6), 0.85), max(1, 0.7 * s)); line(c, [q[2], q[3]].map(p => [p[0], p[1]]), rgba(light(cc, 0.3), 0.6), max(0.8, 0.5 * s));
    c.restore();
  }
  // A box of light with a body to it: faces filled brighter toward the top, and only the edges that face us drawn.
  // o: { at, R, col, a, edge (0-1), low (how solid its foot is) }. b is [x0, x1, y0, y1, z0, z1].
  function lightBox(c, P, [x0, x1, y0, y1, z0, z1], { at = [0, 0, 0], R = ID, col = ice, a = 1, edge = 1, low = 0.25, top = 1 } = {}) {
    const V = []; for (let i = 0; i < 8; i++) { const p = app(R, [i & 1 ? x1 : x0, i & 4 ? y1 : y0, i & 2 ? z1 : z0]); V.push(P.view([p[0] + at[0], p[1] + at[1], p[2] + at[2]])); }
    if (V.some(v => v[2] <= P.near)) return;
    const S = V.map(P.screen), F = [[0, 1, 5, 4], [3, 2, 6, 7], [2, 0, 4, 6], [1, 3, 7, 5], [4, 5, 7, 6], [2, 3, 1, 0]];
    for (const [i, f] of F.entries()) {
      const q = f.map(j => S[j]), A = space.area(q);
      if (A >= -0.4) continue;
      const k = [1, 0.8, 0.62, 0.78, 1.3, 0.9][i];
      poly(c, q, i < 4 ? space.vfade(c, q, rgba(col, a * low * k), rgba(col, a * 0.5 * k * (low + 1) / 2), rgba(light(col, 0.4), a * 0.8 * k)) : rgba(light(col, 0.55), a * 0.75 * top));
      if (edge > 0) { c.beginPath(); for (const p of q) c.lineTo(p[0], p[1]); c.closePath(); c.lineWidth = max(0.8, 0.5 * P.f / V[0][2]); c.strokeStyle = rgba(light(col, 0.75), min(1, a * edge * (i === 4 ? 1 : 0.6))); c.stroke(); }
    }
  }
  const warnSign = (c, x, y, r, col) => { c.beginPath(); for (let i = 0; i < 3; i++) { const a = -PI / 2 + i * tau / 3; c.lineTo(x + cos(a) * r, y + sin(a) * r * 0.94); } c.closePath(); c.lineJoin = 'round'; c.lineWidth = r * 0.2; c.strokeStyle = c.fillStyle = col; c.stroke(); c.fill(); c.fillStyle = virD; c.fillRect(x - r * 0.09, y - r * 0.44, r * 0.18, r * 0.56); c.beginPath(); c.arc(x, y + r * 0.3, r * 0.115, 0, tau); c.fill(); };
  const tickSign = (c, x, y, r, col) => { c.beginPath(); c.arc(x, y, r, 0, tau); c.lineWidth = r * 0.14; c.strokeStyle = col; c.stroke(); line(c, [[x - r * 0.45, y + r * 0.02], [x - r * 0.1, y + r * 0.38], [x + r * 0.5, y - r * 0.36]], col, r * 0.18); };

  // ---- The shin rails: one set is two bars, in the robot's own units round its own middle (34, 80, -14 on the left shin). ----
  const steelM = mats.metal('#c2c7c9', { metal: 0.55 }), darkM = mats.plastic('#1b2027'), midM = mats.metal('#7f888e', { metal: 0.5 });
  const HOME = [34, 80, -14], BARS = sides.map(s => s * 13);
  const railSet = lazy(() => join(...BARS.map(x => move(join(block(6, 58, 8, 'metal', { bevel: 1.5, y: -29 }), over(move(block(1.7, 49, 1, 'strip', { bevel: 0.3, y: -24.5 }), { at: [-1, 0, -4.2] }), 2),
    ...[-26.6, 26.6].map(y => over(move(lathe([[0, 0], [1.1, 0], [1.1, 0.7], [0, 0.9]], 8, 'bolt'), { at: [1.7, y, -4], turn: [-PI / 2, 0, 0] }), 2)), ...[-19, 19].map(y => move(block(4, 7, 7, darkM, { bevel: 1, y: -3.5 }), { at: [0, y, 6.4] }))), { at: [x, 0, 0] }))));
  const railLook = (on = 0, solid = 1) => ({ metal: solid >= 1 ? steelM : mat('#a9e4ff', { alpha: 0.3, emit: 0.55, spec: 1.2, gloss: 60, rim: 1.4 }), bolt: midM, strip: mat(tint('#fff4da', lime, on), { emit: 0.15 + 0.85 * on, spec: 0.3 }) });
  // One layer of a set: slice i of n, as light.
  const sliceBoxes = (i, n) => BARS.map(x => [x - 3, x + 3, -29 + 58 * i / n, -29 + 58 * (i + 0.94) / n, -4, 4]);

  // ---- The Vaglass virus: a phage. A shell of black glass plates round something red, one eye, a ribbed tail with a needle,
  // six long legs that find their own footing. Units: the shell is about 50 tall; its middle is the origin; it looks to -z. ----
  const shellM = mat('#241019', { spec: 1.6, gloss: 60, metal: 0.55, rim: 1.1 }), jointM = mat('#3a0d18', { spec: 1, gloss: 40, metal: 0.3, rim: 1 }), coreM = mats.glow('#ff2a4a'), hotM = mats.glow('#ff8a7a');
  const outward = (V, v, o) => { let n = [0, 0, 0]; v.forEach((i, k) => { const a = V[i], b = V[v[(k + 1) % v.length]]; n = add(n, cross(a, b), -1); }); n = norm(n); return dot(n, o) < 0 ? { v: [...v].reverse(), n: n.map(x => -x) } : { v, n }; };
  const phageBody = lazy(() => {
    const g = (1 + sqrt(5)) / 2, I = []; for (const a of sides) for (const b of sides) I.push([0, a, b * g], [a, b * g, 0], [b * g, 0, a]);
    const ico = I.map(v => norm(v)).map(([x, y, z]) => { const a = 0.553; return [x, y * cos(a) - z * sin(a), y * sin(a) + z * cos(a)]; }), V = [], F = [], K = [21, 27, 21]; // turned so a corner points up
    for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) {
      const T = [ico[i], ico[j], ico[k]], e = (a, b) => hypot(...sub(a, b)) < 1.1;
      if (!e(T[0], T[1]) || !e(T[1], T[2]) || !e(T[0], T[2])) continue;
      const m = norm(T.reduce((a, b) => add(a, b), [0, 0, 0])), o = V.length;
      if (m[2] < -0.86) continue; // the eye sits here
      for (const [r, q] of [[1.04, 0.86], [0.84, 0.84]]) for (const p of T) { const w = mid(m.map(x => x * 0.79), p, q); V.push(w.map((x, d) => x * r * K[d])); }
      F.push({ ...outward(V, [o, o + 1, o + 2], m), m: shellM });
      for (let s = 0; s < 3; s++) { const a = o + s, b = o + (s + 1) % 3, out = sub(mid(V[a], V[b], 0.5), m.map((x, d) => x * K[d] * 0.8)); F.push({ ...outward(V, [a, b, b + 3, a + 3], out), m: shellM }); }
    }
    const rib = []; for (let i = 0; i < 7; i++) rib.push([7.4 - i * 0.35, -30 - i * 5], [5.2 - i * 0.3, -32.4 - i * 5]);
    const eye = join(lathe([[14, 0], [15, 2], [12.6, 5.4], [10.6, 5], [10, 1]], 20, shellM), move(ball(10.4, 'iris', 16, 8), { scale: [1, 0.42, 1], at: [0, 0.8, 0] }), over(move(block(2.6, 1.6, 12, 'slit', { bevel: 0.7 }), { at: [0, 4.4, 0] }), 4));
    return join({ V, F }, ball(15.6, 'core', 12, 8), move(eye, { at: [0, 2, -15.4], turn: [-PI / 2, 0, 0] }), lathe([[0, -31], [9, -31], [10.4, -28.6], [9, -25.6], [5, -23]].reverse(), 14, shellM), lathe(rib.reverse(), 12, jointM), lathe([[0, -68], [8.4, -67], [9.4, -64], [6, -61]], 6, shellM, { hard: true }), tube([[0, -62, 0], [0, -76, 0], [0, -90, 0]], u => 2 * (1 - u) + 0.2, 8, 'core'));
  });
  const FEM = 62, TIB = 92;
  const legUp = lazy(() => join(tube([[0, 0, 0], [0, FEM * 0.5, 0], [0, FEM, 0]], u => 3.6 - 1.2 * u, 8, shellM), move(tube([[0, 6, 0], [0, FEM - 6, 0]], 0.9, 5, 'core'), { at: [0, 0, -3] }), move(ball(4.4, jointM, 10, 6), { at: [0, FEM, 0] })));
  const legLow = lazy(() => join(tube([[0, 0, 0], [0, TIB * 0.35, 0], [0, TIB * 0.8, 0], [0, TIB, 0]], u => 3 * (1 - u) + 0.35, 8, shellM), move(ball(2.4, 'core', 8, 5), { at: [0, 0.5, 0] })));
  const along = (d, side) => { const y = norm(d), z = norm(cross(side, y)), x = cross(y, z); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; };
  const HIP = i => i * tau / 6 + tau / 12;
  // Its faces for a paint() list. w: { at, R (its up is R's y), s, feet: six world points, a, legs: how many are still on }.
  function phage(c, P, w, L, o = {}) {
    const { at, R = ID, s = 1, feet } = w, B = beams(L, P.pos), glass = o.glass || 0, clear = mat('#d8f6ff', { alpha: 0.42, spec: 1.5, gloss: 70, rim: 1.4, emit: 0.25 });
    const look = { core: glass ? mat(tint('#ff2a4a', '#dfffe0', glass), { emit: 1, alpha: 1 - 0.6 * glass }) : coreM, iris: glass ? clear : mats.glow(tint('#ff2a4a', '#ff6a5a', 0.4)), slit: glass ? clear : mats.glow('#1a0208') };
    const over1 = glass > 0.5 ? M => ({ V: M.V, F: M.F.map(f => typeof f.m === 'string' ? f : { ...f, m: clear }) }) : M => M;
    const out = faces(c, P, over1(phageBody()), { at, R, scale: s }, L, { look, beams: B, alpha: w.a ?? 1 });
    for (let i = 0; i < 6; i++) {
      if (!feet[i]) continue;
      const a = HIP(i), hip = add(at, app(R, [cos(a) * 9, -28, sin(a) * 9]), s), d = sub(feet[i], hip), far = hypot(...d) || 1, l1 = FEM * s, l2 = TIB * s, r = clamp(far, abs(l1 - l2) * 1.02, (l1 + l2) * 0.998), n = d.map(x => x / far);
      const pole = app(R, [cos(a) * 0.45, 1, sin(a) * 0.45]), k = (l1 * l1 + r * r - l2 * l2) / (2 * r), h = sqrt(max(0, l1 * l1 - k * k)), pp = norm(add(pole, n, -dot(pole, n)));
      const knee = add(add(hip, n, k), pp, h), foot = add(hip, n, r), side = norm(cross(n, pp));
      out.push(...faces(c, P, over1(legUp()), { at: hip, R: along(sub(knee, hip), side), scale: s }, L, { look, beams: B, alpha: w.a ?? 1 }), ...faces(c, P, over1(legLow()), { at: knee, R: along(sub(foot, knee), side), scale: s }, L, { look, beams: B, alpha: w.a ?? 1 }));
    }
    return out;
  }
  // Six feet on the surface under it (R's x-z plane, down of it by drop): standing, or in a gallop at phase ph with stride st along -z.
  function footing(at, R, s, { drop = 62, spread = 74, ph = 0, st = 0, lift = 22 } = {}) {
    return [0, 1, 2, 3, 4, 5].map(i => {
      const a = HIP(i), u = frac(ph + (i % 2) * 0.5 + i * 0.03), on = u < 0.55, k = on ? u / 0.55 : 1 - (u - 0.55) / 0.45, y = on || !st ? 0 : sin((u - 0.55) / 0.45 * PI) * lift;
      return add(at, app(R, [cos(a) * spread, -drop + y, sin(a) * spread + (st ? (k - 0.5) * st : 0)]), s);
    });
  }
  // The light its eye and core give off.
  const phageGlow = (c, P, w, a = 1) => { const e = P.proj(add(w.at, app(w.R || ID, [0, 2, -22]), w.s)); if (e) { const r = P.f / e[2] * w.s; glow(c, e[0], e[1], 62 * r, vir, 0.55 * a); glow(c, e[0], e[1], 22 * r, '#ffb0a0', 0.6 * a); } };

  // ---- The three, in their work suits' colours, and their partners. ----
  const heads = [
    join(move(block(25, 5, 6, 'suit', { bevel: 2 }), { at: [0, 17.4, -11.4], turn: [0.1, 0, 0] }), ...sides.map(s => move(block(3, 8, 9, 'dark', { bevel: 1.2 }), { at: [s * 12.6, 8, -1] }))),
    join(...sides.map(s => move(plate([[0, 0], [4, 1], [13, 11], [4, 7]].map(([x, y]) => [x * s, y]), 2.4, 'trim', { bevel: 0.7 }), { at: [s * 9, 19, -3], turn: [0, s * -0.6, 0] }))),
    join(...sides.map(s => move(loft([{ y: 0, rx: 3.4, rz: 2 }, { y: 9, rx: 3.8, rz: 1.8 }, { y: 18, rx: 2.4, rz: 1.2, z: 2 }, { y: 21, rx: 0.4, rz: 0.4, z: 3 }]).mesh(9, 5, 'suit'), { at: [s * 6, 23, 1], turn: [0.35, 0, s * -0.16] }))) ];
  const lapel = join(move(plate([[-4.6, 2], [4.6, 2], [6.4, 37], [-6.4, 37]], 2.4, 'dark', { bevel: 0.8 }), { at: [0, 0, -13] }), ...sides.map(s => move(block(1.3, 33, 1.6, 'trim', { bevel: 0.4 }), { at: [s * 6.7, 3, -12.6] })), over(move(lathe([[0, 0], [2.6, 0], [2.2, 1.4], [0, 1.6]], 12, 'accent'), { at: [-11.5, 28, -11], turn: [-PI / 2, 0, 0] }), 3));
  const braceM = join(move(block(10.4, 13, 7, 'trim', { bevel: 2, y: -6.5 }), { at: [0, -18, -4.6] }), over(move(lathe([[0, 0], [3.6, 0], [3.2, 1.6], [0, 2]], 14, 'lens'), { at: [0, -17, -8], turn: [-PI / 2, 0, 0] }), 3));
  const busters = team.map((suit, i) => figure('ranger', { look: { suit, trim: '#dfe5ea', dark: '#14171d', visor: '#0c1220', glove: '#15181f', boot: '#15181f', mouth: '#c9ced8', accent: lime, buckle: '#aeb6be', lens: mats.glow(lime) }, drop: ['vee', 'badge', 'crest'], add: { head: heads[i], chest: lapel, foreL: braceM }, build: i === BLUE ? 1.12 : i === YEL ? 0.92 : 1 }));
  const partners = [ // a gorilla, a cheetah with handlebars for ears, a rabbit
    ['#2f63b8', '#20262e', 1.2, join(move(block(27, 6, 8, 'suit', { bevel: 2 }), { at: [0, 17, -9] }), ...sides.map(s => move(ball(5, 'suit', 10, 6), { at: [s * 13, 13, 2] })))],
    ['#2a2e36', '#e5322d', 0.95, join(tube([[-24, 20, 6], [-15, 27, -2], [0, 23, -8], [15, 27, -2], [24, 20, 6]], 1.9, 8, 'trim'), ...sides.map(s => move(tube([[0, 0, 0], [s * 8, -3, 4]], 2.8, 8, 'dark'), { at: [s * 22, 21.4, 4.6] })))],
    ['#f2c53a', '#e9edf0', 0.88, join(...sides.map(s => move(loft([{ y: 0, rx: 3.6, rz: 2.4 }, { y: 14, rx: 4.6, rz: 2.4 }, { y: 28, rx: 2.8, rz: 1.6 }, { y: 32, rx: 0.4, rz: 0.4 }]).mesh(9, 5, 'suit'), { at: [s * 7, 21, 0], turn: [0, 0, s * -0.2] })))]
  ].map(([suit, trim, build, add1]) => figure('mecha', { look: { suit, trim, dark: '#1a1e25', accent: lime, visor: '#0b111c', eye: lime }, drop: ['crest', 'pack'], add: { head: add1 }, build, tall: 0.86 }));

  // ---- The city, once for all three acts: real in Act 3, and its lost copy, in glass, in Hyper Space in Act 1. ----
  // An avenue runs along z at x = 0 to a square round the origin, where the robot stands facing -z.
  const CELL = 300, CITY = [];
  for (let gx = -9; gx <= 9; gx++) for (let gz = -15; gz <= 17; gz++) {
    const cx = gx * CELL + (noise(gx * 31 + gz) - 0.5) * 14, cz = gz * CELL + (noise(gx * 17 + gz * 5) - 0.5) * 14;
    if (gx === 0 || hypot(cx, cz) < 540) continue;
    const k = noise(gx * 7.1 + gz * 13.3), near = abs(gx) === 1, hw = 92 + 18 * noise(gx * 3 + gz * 11), hd = 92 + 18 * noise(gx * 13 + gz * 3), h = near ? 250 + 330 * k : 170 + 430 * k * k + 160 * noise(gx + gz * 3), seed = gx * 97 + gz * 13 + 500;
    CITY.push({ x0: cx - hw, x1: cx + hw, z0: cz - hd, z1: cz + hd, y1: h, h, cx, cz, gx, gz, seed, r: hypot(hw, hd, h / 2), far0: hypot(cx, cz) });
  }

  // ---- Hyper Space: the same city as light, one copy standing and one hanging, with the deep between them. ----
  const ROOF = 1500;
  function deepBack(c, X, Y, P, red = 0) {
    const hz = clamp(P.horizon, -Y, Y);
    full(c, X, Y, fade(c, 0, -Y * 1.3, 0, Y * 1.3, '#04101e', tint('#0b2c44', '#2a0f22', red), '#04101e'));
    box(c, -X * 1.8, hz - 330, X * 3.6, 660, fade(c, 0, hz - 330, 0, hz + 330, rgba('#58c8e8', 0), rgba(tint('#58c8e8', vir, red * 0.8), 0.34), rgba('#58c8e8', 0)));
  }
  // Its towers. The light is in the gap between the two cities, so every tower is bright at its tip and lost at its foot.
  // redAt(b) 0-1 says how far the virus has taken one.
  function lostCity(items, c, P, X, Y, { redAt = () => 0, far = 4600, skip, lite } = {}) {
    for (const b of CITY) {
      if (skip?.(b)) continue;
      const h = min(560, b.h * 0.92 + 40), red = redAt(b);
      for (const up of [1, -1]) {
        const v = P.view([b.cx, up > 0 ? h / 2 : ROOF - h / 2, b.cz]);
        if (!space.inView(P, v, b.r, X, Y, far)) continue;
        const d = hypot(...v), fog = 1 - pow(clamp((d - 300) / (far - 300), 0, 1), 0.8);
        if (fog <= 0.02) continue;
        items.push({ d, draw: () => lostTower(c, P, b, up, h, d, fog, red, lite) });
      }
    }
  }
  function lostTower(c, P, b, up, h, d, fog, red, lite) {
    const near1 = clamp(d / 900, 0.25, 1), Yv = v => up > 0 ? v : ROOF - v, air = tint('#0d3148', '#26101f', red), tone = (col, k = 1) => tint(air, col, fog * k), tip = tint('#8fdcf6', '#ff5a74', red), body = tint('#1d6286', '#8a1732', red), foot = tint('#04121f', '#0d0510', red);
    const V = (x, y, z) => P.view([x, Yv(y), z]), walls = [[b.x0, b.z0, b.x1, b.z0, 1], [b.x1, b.z1, b.x0, b.z1, 0.7], [b.x0, b.z1, b.x0, b.z0, 0.62], [b.x1, b.z0, b.x1, b.z1, 0.8]];
    for (const [xa, za, xb, zb, k] of walls) {
      const v = space.clipNear(up > 0 ? [V(xa, 0, za), V(xb, 0, zb), V(xb, h, zb), V(xa, h, za)] : [V(xb, 0, zb), V(xa, 0, za), V(xa, h, za), V(xb, h, zb)], P.near);
      if (v.length < 3) continue;
      const q = v.map(P.screen), A = space.area(q);
      if (A > -3) continue;
      const whole = v.length === 4, [p0, p1, p2, p3] = q, lo = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2], hi = whole ? [(p2[0] + p3[0]) / 2, (p2[1] + p3[1]) / 2] : [lo[0], lo[1] - up * 200];
      poly(c, q, whole ? fade(c, ...lo, ...hi, tone(foot, k), tone(deep(body, 0.35 * (1.6 - k)), k), tone(tint(body, tip, 0.1 + 0.28 * k * near1), k)) : tone(deep(body, 0.5), k));
      if (!whole || d > (lite ? 1300 : 3000)) continue;
      const at = (u, w) => [lerp(lerp(p0[0], p1[0], u), lerp(p3[0], p2[0], u), w), lerp(lerp(p0[1], p1[1], u), lerp(p3[1], p2[1], u), w)], px = hypot(p1[0] - p0[0], p1[1] - p0[1]), s = P.f / d;
      if (d < 2200 && px > 24) { // what it remembers: rows of lit data behind the glass
        const n = 9; c.beginPath();
        for (let i = 2; i < n; i++) { const m = noise(b.seed + i * 5 + k * 9); if (m < 0.35) continue; const u0 = 0.1 + 0.3 * noise(b.seed + i), u1 = min(0.92, u0 + 0.2 + 0.5 * m), w = (i + 0.2) / n, e = 0.022; for (const [i1, z] of [at(u0, w), at(u1, w), at(u1, w + e), at(u0, w + e)].entries()) i1 ? c.lineTo(...z) : c.moveTo(...z); }
        c.fillStyle = rgba(light(tip, 0.4), 0.55 * fog * k); c.fill();
        poly(c, [at(0.06, 1), at(0.3, 1), at(0.12, 0.35), at(0.02, 0.35)], rgba(white, 0.1 * fog));
        if (d < 1500) { c.beginPath(); for (let i = 1; i < 7; i++) { c.moveTo(...at(i / 7, 0.12)); c.lineTo(...at(i / 7, 1)); } c.strokeStyle = rgba(tip, 0.16); c.lineWidth = clamp(1.2 * s, 0.6, 2.4); c.stroke(); }
      }
      line(c, [p0, p3, p2, p1], rgba(light(tip, 0.45), 0.75 * fog * k), clamp(1.5 * s, 0.7, 3.4));
    }
    const T = space.clipNear([[b.x0, b.z0], [b.x1, b.z0], [b.x1, b.z1], [b.x0, b.z1]][up > 0 ? 'slice' : 'reverse']().map(([x, z]) => V(x, h, z)), P.near);
    if (T.length > 2) { const q = T.map(P.screen); if (space.area(q) < -2) poly(c, q, space.vfade(c, q, tone(tint(body, tip, 0.35 + 0.5 * near1)), tone(tint(body, tip, 0.2 + 0.4 * near1))), rgba(white, 0.85 * fog), clamp(1.6 * P.f / d, 0.7, 3)); }
  }
  const motes = (c, P, t, n, box1, col, size, a = 1, drift = [0, 8, 0]) => { for (let i = 0; i < n; i++) { const [x0, x1, y0, y1, z0, z1] = box1, w = (v, lo, hi) => lo + ((v % (hi - lo)) + hi - lo) % (hi - lo), k = 0.5 + noise(i + 7), p = P.proj([w(noise(i) * 9999 + t * drift[0] * k, x0, x1), w(noise(i + 0.3) * 9999 + t * drift[1] * k, y0, y1), w(noise(i + 0.6) * 9999 + t * drift[2] * k, z0, z1)]); if (p) disc(c, p[0], p[1], clamp(size * k * P.f / p[2], 0.4, 7), rgba(col, a * (0.25 + 0.6 * noise(i + 3)))); } };

  // The rails as a hologram as tall as a tower: a stack of layers round a lit core. at is the middle of the set; s its size.
  // open 0-1 draws the layers apart; from takes them away from the foot up (0 all there, 1 all gone).
  const LAYERS = 14;
  function holoSet(c, P, at, s, yaw, t, { open = 0, a = 1, from = 0, col = '#9fe6ff' } = {}) {
    const R = turn(0, yaw, 0), items = [], gone = from * LAYERS, spread1 = 1 + 0.42 * open;
    const put = (b, o, off, bias = 0) => { const p = add(at, app(R, off), s); items.push({ d: depthKey(P, p) - bias, draw: () => lightBox(c, P, b.map(v => v * s), { at: p, R, ...o }) }); };
    for (const x of BARS) {
      if (gone < LAYERS) put([-0.9, 0.9, -29 * spread1 + 58 * spread1 * gone / LAYERS, 29 * spread1, -0.9, 0.9], { col: lime, a: 0.95 * a, low: 1, edge: 0 }, [x, 0, 0], -8);
      for (let i = floor(gone); i < LAYERS; i++) {
        const y = (-29 + 58 * (i + 0.5) / LAYERS) * spread1, w = 0.5 + 0.5 * sin(t * 1.1 - i * 0.5), k = i === floor(gone) ? 1 - frac(gone) : 1, out = 2.6 * open * (i % 2 ? 1 : -1);
        put([-3, 3, -1.9, 1.9, -4, 4], { col, a: (0.52 + 0.22 * w) * a * k, low: 0.7, edge: 1.1 }, [x + out * 0.4, y, out]);
        put([-1.8, -0.2, -2.05, 2.05, -4.6, -4], { col: '#fff4da', a: 0.95 * a * k, low: 0.9, edge: 0 }, [x + out * 0.4, y, out], 30);
      }
    }
    return items;
  }

  // The target lock from the key's own face: a ring, four hairs and four corners. u: 0 wide open, 1 closed on r.
  function lock(c, x, y, r, u, a, col = lime, t = 0) {
    if (a <= 0) return;
    const k = lerp(1.9, 1, u); c.save(); c.globalAlpha *= a; c.translate(x, y); c.lineCap = 'butt';
    ring(c, 0, 0, r * k * 0.74, rgba(white, 0.5), r * 0.012);
    for (let i = 0; i < 4; i++) { const q = i * PI / 2 + (1 - u) * 1.2 + t * 0.12, e = i * PI / 2; c.beginPath(); c.arc(0, 0, r * k * 0.74, q + 0.2, q + 1.0); c.lineWidth = r * 0.05; c.strokeStyle = col; c.stroke(); line(c, [[cos(e) * r * k * 0.56, sin(e) * r * k * 0.56], [cos(e) * r * k * 0.9, sin(e) * r * k * 0.9]], col, r * 0.028); }
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const e = r * k * 1.02, l = r * 0.26; line(c, [[i * e, j * (e - l)], [i * e, j * e], [i * (e - l), j * e]], col, r * 0.05); }
    c.restore();
  }
  // A tag on a hair line from a point: a small sheet of glass with a name and a line under it.
  function tag(c, x, y, dx, dy, name, sub1, u, { col = ice, size = 30, w = 330 } = {}) {
    if (u <= 0) return;
    const ex = x + dx * ease(min(1, u * 2)), ey = y + dy * ease(min(1, u * 2)), a = clamp(u * 2 - 1, 0, 1), left = dx < 0, x0 = left ? ex - w : ex, h = sub1 ? size * 2.7 : size * 1.75;
    disc(c, x, y, 5, col); line(c, [[x, y], [ex, ey]], rgba(col, 0.9), 2);
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; box(c, x0, ey - h / 2, w, h, fade(c, x0, ey - h / 2, x0 + w, ey + h / 2, rgba(light(col, 0.3), 0.3), rgba('#0a1c2a', 0.62))); line(c, [[left ? x0 + w : x0, ey - h / 2], [left ? x0 + w : x0, ey + h / 2]], col, 5);
    text(c, x0 + 20, ey - h / 2 + size * 1.2, name, size, white, { weight: 600 }); if (sub1) text(c, x0 + 20, ey - h / 2 + size * 2.18, sub1, size * 0.72, light(col, 0.4)); c.restore();
  }

  // ---- Act 1, "Signal found" (46 s). ----
  const SET1 = 7.2, BIG = [[-190, 640, 0], [190, 640, 0]];           // where the two sets stand in the lost copy, and how large
  const keyDock = (X, Y) => ({ at: X > Y ? [-X + 150, Y - 215] : [0, Y - 250], z: X > Y ? 0.58 : 0.66 });
  function lostScene(b, c, P, X, Y, t, { red = 0, redZ = 1e9, open = 0, from = 0, a = 1, virus } = {}) {
    deepBack(b, X, Y, P, red);
    const items = [], L = lamps({ sky: '#5fb4d8', ground: '#1a3a50', amb: 0.8, rim: '#ff8a9a', sun: { dir: [-0.3, 0.4, -1], col: '#bfeaff', power: 0.5 }, points: [{ at: [0, 640, 60], col: '#a9ecff', power: 0.8, reach: 500 }] });
    lostCity(items, b, P, X, Y, { redAt: q => clamp((q.cz - redZ) / 260 + 0.3 * noise(q.seed), 0, 1), skip: q => abs(q.gx) === 1 && q.gz > -5 && q.gz < 2 });
    for (const [i, at] of BIG.entries()) items.push(...holoSet(b, P, at, SET1, 0.35 * sin(t * 0.17 + 0.6) + i * 0.02, t, { open, from, a }));
    if (virus) { const f = phage(b, P, virus, L); items.push(...f.map(q => ({ ...q, d: q.d }))); }
    for (const at of BIG) { const p = P.proj(at); if (p) glow(b, p[0], p[1], 420 * P.f / p[2], '#7fdcff', 0.34 * a * (1 - from * 0.6)); }
    motes(b, P, t, 130, [-900, 900, 0, ROOF, P.pos[2] - 100, P.pos[2] + 1900], '#dff6ff', 2.6, 0.7);
    paint(items);
    if (virus) phageGlow(c, P, virus);
  }
  async function charge({ rotor }) {
    const sc = theatre(), { X, Y, k, place, vector } = sc, view = viewer(X, Y), rect = rotor.getBoundingClientRect(), wide = X > Y;
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y], k0 = rect.width / 240 / k, key = vector(root.SentaiKeys.renderKey('go-busters', 'after'), -120, -106, 240, 545);
    const dock = keyDock(X, Y), cen = [0, wide ? -10 : -120], IRIS = 7.2, FOUND = 24.4, SEEN = 29.4, GO = 38.2;
    const f0 = view([0, 760, -3300], [0, 700, 0], 1400, 1400), f1 = view([-260, 800, -1650], [0, 680, 0], 1200, 1150), f2 = view([330, 610, -1150], [0, 640, 0], 760, 720), f3 = view([60, 500, -1050], [0, 690, 500], 1000, 1120), f4 = view([0, 610, -820], [0, 620, 0], 680, 700);
    let last;
    await play(sc, 46000, (b, c, t) => {
      last = [b, c];
      const show = rise(t, 0, 1.4), go = rise(t, 1.0, 3.6), hub = [lerp(start[0], cen[0], go), lerp(start[1], cen[1], go)], down = rise(t, 9.2, 12.2), press = rise(t, GO - 0.6, GO), spin = rise(t, 4.0, 5.2), spin2 = rise(t, GO, GO + 1.1);
      const kp = [lerp(hub[0], dock.at[0], down), lerp(hub[1], dock.at[1], down) + 26 * press], kz = lerp(lerp(k0, wide ? 1.0 : 1.35, go), dock.z, down);
      b.globalAlpha = c.globalAlpha = show;
      // a dark room of glass; the lock on the key's face leaves the key, grows, and is the way in
      full(b, X, Y, fade(b, 0, -Y, 0, Y, '#0e1a26', '#16293a', '#0a131c')); glow(b, hub[0], hub[1], 620, '#3f7fa0', 0.5 * go); for (let i = 0; i < 26; i++) { const x = (noise(i + 4) - 0.5) * X * 2.3 + 16 * sin(t * 0.2 + i), y = (noise(i + 9) - 0.5) * Y * 2.1, r = 18 + 62 * noise(i + 2); disc(b, x, y, r, rgba([ice, lime, '#5fa8d8'][i % 3], 0.05 + 0.06 * noise(i + 5))); ring(b, x, y, r, rgba(white, 0.06), 1.5); }
      if (t < IRIS + 3) for (let i = 0; i < 4; i++) { const u = rise(t, 1.2 + i * 0.5, 3.6 + i * 0.5) * (1 - rise(t, IRIS + 0.4, IRIS + 2)), s = i % 2 ? 1 : -1, w = wide ? 300 : 230, h = wide ? 380 : 420, px = hub[0] + s * (wide ? 430 + 250 * (i > 1) : 370 - 40 * (i > 1)) , py = hub[1] + (i > 1 ? 330 : -120) * (wide ? 0.3 : 1.35); if (u > 0) { b.save(); b.globalAlpha *= 0.75 * u; box(b, px - w / 2, py - h / 2 + 60 * (1 - u), w, h, fade(b, px - w / 2, py - h / 2, px + w / 2, py + h / 2, rgba(white, 0.16), rgba(ice, 0.05))); line(b, [[px - w / 2, py + h / 2 + 60 * (1 - u)], [px - w / 2, py - h / 2 + 60 * (1 - u)], [px + w / 2, py - h / 2 + 60 * (1 - u)]], rgba(white, 0.5), 2); for (let j = 0; j < 5; j++) box(b, px - w / 2 + 24, py - h / 2 + 40 + j * 42 + 60 * (1 - u), (w - 48) * (0.35 + 0.6 * noise(i * 7 + j)) * rise(t, 2 + j * 0.3, 3.2 + j * 0.3), 8, rgba(j === 1 ? lime : white, 0.4)); b.restore(); } }
      const irisR = 60 * rise(t, 5.4, IRIS) + pow(rise(t, IRIS, IRIS + 3), 1.6) * hypot(X, Y) * 1.25;
      if (irisR > 1) {
        const P = lens(dolly([[0, f0], [IRIS, f1, 9], [16.4, f2, 6.5], [SEEN - 0.6, f3, 3.4], [GO - 1.4, f4, 3]], t), 8), open = gate(t, 18, 21.4, 25.6, 28), wake = rise(t, SEEN, SEEN + 6);
        const climb = rise(t, SEEN + 1.2, SEEN + 4.4), leap = phase(t, GO + 3.4, GO + 6.4), away = rise(t, GO + 1.6, GO + 6.4);
        // the virus: up over a tower at the far end of the avenue, a long look, then it comes down the towers toward the light
        const at0 = [0, lerp(260, 690, climb), 760], near = [0, 800, 210], u = ease(leap), at = add(mid(at0, near, u), [0, 260 * sin(u * PI), 0]), R = turn(-0.28 * climb + 0.5 * u, 0.12 * sin(t * 0.5) - 0.1, 0.08 * sin(t * 0.7)), s = 3.5;
        const feet = footing(at, R, s, { spread: 82 - 26 * u, drop: 58 + 20 * u, ph: t * 0.4, st: climb < 1 ? 30 : 0 }), hold = 1 - u; feet.forEach((f, i) => { const g = cos(HIP(i)); feet[i] = mid(f, [abs(g) < 0.1 ? 60 * sin(HIP(i)) : sign(g) * 215, abs(g) < 0.1 ? 560 : 520, at0[2] + sin(HIP(i)) * 170 - 20], hold * climb); });
        c.save(); b.save(); for (const q of [b, c]) { q.beginPath(); q.arc(hub[0], hub[1], irisR, 0, tau); q.clip(); }
        lostScene(b, c, P, X, Y, t, { red: wake * 0.8, redZ: lerp(5200, 260, pow(wake, 0.6)), open, from: away, virus: t > SEEN + 0.6 ? { at, R, s, feet } : null });
        // the first layer goes: a sheet of glass with the foot of both sets lit in it, up past the camera
        if (t > GO + 1.2) for (let i = 0; i < 9; i++) { const q = phase(t, GO + 1.3 + i * 0.62, GO + 4.2 + i * 0.5); if (q <= 0 || q >= 1) continue; const e = pow(q, 1.7), y = 430 + 46 * i, z = lerp(0, P.pos[2] + 60, e), yy = lerp(y, P.pos[1] + 210, e); layerSheet(c, P, [0, yy, z], 1.5 * SET1, 190, { a: gate(q, 0, 0.1, 0.9, 1) }); }
        b.restore(); c.restore();
        if (irisR < hypot(X, Y)) { ring(c, hub[0], hub[1], irisR, rgba(white, 0.7), 3); ring(c, hub[0], hub[1], irisR + 7, rgba(lime, 0.6), 5); }
        // the lock searches, finds, and closes on them
        const mid1 = P.proj([0, 640, 0]), found = rise(t, FOUND - 2.4, FOUND);
        if (mid1 && t > IRIS + 1.6) {
          const seek = 1 - rise(t, 13, FOUND - 1), r = min(lerp(150, 345 * P.f / mid1[2], rise(t, 13, FOUND)), min(X, Y) - 34), a = rise(t, IRIS + 1.6, IRIS + 3) * (1 - rise(t, SEEN - 1.2, SEEN));
          lock(c, mid1[0] + seek * 210 * sin(t * 0.75), mid1[1] + seek * 150 * cos(t * 0.6), r, found, a, tint(ice, lime, found), t);
          const p1 = P.proj(add(BIG[1], [13, wide ? -8 : 26, 0], SET1)), ca = phase(t, FOUND + 0.2, FOUND + 1.6) * (1 - phase(t, 28.4, 29.2)); if (p1 && ca > 0) partCard(c, p1, wide ? [X - 330, -210] : [X - 330, -Y + 260], ca);
          const p2 = P.proj(at); if (p2) tag(c, p2[0] - 40, p2[1], wide ? -190 : -30, wide ? -150 : -380, 'Vaglass virus', 'It has seen us', phase(t, SEEN + 3.6, SEEN + 4.8) * (1 - phase(t, GO - 1, GO - 0.3)), { col: '#ff6a80', size: 34, w: 300 });
        }
      }
      if (t > 3.4 && t < IRIS + 2.4) lock(c, hub[0], hub[1], max(150, irisR * 1.02), rise(t, 3.4, 5.4), gate(t, 3.4, 4.2, IRIS + 1, IRIS + 2.2), lime, t);
      // the key: middle of the glass, a quarter turn to look, then it waits at the foot and turns again to send for them
      const slot = rise(t, 11, 13); if (slot > 0) { const w = 250 * dock.z, h = 640 * dock.z; c.save(); c.globalAlpha *= slot; box(c, dock.at[0] - w / 2, dock.at[1] - 140 * dock.z, w, h, fade(c, dock.at[0] - w / 2, 0, dock.at[0] + w / 2, 0, rgba(white, 0.2), rgba(ice, 0.07), rgba(white, 0.14))); line(c, [[dock.at[0] - w / 2, dock.at[1] + h], [dock.at[0] - w / 2, dock.at[1] - 140 * dock.z], [dock.at[0] + w / 2, dock.at[1] - 140 * dock.z], [dock.at[0] + w / 2, dock.at[1] + h]], rgba(white, 0.55), 2); c.restore(); }
      place(key, ...kp, kz, 0, 1); key.setAttribute('transform', key.getAttribute('transform') + ' scale(' + max(0.05, abs(cos((spin + spin2) * PI))) + ' 1)');
      [BLUE, RED, YEL].forEach((i, j) => { const on = rise(t, 5.6 + j * 0.55, 6.4 + j * 0.55); if (on > 0) bloom(c, kp[0] + kz * (j - 1) * 22, kp[1] + kz * 80, 34 * kz, team[i], 0.75 * on); });
      const word = t < GO ? ['Searching Hyper Space', 'Found'][+(t > FOUND)] : 'Transfer', wa = max(gate(t, IRIS + 2.6, IRIS + 3.4, FOUND - 0.6, FOUND - 0.1), gate(t, FOUND, FOUND + 0.5, SEEN - 1, SEEN), gate(t, GO + 0.9, GO + 1.6, 45, 45.8));
      if (wa > 0) { c.save(); c.globalAlpha *= wa; text(c, 0, -Y + (wide ? 90 : 170), word, wide ? 40 : 52, white, { align: 'center', weight: 300 }); box(c, -90, -Y + (wide ? 112 : 196), 180, 3, t > FOUND ? lime : ice); c.restore(); }
      const out = rise(t, 44.2, 45.9); if (out > 0) full(c, X, Y, rgba('#eaf6fb', out)); // the last sheet fills the view: Act 2 opens on it
      if (t > 45.96) b.globalAlpha = c.globalAlpha = 1;
    }).finished;
    if (last) keep(...last);
  }
  // Where they belong: a card of glass with the robot on it and its shins picked out.
  let bodyPic;
  function partCard(c, from, [x, y], u) {
    const w = 300, h = 420, a = clamp(u * 2 - 1, 0, 1), end = [x, y + h * 0.4]; bodyPic ||= model.drawing(root.SentaiRobot.render(33, { highlight: 33, accent: lime, cradle: false }), 400, 560);
    disc(c, ...from, 6, lime); line(c, [from.slice(0, 2), [lerp(from[0], end[0], min(1, u * 2)), lerp(from[1], end[1], min(1, u * 2))]], lime, 2.4);
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; box(c, x, y, w, h, fade(c, x, y, x + w, y + h, 'rgba(210,240,255,.34)', 'rgba(16,44,62,.78)', 'rgba(60,110,140,.55)')); line(c, [[x, y + h], [x, y], [x + w, y], [x + w, y + h], [x, y + h]], rgba(white, 0.7), 2);
    c.drawImage(bodyPic, x + 45, y + 12, 210, 294); text(c, x + 24, y + 350, 'Shin rails', 36, white, { weight: 600 }); text(c, x + 24, y + 390, 'Part 33, one for each leg', 21, limeH); c.restore();
  }
  // A layer on its way: a sheet of glass lying flat, with the sections of one set (or both) lit in it.
  function layerSheet(c, P, at, s, half, { a = 1, bad = 0, both = true, tip = 0, R: R0 } = {}) {
    if (a <= 0) return;
    const R = R0 || turn(tip, 0, tip * 0.7), pt = (x, y, z) => add(at, app(R, [x, y, z])), col = tint('#d6f4ff', vir, bad), h = 24 * s / 7, wx = both ? half + 34 * s : 26 * s;
    const q = space.face(c, P, [pt(-wx, 0, -h), pt(wx, 0, -h), pt(wx, 0, h), pt(-wx, 0, h)], z => fade(c, ...z[0], ...z[z.length - 1], rgba(white, 0.34 * a), rgba(col, 0.2 * a), rgba(white, 0.3 * a)), rgba(white, 0.85 * a), 2);
    if (!q) return;
    space.face(c, P, [pt(-wx, -1.6, -h), pt(wx, -1.6, -h), pt(wx, 0, -h), pt(-wx, 0, -h)], rgba(light(col, 0.4), 0.6 * a));
    for (const sx of both ? [-half, half] : [0]) for (const x of BARS) { const o = sx + x * s; space.face(c, P, [pt(o - 3 * s, 0.5, -4 * s), pt(o + 3 * s, 0.5, -4 * s), pt(o + 3 * s, 0.5, 4 * s), pt(o - 3 * s, 0.5, 4 * s)], rgba(tint(lime, vir, bad), 0.9 * a), rgba(white, 0.9 * a), 1.5); const m = P.proj(pt(o, 0, 0)); if (m) glow(c, m[0], m[1], 9 * s * P.f / m[2], tint(lime, vir, bad), 0.5 * a); }
  }

  // ---- Act 2, "Layer by layer" (54 s): the transfer room of the Energy Management Center. One round window opens on Hyper
  // Space, over two pads; the rails come through it a sheet at a time, and so does what is after them. ----
  const PADS = [[-78, 34, 0], [78, 34, 0]], RS = 2.5, WIN = [0, 352, 235], WR = 128, FOOTY = 34 + 29 * RS + 2;
  const tileM = mat('#dfe6ea', { spec: 0.35, gloss: 30, rim: 0.1 }), wallM = mat('#cdd6dc', { spec: 0.18, gloss: 20, wrap: 0.3 }), trimM = mats.metal('#aeb9c1', { metal: 0.45 }), deskM = mats.plastic('#2a333d');
  const pads = lazy(() => join(...PADS.map(p => move(join(lathe([[0, 0], [66, 0], [66, 9], [61, 14], [0, 14]], 36, tileM), move(lathe([[0, 0], [56, 0], [56, 14], [53, 20], [0, 20]], 36, trimM), { at: [0, 14, 0] })), { at: [p[0], 0, p[2]] }))));
  const windowRim = lazy(() => move(join(lathe([[WR + 4, 0], [WR + 22, 0], [WR + 26, 5], [WR + 26, 20], [WR + 16, 26], [WR, 22], [WR, 0]].reverse(), 44, tileM), over(lathe([[WR + 8, 24], [WR + 8, 27.5], [WR + 3, 27.5], [WR + 3, 23]].reverse(), 44, 'ringlight'), 3), ...Array.from({ length: 8 }, (_, i) => { const a = i * PI / 4 + PI / 8; return move(block(20, 9, 26, trimM, { bevel: 2.4 }), { at: [cos(a) * (WR + 15), 20, sin(a) * (WR + 15)], turn: [0, -a, 0] }); })), { at: WIN, turn: [-PI / 2, 0, 0] }));
  // A console of glass on a stalk for each partner.
  const desk = lazy(() => join(lathe([[0, 0], [17, 0], [17, 3], [5, 6], [4, 60], [9, 64], [0, 64]], 16, deskM), move(block(66, 4, 30, trimM, { bevel: 1.6 }), { at: [0, 64, 0], turn: [-0.25, 0, 0] })));
  const N2 = 14, STARTS = [1.6, 4.0, 6.2, 8.2, 10.0, 11.7, 13.4, 16.2, 20.4, 26.0, 28.6, 35.2, 38.4, 43.8]; // when each layer sets out from the window
  const LAND = s => s + 2.1, BAD = new Set([7, 8, 9, 11]);
  const roomLamps = o => lamps({ sky: '#e6f2f8', ground: '#8c979f', amb: lerp(0.62, 0.4, o.red), rim: '#ffffff', sun: { dir: [-0.25, 0.7, -0.65], col: tint('#ffffff', '#ffb8bc', o.red * 0.6), power: lerp(0.5, 0.3, o.red) },
    points: [{ at: [0, 300, 120], col: tint('#9fdcf6', vir, o.red), power: lerp(0.5, 0.85, o.red), reach: 250 }, { at: [0, 120, -60], col: lime, power: 0.5 * o.up, reach: 150 }] });
  function roomBack(c, P, X, Y, L, o) {
    const B = beams(L, P.pos), Z = 260, W = 900, H = 700;
    full(c, X, Y, tint('#aebcc6', '#5a3a44', o.red));
    slab(c, P, [[-W, 0, -900], [W, 0, -900], [W, 0, Z], [-W, 0, Z]], tileM, B, { nu: 10, nv: 8 });
    slab(c, P, [[-W, 0, Z], [W, 0, Z], [W, H, Z], [-W, H, Z]], wallM, B, { nu: 14, nv: 9 });
    // tall panels with lit seams, a skirting of light, rings let into the floor round the pads
    for (let i = -5; i <= 5; i++) if (i) { const x = i * 150 - sign(i) * 0; space.seg(c, P, [x, 14, Z - 1], [x, H, Z - 1], rgba('#5e6c78', 0.55), 2.4); space.seg(c, P, [x + 2.4, 14, Z - 1], [x + 2.4, H, Z - 1], rgba(white, 0.7), 1.6); }
    for (const y of [150, 520]) { space.seg(c, P, [-W, y, Z - 1], [W, y, Z - 1], rgba('#5e6c78', 0.4), 2); space.seg(c, P, [-W, y - 2.4, Z - 1], [W, y - 2.4, Z - 1], rgba(white, 0.6), 1.4); }
    space.face(c, P, [[-W, 0, Z - 1], [W, 0, Z - 1], [W, 9, Z - 1], [-W, 9, Z - 1]], rgba(tint('#dff6ff', vir, o.red), 0.95));
    space.face(c, P, [[-W, 0, Z - 60], [W, 0, Z - 60], [W, 0, Z], [-W, 0, Z]], q => space.vfade(c, q, rgba(tint(white, vir, o.red), 0), rgba(tint(white, vir, o.red), 0.6)));
    for (const [r, w, a] of [[190, 3, 0.5], [205, 7, 0.75], [330, 2.4, 0.4]]) space.ringOn(c, P, 0, 0, r, rgba(tint(r === 205 ? lime : '#5e6c78', vir, o.red * (r === 205 ? 1 : 0.3)), a), w * P.f / hypot(...P.pos), 0.5, 72);
    for (const p of PADS) spill(c, P, [p[0], 0.6, p[2]], 96, black, 0.4, 'source-over');
    spill(c, P, [0, 0.8, 90], 330, tint('#a9e4ff', vir, o.red), 0.3 + 0.25 * o.red);
  }
  // The window: Hyper Space through it, the virus coming down that street, and the iris that shuts it.
  function windowOn(b, c, P, X, Y, t, o) {
    const ringPts = Array.from({ length: 48 }, (_, i) => P.proj([WIN[0] + cos(i * tau / 48) * WR, WIN[1] + sin(i * tau / 48) * WR, WIN[2] + 18]));
    if (ringPts.some(p => !p)) return;
    const mid1 = P.proj([WIN[0], WIN[1], WIN[2] + 18]), r = P.f / mid1[2] * WR;
    b.save(); b.beginPath(); ringPts.forEach((p, i) => i ? b.lineTo(p[0], p[1]) : b.moveTo(p[0], p[1])); b.closePath(); b.clip();
    if (o.shut < 1) {
      // its own camera, fixed on the lost street, laid into the round
      const Q = aim([0, 760, -900], [0, 720, 300], 0, { f: 760, near: 8 }), k = r / 500; b.translate(mid1[0], mid1[1]); b.scale(k, k);
      deepBack(b, 520, 520, Q, o.red); const items = []; lostCity(items, b, Q, 520, 520, { redAt: q => clamp((q.cz - lerp(4200, -900, o.red)) / 300, 0, 1), far: 2900, lite: true, skip: q => abs(q.gx) === 1 && q.gz < 0 });
      const near = o.near, V = { at: [30 * sin(t * 0.4), lerp(690, 742, near), lerp(1500, -330, near)], R: turn(0.12 * sin(t * 0.6), 0.1 * sin(t * 0.37), 0.1 * sin(t * 0.5)), s: 3.4 }; V.feet = footing(V.at, V.R, V.s, { spread: lerp(84, 70, near), drop: lerp(66, 18, near), ph: t * 0.35, st: 34 * (1 - near) });
      if (near > 0.85) V.feet = V.feet.map((f, i) => { const a = HIP(i); return mid(f, [cos(a) * 262, 742 + sin(a) * 250 + 8 * sin(t * 1.3 + i * 2), -560], rise(near, 0.85, 1)); });
      if (near > 0) items.push(...phage(b, Q, V, lamps({ sky: '#7fc4e0', ground: '#401020', amb: 0.7, rim: '#ff8a9a', sun: { dir: [-0.3, 0.4, -1], col: '#ffd0d8', power: 0.6 } })));
      paint(items); if (near > 0) phageGlow(b, Q, V);
      b.setTransform(b.getTransform()); 
    }
    b.restore();
    b.save(); b.beginPath(); ringPts.forEach((p, i) => i ? b.lineTo(p[0], p[1]) : b.moveTo(p[0], p[1])); b.closePath(); b.clip();
    poly(b, [[mid1[0] - r * 0.7, mid1[1] - r], [mid1[0] - r * 0.1, mid1[1] - r], [mid1[0] - r * 0.6, mid1[1] + r], [mid1[0] - r * 1.1, mid1[1] + r]], rgba(white, 0.1));
    if (o.shut > 0) { // eight blades of the iris
      const e = 1 - ease(o.shut); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + e * 0.9, q = [polar1(mid1, a, r * e), polar1(mid1, a + 0.06, r * 1.5), polar1(mid1, a + 1.25, r * 1.6), polar1(mid1, a + PI / 4, r * e)]; poly(b, q, fade(b, ...q[0], ...q[2], '#f4f8fa', '#c3ced6', '#8d9aa5'), rgba('#4a5660', 0.8), 2.4); }
      if (e < 0.02) { disc(b, mid1[0], mid1[1], r * 0.13, '#5e6c78'); disc(b, mid1[0], mid1[1], r * 0.09, lime); }
    }
    b.restore();
    draw(b, P, windowRim(), {}, o.L, { look: { ringlight: mats.glow(tint('#dff8ff', vir, o.red)) } });
    glow(c, mid1[0], mid1[1], r * 2.1, tint('#8fdcf6', vir, o.red), 0.16 + 0.1 * o.red);
  }
  const polar1 = (p, a, r) => [p[0] + cos(a) * r, p[1] + sin(a) * r];
  // A stack of layers on a pad. n: how many have landed; bad(i) 0-1; skew(i): how far a layer sits out of line.
  function stack(items, c, P, pad, n, t, { bad = () => 0, skew = () => [0, 0], a = 1, on = 0 } = {}) {
    for (let i = 0; i < n; i++) {
      const y = pad[1] + (i + 0.5) * 58 * RS / N2 + 2, b0 = bad(i), [dx, tw] = skew(i), R = turn(0, tw, 0), col = tint(tint('#7fd2f2', lime, on), vir, b0);
      for (const x of BARS) { const o = app(R, [x * RS + dx, 0, 0]), at = [pad[0] + o[0], y, pad[2] + o[2]], h = 29 * RS / N2 * 0.93; items.push({ d: depthKey(P, at), draw: () => { lightBox(c, P, [-3 * RS, 3 * RS, -h, h, -4 * RS, 4 * RS], { at, R, col, a: (0.78 + 0.1 * sin(t * 1.4 - i * 0.6)) * a, low: 0.75, edge: 1.2 }); lightBox(c, P, [-1.9 * RS, -0.1 * RS, -h, h, -4.5 * RS, -4 * RS], { at, R, col: tint('#fff4da', '#ffb0a0', b0), a, low: 0.95, edge: 0 }); } }); }
    }
  }
  const errWords = ['Error', 'Blocked', 'Error', 'Infected', 'Error', 'Lost'];
  const errFace = i => (c, w, h) => { warnSign(c, w / 2, h * 0.4, w * 0.24, white); text(c, w / 2, h * 0.84, errWords[i % errWords.length], w * 0.17, white, { align: 'center', weight: 600 }); };
  const okFace = i => (c, w, h) => { tickSign(c, w / 2, h * 0.42, w * 0.22, '#1c5a2a'); text(c, w / 2, h * 0.86, 'Clear', w * 0.17, '#1c4a26', { align: 'center', weight: 600 }); };
  // The red panes: where each hangs, when it swings in, and when Red goes past it. They turn over; they never blink.
  const RUN = [27.6, 32.2], PANES = Array.from({ length: 15 }, (_, i) => { const a = -1.25 + 2.5 * ((i * 7) % 15) / 14, r = 170 + 150 * noise(i + 3), y = 70 + 300 * noise(i * 3 + 5); return { at: [sin(a) * r * 1.15, y, -cos(a) * r * 0.55 - 40 + 60 * noise(i)], w: 62 + 26 * noise(i + 9), t0: 15.6 + i * 0.62, a }; });
  const redPath = u => { const a = lerp(-2.2, 2.2, u); return [sin(a) * 265, 0, -cos(a) * 175 - 20]; };
  PANES.forEach(p => { p.off = lerp(...RUN, clamp((atan2(p.at[0] / 265, -(p.at[2] + 20) / 175) + 2.2) / 4.4, 0, 1)); });

  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y } = sc, view = viewer(X, Y), wide = X > Y; let first = true;
    for (const p of pieces) p.style.visibility = 'hidden';
    const all = wide ? view([0, 230, -900], [0, 235, 0], 760, 520) : view([0, 250, -900], [0, 225, 0], 520, 620), both = view([-40, 170, -520], [0, 130, 0], 330, 260), left = view([-250, 130, -420], [-70, 110, 0], 250, 240), wideR = wide ? view([120, 260, -840], [0, 215, 0], 860, 520) : view([90, 280, -840], [0, 220, 0], 520, 700), upW = view([150, 190, -520], [0, 330, 180], 330, 420), done = wide ? view([0, 200, -760], [0, 190, 0], 640, 440) : view([0, 200, -760], [0, 200, 0], 380, 560), floorS = view([70, 60, -330], [150, 14, -60], 170, 130);
    const start = view([0, 420, -300], [0, 330, 200], 330, 330);
    const job = play(sc, duration, (b, c, ms) => {
      const t = ms * 54000 / duration; if (first) { first = false; release(); }
      const P = lens(dolly([[0, start], [1.2, both, 4.6], [7.2, all, 4.4], [14.4, upW, 3.2], [19.6, left, 2.8], [26.2, wideR, 2.2], [33.6, upW, 2.2], [40.4, all, 2.8], [44.6, both, 3], [47.4, done, 2.4], [50.0, floorS, 2.2]], t), 6);
      const near = rise(t, 13, 24) * 0.86 + 0.14 * rise(t, 24, 27), shut = rise(t, 42.4, 46.2), won = rise(t, 46.6, 48.4), red = rise(t, 14.5, 20) * (1 - 0.55 * rise(t, RUN[0] + 1, RUN[1] + 1)) * (1 - rise(t, 45, 47.4)), up = won;
      const o = { red, near: t > 12.6 ? near : 0, shut, up, L: null }, L = roomLamps(o); o.L = L; const B = beams(L, P.pos), items = [];
      roomBack(b, P, X, Y, L, o); windowOn(b, c, P, X, Y, t, o);
      draw(b, P, pads(), {}, L);
      // the partners at their desks, either side of the window; they look from the glass to the pads and back
      [[-250, 150, 0.6], [-352, 70, 0.95], [262, 150, -0.6]].forEach(([x, z, yaw], i) => { if (!seen(P, [x, 90, z], 130, X, Y)) return; const place = { x, y: 0, z, yaw, scale: 0.66 }, busy = 0.12 * sin(t * (2.2 + i * 0.3) + i), hail = rise(t, 48 + i * 0.25, 49 + i * 0.25), pose = blend({ chest: [0.12, 0, 0], head: [0.12, 0.35 * sin(t * 0.5 + i * 2), 0], armL: [0.75 + busy, 0, 0.12], foreL: [0.75, 0, 0], armR: [0.75 - busy, 0, -0.12], foreR: [0.75, 0, 0] }, rig.poses.victory, hail), front = turn(0, yaw, 0), dp = add([x, 0, z], app(front, [0, 0, -44]));
        spill(b, P, [x, 0.6, z], 40, black, 0.4, 'source-over'); partners[i].draw(b, P, place, pose, t, { L }); draw(b, P, desk(), { at: dp, turn: [0, yaw, 0] }, L); pane(b, P, add(dp, [0, 88, 0]), 60, 38, { yaw, pitch: -0.25, col: tint(ice, vir, red * 0.8), a: 0.9, body: 0.3, paint: (q, w, h) => { for (let j = 0; j < 4; j++) box(q, 6, 7 + j * 7, (w - 14) * (0.3 + 0.6 * noise(j + i * 5 + floor(t / 3))), 2.4, rgba(white, 0.8)); } }); });

      // the layers: out of the window, over the pad, down on to the last one
      const badOf = i => BAD.has(i) ? 1 - rise(t, ...(i === 7 || i === 8 ? [24.6, 25.8] : i === 9 ? [30.4, 31.4] : [39.6, 41])) : 0, nL = STARTS.filter(s => t > LAND(s)).length, nR = STARTS.filter(s => t > LAND(s) + 0.45).length;
      const lean = rise(t, 18.6, 21.4) * (1 - rise(t, 23.6, 25.4)), skew = i => i > 5 ? [-(i - 5) * 6 * lean, 0.12 * lean * (i - 5)] : [0, 0];
      stack(items, b, P, PADS[0], nL, t, { bad: badOf, skew, on: won }); stack(items, b, P, PADS[1], nR, t, { bad: i => badOf(i) * 0.9, on: won });
      STARTS.forEach((s, i) => sides.forEach((q, j) => {
        const u = phase(t, s + j * 0.45, LAND(s) + j * 0.45); if (u <= 0 || u >= 1) return;
        const y1 = PADS[j][1] + (i + 0.5) * 58 * RS / N2 + 2, top = max(y1 + 70, 215), e1 = ease(min(1, u / 0.55)), e2 = ease(clamp((u - 0.5) / 0.5, 0, 1)), p = [lerp(q * 30, PADS[j][0], e1), lerp(lerp(WIN[1] - 20, top, e1), y1, e2), lerp(WIN[2], 0, e1)], bad = BAD.has(i) ? 1 : 0;
        items.push({ d: depthKey(P, p) - 60, draw: () => { layerSheet(b, P, p, RS, 0, { a: gate(u, 0, 0.12, 0.9, 1), bad, both: false, R: turn(-1.2 * (1 - e1), bad * 0.15 * sin(t * 2), 0) }); } });
      }));
      // red panes swing in on the air; when Red has been past they turn over, clear, and drift off
      if (t > 15) PANES.forEach((p, i) => { const inn = rise(t, p.t0, p.t0 + 1.6), over2 = rise(t, p.off, p.off + 0.9), gone = rise(t, p.off + 1.6, p.off + 3.2); if (inn <= 0 || gone >= 1) return;
        const at = [p.at[0] * (1 + 0.5 * (1 - inn)), p.at[1] + 5 * sin(t * 0.7 + i) + 70 * gone, p.at[2] - 120 * (1 - inn)], yaw = -p.a * 0.35 + 1.4 * (1 - inn) + PI * over2;
        items.push({ d: depthKey(P, at), draw: () => pane(b, P, at, p.w, p.w * 1.12, { yaw, col: vir, back: lime, body: 0.42, a: inn * (1 - gone), paint: errFace(i), paintBack: okFace(i) }) }); });
      // its legs, feeling round the window's rim into the room, until Yellow has them out
      const reach = rise(t, 24.5, 28) * (1 - rise(t, 38.6, 40.2)); if (reach > 0) for (let i = 0; i < 4; i++) { const a = [-2.5, -0.75, 2.6, 0.6][i], out1 = [WIN[0] + cos(a) * (WR - 6), WIN[1] + sin(a) * (WR - 6), WIN[2] + 14], k = out1.map((v, j) => v + [cos(a) * 34, 34 + sin(a) * 10, -58][j] * reach), tip1 = add(k, [cos(a) * 46 + 8 * sin(t * 1.4 + i), -52 + 6 * sin(t * 1.1 + i * 2), -46 * reach], reach), sd = norm(cross(sub(k, out1), [0, 1, 0.01])); for (const [M, p, q, l] of [[legUp(), out1, k, FEM], [legLow(), k, tip1, TIB]]) items.push(...faces(b, P, M, { at: p, R: along(sub(q, p), sd), scale: hypot(...sub(q, p)) / l }, L, { look: { core: coreM }, beams: B })); }

      // Blue puts his shoulder to the stack that leans
      const HS = 0.92, dash = ph => ({ ...cycle('run', ph), chest: [-0.34, 0, 0], head: [0.2, 0, 0] }), step = dash(t * 1.9), hold = { root: [0, -12, 0], hips: [0, 0, 0], chest: [-0.34, 0, 0], head: [0.25, 0, 0], armL: [1.72, 0, 0.06], foreL: [0.2, 0, 0], armR: [1.72, 0, -0.06], foreR: [0.2, 0, 0], legL: [0.75, 0, 0.1], shinL: [-0.75, 0, 0], legR: [-0.55, 0, -0.08], shinR: [-0.12, 0, 0], footR: [0.5, 0, 0] };
      const men = [], bx = lerp(-262, -164 - 14 * lean, rise(t, 19.8, 21.2)), blueAt = { x: lerp(bx, -196, rise(t, 26, 27)), y: 0, z: -14, yaw: lerp(-0.5, -PI / 2, rise(t, 19.2, 20)) + 0.9 * rise(t, 26.4, 27.6), scale: HS }, stand1 = rig.poses.stand;
      men.push([BLUE, blueAt, track([[19.4, stand1], [19.9, step, 0], [20.7, step], [21.3, hold, 0], [25.4, { ...hold, chest: [-0.12, 0, 0], legR: [-0.35, 0, -0.08] }, 0.8], [27.2, stand1], [47.6, stand1, 0], [48.6, rig.poses.victory]], t)]);
      // Red runs the ring of panes faster than they can turn
      const ru = phase(t, ...RUN), ra = redPath(ease(ru)), rb = redPath(min(1, ease(ru) + 0.01)), running = ru > 0 && ru < 1, redAt = { x: ra[0], y: 0, z: ra[2], yaw: running ? rig.face(ra, rb) : ru >= 1 ? 0.5 : -0.4, scale: HS };
      if (running) for (let i = 3; i > 0; i--) { const e = ease(max(0, ru - i * 0.022)), q = redPath(e), q2 = redPath(e + 0.01); men.push([RED, { x: q[0], y: 0, z: q[2], yaw: rig.face(q, q2), scale: HS }, dash((t - i * 0.05) * 3.1), 0.36 * (1 - i / 5)]); }
      men.push([RED, redAt, running ? dash(t * 3.1) : track([[RUN[0] - 0.8, stand1], [RUN[0], rig.poses.ready, 0], [RUN[1], dash(RUN[1] * 3.1)], [RUN[1] + 0.8, rig.poses.ready, 0.6], [35, stand1]], t)]);
      // Yellow jumps to the rim, kicks its legs back through and drops as the iris shuts
      const yj = phase(t, 36.2, 38.4), yd = phase(t, 41.0, 42.4), yb = [236, 0, -60], yr = [118, WIN[1] - 34, WIN[2] - 62], ye = ease(yj) - ease(yd), yAt = { x: lerp(yb[0], yr[0], ye), y: lerp(yb[1], yr[1], ye) + 120 * (sin(yj * PI) * (yd > 0 ? 0 : 1) + 0.5 * sin(yd * PI)), z: lerp(yb[2], yr[2], ye), yaw: lerp(0.2, PI - 0.9, rise(t, 35.4, 36.4) * (1 - rise(t, 41.4, 42.4))), scale: HS };
      const kick = { chest: [-0.2, 0, 0], legL: [1.7, 0, 0.1], shinL: [-0.1, 0, 0], legR: [0.3, 0, -0.1], shinR: [-1.1, 0, 0], armL: [0.6, 0, 1.5], foreL: [0.4, 0, 0], armR: [0.4, 0, -1.6], foreR: [0.4, 0, 0] }, coil = { ...kick, legL: [1.5, 0, 0.1], shinL: [-2.0, 0, 0] };
      men.push([YEL, yAt, track([[34.8, stand1], [35.9, { ...rig.poses.kneel, armL: [-0.6, 0, 0.3], armR: [-0.6, 0, -0.3] }, 0], [36.6, rig.poses.leap, 0], [38.3, coil, 0.3], [38.9, kick, 0], [39.7, coil, 0.2], [40.2, kick, 0.4], [41.4, rig.poses.leap, 0], [42.5, rig.poses.kneel, 0.2], [44, stand1]], t)]);
      for (const [i, pl, pose, a] of men) { if (!seen(P, [pl.x, pl.y + 90, pl.z], 120, X, Y)) continue; if (a) { items.push({ d: rig.depthOf ? rig.depthOf(P, pl) : depthKey(P, [pl.x, 90, pl.z]), draw: () => busters[i].draw(b, P, pl, pose, t, { L, alpha: a }) }); continue; } if (pl.y < 60) busters[i].shadow(b, P, pl, pose, L, { a: 0.3, size: 0.12 }); items.push({ d: depthKey(P, [pl.x, pl.y + 90, pl.z]), draw: () => busters[i].draw(b, P, pl, idle(pose, t, i * 2, 0.5), t, { L }) }); }
      paint(items);
      if (won > 0) for (const p of PADS) { const q = P.proj([p[0], p[1] + 72, p[2]]); if (q) glow(c, q[0], q[1], 190 * P.f / q[2], lime, 0.3 * won); }
      motes(c, P, t, 60, [-330, 330, 20, 420, -260, 220], tint('#e8f8ff', '#ffb0b8', red), 1.3, 0.6, [0, 6, 0]);

      // how far along it is
      const got = clamp((nL + nR) / (2 * N2), 0, 1), pct = t < 1 ? 0 : t > LAND(STARTS[13]) + 0.45 ? 100 : min(98, round(100 * STARTS.reduce((s, q) => s + phase(t, LAND(q) - 0.4, LAND(q) + 0.5) / N2, 0))), ha = gate(t, 1.4, 2.4, 49.6, 50.4), hy = -Y + (wide ? 46 : 120); void got;
      if (ha > 0) { c.save(); c.globalAlpha *= ha; const w = wide ? 420 : 560, h = wide ? 118 : 150, k = h / 118, col = tint(won > 0.5 ? lime : ice, vir, red * (t > 16 ? 1 : 0)); box(c, -w / 2, hy, w, h, fade(c, -w / 2, hy, w / 2, hy + h, 'rgba(255,255,255,.62)', 'rgba(214,232,242,.42)')); line(c, [[-w / 2, hy + h], [-w / 2, hy], [w / 2, hy], [w / 2, hy + h], [-w / 2, hy + h]], rgba(white, 0.95), 2); text(c, -w / 2 + 24 * k, hy + 44 * k, won > 0.5 ? 'Transfer complete' : 'Transfer', 28 * k, '#22303c', { weight: 500 }); text(c, w / 2 - 24 * k, hy + 50 * k, pct + '%', 46 * k, '#16222c', { align: 'right', weight: 300 }); for (let i = 0; i < N2; i++) { const x = -w / 2 + 24 * k + i * (w - 48 * k) / N2, on = i < nL; box(c, x, hy + 72 * k, (w - 48 * k) / N2 - 5, 22 * k, on ? tint(lime, vir, badOf(i)) : 'rgba(40,60,74,.18)'); } c.restore(); }

      // what fell off when the iris shut: a claw's length of it, then six small legs, then it is gone under the door
      const w0 = t - 48.6; if (w0 > 0) { const st = rise(t, 50.6, 52), go = phase(t, 52.2, 54), at = [lerp(150, 300, go * go), lerp(5, 11, st), lerp(-60, -300, go * go)], R = turn(0, 0.9 - 2.8 * rise(t, 51.8, 52.6), 0), V = { at, R, s: 0.17 }; V.feet = footing(at, R, V.s, { drop: 64 * st + 6, spread: lerp(30, 84, st), ph: t * 2.4, st: go > 0 ? 70 : 0, lift: 26 }); spill(b, P, [at[0], 0.6, at[2]], 26, black, 0.5, 'source-over'); spill(b, P, [at[0], 0.7, at[2]], 44, vir, 0.4 * st); paint(phage(c, P, V, L)); phageGlow(c, P, V, st); }
      const dark = rise(t, 53.2, 54); if (dark > 0) full(c, X, Y, rgba('#0a1218', dark)); const open = 1 - rise(t, 0, 1.3); if (open > 0) full(c, X, Y, rgba('#eaf6fb', open));
    }, () => { for (const p of pieces) p.style.visibility = ''; });
    return job.stop;
  }
async function land(){}

  const flight = { duration: 54000, wake: false, trail, land };
  themes['go-busters'] = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
