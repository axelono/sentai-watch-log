// The hangar's five rooms. js/base/hangar.js draws what they share (floor to ceiling order, the turntable, the crane) and
// calls the stage's own pieces from here: the cave, the assembly line, the glass control room and the launch silo. The steel
// workshop is the plain room in hangar.js. h is the bundle hangar.js makes once a frame: era, R (where the robot stands),
// Z, half, top, full, grow (0 to 1 while an opening plays, else 1) and st, the state.
import { K, clamp, lerp, tau, noise, rgba, light, deep, fade, line, poly, disc, glow, frac, ease } from './engine.js';
import { models, crew, team, stand, blot, crate, pallet, drum, machine, partPicture, panel, planks, girder, tower, catwalk, lampStrip, shaft, monitor, hazard, pipe, rivet, flatFont, plateFont, screenFont } from './props.js';

import { mountains } from './land.js';
import { peaksOf } from './country.js';

const B = Math.PI / 2;
export const count = st => String(st.done).padStart(2, '0');

// ---------- shared shapes ----------
// A face of rough stone from (x, y): a jittered net of facets, each lit by which way it happens to lean.
export function stone(g, x, y, w, h, cell, col, dark, seed = 0, tone = 0) {
  const n = Math.max(2, Math.round(w / cell)), m = Math.max(2, Math.round(h / cell)), at = [];
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) at.push([x + (i + (i && i < n ? (noise(i * 7.1 + j * 3.3 + seed) - 0.5) * 0.9 : 0)) * w / n, y + (j + (j && j < m ? (noise(i * 2.9 + j * 8.7 + seed) - 0.5) * 0.9 : 0)) * h / m, noise(i * 5.3 + j * 9.1 + seed)]);
  const p = (i, j) => at[j * (n + 1) + i];
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const a = p(i, j), b = p(i + 1, j), c = p(i + 1, j + 1), d = p(i, j + 1);
    for (const [q, r, s] of (i + j) % 2 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) {
      const lean = (q[2] * 1.2 - r[2] * 0.5 - s[2] * 0.7) + (noise(i * 3 + j * 11 + seed) - 0.5) * 0.3 + tone, face = lean > 0 ? light(col, Math.min(0.34, lean * 0.42)) : deep(col, Math.min(0.62, -lean * 0.8));
      poly(g, [q, r, s], face, face, 1);
      if (lean > 0.34) line(g, [q, r], 'rgba(255,240,214,.34)', 1.2);
    }
  }
  for (let i = 0; i < w * h / 16000; i++) { let px = x + w * noise(i * 3.7 + seed), py = y + h * noise(i * 5.9 + seed); const pts = [[px, py]]; for (let k = 0; k < 5; k++) { px += (noise(i + k * 3 + seed) - 0.5) * cell; py += cell * 0.36; pts.push([px, py]); } line(g, pts, rgba(dark, 0.75), 1.8); line(g, pts.map(([a, b]) => [a + 1.6, b]), 'rgba(255,235,205,.16)', 1); }
}
const beam = (g, x, y, w, h, seed = 0) => { const flat = w > h; g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x + 3, y + 4, w, h); planks(g, x, y, w, h, 1, '#8a6238', seed, flat); };
function chain(c, x0, y0, x1, y1, r = 3.4, col = '#a7adb3') {
  const l = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(l / (r * 1.9))), a = Math.atan2(y1 - y0, x1 - x0);
  line(c, [[x0, y0], [x1, y1]], 'rgba(0,0,0,.35)', r * 1.6);
  for (let i = 0; i < n; i++) { c.save(); c.translate(lerp(x0, x1, (i + 0.5) / n), lerp(y0, y1, (i + 0.5) / n)); c.rotate(a); c.lineWidth = r * 0.52; c.strokeStyle = i % 2 ? deep(col, 0.35) : light(col, 0.2); c.beginPath(); c.ellipse(0, 0, r * 1.25, i % 2 ? r * 0.28 : r * 0.72, 0, 0, tau); c.stroke(); c.restore(); }
}
function bulb(c, x, y, r, era, a = 1) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y, r * 9, era.lamp, 0.42 * a); glow(c, x, y, r * 3.4, era.lampHot, 0.6 * a); c.restore(); c.fillStyle = '#2a2520'; c.fillRect(x - r * 0.5, y - r * 2, r, r * 1.2); disc(c, x, y, r, era.lampHot); }
// A soft weld at (x, y) on the page: one light that swells and dies over a second, with sparks falling from it.
const SPARKS = 26;
export function weld(c, x, y, hot, t, dir = 0, size = 1) {
  if (hot <= 0.02) return;
  c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y, 46 * size, '#9fd4ff', 0.75 * hot); glow(c, x, y, 14 * size, '#ffffff', 0.9 * hot);
  for (let j = 0; j < SPARKS; j++) { const u = frac(t * (0.8 + 0.5 * noise(j)) + noise(j * 3.3)), vx = (noise(j + 0.7) - 0.5 - dir * 0.25) * 70 * size, px = x + vx * u, py = y - 26 * size * u * noise(j + 5) + 150 * size * u * u; line(c, [[px, py], [px - vx * 0.03, py - 5 - 8 * u]], rgba(j % 3 ? '#ffd27a' : '#ffffff', hot * (1 - u) * 0.95), 1.5); }
  c.restore();
}
export const heat = (t, i) => { const on = frac(t / 11 + i * 0.37); return ease(clamp(on * 8, 0, 1)) * (1 - ease(clamp((on - 0.7) * 8, 0, 1))); };

// ---------- 0: the cave ----------
export const cave = {
  back(c, e, h) {
    const { era, Z, half, top, st, full } = h, mx = half * (full ? 0.32 : 0.5), my = top * (full ? 0.64 : 0.6), mw = half * (full ? 0.42 : 0.62), mh = top * (full ? 0.42 : 0.36);
    e.layer(c, 'back', Z, [-half, 0, half, top], g => {
      stone(g, -half, -top, 2 * half, top, full ? 78 : 62, era.rock, era.rockDeep, 3);
      // the way in: a ragged hole with the first light of the day behind it
      const rim = k => Array.from({ length: 22 }, (_, i) => { const a = i * tau / 22, r = (0.86 + 0.3 * noise(i * 3.1)) * k; return [mx + Math.cos(a) * mw * 0.5 * r, -my + Math.sin(a) * mh * 0.5 * r]; });
      poly(g, rim(1.26), rgba(era.rockDeep, 0.65)); poly(g, rim(1.12), deep(era.rock, 0.42), light(era.rock, 0.24), 3);
      g.save(); g.beginPath(); rim(1).forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.clip();
      g.fillStyle = fade(g, 0, -my - mh / 2, 0, -my + mh * 0.42, era.sky[0], era.sky[1], era.sky[2], era.sky[3], light(era.sky[3], 0.4)); g.fillRect(mx - mw, -my - mh, 2 * mw, 2 * mh);
      if (!era.noon) for (let i = 0; i < 16; i++) disc(g, mx + (noise(i) - 0.5) * mw, -my - mh * 0.5 * noise(i + 9), 1 + noise(i + 3), 'rgba(255,255,255,.75)');
      K.glow(g, mx + mw * 0.12, -my + mh * 0.02, mw * 0.5, era.sun, era.night ? 0.4 : 0.9); disc(g, mx + mw * 0.12, -my + mh * (era.noon ? -0.3 : era.night ? -0.24 : 0.04), mw * (era.night ? 0.05 : 0.065), light(era.sun, 0.5));
      // the same mountains as outside, and the wood in front of them
      g.save(); g.translate(0, -my + mh * 0.3); mountains(g, mx - mw * 0.62, mx + mw * 0.62, mh * 0.42, peaksOf(era), 1, 2);
      for (const [n, k, q] of [[26, 0.13, 0.35], [18, 0.2, 0]]) for (let i = 0; i < n; i++) { const x = mx - mw * 0.6 + (i + noise(i + n)) * mw * 1.2 / n, t = mh * k * (0.7 + 0.6 * noise(i * 3 + n)), y = mh * (0.26 - q * 0.36); poly(g, [[x - t * 0.32, y], [x, y - t], [x + t * 0.32, y]], window.SentaiKeyTurnKit.mix(deep(era.grass, 0.42), era.sky[2], q)); g.fillStyle = window.SentaiKeyTurnKit.mix(deep(era.grass, 0.42), era.sky[2], q); g.fillRect(x - t * 0.4, y - 2, mw * 0.1, mh * 0.3); }
      g.restore();
      g.restore();
      for (let i = 0; i < 9; i++) { const x = mx + (noise(i * 2) - 0.5) * mw * 0.95, l = mh * (0.2 + 0.4 * noise(i + 6)), pts = Array.from({ length: 6 }, (_, k) => [x + 4 * Math.sin(k + i), -my - mh * 0.56 + l * k / 5]); line(g, pts, '#4d6a35', 2.4); for (const [a, b] of pts) disc(g, a + 3, b, 2.8, '#6f9147'); }
      // mine timbers against the rock
      for (const x of full ? [-0.86, -0.3, 0.06, 0.62, 0.92] : [-0.86, -0.1, 0.96]) beam(g, half * x - 11, -top * 0.98, 22, top * 0.98, x * 9);
      beam(g, -half, -top * 0.93, 2 * half, 26, 4);
      g.fillStyle = fade(g, 0, -top, 0, 0, rgba(era.haze, 0.62), rgba(era.haze, 0.08), rgba(era.haze, 0.5)); g.fillRect(-half, -top, 2 * half, top);
    });
    // daylight slanting in through the hole
    const X = e.X(mx, Z), Y = e.Y(my, Z), s = e.s(Z); c.save(); c.globalCompositeOperation = 'lighter';
    poly(c, [[X - mw * 0.4 * s, Y - mh * 0.34 * s], [X + mw * 0.44 * s, Y + mh * 0.1 * s], [X - mw * 0.5 * s, e.Y(0, Z * 0.25)], [X - mw * 1.9 * s, e.Y(0, Z * 0.25)]], fade(c, X, Y - mh * 0.2 * s, X - mw * s, e.Y(0, Z * 0.25), rgba(era.sky[3], 0.46), rgba(era.sky[3], 0.2), rgba(era.sky[3], 0.02)));
    for (let i = 0; i < 16; i++) { const u = frac(e.t * 0.03 + noise(i)), px = X - mw * s * (0.2 + 1.1 * noise(i + 5)) * u, py = lerp(Y, e.Y(0, Z * 0.3), frac(noise(i + 2) + u * 0.4)); disc(c, px, py, 1.1, rgba('#fff0cf', 0.5 * Math.sin(u * Math.PI))); }
    c.restore();
  },
  side(g, w, h, era, s) { stone(g, 0, 0, w, h, 74, era.rock, era.rockDeep, s * 4 + 9, -0.08); for (let i = 0; i < 3; i++) beam(g, w * (0.12 + i * 0.32), 0, 34, h, i + s); beam(g, 0, h * 0.06, w, 30, 3); g.fillStyle = fade(g, 0, 0, w, 0, 'rgba(0,0,0,.5)', rgba(era.haze, 0.3)); g.fillRect(0, 0, w, h); },
  ceiling(g, w, h, era) { stone(g, 0, 0, w, h, 58, deep(era.rock, 0.3), era.rockDeep, 21, -0.16); for (let i = 0; i < 4; i++) beam(g, 0, h * (0.1 + i * 0.25), w, 22, i); for (let i = 0; i < 4; i++) K.glow(g, w * (0.14 + 0.24 * i), h * 0.6, 120, era.lamp, 0.4); g.fillStyle = fade(g, 0, 0, 0, h, 'rgba(0,0,0,.35)', 'rgba(0,0,0,.05)'); g.fillRect(0, 0, w, h); },
  floor(g, w, h, era, rx) {
    g.fillStyle = fade(g, 0, 0, 0, h, light(era.floor, 0.1), era.floor, deep(era.floor, 0.2)); g.fillRect(0, 0, w, h);
    for (let i = 0; i < 190; i++) { const x = w * noise(i * 1.7), y = h * noise(i * 2.3), r = 8 + 46 * noise(i); g.save(); g.translate(x, y); g.scale(1, 0.5); K.glow(g, 0, 0, r, i % 2 ? '#000000' : '#d9a86a', 0.1); g.restore(); }
    for (let i = 0; i < 420; i++) { const x = w * noise(i * 3.1), y = h * noise(i * 5.7), r = 1 + 5 * noise(i) ** 3; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y, r * 2, r); disc(g, x, y, r, light(era.rock, 0.1 + 0.3 * noise(i + 4))); }
    for (const y of [0.37, 0.43]) line(g, Array.from({ length: 12 }, (_, i) => [i * w / 11, h * (y + 0.02 * Math.sin(i * 1.3))]), 'rgba(20,10,4,.36)', 11);
    // a walkway of boards from the dark to the robot, and a puddle under the drip
    const X = w * (0.5 + rx / 2); for (let i = 0; i < 9; i++) { const y = h * (0.3 + i * 0.078); planks(g, X - w * 0.085, y, w * 0.17, h * 0.066, 1, '#87613a', i * 3, true); }
    g.save(); g.translate(w * 0.2, h * 0.7); g.scale(1, 0.42); g.beginPath(); g.ellipse(0, 0, w * 0.075, w * 0.075, 0, 0, tau); g.fillStyle = fade(g, 0, -60, 0, 60, light(era.sky[2], 0.1), '#3a2c34'); g.fill(); g.strokeStyle = 'rgba(255,236,206,.5)'; g.lineWidth = 2; g.stroke(); g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; g.translate(X, h * 0.86); g.scale(1, 0.6); K.glow(g, 0, 0, w * 0.26, era.lamp, 0.55); g.restore();
  },
  // stalactites, bulbs on a wire, the heap of found parts, barrels and crates
  mid(c, e, h) {
    const { era, Z, half, top, full, st, L } = h;
    for (const [z, seed, a] of [[Z * 0.72, 3, 0.35], [Z * 0.38, 8, 0.12]]) e.layer(c, 'tite' + seed, z, [-half * 1.1, top * 0.7, half * 1.1, top + 90], g => { for (let i = 0; i < 17; i++) { const x = -half + 2 * half * (i + noise(i + seed) * 0.7) / 17, w = 16 + 30 * noise(i * 3 + seed), l = top * (0.05 + 0.15 * noise(i * 7 + seed) ** 2) + 60, y = -top - 60; poly(g, [[x - w, y], [x + w * 0.15, y + l], [x + w, y]], deep(era.rock, a)); poly(g, [[x - w, y], [x + w * 0.15, y + l], [x - w * 0.1, y]], light(era.rock, 0.16 - a * 0.4)); poly(g, [[x + w * 0.4, y], [x + w * 0.15, y + l], [x + w, y]], deep(era.rock, a + 0.3)); } });
    const wz = Z * 0.46, wy = x => top * 0.86 - 34 * (1 - (2 * frac((x / half + 1) * 1.5) - 1) ** 2), pts = []; for (let i = 0; i <= 36; i++) { const x = -half + i * half / 18; pts.push(e.at(x, wy(x), wz)); } line(c, pts, '#15110e', 1.8);
    for (let i = 0; i < 9; i++) { const x = -half * 0.9 + i * half * 0.225, q = e.at(x, wy(x) - 9, wz), sway = e.still ? 0 : 1.4 * Math.sin(e.t * 0.9 + i * 1.7); bulb(c, q[0] + sway, q[1], (full ? 4.4 : 3.2), era, 0.9 + 0.1 * Math.sin(e.t * 0.7 + i)); }
    // found parts leaning on the rock, waiting their turn
    const z = full ? 480 : 330, x0 = -half * (full ? 0.6 : 0.6);
    blot(c, e, x0, 0, z, 90, 0.5);
    [[0, 0, 88], [-62, 8, 62], [50, 6, 58], [-20, 34, 48]].forEach(([dx, dz, size], i) => { const p = st.next + 1 + i <= st.parts ? partPicture(st.next + 1 + i) : null; if (!p) return; const k = Math.min(size / p.w, size / p.h) * 1.15; e.cut(c, p.pic, x0 + dx, 2, z - dz, p.h * k, { w: p.w * k }); });
    for (const [x, zz, m, turn, w, hh] of full ? [[-0.36, 520, 'd', 0, 40, 46], [-0.3, 480, 'e', 0.4, 40, 46], [0.16, 560, 0, 0.3, 74, 52], [0.23, 540, 1, -0.2, 74, 52], [0.52, 430, 'd', 0, 40, 46]] : [[0.52, 420, 1, 0.3, 70, 50], [0.72, 360, 'e', 0, 40, 46], [0.86, 380, 'd', 0, 40, 46]]) machine(c, e, 'cave' + x, m === 'd' ? drum('#8a4a32') : m === 'e' ? drum('#5f7052') : crate(era, 44, 36, 36, 1), x * half, 0, zz, { turn, L, w, h: hh });
    // a lantern on the crate
    const lx = (full ? 0.16 : 0.52) * half, lz = full ? 555 : 415, q = e.at(lx, full ? 44 : 44, lz); bulb(c, q[0], q[1], full ? 4 : 3.4, era, 0.95 + 0.05 * Math.sin(e.t * 2.1));
  },
  // the timber frame the robot hangs from, its chains, and the hand hoist with the next part
  frame(c, e, h) {
    const { era, R, st, full, half } = h, z = 46, w = R.h * 0.052, X = R.h * (full ? 0.46 : 0.365), Y = R.y + R.h * 1.05;
    e.layer(c, 'aframe', z, [R.x - X - 60, 0, R.x + X + 60, Y + 40], g => {
      for (const s of [-1, 1]) { poly(g, [[R.x + s * (X + 34) - w / 2, 0], [R.x + s * (X + 34) + w / 2, 0], [R.x + s * X + w / 2, -Y], [R.x + s * X - w / 2, -Y]], '#5a3c1f'); beam(g, R.x + s * X - w / 2, -Y, w, Y, s + 3); line(g, [[R.x + s * X, -Y * 0.62], [R.x + s * (X - R.h * 0.13), -Y + w]], '#6d4a28', w * 0.7); for (const q of [0.02, 0.4, 0.8]) { g.fillStyle = '#3d3c3a'; g.fillRect(R.x + s * X - w * 0.62, -Y * (1 - q), w * 1.24, w * 0.4); for (const k of [-0.34, 0.34]) disc(g, R.x + s * X + w * k, -Y * (1 - q) + w * 0.2, w * 0.1, '#b9b2a4'); } }
      beam(g, R.x - X - 30, -Y - w * 0.6, 2 * X + 60, w * 1.2, 8);
      for (const x of [-0.13, 0.13]) { g.fillStyle = '#35332f'; g.fillRect(R.x + R.h * x - w * 0.4, -Y - w * 0.8, w * 0.8, w * 1.7); }
    });
    // chains to whatever of it there is to hold: the cradle at first, then its spine and hips
    const P = (x, y) => e.at(R.x + R.h * x, y, z - 6), r = full ? 4.2 : 3, u = X / R.h, bare = st.done < 2;
    for (const s of [-1, 1]) { chain(c, ...P(s * 0.13, Y - w * 0.7), ...P(s * (st.done ? 0.02 : 0.1), R.y + R.h * (st.done ? 0.9 : 0.79)), r); chain(c, ...P(s * u, Y * 0.72), ...P(s * 0.1, R.y + R.h * (bare ? 0.6 : 0.49)), r); }
    // the sign that counts the parts, hung from the frame
    { const w = full ? 128 : 88, sh = w * 0.6, x = R.x - X * 0.6, y = Y - w * 0.3;
      e.layer(c, 'sign' + st.done, z - 12, [x - w / 2 - 6, y - sh - 8, x + w / 2 + 6, Y + 30], g => { for (const q of [-0.38, 0.38]) chain(g, x + w * q, -Y, x + w * q, -y, 3); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x - w / 2 + 4, -y + 5, w, sh); planks(g, x - w / 2, -y, w, sh, 3, '#a87b46', 12, true); g.textAlign = 'center'; g.fillStyle = '#fff1d2'; g.font = plateFont(sh * 0.68); g.fillText(count(st), x, -y + sh * 0.61); g.font = flatFont(sh * 0.23); g.fillText('OF ' + st.parts + ' PARTS', x, -y + sh * 0.89); }, { crisp: 1.4 }); }
    // the hoist: the part on the bench, turning slowly on its hook
    const p = st.next <= st.parts ? partPicture(st.next) : null, hx = full ? R.x + R.h * 0.86 : half * 0.62, hz = full ? 150 : 200, top = h.top * 0.98, hy = h.top * (full ? 0.66 : 0.6), a = e.still ? 0 : 0.05 * Math.sin(e.t * 0.9), [ax, ay] = e.at(hx, top, hz), [bx, by] = e.at(hx, hy, hz), s = e.s(hz);
    c.save(); c.translate(ax, ay); c.rotate(a); chain(c, -5 * s, 0, -5 * s, by - ay, 3 * s); chain(c, 5 * s, 0, 5 * s, by - ay, 3 * s); c.fillStyle = fade(c, -13 * s, 0, 13 * s, 0, '#e07a3a', '#a2492b', '#5a2413'); c.fillRect(-13 * s, by - ay - 4 * s, 26 * s, 18 * s); line(c, [[0, by - ay + 14 * s], [0, by - ay + 26 * s]], '#c9c4b8', 3 * s);
    if (p) { const k = Math.min(88 / p.w, 74 / p.h, 2.2) * s; for (const q of [-1, 1]) line(c, [[0, by - ay + 24 * s], [q * p.w * k * 0.4, by - ay + 44 * s]], '#1a1d22', 1.8 * s); c.drawImage(p.pic, -p.w * k / 2, by - ay + 40 * s, p.w * k, p.h * k); }
    c.restore();
  },
  // under its feet: a low stand of sleepers it doesn't quite reach
  stand(c, e, h) {
    const { R, era } = h, w = R.h * 0.62, t = R.y * 0.62;
    blot(c, e, R.x, 0, 0, w * 0.62, 0.6, 0.3);
    e.layer(c, 'sleepers', -6, [R.x - w / 2 - 12, -8, R.x + w / 2 + 12, R.y], g => { const x = R.x - w / 2; for (let i = 0; i < 6; i++) { const q = x + (i + 0.12) * w / 6; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(q, -t * 0.55, w * 0.13, t * 0.6); planks(g, q, -t * 0.52, w * 0.12, t * 0.55, 1, '#70502d', i * 5, true); disc(g, q + w * 0.06, -t * 0.24, t * 0.15, '#5a3c1f'); disc(g, q + w * 0.06, -t * 0.24, t * 0.08, '#8a6238'); } planks(g, x - 6, -t, w + 12, t * 0.5, 1, '#94693c', 31, true); g.fillStyle = 'rgba(255,226,170,.4)'; g.fillRect(x - 6, -t, w + 12, 2); });
    const q = e.at(R.x, t, -6); c.save(); c.translate(q[0], q[1]); c.scale(1, 0.12); glow(c, 0, 0, R.h * 0.22, '#000000', 0.6); c.restore();
  },
};

// ---------- a robot arm ----------
// One link of an arm from the origin up its own axis, w0 wide at the joint and w1 at the end.
function link(c, len, w0, w1, col, stripe) {
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.moveTo(-w0 * 0.5 + 3, 0); c.lineTo(-w1 * 0.5 + 3, -len); c.lineTo(w1 * 0.5 + 4, -len); c.lineTo(w0 * 0.5 + 4, 0); c.fill();
  const f = c.createLinearGradient(-w0 / 2, 0, w0 / 2, 0); [[0, deep(col, 0.35)], [0.2, light(col, 0.34)], [0.45, col], [1, deep(col, 0.5)]].forEach(q => f.addColorStop(...q));
  poly(c, [[-w0 / 2, 0], [-w1 / 2, -len], [w1 / 2, -len], [w0 / 2, 0]], f, 'rgba(10,12,16,.75)', 1.4);
  poly(c, [[-w0 * 0.2, -len * 0.2], [-w1 * 0.2, -len * 0.82], [w1 * 0.24, -len * 0.82], [w0 * 0.24, -len * 0.2]], 'rgba(0,0,0,.26)'); line(c, [[-w0 * 0.2, -len * 0.2], [-w1 * 0.2, -len * 0.82]], 'rgba(255,255,255,.3)', 1);
  if (stripe) for (let i = 0; i < 3; i++) poly(c, [[-w0 * 0.5, -len * (0.06 + i * 0.045)], [w0 * 0.5, -len * (0.1 + i * 0.045)], [w0 * 0.5, -len * (0.125 + i * 0.045)], [-w0 * 0.5, -len * (0.085 + i * 0.045)]], '#1b1a18');
}
const joint = (c, r, col) => { disc(c, 1.5, 2, r, 'rgba(0,0,0,.4)'); disc(c, 0, 0, r, fade(c, -r, -r, r, r, light(col, 0.4), col, deep(col, 0.5)), 'rgba(10,12,16,.75)', 1.4); disc(c, 0, 0, r * 0.62, '#2a2f36'); disc(c, 0, 0, r * 0.4, fade(c, -r, -r, r, r, '#e6ebf0', '#7d8792')); for (let i = 0; i < 6; i++) disc(c, Math.cos(i * tau / 6) * r * 0.8, Math.sin(i * tau / 6) * r * 0.8, r * 0.07, '#14171b'); };
// The arm standing at (x, y) on the page, k its size, s the side it reaches to (1 right), a its three angles. Returns the
// tip on the page. tool: 'torch', 'claw' or 'scan'.
export function robotArm(c, x, y, k, s, [a0, a1, a2], col, { tool = 'torch', hold, dark = '#3a424c' } = {}) {
  const l0 = 118, l1 = 104, l2 = 44;
  c.save(); c.translate(x, y); c.scale(k * s, k);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(4, 3, 46, 9, 0, 0, tau); c.fill();
  c.fillStyle = fade(c, -36, 0, 36, 0, light(dark, 0.3), dark, deep(dark, 0.5)); c.fillRect(-36, -18, 72, 20); hazard(c, -36, -6, 72, 7);
  poly(c, [[-27, -18], [-20, -46], [20, -46], [27, -18]], fade(c, -27, 0, 27, 0, light(col, 0.3), col, deep(col, 0.45)), 'rgba(10,12,16,.75)', 1.4);
  c.translate(0, -50); c.rotate(a0); link(c, l0, 34, 25, col, true);
  line(c, [[-14, -8], [-22, -l0 * 0.5], [-10, -l0 + 4]], '#14171b', 4); joint(c, 21, col);
  c.translate(0, -l0); c.rotate(a1); link(c, l1, 25, 17, col); line(c, [[-10, -6], [-17, -l1 * 0.5], [-7, -l1 + 4]], '#14171b', 3.4); joint(c, 16, col);
  c.translate(0, -l1); c.rotate(a2); link(c, l2, 15, 12, dark); joint(c, 11, col);
  if (tool === 'torch') { poly(c, [[-5, -l2], [-2, -l2 - 20], [2, -l2 - 20], [5, -l2]], '#c8a45a', '#14171b', 1); }
  else if (tool === 'scan') { c.fillStyle = '#e8eef4'; c.fillRect(-17, -l2 - 12, 34, 14); c.fillStyle = '#7ff0ff'; c.fillRect(-13, -l2 - 14, 26, 4); }
  else for (const q of [-1, 1]) { c.save(); c.translate(q * 8, -l2); c.rotate(q * 0.22); c.fillStyle = fade(c, -4, 0, 4, 0, '#dfe5ea', '#7b858f'); c.fillRect(-3.4, -22, 6.8, 24); c.restore(); }
  if (hold) { const q = Math.min(74 / hold.w, 62 / hold.h); c.save(); c.translate(0, -l2 - 18); c.rotate(-(a0 + a1 + a2)); c.scale(s, 1); c.drawImage(hold.pic, -hold.w * q / 2, -6, hold.w * q, hold.h * q); c.restore(); }
  c.restore();
  const p = [[l0, a0], [l1, a0 + a1], [l2 + (tool === 'torch' ? 20 : 12), a0 + a1 + a2]].reduce(([px, py], [l, a]) => [px + Math.sin(a) * l, py - Math.cos(a) * l], [0, -50]);
  return [x + p[0] * k * s, y + p[1] * k];
}
// The arms at work beside the robot. grow folds them out of the floor while an opening plays.
export function arms(c, e, h, col) {
  const { R, full, st, grow } = h, up = u => ease(clamp((grow - u) * 2.2, 0, 1)), z = 70, k = R.h / (full ? 420 : 400);
  const jobs = full ? [[-1, 0.62, 'torch', 0], [1, 0.62, 'claw', 1], [1, 0.95, 'torch', 2]] : [[-1, 0.49, 'torch', 0], [1, 0.5, 'claw', 1]];
  for (const [s, dx, tool, i] of jobs) {
    const u = up(i * 0.15), t = e.t * 0.34 + i * 2.1, wob = q => e.still ? 0 : Math.sin(t * q + i), hot = tool === 'torch' && !e.still ? heat(e.t, i * 0.9) : 0;
    const work = [-0.34 + 0.08 * wob(1), 1.18 + 0.16 * wob(0.8), 0.52 + 0.2 * wob(1.3)], lift = [-0.52 + 0.1 * wob(0.9), 1.3 + 0.14 * wob(0.7), 1.2 + 0.12 * wob(1.1)], fold = [-0.9, 2.5, 0.8], a = (tool === 'claw' ? lift : work).map((q, n) => lerp(fold[n], q, u)), scale = k * (i === 2 ? 0.8 : 1) * e.s(z);
    const Y = e.Y(-190 * k * (1 - u), z), X = e.X(R.x + s * R.h * dx, z), floorY = e.Y(0, z);
    c.save(); if (u < 1) { c.beginPath(); c.rect(X - 400, floorY - 1200, 800, 1204); c.clip(); }
    const p = robotArm(c, X, Y, scale, -s, a, col, { tool, hold: tool === 'claw' && st.next <= st.parts ? partPicture(st.next) : null }); c.restore();
    if (hot) weld(c, p[0], p[1], hot * u, e.t, s, full ? 1 : 0.8);
  }
}

// ---------- 2: the assembly line ----------
export const assembly = {
  back(c, e, h) {
    const { era, Z, half, top, st, full } = h, dw = Math.min(half * 1.3, top * 1.7), dh = top * 0.7;
    e.layer(c, 'back' + st.done, Z, [-half, 0, half, top], g => {
      const pw = 128, ph = top / 4; for (let x = -half, i = 0; x < half; x += pw, i++) for (let j = 0; j < 4; j++) panel(g, era, x, -top + j * ph, pw, ph, i * 7 + j * 13);
      // a wide bay through to the next hall, where more of the line runs off into the light
      g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(-dw / 2 - 30, -dh - 28, dw + 60, dh + 28); hazard(g, -dw / 2 - 22, -dh - 20, dw + 44, 20, era.floorLine);
      g.save(); g.beginPath(); g.rect(-dw / 2, -dh, dw, dh); g.clip(); g.fillStyle = fade(g, 0, -dh, 0, 0, '#86bfe2', '#d6f0fb', '#7fa9c4', '#466177'); g.fillRect(-dw / 2, -dh, dw, dh);
      const vy = -dh * 0.46, at = (x, y, d) => [x * d, vy + (y - vy) * d];
      for (let i = 0; i < 9; i++) { const d = 0.16 + 0.84 * (i / 8) ** 1.7; const a = at(-dw / 2, -dh, d), b = at(dw / 2, -dh, d); g.fillStyle = rgba('#24405a', 0.25 + 0.6 * d); g.fillRect(a[0], a[1], b[0] - a[0], 13 * d); for (const x of [-0.46, 0.46]) { const q = at(dw * x, -dh, d), r = at(dw * x, 0, d); g.fillRect(q[0] - 9 * d, q[1], 18 * d, r[1] - q[1]); } for (const x of [-0.24, 0.24]) { const q = at(dw * x, -dh * 0.94, d); g.fillStyle = '#ffffff'; g.fillRect(q[0] - 46 * d, q[1], 92 * d, 9 * d); K.glow(g, q[0], q[1] + 6 * d, 90 * d, '#e8f8ff', 0.6); } }
      for (const [x, d, s] of [[-0.3, 0.42, 1], [0.32, 0.36, -1], [-0.36, 0.8, 1], [0.38, 0.74, -1]]) { const q = at(dw * x, 0, d); g.save(); g.globalAlpha = 0.5 + 0.5 * d; robotArm(g, q[0], q[1], d * dh / 330, s, [-0.3, 1.1, 0.7], light(era.floorLine, 0.2 * (1 - d)), { tool: 'claw' }); g.restore(); }
      for (const s of [-1, 1]) poly(g, [at(s * dw * 0.1, 0, 0.16), at(s * dw * 0.2, 0, 0.16), at(s * dw * 0.24, 0, 1), at(s * dw * 0.08, 0, 1)], rgba('#22303e', 0.75));
      g.restore();
      for (const s of [-1, 1]) { g.save(); g.translate(s * (dw / 2 + 11), 0); g.rotate(-B); hazard(g, 0, -11, dh, 22, era.floorLine); g.restore(); }
      // offices over the bay
      const gy = -top * 0.95, gh = top * 0.13; g.fillStyle = deep(era.steel, 0.45); g.fillRect(-half, gy - 6, 2 * half, gh + 12);
      for (let x = -half + 10, i = 0; x < half; x += 86, i++) { const on = noise(i * 3.3) > 0.2; g.fillStyle = on ? fade(g, 0, gy, 0, gy + gh, '#ffffff', era.lampHot, era.lamp) : '#16202c'; g.fillRect(x, gy, 76, gh); if (on) { g.fillStyle = 'rgba(16,28,42,.75)'; const px = x + 16 + 40 * noise(i); disc(g, px, gy + gh * 0.44, gh * 0.12, 'rgba(16,28,42,.75)'); g.fillRect(px - gh * 0.17, gy + gh * 0.56, gh * 0.34, gh * 0.44); } }
      g.fillStyle = fade(g, 0, -top, 0, 0, rgba(era.haze, 0.4), rgba(era.haze, 0.05), rgba(era.haze, 0.3)); g.fillRect(-half, -top, 2 * half, top);
    });
    // the count, on a big board of lamps hung before the bay (phones read it off the gate on the belt)
    if (!full) return;
    const w = 200, x = 0, y = top * 0.68, z = Z * 0.8;
    e.layer(c, 'board' + st.done, z, [x - w / 2 - 8, y - w * 0.5, x + w / 2 + 8, top], g => { for (const s of [-0.36, 0.36]) pipe(g, [[x + w * s, -top], [x + w * s, -y]], 3, era.steel); g.fillStyle = light(era.steel, 0.1); g.fillRect(x - w / 2 - 6, -y - 6, w + 12, w * 0.46 + 12); g.fillStyle = '#0b1119'; g.fillRect(x - w / 2, -y, w, w * 0.46); g.textAlign = 'center'; g.font = screenFont(w * 0.34); g.shadowColor = '#ffb02e'; g.shadowBlur = 14; g.fillStyle = '#ffc24a'; g.fillText(count(st) + '/' + st.parts, x, -y + w * 0.285); g.font = flatFont(w * 0.08); g.fillText('PARTS INSTALLED', x, -y + w * 0.4); g.shadowBlur = 0; });
  },
  // the belt that carries the parts to come
  belt(c, e, h) {
    const { half, era, full, st, L, grow } = h, z = full ? 380 : 310, y = 40, gap = full ? 170 : 128, n = Math.ceil(2 * half / gap) + 1, run = e.t * 24 + 700 * (1 - ease(grow));
    e.layer(c, 'beltback', z + 20, [-half, 0, half, y + 6], g => { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-half, -4, 2 * half, 6); for (let x = -half + 30; x < half; x += 118) { g.fillStyle = fade(g, x - 7, 0, x + 7, 0, light(era.steel, 0.3), era.steel, deep(era.steel, 0.5)); g.fillRect(x - 7, -y + 4, 14, y - 4); } });
    e.layer(c, 'belt', z, [-half, y - 24, half, y + 4], g => { g.fillStyle = '#15191f'; g.fillRect(-half, -y, 2 * half, 20); g.fillStyle = fade(g, 0, -y - 2, 0, -y + 4, '#5a6673', '#20262e'); g.fillRect(-half, -y - 2, 2 * half, 6); hazard(g, -half, -y + 14, 2 * half, 8, era.floorLine); });
    for (let i = 0, m = 34; i < 2 * half / m; i++) { const q = e.at(-half + frac((i * m + run) / (2 * half)) * 2 * half, y - 8, z), s = e.s(z); disc(c, q[0], q[1], 5 * s, '#7d8996'); disc(c, q[0], q[1], 2 * s, '#1b2027'); }
    for (let i = 0; i < n; i++) {
      const u = i * gap + run, x = -half - 60 + frac(u / (n * gap)) * n * gap, k = (i * 5 + 2) % 7, p = st.next + 1 + k <= st.parts ? partPicture(st.next + 1 + k) : null;
      if (p && i % 3 !== 2) { const q = Math.min(84 / p.w, 66 / p.h); e.cut(c, p.pic, x, y + 3, z - 4, p.h * q, { w: p.w * q }); } else machine(c, e, 'beltbox' + i % 2, crate(era, 40, 32, 34, i % 2 ? 0 : 2), x, y + 2, z - 4, { L, w: 70, h: 50, shadow: 0 });
    }
    // the gate the parts are read through
    const gx = full ? -half * 0.32 : half * 0.58; e.layer(c, 'gate' + st.done, z - 12, [gx - 60, 0, gx + 60, 150], g => { for (const s of [-1, 1]) { g.fillStyle = fade(g, gx + s * 48 - 8, 0, gx + s * 48 + 8, 0, '#ffffff', '#dfe7ee', '#8996a4'); g.fillRect(gx + s * 48 - 8, -140, 16, 140); } g.fillStyle = fade(g, 0, -148, 0, -116, '#ffffff', '#c8d3dd', '#8794a2'); g.fillRect(gx - 58, -148, 116, 32); g.fillStyle = '#0b1119'; g.fillRect(gx - 46, -143, 92, 23); g.textAlign = 'center'; g.font = screenFont(23); g.fillStyle = '#ffc24a'; g.shadowColor = '#ffb02e'; g.shadowBlur = 8; g.fillText(count(st) + '/' + st.parts, gx, -124); g.shadowBlur = 0; }, { crisp: 1.4 });
    const q = e.at(gx, 114, z - 12), s = e.s(z - 12), a = 0.3 + 0.12 * Math.sin(e.t * 1.1); c.save(); c.globalCompositeOperation = 'lighter'; poly(c, [[q[0] - 34 * s, q[1]], [q[0] + 34 * s, q[1]], [q[0] + 46 * s, q[1] + 76 * s], [q[0] - 46 * s, q[1] + 76 * s]], fade(c, 0, q[1], 0, q[1] + 76 * s, rgba(era.screen, a), rgba(era.screen, 0.05))); c.restore();
  },
};

// ---------- 3: the glass control room ----------
// The finished robot as a blueprint, the parts already on it drawn bright.
function blueprint(e, st, col) {
  return e.keep('blue' + st.done, () => {
    const M = models(), w = 300, h = 420, pic = document.createElement('canvas'); pic.width = w; pic.height = h;
    const all = M.drawing(SentaiRobot.render(st.parts, { cradle: false }), w, h), on = M.drawing(SentaiRobot.render(Array.from({ length: st.done }, (_, i) => i + 1), { cradle: false }), w, h);
    const tint = (src, a) => { const q = document.createElement('canvas'); q.width = w; q.height = h; const g = q.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = rgba(col, a); g.fillRect(0, 0, w, h); return q; };
    Promise.all([all.ready, on.ready]).then(() => { const g = pic.getContext('2d'); g.globalAlpha = 0.34; g.drawImage(tint(all, 0.92), 0, 0); g.globalAlpha = 1; g.drawImage(tint(on, 0.5), 0, 0); e.f.dirty = true; });
    return pic;
  });
}
export const control = {
  back(c, e, h) {
    const { era, Z, half, top, st, full } = h, y0 = top * 0.42, y1 = top * 0.95, zz = Z * 0.98;
    // behind the glass: the wall of screens
    e.layer(c, 'back' + st.done, Z, [-half, 0, half, top], g => {
      const pw = 140, ph = top / 4; for (let x = -half, i = 0; x < half; x += pw, i++) for (let j = 0; j < 4; j++) panel(g, era, x, -top + j * ph, pw, ph, i * 7 + j * 13, -0.1);
      g.fillStyle = fade(g, 0, -y1, 0, -y0, '#0a1230', '#16245a', '#22387e'); g.fillRect(-half, -y1, 2 * half, y1 - y0);
      for (let i = 0; i < 5; i++) K.glow(g, -half + (i + 0.5) * half * 0.4, -y0, half * 0.34, era.lamp, 0.34);
      // small screens along the top and between the two big ones
      const m = full ? 12 : 7; for (let i = 0; i < m; i++) monitor(g, -half + (i + 0.12) * 2 * half / m, -y1 + 12, 2 * half / m * 0.76, (y1 - y0) * 0.15, i % 4 === 2 ? '#ffb45a' : era.screen, i % 4, i * 3);
      // racks of machines under the gallery, each with its lamps
      for (let x = -half + 6, i = 0; x < half; x += 62, i++) { g.fillStyle = fade(g, x, 0, x + 56, 0, '#1c2852', '#111a3c', '#0a1028'); g.fillRect(x, -y0 + 26, 56, y0 - 26); for (let y = -y0 + 40, j = 0; y < -20; y += 15, j++) { g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x + 5, y, 46, 9); for (let k = 0; k < 4; k++) if (noise(i * 7 + j * 3 + k) > 0.35) disc(g, x + 12 + k * 6, y + 4.5, 1.7, ['#74f1ff', '#7be79a', '#ffb45a', '#74f1ff'][k]); } }
    });
    // the two big screens: the robot's blueprint, and the count
    const sw = full ? 230 : 158, sh = (y1 - y0) * 0.62, sy = y0 + (y1 - y0) * 0.16, glowA = clamp((h.grow - 0.4) * 2.4, 0, 1);
    for (const s of [-1, 1]) {
      const x = s < 0 ? (full ? half * 0.02 : -half * 0.6) : half * (full ? 0.66 : 0.6);
      e.layer(c, 'screen' + s + st.done, zz, [x - sw / 2 - 8, sy - 8, x + sw / 2 + 8, sy + sh + 8], g => {
        g.fillStyle = light(era.steel, 0.1); g.fillRect(x - sw / 2 - 6, -sy - sh - 6, sw + 12, sh + 12); g.fillStyle = fade(g, 0, -sy - sh, 0, -sy, '#06203a', '#0a3a5a', '#072642'); g.fillRect(x - sw / 2, -sy - sh, sw, sh);
        for (let i = 1; i < 12; i++) line(g, [[x - sw / 2 + i * sw / 12, -sy - sh], [x - sw / 2 + i * sw / 12, -sy]], 'rgba(116,241,255,.13)', 1); for (let i = 1; i < 9; i++) line(g, [[x - sw / 2, -sy - i * sh / 9], [x + sw / 2, -sy - i * sh / 9]], 'rgba(116,241,255,.13)', 1);
        if (s > 0) { g.textAlign = 'center'; g.fillStyle = '#dffaff'; g.shadowColor = era.screen; g.shadowBlur = 16; g.font = plateFont(sh * (full ? 0.5 : 0.32)); g.fillText(count(st), x + (full ? 0 : sw * 0.12), -sy - sh * (full ? 0.4 : 0.3)); g.font = flatFont(Math.min(sh * 0.12, sw * 0.13)); g.fillText('OF ' + st.parts + ' PARTS', x + (full ? 0 : sw * 0.1), -sy - sh * (full ? 0.22 : 0.17)); g.shadowBlur = 0; g.fillStyle = rgba(era.screen, 0.25); g.fillRect(x - sw * 0.42, -sy - sh * 0.13, sw * 0.84, sh * 0.05); g.fillStyle = era.screen; g.fillRect(x - sw * 0.42, -sy - sh * 0.13, sw * 0.84 * st.done / st.parts, sh * 0.05); }
      }, { alpha: 0.25 + 0.75 * glowA });
      const [X, Y] = e.at(x, sy + sh / 2, zz), k = e.s(zz); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, X, Y, sw * 0.8 * k, era.screen, 0.26 * glowA); c.restore();
      if (s < 0) { const q = blueprint(e, st, era.screen), hh = sh * 0.94 * k; c.save(); c.globalAlpha *= glowA; c.drawImage(q, X - hh * 300 / 420 / 2, Y - hh / 2, hh * 300 / 420, hh); const sc = frac(e.t * 0.09); c.fillStyle = rgba('#dffaff', 0.5); c.fillRect(X - sw * 0.46 * k, Y - hh / 2 + hh * sc, sw * 0.92 * k, 1.6); c.restore(); }
    }
    // the shift at its desks, backs to us
    const n = full ? 9 : 6, tall = 74; for (let i = 0; i < n; i++) { const x = -half * 0.9 + i * half * 1.8 / (n - 1), q = Math.floor(e.t / 0.9 + i * 0.6) % 5; stand(c, e, crew(era, i, q === 4 ? 'standb' : 'type' + q % 2 + 'b'), x, y0 + 4, Z * 0.92, tall, { shade: 0, flip: i % 2 > 0 }); }
    // the glass itself, its frames, and the ledge
    e.layer(c, 'glass', Z * 0.88, [-half, y0 - 34, half, y1 + 20], g => {
      g.fillStyle = fade(g, -half, -y1, half, -y0, 'rgba(200,224,255,.2)', 'rgba(160,200,255,.05)', 'rgba(200,224,255,.16)'); g.fillRect(-half, -y1, 2 * half, y1 - y0);
      const w = full ? 172 : 124; for (let x = -half + 10; x < half; x += w) { poly(g, [[x + 16, -y1], [x + 50, -y1], [x + 10, -y0], [x - 24, -y0]], 'rgba(255,255,255,.07)'); g.fillStyle = fade(g, x - 3, 0, x + 3, 0, '#e6efff', era.steel, deep(era.steel, 0.5)); g.fillRect(x - 3, -y1, 6, y1 - y0); }
      for (const y of [-y1 - 8, -y0]) { g.fillStyle = fade(g, 0, y, 0, y + 14, light(era.steel, 0.4), era.steel, deep(era.steel, 0.5)); g.fillRect(-half, y, 2 * half, y === -y0 ? 26 : 12); }
      g.fillStyle = era.accent; g.fillRect(-half, -y0 + 18, 2 * half, 4); K.glow(g, 0, -y0 + 20, half * 0.6, era.accent, 0.3);
    });
  },
  floor(g, w, h, era, rx) {
    g.fillStyle = fade(g, 0, 0, 0, h, light(era.floor, 0.2), era.floor, deep(era.floor, 0.45)); g.fillRect(0, 0, w, h);
    const X = w * (0.5 + rx / 2); for (let i = 0; i <= 20; i++) line(g, [[i * w / 20, 0], [i * w / 20, h]], rgba(era.accent, 0.16), 1.6); for (let i = 0; i <= 10; i++) line(g, [[0, i * h / 10], [w, i * h / 10]], rgba(era.accent, 0.16), 1.6);
    for (let i = 0; i < 8; i++) { const x = (i + 0.5) * w / 8; g.fillStyle = fade(g, 0, 0, 0, h * 0.6, rgba(era.lamp, 0.3), rgba(era.lamp, 0)); g.fillRect(x - w * 0.028, 0, w * 0.056, h * 0.6); }
    for (const [r, a, l] of [[0.19, 0.95, 7], [0.24, 0.5, 3], [0.3, 0.3, 2]]) { g.strokeStyle = rgba(era.floorLine, a); g.lineWidth = l; g.beginPath(); g.ellipse(X, h * 0.93, w * r, h * r * 1.55, 0, 0, tau); g.stroke(); }
    g.save(); g.globalCompositeOperation = 'lighter'; g.translate(X, h * 0.9); g.scale(1, 0.7); K.glow(g, 0, 0, w * 0.26, era.accent, 0.5); g.restore();
  },
  // rings of light climbing the robot, and the next part floating in its beam
  scan(c, e, h) {
    const { R, era, grow, st, full, half } = h, a = clamp((grow - 0.5) * 2, 0, 1), tilt = clamp(Math.abs(e.cam.y - R.y - R.h * 0.5) / e.D, 0.1, 0.22);
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { const u = frac((e.still ? 0.2 : e.t * 0.07) + i / 3), y = -(R.y + R.h * u), r = R.h * (0.4 - 0.05 * Math.sin(u * Math.PI)), k = Math.sin(u * Math.PI) * a; for (const [w, q] of [[7, 0.16], [2, 0.8]]) { c.strokeStyle = rgba(era.accent, q * k); c.lineWidth = w; c.beginPath(); c.ellipse(R.x, y, r, r * tilt, 0, 0, tau); c.stroke(); } }
    const x = full ? R.x + R.h * 0.86 : half * 0.6, z = full ? 170 : 190, s = e.s(z), X = e.X(x, z), Y = e.Y(0, z), H = h.top * (full ? 0.5 : 0.42) * s;
    poly(c, [[X - 26 * s, Y], [X + 26 * s, Y], [X + 62 * s, Y - H], [X - 62 * s, Y - H]], fade(c, 0, Y, 0, Y - H, rgba(era.accent, 0.5 * a), rgba(era.accent, 0.12 * a), rgba(era.accent, 0)));
    c.restore();
    e.layer(c, 'emit', z, [x - 44, 0, x + 44, 24], g => { poly(g, [[x - 42, 0], [x - 34, -16], [x + 34, -16], [x + 42, 0]], fade(g, x - 40, 0, x + 40, 0, '#dfe8ff', era.steel, deep(era.steel, 0.5))); g.fillStyle = era.lampHot; g.fillRect(x - 28, -19, 56, 4); });
    const p = st.next <= st.parts ? partPicture(st.next) : null; if (p) { const k = Math.min(92 / p.w, 80 / p.h, 2.2) * s, bob = e.still ? 0 : 5 * Math.sin(e.t * 0.9); c.save(); c.globalAlpha *= a; c.translate(X, Y - H * 0.6 + bob); c.scale(e.still ? 1 : 0.92 + 0.08 * Math.cos(e.t * 0.5), 1); c.shadowColor = era.accent; c.shadowBlur = 16; c.drawImage(p.pic, -p.w * k / 2, -p.h * k / 2, p.w * k, p.h * k); c.restore(); }
  },
  // low carts that find their own way across
  carts(c, e, h) {
    const { half, era, full, st, L } = h, z = full ? 400 : 330; for (const i of full ? [0, 1] : [0]) { const u = frac((e.t * 0.022 + i * 0.5)), x = lerp(half * 1.05, -half * 1.05, u);
      blot(c, e, x, 0, z, 50, 0.4); e.layer(c, 'cart', z, [-44, 0, 44, 26], g => { g.fillStyle = fade(g, 0, -22, 0, -4, '#f2f6ff', '#b8c4e2', '#5f6c96'); g.fillRect(-40, -22, 80, 18); g.fillStyle = era.accent; g.fillRect(-40, -11, 80, 3); for (const w of [-26, 26]) { disc(g, w, -6, 6.5, '#12162a'); disc(g, w, -6, 2.6, '#9fb0dd'); } }, { dx: x });
      const p = st.next + 1 + i <= st.parts ? partPicture(st.next + 1 + i) : null; if (p) { const k = Math.min(70 / p.w, 58 / p.h); e.cut(c, p.pic, x, 23, z - 2, p.h * k, { w: p.w * k }); } }
  },
};

// ---------- 4: the launch silo ----------
export const silo = {
  back(c, e, h) {
    const { era, Z, half, top, st, full } = h;
    e.layer(c, 'back' + st.done, Z, [-half, 0, half, top], g => {
      // the inside of a great round shaft: ribs that crowd together toward its edges, and rings of light
      const n = 26, at = i => Math.sin((i / n - 0.5) * Math.PI) * half * 1.06;
      for (let i = 0; i < n; i++) { const a = at(i), b = at(i + 1), u = (i + 0.5) / n, k = Math.cos((u - 0.36) * 2.7), col = k > 0.5 ? light(era.wall, (k - 0.5) * 0.7) : deep(era.wall, (0.5 - k) * 0.62); g.fillStyle = fade(g, a, 0, b, 0, light(col, 0.12), col, deep(col, 0.2)); g.fillRect(a, -top, b - a + 1, top); g.fillStyle = 'rgba(20,26,32,.4)'; g.fillRect(a, -top, Math.max(1.4, (b - a) * 0.08), top); for (let j = 0; j < 7; j++) if (noise(i * 7 + j) > 0.76) { g.fillStyle = 'rgba(20,26,32,.18)'; g.fillRect(a + (b - a) * 0.2, -top + j * top / 7, (b - a) * 0.6, top / 9); } }
      for (const [f, s] of [[0.14, 1], [0.4, 0.86], [0.66, 0.72], [0.9, 0.55]]) { const y = -top * f, r = half * 0.055 * (0.45 - f) * 5; for (const [dy, w, col] of [[9, 20, 'rgba(12,16,20,.4)'], [0, 16, light(era.steel, 0.24)], [-6, 4, '#ffffff'], [6, 5, era.trim]]) { g.strokeStyle = col; g.lineWidth = w * (full ? 1 : 0.8); g.beginPath(); g.ellipse(0, y + dy - r, half * 1.06, Math.abs(r) + 1, 0, r > 0 ? 0 : Math.PI, r > 0 ? Math.PI : tau); g.stroke(); } for (let i = 1; i < 14; i++) { const a = (i / 14 - 0.5) * Math.PI, x = Math.sin(a) * half * 1.06, yy = y - r + Math.cos(a) * r; g.fillStyle = era.lampHot; g.fillRect(x - 9 * Math.cos(a), yy + 12, 18 * Math.cos(a), 5); K.glow(g, x, yy + 16, 30, era.lamp, 0.5); } }
      // the pool of darkness at the edges
      g.fillStyle = fade(g, -half, 0, half, 0, 'rgba(18,22,28,.7)', 'rgba(18,22,28,0)', 'rgba(18,22,28,0)', 'rgba(18,22,28,.7)'); g.fillRect(-half, -top, 2 * half, top);
    });
    // the count, on a tall board (phones: one each side of the robot)
    const bz = Z * 0.9, board = (id, x, y, w, hh, big, small) => e.layer(c, 'tall' + id + st.done, bz, [x - w / 2 - 12, y - 12, x + w / 2 + 12, y + hh + 12], g => {
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - w / 2 - 4, -y - hh - 2, w + 16, hh + 14); g.fillStyle = fade(g, 0, -y - hh, 0, -y, '#ffffff', era.steel, deep(era.steel, 0.3)); g.fillRect(x - w / 2 - 8, -y - hh - 8, w + 16, hh + 16); g.fillStyle = '#0d1216'; g.fillRect(x - w / 2, -y - hh, w, hh);
      g.textAlign = 'center'; g.shadowColor = era.floorLine; g.shadowBlur = 16; g.fillStyle = '#ffd26a'; g.font = plateFont(Math.min(hh * 0.62, w * 1.4 / big.length)); g.fillText(big, x, -y - hh * 0.32); g.font = flatFont(Math.min(hh * 0.13, w * 0.15)); g.fillText(small, x, -y - hh * 0.12); g.shadowBlur = 0; });
    if (full) board('one', half * 0.72, top * 0.56, 250, top * 0.27, count(st) + '/' + st.parts, 'PARTS ON');
    else { board('on', -half * 0.64, top * 0.5, 104, top * 0.27, count(st), 'PARTS ON'); board('all', half * 0.64, top * 0.5, 104, top * 0.27, String(st.parts), 'TO LAUNCH'); }
  },
  side(g, w, h, era, s) { for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) panel(g, era, i * w / 7, j * h / 4, w / 7, h / 4, i * 5 + j * 11 + s, -0.2); for (const y of [0.12, 0.36, 0.62]) { g.fillStyle = light(era.steel, 0.3); g.fillRect(0, h * y, w, 12); g.fillStyle = era.trim; g.fillRect(0, h * y + 12, w, 5); } g.fillStyle = fade(g, 0, 0, w, 0, 'rgba(0,0,0,.42)', 'rgba(10,14,18,.2)'); g.fillRect(0, 0, w, h); },
  floor(g, w, h, era, rx) {
    g.fillStyle = fade(g, 0, 0, 0, h, light(era.floor, 0.24), era.floor, deep(era.floor, 0.25)); g.fillRect(0, 0, w, h);
    const X = w * (0.5 + rx / 2), Y = h * 0.93; for (let i = 0; i < 24; i++) { const a = i * tau / 24; line(g, [[X + Math.cos(a) * w * 0.2, Y + Math.sin(a) * h * 0.32], [X + Math.cos(a) * w, Y + Math.sin(a) * h * 1.6]], 'rgba(16,22,28,.42)', 3); }
    for (const r of [0.31, 0.42, 0.56]) { g.strokeStyle = 'rgba(16,22,28,.42)'; g.lineWidth = 3; g.beginPath(); g.ellipse(X, Y, w * r, h * r * 1.6, 0, 0, tau); g.stroke(); }
    // the flame ring: a grate all round the turntable, lit from under
    g.strokeStyle = '#171c21'; g.lineWidth = h * 0.085; g.beginPath(); g.ellipse(X, Y, w * 0.245, h * 0.385, 0, 0, tau); g.stroke(); g.strokeStyle = '#ff9a2e'; g.lineWidth = h * 0.05; g.setLineDash([9, 8]); g.beginPath(); g.ellipse(X, Y, w * 0.245, h * 0.385, 0, 0, tau); g.stroke(); g.setLineDash([]);
    g.strokeStyle = era.trim; g.lineWidth = 8; g.beginPath(); g.ellipse(X, Y, w * 0.285, h * 0.45, 0, 0, tau); g.stroke();
    g.save(); g.globalCompositeOperation = 'lighter'; g.translate(X, h * 0.9); g.scale(1, 0.7); K.glow(g, 0, 0, w * 0.3, era.lamp, 0.62); g.restore();
  },
  // the open roof: petals drawn back from the evening sky, and its light falling the whole way down
  roof(c, e, h) {
    const { era, top, Z, half, R, grow } = h, open = ease(clamp(grow * 1.5 - 0.1, 0, 1)), y = top, zc = Z * 0.36, cx = R.x * 0.4, rx = half * 0.62, rz = Z * 0.34, N = 40, ring = k => Array.from({ length: N }, (_, i) => { const a = i * tau / N; return e.at(cx + Math.cos(a) * rx * k, y, zc + Math.sin(a) * rz * k); });
    const hole = ring(1.06), ys = hole.map(q => q[1]), lo = Math.min(...ys), hi = Math.max(...ys);
    poly(c, ring(1.16), '#1a2026'); poly(c, hole, fade(c, 0, lo, 0, hi, era.sky[0], era.sky[1], era.sky[2], era.sky[3]));
    for (let i = 0; i < 16; i++) { const q = e.at(cx + (noise(i) - 0.5) * rx * 1.5, y, zc + (noise(i + 9) - 0.5) * rz * 1.4); disc(c, q[0], q[1], 0.9, 'rgba(255,255,255,.85)'); }
    for (let i = 0; i < 10; i++) { const a0 = i * tau / 10, a1 = a0 + tau / 10, r = lerp(0, 0.84, open), P = (a, k) => e.at(cx + Math.cos(a) * rx * k, y, zc + Math.sin(a) * rz * k); const am = (a0 + a1) / 2; poly(c, [P(a0, 1.1), P(a1, 1.1), P(a1 + 0.05, Math.max(r, 0.02)), P(am, Math.max(0, r - 0.05)), P(a0, Math.max(r, 0.02))], i % 2 ? '#eef3f6' : '#cdd7de', 'rgba(20,26,32,.7)', 1.4); poly(c, [P(a0 + 0.1, 1.04), P(a0 + 0.2, 1.04), P(a0 + 0.24, r + 0.03), P(a0 + 0.12, r + 0.03)], i % 2 ? era.trim : era.floorLine); }
    c.save(); c.globalCompositeOperation = 'lighter'; const q = e.at(cx, y, zc); poly(c, [[q[0] - rx * 0.62 * e.s(zc), hi], [q[0] + rx * 0.62 * e.s(zc), hi], [R.x + R.h * 0.62, -R.y + 6], [R.x - R.h * 0.62, -R.y + 6]], fade(c, 0, hi, 0, -R.y, rgba(era.sky[3], 0.4 * open), rgba(era.sky[2], 0.16 * open), rgba(era.lamp, 0.03 * open))); c.restore();
  },
  // two gantries with their swing arms and hoses to the robot, power running down them to the turntable
  gantry(c, e, h) {
    const { era, R, full, grow } = h, z = 84, w = R.h * (full ? 0.15 : 0.12), gap = R.h * (full ? 0.52 : 0.46), H = R.y + R.h * 1.02, u = ease(clamp(grow * 2 - 0.8, 0, 1));
    for (const s of [-1, 1]) {
      const x = R.x + s * (gap + w / 2 + 40 * (1 - u));
      e.layer(c, 'gan' + s, z, [R.x + s * (gap + w / 2) - w, 0, R.x + s * (gap + w / 2) + w, H + 50], g => { const q = R.x + s * (gap + w / 2); tower(g, q - w / 2, -H, w, 0, '#eef1f4', w * 1.05); for (let i = 0; i < 4; i++) { const y = -H + i * H / 4; g.fillStyle = fade(g, 0, y, 0, y + 10, light(era.trim, 0.3), era.trim, deep(era.trim, 0.4)); g.fillRect(q - w * 0.62, y, w * 1.24, 9); } lampStrip(g, q, -H - 14, w * 0.7, era, 6); hazard(g, q - w * 0.62, -12, w * 1.24, 12, era.floorLine); }, { dx: x - (R.x + s * (gap + w / 2)) });
      for (const [f, l] of [[0.82, 0.3], [0.5, 0.36], [0.2, 0.3]]) {
        const y = R.y + R.h * f, [ax, ay] = e.at(x - s * w * 0.4, y, z - 4), len = R.h * l * u * e.s(z), k = R.h * 0.034;
        c.save(); c.translate(ax, ay); c.scale(-s, 1); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 3, len, k); c.fillStyle = fade(c, 0, -k / 2, 0, k / 2, '#ffffff', '#cfd8df', '#7b8790'); c.fillRect(0, -k / 2, len, k); hazard(c, len - k * 1.1, -k / 2, k * 1.1, k, era.floorLine); c.restore();
        // the hose sags from the arm to the robot
        const bx = ax - s * len, pts = Array.from({ length: 9 }, (_, i) => { const q = i / 8; return [lerp(ax, bx - s * R.h * 0.05 * u, q), ay + k * 0.8 + R.h * 0.07 * Math.sin(q * Math.PI) * u]; }); line(c, pts, '#14181c', k * 0.44); line(c, pts, rgba(era.floorLine, 0.9 * u), k * 0.14);
      }
    }
    // power: slow beads of light running down the cables to the turntable and out over the floor
    c.save(); c.globalCompositeOperation = 'lighter'; glow(c, R.x, -(R.y + R.h * 0.5), R.h * 0.56, era.floorLine, (0.16 + 0.05 * Math.sin(e.t * 0.8)) * u);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const v = frac((e.still ? 0.1 : e.t * 0.11) + i / 5), X = e.X(R.x + s * (gap + w * 0.5), z), a = [X, e.Y(H, z)], b = [X, e.Y(0, z)]; glow(c, lerp(a[0], b[0], v), lerp(a[1], b[1], v), 9, era.floorLine, 0.8 * Math.sin(v * Math.PI) * u); }
    c.restore();
  },
  // vapour rolling out of the flame ring
  steam(c, e, h) {
    const { R, grow } = h, a = clamp(grow * 2 - 1, 0, 1); if (a <= 0) return;
    for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1, v = frac((e.still ? 0.4 : e.t * 0.1) + noise(i)), x = R.x + s * R.h * (0.4 + 0.3 * v + 0.06 * noise(i + 4)), q = e.at(x, 6 + 46 * v, 10 + 60 * noise(i + 7)); glow(c, q[0], q[1], 16 + 40 * v, '#f4f1ea', 0.3 * Math.sin(v * Math.PI) * a); }
  },
};
