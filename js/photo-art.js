// The crew's photo of a finished season (docs/DESIGN.md, "Crew room"): the hangar as it was that day, softened behind them
// (assets/photos/, taken of the real room by tools/photos/backdrops.mjs), the robot with the parts it had, and the five of
// the roll call clock in front. The one with the wrench sets the timer and runs back, so he is a blur in every one of them,
// and something else goes wrong each time. Drawn once per photo, W by H, from the season's own numbers.
import { K, clamp, lerp, tau, noise, light, deep, fade, line, disc, glow } from './base/engine.js';
import { sheet, screenFont } from './base/props.js';
import { person } from './base/puppet.js';
import { santaHat, partyHat } from './base/hats.js';
import { TEAM } from './clock-art.js';
import { bodyOf, disguise, pail, gourd, stick } from './clock-show.js';

export const W = 640, H = 480;
const FLOOR = 446, ROBOT = { x: 92, y: 8, w: 458, h: 470 }; // where the backdrops were cut round it
const RUNNER = 2, STAND = { legL: 0.1, legR: -0.1, footL: -0.1, footR: 0.1 };
// how somebody stands for a photo when nobody has told them how
const POSES = [
  { ...STAND, chest: 0.05, armL: 2.75, foreL: 0.35, armR: 2.6, foreR: 0.45, head: 0.12 },
  { chest: 0.1, head: 0.04, armL: -0.62, foreL: 1.55, armR: -0.5, foreR: 1.5, legL: 0.2, legR: -0.2, footL: -0.15, footR: 0.2 },
  { chest: 0.04, head: 0.05, legL: 0.8, shinL: -0.9, footL: 0.1, legR: -0.55, shinR: -0.15, footR: 0.5, armL: 2.45, foreL: 0.1, armR: -1.1, foreR: 0.4 },
  { ...STAND, chest: 0.05, head: -0.05, armL: 0.62, foreL: 1.72, armR: 0.5, foreR: 1.9 },
  { ...STAND, chest: -0.05, head: 0.1, armL: 1.45, foreL: 1.35, armR: 0.1, foreR: 0.25 },
  { chest: 0.12, head: -0.08, legL: 0.3, shinL: -0.35, legR: -0.25, shinR: -0.1, armL: 3, foreL: 0.05, armR: -0.4, foreR: 1.3 },
];
const RUN = { hips: 0.1, chest: -0.38, head: 0.25, legL: 1.05, shinL: -0.75, footL: 0.2, legR: -0.75, shinR: -0.9, footR: 0.4, armL: -1, foreL: 1.5, armR: 1.2, foreR: 1.4 };

// ---------- the pieces that have to be fetched ----------
const pictures = new Map(), load = (key, src) => { if (!pictures.has(key)) { const pic = new Image(), done = pic.decode ? new Promise(r => { pic.onload = pic.onerror = r; }) : null; pic.src = src; pictures.set(key, { pic, done }); } return pictures.get(key); };
const place = p => load('bay' + p.stage + p.day, new URL(`../assets/photos/${p.day}-${p.stage}.webp`, import.meta.url).href);
const robot = p => load('robot' + p.parts, 'data:image/svg+xml,' + encodeURIComponent(window.SentaiHangar.scene('Reiwa', Array.from({ length: p.parts }, (_, i) => i + 1), {}, { width: 546, bare: true }).replace('<svg ', '<svg width="820" height="841" ')));
export const photoReady = p => Promise.all([place(p).done, p.parts ? robot(p).done : null, sheet('puppets').ready]);

// Out of focus: drawn on a sheet of its own first, because a filter on every single stroke would take a phone seconds.
function soft(g, px, draw) {
  const m = g.getTransform(), pic = document.createElement('canvas'); pic.width = g.canvas.width; pic.height = g.canvas.height; const o = pic.getContext('2d'); o.lineCap = o.lineJoin = 'round'; o.setTransform(m); draw(o);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `blur(${(px * Math.hypot(m.a, m.b)).toFixed(2)}px)`; g.drawImage(pic, 0, 0); g.restore();
}
// ---------- what goes wrong ----------
// Each has what it does to the people (bend), what is behind them, in front of them, and to the whole picture (tip).
const blurred = (g, n, step, draw) => { for (let i = 0; i < n; i++) { g.save(); g.globalAlpha *= 1.7 / n; step(i / (n - 1) - 0.5); draw(); g.restore(); } };
export const GAGS = {
  // it was thrown just before, by the one who throws it every time, and does nothing at all
  stick: { bend: { 1: { ...POSES[2], chest: -0.36, head: 0.5, armL: 2.3, foreL: 0.05 }, 4: { head: 0.55, chest: 0.12 } }, front(g) { g.save(); g.translate(556, 66); g.rotate(-0.62); g.save(); g.globalAlpha = 0.5; for (const v of [-0.2, -0.14, -0.07]) { g.save(); g.translate(v * 150, -v * 60); g.rotate(v * 1.3); stick(g, 0, 0, 170, 0); g.restore(); } g.restore(); stick(g, 0, 0, 176, 0); g.restore(); } },
  bucket: { bend: { 0: { ...STAND, chest: -0.12, head: -0.15, armL: 2.35, foreL: 1.2, armR: 1.3, foreR: 1.7 } }, wear: 0 },
  // a thumb over the lens, and nobody noticed until it was printed
  thumb: { front(c) { soft(c, 9, g => { g.translate(610, 60); g.rotate(-0.72); g.beginPath(); g.ellipse(0, 0, 210, 118, 0, 0, tau); g.fillStyle = fade(g, -200, 0, 200, 0, '#ffb79c', '#e0805f', '#a94f38'); g.fill(); }); glow(c, 480, 120, 180, '#ff8a5c', 0.28); } },
  heads: { tip: { y: -114, k: 1.74 } }, // the camera slid down its box while the timer ran
  tilt: { tip: { a: -0.3, k: 1.34, x: 14 } }, // and this time it fell off
  smoke: { bend: { 4: { chest: -0.4, head: -0.25, armL: 1.5, foreL: 1.4, armR: 0.7, foreR: 1.9 } }, front(c, p) { soft(c, 7, g => { for (let i = 0; i < 90; i++) { const q = noise(p.seed + i * 1.7), r = 14 + 30 * noise(i + 4), x = 20 + 600 * noise(p.seed + i * 3.1), y = 470 - 210 * q * q * noise(i + 9) - 12; g.globalAlpha = 0.6; disc(g, x, y, r, deep(TEAM[i % 5], 0.2)); disc(g, x - r * 0.1, y - r * 0.14, r * 0.9, TEAM[i % 5]); disc(g, x - r * 0.28, y - r * 0.34, r * 0.5, light(TEAM[i % 5], 0.25)); } }); } },
  asleep: { down: 3 },
  // the kick is real, whoever it lands on has been a stuffed dummy all along
  dummy: { fly: 1, side: 1, room: 74, front(g) { sack(g, 92, FLOOR + 4); } },
  ladder: { front(g, p) { for (const x of [452, 508]) line(g, [[x, -10], [x + 6, 190]], '#3a2412', 13), line(g, [[x, -10], [x + 6, 190]], '#b07f42', 8); for (let y = 24; y < 190; y += 40) line(g, [[453, y], [510, y]], '#8a5d2c', 8); const s = 1.42; person(g, bodyOf(0, p.stage), 486, 178, s, { ...STAND, legL: 0.5, shinL: -0.2, legR: -0.35, shinR: -0.9 }, { side: -1, turn: 0.12 }); } }, // whoever is changing the bulb was not told
  trip: { fall: 0 },
};
function sack(g, x, y) {
  g.save(); g.translate(x, y); g.rotate(-0.42); g.lineJoin = 'round'; const ink = '#1b1410';
  const part = (px, py, rx, ry, a, col) => { g.save(); g.translate(px, py); g.rotate(a); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, tau); g.fillStyle = fade(g, -rx, 0, rx, 0, light(col, 0.18), col, deep(col, 0.4)); g.fill(); g.strokeStyle = ink; g.lineWidth = 3; g.stroke(); g.restore(); };
  part(-22, -34, 13, 40, 0.25, '#4b4f5a'); part(20, -36, 13, 40, -0.35, '#4b4f5a'); part(-44, -118, 11, 38, 1.15, '#4b4f5a'); part(46, -124, 11, 38, -1.3, '#4b4f5a'); part(0, -102, 32, 46, 0, '#565b68'); part(4, -168, 24, 26, 0, '#c9b083');
  for (const q of [-9, 11]) { line(g, [[q - 5, -178], [q + 5, -168]], ink, 3); line(g, [[q + 5, -178], [q - 5, -168]], ink, 3); } line(g, [[-7, -156], [16, -156]], ink, 3); for (let i = 0; i < 5; i++) line(g, [[-5 + i * 5, -159], [-5 + i * 5, -153]], ink, 1.6);
  for (let i = 0; i < 16; i++) line(g, [[-20 + i * 2.6, -60], [-26 + i * 3.4, -46 + 8 * noise(i)]], '#e0c25c', 2.4); g.restore();
}

// ---------- the picture ----------
const TINT = [['#d9a45a', 0.2, 0.2], ['#e8a23c', 0.13, 0.12], ['#8fc0e0', 0.09, 0.06], ['#7fb0ff', 0.08, 0.04], ['#ffffff', 0.05, 0.02]];
// p: { stage, day, parts, seed, gag, people, stamp }. The context is W by H units.
export function paintPhoto(g, p) {
  const gag = GAGS[p.gag] ?? {}, tip = gag.tip ?? {}, bay = place(p).pic, ok = q => q.naturalWidth > 0, r = i => noise(p.seed * 3.17 + i * 1.37); g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); g.lineCap = g.lineJoin = 'round';
  g.translate(W / 2 + (tip.x ?? 0), H / 2);
  // never framed twice the same: nearer or further, a little to one side
  const far = tip.k || p.first ? 0 : r(3) ** 1.5 * 0.3, k = (tip.k ?? 1) * 1.05 + far; g.rotate((tip.a ?? 0) + (r(1) - 0.5) * 0.09); g.scale(k, k); g.translate(-W / 2 + (r(4) - 0.5) * (30 + far * 420), -H / 2 + (tip.y ?? 0) - far * 150);
  g.fillStyle = '#2a2420'; g.fillRect(-W, -H, 3 * W, 3 * H); if (ok(bay)) g.drawImage(bay, 0, 0, W, H); if (tip.a) { g.fillStyle = 'rgba(20,14,10,.55)'; g.fillRect(-W, H, 3 * W, H); }
  if (p.parts && ok(robot(p).pic)) { g.save(); g.filter = 'blur(.7px)'; g.drawImage(robot(p).pic, ROBOT.x, ROBOT.y, ROBOT.w, ROBOT.h); g.restore(); }
  g.fillStyle = fade(g, 0, 60, 0, H, 'rgba(255,236,200,0)', 'rgba(255,236,200,.1)', 'rgba(30,20,12,.3)'); g.fillRect(0, 0, W, H);
  gag.back?.(g, p);
  // who stands where: shuffled, and the runner always comes in from one side, still on his way
  const team = (p.people ?? [0, 1, 2, 3, 4]).filter(i => i !== RUNNER), left = gag.side ? gag.side < 0 : r(2) > 0.5, order = team.map(i => [r(10 + i), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]), n = order.length, gap = gag.room ?? (n > 1 ? 104 : 0), mid = W / 2 + (gag.room ? 60 : left ? 52 : -52) + (n < 2 ? (left ? 70 : -70) : 0);
  const hat = i => (c, w, X, Y, q) => { disguise(TEAM[i], 0.1 * Math.sin(i * 2 + p.seed))(c, w, X, Y, q); if (p.day === 'xmas' || p.day === 'year') { c.save(); c.translate(X * 0.1 - q * 1, Y + q * 7); c.rotate(-0.1 + 0.2 * r(i + 30)); (p.day === 'xmas' ? santaHat : partyHat)(c, 27 * q, i); c.restore(); } if (gag.wear === i) pail(c, X, Y - q * 5, q * 1.15, 0.12, true); };
  const body = (i, x, y, tall, pose, more = {}) => { shadow(g, x, y, tall * 0.3); return person(g, bodyOf(i, p.stage), x, y, tall / 185, pose, { hat: hat(i), ...more }); };
  const spots = order.map((i, at) => ({ i, x: mid + (at - (n - 1) / 2) * gap + 16 * (r(at + 20) - 0.5), y: FLOOR + (at % 2 ? 14 : -4) + 8 * (r(at + 24) - 0.5) })).sort((a, b) => a.y - b.y).sort((a, b) => ([gag.fly, gag.fall, gag.down].includes(a.i) ? 1 : 0) - ([gag.fly, gag.fall, gag.down].includes(b.i) ? 1 : 0));
  for (const { i, x, y } of spots) {
    if (gag.down === i) { shadow(g, x, FLOOR + 18, 120); person(g, bodyOf(i, p.stage), x - 96, FLOOR + 12, 1.32, { ...STAND, armL: 0.5, foreL: 1.4, armR: 0.2, foreR: 0.6, head: 0.15 }, { side: 1, turn: Math.PI / 2 - 0.05, hat: hat(i) }); g.save(); g.fillStyle = '#fff'; g.strokeStyle = '#1b1410'; g.lineWidth = 5; ['z', 'Z', 'Z'].forEach((z, q) => { g.font = `italic 800 ${24 + q * 9}px "Saira Condensed"`; g.strokeText(z, x + 70 + q * 22, FLOOR - 46 - q * 26); g.fillText(z, x + 70 + q * 22, FLOOR - 46 - q * 26); }); g.restore(); continue; }
    if (gag.fly === i) { person(g, bodyOf(i, p.stage), 214, FLOOR - 74, 1.38, { hips: 0.7, chest: 0.2, head: -0.3, legL: 1.1, shinL: -0.05, legR: 0.2, shinR: -1.5, armL: 1.6, foreL: 0.5, armR: -0.9, foreR: 1 }, { side: 1, turn: 0.18, hat: hat(i) }); continue; }
    if (gag.fall === i) { for (const [a, d] of [[0.35, -20], [0.5, -10], [1, 0]]) { g.save(); g.globalAlpha = a; g.translate(d * (x < W / 2 ? 1 : -1), d * 0.7); person(g, bodyOf(i, p.stage), x, y + 16, 1.36, { chest: -0.5, head: 0.5, armL: 2.7, foreL: 0.1, armR: 2.2, foreR: 0.3, legL: -0.3, shinL: -0.7, legR: 0.4, shinR: -1 }, { side: x < W / 2 ? -1 : 1, turn: x < W / 2 ? 0.75 : -0.75, hat: hat(i) }); g.restore(); } continue; }
    const pose = gag.bend?.[i] ? { ...POSES[1], ...gag.bend[i] } : POSES[Math.floor(r(i + 40) * POSES.length) % POSES.length], tall = 238 + 16 * r(i + 50) - (i === 4 ? 12 : 0), s = i === 1 && p.gag === 'stick' ? -1 : r(i + 60) > 0.5 ? 1 : -1, hand = body(i, x, y, tall, pose, { side: s });
    if (hand && i === 3 && !gag.bend?.[3]) gourd(g, hand.near[0], hand.near[1] - 4, tall / 185 * 0.95, 0.4);
    if (hand && i === 0 && gag.wear !== 0 && pose === POSES[0]) pail(g, hand.near[0], hand.near[1], tall / 185, 0.2, false);
  }
  // the runner: the shutter was open for as long as he took to get there
  const x0 = left ? 112 : W - 112, dir = left ? -1 : 1; shadow(g, x0, FLOOR + 22, 78); soft(g, 1.1, o => blurred(o, 13, v => o.translate(-dir * (v < 0 ? v * 0.5 : v * 1.6) * 46, 5 * Math.sin(v * 5)), () => person(o, bodyOf(RUNNER, p.stage), x0, FLOOR + 20, 1.42, RUN, { side: dir, hat: hat(RUNNER) })));
  gag.front?.(g, p); g.restore();
  // the print: its colour, dark corners, and the date the camera thinks it is
  const [col, a, flat] = TINT[p.stage]; g.save(); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = a * 2; g.fillStyle = col; g.fillRect(0, 0, W, H); g.restore(); g.fillStyle = `rgba(255,232,190,${flat * 0.5})`; g.fillRect(0, 0, W, H);
  const v = g.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.86); v.addColorStop(0, 'rgba(20,10,4,0)'); v.addColorStop(1, `rgba(20,10,4,${0.62 - p.stage * 0.09})`); g.fillStyle = v; g.fillRect(0, 0, W, H);
  if (p.stage < 2) { g.save(); g.globalCompositeOperation = 'lighter'; const up = r(70) > 0.5; g.fillStyle = fade(g, up ? 0 : W, 0, up ? 130 : W - 130, 0, 'rgba(255,120,40,.26)', 'rgba(255,120,40,0)'); g.fillRect(0, 0, W, H); g.restore(); for (let i = 0; i < 9; i++) line(g, [[W * r(i + 80), H * r(i + 90)], [W * r(i + 80) + 9 * (r(i + 95) - 0.5), H * r(i + 90) + 26 * r(i + 97)]], 'rgba(255,248,226,.32)', 1.1); }
  if (p.stamp) { g.save(); g.font = screenFont(27); g.textAlign = 'right'; g.shadowColor = '#ff5a1c'; g.shadowBlur = 9; g.fillStyle = '#ffa040'; g.fillText(p.stamp, W - 22, H - 20); g.restore(); }
}
const shadow = (g, x, y, r) => { g.save(); g.translate(x, y - 2); g.scale(1, 0.2); K.glow(g, 0, 0, r * 1.5, '#0a0604', 0.75); g.restore(); };
