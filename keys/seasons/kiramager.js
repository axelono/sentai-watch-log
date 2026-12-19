// Mashin Sentai Kiramager (2020) — Drawn in Light. Premise only (the first episode and the starting device):
// Crystalia, a world of living gems, is swallowed by the darkness of the Yodonheim empire, and its princess escapes to
// Earth with the Kiramai Stones, cut gems that came to life. On Earth the stones choose partners with a strong inner
// shine, who change by fitting their stone into a Kiramai Changer. In episode 1 an art student's drawings come to
// life: the red stone turns his sketch of a fire truck into its body, and he draws vehicle forms for the other four
// (a medical helicopter, a jet, a sports car and an excavator). The enemy's monster has a tap for a head; it sprays
// black sludge over the town and grunts rise out of the puddles; the tap is turned shut.
// Axel picked main images A (drawing in light: one unbroken glowing line sketches things in mid-air and they fill in
// as shaded, faceted shapes; the same line carries the part and ends by lighting the robot and signing the corner)
// and B (shine against darkness: sludge dims every place and each act turns a dim place bright), with the stones as
// small characters with eyes, and all act options except the third extra-ranger hint. Normal key size; Act 2 is set
// pieces, not a chase. The extra ranger is only hinted, with no colour or identity: a sixth outline that is started
// and left unfinished, and a sixth glint far off in the dark that hides.
// Kept apart from Flashman and Goggle-V (no crystal caves or prisms: the gems are characters, not scenery), Go-onger
// (no glassy world sheets; the vehicles are drawn, not travellers between worlds), Fiveman (no paper or pencils: the
// drawing is light in the air), GoGoFive (daylight, no fires or rescue) and the car keys (no race or garage).
// Part 41, the ignition lights (a green visor strip and amber lights on the chest, the belly, the shins and the feet),
// is the last part: in Act 3 the line carries it to the robot and lights it in a slow wave, and the robot is complete.
// The launch is Zenkaiger's, so the robot stays standing. Built with the figure rig and soft light; no flashes.
(function (root) {
  'use strict';
  const { themes, lerp, clamp, mix: tint, pageLayer, svgEl } = root.SentaiKeyTurnKit;
  const K = root.SentaiKeyTurnKit.canvas;
  const { tau, phase, rise, gate, noise, mix, line, poly, disc, fade, glow, theatre, label, ease, frac,
    rgba, light, deep, curve, ramp, ribbon, space, rig, soft } = K;
  const { aim, face, seg, vfade, paint, depthKey, farPoint, clipNear, area, solid, blocks, inView } = space;
  const { figure, track, idle, cycle, depthOf, sym } = rig;
  const { bloom, aura, shafts, pool, wash, lightUp, swell, breathe, calm } = soft;
  const { sin, cos, PI, min, max, floor, hypot, abs, atan2, sqrt } = Math;
  const white = '#ffffff', ink = '#0a0612', navy = '#0b0a1c';
  const MAG = '#C2357F', magH = '#ff9ccc', magD = '#3e0a26', CYAN = '#5FD9F2', cyanH = '#e4fdff', cyanD = '#0b5470';
  const AMBER = '#ffa53a', amberH = '#fff3c4', LIME = '#4fe07a', limeH = '#d7ffd9';
  const SL = ['#040108', '#1c0b24', '#5a2a6e'], slHi = '#b48ad0';
  // the five, in the order they are drawn into being; mark is their place on the key (red in the middle)
  const TEAM = [
    { id: 'red', g: '#ff3d3a', h: '#ffc4ac', d: '#6a0810', veh: 'truck', mark: 2 },
    { id: 'pink', g: '#ff62b2', h: '#ffd8ee', d: '#760f46', veh: 'heli', mark: 4 },
    { id: 'blue', g: '#2e86ff', h: '#c6e2ff', d: '#0a267a', veh: 'jet', mark: 3 },
    { id: 'green', g: '#27cf66', h: '#c6ffd6', d: '#07521f', veh: 'car', mark: 0 },
    { id: 'yellow', g: '#ffc21f', h: '#fff2b0', d: '#7a4600', veh: 'digger', mark: 1 },
  ];
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const full = (c, X, Y, col) => { c.fillStyle = col; c.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6); };
  const add = (c, fn) => { c.save(); c.globalCompositeOperation = 'lighter'; try { fn(); } finally { c.restore(); } };
  const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cen3 = ps => { let x = 0, y = 0, z = 0; for (const p of ps) { x += p[0]; y += p[1]; z += p[2]; } return [x / ps.length, y / ps.length, z / ps.length]; };
  const tone = (col, k) => k > 1 ? light(col, min(0.85, k - 1)) : deep(col, clamp((1 - k) * 0.85, 0, 0.95));
  const tone3 = (T, k) => k > 0.75 ? tint(T.g, T.h, (k - 0.75) * 2.2) : tint(T.d, T.g, max(0, k) / 0.75);
  let SUN = unit([0.45, 0.75, -0.5]);

  // Every act's draw runs inside this: a frame that throws is skipped (and reported once) instead of stopping the act.
  // The extra restores only unwind the broken frame's saves: the canvas's pixel scale sits under the first save.
  function safe(name, draw) {
    let told = false;
    return (b, c, t) => {
      b.save(); c.save();
      try { draw(b, c, t); } catch (e) {
        if (!told) { told = true; root.console?.warn?.('Kiramager: skipped a frame in ' + name, e); }
      }
      for (let i = 0; i < 64; i++) { b.restore(); c.restore(); }
    };
  }
  // The shot running at t: [start, draw] pairs; draw(b, c, t, u, S, len) gets its own clock u.
  function shots(b, c, t, S, list) {
    let i = 0;
    while (i + 1 < list.length && t >= list[i + 1][0]) i++;
    const t0 = list[i][0], len = i + 1 < list.length ? list[i + 1][0] - t0 : 99;
    return list[i][1](b, c, t, t - t0, S, len) || {};
  }
  // A soft dip to dark across each cut (never to white).
  function dips(c, X, Y, t, cuts, col = navy) {
    let a = 0;
    for (const k of cuts) a = max(a, gate(t, k - 0.5, k - 0.06, k + 0.06, k + 0.55));
    if (a > 0) full(c, X, Y, rgba(col, 0.92 * a));
  }

  // ---- drawing helpers: sparkles, the light line, sludge ----
  function sparkle(c, x, y, r, col, a = 1) {
    if (r <= 0.3 || a <= 0) return;
    add(c, () => {
      glow(c, x, y, r * 3.2, col, 0.55 * a);
      c.save(); c.globalAlpha *= a; c.fillStyle = white; c.beginPath();
      c.moveTo(x - r * 1.5, y); c.quadraticCurveTo(x, y, x, y - r * 1.5); c.quadraticCurveTo(x, y, x + r * 1.5, y);
      c.quadraticCurveTo(x, y, x, y + r * 1.5); c.quadraticCurveTo(x, y, x - r * 1.5, y); c.fill(); c.restore();
    });
  }
  // Drifting sparkles over a region (ambient shine), slow twinkle.
  function motes(c, X, Y, t, n, col, a, seed, vy = -0.25, size = 1) {
    if (a <= 0) return;
    for (let i = 0; i < n; i++) {
      const x = (noise(i + seed) - 0.5) * X * 2.2 + 30 * sin(t * 0.3 + i), y = Y * 1.1 - frac(noise(i + seed + 1) - t * vy * (0.03 + 0.04 * noise(i + seed + 2))) * Y * 2.3;
      const tw = 0.5 + 0.5 * sin(t * (0.9 + noise(i + seed + 3)) + i * 2.3);
      if (i % 4 === 0) sparkle(c, x, y, (2 + 4 * noise(i + seed + 4)) * size, col, a * tw);
      else add(c, () => glow(c, x, y, (6 + 14 * noise(i + seed + 4)) * size, col, a * 0.6 * tw));
    }
  }
  // The light line: the first u of a polyline, as a glowing stroke with a pen tip. Returns the tip.
  function pen(c, pts, u, col, w, o = {}) {
    if (u <= 0 || !pts || pts.length < 2) return null;
    let L = 0; const seglen = [];
    for (let i = 1; i < pts.length; i++) { const l = hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seglen.push(l); L += l; }
    let want = L * min(1, u); const q = [pts[0]]; let tip = pts[0];
    for (let i = 1; i < pts.length; i++) {
      const l = seglen[i - 1];
      if (want >= l) { q.push(pts[i]); want -= l; tip = pts[i]; continue; }
      const s = l > 0 ? want / l : 0; tip = [lerp(pts[i - 1][0], pts[i][0], s), lerp(pts[i - 1][1], pts[i][1], s)]; q.push(tip); break;
    }
    const a = o.a ?? 1;
    add(c, () => {
      c.globalAlpha *= a;
      line(c, q, rgba(col, 0.16), w * 5.5); line(c, q, rgba(col, 0.45), w * 2.2); line(c, q, rgba(light(col, 0.75), 0.95), w * 0.8);
    });
    if (u < 1 || o.tip) {
      bloom(c, tip[0], tip[1], w * 7, col, 0.7 * a);
      for (let k = 0; k < 6; k++) { const an = noise(k + floor((o.t || 0) * 9)) * tau, d = w * (3 + 6 * noise(k + 3 + floor((o.t || 0) * 9))); sparkle(c, tip[0] + cos(an) * d, tip[1] + sin(an) * d, w * 0.5, col, 0.6 * a); }
    }
    return tip;
  }
  // A glossy lump of sludge.
  function blob(c, x, y, r, seed, t, a = 1) {
    if (r <= 0.5 || a <= 0) return;
    c.save(); c.globalAlpha *= a;
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.08, x, y, r * 1.05);
    g.addColorStop(0, SL[2]); g.addColorStop(0.45, SL[1]); g.addColorStop(1, SL[0]);
    c.beginPath();
    for (let i = 0; i <= 16; i++) { const an = i / 16 * tau, rr = r * (0.84 + 0.16 * sin(i * 2.1 + seed * 3 + t * 1.3)) * (an > PI ? 1 : 0.92); c.lineTo(x + cos(an) * rr, y + sin(an) * rr * 0.9); }
    c.fillStyle = g; c.fill();
    c.beginPath(); c.ellipse(x - r * 0.32, y - r * 0.42, r * 0.28, r * 0.12, -0.5, 0, tau); c.fillStyle = rgba(slHi, 0.38); c.fill();
    c.restore();
  }
  // A puddle of sludge lying on the ground (radius r, growing with grow).
  function puddle(c, P, x, z, r, seed, t, a = 1) {
    if (r <= 1 || a <= 0) return;
    const pts = [];
    for (let i = 0; i < 18; i++) { const an = i / 18 * tau, rr = r * (0.78 + 0.22 * noise(seed + i) + 0.05 * sin(t * 1.4 + i)); const q = P.proj([x + cos(an) * rr, 1.5, z + sin(an) * rr]); if (q) pts.push(q); }
    if (pts.length < 6) return;
    c.save(); c.globalAlpha *= a;
    const ys = pts.map(p => p[1]), y0 = min(...ys), y1 = max(...ys), xm = pts.reduce((s, p) => s + p[0], 0) / pts.length;
    poly(c, pts, fade(c, xm, y0, xm, y1, SL[2], SL[1], SL[0]));
    c.globalAlpha *= 0.5; line(c, pts.slice(0, 9), rgba(slHi, 0.5), 1.4);
    c.restore();
  }

  // ---- The gems: cut stones with eyes, seen a little from above. spin turns them; eyes 0 shut to 1 open. ----
  function gem(c, x, y, R, j, t, o = {}) {
    if (!(R > 0.6) || (o.a ?? 1) <= 0) return;
    const T = o.T || TEAM[j], spin = o.spin ?? 0.3 + 0.25 * sin(t * 0.7 + j);
    c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x, y); if (o.tilt) c.rotate(o.tilt);
    if (o.halo !== 0) add(c, () => glow(c, 0, 0, R * 2.8, T.g, 0.42 * (o.halo ?? 1) * breathe(t + j, 3.4, 0.3)));
    const N = 10, list = [];
    for (let i = 0; i < N; i++) { const a0 = spin + i * tau / N, a1 = a0 + tau / N, m = (a0 + a1) / 2; if (cos(m) > -0.15) list.push([a0, a1, m]); }
    list.sort((p, q) => cos(p[2]) - cos(q[2]));
    for (const [a0, a1, m] of list) {
      const s0 = sin(a0), s1 = sin(a1), k = 0.5 + 0.5 * cos(m - 0.7) * max(0, cos(m) + 0.3);
      poly(c, [[s0 * R * 0.56, -R * 0.6], [s1 * R * 0.56, -R * 0.6], [s1 * R, -R * 0.16], [s0 * R, -R * 0.16]], tone3(T, k + 0.22), rgba(T.h, 0.35), 0.7);
      poly(c, [[s0 * R, -R * 0.16], [s1 * R, -R * 0.16], [0, R * 0.95]], tone3(T, k - 0.12), rgba(T.h, 0.2), 0.7);
    }
    // the table, the girdle and a specular streak
    poly(c, [[-R * 0.56, -R * 0.6], [-R * 0.36, -R * 0.74], [R * 0.36, -R * 0.74], [R * 0.56, -R * 0.6]], fade(c, 0, -R * 0.74, 0, -R * 0.6, T.h, tone3(T, 0.95)), rgba(white, 0.5), 0.8);
    line(c, [[-R, -R * 0.16], [R, -R * 0.16]], rgba(white, 0.35), max(0.6, R * 0.03));
    poly(c, [[-R * 0.62, -R * 0.42], [-R * 0.44, -R * 0.56], [-R * 0.2, R * 0.2], [-R * 0.34, R * 0.3]], rgba(white, 0.18));
    // two slow glints
    for (let g = 0; g < 2; g++) { const tw = max(0, sin(t * (0.8 + 0.3 * g) + j * 1.7 + g * 2)); if (tw > 0.2) sparkle(c, (g ? 0.5 : -0.3) * R, (g ? -0.2 : -0.62) * R, R * 0.09, white, (tw - 0.2) * 0.9); }
    const eyes = o.eyes ?? 0;
    if (eyes > 0.02) {
      const blink = 1 - gate(frac(t * 0.21 + j * 0.37), 0.9, 0.93, 0.95, 0.98), op = eyes * blink, lx = (o.look || 0) * R * 0.04;
      for (const s of [-1, 1]) {
        const ex = s * R * 0.2, ey = -R * 0.36;
        c.beginPath(); c.ellipse(ex, ey, R * 0.1, R * 0.14 * op + 0.3, 0, 0, tau); c.fillStyle = rgba(white, 0.97); c.fill();
        if (op > 0.25) { disc(c, ex + lx, ey + R * 0.02, R * 0.055, '#15101e'); disc(c, ex + lx - R * 0.02, ey - R * 0.02, R * 0.018, white); }
      }
    } else line(c, [[-R * 0.28, -R * 0.36], [-R * 0.12, -R * 0.36]], rgba(T.d, 0.7), max(0.8, R * 0.03));
    c.restore();
  }

  // ---- 3D faces and models: boxes, extruded profiles and slabs, shaded toward SUN. ----
  function box(x0, x1, y0, y1, z0, z1, col, o = {}) {
    const p = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]].map(o.xf || (q => q));
    const ctr = cen3(p), F = [[0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [3, 2, 6, 7], [4, 5, 1, 0]];
    return F.map(f => ({ p: f.map(i => p[i]), col, ctr, glass: o.glass }));
  }
  // A side profile [[z, y], ...] (convex, in order) extruded across x0..x1.
  function prism(prof, x0, x1, col, o = {}) {
    const A = prof.map(([z, y]) => [x0, y, z]), B = prof.map(([z, y]) => [x1, y, z]);
    const map = o.xf || (q => q), Am = A.map(map), Bm = B.map(map), ctr = cen3([...Am, ...Bm]);
    const out = [{ p: Am, col, ctr }, { p: Bm.slice().reverse(), col, ctr }];
    for (let i = 0; i < prof.length; i++) { const k = (i + 1) % prof.length; out.push({ p: [Am[i], Am[k], Bm[k], Bm[i]], col: o.cols?.[i] || col, ctr }); }
    return out;
  }
  // A flat plate: a plan [[x, z], ...] between heights y0 and y1 (wings, fins lying flat).
  function slab(plan, y0, y1, col) {
    const A = plan.map(([x, z]) => [x, y0, z]), B = plan.map(([x, z]) => [x, y1, z]), ctr = cen3([...A, ...B]);
    const out = [{ p: A, col, ctr }, { p: B.slice().reverse(), col, ctr }];
    for (let i = 0; i < plan.length; i++) { const k = (i + 1) % plan.length; out.push({ p: [A[i], A[k], B[k], B[i]], col, ctr }); }
    return out;
  }
  const rotY = (p, a) => [p[0] * cos(a) + p[2] * sin(a), p[1], -p[0] * sin(a) + p[2] * cos(a)];
  const rotXabout = (p, c0, a) => { const y = p[1] - c0[1], z = p[2] - c0[2]; return [p[0], c0[1] + y * cos(a) - z * sin(a), c0[2] + y * sin(a) + z * cos(a)]; };
  // place = { x, y, z, yaw, scale } maps a model's local point into the world.
  const toWorld = (pl, p) => { const r = rotY([p[0] * (pl.scale || 1), p[1] * (pl.scale || 1), p[2] * (pl.scale || 1)], pl.yaw || 0); return [r[0] + (pl.x || 0), r[1] + (pl.y || 0), r[2] + (pl.z || 0)]; };
  const placeFaces = (pl, faces) => faces.map(f => ({ ...f, p: f.p.map(q => toWorld(pl, q)), ctr: toWorld(pl, f.ctr) }));

  function drawFaces(c, P, faces, o = {}) {
    const list = [];
    for (const f of faces) {
      const cen = cen3(f.p);
      let n = unit(cross(sub(f.p[1], f.p[0]), sub(f.p[2], f.p[0])));
      if (dot3(n, sub(cen, f.ctr)) < 0) n = [-n[0], -n[1], -n[2]];
      if (f.inner) n = [-n[0], -n[1], -n[2]];
      if (dot3(n, sub(cen, P.pos)) >= 0) continue;
      list.push({ f, n, d: hypot(...sub(cen, P.pos)) });
    }
    list.sort((p, q) => q.d - p.d);
    for (const { f, n, d } of list) {
      const v = clipNear(f.p.map(P.view), P.near);
      if (v.length < 3) continue;
      const q = v.map(P.screen), A = abs(area(q));
      if (A < 0.8) continue;
      const k = (0.5 + 0.62 * max(0, dot3(n, SUN)) + 0.1 * n[1]) * (o.k ?? 1);
      let c1 = tone(f.col, k + 0.35), c2 = tone(f.col, k), c3 = tone(f.col, k - 0.32);
      if (o.fog) { const u = clamp((d - o.fog[1]) / (o.fog[2] - o.fog[1]), 0, 0.9); c1 = tint(c1, o.fog[0], u); c2 = tint(c2, o.fog[0], u); c3 = tint(c3, o.fog[0], u); }
      const a = o.a ?? 1;
      if (a < 1) { c.save(); c.globalAlpha *= a; }
      poly(c, q, A > 150 ? vfade(c, q, c1, c2, c3) : c2, k > 0.85 && A > 60 ? rgba(o.rim || white, 0.28) : f.glass ? rgba(white, 0.4) : null, 1.1);
      if (a < 1) c.restore();
    }
  }
  // The edges of a model drawn as light, the first u of them, for things being sketched into being.
  function sketch(c, P, faces, u, col, w = 2, o = {}) {
    if (u <= 0) return null;
    const segs = [];
    for (const f of faces) for (let i = 0; i < f.p.length; i++) {
      const a = P.proj(f.p[i]), b = P.proj(f.p[(i + 1) % f.p.length]);
      if (a && b) segs.push([a, b]);
    }
    if (!segs.length) return null;
    const n = segs.length * min(1, u), whole = floor(n), part = n - whole;
    let tip = null;
    const build = () => {
      c.beginPath();
      for (let i = 0; i < min(whole, segs.length); i++) { c.moveTo(segs[i][0][0], segs[i][0][1]); c.lineTo(segs[i][1][0], segs[i][1][1]); }
      if (whole < segs.length && part > 0) { const [a, b] = segs[whole]; tip = [lerp(a[0], b[0], part), lerp(a[1], b[1], part)]; c.moveTo(a[0], a[1]); c.lineTo(tip[0], tip[1]); }
      else if (whole > 0) tip = segs[min(whole, segs.length) - 1][1];
    };
    const a = o.a ?? 1;
    add(c, () => {
      c.globalAlpha *= a;
      build(); c.strokeStyle = rgba(col, 0.2); c.lineWidth = w * 4; c.stroke();
      build(); c.strokeStyle = rgba(light(col, 0.7), 0.85); c.lineWidth = w; c.stroke();
    });
    if (u < 1 && tip) bloom(c, tip[0], tip[1], w * 8, col, 0.7 * a);
    return tip;
  }

  // ---- The five vehicles. Local frame: front at -z, x across, y up, about 250 long. Each returns its faces plus
  // the local points where its stone rides (gem) and its eyes look out (eyes, with the across direction). ----
  const GLASS = '#a8e6ff', TYRE = '#1c1a22', STEEL = '#c8ccd8';
  function wheels(xw, z1, z2, r = 34) { const out = []; for (const s of [-1, 1]) for (const z of [z1, z2]) out.push(...box(s * xw - 8, s * xw + 8, 0, r, z - r * 0.85, z + r * 0.85, TYRE)); return out; }
  function vehicle(kind, T, t, st = {}) {
    const col = T.g, f = [];
    if (kind === 'truck') {
      f.push(...box(-46, 46, 16, 40, -120, 122, '#3a3844'));
      f.push(...prism([[-122, 40], [-122, 98], [-106, 114], [-42, 114], [-42, 40]], -50, 50, col));
      f.push(...box(-49, 49, 62, 92, -124, -123, GLASS, { glass: true }));
      f.push(...box(-50, 50, 40, 94, -40, 122, col));
      f.push(...box(-50, 50, 52, 58, -41, 123, white));
      for (const s of [-1, 1]) f.push(...box(s * 30 - 3, s * 30 + 3, 96, 104, -24, 132, STEEL));
      for (let i = 0; i < 6; i++) f.push(...box(-27, 27, 98, 102, -14 + i * 26, -10 + i * 26, STEEL));
      f.push(...box(-22, 22, 114, 121, -92, -72, '#ffd2c8'));
      f.push(...wheels(48, -82, 86));
      return { f, gem: [0, 150, -70], eyes: [0, 78, -126], across: 26 };
    }
    if (kind === 'heli') {
      f.push(...prism([[-102, 30], [-102, 62], [-72, 96], [22, 98], [52, 76], [52, 30]], -40, 40, col));
      f.push(...prism([[-104, 52], [-104, 64], [-76, 92], [-58, 92], [-58, 52]], -34, 34, GLASS, {}).map(q => ({ ...q, glass: true })));
      f.push(...box(-8, 8, 62, 80, 50, 196, col));
      f.push(...prism([[176, 72], [198, 72], [210, 128], [190, 128]], -3, 3, col));
      f.push(...box(40, 43, 48, 80, -32, -22, white), ...box(40, 43, 59, 69, -44, -10, white));
      f.push(...box(-43, -40, 48, 80, -32, -22, white), ...box(-43, -40, 59, 69, -44, -10, white));
      for (const s of [-1, 1]) { f.push(...box(s * 34 - 3, s * 34 + 3, 0, 6, -96, 44, STEEL)); f.push(...box(s * 30 - 2, s * 30 + 2, 6, 32, -40, -34, STEEL), ...box(s * 30 - 2, s * 30 + 2, 6, 32, 14, 20, STEEL)); }
      f.push(...box(-8, 8, 98, 110, -14, 2, STEEL));
      const sp = st.rotor ?? t * 9;
      for (const a of [sp, sp + PI / 2]) f.push(...box(-6, 6, 110, 114, -150, 150, '#e8e8f2', { xf: p => { const r = rotY([p[0], p[1], p[2] + 6], a); return [r[0], r[1], r[2] - 6]; } }));
      return { f, gem: [0, 148, -20], eyes: [0, 72, -100], across: 22 };
    }
    if (kind === 'jet') {
      f.push(...prism([[-156, 50], [-112, 68], [100, 74], [150, 68], [150, 42], [-112, 36]], -20, 20, col));
      f.push(...prism([[-104, 66], [-72, 86], [-30, 86], [-10, 70]], -13, 13, GLASS).map(q => ({ ...q, glass: true })));
      f.push(...slab([[20, -30], [176, 64], [176, 96], [20, 74]], 50, 56, col), ...slab([[-20, -30], [-20, 74], [-176, 96], [-176, 64]], 50, 56, col));
      f.push(...slab([[20, 104], [84, 140], [84, 150], [20, 140]], 58, 62, light(col, 0.15)), ...slab([[-20, 104], [-20, 140], [-84, 150], [-84, 140]], 58, 62, light(col, 0.15)));
      for (const s of [-1, 1]) f.push(...prism([[96, 72], [148, 72], [160, 128], [132, 128]], s * 14 - 2, s * 14 + 2, deep(col, 0.2)));
      f.push(...box(-16, 16, 44, 60, 150, 156, '#ffb070'));
      return { f, gem: [0, 112, -40], eyes: [0, 58, -150], across: 12 };
    }
    if (kind === 'car') {
      f.push(...prism([[-132, 14], [-132, 38], [-56, 50], [-24, 72], [52, 74], [92, 54], [132, 50], [132, 14]], -54, 54, col));
      f.push(...box(-46, 46, 52, 68, -30, -26, GLASS, { glass: true, xf: p => [p[0], p[1], p[2] - (p[1] - 52) * 1.1] }));
      f.push(...box(-52, 52, 66, 70, 112, 132, deep(col, 0.25)));
      for (const s of [-1, 1]) f.push(...box(s * 34 - 3, s * 34 + 3, 50, 66, 118, 124, deep(col, 0.3)));
      f.push(...box(-54, 54, 22, 26, -133, 133, white));
      f.push(...wheels(52, -86, 90, 30));
      return { f, gem: [0, 106, 10], eyes: [0, 34, -134], across: 30 };
    }
    // the excavator: tracks, a turntable, a cab, a boom, a stick and a bucket; st.boom and st.stick set the arm
    f.push(...box(-62, -30, 0, 32, -96, 96, TYRE), ...box(30, 62, 0, 32, -96, 96, TYRE));
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) f.push(...box(s * 46 - 17, s * 46 + 17, 30, 34, -90 + i * 28, -78 + i * 28, '#3a3842'));
    f.push(...box(-48, 48, 34, 46, -60, 70, '#3a3842'));
    f.push(...box(-46, 8, 46, 122, -50, 26, col), ...box(-42, 4, 76, 116, -51, -50, GLASS, { glass: true }));
    f.push(...box(-46, 46, 46, 92, 26, 96, col), ...box(-46, 46, 90, 96, 26, 96, deep(col, 0.2)));
    const piv = [24, 76, -40], b = st.boom ?? 0.35, s = st.stick ?? -1.2, L1 = 150, L2 = 120;
    const boomEnd = [24, piv[1] + sin(b) * L1, piv[2] - cos(b) * L1];
    f.push(...box(14, 34, piv[1] - 10, piv[1] + 10, piv[2] - L1, piv[2], col, { xf: p => rotXabout(p, piv, -b) }));
    const sa = b + s, stickEnd = [24, boomEnd[1] + sin(sa) * L2, boomEnd[2] - cos(sa) * L2];
    f.push(...box(16, 32, boomEnd[1] - 8, boomEnd[1] + 8, boomEnd[2] - L2, boomEnd[2], deep(col, 0.1), { xf: p => rotXabout(p, boomEnd, -sa) }));
    const cup = st.cup ?? -0.6, ca = sa + cup;
    f.push(...prism([[0, 0], [-46, -8], [-56, 26], [-24, 30]].map(([z, y]) => [stickEnd[2] + z, stickEnd[1] + y - 20]), 4, 44, STEEL, { xf: p => rotXabout(p, stickEnd, -ca) }));
    const tip = rotXabout([24, stickEnd[1] - 8, stickEnd[2] - 36], stickEnd, -ca);
    return { f, gem: [-20, 152, -10], eyes: [-20, 96, -52], across: 14, tip };
  }
  // A vehicle in the world: drawn shaded (fill), as light being sketched (draw), with its stone and eyes.
  function showVehicle(c, P, j, pl, t, o = {}) {
    const T = TEAM[j], m = vehicle(T.veh, T, t, o.st || {}), faces = placeFaces(pl, m.f);
    const draw = o.draw ?? 1, fill = o.fill ?? 1;
    if (fill > 0) drawFaces(c, P, faces, { a: fill, fog: o.fog });
    if (draw > 0 && fill < 1) sketch(c, P, faces, draw, o.ink || cyanH, o.w || 1.6, { a: 1 - fill * 0.85 });
    const out = { faces };
    const g = P.proj(toWorld(pl, m.gem));
    if (g && (o.gem ?? 1) > 0) { const R = P.f * 30 * (pl.scale || 1) / g[2]; gem(c, g[0], g[1] - R * 0.2 * sin(t * 2 + j), R, j, t, { a: (o.gem ?? 1) * fill, eyes: 1, halo: 0.6 }); out.gem = g; }
    const e = P.proj(toWorld(pl, m.eyes));
    if (e && (o.eyes ?? fill) > 0.05) {
      const er = P.f * 11 * (pl.scale || 1) / e[2], dx = P.f * m.across * (pl.scale || 1) / e[2], op = (o.eyes ?? fill) * (1 - gate(frac(t * 0.23 + j * 0.41), 0.9, 0.93, 0.95, 0.98));
      const ax = cos(pl.yaw || 0), ay = 0;
      for (const s of [-1, 1]) {
        const x = e[0] + s * dx * ax, y = e[1] + s * dx * ay;
        c.beginPath(); c.ellipse(x, y, er, er * 1.25 * op + 0.2, 0, 0, tau); c.fillStyle = rgba(white, 0.96 * min(1, fill * 1.5)); c.fill();
        if (op > 0.3) { disc(c, x, y + er * 0.15, er * 0.55, '#15101e'); disc(c, x - er * 0.2, y - er * 0.15, er * 0.2, white); }
      }
    }
    if (m.tip) out.tip = toWorld(pl, m.tip);
    return out;
  }

  // ---- Figures: the five, the tap monster and its grunts. ----
  const RANGER = TEAM.map(T => figure('ranger', { look: { suit: T.g, trim: '#f6f2fa', dark: '#22202c', accent: T.h, visor: '#14121c', light: [-0.5, 0.8, -0.5],
    decorate: (c, part) => {
      if (part.name !== 'chest' || part.unit < 0.35) return;
      const m = mix(part.a, part.b, 0.62), r = 13 * part.unit;
      poly(c, [[m[0], m[1] - r], [m[0] + r * 0.8, m[1]], [m[0], m[1] + r * 1.1], [m[0] - r * 0.8, m[1]]], fade(c, m[0], m[1] - r, m[0], m[1] + r, white, CYAN, MAG), rgba(white, 0.7), 1);
    } } }));
  const tapState = { turn: 0, flow: 1 };
  const MONSTER = figure('brute', { tall: 1.05, look: { suit: '#3a3446', trim: '#8a8aa0', dark: '#14101c', accent: '#5a2a6e', horn: '#b8bccc', eye: '#ff5ab0', light: [-0.4, 0.8, -0.5],
    decorate: (c, part) => {
      if (part.name !== 'head') return;
      const A = part.a, B = part.b, u = part.unit, d = [B[0] - A[0], B[1] - A[1]], L = hypot(...d) || 1, up = [d[0] / L, d[1] / L], n = [-up[1], up[0]];
      const at = (s, k) => [A[0] + up[0] * L * s + n[0] * k * u, A[1] + up[1] * L * s + n[1] * k * u];
      // the tap: a chrome body, a spout to one side with a drip, and a cross handle on top that turns
      const body = [at(-0.2, -26), at(-0.2, 26), at(1.05, 22), at(1.05, -22)];
      poly(c, body, fade(c, ...at(0.4, -26), ...at(0.4, 26), '#f4f6ff', '#a0a6b8', '#4a4e60'), rgba(white, 0.5), 1.2);
      const sp = [at(0.35, 20), at(0.6, 20), at(0.55, 66), at(0.4, 74), at(0.22, 70), at(0.3, 46)];
      poly(c, sp, fade(c, ...at(0.3, 20), ...at(0.3, 74), '#e8ecf8', '#8a90a4', '#3a3e50'), rgba(white, 0.4), 1);
      const lip = at(0.31, 72);
      if (tapState.flow > 0.05) blob(c, lip[0] + n[0] * 4 * u, lip[1] + 10 * u, 7 * u * tapState.flow, 3, 0);
      const top = at(1.12, 0), arm = 34 * u;
      for (let i = 0; i < 4; i++) {
        const an = tapState.turn + i * PI / 2, ex = top[0] + cos(an) * arm, ey = top[1] + sin(an) * arm * 0.32;
        line(c, [top, [ex, ey]], '#c8ccda', 7 * u); disc(c, ex, ey, 6 * u, fade(c, ex, ey - 6 * u, ex, ey + 6 * u, white, '#9aa0b4'));
      }
      disc(c, top[0], top[1], 9 * u, fade(c, top[0], top[1] - 9 * u, top[0], top[1] + 9 * u, white, '#8a90a4'));
      for (const s of [-1, 1]) { const e = at(0.5, s * 11); disc(c, e[0], e[1], 4.5 * u, '#ff5ab0'); add(c, () => glow(c, e[0], e[1], 14 * u, '#ff5ab0', 0.6)); }
    } } });
  const GRUNT = figure('ranger', { build: 0.9, look: { suit: '#241430', trim: '#4a2a5e', dark: '#0a0610', accent: '#7a3a9a', visor: '#c03a86', light: [-0.5, 0.8, -0.5] } });
  const LINKED = sym({ armL: [0.1, 0, 1.45], foreL: [0, 0, 0.12], legL: [0, 0, 0.18] });

  // ---- The day town (Act 1 and Act 2): pastel blocks that can be sketched (wireframe) or filled. ----
  const PALS = [['#8a7ab4', '#f2dcef', '#ffffff'], ['#6f8fb8', '#d6ecf6', '#ffffff'], ['#7aa894', '#dcf2e6', '#ffffff'], ['#b48a9a', '#f8e4d8', '#ffffff']];
  const DUSK = ['#3a2a4e', '#5a4870', '#8a78a0'];
  const TOWN = blocks({ x: [-7, 7], z: [0, 42], cell: 200, inset: [60, 82], skip: (gx, gz) => abs(gx) <= 1 || (gz >= 17 && gz <= 19), height: (gx, gz) => 140 + 420 * noise(gx * 7 + gz * 3) * (abs(gx) < 3 ? 0.6 : 1) });
  function skyDay(c, X, Y, P, dim, o = {}) {
    const hz = P.horizon, top = tint('#7ec8f0', '#241a3a', dim), mid = tint('#d8f0ff', '#4a3a62', dim), low = tint('#fff2f6', '#6a5070', dim);
    c.fillStyle = fade(c, 0, -Y * 1.3 + hz, 0, Y + hz, top, mid, low); c.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    const s = farPoint(P, o.sunAz ?? 0.35, o.sunEl ?? 0.35);
    if (s) add(c, () => { glow(c, s[0], s[1], 420, '#fff2c8', 0.5 * (1 - dim * 0.8)); disc(c, s[0], s[1], 34, rgba('#fffbe8', 1 - dim * 0.7)); });
    for (let i = 0; i < 7; i++) {
      const q = farPoint(P, -1 + i * 0.36 + 0.02 * sin(o.t * 0.05 + i), 0.12 + 0.18 * noise(i + 4));
      if (q) K.cloud(c, q[0], q[1], 0.6 + 0.5 * noise(i + 9), tint('#ffffff', '#6a5878', dim), tint('#d8d0ee', '#2a2038', dim), white, 0.2 * (1 - dim));
    }
    return s;
  }
  // The town around a camera. fill(box) 0..1 gives each block's colour; the rest is light-line wireframe.
  function town(c, P, X, Y, t, items, o = {}) {
    const lines = [], far = o.far || 4200, dim = o.dim || 0;
    for (const s of TOWN) {
      if (o.skip && o.skip(s)) continue;
      const v = P.view([s.cx, s.h / 2, s.cz]);
      if (!inView(P, v, s.r, X, Y, far)) continue;
      const fl = o.fill ? o.fill(s) : 1, d = hypot(...v);
      if (fl > 0.01) items.push({ d, draw: () => {
        const P4 = PALS[((s.seed % 4) + 4) % 4], pal = P4.map((col, i) => tint(col, DUSK[i], dim));
        if (fl < 1) { c.save(); c.globalAlpha *= fl; }
        solid(c, P, s, { pal, lit: 0 }, d);
        if (fl < 1) c.restore();
      } });
      if (fl < 0.99 && v[2] > 40) {
        const cs = space.corners(s).map(p => P.proj(p));
        if (cs.every(Boolean)) lines.push({ cs, a: 1 - fl });
      }
    }
    return () => {
      if (!lines.length) return;
      const E = [[0, 1], [1, 3], [3, 2], [2, 0], [4, 5], [5, 7], [7, 6], [6, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
      add(c, () => {
        for (const pass of [[rgba(CYAN, 0.08), 5], [rgba(cyanH, 0.5), 1.1]]) {
          c.beginPath();
          for (const L of lines) if (L.a > 0.3) for (const [i, k] of E) { c.moveTo(...L.cs[i]); c.lineTo(...L.cs[k]); }
          c.strokeStyle = pass[0]; c.lineWidth = pass[1]; c.stroke();
        }
      });
    };
  }
  function ground(c, P, cols, y = 0) { face(c, P, [[-9000, y, -2000], [9000, y, -2000], [9000, y, 30000], [-9000, y, 30000]], q => vfade(c, q, ...cols)); }
  function street(c, P, dim, z0 = -800, z1 = 9000) {
    face(c, P, [[-120, 0.5, z0], [120, 0.5, z0], [120, 0.5, z1], [-120, 0.5, z1]], q => vfade(c, q, tint('#8a86a0', '#2a2236', dim), tint('#b8b4cc', '#3a3048', dim), tint('#dcd8ea', '#4a4058', dim)));
    for (let z = max(z0, floor(P.pos[2] / 220) * 220 - 220); z < min(z1, P.pos[2] + 5000); z += 220) seg(c, P, [0, 1, z], [0, 1, z + 110], rgba(white, 0.55 * (1 - dim)), 3);
  }

  // Paving: a soft grid of light lines on the ground round (x, z), fading with distance (one path per pass).
  function paving(c, P, x, z, r, dim) {
    const g = 140, n = floor(r / g), build = () => {
      c.beginPath();
      for (let i = -n; i <= n; i++) {
        for (const [a, q] of [[[x + i * g, 1, z - r], [x + i * g, 1, z + r]], [[x - r, 1, z + i * g], [x + r, 1, z + i * g]]]) {
          const A = P.proj(a), B = P.proj(q); if (A && B) { c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); }
        }
      }
    };
    build(); c.strokeStyle = rgba(tint('#ffffff', '#8a7aaa', dim), 0.6); c.lineWidth = 1.6; c.stroke();
    const q = P.proj([x, 1, z]); if (q) pool(c, q[0], q[1], P.f * r / q[2], P.f * r * 0.3 / q[2], tint('#ffd8f0', '#5a3a7a', dim), 0.3);
  }

  // ---- The key, placed by its point (120, 106); z is its scale. ----
  const markAt = (x, y, z, m) => [x + z * (m - 2) * 22, y + z * 82];
  function keyLight(c, kp, z, t, marks, a = 1) {
    if (a <= 0) return;
    add(c, () => glow(c, kp[0], kp[1] + z * 10, 190 * z, MAG, 0.35 * a * breathe(t, 4, 0.3)));
    TEAM.forEach((T, j) => { const l = marks[j] || 0; if (l <= 0) return; const p = markAt(kp[0], kp[1], z, T.mark); bloom(c, p[0], p[1], 22 * z + 6, T.g, 0.7 * l * a); sparkle(c, p[0], p[1], 3 * z + 1, white, 0.5 * l * a); });
  }

  // ---- The part: the visor strip as SVG, with the amber lights as canvas motes round it. ----
  const LIGHTS = [
    { n: 'visor', vb: [184, 66, 32, 16], at: [200, 74], col: LIME },
    { n: 'chestL', vb: [172, 205, 18, 16], at: [181, 213], col: AMBER }, { n: 'chestR', vb: [210, 205, 18, 16], at: [219, 213], col: AMBER },
    { n: 'belly', vb: [190, 234, 20, 20], at: [200, 244], col: AMBER },
    { n: 'shinL', vb: [159, 434, 18, 42], at: [168, 455], col: AMBER }, { n: 'shinR', vb: [223, 434, 18, 42], at: [232, 455], col: AMBER },
    { n: 'footL', vb: [148, 504, 30, 15], at: [163, 511], col: AMBER }, { n: 'footR', vb: [222, 504, 30, 15], at: [237, 511], col: AMBER },
  ];
  function lightPiece({ vector }, L) {
    const [x, y, w, h] = L.vb, g = vector(root.SentaiRobot.render([41], { cradle: false }), -w / 2, -h / 2, w, h);
    const svg = g.firstElementChild;
    if (svg) { svg.setAttribute('viewBox', x + ' ' + y + ' ' + w + ' ' + h); svg.setAttribute('overflow', 'hidden'); }
    return g;
  }
  // The part in flight: z is the visor's scale (it is 32 wide); the seven amber lights circle it.
  function partGlow(c, p, z, t, a = 1, trail = null) {
    if (!p || a <= 0) return;
    if (trail && trail.length > 1) pen(c, trail, 1, CYAN, 2.2 + z * 0.6, { a: a * 0.9 });
    bloom(c, p[0], p[1], 34 * z, LIME, 0.5 * a);
    add(c, () => glow(c, p[0], p[1], 90 * z, AMBER, 0.32 * a));
    for (let i = 0; i < 7; i++) {
      const an = t * 0.9 + i * tau / 7, r = 26 * z * (1 + 0.12 * sin(t * 1.3 + i)), q = [p[0] + cos(an) * r, p[1] + sin(an) * r * 0.55];
      add(c, () => { glow(c, q[0], q[1], 9 * z, AMBER, 0.85 * a); disc(c, q[0], q[1], 1.6 * z, rgba(amberH, a)); });
    }
  }

  // ================================= ACT 1: The Fifth One Shines (48 s) =================================
  // In space, Crystalia goes dark and a streak of sparkles flees toward Earth. In a quiet room five cut stones open
  // their eyes and turn. In a bright town a monster with a tap for a head sprays black sludge; grunts rise from the
  // puddles and the day dims. A line of light sketches a little car in the air and the red stone turns to watch. The
  // car fills in and drives off; a fire truck is drawn line by line and the red stone settles on its roof. Four more
  // forms are drawn at once (helicopter, jet, sports car, excavator) while a sixth outline starts and is left
  // unfinished. Five changers take their stones, five suits are drawn and filled, and the tap is turned shut: the
  // sludge drains, the colour comes back, and five lights fly to the key.
  const ACT1 = [6.5, 11.5, 17.5, 22.5, 27.5, 32.5, 35.5, 40, 44.5, 48];
  const PUDDLES = Array.from({ length: 9 }, (_, i) => ({ x: (noise(i + 300) - 0.5) * 520, z: 700 + 900 * noise(i + 301), r: 60 + 70 * noise(i + 302), at: 12.4 + i * 0.42 }));
  const SPOUT = [130, 520, 1520];
  const dimAt = t => rise(t, 12.2, 16.5) * (1 - rise(t, 41.5, 44.5));

  function a1Space(b, c, t, u, S) {
    const { X, Y } = S;
    b.fillStyle = fade(b, 0, -Y, 0, Y, '#050418', '#140a2c', '#2a0e3a'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    for (let i = 0; i < 260; i++) { const par = 0.2 + 0.8 * noise(i + 11), x = frac(noise(i + 10) - u * 0.004 * par) * X * 2.4 - X * 1.2, y = (noise(i + 12) - 0.5) * Y * 2.2; disc(b, x, y, 0.5 + 1.3 * par, rgba(white, 0.25 + 0.6 * par * (0.6 + 0.4 * sin(t * 1.1 + i)))); }
    // Crystalia: a world of facets, the darkness eating it from the far side
    const R = min(X, Y) * 0.55, px = X * 0.32 - u * 6, py = -Y * 0.1, dark = rise(u, 0.8, 5.6);
    add(b, () => glow(b, px, py, R * 1.9, '#9a6aff', 0.4 * (1 - dark * 0.7)));
    b.save(); b.beginPath(); b.arc(px, py, R, 0, tau); b.clip();
    b.fillStyle = fade(b, px - R, py - R, px + R, py + R, '#ffe8ff', '#b88aff', '#3a1a6a'); b.fillRect(px - R, py - R, R * 2, R * 2);
    for (let i = 0; i < 90; i++) {
      const a0 = noise(i + 40) * tau, r0 = R * sqrt(noise(i + 41)), cx = px + cos(a0) * r0, cy = py + sin(a0) * r0, s = R * (0.12 + 0.1 * noise(i + 42)), k = (cx - px + cy - py) / (2 * R);
      poly(b, [[cx, cy - s], [cx + s * 0.86, cy - s * 0.2], [cx + s * 0.5, cy + s * 0.8], [cx - s * 0.6, cy + s * 0.7], [cx - s * 0.9, cy - s * 0.1]], rgba(tint('#fff4ff', '#4a2a8a', 0.5 + k), 0.35), rgba(white, 0.25), 0.8);
    }
    // the dark: a front of sludge-black that sweeps across from the right, with tendrils
    const fx = px + R * 1.3 - dark * R * 2.6;
    b.beginPath(); b.moveTo(px + R * 1.2, py - R * 1.2);
    for (let i = 0; i <= 24; i++) { const yy = py - R * 1.2 + i / 24 * R * 2.4; b.lineTo(fx + 30 * sin(i * 1.7 + u * 1.5) + 50 * noise(i + 60) - 25, yy); }
    b.lineTo(px + R * 1.2, py + R * 1.2); b.closePath(); b.fillStyle = fade(b, fx - 60, 0, fx + R, 0, rgba(SL[1], 0.85), SL[0], SL[0]); b.fill();
    b.restore();
    ring(b, px, py, R, rgba(light('#c8a8ff', 0.4), 0.6 * (1 - dark)), 3);
    // the streak of sparkles that gets away: five colours and one white, toward us
    const su = phase(u, 2.2, 6.5), sp = curve([px - R * 0.6, py - R * 0.4], [-X * 0.2, -Y * 0.7], [-X * 0.65, Y * 0.2], ease(su)), sz = lerp(0.4, 1.8, su);
    if (su > 0 && su < 1) {
      const tl = []; for (let q = 0; q < 14; q++) tl.push(curve([px - R * 0.6, py - R * 0.4], [-X * 0.2, -Y * 0.7], [-X * 0.65, Y * 0.2], ease(max(0, su - q * 0.025))));
      add(c, () => ribbon(c, tl, 10 * sz, magH, 0.6));
      [white, ...TEAM.map(T => T.g)].forEach((col, i) => { const an = u * 2.4 + i * tau / 6; sparkle(c, sp[0] + cos(an) * 16 * sz, sp[1] + sin(an) * 9 * sz, (i ? 4 : 6) * sz, col, 1); });
      for (let i = 0; i < 40; i++) { const k = noise(i + 70), q = curve([px - R * 0.6, py - R * 0.4], [-X * 0.2, -Y * 0.7], [-X * 0.65, Y * 0.2], ease(max(0, su - k * 0.3))); add(c, () => glow(c, q[0] + (noise(i + 71) - 0.5) * 40, q[1] + (noise(i + 72) - 0.5) * 40, 6 + 10 * noise(i + 73), i % 2 ? CYAN : magH, 0.5 * (1 - k))); }
    }
    motes(c, X, Y, t, 50, '#c8a8ff', 0.25, 20, 0.1);
  }
  function ring(c, x, y, r, col, w) { if (r <= 0) return; c.beginPath(); c.arc(x, y, r, 0, tau); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }

  function a1Wake(b, c, t, u, S) {
    const { X, Y } = S, dx = -u * 10;
    b.fillStyle = fade(b, 0, -Y, 0, Y, '#0a0820', '#1a1236', '#2a1a40'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    // far bokeh (a quiet room's lights), a pedestal, light from above
    for (let i = 0; i < 26; i++) { const x = (noise(i + 80) - 0.5) * X * 2.4 + dx * 0.4, y = (noise(i + 81) - 0.7) * Y * 1.4; add(b, () => glow(b, x, y, 40 + 60 * noise(i + 82), i % 3 ? CYAN : MAG, 0.18)); }
    shafts(b, 0, -Y * 1.1, { angle: PI / 2, spread: 0.5, length: Y * 1.9, n: 6, width: 160, col: '#e8dcff', a: 0.3 * rise(u, 0, 1.5), t, seed: 5, motes: 50 });
    const py = Y * 0.32;
    b.beginPath(); b.ellipse(dx * 0.7, py, X * 0.5, 60, 0, 0, tau); b.fillStyle = fade(b, 0, py - 60, 0, py + 60, '#6a5a8a', '#2a2040', '#120c20'); b.fill();
    b.beginPath(); b.ellipse(dx * 0.7, py - 6, X * 0.48, 52, 0, 0, tau); b.fillStyle = fade(b, -X * 0.5, 0, X * 0.5, 0, '#4a3a6a', '#8a7aac', '#3a2a5a'); b.fill();
    pool(b, dx * 0.7, py - 6, X * 0.4, 40, '#c8b0ff', 0.25);
    // five stones open their eyes (not all at once) and begin to turn and hop
    TEAM.forEach((T, j) => {
      const x = dx + (j - 2) * min(X * 0.3, 180), wake = rise(u, 0.8 + j * 0.55, 1.4 + j * 0.55), hop = max(0, sin((u - 2.5 - j * 0.3) * 3.2)) * 30 * rise(u, 2.8, 3.4);
      const sp = 0.3 + ramp(u, 1.2 + j * 0.4, 2.6 + j * 0.4) * 1.6, R = 44 + 6 * (j === 0);
      pool(b, x, py - 2, R * 1.4, 14, T.g, 0.3 + 0.3 * wake);
      gem(c, x, py - 60 - hop, R, j, t, { spin: sp, eyes: wake, look: sin(t * 0.8 + j), halo: 0.4 + 0.6 * wake });
    });
    motes(c, X, Y, t, 60, '#e8dcff', 0.3, 30, 0.2);
  }

  // The town shot (sludge from the tap, and later the tap closed).
  function townScene(b, c, t, S, P, o = {}) {
    const { X, Y } = S, dim = o.dim ?? dimAt(t);
    SUN = unit([0.45, 0.75, -0.5]);
    skyDay(b, X, Y, P, dim, { t });
    ground(b, P, [tint('#a8b8a0', '#1a1424', dim), tint('#d0dcc8', '#2a2034', dim), tint('#eef2e6', '#3a3044', dim)]);
    street(b, P, dim, -800, 3200);
    const items = [], wire = town(b, P, X, Y, t, items, { dim, far: 3600 });
    // puddles grow where the spray lands
    PUDDLES.forEach((p, i) => { const g = rise(t, p.at, p.at + 2) * (1 - rise(t, 41 + i * 0.2, 43.5 + i * 0.2)); if (g > 0) items.push({ d: depthKey(P, [p.x, 0, p.z]) + 400, draw: () => puddle(b, P, p.x, p.z, p.r * g, i * 7, t) }); });
    // the monster
    const mp = { x: 0, y: 0, z: 1600, yaw: 0, scale: 3 };
    items.push({ d: depthOf(P, mp), draw: () => MONSTER.draw(b, P, mp, o.pose || idle('roar', t, 3, 0.6), t) });
    // grunts rise out of the puddles
    PUDDLES.forEach((p, i) => {
      if (i % 3 === 2) return;
      const r0 = rise(t, p.at + 1.4, p.at + 3.2), gone = o.gone ? o.gone(i) : 0;
      if (r0 <= 0 || gone >= 1) return;
      const pl = { x: p.x, y: lerp(-190, 0, r0), z: p.z, yaw: rig.face([p.x, 0, p.z], P.pos), scale: 1 };
      items.push({ d: depthOf(P, pl) - 1, draw: () => { b.save(); b.globalAlpha *= 1 - gone; GRUNT.draw(b, P, pl, idle(r0 < 1 ? 'kneel' : 'ready', t, i, 0.8), t); b.restore(); } });
    });
    paint(items);
    wire();
    // the spray: arcs of sludge from the spout to each puddle
    if (tapState.flow > 0.02) PUDDLES.forEach((p, i) => {
      const live = gate(t, p.at - 1.2, p.at - 0.6, o.closeAt ?? 99, (o.closeAt ?? 99) + 1.2);
      if (live <= 0) return;
      for (let k = 0; k < 14; k++) {
        const s = frac(t * 0.6 + k / 14 + i * 0.13), q = mix3(SPOUT, [p.x, 0, p.z], s); q[1] += sin(s * PI) * 260;
        const pq = P.proj(q); if (!pq) continue;
        blob(b, pq[0], pq[1], P.f * (7 + 5 * noise(k + i)) / pq[2] * tapState.flow * live, k + i, t);
      }
    });
    wash(c, X, Y, '#1a0a26', 0.35 * dim);
    return { dim };
  }
  function a1Sludge(b, c, t, u, S) {
    const P = aim([lerp(-160, -90, rise(u, 0, 6)), lerp(140, 190, rise(u, 0, 6)), lerp(-300, 60, rise(u, 0, 6))], [40, 380, 1600], 0, { f: S.f });
    tapState.turn = 0; tapState.flow = 1;
    townScene(b, c, t, S, P, { pose: idle(track([[0, 'stand'], [1.2, 'roar', 1]], u), t, 3, 0.6) });
    motes(c, S.X, S.Y, t, 30, '#8a5aa8', 0.3, 40, -0.15);
  }

  // A little car doodle, in stage units (about 260 wide), as polylines.
  function doodle(x, y, s) {
    const P = pts => pts.map(([a, b]) => [x + a * s, y + b * s]);
    const circ = (cx, cy, r) => Array.from({ length: 17 }, (_, i) => [cx + r * cos(i / 16 * tau), cy + r * sin(i / 16 * tau)]);
    return [P([[-130, 20], [-128, -14], [-90, -22], [-56, -62], [30, -66], [70, -26], [124, -18], [132, 20], [96, 20]]), P(circ(72, 22, 24)), P([[48, 20], [-48, 20]]), P(circ(-72, 22, 24)), P([[-96, 20], [-130, 20]]),
      P([[-46, -26], [-30, -56], [20, -58], [42, -26], [-46, -26]]), P([[-170, -40], [-210, -40]]), P([[-160, -10], [-220, -10]]), P([[-170, 18], [-205, 18]])];
  }
  function a1Doodle(b, c, t, u, S) {
    const { X, Y } = S, P = aim([lerp(-60, -20, rise(u, 0, 5)), 130, lerp(80, 160, rise(u, 0, 5))], [0, 260, 1600], 0, { f: S.f });
    townScene(b, c, t, S, P, { dim: 0.75 });
    // depth: soft foreground bokeh, then the doodle being drawn in the air
    for (let i = 0; i < 12; i++) add(c, () => glow(c, (noise(i + 90) - 0.5) * X * 2.2, (noise(i + 91) - 0.2) * Y, 60 + 80 * noise(i + 92), i % 2 ? MAG : CYAN, 0.12));
    const parts = doodle(-X * 0.12, Y * 0.12, min(1.2, X / 700)), n = parts.length, prog = phase(u, 0.4, 4.2) * n;
    let tip = null;
    parts.forEach((pl, i) => { const v = clamp(prog - i, 0, 1); if (v > 0) tip = pen(c, pl, v, CYAN, 3, { t, tip: v < 1 }) || tip; });
    // the red stone turns toward whoever is drawing, then leans in
    const turn = rise(u, 1.0, 2.2), R = min(X, Y) * 0.17, gx = X * 0.5, gy = -Y * 0.05 + 8 * sin(t * 1.6);
    gem(c, gx, gy, R, 0, t, { spin: lerp(1.6, 0.25, turn), eyes: rise(u, 0.4, 1.0), look: -turn * 1.4, tilt: -0.18 * rise(u, 2.6, 3.4), halo: 0.8 });
    if (tip) add(c, () => { const k = []; for (let i = 0; i <= 10; i++) k.push(mix([gx - R, gy], tip, i / 10)); line(c, k, rgba(magH, 0.05 + 0.06 * sin(t * 4)), 20); });
    return { tip };
  }

  // The yard where the forms are drawn: a pale stage floor out in the dimmed town, seen low.
  const RINGS = [0, 1, 2, 3, 4].map(j => j === 0 ? { x: 0, z: 0 } : { x: [-520, -200, 200, 520][j - 1], z: [180, 420, 420, 180][j - 1] });
  function yard(b, c, t, S, P, dim) {
    const { X, Y } = S;
    skyDay(b, X, Y, P, dim, { t, sunEl: 0.2 });
    ground(b, P, [tint('#9a8ab8', '#1a1424', dim), tint('#d8cce8', '#2a2034', dim), tint('#fbf2ff', '#3a3044', dim)]);
    const items = [], wire = town(b, P, X, Y, t, items, { dim, far: 5200, skip: s => abs(s.cx) < 1300 && s.cz < 2600, fill: s => abs(s.cx) > 2000 ? 1 : 0.35 });
    paving(b, P, 0, 300, 1300, dim);
    paint(items); wire();
    for (let r = 0; r < 6; r++) add(b, () => space.ringOn(b, P, 0, 300, 300 + r * 180, rgba(r % 2 ? CYAN : magH, 0.5 * (1 - dim * 0.4)), 2.4));
  }
  function a1Drawn(b, c, t, u, S) {
    const dim = lerp(0.75, 0.55, rise(u, 0, 5));
    const P = aim([lerp(-440, -260, rise(u, 0, 5)), lerp(220, 170, rise(u, 0, 5)), lerp(-380, -300, rise(u, 0, 5))], [lerp(40, 60, rise(u, 0, 5)), 70, 120], 0, { f: S.f });
    yard(b, c, t, S, P, dim);
    // first the little car: drawn, filled, and off it goes
    const carT = TEAM[3], cz = lerp(0, -900, rise(u, 1.8, 3.4));
    const cm = vehicle('car', { g: '#e8e8f4', h: white, d: '#6a6a7a' }, t), cf = placeFaces({ x: 260, y: 0, z: 200 + cz, yaw: PI / 2, scale: 0.7 }, cm.f);
    const cDraw = phase(u, 0, 1.0), cFill = rise(u, 1.0, 1.6), cGone = rise(u, 2.8, 3.4);
    if (cGone < 1) { b.save(); b.globalAlpha *= 1 - cGone; if (cFill > 0) drawFaces(b, P, cf, { a: cFill }); if (cFill < 1) sketch(b, P, cf, cDraw, cyanH, 1.5, { a: 1 - cFill }); b.restore(); }
    void carT;
    // then the fire truck, line by line, and the red stone settles on its roof
    const draw = phase(u, 1.4, 3.6), fill = rise(u, 3.4, 4.4), drop = rise(u, 3.8, 4.8);
    const pl = { x: 0, y: 0, z: 0, yaw: -0.5 + 0.12 * sin(t * 0.4), scale: 1.25 };
    const v = showVehicle(b, P, 0, pl, t, { draw, fill, gem: 0, eyes: rise(u, 4.4, 4.9) });
    const top = P.proj(toWorld(pl, [0, 150 + 300 * (1 - drop), -70]));
    if (top) gem(c, top[0], top[1], P.f * 37 / top[2], 0, t, { eyes: 1, spin: 0.3 + 2 * (1 - drop), halo: 0.9 });
    if (drop > 0.95 && top) bloom(c, top[0], top[1], 120, TEAM[0].g, 0.5 * (1 - rise(u, 4.8, 5)));
    void v;
    motes(c, S.X, S.Y, t, 40, cyanH, 0.25, 50, -0.2);
  }
  function a1Four(b, c, t, u, S) {
    const dim = lerp(0.55, 0.4, rise(u, 0, 5));
    const P = aim([lerp(-240, 200, rise(u, 0, 5)), 280, -560], [0, 40, 250], 0, { f: S.f });
    yard(b, c, t, S, P, dim);
    const items = [];
    TEAM.forEach((T, j) => {
      const r = RINGS[j], pl = { x: r.x, y: 0, z: r.z, yaw: atan2(r.x - P.pos[0], r.z - P.pos[2]) + PI + 0.6, scale: 1 };
      const st = j === 4 ? { boom: 0.3 + 0.2 * sin(t), stick: -1.1, cup: -0.5 } : {};
      const draw = j === 0 ? 1 : phase(u, 0.2 + j * 0.25, 2.6 + j * 0.25), fill = j === 0 ? 1 : rise(u, 2.4 + j * 0.35, 3.2 + j * 0.35);
      items.push({ d: depthKey(P, [pl.x, 60, pl.z]), draw: () => showVehicle(b, P, j, j === 2 ? { ...pl, y: 40 + 10 * sin(t * 1.4) } : j === 1 ? { ...pl, y: 10 * sin(t) } : pl, t, { draw, fill, st, gem: rise(u, 3.0 + j * 0.3, 3.6 + j * 0.3) }) });
    });
    paint(items);
    // the sixth outline: a few lines, started and left unfinished, then gone
    const six = phase(u, 1.0, 3.6) * 0.45, gone = rise(u, 3.4, 4.6);
    if (six > 0 && gone < 1) {
      const pts = [[860, 0, 520], [860, 90, 520], [820, 130, 520], [760, 130, 520], [760, 0, 520], [700, 40, 520], [700, 110, 520]].map(p => P.proj(p)).filter(Boolean);
      if (pts.length > 2) pen(b, pts, six, '#d8dce6', 1.6, { a: 0.55 * (1 - gone), t });
    }
    motes(c, S.X, S.Y, t, 50, cyanH, 0.3, 60, -0.2);
  }
  // A Kiramai Changer in close-up: a rounded white body, a gem-shaped slot, a dial. in: how far its stone has slid in.
  function changer(c, x, y, s, j, t, sIn, lit) {
    const T = TEAM[j], w = 120 * s, h = 190 * s;
    c.save(); c.translate(x, y);
    add(c, () => glow(c, 0, 0, h * 1.2, T.g, 0.25 * lit));
    c.beginPath(); c.roundRect ? c.roundRect(-w / 2, -h / 2, w, h, 24 * s) : c.rect(-w / 2, -h / 2, w, h);
    c.fillStyle = fade(c, -w / 2, -h / 2, w / 2, h / 2, '#ffffff', '#d8dce8', '#8a90a8'); c.fill(); c.lineWidth = 2; c.strokeStyle = rgba(white, 0.8); c.stroke();
    c.beginPath(); c.roundRect ? c.roundRect(-w * 0.4, -h * 0.42, w * 0.8, h * 0.18, 8 * s) : c.rect(-w * 0.4, -h * 0.42, w * 0.8, h * 0.18); c.fillStyle = fade(c, 0, -h * 0.42, 0, -h * 0.24, MAG, magD); c.fill();
    disc(c, 0, h * 0.3, 22 * s, fade(c, 0, h * 0.3 - 22 * s, 0, h * 0.3 + 22 * s, '#f4f4ff', '#6a6a88')); ring(c, 0, h * 0.3, 15 * s, rgba(MAG, 0.8), 3 * s);
    poly(c, [[0, -h * 0.16], [32 * s, -h * 0.03], [0, h * 0.14], [-32 * s, -h * 0.03]], fade(c, 0, -h * 0.16, 0, h * 0.14, '#1a1428', '#3a3050'), rgba(CYAN, 0.6 + 0.4 * lit), 2);
    if (sIn > 0) { const gy = lerp(-h * 1.1, -h * 0.02, ease(sIn)); gem(c, 0, gy, 30 * s, j, t, { spin: 0.3 + (1 - sIn) * 3, eyes: 1 - lit * 0.6, halo: 0.6 }); }
    if (lit > 0) bloom(c, 0, -h * 0.02, 50 * s, T.g, 0.6 * lit);
    c.restore();
  }
  function a1Change(b, c, t, u, S) {
    const { X, Y } = S;
    b.fillStyle = fade(b, 0, -Y, 0, Y, '#2a1a44', '#4a2a5e', '#7a3a6e'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    for (let i = 0; i < 40; i++) { const x = (noise(i + 120) - 0.5) * X * 2.4 - u * 14 * (0.5 + noise(i + 121)), y = (noise(i + 122) - 0.5) * Y * 2; add(b, () => glow(b, x, y, 30 + 90 * noise(i + 123), [MAG, CYAN, '#ffd0f0'][i % 3], 0.15)); }
    const s = min(1, X / 760), gap = min(X * 0.36, 260);
    [3, 4, 0, 2, 1].forEach((j, k) => {
      const x = (k - 2) * gap, y = Y * 0.05 + abs(k - 2) * 30 + 8 * sin(t * 1.3 + k), sIn = phase(u, 0.3 + k * 0.28, 1.2 + k * 0.28), lit = rise(u, 1.1 + k * 0.28, 1.6 + k * 0.28);
      changer(c, x, y, s * (k === 2 ? 1.15 : 1), j, t, sIn, lit);
    });
    const call = gate(u, 1.9, 2.3, 2.8, 3.1);
    if (call > 0) { c.save(); c.globalAlpha *= call; add(c, () => glow(c, 0, Y * 0.62, 300, MAG, 0.4)); label(c, 0, Y * 0.68, 'KIRAMAI GO!', X > 700 ? 64 : 40, white); c.restore(); }
    motes(c, X, Y, t, 70, '#ffe0f4', 0.35, 70, -0.3);
  }
  function a1Suits(b, c, t, u, S) {
    const { X, Y } = S, P = aim([lerp(-90, 90, rise(u, 0, 4.5)), 125, lerp(-330, -260, rise(u, 0, 4.5))], [0, 115, 300], 0, { f: S.f });
    yard(b, c, t, S, P, 0.4);
    const items = [];
    TEAM.forEach((T, j) => {
      const k = [2, 1, 4, 3, 0].indexOf(j) - 2, pl = { x: k * 150, y: 0, z: 300 + abs(k) * 40, scale: 1 };
      pl.yaw = rig.face([pl.x, 0, pl.z], [0, 0, -800]);
      const fill = rise(u, 0.8 + abs(k) * 0.3, 2.0 + abs(k) * 0.3), pose = idle(track([[0, 'henshin'], [2.4, 'ready', 0.4], [3.4, 'victory']], u), t, j, 0.4);
      items.push({ d: depthOf(P, pl), draw: () => {
        const g = P.proj([pl.x, 0, pl.z]);
        if (g) pool(b, g[0], g[1], P.f * 90 / g[2], P.f * 22 / g[2], T.g, 0.3 + 0.4 * fill);
        if (fill < 1) { b.save(); b.globalAlpha *= 0.7 * (1 - fill); RANGER[j].draw(b, P, pl, pose, t, { look: { suit: cyanH, trim: CYAN, dark: cyanD, accent: white, visor: cyanD, decorate: null } }); b.restore(); }
        if (fill > 0) { b.save(); b.globalAlpha *= fill; const o = RANGER[j].draw(b, P, pl, pose, t); b.restore();
          // the sparkle wash that turns the sketch into a suit
          if (o && fill < 1 && o.joints.head && o.joints.footL) { const y = lerp(o.joints.head[1], o.joints.footL[1], fill); for (let i = 0; i < 8; i++) sparkle(c, o.joints.head[0] + (noise(i + j * 9) - 0.5) * 60, y + (noise(i + j * 9 + 1) - 0.5) * 20, 3, T.h, 0.9); } }
      } });
    });
    paint(items);
    motes(c, X, Y, t, 50, cyanH, 0.3, 80, -0.25);
  }
  function a1Tap(b, c, t, u, S) {
    const P = aim([lerp(-260, -120, rise(u, 0, 4.5)), lerp(260, 420, rise(u, 0, 4.5)), lerp(500, 700, rise(u, 0, 4.5))], [0, 520, 1600], 0, { f: S.f });
    tapState.turn = ramp(u, 0.6, 2.4) * 1.6; tapState.flow = 1 - rise(u, 1.0, 2.8);
    const r = townScene(b, c, t, S, P, { closeAt: 41.2, pose: idle(track([[0, 'roar'], [2.6, 'kneel', 1]], u), t, 3, 0.5), gone: i => rise(u, 2.4 + i * 0.12, 3.4 + i * 0.12) });
    // the five stones circle the tap and turn it
    const hq = P.proj([0, 3 * 196, 1600]);
    if (hq) TEAM.forEach((T, j) => {
      const an = u * 2.2 + j * tau / 5, R = P.f * 110 / hq[2];
      gem(c, hq[0] + cos(an) * R * 1.4, hq[1] - R * 0.5 + sin(an) * R * 0.4, P.f * 48 / hq[2], j, t, { eyes: 1, spin: an, halo: 0.7 });
    });
    // grunts that dissolve leave sparkles
    PUDDLES.forEach((p, i) => { const g = phase(u, 2.4 + i * 0.12, 3.6 + i * 0.12); if (g <= 0 || g >= 1 || i % 3 === 2) return; const q = P.proj([p.x, 100 + 200 * g, p.z]); if (q) for (let k = 0; k < 6; k++) sparkle(c, q[0] + (noise(k + i * 5) - 0.5) * 60, q[1] + (noise(k + i * 5 + 2) - 0.5) * 80, 3, k % 2 ? CYAN : magH, 1 - g); });
    motes(c, S.X, S.Y, t, 60, '#fff0c8', 0.35 * (1 - r.dim), 90, -0.3);
  }
  function a1Home(b, c, t, u, S) {
    const P = aim([lerp(-120, 0, rise(u, 0, 3.5)), lerp(380, 900, rise(u, 0, 3.5)), lerp(600, -600, rise(u, 0, 3.5))], [0, 300, 1700], 0, { f: S.f });
    tapState.turn = 1.6; tapState.flow = 0;
    townScene(b, c, t, S, P, { dim: 0, pose: idle('kneel', t, 3, 0.4), gone: () => 1 });
    shafts(b, -S.X * 0.6, -S.Y * 1.1, { angle: 1.1, spread: 0.6, length: S.Y * 2.2, n: 7, width: 180, col: '#fff4d8', a: 0.3, t, seed: 9, motes: 60 });
    motes(c, S.X, S.Y, t, 90, '#fff0c8', 0.4, 100, -0.35);
    const outs = TEAM.map((T, j) => [(j - 2) * S.X * 0.32, S.Y * 0.4]);
    return { outs };
  }

  async function charge({ rotor }) {
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc, rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('kiramager', 'after'), -120, -106, 240, 545);
    const wide = X > 700, kz = wide ? 0.42 : 0.5, kHome = wide ? [-X + 170, -Y + 150] : [-X + 120, -Y + 140];
    const S = { X, Y, f: wide ? 680 : 740, wide };
    const list = [[0, a1Space], [ACT1[0], a1Wake], [ACT1[1], a1Sludge], [ACT1[2], a1Doodle], [ACT1[3], a1Drawn], [ACT1[4], a1Four], [ACT1[5], a1Change], [ACT1[6], a1Suits], [ACT1[7], a1Tap], [ACT1[8], a1Home]];
    await shoot(48000, safe('Act 1', (b, c, t) => {
      const enter = rise(t, 0, 2.4), kzNow = lerp(rect.width / 240 / k, kz, enter), kp = mix(start, kHome, enter);
      const res = shots(b, c, t, S, list);
      // five lights from the town to the marks
      const marks = TEAM.map((T, j) => rise(t, 46 + j * 0.18, 46.4 + j * 0.18));
      if (res.outs) TEAM.forEach((T, j) => {
        const fu = phase(t, 45 + j * 0.18, 46.2 + j * 0.18); if (fu <= 0 || fu >= 1) return;
        const from = res.outs[j], to = markAt(kp[0], kp[1], kzNow, T.mark), ctl = [lerp(from[0], to[0], 0.3), min(from[1], to[1]) - Y * 0.4], p = curve(from, ctl, to, ease(fu));
        const tl = []; for (let q = 0; q < 10; q++) tl.push(curve(from, ctl, to, ease(max(0, fu - q * 0.03))));
        pen(c, tl.reverse(), 1, T.g, 2.4, { a: 0.9 }); gem(c, p[0], p[1], lerp(24, 8, fu), j, t, { eyes: 1, halo: 0.6 });
      });
      const keyA = 1 - rise(t, 47.2, 48);
      keyLight(c, kp, kzNow, t, marks, keyA * (t > 44 ? 1 : 0.4));
      place(key, kp[0], kp[1], kzNow, 0, keyA);
      dips(c, X, Y, t, ACT1.slice(0, 9).filter((_, i) => i !== 6));
      if (t > 47.2) full(c, X, Y, rgba(navy, 0.9 * rise(t, 47.2, 48)));
      // the first shot opens out of the key's gem
      if (t < 2.2) {
        const rv = rise(t, 0.3, 2.2), r = lerp(30, hypot(X, Y) * 1.2, rv), ep = [kp[0], kp[1] + 112 * kzNow];
        c.save(); c.beginPath(); c.rect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6); c.arc(ep[0], ep[1], r, 0, tau, true); c.fillStyle = ink; c.fill('evenodd'); c.restore();
        ring(c, ep[0], ep[1], r, rgba(CYAN, 0.7 * (1 - rv)), 4);
      }
    })).finished;
    if (rotor.isConnected && !reduced()) {
      const veil = pageLayer();
      svgEl('rect', { width: '100%', height: '100%', fill: navy }, veil);
      veil.animate([{ opacity: 0.9 }, { opacity: 0.9, offset: 0.5 }, { opacity: 0 }], { duration: 900 }).finished.then(() => veil.remove(), () => veil.remove());
    }
  }

  // ================================= ACT 2: Shine Through (42 s) =================================
  // Set pieces, not a chase. The part (the visor strip, its seven amber lights circling it) glides down a street of
  // light lines; colour fills the blocks behind it. Where the road ends at a canyon of sludge, the line draws a ramp
  // across and the part slides over it. In a plaza it sinks into a sludge mound: the excavator digs it out, the
  // helicopter lifts it on a cable, and the jet takes it high. It comes down over a black sea and its glow leaves
  // clean water behind it. On the shore grunts lock arms; the five stones circle and turn them to sparkling dust. The
  // dark crawls over the sun; the part shines through it, and far off a sixth glint shows for a moment and hides. Last,
  // the five stones stack into one column under the part and launch it up through the dark, which comes apart.
  const ACT2 = [9, 17, 24, 30, 37, 42];
  const GAP = [3400, 3900];
  const rampPt = s => [0, sin(s * PI) * 220 + 20, lerp(GAP[0] - 260, GAP[1] + 260, s)];
  function a2Street(b, c, t, u, S) {
    const { X, Y } = S, z = 200 + ramp(u, 0, 2) * 260, partZ = min(z + 520, GAP[0] - 260) + max(0, (u - 6.1) / 2.4) * 0;
    const ru = phase(u, 6.1, 8.6), pz = u < 6.1 ? min(z + 520, 200 + 520 + ramp(u, 0, 2) * 260) : 0;
    const roll = 0.06 * sin(u * 0.6);
    let pp;
    if (u < 6.1) pp = [0, 110 + 12 * sin(t * 2), pz]; else pp = rampPt(ease(ru)), pp[1] += 50;
    const camZ = u < 6.1 ? z : lerp(z, GAP[1] - 300, rise(u, 6.1, 9));
    const P = aim([lerp(0, -150, rise(u, 5, 7)), lerp(150, 320, rise(u, 5, 7.5)), min(camZ, pp[2] - 380)], [pp[0], pp[1] - 10, pp[2] + 500], roll, { f: S.f });
    b.rotate(roll); c.rotate(roll);
    const dim = 0.25;
    skyDay(b, X, Y, P, dim * 0.6, { t });
    ground(b, P, ['#b8c4b0', '#d8e2d0', '#f2f4ec']);
    street(b, P, 0, -800, GAP[0]); street(b, P, 0, GAP[1], 12000);
    // the canyon: sludge below the road's broken ends
    face(b, P, [[-1600, -140, GAP[0]], [1600, -140, GAP[0]], [1600, -140, GAP[1]], [-1600, -140, GAP[1]]], q => vfade(b, q, SL[0], SL[1], SL[2]));
    for (const zz of GAP) face(b, P, [[-1600, 0, zz], [1600, 0, zz], [1600, -140, zz], [-1600, -140, zz]], q => vfade(b, q, '#4a4058', '#8a8098', '#c8c0d8'));
    for (let i = 0; i < 14; i++) { const q = P.proj([(noise(i + 200) - 0.5) * 1800, -130, lerp(GAP[0] + 40, GAP[1] - 40, noise(i + 201))]); if (q) blob(b, q[0], q[1], P.f * (30 + 40 * noise(i + 202)) / q[2], i, t); }
    const items = [], wire = town(b, P, X, Y, t, items, { far: 5600, fill: s => rise(pp[2] - s.cz, -100, 260) });
    paint(items); wire();
    // the ramp: the line draws it, then it turns solid
    const draw = phase(u, 4.4, 6.1), solidA = rise(u, 5.6, 6.6);
    const R = []; for (let i = 0; i <= 30; i++) R.push(rampPt(i / 30));
    if (solidA > 0) for (let i = 0; i < 30; i++) { const a = R[i], q = R[i + 1]; face(b, P, [[-70, a[1], a[2]], [70, a[1], a[2]], [70, q[1], q[2]], [-70, q[1], q[2]]], qq => vfade(b, qq, rgba(MAG, solidA), rgba(magH, solidA), rgba(cyanH, solidA)), rgba(white, 0.3 * solidA), 1); }
    const rq = R.map(p => P.proj(p)).filter(Boolean);
    if (rq.length > 2) pen(c, rq, draw, CYAN, 3, { t, tip: draw < 1 });
    const res = { pp: P.proj(pp), z: 3.2, rl: roll };
    if (res.pp) res.z = clamp(P.f * 3.2 / res.pp[2] * 1.1, 0.8, 4.5);
    motes(c, X, Y, t, 50, '#fff0f8', 0.3, 210, -0.2);
    return res;
  }
  const MOUND = [-40, 0, 700];
  function a2Plaza(b, c, t, u, S) {
    const { X, Y } = S, up = rise(u, 5.4, 8);
    const P = aim([lerp(-420, -200, rise(u, 0, 8)), lerp(240, 200, up), lerp(-260, 0, rise(u, 0, 8))], [lerp(-60, 60, rise(u, 0, 8)), lerp(150, 900, up), 700], 0, { f: S.f });
    skyDay(b, X, Y, P, 0.2, { t, sunEl: 0.5 });
    ground(b, P, ['#c0b8d0', '#e0d8ea', '#f6f0fa']);
    paving(b, P, MOUND[0], MOUND[2], 1200, 0);
    space.ringOn(b, P, MOUND[0], MOUND[2], 420, rgba(MAG, 0.35), 2);
    const items = [], wire = town(b, P, X, Y, t, items, { far: 5200, fill: () => 1, skip: s => hypot(s.cx - MOUND[0], s.cz - MOUND[2]) < 1250 || s.cz < -200 });
    // the mound
    const sink = 1 - rise(u, 1.6, 2.4) * 0.6;
    items.push({ d: depthKey(P, MOUND), draw: () => { puddle(b, P, MOUND[0], MOUND[2], 220, 4, t); for (let i = 0; i < 9; i++) { const q = P.proj([MOUND[0] + (noise(i + 220) - 0.5) * 240, 30 + 60 * noise(i + 221) * sink, MOUND[2] + (noise(i + 222) - 0.5) * 160]); if (q) blob(b, q[0], q[1], P.f * (50 + 30 * noise(i + 223)) * sink / q[2], i, t); } } });
    // the excavator digs: boom down, bucket in, boom up with the part
    const dig = u < 2.6 ? track([[0, { boom: 0.55, stick: -1.0, cup: -0.4 }], [0.9, { boom: -0.05, stick: -1.5, cup: 0.4 }], [1.5, { boom: -0.05, stick: -1.5, cup: -1.2 }], [2.5, { boom: 0.6, stick: -0.9, cup: -1.4 }]], u) : { boom: 0.6, stick: -0.9, cup: -1.4 };
    const dpl = { x: -380, y: 0, z: 700, yaw: -PI / 2, scale: 1.2 };
    let tip = null;
    items.push({ d: depthKey(P, [-380, 60, 700]), draw: () => { const v = showVehicle(b, P, 4, dpl, t, { st: dig }); tip = v.tip; } });
    // the helicopter comes down, and the jet sweeps in
    const hy = lerp(900, 420, rise(u, 2.2, 3.6)) + lerp(0, 600, rise(u, 4.6, 6.4)), hpl = { x: lerp(200, 0, rise(u, 2.2, 3.6)), y: hy, z: 760, yaw: -0.4, scale: 1 };
    items.push({ d: depthKey(P, [hpl.x, hpl.y, hpl.z]), draw: () => showVehicle(b, P, 1, hpl, t) });
    const ju = phase(u, 4.6, 8), jpl = { x: lerp(1400, -200, ease(ju)), y: lerp(700, 1500, ju * ju), z: lerp(1200, 900, ju), yaw: PI / 2 + 0.3 - 0.3 * ju, scale: 1.1 };
    if (ju > 0) items.push({ d: depthKey(P, [jpl.x, jpl.y, jpl.z]), draw: () => showVehicle(b, P, 2, jpl, t) });
    paint(items); wire();
    // where the part is: in the mound, in the bucket, on the cable, on the jet's back
    let pw;
    const tipW = tip || [MOUND[0] - 60, 120, MOUND[2]];
    if (u < 1.5) pw = [MOUND[0], 50 * (1 - rise(u, 0, 1.2)) + 20, MOUND[2]];
    else if (u < 3.4) pw = tipW;
    else if (u < 5.6) pw = mix3(tipW, [hpl.x, hpl.y - 160, hpl.z], rise(u, 3.4, 4.2));
    else pw = mix3([hpl.x, hpl.y - 160, hpl.z], toWorld(jpl, [0, 110, 0]), rise(u, 5.6, 6.6));
    if (u > 3.0 && u < 6.4) { const a = P.proj([hpl.x, hpl.y + 20, hpl.z]), q = P.proj(pw); if (a && q) line(c, [a, q], rgba('#e8e8f4', 0.8 * gate(u, 3.0, 3.4, 5.8, 6.4)), 2); }
    const pp = P.proj(pw), res = { pp, z: pp ? clamp(P.f * 3 / pp[2], 0.7, 4) : 1, hide: u < 1.1 ? 1 - rise(u, 0.6, 1.1) : 0 };
    if (u < 1.1) res.hide = 0; if (u > 0.8 && u < 1.6) res.a = 1 - gate(u, 0.8, 1.1, 1.3, 1.6) * 0.8;
    motes(c, X, Y, t, 40, '#fff0f8', 0.3, 230, -0.2);
    return res;
  }
  function a2Sea(b, c, t, u, S) {
    const { X, Y } = S, roll = -0.05 * sin(u * 0.5);
    const z = 0 + ramp(u, 0, 1.5) * 300, pw = [80 * sin(u * 0.5), lerp(600, 60, rise(u, 0, 3)), z + 900];
    const P = aim([lerp(300, 0, rise(u, 0, 4)), lerp(700, 260, rise(u, 0, 4)), z], [pw[0], pw[1] - 60, pw[2] + 600], roll, { f: S.f });
    b.rotate(roll); c.rotate(roll);
    skyDay(b, X, Y, P, 0.45, { t, sunEl: 0.18, sunAz: 0.2 });
    face(b, P, [[-30000, 0, -2000], [30000, 0, -2000], [30000, 0, 60000], [-30000, 0, 60000]], q => vfade(b, q, SL[0], SL[1], '#6a4a7a'));
    const s = farPoint(P, 0.2, 0.18); if (s) add(b, () => { for (let i = 0; i < 30; i++) line(b, [[s[0] + (noise(i + 240) - 0.5) * 300, P.horizon * 0 + s[1] + 40 + i * 8], [s[0] + (noise(i + 240) - 0.5) * 300 + 60, s[1] + 40 + i * 8]], rgba('#fff0c8', 0.25 * (1 - i / 30)), 2); });
    // floating lumps, and the clean wake: water that turns blue and sparkles where the part has passed
    for (let i = 0; i < 40; i++) {
      const lx = (noise(i + 250) - 0.5) * 2400, lz = z + 200 + noise(i + 251) * 4200, q = P.proj([lx, 10, lz]); if (!q) continue;
      const clean = lz < pw[2] && abs(lx - pw[0]) < 60 + (pw[2] - lz) * 0.3;
      blob(b, q[0], q[1], P.f * (30 + 30 * noise(i + 252)) / q[2], i, t, clean ? 1 - rise(pw[2] - lz, 0, 500) : 1);
    }
    const W = [];
    for (let i = 0; i <= 24; i++) { const zz = lerp(max(-400, z - 400), pw[2], i / 24), w = 40 + (pw[2] - zz) * 0.32; W.push([zz, w, 80 * sin((zz - 900) / 300 * 0.5)]); }
    for (let i = 0; i < 24; i++) { const [z0, w0, x0] = W[i], [z1, w1, x1] = W[i + 1], k = i / 24; face(b, P, [[x0 - w0, 1, z0], [x0 + w0, 1, z0], [x1 + w1, 1, z1], [x1 - w1, 1, z1]], q => vfade(b, q, rgba('#1a6ab8', 0.9), rgba('#4ab0e8', 0.9), rgba('#c8f4ff', 0.6 + 0.3 * k))); }
    for (let i = 0; i < 120; i++) { const zz = lerp(z, pw[2], noise(i + 260)), w = 40 + (pw[2] - zz) * 0.3, q = P.proj([(noise(i + 261) - 0.5) * 2 * w, 3, zz]); if (q) sparkle(c, q[0], q[1], 1.5 + 2 * noise(i + 262), i % 3 ? cyanH : white, 0.6 * (0.5 + 0.5 * sin(t * 2 + i))); }
    const pp = P.proj(pw);
    motes(c, X, Y, t, 40, cyanH, 0.25, 270, -0.15);
    return { pp, z: pp ? clamp(P.f * 3 / pp[2], 0.8, 3.6) : 1, rl: roll };
  }
  function a2Wall(b, c, t, u, S) {
    const { X, Y } = S, P = aim([lerp(-120, 120, rise(u, 0, 6)), 165, lerp(80, 300, rise(u, 0, 6))], [0, 125, 900], 0, { f: S.f });
    skyDay(b, X, Y, P, 0.4, { t });
    face(b, P, [[-30000, 0, 950], [30000, 0, 950], [30000, 0, 60000], [-30000, 0, 60000]], q => vfade(b, q, '#1a2a4a', '#3a6a9a', '#8ac8e8'));
    face(b, P, [[-30000, 0.5, -2000], [30000, 0.5, -2000], [30000, 0.5, 950], [-30000, 0.5, 950]], q => vfade(b, q, '#a89878', '#e0d0b8', '#f4ecdc'));
    paving(b, P, 0, 500, 700, 0.2);
    add(b, () => { for (let i = 0; i < 3; i++) seg(b, P, [-30000, 1, 955 + i * 30 + 10 * sin(t + i)], [30000, 1, 955 + i * 30 + 10 * sin(t + i)], rgba(white, 0.4 - i * 0.1), 3); });
    const items = [];
    for (let i = 0; i < 15; i++) {
      const x = (i - 7) * 104, gone = rise(u, 2.6 + abs(i - 7) * 0.16, 3.6 + abs(i - 7) * 0.16), pl = { x, y: 0, z: 880, yaw: PI, scale: 1 };
      if (gone >= 1) continue;
      items.push({ d: depthOf(P, pl), draw: () => { b.save(); b.globalAlpha *= 1 - gone; GRUNT.draw(b, P, pl, idle(LINKED, t, i, 0.5), t); b.restore();
        if (gone > 0) { const q = P.proj([x, 100 + gone * 120, 880]); if (q) for (let k = 0; k < 10; k++) { const an = noise(k + i * 11) * tau, d = gone * 90 * noise(k + i * 11 + 1); sparkle(c, q[0] + cos(an) * d * P.f / q[2], q[1] + sin(an) * d * P.f / q[2] - gone * 30, 2.4, k % 2 ? magH : cyanH, 1 - gone); disc(c, q[0] + cos(an + 1) * d * 0.8 * P.f / q[2], q[1] + sin(an + 1) * d * P.f / q[2], 1.6, rgba(SL[1], 1 - gone)); } } } });
    }
    paint(items);
    const pw = [0, 120 + 10 * sin(t * 2), lerp(420, 640, rise(u, 0, 2.2))], pp = P.proj(pw);
    // the five stones circle the part and fly at the wall
    TEAM.forEach((T, j) => {
      const an = u * 2.6 + j * tau / 5, out = rise(u, 2.2 + j * 0.1, 3.0 + j * 0.1), back = rise(u, 4.2, 5.4);
      const w = mix3([pw[0] + cos(an) * 160, pw[1] + sin(an) * 70, pw[2]], [(j - 2) * 220, 120, 840], out * (1 - back));
      const q = P.proj(w); if (q) { gem(c, q[0], q[1], P.f * 30 / q[2], j, t, { eyes: 1, spin: an, halo: 0.7 }); if (out > 0 && back < 1) pen(c, [pp || q, q], 1, T.g, 1.5, { a: 0.4 * out * (1 - back) }); }
    });
    motes(c, X, Y, t, 40, '#fff0f8', 0.3, 280, -0.2);
    return { pp, z: pp ? clamp(P.f * 3 / pp[2], 0.8, 4) : 1 };
  }
  // The sky with the dark crawling over the sun. e: eclipse 0..1, crack: the dark coming apart.
  function eclipseSky(b, c, X, Y, t, e, crack) {
    const d = e * (1 - crack);
    b.fillStyle = fade(b, 0, -Y, 0, Y, tint('#5ab8f0', '#0c0618', d), tint('#bce4ff', '#2a1438', d), tint('#ffe8f2', '#4a2a4a', d)); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    const sx = X * 0.18, sy = -Y * 0.42, R = min(X, Y) * 0.13;
    add(b, () => { glow(b, sx, sy, R * 7, '#fff2c8', 0.55 * (1 - d * 0.6)); disc(b, sx, sy, R, '#fffbe8'); });
    // the dark disc and its corona
    const dx = lerp(-X * 1.2, sx, ease(e)), dy = lerp(-Y * 0.1, sy, ease(e));
    if (e > 0 && crack < 1) {
      b.save(); b.globalAlpha *= 1 - crack;
      blob(b, dx, dy, R * 1.08, 2, t);
      if (e > 0.85) add(b, () => { for (let i = 0; i < 36; i++) { const an = i / 36 * tau + t * 0.05, l = R * (1.2 + 0.5 * noise(i + 300) + 0.1 * sin(t + i)); line(b, [[dx + cos(an) * R * 1.05, dy + sin(an) * R * 1.05], [dx + cos(an) * l, dy + sin(an) * l]], rgba('#ffd8f0', 0.35 * (e - 0.85) / 0.15), 3); } });
      // tendrils of dark reaching across the sky
      for (let i = 0; i < 8; i++) { const an = noise(i + 310) * tau, pts = []; for (let k = 0; k < 12; k++) { const r = R * (1 + k * 0.5 * e); pts.push([dx + cos(an + 0.2 * sin(k + t * 0.4)) * r, dy + sin(an + 0.2 * sin(k + t * 0.4)) * r]); } line(b, pts, rgba(SL[1], 0.5 * e), 18 * (1 - 0.5 * e)); }
      b.restore();
    }
    if (crack > 0 && crack < 1) add(b, () => { for (let i = 0; i < 14; i++) { const an = i / 14 * tau + 0.2, l = R * (1 + crack * 6); line(b, [[sx + cos(an) * R, sy + sin(an) * R], [sx + cos(an) * l, sy + sin(an) * l]], rgba('#ffe8c8', 0.45 * (1 - crack)), 6); } for (let i = 0; i < 60; i++) { const an = noise(i + 320) * tau, l = R * (1 + crack * 8 * noise(i + 321)); sparkle(b, sx + cos(an) * l, sy + sin(an) * l, 3, i % 2 ? magH : cyanH, 1 - crack); } });
    return [sx, sy, R];
  }
  function skyline(b, X, Y, e, sh = 0) {
    for (let i = 0; i < 26; i++) { const w = X * (0.06 + 0.06 * noise(i + 330)), x = -X * 1.2 + i * X * 0.1 - sh, h = Y * (0.12 + 0.35 * noise(i + 331)); b.fillStyle = fade(b, 0, Y - h, 0, Y, tint('#6a5a8a', '#0a0612', e), tint('#3a2a5a', '#060410', e)); b.fillRect(x, Y - h, w, h + 4); }
  }
  function a2Eclipse(b, c, t, u, S) {
    const { X, Y } = S, e = rise(u, 0, 4);
    const sun = eclipseSky(b, c, X, Y, t, e, 0);
    skyline(b, X, Y, e, u * 6);
    const pp = [lerp(-X * 0.1, sun[0] - X * 0.05, rise(u, 1, 6)), lerp(Y * 0.7, sun[1] + sun[2] * 2.2, rise(u, 0.5, 6.5))], z = lerp(2.2, 3.4, rise(u, 1, 6));
    // the part shines through: a halo where the sky clears round it
    const halo = rise(u, 3.5, 6.5) * 0.8 + 0.2;
    add(b, () => { glow(b, pp[0], pp[1], 260 * halo, '#fff2c8', 0.35 * halo); glow(b, pp[0], pp[1], 520 * halo, MAG, 0.18 * halo); });
    // a sixth glint far off in the dark, a moment, then it hides
    const g = swell(u, 3.2, 3.9, 4.5, 5.4);
    if (g > 0) { sparkle(c, -X * 0.82, -Y * 0.08, 5, '#e8ecf4', g); add(c, () => glow(c, -X * 0.82, -Y * 0.08, 50, '#c8ccd8', 0.4 * g)); }
    motes(c, X, Y, t, 40, magH, 0.2 + 0.2 * e, 290, -0.1);
    return { pp, z };
  }
  function a2Stack(b, c, t, u, S) {
    const { X, Y } = S, crack = rise(u, 2.4, 4.4);
    const sun = eclipseSky(b, c, X, Y, t, 1, crack);
    skyline(b, X, Y, 1 - crack, 36 + u * 6);
    shafts(b, sun[0], sun[1], { angle: PI / 2 + 0.3, spread: 1.4, length: Y * 2, n: 9, width: 200, col: '#fff4d8', a: 0.35 * crack, t, seed: 13, motes: 40 });
    // the stones stack into a column under the part, then the column launches up to the dark
    const base = [lerp(-X * 0.15, sun[0] - X * 0.05, 0.85), Y * 0.55], launch = rise(u, 1.4, 2.6), top = [lerp(base[0], sun[0], launch), lerp(base[1] - 230, sun[1], launch)];
    const order = [4, 3, 2, 1, 0];
    order.forEach((j, k) => {
      const inn = rise(u, 0 + k * 0.18, 0.8 + k * 0.18), from = [(k % 2 ? 1 : -1) * X * 1.1, -Y * 0.2 + k * 60], at = [lerp(base[0], top[0], launch), lerp(base[1] - k * 46, top[1] + (4 - k) * 46 + 230 - 230 * launch, launch)];
      const p = curve(from, [lerp(from[0], at[0], 0.5), from[1] - 200], at, ease(inn));
      gem(c, p[0], p[1], lerp(46, 26, launch), j, t, { eyes: 1 - launch * 0.5, spin: 0.3 + launch * 6, halo: 0.8 });
    });
    if (launch > 0 && launch < 1) { const tl = []; for (let q = 0; q < 16; q++) tl.push([lerp(base[0], top[0], max(0, launch - q * 0.05)), lerp(base[1], top[1], max(0, launch - q * 0.05))]); add(c, () => ribbon(c, tl, 30, magH, 0.5)); }
    const pp = [top[0], top[1] - 26 * (1 - launch) - 230 * (1 - launch) * 0], z = 2.6;
    motes(c, X, Y, t, 100, '#fff0c8', 0.4 * crack, 340, -0.35);
    return { pp: [lerp(base[0], top[0], launch), lerp(base[1] - 250, top[1] - 40, launch)], z, a: 1 - rise(u, 4.2, 4.8) };
  }

  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y, place, shoot } = sc, piece = lightPiece(sc, LIGHTS[0]);
    for (const p of pieces) p.style.visibility = 'hidden';
    const wide = X > 700, S = { X, Y, f: wide ? 660 : 720, wide };
    const list = [[0, a2Street], [ACT2[0], a2Plaza], [ACT2[1], a2Sea], [ACT2[2], a2Wall], [ACT2[3], a2Eclipse], [ACT2[4], a2Stack]];
    const tail = [];
    const job = shoot(duration, safe('Act 2', (b, c, ts) => {
      const t = ts * 42000 / duration;
      const res = shots(b, c, t, S, list), rl = res.rl || 0;
      if (!res.pp) { place(piece, 0, 0, 0.01, 0, 0); tail.length = 0; return; }
      // the planes are rolled for a banking camera; the SVG is not, so turn the point by the same roll
      const x = res.pp[0] * cos(rl) - res.pp[1] * sin(rl), y = res.pp[0] * sin(rl) + res.pp[1] * cos(rl), a = (res.a ?? 1) * (1 - rise(t, 41.2, 42));
      if (tail[0] && hypot(tail[0][0] - x, tail[0][1] - y) > 120) tail.length = 0;
      tail.unshift([x, y]); tail.length = min(tail.length, 14);
      c.save(); c.rotate(-rl); partGlow(c, [x, y], res.z, t, a, tail.slice().reverse()); c.restore();
      place(piece, x, y, res.z, 0, a);
      dips(c, X, Y, t, ACT2.slice(0, 4));
      if (t < 1.0) full(c, X, Y, rgba(navy, 0.9 * (1 - rise(t, 0, 1.0))));
      if (t > 41.2) full(c, X, Y, rgba(navy, rise(t, 41.2, 42)));
    }), () => { for (const p of pieces) p.style.visibility = ''; });
    return job.stop;
  }

  // ================================= ACT 3: Ignition (46 s) =================================
  // The bay is drawn in lines of light and fills in round the robot, which stands there from the start. Sludge climbs
  // the walls and the robot's lights go down; the five stones push it back with their light. The part comes down the
  // line to the head, the visor locks in, and the line runs on down the body, lighting the chest, the belly, the shins
  // and the feet in one slow wave that builds and holds: the robot is complete. The stones settle at its feet, the bay
  // doors open on dawn, sparkles drift up like fireflies, and the line signs the corner as the key comes back.
  const RS = 1.6, RW = sy => [0, (548 - sy) * RS, 0];
  const HALL = { x: 1500, z0: -1500, z1: 1300, h: 1900 };
  function hallFaces(open) {
    const f = [], wallC = '#5a5470', { x, z0, z1, h } = HALL;
    f.push({ p: [[-x, 0, z1], [x, 0, z1], [x, h, z1], [-x, h, z1]], col: wallC, ctr: [0, h / 2, 0], wall: 'back', inner: true });
    f.push({ p: [[-x, 0, z0], [-x, 0, z1], [-x, h, z1], [-x, h, z0]], col: wallC, ctr: [0, h / 2, 0], inner: true }, { p: [[x, 0, z1], [x, 0, z0], [x, h, z0], [x, h, z1]], col: wallC, ctr: [0, h / 2, 0], inner: true });
    f.push({ p: [[-x, h, z0], [-x, h, z1], [x, h, z1], [x, h, z0]], col: '#3a3450', ctr: [0, h / 2, 0], inner: true });
    for (const s of [-1, 1]) { f.push(...box(s * 700 - 30, s * 700 + 30, 0, h, z1 - 60, z1, '#7a7490')); f.push(...box(s * x - s * 260, s * x, 640, 680, z0 + 200, z1, '#8a84a0')); }
    for (let i = 0; i < 3; i++) f.push(...box(-x, x, h - 120, h - 80, -600 + i * 600, -560 + i * 600, '#6a6480'));
    void open;
    return f;
  }
  function hall(b, c, P, X, Y, t, o) {
    const { x, z0, z1, h } = HALL, draw = o.draw ?? 1, fill = o.fill ?? 1, dim = o.dim || 0;
    b.fillStyle = fade(b, 0, -Y, 0, Y, '#0c0a1a', '#1a1630', '#2a2440'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    // dawn through the doors behind
    const open = o.open || 0;
    if (open > 0) {
      const dw = 690 * open, q = [[-dw, 0, z1 + 2], [dw, 0, z1 + 2], [dw, h - 140, z1 + 2], [-dw, h - 140, z1 + 2]];
      face(b, P, q, qq => vfade(b, qq, '#ffd8b0', '#ffb0c8', '#8a8ad8'));
      const s = P.proj([0, 400, z1 + 4000]); if (s) add(b, () => glow(b, s[0], s[1], 600, '#fff0c8', 0.5 * open));
    }
    const fl = face(b, P, [[-x, 0, z0], [x, 0, z0], [x, 0, z1], [-x, 0, z1]], q => vfade(b, q, tint('#3a3650', '#120c1a', dim), tint('#6a6488', '#1a1426', dim), tint('#9a94b8', '#2a2034', dim)));
    void fl;
    for (let i = -6; i <= 6; i++) seg(b, P, [i * 240, 1, z0], [i * 240, 1, z1], rgba(CYAN, 0.12 * fill), 1);
    const F = hallFaces(open);
    if (fill > 0) {
      const back = F.filter(f => !f.wall || open <= 0), doors = [];
      if (open > 0) { const dw = 690 * open; doors.push({ p: [[-x, 0, z1], [-dw, 0, z1], [-dw, h, z1], [-x, h, z1]], col: '#5a5470', ctr: [0, h / 2, 0], inner: true }, { p: [[dw, 0, z1], [x, 0, z1], [x, h, z1], [dw, h, z1]], col: '#5a5470', ctr: [0, h / 2, 0], inner: true }, { p: [[-dw, h - 140, z1], [dw, h - 140, z1], [dw, h, z1], [-dw, h, z1]], col: '#5a5470', ctr: [0, h / 2, 0], inner: true }); }
      drawFaces(b, P, [...back, ...doors], { a: fill, k: 1 - dim * 0.6, rim: CYAN });
    }
    if (fill < 1 && draw > 0) sketch(b, P, F, draw, cyanH, 1.4, { a: 1 - fill * 0.9 });
    // lamps down the side walls and panel seams for depth
    if (fill > 0) {
      for (const sx of [-1, 1]) for (let zz = z0 + 300; zz < z1; zz += 320) for (const yy of [420, 1200]) {
        const q = P.proj([sx * (x - 6), yy, zz]); if (!q) continue;
        bloom(b, q[0], q[1], P.f * 40 / q[2], (zz / 320 + (yy > 500)) % 2 ? CYAN : magH, 0.5 * fill * (1 - dim * 0.75));
      }
      b.save(); b.globalAlpha *= 0.4 * fill;
      for (const sx of [-1, 1]) for (let zz = z0 + 140; zz < z1; zz += 320) seg(b, P, [sx * (x - 3), 0, zz], [sx * (x - 3), h, zz], rgba('#2a2440', 1), 2);
      b.restore();
    }
    // the sludge on the walls: a ragged rising edge
    const lv = o.sludge || 0;
    if (lv > 0) for (const sx of [-1, 1]) {
      const pts = [];
      for (let i = 0; i <= 24; i++) { const z = lerp(z0 + 200, z1, i / 24), yy = lv * (500 + 300 * noise(i + 400 + sx)) + 40 * sin(t * 1.1 + i); pts.push(P.proj([sx * (x - 2), max(0, yy), z])); }
      const bot = [P.proj([sx * (x - 2), 0, z1]), P.proj([sx * (x - 2), 0, z0 + 200])];
      const all = [...pts, ...bot].filter(Boolean);
      if (all.length > 4) { const ys = all.map(p => p[1]); poly(b, all, fade(b, 0, min(...ys), 0, max(...ys), SL[2], SL[1], SL[0])); }
    }
  }

  async function land({ robot }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc;
    const frame = vector(root.SentaiRobot.render(40), -200, -223, 400, 560);
    const pieces = LIGHTS.map(L => lightPiece(sc, L));
    const key = vector(root.SentaiKeys.renderKey('kiramager', 'after'), -120, -106, 240, 545);
    const wide = X > 700, f = wide ? 640 : 700, kz = 0.42, keyAt = [wide ? -min(X - 160, 420) : -X * 0.42, wide ? -Y + 210 : -Y * 0.4];
    const lockAt = 18.6, wave = LIGHTS.map((L, i) => lockAt + 1.2 + [0, 1.5, 1.5, 2.4, 4.0, 4.0, 4.9, 4.9][i]);
    const lineLit = calm(0.7);
    await shoot(46000, safe('Act 3', (b, c, t) => {
      const fadeOut = rise(t, 42.5, 46), show = 1 - fadeOut;
      b.globalAlpha = c.globalAlpha = show;
      // ---- the camera ----
      let P;
      if (t < 8) { const u = rise(t, 0, 8); P = aim([lerp(-900, -500, u), lerp(260, 320, u), lerp(-1350, -1500, u)], [0, lerp(700, 520, u), 300], 0, { f }); }
      else if (t < 15) { const u = rise(t, 8, 15); P = aim([lerp(-500, 400, u), lerp(320, 220, u), -1500], [0, 480, 200], 0, { f }); }
      else if (t < 27) { const u = rise(t, 15, 18); P = aim([lerp(400, 0, u), lerp(220, 520, u), lerp(-1500, -1080, u)], [0, lerp(480, 470, u), 0], 0, { f }); }
      else if (t < 34) { const u = rise(t, 27, 34); P = aim([lerp(0, 260, u), lerp(520, 160, u), lerp(-1080, -1000, u)], [0, lerp(470, 320, u), 0], 0, { f }); }
      else { const u = rise(t, 34, 41); P = aim([lerp(260, 0, u), lerp(160, 380, u), lerp(-1000, -1600, u)], [0, lerp(320, 470, u), 200], 0, { f }); }
      SUN = unit([0.3, 0.8, -0.6]);
      const sludge = rise(t, 7.5, 11) * (1 - rise(t, 12.5, 15.5)), dim = 0.25 + 0.55 * sludge - 0.25 * rise(t, wave[7], wave[7] + 2), open = rise(t, 31, 36);
      hall(b, c, P, X, Y, t, { draw: phase(t, 0.3, 5.5), fill: rise(t, 3.5, 7), dim: max(0, dim), sludge, open });
      // the robot: placed by its point (200, 223); it eases to the bay's own robot as the act fades
      const rq = P.proj(RW(223));
      let rob = null;
      if (rq) {
        const zz = P.f * RS / rq[2], fx = (m.e + 200 * m.a) / k - X, fy = (m.f + 223 * m.d) / k - Y, fz = m.a / k;
        const x = lerp(rq[0], fx, fadeOut), y = lerp(rq[1], fy, fadeOut), z = lerp(zz, fz, fadeOut);
        place(frame, x, y, z, 0, rise(t, 0.4, 2.2));
        rob = { at: q => [x + (q[0] - 200) * z, y + (q[1] - 223) * z], z };
      } else place(frame, 0, 0, 0.01, 0, 0);
      const fq = P.proj([0, 0, 0]);
      if (fq) pool(b, fq[0], fq[1], P.f * 520 / fq[2], P.f * 120 / fq[2], tint('#c8b0ff', '#fff0c8', open), 0.25 + 0.35 * rise(t, wave[7], wave[7] + 2));
      // the dark over the robot: a sludge tint on the front plane, pushed back by the stones
      if (sludge > 0 && rob) {
        wash(c, X, Y, '#120818', 0.3 * sludge);
        for (let i = 0; i < 12; i++) { const s = rob.at([120 + i * 15, 548 - sludge * (120 + 160 * noise(i + 410))]), base = rob.at([120 + i * 15, 548]); blob(c, s[0], (s[1] + base[1]) / 2, rob.z * (16 + 12 * noise(i + 411)), i, t, 0.8 * sludge); }
      }
      // ---- the five stones: they come in, push back the dark, then settle at the robot's feet ----
      if (rob) TEAM.forEach((T, j) => {
        const inn = rise(t, 9 + j * 0.3, 11 + j * 0.3), settle = rise(t, 27 + j * 0.25, 29.5 + j * 0.25);
        if (inn <= 0) return;
        const an = t * 0.8 + j * tau / 5, orbit = [200 + cos(an) * 190, 330 + sin(an) * 140], foot = [200 + (j - 2) * 62, 552 - 12 * sin(t * 1.5 + j)], from = [200 + (j - 2) * 400, -200];
        const p = rob.at(settle > 0 ? mix(orbit, foot, settle) : mix(from, orbit, inn));
        const R = rob.z * lerp(30, 24, settle);
        if (sludge > 0.05) { const q = rob.at([200 + (j - 2) * 80, 520]); shafts(c, p[0], p[1], { angle: atan2(q[1] - p[1], q[0] - p[0]), spread: 0.4, length: hypot(q[0] - p[0], q[1] - p[1]) + 60, n: 3, width: 60 * rob.z, col: T.g, a: 0.35 * sludge, t, seed: j * 7, motes: 10 }); }
        if (settle > 0) pool(b, p[0], p[1] + R, R * 2.4, R * 0.6, T.g, 0.5 * settle);
        gem(c, p[0], p[1], R, j, t, { eyes: 1, spin: settle > 0.9 ? 0.3 + 0.2 * sin(t + j) : an, halo: 0.7, look: settle > 0.9 ? -0.5 : 0 });
      });
      // ---- the part comes down the line to the head; the line runs on down the body; the lights come on ----
      if (rob) {
        const head = rob.at(LIGHTS[0].at), from = [head[0] + X * 0.4, -Y * 1.2], ctl = [head[0] + X * 0.55, head[1] - Y * 0.4];
        const du = phase(t, 15.6, lockAt);
        if (t > 15.6) {
          const tl = []; for (let q = 0; q <= 24; q++) tl.push(curve(from, ctl, head, ease(min(du, q / 24))));
          pen(c, tl, 1, CYAN, 2.6, { a: 1 - rise(t, wave[7], wave[7] + 3), tip: false });
        }
        // the route of the light down the body, light by light
        const route = [LIGHTS[0].at, [200, 150], LIGHTS[1].at, LIGHTS[2].at, LIGHTS[3].at, [200, 330], LIGHTS[4].at, LIGHTS[5].at, LIGHTS[7].at, LIGHTS[6].at].map(rob.at);
        const ru = phase(t, lockAt + 0.8, wave[7] + 0.4);
        if (ru > 0) pen(c, route, ru, AMBER, 2, { a: 0.9 * (1 - rise(t, wave[7] + 2, wave[7] + 5)), t });
        LIGHTS.forEach((L, i) => {
          const p = rob.at(L.at);
          if (i === 0) {
            if (t < lockAt) { const q = curve(from, ctl, head, ease(du)); const zz = lerp(4, rob.z, du); place(pieces[0], q[0], q[1], zz, 0, du > 0 ? 1 : 0); partGlow(c, q, zz, t, du > 0 ? 1 : 0); return; }
            place(pieces[0], p[0], p[1], rob.z, 0, 1);
            const kn = phase(t, lockAt, lockAt + 1.2); if (kn > 0 && kn < 1) ring(c, p[0], p[1], (8 + 80 * kn) * rob.z + 4, rgba(limeH, 0.7 * (1 - kn)), 3);
          } else place(pieces[i], p[0], p[1], rob.z, 0, rise(t, wave[i] - 0.3, wave[i] + 0.6));
          const on = lineLit(rise(t, wave[i], wave[i] + 1.2), t) * breathe(t + i, 4, 0.2);
          if (on > 0.01) { bloom(c, p[0], p[1], (i === 0 ? 30 : 22) * rob.z + 4, L.col, 0.6 * on); add(c, () => glow(c, p[0], p[1], 70 * rob.z + 10, L.col, 0.22 * on)); }
        });
        // complete: a calm swell of light from above, held, and soft shafts down onto the robot
        const done = swell(t, wave[7] + 0.5, wave[7] + 2.5, 40, 44);
        if (done > 0) { const hq = rob.at([200, -60]); shafts(b, hq[0], hq[1] - 200 * rob.z, { angle: PI / 2, spread: 0.7, length: 900 * rob.z + 200, n: 8, width: 140 * rob.z, col: '#fff4dc', a: 0.3 * done, t, seed: 21, motes: 50 }); }
      } else pieces.forEach(p => place(p, 0, 0, 0.01, 0, 0));
      // fireflies of shine, rising
      const ff = rise(t, wave[7] + 1, wave[7] + 4) * show;
      if (ff > 0) for (let i = 0; i < 140; i++) { const x = (noise(i + 420) - 0.5) * X * 2.2 + 20 * sin(t * 0.5 + i), y = Y * 1.1 - frac(noise(i + 421) + t * 0.03 * (0.4 + noise(i + 422))) * Y * 2.4, tw = 0.5 + 0.5 * sin(t * (0.7 + noise(i + 423)) + i); if (i % 5 === 0) sparkle(c, x, y, 2 + 3 * noise(i + 424), [MAG, CYAN, AMBER, ...TEAM.map(T => T.g)][i % 8], ff * tw); else add(c, () => glow(c, x, y, 8 + 10 * noise(i + 424), i % 2 ? '#fff0c8' : magH, 0.5 * ff * tw)); }
      // the signature: the line writes in the corner, and the key comes back over the bay
      const sig = phase(t, 37.5, 40.5);
      if (sig > 0) {
        const sx = X * 0.52, sy = Y * 0.72, s = min(1, X / 700), pts = [];
        for (let i = 0; i <= 60; i++) { const v = i / 60; pts.push([sx - 150 * s + v * 260 * s, sy + (-18 * sin(v * tau * 3.2) - 26 * sin(v * PI) * (v < 0.3 ? 1 : 0.4)) * s]); }
        pts.push([sx + 120 * s, sy + 10 * s], [sx - 160 * s, sy + 26 * s]);
        pen(c, pts, sig, magH, 2.4, { a: show, t, tip: sig < 1 });
        if (sig >= 1) sparkle(c, sx + 128 * s, sy - 30 * s, 6, white, show * swell(t, 40.5, 41.2, 43, 45));
      }
      const keyA = rise(t, 38.8, 40) * show;
      place(key, ...keyAt, kz, 0, keyA);
      if (keyA > 0) keyLight(c, keyAt, kz, t, TEAM.map((_, j) => rise(t, 39.6 + j * 0.15, 40.2 + j * 0.15)), keyA);
      if (t < 1.2) full(c, X, Y, rgba(navy, 1 - rise(t, 0, 1.2)));
    })).finished;
  }

  const flight = { duration: 42000, wake: false, trail, land };
  themes.kiramager = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
