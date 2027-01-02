// An old chalk drawing: a robot holding up a gear that is bigger than it is, with somebody's sums and measuring lines round
// it. It is on the rock of the first hangar (stages.js), and nothing on the page says a word about it: not a title, not a
// label, not a tap. That is on purpose (Axel, 2027-01-02); leave it so. The last key's film opens on this same drawing, so
// anything that needs it draws it from here. The gear has 41 teeth.
import { noise, tau, rgba } from './engine.js';

// (x, y) is the middle of the gear, r its radius; the robot stands 2.2 r lower. worn: 0 fresh, 1 nearly gone.
export function chalkGear(g, x, y, r, { teeth = 41, worn = 0.4, seed = 1, col = '#f3ead8' } = {}) {
  let n = seed * 100; const rnd = () => noise(++n * 1.37) - 0.5, w = Math.max(0.9, r * 0.034);
  // a stroke of chalk: gone over twice, never quite on the same line, and broken where the rock is rough
  const chalk = (pts, a = 1, thick = 1) => {
    for (const k of [0, 1]) { const dx = rnd() * w * 1.3, dy = rnd() * w * 1.3; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], l = Math.hypot(x1 - x0, y1 - y0), m = Math.max(1, Math.round(l / (r * 0.09))); for (let j = 0; j < m; j++) { const rub = noise(++n * 2.7); if (rub < worn * 0.36) continue; const at = u => [x0 + (x1 - x0) * u + dx + rnd() * w * 0.5, y0 + (y1 - y0) * u + dy + rnd() * w * 0.5]; g.beginPath(); g.moveTo(...at(j / m)); g.lineTo(...at((j + 1.1) / m)); g.strokeStyle = rgba(col, a * (k ? 0.34 : 0.7) * (1 - worn * 0.45) * (0.55 + 0.45 * rub)); g.lineWidth = w * thick * (k ? 1.7 : 1) * (0.75 + 0.5 * rub); g.stroke(); } } }
  };
  const ring = (cx, cy, q, m = 40, a0 = 0, a1 = tau) => Array.from({ length: m + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / m; return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; }), P = (u, v) => [x + u * r, y + v * r];
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  // where a sleeve has been over it
  for (let i = 0; i < 7; i++) { const q = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.5); q.addColorStop(0, rgba(col, 0.1)); q.addColorStop(1, rgba(col, 0)); g.save(); g.translate(x + rnd() * r * 2.2, y + r * (0.9 + rnd() * 3)); g.rotate(-0.5); g.scale(1.5, 0.5); g.fillStyle = q; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); }
  // the gear
  const rim = []; for (let i = 0; i < teeth; i++) for (const [u, k] of [[0.06, 0.9], [0.2, 1.02], [0.52, 1.02], [0.66, 0.9]]) { const a = (i + u) * tau / teeth - 0.4; rim.push([x + Math.cos(a) * r * k, y + Math.sin(a) * r * k]); } rim.push(rim[0]);
  chalk(rim, 1, 0.8); chalk(ring(x, y, r * 0.74), 0.8); chalk(ring(x, y, r * 0.2, 16), 0.9); for (let i = 0; i < 5; i++) { const a = i * tau / 5 + 0.3; for (const d of [-0.07, 0.07]) chalk([[x + Math.cos(a + d * 3) * r * 0.21, y + Math.sin(a + d * 3) * r * 0.21], [x + Math.cos(a + d) * r * 0.73, y + Math.sin(a + d) * r * 0.73]], 0.7); }
  // the robot: a few lines, as anybody would draw one
  const body = [[-0.27, 1.62], [0.25, 1.6], [0.2, 2.06], [-0.2, 2.08], [-0.27, 1.62]], head = [[-0.12, 1.38], [0.12, 1.37], [0.12, 1.57], [-0.12, 1.58], [-0.12, 1.38]];
  for (const q of [body, head]) chalk(q.map(p => P(...p)), 1, 1.15); chalk([P(-0.08, 1.46), P(0.08, 1.455)], 0.9, 0.9); chalk([P(-0.06, 1.37), P(-0.1, 1.27)], 0.9); chalk([P(0.06, 1.37), P(0.1, 1.26)], 0.9);
  for (const s of [-1, 1]) { chalk([P(s * 0.27, 1.66), P(s * 0.5, 1.42), P(s * 0.45, 0.98)], 1, 1.3); chalk([P(s * 0.34, 0.97), P(s * 0.56, 0.92)], 1, 1.3); chalk([P(s * 0.13, 2.08), P(s * 0.17, 2.34), P(s * 0.16, 2.6), P(s * 0.33, 2.61)], 1, 1.3); }
  chalk([P(-0.95, 2.66), P(0.9, 2.64)], 0.6);
  // what it was measured with
  chalk([P(-1.3, -1), P(-1.3, 1)], 0.6, 0.7); for (const v of [-1, 1]) { chalk([P(-1.38, v), P(-1.08, v)], 0.5, 0.7); for (const s of [-1, 1]) chalk([P(-1.3, v), P(-1.3 + s * 0.06, v * 0.88)], 0.6, 0.7); } chalk([P(0, 0), P(1.3, -0.72)], 0.45, 0.7); chalk(ring(x, y, r * 1.2, 10, -0.5, 0.12), 0.5, 0.7); for (let i = 0; i < 5; i++) chalk([P(-1.34, -0.66 + i * 0.33), P(-1.26, -0.66 + i * 0.33)], 0.5, 0.7);
  // sums: rows of quick marks, a line under them, one of them crossed out
  const sum = (u, v, k, rows) => { for (let j = 0; j < rows; j++) { const q = []; for (let i = 0; i <= 9; i++) q.push(P(u + i * k * 0.085, v + j * k * 0.2 + (i % 2 ? 0.05 : -0.05) * k * (0.5 + noise(i + j * 7 + u * 3)))); chalk(q.slice(0, 4), 0.6, 0.7); chalk(q.slice(5, 7 + j % 3), 0.6, 0.7); } chalk([P(u - 0.03, v + rows * k * 0.2 - 0.04), P(u + 0.85 * k, v + rows * k * 0.2 - 0.06)], 0.65, 0.7); };
  sum(0.68, 1.42, 0.85, 4); sum(-1.36, 1.5, 0.75, 3); chalk([P(-1.4, 1.72), P(-0.8, 1.52)], 0.6, 0.8); chalk(ring(x + r * 0.98, y + r * 2.42, r * 0.13, 12), 0.5, 0.7); chalk([P(0.98, 2.42), P(1.09, 2.35)], 0.5, 0.7);
  g.restore();
}
