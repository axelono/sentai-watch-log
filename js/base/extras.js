// What joins the hangar between its big rebuilds, by the number of finished seasons (docs/DESIGN.md, "The hangar grows"):
// people who know more each time, the wall of trophies, the mascot, the team's vehicles and the line-up before the launch.
import { mascotAsleep } from './rest.js';
import { clamp, lerp, tau, noise, rgba, light, deep, fade, line, poly, disc, glow, frac, ease } from './engine.js';
import { models, once, wheel, team, crew, stand, pace, blot, keyPicture, partPicture, machine, planks, girder, tower, catwalk, lampStrip, hazard, pipe, monitor, plateFont, STEPS } from './props.js';
import { heat, weld } from './stages.js';

export const JOINS = { welder: 2, trophies: 7, engineer: 12, mascot: 17, scientist: 22, driver: 27, commander: 32, lineup: 37 };
const has = (h, who) => h.n >= JOINS[who];
const turn = (list, t, i = 0) => list[Math.floor(t + i) % list.length];

// ---------- the trophies ----------
// One medal for each finished season, cut from the bow of its key. Two boards either side of the robot; empty rings wait.
const RING = ['#fff3c4', '#e9b43f', '#8a5a10'];
function medal(g, x, y, r, pic) {
  disc(g, x + r * 0.08, y + r * 0.12, r, 'rgba(0,0,0,.45)'); disc(g, x, y, r, fade(g, x - r, y - r, x + r, y + r, ...RING));
  disc(g, x, y, r * 0.84, '#1a1410'); if (pic) { g.save(); g.beginPath(); g.arc(x, y, r * 0.82, 0, tau); g.clip(); const k = pic.height / 545, q = 76; g.drawImage(pic, (120 - q) * k, (116 - q) * k, 2 * q * k, 2 * q * k, x - r * 0.82, y - r * 0.82, r * 1.64, r * 1.64); g.fillStyle = fade(g, x - r, y - r, x + r * 0.4, y + r * 0.4, 'rgba(255,255,255,.42)', 'rgba(255,255,255,0)'); g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
}
export function trophies(c, e, h) {
  if (!has(h, 'trophies')) return;
  const { st, era, full, half, R, n } = h, z = full ? 470 : 300, done = st.seasons ? st.seasons.filter(s => st.isDone?.(s)) : [], list = st.launched ? done : (done.length >= n ? done : (st.seasons || [])).slice(0, n);
  const pics = list.map(s => keyPicture(s.id, 'after', 240)), ready = pics.filter(Boolean).length;
  const cell = full ? 46 : 30, sets = full ? [[-1, 4, 5], [1, 6, 4]] : [[-1, 3, 7], [1, 3, 7]], low = st.stage > 2, y1 = h.top * (full ? 0.82 : low ? 0.4 : 0.8); let from = 0; // the later rooms keep their upper walls for screens
  for (const [s, cols, rows] of sets) {
    const w = cols * cell, hh = rows * cell, x = full ? (s < 0 ? R.x - R.h * 0.55 : R.x + R.h * 0.86) : s * half * 0.545, x0 = x - w / 2, y0 = y1 - hh, first = from; from += cols * rows;
    const zz = z, k = e.s(zz), sx = full ? x / k : x, dx = sx - x; // on wide screens x is where the board shows, not where it hangs
    e.layer(c, 'medals' + s + ready + '/' + list.length, zz, [x0 - 16, y0 - 18, x0 + w + 16, y1 + 34], g => {
      const Y = -y1; for (const q of [0.14, 0.86]) line(g, [[x0 + w * q, Y - 34], [x0 + w * q, Y]], '#1a1d22', 3);
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x0 - 6, Y - 2, w + 18, hh + 18);
      g.fillStyle = fade(g, x0 - 10, Y - 10, x0 + w + 10, Y + hh + 10, ...RING, RING[1]); g.fillRect(x0 - 10, Y - 10, w + 20, hh + 20); g.fillStyle = fade(g, 0, Y, 0, Y + hh, '#7d1626', '#4a0c18', '#30070f'); g.fillRect(x0 - 5, Y - 5, w + 10, hh + 10);
      for (let i = 0; i < cols * rows; i++) {
        const cx = x0 + (i % cols + 0.5) * cell, cy = Y + (Math.floor(i / cols) + 0.5) * cell, m = first + i, r = cell * 0.45; if (m >= (st.seasons?.length || 42)) continue;
        if (m < list.length) medal(g, cx, cy, r, pics[m]); else { disc(g, cx, cy, r * 0.9, 'rgba(0,0,0,.42)'); g.strokeStyle = 'rgba(233,180,63,.5)'; g.lineWidth = 1.2; g.beginPath(); g.arc(cx, cy, r * 0.9, 0, tau); g.stroke(); }
      }
      lampStrip(g, x, Y - 22, w * 0.6, era, 5);
    }, { dx, crisp: full ? 1.2 : 1.5 });
    const q = e.at(sx, y1 - hh * 0.4, zz); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, q[0], q[1], w * 0.9 * k, '#ffd98a', 0.16); c.restore();
  }
}

// ---------- the vehicles ----------
const glass = () => models().mats.glass('#101c2a', { alpha: 1 });
export function racer(col, trim = '#f6f1e6') {
  return once('racer' + col, () => { const M = models(), p = M.mats.paint(col), t = M.mats.paint(trim), dk = M.mats.plastic('#1c1f25'), st = M.mats.metal('#aeb8c2'), nose = (x, y, z) => { const u = clamp((x + 70) / 140, 0, 1); return [x, y * (1 - 0.45 * clamp((x - 10) / 60, 0, 1)), z * (1 - 0.32 * u)]; };
    return M.join(M.move(M.warp(M.block(140, 20, 54, p, { bevel: 6 }), nose), { at: [0, 9, 0] }), M.over(M.move(M.warp(M.block(138, 2, 15, t, { bevel: 0.8 }), nose), { at: [0, 28.5, 0] }), 3), M.move(M.warp(M.block(50, 17, 34, glass(), { bevel: 7 }), (x, y, z) => [x - y * 0.35, y, z * (1 - y * 0.012)]), { at: [-10, 28, 0] }),
      M.move(M.block(16, 4, 60, t, { bevel: 1.4 }), { at: [-64, 47, 0] }), ...[-20, 20].map(z => M.move(M.block(9, 20, 4, p, { bevel: 1 }), { at: [-62, 28, z] })), M.move(M.block(8, 5, 34, M.mats.glow('#fff3c8'), { bevel: 2 }), { at: [66, 14, 0] }), ...[-10, 10].map(z => M.move(M.lathe([[5, 0], [6, 9], [4, 9]], 12, st), { at: [-68, 16, z], turn: [0, 0, Math.PI / 2] })), ...[[-44, 15], [44, 13]].flatMap(([x, r]) => [-28, 28].map(z => M.move(wheel(r, 12, dk, st), { at: [x, r, z] })))); });
}
export function bike(col, trim = '#f6f1e6') {
  return once('bike' + col, () => { const M = models(), p = M.mats.paint(col), t = M.mats.paint(trim), dk = M.mats.plastic('#1c1f25'), st = M.mats.metal('#aeb8c2');
    return M.join(M.move(wheel(17, 9, dk, st), { at: [-32, 17, 0] }), M.move(wheel(17, 9, dk, st), { at: [34, 17, 0] }), M.move(M.block(46, 15, 15, dk, { bevel: 3 }), { at: [0, 16, 0] }), M.move(M.warp(M.block(42, 15, 16, p, { bevel: 5 }), (x, y, z) => [x, y + (x > 0 ? x * 0.34 : 0), z]), { at: [8, 32, 0] }), M.move(M.warp(M.block(38, 8, 14, t, { bevel: 3 }), (x, y, z) => [x, y + (x < 0 ? -x * 0.34 : 0), z]), { at: [-26, 34, 0] }),
      M.move(M.warp(M.block(20, 30, 20, p, { bevel: 5 }), (x, y, z) => [x - y * 0.42, y, z * (1 - y * 0.016)]), { at: [36, 34, 0] }), M.move(M.block(3, 10, 12, M.mats.glow('#fff3c8'), { bevel: 1.4 }), { at: [45, 40, 0] }), ...[-6, 6].map(z => M.tube([[36, 17, z], [24, 54, z]], 2, 7, st)), M.tube([[22, 56, -14], [25, 57, 0], [22, 56, 14]], 1.8, 7, dk), M.tube([[-6, 18, 9], [-34, 22, 11], [-52, 26, 11]], 3.4, 9, st)); });
}
export function buggy(col, trim = '#f6f1e6') {
  return once('buggy' + col, () => { const M = models(), p = M.mats.paint(col), t = M.mats.paint(trim), dk = M.mats.plastic('#1c1f25'), st = M.mats.metal('#aeb8c2');
    return M.join(M.move(M.block(104, 22, 44, p, { bevel: 6 }), { at: [0, 20, 0] }), M.move(M.block(34, 6, 46, t, { bevel: 2 }), { at: [36, 40, 0] }), M.move(M.warp(M.block(46, 26, 40, glass(), { bevel: 4 }), (x, y, z) => [x - y * 0.2, y, z]), { at: [-6, 42, 0] }), M.move(M.block(50, 5, 46, p, { bevel: 2 }), { at: [-12, 67, 0] }), ...[-14, 0, 14].map(z => M.move(M.block(7, 6, 9, M.mats.glow('#ffe9a0'), { bevel: 1.6 }), { at: [6, 72, z] })), M.move(M.block(8, 12, 48, st, { bevel: 2 }), { at: [54, 18, 0] }), M.move(M.block(22, 14, 40, dk, { bevel: 2 }), { at: [-42, 42, 0] }), ...[[-36, 20], [36, 20]].flatMap(([x, r]) => [-28, 28].map(z => M.move(wheel(r, 14, dk, st), { at: [x, r, z] })))); });
}
export function garage(c, e, h, front = false) {
  if (!has(h, 'driver')) return;
  const { full, half, R, L } = h, lot = full
    ? [[racer('#d9302a'), -0.47, 230, 0.75, 150, 64], [bike('#2456c4'), -0.3, 430, 0.6, 110, 66], [buggy('#f1b61c'), 0.2, 450, 2.6, 130, 86], [bike('#ec7fa9'), 0.44, 340, 2.5, 110, 66], [racer('#1f9a56'), 0.72, 400, 2.7, 150, 64]]
    : [[buggy('#f1b61c'), -0.5, 260, 1.0, 124, 100], [bike('#2456c4'), -0.34, 130, 0.9, 100, 80], [racer('#d9302a'), has(h, 'lineup') ? 0.46 : 0.41, has(h, 'lineup') ? 110 : -4, 2.6, 150, 84]];
  for (const [mesh, u, z, a, w, hh] of lot) if (z < 0 === front) machine(c, e, 'car' + u, mesh, half * u, 0, z, { turn: a, L, w, h: hh, shadow: 0.55, scale: full ? 1 : front ? 0.72 : 0.86 });
}

// ---------- the people ----------
// The engineer's bench: a drum, then arms, then a head, one piece a season.
function bench(c, e, h) {
  const { n, full, R, era } = h, x = full ? R.x + R.h * 0.74 : R.x + R.h * 0.265, z = full ? 60 : -6, k = full ? 1 : 0.86, y0 = full ? 0 : R.y, y = 30 * k, part = clamp(n - JOINS.engineer + 1, 1, 4), w = (full ? 92 : 78) * k;
  blot(c, e, x, y0, z, 52 * k, 0.5);
  e.layer(c, 'bench', z, [x - w / 2 - 6, y0, x + w / 2 + 6, y0 + y + 30], g => { g.translate(0, -y0); for (const s of [-1, 1]) { g.fillStyle = fade(g, x + s * w * 0.42 - 4, 0, x + s * w * 0.42 + 4, 0, light(era.steel, 0.3), deep(era.steel, 0.4)); g.fillRect(x + s * w * 0.42 - 4, -y, 8, y); } g.fillStyle = '#2a2f36'; g.fillRect(x - w * 0.4, -y * 0.42, w * 0.8, 4); planks(g, x - w / 2, -y - 7, w, 8, 1, '#a9763f', 5, true); g.fillStyle = '#c9322a'; g.fillRect(x + w * 0.2, -y - 17, 20 * k, 10); g.fillStyle = '#e9edf0'; g.fillRect(x + w * 0.2 + 6, -y - 20, 8, 3); });
  stand(c, e, team('m1part' + part), x - 8 * k, y0 + y + 7, z - 2, 70 * k, { shade: 0 });
  // sparks from the join, soft and short
  const hot = e.still ? 0 : heat(e.t * 1.3, 0.2); if (hot) { const p = e.at(x + 14 * k, y0 + y + 28 * k, z - 4); weld(c, p[0], p[1], hot * 0.8, e.t, -1, 0.42); }
  stand(c, e, team(e.still ? 'ework0' : 'ework' + Math.floor(e.t * 1.6) % 2), x + (full ? 46 : 42) * k, y0, z - 6, 72 * k, {});
}
// The mascot: on its feet from the first, always about, and rebuilt with the hangar.
export const model = stage => stage >= 4 ? 3 : stage === 3 ? 2 : 1;
function mascot(c, e, h) {
  if (mascotAsleep(c, e, h, 'm' + model(h.st.stage))) return;
  const { full, R, st, n } = h, v = 'm' + model(st.stage), line = n >= JOINS.lineup, tall = full ? 96 : 84, t = e.t;
  if (full) {
    const x0 = R.x + R.h * 0.5, x1 = x0 + R.h * (has(h, 'commander') ? 0.18 : 0.32), w = pace(t, { x0, x1, v: 26, wait: 5.5 }), up = Math.floor(t * 1.9) % 2;
    if (line || e.still) { stand(c, e, team(v + (e.still ? 'wave0' : 'salute')), R.x + R.h * 0.47, 0, 26, tall); return; }
    stand(c, e, team(v + (w.walking ? 'walk' + Math.floor(frac(w.step * 1.4) * 4) : w.rest < 0.6 ? 'wave' + up : 'look')), w.x, 0, 30, tall, { flip: w.walking && w.dir > 0 });
  } else {
    const q = frac(t / 13) * 13, up = Math.floor(t * 1.9) % 2; stand(c, e, team(v + (e.still ? 'wave0' : q < 4 ? 'wave' + up : q < 7 ? 'look' : q < 9.4 ? 'stand' : 'cheer')), R.x - R.h * 0.31, R.y, -8, tall, { shade: 0.5 });
  }
}
export function people(c, e, h) {
  const { full, R, n, st, half, era } = h, t = e.t, line = has(h, 'lineup');
  if (has(h, 'engineer') && !has(h, 'mascot')) bench(c, e, h);
  if (line) lineup(c, e, h);
  else if (full) {
    if (has(h, 'mascot')) stand(c, e, team(e.still ? 'estand' : 'etype' + Math.floor(t * 1.4) % 2), R.x + R.h * 0.4, 0, 66, 74);
    if (has(h, 'scientist')) stand(c, e, team(turn(['sboard', 'sboard', 'slook', 'sdirect'], t / 3.1)), R.x - R.h * 0.56, 0, 42, 76, { flip: true });
    if (has(h, 'driver')) stand(c, e, team(turn(['darms', 'darms', 'dwave0', 'dstand'], t / 3.7)), R.x - R.h * 0.66, 0, 60, 76, { flip: true });
    if (has(h, 'commander')) podium(c, e, h, R.x + R.h * 0.84, 40, 84);
  } else {
    const y = R.y, x = u => R.x + R.h * u;
    if (has(h, 'commander')) podium(c, e, h, x(0.31), 20, 66);
    if (has(h, 'mascot')) stand(c, e, team(e.still ? 'estand' : 'etype' + Math.floor(t * 1.4) % 2), x(has(h, 'driver') ? -0.225 : has(h, 'scientist') ? 0.255 : 0.3), y, 10, 60, { shade: 0.5 });
    if (has(h, 'scientist')) stand(c, e, team(turn(['sboard', 'sboard', 'slook', 'sdirect'], t / 3.1)), x(has(h, 'commander') ? 0.385 : has(h, 'driver') ? 0.225 : 0.345), y, -2, 62, { shade: 0.5 });
    if (has(h, 'driver')) stand(c, e, team(turn(['darms', 'darms', 'dwave0', 'dstand'], t / 3.7)), x(has(h, 'commander') ? 0.225 : 0.3), y, -8, 62, { shade: 0.5 });
  }
  if (has(h, 'mascot')) mascot(c, e, h);
  garage(c, e, h, true);
}
// The flight commander on a small stand of their own.
function podium(c, e, h, x, z, tall) {
  const { era } = h, w = tall * 0.7, y = tall * 0.26; e.layer(c, 'podium', z, [x - w, 0, x + w, y + 4], g => { for (const [k, q] of [[1, 0.5], [0.74, 1]]) { g.fillStyle = fade(g, 0, -y * q, 0, 0, light(era.trim, 0.25), era.trim, deep(era.trim, 0.5)); g.fillRect(x - w * k * 0.8, -y * q, w * k * 1.6, y * 0.5); g.fillStyle = '#f2c445'; g.fillRect(x - w * k * 0.8, -y * q, w * k * 1.6, 3); } });
  stand(c, e, team(turn(['cproud', 'cproud', 'cdirect', 'cstand'], e.t / 3.9)), x, y, z - 4, tall);
}
// Before the launch: the five heroes in front, the people who built it all behind them.
function lineup(c, e, h) {
  const { full, R } = h, t = e.t, joy = !e.still && Math.floor(t / 7) % 3 === 2, pose = q => joy ? 'cheer' : q;
  if (full) {
    const x = u => R.x + R.h * u, back = [['x', -0.66], ['e', -0.53], ['s', 0.53], ['d', 0.65]]; for (const [k, u] of back) stand(c, e, team(k + pose('salute')), x(u), 0, 84, 78);
    [[1, -0.61], [3, -0.52], [4, -0.44], [0, 0.59], [2, 0.7]].forEach(([i, u], j) => stand(c, e, team('r' + i + pose(j % 2 ? 'arms' : 'stand')), x(u), 0, -14, 88)); podium(c, e, h, x(0.83), 36, 90);
  } else {
    // a low riser each side, so the back row shows over the front one
    const x = u => R.x + R.h * u, y = R.y + 30; for (const s of [-1, 1]) e.layer(c, 'riser' + s, 78, [x(s * 0.33) - 74, 0, x(s * 0.33) + 74, y + 4], g => { g.fillStyle = fade(g, 0, -y, 0, 0, light(h.era.steel, 0.3), h.era.steel, deep(h.era.steel, 0.5)); g.fillRect(x(s * 0.33) - 70, -y, 140, y); hazard(g, x(s * 0.33) - 70, -y, 140, 7, h.era.floorLine); });
    for (const [k, u] of [['x', -0.36], ['e', -0.27], ['s', 0.27], ['d', 0.35], ['c', 0.43]]) stand(c, e, team(k + pose('salute')), x(u), y, 74, 64, { shade: 0.3 });
    [[1, -0.225], [2, 0.29], [4, 0.35], [3, 0.41]].forEach(([i, u], j) => stand(c, e, team('r' + i + pose(j % 2 ? 'arms' : 'stand')), x(u), R.y * (Math.abs(u) > 0.38 ? 0 : 1), -2 - 4 * j, 62, { shade: 0.5 })); stand(c, e, team('r0' + pose('salute')), x(0.225), R.y, -16, 66, { shade: 0.5 });
  }
}
