// Slow fireworks, far off: a spark climbs, opens like a flower and hangs there while it fades. Nothing flashes: each one
// brightens over a third of a second and only ever covers its own patch of sky.
import { noise, tau, rgba, light, glow, clamp } from './engine.js';

export const LIFE = 5.2, CLIMB = 1.1;
// t: seconds since it was lit; (x, y) where it opens, r how wide; from: the height it climbs from.
export function firework(c, t, x, y, r, col, seed = 0, from = y + r * 3) {
  if (t <= 0 || t >= LIFE) return;
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  if (t < CLIMB) { const u = t / CLIMB, q = 1 - (1 - u) ** 2, Y = from + (y - from) * q, w = Math.sin(u * 9 + seed) * r * 0.03; c.strokeStyle = rgba('#ffe2a8', 0.55 * (1 - u * 0.6)); c.lineWidth = Math.max(1, r * 0.016); c.beginPath(); c.moveTo(x + w, Y + r * 0.34 * (1 - u)); c.lineTo(x, Y); c.stroke(); c.restore(); return; }
  const u = t - CLIMB, open = 1 - Math.exp(-u * 1.7), a = clamp(u / 0.35, 0, 1) * clamp((LIFE - t) / 2.6, 0, 1), fall = u * u * r * 0.026, n = r > 70 ? 44 : 28;
  glow(c, x, y + fall * 0.5, r * 1.15 * open, col, 0.42 * a);
  const hot = light(col, 0.45);
  for (const [ring, k, dots] of [[1, 1, n], [0.56, 0.8, n / 2 | 0]]) {
    c.strokeStyle = rgba(ring === 1 ? light(col, 0.12) : hot, 0.85 * a); c.lineWidth = Math.max(1.3, r * 0.024) * k; c.beginPath();
    const tips = [];
    for (let i = 0; i < dots; i++) { const q = (i + 0.5 * noise(i + seed)) * tau / dots, R = r * ring * open * (0.88 + 0.16 * noise(i * 3 + seed)), cx = Math.cos(q), cy = Math.sin(q), b = R * (0.42 + 0.44 * Math.min(1, u / 2.4)); c.moveTo(x + cx * b, y + cy * b + fall * 0.82); c.lineTo(x + cx * R, y + cy * R + fall); tips.push(x + cx * R, y + cy * R + fall); }
    c.stroke(); c.fillStyle = rgba(hot, a); const s = Math.max(1.8, r * 0.04) * k; for (let i = 0; i < tips.length; i += 2) c.fillRect(tips[i] - s / 2, tips[i + 1] - s / 2, s, s);
  }
  c.restore();
}
const COLS = ['#ff5a4c', '#ffd23f', '#4fb0ff', '#5fe07a', '#ff86cc'];
export const colourOf = i => COLS[((i % 5) + 5) % 5];
// A lazy show for a room's sky: one every couple of seconds somewhere between x0 and x1, y0 and y1.
export function show(c, t, { x0, x1, y0, y1, r, every = 2.3 }) {
  for (let i = Math.floor((t - LIFE) / every); i <= t / every; i++) { const u = noise(i * 7.3), v = noise(i * 3.1 + 5); firework(c, t - i * every, x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, r * (0.7 + 0.6 * noise(i + 2)), colourOf(i * 3 + Math.floor(3 * v)), i); }
}
