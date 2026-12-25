// Nights and quiet weeks (Axel, 2026-12-22 and 23). In the small hours a handful of people keep the base going, and one
// mechanic has fallen asleep at the bench beside a coffee; the mascot sleeps too, once it has joined. The mechanic also naps
// by day when nothing has been logged for a while, and is up again at the next log. Nobody says a word about it.
import { clamp, tau, noise, rgba, light, deep, fade, line, poly, disc, glow, frac } from './engine.js';
import { crew, team, mood, planks, blot, FRAME, CELLS } from './props.js';
import { shift, smallHours, now } from './day.js';
import { asleep } from './party.js';

const KEY = 'sentai-hq:last-log', LONG = 5 * 864e5, asked = /[?&]idle\b/.test(location.search);
let idle = asked;
// Remembers on this device when the number of episodes last changed.
export function noteLog(seasons, specials = []) {
  if (asked) return;
  const total = seasons.reduce((n, s) => n + (s.watched || 0), 0) + specials.filter(s => s.status === 'done').length;
  try {
    const seen = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (seen?.total === total) idle = now() - seen.at > LONG;
    else { idle = false; localStorage.setItem(KEY, JSON.stringify({ total, at: +now() })); }
  } catch { idle = false; }
}
export const wakeUp = () => { idle = false; };
export function clockIn() { [mood.up, mood.dark] = shift(); }
export const napping = () => smallHours() || idle && mood.up === 1;

// The dark over a room, under whatever is lit on purpose.
export function dark(c, e) {
  if (!mood.dark) return;
  c.fillStyle = rgba('#050a20', mood.dark); c.fillRect(-e.open, -e.top, 2 * e.open, e.top + e.rise + e.slab);
}
const zs = (c, x, y, k, t, i = 0) => { c.save(); c.textAlign = 'center'; for (let q = 0; q < 2; q++) { const u = frac(t * 0.16 + q * 0.5 + i); c.globalAlpha = 0.9 * Math.sin(u * Math.PI); c.fillStyle = '#fff6dc'; c.font = '800 ' + (10 + 9 * u) * k + 'px "Saira Condensed",Arial,sans-serif'; c.fillText('z', x + (14 * u + 5 * Math.sin(u * 7)) * k, y - 46 * u * k); } c.restore(); };
// Head down on a crate, a lamp and a coffee beside it. (x, y, z) is the middle of the crate's foot.
export function sleeper(c, e, h) {
  if (!napping()) return;
  const { era, R, full } = h, tall = full ? 74 : 62, k = tall / 74, x = full ? R.x - R.h * 0.78 : R.x - R.h * 0.31, y = full ? 0 : R.y, z = full ? 20 : -14, w = 58 * k, hh = 33 * k;
  const who = crew(era, 1, 'sit'); if (!who) return;
  blot(c, e, x + 14 * k, y, z, 52 * k, 0.5);
  const s = e.s(z), X = e.X(x, z), Y = e.Y(y, z), u = k * s, breath = e.still ? 0 : 0.016 * Math.sin(e.t * 1.1);
  c.save(); c.translate(X, Y); c.scale(u, u);
  // an upturned bucket to sit on, then the sleeper folded over the crate
  c.fillStyle = fade(c, 30, 0, 58, 0, '#8a939b', '#cfd6db', '#5c656d'); poly(c, [[30, -22], [58, -22], [54, 0], [34, 0]], c.fillStyle);
  const q = tall / k * FRAME.tall / CELLS.h; c.save(); c.translate(44, -24); c.rotate(-0.62 + breath); c.scale(q, q); c.drawImage(who.pic, who.x, who.y, CELLS.w, CELLS.h * 0.72, -CELLS.w * 0.52, -CELLS.h * 0.56, CELLS.w, CELLS.h * 0.72); c.restore();
  planks(c, -29, -33, 58, 33, 3, '#94693c', 7, true); c.fillStyle = 'rgba(255,235,200,.35)'; c.fillRect(-29, -33, 58, 2);
  // the lamp, and the coffee, still warm
  c.fillStyle = '#2a2f36'; c.fillRect(-26, -37, 14, 4); line(c, [[-19, -36], [-24, -52], [-14, -62]], '#6b7178', 2.4); poly(c, [[-18, -66], [-6, -60], [-10, -52], [-20, -58]], era.trim);
  c.fillStyle = '#f4efe4'; c.fillRect(-7, -43, 9, 10); c.strokeStyle = '#f4efe4'; c.lineWidth = 1.8; c.beginPath(); c.arc(-8, -38, 3, Math.PI * 0.5, Math.PI * 1.5); c.stroke(); c.fillStyle = '#4a2c18'; c.fillRect(-6, -43, 7, 2);
  if (!e.still) for (let i = 0; i < 2; i++) { const v = frac(e.t * 0.22 + i * 0.5); line(c, Array.from({ length: 5 }, (_, n) => [-3 + i * 2 + 2.4 * Math.sin(n + e.t * 1.4 + i), -46 - v * 16 - n * 3]), rgba('#ffffff', 0.4 * Math.sin(v * Math.PI)), 1.4); }
  c.restore();
  c.save(); c.globalCompositeOperation = 'lighter'; glow(c, X - 10 * u, Y - 46 * u, 74 * u, era.lamp, 0.55); c.restore();
  if (!e.still) zs(c, X + 4 * u, Y - 70 * u, Math.max(0.9, u), e.t);
}
// The mascot, switched off for the night under a rug. true if it took its place.
export function mascotAsleep(c, e, h, v) {
  if (!smallHours()) return false;
  const { full, R } = h; asleep(c, e, team(v + 'stand'), full ? R.x + R.h * 0.62 : R.x + R.h * 0.3, full ? 0 : R.y, full ? 26 : -8, full ? 84 : 70, 1, false);
  return true;
}
