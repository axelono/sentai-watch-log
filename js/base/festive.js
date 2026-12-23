// The base dressed up for a holiday: which pieces are up comes from js/holidays.js, how they look is here.
// Every piece is painted once and laid down as a picture. The only thing that moves is two sets of bulbs that breathe in
// turn, slowly and never dark, by laying the same two pictures over at a changing strength; Pause motion holds them still.
import { K, noise, rgba, light, deep, fade, line, poly, disc } from './engine.js';
import { hazard, blot, plateFont, couple, FRAME } from './props.js';
import { piecesOn, newYear, asked } from '../holidays.js';

const BULBS = ['#ff4b3e', '#ffd23f', '#3fa7ff', '#54d66a', '#ff7ac0']; // the five, in the header's order of lamps
const fixed = asked(location.search);
let at = -1, up = new Set(), day = null;
const pieces = () => { const now = performance.now(); if (at < 0 || now - at > 60000) { at = now; day = fixed || new Date(); up = piecesOn(day); } return up; };

const breath = (e, i) => e.still ? 0.8 : 0.62 + 0.38 * Math.sin(e.t * 0.9 + i * Math.PI);
function lamp(g, x, y, r, col, lit) {
  if (lit) { K.glow(g, x, y, r * 4.4, col, 0.85); disc(g, x, y, r, rgba(col, 0.6)); disc(g, x - r * 0.2, y - r * 0.25, r * 0.4, 'rgba(255,255,255,.75)'); return; }
  g.fillStyle = '#1d2a20'; g.fillRect(x - r * 0.42, y - r * 1.75, r * 0.84, r * 0.9);
  disc(g, x, y, r, fade(g, x - r, y - r, x + r, y + r, light(col, 0.25), col, deep(col, 0.35)));
}
// A strand is a picture of the wire with its bulbs, and two of the light on every other bulb.
function strand(c, e, name, z, box, bulbs, wire) {
  e.layer(c, name, z, box, g => { wire(g); for (const b of bulbs) lamp(g, ...b, false); });
  for (const i of [0, 1]) e.layer(c, name + 'lit' + i, z, box, g => bulbs.forEach((b, j) => { if (j % 2 === i) lamp(g, ...b, true); }), { mode: 'lighter', alpha: breath(e, i) });
}
// Swags between hooks from x0 to x1, hung at y (down is positive), drop deep; skip leaves out what would cover a sign.
function swags(x0, x1, y, { wide, drop, gap, r, skip = () => false }) {
  const n = Math.max(1, Math.round((x1 - x0) / wide)), w = (x1 - x0) / n, hang = x => { const u = ((x - x0) / w) % 1; return y + drop * 4 * u * (1 - u); }, bulbs = [];
  const count = Math.floor((x1 - x0) / gap);
  for (let i = 0; i < count; i++) { const x = x0 + (i + 0.5) * (x1 - x0) / count; if (!skip(x)) bulbs.push([x, hang(x) + r * 1.5, r, BULBS[i % 5]]); }
  const wire = g => {
    const runs = [[]]; for (let x = x0; x <= x1; x += 4) if (!skip(x)) runs.at(-1).push([x, hang(x)]); else if (runs.at(-1).length) runs.push([]);
    for (const pts of runs) if (pts.length > 1) { line(g, pts, '#14301d', 2.2); line(g, pts.map(([x, q]) => [x, q - 0.7]), 'rgba(130,190,130,.5)', 0.7); }
    for (let i = 0; i <= n; i++) if (!skip(x0 + i * w)) disc(g, x0 + i * w, y, 2.2, '#c9ced4');
  };
  return { bulbs, wire };
}

// Along the front of the slab under every room, the one place no panel ever covers. from and to mark the slab's own sign.
export function slabLights(c, e, from, to) {
  if (!pieces().has('lights')) return;
  const h = e.slab, half = e.open, full = e.full, r = full ? 4.2 : 3.6;
  const { bulbs, wire } = swags(-half, half, 3, { wide: full ? 150 : 84, drop: h * 0.42, gap: full ? 25 : 17, r, skip: x => x > from - 6 && x < to + 6 });
  strand(c, e, 'festoon', 0, [-half, -h - e.rise - 12, half, 14 - e.rise], bulbs.map(([x, y, ...b]) => [x, y + e.rise, ...b]), g => { g.save(); g.translate(0, e.rise); wire(g); g.restore(); });
}

// The hangar: a strand over the top of the bay, and a tree beside the robot with whatever the day puts under it.
export function hangarFestive(c, e, { half, top, full, stage }) {
  const p = pieces();
  if (p.has('lights')) {
    const y = top * (full ? 0.8 : 0.845), r = full ? 6 : 5, w = e.open;
    const { bulbs, wire } = swags(-w, w, 0, { wide: full ? 260 : 138, drop: full ? 44 : 26, gap: full ? 34 : 22, r });
    strand(c, e, 'strand', 36, [-w, y - 90, w, y + 30], bulbs.map(([x, q, ...b]) => [x, q - y, ...b]), g => { g.save(); g.translate(0, -y); wire(g); g.restore(); });
  }
  if (p.has('mistletoe')) mistletoe(c, e, e.open * (full ? -0.66 : -0.45), full ? 60 : 24, full ? 110 : 92);
  if (!p.has('tree')) return;
  const x = full ? half * 0.07 : e.open * 0.68, z = full ? 70 : 30, tall = full ? 210 : 158;
  tree(c, e, x, z, tall, stage);
  if (p.has('presents')) e.layer(c, 'presents', z - 10, [x - tall * 0.42, -8, x + tall * 0.42, tall * 0.24], g => presents(g, x, tall));
  if (p.has('boots')) e.layer(c, 'boots', z - 14, [x - tall * 0.62, -8, x + tall * 0.42, tall * 0.26], g => boots(g, x - tall * 0.08, tall));
}

function tree(c, e, x, z, h, stage) {
  const w = h * 0.36, box = [x - w - 14, -6, x + w + 14, h * 1.14], bulbs = [];
  // tiers from the bottom up: [foot, tip, half width], as parts of the height
  const tiers = [[0.13, 0.46, 1], [0.3, 0.62, 0.82], [0.47, 0.78, 0.62], [0.63, 0.97, 0.43]];
  tiers.forEach(([y, , k], i) => { const n = 5 - i; for (let q = 0; q < n; q++) { const u = n > 1 ? q / (n - 1) * 2 - 1 : 0; bulbs.push([x + u * w * k * 0.8, -h * (y + 0.035 + 0.05 * (1 - u * u) * -1 + 0.05), h * 0.021, BULBS[(q + i * 2) % 5]]); } });
  blot(c, e, x, 0, z, w * 1.1, 0.55);
  strand(c, e, 'tree', z, box, bulbs, g => {
    // an oil drum for a pot while the base is a cave, a clean steel tub once it isn't
    const pw = w * 0.36, ph = h * 0.14, metal = stage < 2 ? '#a2492b' : '#93a4b2';
    g.fillStyle = '#4b321c'; g.fillRect(x - w * 0.08, -h * 0.2, w * 0.16, h * 0.1);
    g.fillStyle = fade(g, x - pw, 0, x + pw, 0, deep(metal, 0.3), light(metal, 0.25), metal, deep(metal, 0.5)); g.fillRect(x - pw, -ph, pw * 2, ph);
    for (const q of [1, 0.52, 0.06]) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x - pw - 1.5, -ph * q, pw * 2 + 3, 3); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x - pw - 1.5, -ph * q - 1.2, pw * 2 + 3, 1.2); }
    if (stage) hazard(g, x - pw, -ph * 0.36, pw * 2, ph * 0.22, '#ffcf3a');
    tiers.forEach(([y0, y1, k], i) => {
      const W = w * k, a = -h * y0, b = -h * y1, n = 9, hem = [];
      for (let q = 0; q <= n * 2; q++) { const u = q / n - 1; hem.push([x + u * W, a - h * 0.05 * u * u * 1.2 + (q % 2 ? h * 0.026 : 0)]); }
      poly(g, hem.map(([px, py]) => [px, py + h * 0.02]).concat([[x, b]]), 'rgba(4,18,10,.5)');
      poly(g, [...hem, [x + W * 0.12, b], [x - W * 0.12, b]], fade(g, x - W, a, x + W, b, '#174f2c', '#2f8a48', '#1f6a38', '#103c22'));
      for (let q = 0; q < 26; q++) { const u = noise(q * 3 + i) * 2 - 1, v = noise(q * 5 + i * 7), px = x + u * W * (1 - v) * 0.86, py = a + (b - a) * v; line(g, [[px, py], [px + u * h * 0.03, py + h * 0.03]], q % 3 ? 'rgba(150,222,140,.42)' : 'rgba(6,32,16,.5)', 1.3); }
      // a ribbon across each tier
      line(g, Array.from({ length: 13 }, (_, q) => { const u = q / 6 - 1; return [x + u * W * 0.72, a - h * 0.085 + h * 0.03 * (1 - u * u)]; }), '#e8b93c', h * 0.012);
    });
    // the star on top is the base's own gold V
    const sy = -h * 1.02, s = h * 0.075; K.glow(g, x, sy, s * 2.2, '#ffd76a', 0.85);
    poly(g, [[-1, -0.7], [0, 0.05], [1, -0.7], [0.72, 0.2], [0, 1], [-0.72, 0.2]].map(([a, b]) => [x + a * s, sy + b * s]), fade(g, 0, sy - s, 0, sy + s, '#fff6cc', '#ffc93a', '#b9780e'), '#5a3806', 1.6);
  });
}
// Two of the crew kiss under a sprig of mistletoe hung from a post wound with the same lights, on the other side of the
// robot from the tree. h is how tall they are. Only a small heart moves: it drifts up and fades, one at a time.
function heart(c, x, y, s, a) {
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, 0.95); c.bezierCurveTo(-1.5, -0.1, -0.95, -1.15, 0, -0.42); c.bezierCurveTo(0.95, -1.15, 1.5, -0.1, 0, 0.95);
  c.fillStyle = '#ff4f6d'; c.fill(); c.lineWidth = 0.16; c.strokeStyle = '#ffe3e8'; c.stroke(); c.restore();
}
function mistletoe(c, e, x, z, h) {
  const post = x - h * 0.6, top = h * 1.72, bar = h * 0.09, bulbs = [];
  for (let i = 0; i < 6; i++) bulbs.push([post + bar * (i % 2 ? 1.1 : -0.1), -h * (0.28 + i * 0.22), h * 0.032, BULBS[i % 5]]);
  for (let i = 0; i < 4; i++) bulbs.push([post + h * (0.24 + i * 0.2), -top + bar * (i % 2 ? 1.15 : 0.5), h * 0.032, BULBS[(i + 1) % 5]]);
  strand(c, e, 'post', z + 6, [post - h * 0.2, -4, x + h * 0.5, top + h * 0.14], bulbs, g => {
    const wood = (px, py, w, q) => { g.fillStyle = fade(g, px, py, q ? px + w : px, q ? py : py + bar, '#b98a55', '#8a5f34', '#4e3218'); g.fillRect(px, py, w, q || bar); };
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(post - h * 0.12, -3, h * 0.34, 6);
    wood(post, -top, bar, top); wood(post - bar * 0.6, -top, h * 1.0); line(g, [[post + bar * 0.6, -top + h * 0.3], [post + h * 0.3, -top + bar]], '#7a5229', bar * 0.6);
    const wire = Array.from({ length: 40 }, (_, i) => [post + bar * (0.5 + 0.75 * Math.sin(i * 0.9)), -h * 0.1 - i * (top - h * 0.12) / 40]); line(g, wire, '#14301d', 1.8);
    // the sprig: a red bow, paired leaves, white berries
    const X = x + h * 0.02, Y = -top + bar, s = h * 0.13;
    line(g, [[X, Y], [X, Y + s * 0.7]], '#c9252f', 2);
    K.glow(g, X, Y + s * 1.4, s * 2.4, '#d8ffb0', 0.35);
    for (const [a, k] of [[-1.15, 1.25], [1.15, 1.25], [-0.62, 1.5], [0.62, 1.5], [-0.12, 1.45], [0.2, 1.2]]) { g.save(); g.translate(X, Y + s * 0.75); g.rotate(-a); g.beginPath(); g.ellipse(0, s * k * 0.55, s * 0.27, s * k * 0.58, 0, 0, Math.PI * 2); g.fillStyle = fade(g, -s * 0.3, 0, s * 0.3, 0, '#8fd35c', '#3f9440', '#1f5c2a'); g.fill(); g.strokeStyle = '#123a1a'; g.lineWidth = 0.9; g.stroke(); g.restore(); }
    for (const [a, b] of [[-0.3, 1.1], [0.32, 1.15], [0, 1.5], [0.05, 0.98]]) { disc(g, X + a * s, Y + b * s, s * 0.21, '#b9c4b0'); disc(g, X + a * s - s * 0.04, Y + b * s - s * 0.05, s * 0.16, '#ffffff'); }
    for (const q of [-1, 1]) poly(g, [[X, Y + s * 0.6], [X + q * s * 0.85, Y + s * 0.15], [X + q * s * 0.8, Y + s * 0.95]], '#e2303a', '#7c1118', 1);
  });
  const two = couple();
  if (!two) return;
  blot(c, e, x, 0, z, h * 0.36, 0.5);
  e.cut(c, two, x, 0, z, h * FRAME.tall, { foot: FRAME.foot, w: h * FRAME.tall * two.width / two.height });
  const u = e.still ? 0.45 : e.t / 5.5 % 1, q = e.at(x + h * (0.3 + 0.05 * Math.sin(u * 5)), h * (1.02 + 0.34 * u), z - 2);
  heart(c, q[0], q[1], h * 0.085 * e.s(z) * (0.75 + 0.35 * u), Math.min(1, u * 5, (1 - u) * 3));
}
function presents(g, x, h) {
  [[-0.27, 0.15, 0.13, 0, 1], [0.24, 0.17, 0.15, 2, 1], [-0.09, 0.13, 0.1, 3, 4], [0.1, 0.12, 0.085, 4, 1]].forEach(([dx, w, t, col, bow]) => {
    const X = x + dx * h, W = w * h, T = t * h, a = BULBS[col], b = BULBS[bow];
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(X - W / 2 + 3, -2, W, 5);
    g.fillStyle = fade(g, X - W / 2, 0, X + W / 2, 0, light(a, 0.22), a, deep(a, 0.4)); g.fillRect(X - W / 2, -T, W, T);
    g.fillStyle = deep(a, 0.12); g.fillRect(X - W / 2 - 1.5, -T - 1, W + 3, T * 0.24); g.fillStyle = b; g.fillRect(X - W * 0.09, -T - 1, W * 0.18, T + 1);
    for (const s of [-1, 1]) poly(g, [[X, -T], [X + s * W * 0.3, -T - h * 0.045], [X + s * W * 0.34, -T - h * 0.008]], b, deep(b, 0.4), 1);
  });
}
// On the eve of Three Kings, shoes go out with grass for the camels: five work boots, one for each colour.
function boots(g, x, h) {
  BULBS.forEach((col, i) => {
    const X = x + (i - 2) * h * 0.165, s = h * 0.085;
    for (let q = 0; q < 7; q++) line(g, [[X - s * 0.45 + q * s * 0.12, -s * 1.7], [X - s * 0.75 + q * s * 0.24, -s * (2.3 + 0.6 * noise(q + i * 3))]], q % 2 ? '#7fd24e' : '#4c9a34', 1.8);
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(X - s * 0.7, -2, s * 1.9, 5);
    poly(g, [[-0.55, 0], [-0.55, 1.8], [0.45, 1.8], [0.45, 0.85], [1.05, 0.62], [1.15, 0]].map(([a, b]) => [X + a * s, -b * s]), fade(g, X - s, 0, X + s, 0, light(col, 0.15), col, deep(col, 0.4)), 'rgba(0,0,0,.55)', 1.2);
    g.fillStyle = '#1b1d22'; g.fillRect(X - s * 0.62, -s * 0.2, s * 1.84, s * 0.24); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(X - s * 0.55, -s * 1.8, s, s * 0.2);
  });
}

// The roof: the coming year in lit figures along the back edge.
export function roofFestive(c, e) {
  if (!pieces().has('year')) return;
  const text = String(newYear(day)), size = e.full ? 104 : 60, w = size * 2.6, x = e.full ? 0 : e.open * 0.12, y = e.full ? 40 : 30;
  e.layer(c, 'year' + text, 60, [x - w / 2 - 20, 0, x + w / 2 + 20, y + size * 1.15], g => {
    for (const s of [-0.36, 0.36]) line(g, [[x + s * w, 0], [x + s * w, -y - size * 0.5]], '#3a4048', 5);
    g.fillStyle = '#171a20'; g.fillRect(x - w / 2, -y - size * 0.98, w, size * 1.02); g.strokeStyle = '#ffcf3a'; g.lineWidth = 2.4; g.strokeRect(x - w / 2, -y - size * 0.98, w, size * 1.02);
    g.font = plateFont(size); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    [...text].forEach((n, i) => { const col = BULBS[[0, 1, 2, 3][i]], X = x + (i - 1.5) * w * 0.222 - size * 0.05; K.glow(g, X, -y - size * 0.46, size * 0.5, col, 0.55); g.fillStyle = light(col, 0.35); g.fillText(n, X, -y - size * 0.13); });
  });
}
