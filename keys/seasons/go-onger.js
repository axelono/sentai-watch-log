// Go-onger (2008) — Between the Worlds. Premise only: the Machine World is one of eleven worlds beside ours, home to
// living vehicles called Engines. They beat the Gaiark, a clan that wants every world polluted, and the Gaiark's three
// Pollution Ministers (land, sky and water) flee to the Human World. Engines follow them through the gaps between the
// worlds and choose human partners: the first three are a former race driver (Speedor, a race car), a former bus driver
// (Bus-on, a bus) and a former snack vendor (BearRV, a four-wheel drive). They change by slotting a Change Soul into a
// Go-Phone. The key's part, the gold shoulder trim (a mirrored pair), rides the Engines' roofs between the worlds.
// Three ideas Axel picked run together: one soul spark carries the season (A), born at a spark plug, set in the Change
// Soul, riding the trim and settling in the key at the end; the worlds hang as glassy upright sheets in a bright void
// that the Engines punch through (B); and every act opens inside the key's own engine block, at an ignition (D).
// Axel (2026-12-18): keys don't need a chase every time, and above all Act 2 is not a chase run, so Act 2 is a string
// of set pieces: leaps between the sheets, a cleaning stop in each fouled world, a stand-off at the last gap.
// More Engines than partners are only hinted, with no colour or identity: more headlight pairs go through the first gap
// than come out into the light, two far engines rev behind a sheet in Act 2, and headlights blink across the other
// worlds at the very end.
// Kept apart from Turboranger (no track), Carranger (no garage or town), GoGoFive (no night city), Dekaranger (no city),
// Magiranger (no stacked worlds: these sheets stand upright one behind another), Timeranger and Flashman (no tunnel).
(function (root) {
  'use strict';
  const { themes, svgEl, pageLayer, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, mix, polar, line, poly, disc, fade, glow, theatre, box, ring, label, ease, frac,
    rgba, light, deep, curve, ramp, streaks, ribbon, cloud, space } = root.SentaiKeyTurnKit.canvas;
  const { camera, aim, face, seg, ringOn, vfade, paint, clipNear, area, farPoint } = space;
  const { sin, cos, PI, min, max, floor, hypot, abs, atan2 } = Math;
  const white = '#ffffff', black0 = '#000000';

  const red = '#e5322a', blue = '#2b6ee6', yellow = '#f7c21a';
  const team = [blue, red, yellow];                       // the key's three marks, left to right; red takes the middle
  const kinds = ['bus', 'car', 'rv'];                     // each mark's Engine
  const order = [1, 0, 2];                                 // red first, then blue, then yellow
  const orange = '#f2a33a', steel = '#7d8a99', sparkC = '#ffb347', hotC = '#ff7a1a';
  const toxic = '#b8ff3a', smogC = ['#211d16', '#4e4434', '#857a62'], ice = '#bfe9ff';
  const markAt = (x, y, z, i) => [x + z * (i - 1) * 22, y + z * 82];
  const pistonAt = (x, y, z) => [x, y + z * 8];
  const blockAt = (x, y, z) => [x, y - z * 33];
  const socketAt = (x, y, z) => [x, y + z * 112];
  const turn = (p, a) => [p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)];
  const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const full = (c, X, Y, col) => box(c, -X * 1.7, -Y * 1.7, X * 3.4, Y * 3.4, col);
  // Every act's draw runs inside this: a frame that throws is skipped (and reported once) instead of stopping the act.
  function safe(name, draw) {
    let warned = false;
    return (b, c, t) => {
      try { draw(b, c, t); } catch (e) {
        if (!warned) { warned = true; root.console?.error?.('Go-onger ' + name + ' frame', e); }
        // unwind any save() the broken frame left open; the extra restores are harmless
        for (let i = 0; i < 40; i++) { b.restore(); c.restore(); }
      }
    };
  }

  // ---- 3D faces: a little mesh painter for the Engines, the engine block and the props. ----
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cen3 = ps => { let x = 0, y = 0, z = 0; for (const p of ps) { x += p[0]; y += p[1]; z += p[2]; } return [x / ps.length, y / ps.length, z / ps.length]; };
  const tone = (col, k) => k > 1 ? light(col, min(0.85, k - 1)) : deep(col, clamp((1 - k) * 0.85, 0, 0.95));
  const SUN = unit([-0.45, 0.8, -0.4]);
  // f: { p (world points), col, ctr (a point inside the solid, to point the normal outward), two (draw both sides),
  // em (0-1, glows), a (alpha) }. o: { L (light direction), fog: [colour, near, far], k (overall light) }.
  function drawFaces(c, P, faces, o = {}) {
    const list = [];
    for (const f of faces) {
      if (f.p.length < 3) continue;
      const cen = cen3(f.p);
      let n = unit(cross(sub(f.p[1], f.p[0]), sub(f.p[2], f.p[0])));
      if (f.ctr && dot3(n, sub(cen, f.ctr)) < 0) n = [-n[0], -n[1], -n[2]];
      if (!f.two && dot3(n, sub(cen, P.pos)) >= 0) continue;
      const v = P.view(cen);
      if (v[2] < -300) continue;
      f.n = n; f.d = hypot(v[0], v[1], v[2]); list.push(f);
    }
    list.sort((a, b) => b.d - a.d);
    for (const f of list) drawFace(c, P, f, o);
  }
  function drawFace(c, P, f, o) {
    const v = clipNear(f.p.map(P.view), P.near);
    if (v.length < 3) return null;
    const q = v.map(P.screen), A = abs(area(q));
    if (A < 0.6) return null;
    const L = o.L || SUN, k = ((f.flat ? 0.8 : 0.4 + 0.62 * max(0, dot3(f.n, L)) + 0.12 * f.n[1]) * (o.k ?? 1));
    let c1 = tone(f.col, k + 0.3), c2 = tone(f.col, k), c3 = tone(f.col, k - 0.32);
    if (o.fog) { const u = clamp((f.d - o.fog[1]) / (o.fog[2] - o.fog[1]), 0, 0.92); c1 = tint(c1, o.fog[0], u); c2 = tint(c2, o.fog[0], u); c3 = tint(c3, o.fog[0], u); }
    if (f.a != null) { c.save(); c.globalAlpha *= f.a; }
    poly(c, q, A > 260 ? vfade(c, q, c1, c2, c3) : c2, k > 0.85 && A > 120 ? rgba(white, 0.16) : f.edge, 1.2);
    if (f.a != null) c.restore();
    if (f.em > 0) { const m = P.proj(cen3(f.p)); if (m) glow(c, m[0], m[1], min(700, P.f * (f.er || 60) / m[2]), f.emc || f.col, f.em); }
    return q;
  }
  // A box with a tapered top: bottom rect (x0, x1, z0, z1) at y0, top rect (tx0, tx1, tz0, tz1) at y1.
  function hull(x0, x1, z0, z1, y0, tx0, tx1, tz0, tz1, y1, col, extra = {}) {
    const b = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], t = [[tx0, y1, tz0], [tx1, y1, tz0], [tx1, y1, tz1], [tx0, y1, tz1]];
    const ctr = cen3(b.concat(t));
    return [[b[0], b[1], b[2], b[3]], [t[3], t[2], t[1], t[0]], [b[3], b[2], t[2], t[3]], [b[1], b[0], t[0], t[1]], [b[0], b[3], t[3], t[0]], [b[2], b[1], t[1], t[2]]]
      .map((p, i) => ({ p, col: extra.cols ? extra.cols[i] || col : col, ctr, ...extra.f }));
  }
  const slab = (x0, x1, y0, y1, z0, z1, col, extra) => hull(x0, x1, z0, z1, y0, x0, x1, z0, z1, y1, col, extra);
  // A wheel turning about the x axis: tread strips shaded by spin so it reads as rolling.
  function wheel(x, y, z, r, w, n = 12) {
    const out = [], ctr = [x, y, z], side = x < 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const a0 = i * tau / n, a1 = (i + 1) * tau / n, p = a => [y + r * sin(a), z + r * cos(a)];
      const [y0, z0] = p(a0), [y1, z1] = p(a1);
      out.push({ p: [[x - w / 2, y0, z0], [x + w / 2, y0, z0], [x + w / 2, y1, z1], [x - w / 2, y1, z1]], col: '#1c1d20', ctr, tread: i });
    }
    const cap = (xx, rr) => Array.from({ length: n }, (_, i) => [xx, y + rr * sin(i * tau / n), z + rr * cos(i * tau / n)]);
    out.push({ p: cap(x + side * w / 2, r), col: '#25272b', ctr });
    out.push({ p: cap(x + side * (w / 2 + 1.5), r * 0.62), col: '#c9ced6', ctr: [x, y, z], hub: true });
    return out;
  }
  // A cylinder standing on y (a smokestack, a pillar): n sides from y0 to y1, radius r0 at the foot, r1 at the top.
  function tube(x, z, y0, y1, r0, r1, col, n = 12, top = true) {
    const out = [], ctr = [x, (y0 + y1) / 2, z];
    for (let i = 0; i < n; i++) {
      const a0 = i * tau / n, a1 = (i + 1) * tau / n;
      out.push({ p: [[x + r0 * cos(a0), y0, z + r0 * sin(a0)], [x + r0 * cos(a1), y0, z + r0 * sin(a1)], [x + r1 * cos(a1), y1, z + r1 * sin(a1)], [x + r1 * cos(a0), y1, z + r1 * sin(a0)]], col, ctr });
    }
    if (top) out.push({ p: Array.from({ length: n }, (_, i) => [x + r1 * cos(i * tau / n), y1, z + r1 * sin(i * tau / n)]), col: deep(col, 0.5), ctr });
    return out;
  }

  // ---- The Engines: living vehicles. Local units: x right, y up, z forward; about 300 to 420 long. ----
  // Each model: faces (fixed), wheels, glass (windows drawn over the body), eyes (headlights with lids and pupils),
  // mouth (a grille), roof (height for whatever rides on top), front (z of the face), exhaust (local point).
  const MODELS = (() => {
    const car = { col: red, faces: [], glass: [], wheels: [], roof: 84, front: 168, exhaust: [0, 34, -160] };
    car.faces.push(...hull(-65, 65, -150, 96, 12, -58, 58, -144, 84, 54, red));
    car.faces.push(...hull(-56, 56, 96, 172, 12, -44, 44, 96, 160, 34, red));
    car.faces.push(...hull(-34, 34, -52, 52, 54, -25, 25, -34, 20, 80, '#18222e'));
    car.faces.push(...slab(-72, 72, 84, 92, -166, -134, deep(red, 0.25)));
    car.faces.push(...slab(-46, -38, 54, 84, -156, -146, '#202226'), ...slab(38, 46, 54, 84, -156, -146, '#202226'));
    car.faces.push(...slab(-80, -64, 14, 44, -40, 70, deep(red, 0.35)), ...slab(64, 80, 14, 44, -40, 70, deep(red, 0.35)));
    car.stripes = [[[-9, 54.6, -140], [9, 54.6, -140], [9, 54.6, 84], [-9, 54.6, 84]], [[-8, 34.6, 98], [8, 34.6, 98], [8, 34.6, 158], [-8, 34.6, 158]]];
    car.wheels.push(...wheel(-70, 30, 108, 30, 26), ...wheel(70, 30, 108, 30, 26), ...wheel(-70, 30, -104, 32, 30), ...wheel(70, 30, -104, 32, 30));
    car.eyes = [{ x: -28, y: 23, z: 168.5, rx: 14, ry: 9 }, { x: 28, y: 23, z: 168.5, rx: 14, ry: 9 }];
    car.mouth = { x0: -22, x1: 22, y0: 13, y1: 17, z: 171.6 };
    car.glass.push([[-24, 80.5, -32], [24, 80.5, -32], [24, 80.5, 18], [-24, 80.5, 18]]);

    const bus = { col: blue, faces: [], glass: [], wheels: [], roof: 200, front: 201, exhaust: [50, 24, -212] };
    bus.faces.push(...hull(-76, 76, -210, 200, 18, -73, 73, -206, 193, 190, blue));
    bus.faces.push(...slab(-70, 70, 190, 198, -198, 186, '#e6edf6'));
    bus.faces.push(...slab(-80, 80, 18, 36, 194, 212, '#2a2d33'), ...slab(-80, 80, 18, 34, -216, -204, '#2a2d33'));
    bus.faces.push(...slab(-77, 77, 86, 96, -207, 196, '#f2f4f8', { f: { flat: true } }));
    for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) {
      const z0 = -184 + i * 54, x = sd * 76.6;
      bus.glass.push([[x, 108, z0], [x, 108, z0 + 46], [x, 166, z0 + 46], [x, 166, z0]]);
    }
    bus.glass.push([[-64, 112, 193.6], [64, 112, 193.6], [62, 172, 193.6], [-62, 172, 193.6]]);
    bus.sign = [[-46, 176, 193.8], [46, 176, 193.8], [46, 186, 193.8], [-46, 186, 193.8]];
    bus.wheels.push(...wheel(-77, 34, 138, 34, 28), ...wheel(77, 34, 138, 34, 28), ...wheel(-77, 34, -140, 34, 28), ...wheel(77, 34, -140, 34, 28));
    bus.eyes = [{ x: -44, y: 56, z: 200.6, rx: 19, ry: 16 }, { x: 44, y: 56, z: 200.6, rx: 19, ry: 16 }];
    bus.mouth = { x0: -20, x1: 20, y0: 38, y1: 60, z: 200.8 };

    const rv = { col: yellow, faces: [], glass: [], wheels: [], roof: 160, front: 151, exhaust: [-55, 30, -158] };
    rv.faces.push(...hull(-76, 76, -156, 150, 30, -75, 75, -154, 148, 92, yellow));
    rv.faces.push(...hull(-71, 71, -150, 62, 92, -66, 66, -146, 36, 150, yellow));
    rv.faces.push(...slab(-62, 62, 152, 158, -132, 20, '#2b2a28'));
    rv.faces.push(...slab(-60, -40, 150, 166, 14, 30, deep(yellow, 0.3)), ...slab(40, 60, 150, 166, 14, 30, deep(yellow, 0.3)));
    rv.faces.push(...slab(-82, 82, 24, 44, 146, 166, '#2b2a28'), ...slab(-82, 82, 24, 40, -162, -150, '#2b2a28'));
    rv.faces.push(...slab(-82, -74, 74, 96, -130, 130, '#3a3834'), ...slab(74, 82, 74, 96, -130, 130, '#3a3834'));
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) {
      const z0 = -136 + i * 62, x = sd * (71.4 - 1.6 * i);
      rv.glass.push([[x, 100, z0], [x, 100, z0 + 52], [x - sd * 3, 144, z0 + 50], [x - sd * 3, 144, z0 + 2]]);
    }
    rv.glass.push([[-60, 97, 60.8], [60, 97, 60.8], [56, 146, 38.4], [-56, 146, 38.4]]);
    rv.wheels.push(...wheel(-80, 40, 104, 40, 32), ...wheel(80, 40, 104, 40, 32), ...wheel(-80, 40, -104, 40, 32), ...wheel(80, 40, -104, 40, 32));
    rv.eyes = [{ x: -48, y: 62, z: 150.6, rx: 16, ry: 16 }, { x: 48, y: 62, z: 150.6, rx: 16, ry: 16 }];
    rv.mouth = { x0: -24, x1: 24, y0: 44, y1: 82, z: 150.8 };
    return { car, bus, rv };
  })();
  const ellipsePts = (cx, cy, rx, ry, z, n = 12, a0 = 0) => Array.from({ length: n }, (_, i) => [cx + rx * cos(a0 + i * tau / n), cy + ry * sin(a0 + i * tau / n), z]);
  // Draw an Engine into the depth list. pos is the point under its middle on the ground, yaw its heading (0 = +z).
  // o: s (scale), open (eyes 0-1), look ([x, y] -1..1), lit (headlight glow 0-1), spin (wheel turns), bob, pitch, roll,
  // a (alpha), shadow (0-1), L, fog, k (light), canvas (draw on this context instead of c). Returns the roof and face
  // points in the world, for whatever rides on top or looks out.
  function engine(items, c, P, kind, pos, yaw, o = {}) {
    const M = MODELS[kind], s = o.s ?? 1, cy = cos(yaw), sy = sin(yaw), pitch = o.pitch || 0, roll = o.roll || 0, bob = o.bob || 0;
    const cp = cos(pitch), sp = sin(pitch), cr = cos(roll), sr = sin(roll);
    const W = p => {
      let x = p[0] * s, y = p[1] * s, z = p[2] * s;
      if (roll) { const x2 = x * cr - y * sr, y2 = x * sr + y * cr; x = x2; y = y2; }
      if (pitch) { const y2 = y * cp + z * sp, z2 = -y * sp + z * cp; y = y2; z = z2; }
      return [pos[0] + x * cy + z * sy, pos[1] + y + bob, pos[2] - x * sy + z * cy];
    };
    const v = P.view(pos);
    const out = { roof: W([0, M.roof, -10]), face: W([0, M.eyes[0].y, M.front + 4]), exhaust: W(M.exhaust), W };
    if (v[2] < -700 * s || (o.a ?? 1) <= 0) return out;
    items.push({ d: hypot(v[0], v[1], v[2]), draw: () => drawEngine(o.canvas || c, P, M, W, o, s, yaw) });
    return out;
  }
  function drawEngine(c, P, M, W, o, s, yaw) {
    const a = o.a ?? 1;
    c.save(); c.globalAlpha *= a;
    if ((o.shadow ?? 1) > 0) {
      const g = ellipsePts(0, 0, 110, 230, 0, 14).map(([x, z]) => W([x * (M === MODELS.bus ? 1.1 : 1), -((o.bob || 0) / s) + 1, z * (M === MODELS.bus ? 1.05 : 0.8)]));
      const q = clipNear(g.map(P.view), P.near);
      if (q.length > 2) poly(c, q.map(P.screen), rgba(black0, 0.32 * (o.shadow ?? 1)));
    }
    const spin = o.spin || 0, faces = [];
    for (const f of M.faces) faces.push({ p: f.p.map(W), col: f.col, ctr: W(f.ctr), flat: f.flat });
    for (const f of M.wheels) faces.push({ p: f.p.map(W), col: f.hub ? f.col : f.tread !== undefined ? ((f.tread + floor(spin * 12)) % 2 ? '#1a1b1e' : '#34363b') : f.col, ctr: W(f.ctr) });
    drawFaces(c, P, faces, o);
    const fwd = [sin(yaw), 0, cos(yaw)];
    const facing = p => dot3(sub(p[0], P.pos), unit(cross(sub(p[1], p[0]), sub(p[2], p[0])))) < 0;
    // Glass: dark panes with a sky sheen that slides as the Engine turns.
    for (const gl of M.glass) {
      const p = gl.map(W);
      const n = unit(cross(sub(p[1], p[0]), sub(p[2], p[0]))), mid = cen3(p);
      const side = dot3(n, sub(mid, W([0, M.roof * 0.6, 0]))) < 0 ? -1 : 1;
      if (dot3(n, sub(mid, P.pos)) * side >= 0) continue;
      const q = clipNear(p.map(P.view), P.near);
      if (q.length < 3) continue;
      const sq = q.map(P.screen);
      poly(c, sq, vfade(c, sq, '#0a1220', '#1e3550', '#6f9fc8'), rgba(white, 0.25), 1);
      const [x0] = sq[0], [x1] = sq[1], sh = frac(yaw * 0.6 + mid[0] * 0.001);
      if (abs(area(sq)) > 120) line(c, [mix(sq[0], sq[2], sh * 0.8), mix(sq[1], sq[3], sh * 0.8 + 0.15)], rgba(white, 0.28), 3);
      void x0; void x1;
    }
    for (const st of M.stripes || []) { const p = st.map(W); if (facing([p[0], p[1], p[2]]) || true) face(c, P, p, rgba(white, 0.9)); }
    if (M.sign) face(c, P, M.sign.map(W), rgba(orange, 0.95));
    // The face: grille mouth and headlight eyes, only when the front faces the camera.
    const front = W([0, M.eyes[0].y, M.front]);
    if (dot3(fwd, sub(front, P.pos)) < 0) {
      const m = M.mouth, open = o.open ?? 1, look = o.look || [0, 0], lit = o.lit ?? 0.6;
      face(c, P, [[m.x0, m.y0, m.z], [m.x1, m.y0, m.z], [m.x1, m.y1, m.z], [m.x0, m.y1, m.z]].map(W), '#121316', rgba(steel, 0.6), 1);
      const bars = 5;
      for (let i = 1; i < bars; i++) { const x = lerp(m.x0, m.x1, i / bars); seg(c, P, W([x, m.y0 + 1, m.z + 0.3]), W([x, m.y1 - 1, m.z + 0.3]), rgba(light(steel, 0.4), 0.8), 1.4 * P.f / max(60, P.view(front)[2]) * s * 3); }
      for (const e of M.eyes) {
        const ring0 = ellipsePts(e.x, e.y, e.rx * 1.22, e.ry * 1.22, e.z - 0.2, 14).map(W);
        face(c, P, ring0, '#c8ccd2', rgba(white, 0.5), 1);
        const sc = ellipsePts(e.x, e.y, e.rx, e.ry, e.z, 14).map(W), q = face(c, P, sc, lit > 0.3 ? '#fffbe8' : '#e8eef4');
        if (!q) continue;
        const ix = e.x + look[0] * e.rx * 0.35, iy = e.y + look[1] * e.ry * 0.3;
        face(c, P, ellipsePts(ix, iy, e.rx * 0.55, e.ry * 0.62, e.z + 0.2, 12).map(W), o.iris || deep(M.col, 0.1));
        face(c, P, ellipsePts(ix, iy, e.rx * 0.28, e.ry * 0.32, e.z + 0.3, 10).map(W), '#08090c');
        face(c, P, ellipsePts(ix - e.rx * 0.18, iy + e.ry * 0.22, e.rx * 0.14, e.ry * 0.14, e.z + 0.4, 8).map(W), white);
        if (open < 1) {
          const top = e.y + e.ry * 1.25, edge = lerp(e.y - e.ry * 1.25, top, open);
          const lid = [[e.x - e.rx * 1.25, edge, e.z + 0.6], [e.x + e.rx * 1.25, edge, e.z + 0.6], [e.x + e.rx * 1.25, top, e.z + 0.6], [e.x - e.rx * 1.25, top, e.z + 0.6]].map(W);
          face(c, P, lid, deep(M.col, 0.15), rgba(black0, 0.6), 1.5);
        }
        if (lit > 0 && open > 0.2) {
          const mm = P.proj(W([e.x, e.y, e.z + 2]));
          if (mm) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, mm[0], mm[1], min(500, P.f * e.rx * 4 * s / mm[2]), '#fff2c8', lit * open * 0.8); c.restore(); }
        }
      }
    }
    c.restore();
  }

  // ---- People. Feet at (x, y); about 230 units tall at s = 1. kind 'racer', 'driver', 'vendor' or 'suit'. ----
  function person(c, x, y, s, col, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0) return [x, y];
    const kind = o.kind || 'suit', suit = kind === 'suit', f = o.face ?? 1, st = o.step ?? 0, raise = o.raise ?? 0, wave = o.wave ?? 0;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * f, s); c.rotate(o.lean ?? 0);
    const look = {
      racer: { body: '#f4f4f2', trim: red, leg: '#e8e8e6', boot: '#202226' },
      driver: { body: '#26385a', trim: '#d8b45a', leg: '#1e2a40', boot: '#121418' },
      vendor: { body: '#e86a3a', trim: '#f6efe0', leg: '#3a4a6a', boot: '#e8e2d8' },
      suit: { body: col, trim: white, leg: deep(col, 0.25), boot: '#f2f2f0' }
    }[kind];
    const ls = sin(st) * 22, hip = -92, sh = -160, hd = -188;
    const kF = [-6 + ls * 0.4, -46], fF = [-10 + ls, 0], kN = [8 - ls * 0.4, -46], fN = [10 - ls, 0];
    line(c, [[-7, hip], kF, fF], deep(look.leg, 0.4), 18); line(c, [fF, [fF[0] + 12, 0]], deep(look.boot, 0.35), 10);
    const shF = [-20, sh + 8], shN = [21, sh + 8];
    const handF = wave > 0 ? [-30, sh - 60 * wave] : [-26 + sin(st) * 10, hip + 6];
    line(c, [shF, [shF[0] - 8, wave > 0 ? sh - 20 * wave : sh + 44], handF], deep(look.body, 0.45), 14);
    poly(c, [[-27, sh + 2], [27, sh + 2], [19, hip], [-19, hip]], fade(c, -27, 0, 27, 0, light(look.body, 0.42), look.body, deep(look.body, 0.6)));
    if (suit) {
      poly(c, [[-27, sh + 2], [-12, sh + 2], [-16, hip], [-19, hip]], rgba(white, 0.9));
      poly(c, [[27, sh + 2], [12, sh + 2], [16, hip], [19, hip]], rgba(white, 0.9));
      poly(c, [[-12, sh + 18], [12, sh + 18], [8, sh + 40], [-8, sh + 40]], fade(c, 0, sh + 18, 0, sh + 40, '#3a3c42', '#16171a', '#000000'));
      disc(c, 0, sh + 29, 5, orange);
      box(c, -20, hip - 8, 40, 9, '#16171a'); box(c, -6, hip - 9, 12, 11, '#c9ced6');
    } else if (kind === 'racer') {
      line(c, [[-12, sh + 4], [-12, hip - 2]], red, 6); line(c, [[12, sh + 4], [12, hip - 2]], red, 6);
      box(c, -20, hip - 8, 40, 8, '#202226'); poly(c, [[6, sh + 16], [18, sh + 16], [18, sh + 28], [6, sh + 28]], rgba(blue, 0.8));
    } else if (kind === 'driver') {
      line(c, [[0, sh + 4], [0, hip - 4]], rgba(look.trim, 0.8), 2); for (let i = 0; i < 3; i++) disc(c, 4, sh + 14 + i * 18, 2.5, look.trim);
      line(c, [[-22, sh + 6], [-10, sh + 2]], look.trim, 4); box(c, -20, hip - 8, 40, 8, '#121418');
    } else {
      poly(c, [[-16, sh + 14], [16, sh + 14], [20, hip + 30], [-20, hip + 30]], fade(c, -20, 0, 20, 0, white, '#f2ead6', '#bfb49a'));
      line(c, [[-16, sh + 14], [-24, sh - 2]], rgba(look.trim, 0.9), 2); line(c, [[16, sh + 14], [24, sh - 2]], rgba(look.trim, 0.9), 2);
      poly(c, [[-8, hip - 6], [8, hip - 6], [8, hip + 8], [-8, hip + 8]], rgba(orange, 0.8));
    }
    line(c, [[25, sh + 4], [18, hip]], rgba(white, 0.4), 2);
    line(c, [[7, hip], kN, fN], look.leg, 19); line(c, [[4, hip + 4], [kN[0] - 4, kN[1]]], rgba(white, 0.16), 4);
    line(c, [fN, [fN[0] + 13, 0]], look.boot, 10);
    const hand = raise > 0 ? mix([30 - sin(st) * 10, hip + 4], [36, sh - 56], raise) : [30 - sin(st) * 10, hip + 4];
    const elbow = mix([shN[0] + 8, sh + 46], [shN[0] + 26, sh - 4], raise);
    line(c, [shN, elbow, hand], look.body, 15); line(c, [shN, elbow], rgba(white, 0.2), 4);
    disc(c, ...hand, 7, suit ? '#f2f2f0' : kind === 'racer' ? '#202226' : '#e0a880');
    if (o.phone && raise > 0.4) { c.save(); c.translate(...hand); c.rotate(0.15); poly(c, [[-7, -30], [7, -30], [7, 2], [-7, 2]], fade(c, -7, 0, 7, 0, '#c9ced6', '#5a636e', '#1c2026')); glow(c, 0, -18, 34, sparkC, 0.8 * raise); c.restore(); }
    if (suit) {
      disc(c, 0, hd, 22, fade(c, -22, hd - 22, 22, hd + 22, light(col, 0.5), col, deep(col, 0.55)));
      poly(c, [[-14, hd - 8], [21, hd - 10], [21, hd + 6], [10, hd + 10], [-8, hd + 4]], fade(c, 0, hd - 10, 0, hd + 10, '#3a4452', '#0a0e14', '#000000'));
      line(c, [[-14, hd - 9], [21, hd - 11]], rgba(white, 0.85), 2.5);
      c.beginPath(); c.arc(0, hd, 22, -PI * 0.85, -PI * 0.2); c.strokeStyle = rgba(white, 0.55); c.lineWidth = 3; c.stroke();
    } else if (kind === 'racer') {
      disc(c, 0, hd - 2, 23, fade(c, -23, hd - 25, 23, hd + 21, white, '#e0e2e6', '#8a9098'));
      poly(c, [[2, hd - 10], [23, hd - 9], [22, hd + 6], [6, hd + 4]], fade(c, 0, hd - 10, 0, hd + 6, '#4a6a8a', '#14202e', '#05080c'));
      line(c, [[-22, hd - 4], [12, hd - 22]], red, 5);
    } else {
      disc(c, 0, hd, 18, fade(c, -18, hd - 18, 18, hd + 18, '#ffe0c4', '#e0a880', '#9a6a4a'));
      poly(c, [[-19, hd - 2], [-16, hd - 18], [0, hd - 25], [17, hd - 17], [19, hd - 5], [8, hd - 12], [-8, hd - 10]], kind === 'vendor' ? '#5a2a14' : '#1a1210');
      if (kind === 'vendor') { line(c, [[-17, hd - 6], [-28, hd + 18]], '#5a2a14', 8); line(c, [[-17, hd - 16], [17, hd - 16]], rgba(look.trim, 0.9), 4); }
      if (kind === 'driver') {
        poly(c, [[-21, hd - 12], [20, hd - 14], [24, hd - 28], [-18, hd - 30]], fade(c, 0, hd - 30, 0, hd - 12, '#3a4c72', '#1e2a40', '#0c1220'));
        poly(c, [[2, hd - 14], [34, hd - 12], [30, hd - 8], [0, hd - 10]], '#0c1018'); line(c, [[-18, hd - 16], [21, hd - 18]], look.trim, 2.5);
      }
      disc(c, 9, hd - 1, 2, '#1a1210');
    }
    c.restore();
    return [x + 22 * s * f, y - 188 * s];
  }
  // A suit coming on: a band of light runs down from the head; above it the suit, below it their own clothes.
  function suitUp(c, x, y, s, col, u, o = {}) {
    if (u <= 0) return person(c, x, y, s, col, o);
    if (u >= 1) return person(c, x, y, s, col, { ...o, kind: 'suit' });
    const top = y - 240 * s, cut = lerp(top, y + 4, u);
    c.save(); c.beginPath(); c.rect(x - 220 * s, cut, 440 * s, y - cut + 12 * s); c.clip(); person(c, x, y, s, col, o); c.restore();
    c.save(); c.beginPath(); c.rect(x - 220 * s, top - 90 * s, 440 * s, cut - top + 90 * s); c.clip(); const h = person(c, x, y, s, col, { ...o, kind: 'suit' }); c.restore();
    line(c, [[x - 70 * s, cut], [x + 70 * s, cut]], rgba(white, 0.95), 3 * s + 1); glow(c, x, cut, 110 * s, col, 0.85);
    return h;
  }

  // ---- The soul spark: a white-hot point with an engine-orange halo and flickering rays. trail: screen points, oldest first.
  function spark(c, x, y, r, t, a = 1, trail) {
    if (a <= 0 || r <= 0) return;
    c.save(); c.globalAlpha *= a; c.globalCompositeOperation = 'lighter';
    if (trail && trail.length > 1) { ribbon(c, trail, r * 0.7, sparkC, 0.9); ribbon(c, trail, r * 0.25, white, 0.8); }
    const beat = 0.85 + 0.15 * sin(t * 22) + 0.1 * sin(t * 37);
    glow(c, x, y, r * 6 * beat, hotC, 0.55); glow(c, x, y, r * 3, sparkC, 0.9); glow(c, x, y, r * 1.4, white, 1);
    for (let i = 0; i < 6; i++) {
      const an = i * tau / 6 + t * 1.7 + 0.3 * sin(t * 9 + i), len = r * (2.4 + 1.6 * noise(i + floor(t * 14) * 7));
      line(c, [polar(x, y, an, r * 0.6), polar(x, y, an, len)], rgba(i % 2 ? white : sparkC, 0.7), max(1, r * 0.16));
    }
    disc(c, x, y, r * 0.55, white);
    c.restore();
  }
  // Points along a path function, for a spark's trail.
  const trailOf = (fn, t, n = 12, dt = 0.035) => { const out = []; for (let i = n - 1; i >= 0; i--) { const p = fn(t - i * dt); if (p) out.push([p[0], p[1]]); } return out; };

  // ---- The Go-Phone and a Change Soul, close up. slot 0 to 1 is the soul sliding home; click flashes it. ----
  function goPhone(c, x, y, s, slot, t, a = 1, o = {}) {
    if (a <= 0 || s <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); c.rotate(o.tilt ?? -0.18);
    glow(c, 0, 0, 260, keyBlue2, 0.35);
    const body = [[-70, -150], [70, -150], [78, -120], [78, 150], [64, 168], [-64, 168], [-78, 150], [-78, -120]];
    poly(c, body, fade(c, -78, 0, 78, 0, '#e6eaf0', '#8c96a4', '#2c323c'), rgba(white, 0.6), 2.5);
    poly(c, [[-58, -130], [58, -130], [58, -10], [-58, -10]], fade(c, 0, -130, 0, -10, '#163a5a', '#0a2038', '#040c18'), rgba(orange, 0.8), 2);
    glow(c, 0, -70, 110, sparkC, 0.18 + 0.5 * (o.click ?? 0));
    label(c, 0, -92, 'CHANGE', 18, rgba(orange, 0.95), 900); label(c, 0, -64, 'SOUL', 26, rgba(white, 0.95), 900);
    for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) {
      const kx = -36 + q * 36, ky = 20 + r * 34;
      poly(c, [[kx - 13, ky - 10], [kx + 13, ky - 10], [kx + 13, ky + 10], [kx - 13, ky + 10]], fade(c, 0, ky - 10, 0, ky + 10, '#d8dee6', '#6a7480', '#2a3038'));
    }
    // the slot on the right edge, and the soul sliding in from the right
    poly(c, [[64, -20], [86, -20], [86, 40], [64, 40]], '#06080a', rgba(orange, 0.7), 2);
    const sx = lerp(260, 74, ease(slot));
    changeSoul(c, sx, 10, 1, t, o.col || red, 1, o.click ?? 0);
    poly(c, [[-62, -146], [-10, -146], [-40, 150], [-70, 150]], rgba(white, 0.08));
    c.restore();
  }
  // A Change Soul: a little cartridge with a tyre ring and a lit core.
  function changeSoul(c, x, y, s, t, col, a = 1, hot = 0) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    poly(c, [[-10, -34], [70, -34], [80, -24], [80, 24], [70, 34], [-10, 34]], fade(c, 0, -34, 0, 34, light(blue, 0.5), blue, deep(blue, 0.6)), rgba(white, 0.6), 2);
    disc(c, 40, 0, 26, fade(c, 14, -26, 66, 26, '#4a4c52', '#1a1b1e', '#000000'));
    for (let i = 0; i < 12; i++) { const an = i * tau / 12 + t * 3; line(c, [polar(40, 0, an, 20), polar(40, 0, an, 26)], rgba('#6a6c72', 0.9), 3); }
    glow(c, 40, 0, 40 + 40 * hot, sparkC, 0.7 + 0.3 * hot);
    disc(c, 40, 0, 11, fade(c, 30, -11, 50, 11, white, sparkC, hotC));
    poly(c, [[-10, -30], [8, -30], [8, 30], [-10, 30]], rgba(col, 0.9));
    c.restore();
  }
  const keyBlue2 = '#1f4e9a';

  // ---- The sheets between the worlds: upright panes of light. S: { x, y, z (centre), w, h (half sizes), yaw, tint,
  // a, hole: [u, v, r] in the sheet's own units, ripples: [[u, v, age 0-1, size]], world (silhouette kind), seen (0-1) }.
  const sheetAt = (S, u, v) => { const cy = cos(S.yaw || 0), sy = sin(S.yaw || 0); return [S.x + u * cy, S.y + v, S.z - u * sy]; };
  function sheet(c, P, S, t) {
    const a = S.a ?? 1;
    if (a <= 0) return;
    const corners = [[-S.w, -S.h], [S.w, -S.h], [S.w, S.h], [-S.w, S.h]].map(([u, v]) => sheetAt(S, u, v));
    const vq = clipNear(corners.map(P.view), P.near);
    if (vq.length < 3) return;
    const q = vq.map(P.screen), tn = S.tint || ice;
    c.save(); c.globalAlpha *= a;
    c.beginPath(); for (const p of q) c.lineTo(...p); c.closePath();
    let holeQ = null;
    if (S.hole && S.hole[2] > 1) {
      const hp = Array.from({ length: 28 }, (_, i) => { const an = -i * tau / 28; return P.proj(sheetAt(S, S.hole[0] + S.hole[2] * cos(an), S.hole[1] + S.hole[2] * sin(an))); });
      if (hp.every(Boolean)) { holeQ = hp; c.moveTo(hp[0][0], hp[0][1]); for (const p of hp) c.lineTo(p[0], p[1]); c.closePath(); }
    }
    c.fillStyle = vfade(c, q, rgba(light(tn, 0.65), 0.3), rgba(tn, 0.12), rgba(deep(tn, 0.1), 0.26)); c.fill('evenodd');
    // the world beyond, as a silhouette across the lower part of the pane
    if ((S.seen ?? 0.6) > 0 && S.world) glimpse(c, P, S, t, S.seen ?? 0.6);
    // shimmer bands drifting across
    for (let j = 0; j < 7; j++) {
      const v0 = -S.h + (j + 0.5) * 2 * S.h / 7, pts = [];
      for (let i = 0; i <= 10; i++) { const u = -S.w + i * 2 * S.w / 10, p = P.proj(sheetAt(S, u, v0 + 18 * sin(t * 1.3 + i * 0.7 + j * 1.9))); if (p) pts.push(p); }
      if (pts.length > 1) line(c, pts, rgba(white, 0.1 + 0.08 * sin(t * 2 + j)), 2);
    }
    poly(c, q, 'rgba(0,0,0,0)', rgba(light(tn, 0.75), 0.75), 2.5);
    c.globalCompositeOperation = 'lighter';
    for (const p of q) glow(c, p[0], p[1], 40, tn, 0.5);
    for (const [u, v, age, size] of S.ripples || []) {
      if (age <= 0 || age >= 1) continue;
      for (let k = 0; k < 3; k++) {
        const r = (size || S.w * 0.8) * clamp(age - k * 0.12, 0, 1), pts = [];
        if (r <= 0) continue;
        for (let i = 0; i <= 32; i++) { const an = i * tau / 32, p = P.proj(sheetAt(S, u + r * cos(an), v + r * 0.9 * sin(an))); if (p) pts.push(p); }
        if (pts.length > 1) line(c, pts, rgba(light(tn, 0.8), 0.7 * (1 - age)), 3 + 6 * (1 - age));
      }
    }
    if (holeQ) {
      line(c, holeQ.concat([holeQ[0]]), rgba(sparkC, 0.9), 3);
      for (let i = 0; i < 28; i++) if (noise(i + floor(t * 18) * 31) > 0.45) { const p = holeQ[i]; glow(c, p[0], p[1], 26, i % 3 ? sparkC : white, 0.8); disc(c, p[0], p[1], 2.5, white); }
    }
    c.restore();
  }
  // What a sheet shows of its world: shapes along the bottom of the pane.
  function glimpse(c, P, S, t, a) {
    const k = S.world, pts = (list) => list.map(([u, v]) => P.proj(sheetAt(S, u * S.w, -S.h + v * S.h)));
    const fill = (list, col) => { const q = pts(list); if (q.every(Boolean)) poly(c, q, col); };
    c.save(); c.globalAlpha *= a * 0.75;
    const n = 9;
    for (let i = 0; i < n; i++) {
      const u0 = -1 + i * 2 / n, u1 = u0 + 2 / n, um = (u0 + u1) / 2, hgt = 0.25 + 0.5 * noise(i + S.z * 0.01);
      if (k === 'forest') fill([[u0, 0], [um, hgt], [u1, 0]], rgba('#2e8a4a', 0.55));
      else if (k === 'dunes') fill([[u0 - 0.1, 0], [um, hgt * 0.4], [u1 + 0.1, 0]], rgba('#e0a850', 0.5));
      else if (k === 'ice') fill([[u0 + 0.05, 0], [um, hgt * 1.1], [u1 - 0.05, 0]], rgba('#e8f8ff', 0.6));
      else if (k === 'chrome') fill([[u0 + 0.03, 0], [u0 + 0.03, hgt * 0.9], [u1 - 0.03, hgt * 0.9], [u1 - 0.03, 0]], rgba('#9aa8bc', 0.55));
      else if (k === 'sea') fill([[u0, 0], [u0, 0.12 + 0.04 * sin(t * 2 + i)], [u1, 0.12 + 0.04 * sin(t * 2 + i + 1)], [u1, 0]], rgba('#3a8ad0', 0.5));
      else if (k === 'human') { fill([[u0 - 0.15, 0], [um, 0.18 + hgt * 0.25], [u1 + 0.15, 0]], rgba('#5ab85a', 0.55)); }
      else if (k === 'machine') fill([[u0 + 0.06, 0], [u0 + 0.06, hgt * 0.7], [um, hgt * 0.8], [u1 - 0.06, hgt * 0.7], [u1 - 0.06, 0]], rgba('#c8a070', 0.5));
    }
    c.restore();
  }

  // ---- The bright void between the worlds: a pale sky with light motes; P is the camera (motes drift against it). ----
  function voidSky(c, X, Y, P, t, a = 1, mood = 0) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a;
    const hz = P ? P.horizon : 0;
    full(c, X, Y, fade(c, 0, -Y * 1.5, 0, Y * 1.5, tint('#fbfdff', '#3a2a5a', mood), tint('#cfdcff', '#5a3a6a', mood), tint('#8a92d8', '#1a1020', mood)));
    glow(c, 0, hz, hypot(X, Y) * 1.1, tint('#ffffff', '#ff9a5a', mood), 0.55);
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 160; i++) {
      const px = (noise(i + 2000) - 0.5) * X * 2.6 - (P ? P.yaw * 600 * (0.4 + noise(i + 2003)) : 0), py = (noise(i + 2001) - 0.5) * Y * 2.4 + 30 * sin(t * 0.4 + i);
      const r = 1 + 3.5 * noise(i + 2002), tw = 0.4 + 0.6 * abs(sin(t * (0.6 + noise(i + 2004)) + i));
      const x = ((px + X * 1.3) % (X * 2.6) + X * 2.6) % (X * 2.6) - X * 1.3;
      disc(c, x, py, r, rgba(i % 5 ? white : sparkC, 0.5 * tw));
    }
    c.restore();
  }
  // A road of light floating in the void, along z from z0 to z1 at height y, its x bending with xOf(z).
  function lightRoad(c, P, z0, z1, t, o = {}) {
    const w = o.w || 170, y = o.y || 0, xOf = o.xOf || (() => 0), stepZ = o.step || 140, a = o.a ?? 1;
    const strips = [];
    for (let z = z0; z < z1; z += stepZ) {
      const zb = min(z + stepZ, z1), xa = xOf(z), xb = xOf(zb), v = P.view([xa, y, z]);
      if (v[2] < -stepZ * 2 || v[2] > 9000) continue;
      strips.push({ d: hypot(...v), z, zb, xa, xb });
    }
    strips.sort((p, q) => q.d - p.d);
    c.save(); c.globalAlpha *= a;
    for (const s of strips) {
      const fadeK = clamp(1 - s.d / 9000, 0, 1);
      face(c, P, [[s.xa - w, y, s.z], [s.xa + w, y, s.z], [s.xb + w, y, s.zb], [s.xb - w, y, s.zb]], q => vfade(c, q, rgba('#6a7ad8', 0.5 * fadeK), rgba('#aab8ff', 0.4 * fadeK), rgba('#ffffff', 0.55 * fadeK)));
      seg(c, P, [s.xa - w, y + 1, s.z], [s.xb - w, y + 1, s.zb], rgba(o.edge || orange, 0.9 * fadeK), 3);
      seg(c, P, [s.xa + w, y + 1, s.z], [s.xb + w, y + 1, s.zb], rgba(o.edge || orange, 0.9 * fadeK), 3);
      if (floor(s.z / stepZ) % 2 === 0) seg(c, P, [s.xa, y + 1, s.z], [s.xb, y + 1, s.zb], rgba(white, 0.8 * fadeK), 2.5);
    }
    c.restore();
  }

  // ---- The Gaiark. The three Pollution Ministers as silhouettes (kind 0 land, 1 sky, 2 water); feet at (x, y). ----
  function minister(c, x, y, s, kind, t, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    const dark = fade(c, -120, 0, 120, 0, '#3a3a2a', '#14140e', '#050504'), rim = rgba(toxic, 0.55), sway = 6 * sin(t * 1.1 + kind);
    if (kind === 0) {          // land: heavy, a horned helmet and a great spanner
      poly(c, [[-70, -260], [70, -260], [96, -120], [60, 0], [-60, 0], [-96, -120]], dark, rim, 2.5);
      poly(c, [[-44, -330], [44, -330], [50, -262], [-50, -262]], dark, rim, 2);
      poly(c, [[-44, -326], [-90, -380], [-60, -322]], dark, rim, 2); poly(c, [[44, -326], [90, -380], [60, -322]], dark, rim, 2);
      line(c, [[96, -160], [150, -60 + sway]], '#1a1a12', 22);
      poly(c, [[136, -80 + sway], [176, -100 + sway], [186, -60 + sway], [150, -40 + sway]], dark, rim, 2);
    } else if (kind === 1) {   // sky: tall and thin, a cape that frays into smoke
      for (let i = 0; i < 8; i++) { const u = frac(t * 0.25 + i / 8); disc(c, (noise(i + 60) - 0.5) * 160 + sway, -40 - u * 300, 40 + 40 * u, rgba('#2a2a22', 0.3 * (1 - u))); }
      poly(c, [[-30, -380], [30, -380], [110 + sway, 0], [-110 + sway, 0]], dark, rim, 2.5);
      disc(c, 0, -400, 34, dark); poly(c, [[-18, -432], [0, -480], [18, -432]], dark, rim, 2);
      line(c, [[30, -330], [100, -260 + sway], [150, -270 + sway * 2]], '#1a1a12', 12);
    } else {                   // water: curved, pipes on its back that vent steam
      poly(c, [[-50, -300], [50, -300], [80, -200], [50, -100], [90, 0], [-90, 0], [-50, -100], [-80, -200]], dark, rim, 2.5);
      disc(c, 0, -320, 38, dark);
      for (const sd of [-1, 1]) {
        line(c, [[sd * 40, -280], [sd * 80, -340], [sd * 80, -400]], '#2a2a20', 16);
        for (let i = 0; i < 4; i++) { const u = frac(t * 0.8 + i / 4 + (sd > 0 ? 0.5 : 0)); disc(c, sd * 80 + sd * 20 * u, -400 - u * 120, 12 + 30 * u, rgba('#e8eee8', 0.35 * (1 - u))); }
      }
    }
    const ey = kind === 0 ? -298 : kind === 1 ? -402 : -322;
    for (const sd of [-1, 1]) { glow(c, sd * 13, ey, 30, toxic, 0.9); disc(c, sd * 13, ey, 4.5, '#f8ffd8'); }
    c.restore();
  }
  // A minister's sign: a rusted cog with that minister's mark (spanner, smokestacks, a drop). crack 0 to 1 splits it.
  function sign(c, x, y, r, kind, t, a = 1, crack = 0) {
    if (a <= 0 || r <= 0) return;
    c.save(); c.globalAlpha *= a * (1 - 0.8 * rise(crack, 0.6, 1)); c.translate(x, y);
    glow(c, 0, 0, r * 2.2, toxic, 0.25);
    const halves = crack > 0 ? [-1, 1] : [0];
    for (const hf of halves) {
      c.save();
      if (hf) { c.beginPath(); c.rect(hf < 0 ? -r * 2 : 0, -r * 2, r * 2, r * 4); c.clip(); c.translate(hf * r * 0.5 * crack, r * 0.3 * crack * crack); c.rotate(hf * 0.25 * crack); }
      const teeth = Array.from({ length: 24 }, (_, i) => polar(0, 0, i * tau / 24 + t * 0.2, i % 2 ? r : r * 0.86));
      poly(c, teeth, fade(c, -r, -r, r, r, '#b87a4a', '#6a3a1e', '#24100a'), rgba('#2a1a10', 0.9), 2);
      disc(c, 0, 0, r * 0.66, fade(c, 0, -r, 0, r, '#3a3426', '#1c1810', '#0a0806'));
      if (kind === 0) { line(c, [[-r * 0.36, r * 0.36], [r * 0.3, -r * 0.3]], rgba(toxic, 0.9), r * 0.12); disc(c, r * 0.34, -r * 0.34, r * 0.16, rgba(toxic, 0.9)); disc(c, r * 0.34, -r * 0.34, r * 0.07, '#1c1810'); }
      else if (kind === 1) { for (let i = -1; i <= 1; i++) poly(c, [[i * r * 0.22 - r * 0.07, r * 0.36], [i * r * 0.22 + r * 0.07, r * 0.36], [i * r * 0.22 + r * 0.05, -r * 0.2], [i * r * 0.22 - r * 0.05, -r * 0.2]], rgba(toxic, 0.9)); disc(c, 0, -r * 0.34, r * 0.18, rgba(toxic, 0.5)); }
      else { poly(c, [[0, -r * 0.42], [r * 0.26, r * 0.06], [0, r * 0.38], [-r * 0.26, r * 0.06]], rgba(toxic, 0.9)); }
      c.restore();
    }
    if (crack > 0 && crack < 1) { c.globalCompositeOperation = 'lighter'; line(c, [[0, -r], [r * 0.08, -r * 0.3], [-r * 0.06, r * 0.2], [0, r]], rgba(white, 0.9 * (1 - crack)), 4); }
    c.restore();
  }
  // Smog: billows rising from a line of sources; dense 0 to 1.
  function smogBank(c, X, Y, y0, t, dense, seed = 0, a = 1) {
    if (dense <= 0 || a <= 0) return;
    c.save(); c.globalAlpha *= a;
    for (let i = 0; i < 16; i++) {
      const u = frac(t * 0.05 + noise(i + seed)), x = lerp(-X * 1.3, X * 1.3, noise(i + seed + 1)) + 60 * sin(t * 0.3 + i), y = y0 - u * Y * 0.9 * dense;
      cloud(c, x, y, (0.7 + 1.1 * noise(i + seed + 2)) * (0.6 + dense), smogC[1], smogC[0], smogC[2], 0.22);
    }
    c.restore();
  }

  // ---- The machine beast climbing out of a scrap heap; up 0 to 1 is how far out it is; choke puffs smog. ----
  function beast(c, x, y, s, t, o = {}) {
    const a = o.a ?? 1, up = o.up ?? 1;
    if (a <= 0 || s <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.rect(-600, -1400, 1200, 1400); c.clip();
    c.translate(0, (1 - up) * 900);
    const sway = 10 * sin(t * 0.9), metal = (x0, x1) => fade(c, x0, 0, x1, 0, '#8a8478', '#4a453c', '#16140f');
    // smokestack shoulders
    for (const sd of [-1, 1]) {
      poly(c, [[sd * 150, -640], [sd * 210, -640], [sd * 200, -980], [sd * 160, -980]], metal(sd * 150, sd * 210), rgba(toxic, 0.3), 2);
      for (let i = 0; i < 4; i++) box(c, min(sd * 150, sd * 210), -700 - i * 70, 60, 10, rgba('#2a2620', 0.8));
      ring(c, sd * 180, -980, 22, rgba('#1a1814', 1), 6);
      glow(c, sd * 180, -990, 60, hotC, 0.4 + 0.3 * sin(t * 6 + sd));
    }
    // arms of pipe with claw hands
    for (const sd of [-1, 1]) {
      const sh = [sd * 170, -600], el = [sd * 300, -420 + sway * sd], hd = [sd * 330, -240 + sway];
      line(c, [sh, el, hd], '#3a3630', 64); line(c, [sh, el, hd], rgba('#9a9282', 0.4), 18);
      for (let i = 0; i < 3; i++) { const an = PI / 2 + (i - 1) * 0.5; line(c, [hd, polar(hd[0], hd[1], an, 90)], '#2a2620', 22); }
    }
    // body: a furnace with a grille mouth
    poly(c, [[-180, -680], [180, -680], [220, -300], [140, 0], [-140, 0], [-220, -300]], metal(-220, 220), rgba(toxic, 0.4), 3);
    for (let i = 0; i < 12; i++) { disc(c, -160 + i * 29, -660, 6, '#c8c0b0'); disc(c, -200 + i * 36, -310, 6, '#9a9282'); }
    poly(c, [[-110, -520], [110, -520], [90, -380], [-90, -380]], '#0a0806');
    const fire = 0.6 + 0.4 * sin(t * 9);
    glow(c, 0, -450, 220, hotC, 0.6 * fire);
    for (let i = 0; i < 7; i++) line(c, [[-90 + i * 30, -515], [-80 + i * 27, -385]], '#3a3630', 10);
    // head with toxic eyes
    poly(c, [[-110, -800], [110, -800], [130, -680], [-130, -680]], metal(-130, 130), rgba(toxic, 0.4), 3);
    for (const sd of [-1, 1]) { glow(c, sd * 54, -744, 70, toxic, 0.9); poly(c, [[sd * 24, -760], [sd * 86, -756], [sd * 80, -730], [sd * 28, -734]], '#f4ffc8'); }
    c.restore();
  }
  // A heap of scrap: tyres, panels and pipes, shaded; (x, y) is its foot.
  function heap(c, x, y, s, seed = 0) {
    c.save(); c.translate(x, y); c.scale(s, s);
    poly(c, [[-420, 0], [-260, -170], [-60, -260], [140, -230], [330, -120], [440, 0]], fade(c, 0, -260, 0, 0, '#5a4a3a', '#2e261e', '#120e0a'));
    for (let i = 0; i < 46; i++) {
      const u = noise(i + seed), v = noise(i + seed + 1), px = (u - 0.5) * 760, py = -v * 220 * (1 - abs(u - 0.5) * 1.6), k = noise(i + seed + 2);
      if (k < 0.3) { ring(c, px, py, 20 + 14 * v, '#141414', 10); ring(c, px, py, 8, '#5a5a5a', 3); }
      else if (k < 0.7) { const an = noise(i + seed + 3) * PI; poly(c, [polar(px, py, an, 40), polar(px, py, an + 1.2, 26), polar(px, py, an + PI, 40), polar(px, py, an + PI + 1.2, 26)], fade(c, px - 40, py, px + 40, py, '#9a7a5a', '#5a4030', '#2a1a10')); }
      else line(c, [[px - 50, py], [px + 50, py - 20]], '#6a6a66', 10);
    }
    c.restore();
  }

  // ---- The tachometer and gear number (Act 2), drawn level in a corner. ----
  function tach(c, x, y, r, val, gear, t, a = 1) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y);
    disc(c, 0, 0, r * 1.08, fade(c, -r, -r, r, r, '#c9ced6', '#5a636e', '#1c2026'));
    disc(c, 0, 0, r, fade(c, 0, -r, 0, r, '#1a2230', '#0a0e16', '#020408'));
    const a0 = PI * 0.75, a1 = PI * 2.25;
    for (let i = 0; i <= 10; i++) {
      const an = lerp(a0, a1, i / 10), hot2 = i >= 8;
      line(c, [polar(0, 0, an, r * 0.92), polar(0, 0, an, r * (i % 2 ? 0.84 : 0.76))], hot2 ? red : rgba(white, 0.8), i % 2 ? 2 : 3);
    }
    c.beginPath(); c.arc(0, 0, r * 0.88, lerp(a0, a1, 0.8), a1); c.strokeStyle = rgba(red, 0.7); c.lineWidth = r * 0.06; c.stroke();
    const an = lerp(a0, a1, clamp(val, 0, 1.02)) + 0.02 * sin(t * 40) * (val > 0.85 ? 1 : 0);
    line(c, [polar(0, 0, an + PI, r * 0.16), polar(0, 0, an, r * 0.86)], orange, r * 0.06);
    glow(c, ...polar(0, 0, an, r * 0.8), r * 0.4, orange, 0.6);
    disc(c, 0, 0, r * 0.1, '#c9ced6');
    label(c, 0, r * 0.62, String(gear), r * 0.42, val > 0.85 ? red : white, 900);
    label(c, 0, r * 0.3, 'GEAR', r * 0.14, rgba(white, 0.6), 700);
    c.restore();
  }

  // ---- Inside the engine block: two banks of glass cylinders either side of an aisle down +z, pistons pumping,
  // rods to a turning crank, spark plugs firing in turn, an exhaust port glowing at the far end. ----
  const CYL = { n: 6, gap: 330, x: 240, r: 100, h: 380 };
  const ZEXIT = CYL.n * CYL.gap + 300;
  const cylPh = (i, sd, rev) => frac(rev + i * 0.37 + (sd > 0 ? 0.5 : 0));
  const pistonY = ph => 200 + 110 * cos(ph * tau);
  const fireOf = ph => ph < 0.14 ? 1 - ph / 0.14 : 0;
  function block(items, c, P, t, o) {
    const rev = o.rev, heat = o.heat ?? 1;
    // walls, floor and ceiling in strips along z, so the cylinders sort in between
    for (let z = -900; z < ZEXIT; z += 330) {
      const zb = z + 330, v = P.view([0, 200, z + 165]);
      if (v[2] < -500) continue;
      const d = hypot(...v);
      items.push({ d: d + 900, draw: () => {
        const dk = clamp(1 - d / 5200, 0.15, 1), wall = q => vfade(c, q, tint('#05070a', '#1a2a44', dk), tint('#05070a', '#2a3a52', dk), tint('#05070a', '#5a6a80', dk * 0.9));
        for (const sd of [-1, 1]) {
          face(c, P, [[sd * 560, -220, z], [sd * 560, -220, zb], [sd * 560, 640, zb], [sd * 560, 640, z]], wall);
          for (const by of [580, -170]) { const p = P.proj([sd * 556, by, z + 165]); if (p) disc(c, p[0], p[1], max(1, P.f * 9 / p[2]), rgba('#c9ced6', 0.7 * dk)); }
          seg(c, P, [sd * 555, 440, z], [sd * 555, 440, zb], rgba('#4ad0ff', (0.4 + 0.3 * sin(t * 3 + z * 0.01)) * dk), 3);
          seg(c, P, [sd * 555, 470, z], [sd * 555, 470, zb], rgba('#4ad0ff', 0.25 * dk), 2);
        }
        face(c, P, [[-560, -220, z], [560, -220, z], [560, -220, zb], [-560, -220, zb]], q => vfade(c, q, tint('#020304', '#14100c', dk), tint('#020304', '#2a2018', dk), tint('#020304', '#4a3a2a', dk)));
        face(c, P, [[-560, 640, zb], [560, 640, zb], [560, 640, z], [-560, 640, z]], tint('#020304', '#141c28', dk));
        seg(c, P, [0, -219, z], [0, -219, zb], rgba(orange, 0.25 * dk), 2);
      } });
    }
    // the crankshaft down the middle, turning
    for (let i = 0; i < CYL.n; i++) {
      const z = i * CYL.gap, v = P.view([0, -140, z]);
      if (v[2] < -400) continue;
      const d = hypot(...v);
      items.push({ d: d + 300, draw: () => {
        const an = (rev + i * 0.37) * tau, pin = [60 * sin(an), -140 + 60 * cos(an), z];
        seg(c, P, [0, -140, z - CYL.gap / 2], [0, -140, z + CYL.gap / 2], '#4a525c', max(2, P.f * 36 / max(60, d)));
        seg(c, P, [0, -140, z], pin, '#8a949e', max(2, P.f * 40 / max(60, d)));
        for (const sd of [-1, 1]) {
          const ph = cylPh(i, sd, rev), top = pistonY(ph), pp = [sd * CYL.x, top - 50, z];
          seg(c, P, pin, pp, '#6a747e', max(2, P.f * 26 / max(60, d)));
          seg(c, P, pin, pp, rgba(white, 0.25), max(1, P.f * 6 / max(60, d)));
        }
      } });
    }
    // the cylinders: inner wall, piston, then the glass front
    for (let i = 0; i < CYL.n; i++) for (const sd of [-1, 1]) {
      const x = sd * CYL.x, z = i * CYL.gap, v = P.view([x, 200, z]);
      if (v[2] < -300) continue;
      const ph = cylPh(i, sd, rev), fire = fireOf(ph) * heat, d = hypot(...v);
      items.push({ d, draw: () => cylinder(c, P, x, z, ph, fire, t, i * 2 + (sd > 0 ? 1 : 0), o) });
    }
    // the exhaust port at the far end
    const xo = o.exit ?? 0.3, pv = P.view([0, 220, ZEXIT]);
    if (pv[2] > 0) items.push({ d: hypot(...pv) + 400, draw: () => {
      const pts = Array.from({ length: 30 }, (_, k) => [180 * cos(k * tau / 30), 220 + 180 * sin(k * tau / 30), ZEXIT]);
      const q = face(c, P, pts, '#0a0604');
      if (!q) return;
      const m = P.proj([0, 220, ZEXIT]), r = P.f * 180 / m[2];
      c.save(); c.globalCompositeOperation = 'lighter';
      glow(c, m[0], m[1], r * (1.6 + 2 * xo), hotC, 0.5 + 0.5 * xo); glow(c, m[0], m[1], r * (0.8 + 1.4 * xo), white, xo);
      ring(c, m[0], m[1], r, rgba(sparkC, 0.8), max(2, r * 0.08));
      c.restore();
    } });
  }
  function cylinder(c, P, x, z, ph, fire, t, seed, o) {
    const R = CYL.r, H = CYL.h, n = 14, top = pistonY(ph), walls = [];
    for (let k = 0; k < n; k++) {
      const a0 = k * tau / n, a1 = (k + 1) * tau / n;
      const p = [[x + R * cos(a0), 0, z + R * sin(a0)], [x + R * cos(a1), 0, z + R * sin(a1)], [x + R * cos(a1), H, z + R * sin(a1)], [x + R * cos(a0), H, z + R * sin(a0)]];
      const mid = cen3(p), out = unit([mid[0] - x, 0, mid[2] - z]);
      walls.push({ p, near: dot3(out, sub(mid, P.pos)) < 0 });
    }
    const steelK = 0.55 + 0.45 * fire;
    for (const w of walls) if (!w.near) face(c, P, w.p, q => vfade(c, q, tint('#0a0e14', '#ff9a4a', fire * 0.8), tint('#1a2230', '#ff6a1a', fire * 0.5), '#05070a'));
    // combustion above the piston
    if (fire > 0) {
      const m = P.proj([x, (top + H) / 2, z]);
      if (m) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, m[0], m[1], min(900, P.f * 260 / m[2]), hotC, fire); glow(c, m[0], m[1], min(600, P.f * 120 / m[2]), '#fff0c0', fire); c.restore(); }
    }
    // the piston: a short drum with rings
    const pis = tube(x, z, top - 90, top, R * 0.94, R * 0.94, '#9aa4ae', 12, true);
    drawFaces(c, P, pis, { k: 0.9 + 0.4 * fire });
    for (const ry of [top - 18, top - 32]) ringOn(c, P, x, z, R * 0.95, rgba('#2a3038', 0.8), 2, ry, 18);
    // the glass front
    for (const w of walls) if (w.near) {
      c.save(); c.globalAlpha *= 0.24 * steelK;
      face(c, P, w.p, q => vfade(c, q, '#dfefff', '#7a9ac0', '#2a3a52'));
      c.restore();
    }
    for (const yy of [0, H]) ringOn(c, P, x, z, R, rgba(tint('#9ab8d8', '#ffd08a', fire), 0.8), 2.5, yy, 24);
    const rim = P.proj([x - R * 0.7, H * 0.5, z - R * 0.7]);
    if (rim) { const p2 = P.proj([x - R * 0.7, H * 0.9, z - R * 0.7]); if (p2) line(c, [rim, p2], rgba(white, 0.35), 2); }
    // the head, the plug and its spark
    drawFaces(c, P, slab(x - R - 18, x + R + 18, H, H + 60, z - R - 18, z + R + 18, keyBlue2), { k: 0.8 });
    drawFaces(c, P, tube(x, z, H + 60, H + 110, 16, 12, '#e8ecf0', 8), {});
    const plug = P.proj([x, H + 4, z]);
    if (plug && fire > 0.2) {
      c.save(); c.globalCompositeOperation = 'lighter';
      const r = P.f * 30 / plug[2];
      for (let k = 0; k < 4; k++) { const an = noise(seed * 9 + k + floor(t * 30)) * tau; line(c, [plug, polar(plug[0], plug[1], an, r * (1 + noise(k + seed)))], rgba(white, fire), max(1, r * 0.1)); }
      glow(c, plug[0], plug[1], r * 3, '#bfe0ff', fire);
      c.restore();
    }
    void o;
  }
  // Embers and oil haze in the block (world points, drawn additive on the front plane).
  function blockMotes(c, P, t, a, n = 180) {
    if (a <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const u = frac(noise(i + 3000) + t * (0.05 + 0.08 * noise(i + 3001)));
      const p = P.proj([(noise(i + 3002) - 0.5) * 1000, -200 + u * 820, (noise(i + 3003)) * (ZEXIT + 800) - 600]);
      if (!p) continue;
      const r = max(0.6, P.f * (2 + 4 * noise(i + 3004)) / p[2]);
      disc(c, p[0], p[1], r, rgba(i % 3 ? sparkC : '#ffd8a0', a * 0.7 * sin(u * PI)));
    }
    c.restore();
  }

  // ---- The Human World: rolling hills, a winding road, trees, sky. mood: 0 day, 1 dusk. smog 0-1 browns it. ----
  const hillH = (x, z) => 150 * sin(x * 0.0011 + 0.7) * cos(z * 0.0009) + 240 * sin(z * 0.00045 + 1.3) + 50 * sin(x * 0.004 + z * 0.003);
  const roadX = z => 520 * sin(z * 0.0006) + 200 * sin(z * 0.0013 + 1);
  const groundY = (x, z) => { const rx = roadX(z), w = clamp(1 - abs(x - rx) / 520, 0, 1), e = w * w * (3 - 2 * w); return lerp(hillH(x, z), hillH(rx, z) - 6, e); };
  const TREES = Array.from({ length: 320 }, (_, i) => {
    const x = (noise(i + 4000) - 0.5) * 9000, z = noise(i + 4001) * 11000 - 2500;
    return { x, z, s: 0.7 + 0.8 * noise(i + 4002), k: noise(i + 4003) };
  }).filter(tr => abs(tr.x - roadX(tr.z)) > 260);
  function sky(c, X, Y, P, t, mood, smog = 0) {
    const top = tint(tint('#3a86e8', '#2a2050', mood), '#4a4232', smog * 0.8), mid = tint(tint('#8cc4ff', '#e07a5a', mood), '#8a7a5a', smog * 0.8), low = tint(tint('#e8f4ff', '#ffc070', mood), '#a89878', smog * 0.8);
    full(c, X, Y, fade(c, 0, P.horizon - Y * 1.6, 0, P.horizon + 30, top, mid, low));
    const sun = farPoint(P, 0.5 - mood * 0.3, lerp(0.5, 0.04, mood));
    if (sun) { glow(c, sun[0], sun[1], 700, tint('#fff4d8', '#ff8a3a', mood), 0.55 * (1 - smog * 0.6)); glow(c, sun[0], sun[1], 120, white, 0.9 * (1 - smog * 0.5)); disc(c, sun[0], sun[1], 34, rgba(tint('#ffffff', '#ffd0a0', mood), 0.95 - smog * 0.4)); }
    for (let i = 0; i < 9; i++) {
      const q = farPoint(P, -1.2 + i * 0.35 + t * 0.004, 0.06 + 0.12 * noise(i + 4100));
      if (q) cloud(c, q[0], q[1], 0.5 + 0.7 * noise(i + 4101), tint(tint('#ffffff', '#ffb890', mood), '#8a806a', smog), tint(tint('#b8d0ec', '#7a4a6a', mood), '#4a4434', smog), white, 0.22);
    }
  }
  function hills(items, c, P, t, o = {}) {
    const mood = o.mood || 0, smog = o.smog || 0, cell = o.cell || 300, X = o.X, Y = o.Y;
    const grass = tint(tint('#5fae4a', '#4a5a3a', mood), '#6a5a3a', smog), sky0 = tint(tint('#cfe6ff', '#e09070', mood), '#a89878', smog);
    const L = mood > 0.5 ? unit([0.6, 0.35, 0.7]) : SUN;
    const cz = P.pos[2], cx = P.pos[0], fwd = [sin(P.yaw), cos(P.yaw)];
    const gx0 = floor((cx - 5000) / cell), gx1 = floor((cx + 5000) / cell), gz0 = floor((cz - 5000) / cell), gz1 = floor((cz + 5000) / cell);
    for (let gx = gx0; gx <= gx1; gx++) for (let gz = gz0; gz <= gz1; gz++) {
      const x0 = gx * cell, z0 = gz * cell, mx = x0 + cell / 2, mz = z0 + cell / 2;
      if ((mx - cx) * fwd[0] + (mz - cz) * fwd[1] < -cell * 2) continue;
      const v = P.view([mx, groundY(mx, mz), mz]);
      if (v[2] < -cell * 1.5 || v[2] > 7000) continue;
      if (v[2] > 0 && abs(v[0]) > v[2] * (max(X, Y) / P.f + 0.4) + cell * 2) continue;
      const d = hypot(...v);
      items.push({ d: d + 1e6, draw: () => {
        const p = [[x0, groundY(x0, z0), z0], [x0 + cell, groundY(x0 + cell, z0), z0], [x0 + cell, groundY(x0 + cell, z0 + cell), z0 + cell], [x0, groundY(x0, z0 + cell), z0 + cell]];
        const n = unit(cross(sub(p[3], p[0]), sub(p[1], p[0]))), k = 0.55 + 0.55 * max(0, dot3(n, L));
        const fogU = clamp((d - 1500) / 5500, 0, 0.95), shadeN = noise(gx * 13 + gz * 7) * 0.08;
        const col = tint(tone(grass, k + shadeN), sky0, fogU);
        face(c, P, p, col, d < 2500 ? rgba(tone(grass, k - 0.2), 0.25) : null, 1);
        if (o.clean && o.clean(mx, mz) > 0) { c.save(); c.globalAlpha *= o.clean(mx, mz) * (1 - fogU); face(c, P, p, tone('#7ad05a', k)); c.restore(); }
      } });
    }
    // the road: asphalt strips with a dashed centre
    if (o.road !== false) for (let z = floor((cz - 1500) / 120) * 120; z < cz + 6500; z += 120) {
      const xa = roadX(z), xb = roadX(z + 120), v = P.view([xa, groundY(xa, z), z]);
      if (v[2] < -300 || v[2] > 7000) continue;
      const d = hypot(...v);
      items.push({ d: d + 5e5, draw: () => {
        const ya = groundY(xa, z) + 3, yb = groundY(xb, z + 120) + 3, fogU = clamp((d - 1500) / 5500, 0, 0.95), w = 150;
        face(c, P, [[xa - w, ya, z], [xa + w, ya, z], [xb + w, yb, z + 120], [xb - w, yb, z + 120]], tint(tint('#4a4c52', '#3a3236', mood), sky0, fogU));
        seg(c, P, [xa - w + 8, ya + 1, z], [xb - w + 8, yb + 1, z + 120], rgba(white, 0.7 * (1 - fogU)), 2);
        seg(c, P, [xa + w - 8, ya + 1, z], [xb + w - 8, yb + 1, z + 120], rgba(white, 0.7 * (1 - fogU)), 2);
        if (floor(z / 120) % 2) seg(c, P, [xa, ya + 1, z + 20], [xb, yb + 1, z + 100], rgba('#ffd24a', 0.85 * (1 - fogU)), 3);
      } });
    }
    // trees: round shaded crowns on a trunk
    if (o.trees !== false) for (const tr of TREES) {
      if (o.clear && hypot(tr.x - o.clear[0], tr.z - o.clear[1]) < o.clear[2]) continue;
      const y = groundY(tr.x, tr.z), v = P.view([tr.x, y, tr.z]);
      if (v[2] < 40 || v[2] > 6500 || abs(v[0]) > v[2] * (max(X, Y) / P.f + 0.3) + 300) continue;
      const d = hypot(...v);
      items.push({ d, draw: () => {
        const base = P.proj([tr.x, y, tr.z]), sc = P.f * tr.s / base[2], fogU = clamp((d - 1500) / 5000, 0, 0.9);
        const leaf = tint(tint(tr.k > 0.5 ? '#3f8a3a' : '#5a9a3a', '#3a4a30', mood), '#5a4a30', smog * 0.7);
        line(c, [base, [base[0], base[1] - 90 * sc]], tint('#4a3020', sky0, fogU), max(1, 14 * sc));
        for (let k = 0; k < 3; k++) {
          const cx2 = base[0] + (k - 1) * 30 * sc, cy2 = base[1] - (110 + (k === 1 ? 40 : 0)) * sc, r = (k === 1 ? 70 : 54) * sc;
          disc(c, cx2, cy2, r, fade(c, cx2 - r, cy2 - r, cx2 + r, cy2 + r, tint(light(leaf, 0.3), sky0, fogU), tint(leaf, sky0, fogU), tint(deep(leaf, 0.5), sky0, fogU)));
        }
      } });
    }
  }

  // ---- The Machine World at sunrise: a chrome plain, highways in the air, living vehicles, then the Gaiark's stacks. ----
  const HWY = [z => [900 * sin(z * 0.0005), 260 + 80 * sin(z * 0.0011)], z => [-1400 + 600 * cos(z * 0.0004), 520 + 120 * sin(z * 0.0008 + 2)]];
  const STACKS = Array.from({ length: 7 }, (_, i) => ({ x: (i - 3) * 1100 + (noise(i + 4200) - 0.5) * 400, z: 5200 + noise(i + 4201) * 1600, h: 1300 + 900 * noise(i + 4202), t0: i * 0.35 }));
  function machineWorld(items, b, c, X, Y, P, t, o) {
    const sunrise = o.sunrise ?? 1, stacks = o.stacks ?? 0;
    full(b, X, Y, fade(b, 0, P.horizon - Y * 1.6, 0, P.horizon + 20, tint('#28305a', '#3a2a28', stacks * 0.6), tint('#d07a4a', '#7a5a3a', stacks * 0.6), tint('#ffd8a0', '#a08060', stacks * 0.5)));
    const sun = farPoint(P, 0.05, 0.03 + 0.08 * sunrise);
    if (sun) { glow(b, sun[0], sun[1], 900, '#ffb060', 0.6 * (1 - stacks * 0.5)); glow(b, sun[0], sun[1], 160, white, 0.9); disc(b, sun[0], sun[1], 46, rgba('#fff4e0', 0.95));
      b.save(); b.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 9; i++) { const an = -PI / 2 + (i - 4) * 0.16 + 0.03 * sin(t * 0.3 + i); poly(b, [[sun[0], sun[1]], polar(sun[0], sun[1], an - 0.03, Y * 3), polar(sun[0], sun[1], an + 0.03, Y * 3)], rgba('#ffd8a0', 0.05 * (1 - stacks))); }
      b.restore(); }
    // the plain: chrome tiles with grid lines
    for (let gz = -2; gz < 26; gz++) for (let gx = -12; gx <= 12; gx++) {
      const x0 = gx * 400, z0 = gz * 400, v = P.view([x0 + 200, 0, z0 + 200]);
      if (v[2] < -500 || v[2] > 11000) continue;
      const d = hypot(...v);
      items.push({ d: d + 5000, draw: () => {
        const fogU = clamp(d / 10000, 0, 0.9), sh = noise(gx * 7 + gz * 13) * 0.08;
        face(b, P, [[x0, 0, z0], [x0 + 400, 0, z0], [x0 + 400, 0, z0 + 400], [x0, 0, z0 + 400]], tint(tint('#3a4250', '#c0a080', 0.25 + sh), tint('#ffd8a0', '#a08060', stacks * 0.5), fogU), rgba('#ffd8a0', 0.18 * (1 - fogU)), 1);
      } });
    }
    // the highways in the air, on pillars
    HWY.forEach((fn, hi) => {
      for (let z = -1200; z < 9000; z += 160) {
        const [xa, ya] = fn(z), [xb, yb] = fn(z + 160), v = P.view([xa, ya, z]);
        if (v[2] < -400 || v[2] > 10000) continue;
        const d = hypot(...v);
        items.push({ d, draw: () => {
          const fogU = clamp(d / 10000, 0, 0.85), w = 130;
          face(b, P, [[xa - w, ya, z], [xa + w, ya, z], [xb + w, yb, z + 160], [xb - w, yb, z + 160]], tint('#5a6270', '#ffd8a0', fogU));
          face(b, P, [[xa - w, ya, z], [xb - w, yb, z + 160], [xb - w, yb - 30, z + 160], [xa - w, ya - 30, z]], tint('#2a2e36', '#ffd8a0', fogU));
          seg(b, P, [xa - w, ya + 14, z], [xb - w, yb + 14, z + 160], rgba(orange, 0.9 * (1 - fogU)), 2.5);
          seg(b, P, [xa + w, ya + 14, z], [xb + w, yb + 14, z + 160], rgba(orange, 0.9 * (1 - fogU)), 2.5);
          if (floor(z / 160) % 6 === 0) drawFaces(b, P, tube(xa, z, 0, ya - 30, 34, 26, '#4a5260', 8, false), { fog: ['#ffd8a0', 2000, 10000] });
        } });
      }
    });
    // living vehicles on the highways, headlights lit
    for (let j = 0; j < 8; j++) {
      const hi = j % 2, z = frac(noise(j + 4300) + t * 0.03 * (j % 3 + 1)) * 8000 - 600, [x, y] = HWY[hi](z), [x2] = HWY[hi](z + 50);
      engine(items, b, P, ['car', 'bus', 'rv'][j % 3], [x + (j % 2 ? 50 : -50), y, z], atan2(x2 - x, 50), { s: 0.7, spin: t * 3, lit: 0.8, open: 1, look: [sin(t + j) * 0.5, 0], fog: ['#ffd8a0', 1500, 9000] });
    }
    // the Gaiark's stacks rising out of the plain, with smog
    if (stacks > 0) for (const sk of STACKS) {
      const up = rise(stacks * 3.2, sk.t0, sk.t0 + 1.4), hh = sk.h * up;
      if (up <= 0) continue;
      const v = P.view([sk.x, hh / 2, sk.z]), d = hypot(...v);
      items.push({ d, draw: () => {
        drawFaces(b, P, tube(sk.x, sk.z, 0, hh, 150, 110, '#5a4030', 12), { fog: ['#a08060', 3000, 11000] });
        for (let r = 1; r < 5; r++) if (hh > r * 300) ringOn(b, P, sk.x, sk.z, 130 - r * 4, rgba('#2a1a10', 0.8), 4, r * 300, 20);
        const tp = P.proj([sk.x, hh, sk.z]);
        if (tp) {
          const sc = P.f / tp[2];
          glow(b, tp[0], tp[1], 400 * sc, hotC, 0.4 * up);
          for (let i = 0; i < 6; i++) { const u = frac(t * 0.12 + i / 6 + sk.t0); cloud(b, tp[0] + 300 * u * sc, tp[1] - (100 + 900 * u) * sc, (1.2 + 2.6 * u) * sc * up, smogC[1], smogC[0], smogC[2], 0.2); }
        }
      } });
    }
  }

  // The key's engine block catching: glow at the block and the piston, plus vents puffing.
  function keyHeart(c, kp, kz, t, a, smog = 0) {
    if (a <= 0) return;
    const bp = blockAt(...kp, kz), pp = pistonAt(...kp, kz);
    c.save(); c.globalCompositeOperation = 'lighter';
    glow(c, ...bp, 110 * kz / 0.42, tint(sparkC, '#6a6050', smog), a * 0.8);
    glow(c, ...pp, 60 * kz / 0.42, white, a * 0.6);
    c.restore();
  }
  // Smog clinging to the key (choke 0-1) and the clean blast that throws it off (blast 0-1).
  function keySmog(c, kp, kz, t, choke, blast) {
    if (choke <= 0) return;
    const s = kz / 0.42;
    c.save(); c.globalAlpha *= choke * (1 - blast);
    for (let i = 0; i < 9; i++) {
      const an = i * tau / 9 + t * 0.3, d = (60 + 30 * sin(t + i)) * s + blast * 900, p = polar(kp[0], kp[1] - 20 * s, an, d);
      cloud(c, p[0], p[1], (0.35 + 0.15 * noise(i + 50)) * s * (1 + blast), smogC[1], smogC[0], smogC[2], 0.18);
    }
    c.restore();
  }
  // Rings of clean air thrown out from p (u 0-1).
  function blastRings(c, p, X, Y, u, a = 1) {
    if (u <= 0 || u >= 1) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let q = 0; q < 4; q++) {
      const v = clamp(u - q * 0.07, 0, 1), r = 40 + v * hypot(X, Y) * 2.2;
      ring(c, p[0], p[1], r, rgba([ice, white, sparkC, '#9affd8'][q], 0.6 * (1 - v) * a), 18 * (1 - v) + 2);
    }
    for (let i = 0; i < 90; i++) {
      const an = noise(i + 5000) * tau, r = u * (200 + 1400 * noise(i + 5001));
      disc(c, ...polar(p[0], p[1], an, r), 3 * (1 - u) + 1, rgba(i % 3 ? ice : white, (1 - u) * a));
    }
    c.restore();
  }

  // ---- Act 1: The First Spark (49.5 s). Inside the key's engine the first plug fires and a soul spark is born; it
  // flies out over the Machine World at sunrise until the Gaiark's stacks rise and three ministers slip through a gap
  // into the next world, Engines after them (more go in than come out into the light); on a hillside road in our world
  // three Engines roll up to three people and open their eyes; the spark becomes a Change Soul, the three suit up and
  // their lights reach the key's marks; a machine beast climbs out of a scrap heap and smothers the valley and the key
  // until the key's piston fires and blows the smog back. ----
  async function charge({ rotor }) {
    const { X, Y, k, place, vector, shoot } = theatre(), rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('go-onger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, kz = wide ? 0.42 : 0.5, kHome = wide ? [-X + 170, -Y + 150] : [-X + 130, -Y + 150], fs = wide ? 1 : 1.15;
    const SHEETS = Array.from({ length: 6 }, (_, j) => ({ x: 0, y: 320, z: 1300 + j * 950, w: 950, h: 620, tint: [ice, '#ffd08a', '#b8ffd0', '#e0c8ff', '#ffc0c0', '#c0e8ff'][j], world: ['human', 'dunes', 'forest', 'ice', 'chrome', 'sea'][j], seen: 0.55 }));
    const gZ = 1200, gR = roadX(gZ);                     // where the three are chosen
    const spots = [0, 1, 2].map(j => ({ kind: kinds[j], z: gZ + (j - 1) * 420, col: team[j], who: ['driver', 'racer', 'vendor'][j] }));

    await shoot(49500, safe('Act 1', (b, c, t) => {
      const enter = rise(t, 0, 2.6), kzNow = lerp(rect.width / 240 / k, kz, enter);
      const kp = mix(start, kHome, enter);
      const roar = gate(t, 45.2, 45.3, 45.6, 46.6) * 10, shake = roar + gate(t, 41.2, 41.3, 41.8, 43) * 5;
      for (const ctx of [b, c]) ctx.translate(sin(t * 53) * shake, cos(t * 47) * shake);

      // 1. Inside the engine (2 to 9.2 s): the reveal opens from the key's block, the first plug fires.
      const engA = rise(t, 1.8, 2.2) * (1 - rise(t, 9.0, 9.3));
      if (engA > 0) {
        const u = phase(t, 2, 9.2), cz = -760 + 2300 * ease(u) + 200 * ramp(t, 7.4, 9.2);
        const P = camera([40 * sin(t * 0.7), 210 + 24 * sin(t * 0.9), cz], 0.05 * sin(t * 0.5), -0.02, 0, { f: wide ? 620 : 680 });
        const rev = 0.12 * t + ramp(t, 4.3, 7.2) * 1.1, heat = rise(t, 4.3, 5.2);
        const bp = blockAt(...kp, kzNow), rv = rise(t, 2.0, 3.6), rr = lerp(30, hypot(X, Y) * 1.5, rv);
        b.save();
        if (rv < 1) { b.beginPath(); b.arc(bp[0], bp[1], rr, 0, tau); b.clip(); }
        b.rotate(0.03 * sin(t * 0.8) * heat);
        full(b, X, Y, '#020305');
        const items = [];
        block(items, b, P, t, { rev, heat, exit: 0.25 + 0.75 * rise(t, 7.4, 8.6) });
        paint(items);
        blockMotes(b, P, t, heat);
        b.restore();
        if (rv < 1) ring(c, bp[0], bp[1], rr, rgba(orange, 0.9 * (1 - rv)), 6);
        // the spark: born at a plug, races ahead down the aisle and out of the exhaust port
        const plug = [-CYL.x, CYL.h + 4, CYL.gap];
        const sp = tt => {
          if (tt < 4.4) return null;
          const czz = -760 + 2300 * ease(phase(tt, 2, 9.2)) + 200 * ramp(tt, 7.4, 9.2);
          const ahead = [24 * sin(tt * 3), 250 + 26 * sin(tt * 4.4), czz + 720];
          const w = tt < 5.3 ? mix3(plug, ahead, ease(phase(tt, 4.4, 5.3))) : tt < 7.6 ? ahead : mix3(ahead, [0, 220, ZEXIT], ease(phase(tt, 7.6, 8.8)));
          return P.proj(w);
        };
        const now = sp(t);
        if (now) { const sz = min(60, P.f * 22 / now[2]); spark(c, now[0], now[1], sz, t, rise(t, 4.4, 4.6) * (1 - rise(t, 8.7, 8.9)), trailOf(sp, t, 14, 0.03)); }
        if (t > 4.3 && t < 4.8) full(c, X, Y, rgba(sparkC, 0.25 * (1 - phase(t, 4.3, 4.8))));
        const out = gate(t, 8.5, 8.9, 9.2, 9.9);
        if (out > 0) full(c, X, Y, rgba('#fff2d8', out));
      }

      // 2. The Machine World at sunrise (9.2 to 17.2 s); the stacks rise at 12.8, the ministers stand on them.
      const mwA = rise(t, 9.2, 9.6) * (1 - rise(t, 16.8, 17.3));
      if (mwA > 0) {
        const u = phase(t, 9.2, 17.3);
        const P = aim([lerp(-300, 400, u), lerp(900, 560, u), lerp(-1800, -900, u)], [lerp(0, 200, u), lerp(420, 700, rise(t, 12.8, 15)), 4200], 0, { f: wide ? 640 : 700 });
        const stacks = rise(t, 12.6, 16), items = [];
        b.save(); b.globalAlpha *= mwA; b.rotate(-0.015 * sin(t * 0.4));
        machineWorld(items, b, c, X, Y, P, t, { sunrise: u, stacks });
        paint(items);
        // the spark crossing the sky
        const sp = tt => { const w = curve([-1200, 300, 600], [200, 1400, 2000], [1800, 900, 5000], clamp(phase(tt, 9.4, 15), 0, 1)); return P.proj(w); };
        const now = sp(t);
        if (now && t < 15.2) spark(b, now[0], now[1], max(8, P.f * 26 / now[2]), t, 1 - rise(t, 14.6, 15.2), trailOf(sp, t, 12, 0.08));
        // three ministers on the tallest stacks
        [1, 3, 5].forEach((si, j) => {
          const sk = STACKS[si], up = rise(stacks * 3.2, sk.t0, sk.t0 + 1.4), tp = P.proj([sk.x, sk.h * up, sk.z]);
          const m = rise(t, 14.4 + j * 0.4, 15.4 + j * 0.4);
          if (tp && m > 0) minister(b, tp[0], tp[1] + 4, P.f / tp[2] * 2.2, j, t, { a: m });
        });
        smogBank(b, X, Y, Y * 1.1, t, stacks * 0.7, 40, stacks);
        b.restore();
        const wipe = rise(t, 16.3, 17.3);
        if (wipe > 0) { full(c, X, Y, rgba(smogC[0], wipe * 0.9)); smogBank(c, X, Y, Y * 1.3, t, wipe, 70, wipe); }
      }

      // 3. Through the gap (17.2 to 23.4 s): the ministers slip into the first sheet, the Engines follow.
      const gpA = rise(t, 17.1, 17.6) * (1 - rise(t, 23, 23.5));
      if (gpA > 0) {
        const u = phase(t, 17.2, 23.4);
        const P = aim([lerp(900, 640, u), lerp(520, 460, u), lerp(-1100, -700, u)], [0, 320, lerp(1500, 2200, u)], 0, { f: wide ? 640 : 700 });
        b.save(); b.globalAlpha *= gpA;
        voidSky(b, X, Y, P, t, 1, 0);
        const items = [];
        const rip0 = [];
        [0, 1, 2].forEach(j => { const ti = 18.5 + j * 0.35; if (t > ti) rip0.push([(j - 1) * 320, 60 * (j % 2), phase(t, ti, ti + 1.6), 360]); });
        const goes = Array.from({ length: 6 }, (_, j) => ({ j, x: (j - 2.5) * 150, ti: 19.9 + j * 0.16 }));
        for (const g of goes) if (t > g.ti) rip0.push([g.x, -300, phase(t, g.ti, g.ti + 1.2), 260]);
        SHEETS.forEach((S, j) => {
          const SS = { ...S, ripples: j === 0 ? rip0 : [], seen: 0.5 };
          if (j === 0) { SS.tint = tint(ice, toxic, gate(t, 18.4, 18.8, 19.4, 20.4) * 0.6); SS.hole = [0, -280, 420 * gate(t, 19.7, 20.3, 21.4, 22.4)]; }
          const v = P.view([S.x, S.y, S.z]);
          items.push({ d: hypot(...v), draw: () => sheet(b, P, SS, t) });
        });
        // the ministers as dark streaks diving into the first sheet
        [0, 1, 2].forEach(j => {
          const ti = 18.5 + j * 0.35, w = mix3([(j - 1) * 900 - 400, 900, -900], [(j - 1) * 320, 380 + 60 * (j % 2), 1300], ease(phase(t, ti - 1.4, ti)));
          const q = P.proj(w), on = rise(t, ti - 1.4, ti - 1.1) * (1 - rise(t, ti - 0.05, ti + 0.1));
          if (q && on > 0) items.push({ d: q[2], draw: () => { minister(b, q[0], q[1] + 60 * P.f / q[2], P.f / q[2] * 0.9, j, t, { a: on }); glow(b, q[0], q[1], 120 * P.f / q[2], toxic, 0.4 * on); } });
        });
        // six pairs of headlights after them; past the sheet three run on into the light and three turn away
        for (const g of goes) {
          const zz = tt => -1600 + 2900 * ease(phase(tt, g.ti - 1.6, g.ti)) + max(0, tt - g.ti) * 1500;
          const pos = tt => { const z = zz(tt), off = max(0, z - 1300), away = g.j >= 3 ? 1 : 0; return [g.x * (1 + away * off / 400) + (g.j % 2 ? 1 : -1) * away * off * 0.9, -300 + 320 + 0.1 * off * away, z]; };
          const w = pos(t), q = P.proj(w), dimA = g.j >= 3 ? 1 - rise(t, g.ti + 0.4, g.ti + 1.6) : 1;
          if (!q || t < g.ti - 1.6 || dimA <= 0) continue;
          items.push({ d: q[2], draw: () => {
            const sc = P.f / q[2];
            b.save(); b.globalCompositeOperation = 'lighter';
            for (const sd of [-1, 1]) { glow(b, q[0] + sd * 40 * sc, q[1], 90 * sc, '#fff2c8', 0.9 * dimA); disc(b, q[0] + sd * 40 * sc, q[1], 7 * sc, rgba(white, dimA)); }
            b.restore();
            const back = P.proj(pos(t - 0.18));
            if (back) for (const sd of [-1, 1]) ribbon(b, Array.from({ length: 8 }, (_, i) => mix([back[0] + sd * 40 * P.f / back[2], back[1]], [q[0] + sd * 40 * sc, q[1]], i / 7)), 10 * sc, '#ffe8b0', 0.6 * dimA);
          } });
        }
        paint(items);
        const sq = tt => { const z = -1400 + 3000 * ease(phase(tt, 18.3, 20)) + max(0, tt - 20) * 1600; return P.proj([0, 120, z]); };
        const sn = sq(t);
        if (sn && t > 18.3) spark(b, sn[0], sn[1], max(8, P.f * 30 / sn[2]), t, 1 - rise(t, 22.4, 23), trailOf(sq, t, 12, 0.05));
        b.restore();
        if (t < 17.8) full(c, X, Y, rgba(smogC[0], 0.9 * (1 - phase(t, 17.2, 17.8))));
        const out = gate(t, 22.8, 23.2, 23.5, 24.2);
        if (out > 0) full(c, X, Y, rgba('#eaf6ff', out));
      }

      // 4. Chosen (23.4 to 33.2 s): three Engines roll up a hillside road to three people and open their eyes.
      const chA = rise(t, 23.3, 23.7) * (1 - rise(t, 33, 33.4));
      if (chA > 0) {
        const u = phase(t, 23.4, 33.2), orb = lerp(1.15, 0.75, ease(u)), R = lerp(1250, 820, ease(u));
        const tgt = [gR + 220, groundY(gR + 220, gZ) + 60, gZ];
        const P = aim([tgt[0] + sin(orb) * R, tgt[1] + lerp(260, 150, u), gZ - cos(orb) * R], tgt, 0, { f: wide ? 660 : 720 });
        b.save(); b.globalAlpha *= chA;
        sky(b, X, Y, P, t, 0, 0);
        const items = [];
        hills(items, b, P, t, { X, Y });
        spots.forEach((sp, j) => {
          const arrive = ease(phase(t, 23.6 + j * 0.5, 27.4 + j * 0.5)), z = lerp(sp.z + 3600, sp.z, arrive);
          const x = roadX(z) + 40, y = groundY(x, z), turnU = ease(phase(t, 27.4 + j * 0.5, 28.6 + j * 0.5));
          const head = atan2(roadX(z - 40) - roadX(z), -40);
          const eyes = rise(t, 28.6 + order[j] * 0.8, 29.2 + order[j] * 0.8);
          engine(items, b, P, sp.kind, [x, y, z], lerp(head, PI / 2, turnU), { spin: -z / 180, open: eyes, lit: eyes, look: [0.6 * (1 - eyes) + 0.3 * sin(t * 0.8 + j) * eyes, 0.1], bob: 2 * sin(t * 9 + j) * (1 - arrive) });
          // the partner at the roadside
          const px = roadX(sp.z) + 340, pz = sp.z, py = groundY(px, pz), pq = P.proj([px, py, pz]);
          if (pq) items.push({ d: pq[2] - 5, draw: () => {
            const ss = P.f * 105 / 230 / pq[2];
            person(b, pq[0], pq[1], ss, sp.col, { kind: sp.who, face: -1, raise: gate(t, 29.4 + order[j] * 0.8, 29.8 + order[j] * 0.8, 31.6, 32.4) * 0.8, step: 0 });
          } });
        });
        paint(items);
        // the spark drops into the middle of them
        const sp3 = tt => { const w = curve([gR + 2000, 1400, gZ + 3000], [gR + 900, 900, gZ + 600], [gR + 340, groundY(gR + 340, gZ) + 60, gZ], ease(phase(tt, 30.4, 33))); return P.proj(w); };
        const sn = sp3(t);
        if (sn && t > 30.4) spark(b, sn[0], sn[1], max(8, P.f * 24 / sn[2]), t, rise(t, 30.4, 30.8), trailOf(sp3, t, 12, 0.05));
        b.restore();
        if (t < 24.2) full(c, X, Y, rgba('#eaf6ff', 1 - phase(t, 23.4, 24.2)));
      }

      // 5. Change Soul (33.2 to 39.2 s): the soul slides into the Go-Phone; the three suit up; lights to the marks.
      const csA = rise(t, 33.1, 33.5) * (1 - rise(t, 39, 39.4));
      if (csA > 0) {
        b.save(); b.globalAlpha *= csA;
        full(b, X, Y, fade(b, 0, -Y, 0, Y, '#7ab8ff', '#d8ecff', '#7ac060'));
        b.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 40; i++) glow(b, (noise(i + 5100) - 0.5) * X * 2, (noise(i + 5101) - 0.5) * Y * 2 + 20 * sin(t + i), 40 + 80 * noise(i + 5102), i % 2 ? '#ffffff' : '#ffe8a0', 0.25);
        b.globalCompositeOperation = 'source-over';
        b.restore();
        const phoneA = gate(t, 33.2, 33.6, 35.4, 36.0), click = gate(t, 34.6, 34.7, 34.9, 35.6);
        goPhone(c, wide ? 0 : 0, wide ? 0 : -Y * 0.05, (wide ? 1.7 : 1.9) * fs, phase(t, 33.7, 34.6), t, phoneA * csA, { click, col: red, tilt: -0.18 + 0.06 * sin(t) });
        if (click > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 120 * fs, 0, 500 * click, sparkC, click); c.restore(); }
        const lineA = rise(t, 35.6, 36.0) * csA;
        if (lineA > 0) {
          const heads = [];
          for (let j = 0; j < 3; j++) {
            const px = (j - 1) * (wide ? 300 : 280), py = wide ? Y * 0.62 : Y * 0.5, u = phase(t, 36.0 + order[j] * 0.45, 37.0 + order[j] * 0.45);
            c.save(); c.globalAlpha *= lineA;
            heads.push(suitUp(c, px, py, 1.25 * fs, team[j], u, { kind: spots[j].who, raise: gate(t, 35.6, 35.9, 37.6, 38.2), phone: true, face: j === 2 ? -1 : 1 }));
            c.restore();
          }
          // lights fly from the three to the key's marks
          for (let j = 0; j < 3; j++) {
            const lt = 37.6 + order[j] * 0.25, fu = phase(t, lt, lt + 1.1);
            if (fu <= 0 || fu >= 1) continue;
            const from = [(j - 1) * (wide ? 300 : 280), (wide ? Y * 0.62 : Y * 0.5) - 150 * 1.25 * fs], to = markAt(...kp, kzNow, j), ctl = [(from[0] + to[0]) / 2 + 200, min(from[1], to[1]) - 300];
            const pts = Array.from({ length: 12 }, (_, q) => curve(from, ctl, to, ease(max(0, fu - (11 - q) * 0.03))));
            c.save(); c.globalCompositeOperation = 'lighter'; ribbon(c, pts, 14, team[j], 1); glow(c, ...pts[11], 50, team[j], 1); c.restore();
          }
        }
      }

      // 6. The scrap beast (39.2 to 45.2 s) and 7. the first roar (45.2 to 49.5 s), over the valley.
      const vaA = rise(t, 39.1, 39.5);
      if (vaA > 0) {
        const vz = 3900, vx = roadX(vz) + 700, vy = groundY(vx, vz);
        const u = phase(t, 39.2, 49.5), push = rise(t, 45.3, 47.6);
        const P = aim([vx - lerp(900, 700, u), vy + lerp(620, 520, u), vz - lerp(1700, 1450, u)], [vx - 120, vy + 420, vz], 0, { f: wide ? 640 : 700 });
        const smog = rise(t, 40.4, 44.6) * (1 - push);
        b.save(); b.globalAlpha *= vaA;
        sky(b, X, Y, P, t, 0.15, smog);
        const items = [];
        hills(items, b, P, t, { X, Y, smog, mood: 0.15, trees: true });
        paint(items);
        const hp = P.proj([vx, vy, vz]);
        if (hp) {
          const sc = P.f / hp[2];
          beast(b, hp[0], hp[1] + 20 * sc, sc * 0.9, t, { up: ease(phase(t, 39.8, 42.6)), a: 1 - 0.5 * push });
          heap(b, hp[0], hp[1] + 30 * sc, sc * 1.1, 77);
          smogBank(b, X, Y, hp[1], t, smog, 90, smog);
        }
        b.restore();
        const choke = rise(t, 42.8, 44.8);
        keySmog(c, kp, kzNow, t, choke, push);
        if (choke > 0 && push < 1) { c.save(); c.globalAlpha *= choke * (1 - push) * 0.35; disc(c, kp[0], kp[1] + 60 * kzNow, 260 * kzNow, smogC[0]); c.restore(); }
        blastRings(c, pistonAt(...kp, kzNow), X, Y, phase(t, 45.3, 47.4));
        if (t < 39.8) full(c, X, Y, rgba('#fff8e8', 1 - phase(t, 39.2, 39.8)));
      }

      // The key: in its corner, its heart beating with the engine; the piston fires at 45.3.
      const beatA = engA > 0 ? rise(t, 4.3, 5) : 0.35 + 0.65 * gate(t, 45.2, 45.3, 46.6, 48.4);
      keyHeart(c, kp, kzNow, t, beatA * (1 - rise(t, 48.6, 49.4)), rise(t, 42.8, 44.8) * (1 - rise(t, 45.3, 46)));
      for (let j = 0; j < 3; j++) { const lt = 38.6 + order[j] * 0.25, lit = rise(t, lt, lt + 0.3) * (1 - rise(t, 42.8, 44.4)) + gate(t, 45.4, 45.6, 47.8, 49); if (lit > 0) glow(c, ...markAt(...kp, kzNow, j), 26, team[j], min(1, lit)); }
      place(key, kp[0], kp[1], kzNow, 0, (1 - 0.45 * rise(t, 42.8, 44.8) * (1 - rise(t, 45.3, 45.8))) * (1 - rise(t, 48.8, 49.5)));
      const fin = rise(t, 48.4, 49.5);
      if (fin > 0) { glow(c, ...pistonAt(...kp, kzNow), 200 + 2400 * fin, sparkC, fin); full(c, X, Y, rgba('#fff0d8', fin)); }
    })).finished;
    if (rotor.isConnected && !reduced()) {
      const veil = pageLayer();
      svgEl('rect', { width: '100%', height: '100%', fill: '#fff0d8' }, veil);
      veil.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 900 }).finished.then(() => veil.remove(), () => veil.remove());
    }
  }

  // ---- The shoulder trim: the robot's part 29, one piece per shoulder, cropped from the render. ----
  function trimPiece({ vector }, side) {
    const g = vector(root.SentaiRobot.render([29], { cradle: false }), -23, -30, 46, 60);
    const svg = g.firstElementChild;
    if (svg) { svg.setAttribute('viewBox', side < 0 ? '106 110 46 60' : '248 110 46 60'); svg.setAttribute('overflow', 'hidden'); }
    return g;
  }
  function trimGlow(c, x, y, z, t, a = 1, hot = 0) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; c.globalCompositeOperation = 'lighter';
    glow(c, x, y, 110 * z, '#ffd36a', 0.5 + 0.3 * hot); glow(c, x, y, 50 * z, '#fff4c0', 0.5 + 0.4 * hot);
    c.restore();
  }

  // The fouled worlds of Act 2. Landfill: a brown plain with heaps; clean(x, z) 0-1 turns tiles to grass.
  const HEAPS = Array.from({ length: 34 }, (_, i) => { const an = noise(i + 6000) * tau, r = 1100 + 2600 * noise(i + 6001); return { x: cos(an) * r, z: sin(an) * r + 600, r: 160 + 220 * noise(i + 6002), h: 120 + 260 * noise(i + 6003), seed: i }; });
  function landfill(items, c, P, t, clean, X, Y) {
    for (let gz = -14; gz <= 22; gz++) for (let gx = -16; gx <= 16; gx++) {
      const x0 = gx * 260, z0 = gz * 260, mx = x0 + 130, mz = z0 + 130, v = P.view([mx, 0, mz]);
      if (v[2] < -400 || v[2] > 8000 || (v[2] > 0 && abs(v[0]) > v[2] * (max(X, Y) / P.f + 0.4) + 600)) continue;
      const d = hypot(...v);
      items.push({ d: d + 3000, draw: () => {
        const fogU = clamp((d - 1200) / 6000, 0, 0.9), cl = clean(mx, mz), sh = noise(gx * 7 + gz * 13);
        const dirt = tint(tint('#6a5236', '#4a3a26', sh), '#5fae4a', cl);
        face(c, P, [[x0, 0, z0], [x0 + 260, 0, z0], [x0 + 260, 0, z0 + 260], [x0, 0, z0 + 260]], tint(dirt, '#a08a64', fogU));
        if (sh > 0.7 && cl < 0.5 && d < 3500) { const p = P.proj([mx, 0, mz]); if (p) { const r = P.f * 30 / p[2]; poly(c, [[p[0] - r, p[1]], [p[0], p[1] - r * 0.6], [p[0] + r, p[1] - r * 0.1]], rgba('#9a8a6a', 0.8 * (1 - fogU))); } }
        if (cl > 0.6 && sh > 0.5 && d < 3000) { const p = P.proj([mx, 0, mz]); if (p) { const r = P.f * 22 / p[2]; for (let q = 0; q < 3; q++) line(c, [[p[0] + (q - 1) * r, p[1]], [p[0] + (q - 1) * r * 1.3, p[1] - r * 1.4]], rgba('#9aff7a', 0.8 * cl), max(1, r * 0.2)); } }
      } });
    }
    for (const hp of HEAPS) {
      const v = P.view([hp.x, hp.h / 2, hp.z]);
      if (v[2] < 30 || v[2] > 8000) continue;
      const d = hypot(...v), cl = clean(hp.x, hp.z);
      items.push({ d, draw: () => {
        const p = P.proj([hp.x, 0, hp.z]);
        if (!p) return;
        const sc = P.f / p[2], fogU = clamp((d - 1200) / 6000, 0, 0.9);
        c.save(); c.globalAlpha *= 1 - 0.85 * cl;
        poly(c, [[p[0] - hp.r * sc, p[1]], [p[0] - hp.r * 0.4 * sc, p[1] - hp.h * sc], [p[0] + hp.r * 0.3 * sc, p[1] - hp.h * 0.9 * sc], [p[0] + hp.r * sc, p[1]]], fade(c, p[0] - hp.r * sc, 0, p[0] + hp.r * sc, 0, tint('#7a6046', '#a08a64', fogU), tint('#3e3022', '#a08a64', fogU), tint('#1a140c', '#a08a64', fogU)));
        for (let i = 0; i < 8; i++) {
          const px = p[0] + (noise(hp.seed * 9 + i) - 0.5) * hp.r * 1.4 * sc, py = p[1] - noise(hp.seed * 9 + i + 1) * hp.h * 0.8 * sc;
          if (i % 3 === 0) ring(c, px, py, 14 * sc, rgba('#141414', 1 - fogU), max(1, 7 * sc)); else box(c, px - 16 * sc, py - 8 * sc, 32 * sc, 12 * sc, tint('#8a6a4a', '#a08a64', fogU));
        }
        c.restore();
      } });
    }
  }
  // Billows of smog in the sky world, on rings round the spiral's axis.
  const BILLOWS = Array.from({ length: 52 }, (_, i) => ({ an: noise(i + 6100) * tau, r: 600 + 1400 * noise(i + 6101), y: noise(i + 6102) * 2600 - 200, s: 1 + 1.6 * noise(i + 6103) }));
  // The oil sea: black glossy strips; clean(x, z) turns them blue.
  function oilSea(items, c, P, t, clean, X, Y) {
    for (let gz = -6; gz <= 30; gz++) for (let gx = -18; gx <= 18; gx++) {
      const x0 = gx * 280, z0 = gz * 280, mx = x0 + 140, mz = z0 + 140, v = P.view([mx, 0, mz]);
      if (v[2] < -400 || v[2] > 9000 || (v[2] > 0 && abs(v[0]) > v[2] * (max(X, Y) / P.f + 0.4) + 600)) continue;
      const d = hypot(...v);
      items.push({ d: d + 3000, draw: () => {
        const fogU = clamp((d - 1500) / 7000, 0, 0.9), cl = clean(mx, mz), wv = 10 * sin(mx * 0.004 + t * 1.2) + 8 * sin(mz * 0.006 - t);
        const col = tint(tint(tint('#0c0a08', '#2a2418', noise(gx * 3 + gz * 7) * 0.5), '#1a6ab0', cl), '#6a6450', fogU), y0 = wv;
        const wy = (x, z) => 10 * sin(x * 0.004 + t * 1.2) + 8 * sin(z * 0.006 - t);
        face(c, P, [[x0, wy(x0, z0), z0], [x0 + 280, wy(x0 + 280, z0), z0], [x0 + 280, wy(x0 + 280, z0 + 280), z0 + 280], [x0, wy(x0, z0 + 280), z0 + 280]], col, col, 1);
        if (noise(gx * 5 + gz * 11) > 0.6 && d < 4500) { const a = P.proj([mx - 80, y0 + 1, mz]), b2 = P.proj([mx + 80, y0 + 1, mz]); if (a && b2) line(c, [a, b2], rgba(cl > 0.5 ? '#bfe8ff' : '#7a5aff', 0.35 * (1 - fogU)), 2); }
      } });
    }
  }

  // ---- Act 2: Between the Worlds. Written on a 44 s score and played in the flight's time. Not a chase: a string of
  // set pieces. An ignition sends the trim out of the engine; the three Engines leap through sheet after sheet with the
  // trim on the race car's roof; in the landfill world they circle the land minister's sign and turn the dirt green,
  // and the trim jumps to the bus; the bus climbs a spiral through the smog sky and clears it, and hands the trim to the
  // four-wheel drive; that one bounds over the oil sea and turns it blue; in the void two far engines rev behind a
  // sheet; at the last gap the three ministers stand together and the Engines break through side by side. ----
  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y, place, shoot } = sc, trims = [trimPiece(sc, -1), trimPiece(sc, 1)];
    for (const p of pieces) p.style.visibility = 'hidden';
    const wide = X > 700, bs = max(0.85, min(1.2, min(X, Y) / 480)), f = wide ? 680 : 740;
    const cuts = [0, 4.5, 12.5, 20, 27, 33, 37, 44];
    const STONES = Array.from({ length: 7 }, (_, j) => ({ x: 700 * sin(j * 0.9), z: j * 1300 + 900, tint: [ice, '#ffd08a', '#b8ffd0', '#e0c8ff', '#ffc0c0', '#c0e8ff', '#a08060'][j], world: ['chrome', 'dunes', 'forest', 'ice', 'machine', 'sea', 'machine'][j] }));
    const stoneX = z => 700 * sin((z - 900) / 1300 * 0.9);
    const gears = [[4.5, 1], [6.2, 2], [7.8, 3], [9.4, 4], [11, 3], [12.5, 2], [20, 2], [22.5, 3], [27, 3], [29.5, 4], [33, 'N'], [37.2, 'N'], [40.2, 5], [41.2, 6]];
    const gearAt = s => { let g = 1; for (const [s0, gg] of gears) if (s >= s0) g = gg; return g; };
    const rpm = s => {
      let v = 0.35 + 0.1 * sin(s * 2);
      for (const [s0] of gears) v = max(v, gate(s, s0 - 0.6, s0 - 0.05, s0, s0 + 0.5) * 0.95);
      if (s > 33 && s < 37) v = 0.25 + 0.5 * max(gate(s, 33.8, 34, 34.2, 34.8), gate(s, 35, 35.2, 35.4, 36));
      if (s > 37.2 && s < 40.2) v = lerp(0.3, 0.98, rise(s, 37.6, 40));
      return clamp(v, 0, 1);
    };
    const shards = Array.from({ length: 90 }, (_, i) => [noise(i + 6200), noise(i + 6201), noise(i + 6202), noise(i + 6203)]);
    let carry = 'car';

    const job = shoot(duration, safe('Act 2', (b, c, ts) => {
      const s = ts * 44000 / duration;
      let k = 0;
      while (k < cuts.length - 2 && s >= cuts[k + 1]) k++;
      const u = s - cuts[k];
      const items = [];
      const roll = [0.08 * sin(u * 1.6), -0.04 * sin(u * 0.5), 0.02 * sin(u * 0.4), 0, 0.015 * sin(u), 0, 0.04 * sin(u * 9) * rise(u, 1.6, 3.2) * (1 - rise(u, 3.2, 3.6))][k];
      b.rotate(roll);
      let trimAt = null, trimZ = 1, sparkAt = null;
      const rideOn = (eng, P) => { const r = eng.W ? [eng.W([-34, MODELS[carry].roof + 18, -10]), eng.W([34, MODELS[carry].roof + 18, -10])] : null; return r && r.map(P.proj); };

      if (k === 0) {            // the ignition: down the aisle at speed, every plug firing, out of the port
        const cz = -600 + 1700 * ease(phase(u, 0, 4.5)) + 400 * ramp(u, 2.6, 4.5);
        const P = camera([30 * sin(u * 2), 220 + 20 * sin(u * 3), cz], 0, -0.02, 0, { f });
        full(b, X, Y, '#020305');
        block(items, b, P, s, { rev: u * 0.8 + ramp(u, 0, 4.5) * 1.6, heat: 1, exit: 0.4 + 0.6 * rise(u, 2.8, 4.2) });
        paint(items);
        blockMotes(b, P, s, 1);
        const w = mix3([0, 250, cz + 650], [0, 220, ZEXIT], ease(phase(u, 2.6, 4.4))), q = P.proj(w);
        if (q) { trimAt = [[q[0] - 34 * P.f / q[2], q[1]], [q[0] + 34 * P.f / q[2], q[1]]]; trimZ = P.f * 70 / q[2] / 46; sparkAt = [q[0], q[1] + 30 * P.f / q[2], P.f * 18 / q[2]]; }
      } else if (k === 1) {     // stepping stones: the Engines leap through sheet after sheet; the camera tracks alongside
        const lead = 600 + 820 * u, P = aim([stoneX(lead) - lerp(1150, 850, phase(u, 0, 8)), 330 + 90 * sin(u * 0.4), lead - 650], [stoneX(lead + 200), 190, lead + 200], 0, { f });
        voidSky(b, X, Y, P, s, 1, 0);
        lightRoad(b, P, 0, 9500, s, { xOf: stoneX, w: 200, a: 0.9 });
        STONES.forEach((st, j) => {
          const dz = lead - st.z, age = clamp(dz / 900, 0, 1);
          const S = { x: st.x, y: 360, z: st.z, w: 720, h: 520, yaw: atan2(stoneX(st.z + 40) - stoneX(st.z), 40), tint: st.tint, world: st.world, seen: 0.7, ripples: dz > 0 ? [[0, -200, age, 600]] : [] };
          const v = P.view([st.x, 360, st.z]);
          items.push({ d: hypot(...v), draw: () => sheet(b, P, S, s) });
        });
        kinds.forEach((kd, j) => {
          const off = [1, -1, 0][j], z = lead - [440, 0, 220][j], x = stoneX(z) + off * 150;
          let jump = 0;
          for (const st of STONES) { const dd = (z - st.z) / 650; if (abs(dd) < 1) jump = max(jump, cos(dd * PI / 2)); }
          const head = atan2(stoneX(z + 40) - stoneX(z), 40);
          const e = engine(items, b, P, kd, [x, jump * 280, z], head, { spin: z / 160, open: 1, lit: 0.9, look: [0, 0.2], pitch: -0.25 * sin(jump * PI) * (jump > 0.05 ? 1 : 0), shadow: 1 - jump });
          if (kd === 'car') { carry = 'car'; trimAt = rideOn(e, P); const q = P.proj(e.roof); if (q) trimZ = P.f * 60 / q[2] / 46; }
        });
      } else if (k === 2) {     // the landfill: a ring round the land minister's sign; the trim jumps to the bus
        const P = aim([sin(0.3 + u * 0.12) * 1700, lerp(1250, 950, phase(u, 0, 7.5)), 600 - cos(0.3 + u * 0.12) * 1700], [0, 80, 600], 0, { f });
        full(b, X, Y, fade(b, 0, P.horizon - Y * 1.6, 0, P.horizon + 20, '#4a3a22', '#8a7048', '#b89a6a'));
        const R = 700, run = u * 1.2, width = 120 + 900 * rise(u, 0.6, 7.4);
        const clean = (x, z) => { const r = hypot(x, z - 600); return clamp((width - abs(r - R)) / 160, 0, 1); };
        landfill(items, b, P, s, clean, X, Y);
        const sp = P.proj([0, 0, 600]);
        if (sp) items.push({ d: P.view([0, 300, 600])[2], draw: () => { const r = P.f * 260 / sp[2]; line(b, [sp, [sp[0], sp[1] - r * 1.3]], '#2a1a10', max(2, P.f * 40 / sp[2])); sign(b, sp[0], sp[1] - r * 1.5, r * (0.7 + 0.04 * sin(s * 3)), 0, s, 1, rise(u, 6.2, 7.4)); } });
        kinds.forEach((kd, j) => {
          const an = run - j * 0.7, x = sin(an) * R, z = 600 - cos(an) * R;
          const e = engine(items, b, P, kd, [x, 0, z], an + PI / 2, { spin: an * 4, open: 1, lit: 0.6, look: [-0.6, 0], roll: 0.08 });
          const ex = P.proj(e.exhaust);
          if (ex) items.push({ d: P.view(e.exhaust)[2] + 1, draw: () => { for (let q = 0; q < 6; q++) { const uu = frac(s * 1.5 + q / 6); disc(b, ex[0] - uu * 40, ex[1] - uu * 30, (6 + 20 * uu) * P.f / 2600, rgba('#d8ffe8', 0.5 * (1 - uu))); } } });
          if (kd === 'car' && u < 3.4) { carry = 'car'; trimAt = rideOn(e, P); }
          if (kd === 'bus' && u >= 3.4) {
            carry = 'bus';
            const to = rideOn(e, P), hop = phase(u, 3.4, 4.6);
            if (hop < 1) {
              const an0 = run - 0.7 * 0, fromW = [sin(an0) * R, MODELS.car.roof + 18, 600 - cos(an0) * R], fq = P.proj(fromW);
              if (fq && to) { const top = [(fq[0] + to[0][0]) / 2, min(fq[1], to[0][1]) - 260]; trimAt = [0, 1].map(i => curve([fq[0] + (i ? 20 : -20), fq[1]], top, to[i], ease(hop))); }
            } else trimAt = to;
          }
        });
        { const q = P.proj([0, 100, 600]); if (q) trimZ = P.f * 60 / q[2] / 46; }
      } else if (k === 3) {     // the smog sky: the bus spirals up through the billows and clears a sky; hands over at the top
        const climb = u / 7, P = aim([sin(climb * 1.2) * 2500, 300 + 2100 * climb, -cos(climb * 1.2) * 2500], [0, 700 + 1700 * climb, 0], 0, { f });
        const clear = rise(u, 1, 6.6);
        full(b, X, Y, fade(b, 0, -Y * 1.2, 0, Y * 1.2, tint('#3a3426', '#4a90e8', clear), tint('#5a5038', '#9ad0ff', clear), tint('#2a2418', '#d8eeff', clear)));
        if (clear > 0.3) { b.save(); b.globalCompositeOperation = 'lighter'; glow(b, 0, -Y * 0.6, 900, '#ffffff', clear * 0.5); b.restore(); }
        const turns = 2.2, Ry = 900, H = 2600, sp = q => { const an = q * turns * tau; return [sin(an) * Ry, q * H, cos(an) * Ry]; };
        for (let q = 0; q < 160; q++) {
          const a0 = sp(q / 160), a1 = sp((q + 1) / 160), v = P.view(a0);
          if (v[2] < 0) continue;
          items.push({ d: hypot(...v), draw: () => { const n = [a0[0] / Ry * 150, 0, a0[2] / Ry * 150], n1 = [a1[0] / Ry * 150, 0, a1[2] / Ry * 150]; face(b, P, [sub(a0, n), [a0[0] + n[0], a0[1], a0[2] + n[2]], [a1[0] + n1[0], a1[1], a1[2] + n1[2]], sub(a1, n1)], q => vfade(b, q, rgba('#ffffff', 0.55), rgba('#aab8ff', 0.4), rgba('#6a7ad8', 0.45)), rgba(orange, 0.8), 2); } });
        }
        const busQ = clamp(u / 6.2, 0, 1), bw = sp(busQ), bw2 = sp(busQ + 0.01);
        const eb = engine(items, b, P, 'bus', bw, atan2(bw2[0] - bw[0], bw2[2] - bw[2]), { spin: u * 6, open: 1, lit: 0.9, look: [0, 0.5], pitch: -0.15, s: 0.9 });
        for (const bl of BILLOWS) {
          const w = [cos(bl.an + u * 0.05) * bl.r, bl.y, sin(bl.an + u * 0.05) * bl.r], v = P.view(w);
          if (v[2] < 60) continue;
          const gone = clamp((clear * 3200 - abs(bl.y - bw[1]) * 0.4 - hypot(w[0], w[2]) * 0.3) / 600, 0, 1);
          if (gone >= 1) continue;
          items.push({ d: hypot(...v), draw: () => { const q = P.proj(w); if (!q) return; b.save(); b.globalAlpha *= 0.85 * (1 - gone); cloud(b, q[0], q[1], bl.s * P.f * 1.3 / q[2] * (1 + 0.6 * gone), smogC[2], smogC[0], white, 0.2); b.restore(); } });
        }
        const sg = P.proj([0, 1400, 0]);
        if (sg) items.push({ d: P.view([0, 1400, 0])[2] + 3000, draw: () => sign(b, sg[0], sg[1], P.f * 520 / sg[2], 1, s, 1 - clear * 0.8, rise(u, 5, 6.6)) });
        carry = 'bus'; trimAt = rideOn({ W: p => { const yaw = atan2(bw2[0] - bw[0], bw2[2] - bw[2]); return [bw[0] + p[0] * 0.9 * cos(yaw) + p[2] * 0.9 * sin(yaw), bw[1] + p[1] * 0.9, bw[2] - p[0] * 0.9 * sin(yaw) + p[2] * 0.9 * cos(yaw)]; } }, P);
        void eb;
        // the four-wheel drive waiting on the top of the spiral; the trim hops across at 5.6
        const top = sp(1), rvq = P.proj(top), hop = phase(u, 5.6, 6.6);
        const er = engine(items, b, P, 'rv', top, PI * 0.4, { open: 1, lit: 0.8, look: [-0.5, -0.2], s: 0.9 });
        if (u >= 5.6 && rvq) {
          const save = carry; carry = 'rv';
          const to = rideOn(er, P); carry = save;
          if (to && trimAt) trimAt = hop < 1 ? [0, 1].map(i => curve(trimAt[i], [(trimAt[i][0] + to[i][0]) / 2, min(trimAt[i][1], to[i][1]) - 200], to[i], ease(hop))) : to;
          if (hop >= 1) carry = 'rv';
        }
        const tq = P.proj(bw); if (tq) trimZ = P.f * 54 / tq[2] / 46;
        if (u < 0.6) full(c, X, Y, rgba(smogC[1], 1 - phase(u, 0, 0.6)));
      } else if (k === 4) {     // the oil sea: the four-wheel drive bounds from pylon to pylon; the sea turns blue behind it
        const rvX = -2200 + 760 * u, hopU = frac(u / 0.75), py = 160, hopH = 200 * sin(hopU * PI);
        const P = aim([rvX - 500, 520, -1700], [rvX + 500, 100, 200], 0, { f });
        full(b, X, Y, fade(b, 0, P.horizon - Y * 1.6, 0, P.horizon + 20, '#2a2430', '#6a5a5a', '#b8a08a'));
        const clean = (x, z) => clamp((rvX - 300 - x) / 600, 0, 1) * clamp(1 - abs(z) / (600 + 400 * (rvX - x) / 1000), 0, 1);
        oilSea(items, b, P, s, clean, X, Y);
        for (let i = -6; i < 12; i++) {
          const x = i * 570, v = P.view([x, 60, 0]);
          if (v[2] < 60) continue;
          items.push({ d: hypot(...v), draw: () => drawFaces(b, P, tube(x, 0, -60, py - 10, 70, 60, '#6a6e76', 10), { fog: ['#8a7a6a', 2500, 8000] }) });
        }
        for (let i = 0; i < 7; i++) {
          const gx = (noise(i + 6300) - 0.3) * 6000, gz = 400 + noise(i + 6301) * 3500, burst = frac(s * 0.3 + noise(i + 6302)), v = P.view([gx, 0, gz]);
          if (v[2] < 100) continue;
          items.push({ d: hypot(...v), draw: () => { const q = P.proj([gx, 0, gz]); if (!q) return; const scl = P.f / q[2]; for (let p = 0; p < 6; p++) { const uu = frac(burst + p / 6); disc(b, q[0] + 40 * sin(p + s) * scl, q[1] - uu * 700 * scl, (40 + 160 * uu) * scl, rgba('#f2f2ea', 0.35 * (1 - uu))); } } });
        }
        const sg = farPoint(P, 0.2, 0.06);
        if (sg) sign(b, sg[0], sg[1], 80, 2, s, 1 - rise(u, 4.8, 6), rise(u, 4, 6));
        const er = engine(items, b, P, 'rv', [rvX, py + hopH, 0], PI / 2, { spin: u * 5, open: 1, lit: 0.9, look: [0.4, 0], pitch: -0.25 * cos(hopU * PI), shadow: 0 });
        carry = 'rv'; trimAt = rideOn(er, P);
        for (const j of [0, 1]) engine(items, b, P, kinds[j * 2 === 0 ? 1 : 0], [rvX - 700 - j * 500, py + 200 * abs(sin(frac((u + 0.3 * (j + 1)) / 0.75) * PI)), -260 + j * 520], PI / 2, { spin: u * 5, open: 1, lit: 0.7, s: 0.95 });
        const q = P.proj(er.roof); if (q) trimZ = P.f * 60 / q[2] / 46;
      } else if (k === 5) {     // two far roars: the three idle on a platform; behind a far sheet two engines rev, then fall back
        const P = aim([-600 + 120 * u, 260, -1300 + 160 * u], [200, 260, 2600], 0, { f });
        voidSky(b, X, Y, P, s, 1, 0.12);
        lightRoad(b, P, -800, 1400, s, { w: 420, a: 0.8 });
        const S = { x: 400, y: 600, z: 4200, w: 1300, h: 900, tint: '#d8d8e8', world: 'ice', seen: 0.3 };
        items.push({ d: P.view([400, 600, 4200])[2] + 10, draw: () => {
          for (const [i, ox] of [[0, -260], [1, 380]]) {
            const q = P.proj([400 + ox, 380, 4600 + i * 300]);
            if (!q) continue;
            const rev = max(gate(u, 0.6 + i * 0.5, 0.8 + i * 0.5, 1.1 + i * 0.5, 1.8 + i * 0.5), gate(u, 1.8 + i * 0.4, 2, 2.2, 2.9)) * (1 - rise(u, 2.9, 3.8));
            b.save(); b.globalCompositeOperation = 'lighter';
            for (const sd of [-1, 1]) glow(b, q[0] + sd * 34 * P.f / q[2] * 3, q[1], 160 * P.f / q[2] * 3 * (0.5 + rev), '#eef2ff', 0.25 + 0.75 * rev);
            for (let r = 0; r < 3; r++) { const uu = frac(u * 1.4 + r / 3); ring(b, q[0], q[1], uu * 600 * P.f / q[2] * 3, rgba('#eef2ff', 0.4 * rev * (1 - uu)), 4); }
            b.restore();
          }
          sheet(b, P, S, s);
        } });
        kinds.forEach((kd, j) => {
          const idle = 2 * sin(s * 30 + j) + 4 * gate(u, 0.6 + j * 0.2, 0.7 + j * 0.2, 0.9 + j * 0.2, 1.3 + j * 0.2);
          const e = engine(items, b, P, kd, [(j - 1) * 260, 0, 200 + j * 40], 0.15, { open: 1, lit: 0.6 + 0.4 * gate(u, 0.6, 0.9, 3, 3.6), look: [0.3, 0.3], bob: idle, spin: 0 });
          if (kd === 'rv') { carry = 'rv'; trimAt = rideOn(e, P); const q = P.proj(e.roof); if (q) trimZ = P.f * 60 / q[2] / 46; }
        });
      } else {                  // the stand-off at the last gap, and the break-through side by side
        const go = rise(u, 3.2, 3.6), surge = ramp(u, 3.2, 5.2) * 2200;
        const P = aim([0 + 80 * sin(u * 3) * (1 - go), 140, -700 - 60 * u + surge * 0.55], [0, 200, 2400], 0, { f });
        voidSky(b, X, Y, P, s, 1, 0.35 * (1 - go));
        lightRoad(b, P, -1200, 4000, s, { w: 520, a: 0.9, edge: red });
        const smash = phase(u, 3.6, 5.6), SZ = 1700;
        if (smash <= 0) {
          const S = { x: 0, y: 500, z: SZ, w: 1500, h: 900, tint: tint('#e0c8ff', toxic, 0.4), world: 'human', seen: 0.5 };
          items.push({ d: P.view([0, 500, SZ])[2] + 50, draw: () => sheet(b, P, S, s) });
        }
        [0, 1, 2].forEach(j => {
          const w = [(j - 1) * 520, 0, SZ - 160], q = P.proj(w), knock = rise(u, 3.5 + j * 0.05, 4.2);
          if (q) items.push({ d: q[2], draw: () => {
            const scl = P.f / q[2] * 1.7;
            minister(b, q[0] + (j - 1) * knock * 900 * scl, q[1] - knock * 300 * scl, scl, j, s, { a: rise(u, 0, 1.2 + j * 0.3) * (1 - knock) });
            if (j < 2) { b.save(); b.globalAlpha *= (1 - knock) * rise(u, 0.8, 1.8); const q2 = P.proj([(j - 0.5) * 520, 300, SZ - 160]); if (q2) { for (let i = 0; i < 4; i++) disc(b, q2[0] + (i - 1.5) * 50 * scl, q2[1] + 10 * sin(s * 2 + i) * scl, 50 * scl, rgba(smogC[1], 0.7)); } b.restore(); }
          } });
        });
        kinds.forEach((kd, j) => {
          const z = -100 + surge, e = engine(items, b, P, kd, [(j - 1) * 260, 0, z], 0, { open: 1, lit: 0.7 + 0.3 * rise(u, 2, 3.2), look: [0, 0.1], bob: (2 + 3 * rise(u, 1, 3)) * sin(s * 34 + j) * (1 - go), spin: z / 150, pitch: -0.06 * gate(u, 3.2, 3.4, 3.8, 4.4) });
          if (kd === 'rv') { carry = 'rv'; trimAt = rideOn(e, P); const q = P.proj(e.roof); if (q) trimZ = P.f * 60 / q[2] / 46; }
        });
        if (smash > 0 && smash < 1) items.push({ d: 1, draw: () => {
          const ctr = P.proj([0, 400, SZ]);
          if (!ctr) return;
          for (const [a0, b0, c0, d0] of shards) {
            const an = a0 * tau, r = (80 + 900 * b0) * smash * 2.2, q0 = polar(ctr[0], ctr[1], an, r), sz = (30 + 90 * c0) * (1 + smash * 2);
            poly(b, [polar(q0[0], q0[1], d0 * tau + smash * 4, sz), polar(q0[0], q0[1], d0 * tau + 2.1 + smash * 4, sz * 0.7), polar(q0[0], q0[1], d0 * tau + 4 + smash * 4, sz * 0.9)], rgba(light('#e0c8ff', 0.4), 0.6 * (1 - smash)), rgba(white, 0.8 * (1 - smash)), 1.5);
          }
          b.save(); b.globalCompositeOperation = 'lighter'; glow(b, ctr[0], ctr[1], 300 + 1800 * smash, sparkC, 1 - smash); b.restore();
        } });
        streaks(c, X, Y, s, 2600, go * (1 - rise(u, 6.4, 7)), 50, 6400, '#fff2d8');
      }

      paint(items);
      // The soul spark rides with the trim; the trim and its glow, banked with the camera.
      if (trimAt && trimAt[0] && trimAt[1]) {
        const mid = mix(trimAt[0], trimAt[1], 0.5), z = clamp(trimZ, 0.25, 3) * bs;
        trimGlow(b, ...turn(mid, roll), z * 1.4, s, 1, k === 6 ? rise(u, 2, 3.4) : 0);
        spark(c, ...turn(sparkAt ? [sparkAt[0], sparkAt[1]] : [mid[0], mid[1] - 46 * z], roll), sparkAt ? sparkAt[2] : 12 * z, s, 0.9);
        place(trims[0], ...turn(trimAt[0], roll), z, roll, 1);
        place(trims[1], ...turn(trimAt[1], roll), z, roll, 1);
      } else { place(trims[0], 0, 0, 0.01, 0, 0); place(trims[1], 0, 0, 0.01, 0, 0); }

      // The tachometer and gear (drawn level), from the leaps on.
      if (k >= 1) tach(c, X - (wide ? 110 : 100) * bs, Y - (wide ? 110 : 100) * bs, 74 * bs, rpm(s), gearAt(s), s, rise(s, 4.5, 5.2) * (1 - rise(s, 42.6, 43.4)));
      for (const ct of cuts.slice(1, -1)) { const fl = gate(s, ct - 0.25, ct - 0.05, ct + 0.05, ct + 0.35); if (fl > 0) full(c, X, Y, rgba(k === 3 ? smogC[1] : '#fff4e0', fl)); }
      if (s < 1.0) full(c, X, Y, rgba('#fff0d8', 1 - rise(s, 0, 1.0)));
      const wipe = rise(s, 42.6, 44);
      if (wipe > 0) { glow(c, 0, 0, 300 + 2000 * wipe, '#ffd8a0', wipe); full(c, X, Y, rgba('#ffe8c8', rise(s, 43.2, 44))); }
    }), () => { for (const p of pieces) p.style.visibility = ''; });
    return job.stop;
  }

  // ---- Act 3: The Engine Starts (46 s). One more ignition, inside the robot's engine this time, and out through the
  // exhaust port onto a hilltop at dusk where the robot stands under the glowing sheets; the three Engines circle it,
  // faces turned to it; the trim flies to the shoulders and locks, and the robot's engine starts; the Gaiark's smog is
  // pulled back through a gap and the ministers' signs crack; the gap seals in a ring of sparks; night falls, headlights
  // blink across the other worlds, and the soul spark settles in the key. ----
  const OVER = Array.from({ length: 5 }, (_, j) => ({ x: (j - 2) * 1900 + (noise(j + 7000) - 0.5) * 600, y: 2300 + 700 * noise(j + 7001), z: 4200 + 1400 * noise(j + 7002), w: 900 + 300 * noise(j + 7003), h: 600 + 200 * noise(j + 7004), tint: ['#ffd08a', '#b8ffd0', '#e0c8ff', '#c0e8ff', '#ffc0c0'][j], world: ['dunes', 'forest', 'ice', 'sea', 'chrome'][j] }));
  async function land({ robot }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc;
    const frame = vector(root.SentaiRobot.render(28), -200, -223, 400, 560), trims = [trimPiece(sc, -1), trimPiece(sc, 1)];
    const key = vector(root.SentaiKeys.renderKey('go-onger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, kz = 0.42, keyAt = [-min(X - 110, 380), -Y + 210];
    const HX = 790, HZ = 600, HY = groundY(HX, HZ), RH = 900, lockT = 19.6;
    const gapHole = [0, 1, 2].map(() => 0);
    const smogPts = Array.from({ length: 60 }, (_, i) => [noise(i + 7100), noise(i + 7101), noise(i + 7102)]);
    let lastRV = null, lastChest = [0, 0];
    void gapHole;

    await shoot(46000, safe('Act 3', (b, c, t) => {
      const fadeOut = rise(t, 41.6, 46), show = 1 - fadeOut;
      b.globalAlpha = c.globalAlpha = show;
      const shake = gate(t, lockT, lockT + 0.1, lockT + 0.5, lockT + 1.4) * 8 + gate(t, 31.4, 31.5, 31.8, 32.6) * 4;
      for (const ctx of [b, c]) ctx.translate(sin(t * 53) * shake, cos(t * 47) * shake);

      // The robot's engine: the plug fires, and the camera goes out through the port.
      const engA = 1 - rise(t, 5.4, 5.7);
      if (engA > 0) {
        const cz = -500 + 1600 * ease(phase(t, 0, 5.6)) + 900 * ramp(t, 3.6, 5.6);
        const P = camera([20 * sin(t), 220 + 16 * sin(t * 1.3), cz], 0, -0.01, 0, { f: wide ? 640 : 700 });
        b.save(); b.globalAlpha *= engA; b.rotate(0.03 * sin(t * 0.7));
        full(b, X, Y, '#020305');
        const items = [];
        block(items, b, P, t, { rev: 0.3 * t + ramp(t, 1.2, 4) * 1.2, heat: rise(t, 1.2, 1.8), exit: 0.3 + 0.7 * rise(t, 3.4, 5) });
        paint(items);
        blockMotes(b, P, t, rise(t, 1.2, 2));
        b.restore();
        if (t < 1.6) full(c, X, Y, rgba('#ffe8c8', 1 - phase(t, 0, 1.6)));
        const out = gate(t, 5.0, 5.5, 5.8, 6.8);
        if (out > 0) full(c, X, Y, rgba('#fff0d8', out));
      }

      // The hilltop at dusk, then night.
      const hillA = rise(t, 5.4, 5.6);
      let x = 0, y = 40, z = 1;
      if (hillA > 0) {
        const night = rise(t, 32.4, 36), orb = -0.5 + 0.55 * rise(t, 5.6, 30) + 0.04 * sin(t * 0.2), D = lerp(1500, 1150, rise(t, 5.6, 14));
        const P = aim([HX + sin(orb) * D, HY + lerp(300, 200, rise(t, 5.6, 20)), HZ - cos(orb) * D], [HX, HY + 480, HZ], 0, { f: wide ? 600 : 640 });
        const back = [], front = [];
        const smog = rise(t, 9, 14) * (1 - rise(t, 21.5, 27));
        b.save(); b.globalAlpha *= hillA;
        sky(b, X, Y, P, t, 1, smog * 0.5);
        if (night > 0) full(b, X, Y, rgba('#070a1c', 0.62 * night));
        // the sheets overhead, and the gap in the nearest one
        OVER.forEach((S, j) => {
          const hole = j === 2 ? 520 * gate(t, 21, 22.4, 28.6, 31.4) : 0;
          const SS = { ...S, seen: 0.6, a: 0.85 + 0.15 * night, hole: hole > 1 ? [0, -80, hole] : null,
            ripples: j === 2 && t > 31.3 ? [[0, -80, phase(t, 31.3, 33), 900]] : [] };
          back.push({ d: P.view([S.x, S.y, S.z])[2] + 20000, draw: () => {
            sheet(b, P, SS, t);
            // headlight pairs blinking on in the other worlds
            if (night > 0) for (let i = 0; i < 7; i++) {
              const ti = 34.2 + j * 0.5 + i * 0.37, on = rise(t, ti, ti + 0.15) * (0.7 + 0.3 * sin(t * 2 + i));
              if (on <= 0) continue;
              const hp = P.proj(sheetAt(S, (noise(i + j * 9 + 7200) - 0.5) * 1.6 * S.w, -S.h * 0.75 + noise(i + j * 9 + 7201) * S.h * 0.5));
              if (!hp) continue;
              b.save(); b.globalCompositeOperation = 'lighter';
              for (const sd of [-1, 1]) { glow(b, hp[0] + sd * 7, hp[1], 14, '#fff2c8', on * night); disc(b, hp[0] + sd * 7, hp[1], 1.8, rgba(white, on * night)); }
              b.restore();
            }
          } });
        });
        hills(back, b, P, t, { X, Y, mood: 1, smog: smog * 0.6, cell: 320, clear: [HX, HZ, 1500] });
        // where the robot stands, and how big
        const fq = P.proj([HX, HY, HZ]), tq = P.proj([HX, HY + RH, HZ]), rDepth = P.view([HX, HY, HZ])[2];
        if (fq && tq) { z = (fq[1] - tq[1]) / 524; x = fq[0]; y = fq[1] - 311 * z; }
        // the Engines circle it, faces turned in
        const R = 620, run = (ramp(t, 6.2, 9) - ramp(t, 15, 17.2)) * 0.55;
        const stop = rise(t, 15.4, 17.2);
        kinds.forEach((kd, j) => {
          const an = run + j * tau / 3 - 0.6;
          const ex = HX + sin(an) * R, ez = HZ - cos(an) * R, ey = groundY(ex, ez);
          const ahead = an + PI / 2, inward = an + PI, yaw = lerp(ahead + 0.35, inward, stop);
          const vd = P.view([ex, ey, ez])[2], frontSide = vd < rDepth;
          const e = engine(frontSide ? front : back, b, P, kd, [ex, ey, ez], yaw, { canvas: frontSide ? c : b, spin: an * 6, open: 1, lit: 0.5 + 0.5 * night + 0.3 * gate(t, lockT, lockT + 0.2, lockT + 1, lockT + 2.4), look: [0, 0.8 * stop + 0.3], L: unit([0.7, 0.35, 0.6]), k: lerp(1, 0.55, night), shadow: 0.6 });
          if (kd === 'rv') { lastRV = e; const rq = [e.W([-34, MODELS.rv.roof + 18, -10]), e.W([34, MODELS.rv.roof + 18, -10])].map(P.proj); lastRV.q = rq.every(Boolean) ? rq.map(q => [q[0], q[1]]) : null; lastRV.z = rq[0] ? P.f * 60 / rq[0][2] / 46 : z * 0.5; lastRV.front = frontSide; }
        });
        b.save(); b.globalAlpha *= 1; paint(back); b.restore();
        // the Gaiark's smog from the valley, the ministers' signs in it, then all of it pulled up into the gap
        const pull = rise(t, 21.6, 27.2), gq = P.proj(sheetAt(OVER[2], 0, -80));
        if (smog > 0 || pull > 0 && pull < 1) {
          smogBank(b, X, Y, Y * 1.2, t, smog * (1 - pull) * 0.7, 120, 0.75 * max(smog, 0.001) * (1 - pull));
          if (gq && pull > 0 && pull < 1) for (const [a0, b0, c0] of smogPts) {
            const uu = frac(pull * 1.6 + a0), from = [(b0 - 0.5) * X * 2.4, Y * 1.1], ctl = [from[0] * 0.3, Y * 0.2];
            const p = curve(from, ctl, [gq[0], gq[1]], ease(uu));
            cloud(b, p[0], p[1], (0.4 + 0.6 * c0) * (1 - uu * 0.8), smogC[1], smogC[0], smogC[2], 0.18);
          }
          for (let j = 0; j < 3; j++) {
            const sa = rise(t, 12 + j * 0.6, 13.4 + j * 0.6) * (1 - rise(t, 26, 27.4)), sp2 = [(j - 1) * X * 0.62, Y * 0.62 - 40 * sin(t * 0.6 + j)];
            const toward = gq ? mix(sp2, [gq[0], gq[1]], rise(t, 24.2, 27.2)) : sp2;
            sign(b, toward[0], toward[1], (wide ? 90 : 100) * (1 - 0.7 * rise(t, 24.2, 27.2)), j, t, sa, rise(t, 23, 25.6));
          }
        }
        b.restore();
        // the gap seals: sparks round its edge and one flash
        const seal = phase(t, 28.6, 31.6);
        if (gq && seal > 0 && seal < 1) {
          c.save(); c.globalCompositeOperation = 'lighter';
          const rr = 520 * (1 - ease(seal)) * P.f / max(100, P.view(sheetAt(OVER[2], 0, -80))[2]);
          for (let i = 0; i < 40; i++) { const an = i * tau / 40 + t * 2; const p = polar(gq[0], gq[1], an, rr); glow(c, p[0], p[1], 26, i % 2 ? sparkC : white, 0.9); }
          c.restore();
        }
        const flash = gate(t, 31.3, 31.4, 31.7, 33);
        if (gq && flash > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, gq[0], gq[1], 300 + 900 * flash, white, flash); c.restore(); }
        // the robot, then the Engines in front of it
        const robA = rise(t, 5.4, 6.2) * show;
        place(frame, lerp(x, (m.e + 200 * m.a) / k - X, fadeOut), lerp(y, (m.f + 223 * m.d) / k - Y, fadeOut), lerp(z, m.a / k, fadeOut), 0, robA);
        paint(front);
        // heat shimmer and exhaust once the engine starts
        const run2 = rise(t, lockT, lockT + 1.2) * (1 - fadeOut);
        if (run2 > 0) {
          c.save(); c.globalCompositeOperation = 'lighter';
          for (const sd of [-1, 1]) {
            const sp3 = [x + sd * 71 * z, y - 83 * z];
            glow(c, ...sp3, 120 * z, '#ffd36a', 0.4 * run2 + 0.5 * gate(t, lockT, lockT + 0.1, lockT + 0.6, lockT + 2));
            for (let q = 0; q < 10; q++) { const uu = frac(t * 0.9 + q / 10); disc(c, sp3[0] + sd * (20 + 30 * uu) * z + 10 * sin(t * 4 + q) * z, sp3[1] - uu * 200 * z, (4 + 14 * uu) * z, rgba(i2c(q), 0.25 * run2 * (1 - uu))); }
          }
          c.restore();
        }
        lastChest = [x, y - 140 * z];
      }

      // The trim: on the four-wheel drive's roof, then up to the shoulders, locked at lockT.
      if (t >= 5.6) {
        let p0 = null, p1 = null, zz = z;
        const rvRoof = lastRV && lastRV.W ? [lastRV.W([-34, MODELS.rv.roof + 18, -10]), lastRV.W([34, MODELS.rv.roof + 18, -10])] : null;
        const camLike = hillA > 0;
        if (rvRoof && camLike) {
          const shoulders = [[x - 71 * z, y - 83 * z], [x + 71 * z, y - 83 * z]];
          const fly = rise(t, 15.8, 18.4), slide = rise(t, 18.4, lockT);
          const fromQ = lastRV.q || shoulders;
          const above = shoulders.map(p => [p[0], p[1] - 90 * z]);
          [p0, p1] = [0, 1].map(i => fly < 1 ? curve(fromQ[i], [(fromQ[i][0] + above[i][0]) / 2 + (i ? 160 : -160), min(fromQ[i][1], above[i][1]) - 380], above[i], ease(fly)) : mix(above[i], shoulders[i], slide));
          zz = fly < 1 ? lerp(lastRV.z || z * 0.6, z, ease(fly)) : z;
          if (fly > 0 && fly < 1) for (let i = 0; i < 2; i++) ribbon(c, Array.from({ length: 12 }, (_, q) => curve(fromQ[i], [(fromQ[i][0] + above[i][0]) / 2 + (i ? 160 : -160), min(fromQ[i][1], above[i][1]) - 380], above[i], ease(max(0, fly - (11 - q) * 0.03)))), 14, '#ffd36a', 1);
          const lk = phase(t, lockT, lockT + 1.6);
          if (lk > 0 && lk < 1) for (const sp4 of shoulders) {
            for (let q = 0; q < 3; q++) { const uu = clamp(lk - q * 0.08, 0, 1); ring(c, ...sp4, 20 + uu * hypot(X, Y) * 0.5, rgba(['#ffd36a', white, sparkC][q], 0.55 * (1 - uu)), 12 * (1 - uu) + 2); }
          }
          trimGlow(b, mix(p0, p1, 0.5)[0], mix(p0, p1, 0.5)[1], zz * 1.6, t, show, gate(t, lockT, lockT + 0.1, lockT + 0.6, lockT + 2));
          // the spark rides the trim until it locks, then flows into the chest
          if (t < 36.2) {
            const sOn = t < lockT ? mix(p0, p1, 0.5) : mix(mix(p0, p1, 0.5), lastChest, rise(t, lockT + 0.4, lockT + 2));
            spark(c, sOn[0], sOn[1] - (t < lockT ? 50 * zz : 0), (t < lockT ? 12 : 16) * max(0.5, zz), t, show * (1 - 0.6 * rise(t, lockT + 2, lockT + 3)));
          }
        }
        const hideBehind = lastRV && !lastRV.front && t < 15.8 ? 0 : 1;
        if (p0 && p1) { place(trims[0], lerp(p0[0], (m.e + 129 * m.a) / k - X, fadeOut), lerp(p0[1], (m.f + 140 * m.d) / k - Y, fadeOut), lerp(zz, m.a / k, fadeOut), 0, show * hideBehind); place(trims[1], lerp(p1[0], (m.e + 271 * m.a) / k - X, fadeOut), lerp(p1[1], (m.f + 140 * m.d) / k - Y, fadeOut), lerp(zz, m.a / k, fadeOut), 0, show * hideBehind); }
      } else { place(trims[0], 0, 0, 0.01, 0, 0); place(trims[1], 0, 0, 0.01, 0, 0); }

      // The soul spark goes home to the key; the marks light; the call.
      const keyA = rise(t, 33.6, 34.6) * show;
      place(key, ...keyAt, kz, 0, keyA);
      const home = phase(t, 36.2, 39.4), sock = socketAt(...keyAt, kz);
      if (home > 0 && home < 1) {
        const ctl = [(lastChest[0] + sock[0]) / 2, min(lastChest[1], sock[1]) - 360];
        spark(c, ...curve(lastChest, ctl, sock, ease(home)), 18, t, show, Array.from({ length: 14 }, (_, q) => curve(lastChest, ctl, sock, ease(max(0, home - (13 - q) * 0.025)))));
      }
      const settled = rise(t, 39.4, 39.8);
      if (settled > 0) {
        c.save(); c.globalCompositeOperation = 'lighter'; glow(c, ...sock, 60 + 80 * gate(t, 39.4, 39.5, 39.8, 41), sparkC, settled * show); disc(c, ...sock, 5, rgba(white, settled * show)); c.restore();
        for (let j = 0; j < 3; j++) { const lt = 39.6 + order[j] * 0.3, lit = gate(t, lt, lt + 0.2, 42, 43.4); if (lit > 0) glow(c, ...markAt(...keyAt, kz, j), 18 + 40 * gate(t, lt, lt + 0.1, lt + 0.3, lt + 1), team[j], lit * show); }
        keyHeart(c, keyAt, kz, t, settled * show * (0.6 + 0.4 * sin(t * 6)));
      }
      const call = gate(t, 39.8, 40.2, 41.6, 42.4);
      if (call > 0) { c.save(); c.globalAlpha *= call; label(c, X > 650 ? min(X * 0.5, 420) : 0, X > 650 ? -Y * 0.55 : -Y * 0.62, "LET'S GO-ON!", wide ? 54 : 56, white); c.restore(); }
    })).finished;
  }
  const i2c = q => (q % 3 ? '#fff0d0' : '#ffd36a');

  const flight = { duration: 40000, wake: false, trail, land };
  themes['go-onger'] = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
