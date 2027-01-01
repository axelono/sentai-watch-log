// The big decorations: what fills each floor on top of the lights and the tree (Axel, 2026-12-25: "the decorations could
// go harder"). festive.js calls these; which are up comes from js/holidays.js. Garlands and hanging things are painted
// once, in the way the stage makes them; the toys, animals and lucky things are the modelled props of festive-art.js.
// What moves is slow: a train on its track, things on strings that sway, lamps that breathe. Pause motion holds it all.
import { K, lerp, noise, tau, clamp, rgba, light, deep, fade, line, poly, disc } from './engine.js';
import { sheet, plateFont } from './props.js';
import { day } from './day.js';
import { spot } from './taps.js';
import { standProp, prop, kings } from './festive-art.js';
import { moved } from './events.js';

const FIVE = ['#ff4b3e', '#ffd23f', '#3fa7ff', '#54d66a', '#ff7ac0'];
const up = piece => day.up.has(piece), makeOf = e => e.state.stage ?? 0;

// ---------- garlands ----------
// What a garland is made of at each stage: pine from the hill, pine wired with brass, silver tinsel, a tube of cold
// light, white foil. [dark, middle, light, a fleck]
const GREENS = [['#123d22', '#2a7d42', '#7fcf6a', '#c9f0a0'], ['#1d3a1c', '#4a7a34', '#a3bf5a', '#ffd76a'], ['#4d6d7c', '#9fc4d6', '#eefaff', '#ffffff'], ['#0f6f78', '#35d6c8', '#b8fff4', '#ffffff'], ['#8fa8b0', '#dfeef0', '#ffffff', '#8ffbe4']];
export function pine(g, pts, r, make = 0, { balls = 1, seed = 0 } = {}) {
  const [dark, mid, top, fleck] = GREENS[make]; let run = 0; const at = [];
  for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [x, y] = pts[i], l = Math.hypot(x - a, y - b), n = Math.max(1, Math.round(l / (r * 0.2))); for (let q = 0; q < n; q++) at.push([lerp(a, x, q / n), lerp(b, y, q / n), run + l * q / n]); run += l; }
  line(g, pts.map(([x, y]) => [x + r * 0.12, y + r * 0.35]), 'rgba(0,0,0,.4)', r * 1.5); line(g, pts, dark, r * 1.15);
  g.lineCap = 'round'; at.forEach(([x, y], i) => { for (let q = 0; q < 3; q++) { const n = i * 3 + q + seed, a = noise(n * 1.7) * tau, l = r * (0.62 + 0.5 * noise(n * 2.3)); line(g, [[x, y], [x + Math.cos(a) * l, y + Math.sin(a) * l * 0.92]], [dark, mid, mid, top, mid][(n * 7) % 5], Math.max(0.8, r * (make > 1 ? 0.13 : 0.17))); } if (i % 9 === 4) disc(g, x + r * 0.4 * (noise(i) - 0.5), y - r * 0.3, r * 0.09, fleck); });
  if (balls) for (let s = r * 1.7, i = seed; s < run - r; s += r * 3.1, i++) { const p = at[Math.min(at.length - 1, Math.round(s / run * at.length))]; ball(g, p[0], p[1] + r * 0.34 * (i % 2 ? 1 : -0.6), r * 0.42, FIVE[(i * 2) % 5]); }
}
export function ball(g, x, y, r, col) { disc(g, x + r * 0.12, y + r * 0.2, r * 1.04, 'rgba(0,0,0,.35)'); disc(g, x, y, r, fade(g, x - r, y - r, x + r, y + r, light(col, 0.42), col, deep(col, 0.5))); disc(g, x - r * 0.36, y - r * 0.4, r * 0.22, 'rgba(255,255,255,.85)'); }
// A fat satin bow with two tails.
export function bigBow(g, x, y, s, col) {
  for (const q of [-1, 1]) poly(g, [[x, y], [x + q * s * 0.62, y + s * 1.2], [x + q * s * 0.36, y + s * 1.08], [x + q * s * 0.14, y + s * 1.26]], fade(g, 0, y, 0, y + s * 1.2, col, deep(col, 0.4)), deep(col, 0.6), 0.8);
  for (const q of [-1, 1]) { g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + q * s * 0.4, y - s * 0.85, x + q * s * 1.3, y - s * 0.62, x + q * s * 1.05, y); g.bezierCurveTo(x + q * s * 1.12, y + s * 0.5, x + q * s * 0.5, y + s * 0.42, x, y); g.fillStyle = fade(g, x, y - s * 0.55, x, y + s * 0.45, light(col, 0.4), col, deep(col, 0.4)); g.fill(); g.strokeStyle = deep(col, 0.6); g.lineWidth = Math.max(0.7, s * 0.05); g.stroke(); line(g, [[x + q * s * 0.2, y], [x + q * s * 0.78, y - s * 0.12]], rgba('#000000', 0.22), Math.max(0.7, s * 0.06)); }
  disc(g, x, y, s * 0.24, fade(g, x, y - s * 0.24, x, y + s * 0.24, light(col, 0.45), deep(col, 0.25)));
}
const hang = (x0, x1, y, wide, drop) => { const n = Math.max(1, Math.round((x1 - x0) / wide)), w = (x1 - x0) / n, runs = []; for (let i = 0; i < n; i++) runs.push(Array.from({ length: 17 }, (_, q) => { const u = q / 16; return [x0 + (i + u) * w, y + drop * 4 * u * (1 - u)]; })); return runs; };
// Garland in swags from x0 to x1, its hooks at height y in the room, a bow on each.
export function swagged(c, e, name, z, x0, x1, y, { wide, drop, r, bows = r * 1.35, col = '#d8261f' }) {
  const make = makeOf(e), runs = hang(x0, x1, 0, wide, drop);
  e.layer(c, name, z, [x0 - r * 2, y - drop - r * 2.6, x1 + r * 2, y + r * 2.4], g => { g.translate(0, -y); runs.forEach((p, i) => pine(g, p, r, make, { seed: i * 13 })); if (bows) runs.forEach((p, i) => { bigBow(g, p[0][0], p[0][1], bows, make > 2 ? FIVE[i % 5] : col); if (i === runs.length - 1) bigBow(g, ...p.at(-1), bows, make > 2 ? FIVE[(i + 1) % 5] : col); }); });
}

// ---------- on strings ----------
// One hanging thing, painted with its hook at the top middle. kind: ball, star (folded paper), lantern (red paper),
// cane, bell or number, a foil balloon.
export function trinket(g, kind, r, col, text) {
  if (kind === 'ball') { ball(g, 0, r * 1.3, r, col); g.fillStyle = '#e8c25a'; g.fillRect(-r * 0.2, r * 0.14, r * 0.4, r * 0.28); g.strokeStyle = rgba(light(col, 0.75), 0.9); g.lineWidth = r * 0.09; for (const q of [0, 1]) { g.beginPath(); for (let i = 0; i <= 12; i++) { const u = i / 6 - 1; g.lineTo(u * r * 0.93, r * (1.3 + 0.24 * (q ? 1 : -0.4) + 0.16 * (1 - u * u) + (i % 2 ? 0.1 : -0.06))); } g.stroke(); } return; }
  if (kind === 'star') { for (let i = 0; i < 10; i++) { const a = i * tau / 10 - Math.PI / 2, b = a + tau / 10, p = q => q % 2 ? r * 0.5 : r * 1.12, y = r * 1.2; poly(g, [[0, y], [Math.cos(a) * p(i), y + Math.sin(a) * p(i)], [Math.cos(b) * p(i + 1), y + Math.sin(b) * p(i + 1)]], i % 2 ? light(col, 0.3) : deep(col, 0.14), deep(col, 0.35), 0.7); } K.glow(g, 0, r * 1.2, r * 1.5, col, 0.4); disc(g, 0, r * 1.2, r * 0.13, '#fff6d6'); return; }
  if (kind === 'lantern') { const w = r, h = r * 1.22, y = r * 1.5; K.glow(g, 0, y, r * 2.2, col, 0.5); g.beginPath(); g.ellipse(0, y, w, h, 0, 0, tau); g.fillStyle = fade(g, -w, 0, w, 0, deep(col, 0.35), light(col, 0.4), col, deep(col, 0.42)); g.fill(); g.save(); g.clip(); for (let i = -5; i <= 5; i++) { const q = y + i * h / 5.5; g.beginPath(); g.ellipse(0, q, w * 1.05, h * 0.1, 0, 0, Math.PI); g.strokeStyle = 'rgba(80,10,6,.4)'; g.lineWidth = r * 0.05; g.stroke(); } g.restore(); for (const [q, t] of [[y - h, -1], [y + h, 1]]) { g.fillStyle = fade(g, -w * 0.5, 0, w * 0.5, 0, '#6a4a12', '#f0c65a', '#5a3c0c'); g.fillRect(-w * 0.46, q - r * 0.12 + t * r * 0.02, w * 0.92, r * 0.22); } for (let i = -2; i <= 2; i++) line(g, [[i * r * 0.07, y + h], [i * r * 0.11, y + h + r * 0.62]], i % 2 ? '#c9252f' : '#ff7a5a', r * 0.06); g.fillStyle = '#fff3cf'; g.font = plateFont(r * 0.98); g.textAlign = 'center'; g.fillText(text ?? '', 0, y + r * 0.35); return; }
  const y = r * 1.05; g.font = plateFont(r * 2.5); g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = r * 0.52; g.strokeStyle = deep(col, 0.35); g.strokeText(text, 0, y + r * 0.95); g.lineWidth = r * 0.34; g.strokeStyle = col; g.strokeText(text, 0, y + r * 0.95); g.fillStyle = light(col, 0.3); g.fillText(text, 0, y + r * 0.95); g.save(); g.globalCompositeOperation = 'lighter'; disc(g, -r * 0.4, y - r * 0.55, r * 0.15, 'rgba(255,255,255,.8)'); g.restore();
}
// list: [kind, x, y, z, r, colour, how far up its string goes, text]. They sway, each at its own pace.
export function strung(c, e, name, list) {
  list.forEach(([kind, x, y, z, r, col, cord, text], i) => {
    const s = e.s(z), X = e.X(x, z), Y = e.Y(y, z); if (X + r * 2 * s < -e.W / 2 || X - r * 2 * s > e.W / 2 || Y - cord * s > e.view[1] || Y + r * 4 * s < e.view[0]) return;
    const k = s * e.dpr, w = r * 4.4, h = r * 4.2, pic = e.keep(name + i, () => { const p = document.createElement('canvas'); p.width = Math.ceil(w * k); p.height = Math.ceil(h * k); const g = p.getContext('2d'); g.lineCap = g.lineJoin = 'round'; g.scale(k, k); g.translate(w / 2, r * 0.5); if (typeof kind === 'function') kind(g, r, col); else trinket(g, kind, r, col, text); return p; });
    c.save(); c.translate(X, Y - cord * s); if (!e.still) c.rotate(0.05 * Math.sin(e.t * (0.6 + 0.3 * noise(i * 3)) + i * 1.9)); line(c, [[0, 0], [0, cord * s + r * 0.2 * s]], 'rgba(230,220,200,.75)', 1.1); c.drawImage(pic, -w / 2 * s, (cord - r * 0.5) * s, w * s, h * s); c.restore();
  });
}

// ---------- the hangar ----------
const track = (e, h) => ({ cx: 0, cz: h.full ? 128 : 92, rx: e.open * (h.full ? 0.86 : 0.8), rz: h.full ? 112 : 80 });
function rails(c, e, T) {
  const z1 = T.cz * 2 + 20; e.level(c, 'toytrack', { y: 0.4, z0: 0, z1, half: e.open, tw: 1200, th: 460 }, (g, w, h) => {
    const X = x => (x / e.open + 1) / 2 * w, Y = z => (1 - z / z1) * h, n = 74, at = (a, k) => [X(T.cx + Math.cos(a) * (T.rx + k)), Y(T.cz + Math.sin(a) * (T.rz + k))];
    for (let i = 0; i < n; i++) { const a = i * tau / n; line(g, [at(a, -9), at(a, 9)], 'rgba(0,0,0,.5)', 13); line(g, [at(a, -9), at(a, 9)], i % 2 ? '#a8703a' : '#8a5628', 9); }
    for (const k of [-5, 5]) { const p = Array.from({ length: 91 }, (_, i) => at(i * tau / 90, k)); line(g, p, '#2a2d33', 8); line(g, p, '#dfe6ea', 4); }
  });
}
// The toy train goes round everything. Called once for the far half of its track, before the people and the tree, and
// once for the near half.
function train(c, e, h, near) {
  const T = track(e, h), u = h.full ? 0.42 : 0.33, gap = 128 * u / T.rx, a0 = e.still ? -1.9 : e.t * (h.full ? 26 : 19) / T.rx - 1.9, cars = [['engine', 0], ['wagon0', 1], ['wagon1', 2], ['wagon0', 3]].slice(0, h.full ? 4 : 3).map(([name, i]) => { const a = a0 - i * gap; return { name, x: T.cx + Math.cos(a) * T.rx, z: T.cz + Math.sin(a) * T.rz, dx: -Math.sin(a) }; }).filter(q => (q.z < T.cz) === near).sort((p, q) => q.z - p.z);
  for (const q of cars) standProp(c, e, q.name, q.x, 1, q.z, u, { flip: q.dx < 0, wide: clamp(Math.abs(q.dx) * 1.25, 0.4, 1), shade: 0.34 });
  if (near) {
    // Leave the boots and the flock their own tap targets.
    const reyes = kings();
    spot(e, 'train', T.cx - T.rx * (reyes ? 0.61 : 0.3), 16, T.cz - T.rz, T.rx * (reyes ? 0.39 : 0.9), 34);
  }
}
// What stands about the floor. Far to near; x in halves of the opening.
const FLOOR = {
  toys: { full: [['soldier', -0.53, 150, 0.8], ['soldier', -0.16, 150, 0.8, 1], ['snowman', -0.05, 90, 0.66], ['cane', -0.93, 190, 0.9], ['cane', 0.34, 210, 0.9], ['deer', 0.27, 120, 0.8, 1]], phone: [['soldier', -0.4, 170, 0.62], ['soldier', 0.4, 170, 0.62, 1], ['snowman', 0.33, 72, 0.5]] },
  lucky: { full: [['barrels', 0.36, 170, 0.95], ['mochi', 0.22, 60, 0.66], ['daruma', 0.33, 44, 0.6]], phone: [['barrels', 0.34, 150, 0.62], ['daruma', 0.3, 40, 0.42]] },
  camels: { full: [['camel0', -0.42, 190, 0.98], ['camel1', -0.22, 160, 0.98], ['camel2', 0.3, 176, 0.98]], phone: [['camel0', -0.56, 150, 0.66], ['camel1', -0.24, 176, 0.66], ['camel2', 0.34, 160, 0.66]] },
};
export function hangarBack(c, e, h) {
  const { full, top, stage } = h, o = e.open, eve = day.part === 'asado' || day.part === 'party' || day.part === 'morning';
  if (up('lights')) {
    const y = top * (full ? 0.86 : 0.88);
    swagged(c, e, 'pine', full ? 60 : 44, -o * 1.02, o * 1.02, y, { wide: full ? 260 : 150, drop: full ? 46 : 30, r: full ? 12 : 8.5 });
    if (kings()) kings().standards(c, e, top, strung, false);
    else {
      const New = up('lanterns'), n = full ? 9 : 6, list = [];
      for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1, z = 70 + 150 * noise(i * 5 + 2), r = (full ? 19 : 11.5) * (0.85 + 0.4 * noise(i * 3)), low = top * (full ? 0.6 + 0.12 * noise(i * 7) : 0.68 + 0.1 * noise(i * 7)); if (!full && Math.abs(u) < 0.3) continue; list.push([New ? (i % 3 === 2 ? 'star' : 'lantern') : i % 2 ? 'star' : 'ball', u * o * 1.02, low, z, r, New ? (i % 3 === 2 ? '#ffcf4a' : '#e2352b') : FIVE[(i * 2 + 1) % 5], top - low, New && i % 3 !== 2 ? 'V' : '']); }
      strung(c, e, New ? 'lantern' : 'bauble', list);
    }
  }
  if (up('star')) standProp(c, e, 'star', full ? o * 0.06 : 0, top * (full ? 0.5 : 0.52), 200, full ? 1.15 : 0.8, { shade: 0, turn: e.still ? 0 : 0.04 * Math.sin(e.t * 0.7), up: 170 });
  if (up('toys') && !eve) { rails(c, e, track(e, h)); train(c, e, h, false); }
  for (const kind of ['camels', 'lucky', 'toys']) if (up(kind) && !(eve && kind !== 'lucky')) {
    const list = FLOOR[kind][full ? 'full' : 'phone'].filter(q => !(up('camels') && kind === 'toys') && !(eve && q[2] < 100)); [...list].sort((a, b) => b[2] - a[2]).forEach(([name, x, z, u, flip]) => standProp(c, e, name, x * o, 0, z, u, { flip: !!flip }));
    // At Reyes the daruma is easier to reach on the deck. Leave the camel's head clear on phones.
    if (!list.length || (kind === 'lucky' && kings())) continue;
    const [, x, z, u] = list.at(-1);
    if (kind === 'camels' && !full) spot(e, kind, x * o, 101 * u, z, 100 * u, 78 * u);
    else spot(e, kind, x * o, 60 * u, z, 130 * u, 130 * u);
  }
}
export function hangarFront(c, e, h) { if (up('toys') && !['asado', 'party', 'morning'].includes(day.part)) train(c, e, h, true); }
// Under the tree: the modelled parcels, three on a phone.
export function parcels(c, e, x, z, tall) {
  const u = tall / 158; for (const [name, dx, dz, k] of [['gift1', 0.02, 6, 0.62], ['gift0', -0.29, 0, 0.6], ['gift2', 0.33, -2, 0.74], ['gift1', -0.14, -12, 0.42], ['gift0', 0.16, -14, 0.4]]) standProp(c, e, name, x + dx * tall, 0, z + dz, k * u, { flip: dx > 0, shade: 0.3 });
}
// The manger the workshop made out of scrap.
export function crib(c, e, x, z, u) { if (!up('crib')) return; standProp(c, e, 'crib', x, 0, z, u); spot(e, 'crib', x, 60 * u, z, 170 * u, 120 * u); }

// The arch of balloons over the party, with the year in foil under it. (x, y): the middle of its foot.
export function balloons(c, e, x, y, z, w, h, text) {
  if (!up('balloons')) return; const n = Math.round(w * 0.16), cols = [...FIVE, '#ffcf4a'];
  e.layer(c, 'arch', z, [x - w * 0.62, y - 10, x + w * 0.62, y + h * 1.25], g => {
    g.translate(0, -y); const spots = []; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n, q = [x - Math.cos(a) * w * 0.5, -(Math.sin(a) ** 0.8) * h]; for (let k = 0; k < 3; k++) { const b = noise(i * 7 + k * 3) * tau, d = k ? w * 0.028 : 0; spots.push([q[0] + Math.cos(b) * d, q[1] + Math.sin(b) * d, w * (0.021 + 0.016 * noise(i * 3 + k)), cols[(i * 2 + k) % 6]]); } }
    for (const [a, b, r, col] of spots) { g.beginPath(); g.ellipse(a, b, r, r * 1.14, 0, 0, tau); g.fillStyle = fade(g, a - r, b - r, a + r, b + r, light(col, 0.5), col, deep(col, 0.45)); g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 0.7; g.stroke(); g.beginPath(); g.ellipse(a - r * 0.35, b - r * 0.45, r * 0.24, r * 0.15, -0.7, 0, tau); g.fillStyle = 'rgba(255,255,255,.85)'; g.fill(); }
  });
  const r = w * (e.full ? 0.044 : 0.062); strung(c, e, 'foil', [...text].map((q, i) => ['foil', x + (i - (text.length - 1) / 2) * r * 2.6, y + h * 0.8, z - 4, r, '#f0b429', h * 0.12, q]));
}

// ---------- the roof ----------
// Strings of lamps from the top of a mast down to the roof all round, a tree made of light you can see from the road.
export function lightTree(c, e, lamp, breath) {
  if (!up('tree')) return;
  const full = e.full, make = makeOf(e), H = full ? 196 : 104, w = full ? 170 : 62, x = full ? -e.open * 0.1 : e.open * 0.04, z = full ? 200 : 120, n = 9, per = full ? 17 : 11, r = full ? 4.6 : 2.7, box = [x - w - 20, -6, x + w + 20, H * 1.16], bulbs = [];
  for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1; for (let q = 0; q < per; q++) { const v = (q + 0.5) / per; bulbs.push([x + u * w * v ** 1.12, -H * (1 - v) + (1 - Math.abs(u)) * 5 * v, r, FIVE[(q + (i % 2)) % 5]]); } }
  e.layer(c, 'lighttree', z, box, g => {
    g.fillStyle = fade(g, x - 3, 0, x + 3, 0, '#c9ced4', '#5a636c'); g.fillRect(x - (full ? 4 : 2), -H, full ? 8 : 4, H); for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1; g.beginPath(); for (let q = 0; q <= 12; q++) { const v = q / 12; g.lineTo(x + u * w * v ** 1.12, -H * (1 - v) + (1 - Math.abs(u)) * 5 * v); } g.strokeStyle = 'rgba(20,34,28,.85)'; g.lineWidth = full ? 1.8 : 1.1; g.stroke(); }
    const s = H * 0.085, y = -H * 1.03; K.glow(g, x, y, s * 3, '#ffd76a', 0.9); g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * tau / 16 - Math.PI / 2, q = i % 2 ? s * 0.42 : i % 4 ? s * 0.8 : s * 1.3; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fillStyle = fade(g, 0, y - s, 0, y + s, '#ffffff', '#ffd23f'); g.fill(); g.strokeStyle = '#b9780e'; g.lineWidth = 1; g.stroke();
    for (const b of bulbs) lamp(g, ...b, false, make);
  });
  for (const i of [0, 1]) e.layer(c, 'lighttreelit' + i, z, box, g => bulbs.forEach((b, j) => { if (j % 2 === i) lamp(g, ...b, true, make); }), { mode: 'lighter', alpha: breath(e, i) });
}
export function roofBack(c, e, lamp, breath) { lightTree(c, e, lamp, breath); }
export function roofFront(c, e) {
  const full = e.full, o = e.open;
  if (kings()) kings().roof(c, e);
  if (up('lights')) swagged(c, e, 'railpine', 4, -o - 30, o + 30, full ? 27 : 17.5, { wide: full ? 116 : 62, drop: full ? 11 : 6.5, r: full ? 7 : 3.7, bows: full ? 10 : 5.6 });
  if (up('sleigh')) { // the robot reindeer, harnessed to more presents than they can pull
    const u = full ? 0.72 : 0.46, z = 60, x = full ? o * 0.02 : -o * 0.02, step = 118 * u, n = full ? 3 : 2, hop = i => e.still ? 0 : 1.6 * Math.max(0, Math.sin(e.t * 1.7 + i * 2.1)), head = x + step * (n - 0.4);
    const go = moved.sleigh; standProp(c, e, 'wagon0', x - 128 * u + go, 0, z, u * 1.42);
    const P = (a, y) => e.at(a, y, z); c.beginPath(); c.moveTo(...P(x + go - 60 * u, 30 * u)); for (let i = 0; i < n; i++) c.quadraticCurveTo(...P(x + go + (i - 0.1) * step, 60 * u), ...P(x + go + (i + 0.42) * step, 84 * u)); c.strokeStyle = '#7a1712'; c.lineWidth = Math.max(1.4, 3 * u); c.stroke();
    for (let i = 0; i < n; i++) if (i < n - 1 || !moved.hide.has('deer')) standProp(c, e, 'deer', x + go + (i + 0.35) * step, hop(i) * (go ? 2.4 : 1), z - i, u);
    spot(e, 'sleigh', (x - 150 * u + head) / 2, 70 * u, z, head - x + 150 * u, 130 * u);
  }
  if (up('camels') && full) {
    const x = Math.max(192, o * 0.43);
    for (let i = 0; i < 3; i++) standProp(c, e, 'camel' + i, x + i * 72, 0, 70 - i * 6, 0.66);
    spot(e, 'rooftop', x + 72, 51, 64, 211, 83);
  }
  if (up('lucky')) {
    if (full && !up('camels')) {
      const x = kings() ? Math.max(210, o * 0.38) : o * 0.34;
      standProp(c, e, 'barrels', x, 0, 66, 0.72);
      standProp(c, e, 'daruma', x + o * 0.16, 0, 60, 0.6);
    } else if (!full && !kings()) standProp(c, e, 'daruma', -o * 0.52, 0, 40, 0.36);
  }
}

// ---------- the command deck ----------
export function deckBack(c, e, top) {
  if (!up('lights')) return; const full = e.full, o = e.open;
  // paper chains across the ceiling in the five colours, and what hangs from them
  for (const [i, z] of [[0, 300], [1, 210]]) { const y = top * (full ? 0.985 : 0.985) - i * 3, r = full ? 8 : 5.4, runs = hang(-o * 1.25, o * 1.25, 0, full ? 300 : 190, full ? 60 : 40); e.layer(c, 'chain' + i, z, [-o * 1.3, y - 80, o * 1.3, y + 14], g => { g.translate(0, -y); let k = i * 2; for (const run of runs) { const pts = []; for (let q = 1; q < run.length; q++) { const [a, b] = run[q - 1], [x1, y1] = run[q], l = Math.hypot(x1 - a, y1 - b), m = Math.max(1, Math.round(l / (r * 1.5))); for (let j = 0; j < m; j++) pts.push([lerp(a, x1, j / m), lerp(b, y1, j / m)]); } pts.forEach(([x, q], j) => { const col = FIVE[(k + j) % 5]; g.beginPath(); g.ellipse(x, q, r, j % 2 ? r * 0.92 : r * 0.4, 0, 0, tau); g.strokeStyle = deep(col, 0.45); g.lineWidth = r * 0.62; g.stroke(); g.strokeStyle = light(col, 0.1); g.lineWidth = r * 0.42; g.stroke(); }); k += pts.length; } }); }
  if (kings()) return kings().standards(c, e, top, strung, true);
  const list = [], n = full ? 8 : 4; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1, New = up('lanterns'), cord = full ? 24 : 12; list.push([New ? 'lantern' : i % 2 ? 'ball' : 'star', u * o * 1.05, top - cord, 190, full ? 15 : 8.5, New ? '#e2352b' : FIVE[(i + 1) % 5], cord, New ? 'V' : '']); } strung(c, e, 'deckhang', list);
}
export function deckFront(c, e) {
  const full = e.full, o = e.open; if (!up('lights')) return;
  crib(c, e, o * (full ? -0.62 : -0.62), 14, full ? 0.66 : 0.5);
  if (up('lucky')) {
    const x = o * (full ? 0.26 : 0.28), u = full ? 0.62 : 0.42;
    standProp(c, e, 'mochi', -x, 0, 26, u);
    if (!moved.hide.has('daruma')) standProp(c, e, 'daruma', x, 0, 26, u);
    if (kings()) spot(e, 'lucky', x, 54 * u, 26, 100 * u, 100 * u);
    return;
  }
  for (const s of [-1, 1]) if (s > 0 || !moved.hide.has('soldier')) standProp(c, e, 'soldier', s * o * (full ? 0.17 : 0.27), 0, 26, full ? 0.56 : 0.36, { flip: s > 0 });
  if (full) for (const s of [-1, 1]) standProp(c, e, 'cane', s * o * 0.94, 0, 30, 0.7, { flip: s > 0 });
}

// ---------- the vault ----------
// Garland round the edge of the door, between its bars. Painted into the door.
export function rimPine(g, R, make, lamp) {
  if (!up('lights')) return;
  for (let i = 0; i < 6; i++) { const a0 = i * tau / 6 + tau / 12 - Math.PI / 2 + 0.17, a1 = a0 + tau / 6 - 0.34, r = R * 0.905, pts = Array.from({ length: 18 }, (_, q) => { const a = lerp(a0, a1, q / 17), d = r - R * 0.045 * Math.sin(q / 17 * Math.PI); return [Math.cos(a) * d, Math.sin(a) * d]; }); pine(g, pts, R * 0.055, make, { balls: 0, seed: i * 31 }); for (let q = 1; q < 17; q += 3) { const [x, y] = pts[q], col = FIVE[(i + q) % 5]; lamp(g, x, y, R * 0.026, col, false, make); K.glow(g, x, y, R * 0.1, col, 0.55); } }
  for (let i = 0; i < 6; i++) { const a = i * tau / 6 + tau / 12 - Math.PI / 2; bigBow(g, Math.cos(a) * R * 0.76, Math.sin(a) * R * 0.76, R * 0.085, make > 2 ? FIVE[i % 5] : '#d8261f'); }
}
// Either side of the door on a wide screen: garland along the wall and what stands under it. (0, 0) is the room's top left.
export const wallKey = () => (up('lights') ? 'lights' : '') + (up('lucky') ? 'lucky' : '') + (up('lights') && sheet('festive-props').ok);
export function vaultWall(c, G) {
  if (!up('lights') || !G.full) return;
  if (!G.deco) { const k = G.k, p = document.createElement('canvas'); p.width = Math.ceil(G.w * k); p.height = Math.ceil(110 * k); const g = p.getContext('2d'); g.lineCap = g.lineJoin = 'round'; g.scale(k, k); const runs = hang(0, G.w, 22, 190, 40); runs.forEach((q, i) => pine(g, q, 11, G.stage, { seed: i * 13 })); runs.forEach((q, i) => bigBow(g, q[0][0], q[0][1], 15, G.stage > 2 ? FIVE[i % 5] : '#d8261f')); G.deco = p; }
  c.drawImage(G.deco, 0, 0, G.w, G.deco.height / G.k);
  const y = G.h - 12, New = up('lucky'); for (const s of [-1, 1]) for (const [name, d, u] of New ? [[s < 0 ? 'barrels' : 'mochi', 1.62, 1.05], ['daruma', 2.5, 0.85]] : [['deer', 2.62, 1.05], ['soldier', 1.6, 1.05], ['gift' + (s < 0 ? 0 : 1), 2.02, 0.8], ['gift2', 3.05, 0.7]]) prop(c, name, G.cx + s * G.R * d, y, u, { flip: s > 0 });
}
// ---------- the trophy hall ----------
export function hallBack(c, e, top, z, columns) {
  if (!up('lights')) return; const full = e.full, o = e.open, make = makeOf(e);
  swagged(c, e, 'hallpine', z, -o * 1.25, o * 1.25, top * (full ? 0.9 : 0.9), { wide: full ? 210 : 120, drop: full ? 40 : 24, r: full ? 11 : 7.5 });
  for (const [x, w, cz] of columns) e.layer(c, 'wound' + Math.round(x), cz, [x - w, 0, x + w, top * 0.96], g => { const turns = 6, pts = []; for (let i = 0; i <= turns; i++) { const y0 = -top * (0.06 + 0.86 * i / (turns + 1)), y1 = y0 - top * 0.86 / (turns + 1) * 0.62; pts.push([[x - w * 0.56, y0], [x, (y0 + y1) / 2 + 4], [x + w * 0.56, y1]]); } pts.forEach((p, i) => { pine(g, p, w * 0.17, make, { balls: 0, seed: i * 17 }); for (const q of [0, 1, 2]) { const col = FIVE[(i + q) % 5]; K.glow(g, p[q][0], p[q][1], w * 0.3, col, 0.6); disc(g, p[q][0], p[q][1], w * 0.075, light(col, 0.3)); } }); });
}
export function hallFront(c, e, places) {
  if (!up('lights') || !places.length) return;
  const full = e.full, x0 = Math.min(...places.map(p => p.x - p.w / 2)), x1 = Math.max(...places.map(p => p.x + p.w / 2)), y0 = Math.min(...places.map(p => p.y0)), New = up('lucky');
  for (const p of places) if (p.place > 1 && p.place < 4) standProp(c, e, 'bells', p.x, p.y1 + (full ? 26 : 8), 110, full ? 1.1 : 0.62, { shade: 0, turn: e.still ? 0 : 0.05 * Math.sin(e.t * 0.9 + p.place), up: 118 });
  if (!full) return;
  for (const s of [-1, 1]) { const x = s < 0 ? x0 - 92 : x1 + 92; standProp(c, e, New ? s < 0 ? 'barrels' : 'mochi' : 'soldier', x, 0, 60, New ? 0.95 : 1.1, { flip: s > 0 }); if (!New) for (const [name, dx, dz, k] of [['gift0', 58, 30, 0.8], ['gift1', 96, 44, 0.8], ['gift2', 80, 16, 0.62]]) standProp(c, e, name, x + s * dx, 0, dz, k, { flip: s < 0 }); }
}
