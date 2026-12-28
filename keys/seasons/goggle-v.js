// Goggle-V — The Empty Gym
// Paint pass by ChatGPT on Claude’s staging and motion.
// Built by Claude, 2026-12-25; it replaces ChatGPT's Glass Arena. A school gym at night under a stadium, and the five pieces
// of rhythmic gymnastics kit are the five lost civilisations: the coiled rope is the ring harbour of Atlantis (ruby), the
// clubs are Angkor's towers (emerald), the hoop is Egypt's sun (sapphire), the ball is the moon over Mu (opal) and the
// ribbon is the serpent on a Maya pyramid (diamond). Each world does its own event. The two steel bars that stand in the
// hall from the first shot are part 3, the legs; the robot, a spine on a bench until then, does its routine with nothing else.
// One clock T runs through the three acts. World units: x east, y up, z north; a grown-up is about 185 tall.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, rise, noise, line, poly, disc, fade, glow, theatre, frac, rgba, light, deep, space, model, soft } = root.SentaiKeyTurnKit.canvas;
  const { aim, depthKey, farPoint } = space;
  const { mats, lamps, lathe: lathe0, ball: ball0, tube: tube0, plate: plate0, block: block0, surface, join, move, over, faces: facesOf, paint: paintOf, puff, billow, robot, robotLook, solidsOf, figure, details, turn, beams, vec, texture, drawing, sheet, pin, shine, css } = model;
  const { sin, cos, PI, min, max, floor, hypot, abs, sqrt, atan2, sign, pow } = Math;
  const { add, sub, dot, cross, norm, mix: mid, app, mul } = vec;
  const white = '#ffffff', black = '#000000', sides = [-1, 1], five = [0, 1, 2, 3, 4];
  // The part of the stage that will be seen, in stage units (and canvas pixels per unit). Everything drawn is measured against
  // it first, so nothing out of sight costs anything; the flood narrows it to each side of the waterline.
  let seen1 = { x0: -800, y0: -500, x1: 800, y1: 500, px: 1 };
  const inSight = (f, y0 = -Infinity, y1 = Infinity) => { const old = seen1; seen1 = { ...old, y0: max(old.y0, y0), y1: min(old.y1, y1) }; try { f(); } finally { seen1 = old; } };
  // How big a mesh is around its own zero, kept with it: one that is wholly off the picture is not looked at any further.
  const REACH = new WeakMap(), reachOf = M => { let r = REACH.get(M); if (r === undefined) { r = 0; for (const v of M.V) r = max(r, v[0] * v[0] + v[1] * v[1] + v[2] * v[2]); REACH.set(M, r = sqrt(r)); } return r; };
  const unseen = (P, M, pl) => { if (!pl?.at) return false; const v = P.view(pl.at), r = reachOf(M) * (typeof pl.scale === 'number' ? pl.scale : pl.scale ? Infinity : 1) * 1.05 + 4; if (v[2] < -r) return true; if (!(v[2] > r)) return false; const q = P.proj(pl.at); if (!q) return false; const e = r * P.f / (v[2] - r) * 1.5; return q[0] + e < seen1.x0 || q[0] - e > seen1.x1 || q[1] + e < seen1.y0 || q[1] - e > seen1.y1; };
  // A round pool of light on the floor. Where it runs past the camera its far edge is worked out from a nearer point on the
  // same line, so the pool changes shape without a jump as the camera moves over it.
  function spill(c, P, at, r, col, a = 0.6, mode = 'lighter') {
    const m = P.view(at); a *= rise(m[2], P.near, P.near + r * 0.12); if (a <= 0.004) return; const o = P.screen(m);
    const end = (dx, dz) => { const v = P.view([at[0] + dx * r, at[1], at[2] + dz * r]), low = m[2] * 0.3, u = v[2] < low ? (m[2] - low) / (m[2] - v[2]) : 1, e = P.screen(mid(m, v, u)); return [o[0] + (e[0] - o[0]) / u, o[1] + (e[1] - o[1]) / u]; };
    const x = end(1, 0), X = end(-1, 0), z = end(0, 1), Z = end(0, -1), ax = (x[0] - X[0]) / 2, ay = (x[1] - X[1]) / 2, bx = (z[0] - Z[0]) / 2, by = (z[1] - Z[1]) / 2, ex = (Z[0] + z[0] + X[0] + x[0]) / 4, ey = (Z[1] + z[1] + X[1] + x[1]) / 4, w = hypot(ax, bx), h = hypot(ay, by); if (ex + w < seen1.x0 || ex - w > seen1.x1 || ey + h < seen1.y0 || ey - h > seen1.y1) return;
    c.save(); c.globalCompositeOperation = mode; c.transform(ax, ay, bx, by, ex, ey); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); for (const [k, v] of [[0, 1], [0.25, 0.8], [0.55, 0.36], [0.8, 0.09], [1, 0]]) g.addColorStop(k, rgba(col, a * v)); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
  }
  // Fills a cut shape with the light at its corners. The gradient is fitted to the shape's area, not to its corners, so it
  // stays the same when an edge of the picture cuts one corner into two.
  function fillFlat(c, q, k, alpha = 1, seam = 1.1) {
    const N = q.length, ox = q[0][0], oy = q[0][1]; let A = 0, mx = 0, my = 0, xx = 0, xy = 0, yy = 0, m0 = 0, m1 = 0, m2 = 0, u0 = 0, u1 = 0, u2 = 0, v0 = 0, v1 = 0, v2 = 0;
    const K0 = k[0]; for (let i = 1; i < N - 1; i++) {
      const x1 = q[i][0] - ox, y1 = q[i][1] - oy, x2 = q[i + 1][0] - ox, y2 = q[i + 1][1] - oy, a = abs(x1 * y2 - x2 * y1) / 2; if (!(a > 0)) continue; const X = x1 + x2, Y = y1 + y2, t = a / 12, K1 = k[i], K2 = k[i + 1];
      A += a; mx += a * X / 3; my += a * Y / 3; xx += t * (x1 * x1 + x2 * x2 + X * X); yy += t * (y1 * y1 + y2 * y2 + Y * Y); xy += t * (x1 * y1 + x2 * y2 + X * Y);
      const S0 = K0[0] + K1[0] + K2[0], S1 = K0[1] + K1[1] + K2[1], S2 = K0[2] + K1[2] + K2[2]; m0 += a * S0 / 3; m1 += a * S1 / 3; m2 += a * S2 / 3;
      u0 += t * (x1 * K1[0] + x2 * K2[0] + X * S0); u1 += t * (x1 * K1[1] + x2 * K2[1] + X * S1); u2 += t * (x1 * K1[2] + x2 * K2[2] + X * S2); v0 += t * (y1 * K1[0] + y2 * K2[0] + Y * S0); v1 += t * (y1 * K1[1] + y2 * K2[1] + Y * S1); v2 += t * (y1 * K1[2] + y2 * K2[2] + Y * S2);
    }
    if (!(A > 0.05)) return; mx /= A; my /= A; xx = xx / A - mx * mx; yy = yy / A - my * my; xy = xy / A - mx * my; m0 /= A; m1 /= A; m2 /= A; u0 = u0 / A - mx * m0; u1 = u1 / A - mx * m1; u2 = u2 / A - mx * m2; v0 = v0 / A - my * m0; v1 = v1 / A - my * m1; v2 = v2 / A - my * m2;
    const det = xx * yy - xy * xy, xl = u0 * 0.3 + u1 * 0.55 + u2 * 0.15, yl = v0 * 0.3 + v1 * 0.55 + v2 * 0.15; let style, gx = xl * yy - yl * xy, gy = yl * xx - xl * xy; const l = hypot(gx, gy);
    if (det > 1e-5 * (xx + yy) ** 2 && l > 1e-9) {
      gx /= l; gy /= l; let a = Infinity, b = -Infinity; for (let i = 0; i < N; i++) { const d = (q[i][0] - ox - mx) * gx + (q[i][1] - oy - my) * gy; if (d < a) a = d; if (d > b) b = d; }
      const w = xx * gx * gx + 2 * xy * gx * gy + yy * gy * gy, s0 = (u0 * gx + v0 * gy) / w, s1 = (u1 * gx + v1 * gy) / w, s2 = (u2 * gx + v2 * gy) / w;
      if ((b - a) * abs(s0 * 0.3 + s1 * 0.55 + s2 * 0.15) > 0.005) { style = c.createLinearGradient(ox + mx + gx * a, oy + my + gy * a, ox + mx + gx * b, oy + my + gy * b); style.addColorStop(0, css([m0 + s0 * a, m1 + s1 * a, m2 + s2 * a], alpha)); style.addColorStop(1, css([m0 + s0 * b, m1 + s1 * b, m2 + s2 * b], alpha)); }
    }
    // Neighbours meet a hair past their edge, by growing the shape instead of drawing a line round it: half the painting.
    const cx = ox + mx, cy = oy + my, g = seam > 0 ? seam * 0.62 : 0; c.beginPath(); for (let i = 0; i < N; i++) { const x = q[i][0], y = q[i][1], r = g ? g * 1.3 / (abs(x - cx) + abs(y - cy) + 1) : 0, X = x + (x - cx) * r, Y = y + (y - cy) * r; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.closePath(); c.fillStyle = style || css([m0, m1, m2], alpha); c.fill();
  }
  // The same for a big face of a model, once it is cut to the picture.
  function fillBig(c, q, k, alpha, seam) {
    for (const [i, v, s] of [[0, seen1.x0 - 12, 1], [0, seen1.x1 + 12, -1], [1, seen1.y0 - 12, 1], [1, seen1.y1 + 12, -1]]) { const d = p => (p[i] - v) * s; if (!q.some(p => d(p) < 0)) continue; const Q = [], K = []; q.forEach((a, m) => { const n = (m + 1) % q.length, b = q[n], da = d(a), db = d(b); if (da >= 0) { Q.push(a); K.push(k[m]); } if ((da >= 0) !== (db >= 0)) { const u = da / (da - db); Q.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u)]); K.push(mid(k[m], k[n], u)); } }); q = Q; k = K; if (q.length < 3) return; }
    fillFlat(c, q, k, alpha, seam);
  }
  // A flat piece of the room in nu by nv cells, each corner lit. A cell is cut to the part of it that shows before its light
  // is worked out, so a corner that goes behind the camera, out of sight, doesn't change the shade of what is in sight.
  function slab(c, P, wc, m, B, { nu = 6, nv = 4, tex, cut = [4, 4] } = {}) {
    const n = norm(cross(sub(wc[3], wc[0]), sub(wc[1], wc[0]))), V = [], K = [], W = [], f = P.f, x0 = (seen1.x0 - 12) / f, x1 = (seen1.x1 + 12) / f, y0 = -(seen1.y1 + 12) / f, y1 = -(seen1.y0 - 12) / f;
    const sides5 = [v => v[2] - P.near, v => v[0] - x0 * v[2], v => x1 * v[2] - v[0], v => v[1] - y0 * v[2], v => y1 * v[2] - v[1]];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = mid(mid(wc[0], wc[1], i / nu), mid(wc[3], wc[2], i / nu), j / nv); W.push(p); V.push(P.view(p)); K.push(null); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, id = [a, a + 1, a + nu + 2, a + nu + 1]; let q = id.map(k => V[k]), k1 = null, gone = false;
      for (const d of sides5) { let out = 0; for (const v of q) if (d(v) <= 0) out++; if (out === q.length) { gone = true; break; } if (!out) continue; k1 ||= id.map(k => K[k] ||= shine(m, n, W[k], B)); const Q = [], C = []; for (let s = 0; s < q.length; s++) { const t = (s + 1) % q.length, da = d(q[s]), db = d(q[t]); if (da > 0) { Q.push(q[s]); C.push(k1[s]); } if ((da > 0) !== (db > 0)) { const u = da / (da - db); Q.push(mid(q[s], q[t], u)); C.push(mid(k1[s], k1[t], u)); } } q = Q; k1 = C; if (q.length < 3) { gone = true; break; } }
      if (!gone) fillFlat(c, q.map(v => [f * v[0] / v[2], -f * v[1] / v[2]]), k1 || id.map(k => K[k] ||= shine(m, n, W[k], B)));
    }
    if (tex) pin(c, P, wc, tex, { nu: cut[0], nv: cut[1], alpha: true });
  }
  // Corners in the world as a shape in the picture, cut where they pass behind the camera; and a line, in the pieces that show.
  const flat1 = (P, pts) => { const v = pts.map(P.view); let n = 0; for (const q of v) if (q[2] <= P.near) n++; if (n === v.length) return null; const q = (n ? space.clipNear(v, P.near) : v).map(P.screen); return q.length > 2 ? q : null; };
  const trace = (c, P, pts, col, w) => { let L = []; const v = pts.map(P.view), out = () => { if (L.length > 1) line(c, L, col, w); L = []; }; v.forEach((q, i) => { const p = v[i - 1], a = p && p[2] > P.near, b = q[2] > P.near; if (p && a !== b) { const m = P.screen(mid(p, q, (P.near + 0.01 - p[2]) / (q[2] - p[2]))); L.push(m); if (a) out(); } if (b) L.push(P.screen(q)); }); out(); };
  // ---- What is in front of what. A list sorted by one distance per thing swaps two neighbours whenever their middles pass
  // each other, which shows as a wall or a tower that jumps in front for a moment. Two exact tests take its place:
  // solid(mesh) sorts a standing model's faces once for good, along the planes of the faces themselves, so from any side the
  // far ones come first; and paint() lets two boxes with a clear gap between them settle it by which side the eye is on.
  const TREE = new WeakMap(), LEAST = 1e-7, NONE = [];
  // uncut: no face is cut in two; the few that reach across a plane go with their larger part. Enough for a thing seen small.
  function solid(M, name, uncut) {
    const V = M.V.slice(), F = [], planeOf = f => { // kept with the face, and with the pieces it is cut into
      if (f.pl1 !== undefined) return f.pl1; const v = f.v, a = V[v[0]], a0 = a[0], a1 = a[1], a2 = a[2]; let x = 0, y = 0, z = 0; for (let i = 1; i < v.length - 1; i++) { const p = V[v[i]], q = V[v[i + 1]], u0 = p[0] - a0, u1 = p[1] - a1, u2 = p[2] - a2, w0 = q[0] - a0, w1 = q[1] - a1, w2 = q[2] - a2; x += u1 * w2 - u2 * w1; y += u2 * w0 - u0 * w2; z += u0 * w1 - u1 * w0; }
      const l = hypot(x, y, z); if (l < LEAST) return f.pl1 = null; x /= l; y /= l; z /= l; return f.pl1 = [x, y, z, x * a0 + y * a1 + z * a2]; };
    let size = 0; for (const v of V) size = max(size, abs(v[0]), abs(v[1]), abs(v[2])); const eps = size * 4e-4;
    const away = (p, i) => p[0] * V[i][0] + p[1] * V[i][1] + p[2] * V[i][2] - p[3];
    const sideOf = (p, f) => { const p0 = p[0], p1 = p[1], p2 = p[2], hi = p[3] + eps, lo = p[3] - eps, L = f.v; let a = 0, b = 0; for (let i = 0; i < L.length; i++) { const v = V[L[i]], d = p0 * v[0] + p1 * v[1] + p2 * v[2]; if (d > hi) { if (b) return 2; a = 1; } else if (d < lo) { if (a) return 2; b = 1; } } return a ? 1 : b ? -1 : 0; };
    const cut = (p, f, seam) => { const A = { v: [], N: f.N && [] }, B = { v: [], N: f.N && [] }, n = f.v.length, give = (q, i, k) => { q.v.push(i); if (f.N) q.N.push(k); }; for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = f.v[i], b = f.v[j], da = away(p, a), db = away(p, b), na = f.N?.[i]; if (da > -eps) give(A, a, na); if (da < eps) give(B, a, na); if ((da > eps && db < -eps) || (da < -eps && db > eps)) { const u = da / (da - db), id = a < b ? a * 65536 + b : b * 65536 + a; let k = seam.get(id); if (k === undefined) { k = V.push(mid(V[a], V[b], u)) - 1; seam.set(id, k); } const nn = f.N && (na === f.N[j] ? na : norm(mid(na, f.N[j], u))); give(A, k, nn); give(B, k, nn); } } return [A, B].filter(q => q.v.length > 2).map((q, i) => ({ ...f, v: q.v, N: f.N ? q.N : undefined, side: i })); };
    // On a plane, only the faces turned to the eye's side of it can show; look per colour can be seen from both sides.
    const shown = (f, p, s) => { const n = planeOf(f); return !n || typeof f.m === 'string' || f.m?.two || (n[0] * p[0] + n[1] * p[1] + n[2] * p[2]) * s < 1e-6; };
    const build = L => {
      if (!L.length) return null; if (L.length === 1) { const p = planeOf(L[0]), on = [F.push(L[0]) - 1]; return p ? { p, on, up: shown(L[0], p, 1) ? on : NONE, dn: shown(L[0], p, -1) ? on : NONE, a: null, b: null } : { on }; }
      let best = null, low = Infinity; const tries = min(L.length, L.length > 260 ? 7 : 11), look = max(1, floor(L.length / 90));
      const whole = L.filter(f => f.d || f.tex), some = min(whole.length, L.length < 1400 ? 32 : 14); for (let k = 0; k < tries + some; k++) { const f = k < tries ? L[floor((k + 0.5) * L.length / tries)] : whole[floor((k - tries + 0.5) * whole.length / some)], p = f && planeOf(f); if (!p) continue; let a = 0, b = 0, x = 0, h = 0; for (let i = 0; i < L.length; i += look) { const q = sideOf(p, L[i]); if (q === 2) { !uncut && (L[i].d || L[i].tex) ? h++ : x++; } else if (q > 0) a++; else if (q < 0) b++; } const w = x * 5 + h * 60 + abs(a - b) * 0.6; if (w < low) { low = w; best = p; } }
      if (!best) return { on: L.map(f => F.push(f) - 1) };
      const on = [], A = [], B = [], seam = new Map(); for (const f of L) { const q = sideOf(best, f); if (q === 0) on.push(F.push(f) - 1); else if (q === 1) A.push(f); else if (q === -1) B.push(f); else if (uncut || f.d || f.tex || f.v.length > 40) { let m = 0; for (const i of f.v) m += away(best, i); (m > 0 ? A : B).push(f); } else for (const { side, ...g } of cut(best, f, seam)) { let m = 0; for (const i of g.v) m += away(best, i); (m > 0 ? A : B).push(g); } }
      if (!on.length && (!A.length || !B.length)) return { on: L.map(f => F.push(f) - 1) };
      return { p: best, on, up: on.filter(i => shown(F[i], best, 1)), dn: on.filter(i => shown(F[i], best, -1)), a: build(A), b: build(B) };
    };
    const root1 = build(M.F.map(f => ({ ...f, pl1: undefined })).filter(f => planeOf(f))), out = { V, F, name }; if (root1) { root1.V = V; ready1(root1, F); } TREE.set(F, root1); return out;
  }
  // The faces of a sorted mesh, far to near, seen from e (in the mesh's own units). guests are other things that stand in
  // among them, [place, what]: each goes in the list where its place is.
  // all: the mesh has been bent since it was sorted, so which way a face looks can't be told from its plane.
  // The walk goes over numbers laid out in a row, since every model in the picture is walked in every frame.
  function ready1(root1, F) {
    const P4 = [], A = [], B = [], ON = [], UP = [], DN = [], pick = L => L.length ? L.map(i => F[i]) : NONE; const add1 = t => { const k = A.length; P4.push(...(t.p || [0, 0, 0, 0])); A.push(-1); B.push(-1); ON.push(pick(t.on)); UP.push(t.p ? pick(t.up) : ON[k]); DN.push(t.p ? pick(t.dn) : ON[k]); if (t.a) A[k] = add1(t.a); if (t.b) B[k] = add1(t.b); return k; };
    add1(root1); root1.flat = { p: new Float64Array(P4), a: new Int32Array(A), b: new Int32Array(B), on: ON, up: UP, dn: DN };
  }
  let W1, OUT1, ALL1, ex1, ey1, ez1;
  function walk1(k) { const w = W1, p = w.p, i = k * 4, s = p[i] * ex1 + p[i + 1] * ey1 + p[i + 2] * ez1 - p[i + 3] > 0, far = s ? w.b[k] : w.a[k], near = s ? w.a[k] : w.b[k], L = ALL1 ? w.on[k] : s ? w.up[k] : w.dn[k]; if (far >= 0) walk1(far); for (let j = 0; j < L.length; j++) OUT1.push(L[j]); if (near >= 0) walk1(near); }
  function walkAmong(k, G) {
    if (!G.length) { if (k >= 0) walk1(k); return; } if (k < 0) { for (const g of G) OUT1.push(g); return; }
    const w = W1, p = w.p, i = k * 4, side = (x, y, z) => p[i] * x + p[i + 1] * y + p[i + 2] * z - p[i + 3] > 0, s = side(ex1, ey1, ez1), A = [], B = []; for (const g of G) (side(g[0][0], g[0][1], g[0][2]) ? A : B).push(g);
    walkAmong(s ? w.b[k] : w.a[k], s ? B : A); for (const f of ALL1 ? w.on[k] : s ? w.up[k] : w.dn[k]) OUT1.push(f); walkAmong(s ? w.a[k] : w.b[k], s ? A : B);
  }
  function fromAfar(F, e, guests, all1) {
    const t = TREE.get(F), L = OUT1 = []; if (!t) return guests || L; W1 = t.flat; ALL1 = !!all1; [ex1, ey1, ez1] = e; walkAmong(0, guests || NONE); return L;
  }
  const bent = M => TREE.get(M.F)?.V !== M.V && M.ky === undefined && M.low === undefined;
  // Distances that keep the order given: neighbours the wrong way round share their middle, nothing else moves.
  function inOrder(L) { const n = L.length, v = [], w = []; for (let i = 0; i < n; i++) { let a = L[i].d, k = 1; while (v.length && v[v.length - 1] < a) { const b = v.pop(), m = w.pop(); a = (a * k + b * m) / (k + m); k += m; } v.push(a); w.push(k); } let i = 0; for (let q = 0; q < v.length; q++) for (let k = 0; k < w[q]; k++) L[i++].d = v[q]; return L; }
  const eyeIn = (P, M, pl, p = P.pos) => {
    const R = pl.R || (pl.turn ? turn(...pl.turn) : turn()), s = pl.scale || 1, d = sub(p, pl.at || [0, 0, 0]), e = [(R[0] * d[0] + R[3] * d[1] + R[6] * d[2]) / s, (R[1] * d[0] + R[4] * d[1] + R[7] * d[2]) / s / (M.ky || 1), (R[2] * d[0] + R[5] * d[1] + R[8] * d[2]) / s]; return e;
  };
  const faces = (c, P, M, pl, L, o) => {
    if (unseen(P, M, pl)) return []; if (M.a < 1) o = { ...o, alpha: (o?.alpha ?? 1) * M.a }; if (!TREE.has(M.F)) return facesOf(c, P, M, pl, L, { ...o, lean: seen1, fill: fillBig }); const e = eyeIn(P, M, pl);
    const q = M.seen ||= { V: M.V, F: null, name: M.name }; q.F = fromAfar(M.F, e, null, bent(M)); if (M.low !== undefined) q.F = q.F.filter(f => f.v.some(i => M.V[i][1] > M.low + 0.01)); const D = facesOf(c, P, q, pl, L, { ...o, lean: seen1, fill: fillBig }); return o?.raw ? D : inOrder(D);
  };
  // Draws one model by itself. A sorted one is in order already.
  const paintModel = (c, P, M, pl, L, o) => { const D = faces(c, P, M, pl, L, TREE.has(M.F) ? { ...o, raw: 1 } : o); if (TREE.has(M.F)) for (const f of D) f.draw(); else paintOf(D); };
  // The box a placed mesh fills: its eight corners, its three directions, and where that is in the picture.
  const EDGE = new WeakMap(), edgeOf = M => { let b = EDGE.get(M); if (!b) { b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]; for (const v of M.V) for (let i = 0; i < 3; i++) { if (v[i] < b[i]) b[i] = v[i]; if (v[i] > b[i + 3]) b[i + 3] = v[i]; } EDGE.set(M, b); } return b; };
  const UP3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  // Its outline is kept as eight widths of the picture (left to right, top to bottom and six slants), so two long things
  // that only pass near each other are not taken for one behind the other.
  const SLANT = Array.from({ length: 8 }, (_, i) => [cos(i * PI / 8), sin(i * PI / 8)]), RIM = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  function boxOf(P, M, pl, b = edgeOf(M), pts) {
    const R = pl.R || (pl.turn ? turn(...pl.turn) : null), s = pl.scale || 1, at = pl.at, C = [], W = new Float64Array(16), view = [], near = P.near + 0.5; for (let k = 0; k < 8; k++) { W[k] = Infinity; W[k + 8] = -Infinity; }
    const see = (x, y, z) => { const u = P.f * x / z, v = -P.f * y / z; for (let k = 0; k < 8; k++) { const d = u * SLANT[k][0] + v * SLANT[k][1]; if (d < W[k]) W[k] = d; if (d > W[k + 8]) W[k + 8] = d; } };
    for (let i = 0; i < 8; i++) { const v = [b[i & 1 ? 3 : 0], b[i & 2 ? 4 : 1], b[i & 4 ? 5 : 2]], w = pts ? pts[i] : add(at, R ? app(R, v) : v, s), q = P.view(w); C.push(w); view.push(q); if (q[2] >= near) see(q[0], q[1], q[2]); }
    for (const [i, j] of RIM) { const a = view[i], d = view[j]; if ((a[2] < near) !== (d[2] < near)) { const u = (near - a[2]) / (d[2] - a[2]); see(a[0] + (d[0] - a[0]) * u, a[1] + (d[1] - a[1]) * u, near); } }
    return { C, W, A: R ? [[R[0], R[3], R[6]], [R[1], R[4], R[7]], [R[2], R[5], R[8]]] : null, off: W[0] > seen1.x1 || W[8] < seen1.x0 || W[4] > seen1.y1 || W[12] < seen1.y0 };
  }
  const meet = (a, b) => { for (let k = 0; k < 8; k++) if (a.W[k] >= b.W[k + 8] || a.W[k + 8] <= b.W[k]) return false; return true; };
  const boxPts = (P, L) => { const C = Array.from({ length: 8 }, (_, i) => L[i % L.length]), q = boxOf(P, null, { at: [0, 0, 0] }, [0, 0, 0, 0, 0, 0], C); return q; };
  // For a thing that narrows upwards, the shape it fits in better than a box: h0 is half its width on the ground, h1 at height y1.
  const hullBox = (P, pl, [y1, h0, h1]) => { const Q = boxOf(P, null, pl, [-h0, 0, -h0, h0, y1, h0], Array.from({ length: 8 }, (_, i) => { const h = i & 2 ? h1 : h0; return placeP(pl, [i & 1 ? h : -h, i & 2 ? y1 : 0, i & 4 ? h : -h]); })), R = pl.R || (pl.turn ? turn(...pl.turn) : turn()), k = (h0 - h1) / y1; Q.A = [[1, k, 0], [-1, k, 0], [0, k, 1], [0, k, -1], [1, 2 * k, 1], [-1, 2 * k, 1], [1, 2 * k, -1], [-1, 2 * k, -1]].map(v => app(R, norm(v))); return Q; };
  // The box round a straight bar from a to b, r thick.
  const barBox = (P, a, b, r) => { const d = norm(sub(b, a)), e = norm(cross(d, abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), g = cross(d, e), Q = boxOf(P, null, { at: a }, [0, 0, 0, 0, 0, 0], Array.from({ length: 8 }, (_, i) => add(add(i & 1 ? b : a, e, i & 2 ? r : -r), g, i & 4 ? r : -r))); Q.A = [d, e, g]; return Q; };
  const ballBox = (P, p, r) => boxOf(P, null, { at: p }, [-r, -r, -r, r, r, r]);
  // A tree is a picture that always faces the eye: as wide as it looks, but only its trunk stands anywhere.
  const treeBox = (P, p, g) => { const Q = boxOf(P, null, { at: p }, [-9 * g, 0, -9 * g, 9 * g, 26 * g, 9 * g]); Q.C = boxOf(P, null, { at: p }, [-2 * g, 0, -2 * g, 2 * g, 22 * g, 2 * g]).C; return Q; };
  // A thing with a wide outline that goes by its middle when two are too close to call.
  const small = (P, Q, p, r) => { Q.C = ballBox(P, p, r).C; Q.A = null; return Q; };
  // 1 when a is in front of b for the eye at e, -1 behind, 0 when no gap tells.
  function gap(a, b, e) {
    const A = a.C, B = b.C, one = d => { const dx = d[0], dy = d[1], dz = d[2]; let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity; for (let i = 0; i < 8; i++) { const v = A[i], w = B[i], x = v[0] * dx + v[1] * dy + v[2] * dz, y = w[0] * dx + w[1] * dy + w[2] * dz; if (x < a0) a0 = x; if (x > a1) a1 = x; if (y < b0) b0 = y; if (y > b1) b1 = y; } const slack = 0.07 * min(a1 - a0, b1 - b0); if (a1 <= b0 + slack) return e[0] * dx + e[1] * dy + e[2] * dz < (a1 + b0) / 2 ? 1 : -1; if (b1 <= a0 + slack) return e[0] * dx + e[1] * dy + e[2] * dz > (b1 + a0) / 2 ? 1 : -1; return 0; };
    // Two gaps that disagree mean the two are side by side for this eye, and neither can cover the other.
    let r = 0; for (const L of [UP3, a.A, b.A]) if (L) for (const d of L) { const k = one(d); if (k) { if (r && k !== r) return 0; r = k; } } return r;
  }
  // Everything added to the list since n0 shows only as far as a.
  const dimmed = (items, c, n0, a) => { if (a < 1) for (const q of items.splice(n0)) if (a > 0) { const draw = q.draw; items.push({ ...q, draw: () => { const g = c.globalAlpha; c.globalAlpha = g * a; draw(); c.globalAlpha = g; } }); } };
  // Two lights, and one on the way from the first to the second.
  const between = (a, b, u) => ({ sun: { dir: norm(mid(norm(a.sun.dir), norm(b.sun.dir), u)), col: tint(a.sun.col, b.sun.col, u), power: lerp(a.sun.power, b.sun.power, u) }, amb: lerp(a.amb, b.amb, u), sky: tint(a.sky, b.sky, u), ground: tint(a.ground, b.ground, u), rim: tint(a.rim, b.rim, u), haze: a.haze, points: a.points.map((p, i) => b.points.includes(p) ? p : { ...p, power: p.power * (1 - u) }) });
  // A sorted mesh with other things standing in among its walls (boats in a harbour): list is [where in the world, draw].
  // onto() gives it one more: point is where that stands, push(list) draws it the usual way.
  const onto = (list, point, push) => { const L = []; push(L); for (const q of L) list.push([point, q.draw, q.box]); };
  function among(items, c, P, M, place, B, list, o = {}) {
    items.push({ d: depthKey(P, place.at) - (o.bias || 0), guests: list, box: boxOf(P, M, place, o.room), draw: () => {
      const q = M.seen ||= { V: M.V, F: null, name: M.name }, G = ordered(list.map(([p, draw, box]) => ({ 0: eyeIn(P, M, place, p), draw, box, d: depthKey(P, p) })), P); q.F = fromAfar(M.F, eyeIn(P, M, place), G, bent(M));
      const D = facesOf(c, P, q, place, null, { beams: B, lean: seen1, fill: fillBig }); for (const k of D.length ? D : G) k.draw();
    } });
  }
  let PAD = new Float64Array(2048); const AT1 = [];
  function paint(items, P) { if (P) for (const q of ordered(items, P)) q.draw(); else paintOf(items); }
  // pair: [another item, 1 or -1] says outright that this one is in front of that one or behind it.
  function ordered(items, P) {
    const L = items.sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : 0), n = L.length, first = [];
    if (PAD.length < n * 4) PAD = new Float64Array(n * 8); let nb = 0; for (let j = 0; j < n; j++) { const b = L[j].box; if (!b) continue; const W = b.W, x0 = W[0], y0 = W[4], x1 = W[8], y1 = W[12];
      for (let m = 0, h = 0; m < nb; m++, h += 4) { if (PAD[h] >= x1 || PAD[h + 2] <= x0 || PAD[h + 1] >= y1 || PAD[h + 3] <= y0) continue; const i = AT1[m], a = L[i].box; if ((L[i].mate && L[i].mate === L[j].mate) || !meet(a, b)) continue; const k = L[i].pair?.[0] === L[j] ? L[i].pair[1] : L[j].pair?.[0] === L[i] ? -L[j].pair[1] : gap(a, b, P.pos); if (k > 0) (first[i] ||= []).push(j); else if (k < 0) (first[j] ||= []).push(i); }
      const h = nb * 4; PAD[h] = x0; PAD[h + 1] = y0; PAD[h + 2] = x1; PAD[h + 3] = y1; AT1[nb++] = j; }
    const done = new Uint8Array(n), go = i => { if (done[i]) return; done[i] = 1; if (first[i]) for (const j of first[i].sort((a, b) => a - b)) go(j); out.push(L[i]); }, out = [];
    for (let i = 0; i < n; i++) go(i); return out;
  }
  // On a phone the models come in a light set: the same shapes and movements with far fewer faces (kit: canvas.lightSet). Every
  // body, tube, ball and box of this key passes through here once, so its two sets can't drift apart.
  const LITE = root.SentaiKeyTurnKit.canvas.lightSet(), less = (n, least, k = 0.6) => LITE ? min(n, max(least, Math.round(n * k))) : n, bare = o => LITE ? { ...o, bevel: 0 } : o;
  const tube = (pts, r, n, m, o) => tube0(pts, r, o?.whole ? n : less(n, 4, 0.65), m, o), ball = (r, m, n = 14, rows = 8) => ball0(r, m, less(n, 5), less(rows, 3)), lathe = (p, n, m, o) => lathe0(p, less(n, 5), m, o), plate = (p, h, m, o) => plate0(p, h, m, bare(o)), block = (w, h, b, m, o) => block0(w, h, b, m, bare(o));
  // A mesh with every corner pulled to one per cell (and per material), and the faces that vanish dropped.
  function coarse(M, cell) {
    const V = [], F = [], ids = new Map(), mats1 = new Map(), at = (i, m) => { const v = M.V[i], k = v.map(x => Math.round(x / cell)).join() + '|' + m; let j = ids.get(k); if (j === undefined) { ids.set(k, j = V.length); V.push([v[0], v[1], v[2], 1]); } else { const o = V[j]; o[0] += v[0]; o[1] += v[1]; o[2] += v[2]; o[3]++; } return j; };
    for (const f of M.F) { let m = mats1.get(f.m); if (m === undefined) mats1.set(f.m, m = mats1.size); const v = [], N = f.N ? [] : null; f.v.forEach((i, q) => { const j = at(i, m); if (!v.includes(j)) { v.push(j); if (N) N.push(f.N[q]); } }); if (v.length > 2) F.push(N ? { ...f, v, N } : { ...f, v }); }
    return { ...M, ball: null, V: V.map(o => [o[0] / o[3], o[1] / o[3], o[2] / o[3]]), F };
  }
  // Layers a test (js/bench.js) can ask to have left out.
  const without = name => !!root.SentaiKeyOff?.has(name);
  const lazy = f => { let v; return () => v ||= f(); }, sorted = (name, f) => {
    let state = 0; const raw = lazy(f), full = lazy(() => solid(raw(), name)), small1 = lazy(() => solid(f(), name, true));
    return () => { if (LITE && mini) return small1(); if (state === 2 || (!state && !early)) return full(); if (!state) { state = 1; LATER.push(() => { try { full(); state = 2; } catch { /* it stays as it was made */ } }); } return raw(); };
  };
  // While the key waits to start, models are only made; each is sorted a moment later, one to a frame, so the start isn't held up.
  const LATER = []; let early = false;
  // Set while a world is put on the gym floor as a toy: on a phone its models stay as they were built, with no face cut.
  let mini = false; const asToys = f => { mini = true; try { return f(); } finally { mini = false; } };
  // Ruby of Atlantis, emerald of Angkor, sapphire of Egypt, opal of Mu, diamond of the Maya.
  const GEM = ['#ff2f4e', '#22d98a', '#3f8bff', '#ffd9a0', '#ffb8e6'], brassY = '#f2bd55';
  const swell = (t, a, w) => { const u = (t - a) / w; return u > 0 && u < 1 ? sin(u * PI) : 0; };
  const hold = (t, a, b, c, d) => rise(t, a, b) * (1 - rise(t, c, d));
  const lay = (c, f, mode = 'lighter') => { c.save(); c.globalCompositeOperation = mode; f(); c.restore(); };
  const veilOf = (c, X, Y, col, a) => { if (a > 0.003) { c.save(); c.globalAlpha *= min(1, a); c.fillStyle = col; c.fillRect(-X * 1.5, -Y * 1.5, X * 3, Y * 3); c.restore(); } };
  const spot = (c, P, p, r, col, a) => { if (a <= 0.004) return; const q = P.proj(p); if (q && q[2] > r * 0.12) glow(c, q[0], q[1], min(2600, r * P.f / q[2]), col, min(1, a)); };
  // Light shafts are wide and soft, so they are painted small on a plane of their own and laid over the picture in one go.
  let beam1 = null;
  function shafts(c, x, y, o) {
    const cv = c.canvas, M = c.getTransform(), k = 0.4, w = Math.ceil(cv.width * k), h = Math.ceil(cv.height * k); beam1 ||= document.createElement('canvas'); if (beam1.width !== w || beam1.height !== h) { beam1.width = w; beam1.height = h; }
    const g = beam1.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(M.a * k, M.b * k, M.c * k, M.d * k, M.e * k, M.f * k); soft.shafts(g, x, y, o);
    c.save(); c.globalCompositeOperation = 'lighter'; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(beam1, 0, 0, w / k, h / k); c.restore();
  }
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
  const put = (items, c, P, M, place, B, o = {}) => { if (place.scale === 0 || unseen(P, M, place)) return; const box = o.free ? null : o.hull ? hullBox(P, place, o.hull) : boxOf(P, M, place); if (box?.off) return; const d = depthKey(P, o.from || place.at) - (o.bias || 0); items.push({ d, box, draw: () => paintModel(c, P, M, place, null, { beams: B, ...o }) }); };
  // ---- The season key, modelled all round: x from its middle, y up from the tip of the blade, its front at -z. ----
  const KEYH = 545, outline = pts => pts.map(([x, y]) => [x - 120, KEYH - y]);
  const keyArt = lazy(() => drawing(root.SentaiKeys.renderKey('goggle-v', 'after'), 480, 1090));
  const quad1 = (a, b, d, n = 6) => Array.from({ length: n }, (_, i) => { const u = i / n, v = 1 - u; return [0, 1].map(k => v * v * a[k] + 2 * u * v * b[k] + u * u * d[k]); });
  const keyMesh = lazy(() => {
    const steel = mats.metal('#c3c8cb', { metal: 0.6 }), brass = mats.metal('#e8b440', { metal: 0.55 }), dark = mats.metal('#6d7478');
    const crest = outline([...quad1([12, 58], [120, 18], [228, 58], 8), [228, 58], ...quad1([228, 150], [228, 196], [184, 206], 4), [184, 206], ...quad1([150, 210], [134, 234], [120, 252], 3), ...quad1([120, 252], [106, 234], [90, 210], 3), [90, 210], ...quad1([56, 206], [12, 196], [12, 150], 4), [12, 150]]).reverse();
    const blade = outline([[96, 290], [158, 290], [158, 512], [140, 536], [114, 536], [114, 516], [98, 516], [98, 500], [114, 500], [114, 478], [90, 478], [90, 462], [114, 462], [114, 440], [98, 440], [98, 424], [114, 424], [114, 402], [90, 402], [90, 386], [114, 386], [114, 364], [98, 364], [98, 348], [114, 348], [114, 326], [96, 326]]).reverse();
    return { body: join(move(plate0(crest, 26, steel, { bevel: 3.5, fan: true }), { at: [0, 0, -13] }), move(block0(40, 60, 16, dark, { bevel: 2 }), { at: [0, 262, 0] }), move(block0(56, 38, 22, steel, { bevel: 3 }), { at: [0, 253, 0] }), move(plate0(blade, 14, brass, { bevel: 1.6, fan: true }), { at: [0, 0, -7] })) };
  });
  // The drawn face lies on the modelled body. down: how much of the blade is out of sight in the lock, in the key's own units.
  function drawKey(c, P, k, B, a = 1, down = 0) {
    const M0 = keyMesh().body, M = down > 0 ? { V: M0.V.map(v => [v[0], max(v[1], down), v[2]]), F: M0.F } : M0, pl = { at: k.at, R: k.R, scale: k.s }; paintModel(c, P, M, pl, null, { beams: B, alpha: a });
    const n = app(k.R, [0, 0, -1]), ahead = dot(n, sub(P.pos, add(k.at, app(k.R, [0, 400 * k.s, 0])))) > 0, z = ahead ? -13.6 : 13.6, zb = ahead ? -7.4 : 7.4;
    for (const [y0, y1, zz] of [[Math.round(down / 25) * 25, 250, zb], [250, KEYH, z]]) { if (y1 - y0 < 5) continue; const p = (u, v) => placeP(pl, [(ahead ? u - 0.5 : 0.5 - u) * 240, lerp(y1, y0, v), zz]); sheetPart(c, P, p, keyArt(), y0, y1, a); }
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
  // ================= The hall. =================
  const HX = 1500, HZ0 = -1750, HZ1 = 1500, HY = 1060, MAT = 700;
  // Where the kit lies on the mat, the two bars beside it, the bench.
  const SPOT = [[-430, 10, -170], [-290, 10, 390], [300, 10, 400], [440, 10, -150], [10, 10, -480]], BARS = [960, 0, -60], BENCH = [-1010, 0, 160], TABLE = 1010;
  const wood = '#ba693a', plaster = '#eacba4', night = '#0b1130';
  const nail = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, tau); c.fill(); };
  // The floor is drawn board by board in true perspective, with the painted lines of every other sport a school gym has.
  // strips(): many flat quads on the floor in one path per colour, each [x0, z0, x1, z1] (a box) or four corners.
  function strips(c, P, list, y, col) {
    c.beginPath(); for (const q of list) { const v = (q.length === 4 && typeof q[0] === 'number' ? [[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]] : q).map(([x, z]) => P.view([x, y, z])); let near1 = 0; for (const p of v) if (p[2] < P.near) near1++; if (near1 === v.length) continue; const S = (near1 ? space.clipNear(v, P.near) : v).map(P.screen); if (S.length < 3) continue; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of S) { x0 = min(x0, p[0]); x1 = max(x1, p[0]); y0 = min(y0, p[1]); y1 = max(y1, p[1]); } if (x1 < seen1.x0 || x0 > seen1.x1 || y1 < seen1.y0 || y0 > seen1.y1 || (x1 - x0) * (y1 - y0) < 0.4) continue; S.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); } c.fillStyle = col; c.fill();
  }
  const arcOf = (x, z, r, a0, a1, w, n = 22) => Array.from({ length: n }, (_, i) => { const a = lerp(a0, a1, i / n), b = lerp(a0, a1, (i + 1) / n), q = (g, k) => [x + k * cos(g), z + k * sin(g)]; return [q(a, r - w), q(b, r - w), q(b, r + w), q(a, r + w)]; });
  const boxLine = (x0, z0, x1, z1, w) => [[x0 - w, z0 - w, x1 + w, z0 + w], [x0 - w, z1 - w, x1 + w, z1 + w], [x0 - w, z0, x0 + w, z1], [x1 - w, z0, x1 + w, z1]];
  const BOARDS = lazy(() => { const n = LITE ? 30 : 46, w = 3000 / n, tones = [[], [], [], []], seams = []; for (let i = 0; i < n; i++) { const x = -HX + i * w; seams.push([x - 1.3, HZ0, x + 1.3, HZ1]); let z = HZ0 - 300 * noise(i * 7), j = 0; while (z < HZ1) { const e = min(HZ1, z + 330 + 260 * noise(i * 3 + j)), k = floor(noise(i * 13 + j * 5) * 5); if (k < 4) tones[k].push([x, max(HZ0, z), x + w, e]); seams.push([x, e - 1.4, x + w, e + 1.4]); z = e; j++; } } return { tones, seams }; });
  const COURT = lazy(() => [['#f3e6cc', boxLine(-1330, -1500, 1330, 1240, 7)], ['#3a78d0', boxLine(-960, -900, 960, 900, 6)], ['#cf4630', [...arcOf(0, -1500, 560, 0, PI, 6), ...arcOf(0, 1240, 400, PI, tau, 6)]], ['#dba52c', [[-1330, -1006, 1330, -994]]], ['#2f9a66', [[-1156, -1500, -1144, 1240], [1144, -1500, 1156, 1240]]]]);
  function boards(c, P, k) { const { tones, seams } = BOARDS(); ['#ffdca4', '#3a1806', '#ffce90', '#5a2a10'].forEach((t, i) => strips(c, P, tones[i], 0, rgba(t, [0.14, 0.16, 0.08, 0.1][i]))); strips(c, P, seams, 0, 'rgba(48,20,6,0.5)'); for (const [col, L] of COURT()) strips(c, P, L, 0, rgba(tint('#2a2c48', col, 0.35 + 0.65 * k), 0.9)); }
  const LINE = 606; // where the white line runs
  const WINS = [-1130, -565, 0, 565, 1130], WY = [430, 880], WW = 205;
  // Night outside: the fairground the stadium shares its lot with. The wheel turns once in three minutes.
  const WHEEL = [760, 1500, 6200], WR = 1250;
  // The same spindle drives the seat, the rim, the sparks and the chimney.
  // The shock runs out in both directions, a fraction later at each cabin.
  const hitAt = () => C3.wheel + 1.12;
  const gapTo = k => min(abs(k - 3), 14 - abs(k - 3));
  const kick = (t, freq, drag) => t > 0 ? sin(t * freq) * Math.exp(-t * drag) : 0;
  function wheelAt(k, T, r = 1) {
    const a = k * tau / 14 + T * 0.036, n = gapTo(k);
    const sag = 148 * kick(T - hitAt() - n * 0.068, 18, 4.4) / (1 + n * n);
    return [WHEEL[0] + WR * r * cos(a) + sag * 0.34, WHEEL[1] + WR * r * sin(a) - sag, WHEEL[2]];
  }
  // The axle projects toward the lens and out from the rim. The elbow leaves
  // the dangling legs clear of the pink cabin just below it.
  const axle = T => add(wheelAt(3, T), [-344, -38, -426]);
  // A night print behind the wheel. Paint the windows once, in two depths, with a few
  // roof signs, aircraft lights and aerials. The moving cabins stay in front of it.
  const cityPrint = lazy(() => texture(LITE ? 1152 : 1920, LITE ? 192 : 320, (c, w) => {
    c.scale(w / 1920, w / 1920);
    for (let d = 0; d < 2; d++) {
      let x = -18;
      for (let k = 1; x < 1920; k++) {
        const j = k + d * 113, b = 14 + floor(noise(j) * (d ? 43 : 25)), y = 78 + floor(noise(j + 42) * 146) + d * 24;
        const a = d ? '#111535' : '#463565', ink = d ? '#283163' : '#674a85';
        c.fillStyle = fade(c, x, y, x, 320, a, ink);
        c.fillRect(x, y, b, 320 - y); c.fillStyle = a;
        c.fillRect(x + 3, y - 7, b * 0.6, 8); c.fillRect(x + b * 0.78, y, b * 0.22, 320 - y);
        if (!(k % 4)) {
          c.fillRect(x + 7, y - 26, 1.5, 22);
          glow(c, x + 8, y - 26, 10, '#ff4979', 0.9); nail(c, x + 8, y - 26, 1.6, '#ffc3ab');
        }
        c.globalAlpha = d ? 0.9 : 0.46;
        const cold = k % 3 === 0;
        for (let r = 6; r < 304 - y; r += 9) for (let v = 4; v < b * 0.74 - 2; v += 7) {
          const hit = noise(r * 5 + v + j * 61);
          if (hit > 0.69) { c.fillStyle = hit > 0.89 ? '#ffe4a0' : cold ? '#8fcfff' : '#ea8e94'; c.fillRect(x + v, y + r, 3.5, 3); }
        }
        if (!(k % 7)) { c.fillStyle = cold ? '#6bbdff' : '#ff6292'; for (let t = 0; t < 3; t++) c.fillRect(x, y + t * 5, b, 2); }
        c.globalAlpha = 1; x += b + 2;
      }
    }
  }));
  const lights = ['#ff5055', '#ffba27', '#35e5a7', '#489aff', '#ff78bd'];
  function midway(c, P, T, w, s, stuck) {
    const r = WR * s, path = d => Array.from({ length: 15 }, (_, k) => P.proj(wheelAt(k, T, d)));
    const rim = path(1), inside = path(0.85), near = rise(r * seen1.px, 56, 142);
    if (!rim.every(Boolean) || !inside.every(Boolean)) return;
    for (const side of sides) {
      const f = P.proj([WHEEL[0] + side * 560, 0, WHEEL[2]]);
      if (f) { line(c, [w, f], '#18183a', 70 * s); line(c, [w, f], '#a898ec', 35 * s); }
    }
    glow(c, w[0], w[1], r, '#7a4aff', 0.3);
    for (const rail of [rim, inside]) {
      line(c, rail, '#3c2867', s * 40); line(c, rail, '#ffadc8', s * 16);
      line(c, rail, '#fff3bb', s * 8);
    }
    for (let k = 0; k < 14; k++) {
      const p = rim[k], col = lights[k % 5], m = mid2(inside[k], inside[k + 1], 0.5);
      line(c, [w, p], '#b7a1e7', 10 * s);
      line(c, [p, m, rim[k + 1]], '#fba0ba', 8 * s);
      if (near > 0) {
        c.save(); c.globalAlpha *= near;
        line(c, [w, m], '#8079cd', 5 * s);
        for (let j = 1; j < 6; j++) {
          const point = mid2(p, rim[k + 1], j / 6), a = 0.5 + 0.5 * cos(j + k * 6 - T * 2.8);
          nail(c, ...point, s * (6 + 5 * a), '#ffffcd');
          if (a > 0.5) glow(c, ...point, s * 48, col, a);
        }
        c.restore();
      }
      const wave = T - hitAt() - 0.073 * gapTo(k);
      if (stuck && wave > 0 && wave < 0.6) glow(c, p[0], p[1], 235 * s, '#ffe577', sin(wave * PI / 0.6) * 0.85);
      if (stuck && k === 3) {
        const end = P.proj(axle(T));
        if (end) {
          line(c, [p, end], '#351f48', s * 66);
          line(c, [p, end], '#c76626', s * 39);
          line(c, [p, end], '#ffe299', s * 11);
          nail(c, p[0], p[1], s * 54, '#602146');
          nail(c, p[0], p[1], s * 35, '#ffcc68');
          nail(c, p[0], p[1], s * 18, '#fff6e0');
          nail(c, end[0], end[1], s * 38, '#ffd473');
        }
        continue;
      }
      c.save(); c.translate(p[0], p[1]);
      if (stuck) c.rotate(sign(k - 3) * kick(wave, 14, 3.7) * 1.2 / max(1, gapTo(k)));
      c.scale(s, s);
      glow(c, 0, 62, 240, col, 0.74);
      nail(c, 0, 66, 78, '#2b1d46'); nail(c, 0, 61, 73, col);
      c.fillStyle = '#56295b'; c.fillRect(-59, 24, 118, 64);
      c.fillStyle = '#fff0bf'; for (let j = 0; j < 3; j++) c.fillRect(-51 + j * 36, 30, 30, 49);
      line(c, [[-68, 15], [68, 15]], '#fff4cf', 10);
      c.restore();
    }
    glow(c, w[0], w[1], r * 0.28, '#ff9956', 0.8);
    for (const [size, col] of [[0.105, '#ffd494'], [0.085, '#a32960'], [0.052, '#fff9be']]) nail(c, w[0], w[1], r * size, col);
  }
  function outside(c, P, X, Y, T, o = {}) {
    const h = P.horizon; c.fillStyle = fade(c, 0, h - 900, 0, h + 60, '#04081f', '#141d57', '#583580', '#db6285'); c.fillRect(-X * 1.2, -Y * 1.3, X * 2.4, Y * 2.6);
    for (let i = 0; i < 40; i++) { const q = farPoint(P, -1 + 2 * noise(i), 0.12 + 0.5 * noise(i + 50)); if (q) disc(c, q[0], q[1], 0.8 + 1.4 * noise(i + 9), rgba('#dfe8ff', 0.5 + 0.4 * noise(i + 3))); }
    const m = farPoint(P, -0.24, 0.24); if (m) { glow(c, m[0], m[1], 130, '#cfe0ff', 0.4); disc(c, m[0], m[1], 26, '#f4f3e2'); }
    // The roof camera is above most of the near buildings. A second bank further
    // out keeps the skyline continuous while the gymnast is clear of the roof.
    if (o.stuck) {
      c.fillStyle = fade(c, 0, h, 0, h + 260, '#be5b84', '#402958', '#171935', '#080f21');
      c.fillRect(-X * 1.2, h, X * 2.4, Y * 1.3 - h);
      if (o.roof) {
        // The skyline wraps around the roof. Centre it on the wheel's azimuth
        // and overlap two prints so no edge crosses the wide shot.
        const w = P.f * 2.45, left = P.f * (0.06 - P.yaw);
        c.save(); c.globalAlpha *= 0.52;
        for (const s of sides) c.drawImage(cityPrint(), left + (s < 0 ? -1 : 0) * w, h - w * 0.125, w + 1, w / 6);
        c.restore();
      }
      for (let k = 0; k < 150; k++) {
        const q = farPoint(P, 2.8 * noise(19 + k) - 1.1, 0.06 + 0.94 * noise(k + 736));
        if (q) nail(c, q[0], q[1], 0.55 + noise(23 + k), '#f4d7ff88');
      }
    }
    const skyline = [[-7600, -620, 7500], [7600, -620, 7500], [7600, 1913, 7500], [-7600, 1913, 7500]];
    if (o.roof) {
      const w = P.f * 2.3;
      c.drawImage(cityPrint(), P.f * (0.26 - P.yaw) - w / 2, h - w * 0.072, w, w / 6);
    } else pin(c, P, skyline, cityPrint(), { nu: 12, nv: 2, alpha: true, steady: true });
    const w = P.proj(WHEEL); if (!w) return;
    midway(c, P, T, w, P.f / w[2], o.stuck);
    o.more?.(c, P);
  }
  const wallMat = lazy(() => mats.matte(plaster)), panelMat = lazy(() => mats.paint('#8a4f2c')), floorMat = lazy(() => mats.paint(wood, { spec: 0.35, gloss: 30 })), roofMat = lazy(() => mats.matte('#6b5a4c')), tatami = lazy(() => mats.cloth('#147d85'));
  // The four walls with their wooden dado. gone: 0 a hall, 1 the walls have let the night in.
  function walls(c, P, B) {
    const nv = LITE ? 2 : 3, nu = LITE ? 4 : 6, W = (a, b, y0, y1, m, tex, q = nu) => { const n = cross([0, 1, 0], sub(b, a)), mid1 = mid(a, b, 0.5); if (dot(n, sub(P.pos, mid1)) <= 0) return; slab(c, P, [[a[0], y0, a[2]], [b[0], y0, b[2]], [b[0], y1, b[2]], [a[0], y1, a[2]]], m, B, { nu: q, nv: y1 - y0 > 300 ? nv : 1, tex, cut: [LITE ? 5 : 8, 1] }); };
    const back = [[-HX, 0, HZ1], [HX, 0, HZ1]], left = [[-HX, 0, HZ0], [-HX, 0, HZ1]], right = [[HX, 0, HZ1], [HX, 0, HZ0]], front = [[HX, 0, HZ0], [-HX, 0, HZ0]];
    if (P.pos[2] < HZ1) { W(...back, 250, WY[0], wallMat()); W(...back, WY[1], HY, wallMat()); const e = [-HX, ...WINS.flatMap(x => [x - WW, x + WW]), HX]; for (let i = 0; i < e.length; i += 2) W([e[i], 0, HZ1], [e[i + 1], 0, HZ1], WY[0], WY[1], wallMat(), null, 1); }
    for (const w of [left, right, front]) W(...w, 250, HY, wallMat()); for (const w of [back, left, right, front]) { W(...w, 0, 250, panelMat()); planks(c, P, ...w); }
  }
  // The dado's planks: a tone each and a groove between, and the rail on top.
  function planks(c, P, a, b) {
    if (dot(cross([0, 1, 0], sub(b, a)), sub(P.pos, mid(a, b, 0.5))) <= 0) return; const n = 24, at = (u, y) => { const p = mid(a, b, u); return [p[0], y, p[2]]; }, strip = (u, v, y0, y1) => flat1(P, [at(u, y0), at(v, y0), at(v, y1), at(u, y1)]), off = q => q.every(p => p[0] < seen1.x0) || q.every(p => p[0] > seen1.x1), cut = [];
    for (let i = 0; i < n; i++) { const q = strip(i / n, (i + 1) / n, 0, 250); if (!q || off(q)) continue; poly(c, q, rgba(black, 0.04 + 0.14 * noise(i))); const g = strip(i / n, (i + 0.09) / n, 0, 250); if (g) cut.push(g); }
    c.beginPath(); for (const g of cut) { g.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); } c.fillStyle = 'rgba(20,8,2,0.55)'; c.fill(); const top = strip(0, 1, 230, 250); if (top) poly(c, top, '#e0a868');
  }
  function windowsPath(c, P) { c.beginPath(); let any = false; for (const x of WINS) { const q = [[x - WW, WY[0]], [x + WW, WY[0]], [x + WW, WY[1]], [x - WW, WY[1]]].map(([a, y]) => [a, y, HZ1]), f = flat1(P, q); if (!f) continue; any = true; f.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); } return any; }
  function windowBars(c, P, col) { for (const x of WINS) { const L = (a, b, w) => { const v = P.view(mid([a[0], a[1], HZ1 - 4], [b[0], b[1], HZ1 - 4], 0.5)); if (v[2] > 30) trace(c, P, [[a[0], a[1], HZ1 - 4], [b[0], b[1], HZ1 - 4]], col, w * P.f / v[2]); }; for (const k of [-1, -0.33, 0.33, 1]) L([x + k * WW, WY[0]], [x + k * WW, WY[1]], abs(k) === 1 ? 20 : 9); for (const y of [WY[0], 580, 730, WY[1]]) L([x - WW - 8, y], [x + WW + 8, y], y === WY[0] || y === WY[1] ? 22 : 9); } }
  const bellOff = lazy(() => { const M = bell(); return { V: M.V, F: M.F.map(f => f.m.emit > 0.3 ? { ...f, m: bulbOff } : f) }; }), bulbOff = mats.plastic('#9aa0b0');
  const LAMPS = [-850, 0, 850].flatMap(x => [-1000, -100, 800].map(z => [x, 800, z])), bell = lazy(() => join(lathe([[74, 0], [70, 18], [40, 52], [16, 66], [14, 86]], 12, mats.paint('#2f6a5a', { two: true })), move(ball(30, mats.glow('#ffe9b8'), 8, 5), { at: [0, 6, 0] })));
  // A lamp's level at T: they come on row by row, each warming up slowly.
  const lampOn = (i, T, on) => rise(T, on + floor(i / 3) * 0.7 + (i % 3) * 0.9, on + 3 + floor(i / 3) * 0.7 + (i % 3) * 0.9);
  // Five posters, one for each event; high windows; a stage with its curtain; pennants; a clock that keeps the film's time.
  const posters = lazy(() => five.map(i => texture(150, 210, (c, w, h) => { const bg = ['#e8c49a', '#cfe0c0', '#bcd0ea', '#f0dca0', '#f0c4d4'][i], ink = ['#8a1f30', '#1c5a40', '#1f3f8a', '#8a5a14', '#8a2858'][i]; c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = ink; c.lineWidth = 5; c.strokeRect(7, 7, w - 14, h - 14); c.fillStyle = ink; c.fillRect(20, h - 34, w - 40, 9); c.fillRect(38, h - 21, w - 76, 5); c.lineCap = c.lineJoin = 'round';
    const L = (pts, wd, col = ink) => { c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); pts.forEach((p, k) => k ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); }, O = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, tau); c.fill(); }, hot = GEM[i];
    if (i === 0) { c.strokeStyle = hot; c.lineWidth = 5; c.beginPath(); c.ellipse(75, 92, 52, 76, 0, 0, tau); c.stroke(); O(75, 50, 10); L([[75, 62], [75, 104]], 13); L([[75, 104], [56, 128], [70, 146]], 9); L([[75, 104], [96, 122], [84, 142]], 9); L([[28, 80], [75, 68], [122, 80]], 7); } if (i === 1) { O(70, 58, 10); L([[70, 70], [74, 108]], 13); L([[74, 108], [30, 124]], 9); L([[74, 108], [92, 154]], 9); L([[70, 74], [104, 48]], 7); L([[70, 74], [38, 60]], 7); L([[104, 48], [118, 26]], 10, hot); L([[38, 60], [22, 40]], 10, hot); } if (i === 2) { c.strokeStyle = hot; c.lineWidth = 6; c.beginPath(); c.arc(78, 48, 30, 0, tau); c.stroke(); O(66, 86, 10); L([[66, 98], [70, 130]], 13); L([[70, 130], [124, 112]], 9); L([[70, 130], [64, 168]], 9); L([[66, 100], [80, 74]], 7); } if (i === 3) { c.fillStyle = hot; O(112, 40, 15); c.fillStyle = ink; O(60, 66, 10); L([[60, 78], [66, 116]], 13); L([[66, 116], [44, 160]], 9); L([[66, 116], [104, 146]], 9); L([[60, 82], [96, 54]], 7); L([[60, 82], [34, 104]], 7); } if (i === 4) { const R1 = []; for (let k = 0; k < 40; k++) R1.push([24 + k * 2.7, 40 + 17 * sin(k * 0.62)]); L(R1, 5, hot); O(76, 84, 10); L([[76, 96], [74, 126]], 13); L([[74, 126], [22, 134]], 9); L([[74, 126], [126, 130]], 9); L([[76, 98], [108, 70], [128, 44]], 7); } })));
  const WALLART = [[-1, -470, 0], [-1, -270, 1], [-1, 500, 2], [-1, 700, 3], [1, -330, 4]], HIGH = [[-1, -1050], [-1, -360], [-1, 590], [-1, 1120], [1, -1100], [1, -560], [1, 560], [1, 1100]];
  // The gym's paint scheme borrows the V, enamel and five studs of the key.
  // The lanes stop at the edge of the white tape. The last toe fault still has to read.
  const binding = lazy(() => {
    const trim = [[636, '#062235', 12], [681, '#ffc668', 2], [690, '#072938', 4], [570, '#72dbcd', 1.5]];
    const bands = trim.map(([r, col, width]) => [col, boxLine(-r, -r, r, r, width)]);
    for (const j of five) {
      const tiles = [];
      for (const a of sides) for (const b of sides) {
        const x = 409 + j * 54;
        const q = [[x, 645], [x + 42, 645], [x + 62, 674], [x + 20, 674]];
        tiles.push(q.map(([u, v]) => [u * a, v * b]), q.map(([u, v]) => [v * a, u * b]));
      }
      bands.push([lights[j], tiles]);
    }
    return bands;
  });
  function inlay(c, P, y, lit) {
    c.save(); c.globalAlpha *= 0.38 + lit * 0.45;
    for (const [ink, marks] of binding()) strips(c, P, marks, y, ink);
    const badge = (d, k) => sides.map(s => [[0, -128 + d], [s * k, 54 + d], [s * k * 0.64, 54 + d], [0, -52 + d]]);
    strips(c, P, badge(0, 215), y, 'rgba(150,253,230,0.23)');
    strips(c, P, badge(-100, 112), y, 'rgba(8,43,69,0.28)');
    c.restore();
  }
  function joinery(c, P, lit) {
    // Recessed panels, timber uprights and a painted cove in the plaster.
    const rail = tint('#16182b', '#783a27', lit), edge = tint('#405078', '#ffc883', lit);
    const bands = [[0, 24, '#180f21'], [215, 240, rail], [240, 248, edge], [250, 265, '#211826'],
      [267, 277, edge], [288, 301, '#16737a'], [307, 314, '#a83c3a'], [320, 326, '#d48739'],
      [928, 939, '#b33538'], [945, 964, '#146269'], [968, 1000, rail], [1001, HY, '#251328']];
    const posts = [-1420, -848, -282, 282, 848, 1420];
    for (const side of [-1, 1, 0, 2]) {
      const back = side === 0, end = back || side === 2;
      const at = (x, y) => end ? [x, y, back ? HZ1 : HZ0] : [side * HX, y, x];
      const lo = end ? -HX : HZ0, hi = end ? HX : HZ1;
      const wall = flat1(P, [at(lo, 0), at(hi, 0), at(hi, HY), at(lo, HY)]);
      if (!wall || wall.every(p => p[0] < seen1.x0) || wall.every(p => p[0] > seen1.x1)
          || wall.every(p => p[1] < seen1.y0) || wall.every(p => p[1] > seen1.y1)) continue;
      const rect = (a, b, y, z, col) => {
        const q = flat1(P, [at(a, y), at(b, y), at(b, z), at(a, z)]);
        if (q) poly(c, q, col);
      };
      for (const [y, z, ink] of bands) rect(lo, hi, y, z, rgba(ink, y > 280 && y < 964 ? 0.28 + 0.52 * lit : 0.64));
      rect(lo, hi, 326, 428, fade(c, 0, P.horizon + 170, 0, P.horizon - 170, '#3214320a', '#51214326'));
      for (const x of end ? posts : [-1660, -808, 216, 850, 1410]) {
        const a = P.proj(at(x, 320)), b = P.proj(at(x, 982));
        if (a && b && (min(a[0], b[0]) > seen1.x1 + 200 || max(a[0], b[0]) < seen1.x0 - 200)) continue;
        rect(x - 33, x + 36, 264, 978, '#220b242e');
        rect(x - 17, x + 17, 264, 978, rail);
        rect(x - 12, x - 6, 264, 978, rgba(edge, 0.65));
        for (const h of [271, 908]) {
          rect(x - 24, x + 24, h, h + 64, rail);
          rect(x - 24, x + 24, h + 31, h + 38, edge);
        }
      }
    }
  }
  const glassArt = lazy(() => texture(320, 256, (c, w, h) => {
    c.fillStyle = fade(c, 0, 0, 0, h, '#100f39', '#263576', '#b55b99'); c.fillRect(0, 0, w, h);
    for (let k = 0; k < 58; k++) nail(c, w * noise(k), h * noise(k + 99), 0.5 + noise(k + 3), '#c4dfff');
    for (let j = 0; j < 16; j++) {
      const y = 179 + 68 * noise(41 + j);
      c.fillStyle = '#302359'; c.fillRect(20 * j, y, 18, 100);
      for (let k = 0; k < 5; k++) { c.fillStyle = noise(j + k) > 0.5 ? '#ed9881' : '#8492ef'; c.fillRect(3 + j * 20, y + 6 + k * 13, 7, 3); }
    }
    poly(c, [[18, h], [145, 0], [196, 0], [69, h]], '#c4eaff20');
    poly(c, [[80, h], [207, 0], [218, 0], [91, h]], '#c4eaff27');
  }));
  const varnish = lazy(() => {
    const sashes = [], grain = [];
    for (const x of WINS) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) {
      const a = x - 189 + j * 134, z = 720 + k * 229;
      sashes.push([[a, z], [a + 117, z], [a + 168, z + 204], [a + 51, z + 204]].map(([u, v]) => [u - 185 + k * 57, v]));
    }
    for (let i = 0; i < (LITE ? 64 : 148); i++) {
      const x = (noise(8 * i) - 0.5) * 2980, z = HZ0 + noise(8 * i + 2) * 3000;
      if (abs(x) < 660 && abs(z) < 450) continue;
      grain.push([[x, z], [x + 1 + noise(i) * 4, z + 55], [x, z + 82 + 165 * noise(i + 7)]]);
    }
    return { sashes, grain };
  });
  function dressing(c, P, B, T, lit) {
    joinery(c, P, lit);
    const seenBy = d => d * (P.pos[0] - d * HX) < 0, dim = 0.35 + 0.65 * lit;
    for (const [d, z] of HIGH) { if (!seenBy(d)) continue; const q = [[z - 150, 660], [z + 150, 660], [z + 150, 900], [z - 150, 900]].map(([a, y]) => P.proj([d * (HX - 3), y, a])); if (!q.every(Boolean)) continue; const w = P.f / P.view([d * HX, 780, z])[2]; poly(c, q, fade(c, 0, min(q[2][1], q[3][1]), 0, max(q[0][1], q[1][1]), '#0d1440', '#232a68', '#5a3f7c'), tint('#26304e', '#8a5a34', lit), 18 * w); if (w * 300 > 30 && min(q[0][0], q[1][0]) < seen1.x1 && max(q[0][0], q[1][0]) > seen1.x0)
        pin(c, P, [[z - 140, 670], [z + 140, 670], [z + 140, 890], [z - 140, 890]].map(([a, y]) => [d * (HX - 3), y, a]), glassArt(), { nu: 3, nv: 2, steady: true });
      for (const u of [0.33, 0.67]) { line(c, [mid2(q[0], q[1], u), mid2(q[3], q[2], u)], tint('#26304e', '#8a5a34', lit), 7 * w); } line(c, [mid2(q[0], q[3], 0.5), mid2(q[1], q[2], 0.5)], tint('#26304e', '#8a5a34', lit), 7 * w); }
    for (const [d, z, i] of WALLART) { if (!seenBy(d)) continue; const v = P.view([d * HX, 440, z]); if (v[2] < 60) continue; c.save(); c.globalAlpha *= dim; const pic = posters()[i]; sheet(c, P, (u, v1) => [d * (HX - 5), 560 - v1 * 226, z + d * -1 * (u - 0.5) * 162], pic, { nu: 2, nv: 2 }); c.restore(); }
    if (P.pos[2] < HZ1) { const o = P.proj([282, 660, HZ1 - 5]); if (o) { const r = 56 * P.f / o[2]; disc(c, o[0], o[1], r * 1.14, '#3a2a22'); disc(c, o[0], o[1], r, tint('#6a7090', '#f6efdc', lit)); for (let k = 0; k < 12; k++) { const a = k * tau / 12; line(c, [[o[0] + 0.8 * r * cos(a), o[1] + 0.8 * r * sin(a)], [o[0] + 0.93 * r * cos(a), o[1] + 0.93 * r * sin(a)]], '#2a2222', r * 0.05); } for (const [a, l, w] of [[T / 60 * 0.52 - 0.7, 0.5, 0.09], [T / 60 * tau - PI / 2, 0.78, 0.05]]) line(c, [[o[0], o[1]], [o[0] + l * r * cos(a), o[1] + l * r * sin(a)]], '#2a2222', r * w); } }
    if (P.pos[2] > HZ0) { const n = LITE ? 16 : 26; for (let k = 0; k < n; k++) { const x0 = lerp(-1080, 1080, k / n), x1 = lerp(-1080, 1080, (k + 1) / n), q = [[x0, 110], [x1, 110], [x1, 860], [x0, 860]].map(([x, y]) => P.proj([x, y, HZ0 + 8 + (k % 2) * 14])); if (!q.every(Boolean)) continue; const a = tint('#3a1028', '#a02a34', lit), g = fade(c, q[0][0], 0, q[1][0], 0, deep(a, 0.45), a, deep(a, 0.5)); poly(c, q, g); } const Q = (x0, x1, y0, y1, z, col) => { const q = flat1(P, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]]); if (q) poly(c, q, col); }; for (const y of [145, 160, 731]) Q(-1080, 1080, y, y + 6, HZ0 + 24, tint('#704455', '#fbb557', lit));
      Q(-1130, 1130, 800, 900, HZ0 + 30, tint('#4a2838', '#c8902e', lit)); for (let k = 0; k < 14; k++) Q(-1130 + k * 162, -1130 + k * 162 + 120, 770, 802, HZ0 + 31, tint('#40202e', '#a86c1e', lit)); Q(-1180, 1180, 0, 112, HZ0 + 60, tint('#1e2038', '#8a5230', lit)); Q(-1180, 1180, 104, 116, HZ0 + 62, tint('#30345a', '#d09a5c', lit));
      for (const side of sides) for (let k = 0; k < 2; k++) {
        const q = flat1(P, [[0, 468], [side * 152, 579], [side * 93, 579], [0, 516]].map(([x, y]) => [x, y - k * 70, HZ0 + 24]));
        if (q) poly(c, q, tint('#613347', k ? '#e49340' : '#ffe6a4', lit));
      } }
    // Pennants from wall to wall.
    for (const z of [940, -700]) { const L = Array.from({ length: 31 }, (_, k) => { const u = k / 30; return P.view([lerp(-HX, HX, u), 900 - 90 * sin(u * PI) - 26 * abs(sin(u * PI * 3)) + 4 * sin(T * 0.9 + k), z]); }); for (let k = 0; k < 30; k++) { if (L[k][2] < 40 || L[k + 1][2] < 40) continue; const a = P.screen(L[k]), b = P.screen(L[k + 1]), h = 62 * P.f / L[k][2]; line(c, [a, b], '#e8dcc0', max(0.6, 2.6 * P.f / L[k][2])); poly(c, [mid2(a, b, 0.1), mid2(a, b, 0.9), [(a[0] + b[0]) / 2 + h * 0.06 * sin(T * 1.3 + k), (a[1] + b[1]) / 2 + h]], tint('#28304c', ['#d83a48', '#2f9a66', '#3a74d8', '#e8b03c', '#e07ab0'][k % 5], 0.3 + 0.7 * lit)); } }
  }
  const mid2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  // The room itself. lit is how far the lamps are up; hole is the torn place in the roof (0 to 1); o.floor(c) paints on the boards.
  function hall(items, c, P, X, Y, T, B, o = {}) {
    const { lit = 1, lamp = i => lit, hole = 0 } = o;
    c.fillStyle = '#0a0c18'; c.fillRect(-X * 1.2, -Y * 1.2, X * 2.4, Y * 2.4);
    if (P.pos[2] < HZ1) { c.save(); if (windowsPath(c, P)) { c.clip(); outside(c, P, X, Y, T, o); } c.restore(); }
    slab(c, P, [[-HX, HY, HZ1], [HX, HY, HZ1], [HX, HY, HZ0], [-HX, HY, HZ0]], roofMat(), B, { nu: 4, nv: 4 }); walls(c, P, B); strips(c, P, Array.from({ length: 13 }, (_, i) => [-HX + i * 250 - 7, HZ0, -HX + i * 250 + 7, HZ1]), HY - 4, rgba('#120c10', 0.55)); strips(c, P, Array.from({ length: 13 }, (_, i) => [-HX + i * 250 + 7, HZ0, -HX + i * 250 + 13, HZ1]), HY - 4, rgba(tint('#4a5478', '#b08a64', lit), 0.35)); dressing(c, P, B, T, lit); windowBars(c, P, tint('#26304e', '#8a5a34', lit));
    for (let z = HZ0 + 250; z < HZ1; z += 500) { const s = sign(P.pos[2] - z) || 1, beam = (y0, z0, y1, z1, col) => { const q = flat1(P, [[-HX, y0, z0], [HX, y0, z0], [HX, y1, z1], [-HX, y1, z1]]); if (q) poly(c, q, col); }; beam(HY - 80, z + 20 * s, HY - 40, z + 20 * s, '#3a3030'); beam(HY - 64, z + 20 * s, HY - 51, z + 20 * s, tint('#4a5478', '#a8805c', lit)); if (P.pos[1] < HY - 80) beam(HY - 80, z - 20, HY - 80, z + 20, '#2e2627'); }
    slab(c, P, [[-HX, 0, HZ0], [HX, 0, HZ0], [HX, 0, HZ1], [-HX, 0, HZ1]], floorMat(), B, { nu: LITE ? 6 : 12, nv: LITE ? 6 : 13 }); boards(c, P, lit);
    strips(c, P, varnish().grain, 0, 'rgba(80,28,16,0.19)');
    strips(c, P, varnish().sashes, 0, rgba('#b3d4ff', 0.17 - lit * 0.095));
    // The windows' light lies on the boards, and the lamps shine up out of the varnish.
    lay(c, () => { for (const x of WINS) { const q = [[x - WW, 1420], [x + WW, 1420], [x + WW - 260, 640], [x - WW - 260, 640]].map(([a, z]) => [a, 1, z]), f = flat1(P, q); if (f) poly(c, f, rgba('#7f9cff', 0.13 * (1.25 - lit))); } LAMPS.forEach((p, i) => { const k = lamp(i); if (k > 0) spill(c, P, [p[0], 1, p[2]], 620, '#ffb968', 0.26 * k); }); });
    o.floor?.(c); if (o.mat !== 0) matOf(c, P, B, o.matCol, lit);
    if (hole > 0) roofHole(c, P, X, Y, hole);
    LAMPS.forEach((p, i) => { if (i === 4 && hole > 0) { if (hole >= 1) return; p = [p[0], p[1] - 780 * hole * hole, p[2]]; } const left = i === 4 ? 1 - rise(hole, 0.75, 1) : 1; items.push({ d: depthKey(P, p), draw: () => { const a0 = c.globalAlpha; c.globalAlpha = a0 * left; const k = lamp(i), a = P.proj(p), t = P.proj([p[0], HY, p[2]]); if (!a) return; if (t && (i !== 4 || !hole)) line(c, [t, a], '#2a2422', 4 * P.f / a[2]); const w = rise(k, 0, 0.3); if (w < 1) paintModel(c, P, bellOff(), { at: p }, null, { beams: B }); if (w > 0) paintModel(c, P, bell(), { at: p }, null, { beams: B, alpha: w }); if (k > 0) lay(c, () => { glow(c, a[0], a[1], 340 * P.f / a[2], '#ffb555', 0.54 * k);
          glow(c, a[0], a[1], 112 * P.f / a[2], '#fff0ba', 0.8 * k); }); c.globalAlpha = a0; } }); });
    furniture(items, c, P, B, T, o.away);
  }
  function matOf(c, P, B, col, o1 = 1) {
    const y = 10, m = col ? mats.cloth(col) : tatami(); const S = [[-MAT, -MAT, MAT, -MAT], [MAT, -MAT, MAT, MAT], [MAT, MAT, -MAT, MAT], [-MAT, MAT, -MAT, -MAT]];
    for (const [a, b, e, f] of S) { const n = [(b - f) * -1, 0, 0]; const w = [[a, 0, b], [e, 0, f], [e, y, f], [a, y, b]], nn = norm(cross([0, 1, 0], sub(w[1], w[0]))); if (dot(nn, sub(P.pos, w[0])) > 0) slab(c, P, w, m, B, { nu: 3, nv: 1 }); }
    slab(c, P, [[-MAT, y, -MAT], [MAT, y, -MAT], [MAT, y, MAT], [-MAT, y, MAT]], m, B, { nu: LITE ? 5 : 10, nv: LITE ? 5 : 10 });
    inlay(c, P, y, o1);
    strips(c, P, [-420, -140, 140, 420].flatMap(k => [[k - 2, -MAT, k + 2, MAT], [-MAT, k - 2, MAT, k + 2]]), y, 'rgba(4,20,40,0.32)'); strips(c, P, boxLine(-LINE, -LINE, LINE, LINE, 14), y, tint('#8a94b8', '#fff7e6', o1));
  }
  const HOLE = [[-330, 60], [-210, -190], [20, -300], [260, -210], [350, 40], [230, 270], [-10, 330], [-250, 240]];
  // Keeps what hangs through the torn roof inside it: the hole itself, and all that is lower in the picture.
  function throughHole(c, P, draw) { const v = HOLE.map(([x, z]) => P.view([x, HY - 2, z + 60])); if (v.some(q => q[2] < P.near)) { draw(); return; } const q = v.map(P.screen), m = q.reduce((s, p) => s + p[1] / 8, 0); c.save(); c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.rect(-3000, m, 6000, 4000); c.clip(); draw(); c.restore(); }
  function roofHole(c, P, X, Y, u) {
    const v = HOLE.map(([x, z]) => P.view([x * u, HY - 2, z * u + 60])); if (v.some(q => q[2] < P.near)) return; const q = v.map(P.screen);
    c.save(); c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = '#141a44'; c.fill(); c.clip(); for (let i = 0; i < 26; i++) disc(c, lerp(q[0][0], q[4][0], noise(i)), lerp(min(q[2][1], q[6][1]), max(q[2][1], q[6][1]), noise(i + 7)), 1.5, '#cfdcff'); c.restore();
    line(c, [...q, q[0]], '#1c1210', 26 * P.f / v[0][2]); q.forEach((p, i) => { const e = P.proj([HOLE[i][0] * u * 0.86, HY - 90 - 50 * noise(i), HOLE[i][1] * u * 0.86 + 60]); if (e) poly(c, [q[i], q[(i + 1) % 8].map((w, k) => lerp(q[i][k], w, 0.42)), e], '#4a382c', '#1c1210', 2); });
  }
  // ---- What stands round a school gym. ----
  const vaultBox = sorted('vaultBox', () => { const w = '#c98a4e'; return join(...[0, 1, 2, 3, 4].map(i => move(block(250 - i * 14, 44, 120 - i * 10, mats.paint(i % 2 ? deep(w, 0.12) : w), { bevel: 5 }), { at: [0, i * 46, 0] })), move(block(188, 30, 84, mats.cloth('#e8dcc0'), { bevel: 12 }), { at: [0, 230, 0] }), ...sides.flatMap(s => [0, 2].map(i => move(block(44, 12, 4, mats.matte('#2a1408'), { bevel: 0 }), { at: [0, i * 46 + 16, -62 + i * 5] })))); });
  const wallBars = sorted('wallBars', () => join(...[-150, 0, 150].map(x => move(block(14, 620, 26, mats.paint('#a4683a'), { bevel: 2 }), { at: [x, 0, 0] })), ...Array.from({ length: LITE ? 8 : 12 }, (_, i) => move(block(300, 11, 13, mats.paint('#dba665'), { bevel: LITE ? 0 : 3 }), { at: [0, 40 + i * (LITE ? 72 : 48), -16] }))));
  const benchMesh = sorted('benchMesh', () => join(move(block(110, 12, 520, mats.paint('#d29a5c'), { bevel: 4 }), { at: [0, 78, 0] }), ...sides.map(s => move(block(84, 78, 22, mats.paint('#8a5630'), { bevel: 3 }), { at: [0, 0, s * 200] }))));
  const crash = sorted('crash', () => join(...[0, 1, 2].map(i => move(block(380, 52, 520, mats.cloth(['#c94f3a', '#3a6fb0', '#e0b04a'][i]), { bevel: 14 }), { at: [i * 12, i * 54, i * -9], turn: [0, 0.05 * i, 0] }))));
  const piano = sorted('piano', () => join(block(300, 210, 90, mats.paint('#2a1712', { spec: 0.6 }), { bevel: 5 }), move(block(310, 14, 60, mats.paint('#2a1712')), { at: [0, 120, -60] }), move(block(280, 6, 34, mats.matte('#f3ecd8'), { bevel: 0 }), { at: [0, 134, -66] }), ...Array.from({ length: 14 }, (_, i) => move(block(9, 5, 20, mats.matte('#15110f'), { bevel: 0 }), { at: [-124 + i * 19, 140, -58] })), move(block(120, 10, 60, mats.cloth('#7a2f2f')), { at: [0, 76, -170] }), ...sides.map(s => move(block(10, 76, 46, mats.paint('#2a1712')), { at: [s * 48, 0, -170] }))));
  const basket = sorted('basket', () => join(move(block(20, 170, 260, mats.paint('#f0ead8'), { bevel: 3 }), { at: [0, 0, 0] }), move(tube(Array.from({ length: 15 }, (_, i) => [cos(i * tau / 14) * 42, 0, sin(i * tau / 14) * 42]), 5, 5, mats.paint('#e2562c')), { at: [-60, 34, 0] }), ...Array.from({ length: 8 }, (_, i) => { const a = i * tau / 8; return move(tube([[cos(a) * 42, 0, sin(a) * 42], [cos(a + 0.4) * 26, -66, sin(a + 0.4) * 26]], 1.8, 3, mats.matte('#f6f2e4')), { at: [-60, 34, 0] }); })));
  const satchel = lazy(() => ['#c8322c', '#2a2a30', '#2c4f9a', '#e0a82c', '#d8649a'].map(k => join(block(46, 48, 24, mats.plastic(k), { bevel: 7 }), move(block(48, 26, 6, mats.plastic(deep(k, 0.2)), { bevel: 3 }), { at: [0, 22, -14] }))));
  const shoesRow = sorted('shoesRow', () => join(...five.flatMap(i => sides.map(s => move(block(11, 9, 26, mats.cloth(i % 2 ? '#f4f0e6' : '#e8e0d0'), { bevel: 4 }), { at: [i * 46 + s * 8, 0, 0] })))));
  const balls = sorted('balls', () => join(block(210, 14, 110, mats.metal('#8a9098')), ...sides.flatMap(a => sides.map(b => move(block(6, 120, 6, mats.metal('#8a9098'), { bevel: 0 }), { at: [a * 100, 0, b * 50] }))), move(block(210, 6, 110, mats.metal('#8a9098')), { at: [0, 100, 0] }), ...[0, 1, 2, 3].map(i => move(ball(32, mats.plastic(['#e0602c', '#f0e8d8', '#e0602c', '#3a78c8'][i]), 10, 6), { at: [-76 + i * 50, 44, (i % 2) * 26 - 13] }))));
  const chalk = sorted('chalk', () => join(lathe([[34, 0], [30, 8], [8, 14], [7, 74], [30, 88], [44, 104], [46, 112]], 12, mats.metal('#8a9098')), lathe([[42, 108], [0, 114]], 12, mats.matte('#fbf8f0')))), towels = sorted('towels', () => join(...[0, 1, 2].map(i => move(block(64, 11, 52, mats.cloth(['#f4efe2', '#e87a6a', '#8ab8d8'][i]), { bevel: 5 }), { at: [i * 2, i * 11, 0], turn: [0, 0.06 * i, 0] })))), cone1 = lazy(() => join(block(44, 5, 44, mats.plastic('#e2602c')), lathe([[17, 5], [11, 24]], 10, mats.plastic('#e2602c')), lathe([[11.2, 24], [8, 34]], 10, mats.plastic('#f8f0e0')), lathe([[8, 34], [3, 52], [0, 53]], 10, mats.plastic('#e2602c')))), megaph = sorted('megaph', () => move(lathe([[7, 0], [9, 16], [24, 44], [26, 46]], 12, mats.plastic('#e8b02c', { two: true })), { turn: [PI / 2 - 0.1, 0, 0], at: [0, 24, 0] }));
  const cups = sorted('cups', () => join(block(330, 96, 62, mats.paint('#7a4628'), { bevel: 3 }), ...[-120, -62, 0, 62, 120].map((x, i) => { const k = [0.8, 1, 1.35, 1, 0.8][i], g = mats.metal(['#c98a5a', '#c8ccd4', '#f2c04a', '#c8ccd4', '#c98a5a'][i], { metal: 0.5 }); return move(join(block(30, 10, 30, mats.paint('#2a1a14')), move(lathe([[10, 0], [4, 8], [4, 22], [18, 34], [21, 58], [22, 60]], 10, g), { at: [0, 10, 0] }), ...sides.map(s => move(tube([[s * 20, 62, 0], [s * 32, 56, 0], [s * 29, 40, 0], [s * 15, 36, 0]], 2.2, 4, g), {}))), { at: [x, 96, 0], scale: k }); })));
  function furniture(items, c, P, B, T, away) {
    const F = (M, at, ry = 0, s = 1, bias = 0) => { for (const [x, z, r, u] of away || []) if (u > 0 && hypot(at[0] - x, at[2] - z) < r + 90) s *= 1 - u; if (s > 0.02) put(items, c, P, M, { at, turn: [0, ry, 0], scale: s }, B, { bias }); };
    for (const z of [-1150, -780, 960]) F(wallBars(), [-HX + 34, 0, z], -PI / 2);
    F(vaultBox(), [-1080, 0, -640], 0.5); F(benchMesh(), BENCH); F(crash(), [1200, 0, -1190], 0.12); F(piano(), [-1120, 0, HZ1 - 130], 0); F(balls(), [1210, 0, 700], 0.3); F(basket(), [HX - 60, 620, 60]); F(shoesRow(), [-560, 0, HZ1 - 60]);
    F(chalk(), [1290, 0, 160]); F(towels(), [BENCH[0], 90, BENCH[2] - 190], 0.3); for (const [x, z] of [[-830, -640], [830, -640], [-770, 770], [770, 770]]) F(cone1(), [x, 0, z]); F(cups(), [-1380, 0, 330], -PI / 2); F(megaph(), [-112, 76, TABLE - 30], 2.6);
    for (const x of [1060, 1190, 1320]) items.push({ d: depthKey(P, [x, 400, 1060]), draw: () => { const L = Array.from({ length: 9 }, (_, i) => P.proj([x + 10 * sin(T * 0.7 + x) * (i / 8) ** 2, HY - 40 - i * 110, 1060])); if (L.every(Boolean)) { const w = P.f / L[4][2]; line(c, L, '#6a4a2c', 17 * w); line(c, L, '#d8b27c', 9 * w); disc(c, L[8][0], L[8][1], 17 * w, '#a87c48'); } } });
    for (const i of five) F(satchel()[i], [-560 + i * 280 + 60, 0, TABLE - 86], 0.2 * (i % 3 - 1), 1, P.pos[2] < TABLE ? 160 : -100);
  }

  // ================= The kit. =================
  const ropeR = lazy(() => mats.cloth('#f0364e')), ropeW = lazy(() => mats.cloth('#fff0e0'));
  const twist = (M, n, a, b, k = 2) => { M.F.forEach((f, i) => { f.m = floor(i / n) % (k * 2) < k ? a : b; }); return M; };
  const ropeN = less(6, 4), coilPts = lazy(() => { const L = Array.from({ length: LITE ? 66 : 100 }, (_, i, ) => { const u = i / (LITE ? 65 : 99), a = u * 4.5 * tau, r = 16 + 78 * u; return [r * cos(a), 6, r * sin(a)]; }); return [...L, [120, 6, 26], [136, 6, 52], [126, 6, 82]]; });
  // For what stands on it, the coil is as high as its rope, not as the knots at its ends.
  let coilAt; const coil = sorted('coil', () => join(twist(tube(coilPts(), 6.2, 6, ropeR(), { whole: LITE ? 0 : 1 }), ropeN, ropeR(), ropeW()), move(ball(11, ropeR(), 8, 5), { at: [126, 9, 84] }), move(ball(11, ropeR(), 8, 5), { at: [15, 9, 0] })));
  { const at = coil; coilAt = () => { const M = at(), b = edgeOf(M); b[4] = min(b[4], 13); return M; }; }
  const CLUB = [[0, 0], [13, 1], [19, 16], [17, 38], [10, 66], [5.5, 90], [5, 104], [9, 110], [8, 118], [0, 121]];
  const clubMesh = lazy(() => lathe(CLUB, 12, i => i, { hard: false }) && join(lathe(CLUB.slice(0, 4), 12, mats.paint('#1f9a66')), lathe(CLUB.slice(3, 6), 12, mats.paint('#eef3ea')), lathe(CLUB.slice(5, 7), 12, mats.paint('#1f9a66')), lathe(CLUB.slice(6), 12, mats.paint('#eef3ea'))));
  const CLUBS = [[0, 0], [-62, -62], [62, -62], [62, 62], [-62, 62]];
  const hoopMesh = sorted('hoop', () => twist(tube(Array.from({ length: LITE ? 26 : 44 }, (_, i) => { const a = i * tau / (LITE ? 26 : 44); return [92 * cos(a), 92 * sin(a), 0]; }), 6, 6, 'x', { closed: true, whole: 0 }), ropeN, mats.plastic('#2f74ff'), mats.plastic('#eaf2ff'), LITE ? 2 : 3));
  const hoopStand = sorted('hoopStand', () => join(block(90, 12, 54, mats.paint('#8a5630')), ...sides.map(s => move(block(70, 26, 8, mats.paint('#c98a4e')), { at: [0, 8, s * 12] }))));
  const ballMesh = lazy(() => { const cols = ['#ffbd54', '#f9893d', '#fff2ce']; return surface((u, v) => { const a = u * tau, b = (v - 0.5) * PI; return [cos(a) * cos(b) * 44, sin(b) * 44, sin(a) * cos(b) * 44]; }, less(18, 10), less(10, 6), (u, v) => mats.plastic(cols[floor(u * 6) % 3], { spec: 0.6 }), { seam: true }); });
  const stickMesh = sorted('stickMesh', () => join(tube([[0, 0, 0], [0, 120, 0]], 3.4, 5, mats.paint('#fff4fa')), tube([[0, 0, 0], [0, 34, 0]], 5, 6, mats.cloth('#ff5fb0'))));
  // A ribbon through points: a strip standing on its edge, light on one side and deep on the other.
  function silk(items, c, P, pts, w, cols, o = {}) {
    const n = pts.length, A = [], up = o.up || (() => [0, 1, 0]);
    for (let i = 0; i < n; i++) { const u = up(i / (n - 1), i), k = w * (o.taper ? o.taper(i / (n - 1)) : 1); A.push([add(pts[i], u, -k / 2), add(pts[i], u, k / 2)]); }
    for (let i = 0; i < n - 1; i += 1) { const q = [A[i][0], A[i + 1][0], A[i + 1][1], A[i][1]], v = q.map(P.view); if (v.some(z => z[2] < P.near)) continue; const s = v.map(P.screen), g = (s[1][0] - s[0][0]) * (s[3][1] - s[0][1]) - (s[1][1] - s[0][1]) * (s[3][0] - s[0][0]); if (abs(g) < 0.4) continue;
      const nn = norm(cross(sub(q[1], q[0]), sub(q[3], q[0]))), k = abs(dot(nn, [-0.45, 0.6, -0.66])), col = tint(g > 0 ? cols[0] : cols[1], g > 0 ? white : cols[2] || cols[1], (g > 0 ? 0.5 : 0.6) * k);
      items.push({ d: (v[0][2] + v[1][2]) / 2 - (o.bias || 0), at: mid(q[0], q[2], 0.5), box: o.plain ? null : boxPts(P, o.slim ? q.map(p => mid(mid(q[0], q[2], 0.5), p, 0.35)) : q), draw: () => { const a0 = c.globalAlpha; c.globalAlpha = a0 * (o.a ?? 1); poly(c, s, col, col, 1.2); satin(c, s, col, g); c.globalAlpha = a0; } }); }
  }
  const restRibbon = lazy(() => Array.from({ length: less(64, 40) }, (_, i) => { const u = i / (less(64, 40) - 1); return [-10 + 190 * u - 60, 16, 70 * sin(u * 15) * (1 - 0.35 * u)]; }));
  // The kit lying where it was left. off: which pieces are somewhere else just now.
  function kit(items, c, P, B, T, off = []) {
    const at = (i, p) => add(SPOT[i], p), its = (M, pl, bias = 0) => put(items, c, P, M, pl, B, { bias });
    if (!off.includes(0)) its(coilAt(), { at: SPOT[0] }, -160); if (!off.includes(1)) for (const [x, z] of CLUBS) its(clubMesh(), { at: at(1, [x, 0, z]) });
    if (!off.includes(2)) { its(hoopStand(), { at: SPOT[2] }); its(hoopMesh(), { at: at(2, [0, 104, 0]) }, 6); } if (!off.includes(3)) { its(ballMesh(), { at: at(3, [0, 44, 0]), turn: [0.4, 0.3, 0.3] }); }
    if (!off.includes(4)) { silk(items, c, P, restRibbon().map(p => at(4, p)), 26, ['#ffb0dc', '#e0408c', '#8a1f58'], { bias: 14 }); its(stickMesh(), { at: at(4, [-70, 8, 0]), turn: [0, 0.4, PI / 2] }, 10); }
  }

  // ================= The gems: each its own cut, five faces deep in one colour. =================
  function cutGem(n, rings, squash = 1) { const V = [], F = []; rings.forEach(([r, y], k) => { for (let i = 0; i < n; i++) { const a = tau * (i + (k % 2 ? 0.5 : 0)) / n; V.push([r * cos(a), y, r * sin(a) * squash]); } });
    const tri = (a, b, d) => { const m1 = cross(sub(V[b], V[a]), sub(V[d], V[a])), nn = norm(m1), ce = mid(mid(V[a], V[b], 0.5), V[d], 0.34); if (hypot(...m1) < 1e-5) return; const s = dot(nn, sub(ce, [0, 0, 0])) < 0; F.push({ v: s ? [a, d, b] : [a, b, d], n: s ? nn.map(x => -x) : nn, s: noise(F.length * 3.7 + n) }); };
    for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n, e = k % 2 ? n : 0; tri(a, b, (k + 1) * n + (k % 2 ? (i + 1) % n : i)); tri(b, (k + 1) * n + (i + 1) % n, (k + 1) * n + (k % 2 ? (i + 2) % n : i)); }
    const top = (rings.length - 1) * n; for (let i = 1; i < n - 1; i++) tri(top, top + i, top + i + 1); return { V, F }; }
  const GEMS = lazy(() => [cutGem(10, [[0, -100], [54, -46], [92, 8], [94, 22], [70, 52], [52, 62]]), cutGem(6, [[30, -96], [62, -70], [64, 30], [62, 60], [38, 92]], 0.8), cutGem(7, [[0, -100], [66, -14], [70, 12], [34, 70], [0, 104]]), cutGem(9, [[24, -66], [70, -40], [90, 0], [72, 40], [30, 66]], 0.86), cutGem(8, [[0, -82], [60, -20], [98, 26], [84, 48], [58, 58]])]);
  const SPARK = ['#ff7a5c', '#a8ffc8', '#9fd4ff', '#fff4dc', '#ffe6f6'];
  // Its facets take turns to catch the light as it goes round, slowly and one at a time.
  const gemBox = (P, i, at, s) => ballBox(P, at, [92, 72, 80, 80, 86][i] * s);
  function gem(c, P, i, at, s, T, o = {}) {
    const g = GEMS()[i], a = o.a ?? 1, R = o.R || turn(o.tip ?? 0.12, (o.spin ?? T * 0.32) + i, 0), q = P.proj(at); if (!q || a <= 0) return; const V = g.V.map(v => { const p = add(at, app(R, v), s); if (o.floor !== undefined && p[1] < o.floor) p[1] = o.floor; return p; }), S = V.map(P.proj); if (S.some(p => !p)) return; const px = P.f / q[2] * s, base = o.col || GEM[i], dk = deep(base, i === 4 ? 0.34 : i === 3 ? 0.4 : 0.72), hot = o.hot ?? 1;
    lay(c, () => glow(c, q[0], q[1], px * 300, base, 0.42 * a * hot)); c.save(); c.globalAlpha *= a;
    const F = g.F.map(f => { const n = app(R, f.n), p = V[f.v[0]], look = dot(n, norm(sub(P.pos, p))); return { f, n, look }; });
    for (const back of [1, 0]) for (const { f, n, look } of F) { if (back ? look > 0 : look <= 0) continue; const w = 0.5 + 0.5 * sin(9 * dot(n, [0.6, 0.5, -0.62]) + f.s * 6.3 + 5 * look), b = w * w * w, l = clamp(0.25 + 0.75 * dot(n, [-0.4, 0.8, -0.45]), 0, 1);
      let col = tint(tint(dk, base, 0.2 + 0.8 * max(l * 0.8, b)), SPARK[i], clamp(0.8 * b + 0.2 * l * l, 0, 0.9) * hot); if (b > 0.8) col = tint(col, white, (b - 0.8) * 3.4 * hot); if (i === 3) col = tint(col, ['#ff9ac0', '#7fe8d8', '#ffe08a', '#a8b8ff'][floor(f.s * 4)], 0.45); if (o.dead) col = tint(col, '#4a4c54', o.dead);
      const pts = f.v.map(k => S[k]);
      let cut = col;
      if (!back && px > 0.12) {
        const u = pts[0], v = pts[2], k = hot * (1 - (o.dead || 0)) * rise(px, 0.12, 0.42);
        cut = fade(c, u[0], u[1], v[0], v[1], tint(col, SPARK[i], (0.23 + 0.55 * b) * k), col, tint(col, dk, 0.56 * k));
      }
      c.globalAlpha = a * (back ? 1 : 0.84); poly(c, pts, cut, back ? null : rgba(SPARK[i], 0.4 * hot), max(0.5, px * 1.1)); }
    c.restore();
    const e = add(at, app(turn(0, -0.5, 0), [0, 34, -80]), s), p = P.proj(e), tw = pow(0.5 + 0.5 * sin(T * 0.9 + i * 2), 6); if (p && !o.dead) { const r = px * 74 * tw; if (r > 2) lay(c, () => { glow(c, p[0], p[1], r * 0.8, white, 0.6 * a); poly(c, [0, 1, 2, 3, 4, 5, 6, 7].map(k => { const z = k % 2 ? r * 0.07 : k % 4 ? r * 0.6 : r; return [p[0] + z * cos(k * PI / 4), p[1] + z * sin(k * PI / 4)]; }), rgba(white, 0.85 * a)); }); }
  }
  // The light a gem throws on the floor: a pool with the pattern of its facets in it.
  function caustic(c, P, at, r, i, T, a) { if (a <= 0) return; spill(c, P, at, r, deep(GEM[i], 0.2), 0.62 * a, 'source-over'); spill(c, P, at, r * 0.8, GEM[i], 0.3 * a); lay(c, () => { for (let k = 0; k < 9; k++) { const b = k * tau / 9 + T * 0.1 + i, w = 0.12 + 0.07 * noise(k), r0 = r * 0.24, r1 = r * (0.5 + 0.3 * noise(k + 4)), q = [[b - w, r0], [b + w * 0.4, r0 * 1.3], [b + w, r1], [b - w * 0.3, r1 * 0.9]].map(([x, z]) => [at[0] + z * cos(x), at[1] + 0.4, at[2] + z * sin(x)]), f = flat1(P, q); if (f) poly(c, f, rgba(light(GEM[i], 0.1), 0.24 * a)); } }); }
  // The brass lock in the middle of the mat. It is the lid of the ruby's cage, which rises out of the floor.
  const LID = 132, RUBY = 1.25, CAGE = 330;
  const lidMesh = sorted('lidMesh', () => join(enamel(lathe([[LID, 0], [LID, 10], [LID - 12, 16], [40, 16], [36, 22], [20, 22]], 20, mats.metal(brassY, { metal: 0.52, emit: 0.13 })), trimFace), ...Array.from({ length: 10 }, (_, i) => move(ball(5, mats.metal('#ffe0a0'), 6, 3), { at: [cos(i * tau / 10) * 118, 13, sin(i * tau / 10) * 118] })), ...[98, 62].map(r => lathe([[r - 4, 16], [r - 2, 19], [r + 2, 19], [r + 4, 16]], 20, mats.metal('#c8842e', { metal: 0.5 }))), ...five.map(i => { const a = i * tau / 5 - PI / 2; return move(ball(15, mats.plastic(GEM[i], { spec: 1.1, gloss: 40, emit: 0.32 }), 8, 5), { at: [cos(a) * 80, 16, sin(a) * 80], scale: [1, 0.5, 1] }); }), ...Array.from({ length: 5 }, (_, i) => { const a = i * tau / 5 - PI / 2 + tau / 10; return move(block(26, 3, 5, mats.metal('#8a5a20'), { bevel: 0 }), { at: [cos(a) * 80, 16, sin(a) * 80], turn: [0, -a, 0] }); })));
  const cageMesh = sorted('cageMesh', () => join(...[0, 1, 2, 3].map(i => { const a = i * PI / 2 + PI / 4; return tube([[cos(a) * 122, -CAGE, sin(a) * 122], [cos(a) * 122, -8, sin(a) * 122]], 7, 6, mats.metal(brassY, { metal: 0.5 })); }), move(enamel(lathe([[LID, 0], [LID, 14], [60, 24], [30, 60], [44, 76], [40, 80]], 18, mats.metal(brassY, { metal: 0.5 })), trimFace), { at: [0, -CAGE - 14, 0] })));
  function lock(items, c, P, B, T, up = 0, o = {}) {
    const y = 10 + up * CAGE; if (up > 0) { among(items, c, P, cageUp(up), { at: [0, y, 0] }, B, o.gem !== 0 ? [[[0, y - 150, 0], () => gem(c, P, 0, [0, y - 150, 0], RUBY * min(1, 0.5 + 0.5 * up), T, { hot: rise(up, 0.3, 1), floor: 11, ...o.ruby })]] : [], { bias: 10 }); }
    put(items, c, P, lidMesh(), { at: [0, y - 8, 0] }, B, { bias: 60 }); return y + 14;
  }
  // The cage so far: its rods grow out of the mat instead of being cut by it.
  const cageUp = u => { const M = cageMesh(), low = lerp(-u * CAGE + 4, edgeOf(M)[1], rise(u, 0.7, 1)); return u >= 1 ? M : { V: M.V.map(v => [v[0], max(v[1], low), v[2]]), F: M.F }; };

  // ================= Five kids at five computers. =================
  const KID = [['#d8363e', '#3a241c', '#f0c8a0'], ['#34383f', '#1e1a1c', '#e8b98e'], ['#2f62c8', '#2a1c18', '#f0c8a0'], ['#e8b02c', '#5a3420', '#f3cfa8'], ['#e86aa8', '#2e1c1a', '#f3cfa8']];
  const kidLook = lazy(() => KID.map(([k, h, s]) => ({ jacket: mats.cloth(k), shirt: mats.cloth('#f6f1e4'), tie: mats.cloth('#f6f1e4'), lapel: mats.cloth(deep(k, 0.2)), buckle: mats.metal('#d8b050'), skin: mats.matte(s, { wrap: 0.3 }), hair: mats.matte(h, { spec: 0.25 }), trousers: mats.cloth('#3a4560'), shoe: mats.cloth('#f2eee4'), dark: mats.matte('#241c1c'), lip: mats.matte('#b0604e'), cap: mats.cloth(k), peak: mats.cloth(deep(k, 0.2)), eye: mats.plastic('#1c1416'), band: mats.cloth('#2a2a30'), visor: mats.glass ? mats.plastic('#8fe2e0', { spec: 1.2, gloss: 40 }) : mats.plastic('#8fe2e0'), rimm: mats.plastic('#f4f0e6'), pink: mats.matte(tint(s, '#f07a6a', 0.35)) })));
  // Toy goggles pushed up on every forehead; the hair is what tells them apart.
  const kidFig = lazy(() => five.map(i => { const gog = join(tube(Array.from({ length: 13 }, (_, k) => { const a = k * tau / 12; return [cos(a) * 11.4, 21.4, sin(a) * 12.6]; }), 1.7, 4, 'band'), ...sides.map(s => join(move(ball(4.6, 'rimm', 9, 5), { at: [s * 5, 21.6, -11.6], scale: [1.1, 0.9, 0.55] }), move(ball(3.8, 'visor', 9, 5), { at: [s * 5, 21.6, -12.9], scale: [1.1, 0.85, 0.55] }))));
    const face = join(...sides.map(s => move(ball(1.5, 'eye', 7, 5), { at: [s * 3.7, 12.6, -9.3], scale: [0.85, 1.35, 0.5] })), ...sides.map(s => move(ball(2.2, 'pink', 7, 4), { at: [s * 5.6, 8.6, -7.9], scale: [1, 0.6, 0.35] })), ...sides.map(s => move(block(3.6, 0.8, 0.8, 'hair', { bevel: 0 }), { at: [s * 3.8, 15.6, -9.5], turn: [0, s * -0.3, s * -0.06] })), tube(Array.from({ length: 6 }, (_, k) => { const x = -2.6 + k * 1.04; return [x, 5.6 + 0.16 * x * x, -9.1 + 0.05 * x * x]; }), 0.42, 4, 'eye'));
    const extra = i === 4 ? join(...sides.map(s => move(ball(5.4, 'hair', 8, 5), { at: [s * 11.5, 17, 3], scale: [1, 1.5, 1] }))) : i === 3 ? move(ball(11.6, 'hair', 10, 6), { at: [0, 19.5, 1.6], scale: [1.06, 0.8, 1.08] }) : i === 1 ? join(...[-6, -2, 2, 6].map(x => move(block(5, 5, 4, 'hair', { bevel: 1 }), { at: [x, 17.4, -8.6], turn: [0.2, 0, x * 0.03] }))) : i === 2 ? join(...Array.from({ length: 6 }, (_, k) => move(tube([[0, 0, 0], [cos(k) * 5, 8, sin(k * 2) * 4]], u => 3 * (1 - u) + 0.3, 4, 'hair'), { at: [cos(k * 1.05) * 5, 24, 1 + sin(k * 1.05) * 5] }))) : null;
    return figure('person', { tall: 0.66, build: 0.72, drop: i === 0 ? ['face', 'badge'] : ['face', 'badge', 'cap'], look: {}, add: { head: move(join(face, gog, extra), { scale: 1 }) } }); }));
  function kid(items, c, P, B, i, place, pose, T) {
    const v = P.view([place.x, 60, place.z]); if (v[2] < 40) return; const tall = P.f * 122 / v[2] * seen1.px; if (tall < 20) return; const fig = kidFig()[i], ps = fig.parts(place, pose, tall > (LITE ? 230 : 120) ? 1 : 0), it = []; for (const p of ps) { if (tall < 60 && P.pos[2] < TABLE - 80 && P.pos[1] < 700 && place.z > 900) { if (/foot|shin|leg/.test(p.b)) continue; } it.push(...faces(c, P, p.M, p.b === 'head' ? { ...p.place, scale: 1.42 * (p.place.scale || 1) } : p.place, null, { beams: B, look: kidLook()[i] })); }
    const y = place.y || 0; items.push({ d: v[2] - (place.bias || 0), box: boxOf(P, null, { at: [place.x, y, place.z] }, [-34, 0, -26, 34, 150, 26]), draw: () => paint(it) });
  }
  const both = (o, L, F) => ({ ...o, armL: L, armR: [L[0], -L[1], -L[2]], foreL: F, foreR: [F[0], -F[1], -F[2]] });
  const KP = { type: u => both({ chest: [-0.06, 0, 0], head: [-0.1 + 0.05 * sin(u * 2), 0, 0] }, [0.75, 0, 0.1], [0.75 + 0.12 * sin(u * 7), 0, 0]), look: () => both({ head: [0.05, 0, 0], chest: [0, 0, 0] }, [0.5, 0, 0.12], [0.9, 0, 0]), cheer: u => both({ chest: [0.05, 0, 0.06 * sin(u * 6)], head: [0.25, 0, 0] }, [0.2, 0, 2.7 + 0.16 * sin(u * 7)], [0.25, 0, 0]), gasp: () => both({ chest: [0.08, 0, 0], head: [0.42, 0, 0] }, [1.1, 0, 0.1], [1.9, 0, -0.2]) };
  const blendP = (a, b, u) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const p = a[k] || [0, 0, 0], q = b[k] || [0, 0, 0]; o[k] = p.map((v, i) => lerp(v, q[i], u)); } return o; };
  const crtMesh = sorted('crtMesh', () => join(move(block(92, 74, 60, mats.plastic('#d8ccb0'), { bevel: 6, sides: { right: { d: terminal }, left: { d: terminal } } }), { at: [0, 10, 8] }), move(enamel(block(70, 56, 34, mats.plastic('#c4b698'), { bevel: 8 }), terminal), { at: [0, 18, 46] }), move(block(60, 10, 50, mats.plastic('#a89a7c'), { bevel: 3 }), { at: [0, 0, 14] }), move(block(78, 58, 5, mats.plastic('#2a2c30'), { bevel: 2 }), { at: [0, 19, -23] })));
  const boardMesh = sorted('boardMesh', () => join(block(86, 8, 34, mats.plastic('#d8ccb0'), { bevel: 2 }), ...[0, 1, 2].map(k => move(block(74, 4, 6, mats.plastic('#5a5248'), { bevel: 1 }), { at: [0, 7, -9 + k * 9] }))));
  const tableMesh = sorted('tableMesh', () => join(move(block(1380, 10, 130, mats.paint('#c08a52'), { bevel: 3 }), { at: [0, 66, 0] }), move(block(1384, 64, 6, mats.cloth('#7a2438'), { bevel: 0 }), { at: [0, 2, -62] }), ...[-660, 0, 660].map(x => move(block(8, 62, 8, mats.metal('#8a9098'), { bevel: 0 }), { at: [x, 0, 50] }))));
  const riser = lazy(() => block(1340, 34, 110, mats.paint('#a86c3c'), { bevel: 4 }));
  const KX = i => (i - 2) * 272;
  // A second coat on a face, in its own coordinates. It takes the same light and
  // visibility cuts as the metal or stone beneath. Tiny faces keep their plain finish.
  const enamel = (M, brush) => {
    for (const f of M.F) if (f.v.length === 4 && !f.d) f.d = brush;
    return M;
  };
  const band = (c, at, a, b, ink) => quadOn(c, at, 0, a, 1, b, ink);
  function trimFace(c, at, o) {
    const a = at(0, 0), b = at(1, 1);
    band(c, at, 0, 1, fade(c, a[0], a[1], b[0], b[1], '#35224488', '#64193120', '#fff4b247', '#fffbdca3', '#a9401811', '#1d1f4880'));
    band(c, at, 0.06, 0.14, '#49212292');
    band(c, at, 0.82, 0.9, o.ink('#fff5c2', 0.75));
    if (o.px > 24) quadOn(c, at, 0.45, 0.24, 0.55, 0.71, '#5316307a');
  }
  function boiler(c, at, o) {
    const a = at(0.1, 0), b = at(0.43, 1);
    band(c, at, 0, 1, fade(c, a[0], a[1], b[0], b[1], '#ff611b66', '#430f192a', '#100b22ad', '#4f88bc28', '#a7deff55'));
    quadOn(c, at, 0, 0, 0.045, 1, '#130a1caa');
    quadOn(c, at, 0.05, 0, 0.069, 1, '#bfccef66');
    if (o.px < 27) return;
    band(c, at, 0.88, 0.98, '#1510218a');
    band(c, at, 0.92, 0.94, '#ffb76f7a');
    for (let k = 0; k < 3; k++) {
      const x = 0.18 + k * 0.24;
      quadOn(c, at, x, 0.12, x + 0.14, 0.4, '#080917b0');
      quadOn(c, at, x, 0.13, x + 0.14, 0.17, '#ffa53aaf');
    }
  }
  function terminal(c, at, o) {
    band(c, at, 0, 0.13, '#21103452'); band(c, at, 0.93, 1, '#fff6cf78');
    for (let i = 0; i < 7; i++) quadOn(c, at, 0.19 + i * 0.1, 0.49, 0.23 + i * 0.1, 0.85, '#28182eab');
    quadOn(c, at, 0.1, 0.18, 0.85, 0.3, '#271d36a4');
    quadOn(c, at, 0.65, 0.21, 0.79, 0.27, o.ink('#ff974e'));
  }
  function machineCut(c, at, o) {
    const a = at(0, 0.45), b = at(1, 0.55);
    band(c, at, 0, 1, fade(c, a[0], a[1], b[0], b[1], '#182343cc', '#637ba270', '#ffffff44', '#fffbea77', '#273e6999'));
    band(c, at, 0.1, 0.19, '#1817329a');
    band(c, at, 0.79, 0.83, '#46264266');
    if (o.px <= 18) return;
    quadOn(c, at, 0.22, 0.26, 0.78, 0.74, '#1d2e5747');
    quadOn(c, at, 0.27, 0.31, 0.73, 0.33, '#e3ffffbd');
    quadOn(c, at, 0.6, 0.36, 0.68, 0.69, '#fff3bb96');
  }
  function satin(c, q, col, g) {
    const a = mid2(q[0], q[1], 0.5), b = mid2(q[2], q[3], 0.5);
    const w = hypot(a[0] - b[0], a[1] - b[1]);
    if (w < 3) return;
    const shine = fade(c, ...a, ...b, '#83174f80', '#ffa4cd11', '#ffedfe68', '#fff5fa03', '#9f28836e');
    poly(c, q, shine);
    const along = (y, ink) => line(c, [mid2(q[0], q[3], y), mid2(q[1], q[2], y)], ink, min(3, w * 0.08));
    along(0.09, '#ffdf86'); along(0.91, '#fff3e4');
    if (w > 10) along(0.2, g > 0 ? '#a8136388' : col);
  }
  // The five drawings on the five screens, and later the five marks.
  const scr = new Map(), screenPic = (i, mode) => { const id = i + mode; if (!scr.has(id)) scr.set(id, texture(220, 164, (c, w, h) => {
    const col = i === 1 ? '#7dffc0' : GEM[i]; c.fillStyle = mode === 'off' ? '#141a1c' : tint('#06120f', GEM[i], 0.16); c.fillRect(0, 0, w, h); if (mode === 'off') { c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(14, 10, 90, 40); return; }
    c.shadowColor = col; c.shadowBlur = 8;
    c.strokeStyle = c.fillStyle = light(col, 0.35); c.lineWidth = 5; c.lineJoin = 'round';
    if (mode === 'shape') { c.translate(w / 2, h / 2 + 4); const P = pts => { c.beginPath(); pts.forEach((p, k) => k ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
      if (i === 0) { for (const r of [14, 32, 50, 68]) { c.beginPath(); c.ellipse(0, 0, r, r * 0.86, 0, 0, tau); c.stroke(); } P([[-80, 0], [-14, 0]]); P([[14, 0], [80, 0]]); } if (i === 1) { for (const [x, k] of [[0, 1], [-38, 0.72], [38, 0.72], [-74, 0.52], [74, 0.52]]) { P([[x - 15 * k, 52], [x - 18 * k, 10], [x - 9 * k, 52 - 84 * k], [x, 52 - 112 * k], [x + 9 * k, 52 - 84 * k], [x + 18 * k, 10], [x + 15 * k, 52]]); } P([[-98, 54], [98, 54]]); } if (i === 2) { c.beginPath(); c.arc(0, -20, 30, 0, tau); c.stroke(); P([[-86, 58], [-86, -4], [-52, -4], [-44, 58]]); P([[86, 58], [86, -4], [52, -4], [44, 58]]); P([[-98, 58], [98, 58]]); } if (i === 3) { c.beginPath(); c.arc(0, -34, 24, 0, tau); c.stroke(); for (const x of [-64, 0, 64]) P([[x - 18, 58], [x - 20, 12], [x - 8, -2], [x + 14, -2], [x + 20, 24], [x + 12, 58]]); } if (i === 4) P([[-88, 58], [-88, 34], [-62, 34], [-62, 10], [-36, 10], [-36, -14], [-14, -14], [-14, -40], [14, -40], [14, -14], [36, -14], [36, 10], [62, 10], [62, 34], [88, 34], [88, 58], [-88, 58]]); }
    else { c.font = '900 84px "Arial Black", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = white; c.fillText(mode, w / 2, h / 2 + 6, 200); }
    c.setTransform(1, 0, 0, 1, 0, 0); c.shadowBlur = 0; const glass = c.createRadialGradient(110, 74, 20, 110, 74, 139);
    glass.addColorStop(0, '#98ffff0a'); glass.addColorStop(0.8, '#10152316'); glass.addColorStop(1, '#03020bc9');
    c.fillStyle = glass; c.fillRect(0, 0, w, h);
    poly(c, [[6, 9], [208, 9], [159, 20], [52, 26], [9, 42]], '#ccffff23');
    c.strokeStyle = '#070d1b'; c.lineWidth = 7; c.strokeRect(0, 0, w, h);
    c.fillStyle = 'rgba(0,0,0,0.16)'; for (let y = 0; y < h; y += 6) c.fillRect(0, y, w, 2);
  })); return scr.get(id); };
  // o: mode(i) what each screen shows, face(i) 0 the screen faces the kid and 1 it has been turned round to the mat, pose(i), lit.
  function judges(items, c, P, B, T, o = {}) {
    const toMat = P.pos[2] < TABLE; put(items, c, P, tableMesh(), { at: [0, 0, TABLE] }, B, { from: [clamp(P.pos[0], -650, 650), 60, TABLE] }); put(items, c, P, riser(), { at: [0, 0, TABLE + 125] }, B, { from: [clamp(P.pos[0], -650, 650), 0, TABLE + 125] });
    for (const i of five) {
      const x = KX(i), ry = PI * (1 - (o.face?.(i) ?? 0)), pl = { at: [x, 76, TABLE - 6], turn: [0, ry, 0] }, R = turn(0, ry, 0), n = app(R, [0, 0, -1]), mode = o.mode?.(i) || 'off', at = (u, v) => add(pl.at, app(R, [(u - 0.5) * 72, 74 - v * 52, -26]));
      if (!(o.face?.(i) > 0)) put(items, c, P, boardMesh(), { at: [x, 76, TABLE + 46], turn: [0, PI, 0] }, B);
      // The screen's picture and its light belong to the monitor, so nothing can come between them.
      if (!unseen(P, crtMesh(), pl)) items.push({ d: depthKey(P, pl.at), box: boxOf(P, crtMesh(), pl), draw: () => { if (mode !== 'off' && ry > 1 && toMat) spot(c, P, [x, 130, TABLE + 60], 150, GEM[i], 0.24); paintModel(c, P, crtMesh(), pl, null, { beams: B }); if (dot(n, sub(P.pos, at(0.5, 0.5))) > 0) { sheet(c, P, at, screenPic(i, mode), { nu: 2, nv: 2 }); if (mode !== 'off') spot(c, P, at(0.5, 0.5), 120, GEM[i], 0.3); } } });
      kid(items, c, P, B, i, { x: x + 78, z: TABLE + 92 + (o.stand?.(i) || 0), y: 34 + (o.hop?.(i) || 0), yaw: o.turn1?.(i) ?? 0.3 * (1 - (o.face?.(i) ?? 0)) }, o.pose?.(i) || KP.look(), T);
    }
  }
  // ================= The robot, as far as it has come: a spine of twelve bones, a hip, and two legs once it has them. =================
  const BS = 1.55, PITCH = 16.5, HIPY = 241, THIGH = 118, SHIN = 94;
  const boneLook = lazy(() => ({ ...robotLook(), frame: mats.metal('#c6d6eb', { metal: 0.54, rim: 0.77 }), steel: mats.metal('#7080a4', { metal: 0.51, rim: 0.77 }), dark: mats.plastic('#3a3f46') }));
  // The bars' gold cools to bone in ten steps, so it is never seen to change.
  const GILD = [], gildLook = (g = 1) => { const k = Math.round(clamp(+g, 0, 1) * 24), u = k / 24; if (!k) return boneLook(); return GILD[k] || (GILD[k] = { ...robotLook(), frame: mats.metal(tint('#c6d6eb', '#ffd27a', u), { metal: lerp(0.54, 0.5, u), rim: lerp(0.77, 0.6, u), emit: 0.18 * u }), steel: mats.metal(tint('#7080a4', '#d89a3c', u), { metal: lerp(0.51, 0.42, u), rim: lerp(0.77, 0.6, u), emit: 0.1 * u }), dark: mats.plastic('#3a3f46') }); };
  const seam1 = (c, at, o) => { machineCut(c, at, o); details.panel({ inset: 0.13, a: 0.34 })(c, at, o); if (o.px > 26) details.rivets([[0.06, 0.06], [0.94, 0.06], [0.06, 0.94], [0.94, 0.94]], 0.022)(c, at, o); };
  const pieces = lazy(() => {
    const V = solidsOf(robot([1])).map(M => { const ys = M.V.map(v => v[1]); return { M, y: (max(...ys) + min(...ys)) / 2, h: max(...ys) - min(...ys) }; }).filter(q => q.h < 40).sort((a, b) => a.y - b.y);
    const zc = V[0].M.V.reduce((s, v) => s + v[2], 0) / V[0].M.V.length, core = move(lathe0([[4, -9], [4, 9]], 6, 'dark'), { at: [0, 0, zc] }), fat = (M, x, k = 1.5) => ({ V: M.V.map(v => [x + (v[0] - x) * k, v[1], v[2] * k]), F: M.F }), bones = V.map(q => fat(join(move(q.M, { at: [0, -q.y, 0] }), core), 0, 1.7)), hip = fat(move(robot([2]), { at: [0, -HIPY, 0] }), 0, 1.12);
    const legs = { L: { leg: [], shin: [] }, R: { leg: [], shin: [] } }; for (const S of solidsOf(robot([3]))) { const x = S.V.reduce((s, v) => s + v[0], 0), y = S.V.reduce((s, v) => s + v[1], 0) / S.V.length; legs[x >= 0 ? 'L' : 'R'][y > 128 ? 'leg' : 'shin'].push(S); }
    const leg = s => { const k = s === 'L' ? 1 : -1; return { leg: fat(move(join(...legs[s].leg), { at: [-36 * k, -HIPY, 0] }), 0, 1.75), shin: fat(move(join(...legs[s].shin), { at: [-35 * k, -123, 0] }), 0, 1.75) }; };
    // Seams and rivets on its flat plates, as the bay's own drawing has them.
    const plated = M => ({ V: M.V, F: M.F.map(f => f.v.length === 4 && f.n && !f.d ? { ...f, d: f.tag === 'front' ? seam1 : machineCut } : f) }), L1 = leg('L'), R1 = leg('R'); for (const q of [L1, R1]) { q.leg = plated(q.leg); q.shin = plated(q.shin); }
    const own = (o, k, name) => { const m = o[k]; Object.defineProperty(o, k, { get: sorted(name, () => m), enumerable: true }); }; for (const q of [L1, R1]) { own(q, 'leg', 'leg'); own(q, 'shin', 'shin'); } const all = { bones: bones.map(plated), hip: plated(hip), L: L1, R: R1 }; own(all, 'hip', 'hip'); all.bones.forEach((_, i) => own(all.bones, i, 'bone' + i)); return all;
  });
  // It is drawn a little stouter than in the bay, so a pose still reads across a hall.
  // A pose is seventeen plain numbers, so any two can be blended: x, z, lift, yaw, pitch, roll, bend forward, bend sideways,
  // twist, then for each leg its swing forward, swing out and knee, and how much of the weight is pinned to each foot.
  const NAMES = ['x', 'z', 'lift', 'yaw', 'pitch', 'roll', 'bf', 'bs', 'tw', 'La', 'Lo', 'Lk', 'Ra', 'Ro', 'Rk', 'pinL', 'pinR'];
  const REST = { x: 0, z: 0, lift: 0, yaw: 0, pitch: 0, roll: 0, bf: 0, bs: 0, tw: 0, La: 0, Lo: 0.05, Lk: 0.05, Ra: 0, Ro: 0.05, Rk: 0.05, pinL: 0, pinR: 0 };
  // moves([[t, { what changes }], ...]): each line keeps what the last one set, and the body goes smoothly through them all.
  const moves = keys => { let now = { ...REST }; const F = route(keys.map(([t, d]) => { now = { ...now, ...d }; return [t, NAMES.map(n => now[n])]; })); return t => { const v = F(t), o = {}; NAMES.forEach((n, i) => { o[n] = v[i]; }); return o; }; };
  // Where every bone is. The lowest point rests on the floor (y0) plus lift; with a pinned foot, x and z say where that foot is.
  function bodyOf(p, { legs = 1, y0 = 10, s = BS } = {}) {
    const R0 = mul(turn(0, p.yaw, 0), turn(p.pitch, 0, p.roll)), J = { hip: { at: [0, 0, 0], R: R0 } }, step = turn(-p.bf / 12, p.tw / 12, p.bs / 12), spine = []; let R = R0, at = app(R0, [0, 12, 0]);
    for (let i = 0; i < 12; i++) { R = mul(R, step); at = add(at, app(R, [0, PITCH / 2, 0])); spine.push({ at, R }); at = add(at, app(R, [0, PITCH / 2, 0])); }
    J.spine = spine; J.top = at; const low = [app(R0, [50, -14, 0]), app(R0, [-50, -14, 0]), at].map(v => v[1]);
    for (const [k, d] of [['L', 1], ['R', -1]]) { const Rl = mul(R0, turn(p[k + 'a'], 0, d * p[k + 'o'])), a = app(R0, [36 * d, 0, 0]), kn = add(a, app(Rl, [-d, -THIGH, 0])), Rs = mul(Rl, turn(-p[k + 'k'], 0, 0)), tip = add(kn, app(Rs, [-2 * d, -SHIN - 6, 0])); J['leg' + k] = { at: a, R: Rl }; J['shin' + k] = { at: kn, R: Rs }; J['tip' + k] = tip; if (legs) low.push(tip[1], kn[1] - 4); }
    const pin1 = p.pinL + p.pinR > 0.001, ox = pin1 ? -(p.pinL * J.tipL[0] + p.pinR * J.tipR[0]) : 0, oz = pin1 ? -(p.pinL * J.tipL[2] + p.pinR * J.tipR[2]) : 0, o = [p.x + ox * s, y0 + p.lift - min(...low) * s, p.z + oz * s], fix = v => add(o, v, s);
    for (const k of ['hip', 'legL', 'legR', 'shinL', 'shinR']) J[k].at = fix(J[k].at); for (const q of spine) q.at = fix(q.at); for (const k of ['top', 'tipL', 'tipR']) J[k] = fix(J[k]); J.s = s; return J;
  }
  // o: legs 0 or 1, gild 0 to 1 (how far down the new legs still shine), y0 the floor under it.
  // Every bone is a thing of its own in the scene, so a ribbon or a hoop can pass behind one and in front of the next.
  function bodyItem(items, c, P, J, B, o = {}) {
    const g = pieces(), look = boneLook(), F = (M, q, lk = look) => put(items, c, P, M, { at: q.at, R: q.R, scale: J.s }, B, { look: lk, bias: o.bias || 0 });
    J.spine.forEach((q, i) => F(g.bones[i], q)); F(g.hip, J.hip); if (o.legs !== 0) for (const k of ['L', 'R']) { const lk = o.gild ? gildLook(o.gild) : look; F(g[k].leg, J['leg' + k], lk); F(g[k].shin, J['shin' + k], lk); }
  }
  // Its shadow: a soft pool under the hip and under each foot, smaller the higher they are.
  function under(c, P, J, y = 10.6, a = 0.42) { for (const [p, r] of [[J.hip.at, 150], [J.tipL, 60], [J.tipR, 60]]) { const h = p[1] - y; spill(c, P, [p[0], y, p[2]], r * (1 + h / 900), '#0a0818', a * clamp(1 - h / 700, 0.15, 1), 'source-over'); } }
  // The two bars: the same legs lying level on four posts. u is how far each has left its posts (0 standing gym kit).
  const post = sorted('post', () => join(block(70, 10, 46, mats.metal('#5a4a44')), move(block(12, 150, 12, mats.paint('#a8432f'), { bevel: 2 }), { at: [0, 10, 0] }), move(block(30, 12, 26, mats.metal('#8f989e')), { at: [0, 158, 0] })));
  const barPlace = (k, u = 0) => { const d = k === 'L' ? 1 : -1; return { at: [BARS[0] + d * 78, 186, BARS[2] - 168], R: turn(-PI / 2, 0, 0) }; };
  function bars(items, c, P, B, o = {}) {
    for (const k of ['L', 'R']) { const d = k === 'L' ? 1 : -1; for (const z of [-104, 104]) if (!o.down) put(items, c, P, post(), { at: [BARS[0] + d * 78, 0, BARS[2] + z] }, B); else put(items, c, P, post(), { at: [BARS[0] + d * (78 + 30 * o.down), 10 * o.down, BARS[2] + z * (1 + 0.3 * o.down)], turn: [o.down * PI / 2 * sign(z), 0.4 * d * o.down, 0] }, B); if (o.legs !== 0) barAt(items, c, P, B, k, barPlace(k), o.gild); }
  }
  function barAt(items, c, P, B, k, q, gild) { const g = pieces()[k], look = gild ? gildLook(gild) : boneLook(), knee = add(q.at, app(q.R, [0, -THIGH, 0]), BS), Rs = q.Rs || q.R; put(items, c, P, g.leg, { at: q.at, R: q.R, scale: BS }, B, { look }); put(items, c, P, g.shin, { at: knee, R: Rs, scale: BS }, B, { look }); }

  // ================= The Dark Press: iron, a furnace, five empty sockets and one claw. =================
  const iron = lazy(() => mats.metal('#3a3f4c', { metal: 0.35, rim: 0.4 })), ironD = lazy(() => mats.metal('#23262f', { metal: 0.3, rim: 0.3 })), rust = lazy(() => mats.metal('#a35932', { metal: 0.4 }));
  const hullMesh = sorted('hullMesh', () => join(
    lathe([[60, -40], [170, -20], [236, 40]], 18, ironD()), enamel(lathe([[236, 40], [262, 120], [262, 300], [236, 360]], 18, iron()), boiler), enamel(lathe([[236, 360], [180, 420], [96, 448], [92, 470]], 18, ironD()), boiler),
    ...[52, 200, 352].map(y => lathe([[266, y], [274, y + 4], [274, y + 20], [266, y + 24]], 18, rust())), ...Array.from({ length: LITE ? 10 : 18 }, (_, i) => { const a = i * tau / (LITE ? 10 : 18); return move(ball(8, rust(), 6, 3), { at: [cos(a) * 272, 212, sin(a) * 272] }); }),
    move(lathe([[52, 0], [46, 120], [62, 130], [62, 150], [40, 156]], 10, ironD()), { at: [70, 420, 60] }), move(lathe([[30, 0], [26, 80], [36, 88], [36, 98]], 8, ironD()), { at: [-80, 420, 70] })));
  // Five round windows across its front, one for each gem, and a door that is a grille of teeth.
  const sockAt = (q, i) => { const [x, y, z] = SOCK[i].at; return placeP(q, [x * 1.03, y, z * 1.03]); };
  const SOCK = five.map(i => { const a = (i - 2) * 0.42; return { a, at: [sin(a) * 262, 268 - abs(i - 2) * 6, -cos(a) * 262] }; });
  const frontMesh = sorted('frontMesh', () => join(...SOCK.map(({ a, at }) => move(join(enamel(lathe([[44, 0], [50, 4], [50, 16], [38, 20]], 12, rust()), trimFace), move(lathe([[0, 2], [38, 2]], 12, mats.plastic('#07080c')), { at: [0, 0, 0] })), { at: at.map((v, k) => k === 1 ? v : v * 0.985), turn: [-PI / 2, -a, 0] })),
    ...Array.from({ length: 7 }, (_, k) => { const a = (k - 3) * 0.17; return move(block(18, 108, 14, rust(), { bevel: 3 }), { at: [sin(a) * 270, 74, -cos(a) * 270], turn: [0, -a, 0] }); })));
  const shoe = lazy(() => lathe([[58, 0], [52, 22], [20, 34], [16, 44]], 10, rust())), fang = lazy(() => tube([[0, 0, 0], [54, -26, 0], [76, -84, 0], [50, -142, 0], [18, -168, 0]], u => 15 * (1 - u) + 4, 6, ironD())), clawHub = sorted('clawHub', () => lathe([[0, -22], [40, -14], [48, 10], [30, 34], [16, 60]], 12, rust()));
  const furnace = lazy(() => mats.glow('#ff7a2a'));
  // o: gems[i] 0 to 1 (how much of gem i sits in it), lid (the door open 0 to 1), step legs' feet, heat.
  function press(items, c, P, B, T, pl, o = {}) {
    const R = turn(...(pl.turn || [0, 0, 0])), s = pl.scale || 1, W = p => add(pl.at, app(R, p), s), q = { at: pl.at, R, scale: s }, front = dot(app(R, [0, 0, -1]), sub(P.pos, W([0, 260, -262]))) > 0;
    // Its body, and each leg in its own pieces, so a foot on the mat and the body over it can have things between them.
    const L = items, less1 = o.bias || 0; if (o.feet) five.slice(0, 4).forEach(i => { const a = PI / 4 + i * PI / 2, f = o.feet[i], h = W([cos(a) * 200, 60, sin(a) * 200]), kn = add(mid(h, f, 0.55), [cos(a) * 90 * s, 210 * s, sin(a) * 90 * s]); L.push({ d: depthKey(P, mid(h, kn, 0.5)) - less1, box: barBox(P, h, kn, 25 * s), draw: () => limb(c, P, h, kn, 24 * s, '#4a5060', '#181a22') }); L.push({ d: depthKey(P, mid(kn, f, 0.5)) - less1, box: barBox(P, kn, add(f, [0, 10 * s, 0]), 20 * s), draw: () => limb(c, P, kn, f, 19 * s, '#565c6c', '#1c1e28') }); put(L, c, P, shoe(), { at: f, scale: s }, B, { bias: less1 });
      L.push({ d: depthKey(P, kn) - 36 * s - less1, box: ballBox(P, kn, 34 * s), draw: () => { const k = P.proj(kn); if (k) { const r = 34 * s * P.f / k[2]; disc(c, k[0], k[1], r, '#6a4636'); disc(c, k[0] - r * 0.25, k[1] - r * 0.3, r * 0.45, '#a8765a'); } } }); });
      const gems1 = () => SOCK.forEach(({ a, at }, i) => { const g = o.gems?.[i] || 0, p = sockAt(q, i), face = dot(app(R, [sin(a), 0, -cos(a)]), norm(sub(P.pos, p))); if (g > 0 && face > 0) gem(c, P, i, p, 0.42 * s * g, T, { a: rise(face, 0, 0.2) }); });
      const me = depthKey(P, W([0, 200, 0])); L.push({ d: me - less1, box: boxOf(P, hullMesh(), q), draw: () => { if (!front) paintModel(c, P, frontMesh(), q, null, { beams: B }); paintModel(c, P, hullMesh(), q, null, { beams: B }); if (!front) { gems1(); return; }
        const h = o.heat ?? 1, m = P.proj(W([0, 122, -262])); if (m) lay(c, () => glow(c, m[0], m[1], 210 * s * P.f / m[2], '#ff6a1e', 0.5 * h)); const door = [-3.5, 3.5].flatMap(k => [k * 0.17]).map(a => [[sin(a) * 264, 76, -cos(a) * 264], [sin(a) * 264, 180, -cos(a) * 264]]), dq = [door[0][0], door[1][0], door[1][1], door[0][1]].map(p => P.proj(W(p))); if (dq.every(Boolean)) poly(c, dq, tint('#3a0c06', '#ff8a34', h));
        paintModel(c, P, frontMesh(), q, null, { beams: B }); gems1(); } });
    if (o.smoke) for (let k = 0; k < 7; k++) { const u = frac(T * 0.22 + k / 7), p = W([70 + 30 * sin(k * 3 + T), 570 + u * 330, 60]); items.push({ d: depthKey(P, p) - 60, draw: () => { const z = P.proj(p); if (z) billow(c, soot()[k % 3], z[0], z[1], (60 + 150 * u) * s * P.f / z[2], 0.55 * (1 - u) * o.smoke, k + T * 0.2); } }); }
    return W;
  }
  const soot = lazy(() => [0, 1, 2].map(i => puff(i, { hi: '#5a5668', mid: '#2c2a38', lo: '#101018', size: 128 })));
  const steam = lazy(() => [0, 1, 2].map(i => puff(i + 5, { hi: '#ffffff', mid: '#dfe8f2', lo: '#9fb4cc', size: 128 })));
  // A round bar between two points, shaded across its width.
  function limb(c, P, a, b, r, hi, lo) { const p = P.proj(a), q = P.proj(b); if (!p || !q) return; const w0 = r * P.f / p[2], w1 = r * P.f / q[2], d = [q[0] - p[0], q[1] - p[1]], l = hypot(...d) || 1, n = [-d[1] / l, d[0] / l], t = clamp((n[0] * -0.6 + n[1] * -0.8) * 1.6, -1, 1), k = 1, shade = v => tint(hi, lo, 0.5 - 0.5 * v); poly(c, [[p[0] + n[0] * w0, p[1] + n[1] * w0], [q[0] + n[0] * w1, q[1] + n[1] * w1], [q[0] - n[0] * w1, q[1] - n[1] * w1], [p[0] - n[0] * w0, p[1] - n[1] * w0]], fade(c, p[0] + n[0] * w0 * k, p[1] + n[1] * w0 * k, p[0] - n[0] * w0 * k, p[1] - n[1] * w0 * k, shade(t), tint(hi, lo, 0.52), shade(-t))); disc(c, p[0], p[1], w0, tint(hi, lo, 0.6)); disc(c, q[0], q[1], w1, tint(hi, lo, 0.6)); }
  // The claw on its chain, from the point top down to at; open 0 shut to 1 wide.
  function claw(items, c, P, B, T, top, at, open, s = 1, spin = 0) {
    const pl = (R, p) => ({ at: p, R, scale: s }), show = (M, q, m) => items.push({ d: depthKey(P, m), at: m, box: small(P, boxOf(P, M, q), m, 6 * s), draw: () => paintModel(c, P, M, q, null, { beams: B }) });
    if (at[1] + 60 * s < top[1]) { const m = add(at, [0, 80 * s, 0]); items.push({ d: depthKey(P, m), at: m, draw: () => { const n = max(4, floor(hypot(...sub(top, at)) / (34 * s))); for (let i = 0; i < n; i++) { const p = P.proj(mid(add(at, [0, 60 * s, 0]), top, i / n)), q = P.proj(mid(add(at, [0, 60 * s, 0]), top, (i + 0.78) / n)); if (p && q) line(c, [p, q], i % 2 ? '#6a7080' : '#343844', (i % 2 ? 7 : 15) * s * P.f / p[2]); } } }); }
    show(clawHub(), pl(turn(), at), add(at, [0, 20 * s, 0])); for (const k of [0, 1, 2, 3]) { const R0 = turn(0, spin + k * PI / 2, 0), R = mul(R0, turn(0, 0, 0.1 + 0.62 * open)), p = add(at, app(R0, [26, -6, 0]), s); show(fang(), pl(R, p), add(p, app(R, [62, -80, 0]), s)); }
  }
  // ================= Five lost civilisations. Each is about 100 units across from its middle and stands on y = 0. =================
  // The same models serve three times: grown out of a piece of kit, small on the mat, and huge round the hall at the end.
  const grown = (M, u) => u >= 0.999 ? M : { V: M.V.map(v => [v[0], v[1] * max(0.001, u), v[2]]), F: M.F, ky: max(0.001, u), a: rise(u, 0, 0.14) };
  const outward = (M, u, reach = 100) => u >= 0.999 ? M : { V: M.V.map(v => { const k = rise(u, 0.5 * hypot(v[0], v[2]) / reach, 0.5 + 0.5 * hypot(v[0], v[2]) / reach); return [v[0], v[1] * max(0.001, k), v[2]]; }), F: M.F };
  const band1 = (a, b, h, m, n = 40) => lathe([[a, 0], [a, h], [b, h], [b, 0]].reverse().map(q => q).reverse(), n, m, { hard: true });
  const flip1 = M => ({ V: M.V, F: M.F.map(f => ({ ...f, v: [...f.v].reverse(), n: f.n && f.n.map(x => -x), N: f.N && [...f.N].reverse().map(n => n.map(x => -x)) })) });
  const ringLand = (a, b, h, top, side, n = less(44, 24)) => join(enamel(lathe0([[b, 0], [b, h]], n, side), side === marble ? arcade : tidal), lathe0([[b, h], [a, h]], n, top), a > 0.5 ? lathe0([[a, h], [a, 0]], n, side) : null);
  const box1 = (w, h, d, m, at, ry = 0) => move(block0(w, h, d, m, { bevel: 0 }), { at, turn: [0, ry, 0] });
  const hut = (w, h, d, wall, roof, at, ry) => move(join(block0(w, h, d, wall, { bevel: 0 }), { V: [[-w * 0.58, h, -d * 0.58], [w * 0.58, h, -d * 0.58], [w * 0.58, h, d * 0.58], [-w * 0.58, h, d * 0.58], [-w * 0.3, h * 1.55, 0], [w * 0.3, h * 1.55, 0]], F: [[0, 1, 5, 4], [2, 3, 4, 5], [1, 2, 5], [3, 0, 4]].map(v => ({ v, m: roof })) }), { at, turn: [0, ry, 0] });
  // Normals for the plain faces written by hand above.
  const lit = M => { for (const f of M.F) if (!f.n && !f.N) { const [a, b, d] = f.v.map(i => M.V[i]); let n = norm(cross(sub(b, a), sub(d, a))); const ce = M.V.reduce((s, v) => add(s, v), [0, 0, 0]).map(x => x / M.V.length); if (dot(n, sub(a, ce)) < 0) { n = n.map(x => -x); f.v = [...f.v].reverse(); } f.n = n; } return M; };
  const roofed = (w, h, d, wall, roof, at, ry) => { const M = join(block0(w, h, d, wall, { bevel: 0, sides: LITE ? {} : allSides(wall, windows1) })), R = lit({ V: [[-w * 0.6, h, -d * 0.6], [w * 0.6, h, -d * 0.6], [w * 0.6, h, d * 0.6], [-w * 0.6, h, d * 0.6], [-w * 0.32, h * 1.6, 0], [w * 0.32, h * 1.6, 0]], F: [[0, 1, 5, 4], [2, 3, 4, 5], [1, 2, 5], [3, 0, 4]].map(v => ({ v, m: roof })) }); return move(join(M, R), { at, turn: [0, ry, 0] }); };

  // Detail painted on the faces of walls: windows and a door, picture writing, a stepped fret.
  const quadOn = (c, at, u0, v0, u1, v1, col) => poly(c, [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], col);
  const windows1 = (c, at, o) => { if (o.px < 9) return; const k = o.ink('#3a2c34'); quadOn(c, at, 0.4, 0, 0.62, 0.5, k); quadOn(c, at, 0.12, 0.42, 0.28, 0.74, k); quadOn(c, at, 0.74, 0.42, 0.9, 0.74, k); };
  const glyphs = (cols, nu, nv, seed = 0) => (c, at, o) => { if (o.px < 16) return; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u = (i + 0.5) / nu, v = (j + 0.5) / nv, a = 0.3 / nu, b = 0.32 / nv, k = floor(noise(i * 7 + j * 3 + seed) * 5), col = o.ink(cols[floor(noise(i + j * 5 + seed) * cols.length)]); if (k === 0) quadOn(c, at, u - a, v - b, u + a, v - b * 0.3, col); if (k < 2) quadOn(c, at, u - a * 0.3, v - b, u + a * 0.3, v + b, col); if (k === 2) poly(c, [at(u - a, v - b), at(u + a, v - b), at(u, v + b)], col); if (k === 3) { quadOn(c, at, u - a, v + b * 0.3, u + a, v + b, col); quadOn(c, at, u + a * 0.4, v - b, u + a, v + b, col); } if (k === 4) { quadOn(c, at, u - a, v - b, u - a * 0.4, v + b, col); quadOn(c, at, u, v - b * 0.4, u + a, v + b * 0.4, col); } } };
  const fret = col => (c, at, o) => { if (o.px < 24) return; const n = 9, k = o.ink(col); for (let i = 0; i < n; i++) { const u = (i + 0.2) / n, w = 0.6 / n; poly(c, [[u, 0.16], [u + w, 0.16], [u + w, 0.8], [u + w * 0.4, 0.8], [u + w * 0.4, 0.5], [u, 0.5]].map(q => at(...q)), k); } };
  const allSides = (m, d) => ({ front: { m, d }, back: { m, d }, left: { m, d }, right: { m, d } });

  // Surface work on the actual scenery. The worlds have different crafts: fired tile,
  // carved buds, lapis inlay, moonlit volcanic stone and folded, woven borders.
  function arcade(c, at, o) {
    band(c, at, 0, 0.26, '#3924497a');
    band(c, at, 0.85, 1, o.ink('#bf4122'));
    band(c, at, 0.73, 0.84, o.ink('#ffd359'));
    const dark = o.ink('#582039', 0.87);
    for (const x of [0.25, 0.75]) {
      poly(c, [[x - 0.15, 0.18], [x - 0.15, 0.55], [x, 0.68], [x + 0.15, 0.55], [x + 0.15, 0.18]].map(q => at(...q)), dark);
      quadOn(c, at, x - 0.09, 0.18, x + 0.09, 0.41, o.ink('#ffbd68'));
    }
  }
  function bud(c, at, o) {
    const a = at(0, 0), b = at(0.25, 1);
    band(c, at, 0, 1, fade(c, a[0], a[1], b[0], b[1], '#16372d96', '#55412f4a', '#ffc76a33', '#30192999'));
    band(c, at, 0.06, 0.13, o.ink('#ffdc73'));
    poly(c, [at(0.08, 0.2), at(0.17, 0.6), at(0.5, 0.97), at(0.82, 0.6), at(0.92, 0.2)], o.ink('#47362e', 0.8));
    poly(c, [at(0.27, 0.22), at(0.5, 0.81), at(0.73, 0.22)], o.ink('#e29f4e'));
    poly(c, [at(0.48, 0.22), at(0.5, 0.81), at(0.73, 0.22)], '#ffe991b5');
  }
  // The end passes behind the lens. Give each pair of paving stones a face so
  // the near clip never erases the inlay on the far end of the bridge.
  function walkway(m) {
    const M = block0(12, 3, 60, m, { bevel: 0, sides: { top: { m: null } } });
    const top = surface((u, v) => [12 * u - 6, 3, 60 * v - 30], 1, 6, m);
    return join(M, enamel(top, (c, at, o) => {
      for (const v of [0, 0.5]) {
        band(c, at, v, v + 0.052, '#52212190');
        band(c, at, v + 0.052, v + 0.08, '#ffe6b085');
        quadOn(c, at, 0.33 + v * 0.68, v, 0.339 + v * 0.68, v + 0.5, '#52212165');
      }
      for (const x of [0.055, 0.92]) quadOn(c, at, x, 0, x + 0.025, 1, o.ink('#78351c'));
    }));
  }
  function lapis(c, at, o) {
    band(c, at, 0.05, 0.95, o.ink('#102b69', 0.65));
    for (let j = 0; j < 7; j++) {
      const v = 0.1 + j * 0.125;
      band(c, at, v, v + 0.045, o.ink('#ffc24a'));
      band(c, at, v + 0.035, v + 0.053, o.ink('#ffeb9e'));
    }
  }
  function collar(c, at, o) {
    band(c, at, 0, 0.65, o.ink('#193882'));
    band(c, at, 0.06, 0.18, o.ink('#f69036')); band(c, at, 0.52, 0.67, o.ink('#ffc456'));
    for (let k = 0; k < 3; k++) quadOn(c, at, 0.06 + k / 3, 0.22, 0.26 + k / 3, 0.49, o.ink('#1ed0d1'));
  }
  function stone(c, at, o) {
    const a = at(0, 0), b = at(0, 1);
    band(c, at, 0, 1, fade(c, a[0], a[1], b[0], b[1], '#41101e80', '#f875300c', '#ffe0884d'));
    for (let k = 1; k < 14; k++) {
      const v = k / 14;
      band(c, at, v, v + 0.01, '#8a3c2373');
      band(c, at, v + 0.01, v + 0.018, '#fff1be73');
      if (o.px > 96) {
        const x = 0.72 * noise(k + 90);
        quadOn(c, at, x, v + 0.01, x + 0.16, v + 0.07, '#9a412026');
      }
    }
  }
  // Thin cap over the coursed masonry. The four lower faces are trapezoids
  // so the courses stay on the stone even as the pyramid grows.
  function pyramid() {
    const base = [[-40, 0, -40], [40, 0, -40], [40, 0, 40], [-40, 0, 40]], tip = [0, 54, 0];
    const V = [...base, ...base.map(p => mid(p, tip, 0.88)), tip], F = [];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      F.push({ v: [i, j, j + 4, i + 4], m: lime, d: stone }, { v: [i + 4, j + 4, 8], m: goldP });
    }
    return lit({ V, F });
  }
  function tidal(c, at, o) {
    band(c, at, 0.03, 0.97, '#05204569');
    band(c, at, 0.09, 0.15, '#94eeff9f');
    const q = [at(0, 0.75), at(0.5, 0.3), at(1, 0.75), at(1, 0.94), at(0.5, 0.49), at(0, 0.94)];
    poly(c, q, '#79fee1ad');
  }
  function mosaic(c, at, o) {
    band(c, at, 0.06, 0.94, o.ink('#b12d1e'));
    band(c, at, 0.16, 0.84, o.ink('#175056'));
    const n = 9, jade = o.ink('#61d8bf'), gold = o.ink('#ffbc57');
    for (let k = 0; k < n; k++) {
      const x = (k + 0.5) / n;
      poly(c, [at(x - 0.046, 0.5), at(x, 0.16), at(x + 0.046, 0.5), at(x, 0.84)], k % 2 ? jade : gold);
    }
  }
  // ---- 1. Atlantis: the coil opens into ring walls and round harbours. ----
  const marble = mats.matte('#f1e6d2', { spec: 0.2 }), coral = mats.paint('#d8553c'), coralD = mats.paint('#b23c34'), goldM = mats.metal('#f0b84a', { metal: 0.45 }), sandy = mats.matte('#d9b98c'), leafy = mats.matte('#3f8a5c');
  const atlantis = sorted('atlantis', () => {
    const parts = [ringLand(0, 20, 7, marble, marble), ringLand(29, 44, 5, marble, marble), ringLand(55, 71, 5, marble, marble), ringLand(84, 93, 9, coral, marble)], n1 = LITE ? 13 : 20, n2 = LITE ? 18 : 30;
    const spokes = a => abs(((a / (PI / 2)) % 1 + 1) % 1 - 0.5) > 0.42;
    for (let i = 0; i < n1; i++) { const a = (i + 0.5) * tau / n1; if (spokes(a)) continue; const r = 36.5; parts.push(roofed(7, 5 + 5 * noise(i), 6, marble, i % 3 ? coral : coralD, [r * cos(a), 5, r * sin(a)], -a + PI / 2)); }
    for (let i = 0; i < n2; i++) { const a = (i + 0.5) * tau / n2; if (spokes(a)) continue; const r = 60 + 6 * noise(i * 3); parts.push(roofed(8, 5 + 7 * noise(i + 40), 7, i % 4 ? marble : sandy, i % 3 ? coral : coralD, [r * cos(a), 5, r * sin(a)], -a + PI / 2)); }
    for (let i = 0; i < 12; i++) { const a = i * tau / 12 + tau / 24; parts.push(move(join(enamel(lathe0([[4.4, 0], [4.2, 16], [5.6, 17], [5.6, 20]], 8, marble), arcade), lathe0([[5.8, 20], [0, 28]], 8, coral)), { at: [88 * cos(a), 0, 88 * sin(a)] })); }
    for (let i = 0; i < 4; i++) { const a = i * PI / 2; parts.push(box1(72, 1.6, 7, marble, [54 * cos(a), 7, 54 * sin(a)], -a)); for (const s of sides) parts.push(box1(72, 2.4, 0.8, sandy, [54 * cos(a) - s * 3.2 * sin(a), 8.4, 54 * sin(a) + s * 3.2 * cos(a)], -a)); }
    parts.push(lathe0([[17, 7], [17, 9.5]], 20, marble), lathe0([[17, 9.5], [14.5, 9.5], [14.5, 12], [12.5, 12]], 20, marble), ...Array.from({ length: LITE ? 8 : 12 }, (_, i) => { const a = i * tau / (LITE ? 8 : 12); return move(lathe0([[1.2, 0], [1, 14]], 5, marble), { at: [10.6 * cos(a), 12, 10.6 * sin(a)] }); }), lathe0([[12.6, 26], [12.6, 28.6]], 20, marble), lathe0([[13.4, 28.6], [4, 34], [3, 38]], 20, coral), lathe0([[4.6, 38], [2, 40]], 8, goldM));
    return join(...parts);
  });
  const boat = sorted('boat', () => join(lit({ V: [[-1.6, 1.6, -4], [1.6, 1.6, -4], [2, 1.8, 2], [-2, 1.8, 2], [0, 2.8, -7], [0, 2.8, 5], [-0.8, 0, -3], [0.8, 0, -3], [0.8, 0, 2], [-0.8, 0, 2]], F: [[0, 1, 4], [3, 5, 2], [0, 4, 7, 6], [1, 2, 8, 7], [2, 5, 8], [5, 3, 9, 8], [3, 0, 6, 9], [0, 3, 2, 1]].map(v => ({ v, m: mats.paint('#7a4326') })) }), box1(0.4, 9, 0.4, mats.paint('#5a3018'), [0, 1.6, -0.5]), surface((u, v) => [(u - 0.5) * 6.4 * (0.7 + 0.3 * v), 3.4 + v * 6.4, -1 - 1.6 * sin(u * PI) * sin(v * PI)], 4, 3, mats.cloth('#e8352f', { two: true }))));
  const beacon = sorted('beacon', () => join(move(lathe0([[15, -2], [13, 4], [8, 9], [0, 10]], 8, basaltR), { at: [0, 0, 0] }), move(lathe0([[4.6, 0], [3.4, 24], [5, 25], [5, 27], [2.6, 28], [2.6, 32]], 10, marble), { at: [0, 8, 0] }), move(lathe0([[4.4, 0], [0, 6]], 10, coral), { at: [0, 40, 0] }))), basaltR = mats.matte('#a8705c');
  const BEACONS = [[-150, 60, 1.1], [172, 30, 1.2], [118, 150, 1.4], [-128, -96, 0.8], [150, -92, 0.7]], FLEET = Array.from({ length: LITE ? 6 : 11 }, (_, i) => [i * 2.4 + 0.5, 112 + 90 * noise(i * 3 + 1), i % 3 ? 1 : -1]);
  function sea1(items, c, P, B, T, u) { for (const [x, z, k] of BEACONS) { const g = rise(u, 0.4, 0.9) * k; put(items, c, P, beacon(), { at: [x, -30 * (1 - rise(u, 0.4, 0.9)), z], scale: g + 0.01 }, B); items.push({ d: depthKey(P, [x, 40, z]) - 6, draw: () => spot(c, P, [x, 41 * g, z], 20, '#ffd27a', 0.7 * g) }); } FLEET.forEach(([a0, r, d], i) => { const a = a0 + T * 0.03 * d, g = rise(u, 0.5 + 0.03 * i, 0.8 + 0.02 * i) * 1.9; if (g > 0.02) put(items, c, P, boat(), { at: [r * cos(a), 0.5 + 0.7 * sin(T * 1.7 + i), r * sin(a)], turn: [0.05 * sin(T * 1.3 + i), -a + (d > 0 ? PI : 0), 0.08 * sin(T * 1.5 + i)], scale: g }, B); }); }
  function world1(items, c, P, B, T, q, o = {}) {
    const u = o.u ?? 1, s = q.scale || 1, pl = { at: q.at, turn: [0, q.ry || 0, 0], scale: s }, W = p => placeP(pl, p);
    const M = outward(atlantis(), u), fleet = []; if (u > 0.7) for (const [r, sp, n] of [[49.5, 0.09, 2], [77.5, -0.06, 3]]) for (let i = 0; i < n; i++) { const a = i * tau / n + T * sp + (n === 3 ? 1.05 : 0), b1 = within(pl, [r * cos(a), 0.6 + 0.3 * sin(T * 2 + i), r * sin(a)], [0, -a + (sp > 0 ? PI : 0), 0.06 * sin(T * 1.6 + i)], 1.25 * rise(u, 0.7, 1)); if (s === 1) fleet.push([add(b1.at, [0, 3, 0]), () => paintModel(c, P, boat(), b1, null, { beams: B })]); else put(items, c, P, boat(), b1, B, { bias: 2 * s }); }
    if (fleet.length) among(items, c, P, M, pl, B, fleet); else put(items, c, P, M, pl, B);
    if (o.gem !== 0 && u > 0.5) items.push({ d: depthKey(P, W([0, 48, 0])) - 14 * s, draw: () => gem(c, P, 0, W([0, 50, 0]), 0.085 * s * rise(u, 0.5, 1) * (o.gem ?? 1), T) });
  }

  // ---- 2. Angkor: five clubs swell into five towers like lotus buds. ----
  const TOWER = [[0, 0.2], [0.1, 0.2], [0.105, 0.24], [0.27, 0.235], [0.28, 0.215], [0.42, 0.2], [0.43, 0.18], [0.56, 0.16], [0.57, 0.14], [0.69, 0.112], [0.7, 0.095], [0.81, 0.066], [0.82, 0.05], [0.91, 0.026], [1, 0.001]], CLUB1 = [[0, 0.09], [0.02, 0.12], [0.13, 0.157], [0.31, 0.14], [0.54, 0.083], [0.74, 0.045], [0.86, 0.041], [0.91, 0.074], [0.975, 0.066], [1, 0.001]];
  const along = (L, y) => { let i = 0; while (i < L.length - 2 && L[i + 1][0] < y) i++; return lerp(L[i][1], L[i + 1][1], clamp((y - L[i][0]) / (L[i + 1][0] - L[i][0]), 0, 1)); };
  const stoneA = '#d19450', stoneB = '#715135', towers = new Map();
  function tower5(u) {
    const k = Math.round(u * 24);
    if (towers.has(k)) return towers.get(k);
    const v = k / 24, m = TOWER.map(([y], i) => mats.matte(tint(y > 0.42 && y < 0.8 ? '#eef3ea' : '#1f9a66', i % 2 ? stoneA : stoneB, v), { spec: 0.3 * (1 - v) + 0.06 }));
    const courses = TOWER.slice(1).map((q, i) => {
      const p = TOWER[i], M = lathe0([[lerp(along(CLUB1, p[0]), p[1], v), p[0]], [lerp(along(CLUB1, q[0]), q[1], v), q[0]]], less(12, 8), m[i]);
      if (v > 0.5 && q[0] - p[0] > 0.02) enamel(M, (c, at, o) => { c.globalAlpha *= rise(v, 0.5, 1); bud(c, at, o); });
      return M;
    });
    towers.set(k, join(...courses));
    return towers.get(k);
  }
  const TOPS = [[0, 14, 0, 66], [-34, 9, -34, 50], [34, 9, -34, 50], [34, 9, 34, 50], [-34, 9, 34, 50]], WAVES = lazy(() => [mats.matte(stoneA), mats.matte(stoneB), mats.matte('#7f7258'), mats.matte('#c9a878')]);
  const angkor = sorted('angkor', () => { const [a, b, d, e] = WAVES(), P1 = [box1(116, 4, 116, b, [0, 0, 0]), box1(98, 5, 98, a, [0, 4, 0]), box1(40, 6, 40, b, [0, 9, 0])]; for (let i = 0; i < 4; i++) { const R = i * PI / 2, at = (x, y, z) => [x * cos(R) + z * sin(R), y, -x * sin(R) + z * cos(R)]; P1.push(move(block0(56, 8, 7, a, { bevel: 0, sides: allSides(a, glyphs(['#7f7258', '#8a7a5c'], 16, 2, i)) }), { at: at(0, 9, -36), turn: [0, R, 0] }), move(lit({ V: [[-29, 0, -4.6], [29, 0, -4.6], [29, 0, 4.6], [-29, 0, 4.6], [-29, 5, 0], [29, 5, 0]], F: [[0, 1, 5, 4], [2, 3, 4, 5], [1, 2, 5], [3, 0, 4]].map(v => ({ v, m: d })) }), { at: at(0, 17, -36), turn: [0, R, 0] })); for (let k = 0; k < (LITE ? 5 : 8); k++) P1.push(box1(3, 5.5, 0.6, mats.matte('#3a3428'), at(-24 + k * 48 / (LITE ? 4 : 7), 10, -39.8), R)); P1.push(box1(12, 12, 10, e, at(0, 9, -42), R), box1(16, 2, 26, e, at(0, 3, -70), R)); for (let k = 0; k < 4; k++) P1.push(box1(13, 2, 3, d, at(0, 1 + k * 2, -52 - (3 - k) * 3), R)); } P1.push(move(walkway(e), { at: [0, 0, -100] })); for (const s of sides) for (let k = 0; k < 5; k++) P1.push(move(lathe0([[1.4, 0], [1.6, 3], [0.8, 5], [0, 6]], 5, b), { at: [s * 7, 2, -80 - k * 10] })); return join(...P1); });
  const angkorAll = sorted('angkor and towers', () => join(angkor(), ...TOPS.map(([x, y, z, h]) => move(tower5(1), { at: [x, y, z], scale: h * 1.16 }))));
  const crowns = lazy(() => [0, 1, 2, 3].map(i => puff(i + 20, { hi: ['#a8dc6c', '#8fd07a', '#bfe07a', '#7cc880'][i], mid: ['#3f8f48', '#2f8450', '#4a8f40', '#2a7a52'][i], lo: '#12402c', from: [-0.6, -0.8], size: LITE ? 96 : 160, lobes: 60 })));
  const wood1 = (items, c, P, B, pl, n, r0, r1, u, seed, gap = () => false) => { for (let i = 0; i < n; i++) { const a = i * tau / n + noise(i + seed) * 0.3, r = lerp(r0, r1, noise(i * 7 + seed)), x = r * cos(a), z = r * sin(a); if (gap(x, z)) continue; const g = (0.9 + 0.6 * noise(i + seed * 2)) * rise(u, 0.3 + 0.3 * noise(i), 0.75 + 0.25 * noise(i)) * (pl.scale || 1), p = placeP(pl, [x, 0, z]); const near = rise(P.view(p)[2], 45 * (pl.scale || 1), 70 * (pl.scale || 1)); if (g < 0.02 || near < 0.01) continue;
    items.push({ d: depthKey(P, p), box: treeBox(P, p, g), draw: () => { const q = P.proj(p), t = P.proj(add(p, [0, 9 * g, 0])); if (!q || !t) return; const k = P.f / q[2] * g; if (q[0] < seen1.x0 - 20 * k || q[0] > seen1.x1 + 20 * k) return; const cr = crowns(), dim = B.haze ? clamp((q[2] - B.haze[3]) * B.haze[4], 0, 1) * B.haze[5] : 0; c.save(); c.globalAlpha *= near; line(c, [q, t], '#4a3524', 2.2 * k); if (dim > 0.02) c.globalAlpha *= 1 - 0.55 * dim; [[-5, 9, 9], [5.4, 10, 9.4], [0, 15, 10]].forEach(([dx, dy, w], j) => billow(c, cr[(i + j) % 4], q[0] + dx * k, q[1] - dy * k, w * 1.25 * k, 1, 0)); c.restore(); } }); } };
  // The jungle all round, thinning into the haze.
  function farWood(items, c, P, T, u, seed, n, col, gap = () => false) { for (let i = 0; i < n; i++) { const a = i * 2.39996 + seed, r = 116 + 620 * (i / n) ** 1.3, p = [r * cos(a), 0, r * sin(a)]; if (gap(...p)) continue; const v = P.view(p), near = rise(v[2], 72, 110); if (near < 0.01) continue; const far = clamp((r - 110) / 640, 0, 1), g = (1.5 + 1.6 * noise(i + seed)) * (1 + far) * rise(u, 0.4 + 0.3 * far, 0.8 + 0.2 * far); if (g < 0.05) continue; items.push({ d: v[2], box: far > 0.4 ? null : boxOf(P, null, { at: p }, [-9 * g, 0, -9 * g, 9 * g, 26 * g, 9 * g]), draw: () => { const q = P.screen(v), k = P.f / v[2] * g; if (q[0] < seen1.x0 - 22 * k || q[0] > seen1.x1 + 22 * k) return; const cr = crowns(); c.save(); c.globalAlpha *= (1 - 0.72 * far) * near; if (far < 0.25) line(c, [q, [q[0], q[1] - 10 * k]], '#3a2c20', 2.2 * k); for (const [dx, dy, w] of far > 0.45 ? [[0, 8, 14]] : [[-6, 9, 9.4], [6, 9, 9.8], [0, 15, 10.6]]) billow(c, cr[(i + (dx > 0 ? 1 : 0)) % 4], q[0] + dx * k, q[1] - dy * k, w * 1.2 * k, 1, 0); c.restore(); } }); } }
  // Fronds that hang into the picture from its edges, swaying a little: the near layer.
  function frond(c, x, y, len, a, T, col, seed) { const sw = 0.05 * sin(T * 0.7 + seed), pt = u => { const b = a + sw + 0.9 * u * (cos(a) > 0 ? 1 : -1); return [x + len * u * cos(lerp(a, b, u)), y + len * u * sin(lerp(a, b, u)) + 0.16 * len * u * u]; }; const L = Array.from({ length: 9 }, (_, i) => pt(i / 8)); line(c, L, deep(col, 0.35), len * 0.02); for (let i = 1; i < 17; i++) { const u = i / 17, p = pt(u), q = pt(u + 0.03), d = atan2(q[1] - p[1], q[0] - p[0]); for (const s of sides) { const l = len * 0.3 * sin(u * PI * 0.86 + 0.3), b = d + s * (0.95 - 0.3 * u), e = [p[0] + l * cos(b), p[1] + l * sin(b) + 0.1 * l], n = [-sin(b) * l * 0.1, cos(b) * l * 0.1], m = mid2(p, e, 0.45); poly(c, [p, [m[0] + n[0], m[1] + n[1]], e, [m[0] - n[0], m[1] - n[1]]], s > 0 ? col : deep(col, 0.2)); } } }
  const framed = (c, X, Y, T, col, a, side = 0) => { if (a <= 0) return; const o = (1 - a) * 260; for (const [x, y, l, r, s] of [[-X - 20, -Y - 10, 420, 0.55, 1], [-X - 30, -Y + 160, 330, 0.25, 2], [X + 20, -Y - 10, 440, PI - 0.6, 3], [X + 30, -Y + 190, 320, PI - 0.2, 4]]) { if (side && sign(x) !== side) continue; frond(c, x + sign(x) * o, y - o * 0.5, l, r, T, col, s); } };
  function world2(items, c, P, B, T, q, o = {}) {
    const u = o.u ?? 1, s = q.scale || 1, pl = { at: q.at, turn: [0, q.ry || 0, 0], scale: s }, W = p => placeP(pl, p), base = rise(u, 0.15, 0.7);
    if (u >= 0.999) put(items, c, P, angkorAll(), pl, B, { bias: -30 * s, hull: [90, 62, 26] }); else { if (base > 0) put(items, c, P, grown(angkor(), base), pl, B, { bias: -30 * s }); TOPS.forEach(([x, y, z, h], i) => put(items, c, P, tower5(rise(u, 0.05 + 0.05 * i, 0.55 + 0.05 * i)), within(pl, [lerp(x * 1.17, x, u), y * base, lerp(z * 1.17, z, u)], null, lerp(78, h * 1.16, u)), B, { from: W([x, y + 20, z]) })); }
    if (o.trees !== 0 && u > 0.3) wood1(items, c, P, B, pl, LITE ? 16 : 30, 76, 104, u, 5, (x, z) => min(abs(x), abs(z)) < 17);
    if (o.lamps) for (let i = 0; i < 5; i++) if (o.lamps[i] > 0) { const [x, y, z, h] = TOPS[i]; items.push({ d: depthKey(P, W([x, y + h * 0.6, z])) - 14 * s, draw: () => lay(c, () => { for (const f of [0.3, 0.55, 0.8, 1]) spot(c, P, W([x, y + h * 1.16 * f, z - 6 * (1 - f)]), 15 * (1.15 - f * 0.6) * s, GEM[1], 0.5 * o.lamps[i]); }) }); }
    if (o.gem !== 0 && u > 0.6) items.push({ d: depthKey(P, W([0, 84, 0])) - 10 * s, draw: () => gem(c, P, 1, o.gemAt ? W(o.gemAt) : W([0, 100, 0]), 0.12 * s * rise(u, 0.6, 1) * (o.gem ?? 1), T) });
  }

  // ---- 3. Egypt: the hoop rolls down four stone arms and is let go as the sun. ----
  const lime = mats.matte('#e2c48c'), limeD = mats.matte('#c39c62'), blueP = mats.paint('#2c5fc8'), goldP = mats.paint('#e8b03c'), HOOP = 11;
  function headcloth(s) {
    const M = plate0([[0, 0], [7, 0], [9, 14], [2, 19], [0, 19]].map(([x, y]) => [s * x, y]), 7, blueP, { bevel: 0.8 });
    // plate normalises winding. Start each half of the cloth at the bottom,
    // reversing the design as well as the face on the mirror side.
    const f = M.F.find(q => q.tag === 'front');
    const flipped = M.V[f.v[0]][1] > M.V[f.v[4]][1];
    const [a, b, d, e, j] = flipped ? [...f.v].reverse() : f.v;
    M.F.push({ ...f, v: flipped ? [j, e, d] : [d, e, j], m: goldP });
    f.v = flipped ? [b, a, j, d] : [a, b, d, j]; f.d = lapis;
    return M;
  }
  const giant = sorted('giant', () => join(move(block0(26, 24, 24, limeD, { bevel: 0, sides: allSides(limeD, glyphs(['#8a5a34', '#2c5fc8'], 5, 4, 3)) }), { at: [0, 0, 6] }), move(block0(22, 30, 6, limeD, { bevel: 0, sides: { ...allSides(limeD, glyphs(['#8a5a34'], 4, 6)), front: { m: limeD } } }), { at: [0, 24, 16] }), ...sides.flatMap(s => [move(block0(8.6, 7.6, 11.6, lime, { bevel: 1 }), { at: [s * 6, 21, -11.9] }), move(block0(7.8, 24, 8, lime, { bevel: 1, sides: allSides(lime, collar) }), { at: [s * 6, 0, -14] }), move(block0(8.4, 3.6, 13, lime, { bevel: 0.8 }), { at: [s * 6, 0, -18] })]), move(block0(19, 5, 13, goldP, { bevel: 0.8 }), { at: [0, 28, -4] }), move(loft1([[0, 9, 6], [10, 9.4, 6.4], [20, 13, 7], [24, 12.6, 6]]), { at: [0, 31, 6] }), move(block0(21, 4, 12.5, blueP, { bevel: 1, sides: allSides(blueP, collar) }), { at: [0, 52, 6] }), move(block0(8, 6, 8, lime, { bevel: 1 }), { at: [0, 55, 5] }),
    move(loft1([[0, 6, 6], [6, 7.4, 7.4], [13, 7.4, 7.6], [17, 5.4, 6]]), { at: [0, 58, 3.6] }), ...sides.map(s => move(headcloth(s), { at: [s * 5.4, 57, 1] })), move(block0(16, 3, 13, goldP, { bevel: 0.6 }), { at: [0, 72, 4] }), move(loft1([[0, 8, 6.6], [4, 7, 6], [7, 3, 3]]), { at: [0, 74, 4.6] }), ...sides.map(s => move(ball0(1, mats.plastic('#2a1a10'), 7, 4), { at: [s * 3, 67.6, -3.6], scale: [1.5, 0.7, 0.5] })), move(block0(1.8, 4.6, 2.4, limeD, { bevel: 0.5 }), { at: [0, 63, -4.4] }), move(block0(4.4, 0.8, 1, limeD, { bevel: 0.2 }), { at: [0, 61, -3.8] }), move(block0(2.6, 8, 2.6, goldP, { bevel: 0.6 }), { at: [0, 51, -3.2] })));
  function loft1(L) { return model.loft(L.map(([y, rx, rz]) => ({ y, rx, rz, x: 0, z: 0, e: 3 }))).mesh(less(12, 8), L.length, lime, { caps: true }); }
  const arm1 = sorted('arm1', () => join(move(block0(33, 7, 7.4, lime, { bevel: 1.2 }), { at: [16.5, -3.5, 0] }), move(block0(4, 7.8, 8.2, goldP, { bevel: 0.6, sides: allSides(goldP, collar) }), { at: [24, -3.9, 0] }), move(block0(9, 4, 8, lime, { bevel: 1 }), { at: [36, -2, 0] })));
  const pylon = sorted('pylon', () => join(...sides.map(s => move(lit({ V: [[-19, 0, -7], [19, 0, -7], [19, 0, 7], [-19, 0, 7], [-15, 44, -5], [15, 44, -5], [15, 44, 5], [-15, 44, 5]], F: [[0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [3, 0, 4, 7], [4, 5, 6, 7]].map(v => ({ v, m: lime })) }), { at: [s * 29, 0, 0] })), ...sides.map(s => box1(33, 3, 12.6, limeD, [s * 29, 44, 0])), box1(22, 7, 9, limeD, [0, 28, 0]), ...sides.flatMap(s => [box1(1.4, 58, 1.4, mats.paint('#8a4f2c'), [s * 20, 0, -9]), move(surface((u, v) => [u * 9, v * 6 - u * 2, 1.4 * sin(u * 4)], 4, 1, mats.cloth(s > 0 ? '#e23c3c' : '#2c5fc8', { two: true })), { at: [s * 20, 51, -9] })]), ...sides.map(s => move(block0(30, 32, 1, lime, { bevel: 0, sides: { front: { m: lime, d: glyphs(['#2c5fc8', '#c8432f', '#8a5a34', '#e8b03c'], 5, 6, s) } } }), { at: [s * 29, 5, -6.6], turn: [0.05, 0, 0] }))));
  const pyr = lazy(pyramid);
  const palm = lazy(() => join(tube0([[0, 0, 0], [1, 8, 0], [2.4, 16, 0]], u => 1.1 - 0.4 * u, 5, mats.matte('#8a5a34')), ...Array.from({ length: 7 }, (_, i) => { const a = i * tau / 7; return move(surface((u, v) => [u * 11, 3.4 * sin(u * 2.4) - 5 * u * u, (v - 0.5) * 3.4 * sin(u * PI * 0.9 + 0.3)], 3, 1, mats.matte('#3f8f4c', { two: true })), { at: [2.4, 16, 0], turn: [0, a, 0] }); })));
  const SEATS = [[-39, 4], [39, 4]], SHO = 52; // two giants side by side, their shoulders at this height
  // Where the hoop is: u 0 to 1 along the four arms, from the far left hand to the far right one; up its axis is north.
  const armTip = lift => [39 * cos(lift), 39 * sin(lift)];
  const obelisk = sorted('obelisk', () => join(box1(9, 3, 9, limeD, [0, 0, 0]), ...[0, 1, 2, 3].map(k => move(block0(5.4 - k * 0.7, 15, 5.4 - k * 0.7, lime, { bevel: 0, sides: allSides(lime, glyphs(['#8a5a34', '#2c5fc8', '#c8432f'], 1, 5, k)) }), { at: [0, 3 + k * 15, 0] })), move(lathe0([[2.4, 0], [0, 5]], 4, goldP), { at: [0, 63, 0], turn: [0, PI / 4, 0] })));
  const ram = sorted('ram', () => join(box1(8, 4, 20, limeD, [0, 0, 0]), move(block0(6, 6, 14, lime, { bevel: 1.4 }), { at: [0, 4, 2] }), ...sides.map(s => move(block0(2, 2.6, 8, lime, { bevel: 0.6 }), { at: [s * 2, 4, -6.4] })), move(block0(5.4, 7, 5, lime, { bevel: 1 }), { at: [0, 8, -4.6] }), ...sides.map(s => move(block0(1.8, 7, 4.4, blueP, { bevel: 0.4 }), { at: [s * 3.2, 7.4, -3.8] })), move(block0(6.4, 1.4, 5.4, goldP, { bevel: 0.3 }), { at: [0, 14, -4.6] })));
  const mudHut = sorted('mudHut', () => join(block0(16, 9, 12, limeD, { bevel: 0.6, sides: allSides(limeD, windows1) }), box1(17, 1.4, 13, lime, [0, 9, 0]), move(block0(9, 6, 8, lime, { bevel: 0.6, sides: allSides(lime, windows1) }), { at: [3, 10, 1] })));
  function land3(items, c, P, B, T, u) { for (const s of sides) { put(items, c, P, grown(obelisk(), rise(u, 0.1, 0.7)), { at: [s * 15, 0, -6], scale: 0.86 }, B); for (let k = 0; k < 5; k++) put(items, c, P, grown(ram(), rise(u, 0.3 + 0.06 * k, 0.8)), { at: [s * 15, 0, -34 - k * 25], turn: [0, -s * PI / 2, 0] }, B); }
    [[-118, 60, 0.4], [-138, 34, 0.1], [-100, 84, 0.9], [122, 66, -0.4], [146, 40, 0.2], [108, 96, 0.7], [-160, 78, 0.5], [170, 90, 0]].forEach(([x, z, r], i) => put(items, c, P, grown(mudHut(), rise(u, 0.4, 0.9)), { at: [x, 0, z], turn: [0, r, 0], scale: 1.1 }, B)); for (const [x, z, k] of [[-190, 260, 2.4], [240, 330, 3], [40, 420, 2.6]]) put(items, c, P, grown(pyr(), rise(u, 0.1, 0.7)), { at: [x, 0, z], turn: [0, 0.5, 0], scale: k }, B, { hull: [54, 40, 0.1] });
    for (let i = 0; i < (LITE ? 9 : 16); i++) { const a = i * 2.4, r = 92 + 70 * noise(i); let r1 = r; for (const [px, pz, k] of [[-86, 96, 0.92], [74, 120, 1.2]]) while (max(abs(r1 * cos(a) - px), abs(r1 * sin(a) - pz)) < 50 * k + 16) r1 += 4; if (abs(r * cos(a)) < 34 && sin(a) < 0) continue; put(items, c, P, palm(), { at: [r1 * cos(a), 0, r1 * sin(a)], turn: [0, i, 0], scale: (1 + 0.5 * noise(i + 2)) * rise(u, 0.5, 1) + 0.01 }, B); } }
  function world3(items, c, P, B, T, q, o = {}) {
    const u = o.u ?? 1, s = q.scale || 1, pl = { at: q.at, turn: [0, q.ry || 0, 0], scale: s }, W = p => placeP(pl, p), g1 = rise(u, 0.1, 0.8), L = o.lifts || [0, 0, 0, 0];
    put(items, c, P, grown(pylon(), rise(u, 0, 0.6)), within(pl, [0, 0, 44], null), B); for (const [x, z, k] of [[-86, 96, 0.92], [74, 120, 1.2]]) if (o.far !== 0) put(items, c, P, grown(pyr(), g1), within(pl, [x, 0, z], [0, 0.4, 0], k), B, { hull: [54, 40, 0.1] }); for (const [x, z] of palms3) put(items, c, P, palm(), within(pl, [x, 0, z], [0, x, 0], (0.8 + 0.4 * noise(x)) * rise(u, 0.5, 1)), B);
    SEATS.forEach(([x, z], k) => { let n0 = items.length; put(items, c, P, grown(giant(), g1), within(pl, [x, 0, z]), B); const body = items[n0]; if (g1 > 0.3) for (const d of [0, 1]) { const lift = L[k * 2 + d] + (1 - g1) * -1.2; n0 = items.length; put(items, c, P, arm1(), within(pl, [x + (d ? 11 : -11), SHO * g1, z + 5 + (k === d ? 0 : k ? -4.3 : 4.3)], d ? [0, 0, lift] : [0, PI, lift], 1), B, { alpha: rise(g1, 0.3, 0.45), from: W([x + (d ? 26 : -26), SHO * g1, z]) }); if (body && items[n0]) { const S = W([x + (d ? 12 : -12), SHO * g1, z]), o1 = sub(W([x + (d ? 13 : -13), SHO * g1, z]), S); items[n0].pair = [body, dot(sub(P.pos, S), o1) > 0 ? 1 : -1]; } } });
    if (o.hoop !== 0) { const h = o.hoopAt || [0, 112, 20], r = (o.hoopS ?? 1.4) * HOOP; const over1 = o.onArms ? max(...SEATS.map(([x, z]) => depthKey(P, W([x, 0, z])))) + 1 : 0; items.push({ d: over1 || depthKey(P, W(h)) - 6 * s, draw: () => { if (o.sun) lay(c, () => { spot(c, P, W(h), r * 5 * s, '#ffd890', 0.55 * o.sun); }); paintModel(c, P, hoopMesh(), { at: W(h), R: mul(turn(0, q.ry || 0, 0), turn(0, 0, o.hoopTurn || 0)), scale: r * s / 92 }, null, { beams: B }); if (o.gem !== 0) gem(c, P, 2, W(h), r * s / 150 * (o.gem ?? 1), T); } }); }
  }

  // ---- 4. Mu: five stone heads who play header with the moon. ----
  const basalt = mats.matte('#668b9f'), basaltD = mats.matte('#35425e'), topk = mats.matte('#bf5944'), grassM = mats.matte('#3f8f68'), grassD = mats.matte('#2c6c58');
  const HEADS = [[-52, 8, 10, 0.5, 1], [-28, 11.6, -24, 0.24, 1.12], [2, 12.4, 14, 0, 1.4], [32, 11.6, -26, -0.24, 1.1], [54, 8, 12, -0.5, 1.02]];
  const headMesh = sorted('headMesh', () => { const F = model.loft([[0, 10, 9, 0, 3], [12, 9.4, 9.4, 0, 3], [20, 9.8, 9.6, -0.4, 3], [27, 9.4, 8.6, -0.2, 3], [30, 10.4, 9.8, -1.2, 3], [38, 10, 9, 0, 3], [41, 8, 7, 0.6, 3]].map(([y, rx, rz, z, e]) => ({ y, rx, rz, x: 0, z, e }))).mesh(less(14, 10), less(12, 8), basalt, { caps: true });
    return join(F, move(block0(20, 4, 5, basalt, { bevel: 1.2, sides: { front: { d: tidal } } }), { at: [0, 28.4, -9.4] }), move(lit({ V: [[-1.6, 12, 0], [1.6, 12, 0], [2.8, 0, -4], [-2.8, 0, -4], [0, 13, 3], [3.4, 0, 3], [-3.4, 0, 3]], F: [[0, 1, 2, 3], [1, 4, 5, 2], [4, 0, 3, 6], [3, 2, 5, 6]].map(v => ({ v, m: basalt })) }), { at: [0, 16.6, -10] }), move(block0(9, 1.6, 2.6, basaltD, { bevel: 0.5 }), { at: [0, 11, -9.6] }), move(block0(7, 1.4, 2.6, basaltD, { bevel: 0.5 }), { at: [0, 8.8, -9.4] }), ...sides.map(s => move(block0(5.4, 2.6, 1, mats.paint('#71c9d6', { emit: 0.36 }), { bevel: 0 }), { at: [s * 4.8, 24.6, -9.8] })), ...sides.map(s => move(block0(2, 12, 5, basalt, { bevel: 0.6 }), { at: [s * 10.4, 15, 1] })), move(enamel(lathe0([[7.4, 0], [8.4, 2], [8, 8], [5, 10], [0, 10.4]], 12, topk), tidal), { at: [0, 40, 0.4] })); });
  // A head on its way up shows only what is above the ground; mid2v is the middle of a mesh.
  // Its corners below that height slide up the edge they stand under, so the outline is the true cut at every height.
  const OVER = new WeakMap(), overOf = M => { let a = OVER.get(M); if (!a) { a = new Int32Array(M.V.length).fill(-1); for (const { v } of M.F) for (let i = 0; i < v.length; i++) for (const j of [v[(i + 1) % v.length], v[(i + v.length - 1) % v.length]]) { const p = v[i]; if (M.V[j][1] > M.V[p][1] + 0.05 && (a[p] < 0 || (M.V[j][1] - M.V[p][1]) / hypot(...sub(M.V[j], M.V[p])) > (M.V[a[p]][1] - M.V[p][1]) / hypot(...sub(M.V[a[p]], M.V[p])))) a[p] = j; } OVER.set(M, a); } return a; };
  const sunk = (M, y) => { const up1 = overOf(M); return { low: y, V: M.V.map((v, i) => { if (v[1] >= y) return v; let k = i; while (up1[k] >= 0 && M.V[up1[k]][1] < y) k = up1[k]; const a = M.V[k], b = up1[k] >= 0 ? M.V[up1[k]] : null; return b ? mid(a, b, (y - a[1]) / (b[1] - a[1])) : [a[0], y, a[2]]; }), F: M.F, name: M.name }; }, mid2v = M => { const b = edgeOf(M); return [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2]; };
  const isle1 = lazy(() => [land4(), ...Array.from({ length: LITE ? 8 : 16 }, (_, i) => { const a = i * 2.4, r = 64 + 10 * noise(i); return move(block0(5 + 4 * noise(i), 3 + 5 * noise(i + 3), 5, basaltD, { bevel: 0.8 }), { at: [r * cos(a), 5, r * sin(a)], turn: [0, i, 0] }); })]);
  // The island with the five slabs the heads stand on.
  const land4 = sorted('land4', () => join(ringLand(0, 84, 3, sandy, sandy, less(28, 18)), move(ringLand(0, 72, 3, grassM, grassD, less(24, 16)), { at: [0, 3, 0] }), move(ringLand(0, 44, 4, grassM, basaltD, less(20, 14)), { at: [0, 6, 6] }), ...HEADS.map(([x, y, z, ry, k]) => box1(30 * k, 4, 30 * k, basaltD, [x, y - 4, z], ry))));
  const stacks = lazy(() => [[-118, 40, 30], [128, 66, 40], [96, -84, 18], [-104, -60, 16], [10, 130, 46]].map(([x, z, h], i) => ({ at: [x, 0, z], M: solid(lathe0([[13, 0], [11, h * 0.5], [12, h * 0.7], [8, h], [0, h + 1]], 7, i % 2 ? basalt : basaltD), 'stack') })));
  const canoe = sorted('canoe', () => join(tube0([[-0.4, 2.6, -9], [0, 0.8, -5], [0, 0.4, 0], [0, 0.8, 5], [0.4, 2.6, 9]], u => 0.5 + 1.9 * sin(u * PI), 7, mats.paint('#7a3f28')), box1(0.4, 7, 0.4, mats.paint('#5a3018'), [0, 1, 3]), move(ball0(1.4, mats.glow('#ffb45c'), 7, 5), { at: [0, 8.4, 3] }))), reed = sorted('reed', () => join(lathe0([[7, 0], [7, 6]], 9, mats.matte('#8a6a44')), lathe0([[8.8, 5.6], [5, 11], [0, 15]], 9, mats.matte('#c8a45c')), box1(3, 4.6, 0.8, mats.matte('#2a1c14'), [0, 0, -6.8]))), torch1 = lazy(() => lathe0([[0.7, 0], [0.7, 9], [1.7, 10], [1.7, 11.4]], 6, mats.paint('#5a3018')));
  const TORCH = [[-40, 9, -46], [42, 9, -46], [-68, 6, 20], [68, 6, 22], [0, 9, -56], [-16, 13, 34], [24, 13, 36]];
  function sea4(items, c, P, B, T, u) { const G = items.find(q => q.guests)?.guests || []; for (let i = 0; i < 7; i++) { const a = i * 2.4 + 0.3 + T * 0.02, r = 104 + 60 * noise(i), g = 1.5 * rise(u, 0.5, 1); if (g < 0.05) continue; const p = [r * cos(a), 0.6 + 0.5 * sin(T * 1.6 + i), r * sin(a)]; put(items, c, P, canoe(), { at: p, turn: [0.04 * sin(T + i), -a, 0.05 * sin(T * 1.4 + i)], scale: g }, B); items.push({ d: depthKey(P, p) - 8, draw: () => { const h = add(p, app(turn(0, -a, 0), [0, 8.4, 3]), g); spot(c, P, h, 20, '#ffab54', 0.7 * min(1, g / 1.5)); const q = P.proj([h[0], 0, h[2]]); if (q) { const w = 3 * P.f / q[2]; lay(c, () => { for (let k = 0; k < 5; k++) { c.fillStyle = rgba('#ffb868', 0.34 - 0.05 * k); c.fillRect(q[0] - w * (1 - k * 0.12) + sin(T * 2 + k * 2) * w * 0.3, q[1] + k * w * 0.8, 2 * w * (1 - k * 0.12), w * 0.3); } }); } } }); }
    for (const [x, z, r] of [[-50, 44, 0.9], [-66, 30, 1], [54, 42, 0.95], [-6, 56, 0.8]]) onto(G, [x, 9.5 - 18 * (1 - rise(u, 0, 0.5)), z], L => put(L, c, P, reed(), { at: [x, 5.5 - 18 * (1 - rise(u, 0, 0.5)), z], turn: [0, x > 0 ? 0.6 : -0.6, 0], scale: r * rise(u, 0.4, 0.9) + 0.01 }, B)); for (const [i, p] of TORCH.entries()) { const g = rise(u, 0.5, 0.9); if (g < 0.01) continue; onto(G, add(p, [0, 1.5, 0]), L => L.push({ box: barBox(P, p, add(p, [0, 17 * g, 0]), 1.8 * g), draw: () => { paintModel(c, P, torch1(), { at: p, scale: g }, null, { beams: B }); const q = P.proj(add(p, [0, 12.6 * g, 0])); if (!q) return; const k = P.f / q[2] * g, w = 1.6 + 0.3 * sin(T * 5 + i); lay(c, () => glow(c, q[0], q[1], 17 * k, '#ff9a3c', 0.62)); poly(c, [[-w, 1], [0, -5.4 - 0.7 * sin(T * 4 + i * 2)], [w, 1], [0, 2.4]].map(([x, y]) => [q[0] + x * k, q[1] + y * k]), '#ffd070'); } })); }
    for (const [x, z, k, r] of [[-170, 150, 1.7, -0.5], [190, 190, 2.2, 0.5], [60, 260, 2.4, 0.1], [-60, 300, 2, -0.1]]) put(items, c, P, sunk(headMesh(), (10 + 60 * (1 - rise(u, 0.2, 0.8))) / k), { at: [x, -10 - 60 * (1 - rise(u, 0.2, 0.8)), z], turn: [0.1, r, 0], scale: k }, B); }
  // o: hop[i] how far head i jumps, tilt[i] its nod back, tide the water's height, moon where the ball is, moonS its size.
  function world4(items, c, P, B, T, q, o = {}) {
    const u = o.u ?? 1, s = q.scale || 1, pl = { at: q.at, turn: [0, q.ry || 0, 0], scale: s }, W = p => placeP(pl, p), y1 = -18 * (1 - rise(u, 0, 0.5));
    const [land, ...rocks] = isle1(), G = []; among(items, c, P, land, within(pl, [0, y1, 0]), B, G, { room: [-84, 0, -84, 84, 120, 84] }); for (const M of rocks) onto(G, W(add(M.mid ||= mid2v(M), [0, y1, 0])), L => put(L, c, P, M, within(pl, [0, y1, 0]), B)); if (o.far !== 0) for (const k of stacks()) put(items, c, P, grown(k.M, rise(u, 0.2, 0.7)), within(pl, k.at), B);
    HEADS.forEach(([x, y, z, ry, k], i) => { const g = rise(u, 0.25 + 0.08 * i, 0.6 + 0.08 * i), hop = o.hop?.[i] || 0; if (g > 0) onto(G, W([x, y + y1 + 1 + max(0, hop), z]), L => put(L, c, P, g < 1 || hop < 0 ? sunk(headMesh(), 52 * (1 - g) - min(0, hop) / k) : headMesh(), within(pl, [x, y - 52 * k * (1 - g) + hop, z], [0.12 + (o.tilt?.[i] || 0), ry, o.lean?.[i] || 0], k), B)); });
    for (const [x, z] of [[-70, -14], [66, -20], [-20, 52], [44, 48]]) onto(G, W([x, 7 + y1, z]), L => put(L, c, P, palm(), within(pl, [x, 5 + y1, z], [0, x, 0], 1.1 * rise(u, 0.5, 1)), B));
    if (o.moon !== null) { const m = o.moon || [2, 92, 14]; const r = (o.moonS ?? 13) * s; items.push({ d: depthKey(P, W(m)) + 400 * s, draw: () => { const q = P.proj(W(m)); if (q) lay(c, () => glow(c, q[0], q[1], r * P.f / q[2] * 4.4, '#bfe8ff', 0.42 * u)); } }); const ball = { d: depthKey(P, W(m)) - 8 * s, box: ballBox(P, W(m), r * 0.9), draw: () => moonBall(c, P, W(m), r, T, u) }; if (hypot(m[0], m[2]) < 80 && m[1] < 112) G.push([add(W(m), norm(sub(P.pos, W(m))), 9 * s), ball.draw]); else items.push(ball); }
  }
  // The ball: gym plastic at first, then an opal lit from inside, its colours sliding about under the skin.
  function moonBall(c, P, at, r, T, u) { const q = P.proj(at); if (!q) return; const R = r * P.f / q[2]; c.save(); c.beginPath(); c.arc(q[0], q[1], R, 0, tau); c.clip(); c.fillStyle = fade(c, q[0] - R * 0.5, q[1] - R * 0.8, q[0] + R * 0.5, q[1] + R, '#fffaf0', '#ffe3b8', tint('#c98a4a', '#a8b8dc', u)); c.fillRect(q[0] - R, q[1] - R, 2 * R, 2 * R); if (u > 0.05) for (let i = 0; i < 9; i++) { const a = i * 2.4 + T * 0.24, d = R * (0.2 + 0.62 * noise(i)); glow(c, q[0] + d * cos(a), q[1] + d * sin(a * 1.13), R * (0.42 + 0.3 * noise(i + 5)), ['#ff8ab8', '#68e6d0', '#ffd45c', '#8a9cff', '#9cf08a'][i % 5], 0.62 * u); } glow(c, q[0] - R * 0.36, q[1] - R * 0.42, R * 0.5, white, 0.9); c.restore(); c.strokeStyle = rgba(white, 0.4); c.lineWidth = max(0.6, R * 0.03); c.beginPath(); c.arc(q[0], q[1], R * 0.985, 0, tau); c.stroke(); }

  // ---- 5. The Maya pyramid: the ribbon is the serpent that comes down its stairs, and this one goes up. ----
  const chalk1 = mats.matte('#f3c89c'), chalkD = mats.matte('#9a544e'), redP = mats.paint('#c8432f'), STEP = 8, SH = 7.4;
  const tikal = sorted('tikal', () => { const L = []; for (let i = 0; i < STEP; i++) { const w = 104 - i * 11.4; L.push(move(block0(w, SH, w, i % 2 ? chalkD : chalk1, { bevel: 0, sides: allSides(i % 2 ? chalkD : chalk1, i % 2 ? mosaic : fret('#c8432f')) }), { at: [0, i * SH, 0] }), box1(w + 1.6, 1.2, w + 1.6, chalkD, [0, i * SH + SH - 1.2, 0])); } const H = STEP * SH; for (let k = 0; k < 4; k++) { const R = k * PI / 2, at = (x, y, z) => [x * cos(R) + z * sin(R), y, -x * sin(R) + z * cos(R)], n = LITE ? 8 : 16; for (let i = 0; i < n; i++) { const z0 = -(58 - (i / n) * 46); L.push(box1(17, H / n + 0.02, 46 / n + 5, i % 2 ? chalk1 : chalkD, at(0, i * H / n, z0 + 1), R)); } for (const s of sides) L.push(move(lit({ V: [[-1.6, 0, -4], [1.6, 0, -4], [1.6, H + 2, 42], [-1.6, H + 2, 42], [-1.6, -3, 0], [1.6, -3, 0], [1.6, H - 5, 46], [-1.6, H - 5, 46]], F: [[0, 1, 2, 3], [0, 3, 7, 4], [1, 5, 6, 2], [0, 4, 5, 1]].map(v => ({ v, m: chalkD })) }), { at: at(s * 10.4, 0, -58), turn: [0, R, 0] })); } L.push(box1(20, 11, 20, chalk1, [0, H, 0]), move(block0(23, 3, 23, redP, { bevel: 0, sides: allSides(redP, mosaic) }), { at: [0, H + 11, 0] }), box1(16, 5, 16, chalkD, [0, H + 14, 0]), ...[0, 1, 2, 3].map(k => box1(6, 8, 0.8, mats.matte('#2a1a18'), [10.2 * sin(k * PI / 2), H, -10.2 * cos(k * PI / 2)], -k * PI / 2))); return join(...L); });
  // Where a small temple or a shrine stands, no tree grows.
  const taken5 = (x, z) => [[-96, 50, 40], [96, 54, 34], [-124, 26, 54], [128, 34, 44], [-60, 128, 48], [70, 138, 46], [-150, -52, 50], [152, -46, 36], [-86, -46, 24], [-86, -14, 24], [86, -46, 24], [86, -14, 24]].some(([a, b, r]) => hypot(x - a, z - b) < r);
  const TIKAL = [73, 62, 11.5]; // the shape the pyramid with its stairs and temple fits in
  const stela = sorted('stela', () => join(move(block0(9, 17, 5, chalkD, { bevel: 0.5, sides: allSides(chalkD, glyphs(['#c8432f', '#3a9a8a', '#8a5a44'], 3, 5, 9)) }), { at: [0, 0, 0] }), box1(11, 2.4, 7, chalk1, [0, 0, 0]), box1(6, 6, 1, redP, [0, 8, -2.6])));
  const small1 = sorted('small1', () => join(...[0, 1, 2].map(i => box1(30 - i * 7, 5, 24 - i * 6, i % 2 ? chalkD : chalk1, [0, i * 5, 0])), box1(10, 7, 8, redP, [0, 15, 0])));
  const PINK = ['#ff9ed4', '#e0408c', '#fff0fa'];
  const snakeHead = sorted('snakeHead', () => { const p = mats.plastic('#ff86c8', { spec: 0.6 }), g = mats.plastic('#ffd27a'); return join(model.loft([{ y: 0, rx: 4, rz: 3.4 }, { y: 5, rx: 5.4, rz: 4 }, { y: 10, rx: 4.4, rz: 3 }, { y: 15, rx: 2.6, rz: 1.8 }].map(k => ({ x: 0, z: 0, e: 2.6, ...k }))).mesh(10, 6, p, { caps: true }), ...sides.map(s => move(ball0(1.5, mats.plastic('#24121c'), 8, 5), { at: [s * 4, 7, -2.8] })), ...Array.from({ length: 9 }, (_, i) => { const a = (i - 4) * 0.36; return move(plate0([[-1.6, 0], [1.6, 0], [2, 8], [0, 12], [-2, 8]], 0.8, i % 2 ? g : mats.plastic('#5ce0c8'), { bevel: 0 }), { at: [sin(a) * 4, 0, 1], turn: [0.7, 0, PI - a * 1.0] }); })); });
  // The way it takes: three turns round the steps, over the temple, then loops in the sky.
  const snakeWay = lazy(() => route(Array.from({ length: 46 }, (_, i) => { const u = i / 45; if (u < 0.62) { const k = u / 0.62, a = -PI / 2 - k * 3 * tau, r = lerp(74, 21, k), y = k * STEP * SH + 8; const sq = 1 / max(abs(cos(a)), abs(sin(a))); return [u, [r * cos(a) * lerp(1, sq, lerp(0.72, 0.85, k)), y, r * sin(a) * lerp(1, sq, lerp(0.72, 0.85, k))]]; } const k = (u - 0.62) / 0.38, a = -PI / 2 - k * 2.2 * tau; return [u, [lerp(21, 34, sin(k * PI)) * cos(a), STEP * SH + 8 + 62 * k + 9 * sin(k * 9), lerp(21, 34, sin(k * PI)) * sin(a)]]; })));
  const flag5 = sorted('flag5', () => join(box1(1, 26, 1, mats.paint('#7a4a2c'), [0, 0, 0]), ...[0, 1, 2].map(k => move(plate0([[0, 0], [9 - k * 2, 2], [9 - k * 2, 6], [0, 7]], 0.5, mats.cloth(['#3ab8a0', '#f0b83c', '#e0408c'][k], { two: true }), { bevel: 0 }), { at: [0.4, 18 - k * 7.6, 0] }))));
  const shrine = sorted('shrine', () => join(...[0, 1, 2, 3].map(i => move(block0(44 - i * 9, 6, 36 - i * 7.4, i % 2 ? chalkD : chalk1, { bevel: 0, sides: allSides(i % 2 ? chalkD : chalk1, fret('#3a9a8a')) }), { at: [0, i * 6, 0] })), box1(13, 9, 10, redP, [0, 24, 0]), box1(16, 2, 13, chalk1, [0, 33, 0]), box1(10, 24, 5, chalk1, [0, 0, -16])));
  function town5(items, c, P, B, T, u) { for (const [x, z, r, k] of [[-124, 26, 0.5, 1], [128, 34, -0.5, 1.1], [-60, 128, 0.2, 1.3], [70, 138, -0.2, 1.2], [-150, -52, 1.2, 0.8], [152, -46, -1.2, 0.8]]) put(items, c, P, grown(shrine(), rise(u, 0.4, 0.9)), { at: [x, 0, z], turn: [0, r, 0], scale: k }, B); for (const s of sides) for (let k = 0; k < 3; k++) { const p = [s * 22, 0, -84 - k * 12]; put(items, c, P, grown(flag5(), rise(u, 0.5, 0.9)), { at: p, turn: [0, (s < 0 ? PI : 0) + 0.2 * sin(T * 1.6 + k), 0] }, B); }
    for (const s of sides) { const p = [s * 15, STEP * SH + 1, -14]; const lit5 = rise(u, 0.86, 1); if (lit5 > 0) items.push({ d: depthKey(P, p) - 6, box: ballBox(P, add(p, [0, 4, 0]), 2), draw: () => { const q = P.proj(add(p, [0, 4, 0])); if (!q) return; const k = P.f / q[2] * lit5; lay(c, () => glow(c, q[0], q[1], 13 * k, '#ff9a3c', 0.6)); poly(c, [[-1.6, 1.4], [0, -4.6 - 0.7 * sin(T * 4 + s)], [1.6, 1.4]].map(([a, b]) => [q[0] + a * k, q[1] + b * k]), '#ffd070'); for (let j = 0; j < 6; j++) { const w = frac(T * 0.12 + j / 6); billow(c, steam()[j % 3], q[0] + (12 * w + 3 * sin(j * 2 + T * 0.6)) * k, q[1] - (6 + 46 * w) * k, (2.4 + 8 * w) * k, 0.4 * (1 - w), j); } } }); } }
  function world5(items, c, P, B, T, q, o = {}) {
    const u = o.u ?? 1, s = q.scale || 1, pl = { at: q.at, turn: [0, q.ry || 0, 0], scale: s }, W = p => placeP(pl, p), head = o.snake ?? 1, len = 0.62;
    put(items, c, P, steps5(u), pl, B, { bias: -10 * s, hull: TIKAL }); for (const [x, z] of [[-86, -46], [-86, -14], [86, -46], [86, -14]]) put(items, c, P, grown(stela(), rise(u, 0.5, 0.9)), within(pl, [x, 0, z]), B); if (o.far !== 0) for (const [x, z, r] of [[-96, 50, 0.3], [96, 54, -0.3]]) put(items, c, P, grown(small1(), rise(u, 0.4, 0.9)), within(pl, [x, 0, z], [0, r, 0]), B); if (o.trees !== 0) wood1(items, c, P, B, pl, LITE ? 14 : 26, 92, 122, u, 11, (x, z) => (z < 0 && abs(x) < 34) || z < -40 || (o.far !== 0 && taken5(x, z)));
    if (head > 0) { const n = less(76, 44), pts = Array.from({ length: n }, (_, i) => W(add(snakeWay()(clamp(head - len * (1 - i / (n - 1)), 0, 1)), [0, 2.4 * sin(i * 0.5 - T * 4), 0]))), hd = snakeWay()(clamp(head, 0, 1)), bk = snakeWay()(clamp(head - 0.02, 0, 1)), d = norm(sub(hd, bk));
      const n0 = items.length; silk(items, c, P, pts, 9 * s, PINK, { slim: 1, taper: k => 0.25 + 0.75 * rise(k, 0, 0.3) }); const ry = atan2(-d[0], -d[2]), rx = PI / 2 - Math.asin(clamp(d[1], -1, 1)), h1 = within(pl, add(hd, [0, 2.4 * sin((n - 1) * 0.5 - T * 4), 0]), mul(turn(0, ry, 0), turn(-rx, 0, 0)), 1.15 * rise(head, 0, 0.05)); const n1 = items.length, dh = depthKey(P, h1.at) - 12 * s; put(items, c, P, snakeHead(), h1, B, { bias: 12 * s }); if (items.length > n1) { items[n1].mate = pl; small(P, items[n1].box, h1.at, 2 * s); for (const q of items.slice(max(n0, n1 - 4), n1)) { q.mate = pl; q.d = max(q.d, dh + 0.5); } } if (o.gem !== 0) { const at = o.gemAt ? W(o.gemAt) : placeP(h1, [0, 25, 0]), z = 0.075 * s * (o.gem ?? 1); items.push({ d: depthKey(P, at) - 4 * s, box: small(P, gemBox(P, 4, at, z), at, 2 * s), draw: () => gem(c, P, 4, at, z, T) }); } }
    else if (o.gem) items.push({ d: depthKey(P, W([0, 96, 0])), draw: () => gem(c, P, 4, W(o.gemAt || [0, 96, 0]), 0.085 * s * o.gem, T) });
  }
  // Its steps slide up out of one another, the top one last.
  const steps5 = u => { const M = tikal(); return u >= 0.999 ? M : { V: M.V.map(v => [v[0], min(v[1], rise(u, 0.05, 0.85) * (STEP * SH + 22)), v[2]]), F: M.F }; };
  const WORLD = [world1, world2, world3, world4, world5];
  // ================= Act 1: the key is thrown in, and the hall wakes up. =================
  const ACT2 = 56, ACT3 = 134, END = 235, KS = 0.2;
  const C1 = { land: 6.2, turn: 7.6, lamps: 9.4, tour: 18, bench: 27.6, kids: 32.6, up: 38.4, near: 46.6 };
  // The room's light at any moment: lit the lamps, pts what else shines, cold how far the machine has put them out.
  const hallB = (P, o) => beams(lamps(hallL(o)), P.pos);
  function hallL({ lit = 1, pts = [], haze, low = 0 } = {}) { return { sun: { dir: [-0.3, 0.9, -0.4], col: tint('#8fa8ff', '#ffe0b0', lit), power: 0.16 + 0.56 * lit }, amb: 0.22 + 0.22 * lit - 0.1 * low, sky: tint('#5a78c8', '#ffe6c4', lit), ground: tint('#28304c', '#a8703c', lit), rim: tint('#a8b8ff', '#ffe8c8', lit), haze, points: pts }; }
  const benchPose = o => ({ ...REST, x: BENCH[0], z: BENCH[2], yaw: -PI / 2, ...o });
  const benchBot = (items, c, P, B, o) => bodyItem(items, c, P, bodyOf(benchPose(o), { legs: 0, y0: 90 }), B, { legs: 0, bias: 60 });
  // The key's flight, end over end like a club, from where the page had it to the lock.
  function keyFly(T, from, P0, at0) {
    const u = clamp((T - 1.3) / (C1.land - 1.3), 0, 1), end1 = [0, 24, 0], a = at0, e = [0, 24 + 272 * KS, 0], v = 1 - u, top = [0, 930, -760], p = [0, 1, 2].map(k => v * v * a[k] + 2 * u * v * top[k] + u * u * e[k]);
    return { u, mid: p, R: turn(-tau * 3 * (u + 0.35 * u * (1 - u)), 0, 0.16 * sin(u * PI)) };
  }
  const camKey0 = shots([[0, [0, 330, -1660], [0, 420, 0], 640], [1.4, [0, 330, -1660], [0, 430, 0], 640], [3.2, [-60, 400, -1200], [0, 560, -700], 660], [4.7, [-150, 340, -700], [0, 420, -160], 680], [C1.land, [-170, 128, -400], [0, 70, 0], 740], [8.8, [-60, 96, -300], [0, 52, 0], 780], [10.6, [-160, 180, -640], [0, 90, 0], 720], [15, [-380, 400, -1560], [60, 230, 300], 620], [18.3, [-300, 420, -1660], [60, 220, 300], 620]]);
  // While the key is in the air the camera keeps it in the picture.
  const camKey = (T, tall) => { const P = camKey0(T, tall), k = rise(T, 1.4, 2.4) * (1 - rise(T, C1.land - 0.2, C1.land + 0.9)); if (k <= 0) return P; const m = keyFly(T, null, P, [0, 340, -1540]).mid, dir = [sin(P.yaw) * cos(P.pitch), sin(P.pitch), cos(P.yaw) * cos(P.pitch)], d = hypot(...sub(m, P.pos)); return aim(P.pos, mid(add(P.pos, dir, d), m, 0.88 * k), 0, { f: lerp(P.f, clamp((wide() ? 290 : 360) * d / (545 * KS), P.f, P.f * 3), k), near: 6 }); };
  const camTour = shots([[18, [-210, 92, -860], [40, 30, -470], 700], [19.8, [-420, 110, -640], [-330, 20, -200], 700], [21.4, [-560, 120, -260], [-330, 50, 200], 680], [23, [-300, 100, 60], [-60, 80, 420], 680], [24.6, [90, 110, 60], [330, 80, 340], 680], [26, [300, 130, -430], [700, 110, -60], 700], [27.7, [470, 190, -560], [960, 160, -60], 740]]);
  const camBench = shots([[27.6, [-560, 220, -190], [-1000, 260, 170], 700], [32.7, [-680, 200, -110], [-1000, 260, 170], 720]]);
  const camKids = shots([[32.6, [560, 236, 1440], [120, 120, 960], 660], [38.5, [-180, 250, 1452], [-60, 120, 900], 640]]);
  const camUp = shots([[38.4, [250, 70, -620], [0, 80, 0], 720], [42, [330, 120, -700], [0, 170, 40], 700], [46.7, [120, 230, -980], [0, 190, 200], 680]]);
  const camNear = shots([[46.6, [-150, 230, -430], [0, 200, 0], 800], [49.6, [-90, 200, -370], [0, 196, 0], 860], [52.6, [-470, 330, -560], [-330, 60, -150], 720], [54.6, [-432, 340, -262], [-430, 10, -176], 700], [56, [-430, 340, -230], [-430, 10, -171], 700]]);
  const STANDS = [null, [-190, 10, 262], [200, 10, 270], [300, 10, -80], [10, 10, -320]], standMesh = lazy(() => lathe([[30, 0], [30, 5], [12, 10], [9, 34], [20, 40]], 10, mats.metal(brassY, { metal: 0.5 })));
  // The four smaller gems on their stands, up out of the mat. up[i] 0 to 1.
  function gems4(items, c, P, B, T, up, a = 1) { for (let i = 1; i < 5; i++) { const u = up(i); if (u <= 0) continue; const q = STANDS[i]; put(items, c, P, grown(standMesh(), u), { at: q }, B); if (a > 0) items.push({ d: depthKey(P, [q[0], 60, q[2]]) - 20, draw: () => { gem(c, P, i, [q[0], 10 + 72 * u, q[2]], 0.34 * u, T, { a }); } }); } }
  const run1 = (c, P, L, u, col, w, a = 1) => { if (u <= 0 || a <= 0) return; const w1 = u * (L.length - 1), n1 = floor(w1), H = L.slice(0, n1 + 1); if (n1 < L.length - 1) H.push(mid(L[n1], L[n1 + 1], w1 - n1)); a *= rise(u, 0, 0.05); const n = H.length, q = H.map(P.proj); lay(c, () => { for (let i = 1; i < q.length; i++) if (q[i] && q[i - 1]) { const k = P.f / q[i][2] * w; line(c, [q[i - 1], q[i]], rgba(col, 0.34 * a), k * 3.2); line(c, [q[i - 1], q[i]], rgba(light(col, 0.4), 0.95 * a), k); } const e = q[n - 1]; if (e && u < 1) glow(c, e[0], e[1], P.f / e[2] * w * 10, col, 0.9 * a * (1 - rise(u, 0.92, 1))); }); };
  const beamWay = lazy(() => five.map(i => { const a = [0, 11, 0], b = SPOT[i], n = 26; return Array.from({ length: n }, (_, k) => { const u = k / (n - 1); return add(mid(a, [b[0], 11, b[2]], u), [sin(u * PI) * (i % 2 ? 60 : -60), 0, 0]); }); }));
  function specks(c, P, T, n, col, a, box = [1300, 700, 1200]) { if (a <= 0) return; lay(c, () => { for (let i = 0; i < n; i++) { const p = P.proj([(noise(i) * 2 - 1) * box[0] + 40 * sin(T * 0.2 + i), 40 + frac(noise(i + 30) + T * 0.006) * box[1], (noise(i + 60) * 2 - 1) * box[2]]); if (p && p[2] > 60) disc(c, p[0], p[1], clamp(2.6 * P.f / p[2], 0.5, 5), rgba(col, a * (0.35 + 0.4 * sin(T * 0.8 + i * 2)))); } }); }
  function act1(b, c, T, X, Y, o = {}) {
    const cut = T < C1.tour ? 0 : T < C1.bench ? 1 : T < C1.kids ? 2 : T < C1.up ? 3 : T < C1.near ? 4 : 5, P = [camKey, camTour, camBench, camKids, camUp, camNear][cut](T, [0.72, 0.9, 1, 0.86, 1, 0.86][cut]), items = [];
    const on = i => lampOn(i, T, C1.lamps), lit1 = LAMPS.reduce((s, _, i) => s + on(i), 0) / LAMPS.length, dusk1 = 0.38 * rise(T, C1.up, C1.up + 3), lit = lit1 * (1 - dusk1), up = rise(T, C1.up + 1.2, C1.up + 6.2), pts = [];
    if (up > 0) pts.push({ at: [0, 10 + up * CAGE - 150, -20], col: GEM[0], power: 1.5 * up, reach: 330 }); const seal = rise(T, C1.turn + 0.2, C1.turn + 1.8) * (1 - 0.7 * rise(T, C1.lamps + 2, C1.lamps + 6)); if (seal > 0) pts.push({ at: [0, 90, -10], col: '#8fe2e0', power: 0.9 * seal, reach: 220 });
    if (cut === 2) pts.push({ at: [-800, 520, -60], col: '#ffe4b8', power: 0.9, reach: 420 }); if (cut === 3) for (const i of [1, 2, 3]) pts.push({ at: [KX(i), 130, TABLE + 60], col: GEM[i], power: 0.5, reach: 130 });
    const B = hallB(P, { lit, pts });
    hall(items, b, P, X, Y, T, B, { lit, lamp: i => on(i) * (1 - dusk1) });
    if (up > 0) { caustic(b, P, [0, 11, 0], 520 * up, 0, T, up); for (let i = 1; i < 5; i++) { const u = rise(T, C1.up + 5 + i * 0.35, C1.up + 6.6 + i * 0.35); if (u) spill(b, P, [STANDS[i][0], 11, STANDS[i][2]], 190, GEM[i], 0.5 * u); } }
    if (seal > 0) lay(b, () => { spill(b, P, [0, 11, 0], 330, '#8fe2e0', 0.5 * seal); });
    kit(items, b, P, B, T); bars(items, b, P, B); const y = lock(items, b, P, B, T, up); gems4(items, b, P, B, T, i => rise(T, C1.up + 5 + i * 0.35, C1.up + 6.6 + i * 0.35));
    const look1 = rise(T, 29.2, 30.4) * (1 - rise(T, 31.2, 32.4)); if (cut === 2 || P.pos[0] > -900) benchBot(items, b, P, B, { bf: 0.62 - 0.72 * look1 + 0.05 * sin(T * 1.6), bs: 0.12 * sin(T * 0.8), yaw: -PI / 2 - 0.12 * look1 });
    judges(items, b, P, B, T, { mode: i => T > C1.lamps + 2 + i * 0.7 ? 'shape' : 'off', pose: i => cut === 3 ? KP.type(T + i * 1.7) : T > C1.up + 2 ? blendP(KP.look(), KP.gasp(), rise(T, C1.up + 2.4 + i * 0.2, C1.up + 3.4 + i * 0.2) * (1 - rise(T, C1.up + 7, C1.up + 8))) : KP.type(T + i * 1.7) });
    // The key in the air, then in the lock on top of whatever the lock is riding.
    const w0 = o.from?.w || 170, z0 = KS * 240 * P.f / w0, from0 = [((o.from?.x || 0)) * z0 / P.f, 330 - (o.from?.y || 0) * z0 / P.f + 100 * z0 / P.f * 0.1, -1660 + z0], left = 1 - rise(T, C1.land, C1.land + 0.5);
    if (left > 0 && T > 0.6) items.push({ d: depthKey(P, keyFly(T, o.from, P, from0).mid) - 28, draw: () => { spot(b, P, keyFly(T, o.from, P, from0).mid, 170, '#8fe2e0', 0.35 * rise(T, 0.6, 1.6) * left); for (let i = 1; i < 15; i++) { const h = T - i * 0.075; if (h < 1.45) break; if (h > C1.land) continue; const q = keyFly(h, o.from, P, from0), e = app(q.R, [0, (i % 2 ? 272 : -230) * KS, 0]); spot(b, P, add(add(q.mid, e), [0, -i * 1.6, 0]), 13 - i * 0.6, i % 2 ? '#ffd27a' : '#8fe2e0', 0.95 * (1 - i / 15)); } } });
    if (T > C1.land) { const sink = rise(T, C1.land, C1.land + 0.34), d = 250 * sink, tw = PI / 2 * rise(T, C1.turn, C1.turn + 1.5), wob = 0.07 * Math.exp(-(T - C1.land) * 4) * sin((T - C1.land) * 26); items.push({ d: depthKey(P, [0, y + 20, 0]) - 90, draw: () => { slot1(b, P, y, tw); drawKey(b, P, { at: [0, y - d * KS, 0], R: turn(0, 0.0 + tw, wob), s: KS }, B, 1, d); if (seal) spot(b, P, [0, y + 40, 0], 90, '#8fe2e0', 0.6 * seal); } }); }
    else { const k = keyFly(T, o.from, P, from0); items.push({ d: depthKey(P, k.mid) - 30, draw: () => { drawKey(b, P, { at: add(k.mid, app(k.R, [0, -272 * KS, 0])), R: k.R, s: KS }, B); } }); items.push({ d: depthKey(P, [0, 30, 0]) - 62, draw: () => slot1(b, P, y, 0) }); }
    paint(items, P);
    for (let i = 0; i < 14; i++) { const a = i * 2.4, u = rise(T, C1.land + 0.05, C1.land + 0.9 + 0.5 * noise(i)); if (u > 0 && u < 1) spot(b, P, [cos(a) * 150 * u, 24 + 70 * sin(u * PI) * noise(i), sin(a) * 150 * u], 9, '#ffe6a0', 1 - u); }
    if (cut === 5) run1(b, P, beamWay()[0], rise(T, 50, 52.8), GEM[0], 7, 1 - 0.5 * rise(T, 54, 55.6)); if (cut === 5) { const g = rise(T, 52.4, 54.4); if (g) spill(b, P, SPOT[0], 190, GEM[0], 0.75 * g); }
    if (lit > 0.05) lay(b, () => LAMPS.forEach((p, i) => { const q = P.proj(p); if (q && i % 2 === 0) { const k = P.f / q[2], h = on(i) * 0.1 * (1 - dusk1); poly(b, [[q[0] - 30 * k, q[1]], [q[0] + 30 * k, q[1]], [q[0] + 260 * k, q[1] + 700 * k], [q[0] - 260 * k, q[1] + 700 * k]], fade(b, 0, q[1], 0, q[1] + 700 * k, rgba('#ffd9a0', h), rgba('#ffd9a0', h * 0.4), rgba('#ffd9a0', 0))); } }));
    specks(c, P, T, 46, '#ffe9c4', 0.55 * max(lit, 0.3));
  }
  function slot1(c, P, y, tw) { const q = [[-46, -9], [46, -9], [46, 9], [-46, 9]].map(([a, d]) => P.proj(add([0, y + 0.6, 0], app(turn(0, tw * 0, 0), [a * KS * 1.4, 0, d * KS * 2.4])))); if (q.every(Boolean)) poly(c, q, '#170d08', '#ffe09a', 1.4 * P.f / q[0][2]); }
  // ================= Act 2: five events, then the lights go out. =================
  const LIGHTS = [
    { sun: { dir: [-0.7, 0.42, -0.5], col: '#ffb27a', power: 1.05 }, amb: 0.4, sky: '#ffc0a0', ground: '#7a4a6a', rim: '#ffd8b0', haze: ['#f0956a', 260, 1100, 0.7] },
    { sun: { dir: [0.75, 0.4, -0.3], col: '#ffe9a8', power: 0.95 }, amb: 0.42, sky: '#c6f0cc', ground: '#2f5a48', rim: '#f4ffce', haze: ['#bfe6c0', 160, 620, 0.78] },
    { sun: { dir: [-0.35, 0.8, -0.5], col: '#fff0cc', power: 1.05 }, amb: 0.45, sky: '#b8d8ff', ground: '#c08a4a', rim: '#fff4d8', haze: ['#f0dcb4', 300, 1300, 0.55] },
    { sun: { dir: [0.2, 0.75, -0.55], col: '#bfe0ff', power: 0.75 }, amb: 0.36, sky: '#7fa4e8', ground: '#1f4a5c', rim: '#d8f0ff', haze: ['#22497c', 240, 900, 0.6] },
    { sun: { dir: [-0.55, 0.62, -0.5], col: '#ffd8b0', power: 1 }, amb: 0.42, sky: '#ffcfe0', ground: '#6a5a48', rim: '#fff0e0', haze: ['#ffc4c0', 240, 900, 0.68] }];
  const SKIES = [
    ['#231c66', '#842d76', '#f24755', '#ffbf54'], ['#137c88', '#49bda3', '#e0f8a7', '#ffe8a8'],
    ['#113789', '#156bbf', '#60cbef', '#ffe9af'], ['#01031b', '#0a1046', '#173483', '#39abae'],
    ['#5a238f', '#bc468c', '#ff816e', '#ffdc82']];
  const LANDS = [['#09536d', '#ffa56c'], ['#0a6055', '#b7d29b'], ['#c98544', '#ffe2a9'], ['#063053', '#378eaf'], ['#346936', '#f0a68f']], MATC = '#3a8792';
  const W2 = [56, 68, 78.4, 90, 100.4, 111], C2 = { wide: 111, break: 117.4, grab: 120, pull: 123.4, drop: 128 };
  const CLOUD = [['#ffe2b0', '#f08a68', '#9a4a68'], ['#fffbe8', '#dcefc8', '#94c0a0'], ['#ffffff', '#eaf2f8', '#b0cbe4'], null, ['#fff0dc', '#ffb8b4', '#b87aa8']], cloudPics = five.map(i => lazy(() => [0, 1, 2].map(k => puff(k * 3 + 40, { hi: CLOUD[i][0], mid: CLOUD[i][1], lo: CLOUD[i][2], size: LITE ? 96 : 160, lobes: 70, from: [0, -1] }))));
  const bank = (c, pics, x, y, r, k, a) => { c.save(); c.translate(x, y); c.scale(1, 0.5); for (const [dx, dy, w] of [[-1.5, 0.3, 0.55], [1.55, 0.34, 0.5], [-0.75, 0, 0.8], [0.8, 0.05, 0.76], [0, -0.2, 1]]) billow(c, pics[abs(floor(k + dx * 3)) % 3], dx * r, dy * r, w * r, a, 0); c.restore(); };
  // Five long painted drops. The bottom of each follows the horizon as the camera tips.
  // The upper sky, sun, moving clouds, foreground trees and surf are separate layers.
  const drops = five.map(i => lazy(() => texture(LITE ? 1440 : 2160, LITE ? 300 : 450, (c, w) => {
    c.scale(w / 2160, w / 2160);
    const palette = [
      ['#ffad6a', '#c86868', '#834268', '#572e5b', '#ffe686'],
      ['#bcde86', '#74ba88', '#36877a', '#0d554d', '#ffee99'],
      ['#f4cc8b', '#d59360', '#ae5a40', '#8b402c', '#ffe39f'],
      ['#449eb1', '#27599c', '#182d69', '#0b1a42', '#a7e7f1'],
      ['#ffc077', '#d07787', '#8c4884', '#353551', '#ffce87']
    ][i];
    const sea = i === 0 || i === 3, jungle = i === 1 || i === 4;
    const wash = (x, y, w, h, col, alpha) => {
      c.save(); c.translate(x, y); c.scale(w, h); glow(c, 0, 0, 1, col, alpha); c.restore();
    };
    if (i === 3) {
      // Cold, opalescent dust above the heads, with gaps to let the dark sky through.
      for (let k = 0; k < 115; k++) {
        const x = 20 * k, y = 148 + 94 * sin(x * 0.005) + 28 * cos(x * 0.012);
        wash(x, y, 88, 54, k % 8 < 4 ? '#35dcca' : '#916aff', 0.16);
        wash(x, y + 30, 68, 19, '#6fdbff', 0.11);
      }
      for (let k = 0; k < 1940; k++) {
        const x = 2160 * noise(k), y = 148 + 94 * sin(x * 0.005) + 28 * cos(x * 0.012) + (noise(2550 + k) - 0.5) * 155;
        nail(c, x, y, 0.2 + 0.84 * noise(k + 23), '#c1eeffaa');
      }
    }
    for (let k = 0; k < 86; k++) {
      const x = noise(35 + k) * 2160, y = 234 + 197 * noise(k * 8);
      wash(x, y, 30 + noise(k) * 114, 4 + 19 * noise(k + 33), palette[4], 0.23);
      if (!sea || i === 0) {
        c.fillStyle = '#fff6d32e';
        for (let n = 0; n < 5; n++) c.fillRect(x + 18 * noise(k + n), y + n * 1.4, 40 + noise(k + 6 * n) * 60, 0.95);
      }
    }
    for (let d = 0; d < 3; d++) {
      const step = i === 2 ? 2 : 4, ridge = [];
      for (let x = 0; x <= 2160; x += step) {
        const t = x + 93 * d + 172 * i, a = sin(0.023 * t) + 0.35 * sin(0.054 * t) + 0.22 * cos(0.096 * t);
        let h = (0.75 + a * 0.32) * (102 - d * 26);
        if (sea) h = max(0, a - 0.13) * (42 - d * 14);
        if (i === 2) h = (0.48 + 0.19 * sin(0.012 * t) + min(0.29, max(0, a * 0.8))) * (96 - d * 27);
        const y = 450 - h + noise(x + d) * 4;
        ridge.push([x, y]);
      }
      const color = tint(palette[d + 1], palette[0], i === 2 ? 0.43 : 0.05);
      poly(c, [[0, 458], ...ridge, [2160, 458]], fade(c, 0, 346 + d * 32, 0, 456, color, tint(color, palette[0], 0.65)));
      for (let j = 0; j < ridge.length - 1; j++) {
        const [x, y] = ridge[j], [u, v] = ridge[j + 1], seed = noise(j * 3 + 11 * d);
        if (y >= 448) continue;
        if (jungle) {
          nail(c, x, y, 3 + seed * 7, color);
          nail(c, x - 3, y - seed * 5, 1 + seed * 3, palette[0] + '89');
          if (seed > 0.96 && d === 1) {
            const H = 19 + 52 * noise(x);
            if (i === 4) for (let k = 0; k < 6; k++) {
              c.fillStyle = color; c.fillRect(x - 21 + k * 3, y - H * (k + 1) / 6, 42 - k * 6, H / 6 + 2);
            }
            else poly(c, [[x - 9, y], [x - 6, y - H * 0.57], [x, y - H], [x + 6, y - H * 0.57], [x + 9, y]], color);
          }
        } else {
          const l = min((448 - y) * 0.82, seed * 35);
          poly(c, [[x, y], [u, v], [u + 13, v + l], [x + 11, y + l]], y > v ? palette[4] + '35' : color + '47');
          if (i === 2 && seed > 0.48) { c.fillStyle = '#ffdda85e'; c.fillRect(x, y + 4, 16, 1.1); }
        }
      }
      if (d < 2) for (let k = 0; k < 20; k++) wash(k * 113, 425 + d * 15, 156, 18, palette[4], 0.42);
    }
    c.fillStyle = fade(c, 0, 423, 0, 450, palette[0] + '00', palette[0] + '8b'); c.fillRect(0, 423, 2160, 27);
  })));
  function backdrop(c, P, i) {
    const pic = drops[i](), N = 24, point = (k, y) => {
      const a = (k / N - 0.5) * 4.32;
      return add(P.pos, [sin(a), y, cos(a)], 10000);
    };
    for (let k = 0; k < N; k++) {
      if (abs((k + 0.5 - N / 2) * 0.18 - P.yaw) > 1.39) continue;
      const corners = [point(k, -0.003), point(k + 1, -0.003), point(k + 1, 0.897), point(k, 0.897)];
      const q = flat1(P, corners);
      if (!q || q.every(v => v[0] < seen1.x0) || q.every(v => v[0] > seen1.x1)) continue;
      pin(c, P, corners, pic, { nu: 1, nv: 3, steady: true, alpha: true, part: [k * pic.width / N, 0, pic.width / N, pic.height] });
    }
  }
  // Broken reflections, their positions fixed in the water. A narrow track of light
  // follows the setting sun in the west, or the opal as it arcs above the island.
  const ripples = lazy(() => Array.from({ length: LITE ? 155 : 310 }, (_, k) => {
    const a = 2.4 * k, r = 86 + 410 * noise(k * 4) ** 1.7;
    return [r * sin(a), 0.12, r * cos(a)];
  }));
  function glitter(c, P, T, ink) {
    // Short strokes rather than long polygons that can cross the lens on a low pass.
    c.fillStyle = ink;
    let k = 0;
    for (const p of ripples()) {
      k++;
      const q = P.proj(p);
      if (!q || q[2] < 8 || q[0] < seen1.x0 - 50 || q[0] > seen1.x1 + 50 || q[1] < seen1.y0 || q[1] > seen1.y1) continue;
      const w = min(42, P.f * (1.5 + sin(T * 2 + k)) * 2 / q[2]);
      c.fillRect(q[0] - w * 0.5, q[1], w, min(2.2, w * 0.35));
    }
  }
  function water(c, P, Y, i, T) {
    const night = i === 3, hue = night ? '#69ebff' : '#fff798', h = P.horizon;
    const lamp = night ? P.proj(moonRun(T)) : farPoint(P, -0.5, 0.13);
    const x = lamp ? lamp[0] : 0;
    if (h < Y && h > -Y * 2 && lamp) {
      c.save(); c.translate(x, h); c.scale(P.f / 600, 1);
      const path = fade(c, 0, 0, 0, 240, hue + 'b3', hue + '45', hue + '00');
      poly(c, [[-43, 0], [43, 0], [208, 240], [-208, 240]], path);
      c.fillStyle = hue + 'd4';
      for (let j = 0; j < (LITE ? 65 : 124); j++) {
        const u = noise(j), z = u * u * 230, l = 3 + (12 + z * 0.2) * noise(j + 121);
        c.fillRect((noise(j + 704) - 0.5) * (146 + z * 1.8) + sin(T * 2 + j) * 9 - l / 2, z, l, 0.8 + u);
      }
      c.restore();
    }
    glitter(c, P, T, night ? '#52e4f680' : '#92ffff76');
    spill(c, P, [0, 0, 0], 148, night ? '#10c6dd' : '#00babc', 0.55);
    spill(c, P, [0, 0, 0], 109, '#071747', 0.74, 'source-over');
  }
  // The avenue has an old processional road, partly buried by the wind.
  const sand = lazy(() => {
    const drifts = [], flakes = [], path = [], sides1 = [];
    for (let j = 0; j < (LITE ? 88 : 170); j++) {
      const z = -180 + 390 * noise(8 * j), x = 490 * noise(8 * j + 2) - 245, l = 7 + 40 * noise(j + 41);
      drifts.push([[x, z], [x + l, z + 1], [x + l * 0.6, z + noise(j * 12) * 3 + 1], [x + l * 0.48, z + 1.2]]);
      flakes.push([x + 3, z - 2, x + l * 0.54, z - 1.5]);
    }
    for (let k = 0; k < 22; k++) {
      const z = -10 - k * 7;
      path.push([-9, z, 9, z + 6.6]);
      for (const s of sides) sides1.push([s * 9.5, z, s * 10.5, z + 6.6]);
    }
    return { drifts, flakes, path, sides1 };
  });
  function causeway(c, P) {
    const { drifts, flakes, path, sides1 } = sand();
    strips(c, P, path, 0, '#ffdb96cc'); strips(c, P, sides1, 0, '#753629a5');
    strips(c, P, drifts, 0, '#9a392248'); strips(c, P, flakes, 0, '#fff5a98c');
    const shade = '#662535';
    for (const x of [-39, 39]) {
      spill(c, P, [x + 6, 0, 8], 42, shade, 0.52, 'source-over');
      strips(c, P, [[[x - 15, -13], [x + 14, -13], [x + 53, 56], [x + 13, 52]]], 0, '#55203955');
    }
    for (const [x, z] of palms3) {
      const X = x + 9, Z = z + 12;
      const shadow = [[[x - 1, z], [x + 1, z], [X + 1, Z], [X - 1, Z]]];
      for (let k = 0; k < 8; k++) {
        const a = tau * k / 8;
        shadow.push([[X, Z], [X + cos(a) * 12, Z + sin(a) * 10], [X + cos(a + 0.42) * 6, Z + sin(a + 0.42) * 5]]);
      }
      strips(c, P, shadow, 0, '#51223970');
    }
  }
  const palms3 = [[-74, -30], [-84, 10], [82, -24], [70, 34], [-62, 60]];
  function lilies(c, P, T) {
    // A low set of submerged steps carries the causeway out of the portrait crop.
    strips(c, P, [[-9, -196, 9, -128]], 0, '#806039');
    strips(c, P, Array.from({ length: 11 }, (_, j) => [-7.8, -196 + j * 6.2, 7.8, -190.2 + j * 6.2]), 0, '#c9a575');
    spill(c, P, [0, 0, -90], 65, '#d5f777', 0.3);
    glitter(c, P, T, '#fbffee54');
    for (let k = 0; k < (LITE ? 24 : 45); k++) {
      const s = k % 2 ? -1 : 1, x = s * (11 + 37 * noise(k + 8)), z = -68 - noise(k + 24) * 54;
      const p = P.proj([x, 0.6 + 0.23 * sin(k + T), z]);
      if (!p || p[2] < 9 || p[1] > seen1.y1 + 80 || abs(p[0]) > seen1.x1 + 80) continue;
      const r = P.f * (1 + noise(k + 50)) / p[2];
      c.save(); c.translate(p[0], p[1]); c.globalAlpha *= rise(p[2], 9, 18);
      c.scale(r, r * 0.34); nail(c, 0, 0.18, 1.03, '#09393d'); nail(c, 0, 0, 1, k % 3 ? '#568c3c' : '#94bc46');
      if (k % 4 === 0) {
        c.scale(1, 3); glow(c, 0, -0.5, 2, '#ffd9b4', 0.24);
        for (const a of [-1, 1, 0]) poly(c, [[0, 0], [a * 0.52 - 0.31, -0.35], [a * 0.7, -1.04 + abs(a) * 0.39], [a * 0.52 + 0.31, -0.35]], a ? '#ff8da6' : '#fff0d4');
      }
      c.restore();
    }
  }
  function paving(c, P) {
    const marks = [], steps = [];
    for (let k = -7; k <= 7; k++) marks.push([k * 12 - 0.28, -92, k * 12 + 0.28, 70]);
    for (let k = 0; k < 14; k++) marks.push([-88, -92 + k * 12, 88, -91.5 + k * 12]);
    for (const s of sides) for (let k = 0; k < 20; k++) steps.push([s * 62 + k % 2, -92 + k * 8, s * 69, -86 + k * 8]);
    strips(c, P, marks, 0.2, '#6c302347'); strips(c, P, steps, 0.2, '#943124ac');
    spill(c, P, [45, 0.2, 0], 97, '#511036', 0.71, 'source-over');
  }
  // Sky and land of world i. g: how far the gym's mat has become that land; the horizon only shows once the camera tips up.
  function realm(c, P, X, Y, i, T, g) {
    const h = P.horizon, sk = SKIES[i], [near, far] = LANDS[i], ahead = d => { const q = P.proj([P.pos[0] + sin(P.yaw) * d, 0, P.pos[2] + cos(P.yaw) * d]); return q ? q[1] : Y; };
    if (h > -Y * 1.2) { c.fillStyle = fade(c, 0, h - 760, 0, h, ...sk); c.fillRect(-X * 1.2, -Y * 1.2, X * 2.4, h + Y * 1.2 + 2);
      const s = farPoint(P, [-0.5, 0.75, -0.2, 0.3, -0.62][i], [0.13, 0.2, 0.7, 0.62, 0.16][i]); if (s && i !== 2) { if (i !== 3) lay(c, () => glow(c, s[0], s[1], 620, ['#ffb070', '#fff2b0', '#fff', '#a8d0ff', '#ffd9a0'][i], 0.7)); if (i === 0 || i === 4) disc(c, s[0], s[1], 54, '#fff0cc'); }
      if (i === 3) for (let k = 0; k < 90; k++) { const q = farPoint(P, noise(k) * tau, 0.06 + 1.2 * noise(k + 9) ** 1.4); if (q) disc(c, q[0], q[1], 0.7 + 1.7 * noise(k + 4), rgba('#e4efff', 0.45 + 0.4 * sin(T * 0.8 + k))); }
      if (i !== 3) for (let k = 0; k < (LITE ? 11 : 18); k++) { const q = farPoint(P, k * 0.37 + T * 0.003, 0.02 + 0.34 * noise(k * 3) ** 1.5); if (q && abs(q[0]) < X * 1.6) bank(c, cloudPics[i](), q[0], q[1], (40 + 90 * noise(k)) * (P.f / 700), k, 0.8); }
      backdrop(c, P, i);
    }
    const y0 = max(h, -Y * 1.2), n1 = tint(MATC, near, g), f1 = tint(MATC, far, g); const tip = rise(h, -Y * 2.4, -Y * 1.1), f2 = tint(n1, f1, tip); c.fillStyle = tip > 0 ? fade(c, 0, h, 0, max(h + 30, min(ahead(130), Y * 1.6)), f2, tint(f2, n1, 0.6), n1) : n1; c.fillRect(-X * 1.2, y0, X * 2.4, Y * 1.2 - y0 + 2);
    if ((i === 0 || i === 3) && g > 0.1) lay(c, () => { const col = i ? '#bfe4ff' : '#ffc890'; for (let k = 0; k < (LITE ? 60 : 120); k++) { const a = noise(k) * tau, r = 70 + 520 * noise(k + 200) ** 1.6, q = P.proj([r * cos(a), 0, r * sin(a)]); if (!q) continue; const s = min(3.2, P.f / q[2]), w = (3 + 9 * noise(k + 7)) * s, e = 0.5 + 0.5 * sin(T * (0.8 + noise(k)) + k * 2); if (w > 0.6) { c.fillStyle = rgba(col, 0.42 * e * g); c.fillRect(q[0] - w / 2, q[1], w, max(0.7, 0.7 * s)); } } });
    if ((i === 0 || i === 3) && g > 0.1) { for (let k = 0; k < (LITE ? 26 : 48); k++) { const a = noise(k + 70) * tau, r = 96 + 300 * noise(k + 30) ** 1.3, x = r * cos(a), z = r * sin(a), w = 12 + 22 * noise(k + 2), L = Array.from({ length: 7 }, (_, j) => P.proj([x + (j - 3) / 3 * w + 6 * sin(T * 0.3 + k), 0.1, z + 3.4 * cos((j - 3) * 0.5) + 2 * sin(T * 0.5 + k * 2)])); if (!L.every(Boolean) || L[3][2] < 30) continue; line(c, L, rgba(i ? '#5fa8cc' : '#ffb488', 0.34 * g * rise(L[3][2], 30, 75)), max(0.7, 0.9 * P.f / L[3][2])); }
      for (const [r, a] of i ? [[87, 0.7], [94, 0.4], [104, 0.2]] : [[95.5, 0.7], [102, 0.4], [111, 0.22]]) { const L = Array.from({ length: 49 }, (_, j) => P.proj([(r + 1.4 * sin(j * 2.1 + T) + 1.6 * sin(T * 0.9)) * cos(j * tau / 48), 0.1, (r + 1.4 * sin(j * 1.7 + T)) * sin(j * tau / 48)])); for (let j = 0; j < 48; j++) if (L[j] && L[j + 1]) { c.strokeStyle = rgba('#eafaff', a * g * (0.6 + 0.4 * sin(j * 1.3 + T))); c.lineWidth = max(0.6, 1.5 * P.f / L[j][2]); c.lineCap = 'butt'; c.beginPath(); c.moveTo(L[j][0], L[j][1]); c.lineTo(L[j + 1][0], L[j + 1][1]); c.stroke(); } } }
    if (i === 2 && g > 0.2) for (let k = 0; k < 9; k++) { const z0 = 900 - k * 74, az = P.yaw, pts = Array.from({ length: 15 }, (_, j) => { const x = (j - 7) * 260, d = z0 - 150; return P.proj([P.pos[0] + d * sin(az) + x * cos(az), (12 + 18 * noise(k)) * max(0, sin(x * 0.006 + k * 2.1)) * g, P.pos[2] + d * cos(az) - x * sin(az)]); }); if (pts.every(Boolean)) { const y1 = max(...pts.map(q => q[1])); c.save(); c.globalAlpha *= rise(g, 0.2, 0.6); poly(c, [...pts, [pts[14][0], y1 + 14], [pts[0][0], y1 + 14]], fade(c, 0, min(...pts.map(q => q[1])), 0, y1 + 14, tint('#fff0c8', '#f0cf94', k / 9), tint('#f2dcae', '#dcb070', k / 9), tint('#ecd09a', '#dcb070', k / 9))); c.restore(); } }
    if (i === 2 && g > 0.2) for (let k = 0; k < 26; k++) { const x = (noise(k) - 0.5) * 520, z = -170 + 520 * noise(k + 50), L = Array.from({ length: 7 }, (_, j) => P.proj([x + (j - 3) * 14, 0.1, z + 4 * sin(j + k)])); if (L.every(Boolean)) line(c, L, rgba('#a8743c', 0.3 * rise(g, 0.2, 1)), max(0.7, 1.2 * P.f / L[3][2])); }
    if (i === 1 && g > 0.3) { const q = [[-86, -86], [86, -86], [86, 86], [-86, 86]].map(([x, z]) => [x, 0.1, z]), f = flat1(P, q); if (f) { const Y1 = f.map(v => v[1]), q0 = max(...Y1); c.save(); c.globalAlpha *= rise(g, 0.3, 1); poly(c, f, fade(c, 0, min(...Y1), 0, min(q0, Y * 1.6), '#cfe8b4', '#5fa88c', '#1f5a5a'), '#8a7a58', 2); c.restore(); } }
    if (i === 4 && g > 0.3) { const q = [[-88, -92], [88, -92], [88, 70], [-88, 70]].map(([x, z]) => [x, 0.1, z]), f = flat1(P, q); if (f) { const Y1 = f.map(v => v[1]), q0 = max(...Y1); c.save(); c.globalAlpha *= rise(g, 0.3, 1); poly(c, f, fade(c, 0, min(...Y1), 0, min(q0, Y * 1.6), '#f0cfae', '#d8b48c', '#b8946c')); c.restore(); } }
    if (g > 0.1) {
      c.save(); c.globalAlpha *= rise(g, 0.1, 1);
      if (i === 0 || i === 3) water(c, P, Y, i, T);
      if (i === 1) lilies(c, P, T);
      if (i === 2) causeway(c, P);
      if (i === 4) paving(c, P);
      c.restore();
    }
  }
  const mist = (c, P, T, list, a) => { for (const [x, y, z, r, k] of list) { const q = P.proj([x + 8 * sin(T * 0.2 + k), y, z]); if (q && q[2] > 60) bank(c, cloudPics[1](), q[0], q[1], r * 1.2 * P.f / q[2], k, a * rise(q[2], 60, 95)); } };
  // One camera per world, in that world's own units; each begins straight above its piece of kit, exactly as the gym saw it.
  const over1 = (k, dz = -60) => [[0, 330 * k, dz * k], [0, 0, 0], 700];
  const camW = [
    shots([[56, ...over1(1)], [57.4, [0, 318, -66], [0, 0, 0], 700], [60, [60, 150, -176], [0, 8, 0], 700], [62.6, [104, 40, -150], [0, 30, 0], 680], [64.6, [20, 34, -166], [0, 44, 0], 640], [65.6, [-6, 26, -104], [0, 34, 0], 620], [66.6, [-26, 13, -73], [0, 40, 10], 600], [68, [-44, 14, -62], [0, 50, 20], 580]]),
    shots([[68, ...over1(0.645)], [69.2, [0, 196, -46], [0, 0, 0], 700], [71.6, [34, 58, -154], [0, 28, 0], 700], [73.2, [6, 20, -150], [0, 42, 0], 660], [76, [-4, 17, -122], [0, 56, 0], 620], [78.4, [6, 18, -100], [0, 70, 0], 600]]),
    shots([[78.4, [-124, 11, -80], [-104, 11, -44], 640], [80, [-128, 16, -98], [-92, 18, -30], 640], [82.4, [-104, 40, -104], [-44, 50, 0], 660], [84.3, [-46, 62, -86], [-28, 62, 6], 700], [86.2, [34, 58, -100], [30, 62, 6], 680], [88.4, [6, 18, -140], [0, 74, 10], 620], [90, [0, 16, -146], [0, 88, 20], 600]]),
    shots([[90, [0, 82, -15], [0, 6, 0], 700], [91.3, [0, 86, -24], [0, 6, 0], 700], [93.2, [-54, 56, -134], [0, 38, 0], 700], [95.6, [-26, 17, -132], [0, 48, 0], 640], [98.2, [30, 15, -112], [6, 56, 0], 620], [100.4, [36, 14, -118], [2, 78, 10], 600]]),
    shots([[100.4, [0, 240, -44], [0, 0, 0], 700], [101.6, [0, 236, -50], [0, 0, 0], 700], [104, [-96, 92, -150], [0, 30, 0], 700], [106.6, [-22, 18, -146], [0, 48, 0], 640], [109, [54, 70, -104], [0, 95, 0], 602], [111, [70, 96, -100], [0, 98, 0], 620]])];
  // The wave that is a skipping rope: two turns over the city, which jumps it.
  const PASS = [64.05, 66.15], swing = T => { const k = 2.1; return (T - PASS[0]) / k * tau; };
  const hop1 = T => PASS.reduce((s, p) => { const u = (T - p + 0.55) / 1.1; return s + (u > 0 && u < 1 ? 27 * 4 * u * (1 - u) : 0); }, 0);
  const water1 = mats.plastic('#5fd0dc', { spec: 1.2, gloss: 26, rim: 0.8, emit: 0.12 });
  // A round length of water along a curve that lies in one plane, whose square is n: its rings can't twist as it swings.
  function hose(pts, r, k, n) { const V = [], F = [], N = [], L = pts.length; for (let i = 0; i < L; i++) { const d = norm(sub(pts[min(L - 1, i + 1)], pts[max(0, i - 1)])), e = norm(cross(d, n)); for (let j = 0; j < k; j++) { const a = j * tau / k, q = add(mid([0, 0, 0], n, cos(a)), e, sin(a)); N.push(q); V.push(add(pts[i], q, r(i / (L - 1)))); } } for (let i = 0; i < L - 1; i++) for (let j = 0; j < k; j++) { const v = [i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j]; if (dot(cross(sub(V[v[1]], V[v[0]]), sub(V[v[2]], V[v[0]])), N[v[0]]) < 0) v.reverse(); F.push({ v, N: v.map(q => N[q]), m: water1 }); } return { V, F }; }
  function skip(items, c, P, B, T, a) { // a: how high the rope of water has come up out of the sea
    const f = swing(T), n = LITE ? 22 : 34, pts = []; for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(-172, 172, u), r = 126 * a * pow(sin(u * PI), 0.62); pts.push([x, 22 * a - r * cos(f), r * sin(f)]); }
    // It comes in short lengths, each with its own spray, so one end can be behind the city while the other is in front of
    // it. What is under the sea is not drawn.
    const k1 = LITE ? 6 : 9, M = hose(pts, u => (4 + 8 * sin(u * PI)) * a, k1, [0, sin(f), cos(f)]), wet = p => rise(p[1], -2, 12);
    for (let i = 0; i < n; i++) {
      const V = M.V.slice(i * k1, (i + 2) * k1); const top = max(...V.map(v => v[1])); if (top <= 0) continue; const F = M.F.slice(i * k1, (i + 1) * k1).map(f => ({ ...f, v: f.v.map(q => q - i * k1) })), S = { V: V.map(v => [v[0], max(v[1], -0.5), v[2]]), F }, p = pts[i], m = mid(p, pts[i + 1], 0.5), pl = { at: [0, 0, 0] };
      items.push({ d: depthKey(P, m), box: boxOf(P, S, pl), draw: () => { paintModel(c, P, S, pl, null, { beams: B, alpha: rise(top, 0, 14) }); const q = i && P.proj(add(p, [0, 4 * sin(i * 3), 0])), w = wet(p); if (q && w > 0.01) billow(c, steam()[i % 3], q[0], q[1], (8 + 7 * noise(i)) * P.f / q[2], 0.72 * a * w, i + T); } });
    }
    for (let i = 0; i < 46; i++) { const u = noise(i), j = 1 + floor(u * (n - 2)), p = pts[j], g = frac(T * 0.9 + noise(i + 9)), q = [p[0] + 9 * (noise(i + 3) - 0.5), p[1] - 46 * g * g + 6 * g, p[2] - 20 * g * cos(f)], w = rise(q[1], 0, 6) * rise(a, 0.4, 0.8) * rise(g, 0, 0.1); if (w > 0.01) items.push({ d: depthKey(P, q), box: ballBox(P, q, 1), draw: () => { const z = P.proj(q); if (z) disc(c, z[0], z[1], 1.1 * P.f / z[2], rgba('#e8fbff', 0.8 * (1 - g) * w)); } }); }
    // Where it goes into the water on either side.
    const low = rise(-pts[n / 2 | 0][1], 0, 30) * a; if (low > 0.01) for (const s of sides) for (let k = 0; k < 7; k++) { const x = s * (100 + k * 9), at = [x, 2, 60 * sin(f)], z = P.proj(at); if (z) items.push({ d: z[2], box: ballBox(P, at, 6), draw: () => billow(c, steam()[k % 3], z[0], z[1], 13 * P.f / z[2], 0.7 * low, k) }); }
  }
  // The emerald goes round the five tops, thrown and caught; each tower lights when it has it.
  const CATCH = [73.2, 74.1, 75, 75.9, 76.8, 77.9], ORDER = [0, 1, 4, 3, 2, 0];
  function juggle(T) { const top = i => { const [x, y, z, h] = TOPS[ORDER[i]]; return [x, y + h * 1.16 + 9, z]; }; if (T < CATCH[0]) return add(top(0), [0, 60 * (1 - rise(T, 71.6, CATCH[0])), 0]); let k = 0; while (k < CATCH.length - 1 && T >= CATCH[k + 1]) k++; if (k === CATCH.length - 1) return add(top(k), [0, 0, 0]); const u = clamp((T - CATCH[k]) / (CATCH[k + 1] - CATCH[k]), 0, 1); return add(mid(top(k), top(k + 1), u), [0, 46 * 4 * u * (1 - u) * 0.8, 0]); }
  // The hoop: over the mat and the sand, up into the first hand, down four arms and two pairs of shoulders, and away.
  const HT = { hand: 82.6, off: 86.9, sun: 89 };
  function hoopRun(T) {
    const s0 = SHO + 3.6 + HOOP, ends = [-39 - 11 - 40, 39 + 11 + 40];
    if (T < HT.hand) { const u = clamp((T - 78.4) / (HT.hand - 78.4), 0, 1), x = lerp(-104, ends[0], u), k = rise(u, 0.55, 1); return { at: [lerp(-104, ends[0] - 4 * (1 - k), rise(u, 0.1, 1)), HOOP + (s0 + 8 - HOOP) * k + 14 * sin(k * PI) - 8 * rise(u, 0.92, 1), lerp(-44, 9, rise(u, 0.1, 0.8))], spin: -(x + 104) / HOOP - 7 * u, k: 0 }; }
    if (T < HT.off) { const u = (T - HT.hand) / (HT.off - HT.hand), x = lerp(ends[0], ends[1], u); let y = s0; for (const c0 of [-39, 39]) { const d = abs(x - c0); if (d < 13) y = s0 + 13.5 * sqrt(max(0, 1 - (d / 13) ** 2)) * 1.45; } return { at: [x, y, 9], spin: -(x + 104) / HOOP - 7, k: u }; }
    const u = rise(T, HT.off, HT.sun), v = 1 - u, a = [ends[1], s0, 9], m1 = [130, 170, 20], e = [0, 118, 60]; return { at: [0, 1, 2].map(k => v * v * a[k] + 2 * u * v * m1[k] + u * u * e[k]), spin: -(ends[1] + 104) / HOOP - 7 - 6 * u, k: 1, sun: u };
  }
  const HITS = [92.9, 94.2, 95.5, 96.8, 98.1], WHO = [2, 1, 3, 0, 4]; // which head, and when the moon comes down on it
  function moonRun(T) { const top = i => { const [x, y, z, , k] = HEADS[WHO[i]]; return [x, y + 51 * k + 8.5, z]; }, r0 = [0, 6, 0]; if (T < 91.3) return r0; if (T < HITS[0]) { const u = (T - 91.3) / (HITS[0] - 91.3); return add(mid(r0, top(0), u), [0, 60 * 4 * u * (1 - u), 0]); } let k = 0; while (k < 4 && T >= HITS[k + 1]) k++; const h = k < 4 ? HITS[k + 1] - HITS[k] : 2.4, u = clamp((T - HITS[k]) / h, 0, 1), a = top(k), e = k < 4 ? top(k + 1) : [6, 176, 40]; return k < 4 ? add(mid(a, e, u), [0, 34 * 4 * u * (1 - u), 0]) : add(mid(a, e, u * (2 - u)), [0, 20 * sin(u * PI), 0]); }
  function event(b, c, T, X, Y, i) {
    const t = T - W2[i], P0 = camW[i](T, 0.95), y = i === 0 && T > 62 ? hop1(T) : 0, P = y > 0 && T > 65.2 ? aim(add(P0.pos, [0, y * rise(T, 65.2, 66), 0]), [P0.pos[0] + sin(P0.yaw) * cos(P0.pitch) * 100, P0.pos[1] + sin(P0.pitch) * 100 + y * 0.8 * rise(T, 65.2, 66), P0.pos[2] + cos(P0.yaw) * cos(P0.pitch) * 100], 0, { f: P0.f, near: 1 }) : P0, items = [], B = beams(lamps(LIGHTS[i]), P.pos), g = rise(t, i === 2 ? 0 : 0.7, i === 2 ? 1.8 : 3.2), k0 = [1, 0.645, 0.13, 0.13, 0.72][i]; P.near = 1;
    realm(b, P, X, Y, i, T, g);
    if (i === 0) { if (y > 0) spill(b, P, [0, 0.2, 0], 118, '#0a3040', 0.6 * rise(y, 0, 5), 'source-over'); if (g < 1) { b.save(); b.globalAlpha *= 1 - rise(t, 1.6, 2.8); paintModel(b, P, coil(), { at: [0, 0, 0] }, null, { beams: B }); b.restore(); } for (const p of PASS) { const v = T - p; if (v > 0.5 && v < 2) { const r = 96 + 90 * (v - 0.5), a = rise(v, 0.5, 0.75) * (1 - rise(v, 0.6, 2)); trace(b, P, Array.from({ length: 41 }, (_, k) => [r * cos(k * tau / 40), 0.2, r * sin(k * tau / 40)]), rgba('#eafcff', 0.7 * a), 5); } }
      if (t > 0.95) world1(items, b, P, B, T, { at: [0, y, 0] }, { u: rise(t, 1, 4.4) * 0.999 + 0.0005 }); sea1(items, b, P, B, T, rise(t, 1, 4.4)); if (y > 0) put(items, b, P, y < 20 ? { V: keel().V.map(v => [v[0], max(v[1], -y), v[2]]), F: keel().F } : keel(), { at: [0, y, 0] }, B, { bias: -120 }); const a = rise(T, 60.6, 62.6) * (1 - rise(T, 66.7, 67.9)); if (a > 0.02) skip(items, b, P, B, T, a); }
    if (i === 1) { const p = juggle(T), L = five.map(j => { let v = 0; CATCH.forEach((h, k) => { if (ORDER[k] === j) v = max(v, rise(T, h - 0.05, h + 0.35)); }); return v; }); world2(items, b, P, B, T, { at: [0, 0, 0] }, { u: rise(t, 0.8, 4), trees: 1, lamps: L, gemAt: p, gem: rise(T, 71.4, 72.4) * 1.3 }); farWood(items, b, P, T, rise(t, 0.8, 4), 1, LITE ? 60 : 120, 0, (x, z) => abs(x) < 26 && z < 0); }
    if (i === 2) { const h = hoopRun(T), lift = [0, 1, 2, 3].map(j => { const x0 = [-72, -8, 6, 70][j]; const d = (h.at[0] - x0) / 44; return h.k > 0 && h.k < 1 ? 0.1 * Math.exp(-d * d) * (j % 2 ? -1 : 1) * -1 : 0; }); if (h.at[1] < 30) spill(b, P, [h.at[0], 0.2, h.at[2]], 9, '#3a2410', 0.5, 'source-over'); world3(items, b, P, B, T, { at: [0, 0, 0] }, { u: rise(t, 0.5, 4), hoopAt: h.at, hoopTurn: h.spin, hoopS: 1 + 0.9 * (h.sun || 0), sun: h.sun, gem: 1, onArms: h.k > 0 && h.k < 1 }); land3(items, b, P, B, T, rise(t, 0.3, 3.4)); }
    if (i === 3) { const m = moonRun(T), hop = [0, 0, 0, 0, 0], tilt = [0, 0, 0, 0, 0]; HITS.forEach((h, k) => { const v = T - h; hop[WHO[k]] += (v > -0.45 && v < 0.75 ? 10 * sin((v + 0.45) / 1.2 * PI) : 0) - 5 * Math.exp(-((v + 0.5) ** 2) * 30); tilt[WHO[k]] += 0.22 * Math.exp(-((v - 0.08) ** 2) * 9) - 0.16 * Math.exp(-((v + 0.3) ** 2) * 12); }); if (m[1] < 30) spill(b, P, [m[0], 0.4, m[2]], 9, '#0a2028', 0.5, 'source-over'); world4(items, b, P, B, T, { at: [0, 0, 0] }, { u: rise(t, 1.1, 3), moon: m, hop, tilt, moonS: 5.7 + 5.8 * rise(T, 91.3, 93) + 8 * rise(T, 98.4, 100.2) }); sea4(items, b, P, B, T, rise(t, 1.1, 3));
      const q = P.proj([m[0], 0, m[2] + 120]); if (q && T > 93) lay(b, () => { for (let k = 0; k < 9; k++) { const z = P.proj([m[0] + 3 * sin(T + k * 2), 0, 130 + k * 46]); if (z) { b.fillStyle = rgba('#e8f4ff', 0.3); b.fillRect(z[0] - 13 * P.f / z[2], z[1], 26 * P.f / z[2], 2.2 * P.f / z[2]); } } }); }
    if (i === 4) { const st = rise(t, 1, 4.2); if (t < 3) { const a = 1 - rise(t, 1.4, 2.6); b.save(); b.globalAlpha *= a; const it = []; silk(it, b, P, restRibbon().map(p => [p[0] * k0, 1 + p[1] * 0.2 + st * 40, p[2] * k0]), 26 * k0, ['#ffb0dc', '#e0408c', '#8a1f58']); paint(it); b.restore(); } world5(items, b, P, B, T, { at: [0, 0, 0] }, { u: st, snake: rise(T, 102, 110.4) * 0.999, gem: rise(T, 101.8, 102.6) * 1.4 }); town5(items, b, P, B, T, st); farWood(items, b, P, T, st, 4, LITE ? 60 : 120, 0, (x, z) => (abs(x) < 58 && z < 0) || taken5(x, z)); }
    b.save(); b.globalAlpha *= [rise(t, 1, 1.7), 1, 1, rise(t, 0.8, 1.6), rise(t, 1, 1.7)][i]; paint(items, P); b.restore();
    if (i === 1) mist(b, P, T, [[-90, 10, 70, 46, 0], [80, 12, 90, 50, 1], [0, 8, 130, 60, 2], [-130, 6, -10, 34, 3], [130, 6, -20, 34, 4]], 0.28 * g);
    if (i === 0 || i === 3) for (let k = 0; k < 6; k++) { const a = T * 0.35 + k * 1.05, p = P.proj([130 * cos(a), 62 + 10 * sin(k * 3 + T * 0.5), 130 * sin(a)]); if (p && g > 0.85 && i === 0) { b.save(); b.globalAlpha *= rise(g, 0.85, 1); const w = 5 * P.f / p[2], f = 0.6 * sin(T * 7 + k); line(c, [[p[0] - w, p[1] - w * f], [p[0] - w * 0.3, p[1] - w * 0.1], [p[0], p[1] + w * 0.12], [p[0] + w * 0.3, p[1] - w * 0.1], [p[0] + w, p[1] - w * f]], '#fff6ec', max(1, w * 0.2)); b.restore(); } }
    if (i === 1) shafts(b, X * 0.5, -Y - 60, { angle: PI * 0.62, spread: 0.8, length: 1300, n: 6, width: 150, col: '#fff0c4', a: 0.2 * g, t: T, seed: 4, motes: 0 }); if (i === 1) framed(b, X, Y, T, '#1c5a40', rise(t, 3, 5)); if (i === 4) framed(b, X, Y, T, '#2a5a3c', rise(t, 4, 5.6) * (1 - rise(t, 7, 8.4)), -1); if (i === 3) framed(b, X, Y, T, '#0c2a38', rise(t, 4, 6), 1);
  }
  const keel = sorted('keel', () => join(lathe0([[70, -16], [90, -3], [92, 0]], less(36, 20), mats.matte('#a8785c')), lathe0([[0, -20], [70, -16]], less(36, 20), mats.matte('#7a5444'))));

  // ---- Everything on the mat at once, and then the roof. ----
  const camWide = shots([[111, [-760, 260, -420], [-60, 60, 40], 700], [113.6, [-260, 230, -900], [0, 80, 40], 680], [117.5, [330, 330, -960], [0, 150, 60], 660]]);
  const camBreak = shots([[117.4, [-520, 90, -900], [60, 560, 120], 560], [120, [-420, 110, -860], [20, 470, 60], 560], [123.4, [-300, 170, -800], [0, 330, 40], 580]]);
  const camPull = shots([[123.4, [620, 300, -900], [0, 210, 120], 640], [128, [380, 260, -1060], [0, 270, 120], 620]]);
  const camDrop = shots([[128, [-250, 60, -760], [40, 330, 120], 560], [134, [-700, 70, -560], [-60, 330, 160], 540]]);
  const PRESS = [40, 150, 170], FEET = [[430, 10, 560], [-370, 10, 560], [-360, 25, -210], [440, 10, -210]];
  const shakeAt = T => { const s = (h, k) => { const v = T - h; return v > 0 && v < 1.4 ? k * Math.exp(-v * 3.4) * sin(v * 34) : 0; }; return s(118, 9) + s(130.9, 7) + s(131.5, 5); };
  // How far each world still stands during the theft, and the kit it falls back into.
  const FALL = [121.6, 124.5, 125.2, 125.9, 126.6], stands = (T, i) => 1 - rise(T, FALL[i], FALL[i] + 1.7);
  const pressY = T => 1420 - (1420 - PRESS[1]) * rise(T, 126.6, 131.4) + 1500 * (1 - rise(T, 125.8, 127.8));
  function theft(b, c, T, X, Y) {
    const cut = T < 117.4 ? 0 : T < 123.4 ? 1 : T < 128 ? 2 : 3, P0 = [camWide, camBreak, camPull, camDrop][cut](T, [0.86, 0.9, 0.95, 0.95][cut]), sh = shakeAt(T), P = P0, items = [], hole = rise(T, 117.8, 118.5), dark = rise(T, 118, 127), lamp = i => clamp(0.6 - dark * 0.6 - (i === 4 ? hole : 0) + 0.05 * hole * sin(T * 3 + i), 0, 1), lit = 0.6 * (1 - 0.86 * dark);
    b.save(); c.save(); b.translate(sh * 0.6, sh); c.translate(sh * 0.6, sh);
    const g1 = rise(T, 119, 120.6), grab = T < 121.4 ? 0 : 1, lift = rise(T, 121.6, 125.4), up1 = lift * 620 + 900 * rise(T, 124.7, 126.4), rubyAt = [0, 190 + up1, 0], pts = [{ at: grab ? rubyAt : [0, 190, -20], col: GEM[0], power: 1.4 * (1 - 0.6 * lift), reach: 320 }]; if (T > 126) pts.push({ at: [PRESS[0], pressY(T) + 90, PRESS[2] - 330], col: '#ff7a2a', power: 1.3 * rise(T, 127, 129), reach: 360 });
    const B = hallB(P, { lit, pts }); hall(items, b, P, X, Y, T, B, { lit, lamp, hole });
    const up = 1 - 0.0 * lift, capY = 10 + CAGE; caustic(b, P, [0, 11, 0], 520, 0, T, 1 - lift); if (hole > 0) { lay(b, () => spill(b, P, [20, 11, 60], 520, '#8fa8ff', 0.34 * hole)); }
    // The five worlds in small, or what is left of them.
    const drop = kitFall(T), back = 1 - rise(stands(T, 0), 0.02, 0.3); kit(items, b, P, B, T, [0, 1, 2, 3, 4].filter(i => stands(T, i) > 0.02 || drop[i])); for (const i of [1, 2, 3, 4]) { const w = stands(T, i), n0 = items.length; if (i !== 3 && w > 0.02 && w < 0.3 && !drop[i]) { kit(items, b, P, B, T, [0, 1, 2, 3, 4].filter(k => k !== i)); dimmed(items, b, n0, 1 - rise(w, 0.05, 0.3)); } } if (back > 0 && back < 1) put(items, b, P, coil(), { at: SPOT[0] }, B, { alpha: back, free: 1, bias: 260 }); for (const i of five) { const u = stands(T, i); if (u > 0.02) { const q = SPOT[i], v = { u: 0.02 + 0.98 * u, gem: 0.0001 }; if (i === 0) v.gem = 0; if (i === 2) { v.hoopAt = [0, 112, 20]; v.sun = u; v.gem = 0; v.hoop = 1; } if (i === 3) v.moon = [2, 104, 14]; if (i === 4) { v.snake = 0.96 * u; v.gem = 0; v.trees = 1; } spill(b, P, [q[0], 10.4, q[2]], 160 + 60 * u, [LANDS[0][0], LANDS[1][0], LANDS[2][0], '#1f7a98', LANDS[4][0]][i], 0.85 * u, 'source-over'); const n0 = items.length; asToys(() => WORLD[i](items, b, P, beams(lamps({ ...LIGHTS[i], haze: null, sun: { ...LIGHTS[i].sun, power: LIGHTS[i].sun.power * (0.25 + 0.75 * u) } }), P.pos), T, { at: q, scale: 1 + 0.45 * u }, { ...v, far: 0, gem: 0 })); dimmed(items, b, n0, rise(u, 0.02, 0.2)); } }
    drop.forEach((f, i) => { const n0 = items.length; if (f) { f(items, b, P, B); dimmed(items, b, n0, 1 - rise(stands(T, i), 0.05, 0.3)); } });
    bars(items, b, P, B); benchBot(items, b, P, B, { bf: -0.25 * rise(T, 118, 119) + 0.5 * rise(T, 126, 130) + 0.1 * sin(T * 1.7), bs: 0.2 * sin(T * 0.9), yaw: -PI / 2 });
    const held = []; if (T > 118.6 && T < 126.4) { const y = T < 121.4 ? lerp(1300, 300, rise(T, 118.8, 121)) : 300 + up1; claw(held, b, P, B, T, [0, HY - 4, 0], [0, y, 0], T < 121.4 ? 0.95 - 0.75 * rise(T, 121, 121.4) : 0.2, 1.25, T * 0.25); if (grab) { const p = [0, y - 110, 0]; held.push({ d: depthKey(P, p), at: p, box: small(P, gemBox(P, 0, p, RUBY), p, 6), draw: () => gem(b, P, 0, p, RUBY, T, { spin: 121.4 * 0.32 + 0.6 * lift }) }); } }
    // While the claw is in the cage its parts belong among the posts.
    const inside = T > 119.9 && T < 125.4; if (!inside) for (const q of held) items.push(T < 120 || T > 124 ? { ...q, draw: () => throughHole(b, P, q.draw) } : q);
    lockAt(items, b, P, B, T, { ruby: grab ? 0 : 1, fall: rise(T, 125.4, 126.2), guests: inside ? held.map(q => [q.at, T > 124 ? () => throughHole(b, P, q.draw) : q.draw]) : [] });
    for (let i = 1; i < 5; i++) { const q = STANDS[i], h = 122.9 + i * 0.7, u = clamp((T - h) / 2.6, 0, 1), k = u * u * (3 - 2 * u), a = i * 1.7 + 5 * k, r = 150 * sin(k * PI), p = add(mid([q[0], 82, q[2]], [60, 1240, 90], k), [r * cos(a), 0, r * sin(a)]); put(items, b, P, standMesh(), { at: q }, B); if (u < 1) items.push({ d: depthKey(P, p) - 20, draw: () => { const a1 = 1 - rise(u, 0.8, 0.97); gem(b, P, i, p, 0.34, T, { spin: T * 0.4 + 5 * k, a: a1 }); if (u > 0) run1(b, P, Array.from({ length: 9 }, (_, j) => { const w = max(0, k - 0.02 * (8 - j)), e = i * 1.7 + 5 * w, s = 150 * sin(w * PI); return add(mid([q[0], 82, q[2]], [60, 1240, 90], w), [s * cos(e), 0, s * sin(e)]); }), 1, GEM[i], 5, 0.5 * a1); } }); }
    if (T > 125.8) { const y = pressY(T), n0 = items.length, down = rise(T, 129.4, 131.2); press(items, b, P, B, T, { at: [PRESS[0], y, PRESS[2]] }, { gems: [1, 1, 1, 1, 1], smoke: down, heat: 0.75 + 0.25 * sin(T * 1.3), feet: FEET.map((f, k) => { const u = rise(T, 129 + k * 0.45, 130.9 + k * 0.45); return [lerp(PRESS[0] + sign(f[0]) * 230, f[0], u), max(f[1], lerp(y - 200, f[1], u)), lerp(PRESS[2] + (k < 2 ? 200 : -200), f[2], u)]; }) }); if (T < 129.2) { for (const q of items.splice(n0)) items.push({ ...q, draw: () => throughHole(b, P, q.draw) }); dimmed(items, b, n0, rise(T, 125.8, 126.5)); } }
    judges(items, b, P, B, T, { mode: i => T < FALL[i] + 0.8 ? 'shape' : 'off', pose: i => blendP(KP.look(), T < 117.6 ? KP.cheer(T + i) : KP.gasp(), T < 117.6 ? rise(T, 112 + i * 0.3, 113 + i * 0.3) * (1 - rise(T, 116.6, 117.4)) : rise(T, 118, 118.6)), hop: i => -30 * rise(T, 128 + i * 0.2, 129 + i * 0.2) });
    // Boards and dust from the roof.
    for (let i = 0; i < (LITE ? 12 : 22); i++) { const v = T - 117.9 - 0.5 * noise(i), a = i * 2.4, r = 90 + 260 * noise(i + 4); if (v < 0) continue; const fall = max(12, 1040 - 620 * v * v), p = [20 + r * cos(a) + 40 * v * cos(a), fall, 60 + r * sin(a)], still = fall <= 12; if (still && v > 1.32) p[0] = 20 + r * cos(a) + 40 * 1.3 * cos(a); put(items, b, P, plank(), { at: p, turn: still ? [0, i, 0] : [v * 3 + i, i, v * 2], scale: 0.7 + 0.8 * noise(i + 8) }, B); }
    paint(items, P); const du = T - 118.2; if (du > 0 && du < 7) for (let i = 0; i < 12; i++) { const a = i * 0.52, p = P.proj([20 + (260 + 130 * du) * cos(a), 40 + 40 * noise(i) + 14 * du, 60 + (240 + 120 * du) * sin(a)]); if (p) billow(b, dustP()[i % 3], p[0], p[1], (110 + 60 * du) * P.f / p[2], 0.2 * rise(du, 0.4, 1.2) * (1 - rise(du, 2.5, 7)), i); }
    specks(c, P, T, 40, '#ffe9c4', 0.5 * (1 - dark)); b.restore(); c.restore();
  }
  const plank = lazy(() => block0(130, 8, 24, mats.paint('#7a5a40'), { bevel: 1 })), dustP = lazy(() => [0, 1, 2].map(i => puff(i + 60, { hi: '#d8c8b0', mid: '#8a7a70', lo: '#4a4250', size: 128 })));
  // The cage once the ruby is out of it: lid and key come down on the mat and stay there.
  const LIDREST = [-590, 10, 330];
  function lockAt(items, c, P, B, T, o) {
    const f = o.fall || 0, y = 10 + CAGE; among(items, c, P, cageBroken(f), { at: [0, y, 0] }, B, [...(o.guests || []), ...(o.ruby ? [[[0, y - 150, 0], () => gem(c, P, 0, [0, y - 150, 0], RUBY, T)]] : [])]);
    const q = mid([0, y, 0], LIDREST, f), h = 160 * sin(f * PI), at = add(q, [0, h, 0]), R = turn(1.2 * sin(f * PI), 0.5 * f, 0); put(items, c, P, lidMesh(), { at: add(at, [0, -8 * (1 - f), 0]), R }, B, { bias: 60 }); const ky = add(at, app(R, [0, 14, 0]));
    items.push({ d: depthKey(P, ky) - 90, draw: () => drawKey(c, P, { at: add(ky, app(R, [0, -250 * KS, 0])), R: mul(R, turn(0, PI / 2, 0)), s: KS }, B, 1, 250) }); return ky;
  }
  const cageBroken = f => { const M = cageMesh(), w = f * f; return f <= 0 ? M : { V: M.V.map(v => { const u = clamp((v[1] + CAGE) / CAGE, 0, 1), k = 1 + 0.9 * u * u * w; return [v[0] * k, v[1] - 70 * u * u * w, v[2] * k]; }), F: M.F }; };
  // The moment each world is kit again, that piece has a little fall of its own.
  function kitFall(T) {
    const off = [];
    { const v = T - (FALL[1] + 1.3); if (v > -0.05 && v < 90) off[1] = (items, c, P, B) => CLUBS.forEach(([x, z], k) => { const u = clamp((v - 0.12 * k) / 0.7, 0, 1), a = PI / 2 * u * u * (1 + 0.12 * sin(u * PI)), d = k * 1.25; put(items, c, P, clubMesh(), { at: mid(add(SPOT[1], [x + 12 * u * sin(d), 14 * sin(a), z + 12 * u * cos(d)]), add(CLUBFLOOR[k], [0, 0, 0]), rise(T, 130.6 + 0.1 * k, 133)), R: mul(turn(0, d + 6 * (1 - rise(T, 130.6 + 0.1 * k, 133)) * (T > 130.6 ? 1 : 0), 0), turn(a, 0, 0)) }, B); }); }
    { const v = T - (FALL[2] + 1.3); if (v > -0.05) off[2] = (items, c, P, B) => { put(items, c, P, hoopStand(), { at: SPOT[2] }, B); hoopSpin(items, c, P, B, mid(add(SPOT[2], [-20, 0, -100]), [180, 10, -440], rise(v, 0.2, 3)), v, 3.6); }; }
    { const v = T - (FALL[3] + 1.3); if (v > -0.05) off[3] = (items, c, P, B) => { const p = ballRoll(v); put(items, c, P, ballMesh(), { at: p, turn: [0, 0, (440 - p[0]) / 44] }, B); under1(c, P, p, 46); }; }
    return off;
  }
  const under1 = (c, P, p, r) => spill(c, P, [p[0], 10.8, p[2]], r * 1.3, '#0a0818', 0.45, 'source-over');
  // A hoop that comes down on its edge and rings itself flat, faster and faster and lower.
  function hoopSpin(items, c, P, B, at, v, len) { const u = clamp(v / len, 0, 1), lean = PI / 2 * (1 - pow(1 - u, 1.6)), a = 5 * v + 16 * u * u * v * 0.6; const R = mul(turn(0, a, 0), mul(turn(lean * 0.985, 0, 0), turn(0, 0, -a))); put(items, c, P, hoopMesh(), { at: add(at, [0, max(6, 92 * cos(lean)), 0]), R }, B); }
  // The ball rolls all the way over to the bench.
  const ballRoll = v => { const u = clamp(v / 6.4, 0, 1), k = u * (2 - u); return [lerp(440, -790, k), 54 + (v < 1.2 ? 90 * abs(cos(v * 5.2)) * Math.exp(-v * 2.4) : 0) - 10 * rise(k, 0.82, 0.86), lerp(-150, -60, k) - 130 * sin(k * PI)]; };
  function act2(b, c, T, X, Y) { if (T < C2.wide) { let i = 4; while (T < W2[i]) i--; event(b, c, T, X, Y, i); } else theft(b, c, T, X, Y); }
  // ================= Act 3: a floor routine for two legs and a spine. =================
  const C3 = { fall: 137.2, crawl: 138.5, freeze: 141.9, crawl2: 144.4, stand: 147, legs: 149, jump: 151.7, on: 152.5, open: 159.8, ball: 161.4, volley: 171.3, clubs: 172.6, up: 174.4, down: 180.6, hoop: 182, whirl: 184.2, fling: 188.8, ribbon: 190.4, turns: 192.2, needle: 196, whip: 198.6, rope: 200.2, taut: 203.4, pull: 205.2, gone: 209, wheel: 209.4, prep: 211.8, punch: 216.6, sky: 217.5, back: 220.2, land: 221.4, score: 223, fix: 229.5, ten: 231 };
  const FREED = [207.4, 180, 190, 171.9, 199.6]; // when each gem gets out of the machine
  const HOME = [[-1160, -270, 2.9], [-1160, 620, 3], [1170, 420, 3], [1190, -430, 2.7], [0, 1345, 2.5]], RUBYREST = [478, 58, 330];
  // ---- The inchworm. ----
  function inch(T, t0, p0, yaw, per = 0.74) { const n = max(0, (T - t0) / per), k = floor(n), f = n - k, e = u => u * u * (3 - 2 * u), h = f < 0.5 ? lerp(0.14, 1.3, e(f * 2)) : lerp(1.3, 0.14, e(f * 2 - 1)), D = 88, go = D * (k + (f < 0.5 ? e(f * 2) : 1)); return { ...REST, x: p0[0] - sin(yaw) * go, z: p0[1] - cos(yaw) * go, yaw, pitch: -PI / 2 + h, bf: 2 * h }; }
  const YAW1 = -PI / 2 - 0.0, crawl1 = T => inch(T, C3.crawl, [-930, -6], YAW1), crawl2 = T => inch(T, C3.crawl2, [250, -370], YAW1), STAY = crawl1(C3.freeze), COME = crawl2(C3.stand);
  const JUMPX = 790, JZ = -370;
  // ---- Everything it does on two legs, line by line. Angles in radians. ----
  const LOOK = 1; // the side its new foot is on
  const ROUTINE = moves([
    [152.5, { x: JUMPX, z: JZ, yaw: 0, La: 0.05, Ra: 0.05, Lk: 0.1, Rk: 0.1 }], [152.8, { La: 0.85, Ra: 0.85, Lk: 1.65, Rk: 1.65, bf: 0.55 }], [153.4, { La: 0.1, Ra: 0.1, Lk: 0.2, Rk: 0.2, bf: -0.1 }],
    [153.9, { Lo: -0.2, Ro: -0.22, La: 0.5, Ra: 0.35, Lk: 0.9, Rk: 0.7, bs: 0.25, roll: 0.06 }], [154.5, { Lo: 0.5, Ro: 0.42, La: 0.1, Ra: 0, Lk: 0.1, Rk: 0.1, bs: -0.2, roll: -0.05 }], [155.1, { Lo: 1.12, Ro: 1.08, bf: 0.7, bs: 0 }], [155.7, { bf: -0.35, Lo: 1.18, Ro: 1.16 }], [156.5, { Lo: 0.02, Ro: 0.02, bf: 0.1, roll: 0.1, bs: -0.22 }], [156.9, { roll: -0.08, bs: 0.18 }], [157.3, { roll: 0, bs: 0, bf: 0 }],
    [157.7, { La: 1.55, Lk: 0.02, bf: 0.1 }], [158.1, { La: 0, Lk: 0.05 }], [158.5, { Ra: 1.9, Rk: 0.02, bf: -0.1 }], [158.95, { Ra: 0, Rk: 0.05, bf: 0.35 }], [159.5, { bf: 0.4, bs: 0.1 }], [160, { La: 0.5, Lo: 0.12, Lk: 0, bf: -0.75, bs: 0, Ra: -0.06, Rk: 0 }], [161.3, { bf: -0.8 }],
    // 1. The ball: a run, two split leaps, and a little football.
    [161.8, { yaw: PI / 2, La: 0, Lo: 0.05, bf: 0.15, x: JUMPX - 20 }], [163, { x: 430, z: -350, bf: 0.12 }], [163.25, { La: 1.2, Ra: -0.9, Lk: 0.3, Rk: 0.3, bf: -0.1 }], [163.6, { x: 200, La: 1.52, Ra: -1.5, Lk: 0, Rk: 0, bf: -0.5 }], [164.05, { x: 10, La: 0.7, Ra: -0.9, Lk: 0.5, Rk: 0.7, bf: 0.1 }], [164.7, { x: -140, La: -0.8, Ra: 1.1, Lk: 0.3, Rk: 0.2 }], [165.05, { x: -290, La: -1.5, Ra: 1.52, Lk: 0, Rk: 0, bf: -0.55 }], [165.5, { x: -440, La: -0.7, Ra: 0.6, Lk: 0.6, Rk: 0.5, bf: 0.2 }], [166, { x: -500, z: -330, La: 0, Ra: 0.05, Lk: 0.25, Rk: 0.1, bf: 0.35, Lo: 0.05, Ro: 0.05 }],
    [166.45, { x: -520, z: -310, Ra: 0.75, Rk: 0.12, La: -0.12, Lk: 0.35, bf: 0.5 }], [166.95, { Ra: 0.1, Rk: 0.3, bf: 0.45 }], [167.25, { Ra: 0.5, Rk: 0.7 }], [167.45, { Ra: 1.0, Rk: 0.25, bf: 0.15 }], [167.8, { Ra: 0, Rk: 0.1, La: 0, Lk: 0.1 }], [168.25, { La: 1.35, Lk: 1.45, bf: 0.05 }], [168.6, { La: 0, Lk: 0.1 }], [169.05, { Ra: 1.05, Rk: 0.5, bf: 0.1 }], [169.4, { Ra: 0, Rk: 0.1, bf: 0 }], [169.75, { bf: 0.03, La: 0.35, Ra: 0.35, Lk: 0.75, Rk: 0.75 }], [170, { La: 0, Ra: 0, Lk: 0.05, Rk: 0.05, bf: 0, yaw: PI / 2 }], [170.3, { La: 0.55, Lk: 1.75, Lo: 0.4 }], [170.95, { yaw: PI / 2 - tau, La: 0.4, Lk: 1.6 }], [171.1, { La: -0.9, Lk: 1.2, Lo: 0.25, bf: 0.15, yaw: -1.9 - tau * 0.55 + PI }], [171.3, { La: 1.25, Lk: 0.05, bf: -0.35, yaw: -2.05 - tau * 0.5 + PI }], [171.75, { La: 1.6, bf: -0.5 }], [172.3, { La: 0, Lk: 0.1, Lo: 0.05, bf: 0.1, yaw: -PI - 0.9 }],
    // 2. The clubs: a stamp that makes them jump, over on to its head, and its feet do the rest.
    [172.9, { x: -390, z: -330, yaw: -PI - 0.9 }], [173.15, { x: -370, z: -350, yaw: -tau, Ra: 1.15, Rk: 1.3 }], [173.42, { Ra: 0.1, Rk: 0.1, bf: 0.3, La: 0.15, Lk: 0.4 }], [173.75, { pitch: -1.0, bf: 0.5, Ra: -0.7, La: 0.3, Lk: 0.1, x: -350, z: -390 }], [174.1, { pitch: -2.2, bf: 0.3, Ra: -0.9, La: 0.1, z: -420 }], [174.5, { pitch: -PI, bf: 0, Ra: 0, La: 0, z: -430, x: -340, Rk: 0.5, Lk: 0.5 }], [178.7, { pitch: -PI }], [180.5, { pitch: -PI, Ra: 0.1, La: 0.1, Rk: 0.1, Lk: 0.1 }], [180.85, { pitch: -PI - 0.9, La: 0.9, Ra: -0.2, bf: -0.5, z: -450 }], [181.25, { pitch: -PI - 2.2, La: 0.9, Ra: 0.2, bf: -0.7, z: -500 }], [181.7, { pitch: -tau, La: 0, Ra: 0, bf: 0.1, Lk: 0.2, Rk: 0.2, z: -500, x: -330 }],
    // 3. The hoop.
    [182.1, { yaw: -tau - PI / 2, bf: 0.1 }], [183.2, { x: 160, z: -440 }], [183.5, { yaw: -tau, x: 180, z: -440, La: 0.35, Lk: 0.4, bf: 0.5 }], [183.9, { La: 0.1, Lk: 0.1, bf: 0.1, Lo: 0.16, Ro: 0.16 }], [184.4, {}], [187.6, {}], [188.3, { bf: 0, Lo: 0.05, Ro: 0.05, La: 0.5, Ra: 0.5, Lk: 1.0, Rk: 1.0 }], [188.75, { La: 0, Ra: 0, Lk: 0, Rk: 0, bf: -0.35 }], [189.1, { bf: 0.75, La: 0.2, Lk: 0.4 }], [189.8, { bf: 0.1, La: 0, Lk: 0.05 }],
    // 4. The ribbon: turns on one leg, then the needle.
    [190.5, { x: 150, z: -470, bf: 0.45, La: 0.4, Lk: 0.2 }], [191, { La: 0.1, bf: 0.1, Lk: 0.05, x: 90, z: -470 }], [191.6, { x: 20, z: -470, pinR: 1, Lo: 0.9, La: 0, bf: 0, Ra: 0, Rk: 0.05 }], [192, { Lo: 1.45, Rk: 0.5, bs: 0, yaw: -tau + 0.35 }], [192.35, { Rk: 0, Lo: 1.5, yaw: -tau - 0.5 }], [192.75, { yaw: -tau - PI, Lo: 0.95, La: 0.75, Lk: 2.0 }], [193.2, { yaw: -tau * 2, Lo: 1.5, La: 0.1, Lk: 0 }], [193.55, { yaw: -tau * 2 - 1.6, Lo: 1.5, Rk: 0.35 }], [193.9, { yaw: -tau * 2.5, Lo: 0.95, La: 0.75, Lk: 2.0, Rk: 0 }], [194.3, { yaw: -tau * 3, Lo: 1.5, La: 0.1, Lk: 0 }], [194.6, { yaw: -tau * 3 - 1.6, Rk: 0.35 }], [194.9, { yaw: -tau * 3.5, Lo: 0.95, La: 0.75, Lk: 2.0, Rk: 0 }], [195.5, { yaw: -tau * 4.5, Lo: 0.95, La: 0.75, Lk: 2.05 }], [196.1, { yaw: -tau * 5 - PI / 2, Lo: 0.1, La: -0.3, Lk: 0.3 }], [196.9, { pitch: -tau - 0.75, La: -1.5, Lk: 0, bf: 0.2, Ra: 0.75, yaw: -tau * 5 - PI / 2 }], [197.6, { pitch: -tau - 1.5, La: -1.55, bf: 0.35, Ra: 1.5 }], [198.5, { pitch: -tau - 1.52, La: -1.6, bf: 0.4, Ra: 1.52 }], [198.95, { pitch: -tau - 0.4, La: -0.9, Lk: 0.6, bf: -0.1, Ra: 0.4 }], [199.2, { pitch: -tau, La: 1.6, Lk: 0, bf: -0.55, Ra: 0, yaw: -tau * 5 - PI * 0.6 }], [199.6, { La: 1.75 }], [200.2, { La: 0, Lk: 0.05, bf: 0.1, pinR: 0, yaw: -tau * 5 - PI * 0.6 }],
    // 5. The rope: hook it, throw it, and pull.
    [200.7, { yaw: -tau * 5 + PI / 2 - tau, bf: 0.15, x: -20, z: -455 }], [201.7, { x: -400, z: -420, bf: 0.3 }], [202, { La: 0.55, Lk: 0.1, x: -420, bf: 0.5 }], [202.35, { La: -1.1, Lk: 1.2, bf: 0.5 }], [202.7, { La: 1.6, Lk: 0, bf: -0.4, yaw: -tau * 6 - 2.0 + tau }], [203.1, { La: 0.1, Lk: 0.1, bf: 0.1, yaw: -tau * 6 + PI / 2 }], [203.5, { x: -500, z: -430, bf: 0.7, pitch: -tau - 0.5 }], [205, { x: -540, pitch: -tau - 0.72, bf: 0.8 }], [205.25, { x: -580, pitch: -tau - 0.3, bf: 0.4 }], [205.6, { x: -650, pitch: -tau + 0.35, La: 1.2, Ra: 1.3, Lk: 0.3, Rk: 0.5, bf: 0.5 }], [206.1, { x: -650, pitch: -tau + 0.15, La: 1.62, Ra: 1.55, Lo: 0.25, Ro: 0.25, Lk: 0.05, Rk: 0.05, bf: -0.4, yaw: -tau * 6 - 1.2 }], [207.6, { bf: -0.9, bs: 0.15 }], [208.4, { bf: 0.3, La: 1.7, Ra: 1.7, Lk: 2.1, Rk: 2.1, pitch: -tau - 0.2 }], [209, { La: 0.05, Ra: 0.05, Lk: 0.1, Rk: 0.1, pitch: -tau, bf: -0.1, Lo: 0.05, Ro: 0.05, bs: 0 }], [211.2, { x: -650 }],
    // 6. The last tumble, corner to corner, by way of the roof.
    [211.8, { x: -540, z: -500, yaw: -tau * 6 - 2.4, bf: 0, La: 0, Ra: 0 }], [212.5, { bf: -0.35, La: 0.25 }], [212.9, { bf: 0.2, La: 0 }], [214.4, { x: -300, z: -240, bf: 0.15 }], [214.7, { x: -245, z: -180, La: 0.9, Ra: -0.6, bf: 0.4, pitch: -tau - 0.4 }], [215.1, { x: -160, z: -90, pitch: -tau - 2.6, La: 0.5, Ra: -0.5, bf: 0 }], [215.5, { x: -80, z: -5, pitch: -tau * 2, La: 0.3, Ra: 0.3, Lk: 0.5, Rk: 0.5, bf: 0.2 }], [215.95, { x: 0, z: 75, pitch: -tau * 2 - 2.9, La: 0.1, Ra: 0.1, Lk: 0.1, Rk: 0.1, bf: -0.4 }], [216.4, { x: 50, z: 130, pitch: -tau * 3 + 0.15, La: 0.3, Ra: 0.3, Lk: 0.6, Rk: 0.6, bf: 0.3 }], [216.65, { x: 60, z: 140, pitch: -tau * 3, La: 0.85, Ra: 0.85, Lk: 1.6, Rk: 1.6, bf: 0.5 }], [216.95, { La: 0, Ra: 0, Lk: 0, Rk: 0, bf: -0.2 }], [217.6, { x: 90, z: 175 }], [219.6, { x: 180, z: 290, bf: -0.35, pitch: -tau * 5 }], [220.6, { x: 390, z: 385, pitch: -tau * 5 - 0.2, bf: 0.1, yaw: -tau * 6 - PI }], [221.4, { x: 470, z: 420, pitch: -tau * 5, La: 0.25, Ra: 0.1, Lk: 0.3, Rk: 0.3, Lo: 0.1, Ro: 0.36 }],
    [221.75, { La: 1.0, Ra: 0.8, Lk: 1.8, Rk: 1.6, bf: 0.85, Lo: 0.14, Ro: 0.42 }], [222.4, { La: 0.1, Lk: 0.3, Ra: 0, Rk: 0.05, bf: -0.1, roll: 0.07, Ro: 0.46 }], [222.8, { roll: -0.07, bs: 0.15 }], [223.2, { roll: 0.03, bs: -0.06, bf: -0.35 }], [223.7, { roll: 0, bs: 0, bf: -0.45 }], [227.2, { bf: -0.4 }], [227.7, { bf: 0.3, bs: LOOK * 0.4 }], [228.3, { bf: 0.7, bs: LOOK * 3 }], [229.1, { bs: LOOK * 3.1 }], [229.5, { bs: LOOK * 2.7, Ro: 0.47, Lk: 0.3 }], [230.7, { bs: LOOK * 2.4, Ro: 0.05, Lk: 0.05, La: 0.02 }], [231.4, { bs: LOOK * 2, bf: 0.4 }], [232.6, { bs: 0, bf: -0.45 }], [240, { bf: -0.5 }]]);
  // Its time in the air: [from, to, how high its hip rises]. The hip draws a parabola whatever the legs do, so it weighs
  // something.
  const AIR = [[163.18, 164.08, 135], [164.62, 165.55, 150], [216.9, C3.land, 1290]], HOPS = [[214.75, 215.4, 50], [215.6, 216.25, 70]], hipOf = lazy(() => AIR.map(([a, b]) => [a, b].map(t => bodyOf(legPose(t, true)).hip.at[1])));
  // Where it runs: [from, to, strides, how big].
  const RUNS = [[161.9, 163.2, 2.5, 1], [164.05, 164.65, 1, 0.8], [172.3, 172.95, 1, 0.6], [182, 183.3, 2, 0.75], [200.75, 201.7, 2, 0.9], [203.5, 205.15, 5, 0.7], [211.2, 211.85, 1, 0.5], [212.95, 214.55, 3.5, 1]];
  function legPose(T, flat) {
    const p = ROUTINE(T); for (const [a, b, h] of HOPS) if (T > a && T < b) { const u = (T - a) / (b - a); p.lift += 4 * h * u * (1 - u); }
    if (T > 216.9 && T < C3.land) p.yaw += tau * rise(T, 217.8, 220.4);
    for (const [a, b, n, k] of RUNS) { const w = rise(T, a, a + 0.22) * (1 - rise(T, b - 0.2, b)); if (w <= 0) continue; const f = (T - a) / (b - a) * n * tau, g = (d, s) => { const x = sin(f + d), up = max(0, cos(f + d)); p[s + 'a'] = lerp(p[s + 'a'], (0.95 * x + 0.12) * k, w); p[s + 'k'] = lerp(p[s + 'k'], (0.22 + 1.45 * up) * k, w); }; g(0, 'L'); g(PI, 'R'); p.lift += w * 26 * k * abs(sin(f)); p.bs += w * 0.06 * sin(f); }
    // Juggling on its head: the legs pump in turn, each at the moment its club comes down.
    if (T > C3.up && T < 180.5) { const w = rise(T, C3.up, C3.up + 0.4) * (1 - rise(T, 180, 180.5)), f = (T - 174.8) / 0.4; for (const [s, d] of [['L', 0], ['R', 1]]) { const q = ((f + d) % 2 + 2) % 2, k = q < 0.35 ? 0.05 : q < 1.65 ? 0.05 + 0.8 * sin((q - 0.35) / 1.3 * PI) : 0.05; p[s + 'k'] = lerp(p[s + 'k'], k * 1.2, w); p[s + 'a'] = lerp(p[s + 'a'], 0.1 + 0.5 * k, w); p[s + 'o'] = lerp(p[s + 'o'], 0.16, w); } p.bs += 0.05 * w * sin(T * 3); }
    // The hula: the hip goes round and the head stays where it is.
    { const w = rise(T, C3.whirl - 0.3, C3.whirl + 0.4) * (1 - rise(T, 187.6, 188.2)); if (w > 0) { const f = (T - C3.whirl) * tau * 1.45, r = 30 * w; p.x += r * cos(f); p.z += r * sin(f); p.roll += 0.16 * w * cos(f); p.pitch += 0.16 * w * sin(f); p.bs -= 0.34 * w * cos(f); p.bf += 0.34 * w * sin(f); p.La += 0.1 * w * sin(f) + 0.12 * w; p.Ra += 0.1 * w * sin(f) + 0.12 * w; p.Lk += 0.25 * w; p.Rk += 0.25 * w; } }
    p.yaw += tau * rise(T, 175.2, 178.6); // once round on its head, still juggling
    p.bf += 0.03 * sin(T * 2.1);
    if (!flat) AIR.forEach(([a, b, h], i) => { if (T <= a || T >= b) return; const u = (T - a) / (b - a), v = 1 - (2 * u - 1) ** 2, [h0, h1] = hipOf()[i], want = lerp(h0, h1, u) + h * (h > 999 ? pow(v, 0.8) : v); p.lift = 0; p.lift = max(0, want - bodyOf(p).hip.at[1]); });
    return p;
  }
  const HIPUP = (14 + 0) * BS;
  function botAt(T) {
    if (T < C3.fall) { const lk = rise(T, 134.6, 135.4), up = rise(T, 135.8, 136.5); return { J: bodyOf(benchPose({ bf: 0.7 + 0.75 * lk - 1.5 * up, bs: 0.3 * lk * (1 - up), yaw: -PI / 2 }), { legs: 0, y0: 90 }), legs: 0 }; }
    if (T < C3.crawl) { const u = rise(T, C3.fall, C3.fall + 0.75), v = clamp((T - C3.fall) / 0.75, 0, 1), p = { ...REST, x: lerp(BENCH[0], -930, u), z: lerp(BENCH[2], -6, u), yaw: YAW1, pitch: -PI / 2 * v * v + (T > C3.fall + 0.75 ? 0.16 * Math.exp(-(T - C3.fall - 0.75) * 6) * abs(sin((T - C3.fall - 0.75) * 14)) : 0) + 0.14 * rise(T, 138.2, 138.5), bf: (-0.05 - 0.75 * rise(v, 0, 0.4)) * (1 - v) + 0.28 * rise(T, 138.2, 138.5) }; return { J: bodyOf(p, { legs: 0, y0: lerp(90, 2, v * v) }), legs: 0 }; }
    if (T < C3.freeze) return { J: bodyOf(crawl1(T), { legs: 0, y0: 8 }), legs: 0 };
    if (T < C3.crawl2) { const u = rise(T, C3.freeze, C3.freeze + 0.28), v = T - C3.freeze - 0.28, wob = v > 0 ? 0.16 * Math.exp(-v * 3) * sin(v * 22) : 0, p = { ...STAY }; p.pitch = lerp(p.pitch, 0, u) + wob; p.bf = lerp(p.bf, 0, u); const pk = rise(T, 143.7, 144.1); p.bf += 0.5 * pk; p.bs = 0.5 * pk; return { J: bodyOf(p, { legs: 0 }), legs: 0 }; }
    if (T < C3.stand) return { J: bodyOf(crawl2(T), { legs: 0 }), legs: 0 };
    if (T < C3.on) { const u = rise(T, C3.stand, C3.stand + 0.7), p = { ...COME }, j = clamp((T - C3.jump) / (C3.on - C3.jump), 0, 1), co = rise(T, 151.2, 151.55) * (1 - rise(T, 151.6, 151.75)); p.pitch = lerp(COME.pitch, 0, u); p.bf = lerp(COME.bf, 0.12 + 0.5 * swellAt(T, 149.4, 1.6), u) + 1.5 * co - 0.3 * j * (1 - j) * 4; p.pitch -= 0.45 * co; p.x = lerp(COME.x, JUMPX, j); p.z = lerp(COME.z, JZ, j); p.yaw = lerp(YAW1, 0, rise(T, C3.jump, C3.on)); p.bf = lerp(p.bf, 0, rise(T, C3.on - 0.3, C3.on)); p.lift = 315 * j + 4 * 190 * j * (1 - j); return { J: bodyOf(p, { legs: 0 }), legs: 0 }; }
    return { J: bodyOf(legPose(T)), legs: 1, gild: 1 - rise(T, C3.on + 0.5, C3.on + 3.2) };
  }
  const swellAt = (t, a, w) => { const u = (t - a) / w; return u > 0 && u < 1 ? sin(u * PI) : 0; };
  // The two bars leave their posts, stand up, and take a step or two towards it, like a pair of trousers.
  function trousers(items, c, P, B, T) {
    for (const [k, d] of [['L', 1], ['R', -1]]) { const a = barPlace(k), t0 = C3.legs + (k === 'L' ? 0 : 0.25), u = rise(T, t0, t0 + 1.5), hipY = 10 + (THIGH + SHIN + 6) * BS, e = [JUMPX + d * 36 * BS, hipY, JZ], at = add(mid(a.at, e, u), [0, 170 * sin(u * PI), 0]), tap = [150.75, 151.15].reduce((s, h, i) => s + (i === (d > 0 ? 0 : 1) ? 46 * swellAt(T, h - 0.2, 0.4) : 0), 0); const w = rise(T, C3.on - 0.4, C3.on), J = w > 0 ? bodyOf(legPose(C3.on)) : null, near2 = (A, B) => A.map((v, i) => lerp(v, B[i], w)), R1 = turn(-PI / 2 * (1 - rise(T, t0 + 0.3, t0 + 1.4)) + 0.02 * tap / 4, 0, 0), q = { at: add(at, [0, tap, 0]), R: R1 }; barAt(items, c, P, B, k, J ? { at: mid(q.at, J['leg' + k].at, w), R: near2(R1, J['leg' + k].R), Rs: near2(R1, J['shin' + k].R) } : q, rise(T, 147.6, 149.4)); }
  }
  // ---- The ball. ----
  const BENCHB = ballRoll(99), BREST = [-745, 46, -318], tipOf = (T, s, up = 44) => add(bodyOf(legPose(T))['tip' + s], [0, up, 0]), kneeOf = (T, s, up = 60) => { const J = bodyOf(legPose(T)); return add(J['shin' + s].at, [0, up, 0]); }, topOf = T => add(bodyOf(legPose(T)).top, [0, 46, 0]);
  const BALLS = lazy(() => [[166.45, BREST, 0], [166.95, add(tipOf(166.95, 'R'), [-30, -tipOf(166.95, 'R')[1] + 54, 0]), 0], [167.42, tipOf(167.42, 'R', 40), 0], [168.25, kneeOf(168.25, 'L', 62), 330], [169.05, tipOf(169.05, 'R', 42), 260], [169.75, topOf(169.75), 420]]);
  function ballAt(T) {
    if (T < 137.95) return T < 134.5 ? ballRoll(T - (FALL[3] + 1.3)) : BENCHB; if (T < 166.45) { const u = clamp((T - 137.95) / 0.75, 0, 1), v = T - 138.7; return add(mid(BENCHB, BREST, u), [0, 4 * 170 * u * (1 - u) + (v > 0 ? 34 * abs(sin(v * 8)) * Math.exp(-v * 4) : 0), 0]); } const L = BALLS(); if (T < 169.75) { let k = 0; while (T >= L[k + 1][0]) k++; const u = (T - L[k][0]) / (L[k + 1][0] - L[k][0]); return add(mid(L[k][1], L[k + 1][1], u), [0, 4 * L[k + 1][2] * u * (1 - u), 0]); }
    if (T < 170.98) return topOf(T); if (T < C3.volley) { const u = (T - 170.98) / (C3.volley - 170.98); return add(mid(topOf(170.98), tipOf(C3.volley, 'L', 0), u), [0, 60 * u * (1 - u), 0]); }
    const hit = [PRESS[0] - 90, 300, PRESS[2] - 250]; if (T < 171.75) return mid(tipOf(C3.volley, 'L', 0), hit, (T - C3.volley) / 0.45); const v = T - 171.75, u = clamp(v / 2.2, 0, 1); return [lerp(hit[0], -780, u), max(52, 300 + 260 * v - 620 * v * v) + (v > 1.05 ? 50 * abs(sin(v * 4)) * Math.exp(-v * 1.4) : 0), lerp(hit[2], 210, u)];
  }
  // ---- The clubs: up when it stamps, round between its feet, and one by one into the machine. ----
  const CLUBFLOOR = CLUBS.map((_, i) => [-470 + i * 62, 16, -440 + 46 * ((i * 2) % 3)]), GO = [178.8, 179.1, 179.4, 179.7, 180], AIM1 = [[-250, 260, 20], [330, 280, 10], [110, 560, 160], [-10, 430, -95], [-60, 425, -80]];
  function clubAt(i, T) { // where club i is and how it has turned
    const fl = CLUBFLOOR[i], a0 = i * 1.25; if (T < 173.42) return { at: fl, R: mul(turn(0, a0, 0), turn(PI / 2, 0, 0)) };
    const beat1 = 0.4, first = 174.8 + i * beat1, foot = n => { const J = bodyOf(legPose(clamp(n, 174.6, 180.4))), s = Math.round((n - 174.8) / beat1) % 2 ? 'R' : 'L'; return add(J['tip' + s], [0, 20, 0]); };
    const spin = (n, u) => mul(turn(0, a0 + 0.3 * rise(T, 173.42, 173.9), 0), turn(PI / 2 + n * u, 0, 0));
    if (T < first) { const u = (T - 173.42) / (first - 173.42); return { at: add(mid(fl, foot(first), u), [0, 4 * (330 + 60 * i) * u * (1 - u), 0]), R: spin(tau * 2, u) }; }
    if (T < GO[i]) { const per = beat1 * 5, k = floor((T - first) / per), a = first + k * per, b = a + per, u = (T - a) / per; if (b > GO[i]) { const w = clamp((T - a) / (GO[i] - a), 0, 1); return { at: add(mid(foot(a), foot(GO[i]), w), [0, 4 * 230 * w * (1 - w), 0]), R: spin(tau, w) }; } return { at: add(mid(foot(a), foot(b), u), [0, 4 * 360 * u * (1 - u), 0]), R: spin(tau * 2, u) }; }
    const v = (T - GO[i]) / 0.42; if (v < 1) return { at: add(mid(foot(GO[i]), AIM1[i], v), [0, 60 * v * (1 - v) * 4, 0]), R: spin(tau * 2, v) }; const w = T - GO[i] - 0.42, e = AIM1[i], side = e[0] > 40 ? 1 : -1, y = e[1] + 120 * w - 640 * w * w, still = y < 16; const wl = still ? (120 + sqrt(120 * 120 + 4 * 640 * (e[1] - 16))) / 1280 : w; return { at: [lerp(e[0], side * (600 + 26 * i), min(1, wl * 0.9)), max(16, y), lerp(e[2], -560 + i * 120, min(1, wl * 0.9))], R: still ? mul(turn(0, a0 * 2, 0), turn(PI / 2, 0, 0)) : spin(9, w) };
  }
  // ---- The hoop: flat, up its legs, round its hip, up its spine, over the machine. ----
  const HREST = [180, 16, -440];
  function hoopIt(items, c, P, B, T1) {
    const T = T1, spin0 = (C3.fling - C3.whirl) * tau * 1.45 * 1.7; let at = HREST, R = turn(PI / 2, 0, 0), s = 1 + 0.35 * rise(T, 183.5, C3.whirl), last = null; const J = T > 183 ? bodyOf(legPose(min(T, C3.fling))) : null;
    if (T > 183.5 && T < C3.fling + 0.3) { const T = min(T1, C3.fling); const u = rise(T, 183.5, C3.whirl), cl = rise(T, 187.3, 188.6), f = (T - C3.whirl) * tau * 1.45, hip = J.hip.at, si = min(10.99, cl * 11), sp = mid(J.spine[floor(si)].at, J.spine[floor(si) + 1].at, si % 1), q = cl > 0 ? mid(hip, sp, min(1, cl * 4)) : hip, w = 0.17 * u * (1 - cl), r = lerp(16, 60, cl); at = add([lerp(HREST[0], q[0], u), lerp(16, q[1] + 6, u), lerp(HREST[2], q[2], u)], [-(24 + 66 * cl) * cos(f) * u, 0, -(24 + 66 * cl) * sin(f) * u]); R = mul(turn(w * sin(f + 0.5), 0, w * cos(f + 0.5)), mul(turn(PI / 2, 0, 0), turn(0, 0, f * 1.7))); void r; }
    if (T >= C3.fling) { last = at; const a = add(J.top, [0, 10, 0]), on1 = rise(T, C3.fling, C3.fling + 0.3), v1 = min(T - C3.fling, 1.3), u = clamp((T - C3.fling) / 0.95, 0, 1), top = [PRESS[0], 720, PRESS[2]], d = rise(T, C3.fling + 0.95, C3.fling + 1.6); s = lerp(1.35, 3.15, rise(u, 0.2, 1)) - 0.35 * d; at = u < 1 ? add(mid(a, top, u), [0, 4 * 170 * u * (1 - u), 0]) : [PRESS[0], lerp(720, 128, d * d), PRESS[2]]; if (on1 < 1) at = mid(last, at, on1); R = mul(turn(0.25 * on1 * (1 - d) * sin(T * 9), 0, 0.2 * on1 * (1 - d) * cos(T * 9)), mul(turn(PI / 2, 0, 0), turn(0, 0, spin0 + 5 * (v1 - v1 * v1 / 2.6)))); if (T > C3.pull) { const e = pressAt(T); at = mid(at, [e.at[0], e.at[1] - 40, e.at[2]], rise(T, C3.pull, C3.pull + 0.3)); } if (T > C3.gone) return; }
    // Its far half goes behind whatever is inside it and its near half in front.
    const M = hoopMesh(), q = { at, R, scale: s }, big = T > C3.fling + 0.6, cen = big ? [PRESS[0], 300, PRESS[2]] : T > 183.4 && J ? J.hip.at : at, D = depthKey(P, cen), toCam = norm([P.pos[0] - at[0], 0, P.pos[2] - at[2]]), near1 = f => dot(app(R, M.V[f.v[0]]), toCam) > 0; for (const h of [0, 1]) { const H = { V: M.V, F: M.F.filter(f => near1(f) === !!h) }; items.push({ d: D + (h ? (big ? -190 : -70) : big ? 300 : 70), draw: () => paintModel(c, P, H, q, null, { beams: B }) }); }
  }
  // ---- The ribbon follows the foot that has it: its line is where that foot was, a moment ago and a moment before that. ----
  function ribbonIt(items, c, P, T) {
    const n = LITE ? 30 : 50, pts = [], grab = 190.7, end = 200.4, a = 1 - rise(T, end - 0.2, end + 0.6), n0 = items.length; if (T < grab || !a) return false;
    for (let i = 0; i < n; i++) { const u = i / (n - 1), back = 1.5 * u, t = max(grab, T - back), p = bodyOf(legPose(t)).tipL, r = 1 + 0.18 * u, sw = 34 * u; const w = t === grab ? (T - back - grab) : 0; let q = [p[0] + sw * cos(i * 0.62 - T * 7), max(16, p[1] - 190 * u * u + 24 * u * sin(i * 0.7 - T * 6)), p[2] + sw * sin(i * 0.62 - T * 7)]; if (w < 0) q = add(q, [40 * w, 0, 0]); pts.push(q); void r; }
    // The whip: for a moment it reaches all the way to the diamond.
    const k = swellAt(T, 198.9, 1.3); if (k > 0) { const e = [PRESS[0] + 190, 440, PRESS[2] - 200], a0 = pts[0]; pts.forEach((p, i) => { const u = i / (n - 1), q = add(mid(a0, e, u), [0, 120 * sin(u * PI) + 26 * sin(i * 0.5 - T * 9), 26 * cos(i * 0.5 - T * 9)]); pts[i] = mid(p, q, min(1, k * 1.5)); }); }
    silk(items, c, P, pts, 27, ['#ffb0dc', '#e0408c', '#fff0fa'], { up: (u, i) => norm([0.5 * sin(i * 0.5 - T * 5), 1, 0.5 * cos(i * 0.5 - T * 5)]), bias: 6 }); dimmed(items, c, n0, a); return true;
  }
  // ---- The rope: from the coil through the air, three times round the hull, and taut to its ankle. ----
  const ropeAt = T => bodyOf(legPose(T)).tipL;
  function ropeIt(items, c, P, B, T) {
    if (T < 202) return false; const u = rise(T, 202.5, 203.1), R0 = 284, turnsNow = T < C3.pull ? 3 * u : 3 * (1 - rise(T, C3.pull, C3.pull + 0.75)), foot = T < C3.pull + 0.3 ? ropeAt(T) : ropeAt(C3.pull + 0.3), Q = pressAt(T), start = [Q.at[0] - R0 * 0.9, Q.at[1] + 250, Q.at[2] - R0 * 0.44], taut = rise(T, 203.1, C3.taut) * (1 - rise(T, C3.pull, C3.pull + 0.3));
    if (T > C3.pull + 3) return true; const L = [], n = LITE ? 14 : 22; for (let i = 0; i <= n; i++) { const v = i / n, e = T < 202.5 ? add(SPOT[0], [60, 10, 40]) : mid(add(SPOT[0], [60, 10, 40]), start, u), k = T > C3.pull ? rise(T, C3.pull, C3.pull + 0.5) : 0; let p = add(mid(foot, k ? mid(start, [foot[0] + 330, 14, foot[2] + 90], k) : e, v), [0, (1 - taut) * (T < 203.2 ? 230 * sin(v * PI) * u : -0) - (1 - taut) * 60 * sin(v * PI) * rise(T, C3.pull, C3.pull + 0.4), 24 * (1 - taut) * sin(v * 9 + T * 3)]); p[1] = max(16, p[1]); if (taut) p[1] += 3 * taut * sin(T * 60 + v * 9) * sin(v * PI); L.push(p); }
    const cord = (pts, bias) => { for (let i = 0; i < pts.length - 1; i++) { const m = mid(pts[i], pts[i + 1], 0.5); items.push({ d: depthKey(P, m) - bias, draw: () => { const a = P.proj(pts[i]), b = P.proj(pts[i + 1]); if (a && b) { const w = 13 * P.f / a[2]; line(c, [a, b], '#5a1020', w * 1.3); line(c, [a, b], i % 2 ? '#fff0e0' : '#f0364e', w); line(c, [[a[0], a[1] - w * 0.25], [b[0], b[1] - w * 0.25]], rgba(white, 0.35), w * 0.25); } } }); } };
    cord(L, 10); if (turnsNow > 0.02) { const m = Math.ceil(26 * turnsNow), W = Array.from({ length: m + 1 }, (_, i) => { const a = PI + 0.46 + i / 26 * tau + (T > C3.pull ? 0 : 0), h = 250 - i / 26 * 26; return [Q.at[0] + R0 * cos(a), Q.at[1] + h, Q.at[2] + R0 * sin(a)]; }); const cz = depthKey(P, [Q.at[0], Q.at[1] + 200, Q.at[2]]); for (let i = 0; i < m; i++) { const p = mid(W[i], W[i + 1], 0.5); if (depthKey(P, p) > cz - 40) continue; items.push({ d: cz - 262, draw: () => { const a = P.proj(W[i]), b = P.proj(W[i + 1]); if (a && b) { const w = 14 * P.f / a[2]; line(c, [a, b], '#5a1020', w * 1.3); line(c, [a, b], i % 2 ? '#fff0e0' : '#f0364e', w); } } }); } }
    return true;
  }
  // ---- The machine, from the moment it stands in the hall until it is a cabin on the big wheel. ----
  const HURT = [[171.75, 1], [179.22, 0.4], [179.52, 0.4], [179.82, 0.5], [180.12, 0.6], [180.42, 0.8], [190.3, 0.9], [199.5, 0.6]];
  function pressAt(T) {
    const bot = botAt(min(T, C3.pull)).J.hip.at, want = -clamp(atan2(bot[0] - PRESS[0], -(bot[2] - PRESS[2])), -0.75, 0.75), wake = rise(T, 152.6, 154), sweep = T < 146 ? -0.9 + 1.8 * rise(T, 141.6, 144) : 0.9 * (1 - rise(T, 146, 148)); let yaw = lerp(-sweep * 0.7, want, wake), rx = 0, rz = 0, y = PRESS[1] + 10 * sin(T * 1.3);
    for (const [h, k] of HURT) { const v = T - h; if (v > 0 && v < 1.6) { rx += 0.2 * k * Math.exp(-v * 3) * sin(v * 13); y -= 32 * k * Math.exp(-v * 4) * sin(v * 11); } }
    const tie = rise(T, 189.9, 190.5); if (T > C3.taut && T < C3.pull + 0.3) rz = 0.13 * rise(T, C3.taut, C3.pull) * (1 - rise(T, C3.pull, C3.pull + 0.3)); if (T > C3.pull) { const v = T - C3.pull; yaw += min(v * v * 7, 60 + v * 10); y += 60 * rise(v, 0.4, 1.2) + (v > 1.3 ? 330 * (v - 1.3) ** 2 : 0); rx = 0.09 * sin(v * 5) * (1 - rise(v, 1.8, 3)); rz = lerp(0.13, 0.09 * cos(v * 5) * (1 - rise(v, 1.8, 3)), rise(v, 0, 0.3)); } return { at: [PRESS[0], y, PRESS[2]], turn: [rx, yaw, rz], tie };
  }
  function pressIt(items, c, P, B, T) {
    if (T > C3.gone) return; const Q = pressAt(T), v = T - C3.pull, spin = v > 0, feet = FEET.map((f, k) => { const step = 26 * abs(sin(T * 2.2 + k * 1.7)) * rise(T, 153, 154) * (1 - Q.tie) * rise(T % 5, 0, 0.3) * (1 - rise(T % 5, 1.7, 2)); let p = [f[0], f[1] + step, f[2]]; if (Q.tie) p = [lerp(f[0], PRESS[0] + sign(f[0] - PRESS[0]) * 150, Q.tie), lerp(f[1], 10, Q.tie), lerp(f[2], PRESS[2] + sign(f[2] - PRESS[2]) * 150, Q.tie)]; if (spin) { const a = atan2(p[2] - PRESS[2], p[0] - PRESS[0]) - (Q.turn[1] - pressAt(C3.pull).turn[1]), r = 212 + 60 * sin(min(1, v) * PI / 2); p = [PRESS[0] + r * cos(a), Q.at[1] - 140, PRESS[2] + r * sin(a)]; } return p; });
    press(items, c, P, B, T, Q, { gems: five.map(i => T < FREED[i] ? 1 : 0), heat: lerp(0.75 + 0.25 * sin(T * 1.3), 0.35 + 0.15 * sin(T * 3), rise(T, 171.75, 172.2)), smoke: 1 - rise(T, 208, 209), feet });
  }
  // A gem that has got out: over the hall in an arc, to where its world stands up.
  function freed(items, c, P, T, i) {
    const t0 = FREED[i], u = clamp((T - t0) / 1.9, 0, 1); const gone1 = i ? 1 - rise(T, t0 + 1.9, t0 + 2.8) : 1; if (T < t0 || gone1 <= 0) return; const a = sockAt(pressAt(t0), i), h = HOME[i], e = i === 0 ? RUBYREST : [h[0], 150 * h[2], h[1]], k = u * u * (3 - 2 * u), p = u >= 1 ? e : add(mid(a, e, k), [0, 4 * 260 * u * (1 - u), 0]), s = i === 0 ? lerp(0.42, 0.56, k) : lerp(0.42, 0.3, k);
    items.push({ d: depthKey(P, p) - 20, draw: () => { if (u < 1) run1(c, P, Array.from({ length: 10 }, (_, j) => { const w = max(0, u - 0.03 * (9 - j)), g = w * w * (3 - 2 * w); return add(mid(a, e, g), [0, 4 * 260 * w * (1 - w), 0]); }), 1, GEM[i], 6, 0.7 * (1 - u)); gem(c, P, i, p, s, T, i === 0 && u > 0.7 ? { spin: lerp(T * 0.32, 0.5 + 0.1 * sin(T * 0.4), rise(u, 0.7, 1)), tip: lerp(0.12, 1.05, rise(u, 0.7, 1)) } : { spin: T * 0.32 + 5 * u * (1 - u) * (1 - u), a: gone1 }); } }); if (i === 0) { if (u >= 1) { caustic(c, P, [e[0], 11, e[2]], 190, 0, T, 0.9 * rise(T, t0 + 1.9, t0 + 3)); } }
  }
  const lateLit = T => clamp(0.1 + [171.9, 180, 190, 199.6].reduce((s, h) => s + 0.1 * rise(T, h + 0.6, h + 2.4), 0) + 0.5 * rise(T, 209.2, 212), 0, 1);
  // ---- The cameras. ----
  const cams3 = [
    [134, shots([[134, [-620, 130, -330], [-930, 190, 80], 700], [137.2, [-590, 140, -370], [-930, 190, 60], 700], [138.5, [-600, 90, -400], [-850, 80, -50], 700]]), 0.86],
    [138.5, shots([[138.5, [-600, 74, -470], [-760, 70, -60], 720], [C3.freeze, [-420, 84, -520], [-500, 120, -60], 720], [C3.crawl2, [-390, 120, -640], [-480, 210, -40], 720]]), 0.86],
    [C3.crawl2, shots([[C3.crawl2, [400, 80, -860], [420, 80, -340], 740], [C3.stand, [610, 100, -860], [640, 130, -330], 720], [149, [590, 150, -930], [780, 200, -260], 700], [C3.on, [640, 130, -1020], [770, 300, -330], 720], [154, [600, 130, -1060], [780, 310, -340], 740]]), 0.86],
    [154, shots([[154, [540, 150, -1060], [780, 310, -350], 760], [159, [480, 120, -1030], [770, 330, -340], 760], [161.3, [420, 100, -1030], [750, 340, -340], 760]]), 0.86],
    [161.3, shots([[161.3, [330, 140, -1200], [600, 290, -340], 720], [163.6, [140, 120, -1190], [180, 340, -340], 720], [166, [-360, 140, -1130], [-470, 290, -300], 740], [168.5, [-500, 150, -1110], [-540, 360, -290], 740], [170.9, [-580, 140, -1130], [-500, 400, -250], 740], [172.2, [-480, 190, -1280], [-260, 300, -160], 690]]), 0.84],
    [172.2, shots([[172.2, [-560, 170, -1240], [-340, 300, -330], 700], [174.6, [-440, 120, -1330], [-320, 500, -350], 680], [178.4, [-180, 110, -1330], [-290, 540, -340], 680], [180.6, [-140, 180, -1400], [-150, 360, -200], 680], [182, [20, 200, -1330], [-180, 300, -330], 700]]), 0.92],
    [182, shots([[182, [60, 210, -1290], [-90, 290, -380], 700], [183.6, [140, 200, -1190], [170, 310, -400], 720], [187.6, [300, 210, -1130], [180, 350, -400], 740], [189.2, [210, 190, -1330], [120, 440, -180], 680], [190.7, [130, 190, -1330], [70, 340, -200], 680]]), 0.88],
    [190.7, shots([[190.7, [240, 130, -1260], [80, 290, -440], 720], [194, [-40, 100, -1230], [30, 340, -440], 720], [197.6, [-340, 110, -1170], [20, 350, -440], 720], [199.2, [-260, 160, -1330], [80, 370, -300], 690], [200.3, [-200, 180, -1360], [0, 340, -300], 690]]), 0.86],
    [200.3, shots([[200.3, [-140, 180, -1360], [-120, 290, -330], 700], [202.6, [-360, 160, -1330], [-270, 350, -260], 680], [205.2, [-520, 120, -1230], [-360, 330, -200], 680], [207, [-330, 90, -1200], [-110, 440, 0], 600], [C3.wheel, [-240, 80, -1100], [-60, 640, 60], 580]]), 0.86],
    [C3.wheel, shots([
      [C3.wheel, [500, 820, 1560], [-1180, 2230, 5200], 1370],
      [209.96, [500, 820, 1560], [-1080, 2260, 5300], 1710],
      [210.42, [500, 820, 1560], [-819, 1940, 5800], 2600],
      [210.63, [500, 820, 1560], [-605, 1640, 5800], 3140],
      [211.04, [500, 820, 1560], [-550, 1630, 5800], 2690],
      [C3.prep, [500, 820, 1560], [410, 1520, 6200], 1200]
    ]), t => 0.88 - 0.16 * rise(t, 211.04, C3.prep)],
    [C3.prep, shots([[C3.prep, [-640, 160, -1160], [-520, 340, -420], 720], [214.4, [-560, 160, -960], [-250, 320, -160], 720], [216.6, [-380, 120, -640], [50, 350, 130], 660], [217.5, [-340, 80, -560], [60, 920, 150], 560]]), T => lerp(1.35, 1.1, rise(T, 216, 217.5))],
    [C3.sky, shots([[C3.sky, [-240, 1290, -760], [60, 1480, 180], 660], [219, [-160, 1330, -800], [150, 1680, 240], 660], [C3.back, [-80, 1320, -800], [200, 1520, 320], 660]]), 1.2],
    [C3.back, shots([[C3.back, [180, 90, -420], [330, 760, 400], 640], [C3.land, [240, 80, -330], [440, 290, 420], 720], [C3.score, [330, 80, -300], [450, 330, 420], 760]]), 1.25],
    [C3.score, shots([[C3.score, [-520, 194, 610], [-512, 140, 1050], 720], [224.25, [-500, 194, 610], [-506, 140, 1050], 720], [224.75, [-240, 194, 610], [-234, 140, 1050], 720], [225.3, [30, 194, 610], [38, 140, 1050], 720], [225.85, [570, 194, 610], [582, 140, 1050], 720], [226.3, [565, 194, 610], [580, 140, 1050], 720], [226.85, [330, 194, 610], [310, 140, 1050], 770], [227.7, [330, 194, 610], [308, 140, 1050], 770]]), T => lerp(1.8, 1.5, rise(T, 226.35, 227))],
    [227.7, (() => { const near = shots([[227.7, [955, 210, -760], [515, 235, 420], 2050], [229, [950, 204, -760], [512, 205, 420], 2300], [230.8, [846, 192, -750], [470, 160, 420], 2620], [END, [830, 184, -745], [464, 150, 420], 2800]]), far = shots([[227.7, [955, 210, -760], [515, 235, 420], 2050], [229, [950, 204, -760], [512, 215, 420], 2000], [230.8, [846, 192, -750], [470, 226, 420], 1900], [END, [830, 184, -745], [464, 226, 420], 1960]]); return (T, k) => (wide() ? far : near)(T, k); })(), 0.98]];
  const CUTS3 = cams3.map(q => q[0]).slice(1);
  // How close a tall phone comes: near for a figure standing up, back again for a split or a throw.
  const NEARER = route([[134, 0.95], [138.5, 1.05], [146, 1.2], [149, 1.1], [152, 1.25], [154.4, 1.12], [155.6, 1.12], [157.4, 1.4], [161, 1.4], [162.6, 1.15], [166.2, 1.15], [167.8, 1.45], [171, 1.45], [172.2, 1.3], [174.6, 1.25], [178, 1.35], [180.4, 1.2], [181.6, 1.35], [187.6, 1.38], [189.2, 1.15], [191, 1.25], [195, 1.2], [200, 1.25], [201.6, 1.4], [204.4, 1.15], [206, 1.3], [207.2, 1.05], [208.6, 0.9]].map(([t, k]) => [t, [k]]));
  const nearer = T => T < 208.6 ? NEARER(T)[0] : 1;
  function shotAt(T) { let i = cams3.length - 1; while (i > 0 && T < cams3[i][0]) i--; const k = cams3[i][2]; return cams3[i][1](T, T < C3.wheel ? nearer(T) : k instanceof Function ? k(T) : k); }
  // The follow spot: from high in the rafters to a pool round its feet.
  function beamOn(c, P, J, a) { const h = J.hip.at, q = P.proj([h[0], 11, h[2]]), t = P.proj([h[0] * 0.6 - 260, HY - 30, h[2] - 420]); spill(c, P, [h[0], 11, h[2]], 400, '#ffe8c4', 0.55 * a); if (!q || !t) return; const w = 300 * P.f / q[2]; lay(c, () => poly(c, [[t[0] - 24, t[1]], [t[0] + 24, t[1]], [q[0] + w, q[1]], [q[0] - w, q[1]]], fade(c, 0, t[1], 0, q[1], rgba('#ffe8c4', 0.15 * a), rgba('#ffe8c4', 0.08 * a), rgba('#ffe8c4', 0.03 * a)))); }
  // The night above the roof, for the top of the last jump.
  function rooftop(items, c, P, X, Y, T, B) {
    outside(c, P, X, Y, T, { stuck: 1, roof: true, more: (g, Q) => stuckPress(g, Q, T) });
    fair(c, P, T);
    strips(c, P, [[-HX, HZ0, HX, HZ1]], HY + 6, fade(c, 0, P.horizon, 0, Y, '#844975', '#313b71', '#121c45'));
    spill(c, P, [-530, HY + 6, 990], 910, '#78c7ff', 0.32);
    spill(c, P, [130, HY + 6, 890], 816, '#ff7580', 0.25);
    strips(c, P, Array.from({ length: 24 }, (_, i) => [-HX + i * 130 - 5, HZ0, -HX + i * 130 + 5, HZ1]), HY + 7, 'rgba(10,12,36,0.55)'); strips(c, P, Array.from({ length: 24 }, (_, i) => [-HX + i * 130 + 5, HZ0, -HX + i * 130 + 13, HZ1]), HY + 7, 'rgba(170,190,255,0.26)'); strips(c, P, [[-HX, HZ1 - 30, HX, HZ1]], HY + 9, '#7a88c0');
    const h = HOLE.map(([x, z]) => P.proj([x, HY + 8, z + 60])); if (h.every(Boolean)) { const m = P.proj([20, HY, 60]); lay(c, () => glow(c, m[0], m[1], 760 * P.f / m[2], '#ffc070', 0.6)); poly(c, h, fade(c, 0, h[6][1], 0, h[2][1], '#fff0c0', '#ffc870', '#e88a40'), '#1a1420', 14 * P.f / m[2]); h.forEach((q, i) => { const e = P.proj([HOLE[i][0] * 1.02, HY + 60 + 50 * noise(i), HOLE[i][1] * 1.02 + 60]); if (e) poly(c, [q, mid2(q, h[(i + 1) % 8], 0.4), e], '#5a4650', '#1a1420', 2); }); }
    for (const [x, z] of [[-900, 700], [1000, 300], [-1100, -700]]) { const it = []; put(it, c, P, vent1(), { at: [x, HY + 6, z] }, B); items.push(...it); }
  }
  // The fairground behind the hall: striped tents, strings of lamps, a carousel roof.
  function fair(c, P, T) { for (let i = 0; i < (LITE ? 9 : 15); i++) { const x = -3400 + i * 520 + 160 * noise(i), z = 3000 + 1500 * noise(i + 3), w = 190 + 130 * noise(i + 6), h = 330 + 160 * noise(i + 8), A = P.proj([x - w, 0, z]), Bp = P.proj([x + w, 0, z]), M = P.proj([x, h, z]); if (!A || !Bp || !M) continue; const e = 0.52 * (A[1] - M[1]), col = ['#c8384a', '#2f74c8', '#e0a030', '#2f9a72'][i % 4]; for (let k = 0; k < 6; k++) { const u = k / 6, v = (k + 1) / 6, p = lerp(A[0], Bp[0], u), q = lerp(A[0], Bp[0], v), cl = k % 2 ? '#f4e6d0' : col; poly(c, [[p, A[1]], [q, A[1]], [q, A[1] - e], [p, A[1] - e]], deep(cl, 0.35)); poly(c, [[p, A[1] - e], [q, A[1] - e], [M[0], M[1]]], deep(cl, 0.12)); } glow(c, M[0], A[1], (A[1] - M[1]) * 1.2, '#ffc070', 0.45); disc(c, M[0], M[1], 3, '#ffe9a8'); }
    for (let i = 0; i < 64; i++) { const p = P.proj([-3600 + 7400 * noise(i), 60 + 250 * noise(i + 2), 2300 + 2600 * noise(i + 5)]); if (p) { const r = 26 * P.f / p[2] + 2; glow(c, p[0], p[1], r * 3, ['#ffd27a', '#ff8a8a', '#8ad0ff', '#a8ffb8', '#ffb0e0'][i % 5], 0.7); disc(c, p[0], p[1], r * 0.5, '#fff6da'); } } }
  // The big wheel, from the window: the machine arrives and takes the empty place.
  function wheelShot(c, P, X, Y, T) {
    const v = T - hitAt(), jolt = kick(v, 43, 11);
    c.save(); c.translate(-5 * jolt, 14 * jolt);
    outside(c, P, X, Y, T, { stuck: 1 });
    fair(c, P, T);
    stuckPress(c, P, T);
    // Strands of warm bulbs across the near edge of the midway, below the tents.
    for (let i = -2; i < 4; i++) {
      const points = [];
      for (let j = 0; j <= 12; j++) {
        const q = P.proj([580 * (i + j / 12), 192 - 132 * sin(j * PI / 12), 2710]);
        if (!q) continue;
        points.push(q);
        if (q[1] > seen1.y1 || abs(q[0]) > seen1.x1) continue;
        const r = 11 * P.f / q[2];
        glow(c, q[0], q[1] + r, r * 7, '#ff9c3b', 0.58);
        nail(c, q[0], q[1] + r, r, '#fff6b0');
      }
      if (points.length > 1) line(c, points, '#34233b', 1.2);
    }
    // The window falls away as the camera follows the impact, returning for
    // the wide reveal. Keep its crossbar out of the arc of the tumbling furnace.
    const close = rise(T, C3.wheel, 210.33) * (1 - rise(T, 211.09, C3.prep));
    const w = 0.075 * (X + Y) * (1 - close);
    if (w > 0.5) {
      for (const d of sides) {
        const x = d * (X - w);
        c.fillStyle = fade(c, x, 0, X * d, 0, '#d58b46', '#6a3926', '#291925');
        c.fillRect(x, -Y * 1.1, d * (w + 0.1 * X), Y * 2.2);
      }
      c.fillStyle = fade(c, 0, Y - w, 0, Y, '#a87040', '#4a2e1c');
      c.fillRect(-X * 1.1, Y - w, X * 2.2, w + Y * 0.1);
      line(c, [[-X + w, Y - w], [X - w, Y - w]], '#e0b078', 3);
      c.fillStyle = '#6a4226';
      c.fillRect(X * lerp(0.57, 1.1, close), -Y * 1.1, w * 0.28, Y * 2.2);
    }
    c.restore();
  }
  const vent1 = sorted('vent1', () => join(block(150, 70, 110, mats.metal('#5a668c')), move(lathe([[34, 0], [34, 46], [52, 52], [50, 66], [0, 78]], 10, mats.metal('#6a769c')), { at: [0, 70, 0] })));
  // Keep the round cel from the window shot. The enamel, rolled seams and port
  // glass are a single painting. The four jointed legs move independently behind it.
  const barrel = lazy(() => texture(LITE ? 480 : 800, LITE ? 480 : 800, (c, w) => {
    c.translate(w / 2, w / 2); c.scale(w / 640, w / 640);
    const copper = fade(c, -270, 0, 270, 0, '#56253a', '#db6c40', '#ffe298', '#c66935', '#8d3d32', '#502038', '#ed7d52');
    const steel = fade(c, -270, 30, 237, -38, '#22234b', '#456191', '#94b9cf', '#596990', '#2b3059', '#141530', '#373b65');
    const ring = (x, y, r, col) => { c.beginPath(); c.arc(x, y, r, 0, tau); c.strokeStyle = col; c.lineWidth = 8; c.stroke(); };
    const stud = (x, y) => {
      nail(c, x, y + 2, 6, '#29162c'); nail(c, x, y, 4.5, '#ffbe72'); nail(c, x - 1, y - 2, 2.6, '#fff9ce');
    };
    // The small stack and the lifting eye sit behind the dome.
    for (const a of [-1, 1]) {
      const x = 128 * a, y = a < 0 ? -253 : -239;
      c.fillStyle = fade(c, x - 23, 0, x + 23, 0, '#172342', '#a2bece', '#405484', '#121933');
      c.fillRect(x - 22, y, 44, 95);
      c.fillStyle = '#120e27'; c.fillRect(x - 34, y - 9, 68, 24);
      c.fillStyle = copper; c.fillRect(x - 34, y - 7, 68, 16);
      line(c, [[x - 32, y - 7], [x + 32, y - 7]], '#ffe396', 4);
    }
    c.fillStyle = steel; c.fillRect(-23, -251, 46, 51);
    ring(0, -261, 35, '#181431'); ring(0, -261, 26, '#f0904b'); ring(0, -261, 18, '#482543');
    // The original continuous outline, including the two small flats.
    c.beginPath(); c.moveTo(-100, -220); c.quadraticCurveTo(-270, -160, -270, 0);
    c.quadraticCurveTo(-260, 170, -60, 210); c.lineTo(60, 210);
    c.quadraticCurveTo(260, 170, 270, 0); c.quadraticCurveTo(270, -160, 100, -220); c.closePath();
    c.strokeStyle = '#130e2c'; c.lineWidth = 16; c.stroke(); c.fillStyle = steel; c.fill();
    c.save(); c.clip();
    c.fillStyle = fade(c, 0, -230, 0, 217, '#c9f6ff94', '#749ada00', '#30123130', '#1e112cbb', '#ff7020da');
    c.fillRect(-280, -230, 560, 460);
    for (const x of [-196, -92, 92, 196]) {
      const arc = dx => { c.beginPath(); c.moveTo(x * 0.38 + dx, -220); c.quadraticCurveTo(x * 1.65 + dx, -120, x + dx, 210); c.stroke(); };
      c.lineWidth = 5; c.strokeStyle = '#11193899'; arc(0);
      c.lineWidth = 3; c.strokeStyle = '#c5eeff74'; arc(4);
    }
    for (let k = 0; k < 126; k++) {
      c.fillStyle = k % 3 ? '#050e2938' : '#fff2da2e';
      c.fillRect(noise(k) * 550 - 275, noise(k + 153) * 445 - 229, noise(k + 31) * 26, 2.2);
    }
    poly(c, [[-211, -105], [-171, -169], [-79, -200], [-17, -198], [-116, -162]], '#dbffff91');
    c.fillStyle = '#171529'; c.fillRect(-266, -73, 532, 157);
    c.fillStyle = fade(c, -267, 0, 267, 0, '#382446', '#737fa3', '#362d53', '#100e28'); c.fillRect(-265, -66, 530, 128);
    c.fillStyle = '#1c1122'; c.fillRect(-154, 90, 308, 84);
    c.fillStyle = fade(c, 0, 99, 0, 177, '#9d2b1c', '#ff8d22', '#fff59b');
    for (let k = -3; k <= 3; k++) c.fillRect(k * 41 - 13, 99, 26, 60 - k * k * 1.8);
    c.restore();
    for (const y of [-79, 69]) {
      c.fillStyle = '#21122d'; c.fillRect(-276, y - 6, 552, 32);
      c.fillStyle = copper; c.fillRect(-276, y - 2, 552, 22);
      line(c, [[-273, y], [273, y]], '#ffdd87', 4);
      for (let x = -240; x <= 240; x += 60) stud(x, y + 10);
    }
    for (let i = -2; i <= 2; i++) {
      const x = i * 98, y = i * i * 2 - 5;
      nail(c, x, y + 4, 49, '#140c28');
      nail(c, x, y, 46, fade(c, x - 23, y - 36, x + 14, y + 32, '#fff6c8', '#cb6a33', '#652139', '#ea8243'));
      nail(c, x, y, 35, '#080d23');
      nail(c, x, y + 3, 29, fade(c, x - 14, y - 28, x + 6, y + 31, '#4c739a', '#18213f', '#090f23', '#642e43'));
      line(c, [[x - 18, y - 8], [x - 10, y - 17], [x + 2, y - 20]], '#e2fcffbb', 5);
      nail(c, x + 13, y + 18, 3.5, lights[i + 2]);
    }
    line(c, [[-103, -219], [99, -219]], '#ffe6aa', 6);
    for (let x = -77; x <= 77; x += 22) stud(x, -125);
  }));
  function danglingLeg(c, T, a, d, air, t) {
    const x = a * (d > 0 ? 181 : 70), y = d > 0 ? 118 : 172;
    const fold = 0.3 + d * 0.22 + air * (0.68 + 0.52 * sin(air * 7 + d * 2 + a)) + 1.32 * kick(t, 14 + d, 3.6);
    const bend = -0.14 - d * 0.24 + sin(air * 8 + a) * air - 1.03 * kick(t - 0.065, 16, 2.8);
    const A = [x, y], K = [x + a * 134 * sin(fold), y + 134 * cos(fold)];
    const F = [K[0] + a * 133 * sin(bend) + 11 * sin(T * 4 + x), K[1] + 133 * cos(bend)];
    line(c, [A, K, F], '#100e27', 42);
    line(c, [A, K], '#58648c', 34); line(c, [K, F], '#343552', 32);
    line(c, [A, K, F].map(([u, v]) => [u - 7, v]), '#acc6d6', 7);
    nail(c, ...K, 26, '#20142d'); nail(c, ...K, 20, '#c16641'); nail(c, ...K, 12, '#ffcd76');
    c.save(); c.translate(...F); c.rotate(-a * bend);
    poly(c, [[-40, 9], [-27, -16], [24, -16], [43, 9], [35, 22], [-35, 22]], '#a44d34', '#130f2b', 6);
    line(c, [[-30, 8], [34, 8]], '#ffcc71', 6);
    c.restore();
  }
  function stuckPress(c, P, T) {
    if (T < C3.wheel) return;
    const t = T - hitAt(), air = clamp(-t / 1.12, 0, 1), hinge = P.proj(axle(T));
    if (!hinge) return;
    // Spin about the belly on the way down. At the catch, switch to the lifting
    // eye with the same position and angle, then swing like a heavy pendulum.
    const u = air * (0.25 + 0.75 * rise(air, 0, 0.61)), rest = -0.055;
    const angle = rest + tau * u - kick(t, 10.2, 2.75) * 0.86;
    const at = P.proj(add(axle(T), [-1162 * air - 2320 * air * (1 - air) ** 3, 1940 * air - 1060 * air * air, -1240 * air]));
    if (!at) return;
    const s = P.f / at[2], pivot = t < 0 ? rest : angle;
    const x = at[0] - sin(pivot) * 261 * s, y = at[1] + cos(pivot) * 261 * s;
    if (x + s * 560 < seen1.x0 || x - s * 560 > seen1.x1 || y + s * 560 < seen1.y0 || y - s * 560 > seen1.y1) return;
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(angle);
    for (const a of sides) for (const d of sides) danglingLeg(c, T, a, d, air, t);
    c.drawImage(barrel(), -320, -320, 640, 640);
    glow(c, 0, 131, 182, '#ff7221', 0.28 + kick(t, 9, 4) * 0.77);
    const steamAt = [x + s * (-128 * cos(angle) + 253 * sin(angle)), y + s * (-128 * sin(angle) - 253 * cos(angle))];
    c.restore();
    if (t < 0 || t > 1.28) return;
    for (let i = 0; i < 5; i++) {
      const u = t - i * 0.053 - 0.095;
      if (u < 0 || u > 0.84) continue;
      billow(c, steam()[i % 3], steamAt[0] - s * (270 * u + 28 * sin(i)), steamAt[1] - s * 440 * u, (43 + 113 * u) * s, 0.83 * (1 - u / 0.84), i + u);
    }
    lay(c, () => {
      if (t < 0.38) glow(c, hinge[0], hinge[1], P.f * (186 + t * 450) / hinge[2], '#ffa647', 1.24 * (1 - t / 0.38));
      for (let k = 0; k < (LITE ? 24 : 42); k++) {
        const u = t - 0.08 * noise(k), end = 0.33 + noise(100 + k) * 0.43;
        if (u < 0 || u > end) continue;
        const a = k * 2.4, v = 530 + 880 * noise(32 + k);
        const origin = axle(T - u);
        const dotAt = j => P.proj(add(origin, [v * j * cos(a), v * j * sin(a) - j * j * 1320, -j * 80]));
        const p = dotAt(u), b = dotAt(max(0, u - 0.086 * (1 - u / end)));
        if (!p || !b) continue;
        line(c, [b, p], rgba('#ff8531', 0.72 * (1 - u / end)), 6);
        line(c, [b, p], rgba('#fff4bc', 1 - u / end), 2.6);
      }
    });
  }
  // The five marks. The last one is a nine point nine, until the leg is back inside the line.
  const MARKT = [224, 224.55, 225.1, 225.65, 226.7], ORD = [0, 1, 2, 4, 3];
  function act3(b, c, T, X, Y) {
    const P = shotAt(T), items = [], sky = T >= C3.sky && T < C3.back, lit = lateLit(T), sh = [171.75, 180.42, 190.3, C3.pull].reduce((s, h) => { const v = T - h; return s + (v > 0 && v < 0.8 ? 6 * Math.exp(-v * 5) * sin(v * 38) : 0); }, 0), solo = rise(T, 191, 192.4) * (1 - rise(T, 199, 200.4)), me = botAt(T), J = me.J;
    b.save(); b.translate(0, sh);
    // On its way out the machine leaves by the hole it came in by.
    const outOf = n0 => { if (T > 206.6) { for (const q of items.splice(n0)) items.push(q.box?.C.every(v => v[1] < HY - 90) ? q : { ...q, draw: () => throughHole(b, P, q.draw) }); dimmed(items, b, n0, 1 - rise(T, C3.gone - 0.5, C3.gone)); } };
    if (T >= C3.wheel && T < C3.prep) { wheelShot(b, P, X, Y, T); b.restore(); return; }
    if (sky) { const B = beams(lamps({ sun: { dir: [-0.5, 0.6, -0.6], col: '#cfdcff', power: 0.85 }, amb: 0.42, sky: '#8aa0e8', ground: '#e8a860', rim: '#ffffff', points: [{ at: [20, HY - 40, 60], col: '#ffc070', power: 1.6, reach: 520 }] }), P.pos); rooftop(items, b, P, X, Y, T, B); bodyItem(items, b, P, J, B); paint(items, P); specks(b, P, T, 30, '#ffe0a8', 0.6, [700, 2200, 900]); b.restore(); return; }
    const pts = [], pz = pressAt(T); if (T < C3.gone) { const h = lerp(1.5, 0.7, rise(T, 171.75, 172.3)) * (1 - rise(T, C3.gone - 0.9, C3.gone)); pts.push({ at: [PRESS[0] - sin(pz.turn[1]) * 340, 230, PRESS[2] - cos(pz.turn[1]) * 340], col: '#ff7a2a', power: h, reach: 340 }); }
    let home1 = 0; for (const i of [3, 1, 2, 4]) if (T > FREED[i] + 1.4 && home1 < (LITE ? 2 : 4)) { home1++; const late = home1 < (LITE ? 2 : 4) ? 1 : rise(T, C3.gone, C3.gone + 1); if (late > 0) pts.push({ at: [HOME[i][0], 200, HOME[i][1] - 60], col: GEM[i], power: 0.35 * late * rise(T, FREED[i] + 1.4, FREED[i] + 2.4), reach: 340 }); } if (T > FREED[0] + 1.6) pts.push({ at: add(RUBYREST, [0, 100, -30]), col: GEM[0], power: 1.1 * rise(T, FREED[0] + 1.6, FREED[0] + 2.4), reach: 220 }); if (solo > 0) pts.push({ at: [J.hip.at[0] - 120, 900, J.hip.at[2] - 260], col: '#fff0d8', power: 1.3 * solo, reach: 700 }); const front1 = 0.5 * (1 - lit); if (front1 > 0.05) pts.push({ at: [J.hip.at[0] - 260, 560, J.hip.at[2] - 520], col: '#a8c4ff', power: (front1 - 0.05) * 2.1, reach: 560 });
    const show = rise(T, 159.6, 160.6) * (1 - rise(T, 209, 209.4)) * (1 - 0.0 * solo), starL = { sun: { dir: [-0.45, 0.62, -0.78], col: '#fff2dc', power: lerp(0.72, 1.05, max(show, rise(T, 211, 212))) }, amb: 0.42, sky: '#d8e4ff', ground: '#c88a58', rim: '#ffffff', points: pts.slice(0, 1) }, star = beams(lamps(starL), P.pos), hall1 = { lit: lit * (1 - 0.7 * solo), pts, low: max(show * (1 - 0.6 * lit), solo, 1 - lit) }, B = hallB(P, hall1), toStar = u => u <= 0 ? B : u >= 1 ? star : beams(lamps(between(hallL(hall1), starL, u)), P.pos), lampK = i => clamp(lit * 1.5 - 0.5 - (i === 4 ? 9 : 0), 0, 1) * (1 - solo);
    hall(items, b, P, X, Y, T, B, { lit, lamp: lampK, hole: 1, away: HOME.map((h, i) => { const t0 = i === 0 ? 209 : FREED[i] + 1.7; return [h[0], h[1], 108 * h[2], rise(T, t0, t0 + 1)]; }), stuck: T > C3.wheel - 0.5, more: T > C3.wheel - 0.5 ? (g, Q) => stuckPress(g, Q, T) : null }); lay(b, () => spill(b, P, [20, 11, 60], 520, '#8fa8ff', 0.3 * (1 - 0.6 * lit)));
    if (show > 0 && solo < 1) beamOn(b, P, J, show * (1 - solo) * 0.75);
    if (solo > 0) beamOn(b, P, J, solo * 1.25);
    // The furnace light that looks for it, and finds a pole.
    if (T > 139 && T < 147.6) { const u = rise(T, 141.6, 144), a = rise(T, 139, 140) * (1 - rise(T, 146.6, 147.6)), p = [lightX(T)[0], 11, lerp(-60, -400, rise(T, 143.4, 145.4))], q = P.proj(p), o = P.proj([PRESS[0], 230, PRESS[2] - 262]); spill(b, P, p, 210, '#ff8a3c', 0.85 * a); if (q && o) items.push({ d: depthKey(P, [PRESS[0], 200, PRESS[2] - 300]), draw: () => { const w = 200 * P.f / q[2]; lay(b, () => poly(b, [[o[0], o[1] - 8], [o[0], o[1] + 8], [q[0] - w * 0.2, q[1] + w * 0.24], [q[0] + w, q[1]], [q[0] - w, q[1]]], rgba('#ff8a3c', 0.13 * a))); } }); }
    // Worlds that are back, each on its own ground at the edge of the hall.
    for (const i of five) { const t0 = i === 0 ? 209 : FREED[i] + 1.7, u = rise(T, t0, t0 + 2.6); if (u <= 0) continue; const [x, z, s] = HOME[i], n0 = items.length; spill(b, P, [x, 1, z], 132 * s, [LANDS[0][0], '#2a7a58', '#d8a860', '#1f7a98', LANDS[4][0]][i], 0.9 * u, 'source-over'); asToys(() => WORLD[i](items, b, P, ownLight(P, i), T, { at: [x, 0, z], scale: s, ry: i === 1 || i === 0 ? -0.5 : i === 4 ? 0 : 0.5 }, { u: 0.02 + 0.98 * u, far: 0, gem: i === 0 ? 0 : 1, trees: i === 4 ? 0 : 1, hoop: i === 2 ? 1 : 0, hoopAt: [0, 112, 20], sun: u, moon: [2, 104, 14], snake: 0.96 * u, gemAt: i === 1 ? [0, 100, 0] : undefined, lamps: i === 1 ? [u, u, u, u, u] : null })); dimmed(items, b, n0, rise(u, 0, 0.25)); }
    // The kit, wherever it has got to.
    if (T < 191 || T > 200.4) { const n0 = items.length; silk(items, b, P, restRibbon().map(p => T > 200.4 ? add([330, 10, -560], p) : add(SPOT[4], p)), 26, ['#ffb0dc', '#e0408c', '#8a1f58'], { bias: 14 }); dimmed(items, b, n0, T < 191 ? 1 - rise(T, 190.6, 191) : rise(T, 200.4, 201.2)); } if (T < 202) put(items, b, P, coilAt(), { at: SPOT[0] }, B, { bias: -160 }); { const n0 = items.length; ropeIt(items, b, P, B, T); dimmed(items, b, n0, 1 - rise(T, C3.pull + 2.2, C3.pull + 3)); } ribbonIt(items, b, P, T);
    { const p = ballAt(T); put(items, b, P, ballMesh(), { at: p, scale: 1, turn: [0.4 + 10 * PI * clamp((T - 167) / 6, 0, 1), 0, (440 - p[0]) / 44] }, toStar(rise(T, 165.4, 166.4) * (1 - rise(T, 172.4, 173.4))), { bias: T > 166 && T < 172 ? 40 : 0 }); under1(b, P, p, clamp(60 - p[1] * 0.05, 20, 46)); }
    const clubB = toStar(rise(T, 173.2, 173.8) * (1 - rise(T, 180.6, 181.8))), big1 = 1 + 0.4 * rise(T, 173.3, 173.9); CLUBS.forEach((_, i) => { const q = clubAt(i, T); put(items, b, P, clubMesh(), { ...q, scale: big1 }, clubB, { bias: T > 174 && T < 180 ? 30 : 0 }); }); { const n0 = items.length; hoopIt(items, b, P, star, T); outOf(n0); } if (T < C3.gone) { const n0 = items.length; put(items, b, P, hoopStand(), { at: SPOT[2] }, B); for (let i = 1; i < 5; i++) put(items, b, P, standMesh(), { at: STANDS[i] }, B); dimmed(items, b, n0, 1 - rise(T, C3.gone - 0.9, C3.gone)); }
    if (T < C3.on) { bars(items, b, P, B, { legs: 0 }); trousers(items, b, P, toStar(rise(T, 151.3, C3.on)), T); } else if (T < FREED[2] + 2.2) { const n0 = items.length; bars(items, b, P, B, { legs: 0 }); dimmed(items, b, n0, 1 - rise(T, FREED[2] + 1.4, FREED[2] + 2.2)); }
    // What broke comes down with the roof and leaves with the machine.
    const v = max(0, T - C3.pull - 0.4), n1 = items.length; if (T < C3.gone) { for (let i = 0; i < (LITE ? 8 : 13); i++) { const a = i * 2.4 - v * v * 5, r = 200 + 110 * noise(i + 4), y = 12 + v * v * 200 * (0.6 + 0.6 * noise(i)); put(items, b, P, plank(), { at: [PRESS[0] + r * cos(a), y, PRESS[2] + r * sin(a) * 0.8], turn: [v * 4, i + a, v * 2], scale: 0.7 + 0.7 * noise(i + 8) }, B); } }
    outOf(n1); lidAt(items, b, P, B, T); { const n0 = items.length; pressIt(items, b, P, B, T); outOf(n0); } for (const i of five) freed(items, b, P, T, i);
    // Itself, and the light that comes down the mat from the key to the bars.
    under(b, P, J, 10.7, 0.5); bodyItem(items, b, P, J, star, { legs: me.legs, gild: me.gild, bias: T > 171 && T < 172.6 ? 160 : 30 }); if (T > C3.on && T < C3.on + 2.4) items.push({ d: depthKey(P, J.hip.at) - 60, draw: () => { const a = rise(T, C3.on, C3.on + 0.15) * (1 - rise(T, C3.on + 0.4, C3.on + 2.4)); for (const k of ['legL', 'legR', 'shinL', 'shinR']) spot(b, P, J[k].at, 120, gold1, 0.6 * a); } });
    judges(items, b, P, B, T, { mode: i => { const k = ORD.indexOf(i), t = MARKT[k]; return T > t ? (k === 4 && T < C3.ten ? '9.9' : '10.0') : T > 160 && T < 222 ? 'shape' : T >= 222 ? 'off' : 'off'; }, face: i => { const k = ORD.indexOf(i); return rise(T, MARKT[k] - 0.55, MARKT[k] - 0.05); }, hop: i => -34 * (1 - rise(T, 153.5 + i * 0.5, 154.5 + i * 0.5)) + (T > C3.ten ? 16 * abs(sin((T - C3.ten) * 5 + i)) * rise(T, C3.ten, C3.ten + 0.3) : 0), pose: i => { const joy = [171.9, 180.4, 190.3, 199.6, 206.5, C3.land + 0.3].reduce((s, h) => max(s, rise(T, h, h + 0.4) * (1 - rise(T, h + 1.8, h + 2.6))), 0), fin = rise(T, C3.ten, C3.ten + 0.4), oh = rise(T, 226.8, 227.3) * (1 - rise(T, C3.ten - 0.1, C3.ten)); return blendP(blendP(KP.look(), KP.gasp(), max(oh, 1 - rise(T, 156, 157))), KP.cheer(T + i * 0.7), max(joy, fin)); } });
    paint(items, P);
    if (T > 147.3 && T < 151) run1(b, P, KEYWAY(), rise(T, 147.4, 148.9), gold1, 7, 1 - rise(T, 149.4, 150.8));
    // Chalk, where a foot comes down hard, and sparks where something hits the iron.
    for (const [h, x, z, k] of [[C3.fall + 0.75, -790, -60, 0.6], [C3.on + 0.02, JUMPX, JZ, 0.8], [164.05, 10, -345, 0.6], [165.5, -440, -335, 0.6], [173.42, -350, -360, 1], [205.9, -650, -430, 0.9], [C3.land, 470, 420, 1.3]]) puff1(b, P, T - h, [x, 14, z], k); for (const [h] of HURT) sparks(b, P, T - h, h > 189 && h < 191 ? [PRESS[0], 130, PRESS[2] - 280] : h > 199 ? [PRESS[0] + 190, 440, PRESS[2] - 200] : h < 172 ? [PRESS[0] - 90, 300, PRESS[2] - 260] : [lerp(-240, 320, noise(h)), 300 + 150 * noise(h + 1), PRESS[2] - 270], h);
    if (T > C3.pull && T < C3.gone + 0.4) for (let k = 0; k < (LITE ? 12 : 22); k++) { const e = T - C3.pull, a = k * 1.3 - e * 7, r = 190 + 90 * noise(k) + 40 * e, p = P.proj([PRESS[0] + r * cos(a), 30 + 600 * frac(noise(k) + e * 0.5), PRESS[2] + r * sin(a)]); if (p) billow(b, steam()[k % 3], p[0], p[1], (30 + 40 * noise(k)) * P.f / p[2], 0.3 * rise(e, 0.2, 0.8) * (1 - rise(T, C3.gone - 0.8, C3.gone + 0.4)), k); }
    specks(b, P, T, 40, '#ffe9c4', 0.25 + 0.4 * lit); b.restore();
  }
  const ownLight = (P, i) => beams(lamps({ ...LIGHTS[i], haze: null }), P.pos);
  const gold1 = '#ffc861', LIDEND = [-590, 10, 330], KEYWAY = lazy(() => bend1([[LIDEND[0], 12, LIDEND[2]], [-560, 12, -120], [-300, 12, -400], [100, 12, -420], [640, 12, -330], [BARS[0] - 60, 12, BARS[2] - 40]], 8)), bend1 = (pts, n) => { const f = route(pts.map((p, i) => [i, p])); return Array.from({ length: (pts.length - 1) * n + 1 }, (_, i) => f(i / n)); };
  const lightX = route([[139, [-1050]], [141.5, [-900]], [142.4, [-520]], [143.4, [-490]], [144.6, [120]], [147.6, [760]]].map(([t, x]) => [t, x]));
  function lidAt(items, c, P, B, T) { const ky = add(LIDEND, [0, 14, 0]); put(items, c, P, lidMesh(), { at: LIDEND }, B, { bias: 60 }); items.push({ d: depthKey(P, ky) - 90, draw: () => { drawKey(c, P, { at: add(ky, [0, -250 * KS, 0]), R: turn(0, 0.3, 0), s: KS }, B, 1, 250); const g = rise(T, 146.8, 147.6) * (1 - rise(T, 151, 153)); if (g) { spot(c, P, add(ky, [0, 30, 0]), 150, gold1, 0.8 * g); } } }); }
  function puff1(c, P, v, at, k) { if (v < 0 || v > 1.6) return; for (let i = 0; i < 9; i++) { const a = i * 0.7, r = (30 + 150 * rise(v, 0, 1)) * k, p = P.proj([at[0] + r * cos(a), at[1] + 26 * k * v, at[2] + r * 0.7 * sin(a)]); if (p) billow(c, steam()[i % 3], p[0], p[1], (22 + 46 * v) * k * P.f / p[2], 0.5 * rise(v, 0, 0.1) * (1 - rise(v, 0.2, 1.6)), i); } }
  function sparks(c, P, v, at, seed) { if (v < 0 || v > 1) return; lay(c, () => { for (let i = 0; i < 16; i++) { const a = noise(i + seed) * tau, e = 160 + 260 * noise(i * 3 + seed), f = t => P.proj([at[0] + e * t * cos(a), at[1] + e * t * sin(a) + 120 * t - 520 * t * t, at[2] - 130 * t]), p = f(v), q = f(max(0, v - 0.05)); if (p && q) line(c, [q, p], rgba('#ffd080', 1 - v), 5 * P.f / p[2]); } }); }
  // ---- The three acts on the page. ----
  // Shots melt into each other: the last picture before a change is kept and fades off over the next one, so nothing blinks.
  const CUTS = [[C1.tour, 0.5], [C1.bench, 0.5], [C1.kids, 0.5], [C1.up, 0.5], [C1.near, 0.5], [ACT2, 0.8], ...W2.slice(1, 5).map(t => [t, 0.7]), [C2.wide, 0.9], [C2.break, 0.4], [C2.pull, 0.4], [C2.drop, 0.4], [ACT3, 0.6], ...CUTS3.map(t => [t, t === 227.7 || t === C3.wheel ? 0.5 : 0.35])], last1 = { T: -9, pic: null };
  function melt(b, c, T) {
    for (const [t0, w] of CUTS) {
      if (T < t0 && T > t0 - 0.24) { const p = last1.pic ||= document.createElement('canvas'), cv = b.canvas; if (p.width !== cv.width || p.height !== cv.height) { p.width = cv.width; p.height = cv.height; } const g = p.getContext('2d'); if (!g) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, p.width, p.height); g.drawImage(b.canvas, 0, 0); g.drawImage(c.canvas, 0, 0); last1.T = T; return; }
      if (T >= t0 && T < t0 + w && last1.pic && t0 - last1.T < 0.4 && T > last1.T) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1 - rise(T, t0, t0 + w); c.drawImage(last1.pic, 0, 0); c.restore(); }
    }
  }
  function frameAt(b, c, T, X, Y, o = {}) { vX = X; vY = Y; seen1 = { x0: -X - 2, y0: -Y - 2, x1: X + 2, y1: Y + 2, px: b.getTransform().a, grain: LITE ? 2 : 1 }; if (T < ACT2) act1(b, c, T, X, Y, o); else if (T < ACT3) act2(b, c, T, X, Y, o); else act3(b, c, T, X, Y, o); melt(b, c, T); }
  // A frame that throws is skipped, not the act; the canvases keep their scale.
  function play(sc1, ms, t0, rate, frame, end) {
    let told = false; return sc1.shoot(ms, (b, c, t) => { b.save(); c.save(); try { frame(b, c, t0 + t * rate); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Goggle-V: skipped a frame', e); } return; } b.restore(); c.restore(); const T = t0 + t * rate; root.SentaiKeyTurnKit.canvas.cover(T > 1.1 && T < END - 1.6); }, end);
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
  // Models and pictures are made before the shot that needs them, a small one each frame, so no cut and no frame waits.
  const FIRST = [() => keyArt(), () => keyMesh(), () => BOARDS(), () => COURT(), () => posters(), () => bell(), () => bellOff(), () => coil(), () => clubMesh(), () => hoopMesh(), () => ballMesh(), () => pieces(), () => lidMesh(), () => cageMesh(), () => vaultBox(), () => wallBars(), () => piano(), () => crash(), () => crtMesh()];
  const READY = [...FIRST, ...drops, ripples, sand, barrel, cityPrint, glassArt, varnish, binding, () => cups(), () => kidLook(), () => kidFig(), ...five.flatMap(i => [0, 1].map(q => () => kidFig()[i].parts({ x: 0, z: 0 }, KP.look(), q))), () => GEMS(), ...five.map(i => () => screenPic(i, 'off')), ...five.map(i => () => screenPic(i, 'shape')), () => atlantis(), () => boat(), () => beacon(), ...five.flatMap(i => CLOUD[i] ? [() => cloudPics[i]()] : []), () => steam(), () => angkor(), () => crowns(), ...Array.from({ length: 25 }, (_, k) => () => tower5(k / 24)), () => giant(), () => pylon(), () => obelisk(), () => ram(), () => pyr(), () => palm(), () => mudHut(), () => headMesh(), () => isle1(), () => stacks(), () => tikal(), () => snakeHead(), () => shrine(), () => snakeWay()(0), () => plank(), () => dustP(), () => soot(), () => hullMesh(), () => frontMesh(), () => clawHub(), () => fang(), () => BALLS(), ...['10.0', '9.9'].flatMap(m => five.map(i => () => screenPic(i, m))), () => vent1(), () => angkorAll(), ...[tikal, atlantis, angkor, angkorAll, giant, hullMesh].map(f => () => asToys(f))];
  let done1 = 0; const prepare = () => { if (!early && LATER.length) LATER.shift()(); else if (done1 < READY.length) { const f = READY[done1++]; try { f(); } catch { /* it is made again where it is used */ } } };

  // Act 1: the key leaves the page, turns over in the air like a club and lands in the lock.
  async function charge({ rotor }) {
    early = true; while (done1 < FIRST.length) prepare(); early = false;
    const sc1 = theatre(), { X, Y, k } = sc1, r = rotor.getBoundingClientRect(), from = { x: (r.left + r.width / 2) / k - X, y: (r.top + r.height / 2) / k - Y, w: r.width / k }; let last;
    await play(sc1, ACT2 * 1000, 0, 1, (b, c, T) => { last = [b, c]; if (T > 1.2) prepare(); frameAt(b, c, T, X, Y, { from }); veil(b, c, T, X, Y); }).finished;
    if (last) keep(...last);
  }
  // Act 2: five worlds and a theft. The part on the page waits; the two bars in the hall are that part.
  function trail({ pieces, duration }) {
    const sc1 = theatre(), { X, Y } = sc1; for (const p of pieces) p.style.visibility = 'hidden'; let first = true, last;
    const job = play(sc1, duration, ACT2, (ACT3 - ACT2) * 1000 / duration, (b, c, T) => { last = [b, c]; if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); }, () => { for (const p of pieces) p.style.visibility = ''; });
    return () => { if (last) try { keep(...last); } catch { /* the stage has already gone */ } job.stop(); };
  }
  // Act 3: the legs, the routine, the marks.
  async function arrive() {
    const sc1 = theatre(), { X, Y } = sc1; let first = true;
    await play(sc1, (END - ACT3) * 1000, ACT3, 1, (b, c, T) => { if (first) { first = false; release(); } prepare(); frameAt(b, c, T, X, Y); veil(b, c, T, X, Y); }).finished;
  }
  const flight = { duration: (ACT3 - ACT2) * 1000, wake: false, trail, land: arrive };
  themes['goggle-v'] = {
    models: LITE ? 'light' : 'full', // which set this device got, for the readouts
    bench: { covers: true, moments: [18, 62, 74, 106, 177, 222], layers: { worlds: [62, 74, 106, 222], kids: [18, 222], hall: [18, 177, 222] }, ready: () => { while (done1 < READY.length) prepare(); } },
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
