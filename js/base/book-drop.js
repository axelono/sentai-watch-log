// The season's logbook on its way to the vault. The key is already waiting in its ride when somebody remembers the book: up on
// the main screen a mechanic climbs out from behind the set, lifts the thing over his head, and drops it all the way down
// into the ride (Axel, 2026-12-26: "a finished book goes down to the vault with its key"). sendoff.js plays this between the
// key's boarding and the start of the ride, and draws the book from then on.
import { clamp, lerp, ease, noise, light } from './engine.js';
import { sheet, keyPicture } from './props.js';
import { person, along, stride, posed, settle } from './puppet.js';
import { bookPicture, lendBook, shelveBook } from '../logbook.js';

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

// The other end of the way: the key is home, and the book comes out of the ride after it, turns over in front of the case
// and is pushed in under the key with its spine to the glass (Axel, 2026-12-26: "it should have it's own animation for when
// it reaches"). t0: when it sets off. from(): where it sat in the ride. It lies there from then on (shelveBook).
export const SHELVED = 1.7;
export function bookShelf({ c, slot, season, wide, from }) {
  const pic = bookPicture(season), had = slot.querySelector('.rack-book'), place = shelveBook(slot, season), key = pic ? null : keyPicture(season.id, 'after', 545), base = SentaiKeys.designs[season.id]?.base ?? '#5a4632';
  // a box lying back by q (0 its cover to us, 1 its spine): l long, turned so that its spine is below
  function box(x, y, l, turn, q) {
    const w = l * 0.75, d = l * 0.19, cover = w * Math.cos(q * Math.PI / 2), spine = d * Math.sin(q * Math.PI / 2), foot = lerp(cover / 2, -spine / 2, q);
    const face = (sx, sw, W, L) => { if (pic) { if (pic.naturalWidth) c.drawImage(pic, sx, 0, sw, pic.naturalHeight, -W / 2, -L / 2, W, L); } else { c.fillStyle = base; c.fillRect(-W / 2, -L / 2, W, L); if (key && sw > 100) { const k = L * 0.74; c.drawImage(key, -k * 0.19, -k / 2, k * 240 / 545, k); } } };
    c.save(); c.translate(x, y); if (q <= 0) c.rotate(turn + Math.PI / 2); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 10; c.shadowOffsetY = 6;
    if (cover > 0.5) { c.save(); c.translate(0, foot - cover / 2); c.scale(1, cover / w); c.rotate(-Math.PI / 2); face(0, 240, w, l); c.restore(); }
    c.shadowColor = 'transparent';
    if (spine > 0.5) { c.save(); c.translate(0, foot + spine / 2); c.scale(1, spine / d); c.rotate(-Math.PI / 2); face(0, 240 * d / w, d, l); const g = c.createLinearGradient(d / 2, 0, -d / 2, 0); g.addColorStop(0, 'rgba(0,0,0,.4)'); g.addColorStop(0.26, 'rgba(255,255,255,.2)'); g.addColorStop(0.52, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); c.fillStyle = g; c.fillRect(-d / 2, -l / 2, d, l); c.restore(); }
    c.restore();
  }
  const HOVER = 0.98, PUSH = 1.12, IN = 1.36;
  return {
    // the key gives a hop when the book goes in under it
    hop: s => s < IN ? 0 : -7 * Math.exp(-(s - IN) * 7) * Math.abs(Math.sin((s - IN) * 13)),
    draw(s, sy) {
      const a = from(), r = place.getBoundingClientRect(), b = { x: r.left + r.width / 2, y: r.top + sy + r.height / 2, l: r.width }, big = b.l * (wide ? 2.1 : 1.9), u = up(s, 0, HOVER), v = at(s, PUSH, IN);
      const front = { x: b.x, y: b.y + (wide ? 34 : 26) }, x = lerp(a.x, front.x, u), y = lerp(a.y, front.y, u) - Math.sin(u * Math.PI) * (wide ? 90 : 60), l = lerp(a.w * 4 / 3, big, u), turn = lerp(a.turn, -Math.PI / 2, up(s, 0.05, 0.6)), q = up(s, 0.58, HOVER);
      if (s < PUSH) { box(x, y - sy + 3 * Math.sin(s * 7) * at(s, HOVER, PUSH), l, turn, q); return; }
      const w = v * v * (3 - 2 * v); box(lerp(front.x, b.x, w), lerp(front.y, b.y, w) - sy, lerp(big, b.l, w), -Math.PI / 2, 1);
      const p = at(s, IN - 0.03, IN + 0.75); // years of dust off the floor of the case
      if (p > 0 && p < 1) for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, far = (0.45 + noise(i) * 0.55) * b.l * (wide ? 0.5 : 0.45), out = 1 - (1 - p) ** 3; c.globalAlpha = 0.6 * (1 - p) ** 1.4; c.beginPath(); c.arc(b.x + side * (b.l * 0.5 * noise(i + 70) ** 0.5 + far * out), b.y - sy + r.height * 0.45 - (4 + 20 * noise(i + 30)) * out, (1.5 + 4.5 * noise(i + 9)) * (0.45 + out), 0, Math.PI * 2); c.fillStyle = light('#b79f74', 0.4 * noise(i + 50)); c.fill(); }
      c.globalAlpha = 1;
    },
    end() { if (!had && season.status !== 'done') place.remove(); },
  };
}
