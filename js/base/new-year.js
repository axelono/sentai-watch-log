// Midnight on New Year's, over the whole window: one story on the roof of the base (Axel, 2026-12-23: the handover,
// counting sheep and the whole day). Ten little sheep jump a fence while the sign counts them, and at zero the eleventh
// is the new year's robot. The old year's horse gallops off into the sky with the old number, the sheep butts the temple
// bell, slow fireworks open over the mountains, everybody falls asleep where they are and the first sun of the year
// comes up. t is in seconds, 0 is midnight. One Web Animation is its clock, so Skip and slowing the page both work.
import { K, clamp, lerp, tau, noise, frac, rgba, light, deep, fade, line, poly, disc, glow, ease } from './engine.js';
import { crewReady, FRAME, CELLS, headOf, plateFont } from './props.js';
import { guest, prop, artReady } from './festive-art.js';
import { pine, bigBow, trinket } from './decor.js';
import { day } from './day.js';
import { animalOf } from '../holidays.js';
import { big, small, animalsReady, running } from './zodiac.js';
import { firework, colourOf } from './fireworks.js';
import { mountains, valley, NIGHT, DAWN } from './land.js';
import { yearSign } from './festive.js';
import { crewHat } from './hats.js';
import { asleep } from './party.js';
import { scene as skippable } from '../skip.js';

const START = -14, END = 32, TOLLS = [3, 5.6, 8.2], LAND = 0.38;
const at = (t, a, b) => clamp((t - a) / (b - a), 0, 1), up = (t, a, b) => ease(at(t, a, b));

export async function play({ state, from = START, turn }) {
  const { era, stage } = state, year = day.year, now = animalOf(year), old = animalOf(year - 1), little = now === 'monkey' ? 'monkey' : 'sheep';
  await Promise.race([Promise.all([crewReady(era), artReady(), animalsReady([now, old, little])]), new Promise(r => setTimeout(r, 6000))]);
  const canvas = document.createElement('canvas'), c = canvas.getContext('2d'); canvas.setAttribute('aria-hidden', 'true'); canvas.className = 'new-year';
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:60;background:#050818;opacity:0'; document.body.append(canvas);
  let W, H, U, hz, yb, mh, pics, dpr;
  const party = crewHat('party');

  function paint(w, h, f, k = dpr) { const p = document.createElement('canvas'); p.width = Math.max(1, Math.ceil(w * k)); p.height = Math.max(1, Math.ceil(h * k)); const g = p.getContext('2d'); g.lineCap = g.lineJoin = 'round'; g.scale(k, k); f(g, w, h); return p; }
  function fit() {
    W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, W > 740 ? 1.25 : 1.5); canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); c.lineCap = c.lineJoin = 'round';
    U = clamp(Math.min(W * 0.235, H * 0.165), 48, 150); hz = H * 0.52; yb = H * 0.7; mh = Math.min(H * 0.2, W * 0.42);
    const sky = cols => paint(4, 256, g => { g.fillStyle = fade(g, 0, 0, 0, 256, ...cols); g.fillRect(0, 0, 4, 256); }, 1), land = (pal, night) => paint(W * 1.2, mh * 1.2 + yb - hz + H * 0.04, (g, w) => { g.translate(0, mh * 1.2); mountains(g, 0, w, mh, pal, night ? 1 : -1); valley(g, 0, w, yb - hz + H * 0.04, stage, pal, night); });
    // what hangs over the roof and along its edge: two swags of lamps and lanterns, and a garland with bows
    const over = Array.from({ length: 2 }, (_, j) => Array.from({ length: 41 }, (_, i) => { const u = i / 40, n = j ? 2 : 3, v = (u * n) % 1; return [W * 1.2 * u, H * (j ? 0.035 : 0.075) + H * (j ? 0.09 : 0.06) * 4 * v * (1 - v)]; })), col = ['#ff4b3e', '#ffd23f', '#3fa7ff', '#54d66a', '#ff7ac0'], lamps = over.flatMap((p, j) => p.filter((_, i) => i % 1 === 0).map(([x, y], i) => [x, y + U * 0.035, U * 0.034, col[(i + j) % 5], i]));
    pics = {
      over: paint(W * 1.2, H * 0.32, g => { for (const p of over) line(g, p, 'rgba(20,24,40,.95)', 2.2); for (const [x, y, r, q] of lamps) disc(g, x, y, r, fade(g, x - r, y - r, x + r, y + r, light(q, 0.4), q, deep(q, 0.4))); const n = W > 740 ? 9 : 5; for (let i = 0; i < n; i++) { const p = over[0][Math.round((i + 0.5) / n * 40)]; g.save(); g.translate(p[0], p[1]); trinket(g, i % 3 === 1 ? 'star' : 'lantern', U * (W > 740 ? 0.19 : 0.2), i % 3 === 1 ? '#ffcf4a' : '#e2352b', 'V'); g.restore(); } }),
      ...Object.fromEntries([0, 1].map(q => ['overlit' + q, paint(W * 1.2, H * 0.32, g => { for (const [x, y, r, a, i] of lamps) if (i % 2 === q) { K.glow(g, x, y, r * 5, a, 0.8); disc(g, x, y, r * 0.5, 'rgba(255,255,255,.7)'); } })])),
      edge: paint(W * 1.2, U * 0.6, (g, w) => { const n = W > 740 ? 11 : 6, d = w / n; for (let i = 0; i < n; i++) pine(g, Array.from({ length: 13 }, (_, q) => { const u = q / 12; return [(i + u) * d, U * 0.2 + U * 0.14 * 4 * u * (1 - u)]; }), U * 0.075, stage, { seed: i * 11 }); for (let i = 0; i <= n; i++) bigBow(g, i * d, U * 0.2, U * 0.1, stage > 2 ? col[i % 5] : '#d8261f'); }),      skyN: sky(['#03050f', '#081029', '#121d47', '#26316b']), skyD: sky(['#33508f', '#7c79bd', '#f0a08e', '#ffdfa6']), landN: land(NIGHT, true), landD: land(DAWN, false), deckN: deck(true), deckD: deck(false), fence: fence(), frame: bellFrame(), bell: bell(), signs: new Map(),
      clouds: paint(W * 1.2, H * 0.3, (g, w, h) => { for (let i = 0; i < 11; i++) { const x = w * (0.04 + 0.92 * frac(0.21 + i * 0.618)), y = h * (0.2 + 0.7 * noise(i * 4)), r = (0.34 + 0.4 * noise(i)) * clamp(W / 620, 0.62, 1.6); g.save(); g.translate(x, y); g.scale(1.7, 0.62); K.cloud(g, 0, 0, r, '#ffd9c0', '#a56f9e', '#fff0c8', 0.3); g.restore(); } }),
      stars: paint(W * 1.3, hz * 1.3, (g, w, h) => { for (let i = 0; i < 190; i++) { const r = 0.5 + 1.1 * noise(i + 9) ** 2, x = w * noise(i * 1.3), y = h * noise(i * 2.7); disc(g, x, y, r, rgba(['#ffffff', '#cfe0ff', '#ffe9c4'][i % 3], 0.35 + 0.6 * noise(i + 3))); if (i % 23 === 0) K.glow(g, x, y, 8, '#cfe0ff', 0.6); } }),
    };
  }
  // The floor of the roof: z from 0 at the front to 1 at the back edge, where it lands and how big things are there.
  const Y = z => lerp(H * 0.945, yb + 5, z), S = z => lerp(1.1, 0.66, z);

  function deck(night) {
    return paint(W * 1.2, H * 0.36, (g, w, h) => {
      const vx = w / 2, wood = stage === 0, base = wood ? '#7d5a38' : light(era.concrete, 0.05); g.fillStyle = fade(g, 0, 0, 0, h, deep(base, 0.25), base, light(base, 0.08)); g.fillRect(0, 6, w, h);
      const n = wood ? 26 : 12; for (let i = -n; i <= n * 2; i++) { const x1 = w * i / n, x0 = vx + (x1 - vx) * 0.55; if (wood) { const x2 = w * (i + 1) / n, x3 = vx + (x2 - vx) * 0.55, k = noise(i * 3.7) * 0.3 - 0.15; poly(g, [[x0, 6], [x3, 6], [x2, h], [x1, h]], k > 0 ? rgba('#ffffff', k * 0.7) : rgba('#000000', -k * 1.6)); } line(g, [[x0, 6], [x1, h]], 'rgba(0,0,0,.45)', wood ? 1.6 : 2.4); }
      if (!wood) for (const v of [0.12, 0.3, 0.58]) line(g, [[0, 6 + h * v], [w, 6 + h * v]], 'rgba(0,0,0,.34)', 2);
      // the edge at the back, with a rail
      g.fillStyle = fade(g, 0, 0, 0, 11, light(era.steel, 0.4), deep(era.steel, 0.4)); g.fillRect(0, 0, w, 10);
      if (night) { g.fillStyle = 'rgba(7,10,38,.5)'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'; for (const u of [0.2, 0.5, 0.8]) { g.save(); g.translate(w * u, h * 0.3); g.scale(1, 0.34); K.glow(g, 0, 0, U * 2.2, era.lamp, 0.42); g.restore(); } } else { g.globalCompositeOperation = 'lighter'; g.fillStyle = fade(g, 0, 0, 0, h, 'rgba(255,170,110,.3)', 'rgba(255,150,120,.1)'); g.fillRect(0, 0, w, h); }
      g.globalCompositeOperation = 'source-over'; for (let i = 0; i < (night ? 0 : 260); i++) { const x = w * noise(i * 1.9), v = noise(i * 2.3), y = 12 + (h - 20) * v, s = lerp(2.4, 6, v); g.save(); g.translate(x, y); g.rotate(noise(i) * 6); g.fillStyle = [colourOf(i), '#fff6dc'][i % 6 ? 0 : 1]; g.fillRect(-s / 2, -s / 3, s, s * 0.6); g.restore(); }
    });
  }
  const POST = [['#b98a55', '#4e3218'], ['#a9ab9c', '#34332c'], ['#a9c9e4', '#1d2f42'], ['#dff6ff', '#33457a'], ['#ffffff', '#6d7a84']][stage];
  function fence() { return paint(U * 0.9, U * 0.8, (g, w, h) => { for (const x of [0.14, 0.86]) { g.fillStyle = fade(g, w * x - 6, 0, w * x + 6, 0, POST[0], POST[1]); g.fillRect(w * x - U * 0.045, h * 0.12, U * 0.09, h * 0.86); disc(g, w * x, h * 0.12, U * 0.05, POST[0]); } for (const y of [0.24, 0.5, 0.76]) { g.fillStyle = fade(g, 0, h * y, 0, h * y + U * 0.075, POST[0], POST[1]); g.fillRect(0, h * y, w, U * 0.075); } for (let i = 0; i < 7; i++) { const x = w * (0.06 + i * 0.147), y = h * (0.2 + 0.05 * Math.sin(i * 1.6)); K.glow(g, x, y, U * 0.1, colourOf(i), 0.7); disc(g, x, y, U * 0.026, light(colourOf(i), 0.3)); } }); }
  // The temple bell and the gate it hangs from, with a roof of its own.
  function bellFrame() { return paint(U * 1.9, U * 2.35, (g, w, h) => { const post = (x0, x1) => { poly(g, [[x0 - U * 0.075, h], [x1 - U * 0.06, h * 0.16], [x1 + U * 0.06, h * 0.16], [x0 + U * 0.075, h]], fade(g, x0 - U * 0.08, 0, x0 + U * 0.08, 0, '#d8543a', '#a32e22', '#571410'), 'rgba(30,6,4,.7)', 1.4); }; post(w * 0.13, w * 0.2); post(w * 0.87, w * 0.8); for (const [y, t] of [[0.2, 0.09], [0.3, 0.06]]) { g.fillStyle = fade(g, 0, h * y, 0, h * (y + 0.035), '#e0684a', '#7d1d16'); g.fillRect(w * (0.06 + t * 0.3), h * y, w * (0.88 - t * 0.6), h * 0.04); }
    g.beginPath(); g.moveTo(-2, h * 0.16); g.quadraticCurveTo(w * 0.26, h * 0.12, w * 0.4, h * 0.01); g.lineTo(w * 0.6, h * 0.01); g.quadraticCurveTo(w * 0.74, h * 0.12, w + 2, h * 0.16); g.lineTo(w * 0.97, h * 0.2); g.lineTo(w * 0.03, h * 0.2); g.closePath(); g.fillStyle = fade(g, 0, 0, 0, h * 0.2, '#5d6a86', '#343d57', '#1b2136'); g.fill(); g.strokeStyle = '#0d1120'; g.lineWidth = 1.5; g.stroke(); for (let i = 1; i < 12; i++) { const x = w * i / 12; line(g, [[lerp(w / 2, x, 0.3), h * 0.012], [x, h * 0.185]], 'rgba(160,180,220,.25)', 1.2); } line(g, [[w * 0.39, h * 0.012], [w * 0.61, h * 0.012]], '#e8b93c', 3); }); }
  function bell() { return paint(U, U * 1.25, (g, w, h) => { g.beginPath(); g.moveTo(w * 0.5, h * 0.06); g.bezierCurveTo(w * 0.24, h * 0.05, w * 0.2, h * 0.2, w * 0.19, h * 0.42); g.bezierCurveTo(w * 0.17, h * 0.7, w * 0.13, h * 0.84, w * 0.07, h * 0.96); g.lineTo(w * 0.93, h * 0.96); g.bezierCurveTo(w * 0.87, h * 0.84, w * 0.83, h * 0.7, w * 0.81, h * 0.42); g.bezierCurveTo(w * 0.8, h * 0.2, w * 0.76, h * 0.05, w * 0.5, h * 0.06); g.closePath(); g.fillStyle = fade(g, 0, 0, w, 0, '#4d4a30', '#b7a866', '#8a7c46', '#4f4a2c', '#23210f'); g.fill(); g.strokeStyle = '#1a180a'; g.lineWidth = 1.6; g.stroke(); g.save(); g.clip(); for (const y of [0.24, 0.5, 0.62, 0.9]) { g.fillStyle = 'rgba(20,18,6,.5)'; g.fillRect(0, h * y, w, h * 0.022); g.fillStyle = 'rgba(255,240,180,.34)'; g.fillRect(0, h * (y + 0.022), w, h * 0.012); } for (const x of [0.34, 0.66]) { g.fillStyle = 'rgba(20,18,6,.35)'; g.fillRect(w * x, h * 0.26, w * 0.02, h * 0.6); } for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) disc(g, w * (0.23 + i * 0.09), h * (0.31 + j * 0.055), w * 0.018, '#d8c983'); g.restore(); disc(g, w * 0.5, h * 0.72, w * 0.085, '#e8d68c'); disc(g, w * 0.5, h * 0.72, w * 0.05, '#8a7c46'); g.beginPath(); g.arc(w * 0.5, h * 0.05, w * 0.06, 0, tau); g.lineWidth = w * 0.035; g.strokeStyle = '#8a7c46'; g.stroke(); }); }
  function sign(text) { const size = U * 0.95; if (!pics.signs.has(text)) pics.signs.set(text, paint(size * 3.2, size * 1.9, (g, w, h) => { g.translate(w / 2, h); yearSign(g, text, 0, size * 0.78, size, stage, true, 4); })); return pics.signs.get(text); }

  const flat = { s: () => 1, X: x => x, Y: y => -y, W: 1e6, view: [-1e6, 1e6], still: false, t: 0, cam: { x: 0, y: 260 }, D: 1000 };
  const shade = (x, y, r, a = 0.42) => { c.save(); c.translate(x, y); c.scale(1, 0.2); glow(c, 0, 0, r * 1.5, '#000000', a); c.restore(); };
  function person(i, pose, x, y, h, flip) {
    const who = guest(i, pose), hh = h * FRAME.tall, w = hh * FRAME.ratio, k = hh / CELLS.h; if (!who) return;
    shade(x, y, h * 0.24, 0.4); c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); c.drawImage(who.pic, who.x, who.y, CELLS.w, CELLS.h, -w / 2, -hh * (1 - FRAME.foot), w, hh);
    const top = headOf(who); if (top) party(c, who, (top[0] - CELLS.w / 2) * k, -(CELLS.h * (1 - FRAME.foot) - top[1]) * k, k); c.restore();
  }
  // A picture painted wider than the window, moved by the camera as far as its distance lets it: far 0 to 1.
  const slide = (cam, far) => { const k = 1 + (cam.k - 1) * far; c.setTransform(dpr * k, 0, 0, dpr * k, dpr * (W / 2 * (1 - k) + cam.x * far), dpr * (hz * (1 - k) + cam.y * far)); };
  const wide = (p, y, h, a = 1, dx = 0) => { if (a <= 0) return; c.globalAlpha = a; c.drawImage(p, -W * 0.1 + dx, y, W * 1.2, h); c.globalAlpha = 1; };

  const sheepX = () => W * 0.48, bellX = () => Math.min(W * 0.865, sheepX() + U * 2.15), fenceX = () => W * 0.3, tallBig = () => U * 1.85;
  // where the horse is once it has left the roof: up from the right, over the sign, down behind the mountains
  const flight = t => { const u = at(t, 0.6, 8.4), a = lerp(W * 1.16, W * 0.5, Math.min(1, u * 2)), x = u < 0.5 ? a : lerp(W * 0.5, W * 0.1, (u - 0.5) * 2), s = lerp(W > 740 ? 1.1 : 0.95, 0.13, u ** 0.72), y = lerp(Math.min(H * 0.47, hz - mh * 0.62), hz - mh * 0.72, u) - Math.sin(u * Math.PI) * H * 0.17; return [x, Math.max(y, H * 0.19 + 175 * tallBig() / 130 * s), s]; };
  const shows = Array.from({ length: 13 }, (_, i) => [3.1 + i * 1.02, 0.08 + 0.84 * frac(0.37 + i * 0.618), 0.12 + 0.24 * noise(i * 3 + 1), 0.8 + 0.55 * noise(i * 5), i]);

  function frame(t) {
    const dawn = up(t, 14.8, 21.5), sun = up(t, 20.5, 31), on = up(t, LAND + 0.1, LAND + 1.6), thud = t > LAND ? Math.exp(-(t - LAND) * 5) * Math.sin((t - LAND) * 34) : 0;
    // the camera: leans in for the count, back for the fireworks, down to the land for the sunrise
    const cam = { k: 1 + 0.1 * up(t, -13, -1) * (1 - up(t, 0.6, 3.4)) + 0.05 * sun, x: W * 0.05 * (up(t, -13, -9) - 1) * (1 - up(t, -9, -2)) - W * 0.02 * Math.sin(t * 0.13), y: thud * U * 0.07 + H * 0.05 * up(t, 1.2, 4) * (1 - up(t, 12.5, 17)) + H * 0.018 * sun };
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.drawImage(pics.skyN, 0, 0, W, hz + mh * 0.3); if (dawn > 0) { c.globalAlpha = dawn; c.drawImage(pics.skyD, 0, 0, W, hz + mh * 0.3); c.globalAlpha = 1; }
    if (dawn < 0.95) { slide(cam, 0.12); c.globalAlpha = 1 - dawn; const d = W * 0.012 * (t - START) * 0.12 + W * 0.22 * up(t, 14, 21); c.drawImage(pics.stars, -W * 0.02 - d, -hz * 0.1 + d * 0.25, W * 1.3, hz * 1.3); c.globalAlpha = 1; }
    slide(cam, 0.2);
    if (sun > 0) {
      const x = W * 0.62, y = hz - mh * lerp(0.1, 1.36, sun), r = Math.min(W, H) * 0.078; glow(c, x, y, r * 9, '#ffb070', 0.55 * Math.min(1, sun * 2)); glow(c, x, y, r * 3.6, '#ffe9b0', 0.9);
      c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); for (let i = 0; i < 9; i++) { const a = -Math.PI * (i + 0.5) / 9 + 0.04 * Math.sin(t * 0.3 + i), l = r * (10 + 3 * noise(i)), q = 0.045 + 0.03 * noise(i + 4); c.fillStyle = fade(c, 0, 0, Math.cos(a) * l, Math.sin(a) * l, 'rgba(255,214,150,.2)', 'rgba(255,190,140,0)'); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - q) * l, Math.sin(a - q) * l); c.lineTo(Math.cos(a + q) * l, Math.sin(a + q) * l); c.fill(); } c.restore(); disc(c, x, y, r, '#fff6d6');
    }
    if (dawn > 0) { c.globalAlpha = 0.85 * dawn; c.drawImage(pics.clouds, -W * 0.1 + W * 0.0016 * t, hz - mh * 0.5 - H * 0.3, W * 1.2, H * 0.3); c.globalAlpha = 1; }
    for (const [t0, x, y, r, i] of shows) if (t > t0) firework(c, t - t0, W * x, hz - mh * 0.7 - H * y, U * r, colourOf(i), i, hz);
    if (t > 0.6 && t < 12.5) gone(t);
    if (t > 1.6 && dawn < 1) lanterns(t, 1 - dawn);
    slide(cam, 0.38); wide(pics.landN, hz - mh * 1.2, mh * 1.2 + yb - hz + H * 0.04); wide(pics.landD, hz - mh * 1.2, mh * 1.2 + yb - hz + H * 0.04, dawn);
    if (dawn > 0.4) { c.globalAlpha = 0.5 * at(dawn, 0.4, 1); const y = hz + (yb - hz) * 0.12; c.fillStyle = fade(c, 0, y - H * 0.03, 0, y + H * 0.05, 'rgba(255,220,190,0)', 'rgba(255,222,196,.85)', 'rgba(255,220,190,0)'); c.fillRect(-W * 0.1, y - H * 0.03, W * 1.2, H * 0.08); c.globalAlpha = 1; }
    slide(cam, 1);
    wide(pics.deckN, yb, H * 0.36); wide(pics.deckD, yb, H * 0.36, dawn);
    // the sign: last year's number, then the count, then this year's
    const left = Math.ceil(-t), text = t >= LAND ? String(year) : t < -10 ? String(year - 1) : ' ' + (left === 10 ? '10' : left) + ' ', p = sign(text), sw = U * 0.95 * 3.2, sh = U * 0.95 * 1.9, beat = t < -10 || t > 0 ? t > LAND && t < LAND + 1 ? 1 + 0.12 * Math.sin(at(t, LAND, LAND + 0.8) * Math.PI) : 1 : 1 + 0.05 * (1 - at(frac(t), 0, 0.3)), X = W * 0.5;
    c.save(); c.translate(X, yb + 6); c.scale(beat, beat); c.drawImage(p, -sw / 2, -sh, sw, sh); c.restore();
    wide(pics.over, 0, H * 0.32, 1, 0); for (const i of [0, 1]) { c.globalCompositeOperation = 'lighter'; wide(pics['overlit' + i], 0, H * 0.32, (0.62 + 0.38 * Math.sin(t * 0.9 + i * Math.PI)) * (1 - 0.6 * dawn)); c.globalCompositeOperation = 'source-over'; }
    // the crew along the back edge
    const n = W > 740 ? 11 : 6, h = U * (W > 740 ? 0.92 : 0.98), z = 0.9;
    for (let i = 0; i < n; i++) {
      const x = W * (0.05 + 0.9 * (i + 0.5) / n), wake = 1 - at(t, 15 + 0.22 * i, 15.8 + 0.22 * i), joy = t > LAND && t < 14, k = t * 0.9 + i * 1.7, jump = joy ? Math.max(0, Math.sin(t * 5.2 + i * 1.9)) * h * 0.09 * (1 - at(t, 10, 14)) : 0, pose = joy ? ['cheer', 'wave0', 'cheer', 'wave1'][Math.floor(k * 1.4) % 4] : t < 0 && frac(k * 0.31) > 0.6 ? 'look' : ['stand', 'wave' + Math.floor(t * 2.4 + 40) % 2, 'stand', 'look'][i % 4];
      if (wake > 0) { c.globalAlpha = wake; person(i, pose, x, Y(z) - jump, h, i % 2 === 1); }
      if (wake < 1) { c.globalAlpha = 1 - wake; flat.t = t; asleep(c, flat, guest(i, 'stand'), x, -(Y(z) + (i % 3) * U * 0.12), 0, h * 1.05, i % 5); }
      c.globalAlpha = 1;
    }
    wide(pics.edge, yb - U * 0.2, U * 0.6);
    bellAt(t);
    const L = W > 740 ? [['barrels', 0.075, 0.5, 0.0088], ['mochi', 0.2, 0.62, 0.0062], ['daruma', 0.945, 0.12, 0.0066], ['soldier', 0.02, 0.2, 0.0088]] : [['barrels', 0.08, 0.6, 0.0072], ['daruma', 0.055, 0.32, 0.005]];
    for (const [name, x, q, k] of L) { shade(W * x, Y(q), U * 0.4, 0.4); prop(c, name, W * x, Y(q), U * k * S(q)); }
    const F = fenceX(), fy = Y(0.36), fw = U * 0.9;
    const herd = []; for (let i = 0; i < 10; i++) herd.push(lamb(t, i, F)); herd.push({ z: 0.36, draw: () => { shade(F, fy, U * 0.5, 0.5); c.drawImage(pics.fence, F - fw / 2, fy - U * 0.74, fw, U * 0.8); } });
    if (old && t < 0) herd.push(horse(t)); if (now && t > -2.4) herd.push(star(t, on, dawn));
    herd.sort((a, b) => b.z - a.z); for (const q of herd) q.draw();
    // night lies over the roof until the lights come on; it fades in below the sign, which has light of its own
    const dark = 0.34 * (1 - on) + 0.12 * on * (1 - dawn); if (dark > 0.01) { c.setTransform(dpr, 0, 0, dpr, 0, 0); const y0 = yb - U * 0.5, y1 = yb + U * 0.5; c.fillStyle = fade(c, 0, y0, 0, y1, 'rgba(6,10,44,0)', `rgba(6,10,44,${dark * 0.8})`); c.fillRect(0, y0, W, H - y0); slide(cam, 1); }
    if (t > LAND) paper(t);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const say = at(t, 22, 23.6) * (1 - at(t, 30, 31)); if (say > 0) { c.globalAlpha = say; c.textAlign = 'center'; let size = Math.min(W * 0.088, H * 0.066); c.font = plateFont(size); c.lineWidth = size * 0.2; c.strokeStyle = 'rgba(60,24,50,.75)'; const w1 = 'THE FIRST SUNRISE OF ' + year; c.strokeText(w1, W / 2, H * 0.15); c.fillStyle = fade(c, 0, H * 0.15 - size, 0, H * 0.15, '#ffffff', '#ffe3a8'); c.fillText(w1, W / 2, H * 0.15); c.globalAlpha = 1; }
  }
  // Paper lanterns let go after midnight, drifting up over the hills.
  function lanterns(t, a) { for (let i = 0; i < (W > 740 ? 22 : 15); i++) { const t0 = 1.6 + 7 * noise(i * 3.3), u = (t - t0) / (15 + 6 * noise(i)); if (u <= 0 || u >= 1) continue; const far = 0.35 + 0.65 * noise(i * 5), s = U * 0.2 * far, x = W * (0.04 + 0.92 * frac(0.13 + i * 0.618)) + W * 0.05 * Math.sin(t * 0.22 + i), y = lerp(hz + mh * 0.05, -s * 3, u ** 0.9), q = Math.min(1, u * 9) * a; glow(c, x, y + s * 0.4, s * 2.6, '#ffa040', 0.5 * q); c.globalAlpha = q; c.beginPath(); c.moveTo(x - s * 0.62, y - s * 0.5); c.quadraticCurveTo(x, y - s * 1.25, x + s * 0.62, y - s * 0.5); c.lineTo(x + s * 0.42, y + s * 0.8); c.lineTo(x - s * 0.42, y + s * 0.8); c.closePath(); c.fillStyle = fade(c, 0, y - s, 0, y + s * 0.8, '#e8772c', '#ffb24a', '#fff0b8'); c.fill(); c.globalAlpha = 1; } }
  // ---- who is on the roof ----
  // One of the ten: runs in, jumps on its second, and finds a place to watch from.
  function lamb(t, i, F) {
    const tj = -10 + i, tall = U * 0.6, front = i % 2 === 0, slot = i >> 1, zr = front ? 0.03 + 0.03 * (slot % 2) : 0.66 + 0.05 * (slot % 2), xr = W * (front ? 0.1 + 0.2 * slot : 0.08 + 0.21 * slot), run = W * 0.42, d = t - tj;
    let x, z = 0.36, pose = 'walk' + Math.floor(t * 9 + i + 90) % 4, y = 0, flip = false;
    if (d < 0.42) { x = F + run * d; const j = 1 - (d / 0.42) ** 2; if (Math.abs(d) < 0.42) { y = U * 0.86 * j; pose = d < 0.24 ? 'leap' : 'land'; } }
    else { const u = ease(at(d, 0.42, 2.6)), x0 = F + run * 0.42; x = lerp(x0, xr, u); z = lerp(0.36, zr, u); flip = xr < x0 && u < 1; if (d < 0.6) pose = 'land'; else if (u >= 1) { const q = t + i * 1.3; pose = t > 15.5 + i * 0.25 ? 'sleep' : t > LAND && t < LAND + 0.5 ? 'leap' : t < 0 ? 'look' : ['stand', 'look', 'graze', 'graze'][Math.floor(q / 1.7 + 20) % 4]; flip = i % 3 === 1; if (t > LAND && t < LAND + 0.5) y = U * 0.2 * Math.sin(at(t, LAND, LAND + 0.5) * Math.PI); } }
    if (x < -W * 0.25) return { z: 2, draw() {} };
    return { z, draw() { const k = tall / 60 * S(z), gy = Y(z); shade(x, gy, tall * 0.42 * (1 - y / U * 0.4), 0.45); small(c, little, pose, x, gy - y, k, { flip }); if (pose !== 'sleep' && t < 14.5) { const bx = x + (flip ? 5 : -5) * k, by = gy - y - 45 * k, r = 15 * k; disc(c, bx + 1, by + 1.5, r, 'rgba(0,0,0,.35)'); disc(c, bx, by, r, '#fffaf0'); c.lineWidth = 1.6; c.strokeStyle = colourOf(i); c.beginPath(); c.arc(bx, by, r * 0.86, 0, tau); c.stroke(); c.fillStyle = '#231a10'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = plateFont(23 * k); c.fillText(10 - i, bx - k, by + k); c.textBaseline = 'alphabetic'; } } };
  }
  // The old year on the roof: waits, rears up, and is off.
  function horse(t) {
    const go = at(t, -1.9, -0.35), x = W * 0.74 + go * go * W * 0.75, z = 0.5, tall = tallBig() * 0.94, k = tall / 130 * S(z), rears = t > -2.9 && t < -1.9, pose = t < -2.9 ? (old !== 'horse' ? frac((t + 14) / 5) > 0.72 ? 'look' : 'stand' : ['stand', 'look', 'paw', 'stand', 'paw', 'look'][Math.floor((t + 14) / 0.95) % 6]) : rears ? (old === 'horse' ? 'rear' + (Math.floor((t + 4) * 4.5) % 2 || '') : 'crouch') : running(old, (t + 4) * 2.1);
    return { z, draw() { shade(x, Y(z), tall * 0.34, 0.5); big(c, old, pose, x, Y(z), k, { lit: 1 }); number(x - (rears && old === 'horse' ? 8 * k : 0), Y(z) - (old === 'horse' ? 93 : 80) * k * (rears ? 1.04 : 1), k, rears && old === 'horse' ? -0.56 : 0); } };
  }
  // its number, on a plate strapped to its side
  function number(x, y, k, a) { c.save(); c.translate(x - 4 * k, y); c.rotate(a); c.fillStyle = '#1b1210'; c.fillRect(-27 * k, -14 * k, 54 * k, 27 * k); c.strokeStyle = '#ffd76a'; c.lineWidth = 1.8 * k; c.strokeRect(-27 * k, -14 * k, 54 * k, 27 * k); c.fillStyle = '#ffe9b0'; c.textAlign = 'center'; c.font = plateFont(25 * k); c.fillText(year - 1, -1 * k, 8.6 * k); c.restore(); }
  // The old year in the sky, on a trail of sparks from its mane.
  function gone(t) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 90; j++) { const a = j * 0.05, q = t - a; if (q < 0.6 || q > 8.4) continue; const [x, y, s] = flight(q), n = noise(j + Math.floor(t * 20 - j) * 0.13), r = U * 0.03 * s + 0.7, life = 1 - a / 4.5; disc(c, x + (noise(j * 3.1) - 0.5) * U * 0.5 * s, y - U * 0.4 * s + (noise(j * 1.7) - 0.3) * U * 0.6 * s + a * a * 2.4, r * (0.6 + n), rgba(['#ff7a1e', '#ffb02e', '#ffe08a'][j % 3], 0.85 * life * life)); }
    c.restore(); if (t >= 8.4 || !old) return;
    const [x, y, s] = flight(t), k = tallBig() / 130 * s, u = at(t, 0.6, 8.4); glow(c, x, y - 70 * k, 90 * k, '#ff9a3c', 0.4); big(c, old, running(old, t * 1.7), x, y, k, { flip: true, turn: lerp(0.32, -0.42, u), alpha: 1 - at(t, 7.9, 8.4) }); if (s > 0.5) { c.save(); c.translate(x, y); c.rotate(-lerp(-0.32, 0.42, u)); number(8 * k, (old === 'horse' ? -93 : -80) * k, k, 0); c.restore(); }
  }
  // The new year: over the fence at midnight, lights on, and then the bell.
  function star(t, on, dawn) {
    const sx = sheepX(), z = 0.3, tall = tallBig(), k = tall / 130 * S(z), F = fenceX(); let x = sx, y = 0, pose = 'stand', turned = 0;
    if (t < -0.72) { x = lerp(-W * 0.55, F - U * 1.15, at(t, -2.4, -0.72)); pose = 'run' + Math.floor((t + 4) * 12) % 5; } else if (t < -0.42) { x = F - U * 1.15; pose = 'crouch'; }
    else if (t < LAND) { const u = at(t, -0.42, LAND); x = lerp(F - U * 1.15, sx, u); y = U * 1.45 * 4 * u * (1 - u); pose = u < 0.8 ? 'leap' : 'land'; turned = lerp(-0.12, 0.12, u); } else if (t < LAND + 0.4) pose = 'land';
    else { const hit = TOLLS.find(b => t > b - 0.75 && t < b + 0.5), reach = Math.max(0, bellX() - U * 0.42 - sx - 92 * k); if (hit !== undefined) { const d = t - hit; pose = d < -0.28 ? 'crouch' : d < 0.16 ? 'butt' : 'stand'; x = sx + (d < -0.28 ? -U * 0.16 * at(d, -0.75, -0.3) : d < 0 ? lerp(-U * 0.16, reach, at(d, -0.28, 0) ** 2) : reach * (1 - up(d, 0, 0.5))); } else if (frac(t / 4.3) > 0.62) pose = 'look'; }
    return { z, draw() { shade(x, Y(z), tall * 0.46 * (1 - y / U * 0.25), 0.55); if (t > LAND && t < LAND + 0.9) { const u = at(t, LAND, LAND + 0.9); for (let i = 0; i < 14; i++) { const a = i * tau / 14, r = U * (0.7 + 1.1 * (1 - (1 - u) ** 2)); glow(c, x + Math.cos(a) * r, Y(z) + Math.sin(a) * r * 0.22 - U * 0.1 * u, U * 0.24 * (0.6 + u), '#cbb8a4', 0.34 * (1 - u)); } } if (on > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, Y(z) - y - tall * 0.5, tall * 0.95, '#ffd9a0', 0.3 * on * (1 - dawn * 0.8)); c.restore(); }
      if (on > 0 && dawn < 1) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) glow(c, x + (i - 2.4) * tall * 0.14, Y(z) - y - tall * (0.52 + 0.17 * Math.sin(i * 2.3)), tall * 0.24, colourOf(i), on * (1 - dawn) * (0.34 + 0.1 * Math.sin(t * 1.4 + i * 1.3))); c.restore(); } big(c, now, pose, x, Y(z) - y, k, { lit: t < LAND ? 0.15 : Math.max(0.15, on) * (1 - 0.45 * dawn), turn: turned }); } };
  }
  function bellAt(t) {
    const x = bellX(), z = 0.42, y = Y(z), fw = U * 1.9 * 0.86, fh = U * 2.35 * 0.86, bw = U * 0.9, bh = bw * 1.25, px = x, py = y - fh * 0.72; let a = 0; for (const b of TOLLS) if (t > b) a += 0.2 * Math.exp(-(t - b) * 0.75) * Math.sin((t - b) * 3.6);
    shade(x, y, U * 0.8, 0.5); c.drawImage(pics.frame, x - fw / 2, y - fh, fw, fh); c.save(); c.translate(px, py); c.rotate(-a); line(c, [[0, -U * 0.1], [0, bh * 0.08]], '#2a2412', 4); c.drawImage(pics.bell, -bw / 2, 0, bw, bh); c.restore();
    c.save(); c.globalCompositeOperation = 'lighter'; for (const b of TOLLS) for (let i = 0; i < 3; i++) { const u = at(t, b + i * 0.3, b + i * 0.3 + 2.6); if (u <= 0 || u >= 1) continue; const r = U * (0.4 + 3 * (1 - (1 - u) ** 1.7)); c.strokeStyle = rgba('#ffe2a0', 0.55 * (1 - u) ** 1.4); c.lineWidth = lerp(5, 1.4, u); c.beginPath(); c.ellipse(px, py + bh * 0.55, r, r * 0.86, 0, 0, tau); c.stroke(); } c.restore();
  }
  function paper(t) { const a = 1 - at(t, 13, 16); if (a <= 0) return; for (let i = 0; i < (W > 740 ? 90 : 54); i++) { const t0 = LAND + 5 * noise(i * 3), u = (t - t0) / (5 + 3 * noise(i)); if (u <= 0 || u >= 1) continue; const s = U * (0.05 + 0.035 * noise(i + 4)), x = W * noise(i * 1.7) + U * 0.3 * Math.sin(t * 1.5 + i), y = lerp(-H * 0.04, H * 0.96, u), w = s * Math.abs(Math.cos(t * 3 + i * 1.3)) + 0.8; c.globalAlpha = a; c.fillStyle = i % 6 ? colourOf(i) : '#fff6dc'; c.fillRect(x - w / 2, y - s / 2, w, s); } c.globalAlpha = 1; }

  // ---- playing it ----
  fit(); const begin = clamp(from, START, 20), clock = canvas.animate([{ opacity: 1 }, { opacity: 1 }], { duration: (END - begin) * 1000, fill: 'both' }), over = skippable('Skip midnight'), resized = () => fit(), scrollable = document.documentElement.style.overflow;
  addEventListener('resize', resized); document.documentElement.style.overflow = 'hidden'; let raf = 0, up0 = false, covered = false, turnedOver = false;
  const cover = v => { if (v !== covered) { covered = v; document.documentElement.classList.toggle('key-covers', v); } };
  function tick() {
    const s = (clock.currentTime || 0) / 1000, t = begin + s, a = Math.min(1, s / 0.9), z = 1 - at(t, END - 1.4, END); canvas.style.opacity = Math.min(a, z); if (a >= 1 && z >= 1) cover(true); else cover(false);
    if (a >= 1 && !up0) { up0 = true; scrollTo({ top: 0, behavior: 'instant' }); }
    if (t > LAND && !turnedOver) { turnedOver = true; turn?.(); }
    try { frame(Math.min(t, END)); } catch (error) { if (!frame.told) { frame.told = true; console.error(error); } }
    if (clock.playState === 'finished' || clock.playState === 'idle' || !canvas.isConnected) return; raf = requestAnimationFrame(tick);
  }
  // the clock's own opacity would win over the one above, so it runs on a stand-in
  try { clock.effect.setKeyframes([{}, {}]); tick(); await clock.finished; } catch { /* cancelled */ } finally {
    cancelAnimationFrame(raf); cover(false); removeEventListener('resize', resized); document.documentElement.style.overflow = scrollable; if (!up0) scrollTo({ top: 0, behavior: 'instant' }); if (!turnedOver) turn?.(); canvas.remove(); clock.cancel(); over();
  }
}
