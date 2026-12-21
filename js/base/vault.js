// The key vault: a strongroom behind a wall of glass cases. The cases themselves are the page's rack (css/rack.css);
// this draws the room, the guards, and the great round door that rolls aside as the floor scrolls in.
import { K, clamp, lerp, tau, noise, rgba, light, deep, fade, line, poly, disc, glow, frac, ease, onFrame, floorOf, byId } from './engine.js';
import { models, crew, stand, walker, hazard, pipe, lampStrip, shaft, once, flatFont, rivet, blot } from './props.js';
import { slab, lip, walls, drawLift, slabHeight } from './shell.js';
import { outside } from './outside.js';

const GOLD = ['#fff0b0', '#e3ae3c', '#8f5f12'];
export const vault = {
  slab: slabHeight,
  draw(c, e) {
    const era = e.state.era, full = e.full, open = e.open, top = e.top, Z = full ? 640 : 480, half = open * 1.4, tall = full ? 82 : 58;
    outside(c, e, era, 1);
    c.save(); c.beginPath(); c.rect(-open, -top, 2 * open, top + e.slab); c.clip();
    c.fillStyle = '#0d1014'; c.fillRect(-open, -top, 2 * open, top + e.slab);
    e.layer(c, 'back' + e.state.done, Z, [-half, 0, half, top], g => strongroom(g, era, half, top, e.state));
    for (const s of [-1, 1]) e.side(c, 'side' + s, { x: s * half, z1: Z, y1: top, tw: 700, th: 512 }, (g, w, h) => { drawers(g, era, 0, 0, w, h, 7, 6, s + 3); g.fillStyle = fade(g, 0, 0, w, 0, 'rgba(0,0,0,.55)', 'rgba(0,0,0,.1)'); g.fillRect(0, 0, w, h); });
    e.level(c, 'ceiling', { y: top, z1: Z, half, tw: 900, th: 360 }, (g, w, h) => {
      g.fillStyle = '#15191f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const x = i * w / 9, y = j * h / 4; g.fillStyle = fade(g, x, y, x, y + h / 4, '#39424d', '#1c222a'); g.fillRect(x + 4, y + 4, w / 9 - 8, h / 4 - 8); g.strokeStyle = rgba(GOLD[1], 0.55); g.lineWidth = 2; g.strokeRect(x + 10, y + 10, w / 9 - 20, h / 4 - 20); K.glow(g, x + w / 18, y + h / 8, 46, era.lamp, 0.7); disc(g, x + w / 18, y + h / 8, 9, era.lampHot); }
    });
    e.level(c, 'floor', { y: 0, z1: Z, half, tw: 1200, th: 500 }, (g, w, h) => {
      for (let i = 0; i < 16; i++) for (let j = 0; j < 7; j++) { const x = i * w / 16, y = j * h / 7, col = (i + j) % 2 ? '#20252d' : '#55606c'; g.fillStyle = fade(g, x, y, x + w / 16, y + h / 7, light(col, 0.14), col, deep(col, 0.2)); g.fillRect(x, y, w / 16, h / 7); for (let q = 0; q < 3; q++) { const a = x + w / 16 * noise(i * 9 + j + q), b = y + h / 7 * noise(i + j * 9 + q); line(g, [[a, b], [a + 26, b + 14], [a + 34, b + 34]], 'rgba(255,255,255,.12)', 1); } }
      g.fillStyle = fade(g, 0, 0, 0, h, '#6a1220', '#a81f33'); g.fillRect(w * 0.42, 0, w * 0.16, h); for (const x of [0.42, 0.58]) { g.fillStyle = GOLD[1]; g.fillRect(w * x - 4, 0, 8, h); }
      g.fillStyle = fade(g, 0, 0, 0, h, 'rgba(0,0,0,.5)', 'rgba(0,0,0,0)'); g.fillRect(0, 0, w, h);
      for (let i = 0; i < 6; i++) { g.save(); g.translate((i + 0.5) * w / 6, h * 0.55); g.scale(1, 0.5); K.glow(g, 0, 0, w * 0.1, era.lamp, 0.4); g.restore(); }
    });
    // pillars, each with a light at its foot
    for (const x of full ? [-0.98, -0.5, 0.5, 0.98] : [-0.96, 0.96]) e.layer(c, 'pillar' + x, Z * 0.6, [x * half - 32, 0, x * half + 32, top + 6], g => {
      const X = x * half, h = top; g.fillStyle = fade(g, X - 20, 0, X + 20, 0, '#6d7783', '#aeb8c2', '#4a525c', '#22272e'); g.fillRect(X - 20, -h, 40, h);
      for (let y = -h + 30; y < -20; y += 54) { g.fillStyle = fade(g, X - 24, 0, X + 24, 0, ...GOLD); g.fillRect(X - 24, y, 48, 8); }
      g.fillStyle = fade(g, X - 30, 0, X + 30, 0, '#8d97a2', '#3a414a'); g.fillRect(X - 30, -18, 60, 18); K.glow(g, X, -24, 60, era.lamp, 0.6);
    });
    // the beams that guard the room, breathing slowly
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < (full ? 6 : 4); i++) { const a = e.still ? 0.4 : 0.26 + 0.22 * Math.sin(e.t * 0.7 + i * 1.3), z = Z * (0.35 + 0.1 * i), y0 = top * (0.2 + 0.11 * i), p = e.at(-half * 0.98, y0, z), q = e.at(half * 0.98, top * (0.75 - 0.1 * i), z); line(c, [p, q], rgba('#ff3b4a', a * 0.35), 7); line(c, [p, q], rgba('#ff8a8a', a), 1.6); }
    c.restore();
    // guards by the door, a curator with a list
    for (const s of [-1, 1]) stand(c, e, crew(era, 0, Math.floor(e.t / 6 + (s > 0 ? 2 : 0)) % 5 === 2 ? 'salute' : 'stand', 'officer'), s * open * (full ? 0.3 : 0.44), 0, 30, tall, { flip: s > 0 });
    walker(c, e, era, 2, { x0: -open * (full ? 0.92 : 0.6), x1: open * (full ? 0.88 : 0.5), v: full ? 34 : 24, wait: 6 }, { z: full ? 120 : 90, tall: tall * 0.95 });
    walker(c, e, era, 1, { x0: open * 0.7, x1: -open * 0.4, v: 26, wait: 8, off: 11 }, { z: Z * 0.5, tall: tall * 0.95 });
    lip(c, e, era); drawLift(c, e, era);
    c.restore();
    walls(c, e, era); slab(c, e, era, 'B2 · TROPHY HALL');
  },
};
// A wall of little steel drawers with brass pulls.
function drawers(g, era, x, y, w, h, cols, rows, seed) {
  g.fillStyle = '#191e25'; g.fillRect(x, y, w, h);
  const cw = w / cols, rh = h / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const n = noise(i * 5 + j * 7 + seed), X = x + i * cw, Y = y + j * rh, col = deep(light(era.wall, 0.16), 0.2 + 0.26 * n);
    g.fillStyle = fade(g, X, Y, X, Y + rh, light(col, 0.3), col, deep(col, 0.4)); g.fillRect(X + 2, Y + 2, cw - 4, rh - 4);
    line(g, [[X + 3, Y + rh - 3], [X + 3, Y + 3], [X + cw - 3, Y + 3]], 'rgba(255,255,255,.3)', 1.2);
    g.fillStyle = fade(g, 0, Y + rh * 0.56, 0, Y + rh * 0.7, ...GOLD); g.fillRect(X + cw * 0.34, Y + rh * 0.56, cw * 0.32, Math.max(2, rh * 0.12)); g.fillStyle = rgba('#fff6dc', 0.75); g.fillRect(X + cw * 0.3, Y + rh * 0.2, cw * 0.4, Math.max(2, rh * 0.18));
  }
}
function strongroom(g, era, half, top, st) {
  drawers(g, era, -half, -top, 2 * half, top, Math.round(2 * half / 62), Math.max(6, Math.round(top / 40)), 1);
  // the emblem over the far door
  const r = Math.min(top * 0.36, half * 0.42), cy = -top * 0.5;
  disc(g, 0, cy, r * 1.16, 'rgba(0,0,0,.55)'); for (const [k, a, b] of [[1.08, '#8d97a2', '#2c333b'], [1, GOLD[0], GOLD[2]], [0.93, '#59636e', '#1c2229']]) disc(g, 0, cy, r * k, fade(g, 0, cy - r, 0, cy + r, a, b));
  for (let i = 0; i < 24; i++) { const a = i * tau / 24; rivet(g, Math.cos(a) * r * 1.035, cy + Math.sin(a) * r * 1.035, r * 0.022, '#cfa04a'); }
  g.save(); g.translate(0, cy); const v = [[-1, -0.55], [0, 0.02], [1, -0.55], [0.66, 0.2], [0, 0.72], [-0.66, 0.2]].map(([x, y]) => [x * r * 0.66, y * r * 0.72]); poly(g, v, fade(g, 0, -r * 0.5, 0, r * 0.5, ...GOLD), '#4c3208', 3); g.restore();
  g.fillStyle = fade(g, 0, -top, 0, 0, 'rgba(8,10,14,.3)', 'rgba(8,10,14,.12)', 'rgba(8,10,14,.5)'); g.fillRect(-half, -top, 2 * half, top);
  K.glow(g, 0, cy, r * 1.5, era.lamp, 0.35);
}

// ---------- the round door ----------
// It stands in front of the cases as the floor comes into view and rolls away to the left with the scroll, so by the
// time the cases are at reading height nothing covers them. Off entirely for reduced motion.
let forced = null; // the send-off drives it by itself
let turnDoor = () => {};
export const setDoor = v => { if (v !== forced) { forced = v; turnDoor(); } };
export function hangDoor(section, state, reduced) {
  const box = document.createElement('div'), pic = document.createElement('canvas');
  box.className = 'vault-door'; box.setAttribute('aria-hidden', 'true'); box.append(pic); section.append(box);
  let R = 0, was = -1, plates = null;
  const paint = () => {
    const M = models(), f = floorOf('vault'), e = f.e, r = Math.round(clamp(section.querySelector('.rack-rail').offsetHeight * (e.full ? 0.86 : 0.8), 130, 260));
    if (r === R && plates) return;
    R = r; const k = Math.min(2, window.devicePixelRatio || 1), S = Math.ceil(2.24 * r);
    pic.width = pic.height = S * k; pic.style.width = pic.style.height = S + 'px';
    plates = doorPlates(M, state.era, r, S, k); was = -1;
  };
  onFrame(turnDoor = () => {
    const f = floorOf('vault'), e = f.e;
    if (reduced()) { box.hidden = true; return; }
    const y = f.top - scrollY; if (y > innerHeight + 60 || y + f.H < -60) return;
    paint();
    const rail = section.querySelector('.rack-rail'), mid = rail.getBoundingClientRect().top + rail.offsetHeight / 2;
    // shut while the cases are in the bottom fifth of the window, clear once they are half way up it
    const u = forced ?? ease(clamp((innerHeight * 0.98 - mid) / (innerHeight * 0.36), 0, 1));
    const S = parseFloat(pic.style.width), from = 0, to = -(e.open + R * 1.2), x = lerp(from, to, u);
    box.hidden = u >= 1; if (box.hidden) { was = u; return; }
    box.style.left = e.cx - e.open + 'px'; box.style.width = 2 * e.open + 'px';
    if (u === was) return;
    was = u;
    pic.style.transform = `translate(${e.open + x - S / 2}px, ${rail.offsetTop + rail.offsetHeight / 2 - S / 2}px)`;
    const c = pic.getContext('2d'), px = pic.width; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, px, px); c.drawImage(plates.base, 0, 0); c.translate(px / 2, px / 2); c.rotate(x / R); c.drawImage(plates.wheel, -px / 2, -px / 2); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(plates.shine, 0, 0);
  });
}
function doorPlates(M, era, r, S, k) {
  const make = f => { const p = document.createElement('canvas'); p.width = p.height = Math.ceil(S * k); const c = p.getContext('2d'); c.setTransform(k, 0, 0, k, p.width / 2, p.height / 2); c.lineCap = c.lineJoin = 'round'; f(c); return p; };
  const turned = (c, r0, r1, a, b) => { const g = c.createLinearGradient(-r0 * 0.7, -r0 * 0.7, r0 * 0.7, r0 * 0.7); [[0, a], [0.35, b], [0.52, a], [0.75, b], [1, deep(b, 0.4)]].forEach(q => g.addColorStop(...q)); c.beginPath(); c.arc(0, 0, r0, 0, tau); if (r1) c.arc(0, 0, r1, 0, tau, true); c.fillStyle = g; c.fill(); };
  const base = make(c => {
    glow(c, 0, r * 0.08, r * 1.12, '#000000', 0.9); turned(c, r, 0, '#d5dbe1', '#7b8691'); c.strokeStyle = '#14181d'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, r, 0, tau); c.stroke();
    turned(c, r * 0.86, r * 0.8, GOLD[0], GOLD[1]); turned(c, r * 0.8, 0, '#8d98a3', '#4d5762'); turned(c, r * 0.5, r * 0.45, '#e4e9ed', '#6b7681');
    for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(0, 0, r * (0.46 + 0.33 * i / 40), 0, tau); c.strokeStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.07)'; c.lineWidth = 1; c.stroke(); }
  });
  const wheel = make(c => {
    for (let i = 0; i < 18; i++) { c.save(); c.rotate(i * tau / 18); c.fillStyle = fade(c, -r * 0.05, 0, r * 0.05, 0, '#eef2f5', '#8b96a1', '#3d454e'); c.fillRect(-r * 0.052, -r * 1.07, r * 0.104, r * 0.15); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1.4; c.strokeRect(-r * 0.052, -r * 1.07, r * 0.104, r * 0.15); rivet(c, 0, -r * 0.89, r * 0.022, '#cfa04a'); c.restore(); }
    for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * tau / 6); poly(c, [[-r * 0.075, -r * 0.2], [r * 0.075, -r * 0.2], [r * 0.055, -r * 0.76], [-r * 0.055, -r * 0.76]], fade(c, -r * 0.07, 0, r * 0.07, 0, '#dfe5ea', '#8b96a1', '#454e58'), 'rgba(0,0,0,.6)', 1.6); c.fillStyle = fade(c, -r * 0.09, 0, r * 0.09, 0, ...GOLD); c.fillRect(-r * 0.095, -r * 0.68, r * 0.19, r * 0.06); c.restore(); }
    // the spoked handle
    for (let i = 0; i < 5; i++) { c.save(); c.rotate(i * tau / 5 + 0.2); line(c, [[0, 0], [0, -r * 0.34]], '#3a0f16', r * 0.075); line(c, [[0, 0], [0, -r * 0.34]], era.trim, r * 0.05); disc(c, 0, -r * 0.36, r * 0.055, fade(c, -r * 0.05, -r * 0.4, r * 0.05, -r * 0.3, light(era.trim, 0.5), deep(era.trim, 0.3))); c.restore(); }
    c.beginPath(); c.arc(0, 0, r * 0.25, 0, tau); c.lineWidth = r * 0.05; c.strokeStyle = GOLD[1]; c.stroke(); c.lineWidth = r * 0.014; c.strokeStyle = GOLD[0]; c.stroke();
    disc(c, 0, 0, r * 0.13, fade(c, -r * 0.1, -r * 0.1, r * 0.1, r * 0.1, ...GOLD)); poly(c, [[-1, -0.55], [0, 0.02], [1, -0.55], [0.66, 0.2], [0, 0.72], [-0.66, 0.2]].map(([x, y]) => [x * r * 0.085, y * r * 0.095]), era.trim);
  });
  const shine = make(c => { c.beginPath(); c.arc(0, 0, r, 0, tau); c.clip(); c.globalCompositeOperation = 'lighter'; c.fillStyle = fade(c, -r, -r, r * 0.3, r * 0.3, 'rgba(255,255,255,.34)', 'rgba(255,255,255,.05)', 'rgba(255,255,255,0)'); c.fillRect(-r, -r, 2 * r, 2 * r); c.globalCompositeOperation = 'source-over'; c.fillStyle = fade(c, 0, r * 0.1, r * 0.5, r, 'rgba(0,0,0,0)', 'rgba(0,0,0,.42)'); c.fillRect(-r, -r, 2 * r, 2 * r); });
  return { base, wheel, shine };
}
