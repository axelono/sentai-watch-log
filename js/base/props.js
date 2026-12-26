// What fills the rooms: the crew, their machines, and the painted surfaces. Models come from the kit's canvas.model
// (keys/key-models.js), which main.js loads before any of this runs.
import { clamp, lerp, tau, noise, rgba, light, deep, fade, line, poly, disc, glow, frac } from './engine.js';

const B = Math.PI / 2;
let M;
export const useModels = m => { M = m; };
export const models = () => M;

// ---------- crew ----------
// Everyone was modelled once per pose with the kit (assets/references/crew-bake.html) and stands in the room as a
// cut-out: at 50 to 70 pixels tall and always the same distance away, a cut-out and the model itself can't be told
// apart, and a whole shift costs almost nothing to draw. Three sheets, assets/base/crew-<name>.webp (sheet in looks.js),
// and one of the experts, the heroes and the mascot, assets/base/team.webp.
const CELL = { w: 150, h: 184, x: 95, lo: -12, hi: 222 }; // a cell's size, and its frame in figure units (a person is about 185 tall)
export const FRAME = { ratio: CELL.w / CELL.h, tall: (CELL.hi - CELL.lo) / 185, foot: -CELL.lo / (CELL.hi - CELL.lo) };
export const STEPS = 8, COLS = 12;
const WALK = Array.from({ length: STEPS }, (_, i) => 'walk' + i);
// Who and what is on a sheet, in order. b is a view from behind; walk, sit and the welder are side on, facing left.
export const SHEET = [
  ...[0, 1, 2].flatMap(i => [...WALK, 'stand', 'board', 'look', 'type0', 'type1', 'wave0', 'wave1', 'reach', 'cheer', 'sit', 'standb', 'type0b', 'type1b'].map(q => 'w' + i + q)),
  'xweld', 'xstand', ...[...WALK, 'stand', 'board', 'salute', 'cheer', 'standb', 'type0b', 'type1b'].map(q => 'o' + q),
];
// The people who join along the way: e engineer, s scientist, d driver, c commander, x welder, r0 to r4 the five heroes; and
// m1 to m3 the mascot as it is rebuilt. part1 to part4 is the mascot on the engineer's bench.
export const TEAM = [
  ...['stand', 'type0', 'type1', 'work0', 'work1', 'wave0', 'wave1', 'cheer', 'salute'].map(q => 'e' + q),
  ...['stand', 'board', 'look', 'type0', 'type1', 'direct', 'cheer', 'salute'].map(q => 's' + q),
  ...['stand', 'arms', 'wave0', 'wave1', 'cheer', 'salute'].map(q => 'd' + q), ...['stand', 'proud', 'direct', 'cheer', 'salute'].map(q => 'c' + q), ...['stand', 'arms', 'cheer', 'salute'].map(q => 'x' + q),
  ...[0, 1, 2, 3, 4].flatMap(i => ['stand', 'arms', 'cheer', 'salute'].map(q => 'r' + i + q)),
  ...[1, 2, 3].flatMap(v => ['stand', 'look', 'wave0', 'wave1', 'cheer', 'salute', 'walk0', 'walk1', 'walk2', 'walk3'].map(q => 'm' + v + q)), ...[1, 2, 3, 4].map(k => 'm1part' + k),
];
const at = new Map(SHEET.map((k, i) => [k, i])), seat = new Map(TEAM.map((k, i) => [k, i]));
const sheets = new Map();
let arrived = null;
export const onCrew = f => { arrived = f; };
export function sheet(name) {
  if (!sheets.has(name)) {
    const entry = { ok: false, pic: new Image() }; entry.ready = new Promise(done => { entry.done = done; });
    entry.pic.decoding = 'async';
    entry.pic.onload = () => { entry.ok = true; entry.done(); arrived?.(); };
    entry.pic.src = new URL('../../assets/base/' + name + '.webp', import.meta.url).href;
    sheets.set(name, entry);
  }
  return sheets.get(name);
}
// Resolves once every sheet asked for so far is here.
export const sheetsReady = () => Promise.all([...sheets.values()].map(s => s.ready));
// Resolves once a stage's crew and the team are here, for a scene that can't wait for them later.
export const crewReady = era => Promise.all([sheet('crew-' + era.sheet).ready, sheet('team').ready]);
// kind: 'crew', or the first letters of a team id; pose without it. They say where the head is, for a hat.
const cell = (s, k, kind, pose) => ({ pic: s.pic, x: k % COLS * CELL.w, y: Math.floor(k / COLS) * CELL.h, kind, pose, n: k });
// The top of someone's head in their cell: [x, y] in its pixels.
const TOPS = { crew: 30, officer: 25, e: 38, s: 31, d: 31, c: 24, x: 28, r0: 29, r1: 31, r2: 36, r3: 27, r4: 38, m: 53 };
export const headOf = who => who.bare || who.pose === 'weld' || who.pose?.startsWith('part') ? null : [who.pose?.startsWith('walk') ? 82 : 74.5, (who.pose === 'sit' ? 53 : who.top ?? TOPS[who.kind] ?? 30) - (who.pose?.startsWith('walk') ? 2 : 0)];
// What the whole crew is up to on a holiday (js/base/party.js): hats(c, who, x, y, k) draws one on a head at (x, y), k
// screen pixels to a cell's pixel; asleep: everybody lies down where they were.
export const mood = { hats: null, asleep: null, up: 1, dark: 0 };
// By night only some of them are up: the same ones all night, and never somebody the scene needs (post, or a full-window
// scene, which has a stage of its own).
const inBed = (e, seed, post) => mood.up < 1 && !post && e.f?.room && noise(seed) > mood.up;
export function team(id) { const s = sheet('team'); return s.ok ? cell(s, seat.get(id) ?? 0, id[0] === 'r' ? id.slice(0, 2) : id[0], id.slice(/^[rm]/.test(id) ? 2 : 1)) : null; }
// Crew member i in the stage's overalls, in a pose: { pic, x, y } to hand to stand(), or null until the sheet is in.
export function crew(era, i, pose, kind = 'worker') {
  const s = sheet('crew-' + era.sheet);
  if (!s.ok) return null;
  const k = at.get(kind === 'officer' ? 'o' + pose : kind === 'welder' ? 'x' + pose : 'w' + i % 3 + pose) ?? at.get('w0stand');
  return cell(s, k, kind === 'officer' ? 'officer' : kind === 'welder' ? 'x' : 'crew', pose);
}
export const putCrew = (c, who, x, y, w, h) => c.drawImage(who.pic, who.x, who.y, CELL.w, CELL.h, x, y, w, h);
// Stand someone in a room: tall is their height in world pixels.
export function stand(c, e, who, x, y, z, tall, { flip = false, shade = 0.42, alpha = 1, post = /^[mr]/.test(who?.kind ?? '') } = {}) {
  if (!who || inBed(e, x * 0.37 + z * 1.9 + tall, post)) return;
  if (mood.asleep && who.kind !== 'm') { mood.asleep(c, e, who, x, y, z, tall); return; }
  if (shade) blot(c, e, x, y, z, tall * 0.26, shade * alpha);
  e.cut(c, who.pic, x, y, z, tall * FRAME.tall, { flip, foot: FRAME.foot, alpha, w: tall * FRAME.tall * FRAME.ratio, part: [who.x, who.y, CELL.w, CELL.h] });
  if (!mood.hats) return;
  const top = headOf(who), k = tall * FRAME.tall / CELL.h * e.s(z); if (!top) return;
  mood.hats(c, who, e.X(x, z) + (top[0] - CELL.w / 2) * k * (flip ? -1 : 1), e.Y(y, z) - (CELL.h * (1 - FRAME.foot) - top[1]) * k, k * (flip ? -1 : 1));
}
export const CELLS = CELL;
export function blot(c, e, x, y, z, r, a = 0.4, flat = 0.24) {
  const s = e.s(z), X = e.X(x, z), Y = e.Y(y, z), tilt = clamp(Math.abs(e.cam.y - y) / e.D, 0.04, 0.5);
  c.save(); c.translate(X, Y); c.scale(1, Math.max(0.06, Math.min(flat, tilt))); glow(c, 0, 0, r * s * 1.7, '#000000', a); glow(c, 0, 0, r * s, '#000000', a); c.restore();
}
// Someone pacing between x0 and x1 at depth z, with a pause at each end. Returns where they are now.
export function pace(t, { x0, x1, v = 34, wait = 2.5, off = 0 }) {
  const run = Math.abs(x1 - x0) / v, loop = 2 * (run + wait), q = frac((t + off) / loop) * loop;
  if (q < run) return { x: lerp(x0, x1, q / run), dir: Math.sign(x1 - x0), walking: true, step: q * v / 46 };
  if (q < run + wait) return { x: x1, dir: Math.sign(x1 - x0), walking: false, step: 0, rest: (q - run) / wait };
  if (q < 2 * run + wait) return { x: lerp(x1, x0, (q - run - wait) / run), dir: Math.sign(x0 - x1), walking: true, step: (q - run - wait) * v / 46 };
  return { x: x0, dir: Math.sign(x0 - x1), walking: false, step: 0, rest: (q - 2 * run - wait) / wait };
}
export function walker(c, e, era, i, opts, { y = 0, z = 100, tall = 58, kind = 'worker', rest = 'board', post = false } = {}) {
  if (inBed(e, i * 5.3 + z * 0.71 + opts.x0 * 0.013, post)) return { x: opts.x0, walking: false, dir: 1, off: true };
  const w = mood.asleep ? { x: opts.x0, dir: 1, walking: false } : pace(e.t, opts);
  // side on, the cut-out faces left, so walking right is its mirror
  const who = w.walking ? crew(era, i, 'walk' + Math.floor(frac(w.step) * STEPS), kind) : crew(era, i, rest, kind);
  stand(c, e, who, w.x, y, z, tall, { flip: w.dir > 0, post: true });
  return w;
}

// ---------- machines ----------
const made = new Map();
export const once = (key, make) => { if (!made.has(key)) made.set(key, make()); return made.get(key); };
export const wheel = (r, w, m, hub) => M.move(M.join(M.lathe([[0, 0], [r * 0.8, 0], [r, w * 0.2], [r, w * 0.8], [r * 0.8, w], [0, w]], 16, m), M.over(M.move(M.lathe([[0, 0], [r * 0.5, 0], [r * 0.42, 1.4], [0, 1.6]], 12, hub), { at: [0, w, 0] }), 2)), { turn: [-B, 0, 0], at: [0, 0, w / 2] });

// A forklift facing +x, about 78 tall. Its forks and load are drawn separately, because they move.
export function forklift(era) {
  return once('fork' + era.name, () => {
    const { block, join, move, mats, details, tube } = M, y = mats.paint('#f0a81f'), dk = mats.plastic('#23262b'), st = mats.metal('#8d98a4'), red = mats.paint('#b8322b');
    const pane = details.all(details.panel({ inset: 0.1 }), details.rivets([[0.16, 0.2], [0.84, 0.2], [0.84, 0.8], [0.16, 0.8]]));
    const body = join(move(block(52, 24, 34, y, { bevel: 4, sides: { front: { m: y, d: pane }, back: { m: y, d: pane } } }), { at: [2, 8, 0] }), move(block(20, 32, 36, y, { bevel: 6, sides: { left: { m: y, d: details.vent(0.2, 0.3, 0.8, 0.75, 5) }, front: { m: y, d: details.panel({ inset: 0.14 }) } } }), { at: [-26, 8, 0] }),
      move(block(16, 5, 22, dk, { bevel: 2 }), { at: [-8, 33, 0] }), move(block(5, 20, 22, dk, { bevel: 2 }), { at: [-17, 36, 0], turn: [0, 0, 0.12] }), move(block(12, 14, 26, dk, { bevel: 2 }), { at: [22, 32, 0] }));
    const cage = join(...[[-26, -15], [-26, 15], [21, -15], [21, 15]].map(([x, z]) => tube([[x, 34, z], [x + (x > 0 ? -4 : 2), 78, z]], 1.6, 6, dk)), move(block(50, 3, 36, dk, { bevel: 1 }), { at: [-3, 77, 0] }), move(block(6, 5, 6, mats.glow('#ff9d2e'), { bevel: 2 }), { at: [-18, 80, 0] }));
    const mast = join(...[-10, 10].map(z => move(block(5, 86, 4, st, { bevel: 0.8 }), { at: [34, 4, z] })), ...[20, 52, 88].map(yy => move(block(4, 3, 24, st, { bevel: 0.6 }), { at: [34, yy, 0] })));
    const wheels = join(...[[-22, 9], [20, 11]].flatMap(([x, r]) => [-17, 17].map(z => move(wheel(r, 8, dk, st), { at: [x, r, z] }))));
    const forks = join(move(block(4, 22, 26, st, { bevel: 0.8 }), { at: [39, 0, 0] }), ...[-8, 8].map(z => move(block(36, 2.6, 5, st, { bevel: 0.6 }), { at: [58, 0, z] })), move(block(3, 3, 3, red), { at: [76, 0, -8] }));
    return { body: join(body, wheels, cage, mast), forks };
  });
}
export function crate(era, w = 34, h = 28, d = 30, k = 0) {
  return once('crate' + [era.name, w, h, d, k], () => {
    const { block, join, move, mats, details, texture, grain } = M, col = [era.steel, '#7a5a34', era.trim][k % 3], hull = k % 3 === 1 ? texture(128, 128, grain.wood(undefined, k, 4)) : texture(192, 192, grain.hull(col, k, 1, 2)), wh = mats.paint('#ffffff', { spec: 0.15 }), st = mats.metal('#8a929c');
    const side = { m: wh, tex: hull };
    return join(block(w, h, d, mats.paint(col), { bevel: 1.6, sides: { front: side, back: side, left: side, right: side, top: side } }), ...[-1, 1].flatMap(x => [-1, 1].map(z => move(block(4, h + 1.5, 4, st, { bevel: 0.8 }), { at: [x * (w / 2 - 1), -0.5, z * (d / 2 - 1)] }))));
  });
}
export function pallet() {
  return once('pallet', () => { const w = M.mats.matte('#8a6236'); return M.join(...[-14, 0, 14].map(z => M.move(M.block(40, 4, 5, w, { bevel: 0.5 }), { at: [0, 0, z] })), ...[-16, -8, 0, 8, 16].map(x => M.move(M.block(6, 2, 34, w, { bevel: 0.4 }), { at: [x, 4, 0] }))); });
}
export function drum(col = '#2f6fb0') {
  return once('drum' + col, () => { const p = M.mats.paint(col), s = M.mats.metal('#9aa4ae'); return M.join(M.lathe([[0, 0], [10, 0], [10.6, 1], [10.6, 30], [10, 31], [0, 31]], 16, p), ...[10, 20].map(y => M.over(M.move(M.lathe([[10.4, -0.8], [11.4, 0], [10.4, 0.8]], 16, s), { at: [0, y, 0] }), 2))); });
}
// A supply truck facing +x: cab, box with the HQ's stripe, six wheels. About 150 long, 74 tall.
export function truck(era) {
  return once('truck' + era.name, () => {
    const { block, join, move, mats, details, texture, warp } = M, wh = mats.paint('#eef0ea'), red = mats.paint(era.trim), dk = mats.plastic('#1f2226'), st = mats.metal('#98a2ac'), gl = mats.glass('#0f1c28', { alpha: 1 });
    const flank = texture(512, 256, (c, w, h) => {
      c.fillStyle = fade(c, 0, 0, 0, h, '#f6f4ec', '#d9d6c8'); c.fillRect(0, 0, w, h);
      poly(c, [[0, h * 0.62], [w, h * 0.4], [w, h * 0.64], [0, h * 0.86]], era.trim); poly(c, [[0, h * 0.89], [w, h * 0.67], [w, h * 0.72], [0, h * 0.94]], '#ffcb42');
      c.fillStyle = '#23262c'; c.font = 'italic 800 92px "Saira Condensed", sans-serif'; c.fillText('SENTAI HQ', 40, 104);
      for (let i = 0; i <= 8; i++) line(c, [[i * w / 8, 0], [i * w / 8, h]], 'rgba(0,0,0,.13)', 2);
    }), s = { m: mats.paint('#ffffff', { spec: 0.2 }), tex: flank };
    const cab = warp(block(38, 46, 40, red, { bevel: 5, sides: { front: { m: red, d: details.all((c, at) => { poly(c, [at(0.34, 0.5), at(0.94, 0.5), at(0.94, 0.9), at(0.4, 0.9)], '#14202c', 'rgba(255,255,255,.35)', 1); }, details.panel({ inset: 0.12, a: 0.35 })) }, right: { m: red, d: (c, at) => { poly(c, [at(0.06, 0.5), at(0.94, 0.5), at(0.94, 0.92), at(0.06, 0.92)], '#14202c', 'rgba(255,255,255,.35)', 1); } } } }), (x, y, z) => [x > 0 && y > 22 ? x - (y - 22) * 0.18 : x, y, z]);
    return join(move(block(108, 56, 42, wh, { bevel: 2.5, sides: { front: s, back: s, left: { m: wh, d: details.panel({ inset: 0.06, u: [0.5] }) } } }), { at: [-22, 18, 0] }), move(cab, { at: [54, 12, 0] }), move(block(150, 7, 34, dk, { bevel: 2 }), { at: [0, 10, 0] }), move(block(6, 6, 36, st, { bevel: 2 }), { at: [74, 10, 0] }),
      ...[-13, 13].map(z => move(block(3, 6, 8, mats.glow('#fff3c8'), { bevel: 1 }), { at: [74.4, 20, z] })), ...[-58, -36, 50].flatMap(x => [-18, 18].map(z => move(wheel(11, 9, dk, st), { at: [x, 11, z] }))));
  });
}
// A meshed machine on wide screens, or the picture of it (made once at the size it is shown) on phones.
export function machine(c, e, key, mesh, x, y, z, { turn = 0, scale = 1, L, w = 170, h = 110, shadow = 0.45, reach } = {}) {
  if (shadow) blot(c, e, x, y, z, (reach || w * 0.42) * scale, shadow);
  if (e.full) { M.draw(c, e.P, mesh, { at: [x, y, z], turn: [0, turn, 0], scale }, L, { seam: 0.8 }); return; }
  const pic = e.keep('m:' + key + turn.toFixed(2), () => shot(mesh, turn, scale, L, w * scale, h * scale, e));
  e.cut(c, pic, x, y, z, h * scale, {});
}
function shot(mesh, turn, scale, L, w, h, e) {
  const k = Math.max(1.4, e.dpr) * 1.1, pic = document.createElement('canvas');
  pic.width = Math.ceil(w * k); pic.height = Math.ceil(h * k);
  const c = pic.getContext('2d'), Q = { pos: [0, h * 0.6, -1400], f: 5600, near: 60, view: p => [p[0], p[1] - h * 0.6, p[2] + 1400], screen: v => [5600 * v[0] / v[2], -5600 * v[1] / v[2]] };
  Q.proj = p => { const v = Q.view(p); return [...Q.screen(v), v[2]]; };
  c.lineJoin = 'round'; c.setTransform(k / 4, 0, 0, k / 4, w * k / 2, h * k - h * 0.6 * k);
  M.draw(c, Q, mesh, { at: [0, 0, 0], turn: [0, turn, 0], scale }, L, { seam: 3 });
  return pic;
}

// ---------- the robot's parts and the keys, as pictures ----------
const shots = new Map();
// Resolves once these keys' and parts' pictures are decoded, for a scene that draws them only once.
export const picturesReady = (keys, parts) => Promise.all([...keys.map(id => (keyPicture(id, 'after', 240), shots.get(id + 'after240'))), ...parts.filter(n => n <= 41).map(n => (partPicture(n), shots.get(n)))].map(s => s.pic.ready));
// Takes the paint off: the drawing's light and shade in plain steel.
function strip(pic) { const g = pic.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); for (const [mode, col] of [['color', '#7f858b'], ['source-atop', 'rgba(120,126,132,.42)']]) { g.globalCompositeOperation = mode; g.fillStyle = col; if (mode === 'color') { const keep = document.createElement('canvas'); keep.width = pic.width; keep.height = pic.height; keep.getContext('2d').drawImage(pic, 0, 0); g.fillRect(0, 0, pic.width, pic.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(keep, 0, 0); } else g.fillRect(0, 0, pic.width, pic.height); } g.restore(); }
// Part n cut out of the robot's own drawing: { pic, w, h } in robot units, or null until it is decoded. bare: not painted yet.
export function partPicture(n, bare = false) {
  const id = bare ? 'bare' + n : n;
  if (!shots.has(id)) {
    const holder = document.createElement('div');
    holder.style.cssText = 'position:absolute;left:0;top:0;width:400px;height:560px;visibility:hidden;pointer-events:none;overflow:hidden';
    holder.setAttribute('aria-hidden', 'true');
    holder.innerHTML = SentaiRobot.render([n], { cradle: false });
    document.body.append(holder);
    const b = holder.querySelector('[data-part-number]').getBBox(), pad = 4;
    holder.remove();
    const w = b.width + pad * 2, h = b.height + pad * 2, k = Math.min(4, 420 / Math.max(w, h));
    const pic = M.drawing(SentaiRobot.render([n], { cradle: false }), Math.ceil(w * k), Math.ceil(h * k), [b.x - pad, b.y - pad, w, h].join(' '));
    const entry = { pic, w, h, ok: false };
    pic.ready.then(ok => { if (ok && bare) strip(pic); entry.ok = ok; arrived?.(); });
    shots.set(id, entry);
  }
  const s = shots.get(id);
  return s.ok ? s : null;
}
export function keyPicture(id, face = 'after', h = 240) {
  const key = id + face + h;
  if (!shots.has(key)) {
    const pic = M.drawing(SentaiKeys.renderKey(id, face), Math.round(h * 240 / 545), h), entry = { pic, w: 240, h: 545, ok: false };
    pic.ready.then(ok => { entry.ok = ok; arrived?.(); });
    shots.set(key, entry);
  }
  return shots.get(key).ok ? shots.get(key).pic : null;
}

// ---------- painted surfaces ----------
export const plateFont = (px, weight = 800) => 'italic ' + weight + ' ' + px + 'px "Saira Condensed","Arial Narrow",Arial,sans-serif';
export const flatFont = (px, weight = 800) => weight + ' ' + px + 'px "Saira Condensed","Arial Narrow",Arial,sans-serif';
export const screenFont = px => px + 'px "Share Tech Mono",ui-monospace,monospace';
export function hazard(c, x, y, w, h, a = '#e8b730', b = '#1b1a18', step = h * 1.6) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = a; c.fillRect(x, y, w, h);
  c.fillStyle = b;
  for (let q = x - h; q < x + w + h; q += step) { c.beginPath(); c.moveTo(q, y + h); c.lineTo(q + step / 2, y + h); c.lineTo(q + step / 2 + h, y); c.lineTo(q + h, y); c.closePath(); c.fill(); }
  c.fillStyle = fade(c, 0, y, 0, y + h, 'rgba(255,255,255,.28)', 'rgba(255,255,255,0)', 'rgba(0,0,0,.35)'); c.fillRect(x, y, w, h);
  c.restore();
}
// Rough boards from (x, y), n across: each its own piece of timber, with grain, nails and a gap to the next.
export function planks(c, x, y, w, h, n, col, seed = 0, flat = false) {
  for (let i = 0; i < n; i++) {
    const k = noise(seed + i * 3.7) * 0.34 - 0.17, t = k > 0 ? light(col, k) : deep(col, -k), [bx, by, bw, bh] = flat ? [x, y + i * h / n, w, h / n] : [x + i * w / n, y, w / n, h];
    c.fillStyle = flat ? fade(c, 0, by, 0, by + bh, light(t, 0.16), t, deep(t, 0.3)) : fade(c, bx, 0, bx + bw, 0, light(t, 0.16), t, deep(t, 0.3)); c.fillRect(bx, by, bw, bh);
    const long = flat ? bw : bh, wide = flat ? bh : bw;
    for (let q = 0; q < 3; q++) { const o = wide * (0.18 + 0.28 * q + 0.1 * noise(seed + i + q)), pts = []; for (let j = 0; j <= 5; j++) { const v = o + wide * 0.1 * (noise(seed + i * 7 + q * 3 + j) - 0.5); pts.push(flat ? [bx + long * j / 5, by + v] : [bx + v, by + long * j / 5]); } line(c, pts, 'rgba(30,14,4,.26)', Math.max(0.6, wide * 0.035)); }
    if (noise(seed + i * 5) > 0.55) { const o = 0.2 + 0.6 * noise(seed + i * 2.3), kx = flat ? bx + long * o : bx + wide * 0.5, ky = flat ? by + wide * 0.5 : by + long * o; for (const r of [0.2, 0.1]) disc(c, kx, ky, wide * r, r > 0.15 ? 'rgba(40,18,6,.3)' : 'rgba(30,12,4,.5)'); }
    for (const o of [0.04, 0.96]) disc(c, flat ? bx + long * o : bx + wide * 0.5, flat ? by + wide * 0.5 : by + long * o, Math.max(0.9, wide * 0.06), 'rgba(20,14,10,.7)');
    if (flat) line(c, [[bx, by + bh], [bx + bw, by + bh]], 'rgba(0,0,0,.6)', 1.4); else line(c, [[bx + bw, by], [bx + bw, by + bh]], 'rgba(0,0,0,.6)', 1.4);
  }
}
// A face of rough stone from (x, y): a jittered net of facets, each lit by which way it happens to lean.
export function stone(g, x, y, w, h, cell, col, dark, seed = 0, tone = 0) {
  const n = Math.max(2, Math.round(w / cell)), m = Math.max(2, Math.round(h / cell)), at = [];
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) at.push([x + (i + (i && i < n ? (noise(i * 7.1 + j * 3.3 + seed) - 0.5) * 0.9 : 0)) * w / n, y + (j + (j && j < m ? (noise(i * 2.9 + j * 8.7 + seed) - 0.5) * 0.9 : 0)) * h / m, noise(i * 5.3 + j * 9.1 + seed)]);
  const p = (i, j) => at[j * (n + 1) + i];
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const a = p(i, j), b = p(i + 1, j), c = p(i + 1, j + 1), d = p(i, j + 1);
    for (const [q, r, s] of (i + j) % 2 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) {
      const lean = (q[2] * 1.2 - r[2] * 0.5 - s[2] * 0.7) + (noise(i * 3 + j * 11 + seed) - 0.5) * 0.3 + tone, face = lean > 0 ? light(col, Math.min(0.34, lean * 0.42)) : deep(col, Math.min(0.62, -lean * 0.8));
      poly(g, [q, r, s], face, face, 1);
      if (lean > 0.34) line(g, [q, r], 'rgba(255,240,214,.34)', 1.2);
    }
  }
  for (let i = 0; i < w * h / 16000; i++) { let px = x + w * noise(i * 3.7 + seed), py = y + h * noise(i * 5.9 + seed); const pts = [[px, py]]; for (let k = 0; k < 5; k++) { px += (noise(i + k * 3 + seed) - 0.5) * cell; py += cell * 0.36; pts.push([px, py]); } line(g, pts, rgba(dark, 0.75), 1.8); line(g, pts.map(([a, b]) => [a + 1.6, b]), 'rgba(255,235,205,.16)', 1); }
}
// A wall panel in the stage's finish: boards, riveted steel, framed blue, dark glass, or a clean slab with a line of light.
export function panel(c, era, x, y, w, h, seed = 0, tone = 0) {
  const k = noise(seed) * 0.16 - 0.08 + tone, col = k > 0 ? light(era.wall, k) : deep(era.wall, -k);
  if (era.finish === 'plank') {
    planks(c, x, y, w, h, Math.max(2, Math.round(w / 24)), col, seed);
    if (noise(seed + 11) > 0.66) { const sx = x + w * 0.12, sy = y + h * (0.2 + 0.3 * noise(seed)), sw = w * 0.72, sh = h * 0.34; c.fillStyle = fade(c, 0, sy, 0, sy + sh, '#8d8a80', '#5f5d56'); c.fillRect(sx, sy, sw, sh); for (let i = 1; i < 9; i++) { c.fillStyle = i % 2 ? 'rgba(0,0,0,.24)' : 'rgba(255,255,255,.2)'; c.fillRect(sx + i * sw / 9, sy, sw / 26, sh); } for (const [a, b] of [[0.04, 0.1], [0.96, 0.1], [0.04, 0.9], [0.96, 0.9]]) rivet(c, sx + sw * a, sy + sh * b, 1.6, '#8d8a80'); }
    return;
  }
  if (era.finish === 'glass') {
    c.fillStyle = fade(c, x, y, x + w * 0.4, y + h, light(col, 0.12), deep(col, 0.22), deep(col, 0.42)); c.fillRect(x, y, w, h);
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for (const [o, b, a] of [[0.1, 0.2, 0.13], [0.42, 0.08, 0.1]]) poly(c, [[x + w * o, y], [x + w * (o + b), y], [x + w * (o + b) - h * 0.5, y + h], [x + w * o - h * 0.5, y + h]], `rgba(255,255,255,${a})`); c.restore();
    c.strokeStyle = 'rgba(4,8,24,.75)'; c.lineWidth = 2.4; c.strokeRect(x, y, w, h); c.strokeStyle = rgba(era.accent, 0.42); c.lineWidth = 1; c.strokeRect(x + 2.6, y + 2.6, w - 5.2, h - 5.2);
    if (noise(seed + 5) > 0.5) { c.fillStyle = rgba(era.accent, 0.9); c.fillRect(x + w * 0.14, y + 6, w * 0.24, 2); glow(c, x + w * 0.26, y + 7, w * 0.3, era.accent, 0.3); }
    return;
  }
  c.fillStyle = fade(c, x, y, x, y + h, light(col, 0.16), col, deep(col, 0.28)); c.fillRect(x, y, w, h);
  if (era.finish === 'clean') {
    c.fillStyle = fade(c, x, y, x + w, y + h, 'rgba(255,255,255,.2)', 'rgba(255,255,255,0)', 'rgba(255,255,255,.07)'); c.fillRect(x, y, w, h);
    c.strokeStyle = 'rgba(0,20,20,.5)'; c.lineWidth = 1.6; c.strokeRect(x, y, w, h);
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 0.9; c.strokeRect(x + 1.6, y + 1.6, w - 3.2, h - 3.2);
    if (noise(seed + 5) > 0.45) { c.fillStyle = rgba(era.lamp, 0.85); c.fillRect(x + w * 0.1, y + h - 7, w * 0.8, 2); glow(c, x + w / 2, y + h - 6, w * 0.5, era.lamp, 0.22); }
    return;
  }
  line(c, [[x, y + h], [x, y], [x + w, y]], 'rgba(255,255,255,.26)', 1.4); line(c, [[x, y + h], [x + w, y + h], [x + w, y]], 'rgba(0,0,0,.55)', 1.8);
  if (era.finish === 'rivet') {
    const r = Math.max(1.1, Math.min(w, h) * 0.02);
    for (let i = 0; i <= 4; i++) for (const yy of [0.06, 0.94]) rivet(c, x + w * (0.06 + 0.22 * i), y + h * yy, r, col);
    for (let i = 1; i < 4; i++) for (const xx of [0.06, 0.94]) rivet(c, x + w * xx, y + h * i / 4, r, col);
    for (let i = 0; i < 4; i++) if (noise(seed + i * 3) > 0.5) { const sx = x + w * noise(seed + i), l = h * (0.2 + 0.5 * noise(seed + i + 1)); c.fillStyle = fade(c, 0, y, 0, y + l, 'rgba(60,30,10,.35)', 'rgba(60,30,10,0)'); c.fillRect(sx, y + 2, 2 + 3 * noise(seed + i + 2), l); }
  } else {
    const i = Math.min(w, h) * 0.08;
    c.fillStyle = fade(c, x, y + i, x, y + h - i, rgba(era.lamp, 0.24), rgba(era.lamp, 0.07)); c.fillRect(x + i, y + i, w - 2 * i, h - 2 * i);
    line(c, [[x + i, y + h - i], [x + i, y + i], [x + w - i, y + i]], 'rgba(0,0,0,.4)', 1.4); line(c, [[x + i, y + h - i], [x + w - i, y + h - i], [x + w - i, y + i]], 'rgba(255,255,255,.22)', 1);
  }
  for (let i = 0; i < w * h / 900; i++) { const sx = x + w * noise(seed + i * 1.3), sy = y + h * noise(seed + i * 2.1), l = 3 + 9 * noise(seed + i); line(c, [[sx, sy], [sx + l, sy - l * 0.3]], i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.12)', 0.8); }
}
export function rivet(c, x, y, r, col) { disc(c, x + r * 0.35, y + r * 0.45, r * 1.25, 'rgba(0,0,0,.45)'); disc(c, x, y, r, light(col, 0.22)); disc(c, x - r * 0.3, y - r * 0.35, r * 0.4, 'rgba(255,255,255,.6)'); }
export function pipe(c, pts, r, col) {
  line(c, pts, 'rgba(0,0,0,.45)', r * 2 + 3); line(c, pts, deep(col, 0.35), r * 2); line(c, pts.map(([x, y]) => [x - r * 0.15, y - r * 0.15]), col, r * 1.5); line(c, pts.map(([x, y]) => [x - r * 0.4, y - r * 0.45]), light(col, 0.5), r * 0.45);
}
// A lattice girder from (x0, y) to (x1, y), h tall, with cross bracing.
export function girder(c, x0, y, x1, h, col, bay = h * 1.1) {
  const t = Math.max(2, h * 0.16), n = Math.max(1, Math.round((x1 - x0) / bay)), w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) { const a = x0 + i * w; for (const [p, q] of [[[a, y], [a + w, y + h]], [[a, y + h], [a + w, y]]]) { line(c, [p, q], deep(col, 0.55), t * 0.8); line(c, [[p[0], p[1] - 0.6], [q[0], q[1] - 0.6]], deep(col, 0.2), t * 0.4); } }
  for (const yy of [y, y + h - t]) { c.fillStyle = fade(c, 0, yy, 0, yy + t, light(col, 0.4), col, deep(col, 0.5)); c.fillRect(x0, yy, x1 - x0, t); }
  for (let i = 0; i <= n; i++) { c.fillStyle = deep(col, 0.1); c.fillRect(x0 + i * w - t * 0.45, y, t * 0.9, h); rivet(c, x0 + i * w, y + t / 2, t * 0.24, col); rivet(c, x0 + i * w, y + h - t / 2, t * 0.24, col); }
}
export function tower(c, x, y0, w, y1, col, bay = w * 1.1) {
  const t = Math.max(2.4, w * 0.14), n = Math.max(1, Math.round((y1 - y0) / bay)), h = (y1 - y0) / n;
  for (let i = 0; i < n; i++) { const a = y0 + i * h; for (const [p, q] of [[[x, a], [x + w, a + h]], [[x + w, a], [x, a + h]]]) { line(c, [p, q], deep(col, 0.55), t * 0.7); line(c, [[p[0] - 0.6, p[1]], [q[0] - 0.6, q[1]]], deep(col, 0.15), t * 0.35); } line(c, [[x, a], [x + w, a]], deep(col, 0.3), t * 0.6); }
  for (const xx of [x, x + w - t]) { c.fillStyle = fade(c, xx, 0, xx + t, 0, light(col, 0.45), col, deep(col, 0.55)); c.fillRect(xx, y0, t, y1 - y0); }
}
// A walkway seen edge on, y its deck: planks, a toe board in hazard paint and a rail above.
export function catwalk(c, x0, x1, y, era, rail = 30) {
  c.fillStyle = fade(c, 0, y, 0, y + 9, light(era.steel, 0.3), era.steel, deep(era.steel, 0.6)); c.fillRect(x0, y, x1 - x0, 9);
  hazard(c, x0, y + 2, x1 - x0, 5, era.floorLine);
  for (let x = x0; x <= x1; x += 34) { c.fillStyle = fade(c, x - 1.4, 0, x + 1.4, 0, light(era.steel, 0.3), deep(era.steel, 0.4)); c.fillRect(x - 1.4, y - rail, 2.8, rail); }
  for (const k of [1, 0.55]) pipe(c, [[x0, y - rail * k], [x1, y - rail * k]], 1.3, era.floorLine);
}
export function lampStrip(c, x, y, w, era, h = 6) {
  glow(c, x, y + h, w * 0.75, era.lamp, 0.55);
  c.fillStyle = '#14161a'; c.fillRect(x - w / 2 - 4, y - 5, w + 8, h + 7);
  c.fillStyle = fade(c, 0, y, 0, y + h, '#ffffff', era.lampHot, era.lamp); c.fillRect(x - w / 2, y, w, h);
}
// A cone of light falling from (x, y) at the lamp to a width w1 at y1.
export function shaft(c, x, y, w0, y1, w1, col, a) {
  c.fillStyle = fade(c, 0, y, 0, y1, rgba(col, a), rgba(col, a * 0.42), rgba(col, 0));
  c.beginPath(); c.moveTo(x - w0 / 2, y); c.lineTo(x + w0 / 2, y); c.lineTo(x + w1 / 2, y1); c.lineTo(x - w1 / 2, y1); c.closePath(); c.fill();
}
// A monitor with something on it; kind picks the picture.
export function monitor(c, x, y, w, h, col, kind = 0, seed = 0) {
  c.fillStyle = '#0c0f12'; c.fillRect(x - 3, y - 3, w + 6, h + 6); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1; c.strokeRect(x - 3, y - 3, w + 6, h + 6);
  c.fillStyle = fade(c, x, y, x + w, y + h, deep(col, 0.6), deep(col, 0.78)); c.fillRect(x, y, w, h);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  if (kind === 0) { const pts = []; for (let i = 0; i <= 24; i++) pts.push([x + w * i / 24, y + h * (0.55 + 0.3 * Math.sin(i * 0.9 + seed) * noise(i + seed))]); line(c, pts, col, 1.6); for (let i = 1; i < 5; i++) line(c, [[x, y + h * i / 5], [x + w, y + h * i / 5]], rgba(col, 0.2), 0.7); }
  else if (kind === 1) for (let i = 0; i < 7; i++) { const q = 0.2 + 0.75 * noise(i + seed); c.fillStyle = rgba(col, 0.8); c.fillRect(x + w * (0.08 + i * 0.125), y + h * (1 - q * 0.85), w * 0.08, h * q * 0.8); }
  else if (kind === 2) { for (const r of [0.42, 0.28, 0.14]) { c.beginPath(); c.arc(x + w / 2, y + h / 2, h * r, 0, tau); c.strokeStyle = rgba(col, 0.6); c.lineWidth = 1; c.stroke(); } line(c, [[x + w / 2, y + h / 2], [x + w / 2 + h * 0.4 * Math.cos(seed), y + h / 2 + h * 0.4 * Math.sin(seed)]], col, 1.6); for (let i = 0; i < 4; i++) disc(c, x + w * (0.3 + 0.4 * noise(i + seed)), y + h * (0.25 + 0.5 * noise(i + seed + 3)), 1.6, col); }
  else for (let i = 0; i < 8; i++) { c.fillStyle = rgba(col, 0.35 + 0.5 * noise(i + seed)); c.fillRect(x + w * 0.08, y + h * (0.1 + i * 0.105), w * (0.25 + 0.6 * noise(i * 3 + seed)), h * 0.045); }
  c.restore();
  c.fillStyle = fade(c, x, y, x + w, y + h, 'rgba(255,255,255,.18)', 'rgba(255,255,255,0)', 'rgba(255,255,255,0)'); c.fillRect(x, y, w, h);
}
