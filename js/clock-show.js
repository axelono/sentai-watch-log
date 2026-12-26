// What the roll call clock does when it goes off: five mechanics come out through the little doors, each on a plank on the end
// of a folding arm, do the worst roll call in the hangar with home-made coloured smoke, and get pulled back in. Everything is
// worked out from the time alone, like the small events (js/base/puppet.js). It leans on what he laughed at in Denziman: the
// names that are just things ("regular things with the word denzi behind it") and the stick that gets thrown out of frame and
// does nothing. No flashes: the smoke only grows, drifts and thins out.
import { clamp, lerp, tau, noise, light, deep, fade, line, poly, disc } from './base/engine.js';
import { sheet, plateFont } from './base/props.js';
import { person, posed, settle } from './base/puppet.js';
import { TEAM, DOOR, doorX, door, hole, spanner } from './clock-art.js';

const INK = '#1d1109', PI = Math.PI, at = (t, a, b) => clamp((t - a) / (b - a), 0, 1), smooth = v => v * v * (3 - 2 * v);
const spring = (u, k = 6.2, w = 10) => u <= 0 ? 0 : 1 - Math.exp(-k * u) * Math.cos(w * u);
const jolt = (t, t0, k = 5, w = 17) => t < t0 ? 0 : Math.exp(-k * (t - t0)) * Math.sin(w * (t - t0));

// When things happen, in seconds. Red goes first, the boss last.
const T = { red: 0.55, bucket: 3.5, sip: 6.2, stick: 9.2, boss: 11.9, all: 15.6, bonk: 17, cough: 18.1, home: 18.9 };
export const LASTS = 22.2, POSED = T.all + 0.9; // how long it takes, and when all five stand there
// Where the planks end up in front of the clock when there is room for them.
export const SPOTS = [262, 254, 266, 254, 262].map((y, i) => ({ x: (i - 2) * 75, y, tall: 122 }));
const HOME = [T.home + 0.45, T.home + 0.25, T.home, T.home + 0.8, T.home + 1.5], OPEN = [T.bucket, T.stick, T.red, T.sip, T.boss - 0.7], OUT = [T.bucket + 0.1, T.stick + 0.1, T.red + 0.1, T.sip + 0.1, T.boss];
const SAYS = [[T.red + 1, 1.7, 'Wrench!', 2], [T.bucket + 0.95, 1.7, 'Bucket!', 0], [T.sip + 2.35, 1.6, 'Mate!', 3], [T.stick + 1.3, 1.5, 'Stick!', 1], [T.boss + 1.35, 0.95, '…', 4], [T.boss + 2.45, 1.2, 'Boss!', 4], [T.all + 0.15, 2.2, 'Crew!', -1]];
// What is said at time t, for whoever listens instead of looking.
export const spoken = (t, denzi) => { const s = SAYS.findLast(([t0]) => t >= t0); return s ? [denzi, s[2]].filter(Boolean).join(' ') : ''; };

// ---------- how they stand ----------
const BENT = { chest: -0.35, head: 0.2, hips: 0.05, legL: 0.55, shinL: -0.95, footL: 0.35, legR: 0.35, shinR: -0.9, footR: 0.5, armL: 0.6, foreL: 0.5, armR: -0.5, foreR: 0.5 };
const WIND = { chest: 0.22, head: -0.1, legL: 0.3, shinL: -0.25, legR: -0.25, shinR: -0.35, armL: -1.5, foreL: 0.5, armR: 1.1, foreR: 0.6 };
const LUNGE = { chest: 0.02, head: 0.06, legL: 0.85, shinL: -0.95, footL: 0.1, legR: -0.62, shinR: -0.12, footR: 0.55 };
const HIPS = { chest: 0.1, head: 0.04, armL: -0.62, foreL: 1.55, armR: -0.5, foreR: 1.5, legL: 0.2, legR: -0.2, footL: -0.15, footR: 0.2 };
const CROSS = { chest: 0.05, head: -0.05, armL: 0.62, foreL: 1.72, armR: 0.5, foreR: 1.9, legL: 0.08, legR: -0.1 };
const COUGH = q => ({ chest: -0.42 - 0.16 * Math.sin(q * 13) ** 2, head: -0.2 - 0.2 * Math.sin(q * 13) ** 2, armL: 1.5 + 0.35 * Math.sin(q * 15), foreL: 1 + 0.55 * Math.sin(q * 15 + 1), armR: 0.7, foreR: 1.9, legL: 0.2, shinL: -0.35, legR: -0.1, shinR: -0.2 });
const YANK = { chest: -0.75, hips: -0.2, head: 0.35, armL: 1.7, foreL: 0.35, armR: 1.5, foreR: 0.5, legL: 1.05, shinL: -0.5, legR: 0.85, shinR: -0.7, footL: -0.3, footR: -0.3 }; // pulled back by the seat of the trousers
const ACTS = [
  // the one with the bucket: a perfect pose until it slips
  [[T.bucket, BENT, 0.2], [T.bucket + 0.5, { ...WIND, armL: -1.1, foreL: 0.1 }, 0.3], [T.bucket + 0.82, { ...LUNGE, armL: 3.05, foreL: 0.12, armR: -1.2, foreR: 0.4 }, 0.3], [T.bucket + 1.52, { chest: -0.2, head: -0.3, legL: 0.45, shinL: -0.85, legR: -0.3, shinR: -0.5, armL: 2.2, foreL: 0.7, armR: -1.3, foreR: 0.2 }, 0.14], [T.bucket + 1.8, q => ({ chest: 0.12 * Math.sin(q * 5), head: 0.1 * Math.sin(q * 5 - 0.8), legL: 0.25, shinL: -0.2, legR: -0.25, shinR: -0.1, armL: 1.45 + 0.35 * Math.sin(q * 6), foreL: 0.2, armR: 1.2 + 0.35 * Math.sin(q * 6 + 2), foreR: 0.3 }), 0.3],
    [T.sip + 0.6, { ...LUNGE, armL: 2.4, foreL: 0.2, armR: -1.1, foreR: 0.8 }, 0.45], [T.stick + 0.3, q => ({ ...HIPS, chest: 0.1 + 0.03 * Math.sin(q * 2.3) }), 0.5], [T.all - 0.2, WIND, 0.25], [T.all + 0.05, { ...LUNGE, armL: 2.35, foreL: 0.1, armR: -0.9, foreR: 0.1 }, 0.28],
    [T.bonk, { chest: -0.3, head: -0.45, legL: 0.6, shinL: -1.1, legR: 0.3, shinR: -1, armL: 1, foreL: 0.9, armR: 0.7, foreR: 1.1 }, 0.1], [T.bonk + 0.2, q => ({ chest: 0.16 * Math.sin(q * 6), hips: 0.08 * Math.sin(q * 6 + 1), head: 0.28 * Math.sin(q * 6 - 1), legL: 0.12, shinL: -0.25, legR: -0.08, shinR: -0.2, armL: 1.35, foreL: 0.95, armR: 1.25, foreR: 1.05 }), 0.3]],
  // the one with the stick: throws it with everything he has, and waits for it to do something
  [[T.stick, BENT, 0.2], [T.stick + 0.5, { chest: 0.38, head: -0.15, hips: 0.08, legL: 0.6, shinL: -0.4, legR: -0.35, shinR: -0.6, footR: 0.4, armL: -2.1, foreL: 0.5, armR: 1.5, foreR: 0.2 }, 0.45], [T.stick + 1.1, { ...LUNGE, chest: -0.42, head: 0.42, armL: 2.55, foreL: 0.05, armR: -1.3, foreR: 0.4 }, 0.2],
    [T.stick + 1.95, q => ({ chest: 0.16, head: 0.42 + 0.05 * Math.sin(q * 2), legL: 0.14, legR: -0.12, armL: 2.05, foreL: 1.45, armR: -0.5, foreR: 1.5 }), 0.5], [T.boss + 1.6, { chest: 0.05, head: -0.1, armL: 0.4, foreL: 0.5, armR: 0.3, foreR: 0.4 }, 0.5], [T.all - 0.2, WIND, 0.25], [T.all + 0.05, { ...LUNGE, legL: 0.3, shinL: -0.4, legR: -0.3, shinR: -0.2, armL: 2.6, foreL: 0.15, armR: 2.3, foreR: 0.2 }, 0.28],
    [T.bonk + 0.32, { chest: 0.15, head: 0.3, armL: 2.4, foreL: 0.3, armR: 0.4, foreR: 0.6, legL: 0.2, shinL: -0.3 }, 0.24], [T.bonk + 0.7, { ...HIPS, armL: 2.9, foreL: 0.1, chest: 0.12, head: 0.12 }, 0.3]],
  // the one with the wrench: too much of everything
  [[T.red, BENT, 0.2], [T.red + 0.42, WIND, 0.32], [T.red + 0.85, { ...LUNGE, armL: 2.6, foreL: 0.1, armR: -1.25, foreR: 0.7 }, 0.26], [T.red + 1.45, q => ({ chest: -0.2 - 0.3 * Math.sin(q * 5.2), hips: 0.12 * Math.sin(q * 5.2), head: 0.1, legL: 0.3 + 0.7 * Math.max(0, Math.sin(q * 5.2)), shinL: -0.4, legR: -0.1, shinR: -0.3, footR: 0.3, armL: 2.6 - tau * 2 * smooth(at(q, 0, 1.15)), foreL: 0.1, armR: 2.6 - tau * 2 * smooth(at(q, 0.08, 1.2)) , foreR: 0.1 }), 0.12], [T.red + 2.66, { armL: 2.6, foreL: 0.1, armR: 2.6, foreR: 0.1, chest: -0.1, legL: 0.3, shinL: -0.4 }, 0.001], [T.red + 2.7, HIPS, 0.4],
    [T.bucket + 1.7, { ...HIPS, chest: -0.12, head: -0.12 }, 0.4], [T.sip + 0.9, q => ({ ...HIPS, armL: 0.7 + 0.15 * Math.sin(q * 9), foreL: 1.9 + 0.2 * Math.sin(q * 9) }), 0.4], [T.sip + 2.4, HIPS, 0.4], [T.boss + 0.2, q => ({ chest: -0.1, head: -0.05, legL: 0.15, legR: -0.15, armL: 1.5, foreL: 0.5 + 0.75 * Math.sin(q * 8), armR: -0.5, foreR: 1.4 }), 0.4], [T.boss + 1.9, HIPS, 0.35], [T.all - 0.2, WIND, 0.25], [T.all + 0.05, { chest: 0.1, head: 0.15, legL: 0.42, shinL: -0.1, legR: -0.42, footL: -0.25, footR: 0.4, armL: 2.75, foreL: 0.05, armR: -2.75, foreR: -0.05 }, 0.28], [T.home - 0.55, { chest: 0.05, head: 0.02, armL: 1.95, foreL: 1.75, armR: 0, foreR: 0.1, legL: 0, legR: 0 }, 0.3]],
  // the one with the mate: not yet
  [[T.sip, { ...CROSS, armL: 1.15, foreL: 1.62, armR: -0.5, foreR: 1.5, head: 0.1 }, 0.1], [T.sip + 1.02, { chest: -0.06, head: 0.12, armL: 1.15, foreL: 1.62, armR: 0.2, foreR: 0.4 }, 0.18], [T.sip + 1.3, q => ({ chest: 0.12 * at(q, 0.1, 0.5), head: 0.2 * at(q, 0.1, 0.5) + 0.02 * Math.sin(q * 16), armL: 1.2, foreL: 1.72, armR: 1.75, foreR: 1.2 + 0.12 * Math.sin(q * 7) }), 0.28], [T.sip + 2.15, { ...LUNGE, armL: 2.75, foreL: 0.12, armR: -1.1, foreR: 0.9 }, 0.3], [T.sip + 3.4, q => ({ chest: 0.02, head: 0.05 + 0.03 * Math.sin(q * 2), armL: 1.12, foreL: 1.6, armR: -0.5, foreR: 1.5, legL: 0.1, legR: -0.1 }), 0.5],
    [T.boss + 0.7, { chest: -0.05, head: -0.05, armL: 0.7, foreL: 1.3, armR: 0.2, foreR: 0.3 }, 0.4], [T.all - 0.2, WIND, 0.25], [T.all + 0.05, { ...LUNGE, legL: 0.3, shinL: -0.4, legR: -0.3, shinR: -0.2, armL: 2.6, foreL: 0.15, armR: 2.3, foreR: 0.2 }, 0.28], [T.cough + 0.45, { chest: 0.08, head: 0.2, armL: 1.2, foreL: 1.72, armR: -0.5, foreR: 1.5 }, 0.4]],
  // the boss: would rather be anywhere else, and is better at it than all of them
  [[T.boss - 0.5, CROSS, 0.1], [T.boss + 1.1, { ...CROSS, chest: -0.16, head: -0.32 }, 0.5], [T.boss + 1.95, { ...BENT, armL: -1.2, foreL: 0.3, armR: -1.4 }, 0.24], [T.boss + 2.2, { chest: 0.1, head: 0.1, legL: 0.9, shinL: -1.5, legR: 0.5, shinR: -1.4, armL: 2.9, foreL: 0.1, armR: 2.7, foreR: 0.1 }, 0.16], [T.boss + 2.56, { chest: 0.1, head: 0.12, hips: 0.02, legL: 1.35, shinL: -1.4, footL: 0.05, legR: -0.28, shinR: -1.25, footR: 0.9, armL: 1.75, foreL: 0.05, armR: -1.75, foreR: -0.05 }, 0.2], [T.boss + 3.5, { ...CROSS, legL: 0.05, legR: -0.05 }, 0.45], [T.all - 0.2, WIND, 0.25], [T.all + 0.05, { ...LUNGE, armL: 2.35, foreL: 0.1, armR: -0.9, foreR: 0.1 }, 0.28], [T.cough + 0.35, { ...CROSS, head: -0.15 }, 0.4], [T.home + 0.75, { chest: -0.6, hips: -0.12, head: -0.25, armL: 0.15, armR: 0.15, foreL: 0.1, foreR: 0.1 }, 0.4], [T.home + 1.3, CROSS, 0.35]],
];
// Which way they look: 1 left, -1 right.
const TURNS = [[[0, -1]], [[0, -1]], [[0, 1], [T.bucket + 2, 1], [T.sip + 0.8, -1], [T.stick, 1], [T.boss + 0.1, -1], [T.all - 0.2, 1]], [[0, -1], [T.sip + 1.05, 1], [T.boss + 0.5, -1], [T.all - 0.2, 1]], [[0, 1], [T.boss + 2.2, -1], [T.boss + 2.3, 1], [T.boss + 2.4, -1], [T.boss + 2.5, 1]]];
const side = (i, t) => { let d = TURNS[i][0][1]; for (const [t0, q] of TURNS[i]) if (t >= t0) d = lerp(d, q, at(t, t0, t0 + (i === 4 ? 0.09 : 0.18))); return d; };
// The overalls each stage has, the closest to their colour.
const SUITS = { showa: '012', heisei: '102', reiwa: '012' }, LOOKS = ['showa', 'showa', 'heisei', 'reiwa', 'reiwa'];
export const bodyOf = (i, stage) => i === 3 ? 'b' : LOOKS[stage] + (i === 4 ? 'o' : SUITS[LOOKS[stage]][i]);

// ---------- things ----------
// The way the forearm of a hand points, on the page.
const aim = (pose, q, sx) => { const b = (pose.hips || 0) + (pose.chest || 0) + (pose['arm' + q] || 0) + (pose['fore' + q] || 0); return Math.atan2(Math.cos(b), -Math.sin(b) * Math.sign(sx)); };
export function pail(c, x, y, k, a, over) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); if (!over) { c.beginPath(); c.arc(0, 11, 13, PI * 1.02, PI * 1.98); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.translate(0, 9); } else c.rotate(PI);
  poly(c, [[-14, 0], [14, 0], [10.5, 27], [-10.5, 27]], fade(c, -14, 0, 14, 0, '#dfe6ea', '#a4afb6', '#5f6a71'), INK, 2.2); poly(c, [[-13, 8], [13, 8], [12, 15], [-12, 15]], TEAM[0], null); c.beginPath(); c.ellipse(0, 0, 14.5, 4, 0, 0, tau); c.fillStyle = over ? '#aeb9c0' : '#39434a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.restore();
}
export function gourd(c, x, y, k, t) {
  c.save(); c.translate(x, y); c.scale(k, k); line(c, [[2, -6], [-9, -21]], INK, 4); line(c, [[2, -6], [-9, -21]], '#dfe5e8', 2.2);
  c.beginPath(); c.moveTo(-7, -9); c.bezierCurveTo(-15, 2, -9, 11, 0, 11); c.bezierCurveTo(9, 11, 15, 2, 7, -9); c.closePath(); c.fillStyle = fade(c, -11, -8, 11, 10, '#c07a3c', '#7d4519', '#4a260b'); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.beginPath(); c.ellipse(0, -9, 8, 2.8, 0, 0, tau); c.fillStyle = '#dbe2e6'; c.fill(); c.stroke(); c.beginPath(); c.ellipse(0, -9.4, 5.4, 1.6, 0, 0, tau); c.fillStyle = '#5b7a2c'; c.fill();
  for (let i = 0; i < 3; i++) { const v = (t * 0.6 + i / 3) % 1; c.globalAlpha = 0.4 * Math.sin(v * PI); disc(c, 5 + 4 * Math.sin(v * 5 + i * 2), -14 - v * 24, 2.5 + 3 * v, '#fff'); } c.restore();
}
export function stick(c, x, y, l, a) { line(c, [[x - Math.cos(a) * l / 2, y - Math.sin(a) * l / 2], [x + Math.cos(a) * l / 2, y + Math.sin(a) * l / 2]], INK, l * 0.13); line(c, [[x - Math.cos(a) * l / 2, y - Math.sin(a) * l / 2], [x + Math.cos(a) * l / 2, y + Math.sin(a) * l / 2]], '#f3efe4', l * 0.075); for (const q of [-0.44, 0.44]) line(c, [[x + Math.cos(a) * l * (q - 0.06), y + Math.sin(a) * l * (q - 0.06)], [x + Math.cos(a) * l * (q + 0.05), y + Math.sin(a) * l * (q + 0.05)]], TEAM[1], l * 0.085); }
// What makes them a team: a rag round the neck and swimming goggles, both in the colour of the door. swing trails the body.
export const disguise = (col, swing) => (c, _, X, Y, k) => {
  c.save(); c.scale(k * 1.22, k * 1.22); for (const [j, l] of [[0, 27], [1, 21]]) { const a = 0.55 + swing + j * 0.34 + 0.1 * Math.sin(swing * 9 + j * 2), q = [4 + Math.cos(a) * l * 0.55, 1 + Math.sin(a) * l * 0.55 - 3], e = [4 + Math.cos(a - 0.35) * l, 1 + Math.sin(a - 0.35) * l]; c.beginPath(); c.moveTo(3, -3); c.quadraticCurveTo(...q, ...e); c.lineTo(e[0] - 2, e[1] + 7); c.quadraticCurveTo(q[0] - 2, q[1] + 6, 2, 4); c.closePath(); c.fillStyle = j ? deep(col, 0.28) : col; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(); }
  c.beginPath(); c.roundRect(-9.5, -4.5, 17, 8.5, 4); c.fillStyle = fade(c, 0, -5, 0, 4, light(col, 0.25), deep(col, 0.2)); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke();
  c.beginPath(); c.roundRect(-13, -17.5, 9, 6.6, 3); c.fillStyle = light(col, 0.3); c.fill(); c.stroke(); line(c, [[-4, -14.6], [8, -15]], INK, 3); line(c, [[-4, -14.6], [8, -15]], col, 1.5); line(c, [[-11, -16], [-8.4, -16]], '#fff', 1.4); c.restore();
};

// ---------- the smoke ----------
const PUFFS = [[2, T.red + 1, 1], [0, T.bucket + 0.95, 1], [3, T.sip + 2.3, 1], [1, T.stick + 1.2, 1], [4, T.boss + 2.5, 1.5], ...[0, 1, 2, 3, 4].map(i => [i, T.all + 0.12 + i * 0.03, 1.25])];
function smoke(c, t, front) {
  const all = []; for (const [i, t0, size] of PUFFS) { const u = t - t0 + 0.12; if (u <= 0 || u > 3.4) continue; const f = front[i], n = Math.round(13 * size); for (let k = 0; k < n; k++) { const s = i * 31 + k + size * 7, a = 1 - Math.exp(-u * (2.6 + noise(s))), up = noise(s + 40) ** 0.8, live = Math.min(1, u * 4.5) * smooth(1 - at(u, 1.3 + noise(s + 3), 2.7 + 0.7 * noise(s + 9))); if (live <= 0) continue;
    all.push([f.x + (noise(s + 20) - 0.5) * f.tall * (0.35 + 0.75 * a) * size * (1 - up * 0.3) + 6 * Math.sin(t * 1.3 + s), f.y - f.tall * (0.02 + up * 0.88 * a * size ** 0.5 + 0.07 * Math.max(0, u - 0.8)), f.tall * (0.1 + 0.11 * noise(s + 5)) * live * (0.75 + 0.35 * a), TEAM[i]]); } }
  for (const [x, y, r, col] of all) disc(c, x, y, r + f1(r), deep(col, 0.34)); for (const [x, y, r, col] of all) disc(c, x - r * 0.06, y - r * 0.1, r * 0.95, col); for (const [x, y, r, col] of all) disc(c, x - r * 0.26, y - r * 0.32, r * 0.52, light(col, 0.34));
}
const f1 = r => Math.min(2, r * 0.12);

// ---------- one plank on its folding arm ----------
// out: 0 in the doorway, 1 all the way forward. Where the plank is and how tall somebody on it stands.
const spot = (i, out, front) => { const d = { x: doorX(i), y: DOOR.y - 1, tall: 49 }, f = front[i]; return { x: lerp(d.x, f.x, out), y: lerp(d.y, f.y, out) + 26 * Math.sin(PI * clamp(out, 0, 1)) * f.tall / 118, tall: lerp(d.tall, f.tall, out) }; };
const outOf = (i, t) => { if (t < OUT[i]) return 0; const h = HOME[i]; if (t >= h) { if (i === 4) return 1 - smooth(at(t, h, h + 1.1)); const u = t - h; return u < 0.16 ? 1 + 0.06 * Math.sin(u / 0.16 * PI) : 1 - at(u, 0.16, 0.5) ** 1.7; } return i === 4 ? smooth(at(t, OUT[4], OUT[4] + 1)) + 0.012 * Math.sin(t * 24) * at(t, OUT[4], OUT[4] + 0.2) * (1 - at(t, OUT[4] + 0.9, OUT[4] + 1)) : spring(t - OUT[i]); };
const doorOf = (i, t) => { const shut = HOME[i] + (i === 4 ? 1.35 : 0.62), rattle = t < OPEN[i] ? 0.05 * Math.abs(Math.sin(t * 31 + i * 2)) * (at(t, 0.05, 0.12) - at(t, 0.38, 0.5)) + 0.05 * Math.abs(Math.sin(t * 33)) * (at(t, OPEN[i] - 0.4, OPEN[i] - 0.3)) : 0; if (t >= shut) { const v = at(t, shut, shut + (i === 4 ? 0.7 : 0.24)); return v < 1 ? 1 - v * v : 0.12 * Math.abs(Math.sin((t - shut - 0.24) * 16)) * Math.exp(-(t - shut) * 7) * (i === 4 ? 0 : 1); } return i === 4 ? smooth(at(t, OPEN[4], OPEN[4] + 0.75)) : Math.max(rattle, spring(t - OPEN[i], 7, 13)); };
function arm(c, i, p) {
  const x0 = doorX(i), y0 = DOOR.y - 7, x1 = p.x, y1 = p.y + 2, n = 4, W = v => lerp(7, 17, v) * p.tall / 118 + 3; const pt = (v, q) => { const w = W(v), dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1; return [x0 + dx * v - q * dy / l * w * (Math.abs(dx) > Math.abs(dy) ? 1 : 0.4) + (Math.abs(dx) > Math.abs(dy) ? 0 : q * w), y0 + dy * v + (Math.abs(dx) > Math.abs(dy) ? q * w : 0)]; };
  for (const [col, w] of [[INK, 6.5], ['#aab4ba', 3.6]]) for (let k = 0; k < n; k++) for (const q of [-1, 1]) line(c, [pt(k / n, q), pt((k + 1) / n, -q)], col, w * lerp(0.6, 1.1, k / n) * p.tall / 118);
}
function plank(c, i, p) {
  const k = p.tall / 118, w = 33 * k, d = 9 * k; poly(c, [[p.x - w * 0.84, p.y - d], [p.x + w * 0.84, p.y - d], [p.x + w, p.y + 4 * k], [p.x - w, p.y + 4 * k]], fade(c, p.x - w, 0, p.x + w, 0, '#d8ab70', '#a97640'), INK, 2 * k); line(c, [[p.x - w * 0.5, p.y - 5 * k], [p.x + w * 0.3, p.y - 4 * k]], 'rgba(70,36,8,.4)', 1.2 * k);
  poly(c, [[p.x - w, p.y + 4 * k], [p.x + w, p.y + 4 * k], [p.x + w, p.y + 13 * k], [p.x - w, p.y + 13 * k]], fade(c, 0, p.y + 4 * k, 0, p.y + 13 * k, light(TEAM[i], 0.15), deep(TEAM[i], 0.25)), INK, 2 * k); // and the tin the smoke comes out of
  poly(c, [[p.x + w * 0.52, p.y - 15 * k], [p.x + w * 0.8, p.y - 15 * k], [p.x + w * 0.78, p.y - 3 * k], [p.x + w * 0.54, p.y - 3 * k]], fade(c, p.x + w * 0.5, 0, p.x + w * 0.8, 0, '#e8e2d0', '#9a927c'), INK, 1.6 * k);
}

// The whole thing at time t, over a clock already painted. front: for each of them { x, y, tall }, the plank all the way
// out. sky: how high up a stick is out of sight. say: { x, y, size } of the words; stage: whose overalls.
export function drawShow(c, t, { front, sky, say, denzi = '', stage = 0 }) {
  if (!sheet('puppets').ok) return; const P = [0, 1, 2, 3, 4].map(i => { const o = outOf(i, t), p = spot(i, o, front); p.out = o; p.y += p.tall * 0.045 * (jolt(t, OUT[i] + 0.12) + jolt(t, ...[[T.bucket + 1.5], [T.stick + 1.15], [T.red + 1.5], [T.sip + 2.3], [T.boss + 2.5]][i]) + jolt(t, T.all + 0.1) * 0.7 + (i === 0 ? 1.3 * jolt(t, T.bonk) : 0)); return p; });
  for (let i = 0; i < 5; i++) if (doorOf(i, t) > 0.004 || P[i].out > 0) hole(c, i);
  const inside = [], ahead = []; for (const i of [2, 1, 3, 0, 4]) if (t >= OPEN[i] - 0.05 && t < HOME[i] + 2.2) (P[i].out < 0.1 ? inside : ahead).push(i);
  const hands = {}, put = i => {
    const p = P[i], u = p.tall / 185, q = side(i, t), k = u * 1.02, away = HOME[i], breathe = { chest: 0.025 * Math.sin(t * 2.1 + i), head: 0.03 * Math.sin(t * 1.4 + i * 2), armL: 0.08, foreL: 0.25, armR: 0.02, foreR: 0.25, legL: 0.05, legR: -0.05 };
    const keys = [...ACTS[i], ...(i !== 3 && i !== 4 ? [[T.cough + i * 0.07 + (i === 0 ? 0.5 : 0), COUGH, 0.3], ...(i === 2 ? [ACTS[2].at(-1)] : [])] : []), ...(i === 4 ? [] : [[away + 0.1, i === 3 ? { chest: -0.2, head: 0.1, armL: 1.15, foreL: 1.62, armR: -0.4, foreR: 1.4, legL: 0.4, shinL: -0.3 } : YANK, 0.2], [away + 0.5, { ...BENT }, 0.12]])].sort((a, b) => a[0] - b[0]);
    const pose = posed(breathe, keys, t), tip = i === 2 ? 0.16 * Math.sin((t - T.red - 1.5) * 5.2) * at(t, T.red + 1.5, T.red + 1.7) * (1 - at(t, T.red + 2.4, T.red + 2.7)) : i === 0 ? 0.05 * Math.sin((t - T.bonk) * 6) * at(t, T.bonk, T.bonk + 0.1) * (1 - at(t, T.bonk + 0.9, T.bonk + 1.4)) : 0;
    pose.y = (pose.y || 0) + (i === 4 ? 62 * Math.sin(PI * at(t, T.boss + 2.12, T.boss + 2.56)) : 0) + 16 * Math.sin(PI * at(t, T.all - 0.05, T.all + 0.22));
    const lag = 0.5 * (jolt(t, OUT[i] + 0.05, 3, 9) + jolt(t, T.all + 0.1, 3, 9)) + (i === 4 ? 0.9 * Math.sin(PI * at(t, T.boss + 2.1, T.boss + 2.8)) : 0) + 0.06 * Math.sin(t * 2.4 + i) - (t > away ? 0.9 * at(t, away, away + 0.3) : 0), era = LOOKS[stage], id = i === 3 ? 'b' : era + (i === 4 ? 'o' : SUITS[era][i]), covered = i === 0 && t > T.bucket + 1.5 && t < T.bonk;
    const r = person(c, id, p.x, p.y, u, pose, { side: q, turn: tip, hat: disguise(TEAM[i], lag) }); if (!r) return; hands[i] = { ...r, u, aim: aim(pose, 'L', q) };
    const hd = ((pose.hips || 0) + (pose.chest || 0) + (pose.head || 0)) * Math.sign(q) + tip;
    if (i === 2) { const spin = t < T.red + 0.9 ? 7 * (1 - at(t, T.red + 0.3, T.red + 0.9)) : 0; spanner(c, r.near[0] + Math.cos(hands[2].aim + spin) * 13 * k, r.near[1] + Math.sin(hands[2].aim + spin) * 13 * k, 52 * k, hands[2].aim + spin); }
    if (i === 3) gourd(c, r.near[0], r.near[1] - 2 * k, k * 0.92, t);
    if (i === 0) { const held = { x: r.near[0], y: r.near[1], a: t < T.bucket + 0.5 ? 0.25 * Math.sin(t * 9) : PI * smooth(at(t, T.bucket + 0.75, T.bucket + 1.05)) }, on = { x: r.crown[0] + Math.sin(hd) * 3 * k, y: r.crown[1] + 24 * k };
      if (t < T.bucket + 1.25) pail(c, held.x, held.y, k * 1.12, held.a, false); else if (t < T.bucket + 1.5) { const v = at(t, T.bucket + 1.25, T.bucket + 1.5) ** 2; pail(c, lerp(held.x, on.x, v), lerp(held.y - 8 * k, on.y, v), k * 1.22, hd * v, true); } else if (covered) pail(c, on.x, on.y, k * 1.22, hd + 0.08 * jolt(t, T.bucket + 1.5), true);
      else { const v = at(t, T.bonk, T.bonk + 0.55), hx = (r.near[0] + r.far[0]) / 2, hy = (r.near[1] + r.far[1]) / 2; if (v < 1) pail(c, lerp(on.x, hx, v), lerp(on.y, hy, v) - 78 * k * Math.sin(v * PI), k * 1.18, PI + v * PI * 3, false); else pail(c, hx, hy - 6 * k, k * 1.12, 0.06 * Math.sin(t * 5), false); } }
    if (i === 1 && t < T.stick + 1.16) stick(c, ...r.near, 62 * k, hands[1].aim + PI / 2 - 0.5);
    if (i === 1 && t > T.bonk + 0.5) stick(c, ...r.near, 62 * k, hands[1].aim + PI / 2 - 0.5 + 9 * (1 - smooth(at(t, T.bonk + 0.5, T.bonk + 0.95))));
  };
  // in the doorway they are behind the frame
  for (const i of inside) { c.save(); c.beginPath(); c.rect(doorX(i) - DOOR.w / 2, DOOR.y - DOOR.h, DOOR.w, DOOR.h); c.clip(); put(i); c.restore(); }
  for (let i = 0; i < 5; i++) door(c, i, doorOf(i, t));
  smoke(c, t, front); for (const i of ahead) arm(c, i, P[i]); for (const i of ahead) { plank(c, i, P[i]); put(i); }
  // the stick: up and out of sight, and back when nobody is thinking of it any more
  const f = front[1], k = f.tall / 185, u = t - T.stick - 1.16; if (u >= 0 && t < T.bonk + 0.5) {
    const from = [f.x + 34 * k, f.y - 165 * k], bx = front[0].x, by = front[0].y - 176 * k;
    if (u < 0.6) stick(c, from[0] + 40 * u * k, lerp(from[1], sky - 40 * k, u / 0.6 * (1.25 - 0.25 * u / 0.6)), 62 * k, u * 21);
    else if (t > T.bonk - 0.5 && t < T.bonk) stick(c, bx + 8 * k, lerp(sky - 60 * k, by, at(t, T.bonk - 0.5, T.bonk) ** 1.5), 62 * k, t * 19);
    else if (t >= T.bonk) { const v = at(t, T.bonk, T.bonk + 0.5), h = hands[1]?.near ?? [f.x, f.y - 160 * k]; stick(c, lerp(bx + 8 * k, h[0], v), lerp(by, h[1], v) - 70 * k * Math.sin(v * PI), 62 * k, T.bonk * 19 + v * 11); }
    if (t >= T.bonk && t < T.bonk + 0.4) { const v = at(t, T.bonk, T.bonk + 0.4); c.globalAlpha = 1 - v; for (let i = 0; i < 7; i++) { const a = PI + (i + 0.5) * PI / 7, r0 = (20 + 30 * v) * k, r1 = (34 + 46 * v) * k; line(c, [[bx + Math.cos(a) * r0, by + 8 * k + Math.sin(a) * r0], [bx + Math.cos(a) * r1, by + 8 * k + Math.sin(a) * r1]], '#ffe38a', 4 * k); } c.globalAlpha = 1; }
  }
  words(c, t, say, denzi);
}
// Between two roll calls somebody opens a door a crack to see who is looking. u: seconds since the last one shut.
export function peek(c, i, u, stage) {
  const v = smooth(at(u, 0.2, 0.7)) * (1 - smooth(at(u, 2.6, 2.85))), n = smooth(at(u, 0.6, 1.1)) * (1 - smooth(at(u, 2.3, 2.6))); if (v <= 0) { door(c, i, 0); return; }
  hole(c, i); const q = i < 3 ? 1 : -1, era = LOOKS[stage]; c.save(); c.beginPath(); c.rect(doorX(i) - DOOR.w / 2, DOOR.y - DOOR.h, DOOR.w, DOOR.h); c.clip(); person(c, i === 3 ? 'b' : era + (i === 4 ? 'o' : SUITS[era][i]), doorX(i) + q * lerp(30, 12, n), DOOR.y + 14, 0.36, { chest: 0.12 * n, head: -0.12 * n + 0.1 * Math.sin(u * 4) * n, armL: 0.2, foreL: 0.3 }, { side: q, hat: disguise(TEAM[i], 0.1 * Math.sin(u * 3)) }); c.restore(); door(c, i, 0.62 * v);
}
function words(c, t, say, denzi) {
  for (const [t0, lasts, what, i] of SAYS) { const u = t - t0; if (u < 0 || u > lasts) continue; const text = [denzi, what].filter(Boolean).join(what === '…' ? '' : ' ').toUpperCase(), s = Math.min(spring(u, 9, 15), 1.2) * (1 - at(u, lasts - 0.16, lasts) ** 2), big = what === '…' ? 0.72 : i < 0 ? 1.12 : 1; if (s <= 0.02) continue;
    c.save(); c.translate(say.x, say.y); c.rotate(-0.045 + 0.02 * Math.sin(t0)); c.font = plateFont(say.size); const fit = Math.min(1, say.wide / (c.measureText(text).width * big)); c.scale(s * big * fit, s * big * fit); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = say.size * 0.3; c.strokeText(text, 0, 0); const w = c.measureText(text).width / 2;
    if (i < 0) { const g = c.createLinearGradient(-w, 0, w, 0); TEAM.forEach((col, j) => { g.addColorStop(j / 5 + 0.03, light(col, 0.2)); g.addColorStop((j + 1) / 5 - 0.03, light(col, 0.2)); }); c.strokeStyle = '#fff'; c.lineWidth = say.size * 0.1; c.strokeText(text, 0, 0); c.fillStyle = g; } else { c.strokeStyle = '#fff'; c.lineWidth = say.size * 0.1; c.strokeText(text, 0, 0); c.fillStyle = TEAM[i]; }
    c.fillText(text, 0, 0); c.restore(); }
}
