// The medals on the crew room's board: one small thing out of each finished season's key animation (Axel, 2026-12-22: "make it
// have something from the animation itself, a token of it"; 2026-12-28: "using the crew room as the place for the medals too, and
// have it as early as season one"). They are simpler than the trophies, come in batches of five in the order of the log, and
// "run on trophy logic where they are animated when zoomed in": on the board a medal is its own first frame, t = 0.
// One set: each has a brass rim round coloured enamel in a shape of its season's, and the thing itself stands out over it.
// A medal is drawn round (0, 0), about 100 units from its middle to its edge, lit from the top left. t: seconds.
import { tau, clamp, noise, rgba, light, deep, fade, line, poly, disc, glow, ease } from './base/engine.js';
import { flatFont, screenFont } from './base/props.js';

const INK = '#17100b', { sin, cos, PI, max, min, hypot, atan2, exp, sqrt, abs, floor } = Math, BRASS = ['#fff3c4', '#e6b954', '#9a671c', '#d9a440', '#6e4511'];
const brass = (g, r = 90) => fade(g, -r, -r, r, r, ...BRASS), part = (t, a, b) => clamp((t - a) / (b - a), 0, 1), soft = (t, a, b) => ease(part(t, a, b));
const ring = (n, r, turn = 0) => Array.from({ length: n }, (_, i) => { const a = turn + i * tau / n, q = typeof r === 'function' ? r(i) : r; return [cos(a) * q, sin(a) * q]; });
const trace = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
let plain = false; // for its shadow on the wall a medal is drawn without its light
const adding = (g, f) => { if (plain) return; g.save(); g.globalCompositeOperation = 'lighter'; f(); g.restore(); };
const ball = (g, x, y, r, ...cols) => { const s = g.createRadialGradient(x - r * 0.32, y - r * 0.36, r * 0.08, x, y, r * 1.04); cols.forEach((c, i) => s.addColorStop([0, 0.42, 1][i], c)); return s; };
// The plate behind: path(g) makes its outline, which the brass rim runs along; then enamel in cols, darker towards the edge.
function plate(g, path, w, cols, inside) {
  g.lineJoin = 'round'; path(g); g.strokeStyle = INK; g.lineWidth = w + 5; g.stroke(); g.save(); path(g); g.clip(); const s = g.createRadialGradient(-24, -30, 8, 0, 0, 104); cols.forEach((c, i) => s.addColorStop(i / (cols.length - 1), c)); g.fillStyle = s; g.fillRect(-120, -120, 240, 240); inside?.();
  g.translate(3, 4); path(g); g.strokeStyle = 'rgba(10,4,8,.34)'; g.lineWidth = w + 9; g.stroke(); g.restore(); path(g); g.strokeStyle = INK; g.lineWidth = w + 2; g.stroke(); g.strokeStyle = brass(g); g.lineWidth = w; g.stroke(); g.save(); g.translate(-0.9, -1.2); path(g); g.strokeStyle = 'rgba(255,250,220,.5)'; g.lineWidth = w * 0.2; g.stroke(); g.restore();
}

// ---------- Denziman: the bulb the last spark hops into, on the eight-sided blue recess of the switch ----------
const OCT = ring(8, 86, PI / 8), HEART = -38, THREADS = [54, 63, 72, 81];
function bulb(g) { g.beginPath(); g.moveTo(-21, 48); g.bezierCurveTo(-21, 24, -61, 6, -61, HEART); g.arc(0, HEART, 61, PI, tau); g.bezierCurveTo(61, 6, 21, 24, 21, 48); g.closePath(); }
// The filament: out of the stem, four times up and down in a fan, and back. u: 0 to 1 along it.
const WIRE = [[-8, 22], [-27, -14], [-31, -50], [-17, -20], [-12, -62], [0, -24], [12, -62], [17, -20], [31, -50], [27, -14], [8, 22]];
const along = (pts, u) => { const len = pts.slice(1).map((p, i) => hypot(p[0] - pts[i][0], p[1] - pts[i][1])); let d = clamp(u, 0, 1) * len.reduce((a, b) => a + b), i = 0; while (i < len.length - 1 && d > len[i]) d -= len[i++]; const k = len[i] ? min(1, d / len[i]) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; };
function spark(g, x, y, r, t) { adding(g, () => { glow(g, x, y, r * 3.4, '#4aa8ff', 0.8); for (let i = 0; i < 5; i++) { const a = noise(i + floor(t * 7) * 5) * tau, l = r * (1 + 1.1 * noise(i * 3 + floor(t * 7))), b = a + 0.7 * (noise(i + 2) - 0.5); line(g, [[x, y], [x + cos(a) * l * 0.55, y + sin(a) * l * 0.55], [x + cos(b) * l, y + sin(b) * l]], '#9fd6ff', r * 0.16); } disc(g, x, y, r * 0.34, '#fff'); }); }
function denziman(g, t) {
  const T = 10, s = t % T, lit = 0.78 - 0.5 * soft(s, 0.6, 2.8) + 0.72 * soft(s, 6.4, 8) - 0.22 * soft(s, 8.4, 10) + 0.02 * sin(t * 2.1) * (t > 0);
  plate(g, c => trace(c, OCT), 10, ['#4f9bf0', '#2160bd', '#123a80', '#0a1f4c'], () => { // the recess: circuit tracks run to the middle
    for (const [i, a] of ring(8, 1, PI / 8).entries()) { const b = [-a[1], a[0]], at = (r, q) => [a[0] * r + b[0] * q, a[1] * r + b[1] * q], q = i % 2 ? 7 : -7; line(g, [at(22, q), at(52, q), at(62, 0), at(78, 0)], 'rgba(150,210,255,.55)', 2.2); disc(g, ...at(66, 0), 3.4, '#bfe2ff'); }
  });
  const path = s < 2.4 ? null : s < 4.9 ? [OCT[1][0], OCT[1][1]] : 0; // the spark runs along the rim, hops over, climbs the thread and goes up the stem
  // its light on what is behind it
  adding(g, () => glow(g, 0, HEART, 104, '#ffb040', 0.5 * lit)); g.fillStyle = 'rgba(4,8,24,.4)'; g.save(); trace(g, OCT); g.clip(); g.translate(5, 7); bulb(g); g.fill(); g.fillRect(-18, 46, 36, 44); g.restore();
  bulb(g); const glass = g.createRadialGradient(0, HEART + 4, 4, 0, HEART, 64); glass.addColorStop(0, light('#f0a93c', 0.5 * lit)); glass.addColorStop(0.45, deep('#e0912c', 0.42 - 0.42 * lit)); glass.addColorStop(0.8, deep('#a55d1c', 0.45 - 0.4 * lit)); glass.addColorStop(1, '#4a2611'); g.fillStyle = glass; g.fill();
  g.save(); bulb(g); g.clip();
  poly(g, [[-13, 50], [-9, 26], [-4, 14], [4, 14], [9, 26], [13, 50]], 'rgba(255,232,190,.4)', 'rgba(70,34,10,.5)', 1.4); line(g, [[-8, 46], [-8, 22]], '#6b4a22', 2.2); line(g, [[8, 46], [8, 22]], '#6b4a22', 2.2);
  for (const x of [-31, -12, 12, 31]) line(g, [[x * 0.16, 15], [x, abs(x) > 20 ? -50 : -62]], 'rgba(60,32,14,.75)', 1.3);
  line(g, WIRE, '#5a2a08', 5.6); line(g, WIRE, light('#ff9a2c', 0.75 * lit), 3.8); adding(g, () => { line(g, WIRE, `rgba(255,190,90,${0.3 * lit})`, 11); line(g, WIRE, `rgba(255,246,214,${0.9 * lit})`, 2); glow(g, 0, HEART + 2, 46, '#ffdf96', 0.75 * lit); });
  g.restore();
  // the skylight in the glass, and the light round its edge
  g.save(); bulb(g); g.clip(); g.fillStyle = fade(g, -48, -84, -14, -40, 'rgba(255,255,255,.95)', 'rgba(255,255,255,.25)'); for (const [a, b] of [[1.06, 1.2], [1.225, 1.37], [1.395, 1.5]]) { g.beginPath(); g.arc(0, HEART, 52, PI * a, PI * b); g.arc(0, HEART, 38, PI * b, PI * a, true); g.closePath(); g.fill(); } g.beginPath(); g.arc(0, HEART, 53, PI * 0.02, PI * 0.28); g.strokeStyle = 'rgba(255,214,140,.7)'; g.lineWidth = 4; g.stroke(); g.restore();
  bulb(g); g.strokeStyle = INK; g.lineWidth = 3.4; g.stroke();
  // the screw cap
  poly(g, [[-22, 46], [22, 46], [21, 87], [10, 94], [-10, 94], [-21, 87]], fade(g, -22, 0, 22, 0, '#a8761f', '#fff0b8', '#dca63e', '#8a5a16', '#c89036'), INK, 3); for (const y of THREADS) { line(g, [[-23, y + 2], [23, y - 3]], INK, 5.4); line(g, [[-22.5, y + 1], [22.5, y - 4]], '#ffe7a0', 2.4); }
  poly(g, [[-10, 93], [10, 93], [6, 99], [-6, 99]], '#39302a', INK, 1.6); disc(g, 0, 99, 4, '#dfe4e6', INK, 1.4);
  if (path) { const u = part(s, 2.4, 4.9), from = [OCT[6], OCT[7], OCT[0], OCT[1]], p = along(from, u); spark(g, p[0], p[1], 7.5 * min(1, 6 * u), t); } else if (path === 0 && s < 6.6) { if (s < 5.25) { const u = part(s, 4.9, 5.25), x = OCT[1][0] * (1 - u) + 20 * u; spark(g, x, OCT[1][1] + 6 * u - 15 * sin(PI * u), 8, t); } else if (s < 5.9) { const u = part(s, 5.25, 5.9); spark(g, 20 * cos(u * PI * 5), 85 - 38 * u, 7, t); } else { const p = along(WIRE, part(s, 5.9, 6.6)); spark(g, p[0], p[1], 7, t); } }
}

// ---------- Sun Vulcan: the forge island from above, its twelve channels of gold and its mirrors making the key's sun ----------
const LIE = 0.84, UP = 0.7, STEPS = [[62, 0], [48, 5], [34, 10], [20, 15]], at3 = (a, r, h) => [cos(a) * r, sin(a) * r * LIE - h * UP + 6];
const coast = (r, h, seed, rough) => ring(44, 1).map(([x, y], i) => at3(atan2(y, x), r * (1 + rough * (noise(i * 1.7 + seed) - 0.5) + rough * 0.8 * sin(i * tau / 44 * 3 + seed)), h));
// A mirror: a gold ring round steel-blue glass with an ember in the middle. full: 0 edge on, 1 facing us. hot: how much sun is in it.
function mirror(g, [x, y], r, full, hot) {
  line(g, [[x, y + r * 0.95], [x, y]], INK, r * 0.5); const ry = r * (0.24 + 0.76 * full); const oval = (k, fill, edge, w) => { g.beginPath(); g.ellipse(x, y - r * 0.15, r * k, ry * k, 0, 0, tau); g.fillStyle = fill; g.fill(); if (edge) { g.strokeStyle = edge; g.lineWidth = w; g.stroke(); } };
  oval(1, fade(g, x - r, y - r, x + r, y + r, '#fff0b4', '#dca63e', '#7d5214'), INK, 1.7); oval(0.74, fade(g, x - r, y - r, x + r, y + r, light('#5c86c4', 0.5 * hot), '#2d4f8c', '#16264e'), '#3a2208', 0.9); if (hot > 0) oval(0.74, fade(g, x - r * 0.7, y - r * 0.7, x + r * 0.6, y + r * 0.6, `rgba(255,246,200,${hot})`, `rgba(255,196,84,${0.8 * hot})`, 'rgba(255,170,60,0)')); oval(0.32, light('#f0781c', 0.25 * hot), '#5a2a08', 0.7);
  if (hot > 0.05) adding(g, () => glow(g, x, y, r * 1.8, '#ffc24a', 0.34 * hot));
}
function sunvulcan(g, t) {
  const T = 12, s = t % T, going = soft(s, 0.8, 1.8) * (1 - soft(s, 10.4, 11.8)), wave = (i, n, late) => { const u = s - 1.6 - late - 4.2 * i / n; return 1 - going * (1 - (u < 0 ? 0.12 : ease(min(1, u / 1.1)))); }; // the mirrors turn down, then lift their faces to the sun one after the other
  const all = 1 - going * (1 - soft(s, 6.2, 8)), rays = ring(24, i => i % 2 ? 84 : 104, -PI / 2);
  plate(g, c => trace(c, rays), 7, ['#ffe9a4', '#e0a83e', '#b87d26', '#8d5a16'], () => { for (let i = 0; i < 12; i++) { const a = -PI / 2 + i * tau / 12; poly(g, [[cos(a) * 99, sin(a) * 102], [cos(a + 0.26) * 82, sin(a + 0.26) * 82], [cos(a) * 60, sin(a) * 60]], 'rgba(92,48,8,.42)'); } });
  disc(g, 0, 0, 84, INK); disc(g, 0, 0, 82, brass(g, 82)); disc(g, 0, 0, 77.5, INK); g.save(); g.beginPath(); g.arc(0, 0, 76, 0, tau); g.clip(); // the sea, in enamel
  const sea = g.createRadialGradient(0, 6, 42, 0, 0, 77); sea.addColorStop(0, '#5cc4c8'); sea.addColorStop(0.55, '#1f84ae'); sea.addColorStop(1, '#0d3a68'); g.fillStyle = sea; g.fillRect(-78, -78, 156, 156); for (let i = 0; i < 46; i++) { const a = noise(i * 3.3) * tau, r = 62 + 22 * noise(i * 7.1), [x, y] = at3(a, r, 0), on = 0.3 + 0.3 * sin(t * 0.9 + i * 2.4); line(g, [[x - 4, y], [x, y - 1.2], [x + 4, y]], `rgba(214,246,255,${on})`, 1.1); }
  trace(g, coast(64.5, 0, 2, 0.1)); g.fillStyle = 'rgba(232,250,246,.55)'; g.fill();
  STEPS.forEach(([r, h], i) => { const low = coast(r, h - 5, 2 + i * 0.02, 0.1), top = coast(r, h, 2 + i * 0.02, 0.1), col = ['#6a4a35', '#7b5439', '#8b5f3e', '#9a6a44'][i]; if (i) { g.save(); g.translate(2.4, 3.4); trace(g, low); g.fillStyle = 'rgba(24,10,6,.42)'; g.fill(); g.restore(); } trace(g, low); g.fillStyle = '#35201a'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke(); trace(g, top); g.fillStyle = fade(g, -r, -r, r, r, light(col, 0.26), col, deep(col, 0.3)); g.fill(); g.strokeStyle = 'rgba(255,214,160,.35)'; g.lineWidth = 0.9; g.stroke(); });
  for (let i = 0; i < 40; i++) { const a = noise(i * 4.1 + 2) * tau, q = floor(noise(i * 2.7) * 3), [x, y] = at3(a, STEPS[q][0] - 5.5, STEPS[q][1]); disc(g, x, y, 1.1 + 1.3 * noise(i), ['#5d7a3c', '#3f5c30', '#7c9349'][i % 3]); }
  // gold runs out from the forge, down over the terraces
  for (let i = 0; i < 12; i++) { const a = -PI / 2 + i * tau / 12, pts = [at3(a, 9, 15)]; for (const [r, h] of [...STEPS].reverse()) pts.push(at3(a, r - 4, h), at3(a, r + 1, max(0, h - 5))); line(g, pts, '#3a1c0a', 4); line(g, pts, '#f0a22e', 2.4); line(g, pts, '#fff0a8', 1); if (t) for (const q of [0, 0.5]) { const u = (t * 0.16 + q + i * 0.083) % 1, [x, y] = along(pts, u); adding(g, () => glow(g, x, y, 6, '#ffe08a', 0.8 * min(1, t) * sin(PI * u))); } }
  adding(g, () => glow(g, 0, -6, 46, '#ff9a34', 0.34 + 0.2 * all)); g.restore();
  const set = []; for (let i = 0; i < 12; i++) { const a = -PI / 2 + (i + 0.5) * tau / 12; set.push([at3(a, 56, 1), 9.6, wave(i, 12, 0)], [at3(a, 40, 6), 6, wave(i, 12, 0.5)]); } set.sort((a, b) => a[0][1] - b[0][1]);
  const beams = () => adding(g, () => { for (const [[x, y], r, full] of set) { const h = part(full, 0.6, 1); line(g, [[x, y], [0, -40]], `rgba(255,206,96,${0.2 * h})`, r * 0.55); } });
  const tower = () => { poly(g, [[-13, -3], [-8.5, -29], [8.5, -29], [13, -3], [6, 0.5], [-6, 0.5]], fade(g, -13, 0, 13, 0, '#e07a4c', '#b04426', '#5a1f16'), INK, 1.8); for (const y of [-9, -16, -23]) line(g, [[-12 + (-3 - y) * 0.17, y], [12 - (-3 - y) * 0.17, y]], 'rgba(60,16,10,.55)', 1); poly(g, [[-11, -28], [11, -28], [9.5, -33], [-9.5, -33]], '#5b6a80', INK, 1.4); disc(g, 0, -12, 2.6, '#ffe08a', INK, 1); };
  const wheel = () => { const turn = t * 0.12; g.save(); g.translate(0, -41); g.scale(1, 0.74); trace(g, ring(24, i => i % 2 ? 17 : 23.5, turn)); g.fillStyle = brass(g, 20); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); const s = g.createRadialGradient(0, 0, 0, 0, 0, 16); s.addColorStop(0, '#fffbe0'); s.addColorStop(0.5, light('#ffb83a', 0.45 * all)); s.addColorStop(1, '#c8701c'); disc(g, 0, 0, 15, s, '#5a2a08', 1.3); for (let i = 0; i < 6; i++) { const a = turn + i * tau / 6; line(g, [[cos(a) * 5, sin(a) * 5], [cos(a) * 15, sin(a) * 15]], 'rgba(120,58,8,.7)', 1.4); } g.restore(); adding(g, () => { glow(g, 0, -41, 20 + 20 * all, '#ffcf6a', 0.35 + 0.5 * all); }); };
  let up = false; for (const [p, r, full] of set) { if (!up && p[1] > -2) { tower(); up = true; } mirror(g, p, r, full, 0.72 * part(full, 0.45, 1)); } beams(); wheel();
}

// ---------- Goggle-V: a small trophy for the gymnast that is only a torso, a hip and two legs, on a pleated satin rosette ----------
// It holds one leg high, with the foot it stands on over the white tape. It looks down, hops back in, and the fifth judge's
// 9.9 turns to 10.0.
const MAT = 19, RIM = 44, TAPE = 15, LEG = 29, KICK = 3.36; // the mat on top of the cup, where the tape lies, half a leg, and how high the free one goes
const steel = (g, x0, y0, x1, y1) => fade(g, x0, y0, x1, y1, '#ffffff', '#e8eff4', '#a8b8c5', '#5b6a77');
// Half a leg from a to b: w0 wide at the top and w1 at the bottom, with the muscle a little way down.
function limb(g, [ax, ay], [bx, by], w0, w1) {
  const l = hypot(bx - ax, by - ay); g.save(); g.translate(ax, ay); g.rotate(atan2(by - ay, bx - ax)); g.beginPath(); g.moveTo(-1, -w0 * 0.44); g.quadraticCurveTo(l * 0.34, -w0 * 0.68, l + 1, -w1 / 2); g.lineTo(l + 1, w1 / 2); g.quadraticCurveTo(l * 0.34, w0 * 0.68, -1, w0 * 0.44); g.closePath(); g.fillStyle = steel(g, 0, -w0 * 0.6, 0, w0 * 0.6); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke(); line(g, [[l * 0.24, 0.6], [l * 0.78, 0.4]], '#33404b', w1 * 0.3); g.restore();
}
// A slipper: its ankle at [x, y], the toe along turn.
function slipper(g, [x, y], turn) { g.save(); g.translate(x, y); g.rotate(turn); g.beginPath(); g.moveTo(-5.5, -4); g.lineTo(4, -4.4); g.quadraticCurveTo(9, -1.4, 17, 1.4); g.quadraticCurveTo(19, 4.4, 15, 4.8); g.lineTo(-4.5, 4.8); g.quadraticCurveTo(-7.5, 1, -5.5, -4); g.closePath(); g.fillStyle = fade(g, 0, -4, 0, 5, '#fffdf2', '#e9ddc4', '#a8937c'); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); line(g, [[1, -4], [4.5, 4]], '#d62e6b', 2.2); g.restore(); }
// stand: the ankle it stands on; up: 0 with both feet down, 1 with one leg high behind it; lean and curl: how the torso bends.
function gymnast(g, [hx, hy], [sx, sy], up, lean, curl) {
  const top = [hx, hy + 4], down = [sx - 12, MAT - 3], a0 = atan2(down[1] - top[1], down[0] - top[0]), a = a0 + (KICK - a0) * up, d0 = hypot(down[0] - top[0], down[1] - top[1]), reach = min(2 * LEG - 0.2, d0 + (2 * LEG - 0.4 - d0) * min(1, up * 3)), free = [top[0] + cos(a) * reach, top[1] + sin(a) * reach];
  const leg = (foot, turn, bend) => { const dx = foot[0] - top[0], dy = foot[1] - top[1], d = min(2 * LEG - 0.2, hypot(dx, dy)), q = atan2(dy, dx) + bend * Math.acos(d / 2 / LEG), knee = [top[0] + cos(q) * LEG, top[1] + sin(q) * LEG]; slipper(g, foot, turn); limb(g, knee, foot, 13.5, 8.6); limb(g, top, knee, 18.5, 11.5); disc(g, ...knee, 3.9, brass(g, 30), INK, 1.5); };
  leg(free, a * min(1, up * 2.5), -1); leg([sx, sy], 0, -1);
  // the torso: plates that widen from the waist to the shoulders, and a yoke that ends it, with a cap where each arm would be
  let x = hx, y = hy - 6, b = lean; for (let i = 0; i < 6; i++) { const w = 7.6 + 1.75 * i, v = w + 1.7; g.save(); g.translate(x, y); g.rotate(b); poly(g, [[-w, 0], [-v, -7.4], [v, -7.4], [w, 0]], fade(g, -w, -4, w, 1, '#ffffff', '#e8eff4', '#a8b8c5', '#5b6a77'), INK, 1.9); line(g, [[0, -1.6], [0, -5.8]], '#33404b', 2.6); g.restore(); x += sin(b) * 7.3; y -= cos(b) * 7.3; b += curl; }
  g.save(); g.translate(x, y); g.rotate(b); g.beginPath(); g.moveTo(-17, 1); g.quadraticCurveTo(-18, -7, -7, -8.5); g.lineTo(7, -8.5); g.quadraticCurveTo(18, -7, 17, 1); g.closePath(); g.fillStyle = steel(g, -6, -9, 8, 3); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke(); for (const q of [-1, 1]) disc(g, q * 16.5, -1.8, 4.6, brass(g, 20), INK, 1.8); g.beginPath(); g.ellipse(0, -9, 6.4, 3, 0, 0, tau); g.fillStyle = brass(g, 10); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.8; g.stroke(); g.restore();
  poly(g, [[hx - 9.5, hy - 7], [hx + 9.5, hy - 7], [hx + 12, hy + 3], [hx + 5, hy + 10], [hx - 5, hy + 10], [hx - 12, hy + 3]], steel(g, hx - 10, hy - 7, hx + 9, hy + 9), INK, 2.2); disc(g, hx, hy + 1, 3.4, '#e8384f', INK, 1.3);
}
function goggleV(g, t) {
  const T = 15, s = t % T, mix = (...pairs) => { let v = pairs[0][1]; for (let i = 1; i < pairs.length; i++) v += (pairs[i][1] - pairs[i - 1][1]) * soft(s, pairs[i - 1][0], pairs[i][0]); return v; };
  const petals = ring(72, i => 82 + 6.5 * abs(sin(i * PI / 4)) ** 0.7, -PI / 2);
  plate(g, c => trace(c, petals), 7, ['#b32a66', '#a82359', '#7f1744', '#4a0b2b'], () => { for (let i = 0; i < 36; i++) { const a = i * tau / 36, b = a + tau / 72; poly(g, [[0, 0], [cos(a) * 96, sin(a) * 96], [cos(b) * 96, sin(b) * 96]], i % 2 ? 'rgba(255,210,226,.26)' : 'rgba(70,4,36,.3)'); } });
  // the cup, its handles and its foot
  const stand = (pts, w, fill) => poly(g, pts, fill ?? fade(g, -w, 0, w, 0, '#a8761f', '#fff3c4', '#e3b048', '#8a5a16', '#c89036'), INK, 2.6);
  g.save(); g.globalAlpha = 0.4; g.beginPath(); g.ellipse(4, 97, 48, 7, 0, 0, tau); g.fillStyle = '#1a0510'; g.fill(); g.restore();
  for (const side of [-1, 1]) for (const [c, w] of [[INK, 11.5], ['#b9801f', 7], ['#ffe39a', 2.2]]) { g.beginPath(); g.moveTo(side * 39, 28); g.bezierCurveTo(side * 72, 17, side * 70, 50, side * 24, 54); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
  stand([[-9, 58], [9, 58], [7, 68], [16, 76], [-16, 76], [-7, 68]], 16); g.beginPath(); g.moveTo(-RIM, MAT); g.bezierCurveTo(-RIM, 45, -24, 59, -9, 62); g.lineTo(9, 62); g.bezierCurveTo(24, 59, RIM, 45, RIM, MAT); g.closePath(); g.fillStyle = fade(g, -RIM, 0, RIM, 0, '#9a671c', '#fff3c4', '#e6b954', '#9a671c', '#d9a440'); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.6; g.stroke();
  poly(g, [[-20, 34], [-10.5, 34], [0, 48], [10.5, 34], [20, 34], [5, 58], [-5, 58]], fade(g, -20, 34, 20, 56, '#ff7ba8', '#d62e6b', '#8c1746'), INK, 1.6); line(g, [[-16, 36], [-3, 56]], 'rgba(255,255,255,.65)', 1.4);
  poly(g, [[-34, 76], [34, 76], [40, 98], [-40, 98]], fade(g, -36, 76, 30, 98, '#6b4a3a', '#33211c', '#1c110f'), INK, 2.8); line(g, [[-33, 78.4], [33, 78.4]], 'rgba(255,226,190,.5)', 1.3);
  const late = s >= 4.4 && s < 13.6, flip = min(1, abs(s - 4.4) * 4, abs(s - 13.6) * 4); g.save(); g.translate(0, 87); g.scale(1, max(0.08, flip)); g.beginPath(); g.roundRect(-21, -7.5, 42, 15, 2.5); g.fillStyle = fade(g, 0, -8, 0, 8, '#fffdf0', '#e6dcc0'); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke(); g.font = flatFont(15.5); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = late ? '#b3122f' : '#2b2019'; g.fillText(late ? '10.0' : '9.9', 0, 1); g.restore();
  // the mat on top, with the tape
  g.beginPath(); g.ellipse(0, MAT, RIM + 3, 11, 0, 0, tau); g.fillStyle = brass(g, 46); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.6; g.stroke(); g.save(); g.beginPath(); g.ellipse(0, MAT - 1, RIM - 2, 8.8, 0, 0, tau); g.fillStyle = fade(g, -40, 0, 40, 0, '#3fc0b4', '#1f8d8c', '#0f5d68'); g.fill(); g.strokeStyle = '#0b3a42'; g.lineWidth = 1.4; g.stroke(); g.clip(); poly(g, [[TAPE - 2.5, 4], [TAPE + 1, 4], [TAPE + 5, 34], [TAPE, 34]], '#fffdf4'); g.restore();
  // its routine: a look down at the foot, a hop back in, the leg comes down, it stands up proud, bows, kicks up again and hops out
  const out = mix([2.9, 1], [3.5, 0], [12.2, 0], [12.8, 1]), air = 9 * (sin(PI * part(s, 2.9, 3.5)) + sin(PI * part(s, 12.2, 12.8))), bent = 5 * (sin(PI * part(s, 2.4, 3)) + sin(PI * part(s, 3.4, 4)) + sin(PI * part(s, 10, 11.2)) + sin(PI * part(s, 11.8, 12.3)) + sin(PI * part(s, 12.7, 13.3))), up = mix([5, 1], [6.2, 0], [10.5, 0], [11.6, 1]);
  const look = mix([0.9, 0], [1.9, 1], [3.9, 1], [4.9, 0]), proud = mix([6, 0], [7, 1], [7.9, 1], [8.5, 0]), bow = mix([8.2, 0], [9, 1], [9.5, 1], [10.2, 0]), sway = sin(t * 1.3) * min(1, t), sx = -9 + 25 * out, foot = [sx, MAT - 2 - air], hip = [sx - 2 - 4 * (1 - up) + 0.7 * sway, MAT - 60.5 - air + bent];
  for (const [x, a] of [[sx, 0.5], [sx - 12, 0.5 * (1 - part(up, 0, 0.3))]]) { g.beginPath(); g.ellipse(x + 8, MAT + 3, 12 - air * 0.5, 2.6, 0, 0, tau); g.fillStyle = `rgba(4,20,26,${a})`; g.fill(); }
  gymnast(g, hip, foot, up, 0.3 * up - 0.02 + 0.3 * look - 0.06 * proud + 0.42 * bow + 0.012 * sway, -0.075 * up + 0.19 * look - 0.06 * proud + 0.13 * bow);
}

// ---------- Dynaman: the robot's footprint in the quarry, with the atom pressed into it, rings and all ----------
// Electrons run round the pressed rings. Every time the three stand in one line the ground gives a small aftershock: pebbles
// hop outwards in waves, a little sand slides into the print, and it is quiet again.
const LEANS = -0.14, LAPS = [2, 3, -2], EVERY = 8, FIRST = 2.6, MEET = 80 * PI / 180, WIDE = 43, THIN = 16, SLAB = ring(17, i => 92 + 12 * (noise(i * 2.3 + 4) - 0.35), 0.2);
const SOLE = [[-27, -90], [27, -90], [44, -80], [50, -62], [50, -18], [45, 14], [41, 33], [-41, 33], [-45, 14], [-50, -18], [-50, -62], [-44, -80]], HEEL = [[-38, 47], [38, 47], [40, 72], [30, 88], [-30, 88], [-40, 72]], MID = -25; // a boot of a robot's: the sole, and the heel by itself
const orbit = (i, a) => { const q = PI / 6 + i * PI / 3, x = cos(a) * WIDE, y = sin(a) * THIN; return [x * cos(q) - y * sin(q), x * sin(q) + y * cos(q) + MID]; };
const meets = i => { const d = MEET + (i === 2 ? PI : 0) - PI / 6 - i * PI / 3; return atan2(sin(d) / THIN, cos(d) / WIDE); }, electron = (i, t) => orbit(i, meets(i) + LAPS[i] * tau * (t - FIRST) / EVERY);
const PEBBLES = Array.from({ length: 21 }, (_, i) => { const a = i * tau / 21 + 0.22 * (noise(i * 3.1) - 0.5), r = 72 + 20 * noise(i * 5.3) + 3 * abs(sin(a)); return { x: cos(a) * r, y: sin(a) * r * 1.02, d: r, r: 3.6 + 5.4 * noise(i * 7.7) ** 1.6, turn: noise(i) * tau, col: ['#f1e2c2', '#c9b394', '#8c7f86', '#d98a4c', '#6d4a63'][i % 5] }; });
// How high something at distance d is thrown, since seconds after the line-up: three waves, each weaker, each landing with a small bounce.
const hop = (d, since) => { let h = 0; for (const [late, much] of [[0.15, 1], [1.15, 0.6], [2.05, 0.3]]) { const u = since - late - d / 130; if (u > 0 && u < 0.42) h = max(h, much * 4 * (u / 0.42) * (1 - u / 0.42)); else if (u >= 0.42 && u < 0.64) { const v = (u - 0.42) / 0.22; h = max(h, much * 0.9 * v * (1 - v)); } } return h; };
function pebble(g, p, h) {
  g.beginPath(); g.ellipse(p.x + 2 + h * 3, p.y + 2.6 + h * 3.5, p.r * (1 + h * 0.1), p.r * 0.8, 0, 0, tau); g.fillStyle = `rgba(34,10,8,${0.55 - 0.3 * min(1, h)})`; g.fill(); g.save(); g.translate(p.x, p.y - h * 12); g.scale(1 + 0.16 * h, 1 + 0.16 * h); const sides = ring(6, i => p.r * (0.86 + 0.3 * noise(i * 3 + p.turn)), p.turn + h * 0.7); poly(g, sides, fade(g, -p.r, -p.r, p.r, p.r, light(p.col, 0.45), p.col, deep(p.col, 0.42)), INK, 1.7); line(g, [sides[3], [-p.r * 0.1, -p.r * 0.2], sides[5]], 'rgba(255,255,255,.4)', 0.9); g.restore();
}
function dynaman(g, t) {
  const since = t < FIRST ? 99 : (t - FIRST) % EVERY, soon = t && t < FIRST ? FIRST - t : EVERY - since, near = t ? max(exp(-since * 1.6), exp(-soon * 3)) : 0, e = [0, 1, 2].map(i => electron(i, t)), shake = since < 3 ? 0.9 * exp(-since * 1.4) : 0;
  g.save(); g.translate(shake * sin(since * 47), shake * 0.7 * sin(since * 39 + 1));
  plate(g, c => trace(c, SLAB), 7, ['#fbe9c2', '#ecd09a', '#d4a96c', '#a87646'], () => {
    for (let i = 0; i < 34; i++) { const x = 210 * (noise(i * 2.9) - 0.5), y = 210 * (noise(i * 4.3 + 1) - 0.5), r = 7 + 15 * noise(i * 6.1); g.beginPath(); g.ellipse(x, y, r, r * 0.55, noise(i) * 3, 0, tau); g.fillStyle = i % 2 ? 'rgba(255,246,214,.22)' : 'rgba(150,92,56,.13)'; g.fill(); } for (let i = 0; i < 190; i++) disc(g, 200 * (noise(i * 2.9) - 0.5), 200 * (noise(i * 4.3 + 1) - 0.5), 0.5 + 0.9 * noise(i) ** 2, i % 2 ? 'rgba(122,68,40,.55)' : 'rgba(255,252,232,.8)');
    for (const a of [0.35, 1.2, 2.5, 3.5, 4.4, 5.6]) { const pts = [0, 1, 2, 3, 4].map(q => { const r = 50 + q * 14, b = a + 0.16 * (noise(a * 9 + q * 3) - 0.5); return [cos(b) * r, sin(b) * r]; }); line(g, pts, 'rgba(96,48,30,.75)', 1.7); g.save(); g.translate(0.9, 1.1); line(g, pts, 'rgba(255,250,222,.8)', 0.8); g.restore(); } // the ground cracked round it
  });
  g.rotate(LEANS); g.save(); g.scale(0.93, 0.93);
  // the lip the ground was pushed up into, then the print: orange rock and violet shale, deeper where the lugs of the sole bit
  for (const shape of [SOLE, HEEL]) {
    trace(g, shape); g.strokeStyle = 'rgba(112,60,36,.5)'; g.lineWidth = 14; g.stroke(); g.save(); g.translate(-1.3, -1.7); trace(g, shape); g.strokeStyle = '#fff3d2'; g.lineWidth = 9; g.stroke(); g.restore(); trace(g, shape); g.strokeStyle = '#c48a55'; g.lineWidth = 4.4; g.stroke();
    g.save(); trace(g, shape); g.clip(); g.fillStyle = fade(g, -50, -90, 50, 90, '#6a3a58', '#8a4848', '#b5613c'); g.fillRect(-60, -95, 120, 190); for (let i = 0; i < 70; i++) poly(g, ring(5, 4 + 9 * noise(i * 3.7), i).map(([x, y]) => [x + 110 * (noise(i * 1.9) - 0.5), y + 190 * (noise(i * 5.1) - 0.5)]), ['rgba(232,140,78,.2)', 'rgba(64,28,78,.26)', 'rgba(255,190,120,.12)'][i % 3]);
    for (const [x, y, w, h] of shape === SOLE ? [[-35, -84, 18, 15], [-9, -87, 18, 15], [17, -84, 18, 15], [-49, -58, 11, 15], [38, -58, 11, 15], [-49, -6, 11, 15], [37, -6, 11, 15], [-31, 20, 16, 10], [-8, 23, 16, 9], [15, 20, 16, 10]] : [[-33, 52, 18, 27], [-9, 52, 18, 32], [15, 52, 18, 27]]) { g.beginPath(); g.roundRect(x, y, w, h, 2.5); g.fillStyle = '#35183a'; g.fill(); g.fillStyle = fade(g, 0, y, 0, y + h, 'rgba(12,2,16,.7)', 'rgba(12,2,16,0)'); g.fill(); line(g, [[x + 1, y + h + 0.5], [x + w, y + h + 0.5], [x + w + 0.5, y + 2]], 'rgba(255,196,140,.75)', 1.5); }
    if (shape === SOLE) {
      const pool = g.createRadialGradient(0, MID, 6, 0, MID, 62); pool.addColorStop(0, 'rgba(255,150,70,.55)'); pool.addColorStop(1, 'rgba(255,120,50,0)'); g.fillStyle = pool; g.fillRect(-60, -95, 120, 150);
      // sand down the edge of the print, in two thin streams that heap up, settle and are gone into its floor
      if (since < 7.4) { const pile = soft(since, 0.5, 2.6) * (1 - soft(since, 4.4, 7.4)); for (const [x0, k] of [[-26, 1], [19, 0.75]]) { const h = 21 * k * pile; poly(g, [[x0 - 17 * k, -91], [x0 + 17 * k, -91], [x0 + 15 * k, -90 + h * 0.5], [x0 + 6 * k, -90 + h * 0.95], [x0 - 3 * k, -90 + h], [x0 - 13 * k, -90 + h * 0.6]], fade(g, 0, -90, 0, -66, '#fbe3b2', '#d39c5e'), 'rgba(90,40,26,.6)', h > 1 ? 1.2 : 0.01); for (let i = 0; i < 30 * k; i++) { const u = (since - 0.4 - 2.4 * noise(i * 3 + x0)) / 0.8; if (u > 0 && u < 1) disc(g, x0 + 26 * k * (noise(i * 5 + 2) - 0.5) * (1 + u * 0.4), -88 + 30 * u * u * (0.6 + 0.6 * noise(i)), 1.2 + noise(i * 9), i % 3 ? '#ffe9b8' : '#d9a566'); } } }
    }
    g.translate(3.4, 4.4); trace(g, shape); g.strokeStyle = 'rgba(20,4,14,.5)'; g.lineWidth = 9; g.stroke(); g.restore(); trace(g, shape); g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke();
  }
  // the rings: pressed in, with gold dust at the bottom
  const path = i => { g.beginPath(); for (let q = 0; q <= 48; q++) { const p = orbit(i, q * tau / 48); if (q) g.lineTo(...p); else g.moveTo(...p); } g.closePath(); };
  for (const [dx, dy, col, w] of [[1.5, 1.9, 'rgba(255,216,160,.85)', 7], [-0.5, -0.7, '#250c1c', 7.4], [0.2, 0.3, '#a8621c', 4.4], [0.4, 0.6, '#ffc64e', 2.9], [-0.1, 0.1, '#fff2bc', 1]]) for (let i = 0; i < 3; i++) { g.save(); g.translate(dx, dy); path(i); g.strokeStyle = col; g.lineWidth = w; g.stroke(); g.restore(); }
  g.save(); g.translate(0, MID); disc(g, 1.2, 1.6, 15.5, 'rgba(255,216,160,.8)'); disc(g, 0, 0, 15, '#250c1c'); for (const [i, [x, y]] of [...ring(6, 7.4, 0.3), [0, 0]].entries()) { const c = i % 3 === 1 ? '#e23b3b' : i % 3 ? '#ffd45a' : '#f6ead0'; disc(g, x, y, 5, ball(g, x, y, 5, '#fffdf0', c, deep(c, 0.5)), INK, 1); }
  adding(g, () => { glow(g, 0, 0, 34, '#ffb04a', 0.3 + 0.35 * near); if (near > 0.02) { const k = 48, a = MEET; line(g, [[-cos(a) * k, -sin(a) * k], [cos(a) * k, sin(a) * k]], `rgba(255,232,170,${0.75 * near})`, 2); } }); g.restore();
  for (let i = 0; i < 3; i++) { if (t) for (let q = 9; q; q--) { const a = electron(i, t - q * 0.05), b = electron(i, t - (q - 1) * 0.05); adding(g, () => line(g, [a, b], `rgba(255,214,120,${0.5 * min(1, t) * (1 - q / 10)})`, 5 * (1 - q / 12))); } const [x, y] = e[i], c = ball(g, x, y, 6, '#fff', '#ffe49a', '#c47a1c'); disc(g, x + 1.4, y + 2, 5.6, 'rgba(20,4,14,.55)'); disc(g, x, y, 5.4, c, INK, 1.4); adding(g, () => glow(g, x, y, 12, '#ffc65a', 0.4)); }
  g.restore(); g.rotate(-LEANS); for (const p of PEBBLES) pebble(g, p, hop(p.d, since)); g.restore();
}

// ---------- Bioman: the little brass eye on its stalk, out of the clockwork, leaning over a flower that was a gear ----------
// It looks the flower over, looks up at whoever is there, blinks now and then, and goes back to its flower.
const TEETH = Array.from({ length: 12 }, (_, i) => [[-0.17, 74], [-0.11, 87], [0.11, 87], [0.17, 74]].map(([a, r]) => { const b = i * tau / 12 + a; return [cos(b) * r, sin(b) * r]; })).flat();
const LOOKS = [[0, 0, 1], [2.6, 0, 1], [3.5, 1, 1], [6.4, 1, 1], [7.4, 0, 1], [9, -0.5, 1], [11, 0.25, 1], [12.4, 0, 1]], BLINKS = [4.6, 10, 10.55]; // at, how far it has turned to us
const shut = s => max(...BLINKS.map(b => { const u = s - b; return u < 0 || u > 0.42 ? 0 : u < 0.13 ? u / 0.13 : u < 0.2 ? 1 : 1 - (u - 0.2) / 0.22; }));
function eye(g, x, y, r, [lx, ly], lid, t) {
  disc(g, x + 4, y + 6, r, 'rgba(6,20,16,.45)'); trace(g, ring(16, r, 0.1).map(([a, b]) => [a + x, b + y])); g.fillStyle = INK; g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
  const rim = ring(16, r, 0.1), inner = ring(16, r * 0.8, 0.1); rim.forEach((p, i) => { const q = (i + 1) % 16, a = atan2(p[1] + rim[q][1], p[0] + rim[q][0]), lit = 0.5 + 0.5 * cos(a + PI * 0.72); poly(g, [p, rim[q], inner[q], inner[i]].map(([a, b]) => [a + x, b + y]), lit > 0.5 ? light('#dca045', (lit - 0.5) * 1.5) : deep('#dca045', (0.5 - lit) * 1.1), 'rgba(50,24,4,.35)', 0.6); });
  disc(g, x, y, r * 0.8, '#1a1513', INK, 1.6); g.save(); g.beginPath(); g.arc(x, y, r * 0.77, 0, tau); g.clip(); disc(g, x, y, r * 0.77, '#3a2413'); for (let i = 0; i < 24; i++) { const a = i * tau / 24; line(g, [[x + cos(a) * r * 0.69, y + sin(a) * r * 0.69], [x + cos(a) * r * 0.76, y + sin(a) * r * 0.76]], '#e0a84a', 1.1); }
  const ix = x + lx * r * 0.2, iy = y + ly * r * 0.2, R = r * 0.6; disc(g, ix, iy, R, INK); const s = g.createRadialGradient(ix, iy, R * 0.3, ix, iy, R); for (const [u, c] of [[0, '#ffe9a0'], [0.35, '#ffb52e'], [0.75, '#e8721a'], [1, '#7a2c0a']]) s.addColorStop(u, c); disc(g, ix, iy, R * 0.95, s);
  for (let i = 0; i < 44; i++) { const a = i * tau / 44 + 0.1 * noise(i), r0 = R * (0.44 + 0.1 * noise(i * 3)), r1 = R * (0.66 + 0.28 * noise(i * 5)); line(g, [[ix + cos(a) * r0, iy + sin(a) * r0], [ix + cos(a) * r1, iy + sin(a) * r1]], ['rgba(255,244,180,.85)', 'rgba(150,46,10,.6)', 'rgba(255,208,90,.8)'][i % 3], 1.3); }
  disc(g, ix, iy, R * (0.46 + 0.03 * sin(t * 1.1)), '#120a08', '#4a1a06', 1.2); disc(g, ix - R * 0.3, iy - R * 0.36, R * 0.2, '#fff'); disc(g, ix + R * 0.3, iy + R * 0.3, R * 0.09, 'rgba(255,255,255,.85)');
  // two brass lids, rivets and all
  const rest = 0.09, open = r * 0.78 * (1 - max(lid, rest)); for (const side of [-1, 1]) { const edge = y + side * open * (side < 0 ? 1 : 1.06); g.beginPath(); g.moveTo(x - r, y + side * r); g.lineTo(x - r, edge); g.quadraticCurveTo(x, edge + side * open * 0.35, x + r, edge); g.lineTo(x + r, y + side * r); g.closePath(); g.fillStyle = fade(g, 0, y - r, 0, y + r, '#fff0b4', '#d9a13c', '#8a5a16'); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); }
  const shade = g.createRadialGradient(x, y, r * 0.45, x, y, r * 0.78); shade.addColorStop(0, 'rgba(0,0,0,0)'); shade.addColorStop(1, 'rgba(20,6,0,.5)'); g.fillStyle = shade; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore();
  g.beginPath(); g.arc(x, y, r * 0.66, PI * 1.08, PI * 1.5); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = r * 0.08; g.stroke(); for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; disc(g, x + cos(a) * r * 0.895, y + sin(a) * r * 0.895, r * 0.05, '#fff0c0', INK, 0.8); }
}
// The flower: a ring of folded petals round a pollen hub, seen a little from above. turn: as slowly as the last gear.
function flower(g, x, y, r, turn) {
  const n = 9, lie = 0.8; disc(g, x + 3, y + 7, r * 0.84, 'rgba(6,20,16,.4)');
  for (const [k, off, far] of [[1, 0, true], [0.74, 0.5, false]]) { const order = Array.from({ length: n }, (_, i) => turn + (i + off) * tau / n).sort((a, b) => sin(a) - sin(b)); for (const a of order) { const at = (b, q) => [x + cos(a + b) * r * k * q, y + sin(a + b) * r * k * q * lie], tip = at(0, 1.02), lit = 0.5 - 0.5 * sin(a + 0.9); poly(g, [at(-0.1, 0.2), at(-0.36, 0.72), at(-0.2, 0.93), tip, at(0, 0.2)], light(far ? '#4f86dc' : '#7fb2f2', 0.1 + 0.45 * lit), INK, 1.7); poly(g, [at(0.1, 0.2), at(0.36, 0.72), at(0.2, 0.93), tip, at(0, 0.2)], deep(far ? '#3f72c8' : '#6a9fe6', 0.22 - 0.2 * lit), INK, 1.7); line(g, [at(0, 0.3), at(0, 0.94)], 'rgba(232,246,255,.75)', 1.1); } }
  g.beginPath(); g.ellipse(x, y - 1, r * 0.3, r * 0.3 * lie, 0, 0, tau); g.fillStyle = ball(g, x, y - 2, r * 0.3, '#ffe9a0', '#e59a22', '#8a4a10'); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); for (let i = 0; i < 16; i++) { const a = i * 2.4 + turn, q = r * 0.26 * sqrt((i + 0.5) / 16); disc(g, x + cos(a) * q, y - 1 + sin(a) * q * lie, 1.5, i % 2 ? '#7a3c0c' : '#ffe08a'); }
}
function bioman(g, t) {
  const T = 13, s = t % T, at = LOOKS.findLastIndex(l => s >= l[0]), a = LOOKS[at], b = LOOKS[at + 1] ?? [T, 0, 1], us = a[1] + (b[1] - a[1]) * soft(s, a[0], b[0]), sway = 2.2 * sin(t * 0.8) * min(1, t), lean = 3.5 * us;
  plate(g, c => trace(c, TEETH), 8, ['#a9d96a', '#3f9a72', '#236a5e', '#103a3c'], () => { // the last gear: a dial, with the double helix of the key across it
    for (let i = 0; i < 60; i++) { const q = i * tau / 60; line(g, [[cos(q) * (i % 5 ? 64 : 59), sin(q) * (i % 5 ? 64 : 59)], [cos(q) * 68, sin(q) * 68]], 'rgba(220,255,170,.55)', i % 5 ? 1 : 2.2); } g.save(); g.rotate(-0.62); for (let x = -66; x < 67; x += 8.25) { const y = 15 * sin(x * 0.095); line(g, [[x, y], [x, -y]], 'rgba(216,246,140,.3)', 2); } for (const k of [-1, 1]) line(g, Array.from({ length: 34 }, (_, i) => [-66 + i * 4, k * 15 * sin((-66 + i * 4) * 0.095)]), 'rgba(216,246,140,.5)', 3.4); g.restore();
  });
  // the stem comes up from under the gear's edge, with two leaves
  const fx = 27 + 0.6 * sin(t * 0.7) * min(1, t), fy = 50; line(g, [[14, 101], [20, 84], [fx, fy + 8]], INK, 8); line(g, [[14, 101], [20, 84], [fx, fy + 8]], '#5fae3c', 4.6); const leaf = (x, y, l, q) => { g.save(); g.translate(x, y); g.rotate(q); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.45, -l * 0.42, l, 0); g.quadraticCurveTo(l * 0.5, l * 0.32, 0, 0); g.fillStyle = fade(g, 0, -l * 0.3, 0, l * 0.3, '#a8dc5a', '#3f8f3a'); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); line(g, [[2, 0], [l * 0.85, 0]], 'rgba(20,70,30,.7)', 1.2); g.restore(); }; leaf(17, 93, 36, PI + 0.22); leaf(18, 92, 40, -0.12);
  // the stalk: dark segments and brass rings, out of a socket, up and over
  const ex = 16 + sway + lean, ey = -52 + 0.6 * sway - 2 * us, P0 = [-66, 82], P1 = [-88, -30], P2 = [-52, -98], P3 = [ex - 21, ey - 27], on = u => { const v = 1 - u; return [0, 1].map(k => v * v * v * P0[k] + 3 * v * v * u * P1[k] + 3 * v * u * u * P2[k] + u * u * u * P3[k]); }, many = 30, pts = Array.from({ length: many + 1 }, (_, i) => on(i / many));
  disc(g, P0[0], P0[1], 17, INK); disc(g, P0[0], P0[1], 15, ball(g, P0[0], P0[1], 15, '#fff3c4', '#d9a13c', '#6e4511')); disc(g, P0[0], P0[1] - 1, 9.5, '#1d1a1c', INK, 1.4);
  g.save(); g.translate(4, 5); line(g, pts, 'rgba(6,20,16,.4)', 13); g.restore(); g.lineCap = 'butt'; line(g, pts, INK, 15.5); g.lineCap = 'round'; for (let i = 0; i < many; i++) { const p = pts[i], q = pts[i + 1], gold = i % 5 === 3, n = [q[1] - p[1], p[0] - q[0]], l = hypot(...n), nx = n[0] / l, ny = n[1] / l, w = gold ? 7.6 : 6; poly(g, [[p[0] - nx * w, p[1] - ny * w], [q[0] - nx * w, q[1] - ny * w], [q[0] + nx * w, q[1] + ny * w], [p[0] + nx * w, p[1] + ny * w]], gold ? fade(g, p[0] - nx * w, p[1] - ny * w, p[0] + nx * w, p[1] + ny * w, '#fff3c4', '#dca63e', '#7a4e12') : fade(g, p[0] - nx * w, p[1] - ny * w, p[0] + nx * w, p[1] + ny * w, '#7d8a98', '#39424e', '#171b22'), INK, 1.5); }
  flower(g, fx, fy, 37, 0.05 + t * 0.07); adding(g, () => glow(g, fx, fy - 6, 30, '#ffd88a', 0.14 * (1 - us)));
  const look = [(1 - us) * 0.34 + us * -0.06, (1 - us) * 0.95 + us * 0.06]; eye(g, ex, ey, 39, look, shut(s), t);
}

// By the season's id. To add one: its drawing above, and a line here saying what it is.
export const MEDAL = {
  denziman: { what: 'The bulb that the last spark hopped into', draw: denziman },
  sunvulcan: { what: 'The forge island at dawn, with every mirror on the sun', draw: sunvulcan },
  'goggle-v': { what: 'A cup for the gymnast, with one foot over the line', draw: goggleV },
  dynaman: { what: 'The footprint in the quarry, and the atom pressed into it', draw: dynaman },
  bioman: { what: 'The little brass eye, minding its flower', draw: bioman },
};

export function drawMedal(g, id, t = 0, shadow = false) { plain = shadow; g.lineCap = g.lineJoin = 'round'; MEDAL[id].draw(g, t); plain = false; }
