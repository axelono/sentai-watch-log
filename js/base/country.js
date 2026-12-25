// The country round the base as the rooms see it: the same mountains behind every stage, and in front of them forest and one
// dirt road, then a small town; from the assembly line on outside.js builds the city there. land.js has the mountains.
import { lerp, tau, noise, rgba, light, deep, fade, line, poly, disc, glow } from './engine.js';
import { mountains } from './land.js';

const mix = (...a) => window.SentaiKeyTurnKit.mix(...a);
// The mountains' colours from the hour's sky. lit: the side the sun is on.
export const peaksOf = era => ({ far: mix(era.far, era.sky[2], era.night ? 0.3 : 0.42), near: mix(era.near, era.sky[1], 0.3), snow: era.night ? '#aebce8' : mix('#ffffff', era.sky[3], 0.35), haze: era.sky[3], light: era.night ? '#8fa6ea' : mix(era.sun, era.sky[2], 0.3) });
export function range(c, e, era) {
  const z = 5600, w = e.W / 2 / e.s(z) + 300, H = e.full ? 1500 : 760; // they stand on the horizon, however high the eye is
  e.layer(c, 'range' + era.name, z, [-w, -60, w, H * 1.04], g => { mountains(g, -w, w, H, peaksOf(era), 1, e.full ? 3 : 2); g.fillStyle = fade(g, 0, -H * 0.22, 0, 60, rgba(era.sky[3], 0), rgba(era.sky[3], 0.55)); g.fillRect(-w, -H * 0.22, 2 * w, H * 0.22 + 60); }, { shared: true, dy: e.cam.y });
}
const pine = (g, x, h, col, sun) => { for (const [a, b, q] of [[0, 0.52, 0.3], [0.26, 0.76, 0.24], [0.52, 1, 0.17]]) { poly(g, [[x - h * q, -h * a], [x, -h * b], [x + h * q, -h * a]], col); poly(g, [[x + h * 0.02, -h * a], [x, -h * b], [x + h * q, -h * a]], rgba(sun, 0.2)); } };
function house(g, x, s, i, era, fog) {
  const w = s * (0.9 + 0.5 * noise(i)), h = s * 0.56, col = mix([light('#d9c7a6', 0.1), '#c98f6a', '#a9b7b4', '#d8b36a'][i % 4], era.near, era.night ? 0.72 : 0.12), roof = mix(['#a8452f', '#7c4a36', '#5b6472'][i % 3], era.near, era.night ? 0.6 : 0.1), f = q => mix(q, era.sky[3], fog);
  g.fillStyle = fade(g, x - w / 2, 0, x + w / 2, 0, f(deep(col, 0.12)), f(light(col, 0.12))); g.fillRect(x - w / 2, -h, w, h + 10); poly(g, [[x - w * 0.6, -h], [x - w * 0.3, -h - s * 0.4], [x + w * 0.3, -h - s * 0.4], [x + w * 0.6, -h]], f(roof)); g.fillStyle = f(deep(roof, 0.25)); g.fillRect(x + w * 0.16, -h - s * 0.54, s * 0.12, s * 0.26);
  for (const q of [-0.3, 0.06]) { g.fillStyle = era.night ? noise(i * 5 + q * 20) > 0.35 ? '#ffd98a' : '#1a2036' : rgba('#ffffff', 0.5); g.fillRect(x + w * q, -h * 0.72, w * 0.18, h * 0.36); }
  g.fillStyle = f(deep(col, 0.4)); g.fillRect(x + w * 0.32, -h * 0.62, w * 0.13, h * 0.62);
}
// Rows of forest from the horizon to the fence, and from the workshop on a town in the middle of them.
export function country(c, e, era, gy, stage) {
  const sun = era.night ? '#8fa6ea' : era.sun, rows = e.full ? [4300, 3300, 2600, 2050, 1600, 1250, 950, 700] : [4300, 3000, 2100, 1450, 900];
  rows.forEach((z, r) => {
    const w = e.W / 2 / e.s(z) + 220, u = r / (rows.length - 1), fog = 0.62 * (1 - u) ** 1.3, H = e.full ? lerp(300, 150, u) : lerp(190, 90, u), town = stage && r > 0 && r < rows.length - 2;
    e.layer(c, 'wood' + era.name + r, z, [-w, -160, w, H * 2.4], g => {
      const grass = mix(era.grass, era.sky[3], fog); g.fillStyle = fade(g, 0, -H * 0.2, 0, 160, light(grass, 0.06), grass, rgba(grass, 0)); g.fillRect(-w, 0, 2 * w, 160);
      const n = Math.round(2 * w / (H * 0.36)), wood = mix(mix('#2f5a3c', era.grass, 0.35), era.near, era.night ? 0.62 : 0.2);
      for (let i = 0; i < n; i++) {
        const x = lerp(-w, w, (i + 0.7 * noise(i * 3 + r)) / n), k = noise(i * 7 + r * 3), middle = town && noise(Math.floor(i / 7) * 5 + r) > 0.34;
        if (middle && i % 2) { house(g, x, H * 0.62, i + r * 9, era, fog); continue; }
        if (middle && k > 0.3) continue;
        if (!stage && k < 0.07) continue;
        pine(g, x, H * (0.62 + 0.55 * k), mix(deep(wood, 0.24 * noise(i + r)), era.sky[3], fog), sun);
      }
      // the town's church and its water tower
      if (stage && r === Math.floor(rows.length * 0.45)) for (const s of [-1, 1]) {
        const x = s * w * (e.full ? 0.72 : 0.42), f = q => mix(mix(q, era.near, era.night ? 0.6 : 0.05), era.sky[3], fog * 0.8);
        if (s < 0) { g.fillStyle = f('#efe6d2'); g.fillRect(x - H * 0.2, -H * 1.3, H * 0.4, H * 1.32); poly(g, [[x - H * 0.26, -H * 1.3], [x, -H * 2.1], [x + H * 0.26, -H * 1.3]], f('#8a4636')); disc(g, x, -H * 1.08, H * 0.1, era.night ? '#ffd98a' : f('#51606e')); }
        else { for (const q of [-0.24, 0, 0.24]) line(g, [[x + q * H * 1.2, 0], [x + q * H * 0.8, -H * 1.2]], f('#6b7178'), H * 0.045); g.fillStyle = fade(g, x - H * 0.36, 0, x + H * 0.36, 0, f('#8d9aa6'), f('#e6ecef'), f('#77838e')); g.beginPath(); g.ellipse(x, -H * 1.42, H * 0.38, H * 0.3, 0, 0, tau); g.fill(); }
      }
    }, { shared: true, dy: gy });
  });
}
// The way to the base: a dirt track, then gravel, then asphalt with a line on it.
export function road(c, e, era, gy, stage) {
  const dark = era.night ? 0.55 : era.noon ? 0 : 0.22, tint = q => mix(q, era.near, dark), a = e.Y(gy, stage ? 420 : 330), b = e.Y(gy, stage ? 60 : 130), [p, q, r] = stage > 1 ? ['#7a7672', '#5a5856', '#444343'] : stage ? ['#a99f8e', '#8b8172', '#6d6457'] : ['#a5835a', '#8a6843', '#6c4f31'];
  c.fillStyle = fade(c, 0, a, 0, b, tint(p), tint(q), tint(r)); c.fillRect(-e.W / 2, a, e.W, b - a);
  if (stage > 1) { for (const z of [150, 300]) { const y = e.Y(gy, z), s = e.s(z); c.fillStyle = rgba(era.floorLine, 0.8); for (let i = -30; i < 30; i++) { const x = e.X(i * 90, z); c.fillRect(x, y, 46 * s, 2.4); } } return; }
  for (const z of [170, 200, 260, 290]) { const y = e.Y(gy, z); c.fillStyle = tint(deep(q, 0.22)); c.fillRect(-e.W / 2, y - 1, e.W, 2.6 * e.s(z)); }
  // and one track off over the fields to the mountains
  for (const s of [-1, 1]) { const L = [], R = []; for (let i = 0; i <= 12; i++) { const z = 330 + 3400 * (i / 12) ** 2, x = s * (e.open + 560 + 520 * Math.sin(i * 0.55) + z * 0.32); L.push(e.at(x - 44, gy, z)); R.unshift(e.at(x + 44, gy, z)); } poly(c, [...L, ...R], tint(p)); }
}
// The first shed: logs, a tin chimney and a lamp in the window.
export function cabin(g, x, era, s) {
  const dim = q => mix(q, era.near, era.night ? 0.42 : 0.08), w = 300;
  for (let y = -10; y > -112; y -= 14) { g.fillStyle = fade(g, 0, y - 7, 0, y + 7, dim('#b98a55'), dim('#8a5f34'), dim('#4a2f18')); g.beginPath(); g.roundRect(x - w / 2 - 8 * (Math.round(y / 14) % 2), y - 7, w + 8, 14, 7); g.fill(); }
  poly(g, [[x - w / 2 - 26, -112], [x - w * 0.36, -166], [x + w * 0.36, -166], [x + w / 2 + 26, -112]], fade(g, 0, -166, 0, -112, dim('#7c6a58'), dim('#4d3d30'))); for (let i = 0; i < 14; i++) line(g, [[x - w * 0.36 + i * w * 0.055, -166], [x - w / 2 - 20 + i * w * 0.082, -113]], 'rgba(0,0,0,.25)', 2);
  g.fillStyle = dim('#5c5f62'); g.fillRect(x + s * 70 - 8, -196, 16, 40); g.fillStyle = dim('#3a2412'); g.fillRect(x - 28, -84, 56, 84); for (const q of [-0.32, 0.3]) { g.fillStyle = '#2c1c10'; g.fillRect(x + w * q - 24, -86, 48, 40); g.fillStyle = era.night ? '#ffcf7a' : mix('#ffcf7a', era.sky[2], 0.5); g.fillRect(x + w * q - 20, -82, 40, 32); line(g, [[x + w * q, -82], [x + w * q, -50]], '#2c1c10', 3); if (era.night) glow(g, x + w * q, -66, 60, '#ffb152', 0.6); }
}
