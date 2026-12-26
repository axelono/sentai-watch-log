// The roll call clock as a picture: an old cuckoo clock the mechanics built out of a parts crate, a dinner plate and leftover
// paint. It never gets any more modern than that, whatever the base around it does. One unit is a pixel of the clock seen up
// close: x runs from the middle, y down from the tip of the roof. js/clock.js hangs it up, js/clock-show.js plays the cuckoos.
import { tau, noise, rgba, light, deep, fade, line, poly, disc, glow, clamp } from './base/engine.js';
import { plateFont } from './base/props.js';

export const FACE = 25, DIAL = { x: 0, y: 279, r: 80 };
// The five of them, left to right, in the colours that were left in the paint tins.
export const TEAM = ['#2f78e0', '#35a852', '#e0352f', '#f2b81f', '#ef6fae'];
export const DOOR = { w: 42, h: 60, y: 183 }, doorX = i => (i - 2) * 58;
export const angle = minute => minute / FACE * tau - Math.PI / 2;
const INK = '#1d1109', hand = px => `400 ${px}px Kalam,"Comic Sans MS",cursive`;
const box = (g, x, y, w, h, r, fill, edge, lw = 2) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (edge) { g.strokeStyle = edge; g.lineWidth = lw; g.stroke(); } };
const screw = (g, x, y, r = 3.4, a = 0.6) => { disc(g, x + 0.8, y + 1.2, r + 0.6, 'rgba(0,0,0,.5)'); disc(g, x, y, r, fade(g, x - r, y - r, x + r, y + r, '#e6e9ea', '#8b9296', '#4c5256')); line(g, [[x - Math.cos(a) * r * 0.7, y - Math.sin(a) * r * 0.7], [x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7]], '#2c3032', 1.1); };
// Planks: x0..x1 of wood, grain along them, no two the same.
function planks(g, x0, y0, x1, y1, n, seed, tone = '#9b6a3a') {
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) { const x = x0 + i * w, q = noise(i + seed), col = q > 0.5 ? light(tone, (q - 0.5) * 0.3) : deep(tone, (0.5 - q) * 0.42); g.fillStyle = fade(g, x, 0, x + w, 0, light(col, 0.1), col, deep(col, 0.24)); g.fillRect(x, y0, w + 0.5, y1 - y0);
    for (let k = 0; k < 4; k++) { const gx = x + w * noise(i * 7 + k + seed), len = (y1 - y0) * (0.3 + 0.6 * noise(i + k * 5 + seed)), gy = y0 + (y1 - y0 - len) * noise(i * 3 + k + seed); g.beginPath(); g.moveTo(gx, gy); g.bezierCurveTo(gx + 3, gy + len * 0.3, gx - 3, gy + len * 0.7, gx + 1.5, gy + len); g.strokeStyle = k % 2 ? 'rgba(48,22,6,.34)' : 'rgba(255,220,160,.16)'; g.lineWidth = 1.1; g.stroke(); }
    if (noise(i + seed + 40) > 0.6) { const ky = y0 + (y1 - y0) * noise(i + seed + 80); for (const r of [5, 3, 1.2]) { g.beginPath(); g.ellipse(x + w / 2, ky, r * 0.7, r * 1.5, 0.1, 0, tau); g.strokeStyle = 'rgba(52,24,6,.6)'; g.lineWidth = 1.2; g.stroke(); } }
    line(g, [[x, y0], [x, y1]], 'rgba(28,12,2,.75)', 1.4); }
}
export function spanner(g, x, y, l, a, col = '#aeb7bd') {
  g.save(); g.translate(x, y); g.rotate(a); const w = l * 0.13, body = fade(g, 0, -w, 0, w, light(col, 0.45), col, deep(col, 0.45));
  g.beginPath(); g.moveTo(-l / 2, -w * 0.5); g.lineTo(l * 0.3, -w * 0.62); g.lineTo(l * 0.35, -w * 1.35); g.lineTo(l * 0.5, -w * 1.25); g.lineTo(l * 0.44, -w * 0.42); g.lineTo(l * 0.44, w * 0.42); g.lineTo(l * 0.5, w * 1.25); g.lineTo(l * 0.35, w * 1.35); g.lineTo(l * 0.3, w * 0.62); g.lineTo(-l / 2, w * 0.5); g.arc(-l / 2, 0, w * 1.15, 1.1, tau - 1.1); g.closePath();
  g.fillStyle = body; g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(1.2, l * 0.022); g.lineJoin = 'round'; g.stroke(); disc(g, -l / 2, 0, w * 0.5, INK); line(g, [[-l * 0.34, -w * 0.12], [l * 0.24, -w * 0.16]], 'rgba(255,255,255,.55)', Math.max(0.8, w * 0.18)); g.restore();
}

// ---------- the case: everything that never moves ----------
export function paintCase(g, name = '') {
  g.lineCap = g.lineJoin = 'round';
  // the skirt: an old saw blade
  const teeth = []; for (let i = 0; i <= 26; i++) teeth.push([-130 + i * 10, i % 2 ? 407 : 393]); poly(g, [[-132, 372], [132, 372], ...teeth.reverse()], fade(g, 0, 372, 0, 407, '#6d757a', '#b9c2c7', '#717a80'), INK, 2.4);
  // the box
  g.save(); g.beginPath(); g.rect(-150, 88, 300, 296); g.clip(); planks(g, -150, 88, 150, 384, 7, 3);
  g.save(); g.translate(76, 368); g.rotate(Math.PI + 0.02); g.globalAlpha = 0.5; g.fillStyle = '#2a1206'; g.font = plateFont(25); g.textAlign = 'center'; g.fillText('THIS SIDE UP', 0, 0); g.restore(); // the crate went in upside down
  g.globalAlpha = 0.5; line(g, [[132, 330], [132, 292]], '#2a1206', 5); poly(g, [[121, 330], [143, 330], [132, 346]], '#2a1206'); g.globalAlpha = 1;
  g.fillStyle = fade(g, 0, 88, 0, 130, 'rgba(14,5,0,.75)', 'rgba(14,5,0,0)'); g.fillRect(-150, 88, 300, 42); g.fillStyle = fade(g, -150, 0, 150, 0, 'rgba(255,226,170,.22)', 'rgba(0,0,0,0)', 'rgba(16,6,0,.42)'); g.fillRect(-150, 88, 300, 296);
  // drips of the five paints, a mug's ring, oily fingers
  TEAM.forEach((col, i) => { for (const [dx, l] of [[-13, 10 + 16 * noise(i + 3)], [9, 5 + 10 * noise(i + 13)]]) { line(g, [[doorX(i) + dx, 190], [doorX(i) + dx, 194 + l]], deep(col, 0.12), 3.4); disc(g, doorX(i) + dx, 195 + l, 2.6, deep(col, 0.05)); } });
  g.beginPath(); g.ellipse(-112, 338, 19, 18, 0, 0.3, 5.7); g.strokeStyle = 'rgba(52,24,8,.5)'; g.lineWidth = 3; g.stroke(); for (const [x, y] of [[104, 222], [113, 218], [122, 221], [129, 228]]) { g.beginPath(); g.ellipse(x, y, 3.4, 5, 0.2, 0, tau); g.fillStyle = 'rgba(20,12,8,.34)'; g.fill(); }
  g.restore(); box(g, -150, 88, 300, 296, 3, null, INK, 3.4);
  // a patch where somebody's elbow went through
  g.save(); g.translate(-116, 236); g.rotate(-0.07); box(g, -26, -19, 52, 38, 2, fade(g, -26, -19, 26, 19, '#b7bfae', '#87917f', '#5c6657'), INK, 2); g.fillStyle = 'rgba(30,34,28,.72)'; g.font = plateFont(17); g.textAlign = 'center'; g.fillText('B-02', 0, 6); for (const [x, y] of [[-20, -13], [20, -13], [-20, 13], [20, 13]]) screw(g, x, y, 2.6, x + y); g.restore();
  // the doorways, lamplight inside
  for (let i = 0; i < 5; i++) { const x = doorX(i); box(g, x - DOOR.w / 2 - 4, DOOR.y - DOOR.h - 5, DOOR.w + 8, DOOR.h + 6, [6, 6, 0, 0], '#5e3a1b', INK, 2.2); hole(g, i); }
  box(g, -156, DOOR.y, 312, 9, 2, fade(g, 0, DOOR.y, 0, DOOR.y + 9, '#c89a62', '#7d5027'), INK, 2.2);
  // the gable
  g.save(); g.beginPath(); g.moveTo(0, 14); g.lineTo(158, 98); g.lineTo(158, 110); g.lineTo(-158, 110); g.lineTo(-158, 98); g.closePath(); g.clip(); planks(g, -160, 0, 160, 112, 11, 21, '#8a5a2e'); g.fillStyle = fade(g, 0, 20, 0, 112, 'rgba(12,4,0,.66)', 'rgba(12,4,0,0)'); g.fillRect(-160, 0, 320, 112); g.restore(); line(g, [[-154, 110], [154, 110]], INK, 3);
  // where a cuckoo clock has a stag's head: two spanners and the biggest nut in the hangar
  spanner(g, 0, 74, 96, 0.42, '#9aa4ab'); spanner(g, 0, 74, 96, Math.PI - 0.42, '#c49a4a'); poly(g, Array.from({ length: 6 }, (_, i) => [19 * Math.cos(i * tau / 6 + 0.2), 74 + 19 * Math.sin(i * tau / 6 + 0.2)]), fade(g, -16, 58, 16, 92, '#f0f3f4', '#9aa3a9', '#545c62'), INK, 2.4); disc(g, 0, 74, 9.5, INK); disc(g, 0.8, 75, 7.6, '#3a2413');
  // the roof: whatever sheet metal there was
  for (const q of [-1, 1]) { g.save(); const at = (u, v) => [q * (u * 188), 4 + u * 100 + v]; const cols = ['#a4472f', '#7f8b84', '#b0552f', '#8d7a3a', '#5f7f8c'];
    for (let k = 4; k >= 0; k--) { const a = k / 5, b = (k + 1) / 5 + 0.03, d = 2.5 * noise(k + (q > 0 ? 9 : 2)), col = cols[(k + (q > 0 ? 2 : 0)) % 5], [x0, y0] = at(a, -d), [x1, y1] = at(b, -d); poly(g, [[x0, y0], [x1, y1], [x1 - q * 3, y1 + 21], [x0 - q * 3, y0 + 21]], fade(g, x0, y0, x0 - q * 10, y0 + 22, light(col, q < 0 ? 0.34 : 0.16), col, deep(col, 0.42)), INK, 2.4); line(g, [[x0 + q * 6, y0 + 7], [x1 - q * 6, y1 + 4]], 'rgba(255,255,255,.24)', 1.6); screw(g, ...[x1 - q * 9, y1 + 7], 2.8, k); if (noise(k + 60 + q) > 0.45) { g.globalAlpha = 0.6; disc(g, x0 + q * 17, y0 + 19, 4.5, '#5b2c12'); disc(g, x0 + q * 22, y0 + 23, 3, '#71391a'); g.globalAlpha = 1; } } g.restore(); }
  // a hard hat somebody hung on the tip and forgot
  g.save(); g.translate(-7, 3); g.rotate(-0.2); g.beginPath(); g.ellipse(0, 0, 27, 6, 0, 0, tau); g.fillStyle = '#b7830f'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke(); g.beginPath(); g.moveTo(-20, -1); g.quadraticCurveTo(-19, -25, 0, -25); g.quadraticCurveTo(19, -25, 20, -1); g.closePath(); g.fillStyle = fade(g, -16, -24, 16, 0, '#ffe27a', '#f0b41f', '#b07708'); g.fill(); g.stroke(); line(g, [[-6, -24], [-7, -3]], 'rgba(120,76,0,.55)', 2); line(g, [[6, -24], [7, -3]], 'rgba(120,76,0,.55)', 2); g.restore();
  // the plate
  const { x, y, r } = DIAL; disc(g, x + 3, y + 6, r + 7, 'rgba(0,0,0,.5)'); disc(g, x, y, r + 6, INK); disc(g, x, y, r + 4, fade(g, x - r, y - r, x + r, y + r, '#ffffff', '#cfc6ae', '#8f8468')); disc(g, x, y, r - 1, fade(g, x - r, y - r, x + r, y + r, '#fffaf0', '#f2e8d0', '#ddcfae')); g.beginPath(); g.arc(x, y, r - 1, 0, tau); g.strokeStyle = '#5d86b8'; g.lineWidth = 1.6; g.stroke();
  poly(g, [[x + 55, y - 65], [x + 66, y - 52], [x + 61, y - 50], [x + 57, y - 55], [x + 51, y - 59]], '#9b6a3a', INK, 1.5); line(g, [[x + 52, y - 59], [x + 42, y - 38], [x + 47, y - 26]], 'rgba(90,70,40,.55)', 1.1);
  // whose clock it is just now, on tape over the tape of the last one
  if (name) { g.font = plateFont(24); const w = Math.max(96, g.measureText(name.toUpperCase()).width + 30), k = Math.min(1, 250 / w); g.save(); g.translate(0, 375); g.scale(k, 1); g.rotate(0.03); box(g, -w / 2 - 8, -13, w + 12, 28, 0, '#bfae80'); g.restore(); g.save(); g.translate(0, 374); g.scale(k, 1); g.rotate(-0.022); poly(g, [[-w / 2, -14], [-w / 2 + 3, -6], [-w / 2 - 1, 2], [-w / 2 + 2, 15], [w / 2 - 2, 14], [w / 2 + 2, 5], [w / 2 - 1, -3], [w / 2 + 1, -15]], '#efe2b6', 'rgba(70,50,16,.75)', 1.2); g.fillStyle = '#2c1d0c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name.toUpperCase(), 0, 1); g.restore(); }
}
export function hole(g, i) { const x = doorX(i) - DOOR.w / 2, y = DOOR.y - DOOR.h; box(g, x, y, DOOR.w, DOOR.h, [4, 4, 0, 0], fade(g, 0, y, 0, DOOR.y, '#120a05', '#2b180a', '#5a3413')); }
// A door, open by v (0 shut, 1 wide): it swings towards us on its left edge, or its right one for the two on the right.
export function door(g, i, v) {
  const q = i < 3 ? 1 : -1, x = doorX(i) - q * DOOR.w / 2, y0 = DOOR.y - DOOR.h, a = clamp(v, 0, 1.15) * 1.95, w = DOOR.w * Math.cos(a) * q, s = 1 + 0.2 * Math.sin(a), cy = DOOR.y - DOOR.h * 0.45, at = (u, t) => [x + w * u, cy + (y0 + DOOR.h * t - cy) * (1 + (s - 1) * u)], col = a > Math.PI / 2 ? deep('#8a5a2e', 0.2) : deep(TEAM[i], 0.35 * Math.sin(a));
  poly(g, [at(0, 0), at(1, 0), at(1, 1), at(0, 1)], fade(g, ...at(0, 0), ...at(1, 1), light(col, 0.2), col, deep(col, 0.3)), INK, 2.2); if (a > Math.PI / 2) return;
  // painted with a brush too wide for it
  for (let k = 0; k < 4; k++) line(g, [at(0.14 + k * 0.23, 0.06 + 0.08 * noise(i + k)), at(0.16 + k * 0.23, 0.94 - 0.2 * noise(i * 3 + k))], k % 2 ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.13)', 2.4);
  line(g, [at(0.1, 0.5), at(0.9, 0.5)], 'rgba(20,8,0,.35)', 1.6); const [kx, ky] = at(0.82, 0.56); disc(g, kx, ky, 3.4, INK); disc(g, kx - 0.4, ky - 0.6, 2.4, '#e8c46a');
}

// ---------- the face ----------
// s: { colour, low, high, length, times: [{ min, broke }] }, minutes as numbers; hand: where the hand points now.
export function paintFace(g, s, hand0, grow = 1) {
  const { x, y, r } = DIAL, slice = (a, b, col) => { g.beginPath(); g.moveTo(x, y); g.arc(x, y, r - 3, angle(a), angle(b)); g.closePath(); g.fillStyle = col; g.fill(); };
  if (s?.length && s.length < FACE) { slice(s.length, FACE, 'rgba(70,56,36,.3)'); g.save(); g.beginPath(); g.moveTo(x, y); g.arc(x, y, r - 3, angle(s.length), angle(FACE)); g.closePath(); g.clip(); for (let k = -20; k < 20; k++) line(g, [[x + k * 9, y - r], [x + k * 9 + r, y + r]], 'rgba(60,44,24,.28)', 2); g.restore(); }
  if (s && s.high >= 0) { const mid = (s.low + s.high) / 2, half = ((s.high - s.low) / 2 + 0.3) * grow; slice(mid - half, mid + half, s.colour); for (const m of [mid - half, mid + half]) line(g, [[x, y], [x + (r - 3) * Math.cos(angle(m)), y + (r - 3) * Math.sin(angle(m))]], deep(s.colour, 0.45), 1.4); }
  for (let m = 0; m < FACE; m++) { const a = angle(m), big = m % 5 === 0; line(g, [[x + (r - 4) * Math.cos(a), y + (r - 4) * Math.sin(a)], [x + (r - (big ? 14 : 9)) * Math.cos(a), y + (r - (big ? 14 : 9)) * Math.sin(a)]], '#33241a', big ? 3 : 1.5); if (big) { g.save(); g.translate(x + (r - 27) * Math.cos(a), y + (r - 27) * Math.sin(a)); g.rotate((noise(m) - 0.5) * 0.2); g.fillStyle = '#33241a'; g.font = hand(23); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(m || FACE, 0, 2); g.restore(); } }
  // a pin for every episode he timed, stacked where they share a minute
  const stack = new Map(); for (const t of s?.times ?? []) { const k = Math.round(t.min * 4), n = stack.get(k) ?? 0; stack.set(k, n + 1); if (n < 5) pin(g, x + (r + 1 - n * 8.5) * Math.cos(angle(t.min)), y + (r + 1 - n * 8.5) * Math.sin(angle(t.min)), 4.2, t.broke ? '#e8e2d2' : '#d8322c'); }
  if (hand0 !== null) { const a = angle(hand0); g.save(); g.shadowColor = 'rgba(30,14,0,.5)'; g.shadowBlur = 5; g.shadowOffsetY = 4; spanner(g, x + 20 * Math.cos(a), y + 20 * Math.sin(a), 88, a, '#59636b'); g.restore(); }
  disc(g, x, y, 8.5, INK); disc(g, x, y, 6.8, fade(g, x - 6, y - 6, x + 6, y + 6, '#ffe9a8', '#c8932f', '#7a5210')); line(g, [[x - 4, y + 1.5], [x + 4, y - 1.5]], '#4a3006', 1.6);
}
export function pin(g, x, y, r, col) { disc(g, x + 1, y + 1.6, r, 'rgba(0,0,0,.4)'); disc(g, x, y, r, fade(g, x - r, y - r, x + r, y + r, light(col, 0.4), col, deep(col, 0.4))); disc(g, x - r * 0.35, y - r * 0.4, r * 0.28, 'rgba(255,255,255,.85)'); }

// ---------- under it: the two weights on their chains, and the pendulum ----------
export function paintWeights(g, pull = 0) {
  const chain = (x, l) => { for (let i = 0; i < l / 7; i++) { g.beginPath(); g.ellipse(x, 384 + i * 7, i % 2 ? 1.5 : 3, 4.4, 0, 0, tau); g.strokeStyle = INK; g.lineWidth = 3.2; g.stroke(); g.strokeStyle = '#c9a352'; g.lineWidth = 1.5; g.stroke(); } };
  chain(52, 30 + pull); chain(100, 50 - pull); spanner(g, 52, 384 + 30 + pull + 26, 58, Math.PI / 2, '#8f9aa1');
  // the other weight: a tin, still half full
  g.save(); g.translate(100, 384 + 50 - pull); box(g, -15, 2, 30, 37, 3, fade(g, -15, 0, 15, 0, '#f3f0e4', '#c9c4b2', '#807a68'), INK, 2.2); g.fillStyle = '#c23a2c'; g.fillRect(-14, 11, 28, 18); g.fillStyle = '#fff3d0'; g.font = plateFont(13); g.textAlign = 'center'; g.fillText('BEANS', 0, 25); line(g, [[-15, 3], [0, -4], [15, 3]], INK, 2); g.restore();
}
export function paintPendulum(g, swing = 0) {
  g.save(); g.translate(0, 378); g.rotate(swing); line(g, [[0, 0], [0, 78]], INK, 6); line(g, [[0, 0], [0, 78]], '#b98a4e', 3); disc(g, 0, 88, 20, INK); disc(g, 0, 88, 17.6, fade(g, -14, 74, 14, 102, '#ffe7a0', '#d39b32', '#7d5412')); for (let i = 0; i < 8; i++) { const a = i * tau / 8; line(g, [[17 * Math.cos(a), 88 + 17 * Math.sin(a)], [23 * Math.cos(a), 88 + 23 * Math.sin(a)]], INK, 7.5); line(g, [[15 * Math.cos(a), 88 + 15 * Math.sin(a)], [22 * Math.cos(a), 88 + 22 * Math.sin(a)]], '#c18b2a', 4.4); } disc(g, 0, 88, 6, INK); g.restore();
}

// ---------- what it hangs from, one way for each stage of the base ----------
export const HANGERS = [
  g => { line(g, [[-70, 60], [0, -34], [70, 60]], '#241408', 9); line(g, [[-70, 60], [0, -34], [70, 60]], '#c7a468', 5.5); for (let i = 1; i < 9; i++) for (const q of [-1, 1]) line(g, [[q * i * 7.5, -34 + i * 10], [q * (i * 7.5 + 4), -31 + i * 10]], 'rgba(80,50,16,.7)', 2); disc(g, 0, -36, 9, INK); disc(g, -1, -38, 6.5, '#a9b0b4'); }, // a rope on a nail in the rock
  g => { box(g, -170, 70, 340, 250, 8, fade(g, 0, 70, 0, 320, '#59615a', '#363d38'), '#0f1311', 5); for (const x of [-158, 158]) for (const y of [84, 306]) screw(g, x, y, 7, x); for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(0, -40 + i * 11, i % 2 ? 3 : 6.5, 8.5, 0, 0, tau); g.strokeStyle = '#0f1311'; g.lineWidth = 7; g.stroke(); g.strokeStyle = '#cfd8dc'; g.lineWidth = 3.4; g.stroke(); } }, // a chain, and a plate so that it stops scratching the wall
  g => { g.save(); g.beginPath(); g.roundRect(-176, 58, 352, 40, 5); g.clip(); g.fillStyle = '#f0c022'; g.fillRect(-180, 50, 360, 60); for (let i = -7; i < 8; i++) poly(g, [[i * 40, 110], [i * 40 + 20, 110], [i * 40 + 58, 50], [i * 40 + 38, 50]], '#1b1d20'); g.restore(); box(g, -176, 58, 352, 40, 5, null, '#0d1116', 5); line(g, [[0, 60], [0, -40]], '#0d1116', 22); line(g, [[0, 60], [0, -40]], '#b8c4cc', 13); for (const x of [-160, 160]) screw(g, x, 78, 9, x); }, // a girder, bolted on properly
  g => { box(g, -190, -34, 380, 430, 26, 'rgba(120,214,255,.16)', '#8feaff', 5); line(g, [[-176, -20], [-60, -20]], 'rgba(255,255,255,.8)', 5); for (const x of [-168, 168]) for (const y of [-10, 374]) { glow(g, x, y, 26, '#7ee8ff', 0.7); disc(g, x, y, 7, '#e9fdff'); } }, // behind glass, like a thing in a museum
  g => { glow(g, 0, 40, 250, '#bff4ff', 0.5); for (const q of [-1, 1]) { box(g, q * 178 - 15, 180, 30, 74, 12, fade(g, q * 178 - 15, 0, q * 178 + 15, 0, '#ffffff', '#c3d0d8', '#7d8d97'), '#27323a', 4); disc(g, q * 178, 204, 7, '#e63c2c'); g.beginPath(); g.ellipse(q * 178, 264, 12, 26, 0, 0, tau); g.fillStyle = 'rgba(126,232,255,.6)'; g.fill(); g.beginPath(); g.ellipse(q * 178, 258, 6, 15, 0, 0, tau); g.fillStyle = '#fff'; g.fill(); line(g, [[q * 164, 214], [q * 146, 214]], '#27323a', 10); line(g, [[q * 164, 214], [q * 146, 214]], '#c3d0d8', 5); } }, // two little engines hold it up
];
