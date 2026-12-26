// The crew room, painted (docs/DESIGN.md, "Crew room"): the hut under the workbench from outside, and the one long wall inside
// it with everything the crew has dragged in. The room is rebuilt with the base, in the finish of its stage, but the sofa is the
// same one all the way: it only gets another patch. Everything is drawn once into bitmaps by js/room.js. In here the floor is
// at y = 0, up is negative, and one unit is a pixel on a phone.
import { clamp, lerp, tau, noise, rgba, light, deep, fade, line, poly, disc, glow } from './base/engine.js';
import { panel, planks, rivet, pipe, hazard, plateFont, flatFont, stone } from './base/props.js';
import { STAGES } from './base/looks.js';
import { TEAM, spanner } from './clock-art.js';
import { pail, gourd } from './clock-show.js';

const INK = '#17100b', WARM = '#ffcf87';
const box = (g, x, y, w, h, r, fill, edge = INK, thick = 2.2) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (edge) { g.strokeStyle = edge; g.lineWidth = thick; g.stroke(); } };
const shade = (g, x, y, w, h = 13, a = 0.5) => { g.save(); g.translate(x + w / 2, y); g.scale(1, h / (w * 0.56)); const s = g.createRadialGradient(0, 0, w * 0.2, 0, 0, w * 0.56); s.addColorStop(0, `rgba(8,4,2,${a})`); s.addColorStop(1, 'rgba(8,4,2,0)'); g.fillStyle = s; g.fillRect(-w, -w, 2 * w, 2 * w); g.restore(); };
// The room keeps its lamps from the cave: whatever the walls are made of, the light in here is warm.
export const LOOK = STAGES.map((era, i) => ({ ...era, wood: ['#8a5e34', '#7d6a48', '#6b7f90', '#53639c', '#cfd8dd'][i], top: ['#b98550', '#a39468', '#a9bccb', '#8ea2dc', '#ffffff'][i], cloth: ['#7c4a34', '#6d5a3c', '#d79a2c', '#3e57a8', '#c8402f'][i], floorA: ['#5d4129', '#5a5145', '#4c5f70', '#36457a', '#8c989f'][i] }));

// ---------- the wall itself ----------
// One stretch of it, x0 to x1, high from the floor up to -high, low the floor in front of it.
// lights: the colours of the bulbs on the cable, on a holiday.
export function paintWall(g, stage, x0, x1, high, low, lights) {
  const era = LOOK[stage], step = 118;
  if (stage === 0) {
    stone(g, x0, -high, x1 - x0, high, 76, '#75676a', '#1d1512', 3);
    for (let i = Math.floor(x0 / 330); i * 330 < x1; i++) { const x = i * 330 + 318; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 6, -high, 24, high); g.save(); g.beginPath(); g.rect(x - 12, -high, 26, high); g.clip(); planks(g, x - 12, -high, 26, high, 1, '#7a5230', i * 5); g.restore(); line(g, [[x - 12, -high], [x - 12, 0]], INK, 2); line(g, [[x + 14, -high], [x + 14, 0]], INK, 2); }
  } else {
    for (let i = Math.floor(x0 / step); i * step < x1; i++) for (let j = 0; j * step < high; j++) panel(g, era, i * step, -(j + 1) * step, step, step, i * 7 + j * 13, stage === 4 ? -0.12 : 0.04);
    // halfway up: a rail, a strip of light, whatever the builders were proud of that year
    const y = -128; if (stage === 1) { g.fillStyle = fade(g, 0, y, 0, 0, '#5b3a2a', '#3c251b'); g.fillRect(x0, y, x1 - x0, 128); hazard(g, x0, y - 9, x1 - x0, 9, era.floorLine); for (let i = Math.floor(x0 / 60); i * 60 < x1; i++) rivet(g, i * 60, y + 14, 3, '#7a5a40'); }
    if (stage === 2) { g.fillStyle = fade(g, 0, y, 0, 0, '#c9d6de', '#7f929f'); g.fillRect(x0, y, x1 - x0, 128); g.fillStyle = era.floorLine; g.fillRect(x0, y - 7, x1 - x0, 7); for (let i = Math.floor(x0 / 90); i * 90 < x1; i++) line(g, [[i * 90, y], [i * 90, 0]], 'rgba(20,32,44,.45)', 1.6); }
    if (stage === 3) { g.fillStyle = 'rgba(10,18,48,.72)'; g.fillRect(x0, y, x1 - x0, 128); g.fillStyle = era.accent; g.fillRect(x0, y - 3, x1 - x0, 3); g.fillStyle = fade(g, 0, y - 60, 0, y, rgba(era.accent, 0), rgba(era.accent, 0.28)); g.fillRect(x0, y - 60, x1 - x0, 60); }
    if (stage === 4) { g.fillStyle = fade(g, 0, y, 0, 0, '#b3bdc4', '#737f87'); g.fillRect(x0, y, x1 - x0, 128); g.fillStyle = era.trim; g.fillRect(x0, y - 9, x1 - x0, 5); }
  }
  // a pipe and some cable nobody dares to cut
  pipe(g, [[x0, -high + 62], [x1, -high + 62]], 7, ['#6b4a2c', '#a8452f', '#d9b53a', '#5f74b8', '#c3ccd2'][stage]); for (let i = Math.floor(x0 / 150); i * 150 < x1; i++) { g.beginPath(); g.moveTo(i * 150, -high + 84); g.quadraticCurveTo(i * 150 + 75, -high + 104 + 12 * noise(i), i * 150 + 150, -high + 84); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); disc(g, i * 150, -high + 82, 4.5, '#8c8478'); const drop = 20 + 12 * noise(i); if (lights) for (let q = 1; q < 6; q++) { const u = q / 6, X = (i + u) * 150, Y = -high + 84 + 2 * u * (1 - u) * drop + 9, c = lights[(i * 5 + q + 50) % lights.length]; g.fillStyle = INK; g.fillRect(X - 2.5, Y - 9, 5, 6); g.beginPath(); g.ellipse(X, Y + 2, 5, 7.5, 0, 0, tau); g.fillStyle = light(c, 0.25); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.4; g.stroke(); disc(g, X - 1.6, Y - 0.5, 1.6, '#fff'); } }
  // skirting and the floor: boards or plates lying across, wider the nearer they are
  g.fillStyle = fade(g, 0, -13, 0, 0, deep(era.wood, 0.1), deep(era.wood, 0.55)); g.fillRect(x0, -13, x1 - x0, 13); line(g, [[x0, -13], [x1, -13]], 'rgba(255,240,210,.25)', 1.5);
  for (let y = 0, h = 9, j = 0; y < low; y += h, h *= 1.42, j++) { const long = 90 + h * 7; for (let i = Math.floor(x0 / long) - 1; i * long < x1; i++) { const x = i * long + (j % 2) * long * 0.5, k = noise(i * 5 + j * 11) * 0.22 - 0.11, col = k > 0 ? light(era.floorA, k) : deep(era.floorA, -k); g.fillStyle = fade(g, 0, y, 0, y + h, light(col, 0.08), deep(col, 0.16)); g.fillRect(x, y, long + 1, h + 1); line(g, [[x, y], [x, y + h]], 'rgba(0,0,0,.5)', 1 + h * 0.03); if (!stage) for (let q = 1; q < 3; q++) line(g, [[x + 6, y + h * q / 3], [x + long * noise(i + q + j), y + h * (q / 3 + 0.05)]], 'rgba(20,8,0,.25)', 1.2); } line(g, [[x0, y], [x1, y]], 'rgba(0,0,0,.55)', 1 + h * 0.03); line(g, [[x0, y + 1.5 + h * 0.03], [x1, y + 1.5 + h * 0.03]], 'rgba(255,240,215,.1)', 1); }
  g.fillStyle = fade(g, 0, 0, 0, 46, 'rgba(0,0,0,.55)', 'rgba(0,0,0,0)'); g.fillRect(x0, 0, x1 - x0, 46);
}
// The dark that is left between the lamps, and the pool of light under each: at are the lamps' places.
export function paintLight(g, stage, x0, x1, high, low, at, lights) {
  const cold = [0.62, 0.55, 0.5, 0.52, 0.34][stage]; g.fillStyle = fade(g, 0, -high, 0, low, `rgba(10,5,2,${cold + 0.2})`, `rgba(10,5,2,${cold * 0.62})`, `rgba(10,5,2,${cold * 0.45})`, `rgba(10,5,2,${cold * 0.9})`); g.fillRect(x0, -high, x1 - x0, high + low);
  g.save(); g.globalCompositeOperation = 'lighter'; for (const x of at) { const y = -high + 132, r = high * (stage === 2 || stage === 3 ? 0.58 : 0.72), s = g.createRadialGradient(x, y, 8, x, y + r * 0.3, r); s.addColorStop(0, 'rgba(255,206,130,.5)'); s.addColorStop(0.4, `rgba(255,170,84,${stage === 2 || stage === 3 ? 0.15 : 0.24})`); s.addColorStop(1, 'rgba(255,140,50,0)'); g.fillStyle = s; g.fillRect(x - r, -high, 2 * r, high + low); g.save(); g.translate(x, low * 0.42); g.scale(1, 0.24); glow(g, 0, 0, r * 0.8, '#ff9a48', 0.2); g.restore(); } if (lights) for (let i = Math.floor(x0 / 150); i * 150 < x1; i++) for (let q = 1; q < 6; q++) { const u = q / 6; glow(g, (i + u) * 150, -high + 95 + 2 * u * (1 - u) * (20 + 12 * noise(i)), 26, lights[(i * 5 + q + 50) % lights.length], 0.75); } g.restore();
}
// The lamp, hanging from (0, 0): an old enamel shade with a dent.
export function paintLamp(g) {
  line(g, [[0, 0], [0, 84]], INK, 3); poly(g, [[-12, 84], [12, 84], [46, 116], [-46, 116]], fade(g, -46, 0, 46, 0, '#4f7a58', '#2f5a3c', '#1a3524'), INK, 2.4); poly(g, [[14, 98], [26, 96], [30, 108], [20, 110]], 'rgba(0,0,0,.25)'); line(g, [[-26, 112], [-9, 88]], 'rgba(255,255,255,.35)', 3); g.beginPath(); g.ellipse(0, 116, 46, 7, 0, 0, tau); g.fillStyle = '#ffe9b8'; g.fill(); g.strokeStyle = INK; g.stroke(); disc(g, 0, 120, 11, '#fffbe8'); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 0, 122, 74, '#ffc56a', 0.85); g.restore();
}

// ---------- furniture ----------
// A box in the stage's own finish, seen a little from above: d is how deep its top looks.
function block(g, era, x, w, h, d = 12, seed = 0, tone = 0.16) { g.save(); g.beginPath(); g.rect(x, -h, w, h); g.clip(); panel(g, { ...era, wall: era.wood }, x, -h, w, h, seed, tone); g.fillStyle = fade(g, x, 0, x + w, 0, 'rgba(255,240,210,.16)', 'rgba(0,0,0,0)', 'rgba(0,0,0,.34)'); g.fillRect(x, -h, w, h); g.restore(); box(g, x, -h, w, h, 1, null); poly(g, [[x, -h], [x + w, -h], [x + w - d * 0.7, -h - d], [x + d * 0.7, -h - d]], fade(g, 0, -h - d, 0, -h, era.top, light(era.wood, 0.15)), INK, 2.2); }
const mug = (g, x, y, col, s = 1) => { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.arc(9, -8, 5, -1.4, 1.5); g.strokeStyle = INK; g.lineWidth = 4.6; g.stroke(); g.strokeStyle = col; g.lineWidth = 2.4; g.stroke(); box(g, -8, -17, 16, 17, [1, 1, 3, 3], fade(g, -8, 0, 8, 0, light(col, 0.3), col, deep(col, 0.35)), INK, 1.6); g.beginPath(); g.ellipse(0, -17, 8, 2.4, 0, 0, tau); g.fillStyle = '#3a2214'; g.fill(); g.stroke(); g.restore(); };
const boot = (g, x, y, s, col = '#5b3c22', a = 0) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, 1.0 * Math.abs(s)); g.beginPath(); g.moveTo(-9, -34); g.lineTo(9, -34); g.lineTo(10, -13); g.quadraticCurveTo(26, -11, 27, -2); g.lineTo(27, 0); g.lineTo(-10, 0); g.closePath(); g.fillStyle = fade(g, -9, 0, 26, 0, light(col, 0.2), col, deep(col, 0.35)); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke(); g.fillStyle = INK; g.fillRect(-11, -4, 39, 4.5); for (let i = 0; i < 3; i++) line(g, [[2, -28 + i * 6], [11, -26 + i * 6]], '#e6d6ae', 1.6); g.restore(); };
const helmet = (g, x, y, col, s = 1) => { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.arc(0, 0, 17, Math.PI, 0); g.closePath(); g.fillStyle = fade(g, -17, -14, 17, 0, light(col, 0.45), col, deep(col, 0.4)); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke(); box(g, -22, -2, 44, 5, 2.5, deep(col, 0.1)); line(g, [[-3, -17], [-3, -3]], deep(col, 0.25), 2.4); line(g, [[4, -17], [4, -3]], deep(col, 0.25), 2.4); g.restore(); };
const PATCHES = [['#5f7d8c', 36, -46, 26, 0.1], ['#c79a3b', 148, -88, 30, -0.14], ['#6e8f55', 212, -44, 24, 0.2], ['#b9c4cc', 88, -92, 28, 0.06], ['#e07ab0', 188, -92, 22, -0.2]];
export const FURNITURE = {
  // the sofa. It was thrown out by somebody, and it has been in every one of the five rooms
  sofa: { w: 268, draw(g, era, stage) {
    const c = '#7a3b32'; g.save(); g.translate(-10, 15); g.beginPath(); g.moveTo(0, 20); g.lineTo(26, -6); g.lineTo(266, -6); g.lineTo(292, 20); g.closePath(); g.fillStyle = era.cloth; g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); g.clip(); for (let i = 0; i < 9; i++) line(g, [[-20 + i * 36, 24], [2 + i * 33, -8]], 'rgba(255,235,200,.22)', 6); g.restore();
    shade(g, 4, 3, 260, 14, 0.6); for (const x of [18, 238]) box(g, x, -10, 13, 12, 2, '#2a1a10'); box(g, 14, -108, 240, 88, [22, 22, 4, 4], fade(g, 0, -108, 0, -20, light(c, 0.2), c, deep(c, 0.32)));
    for (const x of [94, 174]) line(g, [[x, -106], [x, -58]], 'rgba(20,6,4,.55)', 2.4); for (const x of [54, 134, 214]) { disc(g, x, -84, 3.6, deep(c, 0.45)); for (const a of [0.6, 2.4, 3.8, 5.6]) line(g, [[x, -84], [x + Math.cos(a) * 15, -84 + Math.sin(a) * 11]], 'rgba(20,6,4,.3)', 1.5); }
    for (let i = 0; i < 3; i++) { const x = 26 + i * 72; box(g, x, -58 + (i === 1 ? 4 : 0), 73, 28, 9, fade(g, 0, -58, 0, -30, light(c, 0.32), light(c, 0.06), deep(c, 0.2))); } box(g, 14, -32, 240, 24, 3, fade(g, 0, -32, 0, -8, c, deep(c, 0.42)));
    for (const x of [2, 236]) { box(g, x, -76, 30, 70, [14, 14, 3, 3], fade(g, x, 0, x + 30, 0, light(c, 0.24), c, deep(c, 0.36))); g.beginPath(); g.arc(x + 15, -62, 8.5, 0, tau); g.strokeStyle = 'rgba(20,6,4,.45)'; g.lineWidth = 2; g.stroke(); }
    // stuffing, and what covers the rest of it: one patch per rebuild
    for (let i = 0; i < 9; i++) disc(g, 118 + 9 * noise(i) - i, -25 + 7 * noise(i + 5), 3.6, i % 2 ? '#f0e6cc' : '#d9cba6');
    for (const [col, x, y, s, a] of PATCHES.slice(0, stage + 1)) { g.save(); g.translate(x, y); g.rotate(a); box(g, -s / 2, -s / 2.4, s, s * 0.84, 2, col, INK, 1.6); for (let i = 0; i < 6; i++) for (const q of [-1, 1]) { line(g, [[-s / 2 + i * s / 5, q * s * 0.42 - 3], [-s / 2 + i * s / 5, q * s * 0.42 + 3]], '#f3ead2', 1.3); } g.restore(); }
  } },
  lockers: { w: 214, draw(g, era, stage, seed) {
    shade(g, -4, 3, 222, 13, 0.6); block(g, era, 0, 210, 186, 12, seed); for (let i = 0; i < 5; i++) { const x = 4 + i * 41, ajar = i === 3; g.save(); box(g, x, -180, 38, 172, 2, fade(g, x, 0, x + 38, 0, light(era.wood, 0.2), era.wood, deep(era.wood, 0.25)), INK, 1.8); for (let q = 0; q < 4; q++) line(g, [[x + 9, -166 + q * 6], [x + 29, -166 + q * 6]], 'rgba(0,0,0,.55)', 2.4); box(g, x + 8, -138, 22, 11, 1, TEAM[i], INK, 1.4); disc(g, x + 31, -90, 3, '#e8d9a8', INK, 1.2);
      if (ajar) { g.fillStyle = '#120b07'; g.fillRect(x + 1, -179, 13, 170); for (let q = 0; q < 6; q++) disc(g, x + 8 + 4 * noise(q), -20 - q * 11, 7, ['#d8322c', '#e8e0c8', '#3b6fb4'][q % 3], INK, 1.2); boot(g, x + 4, 5, 0.62, '#4f6b4a', 0.5); }
      if (i === 1) { g.save(); g.translate(x + 19, -112); g.rotate(-0.06); box(g, -13, -9, 26, 18, 1, '#f3e6b8', INK, 1.2); g.fillStyle = INK; g.font = '8px Kalam'; g.textAlign = 'center'; g.fillText('mine!!', 0, 3); g.restore(); } g.restore(); }
    helmet(g, 38, -199, TEAM[3], 0.95); helmet(g, 92, -199, TEAM[2], 0.95); g.save(); g.translate(152, -198); box(g, -24, -20, 48, 20, 1, '#c79a62'); g.fillStyle = 'rgba(40,20,6,.75)'; g.font = flatFont(9.5); g.textAlign = 'center'; g.fillText('SPARE BOLTS', 0, -6); g.restore();
  } },
  kitchen: { w: 262, draw(g, era, stage, seed) {
    shade(g, -4, 3, 268, 13, 0.6); block(g, era, 82, 178, 84, 14, seed); for (const x of [92, 150, 206]) { box(g, x, -76, 48, 66, 2, null, 'rgba(0,0,0,.5)', 1.6); disc(g, x + 41, -44, 2.8, '#e8d9a8', INK, 1.2); }
    // the fridge, with everything stuck to it
    const f = ['#d8c9a0', '#c8d2c0', '#dfe8ec', '#aebbe6', '#f4f7f8'][stage]; box(g, 0, -168, 78, 166, 7, fade(g, 0, 0, 78, 0, light(f, 0.3), f, deep(f, 0.3))); line(g, [[2, -112], [76, -112]], INK, 2.4); for (const y of [-134, -88]) line(g, [[10, y], [10, y + 18]], '#6d757a', 4.4); [['#ffe27a', 34, -92, -0.1], ['#ffffff', 56, -60, 0.12], ['#9fe0ff', 36, -38, 0.05]].forEach(([c, x, y, a], i) => { g.save(); g.translate(x, y); g.rotate(a); box(g, -12, -11, 24, 24, 1, c, 'rgba(0,0,0,.5)', 1); for (let q = 0; q < 3; q++) line(g, [[-8, -3 + q * 5], [8 - q * 4, -3 + q * 5]], 'rgba(30,30,60,.6)', 1.2); disc(g, 0, -10, 2.8, TEAM[i]); g.restore(); }); mug(g, 22, -169, TEAM[4]); box(g, 40, -186, 30, 18, 2, '#d8322c'); g.fillStyle = '#fff4cf'; g.font = flatFont(9); g.fillText('YERBA', 43, -174);
    // the kettle on its ring, mugs of all five and a week of plates
    box(g, 96, -101, 40, 5, 2, '#2b2f33'); g.beginPath(); g.moveTo(98, -103); g.quadraticCurveTo(98, -132, 116, -132); g.quadraticCurveTo(134, -132, 134, -103); g.closePath(); g.fillStyle = fade(g, 98, 0, 134, 0, '#e9f0f3', '#9ba8b0', '#59656d'); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke(); g.beginPath(); g.arc(116, -132, 13, Math.PI, 0); g.lineWidth = 3.6; g.stroke(); line(g, [[134, -112], [147, -126]], INK, 7); line(g, [[134, -112], [147, -126]], '#b9c4ca', 4); disc(g, 116, -133, 3, INK);
    [[160, 0], [178, 1], [196, 2]].forEach(([x, i]) => mug(g, x, -97 - (i % 2) * 2, TEAM[i])); for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(232 + 3 * (noise(i) - 0.5), -98 - i * 4.4, 19, 4.4, 0, 0, tau); g.fillStyle = i % 2 ? '#e8e2d2' : '#cfe0e6'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.4; g.stroke(); } line(g, [[238, -128], [252, -146]], '#c4ced4', 3);
  } },
  bench: { w: 246, draw(g, era, stage, seed) {
    // a second workbench, for the things that aren't on the list: a small robot of tins, half done
    shade(g, -2, 3, 250, 13, 0.55); for (const x of [8, 222]) box(g, x, -80, 14, 80, 1, fade(g, x, 0, x + 14, 0, light(era.wood, 0.1), deep(era.wood, 0.35))); box(g, 14, -34, 216, 9, 1, deep(era.wood, 0.12)); for (let i = 0; i < 3; i++) { box(g, 30 + i * 62, -66, 50, 32, 2, ['#8d3b2c', '#39688f', '#6f7a3c'][i]); box(g, 48 + i * 62, -54, 14, 5, 2, '#d9cda6', INK, 1.2); } g.save(); g.translate(0, -80); block(g, era, 0, 244, 12, 14, seed); g.restore();
    const s = '#b8c0c4', tin = (x, y, w, h, c) => box(g, x, y, w, h, 3, fade(g, x, 0, x + w, 0, light(c, 0.35), c, deep(c, 0.4)), INK, 1.8); tin(92, -132, 15, 28, s); tin(114, -132, 15, 28, s); tin(88, -172, 46, 40, '#c8402f'); tin(74, -168, 12, 30, '#e0b13a'); tin(98, -199, 26, 26, s); disc(g, 105, -187, 3.4, '#ffd65a', INK, 1.2); disc(g, 117, -187, 3.4, '#ffd65a', INK, 1.2); line(g, [[111, -199], [111, -210]], INK, 2.4); disc(g, 111, -211, 3.4, '#d8322c'); g.fillStyle = '#fff4cf'; g.font = flatFont(11); g.textAlign = 'center'; g.fillText('BEANS', 111, -148); g.textAlign = 'left'; g.save(); g.translate(158, -104); g.rotate(0.4); tin(-6, -26, 12, 30, '#e0b13a'); g.restore();
    spanner(g, 200, -106, 60, -0.12); box(g, 14, -124, 46, 26, 3, '#7d4a24'); disc(g, 27, -111, 7.5, '#2a1a10', '#d9b36a', 1.4); for (let i = 0; i < 4; i++) line(g, [[40, -118 + i * 4.6], [55, -118 + i * 4.6]], '#d9b36a', 1.6); line(g, [[52, -124], [70, -160]], '#c4ced4', 2);
  } },
  bunk: { w: 252, draw(g, era, stage, seed) {
    shade(g, -4, 3, 258, 13, 0.55); for (const x of [0, 238]) box(g, x, -192, 12, 192, 2, fade(g, x, 0, x + 12, 0, light(era.wood, 0.2), deep(era.wood, 0.3))); for (const [y, c, i] of [[-34, '#3f6d8c', 0], [-130, '#8c5a3f', 1]]) { box(g, 6, y - 8, 238, 14, 2, fade(g, 0, y - 8, 0, y + 6, light(era.wood, 0.1), deep(era.wood, 0.3))); box(g, 12, y - 24, 226, 17, 6, '#e8dcc0'); g.beginPath(); g.moveTo(70, y - 26); for (let q = 0; q <= 8; q++) g.lineTo(70 + q * 21, y - 27 - 7 * noise(q + i * 9)); g.lineTo(240, y - 2 + 9 * i); g.lineTo(150, y + 12); g.lineTo(72, y - 4); g.closePath(); g.fillStyle = fade(g, 0, y - 34, 0, y + 10, light(c, 0.25), c, deep(c, 0.3)); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); box(g, 16, y - 38, 48, 18, 8, '#fff8e6'); }
    for (const x of [206, 230]) line(g, [[x, 2], [x - 5, -170]], INK, 7), line(g, [[x, 2], [x - 5, -170]], era.top, 4); for (let i = 0; i < 6; i++) line(g, [[205 - i, -14 - i * 27], [229 - i, -14 - i * 27]], era.top, 4); boot(g, 40, 6, 0.9, '#4b3524'); boot(g, 78, 12, -0.9, '#4b3524', -1.4);
  } },
  crates: { w: 176, draw(g, era, stage, seed) {
    shade(g, -4, 3, 182, 13, 0.55); block(g, { ...era, finish: 'plank', wood: '#a3753f', top: '#c79a62' }, 0, 92, 64, 12, seed); g.save(); g.translate(0, -74); block(g, { ...era, finish: 'plank', wood: '#8f6335', top: '#b98a52' }, 14, 66, 48, 10, seed + 3); g.restore(); g.save(); g.fillStyle = 'rgba(40,18,4,.7)'; g.font = flatFont(17); g.textAlign = 'center'; g.fillText('FRAGILE', 46, -26); g.font = flatFont(11); g.fillText('(TOO LATE)', 46, -12); g.restore();
    // the only plant they have not killed yet
    poly(g, [[118, -40], [162, -40], [155, 0], [125, 0]], fade(g, 118, 0, 162, 0, '#e07a4a', '#b5522c', '#7a3218'), INK, 2.2); for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + (i - 5) * 0.27, l = 56 + 38 * noise(i + seed), x = 140, y = -40, X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l + Math.abs(i - 5) * 5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.4 - 6, y + Math.sin(a) * l * 0.8, X, Y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 9, y + Math.sin(a) * l * 0.55, x + 3, y); g.fillStyle = i % 2 ? '#4f8f4a' : '#3b7440'; g.fill(); g.strokeStyle = '#143018'; g.lineWidth = 1.5; g.stroke(); }
  } },
};
// What leans and lies by the wall behind the table, right of the door they come in by.
export function paintEntrance(g, stage, wide) {
  const era = LOOK[stage]; shade(g, 0, 4, wide * 0.9, 13, 0.4); boot(g, 28, 4, 1, '#5b3c22'); boot(g, 66, 7, 1, '#5b3c22', 0.08); boot(g, 112, 5, -0.95, '#3f5a3f');
  for (const [i, x] of [[0, 34], [1, 84], [4, 134]]) { const y = -118; box(g, x - 4, y - 8, 8, 12, 2, '#6d757a'); helmet(g, x, y + 6, TEAM[i], 0.86); } // hooks for five hats; two of them are never where they should be
  line(g, [[wide - 60, 4], [wide - 34, -176]], INK, 8); line(g, [[wide - 60, 4], [wide - 34, -176]], '#c79a62', 5); poly(g, [[wide - 82, 6], [wide - 42, 6], [wide - 50, -26], [wide - 66, -28]], '#e0b13a', INK, 2); for (let i = 0; i < 6; i++) line(g, [[wide - 77 + i * 6, 4], [wide - 63 + i * 2, -22]], 'rgba(60,34,0,.5)', 1.4);
}

// Where everything stands along the wall: the sofa first, and the pieces go round again if the photos need a longer room.
const ORDER = ['sofa', 'kitchen', 'lockers', 'bench', 'crates', 'bunk'];
export function furnish(first, atLeast) {
  const all = []; let x = first; for (let i = 0; x < atLeast || i < 3; i++) { const what = i && i % ORDER.length === 0 ? 'crates' : ORDER[i % ORDER.length], w = FURNITURE[what].w; all.push({ what, x, w, seed: i }); x += w + 34 + 14 * noise(i + 3); } return { all, end: x };
}
// ---------- what hangs where no photo hangs yet ----------
const nail = (g, x, y) => { disc(g, x + 1.4, y + 2, 3.6, 'rgba(0,0,0,.5)'); disc(g, x, y, 3.2, '#aeb7bb', INK, 1); };
export const JUNK = [
  g => { g.rotate(-0.03); box(g, -56, -40, 112, 80, 1, '#e9dcb4', 'rgba(60,40,10,.6)', 1.4); g.strokeStyle = '#2d5ea8'; g.lineWidth = 1.8; g.strokeRect(-14, -14, 28, 26); g.strokeRect(-8, -30, 16, 14); for (const q of [-1, 1]) { g.strokeRect(q * 21 - 5, -14, 10, 30); g.strokeRect(q * 8 - 6, 13, 12, 22); } g.beginPath(); g.moveTo(24, -20); g.lineTo(44, -30); g.stroke(); g.fillStyle = '#2d5ea8'; g.font = '9px Kalam'; g.fillText('laser?', 30, -31); g.fillText('bigger', -50, 2); for (const [x, y, a] of [[-54, -38, -0.7], [54, -38, 0.7]]) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(255,240,190,.75)'; g.fillRect(-12, -5, 24, 10); g.restore(); } }, // the plan of the robot, by whoever thought of it
  g => { nail(g, 0, -20); g.beginPath(); g.ellipse(0, 6, 15, 24, 0, 0, tau); g.strokeStyle = '#2a6f3f'; g.lineWidth = 6; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 1.6; g.stroke(); }, // a hose
  g => { box(g, -38, -46, 76, 92, 1, '#fbf6e8', 'rgba(40,30,20,.7)', 1.4); g.fillStyle = '#c8322a'; g.fillRect(-37, -45, 74, 20); g.fillStyle = '#fff'; g.font = flatFont(13); g.textAlign = 'center'; g.fillText('BARBECUE', 0, -30); g.textAlign = 'left'; for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) { const x = -31 + i * 9.4, y = -15 + j * 11.4; g.fillStyle = '#8f8674'; g.fillRect(x, y, 5, 5); if (i === 5 || i === 6) { g.beginPath(); g.arc(x + 2.5, y + 2.5, 5.2, 0, tau); g.strokeStyle = '#d8322c'; g.lineWidth = 1.5; g.stroke(); } } nail(g, 0, -44); },
  g => { disc(g, 2, 4, 43, 'rgba(0,0,0,.4)'); disc(g, 0, 0, 42, '#1d1a18', INK, 2); for (let i = 0; i < 20; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 34, i * tau / 20, (i + 1) * tau / 20); g.closePath(); g.fillStyle = i % 2 ? '#e8dcbc' : '#26221f'; g.fill(); } for (const [r, w] of [[33, 3], [20, 3]]) { g.beginPath(); g.arc(0, 0, r, 0, tau); g.strokeStyle = '#b3322a'; g.lineWidth = w; g.stroke(); } disc(g, 0, 0, 5, '#2f8a4a'); disc(g, 0, 0, 2.4, '#d8322c'); for (const [x, y, c] of [[51, -30, '#e0352f'], [-20, 52, '#2f78e0'], [47, 21, '#35a852']]) { line(g, [[x, y], [x + 13, y - 9]], '#d8dde0', 2.4); poly(g, [[x + 11, y - 12], [x + 22, y - 18], [x + 16, y - 5]], c, INK, 1.2); } }, // nobody has hit the board so far
  g => { g.beginPath(); g.moveTo(-52, -26); g.quadraticCurveTo(0, -12, 52, -26); g.strokeStyle = '#e8dcbc'; g.lineWidth = 2; g.stroke(); TEAM.forEach((c, i) => { const x = -44 + i * 20.5; poly(g, [[x, -23 + 4 * Math.sin((i + 0.5) / 5 * 3.1)], [x + 17, -23 + 4 * Math.sin((i + 0.8) / 5 * 3.1)], [x + 8, 6]], c, INK, 1.4); }); nail(g, -52, -26); nail(g, 52, -26); }, // left over from some party
  g => { box(g, -46, -30, 92, 60, 1, '#c8a06a', INK, 2); [['#ffe27a', -26, -10, -0.1, 'call'], ['#ffffff', 10, -14, 0.07, 'pay'], ['#9fe0ff', 28, 12, -0.08, 'sofa'], ['#ffc2dc', -14, 15, 0.1, 'sofa!']].forEach(([c, x, y, a, t]) => { g.save(); g.translate(x, y); g.rotate(a); box(g, -13, -10, 26, 21, 1, c, 'rgba(0,0,0,.4)', 0.9); g.fillStyle = '#2b2f55'; g.font = '9px Kalam'; g.textAlign = 'center'; g.fillText(t, 0, 5); disc(g, 0, -9, 2.2, '#d8322c'); g.restore(); }); },
];

// ---------- the table ----------
// The near edge of the room: a table top, long as w, and what has been left on it. The book has the middle of it to itself.
export function paintTable(g, stage, w, low) {
  const era = LOOK[stage], d = 58; shade(g, -8, low + 6, w + 16, 20, 0.7);
  if (stage === 0) for (const x of [16, w - 74]) { box(g, x, 2, 58, low, 8, fade(g, x, 0, x + 58, 0, '#8a5a30', '#6a4322', '#38220f')); for (const y of [16, low - 14]) { g.fillStyle = '#4b4f52'; g.fillRect(x - 1, y, 60, 7); } } else for (const x of [14, w - 34]) box(g, x, 2, 20, low, 2, fade(g, x, 0, x + 20, 0, light(era.wood, 0.25), era.wood, deep(era.wood, 0.45)));
  g.save(); g.beginPath(); g.moveTo(22, -d); g.lineTo(w - 22, -d); g.lineTo(w, 0); g.lineTo(0, 0); g.closePath(); g.clip(); if (stage === 0) planks(g, 0, -d, w, d, 4, '#a3713f', 5, true); else { g.fillStyle = fade(g, 0, -d, 0, 0, light(era.top, 0.05), era.top, deep(era.top, 0.14)); g.fillRect(0, -d, w, d); g.fillStyle = 'rgba(255,255,255,.16)'; poly(g, [[w * 0.3, -d], [w * 0.42, -d], [w * 0.36, 0], [w * 0.2, 0]], 'rgba(255,255,255,.2)'); for (let i = 0; i < 30; i++) line(g, [[w * noise(i), -d * noise(i + 9)], [w * noise(i) + 16, -d * noise(i + 9) - 4]], i % 2 ? 'rgba(0,0,0,.14)' : 'rgba(255,255,255,.2)', 1); }
  for (const [x, y, r] of [[w * 0.2, -16, 13], [w * 0.8, -30, 11], [w * 0.24, -20, 12]]) { g.beginPath(); g.ellipse(x, y, r, r * 0.4, 0, 0.4, 5.9); g.strokeStyle = 'rgba(50,24,8,.4)'; g.lineWidth = 2.4; g.stroke(); } g.fillStyle = fade(g, 0, -d, 0, 0, 'rgba(0,0,0,.3)', 'rgba(0,0,0,0)'); g.fillRect(0, -d, w, d); g.restore();
  poly(g, [[22, -d], [w - 22, -d], [w, 0], [0, 0]], 'rgba(0,0,0,0)', INK, 2.4); box(g, 0, 0, w, 13, 2, fade(g, 0, 0, 0, 13, light(era.wood, 0.25), deep(era.wood, 0.3)));
  // a mate gone cold, cards somebody was losing with, bolts, half a sandwich
  gourd(g, 46, -34, 1.35, 0); [[-0.5, '#fff8e6'], [-0.15, '#fff8e6'], [0.2, '#fff8e6']].forEach(([a, c], i) => { g.save(); g.translate(w - 66 + i * 12, -24 + i * 2); g.scale(1, 0.55); g.rotate(a); box(g, -11, -16, 22, 32, 2, c, INK, 1.4); g.fillStyle = i % 2 ? '#d8322c' : INK; g.font = '15px serif'; g.textAlign = 'center'; g.fillText('♠♥♣'[i], 0, 6); g.restore(); });
  for (let i = 0; i < 5; i++) { const x = w - 128 + 26 * noise(i + 2), y = -10 - 12 * noise(i + 7); disc(g, x + 1, y + 1.6, 4.4, 'rgba(0,0,0,.4)'); disc(g, x, y, 4, '#aeb7bb', INK, 1.2); disc(g, x, y, 1.5, INK); } mug(g, w - 104, -36, TEAM[2], 1.35);
}

// ---------- the hut from outside ----------
export const HUT = { h: 118, door: { x: 22, w: 66, h: 92 } }; // the door stands on the floor, x from the left edge
export const windowOf = w => ({ x: 170, y: -86, w: w - 194, h: 50 });
export function paintHut(g, stage, w) {
  const era = LOOK[stage], h = HUT.h, d = HUT.door, win = windowOf(w), finish = { ...era, wall: [era.wood, '#66705c', '#4d6d8a', '#3a4d8c', '#c3ced5'][stage] };
  g.save(); g.beginPath(); g.rect(4, -h + 14, w - 8, h - 14); g.clip(); const n = Math.max(3, Math.round(w / 88)); for (let i = 0; i < n; i++) panel(g, finish, 4 + i * (w - 8) / n, -h + 14, (w - 8) / n, h - 14, i * 5 + stage, 0.06); g.fillStyle = fade(g, 0, -h, 0, 0, 'rgba(0,0,0,.5)', 'rgba(0,0,0,.05)', 'rgba(0,0,0,.28)'); g.fillRect(0, -h, w, h); g.restore(); box(g, 4, -h + 14, w - 8, h - 14, 1, null);
  // the roof: what each stage had left over
  if (stage === 0) { for (let i = 0; i < 9; i++) { const x = i * w / 9, y = -h + 3 + 5 * noise(i); g.save(); g.translate(x, y); g.rotate(0.04 * (noise(i + 4) - 0.5)); g.save(); g.beginPath(); g.rect(-3, 0, w / 9 + 5, 15); g.clip(); planks(g, -3, 0, w / 9 + 5, 15, 1, '#7a5230', i, true); g.restore(); box(g, -3, 0, w / 9 + 5, 15, 1, null, INK, 1.8); g.restore(); } }
  else if (stage === 1) { box(g, 0, -h + 2, w, 15, 1, '#8a8f88'); for (let x = 3; x < w - 4; x += 9) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x, -h + 3, 4, 13); g.fillStyle = 'rgba(160,80,30,.35)'; if (noise(x) > 0.6) g.fillRect(x, -h + 8, 9, 8); } }
  else if (stage === 2) { box(g, 0, -h + 2, w, 15, 2, '#f0c022'); g.save(); g.beginPath(); g.rect(1, -h + 3, w - 2, 13); g.clip(); hazard(g, 0, -h + 2, w, 15, '#f0c022', '#1b1d20'); g.restore(); }
  else if (stage === 3) { box(g, 0, -h + 4, w, 12, 5, fade(g, 0, -h + 4, 0, -h + 16, '#e9fdff', '#5cc9e6')); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, w / 2, -h + 14, w * 0.5, era.accent, 0.22); g.restore(); }
  else { box(g, 0, -h + 1, w, 17, 8, fade(g, 0, -h, 0, -h + 17, '#ffffff', '#c3ced5', '#7d8d97')); g.fillStyle = era.trim; g.fillRect(12, -h + 12, w - 24, 3); }
  // the window: somebody is always in, and their lamp is on
  g.save(); g.beginPath(); g.roundRect(win.x, win.y, win.w, win.h, stage === 4 ? 24 : 2); g.clip(); g.fillStyle = fade(g, 0, win.y, 0, win.y + win.h, '#ffdf9c', '#f0a850', '#b9652a'); g.fillRect(win.x, win.y, win.w, win.h); for (let i = 0; i < 9; i++) { g.save(); g.translate(win.x + 16 + i * win.w / 8.4, win.y + 14 + 10 * noise(i + 2)); g.rotate(0.3 * (noise(i) - 0.5)); g.fillStyle = 'rgba(90,40,12,.55)'; g.fillRect(-9, -7, 18, 14); g.fillStyle = 'rgba(255,238,200,.6)'; g.fillRect(-7, -5, 14, 8); g.restore(); } glow(g, win.x + win.w * 0.6, win.y + 4, 60, '#fff6d8', 0.9); g.restore();
  // the door frame, with the light of the room behind the door
  box(g, d.x - 6, -d.h - 6, d.w + 12, d.h + 6, [4, 4, 0, 0], deep(finish.wall, 0.45)); paintWay(g, d); const plate = [['#a3713f', '#2a1206'], ['#e3b23c', '#1b1408'], ['#f4f7f8', '#16324a'], ['#0f1735', '#8feaff'], ['#ffffff', '#c22a1e']][stage];
  g.save(); g.translate(130, -72); g.rotate(-0.06); box(g, -33, -20, 66, 40, 3, plate[0], INK, 2.2); if (stage === 0) for (let i = 1; i < 3; i++) line(g, [[-32, -20 + i * 13], [32, -20 + i * 13]], 'rgba(40,18,4,.4)', 1.4); g.fillStyle = plate[1]; g.textAlign = 'center'; g.font = plateFont(20); g.fillText('CREW', 0, -2); g.font = flatFont(13); g.fillText('ROOM', 0, 13); disc(g, -28, -15, 2, INK); disc(g, 28, -15, 2, INK); g.restore();
}
// What is seen through the door once it opens: the room's own lamplight.
export function paintWay(g, d) { g.save(); g.beginPath(); g.rect(d.x, -d.h, d.w, d.h); g.clip(); g.fillStyle = fade(g, 0, -d.h, 0, 0, '#ffe6ae', '#f2ab54', '#7a3f1a'); g.fillRect(d.x, -d.h, d.w, d.h); glow(g, d.x + d.w * 0.6, -d.h * 0.8, 50, '#fffbe6', 1); g.fillStyle = 'rgba(60,26,8,.5)'; g.fillRect(d.x, -14, d.w, 14); g.restore(); }
// The window's bars and what stands along the wall, over whoever moves behind the glass.
export function paintHutFront(g, stage, w) {
  const era = LOOK[stage], win = windowOf(w), r = stage === 4 ? 24 : 2; box(g, win.x, win.y, win.w, win.h, r, null, INK, 7); box(g, win.x, win.y, win.w, win.h, r, null, light(era.wood, 0.2), 3.4); if (stage < 3) for (let i = 1; i < 4; i++) { line(g, [[win.x + i * win.w / 4, win.y], [win.x + i * win.w / 4, win.y + win.h]], INK, 6); line(g, [[win.x + i * win.w / 4, win.y], [win.x + i * win.w / 4, win.y + win.h]], light(era.wood, 0.15), 3); }
  poly(g, [[win.x + 12, win.y + 3], [win.x + 34, win.y + 3], [win.x + 14, win.y + win.h - 3], [win.x + 3, win.y + win.h - 3], [win.x + 3, win.y + 26]], 'rgba(255,255,255,.18)'); box(g, win.x - 6, win.y + win.h, win.w + 12, 7, 2, light(era.wood, 0.12));
  shade(g, 96, 1, w - 100, 8, 0.6); boot(g, 104, 0, 0.72, '#5b3c22'); boot(g, 126, 0, 0.72, '#5b3c22', -0.1); pail(g, w - 34, -36, 1.15, 0.05, false); line(g, [[w - 40, -6], [w - 58, -92]], INK, 5); line(g, [[w - 40, -6], [w - 58, -92]], '#c79a62', 3);
  const x = win.x + 16; poly(g, [[x, -26], [x + 30, -26], [x + 26, 0], [x + 4, 0]], '#b5522c', INK, 1.8); for (let i = 0; i < 7; i++) { const a = -1.57 + (i - 3) * 0.3; line(g, [[x + 15, -26], [x + 15 + Math.cos(a) * 26, -26 + Math.sin(a) * (24 + 8 * noise(i))]], i % 2 ? '#4f8f4a' : '#3b7440', 4.4); }
}
// The door leaf, w by h from (0, 0) at its top left, hinged on the left.
export function paintLeaf(g, stage) {
  const era = LOOK[stage], { w, h } = HUT.door, col = ['#8a4a2c', '#8f3a2e', '#e3a51f', '#6f86cf', '#e8eef1'][stage]; g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip();
  if (stage === 0) planks(g, 0, 0, w, h, 5, col, 9); else { g.fillStyle = fade(g, 0, 0, w, h, light(col, 0.22), col, deep(col, 0.28)); g.fillRect(0, 0, w, h); box(g, 8, 8, w - 16, 26, 3, '#ffd98a', INK, 2); glow(g, w / 2, 20, 24, '#fff3cf', 0.8); }
  if (stage === 0) for (const y of [12, h - 26]) { box(g, 3, y, w - 6, 10, 1, '#6a3a20', INK, 1.6); for (const x of [10, w - 10]) disc(g, x, y + 5, 2, '#c9c2b0', INK, 0.8); } g.restore(); box(g, 0, 0, w, h, 1, null, INK, 2.6);
  // the letterbox, and a handle worn bright
  box(g, 15, 50, 36, 11, 2, fade(g, 0, 50, 0, 61, '#f0d48a', '#a8792c'), INK, 1.8); g.fillStyle = INK; g.fillRect(20, 54, 26, 3.4); disc(g, w - 9, 68, 4.4, '#f4dc98', INK, 1.6); g.save(); g.translate(w / 2 - 2, 76); g.rotate(0.05); g.fillStyle = stage === 4 || stage === 2 ? 'rgba(20,20,30,.7)' : 'rgba(255,240,205,.8)'; g.font = '9px Kalam'; g.textAlign = 'center'; g.fillText('knock 1st', 0, 4); g.restore();
}
// The pencil that somebody pushed through the letterbox: there is a page to read.
export function paintPencil(g) { g.save(); g.translate(33, 57); g.rotate(-0.42); box(g, -4, -5, 33, 9, 1, fade(g, 0, -5, 0, 4, '#ffd95c', '#e8a51f', '#a8690e'), INK, 1.6); poly(g, [[29, -5], [40, -0.5], [29, 4]], '#f3dcb0', INK, 1.4); poly(g, [[36, -2.2], [41, -0.5], [36, 1.2]], INK); g.restore(); }
