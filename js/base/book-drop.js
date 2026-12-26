// The season's logbook on its way to the vault. The key is already waiting in its ride when somebody remembers the book: up on
// the main screen a mechanic climbs out from behind the set, lifts the thing over his head, and drops it all the way down
// into the ride (Axel, 2026-12-26: "a finished book goes down to the vault with its key"). sendoff.js plays this between the
// key's boarding and the start of the ride, and draws the book from then on.
import { clamp, lerp, ease } from './engine.js';
import { sheet, keyPicture } from './props.js';
import { person, along, stride, posed, settle } from './puppet.js';
import { bookPicture, lendBook } from '../logbook.js';

const at = (t, a, b) => clamp((t - a) / (b - a), 0, 1), up = (t, a, b) => ease(at(t, a, b));
const T = { up: 0.9, climb: 0.75, there: 1.2, reach: 1.65, take: 2.05, over: 2.65, wind: 3.2, let: 3.5, land: 4.6 };
export const DROP = 5.2;

// y0: where the page stands while the ride waits. goal(): the book's place beside the key, { x, y, w, turn }, page pixels.
export function bookDrop({ c, W, H, wide, season, number, y0, goal }) {
  const pic = bookPicture(season), lent = lendBook(season, number); sheet('puppets');
  const set = document.querySelector('.console.frame').getBoundingClientRect(), edge = set.top + scrollY, seat = lent.vol.getBoundingClientRect(), look = getComputedStyle(lent.vol), k = lent.book.getBoundingClientRect().width / lent.book.offsetWidth;
  const angle = name => parseFloat(look.getPropertyValue(name)) * Math.PI / 180 || 0, lie = { x: seat.left + seat.width / 2, y: seat.top + scrollY + seat.height / 2, w: parseFloat(look.width) * k, turn: angle('--rz'), flat: Math.cos(angle('--rx')) };
  const y1 = clamp(edge - H * 0.46, 0, y0), tall = wide ? 104 : 74, u = tall / 185, x0 = lie.x + seat.width * 0.5 + tall * 0.42, x1 = lie.x + tall * 0.2, path = [[T.there, x0], [T.reach, x1], [T.over, x1], [T.over + 0.28, x1 + tall * 0.2], [T.wind, x1 - tall * 0.06]];
  const HIGH = { armL: 2.75, foreL: 0.35, armR: 2.85, foreR: 0.25, chest: 0.06, head: 0.12 }, LOW = { chest: -0.75, hips: -0.35, head: 0.3, armL: 0.95, foreL: 0.2, armR: 0.9, foreR: 0.25, legL: 0.55, shinL: -0.75, legR: 0.35, shinR: -0.7, footL: 0.2, footR: 0.3 };
  const keys = [[T.reach - 0.12, LOW, 0.42], [T.take, HIGH, 0.55], [T.over, q => ({ ...HIGH, legL: 0.16, legR: -0.18, chest: 0.06 + 0.1 * Math.sin(q * 9), head: 0.12 - 0.1 * Math.sin(q * 9) }), 0.25], [T.wind, { ...HIGH, chest: 0.3, legL: 0.3, shinL: -0.4, legR: -0.1, shinR: -0.3, armL: 3.2, armR: 3.2 }, 0.26], [T.let - 0.06, { chest: -0.45, head: 0.05, armL: 1.5, foreL: 0.1, armR: 1.4, foreR: 0.1, legL: 0.25, legR: -0.35, footR: 0.4 }, 0.2], [T.let + 0.5, { chest: -0.3, head: -0.25, armL: 0.7, foreL: 0.6, armR: 0.7, foreR: 0.6, legL: 0.1, legR: -0.1 }, 0.35]];
  let hands = null;
  // where the book is at time s: lying, on its way up, over a head, falling, home
  function book(s) {
    if (s < T.take) return null; const held = hands ?? lie, wobble = 0.09 * Math.sin((s - T.over) * 9) * at(s, T.over, T.over + 0.2) * (1 - at(s, T.wind, T.let));
    if (s < T.let) { const v = settle(at(s, T.take, T.over)), flat = lerp(lie.flat, 0.5, v), side = Math.abs(lie.turn) > 0.8; return { x: lerp(lie.x, held.x, v), y: lerp(lie.y, held.y - lie.w * 0.3, v), w: lie.w, turn: lerp(lie.turn, side ? -Math.PI / 2 : lie.turn, v) + wobble, flat: side ? flat : lerp(lie.flat, 1, v) }; }
    const g = goal(), v = at(s, T.let, T.land), from = book(T.let - 0.001), hop = tall * 0.5, drop = v * v * (1 + 0.12) - 0.12 * v, spin = g.turn + (from.turn < -0.8 ? 0 : -Math.PI * 2);
    if (v < 1) return { x: lerp(from.x, g.x, 1 - (1 - v) ** 1.5), y: from.y + (g.y - from.y) * drop - hop * Math.sin(Math.min(1, v * 2.2) * Math.PI) * (v < 0.46 ? 0.5 : 0), w: lerp(from.w, g.w, v), turn: lerp(from.turn, spin, v), flat: lerp(from.flat, 1, at(v, 0, 0.3)), falling: v < 0.9 };
    return g;
  }
  return {
    scroll: s => s <= 0 || s >= DROP ? y0 : s < T.let ? lerp(y0, y1, up(s, 0, T.up)) : lerp(y1, y0, at(s, T.let + 0.05, T.land - 0.05) ** 1.9),
    book,
    // the jolt when it lands, pixels
    thump: s => s < T.land ? 0 : 9 * Math.exp(-(s - T.land) * 6) * Math.sin((s - T.land) * 17 + 0.5),
    draw(s, sy) {
      if (s > T.take) lent.hide(); const rise = settle(at(s, T.climb - 0.1, T.there)); if (rise <= 0 || s > T.land) return;
      const p = along(path, s), v = Math.abs(along(path, s + 0.03).far - along(path, s - 0.03).far) / 0.06, base = stride(p.far / (tall * 0.86), clamp(v / (tall * 0.5), 0, 1));
      c.save(); c.beginPath(); c.rect(0, edge - sy - H, W, H + 2); c.clip(); // he comes up from behind the set
      const r = person(c, 'showa0', p.x, edge - sy + 1 + (1 - rise) * tall * 1.05, u, posed(base, keys, s), { side: 1 }); c.restore();
      if (r && s < T.let) hands = { x: (r.near[0] + r.far[0]) / 2, y: Math.min(r.near[1], r.far[1]) + sy };
    },
    put(b, sy) { if (!b || (pic && !pic.naturalWidth)) return; const h = b.w * 4 / 3; c.save(); c.translate(b.x, b.y - sy); c.scale(1, b.flat ?? 1); c.rotate(b.turn); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 9; c.shadowOffsetY = 5; c.fillStyle = '#d9c496'; c.fillRect(-b.w / 2 + 3, -h / 2 + 3, b.w - 1, h - 1); c.shadowColor = 'transparent'; if (pic) c.drawImage(pic, -b.w / 2, -h / 2, b.w, h); else { const key = keyPicture(season.id, 'after', 545), q = h * 0.74; c.fillStyle = SentaiKeys.designs[season.id]?.base ?? '#5a4632'; c.fillRect(-b.w / 2, -h / 2, b.w, h); if (key) c.drawImage(key, -q * 0.19, -q / 2, q * 240 / 545, q); } c.restore(); },
    end: () => lent.end(),
  };
}
