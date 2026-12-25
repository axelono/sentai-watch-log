// The country round the base: a range of mountains that is always the same one, and the valley in front of it, which
// fills up as the base grows: forest and one dirt road, a small town, a city, a bigger one, and one from the future.
// Painted flat for the midnight film. Every function draws with the horizon at y = 0 and up negative.
import { K, clamp, lerp, tau, noise, rgba, light, deep, fade, line, poly, disc } from './engine.js';

const peaks = (u, k) => 0.42 + 0.3 * Math.sin(u * 7.3 + k * 2.1) * Math.sin(u * 3.1 + k) + 0.2 * Math.abs(Math.sin(u * 13.7 + k * 5)) + 0.08 * Math.abs(Math.sin(u * 37 + k));
export const ridgeAt = (u, k = 0) => peaks(u, k);
// pal: { far, near, snow, haze, light } ; lit: which side the light is on (-1 left, 1 right).
export function mountains(g, x0, x1, h, pal, lit = 1, rows = 3) {
  const w = x1 - x0;
  for (let k = 0; k < rows; k++) {
    const q = k / Math.max(1, rows - 1), H = h * (1 - 0.36 * k), col = window.SentaiKeyTurnKit.mix(pal.far, pal.near, q), n = 90, top = u => -H * peaks(u * (1.1 + k * 0.3), k);
    const pts = [[x0, 30]]; for (let i = 0; i <= n; i++) pts.push([x0 + w * i / n, top(i / n)]); pts.push([x1, 30]);
    poly(g, pts, fade(g, 0, -H, 0, 0, light(col, 0.1), col, window.SentaiKeyTurnKit.mix(col, pal.haze, 0.5)));
    // each face that looks at the light, and snow on the high ones
    for (let i = 1; i < n; i++) {
      const a = top((i - 1) / n), b = top(i / n), c = top((i + 1) / n); if (!(b < a && b <= c)) continue;
      const X = x0 + w * i / n, d = H * (0.3 + 0.3 * noise(i + k)), side = []; for (let j = 0; j <= 7; j++) { const m = i + lit * j; if (m < 0 || m > n) break; side.push([x0 + w * m / n, top(m / n)]); }
      if (side.length > 2) { const [ex, ey] = side.at(-1); poly(g, [...side, [ex - lit * w / n * 2, Math.min(24, ey + d * 0.7)], [X + lit * w / n * 0.8, Math.min(24, b + d)]], rgba(pal.light, 0.3 - 0.07 * k)); }
      if (k < 2 && -b > H * 0.62) { const s = H * 0.14, L = top((i - 2) / n), R = top((i + 2) / n); poly(g, [[X, b], [x0 + w * (i + 2) / n, R], [x0 + w * (i + 1.4) / n, R + s * 0.5], [x0 + w * (i + 0.6) / n, b + s * 0.9], [X, b + s * 0.6], [x0 + w * (i - 0.7) / n, b + s * 1.1], [x0 + w * (i - 1.4) / n, L + s * 0.4], [x0 + w * (i - 2) / n, L]], pal.snow); }
    }
  }
}
// The valley floor from the horizon down to y = d. night: windows and street lamps are lit.
export function valley(g, x0, x1, d, stage, pal, night = true) {
  const w = x1 - x0, warm = night ? '#ffd88a' : light(pal.light, 0.2), cool = night ? '#9be8ff' : '#dff4ff';
  g.fillStyle = fade(g, 0, 0, 0, d, window.SentaiKeyTurnKit.mix(pal.near, pal.haze, 0.45), pal.ground, deep(pal.ground, 0.25)); g.fillRect(x0, -2, w, d + 2);
  // the river and, at first, the one road
  const bend = v => x0 + w * (0.62 + 0.2 * Math.sin(v * 3.4 + 0.5) * (1 - v * 0.4)), bank = q => { const L = [], R = []; for (let i = 0; i <= 14; i++) { const v = i / 14, ww = lerp(1.4, q, v ** 1.6); L.push([bend(v) - ww, d * v]); R.unshift([bend(v) + ww, d * v]); } return [...L, ...R]; };
  poly(g, bank(w * 0.055), pal.water ?? rgba(pal.light, 0.5));
  if (stage < 2) { const pts = []; for (let i = 0; i <= 18; i++) { const v = i / 18; pts.push([x0 + w * (0.3 + 0.13 * Math.sin(v * 5.2)), d * v]); } for (let i = 1; i < pts.length; i++) line(g, [pts[i - 1], pts[i]], stage ? '#8b8074' : '#8a6a46', 1 + 9 * (i / 18) ** 1.6); }
  const tree = (x, y, s, i) => { poly(g, [[x - s * 0.32, y], [x, y - s], [x + s * 0.32, y]], deep(pal.tree, 0.2 * noise(i))); poly(g, [[x, y - s], [x + s * 0.32, y], [x + s * 0.06, y]], rgba(pal.light, 0.14)); };
  const house = (x, y, s, i) => { const hw = s * (0.5 + 0.3 * noise(i)), hh = s * 0.46, col = ['#6a5a66', '#74605a', '#5a6272'][i % 3]; g.fillStyle = night ? deep(col, 0.45) : light(col, 0.22); g.fillRect(x - hw / 2, y - hh, hw, hh); poly(g, [[x - hw * 0.6, y - hh], [x, y - hh - s * 0.34], [x + hw * 0.6, y - hh]], night ? '#3a2430' : '#a8543f'); g.fillStyle = rgba(warm, night ? 0.95 : 0.5); for (const q of [-0.24, 0.1]) if (noise(i * 3 + q * 10) > 0.3) g.fillRect(x + hw * q, y - hh * 0.66, hw * 0.16, hh * 0.3); };
  const block = (x, y, s, tall, i) => { const bw = s * (0.42 + 0.34 * noise(i * 3)), bh = s * tall * (0.45 + 0.75 * noise(i * 5 + 1)), col = window.SentaiKeyTurnKit.mix([pal.near, '#4a5674', '#5a4d6c'][i % 3], pal.haze, clamp(0.55 - y / d * 0.6, 0, 0.5)); g.fillStyle = fade(g, x - bw / 2, 0, x + bw / 2, 0, light(col, night ? 0.05 : 0.3), deep(col, night ? 0.3 : 0.06)); g.fillRect(x - bw / 2, y - bh, bw, bh); if (stage > 2 && i % 5 === 0) { line(g, [[x, y - bh], [x, y - bh - s * 0.5]], light(col, 0.2), Math.max(1, s * 0.03)); disc(g, x, y - bh - s * 0.5, Math.max(1, s * 0.035), '#ff6a55'); } const step = Math.max(3, s * 0.13), dot = step * 0.42; g.fillStyle = rgba(i % 4 ? warm : cool, night ? 0.85 : 0.34); for (let yy = y - bh + step * 0.7; yy < y - step * 0.5; yy += step) for (let xx = x - bw / 2 + step * 0.5; xx < x + bw / 2 - dot; xx += step) if (noise(xx * 1.7 + yy * 2.3 + i) > 0.5) g.fillRect(xx, yy, dot, dot * 1.2); };
  const spire = (x, y, s, i) => { const hh = s * (2.4 + 1.6 * noise(i)), bw = s * 0.34, col = night ? '#5a6ab0' : '#cfdcf4'; poly(g, [[x - bw / 2, y], [x - bw * 0.3, y - hh * 0.6], [x, y - hh], [x + bw * 0.3, y - hh * 0.6], [x + bw / 2, y]], fade(g, x - bw / 2, 0, x + bw / 2, 0, light(col, 0.35), col, deep(col, 0.35))); for (const q of [0.4, 0.55, 0.7]) { g.beginPath(); g.ellipse(x, y - hh * q, bw * (1.1 - q * 0.6), bw * 0.16, 0, 0, tau); g.strokeStyle = night ? '#8ffbe4' : '#ffffff'; g.lineWidth = Math.max(1, s * 0.045); g.stroke(); } if (night) K.glow(g, x, y - hh * 0.55, s * 0.8, '#8ffbe4', 0.3); };
  const rows = 7;
  for (let r = 0; r < rows; r++) {
    const v = ((r + 0.4) / rows) ** 1.7, y = d * v, s = lerp(9, 46, v) * clamp(w / 900, 0.62, 1.25), n = Math.round(w / (s * 0.95));
    for (let i = 0; i < n; i++) {
      const x = x0 + w * (i + noise(i * 3 + r * 7)) / n, k = noise(i * 5 + r * 11), q = i + r * 40; if (Math.abs(x - bend(v)) < w * 0.055 * v ** 1.6 + s * 0.5) continue;
      if (stage === 0) { if (k > 0.24) tree(x, y, s * (0.7 + 0.6 * k), q); }
      else if (stage === 1) { if (k > 0.72 && r > 0 && Math.abs(x / w) < 0.4) house(x, y, s * 0.95, q); else if (k > 0.3) tree(x, y, s * (0.6 + 0.5 * k), q); }
      else if (stage === 4 && k > 0.86) spire(x, y, s, q);
      else if (k > (stage === 2 ? 0.42 : 0.24) && r < rows - 1) block(x, y, s, stage === 2 ? 1.3 : stage === 3 ? 1.9 : 1.6, q); else if (k < 0.2) tree(x, y, s * 0.55, q);
    }
  }
  g.fillStyle = fade(g, 0, -4, 0, d * 0.4, rgba(pal.haze, 0.6), rgba(pal.haze, 0)); g.fillRect(x0, -4, w, d * 0.4 + 4);
}
export const NIGHT = { far: '#2c3768', near: '#151b3c', snow: '#b9c6ee', haze: '#34407c', light: '#8fa6ea', ground: '#141c2e', tree: '#152a2a', water: '#3c4c8c' };
export const DAWN = { far: '#8d6d9c', near: '#4a3460', snow: '#ffe3cf', haze: '#f2a88e', light: '#ffc98f', ground: '#4d4a4a', tree: '#33483c', water: '#ffc79a' };
