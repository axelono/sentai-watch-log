// Zyuohger (2016) · The Puzzle World. Rebuilt by Claude (2027-01-01) from the plan agreed with Axel that day: the whole world
// is a Rubik's cube the size of a moon, made of blocks. Every one of its pieces carries its own bit of jungle or city, the
// season key in its middle turns the layers three pieces at a time, and the piece it lost is on the chest of the robot outside.
// Premise only: Earth and a world of animal people are joined by a cube that needs all its pieces, and hunters who treat
// planets as a game board have come to play here.
//
// How it is drawn: the blocks are painted pixel by pixel into a picture of their own, with a depth for every pixel, so nothing
// can paint over what stands in front of it, however the layers turn. That is cheaper than handing thousands of shapes to the
// canvas, and it is still plain canvas (no WebGL). Sky and robot go on the canvas behind that picture, light on the one before.
// One clock T runs through the three acts. A block is 1 unit, a piece is N blocks wide, the cube's middle is the origin.
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, rise, noise, disc, fade, glow, theatre, frac, rgba, space, model } = root.SentaiKeyTurnKit.canvas;
  const { sin, cos, PI, min, max, floor, ceil, hypot, abs, atan2, sqrt, round, exp, sign, asin } = Math;
  const black = '#000000', white = '#ffffff', sides = [-1, 1];
  const LITE = root.SentaiKeyTurnKit.canvas.lightSet(), some = (n, k = 0.5) => LITE ? round(n * k) : n;
  const lazy = f => { let v; return () => v ||= f(); }, list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const unit = x => x < 0 ? 0 : x > 1 ? 1 : x, go = (t, a, b) => unit((t - a) / (b - a)), soft = u => u * u * (3 - 2 * u), hold = (t, a, b, c, d) => rise(t, a, b) * (1 - rise(t, c, d)), bump = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a));
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], k3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k], mid = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  // Turns are nine numbers, row by row. app(R, p) turns a point; back(R, p) turns it back.
  const ONE = [1, 0, 0, 0, 1, 0, 0, 0, 1], app = (R, p) => [R[0] * p[0] + R[1] * p[1] + R[2] * p[2], R[3] * p[0] + R[4] * p[1] + R[5] * p[2], R[6] * p[0] + R[7] * p[1] + R[8] * p[2]], back = (R, p) => [R[0] * p[0] + R[3] * p[1] + R[6] * p[2], R[1] * p[0] + R[4] * p[1] + R[7] * p[2], R[2] * p[0] + R[5] * p[1] + R[8] * p[2]];
  const mul = (A, B) => { const o = []; for (let r = 0; r < 9; r += 3) for (let c = 0; c < 3; c++) o.push(A[r] * B[c] + A[r + 1] * B[c + 3] + A[r + 2] * B[c + 6]); return o; };
  const spin = (ax, a) => { const c = cos(a), s = sin(a); return ax === 0 ? [1, 0, 0, 0, c, -s, 0, s, c] : ax === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const around = (v, a) => { const [x, y, z] = norm(v), c = cos(a), s = sin(a), t = 1 - c; return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]; };
  // A frame whose columns are x, y and z: for somebody standing on any side of the cube. y wins, z is bent to fit.
  const frame = (y, z) => { const Y = norm(y), X = norm(cross(Y, z)), Z = cross(X, Y); return [X[0], Y[0], Z[0], X[1], Y[1], Z[1], X[2], Y[2], Z[2]]; };
  // A smooth path through [t, [numbers]] keys, for cameras and flights.
  function route(keys) {
    return t => {
      const n = keys.length; if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1];
      let i = 0; while (t > keys[i + 1][0]) i++;
      const [t1, b] = keys[i], [t2, d] = keys[i + 1], [t0, a] = keys[i - 1] || [2 * t1 - t2, b], [t3, e] = keys[i + 2] || [2 * t2 - t1, d], h = t2 - t1, u = (t - t1) / h, u2 = u * u, u3 = u2 * u;
      return b.map((v, k) => { const m1 = i ? (d[k] - a[k]) / (t2 - t0) * h : 0, m2 = i < n - 2 ? (e[k] - v) / (t3 - t1) * h : 0; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * d[k] + (u3 - u2) * m2; });
    };
  }

  // ---- The painter of blocks. Colours are light (squared), and a table turns them back into what a screen shows. ----
  const LUT = new Uint8Array(4096); for (let i = 0; i < 4096; i++) { const x = i / 1024, y = x * (1 + x / 7) / (1 + x * 0.72); LUT[i] = min(255, round(255 * Math.pow(y * 1.28, 1 / 2.1))); }
  const hex3 = h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.1));
  let BW = 0, BH = 0, Z, C, img, pic, pc, XL, XR, CX, CY, F = 1, cam, clock = 0;
  const grainT = new Float32Array(4096); { const a = new Float32Array(4096); for (let i = 0; i < 4096; i++) a[i] = noise(i * 1.37 + 5); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { let s = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) s += a[((y + j) & 63) * 64 + ((x + i) & 63)]; grainT[y * 64 + x] = (s / 9 - 0.5) * 2 * 0.7 + (a[y * 64 + x] - 0.5) * 0.3; } }
  const grain = (x, y) => { const i = floor(x), j = floor(y), a = x - i, b = y - j, p = i & 63, q = (i + 1) & 63, r = (j & 63) << 6, t = ((j + 1) & 63) << 6, m = grainT[r | p], n = grainT[t | p]; return (m + (grainT[r | q] - m) * a) * (1 - b) + (n + (grainT[t | q] - n) * a) * b; };
  // A camera: where it is, what it looks at, which way is up, and its lens (700 is the kit's usual one, in stage units).
  function look(pos, at, up = [0, 1, 0], f = 700) { const w = norm(sub(at, pos)), r = norm(cross(up, w)), u = cross(w, r); return { pos, r, u, w, f }; }
  // How fine the picture is follows what the device can do: it starts where a good one would and gives way, a little at a time
  // and only when the shot changes or a second has gone by, until a frame takes about a twentieth of a second.
  let fineness = LITE ? 0.95 : 1, spent = 0, began = 0, judged = 0;
  const clockNow = () => root.performance?.now?.() || 0;
  function judge(now) { if (began) { const d = now - began; if (d < 400) spent = spent ? spent * 0.85 + d * 0.15 : d; } began = now; if (now - judged < 900 || root.SentaiZRes) return; judged = now; if (spent > 52) fineness = max(LITE ? 0.68 : 0.6, fineness * 0.9); else if (spent && spent < 24) fineness = min(1, fineness * 1.06); }
  function open(X, Y, cm) {
    judge(clockNow()); const k = (root.SentaiZRes || (LITE ? 1.1 : (root.devicePixelRatio || 1) > 1 ? 1.5 : 1.25) * fineness), un = min(root.innerWidth, root.innerHeight) / 1000, top = LITE ? 440e3 : 1400e3;
    let w = ceil(2 * X * un * k), h = ceil(2 * Y * un * k); const q = sqrt(min(1, top / (w * h))); w = ceil(w * q); h = ceil(h * q);
    if (w !== BW || h !== BH || !pic) { BW = w; BH = h; pic = document.createElement('canvas'); pic.width = BW; pic.height = BH; pc = pic.getContext('2d'); img = pc.createImageData(BW, BH); C = new Uint32Array(img.data.buffer); Z = new Float32Array(BW * BH); XL = new Float32Array(BH); XR = new Float32Array(BH); }
    Z.fill(0); C.fill(0); cam = cm; CX = BW / 2; CY = BH / 2; F = cm.f * BW / (2 * X); cam.X = X; cam.Y = Y; cam.k = BW / (2 * X);
  }
  function close(c, smooth = true) { if (smooth) edges(); pc.putImageData(img, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(pic, -cam.X, -cam.Y, 2 * cam.X, 2 * cam.Y); }
  // Softens the steps where a near thing stands before a far one.
  function edges() {
    for (let y = 1; y < BH - 1; y++) { let k = y * BW + 1; for (let x = 1; x < BW - 1; x++, k++) { const z = Z[k], a = Z[k + 1], b = Z[k + BW]; if (a > z * 1.02 || a < z * 0.98) { const p = C[k], q = C[k + 1]; if (p && q) { const m = ((p >>> 1) & 0x7f7f7f7f) + ((q >>> 1) & 0x7f7f7f7f); if (a > z) C[k] = (((p >>> 1) & 0x7f7f7f7f) + ((m >>> 1) & 0x7f7f7f7f)) | 0xff000000; else C[k + 1] = (((q >>> 1) & 0x7f7f7f7f) + ((m >>> 1) & 0x7f7f7f7f)) | 0xff000000; } else if (p || q) { const s = p || q; C[p ? k + 1 : k] = (s & 0xffffff) | 0x60000000; } }
      if (b > z * 1.02 || b < z * 0.98) { const p = C[k], q = C[k + BW]; if (p && q) { const m = ((p >>> 1) & 0x7f7f7f7f) + ((q >>> 1) & 0x7f7f7f7f); if (b > z) C[k] = (((p >>> 1) & 0x7f7f7f7f) + ((m >>> 1) & 0x7f7f7f7f)) | 0xff000000; else C[k + BW] = (((q >>> 1) & 0x7f7f7f7f) + ((m >>> 1) & 0x7f7f7f7f)) | 0xff000000; } else if (p || q) { const s = p || q; C[p ? k + BW : k] = (s & 0xffffff) | 0x60000000; } } } }
  }
  const view = p => { const d = sub(p, cam.pos); return [dot(d, cam.r), dot(d, cam.u), dot(d, cam.w)]; };
  // Where a point of the world is on the stage (stage units), or null behind the lens; seen() says how clear the way to it is.
  const proj = p => { const v = view(p); return v[2] > 0.05 ? [cam.f * v[0] / v[2], -cam.f * v[1] / v[2], v[2]] : null; };
  const seen = (p, slack = 0.97) => { const v = view(p); if (v[2] < 0.05) return 0; const x = CX + F * v[0] / v[2], y = CY - F * v[1] / v[2]; let n = 0; for (const [a, b] of [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]]) { const i = (x + a) | 0, j = (y + b) | 0; if (i >= 0 && j >= 0 && i < BW && j < BH && Z[j * BW + i] * slack < 1 / v[2]) n++; } return n / 5; };

  // One flat four-sided face: its corner o and its sides u and v, all seen from the lens, and how long they are. CC holds the light
  // of its four corners, px how many pixels a block is, kind what it is made of.
  const CC = new Float64Array(12), PX = new Float64Array(10), PY = new Float64Array(10), QZ = new Float64Array(4), QA = new Float64Array(4), QB = new Float64Array(4), NEAR = 0.04;
  let tex = null, wu = 0, wv = 0, bu = 0, bv = 0, haze = 0, hr = 0, hg = 0, hb = 0, water = null, glassC = [0, 0, 0, 0];
  // Kind 7 samples the season artwork. Kind 8 darkens the ground without writing depth.
  function quad(ox, oy, oz, ux, uy, uz, vx, vy, vz, su, sv, px, kind, seed, paint = 0, orientation = 0) {
    const ZZ = Z, PP = C, LU = LUT, W = BW, e0 = bu, f0 = bv;
    let n = 0, l = 1e9, r = -1e9, t = 1e9, b = -1e9;
    const x1 = ox + ux * su, y1 = oy + uy * su, z1 = oz + uz * su, x3 = ox + vx * sv, y3 = oy + vy * sv, z3 = oz + vz * sv, x2 = x1 + vx * sv, y2 = y1 + vy * sv, z2 = z1 + vz * sv;
    if (oz > NEAR && z1 > NEAR && z2 > NEAR && z3 > NEAR) { PX[0] = CX + F * ox / oz; PY[0] = CY - F * oy / oz; PX[1] = CX + F * x1 / z1; PY[1] = CY - F * y1 / z1; PX[2] = CX + F * x2 / z2; PY[2] = CY - F * y2 / z2; PX[3] = CX + F * x3 / z3; PY[3] = CY - F * y3 / z3; n = 4; }
    else { QA[0] = ox; QB[0] = oy; QZ[0] = oz; QA[1] = x1; QB[1] = y1; QZ[1] = z1; QA[2] = x2; QB[2] = y2; QZ[2] = z2; QA[3] = x3; QB[3] = y3; QZ[3] = z3;
      for (let i = 0; i < 4; i++) { const j = (i + 1) & 3, za = QZ[i], zb = QZ[j]; if (za > NEAR) { PX[n] = CX + F * QA[i] / za; PY[n++] = CY - F * QB[i] / za; } if (za > NEAR !== zb > NEAR) { const u = (NEAR - za) / (zb - za); PX[n] = CX + F * (QA[i] + (QA[j] - QA[i]) * u) / NEAR; PY[n++] = CY - F * (QB[i] + (QB[j] - QB[i]) * u) / NEAR; } } if (n < 3) return; }
    for (let i = 0; i < n; i++) { const x = PX[i], y = PY[i]; if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; }
    if (r < 0 || b < 0 || l > BW || t > BH) return;
    const ya = max(0, ceil(t - 0.5)), yb = min(BH - 1, ceil(b - 0.5) - 1); if (ya > yb) return;
    for (let y = ya; y <= yb; y++) { XL[y] = 1e9; XR[y] = -1e9; }
    for (let i = 0, j = n - 1; i < n; j = i++) { let xa = PX[j], y0 = PY[j], xb = PX[i], y9 = PY[i]; if (y0 === y9) continue; if (y0 > y9) { let q = y0; y0 = y9; y9 = q; q = xa; xa = xb; xb = q; } const k = (xb - xa) / (y9 - y0), e = min(yb, ceil(y9 - 0.5) - 1); let y = max(ya, ceil(y0 - 0.5)), x = xa + (y + 0.5 - y0) * k; for (; y <= e; y++, x += k) { if (x < XL[y]) XL[y] = x; if (x > XR[y]) XR[y] = x; } }
    // 1 / depth is flat across the screen, and so is where along u and v a pixel lies, once multiplied by the depth.
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, d = nx * ox + ny * oy + nz * oz; if (d === 0) return;
    const A = nx / (F * d), B = -ny / (F * d), D = nz / d - A * CX - B * CY;
    if (kind !== 7 && px < 9) { // small: one colour
      let R = (CC[0] + CC[3] + CC[6] + CC[9]) * 256, G = (CC[1] + CC[4] + CC[7] + CC[10]) * 256, K = (CC[2] + CC[5] + CC[8] + CC[11]) * 256;
      if (kind === 2) { const a = 0.5; R = R * (1 - a) + glassC[0] * 1024 * a; G = G * (1 - a) + glassC[1] * 1024 * a; K = K * (1 - a) + glassC[2] * 1024 * a; } else if (kind === 1) { const w = 0.85 + 0.3 * noise(floor(clock * 1.6 + seed * 0.37) + seed); R *= w; G *= w; K *= w; }
      const col = 0xff000000 | LU[K > 4095 ? 4095 : K | 0] << 16 | LU[G > 4095 ? 4095 : G | 0] << 8 | LU[R > 4095 ? 4095 : R | 0];
      for (let y = ya; y <= yb; y++) { const xa = max(0, ceil(XL[y] - 0.53)), xb = min(BW, ceil(XR[y] - 0.47)); let iz = D + B * (y + 0.5) + A * (xa + 0.5), k = y * W + xa; for (let x = xa; x < xb; x++, k++, iz += A) if (iz > ZZ[k]) { ZZ[k] = iz; PP[k] = col; } }
      return;
    }
    const uA = ux / F, uB = -uy / F, uD = uz - uA * CX - uB * CY, uo = ux * ox + uy * oy + uz * oz, vA = vx / F, vB = -vy / F, vD = vz - vA * CX - vB * CY, vo = vx * ox + vy * oy + vz * oz, iu = 1 / su, iv = 1 / sv;
    const r0 = CC[0], g0 = CC[1], b0 = CC[2], ru = CC[3] - r0, gu = CC[4] - g0, bU = CC[5] - b0, rv = CC[9] - r0, gv = CC[10] - g0, bV = CC[11] - b0, rw = CC[6] - CC[3] - rv, gw = CC[7] - CC[4] - gv, bw = CC[8] - CC[5] - bV;
    const fine = unit((px - 9) / 9), E = 0.085;
    // Orient shutters and masonry to the local up of the land, even on the underside.
    const mip = px < 21 ? 2 : px < 45 ? 1 : 0, size = 32 >> mip, mask = size - 1;
    const swap = orientation & 1, flip = orientation & 2 ? 0 : mask;
    const ink = coats[paint]?.[mip];
    for (let y = ya; y <= yb; y++) {
      const xa = max(0, ceil(XL[y] - 0.53)), xb = min(BW, ceil(XR[y] - 0.47)), Y = y + 0.5; let iz = D + B * Y + A * (xa + 0.5), uq = uD + uB * Y + uA * (xa + 0.5), vq = vD + vB * Y + vA * (xa + 0.5), k = y * W + xa;
      for (let x = xa; x < xb; x++, k++, iz += A, uq += uA, vq += vA) if (iz > ZZ[k]) {
        const z = 1 / iz, u = uq * z - uo, v = vq * z - vo, fu = u * iu, fv = v * iv, fw = fu * fv; let tx = -1;
        if (kind === 8) {
          // Never tint the sky, a different layer of the puzzle, or the animal itself.
          const a = 1 - 4 * ((fu - 0.5) ** 2 + (fv - 0.5) ** 2);
          if (a > 0 && ZZ[k] * z > 0.97) {
            const rgb = PP[k], shade = a * seed;
            PP[k] = 0xff000000 | ((rgb & 255) * (1 - shade) | 0) |
              (rgb >> 8 & 255) * (1 - shade * 0.82) << 8 | (rgb >> 16 & 255) * (1 - shade * 0.48) << 16;
          }
          continue;
        }

        if (kind === 7) { if (fu < 0 || fv < 0 || fu >= 1 || fv >= 1) continue; tx = (((1 - fv) * tex.h | 0) * tex.w + (fu * tex.w | 0)) * 4; if (tex.d[tx + 3] < 0.5) continue; }
        ZZ[k] = iz; let R = r0 + ru * fu + rv * fv + rw * fw, G = g0 + gu * fu + gv * fv + gw * fw, K = b0 + bU * fu + bV * fv + bw * fw, m = 1;
        if (tx >= 0) { R *= tex.d[tx]; G *= tex.d[tx + 1]; K *= tex.d[tx + 2]; }
        else if (kind === 1) { const q = grain(wu + u * 5 + clock * 2.6, wv + v * 2.4 + clock * 1.1) + grain(wv * 1.7 + v * 4 - clock * 1.5, wu + u * 2.1 + clock * 1.9); m = 0.92 + q * 0.55; if (q > 0.3) { const s = (q - 0.3) * 2.2; R += s * hr * 1.5 + s * 0.25 * r0; G += s * hg * 1.5 + s * 0.25 * g0; K += s * hb * 1.5 + s * 0.25 * b0; } }
        else {
          if (ink) {
            const ix = (swap ? fv : fu) * size & mask, iy = ((swap ? fu : fv) * size & mask) ^ flip;
            const col = ink[iy * size + ix];
            if (col & GLASS) { R = glassC[0]; G = glassC[1]; K = glassC[2]; }
            R *= (col >> 16 & 255) / 128; G *= (col >> 8 & 255) / 128; K *= (col & 255) / 128;
          }
          let e = 0; if (u < E) e += e0 * (1 - u / E); else if (su - u < E) e -= e0 * (1 - (su - u) / E); if (v < E) e += f0 * (1 - v / E); else if (sv - v < E) e -= f0 * (1 - (sv - v) / E); m += fine * e;
        }
        R *= m * 1024; G *= m * 1024; K *= m * 1024; PP[k] = 0xff000000 | LU[K > 4095 ? 4095 : K < 0 ? 0 : K | 0] << 16 | LU[G > 4095 ? 4095 : G < 0 ? 0 : G | 0] << 8 | LU[R > 4095 ? 4095 : R < 0 ? 0 : R | 0];
      }
    }
  }

  // ---- Light. One sun for everything, so a layer that turns changes its shade; a side turned away from it lies in the night. ----
  let SUN = norm([-0.5, 0.62, -0.6]);
  const DAYC = [1.72, 1.58, 1.3], LOWC = [2.1, 1, 0.38], SKYC = [0.42, 0.52, 0.74], DUSK = [0.5, 0.38, 0.56], NIGHT = [0.085, 0.13, 0.3];
  // The light on ground whose up direction makes this angle (its sine) with the sun: { sun, sky, lamps lit }
  function hour(s) { const d = unit((s + 0.06) / 0.16), w = unit((s - 0.02) / 0.42), q = unit((s + 0.22) / 0.34), dy = unit((s - 0.02) / 0.3); return { e: asin(clamp(s, -1, 1)), sun: [0, 1, 2].map(i => lerp(LOWC[i], DAYC[i], w) * d), sky: [0, 1, 2].map(i => lerp(NIGHT[i], lerp(DUSK[i], SKYC[i], dy), q)), lit: 1 - unit((s + 0.02) / 0.16) }; }

  // ---- The blocks. Each side of the solved world is one land of 48 x 48 blocks, cut into nine; rivers, canals and streets always
  // leave a tile in the middle of its edge, so any two tiles that carry one can meet. ----
  const N = 16, HALF = 8, GAP = 1.3, S = N + GAP, HT = 22, LOW = 3, W3 = 48;
  const MATS = [[black, 0, 0]], M = {}; // colour, kind (1 water, 2 window, 3 leaves, 4 courses, 5 planks, 6 glows), how much its tone wanders
  const mat = (name, col, kind = 0, wander = 0.14) => { M[name] = MATS.length; MATS.push([hex3(col), kind, wander]); };
  mat('water', '#158fb1', 1, 0.05); mat('sea', '#195ba6', 1, 0.06); mat('fall', '#a9e4f2', 1, 0.05);
  mat('grass', '#42954b', 0, 0.2); mat('grass2', '#74af43', 0, 0.2); mat('moss', '#377449', 0, 0.2); mat('soil', '#7a5234', 0, 0.2); mat('soil2', '#5d3d29', 0, 0.2); mat('rock', '#8b8a8c', 0, 0.18); mat('rock2', '#6d6b78', 0, 0.18);
  mat('trunk', '#7d5535', 5, 0.15); mat('leaf', '#3c8445', 3, 0.3); mat('leaf2', '#649f45', 3, 0.3); mat('leaf3', '#1f7040', 3, 0.28); mat('leafY', '#a3b548', 3, 0.25); mat('pine', '#22604a', 3, 0.25); mat('pink', '#f07ab0', 3, 0.2); mat('redf', '#f0503c', 3, 0.15);
  mat('gold1', '#db9c36', 0, 0.18); mat('gold2', '#c7963c', 0, 0.18); mat('dry', '#e6c566', 0, 0.16); mat('acacia', '#8a9c34', 3, 0.25); mat('kopje', '#c07c4c', 0, 0.18); mat('path', '#c88b55', 0, 0.14);
  mat('sand', '#f0d79a', 0, 0.1); mat('snow', '#f4f8ff', 0, 0.06); mat('cliff', '#887aa4', 0, 0.2); mat('cliff2', '#85769c', 0, 0.2);
  mat('pave', '#bab4a5', 0, 0.1); mat('pave2', '#b5aea4', 0, 0.1); mat('road', '#565a66', 0, 0.06); mat('dash', '#f3efe2', 0, 0.04); mat('quay', '#a5a7a8', 0, 0.12); mat('stone', '#d3c6ab', 4, 0.12);
  mat('cream', '#efe3c8', 0, 0.06); mat('creamW', '#efe3c8', 2, 0.06); mat('brick', '#c2664a', 4, 0.12); mat('brickW', '#c2664a', 2, 0.08); mat('blue', '#629bb8', 0, 0.07); mat('blueW', '#629bb8', 2, 0.07); mat('slate', '#8e93a6', 0, 0.07); mat('slateW', '#8e93a6', 2, 0.07); mat('mint', '#78baa9', 0, 0.06); mat('mintW', '#78baa9', 2, 0.06); mat('ochre', '#e4a94e', 0, 0.07); mat('ochreW', '#e4a94e', 2, 0.07); mat('rose', '#de8c77', 0, 0.06); mat('roseW', '#de8c77', 2, 0.06);
  mat('roofG', '#7d828e', 0, 0.1); mat('terra', '#c64e2f', 4, 0.2); mat('terra2', '#b94c33', 4, 0.2); mat('wood', '#a8753f', 5, 0.14); mat('steel', '#dfe4ea', 0, 0.05); mat('craneY', '#f2b21e', 0, 0.05); mat('boxR', '#d8433a', 5, 0.06); mat('boxB', '#2f74c8', 5, 0.06); mat('boxG', '#34a06a', 5, 0.06); mat('boxY', '#f0b93a', 5, 0.06); mat('hullR', '#b8342e', 0, 0.05); mat('hullN', '#2b3a58', 0, 0.06); mat('lampL', '#ffd98a', 6, 0);
  mat('gold', '#f2b632', 0, 0.06); mat('gold3', '#c98a1e', 0, 0.06); mat('amber', '#ff7e18', 6, 0.05); mat('amber2', '#ffc45e', 6, 0.05); mat('core', '#354361', 0, 0.3); mat('brass', '#e69847', 0, 0.08); mat('dieR', '#d21432', 0, 0.05); mat('dieD', '#91172b', 0, 0.05); mat('pip', '#fff6e6', 0, 0.02); mat('bulb', '#8dffa8', 6, 0);
  mat('snout', '#86ca38'); mat('iris', '#b6e3e7'); mat('ear', '#947f99');
  mat('ele', '#8586a3', 0, 0.05); mat('ele2', '#7b7f96', 0, 0.05); mat('ivory', '#fff3d8', 0, 0); mat('dark', '#1c1a22', 0, 0); mat('gir', '#f0bf5a', 0, 0.04); mat('girS', '#a8632c', 0, 0.05); mat('zebW', '#f6f3ec', 0, 0.02); mat('zebB', '#26242c', 0, 0.02); mat('deer', '#c98a4e', 0, 0.04); mat('deer2', '#f0dcb4', 0, 0.02); mat('bird', '#ffffff', 0, 0.02); mat('bird2', '#ff8fa8', 0, 0.03); mat('beak', '#f59a22', 0, 0); mat('frog', '#69ba3c', 0, 0.03); mat('frog2', '#f2f0b8', 0, 0); mat('cloud', '#ffffff', 0, 0.02); mat('tyre', '#22242c', 0, 0); mat('carA', '#f4c430', 0, 0); mat('carB', '#3f8fd8', 0, 0); mat('carC', '#f2f2ee', 0, 0); mat('pane', '#3b5a78', 0, 0); mat('head', '#fff2c0', 6, 0); mat('blade', '#9fd04e', 0, 0.15);

  const LANDS = list(6, () => new Uint8Array(W3 * W3 * HT));
  // Paint on the blocks themselves. A stamp modulates the daylight already computed at the
  // four corners. 0x808080 leaves it alone. The extra bit picks the building's own window light.
  // Face-only stamps inherit the colour of the part underneath.
  M.smile = MATS.length; M.gear = M.smile + 1; M.rail = M.gear + 1;
  const GLASS = 0x1000000, coats = [], varnish = lazy(() => {
    const stamp = (names, brush) => {
      const pixels = new Uint32Array(1024);
      const rect = (x, y, w, h, ink) => {
        const a = max(x, 0), b = min(32, x + w);
        if (a < b) for (let j = max(y, 0); j < min(32, y + h); j++) pixels.fill(ink, j * 32 + a, j * 32 + b);
      };
      const wash = (ink, n, w, h, seed = 0) => {
        for (let i = seed; i < n + seed; i++) rect(32 * noise(i + 17) | 0, 32 * noise(i + 84) | 0, w, h, ink);
      };
      const inset = (k, a, b) => {
        const n = 32 - 2 * k;
        rect(k, k, n, 1, a); rect(k, k, 1, n, a);
        rect(k, 31 - k, n, 1, b); rect(31 - k, k, 1, n, b);
      };
      pixels.fill(0x808080);
      brush(rect, wash, inset);
      // Prefilter small faces once. Keep the same coordinates at all three resolutions.
      const mip = [pixels];
      for (const n of [16, 8]) {
        const p = mip[mip.length - 1], q = new Uint32Array(n * n);
        for (let i = 0; i < q.length; i++) {
          const j = 4 * (i - i % n) + 2 * (i % n);
          let c = 0;
          for (const shift of [0, 8, 16, 24]) {
            const mask = shift === 24 ? 1 : 255;
            const sum = (p[j] >> shift & mask) + (p[j + 1] >> shift & mask) + (p[j + 2 * n] >> shift & mask) + (p[j + 2 * n + 1] >> shift & mask);
            c |= round(sum / 4) << shift;
          }
          q[i] = c;
        }
        mip.push(q);
      }
      for (const name of names.split(' ')) coats[M[name]] = mip;
    };

    // The clearing. A different direction to the tufts on each neighbouring square.
    stamp('grass grass2 moss gold1 gold2 dry', (r, wash) => {
      wash(0x65807d, 16, 7, 4); wash(0x52847a, 22, 3, 2, 25); wash(0x98956f, 21, 5, 2, 50);
      for (const [x, y] of [[5, 8], [16, 4], [27, 21], [14, 25], [8, 17], [22, 12]]) {
        r(x - 3, y, 8, 2, 0x354e63); r(x + 1, y - 2, 3, 3, 0x609344);
        r(x + 3, y - 3, 2, 2, 0xb0c558); r(x - 2, y - 2, 2, 2, 0x9ba66c);
      }
    });
    stamp('leaf leaf2 leaf3 leafY pine acacia pink redf', (r, wash) => {
      wash(0x434f70, 35, 7, 6); wash(0x688a79, 24, 4, 4, 40);
      for (let i = 0; i < 24; i++) {
        const x = 31 * noise(i * 3) | 0, y = 30 * noise(i * 5) | 0;
        r(x - 2, y, 6, 5, 0x31445d); r(x, y - 2, 6, 4, 0x7e9360);
        r(x + 2, y - 3, 4, 3, 0xbbaf74); r(x + 5, y - 4, 2, 2, 0xd4bf8a);
      }
    });
    stamp('soil soil2 rock rock2 cliff cliff2 kopje sand snow path', (r, wash) => {
      wash(0x646b80, 18, 8, 4); wash(0x575f72, 12, 5, 2, 37);
      wash(0xa19a8b, 22, 6, 1, 57); wash(0x706973, 35, 2, 2, 81);
    });
    stamp('trunk wood', (r, wash) => {
      wash(0x654e5b, 20, 2, 16); wash(0xc59374, 12, 1, 12, 25);
      for (let x = 0; x < 32; x += 8) { r(x, 0, 1, 32, 0x3b4053); r(x + 1, 0, 1, 32, 0xbba36f); }
    });

    // Courses of warm brick, fluted tiles, pale plaster and salt-stained granite.
    stamp('brick stone', (r, wash) => {
      for (let y = 0; y < 32; y += 8) {
        r(0, y, 32, 1, 0x53536a); r(0, y + 1, 32, 1, 0xa2a1a8);
        for (let x = (y + 2) % 16; x < 32; x += 16) {
          r(x, y, 1, 8, 0x53536a); r(x + 2, y + 2, 7, 2, 0x918976);
        }
      }
      wash(0x6e6672, 21, 3, 1); wash(0xac927b, 19, 2, 1, 31);
    });
    stamp('terra terra2', r => {
      for (let x = 0; x < 32; x += 8) {
        r(x, 0, 2, 32, 0x46365a); r(x + 2, 0, 2, 32, 0x675269);
        r(x + 5, 0, 2, 32, 0xa8ac9b);
      }
      for (const y of [0, 16]) { r(0, y, 32, 2, 0x412d40); r(0, y + 2, 32, 1, 0xd1ab7c); }
    });
    stamp('blue slate cream mint ochre rose roofG', (r, wash, inset) => {
      wash(0x717182, 24, 4, 2); wash(0x929186, 20, 2, 3, 50);
      inset(0, 0xaaa892, 0x555369); r(0, 29, 32, 2, 0x68687a);
    });
    stamp('pave pave2 quay road dash', (r, wash, inset) => {
      wash(0x636581, 25, 2, 2); wash(0xa09a84, 26, 2, 1, 26);
      inset(0, 0x464353, 0x6b6668); inset(1, 0xbaae99, 0x777782);
      for (const x of [3, 27]) for (const y of [3, 27]) r(x, y, 2, 2, 0x59596f);
    });
    stamp('blueW brickW slateW creamW mintW ochreW roseW', (r, wash) => {
      wash(0x717182, 24, 4, 2);
      r(2, 5, 28, 22, 0x3c3443); r(4, 5, 24, 20, 0x121222);
      for (const x of [5, 17]) {
        r(x, 6, 10, 18, GLASS | 0x39536d); r(x + 1, 8, 9, 15, GLASS | 0x8a918a);
        for (let j = 0; j < 9; j++) r(x + 1 + j, 18 - j, 1, 4, GLASS | 0xcddddb);
        r(x, 11, 10, 1, 0x111926); r(x + 1, 8, 6, 1, GLASS | 0xf2eeb6);
      }
      r(1, 3, 30, 2, 0x404158); r(1, 2, 30, 1, 0xdecca4);
      r(1, 25, 30, 2, 0xbda78c); r(1, 25, 30, 1, 0xffe9c2); r(3, 27, 26, 2, 0x564655);
    });
    stamp('boxR boxB boxG boxY steel', (r, wash, inset) => {
      for (let i = 2; i < 30; i += 4) { r(i, 2, 1, 28, 0x435068); r(i + 1, 2, 1, 28, 0xa0a5a4); }
      inset(0, 0xd3b789, 0x383245); inset(1, 0x564958, 0x979599);
      r(4, 5, 9, 5, 0xeddaa1); r(5, 6, 7, 2, 0x454658);
    });


    // Characters at street level. Keep the smile on the front of the frog's snout.
    stamp('frog snout', (r, wash) => {
      wash(0x628581, 14, 4, 3); r(0, 0, 32, 3, 0xb0a577);
      r(0, 24, 32, 8, 0x779da4);
      for (const x of [1, 25]) { r(x, 9, 6, 7, 0x264986); r(x + 1, 8, 4, 2, 0xc2c96f); }
    });
    stamp('smile', r => {
      r(0, 0, 32, 3, 0xb4b568); r(2, 3, 9, 2, 0xe6d999);
      r(0, 25, 32, 7, 0xa8acf7); r(4, 27, 24, 5, 0xf4d4ff);
      for (const x of [10, 20]) { r(x, 10, 2, 4, 0x172838); r(x, 14, 2, 1, 0xabc497); }
      for (const x of [2, 25]) { r(x, 16, 5, 3, 0xf07c80); r(x + 1, 14, 1, 2, 0xe7db83); }
      r(5, 23, 22, 2, 0x06121a); r(2, 20, 3, 3, 0x06121a); r(27, 20, 3, 3, 0x06121a);
    });
    stamp('iris', r => {
      r(0, 0, 32, 32, 0x040408); r(2, 16, 28, 14, 0x072126);
      r(4, 21, 24, 7, 0x125854); r(5, 9, 22, 16, 0x020308);
      r(4, 3, 10, 9, 0xffffff); r(21, 20, 5, 4, 0x88bcda);
    });
    stamp('ele ele2', (r, wash) => {
      r(0, 0, 32, 4, 0xaba29e); r(0, 21, 32, 11, 0x55638a);
      r(0, 28, 32, 4, 0x3a3d59); wash(0x677499, 9, 4, 2);
      for (const y of [12, 16]) { r(9, y, 16, 1, 0x484360); r(12, y + 1, 12, 1, 0x9493b7); }
    });
    stamp('ear', (r, wash, inset) => {
      inset(0, 0xd8c3b4, 0x3c3556); r(4, 3, 24, 21, 0x573452);
      r(5, 5, 22, 19, 0xc5767e); r(8, 11, 16, 16, 0x975b74);
      r(7, 5, 18, 2, 0xeb9786); wash(0x664967, 8, 2, 3);
    });
    stamp('pane', (r, wash, inset) => {
      for (let x = 0; x < 32; x++) {
        r(x, 0, 1, 10, 0x9299ad); r(x, 10, 1, 4, 0xc9dae4);
        r(x, 14, 1, 18, 0x3d4d60); r(x, 28 - x, 1, 4, 0xe1e9ed);
      }
      inset(0, 0x232639, 0x767795);
    });


    // The key's four little enamel squares recur on the bronze plates and the offending die.
    const plate = (r, wash, inset) => {
      r(0, 0, 32, 5, 0xbdac96); r(0, 5, 32, 3, 0xa99077);
      r(0, 10, 32, 7, 0x624558); r(0, 24, 32, 8, 0x423349);
      for (let x = 0; x < 32; x++) r(x, 33 - x, 1, 5, 0xa9906b);
      wash(0xa79a77, 12, 4, 1);
      inset(0, 0xfff8d2, 0x281f30); inset(1, 0xb19e87, 0x503846);
      inset(3, 0x3b283c, 0xcead83);
    };
    stamp('brass gold gold3', (r, wash, inset) => {
      plate(r, wash, inset);
      for (const x of [6, 22]) for (const y of [6, 22]) {
        r(x, y, 4, 5, 0x221724); r(x, y, 3, 3, 0xffe3ac); r(x, y + 2, 3, 1, 0x63506a);
      }
      for (let i = 0; i < 11; i++) r(10 + i, 12 + min(i, 10 - i), 1, 3, 0x684a56);
    });
    stamp('gear', (r, wash, inset) => {
      for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
        const u = abs(x - 15.5), v = abs(y - 15.5), d = max(u, v, (u + v) * 0.707);
        const shine = x + y < 30, edge = shine ? 0xffefae : 0x977466, well = shine ? 0x2e1c24 : 0x694055;
        const spoke = min(abs(u - v) * 0.707, u, v);
        r(x, y, 1, 1, d > 15 ? edge : d > 14 ? well : d > 12 ? 0xc28a5a :
          d > 11 ? edge : d > 7 ? (spoke < 1 ? edge : 0x160f21) :
          d > 6 ? well : d > 5 ? edge : d > 4 ? 0x6c5352 : 0x1c192a);
      }
      for (const x of [13, 17]) for (const y of [13, 17]) r(x, y, 2, 2, 0xfff5aa);
    });
    stamp('rail', (r, wash, inset) => {
      r(0, 0, 32, 32, 0x422c34);
      for (const y of [1, 21]) { r(0, y, 32, 8, 0xac8668); r(0, y + 1, 32, 2, 0xffecb3); }
      for (const x of [0, 15, 30]) r(x, 12, 2, 6, 0xdcb774);
    });
    stamp('core', (r, wash, inset) => {
      r(0, 14, 32, 18, 0x707381); wash(0x63697a, 18, 2, 1);
      inset(0, 0x2b2234, 0x151526); inset(1, 0xd4b990, 0x423449);
      inset(4, 0x5b5963, 0x878682);
      for (const x of [2, 28]) for (const y of [2, 28]) r(x, y, 2, 2, 0xbf9a7c);
      for (const x of [8, 18]) for (const y of [8, 18]) {
        r(x, y, 6, 6, 0x575865); r(x + 1, y + 1, 4, 4, 0x687989);
      }
    });
    stamp('amber amber2 bulb', (r, wash, inset) => {
      inset(0, 0xffecab, 0x683747); inset(1, 0xae7542, 0xaa583a);
      for (let i = 0; i < 28; i++) r(2 + i, 2, 1, 28 - i, 0xffb785);
      r(4, 3, 13, 3, 0xfaffff); r(4, 6, 3, 6, 0xe4e9ed);
    });
    stamp('dieD', (r, wash, inset) => {
      plate(r, wash, inset);
      for (const x of [7, 18]) for (const y of [7, 18]) {
        r(x, y, 7, 7, 0x242752); r(x + 2, y + 2, 3, 3, 0xd9a779);
      }
    });
    stamp('dieR', (r, wash, inset) => {
      r(0, 0, 32, 3, 0xa4cdef); r(0, 26, 32, 6, 0x53314d);
      for (let x = 0; x < 32; x++) r(x, 24 - x, 1, 6, 0xa1bfdc);
      inset(0, 0xb1d2ff, 0x3b2345);
    });
    stamp('pip', (r, wash, inset) => {
      inset(0, 0x270308, 0xd65546); inset(1, 0x6d3027, 0xf88d67);
      inset(2, 0xb57864, 0xf4dfad); r(6, 6, 20, 20, 0xffe9c0);
    });
    return true;
  });


  const DU = d => ((d >> 1) + 1) % 3, DV = d => ((d >> 1) + 2) % 3;
  const wave = (x, y, s) => { const X = floor(x), Y = floor(y), a = soft(x - X), b = soft(y - Y), n = (i, j) => noise((X + i) * 12.9 + (Y + j) * 78.2 + s * 37.7); return lerp(lerp(n(0, 0), n(1, 0), a), lerp(n(0, 1), n(1, 1), a), b); };
  // A pen for one side: put(p, q, w, what) with p and q the two world axes named for that land. Nothing crosses a tile's edge.
  function pen(d, swap) {
    const A = LANDS[d]; let bx = 0, by = 0, B = false;
    const at = (p, q, w) => (w + LOW) * W3 * W3 + (swap ? p * W3 + q : q * W3 + p);
    const me = { put(p, q, w, m, over = true) { if (p < 0 || q < 0 || p > 47 || q > 47 || w < -LOW || w >= HT - LOW || B && (p >> 4 !== bx || q >> 4 !== by)) return; const i = at(p, q, w); if (over || !A[i]) A[i] = m; }, get: (p, q, w) => p < 0 || q < 0 || p > 47 || q > 47 || w >= HT - LOW ? 0 : A[at(p, q, w)],
      keep(p, q) { B = p !== undefined; bx = p >> 4; by = q >> 4; }, box(p0, q0, w0, a, b, h, m) { for (let p = p0; p < p0 + a; p++) for (let q = q0; q < q0 + b; q++) for (let w = w0; w < w0 + h; w++) me.put(p, q, w, typeof m === 'function' ? m(p, q, w) : m); },
      ground(h, top, deep1) { for (let p = 0; p < 48; p++) for (let q = 0; q < 48; q++) { const k = h(p, q); for (let w = -LOW; w < k; w++) me.put(p, q, w, w === k - 1 ? top(p, q, k) : deep1); } },
      wet(p, q, m = M.water, lvl = -1) { for (let w = lvl; w < HT - LOW; w++) me.put(p, q, w, 0); me.put(p, q, lvl - 1, m); }, top(p, q) { let w = HT - LOW - 1; while (w >= -LOW && !me.get(p, q, w)) w--; return w + 1; } };
    return me;
  }
  // Things that stand on the ground.
  const crownOf = (G, p, q, w, r, h, m, s = 0) => { const R = ceil(r); for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) for (let k = 0; k < h; k++) { const y = (k + 0.5) / h * 2 - 1, e = (a * a + b * b) / (r * r) + y * y * 0.8; if (e < 1 - 0.22 * noise(a * 3.1 + b * 7.7 + k * 5.3 + p + s)) G.put(p + a, q + b, w + k, typeof m === 'function' ? m(a, b, k) : m, false); } };
  function tree(G, p, q, kind, s) {
    G.keep(p, q); const g = G.top(p, q), n = noise(s), t = (h, m = M.trunk) => { for (let w = 0; w < h; w++) G.put(p, q, g + w, m); };
    if (kind === 'broad') { const h = 2 + floor(n * 3), m = [M.leaf, M.leaf2, M.leaf3][floor(noise(s + 1) * 3)], f = noise(s + 2) > 0.84; t(h + 2); crownOf(G, p, q, g + h, 2.5 + 0.6 * noise(s + 3), 4, (a, b, k) => f && noise(a * 5 + b * 11 + k * 3 + s) > 0.72 ? M.pink : noise(a + b * 3 + k * 7 + s) > 0.72 ? M.leaf2 : m, s); }
    if (kind === 'tall') { const h = 6 + floor(n * 3); t(h + 1); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) G.put(p + a, q + b, g, M.trunk); crownOf(G, p, q, g + h, 3.4, 3, (a, b, k) => k === 2 ? M.leaf2 : M.leaf3, s); crownOf(G, p + 1, q - 1, g + h - 3, 1.7, 2, M.leaf, s + 4); }
    if (kind === 'palm') { const h = 4 + floor(n * 3); t(h); G.put(p, q, g + h, M.leaf2); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { G.put(p + a, q + b, g + h, M.leaf2); G.put(p + 2 * a, q + 2 * b, g + h, M.leafY); G.put(p + 3 * a, q + 3 * b, g + h - 1, M.leaf2); G.put(p + a + b, q + b + a, g + h - 1, M.leaf); } }
    if (kind === 'flat') { const h = 3 + floor(n * 2); t(h); G.put(p + 1, q, g + h - 1, M.trunk); crownOf(G, p, q, g + h, 3.3, 2, M.acacia, s); crownOf(G, p + 1, q + 1, g + h + 1, 1.9, 1.6, M.leafY, s); }
    if (kind === 'pine') { const h = 5 + floor(n * 3); t(1); for (let w = 1; w < h; w++) { const r = (h - w) * 0.42 + (w % 2 ? 0.7 : 0); for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) if (hypot(a, b) <= r) G.put(p + a, q + b, g + w, g > 5 && w > h - 3 ? M.snow : M.pine); } }
    if (kind === 'bush') crownOf(G, p, q, g, 1.5, 1.6, noise(s + 1) > 0.6 ? M.leafY : M.leaf2, s);
    if (kind === 'round') { t(2); crownOf(G, p, q, g + 2, 1.7, 2.4, noise(s) > 0.75 ? M.pink : M.leaf2, s); }
    G.keep();
  }
  const WALLS = [['cream', 'creamW'], ['brick', 'brickW'], ['blue', 'blueW'], ['slate', 'slateW'], ['mint', 'mintW'], ['ochre', 'ochreW'], ['rose', 'roseW']].map(a => a.map(k => M[k]));
  function house(G, p, q, a, b, h, style, s, base = 0) {
    const [wall, win] = WALLS[style]; G.box(p, q, base, a, b, h, (x, y, w) => { const i = x === p || x === p + a - 1 ? y - q : x - p, edge = (x === p || x === p + a - 1) && (y === q || y === q + b - 1); return !edge && w > base && (w - base) % 2 === 1 && w < base + h - 1 && (i % 2 === 1 || a < 4) ? win : w === base ? M.stone : wall; });
  }
  function tower(G, p, q, a, b, h, style, s) {
    house(G, p, q, a, b, h, style, s); const r = noise(s + 9), t = h; for (let x = p; x < p + a; x++) for (let y = q; y < q + b; y++) G.put(x, y, t - 1, x === p || y === q || x === p + a - 1 || y === q + b - 1 ? WALLS[style][0] : M.roofG);
    if (r < 0.3) { for (let x = p; x < p + a; x++) for (let y = q; y < q + b; y++) if (noise(x * 7 + y * 3 + s) > 0.4) G.put(x, y, t, M.leaf2); G.put(p + 1, q + 1, t, M.trunk); crownOf(G, p + 1, q + 1, t + 1, 1.4, 2, M.leaf2, s); }
    else if (r < 0.6) { G.box(p + 1, q + 1, t, a - 2, b - 2, 2, M.steel); } else if (r < 0.8) { G.put(p + 1, q + 1, t, M.steel); G.put(p + 2, q + 2, t, M.wood); G.put(p + 2, q + 2, t + 1, M.wood); } else { house(G, p + 1, q + 1, a - 2, b - 2, 4, style, s, t); G.put(p + 2, q + 2, t + 4, M.steel); G.put(p + 2, q + 2, t + 5, M.steel); G.put(p + 2, q + 2, t + 6, M.lampL); }
  }
  function cottage(G, p, q, a, b, h, style, along, s) { // a gable roof of stepped tiles
    house(G, p, q, a, b, h, style, s); const m = noise(s) > 0.5 ? M.terra : M.terra2, d = along ? b : a; for (let k = 0; k * 2 < d; k++) for (let x = p; x < p + a; x++) for (let y = q; y < q + b; y++) { const i = along ? y - q : x - p; if (i >= k && i < d - k) G.put(x, y, h + k, m); } if (noise(s + 3) > 0.5) { G.put(p + 1, q + 1, h + 1, M.brick); G.put(p + 1, q + 1, h + 2, M.brick); }
  }
  const inTile = x => x & 15, street = x => inTile(x) > 5 && inTile(x) < 10, paint3 = (a, b) => (p, q) => noise(p * 3.3 + q * 9.1) > 0.5 ? a : b;
  const BUILD = [
    // +x, the savanna (z, y): a river out of the jungle fills a water hole
    () => { const G = pen(0, true), wetAt = (z, y) => z < 22 && abs(y - 23.5 - 1.6 * sin(z / 16 * tau)) < 2 || hypot(z - 25, (y - 24) * 1.15) < 6.6; G.ground((z, y) => hypot(z - 40, y - 8) < 5.5 ? floor(max(0, 6.6 - hypot(z - 40, y - 8) * 1.1 + wave(z / 2, y / 2, 3) * 2)) : 0, (z, y, k) => k > 0 ? M.kopje : wave(z / 7, y / 7, 1) > 0.62 ? M.path : paint3(M.gold1, M.dry)(z, y), M.soil);
      for (let z = 0; z < 48; z++) for (let y = 0; y < 48; y++) if (wetAt(z, y)) G.wet(z, y); else if (wetAt(z + 1, y) || wetAt(z - 1, y) || wetAt(z, y + 1) || wetAt(z, y - 1)) G.put(z, y, -1, M.grass2);
      for (let i = 0, n = 0; i < 90 && n < 15; i++) { const z = floor(noise(i + 11) * 48), y = floor(noise(i + 91) * 48); if (wetAt(z, y) || wetAt(z + 2, y) || wetAt(z, y + 2) || G.top(z, y) || inTile(z) < 3 || inTile(z) > 12 || inTile(y) < 3 || inTile(y) > 12) continue; tree(G, z, y, i % 4 ? 'flat' : 'bush', i + 5); n++; } for (let i = 0; i < 70; i++) { const z = floor(noise(i + 211) * 48), y = floor(noise(i + 291) * 48); if (!G.top(z, y) && !wetAt(z, y)) G.put(z, y, 0, i % 5 ? M.dry : M.kopje); } },
    // -x, the highlands (z, y): a spring, a fall, and the river down to the jungle
    () => { const G = pen(1, true), h = (z, y) => { const e = min(47 - z, y + 1, 48 - y) / 7, a = unit((z - 15) / 14 + 0.5 * wave(z / 6, y / 6, 7) - 0.15); return floor(min(1, e + 0.15) * (a * 9 + 2 * wave(z / 4, y / 4, 8)) * (z > 15 ? 1 : 0.35)); }, river = (z, y) => abs(y - 23.5 - (z < 16 ? 1.6 * sin(z / 16 * tau) : 0)) < 2;
      G.ground(h, (z, y, k) => k > 7 ? M.snow : k > 3 ? noise(z * 3 + y) > 0.5 ? M.cliff : M.cliff2 : noise(z * 5 + y * 3) > 0.35 ? M.grass : M.moss, M.cliff); for (let z = 0; z < 48; z++) for (let y = 0; y < 48; y++) for (let w = 0; w < 12; w++) if (G.get(z, y, w) === M.cliff && (w + floor(wave(z / 5, y / 5, 2) * 2)) % 3 === 0) G.put(z, y, w, M.cliff2);
      for (let z = 0; z < 42; z++) for (let y = 0; y < 48; y++) if (river(z, y)) { if (z < 27) G.wet(z, y); else if (z === 27) { G.wet(z, y); for (let w = -2; w < 8; w++) G.put(z, y, w, M.fall); } else { for (let w = 0; w < 8; w++) G.put(z, y, w, M.cliff); G.wet(z, y, M.water, 7); } } else if (z > 27 && z < 42 && (river(z, y - 1) || river(z, y + 1))) { for (let w = 0; w < 8; w++) G.put(z, y, w, M.cliff); G.put(z, y, 7, M.snow); }
      for (let i = 0, n = 0; i < 160 && n < 30; i++) { const z = floor(noise(i + 311) * 48), y = floor(noise(i + 391) * 48); if (river(z, y) || river(z, y + 2) || river(z, y - 2) || inTile(z) < 2 || inTile(z) > 13 || inTile(y) < 2 || inTile(y) > 13) continue; tree(G, z, y, 'pine', i); n++; } },
    // +y, the city (x, z): streets, towers, and the canal
    () => { const G = pen(2, true); G.ground(() => 0, (x, z) => { const a = street(x) && (x < 16 || x > 31), b = street(z) && (x < 16 || x > 31); return a || b ? a && !b && (inTile(x) === 7 && inTile(z) % 3 === 0) || b && !a && (inTile(z) === 7 && inTile(x) % 3 === 0) ? M.dash : !(a && b) && (a && (inTile(z) === 5 || inTile(z) === 10) && x % 2 || b && (inTile(x) === 5 || inTile(x) === 10) && z % 2) ? M.dash : M.road : paint3(M.pave, M.pave2)(x, z); }, M.soil2);
      for (let z = 0; z < 48; z++) for (let x = 22; x < 26; x++) { G.wet(x, z); } for (let z = 0; z < 48; z++) for (const x of [21, 26]) { G.put(x, z, -1, M.stone); if (z >> 4 !== 1 && inTile(z) % 5 === 2) G.put(x, z, 0, M.stone); } for (const z0 of [7, 23, 39]) for (let x = 20; x < 28; x++) for (let z = z0; z < z0 + 2; z++) { G.put(x, z, x > 21 && x < 26 ? 0 : -1, M.stone); if (x === 21 || x === 26) G.put(x, z, 0, M.stone); }
      for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) { const x0 = i * 16, z0 = k * 16, s = i * 31 + k * 7; if (i === 1) { for (const [x, d] of [[17, 0], [28, 1]]) for (const [z, l] of [[1, 5], [6, 4], [10, 5]]) { const n = s + z + d * 50; G.keep(x, z0 + z); const h = 4 + 2 * floor(noise(n) * 2.6); house(G, x, z0 + z, 3, l, h, floor(noise(n + 2) * 7), n); G.box(x, z0 + z, h, 3, l, 1, noise(n + 4) > 0.5 ? M.terra : M.roofG); G.keep(); } if (k !== 1) for (const z of [3, 13]) { tree(G, 20, z0 + z, 'round', s + z); tree(G, 27, z0 + z, 'round', s + z + 3); } continue; }
        for (const [a, b] of [[0, 0], [10, 0], [0, 10], [10, 10]]) { const n = s * 3 + a * 2 + b, x = x0 + a, z = z0 + b; if (i === 2 && k === 2 && !a) { if (b) continue; G.keep(x, z); house(G, 33, 33, 3, 4, 3, 6, 3); G.box(33, 33, 3, 3, 4, 1, M.terra); for (let j = 0; j < 4; j++) G.put(36, 33 + j, 2, j % 2 ? M.snow : M.boxR); G.keep(); continue; } G.keep(x, z); if (noise(n + 40) < 0.2) { G.box(x, z, -1, 6, 6, 1, M.grass2); G.keep(); tree(G, x + 2, z + 2, 'broad', n + 1); tree(G, x + 4, z + 4, 'round', n + 2); continue; } const c = 1 - hypot(x - 21, z - 21) / 42; tower(G, x + (a ? 0 : 1), z + (b ? 0 : 1), 5, 5, 4 + 2 * floor((noise(n) * 0.75 + 0.4 * c) * 3.7), floor(noise(n + 7) * 7), n); G.keep(); } } },
    // -y, the old town (x, z): red roofs along the canal
    () => { const G = pen(3, true); G.ground(() => 0, (x, z) => noise(x * 5 + z * 3) > 0.45 ? M.stone : M.pave2, M.soil); for (let z = 0; z < 48; z++) for (let x = 22; x < 26; x++) G.wet(x, z); for (const z0 of [7, 23, 39]) for (let x = 20; x < 28; x++) for (let z = z0; z < z0 + 2; z++) { G.put(x, z, x > 21 && x < 26 ? 0 : -1, M.brick); if (x === 21 || x === 26) G.put(x, z, 0, M.brick); }
      for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) { const s = i * 17 + k * 41, x0 = i * 16, z0 = k * 16; if (i === 1) { for (const x of [16, 27]) for (const [z, l] of [[0, 7], [9, 7]]) { G.keep(x, z0 + z); cottage(G, x, z0 + z, 5, l, 3 + floor(noise(s + z + x) * 3), [0, 5, 6, 1][floor(noise(s + z * 3 + x) * 4)], false, s + z + x); G.keep(); } continue; }
        if (i === 2 && k === 1) { G.keep(x0, z0); G.box(x0 + 1, z0 + 1, 0, 5, 5, 12, (x, z, w) => w > 8 && w < 11 && (x - x0 - 1) % 2 && (z - z0 - 1) % 2 === 0 ? M.creamW : w === 11 || w === 7 ? M.stone : M.cream); for (let j = 0; j < 4; j++) G.box(x0 + 1 + j, z0 + 1 + j, 12 + j, 5 - 2 * j, 5 - 2 * j, 1, M.terra2); G.box(x0 + 10, z0 + 7, 0, 4, 4, 1, M.stone); G.box(x0 + 11, z0 + 8, 0, 2, 2, 1, M.water); G.put(x0 + 11, z0 + 8, 1, M.stone); G.keep(); cottage(G, x0 + 9, z0, 7, 5, 4, 5, false, 8); tree(G, x0 + 3, z0 + 12, 'round', 5); tree(G, x0 + 13, z0 + 13, 'round', 55); continue; }
        for (const [a, b, w, d] of [[0, 0, 7, 6], [9, 0, 7, 6], [0, 9, 6, 7], [9, 8, 7, 5]]) { const n = s + a * 3 + b * 5; G.keep(x0 + a, z0 + b); cottage(G, x0 + a, z0 + b, w, d, 3 + floor(noise(n) * 3), [0, 5, 6, 1, 0][floor(noise(n + 1) * 5)], w < d ? false : true, n); G.keep(); } tree(G, x0 + 12, z0 + 14, 'round', s); } },
    // +z, the harbour (x, y): the canal runs out between the quays into the sea
    () => { const G = pen(4, false), land = (x, y) => y >= 34 || y < 7 + 2 * wave(x / 5, 0, 4) || hypot(x - 24, y - 24) < 4.6; G.ground(() => 0, (x, y) => y >= 34 ? noise(x + y * 7) > 0.5 ? M.quay : M.pave2 : hypot(x - 24, y - 24) < 4.6 ? M.grass : M.sand, M.rock2); for (let x = 0; x < 48; x++) for (let y = 0; y < 48; y++) if (!land(x, y) || x > 21 && x < 26 && !(y > 12 && y < 30)) G.wet(x, y, M.sea);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const h = 1 + floor(noise(i * 3 + j * 11) * 4); for (let k = 0; k < h; k++) G.box(1 + i * 3 + (i > 1 ? 2 : 0), 35 + j * 4, k * 2, 2, 3, 2, [M.boxR, M.boxB, M.boxG, M.boxY][floor(noise(i + j * 5 + k * 3) * 4)]); }
      const cr = (x, y) => { for (const [a, b] of [[0, 0], [5, 0], [0, 4], [5, 4]]) G.box(x + a, y + b, 0, 1, 1, 9, M.craneY); G.box(x, y, 8, 6, 5, 1, M.craneY); G.box(x + 2, y - 7, 9, 2, 14, 1, M.craneY); G.box(x + 2, y + 3, 10, 2, 3, 2, M.steel); G.box(x + 2, y - 6, 5, 2, 2, 1, M.boxR); G.put(x + 2, y - 6, 8, M.steel); G.put(x + 2, y - 6, 7, M.steel); G.put(x + 2, y - 6, 6, M.steel); }; G.keep(33, 35); cr(39, 39); G.keep(); G.keep(20, 40); G.keep(); cottage(G, 33, 42, 5, 5, 4, 1, true, 3); house(G, 17, 41, 4, 6, 6, 3, 4); house(G, 27, 40, 4, 7, 4, 1, 6); G.box(27, 40, 4, 4, 7, 1, M.roofG);
      G.keep(1, 17); for (let y = 0; y < 13; y++) { const w = y > 10 ? 1 : y > 9 ? 2 : 3; G.box(8 - w, 18 + y, -1, 2 * w, 1, 2, M.hullN); G.box(8 - w, 18 + y, 1, 2 * w, 1, 1, y < 4 ? M.hullN : M.hullR); } house(G, 6, 18, 4, 3, 5, 0, 3, 2); for (let i = 0; i < 3; i++) G.box(6, 22 + i * 2, 2, 4, 2, 1 + i % 2, [M.boxB, M.boxY, M.boxG][i]); G.keep();
      G.keep(24, 24); G.box(23, 23, 0, 3, 3, 9, (x, y, w) => w % 4 < 2 ? M.boxR : M.snow); G.put(24, 24, 9, M.lampL); G.put(23, 23, 9, M.steel); G.put(25, 25, 9, M.steel); G.put(23, 25, 9, M.steel); G.put(25, 23, 9, M.steel); G.box(23, 23, 10, 3, 3, 1, M.boxR); G.put(21, 26, 0, M.leaf2); G.put(27, 22, 0, M.leaf2); G.keep();
      for (const [x, y] of [[36, 20], [42, 26]]) { G.box(x, y, -1, 2, 5, 1, M.steel); G.box(x, y + 1, 0, 2, 3, 1, M.wood); for (let w = 1; w < 8; w++) { G.put(x, y + 2, w, M.wood); for (let k = 1; k < 5 - w * 0.6; k++) G.put(x, y + 2 - k, w, M.snow); } } for (const [x, y] of [[3, 3], [11, 4], [18, 3], [29, 3], [36, 4], [44, 3]]) tree(G, x, y, 'palm', x); for (let i = 0; i < 4; i++) { G.put(5 + i * 9 + (i > 1 ? 4 : 0), 5, 0, M.boxR); G.put(6 + i * 9 + (i > 1 ? 4 : 0), 5, 0, M.snow); } },
    // -z, the jungle (x, y): four rivers run out from under the lens in its middle
    () => { const G = pen(5, false), off = (a, b) => abs(b - 23.5 - 1.7 * sin(inTile(a) / 16 * tau)) < 2, river = (x, y) => (y < 16 || y > 31) && off(y, x) || (x < 16 || x > 31) && off(x, y), near = (x, y, r) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (river(x + a, y + b)) return true; return false; }, clear = (x, y) => x > 26 && x < 32 && y > 33 && y < 46;
      G.ground((x, y) => near(x, y, 2) || clear(x, y) || x >> 4 === 1 && y >> 4 === 1 ? 0 : floor(2.6 * wave(x / 6, y / 6, 5)) * (min(x, y, 47 - x, 47 - y) > 1 ? 1 : 0), (x, y) => near(x, y, 1) ? M.sand : clear(x, y) ? M.grass2 : noise(x * 3 + y * 5) > 0.5 ? M.grass : M.moss, M.soil); for (let x = 0; x < 48; x++) for (let y = 0; y < 48; y++) if (river(x, y)) G.wet(x, y);
      for (let i = 0, n = 0; i < 700 && n < 66; i++) { const x = floor(noise(i + 511) * 48), y = floor(noise(i + 1391) * 48), a = inTile(x), b = inTile(y); if (near(x, y, 2) || clear(x, y) || x >> 4 === 1 && y >> 4 === 1 || a < 2 || a > 13 || b < 2 || b > 13 || G.get(x, y, G.top(x, y) - 1) === M.trunk || G.get(x, y, 3) || G.get(x + 1, y, 3) || G.get(x - 1, y, 3)) continue; tree(G, x, y, i % 7 === 0 ? 'tall' : i % 7 === 1 ? 'palm' : i % 7 === 5 ? 'bush' : 'broad', i); n++; }
      for (let i = 0; i < 60; i++) { const x = floor(noise(i + 611) * 48), y = floor(noise(i + 691) * 48); if (near(x, y, 0) || x >> 4 === 1 && y >> 4 === 1 || G.top(x, y) > 2) continue; G.put(x, y, G.top(x, y), i % 3 ? M.leaf2 : M.pink); }
      // The lens: a gold ring and a dome of amber glass.
      G.keep(24, 24); for (let x = 16; x < 32; x++) for (let y = 16; y < 32; y++) { const r = hypot(x - 23.5, y - 23.5); if (r >= 7.9) { G.put(x, y, -1, M.stone); continue; } for (let w = -1; w < 5; w++) { if (r > 5.6) { if (w < (r > 6.8 ? 1 : 2)) G.put(x, y, w, r > 6.8 ? M.gold3 : M.gold); } else if (w < 3.4 * sqrt(max(0, 1 - (r / 5.8) ** 2)) + 0.4) G.put(x, y, w, r < 2.6 ? M.amber2 : M.amber); } } G.keep(); }
  ];

  // ---- A piece: its blocks as faces, and for every corner how high the horizon stands all round, so the sun can move. ----
  const BINS = 8;
  function builder() { const q = [[], [], [], [], [], []]; return { q, push: (d, o) => q[d].push(o) }; }
  function pack(q, tiles, walls = false) {
    const n = q.reduce((s, a) => s + a.length, 0), P = new Float32Array(n * 3), D = new Float32Array(n * 2), I = new Uint8Array(n * 4), O = new Uint8Array(n * 5), H1 = new Uint8Array(n * BINS), H4 = new Uint8Array(n * BINS * 4), at = []; let i = 0;
    q.forEach((a, d) => { at.push(i); for (const o of a) { P.set(o.p, i * 3); D[i * 2] = o.su; D[i * 2 + 1] = o.sv; I.set([o.m, o.s, o.t, 0], i * 4); if (o.ao) { O.set([...o.ao, (o.ao[0] + o.ao[1] + o.ao[2] + o.ao[3]) / 4], i * 5); H4.set(o.h, i * BINS * 4); for (let b = 0; b < BINS; b++) H1[i * BINS + b] = (o.h[b] + o.h[b + BINS] + o.h[b + 2 * BINS] + o.h[b + 3 * BINS]) / 4; } else O.fill(220, i * 5, i * 5 + 5); i++; } }); at.push(i);
    return { n, P, D, I, O, H1, H4, at, tiles, walls };
  }
  const STEPS = [0.6, 1.4, 2.3, 3.4, 4.8, 6.6, 9, 12];
  function tileFaces(out, d, get, ti, edge) { // get(u, v, w): the block there; edge: which of its four sides are the cube's own edge
    const a = d >> 1, s = d & 1 ? -1 : 1, U = DU(d), V = DV(d), top = new Int8Array(N * N).fill(-LOW); for (let u = 0; u < N; u++) for (let v = 0; v < N; v++) for (let w = HT - LOW - 1; w >= -LOW; w--) if (get(u, v, w)) { top[u * N + v] = w + 1; break; }
    const sides4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], ends = [U * 2, U * 2 + 1, V * 2, V * 2 + 1];
    const corner = (pu, pv, pw, nu, nv, h, o) => { let open1 = 0, cnt = 0; const cu0 = floor(pu), cv0 = floor(pv), lid = cu0 >= 0 && cv0 >= 0 && cu0 < N && cv0 < N && top[cu0 * N + cv0] > pw + 0.01; for (let b = 0; b < BINS; b++) { const an = b * tau / BINS, du = cos(an), dv = sin(an); let m = lid ? 1.25 : 0; for (const t of STEPS) { const cu = floor(pu + du * t), cv = floor(pv + dv * t); if (cu < 0 || cv < 0 || cu >= N || cv >= N) break; const k = top[cu * N + cv] - pw; if (k > 0) m = max(m, atan2(k, t)); } h[o + b] = min(255, m / (PI / 2) * 255); if (!nu && !nv || du * nu + dv * nv > -0.1) { open1 += 1 - sin(m); cnt++; } } return 255 * (0.2 + 0.8 * open1 / cnt); };
    const emit = (dir, u, v, w, m) => { // dir: a side of the piece
      const c = [0, 0, 0]; c[U] = u - HALF; c[V] = v - HALF; c[a] = s > 0 ? HALF + w : -HALF - w - 1; const da = dir >> 1, n = dir & 1 ? -1 : 1, p = [...c]; if (n > 0) p[da] += 1;
      const A = (da + 1) % 3, B = (da + 2) % 3, h = new Uint8Array(BINS * 4), ao = [], nn = da === a ? [0, 0] : da === U ? [n, 0] : [0, n];
      for (let k = 0; k < 4; k++) { const q = [...p]; if (k === 1 || k === 2) q[A] += 1; if (k > 1) q[B] += 1; const cu = u + 0.5, cv = v + 0.5, cw = w + 0.5; let pu = q[U] + HALF, pv = q[V] + HALF, pw = s > 0 ? q[a] - HALF : -q[a] - HALF; pu += (cu - pu) * 0.3 + nn[0] * 0.55; pv += (cv - pv) * 0.3 + nn[1] * 0.55; if (da !== a) pw += (cw - pw) * 0.3; let o = corner(pu, pv, pw + 0.02, nn[0], nn[1], h, k * BINS); if (da !== a) { const gu = floor(pu), gv = floor(pv), g = gu < 0 || gv < 0 || gu >= N || gv >= N ? pw - 1 : top[gu * N + gv]; o *= 0.62 + 0.38 * unit((pw - g) / 3.5); } else if (n !== s) o *= 0.45; ao.push(o); }
      out.push(dir, { p, su: 1, sv: 1, m, s: floor(noise(u * 7.3 + v * 3.1 + w * 11.7 + d * 5) * 256), t: ti, ao, h });
    };
    for (let u = 0; u < N; u++) for (let v = 0; v < N; v++) for (let w = -LOW; w < HT - LOW; w++) { const m = get(u, v, w); if (!m) continue; const wet = MATS[m][1] === 1;
      if (!get(u, v, w + 1) && !(wet && w < 0 && (u === 0 && edge[1] || u === N - 1 && edge[0] || v === 0 && edge[3] || v === N - 1 && edge[2]))) emit(a * 2 + (s > 0 ? 0 : 1), u, v, w, m);
      if (w > 0 && !get(u, v, w - 1)) emit(a * 2 + (s > 0 ? 1 : 0), u, v, w, m);
      sides4.forEach(([x, y], k) => { const nu = u + x, nv = v + y, over = nu < 0 || nv < 0 || nu >= N || nv >= N; if (over ? w < 0 && edge[k] : get(nu, nv, w)) return; if (wet && w < 0 && !over) return; emit(ends[k], u, v, w, m); }); }
  }
  const readLand = (d, i, j) => { const A = LANDS[d], u0 = i * 16, v0 = j * 16; return (u, v, w) => u < 0 || v < 0 || u >= N || v >= N || w >= HT - LOW || w < -LOW ? 0 : A[(w + LOW) * W3 * W3 + (v0 + v) * W3 + u0 + u]; };
  // pos: where the piece belongs in the solved cube, each -1, 0 or 1
  function makePiece(pos) {
    const b = builder(), tiles = []; for (let d = 0; d < 6; d++) { const a = d >> 1, s = d & 1 ? -1 : 1, U = DU(d), V = DV(d); if (pos[a] === s) { tiles.push(d); tileFaces(b, d, readLand(d, pos[U] + 1, pos[V] + 1), tiles.length - 1, [pos[U] === 1, pos[U] === -1, pos[V] === 1, pos[V] === -1]); } }
    wallsOf(b, pos); return pack(b.q, tiles);
  }
  // The sides that hide in the joints: dark stone with a brass groove, and a green light at the crossing.
  function wallsOf(b, pos) { for (let d = 0; d < 6; d++) { const a = d >> 1, s = d & 1 ? -1 : 1, A = DU(d), B = DV(d); if (pos[a] === s) continue; const lo = [pos[A] === -1 ? -5 : -8, pos[B] === -1 ? -5 : -8], hi = [pos[A] === 1 ? 5 : 8, pos[B] === 1 ? 5 : 8], cut = [-8, -6.5, -5, -3, -1, 1, 3, 5, 6.5, 8];
    for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const u0 = max(lo[0], cut[i]), u1 = min(hi[0], cut[i + 1]), v0 = max(lo[1], cut[j]), v1 = min(hi[1], cut[j + 1]); if (u1 <= u0 || v1 <= v0) continue; const mid1 = i > 1 && i < 7 && j > 1 && j < 7, p = [0, 0, 0]; p[a] = s * (HALF + (mid1 ? GAP / 2 - 0.03 : 0)); p[A] = u0; p[B] = v0; b.push(d, { p, su: u1 - u0, sv: v1 - v0, m: i === 4 && j === 4 ? M.bulb : i === 4 || j === 4 ? M.brass : M.core, s: floor(noise(i * 3.1 + j * 7.7 + d) * 255), t: 9 }); }
    for (const [e, g, n] of [[A, B, 1], [A, B, -1], [B, A, 1], [B, A, -1]]) { const p = [0, 0, 0]; p[a] = s > 0 ? HALF : -HALF - GAP / 2; p[e] = n * 5; p[g] = -5; const dir = e * 2 + (n < 0 ? 1 : 0), first = DU(dir) === a; b.push(dir, { p, su: first ? GAP / 2 : 10, sv: first ? 10 : GAP / 2, m: M.brass, s: 9, t: 9 }); } } }

  // ---- Painting a piece where it stands: R its turn, T its place in the world. ----
  let fogAt = 1e9, fogC = [0.6, 0.75, 0.95], coreGlow = 0, hub = [0, 0, 0];
  const GLOW = [0.62, 0.98, 0.66], REDC = [0.95, 0.035, 0.03], LIT = [2.3, 1.35, 0.5];
  const toView = R => [0, 1, 2].flatMap(i => { const x = [R[i], R[i + 3], R[i + 6]]; return [dot(cam.r, x), dot(cam.u, x), dot(cam.w, x)]; });
  const inSight = (T, r) => { const v = view(T); if (v[2] < -r) return false; const z = max(v[2], 0.1) + r * 0.3, a = (BW / 2) / F, b = (BH / 2) / F; return abs(v[0]) < z * a + r * sqrt(1 + a * a) && abs(v[1]) < z * b + r * sqrt(1 + b * b); };
  // For the last shot the ground falls away with distance, as it does on something the size of a moon: bend is how fast, round
  // bendAt. It is a sum of two squares, so the corners of neighbouring blocks still meet.
  let bend = 0, dawn = false; const bendAt = [0, 8], sag = (x, z) => -bend * ((x - bendAt[0]) ** 2 + (z - bendAt[1]) ** 2);
  function piece(P, R, T, o = {}) {
    if (!inSight(T, 25)) return;
    const V = toView(R), t = view(T), eye = back(R, sub(cam.pos, T)), sl = back(R, SUN), hb = back(R, sub(hub, T)), hours = P.tiles.map(d => hour(sl[d >> 1] * (d & 1 ? -1 : 1))), red = o.red, flow = o.flow, fill = o.fill || 0;
    const az = P.tiles.map(d => { const f = (atan2(sl[DV(d)], sl[DU(d)]) / tau + 1) * BINS, i = floor(f); return [i % BINS, (i + 1) % BINS, f - i]; }), { P: pp, D, I, O, H1, H4, at } = P, K = PI / 2 / 255;
    for (let d = 0; d < 6; d++) {
      const a = d >> 1, n = d & 1 ? -1 : 1, A = DU(d), B = DV(d), nx0 = V[A * 3], ny0 = V[A * 3 + 1], nz0 = V[A * 3 + 2], mx0 = V[B * 3], my0 = V[B * 3 + 1], mz0 = V[B * 3 + 2], ea = eye[a], lam = max(0, sl[a] * n);
      const env = hours.map((h, i) => { const td = P.tiles[i], up = (td >> 1) === a ? ((td & 1 ? -1 : 1) === n ? 1 : 0.5) : 0.74, k = td & 1 ? -1 : 1, day = 1 - h.lit * 0.8, ut = td >> 1; return { upAxis: ut === a ? 0 : (A === ut ? 1 : 0) + (k < 0 ? 2 : 0), s0: h.sun[0] * lam, s1: h.sun[1] * lam, s2: h.sun[2] * lam, k0: h.sky[0] * up + h.sun[0] * 0.05 + fill, k1: h.sky[1] * up + h.sun[1] * 0.05 + fill, k2: h.sky[2] * up + h.sun[2] * 0.045 + fill, e: h.e, lit: h.lit, sky: h.sky, bu: -(sl[A] * 0.4 * day + (A === ut ? 0.22 * k : 0)), bv: -(sl[B] * 0.4 * day + (B === ut ? 0.22 * k : 0)) }; });
      const rev = P.tiles.length && eye[DU(P.tiles[0])] > 0; // near blocks first, so the far ones cost nothing
      for (let j = at[d], e = at[d + 1], i; j < e; j++) { i = rev ? at[d] + e - 1 - j : j;
        if (o.bare && I[i * 4 + 2] !== 9) continue;
        const x = pp[i * 3], y = pp[i * 3 + 1], z = pp[i * 3 + 2]; if ((ea - pp[i * 3 + a]) * n <= 0) continue;
        const su = D[i * 2], sv = D[i * 2 + 1]; let ux = nx0, uy = ny0, uz = nz0, vx = mx0, vy = my0, vz = mz0, h0 = 0; if (bend) { const wx = T[0] + R[0] * x + R[1] * y + R[2] * z, wz = T[2] + R[6] * x + R[7] * y + R[8] * z, a1 = (sag(wx + R[A] * su, wz + R[A + 6] * su) - (h0 = sag(wx, wz))) / su, a2 = (sag(wx + R[B] * sv, wz + R[B + 6] * sv) - h0) / sv; ux += cam.r[1] * a1; uy += cam.u[1] * a1; uz += cam.w[1] * a1; vx += cam.r[1] * a2; vy += cam.u[1] * a2; vz += cam.w[1] * a2; }
        const oz = t[2] + V[2] * x + V[5] * y + V[8] * z + cam.w[1] * h0, cz = oz + uz * su * 0.5 + vz * sv * 0.5; if (cz < -3) continue;
        const ox = t[0] + V[0] * x + V[3] * y + V[6] * z + cam.r[1] * h0, oy = t[1] + V[1] * x + V[4] * y + V[7] * z + cam.u[1] * h0, px = cz > 0.06 ? F / cz : 900;
        if (cz > 2 && (abs(ox) - 1.5 - su) * F > cz * BW * 0.5 + F || cz > 2 && (abs(oy) - 1.5 - su) * F > cz * BH * 0.5 + F) continue;
        const material = I[i * 4], m = MATS[material]; let kind = m[1]; const seed = I[i * 4 + 1], ti = I[i * 4 + 2], tone = 1 + m[2] * (seed / 127 - 1); let r = m[0][0] * tone, g = m[0][1] * tone, b = m[0][2] * tone, hot = 0;
        if (red) { const q = red.f - (HALF - (red.g[0] * (x + 0.5) + red.g[1] * (y + 0.5) + red.g[2] * (z + 0.5))) - 2.6 * (seed / 255); if (q > 0) { const w = unit(q / 1.6), l = 0.13 + 1.9 * (r + g + b) / 3, k = kind === 6 ? 0.3 : 0.94; r = lerp(r, REDC[0] * l, w * k); g = lerp(g, REDC[1] * l, w * k); b = lerp(b, REDC[2] * l, w * k); hot = q < 3.4 ? 0.9 * sin(PI * q / 3.4) : 0; } }
        if (flow && kind === 1 && P.tiles[ti] === flow.side) { const q = flow.dir > 0 ? pp[i * 3 + flow.ax] + 8.5 : 7.5 - pp[i * 3 + flow.ax], w = flow.f + 1.1 * noise(seed) - q; if (w < 0) { const e = unit(w + 1); r = lerp(MUD[0] * tone, 0.55, e * e); g = lerp(MUD[1] * tone, 0.62, e * e); b = lerp(MUD[2] * tone, 0.66, e * e); kind = 0; } else if (w < 2.4) { const e = 0.6 * (1 - w / 2.4); r = lerp(r, 0.9, e); g = lerp(g, 0.97, e); b = lerp(b, 1, e); } }
        if (ti === 9) { // in the joint: the key's light, and whatever sun falls in
          const E = o.open || 0, w = kind === 6 ? 1.1 + coreGlow : 0; for (let c = 0; c < 4; c++) { const qx = x + (A === 0 && (c === 1 || c === 2) ? su : 0) + (B === 0 && c > 1 ? sv : 0), qy = y + (A === 1 && (c === 1 || c === 2) ? su : 0) + (B === 1 && c > 1 ? sv : 0), qz = z + (A === 2 && (c === 1 || c === 2) ? su : 0) + (B === 2 && c > 1 ? sv : 0), dx = qx - hb[0], dy = qy - hb[1], dz = qz - hb[2], G = (0.35 + coreGlow) * 120 / (60 + dx * dx + dy * dy + dz * dz), s = lam * E; CC[c * 3] = r * (0.09 + G * GLOW[0] + s * 2 + w) + hot; CC[c * 3 + 1] = g * (0.11 + G * GLOW[1] + s * 1.9 + w); CC[c * 3 + 2] = b * (0.17 + G * GLOW[2] + s * 1.6 + w); }
          bu = -sl[A] * 0.3; bv = -sl[B] * 0.3; quad(ox, oy, oz, ux, uy, uz, vx, vy, vz, su, sv, px * min(su, sv), 0, seed, material); continue;
        }
        const h = env[ti], [b0, b1, bf] = az[ti], ob = i * 5, gw = kind === 6 ? 0.55 + 1.3 * h.lit : 0;
        if (kind === 2) { const on = seed % 100 < 62 ? dawn ? unit((h.lit * 1.2 - (seed * 37 % 101) / 101) * 5) : h.lit : 0; glassC[0] = lerp(0.05 + h.sky[0] * 0.34, LIT[0], on); glassC[1] = lerp(0.08 + h.sky[1] * 0.36, LIT[1], on); glassC[2] = lerp(0.12 + h.sky[2] * 0.42, LIT[2], on); if (hot || red) { glassC[0] = lerp(glassC[0], r + hot, 0.5); } }
        else if (kind === 1) { wu = [x, y, z][A] * 5; wv = [x, y, z][B] * 2.4; hr = h.s0 * 0.5 + h.sky[0] * 0.3; hg = h.s1 * 0.5 + h.sky[1] * 0.3; hb_ = h.s2 * 0.5 + h.sky[2] * 0.3; hb3(hb_); r += h.sky[0] * 0.05; g += h.sky[1] * 0.08; b += h.sky[2] * 0.1; }
        const fg = fogAt < 1e8 ? 1 - exp(-max(0, cz - 6) / fogAt) : 0, f1 = 1 - fg;
        if (px < 9) { const hz = (H1[i * BINS + b0] * (1 - bf) + H1[i * BINS + b1] * bf) * K, v = unit((h.e - hz) * 5 + 0.5), ao = O[ob + 4] / 255; CC[0] = 4 * (r * (h.k0 * ao + h.s0 * v + gw) * f1 + hot + fogC[0] * fg); CC[1] = 4 * (g * (h.k1 * ao + h.s1 * v + gw) * f1 + fogC[1] * fg); CC[2] = 4 * (b * (h.k2 * ao + h.s2 * v + gw) * f1 + fogC[2] * fg); CC[3] = CC[4] = CC[5] = CC[6] = CC[7] = CC[8] = CC[9] = CC[10] = CC[11] = 0; }
        else { for (let c = 0, hk = i * BINS * 4; c < 4; c++, hk += BINS) { const hz = (H4[hk + b0] * (1 - bf) + H4[hk + b1] * bf) * K, v = unit((h.e - hz) * 5 + 0.5), ao = O[ob + c] / 255; CC[c * 3] = r * (h.k0 * ao + h.s0 * v + gw) * f1 + hot + fogC[0] * fg; CC[c * 3 + 1] = g * (h.k1 * ao + h.s1 * v + gw) * f1 + fogC[1] * fg; CC[c * 3 + 2] = b * (h.k2 * ao + h.s2 * v + gw) * f1 + fogC[2] * fg; } bu = h.bu; bv = h.bv; }
        if (kind === 2 && fg) for (let c = 0; c < 3; c++) glassC[c] = glassC[c] * f1 + fogC[c] * fg;
        const foliage = kind === 3 || material === M.grass || material === M.grass2;
        quad(ox, oy, oz, ux, uy, uz, vx, vy, vz, su, sv, px, kind, seed, material, foliage ? seed & 3 : h.upAxis);
      }
    }
  }
  let hb_ = 0; const hb3 = v => { hb = v; };

  // ---- Small things made of boxes: animals, cars, boats, the works inside. A model is a list of parts
  // [x, y, z, w, h, d, material, joint], a pose gives each joint its turn, and P the point it turns round. ----
  function box(X, Y, Zc, o, w, h, d, m, kind, L, seed = 7, lift = 0, paint = 0) { // axes and middle as seen from the lens
    const ax = [X, Y, Zc], sz = [w, h, d], rgb = m;
    for (let a = 0; a < 3; a++) {
      const q = ax[a], hs = sz[a] / 2; let n = 1, fx = o[0] + q[0] * hs, fy = o[1] + q[1] * hs, fz = o[2] + q[2] * hs; if (q[0] * fx + q[1] * fy + q[2] * fz >= 0) { n = -1; fx = o[0] - q[0] * hs; fy = o[1] - q[1] * hs; fz = o[2] - q[2] * hs; if (-(q[0] * fx + q[1] * fy + q[2] * fz) >= 0) continue; }
      const A = (a + 1) % 3, B = (a + 2) % 3, u = ax[A], v = ax[B], su = sz[A], sv = sz[B], lam = max(0, n * (q[0] * L.v[0] + q[1] * L.v[1] + q[2] * L.v[2])), upn = n * (q[0] * L.u[0] + q[1] * L.u[1] + q[2] * L.u[2]), k = 0.68 + 0.32 * upn;
      const r = rgb[0] * (L.k[0] * k + L.s[0] * lam + lift), g = rgb[1] * (L.k[1] * k + L.s[1] * lam + lift), b = rgb[2] * (L.k[2] * k + L.s[2] * lam + lift), fg = fogAt < 1e8 ? 1 - exp(-max(0, fz - 6) / fogAt) : 0;
      for (let c = 0; c < 4; c++) { const low = A === 1 ? c === 1 || c === 2 ? 1 : 0.72 : B === 1 ? c > 1 ? 1 : 0.72 : 1; CC[c * 3] = r * low * (1 - fg) + fogC[0] * fg; CC[c * 3 + 1] = g * low * (1 - fg) + fogC[1] * fg; CC[c * 3 + 2] = b * low * (1 - fg) + fogC[2] * fg; }
      bu = -(u[0] * L.v[0] + u[1] * L.v[1] + u[2] * L.v[2]) * 0.35; bv = -(v[0] * L.v[0] + v[1] * L.v[1] + v[2] * L.v[2]) * 0.35; const px = fz > 0.06 ? F / fz : 900;
      const face = paint === M.snout && a === 2 && n > 0 ? M.smile :
        paint === M.gear && su !== sv ? M.brass : paint;
      quad(fx - u[0] * su / 2 - v[0] * sv / 2, fy - u[1] * su / 2 - v[1] * sv / 2, fz - u[2] * su / 2 - v[2] * sv / 2, u[0], u[1], u[2], v[0], v[1], v[2], su, sv, px * min(1, max(su, sv)) * (kind === 7 ? 99 : 1), kind, seed, face, paint === M.rail ? +(su < sv) : +(A === 1));
    }
  }
  // The light for a small thing that stands with its up this way.
  function lightAt(up, vis = 1, more = 0) { const h = hour(dot(up, SUN)), v = [dot(SUN, cam.r), dot(SUN, cam.u), dot(SUN, cam.w)]; return { s: k3(h.sun, vis), k: h.sky.map((x, i) => x + h.sun[i] * 0.05 + more), v, u: [dot(up, cam.r), dot(up, cam.u), dot(up, cam.w)], lit: h.lit }; }
  const inner = k => ({ s: [0, 0, 0], k: [0.2 + 0.5 * k, 0.32 + 1.1 * k, 0.3 + 0.6 * k], v: [0, 0, 1], u: [0, 1, 0], lit: 1 });
  function mini(parts, R, p, scale, L, pose = {}, P = {}, red = 0) {
    if (!inSight(p, 4 * scale + 2)) return; const at1 = view(p); if (at1[2] > 0 && F * scale / at1[2] < 1.2) return; const jj = {};
    for (const [x, y, z, w, h, d, m, j] of parts) { let q = [x, y, z], Q = ONE; if (j && pose[j]) { const pv = P[j], J = jj[j] ||= mul(mul(spin(1, pose[j][1] || 0), spin(0, pose[j][0] || 0)), spin(2, pose[j][2] || 0)); q = add(pv, app(J, sub(q, pv))); Q = J; } const W = Q === ONE ? R : mul(R, Q), V = jj['V' + (j || '')] ||= toView(W), o = view(add(p, app(R, k3(q, scale)))); const mt = MATS[m]; let c = mt[0]; if (red) c = [lerp(c[0], REDC[0] * (0.3 + c[0]), red), lerp(c[1], 0.03, red), lerp(c[2], 0.03, red)]; box([V[0], V[1], V[2]], [V[3], V[4], V[5]], [V[6], V[7], V[8]], o, w * scale, h * scale, d * scale, c, mt[1] === 6 || mt[1] === 1 ? 0 : mt[1], L, (x * 17 + y * 31 + z * 7 + 90) & 127, mt[1] === 6 ? 0.5 + 1.2 * L.lit : 0, m); }
  }

  // ---- The puzzle. It is solved at the end, every move is one layer by quarter turns, and where it starts is those moves undone. ----
  // move: [from, to, axis, layer -1..1, quarter turns]
  const HOME = []; for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) if (x || y || z) HOME.push([x, y, z]);
  const LENS = HOME.findIndex(p => p[0] === 0 && p[1] === 0 && p[2] === -1), PIECES = HOME.map(p => lazy(() => makePiece(p)));
  const quarter = (ax, q) => spin(ax, q * PI / 2).map(round);
  function puzzle(moves) {
    const st = []; let cur = HOME.map(p => ({ p, R: ONE })); const turnBy = (L, [, , ax, ly, q], k) => { const Q = quarter(ax, q * k); return L.map(s => s.p[ax] === ly ? { p: app(Q, s.p), R: mul(Q, s.R) } : s); };
    st[moves.length] = cur; for (let i = moves.length - 1; i >= 0; i--) st[i] = cur = turnBy(cur, moves[i], -1);
    // How far a turn has come: it strains, runs, and stops hard with a small bounce.
    const far = ([a, b], T) => { if (T <= a) return 0; if (T >= b) { const t = T - b; return 1 + 0.022 * exp(-t * 7) * sin(t * 30); } const u = (T - a) / (b - a), e = u * u * (2.1 - 1.1 * u); return clamp(e, 0, 1); };
    return { st, moves, far, at(T) { let i = 0; while (i < moves.length && T >= moves[i][1] + 0.5) i++; let m = i < moves.length && T > moves[i][0] ? moves[i] : null; if (i < moves.length - 1 && T > moves[i + 1][0]) { i++; m = moves[i]; } const u = m ? far(m, T) : 0, L = st[i]; if (!m) return { i, L: L.map(s => ({ ...s, c: k3(s.p, S) })), m, u }; const Q = spin(m[2], m[4] * PI / 2 * u); return { i, m, u, L: L.map(s => s.p[m[2]] === m[3] ? { p: s.p, R: mul(Q, s.R), c: app(Q, k3(s.p, S)), on: true } : { ...s, c: k3(s.p, S) }) }; } };
  }

  // ---- Who lives here. Nobody is a person: herds, birds, cars and boats, each a handful of boxes with joints. ----
  const two = (x, ...a) => sides.map(s => [x * s, ...a]);
  const legs = (x, z, h, w, m) => [[x, h / 2, z, w, h, w, m, 'a'], [-x, h / 2, z, w, h, w, m, 'b'], [x, h / 2, -z, w, h, w, m, 'b2'], [-x, h / 2, -z, w, h, w, m, 'a2']];
  const legP = (z, h) => ({ a: [0, h, z], b: [0, h, z], a2: [0, h, -z], b2: [0, h, -z] });
  const ANIMAL = {
    ele: { P: { ...legP(0.85, 1.1), h: [0, 2.3, 1.1], t: [0, 2, 2.05], t2: [0, 1.25, 2.1], e1: [0.6, 2.4, 1.5], e2: [-0.6, 2.4, 1.5] }, parts: [[0, 1.8, 0, 1.7, 1.55, 2.6, M.ele], [0, 2.45, -0.1, 1.3, 0.4, 1.9, M.ele], [0, 2.3, 1.6, 1.2, 1.25, 1.05, M.ele, 'h'], [0.95, 2.3, 1.35, 0.85, 1.2, 0.2, M.ear, 'e1'], [-0.95, 2.3, 1.35, 0.85, 1.2, 0.2, M.ear, 'e2'], [0, 1.6, 2.2, 0.44, 0.9, 0.42, M.ele, 't'], [0, 0.85, 2.22, 0.36, 0.85, 0.36, M.ele2, 't'], ...two(0.36, 1.62, 2.35, 0.14, 0.15, 0.7, M.ivory, 'h'), ...two(0.61, 2.5, 1.85, 0.06, 0.18, 0.18, M.dark, 'h'), [0, 1.7, -1.4, 0.14, 0.9, 0.14, M.ele2], ...legs(0.52, 0.85, 1.15, 0.58, M.ele2)] },
    gir: { P: { ...legP(0.7, 2.3), n: [0, 3, 0.8] }, parts: [[0, 2.75, 0, 1, 1.05, 2, M.gir], [0, 4.2, 1.05, 0.46, 2.6, 0.5, M.gir, 'n'], [0, 5.55, 1.35, 0.5, 0.5, 1.05, M.gir, 'n'], [0, 5.42, 1.95, 0.42, 0.34, 0.3, M.deer2, 'n'], ...two(0.16, 5.95, 1.1, 0.1, 0.34, 0.1, M.girS, 'n'), ...two(0.26, 5.66, 1.6, 0.04, 0.14, 0.14, M.dark, 'n'), ...two(0.42, 2.9, 0.45, 0.22, 0.45, 0.5, M.girS), ...two(0.42, 2.6, -0.5, 0.22, 0.5, 0.45, M.girS), [0, 3.15, -0.2, 0.5, 0.32, 0.5, M.girS], [0, 3.6, 1.02, 0.52, 0.4, 0.54, M.girS, 'n'], [0, 4.6, 1.06, 0.52, 0.4, 0.54, M.girS, 'n'], [0, 2.5, -1.08, 0.1, 0.9, 0.1, M.girS], ...legs(0.34, 0.7, 2.35, 0.26, M.gir)] },
    zeb: { P: { ...legP(0.6, 0.95), n: [0, 1.5, 0.7] }, parts: [...list(6, i => [0, 1.35, -0.75 + i * 0.3, 0.78 + (i % 2) * 0.02, 0.8, 0.3, i % 2 ? M.zebB : M.zebW]), [0, 1.85, 0.9, 0.36, 0.9, 0.42, M.zebW, 'n'], [0, 2.02, 0.92, 0.38, 0.18, 0.44, M.zebB, 'n'], [0, 1.66, 0.88, 0.38, 0.16, 0.44, M.zebB, 'n'], [0, 2.3, 1.15, 0.38, 0.4, 0.75, M.zebW, 'n'], [0, 2.22, 1.56, 0.36, 0.32, 0.2, M.zebB, 'n'], [0, 2.25, 0.72, 0.12, 0.95, 0.14, M.zebB, 'n'], ...two(0.14, 2.62, 0.92, 0.1, 0.24, 0.1, M.zebB, 'n'), ...two(0.2, 2.36, 1.2, 0.04, 0.1, 0.1, M.dark, 'n'), [0, 1.35, -1, 0.1, 0.7, 0.1, M.zebB], ...legs(0.26, 0.6, 1, 0.2, M.zebW)] },
    deer: { P: { ...legP(0.5, 0.95), n: [0, 1.4, 0.6] }, parts: [[0, 1.25, 0, 0.6, 0.62, 1.5, M.deer], [0, 0.98, 0, 0.5, 0.16, 1.3, M.deer2], [0, 1.75, 0.75, 0.26, 0.8, 0.3, M.deer, 'n'], [0, 2.15, 0.98, 0.32, 0.34, 0.6, M.deer, 'n'], ...two(0.14, 2.6, 0.85, 0.07, 0.66, 0.07, M.girS, 'n'), ...two(0.17, 2.2, 1, 0.04, 0.1, 0.1, M.dark, 'n'), [0, 1.45, -0.8, 0.2, 0.26, 0.12, M.deer2], ...legs(0.2, 0.52, 1, 0.14, M.deer)] },
    bird: { P: { l: [0.1, 0, 0], r: [-0.1, 0, 0] }, parts: [[0, 0, 0, 0.24, 0.22, 0.7, M.bird], [0, 0.08, 0.42, 0.2, 0.18, 0.2, M.bird], [0, 0.04, 0.58, 0.08, 0.07, 0.16, M.beak], [0.5, 0.06, 0, 0.8, 0.07, 0.36, M.bird, 'l'], [-0.5, 0.06, 0, 0.8, 0.07, 0.36, M.bird, 'r']] },
    frog: { P: { l: [0, 0.15, -0.15] }, parts: [[0, 0.28, 0, 0.6, 0.34, 0.66, M.frog], [0, 0.17, 0.04, 0.54, 0.16, 0.6, M.frog2], [0, 0.42, 0.26, 0.56, 0.2, 0.32, M.snout], ...two(0.19, 0.58, 0.3, 0.17, 0.18, 0.17, M.frog2), ...two(0.2, 0.59, 0.39, 0.09, 0.11, 0.03, M.iris), ...two(0.36, 0.15, -0.18, 0.16, 0.22, 0.46, M.frog, 'l'), ...two(0.28, 0.08, 0.3, 0.1, 0.18, 0.12, M.frog)] },
    car: { P: {}, parts: [[0, 0.5, 0, 1.15, 0.5, 2.3, 'c'], [0, 0.95, -0.15, 1, 0.48, 1.2, M.pane], [0, 1.21, -0.15, 1.02, 0.08, 1.15, 'c'], ...[0.72, -0.72].flatMap(z => two(0.5, 0.26, z, 0.26, 0.5, 0.5, M.tyre)), ...two(0.38, 0.55, 1.16, 0.24, 0.16, 0.06, M.head)] },
    boat: { P: {}, parts: [[0, 0.1, 0, 1.3, 0.5, 2.6, M.wood], [0, 0.1, 1.5, 0.8, 0.46, 0.6, M.wood], [0, 0.4, 0, 1.4, 0.14, 2.8, M.ivory], [0, 0.85, -0.4, 0.9, 0.8, 1.1, M.ivory], [0, 1.3, -0.4, 1.1, 0.12, 1.3, M.terra]] },
    lamp: { P: {}, parts: [[0, 1.2, 0, 0.14, 2.4, 0.14, M.tyre], [0, 2.5, 0, 0.44, 0.44, 0.44, M.lampL], [0, 2.78, 0, 0.56, 0.12, 0.56, M.tyre]] }
  };
  const CARS = ['carA', 'carB', 'carC'].map(k => ANIMAL.car.parts.map(p => p.map(x => x === 'c' ? M[k] : x)));
  const gait = (ph, a = 0.5) => ({ a: [sin(ph) * a], b: [-sin(ph) * a], a2: [sin(ph + 0.6) * a], b2: [-sin(ph + 0.6) * a] });
  // Somebody in the world: kind, where the feet are, which way is up and which way they face, how big, how they move.
  // A small footprint of shade. Project the receiving plane into the same depth buffer
  // as the grass, before the feet. Its centre stays on the bank through each jump.
  function contact(p, up, forward, width, depth, amount) {
    const q = view(add(p, up, 0.004));
    if (q[2] <= 0.1 || F * width / q[2] < 9) return;
    const V = toView(frame(up, forward));
    for (let i = 0; i < 3; i++) q[i] -= (V[i] * width + V[i + 6] * depth) * 0.5;
    quad(...q, V[0], V[1], V[2], V[6], V[7], V[8], width, depth, 32, 8, amount);
  }


  function stand(kind, p, up, fwd, scale, pose = {}, o = {}) {
    const A = ANIMAL[kind];
    if (bend) p = [p[0], p[1] + sag(p[0], p[2]), p[2]];
    if (kind === 'ele' && !bend) contact(p, up, fwd, 2.95 * scale, 4.1 * scale, 0.55);
    mini(o.parts || A.parts, frame(up, fwd), p, scale, o.L || lightAt(up, 0.9), pose, A.P, o.red || 0); }
  function idle(kind, T, s) { const n = sin(T * 0.7 + s * 5), g = rise(sin(T * 0.45 + s * 9), 0.1, 0.7); return kind === 'ele' ? { h: [0.08 * n, 0.12 * sin(T * 0.5 + s)], t: [-0.15 - 0.2 * n], e1: [0, 0.5 + 0.4 * sin(T * 2.1 + s)], e2: [0, -0.5 - 0.4 * sin(T * 2.1 + s + 0.4)] } : { n: [kind === 'gir' ? 0.12 * n : 1.35 * g + 0.06 * n, 0.2 * sin(T * 0.6 + s)] }; }
  // A point on a tile, blocks from its corner (u, v) and above its ground (w), in the world; and the tile's own directions there.
  function spot3(st, i, d, [u, v, w], Q = ONE, O = [0, 0, 0]) { const q = st.L[i], a = d >> 1, s = d & 1 ? -1 : 1, p = [0, 0, 0], e = k => { const z = [0, 0, 0]; z[k] = 1; return app(Q, app(q.R, z)); }; p[DU(d)] = u - HALF; p[DV(d)] = v - HALF; p[a] = s * (HALF + w); return { p: add(O, app(Q, add(q.c, app(q.R, p)))), up: k3(e(a), s), U: e(DU(d)), V: e(DV(d)) }; }
  const heading = (f, a) => add(k3(f.U, cos(a)), f.V, sin(a));
  const HI = (x, y, z) => HOME.findIndex(p => p[0] === x && p[1] === y && p[2] === z), RIVER = HI(0, 1, -1), TOWN = HI(0, 1, 0), STREET = HI(1, 1, 1);
  // The herds and the traffic, by the piece they live on: [piece, side, kind, u, v, way, size]. Savanna: u is y, v is z. Jungle: u is x, v is y.
  const HERD = [
    [HI(1, 1, 1), 0, 'zeb', 4, 6, 0.4, 0.95], [HI(1, 1, 1), 0, 'zeb', 7, 4, 1.2, 0.85], [HI(1, 1, 1), 0, 'gir', 11, 11, 2.4, 1], [HI(1, 1, 0), 0, 'gir', 9, 4, 0.9, 1.05], [HI(1, 1, 0), 0, 'gir', 12, 10, 3.6, 0.8], [HI(1, 0, 1), 0, 'ele', 4, 8, 3.9, 0.9], [HI(1, 0, 1), 0, 'ele', 9, 10, 4.4, 0.6], [HI(1, 0, -1), 0, 'deer', 3, 5, 0.3, 0.9], [HI(1, 0, -1), 0, 'deer', 12, 9, 2, 0.9], [HI(1, -1, 0), 0, 'zeb', 8, 5, 5, 0.9], [HI(1, -1, 0), 0, 'zeb', 5, 9, 4.2, 0.95], [HI(1, 0, 0), 0, 'ele', 2, 12, 5.6, 0.85], [HI(1, 0, 0), 0, 'deer', 14, 3, 3.3, 0.9], [HI(1, 1, -1), 0, 'gir', 7, 9, 1, 0.95], [HI(1, 1, -1), 0, 'deer', 4, 4, 0, 0.9],
    [HI(1, 0, -1), 5, 'deer', 8, 12, 1, 0.8], [HI(0, -1, -1), 5, 'deer', 12, 8, 2, 0.8], [HI(-1, 0, -1), 5, 'deer', 7, 3, 2, 0.8], [HI(-1, 1, -1), 1, 'deer', 8, 4, 2, 0.8]
  ];
  const TRAFFIC = [[HI(-1, 1, 1), 2, 4, 6.9, 2], [HI(-1, 1, 0), 2, 7, 9, 1], [HI(1, 1, -1), 2, 9, 11, 0], [HI(1, 1, 0), 2, 3, 7, 2], [HI(-1, 1, -1), 2, 12, 9, 0]];
  const BOATS = [[HI(0, 1, 1), 2, 5, 8, PI], [HI(0, -1, 0), 3, 11, 8, 0], [HI(0, 1, 1), 4, 8, 4.5, PI / 2], [HI(0, 1, 0), 4, 2.5, 12, 1], [HI(-1, 0, 0), 4, 12, 4, 2], [HI(1, 1, 0), 4, 12, 3, 4]]; // on the water, one block down
  function folk(st, T, Q, O, o = {}) {
    for (const [i, d, kind, u, v, way, k] of HERD) { const f = spot3(st, i, d, [u + 0.5 * sin(T * 0.23 + u), v + 0.5 * cos(T * 0.23 + u), 0], Q, O); if (!inSight(f.p, 6) || F * 3 / max(1, view(f.p)[2]) < 7) continue; stand(kind, f.p, f.up, heading(f, way + 0.3 * sin(T * 0.23 + v)), k, { ...idle(kind, T, u + v), ...gait(T * 2, 0.08) }, { red: o.red ? o.red(i) : 0 }); }
    for (const [i, d, u, v, c] of TRAFFIC) { const f = spot3(st, i, d, [u, v, 0], Q, O); if (!inSight(f.p, 4) || F * 2 / max(1, view(f.p)[2]) < 6) continue; stand('car', f.p, f.up, abs(v - 8) < abs(u - 8) ? f.U : f.V, 0.95, {}, { parts: CARS[c], red: o.red ? o.red(i) : 0 }); }
    for (const [i, d, u, v, a] of BOATS) { const f = spot3(st, i, d, [u, v, -1], Q, O); if (!inSight(f.p, 4) || F * 2 / max(1, view(f.p)[2]) < 6) continue; stand('boat', add(f.p, f.up, 0.06 * sin(T * 1.7 + u)), f.up, heading(f, a), 0.9, {}, { red: o.red ? o.red(i) : 0 }); }
  }
  // Clouds keep their height over each side; the big ones hang round the corners.
  const CLOUDS = list(some(17, 0.8), i => ({ d: i % 6, u: (noise(i + 3) - 0.5) * 76, v: (noise(i + 33) - 0.5) * 70, h: 41 + 5 * noise(i + 63), k: 0.7 + 0.9 * noise(i + 93), puffs: list(5, j => [(j - 2) * 1.5 + noise(i + j * 7), (noise(i * 3 + j) - 0.3) * 0.8, (noise(i * 5 + j) - 0.5) * 2, 1.9 - 0.35 * abs(j - 2) + 0.5 * noise(i + j), 0.9 + 0.5 * noise(i * 7 + j), 1.8 + noise(i * 9 + j)]) }));
  function clouds(T, Q, O, a = 1) { for (const [i, q] of CLOUDS.entries()) { const d = q.d; if (bend && d === 2) continue; const s = d & 1 ? -1 : 1, p = [0, 0, 0], up = [0, 0, 0], fw = [0, 0, 0]; let u = q.u + T * 0.35; u = ((u + 46) % 92 + 92) % 92 - 46; const k = q.k * a * rise(46 - abs(u), 0, 7); if (k < 0.05) continue; p[d >> 1] = s * q.h; p[DU(d)] = u; p[DV(d)] = q.v; up[d >> 1] = s; fw[DV(d)] = 1; const w = add(O, app(Q, p)), v = view(w); if (v[2] < 9 || !inSight(w, 9)) continue; const U = app(Q, up), L = lightAt(U, 1, 0.16), R = frame(U, app(Q, fw)), V = toView(R), m = MATS[M.cloud][0]; for (const [x, y, z, a1, b1, c1] of q.puffs) box([V[0], V[1], V[2]], [V[3], V[4], V[5]], [V[6], V[7], V[8]], view(add(w, app(R, [x * k, y * k, z * k]))), a1 * k, b1 * k, c1 * k, m, 0, L, i); } }

  // ---- Bits: clods, leaves, splashes, sparks. Each is a little block with a life of its own. ----
  function bit(p, size, col, a, b, L, lift = 0) { const v = view(p); if (v[2] < 0.15 || abs(v[0]) * F > v[2] * BW * 0.6 || abs(v[1]) * F > v[2] * BH * 0.6) return; const R = toView(mul(spin(1, a), spin(0, b))); box([R[0], R[1], R[2]], [R[3], R[4], R[5]], [R[6], R[7], R[8]], v, size, size, size, MATS[col][0], 0, L, 5, lift); }
  // n bits thrown from p (a point, or a function of their number) along up with a spread, falling back along it
  function burst(T, t0, p, up, n, { v = 7, wide = 4, g = 9, life = 1.8, size = 0.4, cols = [M.soil, M.grass, M.rock], seed = 0, lift = 0, late = 0.3 } = {}) { const t1 = T - t0; if (t1 <= 0 || t1 > life + late) return; const a = norm(cross(up, abs(up[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0])), b = cross(up, a), L = lightAt(up, 1, 0.1); for (let i = 0; i < n; i++) { const t = t1 - late * noise(i + seed + 2), e = life * (0.6 + 0.4 * noise(i + seed + 9)); if (t <= 0 || t > e) continue; const an = noise(i * 1.7 + seed) * tau, s = wide * (0.2 + noise(i + seed + 5)), q = typeof p === 'function' ? p(i) : p; bit(add(add(add(q, up, v * (0.35 + 0.8 * noise(i + seed + 4)) * t - g * t * t / 2), a, cos(an) * s * t), b, sin(an) * s * t), size * (0.5 + noise(i + seed + 7)) * (1 - (t / e) ** 3), cols[i % cols.length], t * 5 * noise(i + 3) + i, t * 4 + i, L, lift); } }
  function flock(T, t0, from, dir, n, { up = [0, 1, 0], spread = 6, speed = 9, k = 0.8, seed = 0 } = {}) { for (let i = 0; i < n; i++) { const t = T - t0 - 0.5 * noise(i + seed); if (t < 0) continue; const s = speed * (0.8 + 0.4 * noise(i + seed + 1)), d = norm(add(dir, [noise(i + seed + 2) - 0.5, noise(i + seed + 3) - 0.3, noise(i + seed + 4) - 0.5], 0.5)), w = [(noise(i + seed + 5) - 0.5) * spread, (noise(i + seed + 6) - 0.5) * spread * 0.3, (noise(i + seed + 7) - 0.5) * spread], e = s * (t - 0.35 * (1 - exp(-t * 2.5))), p = add(add(add(from, w), d, e), up, 0.5 * sin(t * 2 + i)), fl = sin(t * (11 + 3 * noise(i)) + i) * 0.8; stand('bird', p, up, d, k, { l: [0, 0, fl], r: [0, 0, -fl] }); } }

  // ---- The works in the middle: the season key in a brass cage, with a shaft to every side. ----
  const KW = 240, KH = 545, keyPic = lazy(() => model.drawing(root.SentaiKeys.renderKey('zyuohger', 'after'), KW, KH));
  let keyTex = null;
  // Bake the rolled gold edge and a diagonal reflection into the actual key art.
  const loadKey = () => {
    const p = keyPic(); if (keyTex || !p.ready) return;
    p.ready.then(ok => {
      if (!ok || keyTex) return;
      const q = p.getContext('2d').getImageData(0, 0, KW, KH).data;
      const d = new Float32Array(q.length), side = new Float32Array(q.length);
      for (let i = 0; i < d.length; i += 4) {
        if (!q[i + 3]) continue;
        const x = (i >> 2) % KW, y = (i / (4 * KW)) | 0, v = y + x * 0.49;
        const gleam = 0.19 * unit(1 - abs(v - 125) / 11) + 0.09 * unit(1 - abs(v - 146) / 4);
        const lip = !q[i - KW * 8 + 3] ? 0.35 : 0, shade = q[i + KW * 8 + 3] ? 1 : 0.48;
        for (let c = 0; c < 3; c++) d[i + c] = Math.pow(q[i + c] / 255, 2.1) * shade + lip + gleam;
        const gold = 0.68 + 0.3 * cos(v / 25) + 0.45 * cos(v / 11) ** 8;
        side[i] = gold; side[i + 1] = 0.5 * gold; side[i + 2] = 0.08 * gold;
        side[i + 3] = d[i + 3] = q[i + 3] / 255;
      }
      keyTex = { w: KW, h: KH, d, side };
    });
  };
  // The key with its middle at p; R turns it: y runs from its bit to its bow, z is its thickness.
  function key3(p, R, high, L, lift = 0) { if (!keyTex) return; const V = toView(R), w = high * KW / KH, o = view(p), n = 7, t = high * 0.05; for (let i = 0; i <= n; i++) { const z = (i / n - 0.5) * t, q = [0, 1, 2].map(k => o[k] + V[6 + k] * z - V[k] * w / 2 - V[3 + k] * high / 2), face1 = i === 0 || i === n, lam = (face1 ? 1 : 0.8), a = (0.5 + lift) * lam; tex = { w: KW, h: KH, d: face1 ? keyTex.d : keyTex.side }; const s = abs(V[6] * L.v[0] + V[7] * L.v[1] + V[8] * L.v[2]); for (let c = 0; c < 4; c++) for (let k = 0; k < 3; k++) CC[c * 3 + k] = (L.k[k] * 1.1 + L.s[k] * s + a) * (c > 1 ? 1.12 : 0.9); if (o[2] > 0.3) quad(q[0], q[1], q[2], V[0], V[1], V[2], V[3], V[4], V[5], w, high, 99, 7, 0); } }
  // ax, way: the shaft the key sits in; a: how far it has turned in it. red: how far the trouble has crept down the shafts.
  function works(T, Q, O, { ax = 0, way = 1, a = 0, glow1 = 0, red = 0, off = 0, skip = false } = {}) {
    const L = { ...inner(0), k: [0.5 + 0.42 * glow1, 0.46 + 0.5 * glow1, 0.36 + 0.26 * glow1] }, B = MATS[M.brass][0], rb = mid(B, [0.9, 0.05, 0.03], red), V = toView(Q); const bx = (R, c, w, h, d, m, paint, lift = 0) => { const W = R === ONE ? V : toView(mul(Q, R)); box([W[0], W[1], W[2]], [W[3], W[4], W[5]], [W[6], W[7], W[8]], view(add(O, app(Q, app(R, c)))), w, h, d, m, 0, L, 11, lift, paint); };
    for (const i of [0, 1, 2]) for (const s of sides) for (const u of sides) { const c = [0, 0, 0], z = [0.4, 0.4, 0.4]; z[i] = 14.4; c[(i + 1) % 3] = 7 * s; c[(i + 2) % 3] = 7 * u; bx(ONE, c, ...z, rb, M.rail, 0.1); }
    for (const i of [0, 1, 2]) for (const s of sides) { if (skip && i === 2 && s < 0) continue; const mine = i === ax && s === way, R = mine ? spin(i, a) : ONE, c = [0, 0, 0], z = [1.5, 1.5, 1.5]; z[i] = 2.6; c[i] = s * 8.1; bx(R, c, ...z, mine ? MATS[M.gold][0] : rb, M.brass, 0.1 + (mine ? glow1 * 0.5 : 0)); for (const t of [0, PI / 4]) { const G = mul(R, spin(i, t)), g = [4.6, 4.6, 4.6]; g[i] = t ? 0.9 : 0.91; c[i] = s * 6.9; bx(G, c, ...g, mine ? MATS[M.gold][0] : rb, M.gear, mine ? glow1 * 0.4 : 0); } }
    // the key lies along its shaft, bow towards the middle and beyond, and turns round its own length
    const y = [0, 0, 0]; y[ax] = -way; const z0 = [0, 0, 0]; z0[(ax + 1) % 3] = 1; const R0 = frame(y, z0), R1 = mul(spin(ax, a), R0); key3(add(O, app(Q, k3(y, off - 0.3))), mul(Q, R1), 12.5, L, glow1);
  }

  // ---- The hunters' die: as big as a piece, red, with pips sunk into it. ----
  const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] };
  const DIE = lazy(() => { const b = builder(); for (let d = 0; d < 6; d++) { const a = d >> 1, s = d & 1 ? -1 : 1, A = DU(d), B = DV(d), n = [1, 6, 2, 5, 3, 4][d]; for (let u = 0; u < 8; u++) for (let v = 0; v < 8; v++) { const x = u * 2 - 8, y = v * 2 - 8, rim = u === 0 || v === 0 || u === 7 || v === 7, pip = PIPS[n].some(([i, j]) => abs(x + 1 - i * 4.6) < 1.9 && abs(y + 1 - j * 4.6) < 1.9), p = [0, 0, 0], x0 = max(-7.5, x), x1 = min(7.5, x + 2), y0 = max(-7.5, y), y1 = min(7.5, y + 2); p[a] = s * (rim ? HALF - 0.5 : HALF); p[A] = x0; p[B] = y0; b.push(d, { p, su: x1 - x0, sv: y1 - y0, m: pip ? M.pip : rim ? M.dieD : M.dieR, s: 60 + (u * 7 + v * 13) % 130, t: d, ao: rim ? [150, 150, 150, 150] : [235, 235, 235, 235], h: new Uint8Array(BINS * 4) }); }
    for (const [e, g, k] of [[A, B, 1], [A, B, -1], [B, A, 1], [B, A, -1]]) { const p = [0, 0, 0]; p[a] = s > 0 ? HALF - 0.5 : -HALF; p[e] = k * 6; p[g] = -6; const dir = e * 2 + (k < 0 ? 1 : 0), f1 = DU(dir) === a; b.push(dir, { p, su: f1 ? 0.5 : 12, sv: f1 ? 12 : 0.5, m: M.dieR, s: 128, t: d, ao: [200, 200, 200, 200], h: new Uint8Array(BINS * 4) }); } } return pack(b.q, [0, 1, 2, 3, 4, 5]); });

  // ---- The film. One clock T; the acts change at ACT2 and ACT3. ----
  const ACT2 = 44, ACT3 = 92, END = 150, MUD = hex3('#8a6a48');
  const MV = [[27, 33.5, 0, 1, 1], [46.4, 56, 2, 0, 2], [58.6, 60.8, 1, 0, -1], [80, 82, 0, 1, -1], [83, 85, 1, 0, -1], [87.2, 89.4, 2, -1, 1],
    [94.2, 96.6, 1, -1, -1], [97.2, 98.5, 0, 0, -1], [98.9, 100, 1, -1, -1], [100.3, 101.3, 2, 0, -1], [101.5, 102.4, 0, 1, -1], [102.6, 103.4, 1, 1, 1], [105, 106, 0, 0, -1]], PZ = puzzle(MV);
  const HIT = 66.6, PLUG = 68.4, FLING = 105.72, LEAVE = 120.6, SEAT = 128.2, BEAM = 133.2, FRONT = [0, 0, S], DEEP = [0, 0, -S];
  // Where the die sits, and how the red creeps: every piece that touches a red one at the end of a turn catches it.
  const RED = HOME.map(() => null); {
    const near = (k, t0, src) => { const L = PZ.st[k], fresh = []; L.forEach((s, i) => { if (i === LENS || RED[i]) return; for (const j of src) { const d = sub(L[j].p, s.p); if (abs(d[0]) + abs(d[1]) + abs(d[2]) === 1) { RED[i] = { t: t0 + 0.9 * noise(i), g: back(s.R, d).map(round) }; fresh.push(i); break; } } }); };
    const all = () => [LENS, ...RED.map((r, i) => r && r.t < 1e9 ? i : -1).filter(i => i >= 0)];
    near(3, PLUG + 1.6, [LENS]); near(4, 81.8, [LENS]); near(5, 84.8, all().slice(0, 4)); near(6, 89.2, all().slice(0, 9));
    const L = RED.map((r, i) => r ? i : -1).filter(i => i >= 0).sort((a, b) => RED[b].t - RED[a].t); L.forEach((i, k) => { RED[i].out = lerp(96.8, 103.6, k / max(1, L.length - 1)); });
  }
  const redAt = (i, T) => { const r = RED[i]; if (!r || T < r.t || T > r.out + 1.5) return null; const f = T < r.out ? (T - r.t) * 5.5 : 21 * (1 - (T - r.out) / 1.5); return { g: r.g, f: min(21, f) }; };
  const redOn = T => i => { const r = redAt(i, T); return r ? unit((r.f - 8) / 6) * 0.9 : 0; };
  // The lens piece and the die on their own ways: { R, T } or null.
  const flip = route([[LEAVE, [0, 0]], [LEAVE + 1.6, [0.06, 0]], [LEAVE + 4, [0.68, 0]], [LEAVE + 5.3, [0.875, 0.1]], [SEAT - 1, [0.95, 1]], [SEAT - 0.5, [0.972, 1]], [SEAT, [1, 1]]]);
  const BOT = [0, -137, -255], BOTK = 0.47, CHEST = [0, 0, -255 + 12];
  function lensAt(T) {
    if (T < HIT || T >= SEAT) return null;
    const home = PZ.st[3][LENS].R;
    if (T < 92) { const t = T - HIT, a = 1.1 * t; return { R: mul(around([0.3, 0.22, 1], 0.7 * a), mul(around([1, -0.3, 0], 0.5 * (1 - exp(-t * 2.5))), home)), T: [1.5 * t + 0.4 * t * t, -2 * t - 0.3 * t * t, S + 11 * t + 1.1 * t * t] }; }
    if (T < FLING) return null;
    const [u, r] = T < LEAVE ? [0, 0] : flip(T), q = mid(CHEST, DEEP, u); return { R: spin(1, PI * (1 - r)), T: [q[0] + 24 * sin(PI * u) * (1 - u), q[1] + 16 * sin(PI * u) * (1 - u), q[2]] };
  }
  function dieAt(T) {
    if (T < 61 || T > FLING + 9) return null;
    if (T < HIT) { const u = go(T, 61, HIT), p = mid([70, 95, 290], [0, 16.5, S + 14.5], u); return { R: mul(around([1, 0.35, 0.2], (1 - u) * 9), ONE), T: p }; }
    if (T < PLUG) { const t = T - HIT, u = go(T, HIT + 0.75, PLUG), b = 1 - exp(-t * 4), h = [2 * b, 16.5 + 4 * b, S + 14.5 + 5 * b]; const p = u < 0.55 ? mid(h, [0, 0, S + 19], soft(u / 0.55)) : mid([0, 0, S + 19], FRONT, ((u - 0.55) / 0.45) ** 2); return { R: around([1, 0.2, 0], 0.5 * bump(T, HIT, PLUG - 0.5)), T: p }; }
    if (T < FLING) return { slot: true };
    const t = T - FLING, k = PZ.at(FLING).L[LENS].c, out = norm([0, -0.95, -0.75]); return { R: around([1, 0.3, 0.2], t * 3.4), T: add(add(k, [0, -4, -10], min(1, t * 2)), out, 52 * t + 9 * t * t), free: true };
  }
  // The water that finds its way: how far it has come down a piece's bed, 0 to 16, and from which of its ends.
  const JET = [RIVER, HI(0, -1, -1), HI(1, 0, -1), HI(-1, 0, -1)];
  const flowIn = (i, T) => { if (i === TOWN && T < 41) { const side = back(PZ.st[1][TOWN].R, [1, 0, 0]).map(round), ax = side.findIndex(x => x); return { side: 2, ax, dir: -side[ax], f: T < 34.1 ? -1 : (T - 34.1) * 3.6 }; } if (T > FLING && T < SEAT + 9 && JET.includes(i)) { const p = HOME[i], ax = p[0] ? 0 : 1; return { side: 5, ax, dir: p[ax], f: T < SEAT + 0.5 ? -1 : (T - SEAT - 0.5) * 6 }; } return null; };

  // Everything that turns with the cube, near pieces first.
  let ready = () => true;
  function world(T, Q = ONE, O = [0, 0, 0], o = {}) {
    const st = PZ.at(T), die = dieAt(T), fly = lensAt(T), noLens = T >= HIT && T < SEAT; hub = O;
    const L = st.L.map((q, i) => ({ i, R: mul(Q, q.R), T: add(O, app(Q, q.c)), on: q.on })); for (const q of L) q.d = hypot(...sub(q.T, cam.pos)); L.sort((a, b) => a.d - b.d); const jar = st.m ? unit(st.u * 6) * unit((1 - st.u) * 6) : 0;
    // close above one side, the far side's pieces are out of sight behind two layers
    const e1 = back(Q, sub(cam.pos, O)), k1 = [0, 1, 2].find(k => abs(e1[k]) > 1.5 * S - 2 && abs(e1[(k + 1) % 3]) < 1.5 * S + 4 && abs(e1[(k + 2) % 3]) < 1.5 * S + 4), deep1 = k1 === undefined ? null : [k1, sign(e1[k1])];
    for (const q of L) { if (q.i === LENS && noLens) { if (die?.slot) piece(DIE(), q.R, q.T, { fill: 0.3 }); continue; } if (deep1 && !q.on && st.L[q.i].p[deep1[0]] === -deep1[1] || !inSight(q.T, 25) || !ready(q.i)) continue; piece(PIECES[q.i](), q.R, q.T, { bare: o.bare, open: jar, red: redAt(q.i, T), flow: flowIn(q.i, T) }); }
    if (die && !die.slot) piece(DIE(), mul(Q, die.R), add(O, app(Q, die.T)), { fill: 0.34 });
    if (fly) piece(PIECES[LENS](), mul(Q, fly.R), add(O, app(Q, fly.T)), { open: 1 });
    if (o.folk !== false) folk(st, T, Q, O, { red: T > 69 && T < 106 ? redOn(T) : 0 }); if (o.clouds !== false) clouds(T, Q, O); return st;
  }
  // Dust and clods from both seams of a layer when it stops, and a few while it runs.
  function seams(T, m, Q = ONE, O = [0, 0, 0], n = 70, k = 1) { const [t0, t1, ax, ly] = m; for (const [at1, c, life] of [[t0 + 0.25, n * 0.4, 1.3], [t1, n, 2.1]]) for (const s of ly ? [-ly] : sides) { const edge = i => { const e = floor(noise(i + 7) * 4), a = (noise(i + 17) - 0.5) * 3 * S, b = 1.5 * S + 0.6, p = [0, 0, 0]; p[ax] = ly * S + s * S / 2; p[(ax + 1) % 3] = e < 2 ? (e ? b : -b) : a; p[(ax + 2) % 3] = e < 2 ? a : e === 2 ? b : -b; return p; }; for (let j = 0; j < 4; j++) { const up = [0, 0, 0]; up[(ax + 1 + (j >> 1)) % 3] = j & 1 ? -1 : 1; burst(T, at1, i => { const p = edge(i * 4 + j), q = (ax + 1 + (j >> 1)) % 3, r = 3 - ax - q; p[q] = up[q] * (1.5 * S + 0.6); p[r] = (noise(i * 4 + j + 17) - 0.5) * 3 * S; return add(O, app(Q, p)); }, app(Q, up), round(c / 4), { v: 9 * k, wide: 3.4 * k, g: 8, life, size: 0.75 * k, seed: j * 31 + s * 7 + t0, late: at1 === t1 ? 0.12 : 1.2, cols: [M.soil, M.leaf2, M.rock, M.cream, M.grass] }); } } }

  // ---- Sky: a thin blue over the land, stars beyond it. ----
  const STARS = list(some(630, 0.65), i => { const z = noise(i + 7) * 2 - 1, a = noise(i + 1007) * tau, r = sqrt(1 - z * z); return [r * cos(a), z, r * sin(a), 0.5 + 1.9 * noise(i + 307) ** 3, noise(i + 407)]; });
  // Square brushwork at infinity. The patches are points on a great circle, so they
  // leave the frame with the stars. Only the handful in the camera's cone are blitted.
  const banks = lazy(() => {
    function patch(i, night) {
      const cv = document.createElement('canvas');
      cv.width = 128; cv.height = 48;
      const b = cv.getContext('2d'), n = j => noise(j + i * 411);
      if (night) {
        const mist = b.createRadialGradient(64, 24, 0, 64, 24, 59);
        mist.addColorStop(0, i % 2 ? '#6448bd80' : '#2579c780'); mist.addColorStop(1, '#272e8500');
        b.fillStyle = mist; b.save(); b.translate(0, 14.64); b.scale(1, 0.39); b.fillRect(0, -37, 128, 124); b.restore();
        for (let j = 0; j < 410; j++) {
          const x = 62 * (n(j) + n(j + 51)) | 0, y = 4 + 12 * (n(j + 62) + n(j + 27) + n(j + 99)) | 0;
          b.fillStyle = j % 19 ? '#92c3ff18' : '#ffe3c5c0';
          b.fillRect(x, y, j % 19 ? 3 : 1, 1);
        }
      } else {
        for (let j = 0; j < 4; j++) {
          const x = 12 + j * 23, h = 8 + (n(j) * 18 | 0);
          b.fillStyle = '#f9fff9'; b.fillRect(x, 36 - h, 25, h); b.fillRect(x + 5, 33 - h, 15, 3);
          b.fillStyle = '#acd8fc'; b.fillRect(x, 39 - h, 22, h); b.fillRect(x - 8, 33, 42, 5);
        }
        b.fillStyle = '#759fe5'; b.fillRect(10, 36, 107, 4);
        b.fillStyle = '#eafcff'; b.fillRect(2, 40, 91, 1); b.fillRect(42, 44, 72, 1);
      }
      return cv;
    }
    return [list(4, i => patch(i, false)), list(4, i => patch(i, true))];
  });
  function skyBelt(b, X, Y, T, up, night, amount) {
    if (amount < 0.02) return;
    const art = banks()[+night], east = norm(cross(up, abs(up[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), north = cross(east, up);
    b.save(); b.imageSmoothingEnabled = true;
    if (night) b.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 32; i++) {
      const a = i * tau / 32 + (night ? 0 : 0.003 * T);
      const d = add(add(k3(east, cos(a)), north, sin(a)), up, night ? 0.14 * (noise(i) - 0.5) : 0.07 + 0.52 * noise(i + 55));
      const z = dot(d, cam.w); if (z <= 0.18) continue;
      const k = cam.f / z, x = k * dot(d, cam.r), y = -k * dot(d, cam.u);
      const w = k * (night ? 0.72 : 0.25 + 0.32 * noise(i + 73)), h = w * (night ? 0.55 : 0.3);
      if (abs(x) > X + w || abs(y) > Y + w) continue;
      const axis = cross(up, d), slope = dot(axis, cam.w) / z;
      b.translate(x, y);
      const roll = atan2(-dot(axis, cam.u) + slope * dot(d, cam.u), dot(axis, cam.r) - slope * dot(d, cam.r));
      b.rotate(roll); b.globalAlpha = amount * rise(z, 0.18, 0.4);
      b.drawImage(art[i & 3], -w / 2, -h / 2, w, h);
      b.rotate(-roll); b.translate(-x, -y);
    }
    b.restore();
  }

  // First light catches the edges of long stepped cloud banks. Anchor them to
  // the curved skyline instead of the viewport, including on a tall phone.
  function firstLight(b, X, Y, e, u) {
    const g = b.createLinearGradient(0, e - 850, 0, e);
    g.addColorStop(0, '#34267500'); g.addColorStop(0.37, '#8655b27a');
    g.addColorStop(0.68, '#fe7654de'); g.addColorStop(0.88, '#ffca74'); g.addColorStop(1, '#fff5cd');
    b.save(); b.globalAlpha = 0.91 * u; b.fillStyle = g; b.fillRect(-X - 2, e - 850, 2 * X + 4, 850 + Y);
    for (let i = 0; i < 29; i++) {
      const x = (noise(i + 1) - 0.5) * 1730 + u * 45, y = e - 70 - noise(i + 17) * 518;
      const w = 72 + noise(i + 43) * 239;
      b.globalAlpha = u * (0.25 + 0.43 * noise(i * 13));
      b.fillStyle = y < e - 270 ? '#3b347b' : '#dc4e51';
      b.fillRect(x, y, w, 7); b.fillRect(x + w / 4, y - 8, w / 2, 9);
      b.fillStyle = y < e - 270 ? '#ffb083' : '#ffec96';
      b.fillRect(x, y + 7, w, 3); b.fillRect(x - 38, y + 14, w * 0.8, 2);
    }
    b.restore();
  }


  // Composite the veils of distant light at the resolution of the painted sky.
  // The stars, sun and silhouette stay sharp on the main canvas.
  const skyWash = lazy(() => document.createElement('canvas').getContext('2d', { alpha: false }));
  function heavens(screen, X, Y, T, air, e = 0, u = 0) {
    const b = skyWash(), cv = b.canvas;
    const w = ceil(X * 0.52), h = ceil(Y * 0.52);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    b.setTransform(w / (2 * X), 0, 0, h / (2 * Y), w / 2, h / 2);
    const g = b.createLinearGradient(0, -Y, 0, Y);
    g.addColorStop(0, tint('#0a1030', '#2775c5', air));
    g.addColorStop(0.31, tint('#101643', '#82d1ed', air));
    g.addColorStop(0.55, tint('#13133a', '#cfe8f4', air));
    g.addColorStop(1, tint('#070a1e', '#cfe8f4', air));
    b.fillStyle = g; b.fillRect(-X - 2, -Y - 2, 2 * X + 4, 2 * Y + 4);
    if (air < 1) skyBelt(b, X, Y, T, [0.43, 0.87, -0.24], true, (1 - air) * 0.38);
    if (air > 0 && !dawn) {
      const up = T < 15 ? spot3(PZ.at(0), RIVER, 5, [0, 0, 0]).up : [0, 1, 0];
      skyBelt(b, X, Y, T, up, false, 0.58 * air);
    }
    if (air < 0.95) { b.save(); b.globalCompositeOperation = 'lighter'; for (const [d, r, c] of [[[0.5, 0.3, 0.8], 900, '#2a3f8f'], [[-0.7, -0.4, 0.5], 1000, '#4a2f7f'], [[0.2, 0.5, -0.8], 1000, '#1f5a86'], [[-0.3, -0.2, -0.9], 900, '#3b3590']]) { const v = [dot(d, cam.r), dot(d, cam.u), dot(d, cam.w)]; if (v[2] > 0.1) glow(b, cam.f * v[0] / v[2], -cam.f * v[1] / v[2], r, c, 0.4 * (1 - air)); } b.restore();
    }
    const sun = dot(SUN, cam.w) > 0.15 ? proj(add(cam.pos, SUN, 400)) : null;
    if (sun) {
      b.save(); b.globalCompositeOperation = 'lighter';
      glow(b, sun[0], sun[1], 620, '#ffd9a0', 0.55);
      glow(b, sun[0], sun[1], 210, '#fff4dc', 0.9);
      b.restore();
    }
    if (dawn) {
      firstLight(b, X, Y, e, u);
      if (sun) {
        b.save(); b.globalCompositeOperation = 'lighter';
        glow(b, sun[0], sun[1], 1000, '#ff9a58', 0.5 * u);
        glow(b, sun[0], sun[1], 330, '#ffe0a8', 0.75);
        b.restore();
      }
    }
    screen.save(); screen.imageSmoothingEnabled = true;
    screen.drawImage(cv, -X, -Y, 2 * X, 2 * Y); screen.restore();
    if (air < 0.95) {
      for (const [x, y, z, r, tone] of STARS) {
        const depth = x * cam.w[0] + y * cam.w[1] + z * cam.w[2];
        if (depth < 0.1) continue;
        const sx = cam.f * (x * cam.r[0] + y * cam.r[1] + z * cam.r[2]) / depth;
        const sy = -cam.f * (x * cam.u[0] + y * cam.u[1] + z * cam.u[2]) / depth;
        if (abs(sx) > X || abs(sy) > Y) continue;
        screen.fillStyle = rgba(tone > 0.7 ? '#ffe2b0' : tone > 0.4 ? '#cfe0ff' : white, (0.45 + 0.4 * tone) * (1 - air) * (1 - 0.63 * u));
        screen.fillRect(sx - r, sy - r, 2 * r, 2 * r);
        if (tone > 0.78 && r > 1.65) {
          screen.fillRect(sx - r * 3, sy - 0.7, r * 6, 1.4);
          screen.fillRect(sx - 0.7, sy - r * 4, 1.4, r * 8);
        }
      }
    }
    if (sun) disc(screen, sun[0], sun[1], dawn ? 62 : 46, '#fffdf4');
    return sun;
  }
  function halo(b, O, a = 1) { const q = proj(O); if (!q) return; const r = cam.f / q[2]; b.save(); b.globalCompositeOperation = 'lighter'; glow(b, q[0], q[1], 88 * r, '#4f9fff', 0.5 * a); glow(b, q[0], q[1], 60 * r, '#8fd0ff', 0.45 * a); b.restore(); }
  const shine1 = (c, p, r, col, a, hide = true) => { if (a < 0.01) return; const q = proj(p); if (!q) return; const k = hide ? seen(p, 0.94) : 1; if (k > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, q[0], q[1], min(1500, r * cam.f / q[2]), col, min(1, a) * k); c.restore(); } };
  const fall = (c, X, Y, a, col = black) => { if (a > 0.003) { c.fillStyle = rgba(col, a); c.fillRect(-X - 9, -Y - 9, 2 * X + 18, 2 * Y + 18); } };

  // ---- The robot out there. It is the bay's own, with the parts it has by now. ----
  const BODY = lazy(() => model.robot(36)), EYE = lazy(() => model.over(model.robot([37]), 14)), RLOOK = lazy(() => model.robotLook());
  // On a phone its picture is kept and laid in again, a little bigger or smaller: it stands still, and only the camera drifts.
  let still = null;
  function giant(b, X, Y, o = {}) {
    if (!LITE) return giant1(b, X, Y, o);
    const A = proj(add(BOT, [0, 235, 0])), B = proj(BOT); if (!A || !B) return giant1(b, X, Y, o); const high = hypot(A[0] - B[0], A[1] - B[1]), lens = +(o.lens || 0);
    if (!still || still.X !== X || still.lens !== lens || abs(high / still.high - 1) > 0.05 || abs(clock - still.T) > 1.6) { const cv = still?.X === X ? still.cv : document.createElement('canvas'), k = b.canvas.width / (2 * X); if (still?.X !== X) { cv.width = b.canvas.width; cv.height = b.canvas.height; } const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(k, 0, 0, k, cv.width / 2, cv.height / 2); g.lineCap = g.lineJoin = 'round'; giant1(g, X, Y, { lens, lamp: o.lamp, power: o.power }); still = { X, cv, B, high, lens, T: clock }; }
    const s = high / still.high; b.save(); b.globalAlpha = o.dim ?? 1; b.translate(B[0], B[1]); b.scale(s, s); b.translate(-still.B[0], -still.B[1]); b.drawImage(still.cv, -X, -Y, 2 * X, 2 * Y); b.restore();
  }
  // One reflection across the armour, one piece of amber across all the small
  // triangles of the lens. Each uses the kit's own visible face as its mask.
  function enamel(c, chips, power) {
    const centre = proj(CHEST);
    if (!centre) return chips;
    const [x, y, z] = centre, scale = cam.f / z;
    const sky = c.createLinearGradient(x - 31 * scale, y - 107 * scale, x + 29 * scale, y + 80 * scale);
    sky.addColorStop(0, '#ffe9a54d'); sky.addColorStop(0.17, '#fff7b80e');
    sky.addColorStop(0.36, '#130d433f'); sky.addColorStop(0.38, '#cedfff45');
    sky.addColorStop(0.43, '#effcff17'); sky.addColorStop(0.54, '#1a174030');
    sky.addColorStop(0.76, '#93aeff2f'); sky.addColorStop(1, '#0a062762');
    const glass = c.createRadialGradient(x - scale, y - scale, 0, x, y, 5.5 * scale);
    glass.addColorStop(0, '#ffffef'); glass.addColorStop(0.38, '#fff279'); glass.addColorStop(0.72, '#ff861c');
    glass.addColorStop(0.85, '#ffe371'); glass.addColorStop(1, '#b33911');
    const reflection = { draw(b) { const a = b.globalAlpha; b.globalAlpha *= power; b.fillStyle = sky; b.fill(); b.globalAlpha = a; } };
    for (const face of chips) {
      if (!face.n || !face.box || !face.f || face.det) continue;
      const [l, t, r, b] = face.box, m = face.f.m, w = r - l;
      if (m === 'lens') { face.ink = glass; face.far = null; }
      else if (m === 'white' && w > 44 && b - t > 75) {
        face.det = { draw(g) {
          reflection.draw(g);
          g.save(); g.clip(); g.lineJoin = 'round'; g.globalAlpha *= power;
          g.lineWidth = w * 0.15; g.strokeStyle = '#12143d68'; g.stroke();
          g.lineWidth = w * 0.13; g.strokeStyle = '#fff6cbdf'; g.stroke();
          g.lineWidth = w * 0.09; g.strokeStyle = '#49426377'; g.stroke();
          g.restore();
        } };
      } else if (m !== 'green' && w * (b - t) > 95 * scale * scale) face.det = reflection;
    }
    return chips;
  }
  function giant1(b, X, Y, { lens = 0, dim = 1, lamp = SUN, power = 1 } = {}) {
    const d = cam.w, P = space.aim(cam.pos, add(cam.pos, d), 0, { f: cam.f, near: 2 }), L = model.lamps({ sun: { dir: lamp, col: '#fff0d8', power: 1.15 * dim * power }, sky: '#8fb4ff', ground: '#3a3560', amb: 0.34 * dim * power, rim: '#bfe0ff', env: 0.8 }), px = cam.k, place = { at: BOT, turn: [0, PI, 0], scale: BOTK }, o = { look: RLOOK(), lean: { x0: -X, y0: -Y, x1: X, y1: Y, px } };
    const it = [...model.faces(b, P, BODY(), place, L, o), ...(lens ? model.faces(b, P, EYE(), { ...place, at: add(BOT, [0, 0, 4.5]) }, L, o) : [])]; model.paint(enamel(b, it, dim));
  }

  // ---- The shots: [from, how the camera goes, what is painted]. ----
  const top3 = 1.5 * S - GAP / 2, smooth = keys => { const r = route(keys); return T => { const v = r(T); return look(v.slice(0, 3), v.slice(3, 6), v.slice(6, 9).some(x => x) ? v.slice(6, 9) : [0, 1, 0], v[9] || 900); }; };
  const sway = (T, a = 1) => [a * sin(T * 0.9), a * sin(T * 1.13 + 1), a * sin(T * 0.77 + 2)];
  const spinQ = T => mul(around([0.25, 1, 0.1], 0.16 * max(0, T - 78.5) + 0.05 * max(0, T - 78.5) ** 1.5), ONE);
  const S1 = norm([-0.5, 0.52, -0.72]), S2 = norm([-0.55, 0.62, 0.5]), S3 = norm([-0.5, 0.5, 0.68]), S5 = norm([-0.72, 0.34, -0.5]);
  const wide = (b, X, Y, T, a = 1, air = 0) => { heavens(b, X, Y, T, air); halo(b, [0, 0, 0], a); };
  const CLEAR = [13, 5.5], tileJ = (u, v, w) => spot3(PZ.at(0), RIVER, 5, [u, v, w]).p;
  const openCam = (() => { const a = tileJ(13.5, 2.2, 0.55), q = tileJ(13.2, 8, 0.45), up = spot3(PZ.at(0), RIVER, 5, [0, 0, 0]).up, V = spot3(PZ.at(0), RIVER, 5, [0, 0, 0]).V; const P = (t, p, at, u, f) => [t, [...p, ...at, ...u, f]];
    return smooth([P(0, a, q, up, 620), P(3.6, add(a, V, 0.5), add(q, up, 0.1), up, 620), P(6.6, add(add(a, V, -7), up, 5), q, up, 680), P(10.5, add(add(a, V, -14), up, 24), add(q, V, 1), add(up, V, 0.7), 760), P(16, [38, 46, -104], [0, 1, 0], [0, 1, 0], 1080), P(24, [66, 50, -92], [0, -1, 0], [0, 1, 0], 1120)]); })();
  const orbA = T => 0.5 + 0.34 * (T - 96), S4 = norm([0.5, 0.56, -0.62]), S6 = norm([0.6, 0.3, 0.42]), S7 = norm([0.3, 0.5, 0.8]);
  const SHOTS = [
    // Act 1. One block of grass; then whose block it is.
    [0, openCam, (b, c, T, X, Y) => { SUN = S1; const air = 1 - rise(T, 8, 15); fogAt = lerp(1e5, 75, air); if (air < 0.02) fogAt = 1e9; wide(b, X, Y, T, 1 - air, air); return () => { world(T); opening(T); }; }],
    // In the middle: the key turns in its shaft, and a whole side of the chamber goes with it.
    [24, smooth([[24, [-5.4, 4.6, 5.4, 0.5, -0.6, 0, 0, 1, 0, 480]], [30, [-5.2, 2.6, 5.6, 1.4, -0.2, 0, 0, 1, 0, 500]]]), (b, c, T, X, Y) => inside(b, c, T, X, Y, { ax: 0, way: 1, a: PI / 2 * PZ.far(MV[0], T), glow1: 0.25 + 0.5 * rise(T, 25, 27) })],
    [30, smooth([[30, [-11, 47, 7, 9, 25, -3, 0, 1, 0, 560]], [33.4, [-5, 36, 2.5, 11, 25, -0.6, 0, 1, 0, 560]], [36.2, [-5.5, 32, 0.8, 9, 25, 0, 0, 1, 0, 560]], [40.4, [-6.4, 32.4, 1, 7, 25.4, 0.6, 0, 1, 0, 560]], [44, [-6, 37, 2.6, 7, 25, 1, 0, 1, 0, 580]]]), (b, c, T, X, Y) => { SUN = norm([-0.55, 0.66, 0.28]); fogAt = 130; heavens(b, X, Y, T, 1); return () => { world(T); river(T); seams(T, MV[0], ONE, [0, 0, 0], 110, 0.7); }; }],
    // Act 2. On the street, while the next row goes by.
    [44, smooth([[44, [-16.6, 27.2, 23, -16, 30, 4, 0, 1, 0, 560]], [46.8, [-16.5, 27, 16.8, -15.3, 30, 4, 0, 1, 0, 540]], [50, [-16.5, 26.9, 14, -14.9, 29.8, 4, 0, 1, 0, 520]], [57, [-16.7, 26.9, 12.9, -14.6, 29.4, 3, 0, 1, 0, 520]]]), (b, c, T, X, Y) => { SUN = norm([-0.45, 0.62, 0.6]); fogAt = 120; heavens(b, X, Y, T, 1); return () => { world(T); street1(T); seams(T, MV[1], ONE, [0, 0, 0], 120, 0.6); }; }],
    [57, smooth([[57, [-62, 46, 96, 0, 0, 0, 0, 1, 0, 1080]], [62, [-40, 40, 108, 0, 0, 0, 0, 1, 0, 1080]]]), (b, c, T, X, Y) => { SUN = S3; fogAt = 1e9; wide(b, X, Y, T); return () => { world(T); seams(T, MV[2], ONE, [0, 0, 0], 90, 1); }; }],
    [62, smooth([[62, [60, 92, 252, 0, 6, 0, 0, 1, 0, 900]], [64.2, [44, 62, 190, 0, 4, 0, 0, 1, 0, 900]], [66.2, [30, 32, 92, 0, 7, 20, 0, 1, 0, 820]]]), (b, c, T, X, Y) => { SUN = S3; fogAt = 1e9; wide(b, X, Y, T); return () => world(T); }],
    [65.4, smooth([[65.4, [31, 14, 50, 0, 8, 22, 0, 1, 0, 700]], [68.4, [33, 8, 56, 0, 5, 24, 0, 1, 0, 700]], [70, [30, 4, 50, 0, 1, 24, 0, 1, 0, 700]]]), (b, c, T, X, Y) => { SUN = S3; fogAt = 1e9; wide(b, X, Y, T); return () => { world(T); ram(T); }; }],
    [70, T => { const q = lensAt(T).T, u = T - 70; return look(add(q, [17 - 1.5 * u, 11 + u, 30 + 5 * u]), add(mid(q, [0, 0, 0], 0.3), [0, 2, 0]), [0, 1, 0], 760); }, (b, c, T, X, Y) => { SUN = S3; fogAt = 1e9; wide(b, X, Y, T, 0); return () => world(T); }],
    [73.6, smooth([[73.6, [5, 15, 45, 1, 11, 25, 0, 1, 0, 620]], [78.6, [-5, 22, 50, 0, 13, 25, 0, 1, 0, 640]]]), (b, c, T, X, Y) => { SUN = S3; fogAt = 1e9; wide(b, X, Y, T, 0.5); return () => world(T); }],
    [78.6, T => { const u = T - 78.6; return look([46 - 2 * u, 44, 108 + 0.6 * u], [0, 0, 0], [0, 1, 0], 1060); }, (b, c, T, X, Y) => { SUN = S3; fogAt = 1e9; wide(b, X, Y, T); const Q = spinQ(T); return () => { world(T, Q); for (const m of [MV[3], MV[5]]) seams(T, m, Q, [0, 0, 0], 80, 1); }; }],
    [83.6, smooth([[83.6, [5.4, 3.6, 5.6, 0, 0.2, 0, 0, 1, 0, 480]], [86.2, [6, 2.4, 4.8, 0, 0.4, 0, 0, 1, 0, 500]]]), (b, c, T, X, Y) => inside(b, c, T, X, Y, { ax: 1, way: 1, a: 1.5 - PI / 2 * PZ.far(MV[4], T), glow1: 0.1 + 0.1 * sin(T * 3), red: rise(T, 83, 86) })],
    [86.2, T => { const u = T - 86.2; return look([20 + 3 * u, 52, 112 - u], [0, 0, 0], [0, 1, 0], 1060); }, (b, c, T, X, Y) => { SUN = S3; fogAt = 1e9; wide(b, X, Y, T); const Q = spinQ(T); return () => { world(T, Q); seams(T, MV[5], Q, [0, 0, 0], 80, 1); }; }],
    // Act 3. The key has had enough.
    [92, smooth([[92, [-6.6, 6.8, -7.2, 0, -1, 0, 0, 1, 0, 520]], [96, [-7.8, 5, -5.6, 0, -2, 0, 0, 1, 0, 560]]]), (b, c, T, X, Y) => inside(b, c, T, X, Y, { ax: 1, way: -1, a: -PI / 2 * PZ.far(MV[6], T), glow1: 0.1 + 1.1 * rise(T, 92.6, 94), red: 1 - rise(T, 92.8, 94.4) })],
    [96, T => { const a = orbA(T); return look([sin(a) * 104, 54 - 2 * (T - 96), cos(a) * 104], [0, 0, 0], [0, 1, 0], 1040); }, (b, c, T, X, Y) => { { const a = orbA(T) - 0.55; SUN = norm([0.72 * sin(a), 0.56, 0.72 * cos(a)]); } fogAt = 1e9; wide(b, X, Y, T); return () => { world(T); for (let i = 7; i < 12; i++) seams(T, MV[i], ONE, [0, 0, 0], 60, 1); }; }],
    [104, smooth([[104, [46, 52, 40, 0, 25, -3, 0, 1, 0, 760]], [105.3, [50, 50, 10, 0, 22, -8, 0, 1, 0, 760]], [106.2, [52, 22, -58, 0, 4, -20, 0, 1, 0, 700]], [109.4, [17, 6, -66, 0, 0, -20, 0, 1, 0, 860]]]), (b, c, T, X, Y) => { SUN = S4; fogAt = 1e9; wide(b, X, Y, T, 0.7); if (T > 106) coreGlow = 1.1; return { body: () => { world(T); if (T > 105.9) works(T, ONE, [0, 0, 0], { ax: 1, way: -1, a: PI / 2 + 0.3, glow1: 1, skip: true }); seams(T, MV[12], ONE, [0, 0, 0], 130, 1); }, after: () => shine1(c, [0, 0, -7], 15, '#5dffa0', 0.55 * rise(T, 106, 107.2)) }; }],
    // Out through the hole.
    [109.4, smooth([[109.4, [5.2, 2, 8.2, 0.6, 0.6, -10, 0, 1, 0, 540]], [113, [4.8, 1.6, 7.6, 1.2, 0.4, -20, 0, 1, 0, 560]], [116.5, [4.4, 1, 0.5, 0.6, 0, -26, 0, 1, 0, 580]], [120, [0.8, -0.5, -7, 0, -1, -40, 0, 1, 0, 600]], [126.4, [0, -0.6, -7.6, 0, -0.6, -40, 0, 1, 0, 600]]]), (b, c, T, X, Y) => lookout(b, c, T, X, Y)],
    [126.4, smooth([[126.4, [22, 14, -70, 0, 0, -26, 0, 1, 0, 700]], [128.4, [19, 12, -62, 0, 0, -25, 0, 1, 0, 700]], [133, [30, 22, -84, 0, 0, -20, 0, 1, 0, 720]]]), (b, c, T, X, Y) => { SUN = S4; fogAt = 1e9; wide(b, X, Y, T, 0.7); return () => { world(T); homecoming(T); }; }],
    [133, smooth([[133, [-78, 78, 128, 0, -14, -68, 0, 1, 0, 1180]], [137.6, [-76, 76, 120, 0, -8, -64, 0, 1, 0, 1120]], [146, [-54, 57, 76, 2, 20, -52, 0, 1, 0, 960]]]), (b, c, T, X, Y) => lastly(b, c, T, X, Y)],
    // Over the rooftops. The edge of the world is the horizon, and the sun comes up behind it.
    [137.6, smooth([[137.6, [1.6, 37.4, 29, 0.6, 32.6, 0, 0, 1, 0, 1330]], [150, [-0.6, 40.4, 24.5, -0.2, 35.4, -5, 0, 1, 0, 1330]]]), sunrise]
  ];

  // What happens in them.
  function opening(T) {
    if (T > 15) return; const f = spot3(PZ.at(0), RIVER, 5, [0, 0, 0]), at = (u, v, w) => tileJ(u, v, w), L = lightAt(f.up, 1, 0.05);
    if (T < 11) for (let i = 0; i < 46; i++) { const u = 10.6 + 5 * noise(i + 3), v = 2.6 + 8.6 * noise(i + 53); if (abs(u - 13.4) < 0.75 && v < 8) continue; const h = 0.35 + 0.5 * noise(i + 9), bend = 0.1 * sin(T * 1.6 + i); for (let j = 0; j < 3; j++) { const p = at(u + (j - 1) * 0.11 + bend * (j === 1 ? 0.5 : 1), v + 0.05 * j, h * (j === 1 ? 0.5 : 0.36)), R = toView(frame(f.up, heading(f, i))); box([R[0], R[1], R[2]], [R[3], R[4], R[5]], [R[6], R[7], R[8]], view(p), 0.07, h * (j === 1 ? 1 : 0.72), 0.05, MATS[i % 9 === 0 && j === 1 ? M.pink : M.blade][0], 0, L, i); } }
    // a frog minds its own business until the ground gets interesting
    const hop = [[2.6, 0], [3.3, 1.7], [4.3, 1.7], [5, 3.6], [6.1, 3.6], [6.8, 5.6], [99, 5.6]]; let v = 0, air = 0; for (let i = 0; i < hop.length - 1; i++) if (T >= hop[i][0] && T < hop[i + 1][0]) { const u = go(T, hop[i][0], hop[i + 1][0]), j = hop[i + 1][1] - hop[i][1]; v = lerp(hop[i][1], hop[i + 1][1], u); air = j ? 4 * u * (1 - u) * 1.1 : 0; }
    if (T < 10) contact(at(13.35, 3.9 + v, 0), f.up, f.V, 1.35, 1.26, 0.62 - air * 0.34);
    if (T < 12) stand('frog', at(13.35, 3.9 + v, air), f.up, heading(f, PI / 2 + (PI + 0.35) * (1 - rise(T, 2.3, 2.95))), 0.9 * (1 + 0.03 * sin(T * 5)), { l: [0.9 * min(1, air * 2)] });
    herdWalk(T, 0);
  }
  // Three elephants of the clearing cross into town when the river does.
  function herdWalk(T, far1) { const st = PZ.at(T), s2 = [[12.6, 7.6, 1, 0], [11.2, 10.8, 0.9, 0.7], [13.2, 12.3, 0.55, 1.2]]; for (const [u, v, k, late] of s2) { const go1 = far1 * max(0, min(13.5 - late * 2.2, (T - 37.2 - late) * 2.3)), f = spot3(st, RIVER, 5, [lerp(u, 11.3, rise(go1, 0, 2)), v - go1, 0]), moving = far1 && go1 > 0 && go1 < 13.4 - late * 2.2; stand('ele', f.p, f.up, moving || go1 > 0 ? k3(f.V, -1) : heading(f, -1.2 + u * 0.3), k, { ...idle('ele', T, u), ...gait(go1 * 3 + (moving ? 0 : 0), moving ? 0.5 : 0.03) }); } }
  function river(T) { herdWalk(T, 1);
    const x = S / 2, y = top3; if (T > 33.9 && T < 41) { const fr = S / 2 - GAP / 2 - (T - 34.1) * 3.6; for (let j = 0; j < 9; j++) burst(T, 33.95 + j * 0.3, i => [x - 0.4, y - 0.4, (noise(i + j) - 0.5) * 3.6], norm([-0.5, 1, 0]), 16, { v: 3.4, wide: 1.5, g: 10, life: 0.9, size: 0.3, cols: [M.fall, M.water, M.cloud], seed: j * 13, late: 0.35 }); for (let j = 0; j < 12; j++) { const t = 34.3 + j * 0.36, z = S / 2 - (t - 34.1) * 3.6; if (z > -S / 2) burst(T, t, i => [z, y - 0.8, (noise(i + j * 3) - 0.5) * 3.4], norm([-1, 0.7, 0]), 10, { v: 2.6, wide: 0.8, g: 9, life: 0.7, size: 0.26, cols: [M.cloud, M.fall], seed: j * 7, late: 0.3 }); } void fr; }
    flock(T, 33.3, [10, y + 1, -6], norm([-0.5, 0.65, 0.5]), some(16, 0.8), { spread: 10, speed: 8, k: 0.75 }); }
  function street1(T) { // leaves and grit in the draught of the row, a lamp at the kerb, a car that has to wait
    const y = top3, go1 = bump(T, 46.2, 56.6); for (let i = 0; i < some(70, 0.7); i++) { const t = T * (0.5 + 0.3 * noise(i)) + noise(i + 5) * 7, u = frac(t / 2.4), x = 4 - 30 * u, z = 9 + 10 * noise(i + 9) * (0.5 + 0.5 * u), h = 0.4 + 5 * noise(i + 11) + 1.2 * sin(u * 9 + i); if (go1 < 0.05 || T < 46.6 + 2 * noise(i + 3)) continue; bit([x, y + h, z], 0.2 * go1, [M.leaf2, M.leafY, M.pink, M.path][i % 4], t * 5, t * 7, lightAt([0, 1, 0])); }
    for (const [x, z] of [[-20.4, 9.9], [-12.8, 9.9]]) stand('lamp', [x, y, z], [0, 1, 0], [0, 0, 1], 1.1); const z = lerp(23, 11.1, rise(T, 43.4, 46.6)); stand('car', [-18.5, y, z + 0.12 * sin(T * 38) * bump(T, 46.7, 47.1)], [0, 1, 0], [0, 0, -1], 1, {}, { parts: CARS[1] }); flock(T, 47.2, [-6, y + 2, 4], norm([-0.6, 0.5, 0.6]), some(12, 0.8), { spread: 9, speed: 8, k: 0.7, seed: 40 }); }
  function ram(T) { const p = [0, S / 2 + 1, 1.5 * S]; burst(T, HIT, p, [0, 0.5, 0.86], some(150, 0.8), { v: 15, wide: 11, g: 5, life: 2.6, size: 0.9, cols: [M.soil, M.stone, M.gold, M.leaf2, M.dieR], late: 0.06, seed: 5 }); burst(T, PLUG, i => [(noise(i) - 0.5) * 20, (noise(i + 3) - 0.5) * 20, 1.5 * S], [0, 0, 1], some(120, 0.8), { v: 9, wide: 9, g: 4, life: 1.9, size: 0.7, cols: [M.soil, M.rock, M.dieD], late: 0.08, seed: 77 }); flock(T, HIT + 0.1, [0, 14, 30], [-0.5, 0.6, 0.5], some(18, 0.8), { spread: 20, speed: 15, k: 1.3, seed: 9 }); }
  function homecoming(T) { burst(T, SEAT, i => { const a = noise(i) * tau; return [cos(a) * 8.4, sin(a) * 8.4, -1.5 * S]; }, [0, 0, -1], some(150, 0.8), { v: 8, wide: 6, g: 3, life: 2.4, size: 0.6, cols: [M.gold, M.leaf2, M.stone, M.pink], late: 0.08, seed: 21 }); for (let j = 0; j < 14; j++) { const t = SEAT + 0.55 + j * 0.2, r = 8.6 + j * 1.2; for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) burst(T, t, i => [x * r + y * (noise(i) - 0.5) * 4, y * r + x * (noise(i) - 0.5) * 4, -1.5 * S + 0.6], norm([x, y, -1]), 7, { v: 4, wide: 1.4, g: 6, life: 0.9, size: 0.45, cols: [M.cloud, M.fall], seed: j * 5 + x + y * 2, late: 0.2 }); } flock(T, SEAT + 0.4, [12, 10, -30], [-0.4, 0.5, -0.6], some(20, 0.8), { spread: 22, speed: 10, k: 1.2, seed: 60 }); }
  function inside(b, c, T, X, Y, o) { SUN = S1; fogAt = 1e9; coreGlow = o.glow1; b.fillStyle = '#05070f'; b.fillRect(-X - 2, -Y - 2, 2 * X + 4, 2 * Y + 4); return { body: () => { world(T, ONE, [0, 0, 0], { folk: false, clouds: false, bare: true }); works(T, ONE, [0, 0, 0], o); for (let i = 0; i < 40; i++) { const u = frac(T * 0.1 + noise(i)), p = [(noise(i + 1) - 0.5) * 14, (u - 0.5) * 14, (noise(i + 2) - 0.5) * 14]; bit(p, 0.07 + 0.08 * noise(i + 4), M.bulb, T + i, i, inner(1), 0.4 * sin(PI * u)); } }, after: () => { const g = 0.25 + 0.5 * o.glow1; shine1(c, [0, 0, 0], 11, tint('#5dffa0', '#ff5040', (o.red || 0) * 0.8), g, false); const m = PZ.at(T).m; if (m) for (let i = 0; i < 10; i++) { const a = i * tau / 10 + T, p = [0, 0, 0], r = 2.6; p[o.ax] = o.way * 6.3; p[(o.ax + 1) % 3] = cos(a) * r; p[(o.ax + 2) % 3] = sin(a) * r; shine1(c, p, 0.8, '#ffe08a', 0.6 * bump(PZ.at(T).u, 0, 1)); } } }; }
  function lookout(b, c, T, X, Y) { SUN = S7; fogAt = 1e9; coreGlow = 0.45 - 0.25 * rise(T, 112, 117); heavens(b, X, Y, T, 0); giant(b, X, Y, { dim: 0.25 + 0.75 * rise(T, 110.2, 114.5) }); return { body: () => { world(T, ONE, [0, 0, 0], { folk: false, clouds: false }); works(T, ONE, [0, 0, 0], { ax: 1, way: -1, a: 0.5 + 0.25 * sin(T * 0.4), glow1: 0.35, skip: true }); }, after: () => { const q = lensAt(T); if (q) { shine1(c, add(q.T, app(q.R, [0, 0, -12])), 24, '#ffb648', 0.55 * hold(T, 113.5, 116, 124, 126), false); } fall(c, X, Y, rise(T, 125.9, 126.38)); } }; }
  function sunrise(b, c, T, X, Y) {
    const u = rise(T, 138.2, 148.4), az = 0.245, el = lerp(-0.36, -0.1, u), up = lerp(-0.2, 0.27, u); bend = 0.008; dawn = true; fogAt = 1e9;
    SUN = [sin(az) * cos(el), sin(el), -cos(az) * cos(el)];
    const e = proj([0, 1.5 * S + sag(0, -1.5 * S), -1.5 * S])[1];
    const s = heavens(b, X, Y, T, 0.16 * u, e, u);
    giant(b, X, Y, { lens: 2, lamp: [0.45, 0.4, 0.8], power: 0.77 }); if (s) { b.save(); b.globalCompositeOperation = 'lighter'; glow(b, s[0], s[1], 620, '#ff9a58', 0.3 * u); b.restore(); }
    // the thin air over the edge takes the light first, and the robot's feet are lost in it
    const g = b.createLinearGradient(0, e + 40, 0, e - 760), a = 0.1 + 0.49 * u; g.addColorStop(0, rgba('#ffb070', a)); g.addColorStop(0.22, rgba('#ff8a5c', 0.6 * a)); g.addColorStop(0.55, rgba('#7f6ac0', 0.28 * a)); g.addColorStop(1, rgba('#3050a0', 0)); b.fillStyle = g; b.fillRect(-X - 2, e - 760, 2 * X + 4, 900);
    SUN = norm([0.3, up, -0.95]);
    return { body: () => world(T), after: () => { shine1(c, CHEST, 24, '#ffc060', 0.6); bend = 0; dawn = false; } };
  }
  const ROLL = T => mul(spin(1, 0.05 * max(0, T - 137.5) ** 1.15), spin(2, PI / 2));
  function lastly(b, c, T, X, Y) { SUN = S6; fogAt = 1e9; heavens(b, X, Y, T, 0); giant(b, X, Y, { lens: T > BEAM + 2.2 }); halo(b, [0, 0, 0], 0.7); return { body: () => world(T, ROLL(T)), after: () => { const a = hold(T, BEAM, BEAM + 1.2, BEAM + 3, BEAM + 4.4); if (a > 0) { const p = proj([0, 0, -1.5 * S - 3]), q = proj(CHEST), u = rise(T, BEAM, BEAM + 1.7); if (p && q) { const e = [lerp(p[0], q[0], u), lerp(p[1], q[1], u)], n = [-(q[1] - p[1]), q[0] - p[0]], l = hypot(...n) || 1, w0 = 5.5 * cam.f / p[2], w1 = lerp(w0, 8 * cam.f / q[2], u); b.save(); b.globalCompositeOperation = 'lighter'; const g = b.createLinearGradient(p[0], p[1], e[0], e[1]); g.addColorStop(0, rgba('#ffb040', 0.75 * a)); g.addColorStop(1, rgba('#ffd890', 0.35 * a)); b.fillStyle = g; b.beginPath(); b.moveTo(p[0] + n[0] / l * w0, p[1] + n[1] / l * w0); b.lineTo(e[0] + n[0] / l * w1, e[1] + n[1] / l * w1); b.lineTo(e[0] - n[0] / l * w1, e[1] - n[1] / l * w1); b.lineTo(p[0] - n[0] / l * w0, p[1] - n[1] / l * w0); b.fill(); b.restore(); } } shine1(c, CHEST, 20, '#ffc060', (0.45 + 0.55 * bump(T, BEAM + 1.6, BEAM + 4)) * rise(T, BEAM + 1.5, BEAM + 2.3), true); } }; }

  function frameAt(b, c, T, X, Y) {
    clock = T; bend = 0; dawn = false; coreGlow = 0.1 + 0.3 * bump(PZ.at(T).u, 0, 1); loadKey(); let i = SHOTS.length - 1; while (i > 0 && T < SHOTS[i][0]) i--; const [, cam1, paint1] = SHOTS[i], cm = cam1(T);
    // Give the crest the same headroom over the canal on a landscape screen.
    if (paint1 === sunrise) cm.f *= min(1, Y / 652);
    // a turn that stops is felt in the ground, and so is the die
    let jolt = 0; for (const m of MV) { const t = T - m[1]; if (t > 0 && t < 0.7) jolt += 0.35 * (1 - t / 0.7) ** 2 * sin(t * 44); } for (const [t0, k] of [[HIT, 0.9], [PLUG, 0.8], [SEAT, 0.6]]) { const t = T - t0; if (t > 0 && t < 0.8) jolt += k * (1 - t / 0.8) ** 2 * sin(t * 40); }
    const far1 = hypot(...sub(cm.pos, [0, 0, 0])), k = min(1, max(0.12, (far1 - 20) / 60)); cm.pos = add(cm.pos, cm.u, jolt * k); open(X, Y, cm);
    const r = paint1(b, c, T, X, Y), body = r.body || r; body(); close(b); r.after?.();
  }
  // Lands first, then the pieces the first shot sees; the rest are made while it plays.
  const done = PIECES.map(() => false); PIECES.forEach((f, i) => { PIECES[i] = () => { done[i] = true; return f(); }; });
  const FIRSTS = [RIVER, ...PZ.st[0].map((s, i) => [hypot(...sub(s.p, PZ.st[0][RIVER].p)), i]).sort((a, b) => a[0] - b[0]).slice(1, 9).map(a => a[1])], REST = HOME.map((_, i) => i).filter(i => !FIRSTS.includes(i));
  const READY = [...BUILD, loadKey, varnish, banks, ...FIRSTS.map(i => PIECES[i]), ...REST.map(i => PIECES[i]), DIE, BODY, EYE, RLOOK], FIRST = BUILD.length + 3 + FIRSTS.length, MOMENTS = [2, 6, 12, 20, 27, 32, 37, 49, 53, 59, 67, 75, 81, 85, 93, 99, 105.6, 112, 118, 124, 129, 135, 140, 147];
  ready = i => done[i] || clock > 6;
  // ---- The page. A frame that throws is skipped, not the act; the canvases keep their scale. ----
  function play(stage, ms, t0, frame, end, rate = 1) {
    let told = false; return stage.shoot(ms, (b, c, t) => { const T = t0 + t * rate; b.save(); c.save(); try { frame(b, c, T); } catch (e) { for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); } if (!told) { told = true; root.console?.warn?.('Zyuohger: skipped a frame', T.toFixed(2), e); } return; } b.restore(); c.restore(); root.SentaiKeyTurnKit.canvas.cover(T > 1.1 && T < END - 1.6); }, end);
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
  function veil(b, c, T, X, Y) { const a = rise(T, 0, 1); if (a < 1) thin(b, a, X, Y); const z = 1 - rise(T, END - 1.4, END - 0.1); if (z < 1) for (const g of [b, c]) thin(g, z, X, Y); }
  // Models are made before the shot that needs them, one each frame, so no cut and no frame waits.
  let done1 = 0; const make = () => { if (done1 < READY.length) { try { READY[done1](); } catch { /* it is made again where it is used */ } done1++; } };
  const frame1 = () => new Promise(ok => { root.requestAnimationFrame?.(() => ok()); setTimeout(ok, 60); });
  async function charge() {
    while (done1 < FIRST) { make(); await frame1(); }
    const st = theatre(), { X, Y } = st; let last;
    await play(st, ACT2 * 1000, 0, (b, c, T) => { last = [b, c]; if (T > 1.2) make(); frameAt(b, c, T, X, Y); veil(b, c, T, X, Y); }).finished;
    if (last) keep(...last);
  }
  function trail({ pieces, duration }) {
    const st = theatre(), { X, Y } = st; for (const p of pieces) p.style.visibility = 'hidden'; let first = true, last;
    const job = play(st, duration, ACT2, (b, c, T) => { last = [b, c]; if (first) { first = false; release(); } make(); frameAt(b, c, T, X, Y); }, () => { for (const p of pieces) p.style.visibility = ''; }, (ACT3 - ACT2) * 1000 / duration);
    return () => { if (last) try { keep(...last); } catch { /* the stage has already gone */ } job.stop(); };
  }
  async function arrive() {
    const st = theatre(), { X, Y } = st; let first = true;
    await play(st, (END - ACT3) * 1000, ACT3, (b, c, T) => { if (first) { first = false; release(); } make(); frameAt(b, c, T, X, Y); veil(b, c, T, X, Y); }).finished;
  }
  const flight = { duration: (ACT3 - ACT2) * 1000, wake: false, trail, land: arrive };
  themes.zyuohger = {
    models: LITE ? 'light' : 'full',
    bench: { covers: true, moments: MOMENTS, ready: () => { while (done1 < READY.length) make(); } },
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
