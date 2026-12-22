// The base behind the page: every floor of the HQ is a room drawn on its own canvas, right behind that floor's part of
// the page (docs/DESIGN.md, "The living base").
//
// One world pixel is one CSS pixel at z = 0, the plane the page itself sits on; z runs away from the viewer and the
// camera hangs D pixels in front of the page, level with the middle of the window. It only ever slides up, down and
// sideways, never in or out, so anything flat that faces the viewer keeps one size: it is painted once into a bitmap
// (layer) and slid into place, which is exact perspective, not a trick. Floors and side walls are laid in strips.
// Wide screens also get real meshes (keys/key-models.js), a drifting camera and the whole crew; phones get the same
// rooms from the layers alone, and their camera moves only when the page is scrolled.
//
// The canvases scroll with the page instead of being fixed to the window, so nothing drawn at z = 0 can ever lag behind
// the panels standing in front of it.
import { byId } from '../dom.js';

const kit = window.SentaiKeyTurnKit;
export const K = kit.canvas;
export const { clamp, lerp } = kit;
export const { tau, noise, frac, rgba, light, deep, fade, line, poly, disc, glow, ease, rise } = K;

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const wide = matchMedia('(min-width: 741px)');
export const isWide = () => wide.matches;
export const isReduced = () => reduced.matches;
// Loops run unless Pause motion or reduced motion is on; while a season-complete moment plays the rooms hold still.
export const moving = () => !reduced.matches && root.dataset.motion !== 'paused';

const floors = [];
const common = new Map(); // pictures several floors share: the city and the towers outside
const listeners = new Set();
let held = 0, raf = 0, last = 0, seenAt = 0, lag = 16, clock = 0, drift = { x: 0, y: 0 }, aim = { x: 0, y: 0 }, awake = false;

export const hold = () => { held++; };
export const release = () => { held = Math.max(0, held - 1); wake(); };
export const onFrame = f => { listeners.add(f); return () => listeners.delete(f); };
export const floorOf = name => floors.find(f => f.name === name);
export const allFloors = () => floors;

function bitmap(w, h) {
  const pic = document.createElement('canvas');
  pic.width = Math.max(1, Math.ceil(w)); pic.height = Math.max(1, Math.ceil(h));
  const c = pic.getContext('2d');
  c.lineCap = c.lineJoin = 'round';
  return [pic, c];
}

// name: the floor's key; section: its element; room: { slab, build(e), draw(c, e) }.
export function addFloor(name, section, room, state) {
  const canvas = document.createElement('canvas');
  canvas.className = 'room';
  canvas.setAttribute('aria-hidden', 'true');
  section.prepend(canvas);
  const c = canvas.getContext('2d');
  const f = { name, section, canvas, c, room, state, cache: new Map(), W: 0, H: 0, box: null, dirty: true, built: false };
  f.e = makeEnv(f);
  floors.push(f);
  return f;
}

export function makeEnv(f) {
  const e = {
    f, state: f.state, W: 0, H: 0, cx: 0, open: 0, fy: 0, top: 0, D: 900, dpr: 1, full: true, t: 0, dt: 0, still: false, cam: { x: 0, y: 0 }, view: [0, 0],
    // size of a pixel at depth z, and where a world point (x from the middle, y up from the floor) lands on the stage
    s: z => e.D / (e.D + z),
    X: (x, z) => e.cam.x + (x - e.cam.x) * e.D / (e.D + z),
    Y: (y, z) => -(e.cam.y + (y - e.cam.y) * e.D / (e.D + z)),
    at: (x, y, z) => [e.X(x, z), e.Y(y, z)],
    // the other way: the depth of the floor (or any level y) at stage height sy
    depthAt: (sy, y) => e.D * (y - e.cam.y) / (-sy - e.cam.y) - e.D,
    keep(name, make) { if (!f.cache.has(name)) f.cache.set(name, make()); return f.cache.get(name); },
    // A flat picture facing the viewer at depth z, covering x0..x1 and y0..y1 (y up). paint(c) draws it once, in world
    // pixels with the floor at 0 and up negative; key tells apart versions that depend on state.
    layer(c, name, z, [x0, y0, x1, y1], paint, { alpha = 1, mode, crisp = 1, shared = false, dx = 0, dy = 0 } = {}) {
      const s = e.s(z), k = Math.min(e.dpr * s * crisp, 2400 / Math.max(x1 - x0, y1 - y0));
      const store = shared ? common : f.cache, make = () => {
        const [p, g] = bitmap((x1 - x0) * k, (y1 - y0) * k);
        g.scale(k, k); g.translate(-x0, y1);
        paint(g);
        return p;
      };
      if (alpha <= 0) return;
      const ax = e.X(x0 + dx, z), ay = e.Y(y1 + dy, z), w = (x1 - x0) * s, h = (y1 - y0) * s;
      if (ay > e.view[1] || ay + h < e.view[0] || ax > e.W / 2 || ax + w < -e.W / 2) return;
      if (!store.has(name)) store.set(name, make());
      const pic = store.get(name), ga = c.globalAlpha, gm = c.globalCompositeOperation;
      c.globalAlpha = ga * alpha; if (mode) c.globalCompositeOperation = mode;
      c.drawImage(pic, ax, ay, w, h);
      c.globalAlpha = ga; c.globalCompositeOperation = gm;
    },
    // A level surface (a floor, or a ceiling seen from below) from z0 to z1, half pixels either side of the middle.
    // paint(c, w, h) draws its picture with the far edge at the top; tw, th are the picture's size.
    level(c, name, { y = 0, z0 = 0, z1 = 700, half, tw = 1024, th = 512 }, paint) {
      const pic = e.keep(name, () => { const [p, g] = bitmap(tw, th); paint(g, tw, th); return p; });
      const a = e.Y(y, z0), b = e.Y(y, z1), lo = Math.max(Math.min(a, b), e.view[0]), hi = Math.min(Math.max(a, b), e.view[1]);
      if (hi - lo < 0.5) return;
      const step = e.full ? 1.5 : 2;
      for (let sy = lo; sy < hi; sy += step) {
        const z = clamp(e.depthAt(Math.min(sy + step / 2, hi - 0.01), y), z0, z1), s = e.s(z), v = 1 - (z - z0) / (z1 - z0);
        const zz = clamp(e.depthAt(sy + step * 1.5, y), z0, z1), dv = Math.max(1, Math.abs(z - zz) / (z1 - z0) * th);
        c.drawImage(pic, 0, clamp(v * th - dv / 2, 0, th - dv), tw, Math.min(dv, th), e.X(-half, z), sy, 2 * half * s, step + 0.6);
      }
    },
    // A side wall at x from z0 to z1 and y0 to y1. paint(c, w, h): its picture, the near edge on the left.
    side(c, name, { x, z0 = 0, z1 = 700, y0 = 0, y1, tw = 512, th = 512 }, paint) {
      const pic = e.keep(name, () => { const [p, g] = bitmap(tw, th); paint(g, tw, th); return p; });
      const a = e.X(x, z0), b = e.X(x, z1), lo = Math.max(Math.min(a, b), -e.W / 2), hi = Math.min(Math.max(a, b), e.W / 2), step = e.full ? 1.5 : 2;
      for (let sx = lo; sx < hi; sx += step) {
        const zOf = q => clamp(e.D * (x - e.cam.x) / (q - e.cam.x) - e.D, z0, z1), z = zOf(sx + step / 2), u = (z - z0) / (z1 - z0), s = e.s(z);
        const du = Math.max(1, Math.abs(zOf(sx + step * 1.5) - z) / (z1 - z0) * tw);
        c.drawImage(pic, clamp(u * tw - du / 2, 0, tw - du), 0, Math.min(du, tw), th, sx, e.Y(y1, z), step + 0.6, (y1 - y0) * s);
      }
    },
    // A cut-out standing at (x, y, z), h tall in world pixels, its feet on y.
    cut(c, pic, x, y, z, h, { flip = false, alpha = 1, w, foot = 0, part } = {}) {
      if (!pic || !pic.width || alpha <= 0) return;
      const s = e.s(z), hh = h * s, ww = (w ? w : h * pic.width / pic.height) * s, sx = e.X(x, z), sy = e.Y(y, z);
      if (sx + ww < -e.W / 2 || sx - ww > e.W / 2 || sy < e.view[0] || sy - hh > e.view[1]) return;
      const ga = c.globalAlpha; c.globalAlpha = ga * alpha;
      const [px, py, pw, ph] = part || [0, 0, pic.width, pic.height];
      if (flip) { c.save(); c.translate(sx, 0); c.scale(-1, 1); c.drawImage(pic, px, py, pw, ph, -ww / 2, sy - hh * (1 - foot), ww, hh); c.restore(); }
      else c.drawImage(pic, px, py, pw, ph, sx - ww / 2, sy - hh * (1 - foot), ww, hh);
      c.globalAlpha = ga;
    },
    // The kit's camera, for its meshes and figures.
    P: null,
  };
  e.P = {
    pos: [0, 0, 0], f: 900, near: 60,
    view: p => [p[0] - e.cam.x, p[1] - e.cam.y, p[2] + e.D],
    screen: v => [e.cam.x + e.D * v[0] / v[2], -(e.cam.y + e.D * v[1] / v[2])],
    proj(p) { const v = e.P.view(p); return v[2] > e.P.near ? [...e.P.screen(v), v[2]] : null; },
  };
  return e;
}

// Sizes, measured from the page; call again whenever the layout or the state behind a room changes.
export function measure(again = true) {
  const full = isWide(), vw = root.clientWidth;
  root.style.setProperty('--vw', vw + 'px');
  for (const f of floors) {
    const box = f.section.getBoundingClientRect(), e = f.e, W = Math.round(box.width), H = Math.round(box.height), slab = f.room.slab(full);
    const dpr = Math.min(window.devicePixelRatio || 1, full ? 1.5 : 1.75);
    f.top = box.top + scrollY;
    if (W === f.W && H === f.H && full === e.full && dpr === e.dpr && !again) continue;
    if (W !== f.W || H !== f.H || full !== e.full || dpr !== e.dpr) { f.cache.clear(); common.clear(); }
    f.W = e.W = W; f.H = e.H = H; e.full = full; e.dpr = dpr;
    e.D = full ? 1000 : 760; e.P.f = e.D; e.cx = W / 2;
    // the cut-away opening: the page's column plus a margin of room on wide screens
    e.open = full ? Math.min(W / 2, Math.min(1080, W) / 2 + clamp((W - 1080) / 2 * 0.36, 0, 120)) : W / 2;
    // a room may raise its floor above the slab (a loading dock); rise says by how much
    e.slab = slab; e.rise = 0; e.fy = H - slab; e.rise = f.room.rise ? Math.round(f.room.rise(e)) : 0;
    e.fy = H - slab - e.rise; e.top = e.fy;
    f.canvas.width = Math.round(W * dpr); f.canvas.height = Math.round(H * dpr);
    f.dirty = true;
  }
  wake();
}
// Throw away a room's pictures (or those whose name starts with prefix) after its state changed.
export function refresh(name, prefix = '') {
  const f = floorOf(name);
  if (!f) return;
  if (!prefix) { f.cache.clear(); common.clear(); } else for (const k of [...f.cache.keys()]) if (k.startsWith(prefix)) f.cache.delete(k);
  f.dirty = true; wake();
}

let told = false;
function render(f, t, dt) {
  const e = f.e, c = f.c, y0 = f.top - scrollY, vh = innerHeight;
  if (y0 > vh + 40 || y0 + f.H < -40) return;
  // the window's middle in this room's world: level with it the room is seen straight on
  const mid = vh / 2 - y0;
  e.cam.x = reduced.matches ? 0 : drift.x;
  e.cam.y = (reduced.matches ? f.H / 2 - e.fy : mid - e.fy) * -1 + (reduced.matches ? 0 : drift.y);
  e.P.pos = [e.cam.x, e.cam.y, -e.D];
  e.t = t; e.dt = dt; e.still = !moving() || held > 0;
  e.view = [Math.max(0, -y0) - e.fy - 4, Math.min(f.H, vh - y0) - e.fy + 4];
  // 0 as the room comes in at the bottom of the window, 1 as it leaves at the top
  e.seen = clamp((vh - y0) / (vh + f.H), 0, 1);
  // how far it has come in: 1 once its top is 40 % of the way up the window
  e.entered = reduced.matches ? 1 : clamp((vh - y0) / (vh * 0.62), 0, 1);
  const k = e.dpr;
  c.setTransform(k, 0, 0, k, e.cx * k, e.fy * k);
  c.save();
  c.beginPath(); c.rect(-e.W / 2, e.view[0], e.W, e.view[1] - e.view[0]); c.clip();
  c.clearRect(-e.W / 2, e.view[0], e.W, e.view[1] - e.view[0]);
  try { f.room.draw(c, e); } catch (err) { if (!told) { told = true; console.error(err); } } // a broken room never takes the log down
  c.restore();
}

// Wide screens redraw about 30 times a second; phones when scrolled, plus a slower tick for the crew.
function frame(now) {
  raf = 0;
  if (document.hidden) { awake = false; return; }
  const full = isWide(), live = moving() && !held, gap = now - last, due = live ? Math.max(full ? 30 : 62, lag > 34 ? lag * 3 : 0) : 1e9;
  // a slow device gets fewer pictures of the room, so the page itself stays quick to the touch
  if (seenAt) lag += (Math.min(200, now - seenAt) - lag) * 0.06;
  seenAt = now;
  const slid = scrollY !== frame.y;
  if (slid || floors.some(f => f.dirty) || gap >= due) {
    const dt = clamp(gap / 1000, 0, 0.1);
    if (live) clock += dt;
    last = now; frame.y = scrollY;
    if (full && live) {
      const wantX = aim.x * 34 + 16 * Math.sin(clock * 0.21), wantY = aim.y * 12 + 7 * Math.sin(clock * 0.16 + 1);
      drift.x += (wantX - drift.x) * Math.min(1, dt * 2.2); drift.y += (wantY - drift.y) * Math.min(1, dt * 2.2);
    } else if (!full) drift.x = drift.y = 0;
    for (const f of floors) { f.dirty = false; render(f, clock, dt); }
    for (const l of listeners) l(clock, dt);
  }
  if (live || slid) raf = requestAnimationFrame(frame); else { awake = false; seenAt = 0; }
}
export function wake() {
  if (awake && raf) return;
  awake = true; raf = requestAnimationFrame(frame);
}
export const now = () => clock;

let started = false;
export function start() {
  if (started) return;
  started = true;
  addEventListener('scroll', wake, { passive: true });
  addEventListener('visibilitychange', wake);
  if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', ev => { aim.x = ev.clientX / innerWidth * 2 - 1; aim.y = 1 - ev.clientY / innerHeight * 2; }, { passive: true });
  reduced.addEventListener('change', () => { for (const f of floors) f.dirty = true; wake(); });
  new MutationObserver(() => { for (const f of floors) f.dirty = true; wake(); }).observe(root, { attributes: true, attributeFilter: ['data-motion'] });
  let queued = 0;
  const later = () => { cancelAnimationFrame(queued); queued = requestAnimationFrame(() => measure(false)); };
  const sizes = new ResizeObserver(later);
  for (const f of floors) sizes.observe(f.section);
  sizes.observe(document.body);
  measure();
}
export { byId };
