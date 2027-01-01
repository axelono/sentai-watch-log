// The workshop's Three Kings cutouts stand on easels made by the crew.
// All the paint is cached. Only the light in the stars changes during a frame.
import { allFloors, refresh, noise, tau, fade, light, deep, line, poly, disc, glow } from './engine.js';
import { crownHat } from './hats.js';
import { spot } from './taps.js';
export { letter, delivery } from './reyes-events.js';

const ink = '#281527', gold = '#ffc04e', cream = '#fff3b6', sky = '#172657';
const jewels = ['#00ac89', '#e63246', '#3376eb'];

function enamel(g, d, fill, stroke = ink, width = 1.7) {
  const p = new Path2D(d);
  if (fill) { g.fillStyle = fill; g.fill(p); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(p); }
}
function oval(g, x, y, w, h, fill, stroke, width = 1) {
  g.beginPath(); g.ellipse(x, y, w, h, 0, 0, tau); g.fillStyle = fill; g.fill();
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(); }
}
const brass = (g, w) => fade(g, -w, 0, w, 0, '#a04c12', '#ffcc4a', '#fff2a3', '#efa224', '#9e4714');
function stone(g, x, y, r, tint) {
  oval(g, x, y, r * 1.32, r * 1.32, cream, '#823512', r * 0.23);
  disc(g, x, y, r, fade(g, x, y - r, x, y + r, deep(tint, 0.55), tint, light(tint, 0.55)));
  disc(g, x - r * 0.3, y - r * 0.48, r * 0.25, '#fff');
}

// A folded, eight-pointed star. The same template fits the vault and the roof.
function star(g, x, y, r) {
  g.save(); g.translate(x, y); g.scale(r, r);
  const tips = Array.from({ length: 16 }, (_, i) => {
    const a = i * tau / 16, d = i % 2 ? 0.26 : i % 4 ? 0.64 : 1;
    return [Math.cos(a) * d, Math.sin(a) * d * 1.17];
  });
  poly(g, tips, gold, '#683216', 0.09);
  tips.forEach((p, i) => poly(g, [[0, 0], p, tips[(i + 1) % 16]], i % 2 ? '#fff5b0' : '#ed8a13'));
  line(g, [...tips, tips[0]], '#fff4ad', 0.043);
  glow(g, 0, 0, 0.8, '#ffe386', 0.9); disc(g, 0, 0, 0.14, '#fff');
  g.restore();
}

function headdress(g, i, col) {
  if (i === 2) {
    // Baltasar's pleated indigo turban, with a peacock feather pinned to the jewel.
    oval(g, 0, -24, 32, 17, fade(g, -29, -33, 14, -10, '#c8faff', col, '#322166'), ink, 2);
    enamel(g, 'M-30 -17 Q-21 -36 19 -38 Q-1 -33 -10 -12 L-28 -8Z', '#61cbfc', '#17245e');
    enamel(g, 'M-26 -34 Q-7 -20 30 -20 L27 -9 Q-3 -10 -26 -34', col, cream, 2);
    enamel(g, 'M1 -20 Q-1 -49 26 -53 Q28 -34 1 -20', '#14c9b3', gold, 2);
    oval(g, 17, -43, 5, 6, '#192652', cream);
    line(g, [[0, -18], [17, -43]], cream, 1.6);
    enamel(g, 'M-29 -8 Q0 -18 29 -8', null, gold, 4);
    stone(g, 0, -17, 6.5, '#f3375c');
    return;
  }
  g.save(); g.translate(0, -12);
  oval(g, 0, -11, 25, 15, deep(col, 0.45), ink, 2);
  const rim = i ? 'M-25 1 L-30 -30 L-12 -17 L0 -40 L12 -17 L30 -30 L25 1Z'
    : 'M-25 1 L-31 -29 L-17 -18 L-12 -33 L0 -21 L12 -33 L17 -18 L31 -29 L25 1Z';
  enamel(g, rim, brass(g, 30), '#612900', 2.6);
  enamel(g, rim, null, cream, 1.15);
  for (const [x, y] of i ? [[-30, -30], [0, -40], [30, -30]] : [[-31, -29], [-12, -33], [12, -33], [31, -29]]) oval(g, x, y, 2.6, 2.6, cream, '#ad5c10', 1);
  enamel(g, 'M-26 2 Q0 -3 26 2 L27 -7 Q0 -12 -27 -7Z', brass(g, 26), '#9a480c', 1.6);
  for (const x of [-18, 18]) stone(g, x, -3.5, 2.3, '#009897');
  stone(g, 0, -7, 6, col);
  g.restore();
}

function offering(g, i, skin) {
  const metal = brass(g, 16);
  if (i === 0) { // frankincense
    enamel(g, 'M-15 0 Q-14 -10 -5 -12 L0 -17 L5 -12 Q14 -10 15 0 L6 9 L12 13 H-12 L-6 9Z', metal);
    for (const x of [-7, 0, 7]) disc(g, x, -4, 1.7, '#6c331c');
    line(g, [[-15, 0], [15, 0]], cream, 3); oval(g, 0, -16, 3, 3, gold, ink, 1);
  } else if (i === 1) { // gold
    enamel(g, 'M-19 12 V-5 Q-19 -13 -12 -13 H12 Q19 -13 19 -5 V12Z', metal, ink, 2);
    g.fillStyle = '#9e391a'; g.fillRect(-17, -2, 34, 11);
    for (const x of [-12, 12]) line(g, [[x, -10], [x, 10]], cream, 3);
    line(g, [[-18, -3], [18, -3]], '#ffce43', 2); stone(g, 0, 1, 4, jewels[1]);
  } else { // myrrh
    enamel(g, 'M-11 12 Q-17 -2 -5 -7 L-8 -14 H8 L5 -7 Q17 -2 11 12Z', metal);
    oval(g, 0, -15, 9, 2.5, gold, ink); stone(g, 0, -19, 3, jewels[0]);
    enamel(g, 'M-12 0 Q0 4 12 0 V7 Q0 11 -12 7Z', '#1e7fe0', cream, 1.4);
  }
  for (const s of [-1, 1]) {
    const x = s * [16, 20, 14][i];
    oval(g, x, 4, 6, 7, skin, ink, 1.5);
    oval(g, x - s * 3, 1, 3, 4, light(skin, 0.18));
  }
}

// Each king has a different profile, from the way his beard is cut to the shape of his crown.
function king(g, i) {
  const col = jewels[i], skin = ['#e79959', '#ffbc85', '#9d5339'][i], hair = ['#c44d19', '#fffae2', '#302032'][i];
  g.save(); g.translate((i - 1) * 83, i === 1 ? -126 : -114);
  enamel(g, 'M-46 61 Q-43 18 -24 15 Q0 4 24 15 Q43 18 46 61Z',
    fade(g, -45, 0, 45, 0, deep(col, 0.55), col, light(col, 0.16), col, deep(col, 0.65)), gold, 3);
  for (const s of [-1, 1]) {
    line(g, [[s * 35, 28], [s * 27, 50], [s * 33, 54]], deep(col, 0.45), 4);
    line(g, [[s * 31, 21], [s * 20, 43]], cream, 3);
    stone(g, s * 34, 34, 2.5, col);
  }
  const beard = fade(g, -25, -10, 15, 32, light(hair, 0.4), hair, i === 1 ? '#c5b7aa' : deep(hair, 0.46));
  oval(g, 0, 0, 30, 29, beard, ink, 2);
  for (const q of [-26, 26]) oval(g, q, 3, 5, 7, skin, ink, 1.2);
  oval(g, 0, -3, 24, 23, fade(g, 0, -19, -3, 12, deep(skin, 0.34), skin, light(skin, 0.2)));
  const edge = ['Q21 31 0 36 Q-20 34 -25 8', 'Q30 29 15 28 Q13 38 0 40 Q-13 38 -15 28 Q-30 29 -25 8', 'Q18 32 0 31 Q-18 32 -25 8'][i];
  enamel(g, 'M-25 8 L-24 0 Q-16 18 0 10 Q16 18 24 0 L25 8 ' + edge, beard, ink, 1.5);
  for (const s of [-1, 1]) {
    const x = s * 11;
    oval(g, s * 16, 6, 5, 2.7, i === 2 ? '#b3513e' : '#ee835e');
    oval(g, x, 0, 3, 4.2, '#281522');
    disc(g, x - 0.8, -1.7, 1.05, '#fff');
    line(g, [[s * 6, -6], [s * 11, -8], [s * 16, -7]], hair, 3);
  }
  enamel(g, 'M-6 15 Q0 24 6 15', null, i === 2 ? '#ffb47c' : '#632414', 2.1);
  enamel(g, 'M0 8 C-8 6 -9 15 -19 12 Q-11 21 0 13 Q11 21 19 12 C9 15 8 6 0 8Z', light(hair, 0.13), deep(hair, 0.38), 1);
  oval(g, 0, 7, 4.6, 3.6, skin, deep(skin, 0.32));
  headdress(g, i, col);
  g.translate(0, i === 1 ? 49 : 39); offering(g, i, skin);
  g.restore();
}

const lights = [[-146, -114, 19], [146, -114, 19]];
function stage(g, make) {
  g.lineCap = g.lineJoin = 'round';
  const edge = ['#955932', '#b47937', '#b6b9cb', '#63edfc', '#fff3cd'][make];
  // A separate trestle for each of the cutouts. The skyline stays visible between them.
  for (const q of [-1, 1]) {
    line(g, [[146 * q, -110], [146 * q, -5]], ink, 5);
    line(g, [[145 * q, -110], [145 * q, -5]], edge, 2);
  }
  for (const i of [0, 2, 1]) {
    const x = (i - 1) * 83;
    for (const q of [-1, 1]) {
      line(g, [[x + 16 * q, -56], [x + 28 * q, -4]], ink, 10);
      line(g, [[x + 16 * q, -56], [x + 28 * q, -4]], edge, 7);
    }
    king(g, i);
    const y = i === 1 ? -68 : -56;
    g.fillStyle = fade(g, 0, y, 0, y + 13, light(edge, 0.45), edge, deep(edge, 0.55));
    g.fillRect(x - 46, y, 92, 13);
    for (const q of [-1, 1]) disc(g, x + 39 * q, y + 6, 2.4, cream);
  }
  for (const [x, y, r] of lights) star(g, x, y, r);
}

// Keep a clear lane for the year's animal and the camels at the two ends of the roof.
export function roof(c, e) {
  const k = e.full ? 0.82 : Math.min(0.49, e.open / 330), z = 18, y = e.full ? 6 : 5;
  e.layer(c, 'reyes', z, [-176 * k, 0, 176 * k, y + 186 * k], g => {
    g.translate(0, -y); g.scale(k, k);
    stage(g, e.state.stage ?? 0);
  }, { crisp: 1.8 });
  for (const [a, b, r] of lights) {
    const [X, Y] = e.at(a * k, y - b * k, z);
    glow(c, X, Y, r * k * 2.3, '#ffce62', e.still ? 0.65 : 0.58 + 0.27 * Math.sin(e.t * 0.9 + Math.sign(a)));
  }
  for (const [i, name] of ['gaspar', 'melchor', 'baltasar'].entries()) {
    spot(e, name, (i - 1) * Math.max(45, 83 * k), y + 114 * k, z, 78 * k, 94 * k);
  }
}

// The crew used the robe fabric left over from the cutouts for these little standards.
function pennant(g, r, tint) {
  g.save(); g.scale(r / 20, r / 20);
  enamel(g, 'M-21 4 H21 V46 L0 60 L-21 46Z', fade(g, -21, 0, 21, 0, deep(tint, 0.65), tint, deep(tint, 0.4)), gold, 2.6);
  line(g, [[-17, 6], [-17, 43], [0, 54], [17, 43], [17, 6]], '#ffdd87', 1.3);
  line(g, [[-24, 3], [24, 3]], brass(g, 21), 5);
  line(g, [[0, 58], [0, 69]], gold, 3);
  g.translate(0, 34); crownHat(g, 24); g.restore();
}
export function standards(c, e, top, strung, deck) {
  const { full, open } = e, list = [];
  const places = deck ? (full ? [-0.87, -0.62, -0.37, 0.37, 0.62, 0.87] : [-0.77, -0.4, 0.4, 0.77])
    : (full ? [-0.86, -0.69, -0.52, -0.04, 0.13, 0.3, 0.47, 0.64, 0.81] : [-0.83, -0.57, 0.57, 0.83]);
  places.forEach((u, i) => {
    const drop = deck ? (full ? 16 : 8) : top * (0.25 + (i % 2) * 0.036);
    list.push([pennant, open * u, top - drop, deck ? 72 : 118, (deck ? 16 : 23) * (full ? 1 : 0.62), jewels[i % 3], drop]);
  });
  strung(c, e, 'standards', list);
}

// A brass compass rose around the lock. Leave the hub clear for the handle.
export function door(g, R) {
  g.save(); g.scale(R / 100, R / 100); g.lineJoin = g.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    g.save(); g.rotate(i * tau / 3);
    enamel(g, 'M-30 -49 Q0 -69 30 -49 L22 -35 Q0 -48 -22 -35Z', sky, gold, 1.75);
    for (const q of [-1, 1]) stone(g, q * 20, -47, 3.8, jewels[i]);
    star(g, 0, -53, 18); g.restore();
  }
  g.restore();
}

export function ready() { for (const f of allFloors()) refresh(f.name); }

// The same scuffed steel-toe boots sit under the tree and travel with the visiting camel.
// Draw about the heel in units of 20, sole at y=0.
function workBoot(g, col) {
  g.lineCap = g.lineJoin = 'round';
  const rubber = '#191b27', seam = deep(col, 0.55);
  enamel(g, 'M-10 -33 L8 -33 Q7 -17 15 -15 Q23 -14 22 -6 L-10 -5 Z',
    fade(g, -11, -12, 14, -19, seam, col, light(col, 0.14), deep(col, 0.4)), rubber, 1.7);
  enamel(g, 'M-11 -15 L-4 -16 L1 -7 L-11 -6Z', seam, rubber, 1);
  enamel(g, 'M9 -8 Q11 -17 16 -15 Q23 -13 22 -6Z', fade(g, 0, -15, 0, -5, '#83838b', '#3b3843', rubber), rubber, 1.3);
  enamel(g, 'M13 -12 Q16 -14 19 -11', null, '#ceccbb', 1.2);
  enamel(g, 'M-11 -31 L10 -31 L9 -26 L-11 -26Z', fade(g, -10, 0, 10, 0, '#655c4b', '#fff2c1', '#a57836'), rubber, 1);
  enamel(g, 'M-11 -26 L-12 -34 Q-3 -37 10 -34 L10 -30 Q-1 -28 -11 -30Z', fade(g, -10, -35, 8, -30, '#664736', '#372d2a', '#1f1b26'), rubber, 1.2);
  for (let i = 0; i < 3; i++) {
    const x = 2 + i, y = -23 + 4 * i;
    disc(g, x, y, 2.1, seam);
    line(g, [[x, y], [x + 6, y - 1]], '#ffdf99', 1.65);
  }
  line(g, [[-6, -24], [-6, -18]], light(col, 0.45), 1.6);
  enamel(g, 'M-12 -7 H22 Q25 -3 21 -1 H6 L1 -3 L-2 -1 H-12 Z', rubber);
  line(g, [[-10, -7], [20, -7]], '#be9564', 1.2);
  for (const x of [-9, -4, 8, 13, 18]) line(g, [[x, -2], [x, 0]], '#100f16', 3);
}
function hay(g, i) {
  for (let j = 0; j < 12; j++) {
    const x = (j * 7 % 12 - 6) * 1.35, a = x * 2.2 + noise(i * 11 + j) * 5 - 2;
    const h = 45 + 15 * noise(j * 9 + i);
    g.beginPath(); g.moveTo(x, -30); g.quadraticCurveTo(x * 0.6, -44, a, -h);
    g.quadraticCurveTo(x, -44, x + 3.5, -30);
    g.fillStyle = ['#3c712c', '#92d446', '#cbea74', '#45af53'][j % 4]; g.fill();
  }
}
function parcel(g, i, col) {
  g.save(); g.translate(-1, -42 - i % 2 * 4); g.rotate(i % 2 ? 0.11 : -0.12);
  const ribbon = i % 2 ? '#fff3a4' : '#ffda69';
  g.fillStyle = fade(g, -10, 0, 10, 0, light(col, 0.28), col, deep(col, 0.48));
  g.fillRect(-10, -9, 20, 21);
  g.fillStyle = deep(col, 0.5); g.fillRect(-11, -11, 22, 7);
  g.fillStyle = light(col, 0.18); g.fillRect(-11, -11, 22, 5);
  g.fillStyle = ribbon; g.fillRect(-2.3, -11, 4.6, 22);
  enamel(g, 'M0 -11 C-18 -13 -7 -27 0 -11 C7 -27 18 -13 0 -11', null, ribbon, 2.5);
  g.restore();
}
function pail(g) {
  enamel(g, 'M-14 -26 H14 L11 -1 H-11Z', fade(g, -13, 0, 13, 0, '#4b5e69', '#c2d7da', '#78868f', '#273c4c'), ink);
  for (const y of [-7, -18]) line(g, [[-12, y], [12, y]], '#495d68', 1.6);
  oval(g, 0, -26, 14, 4, '#257bb1', '#dce7e8', 2);
  enamel(g, 'M-13 -24 C-12 -48 12 -48 13 -24', null, '#abb9bf', 2);
  line(g, [[-5, -41], [5, -41]], '#513929', 4);
  oval(g, -4, -26, 6, 1.2, '#a1eeff');
}
// Put the last two boots above the others on narrow phones, clear of the robot's feet.
// The red boot is always on the bottom shelf, where the camel can reach it.
export function rackAt(e, x) {
  const tiered = e.open < 235, size = e.full ? 19 : Math.min(14, e.open * 0.066);
  const first = tiered ? e.open - 7 - 5.35 * size : x - size * (e.full ? 5.4 : 4.35);
  return { size, first, tiered };
}
export function rack(c, e, x, kind, missing, colours) {
  const { size, first, tiered } = rackAt(e, x), z = 9, eve = kind === 'boots';
  const left = first - size * (eve && !tiered ? 3 : 0.8);
  const right = first + size * (tiered ? 5.4 : 9.4), h = size * (tiered ? 7.8 : 4.1);
  e.layer(c, kind + (missing ? ' less one' : ''), z, [left, -3, right, h], g => {
    g.translate(first, 0); g.scale(size / 20, size / 20);
    const width = tiered ? 121 : 201;
    oval(g, width / 2 - 15, -2, width / 2, 6, 'rgba(15,8,7,.58)');
    if (tiered) {
      for (const a of [-14, 98]) {
        g.fillStyle = fade(g, a, 0, a + 6, 0, '#73401d', '#cb8746', '#48261a');
        g.fillRect(a, -84, 6, 80);
      }
    }
    for (const y of tiered ? [-86, -12] : [-12]) {
      g.fillStyle = fade(g, 0, y, 0, y + 12, '#ffe595', '#915430', '#503022', '#241b1a');
      g.fillRect(-15, y, width, 12);
      for (let a = 4; a < width - 15; a += 40) disc(g, a, y + 6, 1.7, '#f9d184');
    }
    if (eve) { g.save(); g.translate(tiered ? 3 : -39, tiered ? -86 : -2); pail(g); g.restore(); }
    colours.forEach((col, i) => {
      if (!i && missing) return;
      const upper = tiered && i >= 3;
      g.save(); g.translate(40 * (upper ? i - (eve ? 2 : 2.5) : i), upper ? -86 : -12);
      if (eve) hay(g, i); else parcel(g, i, colours[(i + 2) % 5]);
      workBoot(g, col);
      g.restore();
    });
  }, { crisp: 2 });
  spot(e, kind, (left + right) * 0.5, h * 0.48, z, right - left, h * 0.87);
}

// A clean boot with the grass eaten. Bake it once so it can tumble without repainting the laces.
export function looseBoot(c, e, x, y, angle, size) {
  const pic = e.keep('loose-boot', () => {
    const p = document.createElement('canvas'); p.width = p.height = 96;
    const g = p.getContext('2d'); g.translate(32, 86); g.scale(2, 2); workBoot(g, '#ff4b3e');
    return p;
  });
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(size / 40, size / 40);
  c.drawImage(pic, -32, -86); c.restore();
}
