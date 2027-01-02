// Feeding the television: the episodes that are left in the season are one long strip wound round the main screen's set, and
// every time one is logged the set eats it (Axel, 2026-12-26: "i think feeding the tv wins"; 2027-01-02: "i thought it was going to
// be tape around the tv and when i log an episode it eats it"). So its length is how much is left. It is film in the cave, then
// tape, discs on a belt, chips on a cable, crystals on a thread of light. There is nothing to press or drag: it watches what the
// log button says (js/log-button.js) and never holds it up. A log that fails is spat back out, the last one goes down with a bigger
// gulp, and the next season is wound on as a full new strip the first time the set is in view.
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
// the right, slantwise over the top corner, along the top, round a roller and down the left. Returns where it is at any length
// along it, as x, y and which way it runs; before 0 it is still in the mouth.
function way({ W, x0, y0, bottom, top, sag, fw, end, glass }) {
  const pts = [], k = fw / 17, r = fw / 2 + 5, L = fw * 0.3, low = bottom + sag, mid = x0 + Math.max(60, (W - x0) * 0.34), A = glass ? [W - 52 * k, bottom + 34 * k] : [W - 96 * k, bottom + 13 * k], big = k > 1;
  const curve = (a, b, c, d, n) => { for (let i = pts.length ? 1 : 0; i <= n; i++) { const u = i / n, v = 1 - u; pts.push([v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0], v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1]]); } };
  // straight from corner to corner, each one turned softly over the length given
  const along = list => { for (let i = 1; i < list.length; i++) { const [x, y, soft = 0] = list[i], [a, b] = pts.at(-1), d = Math.hypot(x - a, y - b), next = list[i + 1], q = [lerp(x, a, soft / d), lerp(y, b, soft / d)]; for (let n = 1; n <= 12; n++) pts.push([lerp(a, q[0], n / 12), lerp(b, q[1], n / 12)]); if (next) { const e = Math.hypot(next[0] - x, next[1] - y), z = [lerp(x, next[0], soft / e), lerp(y, next[1], soft / e)]; for (let n = 1; n <= 8; n++) { const u = n / 8, v = 1 - u; pts.push([v * v * q[0] + 2 * v * u * x + u * u * z[0], v * v * q[1] + 2 * v * u * y + u * u * z[1]]); } } } };
  curve([x0, y0], [x0, low - 4], [x0 + 22, low], [mid, low], 24); curve([mid, low], [lerp(mid, A[0], 0.6), low], [A[0] - 26 * k, A[1] + 9 * k], A, 20);
  const tl = [L + r, top + r - 1]; along([A, glass ? [W + 4 * k, bottom - 24 * k, 20 * k] : [W + 11 * k, bottom - 80 * k, 22 * k], [W - 5 * k, bottom - (glass ? 110 : 168) * k, 34 * k], [W - 2 * k, (big ? 40 : 74) * k + top, (big ? 14 : 26) * k], [W - (big ? 28 : 64) * k, top + 2, (big ? 12 : 20) * k], [tl[0], tl[1] - r]]);
  for (let i = 1; i <= 10; i++) pts.push([tl[0] - Math.sin(i * tau / 40) * r, tl[1] - Math.cos(i * tau / 40) * r]); along([null, [L + 1, end]]);
  const far = [0]; for (let i = 1; i < pts.length; i++) far.push(far[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const at = s => { if (s <= 0) return [x0, y0 + s, 0, 1]; let lo = 0, hi = far.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (far[m] > s) hi = m; else lo = m; } const d = far[hi] - far[lo] || 1, u = Math.min(1.5, (s - far[lo]) / d), tx = (pts[hi][0] - pts[lo][0]) / d, ty = (pts[hi][1] - pts[lo][1]) / d; return [lerp(pts[lo][0], pts[hi][0], u), lerp(pts[lo][1], pts[hi][1], u), tx, ty]; };
  return { at, long: far.at(-1), rollers: [tl], holds: [0.37, 0.62, 0.88].map(u => far.at(-1) * u), corner: [W - 150 * k, bottom - 84 * k] };
}

// ---------- what it is made of ----------
// q: { trace(o): the line of it, o to the side; fw its width; p one episode's length; off how far the pattern has run on; each(f): f at every episode with its number }
const stroke = (g, q, o, w, col, dash, off = 0) => { g.beginPath(); q.trace(o); g.setLineDash(dash ?? []); g.lineDashOffset = off; g.strokeStyle = col; g.lineWidth = w; g.stroke(); g.setLineDash([]); };
const body = (g, q, w, col) => { g.save(); g.translate(1.5, 4); stroke(g, q, 0, w + 2, 'rgba(0,0,0,.4)'); g.restore(); stroke(g, q, 0, w + 3.4, INK); stroke(g, q, 0, w, col); };
const STRIPS = [
  (g, q) => { const { fw, p, off } = q, e = fw / 2 - fw * 0.15; body(g, q, fw, '#4b3022'); for (const o of [-e, e]) stroke(g, q, o, fw * 0.14, '#f0dfb8', [fw * 0.15, fw * 0.19], off); stroke(g, q, 0, fw * 0.54, '#f0a93c', [p - 2.6, 2.6], off); stroke(g, q, -fw * 0.18, fw * 0.1, 'rgba(255,240,190,.55)', [p - 2.6, 2.6], off); q.each((n) => write(g, n, 0, 0.5, fw * 0.56, '#3a1c08')); },
  (g, q) => { const { fw, p, off } = q, w = fw * 0.8; body(g, q, w, '#33221c'); stroke(g, q, -w * 0.26, w * 0.16, 'rgba(255,214,180,.42)'); stroke(g, q, w * 0.34, w * 0.1, 'rgba(0,0,0,.35)'); stroke(g, q, 0, w, '#f2ead2', [fw * 0.22, p - fw * 0.22], off + fw * 0.11); q.each(n => write(g, n, 0, 0.5, fw * 0.52, '#ffe2b8')); },
  (g, q, c, art) => { const { fw, p, off } = q; body(g, q, fw * 0.5, '#2a2c37'); stroke(g, q, 0, fw * 0.5, 'rgba(255,255,255,.2)', [1.6, 4.2], off); q.each(n => { g.drawImage(art, -fw * 0.8, -fw * 0.8, fw * 1.6, fw * 1.6); write(g, n, 0, 0.5, fw * 0.55, '#1c1410'); }); },
  (g, q) => { const { fw, p } = q; body(g, q, fw * 0.62, '#1c2652'); [-0.21, -0.07, 0.07, 0.21].forEach((o, i) => stroke(g, q, o * fw, fw * 0.07, ['#ff6a8a', '#ffd257', '#58d8ff', '#7be08a'][i])); q.each(n => { const w = Math.min(p * 0.62, fw * 1.5); box(g, -w / 2, -fw * 0.48, w, fw * 0.96, 2.5, '#0a1030', '#7fe4ff', 1.5); write(g, n, 0, 0.6, fw * 0.62, '#d6f7ff'); }); },
  (g, q, c, art) => { const { fw } = q; stroke(g, q, 0, fw * 0.5, 'rgba(120,220,255,.28)'); stroke(g, q, 0, 5, 'rgba(20,60,84,.75)'); stroke(g, q, 0, 2.6, '#e2fbff'); q.each(n => { g.drawImage(art, -fw * 0.85, -fw * 0.85, fw * 1.7, fw * 1.7); write(g, n, 0, 0.5, fw * 0.56, '#0b2c44'); }); }
];
// The pieces that are the same every time, 100 wide: a disc, a crystal.
const PIECES = { 2: (g, c) => { disc(g, 0, 0, 46, INK); const a = g.createConicGradient(0.5, 0, 0); ['#f4f7ff', '#8fd0ff', '#c7a8ff', '#ffb4d2', '#fff0a0', '#a4f0c8', '#f4f7ff', '#8fc4ff', '#d9b8ff', '#ffe2b8', '#f4f7ff'].forEach((q, i) => a.addColorStop(i / 10, q)); disc(g, 0, 0, 40, a); disc(g, 0, 0, 26, '#fff8e4'); g.beginPath(); g.arc(0, 0, 24, 0, tau); g.strokeStyle = c; g.lineWidth = 4; g.stroke(); },
  4: (g, c) => { const P = [[-40, 0], [-16, -27], [16, -27], [40, 0], [16, 27], [-16, 27]]; glow(g, 0, 0, 50, '#8fe8ff', 0.8); poly(g, P, INK, INK, 7); poly(g, [P[0], P[1], P[2], P[3]], '#eafcff'); poly(g, [P[0], P[5], P[4], P[3]], '#6fc4ea'); line(g, [P[0], P[3]], 'rgba(255,255,255,.8)', 2); } };
// The rollers it runs over, and what holds it to the set halfway: one pair for each stage.
const WHEELS = [['#d9a566', '#8a5a2c', '#c9d0d6'], ['#dfe6ea', '#76828a', '#3a4248'], ['#ffd34a', '#d08a16', '#2a2c37'], ['#39457a', '#1b2347', '#58d8ff'], ['#ffffff', '#a9b8c4', '#8fe8ff']];
const wheel = (g, stage, r, turn) => { const [a, b, c] = WHEELS[stage]; disc(g, 1, 2.5, r + 1.5, 'rgba(0,0,0,.4)'); disc(g, 0, 0, r + 1.5, INK); disc(g, 0, 0, r, fade(g, 0, -r, 0, r, a, b)); g.save(); g.rotate(turn); for (let i = 0; i < 3; i++) { const q = i * tau / 3; disc(g, Math.cos(q) * r * 0.58, Math.sin(q) * r * 0.58, r * 0.17, 'rgba(0,0,0,.5)'); } g.restore(); disc(g, 0, 0, r * 0.3, c); };
const hold = (g, stage, fw) => { const [a, b] = WHEELS[stage]; box(g, -3, -fw / 2 - 5, 6, fw + 10, 2.5, fade(g, 0, -fw / 2, 0, fw / 2, a, b), INK, 1.6); for (const q of [-1, 1]) rivet(g, 0, q * (fw / 2 + 2.6), 1.3, '#eef2f4'); };

// ---------- on the page ----------
const PLACE = 'sentai-hq:reel:' + dataFile, GULP = 0.55, layer = name => { const c = document.createElement('canvas'); c.className = name; c.setAttribute('aria-hidden', 'true'); return c; };
let set = null;
export function dressFeed(stage) {
  const frame = document.querySelector('.console.frame'), button = document.getElementById('log-next'); if (!frame || !button) return;
  set ??= feeder(frame, button); set.dress(stage);
}
// For the preview bar: eat one, spit one back, leave one, wind a new one on.
export const tryFeed = what => set?.[what]?.();
function feeder(frame, button) {
  const mouth = layer('feed-slot'), strip = layer('feed-strip'), m = mouth.getContext('2d'), g = strip.getContext('2d'), dpr = Math.min(2, Math.max(1, devicePixelRatio || 1)); frame.append(mouth, strip);
  let stage = -1, L = null, art = null, seen = false, busy = false, total = 0, season = '', eaten = 0, lead = 0, open = 0, hungry = 0, shiver = 0, clock = 0, puff = 0, extra = 0, waiting = false;
  const number = () => Number(button.querySelector('.log-ep')?.textContent.match(/\d+/)?.[0] ?? 0), who = () => button.querySelector('.log-lamp')?.dataset.season ?? '', colour = () => window.SentaiKeys?.designs?.[who()]?.base ?? '#376ea7';
  // How many of the season are gone: what the button asks for next is still there, until it is on its way.
  const gone = () => clamp(number() - (['sending', 'logged'].includes(button.dataset.state) ? 0 : 1) + extra, 0, total);
  function lay() {
    const W = frame.clientWidth, H = frame.clientHeight; if (!W || stage < 0) return false; const box = frame.getBoundingClientRect(), big = W > 620, foot = parseFloat(getComputedStyle(frame).getPropertyValue('--foot')) || 44, w = big ? 176 : 112, h = stage > 2 ? 20 : 24, fw = big ? 25 : 17, side = Math.floor(Math.min(16, box.left, document.documentElement.clientWidth - box.right)), mx = stage === 4 ? W * 0.24 : 20 + w / 2, my = H - foot / 2 - (stage === 4 ? -2 : stage === 0 ? 5 : 3), bottom = stage === 4 ? H - 48 : H - 5;
    const x0 = mx + w * 0.31, y0 = my + h / 2 - 2, sag = (stage === 4 ? 70 : 27) + (big ? 8 : 0), path = way({ W, x0, y0, bottom, top: 1, sag, fw, glass: stage === 4, end: my - h / 2 - (stage === 4 ? 46 : 22) }); L = { W, H, w, h, fw, mx, my, x0, side, path, up: big ? 46 : 34, tall: Math.ceil(bottom + sag + 46 + fw * 2) }; return true;
  }
  const fit = (c, w, h, x, y) => { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.cssText = `width:${w}px;height:${h}px;left:${x}px;top:${y}px`; };
  function paint() {
    if (!lay()) return; fit(mouth, L.w + 52, L.h + 52, L.mx - L.w / 2 - 26, L.my - L.h / 2 - 26); fit(strip, L.W + L.side * 2, L.tall, -L.side, -L.up); art = null;
    if (PIECES[stage]) { const z = L.fw * 1.6 * dpr; art = document.createElement('canvas'); art.width = art.height = Math.ceil(z); const a = art.getContext('2d'); a.scale(z / 100, z / 100); a.translate(50, 50); PIECES[stage](a, colour()); } draw();
  }
  function draw() {
    if (!L) return; const { path, fw, side, up, x0 } = L, p = path.long / Math.max(1, total), to = (total - eaten) * p, lip = L.h * 0.84 * open; mouth.dataset.left = Math.round(total - eaten);
    m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, mouth.width, mouth.height); m.setTransform(dpr, 0, 0, dpr, mouth.width / 2, mouth.height / 2); m.lineCap = m.lineJoin = 'round'; slot(m, stage, L.w, L.h, open, hungry);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, strip.width, strip.height); g.setTransform(dpr, 0, 0, dpr, side * dpr, up * dpr); g.lineCap = 'butt'; g.lineJoin = 'round'; if (waiting) { rollers(0); return; }
    // while it is pulled it shivers; at its far end it hangs loose
    const flop = Math.min(to * 0.4, fw * 1.9), last = to - flop, from = lead > 0 ? lead : -lip, where = s => { let [x, y, a, b] = path.at(Math.min(s, last)); if (shiver && s > 0) { const q = shiver * Math.sin(s * 0.045 - clock * 34) * Math.min(1, s / 60); x += b * q; y -= a * q; } if (s > last) { const u = (s - last) / (flop || 1), d = s - last, topside = a < -0.5; x += a * d * (1 - 0.3 * u) + (b > 0.8 ? 7 * u * u : 0); y += b * d * (1 - 0.3 * u) + (b > 0.8 ? 0 : topside ? -fw * 0.85 * u * u : fw * 1.5 * u * u); if (b < -0.5) x -= fw * 1.1 * u; const a2 = a * (1 - u * 0.5), b2 = b * (1 - u) + (topside ? -0.8 * u : u), l = Math.hypot(a2, b2) || 1; a = a2 / l; b = b2 / l; } return [x, y, a, b]; };
    if (to > 0.5 && to > from) {
      const N = Math.max(2, Math.ceil((to - from) / 7)), P = Array.from({ length: N + 1 }, (_, i) => where(lerp(from, to, i / N)));
      const q = { fw, p, off: eaten * p + from, trace: o => { P.forEach(([x, y, a, b], i) => i ? g.lineTo(x - b * o, y + a * o) : g.moveTo(x - b * o, y + a * o)); }, each: f => { for (let n = Math.floor(eaten) + 1; n <= total; n++) { const s = (n - 0.5 - eaten) * p; if (s < from + 1 || s > to) continue; const [x, y, a, b] = where(s); g.save(); g.translate(x, y); g.rotate(Math.atan2(b, a) + (a < -0.3 ? Math.PI : 0)); f(n); g.restore(); } } };
      g.save(); if (stage < 4) { g.beginPath(); g.rect(-50, -50, L.W + 100, L.H + 200); g.roundRect(path.corner[0], path.corner[1], L.W - path.corner[0] - 1, L.H - path.corner[1] - 1, [0, 0, 16, 0]); g.clip('evenodd'); } // behind the bottom corner
      STRIPS[stage](g, q, colour(), art); g.restore();
    }
    rollers(eaten * p);
    if (puff > 0 && puff < 1) for (let i = 0; i < 9; i++) { const a = -0.3 - i * 0.32, d = (14 + 46 * ease(puff)) * (0.7 + 0.5 * noise(i)); const x = x0 - 24 + Math.cos(a) * d, y = L.my + Math.sin(a) * d * 0.7, z = 8 + 16 * puff * (0.6 + noise(i + 5)), c = g.createRadialGradient(x, y, 0, x, y, z); c.addColorStop(0, `rgba(236,226,204,${0.7 * (1 - puff)})`); c.addColorStop(0.4, `rgba(236,226,204,${0.55 * (1 - puff)})`); c.addColorStop(1, 'rgba(236,226,204,0)'); disc(g, x, y, z, c); }
  }
  function rollers(run) { const { path, fw } = L; for (const s of path.holds) { const [x, y, a, b] = path.at(s); g.save(); g.translate(x, y); g.rotate(Math.atan2(b, a)); hold(g, stage, fw); g.restore(); } for (const [x, y] of path.rollers) { g.save(); g.translate(x, y); wheel(g, stage, 4.8, run / 13); g.restore(); } }

  // ---------- eating ----------
  const nudge = a => frame.animate([0, -a, a * 0.8, -a * 0.5, a * 0.3, 0].map((x, i) => ({ translate: `${x}px ${i % 2 ? a * 0.4 : 0}px` })), { duration: 380, easing: 'ease-out' });
  const run = (sec, f) => new Promise(done => { let t0 = 0, last = 0; (function step(now) { t0 ||= now; const u = clamp((now - t0) / 1000 / sec, 0, 1); if (now - last > 15 || u === 1) { last = now; clock = now / 1000; f(u); draw(); } if (u < 1 && frame.isConnected) requestAnimationFrame(step); else done(); })(performance.now()); });
  // One episode at a time until it is where the button says; the further behind, the faster.
  async function eat() {
    if (busy || waiting) return; if (!seen || !moving()) { eaten = gone(); open = shiver = 0; draw(); return; } busy = true;
    while (Math.abs(gone() - eaten) > 0.001) {
      const from = eaten, way = Math.sign(gone() - from), to = way > 0 ? Math.min(gone(), Math.floor(from + 1.001)) : Math.max(gone(), Math.ceil(from - 1.001)), gap = Math.abs(gone() - from), final = to >= total && way > 0, sec = final ? 1.15 : Math.max(0.09, GULP / Math.max(1, gap)); let hit = false;
      await run(sec, u => { const q = final ? u * u * u * 0.4 + 0.6 * ease(u) : ease(u); eaten = lerp(from, to, q); open = Math.max(open * 0.9, Math.min(1, Math.sin(Math.PI * clamp(u * 1.1, 0, 1)) * 1.5)); hungry = open; shiver = (final ? 5 : 3.2) * Math.sin(Math.PI * u); if (u > 0.78 && !hit) { hit = true; if (gap < 3) nudge(final ? 0.01 : way > 0 ? 4 : 2.5); } });
      if (final) { open = 0; nudge(9); await run(0.3, () => {}); await run(0.9, u => { open = u < 0.5 ? 0.8 * Math.sin(Math.PI * u * 2) : 0; hungry = 0; puff = u; }); puff = 0; nudge(3); } // and it says so
    }
    await run(0.16, u => { open *= 1 - u; hungry = open; }); open = hungry = shiver = 0; draw(); busy = false; if (Math.abs(gone() - eaten) > 0.001) eat();
  }
  // A new season's strip comes round the set, from the far end to the mouth.
  async function wind() { if (busy) return; busy = true; waiting = false; eaten = gone(); const all = L.path.long; if (moving()) { await run(1.9, u => { lead = all * (1 - ease(u)); shiver = 2.5 * (1 - u); open = u > 0.86 ? 0.9 : 0; }); lead = 0; nudge(4); await run(0.25, u => { open = 0.9 * (1 - u); }); } lead = open = shiver = 0; draw(); busy = false; eat(); }
  const keep = () => { try { localStorage.setItem(PLACE, JSON.stringify(season)); } catch { /* it is simply there next time */ } }, kept = () => { try { return JSON.parse(localStorage.getItem(PLACE)); } catch { return null; } };
  function soon() { if (!waiting || !seen) return; setTimeout(() => { if (!waiting || !seen) return; if (button.inert || document.hidden || document.querySelector('#skip:not([hidden])')) { soon(); return; } keep(); wind(); }, 500); }
  function hear() {
    const max = document.querySelector('#episodes progress')?.max ?? 0, id = who(); mouth.hidden = strip.hidden = button.hidden || !max; if (mouth.hidden) return;
    if (id !== season || max !== total) { season = id; total = max; eaten = gone(); const before = kept(); waiting = !!before && before !== id && moving() && dataFile !== 'data/sample.json'; if (!waiting) keep(); paint(); soon(); return; }
    if (Math.abs(gone() - eaten) > 0.001) eat();
  }
  new MutationObserver(hear).observe(button, { attributes: true, childList: true, attributeFilter: ['data-state', 'hidden'] }); new ResizeObserver(paint).observe(frame); document.fonts?.ready.then(paint);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; soon(); }, { threshold: 0.15 }).observe(frame);
  return { dress(now) { if (stage === now) return; stage = now; hear(); paint(); }, more() { extra++; if (gone() === eaten && !busy) extra--; else eat(); }, back() { extra--; eat(); }, last() { extra = 0; extra = total - 1 - gone(); eaten = gone(); draw(); }, fresh() { extra = 0; extra = -gone(); wind(); } };
}
