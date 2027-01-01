// What goes up for the Three Kings, January 5 and 6, drawn in code: the crew's work boots, the camels' water and hay, the
// lanterns and the rosca. Each is painted about its foot at (0, 0), up negative, m pixels to one of its own units, and
// fetched with kings.js on those two days only.
import { K, tau, noise, light, deep, fade, line, poly, disc } from './engine.js';

export const FIVE = ['#ff4b3e', '#ffd23f', '#3fa7ff', '#54d66a', '#ff7ac0'];
const INK = '#1a0f09';
const at = (g, x, y, a, m, draw) => { g.save(); g.translate(x, y); if (a) g.rotate(a); g.scale(m, m); draw(); g.restore(); };
const curve = (g, pts) => { g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) if (p.length === 2) g.lineTo(...p); else if (p.length === 4) g.quadraticCurveTo(...p); else g.bezierCurveTo(...p); };
const ink = (g, pts, col, w) => { curve(g, pts); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
const stitch = (g, pts, col, w = 0.035) => { g.save(); g.setLineDash([0.075, 0.065]); ink(g, pts, col, w); g.restore(); };
const star = (g, x, y, r, col, n = 5, inner = 0.42, a = -Math.PI / 2) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const q = a + i * Math.PI / n, R = i % 2 ? r * inner : r; g.lineTo(x + Math.cos(q) * R, y + Math.sin(q) * R); } g.closePath(); g.fillStyle = col; g.fill(); };

// ---------- the boots ----------
// Five of the crew's own, one for each colour and no two alike: dyed leather worn pale where the work is done. tall is
// the shaft's height; what is in them (grass, or a present) comes out from behind the front edge.
const BOOTS = [
  { col: '#c93a2b', tall: 2.25, lean: -0.02, lace: '#f2e2b8', loose: 1 },
  { col: '#dd9f22', tall: 1.95, lean: 0.03, lace: '#4a2c14', steel: 1 },
  { col: '#3072b8', tall: 2.4, lean: 0, lace: '#dfe6ea', straps: 1 },
  { col: '#3e8f4e', tall: 2.05, lean: -0.045, lace: '#e9c46a', fleece: 1 },
  { col: '#d8618f', tall: 1.85, lean: 0.02, lace: '#fff3e0', bow: 1 },
];
export function boot(g, x, y, m, i, { fill = null, turn = 0, shade = true } = {}) {
  const B = BOOTS[i], H = B.tall, c = B.col, hide = fade(g, -0.62, 0, 1.3, 0, deep(c, 0.5), deep(c, 0.06), light(c, 0.2), deep(c, 0.14), deep(c, 0.42));
  if (shade) { g.save(); g.translate(x + 0.3 * m, y); g.scale(1, 0.15); g.beginPath(); g.arc(0, 0, 1.35 * m, 0, tau); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill(); g.restore(); }
  at(g, x, y, B.lean + turn, m, () => {
    // inside: the back of the collar and the dark of the leg, then whatever is in it
    g.beginPath(); g.ellipse(-0.06, -H, 0.53, 0.15, 0.05, 0, tau); g.fillStyle = fade(g, 0, -H - 0.15, 0, -H + 0.15, deep(c, 0.45), '#150b07'); g.fill(); g.strokeStyle = INK; g.lineWidth = 0.07; g.stroke();
    // the tongue, standing up behind the laces
    poly(g, [[0.1, -H + 0.1], [0.2, -H - 0.34], [0.34, -H - 0.42], [0.52, -H - 0.3], [0.5, -H + 0.16]], fade(g, 0.1, 0, 0.55, 0, deep(c, 0.3), light(c, 0.12), deep(c, 0.25)), INK, 0.06);
    fill?.(g, H, i);
    // the sole: heel block, arch and a toe that has walked itself upwards
    curve(g, [[-0.68, -0.34], [-0.7, -0.02], [-0.66, 0], [-0.08, 0], [-0.03, -0.12], [0.2, -0.13], [0.3, 0], [1.16, 0], [1.44, -0.02, 1.48, -0.34]]); g.closePath(); g.fillStyle = fade(g, 0, -0.34, 0, 0, '#5d4a3a', '#33261d', '#150e0a'); g.fill(); g.strokeStyle = INK; g.lineWidth = 0.06; g.stroke();
    for (const q of [-0.56, -0.38, -0.2, 0.42, 0.6, 0.78, 0.96, 1.14]) line(g, [[q, -0.11], [q, 0.01]], 'rgba(0,0,0,.6)', 0.06);
    line(g, [[-0.66, -0.27], [1.42, -0.27]], '#c9a06a', 0.07); stitch(g, [[-0.62, -0.27], [1.4, -0.27]], '#fff0cf', 0.03);
    // the upper: up the heel, over the collar, down the front, along the instep to the toe
    const upper = () => { curve(g, [[-0.62, -0.31], [-0.7, -0.68, -0.52, -1.02], [-0.44, -1.3, -0.52, -H * 0.72], [-0.6, -H], [-0.06, -H + 0.24, 0.48, -H + 0.02], [0.42, -H * 0.7, 0.44, -1.38], [0.52, -1.08, 0.82, -1.0], [1.4, -0.94, 1.42, -0.31]]); g.closePath(); };
    upper(); g.fillStyle = hide; g.fill(); g.save(); g.clip();
    g.fillStyle = fade(g, 0, -H, 0, -0.2, 'rgba(255,240,210,.16)', 'rgba(255,240,210,0)', 'rgba(20,6,0,.42)'); g.fillRect(-1, -H - 0.2, 3, H + 0.2);
    // light down the shaft and over the toe
    ink(g, [[-0.14, -H + 0.3], [-0.05, -1.5, -0.12, -1.1]], 'rgba(255,244,222,.34)', 0.17); g.beginPath(); g.ellipse(1.0, -0.74, 0.26, 0.1, 0.3, 0, tau); g.fillStyle = 'rgba(255,246,228,.5)'; g.fill();
    // creases where the ankle and the toes bend
    for (const [a, b, d, f] of [[-0.5, -1.2, 0.36, -1.28], [-0.48, -1.04, 0.42, -1.12], [0.55, -0.98, 0.72, -0.56], [0.72, -0.97, 0.86, -0.62]]) { ink(g, [[a, b], [(a + d) / 2, (b + f) / 2 + 0.13, d, f]], 'rgba(20,6,0,.5)', 0.06); ink(g, [[a, b + 0.06], [(a + d) / 2, (b + f) / 2 + 0.2, d, f + 0.06]], 'rgba(255,240,215,.28)', 0.035); }
    // heel piece and toe cap, each stitched on
    curve(g, [[-0.8, -0.2], [-0.8, -1.02], [-0.3, -0.98, -0.16, -0.28]]); g.closePath(); g.fillStyle = 'rgba(30,10,0,.25)'; g.fill(); stitch(g, [[-0.6, -0.99], [-0.34, -0.9, -0.2, -0.3]], 'rgba(255,238,205,.75)');
    if (B.steel) { curve(g, [[0.98, -1.05], [0.86, -0.7, 0.96, -0.3], [1.5, -0.3], [1.5, -1.05]]); g.closePath(); g.fillStyle = fade(g, 1, -0.95, 1.3, -0.3, '#f4f7f8', '#aab4ba', '#5d676e'); g.fill(); ink(g, [[0.98, -1.0], [0.86, -0.7, 0.96, -0.3]], deep(c, 0.5), 0.06); ink(g, [[1.08, -0.8], [1.22, -0.76, 1.28, -0.6]], '#ffffff', 0.06); }
    else { stitch(g, [[0.86, -1.02], [0.74, -0.66, 0.86, -0.3]], 'rgba(255,238,205,.8)'); for (let q = 0; q < 7; q++) disc(g, 1.0 + 0.36 * noise(q * 3 + i), -0.42 - 0.34 * noise(q * 5 + i), 0.03 + 0.035 * noise(q + i), 'rgba(255,232,196,.42)'); }
    // oil, and dust from the floor
    disc(g, -0.28 + 0.1 * (i % 3), -1.6 - 0.1 * (i % 2), 0.1, 'rgba(20,8,2,.3)'); disc(g, -0.16 + 0.1 * (i % 3), -1.46, 0.055, 'rgba(20,8,2,.3)'); g.fillStyle = fade(g, 0, -0.62, 0, -0.3, 'rgba(190,160,120,0)', 'rgba(190,160,120,.45)'); g.fillRect(-1, -0.62, 3, 0.4);
    g.restore(); upper(); g.strokeStyle = INK; g.lineWidth = 0.075; g.stroke();
    // the collar: a padded roll, or fleece turned over
    if (B.fleece) { for (let q = 0; q < 8; q++) { const u = q / 7, X = -0.62 + 1.14 * u, Y = -H + 0.2 * Math.sin(u * Math.PI) + 0.06; disc(g, X, Y + 0.05, 0.17, '#a89c84'); disc(g, X, Y, 0.16, '#f4ecd8'); disc(g, X - 0.04, Y - 0.05, 0.07, '#ffffff'); } }
    else { ink(g, [[-0.58, -H + 0.05], [-0.06, -H + 0.29, 0.47, -H + 0.08]], INK, 0.27); ink(g, [[-0.58, -H + 0.05], [-0.06, -H + 0.29, 0.47, -H + 0.08]], deep(c, 0.3), 0.2); ink(g, [[-0.56, -H + 0.01], [-0.06, -H + 0.24, 0.45, -H + 0.04]], light(c, 0.3), 0.06); }
    // the pull loop at the back
    ink(g, [[-0.57, -H + 0.16], [-0.86, -H - 0.1, -0.6, -H - 0.22], [-0.42, -H - 0.2, -0.5, -H + 0.08]], INK, 0.15); ink(g, [[-0.57, -H + 0.16], [-0.86, -H - 0.1, -0.6, -H - 0.22], [-0.42, -H - 0.2, -0.5, -H + 0.08]], B.lace, 0.08);
    // the facing, its eyelets, and laces across to the other side
    ink(g, [[0.2, -H + 0.3], [0.15, -1.5, 0.24, -1.2], [0.36, -0.98, 0.62, -0.84]], 'rgba(20,6,0,.45)', 0.05); stitch(g, [[0.14, -H + 0.3], [0.09, -1.5, 0.18, -1.16], [0.32, -0.9, 0.58, -0.77]], 'rgba(255,238,205,.7)');
    const rows = 5, eye = q => { const u = q / (rows - 1), v = -H + 0.42 + (H - 1.5) * u; return u < 0.9 ? [[0.27, v], [0.53, v - 0.03]] : [[0.42, -1.0], [0.68, -1.13]]; };
    for (let q = 0; q < rows; q++) { const [a, b] = eye(q), n = eye(Math.min(rows - 1, q + 1))[0]; for (const [w, col] of [[0.14, INK], [0.085, B.lace]]) { line(g, [a, b], col, w); if (q < rows - 1) line(g, [b, n], col, w); } disc(g, a[0], a[1], 0.07, '#2a1c10'); disc(g, a[0], a[1], 0.045, '#f0cf7a'); }
    // tied in a bow, or not at all
    const [kx, ky] = [0.44, -H + 0.38], big = B.bow ? 1.5 : 1;
    if (B.loose) for (const p of [[[kx, ky], [0.95, -H + 0.5, 0.8, -1.3], [0.72, -0.9, 1.2, -1.1], [1.62, -1.24, 1.66, -0.05]], [[kx, ky], [0.1, -H + 0.9, 0.3, -1.3]]]) { ink(g, p, INK, 0.13); ink(g, p, B.lace, 0.075); }
    else if (!B.straps) for (const [dx, dy] of [[0.34, -0.14], [-0.3, -0.1], [0.28, 0.34], [-0.1, 0.38]]) { const p = Math.abs(dy) > 0.3 ? [[kx, ky], [kx + dx * big, ky + dy * big]] : [[kx, ky], [kx + dx * 1.3 * big, ky - 0.3 * big, kx + dx * 1.2 * big, ky + 0.02], [kx + dx * 0.8 * big, ky + 0.16, kx, ky]]; ink(g, p, INK, 0.13); ink(g, p, B.lace, 0.075); }
    if (B.straps) for (const v of [H * 0.78, 1.3]) { line(g, [[-0.56, -v + 0.05], [0.5, -v]], INK, 0.3); line(g, [[-0.55, -v + 0.05], [0.49, -v]], '#6d4524', 0.22); line(g, [[-0.53, -v], [0.47, -v - 0.06]], '#a8743e', 0.05); g.strokeStyle = '#ffe08a'; g.lineWidth = 0.075; g.strokeRect(0.02, -v - 0.15, 0.26, 0.32); line(g, [[0.04, -v], [0.24, -v]], '#fff3c4', 0.05); }
  });
}
// Grass for the camels, more of it than fits. wave bends the blades.
export function grassIn(g, H, i) {
  for (const back of [1, 0]) for (let q = 0; q < 13; q++) {
    const n = noise(q * 3.7 + i * 11 + back * 5), u = (q + 0.5) / 13 - 0.5, x0 = -0.06 + u * 0.78, tip = [x0 + u * 1.9 + (n - 0.5) * 0.5, -H - 0.5 - 0.62 * n - (back ? 0.2 : 0) + Math.abs(u) * 0.55], k = [x0 + u * 0.35, -H - 0.45 - 0.3 * n], w = 0.07 + 0.03 * n;
    curve(g, [[x0 - w, -H + 0.14], [...k, ...tip], [k[0] + w * 2, k[1] + 0.1, x0 + w, -H + 0.14]]); g.closePath(); g.fillStyle = back ? ['#2f7a2c', '#3c8a30'][q % 2] : ['#5cb53c', '#8fd857', '#4a9f36', '#a9e36a'][q % 4]; g.fill();
  }
  // a few blades over the edge, and two small flowers that came along
  for (const [a, b, d, f] of [[-0.44, -0.72, -0.86, 0.5], [0.3, 0.62, 0.8, 0.52], [0.05, 0.12, 0.2, 0.62]]) ink(g, [[a, -H + 0.1], [(a + d) / 2 + (d - a) * 0.35, -H - 0.2, d, -H + f]], i % 2 ? '#7cc94a' : '#5cb53c', 0.09);
  if (i % 2 === 0) { const X = 0.34 - i * 0.14, Y = -H - 0.72; for (let q = 0; q < 5; q++) disc(g, X + 0.1 * Math.cos(q * tau / 5), Y + 0.1 * Math.sin(q * tau / 5), 0.075, '#fffdf2'); disc(g, X, Y, 0.065, '#ffc93a'); }
}
// The morning after: something else in each.
function parcel(g, x, y, w, h, a, col, tie) {
  g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = fade(g, -w / 2, 0, w / 2, 0, light(col, 0.28), col, deep(col, 0.4)); g.fillRect(-w / 2, -h, w, h); g.strokeStyle = INK; g.lineWidth = 0.055; g.strokeRect(-w / 2, -h, w, h);
  g.fillStyle = tie; g.fillRect(-w * 0.11, -h, w * 0.22, h); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(-w / 2, -h * 0.28, w, h * 0.28); for (const s of [-1, 1]) { curve(g, [[0, -h], [s * w * 0.55, -h - 0.56, s * w * 0.46, -h - 0.1], [s * w * 0.3, -h + 0.04, 0, -h]]); g.closePath(); g.fillStyle = s < 0 ? light(tie, 0.25) : tie; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.045; g.stroke(); } disc(g, 0, -h, 0.09, deep(tie, 0.25)); g.restore();
}
function cane(g, x, y, s, flip = 1) { const p = [[x, y], [x + 0.04 * flip, y - 0.9 * s], [x + 0.06 * flip, y - 1.34 * s, x + 0.34 * flip, y - 1.3 * s], [x + 0.58 * flip, y - 1.24 * s, x + 0.52 * flip, y - 0.96 * s]]; ink(g, p, INK, 0.24); ink(g, p, '#fffaf0', 0.17); g.save(); g.setLineDash([0.12, 0.13]); ink(g, p, '#e2303a', 0.17); g.restore(); }
function bear(g, x, y, r) { for (const s of [-1, 1]) { disc(g, x + s * r * 0.72, y - r * 1.5, r * 0.4, INK); disc(g, x + s * r * 0.72, y - r * 1.5, r * 0.33, '#b87a42'); disc(g, x + s * r * 0.72, y - r * 1.48, r * 0.18, '#e9c08c'); } disc(g, x, y - r * 0.9, r * 1.07, INK); disc(g, x, y - r * 0.9, r, fade(g, x - r, y - r * 2, x + r, y, '#dca066', '#a4672f')); g.beginPath(); g.ellipse(x, y - r * 0.6, r * 0.46, r * 0.36, 0, 0, tau); g.fillStyle = '#f3d9b0'; g.fill(); for (const s of [-1, 1]) disc(g, x + s * r * 0.36, y - r * 1.06, r * 0.12, '#1b120c'); disc(g, x, y - r * 0.74, r * 0.13, '#1b120c'); for (const s of [-1, 1]) { disc(g, x + s * r * 0.8, y + r * 0.02, r * 0.36, INK); disc(g, x + s * r * 0.8, y, r * 0.3, '#c98a4e'); } }
function tinRobot(g, x, y, r) { line(g, [[x, y - r * 2], [x, y - r * 2.5]], INK, 0.07); disc(g, x, y - r * 2.55, 0.1, '#ff4b3e'); g.fillStyle = fade(g, x - r, 0, x + r, 0, '#ffffff', '#b9c4cc', '#66727b'); g.strokeStyle = INK; g.lineWidth = 0.06; g.beginPath(); g.rect(x - r, y - r * 2, r * 2, r * 1.9); g.fill(); g.stroke(); g.fillStyle = '#14202c'; g.fillRect(x - r * 0.74, y - r * 1.62, r * 1.48, r * 0.62); for (const s of [-1, 1]) disc(g, x + s * r * 0.36, y - r * 1.31, r * 0.19, '#ffd23f'); for (const q of [-0.4, 0, 0.4]) line(g, [[x + q * r, y - r * 0.72], [x + q * r, y - r * 0.34]], '#5d6a74', 0.05); for (const s of [-1, 1]) disc(g, x + s * r * 1.06, y - r * 1.2, r * 0.2, '#e2303a'); }
export function giftIn(g, H, i) {
  const y = -H + 0.2;
  if (i === 0) { cane(g, 0.24, y, 0.95); parcel(g, -0.2, y, 0.68, 0.72, -0.13, '#3fa7ff', '#ffd23f'); }
  else if (i === 1) { parcel(g, 0.24, y, 0.5, 0.8, 0.16, '#e2303a', '#fff3c4'); bear(g, -0.2, y - 0.12, 0.33); }
  else if (i === 2) { cane(g, -0.3, y, 1, -1); tinRobot(g, 0.1, y - 0.04, 0.36); }
  else if (i === 3) { parcel(g, -0.24, y, 0.52, 0.94, -0.15, '#ff7ac0', '#ffffff'); parcel(g, 0.2, y, 0.52, 0.6, 0.12, '#ffd23f', '#e2303a'); }
  else { const X = -0.1, Y = y - 0.5; disc(g, X, Y, 0.47, INK); disc(g, X, Y, 0.42, fade(g, X - 0.4, Y - 0.4, X + 0.4, Y + 0.4, '#ffffff', '#ffe28a', '#d79a24')); g.save(); g.beginPath(); g.arc(X, Y, 0.42, 0, tau); g.clip(); ink(g, [[X - 0.5, Y + 0.05], [X, Y + 0.28, X + 0.5, Y - 0.05]], '#e2303a', 0.18); ink(g, [[X - 0.5, Y - 0.2], [X, Y + 0.02, X + 0.5, Y - 0.3]], '#3f8f4c', 0.1); g.restore(); disc(g, X - 0.16, Y - 0.2, 0.08, '#ffffff'); cane(g, 0.34, y + 0.05, 0.85); }
}

// ---------- for the camels ----------
// A trough of staves, w wide and full to the brim, with a ladle hung on it.
const WOODS = [['#c08a50', '#8f6034', '#54351a'], ['#a9ab9c', '#6d6a5c', '#34332c'], ['#a9c9e4', '#4d6d8c', '#1d2f42'], ['#dff6ff', '#7fb4e6', '#33457a'], ['#ffffff', '#c3ced6', '#6d7a84']];
export function trough(g, x, w, h, stage = 0) {
  const [a, b, d] = WOODS[stage], top = -h * 0.92, lip = h * 0.26, half = w / 2, low = -h * 0.2;
  g.save(); g.translate(x, 0); g.fillStyle = 'rgba(0,0,0,.42)'; g.beginPath(); g.ellipse(0, 0, half * 1.06, h * 0.1, 0, 0, tau); g.fill();
  // crossed legs under each end
  for (const s of [-0.68, 0.68]) for (const q of [-1, 1]) { line(g, [[s * half - q * h * 0.2, 0], [s * half + q * h * 0.18, low - h * 0.2]], INK, h * 0.16); line(g, [[s * half - q * h * 0.2, -h * 0.01], [s * half + q * h * 0.18, low - h * 0.2]], q < 0 ? d : b, h * 0.105); }
  // the far edge, the water, the near side
  poly(g, [[-half * 0.94, top - lip], [half * 0.94, top - lip], [half, top], [-half, top]], d, INK, 1.2); poly(g, [[-half * 0.89, top - lip * 0.74], [half * 0.89, top - lip * 0.74], [half * 0.94, top + 1], [-half * 0.94, top + 1]], fade(g, 0, top - lip, 0, top, '#3f8fb8', '#8fd6ee', '#4aa0c8'));
  for (const [u, v, l] of [[-0.5, 0.45, 0.3], [0.1, 0.62, 0.42], [0.55, 0.36, 0.2], [-0.15, 0.24, 0.2]]) line(g, [[u * half, top - lip * v], [(u + l) * half, top - lip * v]], 'rgba(255,255,255,.75)', h * 0.035);
  const side = [[-half, top], [half, top], [half * 0.88, low], [-half * 0.88, low]]; poly(g, side, fade(g, 0, top, 0, low, a, b, d)); g.save(); poly(g, side, 'rgba(0,0,0,0)'); g.clip();
  for (let i = 1; i < 3; i++) { const Y = top + (low - top) * i / 3; line(g, [[-half, Y], [half, Y]], 'rgba(20,8,0,.6)', h * 0.035); line(g, [[-half, Y + h * 0.03], [half, Y + h * 0.03]], 'rgba(255,235,200,.25)', h * 0.02); }
  for (let i = 0; i < 16; i++) { const X = (noise(i * 3) * 2 - 1) * half, Y = top + (low - top) * noise(i * 7), l = h * (0.3 + 0.5 * noise(i)); line(g, [[X, Y], [X + l, Y + h * 0.015]], i % 3 ? 'rgba(40,18,4,.28)' : 'rgba(255,238,205,.25)', h * 0.02); } for (const u of [-0.3, 0.42]) { g.beginPath(); g.ellipse(u * half, top + (low - top) * 0.5, h * 0.06, h * 0.035, 0, 0, tau); g.strokeStyle = 'rgba(40,18,4,.55)'; g.lineWidth = h * 0.025; g.stroke(); }
  // wet where it slops over
  poly(g, [[half * 0.1, top], [half * 0.5, top], [half * 0.42, top + h * 0.34], [half * 0.34, top + h * 0.2], [half * 0.22, top + h * 0.44]], 'rgba(20,20,40,.28)'); g.restore(); poly(g, side, 'rgba(0,0,0,0)', INK, 1.3);
  for (const u of [-0.78, 0.78]) { line(g, [[u * half, top - 1], [u * half * 0.9, low]], '#17181a', h * 0.13); line(g, [[u * half - h * 0.02, top - 1], [u * half * 0.9 - h * 0.02, low]], '#8c9296', h * 0.07); for (const v of [0.22, 0.78]) disc(g, u * half * (1 - 0.1 * v), top + (low - top) * v, h * 0.035, '#e8ecee'); }
  line(g, [[-half, top], [half, top]], INK, h * 0.14); line(g, [[-half, top - h * 0.01], [half, top - h * 0.01]], light(a, 0.2), h * 0.085);
  g.restore();
}
// A bale tied with twine and an armful already pulled loose.
export function hay(g, x, w, h) {
  g.save(); g.translate(x, 0); g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(w * 0.06, 0, w * 0.66, h * 0.1, 0, 0, tau); g.fill();
  const box = [[-w * 0.5, -h * 0.02], [-w * 0.48, -h * 0.72], [-w * 0.4, -h * 0.98], [w * 0.42, -h], [w * 0.48, -h * 0.74], [w * 0.5, -h * 0.02]]; poly(g, box, fade(g, 0, -h, 0, 0, '#ffe79a', '#e3b548', '#9a6a1c'), '#5a3a0c', 1.2);
  poly(g, [[-w * 0.48, -h * 0.72], [-w * 0.4, -h * 0.98], [w * 0.42, -h], [w * 0.48, -h * 0.74]], 'rgba(255,244,190,.55)');
  const straw = (px, py, a, l, q) => line(g, [[px, py], [px + Math.cos(a) * l, py + Math.sin(a) * l]], ['#fff0ae', '#c08a28', '#f2cc62', '#8a5f18'][q % 4], h * 0.032);
  for (let i = 0; i < 70; i++) straw((noise(i * 3) - 0.5) * w * 0.9, -h * (0.04 + 0.9 * noise(i * 5)), (noise(i) - 0.5) * 0.9 + (i % 2 ? Math.PI : 0), h * (0.14 + 0.16 * noise(i * 9)), i);
  for (let i = 0; i < 26; i++) { const u = noise(i * 11) * 2 - 1; straw(u * w * 0.48, -h * (Math.abs(u) > 0.8 ? noise(i) * 0.9 : 0.98), Math.abs(u) > 0.8 ? (u > 0 ? -0.3 : Math.PI + 0.3) : -Math.PI / 2 + u * 1.2, h * 0.16, i); }
  for (const u of [-0.24, 0.24]) { line(g, [[u * w, -h * 0.99], [u * w * 1.06, -h * 0.72], [u * w * 1.04, 0]], '#5a3212', h * 0.07); line(g, [[u * w, -h * 0.99], [u * w * 1.06, -h * 0.72], [u * w * 1.04, 0]], '#d8512f', h * 0.04); }
  for (let i = 0; i < 46; i++) { const u = noise(i * 7), a = -Math.PI * noise(i * 5); straw(w * (0.2 + 0.56 * u), -h * 0.28 * Math.sin(u * Math.PI) * noise(i * 3) - 1, a, h * 0.24, i); }
  g.restore();
}
// One of three lanterns to find the way by: a paint tin with stars punched in it, on a crook stuck in a can of stones.
// Its ribbon is in the colour of the king it is for. lit paints the light alone, h is the crook's height.
const TINS = [['#d9a066', '#a5683a', '#5a3115'], ['#b9bcae', '#777a6c', '#3a3b33'], ['#9fbcd6', '#54718c', '#1f3040'], ['#dff1ff', '#86a9dd', '#33457a'], ['#ffffff', '#b9c6ce', '#68757f']];
export const KINGS = ['#d8302a', '#2f6fe0', '#2f9a4a'];
const HOLES = [[-0.5, -0.1, 0.2], [0.02, 0.2, 0.3], [0.54, -0.12, 0.2], [-0.42, 0.56, 0.15], [0.48, 0.56, 0.16], [0.02, -0.42, 0.14]];
export function farol(g, x, h, i, stage, lit) {
  const r = h * 0.135, X = x + h * 0.2, Y = -h * 0.6, metal = TINS[stage], body = () => { curve(g, [[X - r, Y - r * 1.05], [X + r, Y - r * 1.05], [X + r * 0.94, Y + r * 1.15], [X, Y + r * 1.42, X - r * 0.94, Y + r * 1.15]]); g.closePath(); };
  if (lit) {
    K.glow(g, X, Y, h * 0.62, '#ffb54a', 0.55); body(); g.fillStyle = 'rgba(255,150,50,.16)'; g.fill(); for (const [a, b, q] of HOLES) { K.glow(g, X + a * r, Y + b * r, q * r * 3.4, '#ffd27a', 0.9); star(g, X + a * r, Y + b * r, q * r * 1.35, '#fffbe0'); }
    // the stars it throws on the floor
    g.save(); g.translate(X, 0); g.scale(1, 0.24); K.glow(g, 0, 0, h * 0.62, '#ffb54a', 0.6); for (let q = 0; q < 11; q++) { const a = q * 2.4, R = h * (0.16 + 0.34 * noise(q * 3 + i)); star(g, Math.cos(a) * R, Math.sin(a) * R, h * (0.05 + 0.03 * noise(q)), 'rgba(255,222,140,.8)', 5, 0.42, a); } g.restore(); return;
  }
  g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, 0, h * 0.17, h * 0.035, 0, 0, tau); g.fill();
  const crook = [[x, -h * 0.05], [x, -h * 0.86], [x, -h * 1.04, x + h * 0.12, -h * 1.02], [x + h * 0.21, -h * 0.99, x + h * 0.2, -h * 0.9]]; ink(g, crook, INK, h * 0.05); ink(g, crook, stage ? metal[1] : '#6b6f72', h * 0.03); ink(g, crook.map(p => p.map((v, q) => q % 2 ? v : v - h * 0.007)), 'rgba(255,255,255,.45)', h * 0.008);
  poly(g, [[x - h * 0.11, -h * 0.17], [x + h * 0.11, -h * 0.17], [x + h * 0.1, 0], [x - h * 0.1, 0]], fade(g, x - h * 0.1, 0, x + h * 0.1, 0, ...metal), INK, 1.1); for (const v of [0.045, 0.125]) line(g, [[x - h * 0.108, -h * v], [x + h * 0.108, -h * v]], 'rgba(0,0,0,.35)', h * 0.012); for (let q = 0; q < 6; q++) disc(g, x + h * (-0.08 + 0.032 * q), -h * (0.175 + 0.012 * (q % 2)), h * 0.024, ['#8f8a84', '#b9b2a8', '#6a655f'][q % 3]);
  // the ribbon, tied where the crook bends
  const rx = x, ry = -h * 0.8, col = KINGS[i]; for (const [dx, l] of [[-0.11, 0.3], [-0.045, 0.24]]) { poly(g, [[rx, ry], [rx + h * dx - h * 0.02, ry + h * l * 0.5], [rx + h * dx, ry + h * l], [rx + h * (dx + 0.045), ry + h * l * 0.94], [rx + h * 0.015, ry + h * 0.03]], dx < -0.1 ? col : deep(col, 0.25), INK, 0.8); } for (const s of [-1, 1]) { curve(g, [[rx, ry], [rx + s * h * 0.1, ry - h * 0.09, rx + s * h * 0.1, ry], [rx + s * h * 0.08, ry + h * 0.05, rx, ry]]); g.closePath(); g.fillStyle = s < 0 ? light(col, 0.2) : col; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.8; g.stroke(); } disc(g, rx, ry, h * 0.022, deep(col, 0.3));
  // the tin
  ink(g, [[X - r * 0.9, Y - r], [X, Y - h * 0.34, X + r * 0.9, Y - r]], INK, h * 0.022); ink(g, [[X - r * 0.9, Y - r], [X, Y - h * 0.34, X + r * 0.9, Y - r]], '#c9ced2', h * 0.011); body(); g.fillStyle = fade(g, X - r, 0, X + r, 0, metal[1], metal[0], metal[1], metal[2]); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke();
  g.beginPath(); g.ellipse(X, Y - r * 1.05, r, r * 0.24, 0, 0, tau); g.fillStyle = '#2a160a'; g.fill(); g.strokeStyle = metal[0]; g.lineWidth = h * 0.014; g.stroke(); for (const v of [-0.78, 0.98]) ink(g, [[X - r * 0.98, Y + v * r], [X, Y + (v + 0.24) * r, X + r * 0.98, Y + v * r]], 'rgba(0,0,0,.35)', h * 0.01);
  for (const [a, b, q] of HOLES) star(g, X + a * r, Y + b * r, q * r * 1.5, '#ffcf6a'); if (!stage) { curve(g, [[X + r * 0.5, Y - r], [X + r * 0.72, Y - r * 0.3, X + r * 0.56, Y + r * 0.24], [X + r * 0.8, Y - r * 0.1, X + r * 0.95, Y - r]]); g.closePath(); g.fillStyle = col; g.fill(); }
}

// ---------- the rosca ----------
// A ring of sweet bread seen from a little above, r its half width, cut in eight; gone: how many pieces are missing, taken
// from the front round to the left.
export const PIECES = 8, FLAT = 0.44;
const spots = [['#e2303a', '#ffb0a8'], ['#3f9a46', '#b9f0a0'], ['#f0a020', '#ffe9a8']];
export function rosca(g, x, y, r, gone = 1) {
  const a0 = Math.PI * 0.39, a1 = a0 + gone / PIECES * tau, R = r * 0.7, T = r * 0.3, P = (a, k, up = 0) => [Math.cos(a) * (R + k * T), Math.sin(a) * (R + k * T) * FLAT - up * T], n = 72;
  g.save(); g.translate(x, y);
  // the board it was baked for, crumbs and all
  g.beginPath(); g.ellipse(0, r * 0.12, r * 1.16, r * 1.16 * FLAT, 0, 0, tau); g.fillStyle = '#4a2c14'; g.fill(); g.beginPath(); g.ellipse(0, r * 0.06, r * 1.16, r * 1.16 * FLAT, 0, 0, tau); g.fillStyle = fade(g, -r, -r * 0.4, r, r * 0.4, '#e9c48a', '#c8935a', '#8f5f30'); g.fill(); for (let i = -3; i < 4; i++) ink(g, [[-r * 1.02, i * r * 0.11 + r * 0.06], [0, i * r * 0.13 + r * 0.03, r * 1.02, i * r * 0.11 + r * 0.06]], 'rgba(90,50,16,.28)', r * 0.014);
  for (let i = 0; i < 16; i++) { const a = a0 + (a1 - a0) * noise(i * 5), [X, Y] = P(a, noise(i * 3) * 2.4 - 1.2); disc(g, X, Y + r * 0.06, r * (0.014 + 0.02 * noise(i)), i % 3 ? '#d9a45c' : '#8a5424'); }
  if (gone >= PIECES) { g.restore(); return; }
  const ring = []; for (let i = 0; i <= n; i++) ring.push(a1 + (a0 + tau - a1) * i / n);
  // far to near, a round loaf bent into a ring: slices of it from the back of the board to the front
  const order = ring.slice(0, -1).map((a, i) => [(a + ring[i + 1]) / 2, a, ring[i + 1]]).sort((p, q) => Math.sin(p[0]) - Math.sin(q[0])), bump = a => 1 + 0.07 * Math.cos(a * PIECES);
  for (const [m, a, b] of order) { const e = 0.012, w = bump(m); // the crust's side, then over the top in bands of light
    poly(g, [P(a - e, w, 0), P(b + e, w, 0), P(b + e, w * 0.98, 0.62), P(a - e, w * 0.98, 0.62)], '#8a4a18'); poly(g, [P(a - e, -w, 0), P(b + e, -w, 0), P(b + e, -w * 0.9, 0.62), P(a - e, -w * 0.9, 0.62)], '#7a3f14');
    for (const [k0, k1, h0, h1, col] of [[-0.95, -0.45, 0.6, 0.98, '#b9702c'], [-0.45, 0.1, 0.98, 1.1, '#d98f3e'], [0.1, 0.55, 1.1, 0.96, '#c87a30'], [0.55, 1, 0.96, 0.5, '#a65c20'], [0.96, 1.02, 0.52, 0.0, '#8f4c18']]) poly(g, [P(a - e, k0 * w, h0), P(b + e, k0 * w, h0), P(b + e, k1 * w, h1), P(a - e, k1 * w, h1)], col);
  }
  // glaze, ribbons of cream, sugar and candied fruit
  const has = a => { const q = ((a - a1) % tau + tau) % tau; return q > 0.07 && q < a0 + tau - a1 - 0.07; };
  for (let i = 0; i < 60; i++) { const a = i * tau / 60; if (has(a) && has(a + 0.1)) ink(g, [P(a, -0.1, 1.14), P(a + 0.1, -0.1, 1.14)], 'rgba(255,240,200,.5)', r * 0.022); }
  for (let i = 0; i < PIECES; i++) { const a = a0 + (i + 0.5) / PIECES * tau; if (!has(a) || !has(a - 0.14) || !has(a + 0.14)) continue; const sweep = s => [P(a - 0.13, -0.82, 0.78), P(a - 0.03, -0.2, 1.16 + s), P(a + 0.07, 0.35, 1.06 + s), P(a + 0.13, 0.86, 0.72)]; if (i % 2) { line(g, sweep(0), '#c9a04a', r * 0.085); line(g, sweep(0.05), '#ffe9a0', r * 0.065); line(g, sweep(0.1).slice(1, 3), '#fffbe2', r * 0.022); } else { const [c, hi] = spots[(i / 2) % 3], [X, Y] = P(a, 0.12, 1.12); disc(g, X, Y + r * 0.02, r * 0.088, 'rgba(70,24,4,.6)'); disc(g, X, Y, r * 0.076, c); disc(g, X - r * 0.022, Y - r * 0.024, r * 0.026, hi); } }
  for (let i = 0; i < 90; i++) { const a = noise(i * 7) * tau; if (!has(a)) continue; const [X, Y] = P(a, noise(i * 3) * 1.5 - 0.8, 1.02); disc(g, X, Y, r * 0.012, '#fffdf4'); }
  // the crumb, where it has been cut
  for (const [a, s] of [[a0 + tau, 1], [a1, -1]]) { const face = []; for (let i = 0; i <= 14; i++) { const q = Math.PI * i / 14; face.push(P(a, -Math.cos(q) * 0.98, Math.sin(q) * 1.06)); } if (s * Math.cos(a) > 0) { poly(g, face, '#f6dca0', '#8a4a18', r * 0.03); for (let i = 0; i < 9; i++) { const [X, Y] = P(a, noise(i * 3 + s) * 1.3 - 0.65, 0.15 + 0.6 * noise(i * 5)); disc(g, X, Y, r * 0.017, '#d9b060'); } } }
  g.restore();
}
// A piece of it in somebody's hand, s long, its point towards -x; bitten from 0 to 1. king: his head is showing.
export function slice(g, x, y, s, a, bitten = 0, king = false) {
  g.save(); g.translate(x, y); g.rotate(a); const L = 1 - 0.62 * bitten, l = -s * 0.62 * L;
  curve(g, [[s * 0.38, s * 0.2], [s * 0.44, -s * 0.2, s * 0.24, -s * 0.3], [0, -s * 0.38, l, -s * 0.25], [l + s * (bitten ? 0.1 : 0), -s * 0.08], [l, s * 0.02], [l + s * (bitten ? 0.08 : 0), s * 0.12], [l, s * 0.2]]); g.closePath(); g.fillStyle = fade(g, 0, -s * 0.34, 0, s * 0.2, '#e39a46', '#c87a30', '#f6dca0', '#f0cf8c'); g.fill(); g.strokeStyle = '#6a3410'; g.lineWidth = s * 0.05; g.stroke();
  line(g, [[s * 0.2, -s * 0.28], [s * 0.06, -s * 0.1]], '#ffe9a0', s * 0.09); if (bitten < 0.6) disc(g, -s * 0.16, -s * 0.27, s * 0.09, '#e2303a'); if (king) figure(g, l - s * 0.02, s * 0.08, s * 0.55, -1.3); g.restore();
}
// The little figure inside: a king of gold no bigger than a thumb.
export function figure(g, x, y, h, a = 0) {
  at(g, x, y, a, h, () => { curve(g, [[-0.24, 0], [-0.3, -0.5, -0.12, -0.56], [0.12, -0.56], [0.3, -0.5, 0.24, 0]]); g.closePath(); g.fillStyle = fade(g, -0.28, 0, 0.28, 0, '#fff2a8', '#f0b630', '#a8700e'); g.fill(); g.strokeStyle = '#5a3406'; g.lineWidth = 0.06; g.stroke(); disc(g, 0, -0.66, 0.19, '#5a3406'); disc(g, 0, -0.66, 0.15, '#ffe08a'); poly(g, [[-0.2, -0.74], [-0.24, -1.02], [-0.1, -0.88], [0, -1.06], [0.1, -0.88], [0.24, -1.02], [0.2, -0.74]], '#ffc93a', '#5a3406', 0.05); for (const s of [-1, 1]) disc(g, s * 0.06, -0.66, 0.028, '#3a2004'); });
}
// The table it is on: planks over two drums in the cave, the stage's own metal later. w wide, h high, dep how much of
// its top shows; laid with what goes with a rosca.
export function table(g, x, w, h, dep, stage) {
  const half = w / 2, b = WOODS[stage][1]; g.save(); g.translate(x, 0); g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(0, 0, half * 1.08, h * 0.13, 0, 0, tau); g.fill();
  for (const s of [-0.6, 0.6]) { const X = s * half, R = Math.min(half * 0.3, h * 0.36); if (stage) { line(g, [[X, 0], [X, -h]], INK, R * 0.5); line(g, [[X, 0], [X, -h]], b, R * 0.3); continue; } g.fillStyle = fade(g, X - R, 0, X + R, 0, '#8a4a32', '#cf7f52', '#8a4a32', '#40200f'); g.fillRect(X - R, -h, 2 * R, h); for (const v of [0.06, 0.36, 0.68]) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(X - R * 1.05, -h * v - 2, R * 2.1, 2.2); g.fillStyle = 'rgba(255,230,200,.35)'; g.fillRect(X - R * 1.05, -h * v - 3, R * 2.1, 1); } }
  poly(g, [[-half * 0.95, -h - dep], [half * 0.95, -h - dep], [half * 1.02, -h], [-half * 1.02, -h]], fade(g, 0, -h - dep, 0, -h, '#dcd2bc', '#fbf6e8'), INK, 1); // the cloth, and its hem in the five colours
  const n = Math.max(7, Math.round(w / 8)), low = -h + h * 0.34, hem = [[-half * 1.02, -h], [half * 1.02, -h]]; for (let i = n * 2; i >= 0; i--) hem.push([-half * 1.02 + w * 1.02 * i / (n * 2), low + (i % 2 ? h * 0.06 : 0)]); poly(g, hem, fade(g, 0, -h, 0, low, '#ffffff', '#efe5cf', '#cdbf9f'), INK, 1);
  for (let i = 0; i < n; i++) { const X = -half * 1.02 + w * 1.02 * (i + 0.5) / n, q = w / n * 0.4; poly(g, [[X - q, low - h * 0.15], [X + q, low - h * 0.15], [X, low - h * 0.03]], FIVE[i % 5]); } line(g, [[-half * 1.02, low - h * 0.18], [half * 1.02, low - h * 0.18]], '#c8231f', 1.2);
  for (const u of [-0.7, -0.1, 0.45]) line(g, [[u * half, -h + 2], [u * half * 1.02, low - h * 0.2]], 'rgba(120,96,60,.22)', 2.2);
  g.restore();
}
// A mate with its bombilla and a thermos, h high.
export function mate(g, x, y, h) { g.save(); g.translate(x, y); g.fillStyle = fade(g, -h * 0.2, 0, h * 0.2, 0, '#7fd0a0', '#2f8f62', '#134a30'); g.fillRect(-h * 0.18, -h * 0.82, h * 0.36, h * 0.82); g.strokeStyle = INK; g.lineWidth = 0.9; g.strokeRect(-h * 0.18, -h * 0.82, h * 0.36, h * 0.82); g.fillStyle = '#dfe6ea'; g.fillRect(-h * 0.13, -h, h * 0.26, h * 0.18); g.strokeRect(-h * 0.13, -h, h * 0.26, h * 0.18); line(g, [[-h * 0.08, -h * 0.7], [-h * 0.08, -h * 0.15]], 'rgba(255,255,255,.55)', h * 0.05); const X = h * 0.46, r = h * 0.19; line(g, [[X, -r * 1.5], [X + r * 1.3, -h * 0.66]], '#e8ecee', h * 0.05); disc(g, X, -r, r * 1.08, INK); disc(g, X, -r, r, fade(g, X - r, -2 * r, X + r, 0, '#b8743c', '#6a3a18')); g.beginPath(); g.ellipse(X, -r * 1.75, r * 0.7, r * 0.24, 0, 0, tau); g.fillStyle = '#7fb04a'; g.fill(); g.restore(); }
