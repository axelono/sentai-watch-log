// The vault's door at each stage of the base (Axel, 2026-12-22: it changes with the hangar). They all stand in the same
// wall across the same floor and open on the same press; hangDoor in vault.js runs them. What differs is how:
//   0 a stone slab on a rope, hauled up by a counterweight   2 a plate that two robot arms unbolt and carry off
//   3 a lens whose glass blades turn out of the way           4 the silo's blast doors, one pair behind the other
// Stage 1 is the round steel door, in vault.js. art(G) paints the pictures once; draw(c, art, G, u) shows them at u, from
// shut (0) to walked through (1), with the middle of the door at the origin and the wall already drawn. By 0.7 the way
// in has to be clear, because from there on the wall grows past you. Closing runs u back to 0 with G.closing set, for what a
// film run backwards would give away: dust, steam and falling bolts.
import { K, clamp, lerp, tau, noise, rgba, light, deep, fade, line, poly, disc, glow, ease } from './engine.js';
import { panel, planks, hazard, pipe, rivet, girder, lampStrip, plateFont } from './props.js';
import { dressDoor, doorPiece } from './festive.js';
import { stone, robotArm } from './stages.js';

export const GOLD = ['#fff0b0', '#e3ae3c', '#8f5f12'];
export const part = (u, a, b) => ease(clamp((u - a) / (b - a), 0, 1));
const lin = (u, a, b) => clamp((u - a) / (b - a), 0, 1);
export const picture = (w, h, k, f) => { const p = document.createElement('canvas'); p.width = Math.max(1, Math.ceil(w * k)); p.height = Math.max(1, Math.ceil(h * k)); const g = p.getContext('2d'); g.scale(k, k); g.lineCap = g.lineJoin = 'round'; f(g); return p; };
// Brushed steel that catches the light in two places, the way a turned disc does.
export function turned(g, r, a, b, hole = 0) {
  const f = g.createConicGradient ? g.createConicGradient(-0.9, 0, 0) : g.createLinearGradient(-r, -r, r, r);
  for (let i = 0; i <= 8; i++) f.addColorStop(i / 8, i % 4 === 0 ? light(a, 0.3) : i % 4 === 2 ? deep(b, 0.22) : i % 2 ? b : a);
  g.beginPath(); g.arc(0, 0, r, 0, tau); if (hole) g.arc(0, 0, hole, 0, tau, true); g.fillStyle = f; g.fill();
}
export const ring = (g, r, w, col) => { g.beginPath(); g.arc(0, 0, r, 0, tau); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
export const chevron = (g, r, col) => poly(g, [[-1, -0.55], [0, 0.02], [1, -0.55], [0.66, 0.2], [0, 0.72], [-0.66, 0.2]].map(([x, y]) => [x * r, y * r * 1.1]), col, 'rgba(0,0,0,.6)', Math.max(1, r * 0.05));
const cutHole = (g, path) => { g.globalCompositeOperation = 'destination-out'; path(g); g.fill(); g.globalCompositeOperation = 'source-over'; };
const round = r => g => { g.beginPath(); g.arc(0, 0, r, 0, tau); };
const shape = pts => g => { g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.closePath(); };
const wallOf = (G, f) => picture(G.w, G.h, G.k * (G.full ? 1.15 : 1.3), f);
const faceOf = (G, S, f) => picture(S, S, G.k * (G.full ? 1.15 : 1.3), g => { g.translate(S / 2, S / 2); f(g); });
const put = (c, pic, S) => c.drawImage(pic, -S / 2, -S / 2, S, S);
const topShade = (g, w) => { g.fillStyle = fade(g, 0, 0, 0, 70, 'rgba(0,0,0,.6)', 'rgba(0,0,0,0)'); g.fillRect(0, 0, w, 70); };
// The part of the door that carries the wreath or the straw rope, painted again when the day changes.
function dressed(art, G, S, draw) {
  const piece = doorPiece(); if (art.worn && art.festive === piece) return art.worn;
  art.festive = piece; art.worn = faceOf(G, S, g => { draw(g); dressDoor(g, G.R, G.stage); }); return art.worn;
}
function dust(c, x, y, r, u, n = 7, col = '#cbb79a') { if (u <= 0 || u >= 1) return; for (let i = 0; i < n; i++) { const a = Math.PI + (i + 0.5) * Math.PI / n, d = r * (0.3 + 1.1 * u) * (0.7 + 0.5 * noise(i)); glow(c, x + Math.cos(a) * d * 1.5, y + Math.sin(a) * d * 0.4, r * (0.3 + 0.5 * u), col, 0.55 * (1 - u) * Math.min(1, u * 6)); } }

// ---------- 0: the slab ----------
function rope(c, a, b, w = 6) { line(c, [a, b], '#2a1b0c', w + 2.4); line(c, [a, b], '#b8925a', w); const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(l / (w * 1.1)), dx = (b[0] - a[0]) / n, dy = (b[1] - a[1]) / n, q = Math.hypot(dx, dy) || 1; c.strokeStyle = 'rgba(70,42,16,.75)'; c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i < n; i++) { const x = a[0] + dx * (i + 0.5), y = a[1] + dy * (i + 0.5); c.moveTo(x - dy / q * w * 0.45 - dx * 0.3, y + dx / q * w * 0.45 - dy * 0.3); c.lineTo(x + dy / q * w * 0.45 + dx * 0.3, y - dx / q * w * 0.45 + dy * 0.3); } c.stroke(); }
function pulley(c, x, y, r, a) {
  c.save(); c.translate(x, y); disc(c, 2, 3, r, 'rgba(0,0,0,.45)'); disc(c, 0, 0, r, fade(c, -r, -r, r, r, '#b88a55', '#8a6238', '#3a2512'), '#1d1208', 1.6); ring(c, r * 0.86, r * 0.12, '#4a2f17'); c.rotate(a); for (let i = 0; i < 4; i++) { c.rotate(tau / 4); line(c, [[0, 0], [0, -r * 0.76]], '#3a2512', r * 0.16); } disc(c, 0, 0, r * 0.24, '#8f8a80', '#24201a', 1.2); c.restore();
}
const slab = {
  art(G) {
    const { w, h, cx, cy, R, era, full } = G, S = 2.6 * R, bx = R * (full ? 1.72 : 1.34), by = -cy + (full ? 44 : 38);
    const wall = wallOf(G, g => {
      stone(g, 0, 0, w, h, full ? 74 : 52, era.rock, era.rockDeep, 14, -0.04);
      // props against the rock on either side, and the beam the slab hangs from
      const post = (x, b) => { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x - b / 2 + 5, 0, b, h); planks(g, x - b / 2, 0, b, h, 1, '#8a6238', x, false); };
      for (const s of [-1, 1]) { post(cx + s * R * (full ? 2.32 : 1.48), full ? 34 : 15); if (full) for (const d of [3.4, 4.6]) if (R * d < w / 2) post(cx + s * R * d, 24); }
      if (full) for (const s of [-1, 1]) { // what a cave keeps by its door: picks, a coil of rope, a lantern on a nail
        const x = cx + s * R * 2.86; if (s < 0) { for (const q of [-0.26, 0.2]) { g.save(); g.translate(x, h - 26); g.rotate(q); line(g, [[0, 0], [0, -R * 1.05]], '#2c1b0d', 9); line(g, [[0, 0], [0, -R * 1.05]], '#9a6f42', 6); g.beginPath(); g.arc(0, -R * 0.55, R * 0.5, -Math.PI * 0.78, -Math.PI * 0.22); g.lineWidth = 9; g.strokeStyle = '#1f1a16'; g.stroke(); g.lineWidth = 6; g.strokeStyle = '#8f8a80'; g.stroke(); g.restore(); } } else for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(x, h - 34 - i * 9, 42, 13, 0, 0, tau); g.lineWidth = 9; g.strokeStyle = '#3a2512'; g.stroke(); g.lineWidth = 6; g.strokeStyle = i % 2 ? '#b8925a' : '#a37d48'; g.stroke(); }
      }
      g.save(); g.translate(cx, cy); glow(g, 0, R * 0.1, R * 1.6, '#000000', 0.7);
      // the mouth: chipped by hand, so no two sides match
      const lip = k => Array.from({ length: 22 }, (_, i) => { const a = i * tau / 22, q = k + 0.05 * (noise(i * 3.7) - 0.3); return [Math.cos(a) * R * q, Math.sin(a) * R * q]; });
      poly(g, lip(1.16), deep(era.rock, 0.5), light(era.rock, 0.2), 2.4); poly(g, lip(1.07), deep(era.rockDeep, 0.2), 'rgba(0,0,0,.7)', 2); cutHole(g, shape(lip(1)));
      for (const s of [-1, 1]) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(s * R * 1.13 - 7, -cy, 18, h); planks(g, s * R * 1.13 - 8, -cy, 16, h, 1, '#7a5530', s + 4, false); } // the rails it slides between
      g.restore(); topShade(g, w);
    });
    const front = g => {
      const P = Array.from({ length: 26 }, (_, i) => { const a = i * tau / 26, q = 1.05 + 0.035 * (noise(i * 5.1 + 2) - 0.5); return [Math.cos(a) * R * q, Math.sin(a) * R * q]; });
      poly(g, P.map(([x, y]) => [x + 6, y + 9]), 'rgba(0,0,0,.45)'); g.save(); shape(P)(g); g.clip(); stone(g, -R * 1.1, -R * 1.1, R * 2.2, R * 2.2, R * 0.3, '#a8977f', era.rockDeep, 31, 0.1);
      for (let i = 0; i < 70; i++) { const x = (noise(i * 2.3) - 0.5) * R * 2, y = (noise(i * 4.1) - 0.5) * R * 2; line(g, [[x, y], [x + R * 0.05, y + R * 0.05]], i % 2 ? 'rgba(255,240,214,.22)' : 'rgba(0,0,0,.3)', 1.6); }
      g.fillStyle = fade(g, -R, -R, R, R, 'rgba(255,230,190,.26)', 'rgba(0,0,0,0)', 'rgba(0,0,0,.5)'); g.fillRect(-R * 1.1, -R * 1.1, R * 2.2, R * 2.2);
      for (let i = 0; i < 26; i++) { const a = 0.5 + 0.9 * noise(i * 7), q = R * (0.8 + 0.22 * noise(i * 3)); disc(g, Math.cos(a + 1.1) * q, Math.sin(a + 1.1) * q, R * (0.03 + 0.04 * noise(i)), rgba(['#55703a', '#6d8a48', '#3f5a30'][i % 3], 0.8)); }
      g.restore(); poly(g, P, 'rgba(0,0,0,0)', 'rgba(10,6,4,.8)', 2.4);
      // the base's mark, cut in with a chisel, and the iron ring it hangs by
      const m = [[-1, -0.55], [0, 0.02], [1, -0.55], [0.66, 0.2], [0, 0.72], [-0.66, 0.2]].map(([x, y]) => [x * R * 0.42, y * R * 0.46 + R * 0.06]); poly(g, m.map(([x, y]) => [x + 2.4, y + 3]), 'rgba(255,240,214,.4)'); poly(g, m, '#2a2024', 'rgba(0,0,0,.6)', 1.6); poly(g, m.map(([x, y]) => [x * 0.86 + 1.5, (y - R * 0.06) * 0.82 + R * 0.07]), '#3d3036');
      for (const s of [-1, 1]) { g.save(); g.rotate(s * 0.32); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(-R * 0.05 + 3, -R * 1.0, R * 0.1, R * 0.42); g.fillStyle = fade(g, -R * 0.05, 0, R * 0.05, 0, '#8f8a80', '#5c564c', '#2f2b26'); g.fillRect(-R * 0.05, -R * 1.02, R * 0.1, R * 0.42); for (const y of [-0.94, -0.68]) rivet(g, 0, y * R, R * 0.022, '#a8a294'); g.restore(); }
    };
    // a net of boulders on the other end of the rope
    const q = R * (full ? 0.34 : 0.26), load = picture(q * 2.6, q * 3.2, G.k * 1.4, g => { g.translate(q * 1.3, q * 1.5); for (let i = 0; i < 9; i++) { const y = (noise(i * 5.3) - 0.35) * q * 1.3, x = (noise(i * 3.1) - 0.5) * q * (1.5 - Math.abs(y / q) * 0.7), r = q * (0.32 + 0.2 * noise(i)); poly(g, Array.from({ length: 7 }, (_, j) => [x + Math.cos(j * tau / 7) * r * (0.8 + 0.4 * noise(i + j)), y + Math.sin(j * tau / 7) * r * (0.8 + 0.4 * noise(i * 2 + j))]), fade(g, x - r, y - r, x + r, y + r, light(era.rock, 0.3), era.rock, deep(era.rock, 0.5)), '#191216', 1.4); } for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -q * 1.45); g.quadraticCurveTo(i * q * 0.66 + s * q * 0.12, q * 0.1, 0, q * 1.3); g.lineWidth = q * 0.06; g.strokeStyle = '#3a2512'; g.stroke(); g.lineWidth = q * 0.035; g.strokeStyle = '#c39a5e'; g.stroke(); } disc(g, 0, q * 1.28, q * 0.1, '#c39a5e', '#3a2512', 1.4); });
    return { wall, front, S, load, q, bx, by };
  },
  draw(c, art, G, u) {
    const { R, h, cy, full, era } = G, { S, q, bx, by } = art, haul = part(u, 0.12, 0.66), lift = haul * R * 2.36, taut = part(u, 0, 0.12), jerk = haul > 0 && haul < 1 ? 2.2 * Math.sin(u * 95) * (1 - haul) : 0, slack = 1 - taut;
    const y = -lift + jerk, pr = R * (full ? 0.13 : 0.1), drop = (h - cy - q * 1.5) - (by + q * 2.2), wy = by + q * 1.9 + haul * Math.max(20, drop);
    // the slab goes up between its rails, behind the beam
    c.save(); c.beginPath(); c.rect(-G.cx, by, G.w, h); c.clip(); c.save(); c.translate(jerk * 0.4, y); put(c, dressed(art, G, S, art.front), S); c.restore();
    const ringY = y - R * 1.02; for (const s of [-1, 1]) line(c, [[s * R * 0.3, ringY + R * 0.1], [0, ringY - R * 0.1]], '#2f2b26', 5); if (ringY > by) rope(c, [0, by], [slack * 3 * Math.sin(u * 40), ringY - R * 0.1], full ? 7 : 5); c.restore();
    planks(c, -G.cx, by - (full ? 16 : 11), G.w, full ? 30 : 20, 1, '#8a6238', 4, true); c.fillStyle = 'rgba(0,0,0,.32)'; c.fillRect(-G.cx, by + (full ? 14 : 9), G.w, 6);
    rope(c, [pr * 0.7, by - pr], [bx - pr * 0.7, by - pr], full ? 7 : 5); rope(c, [bx + pr * 0.96, by], [bx + pr * 0.96, wy - q * 1.35], full ? 7 : 5); for (const x of [0, bx]) pulley(c, x, by, pr, lift / pr * 0.4);
    const sway = haul > 0 && haul < 1 ? 0.05 * Math.sin(u * 40) : 0; c.save(); c.translate(bx + pr * 0.96, wy - q * 1.4); c.rotate(sway); c.drawImage(art.load, -q * 1.3, -q * 0.05, q * 2.6, q * 3.2); c.restore();
    // grit running down from the mouth and dust where the net lands while it goes up; on the way down only a puff at the foot as it lands
    if (haul > 0 && haul < 1 && !G.closing) for (let i = 0; i < 22; i++) { const v = (u * 5.4 + noise(i)) % 1, x = (noise(i * 3) - 0.5) * R * 2, r = 1.2 + 2 * noise(i + 5); c.fillStyle = rgba('#c9b79c', 0.75 * (1 - v)); c.fillRect(x, y + Math.sqrt(Math.max(0, R * R * 1.08 - x * x)) + v * v * R * 0.9, r, r * 1.6); }
    if (G.closing) { const land = 1 - lin(u, 0, 0.19); dust(c, 0, R * 1.0, R * 0.8, land, 11, '#f0e2c8'); dust(c, 0, R * 1.04, R * 0.6, land, 9, '#cbb79a'); } else { dust(c, bx, h - cy - 20, R * 0.4, lin(u, 0.6, 0.86)); dust(c, 0, R * 1.02, R * 0.6, lin(u, 0.1, 0.4)); }
    const lx = -bx, ly = by + R * 0.34; line(c, [[lx, by + 8], [lx, ly - 12]], '#2a1b0c', 2); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, lx, ly, R * 0.8, era.lamp, 0.6); c.restore(); c.fillStyle = '#2a1a0c'; c.fillRect(lx - 9, ly - 13, 18, 27); c.fillStyle = '#ffe2a0'; c.fillRect(lx - 6, ly - 8, 12, 17); c.fillStyle = '#2a1a0c'; c.fillRect(lx - 1, ly - 8, 2, 17);
  },
};

// ---------- 2: the plate ----------
const OCT = Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * tau / 8; return [Math.cos(a) * 1.08, Math.sin(a) * 1.08]; }), BOLTS = [[-0.74, -0.74], [-0.74, 0.74], [0.74, -0.74], [0.74, 0.74]];
// The angles that bring the claw of an arm standing at (x, y), size k, reaching to side s, to (tx, ty), with the claw level.
function reach(x, y, k, s, tx, ty, flat = 1.35) {
  const X = (tx - x) * s / k - Math.sin(flat) * 56, Y = (y - ty) / k - 50 - Math.cos(flat) * 56, d = clamp(Math.hypot(X, Y), 30, 220), a = Math.atan2(X, Y), b = Math.acos(clamp((118 * 118 + d * d - 104 * 104) / (2 * 118 * d), -1, 1)), g = Math.PI - Math.acos(clamp((118 * 118 + 104 * 104 - d * d) / (2 * 118 * 104), -1, 1));
  return [a - b, g, flat - (a - b) - g];
}
const plate = {
  art(G) {
    const { w, h, cx, cy, R, era, full } = G, S = 2.7 * R;
    const wall = wallOf(G, g => {
      const cols = Math.max(4, Math.round(w / (full ? 150 : 104))); for (let i = 0; i < cols; i++) for (let j = 0; j < 3; j++) panel(g, era, i * w / cols, j * h / 3, w / cols, h / 3, i * 5 + j * 11 + 3, -0.02);
      if (full) for (const s of [-1, 1]) for (const d of [2.75, 4]) if (R * d < w / 2) { const x = cx + s * R * d; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 40, h * 0.12, 86, h * 0.74); g.fillStyle = fade(g, x - 42, 0, x + 42, 0, light(era.steel, 0.3), deep(era.steel, 0.35)); g.fillRect(x - 42, h * 0.1, 84, h * 0.74); g.strokeStyle = '#0d1014'; g.lineWidth = 2; g.strokeRect(x - 42, h * 0.1, 84, h * 0.74); for (let i = 0; i < 4; i++) { const y = h * (0.15 + 0.17 * i); g.fillStyle = '#0d1a26'; g.fillRect(x - 32, y, 64, h * 0.12); for (let q = 0; q < 5; q++) { g.fillStyle = [era.screen, era.accent, '#ffd23f'][(i + q) % 3]; g.fillRect(x - 27, y + 5 + q * h * 0.02, 18 + 32 * noise(i * 5 + q), 3); } } }
      // the rail over the door and the lamps on it
      girder(g, 0, full ? 28 : 26, w, full ? 26 : 18, era.steel); hazard(g, 0, h - 16, w, 16, era.floorLine);
      g.save(); g.translate(cx, cy); glow(g, 0, R * 0.1, R * 1.62, '#000000', 0.7);
      poly(g, OCT.map(([x, y]) => [x * R * 1.14, y * R * 1.14]), fade(g, -R, -R, R, R, light(era.steel, 0.45), era.steel, deep(era.steel, 0.5)), '#0d1014', 3); g.save(); shape(OCT.map(([x, y]) => [x * R * 1.14, y * R * 1.14]))(g); g.clip(); for (let i = -9; i < 9; i++) poly(g, [[i * R * 0.28, -R * 1.4], [i * R * 0.28 + R * 0.14, -R * 1.4], [i * R * 0.28 + R * 1.0, R * 1.4], [i * R * 0.28 + R * 0.86, R * 1.4]], rgba(era.floorLine, 0.85)); g.restore();
      poly(g, OCT.map(([x, y]) => [x * R * 1.03, y * R * 1.03]), '#141b23', '#0a0e13', 2); for (const [x, y] of BOLTS) disc(g, x * R, y * R, R * 0.09, '#07090c');
      cutHole(g, shape(OCT.map(([x, y]) => [x * R * 0.94, y * R * 0.94]))); g.restore(); topShade(g, w);
    });
    const front = g => {
      const P = k => OCT.map(([x, y]) => [x * R * k, y * R * k]); poly(g, P(1).map(([x, y]) => [x + 5, y + 8]), 'rgba(0,0,0,.45)');
      poly(g, P(1), fade(g, -R, -R, R, R, '#f2f6fa', '#b9c8d6', '#7f93a6'), '#0d1014', 3); poly(g, P(0.9), fade(g, -R, -R, R, R, '#dfe8f0', '#9fb1c2', '#5f7488'), 'rgba(0,0,0,.35)', 2);
      g.save(); shape(P(0.9))(g); g.clip(); g.fillStyle = era.trim; g.fillRect(-R, R * 0.36, 2 * R, R * 0.22); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-R, R * 0.36, 2 * R, 3); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = plateFont(R * 0.19); g.fillText('KEY VAULT', 0, R * 0.535); poly(g, [[-R, -R], [-R * 0.3, -R], [-R * 0.95, R * 0.3], [-R * 1.1, R * 0.3]], 'rgba(255,255,255,.22)'); g.restore();
      disc(g, 0, -R * 0.12, R * 0.4, fade(g, -R * 0.3, -R * 0.4, R * 0.3, R * 0.3, light(era.wall, 0.2), era.wall, era.wallDeep), '#0d1014', 2.4); g.save(); g.translate(0, -R * 0.15); chevron(g, R * 0.25, '#ffd23f'); g.restore();
      for (const s of [-1, 1]) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(s * R * 0.78 - R * 0.05 + 3, -R * 0.24 + 4, R * 0.1, R * 0.48); g.fillStyle = fade(g, s * R * 0.78 - R * 0.05, 0, s * R * 0.78 + R * 0.05, 0, '#ffe07a', '#ffb92a', '#a8660c'); g.beginPath(); g.roundRect(s * R * 0.78 - R * 0.05, -R * 0.24, R * 0.1, R * 0.48, 5); g.fill(); g.strokeStyle = '#14171b'; g.lineWidth = 1.6; g.stroke(); }
      for (const [x, y] of BOLTS) disc(g, x * R, y * R, R * 0.12, '#1a222b');
    };
    return { wall, front, S };
  },
  draw(c, art, G, u) {
    const { R, h, cy, era, full } = G, { S } = art, off = part(u, 0.42, 0.5), away = part(u, 0.5, 0.76), px = -away * R * 3.1, py = -away * R * 0.18 + R * 0.04 * Math.sin(away * 9) * (1 - away), big = 1 + 0.07 * off;
    const base = R * (full ? 1.84 : 1.4), by = Math.min(R * 1.3, h - cy - 6), k = R / 96;
    if (away < 1) {
      c.save(); c.translate(px + off * R * 0.05, py + off * R * 0.07); c.scale(big, big); c.globalAlpha = 0.35 * off; poly(c, OCT.map(([x, y]) => [x * R, y * R]), '#000'); c.restore();
      // it hangs from a trolley on the rail, so once it is loose a push is enough
      if (off > 0) for (const s of [-1, 1]) { const x = px + s * R * 0.42, y0 = -cy + (full ? 36 : 32); c.save(); c.globalAlpha *= off; line(c, [[x, y0], [x, py - R]], '#14171b', 7); line(c, [[x, y0], [x, py - R]], '#aab7c4', 4); disc(c, x, y0, 9, '#dfe6ec', '#14171b', 2); c.restore(); }
      c.save(); c.translate(px, py); c.scale(big, big); put(c, dressed(art, G, S, art.front), S); c.restore();
    }
    // each bolt: the claw settles on it, it spins out and drops. Closing, the claw brings it along and drives it in
    const when = i => 0.05 + (i % 2) * 0.17; let grip = { '-1': [-base, -R * 0.4], 1: [base, -R * 0.4] };
    BOLTS.forEach(([x, y], i) => {
      const a = when(i), spin = lin(u, a + 0.05, a + 0.13), fall = lin(u, a + 0.14, a + 0.3), X = x * R - x * R * 0.1 * fall, Y = y * R + fall * fall * R * 3, r = R * 0.1 * (1 + 0.5 * spin);
      if (G.closing ? !fall : fall < 1) { c.save(); c.translate(X, Y); if (spin > 0) disc(c, 3 * spin, 6 * spin, r, 'rgba(0,0,0,.35)'); c.rotate(spin * 9 + fall * 5); c.beginPath(); for (let q = 0; q < 6; q++) c.lineTo(Math.cos(q * tau / 6) * r, Math.sin(q * tau / 6) * r); c.closePath(); c.fillStyle = fade(c, -r, -r, r, r, '#ffffff', '#b9c4cf', '#5f6d7b'); c.fill(); c.strokeStyle = '#14171b'; c.lineWidth = 1.6; c.stroke(); disc(c, 0, 0, r * 0.45, '#8a96a2'); c.restore(); }
      if (spin > 0 && spin < 1) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x * R, y * R, R * 0.24, '#ffd27a', 0.5); for (let q = 0; q < 6; q++) { const v = (spin * 4 + q / 6) % 1, b = q * 1.05 + spin * 3; line(c, [[x * R + Math.cos(b) * R * 0.12, y * R + Math.sin(b) * R * 0.12], [x * R + Math.cos(b) * R * (0.14 + 0.16 * v), y * R + Math.sin(b) * R * (0.14 + 0.16 * v)]], rgba('#ffe6a0', 1 - v), 1.8); } c.restore(); }
    });
    for (const s of [-1, 1]) {
      const n = s < 0 ? 0 : 2, P = [[s * R * 1.25, -R * 0.3], [BOLTS[n][0] * R, BOLTS[n][1] * R], [BOLTS[n + 1][0] * R, BOLTS[n + 1][1] * R], [s * R * 0.78, 0]], u1 = part(u, 0, 0.05), u2 = part(u, 0.19, 0.24), u3 = part(u, 0.37, 0.43); let p = [0, 1].map(q => lerp(lerp(lerp(P[0][q], P[1][q], u1), P[2][q], u2), P[3][q], u3));
      if (off > 0) { const hold = 1 - part(u, 0.55, 0.61); p = [p[0] * big + px * hold + (1 - hold) * s * R * 0.5, p[1] * big + py * hold - (1 - hold) * R * 0.5]; }
      robotArm(c, s * base, by, k, -s, reach(s * base, by, k, -s, p[0], p[1], 1.2), era.trim === '#c8392f' ? '#ffb92a' : era.trim, { tool: 'claw', dark: '#3a4a5a' });
    }
    const lamp = u > 0.02 && u < 0.76; for (const s of [-1, 1]) { const x = s * R * 1.0, y = -cy + (full ? 62 : 52); disc(c, x, y, 7, lamp ? '#ffd23f' : '#5a4a1a', '#14171b', 1.6); if (lamp) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y, R * 0.36, '#ffcf3f', 0.5 + 0.3 * Math.sin(u * 60)); c.restore(); } }
  },
};

// ---------- 3: the lens ----------
const BLADES = 9;
const lens = {
  art(G) {
    const { w, h, cx, cy, R, era, full } = G, S = 2.6 * R;
    const wall = wallOf(G, g => {
      const cols = Math.max(4, Math.round(w / (full ? 170 : 110))); for (let i = 0; i < cols; i++) for (let j = 0; j < 2; j++) panel(g, era, i * w / cols, j * h / 2, w / cols, h / 2, i * 5 + j * 11 + 3, 0);
      for (const y of [h * 0.5, h - 13]) { g.fillStyle = rgba(era.accent, 0.85); g.fillRect(0, y, w, 2.4); K.glow(g, w / 2, y, w * 0.4, era.accent, 0.2); }
      if (full) for (const s of [-1, 1]) for (const d of [2.5, 3.7]) if (R * d < w / 2 - 20) { const x = cx + s * R * d; g.fillStyle = 'rgba(6,12,34,.72)'; g.beginPath(); g.roundRect(x - 46, h * 0.2, 92, h * 0.5, 10); g.fill(); g.strokeStyle = rgba(era.accent, 0.8); g.lineWidth = 1.6; g.stroke(); for (let i = 0; i < 9; i++) { g.fillStyle = rgba(i % 3 ? era.screen : '#ff9a5c', 0.85); g.fillRect(x - 34, h * 0.24 + i * h * 0.048, 18 + 46 * noise(i * 3 + d + s), 3.4); } }
      g.save(); g.translate(cx, cy); glow(g, 0, 0, R * 1.9, era.accent, 0.4); glow(g, 0, R * 0.1, R * 1.4, '#04081a', 0.9);
      turned(g, R * 1.26, '#dfe6fa', '#6678ac'); ring(g, R * 1.26, 2.6, '#0a1028'); turned(g, R * 1.12, '#2b3868', '#121a3c'); ring(g, R * 1.12, 2, era.accent);
      g.font = plateFont(R * 0.085, 700); g.textAlign = 'center'; g.fillStyle = '#26345f'; [2.8, 4, 5.6, 8, 11, 16, 22, 35].forEach((n, i) => { g.save(); g.rotate(-1.4 + i * 0.4); g.fillText(n, 0, -R * 1.165); g.restore(); });
      cutHole(g, round(R * 0.99)); g.restore(); topShade(g, w);
    });
    const front = () => {};
    // two rings of ticks that turn against each other while it looks for its focus
    const ticks = [[1.075, 60, 0.05, 5], [1.03, 36, 0.045, 3]].map(([r, n, l, big]) => faceOf(G, S, g => { for (let i = 0; i < n; i++) { const a = i * tau / n; line(g, [[Math.cos(a) * R * r, Math.sin(a) * R * r], [Math.cos(a) * R * (r - l * (i % big ? 0.5 : 1)), Math.sin(a) * R * (r - l * (i % big ? 0.5 : 1))]], i % big ? 'rgba(200,225,255,.75)' : era.trim, i % big ? 1.4 : 3); } }));
    return { wall, front, S, ticks };
  },
  draw(c, art, G, u) {
    const { R, era } = G, { S } = art, focus = part(u, 0, 0.3), open = part(u, 0.26, 0.7), r = open * R * 1.03, t = u * 6;
    // the blades: rays out of the corners of a closing polygon, so they always meet
    if (open < 1) {
      c.save(); round(R * 0.995)(c); c.clip(); const turn = 0.5 + focus * 0.35 + open * 1.25, V = i => { const a = turn + i * tau / BLADES; return [Math.cos(a) * r, Math.sin(a) * r]; };
      const far = (i) => { const a = turn + i * tau / BLADES + tau / BLADES / 2 + Math.PI / 2, [x, y] = V(i); return [x + Math.cos(a) * R * 2.2, y + Math.sin(a) * R * 2.2]; };
      for (let i = 0; i < BLADES; i++) {
        const A = V(i), E = far(i), D = far(i - 1), a = turn + i * tau / BLADES, m = 0.5 + 0.5 * Math.cos(a + 0.9), mid = [(E[0] + D[0]) / 2 * 1.5, (E[1] + D[1]) / 2 * 1.5];
        c.beginPath(); for (const p of [A, E, mid, D]) c.lineTo(...p); c.closePath(); c.fillStyle = fade(c, A[0], A[1], A[0] + Math.cos(a + 1.5) * R, A[1] + Math.sin(a + 1.5) * R, rgba(light(era.glass, 0.3 * m), 0.96), rgba(window.SentaiKeyTurnKit.mix('#2c4a94', '#8fb8ff', m), 0.93), rgba('#162250', 0.95)); c.fill();
        line(c, [A, E], 'rgba(6,12,40,.6)', 5); line(c, [A, E], 'rgba(235,246,255,.95)', 1.8); line(c, [[lerp(A[0], E[0], 0.06) + 3, lerp(A[1], E[1], 0.06) + 3], [lerp(A[0], E[0], 0.4) + 6, lerp(A[1], E[1], 0.4) + 6]], 'rgba(255,255,255,.35)', 3);
      }
      // light in the glass, sliding across as it focuses
      c.globalCompositeOperation = 'lighter'; glow(c, -R * 0.35 + focus * R * 0.5, -R * 0.42, R * 0.8, '#bfe0ff', 0.32 * (1 - open)); c.globalCompositeOperation = 'source-over'; c.beginPath(); c.ellipse(-R * 0.3, -R * 0.5, R * 0.42, R * 0.2, -0.6, 0, tau); c.fillStyle = `rgba(255,255,255,${0.2 * (1 - open)})`; c.fill(); c.restore();
      if (open > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 0, 0, r + R * 0.2, era.lampHot, 0.4 * Math.sin(open * Math.PI)); c.restore(); }
    }
    art.ticks.forEach((pic, i) => { c.save(); c.rotate((i ? -1 : 1) * (focus * 1.7 + open * 1.1)); put(c, pic, S); c.restore(); });
    ring(c, R * 0.995, 3, rgba(era.accent, 0.55 + 0.45 * focus)); for (let i = 0; i < 3; i++) { const a = t + i * tau / 3; c.beginPath(); c.arc(0, 0, R * 1.19, a, a + 0.5); c.lineWidth = R * 0.03; c.strokeStyle = rgba(era.trim, 0.9); c.stroke(); }
    // what hangs on it goes out with the glass
    const worn = dressed(art, G, S, art.front); c.save(); c.globalAlpha *= 1 - part(u, 0.6, 0.74); const q = 1 + open * 0.75; c.scale(q, q); put(c, worn, S); c.restore();
    if (focus > 0 && open < 1) { c.save(); c.globalCompositeOperation = 'lighter'; for (const [d, s, col] of [[0.9, 0.09, '#ff9a5c'], [0.45, 0.05, '#7fe6ff'], [-0.5, 0.14, '#8f9bff'], [-0.95, 0.07, '#ffd9a0']]) glow(c, d * R * 0.8 * (1 - focus * 0.4), -d * R * 0.5, R * s * 2.4, col, 0.55 * Math.sin(focus * Math.PI)); c.restore(); }
  },
};

// ---------- 4: the blast doors ----------
const TEETH = [[-1.06, 0.16], [-0.62, 0.16], [-0.48, -0.16], [-0.36, -0.16]]; // where the seam steps, from the top down to the lock
const seam = R => { const up = TEETH.map(([y, x]) => [x * R, y * R]), down = [...TEETH].reverse().map(([y, x]) => [-x * R, -y * R]); return [...up, ...down]; };
const blast = {
  art(G) {
    const { w, h, cx, cy, R, era, full } = G, S = 2.6 * R, box = k => g => { g.beginPath(); g.roundRect(-R * k, -R * k, 2 * R * k, 2 * R * k, R * 0.26); };
    const wall = wallOf(G, g => {
      const cols = Math.max(4, Math.round(w / (full ? 160 : 110))); for (let i = 0; i < cols; i++) for (let j = 0; j < 3; j++) panel(g, era, i * w / cols, j * h / 3, w / cols, h / 3, i * 5 + j * 11 + 3, -0.04);
      hazard(g, 0, h - 18, w, 18, era.floorLine);
      if (full) for (const s of [-1, 1]) for (const d of [2.4, 3.5]) if (R * d < w / 2 - 20) { const x = cx + s * R * d; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 25, 0, 56, h); g.fillStyle = fade(g, x - 27, 0, x + 27, 0, '#ffffff', '#cfd8de', '#7d8a94'); g.fillRect(x - 27, 0, 54, h); for (const y of [0.24, 0.62]) { g.fillStyle = era.trim; g.fillRect(x - 31, h * y, 62, 22); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x - 31, h * y, 62, 4); } g.fillStyle = rgba(era.lamp, 0.95); g.fillRect(x - 3, h * 0.34, 6, h * 0.24); K.glow(g, x, h * 0.46, 60, era.lamp, 0.5); }
      g.save(); g.translate(cx, cy); glow(g, 0, R * 0.1, R * 1.8, '#000000', 0.55);
      box(1.24)(g); g.fillStyle = fade(g, -R, -R, R, R, '#ffffff', '#c3ced5', '#7d8a94'); g.fill(); g.lineWidth = 2.6; g.strokeStyle = '#1d262d'; g.stroke(); g.save(); box(1.13)(g); g.clip(); hazard(g, -R * 1.2, -R * 1.2, R * 2.4, R * 2.4, era.floorLine, '#1b1a18', R * 0.34); g.restore(); box(1.05)(g); g.fillStyle = '#12181d'; g.fill(); cutHole(g, box(0.985)); g.restore(); topShade(g, w);
    });
    const half = (g, s, cols, mark) => { // one leaf, the left (-1) or the right (1), with its stepped edge
      const E = seam(R), P = [[s * R * 1.1, -R * 1.06], ...E.map(p => [p[0], p[1]]), [s * R * 1.1, R * 1.06]]; g.save(); shape(P)(g); g.clip(); g.fillStyle = fade(g, 0, -R, 0, R, ...cols); g.fillRect(-R * 1.1, -R * 1.1, R * 2.2, R * 2.2);
      for (const y of [-0.66, -0.3, 0.3, 0.66]) { g.fillStyle = 'rgba(20,34,44,.35)'; g.fillRect(-R * 1.1, y * R, R * 2.2, 2.4); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-R * 1.1, y * R + 2.4, R * 2.2, 1.4); } mark(g, s); g.restore();
      line(g, E, 'rgba(10,18,24,.9)', 5); line(g, E.map(([x, y]) => [x + s * 3, y]), 'rgba(255,255,255,.75)', 1.8);
    };
    const paint = (g, s) => { for (let i = 0; i < 3; i++) poly(g, [[s * R * (0.98 - i * 0.2), -R * 0.95], [s * R * (0.86 - i * 0.2), -R * 0.95], [s * R * (0.5 - i * 0.2), 0], [s * R * (0.86 - i * 0.2), R * 0.95], [s * R * (0.98 - i * 0.2), R * 0.95], [s * R * (0.62 - i * 0.2), 0]], i === 1 ? rgba(era.trim, 0.95) : rgba('#5c6b76', 0.3)); for (const y of [-0.82, 0.82]) rivet(g, s * R * 0.9, y * R, R * 0.03, '#aab6be'); };
    const left = g => half(g, -1, ['#ffffff', '#dbe4e9', '#a4b1ba'], paint), right = faceOf(G, S, g => half(g, 1, ['#ffffff', '#dbe4e9', '#a4b1ba'], paint));
    // behind them, a pair that goes up and down
    const inner = [-1, 1].map(s => faceOf(G, S, g => { const e = [[-1.1, 0], [-0.5, 0], [-0.3, 0.2], [0.3, 0.2], [0.5, 0], [1.1, 0]].map(([x, y]) => [x * R, y * R]); g.save(); shape([[-R * 1.1, s * R * 1.1], ...e, [R * 1.1, s * R * 1.1]])(g); g.clip(); g.fillStyle = fade(g, 0, -R, 0, R, '#3b4a55', '#5f717d', '#2b363e'); g.fillRect(-R * 1.1, -R * 1.1, R * 2.2, R * 2.2); for (let i = -4; i <= 4; i++) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(i * R * 0.24 - 2, -R * 1.1, 4, R * 2.2); } g.restore(); g.save(); g.lineWidth = R * 0.09; g.strokeStyle = era.floorLine; g.beginPath(); e.forEach(([x, y]) => g.lineTo(x, y + s * R * 0.05)); g.stroke(); g.setLineDash([R * 0.1, R * 0.1]); g.strokeStyle = '#1b1a18'; g.stroke(); g.restore(); }));
    const core = faceOf(G, R, g => { const r = R * 0.34; disc(g, 2, 4, r, 'rgba(0,0,0,.45)'); turned(g, r, '#f4f8fa', '#8a98a3'); ring(g, r, 2.4, '#1d262d'); turned(g, r * 0.78, '#3b4a55', '#1d262d'); for (let i = 0; i < 2; i++) { g.save(); g.rotate(i * Math.PI); g.fillStyle = era.trim; g.fillRect(-r * 0.15, -r * 0.94, r * 0.3, r * 0.62); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-r * 0.15, -r * 0.94, r * 0.08, r * 0.62); g.restore(); } disc(g, 0, 0, r * 0.3, '#12181d'); });
    return { wall, front: left, S, right, inner, core, box };
  },
  draw(c, art, G, u) {
    const { R, era, cy, full } = G, { S } = art, pins = part(u, 0.02, 0.14), turn = part(u, 0.1, 0.27), wide = part(u, 0.28, 0.56), next = part(u, 0.46, 0.72);
    if (next < 1) { c.save(); art.box(0.985)(c); c.clip(); art.inner.forEach((pic, i) => { c.save(); c.translate(0, (i ? 1 : -1) * next * R * 1.32); put(c, pic, S); c.restore(); }); c.fillStyle = `rgba(0,0,0,${0.35 * (1 - wide)})`; c.fillRect(-R, -R, 2 * R, 2 * R); c.restore(); }
    if (wide < 1) {
      c.save(); art.box(0.985)(c); c.clip(); const d = wide * R * 1.3; c.save(); c.translate(d, 0); put(c, art.right, S); c.restore(); c.save(); c.translate(-d, 0); const worn = dressed(art, G, S, art.front); put(c, worn, S);
      c.save(); c.rotate(turn * Math.PI / 2); put(c, art.core, R); c.restore(); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 0, 0, R * 0.3, turn >= 1 ? '#7be79a' : '#ff5a4a', 0.75); c.restore(); disc(c, 0, 0, R * 0.05, turn >= 1 ? '#d8ffe4' : '#ffd8d2'); c.restore(); c.restore();
    }
    // four clamps let go, steam comes off the seam, and the beacons turn while anything moves
    for (const [x, y] of [[-0.5, -1], [0.5, -1], [-0.5, 1], [0.5, 1]]) { const q = pins * R * 0.16; c.save(); c.translate(x * R, y * R * 1.02 + y * q); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-R * 0.1 + 3, -R * 0.1 + 4, R * 0.2, R * 0.2); c.fillStyle = fade(c, -R * 0.1, 0, R * 0.1, 0, '#ffe08a', era.floorLine, '#8a5a10'); c.fillRect(-R * 0.1, -R * 0.1, R * 0.2, R * 0.2); c.strokeStyle = '#1b1a18'; c.lineWidth = 2; c.strokeRect(-R * 0.1, -R * 0.1, R * 0.2, R * 0.2); disc(c, 0, 0, R * 0.045, '#1d262d'); c.restore(); }
    for (let i = 0; i < 14; i++) { const v = G.closing ? 1 - lin(u, 0.02 * (i % 5), 0.28 + 0.02 * (i % 5)) : lin(u, 0.24 + 0.02 * (i % 5), 0.52 + 0.02 * (i % 5)); if (v <= 0 || v >= 1) continue; const s = i % 2 ? 1 : -1, y = (noise(i * 3) - 0.5) * R * 1.8; glow(c, s * R * (0.1 + 0.9 * v), y - R * 0.3 * v, R * (0.14 + 0.3 * v), '#ffffff', 0.4 * (1 - v)); }
    for (const s of [-1, 1]) { const x = s * R * 0.98, y = -cy + (full ? 40 : 38), on = u > 0 && u < 0.76, a = u * 26 + (s > 0 ? Math.PI : 0); c.fillStyle = '#1d262d'; c.fillRect(x - 13, y + 7, 26, 7); disc(c, x, y, 10, on ? '#ffb02e' : '#7a5a24', '#1d262d', 1.6); if (on) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y, R * 0.36, '#ffb02e', 0.5); for (const q of [0, Math.PI]) { const l = R * 0.95 * Math.cos(a + q); poly(c, [[x, y - 2], [x + l, y - R * 0.13], [x + l, y + R * 0.13], [x, y + 2]], rgba('#ffc86a', 0.2 * Math.abs(Math.cos(a)))); } c.restore(); } }
  },
};
export const DOORS = [slab, null, plate, lens, blast];
