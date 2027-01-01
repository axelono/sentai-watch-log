// Two little roof stories. The letter the crew sends to the Kings on the fifth
// is the same paper crane that brings their furoshiki back on the sixth.
import { lerp, tau, fade, light, line, poly, disc, glow } from './engine.js';
import { prop } from './festive-art.js';
import { at, up, one, POSE, wave, startle, steady, cheer, say, hop } from './events.js';

const ink = '#392040', paper = '#fff8d8', red = '#df2541', z = 3;
const colours = [red, '#258ef1', '#09ab88'];
const approach = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function place(k, [x, y], size, tilt, draw) {
  const { c, e } = k;
  c.save(); c.translate(...e.at(x, y, z)); c.scale(size, size); c.rotate(tilt);
  c.lineJoin = c.lineCap = 'round'; draw(c); c.restore();
}

// The point of the envelope becomes a beak. Its red wax seal stays on the breast.
function crane(k, pos, scale, flap, { fold = 1, turn = 1, tilt = 0, tint = red } = {}) {
  place(k, pos, scale, tilt, g => {
    const a = fold, w = 22, tip = a * flap;
    g.scale(turn, 1);
    const body = [[-w, -12 + a * 11], [w, -12 + a * 8], [w - 9 * a, 13 - 5 * a], [-w + 14 * a, 13 - 4 * a]];
    if (a > 0) {
      poly(g, [[-18, 1], [-19 - 17 * a, -16 * a], [-8, 6]], paper, ink, 1.4);
      poly(g, [[-15, 0], [12, 0], [5 - 12 * a, -5 - 19 * tip]], light(tint, 0.48), ink, 1.6);
      poly(g, [[11, 2], [22, -20 * a], [31, -12 * a], [23, -13 * a], [20, 3]], paper, ink, 1.5);
    }
    poly(g, body, fade(g, 0, -7, 0, 11, '#fff', '#efcca0'), ink, 1.8);
    poly(g, [body[0], body[1], [a * 6, 2 - tip * 25]], paper, ink, 1.3);
    poly(g, [[0, 2], [a * 6, 2 - tip * 25], body[0]], light(tint, 0.72));
    disc(g, 7 * a, 3 * a + 1, 5, tint); disc(g, 7 * a - 1, 3 * a, 1.8, '#ffec9c');
  });
}
function glitter(k, pos, size, u) {
  if (u <= 0 || u >= 1) return;
  place(k, pos, size, 0, g => {
    g.globalAlpha *= Math.sin(Math.PI * u);
    glow(g, 0, 0, 62, '#ffcc62', 0.65);
    for (let i = 0; i < 12; i++) {
      const a = i * tau / 12, r = 10 + u * (i % 2 ? 31 : 49), x = Math.cos(a) * r, y = Math.sin(a) * r + 20 * u * u;
      poly(g, [[x - 4, y], [x - 1, y - 1], [x, y - 6], [x + 1, y - 1], [x + 4, y], [x + 1, y + 1], [x, y + 6], [x - 1, y + 1]], paper, '#ffae30', 1);
    }
  });
}
const hands = p => [(p.near[0] + p.far[0]) / 2, (p.near[1] + p.far[1]) / 2];
function lane(k) {
  const { full, o } = k;
  return { size: full ? 1 : 0.61, start: -o + (full ? 36 : 22), stop: -Math.min(o * (full ? 0.76 : 0.69), full ? 415 : 167) };
}
const carry = { ...POSE.hold, armL: 1.06, armR: 0.94, foreL: 0.64, foreR: 0.76 };
const lift = { ...carry, head: 0.31, armL: 1.65, armR: 1.58, foreL: 0.38, foreR: 0.46 };

export function letter(k) {
  const { t, end, len, T, o } = k, { size, start, stop } = lane(k);
  const perch = end === 1, flock = end === 2;
  const p = one(k, 0, {
    path: [[0, start], [2, stop], [len - 2.6, stop], [len, start]],
    z, tall: T * 1.26, alpha: Math.min(at(t, 0, 0.45), at(len - t, 0, 0.6)),
    keys: [[0, carry, 0], [2, { ...carry, head: -0.45 }], [3.3, lift, 0.7],
      [4.5, POSE.up], [6, perch ? startle : flock ? cheer : wave], [7.6, perch ? POSE.shrug : POSE.up], [len - 2.6, null]],
  });
  const takeoff = up(t, 4, 5.8), fold = up(t, 2.45, 3.72);
  const flight = [stop + 90 * size, 119 * size];
  const pos = approach(hands(p), flight, takeoff);
  pos[1] += size * (5 + 7 * takeoff + 12 * hop(t, 4, 1.8) + 3 * fold * Math.sin(5 * t));
  if (t < 5.8) {
    glitter(k, pos, size, at(t, 2.68, 4.15));
    crane(k, pos, size * at(t, 0, 0.45), 0.7 + 0.38 * Math.sin(7 * t), { fold, tilt: -0.16 * hop(t, 3.4, 2.3) });
    return;
  }
  if (perch) {
    const u = up(t, 5.8, 7.4), land = [p.crown[0], p.crown[1] + 14 * size];
    const q = approach(flight, land, u);
    q[1] += size * (12 * (1 - u) + 17 * hop(t, 5.8, 1.6));
    const foldWings = up(t, 7.1, 7.8);
    crane(k, q, size * at(len - t, 0, 0.6), lerp(Math.sin(8 * t), 0.48, foldWings),
      { turn: Math.cos(Math.PI * up(t, 5.8, 6.3)), tilt: steady(t - 7.32, 0.23) });
    say(k, p.x + T * 0.58, T * 1.35, z, '?', 7.5, 8.8);
  } else {
    if (flock) glitter(k, flight, size, at(t, 5.7, 7.1));
    for (let i = 0; i < (flock ? 3 : 1); i++) {
      const u = at(t, 5.8 + i * 0.34, len - 0.5 - (flock ? 1 : 0) + i * 0.5);
      if (i && !u) continue;
      const s = i ? 0.68 * Math.min(1, u * 8) : 1;
      const x = lerp(flight[0], o + 50, u), y = flight[1] + size * (12 + 17 * Math.sin(tau * 1.6 * u) - i * 13);
      crane(k, [x, y], size * s * at(1 - u, 0, 0.09), Math.sin(6.5 * t + i * 2), { tint: colours[i], tilt: -0.18 * Math.cos(tau * u) });
    }
  }
}

// Squash the knot as it opens, then let the four corners of the cloth fall away.
function wrap(g, open) {
  const w = 22 + 19 * open, h = 28 * (1 - open);
  g.save(); g.globalAlpha *= 1 - open;
  poly(g, [[-w, 6], [-w + 6, -h * 0.63], [0, -h], [w - 6, -h * 0.63], [w, 6], [w * 0.8, 10], [-w * 0.8, 10]],
    fade(g, -w, 0, w, 0, '#61205f', '#d34682', '#891849'), ink, 2);
  for (const s of [-1, 1]) {
    poly(g, [[0, -h], [13 * s, -h - 6], [10 * s, -h + 5]], '#ffb593', ink, 1.3);
    line(g, [[0, -h], [14 * s, 7]], '#ffcf79', 2);
    for (let i = 0; i < 4; i++) disc(g, 10 * s + Math.cos(i * tau / 4) * 3, -6 + Math.sin(i * tau / 4) * 3, 1.6, paper);
  }
  g.restore();
}
function rosca(g) {
  g.save(); g.scale(1, 0.66);
  for (const [y, r, col, w] of [[-4, 18, '#8d3816', 16], [-10, 18, '#efa434', 15], [-12, 18, '#ffe698', 8]]) {
    g.beginPath(); g.arc(0, y, r, 0, tau); g.strokeStyle = col; g.lineWidth = w; g.stroke();
  }
  for (let i = 0; i < 10; i++) {
    const a = i * tau / 10, x = Math.cos(a) * 18, y = Math.sin(a) * 18 - 14;
    disc(g, x, y, 3.7, i % 2 ? '#209559' : '#d81527'); disc(g, x - 1, y - 1, 1.2, paper);
  }
  g.restore();
}

export function delivery(k) {
  const { t, end, T, o, len } = k, { size, start, stop } = lane(k);
  const toy = end === 2, leave = len - 2.4;
  const p = one(k, 1, {
    path: [[0, start], [2, stop], [leave, stop], [len, toy ? -stop : start]],
    z, tall: T * 1.26, alpha: Math.min(at(t, 0, 0.5), at(len - t, 0, 0.6)),
    keys: [[1.65, POSE.up], [3.4, lift], [4.7, { ...carry, legL: 0.42, shinL: -0.7, head: -0.22 }, 0.26],
      [5.2, { ...carry, head: -0.38 }], [6.3, toy ? startle : carry, 0.25],
      [7.4, toy ? POSE.reach : { ...carry, head: 0.18 }], [leave, toy ? null : carry]],
  });
  const u = up(t, 0.25, 4.65), depart = up(t, 4.65, 6.9), open = up(t, 6, 6.95);
  const pos = hands(p); pos[1] += 5 * size;
  const load = approach([o + 54, 93 * size], pos, u);
  load[1] += size * (23 * Math.sin(u * Math.PI) + (1 - u) * 4 * Math.sin(t * 4));
  if (t < 6.9) {
    const bird = approach([load[0], load[1] + 35 * size], [start - 54, 120 * size], depart);
    bird[1] += 19 * size * hop(t, 4.65, 2.25);
    crane(k, bird, size * (1 - depart ** 4), Math.sin(7 * t), { turn: -1, tilt: 0.18 * Math.cos(t * 3) });
  }
  if (open < 1) place(k, load, size, 0.07 * Math.sin(t * 4), g => wrap(g, open));
  if (t < 6) return;
  glitter(k, [pos[0], pos[1] + 14 * size], size, at(t, 6, 7.2));
  const pop = 21 * hop(t, 6, 1.05);
  if (toy) {
    // A wind-up camel leaps out of the cloth. The mechanic has to run after it.
    const v = up(t, 6.35, 7.55), run = at(t, 7.55, len - 0.6);
    const x = lerp(pos[0], stop + T * 1.5, v) + run * (o - stop), y = (pos[1] + pop * size) * (1 - v) + size * (32 * Math.sin(v * Math.PI) + 8 * Math.abs(Math.sin(run * 9 * Math.PI)));
    place(k, [x, y], size * open * at(1 - run, 0, 0.12), -0.14 * Math.sin(t * 11), g => prop(g, 'camel0', 0, 0, 0.39));
    say(k, p.x, T * 1.35, z, '!', 6.8, 8.1);
  } else {
    place(k, [pos[0], pos[1] + size * pop], size * open * at(len - t, 0, 0.6), steady(t - 6.88, 0.22), g => {
      if (!end) rosca(g);
      else prop(g, 'daruma', 0, 6, 0.38);
    });
    say(k, p.x, T * 1.35, z, end ? '♪' : 'heart', 7.1, 8.7);
  }
}
