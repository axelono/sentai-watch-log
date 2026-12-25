// The trophy hall: marble, banners and a podium. The list on the page is the ranking; this draws the blocks its first
// three stand on (measured from the page, so the names always sit on their own block) and the hall around them.
import { K, clamp, lerp, tau, noise, rgba, light, deep, fade, line, poly, disc, glow, frac, ease } from './engine.js';
import { models, crew, stand, walker, hazard, lampStrip, shaft, once, flatFont, plateFont, blot } from './props.js';
import { slab, lip, walls, drawLift, slabHeight } from './shell.js';
import { outside } from './outside.js';
import { hallFestive, hallBack } from './festive.js';

const GOLD = ['#fff0b0', '#e3ae3c', '#8f5f12'], METAL = [['#fff3c0', '#f0b93e', '#9a6812'], ['#ffffff', '#c3ccd6', '#69747f'], ['#ffd9b4', '#cf8a4e', '#7a4319']];
export const hall = {
  slab: slabHeight,
  draw(c, e) {
    const era = e.state.era, M = models(), full = e.full, open = e.open, top = e.top, Z = full ? 760 : 560, half = open * 1.5, tall = full ? 80 : 56;
    outside(c, e, era, 2);
    c.save(); c.beginPath(); c.rect(-open, -top, 2 * open, top + e.slab); c.clip();
    c.fillStyle = '#1a1210'; c.fillRect(-open, -top, 2 * open, top + e.slab);
    e.layer(c, 'back', Z, [-half, 0, half, top], g => rotunda(g, era, half, top));
    for (const s of [-1, 1]) e.side(c, 'side' + s, { x: s * half, z1: Z, y1: top, tw: 700, th: 512 }, (g, w, h) => { g.fillStyle = fade(g, 0, 0, 0, h, '#8f7a66', '#6a5748'); g.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { const x = i * w / 5; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 20, h * 0.14, w / 5 - 40, h * 0.72); column(g, x + 8, 0, h, 22); } g.fillStyle = fade(g, 0, 0, w, 0, 'rgba(0,0,0,.5)', 'rgba(0,0,0,.08)'); g.fillRect(0, 0, w, h); });
    e.level(c, 'ceiling', { y: top, z1: Z, half, tw: 1000, th: 400 }, (g, w, h) => {
      g.fillStyle = '#3a2c24'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const x = i * w / 9, y = j * h / 4; g.fillStyle = fade(g, x, y, x, y + h / 4, '#7a6250', '#43332a'); g.fillRect(x + 5, y + 5, w / 9 - 10, h / 4 - 10); g.fillStyle = '#2a1f19'; g.fillRect(x + 20, y + 16, w / 9 - 40, h / 4 - 32); g.strokeStyle = GOLD[1]; g.lineWidth = 2; g.strokeRect(x + 14, y + 11, w / 9 - 28, h / 4 - 22); K.glow(g, x + w / 18, y + h / 8, 44, '#ffdca0', 0.7); }
    });
    e.level(c, 'floor', { y: 0, z1: Z, half, tw: 1400, th: 600 }, (g, w, h) => {
      for (let i = 0; i < 14; i++) for (let j = 0; j < 7; j++) { const x = i * w / 14, y = j * h / 7, col = (i + j) % 2 ? '#6f5a4a' : '#d9c8ae'; g.fillStyle = fade(g, x, y, x + w / 14, y + h / 7, light(col, 0.12), col, deep(col, 0.16)); g.fillRect(x, y, w / 14 + 1, h / 7 + 1); for (let q = 0; q < 4; q++) { let p = [x + w / 14 * noise(i * 9 + j + q), y], pts = [p]; for (let n = 0; n < 4; n++) { p = [p[0] + 20 * (noise(i + j + q * 3 + n) - 0.4), p[1] + h / 28]; pts.push(p); } line(g, pts, rgba('#ffffff', 0.14), 1.2); } }
      g.fillStyle = fade(g, 0, 0, 0, h, '#6a1220', '#b0213a'); g.fillRect(w * 0.38, 0, w * 0.24, h); for (const x of [0.385, 0.615]) { g.fillStyle = GOLD[1]; g.fillRect(w * x - 5, 0, 10, h); }
      g.save(); g.globalCompositeOperation = 'lighter'; g.translate(w / 2, h * 0.75); g.scale(1, 0.5); K.glow(g, 0, 0, w * 0.34, '#ffdca0', 0.5); g.restore(); g.fillStyle = fade(g, 0, 0, 0, h * 0.5, 'rgba(20,10,6,.5)', 'rgba(20,10,6,0)'); g.fillRect(0, 0, w, h);
    });
    // colonnade
    for (const x of full ? [-1.02, -0.62, 0.62, 1.02] : [-0.92, 0.92]) e.layer(c, 'col' + x, Z * 0.55, [x * half - 44, 0, x * half + 44, top + 4], g => { column(g, x * half - 20, -top, top, 40); });
    hallBack(c, e, top, Z * 0.5, (full ? [-1.02, -0.62, 0.62, 1.02] : [-0.92, 0.92]).map(x => [x * half, 40, Z * 0.55 - 2]));
    // two statues of the five, in gold
    if (full) for (const s of [-1, 1]) statue(c, e, era, s * open * 0.8, Z * 0.36, top * 0.42);
    drawLift(c, e, era, { last: true });
    podium(c, e, era);
    // the shift's day out, clapping politely either side of the steps
    for (let i = 0; i < (full ? 6 : 2); i++) { const s = i % 2 ? 1 : -1, x = s * open * (full ? 0.64 + 0.1 * Math.floor(i / 2) : 0.9), up = Math.floor(e.t * 1.4 + i * 0.7) % 6; stand(c, e, crew(era, i + 1, up === 1 ? 'cheer' : up === 3 ? 'wave0' : up === 4 ? 'wave1' : 'stand', i === 4 ? 'officer' : 'worker'), x, 0, full ? 44 - 14 * Math.floor(i / 2) : 6, tall * (full ? 1 : 0.84), { flip: s > 0 }); }
    lip(c, e, era);
    c.restore();
    walls(c, e, era); slab(c, e, era, 'BEDROCK');
  },
};
function column(g, x, y, h, w) {
  g.fillStyle = fade(g, x, 0, x + w, 0, '#c9b698', '#fff4de', '#b9a486', '#6a5748'); g.fillRect(x, y, w, h);
  for (let i = 1; i < 5; i++) { g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(x + i * w / 5 - 1, y + h * 0.05, 2, h * 0.9); }
  for (const [yy, k] of [[y, 0.05], [y + h * 0.95, 0.05]]) { g.fillStyle = fade(g, x, 0, x + w, 0, ...GOLD); g.fillRect(x - w * 0.24, yy, w * 1.48, h * k); }
}
function rotunda(g, era, half, top) {
  g.fillStyle = fade(g, 0, -top, 0, 0, '#a78f76', '#7d6654'); g.fillRect(-half, -top, 2 * half, top);
  for (let i = 0; i < 40; i++) { const x = -half + 2 * half * noise(i), y = -top * noise(i * 3); line(g, [[x, y], [x + 40, y + 24], [x + 58, y + 70]], 'rgba(255,255,255,.1)', 1.4); }
  // arched window with the era's colours in the glass
  const w = Math.min(half * 0.66, top * 0.7), h = top * 0.8, cols = ['#d8392f', '#2f6fd0', '#f0b92e', '#2f9e62', '#e06aa0'];
  const arch = (k) => { g.beginPath(); g.moveTo(-w * k, -top * 0.06); g.lineTo(-w * k, -h * 0.55); g.quadraticCurveTo(-w * k, -h * (0.55 + 0.55 * k), 0, -h * (0.55 + 0.55 * k)); g.quadraticCurveTo(w * k, -h * (0.55 + 0.55 * k), w * k, -h * 0.55); g.lineTo(w * k, -top * 0.06); g.closePath(); };
  arch(0.56); g.fillStyle = fade(g, -w * 0.56, 0, w * 0.56, 0, ...GOLD, GOLD[1]); g.fill(); g.save(); arch(0.5); g.clip();
  g.fillStyle = '#ffe8c0'; g.fillRect(-w, -top, 2 * w, top);
  for (let i = 0; i < 20; i++) { const a = -Math.PI + (i + 0.5) * Math.PI / 20, d = Math.PI / 21; g.beginPath(); g.moveTo(0, -h * 0.36); g.arc(0, -h * 0.36, top, a - d / 2, a + d / 2); g.closePath(); g.fillStyle = rgba(light(cols[i % 5], 0.22), 0.86); g.fill(); g.strokeStyle = '#2c2018'; g.lineWidth = 3; g.stroke(); }
  poly(g, [[-1, -0.55], [0, 0.02], [1, -0.55], [0.66, 0.2], [0, 0.72], [-0.66, 0.2]].map(([x, y]) => [x * w * 0.24, -h * 0.4 + y * w * 0.26]), fade(g, 0, -h * 0.6, 0, -h * 0.2, ...GOLD), '#3a2708', 4);
  g.restore(); K.glow(g, 0, -h * 0.5, w * 1.05, '#ffe2b0', 0.42);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = s * (w * 0.74 + i * half * 0.17), bw = half * 0.1, col = cols[(i + (s > 0 ? 3 : 0)) % 5]; g.fillStyle = fade(g, x - bw / 2, 0, x + bw / 2, 0, light(col, 0.2), col, deep(col, 0.35), col); g.beginPath(); g.moveTo(x - bw / 2, -top * 0.95); g.lineTo(x + bw / 2, -top * 0.95); g.lineTo(x + bw / 2, -top * 0.34); g.lineTo(x, -top * 0.26); g.lineTo(x - bw / 2, -top * 0.34); g.fill(); g.strokeStyle = GOLD[1]; g.lineWidth = 3; g.stroke(); disc(g, x, -top * 0.62, bw * 0.24, GOLD[1]); }
  for (const y of [-top, -top * 0.05]) { g.fillStyle = fade(g, 0, y, 0, y + top * 0.05, ...GOLD); g.fillRect(-half, y, 2 * half, top * 0.05); }
}
function statue(c, e, era, x, z, h) {
  const M = models(), pic = e.keep('statue' + (x > 0), () => {
    const p = document.createElement('canvas'), k = 2; p.width = 190 * k; p.height = 250 * k; const g = p.getContext('2d');
    const gold = M.mats.metal('#e2a92e'), look = {}; for (const q of ['suit', 'trim', 'glove', 'boot', 'dark', 'accent', 'buckle', 'mouth', 'visor']) look[q] = gold;
    const f = M.figure('ranger', { look, L: M.lamps({ sun: { dir: [-0.5, 0.8, -0.5], col: '#fff0d0', power: 1 }, sky: '#ffe6c0', ground: '#6a4420', amb: 0.4 }) }), Q = { pos: [0, 100, -2400], f: 9600, near: 60, view: v => [v[0], v[1] - 100, v[2] + 2400], screen: v => [9600 * v[0] / v[2], -9600 * v[1] / v[2]] };
    Q.proj = v => { const q = Q.view(v); return [...Q.screen(q), q[2]]; };
    g.lineJoin = 'round'; g.setTransform(k / 4, 0, 0, k / 4, 95 * k, 138 * k); f.draw(g, Q, { x: 0, y: 0, z: 0, yaw: x > 0 ? 0.4 : -0.4, scale: 1 }, x > 0 ? 'henshin' : 'point', 0); return p;
  });
  e.layer(c, 'plinth' + (x > 0), z, [x - h * 0.36, 0, x + h * 0.36, h * 0.3], g => { const w = h * 0.52; g.fillStyle = fade(g, x - w / 2, 0, x + w / 2, 0, '#efe0c4', '#c9b698', '#7a6654'); g.fillRect(x - w / 2, -h * 0.26, w, h * 0.26); for (const y of [-h * 0.28, -h * 0.04]) { g.fillStyle = fade(g, x - w / 2, 0, x + w / 2, 0, ...GOLD); g.fillRect(x - w * 0.56, y, w * 1.12, h * 0.045); } });
  const p = e.at(x, h * 0.8, z); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, p[0], p[1], h * 0.7, '#ffdca0', 0.3); c.restore();
  e.cut(c, pic, x, h * 0.26, z, h * 250 / 190, { foot: 12 / 250 });
}
// The blocks: found on the page as li[data-place]; with no ranking yet, three empty ones wait where they will stand.
function podium(c, e, era) {
  const M = models(), sec = e.f.section, board = sec.querySelector('.rank-board:not([hidden])');
  const places = e.keep('places', () => { const s = sec.getBoundingClientRect(); return [...board.querySelectorAll('.podium-block')].map(n => { const b = n.getBoundingClientRect(); return { place: +n.dataset.place, x: b.left + b.width / 2 - s.left - e.cx, w: b.width, y1: e.fy - (b.top - s.top), y0: e.fy - (b.bottom - s.top) }; }); });
  // spotlights that swing slowly across the front of the hall
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const p of places) { const X = e.X(p.x, 0), sway = e.still ? 0 : 14 * Math.sin(e.t * 0.4 + p.place * 2); shaft(c, X + sway, -e.top, 26, -p.y1 + 20, p.w * 1.15, '#ffe6b8', p.place === 1 ? 0.42 : 0.26); }
  c.restore();
  const L = e.keep('pl', () => M.lamps({ sun: { dir: [-0.4, 0.9, -0.5], col: '#fff0d8', power: 0.95 }, sky: '#ffeccc', ground: '#6a4a30', amb: 0.5 }));
  // two carpeted steps the whole width of the blocks, from the floor up to them
  if (places.length) {
    const x0 = Math.min(...places.map(p => p.x - p.w / 2)), x1 = Math.max(...places.map(p => p.x + p.w / 2)), y = Math.min(...places.map(p => p.y0)), pad = e.full ? 44 : 4;
    e.layer(c, 'steps', 0, [x0 - pad - 4, 0, x1 + pad + 4, y + 4], g => { for (const [k, q] of [[1, 0.5], [0, 1]]) { const xx = x0 - pad * (k ? 1 : 0.4), w = x1 - x0 + pad * (k ? 2 : 0.8), h = y * (k ? 0.5 : 0.5), yy = -y * q; g.fillStyle = fade(g, 0, yy, 0, yy + h, '#d9253f', '#8f1428', '#5a0c18'); g.fillRect(xx, yy, w, h); g.fillStyle = fade(g, 0, yy, 0, yy + 6, ...GOLD); g.fillRect(xx - 3, yy, w + 6, 5); for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(xx + w * noise(i + k), yy + 6, 2, h - 6); } } });
  }
  for (const p of [...places].sort((a, b) => b.place - a.place)) {
    const d = 90, h = p.y1 - p.y0, mesh = e.keep('pod' + p.place, () => {
      const g = METAL[p.place - 1] || METAL[2], st = M.mats.paint('#efe2ca', { spec: 0.3 }), gold = M.mats.metal(g[1]), marble = M.texture(512, 256, M.grain.marble('#e6d8c0', '#9a8468', p.place * 3, 1, 1));
      const face = { m: M.mats.paint('#ffffff', { spec: 0.15 }), tex: marble }, front = { ...face, tex: M.texture(512, Math.round(512 * h / p.w), (c2, w2, h2) => { M.grain.marble('#e6d8c0', '#9a8468', p.place * 3, 1, 1)(c2, w2, h2); c2.textAlign = 'center'; c2.textBaseline = 'alphabetic'; c2.font = plateFont(Math.min(h2 * 0.42, w2 * 0.5)); const y2 = h2 * 0.955; c2.fillStyle = 'rgba(255,255,255,.7)'; c2.fillText(p.place, w2 / 2 + 2, y2 + 3); c2.fillStyle = fade(c2, 0, h2 * 0.55, 0, h2, ...g); c2.fillText(p.place, w2 / 2, y2); }) };
      return M.join(M.move(M.block(p.w, h - 12, d, st, { bevel: 3, sides: { front, top: face, left: face, right: face } }), { at: [0, 0, d / 2] }), M.move(M.block(p.w + 10, 12, d + 10, gold, { bevel: 3 }), { at: [0, h - 12, d / 2] }), M.move(M.block(p.w + 12, 9, d + 12, gold, { bevel: 2.5 }), { at: [0, 0, d / 2] }));
    });
    if (e.full) M.draw(c, e.P, mesh, { at: [p.x, p.y0, 0] }, L, { seam: 0.8 });
    else e.layer(c, 'podpic' + p.place, 0, [p.x - p.w / 2 - 12, p.y0, p.x + p.w / 2 + 12, p.y1 + 26], g => { const Q = { ...e.P, pos: [0, p.y1 + 150, -e.D] }; Q.view = v => [v[0], v[1] - p.y1 - 150, v[2] + e.D]; Q.screen = v => [e.D * v[0] / v[2], -(p.y1 + 150 + e.D * v[1] / v[2])]; Q.proj = v => { const q = Q.view(v); return [...Q.screen(q), q[2]]; }; M.draw(g, Q, mesh, { at: [p.x, p.y0, 0] }, L, { seam: 0.8 }); });
  }
  hallFestive(c, e, places);
}
