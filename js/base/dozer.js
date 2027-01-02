// Somebody asleep on an old crate at the back of the hangar, in every base the same person in the same overalls and on the
// same crate. Only for part of the day, at other hours every day (Axel, 2027-01-02: "have him not appear at different times of
// day to still be unasuming enough"), and nobody is ever seen coming or going: whether they are there is settled when the
// page opens, and again only after it has been out of sight. The crate is always there. Nothing on the page says who it is,
// and nothing can be pressed: that is on purpose, and so is the chalk on the sleeve (chalk.js). Keep both as they are, the
// last key's film needs them to match. This is not the mechanic who nods off at the bench at night (rest.js); the hours here
// never reach into the small ones.
import { lerp, noise, fade, line, disc, rgba, frac } from './engine.js';
import { blot, planks } from './props.js';
import { person } from './puppet.js';
import { now } from './day.js';
import { oldWall } from './stages.js';
import { hoursOf } from './day-off.js';

const asked = /[?&]dozer=([01])\b/.exec(location.search)?.[1], look = () => { if (asked) return asked === '1'; const d = now(), h = d.getHours() + d.getMinutes() / 60, [a, b] = hoursOf(d); return h >= a && h < b; };
let here = look(), left = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) left = performance.now(); else if (left && performance.now() - left > 60000) here = look(); });

// Where the crate is in each of the five rooms: x, z and how tall a person is there. Under the old drawing while there is one,
// later between the robot's feet on a phone and off to one side of them on a wide page.
const WIDE = [0, 0.27, -0.46, -0.46, 0.22];   // on a wide page, how far from the robot
const SPOTS = [
  h => ({ x: oldWall(h).x + (h.full ? 0 : h.half * 0.07), z: h.Z - 40, tall: 68 }),
  h => ({ x: h.full ? null : 0, z: h.Z - 40, tall: 64 }),
  h => ({ x: h.full ? null : -12, z: h.Z * 0.62, tall: 62 }),
  h => ({ x: h.full ? null : -13, z: h.Z - 40, tall: 68 }),
  h => ({ x: h.full ? null : -13, z: h.Z - 40, tall: 68 }),
];
const LONG = 150, HIGH = 46; // the crate, in a figure's units (a person is 185 tall)
export function dozer(c, e, h, stage) {
  const { x: at0, z, tall } = SPOTS[stage](h), s = e.s(z), x = at0 ?? (h.R.x + h.R.h * WIDE[stage]) / s, X = e.X(x, z), Y = e.Y(0, z), u = tall / 185 * s; if (Y < e.view[0] - 10 || Y - 90 * u > e.view[1]) return;
  blot(c, e, x, 0, z, tall * 0.5, 0.5, 0.16);
  c.save(); c.translate(X, Y); c.scale(u, u); const l = -LONG / 2;
  planks(c, l, -HIGH, LONG, HIGH, 3, '#86603a', 11, true); for (const k of [0.04, 0.9]) { c.fillStyle = fade(c, 0, -HIGH, 0, 0, '#a67c4c', '#5f4226'); c.fillRect(l + LONG * k, -HIGH, 9, HIGH); } c.fillStyle = 'rgba(255,232,196,.4)'; c.fillRect(l, -HIGH, LONG, 2.4); c.strokeStyle = '#1d130b'; c.lineWidth = 2.6; c.strokeRect(l, -HIGH, LONG, HIGH);
  line(c, [[l + 58, -30], [l + 64, -20], [l + 82, -20], [l + 88, -30]], '#d3c29a', 3.4); // a rope to carry it by
  c.restore();
  if (!here) { c.save(); c.translate(X, Y); c.scale(u, u); disc(c, 30, 1, 2.6, '#f4ecdc'); c.restore(); return; }
  const b = e.still ? 0 : Math.sin(e.t * 0.9), at = (a, d) => [X + a * u, Y + d * u], [px, py] = at(-96, -HIGH - 9);
  const q = person(c, 'showa2', px, py, u, { chest: 0.02 * b, head: 0.16 + 0.02 * b, armL: -1.45 - 0.02 * b, foreL: 0.12, armR: 0.1, foreR: 0.5 + 0.03 * b, legL: 0.12, shinL: -1.5, legR: 0.02, shinR: -1.3, footL: 0.15, footR: 0.1 }, { side: 1, turn: Math.PI / 2 }); if (!q) return;
  // chalk on the fingers and up the sleeve of the hand that hangs down, and a stub of it on the floor underneath
  const [hx, hy] = q.near; c.save(); c.translate(hx, hy); c.scale(u, u); c.lineCap = 'round'; line(c, [[0, -4], [1, -20]], 'rgba(248,243,230,.9)', 9); line(c, [[1, -20], [2, -34]], 'rgba(248,243,230,.5)', 10); for (let i = 0; i < 9; i++) disc(c, 1 + (noise(i + 2) - 0.5) * 11, -6 - 36 * noise(i + 9), 1 + 1.3 * noise(i), 'rgba(255,252,243,.9)'); c.restore();
  c.save(); c.translate(X, Y); c.scale(u, u); disc(c, 30, 1, 2.6, '#f4ecdc'); c.restore();
  if (e.still) return; const w = frac(e.t * 0.13), [zx, zy] = at(78, -HIGH - 30); if (w < 0.6) { const v = w / 0.6; c.save(); c.textAlign = 'center'; c.globalAlpha = 0.7 * Math.sin(v * Math.PI); c.fillStyle = '#fff6dc'; c.font = `800 ${7 + 5 * v}px "Saira Condensed",Arial,sans-serif`; c.fillText('z', zx + 6 * v, zy - 16 * v); c.restore(); }
}
