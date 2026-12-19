// Kyuranger (2017) — The Nine Lights. Premise only (checked against the first episode): in the far future the space
// empire Jark Matter has taken all 88 constellations; a resistance gathers the nine legendary saviours, each chosen by a
// Kyutama, an orb that holds a constellation. On a rocky planet three of them (bull, chameleon, swordfish) hold off the
// Indaver soldiers; a drifter who calls himself the luckiest man in the universe crash-lands among them, goes on to a
// second planet, fights a wolfman over an orb until the two respect each other, and they change by loading a Kyutama
// into the Seiza Blaster and spinning it. He rides a meteor into battle.
// Axel picked all five main images and all 30 act options: the dark sky (Jark Matter's web is cast over the stars from
// the masked ruler's place, the stars go grey under it, and every act relights some until the whole sky is lit in Act 3),
// the orb worlds (each Kyutama is a glass sphere with a small sky inside; Act 2 dives into one), the lucky streak (near
// misses that end in a lucky bounce, a light gag in all three acts), the two planets (real 3D ground with the kit's
// space camera) and the meteor (it carries the gauntlet stripes from the end of Act 1 and crash-lands to open Act 3).
// Part 38 in the log, the gauntlet stripes (a mirrored pair: stripePiece() crops part 38 into one pair of red stripes
// per forearm). The key has five marks for the five who have changed by the end of the first episode (wolf, bull, lion
// in the middle, chameleon, swordfish); all nine get their orbs round the key's ring.
// Bigger than a normal key for the nine-member cast (Axel: "Give it extra room"), but Gokaiger stays the peak.
// Built with the kit's figure rig (all members, soldiers, the drifter and the wolfman are rig bodies) and soft light
// (no flashes: cuts are a star iris that opens out of a point of light, big moments build light and hold it).
// Extra rangers are only hinted, with no colour or identity: a dim outline with no stars past the nine (Act 1), a shape
// on a far moon and a constellation with one empty place (Act 2), one star at the horizon that blinks once and stays
// dark (Act 3). Act 2 is set pieces, not a chase.
// Kept apart from Flashman (no crystals or star tunnel), Dekaranger (no galaxy map or fall to Earth), Gokaiger (no
// lead ship, scattering keys or treasure map), Goseiger (no tower or feathers) and Go-Busters (no countdown).
(function (root) {
  'use strict';
  const { themes, svgEl, pageLayer, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const K = root.SentaiKeyTurnKit.canvas;
  const { tau, phase, rise, gate, noise, mix, line, poly, disc, fade, glow, theatre, ring, label, ease, frac,
    rgba, light, deep, curve, puffs, space, rig, soft } = K;
  const { aim, face: sface, seg, vfade, paint, depthKey, farPoint, clipNear } = space;
  const { figure, track, idle, cycle, blend, face: faceTo, depthOf } = rig;
  const { bloom, aura, shafts, pool, wash, lightUp, swell, breathe, calm } = soft;
  const { sin, cos, PI, min, max, hypot, abs, floor, sqrt, acos, atan2 } = Math;
  const white = '#ffffff';

  // ---- The nine. g is the colour their light shows in (black's light is a cool grey). ----
  const TEAM = [
    { k: 'lion', c: '#d8352c', g: '#ff6a4a' },
    { k: 'scorpion', c: '#f07a22', g: '#ffa24a' },
    { k: 'wolf', c: '#2f6ad8', g: '#5a9aff' },
    { k: 'scales', c: '#cfa23a', g: '#ffd470' },
    { k: 'bull', c: '#2b2b34', g: '#b8bccc' },
    { k: 'serpent', c: '#c4c8d2', g: '#e8eeff' },
    { k: 'chameleon', c: '#2f9e55', g: '#5ee08a' },
    { k: 'eagle', c: '#e8609e', g: '#ff8ac0' },
    { k: 'swordfish', c: '#f0cf2e', g: '#fff06a' }
  ];
  const MARKS = [2, 4, 0, 6, 8];   // the five marks, left to right: wolf, bull, lion (middle), chameleon, swordfish
  const navy = '#1D2770', gold = '#F2C94C', goldH = '#fff0b8', ink = '#03040c', vio = '#4a1a6a', jm = '#b0283a', jmH = '#ff5a6a';
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const full = (c, X, Y, col) => { c.fillStyle = col; c.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6); };
  const add = (c, fn) => { c.save(); c.globalCompositeOperation = 'lighter'; fn(); c.restore(); };
  const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const norm = v => { const l = hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const addv = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const dirOf = (az, el) => [sin(az) * cos(el), sin(el), cos(az) * cos(el)];
  const sky = (P, d) => P.proj([P.pos[0] + d[0] * 1e5, P.pos[1] + d[1] * 1e5, P.pos[2] + d[2] * 1e5]);
  const angle = (a, b) => acos(clamp(dot3(a, b), -1, 1));
  const tone = (col, k) => k > 1 ? light(col, min(0.85, k - 1)) : deep(col, clamp((1 - k) * 0.85, 0, 0.95));

  // Every act's draw runs inside this: a frame that throws is skipped (and reported once) instead of stopping the act.
  // The extra restores only unwind the broken frame's saves; the canvas's pixel scale sits under the first save.
  function safe(name, draw) {
    let told = false;
    return (b, c, t) => {
      try { draw(b, c, t); } catch (e) {
        for (let i = 0; i < 48; i++) { b.restore(); c.restore(); }
        if (!told) { told = true; root.console?.warn?.('Kyuranger: skipped a frame in ' + name, e); }
      }
    };
  }

  // ---- Shots, with a star iris between them: the new shot opens out of a point of light (no white cut). ----
  // list: [[start, fn(b, c, t, S) -> result, iris origin [x, y] or null]]. During the iris both shots draw; the old one
  // draws its front plane into the back so the new one, clipped to the growing circle, covers it.
  function shots(b, c, t, S, list, W = 1.1) {
    let i = 0;
    while (i + 1 < list.length && t >= list[i + 1][0]) i++;
    const [t0, fn, from] = list[i], lt = t - t0;
    if (i > 0 && lt < W) {
      const prev = list[i - 1][1];
      b.save(); c.save(); prev(b, b, t, S); b.restore(); c.restore();
      const u = ease(phase(lt, 0, W)), o = from || [0, 0], r = 6 + u * hypot(S.X + abs(o[0]), S.Y + abs(o[1])) * 1.05;
      for (const ctx of [b, c]) { ctx.save(); ctx.beginPath(); ctx.arc(o[0], o[1], r, 0, tau); ctx.clip(); }
      const res = fn(b, c, t, S);
      b.restore(); c.restore();
      add(c, () => { ring(c, o[0], o[1], r, rgba(goldH, 0.55 * (1 - u)), 3 + 6 * (1 - u)); glow(c, o[0], o[1], 140 * (1 - u) + 20, goldH, 0.6 * (1 - u)); });
      return res;
    }
    return fn(b, c, t, S);
  }
  const roll = (b, c, a) => { for (const ctx of [b, c]) ctx.rotate(a); };

  // ---- The sky: stars on a sphere, nebulae, and the constellations of the nine. ----
  const STARS = Array.from({ length: 1300 }, (_, i) => {
    const u = noise(i * 3 + 11) * 2 - 1, a = noise(i * 3 + 12) * tau, r = sqrt(1 - u * u);
    return { d: [r * cos(a), u, r * sin(a)], m: noise(i * 3 + 13) ** 2.4, h: floor(noise(i + 7000) * 3), s: noise(i + 7100) * 9 };
  });
  const STAR_C = ['#ffffff', '#cfe0ff', '#ffe6b8'];
  // Jark Matter's web: cast from its origin, it covers the sky out to cover (radians); holes are torn round relit
  // constellations. covered(d) is how much of the web lies over direction d.
  function webState(origin, cover, holes = []) { return { o: norm(origin), cover, holes }; }
  function covered(W, d) {
    if (!W) return 0;
    let k = clamp((W.cover - angle(W.o, d)) / 0.08, 0, 1);
    for (const h of W.holes) k *= clamp((angle(h.d, d) - h.r) / 0.05, 0, 1);
    return k;
  }
  function stars(c, P, t, o = {}) {
    const { W = null, a = 1, grey = 0.85, size = 1 } = o, bins = [[], [], [], [], [], []];
    for (const s of STARS) {
      const q = sky(P, s.d);
      if (!q || abs(q[0]) > o.X * 1.6 || abs(q[1]) > o.Y * 1.6) continue;
      const k = covered(W, s.d) * grey, tw = 0.75 + 0.25 * sin(t * (1.2 + s.s * 0.3) + s.s);
      const r = (0.6 + 2.2 * s.m) * tw * size * (1 - 0.45 * k);
      bins[(k > 0.5 ? 3 : 0) + (s.m > 0.45 ? 2 : s.m > 0.15 ? 1 : 0)].push([q[0], q[1], r]);
    }
    const cols = [0.35, 0.6, 1].map(v => rgba(white, v * a)).concat([0.15, 0.25, 0.35].map(v => rgba('#8a8a96', v * a)));
    bins.forEach((bin, j) => { if (!bin.length) return; c.fillStyle = cols[j]; c.beginPath(); for (const [x, y, r] of bin) c.rect(x - r, y - r, r * 2, r * 2); c.fill(); });
    if (a > 0) add(c, () => { for (const s of STARS) if (s.m > 0.72) { const q = sky(P, s.d); if (q && abs(q[0]) < o.X * 1.2 && abs(q[1]) < o.Y * 1.2 && covered(W, s.d) < 0.5) glow(c, q[0], q[1], 14 * size, STAR_C[s.h], 0.5 * a); } });
  }
  const NEBULAE = [[0.5, 0.35, '#6a2a9a', 900], [-0.7, 0.2, '#1a6a8a', 1100], [0.1, 0.75, '#8a2a6a', 800], [1.4, 0.1, '#2a3a9a', 1000], [-1.6, 0.5, '#5a2a8a', 1000], [2.6, 0.3, '#1a5a7a', 900]];
  function space0(c, P, X, Y, t, top = '#05061a', mid = '#0c1238', bot = '#1a1048', nebA = 1) {
    c.fillStyle = fade(c, 0, -Y, 0, Y, top, mid, bot); c.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    add(c, () => {
      NEBULAE.forEach(([az, el, col, r], i) => {
        const q = sky(P, dirOf(az, el));
        if (!q) return;
        glow(c, q[0], q[1], r, col, 0.55 * nebA);
        glow(c, q[0] + 220 * sin(i * 2), q[1] + 160 * cos(i * 3), r * 0.6, light(col, 0.2), 0.35 * nebA);
      });
    });
  }

  // The nine constellations, in local sky coordinates (x right, y up, about -1 to 1) and where each hangs in the sky.
  const CONST = [
    { i: 0, pts: [[-0.9, 0.45], [-0.75, 0.8], [-0.45, 0.88], [-0.32, 0.55], [-0.52, 0.28], [-0.3, 0.02], [0.4, 0.14], [0.88, -0.12], [0.36, -0.3]], ln: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 5]] },
    { i: 1, pts: [[-0.8, 0.8], [-0.62, 0.5], [-0.88, 0.32], [-0.42, 0.3], [-0.2, 0], [0, -0.36], [0.14, -0.7], [0.5, -0.86], [0.82, -0.66], [0.76, -0.36]], ln: [[0, 3], [1, 3], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9]] },
    { i: 2, pts: [[0, 0.9], [-0.22, 0.5], [0.18, 0.42], [-0.34, 0], [0.28, -0.1], [-0.1, -0.5], [0.34, -0.72]], ln: [[0, 1], [1, 2], [1, 3], [2, 4], [3, 5], [4, 5], [5, 6]] },
    { i: 3, pts: [[0, 0.82], [-0.62, 0.22], [0.62, 0.3], [-0.52, -0.6], [0.42, -0.5]], ln: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4]] },
    { i: 4, pts: [[0, 0], [-0.26, 0.15], [-0.55, 0.4], [-0.9, 0.78], [0.26, 0.15], [0.56, 0.46], [0.82, 0.86], [0, -0.28], [-0.16, -0.62]], ln: [[0, 1], [1, 2], [2, 3], [0, 4], [4, 5], [5, 6], [0, 7], [7, 8]] },
    { i: 5, pts: [[0, 0.92], [-0.5, 0.5], [0.5, 0.46], [-0.6, -0.3], [0.56, -0.36], [-0.2, -0.82], [0.26, -0.86]], ln: [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 6]] },
    { i: 6, pts: [[-0.82, 0], [-0.32, 0.16], [0.3, 0.12], [0.82, -0.06], [0.3, -0.22]], ln: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 1]] },
    { i: 7, pts: [[0, 0.62], [-0.16, 0.3], [0.16, 0.22], [-0.84, 0.12], [0.84, -0.04], [0, -0.2], [0.06, -0.82]], ln: [[0, 1], [0, 2], [1, 3], [2, 4], [1, 5], [2, 5], [5, 6]] },
    { i: 8, pts: [[-0.9, 0.62], [-0.42, 0.3], [0, 0], [0.42, -0.3], [0.82, -0.72], [0.2, -0.1]], ln: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 3]] }
  ];
  // where each hangs: (azimuth, elevation, size in radians); a narrow window stacks them taller.
  const SKY_WIDE = [[0, 0.42, 0.2], [-0.95, 0.62, 0.17], [-0.55, 0.18, 0.15], [0.62, 0.7, 0.14], [0.98, 0.3, 0.16], [-0.32, 0.78, 0.15], [0.42, 0.04, 0.12], [-1.12, 0.12, 0.15], [0.62, 0.36, 0.13]];
  const SKY_TALL = [[0, 0.42, 0.17], [-0.42, 0.9, 0.14], [-0.45, 0.06, 0.13], [0.36, 1.04, 0.12], [0.5, 0.24, 0.14], [-0.08, 0.74, 0.13], [0.36, -0.12, 0.11], [-0.5, 0.48, 0.13], [0.48, 0.62, 0.12]];
  function placed(C, wide, base = [0, 0]) {
    const [az, el, sz] = (wide ? SKY_WIDE : SKY_TALL)[C.i], D = dirOf(az + base[0], el + base[1]);
    const R = norm(cross([0, 1, 0], D)), U = cross(D, R);
    return { D, sz, dirs: C.pts.map(([x, y]) => norm(addv(addv(D, R, x * sz), U, y * sz))) };
  }
  // Draw one constellation: lines drawn in order up to `draw` (0 to 1) with a hot tip, stars lit by `lit` (grey when 0).
  function constellation(c, P, C, pl, t, o = {}) {
    const { draw = 1, lit = 1, a = 1, size = 1, hole = -1 } = o, col = TEAM[C.i].g;
    const q = pl.dirs.map(d => sky(P, d));
    if (q.every(p => !p)) return null;
    const n = C.ln.length, reach = draw * n;
    add(c, () => {
      C.ln.forEach(([i, j], m) => {
        const u = clamp(reach - m, 0, 1);
        if (u <= 0 || !q[i] || !q[j]) return;
        const e = [lerp(q[i][0], q[j][0], u), lerp(q[i][1], q[j][1], u)];
        line(c, [q[i], e], rgba(col, 0.28 * a * (0.4 + 0.6 * lit)), 7 * size);
        line(c, [q[i], e], rgba(tint(col, white, 0.55), 0.8 * a * (0.35 + 0.65 * lit)), 1.6 * size);
        if (u < 1) bloom(c, e[0], e[1], 26 * size, col, 0.9 * a);
      });
      q.forEach((p, j) => {
        if (!p || j === hole) return;
        const sh = 0.8 + 0.2 * sin(t * 2.2 + j * 1.7);
        if (lit > 0.02) { glow(c, p[0], p[1], 46 * size * sh, col, 0.75 * lit * a); disc(c, p[0], p[1], 3.2 * size, rgba(white, lit * a)); }
        disc(c, p[0], p[1], 2 * size, rgba('#9a9aa8', 0.6 * (1 - lit) * a));
      });
      if (hole >= 0 && q[hole]) ring(c, q[hole][0], q[hole][1], 9 * size, rgba('#c8ccd8', 0.35 * a), 1.2);
    });
    const cx = q.filter(Boolean);
    return [cx.reduce((s, p) => s + p[0], 0) / cx.length, cx.reduce((s, p) => s + p[1], 0) / cx.length];
  }

  // The web itself: rings and spokes round its origin, sagging between spokes, with red knots. Torn edges smoulder.
  const SPOKES = 30, RINGS = 26;
  function web(c, P, W, t, o = {}) {
    if (!W || W.cover <= 0) return;
    const { a = 1, X = 1000, Y = 1000 } = o, R = norm(cross(abs(W.o[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], W.o)), U = cross(W.o, R);
    const pt = (ang, ph) => { const d = [cos(ang) * W.o[0] + sin(ang) * (cos(ph) * R[0] + sin(ph) * U[0]), cos(ang) * W.o[1] + sin(ang) * (cos(ph) * R[1] + sin(ph) * U[1]), cos(ang) * W.o[2] + sin(ang) * (cos(ph) * R[2] + sin(ph) * U[2])]; return d; };
    const keep = d => covered(W, d) > 0.5, burn = d => { let m = 0; for (const h of W.holes) { const x = angle(h.d, d) - h.r; if (x > -0.02 && x < 0.1) m = max(m, 1 - abs(x - 0.02) / 0.08); } return m * covered({ ...W, holes: [] }, d); };
    const strong = new Path2D(), knots = new Path2D(), hot = [];
    const inView = q => q && abs(q[0]) < X * 2.2 && abs(q[1]) < Y * 2.2;
    for (let k = 1; k <= RINGS; k++) {
      const ang = k * 0.12;
      if (ang > W.cover + 0.1) break;
      for (let s = 0; s < SPOKES; s++) {
        const ph0 = (s + 0.13 * noise(k * 40 + s)) / SPOKES * tau, ph1 = (s + 1 + 0.13 * noise(k * 40 + s + 1)) / SPOKES * tau;
        const a0 = ang + 0.02 * noise(k + s * 7), a1 = ang + 0.02 * noise(k + (s + 1) * 7);
        const d0 = pt(a0, ph0), d1 = pt(a1, ph1), dm = pt((a0 + a1) / 2 - 0.035, (ph0 + ph1) / 2);
        if (keep(d0) && keep(d1)) {
          const q0 = sky(P, d0), q1 = sky(P, d1), qm = sky(P, dm);
          if (inView(q0) && inView(q1) && qm) { strong.moveTo(q0[0], q0[1]); strong.quadraticCurveTo(qm[0], qm[1], q1[0], q1[1]); }
        }
        if (k % 1 === 0) {
          const e0 = pt(a0, ph0), e1 = pt(a0 + 0.12, ph0);
          if (keep(e0) && keep(e1)) { const q0 = sky(P, e0), q1 = sky(P, e1); if (inView(q0) && inView(q1)) { strong.moveTo(q0[0], q0[1]); strong.lineTo(q1[0], q1[1]); if ((k + s) % 3 === 0) knots.moveTo(q0[0] + 3, q0[1]), knots.arc(q0[0], q0[1], 3, 0, tau); } }
          const bq = burn(d0);
          if (bq > 0.1) { const q0 = sky(P, d0); if (inView(q0)) hot.push([q0, bq]); }
        }
      }
    }
    c.save();
    c.lineWidth = 6; c.strokeStyle = rgba(vio, 0.35 * a); c.stroke(strong);
    c.lineWidth = 1.6; c.strokeStyle = rgba('#7a3a9a', 0.85 * a); c.stroke(strong);
    c.fillStyle = rgba(jmH, 0.9 * a); c.fill(knots);
    c.restore();
    add(c, () => { hot.forEach(([q, k], n) => { if (n % 2) return; glow(c, q[0], q[1], 22, '#ff8a3a', 0.35 * k * a); disc(c, q[0] + 5 * sin(t * 7 + q[0]), q[1] - 6 * frac(t * 0.8 + q[1] * 0.01) * 6, 1.4, rgba('#ffd08a', k * a)); }); });
  }

  // ---- The masked ruler: a hooded shape in the nebula, its mask pale with a red slit. ----
  function ruler(c, x, y, s, a, t, lean = 0) {
    if (a <= 0) return;
    c.save(); c.translate(x, y); c.rotate(lean); c.scale(s, s); c.globalAlpha *= a;
    const br = breathe(t, 6, 0.15);
    // mantle
    poly(c, [[-1.3, 1.6], [-0.9, 0.2], [-0.55, -0.35], [-0.32, -0.62], [0, -0.74], [0.32, -0.62], [0.55, -0.35], [0.9, 0.2], [1.3, 1.6]], fade(c, 0, -0.8, 0, 1.6, '#2a1036', '#14081c', rgba('#05020a', 0)));
    // shoulder spikes
    for (const sd of [-1, 1]) poly(c, [[sd * 0.52, -0.18], [sd * 1.05, -0.62], [sd * 0.78, -0.08]], fade(c, sd * 0.5, -0.2, sd * 1.05, -0.62, '#1a0a22', '#4a1a5a', '#8a3aa0'));
    // hood
    poly(c, [[-0.36, -0.2], [-0.4, -0.66], [-0.2, -0.98], [0, -1.06], [0.2, -0.98], [0.4, -0.66], [0.36, -0.2], [0, -0.1]], fade(c, 0, -1.06, 0, -0.1, '#3a1a4a', '#1a0a24', '#0a0410'));
    // mask
    poly(c, [[-0.2, -0.72], [0, -0.86], [0.2, -0.72], [0.18, -0.42], [0, -0.3], [-0.18, -0.42]], fade(c, -0.2, -0.86, 0.2, -0.3, '#d8d0e0', '#8a8098', '#3a3448'));
    poly(c, [[-0.17, -0.6], [0.17, -0.6], [0.14, -0.55], [-0.14, -0.55]], rgba(jm, 0.95));
    c.restore();
    add(c, () => { glow(c, x + (-0.08) * s, y - 0.58 * s, 0.12 * s, jmH, 0.7 * a * br); glow(c, x + 0.08 * s, y - 0.58 * s, 0.12 * s, jmH, 0.7 * a * br); });
  }

  // ---- Bodies (from the kit's rig). ----
  const starCrest = (c, part) => {
    if (part.name !== 'head') return;
    const [x, y] = part.b, r = max(1.2, part.unit * 5);
    c.beginPath();
    for (let i = 0; i < 10; i++) { const an = -PI / 2 + i * PI / 5, rr = i % 2 ? r * 0.42 : r; c.lineTo(x + rr * cos(an), y - r * 0.4 + rr * sin(an)); }
    c.closePath(); c.fillStyle = gold; c.fill();
  };
  const suits = TEAM.map(m => figure('ranger', { look: { suit: m.c, trim: m.k === 'serpent' ? '#5a5f70' : '#eef0f4', dark: '#15161c', accent: gold, visor: '#14161e', light: [0.4, 0.7, -0.6], decorate: starCrest } }));
  const drifter = figure('ranger', { look: { suit: '#6a2e22', trim: '#d9c08a', dark: '#2a1a14', accent: '#e8b050', visor: '#e8b890', light: [0.4, 0.7, -0.6] } });
  const furEars = (c, part) => {
    if (part.name !== 'head') return;
    const [x, y] = part.b, r = max(1.5, part.unit * 9);
    for (const sd of [-1, 1]) poly(c, [[x + sd * r * 0.2, y + r * 0.3], [x + sd * r * 0.9, y - r * 0.9], [x + sd * r * 0.75, y + r * 0.5]], '#3a4a6a');
  };
  const wolfman = figure('ranger', { build: 1.15, look: { suit: '#3e4c6c', trim: '#8a9ac0', dark: '#1a2030', accent: '#9ab8ff', visor: '#5a6a8a', light: [0.4, 0.7, -0.6], decorate: furEars } });
  const indaver = figure('ranger', { look: { suit: '#4a4e5a', trim: '#8c929e', dark: '#1a1c22', accent: jm, visor: '#7a1420', eye: jmH, light: [0.4, 0.7, -0.6] } });
  const shadowMan = figure('ranger', { look: { suit: '#1c1a24', trim: '#3a3846', dark: '#0a0a0e', accent: '#3a3848', visor: '#0e0e14', light: [0.4, 0.7, -0.6] } });

  // ---- A Kyutama: a glass orb with its constellation inside and a gold band. ----
  function orb(c, x, y, r, i, t, a = 1, o = {}) {
    if (a <= 0 || r <= 0.5) return;
    const m = TEAM[i], C = CONST[i];
    c.save(); c.globalAlpha *= a;
    if (o.halo !== 0) add(c, () => glow(c, x, y, r * 3.2, m.g, 0.45 * (o.halo ?? 1)));
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
    g.addColorStop(0, light(m.g, 0.7)); g.addColorStop(0.45, rgba(m.c === '#2b2b34' ? '#5a5a6a' : m.c, 0.85)); g.addColorStop(1, deep(m.c === '#2b2b34' ? '#3a3a48' : m.c, 0.6));
    disc(c, x, y, r, g);
    if (r > 6) {
      // the constellation inside
      add(c, () => {
        const pts = C.pts.map(([px, py]) => [x + px * r * 0.62, y - py * r * 0.62]);
        for (const [i0, j0] of C.ln) line(c, [pts[i0], pts[j0]], rgba(white, 0.5), max(0.6, r * 0.03));
        for (const p of pts) disc(c, p[0], p[1], max(0.8, r * 0.05), rgba(white, 0.9));
      });
      // the gold band, tilted
      c.save(); c.translate(x, y); c.rotate(-0.35 + 0.1 * sin(t * 0.7 + i));
      c.beginPath(); c.ellipse(0, 0, r * 1.02, r * 0.28, 0, 0, tau); c.lineWidth = max(1, r * 0.09); c.strokeStyle = fade(c, -r, 0, r, 0, deep(gold, 0.3), goldH, gold); c.stroke();
      c.restore();
      // the glass: a bright crescent and a soft rim
      c.beginPath(); c.ellipse(x - r * 0.32, y - r * 0.42, r * 0.36, r * 0.18, -0.6, 0, tau); c.fillStyle = rgba(white, 0.55); c.fill();
      ring(c, x, y, r, rgba(light(m.g, 0.5), 0.6), max(0.8, r * 0.05));
    }
    c.restore();
  }

  // ---- A shaded sphere: planets and moons. pal [light, base, deep]; L the light's screen direction. ----
  function planet(c, x, y, r, pal, L = [-0.6, -0.5], o = {}) {
    if (r < 1) return;
    const { bands = 0, atmo = null, craters = 0, seed = 0, a = 1 } = o;
    c.save(); c.globalAlpha *= a;
    const g = c.createRadialGradient(x + L[0] * r * 0.5, y + L[1] * r * 0.5, r * 0.08, x, y, r * 1.05);
    g.addColorStop(0, pal[0]); g.addColorStop(0.55, pal[1]); g.addColorStop(1, pal[2]);
    disc(c, x, y, r, g);
    c.save(); c.beginPath(); c.arc(x, y, r, 0, tau); c.clip();
    for (let i = 0; i < bands; i++) {
      const by = y - r + (i + 0.5) * 2 * r / bands + r * 0.06 * sin(i * 3.1 + seed);
      c.beginPath(); c.ellipse(x, by, r * 1.2, r * (0.04 + 0.05 * noise(i + seed)), 0.05, 0, tau); c.fillStyle = rgba(i % 2 ? pal[0] : pal[2], 0.22); c.fill();
    }
    for (let i = 0; i < craters; i++) {
      const cx = x + (noise(i * 5 + seed) * 2 - 1) * r * 0.8, cy = y + (noise(i * 5 + seed + 1) * 2 - 1) * r * 0.8, cr = r * (0.04 + 0.1 * noise(i * 5 + seed + 2));
      if (hypot(cx - x, cy - y) > r - cr) continue;
      c.beginPath(); c.ellipse(cx, cy, cr, cr * 0.85, 0, 0, tau); c.fillStyle = rgba(pal[2], 0.45); c.fill();
      c.beginPath(); c.ellipse(cx - L[0] * cr * 0.2, cy - L[1] * cr * 0.2, cr * 0.85, cr * 0.7, 0, 0, tau); c.strokeStyle = rgba(pal[0], 0.35); c.lineWidth = max(0.5, cr * 0.15); c.stroke();
    }
    // night side
    const sh = c.createRadialGradient(x - L[0] * r * 0.9, y - L[1] * r * 0.9, r * 0.2, x - L[0] * r * 0.4, y - L[1] * r * 0.4, r * 1.4);
    sh.addColorStop(0, rgba('#020208', 0.85)); sh.addColorStop(0.6, rgba('#020208', 0.35)); sh.addColorStop(1, rgba('#020208', 0));
    c.fillStyle = sh; c.fillRect(x - r, y - r, 2 * r, 2 * r);
    c.restore();
    if (atmo) { add(c, () => { ring(c, x, y, r * 1.01, rgba(atmo, 0.5), max(1.5, r * 0.025)); glow(c, x + L[0] * r * 0.6, y + L[1] * r * 0.6, r * 1.1, atmo, 0.22); }); }
    c.restore();
  }
  // planetary rings: half 'back' (behind the planet) or 'front'
  function rings(c, x, y, r, tilt, half, cols = ['#d8c090', '#a8885a', '#6a5038'], a = 1) {
    c.save(); c.translate(x, y); c.rotate(tilt); c.globalAlpha *= a;
    c.beginPath(); c.rect(-r * 3, half === 'back' ? -r * 3 : 0, r * 6, r * 3); c.clip();
    for (let i = 0; i < 9; i++) {
      const rr = r * (1.35 + i * 0.11);
      c.beginPath(); c.ellipse(0, 0, rr, rr * 0.22, 0, 0, tau);
      c.lineWidth = r * (0.05 + 0.04 * noise(i + 400)); c.strokeStyle = rgba(cols[i % 3], half === 'back' ? 0.45 : 0.7); c.stroke();
    }
    c.restore();
  }

  // ---- 3D rock: low prisms with flat tops (mesas, spires, boulders), shaded face by face. ----
  function prism(cx, cz, r, h, n, seed, col, o = {}) {
    const top = [], bot = [], y0 = o.y0 || 0, taper = o.taper ?? 0.85;
    for (let i = 0; i < n; i++) {
      const a = i / n * tau + noise(seed + i) * 0.4, rr = r * (0.75 + 0.4 * noise(seed + i * 3 + 1));
      bot.push([cx + rr * cos(a), y0, cz + rr * sin(a)]);
      top.push([cx + rr * taper * cos(a + 0.1), y0 + h * (0.92 + 0.12 * noise(seed + i * 5)), cz + rr * taper * sin(a + 0.1)]);
    }
    const faces = [];
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; faces.push({ p: [bot[i], bot[j], top[j], top[i]], col }); }
    faces.push({ p: top.slice().reverse(), col: o.top || light(col, 0.15) });
    return { faces, c: [cx, y0 + h / 2, cz] };
  }
  function drawMesh(c, P, faces, o = {}) {
    const { L = norm([0.5, 0.7, -0.5]), fog = null, rim = null, inner = false, a = 1 } = o, list = [];
    for (const f of faces) {
      const p = f.p, n = norm(cross(sub(p[1], p[0]), sub(p[2], p[0]))), toCam = sub(P.pos, p[0]);
      let nn = inner ? [-n[0], -n[1], -n[2]] : n;
      if (dot3(nn, toCam) <= 0) { if (!o.both) continue; nn = [-nn[0], -nn[1], -nn[2]]; }
      const v = clipNear(p.map(P.view), P.near);
      if (v.length < 3) continue;
      const q = v.map(P.screen);
      let s = 0; for (let i = 0; i < q.length; i++) { const A = q[i], B = q[(i + 1) % q.length]; s += A[0] * B[1] - B[0] * A[1]; }
      if (abs(s) < 4) continue;
      const k = 0.38 + 0.8 * max(0, dot3(nn, L)), d = v.reduce((m, w) => m + w[2], 0) / v.length;
      let col = tone(f.col, k);
      if (fog) col = tint(col, fog[0], clamp((d - fog[1]) / (fog[2] - fog[1]), 0, fog[3] ?? 0.85));
      list.push({ q, col, d, lit: dot3(nn, L) });
    }
    list.sort((A, B) => B.d - A.d);
    c.save(); c.globalAlpha *= a;
    for (const f of list) { poly(c, f.q, f.col); if (rim && f.lit > 0.3) { c.strokeStyle = rgba(rim, 0.25 * f.lit); c.lineWidth = 1; c.stroke(); } }
    c.restore();
  }

  // ---- The meteor: a rock with a burning head and a long tail. dir is the way it travels (screen angle). ----
  function meteor(c, x, y, s, dir, t, a = 1, o = {}) {
    if (a <= 0 || s <= 0) return;
    const bx = -cos(dir), by = -sin(dir), nx = -by, ny = bx;
    add(c, () => {
      for (let i = 0; i < 70; i++) {
        const u = i / 70, w = (1 - u) * 26 * s * (0.6 + 0.4 * noise(i + 30)), wob = sin(t * 9 + i * 1.3) * 6 * s * u;
        const px = x + bx * u * 560 * s * (o.tail || 1) + nx * (wob + (noise(i + 50) - 0.5) * 30 * s * u), py = y + by * u * 560 * s * (o.tail || 1) + ny * (wob + (noise(i + 51) - 0.5) * 30 * s * u);
        glow(c, px, py, w * 2.2, u < 0.3 ? '#ffd28a' : u < 0.6 ? '#ff7a3a' : '#b03a8a', (1 - u) * 0.55 * a);
      }
      for (let i = 0; i < 40; i++) {
        const u = frac(t * 1.4 + noise(i + 90)), px = x + bx * u * 420 * s + nx * (noise(i + 91) - 0.5) * 120 * s * u, py = y + by * u * 420 * s + ny * (noise(i + 92) - 0.5) * 120 * s * u;
        disc(c, px, py, (1 - u) * 2.6 * s + 0.4, rgba(u < 0.5 ? '#ffe0a0' : '#ff8a4a', (1 - u) * a));
      }
      bloom(c, x, y, 60 * s, '#ffb860', 0.8 * a);
    });
    // the rock
    c.save(); c.globalAlpha *= a;
    const pts = []; for (let i = 0; i < 11; i++) { const an = i / 11 * tau, rr = 16 * s * (0.8 + 0.3 * noise(i + 120)); pts.push([x + rr * cos(an + t * 0.8), y + rr * sin(an + t * 0.8)]); }
    poly(c, pts, fade(c, x + bx * 16 * s, y + by * 16 * s, x - bx * 16 * s, y - by * 16 * s, '#2a1a14', '#6a3a22', '#ffd08a'));
    c.restore();
  }

  // ---- The gauntlet stripes: the robot's part 38, one pair of red stripes per forearm, cropped from the render. ----
  function stripePiece({ vector }, side) {
    const g = vector(root.SentaiRobot.render([38], { cradle: false }), -23, -16, 46, 32);
    const svg = g.firstElementChild;
    if (svg) { svg.setAttribute('viewBox', side < 0 ? '90 246 46 32' : '264 246 46 32'); svg.setAttribute('overflow', 'hidden'); }
    return g;
  }
  function stripeGlow(c, p, z, a = 1, tail = null) {
    if (a <= 0 || !p) return;
    add(c, () => {
      glow(c, p[0], p[1], 70 * z, '#ff4a3a', 0.5 * a);
      if (tail && tail.length > 1) for (let i = 1; i < tail.length; i++) line(c, [tail[i - 1], tail[i]], rgba(i % 2 ? '#ff6a4a' : goldH, 0.6 * a * (1 - i / tail.length)), (8 - 6 * i / tail.length) * z + 1);
    });
  }

  // ---- The key, its ring and lights. The key is placed by its point (120, 106); z is its scale. ----
  const markAt = (x, y, z, j) => [x + z * (j - 2) * 22, y + z * 74];
  const KSTAR = [[62, 132], [92, 112], [118, 124], [142, 104], [168, 116], [178, 142]].map(([a, b]) => [a - 120, b - 106]);
  const ringAt = (x, y, z, j, spin = 0) => { const an = -PI / 2 + PI / 9 + j * tau / 9 + spin; return [x + 108 * z * cos(an), y + 14 * z + 108 * z * sin(an)]; };
  function keyLight(c, kp, z, t, o = {}) {
    const { marks = [], cons = 0, orbs = [], a = 1 } = o;
    add(c, () => {
      marks.forEach((v, j) => { if (v > 0) { const p = markAt(kp[0], kp[1], z, j), m = TEAM[MARKS[j]]; glow(c, p[0], p[1], 46 * z + 10, m.g, 0.9 * v * a); disc(c, p[0], p[1], 7 * z, rgba(light(m.g, 0.4), v * a)); } });
      if (cons > 0) {
        const n = KSTAR.length, reach = cons * n;
        for (let j = 0; j < n; j++) {
          const v = clamp(reach - j, 0, 1), p = [kp[0] + KSTAR[j][0] * z, kp[1] + KSTAR[j][1] * z];
          if (v <= 0) continue;
          if (j > 0) { const q = [kp[0] + KSTAR[j - 1][0] * z, kp[1] + KSTAR[j - 1][1] * z]; line(c, [q, [lerp(q[0], p[0], v), lerp(q[1], p[1], v)]], rgba(goldH, 0.8 * a), 2.4 * z + 0.6); }
          glow(c, p[0], p[1], 40 * z + 8, gold, v * a); disc(c, p[0], p[1], 5 * z + 1, rgba(white, v * a));
        }
      }
    });
    orbs.forEach((v, j) => { if (v > 0) { const p = ringAt(kp[0], kp[1], z, j, t * 0.05); orb(c, p[0], p[1], 9 * z + 2, j, t, v * a, { halo: 0.6 }); } });
  }

  // ---- Ground scenes (the two planets): sky, ground plane, a body in the sky. ----
  function groundSky(b, P, X, Y, sk, gr) {
    const hz = P.horizon;
    b.fillStyle = fade(b, 0, -Y * 1.6, 0, hz + 2, sk[0], sk[1], sk[2]); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, hz + Y * 1.8 + 4);
    sface(b, P, [[-3e4, 0, -2e4], [3e4, 0, -2e4], [3e4, 0, 4e4], [-3e4, 0, 4e4]], q => vfade(b, q, gr[0], gr[1], gr[2]));
  }
  function haze(b, X, P, col, a = 0.6, h = 120) { b.fillStyle = fade(b, 0, P.horizon - h, 0, P.horizon + h * 0.6, rgba(col, 0), rgba(col, a), rgba(col, 0)); b.fillRect(-X * 1.8, P.horizon - h, X * 3.6, h * 1.6); }
  function dust(c, X, Y, t, n, col, a, seed = 0, v = 1) {
    c.fillStyle = rgba(col, a); c.beginPath();
    for (let i = 0; i < n; i++) {
      const x = ((noise(i + seed) * 2 - 1) * X * 1.2 + t * v * (20 + 40 * noise(i + seed + 1)) + X * 3) % (X * 2.4) - X * 1.2;
      const y = (noise(i + seed + 2) * 2 - 1) * Y + sin(t * 0.7 + i) * 12, r = 0.6 + 1.6 * noise(i + seed + 3);
      c.rect(x - r, y - r, 2 * r, 2 * r);
    }
    c.fill();
  }
  // a figure in a space scene, on the plane it belongs to (back when behind the robot or the camera's focus)
  const fig = (items, F, c, P, place, pose, t) => items.push({ d: depthOf(P, place), draw: () => { const o = F.draw(c, P, place, pose, t); if (o && place.out) place.out(o); } });
  // a soft energy shot from a hand to a point
  function shot(c, a, b2, col, u) {
    if (!a || !b2 || u <= 0 || u >= 1) return;
    const k = ease(min(1, u * 2)), e = [lerp(a[0], b2[0], k), lerp(a[1], b2[1], k)], fadeA = 1 - rise(u, 0.6, 1);
    add(c, () => { line(c, [a, e], rgba(col, 0.35 * fadeA), 10); line(c, [a, e], rgba(light(col, 0.6), 0.9 * fadeA), 2.5); bloom(c, e[0], e[1], 30, col, 0.8 * fadeA); });
  }

  // Rocky planet: mesas and boulders on an ochre plain under a ringed giant.
  const ROCKY = (() => {
    const out = [];
    for (let i = 0; i < 26; i++) {
      const a = noise(i + 300) * tau, d = 1500 + 6000 * noise(i + 301), x = sin(a) * d, z = 900 + abs(cos(a)) * d;
      if (abs(x) < 700 && z < 2400) continue;
      out.push(prism(x, z, 200 + 600 * noise(i + 302), 260 + 900 * noise(i + 303) * noise(i + 304), 7, i * 13 + 300, tint('#8a4a2a', '#6a3a3a', noise(i + 305)), { top: '#b07a4a', taper: 0.78 }));
    }
    for (let i = 0; i < 30; i++) out.push(prism((noise(i + 360) * 2 - 1) * 1800, 500 + 2500 * noise(i + 361), 20 + 60 * noise(i + 362), 20 + 60 * noise(i + 363), 6, i * 7 + 360, '#7a4a32', { taper: 0.6 }));
    return out;
  })();
  function rockyBase(b, c, P, X, Y, t, W) {
    groundSky(b, P, X, Y, ['#1a0c2a', '#6a2a3a', '#d88a5a'], ['#3a1a14', '#7a4428', '#c08458']);
    const gq = farPoint(P, 0.55, 0.3);
    if (gq) { rings(b, gq[0], gq[1], 210, -0.25, 'back'); planet(b, gq[0], gq[1], 210, ['#f2d6a0', '#c08a5a', '#4a2a28'], [-0.7, -0.4], { bands: 9, atmo: '#ffd8a0', seed: 3 }); rings(b, gq[0], gq[1], 210, -0.25, 'front'); }
    if (W) { b.save(); b.beginPath(); b.rect(-X * 1.8, -Y * 1.8, X * 3.6, P.horizon + Y * 1.8); b.clip(); web(b, P, W, t, { a: 0.4, X, Y }); b.restore(); }
    haze(b, X, P, '#e0905a', 0.55, 160);
    const items = [];
    for (const r of ROCKY) items.push({ d: depthKey(P, r.c), draw: () => drawMesh(b, P, r.faces, { fog: ['#c8805a', 1200, 9000, 0.8], rim: '#ffd0a0' }) });
    return items;
  }
  const marchPos = (i, t) => { const row = floor(i / 5), col = i % 5; return [520 + col * 150 - t * 34 + row * 60, 0, 1050 + row * 170 + (col % 2) * 30]; };

  // Second planet at dusk: violet sky, two moons, tall thin spires, amber grass.
  const JAG = (() => {
    const out = [];
    for (let i = 0; i < 34; i++) {
      const a = (noise(i + 500) - 0.5) * 3, d = 1400 + 7000 * noise(i + 501), x = sin(a) * d, z = 600 + cos(a) * d;
      if (abs(x) < 600 && z < 1900) continue;
      out.push(prism(x, z, 60 + 120 * noise(i + 502), 500 + 1400 * noise(i + 503), 6, i * 11 + 500, tint('#3a2a5a', '#2a4a5a', noise(i + 504)), { top: '#c0a0d0', taper: 0.35 }));
    }
    return out;
  })();
  const GRASS = Array.from({ length: 700 }, (_, i) => [(noise(i + 600) * 2 - 1) * 2400, 300 + 3600 * noise(i + 601) ** 1.4, 18 + 40 * noise(i + 602), noise(i + 603)]);
  function jagBase(b, c, P, X, Y, t, W) {
    groundSky(b, P, X, Y, ['#120a30', '#4a2a6a', '#e0867a'], ['#1a1424', '#3a2a3a', '#a06a5a']);
    const m1 = farPoint(P, -0.45, 0.42), m2 = farPoint(P, 0.3, 0.2);
    if (m1) planet(b, m1[0], m1[1], 120, ['#f4eedc', '#b8b0a0', '#4a4450'], [0.6, -0.4], { craters: 9, seed: 11 });
    if (m2) planet(b, m2[0], m2[1], 54, ['#d8f0f0', '#7ab0b8', '#2a4048'], [0.7, -0.3], { craters: 5, seed: 23, atmo: '#a0e0f0' });
    if (W) { b.save(); b.beginPath(); b.rect(-X * 1.8, -Y * 1.8, X * 3.6, P.horizon + Y * 1.8); b.clip(); web(b, P, W, t, { a: 0.55, X, Y }); b.restore(); }
    haze(b, X, P, '#e0867a', 0.5, 140);
    const items = [];
    for (const r of JAG) items.push({ d: depthKey(P, r.c), draw: () => drawMesh(b, P, r.faces, { fog: ['#b0707a', 1200, 9000, 0.8], rim: '#ffc0e0' }) });
    // the grass, swaying, in one path per shade
    items.push({ d: 4e4, draw: () => {
      for (const [k, col] of [[0, '#8a6a3a'], [1, '#c09a52']]) {
        b.beginPath();
        for (const [x, z, h, s] of GRASS) {
          if ((s > 0.5) !== !!k) continue;
          const p0 = P.proj([x, 0, z]); if (!p0 || p0[2] > 4500) continue;
          const sw = sin(t * 1.3 + x * 0.01) * 10, p1 = P.proj([x + sw, h, z]); if (!p1) continue;
          b.moveTo(p0[0], p0[1]); b.lineTo(p1[0], p1[1]);
        }
        b.strokeStyle = col; b.lineWidth = 1.2; b.stroke();
      }
    } });
    return items;
  }

  // A little battered spaceship, in screen space: hull, cockpit, fins, a sputtering thruster.
  function craft(c, x, y, s, rot, t, a = 1, wreck = 0) {
    if (a <= 0) return;
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.globalAlpha *= a;
    poly(c, [[-40, -6], [-28, -26], [-8, -10]], fade(c, -40, -26, -8, -6, '#d8dce4', '#8a90a0', '#3a3e48'));
    poly(c, [[-40, 6], [-28, 26], [-8, 10]], fade(c, -40, 26, -8, 6, '#a0a6b4', '#6a7080', '#2a2e38'));
    c.beginPath(); c.ellipse(0, 0, 44, 14, 0, 0, tau); c.fillStyle = fade(c, 0, -14, 0, 14, '#f0e6d8', '#c0603a', '#5a2418'); c.fill();
    c.beginPath(); c.ellipse(14, -4, 14, 7, 0, 0, tau); c.fillStyle = fade(c, 4, -10, 24, 2, '#e0f8ff', '#5ab0d8', '#1a3a5a'); c.fill();
    for (const [dx, dy] of [[-18, 4], [6, 8], [-4, -9]]) { c.beginPath(); c.ellipse(dx, dy, 4, 2, 0.4, 0, tau); c.fillStyle = rgba('#2a1a14', 0.7); c.fill(); }
    c.restore();
    if (!wreck) add(c, () => bloom(c, x - cos(rot) * 46 * s, y - sin(rot) * 46 * s, 22 * s * (0.7 + 0.3 * sin(t * 30)), '#ffa04a', 0.8 * a));
  }
  // a column of smoke: puffs rising from a point, dark and soft
  function smoke(c, x, y, s, t, a, seed = 0) {
    for (let i = 0; i < 14; i++) {
      const u = frac(t * 0.35 + i / 14), px = x + sin(i * 2.3 + seed + t * 0.5) * 30 * s * u + 40 * s * u, py = y - u * 260 * s, r = (10 + 50 * u) * s;
      disc(c, px, py, r, rgba(tint('#2a2228', '#6a5a60', u), 0.45 * a * (1 - u)));
    }
  }

  // ---- The Seiza Blaster, in profile (screen space), with its dial where the Kyutama goes. ----
  function blaster(c, x, y, s, t, o = {}) {
    const { a = 1, spin = 0, orbIn = 0, i = 0 } = o;
    if (a <= 0) return;
    c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= a;
    // grip
    poly(c, [[-40, 20], [-10, 20], [-20, 110], [-58, 104]], fade(c, -58, 60, -10, 60, '#30323c', '#1a1b22', '#0a0b0e'), '#000000', 1);
    // body
    poly(c, [[-120, -30], [140, -30], [170, -12], [170, 14], [140, 26], [-120, 26], [-136, 0]], fade(c, 0, -30, 0, 26, '#4a4e5c', '#1c1e26', '#08090c'), rgba(gold, 0.6), 1.5);
    // gold trim and barrel
    poly(c, [[-110, -22], [120, -22], [128, -14], [-110, -14]], fade(c, -110, -22, 120, -14, deep(gold, 0.3), goldH, gold));
    poly(c, [[170, -10], [236, -8], [242, 0], [236, 8], [170, 10]], fade(c, 170, -10, 170, 10, '#e8ecf4', '#9aa0b0', '#4a4e5a'));
    // the dial (the round housing the orb sits in), spinning
    disc(c, -30, -4, 50, fade(c, -30, -54, -30, 46, '#5a5e6c', '#22242c', '#0a0b0e'));
    c.save(); c.translate(-30, -4); c.rotate(spin);
    for (let k = 0; k < 12; k++) { const an = k / 12 * tau; poly(c, [[44 * cos(an - 0.08), 44 * sin(an - 0.08)], [50 * cos(an - 0.05), 50 * sin(an - 0.05)], [50 * cos(an + 0.05), 50 * sin(an + 0.05)], [44 * cos(an + 0.08), 44 * sin(an + 0.08)]], k % 3 ? '#8a8e9a' : gold); }
    c.restore();
    ring(c, -30, -4, 40, rgba(goldH, 0.7), 2.5);
    c.restore();
    if (orbIn > 0) {
      const ox = x + (-30 + (1 - orbIn) * -10) * s, oy = y + (-4 - (1 - ease(orbIn)) * 160) * s;
      orb(c, ox, oy, 34 * s, i, t + spin * 2, a);
    }
  }

  // ================================= ACT 1: The Net (53 s) =================================
  // Deep space, every constellation lit; Jark Matter's web is cast from the masked ruler's place and the stars go grey
  // under it; on a rocky planet Indavers march against three who hold them off, and a battered ship tumbles in and
  // lands on top of them, its pilot climbing out grinning; on a second planet at dusk an orb on a rock turns every hand
  // away and flies to him; he and a wolfman fight over it until they respect each other and their two orbs light; the
  // Seiza Blaster loads and spins the orb and its lion is drawn over his body as the suit forms; back in the dark the
  // nine constellations draw themselves one by one and tear holes in the web, a dim outline past them flickers once,
  // five lights reach the key's marks and nine orbs settle round its ring; the key's own stars give up two red glints
  // and a meteor sweeps past and carries them off.
  const N0 = dirOf(0.62, 0.4);
  const deepCam = (S, az, el, rollA = 0, f = 0) => aim([0, 0, 0], dirOf(az, el).map(v => v * 1000), rollA, { f: f || (S.wide ? 520 : 600) });

  function a1Deep(b, c, t, S) {
    const { X, Y } = S, u = phase(t, 0, 6), P = deepCam(S, -0.28 + 0.26 * u, 0.38, 0, S.wide ? 480 : 560);
    space0(b, P, X, Y, t);
    stars(b, P, t, { X, Y });
    CONST.forEach((C, j) => constellation(c, P, C, placed(C, S.wide), t, { lit: 0.85, a: 0.75 * lightUp(t, 0.6 + j * 0.15, 2.2 + j * 0.15), size: 0.8 }));
    dust(c, X, Y, t, 50, '#cfe0ff', 0.25, 77, 0.6);
  }
  function a1Net(b, c, t, S) {
    const { X, Y } = S, u = phase(t, 6, 12), P = deepCam(S, -0.02 + 0.32 * ease(u), 0.38 + 0.04 * u, -0.04 * u, S.wide ? 480 : 560);
    const cover = 2.9 * ease(phase(t, 6.6, 11.4)), W = webState(N0, cover);
    space0(b, P, X, Y, t, '#04040f', '#0a0c26', '#150a2a', 1 - 0.5 * u);
    stars(b, P, t, { X, Y, W });
    const rq = sky(P, N0);
    if (rq) ruler(b, rq[0], rq[1] + Y * 0.12, Y * (S.wide ? 0.5 : 0.42), 0.9 * lightUp(t, 6.4, 8.4), t);
    CONST.forEach(C => { const pl = placed(C, S.wide); constellation(c, P, C, pl, t, { lit: 0.85 * (1 - covered(W, pl.D)), a: 0.75, size: 0.8 }); });
    web(b, P, W, t, { X, Y });
    if (rq) add(c, () => glow(c, rq[0], rq[1], 260, '#7a2a9a', 0.35 * lightUp(t, 6.4, 9)));
  }
  function a1Rocky(b, c, t, S) {
    const { X, Y } = S, u = phase(t, 12, 18.5), lt = t - 12;
    const P = aim(mix3([-620, 70, 380], [-420, 90, 470], ease(u)), mix3([60, 150, 1150], [0, 130, 1100], u), 0, { f: S.f });
    const items = rockyBase(b, c, P, X, Y, t, webState(N0, 2.9));
    // Indavers march in rows from the right
    const hits = [];
    for (let i = 0; i < 15; i++) {
      const p = marchPos(i, lt), down = i === 2 ? rise(lt, 3.2, 3.8) : i === 7 ? rise(lt, 4.6, 5.2) : 0;
      const pose = down > 0 ? blend(cycle('walk', lt * 1.1 + i * 0.3), 'kneel', down) : cycle('walk', lt * 1.1 + i * 0.3);
      fig(items, indaver, b, P, { x: p[0], y: 0, z: p[2], yaw: PI / 2 - 0.15, scale: 1, out: o => { hits[i] = o.joints.chest || o.joints.head; } }, pose, t);
    }
    // the three hold the line: bull, chameleon, swordfish
    const hands = [];
    [[4, -260, 820], [6, -120, 900], [8, -360, 980]].forEach(([j, x, z], n) => {
      const pose = track([[12, 'ready'], [13.4 + n * 0.7, 'punch', 0.4], [14.6 + n * 0.7, 'ready', 0.6], [15.8 + n * 0.5, 'point', 0.5], [17, 'ready']], t);
      fig(items, suits[j], b, P, { x, y: 0, z, yaw: -PI / 2 + 0.25, scale: 1.05, out: o => { hands[n] = o.joints.handR; } }, idle(pose, t, j, 0.6), t);
    });
    paint(items);
    [[0, 2, 3.0], [1, 7, 4.4], [2, 4, 5.0], [0, 11, 5.8]].forEach(([n, i, at]) => shot(c, hands[n], hits[i], TEAM[[4, 6, 8][n]].g, phase(lt, at, at + 0.7)));
    dust(c, X, Y, t, 60, '#ffd0a0', 0.3, 41, 1.4);
  }
  function a1Crash(b, c, t, S) {
    const { X, Y } = S, u = phase(t, 18.5, 24), lt = t - 18.5;
    const P = aim(mix3([-80, 90, 160], [-140, 80, 300], ease(u)), [80, 190, 1100], 0, { f: S.f });
    const items = rockyBase(b, c, P, X, Y, t, webState(N0, 2.9));
    const G = [120, 0, 1150], land = 2.7;
    const scatter = rise(lt, land, land + 0.7);
    for (let i = 0; i < 15; i++) {
      const p0 = marchPos(i, 6.5), dx = p0[0] - G[0], dz = p0[2] - G[2], d = hypot(dx, dz) || 1, push = scatter * max(0, 520 - d) * 0.9;
      const pose = push > 20 ? blend(cycle('walk', i * 0.3), 'kneel', min(1, push / 200)) : cycle('walk', 6.5 * 1.1 + i * 0.3);
      fig(items, indaver, b, P, { x: p0[0] + dx / d * push, y: 0, z: p0[2] + dz / d * push, yaw: PI / 2 - 0.15, scale: 1 }, pose, t);
    }
    [[4, -260, 820], [6, -120, 900], [8, -360, 980]].forEach(([j, x, z]) => fig(items, suits[j], b, P, { x, y: 0, z, yaw: faceTo([x, 0, z], G), scale: 1.05 }, idle(lt > land ? 'stand' : 'ready', t, j, 0.6), t));
    // the pilot climbs out
    let pilotHead = null;
    if (lt > 3.4) {
      const up = rise(lt, 3.4, 4.2), pose = track([[3.4, 'kneel'], [4.2, 'stand'], [4.5, 'victory', 1.2]], lt);
      fig(items, drifter, b, P, { x: G[0] - 90, y: -60 * (1 - up), z: G[2] - 60, yaw: faceTo([G[0], 0, G[2]], P.pos), scale: 1.05, out: o => { pilotHead = o.joints.head; } }, idle(pose, t, 9, 0.5), t);
    }
    paint(items);
    // the ship: tumbling down, smoke behind, then a wreck with a thin column of smoke
    const gq = P.proj([G[0] + 60, 30, G[2] + 40]);
    if (lt < land) {
      const k = lt / land, from = [-1400, 1500, 2600], pos = mix3(from, [G[0] + 60, 40, G[2] + 40], k * k), q = P.proj(pos);
      if (q) {
        const s = P.f / q[2] * 3.4;
        for (let i = 1; i < 16; i++) { const kk = max(0, k - i * 0.03), pp = P.proj(mix3(from, [G[0] + 60, 40, G[2] + 40], kk * kk)); if (pp) disc(c, pp[0], pp[1], (6 + i * 3) * P.f / pp[2] * 2, rgba('#3a3036', 0.5 * (1 - i / 16))); }
        craft(c, q[0], q[1], s, 0.7 + lt * 5, t);
      }
    } else if (gq) {
      const s = P.f / gq[2] * 3.4;
      craft(c, gq[0], gq[1], s, 0.25, t, 1, 1);
      smoke(c, gq[0], gq[1] - 10 * s, s * 0.9, t, 1);
      const imp = phase(lt, land, land + 1.6);
      if (imp < 1) { add(c, () => bloom(c, gq[0], gq[1], 220 * s * (0.4 + imp), '#ffb070', 0.6 * (1 - imp))); for (let k = 0; k < 3; k++) puffs(c, gq[0] + (k - 1) * 90 * s, gq[1] + 5, 60 * s, imp, 40 + k * 9, '#c89a74'); }
    }
    if (pilotHead) { const v = gate(lt, 4.4, 4.8, 5.2, 5.5); if (v > 0) { c.save(); c.globalAlpha *= v; label(c, pilotHead[0], pilotHead[1] - 50, 'LUCKY!', S.wide ? 44 : 38, gold); c.restore(); } }
    dust(c, X, Y, t, 70, '#ffd0a0', 0.3, 41, 1.4);
  }
  // the orb on its rock, the hands it turns away, and its flight to the drifter
  const ROCK = prism(0, 1000, 120, 150, 7, 777, '#4a3a5a', { top: '#7a6a8a', taper: 0.7 });
  function a1Orb(b, c, t, S) {
    const { X, Y } = S, u = phase(t, 24, 29.5), lt = t - 24;
    const P = aim(mix3([-460, 120, 300], [-260, 140, 420], ease(u)), [0, 200, 1000], 0, { f: S.f });
    const items = jagBase(b, c, P, X, Y, t, webState(N0, 2.9));
    items.push({ d: depthKey(P, ROCK.c), draw: () => drawMesh(b, P, ROCK.faces, { rim: '#ffc0e0' }) });
    const OP = [0, 230 + 10 * sin(t * 1.6), 1000];
    // three soldiers reach in turn; each is pushed back
    [[-220, 840, 0.4], [210, 860, 1.5], [40, 1240, 2.6]].forEach(([x, z, at]) => {
      const back = rise(lt, at + 0.8, at + 1.3), dx = x, dz = z - 1000, d = hypot(dx, dz);
      const pose = track([[at, 'walk'], [at + 0.5, 'point', 0.3], [at + 0.9, blend('stand', 'kneel', 0.55)]], lt);
      fig(items, indaver, b, P, { x: x + dx / d * 90 * back, y: 0, z: z + dz / d * 90 * back, yaw: faceTo([x, 0, z], [0, 0, 1000]), scale: 1 }, pose, t);
    });
    // the drifter walks in from the left
    let hand = null;
    if (lt > 2.6) {
      const w = rise(lt, 2.6, 4.2), at = mix3([-900, 0, 860], [-280, 0, 880], w), pose = lt < 4.2 ? cycle('walk', lt * 1.1) : track([[4.2, 'stand'], [4.6, 'point', 1]], lt);
      fig(items, drifter, b, P, { x: at[0], y: 0, z: at[2], yaw: faceTo(at, [0, 0, 1000]), scale: 1.05, out: o => { hand = o.joints.handR; } }, idle(pose, t, 9, 0.4), t);
    }
    paint(items);
    const oq = P.proj(OP);
    // the pushes: a soft ring from the orb each time a hand comes close
    [1.2, 2.3, 3.4].forEach(at => { const v = phase(lt, at, at + 0.9); if (v > 0 && v < 1 && oq) add(c, () => ring(c, oq[0], oq[1], 20 + 220 * ease(v), rgba(TEAM[0].g, 0.6 * (1 - v)), 4)); });
    if (oq) {
      const fly = rise(lt, 4.6, 5.4), to = hand || oq, p = curve([oq[0], oq[1]], [lerp(oq[0], to[0], 0.5), min(oq[1], to[1]) - 120], to, fly);
      const r = 22 * P.f / oq[2] * 1.4;
      orb(c, p[0], p[1], r, 0, t, 1, { halo: 0.8 + 0.6 * swell(lt, 4.8, 5.3, 5.4, 5.5) });
      add(c, () => pool(b, oq[0], oq[1] + 40, 80, 18, TEAM[0].g, 0.4 * (1 - fly)));
    }
  }
  function a1Wolf(b, c, t, S) {
    const { X, Y } = S, u = phase(t, 29.5, 34.5), lt = t - 29.5;
    const ang = -0.9 + 0.7 * ease(u), C0 = [0, 0, 950], P = aim([C0[0] + sin(ang) * 400, 110, C0[2] - cos(ang) * 400], [0, 110, 950], 0, { f: S.f });
    const items = jagBase(b, c, P, X, Y, t, webState(N0, 2.9));
    const A = [-90, 0, 950], B = [90, 0, 950], close = 1 - rise(lt, 3.0, 3.6);
    const end = lt > 3.6;
    const yA = end ? lerp(faceTo(A, B), faceTo(A, P.pos), rise(lt, 3.6, 4.1)) : faceTo(A, B), yB = end ? lerp(faceTo(B, A), faceTo(B, P.pos), rise(lt, 3.6, 4.1)) : faceTo(B, A);
    const pa = track([[0, 'ready'], [0.7, 'punch', 0.2], [1.2, 'ready'], [1.9, 'punch', 0.2], [2.4, 'kneel', 0.5], [3.4, 'stand'], [3.9, 'point', 2]], lt);
    const pb = track([[0, 'ready'], [0.4, 'leap', 0.2], [1.0, 'punch', 0.2], [1.6, 'ready'], [2.4, 'kneel', 0.5], [3.4, 'stand'], [3.9, 'point', 2]], lt);
    let hA = null, hB = null;
    fig(items, drifter, b, P, { x: A[0] - 30 * (1 - close), y: 0, z: A[2], yaw: yA, scale: 1.05, out: o => { hA = o.joints.handR; } }, idle(pa, t, 9, 0.4), t);
    fig(items, wolfman, b, P, { x: B[0] + 30 * (1 - close), y: 22 * gate(lt, 0.4, 0.6, 0.8, 1.0), z: B[2], yaw: yB, scale: 1.1, out: o => { hB = o.joints.handL; } }, idle(pb, t, 4, 0.4), t);
    paint(items);
    [0.85, 1.15, 2.05].forEach(at => { const v = phase(lt, at, at + 0.5); if (v > 0 && v < 1) { const q = P.proj([0, 120, 950]); if (q) add(c, () => { for (let k = 0; k < 14; k++) { const an = k / 14 * tau + at; disc(c, q[0] + cos(an) * 80 * v, q[1] + sin(an) * 60 * v, 2.5 * (1 - v), rgba('#ffe0b0', 1 - v)); } }); } });
    const both = lightUp(lt, 4.0, 4.8);
    if (hA && both > 0) { orb(c, hA[0], hA[1] - 34, 18, 0, t, both); }
    if (hB && both > 0) { orb(c, hB[0], hB[1] - 34, 18, 2, t, both); }
    if (hA && hB && both > 0) add(c, () => { bloom(c, (hA[0] + hB[0]) / 2, min(hA[1], hB[1]) - 60, 120, '#ffd0ff', 0.4 * both); });
  }
  function a1Blaster(b, c, t, S) {
    const { X, Y } = S, lt = t - 34.5;
    b.fillStyle = fade(b, 0, -Y, 0, Y, '#05061a', '#10183a', '#1a0e36'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    const P = deepCam(S, 0.1 * sin(t * 0.1), 0.3, 0, 600);
    stars(b, P, t, { X, Y, size: 1.2 });
    add(b, () => shafts(b, 0, Y * 1.1, { angle: -PI / 2, spread: 1.2, length: Y * 2.4, n: 9, width: 220, col: TEAM[0].g, a: 0.22 * lightUp(lt, 2, 4), t, seed: 4, motes: 60 }));
    // the blaster close up, then he raises it
    const bl = 1 - rise(lt, 2.4, 3.0), sc = (S.wide ? 2.0 : 1.5);
    if (bl > 0) {
      const spin = ease(phase(lt, 1.3, 2.6)) * tau * 2.5;
      blaster(c, -40 * sc, 40, sc, t, { a: bl, spin, orbIn: rise(lt, 0.4, 1.2), i: 0 });
      const v = gate(lt, 1.4, 1.7, 2.3, 2.6);
      if (v > 0) add(c, () => { for (let k = 0; k < 9; k++) { const an = k / 9 * tau + spin; glow(c, -70 * sc + cos(an) * 60 * sc, 32 + sin(an) * 60 * sc, 26, TEAM[0].g, 0.6 * v); } });
    }
    // the lion drawn over his body, then the suit
    const fa = rise(lt, 2.6, 3.2);
    if (fa > 0) {
      const ground = Y * 0.78, s = min(Y * 1.25, X * 1.5) / 185, pose = track([[2.6, 'stand'], [3.2, 'henshin', 1.4], [5.2, 'victory']], lt);
      const P2 = rig.flat(1400, ground), suitU = rise(lt, 3.9, 5.0);
      b.save(); b.globalAlpha *= fa * (1 - suitU);
      const o = drifter.draw(b, P2, { x: 0, y: 0, z: 0, yaw: 0.25, scale: s }, idle(pose, t, 9, 0.4), t);
      b.restore();
      b.save(); b.globalAlpha *= fa * suitU;
      const o2 = suits[0].draw(b, P2, { x: 0, y: 0, z: 0, yaw: 0.25, scale: s }, idle(pose, t, 9, 0.4), t);
      b.restore();
      const J = (o2 || o)?.joints;
      if (J) {
        const chain = ['head', 'chest', 'handL', 'chest', 'hips', 'footL', 'hips', 'footR', 'hips', 'chest', 'handR'].map(n => J[n]).filter(Boolean);
        const reach = phase(lt, 3.0, 4.2) * (chain.length - 1), fadeL = 1 - rise(lt, 5.0, 5.4);
        add(c, () => {
          for (let k = 1; k < chain.length; k++) {
            const v = clamp(reach - (k - 1), 0, 1); if (v <= 0) break;
            const e = [lerp(chain[k - 1][0], chain[k][0], v), lerp(chain[k - 1][1], chain[k][1], v)];
            line(c, [chain[k - 1], e], rgba(TEAM[0].g, 0.4 * fadeL), 10); line(c, [chain[k - 1], e], rgba(goldH, 0.9 * fadeL), 2.5);
            glow(c, chain[k - 1][0], chain[k - 1][1], 40, TEAM[0].g, 0.9 * fadeL);
          }
          // the sweep that builds the suit, bottom to top
          if (suitU > 0 && suitU < 1) { const yy = lerp(ground, ground - Y * 1.3, suitU); line(c, [[-180, yy], [180, yy]], rgba(goldH, 0.7 * (1 - suitU)), 3); bloom(c, 0, yy, 120, TEAM[0].g, 0.4 * (1 - suitU)); }
        });
        if (J.handR) blaster(c, J.handR[0], J.handR[1], 0.32 * s / 2.6, t, { a: fa, spin: t * 2, orbIn: 1, i: 0 });
      }
    }
  }
  const OUTLINE = [[1.25, 0.58], [1.38, 0.66], [1.48, 0.56], [1.42, 0.44], [1.3, 0.42], [1.22, 0.5]];
  function a1Nine(b, c, t, S) {
    const { X, Y } = S, u = phase(t, 40, 49), P = deepCam(S, -0.06 + 0.12 * u, S.wide ? 0.38 : 0.44, 0.02 * sin(t * 0.3), S.wide ? 430 : 470);
    const lit = CONST.map((_, j) => rise(t, 40.5 + j * 0.72, 41.5 + j * 0.72));
    const pls = CONST.map(C => placed(C, S.wide));
    const W = webState(N0, 2.9, pls.map((pl, j) => ({ d: pl.D, r: pl.sz * 1.7 * ease(lit[j]) })).filter(h => h.r > 0.01));
    space0(b, P, X, Y, t, '#04040f', '#0a0c26', '#150a2a', 0.7);
    stars(b, P, t, { X, Y, W });
    web(b, P, W, t, { X, Y });
    const cent = CONST.map((C, j) => constellation(c, P, C, pls[j], t, { draw: phase(t, 40.5 + j * 0.72, 41.5 + j * 0.72), lit: lit[j], a: 1, size: 1 }));
    cent.forEach((p, j) => { if (p && lit[j] > 0) orb(c, p[0], p[1], 14 * lit[j], j, t, lit[j] * (1 - rise(t, 48.1, 48.9))); });
    // the dim outline past the nine, no stars, one flicker
    const fl = gate(t, 47.4, 47.6, 47.8, 48.6) * (0.6 + 0.4 * sin(t * 40));
    if (fl > 0) {
      const q = OUTLINE.map(([az, el]) => sky(P, dirOf(S.wide ? az : az * 0.5 + 0.2, S.wide ? el : el + 0.5)));
      if (q.every(Boolean)) add(c, () => { line(c, q.concat([q[0]]), rgba('#c8ccd8', 0.35 * fl), 1.5); aura(c, q, '#c8ccd8', 0.12 * fl, 8); });
    }
    return { cent };
  }
  function a1Meteor(b, c, t, S) {
    const { X, Y } = S, u = phase(t, 49, 53), P = deepCam(S, 0.06 + 0.05 * u, S.wide ? 0.38 : 0.44, 0.02, S.wide ? 430 : 470);
    const pls = CONST.map(C => placed(C, S.wide));
    const W = webState(N0, 2.9, pls.map(pl => ({ d: pl.D, r: pl.sz * 1.7 })));
    space0(b, P, X, Y, t, '#04040f', '#0a0c26', '#150a2a', 0.7);
    stars(b, P, t, { X, Y, W });
    web(b, P, W, t, { X, Y });
    CONST.forEach((C, j) => constellation(c, P, C, pls[j], t, { lit: 1, a: 1 }));
    return {};
  }

  async function charge({ rotor }) {
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc, rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('kyuranger', 'after'), -120, -106, 240, 545);
    const sp = [stripePiece(sc, -1), stripePiece(sc, 1)];
    const wide = X > 700, kz = wide ? 0.42 : 0.5, kHome = wide ? [-X + 170, -Y + 150] : [-X + 120, -Y + 140];
    const S = { X, Y, f: wide ? 660 : 720, wide };
    const list = [[0, a1Deep], [6, a1Net, [0, -Y * 0.3]], [12, a1Rocky], [18.5, a1Crash], [24, a1Orb], [29.5, a1Wolf], [34.5, a1Blaster], [40, a1Nine], [49, a1Meteor]];
    let tailA = [[], []];

    await shoot(53000, safe('Act 1', (b, c, t) => {
      const enter = rise(t, 0, 2.4), kzNow = lerp(rect.width / 240 / k, kz, enter), kp = mix(start, kHome, enter);
      const res = shots(b, c, t, S, list) || {};
      // five lights from five constellations to the marks; nine orbs from the nine to the ring
      if (res.cent) {
        MARKS.forEach((j, m) => {
          const fu = phase(t, 47.8 + m * 0.14, 48.9 + m * 0.14), from = res.cent[j];
          if (!from || fu <= 0 || fu >= 1) return;
          const to = markAt(kp[0], kp[1], kzNow, m), ctl = [lerp(from[0], to[0], 0.4), min(from[1], to[1]) - Y * 0.3], p = curve(from, ctl, to, ease(fu));
          add(c, () => { glow(c, p[0], p[1], 60, TEAM[j].g, 0.9); disc(c, p[0], p[1], 4, white); });
        });
        res.cent.forEach((from, j) => {
          const fu = phase(t, 48.1 + j * 0.08, 49.0 + j * 0.08);
          if (!from || fu <= 0 || fu >= 1) return;
          const to = ringAt(kp[0], kp[1], kzNow, j), p = curve(from, [lerp(from[0], to[0], 0.6), from[1]], to, ease(fu));
          orb(c, p[0], p[1], lerp(14, 9 * kzNow + 2, fu), j, t, 1, { halo: 0.5 });
        });
      }
      const marks = MARKS.map((_, m) => rise(t, 48.8 + m * 0.14, 49.2 + m * 0.14)), orbs = TEAM.map((_, j) => rise(t, 49.0 + j * 0.08, 49.3 + j * 0.08));
      const keyA = 1 - rise(t, 52.2, 53);
      keyLight(c, kp, kzNow, t, { marks, orbs, cons: 0.35 * gate(t, 49.4, 50.2, 51.6, 52.4), a: keyA });
      place(key, kp[0], kp[1], kzNow, 0, keyA);
      // the key's stars give up two red glints; the meteor sweeps past and carries them away
      const born = rise(t, 49.6, 50.4), mU = phase(t, 50.2, 52.8);
      const mFrom = [X * 1.3, -Y * 0.95], mVia = [kp[0] + 380, kp[1] + 240], mTo = [X * 0.3, -Y * 0.05];
      const mp = curve(mFrom, mVia, mTo, ease(mU)), mNext = curve(mFrom, mVia, mTo, ease(min(1, mU + 0.02))), mDir = atan2(mNext[1] - mp[1], mNext[0] - mp[0]);
      const mS = lerp(1.3, 0.25, rise(t, 51.2, 52.8));
      if (mU > 0 && mU < 1) meteor(c, mp[0], mp[1], mS, mDir, t, 1 - rise(t, 52.4, 52.9));
      const catchU = rise(t, 50.9, 51.3);
      [-1, 1].forEach((sd, n) => {
        const home = [kp[0] + KSTAR[n ? 4 : 1][0] * kzNow, kp[1] + KSTAR[n ? 4 : 1][1] * kzNow - 40 * born], onM = [mp[0] + sd * 22 * mS, mp[1] - 14 * mS];
        const p = mix(home, onM, catchU), z = lerp(0.5, 1.2 * mS, catchU) * born;
        if (born > 0 && t < 52.8) {
          place(sp[n], p[0], p[1], max(0.01, z), mDir * catchU * 0.3, born * (1 - rise(t, 52.4, 52.8)));
          if (tailA[n][0] && hypot(tailA[n][0][0] - p[0], tailA[n][0][1] - p[1]) > 90) tailA[n].length = 0; tailA[n].unshift(p); tailA[n].length = min(tailA[n].length, 10);
          stripeGlow(c, p, max(0.3, z), born * (1 - rise(t, 52.4, 52.8)), catchU < 1 ? tailA[n] : null);
        } else place(sp[n], 0, 0, 0.01, 0, 0);
      });
      if (t > 52.2) full(c, X, Y, rgba(navy, 0.9 * rise(t, 52.2, 53)));
      // the reveal: the first shot opens out of the key's ring
      if (t < 2.2) {
        const rv = rise(t, 0.3, 2.2), r = lerp(30, hypot(X, Y) * 1.2, rv), ep = [kp[0], kp[1] + 14 * kzNow];
        c.save(); c.beginPath(); c.rect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6); c.arc(ep[0], ep[1], r, 0, tau, true); c.fillStyle = ink; c.fill('evenodd'); c.restore();
        add(c, () => ring(c, ep[0], ep[1], r, rgba(gold, 0.7 * (1 - rv)), 4));
      }
    })).finished;
    if (rotor.isConnected && !reduced()) {
      const veil = pageLayer();
      svgEl('rect', { width: '100%', height: '100%', fill: navy }, veil);
      veil.animate([{ opacity: 0.9 }, { opacity: 0.9, offset: 0.5 }, { opacity: 0 }], { duration: 900 }).finished.then(() => veil.remove(), () => veil.remove());
    }
  }

  // ================================= ACT 2: Relight (44 s) =================================
  // Set pieces, not a chase. The meteor carries the stripes through the dark under the web; it whips round a ringed
  // giant and changes course; the stripes hop off it across a grey lion of stepping-stone stars, relighting each one,
  // and the web tears round it; in an asteroid field Indaver gunships hold a ring round them until the nine streak in
  // and take their places on the rocks, and the ships pull back; a boulder closes in and a lucky ricochet off a pebble
  // sends the meteor clear; it dives into a giant Kyutama and finds a small sky inside; past a far moon a shape watches
  // from the horizon while a constellation with one empty place drifts by; the ruler's shadow leans over a planet and
  // nine lights push it back, tearing the web wide open.
  const pls2 = wide => CONST.map(C => placed(C, wide));
  const baseHoles = wide => pls2(wide).map(pl => ({ d: pl.D, r: pl.sz * 1.7 }));
  // the stripes on the meteor: one either side of its head
  const onMeteor = (mp, s, dir, a = 1) => [-1, 1].map(sd => { const nx = -sin(dir), ny = cos(dir); return [mp[0] + nx * sd * 22 * s - cos(dir) * 6 * s, mp[1] + ny * sd * 22 * s - sin(dir) * 6 * s, max(0.2, 1.15 * s), dir, a]; });
  function deepBack(b, c, P, S, t, W, nebA = 0.8, cA = 0.8) {
    space0(b, P, S.X, S.Y, t, '#04040f', '#0a0c26', '#150a2a', nebA);
    stars(b, P, t, { X: S.X, Y: S.Y, W });
    web(b, P, W, t, { X: S.X, Y: S.Y });
    CONST.forEach(C => constellation(b, P, C, placed(C, S.wide), t, { lit: 1 - covered(W, placed(C, S.wide).D), a: cA, size: 0.85 }));
  }
  function a2Ride(b, c, t, S) {
    const { X, Y } = S, P = deepCam(S, 0.25 - 0.1 * t, 0.3, 0, 520), rl = 0.16 * sin(t * 0.9);
    roll(b, c, rl);
    deepBack(b, c, P, S, t, webState(N0, 2.9, baseHoles(S.wide)));
    dust(c, X, Y, t * 6, 90, '#cfe0ff', 0.4, 9, 3);
    const mp = [lerp(-X * 0.2, X * 0.1, t / 3), Y * 0.1 + 30 * sin(t * 2)], dir = -0.18 + 0.1 * sin(t);
    meteor(c, mp[0], mp[1], 1.2, dir, t);
    return { st: onMeteor(mp, 1.2, dir), rl };
  }
  const SLING = [0, -200, 9000], SLR = 3400;
  function a2Sling(b, c, t, S) {
    const u = phase(t, 3, 10), rl = 0.22 * sin(u * PI) * (S.wide ? 1 : 0.7);
    const a = lerp(PI + 0.7, -0.9, ease(u)), M = [SLING[0] + 4600 * cos(a), SLING[1] + 900 * sin(a), SLING[2] + 4600 * sin(a)];
    const P = aim([0, 1100, 1200], mix3(SLING, M, 0.3), 0, { f: S.wide ? 560 : 640 });
    roll(b, c, rl);
    deepBack(b, c, P, S, t, webState(N0, 2.9, baseHoles(S.wide)), 0.6);
    const pq = P.proj(SLING), mq = P.proj(M), a2 = lerp(PI + 0.7, -0.9, ease(min(1, u + 0.01))), mn = P.proj([SLING[0] + 4600 * cos(a2), SLING[1] + 900 * sin(a2), SLING[2] + 4600 * sin(a2)]);
    const r = pq ? SLR * P.f / pq[2] : 0, mS = mq ? clamp(P.f * 2.0 / mq[2], 0.3, 1.6) : 0, dir = mq && mn ? atan2(mn[1] - mq[1], mn[0] - mq[0]) : 0;
    const behind = mq && pq && mq[2] > pq[2], hidden = behind && hypot(mq[0] - pq[0], mq[1] - pq[1]) < r * 0.98;
    if (pq) rings(b, pq[0], pq[1], r, -0.3, 'back', ['#a8d0e8', '#6a90b8', '#3a4a7a']);
    if (behind && mq && !hidden) meteor(b, mq[0], mq[1], mS, dir, t);
    if (pq) planet(b, pq[0], pq[1], r, ['#bfe8ff', '#4a7ac8', '#101a48'], [-0.5, -0.6], { bands: 12, atmo: '#9ad8ff', seed: 7 });
    if (pq) rings(b, pq[0], pq[1], r, -0.3, 'front', ['#a8d0e8', '#6a90b8', '#3a4a7a']);
    if (!behind && mq) meteor(c, mq[0], mq[1], mS, dir, t);
    // the turn: a trail of light bends round the planet's limb
    if (pq) add(c, () => glow(c, pq[0] - r * 0.4, pq[1] - r * 0.6, r * 1.2, '#7ac8ff', 0.15));
    return { st: mq ? onMeteor(mq, mS, dir, hidden ? 0 : 1) : null, rl };
  }
  // the grey lion as stepping stones, near enough to land on
  const STEP_C = [0, 300, 4200], STEP_S = 1500;
  const stepPt = j => [STEP_C[0] + CONST[0].pts[j][0] * STEP_S, STEP_C[1] + CONST[0].pts[j][1] * STEP_S, STEP_C[2] + (noise(j + 900) - 0.5) * 600];
  const hopAt = j => 10.7 + j * 0.62;
  function a2Step(b, c, t, S) {
    const u = phase(t, 10, 17), n = CONST[0].pts.length;
    const cur = clamp((t - 10.7) / 0.62, -1, n - 1);
    const focus = cur < 0 ? stepPt(0) : mix3(stepPt(clamp(floor(cur), 0, n - 1)), stepPt(clamp(floor(cur) + 1, 0, n - 1)), frac(max(0, cur)));
    const P = aim(mix3([-900, 500, 1200], [700, 600, 1500], ease(u)), mix3(STEP_C, focus, 0.5), 0, { f: S.wide ? 560 : 640 });
    const rl = -0.1 * sin(u * PI);
    roll(b, c, rl);
    const lionDir = norm(sub(STEP_C, P.pos)), tear = rise(t, 15.6, 16.8);
    deepBack(b, c, P, S, t, webState(N0, 2.9, baseHoles(S.wide).concat([{ d: lionDir, r: 0.9 * tear }])), 0.7, 0.35);
    // lines between landed stars, then the stars (grey until landed on)
    const q = CONST[0].pts.map((_, j) => P.proj(stepPt(j))), lit = q.map((_, j) => rise(t, hopAt(j), hopAt(j) + 0.3));
    add(c, () => {
      CONST[0].ln.forEach(([i0, j0]) => { const v = min(lit[i0], lit[j0]); if (v > 0 && q[i0] && q[j0]) { line(c, [q[i0], q[j0]], rgba(TEAM[0].g, 0.35 * v), 12); line(c, [q[i0], q[j0]], rgba(goldH, 0.85 * v), 2.4); } });
      q.forEach((p, j) => { if (!p) return; const s = P.f / p[2]; glow(c, p[0], p[1], 260 * s, lit[j] > 0 ? TEAM[0].g : '#7a7a8a', 0.3 + 0.6 * lit[j]); bloom(c, p[0], p[1], 90 * s * (0.6 + 0.4 * lit[j]) * (1 + 0.5 * swell(t, hopAt(j), hopAt(j) + 0.15, hopAt(j) + 0.3, hopAt(j) + 1)), lit[j] > 0 ? '#ffd8a0' : '#8a8a98', 0.4 + 0.6 * lit[j]); });
    });
    // the meteor waits off to the side, circling
    const mw = [STEP_C[0] - 2200 + 200 * cos(t * 1.4), STEP_C[1] + 900 + 100 * sin(t * 1.4), STEP_C[2] + 400 + 200 * sin(t * 1.4)], mq = P.proj(mw);
    const mS = mq ? clamp(P.f * 2 / mq[2], 0.3, 1.4) : 0;
    if (mq) meteor(c, mq[0], mq[1], mS, t * 1.4 + PI / 2, t, 1);
    // the stripes: off the meteor (11.7), hop star to star, back on at 16.4
    let st;
    if (t < 10.7 || t > 16.6 || !q[0]) st = mq ? onMeteor(mq, mS, t * 1.4 + PI / 2) : null;
    else {
      const j = clamp(floor(cur), -1, n - 1), v = ease(frac(max(0, cur)) * (cur < n - 1 ? 1 : 0)), from = j < 0 ? mq : q[j], to = cur < n - 1 ? q[j + 1] || from : from;
      const back = rise(t, 16.0, 16.6), mid = from && to ? [(from[0] + to[0]) / 2, min(from[1], to[1]) - 90] : null;
      const p = from && to ? curve([from[0], from[1]], mid, [to[0], to[1]], v) : [0, 0];
      const pp = back > 0 && mq ? mix(p, [mq[0], mq[1]], back) : p, s = to ? clamp(P.f * 2.2 / (to[2] || 2000), 0.4, 1.4) : 1;
      st = [[pp[0] - 16 * s, pp[1], s, 0.4, 1], [pp[0] + 16 * s, pp[1] + 4, s, -0.4, 1]];
    }
    return { st, rl };
  }
  // the asteroid field
  const AST = Array.from({ length: 64 }, (_, i) => {
    const a = noise(i + 1000) * tau, e = (noise(i + 1001) - 0.5) * 1.2, d = 700 + 2600 * noise(i + 1002);
    return { p: [cos(a) * cos(e) * d, sin(e) * d * 0.6, 3000 + sin(a) * cos(e) * d], r: 40 + 180 * noise(i + 1003) ** 2, seed: i * 17 + 1000, sp: (noise(i + 1004) - 0.5) * 0.4 };
  });
  function asteroid(c, x, y, r, seed, rot, L = [-0.6, -0.5], col = '#8a7a6a', a = 1) {
    if (r < 0.8 || a <= 0) return;
    c.save(); c.globalAlpha *= a;
    const pts = []; for (let i = 0; i < 14; i++) { const an = i / 14 * tau + rot, rr = r * (0.72 + 0.38 * noise(seed + i)); pts.push([x + rr * cos(an), y + rr * sin(an) * 0.86]); }
    poly(c, pts, fade(c, x + L[0] * r, y + L[1] * r, x - L[0] * r, y - L[1] * r, light(col, 0.35), col, deep(col, 0.75)));
    if (r > 6) for (let i = 0; i < 3; i++) { const cx = x + (noise(seed + 20 + i) - 0.5) * r, cy = y + (noise(seed + 30 + i) - 0.5) * r * 0.7, cr = r * (0.1 + 0.12 * noise(seed + 40 + i)); c.beginPath(); c.ellipse(cx, cy, cr, cr * 0.8, 0, 0, tau); c.fillStyle = rgba(deep(col, 0.6), 0.6); c.fill(); c.beginPath(); c.ellipse(cx - L[0] * cr * 0.25, cy - L[1] * cr * 0.25, cr * 0.8, cr * 0.6, 0, 0, tau); c.strokeStyle = rgba(light(col, 0.4), 0.4); c.lineWidth = max(0.5, cr * 0.18); c.stroke(); }
    c.restore();
  }
  function gunship(c, x, y, s, ang, t, a = 1) {
    if (a <= 0 || s <= 0.02) return;
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); c.globalAlpha *= a;
    poly(c, [[60, 0], [-30, -38], [-46, -30], [-24, 0], [-46, 30], [-30, 38]], fade(c, 0, -38, 0, 38, '#8a8e9a', '#3a3c46', '#101116'), rgba('#c8ccd8', 0.4), 1);
    poly(c, [[44, 0], [-6, -10], [-14, 0], [-6, 10]], fade(c, -14, 0, 44, 0, '#2a0a10', jm, jmH));
    c.restore();
    add(c, () => { glow(c, x + cos(ang) * 40 * s, y + sin(ang) * 40 * s, 36 * s, jmH, 0.7 * a * breathe(t, 3, 0.3)); glow(c, x - cos(ang) * 40 * s, y - sin(ang) * 40 * s, 30 * s, '#ff7a4a', 0.6 * a); });
  }
  const FIELD = [0, 0, 3000];
  const ninePlace = j => { const an = -PI / 2 + (j - 4) * 0.38, r = 520; return [FIELD[0] + r * cos(an) * 1.2, -120 + 90 * sin(j * 1.7), FIELD[2] + 300 + r * sin(an) * 0.4 - 200]; };
  function a2Stand(b, c, t, S) {
    const { X, Y } = S, u = phase(t, 17, 23.5), ang = -0.4 + 0.5 * ease(u);
    const P = aim([FIELD[0] + sin(ang) * 1250, 300, FIELD[2] - cos(ang) * 1250], [0, 60, FIELD[2]], 0, { f: S.wide ? 600 : 680 });
    deepBack(b, c, P, S, t, webState(N0, 2.9, baseHoles(S.wide).concat([{ d: dirOf(0, 0.42), r: 0.4 }])), 0.6);
    const items = [];
    for (const A of AST) {
      const p = [A.p[0] + 30 * sin(t * 0.2 + A.seed), A.p[1], A.p[2]], q = P.proj(p);
      if (!q || q[2] > 6000) continue;
      items.push({ d: q[2], draw: () => asteroid(q[2] < 1500 ? c : b, q[0], q[1], A.r * P.f / q[2], A.seed, t * A.sp, [-0.6, -0.5], tint('#8a7a6a', '#4a4a5a', clamp((q[2] - 1500) / 4000, 0, 0.8))) });
    }
    // gunships in a ring, pulling back at the end
    const back = rise(t, 21.6, 23.4);
    for (let i = 0; i < 8; i++) {
      const an = i / 8 * tau + 0.3, R = lerp(1000, 2900, back), p = [FIELD[0] + R * cos(an), 120 * sin(i * 2.1), FIELD[2] + R * sin(an) * 0.8], q = P.proj(p), cq = P.proj(FIELD);
      if (!q || !cq) continue;
      items.push({ d: q[2], draw: () => gunship(b, q[0], q[1], 1.4 * P.f / q[2], atan2(cq[1] - q[1], cq[0] - q[0]), t, 1 - back) });
    }
    // the nine streak in and land on rocks round the meteor
    TEAM.forEach((m, j) => {
      const land = 18.2 + j * 0.24, v = rise(t, land - 1, land), p = ninePlace(j), from = [p[0] * 4, p[1] + 1800, p[2] - 2200];
      if (v <= 0) return;
      const pos = mix3(from, p, v);
      if (v < 1) { const q = P.proj(pos), q0 = P.proj(mix3(from, p, max(0, v - 0.25))); if (q && q0) add(c, () => { line(c, [q0, q], rgba(m.g, 0.5), 8); bloom(c, q[0], q[1], 40, m.g, 0.9); }); return; }
      const rq = P.proj([p[0], p[1] - 25, p[2]]);
      items.push({ d: depthKey(P, p) + 1, draw: () => { if (rq) asteroid(b, rq[0], rq[1] + 6, 70 * P.f / rq[2], j * 31 + 1, 0, [-0.6, -0.5], '#6a5a4e'); } });
      fig(items, suits[j], b, P, { x: p[0], y: p[1], z: p[2], yaw: faceTo(p, FIELD) + 0.3, scale: 1.15 }, idle(track([[land, 'leap'], [land + 0.4, 'ready']], t), t, j, 0.6), t);
    });
    paint(items);
    const mq = P.proj(FIELD), mS = mq ? clamp(P.f * 2.2 / mq[2], 0.3, 1.4) : 0;
    if (mq) meteor(c, mq[0], mq[1], mS, -0.6 + 0.05 * sin(t), t, 1, { tail: 0.5 });
    dust(c, X, Y, t, 50, '#ffe0c0', 0.2, 31, 0.5);
    return { st: mq ? onMeteor(mq, mS, -0.6) : null };
  }
  function a2Miss(b, c, t, S) {
    const { X, Y } = S, lt = t - 23.5, P = deepCam(S, 0.3, 0.2, 0.05, 560);
    deepBack(b, c, P, S, t, webState(N0, 2.9, baseHoles(S.wide)), 0.5);
    // far rocks for depth
    for (let i = 0; i < 30; i++) asteroid(b, ((noise(i + 1100) * 2 - 1) * X * 1.2 - lt * 30 * (1 + noise(i + 1101))), (noise(i + 1102) * 2 - 1) * Y, 6 + 26 * noise(i + 1103), i + 1100, lt * 0.2, [-0.6, -0.5], '#4a4450');
    const hit = 1.5, bounce = phase(lt, hit, 4);
    const mp = lt < hit ? [lerp(-X * 0.9, -X * 0.05, lt / hit), lerp(Y * 0.2, 0, lt / hit)] : [lerp(-X * 0.05, X * 0.9, ease(bounce)), lerp(0, -Y * 0.7, ease(bounce))];
    const dir = lt < hit ? -0.2 : -0.7;
    // the pebble it glances off
    const pb = [-X * 0.02 + 30, 26 - 80 * rise(lt, hit, hit + 1.2)];
    asteroid(c, pb[0] + lt * 20, pb[1], 26, 1201, lt * 2, [-0.6, -0.5], '#8a7a6a');
    // the boulder that closes in from the left
    const bk = phase(lt, 0, 4), bx = lerp(-X * 1.6, -X * 0.05, ease(bk)), br = lerp(Y * 0.5, Y * 1.1, bk);
    meteor(c, mp[0], mp[1], 1.1, dir, t);
    asteroid(c, bx, Y * 0.35 + br * 0.5, br, 1301, lt * 0.15, [0.5, -0.6], '#7a6a5a');
    const sp = gate(lt, hit, hit + 0.1, hit + 0.3, hit + 0.9);
    if (sp > 0) add(c, () => { for (let k = 0; k < 16; k++) { const an = k / 16 * tau, d = 30 + 90 * phase(lt, hit, hit + 0.9); disc(c, pb[0] + cos(an) * d, pb[1] + sin(an) * d, 2.4, rgba('#ffe0b0', sp)); } bloom(c, pb[0], pb[1], 60, '#ffd090', 0.6 * sp); });
    const lv = gate(lt, hit + 0.5, hit + 0.9, hit + 2.0, hit + 2.4);
    if (lv > 0) { c.save(); c.globalAlpha *= lv; label(c, mp[0], mp[1] - 70, 'LUCKY!', S.wide ? 44 : 38, gold); c.restore(); }
    return { st: onMeteor(mp, 1.1, dir) };
  }
  // the dive into a giant Kyutama: outside the glass, through it, a small sky inside, out the other side
  function a2Dive(b, c, t, S) {
    const { X, Y } = S, lt = t - 27.5, P = deepCam(S, 0.1, 0.25, 0.05 * sin(t * 0.6), 560);
    const R0 = Y * 0.3, r = R0 * Math.exp(lt * 0.62), inside = rise(lt, 2.4, 3.1), out = rise(lt, 5.3, 6);
    if (inside < 1) {
      deepBack(b, c, P, S, t, webState(N0, 2.9, baseHoles(S.wide)), 0.6);
      b.save(); b.globalAlpha *= 1 - inside; orb(b, 0, -Y * 0.05, min(r, Y * 6), 0, t * 0.3, 1, { halo: 0.7 }); b.restore();
    }
    if (inside > 0) {
      b.save(); b.globalAlpha *= inside;
      const g = b.createRadialGradient(0, 0, 10, 0, 0, hypot(X, Y));
      g.addColorStop(0, '#6a1a22'); g.addColorStop(0.5, '#3a0a1a'); g.addColorStop(1, '#12040c'); b.fillStyle = g; b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
      add(b, () => { glow(b, -X * 0.3, -Y * 0.2, Y * 0.9, '#ff6a3a', 0.35); glow(b, X * 0.4, Y * 0.2, Y * 0.8, '#ffb040', 0.25); });
      b.fillStyle = rgba('#ffe8d0', 0.8); b.beginPath();
      for (let i = 0; i < 260; i++) { const an = noise(i + 1400) * tau + lt * 0.05, d = hypot(X, Y) * noise(i + 1401) ** 0.6, rr = 0.6 + 1.6 * noise(i + 1402) ** 3; b.rect(cos(an) * d - rr, sin(an) * d - rr, rr * 2, rr * 2); }
      b.fill();
      // the lion inside, big and lit
      const s = Y * 0.62, pts = CONST[0].pts.map(([x, y]) => [x * s * (S.wide ? 1.2 : 0.9), -y * s]);
      add(b, () => {
        for (const [i0, j0] of CONST[0].ln) { line(b, [pts[i0], pts[j0]], rgba(TEAM[0].g, 0.35), 14); line(b, [pts[i0], pts[j0]], rgba(goldH, 0.9), 2.6); }
        pts.forEach((p, j) => { glow(b, p[0], p[1], 70, TEAM[0].g, 0.8); disc(b, p[0], p[1], 4 + sin(t * 3 + j), white); });
      });
      // the glass from inside: the gold band across the top and a curved rim
      b.save(); b.translate(0, -Y * 1.6); b.rotate(0.1); b.beginPath(); b.ellipse(0, 0, X * 1.6, Y * 0.9, 0, 0.1 * PI, 0.9 * PI); b.lineWidth = Y * 0.07; b.strokeStyle = fade(b, -X, 0, X, 0, deep(gold, 0.3), goldH, gold); b.stroke(); b.restore();
      const v = b.createRadialGradient(0, 0, hypot(X, Y) * 0.6, 0, 0, hypot(X, Y)); v.addColorStop(0, rgba('#000000', 0)); v.addColorStop(1, rgba('#2a0a10', 0.85)); b.fillStyle = v; b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
      b.restore();
    }
    // the surface passing: soft rings of refraction
    for (const at of [2.5, 5.4]) { const v = phase(lt, at, at + 1); if (v > 0 && v < 1) add(c, () => { ring(c, 0, 0, hypot(X, Y) * v, rgba('#ffc0a0', 0.5 * (1 - v)), 30 * (1 - v) + 2); ring(c, 0, 0, hypot(X, Y) * v * 0.8, rgba(goldH, 0.35 * (1 - v)), 6); }); }
    if (out > 0) { b.save(); b.globalAlpha *= out; space0(b, P, X, Y, t, '#04040f', '#0a0c26', '#150a2a', 0.6); stars(b, P, t, { X, Y }); b.restore(); }
    const mp = [lerp(-X * 0.5, X * 0.25, ease(phase(lt, 0, 6))), lerp(Y * 0.3, -Y * 0.1, ease(phase(lt, 0, 6)))], mS = lerp(0.7, 1.2, phase(lt, 0, 3));
    meteor(c, mp[0], mp[1], mS, -0.35, t);
    return { st: onMeteor(mp, mS, -0.35) };
  }
  // a far moon with a shape watching from its horizon; a constellation drifts past with one empty place
  const LONE = [[-0.7, 0.3], [-0.3, 0.6], [0.2, 0.5], [0.6, 0.15], [0.3, -0.35], [-0.2, -0.3]];
  function a2Watch(b, c, t, S) {
    const { X, Y } = S, lt = t - 33.5, P = deepCam(S, -0.15 + 0.06 * lt / 4.5, 0.25, -0.04, 560);
    deepBack(b, c, P, S, t, webState(N0, 2.9, baseHoles(S.wide).concat([{ d: dirOf(0, 0.42), r: 0.5 }])), 0.6);
    const mR = Y * (S.wide ? 0.62 : 0.5), mc = [X * (S.wide ? 0.45 : 0.25) - lt * 14, Y * 0.62];
    planet(b, mc[0], mc[1], mR, ['#e8e4dc', '#9a968e', '#2a2830'], [-0.7, -0.5], { craters: 26, seed: 51, atmo: null });
    // the watcher, standing on the limb, no colour
    const la = -PI / 2 - 0.55, lp = [mc[0] + cos(la) * mR, mc[1] + sin(la) * mR], sV = lightUp(lt, 0.6, 1.8) * (1 - rise(lt, 3.8, 4.4));
    if (sV > 0) {
      add(b, () => { glow(b, lp[0] + 20, lp[1] - 10, 160, '#c8ccd8', 0.5 * sV); glow(b, lp[0], lp[1], 60, white, 0.4 * sV); });
      b.save(); b.translate(lp[0], lp[1]); b.rotate(la + PI / 2); b.globalAlpha *= sV;
      shadowMan.draw(b, rig.flat(1400, 0), { x: 0, y: 0, z: 0, yaw: -0.8, scale: S.wide ? 0.42 : 0.36 }, idle('stand', t, 3, 0.4), t);
      b.restore();
      
    }
    // the drifting constellation with an empty place (white, no team colour)
    const cc = [-X * 0.35 + lt * 26, -Y * 0.35], s = Y * 0.28, pts = LONE.map(([x, y]) => [cc[0] + x * s, cc[1] - y * s]), hole = 3;
    add(c, () => {
      for (let i = 1; i < pts.length; i++) line(c, [pts[i - 1], pts[i]], rgba('#d8dcef', i === hole || i - 1 === hole ? 0.12 : 0.5), 1.4);
      pts.forEach((p, i) => { if (i === hole) { ring(c, p[0], p[1], 8, rgba('#d8dcef', 0.35), 1.2); return; } glow(c, p[0], p[1], 24, '#d8dcef', 0.5); disc(c, p[0], p[1], 2.2, white); });
    });
    const mp = [lerp(X * 0.9, -X * 0.8, ease(phase(lt, 0, 4.5))), lerp(-Y * 0.05, Y * 0.05, lt / 4.5)];
    meteor(c, mp[0], mp[1], 0.9, PI + 0.05, t);
    return { st: onMeteor(mp, 0.9, PI + 0.05) };
  }
  function a2Ruler(b, c, t, S) {
    const { X, Y } = S, lt = t - 38, P = deepCam(S, 0.62, 0.36, 0, 540), push = rise(lt, 2.4, 4.6);
    const W = webState(N0, 2.9, baseHoles(S.wide).concat([{ d: N0, r: 1.4 * push }]));
    space0(b, P, X, Y, t, '#04040f', '#0a0c26', '#150a2a', 0.6);
    stars(b, P, t, { X, Y, W });
    const rq = sky(P, N0) || [0, -Y * 0.3];
    ruler(b, rq[0], rq[1] + Y * 0.1 - push * Y * 0.3, Y * (S.wide ? 0.62 : 0.5) * (1 - 0.35 * push), 0.95 * (1 - push), t, -0.25 * (1 - push));
    web(b, P, W, t, { X, Y });
    const pr = X * (S.wide ? 0.62 : 0.9), pc = [0, Y + pr * 0.55];
    planet(b, pc[0], pc[1], pr, ['#c8f0e0', '#3a8a8a', '#0a2a3a'], [0.3, -0.9], { bands: 6, atmo: '#a0f0e0', seed: 61 });
    // the nine lights rise round the planet's rim and push
    TEAM.forEach((m, j) => {
      const v = rise(lt, 1.0 + j * 0.14, 1.6 + j * 0.14), an = -PI / 2 + (j - 4) * 0.2, p = [pc[0] + cos(an) * pr * (1.06 + 0.25 * push), pc[1] + sin(an) * pr * (1.06 + 0.25 * push)];
      if (v > 0) add(c, () => { bloom(c, p[0], p[1], 40 + 30 * push, m.g, 0.9 * v); shafts(c, p[0], p[1], { angle: an, spread: 0.2, length: Y * 0.9 * push, n: 2, width: 40, col: m.g, a: 0.3 * push * v, t, seed: j, motes: 0 }); });
    });
    const mU = phase(lt, 3.6, 6), mp = [lerp(-X * 0.9, X * 0.2, ease(mU)), lerp(Y * 0.25, -Y * 0.25, ease(mU))], mS = lerp(1.0, 0.35, mU);
    if (mU > 0) meteor(c, mp[0], mp[1], mS, -0.45, t);
    return { st: mU > 0 ? onMeteor(mp, mS, -0.45) : null };
  }

  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y, place, shoot } = sc, sp = [stripePiece(sc, -1), stripePiece(sc, 1)];
    for (const p of pieces) p.style.visibility = 'hidden';
    const wide = X > 700, S = { X, Y, f: wide ? 660 : 720, wide };
    const list = [[0, a2Ride], [3, a2Sling], [10, a2Step], [17, a2Stand], [23.5, a2Miss], [27.5, a2Dive], [33.5, a2Watch], [38, a2Ruler]];
    const tails = [[], []];
    const job = shoot(duration, safe('Act 2', (b, c, ts) => {
      const t = ts * 44000 / duration;
      const res = shots(b, c, t, S, list) || {};
      const st = res.st;
      [0, 1].forEach(n => {
        const s = st && st[n];
        if (!s || s[4] <= 0) { place(sp[n], 0, 0, 0.01, 0, 0); tails[n].length = 0; return; }
        // the planes are rolled for a banking camera; the SVG is not, so turn the point by the same roll
        const rl = res.rl || 0, x = s[0] * cos(rl) - s[1] * sin(rl), y = s[0] * sin(rl) + s[1] * cos(rl);
        place(sp[n], x, y, s[2], s[3] + rl, s[4] * (1 - rise(t, 43.2, 44)));
        c.save(); c.rotate(-rl); if (tails[n][0] && hypot(tails[n][0][0] - x, tails[n][0][1] - y) > 90) tails[n].length = 0; tails[n].unshift([x, y]); tails[n].length = min(tails[n].length, 8); stripeGlow(c, [x, y], s[2], s[4], tails[n]); c.restore();
      });
      if (t < 1.0) full(c, X, Y, rgba(navy, 0.9 * (1 - rise(t, 0, 1.0))));
      if (t > 42.8) full(c, X, Y, rgba(navy, rise(t, 42.8, 44)));
    }), () => { for (const p of pieces) p.style.visibility = ''; });
    return job.stop;
  }

  // ================================= ACT 3: The Observatory (48 s) =================================
  // Night on a high plateau: the meteor comes down beside an observatory and the stripes climb out of the crater
  // glowing. Inside, the robot stands on the floor's gold rings under a closed dome; the shutters slide open on a
  // netted sky; the nine stand in a ring round the robot and each one's orb rises to its constellation; stars trace the
  // two forearms; the first stripe locks on with a spin and a click, the second overshoots, glances off the gauntlet's
  // rim and drops in; the dome folds all the way back and the last of the web burns away, the whole sky lit; the key
  // comes in, its six stars light, then its marks, and nine orbs settle round its ring; low on the horizon one star
  // blinks once and stays dark.
  const RB = [0, 0, 300], RH = 520, DR = 1500, WH = 140, RING9 = 400;
  const ARM = [[-87, 39], [87, 39]];
  const ASTAR = [[-22, -34], [20, -30], [-24, 0], [22, 2], [-18, 36], [18, 40]], ALN = [[0, 1], [1, 3], [3, 5], [5, 4], [4, 2], [2, 0], [2, 3]];
  function domeFaces(open, col, out = []) {
    const NM = 28, NB = 8;
    for (let m = 0; m < NM; m++) for (let k = 0; k < NB; k++) {
      const p0 = m / NM * tau, p1 = (m + 1) / NM * tau, t0 = k / NB * PI / 2, t1 = (k + 1) / NB * PI / 2;
      const P_ = (th, ph) => [DR * cos(th) * sin(ph), WH + DR * sin(th), DR * cos(th) * cos(ph)];
      const pts = [P_(t0, p0), P_(t0, p1), P_(t1, p1), P_(t1, p0)];
      const cx = (pts[0][0] + pts[1][0] + pts[2][0] + pts[3][0]) / 4;
      if (abs(cx) < open / 2) continue;
      out.push({ p: pts, col: (m + k) % 2 ? col : tint(col, '#000000', 0.08) });
    }
    for (let m = 0; m < NM; m++) {
      const p0 = m / NM * tau, p1 = (m + 1) / NM * tau, a = [DR * sin(p0), 0, DR * cos(p0)], b2 = [DR * sin(p1), 0, DR * cos(p1)];
      out.push({ p: [a, b2, [b2[0], WH, b2[2]], [a[0], WH, a[2]]], col: deep(col, 0.25) });
    }
    return out;
  }
  const MOUNT = Array.from({ length: 140 }, (_, i) => 0.012 + 0.05 * noise(i * 0.7 + 3000) * (0.5 + 0.5 * sin(i * 0.21)));
  function mountains(b, P, X, Y, col) {
    const pts = [];
    for (let i = 0; i < 140; i++) { const q = farPoint(P, i / 140 * tau, MOUNT[i]); if (q && abs(q[0]) < X * 3) pts.push(q); }
    if (pts.length < 2) return;
    pts.sort((A, B) => A[0] - B[0]);
    poly(b, [[pts[0][0], Y * 2], ...pts, [pts[pts.length - 1][0], Y * 2]], fade(b, 0, P.horizon - 80, 0, P.horizon + 40, light(col, 0.15), col, deep(col, 0.5)));
  }
  function floorDisc(b, P, t, glowA) {
    const pts = Array.from({ length: 48 }, (_, i) => [DR * sin(i / 48 * tau), 0, DR * cos(i / 48 * tau)]);
    sface(b, P, pts, q => vfade(b, q, '#20263c', '#141828', '#0a0c16'));
    for (const r of [260, 420, 700, 1000, 1300]) space.ringOn(b, P, RB[0], RB[2] - (r > 300 ? 300 : 0), r, rgba(gold, 0.5), r === 420 ? 3 : 1.6, 1, 64);
    for (let k = 0; k < 9; k++) { const an = k / 9 * tau; seg(b, P, [sin(an) * 440, 1, 300 + cos(an) * 440], [sin(an) * 1280, 1, 300 + cos(an) * 1280], rgba(goldH, 0.28), 1.4); }
    const q = P.proj(RB);
    if (q) pool(b, q[0], q[1], 420 * P.f / q[2], 110 * P.f / q[2], '#ffd890', 0.25 + 0.35 * glowA);
  }

  async function land({ robot }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc;
    const frame = vector(root.SentaiRobot.render(37), -200, -223, 400, 560), sp = [stripePiece(sc, -1), stripePiece(sc, 1)];
    const key = vector(root.SentaiKeys.renderKey('kyuranger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, kz = 0.42, keyAt = [wide ? -min(X - 160, 380) : -X * 0.4, wide ? -Y + 230 : -Y * 0.35], f = wide ? 620 : 680;
    const pls = pls2(wide), holes0 = baseHoles(wide);
    const lockA = 22.6, lockB = 25.4, glowCalm = calm(0.6);
    const tails = [[], []];

    await shoot(48000, safe('Act 3', (b, c, t) => {
      const fadeOut = rise(t, 43.5, 48), show = 1 - fadeOut;
      b.globalAlpha = c.globalAlpha = show;
      const outside = t < 5;
      // ---- the camera ----
      let P;
      if (outside) { const u = rise(t, 0, 5); P = aim(mix3([-2700, 260, -3900], [-2300, 200, -3500], u), mix3([400, 800, 0], [600, 500, -600], u), 0, { f }); }
      else if (t < 11) { const u = rise(t, 5, 11); P = aim(mix3([0, 150, -1150], [-120, 170, -1000], u), mix3([0, 620, 600], [0, 560, 500], u), 0, { f }); }
      else if (t < 16.5) { const u = rise(t, 11, 16.5); P = aim(mix3([-120, 170, -1000], [160, 150, -900], u), [0, 480, 400], 0, { f }); }
      else if (t < 26) { const u = rise(t, 16.5, 21); P = aim(mix3([160, 150, -900], [40, 230, -420], u), mix3([0, 480, 400], [0, 300, 300], u), 0, { f }); }
      else if (t < 31) { const u = rise(t, 26, 31); P = aim(mix3([40, 230, -420], [0, 110, -1250], u), mix3([0, 300, 300], [0, 680, 600], u), 0, { f }); }
      else { const u = rise(t, 31, 40); P = aim(mix3([0, 110, -1250], [0, 150, -1500], u), mix3([0, 680, 600], [0, 440, 300], u), 0, { f }); }

      // ---- the sky, the web and the nine constellations ----
      const lit = TEAM.map((_, j) => rise(t, 12.3 + j * 0.42, 12.9 + j * 0.42));
      const burn = rise(t, 27.5, 31);
      const W = webState(N0, 2.9, holes0.map((h, j) => ({ d: h.d, r: h.r * (0.6 + 0.6 * lit[j]) })).concat([{ d: [0, 1, 0], r: burn * 3.2 }, { d: N0, r: burn * 3.2 }]));
      const scene = (B, C, tt) => {
        space0(B, P, X, Y, tt, '#04040f', '#0a0c26', '#1a1040', 0.5 + 0.4 * burn);
        stars(B, P, tt, { X, Y, W, size: 1.1 });
        CONST.forEach((Cn, j) => constellation(B, P, Cn, pls[j], tt, { lit: max(lit[j], 0.15 * (1 - covered(W, pls[j].D))), a: 0.9 }));
        web(B, P, W, tt, { X, Y });
        if (burn > 0 && burn < 1) add(B, () => { const q = sky(P, [0, 1, 0]) || [0, -Y]; glow(B, q[0], q[1], Y * 2 * burn, '#ff9a4a', 0.12 * (1 - burn)); });
        mountains(B, P, X, Y, '#1a1630');
      };
      if (outside) {
        // ---- outside: the plateau, the dome, the crash ----
        groundSky(b, P, X, Y, ['#04040f', '#0c1030', '#2a2050'], ['#0a0a14', '#1a1828', '#3a3048']);
        scene(b, c, t);
        sface(b, P, [[-3e4, 0, -2e4], [3e4, 0, -2e4], [3e4, 0, 4e4], [-3e4, 0, 4e4]], q => vfade(b, q, '#0a0a14', '#16142a', '#2a2440'));
        drawMesh(b, P, domeFaces(0, '#b8bccc'), { L: norm([-0.5, 0.6, -0.6]), rim: '#e0e8ff' });
        const slit = P.proj([0, WH + DR, 0]), slit2 = P.proj([0, WH + 200, -DR * 0.99]);
        if (slit && slit2) line(b, [slit, slit2], rgba('#20243a', 0.9), 10);
        const I = [1700, 0, -1500], from = [-3200, 5200, 2600], mu = phase(t, 0.3, 2.5), iq = P.proj(I);
        if (mu > 0 && mu < 1) {
          const pos = mix3(from, I, mu * mu), q = P.proj(pos), qn = P.proj(mix3(from, I, min(1, mu * mu + 0.02)));
          if (q && qn) meteor(c, q[0], q[1], clamp(P.f * 3.5 / q[2], 0.3, 1.6), atan2(qn[1] - q[1], qn[0] - q[0]), t);
        }
        if (iq && t > 2.5) {
          const imp = phase(t, 2.5, 4.6), s = P.f / iq[2];
          add(c, () => { bloom(c, iq[0], iq[1], 900 * s * (0.3 + imp), '#ffb070', 0.6 * (1 - imp)); glow(c, iq[0], iq[1] - 20 * s, 300 * s, '#ff7a3a', 0.4); });
          for (let j = 0; j < 4; j++) puffs(c, iq[0] + (j - 1.5) * 160 * s, iq[1], 160 * s, imp, 60 + j * 5, '#6a5a70');
          smoke(c, iq[0], iq[1], s * 3, t, 0.6, 5);
        }
      } else {
        // ---- inside the observatory ----
        const open = t < 27 ? 760 * rise(t, 6, 9.5) : lerp(760, 3200, rise(t, 27, 30.5));
        scene(b, c, t);
        sface(b, P, [[-3e4, -2, -2e4], [3e4, -2, -2e4], [3e4, -2, 4e4], [-3e4, -2, 4e4]], q => vfade(b, q, '#0a0a14', '#16142a', '#2a2440'));
        drawMesh(b, P, domeFaces(open, '#3a4260'), { L: norm([0.2, -0.6, 0.6]), both: true, rim: '#9ab0ff', fog: ['#0a0c18', 800, 3000, 0.5] });
        // lamps round the wall top
        add(b, () => { for (let i = 0; i < 40; i++) { const an = i / 40 * tau, q = P.proj([DR * 0.98 * sin(an), WH - 10, DR * 0.98 * cos(an)]); if (q) glow(b, q[0], q[1], 30 * P.f / q[2] * 3, '#ffd890', 0.5); } });
        floorDisc(b, P, t, rise(t, lockB, lockB + 2));
      }

      // ---- the robot ----
      const feet = !outside ? P.proj(RB) : null;
      let fr = null;
      if (feet) {
        const zr0 = (RH / 540) * P.f / feet[2], x0 = feet[0], y0 = feet[1] - 312 * zr0;
        const fx = (m.e + 200 * m.a) / k - X, fy = (m.f + 223 * m.d) / k - Y, fz = m.a / k;
        fr = [lerp(x0, fx, fadeOut), lerp(y0, fy, fadeOut), lerp(zr0, fz, fadeOut)];
        place(frame, fr[0], fr[1], fr[2], 0, rise(t, 5, 5.8) * show + fadeOut);
      } else place(frame, 0, 0, 0.01, 0, 0);
      if (fadeOut > 0) b.globalAlpha = c.globalAlpha = show;

      // ---- the nine, in a ring round the robot; each one's orb rises to its constellation ----
      if (!outside) {
        const items = [], front = [], heads = [];
        TEAM.forEach((mm, j) => {
          const an = PI + (j - 4) * 0.62, p = [RB[0] + sin(an) * RING9, 0, RB[2] + cos(an) * RING9], arrive = rise(t, 10.4 + j * 0.12, 11.2 + j * 0.12);
          if (arrive <= 0) return;
          const pose = track([[10.4, 'leap'], [11.4, 'ready'], [12.2 + j * 0.42, 'point', 0.8], [13.6 + j * 0.42, 'ready'], [30.4, 'victory']], t);
          const ctx = p[2] < RB[2] ? c : b, place3 = { x: p[0], y: 260 * (1 - arrive), z: p[2], yaw: faceTo(p, [P.pos[0], 0, P.pos[2]]) * 0.6 + faceTo(p, RB) * 0.4, scale: 0.72, out: o => { heads[j] = o.joints.handR || o.joints.head; } };
          (ctx === c ? front : items).push({ d: depthOf(P, place3), draw: () => { const o = suits[j].draw(ctx, P, place3, idle(pose, t, j, 0.5), t); if (o) place3.out(o); } });
          const q = P.proj(p);
          if (q) pool(b, q[0], q[1], 90 * P.f / q[2], 24 * P.f / q[2], mm.g, 0.4 * arrive);
        });
        paint(items); paint(front);
        TEAM.forEach((mm, j) => {
          const u = phase(t, 12.2 + j * 0.42, 12.9 + j * 0.42), h = heads[j], tgt = sky(P, pls[j].D);
          if (!h || u <= 0 || u >= 1 || !tgt) return;
          const p = curve(h, [h[0], lerp(h[1], tgt[1], 0.7)], [tgt[0], tgt[1]], ease(u));
          orb(c, p[0], p[1], lerp(10, 16, u), j, t, 1);
        });
      }

      // ---- the arm constellations, then the stripes ----
      if (fr) {
        const [fx0, fy0, z] = fr, arms = ARM.map(([ax, ay]) => [fx0 + ax * z, fy0 + ay * z]);
        const draw = phase(t, 17.4, 20.6), fill = gate(t, lockA, lockA + 0.4, lockB + 1.2, lockB + 3);
        add(c, () => arms.forEach((A, n) => {
          const pts = ASTAR.map(([dx, dy]) => [A[0] + (n ? -dx : dx) * z * 1.1, A[1] + dy * z * 1.1]), reach = draw * ALN.length, sv = (1 - rise(t, 31, 33)) * show;
          ALN.forEach(([i0, j0], q) => { const v = clamp(reach - q, 0, 1); if (v <= 0) return; const e = [lerp(pts[i0][0], pts[j0][0], v), lerp(pts[i0][1], pts[j0][1], v)]; line(c, [pts[i0], e], rgba('#ff6a4a', (0.3 + 0.4 * fill) * sv), 6 * z + 2); line(c, [pts[i0], e], rgba(goldH, (0.7 + 0.3 * fill) * sv), 1.6); });
          pts.forEach((p, q) => { const v = rise(t, 17.2 + q * 0.3, 17.6 + q * 0.3); if (v > 0) { glow(c, p[0], p[1], 30 * z + 6, '#ff8a5a', 0.8 * v * sv); disc(c, p[0], p[1], 2.4, rgba(white, v * sv)); } });
        }));
        // stripes: hovering over the floor, then in; the first spins and clicks, the second glances off the rim
        [0, 1].forEach(n => {
          const tgt = arms[n], hoverP = [fx0 + (n ? 1 : -1) * 260 * z, fy0 + 330 * z + 14 * sin(t * 2 + n)];
          const go = n === 0 ? phase(t, 20.8, lockA) : phase(t, 22.8, 24.3);
          let p, rot = 0, a = rise(t, 15.5, 16.5);
          if (go <= 0) p = hoverP;
          else if (n === 0) { p = curve(hoverP, [hoverP[0] - 140 * z, tgt[1] - 160 * z], tgt, ease(go)); rot = (1 - ease(go)) * tau * 2; }
          else {
            // overshoot past the arm and off the rim, then drop in
            const over = [tgt[0] + 70 * z, tgt[1] - 40 * z], hop = [tgt[0] + 20 * z, tgt[1] - 110 * z];
            if (t < 24.3) p = curve(hoverP, [hoverP[0] + 120 * z, tgt[1] - 200 * z], over, ease(go));
            else if (t < lockB) { const v = phase(t, 24.3, lockB); p = curve(over, hop, tgt, v); rot = sin(v * PI) * 0.9; }
            else p = tgt;
            if (t > 24.2 && t < 24.6) add(c, () => { for (let q = 0; q < 10; q++) { const an = q / 10 * tau, d = 40 * phase(t, 24.2, 24.6) * z; disc(c, over[0] + cos(an) * d, over[1] + sin(an) * d, 1.8, rgba('#ffe0b0', 1 - phase(t, 24.2, 24.6))); } });
          }
          const locked = t >= (n ? lockB : lockA), alpha = a * show + (locked ? fadeOut : 0);
          if (locked) p = tgt;
          place(sp[n], p[0], p[1], max(0.01, z), rot, alpha);
          if (tails[n][0] && hypot(tails[n][0][0] - p[0], tails[n][0][1] - p[1]) > 90) tails[n].length = 0;
          tails[n].unshift(p); tails[n].length = min(tails[n].length, 9);
          if (!locked) stripeGlow(c, p, z, a * show, go > 0 ? tails[n] : null);
          // the click: a ring and short ticks round the dial-like spin
          const ck = phase(t, n ? lockB : lockA, (n ? lockB : lockA) + 1.1);
          if (ck > 0 && ck < 1) add(c, () => { ring(c, tgt[0], tgt[1], (20 + 90 * ease(ck)) * z + 4, rgba(goldH, 0.8 * (1 - ck)), 3); for (let q = 0; q < 12; q++) { const an = q / 12 * tau + ck; line(c, [[tgt[0] + cos(an) * 30 * z, tgt[1] + sin(an) * 30 * z], [tgt[0] + cos(an) * 44 * z, tgt[1] + sin(an) * 44 * z]], rgba(gold, 0.9 * (1 - ck)), 2); } glow(c, tgt[0], tgt[1], 120 * z, '#ff6a4a', 0.6 * (1 - ck)); });
        });
        const lv = gate(t, lockB + 0.2, lockB + 0.6, lockB + 1.6, lockB + 2.1);
        if (lv > 0) { c.save(); c.globalAlpha *= lv; label(c, arms[1][0] + 60 * z, arms[1][1] - 120 * z, 'LUCKY!', wide ? 40 : 34, gold); c.restore(); }
        // the robot powers up after the second lock: a calm glow that builds and holds
        const pw = glowCalm(lightUp(t, lockB + 0.3, lockB + 2.5) * show, t);
        if (pw > 0.01) add(c, () => { for (const A of arms) bloom(c, A[0], A[1], 60 * z, '#ff5a4a', 0.5 * pw); });
      } else { place(sp[0], 0, 0, 0.01, 0, 0); place(sp[1], 0, 0, 0.01, 0, 0); }
      if (outside) {
        // the stripes climb out of the crater and hover
        const iq = P.proj([1700, 160, -1500]);
        [0, 1].forEach(n => { const a = rise(t, 3.0, 3.8); if (iq && a > 0) { const p = [iq[0] + (n ? 1 : -1) * 34, iq[1] - 50 * a + 8 * sin(t * 2 + n)]; place(sp[n], p[0], p[1], 0.9, 0, a); stripeGlow(c, p, 0.9, a); } else place(sp[n], 0, 0, 0.01, 0, 0); });
      }

      // ---- the whole sky lit: a soft gold that builds and holds ----
      if (burn > 0) wash(c, X, Y, '#ffd890', 0.12 * swell(t, 29, 31.5, 34, 38) * show);
      // ---- the key: its six stars, its marks, nine orbs round the ring; one star at the horizon blinks once ----
      const keyA = rise(t, 31.4, 32.4) * show;
      place(key, ...keyAt, kz, 0, keyA);
      if (keyA > 0) keyLight(c, keyAt, kz, t, { cons: phase(t, 32.6, 35), marks: MARKS.map((_, j) => rise(t, 35.2 + j * 0.16, 35.6 + j * 0.16)), orbs: TEAM.map((_, j) => rise(t, 36.2 + j * 0.12, 36.6 + j * 0.12)), a: keyA });
      if (!outside) {
        const hq = farPoint(P, 0.55, 0.035);
        if (hq) { const bl = gate(t, 38.4, 38.6, 38.8, 39.6); add(c, () => { if (bl > 0) bloom(c, hq[0], hq[1], 26, '#dfe4f0', 0.7 * bl); disc(c, hq[0], hq[1], 1.6, rgba('#7a7a88', 0.8 * rise(t, 38, 38.4) * show)); }); }
      }
      const call = gate(t, 39.6, 40.2, 42, 42.8);
      if (call > 0) { c.save(); c.globalAlpha *= call; label(c, wide ? min(X * 0.45, 420) : 0, wide ? -Y * 0.6 : -Y * 0.68, 'KYURANGER!', wide ? 58 : 46, white); c.restore(); }
      if (t < 1.2) full(c, X, Y, rgba(navy, 1 - rise(t, 0, 1.2)));
      // the cut inside opens out of a star
      if (t > 5 && t < 6.1) { const u = ease(phase(t, 5, 6.1)); c.save(); c.beginPath(); c.rect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6); c.arc(0, -Y * 0.3, 6 + u * hypot(X, Y) * 1.3, 0, tau, true); c.fillStyle = ink; c.fill('evenodd'); c.restore(); }
    })).finished;
  }

  const flight = { duration: 44000, wake: false, trail, land };
  themes.kyuranger = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
