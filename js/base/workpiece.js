// The part of the season being watched, being built in the hangar: the same piece at the same step as on the workbench
// (js/partwork.js). In the cave and the workshop a mechanic works on it at a trestle, on the assembly line a robot arm holds
// it, and later it hangs in a beam of light. Every logged episode moves it on, and the workbench shows the job close up.
import { clamp, lerp, tau, noise, frac, rgba, light, deep, fade, line, poly, disc, glow, ease, moving, wake, allFloors, isWide } from './engine.js';
import { mood, planks, blot, hazard } from './props.js';
import { weld } from './stages.js';
import { person } from './puppet.js';
import { napping } from './rest.js';
import { day } from './day.js';
import { piece, drawPiece, jobOf, workPoint, onPiece, layOut } from '../partwork.js';

onPiece(() => { for (const f of allFloors()) f.dirty = true; wake(); });
const shown = new Map();
// The piece as a picture with whatever its sketch is drawn on: a slate, a blueprint, or thin air. { pic, w, h } or null.
export function current(work, stage) {
  const p = work && piece(work.n); if (!p) return null; const job = jobOf(work.watched, work.episodes), key = [work.n, work.watched, stage].join();
  if (!shown.has(key)) {
    if (shown.size > 6) shown.clear(); const m = 14, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = p.w + m * 2; c.height = p.h + m * 2;
    if (job.step < 2 && stage < 3) { const col = stage === 2 ? ['#2a5fa6', '#1a3f78'] : ['#3a4a44', '#1f2a26']; g.fillStyle = fade(g, 0, 0, c.width, c.height, ...col); g.fillRect(3, 3, c.width - 6, c.height - 6); g.strokeStyle = stage === 0 ? '#8a6238' : '#c3ccd4'; g.lineWidth = 7; g.strokeRect(4, 4, c.width - 8, c.height - 8); if (stage === 2) for (let i = 1; i < 12; i++) { line(g, [[i * c.width / 12, 8], [i * c.width / 12, c.height - 8]], 'rgba(255,255,255,.12)', 1.5); line(g, [[8, i * c.height / 12], [c.width - 8, i * c.height / 12]], 'rgba(255,255,255,.12)', 1.5); } }
    if (stage > 2) { const [solo, s] = [document.createElement('canvas')].map(q => [q, q.getContext('2d')])[0]; solo.width = c.width; solo.height = c.height; drawPiece(s, p, job, m, m, p.w, p.h, true); g.shadowColor = stage > 3 ? '#ffe2a0' : '#6fe6ff'; g.shadowBlur = 11; g.drawImage(solo, 0, 0); } else drawPiece(g, p, job, m, m, p.w, p.h, true); shown.set(key, { pic: c, w: c.width, h: c.height, m });
  }
  return shown.get(key);
}
// What a job looks like at the spot (x, y) where it is done, k pixels to a unit: the tool with its tip there, held toward
// (dx, dy), and what it throws off. on: 0 to 1, how hard it is at it.
const mist = (c, x, y, k, t, on, col) => { for (let i = 0; i < 9; i++) { const u = frac(t * 0.8 + i / 9), a = -2.6 + 2 * noise(i), r = (4 + 22 * u) * k; disc(c, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, (2 + 6 * u) * k, rgba(col, 0.26 * on * (1 - u))); } };
const sparks = (c, x, y, k, t, on, n, dir) => { for (let i = 0; i < n; i++) { const u = frac(t * (1.4 + 0.6 * noise(i)) + noise(i * 3.7)), v = (dir * (18 + 34 * noise(i + 2)) + 10 * (noise(i + 5) - 0.5)) * k, px = x + v * u, py = y + (-16 * noise(i + 8) * u + 46 * u * u) * k; line(c, [[px, py], [px - v * 0.07, py - (1 + 4 * u) * k]], rgba(i % 3 ? '#ffc35a' : '#fff4d0', on * (1 - u)), 1.3 * Math.max(0.7, k)); } };
export function atWork(c, step, stage, x, y, k, t, on, { dx = 1, dy = 0.55, col = '#d8332c', bare = false } = {}) {
  const l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, P = (a, b = 0) => [x + (ux * a - uy * b) * k, y + (uy * a + ux * b) * k];
  if (stage > 2 && !bare) { // light does the work now, from an emitter overhead
    c.save(); c.globalCompositeOperation = 'lighter'; const hue = step === 4 ? col : step > 1 ? '#ffd9a0' : '#6fe6ff'; for (const [w, a] of [[5, 0.2], [1.6, 0.9]]) line(c, [[x + 16 * k, y - 60 * k], [x, y]], rgba(hue, a * on), w * k); glow(c, x, y, 16 * k, hue, 0.8 * on); c.restore();
  } else if (!bare) {
    const steel = '#c3ccd4';
    if (step === 0) line(c, [P(0), P(11)], '#fffbe8', 3.4 * k);
    else if (step === 1) { line(c, [P(3), P(27)], stage ? '#c23a2c' : '#9a6a3c', 3.4 * k); poly(c, [P(-1, -7), P(6, -7), P(6, 7), P(-1, 7)], '#6b757e', '#14171b', 1); }
    else if (step === 2 && !stage) { poly(c, [P(-6, -2), P(26, -6), P(26, 3), P(-6, 2)], steel, '#14171b', 1); poly(c, [P(25, -7), P(35, -6), P(35, 5), P(25, 4)], '#9a6a3c', '#14171b', 1); }
    else if (step === 2) { const q = P(6); disc(c, ...q, 7 * k, '#7d8790'); disc(c, ...q, 3 * k, '#2b3138'); line(c, [P(9), P(26)], '#e0a52c', 6 * k); }
    else if (step === 3) { line(c, [P(2), P(12)], '#c8a45a', 3 * k); line(c, [P(12), P(27)], '#2f3840', 5 * k); }
    else if (!stage) { line(c, [P(8), P(28)], '#a3753f', 3 * k); poly(c, [P(8, -5), P(11, -5), P(11, 5), P(8, 5)], '#b9c2ca'); poly(c, [P(0, -4), P(8, -5), P(8, 5), P(0, 4)], col); }
    else { poly(c, [P(5, -3), P(20, -4), P(20, 4), P(5, 3)], steel, '#14171b', 1); line(c, [P(17, 3), P(24, 14)], '#2f3840', 4.5 * k); disc(c, ...P(13, -8), 5 * k, col); }
  }
  if (on <= 0.02) return;
  if (step === 0) for (let i = 0; i < 5; i++) { const u = frac(t * 0.7 + i / 5); disc(c, x + (noise(i) - 0.5) * 9 * k, y + 20 * u * k, 1 * k, rgba('#fffbe8', 0.6 * on * (1 - u))); }
  else if (step === 1) { const u = frac(t * 1.5); if (u < 0.3) sparks(c, x, y, k, u * 1.6, on * (1 - u / 0.3), 8, noise(Math.floor(t * 1.5)) > 0.5 ? 1 : -1); }
  else if (step === 2) sparks(c, x, y, k, t, on, stage ? 20 : 8, ux > 0 ? -1 : 1); else if (step === 3) weld(c, x, y, on * (0.8 + 0.2 * Math.sin(t * 2.1)), t, 0, 0.55 * k); else mist(c, x, y, k, t, on * (stage ? 1 : 0.35), col);
}
const PAINT = ['#d8332c', '#2f6fd0', '#e9eef2'], paintOf = n => PAINT[n % 3];
// Somebody is at it for a while, then stands back and looks.
const turn = t => { const q = frac(t / 11) * 11; return [ease(clamp(q / 0.7, 0, 1)) * (1 - ease(clamp((q - 7.4) / 0.6, 0, 1))), q]; };
const POSES = [
  t => ({ armL: 1.75 + 0.42 * Math.sin(t * 2.2), foreL: 0.35 + 0.3 * Math.sin(t * 3.1), armR: 0.25, foreR: 0.9, head: 0.06 * Math.sin(t * 2.2), chest: -0.06 }),
  t => { const u = frac(t * 1.5), up = u < 0.12 ? 1 - u / 0.12 : u < 0.3 ? 0 : ease((u - 0.3) / 0.7); return { armL: lerp(1.35, 2.5, up), foreL: lerp(0.15, 1.0, up), armR: 1.1, foreR: 0.4, chest: lerp(-0.18, 0.06, up), head: -0.08, legL: 0.22, legR: -0.2, footR: 0.18 }; },
  t => ({ armL: 1.25 + 0.16 * Math.sin(t * 5), foreL: 0.4 - 0.24 * Math.sin(t * 5), armR: 1.05 + 0.1 * Math.sin(t * 5), foreR: 0.6, chest: -0.16 + 0.04 * Math.sin(t * 5), head: -0.1, legL: 0.24, legR: -0.22, footR: 0.2 }),
  t => ({ armL: 1.42 + 0.06 * Math.sin(t * 1.3), foreL: 0.35 + 0.08 * Math.sin(t * 1.9), armR: 1.1, foreR: 0.7, chest: -0.13, head: -0.16, legL: 0.12, legR: -0.12 }),
  t => ({ armL: 1.6 + 0.5 * Math.sin(t * 1.9), foreL: 0.3 + 0.14 * Math.sin(t * 1.9 + 0.8), armR: 0.4, foreR: 1.1, chest: -0.05, head: 0.05 * Math.sin(t * 1.9) }),
];
const LOOK = { armL: -0.1, foreL: 0.35, armR: 0.75, foreR: 2.0, head: 0.08, chest: 0.05 };

// The trestle of the cave and the workshop, the piece leaning on it and the mechanic it was given to.
export function trestle(c, e, h, stage, off) {
  const { era, R, full, st } = h, p = current(st.work, stage); if (!st.work || treeUp()) return; const x = full ? R.x + R.h * (stage ? 0.64 : 0.6) : R.x - R.h * 0.285, z = full ? 44 : -4, k = full ? 1 : 0.8, y0 = full ? 0 : 6, tall = full ? 74 : 62, W = 104 * k, H = 92 * k, top = 34 * k;
  blot(c, e, x, y0, z, 66 * k, 0.5);
  e.layer(c, 'trestle', z, [x - W / 2 - 14, y0, x + W / 2 + 14, y0 + top + H + 8], g => { g.translate(0, -y0); const wood = '#94693c', col = stage ? era.trim : wood; for (const s of [-1, 1]) { line(g, [[x + s * W * 0.3, -top - H * 0.8], [x + s * W * 0.46, 0]], deep(col, 0.5), 7 * k); line(g, [[x + s * W * 0.3, -top - H * 0.8], [x + s * W * 0.46, 0]], light(col, 0.12), 4.4 * k); } if (stage) { g.fillStyle = fade(g, 0, -top, 0, -top + 9 * k, light(era.steel, 0.4), deep(era.steel, 0.3)); g.fillRect(x - W * 0.52, -top, W * 1.04, 8 * k); hazard(g, x - W * 0.52, -top + 3 * k, W * 1.04, 5 * k, era.floorLine); } else planks(g, x - W * 0.54, -top, W * 1.08, 9 * k, 1, wood, 5, true); line(g, [[x - W * 0.3, -top - H * 0.8], [x + W * 0.3, -top - H * 0.8]], deep(col, 0.2), 5 * k); });
  const s = e.s(z), X = e.X(x, z), Y = e.Y(y0 + top, z); let box = [X - W * 0.4 * s, Y - H * 0.8 * s, W * 0.8 * s, H * 0.8 * s];
  if (p) { const q = Math.min(W * s / p.w, H * s / p.h, 0.62 * s); box = [X - p.w * q / 2, Y - p.h * q, p.w * q, p.h * q]; c.drawImage(p.pic, ...box); }
  if (off || napping() || mood.up < 0.3) return;
  const job = jobOf(st.work.watched, st.work.episodes), [on] = e.still ? [1] : turn(e.t), [px] = workPoint(job), u = tall * s / 185, fx = clamp(box[0] + box[2] * px + 27 * tall / 74 * s, X - W * 0.1 * s, X + W * 0.62 * s) + (1 - on) * 9 * s, fy = e.Y(y0, z - 8) + 2;
  const t = e.still ? 2.1 : e.t, a = POSES[job.step](t), pose = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(LOOK)])) pose[key] = lerp(LOOK[key] || 0, a[key] || 0, on);
  c.save(); c.globalAlpha *= 0.4; c.beginPath(); c.ellipse(fx, fy, 17 * s * tall / 74, 4 * s, 0, 0, tau); c.fillStyle = '#000'; c.fill(); c.restore();
  const who = person(c, era.sheet + '1', fx, fy, u, pose, { side: 1 }); if (!who) return; const [hx, hy] = who.near, kk = s * tall / 74 * 0.62;
  atWork(c, job.step, stage, hx - 20 * kk, hy - (job.step === 1 ? 6 : 9) * kk, kk, t, e.still ? 0.5 : on, { col: paintOf(st.work.n) });
}
// From the control room on the piece hangs in a beam of light over an emitter in the floor.
export function floating(c, e, h, stage) {
  const { R, era, grow, st, full, half } = h, a = clamp((grow - 0.5) * 2, 0, 1), x = full ? R.x + R.h * 0.62 : half * 0.53, z = full ? 150 : 190, s = e.s(z), X = e.X(x, z), Y = e.Y(0, z), H = h.top * (full ? 0.5 : 0.42) * s, hue = stage > 3 ? '#ffe2a0' : era.accent;
  c.save(); c.globalCompositeOperation = 'lighter'; poly(c, [[X - 26 * s, Y], [X + 26 * s, Y], [X + 66 * s, Y - H], [X - 66 * s, Y - H]], fade(c, 0, Y, 0, Y - H, rgba(hue, 0.5 * a), rgba(hue, 0.14 * a), rgba(hue, 0))); c.restore();
  e.layer(c, 'emit', z, [x - 44, 0, x + 44, 24], g => { poly(g, [[x - 42, 0], [x - 34, -16], [x + 34, -16], [x + 42, 0]], fade(g, x - 40, 0, x + 40, 0, '#dfe8ff', era.steel, deep(era.steel, 0.5))); g.fillStyle = era.lampHot; g.fillRect(x - 28, -19, 56, 4); });
  const p = current(st.work, stage); if (!p) return; const job = jobOf(st.work.watched, st.work.episodes), k = Math.min((full ? 158 : 100) / p.w, (full ? 124 : 92) / p.h, 0.8) * s, bob = e.still ? 0 : 4 * Math.sin(e.t * 0.9), w = p.w * k, hh = p.h * k, cy = Y - H * (treeUp() ? full ? 0.98 : 0.86 : full ? 0.66 : 0.6) + bob, ring = q => { c.beginPath(); c.ellipse(X, cy + Math.sin((e.still ? 1 : e.t) * 0.7) * hh * 0.5, Math.max(w, hh) * 0.62, 9 * s, 0, q ? 0 : Math.PI, q ? Math.PI : tau); for (const [l, o] of [[6, 0.25], [2, 0.95]]) { c.strokeStyle = rgba(hue, o * a); c.lineWidth = l * s; c.stroke(); } };
  if (stage > 3) ring(0); c.save(); c.globalAlpha *= a; c.drawImage(p.pic, X - w / 2, cy - hh / 2, w, hh); c.restore(); if (stage > 3) ring(1);
  const [on] = e.still ? [0.6] : turn(e.t), [px, py] = workPoint(job, e.t); atWork(c, job.step, stage, X - w / 2 + w * px, cy - hh / 2 + hh * py, s * 0.9, e.t, on * a, { col: paintOf(st.work.n) });
}
// On the assembly line the arm holds it out, and the work shows on it.
export function onArm(c, e, st, x, y, k) { const job = jobOf(st.work.watched, st.work.episodes), [on] = e.still ? [0.6] : turn(e.t), [px, py] = workPoint(job, e.t); atWork(c, job.step, 2, x + (px - 0.5) * 70 * k, y + py * 52 * k, k, e.t, on, { bare: true, col: paintOf(st.work.n) }); }
// While the holiday tree (or on a phone Halloween's skeleton) stands where the trestle does, the piece itself hangs from the hoist.
export const treeUp = () => !!day.up?.has('tree') || !!day.up?.has('spooky') && !isWide();
// Plate and beams on a hook: what the hoist and the crane carry.
export function stock(c, y, k = 1, st = null) {
  const p = st?.work && treeUp() ? current(st.work, st.stage) : null; if (p) { const q = Math.min(112 / p.w, 92 / p.h, 0.7) * k, w = p.w * q; for (const s of [-1, 1]) line(c, [[0, y], [s * w * 0.4, y + 24 * k]], '#1a1d22', 1.8 * k); c.drawImage(p.pic, -w / 2, y + 20 * k, w, p.h * q); return; }
  for (const q of [-1, 1]) line(c, [[0, y], [q * 34 * k, y + 22 * k]], '#1a1d22', 1.8 * k); for (let i = 0; i < 3; i++) { const Y = y + (22 + i * 9) * k, w = (88 - i * 8) * k; c.fillStyle = fade(c, 0, Y, 0, Y + 8 * k, '#a7aeb4', '#6d747a', '#3d4348'); c.fillRect(-w / 2, Y, w, 7.6 * k); c.fillStyle = 'rgba(160,86,40,.35)'; c.fillRect(-w * (0.4 - 0.2 * i), Y + 2 * k, w * 0.3, 4 * k); } }

// ---------- the workbench, close up ----------
let run = 0;
// Plays the job of one episode on the workbench: the piece goes from where it was to where it is, with the tool on it.
export function closeUp(from, work, stage, seconds = 4.6) {
  const pic = document.querySelector('#tray canvas'), p = work && piece(work.n); if (!pic || !p || !moving() || !work.episodes) return; const mine = ++run, t0 = performance.now(), g = pic.getContext('2d'), dpr = pic.width / Math.max(1, pic.clientWidth);
  (function draw() {
    const t = (performance.now() - t0) / 1000, over = t >= seconds || !moving() || !pic.isConnected; if (mine !== run) return; const at = over ? work.watched : lerp(from, work.watched, ease(clamp((t - 0.3) / (seconds - 1.2), 0, 1))), job = jobOf(at, work.episodes), box = layOut(g, p, pic, job);
    if (over) return; const [px, py] = workPoint(job, t), on = ease(clamp(t / 0.4, 0, 1)) * (1 - ease(clamp((t - seconds + 0.7) / 0.5, 0, 1))), away = (1 - on) * 26 * dpr;
    atWork(g, job.step, stage, box[0] + box[2] * px + away, box[1] + box[3] * py + away * 0.6, dpr * 0.9, t, on, { col: paintOf(work.n) }); requestAnimationFrame(draw);
  })();
}
