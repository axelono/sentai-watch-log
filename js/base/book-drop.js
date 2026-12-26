// The season's logbook on its way to the vault. The key is already waiting in its ride when somebody remembers the book: the
// door of the crew room under the workbench opens (js/room.js), a mechanic comes out with the thing, gets it over his head, and
// throws it up into the ride (Axel, 2026-12-26: "a finished book goes down to the vault with its key"). sendoff.js plays this
// between the key's boarding and the start of the ride, and draws the book from then on.
import { clamp, lerp, ease, noise, light } from './engine.js';
import { sheet } from './props.js';
import { person, along, stride, posed, settle } from './puppet.js';
import { bookPicture, shelveBook, takeBook } from '../logbook.js';
import { doorway } from '../room.js';

const at = (t, a, b) => clamp((t - a) / (b - a), 0, 1), up = (t, a, b) => ease(at(t, a, b));
const T = { view: 0.7, door: 0.35, step: 0.6, out: 1.05, there: 2.05, lift: 1.75, over: 2.4, wind: 3.0, let: 3.32, land: 4.2, back: 4.45, in: 5.25, shut: 5.35 };
export const DROP = 5.7;

// y0: where the page stands while the ride waits. goal(): the book's place beside the key, { x, y, w, turn }, page pixels.
export function bookDrop({ c, W, H, wide, season, y0, goal }) {
  const pic = bookPicture(season), way = doorway(), door = way ? { x: way.x + way.w / 2, w: way.w, h: way.h, foot: way.foot + scrollY } : { x: -40, w: 0, h: 92, foot: y0 + H * 0.9 }; sheet('puppets');
  // the door has to be in the window, clear of whatever is stuck to the foot of it
  const y1 = Math.max(y0, door.foot - H + (wide ? 40 : 120)), tall = 86, u = tall / 185, size = tall * 0.36, x1 = door.x + (wide ? 96 : 84), path = [[T.out, door.x], [T.there, x1], [T.back, x1], [T.in, door.x]];
  const CARRY = { armL: 0.75, foreL: 1.35, armR: 0.7, foreR: 1.45, chest: 0.1 }, HIGH = { armL: 2.75, foreL: 0.35, armR: 2.85, foreR: 0.25, chest: 0.06, head: 0.12 };
  const keys = [[0, CARRY, 0.01], [T.lift, { ...CARRY, chest: -0.3, armL: 0.6, armR: 0.55, legL: 0.3, shinL: -0.5, legR: -0.1, shinR: -0.4 }, 0.22], [T.lift + 0.24, HIGH, 0.42], [T.over, q => ({ ...HIGH, legL: 0.16, legR: -0.18, chest: 0.06 + 0.1 * Math.sin(q * 9), head: 0.12 - 0.1 * Math.sin(q * 9) }), 0.25], [T.wind, { ...HIGH, chest: 0.34, legL: 0.5, shinL: -0.8, legR: -0.05, shinR: -0.7, armL: 3.3, armR: 3.3 }, 0.28], [T.let - 0.07, { chest: -0.22, head: 0.3, armL: 2.3, foreL: 0.1, armR: 2.2, foreR: 0.1, legL: 0.25, legR: -0.4, footR: 0.55, y: 9 }, 0.16], [T.let + 0.42, { chest: 0.1, head: 0.42, armL: 1.6, foreL: 1.5, armR: -0.5, foreR: 1.4, legL: 0.1, legR: -0.1 }, 0.35], [T.land + 0.06, { chest: 0.08, head: 0.1, armL: 2.9, foreL: 0.2, armR: 0.2, foreR: 0.4, legL: 0.12, legR: -0.12 }, 0.2], [T.back - 0.05, {}, 0.2]];
  let hands = null;
  // where the book is at time s: in his arms, over his head, in the air, home
  function book(s) {
    if (s < T.step || !hands) return null; const v = settle(at(s, T.lift + 0.2, T.lift + 0.62)), wobble = 0.1 * Math.sin((s - T.over) * 9) * at(s, T.over, T.over + 0.2) * (1 - at(s, T.wind, T.let));
    if (s < T.let) return { x: hands.x, y: hands.y - size * 0.42 * v, w: size * hands.k, turn: -Math.PI / 2 * v + wobble };
    const g = goal(), q = at(s, T.let, T.land), from = { x: hands.x, y: hands.y - size * 0.42 }, hop = (wide ? 120 : 92) + Math.max(0, g.y - from.y) * 0.3;
    if (q < 1) return { x: lerp(from.x, g.x, q), y: lerp(from.y, g.y, q) - 4 * hop * q * (1 - q), w: lerp(size, g.w, q), turn: lerp(-Math.PI / 2, g.turn + Math.PI * 4, q), falling: q < 0.9 };
    return g;
  }
  return {
    scroll: s => s <= 0 || s >= DROP ? y0 : lerp(y0, y1, up(s, 0, T.view) * (1 - up(s, T.in - 0.1, DROP - 0.05))),
    book,
    // the jolt when it lands, pixels
    thump: s => s < T.land ? 0 : 9 * Math.exp(-(s - T.land) * 6) * Math.sin((s - T.land) * 17 + 0.5),
    draw(s, sy) {
      way?.swing(ease(at(s, T.door, T.door + 0.4)) * (1 - at(s, T.shut - 0.12, T.shut + 0.2))); if (s < T.step || s > T.shut) return;
      const p = along(path, s), v = Math.abs(along(path, s + 0.03).far - along(path, s - 0.03).far) / 0.06, base = stride(p.far / (tall * 0.86), clamp(v / (tall * 0.5), 0, 1)), near = up(s, T.step, T.out) * (1 - up(s, T.in - 0.12, T.shut)), inside = (s < T.out || s > T.in - 0.14) && door.w;
      // up to the sill he is still in the room: cut to the doorway, a little smaller, and in its light
      c.save(); if (inside) { c.beginPath(); c.rect(door.x - door.w / 2, door.foot - sy - door.h, door.w, door.h + 14); c.clip(); }
      const k = 0.86 + 0.14 * near, side = s < T.back ? lerp(0.5, -1, up(s, T.out - 0.1, T.out + 0.12)) : lerp(-1, 1, up(s, T.back, T.back + 0.2)), r = person(c, 'showa0', p.x + (1 - near) * -4, door.foot - sy + 14 * near - 2, u * k, posed(base, keys, s), { side: s < T.over ? side : s < T.back ? lerp(-1, goal().x < x1 ? 1 : -1, up(s, T.over, T.over + 0.2)) : side }); c.restore();
      if (r && s < T.let) hands = { x: (r.near[0] + r.far[0]) / 2, y: Math.min(r.near[1], r.far[1]) + sy, k };
    },
    put(b, sy) { if (!b || !pic.naturalWidth) return; const h = b.w * 4 / 3; c.save(); c.translate(b.x, b.y - sy); c.scale(1, b.flat ?? 1); c.rotate(b.turn); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 9; c.shadowOffsetY = 5; c.fillStyle = '#d9c496'; c.fillRect(-b.w / 2 + 3, -h / 2 + 3, b.w - 1, h - 1); c.shadowColor = 'transparent'; c.drawImage(pic, -b.w / 2, -h / 2, b.w, h); c.restore(); },
    end() { way?.swing(0); takeBook(season); },
  };
}

// The other end of the way: the key is home, and the book comes out of the ride after it, turns over in front of the case
// and is pushed in under the key with its spine to the glass (Axel, 2026-12-26: "it should have it's own animation for when
// it reaches"). t0: when it sets off. from(): where it sat in the ride. It lies there from then on (shelveBook).
export const SHELVED = 1.7;
export function bookShelf({ c, slot, season, wide, from }) {
  const pic = bookPicture(season), had = slot.querySelector('.rack-book'), place = shelveBook(slot, season);
  // a box lying back by q (0 its cover to us, 1 its spine): l long, turned so that its spine is below
  function box(x, y, l, turn, q) {
    const w = l * 0.75, d = l * 0.19, cover = w * Math.cos(q * Math.PI / 2), spine = d * Math.sin(q * Math.PI / 2), foot = lerp(cover / 2, -spine / 2, q);
    const face = (sx, sw, W, L) => { if (pic.naturalWidth) c.drawImage(pic, sx, 0, sw, pic.naturalHeight, -W / 2, -L / 2, W, L); };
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
