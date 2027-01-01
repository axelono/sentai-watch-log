// The arcade beside the sofa, painted (docs/DESIGN.md, "Optional arcade"): what the crew built it from in each of the five
// rooms, the cartridges, the shoebox they live in and the hand that puts them in. js/arcade-show.js moves it all, js/room.js
// stands it against the wall. Three things are the same in every room: the television, the red ball and the toaster.
//   The cabinet has its left foot at x = 0 on the floor at y = 0, up is negative, one unit is a pixel on a phone.
//   A cartridge is 60 by 72 around its own middle, and the hand is drawn in the cartridge's units, so it never lets go of it.
import { tau, noise, rgba, light, deep, fade, line, poly, disc, glow, clamp, lerp } from './base/engine.js';
import { panel, planks, rivet, hazard, flatFont, plateFont } from './base/props.js';
import { STAGES } from './base/looks.js';
import { TEAM } from './clock-art.js';

const INK = '#17100b', PI = Math.PI;
const box = (g, x, y, w, h, r, fill, edge = INK, thick = 2.2) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (edge) { g.strokeStyle = edge; g.lineWidth = thick; g.stroke(); } };
const oval = (g, x, y, a, b, fill, edge = INK, thick = 1.6) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, tau); if (fill) { g.fillStyle = fill; g.fill(); } if (edge) { g.strokeStyle = edge; g.lineWidth = thick; g.stroke(); } };
const screw = (g, x, y, r = 2.3, a = 0.6) => { disc(g, x + 0.5, y + 0.8, r + 0.5, 'rgba(0,0,0,.5)'); disc(g, x, y, r, fade(g, x - r, y - r, x + r, y + r, '#e6e9ea', '#8b9296', '#4c5256')); line(g, [[x - Math.cos(a) * r * 0.7, y - Math.sin(a) * r * 0.7], [x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7]], '#2c3032', 0.8); };
// Rope along some points, with its twist.
function rope(g, pts, w = 5, col = '#c49a5c') {
  line(g, pts, INK, w + 2.4); line(g, pts, col, w); let d = 0;
  for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [x, y] = pts[i], l = Math.hypot(x - a, y - b), ux = (x - a) / l, uy = (y - b) / l; for (; d < l; d += w * 0.8) { const q = w * 0.42; line(g, [[a + ux * d - uy * q - ux * q * 0.6, b + uy * d + ux * q - uy * q * 0.6], [a + ux * d + uy * q + ux * q * 0.6, b + uy * d - ux * q + uy * q * 0.6]], 'rgba(70,38,10,.6)', 1); } d -= l; }
}
const wire = (g, x0, y0, a, b, x1, y1, col = '#2b211b', w = 3) => { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(a, b, x1, y1); g.strokeStyle = INK; g.lineWidth = w + 1.8; g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
const worn = (g, x, y, w, h, n, seed) => { for (let i = 0; i < n; i++) { const a = x + w * noise(i + seed), b = y + h * noise(i * 1.7 + seed + 9); line(g, [[a, b], [a + 2 + 9 * noise(i + 4), b - 3 * noise(i + 6)]], i % 2 ? 'rgba(255,240,210,.22)' : 'rgba(20,8,2,.3)', 0.8); } };

// ---------- what is the same in every room ----------
// The glass of the television (its corner, and how far the whole set leans), and the mouth of the toaster's slot.
export const GLASS = { w: 94, h: 56 }, MOUTH = 37;
export const ARCADE = { w: 176, tall: 236, box: [-14, -244, 200, 30], shoes: { x: 141, y: 13, s: 0.275 } };
export const PARTS = [[12, -185, -0.03], [12, -185, 0.014], [29, -185, 0], [34, -186, 0], [34, -186, 0]].map(([x, y, a]) => ({ screen: { x, y, a }, slot: { x: 152, y: -134 } }));
const TOAST = 152, SHELF = -100; // the shelf's front edge, and the middle of the toaster on it

// The set: a walnut television somebody put out in the rain.
function telly(g, { x, y }, shell = '#7d4b28') {
  const X = x - 11, Y = y - 11, W = 127, H = 80; box(g, X, Y, W, H, 8, fade(g, 0, Y, 0, Y + H, light(shell, 0.24), shell, deep(shell, 0.42)));
  g.save(); g.beginPath(); g.roundRect(X, Y, W, H, 8); g.clip(); for (let i = 0; i < 13; i++) { const v = Y + 3 + i * 6.3; g.beginPath(); g.moveTo(X, v); g.bezierCurveTo(X + 40, v + 5 * noise(i) - 2, X + 80, v - 4 * noise(i + 3) + 2, X + W, v + 2); g.strokeStyle = i % 2 ? 'rgba(40,16,4,.34)' : 'rgba(255,214,160,.14)'; g.lineWidth = 1.1; g.stroke(); } g.restore();
  line(g, [[X + 8, Y + 2.4], [X + W - 9, Y + 2.4]], 'rgba(255,232,196,.5)', 1.4);
  box(g, x - 6, y - 6, 106, 68, 11, fade(g, x, y - 6, x + 50, y + 66, '#e9dcb6', '#b9a87e', '#857450'), INK, 1.8); box(g, x - 2.5, y - 2.5, 99, 61, 9, '#16130f', null);
  tube(g, x, y); const k = x + 107.5; for (const [v, r, a] of [[y + 4, 5.4, -0.7], [y + 19, 5.4, 0.9]]) { disc(g, k + 0.6, v + 1.4, r + 0.8, 'rgba(0,0,0,.5)'); disc(g, k, v, r, fade(g, k - r, v - r, k + r, v + r, '#f4e7c4', '#a8916a', '#5b4629'), INK, 1.3); line(g, [[k, v], [k + Math.sin(a) * r * 0.8, v - Math.cos(a) * r * 0.8]], INK, 1.5); }
  for (let i = 0; i < 6; i++) line(g, [[k - 5, y + 33 + i * 4.4], [k + 5, y + 33 + i * 4.4]], 'rgba(16,6,2,.75)', 1.9);
}
// The dark glass with nobody playing: js/room.js and the show put the picture on it.
export function tube(g, x, y) {
  g.save(); g.beginPath(); g.roundRect(x, y, GLASS.w, GLASS.h, 7); g.clip(); g.fillStyle = fade(g, x, y, x + 60, y + 60, '#26302c', '#121917', '#0a0e0d'); g.fillRect(x, y, GLASS.w, GLASS.h); poly(g, [[x + 6, y], [x + 34, y], [x + 8, y + 56], [x - 20, y + 56]], 'rgba(255,255,255,.07)'); g.restore();
}
// The red ball on its stick, and what it is screwed to.
function stick(g, x, y, plate) {
  plate(); oval(g, x, y, 8.5, 3.6, '#2a2420'); line(g, [[x, y], [x - 3, y - 13]], INK, 6); line(g, [[x, y], [x - 3, y - 13]], '#c7ced2', 3.2); disc(g, x - 3, y - 17, 6.8, fade(g, x - 10, y - 24, x + 4, y - 10, '#ffab90', '#cf3a26', '#6b1710'), INK, 1.8); disc(g, x - 5.4, y - 19.6, 1.7, '#fff3ea');
}
const cap = (g, x, y, col, r = 6.6) => { oval(g, x, y + 2.6, r + 2, 3.9, '#241c17', INK, 1.2); oval(g, x, y + 1, r, 3.4, deep(col, 0.35)); oval(g, x, y - 1.4, r, 3.3, fade(g, x - r, 0, x + r, 0, light(col, 0.45), col, deep(col, 0.2)), INK, 1.3); };
// The toaster: the slot is a real one, so a cartridge goes down into it. The lever is apart, because it moves.
function toaster(g, chrome, band) {
  const x = TOAST, y = SHELF; g.fillStyle = 'rgba(10,4,2,.45)'; g.beginPath(); g.ellipse(x + 2, y + 1, 27, 4, 0, 0, tau); g.fill();
  for (const q of [-16, 16]) box(g, x + q - 4, y - 4, 8, 4.5, 1.5, '#2a211c', INK, 1.2);
  poly(g, [[x - 23, y - 29], [x + 23, y - 29], [x + 20, y - 41], [x - 20, y - 41]], fade(g, x - 20, 0, x + 20, 0, light(chrome, 0.5), light(chrome, 0.12), deep(chrome, 0.2)), INK, 1.8); box(g, x - MOUTH / 2 - 1, y - 37, MOUTH + 2, 4, 1.8, '#120b07', null);
  box(g, x - 24, y - 30, 48, 27, [3, 3, 6, 6], fade(g, x - 24, 0, x + 24, 0, deep(chrome, 0.25), light(chrome, 0.55), chrome, deep(chrome, 0.12), deep(chrome, 0.5))); line(g, [[x - 20, y - 27.6], [x + 20, y - 27.6]], 'rgba(255,255,255,.6)', 1.1);
  box(g, x - 24, y - 11, 48, 5, 0, band, INK, 1); disc(g, x + 11, y - 18.5, 4.4, '#2b211b', INK, 1); line(g, [[x + 11, y - 18.5], [x + 13.4, y - 21.6]], '#f2e6c6', 1.3); box(g, x - 16.5, y - 26, 3.6, 13, 1.6, '#120b07', null); worn(g, x - 21, y - 27, 42, 20, 9, 3);
  // a slice of toast somebody scratched into it, so that nobody tries it with bread again
  g.save(); g.translate(x - 1.5, y - 18.5); g.strokeStyle = 'rgba(30,14,6,.6)'; g.lineWidth = 1; g.beginPath(); g.roundRect(-4.6, -5, 9.2, 9, [3.4, 3.4, 1, 1]); g.stroke(); line(g, [[-7, 5], [7, -6]], '#a82d1e', 1.5); g.restore();
}
// down: 0 as it stands, 1 pushed in. lit: how much the little lamp beside it glows.
export function lever(g, down, lit = 0) {
  const x = TOAST - 14.7, y = SHELF - 24 + 9 * down; box(g, x - 5.5, y - 2.2, 11, 5, 2, fade(g, 0, y - 2, 0, y + 3, '#ffd98a', '#c98a25', '#7d5010'), INK, 1.2);
  const a = TOAST + 19, b = SHELF - 23; disc(g, a, b, 2, lit > 0.02 ? '#ffe9a8' : '#5b3a1c', INK, 0.9); if (lit > 0.02) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, a, b, 13, '#ffb557', 0.8 * lit); g.restore(); }
}
const sign = (g, x, y, a, w, h, paint) => { g.save(); g.translate(x, y); g.rotate(a); paint(w, h); g.restore(); };
const word = (g, text, x, y, size, col, font = `${size}px Kalam, cursive`) => { g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(text, x, y); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; };
// A shelf seen a little from above: its top, its front edge and the shadow under it.
const shelf = (g, x0, x1, thick, top, front) => { poly(g, [[x0, SHELF], [x1, SHELF], [x1 - 7, SHELF - 13], [x0 + 7, SHELF - 13]], top, INK, 2); box(g, x0, SHELF, x1 - x0, thick, 1.5, front); };
const under = (g, x0, y, x1, h = 16) => { g.fillStyle = fade(g, 0, y, 0, y + h, 'rgba(8,3,1,.6)', 'rgba(8,3,1,0)'); g.fillRect(x0, y, x1 - x0, h); };

// ---------- what it stands on, room by room ----------
// Three layers, the foot, the set and what is on the shelf, so the show can shake the set apart from the rest.
const FOOT = [
  // The cave: a barrel, a plank and a lot of rope.
  (g, era) => {
    const c = '#8a5a30', x0 = 32, x1 = 126, side = (q, v) => (q < 0 ? x0 : x1) + q * (9 * Math.sin(PI * clamp(v, 0, 1)) - 4), path = () => { g.beginPath(); g.moveTo(x0 + 4, -90); g.quadraticCurveTo(x0 - 13, -45, x0 + 4, 0); g.lineTo(x1 - 4, 0); g.quadraticCurveTo(x1 + 13, -45, x1 - 4, -90); g.closePath(); };
    line(g, [[166, -92], [122, -10]], INK, 9); line(g, [[166, -92], [122, -10]], '#8f6335', 5.6); line(g, [[165, -92], [121, -11]], 'rgba(255,226,170,.3)', 1.2);
    path(); g.fillStyle = c; g.fill(); g.save(); g.clip(); for (let i = 0; i < 8; i++) { const a = -PI / 2 + PI * i / 8, b = -PI / 2 + PI * (i + 1) / 8, m = (x0 + x1) / 2, r = 56, X = m + r * Math.sin(a), Y = m + r * Math.sin(b), t = noise(i * 3 + 1), col = t > 0.5 ? light(c, (t - 0.5) * 0.4) : deep(c, (0.5 - t) * 0.5); g.fillStyle = fade(g, X, 0, Y, 0, light(col, 0.12), col, deep(col, 0.22)); g.fillRect(X, -92, Y - X + 1, 94); g.beginPath(); g.moveTo(X + (m - X) * 0.1, -90); g.quadraticCurveTo(X - (m - X) * 0.06, -45, X + (m - X) * 0.1, 0); g.strokeStyle = 'rgba(24,10,2,.8)'; g.lineWidth = 1.7; g.stroke(); for (let q = 0; q < 3; q++) { const u = X + (Y - X) * (0.25 + 0.25 * q), v = -84 + 50 * noise(i + q * 5); line(g, [[u, v], [u + 1, v + 20 + 16 * noise(q + i)]], 'rgba(30,12,2,.34)', 1); } }
    g.fillStyle = fade(g, x0 - 8, 0, x1 + 8, 0, 'rgba(255,226,170,.16)', 'rgba(0,0,0,0)', 'rgba(14,5,0,.62)'); g.fillRect(0, -92, 176, 94); under(g, 0, -90, 176, 24); g.restore(); path(); g.strokeStyle = INK; g.lineWidth = 2.4; g.stroke();
    for (const y of [-80, -66, -22, -8]) { const v = -y / 90, a = side(-1, v), b = side(1, v); g.beginPath(); g.moveTo(a, y); g.quadraticCurveTo((a + b) / 2, y + 5, b, y); g.strokeStyle = INK; g.lineWidth = 8; g.stroke(); g.strokeStyle = fade(g, a, 0, b, 0, '#8a8f90', '#5d6263', '#2f3334'); g.lineWidth = 5; g.stroke(); disc(g, a + 12, y + 1.6, 1.5, '#c2c8ca'); }
    // the sign, a flap of a cardboard box
    line(g, [[50, -62], [56, -52]], '#c49a5c', 2); line(g, [[108, -62], [102, -52]], '#c49a5c', 2);
    sign(g, 79, -43, -0.05, 64, 26, (w, h) => { g.fillStyle = 'rgba(10,4,0,.45)'; g.fillRect(-w / 2 + 2, -h / 2 + 3, w, h); poly(g, [[-w / 2, -h / 2 + 1], [-4, -h / 2 - 1], [w / 2, -h / 2], [w / 2 - 2, 2], [w / 2, h / 2], [-w / 2 + 1, h / 2 - 1]], fade(g, 0, -h / 2, 0, h / 2, '#d3a96c', '#b78a4e'), INK, 1.6); for (let i = 0; i < 9; i++) line(g, [[-w / 2 + 4 + i * 7, -h / 2 + 1], [-w / 2 + 4 + i * 7, h / 2 - 1]], 'rgba(90,52,16,.16)', 1.4); word(g, 'ARCADE', 0, -2, 16, '#4a1d10'); word(g, 'free play', 6, 8.5, 7.5, '#6a3a1c'); });
    // the plank: too long, and lashed on
    poly(g, [[0, SHELF], [176, SHELF], [170, SHELF - 13], [6, SHELF - 13]], '#a3713f', INK, 2); g.save(); g.beginPath(); g.moveTo(0, SHELF); g.lineTo(176, SHELF); g.lineTo(170, SHELF - 13); g.lineTo(6, SHELF - 13); g.closePath(); g.clip(); planks(g, 0, SHELF - 13, 176, 13, 2, '#b07c46', 5, true); g.restore(); box(g, 0, SHELF, 176, 10, 1.5, fade(g, 0, SHELF, 0, SHELF + 10, '#a8743e', '#5f3b1c')); for (let i = 0; i < 9; i++) line(g, [[6 + i * 19, SHELF + 3 + 3 * noise(i)], [18 + i * 19, SHELF + 4 + 3 * noise(i + 2)]], 'rgba(36,14,2,.4)', 1); line(g, [[2, SHELF + 1.4], [174, SHELF + 1.4]], 'rgba(255,226,170,.4)', 1);
    for (const x of [42, 112]) { rope(g, [[x - 6, -112], [x - 5, -89], [x + 5, -75]], 4); rope(g, [[x + 6, -112], [x + 5, -89], [x - 5, -75]], 4); }
    for (const x of [18, 66]) box(g, x, -118, 36, 9, 1, fade(g, 0, -118, 0, -109, '#b4583c', '#7c3422'), INK, 1.6); // two bricks under the set
  },
  // The workshop: an oil drum, welded angle iron and a chain.
  (g, era) => {
    const c = '#9c4630'; line(g, [[168, -92], [128, -30]], INK, 9); line(g, [[168, -92], [128, -30]], '#6d6a5c', 5.4); for (const [x, y] of [[163, -85], [131, -35]]) rivet(g, x, y, 2.2, '#a39d88');
    box(g, 32, -90, 94, 90, [3, 3, 5, 5], fade(g, 32, 0, 126, 0, deep(c, 0.18), light(c, 0.3), c, deep(c, 0.3), deep(c, 0.6)), INK, 2.4); for (const y of [-62, -32]) { box(g, 30, y, 98, 6, 3, fade(g, 30, 0, 128, 0, deep(c, 0.1), light(c, 0.4), c, deep(c, 0.5)), INK, 1.6); } under(g, 33, -89, 125, 20);
    for (let i = 0; i < 16; i++) { const x = 36 + 86 * noise(i * 3.1), y = -6 - 82 * noise(i * 2.3 + 4), r = 1.4 + 3.4 * noise(i + 8); g.globalAlpha = 0.6; oval(g, x, y, r, r * 0.8, '#5a2413', null); g.globalAlpha = 1; } line(g, [[40, -86], [40, -5]], 'rgba(255,226,190,.25)', 2); box(g, 31, -4, 96, 5, 2, deep(c, 0.5), INK, 1.6);
    sign(g, 79, -44, 0.03, 70, 23, (w, h) => { g.fillStyle = 'rgba(10,4,0,.5)'; g.fillRect(-w / 2 + 2, -h / 2 + 3, w, h); box(g, -w / 2, -h / 2, w, h, 2, fade(g, 0, -h / 2, 0, h / 2, '#d8d2b8', '#a29a7e'), INK, 1.6); hazard(g, -w / 2 + 1, h / 2 - 5, w - 2, 4, era.floorLine); word(g, 'ARCADE', 0, -2.4, 15, '#3a2013', plateFont(16)); for (const q of [-1, 1]) screw(g, q * (w / 2 - 5), -h / 2 + 5, 1.9, q); });
    shelf(g, 0, 176, 10, fade(g, 0, SHELF - 13, 0, SHELF, '#57564a', '#8a8774'), fade(g, 0, SHELF, 0, SHELF + 10, '#8f8b77', '#45443a')); for (let i = 0; i < 9; i++) rivet(g, 9 + i * 19.7, SHELF + 5, 1.9, '#a39d88'); worn(g, 6, SHELF - 12, 164, 11, 16, 12);
    for (const x of [8, 122]) { box(g, x - 4, -190, 9, 78, 1, fade(g, x - 4, 0, x + 5, 0, '#8f8b77', '#5b594c', '#36352d'), INK, 1.6); for (const y of [-182, -150, -118]) rivet(g, x + 0.5, y, 1.8, '#b5af98'); } box(g, 4, -120, 124, 8, 1, fade(g, 0, -120, 0, -112, '#8f8b77', '#45443a'), INK, 1.6);
  },
  // The assembly line: sheet metal off the line, folded into something with sides.
  (g, era) => { body(g, era, { side: '#5d7b93', kick: '#22384c', trim: era.floorLine }); cabinetTop(g, era, () => { box(g, 20, -214, 122, 22, 2, fade(g, 0, -214, 0, -192, '#f0e3b4', '#fff4cf', '#d2b673'), INK, 1.8); for (let i = 0; i < 3; i++) line(g, [[24, -210 + i * 7], [138, -210 + i * 7]], 'rgba(160,110,40,.2)', 1); word(g, 'ARCADE', 81, -202, 17, '#1f4f86', plateFont(20)); box(g, 15, -216, 9, 12, 0, 'rgba(255,240,190,.75)', null); box(g, 136, -205, 9, 13, 0, 'rgba(255,240,190,.75)', null); });
    shelf(g, 0, 176, 11, fade(g, 0, SHELF - 13, 0, SHELF, '#8aa0b1', '#c3d3de'), fade(g, 0, SHELF, 0, SHELF + 11, '#a9bccb', '#4a6073')); hazard(g, 1, SHELF + 3, 174, 5, era.floorLine);
poly(g, [[144, SHELF + 11], [170, SHELF + 11], [144, SHELF + 46]], '#4f6679', INK, 1.6); },
  // The control room: dark glass and lines of light, and the toaster sunk into it as if it had been planned.
  (g, era) => { body(g, era, { side: '#2b3c78', kick: '#141d40', trim: era.accent, lit: true }); cabinetTop(g, era, () => MARQUEE[3](g, era));
    shelf(g, 0, 176, 11, fade(g, 0, SHELF - 13, 0, SHELF, '#1c2957', '#3a4f96'), fade(g, 0, SHELF, 0, SHELF + 11, '#4f66b4', '#1b2753')); box(g, 4, SHELF + 4.4, 168, 2.4, 1, era.accent, null); g.save(); g.globalCompositeOperation = 'lighter'; for (const x of [40, 90, 140]) glow(g, x, SHELF + 6, 30, era.accent, 0.25); g.restore();
poly(g, [[144, SHELF + 11], [172, SHELF + 11], [144, SHELF + 48]], '#26356c', INK, 1.6); line(g, [[168, SHELF + 14], [146, SHELF + 43]], rgba(era.accent, 0.7), 1.2); },
  // The launch silo: a real one at last. The control panel is the plank from the cave, sanded and varnished.
  (g, era) => { body(g, era, { side: '#e9eef0', kick: '#56636c', trim: '#d8322c', real: true }); cabinetTop(g, era, () => MARQUEE[4](g, era));
    poly(g, [[0, SHELF], [176, SHELF], [170, SHELF - 13], [6, SHELF - 13]], '#a3713f', INK, 2); g.save(); g.beginPath(); g.moveTo(0, SHELF); g.lineTo(176, SHELF); g.lineTo(170, SHELF - 13); g.lineTo(6, SHELF - 13); g.closePath(); g.clip(); planks(g, 0, SHELF - 13, 176, 13, 2, '#c08546', 5, true); poly(g, [[28, SHELF], [44, SHELF - 13], [66, SHELF - 13], [50, SHELF]], 'rgba(255,246,220,.3)'); g.restore(); box(g, 0, SHELF, 176, 11, [1, 1, 4, 4], fade(g, 0, SHELF, 0, SHELF + 11, '#c98d4c', '#70441f')); line(g, [[3, SHELF + 1.8], [173, SHELF + 1.8]], 'rgba(255,240,206,.65)', 1.2); box(g, 0, SHELF + 8, 176, 3.4, 1, '#d8322c', INK, 1);
    for (const x of [14, 62]) for (const q of [-4, 4]) oval(g, x + q, SHELF - 6, 1.5, 0.9, 'rgba(40,16,4,.7)', null); // where the rope went through
poly(g, [[144, SHELF + 11], [172, SHELF + 11], [144, SHELF + 48]], '#b3bec5', INK, 1.6); },
];
// A cabinet with sides: cheeks that lean out at the top, a front with a door nobody puts coins in, and a foot.
function body(g, era, { side, kick, trim, lit = false, real = false }) {
  const front = fade(g, 22, 0, 140, 0, light(side, 0.1), deep(side, 0.12), deep(side, 0.4));
  box(g, 20, -10, 122, 10, 1, '#1a1512', INK, 1.6); box(g, 18, -92, 126, 84, 1, front);
  if (real) { const s = ['#2f78e0', '#35a852', '#e0352f', '#f2b81f', '#ef6fae']; g.save(); g.beginPath(); g.rect(19, -91, 124, 82); g.clip(); s.forEach((c, i) => poly(g, [[-20 + i * 11, -8], [-9 + i * 11, -8], [62 + i * 11, -92], [51 + i * 11, -92]], c, 'rgba(0,0,0,.35)', 0.8)); g.fillStyle = fade(g, 19, 0, 143, 0, 'rgba(255,255,255,.16)', 'rgba(0,0,0,0)', 'rgba(10,6,4,.34)'); g.fillRect(19, -91, 124, 82); g.restore(); } else if (lit) { for (const x of [30, 132]) { box(g, x - 1.2, -84, 2.4, 70, 1, era.accent, null); g.save(); g.globalCompositeOperation = 'lighter'; for (const y of [-70, -45, -24]) glow(g, x, y, 18, era.accent, 0.22); g.restore(); } } else { for (const [x, y] of [[24, -84], [138, -84], [24, -16], [138, -16]]) screw(g, x, y, 2, x); line(g, [[81, -90], [81, -10]], 'rgba(8,16,24,.55)', 1.3); g.save(); g.translate(50, -24); g.rotate(-0.06); box(g, -22, -7, 44, 14, 1, 'rgba(255,240,190,.9)', null); word(g, 'top side?', 0, 1, 9, '#33465a'); g.restore(); }
  under(g, 19, -89, 143, 20); box(g, 18, -16, 126, 7, 1, kick, INK, 1.4);
  // the coin door
  const x = real ? 92 : 88, dark = lit ? '#0e1735' : real ? '#2c3439' : '#1e3142'; box(g, x, -72, 40, 46, 3, fade(g, x, -72, x + 40, -26, light(dark, 0.2), dark, deep(dark, 0.3)), INK, 1.8); box(g, x + 3, -69, 34, 40, 2, null, lit ? rgba(era.accent, 0.6) : 'rgba(255,255,255,.22)', 0.9); for (const q of [0, 1]) { box(g, x + 7 + q * 15, -64, 11, 16, 2, real ? '#d8322c' : lit ? '#1f6f8c' : '#c8902c', INK, 1.1); line(g, [[x + 12.5 + q * 15, -61], [x + 12.5 + q * 15, -52]], '#120b07', 1.8); }
  g.save(); g.translate(x + 20, -37.5); g.rotate(-0.05); box(g, -16, -6, 32, 12, 1, '#fff1c4', 'rgba(0,0,0,.5)', 0.8); word(g, 'free play', 0, 0.8, 8.6, '#5a2412'); g.restore();
  // the cheeks, from behind the shelf to the top
  box(g, 20, -196, 122, 98, 2, fade(g, 0, -196, 0, -98, deep(side, 0.55), deep(side, 0.72)), INK, 1.8);
  for (const q of [0, 1]) { g.save(); if (q) { g.translate(162, 0); g.scale(-1, 1); } const edge = [[9, -222], [22, -222], [22, -112], [25, -100], [13, -100], [11, -150], [6, -176]]; poly(g, edge, fade(g, 6, 0, 24, 0, light(side, q ? 0.02 : 0.32), side, deep(side, q ? 0.45 : 0.2)), INK, 2); line(g, edge.slice(4).concat([edge[0]]).map(([a, b]) => [a + 2.4, b]), trim, 2); if (!lit && !real) for (const y of [-212, -190, -126]) screw(g, 16, y, 1.8, y); g.restore(); }
  if (real) for (const X of [14, 148]) line(g, [[X + 4, -214], [X + 4, -128]], 'rgba(255,255,255,.4)', 1.1);
}
const cabinetTop = (g, era, marquee) => { box(g, 20, -194, 122, 5, 1, 'rgba(0,0,0,.5)', null); marquee(); };
// The last two have a sign with a lamp of its own behind it, so the dark of the room does not get to it: paintLamps goes on after the light.
const MARQUEE = {
  3: (g, era) => { box(g, 18, -216, 126, 25, 4, fade(g, 0, -216, 0, -191, '#0c1634', '#182a5c'), INK, 1.8); box(g, 21, -213, 120, 19, 3, null, rgba(era.accent, 0.8), 1.2); g.save(); g.shadowColor = era.accent; g.shadowBlur = 12; word(g, 'ARCADE', 81, -202.5, 17, '#dff8ff', plateFont(19)); g.restore(); },
  4: (g, era) => { box(g, 15, -220, 132, 29, 4, '#7e1a14', INK, 2); box(g, 19, -216, 124, 21, 3, fade(g, 0, -216, 0, -195, '#ffe08a', '#fff8dc', '#ffc95a'), INK, 1.3); word(g, 'ARCADE', 82.2, -204.2, 20, '#5a120c', plateFont(22)); word(g, 'ARCADE', 81, -205.4, 20, '#d8322c', plateFont(22)); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 81, -205, 50, '#ffce6a', 0.14); g.restore(); },
};
export const paintLamps = (g, stage) => MARQUEE[stage]?.(g, STAGES[stage]);
const SET = [
  (g, era, s) => { // tied down twice, and the best aerial a coat hanger can be
    const at = (x, y) => [x, y]; wire(g, 52, -195, 44, -214, 26, -224, '#aeb7bb', 1.6); wire(g, 62, -195, 74, -218, 98, -222, '#aeb7bb', 1.6); g.beginPath(); g.arc(23, -226, 4, 0, tau); g.strokeStyle = INK; g.lineWidth = 3.2; g.stroke(); g.strokeStyle = '#aeb7bb'; g.lineWidth = 1.5; g.stroke(); poly(g, [[96, -229], [112, -226], [108, -215], [95, -217]], fade(g, 95, 0, 112, 0, '#f2f6f7', '#aab4b9'), INK, 1.2); line(g, [[100, -226], [104, -217]], 'rgba(0,0,0,.3)', 1); box(g, 47, -199, 20, 6, 2, '#2b211b', INK, 1.3);
    telly(g, s); rope(g, [at(6, -112), at(5.4, -150), at(6.4, -197)], 4.4); rope(g, [at(124, -112), at(125, -160), at(123.4, -197)], 4.4); rope(g, [[6.4, -196], [40, -198.5], [90, -198.5], [123.4, -196]], 4.4); for (const [x, y] of [[6, -114], [124, -114]]) { disc(g, x, y, 4.6, '#c49a5c', INK, 1.4); line(g, [[x, y], [x - 5, y + 8]], INK, 4); line(g, [[x, y], [x - 5, y + 8]], '#c49a5c', 2.2); } wire(g, 128, -130, 136, -138, 134, -124, '#4a3a2e', 2.2); },
  (g, era, s) => { wire(g, 58, -195, 50, -210, 30, -232, '#c7ced2', 1.6); wire(g, 66, -195, 76, -212, 96, -231, '#c7ced2', 1.6); for (const [x, y] of [[30, -232], [96, -231]]) disc(g, x, y, 2.2, '#e8eef0', INK, 1); box(g, 50, -201, 24, 7, 3, '#2b211b', INK, 1.3); telly(g, s);
    for (let i = 0; i < 17; i++) { const x = 3 + i * 7.6, y = -197.5 - 1.2 * Math.sin(i * PI / 16); oval(g, x, y, i % 2 ? 4.6 : 2.6, 2.6, null, INK, 3); oval(g, x, y, i % 2 ? 4.6 : 2.6, 2.6, null, '#b9c0c4', 1.5); } for (const x of [3, 126]) box(g, x - 4, -198, 9, 15, 1.5, fade(g, x - 4, 0, x + 5, 0, '#9a957f', '#4c4a3f'), INK, 1.5), rivet(g, x + 0.5, -190, 1.7, '#c9c3aa'); wire(g, 128, -130, 137, -140, 135, -124, '#a8452f', 2.2); },
  (g, era, s) => { telly(g, { x: s.x, y: s.y }); }, // it only just fits
  (g, era, s) => bezel(g, s, '#0c1330', era.accent),
  (g, era, s) => bezel(g, s, '#22282c', '#ffce78'),
];
// The same tube with the walnut gone: a dark frame round it, and its two old knobs kept below.
function bezel(g, { x, y }, col, lamp) {
  poly(g, [[22, -194], [140, -194], [140, -114], [22, -114]], fade(g, 0, -194, 0, -114, deep(col, 0.3), light(col, 0.1)), INK, 1.6); poly(g, [[22, -194], [x - 5, y - 5], [x - 5, y + 61], [22, -114]], 'rgba(255,255,255,.06)'); poly(g, [[140, -194], [x + 99, y - 5], [x + 99, y + 61], [140, -114]], 'rgba(0,0,0,.3)'); box(g, x - 5, y - 5, 104, 66, 11, '#070809', rgba(lamp, 0.5), 1.1); tube(g, x, y);
  for (const k of [x + 78, x + 90]) { disc(g, k, y + 67, 3.2, fade(g, k - 3, y + 64, k + 3, y + 70, '#f4e7c4', '#a8916a', '#5b4629'), INK, 1); line(g, [[k, y + 67], [k + 1.4, y + 64.8]], INK, 1); }
}
// What stands on the shelf in front of the set: the red ball, the buttons and the toaster.
const TOP = [
  (g, era) => { stick(g, 24, -106, () => { poly(g, [[10, -102], [38, -102], [35, -110.5], [13, -110.5]], fade(g, 10, 0, 38, 0, '#aeb7bb', '#737c80'), INK, 1.4); for (const [x, y] of [[14, -104], [34, -104]]) screw(g, x, y, 1.6, x); });
    cap(g, 76, -105, '#d9a72c'); cap(g, 97, -105, '#3f7fb0'); toaster(g, '#b9b3a2', '#a63c28');
  },
  (g, era) => { stick(g, 24, -106, () => { poly(g, [[8, -102], [40, -102], [37, -111], [11, -111]], fade(g, 8, 0, 40, 0, '#cfc59c', '#877d5b'), INK, 1.4); for (const [x, y] of [[13, -104], [35, -104], [15, -109], [33, -109]]) rivet(g, x, y, 1.1, '#e8dfc0'); });
    for (const [x, col] of [[70, '#d9a72c'], [89, '#c8402f'], [108, '#3f7fb0']]) cap(g, x, -105, col, 6.2); toaster(g, '#c2c0b4', '#a63c28'); for (const x of [131, 173]) { box(g, x - 3, -106, 6, 8, 1, '#6d6a5c', INK, 1.2); rivet(g, x, -101, 1.3, '#b5af98'); }
  },
  (g, era) => { stick(g, 46, -106, () => poly(g, [[32, -102], [60, -102], [57, -111], [35, -111]], '#2b3c4b', INK, 1.3)); for (const [x, col] of [[80, '#f2b81f'], [98, '#e0352f'], [116, '#35a852']]) cap(g, x, -105, col, 6); toaster(g, '#c9d2d8', '#c8392f'); },
  (g, era) => { stick(g, 46, -106, () => oval(g, 46, -106, 15, 5, '#10183a', era.accent, 1)); for (const [x, col] of [[80, '#56e2ff'], [98, '#ff7a3c'], [116, '#a6ff9a']]) { cap(g, x, -105, col, 6); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, -106, 13, col, 0.35); g.restore(); } toaster(g, '#9fb0dc', '#ff7a3c'); },
  (g, era) => { stick(g, 46, -106, () => oval(g, 46, -106, 14, 4.8, fade(g, 32, 0, 60, 0, '#f2f6f7', '#9aa6ad'), INK, 1.2)); TEAM.slice(0, 4).forEach((col, i) => cap(g, 75 + i * 15.5, -105, col, 5.6)); toaster(g, '#dfe5e8', '#d8322c'); },
];
const leaning = (g, { x, y, a }, paint) => { g.save(); g.translate(x + 47, y + 72); g.rotate(a); g.translate(-x - 47, -y - 72); paint(); g.restore(); };
// What the glass does when the set leans: js/room.js and the show lay the picture in the same place.
export const onGlass = (g, stage, paint) => { const s = PARTS[stage].screen; leaning(g, s, () => { g.translate(s.x, s.y); paint(g); }); };
// The middle of the glass, from the cabinet's corner, leaning with the set.
export const glassAt = stage => { const { x, y, a } = PARTS[stage].screen, d = 72 - GLASS.h / 2; return [x + 47 + Math.sin(a) * d, y + 72 - Math.cos(a) * d]; };
export const paintFoot = (g, stage) => FOOT[stage](g, STAGES[stage]), paintSet = (g, stage) => { const s = PARTS[stage].screen; leaning(g, s, () => SET[stage](g, STAGES[stage], s)); };
export const paintTop = (g, stage) => TOP[stage](g, STAGES[stage]);
export function paintCabinet(g, stage) { paintFoot(g, stage); paintSet(g, stage); paintTop(g, stage); lever(g, 0); }
// How much of a push each of them feels: the one on the barrel nearly falls over, the real one hardly notices.
export const LOOSE = [1, 0.72, 0.46, 0.34, 0.26];

// What the television shows while nobody plays: tiny previews of the cartridges in the box, no game or save loaded.
export function paintAttract(g, seconds, games) {
  const [bioman, rally, fatal, dispatch] = ['one-cell', 'notebook-rally', 'fatal-error', 'dispatch-55'].map(name => games.some(cart => cart.game === name));
  const start = (bioman ? 10 : 4) + (rally ? 5 : 0);
  const bay = start + (fatal ? 5 : 0);
  const t = seconds % (bay + (dispatch ? 5 : 0)), mint = '#8efbc9', amber = '#ffce78';
  const glitch = fatal && t >= start;
  const cell = bioman && t < 6, lap = rally && t >= (bioman ? 10 : 4);
  g.fillStyle = cell ? '#0b2929' : '#122536'; g.fillRect(0,0,94,56);
  if (dispatch && t >= bay) {
    // A rig crosses the river and the last red pin goes ice blue.
    const u = Math.min(1, (t - bay) / 3.6);
    const dot = (x,y,w,h,c) => { g.fillStyle=c; g.fillRect(Math.round(x),Math.round(y),w,h); };
    dot(0,0,94,56,'#05122d');dot(0,23,94,7,'#146492');
    for (let i=0;i<5;i++) {
      const x=6+i*18;
      dot(x,14,2,30,'#488395');
      for (const y of [17,44]) {
        dot(x-6,y,16,2,'#579bb2');
        for(let j=0;j<3;j++){
          const h=6+(j*7+i*3)%8;
          dot(x-5+j*5,y-h,4,h,'#216085');
          dot(x-4+j*5,y-h+2,2,2,'#fee492');
        }
      }
    }
    dot(0,17,94,1,'#5f8fb4');dot(0,44,94,1,'#5f8fb4');
    const pin=u<1?'#ff412b':'#7dffff';
    dot(60,4,2,14,pin);dot(58,3,6,5,pin);
    const x=Math.min(60,6+u*81),y=44-Math.max(0,u*81-54);
    dot(x-5,y-5,11,6,'#ff4623');dot(x-1,y-7,4,2,'#fffb92');
  } else if (glitch) {
    // The Glitch sprays pixels at the courier. One error catches a salvo.
    const u = t - start, x = 47 + 23*Math.sin(2*u), hero = 46 + 32*Math.cos(2.7*u);
    const dot = (x,y,w,h,c) => { g.fillStyle=c; g.fillRect(Math.round(x),Math.round(y),w,h); };
    dot(0,0,94,56,'#075f67'); dot(0,51,94,5,'#d4cdad');dot(1,52,13,3,'#245994');
    for (const side of [-1,1]) {
      const a=37+side*23+Math.sin(u*2)*6;
      dot(a,28,21,12,'#e3dabe');dot(a+1,29,19,3,'#231d7f');dot(a+3,34,4,4,'#d13739');
    }
    for(let j=0;j<9;j++){
      const v=(u*1.2+j%2*.5)%1, px=x+(j-4)*11*v;
      if(v>.4&&Math.abs(Math.abs(px-47-6*Math.sin(u*2))-23)<12)continue;
      dot(px,17+34*v,2,2,j%2?amber:'#ff5697');
    }
    dot(x-9,3,18,14,'#9d79da');dot(x-8,5,16,9,'#180933');
    for(const side of [-1,1])dot(x-2+side*4,8,4,3,'#ff4972');
    dot(hero-3,42,7,8,'#e84946');dot(hero,44,5,2,mint);
  } else if (lap) {
    box(g,2,1,90,54,2,'#fde9b6',null);
    for(let y=6;y<56;y+=7) line(g,[[2,y],[92,y]],'#7fabc3',.55);
    line(g,[[10,1],[10,55]],'#c87561',.9);
    const at = a => [50+32*Math.cos(a),28+17*Math.sin(a)];
    const d = (t-(bioman ? 10 : 4)) * tau / 5;
    const loop = Array.from({ length:81 },(_,i)=>at(i*tau/80));
    line(g,loop,'#343957',11); line(g,loop,'#fff9d8',8);
    for (let j=0;j<Math.floor(d*80/tau);j++)
      line(g,[loop[j],loop[j+1]],['#dc3331','#283652','#297ac9','#eda919','#ef5889'][Math.floor(j/16)],2.7);
    g.save();g.translate(...at(d));g.rotate(Math.atan2(17*Math.cos(d),-32*Math.sin(d)));
    box(g,-6,-3.5,12,7,2,'#e22b26','#511e1f',1);
    box(g,-2,-3,4,6,1,'#2d4050',null);
    box(g,3,-2,2,4,0,'#fff',null); g.restore();
  } else if (cell) {
    // The cell crosses below the sweep, sneaks up behind the lens and wakes the iris.
    const reach = Math.min(1, t / 3.6), bloom = Math.max(0, Math.min(1,(t-3.7)*1.5));
    const x = 9 + 70 * reach, y = 40 + 8*Math.sin(reach*4) - 10*reach**5;
    const a = -2.82 + Math.sin(t*1.24)*.66;
    const blink = Math.max(.05,Math.min(1,Math.abs(t-3.7)*3.5));
    g.save(); g.translate(52,26);
    if (bloom) {
      for (let i=0;i<9;i++) {
        g.rotate(tau/9);
        g.beginPath(); g.ellipse(0,15,6*bloom,12*bloom,0,0,tau);
        g.fillStyle=i%2?'#51c48b':'#26a584'; g.fill();
      }
    }
    g.save(); g.rotate(t*.45); g.fillStyle=amber; g.globalAlpha=1-bloom;
    for(let i=0;i<12;i++) { g.rotate(tau/12); g.fillRect(-2,14,4,4); }
    g.restore();
    g.globalAlpha=(1-bloom)*blink;
    g.beginPath(); g.moveTo(0,0); g.arc(0,0,74,a-.5,a+.5); g.closePath();
    g.fillStyle='#ffc75955'; g.fill(); g.strokeStyle=amber; g.lineWidth=1; g.stroke();
    g.globalAlpha=1; g.scale(1,blink);
    disc(g,0,0,15,'#334842',bloom?mint:amber,2);
    disc(g,0,0,12,bloom?mint:amber);
    disc(g,5*Math.cos(a),5*Math.sin(a),8,'#07151c');
    disc(g,-3,-5,2.4,'#fff'); g.restore();
    glow(g,x,y,13,mint,.8); disc(g,x,y,5,'#3bbc99',mint,1.6); disc(g,x-1,y-1,2,'#fff');
  } else {
    const route=[[6,28],[29,28],[29,12],[47,12],[47,44],[65,44],[65,28],[88,28]];
    for (let x=11;x<94;x+=18) for (let y=12;y<=44;y+=16) {
      box(g,x-8,y-7,16,14,2,'#274056',null);
      line(g,[[x-6,y],[x,y],[x,y-5]],'#b88354',3);
    }
    line(g,route,'#101b23',8); line(g,route,'#53c4d8',4);
    for(const x of [6,88]) disc(g,x,28,4,amber);
    let d = Math.min(146,(t%4)*42);
    for(let i=1;i<route.length;i++) {
      const [x,y]=route[i-1], [u,v]=route[i], len=Math.hypot(u-x,v-y);
      const k=Math.min(1,d/len), px=x+(u-x)*k, py=y+(v-y)*k;
      line(g,[[x,y],[px,py]],'#d7ffff',2);
      if(d<=len) { glow(g,px,py,13,'#61edff',1); disc(g,px,py,3,'white'); break; }
      d-=len;
    }
  }
  g.font='10px "Share Tech Mono",monospace'; g.fillStyle=lap&&!glitch?'#172a46':'#fff4c5'; g.fillText(glitch?'04':lap?'03':cell?'02':'01',5,12);
  poly(g,[[0,0],[41,0],[7,56],[0,56]],'#fffae410');
  for(let y=1;y<56;y+=2) { g.fillStyle='#00000028'; g.fillRect(0,y,94,.65); }
}

// ---------- the cartridges ----------
// Whatever case there was, and a paper label in somebody's best handwriting. pitch tips the top away, and then the open end
// with its contacts is seen from below.
const LABEL = { x: -25, y: -25, w: 50, h: 53 };
const ICON = {
  'short-circuit': g => poly(g, [[3, -12], [-8, 2], [-1, 2], [-4, 12], [8, -3], [1, -3]], '#f2b81f', INK, 1.5),
  'one-cell': g => { disc(g, 0, 0, 10.5, '#8fe0b4', INK, 1.5); disc(g, 1.5, 1, 5, '#14614f', INK, 1.1); disc(g, 3, -0.6, 1.5, '#fff'); for (const [x, y] of [[-6, -4], [-5.4, 4.6], [5.6, 6]]) disc(g, x, y, 1.3, '#2f9a78'); },
  'notebook-rally': g => { g.save(); g.rotate(-0.1); line(g, [[-10, -11], [-10, 12]], INK, 2.4); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { g.fillStyle = (i + j) % 2 ? '#fffaf0' : '#1d1a18'; g.fillRect(-9 + i * 5, -10.5 + j * 4.6, 5, 4.6); } g.strokeStyle = INK; g.lineWidth = 1.2; g.strokeRect(-9, -10.5, 20, 13.8); g.restore(); },
  'fatal-error': g => { box(g, -12, -10, 24, 20, 1.5, '#cfd3dc', INK, 1.5); g.fillStyle = '#3b2fae'; g.fillRect(-10.6, -8.6, 21.2, 4.6); g.fillStyle = '#ff5697'; g.fillRect(7, -7.6, 2.6, 2.6); disc(g, -5, 3, 4.4, '#d8322c', INK, 1); line(g, [[-6.8, 1.2], [-3.2, 4.8]], '#fff', 1.4); line(g, [[-3.2, 1.2], [-6.8, 4.8]], '#fff', 1.4); for (const y of [1, 4.4]) line(g, [[2, y], [9, y]], '#5b6270', 1.5); },
  'dispatch-55': g => { box(g, -9, 5, 18, 6, 1, '#39434d', INK, 1.4); g.beginPath(); g.moveTo(-7, 5); g.lineTo(-7, -2); g.arc(0, -2, 7, PI, 0); g.lineTo(7, 5); g.closePath(); g.fillStyle = fade(g, -7, 0, 7, 0, '#ff9a84', '#d8322c', '#86180f'); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke(); for (const q of [-1, 0, 1]) line(g, [[q * 10, -9 - (q ? 0 : 3)], [q * 13, -12 - (q ? 0 : 4)]], '#f2b81f', 2); },
};
const CASES = { 'short-circuit': ['#b7a67c', '#c8392f'], 'one-cell': ['#4d8b74', '#1c6a58'], 'notebook-rally': ['#a8402c', '#25467c'], 'fatal-error': ['#7f8a99', '#4a3aa8'], 'dispatch-55': ['#cf7a2e', '#1f4f7e'] };
export function paintCart(g, { game, title, label }, pitch = 0) {
  const [c, ink] = CASES[game] ?? CASES['short-circuit'], flat = Math.cos(pitch), open = 20 * Math.sin(pitch), [number, season] = label.split(/\s+/);
  g.save();
  if (open > 0.4) { const y = 36 * flat - 1; box(g, -30, y, 60, open + 1, [0, 0, 4, 4], fade(g, 0, y, 0, y + open, deep(c, 0.25), deep(c, 0.5)), INK, 2); box(g, -24, y + open * 0.2, 48, open * 0.6, 1.5, '#1b100a', null); box(g, -22, y + open * 0.4, 44, open * 0.3, 0.5, '#2c6a4a', null); for (let i = 0; i < 11; i++) { g.fillStyle = i % 3 ? '#e9b94a' : '#ffe09a'; g.fillRect(-20.5 + i * 3.8, y + open * 0.4, 2.3, open * 0.3); } }
  g.scale(1, flat); g.beginPath(); g.moveTo(-30, 36); g.lineTo(-30, -27); g.lineTo(-26, -36); g.lineTo(26, -36); g.lineTo(30, -27); g.lineTo(30, 36); g.closePath(); g.fillStyle = fade(g, -30, 0, 30, 0, light(c, 0.34), c, deep(c, 0.12), deep(c, 0.36)); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); line(g, [[-27.6, 34], [-27.6, -26]], 'rgba(255,250,230,.4)', 1.2);
  for (let i = 0; i < 9; i++) line(g, [[-20 + i * 5, -33.6], [-20 + i * 5, -28.6]], 'rgba(16,8,4,.5)', 1.8); line(g, [[-22, 32], [22, 32]], 'rgba(16,8,4,.4)', 1.4); worn(g, -28, -34, 52, 66, 12, number * 7);
  // the label: paper, a little crooked, under a strip of tape
  g.rotate(0.022 * (number % 2 ? 1 : -1)); const { x, y, w, h } = LABEL; g.fillStyle = 'rgba(14,6,2,.4)'; g.fillRect(x + 1, y + 1.6, w, h); box(g, x, y, w, h, 1, fade(g, x, y, x + w, y + h, '#fff4d2', '#ecdcb0'), 'rgba(50,26,10,.75)', 1); g.fillStyle = ink; g.fillRect(x + 1, y + 1, w - 2, 10.4); g.font = flatFont(9.4); g.textBaseline = 'middle'; g.fillStyle = '#fff6da'; g.textAlign = 'center'; g.fillText(number + '  ' + season, 0, y + 6.6, w - 5);
  title.split(' ').forEach((t, i) => { g.font = plateFont(14); g.fillStyle = '#2a1710'; g.fillText(t.toUpperCase(), 0, y + 18.6 + i * 11, w - 5); }); g.save(); g.translate(0, y + 43); g.scale(0.72, 0.72); ICON[game]?.(g); g.restore(); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.restore();
}

// ---------- the shoebox ----------
// Its front wall ends at y = 0. Three cartridges stand side by side in it, 18 of each below the edge; with more there is a
// second row behind, raised so that their titles can be read over the first. Six fit.
export const SHOE = { w: 214, h: 62, row: 3, step: 66, stand: -18, raise: 48 };
// Where cartridge i of n stands: its middle, and whether it is in the row at the back. The oldest are at the back.
export const shoeAt = (i, n) => { const back = Math.max(0, n - SHOE.row), far = i < back, k = far ? back : n - back; return { x: ((far ? i : i - back) - (k - 1) / 2) * SHOE.step, y: SHOE.stand - (far ? SHOE.raise : 0), far }; };
export const shoeTall = n => SHOE.h + 56 + (n > SHOE.row ? SHOE.raise : 0); // from its foot to the top of what stands in it
export function shoeBack(g, n = 1) { const a = SHOE.w / 2, up = n > SHOE.row ? -66 : -32, slope = -up * 0.3; poly(g, [[-a, 0], [a, 0], [a - slope, up], [slope - a, up]], fade(g, 0, up, 0, 0, '#5a3a20', '#2a170b'), INK, 2.4); line(g, [[slope + 1 - a, up], [a - slope - 1, up]], '#d9b27a', 3); if (n <= SHOE.row) for (const q of [-33, 33]) line(g, [[q * 1.02, -30], [q, 0]], 'rgba(214,170,110,.4)', 2); }
// The strip of cardboard between the two rows.
export const shoeMiddle = g => { const a = SHOE.w / 2 - 7; poly(g, [[-a, 0], [a, 0], [a - 4, -38], [4 - a, -38]], fade(g, 0, -38, 0, 0, '#a9783f', '#5a3a1c'), INK, 2); line(g, [[6 - a, -37], [a - 6, -37]], 'rgba(255,232,190,.5)', 1.4); };
export function shoeFront(g) {
  const { w, h } = SHOE, a = w / 2; g.fillStyle = 'rgba(8,3,1,.5)'; g.beginPath(); g.ellipse(3, h, a + 8, 9, 0, 0, tau); g.fill();
  poly(g, [[-a, 0], [a, 0], [a - 3, h], [3 - a, h]], fade(g, 0, 0, 0, h, '#d8ae74', '#c1925a', '#8f6435'), INK, 2.6); g.save(); g.beginPath(); g.rect(-a + 3, 1, w - 6, h - 2); g.clip(); for (let i = 0; i < 30; i++) line(g, [[-a + i * 7.4, 0], [-a + i * 7.4 + 1, h]], 'rgba(90,50,14,.1)', 2); poly(g, [[a - 30, h], [a, h - 22], [a, h]], 'rgba(60,28,8,.25)'); g.restore(); line(g, [[2 - a, 2.6], [a - 2, 2.6]], 'rgba(255,240,206,.6)', 1.8);
  // it had shoes in it once
  box(g, -a + 12, 16, 62, 34, 1.5, '#f3e8cc', 'rgba(50,26,10,.7)', 1.2); g.font = flatFont(13); g.fillStyle = '#3b2a1e'; g.textAlign = 'center'; g.fillText('ZAPATOS', -a + 43, 30); g.font = flatFont(14); g.fillText('N° 43', -a + 43, 45); line(g, [[-a + 15, 28], [-a + 71, 24]], '#b3261c', 2.6); line(g, [[-a + 14, 41], [-a + 70, 45]], '#b3261c', 2.2);
  g.save(); g.translate(38, 37); g.rotate(-0.045); g.font = '34px Kalam, cursive'; g.fillStyle = '#3a1a0c'; g.fillText('GAMES', 0, 6); line(g, [[-50, 12], [52, 9]], '#3a1a0c', 2.4); g.restore(); g.textAlign = 'left';
}

// ---------- the hand ----------
// Somebody's right hand, reaching in from below. It holds a cartridge like a hand does: the palm behind its right side, four
// fingers round the back with their tips over the far edge, the thumb flat on the front. Pushing is another pose: two fingers
// laid flat along the top, the rest folded. Each pose is drawn in two halves, behind the cartridge and in front of it.
//   open: 1 reaching or letting go, 0 holding on. press: the pushing pose. floor: how far down its fingers can be seen, when
//   the cartridge still stands in something. to: where the arm leaves the picture. Everything in the cartridge's units.
const skin = g => fade(g, -30, -46, 84, 62, '#f6c49a', '#dd9d70', '#a8683f'), CREASE = 'rgba(96,44,20,.55)';
// A soft line through some points; closed fills round.
function curve(g, pts, on = false) {
  if (!on) g.beginPath(); const at = i => pts[clamp(i, 0, pts.length - 1)]; g[on ? 'lineTo' : 'moveTo'](...pts[0]);
  for (let i = 0; i < pts.length - 1; i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); }
}
const inked = (g, w = 2.2) => { g.strokeStyle = INK; g.lineWidth = w; g.stroke(); }, crease = (g, pts, w = 1.2) => { curve(g, pts); g.strokeStyle = CREASE; g.lineWidth = w; g.stroke(); };
function finger(g, [ax, ay], [bx, by], [cx, cy], r0, r1) { // thick at the root, round at the tip
  const n = 12, L = [], R = [], dir = (u, v) => [2 * v * (bx - ax) + 2 * u * (cx - bx), 2 * v * (by - ay) + 2 * u * (cy - by)]; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u, x = v * v * ax + 2 * u * v * bx + u * u * cx, y = v * v * ay + 2 * u * v * by + u * u * cy, [dx, dy] = dir(u, v), l = Math.hypot(dx, dy) || 1, r = lerp(r0, r1, u) * (1 + 0.05 * Math.sin(u * 9)); L.push([x - dy / l * r, y + dx / l * r]); R.unshift([x + dy / l * r, y - dx / l * r]); }
  const a = Math.atan2(cy - by, cx - bx); g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.arc(cx, cy, r1, a + PI / 2, a - PI / 2, true); R.forEach(([x, y]) => g.lineTo(x, y)); g.fillStyle = skin(g); g.fill(); inked(g); return a;
}
const nail = (g, x, y, a, r) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, r, r * 0.72, 0, 0, tau); g.fillStyle = fade(g, -r, -r, r, r, '#ffe6d2', '#f0b996'); g.fill(); g.strokeStyle = CREASE; g.lineWidth = 1; g.stroke(); g.beginPath(); g.ellipse(-r * 0.2, 0, r * 0.3, r * 0.34, 0, 0, tau); g.fillStyle = 'rgba(255,255,255,.5)'; g.fill(); g.restore(); };
// The arm from the wrist to the edge of the picture, in one line with the hand: at(d along it, q across it).
function armTo([X, Y], wx, wy) { const l = Math.hypot(X - wx, Y - wy), ux = (X - wx) / l, uy = (Y - wy) / l; return { l, at: (d, q) => [wx + ux * d - uy * q, wy + uy * d + ux * q], wide: d => 15.5 + 5 * clamp(d / 46, 0, 1) + Math.max(0, d - 46) * 0.05 }; }
function sleeveOn(g, { l, at, wide }, sleeve) {
  const from = 42, end = l + 30; g.beginPath(); g.moveTo(...at(from, -wide(from) - 6)); g.lineTo(...at(end, -wide(end) - 9)); g.lineTo(...at(end, wide(end) + 9)); g.lineTo(...at(from, wide(from) + 6)); g.closePath(); g.fillStyle = fade(g, ...at(80, 32), ...at(80, -32), light(sleeve, 0.28), sleeve, deep(sleeve, 0.42)); g.fill(); inked(g);
  for (let i = 0; i < 7; i++) { const d = 72 + i * 30; if (d > l) break; const q = i % 2 ? 1 : -1; curve(g, [at(d, q * (wide(d) + 6)), at(d + 9, q * wide(d) * 0.4), at(d + 7, -q * 4)]); g.strokeStyle = 'rgba(40,14,2,.34)'; g.lineWidth = 2; g.stroke(); }
  // rolled up twice
  for (const [d, more] of [[46, 7], [35, 8.5]]) { g.beginPath(); g.moveTo(...at(d, -wide(d) - more)); g.quadraticCurveTo(...at(d - 5, 0), ...at(d, wide(d) + more)); g.lineTo(...at(d + 13, wide(d + 13) + more)); g.quadraticCurveTo(...at(d + 8, 0), ...at(d + 13, -wide(d + 13) - more)); g.closePath(); g.fillStyle = fade(g, ...at(d, 30), ...at(d, -30), light(sleeve, 0.4), light(sleeve, 0.08), deep(sleeve, 0.34)); g.fill(); inked(g); }
}
const grease = (g, x, y) => { g.fillStyle = 'rgba(52,30,20,.38)'; for (const [a, b, r] of [[0, 0, 4.6], [6.5, 4.5, 3], [-5.5, -4, 2.2]]) { g.beginPath(); g.ellipse(x + a, y + b, r, r * 0.62, 0.6, 0, tau); g.fill(); } };
const TIPS = [[-20, 6.9], [-6.5, 7.2], [7, 7], [19.5, 6]]; // where each finger comes round the far edge, and how thick it is
const tipAt = (i, open) => [-32.5 - open * [9, 13, 10, 2][i], TIPS[i][0] + open * [-13, -7, -2, 3][i]];
const above = (g, floor, paint) => { g.save(); g.beginPath(); g.rect(-300, -300, 600, 300 + floor); g.clip(); paint(); g.restore(); };
export function handBack(g, { open = 0, press = false, floor = 300, to = [190, 230], sleeve = '#c9772f' }) {
  const arm = press ? armTo(to, 90, 6) : armTo(to, 84, 38), { at, wide } = arm, cuff = () => sleeveOn(g, arm, sleeve);
  const body = pts => { curve(g, pts); g.fillStyle = skin(g); g.fill(); inked(g); }; // its left side stays open, where the fingers come out of it
  if (press) {
    finger(g, [56, -40], [20, -51], [-22, -47.5], 9.4, 6.6); // the far one of the two
    body([[34, -50], [48, -56], [64, -48], [78, -32], at(2, -wide(2) + 1), at(18, -wide(18)), at(38, -wide(38)), at(38, wide(38)), at(18, wide(18)), at(2, wide(2)), [70, 10], [52, -4], [42, -28]]); cuff();
    return;
  }
  above(g, floor, () => { for (let i = 3; i >= 0; i--) { const [x, y] = tipAt(i, open); finger(g, [44, -18 + i * 12], [8, -22 + i * 13.4 - open * 6], [x, y], 8.4, TIPS[i][1]); if (open > 0.2) crease(g, [[x + 15, y - 5], [x + 16.4, y], [x + 15, y + 5]]); } });
  body([[20, -29], [36, -33], [52, -31], [66, -19], [79, -1], at(2, -wide(2)), at(18, -wide(18)), at(38, -wide(38)), at(38, wide(38)), at(18, wide(18)), at(2, wide(2)), [62, 42], [46, 29], [20, 22]]);
  crease(g, [[60, -25], [55, -17], [46, -12]]); crease(g, [at(4, -wide(4) + 2), at(7, -5)], 1); cuff();
}
export function handFront(g, { open = 0, press = false, floor = 300, to = [190, 230] }) {
  if (press) { // the near finger flat on the top edge, the other two folded, the thumb along them
    for (const [x, y, r] of [[43, -8, 8.2], [41, -22, 8.8]]) { curve(g, [[x + 16, y - r], [x, y - r], [x - r, y], [x, y + r], [x + 16, y + r]]); g.fillStyle = skin(g); g.fill(); inked(g); }
    const a = finger(g, [53, -40.6], [24, -44.4], [-14, -43.2], 9.2, 7); nail(g, -15.6, -44.6, a + PI, 4.4); crease(g, [[10, -50], [8.6, -45], [10, -39]]); crease(g, [[12.6, -50], [11.4, -45], [12.6, -39]], 0.9);
    g.save(); curve(g, [[47, -51.6], [57, -50], [70, -37], [84, -12], [74, 6], [58, -8], [47, -34]]); g.closePath(); g.fillStyle = skin(g); g.fill(); g.restore(); // the back of the hand runs into it
    curve(g, [[72, 13], [60, 7], [50, 1], [42, -8], [35, -17], [38, -25], [47, -22], [58, -12], [68, -6]]); g.fillStyle = skin(g); g.fill(); inked(g); nail(g, 40.5, -18, 0.9, 4.2); crease(g, [[66, -28], [60, -20], [56, -18]]); grease(g, 72, -16); return;
  }
  // the tips round the far edge
  if (open < 0.34) above(g, floor, () => TIPS.forEach(([, r], i) => { const [x, y] = tipAt(i, open); curve(g, [[x - 3, y - r + 0.3], [x + 2.5, y - r + 0.6], [x + 6.6, y - 2.6], [x + 6.6, y + 2.6], [x + 2.5, y + r - 0.6], [x - 3, y + r - 0.3]]); g.fillStyle = skin(g); g.fill(); inked(g, 2); g.fillStyle = 'rgba(255,236,214,.4)'; g.beginPath(); g.ellipse(x + 1, y - r * 0.4, 2.6, 1.5, 0, 0, tau); g.fill(); }));
  // the thumb: one shape with the ball of the hand, so only its free side has a line
  const m = (x, y, X, Y) => [lerp(x, X, open), lerp(y, Y, open)], arm = armTo(to, 84, 38), low = [arm.at(9, arm.wide(9)), arm.at(1, arm.wide(1) + 0.6), m(58, 43, 60, 47), m(50, 38, 52, 46), m(34, 29, 38, 46), m(18, 21, 24, 46)], tip = [m(5, 15, 11, 42), m(-1, 7, 7, 34), m(4, -1.5, 13, 28)], high = [m(16, -2, 26, 26), m(30, 2, 37, 22), m(40, -3, 43, 10), [46, -13]];
  if (open < 0.5) { g.save(); g.translate(1.5, 4); curve(g, [...low, ...tip, ...high]); g.beginPath(); g.ellipse(14, 11, 20, 11, 0.32, 0, tau); g.fillStyle = `rgba(30,12,4,${0.26 * (1 - open * 2)})`; g.fill(); g.restore(); }
  curve(g, [...low, ...tip, ...high, [60, -12], [76, 8], [80, 30]]); g.closePath(); g.fillStyle = skin(g); g.fill(); curve(g, [...low, ...tip, ...high]); inked(g);
  const [nx, ny] = m(7.5, 6.2, 14.5, 34.6); nail(g, nx, ny, lerp(0.34, 0.1, open), 6.2); for (const d of [0, 3.4]) crease(g, [m(23 + d, 3.5, 30 + d, 29), m(21.6 + d, 10, 29 + d, 35), m(23 + d, 17.5, 31 + d, 41)], 1.1);
  crease(g, [[49, 5], [57, 14], [60, 27]], 1.3); grease(g, 66, -4);
  // a plaster, for the thumb that found the saw
  const [px, py] = m(36.5, 14.6, 42, 33); g.save(); g.translate(px, py); g.rotate(lerp(0.5, 0.2, open)); box(g, -5, -13.4, 10, 27, 3, fade(g, 0, -13, 0, 13, '#ffe6b8', '#e3bd84'), 'rgba(80,40,16,.75)', 1.1); box(g, -3, -4, 6, 8, 1, 'rgba(255,248,226,.7)', null); g.restore();
}
// The box as it waits on the floor beside the cabinet, in the cabinet's units.
export function paintShoes(g, games) {
  const { x, y, s } = ARCADE.shoes; g.save(); g.translate(x, y); g.scale(s, s); g.translate(0, -SHOE.h); const n = games.length, row = far => games.forEach((entry, i) => { const p = shoeAt(i, n); if (p.far !== far) return; g.save(); g.translate(p.x, p.y); paintCart(g, entry); g.restore(); });
  shoeBack(g, n); row(true); if (n > SHOE.row) shoeMiddle(g); row(false); shoeFront(g); g.restore();
}
