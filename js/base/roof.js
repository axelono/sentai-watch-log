// The roof under the header: radar, masts, a landing pad with the scout on it, and the city behind.
import { K, clamp, lerp, tau, noise, rgba, light, deep, fade, line, poly, disc, glow, frac } from './engine.js';
import { models, crew, stand, walker, blot, panel, girder, tower, hazard, pipe, lampStrip, once, plateFont, flatFont } from './props.js';
import { slab, walls, slabHeight, liftX } from './shell.js';
import { outside } from './outside.js';
import { roofWings } from './wings.js';
import { roofFestive, roofFront } from './festive.js';
import { events } from './events.js';

const B = Math.PI / 2;
export const roof = {
  slab: slabHeight,
  draw(c, e) {
    const era = e.state.era, M = models(), full = e.full, open = e.open, L = e.keep('lamps', () => M.lamps({ ...era.lights, amb: 0.5 }));
    outside(c, e, era, 'sky');
    // the deck of the roof, just catching the light
    e.level(c, 'deck', { y: 0, z0: 0, z1: 420, half: open + 30, tw: 900, th: 200 }, (g, w, h) => {
      g.fillStyle = fade(g, 0, 0, 0, h, light(era.concrete, 0.2), era.concrete); g.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) line(g, [[i * w / 12, 0], [i * w / 12, h]], 'rgba(0,0,0,.3)', 2); hazard(g, 0, h - 16, w, 16, era.floorLine);
    });
    const k = full ? 1 : 0.62, u = q => q * k;
    // plant along the back edge
    e.layer(c, 'plant', 330, [-open - 40, -4, open + 40, u(190)], g => {
      const hw = open + 40;
      for (let i = 0; i < hw / u(60); i++) {
        const x = -hw + 2 * hw * (i + 0.5) / (hw / u(60)), n = noise(i * 3.7), h = u(26 + 46 * n), w = u(48 + 34 * noise(i + 8));
        g.fillStyle = fade(g, x - w / 2, 0, x + w / 2, 0, light(era.wall, 0.3), era.wall, deep(era.wall, 0.4)); g.fillRect(x - w / 2, -h, w, h);
        g.fillStyle = 'rgba(0,0,0,.4)'; for (let q = 0; q < 4; q++) g.fillRect(x - w * 0.36, -h * 0.82 + q * h * 0.14, w * 0.72, h * 0.06);
        if (n > 0.55) pipe(g, [[x - w * 0.2, -h], [x - w * 0.2, -h - u(28)], [x + w * 0.5, -h - u(28)], [x + w * 0.5, 0]], u(3.4), era.steel);
        if (i % 4 === 1) { tower(g, x, -u(170), u(16), -h, era.trim, u(18)); }
      }
      g.fillStyle = fade(g, 0, -u(16), 0, 0, light(era.steel, 0.3), deep(era.steel, 0.3)); g.fillRect(-hw, -u(14), 2 * hw, u(14));
    });
    for (let i = 0, hw = open + 40, n = Math.floor(hw / u(60)); i < n; i++) if (i % 4 === 1) { const x = -hw + 2 * hw * (i + 0.5) / (hw / u(60)), a = 0.55 + 0.45 * Math.sin(e.t * 1.1 + i), p = e.at(x + u(8), u(176), 330); glow(c, p[0], p[1], 26 * k, '#ff5a3c', e.still ? 0.6 : 0.35 + 0.5 * a); disc(c, p[0], p[1], 2.4, '#ffd0c0'); }
    roofWings(c, e, era);
    dish(c, e, era, -open * (full ? 0.6 : 0.52), 210, u(150), L);
    pad(c, e, era, open * (full ? 0.52 : 0.42), 170, u(1), L);
    if (full) dish(c, e, era, open * 0.9, 260, 92, L, 2.4);
    roofFestive(c, e);
    // people up top
    walker(c, e, era, 1, { x0: -open * 0.24, x1: open * 0.16, v: 28, wait: 4, off: 3 }, { z: 110, tall: full ? 54 : 40, rest: 'look' });
    stand(c, e, crew(era, 2, 'wave' + Math.floor(e.t * 1.8) % 2), open * 0.2, 0, 90, full ? 54 : 40);
    // the parapet, the liftshaft's head and the sign
    const x = liftX(e), w = full ? 74 : 44, h = full ? 66 : 40;
    e.layer(c, 'head', 30, [x - w / 2 - 6, 0, x + w / 2 + 6, h + 16], g => { panel(g, era, x - w / 2, -h, w, h, 3); g.fillStyle = fade(g, 0, -h - 12, 0, -h, light(era.trim, 0.3), deep(era.trim, 0.3)); g.fillRect(x - w / 2 - 5, -h - 9, w + 10, 9); g.fillStyle = '#12161b'; g.fillRect(x - w * 0.28, -h * 0.76, w * 0.56, h * 0.76); g.fillStyle = rgba(era.lamp, 0.55); g.fillRect(x - w * 0.24, -h * 0.7, w * 0.48, h * 0.7); line(g, [[x, -h * 0.7], [x, 0]], '#12161b', 2); hazard(g, x - w / 2, -7, w, 7, era.floorLine); });
    e.layer(c, 'rail', 6, [-open - 30, 0, open + 30, 30], g => { const y = full ? -26 : -17; for (let q = -open - 30; q <= open + 30; q += full ? 46 : 30) pipe(g, [[q, 0], [q, y]], 1.2, era.steel); for (const f of [1, 0.52]) pipe(g, [[-open - 30, y * f], [open + 30, y * f]], 1.2, light(era.steel, 0.2)); });
    roofFront(c, e); events(c, e, 'roof');
    if (full) for (const s of [-1, 1]) { c.fillStyle = fade(c, 0, 0, 0, e.slab, light(era.concrete, 0.1), era.concreteDeep); c.fillRect(s > 0 ? open : -open - 30, 0, 30, e.slab); }
    slab(c, e, era, '2F · COMMAND DECK');
  },
};
// A radar dish on a tripod, turning slowly.
export function dish(c, e, era, x, z, r, L, off = 0) {
  const M = models(), a = Math.sin(e.t * 0.22 + off) * 0.95 + 0.1, big = once('dish' + era.name, () => {
    const wh = M.mats.paint('#eef1ee', { two: true }), st = M.mats.metal(era.steel), red = M.mats.paint(era.trim);
    const bowl = M.surface((u, v) => { const q = u * tau, R = v * 50; return [Math.cos(q) * R, Math.sin(q) * R, -0.0085 * R * R]; }, 20, 6, wh, { seam: true });
    return M.join(bowl, M.move(M.lathe([[50, -1.6], [52, 0], [50, 1.6]], 24, red), { turn: [B, 0, 0], at: [0, 0, -21] }), ...[0, 1, 2].map(i => M.tube([[Math.cos(i * tau / 3) * 44, Math.sin(i * tau / 3) * 44, -17], [0, 0, -46]], 1.1, 5, st)), M.move(M.ball(4, red, 10, 6), { at: [0, 0, -47] }), M.move(M.block(16, 16, 14, st, { bevel: 3 }), { at: [0, -8, 8] }));
  });
  const s = r / 100;
  e.layer(c, 'mast' + x.toFixed(0), z, [x - r * 0.4, 0, x + r * 0.4, r * 0.72], g => { tower(g, x - r * 0.12, -r * 0.66, r * 0.24, 0, era.steel, r * 0.2); for (const q of [-1, 1]) line(g, [[x, -r * 0.55], [x + q * r * 0.34, 0]], deep(era.steel, 0.2), 3.4); });
  M.draw(c, e.P, big, { at: [x, r * 0.78, z], turn: [0.42, a, 0], scale: s }, L, { seam: 0.7 });
}
// The pad and the scout parked on it.
export function pad(c, e, era, x, z, k, L) {
  const M = models(), y = 12 * k, r = 118 * k;
  const base = once('pad' + era.name + k, () => { const st = M.mats.metal(era.steel), dk = M.mats.plastic('#2a2e34'), hz = M.mats.paint(era.floorLine); return M.join(M.lathe([[r, 0], [r * 1.03, y * 0.6], [r, y], [r * 0.9, y]], 36, st), M.lathe([[r * 0.9, y], [r * 0.82, y]], 36, hz), M.lathe([[r * 0.82, y], [0, y]], 36, dk)); });
  const jet = scout(era);
  M.draw(c, e.P, base, { at: [x, 0, z] }, L, { seam: 0.7 });
  blot(c, e, x, y, z, 74 * k, 0.5);
  M.draw(c, e.P, jet, { at: [x, y, z], turn: [0, Math.PI - 0.42, 0], scale: 1.08 * k }, L, { seam: 0.7 });
  for (let i = 0; i < 6; i++) { const a = i * tau / 6 + 0.3, p = e.at(x + Math.cos(a) * r * 0.95, y + 3, z + Math.sin(a) * r * 0.95); glow(c, p[0], p[1], 13 * k, era.lamp, e.still ? 0.7 : 0.45 + 0.4 * Math.sin(e.t * 1.3 - i)); }
}
// The scout itself, nose to +x.
export function scout(era) {
  const M = models();
  return once('jet' + era.name, () => {
    const { block, move, join, plate, lathe, mats, loft, details, mirror } = M, wh = mats.paint('#eef1f0'), red = mats.paint(era.trim), dk = mats.metal('#4a525c'), gl = mats.glass('#123048', { alpha: 1 }), ye = mats.paint('#ffcb42');
    const hull = move(loft([{ y: -78, rx: 9, rz: 8, e: 2.4 }, { y: -60, rx: 15, rz: 13, e: 2.6 }, { y: -10, rx: 18, rz: 16, e: 2.6 }, { y: 30, rx: 14, rz: 13, e: 2.3 }, { y: 62, rx: 7, rz: 7 }, { y: 84, rx: 1, rz: 1 }]).mesh(16, 14, wh), { turn: [0, 0, -B], at: [0, 30, 0] });
    const wing = move(plate([[-46, 0], [6, 0], [-34, 58], [-58, 58]], 4, red, { bevel: 1 }), { turn: [-B, 0, 0], at: [-8, 30, -12] });
    const fin = move(plate([[-78, 0], [-44, 0], [-66, 40], [-82, 40]], 4, red, { bevel: 1 }), { at: [0, 42, -2] });
    return join(hull, wing, move(mirror(move(wing, { turn: [0, Math.PI, 0] })), {}), fin, move(M.ball(1, gl, 14, 8), { at: [34, 41, 0], scale: [20, 9, 9] }), move(lathe([[8, 0], [10, 8], [7, 16], [0, 14]], 14, dk), { turn: [0, 0, B], at: [-72, 30, 0] }), ...[[-30, -14], [-30, 14], [36, 0]].map(([a, b]) => move(block(5, 18, 5, dk, { bevel: 1 }), { at: [a, 0, b] })), move(block(30, 3, 33, ye, { bevel: 1 }), { at: [6, 44, 0] }));
  });
}
