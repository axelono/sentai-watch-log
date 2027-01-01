// The wall of the crew room (docs/DESIGN.md, "Crew room"): what it is made of, the shelves cut into it, and the light of the
// lamps on it. Painted once into bitmaps by js/room.js, a stretch at a time, so everything here is placed by its distance from
// x = 0 and comes out the same whichever stretch it is painted in. The floor is y = 0, up is negative (js/room-art.js).
import { tau, noise, rgba, light, deep, fade, line, poly, disc, glow, clamp } from './base/engine.js';
import { panel, planks, rivet } from './base/props.js';

const INK = '#17100b', soft = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
const hash = (i, j, s = 0) => noise(i * 7.13 + j * 31.7 + s * 3.9 + 0.5);
const ground = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = soft(x - i), v = soft(y - j), a = hash(i, j, s), b = hash(i, j + 1, s); return (a + (hash(i + 1, j, s) - a) * u) * (1 - v) + (b + (hash(i + 1, j + 1, s) - b) * u) * v; };

// ---------- where the light comes from ----------
// A lamp hangs from the ceiling, its bulb BULB below it and OUT in front of the wall.
export const BULB = 118; const OUT = 92, FAR = 680;
// The lamps that matter to a stretch: each of them has faded out completely FAR away, so two stretches agree where they meet.
const fades = dx => soft((FAR - Math.abs(dx)) / 220), nearby = (x0, x1, lamps) => lamps.filter(x => x > x0 - FAR && x < x1 + FAR);
// Where the shadow of a thing at (x, y) falls when it stands gap off the wall: away from the nearest lamp, further the
// further it hangs from it. y counts down from the ceiling. Returns [dx, dy, blur].
export function away(x, y, gap, lamps) {
  if (!lamps.length) return [2, 6, 8]; const lx = lamps.reduce((a, b) => Math.abs(b - x) < Math.abs(a - x) ? b : a), k = gap / (OUT - gap), dx = (x - lx) * k, dy = (y - BULB) * k, far = Math.hypot(dx, dy), most = 9 + gap * 1.1, c = far > most ? most / far : 1;
  return [dx * c, Math.max(dy * c, gap * 0.12), 2 + gap * 0.16 + far * c * 0.3];
}
// How much of the lamps gets to a place on the wall, or on the floor below it, 0 to 1. The shade cuts the pool off above.
function reach(x, y, high, lamps) {
  let sum = 0; for (const lx of lamps) { const dx = x - lx, dy = Math.min(y, 0) + high - BULB, rim = (Math.hypot(dx, OUT) - OUT) * 0.34, under = soft((dy - rim + 34) / 74), r = Math.hypot(dx, dy * 0.74 + Math.max(0, y) * 0.5); sum += under * fades(dx) / (1 + (r / 205) ** 2.3); }
  return 1 - Math.exp(-1.7 * sum);
}
// The light itself, laid over a painted wall: small, and stretched, since it has no edges. It is a layer of its own, so a
// room with its lamps off is the same call without any. ends: where the wall begins and ends, for the dark corners.
const AIR = [[0.42, 0.32, 0.31], [0.44, 0.34, 0.3], [0.36, 0.38, 0.44], [0.4, 0.42, 0.58], [0.46, 0.45, 0.48]], GLOW = [1, 0.84, 0.62], CELL = 6;
export function paintLight(g, stage, x0, x1, high, low, all, lights, ends) {
  const lamps = nearby(x0 - 60, x1 + 60, all);
  const i0 = Math.floor(x0 / CELL) - 3, i1 = Math.ceil(x1 / CELL) + 3, j0 = Math.floor(-high / CELL) - 3, j1 = Math.ceil(low / CELL) + 3, pic = document.createElement('canvas'), w = pic.width = i1 - i0, h = pic.height = j1 - j0, p = pic.getContext('2d'), map = p.createImageData(w, h), air = AIR[stage], hang = lights ? bulbs(x0 - 80, x1 + 80, high, lights) : [];
  for (let j = 0, q = 0; j < h; j++) for (let i = 0; i < w; i++, q += 4) {
    const x = (i0 + i + 0.5) * CELL, y = (j0 + j + 0.5) * CELL, on = reach(x, y, high, lamps); let dim = 1; if (ends) dim = 0.62 + 0.38 * soft((Math.min(x - ends[0], ends[1] - x) + 12) / 150); dim *= 0.8 + 0.2 * soft((y + high) / 120); if (y > 0) dim *= 1 - 0.35 * soft((y - low * 0.4) / (low * 0.6));
    const col = [0, 1, 2].map(c => (air[c] + (GLOW[c] * 1.06 - air[c]) * on) * dim); for (const b of hang) { const d = ((x - b.x) ** 2 + (y - b.y - 8) ** 2) / 1100; if (d < 5) { const a = 0.5 * Math.exp(-d); for (let c = 0; c < 3; c++) col[c] += b.rgb[c] * a; } }
    const grain = (hash(i0 + i, j0 + j, 3) - 0.5) * 2; for (let c = 0; c < 3; c++) map.data[q + c] = 255 * col[c] + grain; map.data[q + 3] = 255;
  }
  p.putImageData(map, 0, 0); g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.globalCompositeOperation = 'multiply'; g.drawImage(pic, i0 * CELL, j0 * CELL, w * CELL, h * CELL);
  g.globalCompositeOperation = 'lighter'; for (const x of lamps) { const y = -high + BULB + 40, r = 230, s = g.createRadialGradient(x, y, 6, x, y + 30, r); s.addColorStop(0, 'rgba(255,190,104,.3)'); s.addColorStop(0.45, 'rgba(255,160,78,.09)'); s.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = s; g.fillRect(x - r, y + 30 - r, 2 * r, 2 * r); }
  g.restore();
  for (const b of hang) { g.beginPath(); g.ellipse(b.x, b.y + 2, 5, 7.5, 0, 0, tau); g.fillStyle = light(b.col, 0.32); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.4; g.stroke(); disc(g, b.x - 1.6, b.y - 0.5, 1.6, '#fff'); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, b.x, b.y + 1, 24, b.col, 0.6); g.restore(); }
}
// The holiday bulbs: five to each length of the cable that hangs up there.
export function bulbs(x0, x1, high, lights) {
  const all = []; for (let i = Math.floor(x0 / 150); i * 150 < x1; i++) for (let q = 1; q < 6; q++) { const u = q / 6, col = lights[(i * 5 + q + 50) % lights.length]; all.push({ x: (i + u) * 150, y: -high + 84 + 2 * u * (1 - u) * (20 + 12 * noise(i)) + 9, col, rgb: [1, 3, 5].map(c => parseInt(col.slice(c, c + 2), 16) / 255) }); } return all;
}
// The shadow that a drawing throws on the wall. box: all of it, in its own units, at (x, y); by: from away().
export function cast(g, draw, [bx, by, bw, bh], x, y, [dx, dy, blur], dark = 0.6) {
  const k = g.getTransform().a, pic = document.createElement('canvas'); pic.width = Math.ceil(bw * k); pic.height = Math.ceil(bh * k); const p = pic.getContext('2d'); p.lineCap = p.lineJoin = 'round'; p.scale(k, k); p.translate(-bx, -by); draw(p);
  g.save(); g.shadowColor = `rgba(10,4,2,${dark})`; g.shadowBlur = blur * k * 1.3; g.shadowOffsetX = (dx + 9000) * k; g.shadowOffsetY = dy * k; g.drawImage(pic, x + bx - 9000, y + by, bw, bh); g.restore();
}

// The same for a plain outline, trace(c): only its shadow is painted, shifted by (dx, dy).
function fall(g, trace, dx, dy, blur, dark, rule = 'nonzero') { const k = g.getTransform().a; g.save(); g.shadowColor = `rgba(12,4,2,${dark})`; g.shadowBlur = blur * k; g.shadowOffsetX = (dx + 9000) * k; g.shadowOffsetY = dy * k; g.translate(-9000, 0); g.beginPath(); trace(g); g.fillStyle = '#000'; g.fill(rule); g.restore(); }

// ---------- the rock of the cave ----------
// Faces hewn at all angles, each lit from where the lamps hang, and the marks of the chisel across them.
const deepness = (x, y) => { const t = ground(x / 150 + 9, y / 118, 1) * 4.6, step = Math.floor(t); return (step + soft((t - step - 0.5) / 0.5)) * 17 + ground(x / 56, y / 48, 2) * 21 + ground(x / 23, y / 20, 4) * 7; };
function lampAt(x, y, high, lamps) { // which way the light comes from, seen from a place on the wall
  let sx = 0, sy = 0, all = 1e-6; for (const lx of lamps) { const dx = lx - x, dy = -high + BULB - y, w = fades(dx) / (dx * dx + dy * dy * 0.5 + 9000); sx += dx * w; sy += dy * w; all += w; } sx /= all; sy /= all; const l = Math.hypot(sx, sy, 150); return lamps.length ? [sx / l, sy / l, 150 / l] : [0.1, -0.5, 0.86];
}
function rock(g, x0, x1, high, all, inside) {
  const lamps = nearby(x0 - 160, x1 + 160, all);
  const W = 29, H = 25, at = (i, j) => { const x = (i + (hash(i, j, 6) - 0.5) * 0.86) * W, y = -(j + (hash(i, j, 7) - 0.5) * 0.86) * H; return [x, y, deepness(x, y)]; };
  g.fillStyle = '#5d4a42'; g.fillRect(x0, -high, x1 - x0, high); const i0 = Math.floor(x0 / W) - 1, i1 = Math.ceil(x1 / W) + 1, j1 = Math.ceil(high / H) + 1;
  for (let j = -1; j < j1; j++) for (let i = i0; i < i1; i++) {
    const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1);
    for (const [q, r, s] of hash(i, j, 8) > 0.5 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) {
      const ux = r[0] - q[0], uy = r[1] - q[1], uz = r[2] - q[2], vx = s[0] - q[0], vy = s[1] - q[1], vz = s[2] - q[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const n = Math.hypot(nx, ny, nz) * Math.sign(nz || 1); nx /= n; ny /= n; nz /= n;
      const mx = (q[0] + r[0] + s[0]) / 3, my = (q[1] + r[1] + s[1]) / 3, [lx, ly, lz] = lampAt(mx, my, high, lamps), v = (nx * lx + ny * ly + nz * lz) / lz - 1, hue = ground(mx / 190, my / 120, 11), base = hue > 0.5 ? light('#a08674', (hue - 0.5) * 0.24) : deep('#a08674', (0.5 - hue) * 0.34), t = v * 0.72 + (hash(i, j, 12) - 0.5) * 0.08, face = t > 0 ? light(base, Math.min(0.42, t * 0.8)) : deep(base, 0.5 * (1 - Math.exp(t * 2.1)));
      poly(g, [q, r, s], face, face, 0.9);
      if (v < -0.6) line(g, [q, r], 'rgba(28,12,8,.36)', 1.4); else if (v > 0.34) line(g, [q, r], 'rgba(255,236,204,.34)', 1.1);
    }
  }
  // the chisel: every patch was worked from another side, some hardly at all
  const P = 66; for (let j = 0; j * P < high + P; j++) for (let i = Math.floor(x0 / P) - 1; i * P < x1 + P; i++) {
    if (hash(i, j, 20) < 0.24) continue; const lean = -0.9 + 1.1 * hash(i, j, 21) + (hash(i, j, 26) > 0.8 ? 1.4 : 0), c = Math.cos(lean), s = Math.sin(lean), ox = (i + 0.5 * hash(i, j, 22)) * P, oy = -(j + 0.5 * hash(i, j, 23)) * P, n = 4 + Math.floor(3 * hash(i, j, 24));
    for (let q = 0; q < n; q++) { const off = (q - n / 2) * (8.5 + 5 * hash(q, i, j + 33)), l = 11 + 30 * hash(q, i, j + 30) ** 1.6, sh = (hash(q, j, i + 31) - 0.5) * 34, x = ox - s * off + c * sh, y = oy + c * off + s * sh, [lx, ly] = lampAt(x, y, high, lamps), side = -s * lx + c * ly > 0 ? -1 : 1, mark = o => [[x - c * l / 2 - s * o, y - s * l / 2 + c * o], [x + c * l * 0.1 - s * (o + 0.3), y + s * l * 0.1 + c * (o + 0.3)], [x + c * l / 2 - s * o, y + s * l / 2 + c * o]]; line(g, mark(side * 1.6), 'rgba(255,232,200,.26)', 1.4); line(g, mark(0), 'rgba(34,16,10,.34)', 1.9); }
  }
  // cracks, where it nearly went wrong
  if (!inside) for (let i = Math.floor(x0 / 290) - 1; i * 290 < x1 + 60; i++) { let x = (i + 0.8 * noise(i * 3.7)) * 290, y = -high * (0.35 + 0.6 * noise(i * 5.9)), way = noise(i * 9.1) - 0.5; const n = 9 + Math.floor(5 * noise(i * 4.3)); for (let k = 0; k < n; k++) { way = way * 0.5 + (noise(i * 17 + k * 3) - 0.5) * 1.5; const a = x + way * 13, b = y + 6 + 10 * noise(i * 2 + k), wide = 2.1 * (1 - Math.abs(k / n - 0.35)); line(g, [[x + 1.3, y + 0.5], [a + 1.3, b + 0.5]], 'rgba(255,232,200,.2)', 1.1); line(g, [[x, y], [a, b]], 'rgba(24,12,9,.68)', wide); if (noise(i + k * 7) > 0.78) line(g, [[a, b], [a + 13 * (way > 0 ? -1 : 1), b + 9]], 'rgba(24,12,9,.5)', 1); x = a; y = b; } }
}

// ---------- what stands out of the wall, every so often ----------
const EVERY = 330, AT = 318;
function posts(g, stage, era, x0, x1, high, lamps, holes) {
  for (let i = Math.max(0, Math.floor((x0 - AT) / EVERY)); i * EVERY + AT < x1 + 40; i++) {
    const x = i * EVERY + AT; if (holes.some(h => x > h.x - 24 && x < h.x + h.w + 24)) continue;
    const w = [30, 26, 34, 24, 30][stage], l = x - w / 2, draw = {
      0: c => { planks(c, l, -high, w, high, 1, '#8a5c38', i * 5); }, 1: c => { planks(c, l, -high, w, high, 1, '#8b6a44', i * 5 + 2); for (const y of [-high + 150, -190]) { c.fillStyle = fade(c, 0, y, 0, y + 12, '#a9a498', '#5f5d56'); c.fillRect(l - 1, y, w + 2, 12); rivet(c, l + 6, y + 6, 1.8, '#8d8a80'); rivet(c, l + w - 6, y + 6, 1.8, '#8d8a80'); } },
      2: c => { c.fillStyle = fade(c, l, 0, l + w, 0, '#c4d2dc', '#90a5b5', '#5b7081', '#8ea2b1', '#62788a'); c.fillRect(l, -high, w, high); for (let y = -14; y > -high; y -= 26) { rivet(c, l + 5, y, 2, '#8ea2b1'); rivet(c, l + w - 5, y, 2, '#8ea2b1'); } }, 3: c => { c.fillStyle = fade(c, l, 0, l + w, 0, '#5b6fb4', '#2c3a74', '#1c2650'); c.fillRect(l, -high, w, high); c.fillStyle = rgba(era.accent, 0.85); c.fillRect(x - 1.5, -high, 3, high); },
      4: c => { c.fillStyle = fade(c, l, 0, l + w, 0, '#ffffff', '#dfe7ea', '#aab6bc'); c.fillRect(l, -high, w, high); c.fillStyle = era.trim; c.fillRect(l + 5, -high, 3, high); } }[stage];
    const [dx, , blur] = away(x, 330, 17, lamps); fall(g, c => c.rect(l, -high - 60, w, high + 120), dx + 3 * Math.sign(dx), 0, blur * 1.4, 0.7);
    draw(g); line(g, [[l, -high], [l, 0]], INK, 2); line(g, [[l + w, -high], [l + w, 0]], INK, 2);
  }
}

// ---------- the shelves cut into it ----------
// { x, y, w, h }: y is its top edge, from the floor up. Things stand on (x + 10 .. x + w - 10, y + h - LEDGE).
export const LEDGE = 9;
function rim(stage, { x, y, w, h }, seed) { // its outline: hacked out in the cave, cut clean later on
  if (stage) return null; const pts = [], side = (ax, ay, bx, by, n, s) => { for (let q = 0; q < n; q++) { const u = q / n; pts.push([ax + (bx - ax) * u + (hash(q, s, seed) - 0.5) * 7 * (q ? 1 : 0.5), ay + (by - ay) * u + (hash(q, s, seed + 1) - 0.5) * 5 * (q ? 1 : 0.5)]); } }, c = Math.min(20, h * 0.26), n = Math.max(5, Math.round(w / 19));
  side(x, y + c, x + c, y, 3, 1); side(x + c, y, x + w - c, y + 2, n, 2); side(x + w - c, y + 2, x + w, y + c, 3, 3); side(x + w, y + c, x + w + 2, y + h, 3, 4); side(x + w + 2, y + h, x - 2, y + h, 1, 5); side(x - 2, y + h, x, y + c, 3, 6); return pts;
}
function hollow(g, stage, era, hole, high, lamps, seed) {
  const { x, y, w, h } = hole, pts = rim(stage, hole, seed), round = [0, 2, 9, 3, 20][stage], path = (c, dx = 0, dy = 0, grow = 0) => { if (pts) pts.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](a + dx, b + dy)); else c.roundRect(x - grow + dx, y - grow + dy, w + 2 * grow, h + 2 * grow, round + grow); if (pts) c.closePath(); }, wood = '#8b6a44';
  // the frame around it stands out a little
  if (stage) { const [dx, dy, blur] = away(x + w / 2, y + high, 7, lamps), f = [0, 9, 8, 5, 7][stage]; g.save(); g.beginPath(); path(g, 0, 0, f); g.shadowColor = 'rgba(10,4,2,.6)'; const k = g.getTransform().a; g.shadowOffsetX = dx * k; g.shadowOffsetY = dy * k; g.shadowBlur = blur * k; g.fillStyle = [0, fade(g, 0, y - f, 0, y + h + f, '#a5835a', '#6f5232'), fade(g, 0, y - f, 0, y + h + f, '#c9d6de', '#6d8293'), fade(g, 0, y - f, 0, y + h + f, '#6d82cc', '#25326a'), fade(g, 0, y - f, 0, y + h + f, '#ffffff', '#b8c3c8')][stage]; g.fill(); g.restore(); g.beginPath(); path(g, 0, 0, f); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); if (stage === 2) for (let q = 0; q <= Math.round(w / 28); q++) for (const v of [y - 4, y + h + 4]) rivet(g, x + 6 + (w - 12) * q / Math.round(w / 28), v, 1.7, '#8ea2b1'); if (stage === 1) for (const [a, b] of [[x - 5, y - 4], [x + w + 5, y - 4], [x - 5, y + h + 5], [x + w + 5, y + h + 5]]) disc(g, a, b, 1.8, 'rgba(20,14,10,.8)'); }
  g.save(); g.beginPath(); path(g); g.clip();
  // the back of it, a hand deep
  if (!stage) { g.save(); g.translate(41, 17); rock(g, x - 50, x + w + 10, high, lamps.map(l => l - 41), true); g.restore(); g.fillStyle = 'rgba(30,13,9,.6)'; g.fillRect(x - 12, y - 12, w + 24, h + 24); }
  else if (stage === 1) { planks(g, x, y, w, h, Math.round(w / 26), '#6d5238', seed + 4); } else { g.fillStyle = [0, 0, fade(g, 0, y, 0, y + h, '#5f7484', '#8196a5'), fade(g, 0, y, 0, y + h, '#121a40', '#2b3978'), fade(g, 0, y, 0, y + h, '#a9b6bc', '#dbe4e7')][stage]; g.fillRect(x, y, w, h); if (stage === 2) for (let q = 1; q * 62 < w; q++) line(g, [[x + q * 62, y], [x + q * 62, y + h]], 'rgba(20,32,44,.4)', 1.6); }
  // its sides, seen a little from the front
  const wall = [0, '#7c6044', '#74899a', '#33427f', '#c3ced3'][stage]; if (stage) { poly(g, [[x, y], [x + 9, y + 7], [x + 9, y + h - 17], [x, y + h]], deep(wall, 0.3)); poly(g, [[x + w, y], [x + w - 9, y + 7], [x + w - 9, y + h - 17], [x + w, y + h]], deep(wall, 0.12)); } else { poly(g, [[x - 8, y], [x + 11, y + 14], [x + 9, y + h - 17], [x - 8, y + h]], 'rgba(30,13,8,.34)'); poly(g, [[x + w + 8, y], [x + w - 10, y + 13], [x + w - 8, y + h - 17], [x + w + 8, y + h]], 'rgba(30,13,8,.22)'); }
  // the shadow of its own edge: the lamp looks in from above, and from one side
  const lx = lamps.length ? lamps.reduce((a, b) => Math.abs(b - x - w / 2) < Math.abs(a - x - w / 2) ? b : a) : x, sx = clamp((x + w / 2 - lx) * 0.17, -30, 30), sy = clamp((y + high - BULB + 40) * 0.24, 22, 44);
  fall(g, c => { c.rect(x - 90, y - 90, w + 180, h + 180); path(c); }, sx, sy, 17, 0.86, 'evenodd');
  // the shelf: worn in the middle, and it catches the light
  const top = y + h - 17, tone = ['#b3957c', '#b38c5c', '#b9c9d4', '#8296dc', '#ffffff'][stage]; poly(g, [[x + 9, top], [x + w - 9, top], [x + w + 4, y + h + 6], [x - 4, y + h + 6]], fade(g, 0, top, 0, y + h, deep(tone, 0.24), tone)); line(g, [[x + 9, top], [x + w - 9, top]], 'rgba(18,8,4,.6)', 2);
  if (!stage) for (let q = 0; q < w / 9; q++) { const a = x + 8 + (w - 16) * hash(q, seed, 40), b = top + 3 + 12 * hash(q, seed, 41); line(g, [[a, b], [a + 6 + 9 * hash(q, seed, 42), b + 1.5]], q % 2 ? 'rgba(40,20,12,.34)' : 'rgba(255,236,206,.34)', 1.4); }
  // what cut the first of them was never put away
  if (!stage && seed === 2) { const f = y + h - LEDGE; fall(g, c => c.rect(x + 22, f - 5, 58, 6), 5, 4, 5, 0.7); line(g, [[x + 38, f - 3], [x + 78, f - 1]], INK, 8); line(g, [[x + 38, f - 3], [x + 78, f - 1]], '#a9713e', 5); g.save(); g.translate(x + 34, f - 6); g.rotate(0.05); g.beginPath(); g.roundRect(-8, -13, 15, 22, 2); g.fillStyle = fade(g, -8, 0, 7, 0, '#c8d0d4', '#7d878d', '#4d565b'); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.8; g.stroke(); g.restore(); for (const [a, b, q] of [[14, 2, 3.4], [86, 1, 4], [81, 5, 2.4], [19, 5, 2]]) { poly(g, [[x + a - q, f + b], [x + a - q * 0.2, f + b - q * 1.3], [x + a + q * 1.1, f + b - q * 0.2], [x + a + q * 0.4, f + b + q * 0.5]], '#b99a80', INK, 1); } }
  if (stage === 3) { g.fillStyle = rgba(era.accent, 0.95); g.fillRect(x, y, w, 2.4); glow(g, x + w / 2, y + 2, w * 0.5, era.accent, 0.5); } if (stage === 4) { g.fillStyle = 'rgba(255,214,150,.9)'; g.fillRect(x + 14, y + 1, w - 28, 2.4); glow(g, x + w / 2, y + 3, w * 0.45, '#ffc98a', 0.5); }
  g.restore();
  g.beginPath(); path(g); g.strokeStyle = INK; g.lineWidth = stage ? 2.2 : 3; g.stroke(); line(g, [[x + 2, y + h + (stage ? 1.6 : 2.4)], [x + w - 2, y + h + (stage ? 1.6 : 2.4)]], 'rgba(255,238,208,.55)', 1.7);
}
export function paintShelves(g, stage, era, holes, high, lamps) { holes.forEach((hole, i) => hollow(g, stage, era, hole, high, lamps, i * 5 + 2)); }
// The bare wall, up to the pipes: x0 to x1, high from the floor up.
export function paintGround(g, stage, era, x0, x1, high, lamps, holes) {
  const step = 118; if (stage === 0) rock(g, x0, x1, high, lamps); else for (let i = Math.floor(x0 / step); i * step < x1; i++) for (let j = 0; j * step < high; j++) panel(g, era, i * step, -(j + 1) * step, step, step, i * 7 + j * 13, stage === 4 ? -0.12 : 0.04);
}
export { posts as paintPosts };
