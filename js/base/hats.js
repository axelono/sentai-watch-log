// Hats: the small ones the crew wears on a holiday, painted once each, and the big ones made for the robot (wear.js).
import { tau, light, deep, fade, line, poly, disc } from './engine.js';

const COLS = ['#ff4b3e', '#3fa7ff', '#ffd23f', '#54d66a', '#ff7ac0'];
// Every hat is drawn about the middle of its brim at (0, 0), w wide, up negative.
export function santaHat(g, w) {
  const h = w * 0.98;
  g.beginPath(); g.moveTo(-w * 0.46, 0); g.bezierCurveTo(-w * 0.42, -h * 0.62, -w * 0.12, -h, w * 0.26, -h * 0.86); g.bezierCurveTo(w * 0.56, -h * 0.74, w * 0.66, -h * 0.4, w * 0.68, -h * 0.16); g.bezierCurveTo(w * 0.56, -h * 0.42, w * 0.44, -h * 0.5, w * 0.34, -h * 0.5); g.bezierCurveTo(w * 0.42, -h * 0.3, w * 0.46, -h * 0.14, w * 0.46, 0); g.closePath();
  g.fillStyle = fade(g, -w * 0.5, 0, w * 0.6, -h * 0.4, '#ff6a58', '#d8261f', '#8a0f14'); g.fill(); g.strokeStyle = 'rgba(60,4,8,.7)'; g.lineWidth = Math.max(0.8, w * 0.014); g.stroke();
  line(g, [[-w * 0.2, -h * 0.2], [-w * 0.1, -h * 0.6], [w * 0.1, -h * 0.8]], 'rgba(255,255,255,.28)', w * 0.03); line(g, [[w * 0.3, -h * 0.16], [w * 0.24, -h * 0.42], [w * 0.34, -h * 0.5]], 'rgba(70,0,6,.4)', w * 0.03);
  const fluff = (x, y, r) => { disc(g, x, y + r * 0.16, r, '#a9b4c4'); disc(g, x, y, r * 0.96, '#eef2f8'); disc(g, x - r * 0.25, y - r * 0.3, r * 0.5, '#ffffff'); };
  for (let i = 0; i < 9; i++) { const u = i / 8 * 2 - 1; fluff(u * w * 0.48, w * 0.03 + w * 0.05 * (1 - u * u), w * 0.105); }
  fluff(w * 0.69, -h * 0.08, w * 0.14);
}
export function partyHat(g, w, k = 0) {
  const h = w * 1.25, col = COLS[k % 5], b = COLS[(k + 2) % 5];
  g.save(); g.beginPath(); g.moveTo(-w * 0.42, 0); g.quadraticCurveTo(0, w * 0.16, w * 0.42, 0); g.lineTo(0, -h); g.closePath(); g.fillStyle = fade(g, -w * 0.42, 0, w * 0.42, 0, light(col, 0.4), col, deep(col, 0.4)); g.fill(); g.clip();
  for (let i = 0; i < 5; i++) { const y = -h * (0.02 + i * 0.22); poly(g, [[-w * 0.5, y], [w * 0.5, y - w * 0.3], [w * 0.5, y - w * 0.16], [-w * 0.5, y + w * 0.14]], i % 2 ? '#fff6dc' : b); }
  g.fillStyle = fade(g, -w * 0.42, 0, w * 0.42, 0, 'rgba(255,255,255,.3)', 'rgba(255,255,255,0)', 'rgba(0,0,0,.35)'); g.fillRect(-w, -h, 2 * w, h * 1.3); g.restore();
  g.strokeStyle = 'rgba(20,10,20,.6)'; g.lineWidth = Math.max(0.7, w * 0.014); g.beginPath(); g.moveTo(-w * 0.42, 0); g.lineTo(0, -h); g.lineTo(w * 0.42, 0); g.stroke();
  for (let i = 0; i < 9; i++) { const a = i * tau / 9; line(g, [[0, -h], [Math.cos(a) * w * 0.17, -h + Math.sin(a) * w * 0.17]], [COLS[i % 5], '#fff6dc'][i % 2], w * 0.05); }
}
export function crownHat(g, w) {
  const h = w * 0.5, gold = fade(g, -w * 0.5, 0, w * 0.5, 0, '#fff2b8', '#f0b93e', '#c58a1c', '#ffe28a', '#8f5f12');
  // the velvet inside, the band with its five points, and a stone in the team's colours on each
  g.beginPath(); g.ellipse(0, -h * 0.5, w * 0.42, h * 0.55, 0, 0, tau); g.fillStyle = fade(g, 0, -h, 0, 0, '#b02c46', '#5c0f22'); g.fill();
  const pts = [[-0.5, 0], [-0.56, -0.98]]; for (let i = 0; i < 4; i++) pts.push([-0.56 + (i + 0.5) * 0.28, -0.42], [-0.56 + (i + 1) * 0.28, i === 1 ? -1.24 : -0.98]); pts.push([0.5, 0]);
  poly(g, pts.map(([x, y]) => [x * w, y * h]), gold, '#5a3a08', Math.max(0.9, w * 0.014));
  g.beginPath(); g.moveTo(-w * 0.51, -h * 0.3); g.quadraticCurveTo(0, -h * 0.12, w * 0.51, -h * 0.3); g.lineTo(w * 0.49, 0); g.quadraticCurveTo(0, h * 0.2, -w * 0.49, 0); g.closePath(); g.fillStyle = gold; g.fill(); g.strokeStyle = '#5a3a08'; g.stroke();
  for (let i = 0; i < 5; i++) { const x = (-0.56 + i * 0.28) * w, y = (i === 2 ? -1.24 : -0.98) * h; disc(g, x, y, w * 0.045, '#fff6d0', '#8f5f12', 1); const X = (i - 2) * 0.2 * w, Y = -h * (0.12 - 0.03 * Math.abs(i - 2)) + h * 0.04; disc(g, X, Y, w * 0.056, deep(COLS[i], 0.45)); disc(g, X, Y, w * 0.044, COLS[i]); disc(g, X - w * 0.014, Y - w * 0.016, w * 0.015, '#ffffff'); }
}
// A knitted scarf round a neck w wide, its end hanging down one side.
export function scarf(g, w, long = w * 1.2) {
  const stripe = (path, dir) => { g.save(); path(); g.fillStyle = fade(g, -w * 0.5, 0, w * 0.5, 0, '#f0503f', '#c8231f', '#7e0f14'); g.fill(); g.clip(); for (let i = -6; i < 14; i++) { const q = i * w * 0.2; g.fillStyle = 'rgba(255,246,226,.92)'; if (dir) g.fillRect(-w, q, 2 * w, w * 0.07); else g.fillRect(q - w * 0.5, -w, w * 0.07, 2 * w); } g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = w * 0.012; for (let i = -20; i < 40; i++) { g.beginPath(); g.moveTo(-w, i * w * 0.045); g.lineTo(w, i * w * 0.045 + w * 0.03); g.stroke(); } g.restore(); path(); g.strokeStyle = 'rgba(50,4,8,.65)'; g.lineWidth = Math.max(0.8, w * 0.014); g.stroke(); };
  const x = w * 0.2; stripe(() => { g.beginPath(); g.moveTo(x - w * 0.13, w * 0.04); g.lineTo(x + w * 0.15, w * 0.04); g.lineTo(x + w * 0.2, long); g.lineTo(x - w * 0.12, long * 1.03); g.closePath(); }, true);
  for (let i = 0; i < 7; i++) line(g, [[x - w * 0.1 + i * w * 0.047, long], [x - w * 0.11 + i * w * 0.05, long + w * 0.12]], i % 2 ? '#fff2dc' : '#c8231f', w * 0.026);
  stripe(() => { g.beginPath(); g.moveTo(-w * 0.52, -w * 0.13); g.quadraticCurveTo(0, w * 0.06, w * 0.52, -w * 0.13); g.lineTo(w * 0.54, w * 0.1); g.quadraticCurveTo(0, w * 0.32, -w * 0.54, w * 0.1); g.closePath(); }, false);
}

// The crew's: baked small, then laid on every head. k: screen pixels to a pixel of their sheet, negative when they face the other way.
const pics = new Map(), styles = { santa: santaHat, party: partyHat, crown: crownHat };
function picOf(kind, i) {
  const id = kind + i; if (!pics.has(id)) { const p = document.createElement('canvas'), W = 96; p.width = W; p.height = W; const g = p.getContext('2d'); g.lineCap = g.lineJoin = 'round'; g.translate(W * 0.44, W * 0.86); styles[kind](g, 50, i); pics.set(id, p); }
  return pics.get(id);
}
export const crewHat = kind => (c, who, x, y, k) => {
  const w = kind === 'party' ? 19 : 26, s = Math.abs(k) * w / 50, p = picOf(kind, kind !== 'party' ? 0 : (who.kind === 'crew' ? Math.floor(who.n / 21) : who.kind.charCodeAt(0) + (+who.kind[1] || 0)) % 5);
  c.save(); c.translate(x, y + Math.abs(k) * (kind === 'santa' ? 6 : 3)); c.scale(k < 0 ? -s : s, s); c.drawImage(p, -96 * 0.44, -96 * 0.86); c.restore();
};
