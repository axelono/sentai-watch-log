// What stands on the roof at each stage of the base (Axel, 2026-12-22: the other floors "must match the hangar in level of
// technology"): a lookout with a lantern and a wire aerial, a workshop's loudspeakers, the radar, panels that listen
// without turning, and rings that hold themselves up. mast() is on the left where the big dish is, craft() on the pad.
import { K, tau, lerp, noise, rgba, light, deep, fade, line, poly, disc, glow, frac } from './engine.js';
import { models, once, crew, stand, planks, tower, blot, hazard, pipe } from './props.js';

const B = Math.PI / 2;
// ---------- 0: a lookout knocked together from poles, and an aerial of wire ----------
function lookout(c, e, era, x, z, r) {
  const h = r * 0.86, w = r * 0.5, wire = x + (e.full ? r * 1.5 : r * 0.98);
  e.layer(c, 'aerial', z + 30, [x - w, 0, wire + 20, r * 1.42], g => {
    g.fillStyle = fade(g, wire - 3, 0, wire + 3, 0, '#8a6238', '#3a2512'); g.fillRect(wire - 2.6, -r * 1.16, 5.2, r * 1.16); line(g, [[wire - r * 0.16, -r * 1.06], [wire + r * 0.16, -r * 1.06]], '#5a3c1f', 4);
    for (let i = 0; i < 4; i++) { const y0 = -r * (1.2 - i * 0.045), y1 = -r * (1.1 - i * 0.04), p = []; for (let q = 0; q <= 14; q++) { const u = q / 14; p.push([lerp(x + r * 0.1, wire, u), lerp(y0, y1, u) + r * 0.1 * 4 * u * (1 - u)]); } line(g, p, 'rgba(236,214,170,.8)', 1.1); for (const [px, py] of [p[1], p[13]]) disc(g, px, py, 2.2, '#fff3d6'); }
  });
  e.layer(c, 'lookout', z, [x - w * 0.95, -4, x + w * 0.95, r * 1.45], g => {
    const pole = (a, b, t) => { line(g, [a, b], '#2c1b0d', t + 2.4); line(g, [a, b], '#8a6238', t); line(g, [[a[0] - t * 0.2, a[1]], [b[0] - t * 0.2, b[1]]], 'rgba(255,226,170,.35)', t * 0.24); }, t = Math.max(3, r * 0.05);
    for (const [a, b] of [[-0.62, 0.62], [0.62, -0.62], [-0.52, 0.52], [0.52, -0.52]]) pole([x + w * a, a * a > 0.3 ? 0 : -h * 0.5], [x + w * b * 0.8, a * a > 0.3 ? -h * 0.5 : -h * 0.98], t * 0.66);
    for (const s of [-1, 1]) pole([x + s * w * 0.66, 0], [x + s * w * 0.46, -h * 1.4], t);
    for (let i = 1; i < 9; i++) pole([x + w * 0.02, -h * i / 9], [x + w * 0.2, -h * i / 9], t * 0.4); for (const q of [0.02, 0.2]) pole([x + w * q, 0], [x + w * q, -h], t * 0.5);
    planks(g, x - w * 0.72, -h - 3, w * 1.44, r * 0.07, 1, '#8a6238', 5, true); for (const y of [0.16, 0.3]) pole([x - w * 0.6, -h - r * y], [x + w * 0.6, -h - r * y], t * 0.5);
    // a roof of odd boards
    for (let i = 0; i < 7; i++) { const u = i / 7, v = (i + 1) / 7, a = [x - w * 0.86 + w * 1.72 * u, -h * 1.38 - r * 0.02 * noise(i)], b = [x - w * 0.86 + w * 1.72 * v - 1.4, -h * 1.38]; poly(g, [a, b, [x + (v - 0.5) * w * 0.5, -h * 1.64], [x + (u - 0.5) * w * 0.5, -h * 1.64]], fade(g, 0, -h * 1.64, 0, -h * 1.38, ['#9a7040', '#7d5630', '#a87b46'][i % 3], '#4e3218'), '#22150a', 1); }
  });
  stand(c, e, crew(era, 4, ['look', 'stand', 'look', 'wave0', 'wave1'][Math.floor(e.t / 2.7) % 5]), x - w * 0.1, h, z - 6, r * 0.34, { shade: 0 });
  const [lx, ly] = e.at(x + w * 0.42, h * 1.24, z - 8), s = e.s(z), a = e.still ? 0.9 : 0.86 + 0.08 * Math.sin(e.t * 2.1) + 0.06 * Math.sin(e.t * 5.3); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, lx, ly, r * 0.62 * s, '#ffb04a', 0.75 * a); c.restore();
  c.fillStyle = '#2a1a0c'; c.fillRect(lx - r * 0.045 * s, ly - r * 0.08 * s, r * 0.09 * s, r * 0.16 * s); c.fillStyle = '#ffe2a0'; c.fillRect(lx - r * 0.032 * s, ly - r * 0.055 * s, r * 0.064 * s, r * 0.1 * s);
}
// ---------- 5: a steel mast with loudspeakers ----------
function speakers(c, e, era, x, z, r, L) {
  const M = models();
  e.layer(c, 'speakmast' + x.toFixed(0), z, [x - r * 0.5, 0, x + r * 0.5, r * 1.3], g => { tower(g, x - r * 0.11, -r * 0.98, r * 0.22, 0, era.steel, r * 0.2); for (const s of [-1, 1]) line(g, [[x, -r * 0.8], [x + s * r * 0.42, 0]], 'rgba(20,20,18,.8)', 1.4); line(g, [[x, -r * 0.9], [x, -r * 1.28]], '#8f8c7c', 3); for (const [y, w] of [[1.12, 0.3], [1.2, 0.22]]) line(g, [[x - r * w, -r * y], [x + r * w, -r * y]], '#b4b09c', 2); });
  const horn = once('horn' + era.name, () => { const red = M.mats.paint(era.trim, { two: true }), st = M.mats.metal(era.steel), cream = M.mats.paint('#e9dcb8', { two: true }); return M.join(M.lathe([[5, -26], [7, -14], [12, 0], [22, 13], [34, 20]], 26, cream), M.over(M.lathe([[33.4, 18.6], [35.6, 20], [33.4, 21.4]], 26, red), 2), M.lathe([[0, -34], [11, -34], [11, -25], [5, -24]], 16, st), M.over(M.lathe([[9, 2], [0, 12]], 14, red), 3)); });
  const a = 0.5 * Math.sin(e.t * 0.2); for (const [yaw, y] of [[0.75, 0.86], [-0.75, 0.86], [0.15 + a, 1.06]]) M.draw(c, e.P, horn, { at: [x + Math.sin(yaw) * r * 0.2, r * y, z - Math.cos(yaw) * r * 0.16], turn: [-B + 0.12, -yaw, 0], scale: r / 150 }, L, { seam: 0.6 });
}
// ---------- 25: flat panels that see all round ----------
function panels(c, e, era, x, z, r, L) {
  const M = models(), body = once('phased' + era.name, () => {
    const { block, move, join, mats, texture, lathe } = M, wh = mats.paint('#e9eefb'), dk = mats.paint('#33457a'), face = { m: mats.paint('#ffffff', { spec: 0.1, emit: 0.35 }), tex: texture(256, 256, (g, w, h) => { g.fillStyle = '#14224c'; g.fillRect(0, 0, w, h); for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) { const X = 14 + i * 21 + (j % 2) * 9, Y = 14 + j * 20.6; g.beginPath(); for (let q = 0; q < 6; q++) g.lineTo(X + 9 * Math.cos(q * tau / 6), Y + 9 * Math.sin(q * tau / 6)); g.closePath(); g.fillStyle = noise(i * 7 + j * 3) > 0.7 ? '#74f1ff' : '#2c5fb8'; g.fill(); } }) };
    return join(lathe([[0, 0], [46, 0], [40, 14], [30, 22], [0, 22]], 8, dk), ...[0, 1, 2, 3].map(i => move(move(block(74, 86, 8, wh, { bevel: 3, sides: { front: face } }), { at: [0, 0, -40], turn: [0.2, 0, 0] }), { at: [0, 22, 0], turn: [0, i * B + 0.4, 0] })), move(block(56, 6, 56, dk, { bevel: 2 }), { at: [0, 102, 0], turn: [0, 0.4, 0] }), move(M.ball(7, mats.glow('#74f1ff'), 12, 8), { at: [0, 114, 0] }));
  });
  M.draw(c, e.P, body, { at: [x, 0, z], turn: [0, 0, 0], scale: r / 118 }, L, { seam: 0.7 });
  const [X, Y] = e.at(x, r * 1.0, z), s = e.s(z); c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const u = e.still ? (i + 0.5) / 3 : frac(e.t * 0.14 + i / 3); c.strokeStyle = rgba('#74f1ff', 0.55 * (1 - u) * Math.min(1, u * 5)); c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y, r * s * (0.15 + 0.9 * u), r * s * (0.15 + 0.9 * u) * 0.26, 0, 0, tau); c.stroke(); } glow(c, X, Y, r * 0.4 * s, '#74f1ff', 0.6); c.restore();
}
// ---------- 35: a white dome inside rings of light ----------
function dome(c, e, era, x, z, r, L) {
  const M = models(), ball = once('radome' + era.name, () => { const { mats, move, join, lathe, over } = M, wh = mats.paint('#f7fafb'), red = mats.paint(era.trim), st = mats.metal('#b6c2ca'), seams = [0.3, 0.62, 0.9].map(q => over(lathe([[44 * Math.sin(q * 1.9 + 0.1) + 0.6, -44 * Math.cos(q * 1.9 + 0.1) - 0.5], [44 * Math.sin(q * 1.9 + 0.1) + 0.9, -44 * Math.cos(q * 1.9 + 0.1) + 0.6]], 30, st), 2)); return join(lathe([[0, 0], [38, 0], [34, 10], [26, 18], [0, 18]], 28, st), lathe([[35, 8], [35.6, 10], [34, 12]], 28, red), move(join(M.ball(44, wh, 30, 20), ...seams), { at: [0, 58, 0] })); });
  M.draw(c, e.P, ball, { at: [x, 0, z], scale: r / 112 }, L, { seam: 0.6 });
  const s = e.s(z), k = r / 112 * s, t = e.still ? 1 : e.t; c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) { const [X, Y] = e.at(x, r * (0.34 + 0.2 * i) + 2 * Math.sin(t * 0.8 + i), z), R = k * [64, 72, 60][i]; for (const [w, a] of [[7, 0.25], [2, 0.95]]) { c.strokeStyle = rgba('#8ffbe4', a); c.lineWidth = w * Math.min(1, k + 0.3); c.beginPath(); c.ellipse(X, Y, R, R * 0.2, 0, -0.1, Math.PI + 0.1); c.stroke(); } const a = (t * 0.5 + i * 2.1) % Math.PI, p = [X + Math.cos(a) * R, Y + Math.sin(a) * R * 0.2]; glow(c, ...p, 13 * k + 4, '#d8fff6', 0.9); } c.restore();
}
export function mast(c, e, era, stage, x, z, r, L, dish, off) {
  if (stage === 2) return dish(c, e, era, x, z, r, L, off);
  [lookout, speakers, null, panels, dome][stage](c, e, era, x, z, r, L);
}

// ---------- what flies ----------
// A glider of canvas and poles; a workshop's propeller plane; the scout; the same on lift fans; a shuttle on light.
function canvasPlane(era, engine) {
  const M = models(); return once('plane' + era.name, () => {
    const { block, move, join, plate, lathe, mats, loft, tube, over } = M, skin = engine ? mats.paint('#c9bf9f', { two: true }) : mats.cloth('#e2cf9f', { two: true }), red = mats.cloth(era.trim, { two: true }), wood = engine ? mats.metal('#7d7a6c') : mats.paint('#8a6238'), dk = mats.metal('#3a3a36');
    const hull = engine ? move(loft([{ y: -84, rx: 3, rz: 5 }, { y: -40, rx: 10, rz: 11, e: 2.4 }, { y: 20, rx: 14, rz: 14, e: 2.4 }, { y: 52, rx: 13, rz: 13 }]).mesh(16, 10, skin), { turn: [0, 0, -B], at: [0, 30, 0] }) : join(...[[-6, 9], [6, 9], [0, -8]].map(([z, y]) => tube([[-84, 32, 0], [-30, 30 + y * 0.8, z], [30, 30 + y, z], [50, 29, 0]], () => 1.9, 7, wood)), move(plate([[-26, -7], [34, -7], [34, 7], [-26, 7]], 1, skin), { at: [0, 26, 0], turn: [-B, 0, 0] }));
    const wing = y => join(move(plate([[-16, -92], [14, -96], [18, 0], [14, 96], [-16, 92]], 2.4, skin, { bevel: 0.6 }), { turn: [-B, 0, 0], at: [6, y, 0] }), ...[-84, -56, -28, 28, 56, 84].map(z => over(move(block(32, 1.4, 1.8, wood), { at: [6, y + 1.8, z] }), 2)), ...[-74, 74].map(z => over(move(block(28, 1.6, 15, red), { at: [6, y + 1.9, z] }), 3)));
    const tail = join(move(plate([[-94, -30], [-74, -32], [-70, 0], [-74, 32], [-94, 30]], 2, skin), { turn: [-B, 0, 0], at: [0, 34, 0] }), move(plate([[-96, 0], [-70, 0], [-78, 34], [-96, 30]], 2, red), { at: [0, 34, 0] }));
    const struts = [-60, -20, 20, 60].flatMap(z => [-6, 16].map(x => tube([[x, 27, z], [x, 58, z]], () => 1.3, 6, wood)));
    const nose = engine ? join(move(lathe([[0, 0], [15, 0], [16, 5], [13, 12], [0, 13]], 16, dk), { turn: [0, 0, -B], at: [51, 30, 0] }), ...Array.from({ length: 7 }, (_, i) => { const a = i / 7 * tau; return move(block(7, 8, 5, dk), { at: [55, 30 + Math.cos(a) * 15 - 4, Math.sin(a) * 15] }); })) : move(M.ball(3.4, wood, 10, 7), { at: [51, 29, 0] });
    const prop = join(move(block(2.4, 74, 6, wood, { bevel: 1 }), { at: [66, -7, 0], turn: [0, 0, 0] }), move(M.ball(4, mats.paint(era.trim), 10, 7), { at: [67, 30, 0] }));
    return { body: join(hull, wing(26), wing(58), ...struts, tail, nose, ...[-14, 14].map(z => M.move(M.wheel ? M.wheel : lathe([[0, -2], [9, -2], [9, 2], [0, 2]], 16, dk), { at: [14, 9, z], turn: [B, 0, 0] })), ...[-14, 14].map(z => tube([[14, 9, z], [8, 26, z * 0.4]], () => 1.6, 6, wood))), prop: engine ? prop : null };
  });
}
export function craft(c, e, era, stage, x, z, k, L, pad, scout) {
  if (stage === 2) return pad(c, e, era, x, z, k, L);
  const M = models(), y = [15, 12, 0, 12, 8][stage] * k, r = 118 * k, hang = e.still ? 0 : Math.sin(e.t * 1.1) * 2.4 * k;
  if (stage === 0) { // a wooden ramp pointing at the sky
    e.layer(c, 'ramp', z, [x - r * 1.1, 0, x + r * 1.15, r * 0.5], g => { for (let i = 0; i < 6; i++) { const u = i / 5, X = x - r + 2 * r * u, h = r * (0.06 + 0.3 * u * u); line(g, [[X, 0], [X, -h]], '#2c1b0d', 6 * k + 2); line(g, [[X, 0], [X, -h]], '#8a6238', 6 * k); if (i) line(g, [[X, 0], [X - 2 * r / 5, -r * (0.06 + 0.3 * ((i - 1) / 5) ** 2)]], '#5a3c1f', 3 * k + 1); } const top = [], low = []; for (let i = 0; i <= 20; i++) { const u = i / 20, X = x - r * 1.05 + 2.1 * r * u, h = r * (0.06 + 0.3 * u * u); top.push([X, -h - 5 * k]); low.unshift([X, -h + 3 * k]); } poly(g, [...top, ...low], '#a87b46', '#22150a', 1.2); for (let i = 0; i < 20; i++) line(g, [top[i], [top[i][0], top[i][1] + 8 * k]], 'rgba(40,20,8,.6)', 1.2); });
    M.draw(c, e.P, canvasPlane(era, false).body, { at: [x - 6 * k, r * 0.1, z], turn: [0, -0.42, 0.14], scale: 1.02 * k }, L, { seam: 0.6 }); return;
  }
  const lit = stage > 2, base = once('pad' + stage + era.name + k, () => { const st = M.mats.metal(era.steel), dk = M.mats.plastic(lit ? '#1c2442' : '#3b3a33'), hz = lit ? M.mats.glow(era.screen) : M.mats.paint(era.floorLine); return M.join(M.lathe([[r, 0], [r * 1.03, y * 0.6], [r, y], [r * 0.9, y]], 36, st), M.lathe([[r * 0.9, y], [r * (lit ? 0.87 : 0.82), y]], 36, hz), M.lathe([[r * (lit ? 0.87 : 0.82), y], [0, y]], 36, dk)); });
  M.draw(c, e.P, base, { at: [x, 0, z] }, L, { seam: 0.7 }); blot(c, e, x, y, z, 74 * k, lit ? 0.3 : 0.5);
  if (stage === 1) { const p = canvasPlane(era, true); M.draw(c, e.P, M.join(p.body, M.move(p.prop, { at: [0, 0, 0] })), { at: [x, y, z], turn: [0, -0.42, 0], scale: k }, L, { seam: 0.6 }); return; }
  const up = (stage === 3 ? 20 : 30) * k + hang, [X, Y] = e.at(x, y + 2, z), s = e.s(z);
  c.save(); c.globalCompositeOperation = 'lighter'; c.translate(X, Y); c.scale(1, 0.24); for (const [q, a] of [[1, 0.5], [0.55, 0.6]]) glow(c, 0, 0, 96 * k * s * q, era.screen, a); c.restore();
  if (stage === 3) { const jet = once('fanjet' + era.name, () => { const fan = z => M.move(M.join(M.lathe([[15, -5], [17, 0], [15, 5], [12, 5], [12, -5]], 20, M.mats.paint('#e9eefb')), M.lathe([[0, -1], [12, -1]], 16, M.mats.glow(era.screen))), { at: [-14, 27, z] }); return M.join(scout(era), fan(-52), fan(52)); }); M.draw(c, e.P, jet, { at: [x, y + up, z], turn: [0, Math.PI - 0.42, 0], scale: 1.04 * k }, L, { seam: 0.7 }); return; }
  const ship = once('shuttle' + era.name, () => { const { loft, move, plate, join, mats, lathe, over, mirror } = M, wh = mats.paint('#f7fafb'), red = mats.paint(era.trim), dk = mats.paint('#2b343c'), gl = mats.glow(era.screen); const hull = move(loft([{ y: -76, rx: 16, rz: 24, e: 2.8 }, { y: -30, rx: 19, rz: 27, e: 2.8 }, { y: 30, rx: 16, rz: 20, e: 2.5 }, { y: 72, rx: 8, rz: 9 }, { y: 94, rx: 1, rz: 1 }]).mesh(20, 16, wh), { turn: [0, 0, -B], at: [0, 30, 0] }), wing = move(plate([[-74, 0], [20, 0], [-46, 66], [-78, 66]], 5, wh, { bevel: 1.4 }), { turn: [-B, 0, 0], at: [0, 22, -14] }), tip = over(move(plate([[-46, 60], [-40, 54], [-78, 54], [-78, 66], [-46, 66]], 5.6, red, { bevel: 1 }), { turn: [-B, 0, 0], at: [0, 22, -14] }), 3); return join(hull, wing, tip, move(mirror(move(join(wing, tip), { turn: [0, Math.PI, 0] })), {}), ...[-20, 20].map(z => move(plate([[-80, 0], [-44, 0], [-72, 36], [-86, 36]], 4, red, { bevel: 1 }), { at: [0, 44, z] })), over(move(M.ball(1, dk, 16, 10), { at: [44, 41, 0], scale: [24, 7, 12] }), 4), ...[-11, 11].map(z => move(lathe([[9, 0], [10, 6], [0, 7]], 14, gl), { at: [-76, 30, z], turn: [0, 0, B] }))); });
  M.draw(c, e.P, ship, { at: [x, y + up, z], turn: [0, -0.42, 0], scale: k }, L, { seam: 0.6 });
}
// The parapet: rope between posts, a rail, a glass balustrade, a line of light.
export function parapet(g, e, era, stage) {
  const full = e.full, y = full ? -26 : -17, x0 = -e.open - 30, x1 = e.open + 30, step = full ? 46 : 30;
  if (stage === 0) { for (let q = x0, i = 0; q <= x1; q += step * 1.3, i++) { line(g, [[q, 2], [q + 2 * (noise(i) - 0.5) * 4, y * 1.1]], '#2c1b0d', full ? 7 : 5); line(g, [[q, 2], [q + 2 * (noise(i) - 0.5) * 4, y * 1.1]], '#8a6238', full ? 4.6 : 3); for (const f of [0.92, 0.45]) { const p = []; for (let k = 0; k <= 8; k++) { const u = k / 8; p.push([q + u * step * 1.3, y * f + 4 * u * (1 - u) * (full ? 5 : 3.4)]); } line(g, p, '#4a3216', full ? 3 : 2.2); line(g, p, '#d9bf86', full ? 1.6 : 1.1); } } return; }
  if (stage < 3) { for (let q = x0; q <= x1; q += step) pipe(g, [[q, 0], [q, y]], 1.2, era.steel); for (const f of [1, 0.52]) pipe(g, [[x0, y * f], [x1, y * f]], 1.2, light(era.steel, 0.2)); return; }
  g.fillStyle = fade(g, 0, y, 0, 0, rgba(era.glass, 0.34), rgba(era.glass, 0.1)); g.fillRect(x0, y, x1 - x0, -y); for (let q = x0; q <= x1; q += step * 2) { g.fillStyle = rgba('#ffffff', 0.5); g.fillRect(q, y, 1.6, -y); } g.fillStyle = stage === 4 ? '#ffffff' : light(era.steel, 0.4); g.fillRect(x0, y - 2, x1 - x0, 3.4); K.glow; g.fillStyle = rgba(era.screen, 0.9); g.fillRect(x0, y + 2.4, x1 - x0, 1.4);
}
