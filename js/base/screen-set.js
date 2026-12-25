// The set around the main screen on the command deck, one for each stage of the base (Axel, 2026-12-22: "starts as an
// actual shitty crt tv, the screen can stay the same"): a television somebody found, a steel monitor, a bank of tubes, a
// flat panel, a pane of glass that floats. The picture and its words are the page's own and never change; this paints the
// housing on a canvas behind them. In the cave the picture acts up a little, softly and never so that it can't be read, and
// pressing the set sends a mechanic over to smack it, which clears it for a while. css/screen-sets.css has the rest.
import { clamp, lerp, tau, noise, rgba, light, deep, fade, line, poly, disc, glow, moving, isReduced } from './engine.js';
import { hazard, rivet, sheet, plateFont } from './props.js';
import { person, along, stride, posed } from './puppet.js';

const box = (g, x, y, w, h, r, fill, edge, lw = 1.5) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (edge) { g.strokeStyle = edge; g.lineWidth = lw; g.stroke(); } };
// s: { W, H (the housing), foot (the strip under the screen), x, y, w, h (the screen's own box), big (a wide page) }
const SETS = [
  // ---------- the cave: a wooden television with a taped corner, one good knob and a wire for an aerial ----------
  (g, s) => {
    const { W, H, foot, big } = s, my = H - foot / 2 - 5, ax = W * (big ? 0.72 : 0.68);
    // the aerial, bent, with a ball of foil on one ear
    for (const [q, l, b] of [[-1, 50, 0.62], [1, 56, 0.78]]) { const tip = [ax + q * l * b, -l]; line(g, [[ax + q * 5, 4], [ax + q * l * b * 0.45, -l * 0.52], tip], '#15181c', 5); line(g, [[ax + q * 5, 4], [ax + q * l * b * 0.45, -l * 0.52], tip], '#c9d0d6', 2.6); if (q > 0) { for (const [a, c, r] of [[0, 0, 7.5], [-4, 2, 5], [4, -2, 5], [1, 5, 5]]) disc(g, tip[0] + a, tip[1] + c, r, fade(g, tip[0] - 7, tip[1] - 7, tip[0] + 7, tip[1] + 7, '#ffffff', '#b8c2ca', '#6d7780')); } else disc(g, ...tip, 3, '#e6ecf0'); }
    box(g, ax - 17, -7, 34, 14, 5, fade(g, 0, -7, 0, 7, '#4a4038', '#221c17'), '#0d0b09');
    // the cabinet
    box(g, 1, 1, W - 2, H - 2, 16, fade(g, 0, 0, 0, H, '#9a6a3c', '#7c5029', '#5c3818'), '#1c1008', 3); g.save(); g.beginPath(); g.roundRect(3, 3, W - 6, H - 6, 14); g.clip();
    for (let i = 0; i < H / 7; i++) { const y = i * 7 + 4 * noise(i); g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W + 40; x += 40) g.lineTo(x, y + 2.6 * Math.sin(x / (60 + 50 * noise(i + 4)) + i)); g.strokeStyle = noise(i + 9) > 0.5 ? 'rgba(46,24,8,.34)' : 'rgba(255,212,150,.13)'; g.lineWidth = 0.8 + 1.4 * noise(i + 2); g.stroke(); }
    for (const [x, y] of [[W * 0.12, H - foot * 0.5], [W * 0.93, H * 0.3]]) for (const r of [11, 7, 3]) { g.beginPath(); g.ellipse(x, y, r * 1.5, r * 0.6, 0.1, 0, tau); g.strokeStyle = 'rgba(40,20,6,.5)'; g.lineWidth = 1.2; g.stroke(); }
    g.fillStyle = fade(g, 0, 0, 0, 10, 'rgba(255,232,190,.4)', 'rgba(255,232,190,0)'); g.fillRect(0, 0, W, 10); g.fillStyle = fade(g, 0, H - 14, 0, H, 'rgba(0,0,0,0)', 'rgba(0,0,0,.45)'); g.fillRect(0, H - 14, W, 14); g.restore();
    for (const [x, y] of [[W - 5, H - 20], [4, 30]]) poly(g, [[x, y - 9], [x + (x < 20 ? 6 : -6), y], [x, y + 11]], '#c99a62'); // chips
    box(g, s.x - 7, s.y - 7, s.w + 14, s.h + 14, 24, fade(g, 0, s.y, 0, s.y + s.h, '#2b2622', '#4b443c'), '#120d09', 2);
    // the strip: a grille, the two knobs, a strip of tape for a name
    const gx = 18, gw = W * (big ? 0.4 : 0.3); box(g, gx, my - 14, gw, 28, 5, '#2a1a0d', '#1a0f06'); for (let x = gx + 7; x < gx + gw - 4; x += 7) line(g, [[x, my - 9], [x, my + 9]], '#8a6238', 2.6);
    const knob = (x, r, a, broken) => { disc(g, x + 1.5, my + 2.5, r + 2, 'rgba(0,0,0,.45)'); disc(g, x, my, r + 2.5, '#1a1512'); if (broken) { disc(g, x, my, r * 0.45, fade(g, x - 4, my - 4, x + 4, my + 4, '#e6ecf0', '#7d8790')); line(g, [[x, my], [x + r * 1.3, my - r * 0.9]], '#aab4bc', 3.5); line(g, [[x + r * 1.1, my - r * 1.1], [x + r * 1.5, my - r * 0.6]], '#aab4bc', 5); return; } disc(g, x, my, r, fade(g, x - r, my - r, x + r, my + r, '#f4e6c4', '#c7ac74', '#7a5e30')); for (let i = 0; i < 12; i++) { const q = i * tau / 12; line(g, [[x + Math.cos(q) * r * 0.8, my + Math.sin(q) * r * 0.8], [x + Math.cos(q) * r, my + Math.sin(q) * r]], 'rgba(60,40,16,.7)', 1.4); } line(g, [[x, my], [x + Math.cos(a) * r * 0.8, my + Math.sin(a) * r * 0.8]], '#3a2412', 3); };
    knob(W - 78, 13, -2.2); knob(W - 36, 13, 0, true); g.save(); g.translate(gx + gw + (W - 100 - gx - gw) / 2, my); g.rotate(-0.035); const tw = Math.min(big ? 150 : 104, W - 118 - gx - gw); poly(g, [[-tw / 2, -10], [-tw / 2 + 3, -4], [-tw / 2 - 1, 2], [-tw / 2 + 2, 11], [tw / 2 - 2, 10], [tw / 2 + 2, 3], [tw / 2 - 2, -3], [tw / 2, -11]], '#e8d9a8', 'rgba(80,60,20,.5)', 1); g.fillStyle = '#3a2c14'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = plateFont(big ? 15 : 12.5); g.fillText(big ? 'HIT HERE IF FUZZY' : 'HIT IF FUZZY', 0, 0.5, tw - 8); g.restore();
    // a corner of the housing held together with tape
    for (const [a, x, y] of [[-0.72, W - 24, 22], [0.62, W - 30, 30]]) { g.save(); g.translate(x, y); g.rotate(a); box(g, -34, -8, 68, 16, 1, fade(g, 0, -8, 0, 8, 'rgba(206,214,220,.96)', 'rgba(150,160,168,.96)'), 'rgba(40,46,52,.5)', 1); for (let i = -30; i < 32; i += 5) line(g, [[i, -7], [i, 7]], 'rgba(255,255,255,.18)', 1); g.restore(); }
  },
  // ---------- the workshop: a steel monitor on handles ----------
  (g, s) => {
    const { W, H, foot, big } = s, my = H - foot / 2 - 3;
    for (const q of [0, 1]) { const x = q ? W - 1 : 1, d = q ? -1 : 1; line(g, [[x + d * 4, H * 0.3], [x - d * 5, H * 0.34], [x - d * 5, H * 0.6], [x + d * 4, H * 0.64]], '#14181b', 9); line(g, [[x + d * 4, H * 0.3], [x - d * 5, H * 0.34], [x - d * 5, H * 0.6], [x + d * 4, H * 0.64]], '#aeb8bf', 5); }
    const c = 14; const plate = [[c, 1], [W - c, 1], [W - 1, c], [W - 1, H - c], [W - c, H - 1], [c, H - 1], [1, H - c], [1, c]]; poly(g, plate, fade(g, 0, 0, W * 0.5, H, '#8d998a', '#6a766a', '#4c574f', '#3b453f'), '#141816', 3); g.save(); g.beginPath(); plate.forEach(p => g.lineTo(...p)); g.clip();
    for (let i = 0; i < 260; i++) { const x = noise(i) * W, y = noise(i + 300) * H; disc(g, x, y, 1.6 + 2.4 * noise(i + 600), i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.08)'); } for (let i = 0; i < 9; i++) { const x = noise(i + 40) * W, y = noise(i + 50) * H, l = 10 + 26 * noise(i + 60); line(g, [[x, y], [x + l, y - l * 0.3]], 'rgba(214,224,214,.4)', 1); }
    g.fillStyle = fade(g, 0, 0, 0, 7, 'rgba(255,255,255,.5)', 'rgba(255,255,255,0)'); g.fillRect(0, 0, W, 7); g.restore();
    box(g, s.x - 8, s.y - 8, s.w + 16, s.h + 16, 12, fade(g, 0, s.y, 0, s.y + s.h, '#1c211f', '#39423d'), '#0c0f0d', 2); for (let i = 0; i < (big ? 9 : 5); i++) for (const y of [s.y - 13, s.y + s.h + 13]) rivet(g, lerp(26, W - 26, i / (big ? 8 : 4)), y, big ? 3 : 2.4, '#96a29a');
    const hw = big ? 150 : 74; g.save(); g.beginPath(); g.rect(16, my - 9, hw, 18); g.clip(); hazard(g, 16, my - 9, hw, 18); g.restore(); box(g, 16, my - 9, hw, 18, 2, null, '#141816', 2);
    const vx = 16 + hw + 12, vw = big ? 170 : 62; for (let i = 0; i < 4; i++) { box(g, vx, my - 11 + i * 6, vw, 3, 1.5, '#161a18'); line(g, [[vx + 2, my - 7.4 + i * 6], [vx + vw - 2, my - 7.4 + i * 6]], 'rgba(255,255,255,.2)', 1); }
    const n = big ? 5 : 3; for (let i = 0; i < n; i++) { const x = W - 26 - i * 26; disc(g, x, my + 1, 9, '#14181b'); disc(g, x, my, 7, fade(g, x - 7, my - 7, x + 7, my + 7, '#dfe6ea', '#7c878d')); const u = i % 2 ? -1 : 1; line(g, [[x, my], [x + 1.5, my - u * 11]], '#2a3034', 5); line(g, [[x, my], [x + 1.5, my - u * 11]], '#eef2f4', 3); disc(g, x + 1.5, my - u * 11, 3.4, '#d8332c'); }
    const lx = W - 26 - n * 26 + 2; glow(g, lx, my, 17, '#ffb52e', 0.8); disc(g, lx, my, 5, '#ffd890');
    g.fillStyle = 'rgba(232,240,232,.75)'; g.font = plateFont(big ? 15 : 12); g.textBaseline = 'middle'; g.textAlign = 'left'; if (big) g.fillText('MAIN SCREEN 01', vx + vw + 18, my);
  },
  // ---------- the assembly line: the silver console the page began with, its picture on six tubes ----------
  (g, s) => {
    const { W, H, foot, big } = s, my = H - foot / 2 - 4; g.beginPath(); g.roundRect(1, 1, W - 2, H - 2, [18, 6, 18, 6]); g.fillStyle = fade(g, 0, 0, W, H * 0.4, '#a9abb9', '#e6e7ec', '#b1b0bd', '#c9c8d2', '#8d8d9d'); g.fill(); g.strokeStyle = '#15161d'; g.lineWidth = 3; g.stroke();
    for (const [x, col] of [[0, '#e13a48'], [W, '#2f6fe0']]) { const d = x ? -1 : 1; poly(g, [[x + d * 3, H * 0.3], [x + d * 11, H * 0.34], [x + d * 11, H * 0.62], [x + d * 3, H * 0.66]], fade(g, 0, H * 0.3, 0, H * 0.66, light(col, 0.25), deep(col, 0.3)), '#1a1b22', 1.4); }
    g.fillStyle = fade(g, 0, 2, 0, 10, 'rgba(255,255,255,.85)', 'rgba(255,255,255,0)'); g.fillRect(12, 3, W - 24, 8); box(g, s.x - 6, s.y - 6, s.w + 12, s.h + 12, [18, 7, 18, 7], '#22242e', '#0c0d12', 2);
    const cols = ['#e8413b', '#3f86ea', '#f4c53a', '#3fb868', '#f07bb0'], n = 5, tw = big ? 104 : (W - 64) / 5 - 6, x0 = (W - n * (tw + 7) + 7) / 2; // a row of little tubes under it, one for each colour
    cols.forEach((col, i) => { const x = x0 + i * (tw + 7); box(g, x, my - 13, tw, 27, 6, '#101319', '#3d3f4b', 2.4); const q = g.createRadialGradient(x + tw / 2, my, 2, x + tw / 2, my, tw * 0.6); q.addColorStop(0, deep(col, 0.45)); q.addColorStop(1, deep(col, 0.82)); box(g, x + 3, my - 10, tw - 6, 21, 5, q); g.beginPath(); for (let k = 0; k <= 20; k++) { const u = k / 20, v = i === 0 ? (k % 7 === 3 ? -7 : k % 7 === 4 ? 5 : 0) : i === 1 ? 5 * Math.sin(u * 12) : i === 2 ? (k % 4 < 2 ? -4 : 4) : i === 3 ? 6 * Math.sin(u * 7) * Math.sin(u * 30) : -7 + 13 * ((k * 0.37) % 1); g.lineTo(x + 7 + u * (tw - 14), my + v); } g.strokeStyle = light(col, 0.45); g.lineWidth = 1.5; g.stroke(); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x + 5, my - 9, tw - 10, 5); });
    for (const [x, y] of [[9, 9], [W - 9, 9], [9, H - 9], [W - 9, H - 9]]) { disc(g, x, y, 3.4, '#f4f5f8'); line(g, [[x - 2, y - 2], [x + 2, y + 2]], '#4a4b58', 1.4); }
  },
  // ---------- the control room: a flat panel with a line of light under it ----------
  (g, s) => {
    const { W, H, foot, big } = s, my = H - foot / 2 - 2; box(g, 1, 1, W - 2, H - 2, 14, fade(g, 0, 0, W * 0.4, H, '#39457a', '#1b2347', '#10162f'), '#070a18', 3); box(g, 4, 4, W - 8, H - 8, 11, null, 'rgba(140,190,255,.4)', 1.2); box(g, s.x - 3, s.y - 3, s.w + 6, s.h + 6, 8, '#05070f');
    const L = W * 0.34, col = '#58d8ff'; glow(g, W / 2, my + 2, 40, col, 0.5); for (const q of [-1, 1]) { const gr = g.createLinearGradient(W / 2, 0, W / 2 + q * L, 0); gr.addColorStop(0, col); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.fillRect(q < 0 ? W / 2 - L : W / 2, my, L, 3); } poly(g, [[W / 2 - 11, my - 5], [W / 2, my + 3], [W / 2 + 11, my - 5], [W / 2, my + 11]], '#ffffff', '#0a1430', 1.4);
    for (let i = 0; i < 5; i++) { const c = ['#ff5a52', '#4f9dff', '#ffd23f', '#58d86a', '#ff86c8'][i], x = 22 + i * (big ? 17 : 13); glow(g, x, my + 1, 9, c, 0.7); disc(g, x, my + 1, 3, light(c, 0.35)); } for (let i = 0; i < 4; i++) box(g, W - 24 - i * 13, my - 5 + 0, 8, 12, 2, i < 3 ? 'rgba(120,220,255,.85)' : 'rgba(120,220,255,.25)');
  },
  // ---------- the launch silo: a pane of glass held in the air by two emitters ----------
  (g, s) => {
    const { W, H, foot, big } = s, col = '#8fe8ff', E = H - foot + 5; g.save(); for (const q of [0.24, 0.76]) { const x = W * q, w = W * 0.21; const gr = g.createLinearGradient(0, E + 18, 0, E - 10); gr.addColorStop(0, rgba(col, 0.6)); gr.addColorStop(1, rgba(col, 0.04)); poly(g, [[x - 20, E + 18], [x + 20, E + 18], [x + w, E - 8], [x - w, E - 8]], gr); } g.restore();
    box(g, 4, 4, W - 8, E - 14, 16, fade(g, 0, 0, W * 0.6, H, 'rgba(236,250,255,.72)', 'rgba(170,214,236,.34)', 'rgba(210,238,250,.6)'), 'rgba(255,255,255,.95)', 2.4); box(g, 7.5, 7.5, W - 15, E - 21, 13, null, rgba(col, 0.65), 1.4);
    for (const [x, y, a, b] of [[4, 4, 1, 1], [W - 4, 4, -1, 1], [4, E - 10, 1, -1], [W - 4, E - 10, -1, -1]]) { g.beginPath(); g.moveTo(x, y + b * 34); g.lineTo(x, y + b * 12); g.quadraticCurveTo(x, y, x + a * 12, y); g.lineTo(x + a * 34, y); g.strokeStyle = '#10161c'; g.lineWidth = 9; g.stroke(); g.strokeStyle = '#eef3f6'; g.lineWidth = 6; g.stroke(); disc(g, x + a * 4, y + b * 4, 2.6, '#e8333a'); }
    for (const q of [0.24, 0.76]) { const x = W * q; box(g, x - (big ? 52 : 34), E + 15, big ? 104 : 68, 13, 6, fade(g, 0, E + 15, 0, E + 28, '#ffffff', '#b6c2cb', '#6f7c87'), '#10161c', 2); box(g, x - 16, E + 12, 32, 5, 2.5, col, '#10161c', 1); glow(g, x, E + 13, 24, col, 0.8); }
  },
];
export const FOOT = [52, 46, 44, 34, 42], UP = 66;

let housing = null, art = null, snow = null, hit = null, stage = -1, quietUntil = 0, visit = 0;
export function dressScreen(now) {
  const el = document.querySelector('.console.frame'), glass = el?.querySelector('.screen'); if (!glass) return;
  if (!art) {
    housing = el; art = document.createElement('canvas'); art.className = 'screen-set'; art.setAttribute('aria-hidden', 'true'); el.prepend(art);
    snow = document.createElement('i'); snow.className = 'screen-snow'; snow.setAttribute('aria-hidden', 'true'); glass.append(snow);
    hit = document.createElement('button'); hit.type = 'button'; hit.className = 'screen-smack'; hit.setAttribute('aria-label', 'The old television: have a mechanic smack it'); hit.onclick = smack; el.append(hit);
    new ResizeObserver(() => paint(glass)).observe(el); document.fonts?.ready.then(() => paint(glass));
  }
  if (stage === now) return; stage = now; el.dataset.set = now; hit.hidden = now !== 0; picture(performance.now() < quietUntil); if (now === 0) grain(); paint(glass);
}
function paint(glass) {
  const r = housing.getBoundingClientRect(), q = glass.getBoundingClientRect(); if (!r.width || stage < 0) return; const W = Math.round(r.width), H = Math.round(r.height), dpr = Math.min(devicePixelRatio || 1, 2), key = [W, H, Math.round(q.top - r.top), Math.round(q.height), stage].join(); if (art.dataset.at === key) return; art.dataset.at = key;
  art.width = W * dpr; art.height = (H + UP) * dpr; art.style.cssText = `width:${W}px;height:${H + UP}px;top:${-UP}px`; const g = art.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, UP * dpr); g.lineCap = g.lineJoin = 'round';
  SETS[stage](g, { W, H, foot: FOOT[stage], x: q.left - r.left, y: q.top - r.top, w: q.width, h: q.height, big: W > 620 });
}
// The snow at the picture's edges: one small tile, moved about by css.
function grain() {
  if (snow.dataset.made) return; snow.dataset.made = 1; const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), d = g.createImageData(128, 128); c.width = c.height = 128;
  for (let i = 0; i < 1500; i++) { const a = 255 * (0.25 + 0.75 * noise(i + 7)), x = Math.floor(noise(i) * 128), y = Math.floor(noise(i + 2000) * 64) * 2; for (let q = 0; q < 1 + Math.floor(noise(i + 4000) * 4); q++) d.data.set([255, 255, 255, a], (y * 128 + (x + q) % 128) * 4); }
  g.putImageData(d, 0, 0); c.toBlob(b => { if (b) snow.style.backgroundImage = `url(${URL.createObjectURL(b)})`; }); // a blob, since reading the picture back at once held the page up
}
function picture(clear) { if (clear) housing.dataset.picture = 'clear'; else delete housing.dataset.picture; }

// Somebody walks in along the bottom of the set, looks, winds up and hits it. The whole set jumps; the picture behaves.
const CLEAR = 90000;
async function smack() {
  const mine = ++visit, good = () => { quietUntil = performance.now() + CLEAR; picture(true); setTimeout(() => { if (performance.now() >= quietUntil - 50) picture(false); }, CLEAR + 100); };
  if (!moving() || isReduced() || document.querySelector('.screen-hand')) { good(); return; }
  const people = sheet('puppets'); await Promise.race([people.ready, new Promise(r => setTimeout(r, 4000))]); if (!people.ok || mine !== visit) { good(); return; }
  const c = document.createElement('canvas'), W = housing.clientWidth, tall = W > 620 ? 168 : 128, H = Math.round(tall * 1.35), dpr = Math.min(devicePixelRatio || 1, 2), g = c.getContext('2d'); c.className = 'screen-hand'; c.setAttribute('aria-hidden', 'true'); c.width = W * dpr; c.height = H * dpr; c.style.height = H + 'px'; housing.append(c); g.scale(dpr, dpr);
  const X = W - tall * 0.62, off = W + tall * 0.5, BANG = 3.05, u = tall / 185, path = [[0, off], [1.5, X], [4.9, X], [6.2, off]], t0 = performance.now(); let done = false;
  const keys = [[1.45, { head: -0.16, chest: -0.1, armL: -0.3, foreL: 1.25, armR: -0.3, foreR: 1.2 }], [2.25, { chest: 0.2, head: -0.05, hips: 0.05, armL: 2.9, foreL: 0.9, armR: 0.5, foreR: 0.9, legL: 0.3, shinL: -0.2, legR: -0.25, footR: 0.2 }, 0.55], [BANG - 0.13, { chest: -0.42, head: 0.1, armL: 1.12, foreL: 0.12, armR: -0.5, foreR: 0.5, legL: 0.5, shinL: -0.55, legR: -0.4, footR: 0.4 }, 0.16], [3.5, { chest: 0.06, head: 0.16, armL: -0.3, foreL: 1.25, armR: -0.3, foreR: 1.2 }, 0.5], [4.2, q => ({ chest: -0.02, head: 0.04, armL: 0.85 + 0.32 * Math.sin(q * 17), foreL: 1.05, armR: 0.85 - 0.32 * Math.sin(q * 17), foreR: 1.05 })]];
  (function draw() {
    const t = (performance.now() - t0) / 1000; if (t > 6.25 || !c.isConnected || !moving()) { if (!done) good(); c.remove(); return; }
    const p = along(path, t), v = (along(path, t + 0.03).far - along(path, t - 0.03).far) / 0.06, go = clamp(v / (tall * 0.5), 0, 1), base = stride(p.far / (tall * 0.86), go), away = clamp((t - 4.9) / 0.2, 0, 1); g.clearRect(0, 0, W, H);
    g.save(); g.globalAlpha = 0.4; g.beginPath(); g.ellipse(p.x, H - 7, tall * 0.2, 5, 0, 0, tau); g.fillStyle = '#000'; g.fill(); g.restore();
    person(g, 'showa0', p.x, H - 7, u, posed(base, t > 4.9 ? [[4.9, {}]] : keys, t), { side: lerp(1, -1, away) });
    if (t > BANG && !done) { done = true; good(); housing.animate([0, -5, 4, -3, 2, -1, 0].map((x, i) => ({ transform: `translate(${x}px,${i % 2 ? 1.5 : 0}px) rotate(${x * 0.05}deg)` })), { duration: 520, easing: 'ease-out' }); }
    const b = t - BANG; if (b > 0 && b < 0.4) { const x = X - tall * 0.36, y = H - tall * 0.5; for (let i = 0; i < 7; i++) { const a = -2.6 + i * 0.75, r0 = 9 + b * 70, r1 = r0 + 13 * (1 - b / 0.4); line(g, [[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], '#fff3c0', 3.5); } }
    requestAnimationFrame(draw);
  })();
}
