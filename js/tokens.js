// The tokens on the hangar wall: one small thing out of each finished key animation (Axel, 2026-12-22: "make it have something
// from the animation itself, a token of it"). They are simpler than the trophies (Axel, 2026-12-27: "the wall tokens don't have
// to be as detailed as the trophies, but do have showcase mode"), and the showcase is the same drawing, larger, on the same wall.
// A token is drawn round (0, 0), 100 units from its middle to its edge, and hangs from HOOK. t: seconds. px: how many pixels
// of the canvas one unit gets. So far there is only the test: Kyuranger's steel pinball going round a tiny black hole.
import { K, tau, noise, light, deep, fade, line, poly, disc, glow } from './base/engine.js';

export const HOOK = -122;
const INK = '#17100b', { sin, cos, PI, max, exp } = Math;
const ring = (g, r0, r1, fill, edge = INK) => { g.beginPath(); g.arc(0, 0, r1, 0, tau); g.arc(0, 0, r0, 0, tau, true); g.fillStyle = fill; g.fill('evenodd'); if (edge) { g.strokeStyle = edge; g.lineWidth = 1.4; for (const r of [r0, r1]) { g.beginPath(); g.arc(0, 0, r, 0, tau); g.stroke(); } } };
// Polished metal seen from the front: it takes the light from above twice round.
const metal = (g, ...cols) => { const s = g.createConicGradient(PI / 2, 0, 0), all = [...cols.slice(1).reverse(), ...cols]; all.forEach((c, i) => s.addColorStop(i / (all.length - 1), c)); return s; };

// ---------- Kyuranger: a bumper off the table, with the nine lights round it ----------
const TILT = 0.42, WAY = 71, LAP = 5.6, EYE = 900, LAMPS = 9;
const ballAt = t => { const a = t * tau / LAP, x = cos(a) * WAY, z = -sin(a) * WAY; return { a, x, y: z * sin(TILT) * -1, near: 1 - z * cos(TILT) / EYE * 2.4, behind: z > 0 }; };
function pinball(g, b) {
  const r = 9.6 * b.near, warm = { x: -b.x / WAY, y: -b.y / WAY }; if (!b.behind) disc(g, b.x + 2, b.y + 5, r * 1.02, 'rgba(0,0,0,.4)');
  const s = g.createRadialGradient(b.x - r * 0.34, b.y - r * 0.44, r * 0.06, b.x, b.y, r * 1.04); for (const [u, c] of [[0, '#ffffff'], [0.2, '#dfe7ee'], [0.5, '#8d99a6'], [0.76, '#39424d'], [0.9, '#6d7985'], [1, '#20262d']]) s.addColorStop(u, c); disc(g, b.x, b.y, r, s);
  g.save(); g.beginPath(); g.arc(b.x, b.y, r, 0, tau); g.clip(); g.globalCompositeOperation = 'lighter'; glow(g, b.x + warm.x * r, b.y + warm.y * r + 1, r * 1.05, '#ff8a34', 1); g.restore(); g.beginPath(); g.arc(b.x, b.y, r, 0, tau); g.strokeStyle = INK; g.lineWidth = 1.1; g.stroke(); disc(g, b.x - r * 0.36, b.y - r * 0.46, r * 0.19, '#fff');
}
function kyuranger(g, t, px) {
  const b = ballAt(t), model = K.model;
  // the piece of the galaxy it was cut out of
  const sky = g.createRadialGradient(0, 0, 8, 0, 0, 84); sky.addColorStop(0, '#2a1740'); sky.addColorStop(0.55, '#141338'); sky.addColorStop(1, '#070a20'); disc(g, 0, 0, 84, sky); g.save(); g.beginPath(); g.arc(0, 0, 82, 0, tau); g.clip();
  g.globalCompositeOperation = 'lighter'; glow(g, -40, -46, 52, '#5a3cc0', 0.4); glow(g, 46, 40, 48, '#1f6ab8', 0.34); for (let i = 0; i < 46; i++) { const a = tau * noise(i * 3.1), r = 26 + 56 * noise(i * 5.7 + 2) ** 0.7; if (r < 40) { g.beginPath(); g.arc(0, 0, r, a, a + 0.2); g.strokeStyle = 'rgba(220,226,255,.3)'; g.lineWidth = 0.8; g.stroke(); } else disc(g, cos(a) * r, sin(a) * r, 0.5 + 1.1 * noise(i + 9) ** 3, ['#ffffff', '#cfe0ff', '#ffe2b8'][i % 3]); } g.globalCompositeOperation = 'source-over';
  const streak = side => { g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (let i = 1; i < 15; i++) { const p = ballAt(t - i * 0.045), q = ballAt(t - (i - 1) * 0.045); if (p.behind === side) line(g, [[p.x, p.y], [q.x, q.y]], `rgba(255,190,110,${0.6 * (1 - i / 15)})`, 11 * (1 - i / 17)); } g.restore(); };
  g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 0, 0, 78, '#ff8a3c', 0.3); g.restore(); streak(true); if (b.behind) pinball(g, b);
  // the hole itself, from the season's own animation (keys/key-models.js), as fine as the canvas can show
  if (model) { const M = 3.55, z = max(0.5, px / (Math.min(innerWidth, innerHeight) / 1000)), P = model.space?.aim ? model.space.aim([0, EYE * sin(TILT), -EYE * cos(TILT)], [0, 0, 0], 0, { f: EYE * z }) : K.space.aim([0, EYE * sin(TILT), -EYE * cos(TILT)], [0, 0, 0], 0, { f: EYE * z }); g.save(); g.scale(1 / z, 1 / z); model.blackHole(g, P, [0, 0, 0], M, { t: t * 0.5, spin: 1, power: 0.62, warm: 0.9 }); g.restore(); }
  streak(false); if (!b.behind) pinball(g, b);
  const inner = g.createRadialGradient(0, -5, 66, 0, 0, 84); inner.addColorStop(0, 'rgba(0,0,0,0)'); inner.addColorStop(1, 'rgba(0,0,0,.72)'); disc(g, 0, 0, 84, inner); g.restore();
  // the bumper: gold, red enamel, gold, and a light goes on each time the ball goes by it
  ring(g, 81, 100, metal(g, '#fff3c4', '#d8a53c', '#7a4e12', '#c08a2c', '#5a3608')); ring(g, 84.5, 96, metal(g, '#ff7a5c', '#d42a1e', '#8e130d', '#a81a12', '#5e0a08')); g.beginPath(); g.arc(0, 0, 90.25, PI / 2 - 0.02, PI / 2 + 0.02); g.strokeStyle = '#5e0a08'; g.lineWidth = 10; g.stroke(); // the hairline where the browser closes the round gradient
  for (let i = 0; i < LAMPS; i++) {
    const a = -PI / 2 + i * tau / LAMPS, x = cos(a) * 90.2, y = sin(a) * 90.2, since = (((Math.atan2(b.y / sin(TILT), b.x) - Math.atan2(y, x)) / tau % 1 + 1) % 1) * LAP, on = 0.16 + 0.84 * exp(-since * 1.5);
    disc(g, x, y, 5.6, '#3a2206'); disc(g, x, y, 4.5, light('#7a4a08', on * 0.5)); disc(g, x, y, 4.2, `rgba(255,222,120,${(on - 0.16) * 1.1})`); disc(g, x - 1.2, y - 1.4, 1.3, 'rgba(255,255,255,.85)'); if (on > 0.2) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, 17, '#ffc24a', (on - 0.16) * 0.8); g.restore(); }
  }
  // glass over it
  g.save(); g.beginPath(); g.arc(0, 0, 80, PI * 1.08, PI * 1.62); g.arc(16, 20, 84, PI * 1.56, PI * 1.13, true); g.closePath(); g.fillStyle = fade(g, -60, -70, 0, 0, 'rgba(255,255,255,.34)', 'rgba(255,255,255,.03)'); g.fill(); g.restore();
}

export const TOKENS = { kyuranger: { name: 'Kyuranger', what: 'The steel ball, still going round the black hole', moves: true, box: [-104, -132, 208, 236], draw: kyuranger } };
// The eye at its top and the nail it hangs from.
export function hangOn(g) {
  g.beginPath(); g.arc(0, -108, 8.5, 0, tau); g.strokeStyle = INK; g.lineWidth = 7.4; g.stroke(); g.strokeStyle = '#d8a53c'; g.lineWidth = 4.4; g.stroke(); g.strokeStyle = 'rgba(255,246,210,.7)'; g.lineWidth = 1.2; g.beginPath(); g.arc(0, -108, 9.4, PI * 1.1, PI * 1.6); g.stroke();
  disc(g, 1.4, -114, 6.4, 'rgba(0,0,0,.5)'); disc(g, 0, -117, 5.8, '#aeb7bb', INK, 1.4); disc(g, -1.6, -118.8, 1.8, '#fff');
}
// Where the key isn't final yet: a plain round of tin, waiting for its token.
export function blank(g) { ring(g, 0, 78, metal(g, '#e2e6e8', '#a3abb0', '#6c757b', '#8f989e', '#59626a')); ring(g, 60, 68, metal(g, '#7d868c', '#b6bec3', '#dfe4e6', '#a3abb0', '#8f989e'), null); poly(g, [[-7, -96], [7, -96], [9, -72], [-9, -72]], '#8f989e', INK, 1.4); g.save(); g.translate(0, 18); g.scale(0.8, 0.8); disc(g, 0, -117, 6, '#aeb7bb', INK, 1.4); g.restore(); g.fillStyle = deep('#8f989e', 0.4); g.font = 'italic 800 46px "Saira Condensed"'; g.textAlign = 'center'; g.fillText('?', -3, 16); }
