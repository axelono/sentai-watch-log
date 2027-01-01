// The two boards on the wall of the crew room (Axel, 2026-12-28: "i prefer their own board, an issue i have with the wall is
// how much the photos take up space ... that could also get a board"): cork for the photos, and a wooden one with a slot for
// the medal of each of the 42 seasons, all there from day one. js/room.js hangs them; what is pinned or locked on them is
// laid out here. Both hang from the pipe under the ceiling. Like everything in the room they are painted from the floor up.
import { tau, noise, rgba, light, deep, fade, line, poly, disc, glow, clamp } from './base/engine.js';
import { planks, rivet, flatFont } from './base/props.js';
import { LOOK } from './room-art.js';
import { away, cast } from './room-wall.js';
import { TEAM } from './clock-art.js';
import { drawMedal } from './medals.js';

const INK = '#17100b', PIPE = 62; // how far under the ceiling the pipe runs

// ---------- what holds them together, and up ----------
const EDGE = [11, 9, 9, 7, 8];
function frame(g, stage, x, y, w, h) {
  const t = EDGE[stage], era = LOOK[stage], sides = [[x, y, w, t], [x, y + h - t, w, t], [x, y, t, h], [x + w - t, y, t, h]], col = ['#8a5c38', '#a5835a', '#a9bccb', '#4a5fae', '#f4f7f8'][stage];
  sides.forEach(([a, b, c, d], i) => {
    const flat = i < 2; if (stage < 2) planks(g, a, b, c, d, 1, col, i * 7 + 3, flat); else { g.fillStyle = flat ? fade(g, 0, b, 0, b + d, light(col, 0.4), col, deep(col, 0.38)) : fade(g, a, 0, a + c, 0, light(col, 0.4), col, deep(col, 0.38)); g.fillRect(a, b, c, d); }
    if (stage === 2) for (let q = 0, n = Math.round((flat ? c : d) / 34); q <= n; q++) rivet(g, flat ? a + 5 + (c - 10) * q / n : a + c / 2, flat ? b + d / 2 : b + 5 + (d - 10) * q / n, 1.7, '#8ea2b1');
  });
  g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x, y, w, h); g.lineWidth = 1.5; g.strokeRect(x + t, y + t, w - 2 * t, h - 2 * t);
  for (const a of [x + t / 2, x + w - t / 2]) for (const b of [y + t / 2, y + h - t / 2]) {
    if (!stage) for (const s of [-1, 1]) for (let q = -1; q < 2; q++) { const o = q * 3.4; line(g, [[a - 7.5 + o, b - 7.5 * s], [a + 7.5 + o, b + 7.5 * s]], '#2a1b0c', 3.6); line(g, [[a - 7.5 + o, b - 7.5 * s], [a + 7.5 + o, b + 7.5 * s]], '#c79f68', 2.2); } // tied at the corners
    if (stage === 1) { disc(g, a + 0.8, b + 1, 2.6, 'rgba(0,0,0,.5)'); disc(g, a, b, 2.2, '#b9b2a0', INK, 0.9); }
    if (stage === 4) disc(g, a, b, 2, '#c3ccd2', INK, 0.9);
  }
  if (stage === 3) { g.strokeStyle = rgba(era.accent, 0.95); g.lineWidth = 1.8; g.strokeRect(x + t + 1.5, y + t + 1.5, w - 2 * t - 3, h - 2 * t - 3); }
  if (stage === 4) { g.strokeStyle = era.trim; g.lineWidth = 1.8; g.strokeRect(x + 3, y + 3, w - 6, h - 6); }
}
// Slung over the pipe at the top of the wall: rope, rope again, chain, steel rod, a white strap.
function hanger(g, stage, x, top, high) {
  const y = -high + PIPE, pull = (col, w) => { line(g, [[x, y], [x, top + 5]], INK, w + 2); line(g, [[x, y], [x, top + 5]], col, w); };
  if (stage < 2) { pull('#b8925a', 3); for (let q = y + 4; q < top + 4; q += 4.5) line(g, [[x - 1.5, q + 1.4], [x + 1.5, q - 1.2]], 'rgba(70,42,16,.8)', 1); for (const q of [-4, 0, 4]) { line(g, [[x + q, y - 5], [x + q, y + 5]], '#2a1b0c', 4.6); line(g, [[x + q, y - 5], [x + q, y + 5]], '#c79f68', 3); } }
  else if (stage === 2) { for (let q = y + 4, i = 0; q < top + 4; q += 6.4, i++) { g.beginPath(); g.ellipse(x, q, i % 2 ? 1.5 : 3.1, 4.6, 0, 0, tau); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); g.strokeStyle = '#c3d0da'; g.lineWidth = 1.5; g.stroke(); } }
  else pull(stage === 3 ? '#8ea2dc' : '#eef3f5', stage === 3 ? 2.2 : 4);
  if (stage > 1) { g.fillStyle = INK; g.fillRect(x - 6, y - 7, 12, 14); g.fillStyle = fade(g, 0, y - 6, 0, y + 6, '#dfe7ec', '#8796a1', '#55626c'); g.fillRect(x - 4.6, y - 5.6, 9.2, 11.2); }
  const ring = ['#9a938a', '#b9b2a0', '#c3d0da', '#8ea2dc', '#c3ccd2'][stage]; g.beginPath(); g.arc(x, top + 4, 4, 0, tau); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); g.strokeStyle = ring; g.lineWidth = 2; g.stroke();
}
// The board's shadow, its hangers, then whatever face paints, and the frame round it. b: { x, y, w, h }, y from the ceiling.
function board(g, stage, b, high, lamps, face) {
  const y = b.y - high, t = EDGE[stage]; cast(g, c => c.fillRect(b.x, y, b.w, b.h), [b.x, y, b.w, b.h], 0, 0, away(b.x + b.w / 2, b.y + b.h / 2, 11, lamps), 0.72);
  g.save(); g.beginPath(); g.rect(b.x + 1, y + 1, b.w - 2, b.h - 2); g.clip(); face(b.x + t, y + t, b.w - 2 * t, b.h - 2 * t);
  // the frame stands over it, so its edge throws a shadow at the top and on the side away from the lamp
  const lx = lamps.length ? lamps.reduce((p, q) => Math.abs(q - b.x - b.w / 2) < Math.abs(p - b.x - b.w / 2) ? q : p) : b.x, left = lx < b.x + b.w / 2; g.fillStyle = fade(g, 0, y + t, 0, y + t + 11, 'rgba(14,6,2,.6)', 'rgba(14,6,2,0)'); g.fillRect(b.x, y + t, b.w, 11); const e = left ? b.x + t : b.x + b.w - t; g.fillStyle = fade(g, e, 0, e + (left ? 7 : -7), 0, 'rgba(14,6,2,.5)', 'rgba(14,6,2,0)'); g.fillRect(left ? e : e - 7, y, 7, b.h); g.restore();
  frame(g, stage, b.x, y, b.w, b.h); for (const u of [0.17, 0.83]) hanger(g, stage, b.x + b.w * u, y, high);
}

// ---------- the photos' ----------
export function paintCork(g, stage, b, high, lamps) {
  board(g, stage, b, high, lamps, (x, y, w, h) => {
    g.fillStyle = fade(g, x, y, x + w, y + h, '#cfa067', '#bd8b52', '#a97641'); g.fillRect(x - 1, y - 1, w + 2, h + 2); const n = Math.round(w * h / 17);
    for (let i = 0; i < n; i++) { const a = x + w * noise(i * 1.7 + 3), c = y + h * noise(i * 2.3 + 11), r = 0.7 + 2.3 * noise(i * 3.1) ** 2; g.fillStyle = ['rgba(84,46,16,.42)', 'rgba(255,226,172,.4)', 'rgba(122,72,30,.4)'][i % 3]; g.beginPath(); g.ellipse(a, c, r * 1.35, r * 0.8, i, 0, tau); g.fill(); }
    for (let i = 0; i < 26; i++) disc(g, x + w * noise(i * 5 + 2), y + h * noise(i * 7 + 1), 0.9, 'rgba(40,18,6,.75)'); // where a pin was
    for (let i = 0; i < 5; i++) pin(g, x + 11 + i * 9 + 3 * noise(i), y + h - 9 - 5 * noise(i * 3), 3.1, TEAM[i]); // and the ones left over
  });
}
function pin(g, x, y, r, col) { g.beginPath(); g.ellipse(x + r * 0.9, y + r * 1.1, r, r * 0.8, 0, 0, tau); g.fillStyle = 'rgba(20,8,2,.5)'; g.fill(); disc(g, x, y, r, fade(g, x - r, y - r, x + r, y + r, light(col, 0.45), col, deep(col, 0.4)), INK, 0.9); disc(g, x - r * 0.35, y - r * 0.4, r * 0.28, '#fff'); }
// Where n prints go on it: the oldest top left, each newer one pinned over the last, so what shows of an old photo is its
// top and its pin, and the newest lies whole at the end. They only get smaller when there is no other way to fit them.
// Returns the scale of a print (156 by 137 at 1) and a place for each, the oldest first, from the board's corner.
export function pinned(n, b, stage) {
  const pad = EDGE[stage] + 5, W = b.w - 2 * pad, H = b.h - 2 * pad, CROWD = 0.5; let s = 0.54, cols = 1, rows = 1;
  for (; s > 0.2; s -= 0.01) { const w = 156 * s, h = 137 * s, most = 1 + Math.floor((W - w) / (w * CROWD)), deepest = 1 + Math.floor((H - h) / (h * CROWD)); if (most < 1 || deepest < 1) continue; cols = clamp(Math.round(Math.sqrt(n * (W / H) * (h / w))), 1, most); rows = Math.ceil(n / cols); while (rows > deepest && cols < most) rows = Math.ceil(n / ++cols); if (rows <= deepest) break; }
  const w = 156 * s, h = 137 * s, dx = cols > 1 ? Math.min(w * 0.84, (W - w) / (cols - 1)) : 0, dy = rows > 1 ? Math.min(h * 0.8, (H - h) / (rows - 1)) : 0, x0 = pad + (W - w - dx * (cols - 1)) / 2;
  return { s, at: Array.from({ length: n }, (_, i) => { const c = i % cols, r = Math.floor(i / cols); return [clamp(x0 + c * dx + 7 * (noise(i * 3.3 + 1) - 0.5), pad - 2, b.w - pad - w + 2), clamp(pad + r * dy + (c % 2) * dy * 0.12 + 6 * (noise(i * 5.7 + 2) - 0.5), pad - 1, b.h - pad - h + 2)]; }) };
}

// ---------- the medals' ----------
export const MEDALS = 42; const PLATE = 30;
// The board that gives the slots the most room in w by h: how many go side by side, and how far apart they are.
export function medalBoard(x, y, w, h, stage) {
  const t = EDGE[stage], [cols, rows, p] = [[6, 7], [7, 6], [14, 3]].map(([c, r]) => [c, r, Math.min(45, (w - 2 * t - 10) / c, (h - 2 * t - PLATE - 10) / r)]).reduce((a, b) => b[2] > a[2] + 0.5 ? b : a); return { x, y, w: cols * p + 2 * t + 10, h: rows * p + 2 * t + PLATE + 10, cols, rows, p, t };
}
// The middle of slot i, from the board's corner. A medal is a disc of 0.36 p in it.
export const slotAt = (b, i) => [b.t + 5 + (i % b.cols + 0.5) * b.p, b.t + PLATE + 4 + (Math.floor(i / b.cols) + 0.5) * b.p];
// won: for each slot from the first, the id of the season whose medal is in it, or null. free: that one isn't held by its clips yet.
export function paintMedals(g, stage, b, high, lamps, won = [], free = -1) {
  board(g, stage, b, high, lamps, (x, y, w, h) => {
    const wood = '#7a4b2a', n = Math.round(h / 34); planks(g, x - 1, y - 1, w + 2, h + 2, n, wood, 23, true); for (let i = 0; i < 70; i++) { const a = x + w * noise(i * 2.1), c = y + h * noise(i * 4.7 + 1); line(g, [[a, c], [a + 9 + 26 * noise(i), c + 0.6]], i % 3 ? 'rgba(40,18,6,.28)' : 'rgba(255,214,160,.16)', 1); }
    const X = b.x, Y = b.y - high; plate(g, X + b.w / 2, Y + b.t + PLATE / 2 + 2);
    for (let i = 0; i < MEDALS; i++) { const [a, c] = slotAt(b, i); const fall = away(X + a, b.y + c, 5, lamps); slot(g, X + a, Y + c, b.p, i + 1, fall, won[i]); if (won[i]) { lay(g, X + a, Y + c, b.p, won[i], fall); if (i !== free) clips(g, X + a, Y + c, b.p, 1); } }
  });
}
function plate(g, x, y) {
  const w = 112, h = 21; g.save(); g.translate(x, y); g.rotate(-0.008); g.fillStyle = 'rgba(14,6,2,.55)'; g.fillRect(-w / 2 + 2, -h / 2 + 3, w, h); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 3); g.fillStyle = fade(g, -w / 2, -h / 2, w / 2, h / 2, '#f4dc98', '#cf9f48', '#e9c878', '#93681f'); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke(); for (const s of [-1, 1]) { disc(g, s * (w / 2 - 8), 0, 2.5, '#8f6a25', INK, 0.9); line(g, [[s * (w / 2 - 8) - 1.6, 1], [s * (w / 2 - 8) + 1.6, -1]], INK, 1); }
  g.font = flatFont(16); g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = '3px'; g.fillStyle = 'rgba(255,246,214,.8)'; g.fillText('MEDALS', 2, 2.2); g.fillStyle = '#4a300c'; g.fillText('MEDALS', 1.5, 1.2); g.restore();
}
// How large a medal is in it: js/medals.js draws them 100 units from the middle to the edge.
export const SIZE = 0.0046;
// A medal in its slot, with its shadow on the felt and the wood; clips() then holds it.
export function shade(g, x, y, p, id, [dx, dy]) { const k = p * SIZE, far = p * 0.55; cast(g, c => { c.scale(k, k); drawMedal(c, id, 0, true); }, [-far, -far, 2 * far, 2 * far], x, y, [dx * p / 80, dy * p / 80, p * 0.045], 0.72); }
export function lay(g, x, y, p, id, fall) { shade(g, x, y, p, id, fall); g.save(); g.translate(x, y); g.scale(p * SIZE, p * SIZE); drawMedal(g, id); g.restore(); }
// A round bed of felt sunk into the wood, with its number burnt into the bottom, and, as long as it is empty, two clips standing open.
export function slot(g, x, y, p, number, [dx, dy], taken) {
  const r = p * 0.39, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l; disc(g, x - ux * 0.9, y - uy * 0.9, r + 1.6, 'rgba(255,214,160,.34)'); disc(g, x + ux * 0.4, y + uy * 0.4, r + 1, 'rgba(18,8,3,.85)');
  g.save(); g.beginPath(); g.arc(x, y, r, 0, tau); g.clip(); g.fillStyle = '#3d1f24'; g.fillRect(x - r, y - r, 2 * r, 2 * r); const s = g.createRadialGradient(x + ux * r * 0.75, y + uy * r * 0.75, r * 0.2, x + ux * r * 0.4, y + uy * r * 0.4, r * 1.45); s.addColorStop(0, '#8a4a4c'); s.addColorStop(0.55, '#552a2f'); s.addColorStop(1, '#160a0c'); g.fillStyle = s; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  g.font = flatFont(p * 0.36); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(10,3,4,.7)'; g.fillText(number, x + 0.8, y + 1.9); g.fillStyle = '#d9a983'; g.fillText(number, x, y + 1); g.restore(); g.beginPath(); g.arc(x, y, r, 0, tau); g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke();
  if (!taken) clips(g, x, y, p, 0);
}
// The two clips, u from 0, standing open, to 1, turned in over the medal's rim.
export function clips(g, x, y, p, u) {
  for (const side of [-1, 1]) {
    const k = p / 45, l = k * (1 - 0.24 * u), bar = () => { g.beginPath(); g.roundRect(-2.2 * l, -7.5 * l, 4.4 * l, 10 * l, 2.2 * l); };
    g.save(); g.translate(x + side * p * 0.345, y - p * 0.345); g.save(); g.translate(0.9 * k, 1.5 * k); g.rotate(side * (0.78 + 3.14 * u)); bar(); g.fillStyle = 'rgba(14,6,2,.5)'; g.fill(); g.restore(); g.rotate(side * (0.78 + 3.14 * u));
    bar(); g.fillStyle = fade(g, -2.2 * l, 0, 2.2 * l, 0, '#fbe6a8', '#c8953a', '#7c5516'); g.fill(); g.strokeStyle = INK; g.lineWidth = 0.9; g.stroke(); line(g, [[-1 * l, -5.6 * l], [-1 * l, -2.2 * l]], 'rgba(255,255,240,.75)', 0.6 * l); disc(g, 0, 0, 1.15 * l, '#e9c878', '#5a3c10', 0.5 * l); line(g, [[-0.8 * l, 0.3 * l], [0.8 * l, -0.3 * l]], '#5a3c10', 0.45 * l); g.restore();
  }
}
