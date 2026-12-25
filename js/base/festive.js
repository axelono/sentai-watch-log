// The base dressed up for a holiday: which pieces are up comes from js/holidays.js, how they look is here. New Year's own
// day (the table, the barbecue, the sleeping crew) is in party.js, and midnight itself in new-year.js.
// Every piece is painted once and laid down as a picture, in the way the base makes things at its stage. What moves is
// two sets of bulbs that breathe in turn, slowly and never dark, and a few small things of one or two pictures each;
// Pause motion holds them all still.
import { K, clamp, lerp, noise, tau, frac, rgba, light, deep, fade, line, poly, disc, glow } from './engine.js';
import { hazard, blot, plateFont, screenFont, planks, rivet, mood, sheet } from './props.js';
import { day, now } from './day.js';
import { spot } from './taps.js';
import { crewHat, santaHat } from './hats.js';
import { wear, hatSpot, sheetOff } from './wear.js';
import { standBig } from './zodiac.js';
import { show } from './fireworks.js';
import { embrace, mistle, moved } from './events.js';
import { party, asleep } from './party.js';
import { hangarBack, hangarFront, parcels, roofBack, roofFront as frontOfRoof, deckBack as backOfDeck, deckFront as frontOfDeck, hallBack as backOfHall, hallFront, rimPine, pine, bigBow, vaultWall as wallOfVault, wallKey as keyOfWall } from './decor.js';
export const roofFront = (...o) => { if (haunted()) spooky.roofFront(...o); frontOfRoof(...o); }, deckBack = (...o) => { if (haunted()) spooky.deckBack(...o); backOfDeck(...o); }, deckFront = (...o) => { if (haunted()) spooky.deckFront(...o); frontOfDeck(...o); }, hallBack = (...o) => { if (haunted()) spooky.hallBack(...o); backOfHall(...o); };
export const wallKey = () => haunted() ? 'spooky' + sheet('spooky-props').ok : keyOfWall(), vaultWall = (c, G) => { if (haunted()) spooky.vaultWall(c, G); wallOfVault(c, G); };

const BULBS = ['#ff4b3e', '#ffd23f', '#3fa7ff', '#54d66a', '#ff7ac0']; // the five, in the header's order of lamps
const pieces = () => day.up;
// Halloween has a file of its own, fetched in October only; until it is in, the base looks as on any other day.
export let spooky = null;
let asked = false;
let replay = null;
export const onReplay = f => { replay = f; }; // plays midnight again (main.js)
// Its files and pictures all at once, not one after the other, so the base stands undressed as short as can be.
function fetchSpooky() {
  for (const name of ['cells', 'cut', 'events']) document.head.append(Object.assign(document.createElement('link'), { rel: 'modulepreload', href: new URL('spooky-' + name + '.js', import.meta.url).href }));
  sheet('spooky-props'); sheet('spooky-bones');
}
// Called when the day turns: what the whole crew does and wears.
export function dress() {
  if (day.up.has('spooky') && !asked) { asked = true; fetchSpooky(); import('./spooky.js').then(m => { spooky = m; dress(); screenFestive(); m.ready(); }).catch(error => { asked = false; console.error(error); }); }
  mood.asleep = day.part === 'morning' ? asleep : null;
  mood.hats = haunted() ? spooky.costumes : day.up.has('party hats') ? crewHat('party') : day.up.has('santa hats') ? crewHat('santa') : null;
}

const haunted = () => day.up.has('spooky') && spooky;
const breath = (e, i) => e.still ? 0.8 : 0.62 + 0.38 * Math.sin(e.t * 0.9 + i * Math.PI);
// One lamp, as each stage makes them: a painted bulb, one in a wire cage, a tube of light, a glass globe, a floating gem.
function lamp(g, x, y, r, col, lit, make = 0) {
  if (make === 1) {
    if (lit) { K.glow(g, x, y, r * 4.6, col, 0.85); disc(g, x, y, r * 0.9, rgba(light(col, 0.3), 0.8)); return; }
    disc(g, x, y, r, fade(g, x - r, y - r, x + r, y + r, light(col, 0.3), col, deep(col, 0.4))); g.fillStyle = '#5a5f63'; g.fillRect(x - r * 0.7, y - r * 1.9, r * 1.4, r); g.strokeStyle = '#aab0b2'; g.lineWidth = 0.9;
    for (const q of [-0.75, 0, 0.75]) { g.beginPath(); g.moveTo(x + q * r, y - r); g.quadraticCurveTo(x + q * r * 1.7, y + r * 0.4, x, y + r * 1.35); g.stroke(); } line(g, [[x - r * 1.15, y], [x + r * 1.15, y]], '#aab0b2', 0.9); return;
  }
  if (make === 2) {
    const w = r * 1.5, h = r * 0.62; if (lit) { K.glow(g, x, y, r * 4.4, col, 0.8); g.fillStyle = light(col, 0.55); g.fillRect(x - w, y - h * 0.4, w * 2, h * 0.8); return; }
    g.fillStyle = '#1b232c'; g.fillRect(x - w - 2, y - h - 1, w * 2 + 4, h * 2 + 2); g.fillStyle = fade(g, 0, y - h, 0, y + h, light(col, 0.4), col, deep(col, 0.35)); g.fillRect(x - w, y - h, w * 2, h * 2); return;
  }
  if (make === 3) {
    if (lit) { K.glow(g, x, y, r * 4.8, col, 0.8); disc(g, x, y, r * 0.55, '#ffffff'); return; }
    disc(g, x, y, r * 1.25, rgba(col, 0.36)); g.strokeStyle = rgba(light(col, 0.6), 0.9); g.lineWidth = 1; g.beginPath(); g.arc(x, y, r * 1.25, 0, tau); g.stroke(); disc(g, x, y, r * 0.6, light(col, 0.35)); disc(g, x - r * 0.5, y - r * 0.55, r * 0.24, '#ffffff'); return;
  }
  if (make === 4) {
    if (lit) { K.glow(g, x, y, r * 5, col, 0.85); return; }
    poly(g, [[x, y - r * 1.5], [x + r, y], [x, y + r * 1.5], [x - r, y]], fade(g, x - r, y - r, x + r, y + r, '#ffffff', light(col, 0.35), col), rgba('#ffffff', 0.8), 0.8); poly(g, [[x, y - r * 1.5], [x + r * 0.25, y], [x, y + r * 1.5], [x - r, y]], rgba('#ffffff', 0.35)); return;
  }
  if (lit) { K.glow(g, x, y, r * 4.4, col, 0.85); disc(g, x, y, r, rgba(col, 0.6)); disc(g, x - r * 0.2, y - r * 0.25, r * 0.4, 'rgba(255,255,255,.75)'); return; }
  g.fillStyle = '#1d2a20'; g.fillRect(x - r * 0.42, y - r * 1.75, r * 0.84, r * 0.9);
  disc(g, x, y, r, fade(g, x - r, y - r, x + r, y + r, light(col, 0.25), col, deep(col, 0.35)));
}
// A strand is a picture of the wire with its bulbs, and two of the light on every other bulb.
const makeOf = e => e.state.stage ?? 0;
export function strand(c, e, name, z, box, bulbs, wire) {
  const make = makeOf(e);
  e.layer(c, name, z, box, g => { wire(g); for (const b of bulbs) lamp(g, ...b, false, make); });
  for (const i of [0, 1]) e.layer(c, name + 'lit' + i, z, box, g => bulbs.forEach((b, j) => { if (j % 2 === i) lamp(g, ...b, true, make); }), { mode: 'lighter', alpha: breath(e, i) });
}
// Swags between hooks from x0 to x1, hung at y (down is positive), drop deep; skip leaves out what would cover a sign.
const WIRES = [['#14301d', 'rgba(130,190,130,.5)', 2.2], ['#17181a', 'rgba(200,200,190,.45)', 3], ['#59697a', 'rgba(220,235,250,.7)', 2], ['rgba(116,241,255,.55)', 'rgba(255,255,255,.6)', 1.3], null];
export function swags(x0, x1, y, { wide, drop, gap, r, make = 0, skip = () => false, cols = BULBS }) {
  const n = Math.max(1, Math.round((x1 - x0) / wide)), w = (x1 - x0) / n, hang = x => { const u = ((x - x0) / w) % 1; return y + drop * 4 * u * (1 - u); }, bulbs = [];
  const count = Math.floor((x1 - x0) / gap);
  for (let i = 0; i < count; i++) { const x = x0 + (i + 0.5) * (x1 - x0) / count; if (!skip(x)) bulbs.push([x, hang(x) + r * 1.5, r, cols[i % 5]]); }
  const wire = g => {
    const cord = WIRES[make]; if (!cord) return; // the last stage's lamps hold themselves up
    const runs = [[]]; for (let x = x0; x <= x1; x += 4) if (!skip(x)) runs.at(-1).push([x, hang(x)]); else if (runs.at(-1).length) runs.push([]);
    for (const pts of runs) if (pts.length > 1) { line(g, pts, cord[0], cord[2]); line(g, pts.map(([x, q]) => [x, q - 0.7]), cord[1], 0.7); }
    for (let i = 0; i <= n; i++) if (!skip(x0 + i * w)) disc(g, x0 + i * w, y, 2.2, '#c9ced4');
  };
  return { bulbs, wire };
}

// Along the front of the slab under every room, the one place no panel ever covers. from and to mark the slab's own sign.
export function slabLights(c, e, from, to) {
  if (haunted()) spooky.slab(c, e, from, to);
  if (!pieces().has('lights')) return;
  const h = e.slab, half = e.open, full = e.full, r = full ? 4.2 : 3.6;
  const { bulbs, wire } = swags(-half, half, 3, { wide: full ? 150 : 84, drop: h * 0.42, gap: full ? 25 : 17, r, make: makeOf(e), skip: x => x > from - 6 && x < to + 6 });
  strand(c, e, 'festoon', 0, [-half, -h - e.rise - 12, half, 14 - e.rise], bulbs.map(([x, y, ...b]) => [x, y + e.rise, ...b]), g => {
    g.save(); g.translate(0, e.rise); const n = Math.max(1, Math.round(2 * half / (full ? 150 : 84))), w = 2 * half / n, drop = h * 0.42, r = full ? 7.4 : 5.4, make = makeOf(e), runs = [[]];
    for (let x = -half; x <= half; x += w / 14) { const u = ((x + half) / w) % 1; if (x > from - 12 && x < to + 12) { if (runs.at(-1).length) runs.push([]); } else runs.at(-1).push([x, 3 + drop * 4 * u * (1 - u)]); }
    runs.forEach((p, i) => { if (p.length > 1) pine(g, p, r, make, { balls: 0, seed: i * 19 }); }); wire(g); for (let i = 0; i <= n; i++) { const x = -half + i * w; if (x < from - 14 || x > to + 14) bigBow(g, x, 5, r * 1.15, make > 2 ? BULBS[i % 5] : '#d8261f'); } g.restore();
  });
}

// The hangar: a strand over the top of the bay, and a tree beside the robot with whatever the day puts under it.
export function hangarFestive(c, e, { half, top, full, stage, R, n, st: { launched } }) {
  const p = pieces(), G = { half, top, full, stage, R, n };
  if (haunted()) spooky.hangar(c, e, G);
  hangarBack(c, e, G);
  if (p.has('lights')) {
    const y = top * (full ? 0.8 : 0.845), r = full ? 6 : 5, w = e.open;
    const { bulbs, wire } = swags(-w, w, 0, { wide: full ? 260 : 138, drop: full ? 44 : 26, gap: full ? 34 : 22, r, make: stage });
    strand(c, e, 'strand', 36, [-w, y - 90, w, y + 30], bulbs.map(([x, q, ...b]) => [x, q - y, ...b]), g => { g.save(); g.translate(0, -y); wire(g); g.restore(); });
  }
  const x = full ? half * 0.07 : e.open * 0.68, z = full ? 70 : 30, tall = full ? 210 : 158, L = { half, top, full, stage, R, n };
  if (day.part) party(c, e, L);
  if (p.has('mistletoe')) { const { x: X, z: Z, tall: H } = mistle(e); mistletoe(c, e, X, Z, H, stage); spot(e, 'couple', X, H * 0.85, Z, H * 0.8, H * 1.7); }
  wear2(e, R, n, launched);
  if (!p.has('tree')) { hangarFront(c, e, G); return; }
  tree(c, e, x, z, tall, stage); spot(e, 'tree', x, tall * 0.62, z, tall * 0.6, tall * 0.8);
  if (p.has('presents')) { parcels(c, e, x, z - 10, tall); spot(e, 'presents', x, tall * 0.08, z - 10, tall * 0.62, tall * 0.2); }
  const kings = p.has('boots') ? 'boots' : p.has('gifts') ? 'gifts' : null;
  if (kings) {
    if (kings === 'gifts') tracks(c, e, x - tall * 0.3);
    e.layer(c, kings + (moved.hide.has('boot') ? ' less one' : ''), z - 14, [x - tall * (full ? 0.86 : 0.62), -8, x + tall * 0.42, tall * 0.34], g => { boots(g, x - tall * 0.08, tall, kings === 'gifts'); if (kings === 'boots') bucket(g, x - tall * (full ? 0.7 : 0.54), tall * 0.13); });
    spot(e, kings, x - tall * 0.1, tall * 0.09, z - 14, tall * 0.9, tall * 0.24);
  }
  hangarFront(c, e, G);
}
function wear2(e, R, n, launched) {
  if (e.robot) return;
  e.keep('wear', () => { wear(e, n, launched); return 1; });
  const q = hatSpot(n); if (q.name && !launched) spot(e, q.name, R.x, R.y + (534 - q.y) * R.s, 0, 84 * R.s, 74 * R.s, q.name.startsWith('sheet') ? sheetOff() : undefined);
}

const TREES = [null, steelTree, ledTree, glassTree, ringTree];
function tree(c, e, x, z, h, stage) {
  if (TREES[stage]) { blot(c, e, x, 0, z, h * 0.36, 0.55); TREES[stage](c, e, x, z, h); return; }
  const w = h * 0.36, box = [x - w - 14, -6, x + w + 14, h * 1.14], bulbs = [];
  // tiers from the bottom up: [foot, tip, half width], as parts of the height
  const tiers = [[0.13, 0.46, 1], [0.3, 0.62, 0.82], [0.47, 0.78, 0.62], [0.63, 0.97, 0.43]];
  tiers.forEach(([y, , k], i) => { const n = 5 - i; for (let q = 0; q < n; q++) { const u = n > 1 ? q / (n - 1) * 2 - 1 : 0; bulbs.push([x + u * w * k * 0.8, -h * (y + 0.035 + 0.05 * (1 - u * u) * -1 + 0.05), h * 0.021, BULBS[(q + i * 2) % 5]]); } });
  blot(c, e, x, 0, z, w * 1.1, 0.55);
  strand(c, e, 'tree', z, box, bulbs, g => {
    // an oil drum for a pot while the base is a cave, a clean steel tub once it isn't
    const pw = w * 0.36, ph = h * 0.14, metal = stage < 2 ? '#a2492b' : '#93a4b2';
    g.fillStyle = '#4b321c'; g.fillRect(x - w * 0.08, -h * 0.2, w * 0.16, h * 0.1);
    g.fillStyle = fade(g, x - pw, 0, x + pw, 0, deep(metal, 0.3), light(metal, 0.25), metal, deep(metal, 0.5)); g.fillRect(x - pw, -ph, pw * 2, ph);
    for (const q of [1, 0.52, 0.06]) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x - pw - 1.5, -ph * q, pw * 2 + 3, 3); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x - pw - 1.5, -ph * q - 1.2, pw * 2 + 3, 1.2); }
    if (stage) hazard(g, x - pw, -ph * 0.36, pw * 2, ph * 0.22, '#ffcf3a');
    tiers.forEach(([y0, y1, k], i) => {
      const W = w * k, a = -h * y0, b = -h * y1, n = 9, hem = [];
      for (let q = 0; q <= n * 2; q++) { const u = q / n - 1; hem.push([x + u * W, a - h * 0.05 * u * u * 1.2 + (q % 2 ? h * 0.026 : 0)]); }
      poly(g, hem.map(([px, py]) => [px, py + h * 0.02]).concat([[x, b]]), 'rgba(4,18,10,.5)');
      poly(g, [...hem, [x + W * 0.12, b], [x - W * 0.12, b]], fade(g, x - W, a, x + W, b, '#174f2c', '#2f8a48', '#1f6a38', '#103c22'));
      for (let q = 0; q < 26; q++) { const u = noise(q * 3 + i) * 2 - 1, v = noise(q * 5 + i * 7), px = x + u * W * (1 - v) * 0.86, py = a + (b - a) * v; line(g, [[px, py], [px + u * h * 0.03, py + h * 0.03]], q % 3 ? 'rgba(150,222,140,.42)' : 'rgba(6,32,16,.5)', 1.3); }
      // a ribbon across each tier
      line(g, Array.from({ length: 13 }, (_, q) => { const u = q / 6 - 1; return [x + u * W * 0.72, a - h * 0.085 + h * 0.03 * (1 - u * u)]; }), '#e8b93c', h * 0.012);
    });
    // the star on top is the base's own gold V
    topper(g, x, h);
  });
}
function topper(g, x, h) {
  const sy = -h * 1.02, s = h * 0.075; K.glow(g, x, sy, s * 2.2, '#ffd76a', 0.85);
  poly(g, [[-1, -0.7], [0, 0.05], [1, -0.7], [0.72, 0.2], [0, 1], [-0.72, 0.2]].map(([a, b]) => [x + a * s, sy + b * s]), fade(g, 0, sy - s, 0, sy + s, '#fff6cc', '#ffc93a', '#b9780e'), '#5a3806', 1.6);
}
const treeBox = (x, h) => [x - h * 0.36 - 20, -6, x + h * 0.36 + 20, h * 1.14];
// Five seasons in: cut from sheet steel and welded, gears for baubles.
function steelTree(c, e, x, z, h) {
  const w = h * 0.36, tiers = [[0.13, 0.45, 1], [0.31, 0.6, 0.82], [0.47, 0.76, 0.62], [0.62, 0.96, 0.44]], bulbs = [];
  tiers.forEach(([y, , k], i) => { const n = 5 - i; for (let q = 0; q < n; q++) { const u = n > 1 ? q / (n - 1) * 2 - 1 : 0; bulbs.push([x + u * w * k * 0.86, -h * (y + 0.02), h * 0.02, BULBS[(q + i * 2) % 5]]); } });
  strand(c, e, 'tree', z, treeBox(x, h), bulbs, g => {
    g.fillStyle = fade(g, x - 7, 0, x + 7, 0, '#8d8f88', '#c5c7bf', '#4c4e49'); g.fillRect(x - h * 0.03, -h * 0.3, h * 0.06, h * 0.3);
    const pw = w * 0.42; g.fillStyle = fade(g, x - pw, 0, x + pw, 0, '#4b4f48', '#a9ada3', '#5d6159', '#2f322d'); g.fillRect(x - pw, -h * 0.11, pw * 2, h * 0.11); hazard(g, x - pw, -h * 0.09, pw * 2, h * 0.03, '#e3b23c'); for (const q of [-0.8, -0.3, 0.3, 0.8]) rivet(g, x + q * pw, -h * 0.03, 2, '#8a8e84');
    tiers.forEach(([y0, y1, k], i) => {
      const W = w * k, a = -h * y0, b = -h * y1; poly(g, [[x - W, a + 5], [x + W, a + 5], [x + 5, b + 4], [x - 5, b + 4]], 'rgba(0,0,0,.45)');
      for (const s of [-1, 1]) poly(g, [[x, a + (s > 0 ? 0 : 0)], [x + s * W, a], [x + s * W * 0.1, b], [x, b]], fade(g, x, 0, x + s * W, 0, s < 0 ? '#5f9a62' : '#3f7a4a', s < 0 ? '#3b6b43' : '#1f4a2c'), 'rgba(8,20,12,.8)', 1.4);
      line(g, [[x - W, a], [x + W, a]], '#a9c9a4', 1.6); for (let q = 0; q < 7 - i; q++) rivet(g, x + (q / (6 - i) * 2 - 1) * W * 0.88, a - 5, 1.7, '#8fb58c');
      for (let q = 0; q < 5; q++) { const u = noise(q * 7 + i) * 2 - 1, sy = a + (b - a) * (0.2 + 0.4 * noise(q + i * 5)); g.fillStyle = 'rgba(160,84,34,.4)'; g.fillRect(x + u * W * 0.5, sy, 2.4, h * 0.05); }
      const gx = x + W * (i % 2 ? 0.36 : -0.34), gy = a + (b - a) * 0.3, r = h * 0.032; g.beginPath(); for (let q = 0; q < 40; q++) { const t = q * tau / 40, R = q % 4 < 2 ? r : r * 0.78; g.lineTo(gx + Math.cos(t) * R, gy + Math.sin(t) * R); } g.closePath(); g.fillStyle = fade(g, gx - r, gy - r, gx + r, gy + r, '#ffe7a8', '#d7992e', '#7a4d10'); g.fill(); g.strokeStyle = '#3a2506'; g.lineWidth = 1; g.stroke(); disc(g, gx, gy, r * 0.34, '#2a1c08');
    });
    topper(g, x, h);
  });
}
// Fifteen: a wall of little lamps on a frame, running a picture of a tree. The picture sways a dot at a time.
function ledTree(c, e, x, z, h) {
  const w = h * 0.36, cols = 25, rows = 34, cw = 2 * w / cols, ch = h * 0.84 / rows, on = (i, j, q) => { const u = (i + 0.5) / cols * 2 - 1, v = (rows - j - 0.5) / rows, edge = (1 - v) * (0.72 + 0.28 * frac(v * 4.2)) * 1.12; if (Math.abs(u) > edge) return null; const k = noise(i * 7 + j * 13); if (Math.abs(frac(v * 4.2 + u * 0.35) - 0.5) < 0.07) return '#ffd23f'; return k > 0.86 ? BULBS[(i + j + q) % 5] : k > 0.4 ? '#2fbf5c' : '#1c8a45'; };
  e.layer(c, 'tree', z, treeBox(x, h), g => {
    g.fillStyle = fade(g, x - w * 0.5, 0, x + w * 0.5, 0, '#7d9db8', '#3a536b', '#1b2a38'); g.fillRect(x - w * 0.5, -h * 0.09, w, h * 0.09); hazard(g, x - w * 0.5, -h * 0.08, w, h * 0.024, '#ffd23f'); g.fillStyle = '#8fa9bf'; g.fillRect(x - 5, -h * 0.16, 10, h * 0.09);
    poly(g, [[x - w * 1.08, -h * 0.115], [x + w * 1.08, -h * 0.115], [x + 9, -h * 1.0], [x - 9, -h * 1.0]], '#0c131b', '#8fa9bf', 2.6);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const u = (i + 0.5) / cols * 2 - 1, v = (rows - j - 0.5) / rows; if (Math.abs(u) < (1 - v) * 1.02) disc(g, x + u * w, -h * 0.96 + j * ch, cw * 0.24, '#1d2a35'); }
    topper(g, x, h);
  });
  for (const q of [0, 1]) e.layer(c, 'treelit' + q, z, treeBox(x, h), g => { for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const col = on(i, j, q); if (col) { const X = x + ((i + 0.5) / cols * 2 - 1) * w, Y = -h * 0.96 + j * ch; if ((i + j) % 3 === 0) K.glow(g, X, Y, cw * 1.7, col, 0.34); disc(g, X, Y, cw * 0.4, light(col, 0.12)); } } }, { mode: 'lighter', alpha: e.still ? (q ? 0 : 0.95) : 0.5 + (q ? -0.45 : 0.45) * Math.sin(e.t * 0.7) });
}
// Twenty-five: a projector on the floor and a tree of light above it.
function glassTree(c, e, x, z, h) {
  const w = h * 0.36, tiers = [[0.12, 0.44, 1], [0.3, 0.6, 0.82], [0.47, 0.76, 0.62], [0.63, 0.96, 0.43]], bulbs = [];
  tiers.forEach(([y, , k], i) => { const n = 5 - i; for (let q = 0; q < n; q++) { const u = n > 1 ? q / (n - 1) * 2 - 1 : 0; bulbs.push([x + u * w * k * 0.8, -h * (y + 0.015 - 0.03 * (1 - u * u)), h * 0.019, BULBS[(q + i * 2) % 5]]); } });
  e.layer(c, 'treebeam', z + 1, treeBox(x, h), g => { poly(g, [[x - w * 0.5, -h * 0.05], [x + w * 0.5, -h * 0.05], [x + w * 1.05, -h * 0.98], [x - w * 1.05, -h * 0.98]], fade(g, 0, -h * 0.05, 0, -h, 'rgba(116,241,255,.42)', 'rgba(116,241,255,.1)', 'rgba(116,241,255,0)')); }, { mode: 'lighter', alpha: 0.8 });
  strand(c, e, 'tree', z, treeBox(x, h), bulbs, g => {
    for (const [r, y, col] of [[0.62, 0.03, '#33457a'], [0.5, 0.055, '#56e2ff']]) { g.beginPath(); g.ellipse(x, -h * y, w * r, w * r * 0.16, 0, 0, tau); g.fillStyle = col; g.fill(); } g.fillStyle = '#1a2446'; g.fillRect(x - w * 0.62, -h * 0.03, w * 1.24, h * 0.03);
    tiers.forEach(([y0, y1, k], i) => { const W = w * k, a = -h * y0, b = -h * y1; g.beginPath(); g.moveTo(x - W, a); g.quadraticCurveTo(x, a + W * 0.26, x + W, a); g.lineTo(x, b); g.closePath(); g.fillStyle = fade(g, x - W, a, x + W, b, 'rgba(64,240,190,.55)', 'rgba(60,200,255,.24)', 'rgba(60,255,170,.5)'); g.fill(); g.strokeStyle = 'rgba(190,255,240,.85)'; g.lineWidth = 1.3; g.stroke(); g.save(); g.clip(); for (let y = b; y < a + W * 0.2; y += 4) { g.fillStyle = 'rgba(220,255,250,.14)'; g.fillRect(x - W, y, 2 * W, 1); } g.restore(); });
    topper(g, x, h);
  });
}
// Thirty-five: rings of light that hold themselves up, one above the other, turning slowly past each other.
function ringTree(c, e, x, z, h) {
  const w = h * 0.36, s = e.s(z), t = e.still ? 1.3 : e.t, n = 7;
  e.layer(c, 'treebase', z, treeBox(x, h), g => { g.beginPath(); g.ellipse(x, -h * 0.035, w * 0.7, w * 0.11, 0, 0, tau); g.fillStyle = fade(g, x - w, 0, x + w, 0, '#ffffff', '#b6c2ca', '#6d7a84'); g.fill(); g.strokeStyle = '#e63c2c'; g.lineWidth = 2; g.stroke(); K.glow(g, x, -h * 0.08, w * 0.6, '#8ffbe4', 0.6); poly(g, [[x - 2, -h * 0.06], [x + 2, -h * 0.06], [x + 0.6, -h], [x - 0.6, -h]], 'rgba(143,251,228,.7)'); topper(g, x, h); });
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), y = h * (0.14 + 0.74 * u) + 2.2 * Math.sin(t * 0.8 + i), r = w * (1 - 0.82 * u), [X, Y] = e.at(x, y, z), R = r * s, flat = 0.2;
    c.lineWidth = 5.5 * s; c.strokeStyle = 'rgba(20,90,62,.85)'; c.beginPath(); c.ellipse(X, Y, R, R * flat, 0, 0, tau); c.stroke(); c.lineWidth = 2.6 * s; c.strokeStyle = i % 2 ? '#7dffb4' : '#3fe08d'; c.beginPath(); c.ellipse(X, Y, R, R * flat, 0, 0, tau); c.stroke();
    for (let q = 0; q < 6 - (i >> 1); q++) { const a = q * tau / (6 - (i >> 1)) + t * 0.16 * (i % 2 ? 1 : -1) + i, col = BULBS[(q + i) % 5], px = X + Math.cos(a) * R, py = Y + Math.sin(a) * R * flat, front = Math.sin(a) > -0.2; c.save(); c.globalAlpha *= front ? 1 : 0.5; glow(c, px, py, 12 * s, col, 0.7); disc(c, px, py, (front ? 3.7 : 2.8) * s, light(col, 0.3)); c.restore(); }
  }
}
// Two of the crew kiss under a sprig of mistletoe hung from a post wound with the same lights, on the other side of the
// robot from the tree. h is how tall they are.
// What the post under the mistletoe is made of, stage by stage: light, middle and dark.
const POSTS = [['#b98a55', '#8a5f34', '#4e3218'], ['#a9ab9c', '#6d6a5c', '#34332c'], ['#a9c9e4', '#4d6d8c', '#1d2f42'], ['#dff6ff', '#7fb4e6', '#33457a'], ['#ffffff', '#c3ced6', '#6d7a84']];
function mistletoe(c, e, x, z, h, stage) {
  const post = x - h * 0.6, top = h * 1.72, bar = h * 0.09, bulbs = [];
  for (let i = 0; i < 6; i++) bulbs.push([post + bar * (i % 2 ? 1.1 : -0.1), -h * (0.28 + i * 0.22), h * 0.032, BULBS[i % 5]]);
  for (let i = 0; i < 4; i++) bulbs.push([post + h * (0.24 + i * 0.2), -top + bar * (i % 2 ? 1.15 : 0.5), h * 0.032, BULBS[(i + 1) % 5]]);
  strand(c, e, 'post', z + 6, [post - h * 0.2, -4, x + h * 0.5, top + h * 0.14], bulbs, g => {
    const wood = (px, py, w, q) => { g.fillStyle = fade(g, px, py, q ? px + w : px, q ? py : py + bar, ...POSTS[stage]); g.fillRect(px, py, w, q || bar); };
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(post - h * 0.12, -3, h * 0.34, 6);
    wood(post, -top, bar, top); wood(post - bar * 0.6, -top, h * 1.0); line(g, [[post + bar * 0.6, -top + h * 0.3], [post + h * 0.3, -top + bar]], POSTS[stage][1], bar * 0.6);
    const wire = Array.from({ length: 40 }, (_, i) => [post + bar * (0.5 + 0.75 * Math.sin(i * 0.9)), -h * 0.1 - i * (top - h * 0.12) / 40]); line(g, wire, '#14301d', 1.8);
    // the sprig: a red bow, paired leaves, white berries
    const X = x + h * 0.02, Y = -top + bar, s = h * 0.13;
    line(g, [[X, Y], [X, Y + s * 0.7]], '#c9252f', 2);
    K.glow(g, X, Y + s * 1.4, s * 2.4, '#d8ffb0', 0.35);
    for (const [a, k] of [[-1.15, 1.25], [1.15, 1.25], [-0.62, 1.5], [0.62, 1.5], [-0.12, 1.45], [0.2, 1.2]]) { g.save(); g.translate(X, Y + s * 0.75); g.rotate(-a); g.beginPath(); g.ellipse(0, s * k * 0.55, s * 0.27, s * k * 0.58, 0, 0, Math.PI * 2); g.fillStyle = fade(g, -s * 0.3, 0, s * 0.3, 0, '#8fd35c', '#3f9440', '#1f5c2a'); g.fill(); g.strokeStyle = '#123a1a'; g.lineWidth = 0.9; g.stroke(); g.restore(); }
    for (const [a, b] of [[-0.3, 1.1], [0.32, 1.15], [0, 1.5], [0.05, 0.98]]) { disc(g, X + a * s, Y + b * s, s * 0.21, '#b9c4b0'); disc(g, X + a * s - s * 0.04, Y + b * s - s * 0.05, s * 0.16, '#ffffff'); }
    for (const q of [-1, 1]) poly(g, [[X, Y + s * 0.6], [X + q * s * 0.85, Y + s * 0.15], [X + q * s * 0.8, Y + s * 0.95]], '#e2303a', '#7c1118', 1);
  });
  // they meet here now and then (events.js); while nothing moves they stay
  if (e.still) embrace(c, e);
}
// On the eve of Three Kings, shoes go out with grass for the camels: five work boots, one for each colour.
// full: the morning after, with a present in each instead of the grass.
function boots(g, x, h, full = false) {
  BULBS.forEach((col, i) => {
    if (!i && moved.hide.has('boot')) return; // a camel has it (events.js)
    const X = x + (i - 2) * h * 0.165, s = h * 0.085;
    if (full) {
      const a = BULBS[(i + 2) % 5], b = BULBS[(i + 4) % 5], w = s * 1.05, y = -s * (2.5 + 0.35 * (i % 2)); g.save(); g.translate(X - s * 0.05, y); g.rotate((i % 2 ? 1 : -1) * 0.12); g.fillStyle = fade(g, -w / 2, 0, w / 2, 0, light(a, 0.25), a, deep(a, 0.4)); g.fillRect(-w / 2, 0, w, s * 1.1); g.fillStyle = b; g.fillRect(-w * 0.1, 0, w * 0.2, s * 1.1); for (const q of [-1, 1]) poly(g, [[0, 0], [q * w * 0.36, -s * 0.46], [q * w * 0.42, -s * 0.04]], b, deep(b, 0.4), 0.8); g.restore();
      line(g, [[X + s * 0.3, -s * 1.7], [X + s * 0.42, -s * 2.7], [X + s * 0.62, -s * 2.86], [X + s * 0.76, -s * 2.62]], '#fff6ea', s * 0.17); for (let q = 0; q < 4; q++) disc(g, X + s * (0.31 + 0.03 * q), -s * (1.86 + 0.24 * q), s * 0.075, '#e2303a');
    } else for (let q = 0; q < 7; q++) line(g, [[X - s * 0.45 + q * s * 0.12, -s * 1.7], [X - s * 0.75 + q * s * 0.24, -s * (2.3 + 0.6 * noise(q + i * 3))]], q % 2 ? '#7fd24e' : '#4c9a34', 1.8);
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(X - s * 0.7, -2, s * 1.9, 5);
    poly(g, [[-0.55, 0], [-0.55, 1.8], [0.45, 1.8], [0.45, 0.85], [1.05, 0.62], [1.15, 0]].map(([a, b]) => [X + a * s, -b * s]), fade(g, X - s, 0, X + s, 0, light(col, 0.15), col, deep(col, 0.4)), 'rgba(0,0,0,.55)', 1.2);
    g.fillStyle = '#1b1d22'; g.fillRect(X - s * 0.62, -s * 0.2, s * 1.84, s * 0.24); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(X - s * 0.55, -s * 1.8, s, s * 0.2);
  });
}

function bucket(g, x, h) {
  poly(g, [[x - h * 0.42, -h * 0.9], [x + h * 0.42, -h * 0.9], [x + h * 0.32, 0], [x - h * 0.32, 0]], fade(g, x - h * 0.4, 0, x + h * 0.4, 0, '#dfe6ea', '#9aa7b0', '#5a666f'), 'rgba(0,0,0,.55)', 1.2); for (const q of [0.3, 0.62]) line(g, [[x - h * (0.33 + 0.08 * q), -h * q], [x + h * (0.33 + 0.08 * q), -h * q]], 'rgba(0,0,0,.3)', 1.4);
  g.beginPath(); g.ellipse(x, -h * 0.9, h * 0.42, h * 0.1, 0, 0, tau); g.fillStyle = '#4f9fce'; g.fill(); g.strokeStyle = '#e6eef2'; g.lineWidth = 1.4; g.stroke(); g.beginPath(); g.arc(x, -h * 0.86, h * 0.42, Math.PI * 1.08, Math.PI * 1.92); g.strokeStyle = '#7d8a93'; g.stroke();
}
// Camel tracks across the floor to the boots: two toes and a heel, left and right.
function tracks(c, e, x) {
  const half = e.open, z1 = e.full ? 330 : 240;
  e.level(c, 'tracks', { y: 0, z0: 0, z1, half, tw: 1100, th: 420 }, (g, w, h) => {
    const X = (x / half + 1) / 2 * w; for (const [lane, off] of [[0, 0], [-0.1, 0.5], [0.09, 0.25]]) for (let i = 0; i < 15; i++) { const u = (i + off) / 15, px = lerp(w * 0.08, X, u) + (i % 2 ? 9 : -9), py = h * (0.16 + 0.74 * u ** 1.3 + lane) + (i % 2 ? 9 : -9), r = 15; if (py > h * 0.98 || py < 4) continue; for (const q of [-0.45, 0.45]) { g.save(); g.translate(px + r * 0.5, py + q * r); g.rotate(q * 0.4); g.beginPath(); g.ellipse(0, 0, r * 0.95, r * 0.42, 0, 0, tau); g.fillStyle = 'rgba(24,12,4,.55)'; g.fill(); g.restore(); } g.beginPath(); g.ellipse(px - r * 0.45, py, r * 0.7, r * 0.6, 0, 0, tau); g.fillStyle = 'rgba(24,12,4,.42)'; g.fill(); }
  });
}

// ---------- the roof ----------
// The year in lit figures along the back edge, made as the base makes signs at its stage, with the year's animal beside it.
export function yearSign(g, text, x, y, size, stage, lit = true, slots = text.length) {
  const w = size * 0.65 * slots, top = -y - size * 0.98, h = size * 1.02, cols = [...text].map((_, i) => BULBS[i % 4]);
  if (stage < 4) for (const s of [-0.36, 0.36]) { line(g, [[x + s * w, 0], [x + s * w, -y - size * 0.5]], '#22170e', 6); line(g, [[x + s * w, 0], [x + s * w, -y - size * 0.5]], ['#8a6238', '#6d6a5c', '#6f8498', '#7f90bd'][stage], 4); }
  if (stage === 0) { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x - w / 2 + 3, top + 4, w, h); planks(g, x - w / 2, top, w, h, 3, '#7a5230', 7, true); for (const q of [-1, 1]) for (const v of [0.1, 0.9]) disc(g, x + q * w * 0.47, top + h * v, 2.2, '#d9d2c4'); }
  else if (stage === 1) { g.fillStyle = fade(g, 0, top, 0, top + h, '#5d6156', '#34372f'); g.fillRect(x - w / 2, top, w, h); g.strokeStyle = '#a8a99a'; g.lineWidth = 2.6; g.strokeRect(x - w / 2, top, w, h); for (let i = 0; i <= 8; i++) for (const v of [0.05, 0.95]) rivet(g, x - w / 2 + w * (0.02 + 0.12 * i), top + h * v, 1.7, '#8a8c7e'); }
  else if (stage === 2) { g.fillStyle = '#0c131b'; g.fillRect(x - w / 2, top, w, h); g.fillStyle = 'rgba(120,150,180,.16)'; for (let i = 0; i < w / 5; i++) for (let j = 0; j < h / 5; j++) g.fillRect(x - w / 2 + i * 5 + 1, top + j * 5 + 1, 3, 3); g.strokeStyle = '#8fa9bf'; g.lineWidth = 3; g.strokeRect(x - w / 2, top, w, h); }
  else if (stage === 3) { g.fillStyle = fade(g, x - w / 2, top, x + w / 2, top + h, 'rgba(166,207,255,.34)', 'rgba(60,90,170,.2)', 'rgba(166,207,255,.3)'); g.fillRect(x - w / 2, top, w, h); g.strokeStyle = 'rgba(200,240,255,.9)'; g.lineWidth = 1.6; g.strokeRect(x - w / 2, top, w, h); }
  else { g.beginPath(); g.ellipse(x, -4, w * 0.5, 6, 0, 0, tau); g.fillStyle = '#c3ced6'; g.fill(); poly(g, [[x - w * 0.42, -6], [x + w * 0.42, -6], [x + w / 2, top + h], [x - w / 2, top + h]], 'rgba(143,251,228,.2)'); }
  g.font = plateFont(size); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  [...text].forEach((n, i) => {
    const col = cols[i], X = x + (i - (text.length - 1) / 2) * w * 0.888 / slots - size * 0.05, Y = -y - size * 0.13;
    if (!lit) { g.fillStyle = deep(col, 0.55); g.fillText(n, X, Y); return; }
    K.glow(g, X, -y - size * 0.46, size * (stage === 4 ? 0.62 : 0.5), col, stage === 0 ? 0.42 : 0.55);
    if (stage === 3) { g.strokeStyle = light(col, 0.4); g.lineWidth = size * 0.045; g.strokeText(n, X, Y); g.strokeStyle = '#ffffff'; g.lineWidth = size * 0.014; g.strokeText(n, X, Y); } else { g.fillStyle = light(col, 0.35); g.fillText(n, X, Y); }
  });
  if (lit && stage < 2) for (let i = 0; i < 26; i++) { const u = i / 26, P = 2 * (w + h), q = u * P, [a, b] = q < w ? [q, 0] : q < w + h ? [w, q - w] : q < 2 * w + h ? [2 * w + h - q, h] : [0, P - q]; K.glow(g, x - w / 2 + a, top + b, size * 0.075, '#ffdf9a', 0.8); disc(g, x - w / 2 + a, top + b, size * 0.021, '#fff6da'); }
}
export function roofFestive(c, e) {
  const p = pieces(), full = e.full, stage = makeOf(e);
  if (haunted()) spooky.roofBack(c, e);
  if (p.has('caravan')) caravan(c, e);
  roofBack(c, e, lamp, breath);
  if (p.has('pine')) { const x = -e.open + (full ? 34 : 21), w = full ? 58 : 36, h = full ? 66 : 38; for (const s of full ? [-1, 1] : [1]) e.layer(c, 'pine' + s, 24, [x + s * w - h * 0.5, -4, x + s * w + h * 0.5, h * 1.3], g => kadomatsu(g, x + s * w, h)); spot(e, 'pine', x + w, h * 0.5, 24, h * 0.7, h); }
  if (!p.has('year')) return;
  const eve = day.part === 'asado' || day.part === 'party', text = String(eve ? day.year - 1 : day.year), kind = eve ? day.oldAnimal : day.animal, size = full ? 104 : 60, w = size * 2.6, x = full ? 0 : -e.open * 0.02, y = full ? 40 : 30;
  e.layer(c, 'year' + text, 60, [x - w / 2 - 20, 0, x + w / 2 + 20, y + size * 1.15], g => yearSign(g, text, x, y, size, stage));
  if (!kind) return;
  const tall = full ? 132 : 78, X = full ? -w / 2 - 96 : x + w / 2 + 46, look = !e.still && frac(e.t / 9) > 0.7;
  standBig(c, e, kind, look ? 'look' : 'stand', X, 0, 52, tall, { flip: !full, lit: eve && day.part === 'asado' ? 0 : 1 });
  spot(e, eve && kind === 'sheep' ? 'sheep leaving' : kind, X, tall * 0.5, 52, tall * 1.1, tall, !eve && replay ? { label: 'Play midnight again', run: replay } : undefined);
}
// Pine and three cut stalks of bamboo in a straw tub.
function kadomatsu(g, x, h) {
  for (let i = 0; i < 26; i++) { const a = -Math.PI * (0.08 + 0.84 * noise(i * 3)), l = h * (0.42 + 0.26 * noise(i)); line(g, [[x, -h * 0.34], [x + Math.cos(a) * l * 0.8, -h * 0.34 + Math.sin(a) * l]], i % 3 ? '#2c6b38' : '#5fa04c', h * 0.026); }
  for (const [dx, k] of [[-0.15, 0.98], [0.16, 0.84], [0, 1.22]]) { const X = x + dx * h, w = h * 0.14, t = -h * k; poly(g, [[X - w / 2, 0], [X - w / 2, t + w * 1.1], [X + w / 2, t], [X + w / 2, 0]], fade(g, X - w / 2, 0, X + w / 2, 0, '#c9e08a', '#7fb04a', '#3f6a24'), '#24400f', 1); poly(g, [[X - w / 2, t + w * 1.1], [X + w / 2, t], [X + w / 2, t + w * 0.7], [X - w / 2, t + w * 1.8]], '#f0eec0', '#6a8a34', 0.8); for (const q of [0.45, 0.72]) line(g, [[X - w / 2, -h * k * q], [X + w / 2, -h * k * q]], '#33561a', 1.4); }
  g.fillStyle = fade(g, x - h * 0.3, 0, x + h * 0.3, 0, '#e8cf8c', '#c29a4c', '#7a5a22'); g.fillRect(x - h * 0.29, -h * 0.36, h * 0.58, h * 0.36); for (let i = 0; i < 9; i++) line(g, [[x - h * 0.27 + i * h * 0.068, 0], [x - h * 0.27 + i * h * 0.068, -h * 0.36]], 'rgba(90,60,20,.4)', 1); for (const q of [0.1, 0.24]) { line(g, [[x - h * 0.3, -h * q], [x + h * 0.3, -h * q]], '#b3202a', h * 0.034); }
  disc(g, x, -h * 0.17, h * 0.05, '#ffcf4a');
}
// January 5: three riders cross a far ridge behind the roof, a star ahead of them.
function camel(g, x, y, s, step, col) {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.strokeStyle = col; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 2.6;
  for (const [q, o] of [[-9, 0], [-6, 2], [8, 3.4], [11, 1.2]]) { const a = Math.sin(step + o) * 4; g.beginPath(); g.moveTo(q, -15); g.lineTo(q + a * 0.3, -8); g.lineTo(q + a, 0); g.stroke(); }
  g.beginPath(); g.moveTo(-14, -15); g.quadraticCurveTo(-14, -24, -8, -24); g.quadraticCurveTo(-1, -35, 5, -24); g.quadraticCurveTo(12, -25, 14, -19); g.quadraticCurveTo(18, -15, 22, -25); g.quadraticCurveTo(23, -33, 27, -34); g.lineTo(33, -31); g.lineTo(32, -28); g.lineTo(27, -28); g.quadraticCurveTo(25, -14, 14, -12); g.quadraticCurveTo(0, -10, -14, -15); g.fill(); g.beginPath(); g.moveTo(-14, -20); g.lineTo(-17, -12); g.stroke();
  g.beginPath(); g.moveTo(-6, -27); g.quadraticCurveTo(-4, -44, 1, -44); g.quadraticCurveTo(7, -42, 8, -27); g.fill(); g.beginPath(); g.arc(1, -46, 3.6, 0, tau); g.fill(); g.beginPath(); g.moveTo(-2.6, -48.6); g.lineTo(-3, -53); g.lineTo(-0.6, -50.6); g.lineTo(1, -54); g.lineTo(2.6, -50.6); g.lineTo(5, -53); g.lineTo(4.6, -48.6); g.fill(); g.restore();
}
const ridge = u => 0.5 + 0.28 * Math.sin(u * 5.1 + 0.6) + 0.14 * Math.sin(u * 11.7);
function caravan(c, e) {
  const z = 1500, w = e.W / 2 / e.s(z) + 60, h = e.full ? 210 : 150, base = e.full ? 175 : 100, t = e.still ? 40 : e.t + 40, Y = u => base + h * ridge(u);
  e.layer(c, 'ridge', z, [-w, -40, w, base + h * 1.1], g => { const pts = [[-w, 40]]; for (let i = 0; i <= 80; i++) { const u = i / 80; pts.push([-w + 2 * w * u, -Y(u)]); } pts.push([w, 40]); poly(g, pts, fade(g, 0, -base - h, 0, 0, '#3b2c5c', '#241a3e')); line(g, pts.slice(1, -1), 'rgba(255,214,170,.55)', 3); });
  const go = frac(t / 150), s = e.s(z) * (e.full ? 1.5 : 1.35), U = 0.06 + 0.94 * go;
  for (let i = 0; i < 3; i++) { const u = U - i * (e.full ? 0.045 : 0.1); if (u < 0 || u > 1) continue; const [X, y] = e.at(-w + 2 * w * u, Y(u) - 2, z); camel(c, X, y, s, t * 3.2 + i * 1.7, '#170f28'); }
  const [sx, sy] = e.at(-w + 2 * w * Math.min(1, U + 0.16), base + h * 1.5, z), a = e.still ? 1 : 0.82 + 0.18 * Math.sin(e.t * 1.1); glow(c, sx, sy, 34, '#fff2c0', 0.8 * a); for (const q of [0, Math.PI / 2]) { const l = 15 * a; poly(c, [[-l, 0], [0, -1.6], [l, 0], [0, 1.6]].map(([p, v]) => [sx + p * Math.cos(q) - v * Math.sin(q), sy + p * Math.sin(q) + v * Math.cos(q)]), '#fffbe6'); }
  spot(e, 'caravan', -w + 2 * w * clamp(U - 0.05, 0.06, 0.94), base + h * 0.9, z, 160, 90);
}
// Behind the roof: slow fireworks on New Year's Eve, and a tap on the first sun of the year.
export function skyFestive(c, e, sun) {
  if (day.part === 'party') { const hz = -e.cam.y; show(c, e.still ? 3 : e.t + 6, { x0: -e.W * 0.46, x1: e.W * 0.46, y0: hz - (e.full ? 520 : 560), y1: hz - (e.full ? 330 : 420), r: e.full ? 82 : 52 }); }
  if (day.part === 'morning' && sun) spot(e, 'sunrise', e.cam.x + sun[0], -sun[1], 0, 70, 70);
}

// ---------- the other floors ----------
// The deck's middle screen counts down to the visitor's own midnight on the 31st, and says something nice on the rest.
export function deckSign() {
  if (haunted()) return spooky.deckSign();
  if (day.part === 'asado' || day.part === 'party') { const d = now(), left = Math.max(0, Math.ceil((new Date(d.getFullYear(), 11, 31, 24) - d) / 1000)), q = n => String(n).padStart(2, '0'); return [q(Math.floor(left / 3600)) + ':' + q(Math.floor(left / 60) % 60) + ':' + q(left % 60), 'TO MIDNIGHT']; }
  if (day.part) return pieces().has('crown') ? ['THREE KINGS', pieces().has('boots') ? 'BOOTS OUT TONIGHT' : 'CHECK YOUR BOOTS'] : ['HAPPY ' + day.year, 'FROM ALL THE CREW'];
  return pieces().has('presents') ? ['MERRY XMAS', 'FROM ALL THE CREW'] : null;
}
export function deckFestive(c, x, y, w, h, era) {
  const text = deckSign(); if (!text) return;
  c.save(); c.beginPath(); c.rect(x - w / 2, y, w, h); c.clip(); c.fillStyle = '#0c1512'; c.fillRect(x - w / 2, y, w, h); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = era.lampHot;
  let size = h * 0.56; c.font = plateFont(size); const wide = c.measureText(text[0]).width; if (wide > w * 0.9) { size *= w * 0.9 / wide; c.font = plateFont(size); }
  c.fillText(text[0], x, y + h * 0.56); c.fillStyle = era.screen; let small = h * 0.21; c.font = screenFont(small); const sw = c.measureText(text[1]).width; if (sw > w * 0.92) c.font = screenFont(small * w * 0.92 / sw); c.fillText(text[1], x, y + h * 0.84); c.restore();
}
// The vault door's middle: a wreath up to the 30th, then the rope of a Japanese New Year. Painted into the door, so it
// swings with it. R is the door's radius.
export const doorPiece = () => haunted() ? 'face' : day.up.has('wreath') ? 'wreath' : day.up.has('pine') ? 'rope' : null;
export function dressDoor(g, R, make = 0) {
  rimPine(g, R, make, lamp); const kind = doorPiece(); if (!kind) return;
  if (kind === 'face') { spooky.dressDoor(g, R, make, lamp); return; }
  if (kind === 'wreath') {
    const r = R * 0.56; g.save(); g.translate(0, R * 0.02); disc(g, 0, 0, 0.1, '#000'); g.beginPath(); g.arc(R * 0.01, R * 0.02, r, 0, tau); g.lineWidth = R * 0.2; g.strokeStyle = 'rgba(0,0,0,.35)'; g.stroke();
    for (let i = 0; i < 230; i++) { const a = noise(i * 3.3) * tau, q = r + (noise(i * 1.7) - 0.5) * R * 0.17, l = R * (0.07 + 0.05 * noise(i)), b = a + 1.2 + noise(i + 9) * 0.9; line(g, [[Math.cos(a) * q, Math.sin(a) * q], [Math.cos(a) * q + Math.cos(b) * l, Math.sin(a) * q + Math.sin(b) * l]], ['#174f2c', '#2f8a48', '#1f6a38', '#6fbf62'][i % 4], R * 0.017); }
    for (let i = 0; i < 15; i++) { const a = i * tau / 15 + 0.2, col = BULBS[i % 5], x = Math.cos(a) * r, y = Math.sin(a) * r; K.glow(g, x, y, R * 0.12, col, 0.6); disc(g, x, y, R * 0.036, deep(col, 0.3)); disc(g, x, y, R * 0.03, light(col, 0.12)); disc(g, x - R * 0.01, y - R * 0.011, R * 0.01, '#ffffff'); }
    bow(g, 0, -r, R * 0.19, '#d8261f'); g.restore(); return;
  }
  // straw twisted thick in the middle, with folded paper and an orange
  const w = R * 0.8, thick = u => R * (0.045 + 0.075 * (1 - u * u)), Y = u => -R * 0.47 + R * 0.1 * (1 - u * u); for (const [dx, dy, q] of [[R * 0.02, R * 0.03, 'rgba(0,0,0,.4)'], [0, 0, '#d9bf78']]) { const top = [], low = []; for (let i = 0; i <= 24; i++) { const u = i / 12 - 1; top.push([u * w + dx, Y(u) - thick(u) + dy]); low.unshift([u * w + dx, Y(u) + thick(u) + dy]); } poly(g, [...top, ...low], q, q === '#d9bf78' ? '#6d5520' : undefined, R * 0.01); }
  for (let i = 0; i < 26; i++) { const u = (i + 0.5) / 13 - 1, t = thick(u); line(g, [[u * w - t * 0.7, Y(u) + t * 0.9], [u * w + t * 0.7, Y(u) - t * 0.9]], i % 2 ? '#8f7430' : '#f4e2a8', R * 0.016); }
  for (const u of [-0.62, -0.22, 0.22, 0.62]) { const x = u * w, y = Y(u) + thick(u) * 0.8, q = R * 0.075, side = u < 0 ? -1 : 1; for (let i = 0; i < 4; i++) { const X = x + side * (i % 2 ? q * 0.55 : 0) + side * i * q * 0.16, T = y + i * q * 0.82; poly(g, [[X - q * 0.62, T], [X + q * 0.62, T - q * 0.1 * side], [X + q * 0.62, T + q * 0.95], [X - q * 0.62, T + q * 1.05]], i % 2 ? '#d7dde6' : '#ffffff', 'rgba(60,70,90,.55)', 0.8); } }
  for (let i = 0; i < 12; i++) line(g, [[(i - 6) * R * 0.012, -R * 0.3], [(i - 6) * R * 0.02, -R * 0.14 + R * 0.03 * noise(i)]], i % 2 ? '#d9bf78' : '#a88a3c', R * 0.012);
  disc(g, 0, -R * 0.37, R * 0.085, '#8a3f06'); disc(g, 0, -R * 0.37, R * 0.078, fade(g, -R * 0.06, -R * 0.44, R * 0.06, -R * 0.3, '#ffc25a', '#f08a1c', '#b8540a')); for (const q of [-1, 1]) { g.beginPath(); g.ellipse(q * R * 0.06, -R * 0.46, R * 0.055, R * 0.022, q * -0.5, 0, tau); g.fillStyle = '#3f8a3a'; g.fill(); }
}
export const doorSpot = (e, R, cy) => { const kind = doorPiece(); if (kind) spot(e, kind, 0, e.fy - cy + R * (kind === 'wreath' ? 0.56 : 0.4), 0, R * 0.44, R * 0.24); };
export const dayOff = () => ['asado', 'party', 'morning'].includes(day.part);
export function bow(g, x, y, s, col) {
  for (const q of [-1, 1]) { poly(g, [[x, y], [x + q * s * 0.55, y + s * 1.05], [x + q * s * 0.3, y + s * 0.98], [x + q * s * 0.16, y + s * 1.12]], deep(col, 0.25), deep(col, 0.6), 1); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + q * s * 0.4, y - s * 0.8, x + q * s * 1.25, y - s * 0.6, x + q * s, y); g.bezierCurveTo(x + q * s * 1.1, y + s * 0.5, x + q * s * 0.5, y + s * 0.4, x, y); g.fillStyle = fade(g, x, y - s * 0.5, x, y + s * 0.4, light(col, 0.35), col, deep(col, 0.35)); g.fill(); g.strokeStyle = deep(col, 0.6); g.lineWidth = Math.max(0.8, s * 0.04); g.stroke(); }
  g.beginPath(); g.roundRect(x - s * 0.17, y - s * 0.2, s * 0.34, s * 0.4, s * 0.1); g.fillStyle = fade(g, x, y - s * 0.2, x, y + s * 0.2, light(col, 0.4), deep(col, 0.2)); g.fill(); g.stroke();
}
// The hall: a ribbon and a bow round each block of the podium. places come from hall.js.
export function hallFestive(c, e, places) {
  if (haunted()) spooky.hallFront(c, e, places);
  if (!pieces().has('lights')) return;
  hallFront(c, e, places);
  for (const p of places) { const col = ['#ffcf3a', '#3fa7ff', '#e2303a'][p.place - 1] ?? BULBS[p.place % 5], s = Math.min(p.w * 0.17, e.full ? 30 : 20), y = p.y1 - 12; e.layer(c, 'bow' + p.place, 0, [p.x - p.w / 2 - 4, p.y0, p.x + p.w / 2 + 4, p.y1 + s], g => { const h = Math.min(p.y1 - p.y0, s * 4.6); g.fillStyle = fade(g, p.x - s * 0.22, 0, p.x + s * 0.22, 0, light(col, 0.3), col, deep(col, 0.35)); g.fillRect(p.x - s * 0.22, -y, s * 0.44, h * 0.62); g.fillStyle = fade(g, 0, -y + s * 0.1, 0, -y + s * 0.54, light(col, 0.3), deep(col, 0.3)); g.fillRect(p.x - p.w / 2, -y + s * 0.1, p.w, s * 0.4); bow(g, p.x, -y + s * 0.3, s, col); }); }
  const one = places.find(p => p.place === 1); if (one) spot(e, 'bows', one.x, one.y1 - 14, 0, 70, 50);
}
export const statueHat = (g, x, y, w) => { if (haunted()) { g.save(); g.translate(x, y); spooky.witchHat(g, w); g.restore(); } if (pieces().has('santa') || pieces().has('santa hats')) { g.save(); g.translate(x, y); santaHat(g, w); g.restore(); } };
// The key's ride to the vault: a bow on the capsule, and the tube's collars in the five colours. null on an ordinary day.
export const rideColours = () => haunted() ? spooky.HUES : pieces().has('lights') ? BULBS : null;
export const rideBow = () => haunted() ? '#8a45d6' : '#e2303a';

// ---------- the roll-call screen ----------
// A small scene in the screen's own lines, in its bottom corner where nothing is written.
const SHEEP = '<path d="M-9-7q-3-4 1-6q1-4 5-3q3-3 6 0q5-1 5 3q4 2 1 5q0 4-5 3q-3 2-6 0q-6 1-7-2zM9-13q5-2 6 2l-2 4q-4 0-5-3M-5-5v5M-2-4v4M4-4v4M7-5v5"/>', CAMEL = '<path d="M-9-10q0-5 4-5q4-8 8 0q5-1 6 2q3 2 4-5q1-4 5-3l3 2h-4q0 8-6 9q-9 2-20 0M-7-10l-1 10M-4-9l1 9M4-9l-1 9M7-10l2 10M-2-16q1-8 3-8q3 0 3 8M1-24v-3"/>';
const SCENES = {
  xmas: '<path d="M2 42h114M22 42v-5M12 37h20l-7-8h4l-6-7h3l-6-8-6 8h3l-6 7h4zM22 11l1.5 3 3 .4-2.2 2 .6 3-2.9-1.5-2.9 1.5.6-3-2.2-2 3-.4zM56 42V25l16-11 16 11v17M67 42V31h10v11M81 18v-8h4v11"/><g class="fall">' + Array.from({ length: 16 }, (_, i) => `<circle cx="${(i * 37 + 9) % 116}" cy="${(i * 23) % 44}" r="1.1"/>`).join('') + '</g>',
  year: '<path d="M2 42h114M47 42V27M69 42V27M43 31h30M43 37h30"/><g transform="translate(0 41)"><g class="hop">' + SHEEP + '</g><g class="hop b">' + SHEEP + '</g></g>',
  kings: '<path d="M0 41q30-9 60-3t58-4M101 5l1.6 5.4L108 12l-5.4 1.6L101 19l-1.6-5.4L94 12l5.400-1.600z"/><g class="trek">' + [0, 22, 44].map(x => `<g transform="translate(${x} 38) scale(.8)">${CAMEL}</g>`).join('') + '</g>',
};
export function screenFestive() {
  const old = document.querySelector('.screen-festive'), p = pieces(), kind = haunted() ? 'spooky' : p.has('crown') ? 'kings' : p.has('year') ? 'year' : p.has('santa') ? 'xmas' : null;
  if (old?.dataset.kind === kind) return; old?.remove(); if (!kind) return;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'screen-festive'); svg.setAttribute('viewBox', '0 0 118 44'); svg.setAttribute('aria-hidden', 'true'); svg.dataset.kind = kind;
  svg.innerHTML = '<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">' + (kind === 'spooky' ? spooky.SCENE : SCENES[kind]) + '</g>'; document.querySelector('.screen')?.append(svg);
}
