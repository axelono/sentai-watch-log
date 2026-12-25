// New Year's in the hangar (js/holidays.js, newYearPart): the barbecue and the table being laid on the afternoon of
// December 31, the party that night, everybody asleep on January 1, and the sheep that stayed until Three Kings.
import { K, lerp, noise, tau, frac, rgba, deep, fade, line, poly, disc, glow } from './engine.js';
import { blot, stand, crew, team, walker, pace, planks, hazard, headOf, FRAME, CELLS } from './props.js';
import { day } from './day.js';
import { spot } from './taps.js';
import { standBig, standSmall } from './zodiac.js';
import { crewHat } from './hats.js';
import { guest } from './festive-art.js';
import { balloons } from './decor.js';

const FLAGS = ['#ff4b3e', '#ffd23f', '#3fa7ff', '#54d66a', '#ff7ac0'];
const small = () => day.animal === 'monkey' ? 'monkey' : 'sheep';
const turn = (list, t) => list[Math.floor(t) % list.length];

export function party(c, e, h) {
  const { full, R, stage, n } = h, o = e.open, tall = full ? 74 : 60, z = full ? 150 : 120, eve = day.part === 'asado', x0 = full ? -o * (eve ? 0.3 : 0.6) : -o * 0.62, x1 = full ? o * 0.2 : o * (eve ? -0.17 : 0.44), mid = (x0 + x1) / 2, up = full ? 34 : 66, y = up + (full ? 33 : 27);
  if (day.part === 'after') { if (day.up.has('flock')) flock(c, e, h, tall); return; }
  if (day.part === 'morning') confetti(c, e, stage);
  if (eve) under(c, e, full ? o * 0.42 : o * 0.5, full ? 300 : 230, full ? 150 : 128, up);
  if (!eve) balloons(c, e, mid, up, z + 60, (x1 - x0) * 1.06, full ? 150 : 128, String(day.year));
  platform(c, e, full ? -o * 0.72 : -o * 0.74, full ? o * 0.28 : o * 0.56, z, up, stage);
  if (eve) grill(c, e, full ? -o * 0.5 : o * 0.01, z - 4, full ? 88 : 62, tall, up);
  // who sits this one out: with the later stages the whole team is at the table
  const count = full ? 8 : 4, guests = [...(n >= 12 ? ['e'] : []), ...(n >= 22 ? ['s'] : []), ...(n >= 27 ? ['d'] : []), ...(n >= 32 ? ['c'] : [])], t = e.t;
  if (day.part === 'party') for (let i = 0; i < count; i++) {
    const x = lerp(x0, x1, (i + 0.5) / count), k = t / 1.3 + i * 1.7, g = guests[(count - 1 - i) >> 1], hop = e.still ? 0 : Math.max(0, Math.sin(t * 3.1 + i * 2.1)) * 2.4;
    stand(c, e, g && (count - i) % 2 ? team(g + turn(['stand', 'cheer', 'cheer', 'salute'], k)) : guest(i, turn(['cheer', 'wave0', 'wave1', 'cheer', 'look', 'cheer'], k)), x, up + hop, z + 26, tall * (full ? 1.12 : 1.42), { flip: i % 2 === 1, shade: 0.2 });
  } else if (day.part === 'asado') {
    stand(c, e, crew(e.state.era, 1, turn(['reach', 'look', 'board'], t / 2.8)), lerp(x0, x1, 0.2), up, z + 24, tall, { shade: 0.2 });
    walker(c, e, e.state.era, 2, { x0: lerp(x0, x1, 0.4), x1: x1 - 8, v: 26, wait: 3, off: 2 }, { y: up, z: z + 30, tall, rest: 'reach' });
  }
  feast(c, e, x0, x1, z, full ? 33 : 27, stage, up);
  if (day.part === 'party') {
    // two of next year's are already in, one on the table
    standSmall(c, e, small(), e.still ? 'stand' : turn(['graze', 'graze', 'look', 'graze'], t / 2.1), lerp(x0, x1, 0.8), y, z - 2, full ? 46 : 36, { flip: true });
    const w = pace(t, { x0: x0 + 20, x1: x1 - 14, v: 24, wait: 4 }); standSmall(c, e, small(), w.walking ? 'walk' + Math.floor(t * 6) % 4 : 'graze', w.x, 0, full ? 70 : 50, full ? 48 : 38, { flip: w.dir < 0 });
    spot(e, 'table', mid, y + 10, z, x1 - x0, 60);
    if (!e.still) drizzle(c, e, x0, x1, z);
  } else if (day.part === 'asado') spot(e, 'table', mid, y + 6, z, (x1 - x0) * 0.8, 46);
  else {
    // the first morning
    const spots = full ? [[-0.47, 58, 0], [-0.13, 96, 1], [0.13, 40, 2], [0.24, 128, 4]] : [[0.34, 8, 0], [-0.24, 40, 2], [0.42, 66, 1]];
    for (const [u, zz, i] of [...spots].sort((a, b) => b[1] - a[1])) asleep(c, e, guest(i, 'stand'), u * o, 0, zz, tall, i);
    for (const [u, zz, i] of full ? [[-0.33, 70, 0], [0.02, 60, 1], [0.32, 74, 2]] : [[0.26, 30, 0], [-0.3, 84, 1]]) { const up = e.still || i || frac(t / 14) < 0.75; standSmall(c, e, small(), up ? 'sleep' : 'look', u * o, 0, zz, full ? 54 : 42, { flip: i % 2 === 1 }); }
    standSmall(c, e, small(), e.still ? 'graze' : turn(['graze', 'graze', 'graze', 'look'], t / 2.6), lerp(x0, x1, 0.66), y, z - 2, full ? 46 : 36);
    spot(e, 'sleepers', (full ? -0.13 : -0.06) * o, 16, full ? 60 : 20, 120, 50);
  }
}

// The raised floor the party is on, so nothing standing in front hides it, made of what the stage has.
function platform(c, e, x0, x1, z, y, stage) {
  const w = x1 - x0; blot(c, e, (x0 + x1) / 2, 0, z, w * 0.52, 0.5, 0.1);
  e.layer(c, 'platform', z - 10, [x0 - 8, -4, x1 + 8, y + 12], g => {
    if (stage === 0) { g.fillStyle = 'rgba(14,8,4,.72)'; g.fillRect(x0 + 6, -y, w - 12, y); for (let i = 0; i <= 6; i++) { const x = x0 + 8 + i * (w - 16) / 6; line(g, [[x, 0], [x, -y]], '#3a2512', 9); line(g, [[x - 1, 0], [x - 1, -y]], '#8a6238', 5.4); if (i < 6) line(g, [[x, -4], [x + (w - 16) / 6, -y + 6]], '#5a3c1f', 4); } planks(g, x0, -y - 1, w, 9, 1, '#a87b46', 5, true); }
    else if (stage === 1) { for (let i = 0; i < 6; i++) { const x = x0 + i * w / 6; g.fillStyle = fade(g, 0, -y, 0, 0, '#6d6a5c', '#3c3a31'); g.fillRect(x + 1, -y, w / 6 - 2, y); for (const q of [0.12, 0.88]) for (const v of [0.24, 0.86]) disc(g, x + w / 6 * q, -y * v, 1.8, '#a9ab9c'); } g.fillStyle = '#8a8c7e'; g.fillRect(x0, -y - 1, w, 6); hazard(g, x0, -y + 5, w, 5, '#e3b23c'); }
    else if (stage === 2) { g.fillStyle = fade(g, 0, -y, 0, 0, '#3a536b', '#16222f'); g.fillRect(x0, -y, w, y); for (let i = 0; i <= 12; i++) { const x = x0 + 8 + i * (w - 16) / 12; disc(g, x, -y + 9, 5, '#0e151d'); disc(g, x, -y + 9, 3.6, '#8fa9bf'); } g.fillStyle = '#10171f'; g.fillRect(x0 - 2, -y - 2, w + 4, 5); g.fillStyle = '#ffd23f'; for (let x = x0; x < x1; x += 26) g.fillRect(x, -y + 20, 13, 3); }
    else if (stage === 3) { g.fillStyle = fade(g, 0, -y, 0, 0, 'rgba(147,171,236,.62)', 'rgba(20,30,70,.8)'); g.fillRect(x0, -y, w, y); g.fillStyle = '#e8f6ff'; g.fillRect(x0, -y - 1, w, 3); K.glow(g, (x0 + x1) / 2, -y, w * 0.4, '#56e2ff', 0.4); for (let i = 1; i < 6; i++) line(g, [[x0 + i * w / 6, -y], [x0 + i * w / 6, 0]], 'rgba(116,216,255,.6)', 1.4); }
    else { poly(g, [[x0, -y], [x1, -y], [x1 - 14, -y * 0.42], [x0 + 14, -y * 0.42]], fade(g, 0, -y, 0, -y * 0.42, '#ffffff', '#b6c2ca'), '#6d7a84', 1.4); g.fillStyle = '#e63c2c'; g.fillRect(x0 + 6, -y + 7, w - 12, 3); for (const u of [0.15, 0.5, 0.85]) K.glow(g, x0 + w * u, -y * 0.28, 34, '#8ffbe4', 0.8); }
  });
}

// ---------- the table ----------
const LEGS = [null, ['#a9ab9c', '#4c4e49'], ['#9fc0dc', '#2f4a63'], ['#dff6ff', '#4d78b8'], ['#ffffff', '#8d9aa4']];
function feast(c, e, x0, x1, z, y, stage, up) {
  const part = day.part, w = x1 - x0, laid = part === 'asado' ? 0.62 : 1;
  e.layer(c, 'table' + part, z, [x0 - 12, -4, x1 + 12, y + 40], g => {
    if (stage === 0) for (const u of [0.1, 0.5, 0.9]) { const x = x0 + w * u; g.fillStyle = fade(g, x - 11, 0, x + 11, 0, '#7d4a34', '#c4744c', '#8a4a32', '#4a2418'); g.fillRect(x - 11, -y, 22, y); for (const q of [0.3, 0.7]) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x - 12, -y * q, 24, 2.4); } }
    else if (stage < 4) for (const u of [0.05, 0.35, 0.65, 0.95]) { const x = x0 + w * u; g.fillStyle = fade(g, x - 3.4, 0, x + 3.4, 0, ...LEGS[stage]); g.fillRect(x - 3.4, -y, 6.8, y); }
    else for (const u of [0.2, 0.8]) K.glow(g, x0 + w * u, -y * 0.4, 30, '#8ffbe4', 0.7);
    // cloth, with the team's five colours along its hem
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x0 + 2, -y + 14, w - 4, 5); const hem = [[x0 - 4, -y - 3]]; hem.push([x1 + 4, -y - 3]); for (let i = 24; i >= 0; i--) hem.push([x0 - 4 + (w + 8) * i / 24, -y + 13 + (i % 2 ? 3 : 0)]); poly(g, hem, fade(g, 0, -y - 3, 0, -y + 16, '#ffffff', '#f6efe0', '#d3c6ae'), 'rgba(60,40,20,.5)', 1);
    for (let i = 0; i < 25; i++) { const x = x0 + (i + 0.5) * w / 25; poly(g, [[x - w / 62, -y + 5], [x + w / 62, -y + 5], [x, -y + 11]], FLAGS[i % 5]); }
    const step = 15, count = Math.floor(w * laid / step);
    for (let i = 0; i < count; i++) dish(g, x0 + 8 + i * step, -y - 2, (i * 5 + 1) % 7, i, part);
  }, { dy: up });
}
function dish(g, x, y, k, i, part) {
  const fallen = part === 'morning' && i % 3 === 1;
  if (k === 0 || k === 4) { // cider
    g.save(); g.translate(x, y); if (fallen) { g.translate(4, -2.6); g.rotate(Math.PI / 2 * (i % 2 ? 1 : -1)); g.translate(0, 8); }
    g.fillStyle = fade(g, -3, 0, 3, 0, '#2f7a42', '#5fc27a', '#14401f'); g.beginPath(); g.moveTo(-3, 0); g.lineTo(-3, -11); g.quadraticCurveTo(-3, -14, -1.3, -16); g.lineTo(-1.3, -20); g.lineTo(1.3, -20); g.lineTo(1.3, -16); g.quadraticCurveTo(3, -14, 3, -11); g.lineTo(3, 0); g.fill(); g.fillStyle = '#f0c14a'; g.fillRect(-1.6, -21, 3.2, 5.4); g.fillStyle = '#fff4d6'; g.fillRect(-3, -9.5, 6, 5); g.restore();
  } else if (k === 1) { // pan dulce
    g.fillStyle = fade(g, x - 7, 0, x + 7, 0, '#e8d6a8', '#c9a96a', '#7d5a28'); g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x - 7, y - 8); g.lineTo(x + 7, y - 8); g.lineTo(x + 6, y); g.fill(); g.beginPath(); g.arc(x, y - 8, 7.6, Math.PI, 0); g.fillStyle = fade(g, x - 7, y - 15, x + 7, y - 8, '#d08a42', '#8f4f1c'); g.fill(); for (let q = 0; q < 6; q++) disc(g, x - 5 + q * 2, y - 10 - 3.4 * noise(q + i), 1.1, ['#d8261f', '#4fae4a', '#fff3cf'][q % 3]);
  } else if (k === 2) { // a platter
    g.beginPath(); g.ellipse(x, y - 1, 9, 2.4, 0, 0, tau); g.fillStyle = '#dfe6ea'; g.fill(); if (part !== 'morning') { for (const [a, b, r] of [[-3.6, -3.4, 3.4], [3, -3, 3.6], [0, -5.2, 3]]) { g.beginPath(); g.ellipse(x + a, y + b, r * 1.25, r * 0.8, 0, 0, tau); g.fillStyle = fade(g, 0, y - 8, 0, y, '#a85a32', '#5a2a16'); g.fill(); } } else for (const a of [-3, 2]) line(g, [[x + a, y - 2], [x + a + 3, y - 3.4]], '#f2e8d2', 1.6);
  } else if (k === 5) { // a candle
    g.fillStyle = '#f3e6c6'; g.fillRect(x - 1.8, y - 10, 3.6, 10); if (part === 'party') { K.glow(g, x, y - 13, 15, '#ffc66a', 0.9); disc(g, x, y - 12.4, 1.8, '#fff2c0'); }
  } else for (const q of [-3.6, 3.6]) { // glasses
    if (fallen) { line(g, [[x + q - 3, y - 1.8], [x + q + 3, y - 1.8]], 'rgba(230,245,255,.8)', 3); continue; }
    g.fillStyle = 'rgba(230,245,255,.55)'; g.fillRect(x + q - 1.7, y - 9.4, 3.4, 5.6); if (part === 'party') { g.fillStyle = '#ffd46a'; g.fillRect(x + q - 1.4, y - 7.6, 2.8, 3.6); } line(g, [[x + q, y - 4], [x + q, y - 0.6]], 'rgba(230,245,255,.8)', 0.9); line(g, [[x + q - 1.8, y - 0.5], [x + q + 1.8, y - 0.5]], 'rgba(230,245,255,.9)', 0.9);
  }
}
// ---------- the barbecue ----------
function grill(c, e, x, z, w, tall, up) {
  const h = w * 0.42;
  stand(c, e, crew(e.state.era, 0, e.still ? 'reach' : turn(['reach', 'type0', 'look', 'reach', 'type1'], e.t / 1.9)), x - w * 0.16, up, z + 20, tall);
  stand(c, e, guest(3, turn(['stand', 'look', 'wave0', 'look'], e.t / 3.4)), x + w * 0.72, up, z + 26, tall, { flip: true });
  e.layer(c, 'grill', z, [x - w * 0.6, -4, x + w * 0.66, h * 1.7], g => {
    for (const q of [-0.4, 0.4]) { line(g, [[x + q * w, 0], [x + q * w * 0.86, -h * 0.7]], '#1d1f22', 5); line(g, [[x + q * w - 1, 0], [x + q * w * 0.86 - 1, -h * 0.7]], '#6b7075', 1.6); }
    g.beginPath(); g.moveTo(x - w * 0.5, -h); g.lineTo(x + w * 0.5, -h); g.bezierCurveTo(x + w * 0.48, -h * 0.42, x - w * 0.48, -h * 0.42, x - w * 0.5, -h); g.fillStyle = fade(g, 0, -h, 0, -h * 0.4, '#7a4632', '#4a271b', '#25130d'); g.fill(); g.strokeStyle = '#140a07'; g.lineWidth = 1.6; g.stroke();
    g.fillStyle = '#1a1210'; g.fillRect(x - w * 0.5, -h - 3, w, 5); for (let i = 0; i < 26; i++) disc(g, x + (noise(i * 3) - 0.5) * w * 0.92, -h - 1 + 3 * noise(i), 2.4, ['#ff7a1e', '#ffb02e', '#c22a10', '#3a2018'][i % 4]);
    g.fillStyle = '#aab2b8'; g.fillRect(x - w * 0.54, -h * 1.2, w * 1.08, 2.2); for (let i = 0; i <= 16; i++) g.fillRect(x - w * 0.52 + i * w * 0.065, -h * 1.2, 1.2, 4); for (const q of [-0.52, 0.52]) line(g, [[x + q * w, -h * 1.7], [x + q * w, -h]], '#7d868d', 2);
    // ribs, two steaks and a string of chorizos
    const Y = -h * 1.2; poly(g, [[x - w * 0.47, Y], [x - w * 0.45, Y - 8], [x - w * 0.16, Y - 9], [x - w * 0.13, Y]], fade(g, 0, Y - 9, 0, Y, '#b8623a', '#6a2c16'), '#3a160a', 1); for (let i = 0; i < 6; i++) line(g, [[x - w * 0.43 + i * w * 0.05, Y - 7.5], [x - w * 0.43 + i * w * 0.05, Y - 1]], '#f0dcb8', 1.8);
    for (const q of [0.0, 0.17]) { g.beginPath(); g.ellipse(x + q * w, Y - 3.4, w * 0.075, 3.8, 0, 0, tau); g.fillStyle = fade(g, 0, Y - 7, 0, Y, '#a24c2a', '#561f10'); g.fill(); } for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(x + w * (0.3 + i * 0.055), Y - 3 - (i % 2), w * 0.034, 2.9, 0.3, 0, tau); g.fillStyle = i % 2 ? '#c2502c' : '#a83c20'; g.fill(); }
  }, { dy: up });
  const q = e.at(x, up + h, z), s = e.s(z); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, q[0], q[1], w * 0.62 * s, '#ff8a2e', e.still ? 0.5 : 0.46 + 0.1 * Math.sin(e.t * 2.3) + 0.05 * Math.sin(e.t * 5.1)); c.restore();
  const smoke = e.keep('smoke', () => { const p = document.createElement('canvas'); p.width = p.height = 96; const g = p.getContext('2d'); for (let i = 0; i < 9; i++) K.glow(g, 48 + 18 * (noise(i) - 0.5) * 2, 48 + 16 * (noise(i + 9) - 0.5) * 2, 26 + 10 * noise(i + 4), i % 3 ? '#d9d4cf' : '#8f8a88', 0.3); return p; });
  for (let i = 0; i < 5; i++) { const u = e.still ? (i + 0.5) / 5 : frac(e.t * 0.11 + i / 5), r = lerp(16, 58, u) * s; c.save(); c.globalAlpha *= 0.42 * Math.sin(Math.PI * Math.min(1, u * 1.1)); c.drawImage(smoke, q[0] + s * (14 * Math.sin(u * 4 + i) + 16 * u) - r, q[1] - s * (18 + tall * 2.2 * u) - r, 2 * r, 2 * r); c.restore(); }
  spot(e, 'asado', x, up + h * 1.1, z, w, h * 1.5);
}
// Next year's robot waits under a sheet, legs showing.
function under(c, e, x, z, tall, up) {
  if (!day.animal) return;
  standBig(c, e, day.animal, 'stand', x, up, z, tall, { lit: 0 });
  e.layer(c, 'tarp', z - 2, [x - tall * 0.7, tall * 0.18, x + tall * 0.8, tall * 1.2], g => {
    const T = tall, pts = [[-0.58, -0.3], [-0.55, -0.72], [-0.42, -0.95], [-0.05, -1.03], [0.18, -1.0], [0.36, -1.1], [0.56, -0.98], [0.66, -0.72], [0.62, -0.42]], hem = []; for (let i = 0; i <= 10; i++) hem.push([0.64 - 1.24 * i / 10, -0.3 - (i % 2 ? 0.05 : -0.02)]);
    poly(g, [...pts, ...hem].map(([a, b]) => [x + a * T, b * T]), fade(g, x - T * 0.6, -T, x + T * 0.6, -T * 0.3, '#7fa0b8', '#55768f', '#3a5468', '#2a3f50'), '#16222c', 1.8);
    for (const [a, b, d] of [[-0.42, -0.95, -0.5], [-0.05, -1.03, -0.16], [0.18, -1, 0.1], [0.36, -1.1, 0.34], [0.56, -0.98, 0.6]]) line(g, [[x + a * T, b * T], [x + (a + d) / 2 * T + 3, -0.66 * T], [x + d * T, -0.33 * T]], 'rgba(10,20,30,.35)', 2.4);
    line(g, [[x - 0.57 * T, -0.6 * T], [x, -0.52 * T], [x + 0.65 * T, -0.6 * T]], '#d9c08a', 2.6);
    g.save(); g.translate(x + 0.02 * T, -0.62 * T); g.rotate(-0.06); g.fillStyle = '#f6ecd2'; g.fillRect(-T * 0.17, -T * 0.09, T * 0.34, T * 0.18); g.strokeStyle = '#8a6a3a'; g.lineWidth = 1; g.strokeRect(-T * 0.17, -T * 0.09, T * 0.34, T * 0.18); g.fillStyle = '#b3202a'; g.font = '800 ' + T * 0.13 + 'px "Saira Condensed",Arial,sans-serif'; g.textAlign = 'center'; g.fillText(day.year, 0, T * 0.045); g.restore();
  }, { dy: up });
  spot(e, 'tarp', x, up + tall * 0.6, z, tall, tall * 0.9);
}

// ---------- after midnight ----------
function confetti(c, e, stage) {
  e.level(c, 'confetti', { y: 0, z0: 0, z1: e.full ? 420 : 300, half: e.open, tw: 1000, th: 420 }, (g, w, h) => { for (let i = 0; i < 620; i++) { const x = w * noise(i * 1.7), y = h * noise(i * 2.9), s = 5 + 6 * noise(i + 3); g.save(); g.translate(x, y); g.rotate(noise(i) * 6); g.fillStyle = [...FLAGS, '#fff6dc'][i % 6]; g.fillRect(-s / 2, -s / 3, s, s * 0.6); g.restore(); } for (let i = 0; i < 9; i++) { const x = w * noise(i * 7.7), y = h * noise(i * 4.1), pts = []; for (let q = 0; q < 24; q++) pts.push([x + q * 5, y + 9 * Math.sin(q * 0.8 + i)]); line(g, pts, FLAGS[i % 5], 3.4); } });
}
// Paper falling over the party, a few pieces at a time.
function drizzle(c, e, x0, x1, z) {
  for (let i = 0; i < 26; i++) { const u = frac(e.t * (0.07 + 0.04 * noise(i)) + noise(i * 3)), x = lerp(x0 - 20, x1 + 40, noise(i * 5)) + 12 * Math.sin(e.t * 1.2 + i), [X, Y] = e.at(x, e.top * 0.72 * (1 - u), z - 20), w = 4.6 * Math.abs(Math.cos(e.t * 2.4 + i)) + 1; c.globalAlpha = Math.min(1, u * 8, (1 - u) * 8); c.fillStyle = FLAGS[i % 5]; c.fillRect(X - w / 2, Y - 2, w, 4); } c.globalAlpha = 1;
}
const RUGS = [['#b3402f', '#f0d9a8'], ['#2f5f9a', '#dfe9f2'], ['#3d7d4d', '#efe3b4'], ['#8a4f8f', '#f3dbe8'], ['#b9822a', '#fbf0d0']];
const party1 = crewHat('party');
// Somebody lying where they were, under a blanket, hat still on. Stands in for stand() all over the base that morning.
export function asleep(c, e, who, x, y, z, tall, i = Math.abs(Math.round(x * 0.7 + z)) % 5, hat = true) {
  if (!who) return;
  const s = e.s(z), k = tall * FRAME.tall / CELLS.h * s, X = e.X(x, z), Y = e.Y(y, z), dir = i % 2 ? -1 : 1, feet = CELLS.h * (1 - FRAME.foot), sx = who.kind === 'crew' ? (who.n - who.n % 21 + 8) % 12 * CELLS.w : who.x, sy = who.kind === 'crew' ? Math.floor((who.n - who.n % 21 + 8) / 12) * CELLS.h : who.y;
  if (X + 120 * k < -e.W / 2 || X - 120 * k > e.W / 2 || Y < e.view[0] - 10 || Y - 60 * k > e.view[1]) return;
  blot(c, e, x, y, z, tall * 0.56, 0.4, 0.14);
  c.save(); c.translate(X, Y); c.scale(dir * k, k);
  // feet to the left, head to the right
  c.save(); c.translate(-76, -19); c.rotate(Math.PI / 2); c.drawImage(who.pic, sx, sy, CELLS.w, CELLS.h, -CELLS.w / 2, -feet, CELLS.w, CELLS.h);
  const top = headOf({ ...who, pose: 'stand' }); if (top && hat) party1(c, who, 0, top[1] - feet, 1); c.restore();
  const breath = e.still ? 0 : 1.6 * Math.sin(e.t * 1.1 + i), [a, b] = RUGS[i]; c.beginPath(); c.moveTo(-86, 0); c.lineTo(-84, -20); c.quadraticCurveTo(-40, -44 - breath, 26, -43 - breath); c.quadraticCurveTo(40, -36, 38, 0); c.closePath(); c.fillStyle = a; c.fill(); c.strokeStyle = deep(a, 0.5); c.lineWidth = 1.6; c.stroke();
  c.save(); c.clip(); c.fillStyle = rgba(b, 0.8); for (const q of [-66, -38, -10, 18]) c.fillRect(q, -60, 6, 70); c.fillStyle = rgba(b, 0.45); for (const q of [-34, -16]) c.fillRect(-90, q, 140, 5); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(-90, -8, 140, 10); c.restore(); c.restore();
  if (e.still) return;
  c.save(); c.textAlign = 'center'; for (let q = 0; q < 2; q++) { const u = frac(e.t * 0.16 + q * 0.5 + i * 0.23); c.globalAlpha = 0.9 * Math.sin(u * Math.PI); c.fillStyle = '#fff6dc'; c.font = '800 ' + (9 + 8 * u) * Math.max(0.8, k * 2.4) + 'px "Saira Condensed",Arial,sans-serif'; c.fillText('z', X + dir * (70 + 16 * u + 5 * Math.sin(u * 7)) * k, Y - (44 + 52 * u) * k); } c.restore();
}
// The little ones that came for the party walk about the hangar until Three Kings.
function flock(c, e, h, tall) {
  const o = e.open, kind = small(), list = h.full ? [[-0.5, -0.1, 90, 0], [0.05, 0.3, 120, 7], [-0.2, 0.22, 34, 15], [-0.62, -0.3, 40, 22]] : [[-0.66, 0.1, 62, 0], [-0.1, 0.5, 84, 9], [-0.2, 0.42, 8, 20]];
  for (const [a, b, z, off] of [...list].sort((p, q) => q[2] - p[2])) { const w = pace(e.t, { x0: a * o, x1: b * o, v: 17, wait: 9, off }), pose = w.walking ? 'walk' + Math.floor(e.t * 5 + off) % 4 : ['graze', 'graze', 'look', 'graze'][Math.floor(w.rest * 4) % 4]; standSmall(c, e, kind, pose, w.x, 0, z, tall * 0.74, { flip: w.dir < 0 }); }
  spot(e, 'flock', -0.2 * o, 20, 60, 90, 44);
}
