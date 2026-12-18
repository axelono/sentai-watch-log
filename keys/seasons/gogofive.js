// GoGoFive (1999) — Night City. Five siblings run a rescue team. A meteor wakes a family of demons under the city, and
// every disaster they cause drops a red pin on the dispatch map. Here the map tilts up into a city in 3D at night, lit
// only by fire, searchlights and the rescue beacon. Each pin lands as a pillar of light that turns ice blue once its
// rescue is done. Act 1: the strike and the call. Act 2: the knee caps run the burning streets. Act 3: Bay Area 55.
// The city is one world for the first two acts: buildings are boxes seen by a perspective camera, drawn far to near.
// Act 3 uses the same camera inside the hangar, with a model of the city on its floor and the map on its wall.
(function (root) {
  'use strict';
  const { themes, svgEl, pageLayer, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, mix, polar, line, poly, disc, fade, glow, theatre, pose, box, ring, label, path,
    frac, rgba, light, deep, curve, ramp, cloud, bolt: zap, ribbon } = root.SentaiKeyTurnKit.canvas;
  const { sin, cos, PI, abs, min, max, floor, hypot, atan2, exp } = Math;
  const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const rot = (p, a) => [p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)];
  const wrap = a => a - tau * Math.round(a / tau);

  const red = '#ff4a3d', blue = '#3c9dff', green = '#38e08c', yellow = '#ffd23c', pink = '#ff6cae';
  const members = [red, blue, green, yellow, pink];
  const ice = '#95e3ef', siren = '#ff2b1c', rust = '#bb532e', night = '#060b19', white = '#f4fbff';
  const eye = '#ff1f3d', hex = '#7a2bff', ink = '#05070f', fire = '#ff6a2a', ember = '#ffb43a', lamp = '#ffd68c';
  const magma = '#ff3d12', smoke = '#1a1224', moon = '#cfe0ff';
  const sides = [-1, 1];

  // ---- Shared pieces: the demons' eyes and sigil, the map pin, the GoGo Brace, a team member, the knee caps. ----
  function eyes(c, x, y, s, open, col = eye) {
    if (open <= 0.01 || s <= 0) return;
    for (const d of sides) {
      const ex = x + d * s * 1.05;
      glow(c, ex, y, s * 2.4, col, 0.55 * open);
      pose(c, ex, y, s); c.scale(d, max(0.06, open));
      poly(c, [[-0.78, -0.04], [0.1, -0.44], [0.82, 0.02], [0.04, 0.32]], col);
      line(c, [[0.06, -0.3], [0.1, 0.22]], ink, 0.16);
      c.restore();
    }
  }
  function sigil(c, x, y, r, col, a = 0, alpha = 1) {
    if (r <= 0 || alpha <= 0) return;
    pose(c, x, y, r, a); c.globalAlpha *= alpha;
    glow(c, 0, 0, 2.1, col, 0.6);
    ring(c, 0, 0, 1, col, 0.11);
    for (const d of sides) {
      c.save(); c.scale(d, 1);
      path(c, 'M0.38 -0.92 Q0.95 -1.5 1.32 -1.05 Q0.98 -1.12 0.72 -0.64Z', col);
      path(c, 'M0.92 0.4 L1.32 0.55 L0.96 0.66Z', col);
      c.restore();
    }
    path(c, 'M-0.56 0 Q0 -0.4 0.56 0 Q0 0.4 -0.56 0Z', eye, ink, 0.05);
    line(c, [[0, -0.27], [0, 0.27]], ink, 0.1);
    c.restore();
  }
  // A map pin: state 0 is the demons' red pin, 1 the rescued ice-blue pin; in between it flips over.
  function pin(c, x, y, s, state) {
    if (s <= 0) return;
    const turned = state > 0.5, col = turned ? ice : eye;
    glow(c, x, y - 1.38 * s, s * 1.7, col, 0.5);
    pose(c, x, y, s); c.scale(max(0.07, abs(cos(state * PI))), 1);
    path(c, 'M0 0 Q-0.64 -0.86 -0.64 -1.38 A0.64 0.64 0 1 1 0.64 -1.38 Q0.64 -0.86 0 0Z', fade(c, -0.64, 0, 0.64, 0, deep(col, 0.3), col, light(col, 0.5)), ink, 0.07);
    if (turned) line(c, [[-0.3, -1.4], [-0.08, -1.16], [0.32, -1.62]], ink, 0.15);
    else {
      disc(c, 0, -1.38, 0.24, ink);
      for (const d of sides) poly(c, [[d * 0.3, -1.88], [d * 0.62, -2.3], [d * 0.48, -1.74]], col);
    }
    c.restore();
  }
  // The GoGo Brace: the wrist band the team starts with. Its face carries the rescue beacon.
  function brace(c, x, y, s, a, t, call) {
    if (s <= 0) return;
    for (let j = 0; j < 4; j++) {
      const q = frac(t * 1.3 + j / 4);
      ring(c, x, y, s * (1 + q * 1.9), ice, 4 * call * (1 - q) + 0.01);
    }
    pose(c, x, y, s, a);
    path(c, 'M-1.18 -0.34 H1.18 Q1.36 -0.34 1.36 -0.14 V0.14 Q1.36 0.34 1.18 0.34 H-1.18 Q-1.36 0.34 -1.36 0.14 V-0.14 Q-1.36 -0.34 -1.18 -0.34Z',
      fade(c, 0, -0.34, 0, 0.34, '#4a5468', '#262d3c', '#0d1018'), ice, 0.04);
    for (let j = -5; j <= 5; j++) if (abs(j) > 1) line(c, [[j * 0.22, -0.3], [j * 0.22, 0.3]], '#11151e', 0.05);
    line(c, [[-1.2, -0.26], [1.2, -0.26]], rgba(white, 0.35), 0.03);
    path(c, 'M-0.46 -0.52 H0.46 Q0.56 -0.52 0.56 -0.42 V0.44 Q0.56 0.54 0.46 0.54 H-0.46 Q-0.56 0.54 -0.56 0.44 V-0.42 Q-0.56 -0.52 -0.46 -0.52Z',
      fade(c, 0, -0.52, 0, 0.54, light(rust, 0.4), rust, deep(rust, 0.5)), white, 0.05);
    box(c, -0.38, -0.38, 0.76, 0.7, '#0b1a2e');
    const flash = 0.5 + 0.5 * sin(t * 14);
    path(c, 'M-0.2 0.14 V0.02 Q-0.2 -0.2 0 -0.2 Q0.2 -0.2 0.2 0.02 V0.14Z', tint('#7a1a14', siren, call * flash));
    glow(c, 0, -0.02, 0.6, siren, call * flash * 0.8);
    box(c, -0.26, 0.14, 0.52, 0.08, ice);
    for (const d of [-1, 0, 1]) line(c, [[d * 0.16, -0.27], [d * 0.24, -0.34]], ice, 0.035);
    c.restore();
  }
  // A team member standing with feet at (x, y), about 200 units tall at s = 1. suit runs 0 (work clothes) to 1 (the
  // rescue suit in their colour); arm raises the right arm to show the brace.
  function ranger(c, x, y, s, col, suit, t, arm = 0) {
    if (s <= 0) return;
    const cloth = tint('#2b3242', col, suit), trim = tint('#151a24', '#e9eef6', suit);
    const side = (a, b) => fade(c, a, 0, b, 0, deep(cloth, 0.55), cloth, light(cloth, 0.4));
    pose(c, x, y, s);
    c.save(); c.scale(1, 0.2); disc(c, 0, 0, 36, 'rgba(0,0,0,0.5)'); c.restore();
    for (const d of sides) {
      poly(c, [[d * 4, -94], [d * 19, -94], [d * 16, -8], [d * 5, -8]], side(d * 4, d * 19));
      poly(c, [[d * 3, -16], [d * 19, -16], [d * 21, 0], [d * 2, 0]], trim);
    }
    poly(c, [[-25, -162], [25, -162], [21, -90], [-21, -90]], side(-25, 25));
    poly(c, [[-25, -162], [-34, -152], [-30, -96], [-22, -98]], side(-34, -22));
    disc(c, -29, -92, 6, trim);
    if (suit > 0) {
      c.save(); c.globalAlpha *= suit;
      poly(c, [[-25, -162], [25, -162], [23, -148], [-23, -148]], '#e9eef6');
      poly(c, [[-21, -104], [21, -104], [21, -94], [-21, -94]], '#e9eef6');
      box(c, -6, -106, 12, 14, '#b8c0cc');
      disc(c, -11, -132, 7, white); disc(c, -11, -132, 4, col);
      c.restore();
    }
    pose(c, 25, -158, 1, -arm * 2.25);
    poly(c, [[-2, -3], [9, 3], [7, 62], [-2, 60]], side(-2, 9));
    disc(c, 3, 64, 6, trim);
    if (arm > 0.5) { box(c, -3, 50, 13, 8, '#262d3c'); glow(c, 3, 54, 30, ice, (arm - 0.5) * 2); }
    c.restore();
    const hy = -183;
    if (suit < 1) {
      c.save(); c.globalAlpha *= 1 - suit;
      disc(c, 0, hy, 15, fade(c, -15, 0, 15, 0, '#7a5038', '#c9936e', '#e6b892'));
      path(c, 'M-16 -186 Q-14 -204 0 -204 Q14 -204 16 -188 Q8 -196 -2 -195 Q-10 -194 -16 -186Z', '#141218');
      c.restore();
    }
    if (suit > 0) {
      c.save(); c.globalAlpha *= suit;
      disc(c, 0, hy, 19, fade(c, -19, 0, 19, 0, deep(col, 0.5), col, light(col, 0.45)));
      path(c, 'M-14 -188 H14 Q15 -176 8 -170 H-8 Q-15 -176 -14 -188Z', fade(c, 0, -188, 0, -170, '#3a4c66', '#05070f', '#0d1420'));
      line(c, [[-9, -185], [3, -185]], rgba(white, 0.6), 1.6);
      box(c, -5, -169, 10, 6, '#c8ccd6');
      c.restore();
    }
    line(c, [[25, -160], [21, -90], [17, -8]], rgba(white, 0.25), 2);
    c.restore();
  }
  function strap(c, x, y, s, prog, side) {
    if (prog <= 0) return;
    pose(c, x, y, s);
    for (const dy of [-8, 8]) {
      const a = -26 * side, e = lerp(-26, 26, prog) * side;
      c.beginPath(); c.moveTo(a, dy); c.quadraticCurveTo((a + e) / 2, dy - 4, e, dy);
      c.strokeStyle = '#262d3c'; c.lineWidth = 6.5; c.stroke();
      c.strokeStyle = '#95e3ef99'; c.lineWidth = 1.2; c.setLineDash([3, 3]); c.stroke(); c.setLineDash([]);
      if (prog >= 1) box(c, e - 4 * side - 4, dy - 5, 8, 10, rust);
    }
    c.restore();
  }
  // Part 20, the knee caps: a mirrored pair, one SVG group per cap.
  function capPair({ vector }) {
    return sides.map(s => {
      const g = vector(root.SentaiRobot.render([20], { cradle: false }), -24, -19, 48, 38);
      const svg = g.firstElementChild;
      svg.setAttribute('viewBox', (s < 0 ? 144 : 208) + ' 396 48 38');
      svg.setAttribute('overflow', 'hidden');
      return g;
    });
  }

  // ---- The camera. World units: x east, y up, z north. ----
  const F = 700, NEAR = 6, FAR = 5800;
  function camera(pos, yaw, pitch = 0, roll = 0) {
    const cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch);
    const view = p => {
      const dx = p[0] - pos[0], dy = p[1] - pos[1], dz = p[2] - pos[2], x1 = dx * cy - dz * sy, z1 = dx * sy + dz * cy;
      return [x1, dy * cp - z1 * sp, dy * sp + z1 * cp];
    };
    const screen = v => [F * v[0] / v[2], -F * v[1] / v[2]];
    const proj = p => { const v = view(p); return v[2] > NEAR ? [F * v[0] / v[2], -F * v[1] / v[2], v[2]] : null; };
    return { pos, yaw, pitch, roll, view, screen, proj, horizon: F * Math.tan(clamp(pitch, -1.45, 1.45)) };
  }
  function aim(pos, at, roll = 0) {
    const dx = at[0] - pos[0], dy = at[1] - pos[1], dz = at[2] - pos[2];
    return camera(pos, atan2(dx, dz), atan2(dy, hypot(dx, dz)), roll);
  }
  const cut = (a, b) => { const u = (NEAR + 0.01 - a[2]) / (b[2] - a[2]); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, NEAR + 0.01]; };
  function clipNear(vs) {
    const out = [];
    for (let i = 0; i < vs.length; i++) {
      const a = vs[i], b = vs[(i + 1) % vs.length], ia = a[2] > NEAR, ib = b[2] > NEAR;
      if (ia) out.push(a);
      if (ia !== ib) out.push(ia ? cut(b, a) : cut(a, b));
    }
    return out;
  }
  // A flat polygon in the world; fill may be a function of its screen points (for a gradient).
  function face(c, P, pts, fill, edge, width) {
    const v = clipNear(pts.map(P.view));
    if (v.length < 3) return null;
    const q = v.map(P.screen);
    poly(c, q, typeof fill === 'function' ? fill(q) : fill, edge, width);
    return q;
  }
  function seg(c, P, a, b, col, w) {
    let va = P.view(a), vb = P.view(b);
    if (va[2] <= NEAR && vb[2] <= NEAR) return;
    if (va[2] <= NEAR) va = cut(va, vb); else if (vb[2] <= NEAR) vb = cut(vb, va);
    line(c, [P.screen(va), P.screen(vb)], col, w);
  }
  function ringOn(c, P, x, z, r, col, width, y = 2, n = 40) {
    let run = [];
    const flush = () => { if (run.length > 1) line(c, run, col, width); run = []; };
    for (let j = 0; j <= n; j++) { const a = j / n * tau, s = P.proj([x + r * cos(a), y, z + r * sin(a)]); if (s) run.push(s); else flush(); }
    flush();
  }
  const span = q => { let a = Infinity, b = -Infinity, m = 0; for (const p of q) { a = min(a, p[1]); b = max(b, p[1]); m += p[0]; } return [a, b, m / q.length]; };
  const area = q => { let s = 0; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
  const vfade = (c, q, ...cols) => { const [a, b, m] = span(q); return fade(c, m, b, m, a, ...cols); };
  const dist = (P, p) => { const v = P.view(p); return v[2] > -400 ? hypot(v[0], v[1], v[2]) : -1; };
  // Draw order key: anything behind the camera goes first, so it never paints over what is in front.
  const dd = (P, p) => { const d = dist(P, p); return d < 0 ? 1e5 : d; };

  // A box: its faces (south, north, west, east, top) list corners bottom-left, bottom-right, top-right, top-left as seen
  // from outside, so a face turned away from the camera winds the other way and is skipped. Moonlight comes from the east.
  const FACES = [[0, 1, 5, 4], [3, 2, 6, 7], [2, 0, 4, 6], [1, 3, 7, 5], [4, 5, 7, 6]], SHADE = [0.92, 0.6, 0.72, 1.08, 1.3];
  function corners(s) {
    const out = [];
    for (let i = 0; i < 8; i++) out.push([i & 1 ? s.x1 : s.x0, i & 4 ? s.y1 : (s.y0 || 0), i & 2 ? s.z1 : s.z0]);
    return s.xf ? out.map(s.xf) : out;
  }
  const shade = (col, k) => k > 1 ? light(col, k - 1) : deep(col, 1 - k);
  function cityPal(heat) {
    return [tint('#03060c', '#ff5a1f', heat * 0.8), tint('#101a2e', '#5e2618', heat * 0.65), tint('#2d4068', '#ffb07a', heat * 0.45)];
  }
  // look: { heat 0-1, lit (window light), map (blueprint lines), pal (three colours, for anything not a building) }.
  function solid(c, P, s, look, depth) {
    const V = corners(s).map(P.view), pal = look.pal || cityPal(look.heat || 0), map = look.map || 0;
    for (let f = 0; f < 5; f++) {
      const v = clipNear(FACES[f].map(j => V[j]));
      if (v.length < 3) continue;
      const q = v.map(P.screen), A = area(q);
      // Skip faces turned away, and faces too small to see (a pixel or two).
      if (A >= 0 || -A < 6) continue;
      const k = SHADE[f];
      if (f === 4) {
        // A top face; while the dispatch map is still up it is drawn as the map's blueprint block instead.
        const top = shade(pal[1], 1.1), fill = map > 0.3 ? tint(top, '#0a2a48', map) : -A > 80 ? vfade(c, q, top, shade(pal[1], k), pal[2]) : shade(pal[1], k);
        poly(c, q, fill, map > 0 ? rgba(tint(pal[2], ice, map), 0.6 + 0.3 * map) : -A > 40 ? rgba(pal[2], 0.6) : null, 1 + 0.4 * map);
      } else {
        if (map > 0) { c.save(); c.globalAlpha *= 1 - map * 0.9; }
        poly(c, q, -A > 60 ? vfade(c, q, pal[0], shade(pal[1], k), shade(pal[2], k)) : shade(pal[1], k));
        if (map > 0) c.restore();
      }
      // Windows, on faces near enough to read and not cut by the near plane.
      if (f < 4 && q.length === 4 && look.lit > 0 && depth < 1500 && !s.plain) {
        const [ya, yb] = span(q);
        if (yb - ya < 40) continue;
        const wide = f < 2 ? s.x1 - s.x0 : s.z1 - s.z0, tall = s.y1 - (s.y0 || 0);
        const rows = min(14, floor(tall / 30), floor((yb - ya) / 9)), cols = min(5, floor(wide / 22)), heat = look.heat || 0;
        const at = (u, w) => mix(mix(q[0], q[1], u), mix(q[3], q[2], u), w);
        // Windows go in four batches (three lamp brightnesses and the burning ones), one fill each.
        const bins = [[], [], [], []];
        for (let r = 0; r < rows; r++) for (let kk = 0; kk < cols; kk++) {
          const n = noise(s.seed + r * 7.3 + kk * 13.1 + f * 3.7);
          if (n < 0.52) continue;
          const u0 = (kk + 0.28) / cols, u1 = (kk + 0.72) / cols, w0 = (r + 0.3) / rows, w1 = (r + 0.68) / rows;
          bins[heat > 0.25 && n > 0.82 ? 3 : min(2, floor((n - 0.52) / 0.16))].push([at(u0, w0), at(u1, w0), at(u1, w1), at(u0, w1)]);
        }
        const tones = [rgba(lamp, look.lit * 0.34), rgba(lamp, look.lit * 0.5), rgba(lamp, look.lit * 0.66), rgba(tint(fire, ember, 0.5 + 0.5 * sin(s.seed + look.t * 3)), look.lit * 0.9)];
        bins.forEach((bin, j) => {
          if (!bin.length) return;
          c.beginPath();
          for (const w of bin) { c.moveTo(...w[0]); c.lineTo(...w[1]); c.lineTo(...w[2]); c.lineTo(...w[3]); c.closePath(); }
          c.fillStyle = tones[j]; c.fill();
        });
      }
    }
  }

  // ---- The city: a grid of blocks with two avenues (x = 0 and x = 1600) and a river (z 1540 to 1820). ----
  const CELL = 160, crater = [800, 0, 2300];
  // The five disaster sites: the blaze, the flood, the gas fire in the quake crack, the leaning tower, the whirlwind.
  const sites = [[-160, 0, 700], [700, 0, 1680], [1600, 0, 2150], [1760, 0, 2720], [1380, 0, 3360]];
  // Which member's crew answers each site: fire squad (red), paramedics (pink), chemical crew (blue), air corps (green),
  // police (yellow).
  const crew = [0, 4, 1, 2, 3];
  const city = [];
  for (let gx = -12; gx <= 18; gx++) for (let gz = -5; gz <= 27; gz++) {
    if (gx === 0 || gx === 10 || gz === 10 || gz === 11 || ((gx === 8 || gx === 9) && gz === 21)) continue;
    const cx = gx * CELL + (noise(gx * 31 + gz) - 0.5) * 10, cz = gz * CELL + (noise(gx * 17 + gz * 5) - 0.5) * 10;
    if (hypot(cx - crater[0], cz - crater[2]) < 250) continue;
    const hw = 40 + noise(gx * 3 + gz * 11) * 13, hd = 40 + noise(gx * 13 + gz * 3) * 13, dt = hypot(cx - 1000, cz - 2500);
    let h = 60 + noise(gx * 7.1 + gz * 13.3) * 140 + 380 * exp(-dt * dt / 1.6e6) * (0.35 + 0.65 * noise(gx * 3.7 + gz * 29.1));
    const tower = gx === 11 && gz === 17;
    if (tower) h = 640;
    city.push({ x0: cx - hw, x1: cx + hw, z0: cz - hd, z1: cz + hd, y1: h, h, cx, cz, seed: gx * 97 + gz * 13, tower, r: hypot(hw, hd, h / 2) });
  }
  const towerB = city.find(b => b.tower);
  // Fires on the faces of buildings along the two avenues, and one at each site but the flood.
  const blazes = [];
  for (const b of city) {
    const n = noise(b.seed + 3), onAve = (ax, z0, z1) => abs(b.cx - ax) < 250 && b.cz > z0 && b.cz < z1;
    const ave = onAve(0, 150, 1500) ? 0 : onAve(1600, 1850, 3600) ? 1600 : null;
    if (ave !== null && n > 0.5 && !b.tower) {
      const x = b.cx < ave ? b.x1 + 3 : b.x0 - 3;
      blazes.push({ p: [x, (0.15 + 0.55 * noise(b.seed + 4)) * b.h, b.cz + (noise(b.seed + 5) - 0.5) * 40], s: 0.8 + 0.7 * noise(b.seed + 6), seed: n * 90 });
    }
  }
  for (const [i, sp] of sites.entries()) if (i !== 1) blazes.push({ p: [sp[0] + (i === 0 ? 52 : 0), i === 0 ? 120 : 6, sp[2]], s: i === 2 ? 1.5 : 2.2, seed: i * 17, site: i });
  for (const b of city) {
    b.near = blazes.map((z, i) => [i, hypot(b.cx - z.p[0], b.cz - z.p[2])]).filter(([, d]) => d < 330).map(([i, d]) => [i, 1 - d / 330]);
    b.crater = max(0, 1 - hypot(b.cx - crater[0], b.cz - crater[2]) / 700);
  }
  const lamps = [];
  for (let z = -600; z <= 4200; z += 110) if (z < 1500 || z > 1860) lamps.push([-94, 32, z], [94, 32, z], [1506, 32, z], [1694, 32, z]);
  for (let x = -1900; x <= 2800; x += 130) lamps.push([x, 28, 1528], [x, 28, 1834]);
  const ROADS = [[-100, 100, -3000, 5200], [1500, 1700, -3000, 5200], [-3200, 5200, 1500, 1540], [-3200, 5200, 1820, 1866]];

  // The demon family standing on the far skyline: x, height and horn size.
  const family = [[-700, 1.0, 1.0], [350, 1.3, 0.6], [1350, 0.85, 1.5], [2450, 1.1, 0.9]];
  const familyPaths = family.map(([, , hn]) => {
    const a = (0.16 + 0.1 * hn).toFixed(3), b = (0.98 + 0.08 * hn).toFixed(3), e = (0.2 + 0.14 * hn).toFixed(3), f = (1.06 + 0.14 * hn).toFixed(3);
    return `M-0.2 0 L-0.24 -0.5 Q-0.36 -0.66 -0.2 -0.76 L-0.11 -0.84 Q-${a} -${b} -${e} -${f} Q-0.07 -1 -0.06 -0.93 Q0 -0.97 0.06 -0.93 Q0.07 -1 ${e} -${f} Q${a} -${b} 0.11 -0.84 L0.2 -0.76 Q0.36 -0.66 0.24 -0.5 L0.2 0Z`;
  });

  // ---- Drawing the world. ----
  function sky(c, P, X, Y, t, w) {
    const hz = clamp(P.horizon, -Y - 300, Y + 300), storm = w.storm || 0, dawn = w.dawn || 0;
    box(c, -X - 300, -Y - 300, 2 * X + 600, 2 * Y + 600, fade(c, 0, -Y - 300, 0, hz,
      tint('#02040c', '#1d2a55', dawn), tint(tint('#0a1430', '#2a0c22', storm), '#c86a5a', dawn), tint(tint('#1c2650', '#7a2a1a', storm), '#ffc08a', dawn)));
    const dark = (1 - dawn) * (1 - storm * 0.6);
    const far = (az, el) => P.proj([P.pos[0] + 1e5 * sin(az) * cos(el), P.pos[1] + 1e5 * sin(el), P.pos[2] + 1e5 * cos(az) * cos(el)]);
    if (dark > 0) for (let i = 0; i < 150; i++) {
      const s = far(noise(i + 11) * tau, 0.05 + noise(i + 311) * 1.35);
      if (s) disc(c, s[0], s[1], 0.7 + noise(i + 7) * 1.5, rgba('#dceaff', dark * (0.3 + 0.3 * sin(t * 2 + i))));
    }
    const m = far(0.45, 0.42);
    if (m && dark > 0) { glow(c, m[0], m[1], 150, moon, 0.4 * dark); disc(c, m[0], m[1], 38, fade(c, m[0] - 38, m[1] - 38, m[0] + 38, m[1] + 38, white, '#dfe6f2', '#9aa6c0')); }
    for (let j = 0; j < 8; j++) {
      const s = far(-1.2 + j * 0.42 + t * 0.004 + noise(j) * 0.2, 0.1 + noise(j + 3) * 0.1);
      if (s) cloud(c, s[0], s[1], 1.1 + noise(j + 8) * 0.9, tint('#0c0e1c', '#1a0c18', storm), tint('#141a30', '#7a2a18', storm), tint(moon, fire, storm), 0.08 + 0.1 * storm);
    }
    box(c, -X - 300, hz - 260, 2 * X + 600, 320, fade(c, 0, hz - 260, 0, hz + 60, rgba(fire, 0), rgba(fire, 0.3 * storm + 0.06), rgba(fire, 0)));
  }
  function ground(c, P, t, w) {
    const [px, , pz] = P.pos, R = 12000, map = w.map || 0;
    face(c, P, [[px - R, 0, pz - R], [px + R, 0, pz - R], [px + R, 0, pz + R], [px - R, 0, pz + R]], q => vfade(c, q, '#04070d', tint('#070c18', '#1a0c0a', 0.6 * (w.storm || 0)), tint('#16203a', '#4a1c10', w.storm || 0)));
    // The rest of the city beyond the blocks: a scatter of lit windows out to the horizon, in two batches.
    const lit = (w.lit || 0) * (1 - map);
    if (lit > 0) for (const [lo, hi, al] of [[0, 260, 0.45], [260, 420, 0.8]]) {
      c.beginPath();
      for (let i = lo; i < hi; i++) {
        const a = noise(i + 2100) * tau, r = 3300 + noise(i + 2101) * 7000, p = [800 + r * cos(a), 10 + 40 * noise(i + 2102), 1950 + r * sin(a)];
        const s = P.proj(p);
        if (!s) continue;
        const rr = clamp(F / s[2] * 9, 0.5, 3);
        c.moveTo(s[0] + rr, s[1]); c.arc(s[0], s[1], rr, 0, tau);
      }
      c.fillStyle = rgba(lamp, al * lit); c.fill();
    }
    for (const [x0, x1, z0, z1] of ROADS) face(c, P, [[x0, 0.5, z0], [x1, 0.5, z0], [x1, 0.5, z1], [x0, 0.5, z1]], '#0b111e', map ? rgba(ice, 0.5 * map) : null, 1.2);
    face(c, P, [[-3200, 1, 1540], [5200, 1, 1540], [5200, 1, 1820], [-3200, 1, 1820]], q => vfade(c, q, '#081226', '#10305a', '#0a1a3a'), map ? rgba(blue, 0.8 * map) : null, 2);
    for (let i = 0; i < 70; i++) {
      const x = -1600 + frac(noise(i) + t * 0.008 * (0.5 + noise(i + 1))) * 4600, z = 1552 + noise(i + 5) * 256, s = P.proj([x, 2, z]);
      if (s && s[2] < 3600) line(c, [s, [s[0] + F / s[2] * 26, s[1]]], rgba(tint(ice, fire, 0.4 + 0.4 * (w.storm || 0)), 0.5 * (0.5 + 0.5 * sin(t * 3 + i))), max(0.6, F / s[2] * 2));
    }
    for (const ax of [0, 1600]) for (let j = 0; j < 34; j++) {
      const z = floor(pz / 80) * 80 + j * 80 - 480;
      if (z > 1500 && z < 1866) continue;
      const a = P.proj([ax, 1, z]), b = P.proj([ax, 1, z + 34]);
      if (a && b && a[2] < 2600) line(c, [a, b], rgba('#c9d6ea', 0.3 * (1 - map)), max(0.5, F / a[2] * 3));
    }
  }
  // A fire on a building's face or on the ground: smoke lit from below, a glow and seven tongues of flame.
  function blaze(c, P, z, a, t) {
    const s = P.proj(z.p);
    if (!s || a <= 0) return;
    const k = F / s[2] * z.s, [x, y] = s;
    if (k < 0.015) return;
    for (let j = 0; j < 5; j++) {
      const q = frac(t * 0.12 + j / 5 + z.seed * 0.13), p = P.proj([z.p[0] + sin(j * 3 + t * 0.3) * 50 * q, z.p[1] + 60 + q * 460 * z.s, z.p[2] + cos(j * 2) * 30 * q]);
      if (!p) continue;
      const r = F / p[2] * (26 + q * 80) * z.s;
      disc(c, p[0], p[1], r, fade(c, p[0], p[1] + r, p[0], p[1] - r, rgba('#6a2a18', 0.55 * (1 - q) * a), rgba(smoke, 0.5 * (1 - q) * a), rgba('#2a2438', 0.3 * (1 - q) * a)));
    }
    glow(c, x, y - 26 * k, 170 * k, fire, 0.6 * a);
    for (let j = 0; j < 7; j++) {
      const fx = x + (j - 3) * 8 * k, fh = (44 + 52 * noise(j + z.seed)) * k * a * (0.75 + 0.25 * sin(t * 10 + j * 2.1 + z.seed));
      poly(c, [[fx - 11 * k, y], [fx + 7 * k * sin(t * 6 + j + z.seed), y - fh], [fx + 11 * k, y]], fade(c, 0, y, 0, y - fh, '#ff4a12', ember, '#fff0a800'));
    }
    glow(c, x, y - 8 * k, 40 * k, '#fff0a8', 0.6 * a);
  }
  // A disaster's pin landed as a pillar of light: red while the demons hold it, ice blue once the rescue is done.
  function pillar(c, P, pl, t) {
    const [x, , z] = pl.p, col = tint(eye, ice, pl.state);
    if (pl.fall < 1) {
      const hy = lerp(2800, 380, pl.fall * pl.fall), pts = [];
      for (let j = 0; j < 6; j++) { const s = P.proj([x, hy + 900 * (1 - j / 5), z]); if (s) pts.push([s[0], s[1]]); }
      const s = P.proj([x, hy, z]);
      if (pts.length > 1) ribbon(c, pts, s ? max(3, F / s[2] * 30) : 6, eye, 1);
      if (s) pin(c, s[0], s[1], max(5, F / s[2] * 80), 0);
      return;
    }
    const base = P.proj([x, 0, z]), top = P.proj([x, pl.H, z]), head = P.proj([x, pl.H * 0.4, z]);
    if (!base) return;
    const w = clamp(F / base[2] * 14, 1.6, 16);
    c.save(); c.globalAlpha *= pl.a * rise(base[2], 250, 900); c.globalCompositeOperation = 'lighter';
    if (top) {
      const dx = top[0] - base[0], dy = top[1] - base[1], L = hypot(dx, dy) || 1, nx = -dy / L * w, ny = dx / L * w;
      poly(c, [[base[0] - nx, base[1] - ny], [base[0] + nx, base[1] + ny], [top[0] + nx * 0.3, top[1] + ny * 0.3], [top[0] - nx * 0.3, top[1] - ny * 0.3]],
        fade(c, base[0], base[1], top[0], top[1], rgba(white, 0.85), rgba(col, 0.5), rgba(col, 0)));
      line(c, [base, mix(base, top, 0.7)], rgba(white, 0.5), max(0.8, w * 0.25));
    }
    glow(c, base[0], base[1], w * 10, col, 0.75);
    const land = phase(pl.since, 0, 1.4);
    if (land < 1) ringOn(c, P, x, z, 30 + 340 * land, rgba(col, 1 - land), 5 * (1 - land) + 0.5);
    ringOn(c, P, x, z, 80 + 50 * frac(t * 0.7), rgba(col, 0.45 * (1 - frac(t * 0.7))), 2);
    c.restore();
    if (head) pin(c, head[0], head[1], max(3, F / head[2] * 52), pl.state);
  }
  function familyDraw(c, P, a, sink, t) {
    if (a <= 0) return;
    family.forEach(([fx, hs], i) => {
      const H = 1200 * hs, base = P.proj([fx, -H * sink, 5600]);
      if (!base) return;
      const kk = F / base[2] * H;
      pose(c, base[0], base[1], kk); c.globalAlpha *= a;
      path(c, familyPaths[i], fade(c, 0, -1.1, 0, 0, '#2a0c18', '#0c0610', '#05030a'), rgba(eye, 0.55), 0.006);
      eyes(c, 0, -0.88, 0.028, 0.6 + 0.4 * sin(t * 1.3 + i));
      c.restore();
    });
  }
  // The meteor's crater: a magma pit with a smoke column, and the demons' faces forming in the smoke.
  function craterDraw(c, P, w, t) {
    const m = w.crater || 0;
    if (m <= 0) return;
    const [cx, , cz] = crater, pts = [];
    for (let j = 0; j < 30; j++) { const a = j / 30 * tau, r = 215 * (0.85 + 0.15 * noise(j)); pts.push([cx + r * cos(a), 2, cz + r * sin(a)]); }
    c.save(); c.globalAlpha *= m;
    face(c, P, pts, q => vfade(c, q, '#5a1206', magma, ember), rgba('#2a0a06', 0.9), 4);
    const s = P.proj([cx, 20, cz]);
    if (s) glow(c, s[0], s[1], F / s[2] * 620, magma, 0.7);
    for (let j = 0; j < 18; j++) {
      const q = frac(j / 18 + t * 0.045), p = P.proj([cx + sin(j * 2.1 + t * 0.2) * (70 + q * 300), 90 + q * 1900, cz + cos(j * 1.3) * (70 + q * 220)]);
      if (!p) continue;
      const r = F / p[2] * (110 + q * 320);
      disc(c, p[0], p[1], r, fade(c, p[0], p[1] + r, p[0], p[1] - r, rgba('#8a2a14', 0.6 * (1 - q)), rgba(smoke, 0.55 * (1 - q)), rgba('#241c34', 0.35 * (1 - q))));
    }
    for (let j = 0; j < 30; j++) {
      const q = frac(noise(j + 70) + t * 0.6), v = 200 + 300 * noise(j + 71), an = noise(j + 72) * tau;
      const p = P.proj([cx + cos(an) * q * 160, v * q * 2 - 900 * q * q, cz + sin(an) * q * 160]);
      if (p) disc(c, p[0], p[1], max(0.8, F / p[2] * 7 * (1 - q)), rgba(ember, 1 - q));
    }
    c.restore();
    const open = w.faces || 0;
    if (open > 0) for (let f = 0; f < 4; f++) {
      const p = P.proj([cx + (f - 1.5) * 280 * (w.faceSize || 1), 760 + (f % 2) * 300 + 40 * sin(t * 0.6 + f), cz + 80]);
      if (!p) continue;
      const r = F / p[2] * 70 * (w.faceSize || 1);
      glow(c, p[0], p[1], r * 3, eye, 0.25 * open);
      eyes(c, p[0], p[1], r * 0.5, open * (noise(floor(t * 2) + f) > 0.1 ? 1 : 0.2));
    }
  }
  // A beam of light from src to dst with a lit spot where it lands (the searchlights).
  function cone(c, P, src, dst, r, col, a) {
    if (a <= 0) return;
    const ax = [dst[0] - src[0], dst[1] - src[1], dst[2] - src[2]], L = hypot(...ax), n = ax.map(v => v / L);
    const up = abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    let u = [n[1] * up[2] - n[2] * up[1], n[2] * up[0] - n[0] * up[2], n[0] * up[1] - n[1] * up[0]];
    const ul = hypot(...u); u = u.map(v => v / ul);
    const v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
    const sp = P.proj(src), dp = P.proj(dst);
    c.save(); c.globalCompositeOperation = 'lighter';
    const fill = sp && dp ? fade(c, sp[0], sp[1], dp[0], dp[1], rgba(col, 0.14 * a), rgba(col, 0.03 * a)) : rgba(col, 0.05 * a);
    for (let j = 0; j < 10; j++) {
      const a0 = j / 10 * tau, a1 = (j + 1) / 10 * tau, rim = an => dst.map((d, i) => d + (u[i] * cos(an) + v[i] * sin(an)) * r);
      face(c, P, [src, rim(a0), rim(a1)], fill);
    }
    if (dst[1] < 5) {
      const pts = [];
      for (let j = 0; j < 16; j++) pts.push([dst[0] + r * cos(j / 16 * tau), 3, dst[2] + r * sin(j / 16 * tau)]);
      face(c, P, pts, rgba(col, 0.22 * a));
    }
    if (sp) glow(c, sp[0], sp[1], max(8, F / sp[2] * 60), col, 0.8 * a);
    c.restore();
  }
  // Vehicles as boxes in their own frame (x right, z forward): [x0, x1, y0, y1, z0, z1, palette].
  const RIGS = {
    truck: [[-15, 15, 5, 28, -44, 24, 0], [-15, 15, 5, 33, 24, 46, 1], [-4, 4, 28, 33, -58, 30, 2]],
    foam: [[-15, 15, 5, 24, -44, 22, 0], [-12, 12, 24, 38, -40, 12, 1], [-15, 15, 5, 31, 22, 44, 1]],
    heli: [[-11, 11, -9, 12, -18, 20, 0], [-3, 3, -1, 6, -64, -18, 0], [-1.5, 1.5, 5, 22, -68, -58, 0]],
    patrol: [[-12, 12, 4, 14, -26, 26, 1], [-10, 10, 14, 22, -10, 13, 3]],
    ambulance: [[-15, 15, 4, 36, -36, 18, 1], [-14, 14, 4, 25, 18, 34, 0]],
  };
  function rig(c, P, kind, pos, head, col, t) {
    const ch = cos(head), sh = sin(head), xf = p => [pos[0] + p[0] * ch + p[2] * sh, pos[1] + p[1], pos[2] - p[0] * sh + p[2] * ch];
    const pals = [[deep(col, 0.6), col, light(col, 0.5)], ['#5a6070', '#d8dee8', '#ffffff'], ['#3a3e48', '#9aa2b0', '#e8ecf2'], ['#04121e', '#1c3a52', ice]];
    if (pos[1] < 5) {
      const sp = [];
      for (let j = 0; j < 12; j++) sp.push(xf([22 * cos(j / 12 * tau), 0.6, 8 + 52 * sin(j / 12 * tau)]));
      face(c, P, sp, 'rgba(0,0,0,0.55)');
      c.save(); c.globalCompositeOperation = 'lighter';
      for (const d of sides) face(c, P, [xf([d * 10, 1, 50]), xf([d * 30 - 50, 1, 260]), xf([d * 30, 1, 300]), xf([d * 30 + 50, 1, 260])], rgba(lamp, 0.07));
      c.restore();
    }
    for (const [x0, x1, y0, y1, z0, z1, pi] of RIGS[kind]) solid(c, P, { x0, x1, y0, y1, z0, z1, xf, plain: true }, { pal: pals[pi] }, 0);
    if (kind !== 'heli') {
      const body = RIGS[kind][kind === 'patrol' ? 1 : 0], s = P.proj(xf([0, body[3] + 2, kind === 'ambulance' ? 14 : 18]));
      if (s) {
        const kk = F / s[2], blink = sin(t * 16) > 0;
        glow(c, s[0] - 7 * kk, s[1], 46 * kk, blink ? siren : blue, 1);
        glow(c, s[0] + 7 * kk, s[1], 46 * kk, blink ? blue : siren, 0.6);
      }
      for (const d of sides) { const hl = P.proj(xf([d * 10, 12, kind === 'patrol' ? 27 : 47])); if (hl) glow(c, hl[0], hl[1], F / hl[2] * 22, lamp, 0.8); }
    } else {
      const hs = P.proj(xf([0, 16, 0])), pts = [];
      for (let j = 0; j < 20; j++) pts.push(xf([54 * cos(j / 20 * tau), 16, 54 * sin(j / 20 * tau)]));
      face(c, P, pts, rgba('#ffffff', 0.07));
      for (let j = 0; j < 2; j++) seg(c, P, xf([54 * cos(t * 30 + j * PI), 16, 54 * sin(t * 30 + j * PI)]), xf([-54 * cos(t * 30 + j * PI), 16, -54 * sin(t * 30 + j * PI)]), rgba('#c8ccd6', 0.5), 2);
      if (hs) glow(c, hs[0], hs[1] + F / hs[2] * 30, F / hs[2] * 30, sin(t * 9) > 0 ? red : '#ffffff', 0.9);
    }
  }

  // Everything in the city for one frame, back to front on the back plane; embers float on the front plane.
  // w: { t, X, Y, lit, map, storm, dawn, blazeA, crater, faces, faceSize, pillars, items, family, sink, tilt, embers }.
  function world(b, c, P, w) {
    const { t, X, Y } = w;
    sky(b, P, X, Y, t, w);
    familyDraw(b, P, w.family || 0, w.sink || 0, t);
    ground(b, P, t, w);
    const items = w.items || [], cull = max(X, Y) / F + 0.35, bA = w.blazeA || [];
    if (towerB) towerB.xf = w.tilt ? (th => p => { const dx = p[0] - towerB.x0; return [towerB.x0 + dx * cos(th) - p[1] * sin(th), dx * sin(th) + p[1] * cos(th), p[2]]; })(w.tilt) : null;
    for (const s of city) {
      const v = P.view([s.cx, s.h * 0.5, s.cz]);
      if (v[2] < -s.r || v[2] > FAR || abs(v[0]) > max(0, v[2]) * cull + s.r || abs(v[1]) > max(0, v[2]) * cull + s.r + (s.tower ? 400 : 0)) continue;
      if (v[2] > 0 && s.r * F / v[2] < 1.2) continue;
      let heat = (w.crater || 0) * s.crater * 0.8;
      for (const [i, k] of s.near) heat += (bA[i] || 0) * k;
      items.push({ d: hypot(v[0], v[1], v[2]), draw: () => solid(b, P, s, { heat: min(1, heat), lit: w.lit, map: w.map, t }, v[2]) });
    }
    const lit = (w.lit || 0) * (1 - (w.map || 0));
    if (lit > 0) for (const L of lamps) {
      const d = dist(P, L);
      if (d < 0 || d > 4600) continue;
      items.push({ d, draw: () => { const s = P.proj(L); if (!s) return; const r = max(0.7, F / s[2] * 4); if (s[2] < 1300) glow(b, s[0], s[1], r * 8, lamp, 0.45 * lit); disc(b, s[0], s[1], r, rgba(lamp, lit)); } });
    }
    blazes.forEach((z, i) => { if (bA[i] > 0) { const d = dist(P, z.p); if (d > 0) items.push({ d: d - 30, draw: () => blaze(b, P, z, bA[i], t) }); } });
    if (w.crater) items.push({ d: dd(P, crater), draw: () => craterDraw(b, P, w, t) });
    for (const pl of w.pillars || []) if (pl.a > 0) items.push({ d: dd(P, pl.p) - 60, draw: () => pillar(b, P, pl, t) });
    items.sort((p, q) => q.d - p.d);
    for (const it of items) it.draw();
    // Embers from every fire that is burning.
    const live = blazes.map((z, i) => i).filter(i => bA[i] > 0.2);
    if (live.length) {
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < (w.embers ?? 300); i++) {
        const e = live[i % live.length], z = blazes[e], q = frac(noise(i + 40) + t * (0.1 + 0.1 * noise(i + 41)));
        const p = P.proj([z.p[0] + sin(i * 2.3 + t * 0.7) * 70 * q + (noise(i + 42) - 0.5) * 70, z.p[1] + q * 560, z.p[2] + cos(i * 1.7 + t * 0.5) * 70 * q + (noise(i + 43) - 0.5) * 70]);
        if (!p || p[2] > 3200) continue;
        disc(c, p[0], p[1], max(0.6, F / p[2] * (2.6 - 1.8 * q)), rgba(q < 0.5 ? ember : fire, (1 - q) * bA[e]));
      }
      c.restore();
    }
  }
  const bank = (ctxs, roll) => { for (const x of ctxs) { x.save(); x.rotate(roll); } };
  const unbank = ctxs => { for (const x of ctxs) x.restore(); };

  // ---- Act 1: The Strike. The map tilts up into the city; a meteor lands; the demons' faces form in the smoke; the
  // dispatch radar drops the pins as pillars; five crews answer; the tube to Bay Area 55; the braces; the beacon. ----
  const G = [800, 0, 1950], SWEEP0 = -PI / 2, SWEEP = 6.5, RADAR = 16.6;
  const landAt = i => {
    const a = wrap(atan2(sites[i][2] - G[2], sites[i][0] - G[0]) - SWEEP0);
    return RADAR + (a < 0 ? a + tau : a) / tau * SWEEP;
  };
  const IMPACT = 11.4, M0 = [-2600, 3600, 5400];
  const meteor = u => mix3(M0, crater, Math.pow(clamp(u, 0, 1), 1.5));
  const SHOTS = [
    [3.2, 9.4, [800, 1150, -650], [800, 260, 2050]],
    [12.4, 16.2, [640, 640, 760], [820, 640, 2700]],
    [16.2, 20.4, [2150, 1750, -350], [850, 0, 1950]],
    [20.4, 23.8, [2500, 1450, 750], [800, 0, 1950]],
    [42.2, 42.21, [-380, 1450, -700], [800, 180, 2000]],
    [42.21, 48.9, [-150, 1250, -330], [800, 180, 2000]],
  ];
  const JOBS = ['FIRE SQUAD', 'CHEMICAL CREW', 'AIR CORPS', 'POLICE', 'PARAMEDICS'];
  // The five crews, a short shot each: a vehicle on its way to its site and where the camera rides.
  function jobShot(j, u, t) {
    if (j === 0) {
      const v = [26, 0, lerp(250, 560, u)];
      return { kind: 'truck', v, head: 0, P: aim([-38, 92 + 2 * sin(t * 30), v[2] - 190], [30, 44, v[2] + 240]) };
    }
    if (j === 1) {
      const v = [1626, 0, lerp(1880, 2030, u)];
      return { kind: 'foam', v, head: 0, P: aim([1716, 120, v[2] - 210], [1600, 70, 2150]) };
    }
    if (j === 2) {
      const v = [lerp(1380, 1560, u), 380, lerp(2420, 2560, u)];
      return { kind: 'heli', v, head: 0.78, P: aim([v[0] - 120, 470, v[2] - 150], [1760, 430, 2720]) };
    }
    if (j === 3) {
      const v = [lerp(940, 1230, u), 0, 3280];
      return { kind: 'patrol', v, head: PI / 2, P: aim([v[0] - 380, 780, 3020], [v[0] + 200, 30, 3330]) };
    }
    const v = [lerp(380, 600, u), 0, 1516];
    return { kind: 'ambulance', v, head: PI / 2, P: aim([v[0] + 150, 170, 1720], [v[0] - 40, 30, 1516]) };
  }
  // The city in Act 1 at time t: pins fall as the radar passes them, fires catch after the impact.
  function act1State(t, X, Y) {
    const pillars = sites.map((p, i) => ({ p, state: 0, a: rise(t, landAt(i) - 1, landAt(i) - 0.9), fall: phase(t, landAt(i) - 0.9, landAt(i)), since: t - landAt(i), H: 1600 }));
    const blazeA = blazes.map(z => z.site !== undefined ? rise(t, landAt(z.site), landAt(z.site) + 1.2) : rise(t, IMPACT + 1 + noise(z.seed) * 6, IMPACT + 2.4 + noise(z.seed) * 6) * 0.85);
    return { t, X, Y, lit: rise(t, 2.6, 7.5) * (1 - 0.3 * rise(t, IMPACT, IMPACT + 1)), map: 1 - rise(t, 3.2, 8), storm: rise(t, IMPACT, 16), blazeA, crater: rise(t, IMPACT, IMPACT + 0.4), pillars };
  }
  // The dispatch radar on the city: a wedge sweeping round the centre and rings on the ground.
  function radar(c, P, th, on, t) {
    if (on <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= on;
    for (let j = 0; j < 12; j++) {
      const a0 = th - (j + 1) * 0.05, a1 = th - j * 0.05, R = 2700;
      face(c, P, [[G[0], 3, G[2]], [G[0] + R * cos(a0), 3, G[2] + R * sin(a0)], [G[0] + R * cos(a1), 3, G[2] + R * sin(a1)]], rgba(ice, 0.12 * (1 - j / 12)));
    }
    seg(c, P, [G[0], 4, G[2]], [G[0] + 2700 * cos(th), 4, G[2] + 2700 * sin(th)], rgba(white, 0.8), 2.5);
    for (let r = 600; r <= 2400; r += 600) ringOn(c, P, G[0], G[2], r, rgba(ice, 0.3), 1.5, 3, 60);
    const echo = frac(t * 0.5);
    ringOn(c, P, G[0], G[2], 2700 * echo, rgba(ice, 0.5 * (1 - echo)), 3, 3, 60);
    c.restore();
  }
  function radarRings(c, dome, t, on) {
    if (on <= 0) return;
    for (let j = 0; j < 3; j++) { const q = frac(t * 0.6 + j / 3); ring(c, ...dome, 30 + q * 260, rgba(ice, on * (1 - q)), 3); }
    glow(c, ...dome, 70, ice, on * (0.6 + 0.4 * sin(t * 8)));
  }
  // The beacon wakes: its red beam turns faster and faster and sweeps the smoke over the city.
  function beacon(c, dome, X, Y, t) {
    const on = rise(t, 42.4, 43.2) * (1 - rise(t, 46.6, 47.6)), spin = 1.4 * ramp(t, 42.4, 45.4) + PI / 2;
    if (on <= 0) return;
    const L = 2.6 * max(X, Y);
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const d of [0, PI]) {
      const a = spin + d, tip = polar(...dome, a, L);
      poly(c, [dome, polar(...dome, a - 0.09, L), polar(...dome, a + 0.09, L)], fade(c, ...dome, ...tip, rgba(siren, 0.7 * on), rgba(siren, 0.25 * on), rgba(siren, 0)));
      poly(c, [dome, polar(...dome, a - 0.025, L), polar(...dome, a + 0.025, L)], fade(c, ...dome, ...tip, rgba(white, 0.6 * on), rgba(siren, 0)));
    }
    for (let i = 0; i < 120; i++) {
      const p = [(noise(i + 800) * 2 - 1) * X + 30 * sin(t * 0.3 + i), (noise(i + 801) * 1.6 - 0.6) * Y], a = atan2(p[1] - dome[1], p[0] - dome[0]);
      const hit = max(0, 1 - min(abs(wrap(a - spin)), abs(wrap(a - spin - PI))) / 0.14);
      if (hit > 0) disc(c, p[0], p[1], 20 + 40 * noise(i + 802), rgba(siren, 0.22 * hit * on));
    }
    glow(c, ...dome, 130, siren, on * (0.7 + 0.3 * sin(t * 18)));
    c.restore();
  }
  function foamArc(c, P, from, to, t) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 70; i++) {
      const q = frac(noise(i + 900) + t * 1.4), p = mix3(from, [to[0], 10, to[2]], q);
      p[1] += 160 * sin(q * PI); p[0] += (noise(i + 901) - 0.5) * 30 * q; p[2] += (noise(i + 902) - 0.5) * 30 * q;
      const s = P.proj(p);
      if (s) disc(c, s[0], s[1], clamp(F / s[2] * (4 + 8 * q), 0.8, 14), rgba(tint('#ffffff', blue, 0.3), 0.7 * (1 - q * 0.6)));
    }
    c.restore();
  }
  // The whirlwind: debris spiralling up a funnel of dust over the plaza.
  function whirl(c, P, at, t, a) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a;
    for (let j = 0; j < 14; j++) {
      const y = j * 46, r = 24 + j * 9, run = [];
      for (let q = 0; q <= 16; q++) {
        const s = P.proj([at[0] + r * cos(q / 16 * tau + t * 4 - j * 0.3) + sin(t + j * 0.4) * j * 3, y, at[2] + r * sin(q / 16 * tau + t * 4 - j * 0.3)]);
        if (s) run.push(s);
      }
      if (run.length > 1) line(c, run, rgba('#b8a8d8', 0.18 + 0.02 * j), 2 + j * 0.3);
    }
    for (let i = 0; i < 60; i++) {
      const q = frac(noise(i + 950) + t * 0.25), an = t * 4 + i * 2.4, r = 30 + q * 130, s = P.proj([at[0] + r * cos(an), q * 640, at[2] + r * sin(an)]);
      if (s) { pose(c, s[0], s[1], max(0.3, F / s[2] * 2.2), an); box(c, -3, -2, 6, 4, '#4a4458'); c.restore(); }
    }
    c.restore();
  }
  function flood(c, P, at, t, a) {
    if (a <= 0) return;
    const pts = [];
    for (let j = 0; j < 24; j++) { const an = j / 24 * tau, r = 230 + 30 * sin(t * 2 + j); pts.push([at[0] + r * cos(an), 6 + 6 * sin(t * 2.4 + j), at[2] + r * sin(an) * 0.8]); }
    c.save(); c.globalAlpha *= a;
    face(c, P, pts, q => vfade(c, q, '#0c1c3e', '#1d3a72', '#4f7fc0'), rgba('#cfe6ff', 0.35), 2);
    for (let j = 0; j < 30; j++) { const s = P.proj([at[0] + (noise(j + 970) - 0.5) * 500, 8, at[2] + (noise(j + 971) - 0.5) * 400]); if (s) line(c, [s, [s[0] + F / s[2] * 20, s[1]]], rgba('#ffffff', 0.5 * (0.5 + 0.5 * sin(t * 4 + j))), 1.4); }
    c.restore();
  }
  // The tube under the streets to Bay Area 55, seen in cutaway: the burning skyline, the earth, five capsules.
  function tubeScene(b, c, X, Y, t) {
    const u = t - 33, sy = -Y * 0.42, A = [-X * 0.74, sy + 14], K = [-X * 0.58, Y * 0.8], B = [X * 0.5, Y * 0.28];
    const zoom = lerp(1.15, 1, rise(t, 33, 34.2)), cam = mix([-X * 0.2, 0], [X * 0.15, Y * 0.1], rise(t, 33.6, 36.8));
    for (const x of [b, c]) { x.save(); x.scale(zoom, zoom); x.translate(-cam[0] * 0.4, -cam[1] * 0.4); }
    box(b, -X * 1.5, -Y * 1.5, 3 * X, sy + Y * 1.5, fade(b, 0, -Y, 0, sy, '#0c0818', '#2a1020', '#5a1a18'));
    for (let i = 0, x = -X * 1.5; x < X * 1.5; i++) {
      const bw = 60 + noise(i + 400) * 90, bh = 80 + noise(i + 401) * 260;
      box(b, x, sy - bh, bw - 8, bh, fade(b, x, 0, x + bw, 0, '#05070e', '#0d1222', '#1a1428'));
      for (let r = 0; r < bh / 26 - 1; r++) if (noise(i * 31 + r) > 0.6) box(b, x + 8, sy - bh + 12 + r * 26, bw - 24, 8, rgba(noise(i + r) > 0.8 ? fire : lamp, 0.5));
      if (noise(i + 402) > 0.6) glow(b, x + bw / 2, sy - bh, 70, fire, 0.6 + 0.3 * sin(t * 8 + i));
      x += bw;
    }
    box(b, -X * 1.5, sy, 3 * X, 28, fade(b, 0, sy, 0, sy + 28, '#3a4458', '#1a2030', '#0b0f18'));
    box(b, -X * 1.5, sy + 28, 3 * X, Y * 2, fade(b, 0, sy, 0, Y * 1.4, '#2e1c1e', '#1c1222', '#0a0912'));
    for (let j = 0; j < 7; j++) {
      const pts = [];
      for (let q = 0; q <= 24; q++) pts.push([-X * 1.5 + q * X * 3 / 24, sy + 80 + j * 110 + 18 * sin(q * 0.9 + j * 2)]);
      line(b, pts, rgba('#5a4040', 0.35), 3);
    }
    for (let i = 0; i < 90; i++) disc(b, (noise(i + 500) * 3 - 1.5) * X, sy + 50 + noise(i + 501) * Y * 1.4, 3 + noise(i + 502) * 9, rgba('#4a3638', 0.5));
    // Bay Area 55's mouth at the tube's end.
    pose(b, B[0] + 70, B[1] + 10, 1);
    path(b, 'M-150 120 V-40 Q-150 -130 0 -130 Q150 -130 150 -40 V120Z', fade(b, 0, -130, 0, 120, '#3a4a66', '#1a2234', '#0a0e18'), ice, 3);
    path(b, 'M-120 120 V-30 Q-120 -100 0 -100 Q120 -100 120 -30 V120Z', fade(b, 0, -100, 0, 120, '#0c1a2c', '#122a44', '#06101c'));
    for (let j = 0; j < 6; j++) glow(b, -100 + j * 40, -114, 16, sin(t * 6 + j) > 0 ? siren : ice, 0.9);
    label(b, 0, 160, 'BAY AREA 55', 30, ice);
    b.restore();
    const pts = [];
    for (let q = 0; q <= 48; q++) pts.push(curve(A, K, B, q / 48));
    line(b, pts, '#081220', 84); line(b, pts, rgba(ice, 0.2), 70); line(b, pts, rgba(ice, 0.1), 44);
    for (let q = 1; q < 48; q += 2) {
      const [x, y] = pts[q], [x2, y2] = pts[q + 1], a = atan2(y2 - y, x2 - x);
      line(b, [polar(x, y, a + PI / 2, 38), polar(x, y, a - PI / 2, 38)], rgba(ice, 0.35), 3);
    }
    const hi = pts.map((p, q) => { const o = pts[min(q + 1, 48)], n = pts[max(q - 1, 0)], a = atan2(o[1] - n[1], o[0] - n[0]); return polar(p[0], p[1], a - PI / 2, 24); });
    line(c, hi, rgba(white, 0.4), 4);
    for (let i = 0; i < 5; i++) {
      const q = rise(t, 33.3 + i * 0.24, 36.3 + i * 0.12), p = curve(A, K, B, q), p2 = curve(A, K, B, min(1, q + 0.01)), a = atan2(p2[1] - p[1], p2[0] - p[0]);
      if (q <= 0 || q >= 1) continue;
      const tail = [];
      for (let j = 0; j < 8; j++) tail.push(curve(A, K, B, max(0, q - 0.12 + j * 0.015)));
      ribbon(c, tail, 18, members[i], 1);
      glow(c, p[0], p[1], 90, members[i], 0.8);
      pose(c, p[0], p[1], 1.1, a);
      path(c, 'M-34 -15 H22 Q40 -15 40 0 Q40 15 22 15 H-34 Q-46 15 -46 0 Q-46 -15 -34 -15Z', fade(c, 0, -15, 0, 15, light(members[i], 0.5), members[i], deep(members[i], 0.5)), white, 1.5);
      path(c, 'M6 -10 H22 Q32 -10 32 0 Q32 10 22 10 H6Z', fade(c, 0, -10, 0, 10, '#9fe6f4', '#1c3a52', '#04121e'));
      line(c, [[-30, -9], [14, -9]], rgba(white, 0.6), 2);
      c.restore();
    }
    for (let i = 0; i < 40; i++) {
      const q = frac(noise(i + 600) + u * 0.9), p = [A[0] + (noise(i + 601) - 0.5) * 80, A[1] - 20 + q * 140];
      disc(c, p[0], p[1], 2 + 3 * noise(i + 602), rgba('#8a7a70', 1 - q));
    }
    for (const x of [b, c]) x.restore();
    if (u < 0.25) box(c, -X, -Y, 2 * X, 2 * Y, rgba(white, 0.6 * (1 - u / 0.25)));
  }
  // The braces: a close look at the band, then the five in a row; a light passes and suits them; their lights go to
  // the five marks on the key.
  function braceScene(b, c, X, Y, t, marks) {
    const u = t - 37;
    box(b, -X, -Y, 2 * X, 2 * Y, fade(b, 0, -Y, 0, Y, '#050a18', '#0b1630', '#060a14'));
    for (let j = 0; j < 9; j++) {
      const x = (j - 4) * X * 0.26;
      box(b, x - 18, -Y, 36, 2 * Y, fade(b, x - 18, 0, x + 18, 0, rgba(ice, 0), rgba(ice, 0.05 + 0.03 * sin(t * 2 + j)), rgba(ice, 0)));
    }
    glow(b, 0, -Y * 0.1, max(X, Y) * 0.9, '#1c3a6a', 0.6);
    const close = 1 - rise(t, 38.2, 39);
    if (close > 0) { c.save(); c.globalAlpha *= close; brace(c, 0, -Y * 0.1 - 40 * (1 - close), lerp(110, 170, rise(t, 37, 38.2)) * (0.6 + 0.4 * close), 0, t, 1); c.restore(); }
    const show = rise(t, 38.4, 39), gap = min(190, X * 0.38), feet = Y * 0.86, s = min(2.4, Y * 1.1 / 200, X * 0.0045);
    const sweep = lerp(-X - 160, X + 160, phase(t, 39.1, 40.4));
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * gap, suit = rise(sweep - x, -30, 70), arm = rise(t, 38.6 + i * 0.08, 39 + i * 0.08);
      c.save(); c.globalAlpha *= show;
      glow(b, x, feet - 120 * s, 110 * s, members[i], 0.25 * suit * show);
      ranger(c, x, feet, s, members[i], suit, t, arm);
      c.restore();
      const go = phase(t, 40.5 + i * 0.12, 41.4 + i * 0.12), from = [x + 28 * s, feet - 160 * s - 40 * s * arm];
      if (go > 0 && go < 1) {
        const head = mix(from, marks[i], go * go), tail = [];
        for (let j = 0; j < 7; j++) tail.push(mix(from, marks[i], max(0, go * go - 0.25 + j * 0.04)));
        ribbon(c, tail, 16, members[i], 1); glow(c, ...head, 60, members[i], 1);
      }
      if (go >= 1) glow(c, ...marks[i], 30, members[i], 0.9);
    }
    if (sweep > -X && sweep < X) {
      box(c, sweep - 60, -Y, 120, 2 * Y, fade(c, sweep - 60, 0, sweep + 60, 0, rgba(ice, 0), rgba(white, 0.4), rgba(ice, 0)));
      glow(c, sweep, feet - 120 * s, 200, ice, 0.5);
    }
    if (u < 0.25) box(c, -X, -Y, 2 * X, 2 * Y, rgba(white, 0.5 * (1 - u / 0.25)));
  }
  async function charge({ rotor }) {
    const { X, Y, k, place, vector, shoot } = theatre(), rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('gogofive', 'after'), -120, -106, 240, 545);
    const home = [0, -Y * 0.6], KZ = 0.46;
    await shoot(49000, (b, c, t) => {
      const enter = rise(t, 0, 2.6), z = lerp(rect.width / 240 / k, KZ, enter);
      const [x, y] = mix(start, [home[0], home[1] + 8 * sin(t * 1.3)], enter);
      const dome = [x, y - 4 * z], marks = [0, 1, 2, 3, 4].map(i => [x + z * (i - 2) * 22, y + z * 74]);
      const job = t >= 24 && t < 33 ? min(4, floor((t - 24) / 1.8)) : -1;
      let keyA = 1 - rise(t, 23.4, 23.9) + rise(t, 40.2, 40.6) - rise(t, 46.6, 47.8);
      if (t >= 33 && t < 40.2) keyA = 0;
      if (t >= 33 && t < 37) tubeScene(b, c, X, Y, t);
      else if (t >= 37 && t < 42.2) braceScene(b, c, X, Y, t, marks);
      else if (job >= 0) {
        const w = act1State(t, X, Y), u = (t - 24 - job * 1.8) / 1.8, sh = jobShot(job, u, t), site = sites[crew.indexOf(job)], P = sh.P;
        w.lit = 0.85; w.map = 0; w.storm = 1;
        w.items = [{ d: dd(P, sh.v), draw: () => rig(b, P, sh.kind, sh.v, sh.head, members[job], t) }];
        if (job === 1) w.items.push({ d: dd(P, site) - 20, draw: () => foamArc(b, P, [sh.v[0], 40, sh.v[2] + 40], site, t) });
        if (job === 3) w.items.push({ d: dd(P, site), draw: () => whirl(b, P, site, t, 1) });
        if (job === 4) w.items.push({ d: dd(P, site), draw: () => flood(b, P, site, t, 1) });
        world(b, c, P, w);
        if (job === 2) cone(c, P, [sh.v[0], sh.v[1] - 10, sh.v[2]], [1700, 300, 2700], 60, '#e8f4ff', 0.9);
        if (job === 0) cone(c, P, [sh.v[0] - 10, 30, sh.v[2] + 40], [-108, 120, 700], 40, ice, 0.4);
        box(c, -X + 24, Y - 110, 330, 62, rgba(ink, 0.75)); box(c, -X + 24, Y - 110, 8, 62, members[job]);
        label(c, -X + 190, Y - 68, JOBS[job], 28, members[job]);
        if (u < 0.12) box(c, -X, -Y, 2 * X, 2 * Y, rgba('#ffffff', 0.55 * (1 - u / 0.12)));
      } else {
        const w = act1State(t, X, Y);
        let pos = [800, 3700, 1750], look = [800, 0, 1750.5];
        for (const [a, bb, p, l] of SHOTS) { const q = rise(t, a, bb); pos = mix3(pos, p, q); look = mix3(look, l, q); }
        if (t < 33) pos = [pos[0] + 400 * sin(t * 0.07) * rise(t, 20, 23.8), pos[1], pos[2]];
        const mu = phase(t, 8.6, IMPACT), head = meteor(mu);
        look = mix3(look, head, 0.32 * gate(t, 8.2, 9.4, IMPACT, 12.4));
        const roll = -0.22 * gate(t, 8, 9.6, 11.6, 13.2);
        const quake = 16 * gate(t, IMPACT, IMPACT + 0.1, 12.6, 15.5) + 4 * gate(t, 17, 18, 22, 24);
        pos = [pos[0] + (noise(floor(t * 40)) - 0.5) * quake, pos[1] + (noise(floor(t * 40) + 9) - 0.5) * quake, pos[2]];
        const P = aim(pos, look, roll);
        bank([b, c], roll);
        w.family = rise(t, 13, 15.5); w.sink = rise(t, 44.6, 47.5);
        w.faces = rise(t, 13.6, 15.6) * (1 - rise(t, 44.6, 46.6)); w.faceSize = lerp(1, 0.4, rise(t, 44.6, 46.6));
        if (t > 16 && t < 24) {
          const th = SWEEP0 + (t - RADAR) / SWEEP * tau, on = rise(t, 16, 16.8) * (1 - rise(t, 23, 24));
          w.items = [{ d: 1e6, draw: () => radar(b, P, th, on, t) }];
        }
        world(b, c, P, w);
        if (mu > 0 && mu < 1) {
          const tail = [];
          for (let j = 0; j < 9; j++) { const s = P.proj(meteor(max(0, mu - 0.16 + j * 0.02))); if (s) tail.push([s[0], s[1]]); }
          const s = P.proj(head);
          if (tail.length > 1) ribbon(c, tail, s ? max(8, F / s[2] * 90) : 20, fire, 1);
          if (s) { glow(c, s[0], s[1], max(40, F / s[2] * 400), ember, 1); disc(c, s[0], s[1], max(4, F / s[2] * 30), white); }
        }
        const dust = phase(t, IMPACT + 0.05, 15.6);
        if (dust > 0 && dust < 1) for (let j = 0; j < 40; j++) {
          const a = j / 40 * tau + noise(j) * 0.3, r = 2500 * (1 - Math.pow(1 - dust, 2.2)) * (0.85 + 0.2 * noise(j + 1));
          const p = P.proj([crater[0] + cos(a) * r, 240 + 90 * noise(j + 2) + 140 * dust, crater[2] + sin(a) * r]);
          if (!p) continue;
          const rr = F / p[2] * (110 + 160 * dust);
          disc(c, p[0], p[1], rr, fade(c, p[0], p[1] - rr, p[0], p[1] + rr, rgba('#e2c4a0', 0.5 * (1 - dust)), rgba('#7a5a4a', 0.45 * (1 - dust)), rgba('#3a2420', 0.3 * (1 - dust))));
        }
        unbank([b, c]);
        if (t > 42.2) beacon(c, dome, X, Y, t);
        if (t > 16 && t < 24) radarRings(c, dome, t, rise(t, 16, 16.8) * (1 - rise(t, 23, 24)));
        const flash = gate(t, IMPACT, IMPACT + 0.05, IMPACT + 0.2, IMPACT + 1.2);
        if (flash) box(c, -X, -Y, 2 * X, 2 * Y, rgba('#fff4dc', 0.9 * flash));
        if (t > 42.2 && t < 42.5) box(c, -X, -Y, 2 * X, 2 * Y, rgba('#ffffff', 0.5 * (1 - (t - 42.2) / 0.3)));
      }
      if (t > 46.6) box(c, -X, -Y, 2 * X, 2 * Y, rgba(night, rise(t, 46.6, 48.9)));
      place(key, x, y, z, 0, clamp(keyA, 0, 1));
    }).finished;
    if (rotor.isConnected && !reduced()) {
      const veil = pageLayer();
      svgEl('rect', { width: '100%', height: '100%', fill: night }, veil);
      veil.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 900 }).finished.then(() => veil.remove(), () => veil.remove());
    }
  }

  // ---- Act 2: The Run. The knee caps fly the burning streets, faster and faster: the avenue, the river, the magma
  // streets, under the leaning tower, and out on a cable. Every site they pass is rescued and turns ice blue. ----
  const ROUTE = (() => {
    let pts = [[0, -500], [0, 1560], [0, 1680], [120, 1680], [1480, 1680], [1600, 1680], [1600, 1800], [1600, 4200]];
    for (let it = 0; it < 4; it++) {
      const out = [pts[0]];
      for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; out.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]], [0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]); }
      out.push(pts[pts.length - 1]); pts = out;
    }
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { pts, len, total: len[len.length - 1] };
  })();
  function along(s) {
    const { pts, len, total } = ROUTE;
    s = clamp(s, 0, total - 1);
    let lo = 0, hi = len.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (len[m] <= s) lo = m; else hi = m; }
    const a = pts[lo], b = pts[hi], u = (s - len[lo]) / (len[hi] - len[lo] || 1), L = hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), (b[0] - a[0]) / L, (b[1] - a[1]) / L];
  }
  const nearestS = (x, z) => { let best = 0, d = 1e9; for (let s = 0; s < ROUTE.total; s += 20) { const p = along(s), e = hypot(p[0] - x, p[1] - z); if (e < d) { d = e; best = s; } } return best; };
  const siteS = sites.map(p => nearestS(p[0], p[2]));
  const travel = t => 100 * t + 85 * ramp(t, 3, 14) - 150 * ramp(t, 33, 37);
  const onAvenue = s => s < 1900 || s > 3900 ? 1 : 0;
  const weave = s => onAvenue(s) * 36 * sin(s / 230);
  const SCORE2 = 44;
  // People waiting at lit windows along the route; each is saved as the caps pass.
  const saves = [[-104, 150, 420], [104, 230, 980], [-104, 90, 1330], [1496, 160, 2380], [1704, 250, 3060], [1496, 120, 3500]].map(p => ({ p, s: nearestS(p[0], p[2]) }));
  const HITS = [2.5, 4.6, 6.6, 8.9, 11.2, 13.2, 15.5, 17.6, 19.8, 21.9, 24.2, 26.1, 28.1, 30.3, 32.2, 34.6];
  const CROSS = [2000, 2290, 2540];
  const ANCHORS = [[1512, 0, 2620], [1530, 0, 2700], [1512, 0, 2790], [1450, 230, 2560], [1450, 230, 2860]];
  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y, place, shoot } = sc, caps = capPair(sc);
    for (const p of pieces) p.style.visibility = 'hidden';
    const strikes = HITS.map((h, i) => {
      const [x, z, tx, tz] = along(travel(h) + 330 + 80 * noise(i + 10)), d = (noise(i + 11) > 0.5 ? 1 : -1) * (40 + 70 * noise(i + 12));
      return { h, p: [x - tz * d, 0, z + tx * d], seed: i * 31 };
    });
    const job = shoot(duration, (b, c, ts) => {
      const t = ts * SCORE2 * 1000 / duration, s = travel(t), lift = rise(t, 33.2, 39.5);
      const [x, z, tx, tz] = along(s), wv = weave(s), river = gate(s, 2100, 2350, 3500, 3750);
      const alt = lerp(64, 130, river) + 12 * sin(s * 0.005);
      const ahead = along(s + 320), wv2 = weave(s + 320);
      let pos = [x - tz * wv, alt, z + tx * wv], look = [ahead[0] - ahead[3] * wv2, alt - 20 + 60 * river, ahead[1] + ahead[2] * wv2];
      let roll = clamp(-wrap(atan2(ahead[2], ahead[3]) - atan2(tx, tz)) * 1.5 - 0.09 * cos(s / 230) * onAvenue(s), -0.45, 0.45);
      // The caps, side by side ahead of the camera; they fork over the river and jump the cracks in the magma streets.
      const cs = s + 175, [cxw, czw, ctx, ctz] = along(cs), cw = weave(cs), fork = gate(cs, 2250, 2550, 3250, 3600);
      const capW = [0, 1].map(j => {
        const lat = (j ? -24 : 24) + cw + (j ? -8 : 230) * fork;
        let y = alt - 12 + 6 * sin(t * 3 + j * 2);
        y = j ? lerp(y, 14, fork) : y + 300 * fork;
        if (abs(cxw - 1600) < 120) for (const g of CROSS) y += 80 * sin(PI * clamp((czw - g + 70) / 140, 0, 1));
        return [cxw - ctz * lat, y, czw + ctx * lat];
      });
      // Lifted out: a helicopter's cable winches the caps up and the city falls away below.
      const heli = [cxw, alt + 520 + 30 * sin(t), czw + 60], hook = rise(t, 34, 35.2);
      if (lift > 0 || hook > 0) {
        const up = 900 * rise(t, 35.2, 41);
        capW.forEach((p, j) => { p[0] = lerp(p[0], heli[0] + (j ? -16 : 16), hook); p[2] = lerp(p[2], heli[2], hook); p[1] = lerp(p[1], heli[1] - 300, hook) + up * hook; });
        heli[1] += up;
        const mid = mix3(capW[0], capW[1], 0.5);
        pos = mix3(pos, [mid[0] - 900, 1400 + up * 0.5, mid[2] - 1500], lift);
        look = mix3(look, mix3(mid, [900, 0, 2300], rise(t, 37, 41.5)), lift);
        roll *= 1 - lift;
      }
      const P = aim(pos, look, roll);
      const siteState = sites.map((p, i) => rise(s, siteS[i] - 60, siteS[i] + 80));
      const blazeA = blazes.map(zb => (0.92 + 0.08 * sin(t * 7 + zb.seed)) * (zb.site !== undefined ? 1 - 0.75 * siteState[zb.site] : 1) * (1 - 0.5 * rise(t, 38, 43)));
      const w = { t, X, Y, lit: 0.85, storm: 1, blazeA, crater: 1, faces: 0.5 * (1 - rise(t, 30, 36)), faceSize: 0.8, embers: 340,
        tilt: 0.46 * rise(t, 25.8, 27.2) * (1 - 0.1 * rise(t, 31, 34)),
        pillars: sites.map((p, i) => ({ p, state: siteState[i], a: 1, fall: 1, since: 9, H: 1600 })), items: [] };
      // Demon strikes: violet bolts that leave scorch marks with eyes in them.
      for (const k of strikes) {
        const u = t - k.h;
        if (u >= 0 && u <= 6) w.items.push({ d: dd(P, k.p) - 50, draw: () => scorch(b, P, k, u) });
      }
      for (const sv of saves) { const d = dist(P, sv.p); if (d > 0) w.items.push({ d: d - 10, draw: () => rescue(b, P, sv, s, t) }); }
      if (s > 3500 && s < 5200) w.items.push({ d: dd(P, [1600, 0, czw + 200]), draw: () => magmaStreets(b, P, czw, t) });
      w.items.push({ d: dd(P, sites[1]), draw: () => flood(b, P, sites[1], t, 1 - 0.7 * siteState[1]) });
      w.items.push({ d: dd(P, sites[4]), draw: () => whirl(b, P, sites[4], t, 1 - siteState[4]) });
      if (lift > 0) w.items.push({ d: dd(P, heli), draw: () => rig(b, P, 'heli', heli, 0.3, green, t) });
      bank([b, c], roll);
      world(b, c, P, w);
      // Searchlights cutting through the smoke.
      const sl = gate(t, 5, 6.5, 33, 36);
      for (let j = 0; j < 3; j++) {
        const [hx, hz] = along(s + 700 + j * 260), src = [hx + 360 * cos(t * 0.4 + j * 2.1), 560 + 60 * j, hz + 300 * sin(t * 0.4 + j * 2.1)];
        cone(c, P, src, [hx + 240 * sin(t * 0.9 + j), 0, hz + 240 * cos(t * 0.7 + j * 1.3)], 70, '#e8f4ff', 0.8 * sl);
      }
      // The five hold the leaning tower with their beams while the caps pass under.
      const hold = gate(t, 26.6, 27.2, 30.6, 32.2);
      if (hold > 0 && towerB.xf) for (let i = 0; i < 5; i++) {
        const from = ANCHORS[i], to = towerB.xf([towerB.x0 + 4, 560 - i * 40, 2690 + (i - 2) * 18]);
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= hold;
        seg(c, P, from, to, rgba(members[i], 0.35), 22); seg(c, P, from, to, rgba(members[i], 0.8), 7); seg(c, P, from, to, rgba(white, 0.9), 2);
        for (const e of [from, to]) { const p = P.proj(e); if (p) glow(c, p[0], p[1], F / p[2] * 70, members[i], 0.9); }
        c.restore();
      }
      for (const k of strikes) {
        const u = t - k.h;
        if (u < 0 || u > 0.45) continue;
        const p = P.proj(k.p);
        if (p) zap(c, p[0] + 260 * (noise(k.seed) - 0.5), -Y * 1.3, p[0], p[1], k.seed, 1 - u / 0.45, '#b98cff');
      }
      if (hook > 0) {
        const hp = P.proj(heli);
        for (const cp of capW) { const q = P.proj(cp); if (hp && q) line(c, [hp, q], rgba('#c8ccd6', 0.8 * hook), 1.5); }
      }
      // Speed lines from the vanishing point.
      const vp = P.proj(look), speed = 0.5 + 0.5 * rise(t, 3, 14);
      if (vp && lift < 1) for (let i = 0; i < 70; i++) {
        const a = noise(i + 1200) * tau, r0 = frac(noise(i + 1201) + t * speed * (0.6 + 0.6 * noise(i + 1202))) * max(X, Y) * 1.3;
        line(c, [polar(vp[0], vp[1], a, r0), polar(vp[0], vp[1], a, r0 * 1.18 + 20)], rgba(tint(ember, white, noise(i)), 0.35 * (r0 / max(X, Y)) * (1 - lift)), 1.5);
      }
      unbank([b, c]);
      capW.forEach((cp, j) => {
        const q = P.proj(cp);
        if (!q) { place(caps[j], 0, 0, 1, 0, 0); return; }
        const sp = rot([q[0], q[1]], roll);
        place(caps[j], sp[0], sp[1], min(4, F / q[2] * 0.75), roll + 0.08 * sin(t * 4 + j) - 0.25 * (j ? 1 : -1) * gate(cs, 2250, 2400, 3300, 3550));
      });
      // Ash falling across the frame.
      for (let i = 0; i < 140; i++) {
        const q = frac(noise(i + 1300) + t * (0.2 + 0.2 * noise(i + 1301))), px = (noise(i + 1302) * 2.4 - 1.2) * X - q * 200, py = -Y + q * 2 * Y;
        line(c, [[px, py], [px - 4, py + 9]], rgba('#c8b8b0', 0.3 * (1 - lift)), 1.2);
      }
      if (t < 1.3) box(c, -X, -Y, 2 * X, 2 * Y, rgba(night, 1 - rise(t, 0, 1.3)));
      if (t > 41.8) box(c, -X, -Y, 2 * X, 2 * Y, rgba('#08111f', rise(t, 41.8, 44)));
    }, () => { for (const p of pieces) p.style.visibility = ''; });
    return job.stop;
  }
  function scorch(c, P, k, u) {
    const pts = [], r = 70 * rise(u, 0, 0.3);
    if (r <= 0) return;
    for (let j = 0; j < 18; j++) pts.push([k.p[0] + r * cos(j / 18 * tau) * (0.8 + 0.3 * noise(j + k.seed)), 2, k.p[2] + r * sin(j / 18 * tau)]);
    c.save(); c.globalAlpha *= 1 - rise(u, 4.5, 6);
    face(c, P, pts, '#0b0608', rgba(hex, 0.8), 3);
    const s = P.proj([k.p[0], 6, k.p[2]]);
    if (s) {
      glow(c, s[0], s[1], F / s[2] * 220, hex, 0.6 * (1 - rise(u, 0.3, 2)) + 0.2);
      eyes(c, s[0], s[1] - F / s[2] * 6, min(26, F / s[2] * 16), rise(u, 0.5, 1.2));
    }
    c.restore();
  }
  function rescue(c, P, sv, s, t) {
    const p = P.proj(sv.p);
    if (!p) return;
    const kk = F / p[2], saved = rise(s, sv.s - 40, sv.s + 20), u = phase(s, sv.s - 40, sv.s + 160);
    box(c, p[0] - 16 * kk, p[1] - 22 * kk, 32 * kk, 40 * kk, rgba(tint(fire, ice, saved), 0.85));
    if (saved < 1) {
      c.save(); c.globalAlpha *= 1 - saved;
      disc(c, p[0], p[1] - 10 * kk, 5 * kk, ink);
      poly(c, [[p[0] - 7 * kk, p[1] + 18 * kk], [p[0] - 5 * kk, p[1] - 4 * kk], [p[0] + 5 * kk, p[1] - 4 * kk], [p[0] + 7 * kk, p[1] + 18 * kk]], ink);
      line(c, [[p[0] + 5 * kk, p[1] - 2 * kk], [p[0] + 13 * kk, p[1] - 14 * kk + 5 * kk * sin(t * 9)]], ink, 3 * kk);
      c.restore();
    }
    if (u > 0 && u < 1) { ring(c, p[0], p[1], kk * (20 + 120 * u), rgba(ice, 1 - u), 4 * kk * (1 - u) + 0.5); glow(c, p[0], p[1], kk * 140, ice, 1 - u); }
  }
  // The magma streets: a crack racing ahead along the avenue, cross cracks with lava geysers, and claws reaching out.
  function magmaStreets(c, P, capZ, t) {
    const front = clamp(capZ + 280 + 60 * sin(t * 2), 1850, 2950), main = [];
    for (let z = 1850; z <= front; z += 28) main.push([1600 + 55 * sin(z * 0.018) + 22 * (noise(z) - 0.5), 2, z]);
    // Each crack in three passes (dark rim, magma, hot core), so the segments join into one line.
    const crack = (pts, w) => {
      const segs = [];
      for (let i = 1; i < pts.length; i++) { const a = P.proj(pts[i - 1]), b = P.proj(pts[i]); if (a && b) segs.push([a, b, min(2.2, F / a[2])]); }
      for (const [col, k] of [['#1a0604', 2.2], [magma, 1], ['#ffe08a', 0.3]]) for (const [a, b, kk] of segs) line(c, [a, b], col, w * k * kk);
    };
    crack(main, 9);
    for (const g of CROSS) if (front > g) {
      const open = rise(front, g, g + 120), pts = [];
      for (let x = 1500; x <= 1700; x += 20) pts.push([x, 2, g + 14 * sin(x * 0.07)]);
      crack(pts, 12 * open);
      const s = P.proj([1600, 4, g]);
      if (s) glow(c, s[0], s[1], F / s[2] * 260 * open, magma, 0.8);
      for (let i = 0; i < 40; i++) {
        const q = frac(noise(i + g) + t * 0.9), vx = (noise(i + g + 1) - 0.5) * 120, vz = (noise(i + g + 2) - 0.5) * 60, v = 420 + 260 * noise(i + g + 3);
        const p = P.proj([1600 + (noise(i + g + 4) - 0.5) * 180 + vx * q, v * q - 380 * q * q, g + vz * q]);
        if (p) disc(c, p[0], p[1], clamp(F / p[2] * 9 * (1 - q * 0.5), 0.8, 9), rgba(q < 0.6 ? ember : magma, open * (1 - q * 0.7)));
      }
    }
    for (let i = 0; i < main.length; i += 5) {
      const up = 0.5 + 0.5 * sin(t * 2.4 + i), s = P.proj(main[i]);
      if (!s || up < 0.15) continue;
      pose(c, s[0], s[1], F / s[2] * 50 * up, 0.3 * sin(t + i));
      for (const d of [-0.5, 0, 0.5]) path(c, `M${d - 0.08} 0 Q${d - 0.18} -0.7 ${d + 0.18} -1.05 Q${d + 0.02} -0.62 ${d + 0.1} 0Z`, fade(c, 0, 0, 0, -1, magma, '#2a0c10', '#120608'));
      c.restore();
    }
  }

  // ---- Act 3: Bay Area 55. The hangar in the same camera: a model of the city on its floor and the map high on its
  // far wall. The volcano rises outside, the demons cut the power and their sigil forms over the last red pin. The
  // five crank the power back, strap the caps on and raise a rainbow with their hoses; the beacon burns the sigil off,
  // the last pin turns ice blue and dawn comes up. ----
  const HW = 1700, HD = 2600, HH = 3500;
  const wallAt = (x, z) => [(x - 800) * 0.5, 1980 + z * 0.32, HD - 4];
  const model = city.filter(b => b.cx > -700 && b.cx < 2500 && b.cz > 100 && b.cz < 3800 && noise(b.seed + 77) > 0.5).map(b => {
    const m = 0.14, ox = -980, oz = 820, oy = 230, cx = 800, cz = 1950;
    return { x0: ox + (b.x0 - cx) * m, x1: ox + (b.x1 - cx) * m, z0: oz + (b.z0 - cz) * m, z1: oz + (b.z1 - cz) * m, y0: oy, y1: oy + b.h * m, plain: true, cx: ox + (b.cx - cx) * m, cz: oz + (b.cz - cz) * m };
  });
  const toModel = p => [-980 + (p[0] - 800) * 0.14, 230, 820 + (p[2] - 1950) * 0.14];
  function hangar(b, c, P, t, st) {
    const pw = st.power, dawn = st.dawn;
    const wallPal = q => vfade(b, q, tint('#05080f', '#1a1410', dawn), tint('#101a2c', '#2a2430', dawn * 0.5), tint('#1a2a46', '#3a3a50', dawn * 0.5));
    face(b, P, [[-HW, HH, -HD], [HW, HH, -HD], [HW, HH, HD], [-HW, HH, HD]], '#070b14');
    face(b, P, [[-HW, 0, HD], [HW, 0, HD], [HW, HH, HD], [-HW, HH, HD]], wallPal);
    for (const d of sides) face(b, P, [[d * HW, 0, -HD], [d * HW, 0, HD], [d * HW, HH, HD], [d * HW, HH, -HD]], wallPal);
    face(b, P, [[-HW, 0, -HD], [HW, 0, -HD], [HW, 0, HD], [-HW, 0, HD]], q => vfade(b, q, '#0a1120', '#111b30', '#18243c'));
    for (let j = -8; j <= 8; j++) seg(b, P, [j * 200, 1, -HD], [j * 200, 1, HD], rgba(ice, 0.08 + 0.06 * pw), 1);
    for (let j = -12; j <= 12; j++) seg(b, P, [-HW, 1, j * 210], [HW, 1, j * 210], rgba(ice, 0.08 + 0.06 * pw), 1);
    for (const r of [500, 900]) ringOn(b, P, 0, 0, r, rgba(ice, 0.18 * pw), 2, 1, 60);
    // Windows on the side walls: the magma rising outside, then cooling into steam, then dawn.
    for (const d of sides) for (const z0 of [-1700, -900, -100, 700, 1500]) {
      const pts = [[d * (HW - 2), 380, z0], [d * (HW - 2), 380, z0 + 560], [d * (HW - 2), 1240, z0 + 560], [d * (HW - 2), 1240, z0]], lv = st.magma;
      face(b, P, pts, q => vfade(b, q, tint(tint('#081020', magma, lv), '#ffb070', dawn), tint(tint('#0a1428', '#7a1a0c', lv * 0.8), '#ffd8a0', dawn), tint('#0c1630', '#8ab8e8', dawn)), '#2a3550', 6);
      const s = P.proj([d * (HW - 2), 700, z0 + 280]);
      if (s) glow(b, s[0], s[1], F / s[2] * 700, dawn > 0.3 ? '#ffc890' : magma, 0.35 * max(lv, dawn));
    }
    // The wall map: the city's avenues and river and its pins.
    face(b, P, [wallAt(-1300, 0), wallAt(2900, 0), wallAt(2900, 3900), wallAt(-1300, 3900)], q => vfade(b, q, '#05101e', '#0a1c30', '#0c2440'), rgba(ice, 0.8), 3);
    for (const [ax0, az0, ax1, az1, col, wd] of [[0, 0, 0, 3900, ice, 2], [1600, 0, 1600, 3900, ice, 2], [-1300, 1680, 2900, 1680, blue, 6]]) seg(b, P, wallAt(ax0, az0), wallAt(ax1, az1), rgba(col, 0.6), wd);
    for (let j = 0; j < 10; j++) seg(b, P, wallAt(-1300, 400 * j), wallAt(2900, 400 * j), rgba(ice, 0.12), 1);
    for (let j = 0; j < 11; j++) seg(b, P, wallAt(-1300 + 420 * j, 0), wallAt(-1300 + 420 * j, 3900), rgba(ice, 0.12), 1);
    const mp = P.proj(wallAt(800, 3900));
    if (mp) label(b, mp[0], mp[1] - F / mp[2] * 40, st.done > 0.5 ? 'RESCUE COMPLETE' : 'DISPATCH', F / mp[2] * 90, st.done > 0.5 ? ice : '#ff8a96');
    sites.forEach(sp => { const s = P.proj(wallAt(sp[0], sp[2])); if (s) pin(b, s[0], s[1], F / s[2] * 60, 1); });
    // Ribs on the walls and beams across the ceiling, the model table, the model city and its five little pillars.
    const items = [];
    for (const d of sides) for (let z = -2200; z <= 2400; z += 520) {
      const s = { x0: d > 0 ? HW - 60 : -HW, x1: d > 0 ? HW : -HW + 60, z0: z, z1: z + 70, y1: HH, plain: true };
      items.push({ d: dd(P, [d * HW, 800, z]), draw: () => solid(b, P, s, { pal: ['#05080f', '#18243a', '#3a5070'] }, 0) });
    }
    for (let z = -2200; z <= 2400; z += 520) {
      const s = { x0: -HW, x1: HW, z0: z, z1: z + 60, y0: HH - 90, y1: HH, plain: true };
      items.push({ d: dd(P, [0, HH, z]), draw: () => solid(b, P, s, { pal: ['#05080f', '#141e32', '#2a3a58'] }, 0) });
    }
    items.push({ d: dd(P, [-980, 100, 820]) + 300, draw: () => solid(b, P, { x0: -1260, x1: -700, z0: 520, z1: 1120, y1: 228, plain: true }, { pal: ['#0a0e18', '#1c2638', '#3a4a66'] }, 0) });
    for (const m of model) items.push({ d: dd(P, [m.cx, 260, m.cz]), draw: () => solid(b, P, m, { pal: cityPal(0.15 * st.magma) }, 0) });
    for (const sp of sites) {
      const mp2 = toModel(sp);
      items.push({ d: dd(P, mp2) - 20, draw: () => {
        const a = P.proj(mp2), top = P.proj([mp2[0], mp2[1] + 160, mp2[2]]);
        if (!a || !top) return;
        b.save(); b.globalCompositeOperation = 'lighter';
        line(b, [a, top], rgba(ice, 0.6), F / a[2] * 8); glow(b, a[0], a[1], F / a[2] * 40, ice, 0.8);
        b.restore();
      } });
    }
    items.sort((p, q) => q.d - p.d);
    for (const it of items) it.draw();
    // Ceiling lamps: out in the power cut, back a row at a time as the five crank it.
    for (let r = 0; r < 4; r++) for (let j = 0; j < 6; j++) {
      const on = clamp(pw * 4 - r, 0, 1), s = P.proj([-1250 + j * 500, HH - 100, -1500 + r * 1100]);
      if (!s) continue;
      disc(b, s[0], s[1], F / s[2] * 26, tint('#222833', '#fff4dc', on));
      if (on > 0) glow(c, s[0], s[1], F / s[2] * 260, '#e8f0ff', 0.35 * on);
    }
    // Shafts of light from the lamps over the bay, and dust turning in them.
    const shaft = clamp(pw * 4 - 2, 0, 1) * (1 - 0.6 * dawn);
    for (const lx of [-750, 750]) for (const lz of [-400, 700]) cone(b, P, [lx, HH - 110, lz], [lx * 0.6, 0, lz * 0.5], 420, '#cfe0ff', 0.55 * shaft);
    for (const [lo, hi, al] of [[0, 110, 0.25], [110, 190, 0.5]]) {
      b.beginPath();
      for (let i = lo; i < hi; i++) {
        const q = frac(noise(i + 2400) + t * 0.012 * (0.5 + noise(i + 2401))), p = [(noise(i + 2402) - 0.5) * 2600 + 60 * sin(t * 0.3 + i), 80 + q * 2600, (noise(i + 2403) - 0.4) * 2800];
        const sp = P.proj(p);
        if (!sp) continue;
        const r = clamp(F / sp[2] * 5, 0.6, 3.5);
        b.moveTo(sp[0] + r, sp[1]); b.arc(sp[0], sp[1], r, 0, tau);
      }
      b.fillStyle = rgba(tint('#cfe0ff', '#ffc890', max(st.magma * 0.6, dawn)), al * (0.35 + 0.65 * pw)); b.fill();
    }
  }
  async function land({ robot }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc;
    const frame = vector(root.SentaiRobot.render(19), -200, -223, 400, 560), caps = capPair(sc);
    const key = vector(root.SentaiKeys.renderKey('gogofive', 'after'), -120, -106, 240, 545);
    const keyAt = [-min(X - 130, 330), -Y + 150], fx = clamp(X / 760, 0.55, 1);
    const crewAt = [[-900, -260], [-560, -520], [560, -520], [900, -260], [1220, 120]].map(([cx, cz]) => [cx * fx, cz]);
    await shoot(48000, (b, c, t) => {
      const fadeOut = rise(t, 41.5, 48), show = 1 - fadeOut;
      b.globalAlpha = c.globalAlpha = show;
      const push = rise(t, 0, 9), quake = 10 * gate(t, 3, 5, 10.6, 11.4) + 14 * gate(t, 11.2, 11.3, 11.6, 12.4);
      const camPos = [lerp(-320, 0, push) + 60 * sin(t * 0.12) * push + (noise(floor(t * 40)) - 0.5) * quake, lerp(1080, 808, push) + (noise(floor(t * 40) + 3) - 0.5) * quake, lerp(-2400, -1500, push)];
      const P = aim(camPos, [camPos[0] * 0.5, lerp(880, 808, push), 1200]);
      const steps = floor(phase(t, 14.6, 20.2) * 8) / 8;
      const st = { power: t < 11.2 ? 1 : steps, magma: rise(t, 2, 10) * (1 - 0.8 * rise(t, 27, 33)), dawn: rise(t, 36.4, 41), done: rise(t, 36.3, 36.4) };
      hangar(b, c, P, t, st);
      // The robot frame stands where its feet meet the floor in this camera; then the camera eases to the real bay.
      const A = P.proj([0, 722, 0]), z0 = A ? F * (1200 / 560) / A[2] : 1;
      const z = lerp(z0, m.a / k, fadeOut), x = lerp(A ? A[0] : 0, (m.e + 200 * m.a) / k - X, fadeOut), y = lerp(A ? A[1] : 40, (m.f + 223 * m.d) / k - Y, fadeOut);
      place(frame, x, y, z, 0, show);
      const knee = s => [x + s * 32 * z, y + 192 * z];
      // The demons' sigil forms over the last red pin (the crater) and burns away in the beacon's beam.
      const sg = P.proj(wallAt(crater[0], crater[2])), form = rise(t, 4, 10), burn = rise(t, 32.4, 35.4);
      if (sg) {
        const r = F / sg[2] * 230 * form;
        pin(b, sg[0], sg[1] + F / sg[2] * 40, F / sg[2] * 70, rise(t, 35, 35.8));
        sigil(b, sg[0], sg[1], r * (1 + 0.15 * burn), tint(eye, '#ffffff', burn), t * 0.2, form * (1 - burn));
        if (burn > 0 && burn < 1) for (let i = 0; i < 50; i++) {
          const a = noise(i + 1400) * tau, q = frac(noise(i + 1401) + t * 0.8);
          disc(b, ...polar(sg[0], sg[1], a, r * (0.6 + q)), 2 + 3 * (1 - q), rgba(ember, (1 - q) * (1 - burn)));
        }
        eyes(b, sg[0], sg[1] - F / sg[2] * 300, F / sg[2] * 60, form * (1 - rise(t, 31, 33)));
      }
      // The crank wheel on the right: the five haul it round to bring the power back.
      const wheel = P.proj([1150 * fx, 420, 900]), turn = ramp(t, 14.4, 15.6) * 3 - 3 * ramp(t, 20.2, 21);
      if (wheel) {
        const R = F / wheel[2] * 230;
        ring(b, wheel[0], wheel[1], R, '#3a4a66', 14 * F / wheel[2]); ring(b, wheel[0], wheel[1], R, rgba(ice, 0.5), 3);
        for (let j = 0; j < 6; j++) line(b, [wheel, polar(wheel[0], wheel[1], turn + j * tau / 6, R)], '#2a3550', 8 * F / wheel[2]);
        disc(b, wheel[0], wheel[1], R * 0.18, fade(b, wheel[0] - R * 0.18, 0, wheel[0] + R * 0.18, 0, '#1a2234', '#5a6a88', '#c8d4e8'));
      }
      // The five on the floor: they brace, haul the crank, then hose the bay into a rainbow.
      const crank = gate(t, 13.8, 14.4, 20.2, 20.8), hose = gate(t, 26.6, 27.6, 32.2, 33.4);
      crewAt.forEach(([cx, cz], i) => {
        const p = P.proj([cx, 0, cz]);
        if (!p) return;
        const s = F / p[2] * 400 / 200, col = members[i];
        glow(b, p[0], p[1] - 120 * s, 120 * s, col, st.power > 0.1 ? 0.35 : 0.18);
        ranger(c, p[0], p[1], s, col, 1, t, max(rise(t, 1, 2) * 0.4, crank, hose));
        const hand = [p[0] + 30 * s, p[1] - 200 * s];
        if (crank && wheel) line(c, [hand, polar(wheel[0], wheel[1], turn + i * tau / 5, F / wheel[2] * 230)], rgba(col, 0.9 * crank), 4);
        if (hose > 0) {
          const top = [lerp(-X * 0.2, X * 0.2, i / 4), y - 300 * z - 50 * i], end = [x + (i - 2) * 60 * z, y - 120 * z], pts = [];
          for (let q = 0; q <= 16; q++) pts.push(curve(hand, top, end, q / 16 * rise(t, 26.6, 27.8)));
          c.save(); c.globalCompositeOperation = 'lighter';
          line(c, pts, rgba(tint(col, '#ffffff', 0.3), 0.5 * hose), 10 * s); line(c, pts, rgba(white, 0.6 * hose), 2 * s);
          for (let j = 0; j < 24; j++) { const q = frac(noise(j + i * 50) + t * 1.3), d = curve(hand, top, end, q); disc(c, d[0] + (noise(j + 2) - 0.5) * 20, d[1] + (noise(j + 3) - 0.5) * 20, 2 + 2 * noise(j), rgba(white, 0.6 * hose * (1 - q * 0.5))); }
          c.restore();
        }
      });
      // The rainbow arch in the spray over the robot, and steam as the lava cools outside.
      const arch = gate(t, 27.6, 29, 32.6, 34.4);
      if (arch > 0) {
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= arch;
        ['#ff4a3d', '#ff9a3d', '#ffd23c', '#38e08c', '#3c9dff', '#7a6cff', '#ff6cae'].forEach((col, j) => {
          c.beginPath(); c.arc(x, y + 40 * z, (330 - j * 14) * z, PI * 1.08, PI * 1.92); c.strokeStyle = rgba(col, 0.32); c.lineWidth = 14 * z; c.stroke();
        });
        c.restore();
      }
      const steam = gate(t, 28, 30, 36, 39);
      if (steam > 0) for (const d of sides) for (let i = 0; i < 14; i++) {
        const q = frac(noise(i + 1500 + d) + t * 0.18), s = P.proj([d * (HW - 60), 800 + q * 900, -1400 + (i % 5) * 800]);
        if (!s) continue;
        glow(c, s[0] - d * q * 60, s[1], F / s[2] * (200 + 320 * q), '#dde6f2', 0.5 * steam * (1 - q));
      }
      // The caps arrive from either side, wait out the power cut, then go on the knees and the straps close.
      const fit = rise(t, 21, 24);
      for (const s of sides) {
        const j = s < 0 ? 0 : 1, kp = knee(s), hover = [kp[0] + s * 170 * z, kp[1] - 40 * z + 10 * sin(t * 2 + j)];
        let p = mix([s * (X + 200), kp[1] - 160], hover, rise(t, 0.5, 6));
        p = mix(p, kp, fit);
        place(caps[j], ...p, lerp(1.45, 1, fit) * z, (1 - fit) * 0.15 * s * sin(t * 1.6), show);
        const go = 23.6 + j * 0.5;
        strap(c, ...kp, z, rise(t, go, go + 1.8), s);
        const snap = gate(t, go + 1.8, go + 1.9, go + 2.1, go + 2.8);
        if (snap) { glow(c, kp[0] + 26 * s * z, kp[1], 80, '#ffffff', snap); ring(c, ...kp, 30 + 70 * phase(t, go + 1.8, go + 2.8), ice, 5 * snap); }
      }
      // The power cut: dark, a red emergency strobe, then light back a step at a time.
      const dark = (t > 11.2 ? 1 - steps : 0) * (t < 21 ? 1 : 0);
      if (dark > 0) {
        box(c, -X, -Y, 2 * X, 2 * Y, rgba('#02040a', 0.72 * dark + (noise(floor(t * 12)) > 0.85 ? 0.15 : 0)));
        box(c, -X, -Y, 2 * X, 2 * Y, rgba(siren, 0.1 * dark * (0.5 + 0.5 * sin(t * 5))));
      }
      // The beacon: red and fast until it locks onto the sigil, then calm and ice blue.
      const kOn = rise(t, 30, 31.4) * show, calm = rise(t, 35, 37), lock = rise(t, 31.8, 32.6);
      if (kOn > 0 && sg) {
        const kz = 0.42, dome = [keyAt[0], keyAt[1] - 4 * kz], target = atan2(sg[1] - dome[1], sg[0] - dome[0]);
        const spin = lerp(t * 4, target, lock), col = tint(siren, ice, calm), L = hypot(sg[0] - dome[0], sg[1] - dome[1]) * (lock > 0.5 ? 1 : 2.4);
        if (calm < 1) {
          c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= kOn * (1 - calm);
          const tip = polar(...dome, spin, L);
          poly(c, [dome, polar(...dome, spin - 0.06, L), polar(...dome, spin + 0.06, L)], fade(c, ...dome, ...tip, rgba(siren, 0.9), rgba(siren, 0.5), rgba('#ffffff', lock)));
          line(c, [dome, tip], rgba(white, 0.7 * lock), 3);
          if (lock > 0.5) glow(c, ...tip, 140, siren, lock);
          c.restore();
        }
        glow(c, ...dome, 90 + 60 * calm, col, kOn * (0.7 + 0.3 * sin(t * (12 - 10 * calm))));
        place(key, ...keyAt, kz, 0, kOn);
      } else place(key, ...keyAt, 0.42, 0, 0);
      const clear = rise(t, 36.4, 39.5);
      if (clear > 0 && clear < 1) ring(c, x, y, clear * 1.6 * max(X, Y), ice, 14 * (1 - clear));
      if (t < 2.5) box(c, -X, -Y, 2 * X, 2 * Y, rgba('#08111f', 1 - rise(t, 0, 2.5)));
    }).finished;
  }

  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight = { duration: 41000, wake: false, trail, land };
  themes.gogofive = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
