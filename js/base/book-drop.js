// The season's logbook on its way to the vault. The key is already waiting in its ride when somebody remembers the book: the
// door of the crew room under the workbench opens (js/room.js) and a mechanic comes out with the thing (Axel, 2026-12-26: "a
// finished book goes down to the vault with its key"). How it gets in is another story in each base (Axel, 2027-01-02: "it
// makes sense someone flinging it in the bucket in the cave but it can also go in the list of evolving with the base stuff",
// and to these five, "build them they sound good"): flung into the basket, slammed into the cart as it leaves, taken, stamped
// and put down by a very polite arm, sucked into the tube behind the capsule, let go of among the rings. It is the same old
// book in all five. sendoff.js plays this between the key's boarding and the start of the ride, or over the start of it.
import { clamp, lerp, ease, noise, light, tau, fade, line, poly, disc, rgba } from './engine.js';
import { sheet } from './props.js';
import { person, along, stride, posed, settle } from './puppet.js';
import { robotArm } from './rides.js';
import { bookPicture, shelveBook, takeBook } from '../logbook.js';
import { doorway } from '../room.js';

const at = (t, a, b) => clamp((t - a) / (b - a), 0, 1), up = (t, a, b) => ease(at(t, a, b));
// Carrying it in both arms, and holding it up over the head.
const CARRY = { armL: 0.75, foreL: 1.35, armR: 0.7, foreR: 1.45, chest: 0.1 }, HIGH = { armL: 2.75, foreL: 0.35, armR: 2.85, foreR: 0.25, chest: 0.06, head: 0.12 };
const CROUCH = { ...CARRY, chest: -0.3, armL: 0.6, armR: 0.55, legL: 0.3, shinL: -0.5, legR: -0.1, shinR: -0.4 };

// y0: where the page stands while the ride waits. ride: what goes down (rides.js) and where: { X, big, y0, y1, way }. seat():
// where the key is now, { x, y, size, tilt }, page pixels. went(u): how long after it sets off the ride is at u of its way.
// Gives back:
//   wait, until       seconds from its start (s = 0) to the ride's, and to the last anybody is seen of
//   scroll(s)         where the page stands
//   book(s)           the book then: { x, y, w, turn, open, wind, falling (drawn over everything), lit (a bright edge), beside (next to the key: 1 right of it, -1 left) }
//   place(on, t)      where it is in the ride, on: the same as seat()
//   draw(s, sy)       everybody and everything else, sy: the page's scroll; over(s, sy): what is in front of the book as well
export function bookDrop({ c, W, H, wide, season, y0, stage = 0, era, design, ride, seat, went }) {
  const way = doorway(), door = way ? { x: way.x + way.w / 2, w: way.w, h: way.h, foot: way.foot + scrollY } : { x: -40, w: 0, h: 92, foot: y0 + H * 0.9 }; sheet('puppets');
  let pic = bookPicture(season);
  // the door has to be in the window, clear of whatever is stuck to the foot of it
  const yv = Math.max(y0, door.foot - H + (wide ? 40 : 120)), tall = 86, u = tall / 185, size = tall * 0.36, goal = () => plan.place(seat);
  const beside = on => ({ x: on.x + on.size * 0.13, y: on.y - on.size * 0.02, w: on.size * 0.4, turn: 0.1 + (on.tilt || 0), beside: 1 });
  // Somebody from the crew room: walks along path, does what keys say, out of the door by out and home from in on. Gives
  // where the hands are on the page, and how wide he is turned.
  function walker(s, sy, { id, path, keys, out, home = [99, 100], face, turn = 0, feet = 0, slide = 0 }) {
    if (s < out[0] || s > home[1]) return null;
    const p = along(path, s), v = Math.abs(along(path, s + 0.03).far - along(path, s - 0.03).far) / 0.06, go = clamp(v / (tall * 0.5), 0, 1), run = clamp((v / tall - 1.7) / 0.9, 0, 1), base = stride(p.far / (tall * lerp(0.86, 1.35, run)), go, run), near = up(s, ...out) * (1 - up(s, home[0] - 0.12, home[1])), inside = (s < out[1] || s > home[0] - 0.14) && door.w;
    // up to the sill he is still in the room: cut to the doorway, a little smaller, and in its light
    c.save(); if (inside) { c.beginPath(); c.rect(door.x - door.w / 2, door.foot - sy - door.h, door.w, door.h + 14); c.clip(); }
    const k = 0.86 + 0.14 * near, r = person(c, id, p.x + slide + (1 - near) * -4, door.foot - sy + 14 * near - 2 - feet, u * k, posed(base, keys, s), { side: face(s), turn }); c.restore();
    return r && { x: (r.near[0] + r.far[0]) / 2, y: Math.min(r.near[1], r.far[1]) + sy, k, crown: [r.crown[0], r.crown[1] + sy] };
  }
  // Which way somebody looks (1 left, -1 right) who comes out to x1, turns to what is going on and goes home again at back.
  const looks = (s, x1, out, there, back = 99) => { const way1 = x1 < door.x ? 1 : -1; return s < there ? lerp(0.5, way1, up(s, out - 0.1, out + 0.1)) : s < back ? lerp(way1, -1, up(s, there - 0.02, there + 0.18)) : lerp(-1, -way1, up(s, back, back + 0.2)); };
  const swing = (s, a, b) => way?.swing(ease(at(s, a, a + 0.4)) * (1 - at(s, b - 0.12, b + 0.2)));
  const MIDWAY = { x: door.x, y: door.foot - 100 * u, k: 1 }; // until anybody has been drawn, or when a slow frame skipped it
  const sent = Math.max(0, ['showa', 'heisei', 'reiwa'].indexOf(era?.sheet)), who = n => ['showa', 'heisei', 'reiwa'][sent] + n;
  const plan = [fling, dunk, polite, sucked, adrift][stage]();

  // ---------- the cave: over his head, and up into the basket ----------
  function fling() {
    const T = { view: 0.7, door: 0.35, step: 0.6, out: 1.05, there: 2.05, lift: 1.75, over: 2.4, wind: 3.0, let: 3.32, land: 4.2, back: 4.45, in: 5.25, shut: 5.35 }, DROP = 5.7;
    const x1 = door.x + (wide ? 96 : 84), path = [[T.out, door.x], [T.there, x1], [T.back, x1], [T.in, door.x]]; let hands = MIDWAY;
    const keys = [[0, CARRY, 0.01], [T.lift, CROUCH, 0.22], [T.lift + 0.24, HIGH, 0.42], [T.over, q => ({ ...HIGH, legL: 0.16, legR: -0.18, chest: 0.06 + 0.1 * Math.sin(q * 9), head: 0.12 - 0.1 * Math.sin(q * 9) }), 0.25], [T.wind, { ...HIGH, chest: 0.34, legL: 0.5, shinL: -0.8, legR: -0.05, shinR: -0.7, armL: 3.3, armR: 3.3 }, 0.28], [T.let - 0.07, { chest: -0.22, head: 0.3, armL: 2.3, foreL: 0.1, armR: 2.2, foreR: 0.1, legL: 0.25, legR: -0.4, footR: 0.55, y: 9 }, 0.16], [T.let + 0.42, { chest: 0.1, head: 0.42, armL: 1.6, foreL: 1.5, armR: -0.5, foreR: 1.4, legL: 0.1, legR: -0.1 }, 0.35], [T.land + 0.06, { chest: 0.08, head: 0.1, armL: 2.9, foreL: 0.2, armR: 0.2, foreR: 0.4, legL: 0.12, legR: -0.12 }, 0.2], [T.back - 0.05, {}, 0.2]];
    const face = s => { const side = s < T.back ? lerp(0.5, -1, up(s, T.out - 0.1, T.out + 0.12)) : lerp(-1, 1, up(s, T.back, T.back + 0.2)); return s < T.over ? side : s < T.back ? lerp(-1, goal().x < x1 ? 1 : -1, up(s, T.over, T.over + 0.2)) : side; };
    return {
      wait: DROP, until: DROP, place: beside,
      scroll: s => s <= 0 || s >= DROP ? y0 : lerp(y0, yv, up(s, 0, T.view) * (1 - up(s, T.in - 0.1, DROP - 0.05))),
      // in his arms, over his head, in the air, home
      book(s) {
        if (s < T.step) return null; const v = settle(at(s, T.lift + 0.2, T.lift + 0.62)), wobble = 0.1 * Math.sin((s - T.over) * 9) * at(s, T.over, T.over + 0.2) * (1 - at(s, T.wind, T.let));
        if (s < T.let) return { x: hands.x, y: hands.y - size * 0.42 * v, w: size * hands.k, turn: -Math.PI / 2 * v + wobble };
        const g = goal(), q = at(s, T.let, T.land), from = { x: hands.x, y: hands.y - size * 0.42 }, hop = (wide ? 120 : 92) + Math.max(0, g.y - from.y) * 0.3;
        return q < 1 ? { x: lerp(from.x, g.x, q), y: lerp(from.y, g.y, q) - 4 * hop * q * (1 - q), w: lerp(size, g.w, q), turn: lerp(-Math.PI / 2, g.turn + Math.PI * 4, q), falling: q < 0.9 } : g;
      },
      thump: s => s < T.land ? 0 : 9 * Math.exp(-(s - T.land) * 6) * Math.sin((s - T.land) * 17 + 0.5), // the jolt when it lands, pixels
      draw(s, sy) { swing(s, T.door, T.shut); const r = walker(s, sy, { id: 'showa0', path, keys, out: [T.step, T.out], home: [T.in, T.shut], face }); if (r && s < T.let) hands = r; },
    };
  }

  // ---------- the workshop: the cart is already rolling, and somebody comes running with the book ----------
  // He runs along under it and slams the book in from above, off a jump, just before it goes round the back of the pillar.
  function dunk() {
    const GO = 1.45, turnAt = 1.28, n = Math.max(2, Math.round((ride.y1 - ride.y0) / 560)), uc = turnAt / (n * tau), HIT = GO + went(uc), there = ride.way(uc, 0), goalThen = beside(there), reach = 178 * u, xh = goalThen.x - 15, jump = clamp(door.foot - goalThen.y - reach + size * 0.1, 8, 90);
    const UP = HIT - 0.36, LAND = HIT + 0.3, xl = xh + 34, path = [[0.95, door.x], [1.15, door.x + 16], [GO + 0.05, door.x + 16], [HIT, xh], [LAND, xl], [LAND + 0.4, xl + 20]]; let hands = MIDWAY;
    const air = s => s < UP || s > LAND ? 0 : s < HIT ? jump * Math.sin(at(s, UP, HIT) * Math.PI / 2) : jump * (1 - at(s, HIT, LAND) ** 2);
    const keys = [[0, CARRY, 0.01], [1.05, { ...CARRY, head: 0.5, chest: 0.2 }, 0.16], [GO + 0.02, { armL: 2.5, foreL: 0.5, armR: 2.6, foreR: 0.45, chest: -0.12, head: 0.25 }, 0.2], [UP, { armL: 3.2, foreL: 0.35, armR: 3.3, foreR: 0.3, chest: 0.2, head: 0.3, legL: 1.1, shinL: -1.5, legR: -0.5, shinR: -0.9 }, 0.24], [HIT - 0.07, { armL: 1.7, foreL: 0.15, armR: 1.8, foreR: 0.1, chest: -0.4, head: 0.2, legL: 0.5, shinL: -1.2, legR: -0.2, shinR: -1.3 }, 0.12], [LAND - 0.02, { armL: 1.3, foreL: 0.5, armR: -1, foreR: 0.4, chest: -0.35, head: 0.3, legL: 0.9, shinL: -1.1, legR: -0.3, shinR: -0.8 }, 0.12], [LAND + 0.38, { armL: 0.5, foreL: 0.35, armR: 0.45, foreR: 0.4, chest: -0.62, head: 0.45, legL: 0.3, shinL: -0.35, legR: -0.12, shinR: -0.2 }, 0.3]];
    return {
      wait: GO - 0.45, until: LAND + 3, place: beside, scroll: s => s <= 0 ? y0 : lerp(y0, yv, up(s, 0, 0.7)),
      book(s) {
        if (s < 0.5) return null; if (s >= HIT + 0.07) return goal(); const v = up(s, GO, GO + 0.22), g = goal(), q = at(s, HIT - 0.05, HIT + 0.07);
        const b = { x: hands.x + 4 * v, y: hands.y - size * 0.42 * v, w: size * hands.k, turn: -Math.PI / 2 * v }; return { x: lerp(b.x, g.x, q), y: lerp(b.y, g.y, q), w: lerp(b.w, g.w, q), turn: lerp(b.turn, g.turn, q), falling: s > GO + 0.1 && s < HIT + 0.01 };
      },
      thump: s => s < HIT ? 0 : 15 * Math.exp(-(s - HIT) * 5) * Math.sin((s - HIT) * 20 + 0.5),
      draw(s, sy) {
        swing(s, 0.3, 99); const r = walker(s, sy, { id: who(0), path, keys, out: [0.5, 0.9], face: () => lerp(0.5, -1, up(s, 0.85, 1.05)), feet: air(s) }); if (r && s < HIT + 0.07) hands = r;
        const q = at(s, HIT, HIT + 0.5); if (q > 0 && q < 1) { const g = seat; for (let i = 0; i < 16; i++) { const a = -Math.PI * (0.05 + 0.9 * noise(i)), d = (12 + 52 * noise(i + 20)) * (1 - (1 - q) ** 2), x = g.x + Math.cos(a) * (g.size * 0.34 + d), y = g.y - sy + g.size * 0.03 + Math.sin(a) * d * 0.9 + 46 * q * q; line(c, [[x, y], [x - Math.cos(a) * 7 * (1 - q), y - Math.sin(a) * 7 * (1 - q)]], rgba(i % 3 ? '#ffd27a' : '#fff6d8', 1 - q), 2.4); } }
        const dust = at(s, LAND, LAND + 0.5); if (dust > 0 && dust < 1) for (let i = 0; i < 9; i++) disc(c, xl + 14 + (i % 2 ? 1 : -1) * 26 * noise(i) * dust + 20 * dust, door.foot - sy + 10 - 16 * noise(i + 4) * dust, (2 + 5 * noise(i + 8)) * (0.4 + dust), rgba('#c9b68e', 0.5 * (1 - dust)));
      },
    };
  }

  // ---------- the assembly line: an arm with very good manners ----------
  function polite() {
    const B = ride.big, belt = ride.y0 + B * 0.6, base = [ride.X - B * 0.36 - (wide ? 26 : 16), belt + 24], x1 = base[0] - 31, L = B * (wide ? 0.58 : 0.56), END = 5.9, hold = [base[0] - (wide ? 20 : 4), ride.y0 - B * 0.06];
    const T = { out: 1.0, there: 1.55, up: 1.5, near: 1.95, bow: 2.0, grip: 2.62, let: 2.72, held: 3.35, stamp: 3.62, off: 3.84, set: 4.05, down: 4.85, free: 4.98, bye: 5.1, back: 3.5, in: 4.35, shut: 4.45 }, path = [[T.out, door.x], [T.there, x1], [T.back, x1], [T.in, door.x]]; let hands = MIDWAY, stamped = null, plain = null;
    const place = on => ({ ...beside(on), x: on.x - on.size * 0.15, turn: -0.08 + (on.tilt || 0), beside: -1 });
    const nod = q => 1 - Math.cos(clamp(q, 0, 1) * tau), keys = [[0, CARRY, 0.01], [T.up - 0.2, CROUCH, 0.18], [T.up, HIGH, 0.4], [T.let, { ...HIGH, armL: 2.5, armR: 2.6 }, 0.2], [T.let + 0.2, { armL: 0.1, foreL: 0.2, armR: 0.05, foreR: 0.2, chest: -0.75, head: -0.25 }, 0.3], [T.let + 0.62, { armL: 2.3, foreL: 0.9, armR: 0.1, foreR: 0.2, chest: 0.1, head: 0.25 }, 0.25]];
    const give = () => ({ x: x1 + 4, y: door.foot - 190 * u - size * 0.46 }), mark = () => { if (stamped || !pic.naturalWidth) return; plain = pic; stamped = document.createElement('canvas'); stamped.width = 240; stamped.height = 320; const g = stamped.getContext('2d'); g.drawImage(plain, 0, 0, 240, 320); g.translate(140, 176); g.rotate(-0.3); g.globalAlpha = 0.92; g.strokeStyle = g.fillStyle = '#d3202b'; g.lineWidth = 15; g.beginPath(); g.arc(0, 0, 74, 0, tau); g.stroke(); g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 56, 0, tau); g.stroke(); g.lineWidth = 17; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-29, 2); g.lineTo(-7, 25); g.lineTo(32, -25); g.stroke(); };
    // where the jaws are, and so the book once they have it
    const jaws = s => { const g = give(), a = { x: g.x, y: g.y - size * 0.2 }, rest = { x: base[0] - B * 0.2, y: base[1] - B * 0.62 }, to = goal(), low = 9 * nod(at(s, T.bow, T.bow + 0.5)); if (s < T.grip) { const q = up(s, 1.1, T.near); return { x: lerp(rest.x, a.x, q), y: lerp(rest.y, a.y - 26 + low + 26 * up(s, T.bow + 0.45, T.grip), q) }; }
      if (s < T.set) { const q = up(s, T.let + 0.03, T.held); return { x: lerp(a.x, hold[0], q), y: lerp(a.y, hold[1], q) - 26 * Math.sin(q * Math.PI) + 7 * Math.exp(-Math.max(0, s - T.stamp) * 9) * (s > T.stamp ? 1 : 0) }; }
      const q = up(s, T.set, T.down), e = { x: to.x, y: to.y }; if (s < T.free) return { x: lerp(hold[0], e.x, q), y: lerp(hold[1], e.y, q) - 44 * Math.sin(q * Math.PI) }; const z = up(s, T.free + 0.42, END); return { x: lerp(e.x, rest.x, z), y: lerp(e.y - 30 * up(s, T.free, T.free + 0.2) + 8 * nod(at(s, T.free + 0.18, T.free + 0.5)), rest.y, z) }; };
    const held = s => { const v = up(s, T.let, T.held), q = up(s, T.set, T.down), g = goal(); return { w: lerp(lerp(size, B * 0.34, v), g.w, q), turn: lerp(lerp(-Math.PI / 2, 0, v), g.turn, q) }; };
    return {
      wait: END - 0.1, until: END + 1.5, place, scroll: s => s <= 0 || s >= END ? y0 : lerp(y0, yv, up(s, 0, 0.7) * (1 - up(s, T.in, T.in + 0.8))),
      book(s) {
        if (s < 0.55) return null; if (s >= T.stamp) { mark(); if (stamped) pic = stamped; } if (s >= T.free) return goal(); const v = settle(at(s, T.up + 0.1, T.up + 0.5)), b = { x: hands.x, y: hands.y - size * 0.42 * v, w: size * hands.k, turn: -Math.PI / 2 * v }; if (s < T.grip) return b;
        const j = jaws(s), h = held(s), q = up(s, T.grip, T.let); return { x: lerp(b.x, j.x, q), y: lerp(b.y, j.y, q), w: lerp(b.w, h.w, q), turn: lerp(b.turn, h.turn, q), falling: s > T.let + 0.1 && s < T.set + 0.3 };
      },
      thump: s => s < T.down ? 0 : 3 * Math.exp(-(s - T.down) * 7) * Math.sin((s - T.down) * 15 + 0.5),
      draw(s, sy) {
        swing(s, 0.3, T.shut); const r = walker(s, sy, { id: who(0), path, keys, out: [0.55, T.out], home: [T.in, T.shut], face: () => looks(s, x1, T.out, T.there, T.back) }); if (r && s < T.let) hands = r;
      },
      over(s, sy) {
        const there = up(s, 0.3, 0.9) * (1 - up(s, END + 0.3, END + 1.4)); if (there <= 0) return; const j = jaws(s), h = held(s), flat = s < T.let ? 1 : 1 - up(s, T.let, T.held), wide2 = lerp(h.w * 0.56, size * 0.72, flat), open = s < T.grip ? 1 - at(s, T.grip - 0.14, T.grip) : s > T.free - 0.1 ? at(s, T.free - 0.1, T.free + 0.06) : 0;
        c.save(); c.globalAlpha *= there; robotArm(c, [base[0], base[1] - sy], [j.x, j.y - h.w * 0.5 * (1 - flat) - size * 0.2 - sy], { L, side: -1, jaw: wide2 + 9 * open, drop: size * 0.34 + h.w * 0.3 * (1 - flat), accent: design.accent });
        // the stamp: a fat red block on a piston of its own, that comes in from the side, thumps once and leaves
        const q = up(s, T.stamp - 0.5, T.stamp - 0.12) * (1 - up(s, T.off + 0.08, T.off + 0.45)); if (q > 0) { const hit = s < T.stamp ? up(s, T.stamp - 0.1, T.stamp) ** 2 : 1 - up(s, T.off - 0.08, T.off + 0.08), X = hold[0] + 5, Y = hold[1] + 5 - sy, far = lerp(150, 30, q) * (1 - hit) , px = X - far * 0.72, py = Y - far * 0.72, k = B / 150; c.save(); c.translate(px, py); c.rotate(-Math.PI / 4); c.scale(k, k); line(c, [[0, -20], [0, -130]], '#14171b', 12); line(c, [[0, -20], [0, -130]], '#aeb9c2', 8); line(c, [[-2, -20], [-2, -130]], '#eef3f6', 2.4); c.fillStyle = fade(c, -17, 0, 17, 0, '#f0655c', '#c8242c', '#7c1016'); c.beginPath(); c.roundRect(-17, -24, 34, 17, 4); c.fill(); c.strokeStyle = '#2c0508'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#3a0c10'; c.fillRect(-20, -8, 40, 6); c.restore(); }
        c.restore();
      },
    };
  }

  // ---------- the control room: the draught behind the capsule takes it ----------
  function sucked() {
    const B = ride.big, half = B * 0.36, portY = door.foot - 118 * u, GO = 2.0, up0 = (portY - ride.y0 + B * 0.72) / (ride.y1 - ride.y0), GONE = GO + went(clamp(up0, 0.04, 0.6)), HOME = GONE + 0.62, x1 = ride.X - half - 62, path = [[1.0, door.x], [1.62, x1]]; let hands = MIDWAY;
    const pull = s => up(s, 1.7, GONE - 0.1) * (s < GONE ? 1 : 0), OUT = { armL: 1.5, foreL: 0.12, armR: 1.42, foreR: 0.2 };
    const keys = [[0, CARRY, 0.01], [1.45, { ...OUT, foreL: 0.7, foreR: 0.8 }, 0.3], [1.85, q => ({ ...OUT, chest: 0.3 + 0.03 * Math.sin(q * 31), head: 0.2 + 0.05 * Math.sin(q * 27), legL: 0.62, shinL: -0.1, footL: -0.3, legR: 0.1, shinR: -0.35 }), 0.35], [GONE - 0.02, { armL: 1.9, foreL: 0.05, armR: 2, foreR: 0.05, chest: -0.28, head: 0.45, legL: 0.1, legR: -0.3, footR: 0.4 }, 0.12], [GONE + 0.5, { armL: 2.4, foreL: 0.5, armR: 2.5, foreR: 0.5, chest: -0.1, head: 0.1, legL: 0.05, legR: -0.2, footR: 0.3 }, 0.3]];
    // above the capsule, against the glass, its pages going
    const place = (on, t) => ({ x: on.x + on.size * (0.012 * Math.sin(t * 23) + 0.03 * Math.sin(t * 5)), y: on.y - on.size * 1.02 + on.size * 0.02 * Math.sin(t * 17), w: on.size * 0.3, turn: 0.1 * Math.sin(t * 7) + 0.05 * Math.sin(t * 19), open: 1, wind: 1 });
    return {
      wait: GO - 0.45, until: GONE + 3, place, scroll: s => s <= 0 ? y0 : lerp(y0, yv, up(s, 0, 0.7)),
      book(s, t) {
        if (s < 0.55) return null; const p = pull(s), b = { x: hands.x + 9 + 3 * p * Math.sin(s * 47), y: hands.y - 3 + 2 * p * Math.sin(s * 39), w: size * hands.k, turn: 0.12 * p * Math.sin(s * 43), open: 0.34 * p, wind: 1.6 * p, falling: s > 1.2 }; if (s < GONE) return b;
        const g = place(seat, t), q = at(s, GONE, HOME), port = { x: ride.X - half * 0.5, y: portY }, k = at(q, 0, 0.22), m = ease(at(q, 0.22, 1)); // through the port, and then after the capsule
        return q >= 1 ? g : q < 0.22 ? { ...b, x: lerp(b.x, port.x, k), y: lerp(b.y, port.y, k), w: size * (1 - 0.45 * Math.sin(k * Math.PI)), turn: 0.9 * k, open: 0.3, wind: 2, falling: true } : { x: lerp(port.x, g.x, m), y: lerp(port.y, g.y, m), w: lerp(size, g.w, m), turn: lerp(0.9, g.turn + tau, m), open: lerp(0.3, 1, m), wind: 2 };
      },
      thump: () => 0,
      draw(s, sy) {
        const on = up(s, 0.2, 0.9); if (on > 0) { c.save(); c.globalAlpha *= on; c.translate(ride.X - half, portY - sy); const p = pull(s); c.fillStyle = fade(c, -18, 0, 4, 0, '#fff0b0', '#e3ae3c', '#8f5f12'); c.strokeStyle = '#2a1b05'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(3, -15); c.lineTo(-11, -23); c.lineTo(-16, -23); c.lineTo(-16, 23); c.lineTo(-11, 23); c.lineTo(3, 15); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#1a1206'; c.beginPath(); c.ellipse(-16, 0, 4.5, 22, 0, 0, tau); c.fill(); c.stroke();
          for (let i = 0; i < 9; i++) { const q = (noise(i) + s * (1.6 + noise(i + 3))) % 1, y = (noise(i + 7) - 0.5) * 92; line(c, [[-18 - 52 * (1 - q), y * (1 - q * 0.75)], [-18 - 52 * (1 - q) + 13 * q, y * (1 - q * 0.75) * 0.9]], rgba('#ffffff', 0.55 * p * Math.sin(q * Math.PI)), 1.5); } c.restore(); }
        swing(s, 0.3, 99); const drag = 15 * up(s, 1.9, GONE), fall = up(s, GONE - 0.01, GONE + 0.24), r = walker(s, sy, { id: who(0), path, keys, out: [0.55, 1.0], face: () => looks(s, x1, 1.0, 1.62), slide: drag, turn: 0.42 * fall - 0.05 * Math.sin(Math.min(1, at(s, GONE + 0.24, GONE + 0.6)) * Math.PI) }); if (r && s < GONE) hands = r;
      },
    };
  }

  // ---------- the launch silo: let go of it, and it goes by itself ----------
  function adrift() {
    const x1 = door.x + (wide ? 70 : 72), T = { out: 1.0, there: 1.5, up: 1.4, let: 1.95, open: 2.35, run: 2.3, jump: 2.92, clap: 3.2, drop: 3.95, go: 3.75, home: 5.35, back: 4.5, in: 5.2, shut: 5.3 }, END = 5.7, bx = x1 + 52, by = door.foot - 250 * u; let hands = MIDWAY, from = { x: x1, y: door.foot - 205 * u, w: size, turn: -Math.PI / 2 };
    const first = [[0, CARRY, 0.01], [T.up - 0.15, CROUCH, 0.16], [T.up, HIGH, 0.36], [T.let, { armL: 2.6, foreL: 0.5, armR: 2.5, foreR: 0.6, chest: 0.12, head: 0.3 }, 0.3], [T.open + 0.1, q => ({ armL: 2.7 + 0.25 * Math.sin(q * 11), foreL: 0.2, armR: 1.2, foreR: 1.2, chest: 0.16, head: 0.42, y: 3 + 3 * Math.sin(q * 11) }), 0.25], [T.clap + 0.1, { armL: 0.1, foreL: 1.9, armR: 0.12, foreR: 1.8, chest: 0.14, head: 0.4 }, 0.3]];
    const second = [[0, {}, 0.01], [T.jump - 0.14, { armL: -0.7, foreL: 0.5, armR: -0.8, foreR: 0.5, chest: -0.35, legL: 0.5, shinL: -0.9, legR: 0.1, shinR: -0.9 }, 0.12], [T.jump, { armL: 3.5, foreL: -0.1, armR: 2.5, foreR: 0.2, chest: 0.1, head: 0.35, legL: 0.3, shinL: -0.5, legR: -0.4, shinR: -0.6 }, 0.2], [T.clap - 0.06, q => ({ armL: 2.95, foreL: 0.05, armR: 3.0, foreR: 0.05, chest: 0.05, head: 0.3, legL: 0.55 * Math.sin(q * 13), shinL: -0.7, legR: -0.55 * Math.sin(q * 13), shinR: -0.7 }), 0.08], [T.drop, { armL: 2.1, foreL: 0.4, armR: 2.2, foreR: 0.3, chest: -0.1, head: 0.35, legL: 0.2, shinL: -0.3, legR: -0.1, shinR: -0.3 }, 0.14], [T.drop + 0.3, { armL: 0.3, foreL: 0.3, armR: 0.2, foreR: 0.3, chest: -0.2, legL: 0.5, shinL: -0.9, legR: 0.1, shinR: -0.8 }, 0.1], [T.drop + 0.55, { armL: 0.2, foreL: 2.0, armR: 0.2, foreR: 2.0, chest: 0.1, head: 0.35 }, 0.3]];
    const rise = clamp(door.foot - by - 196 * u, 10, 60), lift = s => s < T.jump || s > T.drop + 0.3 ? 0 : s < T.clap ? rise * Math.sin(at(s, T.jump, T.clap) * Math.PI / 2) : s < T.drop ? rise + 3 * Math.sin((s - T.clap) * 6) : rise * (1 - at(s, T.drop, T.drop + 0.3) ** 2);
    // beside the key's blade and in front of the rings, with the field's light on its edge: behind them its dark cover was lost
    const place = (on, t) => ({ x: on.x + on.size * (0.43 + 0.03 * Math.sin(t * 1.1)), y: on.y + on.size * (0.26 + 0.05 * Math.sin(t * 1.6 + 1)), w: on.size * 0.48, turn: 0.2 + 0.14 * Math.sin(t * 1.3), lit: 1 });
    return {
      wait: END, until: END, place, scroll: s => s <= 0 || s >= END ? y0 : lerp(y0, yv, up(s, 0, 0.7) * (1 - up(s, T.go + 0.3, T.home))),
      book(s, t) {
        if (s < 0.55) return null; const v = settle(at(s, T.up + 0.1, T.up + 0.5)); if (s < T.let) return from = { x: hands.x, y: hands.y - size * 0.42 * v, w: size * hands.k, turn: -Math.PI / 2 * v };
        const q = up(s, T.let, T.clap - 0.1), bob = 3 * Math.sin(s * 3.1) * q, open = settle(at(s, T.open, T.open + 0.55)) * (1 - up(s, T.clap - 0.05, T.clap + 0.05)), float = { x: lerp(from.x, bx, q), y: lerp(from.y, by, q) + bob, w: size * lerp(1, 1.15, q), turn: lerp(from.turn, 0.14, q), open, wind: 0.5, falling: true }; if (s < T.go) return float;
        const g = place(seat, t), m = up(s, T.go, T.home); return { x: lerp(float.x, g.x, m), y: lerp(float.y, g.y, m), w: lerp(float.w, g.w, m), turn: lerp(float.turn, g.turn, m), falling: true, lit: m };
      },
      thump: () => 0,
      draw(s, sy) {
        swing(s, 0.3, T.shut); const r = walker(s, sy, { id: who(0), path: [[T.out, door.x], [T.there, x1], [T.back + 0.1, x1], [T.in, door.x]], keys: first, out: [0.55, T.out], home: [T.in, T.shut], face: () => s < T.back + 0.1 ? lerp(0.5, -1, up(s, 0.9, 1.1)) : lerp(-1, 1, up(s, T.back + 0.1, T.back + 0.3)) }); if (r && s < T.let) hands = r;
        walker(s, sy, { id: who(1), path: [[T.run + 0.05, door.x], [T.jump - 0.08, bx - 2], [T.back + 0.05, bx - 2], [T.in - 0.02, door.x]], keys: second, out: [T.run - 0.15, T.run + 0.1], home: [T.in - 0.05, T.shut], face: () => s < T.back + 0.05 ? -1 : lerp(-1, 1, up(s, T.back + 0.05, T.back + 0.25)), feet: lift(s) });
        const p = at(s, T.clap, T.clap + 0.4); if (p > 0 && p < 1) for (let i = 0; i < 10; i++) { const a = i * tau / 10 + 0.3, d = size * (0.7 + 0.8 * (1 - (1 - p) ** 2)); line(c, [[bx + Math.cos(a) * d, by - sy + Math.sin(a) * d], [bx + Math.cos(a) * (d + 7), by - sy + Math.sin(a) * (d + 7)]], rgba('#fff6dc', 1 - p), 2); }
      },
    };
  }

  return {
    ...plan, goal,
    picture: () => pic,
    put(b, sy, t = 0) {
      if (!b || !(pic.naturalWidth || pic.width) || (pic instanceof Image && !pic.naturalWidth)) return; if (b.open > 0.01) { openBook(c, pic, b, sy, t); return; }
      const h = b.w * 4 / 3; c.save(); c.translate(b.x, b.y - sy); c.scale(1, b.flat ?? 1); c.rotate(b.turn);
      if (b.lit > 0) { c.save(); c.globalAlpha = b.lit; c.shadowColor = '#fff3cf'; c.shadowBlur = 20; c.fillStyle = '#fff6dc'; c.fillRect(-b.w / 2 - 2, -h / 2 - 2, b.w + 6, h + 6); c.restore(); }
      c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 9; c.shadowOffsetY = 5; c.fillStyle = '#d9c496'; c.fillRect(-b.w / 2 + 3, -h / 2 + 3, b.w - 1, h - 1); c.shadowColor = 'transparent'; c.drawImage(pic, -b.w / 2, -h / 2, b.w, h); c.restore();
    },
    end() { way?.swing(0); takeBook(season); },
  };
}

// The same book come open: the cover turned back on its hinge and its leaves standing up in the draught. open: 0 to 1;
// wind: how hard they flap.
function openBook(c, pic, { x, y, w, turn, open, wind = 0 }, sy, t) {
  const h = w * 4 / 3, a = Math.PI * clamp(open, 0, 1); c.save(); c.translate(x, y - sy); c.rotate(turn); c.translate(-w / 2 + w / 2 * open, 0);
  const cover = () => { const k = Math.cos(a), tip = Math.sin(a) * h * 0.1; c.save(); if (k > 0) { c.transform(k, -tip / w, 0, 1, 0, 0); c.drawImage(pic, 0, -h / 2, w, h); } else poly(c, [[0, -h / 2], [k * w, -h / 2 - tip], [k * w, h / 2 - tip], [0, h / 2]], fade(c, k * w, 0, 0, 0, '#8a6a44', '#6d4f30', '#4a331d'), '#2a1a0c', 1.2); c.restore(); };
  c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 9; c.shadowOffsetY = 5; c.fillStyle = '#4a331d'; c.fillRect(-1, -h / 2, w + 1, h); c.shadowColor = 'transparent'; if (open > 0.5) cover();
  c.fillStyle = fade(c, 0, 0, w, 0, '#c9b184', '#f2e6c6', '#e6d5ab'); c.fillRect(0, -h / 2 + h * 0.035, w * 0.95, h * 0.93); for (let i = 0; i < 6; i++) line(c, [[w * 0.14, h * (-0.3 + i * 0.11)], [w * (0.8 - 0.2 * noise(i)), h * (-0.3 + i * 0.11)]], 'rgba(28,44,102,.55)', Math.max(0.8, w * 0.022));
  const leaves = Array.from({ length: 7 }, (_, i) => clamp(a * (0.06 + 0.9 * (i + 0.5) / 7) + wind * 0.5 * Math.sin(t * 17 + i * 1.9) * Math.min(1, a) + wind * 0.14 * Math.sin(t * 29 + i * 3.1) * Math.min(1, a), 0.04, Math.max(0.05, a - 0.05))).sort((p, q) => Math.abs(q - Math.PI / 2) - Math.abs(p - Math.PI / 2));
  for (const q of leaves) { const k = Math.cos(q) * w * 0.93, s = Math.sin(q) * h * 0.16, bend = Math.sin(q * 2 + t * 13 * Math.min(1, wind)) * w * 0.08 * (0.4 + wind), T = -h * 0.465, Bm = h * 0.465; c.beginPath(); c.moveTo(0, T); c.quadraticCurveTo(k * 0.5 + bend, T - s * 1.1, k, T - s); c.lineTo(k, Bm - s); c.quadraticCurveTo(k * 0.5 + bend, Bm - s * 1.1, 0, Bm); c.closePath(); c.fillStyle = k > 0 ? fade(c, 0, 0, k || 1, 0, '#d3bd90', '#fbf2da') : fade(c, k, 0, 0, 0, '#f6ebcd', '#c8b081'); c.fill(); c.strokeStyle = 'rgba(70,46,18,.55)'; c.lineWidth = 0.9; c.stroke(); }
  if (open <= 0.5) cover(); c.restore();
}

// The other end of the way: the key is home, and the book comes out of the ride after it, turns over in front of the case
// and is pushed in under the key with its spine to the glass (Axel, 2026-12-26: "it should have it's own animation for when
// it reaches"). t0: when it sets off. from(): where it sat in the ride. It lies there from then on (shelveBook).
export const SHELVED = 1.7;
export function bookShelf({ c, slot, season, wide, from, picture }) {
  const plain = bookPicture(season), had = slot.querySelector('.rack-book'), place = shelveBook(slot, season);
  // a box lying back by q (0 its cover to us, 1 its spine): l long, turned so that its spine is below
  function box(x, y, l, turn, q) {
    const w = l * 0.75, d = l * 0.19, cover = w * Math.cos(q * Math.PI / 2), spine = d * Math.sin(q * Math.PI / 2), foot = lerp(cover / 2, -spine / 2, q);
    const pic = picture?.() ?? plain, high = pic.naturalHeight ?? pic.height, face = (sx, sw, W, L) => { if (high) c.drawImage(pic, sx, 0, sw, high, -W / 2, -L / 2, W, L); };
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
