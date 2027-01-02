// The hangar: the bay the robot stands in. Its part of the page is open, so the robot, the workbench and every landing
// play inside this room. The room is rebuilt four times as seasons are finished: a cave, the steel workshop, an assembly
// line, a glass control room and the launch silo. This file has the parts they share and the workshop itself; stages.js
// has what each of the others is made of, extras.js the people and things that join in between.
import { K, clamp, lerp, tau, noise, rgba, light, deep, fade, line, poly, disc, glow, frac, ease, byId, wake } from './engine.js';
import { mood, models, crew, stand, walker, blot, forklift, crate, machine, partPicture, panel, planks, girder, tower, catwalk, lampStrip, shaft, monitor, hazard, pipe, flatFont, plateFont, screenFont, once } from './props.js';
import { slab, lip, walls, drawLift, slabHeight } from './shell.js';
import { hangarFestive, dayOff } from './festive.js';
import { events } from './events.js';
import { outside } from './outside.js';
import { cave, assembly, control, silo, arms, heat, weld } from './stages.js';
import { trestle, floating, stock } from './workpiece.js';
import { trophies, garage, people } from './extras.js';
import { dark, sleeper, napping } from './rest.js';
import { dozer } from './dozer.js';
import { draft, draftLight } from './draft.js';
import { day } from './day.js';

const B = Math.PI / 2;
export const hangar = {
  slab: slabHeight,
  // On phones the bench and the crew's hut stand in a pit in front of the bay, so the hangar's floor starts above it and stays in view.
  rise(e) {
    if (e.full) return 0;
    const sec = e.f.section.getBoundingClientRect(), bench = document.querySelector('.bay .bench').getBoundingClientRect();
    return Math.max(0, e.fy - (bench.top - sec.top) + 12);
  },
  draw(c, e) {
    const st = e.state, era = st.era, stage = st.stage ?? 1, M = models(), full = e.full, open = e.open, top = e.top, Z = full ? 860 : 640, half = open * 1.62, L = e.keep('lamps', () => M.lamps({ ...era.lights, points: [{ at: [0, top, 200], col: era.lamp, power: 0.35, reach: 500 }] }));
    // where the robot stands, measured from the page (an opening brings its own)
    const R = e.robot || e.keep('robot', () => {
      // the drawing's own box (400 by 560, centred), not the parts in it: those change with every season
      const pic = byId('robot').firstElementChild, box = (pic || byId('robot')).getBoundingClientRect(), sec = e.f.section.getBoundingClientRect(), v = pic?.viewBox?.baseVal;
      const s = v?.width ? Math.min(box.width / v.width, box.height / v.height) : box.height / 560;
      return { x: box.left + box.width / 2 - sec.left - e.cx, y: Math.max(8, e.fy - (box.top + (box.height - 560 * s) / 2 - sec.top + 534 * s)), h: 480 * s, s };
    });
    const h = { era, st, L, R, Z, half, top, full, grow: e.grow ?? 1, n: st.grown ?? st.done }, set = [cave, null, assembly, control, silo][stage];
    if (!e.robot) outside(c, e, era, 'ground');
    c.save(); c.beginPath(); c.rect(-open, -top, 2 * open, top + e.rise + e.slab); c.clip();
    c.fillStyle = era.haze; c.fillRect(-open, -top, 2 * open, top + e.rise + e.slab);
    if (set) set.back(c, e, h); else backWall(c, e, era, Z, half, top, st);
    for (const s of [-1, 1]) e.side(c, 'side' + s, { x: s * half, z0: 0, z1: Z, y1: top, tw: 900, th: 512 }, (g, w, hh) => (set?.side || sideWall)(g, w, hh, era, s));
    e.level(c, 'ceiling', { y: top, z0: 0, z1: Z, half, tw: 900, th: 512 }, (g, w, hh) => (set?.ceiling || ceiling)(g, w, hh, era));
    if (stage === 4) silo.roof(c, e, h);
    e.level(c, 'floor', { y: 0, z0: 0, z1: Z, half, tw: 1400, th: 800 }, (g, w, hh) => (set?.floor || floor)(g, w, hh, era, R.x / half));
    if (stage === 1 || stage === 2) rear(c, e, era, Z, half, top, L, stage === 2);
    draft(c, e, h, stage);
    if (stage !== 2) dozer(c, e, h, stage);
    if (stage === 0) cave.mid(c, e, h);
    if (stage === 1) store(c, e, era, half, top, L, st);
    trophies(c, e, h);
    if (stage === 1) lane(c, e, era, half, L, st, R);
    if (stage === 2) { assembly.belt(c, e, h); dozer(c, e, h, stage); }
    if (stage === 3 && (full || h.n < 27)) control.carts(c, e, h);
    if (stage) garage(c, e, h);
    if (stage === 1 || stage === 2) crane(c, e, era, half, top, st, R);
    // light on the robot: two big lamps, their shafts, and a pale haze behind it so it stands clear of the room
    c.save(); c.globalCompositeOperation = 'lighter';
    glow(c, R.x, -(R.y + R.h * 0.55), R.h * 0.75, era.lamp, [0.42, 0.34, 0.34, 0.34, 0.1][stage]);
    if (stage && stage < 4) for (const s of [-1, 1]) { const x = R.x + s * R.h * 0.42, z = 120; shaft(c, e.X(x, z), e.Y(top, z), 54, -R.y + 20, R.h * 0.95, era.lamp, era.beam); }
    c.restore();
    if (stage === 0) cave.frame(c, e, h);
    const off = dayOff(); // New Year's Eve and the morning after: nobody works, party.js has them
    if (stage < 2 && !off) welders(c, e, h, stage);
    if (stage === 2) arms(c, e, h, '#f4a51c');
    if (stage === 3) control.scan(c, e, h);
    if (stage === 4) silo.gantry(c, e, h);
    if (stage) dais(c, e, era, R, L); else cave.stand(c, e, h);
    if (stage === 4) silo.steam(c, e, h);
    if (stage > 2) floating(c, e, h, stage);
    if (!off) { shift(c, e, h, stage); people(c, e, h); }
    if (stage < 2 && (full || h.n < 17)) trestle(c, e, h, stage, off);
    dark(c, e); draftLight(c, e, h, stage); if (mood.dark) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, R.x, -(R.y + R.h * 0.5), R.h * 0.62, era.lamp, 0.3); c.restore(); }
    if (!off) sleeper(c, e, h);
    hangarFestive(c, e, { ...h, stage }); events(c, e, 'hangar', h);
    if (stage) e.layer(c, 'front', 40, [-open * 1.1, top - 74, open * 1.1, top + 20], g => {
      girder(g, -open * 1.1, -top - 2, open * 1.1, full ? 34 : 24, era.steel);
      for (const s of [-1, 1]) lampStrip(g, R.x + s * R.h * 0.42, -top + (full ? 38 : 28), 58, era, 8);
      for (let x = -open; x < open; x += 86) pipe(g, [[x, -top - 10], [x, -top + (full ? 46 : 32)]], 1.6, '#2a2d33');
    });
    if (e.rise) e.layer(c, 'dock', 0, [-open, -e.rise, open, 3], g => {
      const hh = e.rise, w = 2 * open;
      for (let x = -open, i = 0; x < open; x += w / 5, i++) panel(g, era, x, 0, w / 5, hh, i * 3 + 40, -0.16);
      g.fillStyle = fade(g, 0, 0, 0, hh, 'rgba(0,0,0,.1)', 'rgba(0,0,0,.5)', 'rgba(0,0,0,.72)'); g.fillRect(-open, 0, w, hh);
      g.fillStyle = fade(g, 0, -3, 0, 5, light(era.steel, 0.5), deep(era.steel, 0.4)); g.fillRect(-open, -3, w, 8); hazard(g, -open, 3, w, 9, era.floorLine);
      const hut = !e.robot && document.querySelector('.crew-hut')?.getBoundingClientRect(); if (hut?.height) yard(g, era, stage, open, hut.bottom - e.fy - e.f.section.getBoundingClientRect().top - 17, hh + 1);
    });
    if (e.robot) { c.restore(); return; } // inside an opening there is no page around the room
    lip(c, e, era);
    drawLift(c, e, era);
    c.restore();
    walls(c, e, era);
    slab(c, e, era, 'B1 · TROPHY HALL');
  },
};

// Everybody else on the floor: the two mechanics of the cave, and the shift that grows from them.
function shift(c, e, h, stage) {
  const { era, R, half, full, n } = h, t = e.t;
  if (stage === 0) {
    // one up a ladder at the robot's shoulder, one with the plans (on January 6 the rosca's table is where they stand)
    const s = full ? 1 : 1, x = R.x + s * R.h * (full ? 0.3 : 0.2), z = 30, tall = full ? 74 : 60, foot = R.y + R.h * (full ? 0.36 : 0.34), w = tall * 0.34;
    e.layer(c, 'ladder', z + 2, [x - w * 2.4, 0, x + w * 2.4, foot + tall * 1.3], g => { const H = foot + tall * 1.15; for (const k of [-0.5, 0.5]) { line(g, [[x + w * k + w, 0], [x + w * k, -H]], '#4a3018', w * 0.24); line(g, [[x + w * k + w - 1, 0], [x + w * k - 1, -H]], '#a3753f', w * 0.13); } for (let y = 10; y < H; y += tall * 0.17) { const u = 1 - y / H; line(g, [[x - w * 0.5 + w * u, -y], [x + w * 0.5 + w * u, -y]], '#8a6238', w * 0.13); } });
    stand(c, e, crew(era, 0, e.still ? 'reach' : ['reach', 'look', 'reach', 'type0'][Math.floor(t / 2.6) % 4]), x + w * 0.4, foot, z, tall, { shade: 0 });
    if (full && !napping() && !day.up.has('gifts')) stand(c, e, crew(era, 1, ['board', 'look', 'board'][Math.floor(t / 3.3) % 3]), full ? R.x - R.h * 0.62 : R.x - R.h * 0.24, 0, full ? 30 : -6, tall * 1.04, { flip: true });
    return;
  }
  if (full && stage < 4 && n < 37) {
    const bx = lerp(R.x + R.h * 0.5, e.open * 0.3, 0.5);
    if (n < 17) walker(c, e, era, 1, { x0: bx - 40, x1: bx + 70, v: 30, wait: 5, off: 2 }, { z: 110, tall: 66, rest: 'board' });
    if (n < 22 && !day.up.has('gifts')) stand(c, e, crew(era, 0, Math.floor(t / 2.3) % 3 === 1 ? 'reach' : 'look'), R.x - R.h * 0.62, 0, 50, 68, { flip: true });
  }
  if (stage > 1) for (let i = 0; i < (full ? 3 : 1); i++) walker(c, e, era, i + 2, { x0: half * [-0.7, 0.1, -0.2][i], x1: half * [0.2, 0.8, -0.8][i], v: 30 + i * 4, off: i * 11, wait: 3 }, { z: (full ? 300 : 260) - i * 40, tall: 60 });
}

function backWall(c, e, era, Z, half, top, st) {
  const dw = Math.min(half * 1.05, top * 1.35), dh = top * 0.74, key = 'back' + st.done;
  e.layer(c, key, Z, [-half, 0, half, top], g => {
    const pw = 118, ph = top / 4;
    for (let x = -half, i = 0; x < half; x += pw, i++) for (let j = 0; j < 4; j++) panel(g, era, x, -top + j * ph, pw, ph, i * 7 + j * 13);
    // high factory windows with the morning behind them
    const gy = -top * 0.95, gh = top * 0.15; g.fillStyle = deep(era.steel, 0.45); g.fillRect(-half, gy - 6, 2 * half, gh + 12);
    for (let x = -half + 12, i = 0; x < half; x += 92, i++) { g.fillStyle = fade(g, 0, gy, 0, gy + gh, light(era.sky[2], 0.1), era.sky[3], light(era.sky[3], 0.4)); g.fillRect(x, gy, 80, gh); poly(g, [[x + 20, gy], [x + 44, gy], [x + 22, gy + gh], [x - 2, gy + gh]], 'rgba(255,255,255,.22)'); for (const q of [0.33, 0.66]) line(g, [[x + 80 * q, gy], [x + 80 * q, gy + gh]], deep(era.steel, 0.5), 3); line(g, [[x, gy + gh * 0.5], [x + 80, gy + gh * 0.5]], deep(era.steel, 0.5), 3); }
    // the main door: ribbed leaves in a hazard frame, with the count of parts painted across them
    const fr = 20;
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(-dw / 2 - fr - 8, -dh - fr - 6, dw + 2 * fr + 16, dh + fr + 6);
    hazard(g, -dw / 2 - fr, -dh - fr, dw + 2 * fr, fr, era.floorLine);
    for (const s of [-1, 1]) { g.save(); g.translate(s * (dw / 2 + fr / 2), 0); g.rotate(-B); hazard(g, 0, -fr / 2, dh, fr, era.floorLine); g.restore(); }
    for (let i = 0; i < 4; i++) {
      const x = -dw / 2 + i * dw / 4, w = dw / 4, col = i % 2 ? light(era.steel, 0.06) : era.steel;
      g.fillStyle = fade(g, x, 0, x + w, 0, light(col, 0.25), col, deep(col, 0.35)); g.fillRect(x, -dh, w, dh);
      for (let y = -dh; y < 0; y += 15) { g.fillStyle = 'rgba(0,0,0,.26)'; g.fillRect(x + 3, y, w - 6, 4); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(x + 3, y + 4, w - 6, 1.6); }
      line(g, [[x, -dh], [x, 0]], 'rgba(0,0,0,.7)', 3);
    }
    g.save(); g.globalAlpha = 0.9; g.textAlign = 'center'; g.fillStyle = '#f3ead2'; g.font = plateFont(dh * 0.5); g.transform(1, 0, -0.1, 1, 0, 0); g.fillText(String(st.done).padStart(2, '0'), -dw * 0.02, -dh * 0.36); g.font = flatFont(dh * 0.085); g.fillText('OF ' + st.parts + ' PARTS', 0, -dh * 0.23); g.restore();
    for (let i = 0; i < 90; i++) { g.fillStyle = rgba(era.steel, 0.5); g.fillRect(-dw / 2 + dw * noise(i * 1.9), -dh * (0.2 + 0.6 * noise(i * 2.7)), 2 + 8 * noise(i), 2 + 3 * noise(i + 3)); }
    // five long banners in the team's colours
    ['#d8392f', '#2f6fd0', '#f0b92e', '#2f9e62', '#e06aa0'].forEach((col, i) => { for (const s of [-1, 1]) { const x = s * (dw / 2 + 62 + i * 30), y = -top * 0.76, h = top * 0.42; g.fillStyle = fade(g, x, 0, x + 22, 0, light(col, 0.2), col, deep(col, 0.35)); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 22, y); g.lineTo(x + 22, y + h); g.lineTo(x + 11, y + h - 14); g.lineTo(x, y + h); g.fill(); } });
    g.fillStyle = fade(g, 0, -top, 0, 0, rgba(era.haze, 0.5), rgba(era.haze, 0.16), rgba(era.haze, 0.42)); g.fillRect(-half, -top, 2 * half, top);
  });
}
function sideWall(g, w, h, era, s) {
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) panel(g, era, i * w / 6, j * h / 4, w / 6, h / 4, i * 5 + j * 11 + s, -0.12);
  for (let i = 0; i < 5; i++) { const x = (i + 0.5) * w / 5; g.fillStyle = fade(g, x - 14, 0, x + 14, 0, light(era.steel, 0.25), era.steel, deep(era.steel, 0.5)); g.fillRect(x - 14, 0, 28, h); }
  for (let k = 0; k < 3; k++) pipe(g, [[0, h * (0.2 + k * 0.05)], [w, h * (0.2 + k * 0.05)]], 5, [era.trim, '#2f6fb0', era.floorLine][k]);
  hazard(g, 0, h - 26, w, 14, era.floorLine);
  g.fillStyle = fade(g, 0, 0, w, 0, 'rgba(0,0,0,.35)', rgba(era.haze, 0.35)); g.fillRect(0, 0, w, h);
}
function ceiling(g, w, h, era) {
  g.fillStyle = fade(g, 0, 0, 0, h, deep(era.wallDeep, 0.05), era.wallDeep, deep(era.wallDeep, 0.45)); g.fillRect(0, 0, w, h);
  for (let i = 0; i <= 12; i++) { const x = i * w / 12; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 5, 0, 12, h); g.fillStyle = rgba(light(era.steel, 0.1), 0.55); g.fillRect(x - 5, 0, 5, h); }
  for (let j = 0; j < 5; j++) { const y = (j + 0.5) * h / 5; g.fillStyle = rgba(era.steel, 0.8); g.fillRect(0, y - 8, w, 9); for (let i = 0; i < 6; i++) { const x = (i + 0.5) * w / 6; g.fillStyle = era.lampHot; g.fillRect(x - 34, y + 6, 68, 9); K.glow(g, x, y + 10, 80, era.lamp, 0.65); } }
}
// The bottom of the pit, seen from a little above: what the crew's hut stands on. back is where it meets the wall, behind
// the hut; the joints run to a point far behind it, so that it lies flat instead of being one more strip of wall.
function yard(g, era, stage, half, back, front) {
  const deepness = front - back, rows = stage === 0 ? 4 : 3, cols = stage === 0 ? 13 : 9, Y = v => back + deepness * Math.pow(v, 1.35), X = (u, v) => u * half * (1.02 + 0.36 * v), base = [ '#8a6d4d', '#7d7a69', '#5f7f9b', '#4a62ac', '#b9c6ce' ][stage];
  g.save(); g.beginPath(); g.rect(-half, back, 2 * half, deepness); g.clip(); g.fillStyle = deep(base, 0.62); g.fillRect(-half, back, 2 * half, deepness);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    // flagstones trodden into the ground at first, then plates and tiles laid in rows
    const at = (a, b) => { const k = stage ? 0 : 0.34, x = i + a + (stage ? 0 : (j % 2) * 0.5 - 0.25), n = (noise((i + a) * 3.7 + (j + b) * 11.3) - 0.5) * k, v = clamp((j + b + (b ? -0.05 : 0.05) + n * 0.4) / rows, 0, 1); return [X((x + n + (a ? -0.03 : 0.03)) / cols * 2 - 1, v), Y(v)]; }, q = [at(0, 0), at(1, 0), at(1, 1), at(0, 1)], tone = noise(i * 5.3 + j * 2.9), col = tone > 0.5 ? light(base, (tone - 0.5) * 0.3) : deep(base, (0.5 - tone) * 0.36);
    poly(g, q, fade(g, 0, q[0][1], 0, q[2][1], deep(col, 0.24), col)); line(g, [q[0], q[1]], rgba(light(base, 0.6), 0.55), 1); line(g, [q[3], q[2]], 'rgba(0,0,0,.45)', 1);
    if (stage === 1) for (const [a, b] of [[0.07, 0.2], [0.93, 0.2], [0.07, 0.85], [0.93, 0.85]]) { const [x, y] = [lerp(lerp(q[0][0], q[1][0], a), lerp(q[3][0], q[2][0], a), b), lerp(q[0][1], q[3][1], b)]; g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x - 1.5, y, 3.4, 1.6); g.fillStyle = light(base, 0.45); g.fillRect(x - 1.5, y - 1, 3, 1.4); }
  }
  if (stage > 1) { const a = Y(0.74), b = Y(0.86); g.fillStyle = rgba(era.floorLine, stage === 3 ? 0.75 : 0.85); g.fillRect(-half, a, 2 * half, (b - a) * 0.75); }
  // darker where it goes in under the wall, worn paler in front of the door, and lit from the lamps above
  g.fillStyle = fade(g, 0, back, 0, front, 'rgba(6,4,3,.62)', 'rgba(6,4,3,.1)', 'rgba(6,4,3,0)', 'rgba(6,4,3,.12)'); g.fillRect(-half, back, 2 * half, deepness);
  g.globalCompositeOperation = 'lighter'; for (const [x, r, k] of [[-0.55, 0.5, 0.2], [0.42, 0.62, 0.22]]) { g.save(); g.translate(half * x, lerp(back, front, 0.7)); g.scale(1, 0.16); K.glow(g, 0, 0, half * r, era.lamp, k); g.restore(); }
  g.restore();
  g.fillStyle = fade(g, 0, front - 4, 0, front, light(era.steel, 0.55), deep(era.steel, 0.35)); g.fillRect(-half, front - 4, 2 * half, 4); // the edge of the floor, where it ends over the hall
}
function floor(g, w, h, era, rx) {
  g.fillStyle = fade(g, 0, 0, 0, h, light(era.floor, 0.08), era.floor, deep(era.floor, 0.3)); g.fillRect(0, 0, w, h);
  const n = 16, m = 10;
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const k = noise(i * 7 + j * 3) * 0.2; g.fillStyle = k > 0.1 ? rgba('#ffffff', (k - 0.1) * 0.7) : rgba('#000000', (0.1 - k) * 1.4); g.fillRect(i * w / n, j * h / m, w / n, h / m); }
  for (let i = 0; i <= n; i++) line(g, [[i * w / n, 0], [i * w / n, h]], 'rgba(0,0,0,.28)', 2); for (let j = 0; j <= m; j++) line(g, [[0, j * h / m], [w, j * h / m]], 'rgba(0,0,0,.28)', 2);
  for (let i = 0; i < 26; i++) { const x = w * noise(i * 3.1), y = h * noise(i * 1.7), r = 20 + 70 * noise(i); g.save(); g.translate(x, y); g.scale(1, 0.6); K.glow(g, 0, 0, r, '#000000', 0.16); g.restore(); }
  // the forklift's lane, and the marked square round the turntable
  const ly = h * 0.44; hazard(g, 0, ly - 40, w, 8, era.floorLine); hazard(g, 0, ly + 34, w, 8, era.floorLine);
  g.fillStyle = rgba('#ffffff', 0.7); for (let x = 20; x < w; x += 90) g.fillRect(x, ly - 3, 44, 5);
  const X = w * (0.5 + rx / 2); g.strokeStyle = rgba(era.floorLine, 0.9); g.lineWidth = 7; g.beginPath(); g.ellipse(X, h * 0.93, w * 0.19, h * 0.3, 0, 0, tau); g.stroke();
  // light pooling under the lamps, and a sheen toward the door
  for (let i = 0; i < 4; i++) { g.save(); g.translate((i + 0.5) * w / 4, h * 0.3); g.scale(1, 0.5); K.glow(g, 0, 0, w * 0.13, era.lamp, 0.5); g.restore(); }
  g.save(); g.globalCompositeOperation = 'lighter'; g.translate(X, h * 0.9); g.scale(1, 0.7); K.glow(g, 0, 0, w * 0.24, era.lamp, 0.62); g.restore();
  g.fillStyle = fade(g, 0, 0, 0, h * 0.35, rgba(era.lamp, 0.24), rgba(era.lamp, 0)); g.fillRect(0, 0, w, h * 0.35);
}

// The far end: a catwalk with people on it, and from the assembly line on a control booth hung on the right.
function rear(c, e, era, Z, half, top, L, boothed) {
  const z = Z * 0.84, y = top * 0.5;
  e.layer(c, 'catwalk', z, [-half, y - 14, half, y + 44], g => catwalk(g, -half, half, -y, era, 32));
  const n = e.full ? 3 : 2;
  for (let i = 0; i < n; i++) walker(c, e, era, i, { x0: half * [-0.78, 0.1, -0.35][i], x1: half * [-0.12, 0.72, 0.3][i], v: 26 + i * 5, off: i * 17, wait: 4 }, { y, z: z + 6, tall: 58, rest: ['board', 'look', 'stand'][i] });
  e.layer(c, 'catrail', z - 4, [-half, y - 2, half, y + 34], g => { pipe(g, [[-half, -y - 30], [half, -y - 30]], 1.4, era.floorLine); for (let x = -half; x < half; x += 68) pipe(g, [[x, -y], [x, -y - 30]], 1.1, era.steel); });
  if (!boothed) return;
  const bz = Z * 0.66, bw = Math.min(210, half * 0.44), bh = top * 0.2, bx = e.full ? half * 0.6 : half * 0.56, by = top * 0.64;
  e.layer(c, 'booth', bz, [bx - bw / 2 - 14, by - 40, bx + bw / 2 + 14, by + bh + 20], g => {
    const x = bx - bw / 2, yy = -by - bh;
    g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.moveTo(x, -by); g.lineTo(x + bw, -by); g.lineTo(x + bw - 30, -by + 36); g.lineTo(x + 30, -by + 36); g.fill();
    g.fillStyle = fade(g, 0, yy, 0, -by, deep(era.wallDeep, 0.2), era.wallDeep); g.fillRect(x, yy, bw, bh);
    for (let i = 0; i < 4; i++) monitor(g, x + 14 + i * (bw - 20) / 4, yy + 12, (bw - 52) / 4, bh * 0.34, era.screen, i, i * 5);
    K.glow(g, bx, yy + bh * 0.6, bw * 0.6, era.lamp, 0.55);
  });
  const op = Math.floor(e.t / 0.9) % 2; // the operator taps away
  stand(c, e, crew(era, 5, 'type' + op), bx - bw * 0.16, by + 2, bz - 2, bh * 0.86, { shade: 0 });
  stand(c, e, crew(era, 6, 'board'), bx + bw * 0.24, by + 2, bz - 2, bh * 0.84, { shade: 0 });
  e.layer(c, 'boothfront', bz - 8, [bx - bw / 2 - 14, by - 40, bx + bw / 2 + 14, by + bh + 20], g => {
    const x = bx - bw / 2, yy = -by - bh;
    g.fillStyle = fade(g, x, yy, x + bw, -by, 'rgba(255,255,255,.3)', rgba(era.glass, 0.08), rgba(era.glass, 0.2)); g.fillRect(x, yy, bw, bh);
    for (let i = 0; i <= 3; i++) { g.fillStyle = fade(g, x + i * bw / 3 - 3, 0, x + i * bw / 3 + 3, 0, light(era.steel, 0.5), deep(era.steel, 0.5)); g.fillRect(x + i * bw / 3 - 3, yy, 6, bh); }
    g.fillStyle = fade(g, 0, yy - 14, 0, yy, light(era.trim, 0.3), deep(era.trim, 0.3)); g.fillRect(x - 10, yy - 14, bw + 20, 14);
    g.fillStyle = fade(g, 0, -by - bh * 0.24, 0, -by + 4, light(era.steel, 0.2), era.steel, deep(era.steel, 0.5)); g.fillRect(x - 6, -by - bh * 0.24, bw + 12, bh * 0.24 + 4); hazard(g, x - 6, -by, bw + 12, 7, era.floorLine);
    g.fillStyle = '#14161b'; g.font = flatFont(13); g.textAlign = 'center'; g.fillText('HANGAR CONTROL', bx, -by - bh * 0.24 + 15);
    lampStrip(g, bx, -by + 12, bw * 0.4, era, 4);
  });
}

// The parts store: racks holding the pieces still to come, crates and drums around them.
function store(c, e, era, half, top, L, st) {
  const z = e.full ? 520 : 400, rw = Math.min(190, half * 0.36), rh = top * 0.4;
  for (const s of e.full ? [-1, 1] : [-1]) {
    const x = s * half * (e.full ? 0.64 : 0.56);
    e.layer(c, 'rack' + s, z, [x - rw / 2 - 6, 0, x + rw / 2 + 6, rh + 8], g => {
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - rw / 2, -rh, rw, rh);
      for (let j = 0; j <= 3; j++) { const y = -j * rh / 3; g.fillStyle = fade(g, 0, y - 6, 0, y + 1, light('#e07a2a', 0.2), '#c2571a', '#6a2c0c'); g.fillRect(x - rw / 2, y - 6, rw, 6); }
      for (let i = 0; i <= 2; i++) { const px = x - rw / 2 + i * rw / 2; g.fillStyle = fade(g, px - 3, 0, px + 3, 0, '#7f9fc0', '#3a5c80', '#1e3248'); g.fillRect(px - 3, -rh - 4, 6, rh + 4); }
    });
    // castings for the robot, still bare, in the order they will be needed
    for (let i = 0; i < 6; i++) {
      const n = st.next + 1 + i + (s > 0 ? 6 : 0), p = n <= st.parts ? partPicture(n, true) : null, cx = x + (i % 2 ? 1 : -1) * rw / 4, cy = Math.floor(i / 2) * rh / 3 + 6;
      if (!p) continue;
      const k = Math.min(rw * 0.42 / p.w, rh * 0.25 / p.h);
      e.cut(c, p.pic, cx, cy, z - 2, p.h * k, { w: p.w * k });
    }
  }
  if (e.full) for (const [x, zz, k, r] of [[-0.3, 560, 0, 0.3], [-0.24, 500, 1, -0.2], [0.34, 540, 2, 0.1], [0.4, 470, 0, 0.5]]) machine(c, e, 'c' + x, crate(era, 40, 34, 34, k), x * half, 0, zz, { turn: r, L, w: 70, h: 50 });
  else for (const [x, k, r] of [[0.5, 0, 0.3], [0.62, 2, -0.2]]) machine(c, e, 'c' + x, crate(era, 40, 34, 34, k), x * half, 0, 420, { turn: r, L, w: 70, h: 50 });
}

// The lane: the forklift carries a crate across, drops it, and goes back for the next one.
function lane(c, e, era, half, L, st, R) {
  const z = e.full ? 400 : 330, { forks, body } = forklift(era), run = 13, stop = 3.4, loop = 2 * (run + stop), q = frac((e.t + 4) / loop) * loop, a = -half * 0.86, b = half * 0.86;
  const right = q < run + stop, u = right ? clamp(q / run, 0, 1) : clamp((q - run - stop) / run, 0, 1), x = right ? lerp(a, b, ease(u)) : lerp(b, a, ease(u)), full = right ? q < run + stop * 0.5 : false;
  const lift = right ? 10 - 9 * ease(clamp((q - run) / (stop * 0.45), 0, 1)) : 4, turn = right ? 0 : Math.PI, dir = right ? 1 : -1;
  const y = 0;
  if (e.full) {
    blot(c, e, x, 0, z, 60, 0.5);
    models().paint([...models().faces(c, e.P, body, { at: [x, y, z], turn: [0, turn, 0] }, L, { seam: 0.8 }), ...models().faces(c, e.P, forks, { at: [x, y + lift, z], turn: [0, turn, 0] }, L, { seam: 0.8 })]);
    if (full) models().draw(c, e.P, crate(era, 36, 32, 34, st.next % 3), { at: [x + dir * 60, y + lift + 3, z] }, L, { seam: 0.8 });
  } else {
    machine(c, e, 'fork', once('forkjoin' + era.name, () => models().join(body, models().move(forks, { at: [0, 6, 0] }))), x, 0, z, { turn, L, w: 190, h: 100 });
    if (full) machine(c, e, 'load', crate(era, 36, 32, 34, 0), x + dir * 60, lift + 3, z, { L, w: 60, h: 46, shadow: 0 });
  }
  stand(c, e, crew(era, 2, 'sit'), x - dir * 6, y + 13, z - 19, 50, { flip: !right, shade: 0, post: true }); // the driver, seen through the near posts
  if (!full && q > run) machine(c, e, 'dropped', crate(era, 36, 32, 34, st.next % 3), b + 60, 0, z, { L, w: 60, h: 46 });
  // a pair talking by the lane, and someone pushing on to the store
  stand(c, e, crew(era, 3, 'board'), half * 0.2, 0, z + 90, 58);
  stand(c, e, crew(era, 4, Math.floor(e.t / 1.7) % 4 === 1 ? 'look' : 'stand'), half * 0.2 + 34, 0, z + 90, 60, { flip: true });
  if (e.full) walker(c, e, era, 7, { x0: -half * 0.5, x1: -half * 0.05, v: 32, off: 9, wait: 3 }, { z: z + 40, tall: 58 });
}

// The overhead crane: it brings plate and beams for the next part across the bay, waits, and takes them back.
function crane(c, e, era, half, top, st, R) {
  const z = e.full ? 260 : 220, y = top * 0.9, hh = 26;
  const loop = 46, q = frac((e.t + 12) / loop) * loop, u = q < 16 ? ease(q / 16) : q < 23 ? 1 : q < 39 ? 1 - ease((q - 23) / 16) : 0;
  const x = lerp(half * 0.72, e.full ? half * 0.24 : half * 0.34, u), drop = (e.full ? top * 0.3 : top * 0.24) + (e.full ? 40 : 14) * ease(clamp((q - 14) / 5, 0, 1)) * (1 - ease(clamp((q - 21) / 5, 0, 1)));
  const sway = e.still ? 0 : 0.035 * Math.sin(e.t * 1.25) * (q < 18 || q > 23 ? 1 : 0.45);
  e.layer(c, 'bridge', z, [-half, y - hh - 6, half, y + hh], g => { girder(g, -half, -y, half, hh, era.floorLine, 40); g.fillStyle = deep(era.steel, 0.3); g.fillRect(-half, -y - 7, 2 * half, 7); });
  const s = e.s(z), X = e.X(x, z), Y = e.Y(y - hh, z);
  // trolley
  c.fillStyle = fade(c, 0, Y - 12 * s, 0, Y + 16 * s, light(era.trim, 0.3), era.trim, deep(era.trim, 0.5)); c.fillRect(X - 26 * s, Y - 12 * s, 52 * s, 26 * s); hazard(c, X - 26 * s, Y + 8 * s, 52 * s, 6 * s, era.floorLine);
  c.save(); c.translate(X, Y + 12 * s); c.rotate(sway); c.scale(s, s);
  for (const k of [-9, 9]) line(c, [[k, 0], [k * 0.5, drop]], '#15181c', 1.8);
  c.fillStyle = fade(c, -11, 0, 11, 0, light(era.floorLine, 0.3), era.floorLine, deep(era.floorLine, 0.5)); c.fillRect(-11, drop, 22, 15);
  if (st.next < st.parts) stock(c, drop + 14, e.full ? 1.25 : 0.95, st);
  c.restore();
}

// Scaffold towers either side of the robot, and the welders at work beside it with a steady, soft shower of sparks. In the
// cave there is one welder, from the second season on, up on a trestle.
function welders(c, e, h, stage) {
  const { era, R, full, n } = h, z = 90, w = full ? 62 : 40, gap = R.h * 0.36, low = R.y + R.h * 0.4, tall = full ? 62 : 52;
  if (stage) for (const s of [-1, 1]) {
    const x = R.x + s * (gap + w / 2), hh = full ? R.y + R.h * 0.86 : low + 8;
    e.layer(c, 'scaf' + s, z, [x - w / 2 - 34, 0, x + w / 2 + 34, hh + 40], g => {
      tower(g, x - w / 2, -hh, w, 0, era.steel, w * 0.9);
      for (const k of full ? [0.4, 0.86] : [0.4]) { const y = -(R.y + R.h * k) * (k > 0.8 ? 0.93 : 1), px = s > 0 ? x - w / 2 - 28 : x - w / 2; catwalk(g, px, px + w + 28, y, era, 22); }
      if (full) lampStrip(g, x, -hh - 4, w * 0.7, era, 5);
    });
  } else if (n >= 2) {
    const x = R.x - gap + (full ? -14 : 4); e.layer(c, 'trestle', z, [x - 60, 0, x + 60, low + 16], g => { for (const s of [-1, 1]) { line(g, [[x + s * 42, 0], [x + s * 26, -low]], '#3a2512', 11); line(g, [[x + s * 42 - 1, 0], [x + s * 26 - 1, -low]], '#8a6238', 7); } for (const y of [0.3, 0.64]) line(g, [[x - 38, -low * y], [x + 38, -low * y]], '#6d4a28', 6); planks(g, x - 46, -low, 92, 10, 1, '#94693c', 3, true); });
  } else return;
  const jobs = !stage ? [[-1, 0.4, 0]] : full ? [[-1, 0.4, 0], [1, 0.4, 1], [1, 0.86, 2]] : [[-1, 0.4, 0]];
  for (const [s, k, i] of jobs) {
    const y = (R.y + R.h * k) * (k > 0.8 ? 0.93 : 1), x = R.x + s * (gap - 2), hot = heat(e.t, i);
    stand(c, e, crew(era, 8 + i, hot > 0.05 || e.still ? 'weld' : 'stand', 'welder'), x + s * 6, y + 1, z - 6, tall, { shade: 0, flip: s < 0 });
    if (!e.still) weld(c, e.X(x - s * 22, z - 8), e.Y(y + 20, z - 8), hot, e.t, s);
  }
}

// The turntable under the robot's feet.
function dais(c, e, era, R, L) {
  const M = models(), r = R.h * 0.37, mesh = e.keep('dais', () => {
    const st = M.mats.metal(light(era.steel, 0.1)), dk = M.mats.plastic('#1d2126'), lampM = M.mats.glow(era.lamp), hz = M.mats.paint(era.floorLine), y = R.y;
    return M.join(M.lathe([[r * 1.12, 0], [r * 1.12, y * 0.4], [r * 1.05, y * 0.46]], 44, dk), M.lathe([[r * 1.05, y * 0.46], [r * 1.05, y * 0.62]], 44, lampM), M.lathe([[r * 1.05, y * 0.62], [r * 1.02, y * 0.9], [r * 0.98, y], [r * 0.84, y]], 44, st), M.lathe([[r * 0.84, y], [r * 0.76, y]], 44, hz), M.lathe([[r * 0.76, y], [0, y]], 44, st));
  });
  blot(c, e, R.x, 0, 0, r * 1.25, 0.55, 0.3);
  machine(c, e, 'dais', mesh, R.x, 0, 0, { L, w: r * 2.4, h: R.y + r * 0.7, shadow: 0 });
  c.save(); c.globalCompositeOperation = 'lighter'; c.translate(R.x, -R.y); c.scale(1, clamp(Math.abs(e.cam.y - R.y) / e.D, 0.05, 0.4)); glow(c, 0, 0, r * 1.2, era.lamp, 0.5); c.restore();
  blot(c, e, R.x, R.y, 0, R.h * 0.24, 0.6, 0.3);
}
