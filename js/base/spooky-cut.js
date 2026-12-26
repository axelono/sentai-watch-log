// The Halloween figures: a ghost, an umbrella and a lantern from Japan's old stories, and the Lobizón from Argentina's.
// Every one is something the crew made or bought, and the stage of the base decides how: sawn out of planks and painted by
// hand, cut from steel, moulded in plastic, projected, or an animatronic nobody should have paid for. They are drawn a
// hundred units tall with their feet at (0, 0) and up negative; an arm or a tongue is a piece of its own, so it can move.
import { K, noise, tau, rgba, light, deep, fade, line, poly, disc } from './engine.js';
import { rivet } from './props.js';

// A closed curve that rounds off every point; a point given twice stays a corner.
export function curve(g, pts) {
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = pts.length; g.beginPath(); g.moveTo(...mid(pts[n - 1], pts[0]));
  for (let i = 0; i < n; i++) g.quadraticCurveTo(...pts[i], ...mid(pts[i], pts[(i + 1) % n])); g.closePath();
}
const boxOf = pts => [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))];
// Fills a shape the way the stage makes things. inner(g) paints what is drawn on it, clipped to the shape.
export function stuff(g, make, pts, col, { seed = 1, inner, drips = true } = {}) {
  const [x0, y0, x1, y1] = boxOf(pts), w = x1 - x0, h = y1 - y0, shape = () => curve(g, pts), small = Math.min(w, h) < 14;
  if (make === 0) {
    g.save(); g.translate(1.5, 1.3); shape(); g.fillStyle = '#5a3a1c'; g.fill(); g.restore(); shape(); g.fillStyle = '#b98a55'; g.fill();
    g.save(); shape(); g.clip(); const n = Math.max(1, Math.round(w / 15));
    // the paint, laid on by hand: it misses a bit of the edge, and the grain shows through
    g.globalAlpha = 0.93; g.fillStyle = col; g.fillRect(x0 + 1.2, y0 + 1, w - 2.2, h - 2.4); g.globalAlpha = 1;
    for (let i = 0; i < h / 2.6; i++) { const y = y0 + i * 2.6, a = noise(i * 3 + seed); line(g, [[x0 + w * a * 0.6, y], [x0 + w * (a * 0.6 + 0.3 + 0.3 * noise(i + seed)), y + 1.4 * (noise(i * 5) - 0.5)]], i % 2 ? rgba('#ffffff', 0.13) : rgba('#3a2208', 0.13), 1.2); }
    for (let i = 1; i < n; i++) { const x = x0 + i * w / n; line(g, [[x, y0], [x + 0.6, y1]], 'rgba(40,22,8,.6)', 0.9); line(g, [[x + 0.9, y0], [x + 1.4, y1]], 'rgba(255,255,255,.2)', 0.5); }
    inner?.(g);
    if (!small && drips) for (let i = 0; i < w / 9; i++) { const x = x0 + w * noise(i * 7 + seed), y = y1 - h * 0.3 * noise(i * 3 + seed), l = 3 + 8 * noise(i + seed * 2); line(g, [[x, y], [x, y + l]], deep(col, 0.24), 1.1); disc(g, x, y + l, 1, deep(col, 0.24)); }
    g.restore(); shape(); g.strokeStyle = '#3a2208'; g.lineWidth = 1; g.stroke();
    if (!small) for (const v of [0.24, 0.74]) for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * w / n, y = y0 + h * v + 2 * noise(i + seed); g.save(); shape(); g.clip(); disc(g, x + 0.4, y + 0.5, 1.5, 'rgba(0,0,0,.4)'); disc(g, x, y, 1.25, '#c9ced4'); disc(g, x - 0.3, y - 0.3, 0.5, '#ffffff'); g.restore(); }
    return;
  }
  if (make === 1) {
    g.save(); g.translate(1.2, 1.4); shape(); g.fillStyle = '#1c1a17'; g.fill(); g.restore(); shape(); g.fillStyle = fade(g, x0, y0, x1, y1, light(col, 0.3), col, deep(col, 0.16), light(col, 0.12), deep(col, 0.4)); g.fill();
    g.save(); shape(); g.clip(); for (let i = 0; i < 26; i++) { const x = x0 + w * noise(i * 1.9 + seed), y = y0 + h * noise(i * 2.7 + seed); line(g, [[x, y], [x + 7 * noise(i), y - 4 * noise(i + 3)]], i % 3 ? 'rgba(255,255,255,.14)' : 'rgba(20,16,10,.2)', 0.6); }
    for (let i = 0; i < 4; i++) { const x = x0 + w * noise(i * 11 + seed); g.fillStyle = fade(g, 0, y1 - h * 0.34, 0, y1, 'rgba(150,74,28,0)', 'rgba(150,74,28,.55)'); g.fillRect(x, y1 - h * 0.34, 3 + 5 * noise(i), h * 0.34); }
    inner?.(g); g.restore(); shape(); g.strokeStyle = '#2a2824'; g.lineWidth = 1.5; g.stroke(); shape(); g.strokeStyle = 'rgba(226,230,220,.55)'; g.lineWidth = 0.6; g.stroke();
    if (!small) { const n = pts.length; g.save(); shape(); g.clip(); for (let i = 0; i < n; i += 2) { const [x, y] = pts[i]; rivet(g, x + (x0 + w / 2 - x) * 0.14, y + (y0 + h / 2 - y) * 0.09, 1.1, '#b7b9ac'); } g.restore(); }
    return;
  }
  if (make === 2) {
    g.save(); g.translate(0.9, 1.3); shape(); g.fillStyle = deep(col, 0.6); g.fill(); g.restore(); shape(); g.fillStyle = fade(g, x0, 0, x1, 0, deep(col, 0.24), light(col, 0.16), light(col, 0.3), col, deep(col, 0.3)); g.fill();
    g.save(); shape(); g.clip(); K.glow(g, x0 + w / 2, y0 + h * 0.52, Math.max(w, h) * 0.62, '#ffd9a0', 0.42); inner?.(g); // a bulb inside, a seam down the middle and the shine of cheap plastic
    line(g, [[x0 + w / 2 + 0.4, y0], [x0 + w / 2 + 0.4, y1]], 'rgba(0,0,0,.13)', 0.7); g.beginPath(); g.ellipse(x0 + w * 0.24, y0 + h * 0.3, w * 0.07, h * 0.2, 0.1, 0, tau); g.fillStyle = 'rgba(255,255,255,.5)'; g.fill(); g.restore(); shape(); g.strokeStyle = deep(col, 0.55); g.lineWidth = 0.9; g.stroke(); return;
  }
  if (make === 3) {
    shape(); g.save(); g.globalAlpha *= 0.94; g.fillStyle = fade(g, 0, y0, 0, y1, light(col, 0.4), light(col, 0.1), rgba(col, 0.72)); g.fill(); g.restore(); g.save(); shape(); g.clip(); inner?.(g); for (let y = y0; y < y1; y += 2.3) { g.fillStyle = 'rgba(10,20,60,.12)'; g.fillRect(x0, y, w, 0.9); } g.fillStyle = fade(g, x0, y0, x1, y1, 'rgba(160,240,255,.4)', 'rgba(160,240,255,0)', 'rgba(255,140,240,.32)'); g.fillRect(x0, y0, w, h); g.restore();
    shape(); g.strokeStyle = rgba('#bff6ff', 0.4); g.lineWidth = 3; g.stroke(); shape(); g.strokeStyle = '#e2fcff'; g.lineWidth = 0.9; g.stroke(); return;
  }
  // the animatronic: padded and lit from one side, with seams sewn by somebody who charges for it
  shape(); g.fillStyle = fade(g, x0, y0, x1, y1, light(col, 0.42), light(col, 0.12), col, deep(col, 0.5)); g.fill(); g.save(); shape(); g.clip(); const r = Math.max(w, h); K.glow(g, x0 + w * 0.3, y0 + h * 0.24, r * 0.5, '#ffffff', 0.34); inner?.(g);
  for (const s of [0.16, 0.86]) for (let y = y0; y < y1; y += 3.4) line(g, [[x0 + w * s - 0.9, y], [x0 + w * s + 0.9, y + 1.2]], 'rgba(0,0,0,.26)', 0.55); g.restore(); shape(); g.strokeStyle = deep(col, 0.62); g.lineWidth = 0.9; g.stroke(); g.save(); shape(); g.clip(); g.translate(-1.1, -0.6); shape(); g.strokeStyle = 'rgba(255,226,170,.6)'; g.lineWidth = 1.2; g.stroke(); g.restore();
}
const eye = (g, make, x, y, r, { iris = '#1b1f2a', white = '#fffdf2', look = [0, 0], shut = false, lid = '#c98a4a' } = {}) => {
  if (make >= 3) K.glow(g, x, y, r * 2.2, make === 3 ? '#8ffbff' : '#ffcf6a', 0.6);
  disc(g, x + 0.4, y + 0.5, r * 1.06, 'rgba(0,0,0,.4)');
  if (shut) { disc(g, x, y, r, lid); g.beginPath(); g.arc(x, y - r * 0.5, r * 1.02, Math.PI * 0.2, Math.PI * 0.8); g.strokeStyle = '#1b1310'; g.lineWidth = r * 0.17; g.stroke(); for (const a of [0.3, 0.5, 0.7]) line(g, [[x + Math.cos(a * Math.PI) * r, y - r * 0.5 + Math.sin(a * Math.PI) * r], [x + Math.cos(a * Math.PI) * r * 1.3, y - r * 0.5 + Math.sin(a * Math.PI) * r * 1.36]], '#1b1310', r * 0.12); return; }
  disc(g, x, y, r, make > 3 ? fade(g, x - r, y - r, x + r, y + r, '#ffffff', white, '#c9b9a0') : white); g.beginPath(); g.arc(x, y, r, 0, tau); g.strokeStyle = '#1b1310'; g.lineWidth = Math.max(0.6, r * 0.1); g.stroke();
  const X = x + look[0] * r, Y = y + look[1] * r; disc(g, X, Y, r * 0.56, iris); disc(g, X, Y, r * 0.3, '#120d10'); disc(g, X - r * 0.2, Y - r * 0.22, r * 0.17, '#ffffff');
};
const mirror = pts => pts.map(([x, y]) => [-x, y]);
const RED = '#c8372c', DARK = '#241a1c';
// Each: what stands still (paint), what moves (parts: where it turns, its shape), what the closed eye covers (shut), how wide it is.
export const FIGURES = {
  ghost: { wide: 78, tall: 104, col: '#efeadb', post: 6,
    paint(g, m) {
      stuff(g, m, [[-25, -58], [-25, -82], [-12, -99], [8, -101], [24, -87], [26, -62], [27, -30], [34, -5], [34, -5], [23, -13], [15, -2], [15, -2], [4, -13], [-5, -1], [-5, -1], [-14, -13], [-24, -3], [-24, -3], [-34, -10], [-34, -10], [-28, -34]], '#efeadb', { seed: 3, inner(q) { for (const [x, l] of [[-15, 40], [3, 46], [17, 38]]) line(q, [[x, -l], [x + 2, -16]], 'rgba(90,80,110,.3)', 1.6); } });
      const k = m >= 3 ? '#1a2550' : DARK; for (const [x, y, a, b] of [[-9, -76, 5, 8], [11, -72, 6, 9]]) { g.beginPath(); g.ellipse(x, y, a, b, m ? 0 : 0.14, 0, tau); g.fillStyle = k; g.fill(); disc(g, x - a * 0.3, y - b * 0.4, a * 0.3, '#ffffff'); if (m === 4) K.glow(g, x, y, 9, '#8fd8ff', 0.7); }
      g.beginPath(); g.ellipse(m ? 1 : 4, -55, 5.5, m > 2 ? 7 : 5.4, m ? 0 : -0.3, 0, tau); g.fillStyle = k; g.fill(); for (const [x, y] of [[-17, -63], [19, -60]]) disc(g, x, y, 4, 'rgba(240,120,120,.45)');
    }, parts: { armL: { at: [-24, -52], rest: 0.1, pts: mirror([[-4, -8], [12, -13], [25, -20], [30, -12], [22, -2], [10, 6], [-3, 8]]) }, armR: { at: [25, -50], rest: -0.1, pts: [[-4, -8], [12, -13], [25, -20], [30, -12], [22, -2], [10, 6], [-3, 8]] } } },
  kasa: { wide: 80, tall: 108, col: '#8c4fa8', post: 3,
    paint(g, m) {
      line(g, [[0, -34], [0, -9]], m === 3 ? '#bff0ff' : '#7a4a2a', 7); line(g, [[-0.8, -34], [-0.8, -9]], m === 3 ? '#ffffff' : '#e2b48a', 4.4); disc(g, 1, -20, 4, m === 3 ? '#d6f6ff' : '#e2b48a');
      stuff(g, m, [[-10, -9], [-10, -9], [11, -9], [11, -9], [11, -5], [11, -5], [-10, -5], [-10, -5]], '#a9713a', { drips: false }); for (const x of [-6, 6]) { g.fillStyle = m === 3 ? '#9fe6ff' : '#6d4420'; g.fillRect(x - 1.6, -5, 3.2, 5); } line(g, [[-5, -10], [0, -14], [6, -10]], RED, 1.8);
      stuff(g, m, [[0, -106], [0, -106], [7, -93], [20, -62], [30, -35], [30, -35], [20, -30], [10, -36], [0, -30], [-10, -36], [-20, -30], [-30, -35], [-30, -35], [-20, -62], [-7, -93]], '#7b3f9e', { seed: 5, inner(q) { for (const x of [-20, -10, 0, 10, 20]) line(q, [[0, -106], [x * 1.02, -32]], 'rgba(20,8,30,.42)', 1.1); poly(q, [[-22, -56], [22, -56], [26, -45], [-26, -45]], 'rgba(240,214,160,.24)'); poly(q, [[-6, -94], [6, -94], [9, -87], [-9, -87]], '#e8c25a'); } });
      line(g, [[0, -112], [0, -104]], '#5a3a1c', 2.6); eye(g, m, 0, -70, 11, { iris: '#3f9a4a', look: [m ? 0.08 : 0.24, m ? 0 : 0.2] });
      g.beginPath(); g.moveTo(-12, -51); g.quadraticCurveTo(0, -43, 13, -53); g.quadraticCurveTo(3, -36, -12, -51); g.fillStyle = DARK; g.fill(); for (const x of [-7, 7]) poly(g, [[x - 2, -49], [x + 2, -49.6], [x, -45]], '#fffdf2');
    }, shut: g => eye(g, 0, 0, -70, 11.4, { shut: true, lid: '#94559f' }), parts: { tongue: { at: [1, -46], rest: 0, front: true, col: '#e85a6a', pts: [[-4.4, -1], [4.4, -1], [5.4, 14], [3, 27], [-3, 28], [-5.6, 14]] }, armL: { at: [-19, -56], rest: 0.3, col: '#e2b48a', pts: mirror([[-2, -2.6], [12, -8], [20, -16], [24, -13], [16, -2], [6, 3], [-2, 2.6]]) }, armR: { at: [19, -56], rest: -0.3, col: '#e2b48a', pts: [[-2, -2.6], [12, -8], [20, -16], [24, -13], [16, -2], [6, 3], [-2, 2.6]] } } },
  chochin: { wide: 76, tall: 104, col: '#f0c878', post: 4,
    paint(g, m) {
      K.glow(g, 0, -56, 46, '#ffb84a', 0.5);
      stuff(g, m, [[-14, -96], [14, -96], [29, -78], [33, -56], [29, -34], [14, -17], [-14, -17], [-29, -34], [-33, -56], [-29, -78]], '#f2cd86', { seed: 7, inner(q) { K.glow(q, 0, -58, 38, '#fff2b0', 0.7); for (let i = 0; i < 9; i++) { const y = -92 + i * 9; q.beginPath(); q.ellipse(0, y, 34, 3.4, 0, 0, Math.PI); q.strokeStyle = 'rgba(120,60,10,.42)'; q.lineWidth = 0.9; q.stroke(); } q.fillStyle = 'rgba(200,44,34,.82)'; q.fillRect(-40, -92, 80, 7); q.fillRect(-40, -26, 80, 7); } });
      for (const y of [-101, -19]) { g.fillStyle = fade(g, -15, 0, 15, 0, '#1b1512', '#6a5a50', '#1b1512'); g.beginPath(); g.roundRect(-15, y, 30, 7, 2); g.fill(); } g.beginPath(); g.arc(0, -101, 7, Math.PI, 0); g.strokeStyle = '#3a2c22'; g.lineWidth = 1.8; g.stroke();
      eye(g, m, -11, -72, 7.4, { iris: '#c8372c', look: [0.2, 0.1] }); eye(g, m, 12, -74, 6, { iris: '#c8372c', look: [-0.1, 0.1] }); for (const [x, a] of [[-12, 0.22], [12, -0.3]]) { g.save(); g.translate(x, -83); g.rotate(a); g.fillStyle = DARK; g.fillRect(-8, -1.5, 16, 3); g.restore(); }
      g.beginPath(); g.moveTo(-28, -54); for (let i = 0; i <= 8; i++) g.lineTo(-28 + i * 7, i % 2 ? -50 : -55); for (let i = 8; i >= 0; i--) g.lineTo(-27 + i * 6.75, (i % 2 ? -38 : -34) + 4 * Math.abs(i - 4) * -0.7); g.closePath(); g.fillStyle = DARK; g.fill(); K.glow(g, 0, -44, 17, '#ff8a1e', 0.5);
    }, shut(g) { eye(g, 0, -11, -72, 7.7, { shut: true, lid: '#d9ad62' }); eye(g, 0, 12, -74, 6.3, { shut: true, lid: '#d9ad62' }); }, parts: { tongue: { at: [2, -43], rest: 0, front: true, col: '#e85a6a', pts: [[-6, -1], [6, -1], [7.4, 14], [4, 28], [-3, 30], [-7.4, 15]] } } },
  lobizon: { wide: 92, tall: 106, col: '#5d4a42', post: 7,
    paint(g, m) {
      for (const s of [-1, 1]) stuff(g, m, [[s * 5, -20], [s * 17, -20], [s * 15, -8], [s * 20, -1], [s * 20, -1], [s * 4, -1], [s * 4, -1], [s * 6, -10]], '#4d3c36', { seed: 9 + s, drips: false });
      stuff(g, m, [[-11, -62], [11, -62], [29, -48], [36, -17], [36, -17], [18, -11], [0, -14], [-18, -11], [-36, -17], [-36, -17], [-29, -48]], '#a8322a', { seed: 11, inner(q) { for (const [y, col, w] of [[-26, '#1f1a1e', 3.4], [-31, '#e8c98a', 2], [-22, '#e8c98a', 2], [-46, '#1f1a1e', 2.4]]) { q.beginPath(); q.moveTo(-42, y + 5); q.quadraticCurveTo(0, y - 3, 42, y + 5); q.strokeStyle = col; q.lineWidth = w; q.stroke(); } } });
      stuff(g, m, [[-22, -103], [-22, -103], [-10, -93], [10, -93], [22, -103], [22, -103], [20, -80], [26, -74], [17, -68], [14, -60], [7, -54], [-7, -54], [-14, -60], [-17, -68], [-26, -74], [-20, -80]], '#6a554b', { seed: 13, drips: false, inner(q) { for (let i = 0; i < 34; i++) { const x = -22 + 44 * noise(i * 3.1), y = -100 + 46 * noise(i * 1.7); line(q, [[x, y], [x + x * 0.1, y + 4]], i % 2 ? 'rgba(30,18,14,.4)' : 'rgba(220,196,170,.3)', 0.8); } for (const s of [-1, 1]) poly(q, [[s * 19, -98], [s * 11, -91], [s * 17, -84]], '#c98a7a'); } });
      for (const s of [-1, 1]) { if (m > 2) K.glow(g, s * 8, -80, 9, '#ffd23f', 0.7); poly(g, [[s * 3.4, -78], [s * 13, -84], [s * 11, -76]], '#ffd23f', DARK, 0.8); disc(g, s * 8, -79, 1.6, DARK); }
      stuff(g, m, [[-7, -74], [7, -74], [11, -64], [7, -57], [-7, -57], [-11, -64]], '#8d766a', { seed: 15, drips: false }); g.beginPath(); g.ellipse(0, -73, 4.6, 3, 0, 0, tau); g.fillStyle = DARK; g.fill(); disc(g, -1.4, -74, 0.9, '#ffffff');
      g.beginPath(); g.moveTo(-9, -65); g.quadraticCurveTo(0, -58, 9, -65); g.strokeStyle = DARK; g.lineWidth = 1.5; g.stroke(); for (const x of [-5.5, 5.5]) poly(g, [[x - 1.7, -63.6], [x + 1.7, -63.6], [x, -58.6]], '#fffdf2', DARK, 0.4);
    }, parts: { armL: { at: [-26, -44], rest: 0.2, col: '#6a554b', claws: -1, pts: mirror([[-4, -6], [10, -8], [18, -20], [28, -22], [28, -14], [19, -4], [8, 6], [-4, 7]]) }, armR: { at: [26, -44], rest: -0.2, col: '#6a554b', claws: 1, pts: [[-4, -6], [10, -8], [18, -20], [28, -22], [28, -14], [19, -4], [8, 6], [-4, 7]] } } },
};
export function part(g, who, name, make) {
  const f = FIGURES[who], p = f.parts[name]; stuff(g, make, p.pts, p.col ?? f.col, { seed: 21, drips: false }); if (p.claws) for (let i = 0; i < 3; i++) poly(g, [[p.claws * (20 + i * 3.6), -21.5], [p.claws * (22.6 + i * 3.6), -21.5], [p.claws * (22 + i * 3.8), -27]], '#fffdf2', DARK, 0.5);
  if (name === 'tongue') line(g, [[0, 2], [0.4, 20]], 'rgba(120,10,30,.5)', 1); if (name !== 'tongue') { const [x, y] = [0, 0]; if (make === 0) { disc(g, x, y, 1.9, '#4a3018'); disc(g, x, y, 1.4, '#c9ced4'); } else if (make === 1) rivet(g, x, y, 1.9, '#c5c7bf'); else if (make === 4) { disc(g, x, y, 3.2, '#2a2e36'); disc(g, x, y, 2.5, fade(g, x - 2, y - 2, x + 2, y + 2, '#ffffff', '#c3ced6', '#5a666f')); } }
}
// What holds it up. Painted behind the figure; tag is the price somebody forgot to take off.
export function foot(g, who, make, hung) {
  const { wide, post } = FIGURES[who], w = wide * 0.36; if (hung) return;
  if (make === 0) { for (const [x0, x1, y] of [[post, post + 1.5, -62], [post + 20, post + 3, -40]]) { line(g, [[x0, 0], [x1, y]], '#3a2208', 5.4); line(g, [[x0 - 0.5, 0], [x1 - 0.5, y]], '#a3753f', 3.6); } g.fillStyle = '#3a2208'; g.fillRect(-w * 0.8, -4.4, w * 2, 5); g.fillStyle = '#8a6238'; g.fillRect(-w * 0.8, -4.4, w * 2, 3.4); }
  else if (make === 1) { line(g, [[post, -2], [post, -60]], '#2a2824', 5); line(g, [[post - 0.6, -2], [post - 0.6, -60]], '#8a8c7e', 2.6); poly(g, [[-w, 0], [w, 0], [w * 0.84, -4.6], [-w * 0.84, -4.6]], fade(g, -w, 0, w, 0, '#8a8c7e', '#c5c7bf', '#4c4e49'), '#1c1a17', 1); }
  else if (make === 2) { g.fillStyle = fade(g, 0, -6, 0, 1, '#ffffff', '#b9c4cc'); g.beginPath(); g.roundRect(-w, -5.4, w * 2, 6, 2.4); g.fill(); g.strokeStyle = '#5a666f'; g.lineWidth = 0.8; g.stroke(); disc(g, w * 0.7, -2.4, 1.4, '#54d66a'); g.beginPath(); g.moveTo(w, -2); g.bezierCurveTo(w + 9, -1, w + 4, 3, w + 15, 1); g.strokeStyle = '#23272e'; g.lineWidth = 1.4; g.stroke(); }
  else if (make === 3) { poly(g, [[-w * 0.6, -2], [w * 0.6, -2], [w * 1.35, -92], [-w * 1.35, -92]], fade(g, 0, 0, 0, -92, 'rgba(116,241,255,.5)', 'rgba(116,241,255,0)')); g.beginPath(); g.ellipse(0, -1.5, w * 0.8, 3.6, 0, 0, tau); g.fillStyle = '#26345f'; g.fill(); g.beginPath(); g.ellipse(0, -2.6, w * 0.56, 2.2, 0, 0, tau); g.fillStyle = '#b8f6ff'; g.fill(); }
  else { g.beginPath(); g.ellipse(0, 0.6, w * 1.1, 4.6, 0, 0, tau); g.fillStyle = '#2a2f36'; g.fill(); g.beginPath(); g.ellipse(0, -1.6, w * 1.1, 4.4, 0, 0, tau); g.fillStyle = fade(g, -w, 0, w, 0, '#8a96a0', '#ffffff', '#c3ced6', '#5a666f'); g.fill(); for (let i = 0; i < 5; i++) disc(g, (i - 2) * w * 0.4, 1.4, 1.2, ['#ff8a1e', '#9a5cff'][i % 2]); }
}
// The label that came with it, swinging from an arm.
export function tag(g, make) {
  if (make === 2 || make === 4) { line(g, [[0, 0], [2, 7]], '#4a4a4a', 0.6); g.save(); g.translate(2, 7); g.rotate(0.14); g.fillStyle = make === 2 ? '#ffe14a' : '#fffdf2'; g.fillRect(-7, 0, 14, 9); g.fillStyle = '#1b1f2a'; if (make === 2) { g.font = '800 6px "Saira Condensed",Arial,sans-serif'; g.textAlign = 'center'; g.fillText('2 x 1', 0, 6.6); } else { g.font = '800 4.6px "Saira Condensed",Arial,sans-serif'; g.textAlign = 'center'; g.fillText('$$$$$', 0, 6); } g.restore(); }
}

// ---------- the lights ----------
// Little lanterns in three shapes, never round bulbs, which read as Christmas whatever their colour. Each stage makes them its
// own way: painted paper, punched tin, neon tube, hologram, and moulded glass that floats. Drawn at radius 1 and scaled; lit
// is only the light, for the layer on top.
const GLOW = { pumpkin: '#ff8a1e', ghost: '#a56bff', skull: '#8b4dff' }, LAMPS = ['pumpkin', 'ghost', 'pumpkin', 'skull'];
export const lampKind = i => LAMPS[(i % 4 + 4) % 4];
const outline = {
  pumpkin(g) { g.beginPath(); g.moveTo(0, -0.72); g.bezierCurveTo(0.5, -0.98, 1.12, -0.6, 1.08, 0.06); g.bezierCurveTo(1.06, 0.72, 0.56, 0.98, 0, 0.84); g.bezierCurveTo(-0.56, 0.98, -1.06, 0.72, -1.08, 0.06); g.bezierCurveTo(-1.12, -0.6, -0.5, -0.98, 0, -0.72); g.closePath(); },
  ghost(g) { g.beginPath(); g.moveTo(-0.8, 0.98); g.bezierCurveTo(-0.74, 0.4, -0.86, -1.02, 0, -1.02); g.bezierCurveTo(0.86, -1.02, 0.74, 0.4, 0.8, 0.98); g.quadraticCurveTo(0.54, 1.12, 0.4, 0.78); g.quadraticCurveTo(0.2, 1.2, 0, 0.8); g.quadraticCurveTo(-0.2, 1.2, -0.4, 0.78); g.quadraticCurveTo(-0.54, 1.12, -0.8, 0.98); g.closePath(); },
  skull(g) { g.beginPath(); g.moveTo(-0.46, 0.94); g.lineTo(-0.48, 0.5); g.bezierCurveTo(-1.24, 0.34, -1.06, -0.98, 0, -0.98); g.bezierCurveTo(1.06, -0.98, 1.24, 0.34, 0.48, 0.5); g.lineTo(0.46, 0.94); g.closePath(); },
};
const holes = {
  pumpkin(g, col) { poly(g, [[-0.62, -0.02], [-0.32, -0.46], [-0.1, -0.02]], col); poly(g, [[0.62, -0.02], [0.32, -0.46], [0.1, -0.02]], col); poly(g, [[-0.74, 0.18], [-0.4, 0.3], [-0.24, 0.18], [-0.04, 0.32], [0.18, 0.18], [0.4, 0.3], [0.74, 0.18], [0.46, 0.6], [0.2, 0.48], [0, 0.66], [-0.22, 0.48], [-0.46, 0.6]], col); },
  ghost(g, col) { g.fillStyle = col; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 0.3, -0.36, 0.17, 0.25, 0, 0, tau); g.fill(); } g.beginPath(); g.ellipse(0, 0.16, 0.2, 0.28, 0, 0, tau); g.fill(); },
  skull(g, col) { g.fillStyle = col; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 0.4, -0.16, 0.26, 0.29, s * 0.2, 0, tau); g.fill(); } poly(g, [[0, 0.1], [0.13, 0.36], [-0.13, 0.36]], col); for (const x of [-0.2, 0, 0.2]) line(g, [[x, 0.6], [x, 0.94]], col, 0.09); },
};
export function lantern(g, x, y, r, kind, make, lit) {
  const col = GLOW[kind], own = kind === 'pumpkin';
  if (lit) { K.glow(g, x, y, r * (make > 1 ? 2.5 : 2.2), col, make > 1 ? 0.8 : 0.66); g.save(); g.translate(x, y); g.scale(r, r); if (make < 2 && (own || make === 1)) { g.globalAlpha *= 0.7; holes[kind](g, own ? '#ffd36a' : '#d9b8ff'); } g.restore(); return; }
  g.save(); g.translate(x, y); g.scale(r, r); g.lineJoin = 'round'; const shape = outline[kind];
  if (make !== 4) { g.fillStyle = make === 0 ? '#5b4326' : '#241d2c'; g.fillRect(-0.17, own ? -1.12 : -1.26, 0.34, own ? 0.44 : 0.32); }
  if (make === 2 || make === 3) { // drawn in light: a tube over a dark card, or thin air
    shape(g); g.fillStyle = make === 2 ? 'rgba(22,14,34,.88)' : rgba(col, 0.42); g.fill(); g.strokeStyle = light(col, make === 2 ? 0.12 : 0.4); g.lineWidth = make === 2 ? 0.24 : 0.13; g.stroke(); if (make === 2) { g.strokeStyle = 'rgba(255,244,230,.85)'; g.lineWidth = 0.07; g.stroke(); }
    holes[kind](g, make === 2 ? light(col, 0.35) : light(col, 0.75)); g.restore(); return;
  }
  const body = make === 1 ? '#57515e' : own ? '#ff8420' : '#efe6ff';
  shape(g); g.fillStyle = fade(g, -0.8, -1, 0.8, 1, light(body, make === 4 ? 0.4 : 0.22), body, deep(body, make === 1 ? 0.45 : own ? 0.3 : 0.26)); g.fill(); g.strokeStyle = make === 1 ? light(col, 0.1) : deep(own ? '#8a3208' : '#5b3f94', 0.1); g.lineWidth = make === 1 ? 0.13 : 0.11; g.stroke();
  if (own) { g.strokeStyle = rgba(make === 1 ? '#1c1822' : '#a3440c', 0.6); g.lineWidth = 0.08; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 0.16, -0.76); g.quadraticCurveTo(s * 0.72, 0, s * 0.16, 0.84); g.stroke(); } }
  holes[kind](g, make === 1 ? light(col, 0.45) : own ? '#ffe27a' : '#2c1a44');
  if (make === 4) { g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-0.46, -0.58, 0.13, 0.24, 0.7, 0, tau); g.fill(); }
  g.restore();
}
