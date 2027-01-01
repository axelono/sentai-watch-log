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
const adding = (g, f) => { g.save(); g.globalCompositeOperation = 'lighter'; f(); g.restore(); };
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
  for (let i = 0; i < 12; i++) { const a = -PI / 2 + i * tau / 12, pts = [at3(a, 9, 15)]; for (const [r, h] of [...STEPS].reverse()) pts.push(at3(a, r - 4, h), at3(a, r + 1, max(0, h - 5))); line(g, pts, '#3a1c0a', 4); line(g, pts, '#f0a22e', 2.4); line(g, pts, '#fff0a8', 1); if (t) for (const q of [0, 0.5]) { const u = (t * 0.16 + q + i * 0.083) % 1, [x, y] = along(pts, u); adding(g, () => glow(g, x, y, 6, '#ffe08a', 0.8 * sin(PI * u))); } }
  adding(g, () => glow(g, 0, -6, 46, '#ff9a34', 0.34 + 0.2 * all)); g.restore();
  const set = []; for (let i = 0; i < 12; i++) { const a = -PI / 2 + (i + 0.5) * tau / 12; set.push([at3(a, 56, 1), 9.6, wave(i, 12, 0)], [at3(a, 40, 6), 6, wave(i, 12, 0.5)]); } set.sort((a, b) => a[0][1] - b[0][1]);
  const beams = () => adding(g, () => { for (const [[x, y], r, full] of set) { const h = part(full, 0.6, 1); line(g, [[x, y], [0, -40]], `rgba(255,206,96,${0.2 * h})`, r * 0.55); } });
  const tower = () => { poly(g, [[-13, -3], [-8.5, -29], [8.5, -29], [13, -3], [6, 0.5], [-6, 0.5]], fade(g, -13, 0, 13, 0, '#e07a4c', '#b04426', '#5a1f16'), INK, 1.8); for (const y of [-9, -16, -23]) line(g, [[-12 + (-3 - y) * 0.17, y], [12 - (-3 - y) * 0.17, y]], 'rgba(60,16,10,.55)', 1); poly(g, [[-11, -28], [11, -28], [9.5, -33], [-9.5, -33]], '#5b6a80', INK, 1.4); disc(g, 0, -12, 2.6, '#ffe08a', INK, 1); };
  const wheel = () => { const turn = t * 0.12; g.save(); g.translate(0, -41); g.scale(1, 0.74); trace(g, ring(24, i => i % 2 ? 17 : 23.5, turn)); g.fillStyle = brass(g, 20); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); const s = g.createRadialGradient(0, 0, 0, 0, 0, 16); s.addColorStop(0, '#fffbe0'); s.addColorStop(0.5, light('#ffb83a', 0.45 * all)); s.addColorStop(1, '#c8701c'); disc(g, 0, 0, 15, s, '#5a2a08', 1.3); for (let i = 0; i < 6; i++) { const a = turn + i * tau / 6; line(g, [[cos(a) * 5, sin(a) * 5], [cos(a) * 15, sin(a) * 15]], 'rgba(120,58,8,.7)', 1.4); } g.restore(); adding(g, () => { glow(g, 0, -41, 20 + 20 * all, '#ffcf6a', 0.35 + 0.5 * all); }); };
  let up = false; for (const [p, r, full] of set) { if (!up && p[1] > -2) { tower(); up = true; } mirror(g, p, r, full, 0.72 * part(full, 0.45, 1)); } beams(); wheel();
}

export const MEDAL = {
  denziman: { what: 'The bulb that the last spark hopped into', draw: denziman },
  sunvulcan: { what: 'The forge island at dawn, with every mirror on the sun', draw: sunvulcan },
};
