// The animals of the New Year as pictures: the robot of the year (big) and the little ones that jump the fence (small).
// Modelled and baked in assets/references/zodiac-bake.js; a sheet is asked for only while its animal is on the page.
import { sheet, blot } from './props.js';
import { cellOf, SMALL, POSES, MINI, RUNS, footOf } from './zodiac-cells.js';

const names = list => new Map(list.map(([name], i) => [name, i])), BIGS = Object.fromEntries(Object.entries(POSES).map(([k, list]) => [k, names(list)])), MINIS = names(MINI);
export const animalsReady = kinds => Promise.all(kinds.filter(Boolean).flatMap(k => [sheet('year-' + k).ready, ...(k === 'horse' ? [] : [sheet('year-' + k + '-small').ready])]));
// Draws one cell with the animal's feet at (x, y) on the canvas; u is screen pixels to a unit of the animal's world, in
// which the big ones stand about 130 tall and the small ones 60. turn tips it over about its feet.
function put(c, s, C, i, x, y, u, { flip = false, alpha = 1, turn = 0 } = {}) {
  const w = (C.x1 - C.x0) * u, h = w * C.h / C.w, mid = -C.x0 / (C.x1 - C.x0) * w, ga = c.globalAlpha;
  c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); if (turn) c.rotate(turn);
  c.globalAlpha = ga * alpha; c.drawImage(s.pic, i % C.cols * C.w, Math.floor(i / C.cols) * C.h, C.w, C.h, -mid, -h * (1 - footOf(C)), w, h); c.restore();
}
// lit goes from 0, its lamps dark, to 1.
export function big(c, kind, pose, x, y, u, { lit = 1, ...o } = {}) {
  const s = sheet('year-' + kind); if (!s.ok) return;
  const C = cellOf(kind), list = BIGS[kind], i = list.get(pose) ?? 0, rows = Math.ceil(list.size / C.cols) * C.cols, a = o.alpha ?? 1;
  if (lit < 1) put(c, s, C, i, x, y, u, o);
  if (lit > 0) put(c, s, C, i + rows, x, y, u, { ...o, alpha: a * lit });
}
// The stride at t strides from the start.
export const running = (kind, t) => 'run' + Math.floor((t - Math.floor(t)) * RUNS[kind]);
export function small(c, kind, pose, x, y, u, o) { const s = sheet('year-' + kind + '-small'); if (s.ok) put(c, s, SMALL, MINIS.get(pose) ?? 0, x, y, u, o); }
// The same in a room: feet at (x, y, z), tall in world pixels.
export function standBig(c, e, kind, pose, x, y, z, tall, o = {}) { blot(c, e, x, y, z, tall * 0.42, 0.5); big(c, kind, pose, e.X(x, z), e.Y(y, z), tall / 130 * e.s(z), o); }
export function standSmall(c, e, kind, pose, x, y, z, tall, o = {}) { blot(c, e, x, y, z, tall * 0.4, 0.4); small(c, kind, pose, e.X(x, z), e.Y(y, z), tall / 60 * e.s(z), o); }
