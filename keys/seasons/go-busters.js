// Go-Busters, "Reboot" (Claude, 2026-12-21; replaces "Countdown to Transfer"). Season 33 in the log, part 33 the shin rails,
// a mirrored pair. Axel's plan (2026-12-20): "go-busters is an advanced megaranger as megaranger leaned on older late 90s
// technology this can go modern", so clean glass and light, no pixels and no wireframe grid.
// Act 1: the rails are a hologram in Hyper Space. Act 2: they come through a window layer by layer while the virus attacks.
// Act 3: they turn solid, the virus came through too and beats them to the robot; the rails go on and start it again, and
// it stamps the clean signal down into the streets. Built on canvas.model; docs/DESIGN.md has the story and the timings.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, line, poly, disc, fade, glow, theatre, box, ring, ease, frac, rgba, light, deep, space, soft, rig, model } = root.SentaiKeyTurnKit.canvas;
  const { aim, depthKey } = space, { bloom } = soft, { track, idle, cycle, sym, blend } = rig;
  const { mat, mats, lamps, block, lathe, ball, tube, plate, loft, join, move, over, faces, paint, draw, shadow, spill, puff, billow, figure, robotRig, robotLook, turn, beams, fillLit, vec } = model;
  const { sin, cos, PI, min, max, floor, hypot, abs, pow, round, atan2, sqrt, sign, exp } = Math;
  const { add, sub, dot, cross, norm, mix: mid } = vec, app = vec.app;
  const white = '#ffffff', black = '#000000', sides = [-1, 1];

  const lime = '#9be15d', limeH = '#e2ffc6', ice = '#bfeaff', vir = '#ff2d4f', virD = '#7a0a1e';
  const BLUE = 0, RED = 1, YEL = 2, team = ['#2f7bea', '#e5322d', '#f6c62e'];   // the key's three marks, left to right
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const lazy = f => { let v; return () => v ||= f(); };
  const full = (c, X, Y, col) => box(c, -X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6, col);
  const SANS = "'Helvetica Neue', 'Segoe UI', Roboto, Arial, sans-serif";
  const text = (c, x, y, str, size, col, { align = 'left', weight = 500 } = {}) => { c.fillStyle = col; c.font = weight + ' ' + size + 'px ' + SANS; c.textAlign = align; c.fillText(str, x, y); };
  const mul = (A, B) => vec.mul(A, B), ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];

  // Reboot's paint. Keep the soft light in cached plates, and draw the
  // specular edges at the camera's resolution. Only the large plates shrink.
  const kit = root.SentaiKeyTurnKit.canvas, lite = kit.lightSet();
  const { texture, pin } = model;
  const graphite = '#0a1c2f', ink = '#132d42', silver = '#c4d7df', cyan = '#65f6ff', sun = '#ffe0a0';
  const mid2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const art = (w, h, fn) => lazy(() => {
    const k = lite && w > 720 ? 0.625 : 1;
    return texture(round(w * k), round(h * k), (c, pw, ph) => {
      c.scale(pw / w, ph / h);
      fn(c, w, h);
    });
  });
  function hazeAt(c, x, y, rx, ry, col, alpha) {
    c.save(); c.translate(x, y); c.scale(rx, ry);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, rgba(col, alpha)); g.addColorStop(1, rgba(col, 0));
    disc(c, 0, 0, 1, g); c.restore();
  }
  const rect = (c, x, y, w, h, colour, size = 1) => {
    c.strokeStyle = colour; c.lineWidth = size; c.strokeRect(x, y, w, h);
  };
  function arc(c, x, y, r, start, end, col, w) {
    c.strokeStyle = col; c.lineWidth = w;
    c.beginPath(); c.arc(x, y, r, start, end); c.stroke();
  }
  function brushed(c, w, h, n, a) {
    for (let i = 0; i < n; i++) box(c, w * noise(i * 11.1), h * noise(i * 7.7), 1 + 20 * noise(i + 1), 1, rgba(i % 2 ? white : graphite, a));
  }
  // Etched scale on the optical finder, the transfer window and the square.
  function scaleMarks(c, r, count, col, size) {
    c.save(); c.rotate(-PI / 2);
    for (let i = 0; i < count; i++) {
      const heavy = i % 5 === 0, w = size * (heavy ? 0.22 : 0.11);
      box(c, r, -w / 2, heavy ? size : size * 0.44, w, col); c.rotate(tau / count);
    }
    c.restore();
  }
  function crosshair(c, x, y, r, col) {
    ring(c, x, y, r * 0.69, col, r * 0.11); disc(c, x, y, r * 0.13, col);
    for (const s of sides) for (const k of sides) line(c, [[x + s * r, y + k * r * 0.59], [x + s * r, y + k * r], [x + s * r * 0.59, y + k * r]], col, 0.1 * r);
  }
  const optics = art(1024, 1024, c => {
    c.translate(512, 512); c.lineCap = 'butt';
    const glass = c.createRadialGradient(0, 0, 145, 0, 0, 500);
    for (const [u, a] of [[0, 0], [0.53, 0.04], [0.61, 0.29], [0.62, 0], [0.79, 0.11], [1, 0]]) glass.addColorStop(u, rgba(ice, a));
    disc(c, 0, 0, 500, glass); scaleMarks(c, 363, 120, rgba(white, 0.86), 31);
    for (const r of [278, 323, 354, 409]) ring(c, 0, 0, r, rgba(ice, 0.37), 2);
    for (let i = 0; i < 8; i++) {
      c.rotate(PI / 4);
      arc(c, 0, 0, 405, 0.14, 0.65, rgba(white, 0.55), 6);
      poly(c, [[0, 308], [-10, 323], [10, 323]], white);
    }
  });
  // Data panes beside the key. These are the same three colour channels
  // and fourteen slices seen again in the transfer room.
  const telemetry = [0, 1, 2, 3].map(i => art(420, 584, (c, w, h) => {
    box(c, 0, 0, w, h, fade(c, 0, 0, w, h, '#2d617c', '#11263a', '#081523', '#355b74'));
    rect(c, 2, 2, w - 4, h - 4, ice, 2); box(c, 0, 0, w, 5, i % 2 ? lime : cyan);
    crosshair(c, 33, 43, 16, white);
    text(c, 70, 51, ['ENETRON','TRANSFER','SIGNAL','LINK'][i], 23, white, { weight: 700 });
    text(c, w - 62, 51, '0' + (i + 1), 23, cyan);
    for (let j = 0; j < 14; j++) {
      const x = 21 + 27 * j;
      box(c, x, 77, 21, 6, j % 4 ? '#92bacb' : cyan);
      box(c, x, 418, 21, -18 - 84 * noise(i + 2 * j), fade(c, 0, 300, 0, 419, lime, '#087496'));
    }
    for (let j = 0; j < 3; j++) {
      const y = 451 + 43 * j;
      disc(c, 36, y, 9, team[j]); line(c, [[66, y], [394, y]], '#518095', 2);
      line(c, seq(120, k => [66 + 2.7 * k, y + 15 * sin(k * 0.12 * (1 + j) + i) * cos(k * 0.18 + j)]), ice, 2);
    }
    poly(c, [[208, 0], [412, 0], [74, h], [0, h], [0, 410]], rgba(white, 0.075));
  }));
  const station = art(1600, 980, (c, w, h) => {
    box(c, 0, 0, w, h, fade(c, 0, 0, 0, h, '#051121', '#113751', '#071421', '#030713'));
    hazeAt(c, 800, 490, 780, 570, '#1982aa', 0.45);
    for (const s of sides) {
      c.save(); c.translate(800, 490); c.scale(s, 1);
      for (let j = 0; j < 7; j++) {
        const x = 255 + j * 89;
        box(c, x, -490, 42, 980, fade(c, x, 0, x + 42, 0, '#031320', '#133958', '#031421'));
        for (let k = 0; k < 13; k++) {
          const y = k * 80 - 480;
          box(c, x + 3, y, 36, 70, '#081624');
          for (let z = 0; z < 6; z++) box(c, x + 7, y + z * 8 + 5, 27, 3, '#1b394d');
          const cl = [lime, cyan, sun][floor(noise(j * 6 + k) * 3)];
          box(c, x + 20, y + 58, 12, 2, cl); hazeAt(c, x + 26, y + 59, 29, 12, cl, 0.46);
        }
        box(c, x + 59, -415, 3, 766, '#256e93');
        hazeAt(c, x + 60, -240 + j * 68, 29, 469, '#48ceff', 0.22);
      }
      for (let j = 0; j < 4; j++) {
        arc(c, 0, -23, 219 + j * 16, -1.43, 1.43, '#315e74', 2);
        arc(c, 0, -23, 219 + j * 16, -1.1 + j * 0.21, -0.75 + j * 0.21, '#82d7ff', 3);
      }
      c.restore();
    }
  });
  // A ribbon of cold light and the vanishing skyline between the two
  // halves of Hyper Space. The foreground towers are still projected.
  const aurora = [cyan, '#ff556e'].map(col => art(1920, 570, (c, w, h) => {
    c.translate(960, 285);
    hazeAt(c, 0, 0, 880, 179, col, 0.62); hazeAt(c, 0, 0, 640, 6, white, 0.65);
    for (let i = 0; i < 1000; i++) {
      const x = i * 2 - 1000, y = sin(x / 90) * 17 + sin(x * 0.009) * 33;
      const v = 0.16 + 0.84 * noise(i * 3);
      box(c, x, y, 2, -v * (68 + 61 * sin(x / 145)), rgba(col, 0.07));
      box(c, x, y, 2, 21 * v, rgba(white, 0.06));
      const s = i % 2 ? -1 : 1;
      box(c, x, s * (177 + 99 * noise(i + 5)), 1.7, 1.7, rgba(white, v * 0.58));
    }
    for (const side of sides) for (let i = 0; i < 175; i++) {
      const x = i * 11 - 960, y = side * (49 + noise(i * 11 + side) * 73), a = 0.2 + noise(i * 4) * 0.2;
      box(c, x, y, 8, 104 * side, fade(c, x, y, x, y + 104 * side, rgba(col, a), rgba(col, 0)));
      box(c, x, y, 8, 1, rgba(white, a));
    }
  }));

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
  function pane(c, P, at, w, h, { yaw = 0, pitch = 0, col = ice, back = col, a = 1, body = 0.2, paint: paintIt, paintBack = paintIt, bounds } = {}) {
    if (a <= 0.003) return;
    const R = turn(pitch, yaw, 0), u = app(R, [w / 2, 0, 0]), v = app(R, [0, h / 2, 0]), k = (i, j) => P.proj([at[0] + u[0] * i + v[0] * j, at[1] + u[1] * i + v[1] * j, at[2] + u[2] * i + v[2] * j]);
    let q = [k(-1, 1), k(1, 1), k(1, -1), k(-1, -1)];
    if (q.some(p => !p || p[2] < P.near * 3)) return;
    const flip = space.area(q) < 0; if (flip) q = [q[1], q[0], q[3], q[2]];
    if (abs(space.area(q)) < 4) return;
    const cc = flip ? back : col, s = P.f / q[0][2], mixq = (A, B, e) => [lerp(A[0], B[0], e), lerp(A[1], B[1], e)];
    c.save(); c.globalAlpha *= a;
    if (bounds) {
      // The reboot readout rides the camera. Keep its lower caption
      // inside the screen, including the oblique edge at the left.
      const delta = bounds.map((limit, i) => {
        const v = q.map(p => p[i]);
        return max(0, 22 - limit - min(...v)) - max(0, max(...v) - limit + 22);
      });
      c.translate(...delta);
    }
    poly(c, q, fade(c, ...q[0].slice(0, 2), ...q[2].slice(0, 2), rgba(light(cc, 0.35), body * 1.5), rgba(cc, body), rgba(cc, body * 1.7)));
    if (paintIt) {
      // Clip the screen print to the tilting glass at grazing angles.
      c.save(); c.beginPath(); for (const p of q) c.lineTo(p[0], p[1]); c.closePath(); c.clip();
      onto(c, q[0], q[1], q[3], w, h, flip ? paintBack : paintIt);
      c.restore();
    }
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
      if (i < 4 && edge > 0 && A < -60) {
        const p = (u, v) => mid2(mid2(q[0], q[1], u), mid2(q[3], q[2], u), v);
        poly(c, [p(0, 0.06), p(1, 0.06), p(1, 0.28), p(0, 0.28)], rgba(ink, a * 0.46));
        poly(c, [p(0.2, 0), p(0.46, 0), p(0.73, 1), p(0.47, 1)], rgba(white, a * 0.3));
        line(c, [p(0.83, 0.3), p(0.83, 0.84)], rgba(white, a), 2);
      }
      if (edge > 0) { c.beginPath(); for (const p of q) c.lineTo(p[0], p[1]); c.closePath(); c.lineWidth = max(0.8, 0.5 * P.f / V[0][2]); c.strokeStyle = rgba(light(col, 0.75), min(1, a * edge * (i === 4 ? 1 : 0.6))); c.stroke(); }
    }
  }
  const warnSign = (c, x, y, r, col) => { c.beginPath(); for (let i = 0; i < 3; i++) { const a = -PI / 2 + i * tau / 3; c.lineTo(x + cos(a) * r, y + sin(a) * r * 0.94); } c.closePath(); c.lineJoin = 'round'; c.lineWidth = r * 0.2; c.strokeStyle = c.fillStyle = col; c.stroke(); c.fill(); c.fillStyle = virD; c.fillRect(x - r * 0.09, y - r * 0.44, r * 0.18, r * 0.56); c.beginPath(); c.arc(x, y + r * 0.3, r * 0.115, 0, tau); c.fill(); };
  const tickSign = (c, x, y, r, col) => { c.beginPath(); c.arc(x, y, r, 0, tau); c.lineWidth = r * 0.14; c.strokeStyle = col; c.stroke(); line(c, [[x - r * 0.45, y + r * 0.02], [x - r * 0.1, y + r * 0.38], [x + r * 0.5, y - r * 0.36]], col, r * 0.18); };

  // Paint within a mesh face, so each line follows its bone and is
  // occluded by the other parts in exactly the same order as the armour.
  const alloy = (c, p, { ink: dye }) => {
    const q = (a, b, u, v) => [p(a, b), p(u, b), p(u, v), p(a, v)];
    const a = p(0, 0), b = p(1, 0), d = p(0, 1);
    const length = hypot(d[0] - a[0], d[1] - a[1]);
    if (length < 6 || abs(space.area(q(0, 0, 1, 1))) < 135) return;
    poly(c, q(0, 0, 1, 1), fade(c, ...a, ...b, rgba(ink, 0.4), dye(white, 0.42), rgba(ink, 0.11), dye(ice, 0.2), rgba(ink, 0.4)));
    for (const v of [0.062, 0.912]) {
      poly(c, q(0, v, 1, v + 0.026), rgba(graphite, 0.65));
      line(c, [p(0, v), p(1, v)], dye(white, 0.8), 0.9);
    }
    if (length > 28) {
      poly(c, q(0.65, 0.12, 0.9, 0.88), dye(ink, 0.78));
      for (let j = 0; j < 12; j++) {
        const v = 0.15 + j * 0.06;
        poly(c, q(0.69, v, 0.86, v + 0.027), j % 4 ? dye(silver) : sun);
      }
    }
  };
  function armourLine(c, p, { px, ink: dye }) {
    if (px < 20) return;
    const corners = [p(0, 0), p(1, 0), p(1, 1), p(0, 1)];
    if (abs(space.area(corners)) < 180) return;
    const a = p(0, 0), b = p(0.25, 1);
    poly(c, corners, fade(c, ...a, ...b, rgba(ink, 0.31), dye(white, 0.12), rgba(white, 0), rgba(ink, 0.28)));
    const seam = [p(0.06, 0.14), p(0.59, 0.14), p(0.68, 0.25), p(0.95, 0.25)];
    line(c, seam, rgba(ink, 0.53), 1.5);
    line(c, seam.map(([x, y]) => [x, y + 1]), dye(white, 0.48), 0.8);
    if (px > 48) {
      for (const u of [0.1, 0.87]) stud(c, ...p(u, 0.83), min(2.2, px * 0.018));
      for (let i = 0; i < 3; i++) {
        const u = 0.12 + i * 0.065;
        line(c, [p(u, 0.27), p(u + 0.026, 0.41)], dye(ice, 0.7), min(px * 0.03, 5));
      }
    }
  }
  // An enamel stripe, the recessed hydraulic lines and their fasteners
  // stay dark when the infected paint on the excavator turns red.
  function hazard(w, z0, z1, y, slope) {
    const pts = (start, end, level, h, slant = 0) => {
      const at = (z, dy) => [w, y + (z - z0) * slope + dy, z];
      return [at(start, level), at(end, level), at(end + slant, level + h), at(start + slant, level + h)];
    };
    const m = { F: [], V: [] };
    const band = (q, col) => {
      const i = m.V.length;
      m.V.push(...q);
      m.F.push({ v: [i, i + 1, i + 2, i + 3], n: [sign(w), 0, 0], m: mat(col, { two: true, emit: 0.13 }), bias: 3 });
    };
    band(pts(z0, z1, -1.8, 3.6), graphite);
    band(pts(z0, z1, 1.5, 0.5), silver);
    for (let z = z0 + 2; z < z1 - 4; z += 6) band(pts(z, z + 2.5, -1.5, 2.9, 1.5), '#ffcb45');
    return m;
  }
  function knuckle(at, radius) {
    return move(lathe([[0, 0], [radius, 0], [radius, 1.3], [radius * 0.55, 1.3], [radius * 0.55, 2.2], [0, 2.2]], lite ? 8 : 14, 'steel'), {
      at, turn: [0, 0, -sign(at[0]) * PI / 2]
    });
  }


  // ---- The shin rails: one set is two bars, in the robot's own units round its own middle (34, 80, -14 on the left shin). ----
  const steelM = mats.metal('#91abbf', { metal: 0.69, gloss: 68 }), darkM = mats.plastic('#1b2027'), midM = mats.metal('#7f888e', { metal: 0.5 });
  const HOME = [34, 80, -14], BARS = sides.map(s => s * 13);
  const railBar = lazy(() => join(block(6, 58, 8, 'metal', { bevel: 1.1, y: -29, sides: { front: { d: alloy }, right: { d: alloy }, left: { d: alloy } } }), over(move(block(1.7, 49, 1, 'strip', { bevel: 0.3, y: -24.5 }), { at: [-1, 0, -4.2] }), 2),
    ...[-26.6, 26.6].map(y => over(move(lathe([[0, 0], [1.1, 0], [1.1, 0.7], [0, 0.9]], 8, 'bolt'), { at: [1.7, y, -4], turn: [-PI / 2, 0, 0] }), 2)), ...[-19, 19].map(y => move(block(4, 7, 7, darkM, { bevel: 1, y: -3.5 }), { at: [0, y, 6.4] }))));
  const railSet = lazy(() => join(...BARS.map(x => move(railBar(), { at: [x, 0, 0] }))));
  // The two bars of a set as places for railBar(), gap apart from the middle (13 at home; carried, they lie together).
  const twoBars = (at, R, gap, scale = 1) => sides.map(q => ({ at: add(at, app(R, [q * gap, 0, 0]), scale), R, scale }));
  const railLook = (on = 0, solid = 1) => ({ metal: solid >= 1 ? steelM : mat('#a9e4ff', { alpha: 0.3, emit: 0.55, spec: 1.2, gloss: 60, rim: 1.4 }), bolt: midM, strip: mat(tint('#fff4da', lime, on), { emit: 0.15 + 0.85 * on, spec: 0.3 }) });

  const ruby = art(320, 320, c => {
    c.translate(160, 160);
    disc(c, 0, 0, 159, fade(c, 0, -159, 0, 159, '#250422', '#ff254d', '#ff9359', '#500321'));
    ring(c, 0, 0, 143, '#ff918d', 7); scaleMarks(c, 92, 60, '#ffdac1', 33);
    disc(c, 0, 0, 91, fade(c, 0, -90, 0, 90, '#980737', '#fa1b2a', '#fff2aa'));
    poly(c, [[0, -125], [33, 0], [0, 124], [-33, 0]], '#190725');
    arc(c, 0, 0, 79, PI, PI * 1.77, '#fff4df', 7);
    disc(c, -54, -67, 24, white); disc(c, -20, -83, 8, white);
  });
  // ---- The Vaglass virus: a phage. A shell of black glass plates round something red, one eye, a ribbed tail with a needle,
  // six long legs that find their own footing. Units: the shell is about 50 tall; its middle is the origin; it looks to -z. ----
  const shellM = mat('#1b102a', { spec: 1.6, gloss: 60, metal: 0.55, rim: 1.1 }), jointM = mat('#3a0d18', { spec: 1, gloss: 40, metal: 0.3, rim: 1 }), coreM = mats.glow('#ff2a4a');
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
    const eye = join(lathe([[14, 0], [15, 2], [12.6, 5.4], [10.6, 5], [10, 1]], 20, shellM), move(ball(10.4, 'iris', lite ? 10 : 16, lite ? 5 : 8), { scale: [1, 0.42, 1], at: [0, 0.8, 0] }), over(move(block(2.6, 1.6, 12, 'slit', { bevel: 0.7 }), { at: [0, 4.4, 0] }), 4));
    return join({ V, F }, ball(15.6, 'core', lite ? 8 : 12, lite ? 4 : 8), move(eye, { at: [0, 2, -15.4], turn: [-PI / 2, 0, 0] }), lathe([[0, -31], [9, -31], [10.4, -28.6], [9, -25.6], [5, -23]].reverse(), 14, shellM), lathe(rib.reverse(), 12, jointM), lathe([[0, -68], [8.4, -67], [9.4, -64], [6, -61]], 6, shellM, { hard: true }), tube([[0, -62, 0], [0, -76, 0], [0, -90, 0]], u => 2 * (1 - u) + 0.2, 8, 'core'));
  });
  const FEM = 62, TIB = 92;
  const legUp = lazy(() => join(tube([[0, 0, 0], [0, FEM * 0.5, 0], [0, FEM, 0]], u => 3.6 - 1.2 * u, lite ? 5 : 8, shellM), move(tube([[0, 6, 0], [0, FEM - 6, 0]], 0.9, 5, 'core'), { at: [0, 0, -3] }), move(ball(4.4, jointM, lite ? 6 : 10, lite ? 3 : 6), { at: [0, FEM, 0] })));
  const legLow = lazy(() => join(tube([[0, 0, 0], [0, TIB * 0.35, 0], [0, TIB * 0.8, 0], [0, TIB, 0]], u => 3 * (1 - u) + 0.35, lite ? 5 : 8, shellM), move(ball(2.4, 'core', lite ? 5 : 8, lite ? 3 : 5), { at: [0, 0.5, 0] })));
  const along = (d, side) => { const y = norm(d), z = norm(cross(side, y)), x = cross(y, z); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; };
  const HIP = i => i * tau / 6 + tau / 12;
  // Its faces for a paint() list. w: { at, R (its up is R's y), s, feet: six world points, a, legs: how many are still on }.
  function phage(c, P, w, L, o = {}) {
    const { at, R = ID, s = 1, feet } = w, B = beams(L, P.pos), glass = o.glass || 0, clear = mat('#d8f6ff', { alpha: 0.6, spec: 1.6, gloss: 60, rim: 1.8, emit: 0.4 });
    const look = { core: glass ? mat(tint('#ff2a4a', '#dfffe0', glass), { emit: 1, alpha: 1 - 0.6 * glass }) : coreM, iris: glass ? clear : mats.glow(tint('#ff2a4a', '#ff6a5a', 0.4)), slit: glass ? clear : mats.glow('#1a0208') };
    const over1 = glass > 0.5 ? M => ({ V: M.V, F: M.F.map(f => typeof f.m === 'string' ? f : { ...f, m: clear }) }) : M => M;
    const out = faces(c, P, over1(phageBody()), { at, R, scale: s }, L, { look, beams: B, alpha: w.a ?? 1 });
    // The lens sits in the same depth queue as the shell and legs.
    const centre = add(at, app(R, [0, 2, -21]), s), normal = app(R, [0, 0, -1]);
    if (glass < 1 && dot(sub(P.pos, centre), normal) > 0) {
      const pt = (x, y) => add(centre, app(R, [x, y, 0]), s);
      const corners = [pt(-10, -10), pt(10, -10), pt(10, 10), pt(-10, 10)];
      const focus = P.proj(centre);
      if (focus && P.f * s / focus[2] > 0.45) out.push({ d: depthKey(P, centre) - 2 * s, draw() {
        c.save(); c.globalAlpha *= (1 - glass) * (w.a ?? 1);
        pin(c, P, corners, ruby(), { alpha: true, nu: 2, nv: 2 });
        c.restore();
      } });
    }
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
  const phageGlow = (c, P, w, a = 1) => { const e = P.proj(add(w.at, app(w.R || ID, [0, 2, -22]), w.s)); if (e) { const r = P.f / e[2] * w.s; glow(c, e[0], e[1], 59 * r, vir, 0.38 * a); glow(c, e[0], e[1], 18 * r, '#ff9279', 0.32 * a); } };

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
    const w = max(X, Y * 2.25) * 1.17;
    const x = -w - clamp(P.pos[0], -340, 340) * 0.25;
    full(c, X, Y, fade(c, 0, -Y * 1.3, 0, Y * 1.3, '#04101e', tint('#0b2c44', '#2a0f22', red), '#04101e'));
    for (let i = 0; i < 2; i++) {
      if (i && !red) continue;
      c.save(); c.globalAlpha *= i ? red : 1 - red;
      c.drawImage(aurora[i](), x, hz - 0.29 * w, w * 2, w * 0.58);
      c.restore();
    }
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
    const near1 = clamp(d / 900, 0.25, 1), Yv = v => up > 0 ? v : ROOF - v, air = tint('#0d3148', '#26101f', red), tone = (col, k = 1) => tint(air, col, fog * k), tip = tint('#8fdcf6', '#ff5a74', red), body = tint('#125583', '#90173c', red), foot = tint('#04121f', '#0d0510', red);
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
      if (px > 14 && px < 2400) {
        // The light runs along internal fins just inside the prism.
        poly(c, [at(0, 0.98), at(1, 0.98), p2, p3], rgba(tip, 0.7 * fog));
        poly(c, [at(0.7, 0.32), at(0.92, 0.37), at(0.92, 1), at(0.7, 1)], rgba(graphite, 0.29 * fog));
        line(c, [at(0.78, 1), at(0.78, 0.45), at(0.64, 0.38), at(0.64, 0.2)], rgba(tip, fog * 0.8), clamp(px * 0.014, 1, 4));
        if (px > 52) {
          poly(c, [at(0.09, 0.57), at(0.09, 0.87), at(0.29, 0.99), at(0.65, 0.99)], rgba(white, 0.1 * fog));
          for (let i = 0; i < 4; i++) {
            const y = 0.82 + i * 0.035;
            line(c, [at(0.8, y), at(0.9, y)], rgba(white, fog * 0.65), 1.5);
          }
        }
      }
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
    const z = r * k * 1.07;
    c.drawImage(optics(), -z, -z, z * 2, z * 2);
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
    c.save(); c.globalAlpha *= a; box(c, x0, ey - h / 2, w, h, fade(c, x0, ey - h / 2, x0 + w, ey + h / 2, rgba(tint('#0a1c2a', col, 0.2), 0.82), rgba('#0a1c2a', 0.72))); line(c, [[left ? x0 + w : x0, ey - h / 2], [left ? x0 + w : x0, ey + h / 2]], col, 5);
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
    let last, warmed = 0;
    const nextRoom = [chamber, deckPaint, collar];
    bodyPic(); // it takes the browser a moment to draw
    await play(sc, 46000, (b, c, t) => {
      last = [b, c];
      kit.cover(t >= 1.4, t > 45 ? 1600 : 0);
      if (warmed < nextRoom.length && t > 36 + warmed * 2) nextRoom[warmed++]();
      const show = rise(t, 0, 1.4), go = rise(t, 1.0, 3.6), hub = [lerp(start[0], cen[0], go), lerp(start[1], cen[1], go)], down = rise(t, 9.2, 12.2), press = rise(t, GO - 0.6, GO), spin = rise(t, 4.0, 5.2), spin2 = rise(t, GO, GO + 1.1);
      const kp = [lerp(hub[0], dock.at[0], down), lerp(hub[1], dock.at[1], down) + 26 * press], kz = lerp(lerp(k0, wide ? 1.0 : 1.35, go), dock.z, down);
      b.globalAlpha = c.globalAlpha = show;
      // a dark room of glass; the lock on the key's face leaves the key, grows, and is the way in
      if (t < IRIS + 3) {
        const scale = max(X / 800, Y / 490);
        b.drawImage(station(), -800 * scale, -490 * scale, 1600 * scale, 980 * scale);
        glow(b, hub[0], hub[1], 620, '#3f7fa0', 0.5 * go); for (let i = 0; i < 26; i++) { const x = (noise(i + 4) - 0.5) * X * 2.3 + 16 * sin(t * 0.2 + i), y = (noise(i + 9) - 0.5) * Y * 2.1, r = 18 + 62 * noise(i + 2); disc(b, x, y, r, rgba([ice, lime, '#5fa8d8'][i % 3], 0.05 + 0.06 * noise(i + 5))); ring(b, x, y, r, rgba(white, 0.06), 1.5); }
        for (let i = 0; i < 4; i++) {
          const u = rise(t, 1.2 + i * 0.5, 3.6 + i * 0.5) * (1 - rise(t, IRIS + 0.4, IRIS + 2));
          if (u <= 0) continue;
          const s = i % 2 ? 1 : -1, w = wide ? 300 : 230, h = wide ? 380 : 420;
          const x = hub[0] + s * (wide ? 430 + 250 * (i > 1) : 370 - 40 * (i > 1)) - w / 2;
          const y = hub[1] + (i > 1 ? 330 : -120) * (wide ? 0.3 : 1.35) - h / 2 + 60 * (1 - u);
          b.save(); b.globalAlpha *= (i > 1 ? 0.57 : 0.82) * u;
          b.drawImage(telemetry[i](), x, y, w, h);
          for (let j = 0; j < 5; j++) box(b, x + 24, y + h * (0.19 + j * 0.074), (w - 48) * (0.35 + 0.6 * noise(i * 7 + j)) * rise(t, 2 + j * 0.3, 3.2 + j * 0.3), 8, rgba(j === 1 ? lime : white, 0.65));
          b.restore();
        }
      }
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
      if (wa > 0) {
        c.save(); c.globalAlpha *= wa;
        const tx = wide ? 46 - X : -325, ty = -Y + (wide ? 41 : 98);
        box(c, tx, ty, 650, 104, fade(c, tx, ty, tx + 650, ty, rgba(graphite, wide ? 0.85 : 0), rgba(graphite, 0.8), rgba(graphite, 0)));
        c.shadowColor = graphite; c.shadowBlur = 5;
        text(c, wide ? 70 - X : 0, -Y + (wide ? 100 : 170), word, wide ? 44 : 52, white, { align: wide ? 'left' : 'center', weight: 300 }); box(c, wide ? 70 - X : -90, -Y + (wide ? 122 : 196), 180, 3, t > FOUND ? lime : ice); c.restore(); }
      const out = rise(t, 44.2, 45.9); if (out > 0) full(c, X, Y, rgba('#a9bfcb', out)); // the last sheet fills the view: Act 2 opens on it
      if (t > 45.96) b.globalAlpha = c.globalAlpha = 1;
    }).finished;
    if (last) keep(...last);
  }
  // Where they belong: a card of glass with the robot on it and its shins picked out.
  const bodyPic = lazy(() => model.drawing(root.SentaiRobot.render(33, { highlight: 33, accent: lime, cradle: false }), 400, 560));
  function partCard(c, from, [x, y], u) {
    const w = 300, h = 420, a = clamp(u * 2 - 1, 0, 1), end = [x, y + h * 0.4]; 
    disc(c, from[0], from[1], 6, lime); line(c, [from.slice(0, 2), [lerp(from[0], end[0], min(1, u * 2)), lerp(from[1], end[1], min(1, u * 2))]], lime, 2.4);
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; box(c, x, y, w, h, fade(c, x, y, x + w, y + h, 'rgba(210,240,255,.34)', 'rgba(16,44,62,.78)', 'rgba(60,110,140,.55)')); line(c, [[x, y + h], [x, y], [x + w, y], [x + w, y + h], [x, y + h]], rgba(white, 0.7), 2);
    c.drawImage(bodyPic(), x + 45, y + 12, 210, 294); text(c, x + 24, y + 350, 'Shin rails', 36, white, { weight: 600 }); text(c, x + 24, y + 390, 'Part 33, one for each leg', 21, limeH); c.restore();
  }
  // A layer on its way: a sheet of glass lying flat, with the sections of one set (or both) lit in it.
  function layerSheet(c, P, at, s, half, { a = 1, bad = 0, both = true, tip = 0, R: R0 } = {}) {
    if (a <= 0) return;
    const R = R0 || turn(tip, 0, tip * 0.7), pt = (x, y, z) => add(at, app(R, [x, y, z])), col = tint('#d6f4ff', vir, bad), h = 24 * s / 7, wx = both ? half + 34 * s : 26 * s;
    const q = space.face(c, P, [pt(-wx, 0, -h), pt(wx, 0, -h), pt(wx, 0, h), pt(-wx, 0, h)], z => fade(c, ...z[0], ...z[z.length - 1], rgba(white, 0.34 * a), rgba(col, 0.2 * a), rgba(white, 0.3 * a)), rgba(white, 0.85 * a), 2);
    if (!q) return;
    space.face(c, P, [pt(-wx, -1.6, -h), pt(wx, -1.6, -h), pt(wx, 0, -h), pt(-wx, 0, -h)], rgba(light(col, 0.4), 0.6 * a));
    for (const side of sides) {
      const led = tint(cyan, vir, bad);
      const edge = side * wx;
      space.seg(c, P, pt(edge * 0.96, 0, -h), pt(edge * 0.96, 0, h), rgba(led, a), 3);
      space.seg(c, P, pt(edge * 0.9, 0, -h), pt(edge * 0.9, 0, h), rgba(white, a * 0.8), 1);
    }
    for (const sx of both ? [-half, half] : [0]) for (const x of BARS) { const o = sx + x * s; space.face(c, P, [pt(o - 3 * s, 0.5, -4 * s), pt(o + 3 * s, 0.5, -4 * s), pt(o + 3 * s, 0.5, 4 * s), pt(o - 3 * s, 0.5, 4 * s)], rgba(tint(lime, vir, bad), 0.9 * a), rgba(white, 0.9 * a), 1.5); const m = P.proj(pt(o, 0, 0)); if (m) glow(c, m[0], m[1], 9 * s * P.f / m[2], tint(lime, vir, bad), 0.5 * a); }
  }

  // ---- Act 2, "Layer by layer" (54 s): the transfer room of the Energy Management Center. One round window opens on Hyper
  // Space, over two pads; the rails come through it a sheet at a time, and so does what is after them. ----
  const PADS = [[-78, 34, 0], [78, 34, 0]], RS = 2.5, WIN = [0, 352, 235], WR = 128, FOOTY = 34 + 29 * RS + 2;
  const tileM = mat('#7294aa', { spec: 0.55, gloss: 30, rim: 0.18 }), trimM = mats.metal('#7191a7', { metal: 0.45 }), deskM = mats.plastic('#2a333d');
  const pads = lazy(() => join(...PADS.map(p => move(join(lathe([[0, 0], [66, 0], [66, 9], [61, 14], [0, 14]], lite ? 20 : 36, tileM), move(lathe([[0, 0], [56, 0], [56, 14], [53, 20], [0, 20]], lite ? 20 : 36, trimM), { at: [0, 14, 0] })), { at: [p[0], 0, p[2]] }))));
  const windowRim = lazy(() => move(join(lathe([[WR + 4, 0], [WR + 22, 0], [WR + 26, 5], [WR + 26, 20], [WR + 16, 26], [WR, 22], [WR, 0]].reverse(), lite ? 32 : 44, tileM), over(lathe([[WR + 8, 24], [WR + 8, 27.5], [WR + 3, 27.5], [WR + 3, 23]].reverse(), lite ? 32 : 44, 'ringlight'), 3), ...Array.from({ length: 8 }, (_, i) => { const a = i * PI / 4 + PI / 8; return move(block(20, 9, 26, trimM, { bevel: 2.4 }), { at: [cos(a) * (WR + 15), 20, sin(a) * (WR + 15)], turn: [0, -a, 0] }); })), { at: WIN, turn: [-PI / 2, 0, 0] }));
  // A console of glass on a stalk for each partner.
  const desk = lazy(() => join(lathe([[0, 0], [17, 0], [17, 3], [5, 6], [4, 60], [9, 64], [0, 64]], lite ? 9 : 16, deskM), move(block(66, 4, 30, trimM, { bevel: 1.6 }), { at: [0, 64, 0], turn: [-0.25, 0, 0] })));
  const N2 = 14, STARTS = [1.6, 4.0, 6.2, 8.2, 10.0, 11.7, 13.4, 16.2, 20.4, 26.0, 28.6, 35.2, 38.4, 43.8]; // when each layer sets out from the window
  const LAND = s => s + 2.1, BAD = new Set([7, 8, 9, 11]);
  const roomLamps = o => lamps({ sky: '#e6f2f8', ground: '#8c979f', amb: lerp(0.62, 0.4, o.red), rim: '#ffffff', sun: { dir: [-0.25, 0.7, -0.65], col: tint('#ffffff', '#ffb8bc', o.red * 0.6), power: lerp(0.5, 0.3, o.red) },
    points: [{ at: [0, 300, 120], col: tint('#9fdcf6', vir, o.red), power: lerp(0.5, 0.85, o.red), reach: 250 }, { at: [0, 120, -60], col: lime, power: 0.5 * o.up, reach: 150 }] });
  // The transfer chamber. The porcelain shell, coolant banks behind
  // glass and gasket shadows share a single wall in the moving camera.
  function stud(c, x, y, r) {
    disc(c, x, y + r * 0.22, r * 1.16, '#385168');
    disc(c, x, y, r, fade(c, x, y - r, x, y + r, white, '#7795aa'));
    box(c, x - r * 0.5, y - r * 0.12, r, r * 0.24, ink);
  }
  function vent(c, x, y, w, h, n) {
    box(c, x, y, w, h, graphite);
    for (let i = 0; i < n; i++) {
      const z = y + h / n * i;
      box(c, x, z, w, h * 0.66 / n, fade(c, x, z, x, z + h / n, '#95b4c3', '#365064', ink));
    }
  }
  function bevel(c, x, y, w, h, depth, col) {
    poly(c, [[x, y + depth], [x + depth, y], [x + w - depth, y], [x + w, y + depth],
      [x + w, y + h - depth], [x + w - depth, y + h], [x + depth, y + h], [x, y + h - depth]], col);
  }
  const chamber = art(2700, 1440, c => {
    c.scale(1.5, 1.5); c.translate(900, 608); // origin at the centre of the glass
    box(c, -900, -608, 1800, 960, fade(c, 0, -608, 0, 352, graphite, '#183852', '#102538', '#07172b'));
    for (const s of sides) {
      c.save(); c.scale(s, 1);
      for (let i = 0; i < 5; i++) {
        c.save(); c.translate(i * 146, 0);
        box(c, 193, -538, 130, 860, fade(c, 193, 0, 323, 0, '#0b1e32', '#28516e', '#09192f'));
        // Tall insulated cylinders, ring manifolds and fluid level sight glass.
        for (const y of [-482, -107, 218]) {
          for (let j = 0; j < 4; j++) {
            const x = 200 + j * 31;
            box(c, x, y, 24, 260, fade(c, x, y, x + 24, y, '#071427', '#477488', '#133654', '#061425'));
            box(c, x + 5, y + 10, 2, 229, rgba(ice, 0.58));
            for (let f = 0; f < 5; f++) {
              box(c, x - 1, y + 36 * f + 11, 26, 6, ink); box(c, x - 1, y + 36 * f + 10, 26, 1, ice);
            }
            const high = 85 + 83 * noise(j + i * 5 + y);
            box(c, x + 11, y + 24, 7, 178, graphite);
            box(c, x + 12, y + 202 - high, 5, high, fade(c, x, y, x, y + 210, ice, '#2faccb', '#10608b'));
            for (let z = 0; z < 12; z++) box(c, x + 12, y + 35 + z * 13, 5, 2, '#173149');
          }
          for (const v of [y - 18, y + 191]) {
            box(c, 194, v, 129, 26, fade(c, 0, v, 0, v + 26, '#588699', '#26435d', graphite));
            box(c, 196, v + 7, 125, 1, '#5ca4c3');
            for (let j = 0; j < 9; j++) box(c, 205 + j * 12, v + 13, 7, 3, j % 4 ? '#356586' : lime);
          }
        }
        // Reflected overhead lamps on the glazing.
        poly(c, [[194, 149], [321, -159], [321, -73], [194, 227]], rgba(ice, 0.12));
        box(c, 192, -430, 130, 645, fade(c, 0, -430, 0, 220, '#071425', rgba('#4587a6', 0.14), rgba('#123e56', 0.1), '#0e2439'));
        box(c, 323, -580, 16, 930, fade(c, 323, 0, 339, 0, '#2e526a', silver, '#476980', graphite));
        box(c, 326, -320, 3, 492, cyan); hazeAt(c, 328, -63, 22, 310, cyan, 0.35);
        c.restore();
      }
      for (const y of [-340, -182, 157]) {
        const h = y === 157 ? 25 : 19;
        box(c, 155, y, 746, h, fade(c, 0, y, 0, y + h, silver, '#51687d', '#142438', '#050d1a'));
        box(c, 156, y + 3, 746, 2.5, white);
        for (let j = 0; j < 10; j++) box(c, 234 + j * 71, y + h - 8, 56, 2, '#5dbcd7');
      }
      // Buttresses cut around the port. A thin, warm service strip sits
      // in the reveal, set back from the blue work lights.
      const spine = [[0, -530], [94, -530], [94, -259], [214, -139], [214, 148], [110, 252], [110, 352], [0, 352]];
      poly(c, spine, fade(c, 0, 0, 213, 0, '#4b758d', graphite, '#436783', '#0c1d30'));
      line(c, spine.slice(1, 7), '#071527', 18);
      line(c, spine.slice(1, 7), '#ffaa56', 3);
      line(c, spine.slice(1, 7), '#fff0be', 1.2);
      const plate1 = spine.map(([x, y]) => [x === 0 ? x : x - 15, y]);
      poly(c, plate1, fade(c, 0, -288, 0, 280, '#3a5568', '#fbffff', '#829fb5', '#e0ebef', '#34506a'));
      line(c, plate1.slice(1, 7), white, 2);
      for (let j = 0; j < 12; j++) {
        const y = j * 22 - 128;
        box(c, 171, y, 18, 18, '#4d687a'); box(c, 173, y + 1, 14, 16, '#122235');
        box(c, 177, y + 3, 6, 11, j % 3 ? '#8bafc2' : cyan);
      }
      vent(c, 24, -195, 95, 24, 5); vent(c, 15, 173, 87, 21, 5);
      for (let j = 0; j < 6; j++) {
        const x = 129 + j * 131;
        bevel(c, x, 205, 128, 139, 9, '#466176');
        bevel(c, x + 2, 207, 124, 135, 8, fade(c, 0, 206, 0, 341, '#c2d9e4', '#7999ae', '#405568'));
        bevel(c, x + 12, 218, 105, 104, 6, '#263b4e');
        bevel(c, x + 15, 221, 99, 98, 5, fade(c, 0, 220, 0, 318, '#4e728b', '#9ab6c4', '#6d889c'));
        vent(c, x + 25, 232, 79, 23, 5);
        box(c, x + 24, 304, 77, 3, '#d0e3eb');
        stud(c, x + 10, 213, 2.6); stud(c, x + 117, 331, 2.6);
      }
      box(c, 0, 328, 900, 24, ink);
      box(c, 0, 340, 900, 5, '#c7ffff'); hazeAt(c, 322, 338, 621, 24, cyan, 0.44);
      c.restore();
    }
    bevel(c, -79, -530, 158, 274, 12, ink);
    vent(c, -58, -489, 116, 168, 22);
    box(c, -57, -293, 114, 5, ice);
    // Alignment rail behind the falling slices.
    bevel(c, -108, 158, 216, 170, 18, graphite);
    bevel(c, -104, 160, 208, 165, 16, fade(c, -105, 0, 106, 0, '#102334', '#436278', '#163046', '#44647b', '#142234'));
    for (const s of sides) {
      vent(c, s * 59 - 25, 177, 50, 21, 5);
      for (const x of [42, 95]) {
        box(c, s * x - 4, 206, 8, 115, '#0c1c2a');
        box(c, s * x - 1, 207, 2, 110, '#afedff');
      }
      for (let j = 0; j < 8; j++) box(c, s * 69 - 16, 216 + j * 13, 32, 2, '#6b8495');
    }
    crosshair(c, 0, 247, 17, '#89adbb');
    text(c, 0, 294, 'EMC', 15, ice, { align: 'center', weight: 700 });
    c.save(); c.translate(-900, -608); brushed(c, 1800, 960, 9200, 0.05); c.restore();
    for (const [r, col, w] of [[163, ink, 16], [169, white, 2], [161, '#7895a6', 7], [157, graphite, 6]]) ring(c, 0, 0, r, col, w);
    scaleMarks(c, 159, 120, '#0c2237', 5);
    for (let i = 0; i < 12; i++) {
      c.rotate(PI / 6);
      arc(c, 0, 0, 155, 0.05, 0.47, cyan, 1.8);
      stud(c, 0, -162, 3);
    }
  });

  const deckPaint = art(2112, 1276, c => {
    c.scale(1.1, 1.1); c.translate(960, 260);
    box(c, -960, -260, 1920, 1160, fade(c, 0, -260, 0, 900, '#263e52', '#89aabb', '#587289', '#36475c'));
    // Soft, stretched reflection of the observation gallery.
    c.save(); c.scale(1, -0.55); c.globalAlpha = 0.28;
    c.drawImage(chamber(), -900, -352, 1800, 960); c.restore();
    for (let i = -10; i <= 10; i++) {
      box(c, i * 96, -260, 1, 1160, '#395465'); box(c, i * 96 + 1, -260, 1, 1160, '#a0b7c2');
      box(c, -960, 96 * i, 1920, 1, '#526779'); box(c, -960, 96 * i + 1, 1920, 1, '#bacfd6');
    }
    disc(c, 0, 0, 209, fade(c, 0, -210, 0, 210, '#c7dde5', '#6b90a4', '#becfd8'));
    for (const [r, w, col] of [[331, 14, ink], [335, 2, silver], [212, 8, ink], [205, 6, graphite], [191, 4, '#3c5569'], [166, 2, silver]]) ring(c, 0, 0, r, col, w);
    for (const s of sides) {
      ring(c, s * 78, 0, 71, '#365265', 7); ring(c, s * 78, 0, 76, ice, 2);
      hazeAt(c, s * 230, 51, 40, 228, '#d4ffff', 0.43);
    }
    scaleMarks(c, 175, 120, ink, 10);
    for (let i = 0; i < 16; i++) {
      c.rotate(tau / 16); arc(c, 0, 0, 331, 0.052, 0.32, cyan, 2.4);
      stud(c, 0, 194, 3.5); stud(c, 0, 330, 4.5);
      for (let j = 0; j < 4; j++) box(c, 218, j * 5, 19, 3, j % 2 ? graphite : '#feb750');
      line(c, [[279, -1], [253, -1], [245, 7], [245, 37]], '#41647b', 2);
    }
  });
  const collar = art(960, 960, c => {
    c.translate(480, 480); c.scale(3, 3); c.lineCap = 'butt';
    const metal = fade(c, -112, -136, 105, 153, '#122d43', '#a7d0dd', white, '#617e90', '#bdd3e0', '#536880', '#253952');
    ring(c, 0, 0, 142, metal, 17);
    ring(c, 0, 0, 147, '#142837', 6); ring(c, 0, 0, 138, ink, 1.4);
    for (let i = 0; i < 8; i++) {
      c.rotate(PI / 4);
      arc(c, 0, 0, 147, -0.29, 0.29, '#32768d', 3);
      arc(c, 0, 0, 147, -0.24, 0.24, '#d9ffff', 1.5);
      for (const k of sides) stud(c, k * 26, 139, 1.9);
      c.save(); c.rotate(PI / 8);
      bevel(c, -8, 134, 16, 18, 3, graphite); bevel(c, -7, 135, 14, 16, 2, '#667b8e');
      vent(c, -5, 137, 10, 6, 3); box(c, -4, 146, 8, 2, sun);
      c.restore();
    }
    scaleMarks(c, 139, 160, ink, 4);
  });
  function padLights(c, P, o) {
    const col = tint(tint(cyan, lime, o.up), vir, o.red);
    for (const [x] of PADS) {
      const front = atan2(P.pos[2], P.pos[0] - x), pick = (a, r, y) => [x + cos(a) * r, y, sin(a) * r];
      for (let i = 0; i < 32; i++) {
        const a = i * tau / 32, b = a + tau / 32;
        if (cos(a - front) < 0.05) continue;
        const band = (r, l, h, tone, gap = 0) => space.face(c, P, [pick(a + gap, r, l), pick(b - gap, r, l), pick(b - gap, r, h), pick(a + gap, r, h)], tone);
        band(65.8, 2, 8, ink);
        band(66, 4, 6, i % 4 ? col : '#46617b', 0.009);
        band(56, 14, 23, graphite); band(56, 19, 21, silver, 0.014);
        band(56, 24, 27, i % 4 ? col : sun, 0.005);
      }
      for (const r of [49, 43, 23]) space.ringOn(c, P, x, 0, r, r === 43 ? col : graphite, max(1, 1.8 * P.f / hypot(...P.pos)), 34.2, 40);
    }
  }


  function roomBack(c, P, X, Y, o) {
    const Z = 260;
    full(c, X, Y, fade(c, 0, -Y, 0, Y, '#061522', ink, '#496073'));
    const alarm = o.red;
    ground(c, P, X, Y, deckPaint(), 960, -900, Z, 0);
    // Re-use the paint with a wash from the room's current lights.
    const wall = [[-900, 0, Z], [900, 0, Z], [900, 960, Z], [-900, 960, Z]];
    pin(c, P, wall, chamber(), { nu: lite ? 8 : 13, nv: 8 });
    if (alarm) {
      full(c, X, Y, rgba('#450d29', alarm * 0.37));
      space.face(c, P, wall, rgba(vir, alarm * 0.15));
    }
    const q = P.proj(WIN);
    if (q) hazeAt(c, q[0], q[1], 395 * P.f / q[2], 303 * P.f / q[2], tint(cyan, vir, alarm), 0.12 + 0.25 * alarm);
    for (const s of sides) {
      const x = s * 211, col = tint(cyan, '#ff584a', alarm);
      space.seg(c, P, [x, 206, Z - 1], [x, 488, Z - 1], col, 3);
      const p = P.proj([x, 352, Z - 1]);
      if (p && abs(p[0]) < X + 125) hazeAt(c, p[0], p[1], 32 * P.f / p[2], 246 * P.f / p[2], col, 0.48);
    }
    space.ringOn(c, P, 0, 0, 205, tint(lime, vir, alarm), 4 * P.f / hypot(...P.pos), 0.5, 80);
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
    const p = (x, y) => [x * 160, WIN[1] + y * 160, WIN[2] - 26.5];
    pin(b, P, [p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)], collar(), { nu: 5, nv: 5, alpha: true });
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
  function paneEtch(c, w, h, ok) {
    const col = ok ? '#215931' : '#8b022d';
    box(c, 0, 0, w, h, fade(c, 0, 0, w, h, rgba(col, 0.6), rgba(col, 0.08), rgba(col, 0.44)));
    box(c, w * 0.04, h * 0.68, w * 0.92, h * 0.28, ok ? rgba(white, 0.6) : rgba(virD, 0.74));
    rect(c, 3, 3, w - 6, h - 6, rgba(white, 0.53), 0.85);
    for (let i = 0; i < 3; i++) box(c, 6 + i * 6, 6, 4, 2, white);
  }
  const errFace = i => (c, w, h) => { paneEtch(c, w, h, false); warnSign(c, w / 2, h * 0.4, w * 0.24, white); text(c, w / 2, h * 0.84, errWords[i % errWords.length], w * 0.17, white, { align: 'center', weight: 600 }); };
  const okFace = i => (c, w, h) => { paneEtch(c, w, h, true); tickSign(c, w / 2, h * 0.42, w * 0.22, '#1c5a2a'); text(c, w / 2, h * 0.86, 'Clear', w * 0.17, '#1c4a26', { align: 'center', weight: 600 }); };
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
      kit.cover(true, t > 53 ? 1600 : 0);
      const P = lens(dolly([[0, start], [1.2, both, 4.6], [7.2, all, 4.4], [14.4, upW, 3.2], [19.6, left, 2.8], [26.2, wideR, 2.2], [33.6, upW, 2.2], [40.4, all, 2.8], [44.6, both, 3], [47.4, done, 2.4], [50.0, floorS, 2.2]], t), 6);
      const near = rise(t, 13, 24) * 0.86 + 0.14 * rise(t, 24, 27), shut = rise(t, 42.4, 46.2), won = rise(t, 46.6, 48.4), red = rise(t, 14.5, 20) * (1 - 0.55 * rise(t, RUN[0] + 1, RUN[1] + 1)) * (1 - rise(t, 45, 47.4)), up = won;
      const o = { red, near: t > 12.6 ? near : 0, shut, up, L: null }, L = roomLamps(o); o.L = L; const B = beams(L, P.pos), items = [];
      roomBack(b, P, X, Y, o); windowOn(b, c, P, X, Y, t, o);
      draw(b, P, pads(), {}, L); padLights(b, P, o);
      // the partners at their desks, either side of the window; they look from the glass to the pads and back
      [[-250, 150, 0.6], [-352, 70, 0.95], [262, 150, -0.6]].forEach(([x, z, yaw], i) => { if (!seen(P, [x, 90, z], 130, X, Y)) return; const place = { x, y: 0, z, yaw, scale: 0.66 }, busy = 0.12 * sin(t * (2.2 + i * 0.3) + i), hail = rise(t, 48 + i * 0.25, 49 + i * 0.25), pose = blend({ chest: [0.12, 0, 0], head: [0.12, 0.35 * sin(t * 0.5 + i * 2), 0], armL: [0.75 + busy, 0, 0.12], foreL: [0.75, 0, 0], armR: [0.75 - busy, 0, -0.12], foreR: [0.75, 0, 0] }, rig.poses.victory, hail), front = turn(0, yaw, 0), dp = add([x, 0, z], app(front, [0, 0, -44]));
        spill(b, P, [x, 0.6, z], 40, black, 0.4, 'source-over'); partners[i].draw(b, P, place, pose, t, { L, fine: lite ? 300 : 170, lean: lite }); draw(b, P, desk(), { at: dp, turn: [0, yaw, 0] }, L); pane(b, P, add(dp, [0, 88, 0]), 60, 38, { yaw, pitch: -0.25, col: tint(ice, vir, red * 0.8), a: 0.9, body: 0.3, paint: (q, w, h) => { for (let j = 0; j < 4; j++) box(q, 6, 7 + j * 7, (w - 14) * (0.3 + 0.6 * noise(j + i * 5 + floor(t / 3))), 2.4, rgba(white, 0.8)); } }); });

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
        items.push({ d: depthKey(P, at), draw: () => pane(b, P, at, p.w, p.w * 1.12, { yaw, col: vir, back: lime, body: 0.56, a: inn * (1 - gone), paint: errFace(i), paintBack: okFace(i) }) }); });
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
      for (const [i, pl, pose, a] of men) { if (!seen(P, [pl.x, pl.y + 90, pl.z], 120, X, Y)) continue; if (a) { items.push({ d: rig.depthOf ? rig.depthOf(P, pl) : depthKey(P, [pl.x, 90, pl.z]), draw: () => busters[i].draw(b, P, pl, pose, t, { L, fine: 500, lean: true, alpha: a }) }); continue; } if (pl.y < 60) busters[i].shadow(b, P, pl, pose, L, { a: 0.3, size: 0.12 }); items.push({ d: depthKey(P, [pl.x, pl.y + 90, pl.z]), draw: () => busters[i].draw(b, P, pl, idle(pose, t, i * 2, 0.5), t, { L, fine: lite ? 310 : 170 }) }); }
      paint(items);
      if (won > 0) for (const p of PADS) { const q = P.proj([p[0], p[1] + 72, p[2]]); if (q) glow(c, q[0], q[1], 190 * P.f / q[2], lime, 0.3 * won); }
      motes(c, P, t, 60, [-330, 330, 20, 420, -260, 220], tint('#e8f8ff', '#ffb0b8', red), 1.3, 0.6, [0, 6, 0]);

      // how far along it is
      const pct = t < 1 ? 0 : t > LAND(STARTS[13]) + 0.45 ? 100 : min(98, round(100 * STARTS.reduce((s, q) => s + phase(t, LAND(q) - 0.4, LAND(q) + 0.5) / N2, 0))), ha = gate(t, 1.4, 2.4, 49.6, 50.4), hy = -Y + (wide ? 46 : 120);
      if (ha > 0) {
        c.save(); c.globalAlpha *= ha;
        const w = wide ? 420 : 560, h = wide ? 118 : 150, k = h / 118;
        const col = tint(won > 0.5 ? lime : cyan, vir, red);
        bevel(c, -w / 2, hy, w, h, 14, rgba(graphite, 0.94));
        bevel(c, 3 - w / 2, hy + 3, w - 6, h - 6, 12, fade(c, -w / 2, hy, w / 2, hy + h, '#376482', '#102539', '#214054'));
        box(c, 20 - w / 2, hy, w - 40, 3, col);
        text(c, 24 * k - w / 2, hy + 45 * k, won > 0.5 ? 'Transfer complete' : 'Transfer', 28 * k, white, { weight: 500 });
        text(c, w / 2 - 24 * k, hy + 50 * k, pct + '%', 42 * k, white, { align: 'right', weight: 400 });
        const step = (w - 48 * k) / N2;
        for (let i = 0; i < N2; i++) {
          const x = -w / 2 + 24 * k + i * step, y = hy + 72 * k, on = i < nL;
          box(c, x, y, step - 5, 22 * k, on ? tint(lime, vir, badOf(i)) : '#547185');
          box(c, x, y, step - 5, 3, rgba(white, 0.5));
        }
        c.restore();
      }

      // what fell off when the iris shut: a claw's length of it, then six small legs, then it is gone under the door
      const w0 = t - 48.6; if (w0 > 0) { const st = rise(t, 50.6, 52), go = phase(t, 52.2, 54), at = [lerp(150, 300, go * go), lerp(5, 11, st), lerp(-60, -300, go * go)], R = turn(0, 0.9 - 2.8 * rise(t, 51.8, 52.6), 0), V = { at, R, s: 0.17 }; V.feet = footing(at, R, V.s, { drop: 64 * st + 6, spread: lerp(30, 84, st), ph: t * 2.4, st: go > 0 ? 70 : 0, lift: 26 }); spill(b, P, [at[0], 0.6, at[2]], 26, black, 0.5, 'source-over'); spill(b, P, [at[0], 0.7, at[2]], 44, vir, 0.4 * st); paint(phage(c, P, V, L)); phageGlow(c, P, V, st); }
      const dark = rise(t, 53.2, 54); if (dark > 0) full(c, X, Y, rgba('#0a1218', dark)); const open = 1 - rise(t, 0, 1.3); if (open > 0) full(c, X, Y, rgba('#a9bfcb', open));
    }, () => { for (const p of pieces) p.style.visibility = ''; });
    return job.stop;
  }

  // Clean glass in morning light. Paint the distant business district
  // as one hazy strip. The real, infectable windows are all in front.
  const skyline = art(2560, 384, (c, w, h) => {
    for (let n = 0; n < 3; n++) {
      const glass = ['#98b5d3', '#799bbc', '#6088a5'][n];
      for (let i = 0; i < 154; i++) {
        const k = n * 173 + i, x = i * 17, width = 11 + noise(k * 8) * 49;
        const height = 55 + pow(noise(k + 11), 2.7) * 150 + 102 * sin(i * 0.099) ** 4 - n * 26;
        const y = h - height;
        box(c, x, y, width, height, fade(c, x, y, x, h, glass, '#ccdfed'));
        box(c, x + width * 0.74, y, width * 0.26, height, rgba(white, 0.45));
        for (let j = y + 6; j < h; j += 6) box(c, x + 2, j, width * 0.64, 1, rgba(white, 0.38));
        if (k % 3) box(c, x + 6, y - 6, width * 0.5, 6, glass);
        if (k % 5 === 0) box(c, x + 9, y - 32, 1.7, 32, glass);
        box(c, x, y, width, 2, white);
      }
    }
  });

  // Glazed curtain walls. Deep blue interiors, bands of slatted blinds,
  // reflected high clouds and a continuous lobby at street level.
  const elevation = seq(4, n => art(360, 768, (c, w, h) => {
    const col = ['#15517a', '#125364', '#3b5273', '#225787'][n];
    box(c, 0, 0, w, h, fade(c, 0, 0, 0, h, col, '#aecbdb', '#48799e', '#0c2538'));
    for (let i = 0; i < 16; i++) {
      for (let j = 0; j < 10; j++) {
        const x = j * 36, y = i * 44, q = noise(i * 17 + j * 13 + n * 300);
        box(c, x, y, 35, 43, rgba(q < 0.48 ? graphite : '#d5f3ff', 0.09 + 0.47 * abs(0.5 - q)));
        if (q > 0.49) {
          for (let k = 0; k < 3 + q * 5; k++) box(c, x, y + 7 + 3 * k, 35, 1, rgba(white, 0.33));
        }
        if (q > 0.83) box(c, x + 3, y + 5, 29, 2, '#ffe8bf');
        box(c, x, y + 2, 34, 2, rgba(ink, 0.47));
      }
    }
    for (let i = 0; i < 60; i++) hazeAt(c, noise(i * 3 + n) * w, 278 - i * 3 + 72 * sin(i * 0.55), 47 + i, 18 + i * 0.26, ice, 0.16);
    poly(c, [[0, 0], [272, 0], [0, 510]], rgba(white, 0.21));
    poly(c, [[295, 0], [320, 0], [0, 587], [0, 550]], rgba(white, 0.16));
    for (let i = 0; i < 17; i++) {
      box(c, 0, i * 44, w, 3, rgba(ink, 0.66)); box(c, 0, i * 44, w, 1, silver);
    }
    for (let i = 0; i <= w; i += 36) {
      box(c, i - 2, 0, 4, h, '#3c5668'); box(c, i - 1, 0, 1.5, h, ice);
    }
    box(c, 0, 704, w, 64, '#122534');
    for (let j = 0; j < 10; j++) {
      const x = j * 36;
      box(c, x + 1, 713, 33, 50, fade(c, x, 714, x, 762, graphite, '#2d5267', '#0e2c40'));
      box(c, x + 2, 726, 31, 2, sun);
      box(c, x + 4, 745, 28, 5, j % 3 ? '#326581' : '#84b4cc');
      box(c, x, 712, 3, 53, '#8eacbb');
    }
    for (const x of [0, 345, 64 * n + 55]) {
      box(c, x, 0, 16, 768, fade(c, x, 0, x + 16, 0, white, '#91a7b7', '#45677d', '#283d49'));
      box(c, x + 4, 0, 2, 768, ice);
    }
    for (const y of [0, 700]) {
      box(c, 0, y, w, 13, fade(c, 0, y, 0, y + 13, white, '#8db1c3', '#243f57'));
      box(c, 0, y + 14, w, 6, rgba(ink, 0.65));
    }
  }));
  // Small details that sit over the red *and* restored panes. Keep
  // the warning triangles and colour front easy to read at street level.
  function mullions(c, at, quad, a, b, H, style, haze, size) {
    const p = (u, v) => at(lerp(a, b, u), v);
    const k = (1 - haze) * clamp((size - 28) / 84, 0, 1);
    if (!k) return;
    const lip = 7 / H;
    for (const y of [0.99 - lip, 0.065, 0.38 + 0.13 * style]) {
      poly(c, quad(a, b, y, y + lip), rgba(ink, 0.58 * k));
      poly(c, quad(a, b, y + lip * 0.45, y + lip), rgba(white, 0.63 * k));
    }
    for (const x of [0.035, 0.965]) {
      poly(c, [p(x - 0.023, 0), p(x + 0.017, 0), p(x + 0.017, 1), p(x - 0.023, 1)], rgba(ink, 0.57 * k));
      poly(c, [p(x - 0.023, 0), p(x, 0), p(x, 1), p(x - 0.023, 1)], rgba(ice, 0.69 * k));
    }
    poly(c, [p(0.04, 0.15), p(0.14, 0.15), p(0.72, 0.98), p(0.44, 0.98)], rgba(white, 0.115 * k));
  }
  // Garden terraces, fan housings and photovoltaic arrays in the pullback.
  const terraces = seq(4, n => art(400, 400, (c, w, h) => {
    box(c, 0, 0, w, h, '#9baebb');
    for (let i = 0; i < w; i += 25) {
      box(c, i, 0, 1, h, '#627b8e'); box(c, 0, i, w, 1, '#677c93');
    }
    for (const s of sides) {
      c.save(); c.translate(200, 200); c.rotate(s < 0 ? PI : 0);
      const planted = (s === 1 && n < 2) || n === 1;
      if (planted) {
        box(c, -186, -186, 372, 92, '#425e48');
        for (let i = 0; i < 230; i++) {
          const x = noise(i * 5 + 1) * 357 - 178, y = noise(i * 9) * 71 - 175;
          const r = 6 + noise(i * 6) * 9;
          disc(c, x + 3, y + 4, r, '#224841');
          disc(c, x, y, r, fade(c, x, y - r, x, y + r, i % 3 ? '#c2d971' : '#83c789', '#337553'));
        }
      } else {
        box(c, -179, -168, 354, 90, '#647789');
        box(c, -180, -179, 350, 88, '#365272');
        for (let j = 0; j < 2; j++) for (let i = 0; i < 8; i++) {
          const x = -178 + i * 43, y = -177 + j * 42;
          box(c, x, y, 41, 40, fade(c, x, y, x + 36, y + 39, '#6294b8', '#1c3658'));
          rect(c, x, y, 41, 40, ice);
          for (let f = 0; f < 3; f++) box(c, x + f * 12 + 7, y, 1, 40, '#77a4c2');
        }
      }
      box(c, -166, -56, 82, 124, '#587285');
      box(c, -171, -65, 82, 124, white);
      for (const y of [-33, 26]) {
        disc(c, -131, y, 28, '#364f62'); ring(c, -131, y, 19, '#7893a2', 6);
        for (let j = -2; j <= 2; j++) box(c, -154, y + j * 9, 46, 3, '#b3c5ce');
      }
      c.restore();
    }
    rect(c, 5, 5, 390, 390, '#566b7c', 10); rect(c, 2, 2, 396, 396, white, 5);
    brushed(c, w, h, 4300, 0.09);
  }));

  const pavement = art(388, 1200, (c, w, h) => {
    box(c, 0, 0, w, h, '#586c80');
    for (let i = 0; i < 4; i++) {
      const x = 29 + 95 * i;
      box(c, x - 29, 0, 95, h, fade(c, x - 29, 0, x + 66, 0, '#5c6d7e', '#485969', '#657987', '#465969', '#586b81'));
    }
    brushed(c, w, h, 28000, 0.055);
    for (let i = 0; i < 13500; i++) box(c, noise(i) * w, noise(19 * i) * h, 2, 2, rgba(i % 2 ? white : graphite, 0.23));
    for (const x of [16, w - 21]) {
      box(c, x, 0, 5, h, '#f2bf64');
      for (let y = 0; y < h; y += 112) box(c, x + 3, y, 3, 10, white);
    }
    for (let y = 0; y < h; y += 600) {
      box(c, 0, y + 54, w, 5, '#dce3de');
      for (let x = 14; x <= 364; x += 28) box(c, x, y + 78, 15, 56, rgba(white, 0.8));
      for (const x of [68, 193, 316]) {
        poly(c, [[x, y + 258], [x + 24, y + 321], [x + 7, y + 308], [x + 7, y + 381], [x - 7, y + 381], [x - 7, y + 308], [x - 24, y + 321]], '#bfd1d6');
      }
      for (const x of [0, 364]) vent(c, x, y + 410, 24, 60, 9);
    }
  });
  const plazaArt = art(1728, 1728, (c, w) => {
    c.translate(w / 2, w / 2); c.scale(2, 2); c.lineCap = 'butt';
    disc(c, 0, 0, 431, fade(c, 0, -430, 0, 430, '#658092', '#c7d4de', '#8ba1ac'));
    for (let i = 0; i < 64; i++) {
      c.rotate(tau / 64);
      line(c, [[45, 0], [429, 0]], '#66839a', 0.8);
      line(c, [[45, 1], [429, 1]], white, 0.44);
      arc(c, 0, 0, 390, 0.002, 0.096, i % 2 ? '#5a788f' : '#7f97a8', 52);
      arc(c, 0, 0, 315, 0.012, 0.086, i % 4 ? '#c2d5df' : '#607d8f', 19);
      if (!(i % 8)) {
        poly(c, [[334, 0], [354, -14], [354, 14]], white);
        for (let k = -4; k < 5; k++) box(c, 368, 6 * k, 42, 4, k % 2 ? '#f6bd57' : '#233b4a');
      }
    }
    for (const r of [116, 144, 171, 234, 261, 367, 422]) ring(c, 0, 0, r, '#486275', 4);
    for (let i = 0; i < 4; i++) {
      c.rotate(PI / 2);
      arc(c, 0, 0, 242, 0.19, 1.38, '#36566c', 12);
      arc(c, 0, 0, 242, 0.19, 1.38, ice, 5);
      box(c, 112, -9, 317, 18, '#526676');
      box(c, 112, -5, 317, 10, silver);
    }
    scaleMarks(c, 270, 160, '#516475', 18); scaleMarks(c, 186, 100, '#427089', 21);
    disc(c, 0, 0, 113, '#577289'); crosshair(c, 0, 0, 74, silver);
    c.translate(-432, -432); brushed(c, 864, 864, 12000, 0.054);
  });
  // A low lens can straddle a road tile. Subdivide in depth before
  // projecting, so crossing the near plane never cuts off the crosswalk
  // under the camera. Distant blocks generally take a single draw.
  function ground(c, P, X, Y, pic, half, z0, z1, y, alpha = false) {
    const x = (X + 24) / P.f, h = (Y + 24) / P.f;
    const point = (u, v) => P.view([(2 * u - 1) * half, y, lerp(z1, z0, v)]);
    const split = (u, v, w, d, n) => {
      const q = [point(u, v), point(u + w, v), point(u + w, v + d), point(u, v + d)];
      if (q.every(p => p[2] < P.near) || q.every(p => p[0] < -x * p[2]) || q.every(p => p[0] > x * p[2]) ||
          q.every(p => p[1] < -h * p[2]) || q.every(p => p[1] > h * p[2])) return;
      const z = q.map(p => p[2]), dz = max(...z) - min(...z);
      const du = 2 * half * w, dv = (z1 - z0) * d;
      const err = P.f * dz * max(du, dv) / max(1, max(...z) ** 2);
      if (n < 18 && (min(...z) <= P.near || err > (lite ? 25 : 14))) {
        if (du >= dv) {
          split(u, v, w / 2, d, n + 1); split(u + w / 2, v, w / 2, d, n + 1);
        } else {
          split(u, v, w, d / 2, n + 1); split(u, v + d / 2, w, d / 2, n + 1);
        }
      } else if (min(...z) > P.near) {
        model.sew(c, q.map(P.screen), pic, u * pic.width, v * pic.height, w * pic.width, d * pic.height, alpha);
      }
    };
    split(0, 0, 1, 1, 0);
  }
  function roadPaint(c, P, X, Y) {
    for (const s of sides) for (let i = 0; i < 8; i++) {
      const lo = s < 0 ? -1040 - 600 * i : 440 + 600 * i;
      if (seen(P, [0, 0, lo + 300], 332, X, Y)) ground(c, P, X, Y, pavement(), 92, lo, lo + 600, 0.22);
    }
    if (seen(P, [0, 0, 0], 460, X, Y)) ground(c, P, X, Y, plazaArt(), 432, -432, 432, 0.3, true);
  }

  // ---- Act 3's city: the same streets, real, on a clear morning, all curtain wall. The virus takes a facade pane by pane and
  // the clean signal gives it back the same way. ----
  const SUN = norm([-0.36, 0.84, -0.42]), hex = q => '#' + q.map(v => clamp(round(v * 255), 0, 255).toString(16).padStart(2, '0')).join('');
  const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  // The sky's colour at a height e (-1 to 1), for the sky itself and for what a pane reflects; clear 0 is the virus's dull air.
  function skyAt(e, clear) {
    const h = lerp3([0.96, 0.73, 0.67], [0.98, 0.96, 0.88], clear), z = lerp3([0.20, 0.21, 0.40], [0.05, 0.36, 0.76], clear), g = lerp3([0.36, 0.35, 0.39], [0.36, 0.56, 0.72], clear);
    return e > 0 ? lerp3(h, z, pow(min(1, e * 1.15), 0.62)) : lerp3(g, h, exp(e * 7));
  }
  const GLASS = [[0.80, 0.93, 1.0], [0.84, 0.98, 0.96], [0.95, 0.97, 1.0], [0.70, 0.84, 0.95], [0.9, 0.92, 0.94]];
  // W: { clear 0-1, state(x, y, z, seed) -> [taken 0-1, just being given back 0-1] }.
  function glassTower(c, P, b, W, d, X, Y) {
    const E = P.pos, H = b.h, cl = W.clear, style = floor(noise(b.seed + 4) * 4), tn = GLASS[floor(noise(b.seed) * 5)], haze = clamp((d - 900) / 5200, 0, 0.72), hz = skyAt(0.02, cl), px = P.f / d;
    const walls = [[b.x0, b.z0, b.x1, b.z0, [0, 0, -1]], [b.x1, b.z1, b.x0, b.z1, [0, 0, 1]], [b.x0, b.z1, b.x0, b.z0, [-1, 0, 0]], [b.x1, b.z0, b.x1, b.z1, [1, 0, 0]]];
    for (const [xa, za, xb, zb, n] of walls) {
      if ((E[0] - xa) * n[0] + (E[2] - za) * n[2] <= 0) continue;
      const va = P.view([xa, 0, za]), vb = P.view([xb, 0, zb]), vt = P.view([xa, H, za]), vu = sub(vb, va), vw = sub(vt, va), near = P.near + 1;
      let u0 = 0, u1 = 1; for (const v of [0, 1]) { const z0 = va[2] + vw[2] * v, dz = vu[2]; if (abs(dz) < 1e-6) { if (z0 <= near) u1 = -1; } else { const q = (near - z0) / dz; if (dz > 0) u0 = max(u0, q); else u1 = min(u1, q); } }
      if (u1 - u0 < 1e-3) continue;
      const at = (u, v) => { const z = va[2] + vu[2] * u + vw[2] * v; return [P.f * (va[0] + vu[0] * u + vw[0] * v) / z, -P.f * (va[1] + vu[1] * u + vw[1] * v) / z]; }, quad = (a, b1, v, v2) => [at(a, v), at(b1, v), at(b1, v2), at(a, v2)];
      const q0 = quad(u0, u1, 0, 1), A = -space.area(q0);
      if (A < 4 || q0.every(p => p[0] < -X - 16) || q0.every(p => p[0] > X + 16) ||
          q0.every(p => p[1] < -Y - 16) || q0.every(p => p[1] > Y + 16)) continue;
      const lit = max(0, dot(n, SUN)), k = 0.72 + 0.42 * lit, wide = abs(xb - xa) + abs(zb - za), tall = abs(q0[3][1] - q0[0][1]), big = tall > 70;
      // what the glass mirrors: the sky over our shoulder, pale low down and blue high up, then the roofs across the street
      const mir = (u, v) => { const p = [lerp(xa, xb, u), H * v, lerp(za, zb, u)], w = norm(sub(p, E)), dn = dot(w, n), e = w[1] - 2 * dn * n[1], f = pow(1 - abs(dn), 3), s = skyAt(e + 0.02, cl); return lerp3(s.map((x, i) => x * tn[i] * k * (0.7 + 0.3 * f)), hz, haze); };
      const rows = tall > 260 ? 4 : tall > 60 ? 2 : 1; for (let j = 0; j < rows; j++) fillLit(c, quad(u0, u1, j / rows, (j + 1) / rows), [mir(u0, j / rows), mir(u1, j / rows), mir(u1, (j + 1) / rows), mir(u0, (j + 1) / rows)]);
      const ink = (col, a) => rgba(tint(col, hex(hz), haze), a * (1 - haze * 0.6));
      if (big) { // roofs in the glass, sliding as we pass
        const slide = (n[0] ? E[2] : E[0]) * 0.0016, pts = [at(u0, 0.02)], m = 9; for (let i = 0; i <= m; i++) { const u = lerp(u0, u1, i / m), hh = 0.16 + 0.3 * noise(floor((i / m + slide) * 7 + b.seed * 3)); pts.push(at(u, hh)); if (i < m) pts.push(at(lerp(u0, u1, (i + 1) / m), hh)); } pts.push(at(u1, 0.02)); poly(c, pts, ink('#1f3a4c', 0.24));
        poly(c, [at(max(u0, 0.04), 0.98), at(max(u0, min(u1, 0.3)), 0.98), at(max(u0, min(u1, 0.16)), 0.1), at(max(u0, 0.02), 0.1)], rgba(white, 0.12 * (1 - haze)));
      }
      const fl = max(2, round(H / 23)), bay = max(3, round(wide / 19));
      if (tall > 34) { const bands = [], bars = []; const st = tall / fl < 3.4 ? 3 : tall / fl < 6 ? 2 : 1; for (let j = 1; j < fl; j += st) bands.push([at(u0, j / fl), at(u1, j / fl)]); const across = abs(q0[1][0] - q0[0][0]), sb = across / bay < 3 ? 3 : across / bay < 6 ? 2 : 1; for (let i = 0; i <= bay; i += sb) { const u = i / bay; if (u >= u0 && u <= u1) bars.push([at(u, 0.03), at(u, 1)]); }
        const run = (list, col, w) => { c.beginPath(); for (const [p, q] of list) { c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); } c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
        run(bands, ink('#23404f', 0.42), clamp(2.6 * px, 0.7, 7)); if (tall > 150) run(bands.map(([p, q]) => [[p[0], p[1] - 1.7 * px], [q[0], q[1] - 1.7 * px]]), rgba(white, 0.3 * (1 - haze)), clamp(1.1 * px, 0.5, 3)); run(bars, ink('#eef4f7', 0.5), clamp(1.5 * px, 0.6, 5)); }
      const size = min(tall, max(abs(q0[1][0] - q0[0][0]), abs(q0[2][0] - q0[3][0])) * 2);
      if (size > 32 && size < 5600) {
        // The tile runs between fixed mullions, even if the lens cuts
        // one end of the wall. Limit the cells along a nearly edge-on wall.
        const pic = elevation[style](), dz = abs(vu[2]) * (u1 - u0) + abs(vw[2]);
        const divisions = clamp(Math.ceil(dz / max(10, va[2]) * 4), 1, lite ? 2 : 4);
        c.save(); c.globalAlpha *= (0.65 - 0.5 * haze) * rise(size, 32, 85);
        for (let i = 0; i < divisions; i++) {
          const a = lerp(u0, u1, i / divisions), b1 = lerp(u0, u1, (i + 1) / divisions);
          model.sew(c, quad(a, b1, 1, 0), pic, a * pic.width, 0, (b1 - a) * pic.width, pic.height, true);
        }
        c.restore();
      }
      if (size > 28 && size < 5600) mullions(c, at, quad, u0, u1, H, style, haze, size);
      // Taken and given back, pane by pane. Keep the warning over the frame.
      const mid0 = W.state((xa + xb) / 2, H * 0.4, (za + zb) / 2, b.seed), nr = tall > 200 ? round(fl / 2) : tall > 50 ? 5 : 1, nc = tall > 200 ? round(bay / 2) : tall > 50 ? 3 : 1, bins = [[], [], []];
      if (nr === 1) { if (mid0[0] > 0.05) poly(c, q0, rgba(tint('#a3102c', hex(hz), haze), 0.86 * mid0[0])); if (mid0[1] > 0.05) poly(c, q0, rgba(lime, 0.8 * mid0[1])); }
      else { for (let j = 0; j < nr; j++) for (let i = 0; i < nc; i++) { const a = max(u0, i / nc), e = min(u1, (i + 1) / nc); if (e <= a) continue; const h = noise(b.seed + i * 7 + j * 13 + n[0] * 3), s = W.state(lerp(xa, xb, (i + 0.5) / nc), H * (j + 0.5) / nr, lerp(za, zb, (i + 0.5) / nc), h); if (s[1] > 0.4) bins[2].push(quad(a, e, j / nr, (j + 1) / nr)); else if (s[0] > 0.5) bins[h > 0.6 ? 1 : 0].push(quad(a, e, j / nr, (j + 1) / nr)); }
        [ink('#69062b', 0.77), ink('#ed2544', 0.76), ink('#b6ff66', 0.92)].forEach((col, i) => { if (!bins[i].length) return; c.beginPath(); for (const q of bins[i]) { c.moveTo(...q[0]); c.lineTo(...q[1]); c.lineTo(...q[2]); c.lineTo(...q[3]); } c.fillStyle = col; c.fill(); });
        if (tall > 200 && d < 1500 && bins[0].length + bins[1].length > nr * nc * 0.35) for (const [u, v, r] of [[0.5, 0.55, 26], [0.24, 0.26, 16], [0.76, 0.8, 16]]) { const s = W.state(lerp(xa, xb, u), H * v, lerp(za, zb, u), 0.4); if (s[0] < 0.6 || u < u0 + 0.12 || u > u1 - 0.12) continue; const o = at(u, v), e = at(u + 1 / wide, v), g = at(u, v + 1 / H); c.save(); c.transform(e[0] - o[0], e[1] - o[1], o[0] - g[0], o[1] - g[1], o[0], o[1]); warnSign(c, 0, 0, r, '#ffd9de'); c.restore(); } }

    }
    if (E[1] <= H) return;
    const roof = [[b.x0, H, b.z0], [b.x1, H, b.z0], [b.x1, H, b.z1], [b.x0, H, b.z1]];
    const q = space.face(c, P, roof, hex(lerp3([0.86, 0.93, 0.96], hz, haze)));
    if (!q || q.length !== 4 || abs(space.area(q)) < 40) return;
    const z = roof.map(p => P.view(p)[2]);
    if (min(...z) <= P.near) return;
    if (d < 3400) {
      c.save(); c.globalAlpha *= (1 - haze) * (1 - rise(d, 2400, 3400));
      pin(c, P, roof, terraces[style](), { nu: 2, nv: 2 });
      c.restore();
      line(c, [...q, q[0]], rgba(white, 0.88), clamp(7 * P.f / max(...z), 0.5, 7));
    }
    if (d < 2000) space.solid(c, P, { x0: b.cx - 34, x1: b.cx + 20, z0: b.cz - 30, z1: b.cz + 26, y0: H, y1: H + 22, seed: b.seed, plain: true }, { pal: ['#687e90', '#a3bcd0', '#edf6fa'] }, d);
  }
  const cloudPics = lazy(() => [0, 1, 2].map(i => puff(i * 7 + 3, { hi: '#ffffff', mid: '#eef3f8', lo: '#b9c8d6', from: [-0.5, -1] }))), leafPics = lazy(() => [0, 1, 2].map(i => puff(i * 5 + 40, { hi: '#e2ef86', mid: '#6abd61', lo: '#0c584f', from: [-0.5, -1], lobes: 34, size: 128 }))), dustPics = lazy(() => [0, 1].map(i => puff(i * 9 + 70, { hi: '#f4f1ea', mid: '#cfcac2', lo: '#9a958e', from: [-0.4, -1] })));
  const cars = lazy(() => ['#f4f6f8', '#2b3440', '#c9d2da', '#3c78c8'].map(col => join(move(loft([{ y: 3, rx: 8.6, rz: 21, e: 5 }, { y: 7, rx: 9.4, rz: 22, e: 5 }, { y: 11, rx: 9, rz: 21, e: 4 }]).mesh(lite ? 10 : 18, lite ? 2 : 4, mats.paint(col)), {}), loft([{ y: 11, rx: 8.4, rz: 13, z: 1, e: 4 }, { y: 16.5, rx: 6.6, rz: 9, z: 2, e: 4 }, { y: 17.4, rx: 5.6, rz: 7.6, z: 2, e: 4 }]).mesh(lite ? 10 : 18, lite ? 2 : 3, mats.paint('#18222c', { spec: 1 })), ...sides.flatMap(x => [-13, 13].map(z => move(lathe([[0, -1.5], [4, -1.5], [4, 1.5], [0, 1.5]], lite ? 7 : 12, darkM), { at: [x * 8.6, 4, z], turn: [0, 0, PI / 2] }))))));
  function sky3(c, P, X, Y, t, W) {
    const hz = clamp(P.horizon, -Y - 400, Y + 400), k = e => hex(skyAt(e, W.clear));
    full(c, X, Y, fade(c, 0, hz - 1500, 0, hz + 40, k(0.95), k(0.5), k(0.2), k(0.03))); if (W.clear < 1) box(c, -X * 1.8, hz - 420, X * 3.6, 460, fade(c, 0, hz - 420, 0, hz + 40, rgba(vir, 0), rgba('#e0506a', 0.4 * (1 - W.clear) * W.alarm)));
    if (P.horizon > -Y - 220 && P.horizon < Y + P.f * 0.2) {
      const w = max(1.55 * X, P.f * 0.93), h = 0.24 * w;
      const y = P.horizon + min(0.065, P.pos[1] / 7000) * P.f;
      const shift = -sin(P.yaw) * w * 0.26;
      c.save(); c.globalAlpha *= 0.32 + 0.45 * W.clear;
      c.drawImage(skyline(), shift - w, y - h, w * 2, h);
      c.restore();
      hazeAt(c, 0, y, X * 1.6, 0.17 * P.f, '#ffdcac', 0.35);
    }
    const s = space.farPoint(P, atan2(SUN[0], SUN[2]), 1.0); if (s) glow(c, s[0], s[1], 420, '#fff6dc', 0.8);
    for (let i = 0; i < 9; i++) { const o = space.farPoint(P, -2.6 + i * 0.72 + t * 0.002, 0.16 + 0.2 * noise(i + 3)); if (!o || abs(o[0]) > X + 400) continue; for (let j = 0; j < 6; j++) { const u = (j - 2.5) / 2.5, r = (70 + 60 * noise(i * 7 + j)) * (1 - 0.5 * u * u) * P.f / 900; c.save(); c.translate(o[0] + u * 190 * P.f / 900, o[1] + (noise(i * 3 + j) - 0.5) * 24); c.scale(1.4, 0.55); billow(c, cloudPics()[(i + j) % 3], 0, 0, r, 0.6 * (0.4 + 0.6 * W.clear), 0); c.restore(); } }
  }
  function streets(c, P, X, Y, W) {
    const cl = W.clear, hz = skyAt(0.02, cl), pave = lerp3([0.62, 0.60, 0.62], [0.82, 0.85, 0.87], cl), road = lerp3([0.34, 0.32, 0.36], [0.40, 0.45, 0.50], cl), grd = (a, f) => q => fade(c, 0, max(...q.map(p => p[1])), 0, min(P.horizon + 30, min(...q.map(p => p[1]))), hex(a), hex(lerp3(a, hz, f * 0.5)), hex(lerp3(a, hz, f)));
    space.face(c, P, [[-9000, 0, -9000], [9000, 0, -9000], [9000, 0, 9000], [-9000, 0, 9000]], grd(pave, 0.9));
    const strip = (x0, x1, z0, z1, col, y = 0.1) => space.face(c, P, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], col);
    for (let g = -15; g <= 17; g++) { const z = (g + 0.5) * CELL; if (abs(z) > 430) strip(-2850, 2850, z - 34, z + 34, grd(road, 0.75)); }
    for (let g = -9; g <= 9; g++) { const x = (g + 0.5) * CELL; if (g !== 0 && g !== -1) strip(x - 34, x + 34, -4500, 5200, grd(road, 0.75)); }
    for (const [z0, z1] of [[-6000, -440], [440, 5400]]) { strip(-92, 92, z0, z1, grd(road, 0.75), 0.2); for (const x of [-94, 94]) strip(x - 3, x + 3, z0, z1, rgba('#eef2f5', 0.9), 0.3); }
    roadPaint(c, P, X, Y);
    // lane dashes and crossings near us
    c.beginPath(); for (let z = -4500; z < 5200; z += 60) { if (abs(z) < 470 || abs(z - P.pos[2]) > 1900) continue; for (const x of [-31, 31]) { const q = [[x - 1.6, z], [x + 1.6, z], [x + 1.6, z + 28], [x - 1.6, z + 28]].map(([a, b1]) => P.proj([a, 0.4, b1])); if (q.some(p => !p)) continue; q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); } } c.fillStyle = rgba(white, 0.75); c.fill();
    // shade: every tower lays one on the ground, all in one fill so they don't stack
    c.beginPath(); for (const b of CITY) { if (abs(b.cz - P.pos[2]) > 2600) continue; const dx = -SUN[0] / SUN[1] * b.h, dz = -SUN[2] / SUN[1] * b.h, v = space.clipNear([[b.x0, b.z0], [b.x1, b.z0], [b.x1 + dx, b.z0 + dz], [b.x1 + dx, b.z1 + dz], [b.x0 + dx, b.z1 + dz], [b.x0, b.z1]].map(([x, z]) => P.view([x, 0.5, z])), P.near); if (v.length < 3) continue; v.map(P.screen).forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); } c.fillStyle = rgba('#1c2c3e', 0.3); c.fill();
    for (const [r, w, col] of [[430, 6, '#f4f7f9'], [300, 3, '#9aa6af'], [250, 5, '#f4f7f9'], [140, 3, '#9aa6af']]) space.ringOn(c, P, 0, 0, r, rgba(col, 0.8), max(0.8, w * P.f / hypot(...P.pos)), 0.4, 72);
    // Enetron runs under the streets: dark red while the virus holds them, lime as far as the clean signal has got
    const R = W.R, wd = (x, z) => clamp(8 * P.f / max(80, hypot(P.pos[0] - x, P.pos[1], P.pos[2] - z)), 0.8, 14);
    const LINES = W.lines ||= [...[-104, 104].map(x => ['z', x]), ...[-8, -7, -6, -5, -4, -3, -2, 1, 2, 3, 4, 5, 6, 7].map(g => ['z', (g + 0.5) * CELL]), ...Array.from({ length: 30 }, (_, i) => ['x', (i - 13 + 0.5) * CELL])];
    for (const [ax, v] of LINES) { const n = 8, pt = s => ax === 'z' ? [v, 0.6, s] : [s, 0.6, v], far = ax === 'z' ? 4600 : 2700;
      if (W.held > 0) for (let i = 0; i < n; i++) { const s0 = lerp(-far, far, i / n), s1 = lerp(-far, far, (i + 1) / n), m = pt((s0 + s1) / 2); if (hypot(m[0] - P.pos[0], m[2] - P.pos[2]) < 2600) space.seg(c, P, pt(s0), pt(s1), rgba('#d01838', 0.6 * W.held), wd(m[0], m[2]) * 0.6); }
      if (R > abs(v)) { const e = min(far, sqrt(R * R - v * v)); for (let i = 0; i < 10; i++) { const s0 = lerp(-e, e, i / 10), s1 = lerp(-e, e, (i + 1) / 10), m = pt((s0 + s1) / 2); space.seg(c, P, pt(s0), pt(s1), rgba(lime, 0.34 * W.live), wd(m[0], m[2]) * 4.5); space.seg(c, P, pt(s0), pt(s1), rgba(lime, W.live), wd(m[0], m[2])); space.seg(c, P, pt(s0), pt(s1), rgba('#f4ffe6', W.live), wd(m[0], m[2]) * 0.35); } } }
  }
  // Rings of the clean signal along the ground: { r, a }.
  function ringWave(c, P, r, w, a) { const n = 72; for (let i = 0; i < n; i++) { const a0 = i * tau / n, a1 = (i + 1.03) * tau / n, q = [[r - w, a0], [r, a0], [r, a1], [r - w, a1]].map(([k, g]) => P.proj([cos(g) * k, 1.4, sin(g) * k])); if (q.some(p => !p)) continue; poly(c, q, fade(c, (q[0][0] + q[3][0]) / 2, (q[0][1] + q[3][1]) / 2, (q[1][0] + q[2][0]) / 2, (q[1][1] + q[2][1]) / 2, rgba(lime, 0), rgba(lime, 0.55 * a), rgba('#f2ffe0', 0.95 * a))); } }
  function cityItems(items, c, P, X, Y, W, L, B, { far = 6000, props = 1500, clearOf = 30, keep } = {}) {
    for (const b of CITY) { const v = P.view([b.cx, b.h / 2, b.cz]); if (!space.inView(P, v, b.r, X, Y, far)) continue; const d = hypot(b.cx - P.pos[0], b.cz - P.pos[2]); items.push({ d: hypot(...v), draw: () => glassTower(c, P, b, W, max(60, d - 100), X, Y) }); }
    for (let z = -4300; z < 5000; z += 118) for (const x of sides) { const at = [x * 146, 0, z]; if (abs(z) < 520 || (keep && !keep(at[0], z)) || !seen(P, at, 60, X, Y)) continue; const d = depthKey(P, at); if (d > props * 1.6 || d < clearOf) continue; const j = round(z / 118), h = 44 + 16 * noise(j + x * 5); items.push({ d, draw: () => { const p = P.proj([at[0], h, z]); if (!p) return; const s = P.f / p[2]; spill(c, P, [at[0] + 14, 0.7, z + 16], 26, '#1c2c3e', 0.4, 'source-over'); space.seg(c, P, at, [at[0], h, z], '#6d5a48', max(1, 3 * s)); for (let i = 0; i < 4; i++) billow(c, leafPics()[(i + j + 300) % 3], p[0] + (noise(i + j * 3) - 0.5) * 24 * s, p[1] - (i * 6 - 4) * s, (20 - i * 2) * s, 0.96, i + j); } }); }
    for (let j = 0; j < 40; j++) { const z = -4200 + j * 225 + 90 * noise(j), x = (j % 2 ? 1 : -1) * 76, at = [x, 0, z]; if (abs(z) < 520 || (keep && !keep(x, z)) || !seen(P, at, 40, X, Y)) continue; const d = depthKey(P, at); if (d > props) continue; items.push({ d, draw: () => { shadow(c, P, cars()[j % 4], { at }, L, { a: 0.35, rays: 1 }); draw(c, P, cars()[j % 4], { at, turn: [0, x > 0 ? 0 : PI, 0] }, L, { beams: B }); } }); }
  }
  // A power shovel parked at a dig by the kerb. Each part takes its colours by name, so the virus can take it part by part.
  const linkR = (F, e) => { const r = [F[2], 0, -F[0]], n = [-F[0] * sin(e), cos(e), -F[2] * sin(e)], d = [F[0] * cos(e), sin(e), F[2] * cos(e)]; return [r[0], n[0], d[0], r[1], n[1], d[1], r[2], n[2], d[2]]; };
  const digger = lazy(() => { const arm = (pts, d) => move(plate(pts, d, 'body', { bevel: 1.2 }), { turn: [0, -PI / 2, 0], at: [d / 2, 0, 0] }), rod = (a, z, r, m) => tube([a, z], () => r, 9, m);
    return {
      tracks: join(...sides.flatMap(s => [move(block(15, 17, 74, 'dark', { bevel: 7 }), { at: [s * 21, 8.5, 0] }), ...[-24, -8, 8, 24].map(z => move(lathe([[0, -8.4], [5.4, -8.4], [5.4, 8.4], [0, 8.4]], 12, 'steel'), { at: [s * 21, 8, z], turn: [0, 0, PI / 2] }))]), move(block(30, 9, 34, 'dark'), { at: [0, 14, 0] })),
      house: join(...sides.flatMap(s => [hazard(25.2 * s, -29, 13, 32, 0),
        ...[0, 1, 2].map(i => move(block(1, 1.2, 24, 'dark'), { at: [25 * s, 24 + 1.7 * i, -12] }))]),
        ...[-4.6, -25.2].map(x => move(block(1, 18, 1.4, 'dark'), { at: [x, 57, 4] })),
        move(block(23, 2, 29, 'dark'), { at: [-15, 72, 5] }),
        move(block(11, 2.6, 3, 'lamp'), { at: [-15, 74, 16] }),
        move(block(50, 22, 56, 'body', { bevel: 3 }), { at: [0, 31, -10] }), move(block(52, 18, 14, 'dark', { bevel: 5 }), { at: [0, 30, -40] }), move(block(19, 30, 26, 'body', { bevel: 3 }), { at: [-15, 55, 5] }), move(block(20, 18, 21, 'glass', { bevel: 1 }), { at: [-15, 57, 5] }), move(block(14, 19, 27.4, 'glass', { bevel: 1 }), { at: [-15, 57, 5] }), move(block(22, 6, 26, 'dark', { bevel: 2 }), { at: [11, 45, -18] }), rod([14, 45, -30], [14, 60, -30], 2.2, 'dark'), move(ball(3.4, 'lamp', 10, 7), { at: [-15, 73, 5] })),
      boom: join(...sides.flatMap(s => [hazard(5.6 * s, 9, 40, 2, 0.125), hazard(5.6 * s, 54, 84, 4.8, -0.11),
        knuckle([7.3 * s, 0, 92], 5), knuckle([5.7 * s, 0, 0], 5),
        rod([s * 4, 9, 8], [s * 4, 15, 42], 1.7, 'dark'), rod([s * 4, 15, 42], [s * 4, 9, 80], 1, 'steel')]), arm([[-4, -6], [-2, 6], [44, 12], [94, 5], [94, -4], [44, -1]], 11), rod([0, -4, 20], [0, 1, 52], 3, 'steel'), move(lathe([[0, -7.4], [4, -7.4], [4, 7.4], [0, 7.4]], 12, 'steel'), { at: [0, 0, 92], turn: [0, 0, PI / 2] })),
      stick: join(...sides.flatMap(s => [hazard(4.3 * s, 6, 50, 1, -0.018), knuckle([4.4 * s, 0, 59], 3.7)]), arm([[-14, 1], [-4, 8], [62, 3.4], [62, -3.4], [-4, -5]], 8.4), rod([0, 11, 2], [0, 8, 42], 2.4, 'steel')),
      bucket: join(...sides.flatMap(s => [knuckle([14.2 * s, 0, 0], 4.5), hazard(14.2 * s, 4, 18, -4, -0.48)]),
        ...[-10, -5, 0, 5, 10].map(x => move(block(3.8, 3.2, 7.5, 'steel', { bevel: 0.6 }), { at: [x, -4.8, 26], turn: [0.23, 0, 0] })),
        ...sides.map(s => move(plate([[-5, 6], [8, 9], [24, 2], [26, -5], [12, -19], [-3, -12]], 2, 'body', { bevel: 0.4 }), { turn: [0, -PI / 2, 0], at: [s * 13 + 1, 0, 0] })), move(block(26, 3, 27, 'body', { bevel: 0.8 }), { at: [0, 6, 9], turn: [0.1, 0, 0] }), move(block(26, 17, 3, 'body', { bevel: 0.8 }), { at: [0, -3, -3] }), move(block(26, 3, 24, 'dark', { bevel: 0.8 }), { at: [0, -12, 6], turn: [0.7, 0, 0] }), ...[-10, -3.4, 3.4, 10].map(x => move(block(3.6, 3, 9, 'steel', { bevel: 1 }), { at: [x, 4, 26] })))
    }; });
  const digLook = [['#f3b21f', '#23282e', '#aeb6bc', '#20303c', '#ffcf70'], ['#d3173b', '#1d1118', '#6d5560', '#ff5a72', '#ff5a72']].map(([body, dark, steel, glass, lamp], i) => () => ({ body: mats.paint(body), dark: mats.plastic(dark), steel: mats.metal(steel, { metal: 0.5 }), glass: i ? mats.glow(glass) : mats.paint(glass, { spec: 1.3 }), lamp: mats.glow(lamp) })).map(lazy);
  // o: { at, yaw (0 faces +z), boom, stick, bucket (angles above level), took(part number) -> bool }. Returns the parts, placed.
  function diggerParts({ at, yaw, boom, stick, bucket, took }) {
    const D = digger(), F = [sin(yaw), 0, cos(yaw)], go = (p, e, l, up = 0) => add(p, [F[0] * cos(e) * l - F[0] * sin(e) * up, sin(e) * l + cos(e) * up, F[2] * cos(e) * l - F[2] * sin(e) * up]);
    const hip = add(at, [F[0] * 16 + F[2] * 9, 32, F[2] * 16 - F[0] * 9]), elbow = go(hip, boom, 92), wrist = go(elbow, stick, 60);
    return [['tracks', at, linkR([0, 0, 1], 0)], ['house', at, linkR(F, 0)], ['boom', hip, linkR(F, boom)], ['stick', elbow, linkR(F, stick)], ['bucket', wrist, linkR(F, bucket)]].map(([n, p, R], i) => ({ M: D[n], place: { at: p, R }, look: digLook[+took(i)]() }));
  }
  const barrier = lazy(() => join(...[0, 1, 2, 3, 4].map(i => move(block(9, 9, 2.4, mats.paint(i % 2 ? '#f7f7f2' : '#ee6a1e'), { bevel: 0.5 }), { at: [(i - 2) * 9, 20, 0] })), ...sides.map(s => move(block(2.4, 24, 7, darkM, { bevel: 0.6 }), { at: [s * 17, 12, 0.4] }))));

  // ---- Act 3, "Reboot" (74 s). ----
  const spot = (x, y) => model.robotAt(x, y).slice(0, 2);
  const bars3 = (list, m, z, depth = 2) => join(...list.flatMap(([x0, y0, x1, y1, w]) => [1, -1].map(s => { const a = spot(x0, y0), b = spot(x1, y1), dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy), n = [-dy / l * w / 2, dx / l * w / 2]; return over(move(plate([[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]].map(([x, y]) => [s * x, y]), depth, m), { at: [0, 0, z] }), 9); })));
  const half = (M, s) => { const keepF = M.F.filter(f => sign(M.V[f.v[0]][0]) === s); return { V: M.V, F: keepF }; };
  // The robot of the bay with everything up to part 32, and lines of light laid into it for when it starts again.
  const giant = lazy(() => { const leg = bars3([[168, 312, 167, 388, 3.4]], 'eLeg', -17.5), arm = bars3([[113, 244, 113, 288, 3.4]], 'eArm', -21), chest = bars3([[190, 222, 190, 276, 3], [186, 186, 178, 134, 3.4]], 'eChest', -28), visor = over(move(plate([[188.6, 71.6], [211.4, 71.6], [209.6, 77.4], [190.4, 77.4]].map(q => spot(...q)), 2, 'eyes'), { at: [0, 0, -23.6] }), 9);
    const frame = robotRig(32, { add: { head: visor, chest, legL: half(leg, 1), legR: half(leg, -1), foreL: half(arm, 1), foreR: half(arm, -1) } });
    for (const mesh of Object.values(frame.bones)) for (const f of mesh.F) {
      if (f.tag === 'front' && !f.d && f.v.length === 4) f.d = armourLine;
    }
    return frame;
  });
  const SLUMP = sym({ hips: [-0.08, 0, 0], chest: [-0.6, 0, 0.05], head: [-0.7, 0.12, 0], armL: [0.72, 0, 0.1], foreL: [0.12, 0, 0], handL: [0, 0, 0], legL: [0.84, 0, 0.06], shinL: [-1.38, 0, 0], footL: [0.56, 0, 0] });
  const PROUD = sym({ chest: [0.04, 0, 0], head: [0, 0, 0], armL: [0.05, 0, 0.2], foreL: [0.42, 0, 0], legL: [0, 0, 0.07], footL: [0, 0, -0.07] });
  const LIFT = s => ({ ['leg' + s]: [1.22, 0, s === 'L' ? 0.1 : -0.1], ['shin' + s]: [-1.35, 0, 0], ['foot' + s]: [0.16, 0, 0], hips: [0, 0, s === 'L' ? -0.05 : 0.05], chest: [0.08, s === 'L' ? 0.12 : -0.12, 0], ['arm' + (s === 'L' ? 'R' : 'L')]: [0.8, 0, s === 'L' ? -0.2 : 0.2], ['fore' + (s === 'L' ? 'R' : 'L')]: [1.3, 0, 0], ['arm' + s]: [-0.4, 0, s === 'L' ? 0.24 : -0.24] });
  const STAMPS = [[49.4, 'L', 470, 420], [52.3, 'R', 860, 520], [55.7, 'L', 1750, 560], [58.5, 'R', 3000, 640], [61.6, 'L', 6400, 1150]]; // when, which foot, how far the signal goes, how fast
  const PLAZA = 22, HIT = 24.6, DEAD = 30.6, CLAMP = [36.6, 37.9], FLUNG = 42.2, STOP3 = -1200, SHOVEL = [122, 0, STOP3 + 62], SLAM = 16.75;
  const redZ = t => t < 16.3 ? -3900 + 300 * (t - 7.5) : STOP3 - 60 * (1 - phase(t, 16.3, 16.7)) ** 2 + (t < 19.7 ? 0 : t < 21.1 ? 75 * (t - 19.7) ** 2 : 147 + 210 * (t - 21.1));
  const phageZ = t => t < 14.6 ? redZ(t) - lerp(330, 90, phase(t, 7.5, 14.6)) : t < 15.9 ? lerp(redZ(14.6) - 90, SHOVEL[2] - 6, phase(t, 14.6, 15.9)) : t < 16.15 ? SHOVEL[2] - 6 : SHOVEL[2] - 6 + 480 * (t - 16.15);
  const signalR = t => max(0, ...STAMPS.map(([at, , far, v]) => t > at ? min(far, 40 + v * (t - at)) : 0));

  async function land({ robot: bayRobot }) {
    const sc = theatre(), { X, Y, k, place, vector } = sc, view = viewer(X, Y), wide = X > Y;
    const drawn = vector(root.SentaiRobot.render(33), -200, -223, 400, 560);
    const bay = () => { const m = bayRobot?.getScreenCTM?.(); return m ? [(m.e + 200 * m.a) / k - X, (m.f + 223 * m.d) / k - Y, m.a / k] : [0, 0, 1]; };
    const END = 74, D9 = 2600; let to;
    // Stagger the city's paint over the solidification shot, even if
    // playback is slow. A direct seek still builds any missing plate.
    const prepare = [skyline, pavement, ...elevation, plazaArt, ...terraces];
    let stage = 0;
    const pad0 = view([0, 150, -430], [0, FOOTY - 4, 0], wide ? 330 : 270, 230), pad1 = view([-40, 130, -330], [-20, FOOTY + 4, 0], 270, 215);
    const cut = [
      [22, t => dolly([[PLAZA, view([-150, 70, -960], [0, 262, 0], wide ? 720 : 500, 620)], [24.2, view([-150, 130, -540], [0, 330, 0], wide ? 560 : 400, 430), 2.4], [29.4, view([-225, 60, -450], [0, 226, 0], wide ? 700 : 440, 540), 2.6]], t)],
      [33, t => dolly([[33, view([60, 30, -290], [0, 104, -40], wide ? 340 : 200, 236)], [33.4, view([52, 24, -276], [0, 100, -40], wide ? 340 : 200, 236), 2.4]], t)],
      [35.4, t => dolly([[35.4, view([60, 70, -320], [0, 84, -20], wide ? 270 : 190, 165)], [36.0, view([-50, 88, -300], [0, 80, -20], wide ? 250 : 180, 150), 2.6]], t)],
      [39.4, t => dolly([[39.4, view([-120, 120, -480], [0, 250, 0], wide ? 640 : 440, 560)], [40, view([-170, 80, -450], [0, 300, 0], wide ? 720 : 470, 660), 3], [44.2, view([-215, 34, -420], [0, 285, 0], wide ? 700 : 450, 610), 3.4]], t)],
      [47.7, t => dolly([[47.7, view([170, 30, -340], [34, 74, 0], wide ? 370 : 230, 215)], [48.4, view([140, 24, -320], [30, 66, 0], wide ? 350 : 220, 205), 2.4]], t)],
      [50.8, t => dolly([[50.8, view([150, 60, -960], [-20, 235, -140], wide ? 900 : 620, 640)], [51, view([110, 110, -980], [0, 230, -140], wide ? 900 : 640, 660), 3], [54.0, view([0, 980, -1650], [0, 170, 200], wide ? 1700 : 1100, 1150), 3.8], [57.8, view([0, 1560, -2050], [0, 20, 560], wide ? 2700 : 1450, 1650), 5]], t)] ];
    await play(sc, END * 1000, (b, c, t) => {
      kit.cover(t < 70.8);
      if (stage < prepare.length && t > 0.3 * (stage + 1) && t < 7.5) prepare[stage++]();
      if (t < 7.5) { place(drawn, 0, 0, 0.001, 0, 0); firstLook(b, c, t); return; }
      if (t < PLAZA) { place(drawn, 0, 0, 0.001, 0, 0); race(b, c, t); return; }
      if (t > 64 || !to) { const [mx, my, mk] = bay(); to = { mx, my, f: mk * D9 }; }
      const rig9 = giant(), landing = rise(t, 64.6, 70.0), out = rise(t, 70.9, 73.8), flat9 = rise(t, 69.6, 70.8);
      let cam = cut.filter(q => t >= q[0]).pop()[1](t); if (landing > 0) cam = between(cam, { at: [0, 312, -D9], to: [0, 312, 0], f: to.f }, landing);
      const P = lens(cam, 6), jolt = STAMPS.reduce((s, [T]) => max(s, gate(t, T, T + 0.03, T + 0.08, T + 0.7)), max(gate(t, DEAD - 0.2, DEAD - 0.17, DEAD - 0.1, DEAD + 0.5), gate(t, HIT, HIT + 0.03, HIT + 0.06, HIT + 0.4) * 0.6)) * 9;
      for (const q of [b, c]) q.translate(to.mx * landing + sin(t * 67) * jolt, to.my * landing + cos(t * 59) * jolt);
      const R = signalR(t), taken = rise(t, HIT + 0.6, DEAD), clear = clamp(rise(t, 50.5, 63), 0, 1);
      const W = { clear: lerp(lerp(0.8, 0.12, taken), 1, clear), alarm: taken, R, live: 1 - rise(t, 67, 70), held: taken * (1 - rise(t, 57, 63)), state(x, y, z, n) {
        const d = hypot(x, z) + y * 0.42, back = R - d - 60 * n, i = max(clamp(((t - HIT) * 620 - d - 140 * n) / 60, 0, 1), z < -400 ? clamp((-z - 400 - 100 * n) * 0.03, 0, 1) * clamp((520 - abs(x) + (t - PLAZA) * 90) / 60, 0, 1) : 0); // the avenue it came by was taken already
        return back > 0 ? [0, back < 90 + R * 0.05 && t < 68 ? 1 : 0] : [i, 0]; } };
      // --- the robot: on guard, caught, let down on its knees like a puppet; started again; up; and stamping
      const lift = s => STAMPS.reduce((m, [T, q]) => q === s ? max(m, rise(t, T - 1.5, T - 0.5) * (1 - pow(phase(t, T - 0.24, T), 2))) : m, 0), lL = lift('L'), lR = lift('R');
      const guard1 = { chest: [-0.06, 0.1, 0], armL: [0.7, 0, 0.35], foreL: [1.35, 0, 0], armR: [0.95, 0, -0.3], foreR: [1.3, 0, 0], legL: [0.24, 0, 0.12], shinL: [-0.3, 0, 0], footL: [0.06, 0, -0.1], legR: [-0.2, 0, -0.12], shinR: [-0.12, 0, 0], footR: [0.3, 0, 0.1] }, grab = { ...guard1, chest: [0.16, 0, 0.05], head: [0.2, 0, 0], armL: [1.15, 0, -0.1], foreL: [1.2, 0, -0.5], armR: [1.2, 0, 0.1], foreR: [1.1, 0, 0.5] }, sway = { ...grab, chest: [0.05, 0.22, -0.1], armL: [0.8, 0, 0.1] };
      let pose = track([[PLAZA, PROUD], [23.6, guard1, 0.5], [25.2, grab, 0.3], [26.8, sway, 0.2], [28.4, grab, 0.3], [29.4, { ...SLUMP, chest: [-0.2, 0, 0], legL: [0.3, 0, 0.05], shinL: [-0.5, 0, 0], legR: [0.3, 0, -0.05], shinR: [-0.5, 0, 0] }, 0], [DEAD - 0.1, SLUMP, 11.6], [44.2, { ...SLUMP, chest: [-0.3, 0, 0], head: [-0.1, 0, 0] }, 0.2], [46.8, PROUD, 16.4], [68, {}]], t);
      if (lL + lR > 0) pose = blend(blend(pose, LIFT('L'), lL), LIFT('R'), lR);
      pose = { ...pose, chest: add(pose.chest || [0, 0, 0], [0.012 * sin(t * 1.3) * (1 - landing) * (t > 44 || t < 29 ? 1 : 0), 0, 0]) };
      const at9 = { x: 0, y: 0, z: 0 }, J = rig9.solve(at9, pose);
      const dead = rise(t, 27.4, DEAD - 0.4) * (1 - rise(t, 41.6, 42.6)), sick = rise(t, HIT + 0.4, 27) * (1 - rise(t, 41.4, 42.6)), up = a => rise(t, a, a + 0.9) * (1 - rise(t, 66.6, 69.4)), climb = phase(t, 39.8, 43), first9 = 1 - rise(t, 26.4, 28.6);
      const eGlow = (col, a) => a > 0.02 ? mat(col, { emit: 1, alpha: a, spec: 0 }) : null, eyeA = max(first9, up(42)), eyeCol = tint(tint(lime, vir, sick), limeH, up(42) * 0.6);
      const look = { ...robotLook({ frame: mats.metal('#a6bdce'), steel: mats.metal('#62839c'), dark: mats.plastic('#182534'), gold: mats.metal('#ffb937', { emit: 0.09 }) }), green: mats.glow(tint('#4fe07a', '#33121a', dead)), eyes: eyeA > 0.02 ? eGlow(eyeCol, eyeA * (1 - rise(t, 67, 69))) : sick > 0.3 ? eGlow('#8a1024', 0.9 * gate(t, 27, 28.6, 41, 42)) : null, eLeg: eGlow(lime, up(40.1)), eChest: eGlow(lime, up(40.9)), eArm: eGlow(lime, up(41.4)) };
      // --- the virus: down the avenue, on to its chest, thrown off, one last leap into the signal
      let V = null, glass = 0, broken = 0; const chestP = p => rig9.point(J, 'chest', p);
      if (t < 52.5) {
        const on = phase(t, HIT - 0.9, HIT), off = phase(t, FLUNG, FLUNG + 1.3), jump = phase(t, 51.2, 52.45), zz = min(-330, -900 + 330 * (t - PLAZA)), s = lerp(lerp(1.0, 1.5, rise(t, HIT, HIT + 3)), 1.8, rise(t, FLUNG, 45)), Rrun = turn(0, PI, 0), hug = mul(J.chest.R, turn(-0.95, 0, 0)), seat = chestP([0, 338, -78]), G = [-60, 62 * 1.8, -560], Ro = turn(0, PI - 0.1, 0);
        if (off <= 0) { // running, leaping, holding on
          const e = ease(on), at = add(mid([0, 62 * s, zz], seat, e), [0, 150 * sin(on * PI), 0]), R9 = on < 0.5 ? mul(Rrun, turn(0.5 * e, 0, 0)) : hug, grip = [[58, 372, -20], [14, 432, -24], [-52, 398, -20], [-60, 330, -14], [-36, 262, -20], [46, 258, -20]].map(chestP), run9 = footing(at, R9, s, { ph: t * 2.3, st: on > 0 ? 0 : 74, spread: 78 - 40 * sin(on * PI) }), loose = i => rise(t, 40.4 + i * 0.28, 40.9 + i * 0.28);
          V = { at, R: R9, s, feet: run9.map((f, i) => { const g = mid(f, grip[i], rise(on, 0.55, 1)); return mid(g, add(g, app(hug, [cos(HIP(i)) * 60, 50 + 12 * sin(t * 5 + i), sin(HIP(i)) * 60])), loose(i)); }) };
        } else { const e = ease(off), at0 = mid(seat, G, e), at = add(jump > 0 ? mid(G, [0, 300, -230], ease(jump)) : at0, [0, 190 * sin(off * PI) + 60 * sin(jump * PI), 0]), R9 = jump > 0 ? mul(Ro, turn(0.7 * jump, 0, 0)) : off < 1 ? turn(-0.95 + 0.95 * e - 1.2 * sin(off * PI), PI * e, 0) : mul(Ro, turn(0.22 * gate(t, 45.4, 46.6, 48.6, 50.6), 0, 0));
          V = { at, R: R9, s, feet: footing(at, R9, s, { spread: off < 1 || jump > 0 ? 60 : 88, drop: off < 1 ? 40 : 62 }) }; }
      }
      const shat = phase(t, 53.3, 56); if (t >= 52.5 && shat <= 0) { V = { at: [0, 300, -230], R: mul(turn(0, PI - 0.1, 0), turn(0.7, 0, 0)), s: 1.8 }; V.feet = footing(V.at, V.R, V.s, { spread: 60 }); } glass = rise(t, 52.4, 52.95); broken = shat;
      // --- light
      const pts = []; if (V && !glass) pts.push({ at: add(V.at, app(V.R, [0, -20, -30]), V.s), col: vir, power: 0.26 * (0.6 + sick), reach: 120 }); if (climb > 0 && climb < 1) pts.push({ at: [0, 40 + 520 * climb, -150], col: '#46e08a', power: 0.75 * sin(climb * PI), reach: 120 }); if (up(CLAMP[0]) > 0) pts.push({ at: [0, 70, -120], col: lime, power: 0.55 * up(CLAMP[0]), reach: 90 });
      const L = lamps({ sky: hex(skyAt(0.6, W.clear)), ground: '#687e94', amb: lerp(0.54, 0.36, dead), rim: '#dff5ff', sun: { dir: SUN, col: '#fff4e2', power: lerp(1.24, 0.85, max(dead, taken * (1 - clear) * 0.5)) }, points: pts, haze: [hex(skyAt(0.02, W.clear)), 1400, 7000, 0.6] }), B = beams(L, P.pos), LR9 = { ...L, haze: null }, BR = { ...B, haze: null }, items = [];
      sky3(b, P, X, Y, t, W); streets(b, P, X, Y, W);
      for (const [T, , far, v] of STAMPS) { const r = 40 + v * (t - T); if (t > T && r < far + 260) ringWave(b, P, r, 60 + r * 0.09, 1 - clamp((r - far + 200) / 460, 0, 1)); }
      const close = t > 33 && t < 39.4, front = []; cityItems(items, b, P, X + abs(to.mx) * landing, Y + abs(to.my) * landing, W, L, B, { props: t > 53 ? 2600 : 1500, clearOf: t < 53 ? 460 : 0 }); const nearR = depthKey(P, [0, 200, 0]);
      for (const it of items) if (it.d < nearR - 330) front.push(it); paint(items.filter(it => it.d >= nearR - 330));
      spill(b, P, [0, 0.8, 0], 200, '#101c2a', 0.4, 'source-over'); rig9.shadow(b, P, at9, pose, L, { J, a: 0.44, rays: close ? 1 : 3, size: 0.03, level: 0.6 });
      const all9 = rig9.faces(b, P, at9, pose, LR9, { J, look, beams: BR });
      // --- the rails: out of Red's hands, up to the shins, home, and lit
      ['L', 'R'].forEach((s, i) => { const sg = i ? -1 : 1, b9 = 'shin' + s, home = rig9.point(J, b9, [sg * HOME[0], HOME[1], HOME[2]]), T = CLAMP[i], fly = phase(t, 34.6, T - 0.5), seat = rise(t, T - 0.22, T), n = app(J[b9].R, [0, 0, -1]), from = [14 * sg, 22, -170], e = ease(fly), wait = add(home, n, 46), p = t < 34.6 ? null : add(mid(from, wait, e), [40 * sg * sin(fly * PI), 26 * sin(fly * PI), 0]); if (!p) return; const at = mid(p, home, seat), R9 = mul(J[b9].R, turn((1 - e) * 4.4, (1 - e) * sg * 2.2, (1 - e) * 1.2)); for (const q of twoBars(at, R9, lerp(4.2, 13, rise(fly, 0.45, 0.95)), lerp(0.86, 1, e))) all9.push(...faces(b, P, railBar(), q, L, { look: { ...railLook(max(0.35 * e * (seat < 1 ? 1 : 0), up(T))), strip: mat(tint('#fff4da', lime, max(0.35 * e * (seat < 1 ? 1 : 0), up(T))), { emit: 0.15 + 0.85 * up(T), spec: 0.3 }) }, beams: BR }).map(f => ({ ...f, d: f.d - 5 * seat }))); });
      if (V) all9.push(...phage(b, P, V, LR9, { glass })); paint(all9);
      if (V && glass < 1) phageGlow(b, P, V, 1 - glass);
      // clamps close: a short ring and a few sparks at each shin
      CLAMP.forEach((T, i) => { const u = phase(t, T, T + 0.9); if (u <= 0 || u >= 1) return; const p = P.proj(rig9.point(J, 'shin' + 'LR'[i], [(i ? -1 : 1) * 34, 80, -20])), r = P.f / p[2]; ring(c, p[0], p[1], r * (24 + 46 * ease(u)), rgba(lime, 0.9 * (1 - u)), r * 3 * (1 - u) + 0.6); for (let j = 0; j < 14; j++) { const a = noise(j + i * 20) * tau, d = r * (14 + 54 * noise(j + 3) * ease(u)); line(c, [polar1(p, a, d), polar1(p, a, d + r * 9 * (1 - u))], rgba('#f2ffd8', 1 - u), max(1, r)); } });
      // at every stamp the signal runs down the two rails of that leg and into the ground
      for (const [T, s] of STAMPS) { const u = phase(t, T - 0.42, T + 0.06), w = phase(t, T, T + 0.8), sg = s === 'L' ? 1 : -1; if (t < T - 0.42 || t > T + 0.8) continue; for (const x of BARS) { const y = lerp(109, 51, u), p = P.proj(rig9.point(J, 'shin' + s, [sg * 34 + x, y, -20])), q = P.proj(rig9.point(J, 'shin' + s, [sg * 34 + x, min(109, y + 34), -20])); if (!p || !q) continue; const r = P.f / p[2]; if (u < 1) { line(c, [q.slice(0, 2), p.slice(0, 2)], fade(c, ...q.slice(0, 2), ...p.slice(0, 2), rgba(lime, 0), '#f4ffe6'), 5 * r); bloom(c, p[0], p[1], 17 * r, lime, 0.95); } } if (w > 0) { const f = P.proj(rig9.point(J, 'foot' + s, [sg * 38, 4, -24])); if (f) { const r = P.f / f[2]; glow(c, f[0], f[1], 190 * r * (0.5 + w), lime, 0.75 * (1 - w)); for (let i = 0; i < 26; i++) { const a = PI * (1.04 + 0.92 * noise(i)), d = r * (20 + 150 * noise(i + 5) * ease(w)); line(c, [polar1(f, a, d), polar1(f, a, d + r * 16 * (1 - w))], rgba(i % 3 ? lime : white, 1 - w), max(1, 1.6 * r)); } } } }
      // it breaks: clear glass, and it falls like rain
      if (broken > 0 && broken < 1) for (let i = 0; i < 90; i++) { const a = noise(i) * tau, q = noise(i + 1), tt = (t - 53.3), v = 60 + 190 * noise(i + 2), p = [cos(a) * (20 + 70 * q) + cos(a) * v * tt * 0.5, 300 + 110 * (noise(i + 4) - 0.5) + (60 * noise(i + 6)) * tt - 150 * tt * tt, -230 + sin(a) * (20 + 60 * q) + sin(a) * v * tt * 0.5]; if (p[1] < 2) p[1] = 2; const s = 5 + 13 * noise(i + 8), sp = tt * (2 + 3 * noise(i + 5)) + i, w = [0, 1, 2].map(j => P.proj(add(p, [cos(sp + j * 2.1) * s, sin(sp * 0.8 + j * 2.1) * s * (p[1] <= 2 ? 0.05 : 1), sin(sp + j * 2.1) * s]))); if (w.some(z => !z)) continue; poly(b, w, fade(b, ...w[0].slice(0, 2), ...w[1].slice(0, 2), rgba(white, 0.9 * (1 - broken)), rgba('#c8f0ff', 0.4 * (1 - broken))), rgba(white, 0.9 * (1 - broken)), 1); }
      // dust under it: when it sags, and at every stamp
      for (const [T, x, big] of [[DEAD - 0.1, 0, 1], ...STAMPS.map(q => [q[0], q[1] === 'L' ? 36 : -36, 1.2])]) { const u = phase(t, T, T + 1.8); if (u > 0 && u < 1) for (let i = 0; i < 14; i++) { const a = i * tau / 14 + noise(i), d = (40 + 120 * ease(u)) * big, p = P.proj([x + cos(a) * d, 8 + 16 * u, -8 + sin(a) * d]); if (p) billow(b, dustPics()[i % 2], p[0], p[1], P.f / p[2] * (16 + 34 * u) * big, 0.6 * (1 - u), i); } }
      // Red, at its feet: skids in, winds up, lets the two sets go; then all three are there to see it through
      if (t > 33 && t < 35.4) { const wind = track([[33, { ...carry(0), chest: [0.2, 0, 0] }], [33.9, { chest: [0.1, 0.5, 0], armL: [-0.9, 0, 0.4], foreL: [0.3, 0, 0], armR: [-0.9, 0, -0.4], foreR: [0.3, 0, 0], legL: [0.4, 0, 0.1], shinL: [-0.5, 0, 0], legR: [-0.3, 0, -0.1] }, 0.2], [34.6, { chest: [-0.3, 0, 0], head: [0.4, 0, 0], armL: [2.7, 0, 0.3], foreL: [0.1, 0, 0], armR: [2.7, 0, -0.3], foreR: [0.1, 0, 0], legL: [0.5, 0, 0.1], shinL: [-0.3, 0, 0], legR: [-0.5, 0, -0.1] }]], t), pl = { x: 8, y: 0, z: lerp(-225, -170, rise(t, 33, 33.7)), yaw: PI, scale: 0.2 }; const it = busters[RED]; it.shadow(b, P, pl, wind, L, { a: 0.4 }); if (t < 34.6) for (const q of heldSets(pl, wind, it)) draw(b, P, railBar(), q, L, { look: railLook(0.2) }); it.draw(b, P, pl, wind, t, { L }); }
      if (t > 44 && t < 71) team.forEach((_, i) => { const pl = { x: [-178, -146, -116][i], y: 0, z: [-120, -140, -126][i], yaw: lerp(PI + 0.9, 0, rise(t, 66 + i * 0.25, 67 + i * 0.25)), scale: 0.2 }, bump = STAMPS.reduce((s, [T]) => max(s, sin(phase(t, T + 0.08, T + 0.5) * PI)), 0); if (!seen(P, [pl.x, 18, pl.z], 40, X, Y)) return; busters[i].shadow(b, P, pl, rig.poses.stand, L, { a: 0.35, rays: 1 }); busters[i].draw(b, P, { ...pl, y: 5 * bump }, idle(blend(rig.poses.stand, { ...rig.poses.stand, armL: [0.6, 0, 0.7], armR: [0.6, 0, -0.7], legL: [0.4, 0, 0.1], shinL: [-0.7, 0, 0], legR: [0.4, 0, -0.1], shinR: [-0.7, 0, 0] }, bump), t, i), t, { L }); });
      paint(front);
      // a sheet of glass beside it says what it is doing
      const pa = gate(t, 39.6, 40.4, 44.4, 45.2); if (pa > 0) pane(b, P, wide ? [-290, 330, -60] : [0, 620, 0], 220, 104, { bounds: [X, Y], yaw: wide ? 0.2 : 0, col: lime, body: 0.34, a: pa, paint: (q, w, h) => {
        box(q, 0, 0, w, h, fade(q, 0, 0, w, h, '#caffce', '#7cb797'));
        box(q, 0, 0, w, 3, limeH);
        text(q, 14, 34, climb < 1 ? 'Rebooting' : 'Running', 25, '#0e2a14', { weight: 600 }); text(q, w - 14, 36, round(climb * 100) + '%', 25, '#0e2a14', { align: 'right', weight: 400 }); box(q, 14, 56, w - 28, 16, 'rgba(14,42,20,.25)'); box(q, 14, 56, (w - 28) * climb, 16, '#f6ffe8'); text(q, 14, 92, 'Shin rails connected', 13, '#0e2a14'); } });
      // --- home: the drawing takes over from the armour and the city lets the page through
      if (flat9 > 0) { const o = P.proj([0, 312, 0]); place(drawn, o[0] + to.mx * landing, o[1] + to.my * landing, P.f / o[2], 0, flat9 * (1 - out)); } else place(drawn, 0, 0, 0.001, 0, 0);
      if (out > 0) for (const q of [b, c]) { q.save(); q.globalCompositeOperation = 'destination-out'; full(q, X * 2, Y * 2, rgba(black, out)); q.restore(); }
      
    }).finished;

    // Back in the transfer room: from the foot up, the light turns into metal, and it weighs something again.
    function firstLook(b, c, t) {
      const P = lens(dolly([[0, pad0], [0.6, pad1, 6]], t), 6), o = { red: 0, near: 0, shut: 1, up: 0.6 * (1 - rise(t, 1, 5)), L: null }, L = roomLamps(o); L.amb = 0.42; o.L = L; L.points.push({ at: [-150, 210, -170], col: '#ffffff', power: 0.55, reach: 220 });
      const front = lerp(-32, 34, ease(phase(t, 1.2, 4.6))) , fall = pow(phase(t, 4.9, 5.12), 2) * 2, items = [];
      roomBack(b, P, X, Y, o); windowOn(b, c, P, X, Y, t, o); draw(b, P, pads(), {}, L); padLights(b, P, o);
      const jolt = gate(t, 5.12, 5.14, 5.2, 5.7) * 5; if (jolt) for (const q of [b, c]) q.translate(sin(t * 70) * jolt, cos(t * 61) * jolt);
      PADS.forEach((p, i) => { const at = [p[0], FOOTY + 1 - fall, 0], M = railSet();
        // metal below the line, light above it
        shadow(b, P, M, { at, scale: RS }, L, { level: 34.4, a: 0.4 * phase(t, 1.2, 4.6), size: 0.1 });
        items.push(...faces(b, P, M, { at, scale: RS }, L, { look: railLook(0.5 * (1 - rise(t, 4.6, 6))) }).map(f => ({ ...f, draw: () => { const y = P.proj([p[0], at[1] + front * RS, -10])[1]; b.save(); b.beginPath(); b.rect(-X * 2, y, X * 4, Y * 4); b.clip(); f.draw(); b.restore(); } })));
        for (let j = 0; j < N2; j++) { const y = -29 + 58 * (j + 0.5) / N2; if (y < front - 2) continue; for (const x of BARS) { const q = [p[0] + x * RS, at[1] + y * RS, 0]; items.push({ d: depthKey(P, q), draw: () => { lightBox(b, P, [-3 * RS, 3 * RS, -29 * RS / N2 * 0.93, 29 * RS / N2 * 0.93, -4 * RS, 4 * RS], { at: q, col: tint(lime, '#7fd2f2', rise(t, 0, 1.4)), a: 0.8, low: 0.75, edge: 1.2 }); } }); } }
        if (front < 30 && t > 1.2) for (const x of BARS) { const q = P.proj([p[0] + x * RS, at[1] + front * RS, -10]); items.push({ d: 0, draw: () => { const w = 3.6 * RS * P.f / q[2]; box(b, q[0] - w, q[1] - 2.4, w * 2, 5, '#f8ffe8'); glow(c, q[0], q[1], w * 4, lime, 0.8); } }); } });
      paint(items);
      const gl = gate(t, 5.3, 5.8, 6.2, 7); if (gl > 0) for (const p of PADS) for (const x of BARS) { const q = P.proj([p[0] + x * RS - 5, FOOTY + 60, -10]); bloom(c, q[0], q[1], 30 * gl, '#ffffff', 0.8 * gl); for (const a of [0.5, 2.07]) line(c, [polar1(q, a, -56 * gl), polar1(q, a, 56 * gl)], rgba(white, 0.7 * gl), 2.4); }
      const inn = 1 - rise(t, 0, 1); if (inn > 0) full(c, X, Y, rgba('#0a1218', inn));
    }
    // The avenue: Red with a set under each arm, and what is behind him, in front of him, and then well ahead of him.
    function race(b, c, t) {
      const z = redZ(t), zv = phageZ(t);
      const cam = t < 11.2 ? dolly([[7.5, view([34, 20, z + 120], [-6, 34, z - 60], wide ? 190 : 105, 100)], [8, view([44, 30, z + 130], [-10, 40, z - 90], wide ? 230 : 130, 120), 3]], t) : t < 14.7 ? dolly([[11.2, view([-60, 210, z + 330], [0, 30, z - 40], wide ? 480 : 330, 330)], [11.4, view([70, 150, z + 290], [0, 34, z - 20], wide ? 420 : 300, 290), 3.2]], t)
        : dolly([[14.7, view([-92, 54, STOP3 + 268], [wide ? 62 : 72, wide ? 64 : 56, STOP3 + 10], wide ? 330 : 226, 200)], [16.4, view([-78, 36, STOP3 + 232], [wide ? 48 : 46, 44, STOP3 + 40], wide ? 270 : 186, 130), 1.7], [18, view([-60, 24, STOP3 + 206], [wide ? 42 : 40, 32, STOP3 + 34], wide ? 210 : 140, 104), 2.4], [20.3, view([-34, 22, STOP3 + 452], [wide ? 30 : 24, 26, STOP3 + 250], wide ? 150 : 104, 90), 1.7]], t);
      const P = lens(cam, 3), W = { clear: 0.85 - 0.3 * phase(t, 8, 20), alarm: phase(t, 8, 16), R: 0, live: 0, held: 0, state(x, y, z1, n) { const back = zv - z1; return [clamp((back - 30 - 150 * n) / 60, 0, 1) * clamp((back * 0.6 + 240 - abs(x)) / 80, 0, 1), 0]; } };
      const s = lerp(0.46, 1, phase(t, 7.5, 15.4)), w1 = sin((t - 8.2) * 1.05), hop = t < 16 ? phase(t, 14.6, 15.9) : phase(t, 16.15, 17.5), over1 = phase(t, 14.6, 15.9), off1 = phase(t, 16.15, 17.5), wall = t < 14.6 ? rise(abs(w1), 0.62, 0.92) * (1 - rise(t, 14, 14.6)) : 0, sd = sign(w1), up1 = 62 * s, vx = lerp(sd * 60 * min(1, abs(w1) * 1.4), sd * (186 - up1), wall) * (1 - rise(t, 14, 14.8)), at = [lerp(lerp(vx, SHOVEL[0] - 6, over1), 10, off1), lerp(lerp(up1, 118, wall), 122, over1 * (1 - off1)) + (t < 16 ? 62 : 40) * sin(hop * PI), zv], R = turn(0, PI, -sd * PI / 2 * wall);
      const V = { at, R, s }; V.feet = footing(at, R, s, { ph: t * 2.5, st: hop > 0 && hop < 1 ? 0 : 84, spread: hop > 0 && hop < 1 ? 58 : 76, drop: hop > 0 && hop < 1 ? 74 : 62, lift: 30 });
      const L = lamps({ sky: hex(skyAt(0.6, W.clear)), ground: '#8b949c', amb: 0.62, rim: '#ffffff', sun: { dir: SUN, col: '#fff4e2', power: 0.85 }, points: [{ at: add(at, [0, 0, 14]), col: vir, power: 0.8, reach: 60 }], haze: [hex(skyAt(0.02, W.clear)), 900, 5200, 0.7] }), B = beams(L, P.pos), items = [];
      sky3(b, P, X, Y, t, W); streets(b, P, X, Y, W); cityItems(items, b, P, X, Y, W, L, B, { far: 4600, props: 900, keep: (x, z) => !(x > 140 && abs(z - SHOVEL[2]) < 74) && (t < 14.7 || x > 0 || z < STOP3 + 60) });
      // the dig by the kerb: the virus lands on the shovel, takes it part by part, and swings its arm down across the road
      if (t > 13) {
        L.points.push({ at: [20, 70, SHOVEL[2] + 120], col: '#fff1ea', power: 0.6, reach: 130 }); const B = beams(L, P.pos);
        const u = ease(phase(t, 16.1, SLAM - 0.12)), dn = phase(t, SLAM - 0.3, SLAM) ** 2, dip = 0.05 * gate(t, 15.88, 15.94, 15.96, 16.2) + 0.03 * sin((t - SLAM) * 26) * (t > SLAM ? exp(-(t - SLAM) * 5) : 0);
        const parts = diggerParts({ at: SHOVEL, yaw: -PI / 2 * u, boom: lerp(lerp(0.75, 0.95, u), 0.1, dn) - dip, stick: lerp(lerp(-1.25, -0.5, u), -0.62, dn) - dip, bucket: lerp(lerp(-1.9, -0.7, u), -0.95, dn), took: i => t > 15.92 + i * 0.09 });
        items.push({ d: 1e5 - 2, draw: () => shadow(b, P, parts, null, L, { a: 0.42, size: 0.05 }) });
        parts.forEach(q => items.push(...faces(b, P, q.M, q.place, L, { look: q.look, beams: B })));
        for (const [x, dz, y] of [[104, -74, 0.2], [150, -74, -0.1], [104, 84, 0], [150, 84, 0.15]]) items.push(model.item(b, P, barrier(), { at: [x, 0, SHOVEL[2] + dz], turn: [0, y, 0] }, L));
        // where the bucket hits: dust rolls out
        const du = phase(t, SLAM, SLAM + 1.9); if (du > 0 && du < 1) items.push({ d: depthKey(P, [-30, 8, SHOVEL[2]]) - 24, draw: () => { for (let i = 0; i < 12; i++) { const a = i * tau / 12 + noise(i), d = 14 + 44 * ease(du), p = P.proj([-34 + cos(a) * d, 4 + 12 * du, SHOVEL[2] + sin(a) * d * 0.8]); if (p) billow(b, dustPics()[i % 2], p[0], p[1], P.f / p[2] * (7 + 15 * du), 0.6 * (1 - du), i); } } });
      }
      // Red: skids short of the arm, looks for a way round, then goes under it on his knees
      const ph = t < 16.3 ? t * 2.9 : (t - 19.7) * 2.6, skid = { ...rig.poses.stand, chest: [0.3, 0, 0], head: [-0.2, 0, 0], legL: [0.62, 0, 0.12], shinL: [-0.2, 0, 0], footL: [0.3, 0, 0], legR: [-0.1, 0, -0.12], shinR: [-0.7, 0, 0] }, look1 = 0.75 * (gate(t, 17.4, 17.8, 18.3, 18.7) - gate(t, 18.4, 18.8, 19.2, 19.6)), stood = { ...rig.poses.ready, chest: [0.05, look1 * 0.4, 0], head: [0.12, look1, 0] };
      const low = { root: [0, -43, 0], chest: [0.85, 0, 0], head: [-0.6, 0, 0], legL: [0.12, 0, 0.16], shinL: [-1.7, 0, 0], footL: [1.2, 0, 0], legR: [0.02, 0, -0.16], shinR: [-1.62, 0, 0], footR: [1.2, 0, 0] }, under = gate(t, 20.05, 20.3, 21, 21.35);
      const legs1 = t < 16.3 ? dashR(ph) : t < 19.7 ? blend(blend(dashR(16.3 * 2.9), skid, rise(t, 16.3, 16.45)), stood, rise(t, 16.95, 17.3)) : blend(blend(stood, dashR(ph), rise(t, 19.7, 19.95)), low, under), pose = carry(legs1), pl = { x: lerp(6, 40, rise(t, 14.8, 16.5)) - 12 * rise(t, 20.8, 21.9), y: 0, z, yaw: PI, scale: 0.2 }, it = busters[RED];
      items.push({ d: depthKey(P, [pl.x, 18, pl.z]), draw: () => { it.shadow(b, P, pl, pose, L, { a: 0.42, size: 0.06 }); const J = it.solve(pl, pose), held = heldSets(pl, pose, it), extra = () => held.map((q, i) => ({ b: 'set' + i, j: J.chest, M: railBar(), place: q })); it.draw(b, P, pl, pose, t, { L, also: extra, look: railLook(0.25) }); } });
      if (t < 16.4 || t > 20) { // speed: his colour hangs in the air behind him, low and long
        items.push({ d: depthKey(P, [0, 18, z]) + 20, draw: () => { for (let i = 0; i < 16; i++) { const y = 4 + 30 * noise(i + 3), x = pl.x + (noise(i + 5) - 0.5) * 16, l = 40 + 70 * noise(i + floor(t * 6)), a = P.proj([x, y, z - 6]), e = P.proj([x, y, z - 6 - l]); if (a && e) line(b, [a.slice(0, 2), e.slice(0, 2)], fade(b, a[0], a[1], e[0], e[1] + 0.1, rgba(team[RED], 0.6), rgba(team[RED], 0)), max(1, 1.6 * P.f / a[2])); } } }); }
      const vis = phage(b, P, V, L); items.push(...vis); items.push({ d: 1e5 - 1, draw: () => { if (!wall) { spill(b, P, [at[0] + 8, 0.7, at[2] + 8], 64 * s, '#101c2a', 0.45 * (1 - 0.6 * sin(hop * PI)), 'source-over'); spill(b, P, [at[0], 0.8, at[2]], 90 * s, vir, 0.35); } } });
      paint(items); phageGlow(b, P, V);
      // what stopped him
      const ta = gate(t, 17, 17.7, 19.6, 20.1); if (ta > 0) { const h = P.proj([30, 45, SHOVEL[2]]); if (h) tag(c, h[0], h[1], wide ? 90 : -40, wide ? -230 : -420, 'Road blocked', 'The virus has the shovel', ta, { col: '#ff6a80', size: 36, w: 350 }); }
      
    }
  }
  const dashR = ph => ({ ...cycle('run', ph), chest: [-0.32, 0, 0], head: [0.24, 0, 0] });
  // Arms down and round a set of rails on each side, whatever the legs are doing.
  const carry = p => ({ ...(p || {}), armL: [0.2, 0, 0.42], foreL: [0.5, 0, -0.5], armR: [0.2, 0, -0.42], foreR: [0.5, 0, 0.5] });
  const heldSets = (pl, pose, it) => { const J = it.solve(pl, pose), Y1 = turn(0, pl.yaw, 0); return ['L', 'R'].map((s, i) => { const e = J['fore' + s], at = add(mid(e.a, e.z, 0.7), app(Y1, [(i ? -1 : 1) * 0.6, -1, 0])); return twoBars(at, mul(Y1, [0, 0, 1, 1, 0, 0, 0, 1, 0]), 4.2, 0.86); }).flat(); };

  const flight = { duration: 54000, wake: false, trail, land };
  themes['go-busters'] = {
    models: lite ? 'light' : 'full',
    bench: { covers: true, moments: [16, 37, 68, 75, 84, 118, 134, 152, 160] },
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
