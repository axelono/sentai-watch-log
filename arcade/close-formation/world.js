// The world below and around the five jets. We look down on it from D above the level we fly at. A place is x (screen units
// at our own level), y (the same, down the screen) and z (how far below us). Deeper things are smaller and draw together
// toward the point right under the eye, so walls lean and everything slides at its own pace.
import { NONE, WHITE, blend, rgb } from './gl.js';
import { noise } from './paint.js';
const { min, max, floor, ceil, sin, cos, exp, abs, PI, pow } = Math;
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, u) => a + (b - a) * u, ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
export const W = 412, D = 560, ROW = 150, DEEP = 620; // DEEP: how far down the streets are once we are in the city
export const TEAM = ['#ff5a60', '#b9a6ff', '#ffc83a', '#ffd9ec', '#55a8ff'].map(rgb), NAMES = ['HAWK', 'CONDOR', 'OWL', 'SWAN', 'SWALLOW'];

export function world(g, sheet, art) {
  const S = { H: 800, vx: 206, vy: 590, dist: 0, alt: 30, kind: 'base', hour: 0, gloom: 0, shakeX: 0, shakeY: 0, cityFrom: 0, falls: [], time: 0, calm: false };
  const HAZE = [rgb('#e6cdb8'), rgb('#a9d2ee'), rgb('#4a5765')];
  let haze = HAZE[0], lit = WHITE, fogCol = [...HAZE[0], 0];
  const sc = z => D / (D + z), X = (x, s) => S.vx + (x - S.vx) * s + S.shakeX, Y = (y, s) => S.vy + (y - S.vy) * s + S.shakeY;
  const far = z => 1 - exp(-max(0, z) / (S.kind === 'city' ? 1500 : 1700));
  const yOf = at => S.vy - (at - S.dist); // the screen level of a place `at` along our way
  const flat = (cell, x0, y0, x1, y1, z, col = lit, a = 1, cut, skew = 0) => { const s = sc(z), f = far(z), t = Y(y0, s), b = Y(y1, s); if (b < 0 || t > S.H) return; const l = X(x0, s), r = X(x1, s); if (r < 0 && X(x1 + skew, s) < 0 || l > W && X(x0 + skew, s) > W) return; g.face(cell, [X(x0 + skew, s), t, 1, f], [X(x1 + skew, s), t, 1, f], [r, b, 1, f], [l, b, 1, f], col, a, fogCol, cut); };
  // A picture standing at a place: size in units at our level.
  const item = (cell, x, y, z, w, h, rot = 0, col = lit, a = 1, add = 0) => { const s = sc(z); fogCol[3] = add ? 0 : far(z); g.sprite(cell, X(x, s), Y(y, s), w * s, h * s, rot, col, a, add, fogCol); };

  // ---- The base by the sea ----
  const YARD = [['shed', -95, 330, 1.36], ['shed', -95, 640, 1.36], ['shed', -95, 950, 1.36], ['shed', 520, 520, 1.36], ['shed', 520, 830, 1.36], ['tower', 372, 250, 1], ['dish', 60, 1180, 0.76], ['tower', 30, 90, 1], ['truck', 322, 330, 0.56], ['truck', 90, 560, 0.56], ['dish', 380, 1100, 0.76], ...Array.from({ length: 9 }, (_, i) => ['trainer', 356 + (i % 3) * 62, 1260 + floor(i / 3) * 74, 0.5])];
  function base() {
    const z = S.alt, s = sc(z), reach = S.H / s;
    sea(z + 24);
    const LAND = 2000, coast = (w, z1, col, out) => { for (let i = -12; i < 24; i++) item(art2.disc, i * 56, yOf(LAND + out + 34 * sin(i * 1.3) + 20 * sin(i * 0.6)), z1, w, w * 0.8, 0, col); };
    coast(190, z + 20, FOAM, 26); coast(176, z + 12, SAND, 10);
    for (let i = -2; i < 11; i++) { const y = yOf(i * 180); if (Y(y, s) < -10 || Y(y - 180, s) > S.H) continue; for (let j = -5; j < 9; j++) for (const k of [0, 1]) flat(art.grass, j * 120 - 60, y - 90 * k - 90, j * 120 + 60, y - 90 * k, z); if (i > 9) continue; flat(art.apron, 300, y - 180, 620, y, z); flat(art.apron, -240, y - 180, 90, y, z); flat(art.runway, 146, y - 180, 266, y, z); }
    coast(110, z, GREEN, -40);
    for (const [n, x, at, k] of YARD) { const c = sheet[n][0], y = yOf(at); if (Y(y, s) < -150 || Y(y, s) > S.H + 150) continue; item(c, x + 12, y + 14, z, c.w * k, c.h * k, 0, DARK, 0.3); item(c, x, y, z - 4, c.w * k, c.h * k); }
    for (let i = 0; i < 26; i++) { const y = yOf(i * 60); item(art2.glow, 140, y, z, 16, 16, 0, LAMP, 0.9, 1); item(art2.glow, 272, y, z, 16, 16, 0, LAMP, 0.9, 1); }
  }
  const DARK = [0.02, 0.06, 0.14], LAMP = rgb('#ffe2a0'), FOAM = rgb('#d9eef2'), SAND = rgb('#e6d3a4'), GREEN = rgb('#64905a'), QUAY = rgb('#c9c3b2'); let art2 = null;
  function sea(z) {
    const s = sc(z), T = 420, t0 = S.dist + (S.vy - S.H) / s, i0 = floor(t0 / T) - 1, n = ceil(S.H / s / T) + 2, j0 = floor((S.vx - S.vx / s) / T) - 1, m = ceil(W / s / T) + 2;
    for (let i = i0; i < i0 + n; i++) for (let j = j0; j < j0 + m; j++) { const y = yOf(i * T); flat(art.sea, j * T, y - T, j * T + T, y, z); }
  }
  // ---- Clouds. Each layer is a field of cells, so it never ends and never changes its mind. ----
  const LAYERS = [[260, 300, 250, 0.5, 3], [520, 260, 300, 0.72, 11], [880, 290, 380, 0.66, 23], [1200, 340, 420, 0.56, 37]];
  function clouds(only, thick = 1, dark = 0) {
    for (const [h, step, size, full, seed] of LAYERS) {
      const z = S.alt - h; if (z < -330 || (only === 'under' ? z < 40 : z >= 40)) continue;
      if (S.kind === 'city' && h < 600 && S.veil < 1) continue; const s = sc(z), near = (S.veil ?? 1) * (z < 150 ? clamp((z + 330) / 330) * (S.calm ? 0.35 : 0.6) : 1); if (near <= 0.02) continue;
      const i0 = floor((S.dist + (S.vy - S.H) / s - size) / step), i1 = ceil((S.dist + S.vy / s + size) / step), j0 = floor((S.vx - S.vx / s - size / 2) / step), j1 = ceil((S.vx + (W - S.vx) / s + size / 2) / step);
      for (let i = i1; i >= i0; i--) for (let j = j0; j <= j1; j++) {
        const q = noise(i * 13.7 + j * 71.3 + seed); if (q > full * thick) continue;
        const x = (j + noise(q * 91)) * step, y = yOf((i + noise(q * 57 + 3)) * step), w = size * (0.8 + 0.7 * noise(q * 33)), k = floor(q * 400) % 4, a = near * 0.96, tilt = (noise(q * 17) - 0.5) * 0.5;
        if (S.hour < 1) item(sheet['cloud-dawn'][k], x, y, z, w * 1.3, w, tilt, WHITE, a); if (S.hour > 0) item(sheet['cloud-noon'][k], x, y, z, w * 1.3, w, tilt, lit, a * min(1, S.hour)); if (dark > 0) item(sheet['cloud-storm'][k % 2], x, y, z, w * 1.3, w, tilt, WHITE, a * dark);
      }
    }
  }
  // ---- The city. Row i runs from i * ROW to the next; the way between its tall towers is [left, right]. ----
  const wayAt = i => { if (S.wide?.[i]) return S.wide[i]; const c = 206 + 46 * sin(i * 0.21) + 20 * sin(i * 0.53 + 1), open = i < 6 ? 420 : i > S.plaza ? 520 : 300 - 52 * (0.5 + 0.5 * sin(i * 0.37 + 2)); return [max(-34, c - open / 2), min(W + 34, c + open / 2)]; };
  const rows = new Map();
  function rowAt(i) {
    let r = rows.get(i); if (r) return r;
    const [l, rr] = wayAt(i), c = (l + rr) / 2, n = k => noise(i * 9.1 + k * 3.7), list = [], put = (x0, x1, h, tall) => list.push({ x0, x1, y0: 14, y1: ROW - 14, h, look: floor(n(x0 * 0.13 + 7) * 6), roof: [0, 2, 3, 4, 0, 2, 3, 4][floor(n(x0 * 0.31 + 2) * 8)], tall });
    if (i <= S.plaza) { put(l - 100 - 50 * n(1), l, DEEP, true); put(rr, rr + 100 + 50 * n(2), DEEP, true); const isle = S.isles?.[i]; if (isle !== undefined) put(c + isle - 36, c + isle + 36, DEEP, true); }
    for (const [x, d] of [[i <= S.plaza ? list[0].x0 - 22 : c - 200, -1], [i <= S.plaza ? list[1].x1 + 22 : c + 200, 1]]) for (let k = 0, at = x; k < 4; k++) { const w = 96 + 50 * n(k + d * 9 + 20), h = 120 + 430 * pow(n(k * 2 + d * 5 + 31), 1.4); put(d < 0 ? at - w : at, d < 0 ? at : at + w, i > S.plaza ? h * 0.5 : h); at += d * (w + 22); }
    if (i <= S.plaza && S.isles?.[i] === undefined) { if (c - 66 - l > 46) put(l + 6, c - 64, 60 + 190 * n(41)); if (rr - c - 66 > 46) put(c + 64, rr - 6, 60 + 190 * n(42)); }
    rows.set(i, r = { list, c, l, r: rr }); if (rows.size > 60) rows.delete(rows.keys().next().value); return r;
  }
  const SIDE = { west: 1.16, south: 0.98, east: 0.66, north: 0.74 }, tone = [0, 0, 0], shade = k => { tone[0] = lit[0] * k; tone[1] = lit[1] * k; tone[2] = lit[2] * k; return tone; };
  function tower(b, y) { // y: the level of the row's near edge
    const zt = S.alt - b.h, zb = S.alt, s0 = sc(zt), s1 = sc(zb), f0 = far(zt), f1 = far(zb) * 1.25, yn = y - b.y1, ys = y - b.y0; if (zt < -D * 0.9) return;
    const L0 = X(b.x0, s0), R0 = X(b.x1, s0), T0 = Y(yn, s0), B0 = Y(ys, s0), L1 = X(b.x0, s1), R1 = X(b.x1, s1), T1 = Y(yn, s1), B1 = Y(ys, s1);
    if (max(B0, B1) < 0 || min(T0, T1) > S.H || max(R0, R1) < 0 || min(L0, L1) > W) return;
    const wall = art.wall[b.look], hh = min(1, b.h / DEEP), cy = [0, 1 - hh, 1, 1];
    if (B1 > B0) g.face(wall, [L0, B0, s0, f0], [R0, B0, s0, f0], [R1, B1, s1, f1], [L1, B1, s1, f1], shade(SIDE.south), 1, fogCol, cy);
    if (T1 < T0) g.face(wall, [R0, T0, s0, f0], [L0, T0, s0, f0], [L1, T1, s1, f1], [R1, T1, s1, f1], shade(SIDE.north), 1, fogCol, cy);
    if (L1 < L0) g.face(wall, [L0, T0, s0, f0], [L0, B0, s0, f0], [L1, B1, s1, f1], [L1, T1, s1, f1], shade(SIDE.west), 1, fogCol, cy);
    if (R1 > R0) g.face(wall, [R0, B0, s0, f0], [R0, T0, s0, f0], [R1, T1, s1, f1], [R1, B1, s1, f1], shade(SIDE.east), 1, fogCol, cy);
    g.face(b.tall ? art.peak[b.roof === 1 ? 1 : b.look % 2 * 2] : art.roof[b.roof], [L0, T0, 1, f0], [R0, T0, 1, f0], [R0, B0, 1, f0], [L0, B0, 1, f0], lit, 1, fogCol);
  }
  const shown = z => { const s = sc(z); return [floor((S.dist - S.cityFrom + (S.vy - S.H) / s) / ROW) - 1, ceil((S.dist - S.cityFrom + S.vy / s) / ROW) + 1]; };
  const rowY = i => yOf(S.cityFrom + i * ROW), rowNow = y => (S.dist - S.cityFrom + S.vy - y) / ROW;
  const CARS = ['#fff3c4', '#ff6a5a', '#fff3c4', '#ffb04a'].map(rgb);
  function city() {
    const z = S.alt, s = sc(z), [a, b] = shown(z);
    const j0 = floor((S.vx - S.vx / s) / ROW) - 1, j1 = ceil((S.vx + (W - S.vx) / s) / ROW);
    for (let i = b; i >= a; i--) { const y = rowY(i); for (let j = j0; j <= j1; j++) flat(art.street, j * ROW, y - ROW, j * ROW + ROW, y, z); const c0 = rowAt(i).c, c1 = rowAt(i + 1).c; if (i <= S.plaza) { flat(art.avenue, c0 - 60, y - ROW, c0 + 60, y, z, lit, 1, undefined, c1 - c0); continue; }
      flat(art2.dot, c0 - 192, y - ROW, c0 + 192, y, z, QUAY, 1, undefined, c1 - c0); for (const e of [-180, 0]) flat(art.sea, c0 + e, y - ROW, c0 + e + 180, y + 1, z, lit, 1, undefined, c1 - c0); } // the river
    if (b > S.plaza) { const y = rowY(S.plaza + 1), c = rowAt(S.plaza + 1).c; flat(art2.dot, c - 192, y - 16, c + 192, y + 4, z, QUAY); flat(art2.dot, c - 192, y - 26, c + 192, y - 16, z, DARK, 0.3); }
    for (let i = a; i <= b; i++) if (i > S.plaza) { const y = rowY(i), c = rowAt(i).c; if (i % 6 === 2) { flat(art2.dot, c - 200, y - 84, c + 200, y - 44, z - 10, DARK, 0.35); flat(art.avenue, c - 200, y - 100, c + 200, y - 60, z - 40, lit, 1, [0, 0, 1, 0.3]); } else if (i % 2) { const x = c + 90 * sin(i * 2.1), v = y - 70 - ((S.time * 12 * (i % 4 - 1.5)) % 60); item(art2.spark, x, v + 24, z, 26, 60, 0, WHITE, 0.5); item(art2.disc, x, v, z - 4, 13, 34, 0, WHITE, 1); item(art2.disc, x, v + 3, z - 8, 8, 16, 0, LAMP, 1); } }
    for (let i = a; i <= min(b, S.plaza); i++) for (let k = 0; k < 4; k++) { const way = k % 2 ? 1 : -1, u = (noise(i * 5 + k) + S.time * 0.22 * way) % 1, v = u < 0 ? u + 1 : u, y = rowY(i) - v * ROW, x = mix(rowAt(i).c, rowAt(i + 1).c, v) + way * (22 + (k > 1 ? 15 : 0)); item(art2.disc, x, y, z - 3, 7, 12, 0, CARS[k], 1); }
    const mid = floor(rowNow(S.vy)); for (let i = b; i > mid; i--) row(i); for (let i = a; i <= mid; i++) row(i);
  }
  function row(i) { const y = rowY(i), L = rowAt(i).list; if (!L.sorted) { L.sorted = true; } const v = S.vx; L.map(q => [max(q.x0 - v, v - q.x1), q]).sort((p, q) => q[0] - p[0]).forEach(q => tower(q[1], y)); }
  // Red lamps on the corners of everything we can hit.
  function beacons(t) { const [a, b] = shown(0); for (let i = a; i <= b; i++) { const y = rowY(i); for (const q of rowAt(i).list) if (q.tall && S.alt - q.h < 260) { const z = S.alt - q.h, p = 0.55 + 0.45 * sin(t * 3 + i); for (const x of [q.x0 + 6, q.x1 - 6]) if (x > -20 && x < W + 20) for (const e of [q.y0 + 6, q.y1 - 6]) item(art2.glow, x, y - e, z, 26, 26, 0, RED, 0.5 + 0.45 * p, 1); } } }
  const RED = rgb('#ff4a34');
  // ---- A tower's head, cut off at our level and tipping over across the street. side: 1 from the left wall, -1 from the right. ----
  function fallen(F) {
    const y = yOf(F.at), T = 84, a = F.angle, sa = sin(a), ca = cos(a), d = F.side, pt = (u, v, w) => { const x = F.x + d * (u * sa - v * ca), z = -u * ca - v * sa + T * sa + F.drop, s = sc(z); return [X(x, s), Y(y + (w - 0.5) * 122, s), s, 0]; };
    const V = [0, 1, 2, 3, 4, 5, 6, 7].map(i => pt(i & 1 ? F.long : 0, i & 2 ? T : 0, i & 4 ? 1 : 0)); if (V.every(p => p[1] < -60) || V.every(p => p[1] > S.H + 60)) return;
    const wall = art.wall[F.look], cut = [0, 0, 1, F.long / DEEP];
    // [corners: top-left, top-right, bottom-right, bottom-left of the wall picture], light
    for (const [q, k, cell, c] of [[[3, 1, 0, 2], 0.62, wall, cut], [[5, 7, 6, 4], 0.9, wall, cut], [[1, 5, 4, 0], 0.55, wall, cut], [[7, 3, 2, 6], 1.08, wall, cut], [[3, 7, 5, 1], 1.1, art.peak[0]], [[0, 4, 6, 2], 0.25, art.peak[0]]]) { const [A, B, C, E] = q.map(i => V[i]), turn1 = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); if (turn1 * d > 0) g.face(cell, A, B, C, E, shade(k), 1, fogCol, c); }
  }
  return Object.assign(S, {
    sc, X, Y, yOf, item, rowY, rowNow, rowAt, wayAt, clearRows: () => rows.clear(), setArt: a => { art2 = a; },
    light() { const u = clamp(S.hour), k = S.gloom; haze = blend(blend(HAZE[0], HAZE[1], u), HAZE[2], k); fogCol = [...haze, 0]; lit = blend(blend([1, 0.92, 0.86], WHITE, u), [0.5, 0.55, 0.68], k); S.lit = lit; return haze; },
    under(t) { S.time = t; if (S.kind === 'base') base(); else if (S.kind === 'sea') sea(S.alt); else city(); if (S.kind !== 'city' || S.veil > 0.02) clouds('under', S.thick ?? 1, S.dark || 0); if (S.kind === 'city' && S.alt < DEEP + 700) beacons(t); for (const F of S.falls) fallen(F); },
    over() { clouds('over', S.thick ?? 1, S.dark || 0); }
  });
}
