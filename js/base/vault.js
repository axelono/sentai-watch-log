// The key vault: a strongroom behind a wall of glass cases. The cases themselves are the page's rack (css/rack.css);
// this draws the room, the guards, and the great round door that swings open when it is pressed.
import { K, clamp, lerp, tau, noise, rgba, light, deep, fade, line, poly, disc, glow, frac, ease, onFrame, floorOf, byId } from './engine.js';
import { models, crew, stand, walker, panel, hazard, pipe, lampStrip, shaft, once, flatFont, rivet, blot } from './props.js';
import { dressDoor, doorPiece, doorSpot } from './festive.js';
import { vaultWall, wallKey } from './decor.js';
import { slab, lip, walls, drawLift, slabHeight } from './shell.js';
import { outside } from './outside.js';

const GOLD = ['#fff0b0', '#e3ae3c', '#8f5f12'];
export const vault = {
  slab: slabHeight,
  draw(c, e) {
    const era = e.state.era, full = e.full, open = e.open, top = e.top, Z = full ? 640 : 480, half = open * 1.4, tall = full ? 82 : 58;
    outside(c, e, era, 2);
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
    lip(c, e, era); drawLift(c, e, era, { last: true });
    c.restore();
    walls(c, e, era); slab(c, e, era, 'BEDROCK');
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

// ---------- the vault door ----------
// An armoured wall stands across the whole floor, in front of the cases, with the round door in the middle of it. The wall
// is one button (Axel, 2026-12-21: "i want to appreciate the animation so have it so when i tap or click on the door it
// opens"): press it and the handle spins, the six bars draw out of the wall, the door swings towards you on its hinge (rim,
// bolts and brass works and all), and then the wall goes past on both sides as you walk through. It stays open until
// "Close door" swings it shut again. With Pause motion it opens at once; with reduced motion there is no door at all.
const PHASE = { free: 0.26, swing: 0.2, wide: 0.72, in: 0.64 }; // of the way: bars out by, swing from and to, walking in from
const TIME = { open: 5200, close: 3400 };
const part = (u, a, b) => ease(clamp((u - a) / (b - a), 0, 1));
let forced = null, turnDoor = () => {}; // the send-off drives it by itself
export const setDoor = v => { if (v !== forced) { forced = v; turnDoor(); } };
export function hangDoor(section, state, reduced) {
  const make = (cls, ...inside) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.append(...inside); section.append(b); return b; };
  const box = document.createElement('canvas'), c = box.getContext('2d'), rail = section.querySelector('.rack-rail'), sign = document.createElement('span');
  box.setAttribute('aria-hidden', 'true'); sign.textContent = 'Open the vault';
  const door = make('vault-door', box, sign), shut = make('vault-shut console-btn', 'Close door');
  let art = null, G = null, u = 0, drawn = -1, raf = 0, move = null, moveFocus = false;
  function go(to) {
    if (move || forced !== null) return;
    if (!to && document.activeElement === shut) { door.hidden = false; door.focus({ preventScroll: true }); }
    if (document.documentElement.dataset.motion === 'paused') { u = to; moveFocus = true; turnDoor(); return; }
    // all of it on screen first
    const r = section.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) section.scrollIntoView({ block: 'center', behavior: 'smooth' });
    move = { from: u, to, clock: door.animate([{}, {}], { duration: to ? TIME.open : TIME.close, fill: 'both' }) };
    turnDoor();
  }
  door.addEventListener('click', () => go(1)); shut.addEventListener('click', () => go(0));
  function fit() {
    const f = floorOf('vault'), e = f.e, left = e.cx - e.open, w = Math.round(2 * e.open), h = Math.round(e.fy), k = Math.min(window.devicePixelRatio || 1, 1.75);
    if (G && G.w === w && G.h === h && G.k === k && G.era === state.era) return;
    const top = e.full ? 66 : 58, cx = e.cx - left, R = Math.min((h - top) / 2 / 1.16, w * 0.325), cy = top + (h - top) / 2;
    G = { w, h, k, cx, cy, R, era: state.era, stage: state.stage ?? 0, full: e.full, reach: Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) / R };
    box.width = Math.round(w * k); box.height = Math.round(h * k); door.style.cssText = `left:${left}px;width:${w}px;height:${h}px`; sign.style.left = cx + 'px';
    art = doorArt(G); drawn = -1;
  }
  function tick() {
    raf = 0;
    const f = floorOf('vault'); if (!f || !(f.H > 0)) return;
    if (reduced()) { door.hidden = shut.hidden = true; rail.inert = false; return; }
    if (forced !== null) { move?.clock.cancel(); move = null; u = forced; }
    else if (move) { const t = move.clock.effect.getComputedTiming().progress ?? 1; u = lerp(move.from, move.to, t); if (t >= 1) { u = move.to; move.clock.cancel(); move = null; moveFocus = true; } else raf = requestAnimationFrame(tick); }
    const held = moveFocus && (document.activeElement === door || document.activeElement === shut); moveFocus = false;
    door.hidden = u >= 1 && !move; rail.inert = u < 1; door.classList.toggle('moving', u > 0 || forced !== null); shut.hidden = u < 1 || forced !== null || !!move;
    if (held) (u < 1 ? door : rail.querySelector('#keys [data-status="watching"]') || rail.querySelector('#keys button'))?.focus({ preventScroll: true }); // the keyboard goes in with you
    const y = f.top - scrollY; if (y > innerHeight + 40 || y + f.H < -40) return;
    fit(); if (!door.hidden && !u) doorSpot(f.e, G.R, G.cy); if (art.festive !== doorPiece() || art.wallKey !== wallKey()) drawn = -1;
    if (!door.hidden && u !== drawn) { drawn = u; paintDoor(c, art, G, u); }
  }
  turnDoor = () => { if (forced !== null) { cancelAnimationFrame(raf); tick(); } else if (!raf) raf = requestAnimationFrame(tick); };
  onFrame(turnDoor);
  addEventListener('scroll', turnDoor, { passive: true });
  turnDoor();
}

const picture = (w, h, k, f) => { const p = document.createElement('canvas'); p.width = Math.max(1, Math.ceil(w * k)); p.height = Math.max(1, Math.ceil(h * k)); const g = p.getContext('2d'); g.scale(k, k); g.lineCap = g.lineJoin = 'round'; f(g); return p; };
// Brushed steel that catches the light in two places, the way a turned disc does.
function turned(g, r, a, b, hole = 0) {
  const f = g.createConicGradient ? g.createConicGradient(-0.9, 0, 0) : g.createLinearGradient(-r, -r, r, r);
  for (let i = 0; i <= 8; i++) f.addColorStop(i / 8, i % 4 === 0 ? light(a, 0.3) : i % 4 === 2 ? deep(b, 0.22) : i % 2 ? b : a);
  g.beginPath(); g.arc(0, 0, r, 0, tau); if (hole) g.arc(0, 0, hole, 0, tau, true); g.fillStyle = f; g.fill();
}
const ring = (g, r, w, col) => { g.beginPath(); g.arc(0, 0, r, 0, tau); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
const chevron = (g, r, col) => poly(g, [[-1, -0.55], [0, 0.02], [1, -0.55], [0.66, 0.2], [0, 0.72], [-0.66, 0.2]].map(([x, y]) => [x * r, y * r * 1.1]), col, 'rgba(0,0,0,.6)', Math.max(1, r * 0.05));

function doorArt(G) {
  const { w, h, cx, cy, R, era, full } = G, k = G.k * (full ? 1.15 : 1.3), S = 2.5 * R;
  const wall = picture(w, h, k, g => {
    const cols = Math.max(4, Math.round(w / (full ? 148 : 104))), rows = 3;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) panel(g, era, i * w / cols, j * h / rows, w / cols, h / rows, i * 5 + j * 11 + 3, -0.02);
    // girders framing the door, and the ribs beside them
    for (const s of [-1, 1]) for (const [q, b] of full ? [[1.62, 30], [2.5, 20]] : [[1.3, 14]]) { const x = cx + s * R * q - b / 2; g.fillStyle = fade(g, x, 0, x + b, 0, light(era.steel, 0.5), era.steel, deep(era.steel, 0.55)); g.fillRect(x, 0, b, h); for (let y = 16; y < h; y += 30) rivet(g, x + b / 2, y, b * 0.13, era.steel); }
    if (full) for (const s of [-1, 1]) {
      // two hydraulic rams, a gauge and its pipes on each side
      const x = cx + s * R * 2.06;
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 52, h * 0.13, 108, h * 0.8); g.fillStyle = fade(g, x - 54, 0, x + 54, 0, light(era.steel, 0.25), deep(era.steel, 0.2), deep(era.steel, 0.5)); g.fillRect(x - 54, h * 0.12, 108, h * 0.8); g.strokeStyle = '#0d1014'; g.lineWidth = 2; g.strokeRect(x - 54, h * 0.12, 108, h * 0.8); for (const a of [-46, 46]) for (const b of [0.145, 0.33, 0.52, 0.71, 0.895]) rivet(g, x + a, h * b, 3, '#cfa04a');
      pipe(g, [[x, h * 0.86], [x - s * 70, h * 0.86], [x - s * 70, h * 0.74], [cx + s * R * 1.24, h * 0.74]], 5, GOLD[1]); g.fillStyle = fade(g, 0, h * 0.83, 0, h * 0.89, light(era.steel, 0.4), deep(era.steel, 0.5)); g.fillRect(x - 44, h * 0.83, 88, h * 0.06);
      for (const d of [-22, 22]) { g.fillStyle = fade(g, x + d - 13, 0, x + d + 13, 0, light(era.trim, 0.4), era.trim, deep(era.trim, 0.5)); g.fillRect(x + d - 13, h * 0.2, 26, h * 0.36); g.fillStyle = fade(g, x + d - 6, 0, x + d + 6, 0, '#ffffff', '#aab4bd', '#4d565f'); g.fillRect(x + d - 6, h * 0.56, 12, h * 0.3); for (const y of [h * 0.2, h * 0.54]) { g.fillStyle = fade(g, x + d - 17, 0, x + d + 17, 0, ...GOLD); g.fillRect(x + d - 17, y, 34, 9); } }
      const gx = cx + s * R * 3.05, gy = h * 0.42, r = 30; if (Math.abs(gx - cx) < w / 2 - 40) { pipe(g, [[gx, h], [gx, gy], [gx, 0]], 6, era.trim); pipe(g, [[gx + s * 40, h], [gx + s * 40, h * 0.7], [gx, h * 0.7]], 4, GOLD[1]); disc(g, gx, gy, r + 5, fade(g, gx - r, gy - r, gx + r, gy + r, ...GOLD)); disc(g, gx, gy, r, '#f7f1df'); for (let i = 0; i <= 8; i++) { const a = 2.4 + i * 0.56; line(g, [[gx + Math.cos(a) * r * 0.7, gy + Math.sin(a) * r * 0.7], [gx + Math.cos(a) * r * 0.9, gy + Math.sin(a) * r * 0.9]], i > 6 ? '#c1283a' : '#22262c', 2.4); } line(g, [[gx, gy], [gx + r * 0.62, gy - r * 0.42]], '#c1283a', 3); disc(g, gx, gy, 4, '#22262c'); }
    }
    hazard(g, 0, h - 16, w, 16, era.floorLine); g.fillStyle = fade(g, 0, 0, 0, 70, 'rgba(0,0,0,.6)', 'rgba(0,0,0,0)'); g.fillRect(0, 0, w, 70);
    g.save(); g.translate(cx, cy);
    glow(g, 0, R * 0.1, R * 1.62, '#000000', 0.8);
    // the bolted ring let into the wall, with a socket for each bar
    turned(g, R * 1.24, '#c3cbd3', '#6d7883'); ring(g, R * 1.24, 3, '#12161b'); ring(g, R * 1.2, R * 0.018, 'rgba(255,255,255,.5)');
    for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * tau / 6 + tau / 12); g.fillStyle = fade(g, -R * 0.13, 0, R * 0.13, 0, light(era.steel, 0.4), deep(era.steel, 0.2), deep(era.steel, 0.6)); g.beginPath(); g.roundRect(-R * 0.14, -R * 1.26, R * 0.28, R * 0.24, 4); g.fill(); g.strokeStyle = '#0d1014'; g.lineWidth = 2; g.stroke(); g.restore(); }
    for (let i = 0; i < 24; i++) { const a = i * tau / 24; if (i % 4 === 2) continue; rivet(g, Math.cos(a) * R * 1.13, Math.sin(a) * R * 1.13, R * 0.035, '#cfa04a'); }
    // hinge blocks on the left
    for (const y of [-0.42, 0.42]) { g.fillStyle = fade(g, 0, y * R - R * 0.17, 0, y * R + R * 0.17, light(era.steel, 0.5), era.steel, deep(era.steel, 0.55)); g.beginPath(); g.roundRect(-R * 1.52, y * R - R * 0.17, R * 0.42, R * 0.34, 6); g.fill(); g.strokeStyle = '#0d1014'; g.lineWidth = 2.4; g.stroke(); for (const q of [-1.44, -1.3]) for (const d of [-0.1, 0.1]) rivet(g, q * R, (y + d) * R, R * 0.028, '#cfa04a'); }
    // the hole, and the thickness of the wall inside it
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(0, 0, R * 0.985, 0, tau); g.fill(); g.globalCompositeOperation = 'source-over';
    turned(g, R * 0.99, '#59636e', '#232a32', R * 0.9); for (let i = 0; i < 12; i++) { const a = i * tau / 12 + tau / 24; disc(g, Math.cos(a) * R * 0.945, Math.sin(a) * R * 0.945, R * 0.028, '#07090c'); } ring(g, R * 0.9, 2.4, GOLD[1]);
    g.restore();
  });
  const face = f => picture(S, S, k, g => { g.translate(S / 2, S / 2); f(g); });
  // the outside: turned steel, a gold ring, the straps that carry it on the hinge
  const outer = face(g => {
    for (const y of [-0.42, 0.42]) { poly(g, [[-R * 1.2, (y - 0.1) * R], [R * 0.3, (y - 0.07) * R], [R * 0.36, y * R], [R * 0.3, (y + 0.07) * R], [-R * 1.2, (y + 0.1) * R]], '#0d1014'); }
    turned(g, R, '#cfd6dc', '#76828d'); ring(g, R * 0.992, 3, '#12161b'); turned(g, R * 0.9, GOLD[0], GOLD[1], R * 0.85); turned(g, R * 0.85, '#aeb8c1', '#5a6570');
    for (let i = 0; i < 46; i++) ring(g, R * (0.4 + 0.44 * i / 46), 1, i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.09)');
    for (let i = 0; i < 24; i++) { const a = (i + 0.5) * tau / 24; rivet(g, Math.cos(a) * R * 0.95, Math.sin(a) * R * 0.95, R * 0.025, '#cfa04a'); }
    for (const y of [-0.42, 0.42]) { poly(g, [[-R * 1.2, (y - 0.085) * R], [R * 0.24, (y - 0.055) * R], [R * 0.3, y * R], [R * 0.24, (y + 0.055) * R], [-R * 1.2, (y + 0.085) * R]], fade(g, 0, (y - 0.09) * R, 0, (y + 0.09) * R, light(era.trim, 0.4), era.trim, deep(era.trim, 0.5)), 'rgba(0,0,0,.7)', 2); for (let i = 0; i < 6; i++) rivet(g, R * (-1.02 + i * 0.24), y * R, R * 0.025, '#cfa04a'); }
    turned(g, R * 0.42, '#88939d', '#3f4851'); ring(g, R * 0.42, 3, GOLD[1]);
  });
  // the bars, drawn pointing up from the middle; they slide in as the door unlocks
  const bar = picture(R * 0.24, R * 0.86, k, g => { g.fillStyle = fade(g, 0, 0, R * 0.24, 0, '#4a535d', '#f4f7f9', '#a2adb7', '#3b444d'); g.beginPath(); g.roundRect(R * 0.03, 2, R * 0.18, R * 0.84, R * 0.04); g.fill(); g.strokeStyle = '#12161b'; g.lineWidth = 2; g.stroke(); g.fillStyle = fade(g, 0, 0, R * 0.24, 0, ...GOLD); g.fillRect(R * 0.01, R * 0.5, R * 0.22, R * 0.07); g.fillRect(R * 0.01, R * 0.2, R * 0.22, R * 0.05); });
  const handle = face(g => {
    for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * tau / 5); line(g, [[0, 0], [0, -R * 0.36]], '#2a0a10', R * 0.085); line(g, [[0, 0], [0, -R * 0.36]], era.trim, R * 0.06); line(g, [[-R * 0.012, 0], [-R * 0.012, -R * 0.36]], light(era.trim, 0.45), R * 0.014); disc(g, 0, -R * 0.39, R * 0.062, '#2a0a10'); disc(g, 0, -R * 0.39, R * 0.052, fade(g, -R * 0.05, -R * 0.44, R * 0.05, -R * 0.34, light(era.trim, 0.6), era.trim, deep(era.trim, 0.4))); g.restore(); }
    ring(g, R * 0.25, R * 0.07, '#2c1a05'); ring(g, R * 0.25, R * 0.052, GOLD[1]); ring(g, R * 0.256, R * 0.014, GOLD[0]);
    disc(g, 0, 0, R * 0.13, '#2c1a05'); disc(g, 0, 0, R * 0.115, fade(g, -R * 0.1, -R * 0.1, R * 0.1, R * 0.1, ...GOLD)); chevron(g, R * 0.075, era.trim);
  });
  // the inside, seen once it is open: the works behind glass
  const inner = face(g => {
    turned(g, R * 0.9, '#7d8893', '#39424b'); ring(g, R * 0.89, 3, '#0d1014'); turned(g, R * 0.8, '#20262e', '#12161c'); ring(g, R * 0.8, R * 0.022, GOLD[1]);
    for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * tau / 6 + tau / 12); g.fillStyle = fade(g, -R * 0.07, 0, R * 0.07, 0, '#4a535d', '#f4f7f9', '#76818c'); g.fillRect(-R * 0.055, -R * 0.86, R * 0.11, R * 0.58); g.fillStyle = fade(g, -R * 0.1, 0, R * 0.1, 0, ...GOLD); for (const y of [-0.8, -0.6]) g.fillRect(-R * 0.1, y * R, R * 0.2, R * 0.07); g.restore(); }
    const gear = (x, y, r, n, a, b) => { g.beginPath(); for (let i = 0; i < n * 4; i++) { const q = i * tau / (n * 4), d = i % 4 < 2 ? r : r * 0.84; g.lineTo(x + Math.cos(q) * d, y + Math.sin(q) * d); } g.closePath(); g.fillStyle = fade(g, x - r, y - r, x + r, y + r, light(a, 0.4), a, b); g.fill(); g.strokeStyle = 'rgba(0,0,0,.65)'; g.lineWidth = 1.6; g.stroke(); for (let i = 0; i < 5; i++) disc(g, x + Math.cos(i * tau / 5) * r * 0.5, y + Math.sin(i * tau / 5) * r * 0.5, r * 0.14, '#14181d'); disc(g, x, y, r * 0.2, light(a, 0.5)); };
    gear(0, 0, R * 0.34, 18, GOLD[1], GOLD[2]); for (let i = 0; i < 3; i++) { const a = i * tau / 3 + 0.2; gear(Math.cos(a) * R * 0.5, Math.sin(a) * R * 0.5, R * 0.17, 10, ['#b9c3cc', era.trim, '#b9c3cc'][i], '#3a424b'); }
    poly(g, [[-R * 0.62, -R * 0.5], [-R * 0.1, -R * 0.79], [R * 0.12, -R * 0.79], [-R * 0.72, -R * 0.3]], 'rgba(255,255,255,.12)');
  });
  return { wall, outer, bar, handle, inner, front: picture(S, S, k, () => {}), S, turn: -9 };
}
function paintDoor(c, art, G, u) {
  const { w, h, k, cx, cy, R, reach } = G, { S } = art, near = part(u, PHASE.in, 1), zoom = 1 + (reach * 1.12 - 1) * near * near, out = 1 - clamp((u - 0.9) / 0.1, 0, 1);
  const free = part(u, 0, PHASE.free), open = part(u, PHASE.swing, PHASE.wide), a = open * 1.98;
  c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, w, h); c.globalAlpha = out;
  c.translate(cx, cy); c.scale(zoom, zoom); c.drawImage(art.wall, -cx, -cy, w, h); art.wallKey = wallKey(); c.save(); c.translate(-cx, -cy); vaultWall(c, G); c.restore();
  // the outside of the door as it is now: bars and handle where they have got to
  if (Math.abs(free - art.turn) > 0.004 || art.festive !== doorPiece()) {
    art.turn = free; art.festive = doorPiece(); const g = art.front.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, art.front.width, art.front.height); g.drawImage(art.outer, 0, 0);
    const q = art.front.width / S; for (let i = 0; i < 6; i++) { g.setTransform(q, 0, 0, q, art.front.width / 2, art.front.height / 2); g.rotate(i * tau / 6 + tau / 12); g.drawImage(art.bar, -R * 0.12, -R * lerp(1.2, 0.965, free), R * 0.24, R * 0.86); }
    g.setTransform(q, 0, 0, q, art.front.width / 2, art.front.height / 2); g.beginPath(); g.arc(0, 0, R * 0.42, 0, tau); g.fillStyle = fade(g, -R * 0.3, -R * 0.3, R * 0.3, R * 0.3, '#9aa5af', '#4c5660', '#2c343c'); g.fill(); ring(g, R * 0.42, R * 0.03, GOLD[1]); g.save(); g.rotate(free * 5.6); g.drawImage(art.handle, -S / 2, -S / 2, S, S); g.restore(); dressDoor(g, R, G.stage);
  }
  // a point of the door (x from its middle, y down, d behind its face) after it has turned by a about the hinge. The pins
  // stand a little in front of the face, so the door clears them all the way round.
  const D = 9 * R, off = 0.1 * R, hx = -R * 1.2, cos = Math.cos(a), sin = Math.sin(a);
  const at = (x, y, d) => { const X = hx + (x - hx) * cos + (d + off) * sin, Z = -(x - hx) * sin + (d + off) * cos - off, s = D / (D + Z); return [X * s, y * s, s, Z]; };
  const plug = [[0, 1], [0.13, 1], [0.13, 0.93], [0.34, 0.9]].map(([d, r]) => [d * R, r * R]), outside = sin * (hx + off * sin) + cos * (D + off * cos - off) > 0;
  const deepIn = 0.13 * R; // the wall's own plane: whatever is still behind it shows only through the hole
  const strips = (pic, d, from, to) => { // a face laid on in upright strips, each at its own distance
    const n = Math.max(3, Math.ceil((to - from) / R * 14), Math.ceil(Math.abs(at(to, 0, d)[0] - at(from, 0, d)[0]) / 1.4)), q = pic.width / S;
    for (let i = 0; i < n; i++) { const x0 = lerp(from, to, i / n), x1 = lerp(from, to, (i + 1) / n), A = at(x0, 0, d), B = at(x1, 0, d), s = (A[2] + B[2]) / 2, l = Math.min(A[0], B[0]), wide = Math.abs(B[0] - A[0]) + 0.6; c.drawImage(pic, (x0 + S / 2) * q, 0, (x1 - x0) * q, pic.height, l, -S / 2 * s, wide, S * s); }
  };
  // light falls out of the room as the door leaves the hole
  if (open > 0 && open < 1) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 0, 0, R * 1.3, G.era.lamp, 0.42 * Math.sin(open * Math.PI)); c.restore(); }
  // from the back to the front: the straps where they reach the hinge, the pins they turn on, then the door itself
  if (outside) strips(art.front, 0, -R * 1.2, -R * 0.99);
  const steel = G.era.steel;
  for (const y of [-0.42, 0.42]) { c.fillStyle = fade(c, hx - R * 0.07, 0, hx + R * 0.07, 0, light(steel, 0.7), steel, deep(steel, 0.6)); c.beginPath(); c.roundRect(hx - R * 0.07, y * R - R * 0.2, R * 0.14, R * 0.4, R * 0.04); c.fill(); c.strokeStyle = '#0d1014'; c.lineWidth = 1.6; c.stroke(); for (const d of [-0.2, 0.15]) { c.fillStyle = fade(c, hx - R * 0.08, 0, hx + R * 0.08, 0, ...GOLD); c.fillRect(hx - R * 0.085, (y + d) * R, R * 0.17, R * 0.05); } }
  if (!open) strips(art.front, 0, -R, R * 1.02);
  else {
    const l = at(-R, 0, 0)[0], r = at(R, 0, 0)[0]; c.save(); c.globalAlpha = out * 0.4 * Math.min(1, open * 6); c.fillStyle = '#000'; c.beginPath(); c.ellipse((l + r) / 2, R * 1.12, Math.abs(r - l) / 2 + R * 0.12, R * 0.07, 0, 0, tau); c.fill(); c.restore();
    // one patch of the round edge; false if it faces away
    const patch = (P, col, edge, w = 0.7) => { const v = P.map(p => at(...p)); if (v.reduce((sum, p, m) => { const n = v[(m + 1) % v.length]; return sum + p[0] * n[1] - n[0] * p[1]; }, 0) >= 0) return; poly(c, v.map(p => [p[0], p[1]]), col, edge ?? col, w); };
    const on = (t, d, r) => [Math.cos(t) * r, Math.sin(t) * r, d], behind = (t, d, r) => at(...on(t, d, r))[3] > deepIn;
    const rim = (i, hidden) => { // the round edge between two steps of the plug: first what is still in the hole, then the rest
      const n = 96, m = i === 2 ? 4 : i === 0 ? 2 : 1, [da, ra] = plug[i], [db, rb] = plug[i + 1];
      for (let q = 0; q < m; q++) for (let j = 0; j < n; j++) {
        const t0 = j * tau / n, t1 = (j + 1) * tau / n, t = (t0 + t1) / 2, d0 = lerp(da, db, q / m), d1 = lerp(da, db, (q + 1) / m), r0 = lerp(ra, rb, q / m), r1 = lerp(ra, rb, (q + 1) / m);
        if (behind(t, (d0 + d1) / 2, (r0 + r1) / 2) !== hidden) continue;
        const up = 0.5 - 0.5 * Math.sin(t), shine = Math.pow(Math.max(0, Math.cos(t * 2 + 1.1)), 6);
        patch([on(t0, d0, r0), on(t1, d0, r0), on(t1, d1, r1), on(t0, d1, r1)], window.SentaiKeyTurnKit.mix('#39424b', '#e9eef2', clamp(0.1 + up * 0.6 + shine * 0.3 - (i === 1 ? 0.12 : 0), 0, 1)));
      }
      if (i === 0) for (let j = 0; j < 32; j++) { const t = j * tau / 32, d = plug[1][0]; if (behind(t, d / 2, R) === hidden) patch([on(t - 0.018, d * 0.22, R), on(t + 0.018, d * 0.22, R), on(t + 0.018, d * 0.78, R), on(t - 0.018, d * 0.78, R)], '#232930'); }
      if (i === 2) for (let j = 0; j < 12; j++) { // the ends of the inner bolts, flush in the plug
        const t = j * tau / 12 + tau / 24, d = R * 0.235, r = R * 0.917; if (behind(t, d, r) !== hidden) continue;
        // no more than a sliver of it turned this way: leave it to fade in
        const e0 = at(...on(t, d - R * 0.05, r)), e1 = at(...on(t, d + R * 0.05, r)), seen = clamp(Math.hypot(e1[0] - e0[0], e1[1] - e0[1]) / (R * 0.1) * 2.6 - 0.9, 0, 1); if (seen <= 0) continue;
        c.globalAlpha = out * seen;
        for (const [k, col, edge] of [[0.062, '#14181d'], [0.048, '#dfe6ec', '#5c6670'], [0.022, '#8e99a4']]) patch(Array.from({ length: 14 }, (_, q) => { const b = q * tau / 14; return on(t + Math.cos(b) * k * R / r, d + Math.sin(b) * k * R, r); }), col, edge);
        c.globalAlpha = out;
      }
    };
    c.save(); c.beginPath(); c.arc(0, 0, R * 0.985, 0, tau); c.clip(); for (const i of outside ? [2, 1, 0] : [0, 1, 2]) rim(i, true); c.restore();
    for (const i of outside ? [2, 1, 0] : [0, 1, 2]) rim(i, false);
    if (outside) strips(art.front, 0, -R, R * 1.02); else strips(art.inner, R * 0.34, -R * 0.905, R * 0.905);
  }
  c.globalAlpha = 1;
}
