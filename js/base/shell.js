// The cut-away itself: the slabs between floors, the outer walls, the lift that follows the page as it is scrolled.
import { K, clamp, lerp, tau, noise, rgba, light, deep, fade, line, poly, disc, glow, isWide, allFloors, isReduced } from './engine.js';
import { flatFont, hazard, pipe, crew, putCrew, FRAME, rivet } from './props.js';
import { slabLights } from './festive.js';
import { dark } from './rest.js';

export const slabHeight = full => full ? 40 : 28;

function concrete(c, era, x, y, w, h, seed) {
  c.fillStyle = fade(c, 0, y, 0, y + h, light(era.concrete, 0.14), era.concrete, era.concreteDeep); c.fillRect(x, y, w, h);
  for (let i = 0; i < w * h / 70; i++) { const px = x + w * noise(i * 1.7 + seed), py = y + h * noise(i * 2.9 + seed), r = 0.6 + 2.2 * noise(i + seed); disc(c, px, py, r, i % 3 ? 'rgba(0,0,0,.13)' : 'rgba(255,255,255,.13)'); }
  for (let i = 0; i < w / 160; i++) { let p = [x + w * noise(i * 7 + seed), y], pts = [p]; for (let q = 0; q < 5; q++) { p = [p[0] + (noise(i * 5 + q + seed) - 0.5) * 22, p[1] + h / 5]; pts.push(p); } line(c, pts, 'rgba(0,0,0,.3)', 0.9); }
}

const plates = new Map(); // where each slab's own sign stands
// The floor's slab along the bottom, cut through: hazard lip, concrete, steel and the pipes that run inside it.
export function slab(c, e, era, label) {
  const h = e.slab, half = e.open + (e.full ? 30 : 0), name = 'slab' + era.name + label;
  e.layer(c, name, 0, [-half, -h - e.rise, half, -e.rise], g => {
    g.translate(0, e.rise);
    concrete(g, era, -half, 0, 2 * half, h, label.length * 3);
    g.fillStyle = fade(g, 0, 0, 0, 9, light(era.steel, 0.5), era.steel, deep(era.steel, 0.5)); g.fillRect(-half, 0, 2 * half, 9);
    hazard(g, -half, 2, 2 * half, 5, era.floorLine);
    g.fillStyle = fade(g, 0, h - 7, 0, h, light(era.steel, 0.2), deep(era.steel, 0.6)); g.fillRect(-half, h - 7, 2 * half, 7);
    for (let x = -half + 10; x < half; x += 24) disc(g, x, h * 0.62, 1.7, '#5a4a3c');
    for (let i = 0; i < half / 90; i++) { const x = -half + 2 * half * noise(i * 11 + label.length), r = h * (0.13 + 0.09 * noise(i + 4)), y = h * 0.5; disc(g, x, y, r + 2.4, deep(era.steel, 0.5)); disc(g, x, y, r + 0.8, light(era.steel, 0.2)); disc(g, x, y, r, '#0b0d10'); disc(g, x - r * 0.3, y + r * 0.3, r * 0.45, [era.trim, '#2f6fb0', era.floorLine][i % 3]); }
    const size = e.full ? 19 : 13; g.font = flatFont(size); const w = g.measureText(label).width + size * 1.6, x = e.full ? -w / 2 : -half + 62;
    g.save(); g.transform(1, 0, -0.14, 1, 0, 0);
    g.fillStyle = '#14161b'; g.fillRect(x, h * 0.27, w, size * 1.32); g.strokeStyle = era.floorLine; g.lineWidth = 1.4; g.strokeRect(x + 1.5, h * 0.27 + 1.5, w - 3, size * 1.32 - 3);
    g.fillStyle = '#fff3d6'; g.textBaseline = 'middle'; g.fillText(label, x + size * 0.8, h * 0.27 + size * 0.7); g.restore();
    plates.set(name, [x, x + w]);
  });
  slabLights(c, e, ...(plates.get(name) || [0, 0]));
}

// The room's shadowy lip under the slab above, so the opening reads as an opening.
export function lip(c, e, era) {
  if (e.f.name !== 'hangar') dark(c, e);
  const y = -e.top, half = e.open;
  c.fillStyle = fade(c, 0, y, 0, y + (e.full ? 46 : 26), 'rgba(4,5,9,.72)', 'rgba(4,5,9,0)'); c.fillRect(-half, y, 2 * half, e.full ? 46 : 26);
  if (e.full) for (const s of [-1, 1]) { c.fillStyle = fade(c, s * half, 0, s * (half - 60), 0, 'rgba(4,5,9,.6)', 'rgba(4,5,9,0)'); c.fillRect(s > 0 ? half - 60 : -half, y, 60, e.top); }
}
// The outer wall's cut edge on wide screens.
export function walls(c, e, era) {
  if (!e.full) return;
  const h = e.H;
  for (const s of [-1, 1]) {
    const x0 = s > 0 ? e.open : -e.open - 30;
    e.layer(c, 'wall' + s + era.name, 0, [x0, -e.slab - e.rise, x0 + 30, e.fy], g => {
      concrete(g, era, x0, -e.fy, 30, h, s + 5);
      const inner = s > 0 ? x0 : x0 + 22, outer = s > 0 ? x0 + 25 : x0;
      g.fillStyle = fade(g, inner, 0, inner + 8, 0, light(era.steel, 0.4), era.steel, deep(era.steel, 0.5)); g.fillRect(inner, -e.fy, 8, h);
      g.fillStyle = fade(g, outer, 0, outer + 5, 0, light(era.wallLight, 0.2), era.wall); g.fillRect(outer, -e.fy, 5, h);
      for (let y = -e.fy + 14; y < e.slab + e.rise; y += 26) { disc(g, x0 + 15, y, 1.7, '#5a4a3c'); rivet(g, inner + 4, y + 9, 1.4, era.steel); }
    });
  }
}

// ---------- the lift ----------
// It rides level with the middle of the window, so scrolling is riding it down.
const lift = { y: null, v: 0 };
export function moveLift(dt) {
  const fl = allFloors(); if (!fl.length || !(fl[0].H > 0)) return;
  const first = fl.find(f => f.name === 'deck') || fl[0], end = fl[fl.length - 1], want = clamp(scrollY + innerHeight * 0.56, first.top + 90, end.top + end.e.fy - 4);
  if (lift.y === null || isReduced()) lift.y = want;
  const k = 1 - Math.pow(0.002, dt || 0), y = lerp(lift.y, want, k);
  lift.v = dt ? (y - lift.y) / dt : 0; lift.y = y;
}
export const liftX = e => e.full ? -e.open + 34 : -e.open + 21;
export function drawLift(c, e, era, { first = false, last = false } = {}) {
  const x = liftX(e), w = e.full ? 46 : 29, h = e.full ? 84 : 56, z = 26, name = 'shaft' + era.name + first + last, half = w / 2 + 5;
  e.layer(c, name, z, [x - half, -e.rise, x + half, e.top + 40], g => {
    const y = -(e.top + 40), tall = e.top + 40 + e.rise;
    g.fillStyle = 'rgba(6,8,12,.42)'; g.fillRect(x - half, y, 2 * half, tall);
    for (const s of [-1, 1]) { const q = x + s * (half - 2.5); g.fillStyle = fade(g, q - 2.5, 0, q + 2.5, 0, light(era.steel, 0.5), era.steel, deep(era.steel, 0.6)); g.fillRect(q - 2.5, y, 5, tall); }
    for (let yy = e.rise - 14; yy > y; yy -= 44) { g.fillStyle = deep(era.steel, 0.25); g.fillRect(x - half, yy, 2 * half, 3); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(x - half, yy, 2 * half, 1); }
  });
  if (lift.y === null) return;
  const y = e.fy + e.f.top - lift.y; // the car's floor, in this room
  if (y > e.top + h + 60 || y < -h - e.rise - 60) return;
  const s = e.s(z), X = e.X(x, z), Y = e.Y(y, z), ww = w * s, hh = h * s;
  c.save();
  line(c, [[X - ww * 0.14, Y - hh], [X - ww * 0.14, e.Y(e.top + 60, z)]], '#101317', 1.6); line(c, [[X + ww * 0.14, Y - hh], [X + ww * 0.14, e.Y(e.top + 60, z)]], '#101317', 1.6);
  glow(c, X, Y - hh * 0.5, hh, era.lamp, 0.5);
  c.fillStyle = fade(c, 0, Y - hh, 0, Y, light(era.lamp, 0.55), rgba(era.lamp, 0.55), rgba(era.lamp, 0.22)); c.fillRect(X - ww / 2, Y - hh, ww, hh);
  const who = crew(era, 1, Math.abs(lift.v) > 30 ? 'stand' : 'board', 'officer'), th = hh * 0.74;
  if (who) putCrew(c, who, X - th * FRAME.tall * FRAME.ratio / 2, Y - th * FRAME.tall * (1 - FRAME.foot) - 3, th * FRAME.tall * FRAME.ratio, th * FRAME.tall);
  c.fillStyle = fade(c, X - ww / 2, 0, X + ww / 2, 0, 'rgba(255,255,255,.4)', 'rgba(255,255,255,.04)', 'rgba(255,255,255,.2)'); c.fillRect(X - ww / 2, Y - hh, ww, hh);
  c.strokeStyle = light(era.trim, 0.1); c.lineWidth = 2.6; c.strokeRect(X - ww / 2, Y - hh, ww, hh); line(c, [[X, Y - hh], [X, Y]], rgba(era.trim, 0.8), 1.4);
  for (const [yy, k] of [[Y - hh - 7, 9], [Y - 2, 8]]) { c.fillStyle = fade(c, 0, yy, 0, yy + k, light(era.trim, 0.35), era.trim, deep(era.trim, 0.5)); c.fillRect(X - ww / 2 - 3, yy, ww + 6, k); }
  c.restore();
}
