// The wings: every tenth finished season adds one to the base (Axel's pick, 2026-12-20). A launch bay with its rocket, a
// radar tower, a sky dock with the carrier moored at it, and a command crown on the roof. They stand on the same ground
// as the sheds and rise past the roof, so a phone, which only sees the sky over the roof, still sees them grow. Until a
// wing opens, its scaffolding climbs one storey per finished season. js/base/remodel.js shows the building of one.
import { clamp, lerp, tau, noise, rgba, light, deep, fade, line, poly, disc, glow, frac, floorOf } from './engine.js';
import { models, once, crew, stand, tower, girder, hazard, pipe, lampStrip, catwalk, rivet, plateFont, flatFont, putCrew, FRAME } from './props.js';

export const WINGS = [
  { name: 'Launch bay', line: 'The rocket is on the pad' },
  { name: 'Radar tower', line: 'Nothing gets near unseen' },
  { name: 'Sky dock', line: 'The carrier has a berth' },
  { name: 'Command crown', line: 'The base is complete' },
];
export const EVERY = 10;
export const wingCount = done => Math.min(WINGS.length, Math.floor(done / EVERY));
// Seasons the building has been told about: a new wing waits for its opening before it is on the page.
const grown = e => e.state.grown ?? e.state.done ?? 0;
const GOLD = ['#fff3bd', '#e9b43f', '#8f5f12'];

// Where a wing stands and how far it clears the roof. sx, a: the place its top should have in the window when the page
// is at its very top, from the middle and up from the roof; the depth does the rest.
export function placeWings(e) {
  return e.keep('wings', () => {
    const roof = floorOf('roof'), hangar = floorOf('hangar'), m = innerHeight / 2 - (roof.top + roof.e.fy), half = e.W / 2, gap = half - e.open - 30;
    const T = hangar.top + hangar.e.fy + hangar.e.rise - roof.top - roof.e.fy, side = e.full ? Math.min(half - 104, e.open + 30 + gap / 2) : 0;
    const put = (sx, a, z, size) => { const s = e.s(z); return { x: sx / s, z, size: size / s, up: (m + a) / s - m, T }; };
    const sky = roof.e.fy - (e.full ? 128 : 108); // the clear sky between the header and the roof
    return e.full
      ? [put(side, sky + (gap > 120 ? 90 : -6), 450, 0.72), put(-side, sky + (gap > 120 ? 60 : -14), 450, 0.72), put(e.open * 0.5, sky * 0.62, 900, 0.62), put(0, sky - 8, 300, 0.62)]
      : [put(half - 32, sky - 2, 450, 0.3), put(-52, sky - 8, 450, 0.3), put(104, sky * 0.64, 900, 0.27), put(36, sky - 14, 300, 0.27)];
  });
}

// ---------- shapes ----------
// An upright round thing, r0 wide at y0 and r1 at y1 (y0 below y1), lit from the left.
function drum(g, x, y0, r0, y1, r1, col) {
  poly(g, [[x - r0, y0], [x - r1, y1], [x + r1, y1], [x + r0, y0]], (() => { const f = g.createLinearGradient(x - Math.max(r0, r1), 0, x + Math.max(r0, r1), 0); [[0, deep(col, 0.35)], [0.16, light(col, 0.1)], [0.34, light(col, 0.55)], [0.52, col], [0.82, deep(col, 0.42)], [0.94, deep(col, 0.55)], [1, deep(col, 0.3)]].forEach(q => f.addColorStop(...q)); return f; })());
}
const seam = (g, x, y, r, a = 0.35) => { line(g, [[x - r, y], [x + r, y]], `rgba(0,0,0,${a})`, 1.6); line(g, [[x - r, y + 1.6], [x + r, y + 1.6]], 'rgba(255,255,255,.28)', 1); };
function windows(g, x0, x1, y, h, n, era) {
  g.fillStyle = '#10161e'; g.fillRect(x0 - 3, y - 3, x1 - x0 + 6, h + 6);
  for (let i = 0; i < n; i++) { const w = (x1 - x0) / n; g.fillStyle = fade(g, 0, y, 0, y + h, era.lampHot, era.lamp, deep(era.lamp, 0.35)); g.fillRect(x0 + i * w + 1.5, y, w - 3, h); }
}
function chevron(g, x, y, w, h, col = GOLD) {
  poly(g, [[-1, -0.55], [0, 0.02], [1, -0.55], [0.66, 0.2], [0, 0.78], [-0.66, 0.2]].map(([a, b]) => [x + a * w, y + b * h]), fade(g, x - w, y - h, x + w, y + h, ...col), 'rgba(60,30,0,.7)', Math.max(1, w * 0.04));
  poly(g, [[-0.9, -0.42], [0, 0.12], [0.9, -0.42], [0.78, -0.24], [0, 0.3], [-0.78, -0.24]].map(([a, b]) => [x + a * w, y + b * h]), 'rgba(255,255,255,.42)');
}

// ---------- the four wings, as painted fronts ----------
// Ground at 0, the roof's height at -T, the top at -(T + up); k is the size of everything across.
function launchBay(g, era, T, up, k) {
  const H = T + up, u = q => q * k, x = u(-34), R = u(50), pad = u(74), body = H - pad, y = f => -(pad + body * f), wh = '#eef0ea', gx = u(56), gw = u(62);
  // the gantry behind, one deck per storey
  tower(g, gx, -H + u(70), gw, -u(20), era.trim, gw * 0.95);
  for (let yy = -u(170), i = 0; yy > -H + u(120); yy -= u(150), i++) {
    catwalk(g, gx - u(12), gx + gw + u(20), yy, era, u(20)); lampStrip(g, gx + gw * 0.5, yy + u(20), u(26), era, u(4));
    if (i % 2) { g.fillStyle = fade(g, 0, yy - u(32), 0, yy - u(18), light(era.steel, 0.4), deep(era.steel, 0.4)); g.fillRect(x + R * 0.9, yy - u(32), gx - x - R * 0.7, u(12)); hazard(g, x + R * 0.9, yy - u(22), gx - x - R * 0.7, u(4), era.floorLine); }
  }
  poly(g, [[gx - u(8), -H + u(70)], [gx + gw + u(8), -H + u(70)], [gx + gw * 0.62, -H + u(30)], [gx + gw * 0.38, -H + u(30)]], fade(g, 0, -H + u(30), 0, -H + u(70), light(era.trim, 0.3), deep(era.trim, 0.3))); line(g, [[gx + gw / 2, -H + u(30)], [gx + gw / 2, -H - u(4)]], light(era.steel, 0.2), u(4));
  // a crane arm on top, over the nose
  girder(g, x - u(40), -H + u(86), gx + u(6), u(16), era.floorLine, u(18));
  // the rocket: engines, boosters, two stages, the nose
  for (const q of [-0.6, 0, 0.6]) drum(g, x + R * q, -pad + u(26), u(15), -pad - u(8), u(9), '#59626c');
  const s1 = y(0.5), s2 = y(0.83);
  drum(g, x, -pad, R, s1, R, wh); drum(g, x, s1 - u(34), R * 0.8, s2, R * 0.8, wh); drum(g, x, s1, R, s1 - u(34), R * 0.8, '#30363e');
  const nose = (a, r, y0, y1, col) => { for (let i = 0; i < 26; i++) { const p = i / 26, q = (i + 1) / 26, f = v => r * Math.sqrt(1 - v * v); drum(g, a, lerp(y0, y1, p) + 0.7, f(p), lerp(y0, y1, q), f(q), col); } };
  nose(x, R * 0.8, s2, y(0.965), wh); nose(x, R * 0.62, lerp(s2, y(0.965), 0.42), y(0.965) + 0.5, era.trim); line(g, [[x, y(0.96)], [x, y(1)]], '#cfd6dc', u(4)); disc(g, x, y(1), u(5), era.floorLine);
  for (const [a, b, col] of [[0.02, 0.045, era.trim], [0.36, 0.42, '#2c5fae'], [0.42, 0.44, '#ffcb42'], [0.47, 0.5, '#30363e']]) drum(g, x, y(a), R, y(b), R, col);
  for (const [a, b, col] of [[0.6, 0.63, era.trim], [0.79, 0.83, '#ffcb42']]) drum(g, x, y(a), R * 0.8, y(b), R * 0.8, col);
  for (let f = 0.03; f < 0.8; f += 0.045) seam(g, x, y(f), f < 0.5 ? R : R * 0.8, 0.22);
  // black and white quarters, the way real ones are marked
  for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(24,28,34,.85)'; g.fillRect(x - R * 0.8 + (i % 2) * R * 0.8, y(0.65 + i * 0.018), R * 0.8, body * 0.018); }
  for (const s of [-1, 1]) { const bx = x + s * R * 1.16, r = u(23), top = y(0.33); drum(g, bx, -pad, r, top, r, '#e6e9e4'); nose(bx, r, top, top - u(74), era.trim); drum(g, bx, -pad + u(20), u(13), -pad, u(10), '#59626c'); for (let f = 0.04; f < 0.33; f += 0.05) seam(g, bx, y(f), r, 0.25); drum(g, bx, y(0.05), r, y(0.075), r, era.trim); for (const f of [0.08, 0.28]) { g.fillStyle = '#39414a'; g.fillRect(bx - s * r - u(6), y(f), u(12), u(10)); } }
  poly(g, [[x - R * 1.6, -pad], [x - R * 1.16, -pad], [x - R * 1.16, -pad - u(80)]], era.trim); poly(g, [[x + R * 1.6, -pad], [x + R * 1.16, -pad], [x + R * 1.16, -pad - u(80)]], deep(era.trim, 0.35));
  chevron(g, x, y(0.555), R * 0.52, u(44)); g.save(); g.translate(x + R * 0.34, y(0.06)); g.rotate(-Math.PI / 2); g.font = flatFont(R * 0.92); g.fillStyle = 'rgba(28,32,40,.9)'; const word = 'SENTAI HQ'; let size = R * 0.92; while (g.measureText(word).width > body * 0.27 && size > 6) g.font = flatFont(size -= 1); g.fillText(word, 0, 0); g.restore();
  // the launch table and its flame pit
  g.fillStyle = fade(g, 0, -pad, 0, 0, light(era.concrete, 0.2), era.concrete, era.concreteDeep); poly(g, [[u(-150), 0], [u(-128), -u(48)], [u(136), -u(48)], [u(156), 0]], g.fillStyle); poly(g, [[x - u(40), 0], [x - u(30), -u(44)], [x + u(30), -u(44)], [x + u(40), 0]], '#0d0f13');
  hazard(g, u(-128), -u(52), u(264), u(9), era.floorLine); for (let i = 0; i < 5; i++) { const q = u(-112 + i * 56); if (Math.abs(q - x) < u(40)) continue; lampStrip(g, q, -u(34), u(20), era, u(4)); }
}
function radarTower(g, era, T, up, k) {
  const H = T + up, u = q => q * k, deck = -H + u(250), r = y => lerp(u(64), u(38), clamp(-y / (H - u(250)), 0, 1)), col = light(era.wall, 0.18);
  drum(g, 0, 0, r(0), deck, r(deck), col);
  for (let y = -u(70), i = 0; y > deck; y -= u(58), i++) { seam(g, 0, y, r(y)); if (i % 5 === 2) windows(g, -r(y) * 0.62, r(y) * 0.5, y - u(38), u(22), 4, era); else if (i % 5 === 4) drum(g, 0, y - u(8), r(y) + 1, y - u(26), r(y) + 1, i % 2 ? era.trim : '#ffcb42'); }
  pipe(g, [[r(0) * 0.8, -u(30)], [r(deck) * 0.8, deck]], u(4), era.steel);
  // ring decks
  for (let y = -u(300); y > deck + u(120); y -= u(300)) { const w = r(y) + u(34); poly(g, [[-r(y), y + u(34)], [-w, y], [w, y], [r(y), y + u(34)]], fade(g, -w, 0, w, 0, light(era.steel, 0.3), era.steel, deep(era.steel, 0.5))); catwalk(g, -w, w, y - u(8), era, u(20)); }
  // the saucer: a sloped skirt, a ring of windows, a rim of light
  const w = u(128);
  poly(g, [[-r(deck), deck + u(56)], [-w * 0.94, deck], [w * 0.94, deck], [r(deck), deck + u(56)]], fade(g, -w, 0, w, 0, light(era.steel, 0.35), era.steel, deep(era.steel, 0.55)));
  drum(g, 0, deck, w, deck - u(16), w, era.trim); windows(g, -w * 0.94, w * 0.94, deck - u(48), u(30), 14, era); drum(g, 0, deck - u(50), w, deck - u(62), w * 0.92, light(era.steel, 0.25));
  glow(g, 0, deck - u(34), w * 1.5, era.lamp, 0.35);
  // the radome, in its triangles
  const cy = deck - u(112), R = u(76); g.save(); g.beginPath(); g.arc(0, cy, R, 0, tau); g.rect(-w, deck - u(62), 0, 0); g.clip(); const f = g.createRadialGradient(-R * 0.4, cy - R * 0.45, R * 0.1, 0, cy, R * 1.05); [[0, '#ffffff'], [0.45, '#dfe6ea'], [0.8, '#93a1ac'], [1, '#5b6873']].forEach(q => f.addColorStop(...q)); g.fillStyle = f; g.fillRect(-R, cy - R, 2 * R, 2 * R);
  for (let i = -4; i <= 4; i++) { const yy = cy + i * R / 4.6; line(g, [[-R, yy], [R, yy]], 'rgba(40,56,70,.3)', 1.3); for (let j = -5; j <= 5; j++) { const xx = (j + (i & 1) / 2) * R / 4; line(g, [[xx, yy], [xx + R / 8, yy + R / 4.6], [xx - R / 8, yy + R / 4.6], [xx, yy]], 'rgba(40,56,70,.26)', 1.1); } } g.restore();
  poly(g, [[-R * 0.72, deck - u(62)], [-R * 0.62, deck - u(76)], [R * 0.62, deck - u(76)], [R * 0.72, deck - u(62)]], deep(era.steel, 0.2));
  line(g, [[0, cy - R], [0, cy - R - u(34)]], era.steel, u(6));
  // the entrance block
  g.fillStyle = fade(g, 0, -u(150), 0, 0, light(era.wall, 0.3), era.wall, deep(era.wall, 0.4)); g.fillRect(-u(140), -u(150), u(280), u(150)); hazard(g, -u(146), -u(158), u(292), u(9), era.floorLine);
  windows(g, -u(120), u(120), -u(134), u(20), 9, era); for (const q of [-78, 0, 78]) { g.fillStyle = fade(g, 0, -u(88), 0, 0, light(era.steel, 0.3), deep(era.steel, 0.4)); g.fillRect(u(q - 30), -u(88), u(60), u(88)); for (let y = -84; y < 0; y += 10) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(u(q - 30), u(y), u(60), u(2.6)); } }
}
// On the roof: the mooring mast (sky dock) and the crown.
function mooringMast(g, era, h, k) {
  const u = q => q * k; tower(g, -u(15), -h, u(30), 0, era.trim, u(30)); catwalk(g, -u(44), u(44), -h, era, u(20)); girder(g, 0, -h - u(24), u(150), u(17), era.floorLine, u(18)); poly(g, [[-u(14), -h - u(8)], [0, -h - u(60)], [u(14), -h - u(8)]], era.trim); line(g, [[0, -h - u(56)], [u(146), -h - u(20)]], '#dfe5ea', u(2)); disc(g, 0, -h - u(62), u(5), '#ff5a3c');
}
function crown(g, era, h, k) {
  const u = q => q * k, w = u(300), y = f => -h * f;
  // the stepped hall
  for (const [a, b, r] of [[0, 0.2, 1], [0.2, 0.36, 0.76]]) { g.fillStyle = fade(g, -w * r, 0, w * r, 0, light(era.wall, 0.45), light(era.wall, 0.12), deep(era.wall, 0.3)); poly(g, [[-w * r, y(a)], [-w * r * 0.96, y(b)], [w * r * 0.96, y(b)], [w * r, y(a)]], g.fillStyle); g.fillStyle = fade(g, 0, y(b) - u(9), 0, y(b), ...GOLD); g.fillRect(-w * r * 0.99, y(b) - u(4), w * r * 1.98, u(9)); windows(g, -w * r * 0.88, w * r * 0.88, y(b) + u(16), h * (b - a) - u(28), Math.round(22 * r), era); }
  // two great wings of plate, swept up like a crest, gold at the edge
  for (const s of [-1, 1]) for (let i = 3; i >= 0; i--) { const a = 0.32 + i * 0.2, tip = [s * w * (0.52 + i * 0.17), y(0.98 - i * 0.12)], q = [[s * w * (0.12 + i * 0.09), y(0.34)], [s * w * (a - 0.02), y(0.62 - i * 0.05)], tip, [s * w * (a + 0.13), y(0.42)], [s * w * (0.2 + i * 0.13), y(0.34)]]; poly(g, q, fade(g, 0, y(0.95), 0, y(0.34), light(era.trim, 0.35 - i * 0.05), era.trim, deep(era.trim, 0.45)), 'rgba(0,0,0,.6)', u(2)); line(g, [q[0], q[1], tip], GOLD[1], u(6)); line(g, [q[0], q[1], tip], GOLD[0], u(2)); }
  // the keep between them, with the emblem
  poly(g, [[-w * 0.2, y(0.36)], [-w * 0.15, y(0.8)], [w * 0.15, y(0.8)], [w * 0.2, y(0.36)]], fade(g, -w * 0.2, 0, w * 0.2, 0, light(era.steel, 0.5), light(era.steel, 0.1), deep(era.steel, 0.45)), 'rgba(0,0,0,.55)', u(2)); windows(g, -w * 0.135, w * 0.135, y(0.77), h * 0.07, 5, era);
  chevron(g, 0, y(0.52), w * 0.15, h * 0.2); poly(g, [[-w * 0.17, y(0.8)], [-w * 0.06, y(0.88)], [w * 0.06, y(0.88)], [w * 0.17, y(0.8)]], fade(g, 0, y(0.88), 0, y(0.8), ...GOLD)); poly(g, [[-w * 0.03, y(0.88)], [0, y(1)], [w * 0.03, y(0.88)]], fade(g, 0, y(1), 0, y(0.88), GOLD[0], GOLD[1]));
}
// The carrier: a long hull with a flight deck, a bridge, fins and four engine pods. Nose to the left, 640 by 230.
function carrier(g, era) {
  const wh = '#e9edf0', hull = [[-320, 6], [-286, -22], [-150, -40], [180, -44], [292, -30], [318, 4], [276, 34], [120, 56], [-140, 52], [-270, 30]];
  poly(g, [[150, -40], [236, -132], [290, -132], [276, -34]], fade(g, 0, -132, 0, -30, light(era.trim, 0.3), era.trim, deep(era.trim, 0.3)), 'rgba(0,0,0,.6)', 2.4); chevron(g, 246, -92, 20, 22);
  poly(g, hull, fade(g, 0, -44, 0, 56, '#ffffff', wh, '#a9b5c0', '#5d6a76'), 'rgba(0,0,0,.65)', 2.6);
  poly(g, [[-300, 14], [306, 10], [276, 34], [120, 56], [-140, 52], [-270, 30]], fade(g, 0, 10, 0, 56, era.trim, deep(era.trim, 0.45))); line(g, [[-302, 11], [308, 7]], '#ffcb42', 5);
  g.fillStyle = '#2b323a'; g.fillRect(-256, -48, 420, 9); hazard(g, -256, -42, 420, 5, era.floorLine);
  poly(g, [[-60, -46], [-46, -92], [58, -96], [92, -46]], fade(g, 0, -96, 0, -46, '#ffffff', '#b8c3cc'), 'rgba(0,0,0,.6)', 2); windows(g, -40, 58, -86, 13, 8, era); windows(g, -44, 72, -66, 8, 10, era); line(g, [[20, -96], [20, -140]], '#8f9aa5', 4); line(g, [[4, -122], [36, -122]], '#8f9aa5', 3); disc(g, 20, -140, 5, '#ff5a3c');
  for (let i = 0; i < 16; i++) { if (i > 2 && i < 12) continue; g.fillStyle = i % 5 ? era.lampHot : '#26303a'; g.beginPath(); g.arc(-236 + i * 32, -10, 5.4, 0, tau); g.fill(); }
  g.font = plateFont(34); g.fillStyle = '#20262e'; g.fillText('SENTAI CARRIER', -118, 6 - 20 + 6);
  for (const [x, y, k] of [[-170, 62, 1], [160, 64, 1]]) { poly(g, [[x - 14, y - 22], [x + 14, y - 22], [x + 20, y], [x - 20, y]], '#4b555f'); drum(g, x, y + 34, 32 * k, y - 2, 40 * k, '#8b96a1'); drum(g, x, y + 8, 41 * k, y - 2, 41 * k, era.floorLine); g.fillStyle = '#12161b'; g.fillRect(x - 31, y + 32, 62, 5); }
  for (let i = 0; i < 9; i++) line(g, [[-270 + i * 66, -30 + (i % 2) * 6], [-262 + i * 66, 44]], 'rgba(0,0,0,.16)', 1.6);
}

// ---------- in place ----------
const PAINT = [launchBay, radarTower];
// Wing i of the two that stand on the ground, built up to the share u of its height; drop: how far above its place the
// top section still hangs. from: nothing below this height is painted (a phone only sees what clears the roof).
export function standing(c, e, era, i, p, gy, { u = 1, drop = 0, from = 0, crisp = 1 } = {}) {
  const w = 170 * p.size, H = p.T + p.up, name = 'wing' + i + era.name + Math.round(H) + Math.round(p.size * 100), box = [p.x - w, from, p.x + w, H + 12], paint = g => { g.translate(p.x, 0); PAINT[i](g, era, p.T, p.up, p.size); };
  if (u >= 1) { e.layer(c, name, p.z, box, paint, { shared: true, dy: gy, crisp }); return; }
  const cut = (a, b, d) => { if (b <= a) return; const y1 = e.Y(gy + H * b, p.z), y0 = e.Y(gy + H * a, p.z), x = e.X(p.x, p.z), s = e.s(p.z); c.save(); c.translate(0, -d * s); c.beginPath(); c.rect(x - w * s, y1, 2 * w * s, y0 - y1); c.clip(); e.layer(c, name, p.z, box, paint, { shared: true, dy: gy, crisp }); c.restore(); };
  const n = 8, k = Math.min(n - 1, Math.floor(u * n));
  cut(0, k / n, 0); if (u < 1) cut(k / n, (k + 1) / n, drop);
}
// What moves on them: the dish going round, the lamps breathing, the rocket's cold breath.
export function standingLive(c, e, era, i, p, gy, L) {
  const M = models(), at = (x, h) => e.at(p.x + x * p.size, gy + h, p.z), s = p.size * e.s(p.z), H = p.T + p.up, breathe = q => e.still ? 0.6 : 0.45 + 0.35 * Math.sin(e.t * 1.1 + q);
  if (i === 0) {
    const top = at(87, H + 4 * p.size); glow(c, top[0], top[1], 40 * s, '#ff5a3c', breathe(0)); disc(c, top[0], top[1], 4 * s, '#ffd0c0');
    for (let q = 0; q < 9; q++) { const v = frac(e.t * 0.09 + q / 9), a = at(-34 + (q % 2 ? 1 : -1) * (50 + 60 * v), 74 * p.size + (p.T * 0.02) + 34 * p.size * v), b = at(-34 + 44, p.T + p.up * 0.35); disc(c, a[0], a[1], (14 + 34 * v) * s, rgba('#ffffff', 0.16 * Math.sin(v * Math.PI))); if (q < 5) disc(c, b[0] + 46 * v * s, b[1] + (18 * v) * s, (5 + 15 * v) * s, rgba('#ffffff', 0.3 * Math.sin(v * Math.PI))); }
  } else {
    const cy = H - 250 * p.size + 112 * p.size + 76 * p.size + 34 * p.size, a = e.t * 0.9, bar = once('bar' + era.name, () => { const r = M.mats.paint(era.trim), st = M.mats.metal('#9aa6b0'); return M.join(M.move(M.block(150, 26, 10, r, { bevel: 3 }), { at: [0, 6, 0] }), M.move(M.block(16, 12, 16, st, { bevel: 2 }), { at: [0, -4, 0] }), M.move(M.block(130, 4, 12, M.mats.paint('#ffcb42')), { at: [0, 32, 0] })); });
    M.draw(c, e.P, bar, { at: [p.x, gy + cy, p.z], turn: [0, a, 0], scale: p.size }, L, { seam: 0.6 });
    // one soft beam sweeping round with the bar
    const q = Math.cos(a), o = at(0, cy + 16 * p.size); c.save(); c.globalCompositeOperation = 'lighter'; const l = 420 * s * q; if (Math.abs(q) > 0.05) poly(c, [[o[0], o[1] - 2], [o[0] + l, o[1] - 46 * s], [o[0] + l, o[1] + 40 * s], [o[0], o[1] + 2]], fade(c, o[0], 0, o[0] + l, 0, rgba(era.lamp, 0.34 * Math.abs(q)), rgba(era.lamp, 0))); c.restore();
  }
}
export function carrierAt(c, e, era, x, y, z, size, crisp = 1) {
  const bob = e.still ? 0 : 7 * Math.sin(e.t * 0.5), sway = e.still ? 0 : 5 * Math.sin(e.t * 0.31), s = e.s(z) * size, X = e.X(x + sway, z), Y = e.Y(y + bob, z);
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const q of [-170, 160]) { const a = e.still ? 0.8 : 0.72 + 0.14 * Math.sin(e.t * 2.3 + q); poly(c, [[X + (q - 26) * s, Y + 98 * s], [X + (q + 26) * s, Y + 98 * s], [X + (q + 9) * s, Y + 190 * s], [X + (q - 9) * s, Y + 190 * s]], fade(c, 0, Y + 98 * s, 0, Y + 190 * s, rgba('#ffffff', 0.85 * a), rgba(era.lamp, 0.5 * a), rgba(era.lamp, 0))); glow(c, X + q * s, Y + 104 * s, 62 * s, era.lamp, 0.55 * a); }
  c.restore();
  const w = 330 * size, h = 150 * size; e.layer(c, 'carrier' + era.name + Math.round(size * 100), z, [x - w, -h * 0.72, x + w, h], g => { g.translate(x, 0); g.scale(size, size); carrier(g, era); }, { shared: true, dx: sway, dy: y + bob, crisp });
}
// The mast and the crown on the roof; h: their height there.
export function mastAt(c, e, era, x, z, h, size, { crisp = 1, y = 0 } = {}) { e.layer(c, 'mast3' + era.name + Math.round(h), z, [x - 60 * size, -4, x + 170 * size, h + 80 * size], g => { g.translate(x, 0); mooringMast(g, era, h, size); }, { shared: true, crisp, dy: y }); }
export function crownAt(c, e, era, x, z, h, size, { crisp = 1, y = 0, u = 1, drop = 0 } = {}) {
  const w = 320 * size, name = 'crown' + era.name + Math.round(h), paint = g => { g.translate(x, 0); crown(g, era, h, size); }, box = [x - w, -4, x + w, h + 14], s = e.s(z), n = 4, k = Math.min(n - 1, Math.floor(u * n));
  const cut = (a, b, d) => { if (b <= a) return; const q = e.Y(y + h * b + (b === 1 ? 14 : 0), z), r = e.Y(y + h * a - (a ? 0 : 4), z); c.save(); c.translate(0, -d * s); c.beginPath(); c.rect(e.X(x - w, z), q, 2 * w * s, r - q); c.clip(); e.layer(c, name, z, box, paint, { shared: true, crisp, dy: y }); c.restore(); };
  if (u >= 1) e.layer(c, name, z, box, paint, { shared: true, crisp, dy: y }); else { cut(0, k / n, 0); cut(k / n, (k + 1) / n, drop); }
  if (u < 1) return;
  // a halo turning slowly round the spire
  const [X, Y] = e.at(x, y + h * 0.93, z), R = 92 * size * s; c.save(); c.globalCompositeOperation = 'lighter'; glow(c, X, Y, R * 1.7, '#ffd98a', e.still ? 0.4 : 0.36 + 0.1 * Math.sin(e.t * 0.8)); c.restore();
  c.save(); c.translate(X, Y); c.scale(1, 0.24); c.lineWidth = 9 * size * s; c.strokeStyle = GOLD[2]; c.beginPath(); c.arc(0, 0, R, 0, tau); c.stroke(); c.lineWidth = 5 * size * s; c.strokeStyle = GOLD[1]; c.beginPath(); c.arc(0, 0, R, 0, tau); c.stroke(); c.strokeStyle = '#fff8dc'; for (let i = 0; i < 3; i++) { const a = e.t * 0.5 + i * tau / 3; c.beginPath(); c.arc(0, 0, R, a, a + 0.5); c.stroke(); } c.restore();
}
// A wing that isn't there yet: a lattice of scaffolding as high as the seasons finished since the last one.
export function scaffold(c, e, era, p, gy, share, { from = 0, wide = 230, crisp = 1, H = p.T + p.up } = {}) {
  const w = wide / 2 * p.size, top = Math.max(H * 0.045, H * share); if (top < from) return;
  e.layer(c, 'scaf' + era.name + Math.round(top) + Math.round(p.x) + Math.round(p.z), p.z, [p.x - w - 60 * p.size, from, p.x + w + 90 * p.size, top + 130 * p.size], g => {
    g.translate(p.x, 0); const k = p.size, bay = 62 * k;
    for (let y = 0, i = 0; y < top; y += bay, i++) {
      const h = Math.min(bay, top - y); if (h < 8 * k) break;
      if (noise(i * 3.1) > 0.4) { g.fillStyle = rgba(['#3f7a5a', era.trim, '#2f6fb0'][i % 3], 0.5); const a = noise(i) > 0.5 ? -w : 0; g.fillRect(a, -y - h, w, h); for (let q = 0; q < 7; q++) line(g, [[a + q * w / 7, -y], [a + q * w / 7, -y - h]], 'rgba(255,255,255,.1)', 1); }
      for (let q = 0; q < 4; q++) { const a = -w + q * w / 2, b = a + w / 2; if (q < 4) line(g, [[a, -y], [b, -y - h]], rgba(era.steel, 0.8), 2 * k); }
      for (let q = 0; q <= 4; q++) line(g, [[-w + q * w / 2, -y], [-w + q * w / 2, -y - h]], light(era.steel, q % 2 ? 0.1 : 0.35), 4 * k);
      g.fillStyle = '#9a7443'; g.fillRect(-w - 8 * k, -y - h, 2 * w + 16 * k, 5 * k); line(g, [[-w - 8 * k, -y - h - 20 * k], [w + 8 * k, -y - h - 20 * k]], era.floorLine, 2.4 * k);
    }
    // a small crane on the top board, holding the next beam
    tower(g, w * 0.5, -top - 92 * k, 16 * k, -top, era.floorLine, 16 * k); girder(g, -w * 0.9, -top - 104 * k, w + 70 * k, 13 * k, era.floorLine, 14 * k); line(g, [[-w * 0.6, -top - 92 * k], [-w * 0.6, -top - 44 * k]], '#101317', 2 * k); g.fillStyle = era.trim; g.fillRect(-w * 0.6 - 34 * k, -top - 44 * k, 68 * k, 9 * k);
  }, { shared: true, dy: gy, crisp });
  if (e.full || share > 0.9) for (let i = 0; i < 2; i++) { const y = Math.floor(top / (62 * p.size) - i * 2) * 62 * p.size; if (y > 0) stand(c, e, crew(era, i, i ? 'wave' + Math.floor(e.t * 1.6) % 2 : 'reach'), p.x + (i ? 0.45 : -0.4) * w * 2 * 0.6, gy + y + 3, p.z - 2, 54 * Math.min(1, p.size), { shade: 0 }); }
}

// Behind the roof and beside the building: the rocket, the tower and their scaffolding, on the ground at gy.
export function groundWings(c, e, era, gy) {
  const done = grown(e), n = wingCount(done), P = placeWings(e), L = e.keep('outlamps', () => models().lamps({ ...era.lights, amb: 0.5 })), from = e.full ? 0 : P[0].T - 90;
  for (const i of [0, 1]) if (n > i) { standing(c, e, era, i, P[i], gy, { from }); standingLive(c, e, era, i, P[i], gy, L); } else if (n === i) scaffold(c, e, era, P[i], gy, (done % EVERY) / EVERY, { from });
}
// On the roof itself and in the sky over it.
export function skyWing(c, e, era) { const p = placeWings(e)[2]; if (wingCount(grown(e)) > 2) carrierAt(c, e, era, p.x, p.up, p.z, p.size * 0.72); }
export function roofWings(c, e, era) {
  const done = grown(e), n = wingCount(done), P = placeWings(e), ship = P[2], S = e.s(300), mx = (ship.x * e.s(ship.z) - (e.full ? 190 : 78)) / S, mh = P[3].up * 0.62;
  if (n > 2) mastAt(c, e, era, mx, 300, mh, P[3].size); else if (n === 2) scaffold(c, e, era, { x: mx, z: 300, size: P[3].size * 0.6, T: 0, up: mh }, 0, 0.1 + (done % EVERY) / EVERY * 0.9, { wide: 130 });
  if (n > 3) crownAt(c, e, era, P[3].x, 300, P[3].up, P[3].size); else if (n === 3) scaffold(c, e, era, { ...P[3], T: 0 }, 0, 0.1 + (done % EVERY) / EVERY * 0.7, { wide: 420 });
}
