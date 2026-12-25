// The command deck: the roll-call screen is its main screen, and the shift works around it. Above: the gantry of lamps
// and the row of side monitors. Below: the operators at their desks, seen from behind, and the officer of the watch.
import { K, clamp, lerp, tau, noise, rgba, light, deep, fade, line, poly, disc, glow, frac } from './engine.js';
import { models, crew, stand, walker, panel, girder, hazard, pipe, lampStrip, shaft, monitor, once, machine, flatFont, screenFont, blot } from './props.js';
import { slab, lip, walls, drawLift, slabHeight } from './shell.js';
import { outside } from './outside.js';
import { deckFestive, deckBack, deckFront } from './festive.js';
import { overhead, console_, deckWall, slot } from './consoles.js';
import { stageOfEra } from './looks.js';
import { events } from './events.js';

export const deck = {
  slab: slabHeight,
  draw(c, e) {
    const era = e.state.era, M = models(), full = e.full, open = e.open, top = e.top, Z = full ? 620 : 460, half = open * 1.42, L = e.keep('lamps', () => M.lamps({ ...era.lights, amb: 0.5 })), k = full ? 1 : 0.7;
    outside(c, e, era, 'ground');
    c.save(); c.beginPath(); c.rect(-open, -top, 2 * open, top + e.slab); c.clip();
    c.fillStyle = era.wallDeep; c.fillRect(-open, -top, 2 * open, top + e.slab);
    e.layer(c, 'back', Z, [-half, 0, half, top], g => wall(g, era, half, top, e.state));
    for (const s of [-1, 1]) e.side(c, 'side' + s, { x: s * half, z1: Z, y1: top, tw: 700, th: 512 }, (g, w, h) => { for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) panel(g, era, i * w / 5, j * h / 4, w / 5, h / 4, i * 5 + j * 11 + s, -0.1); for (let i = 0; i < 5; i++) { K.glow(g, (i + 0.5) * w / 5, h * 0.5, 60, era.lamp, 0.5); } });
    e.level(c, 'ceiling', { y: top, z1: Z, half, tw: 900, th: 400 }, (g, w, h) => {
      g.fillStyle = fade(g, 0, 0, 0, h, era.wall, era.wallDeep); g.fillRect(0, 0, w, h);
      for (let i = 0; i < 10; i++) for (let j = 0; j < 4; j++) panel(g, era, i * w / 10, j * h / 4, w / 10, h / 4, i * 3 + j * 7, -0.22);
      for (let j = 0; j < 4; j++) { const y = (j + 0.5) * h / 4; for (let i = 0; i < 5; i++) { const x = (i + 0.5) * w / 5; K.glow(g, x, y, 90, era.lamp, 0.7); g.fillStyle = era.lampHot; g.fillRect(x - 50, y - 5, 100, 10); } }
    });
    e.level(c, 'floor', { y: 0, z1: Z, half, tw: 1200, th: 500 }, (g, w, h) => {
      g.fillStyle = fade(g, 0, 0, 0, h, light(era.floor, 0.1), era.floor, deep(era.floor, 0.25)); g.fillRect(0, 0, w, h);
      for (let i = 0; i < 24; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.1)'; g.fillRect(i * w / 24, j * h / 8, w / 24, h / 8); }
      g.fillStyle = fade(g, 0, 0, 0, h, deep(era.trim, 0.2), era.trim); g.fillRect(w * 0.44, 0, w * 0.12, h); for (const x of [0.44, 0.56]) { g.fillStyle = '#ffcb42'; g.fillRect(w * x - 3, 0, 6, h); }
      g.save(); g.globalCompositeOperation = 'lighter'; g.translate(w / 2, h * 0.4); g.scale(1, 0.4); K.glow(g, 0, 0, w * 0.5, '#7be79a', 0.3); g.restore();
      g.fillStyle = fade(g, 0, 0, 0, h * 0.4, 'rgba(0,0,0,.4)', 'rgba(0,0,0,0)'); g.fillRect(0, 0, w, h);
    });
    // a gallery at the back with people crossing
    for (let i = 0; i < (full ? 3 : 2); i++) walker(c, e, era, i + 1, { x0: -half * (0.8 - i * 0.2), x1: half * (0.75 - i * 0.3), v: 30 + i * 6, off: i * 13, wait: 5 }, { z: Z * (0.86 - i * 0.12), tall: 66 * k + 8, kind: i === 1 ? 'officer' : 'worker' });
    deckBack(c, e, top); hang(c, e, era, top, k);
    desks(c, e, era, L, k);
    deckFront(c, e); events(c, e, 'deck'); lip(c, e, era); drawLift(c, e, era);
    c.restore();
    walls(c, e, era); slab(c, e, era, '1F · HANGAR');
  },
};
function wall(g, era, half, top, st) {
  const pw = 92, rows = 5;
  for (let x = -half, i = 0; x < half; x += pw, i++) for (let j = 0; j < rows; j++) panel(g, era, x, -top + j * top / rows, pw, top / rows, i * 7 + j * 3, -0.06);
  if (stageOfEra(era) !== 2) deckWall(g, era, Math.max(0, stageOfEra(era)), half, top); else {
  // wall screens left and right of the main one, top and bottom, so both gaps show some
  const kinds = [2, 0, 1, 3];
  for (let i = -5; i <= 5; i++) for (const [j, y] of [[0, -top * 0.985], [1, -top * 0.24]]) { const w = half * 0.15, x = i * half * 0.18 - w / 2, h = top * 0.15; if (y + h > -6) continue; monitor(g, x, y, w, h, i % 3 ? era.screen : era.accent, kinds[(i + 5 + j) % 4], i * 3 + j); K.glow(g, x + w / 2, y + h / 2, w * 0.7, era.screen, 0.16); }
  }
  for (const y of [-top * 0.8, -top * 0.27]) { g.fillStyle = fade(g, 0, y, 0, y + 12, light(era.steel, 0.3), deep(era.steel, 0.4)); g.fillRect(-half, y, 2 * half, 12); hazard(g, -half, y + 3, 2 * half, 6, era.floorLine); }
  g.fillStyle = fade(g, 0, -top, 0, 0, rgba(era.haze, 0.2), rgba(era.haze, 0.45), rgba(era.haze, 0.2)); g.fillRect(-half, -top, 2 * half, top);
}
// The lamp gantry and the hanging monitors over the main screen.
function hang(c, e, era, top, k) {
  const stage = Math.max(0, stageOfEra(era));
  if (stage !== 2) { const n = e.full ? 7 : 3, z = 150, dy = overhead(c, e, era, stage, top, n, z) || 0, [x, d, w, h] = slot(e, (n - 1) / 2, n), s = e.s(z), [X, Y] = e.at(x, top - d + dy, z), q = stage === 1 ? 0.14 : 0.06; deckFestive(c, X, Y + h * q * s, w * (1 - 2 * q) * s, h * (1 - 2 * q) * s, era); return; }
  const o = e.open, full = e.full, h = full ? 66 : 36, z = 150, n = full ? 7 : 3, w = 2 * o * 1.02 / n;
  e.layer(c, 'hang', z, [-o * 1.2, top - h - (full ? 58 : 36), o * 1.2, top + 6], g => {
    girder(g, -o * 1.2, -top, o * 1.2, full ? 22 : 13, era.steel, full ? 26 : 16);
    for (let i = 0; i < n; i++) {
      const x = -o * 1.02 + (i + 0.5) * w, y = -top + (full ? 38 : 21), ww = w * 0.74;
      for (const s of [-1, 1]) line(g, [[x + s * ww * 0.36, y], [x + s * ww * 0.36, -top + 10]], '#1b1f25', 3 * k);
      K.glow(g, x, y + h / 2, ww * 0.8, era.screen, 0.3);
      monitor(g, x - ww / 2, y, ww, h, [era.screen, era.accent, '#ffcb42'][i % 3], [0, 2, 1, 3][i % 4], i * 5 + 2);
      if (i === (n - 1) / 2) { g.fillStyle = '#0c1512'; g.fillRect(x - ww / 2, y, ww, h); g.fillStyle = era.lampHot; g.textAlign = 'center'; g.font = flatFont(h * 0.5); g.fillText('ON AIR', x, y + h * (full ? 0.46 : 0.68)); if (full) { g.font = screenFont(h * 0.24); g.fillStyle = era.screen; g.fillText(String(e.state.done).padStart(2, '0') + '/' + e.state.parts + ' ONLINE', x, y + h * 0.82); } }
    }
  });
  { const x = 0, [X, Y] = e.at(x, top - (full ? 38 : 21), z), s = e.s(z); deckFestive(c, X, Y, w * 0.74 * s, h * s, era); }
  // a slow sweep across the outer monitors
  const u = frac(e.t * 0.07);
  for (let i = 0; i < n; i++) { const x = -o * 1.02 + (i + 0.5) * w, p = e.at(x - w * 0.37 + w * 0.74 * u, top - (full ? 38 : 21), z), s = e.s(z); c.fillStyle = rgba(era.screen, 0.3); c.fillRect(p[0], p[1], 2, h * s); }
}
// The front row: desks curving round the officer's stand, an operator at each.
function desks(c, e, era, L, k) {
  const M = models(), full = e.full, o = e.open, n = full ? 8 : 4, tall = full ? 72 : 52, zF = full ? 130 : 96;
  const stage = Math.max(0, stageOfEra(era)), desk = stage !== 2 ? console_(era, stage) : once('desk' + era.name, () => {
    const { block, join, move, mats, details, texture } = M, st = mats.paint(light(era.wall, 0.12)), dk = mats.plastic('#1a1f26'), scr = i => texture(160, 90, (g, w, h) => monitor(g, 4, 4, w - 8, h - 8, i ? era.accent : era.screen, i ? 1 : 0, i * 7)), wh = mats.paint('#ffffff', { spec: 0, emit: 0.7 });
    return join(move(block(84, 26, 26, st, { bevel: 4, sides: { front: { m: st, d: details.all(details.panel({ inset: 0.1, u: [0.5] }), details.vent(0.14, 0.24, 0.42, 0.7, 4, rgba(era.lamp, 0.8))) } } }), { at: [0, 0, 0] }), move(block(90, 4, 32, mats.paint(era.trim), { bevel: 1.4 }), { at: [0, 26, -2] }),
      ...[-22, 22].map((x, i) => move(block(38, 22, 4, dk, { bevel: 1, sides: { front: { m: wh, tex: scr(i) } } }), { at: [x, 32, 8], turn: [-0.14, 0, 0] })));
  });
  const items = [];
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1, x = u * o * (full ? 0.9 : 0.94), z = zF + 46 * (1 - Math.abs(u)); if (Math.abs(u) < (full ? 0.2 : 0.1)) continue; items.push({ i, x, z }); }
  items.sort((a, b) => b.z - a.z);
  for (const { i, x, z } of items) {
    machine(c, e, 'desk', desk, x, 0, z, { L, w: 104, h: 74, scale: full ? 1.15 : 0.84, shadow: 0.4 });
    const p = e.at(x, (full ? 52 : 38), z); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, p[0], p[1], full ? 58 : 40, era.screen, 0.22); c.restore();
    const turn = Math.floor(e.t / 1.1 + i * 1.7) % 5;
    stand(c, e, crew(era, i, turn === 3 ? 'standb' : 'type' + turn % 2 + 'b'), x, 0, z - (full ? 44 : 32), tall, { flip: i % 2 === 1 });
  }
  // the officer of the watch on a low stand, and a runner with a clipboard
  if (full) { e.layer(c, 'stand', 40, [-70, -2, 70, 12], g => { g.fillStyle = fade(g, 0, -10, 0, 0, light(era.steel, 0.4), deep(era.steel, 0.4)); g.fillRect(-60, -10, 120, 10); hazard(g, -60, -4, 120, 4, era.floorLine); }); }
  stand(c, e, crew(era, 0, Math.floor(e.t / 4) % 3 === 1 ? 'type0b' : 'standb', 'officer'), 0, full ? 10 : 0, 40, tall * 1.06);
  walker(c, e, era, 4, { x0: -o * 0.86, x1: o * 0.8, v: full ? 48 : 34, wait: 6, off: 5 }, { z: 12, tall: tall * 1.04 });
}
