// Feeding the television: the episodes that are left in the season are wound round the main screen's set, and every time one is
// logged the set eats it (Axel, 2026-12-26: "i think feeding the tv wins"; 2027-01-02: "i thought it was going to be tape around the
// tv and when i log an episode it eats it"). Film in the cave, then tape: it gets shorter. A modern set has no reason to eat tape
// ("the film doesn't work as well in later stages", "maybe it getting injected or something of the style"), and every base
// gets its own way ("we need an idea per base at this point"): the third's whole season is clamped to its side as one big injector, the
// fourth's comes down a glass tube one numbered capsule at a time, and round the last one's glass a magnetic ring goes down and leaves
// the next episode behind it. There is nothing to press or drag: it watches what the log button says (js/log-button.js) and never holds it up. A log that fails is taken
// back, the last one goes in with a bigger push, and the next season is there whole the first time the set is in view.
import { clamp, lerp, tau, noise, fade, line, poly, disc, glow, ease, moving } from './engine.js';
import { rivet, plateFont } from './props.js';
import { dataFile } from '../storage.js';

const INK = '#0b0d11';
const box = (g, x, y, w, h, r, fill, edge, lw = 1.5) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (edge) { g.strokeStyle = edge; g.lineWidth = lw; g.stroke(); } };
const write = (g, text, x, y, size, fill) => { g.font = plateFont(size); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fill; g.fillText(text, x, y); };

// The slot in the strip under the screen: w by h about its middle. open: how far its flap is pushed in.
const PLATES = [['#7c5029', '#3c220e', '#a8733c', '#6b431f', '#f4e0b0', 'FEED ME'], ['#66726a', '#39433d', '#8f9c92', '#55615a', '#f2f6f2', 'EPISODES']];
function slot(g, stage, w, h, open, hungry) {
  const [a, b, c, d, ink, word] = PLATES[stage], W = w / 2, H = h / 2; box(g, -W - 5, -H - 5, w + 10, h + 10, 6, fade(g, 0, -H - 5, 0, H + 5, a, b), INK, 2.2); line(g, [[-W - 2, -H - 3.4], [W + 2, -H - 3.4]], 'rgba(255,255,255,.35)', 1.2);
  g.save(); g.beginPath(); g.roundRect(-W, -H, w, h, 3); g.clip(); g.fillStyle = '#05060a'; g.fillRect(-W, -H, w, h); const warm = g.createLinearGradient(0, H, 0, -H); warm.addColorStop(0, `rgba(255,178,70,${0.28 + 0.4 * hungry})`); warm.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = warm; g.globalAlpha = open; g.fillRect(-W, -H, w, h); g.globalAlpha = 1;
  const e = h * (1 - 0.84 * open); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(-W, -H + e, w, 4 * open + 0.01); g.save(); g.translate(0, -H); g.scale(1, e / h); g.fillStyle = fade(g, 0, 0, 0, h, d, c, d); g.fillRect(-W, 0, w, h); line(g, [[-W, h - 1.5], [W, h - 1.5]], 'rgba(255,255,255,.4)', 2); write(g, word, 0, h / 2 + 0.5, h * 0.62, ink); g.restore(); g.fillStyle = `rgba(0,0,0,${0.45 * open})`; g.fillRect(-W, -H, w, e);
  g.restore(); g.beginPath(); g.roundRect(-W, -H, w, h, 3); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
}

// ---------- the way round the set ----------
// Out from under the flap, over the lip, slack under the set, up behind its bottom corner and over the edge to the front again, up
// the right, slantwise over the top corner, along the top, round a roller and down the left. Returns where it is at any length
// along it, as x, y and which way it runs; before 0 it is still in the mouth.
function way({ W, x0, y0, bottom, top, sag, fw, end }) {
  const pts = [], k = fw / 17, r = fw / 2 + 5, L = fw * 0.3, low = bottom + sag, mid = x0 + Math.max(60, (W - x0) * 0.34), A = [W - 96 * k, bottom + 13 * k], big = k > 1;
  const curve = (a, b, c, d, n) => { for (let i = pts.length ? 1 : 0; i <= n; i++) { const u = i / n, v = 1 - u; pts.push([v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0], v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1]]); } };
  // straight from corner to corner, each one turned softly over the length given
  const along = list => { for (let i = 1; i < list.length; i++) { const [x, y, soft = 0] = list[i], [a, b] = pts.at(-1), d = Math.hypot(x - a, y - b), next = list[i + 1], q = [lerp(x, a, soft / d), lerp(y, b, soft / d)]; for (let n = 1; n <= 12; n++) pts.push([lerp(a, q[0], n / 12), lerp(b, q[1], n / 12)]); if (next) { const e = Math.hypot(next[0] - x, next[1] - y), z = [lerp(x, next[0], soft / e), lerp(y, next[1], soft / e)]; for (let n = 1; n <= 8; n++) { const u = n / 8, v = 1 - u; pts.push([v * v * q[0] + 2 * v * u * x + u * u * z[0], v * v * q[1] + 2 * v * u * y + u * u * z[1]]); } } } };
  const tl = [L + r, top + r - 1];
  curve([x0, y0], [x0, low - 4], [x0 + 22, low], [mid, low], 24); curve([mid, low], [lerp(mid, A[0], 0.6), low], [A[0] - 26 * k, A[1] + 9 * k], A, 20);
  along([A, [W + 11 * k, bottom - 80 * k, 22 * k], [W - 5 * k, bottom - 168 * k, 34 * k], [W - 2 * k, (big ? 40 : 74) * k + top, (big ? 14 : 26) * k], [W - (big ? 28 : 64) * k, top + 2, (big ? 12 : 20) * k], [tl[0], tl[1] - r]]);
  for (let i = 1; i <= 10; i++) pts.push([tl[0] - Math.sin(i * tau / 40) * r, tl[1] - Math.cos(i * tau / 40) * r]); along([null, [L + 1, end]]);
  const far = [0]; for (let i = 1; i < pts.length; i++) far.push(far[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const at = s => { if (s <= 0) return [x0, y0 + s, 0, 1]; let lo = 0, hi = far.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (far[m] > s) hi = m; else lo = m; } const d = far[hi] - far[lo] || 1, u = Math.min(1.5, (s - far[lo]) / d), tx = (pts[hi][0] - pts[lo][0]) / d, ty = (pts[hi][1] - pts[lo][1]) / d; return [lerp(pts[lo][0], pts[hi][0], u), lerp(pts[lo][1], pts[hi][1], u), tx, ty]; };
  return { at, long: far.at(-1), rollers: [tl], holds: [0.37, 0.62, 0.88].map(u => far.at(-1) * u), corner: [W - 150 * k, bottom - 84 * k] };
}

// ---------- what it is made of ----------
// q: { trace(o): the line of it, o to the side; fw its width; p one episode's length; off how far the pattern has run on; each(f): f at every episode with its number }
const stroke = (g, q, o, w, col, dash, off = 0) => { g.beginPath(); q.trace(o); g.setLineDash(dash ?? []); g.lineDashOffset = off; g.strokeStyle = col; g.lineWidth = w; g.stroke(); g.setLineDash([]); };
const body = (g, q, w, col) => { g.save(); g.translate(1.5, 4); stroke(g, q, 0, w + 2, 'rgba(0,0,0,.4)'); g.restore(); stroke(g, q, 0, w + 3.4, INK); stroke(g, q, 0, w, col); };
const FILM = (g, q) => {
  const { fw, p, off } = q, e = fw / 2 - fw * 0.13; body(g, q, fw, '#1d1613'); stroke(g, q, -fw * 0.47, 1, 'rgba(255,226,180,.35)'); for (const o of [-e, e]) stroke(g, q, o, fw * 0.12, '#efe4c8', [fw * 0.14, fw * 0.2], off);
  q.each(n => { const w = p * 0.86, h = fw * 0.58; g.drawImage(q.art[n % 5 ? n % PICTURES.length : PICTURES.length], -w / 2, -h / 2, w, h); if (n % 5 === 0) write(g, n, 0, 0.5, fw * 0.56, '#33251a'); });
};
const TAPE = (g, q) => { const { fw, p, off } = q, w = fw * 0.8; body(g, q, w, '#33221c'); stroke(g, q, -w * 0.26, w * 0.16, 'rgba(255,214,180,.42)'); stroke(g, q, w * 0.34, w * 0.1, 'rgba(0,0,0,.35)'); stroke(g, q, 0, w, '#f2ead2', [fw * 0.22, p - fw * 0.22], off + fw * 0.11); q.each(n => write(g, n, 0, 0.5, fw * 0.52, '#ffe2b8')); };
// What was shot on the film, 30 by 10: nothing of the season, only what any of them might have. The last is a numbered leader.
const back = (g, a, b) => { g.fillStyle = fade(g, 0, 0, 0, 10, a, b); g.fillRect(0, 0, 30, 10); }, DARK = '#2a1b16';
const PICTURES = [
  g => { back(g, '#8fb3b8', '#e2c79a'); disc(g, 21, 4, 2, '#f6ead0'); poly(g, [[0, 10], [7, 3], [12, 8], [16, 5], [23, 10]], DARK); },
  g => { back(g, '#c98a6a', '#eccb9c'); g.fillStyle = DARK; [[1, 5, 4], [6, 2, 4], [11, 4, 5], [17, 1.5, 3], [21, 5, 4], [26, 3, 3]].forEach(([x, y, w]) => g.fillRect(x, y, w, 10)); },
  g => { back(g, '#7f97a8', '#d9c6a0'); g.fillStyle = '#6b5138'; g.fillRect(0, 8.2, 30, 2); ['#c23b34', '#345fa8', '#d9a52e', '#3f7f50', '#c9789a'].forEach((c, i) => line(g, [[7 + i * 4, 4.4 + (i % 2) * 0.5], [7 + i * 4, 8.6]], c, 2)); },
  g => { back(g, '#5b4a52', '#b98a66'); poly(g, Array.from({ length: 16 }, (_, i) => { const a = i * tau / 16, d = i % 2 ? 2.4 : 5.4; return [15 + Math.cos(a) * d * 1.5, 5.4 + Math.sin(a) * d]; }), '#efb45a'); disc(g, 15, 5.4, 2, '#fff0cc'); },
  g => { back(g, '#a7b59a', '#e0cfa4'); g.fillStyle = DARK; g.fillRect(13, 0.8, 4, 3); g.fillRect(8, 3.4, 14, 3); g.fillRect(11, 6, 8, 4); g.fillRect(7, 4.5, 2.6, 5.5); g.fillRect(20.4, 4.5, 2.6, 5.5); },
  g => { back(g, '#8c9dbb', '#e6c3a2'); g.fillStyle = '#4d6a78'; g.fillRect(0, 7.4, 30, 3); poly(g, [[8, 6], [23, 6], [20, 8.6], [10, 8.6]], DARK); g.fillStyle = DARK; g.fillRect(13, 3, 4, 3); }
];
const leader = g => { back(g, '#efe3c6', '#d9c8a2'); line(g, [[0, 5], [30, 5]], 'rgba(60,40,25,.3)', 0.5); line(g, [[15, 0], [15, 10]], 'rgba(60,40,25,.3)', 0.5); };

// ---------- the third set: a season in one injector ----------
// The season's own colour, made bright enough to glow.
function dyes(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo, h = !d ? 0 : hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4, sat = d < 0.08 ? 0.2 : 0.92;
  const at = l => '#' + [0, 8, 4].map(n => { const q = (n + h * 2) % 12; return Math.round(255 * (l - sat * Math.min(l, 1 - l) * Math.max(-1, Math.min(q - 3, 9 - q, 1)))).toString(16).padStart(2, '0'); }).join(''); return { deep: at(0.3), mid: at(0.55), hot: at(0.78) };
}
const across = (g, x, w, ...cols) => fade(g, x - w / 2, 0, x + w / 2, 0, ...cols);
// v: { cx its middle, k its scale, top and low the ends of what can be filled, ty where it goes in, sx the edge of the picture,
//      level how high it stands, total; push 0 to 1 how hard it is pressed, flow how much is on its way in, c its colours }
const mark = (g, v, w, over, under) => { for (let n = 0; n <= v.total; n++) { const y = lerp(v.low, v.top, n / v.total), l = n % 10 ? n % 5 ? 0.3 : 0.5 : 0.8; line(g, [[v.cx - w / 2, y], [v.cx - w / 2 + w * l, y]], y < v.level ? under : over, n % 5 ? 1 : 1.5); } };
function glass(g, v, w) {
  const { cx, k, top, low, level, c } = v, T = top - 14 * k; box(g, cx - w / 2, T, w, low - T + 4 * k, 3 * k, across(g, cx, w, '#0a1016', '#25323c', '#10181f'), INK, 2.2);
  if (low - level > 0.5) { g.save(); g.shadowColor = c.mid; g.shadowBlur = 26 * k; g.fillStyle = c.mid; g.fillRect(cx - w / 2 + 1, level, w - 2, low - level); g.restore(); line(g, [[cx - w / 2, level], [cx - w / 2, low]], INK, 2.2); line(g, [[cx + w / 2, level], [cx + w / 2, low]], INK, 2.2); g.fillStyle = across(g, cx, w, c.deep, c.mid, c.hot, c.mid, c.deep); g.fillRect(cx - w / 2 + 1, level, w - 2, low - level + 3 * k); for (let i = 0; i < 9; i++) { const y = lerp(level + 6 * k, low, noise(i + 3)); if (y < low - 2) disc(g, cx + (noise(i + 20) - 0.5) * w * 0.55, y, (0.7 + 0.9 * noise(i + 40)) * k, 'rgba(255,255,255,.5)'); } }
  mark(g, v, w, 'rgba(255,255,255,.85)', 'rgba(190,214,226,.5)');
}
const shine = (g, v, w) => { const { cx, k, top, low } = v; g.fillStyle = 'rgba(255,255,255,.42)'; g.fillRect(cx + w * 0.22, top - 10 * k, w * 0.12, low - top + 8 * k); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(cx - w * 0.4, top - 10 * k, w * 0.1, low - top + 8 * k); };
// From its foot round into the edge of the picture: a pipe that lights up as some of it goes through.
function spout(g, v, w, r, cols) {
  const { cx, k, low, ty, sx, flow, c } = v, P = [[cx, low + 2 * k], [cx, ty - r * 1.2], [cx - r * 0.35, ty - r * 0.35], [cx - r * 1.2, ty], [sx - 1 * k, ty]]; g.lineCap = 'butt'; line(g, P, INK, r + 4); line(g, P, cols[1], r); line(g, P.map(([x, y]) => [x + r * 0.14, y - r * 0.14]), cols[0], r * 0.42);
  if (flow > 0.01) { g.globalAlpha = Math.min(1, flow); line(g, P, c.mid, r * 0.62); line(g, P, c.hot, r * 0.26); g.globalAlpha = 1; glow(g, sx, ty, 26 * k, c.mid, 0.9 * Math.min(1, flow)); }
  box(g, sx - 3 * k, ty - r * 0.95, 6 * k, r * 1.9, 1.5 * k, fade(g, 0, ty - r, 0, ty + r, cols[0], cols[1]), INK, 1.8); poly(g, [[sx - 3 * k, ty - r * 0.45], [sx - 7 * k, ty - 1.6 * k], [sx - 7 * k, ty + 1.6 * k], [sx - 3 * k, ty + r * 0.45]], flow > 0.3 ? c.hot : '#dfe6ea', INK, 1.5);
}
const grip = (g, v, y, w, a, b) => { const { cx, k, W } = v; box(g, W - 19 * k, y - 4.5 * k, cx - W + 19 * k, 9 * k, 1.5 * k, b, INK, 1.8); box(g, cx - w / 2 - 2.5 * k, y - 6 * k, w + 5 * k, 12 * k, 2.5 * k, across(g, cx, w, b, a, '#ffffff', a, b), INK, 2); line(g, [[cx - w / 2, y + 2.5 * k], [cx + w / 2, y + 2.5 * k]], 'rgba(0,0,0,.3)', 1.2); };
const INJECTORS = {
  // Glass and brass: a pump on top, a spring that follows the piston down, and a valve that lets off steam.
  2(g, v) {
    const { cx, k, top, low, level, push, puff } = v, w = 17 * k, A = '#f0c35a', B = '#8e5a1c', C = '#c98f33', T = top - 14 * k, head = T - 24 * k + 4 * k * push; glass(g, v, w);
    const from = T + 1, to = level - 9 * k, n = 13; for (let i = 0; i < n; i++) { const a = lerp(from, to, i / n), b = lerp(from, to, (i + 0.5) / n), z = lerp(from, to, (i + 1) / n); line(g, [[cx + w * 0.34, b], [cx - w * 0.34, z]], '#4f5a61', 1.5 * k); line(g, [[cx - w * 0.34, a], [cx + w * 0.34, b]], INK, 3.4 * k); line(g, [[cx - w * 0.34, a], [cx + w * 0.34, b]], '#d5dde1', 1.8 * k); }
    box(g, cx - w / 2 + 1, level - 9 * k, w - 2, 9 * k, 1.5 * k, across(g, cx, w, B, A, '#fff0b8', A, B), INK, 1.6); line(g, [[cx - w / 2 + 2, level - 4.5 * k], [cx + w / 2 - 2, level - 4.5 * k]], '#2a1a0a', 1.8 * k); shine(g, v, w);
    for (const u of [0.24, 0.76]) grip(g, v, lerp(top, low, u), w, A, B);
    box(g, cx - 12 * k, T - 5 * k, 24 * k, 10 * k, 2 * k, across(g, cx, 24 * k, B, A, '#fff0b8', C, B), INK, 2); box(g, cx - 8 * k, head, 16 * k, T - 5 * k - head, 2, across(g, cx, 16 * k, '#56636b', '#dfe6ea', '#7d8a92'), INK, 2); box(g, cx - 11.5 * k, head - 8 * k, 23 * k, 10 * k, [5 * k, 5 * k, 2, 2], across(g, cx, 23 * k, B, A, '#fff0b8', C, B), INK, 2);
    line(g, [[cx - 8 * k, head + 9 * k], [cx - 14 * k, head + 9 * k], [cx - 14 * k, head + 2 * k]], INK, 5.6 * k); line(g, [[cx - 8 * k, head + 9 * k], [cx - 14 * k, head + 9 * k], [cx - 14 * k, head + 2 * k]], C, 3 * k); box(g, cx - 17.5 * k, head - 2 * k, 7 * k, 5 * k, 1.5, '#d8332c', INK, 1.6);
    spout(g, v, w, 9 * k, ['#f4d07a', '#a8702a']); box(g, cx - 11.5 * k, low + 1 * k, 23 * k, 9 * k, 2 * k, across(g, cx, 23 * k, B, A, '#fff0b8', C, B), INK, 2); box(g, cx - 7.5 * k, low + 10 * k, 15 * k, 5 * k, 1, across(g, cx, 15 * k, B, A, B), INK, 1.8);
    if (puff > 0 && puff < 1) for (let i = 0; i < 7; i++) { const u = clamp(puff * 1.5 - i * 0.07, 0, 1), x = cx - 14 * k + (noise(i) - 0.35) * 30 * k * u, y = head - 6 * k - (16 + 16 * noise(i + 9)) * k * ease(u), z = (3 + 10 * u) * k, a = 0.75 * Math.sin(Math.PI * Math.min(1, u * 1.02)) ** 0.7 * (u < 1 ? 1 : 0), q = g.createRadialGradient(x, y, 0, x, y, z); q.addColorStop(0, `rgba(250,252,255,${a})`); q.addColorStop(0.5, `rgba(240,246,250,${a * 0.6})`); q.addColorStop(1, 'rgba(240,246,250,0)'); disc(g, x, y, z, q); }
  }
};

// ---------- the fourth set: a capsule down a glass tube ----------
// v: { cx, k, W, H, home where a capsule waits, foot where it is taken in, sb under the picture, n the one on its way (f of the way,
//      0 while it waits), left, total, kick how hard it has just landed, lit how far up the tube has lit, c }
const STEEL = ['#4a545e', '#eef3f7', '#aab5bf', '#39424b'];
function pod(g, x, y, k, n, c, gold) {
  const w = 21 * k, h = 43 * k, t = 7 * k; g.fillStyle = gold ? across(g, x, w, '#b8801e', '#ffe48a', '#fff6cf', '#d99a2a') : across(g, x, w, c.deep, c.mid, c.hot, c.mid, c.deep); g.fillRect(x - w / 2, y - h / 2, w, h); line(g, [[x - w / 2, y - h / 2], [x - w / 2, y + h / 2]], INK, 2); line(g, [[x + w / 2, y - h / 2], [x + w / 2, y + h / 2]], INK, 2);
  for (const e of [-1, 1]) { box(g, x - w / 2 - 1, y + e * (h / 2 - t / 2) - t / 2, w + 2, t, e < 0 ? [6 * k, 6 * k, 1, 1] : [1, 1, 6 * k, 6 * k], across(g, x, w, ...STEEL), INK, 1.8); g.fillStyle = gold ? '#8a5a10' : '#e9b93c'; g.fillRect(x - w / 2, y + e * (h / 2 - t) - 1 * k, w, 2 * k); }
  box(g, x - w / 2 + 1, y - 9 * k, w - 2, 18 * k, 2 * k, '#fbf7ea', INK, 1.4); write(g, n, x, y + 0.8 * k, 15 * k, '#14181d'); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x - w * 0.36, y - h / 2 + t, w * 0.12, h - t * 2);
}
function tube(g, v) {
  const { cx, k, W, H, sb, home, foot, n, f, left, total, kick, lit, c, drop } = v, w = 27 * k, T = home - 29 * k, E = sb - 2 * k, fall = f > 0.1 ? Math.min(1, (f - 0.1) / 0.5) ** 2.1 : 0, y = lerp(home, foot, fall) - (f < 0.1 ? 3 * k * Math.sin(f * 10 * Math.PI) : 0), falling = f > 0.1 && f < 0.6;
  box(g, cx - w / 2, T, w, E - T + 8 * k, 2, across(g, cx, w, '#16224c', '#223468', '#121b40'), INK, 2.4); g.save(); g.beginPath(); g.rect(cx - w / 2 + 1, T, w - 2, E - T + 8 * k); g.clip();
  if (lit > 0) { const a = lerp(E, T - 90 * k, lit), q = g.createLinearGradient(0, a - 90 * k, 0, a + 190 * k); q.addColorStop(0, 'rgba(255,214,110,0)'); q.addColorStop(0.3, 'rgba(255,226,140,.95)'); q.addColorStop(1, 'rgba(255,190,70,0)'); g.fillStyle = q; g.fillRect(cx - w / 2, T, w, E - T + 8 * k); }
  if (falling) { for (let i = 0; i < 9; i++) { const x = cx + (noise(i + 4) - 0.5) * w * 0.85, l = (30 + 90 * noise(i)) * k * Math.min(1, fall * 4), a = y - 20 * k - 26 * noise(i + 8) * k; line(g, [[x, a], [x, a - l]], `rgba(190,232,255,${0.25 + 0.35 * noise(i + 2)})`, 1.6 * k); } const q = g.createLinearGradient(0, y - 130 * k, 0, y); q.addColorStop(0, 'rgba(88,216,255,0)'); q.addColorStop(1, 'rgba(120,226,255,.5)'); g.fillStyle = q; g.fillRect(cx - w / 2, y - 130 * k, w, 130 * k); }
  if (n <= total && f < 0.62 && drop < 1) pod(g, cx, y - 70 * k * drop, k, n, c, n === total); if (n < total && f > 0.66) pod(g, cx, home - 66 * k * (1 - ease(clamp((f - 0.66) / 0.3, 0, 1))), k, n + 1, c, n + 1 === total); g.restore();
  g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(cx - w * 0.38, T, w * 0.1, E - T); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(cx + w * 0.3, T, w * 0.08, E - T);
  const hoop = (q, hh) => { const near = falling ? clamp(1 - Math.abs(q - y) / (70 * k), 0, 1) : 0; if (near) glow(g, cx, q, 26 * k, '#58d8ff', near * 0.7); box(g, cx - w / 2 - 2.5 * k, q - hh / 2, w + 5 * k, hh, 2 * k, across(g, cx, w, ...STEEL), INK, 1.8); g.fillStyle = near > 0.05 ? '#c9f6ff' : '#3f7fd8'; g.fillRect(cx - w / 2 - 1.5 * k, q - 1 * k, w + 3 * k, 2 * k); };
  for (const u of [0.22, 0.48, 0.74]) { const q = lerp(home + 54 * k, E, u); box(g, W - 22 * k, q - 3 * k, cx - W + 20 * k, 6 * k, 1, '#39477c', INK, 1.4); hoop(q, 9 * k); }
  // where it waits, and how many are still to come
  box(g, cx - 16 * k, T - 11 * k, 32 * k, 13 * k, [7 * k, 7 * k, 2, 2], across(g, cx, 32 * k, ...STEEL), INK, 2); box(g, cx - 6 * k, T - 16 * k, 12 * k, 6 * k, 2, '#39477c', INK, 1.8); g.fillStyle = f > 0 && f < 0.16 ? '#ffe28a' : '#58d8ff'; g.fillRect(cx - 11 * k, T - 5 * k, 22 * k, 2.4 * k);
  const a = home + 26 * k; box(g, cx - 20 * k, a, 34.5 * k, 29 * k, 3 * k, fade(g, 0, a, 0, a + 29 * k, '#6c7fbd', '#26325e'), INK, 2); box(g, cx - 17 * k, a + 3 * k, 28.5 * k, 23 * k, 2, '#060b1c', INK, 1.4); write(g, left, cx - 2.8 * k, a + 11.5 * k, 16 * k, '#8defff'); write(g, 'LEFT', cx - 2.8 * k, a + 22 * k, 7 * k, '#a9c4ef');
  // the mouth in the set
  const z = 3.5 * k * kick; if (kick > 0.05) glow(g, cx, E + 6 * k, 46 * k, '#58d8ff', kick * 0.8); box(g, cx - 19 * k - z * 0.5, E + 2 * k + z, 33.5 * k + z, H - E - 3 * k, 4 * k, fade(g, 0, E, 0, H, '#8fa2d8', '#39477c', '#18204a'), INK, 2.4); hoop(E + 3 * k + z, 9 * k); const m = (E + H) / 2 + 5 * k + z; box(g, cx - 14 * k, m - 5 * k, 23.5 * k, 10 * k, 2, '#060b1c', INK, 1.4); g.fillStyle = kick > 0.05 ? '#d9fbff' : '#2c6fa8'; for (let i = 0; i < 3; i++) g.fillRect(cx - 11 * k + i * 6.6 * k, m - 2 * k, 4.6 * k, 4 * k);
}

// ---------- the last set: a magnetic ring round the glass ----------
// One of the rings that carry a key down to the vault in this base (rides.js), big enough for the set. far: the half behind the glass.
function ringArt(g, v, far) {
  const { X, rx, ry, k, total, lit, c } = v, wall = 14 * k, Y = v.Y - wall / 2, rim = 9 * k, ax = rx - rim, ay = ry - rim * 0.42, A = far ? Math.PI : 0, B = A + Math.PI, steel = (...q) => fade(g, X - rx, 0, X + rx, 0, ...q);
  const band = (px, py, a, b, col, lw) => { g.beginPath(); g.ellipse(X, Y + a, px, py, 0, A, B); g.ellipse(X, Y + b, px, py, 0, B, A, true); g.closePath(); g.fillStyle = col; g.fill(); if (lw) { g.strokeStyle = '#10151b'; g.lineWidth = lw; g.stroke(); } };
  const px = far ? ax : rx, py = far ? ay : ry; for (const [o, a] of [[13, 0.08], [7, 0.13]]) band(px, py, -o * k, wall + o * k, `rgba(110,222,255,${a})`);
  band(px, py, 0, wall, far ? steel('#39444e', '#6f7d89', '#39444e') : steel('#6c7883', '#dfe7ec', '#ffffff', '#c3ced7', '#5f6b76'), 2.2); band(px, py, wall * 0.26, wall * 0.78, far ? '#1a242d' : '#131d26');
  for (let i = 0; i < total; i++) { const a0 = (i + 0.2) / total * tau, a1 = (i + 0.8) / total * tau; if ((a0 > Math.PI) !== far) continue; const at = (a, h) => [X + Math.cos(a) * px, Y + Math.sin(a) * py + wall * h], on = i < lit; if (on && !far) poly(g, [at(a0, 0.1), at(a1, 0.1), at(a1, 0.94), at(a0, 0.94)], 'rgba(110,226,255,.28)'); poly(g, [at(a0, 0.36), at(a1, 0.36), at(a1, 0.68), at(a0, 0.68)], on ? far ? '#57bfe4' : '#b9f5ff' : '#33434f'); }
  g.beginPath(); g.ellipse(X, Y, rx, ry, 0, A, B); g.ellipse(X, Y, ax, ay, 0, B, A, true); g.closePath(); g.fillStyle = far ? steel('#7d8a95', '#c5d0d8', '#7d8a95') : steel('#a9b5bf', '#ffffff', '#e3eaef', '#a9b5bf'); g.fill(); g.strokeStyle = '#10151b'; g.lineWidth = 1.8; g.stroke();
  if (!far) for (const a of [0.2, 0.5, 0.8]) { const x = X + Math.cos(a * Math.PI) * rx, y = Y + Math.sin(a * Math.PI) * ry; box(g, x - 9 * k, y - 4 * k, 18 * k, wall + 8 * k, 4 * k, fade(g, x - 9 * k, 0, x + 9 * k, 0, '#ffffff', '#b4c0ca', '#66727d'), '#10151b', 2); box(g, x - 4.5 * k, y + wall * 0.22, 9 * k, wall * 0.6, 2 * k, c.mid, '#10151b', 1.2); line(g, [[x - 2.5 * k, y + wall * 0.38], [x + 2.5 * k, y + wall * 0.38]], 'rgba(255,255,255,.7)', 1.2 * k); }
}
// The rollers it runs over, and what holds it to the set halfway: one pair for each stage.
const WHEELS = [['#d9a566', '#8a5a2c', '#c9d0d6'], ['#dfe6ea', '#76828a', '#3a4248']];
const wheel = (g, stage, r, turn) => { const [a, b, c] = WHEELS[stage]; disc(g, 1, 2.5, r + 1.5, 'rgba(0,0,0,.4)'); disc(g, 0, 0, r + 1.5, INK); disc(g, 0, 0, r, fade(g, 0, -r, 0, r, a, b)); g.save(); g.rotate(turn); for (let i = 0; i < 3; i++) { const q = i * tau / 3; disc(g, Math.cos(q) * r * 0.58, Math.sin(q) * r * 0.58, r * 0.17, 'rgba(0,0,0,.5)'); } g.restore(); disc(g, 0, 0, r * 0.3, c); };
const hold = (g, stage, fw) => { const [a, b] = WHEELS[stage]; box(g, -3, -fw / 2 - 5, 6, fw + 10, 2.5, fade(g, 0, -fw / 2, 0, fw / 2, a, b), INK, 1.6); for (const q of [-1, 1]) rivet(g, 0, q * (fw / 2 + 2.6), 1.3, '#eef2f4'); };

// ---------- on the page ----------
const PLACE = 'sentai-hq:reel:' + dataFile, GULP = 0.55, soft = (u, a = 0, b = 1) => { const q = clamp((u - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); }, layer = name => { const c = document.createElement('canvas'); c.className = name; c.setAttribute('aria-hidden', 'true'); return c; };
let set = null;
export function dressFeed(stage) {
  const frame = document.querySelector('.console.frame'), button = document.getElementById('log-next'); if (!frame || !button) return;
  set ??= feeder(frame, button); set.dress(stage);
}
// For the preview bar: eat one, spit one back, leave one, wind a new one on.
export const tryFeed = what => set?.[what]?.();
function feeder(frame, button) {
  const mouth = layer('feed-slot'), strip = layer('feed-strip'), m = mouth.getContext('2d'), g = strip.getContext('2d'), dpr = Math.min(2, Math.max(1, devicePixelRatio || 1)); screen = frame.querySelector('.screen'); frame.append(mouth, strip); const far = layer('feed-far'); far.hidden = true; frame.prepend(far);
  let stage = -1, L = null, art = null, c = null, seen = false, busy = false, total = 0, season = '', eaten = 0, lead = 0, open = 0, hungry = 0, shiver = 0, clock = 0, puff = 0, pos = 0, ghost = 1, echoes = [], push = 0, flow = 0, dyed = -1e9, extra = 0, waiting = false;
  const number = () => Number(button.querySelector('.log-ep')?.textContent.match(/\d+/)?.[0] ?? 0), who = () => button.querySelector('.log-lamp')?.dataset.season ?? '';
  // How many of the season are gone: what the button asks for next is still there, until it is on its way.
  const gone = () => clamp(number() - (['sending', 'logged'].includes(button.dataset.state) ? 0 : 1) + extra, 0, total);
  function lay() {
    const W = frame.clientWidth, H = frame.clientHeight; if (!W || stage < 0) return false; const box = frame.getBoundingClientRect(), big = W > 620, foot = parseFloat(getComputedStyle(frame).getPropertyValue('--foot')) || 44, side = Math.floor(Math.min(16, box.left, document.documentElement.clientWidth - box.right));
    const q4 = stage === 4 && { k: big ? 1.5 : 1, room: Math.floor(Math.min(44, box.left, document.documentElement.clientWidth - box.right)) };
    if (q4) { const { k, room } = q4, ry = (big ? 24 : 19) * k, rx = W / 2 + room - 3, h = Math.ceil(ry * 2 + 60 * k); L = { W, H, k, room, rx, ry, X: W / 2 + room, Y: h / 2, h, from: -15 * k - ry * 0.55, to: H - 40 }; return true; }
    if (stage === 3) { const q = screen.getBoundingClientRect(), k = big ? 1.5 : 1, cx = Math.min(W - 8 * k, W + side - 16 * k), home = 44 * k, ox = Math.floor(cx - 50 * k); L = { W, H, k, cx, home, foot: H - 2, sb: q.bottom - box.top, up: big ? 50 : 34, ox, wide: W + side - ox, tall: H + 12 }; return true; }
    if (stage === 2) { const q = screen.getBoundingClientRect(), z = box.width / W, k = big ? 1.5 : 1, sx = (q.right - box.left) / z, sb = (q.bottom - box.top) / z, cx = Math.min(W - 2 * k, W + side - 12.5 * k), ty = sb - 40 * k, ox = Math.floor(W - 62 * k); L = { W, H, k, sx, cx, ty, top: 62 * k, low: ty - 24 * k, up: big ? 60 : 40, ox, wide: W + side - ox, tall: Math.ceil(sb + 20 * k) }; return true; }
    const w = big ? 176 : 112, h = 24, fw = big ? 25 : 17, mx = 20 + w / 2, my = H - foot / 2 - (stage === 0 ? 5 : 3), bottom = H - 5;
    const x0 = mx + w * 0.31, y0 = my + h / 2 - 2, sag = 27 + (big ? 8 : 0), path = way({ W, x0, y0, bottom, top: 1, sag, fw, end: my - h / 2 - 22 }); L = { W, H, w, h, fw, mx, my, x0, side, path, up: big ? 46 : 34, tall: Math.ceil(bottom + sag + 46 + fw * 2) }; return true;
  }
  const fit = (c, w, h, x, y) => { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.cssText = `width:${w}px;height:${h}px;left:${x}px;top:${y}px`; };
  function paint() {
    if (!lay()) return; far.hidden = stage !== 4; strip.style.transform = strip.style.opacity = '';
    if (stage > 1) { fit(mouth, 1, 1, 0, 0); if (stage === 4) for (const e of [strip, far]) fit(e, L.W + L.room * 2, L.h, -L.room, -L.h / 2); else fit(strip, L.wide, L.tall + L.up, L.ox, -L.up); c = dyes(window.SentaiKeys?.designs?.[who()]?.base ?? '#376ea7'); if (stage === 4) ringLights(); draw(); return; }
    fit(mouth, L.w + 52, L.h + 52, L.mx - L.w / 2 - 26, L.my - L.h / 2 - 26); fit(strip, L.W + L.side * 2, L.tall, -L.side, -L.up); art = null;
    if (!stage) art = [...PICTURES, leader].map(f => { const c = document.createElement('canvas'), h = Math.ceil(L.fw * 0.58 * dpr), w = Math.ceil(L.path.long / Math.max(1, total) * 0.86 * dpr), a = c.getContext('2d'); c.width = w; c.height = h; a.scale(w / 30, h / 10); f(a); return c; }); draw();
  }
  function draw() {
    if (!L) return; if (stage > 1) { [inject, post, float][stage - 2](); return; } const { path, fw, side, up, x0 } = L, p = path.long / Math.max(1, total), to = (total - eaten) * p, lip = L.h * 0.84 * open; mouth.dataset.left = Math.round(total - eaten);
    m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, mouth.width, mouth.height); m.setTransform(dpr, 0, 0, dpr, mouth.width / 2, mouth.height / 2); m.lineCap = m.lineJoin = 'round'; slot(m, stage, L.w, L.h, open, hungry);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, strip.width, strip.height); g.setTransform(dpr, 0, 0, dpr, side * dpr, up * dpr); g.lineCap = 'butt'; g.lineJoin = 'round'; if (waiting) { rollers(0); return; }
    // while it is pulled it shivers; at its far end it hangs loose
    const flop = Math.min(to * 0.4, fw * 1.9), last = to - flop, from = lead > 0 ? lead : -lip, where = s => { let [x, y, a, b] = path.at(Math.min(s, last)); if (shiver && s > 0) { const q = shiver * Math.sin(s * 0.045 - clock * 34) * Math.min(1, s / 60); x += b * q; y -= a * q; } if (s > last) { const u = (s - last) / (flop || 1), d = s - last, topside = a < -0.5; x += a * d * (1 - 0.3 * u) + (b > 0.8 ? 7 * u * u : 0); y += b * d * (1 - 0.3 * u) + (b > 0.8 ? 0 : topside ? -fw * 0.85 * u * u : fw * 1.5 * u * u); if (b < -0.5) x -= fw * 1.1 * u; const a2 = a * (1 - u * 0.5), b2 = b * (1 - u) + (topside ? -0.8 * u : u), l = Math.hypot(a2, b2) || 1; a = a2 / l; b = b2 / l; } return [x, y, a, b]; };
    if (to > 0.5 && to > from) {
      const N = Math.max(2, Math.ceil((to - from) / 7)), P = Array.from({ length: N + 1 }, (_, i) => where(lerp(from, to, i / N)));
      const q = { fw, p, off: eaten * p + from, trace: o => { P.forEach(([x, y, a, b], i) => i ? g.lineTo(x - b * o, y + a * o) : g.moveTo(x - b * o, y + a * o)); }, each: f => { for (let n = Math.floor(eaten) + 1; n <= total; n++) { const s = (n - 0.5 - eaten) * p; if (s < from + 1 || s > to) continue; const [x, y, a, b] = where(s); g.save(); g.translate(x, y); g.rotate(Math.atan2(b, a) + (a < -0.3 ? Math.PI : 0)); f(n); g.restore(); } } };
      g.save(); behind(); q.art = art; (stage ? TAPE : FILM)(g, q); g.restore();
    }
    rollers(eaten * p);
    if (puff > 0 && puff < 1) for (let i = 0; i < 9; i++) { const a = -0.3 - i * 0.32, d = (14 + 46 * ease(puff)) * (0.7 + 0.5 * noise(i)); const x = x0 - 24 + Math.cos(a) * d, y = L.my + Math.sin(a) * d * 0.7, z = 8 + 16 * puff * (0.6 + noise(i + 5)), c = g.createRadialGradient(x, y, 0, x, y, z); c.addColorStop(0, `rgba(236,226,204,${0.7 * (1 - puff)})`); c.addColorStop(0.4, `rgba(236,226,204,${0.55 * (1 - puff)})`); c.addColorStop(1, 'rgba(236,226,204,0)'); disc(g, x, y, z, c); }
  }
  const behind = () => { const { path, W, H } = L; g.beginPath(); g.rect(-50, -50, W + 100, H + 200); g.roundRect(path.corner[0], path.corner[1], W - path.corner[0] - 1, H - path.corner[1] - 1, [0, 0, 16, 0]); g.clip('evenodd'); }; // the bottom corner of the set
  const clean = () => { mouth.dataset.left = Math.round(total - eaten); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, strip.width, strip.height); g.setTransform(dpr, 0, 0, dpr, -L.ox * dpr, L.up * dpr); g.lineCap = 'butt'; g.lineJoin = 'round'; };
  // The third set. lead: how far the next season's is from being in its place (1 to 0), push and flow: how hard and how much.
  function inject() {
    const { k, top, low } = L, left = total - eaten, out = lead > 0.5 ? (1 - lead) * 2 : lead * 2; clean();
    if (lead) g.translate(0, -46 * k * soft(out)); strip.style.opacity = lead ? 1 - soft(out) : '';
    INJECTORS[stage](g, { ...L, total, c, push, flow, puff, level: lerp(low, top, (waiting || lead > 0.5 ? 0 : left) / Math.max(1, total)) });
  }
  // The fourth: the whole number of eaten is who has gone, what is over it how far the next one is.
  function post() {
    const n0 = Math.floor(eaten + 1e-6), f = eaten - n0 > 1e-4 ? eaten - n0 : 0; clean(); tube(g, { ...L, total, c, n: n0 + 1, f, left: waiting ? 0 : Math.round((total - n0 - (f > 0.6 ? 1 : 0)) * (1 - lead)), kick: push, lit: puff, drop: waiting ? 1 : lead ? soft(lead, 0.55, 1) + (lead > 0.55 ? 0.001 : 0) : 0 });
  }
  // The last: two pictures of the ring, one before the glass and one behind it, that are only moved. pos: 0 over the set, 1 under it.
  function ringLights() {
    const lit = waiting ? 0 : echoes.length ? total : Math.round((total - eaten) * (1 - lead)); for (const [e, back] of [[strip, false], [far, true]]) { const q = e.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, e.width, e.height); q.setTransform(dpr, 0, 0, dpr, 0, 0); ringArt(q, { ...L, total, lit, c }, back); }
  }
  const spot = (at = pos) => lerp(L.from, L.to, at), lay2 = (front, back, at, ghost) => { const y = spot(at), t = 1.6 * Math.sin(at * Math.PI * 2); for (const e of [front, back]) { e.style.transform = `translateY(${y.toFixed(1)}px) rotate(${(big2() ? t * 0.4 : t).toFixed(2)}deg)`; e.style.opacity = e === front ? ghost : ''; } }, big2 = () => L.W > 620;
  const ahead = () => echoes.length ? clamp(pos * 1.36, 0, 1) : pos; // the season's last one brings two more down after it
  function float() { mouth.dataset.left = Math.round(total - eaten); lay2(strip, far, ahead(), ghost); echoes.forEach(([a, b], i) => { const at = clamp(pos * 1.36 - 0.18 * (i + 1), 0, 1); lay2(a, b, at, (0.85 - 0.2 * i) * soft(at, 0, 0.06) * (1 - soft(at, 0.9, 1))); b.style.opacity = a.style.opacity; }); }
  // What went in spreads through the picture from there, behind the words.
  function colour(size) {
    const now = performance.now(); if (now - dyed < 1300) return; dyed = now; const q = screen.getBoundingClientRect(), R = Math.hypot(q.width, q.height) * size, x = L.sx - (q.left - frame.getBoundingClientRect().left), y = L.ty - (q.top - frame.getBoundingClientRect().top);
    const one = (name, delay, sec, peak) => { const e = document.createElement('i'); e.className = name; e.style.cssText = `left:${x - R}px;top:${y - R}px;width:${R * 2}px;height:${R * 2}px;--dye:${c.mid}`; screen.append(e); const end = () => e.remove(); e.animate([{ transform: 'scale(.03)', opacity: 0 }, { opacity: peak, offset: 0.25 }, { opacity: peak * 0.8, offset: 0.55 }, { transform: 'scale(1)', opacity: 0 }], { duration: sec * 1000, delay, easing: 'cubic-bezier(.25,.6,.4,1)', fill: 'backwards' }).finished.then(end, end); };
    one('feed-dye', 0, 2.8, 0.85);
  }
  function rollers(run) { const { path, fw } = L; for (const s of path.holds) { const [x, y, a, b] = path.at(s); g.save(); g.translate(x, y); g.rotate(Math.atan2(b, a)); hold(g, stage, fw); g.restore(); } for (const [x, y] of path.rollers) { g.save(); g.translate(x, y); wheel(g, stage, 4.8, run / 13); g.restore(); } }

  // ---------- eating ----------
  const nudge = a => frame.animate([0, -a, a * 0.8, -a * 0.5, a * 0.3, 0].map((x, i) => ({ translate: `${x}px ${i % 2 ? a * 0.4 : 0}px` })), { duration: 380, easing: 'ease-out' });
  const run = (sec, f) => new Promise(done => { let t0 = 0, last = 0; (function step(now) { t0 ||= now; const u = clamp((now - t0) / 1000 / sec, 0, 1); if (now - last > 15 || u === 1) { last = now; clock = now / 1000; f(u); draw(); } if (u < 1 && frame.isConnected) requestAnimationFrame(step); else done(); })(performance.now()); });
  const thunk = a => frame.animate([0, a, -a * 0.35, a * 0.15, 0].map(y => ({ translate: `0 ${y}px` })), { duration: 420, easing: 'ease-out' });
  // One episode at a time until it is where the button says; the further behind, the faster.
  async function eat() {
    if (busy || waiting) return; const lights = stage > 1; if (!seen || !moving()) { eaten = gone(); open = shiver = 0; if (stage === 4) { ringLights(); says(); } draw(); return; } if (stage === 4) { sweep(); return; } busy = true;
    while (Math.abs(gone() - eaten) > 0.001) {
      const from = eaten, way = Math.sign(gone() - from), to = way > 0 ? Math.min(gone(), Math.floor(from + 1.001)) : Math.max(gone(), Math.ceil(from - 1.001)), gap = Math.abs(gone() - from), final = to >= total && way > 0, one = lights ? [1.25, 1.5][stage - 2] : GULP, sec = lights ? Math.max(0.24, one * (final ? 1.3 : 1) / Math.max(1, gap)) : final ? 1.15 : Math.max(0.09, GULP / Math.max(1, gap)); let hit = false;
      await run(sec, u => {
        if (stage === 3) { eaten = u === 1 ? to : lerp(from, to, u); const f = way > 0 ? u : 1 - u; push = way > 0 && f > 0.6 ? Math.exp(-(f - 0.6) * 11) : 0; if (f > 0.6 && way > 0 && !hit) { hit = true; if (gap < 3) thunk(final ? 9 : 5); } return; }
        if (lights) { // the pump leans on it
          const q = soft(u, 0.2, 0.7), deep = final ? 1.25 : 1; eaten = u === 1 ? to : lerp(from, to, q); push = deep * soft(u, 0, 0.35) * (1 - soft(u, 0.62, 1)); flow = way > 0 ? deep * soft(u, 0.28, 0.45) * (1 - soft(u, 0.7, 1)) : 0; puff = gap < 3 && way > 0 ? soft(u, 0.45, 0.5) * clamp((u - 0.45) / 0.55, 0, 1) : 0;
          if (u > 0.34 && !hit) { hit = true; if (gap < 3) nudge(final ? 7 : way > 0 ? 4 : 2); if (way > 0) colour(final ? 1.5 : 1); } return;
        }
        const q = final ? u * u * u * 0.4 + 0.6 * ease(u) : ease(u); eaten = lerp(from, to, q); open = Math.max(open * 0.9, Math.min(1, Math.sin(Math.PI * clamp(u * 1.1, 0, 1)) * 1.5)); hungry = open; shiver = (final ? 5 : 3.2) * Math.sin(Math.PI * u); if (u > 0.78 && !hit) { hit = true; if (gap < 3) nudge(final ? 0.01 : way > 0 ? 4 : 2.5); } });
      if (final && lights) { await run(stage === 3 ? 1.9 : 1.2, u => { puff = u; }); nudge(3); }
      else if (final) { open = 0; nudge(9); await run(0.3, () => {}); await run(0.9, u => { open = u < 0.5 ? 0.8 * Math.sin(Math.PI * u * 2) : 0; hungry = 0; puff = u; }); puff = 0; nudge(3); } // and it says so
    }
    if (!lights) await run(0.16, u => { open *= 1 - u; hungry = open; }); open = hungry = shiver = push = flow = puff = 0; draw(); busy = false; if (Math.abs(gone() - eaten) > 0.001) eat();
  }
  // ---------- the ring ----------
  // What the picture says while the ring is on its way: a number keeps its old look until the ring has gone over it. Only the look:
  // the words themselves are the page's (log-button.js). On a preview, where nothing is logged, it goes on saying the next one.
  const count = () => document.querySelector('#episodes strong'), ep = () => button.querySelector('.log-ep');
  const say = (e, text, hold) => { if (!e) return; if (!hold && e.textContent === String(text)) { delete e.dataset.as; return; } if (!e.dataset.as) { const q = getComputedStyle(e); e.style.setProperty('--as', q.color); e.style.setProperty('--as-glow', q.textShadow); } e.dataset.as = text; };
  const says = () => { if (stage !== 4) { for (const e of [count(), ep()]) if (e) delete e.dataset.as; } else if (extra) { say(count(), eaten); say(ep(), `EP ${Math.min(total, eaten + 1)}`); } };
  const glide = u => lerp(u, soft(u), 0.45), line4 = e => { const q = e?.getBoundingClientRect(); return q?.height ? clamp(((q.top + q.bottom) / 2 - frame.getBoundingClientRect().top - L.from - L.ry) / (L.to - L.from), 0, 1) : 0.6; };
  const home = async (sec = 1.3) => { const a = pos; await run(sec, u => { pos = a * (1 - soft(u)); ghost = 1 - 0.55 * Math.sin(Math.PI * u) * Math.min(1, a * 2); }); pos = 0; ghost = 1; };
  async function sweep() {
    busy = true; let scan = null;
    for (;;) {
      if (button.dataset.state === 'sending') { const a = pos; await run(0.12, u => { pos = lerp(a, 0.035, 0.3 * u); }); continue; } // it wakes, and waits for the answer
      const from = eaten, to = gone(); if (Math.abs(to - from) < 0.001 || stage !== 4) break; const down = to > from, last = to >= total && down, gap = Math.abs(to - from);
      if (down && pos > 0.5) await home(0.6); if (!down && pos < 0.5) { await run(0.7, u => { pos = soft(u); ghost = 1 - 0.55 * Math.sin(Math.PI * u); }); ghost = 1; }
      // the button asks for the next one 2.5 s after the log went through: that is when the ring gets there
      const a = pos, at = [line4(count()), line4(ep())], when = (() => { let u = 0; while (u < 1 && lerp(a, 1, glide(u)) < at[1]) u += 0.01; return u; })(), sec = gap > 1 ? 1.5 : down ? clamp(2.55 / Math.max(0.3, when), 2.8, 4.4) : 2.2, done = [false, false]; if (down) { say(count(), from, true); if (extra) say(ep(), `EP ${from + 1}`); }
      scan = document.createElement('i'); scan.className = down ? 'feed-scan' : 'feed-scan up'; screen.append(scan); const top = screen.getBoundingClientRect().top - frame.getBoundingClientRect().top;
      if (last) { echoes = [0, 1]; ringLights(); echoes = echoes.map(() => [strip, far].map(e => { const q = document.createElement('canvas'); q.className = e.className; q.width = e.width; q.height = e.height; q.style.cssText = e.style.cssText; q.getContext('2d').drawImage(e, 0, 0); if (e === far) frame.prepend(q); else frame.append(q); return q; })); }
      await run(last ? sec * 1.25 : sec, u => {
        if (stage !== 4) return; pos = down ? lerp(a, 1, glide(u)) : 1 - glide(u); const lead4 = ahead(); scan.style.transform = `translateY(${spot(lead4) + L.ry - top}px)`; scan.style.opacity = Math.sin(Math.PI * clamp(u, 0, 1)) ** 0.5;
        [count(), ep()].forEach((e, i) => { if (done[i] || (down ? lead4 < at[i] : pos > at[i])) return; done[i] = true; if (!i) { eaten = to; ringLights(); say(e, to); } else if (extra || e?.dataset.as) say(e, `EP ${Math.min(total, to + 1)}`); });
      });
      eaten = to; scan.remove(); says(); ringLights(); if (last) { nudge(3); await run(0.3, () => {}); echoes.flat().forEach(e => e.remove()); echoes = []; }
    }
    if (pos > 0 && stage === 4) await home(); pos = 0; ghost = 1; busy = false; draw(); if (stage !== 4 || Math.abs(gone() - eaten) > 0.001) eat();
  }
  // A new season's strip comes round the set, from the far end to the mouth.
  async function wind() { if (busy) return; busy = true; waiting = false; eaten = gone(); if (moving() && stage > 1) { await run(1.9, u => { lead = Math.max(1e-6, 1 - (stage > 2 ? soft(u) : u < 0.3 ? soft(u, 0, 0.3) * 0.5 : 0.5 + 0.5 * ease(clamp((u - 0.3) / 0.5, 0, 1)))); push = stage > 2 ? 0 : soft(u, 0.78, 0.82) * (1 - soft(u, 0.84, 1)); if (stage === 4) ringLights(); }); lead = push = 0; if (stage < 4) nudge(4); else ringLights(); }
    else if (moving()) { const all = L.path.long; await run(1.9, u => { lead = all * (1 - ease(u)); shiver = 2.5 * (1 - u); open = u > 0.86 ? 0.9 : 0; }); lead = 0; nudge(4); await run(0.25, u => { open = 0.9 * (1 - u); }); } lead = open = shiver = 0; draw(); busy = false; eat(); }
  const keep = () => { try { localStorage.setItem(PLACE, JSON.stringify(season)); } catch { /* it is simply there next time */ } }, kept = () => { try { return JSON.parse(localStorage.getItem(PLACE)); } catch { return null; } };
  function soon() { if (!waiting || !seen) return; setTimeout(() => { if (!waiting || !seen) return; if (busy || button.inert || document.hidden || document.querySelector('#skip:not([hidden])')) { soon(); return; } keep(); wind(); }, 500); }
  function hear() {
    const max = document.querySelector('#episodes progress')?.max ?? 0, id = who(); mouth.hidden = strip.hidden = button.hidden || !max; if (mouth.hidden) return;
    if (id !== season || max !== total) { season = id; total = max; eaten = gone(); const before = kept(); waiting = !!before && before !== id && moving() && dataFile !== 'data/sample.json'; if (!waiting) keep(); paint(); soon(); return; }
    if (Math.abs(gone() - eaten) > 0.001) eat();
  }
  new MutationObserver(hear).observe(button, { attributes: true, childList: true, attributeFilter: ['data-state', 'hidden'] }); new ResizeObserver(paint).observe(frame); document.fonts?.ready.then(paint);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; soon(); }, { threshold: 0.15 }).observe(frame);
  return { dress(now) { if (stage === now) return; stage = now; hear(); paint(); says(); }, more() { extra++; if (gone() === eaten && !busy) extra--; else eat(); }, back() { extra--; eat(); }, last() { extra = 0; extra = total - 1 - gone(); eaten = gone(); if (stage === 4) { ringLights(); says(); } draw(); }, fresh() { if (busy) { setTimeout(() => set.fresh(), 300); return; } extra = 0; extra = -gone(); wind(); } };
}
