// The modelled holiday props and the party guests (assets/references/festive-bake.js), ready to put in a room. Their two
// sheets are asked for on a holiday only.
import { sheet, blot, CELLS } from './props.js';
import { PROP, PROPS, GUEST_POSES, GUESTS } from './festive-cells.js';
import { day } from './day.js';

// The same red work boot goes from the tree to the camel's nose. Both rooms and events
// use the same artwork, fetched only for the two days that the Kings are here.
let reyes, loading;
export const kings = () => day.up.has('reyes') && reyes;
export function hangKings() {
  return loading ??= import('./reyes.js').then(m => {
    reyes = m;
    if (kings()) m.ready();
  }).catch(error => { loading = null; console.error(error); });
}

const at = new Map(PROPS.map(([name, o], i) => [name, { i, ...o }]));
export const artReady = () => Promise.all([sheet('festive-props').ready, sheet('guests').ready]);
// Draws a prop with its foot at (x, y); u is pixels to a unit of its world, in which a person is 185 tall. turn tips it
// about a point up above its foot; wide squeezes it, as when it comes round a bend.
export function prop(c, name, x, y, u, { flip = false, turn = 0, up = 0, wide = 1 } = {}) {
  const s = sheet('festive-props'), p = at.get(name); if (!s.ok || !p) return false;
  const w = p.size * u, h = w * PROP.h / PROP.w, foot = w * PROP.foot / PROP.w;
  c.save(); c.translate(x, y); if (flip || wide !== 1) c.scale(flip ? -wide : wide, 1); if (turn) { c.translate(0, -up * u); c.rotate(turn); c.translate(0, up * u); }
  c.drawImage(s.pic, p.i % PROP.cols * PROP.w, Math.floor(p.i / PROP.cols) * PROP.h, PROP.w, PROP.h, -w / 2, foot - h, w, h); c.restore(); return true;
}
// The same in a room, u in the room's own pixels.
export function standProp(c, e, name, x, y, z, u, { shade = 0.42, ...o } = {}) {
  const p = at.get(name), k = e.s(z), X = e.X(x, z); if (X + p.size * u * k < -e.W / 2 || X - p.size * u * k > e.W / 2) return;
  if (shade) blot(c, e, x, y, z, p.size * u * 0.33, shade); prop(c, name, X, e.Y(y, z), u * k, o);
}
// One of the eight in party clothes, to hand to stand(). Those with something on their head already are left without a hat.
const TOP = [30, 35, 36, 0, 28, 0, 30, 27], HATLESS = new Set([3, 5]);
export function guest(i, pose) {
  const s = sheet('guests'); if (!s.ok) return null; const who = i % GUESTS, n = who * GUEST_POSES.length + Math.max(0, GUEST_POSES.indexOf(pose));
  return { pic: s.pic, x: n % 10 * CELLS.w, y: Math.floor(n / 10) * CELLS.h, kind: 'guest', bare: HATLESS.has(who), top: TOP[who], pose, n: who * 21 };
}
