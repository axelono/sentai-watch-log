// The wings: every tenth finished season adds one to the base (Axel's pick, 2026-12-20). A launch bay with its rocket, a
// radar tower, two docks on the roof with the carrier in their jaws, and a command crown on the roof. They stand on the same ground
// as the sheds and rise past the roof, so a phone, which only sees the sky over the roof, still sees them grow. Until a
// wing opens, its scaffolding climbs one storey per finished season. js/base/remodel.js shows the building of one.
import { clamp, lerp, tau, noise, rgba, light, deep, fade, line, poly, disc, glow, frac, floorOf } from './engine.js';
import { models, once, crew, stand, tower, girder, hazard, pipe, lampStrip, catwalk, rivet, plateFont, flatFont, putCrew, FRAME } from './props.js';

export const WINGS = [
  { name: 'Launch bay', line: 'The rocket is on the pad' },
  { name: 'Radar tower', line: 'Nothing gets near unseen' },
  { name: 'Sky dock', line: 'The carrier is home' },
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
    const long = e.full ? Math.min(760, e.open * 1.16) : e.W * 0.84, sx = e.full ? e.open * 0.4 : 30, a = sky * (e.full ? 0.5 : 0.48), belly = a - long * 0.062;
    const ship = [put(sx, a, 900, long / SHIP), put(sx - long * 0.23, belly, 300, e.full ? 0.62 : 0.3), put(sx + long * 0.2, belly, 300, e.full ? 0.62 : 0.3)];
    return e.full
      ? [put(side, sky + (gap > 120 ? 90 : -6), 450, 0.72), put(-side, sky + (gap > 120 ? 60 : -14), 450, 0.72), ship[0], put(0, sky - 8, 300, 0.62), ship[1], ship[2]]
      : [put(half - 32, sky - 2, 450, 0.3), put(-52, sky - 8, 450, 0.3), ship[0], put(36, sky - 14, 300, 0.27), ship[1], ship[2]];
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
// On the roof: the two dock towers that hold the carrier, and the crown.
function dockTower(g, era, h, k, grip) {
  const u = q => q * k, w = u(34), top = -h;
  g.fillStyle = fade(g, -u(62), 0, u(62), 0, light(era.steel, 0.3), era.steel, deep(era.steel, 0.55)); poly(g, [[-u(62), 0], [-u(48), -u(34)], [u(48), -u(34)], [u(62), 0]], g.fillStyle); hazard(g, -u(52), -u(38), u(104), u(8), era.floorLine);
  tower(g, -w, top + u(52), 2 * w, -u(34), era.trim, u(44));
  for (let y = -u(130); y > top + u(120); y -= u(120)) { catwalk(g, -w - u(14), w + u(14), y, era, u(18)); lampStrip(g, 0, y + u(18), u(26), era, u(4)); }
  // the cradle: a sprung beam and two jaws, folded back until the ship is in
  g.fillStyle = fade(g, 0, top + u(26), 0, top + u(54), light(era.steel, 0.5), era.steel, deep(era.steel, 0.5)); g.fillRect(-u(86), top + u(26), u(172), u(28)); hazard(g, -u(86), top + u(30), u(172), u(9), era.floorLine);
  for (const s of [-1, 1]) { g.save(); g.translate(s * u(72), top + u(30)); g.rotate(s * (1 - grip) * 0.95); poly(g, [[-u(15), u(8)], [-u(17), -u(46)], [-s * u(30), -u(76)], [-s * u(44), -u(66)], [-s * u(8), -u(34)], [u(15), u(8)]], fade(g, -u(18), 0, u(18), 0, light(era.trim, 0.35), era.trim, deep(era.trim, 0.45)), 'rgba(0,0,0,.65)', u(2)); disc(g, 0, 0, u(13), GOLD[1]); disc(g, 0, 0, u(6), '#2a1a04'); g.restore(); }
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
// ---------- the carrier ----------
// A flying aircraft carrier, 1400 long, modelled with the kit: bow to the left (-x), its near side at -z. It is as long as
// the base is wide and then some, which is the point of it.
export const SHIP = 1400;
export function carrierMesh(era) {
  return once('ship' + era.name, () => {
    const M = models(), { block, move, join, plate, lathe, loft, ball, tube, over, mats, texture, details } = M, B = Math.PI / 2;
    const wh = mats.paint('#eceff0'), grey = mats.metal('#8a95a0'), dark = mats.metal('#3c454f'), red = mats.paint(era.trim), gold = mats.paint('#f2b83c'), lamp = mats.glow(era.lampHot);
    const along = m => move(m, { turn: [0, 0, B] }); // lofts run bow-ward
    const hull = along(loft([{ y: -640, rx: 58, rz: 92, e: 4 }, { y: -560, rx: 74, rz: 122, e: 4 }, { y: 260, rx: 76, rz: 128, e: 4 }, { y: 470, rx: 62, rz: 98, e: 3.4 }, { y: 620, rx: 36, rz: 50, e: 2.8 }, { y: 700, rx: 8, rz: 9, e: 2.2 }]).mesh(20, 14, wh));
    const keel = move(along(loft([{ y: -590, rx: 26, rz: 60, e: 3 }, { y: -480, rx: 46, rz: 96, e: 3 }, { y: 240, rx: 48, rz: 98, e: 3 }, { y: 470, rx: 34, rz: 62, e: 2.8 }, { y: 600, rx: 8, rz: 14 }]).mesh(16, 10, red)), { at: [0, -56, 0] });
    // the flanks: plating, three rows of lit ports and the name
    const flank = texture(1500, 200, (c, w, h) => {
      c.fillStyle = fade(c, 0, 0, 0, h, '#f7f8f6', '#dde2e4', '#b3bdc5'); c.fillRect(0, 0, w, h);
      for (let i = 0; i <= 18; i++) line(c, [[i * w / 18, 0], [i * w / 18, h]], 'rgba(20,30,40,.22)', 2); line(c, [[0, h * 0.5], [w, h * 0.5]], 'rgba(20,30,40,.2)', 2);
      c.fillStyle = era.trim; c.fillRect(0, h * 0.86, w, h * 0.14); c.fillStyle = '#ffcb42'; c.fillRect(0, h * 0.8, w, h * 0.05);
      for (const [y, n] of [[0.1, 40], [0.62, 40]]) for (let i = 0; i < n; i++) { const x = (i + 0.5) * w / n; c.fillStyle = '#18202a'; c.fillRect(x - 11, h * y, 22, h * 0.11); c.fillStyle = noise(i * 3 + y) > 0.22 ? era.lampHot : '#2c3742'; c.fillRect(x - 8, h * y + 3, 16, h * 0.11 - 6); }
      c.font = plateFont(h * 0.36); c.fillStyle = '#1b222b'; c.textAlign = 'center'; c.fillText('SENTAI CARRIER', w * 0.42, h * 0.56);
      c.fillStyle = era.trim; c.font = plateFont(h * 0.36); c.fillText('30', w * 0.86, h * 0.56);
    });
    const flankSide = { m: mats.paint('#ffffff'), tex: flank }, flanks = move(block(760, 96, 262, wh, { bevel: 3, sides: { front: flankSide, back: flankSide } }), { at: [130, -44, 0] });
    // the belly, seen as it comes over: bay doors, a number, runs of lamps
    const under = texture(1400, 260, (c, w, h) => {
      c.fillStyle = fade(c, 0, 0, 0, h, deep(era.trim, 0.25), era.trim, deep(era.trim, 0.25)); c.fillRect(0, 0, w, h);
      for (let i = 0; i <= 14; i++) line(c, [[i * w / 14, 0], [i * w / 14, h]], 'rgba(0,0,0,.4)', 3);
      for (const x of [0.24, 0.66]) { hazard(c, w * x - 130, h * 0.16, 260, h * 0.68, '#e8b730', '#1b1a18', 60); c.fillStyle = '#3c454f'; c.fillRect(w * x - 112, h * 0.23, 224, h * 0.54); line(c, [[w * x, h * 0.23], [w * x, h * 0.77]], '#11161b', 6); }
      for (let i = 0; i < 28; i++) for (const y of [0.07, 0.93]) { c.fillStyle = era.lampHot; c.beginPath(); c.arc((i + 0.5) * w / 28, h * y, 6, 0, tau); c.fill(); }
      c.fillStyle = '#fff3d6'; c.font = plateFont(h * 0.7); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('30', w * 0.45, h * 0.52);
    });
    const belly = move(block(840, 16, 150, red, { bevel: 2, sides: { bottom: { m: mats.paint('#ffffff', { spec: 0.2 }), tex: under } } }), { at: [90, -112, 0] });
    // the flight deck, wider than the hull, and its markings
    const runway = texture(1500, 380, (c, w, h) => {
      c.fillStyle = fade(c, 0, 0, w, 0, '#39424c', '#4a545f', '#39424c'); c.fillRect(0, 0, w, h); for (let i = 0; i < 24; i++) line(c, [[i * w / 24, 0], [i * w / 24, h]], 'rgba(0,0,0,.25)', 2);
      c.strokeStyle = '#f4f1e2'; c.lineWidth = 7; c.setLineDash([60, 36]); c.beginPath(); c.moveTo(30, h * 0.5); c.lineTo(w - 30, h * 0.5); c.stroke(); c.setLineDash([]); hazard(c, 0, 0, w, 18, '#ffcb42'); hazard(c, 0, h - 18, w, 18, '#ffcb42');
      for (const x of [0.12, 0.3, 0.48]) { c.beginPath(); c.arc(w * x, h * 0.5, h * 0.24, 0, tau); c.lineWidth = 10; c.strokeStyle = '#ffcb42'; c.stroke(); } c.font = plateFont(150); c.fillStyle = '#f4f1e2'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('30', w * 0.8, h * 0.5);
    });
    const deckTop = { m: mats.paint('#ffffff', { spec: 0.15 }), tex: runway }, deck = move(block(1080, 14, 320, grey, { bevel: 4, sides: { top: deckTop } }), { at: [40, 72, 0] });
    // the island on the near side: three stepped storeys, window bands, a radar mast
    const band = n => ({ m: wh, d: (c, at) => { poly(c, [at(0.05, 0.42), at(0.95, 0.42), at(0.95, 0.82), at(0.05, 0.82)], '#17202a'); for (let i = 0; i < n; i++) poly(c, [at(0.07 + i * 0.87 / n, 0.48), at(0.07 + (i + 0.78) * 0.87 / n, 0.48), at(0.07 + (i + 0.78) * 0.87 / n, 0.76), at(0.07 + i * 0.87 / n, 0.76)], i % 5 === 3 ? '#4b5a67' : era.lampHot); } });
    const storey = (w, h, d, x, y, n) => move(block(w, h, d, wh, { bevel: 4, sides: { front: band(n), back: band(n), left: band(4), right: band(4) } }), { at: [x, y, -96] });
    const island = join(storey(250, 52, 96, 190, 86, 13), storey(190, 46, 78, 200, 138, 10), storey(130, 40, 62, 196, 184, 7), move(block(154, 8, 74, red, { bevel: 2 }), { at: [194, 224, -96] }), tube([[210, 230, -96], [210, 330, -96]], 5, 6, grey), move(block(70, 10, 6, red, { bevel: 1 }), { at: [210, 292, -96] }), move(block(46, 8, 6, gold, { bevel: 1 }), { at: [210, 312, -96] }), move(ball(9, mats.glow('#ff5a3c'), 8, 6), { at: [210, 334, -96] }), move(lathe([[0, 0], [22, 6], [30, 18]], 14, mats.paint('#f2f4f3', { two: true })), { at: [150, 232, -96], turn: [0.9, 0.6, 0] }));
    // tail fins, swept wings with an engine at each tip
    const fin = z => join(move(plate([[0, 0], [150, 0], [196, 214], [118, 214]], 14, red, { bevel: 3 }), { at: [440, 70, z], turn: [z > 0 ? 0.2 : -0.2, 0, 0] }), over(move(plate([[106, 186], [190, 186], [196, 214], [118, 214]], 17, gold, { bevel: 3 }), { at: [440, 70, z], turn: [z > 0 ? 0.2 : -0.2, 0, 0] }), 3));
    const wing = s => move(plate([[-60, 0], [300, 0], [330, 330], [180, 330]], 22, wh, { bevel: 5 }), { at: [180, s > 0 ? -8 : -30, s * 110], turn: [s * B, 0, 0] });
    const pod = (x, z) => move(join(lathe([[34, -64], [46, -56], [54, 0], [50, 46], [34, 60], [0, 62]], 18, grey), over(lathe([[55, -4], [56, 8], [54, 18]], 18, gold), 2), over(lathe([[50, -46], [52, -36]], 18, red), 2), lathe([[0, -52], [30, -58], [34, -64]], 18, lamp)), { at: [x, -34, z] });
    const main = [-44, 44].map(z => move(join(lathe([[30, 0], [44, 10], [40, 60]], 16, dark), lathe([[0, 16], [30, 6]], 16, lamp)), { at: [636, 0, z], turn: [0, 0, B] }));
    // the bow: a gold ram in the shape of the crest, and the mouth of the launch bay under it
    const ram = join(move(plate([[0, 0], [120, 46], [96, 0], [120, -46]].map(([a, b]) => [a, b]), 26, gold, { bevel: 5 }), { at: [-716, 6, -13] }), move(block(110, 34, 92, dark, { bevel: 4, sides: { left: lamp } }), { at: [-520, -58, 0] }));
    const turret = (x, z) => join(move(lathe([[24, 0], [24, 12], [16, 24], [0, 28]], 12, grey), { at: [x, 86, z] }), ...[-6, 6].map(q => tube([[x - 14, 102, z + q], [x - 62, 110, z + q]], 3.4, 6, dark)));
    return join(keel, hull, belly, flanks, deck, island, fin(-70), fin(70), wing(-1), wing(1), pod(470, -420), pod(470, 420), pod(-250, -176), pod(-250, 176), ...main, ram, turret(-300, -120), turret(-170, 120), turret(-430, 60));
  });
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
// Under each engine: where it is on the ship, for the light it pushes out.
export const PODS = [[470, -98, -420], [-250, -98, -176], [-250, -98, 176], [470, -98, 420]];
// The carrier at its berth, from a picture of the model made once: x, y, z its middle.
export function carrierAt(c, e, era, x, y, z, size) {
  const bob = e.still ? 0 : 6 * Math.sin(e.t * 0.42), sway = e.still ? 0 : 5 * Math.sin(e.t * 0.27), s = e.s(z) * size, w = SHIP * 1.12, h = 560;
  const pic = e.keep('carrier' + era.name, () => {
    const k = Math.min(1.6, s * e.dpr * 1.1), p = document.createElement('canvas'); p.width = Math.ceil(w * k); p.height = Math.ceil(h * k);
    const g = p.getContext('2d'), far = 5200, up = -520, Q = { pos: [0, up, -far], f: far, near: 60, view: q => [q[0], q[1], q[2] + far], screen: v => [far * v[0] / v[2], -far * v[1] / v[2]] };
    // seen from a little below and far off, the way it hangs over the roof
    Q.view = q => { const a = Math.atan2(up, far), Y = q[1] * Math.cos(a) - q[2] * Math.sin(a), Z = q[1] * Math.sin(a) + q[2] * Math.cos(a); return [q[0], Y, Z + far]; }; Q.proj = q => { const v = Q.view(q); return [...Q.screen(v), v[2]]; };
    g.lineJoin = 'round'; g.setTransform(k, 0, 0, k, w * k / 2, h * 0.6 * k);
    models().draw(g, Q, carrierMesh(era), { at: [0, 0, 0], turn: [0, 0.16, 0] }, models().lamps({ ...era.lights, amb: 0.56 }), { seam: 0.8 / Math.max(0.3, k) });
    return p;
  });
  const X = e.X(x + sway, z), Y = e.Y(y + bob, z);
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const [px, py, pz] of PODS) jetWash(c, X + (px * 0.987 + pz * 0.16) * s, Y - (py - pz * 0.1) * s, s, era, e.still ? 0.8 : 0.74 + 0.12 * Math.sin(e.t * 2.1 + px));
  c.restore();
  c.drawImage(pic, X - w * s / 2, Y - h * 0.6 * s, w * s, h * s);
}
export function jetWash(c, X, Y, s, era, a, long = 190) {
  poly(c, [[X - 32 * s, Y], [X + 32 * s, Y], [X + 11 * s, Y + long * s], [X - 11 * s, Y + long * s]], fade(c, 0, Y, 0, Y + long * s, rgba('#ffffff', 0.9 * a), rgba(era.lamp, 0.5 * a), rgba(era.lamp, 0))); glow(c, X, Y + 6 * s, 74 * s, era.lamp, 0.6 * a);
}
// A dock tower and the crown on the roof; h: their height there; grip: how far the jaws have closed, 0 to 1.
export function dockAt(c, e, era, x, z, h, size, { crisp = 1, y = 0, grip = 1 } = {}) { const g1 = Math.round(grip * 12) / 12; e.layer(c, 'dock' + era.name + Math.round(h) + g1, z, [x - 150 * size, -4, x + 150 * size, h + 70 * size], g => { g.translate(x, 0); dockTower(g, era, h, size, g1); }, { shared: true, crisp, dy: y }); }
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
export function skyWing(c, e, era) { const p = placeWings(e)[2]; if (wingCount(grown(e)) > 2) carrierAt(c, e, era, p.x, p.up, p.z, p.size); }
export function roofWings(c, e, era) {
  const done = grown(e), n = wingCount(done), P = placeWings(e);
  if (n > 2) for (const q of [P[4], P[5]]) dockAt(c, e, era, q.x, q.z, q.up, q.size); else if (n === 2) for (const q of [P[4], P[5]]) scaffold(c, e, era, { ...q, T: 0 }, 0, 0.1 + (done % EVERY) / EVERY * 0.9, { wide: 130 });
  if (n > 3) crownAt(c, e, era, P[3].x, 300, P[3].up, P[3].size); else if (n === 3) scaffold(c, e, era, { ...P[3], T: 0 }, 0, 0.1 + (done % EVERY) / EVERY * 0.7, { wide: 420 });
}
