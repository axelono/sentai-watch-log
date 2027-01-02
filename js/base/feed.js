// Feeding the television: the episodes that are left in the season are wound round the main screen's set, and every time one is
// logged the set eats it (Axel, 2026-12-26: "i think feeding the tv wins"; 2027-01-02: "i thought it was going to be tape around the
// tv and when i log an episode it eats it"). A strip of film in the cave, then tape: it gets shorter. A modern set has no reason to
// eat tape ("the film doesn't work as well in later stages"), so then it is a heavy cable with a light in it for each one left, and the
// light goes down it as a lump; over the last one's glass only the light itself goes round. There is nothing to press or drag: it
// watches what the log button says (js/log-button.js) and never holds it up. A log that fails is spat back out, the last one goes down
// with a bigger gulp, and the next season is there whole the first time the set is in view.
import { clamp, lerp, tau, noise, light, deep, fade, line, poly, disc, glow, ease, moving } from './engine.js';
import { rivet, plateFont } from './props.js';
import { dataFile } from '../storage.js';

const INK = '#0b0d11';
const box = (g, x, y, w, h, r, fill, edge, lw = 1.5) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (edge) { g.strokeStyle = edge; g.lineWidth = lw; g.stroke(); } };
const write = (g, text, x, y, size, fill) => { g.font = plateFont(size); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fill; g.fillText(text, x, y); };

// The slot in the strip under the screen: w by h about its middle. open: how far its flap is pushed in.
const PLATES = [['#7c5029', '#3c220e', '#a8733c', '#6b431f', '#f4e0b0', 'FEED ME'], ['#66726a', '#39433d', '#8f9c92', '#55615a', '#f2f6f2', 'EPISODES'], ['#c9cad4', '#8b8c9b', '#e4e5ec', '#a3a4b2', '#23242c', 'EPISODES'], ['#2b3770', '#151c3c', '#45559c', '#222c5c', '#bff2ff', 'EPISODES'], ['#e6edf2', '#93a2ae', '#ffffff', '#b2c0ca', '#17303c', 'EPISODES']];
function slot(g, stage, w, h, open, hungry) {
  const [a, b, c, d, ink, word] = PLATES[stage], W = w / 2, H = h / 2; if (stage > 2) { g.save(); g.scale(1, 0.5); glow(g, 0, 0, w * 0.64, '#58d8ff', 0.5 + 0.4 * hungry); g.restore(); } box(g, -W - 5, -H - 5, w + 10, h + 10, 6, fade(g, 0, -H - 5, 0, H + 5, a, b), INK, 2.2); line(g, [[-W - 2, -H - 3.4], [W + 2, -H - 3.4]], 'rgba(255,255,255,.35)', 1.2);
  g.save(); g.beginPath(); g.roundRect(-W, -H, w, h, 3); g.clip(); g.fillStyle = '#05060a'; g.fillRect(-W, -H, w, h); const warm = g.createLinearGradient(0, H, 0, -H); warm.addColorStop(0, `rgba(255,178,70,${0.28 + 0.4 * hungry})`); warm.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = warm; g.globalAlpha = open; g.fillRect(-W, -H, w, h); g.globalAlpha = 1;
  const e = h * (1 - 0.84 * open); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(-W, -H + e, w, 4 * open + 0.01); g.save(); g.translate(0, -H); g.scale(1, e / h); g.fillStyle = fade(g, 0, 0, 0, h, d, c, d); g.fillRect(-W, 0, w, h); line(g, [[-W, h - 1.5], [W, h - 1.5]], 'rgba(255,255,255,.4)', 2); write(g, word, 0, h / 2 + 0.5, h * 0.62, ink); g.restore(); g.fillStyle = `rgba(0,0,0,${0.45 * open})`; g.fillRect(-W, -H, w, e);
  g.restore(); g.beginPath(); g.roundRect(-W, -H, w, h, 3); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
}

// ---------- the way round the set ----------
// Out from under the flap, over the lip, slack under the set, up behind its bottom corner and over the edge to the front again, up
// the right, slantwise over the top corner, along the top, round a roller and down the left. Light needs nothing to hang on: it goes round
// loosely, from inside the glass. Returns where it is at any length
// along it, as x, y and which way it runs; before 0 it is still in the mouth.
function way({ W, x0, y0, bottom, top, sag, fw, end, glass, out = 0 }) {
  const pts = [], k = fw / 17, r = fw / 2 + 5, L = fw * 0.3 - out, low = bottom + sag, mid = x0 + Math.max(60, (W - x0) * 0.34), A = [W - 96 * k, bottom + 13 * k], big = k > 1;
  const curve = (a, b, c, d, n) => { for (let i = pts.length ? 1 : 0; i <= n; i++) { const u = i / n, v = 1 - u; pts.push([v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0], v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1]]); } };
  // straight from corner to corner, each one turned softly over the length given
  const along = list => { for (let i = 1; i < list.length; i++) { const [x, y, soft = 0] = list[i], [a, b] = pts.at(-1), d = Math.hypot(x - a, y - b), next = list[i + 1], q = [lerp(x, a, soft / d), lerp(y, b, soft / d)]; for (let n = 1; n <= 12; n++) pts.push([lerp(a, q[0], n / 12), lerp(b, q[1], n / 12)]); if (next) { const e = Math.hypot(next[0] - x, next[1] - y), z = [lerp(x, next[0], soft / e), lerp(y, next[1], soft / e)]; for (let n = 1; n <= 8; n++) { const u = n / 8, v = 1 - u; pts.push([v * v * q[0] + 2 * v * u * x + u * u * z[0], v * v * q[1] + 2 * v * u * y + u * u * z[1]]); } } } };
  const tl = [L + r, top + r - 1];
  if (glass) {
    const R = 40 * k, a = bottom + 15; curve([x0, y0], [x0 + 4, a - 4], [x0 + 20, a], [x0 + 74, a], 24); along([null, [W - 3, a - 1, R], [W - 3, -5, R], [3, -5, R], [3, a, R], [x0 - 46, a + 2]]);
    for (let i = 24, d = 0; i < pts.length; i++) { const [x, y] = pts[i], [u, v] = pts[i - 1]; d += Math.hypot(x - u, y - v); const o = 3.4 * Math.sin(d / (46 * k)) * Math.min(1, d / 60); pts[i] = Math.abs(x - u) > Math.abs(y - v) ? [x, y + o] : [x + o * 0.8, y]; }
  } else {
  curve([x0, y0], [x0, low - 4], [x0 + 22, low], [mid, low], 24); curve([mid, low], [lerp(mid, A[0], 0.6), low], [A[0] - 26 * k, A[1] + 9 * k], A, 20);
  along([A, [W + 11 * k, bottom - 80 * k, 22 * k], [W - 5 * k, bottom - 168 * k, 34 * k], [W - 2 * k, (big ? 40 : 74) * k + top, (big ? 14 : 26) * k], [W - (big ? 28 : 64) * k, top + 2, (big ? 12 : 20) * k], [tl[0], tl[1] - r]]);
  for (let i = 1; i <= 10; i++) pts.push([tl[0] - Math.sin(i * tau / 40) * r, tl[1] - Math.cos(i * tau / 40) * r]); along([null, [L + 1, end]]);
  }
  const far = [0]; for (let i = 1; i < pts.length; i++) far.push(far[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const at = s => { if (s <= 0) return [x0, y0 + s, 0, 1]; let lo = 0, hi = far.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (far[m] > s) hi = m; else lo = m; } const d = far[hi] - far[lo] || 1, u = Math.min(1.5, (s - far[lo]) / d), tx = (pts[hi][0] - pts[lo][0]) / d, ty = (pts[hi][1] - pts[lo][1]) / d; return [lerp(pts[lo][0], pts[hi][0], u), lerp(pts[lo][1], pts[hi][1], u), tx, ty]; };
  return { at, long: far.at(-1), rollers: glass ? [] : [tl], holds: (glass ? [] : [0.37, 0.62, 0.88]).map(u => far.at(-1) * u), corner: [W - 150 * k, bottom - 84 * k] };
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

// The cable lies still, so it is painted once and kept; what moves is the light in it. kit() gives its parts: skin(a, b) is the
// cable itself between two lengths along it, lamp(n, v) episode n's light, blob() the lump { s, k } on its way to the mouth, which
// the cable swells round.
const CABLES = {
  2: { w: 1, skin: '#454249', dark: '#25232a', rib: '#5d5963', shine: 'rgba(255,255,255,.3)', core: '#141217', lit: ['255,150,44', '#ffb347', '#fff0c8'], worn: true },
  3: { w: 0.72, skin: '#8295c9', dark: '#48588c', rib: '#aebde6', shine: 'rgba(255,255,255,.6)', core: '#0a1130', lit: ['70,190,255', '#4cc4ff', '#e6fbff'] }
};
function kit(g, c, { at, fw, p, long, total }, lump) {
  const w = fw * c.w, [hue, mid, hot] = c.lit, near = s => lump ? 1 + 0.62 * lump.k * Math.exp(-(((s - lump.s) / (fw * 1.15)) ** 2)) : 1;
  const part = (a, b, o = 0) => { g.beginPath(); const n = Math.max(2, Math.ceil((b - a) / 5)); for (let i = 0; i <= n; i++) { const s = lerp(a, b, i / n), [x, y, u, v] = at(s), d = o * near(s); g.lineTo(x - v * d, y + u * d); } }, ink = (col, wide, cap = 'butt') => { g.strokeStyle = col; g.lineWidth = wide; g.lineCap = cap; g.stroke(); g.lineCap = 'butt'; };
  return {
    skin(from, to) {
      const N = Math.ceil((to - from) / 6), P = Array.from({ length: N + 1 }, (_, i) => { const s = lerp(from, to, i / N); return [...at(s), near(s)]; }), here = (a, b) => b > from && a < to;
      const shape = (half, more, col, o = 0) => { g.beginPath(); for (const e of [1, -1]) for (let i = e > 0 ? 0 : N; i >= 0 && i <= N; i += e) { const [x, y, a, b, k] = P[i], d = (e * half + o) * k + e * more; g.lineTo(x - b * d, y + a * d); } g.closePath(); g.fillStyle = col; g.fill(); };
      if (!lump) { g.save(); g.translate(2, 5); shape(w / 2, 1.5, 'rgba(0,0,0,.4)'); g.restore(); } shape(w / 2, 1.8, INK); shape(w / 2, 0, c.dark); shape(w * 0.37, 0, c.skin, -w * 0.09); shape(w * 0.05, 0, c.shine, -w * 0.35);
      for (let n = 0; n <= total; n++) { const s = clamp(n * p, 3, long - 3); if (!here(s, s)) continue; const [x, y, a, b] = at(s), h = (w / 2 + (c.worn ? 1.6 : 0.6)) * near(s), t = c.worn ? p * 0.1 : p * 0.05; g.save(); g.transform(a, b, -b, a, x, y); box(g, -t, -h, t * 2, h * 2, 1.5, c.rib, INK, 1); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(-t, h * 0.35, t * 2, h * 0.6); g.fillStyle = c.shine; g.fillRect(-t, -h * 0.8, t * 2, h * 0.24); g.restore(); }
      for (let n = 1; n <= total; n++) { const s = (n - 0.5) * p, e = p * (c.worn ? 0.27 : 0.34); if (!here(s - e, s + e)) continue; part(s - e, s + e); ink(INK, w * 0.5, 'round'); ink(c.core, w * 0.38, 'round'); }
      if (c.worn) { for (let i = 0; i < 26; i++) { const s = noise(i + 70) * long, l = 3 + 7 * noise(i + 90); if (!here(s, s + l)) continue; part(s, s + l, w * (i % 2 ? 0.36 : -0.3)); ink(i % 3 ? 'rgba(226,218,206,.45)' : 'rgba(0,0,0,.4)', 1.1); } const s = long * 0.505, l = p * 0.9; if (here(s, s + l)) { const k = near(s + l / 2); part(s, s + l); ink(INK, (w + 5) * k); part(s + 1.5, s + l - 1.5); ink('#a9a7a0', (w + 2.4) * k); for (const o of [0.25, 0.5, 0.75]) { part(s + l * o, s + l * o + 1.2); ink('rgba(0,0,0,.35)', (w + 2.4) * k); } } } // once mended
    },
    lamp(n, v) { if (v < 0.01) return; const s = (n - 0.5) * p, e = p * (c.worn ? 0.27 : 0.34); g.globalAlpha = v; part(s - e, s + e); ink(`rgba(${hue},.2)`, w * 1.5, 'round'); ink(mid, w * 0.4, 'round'); part(s - e * 0.9, s + e * 0.9, -w * 0.04); ink(hot, w * 0.16, 'round'); g.globalAlpha = 1; },
    blob() { const r = fw * 0.85, { s, k } = lump, a = Math.max(0.1, s - r), b = Math.max(0.2, s + r), v = Math.min(1, k), [x, y] = at(s); glow(g, x, y, fw * 3, mid, 0.55 * v); this.skin(Math.max(0, s - fw * 2.8), Math.min(long, Math.max(6, s + fw * 2.8))); g.globalAlpha = v; part(a, b); ink(`rgba(${hue},.5)`, w * 1.15, 'round'); ink(mid, w * 0.8, 'round'); part(lerp(a, b, 0.14), lerp(a, b, 0.86)); ink(hot, w * 0.46, 'round'); g.globalAlpha = 1; }
  };
}
// Only light: long strokes laid over one another like strands, loosely round the glass. The first ones go out into the picture.
function aurora(g, q) {
  const { at, fw, p, eaten, total, lead, mouth } = q;
  for (const [wide, col] of [[1.9, 'rgba(30,120,225,.22)'], [1.25, 'rgba(36,140,240,.55)'], [0.8, '#5fd0ff'], [0.42, '#f4feff']]) { g.fillStyle = col; for (let n = Math.floor(eaten) + 1; n <= total; n++) {
    const s = (n - 0.5 - eaten) * p, half = p * 0.86, v = clamp((s - lead) / 90, 0, 1) * clamp((s + half) / mouth, 0, 1); if (v <= 0.02) continue; const A = [], B = [], h = fw * 0.3 * wide; for (let i = 0; i <= 8; i++) { const [x, y, a, b] = at(Math.max(0.1, s - half + i / 8 * half * 2)), d = h * Math.sin(Math.PI * i / 8) ** 0.8, o = fw * (0.36 - 0.72 * i / 8); A.push([x - b * (o + d), y + a * (o + d)]); B.unshift([x - b * (o - d), y + a * (o - d)]); }
    g.globalAlpha = v; poly(g, [...A, ...B], col); } } g.globalAlpha = 1;
}
// The rollers it runs over, and what holds it to the set halfway: one pair for each stage.
const WHEELS = [['#d9a566', '#8a5a2c', '#c9d0d6'], ['#dfe6ea', '#76828a', '#3a4248'], ['#ffd34a', '#d08a16', '#2a2c37'], ['#39457a', '#1b2347', '#58d8ff'], ['#ffffff', '#a9b8c4', '#8fe8ff']];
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
  const mouth = layer('feed-slot'), strip = layer('feed-strip'), m = mouth.getContext('2d'), g = strip.getContext('2d'), dpr = Math.min(2, Math.max(1, devicePixelRatio || 1)); frame.append(mouth, strip);
  let stage = -1, L = null, art = null, still = null, seen = false, busy = false, total = 0, season = '', eaten = 0, lead = 0, open = 0, hungry = 0, shiver = 0, clock = 0, puff = 0, extra = 0, waiting = false;
  const number = () => Number(button.querySelector('.log-ep')?.textContent.match(/\d+/)?.[0] ?? 0), who = () => button.querySelector('.log-lamp')?.dataset.season ?? '';
  // How many of the season are gone: what the button asks for next is still there, until it is on its way.
  const gone = () => clamp(number() - (['sending', 'logged'].includes(button.dataset.state) ? 0 : 1) + extra, 0, total);
  function lay() {
    const W = frame.clientWidth, H = frame.clientHeight; if (!W || stage < 0) return false; const box = frame.getBoundingClientRect(), big = W > 620, foot = parseFloat(getComputedStyle(frame).getPropertyValue('--foot')) || 44, w = big ? 176 : 112, h = stage > 2 ? 20 : 24, fw = big ? 25 : 17, side = Math.floor(Math.min(16, box.left, document.documentElement.clientWidth - box.right)), mx = stage === 4 ? W / 2 : 20 + w / 2, my = stage === 4 ? H - 84 : H - foot / 2 - (stage === 0 ? 5 : 3), bottom = stage === 4 ? H - 48 : H - 5;
    const x0 = stage === 4 ? mx : mx + w * 0.31, y0 = my + h / 2 - 2, sag = (stage === 4 ? 20 : 27) + (big ? 8 : 0), path = way({ W, x0, y0, bottom, top: 1, sag, fw, glass: stage === 4, out: stage > 1 ? 3 : 0, end: my - h / 2 - 22 }); L = { W, H, w, h, fw, mx, my, x0, side, path, up: big ? 46 : 34, tall: Math.ceil(bottom + sag + 46 + fw * 2) }; return true;
  }
  const fit = (c, w, h, x, y) => { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.cssText = `width:${w}px;height:${h}px;left:${x}px;top:${y}px`; };
  function paint() {
    if (!lay()) return; fit(mouth, L.w + 52, L.h + 52, L.mx - L.w / 2 - 26, L.my - L.h / 2 - 26); fit(strip, L.W + L.side * 2, L.tall, -L.side, -L.up); art = still = null;
    if (!stage) art = [...PICTURES, leader].map(f => { const c = document.createElement('canvas'), h = Math.ceil(L.fw * 0.58 * dpr), w = Math.ceil(L.path.long / Math.max(1, total) * 0.86 * dpr), a = c.getContext('2d'); c.width = w; c.height = h; a.scale(w / 30, h / 10); f(a); return c; }); draw();
  }
  function draw() {
    if (!L) return; const { path, fw, side, up, x0 } = L, p = path.long / Math.max(1, total), to = (total - eaten) * p, lip = L.h * 0.84 * open; mouth.dataset.left = Math.round(total - eaten);
    m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, mouth.width, mouth.height); m.setTransform(dpr, 0, 0, dpr, mouth.width / 2, mouth.height / 2); m.lineCap = m.lineJoin = 'round'; if (stage < 4) slot(m, stage, L.w, L.h, open, hungry);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, strip.width, strip.height); g.setTransform(dpr, 0, 0, dpr, side * dpr, up * dpr); g.lineCap = 'butt'; g.lineJoin = 'round'; if (stage > 1) { shine(); return; } if (waiting) { rollers(0); return; }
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
  // The later sets: a light for each episode, and the one that is being eaten on its way down.
  function shine() {
    const { path, fw, W, H, x0 } = L, { at, long } = path, p = long / Math.max(1, total), n0 = Math.floor(eaten + 1e-6), f = eaten - n0 > 1e-4 ? eaten - n0 : 0, bloom = puff > 0 && puff < 1 ? Math.sin(Math.PI * puff) : 0, hue = stage === 2 ? '#ffb04a' : '#62d0ff';
    if (stage === 4) { const a = Math.min(1, 0.5 * hungry + bloom), y = H - 62; if (a > 0.01) { g.save(); g.beginPath(); g.rect(14, 0, W - 28, H - 58); g.clip(); g.translate(x0, y); g.scale(1, 0.42); glow(g, 0, 0, 90 + 130 * bloom, '#9be8ff', 0.8 * a); g.restore(); } if (!waiting) aurora(g, { at, fw, p, eaten, total, lead, mouth: 46 }); return; }
    const k = total - n0 === 1 ? 1.5 : 1, s = (n0 + 0.5) * p, lump = f ? { s: lerp(s, -14, soft(f, 0.08, 1)), k: k * soft(f, 0, 0.14) * (1 - soft(f, 0.95, 1)) } : null;
    const c0 = CABLES[stage], q = { at: d => at(Math.max(0.01, d)), fw, p, long, total }, dark = waiting || lead > 0, key = dark ? -1 : n0 + (f ? 1 : 0); g.save(); behind();
    if (still?.key !== key) { const c = still?.c ?? document.createElement('canvas'), a = c.getContext('2d'); c.width = strip.width; c.height = strip.height; a.setTransform(g.getTransform()); a.lineJoin = 'round'; const k = kit(a, c0, q); k.skin(0, long); if (!dark) for (let n = key + 1; n <= total; n++) k.lamp(n, 1); still = { key, c }; }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(still.c, 0, 0); g.restore(); const now = kit(g, c0, q, lump);
    if (lead > 0) for (let n = n0 + 1; n <= total; n++) now.lamp(n, soft((n * p - lead) / 120)); else if (f) { now.lamp(n0 + 1, 1 - soft(f, 0, 0.14)); now.blob(); }
    const [ex, ey] = at(long), c = WHEELS[stage]; box(g, ex - fw * 0.72, ey - 4, fw * 1.44, 15, 4, fade(g, ex - fw, 0, ex + fw, 0, c[0], c[1]), INK, 2); for (const q of [-1, 1]) rivet(g, ex + q * fw * 0.48, ey + 3.5, 1.5, '#eef2f4'); g.restore(); // and into the set again
    const P = fw * 0.66; box(g, x0 - P, L.my + L.h / 2 + 1, P * 2, 9, 3, fade(g, x0 - P, 0, x0 + P, 0, c[0], c[1]), INK, 2); rollers(0); if (bloom) { g.save(); g.translate(L.mx, L.my); g.scale(1, 0.5); glow(g, 0, 0, L.w * (0.6 + 0.3 * bloom), hue, 0.75 * bloom); g.restore(); }
  }
  function rollers(run) { const { path, fw } = L; for (const s of path.holds) { const [x, y, a, b] = path.at(s); g.save(); g.translate(x, y); g.rotate(Math.atan2(b, a)); hold(g, stage, fw); g.restore(); } if (stage < 2) for (const [x, y] of path.rollers) { g.save(); g.translate(x, y); wheel(g, stage, 4.8, run / 13); g.restore(); } }

  // ---------- eating ----------
  const nudge = a => frame.animate([0, -a, a * 0.8, -a * 0.5, a * 0.3, 0].map((x, i) => ({ translate: `${x}px ${i % 2 ? a * 0.4 : 0}px` })), { duration: 380, easing: 'ease-out' });
  const run = (sec, f) => new Promise(done => { let t0 = 0, last = 0; (function step(now) { t0 ||= now; const u = clamp((now - t0) / 1000 / sec, 0, 1); if (now - last > 15 || u === 1) { last = now; clock = now / 1000; f(u); draw(); } if (u < 1 && frame.isConnected) requestAnimationFrame(step); else done(); })(performance.now()); });
  // One episode at a time until it is where the button says; the further behind, the faster.
  async function eat() {
    if (busy || waiting) return; const lights = stage > 1; if (!seen || !moving()) { eaten = gone(); open = shiver = 0; draw(); return; } busy = true;
    while (Math.abs(gone() - eaten) > 0.001) {
      const from = eaten, way = Math.sign(gone() - from), to = way > 0 ? Math.min(gone(), Math.floor(from + 1.001)) : Math.max(gone(), Math.ceil(from - 1.001)), gap = Math.abs(gone() - from), final = to >= total && way > 0, one = !lights ? GULP : stage === 4 ? 1.2 : 0.9 + 1.1 * Math.max(from, to) / total, sec = lights ? Math.max(0.24, one * (final ? 1.3 : 1) / Math.max(1, gap)) : final ? 1.15 : Math.max(0.09, GULP / Math.max(1, gap)); let hit = false;
      await run(sec, u => {
        if (lights) { eaten = lerp(from, to, stage === 4 ? soft(u) : u); open = hungry = way > 0 ? Math.max(open * 0.97, soft(u, 0.62, 0.86)) : 1 - soft(u, 0.1, 0.5); if (u > (way > 0 ? 0.9 : 0.05) && !hit) { hit = true; if (gap < 3) nudge(final ? 0.01 : stage === 4 ? 2 : 3.5); } return; }
        const q = final ? u * u * u * 0.4 + 0.6 * ease(u) : ease(u); eaten = lerp(from, to, q); open = Math.max(open * 0.9, Math.min(1, Math.sin(Math.PI * clamp(u * 1.1, 0, 1)) * 1.5)); hungry = open; shiver = (final ? 5 : 3.2) * Math.sin(Math.PI * u); if (u > 0.78 && !hit) { hit = true; if (gap < 3) nudge(final ? 0.01 : way > 0 ? 4 : 2.5); } });
      if (final && lights) { nudge(stage === 4 ? 4 : 7); await run(1.5, u => { puff = u; open = hungry = 1 - soft(u, 0.1, 0.5); }); puff = 0; }
      else if (final) { open = 0; nudge(9); await run(0.3, () => {}); await run(0.9, u => { open = u < 0.5 ? 0.8 * Math.sin(Math.PI * u * 2) : 0; hungry = 0; puff = u; }); puff = 0; nudge(3); } // and it says so
    }
    const wide = open; await run(lights ? 0.45 : 0.16, u => { open = hungry = wide * (1 - soft(u)); }); open = hungry = shiver = 0; draw(); busy = false; if (Math.abs(gone() - eaten) > 0.001) eat();
  }
  // A new season's strip comes round the set, from the far end to the mouth.
  async function wind() { if (busy) return; busy = true; waiting = false; eaten = gone(); const all = L.path.long; if (moving()) { await run(1.9, u => { lead = all * (1 - ease(u)); if (stage < 2) { shiver = 2.5 * (1 - u); open = u > 0.86 ? 0.9 : 0; } }); lead = 0; if (stage < 2) nudge(4); await run(0.25, u => { open = 0.9 * (1 - u); }); } lead = open = shiver = 0; draw(); busy = false; eat(); }
  const keep = () => { try { localStorage.setItem(PLACE, JSON.stringify(season)); } catch { /* it is simply there next time */ } }, kept = () => { try { return JSON.parse(localStorage.getItem(PLACE)); } catch { return null; } };
  function soon() { if (!waiting || !seen) return; setTimeout(() => { if (!waiting || !seen) return; if (busy || button.inert || document.hidden || document.querySelector('#skip:not([hidden])')) { soon(); return; } keep(); wind(); }, 500); }
  function hear() {
    const max = document.querySelector('#episodes progress')?.max ?? 0, id = who(); mouth.hidden = strip.hidden = button.hidden || !max; if (mouth.hidden) return;
    if (id !== season || max !== total) { season = id; total = max; eaten = gone(); const before = kept(); waiting = !!before && before !== id && moving() && dataFile !== 'data/sample.json'; if (!waiting) keep(); paint(); soon(); return; }
    if (Math.abs(gone() - eaten) > 0.001) eat();
  }
  new MutationObserver(hear).observe(button, { attributes: true, childList: true, attributeFilter: ['data-state', 'hidden'] }); new ResizeObserver(paint).observe(frame); document.fonts?.ready.then(paint);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; soon(); }, { threshold: 0.15 }).observe(frame);
  return { dress(now) { if (stage === now) return; stage = now; hear(); paint(); }, more() { extra++; if (gone() === eaten && !busy) extra--; else eat(); }, back() { extra--; eat(); }, last() { extra = 0; extra = total - 1 - gone(); eaten = gone(); draw(); }, fresh() { if (busy) { setTimeout(() => set.fresh(), 300); return; } extra = 0; extra = -gone(); wind(); } };
}
