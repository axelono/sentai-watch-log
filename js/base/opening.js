// What every opening of the base shares: the steel doors that close over the window, the name plate and the confetti.
// js/base/remodel.js (the wings) and js/base/upgrade.js (the hangar's stages) play them.
import { clamp, lerp, noise, light, deep, fade, line, poly, ease } from './engine.js';
import { panel, hazard, rivet, plateFont, flatFont } from './props.js';

export const at = (t, a, b) => clamp((t - a) / (b - a), 0, 1), up = (t, a, b) => ease(at(t, a, b));
export const GOLD = ['#fff0b0', '#e3ae3c', '#8f5f12'], TEAM = ['#e8574a', '#4d8fd6', '#ffcb42', '#58ba87', '#ee8fb4'];

// Paper streamers in the team's colours, t seconds after the first one is let go.
export function confetti(c, t, W, H) {
  const wide = W > 740;
  const m = wide ? 230 : 120;
  for (let i = 0; i < m; i++) {
    const d = noise(i) * 1.8, q = t - d; if (q <= 0) continue;
    const y = -30 + q * (90 + 130 * noise(i + 5)) * (H / 700), x = W * noise(i * 1.7) + 34 * Math.sin(q * 1.6 + i); if (y > H + 20) continue;
    c.save(); c.translate(x, y); c.rotate(q * (1.4 + 2 * noise(i + 2)) + i); c.scale(1, Math.cos(q * 3 + i)); c.fillStyle = TEAM[i % 5]; const s = (wide ? 11 : 8) * (0.6 + 0.7 * noise(i + 8)); if (i % 6) c.fillRect(-s / 2, -s / 3, s, s * 0.62); else c.fillRect(-s * 1.4, -s * 0.12, s * 2.8, s * 0.26); c.restore();
  }
}

// The name plate sliding in, t seconds after it starts, with what it means on a second strip.
export function plate(c, t, W, H, title, line2, low) {
  const wide = W > 740, u = up(t, 0, 0.7), y = H * (low ?? (wide ? 0.8 : 0.78)), x = lerp(-W, 0, u); if (u <= 0) return;
  const name = title.toUpperCase(); let size = Math.min(low ? H * 0.1 : 92, 92, W / 7.4); c.font = plateFont(size); while (c.measureText(name).width > W * 0.78 && size > 20) c.font = plateFont(size -= 1); const w = Math.max(c.measureText(name).width + size * 1.5, size * 5.4), X = W / 2 + x;
  c.save(); c.translate(X, y); c.transform(1, 0, -0.16, 1, 0, 0); c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(-w / 2 + 8, -size * 0.62 + 10, w, size * 1.24); c.fillStyle = '#14161b'; c.fillRect(-w / 2 - 6, -size * 0.62 - 6, w + 12, size * 1.24 + 12); c.fillStyle = fade(c, 0, -size * 0.62, 0, size * 0.62, '#e04a50', '#c1283a', '#7e1622'); c.fillRect(-w / 2, -size * 0.62, w, size * 1.24); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(-w / 2, -size * 0.62, w, size * 0.1); c.restore();
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff3d6'; c.fillText(name, X, y + size * 0.05);
  const s2 = size * 0.4, y2 = y + size * 1.02; c.font = plateFont(s2); const w2 = c.measureText(line2).width + s2 * 1.6, X2 = W / 2 - lerp(-W, 0, up(t, 0.25, 1)); c.save(); c.translate(X2, y2); c.transform(1, 0, -0.16, 1, 0, 0); c.fillStyle = '#ffcb42'; c.fillRect(-w2 / 2, -s2 * 0.72, w2, s2 * 1.44); c.restore(); c.fillStyle = '#1d1a14'; c.fillText(line2, X2, y2 + s2 * 0.05); c.textBaseline = 'alphabetic';
}

// Two steel leaves that meet in the middle of the window, with the milestone stencilled across them.
export function shutters(era, W, H, dpr, number, line2) {
  const half = Math.ceil(W / 2) + 1, pic = [0, 1].map(s => {
    const p = document.createElement('canvas'); p.width = Math.ceil(half * dpr); p.height = Math.ceil(H * dpr); const g = p.getContext('2d'); g.scale(dpr, dpr); g.lineCap = g.lineJoin = 'round';
    const n = Math.ceil(H / 190), m = Math.max(2, Math.round(half / 230)); for (let r = 0; r < n; r++) for (let i = 0; i < m; i++) panel(g, era, i * half / m, r * H / n, half / m, H / n, r * 13 + i * 5 + s * 40, -0.05);
    const x = s ? 0 : half - 26; hazard(g, x, 0, 26, H, era.floorLine, '#1b1a18', 34); g.fillStyle = fade(g, s ? 26 : half - 90, 0, s ? 90 : half - 26, 0, ...(s ? ['rgba(0,0,0,.5)', 'rgba(0,0,0,0)'] : ['rgba(0,0,0,0)', 'rgba(0,0,0,.5)'])); g.fillRect(s ? 26 : half - 90, 0, 64, H);
    // both leaves carry the same plaque about the seam, each showing its own half
    g.save(); g.translate(s ? 0 : half, 0); const cx = 0;
    const big = Math.min(W * 0.34, H * 0.34); { const pw = Math.min(W * 0.46, big * 1.75), y0 = H * 0.43 - big * 0.72, y1 = H * 0.43 + big * 0.62 + Math.min(64, W / 11) * 2.3; const box = (m, col) => poly(g, [[-pw + 26 - m, y0 - m], [pw - 26 + m, y0 - m], [pw + m, y0 + 26 - m], [pw + m, y1 - 26 + m], [pw - 26 + m, y1 + m], [-pw + 26 - m, y1 + m], [-pw - m, y1 - 26 + m], [-pw - m, y0 + 26 - m]], col);
      box(9, 'rgba(0,0,0,.55)'); box(5, fade(g, 0, y0, 0, y1, ...GOLD)); box(0, fade(g, 0, y0, 0, y1, '#232a33', '#12161c')); line(g, [[0, y0], [0, y1]], 'rgba(0,0,0,.8)', 3); for (const X of [-pw + 24, pw - 24]) for (const Y of [y0 + 24, y1 - 24]) rivet(g, X, Y, 5, '#cfa04a'); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = plateFont(big); g.fillStyle = '#14161b'; g.fillText(String(number), cx + 6, H * 0.43 + 8); g.fillStyle = fade(g, 0, H * 0.43 - big * 0.4, 0, H * 0.43 + big * 0.4, ...GOLD.slice(0, 2)); g.fillText(String(number), cx, H * 0.43);
    const s2 = Math.min(64, W / 11); g.font = plateFont(s2); g.fillStyle = '#fff3d6'; g.fillText('SEASONS DONE', cx, H * 0.43 + big * 0.52 + s2 * 0.5); g.font = flatFont(s2 * 0.5); g.fillStyle = era.floorLine; g.fillText(line2, cx, H * 0.43 + big * 0.52 + s2 * 1.5); g.restore();
    return p;
  });
  return (c, u) => { const o = (1 - u) * half; c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = u < 1 ? 24 : 0; c.drawImage(pic[0], -o + W / 2 - half, 0, half, H); c.drawImage(pic[1], W / 2 + o, 0, half, H); c.restore(); };
}
