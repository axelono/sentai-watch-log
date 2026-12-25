// The world outside the cut-away: sky and city of the era, the grounds level with the hangar, and the rock under them.
// The whole view shares one ground line, so the city sinks behind the base as the page is scrolled down to it. Wide
// screens see it either side of the building; phones see it over the roof.
import { K, clamp, lerp, tau, noise, rgba, light, deep, fade, line, poly, disc, glow, frac, ease, floorOf } from './engine.js';
import { groundWings, skyWing } from './wings.js';
import { skyFestive } from './festive.js';
import { arc } from './day.js';
import { stageOfEra } from './looks.js';
import { range, country, road, cabin } from './country.js';
import { models, truck, machine, crew, stand, walker, panel, girder, tower, hazard, pipe, lampStrip, flatFont, plateFont, blot, crate, once } from './props.js';

// The ground's height in this room's world.
export const groundOf = e => { const h = floorOf('hangar'); return h ? e.f.top + e.fy - (h.top + h.e.fy + h.e.rise) : 0; };

export function sky(c, e, era) {
  const hz = -e.cam.y, top = hz - 900;
  const g = c.createLinearGradient(0, hz, 0, top);
  [[0, 3], [0.16, 3], [0.34, 2], [0.62, 1], [1, 0]].forEach(([k, i]) => g.addColorStop(k, era.sky[i]));
  c.fillStyle = g; c.fillRect(-e.W / 2, -e.fy, e.W, e.H);
  const stars = era.night ? 1 : era.noon ? 0 : 0.4; // by night down to the mountains
  if (stars) for (let i = 0; i < (era.night ? 110 : 50); i++) { const x = (noise(i) - 0.5) * e.W, y = hz - (era.night ? 150 : 420) - (era.night ? 720 : 480) * noise(i + 50); if (y > e.view[0] && y < e.view[1]) disc(c, x, y, 0.5 + noise(i + 9), rgba('#ffffff', stars * (0.3 + 0.6 * noise(i + 20)))); }
  // the sun crosses from left to right through the day and the moon through the night; the first sunrise of the year has its own
  const up = !era.rise || e.still ? 1 : ease(clamp(e.t / 55, 0, 1)), u = arc(), w = e.W * (e.full ? 0.44 : 0.36), low = e.full ? 10 : 140, high = e.full ? 420 : 330;
  const sx = era.rise ? e.W * (e.full ? 0.4 : 0.3) : lerp(-w, w, u), sy = hz - (era.rise ? lerp(e.full ? 20 : 150, e.full ? 210 : 290, up) : lerp(low, high, Math.sin(u * Math.PI)));
  if (up < 1) { c.fillStyle = `rgba(16,20,58,${0.5 * (1 - up)})`; c.fillRect(-e.W / 2, -e.fy, e.W, e.H); }
  glow(c, sx, sy, era.moon ? 120 : era.rise ? 300 : 210, era.sun, era.moon ? 0.5 : 0.8); disc(c, sx, sy, era.moon ? 20 : era.rise ? 36 : 30, era.sun); if (era.moon) { disc(c, sx - 6, sy - 4, 4.4, 'rgba(120,132,170,.35)'); disc(c, sx + 5, sy + 6, 3, 'rgba(120,132,170,.35)'); }
  return [sx, sy];
}
export function clouds(c, e, era) {
  for (const [i, z, y, h] of [[0, 5200, 1500, 520], [1, 3600, 1150, 420]]) {
    const w = e.W / e.s(z) * 0.62, drift = frac(e.t * (0.0022 + i * 0.001) + i * 0.4) * 2 - 1;
    e.layer(c, 'cloud' + era.name + i, z, [-w, y, w, y + h], g => {
      for (let k = 0; k < 7; k++) K.cloud(g, lerp(-w * 0.85, w * 0.85, noise(k * 3 + i)), -y - h * (0.18 + 0.5 * noise(k * 5 + i)), 1.4 + 1.5 * noise(k + i), light(era.sky[2], 0.45), rgba(era.sky[1], 0.55), era.sun, 0.14);
    }, { shared: true, alpha: 0.75, dx: drift * w * 0.3 });
  }
}
// Two rows of city, painted flat with lit windows, and one landmark; tall is how high they build at this stage.
const CITY = { 2: { tall: 0.62, land: 0, glass: 0 }, 3: { tall: 1.08, land: 1, glass: 0.3 }, 4: { tall: 1, land: 2, glass: 0.75 } };
// Everything between the sky and the fence that is far away: mountains always, then the wood, the town or the city.
export function far(c, e, era, gy) {
  const stage = stageOfEra(era); range(c, e, era);
  if (stage < 2) country(c, e, era, gy, stage); else city(c, e, era, gy, stage);
}
function city(c, e, era, gy, stage) {
  const { tall, land, glass } = CITY[stage];
  for (const [r, z, n, col, hi] of [[0, 4200, 46, light(era.far, 0.14), 3300 * tall], [1, 2300, 30, era.far, 1900 * tall]]) {
    const w = e.W / 2 / e.s(z) + 400;
    // hazy ground between the far row's feet and the near row's
    if (r) { const a = e.Y(gy, 4200), b = e.Y(gy, 2300); if (b > a) { c.fillStyle = fade(c, 0, a, 0, b, light(era.sky[3], 0.05), light(era.grass, 0.3)); c.fillRect(-e.W / 2, a, e.W, b - a + 2); } }
    e.layer(c, 'city' + era.name + r, z, [-w, -60, w, hi + 900], g => {
      if (r === 0) { g.save(); g.scale(2, 2); landmark(g, era, land); g.restore(); }
      for (let i = 0; i < n * 2; i++) {
        const x = lerp(-w, w, (i + noise(i + r)) / (n * 2)), bw = (r ? 90 : 130) * (0.6 + 0.8 * noise(i * 3 + r)), bh = hi * (0.22 + 0.78 * noise(i * 7 + r) * noise(i * 5 + r)), spire = noise(i * 9 + r) < glass;
        g.fillStyle = fade(g, 0, -bh, 0, 0, col, light(col, 0.16), light(era.sky[2], 0.1));
        if (spire) { g.beginPath(); g.moveTo(x - bw * 0.1, 60); g.quadraticCurveTo(x + bw * 0.2, -bh * 0.7, x + bw * 0.5, -bh * 1.16); g.quadraticCurveTo(x + bw * 0.8, -bh * 0.7, x + bw * 1.1, 60); g.fill(); g.strokeStyle = rgba(era.night ? era.screen : '#ffffff', 0.6); g.lineWidth = 9; for (const q of [0.5, 0.66, 0.8]) { g.beginPath(); g.ellipse(x + bw * 0.5, -bh * q, bw * (0.95 - q * 0.62), bw * 0.12, 0, 0, tau); g.stroke(); } }
        else { g.fillRect(x, -bh, bw, bh + 60); g.fillStyle = rgba('#ffffff', 0.12); g.fillRect(x, -bh, bw * 0.16, bh + 60); }
        if (!spire && noise(i + 70) > 0.6) { g.fillStyle = col; g.fillRect(x + bw * 0.45, -bh - 70, 7, 70); }
        g.fillStyle = era.night ? rgba(i % 4 ? '#ffd98a' : '#a5ecff', 0.85) : rgba(era.sun, 0.62);
        const cw = 9, ch = 13; for (let yy = -bh * (spire ? 0.7 : 1) + 24; yy < -20; yy += 34) for (let xx = x + 14; xx < x + bw - 14; xx += 24) if (noise(xx * 1.3 + yy * 2.1) > 0.62) g.fillRect(xx, yy, cw, ch);
      }
      g.fillStyle = fade(g, 0, -260, 0, 60, rgba(era.sky[3], 0), rgba(era.sky[3], 0.5)); g.fillRect(-w, -260, 2 * w, 320);
    }, { shared: true, dy: gy });
  }
}
function landmark(g, era, land) {
  const col = deep(era.far, 0.06), x = 1300;
  if (land === 0) { // a lattice tower and a row of factory stacks
    for (const X of [-900, 900]) { poly(g, [[X - 170, 60], [X - 26, -1500], [X + 26, -1500], [X + 170, 60]], rgba('#b8432f', 0.75)); for (let i = 0; i < 9; i++) { const y = -i * 165, w = 150 * (1 - i / 10); line(g, [[X - w, y], [X + w * 0.86, y - 160]], '#ffd9b0', 9); line(g, [[X + w, y], [X - w * 0.86, y - 160]], '#ffd9b0', 9); } g.fillStyle = '#fff1dc'; g.fillRect(X - 60, -880, 120, 60); line(g, [[X, -1500], [X, -1880]], '#c9523a', 16); }
  } else if (land === 1) { // a big wheel and twin towers
    for (const X of [-1000, 1000]) { g.lineWidth = 16; g.strokeStyle = light(col, 0.4); g.beginPath(); g.arc(X, -700, 480, 0, tau); g.stroke(); for (let i = 0; i < 12; i++) { const a = i * tau / 12; line(g, [[X, -700], [X + 480 * Math.cos(a), -700 + 480 * Math.sin(a)]], rgba('#ffffff', 0.4), 6); disc(g, X + 480 * Math.cos(a), -700 + 480 * Math.sin(a), 34, ['#e8574a', '#f3c64a', '#58ba87', '#6a9be0'][i % 4]); } poly(g, [[X - 190, 60], [X, -700], [X + 190, 60], [X + 130, 60], [X, -560], [X - 130, 60]], light(col, 0.25)); }
  } else for (const X of [-880, 980]) { // a needle with rings of light
    poly(g, [[X - 90, 60], [X - 22, -1500], [X, -1950], [X + 22, -1500], [X + 90, 60]], fade(g, 0, -1900, 0, 0, light(col, 0.6), light(col, 0.2), col)); for (const y of [-1050, -1200, -1330]) { g.fillStyle = era.lamp; g.fillRect(X - 74, y, 148, 12); glow(g, X, y, 170, era.lamp, 0.4); }
  }
}

// The near town: low blocks and trees between the city and the fence.
function suburb(c, e, era, gy) {
  // rooftops in the haze first, so the city's feet don't end in a line
  for (const [r, z, hi, fog] of [[0, 3300, 520, 0.62], [1, 2350, 330, 0.44], [2, 1700, 210, 0.28]]) {
    const w = e.W / 2 / e.s(z) + 300;
    e.layer(c, 'haze' + era.name + r, z, [-w, -140, w, hi * 1.3], g => {
      const mix = col => window.SentaiKeyTurnKit.mix(col, light(era.sky[3], 0.05), fog), n = 120 - r * 18;
      g.fillStyle = fade(g, 0, -40, 0, 140, mix(light(era.grass, 0.12)), rgba(light(era.grass, 0.2), 0)); g.fillRect(-w, -34, 2 * w, 174);
      for (let i = 0; i < n; i++) {
        const x = lerp(-w, w, (i + 0.8 * noise(i * 3 + r)) / n), k = noise(i * 5 + r * 7), bw = hi * (0.3 + 0.5 * noise(i + r)), bh = hi * (0.18 + 0.75 * k * noise(i * 2 + 4));
        if (k < 0.34) { for (let j = 0; j < 4; j++) disc(g, x + bw * 0.3 * j, -hi * 0.07, hi * (0.1 + 0.07 * noise(i + j)), mix(era.grass)); continue; }
        const col = mix([era.near, light(era.near, 0.25), deep(era.trim, 0.15), era.far][i % 4]); g.fillStyle = fade(g, 0, -bh, 0, 0, light(col, 0.1), col); g.fillRect(x, -bh, bw, bh + 20); g.fillStyle = light(col, 0.3); g.fillRect(x, -bh, bw, hi * 0.02);
        g.fillStyle = rgba(era.night ? '#ffd98a' : era.sun, 0.55); for (let yy = -bh + hi * 0.07; yy < -hi * 0.05; yy += hi * 0.085) for (let xx = x + bw * 0.1; xx < x + bw * 0.85; xx += hi * 0.075) if (noise(xx + yy * 3) > 0.5) g.fillRect(xx, yy, hi * 0.03, hi * 0.04);
      }
    }, { shared: true, dy: gy });
  }
  for (const [r, z, hi] of [[0, 1250, 430], [1, 820, 170]]) {
    const w = e.W / 2 / e.s(z) + 200;
    e.layer(c, 'sub' + era.name + r, z, [-w, -30, w, hi + 40], g => {
      for (let i = 0; i < 46; i++) {
        const x = lerp(-w, w, (i + noise(i * 3 + r)) / 46), k = noise(i * 7 + r);
        if (r === 1 || k > 0.7) { const h = (r ? 70 : 150) * (0.7 + 0.7 * k), q = h * 0.42; line(g, [[x, 20], [x, -h * 0.4]], '#3a2c20', h * 0.07); for (let j = 0; j < 5; j++) disc(g, x + (noise(i + j) - 0.5) * q * 1.3, -h * (0.4 + 0.12 * j), q * (0.62 - 0.07 * j), fade(g, x - q, -h, x + q, 0, light(era.grass, 0.35), era.grass, deep(era.grass, 0.4))); continue; }
        const bw = 80 + 90 * noise(i + 5), bh = hi * (0.3 + 0.6 * noise(i * 5)), col = [light(era.near, 0.22), light(era.near, 0.34), deep(era.trim, 0.25)][i % 3];
        g.fillStyle = fade(g, x, 0, x + bw, 0, light(col, 0.18), col, deep(col, 0.25)); g.fillRect(x, -bh, bw, bh + 30); g.fillStyle = light(col, 0.4); g.fillRect(x - 3, -bh - 6, bw + 6, 8);
        for (let yy = -bh + 14; yy < -10; yy += 26) for (let xx = x + 9; xx < x + bw - 12; xx += 20) { g.fillStyle = noise(xx + yy * 3) > 0.5 ? rgba(era.night ? '#ffd98a' : era.sun, 0.9) : 'rgba(10,16,28,.6)'; g.fillRect(xx, yy, 11, 14); }
        if (k > 0.45) { g.fillStyle = deep(col, 0.3); g.fillRect(x + bw * 0.3, -bh - 24, bw * 0.26, 20); }
      }
    }, { shared: true, dy: gy });
  }
}

// The grounds: apron, road, sheds, and the lorries that come and go. gy is the ground's height here.
export function grounds(c, e, era, gy, wings = groundWings) {
  const stage = stageOfEra(era);
  const edge = e.open + 30, hz = -e.cam.y, y0 = e.Y(gy, 0), L = e.keep('outlamps', () => models().lamps({ ...era.lights, amb: 0.5 }));
  // the land runs from the cut to the horizon
  if (y0 > hz) { const far = e.Y(gy, 2300); c.fillStyle = fade(c, 0, far, 0, y0, light(era.grass, 0.3), light(era.grass, 0.14), era.grass, deep(era.grass, 0.2)); c.fillRect(-e.W / 2, far, e.W, y0 - far + 2);
    road(c, e, era, gy, stage); }
  if (stage > 1) suburb(c, e, era, gy);
  for (const s of [-1, 1]) {
    const x = s * (edge + 170), z = 470;
    e.layer(c, 'shed' + era.name + s, z, [x - 230, gy, x + 230, gy + 190], g => { g.translate(0, -gy); if (stage) shed(g, x, era, s); else cabin(g, x, era, s); });
    for (let i = 0; i < 3; i++) stand(c, e, crew(era, i + (s > 0 ? 3 : 0), ['board', 'stand', 'wave' + (Math.floor(e.t * 1.6) % 2)][i]), s * (edge + 26 + i * 38), gy, 250 - i * 30, 54, { flip: s > 0 });
  }
  wings(c, e, era, gy);
  // a lorry each side, in turn: up to the wall, gone inside, and out again
  for (const s of [-1, 1]) {
    const loop = 26, q = frac((e.t + (s > 0 ? 12 : 3)) / loop) * loop, out = e.W / 2 / e.s(170) + 120, inn = edge - 90;
    const u = q < 9 ? ease(q / 9) : q < 15 ? 1 : q < 24 ? 1 - ease((q - 15) / 9) : 0, x = s * lerp(out, inn, u);
    machine(c, e, 'truck' + s, truck(era), x, gy, 170, { turn: s > 0 ? Math.PI : 0, L, w: 180, h: 100 });
  }
}
function shed(g, x, era, s) {
  g.fillStyle = fade(g, 0, -150, 0, 0, light(era.wall, 0.12), era.wall, deep(era.wall, 0.3)); g.fillRect(x - 200, -130, 400, 130);
  for (let i = 0; i < 40; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.12)'; g.fillRect(x - 200 + i * 10, -130, 5, 130); }
  poly(g, [[x - 214, -128], [x - 170, -172], [x + 170, -172], [x + 214, -128]], fade(g, 0, -172, 0, -128, light(era.trim, 0.25), era.trim, deep(era.trim, 0.3)));
  for (const k of [-1, 1]) { const X = x + k * 96; hazard(g, X - 74, -106, 148, 9, era.floorLine); g.fillStyle = fade(g, 0, -97, 0, 0, light(era.steel, 0.2), era.steel, deep(era.steel, 0.4)); g.fillRect(X - 66, -97, 132, 97); for (let y = -94; y < 0; y += 9) { g.fillStyle = 'rgba(0,0,0,.24)'; g.fillRect(X - 66, y, 132, 2.6); } lampStrip(g, X, -122, 50, era, 4); g.fillStyle = '#f6eed8'; g.font = flatFont(34); g.textAlign = 'center'; g.fillText(k * s > 0 ? 'B' : 'A', X, -36); }
}

// Under the ground on wide screens: layers of earth, with old bones and older machines in them.
export function rock(c, e, era, band) {
  const w = e.W / 2, h = e.H, edge = e.open + 28;
  for (const s of [-1, 1]) {
    const x0 = s > 0 ? edge : -w, x1 = s > 0 ? w : -edge;
    if (x1 - x0 < 4) continue;
    e.layer(c, 'rock' + s + band, 0, [x0, -e.slab - e.rise, x1, e.fy], g => {
      const y0 = -e.fy;
      g.fillStyle = fade(g, 0, y0, 0, y0 + h, deep(era.rock, band * 0.22), deep(era.rock, 0.2 + band * 0.22)); g.fillRect(x0, y0, x1 - x0, h);
      const wave = (x, k) => 16 * Math.sin(x * 0.011 + k * 2.1) + 7 * Math.sin(x * 0.037 + k);
      for (let k = 0; k < 8; k++) { const y = y0 + (k + 0.3 * noise(k + band)) * h / 8; g.beginPath(); g.moveTo(x0, y + wave(x0, k)); for (let x = x0; x <= x1; x += 10) g.lineTo(x, y + wave(x, k)); g.lineTo(x1, y0 + h); g.lineTo(x0, y0 + h); g.closePath(); g.fillStyle = rgba(k % 3 === 0 ? light(era.rock, 0.22) : k % 3 === 1 ? era.rockDeep : deep(era.rock, 0.3), 0.36); g.fill(); g.lineWidth = 1.5; g.strokeStyle = 'rgba(0,0,0,.34)'; g.stroke(); }
      for (let i = 0; i < (x1 - x0) * h / 1500; i++) { const x = lerp(x0, x1, noise(i * 1.7 + band)), y = y0 + h * noise(i * 2.3 + s), r = 1.5 + 9 * Math.pow(noise(i + 4), 3); g.fillStyle = fade(g, x - r, y - r, x + r, y + r, light(era.rock, 0.35), deep(era.rock, 0.4)); g.beginPath(); g.ellipse(x, y, r * 1.35, r, noise(i) * 3, 0, tau); g.fill(); }
      const mx = s * (edge + Math.min(150, (w - edge) * 0.55)), my = y0 + h * 0.52, k = clamp((w - edge) / 230, 0.35, 1.15);
      if ((band + (s > 0 ? 1 : 0)) % 2) fossil(g, mx, my, k, era); else relic(g, mx, my, k, era);
      for (let i = 0; i < 3; i++) { const y = y0 + h * (0.12 + i * 0.36); pipe(g, [[x0, y], [x1, y]], 4 + 2 * (i % 2), [era.trim, '#3a6fb0', era.steel][i]); }
      g.fillStyle = fade(g, s > 0 ? x0 : x1, 0, s > 0 ? x0 + 44 : x1 - 44, 0, 'rgba(0,0,0,.45)', 'rgba(0,0,0,0)'); g.fillRect(x0, y0, x1 - x0, h);
    });
  }
}
// A sea-lizard in stone.
function fossil(g, x, y, k, era) {
  g.save(); g.translate(x, y); g.scale(k, k); g.rotate(-0.5); g.globalAlpha = 0.9;
  const bone = '#e8dcc0', pts = []; for (let i = 0; i <= 30; i++) pts.push([-120 + i * 8, 34 * Math.sin(i * 0.2)]);
  line(g, pts, 'rgba(0,0,0,.4)', 9); line(g, pts, deep(bone, 0.25), 5); for (let i = 0; i <= 30; i += 1) disc(g, ...pts[i], 4.4 * (1 - Math.abs(i - 12) / 34), bone);
  for (let i = 5; i < 18; i++) { const [a, b] = pts[i], l = 40 * Math.sin((i - 4) / 14 * Math.PI); line(g, [[a, b], [a + 5, b + l * 0.6], [a - 4, b + l]], bone, 3); line(g, [[a, b], [a + 6, b - l * 0.35]], bone, 2.4); }
  poly(g, [[-122, 2], [-150, -20], [-190, -8], [-212, 8], [-170, 12], [-140, 18]], bone, 'rgba(0,0,0,.4)', 1.5); disc(g, -160, -4, 5, '#2a2018'); for (let i = 0; i < 6; i++) poly(g, [[-206 + i * 9, 7 + i * 0.6], [-202 + i * 9, 14], [-198 + i * 9, 8 + i * 0.6]], bone);
  g.restore();
}
// A giant's hand from some forgotten war, half out of the clay, its palm light still faintly on.
function relic(g, x, y, k, era) {
  g.save(); g.translate(x, y); g.scale(k * 1.1, k * 1.1); g.rotate(0.3);
  const m = '#7d8792', plate = (pts, c = m) => poly(g, pts, fade(g, 0, -80, 0, 80, light(c, 0.35), c, deep(c, 0.5)), 'rgba(0,0,0,.6)', 2);
  [[-46, -8, -0.35], [-18, -20, -0.1], [12, -20, 0.08], [40, -8, 0.28]].forEach(([a, b, r], i) => { g.save(); g.translate(a, b); g.rotate(r); plate([[-12, 0], [12, 0], [11, -34], [-11, -34]]); plate([[-11, -37], [11, -37], [9, -66 - 8 * (i % 3)], [-9, -66 - 8 * (i % 3)]], '#8f5a3a'); g.restore(); });
  plate([[-62, -4], [58, -4], [50, 62], [-50, 62]]); g.save(); g.translate(62, 22); g.rotate(0.9); plate([[-12, 0], [12, 0], [9, -46], [-9, -46]], '#8f5a3a'); g.restore();
  plate([[-36, 66], [36, 66], [44, 120], [-44, 120]], '#5c6670'); disc(g, -2, 26, 20, '#14181c'); disc(g, -2, 26, 14, deep(era.lamp, 0.35)); glow(g, -2, 26, 44, era.lamp, 0.55);
  g.restore();
}

// band: 'sky' behind the roof, 'ground' beside the deck and the hangar, a number for the depth of the rock.
export function outside(c, e, era, band) {
  if (typeof band === 'number') { if (e.full) rock(c, e, era, band); return; }
  if (!e.full && band !== 'sky') return;
  const gy = groundOf(e);
  c.save();
  if (band !== 'sky') { const w = e.W / 2, o = e.open + 20; c.beginPath(); c.rect(-w, -e.fy, w - o, e.H); c.rect(o, -e.fy, w - o, e.H); c.clip(); }
  // a phone only sees the city over the roof, so there it stands higher
  const sun = sky(c, e, era); clouds(c, e, era); if (band === 'sky') skyFestive(c, e, sun); far(c, e, era, e.full ? gy : Math.max(gy, -330));
  if (band === 'sky') skyWing(c, e, era);
  if (e.full) grounds(c, e, era, gy); else groundWings(c, e, era, gy);
  c.restore();
  if (e.full && band === 'ground' && gy > -10) rockTop(c, e, era);
}
// The strip of earth beside the hangar's slab.
function rockTop(c, e, era) {
  const w = e.W / 2, o = e.open + 28;
  for (const s of [-1, 1]) e.layer(c, 'earth' + s, 0, [s > 0 ? o : -w, -e.slab - e.rise, s > 0 ? w : -o, 4], g => {
    const x0 = s > 0 ? o : -w, l = w - o; g.fillStyle = fade(g, 0, -4, 0, e.slab, light(era.grass, 0.2), era.grass, era.rock, deep(era.rock, 0.15)); g.fillRect(x0, -3, l, e.slab + 4);
    for (let x = x0; x < x0 + l; x += 4) line(g, [[x, -1], [x + 3 * (noise(x) - 0.5), -4 - 3 * noise(x + 3)]], light(era.grass, 0.35), 1.2);
  });
}
