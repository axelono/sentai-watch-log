// Close Formation: the film Catch Me, flown by hand. One finger drags the red jet and it shoots by itself; the other four
// are our firepower and our health; one button makes the five of them a single bird.
import { screen, WHITE, rgb, blend } from './gl.js';
import { effects, places, noise } from './paint.js';
import { world, clamp, mix, ease, W, D, TEAM, NAMES } from './world.js';
import { cockpit, DECK, KEY } from './cockpit.js';
import { play, music, mute, wake, hold, any } from './sounds.js';
import { one } from './level-1.js';

const { sin, cos, PI, min, max, abs, hypot, atan2, sign, floor, ceil, round, exp, sqrt } = Math, $ = s => document.querySelector(s), R = Math.random;
const query = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, STORE = 'close-formation';
const levels = [one]; // the storm and the fall come after this one
const save = (() => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } })(), keep = () => { try { localStorage.setItem(STORE, JSON.stringify(save)); } catch { /* private window */ } };

const stage = $('#stage'), canvas = $('#sky'), g = screen(canvas), deck = cockpit($('#deck'));
let H = 800, unit = 1, sharp = min(2, devicePixelRatio || 1);
if (!g) { $('#title').hidden = true; $('#radio').textContent = 'This game needs WebGL, and this browser has it switched off.'; throw new Error('no WebGL'); }

// ---- Pictures ----
const sheetData = await (await fetch('sheet.json')).json(), sheetPic = new Image(); sheetPic.src = 'sheet.webp'; await sheetPic.decode(); await document.fonts?.load('12px Mono').catch(() => 0);
const sheetPage = g.page(sheetPic), sheet = Object.fromEntries(Object.entries(sheetData.cells).map(([k, L]) => [k, L.map(([x, y, w, h]) => ({ p: sheetPage, x, y, w, h }))]));
const bind = P => { const p = g.page(P.cv, P === city1); for (const q of Object.values(P.cells).flat()) q.p = p; return P.cells; }, city1 = places(), fx = bind(effects()), art = bind(city1);
const S = world(g, sheet, art); S.setArt(fx); S.calm = calm;
function fit() {
  const w = min(innerWidth, innerHeight * 0.64), h = innerHeight; stage.style.width = w + 'px'; unit = w / W; H = h / unit; S.H = H; S.vy = H * 0.74; g.size(W, H);
  canvas.width = round(w * sharp); canvas.height = round(h * sharp); deck.fit(w, min(2, devicePixelRatio || 1)); $('#deck').style.height = (DECK + 2) * unit + 'px'; stage.style.setProperty('--u', unit + 'px');
}

// ---- Who is in the air ----
const P = { x: 206, y: 600, tx: 206, ty: 600, vx: 0, vy: 0, bank: 0, safe: 0, down: 0, heat: 1, trail: [] };
const SLOT = [[0, 0], [-50, 36], [50, 36], [-92, 70], [92, 70]], NARROW = [[0, 0], [-35, 38], [35, 46], [-32, 84], [34, 92]], KNIT = [[0, 0], [-26, 17], [26, 17], [-52, 32], [52, 32]];
const mates = [1, 2, 3, 4].map(i => ({ i, x: 206, y: 900, z: 0, vx: 0, bank: 0, state: 'on', t: 0, gun: i * 0.1, flash: 0, trail: [] }));
let foes = [], shots = [], rounds = [], parts = [], picks = [], big = null, mode = 'title', part = 0, T = 0, score = 0, freeze = 0, slow = 0, shake = 0, gun = 0, charge = 0.35, wasReady = false, lamps = [0, 0, 0, 0, 0], tally, retry = 0, steer = { x: 0, y: 0 }, finger = null, level = levels[0], radioT = 0, tight = 0, show = 0, clock = 0;
const mirrors = { u: 0, side: 0, near: 0, face: 0 };
const hunter = { on: false, x: 206, y: 0, z: 0, size: 190, rot: 0, bank: 0, heat: 1, hurt: 0, flash: 0, solid: false, glow: 0 };
const fresh = () => ({ near: 0, hits: 0, kills: 0, lost: 0, back: 0, birds: 0, time: 0 });
const links = () => 1 + mates.filter(m => m.state === 'on').length;

// ---- Light and debris ----
function spark(o) { if (parts.length < 420) parts.push({ cell: fx.glow, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, life: 0.5, w: 20, h: 0, grow: 0, rot: 0, turn: 0, col: WHITE, a: 1, add: 1, drag: 0, ride: 0, ...o }); }
const FIRE = ['#fff2c8', '#ffc14d', '#ff7a2c', '#e0352a'].map(rgb), VIOLET = ['#ffffff', '#e6b8ff', '#b45cff', '#ff4f8e'].map(rgb), SOOT = rgb('#3a3444'), BONE = rgb('#8b7f9c');
// A break with weight: a white heart, a ring, fire that turns to smoke, pieces that fall toward the ground.
// Many at once share their light, so that a whole row breaking never adds up to a flash.
let bright = 0, brightAt = 0;
function boom(x, y, k = 1, pal = VIOLET) {
  bright = max(0, bright - (clock - brightAt) * 5) + 1; brightAt = clock; const many = bright > 2.5; if (!many) spark({ cell: fx.flare, x, y, w: 150 * k, grow: 60 * k, life: 0.16, rot: R() * 6 }); spark({ x, y, w: (many ? 110 : 190) * k, life: 0.34, col: pal[2], a: many ? 0.4 : 0.9 }); spark({ cell: fx.ring, x, y, w: 30 * k, grow: 420 * k, life: 0.42, col: pal[1], a: 0.8, drag: 2 });
  const n = ceil(4 + 4 * k); for (let i = 0; i < n; i++) { const a = R() * 7, v = (30 + 90 * R()) * k; spark({ cell: fx.smoke[i % 3], x: x + cos(a) * 9 * k, y: y + sin(a) * 9 * k, vx: cos(a) * v, vy: sin(a) * v, w: (34 + 26 * R()) * k, grow: 55 * k, life: 0.35 + 0.3 * R(), col: pal[1 + i % 3], a: 0.95, drag: 3, rot: R() * 6, turn: R() * 2 - 1, ride: 0.5 }); }
  for (let i = 0; i < n * 0.7; i++) { const a = R() * 7, v = (20 + 60 * R()) * k; spark({ cell: fx.smoke[i % 3], x, y, vx: cos(a) * v, vy: sin(a) * v, w: 40 * k, grow: 46 * k, life: 0.9 + 0.7 * R(), col: SOOT, a: 0.62, add: 0, drag: 2.4, rot: R() * 6, turn: R() - 0.5, ride: 0.8, wait: 0.08 }); }
  for (let i = 0; i < 7 * k + 3; i++) { const a = R() * 7, v = (130 + 260 * R()) * sqrt(k); spark({ cell: fx.spark, x, y, vx: cos(a) * v, vy: sin(a) * v, w: 7, h: 34 * sqrt(k), life: 0.28 + 0.3 * R(), col: pal[i % 4], drag: 2.5, aim: true }); if (i % 2) spark({ cell: fx.chunk, x, y, vx: cos(a) * v * 0.5, vy: sin(a) * v * 0.5, vz: 160 + 260 * R(), w: (9 + 9 * R()) * sqrt(k), life: 1.3, col: pal === FIRE ? FIRE[2] : BONE, add: 0, rot: R() * 6, turn: 9 * (R() - 0.5), ride: 0.4 }); }
  shake = max(shake, 3.5 * k); freeze = max(freeze, k > 1.2 ? 0.07 : k > 0.8 ? 0.035 : 0);
}
const puff = (x, y, col = SOOT, w = 18, o) => spark({ cell: fx.smoke[floor(R() * 3)], x, y, vx: (R() - 0.5) * 20, vy: 40, w, grow: 34, life: 0.9, col, a: 0.55, add: 0, rot: R() * 6, ride: 0.5, ...o });

// ---- Rules ----
const radio = (who, text, sec = 3.6) => { const box = $('#radio'), el = document.createElement('span'); box.replaceChildren(el); if (who !== null) { const b = document.createElement('b'); b.textContent = NAMES[who]; b.style.color = `rgb(${TEAM[who].map(v => round(v * 255))})`; el.append(b, ' '); } el.append(text); box.classList.add('on'); radioT = sec; };
const points = n => { score += n * links(); };
function ours(kind, x, y, vx, vy, dmg, o) { if (shots.length < 130) shots.push({ kind, x, y, vx, vy, dmg, t: 0, r: 7, ...o }); }
function theirs(x, y, a, v, o) { if (rounds.length < 170) rounds.push({ x, y, vx: cos(a) * v, vy: sin(a) * v, t: 0, r: 6, kind: 'orb', ...o }); }
const toUs = (x, y) => atan2(P.y - y, P.x - x);
const fan = (x, y, n, spread, v, o) => { const a = toUs(x, y); for (let i = 0; i < n; i++) theirs(x, y, a + (n > 1 ? (i / (n - 1) - 0.5) * spread : 0), v, o); };
const ring = (x, y, n, v, a0 = 0, o) => { for (let i = 0; i < n; i++) theirs(x, y, a0 + i / n * PI * 2, v, o); };
const KINDS = { drone: { hp: 4, r: 16, pts: 50, k: 0.62 }, thorn: { hp: 8, r: 15, pts: 80, k: 0.8 }, crown: { hp: 44, r: 20, pts: 250, k: 1.05 }, ray: { hp: 210, r: 40, pts: 1500, k: 1.9 } };
function foe(type, x, y, fly, o) { const q = KINDS[type], e = { type, x, y, z: 0, t: 0, rot: 0, bank: 0, flash: 0, fly, ...q, full: q.hp, ...o }; foes.push(e); return e; }

function driveOff(m) { m.state = 'off'; m.t = 0; lamps[m.i] = 0; tally.lost++; play('lamp'); radio(m.i, ['', 'I\'m hit. Falling back!', 'Lost an engine. Cover me!', 'Can\'t hold it. Going low!', 'She\'s burning. I\'ll be back!'][m.i]); picks.push({ i: m.i, wait: 5, t: 0, x: 0, y: -40 }); }
function hurt(x = P.x, y = P.y) {
  if (P.safe > 0 || P.down || mode !== 'play') return; tally.hits++; P.safe = 2; slow = 0.3; shake = 11; charge = max(0, charge - 0.3); play('hit');
  spark({ cell: fx.ring, x: P.x, y: P.y, w: 20, grow: 360, life: 0.45, col: TEAM[0], drag: 2 }); boom((x + P.x) / 2, (y + P.y) / 2, 0.55, FIRE);
  for (const r of rounds) if (hypot(r.x - P.x, r.y - P.y) < 120) r.dead = true;
  const on = mates.filter(m => m.state === 'on'); if (on.length) driveOff(on.sort((a, b) => hypot(a.x - x, a.y - y) - hypot(b.x - x, b.y - y))[0]); else if (P.heat > 0.5) { P.heat = 0.4; radio(0, 'One more and I\'m out.'); play('lamp'); } else { P.down = 0.01; boom(P.x, P.y, 1.3, FIRE); music(null); radio(0, 'I\'m going down!'); }
}
function kill(e) { e.dead = true; tally.kills++; points(e.pts); charge = min(1, charge + e.pts / 5200 + 0.006); const k = { drone: 0.6, thorn: 0.62, crown: 1, ray: 1.9 }[e.type]; boom(e.x, e.y, k, e.type === 'drone' ? FIRE : VIOLET); play(k > 0.9 ? 'boom' : 'burst', 0.9 + 0.2 * R()); e.end?.(e); }
function strike(e, s) { e.hp -= s.dmg; e.flash = 1; if (e.hp <= 0) kill(e); }
function lockOn() {
  if (mode !== 'play' || charge < 1 || big || P.down) return false; charge = 0; wasReady = false; big = { t: 0, x: P.x, y: P.y, gone: false }; P.safe = max(P.safe, 2.5); tally.birds++; play('formation'); level.onBird?.(game); $('#form').classList.remove('call'); return true;
}

// ---- One step of the world ----
function step(dt) {
  T += dt; clock += dt; tally.time += dt; if (mode === 'title') { if (T > 50) T = 24; P.tx = 206 + 80 * sin(clock * 0.5); P.ty = H * 0.5 + 24 * sin(clock * 0.7); } level.place(S, T, dt); if (mode === 'play') level.run(game, T, dt);
  P.safe = max(0, P.safe - dt); hunter.flash = max(0, hunter.flash - dt * 9); charge = mode === 'play' ? min(1, charge + dt / 30) : charge;
  if (charge >= 1 && !wasReady) { wasReady = true; play('ready'); }
  fly(dt); guns(dt);
  for (const e of foes) { e.t += dt; e.flash = max(0, e.flash - dt * 11); e.fly(e, dt); if (e.t > 0.5 && (e.y > H + 80 || e.y < -260 || e.x < -160 || e.x > W + 160)) e.dead = true; if (!e.dead && e.z < 30 && hypot(e.x - P.x, e.y - P.y) < e.r + 7) { if (!P.safe) { hurt(e.x, e.y); } e.hp -= 40 * dt; } }
  for (const s of shots) { s.t += dt; if (s.home) { let best = null, d0 = 260; for (const e of foes) if (!e.dead && e.y > 0) { const d = hypot(e.x - s.x, e.y - s.y); if (d < d0) { d0 = d; best = e; } } if (!best && hunter.on && hunter.solid) best = hunter; if (best) { const a = atan2(best.y - s.y, best.x - s.x), b = atan2(s.vy, s.vx), q = atan2(sin(a - b), cos(a - b)), c = b + clamp(q, -6 * dt, 6 * dt), v = hypot(s.vx, s.vy); s.vx = cos(c) * v; s.vy = sin(c) * v; } }
    s.x += s.vx * dt; s.y += s.vy * dt; if (s.y < -50 || s.x < -40 || s.x > W + 40 || s.t > 1.6) { s.dead = true; continue; }
    for (const e of foes) if (!e.dead && e.z < 30 && e.y > -10 && abs(e.x - s.x) < e.r + s.r && abs(e.y - s.y) < e.r + 12 && !s.met?.has(e)) { strike(e, s); spark({ cell: fx.spark, x: s.x, y: e.y + e.r * 0.5, vx: (R() - 0.5) * 220, vy: 60 + 100 * R(), w: 6, h: 20, life: 0.16, col: TEAM[s.who], aim: true }); if (s.met) s.met.add(e); else { s.dead = true; break; } }
    if (!s.dead && hunter.on && hunter.solid && hunter.y > 0 && abs(hunter.x - s.x) < 46 + s.r && abs(hunter.y - s.y) < 40 && !s.met?.has(hunter)) { hunter.hurt += s.dmg; hunter.flash = 1; if (R() < 0.5) spark({ x: s.x, y: hunter.y + 24 * R(), w: 46, life: 0.14, col: TEAM[s.who] }); spark({ cell: fx.spark, x: s.x, y: hunter.y + 20, vx: (R() - 0.5) * 300, vy: 140 * R() + 40, w: 7, h: 24, life: 0.2, col: VIOLET[1], aim: true }); points(3); if (s.met) s.met.add(hunter); else s.dead = true; } }
  const sol = [-1, 1];
  for (const r of rounds) { r.t += dt; if (r.curve) { const a = atan2(r.vy, r.vx) + r.curve * dt, v = hypot(r.vx, r.vy); r.vx = cos(a) * v; r.vy = sin(a) * v; } r.x += r.vx * dt; r.y += r.vy * dt; if (r.y > H - DECK + 30 || r.y < -60 || r.x < -40 || r.x > W + 40) { r.dead = true; continue; } const d = hypot(r.x - P.x, (r.y - P.y) * (r.kind === 'spine' ? 0.7 : 1)); if (d < r.r + 4.5) { r.dead = true; hurt(r.x, r.y); } else if (d < 27 && !r.near && !P.safe && mode === 'play') { r.near = true; tally.near++; points(20); charge = min(1, charge + 0.022); play('close', 0.9 + 0.3 * R()); for (const s of sol) spark({ cell: fx.spark, x: (r.x + P.x) / 2, y: (r.y + P.y) / 2, vx: s * 130, vy: -90, w: 6, h: 26, life: 0.25, aim: true }); } }
  for (const q of picks) { if (q.wait > 0) { q.wait -= dt; if (q.wait <= 0) { const [l, r] = S.kind === 'city' ? S.way(40) : [40, W - 40]; q.x = mix(l + 50, r - 50, R()); q.y = -40; q.t = 0; } continue; } q.t += dt; q.y += 88 * dt; const c = S.kind === 'city' ? S.way(q.y) : [10, W - 10], tx = clamp(q.x + 40 * sin(q.t * 1.7) * dt, c[0] + 34, c[1] - 34), d = hypot(tx - P.x, q.y - P.y); q.x = tx; if (d < 100 && !P.down) { q.x += (P.x - q.x) * 5 * dt; q.y += (P.y - q.y) * 5 * dt; } if (d < 34 && !P.down) { q.dead = true; const m = mates[q.i - 1]; m.state = 'back'; m.t = 0; m.z = 0; m.x = clamp(P.x + SLOT[m.i][0] * 2, 30, W - 30); m.y = H + 30; tally.back++; if (P.heat < 1) P.heat = 1; points(200); play('link'); radio(m.i, ['', 'Back on your wing.', 'Miss me? I can see them all from here.', 'Close up. I\'m with you.', 'Nobody flies faster. I\'m back!'][m.i]); spark({ cell: fx.ring, x: P.x, y: P.y, w: 20, grow: 300, life: 0.5, col: TEAM[m.i], drag: 2 }); for (let i = 0; i < 14; i++) { const a = R() * 7; spark({ cell: fx.plume, x: P.x, y: P.y, vx: cos(a) * 120, vy: sin(a) * 120, w: 8, h: 28, life: 0.9, col: TEAM[m.i], drag: 2.5, rot: R() * 6, turn: 4 * (R() - 0.5) }); } } else if (q.y > H - DECK + 30) { q.wait = 4.5; } }
  if (big) bird1(dt); if (mode === 'play') walls(dt);
  for (const p of parts) { if (p.wait > 0) { p.wait -= dt; continue; } p.t += dt; const k = exp(-p.drag * dt); p.vx *= k; p.vy *= k; p.x += p.vx * dt; p.y += p.vy * dt + p.ride * S.speed * 0.35 * dt; p.z += p.vz * dt; p.w += p.grow * dt; if (p.h) p.h += p.grow * dt; p.rot += p.turn * dt; if (p.t >= p.life) p.dead = true; }
  const live = q => !q.dead; foes = foes.filter(live); shots = shots.filter(live); rounds = rounds.filter(live); parts = parts.filter(live); picks = picks.filter(live);
  if (P.down) { P.down += dt; if (R() < 0.6) puff(P.x, P.y, SOOT, 26); if (P.down > 2 && mode === 'play') lost(); }
}
function fly(dt) {
  if (finger) { P.tx = finger.x; P.ty = finger.y; } else if (steer.x || steer.y) { const v = 330 / max(1, hypot(steer.x, steer.y)); P.tx = P.x + steer.x * v * 0.12; P.ty = P.y + steer.y * v * 0.12; }
  P.tx = clamp(P.tx, 16, W - 16); P.ty = clamp(P.ty, 70, H - DECK - 26); const ox = P.x, oy = P.y, k = 1 - exp(-dt * (steer.x || steer.y ? 13 : 20)), cap = 1150 * dt, dx = clamp((P.tx - P.x) * k, -cap, cap), dy = clamp((P.ty - P.y) * k, -cap, cap);
  if (P.down) { P.x += sin(P.down * 9) * 60 * dt; P.y += 30 * dt; P.bank += dt * 500; } else { P.x += dx; P.y += dy; }
  P.vx = mix(P.vx, (P.x - ox) / dt, 1 - exp(-dt * 16)); P.vy = mix(P.vy, (P.y - oy) / dt, 1 - exp(-dt * 16)); if (!P.down) P.bank = mix(P.bank, clamp(P.vx * 0.17, -54, 54), 1 - exp(-dt * 11));
  S.vx = mix(S.vx, 206 + (P.x - 206) * 0.42, 1 - exp(-dt * 4)); tight = mix(tight, S.kind === 'city' && T > level.city ? 1 : 0, 1 - exp(-dt * 2));
  for (const m of mates) {
    m.t += dt; m.flash = max(0, m.flash - dt * 4); const ox = m.x, a = SLOT[m.i], b = NARROW[m.i], c = KNIT[m.i], q = big && !big.gone ? ease(big.t / 0.35) : big ? 1 - ease((big.t - 1.5) / 0.6) : 0;
    if (m.state === 'off') { m.z += 130 * dt + m.t * 90 * dt; m.x += (m.i % 2 ? -1 : 1) * 55 * dt; m.y += 70 * dt; m.bank = mix(m.bank, (m.i % 2 ? -1 : 1) * 54, dt * 4); if (m.t < 2.4 && R() < dt * 40) spark({ cell: fx.smoke[floor(R() * 3)], x: m.x, y: m.y + 10, z: m.z, vy: 30, w: 16, grow: 26, life: 0.9, col: R() < 0.3 ? FIRE[2] : SOOT, a: 0.7, add: 0, rot: R() * 6, ride: 0.6 }); continue; }
    let ax = mix(mix(a[0], b[0], tight), c[0], q), ay = mix(mix(a[1], b[1], tight), c[1], q) - min(0, P.vy) * 0.03; let tx = P.x + ax, ty = min(H - DECK - 6, P.y + ay); if (S.kind === 'city' && T > level.city) { const w = S.way(ty); tx = clamp(tx, w[0] + 16, w[1] - 16); }
    tx += 2.5 * sin(clock * 1.3 + m.i * 2); ty += 2 * sin(clock * 1.7 + m.i); const arrive = m.state === 'back' || T < level.joined, r = arrive ? 2.6 : 11 - abs(ax) * 0.045 + q * 12; const e = 1 - exp(-dt * r); m.x += (tx - m.x) * e; m.y += (ty - m.y) * e;
    if (m.state === 'back' && hypot(tx - m.x, ty - m.y) < 14) m.state = 'on'; m.vx = mix(m.vx, (m.x - ox) / dt, 1 - exp(-dt * 12)); m.bank = mix(m.bank, clamp(m.vx * 0.17, -54, 54), 1 - exp(-dt * 9));
  }
  for (const q of [P, ...mates]) { q.trail.unshift([q.x, q.y, abs(q.bank)]); if (q.trail.length > 13) q.trail.pop(); for (const p of q.trail) p[1] += S.speed * dt * 0.62; }
  lamps = lamps.map((v, i) => { const on = i ? mates[i - 1].state !== 'off' && T > level.lamp(i) : P.down ? 0 : P.heat * (T > level.lamp(0) ? 1 : 0); return i && !on ? 0 : mix(v, +on, 1 - exp(-dt * 6)); });
}
// Each bird has its own way of shooting: the hawk straight, the condor through everything, the owl after what it sees, the swan
// in wide slow waves, the swallow in quick forks.
function guns(dt) {
  if (mode !== 'play' || P.down || T < level.armed || level.quiet?.(T)) return; gun -= dt; if (gun <= 0) { gun = 0.105; for (const s of [-1, 1]) ours('bolt', P.x + s * 7, P.y - 20, 0, -980, 1, { who: 0 }); play('shot', 0.95 + 0.1 * R()); }
  for (const m of mates) { if (m.state !== 'on') continue; m.gun -= dt; if (m.gun > 0) continue; m.flash = 1;
    if (m.i === 1) { m.gun = 0.62; ours('lance', m.x, m.y - 26, 0, -1150, 3.4, { who: 1, r: 9, met: new Set() }); } else if (m.i === 2) { m.gun = 0.56; for (const s of [-1, 1]) ours('eye', m.x + s * 9, m.y - 10, s * 150, -420, 1.5, { who: 2, home: true }); }
    else if (m.i === 3) { m.gun = 0.72; ours('wave', m.x, m.y - 22, 0, -520, 1.7, { who: 3, r: 30, met: new Set() }); } else { m.gun = 0.17; const s = m.fork = -(m.fork || 1); ours('dart', m.x + s * 6, m.y - 14, s * 130, -860, 0.6, { who: 4 }); } }
}
function bird1(dt) {
  const B = big; B.t += dt; if (!B.gone) { B.x = P.x; B.y = P.y; if (R() < 0.9) { const a = R() * 7, d = 90; spark({ cell: fx.spark, x: P.x + cos(a) * d, y: P.y + sin(a) * d, vx: -cos(a) * 260, vy: -sin(a) * 260, w: 7, h: 30, life: 0.3, col: TEAM[floor(R() * 5)], aim: true }); } if (B.t > 0.42) { B.gone = true; B.v = 120; shake = 8; freeze = 0.05; spark({ cell: fx.ring, x: P.x, y: P.y, w: 40, grow: 620, life: 0.55, col: FIRE[1], drag: 1.5 }); } }
  else { B.v += 900 * dt; B.y -= B.v * dt; B.x = mix(B.x, 206, dt * 1.4); const half = 176;
    for (let i = 0; i < 2; i++) { const s = R() * 2 - 1; spark({ cell: fx.plume, x: B.x + s * half, y: B.y + 30 + abs(s) * 30, vx: s * 40, vy: 120 + 80 * R(), w: 16, h: 56, life: 1 + 0.6 * R(), col: abs(s) > 0.6 ? TEAM[1 + floor(R() * 4)] : FIRE[1 + floor(R() * 2)], a: 0.9, add: 0.25, drag: 1, rot: PI * R() * 2, turn: 3 * (R() - 0.5) }); }
    for (const r of rounds) if (abs(r.x - B.x) < half && abs(r.y - B.y) < 80) { r.dead = true; points(5); spark({ x: r.x, y: r.y, w: 40, life: 0.3, col: FIRE[1] }); }
    for (const e of foes) if (!e.dead && e.z < 60 && abs(e.x - B.x) < half + e.r && abs(e.y - B.y) < 80 && !e.swept) { e.swept = true; e.hp -= 60; e.flash = 1; if (e.hp <= 0) kill(e); }
    if (hunter.on && hunter.solid && abs(hunter.y - B.y) < 90 && !B.hit) { B.hit = true; hunter.hurt += 70; hunter.flash = 3; boom(hunter.x, hunter.y, 1.3, FIRE); play('boom'); }
    if (B.y < -160 && B.t > 2.1) { big = null; for (const e of foes) e.swept = false; } }
}
// Roofs as high as we are. Brushing along one only throws sparks; flying into its face costs a wingman.
function walls(dt) {
  if (S.kind !== 'city' || P.down) return; const scrape = (x, y) => { for (let i = 0; i < 2; i++) spark({ cell: fx.spark, x, y: y + R() * 16 - 8, vx: (P.x > x ? 1 : -1) * (60 + 160 * R()), vy: 120 + 200 * R(), w: 6, h: 26, life: 0.26, col: FIRE[i], aim: true }); shake = max(shake, 2); };
  const solid = (x0, x1, y0, y1) => { const r = 11; if (P.x < x0 - r || P.x > x1 + r || P.y < y0 - 15 || P.y > y1 + 15) return; const dl = P.x - (x0 - r), dr = x1 + r - P.x, side = min(dl, dr), face = y1 + 15 - P.y; if (side > 15 && face < 46 && !P.safe) { hurt(P.x, P.y - 14); } const to = dl < dr && x0 - r > 12 || x1 + r > W - 12 ? x0 - r : x1 + r; P.x += clamp(to - P.x, -700 * dt - 3, 700 * dt + 3); if (side < 15) scrape(dl < dr ? x0 : x1, P.y); };
  const i0 = floor(S.rowNow(P.y)); for (const i of [i0 - 1, i0, i0 + 1]) { const y = S.rowY(i); for (const b of S.rowAt(i).list) if (b.tall && abs(S.alt - b.h) < 60) solid(b.x0, b.x1, y - b.y1, y - b.y0); }
  for (const F of S.falls) if (F.angle > 0.95) { const y = S.yOf(F.at), a = F.x, b = F.x + F.side * F.long * sin(F.angle); solid(min(a, b), max(a, b), y - 58, y + 58); }
}

// ---- Drawing ----
const shadeOf = [0.02, 0.05, 0.12], HOT = rgb('#ffb066'), CORE = rgb('#fff0d0');
const frameOf = (list, bank, most) => { const n = list.length, u = clamp((bank / most + 1) / 2) * (n - 1); return list[round(u)]; };
function plane(i, x, y, z, bank, o = {}) {
  const s = S.sc(z), q = frameOf(sheet['bird' + i], bank, 54), px = S.X(x, s), py = S.Y(y, s), k = 0.41 * s * (o.k || 1), rot = bank * 0.0035 + (o.rot || 0), lean = cos(bank * PI / 180);
  if (o.burn !== 0) { const f = (o.burn || 1) * (0.9 + 0.2 * R()), L = 34 * f * s, sx = -sin(rot), cy = cos(rot); for (const e of [-1, 1]) { const ex = px + e * 2.7 * s * lean + sx * 27 * s, ey = py + 27 * s * cy; g.sprite(fx.bolt, ex + sx * L * 0.42, ey + L * 0.42, 7 * s, L, rot, HOT, 0.85, 1); g.sprite(fx.bolt, ex + sx * L * 0.25, ey + L * 0.25, 4 * s, L * 0.6, rot, CORE, 1, 1); } g.sprite(fx.glow, px + sx * 29 * s, py + 29 * s, 34 * s * f, 30 * s * f, 0, HOT, 0.5, 1); }
  g.sprite(q, px, py, q.w * k, q.h * k, rot, o.col || S.lit, o.a ?? 1);
  if (o.flash > 0) g.sprite(fx.glow, px, py - 26 * s, 34 * s, 26 * s, 0, TEAM[i], o.flash * 0.7, 1);
}
const vapour = q => { const L = q.trail; for (const s of [-1, 1]) for (let i = 0; i < L.length - 1; i++) { const a = clamp((L[i][2] - 16) / 30) * (1 - i / 12) * 0.55, b = clamp((L[i + 1][2] - 16) / 30) * (1 - (i + 1) / 12) * 0.55; if (a < 0.02) continue; const x = L[i][0] + s * 25 * cos(L[i][2] * 0.0175), x1 = L[i + 1][0] + s * 25 * cos(L[i + 1][2] * 0.0175), y = L[i][1] + 8, y1 = L[i + 1][1] + 8; g.face(fx.dot, [x - 0.9, y, 1, 0], [x + 0.9, y, 1, 0], [x1 + 1.4, y1, 1, 0], [x1 - 1.4, y1, 1, 0], WHITE, (a + b) / 2); } };
// The five as one: every feather a stroke of light, in the colours of the jet that carries that part of the wing.
function fireBird() {
  const B = big; if (!B) return; if (!B.gone) { const u = B.t / 0.42; g.sprite(fx.glow, P.x, P.y, 200 * u + 60, 200 * u + 60, 0, FIRE[1], 0.6 * u, 1); return; }
  const a = clamp((B.t - 0.38) * 7) * clamp((B.y + 190) / 90), u = clamp((B.t - 0.42) / 1.1), flap = mix(0.9, -0.28, ease(u * 1.5)) + 0.08 * sin(B.t * 9), k = mix(0.75, 1.12, ease(u * 2)); if (a <= 0) return;
  g.sprite(fx.glow, B.x, B.y, 460 * k, 300 * k, 0, FIRE[2], 0.4 * a, 0.7);
  for (let i = 0; i < 7; i++) { const v = (i - 3) / 3; g.sprite(fx.plume, B.x + v * 20 * k, B.y + (78 - abs(v) * 14) * k, 24 * k, 104 * k, PI - v * 0.42 + 0.05 * sin(B.t * 12 + i), i % 2 ? FIRE[1] : TEAM[0], 0.85 * a, 0.4); }
  for (const s of [-1, 1]) for (let r = 2; r >= 0; r--) { const n = [12, 10, 8][r]; for (let i = n - 1; i >= 0; i--) { const v = (i + 0.5) / n, span = (18 + 150 * v) * k, lift = flap * v * v * 92 - 26 * sin(v * 2.6), x = B.x + s * span * (1 - 0.16 * abs(flap) * v), y = B.y + (lift + 10 * r) * k, len = ([96, 66, 42][r] + 26 * v) * k, rot = PI - s * (0.1 + 0.9 * v * v + flap * 0.25) + 0.04 * sin(B.t * 15 + i), col = r === 0 ? v > 0.78 ? TEAM[s < 0 ? 1 : 2] : v > 0.52 ? TEAM[s < 0 ? 3 : 4] : TEAM[0] : r === 1 ? FIRE[2] : FIRE[1]; g.sprite(fx.plume, x, y + len * 0.4, 22 * k, len, rot, col, 0.8 * a, r === 0 ? 0.25 : 0.55); } }
  for (let i = 0; i < 9; i++) { const v = i / 8 - 0.5; g.sprite(fx.plume, B.x + v * 44 * k, B.y + (26 - abs(v) * 34) * k, 24 * k, 78 * k, PI - v * 0.7, i % 2 ? TEAM[0] : FIRE[2], 0.9 * a, 0.25); } g.sprite(fx.bolt, B.x, B.y - 6 * k, 46 * k, 156 * k, 0, TEAM[0], a, 0.3); g.sprite(fx.bolt, B.x, B.y - 24 * k, 26 * k, 104 * k, 0, FIRE[1], a, 0.6); g.sprite(fx.glow, B.x, B.y - 58 * k, 44 * k, 44 * k, 0, FIRE[0], a, 1);
}
const GUNS = ['#ff3b30', '#7a4dff', '#ff9d00', '#ff74b8', '#0a6bff'].map(rgb), MY = { bolt: [7, 38, 'bolt', 0.8], lance: [13, 66, 'bolt', 0.95], eye: [15, 15, 'glow', 1], wave: [66, 26, 'crescent', 0.6], dart: [5, 26, 'bolt', 0.9] };
function beast(h) {
  const s = S.sc(h.z), q = frameOf(sheet.hunter, h.bank, 40), px = S.X(h.x, s), py = S.Y(h.y, s), k = h.size / 300 * s, c = cos(h.rot), d = sin(h.rot), P1 = (a, b) => [px + (a * c - b * d) * k, py + (a * d + b * c) * k];
  for (const e of [-1, 1]) { const [x, y] = P1(e * 20, 118), L = 150 * h.heat * k * (0.9 + 0.2 * R()), [x2, y2] = P1(e * 20, 118 + 60 * h.heat); g.sprite(fx.glow, x, y, 90 * k, 90 * k, 0, VIOLET[2], 0.7 * h.heat, 1); g.sprite(fx.bolt, x2, y2, 26 * k, L, h.rot, VIOLET[2], 0.9, 1); g.sprite(fx.bolt, x2, y2, 12 * k, L * 0.7, h.rot, VIOLET[1], 1, 1); }
  const f = S.haze ? [...S.haze, h.z > 0 ? 1 - exp(-h.z / 1700) : 0] : undefined; g.sprite(q, px, py, q.w * k, q.h * k, h.rot, WHITE, h.a ?? 1, 0, f); if (h.flash > 0) g.sprite(q, px, py, q.w * k, q.h * k, h.rot, VIOLET[1], min(0.75, h.flash * 0.45), 1);
  const [ex, ey] = P1(0, -62), e = 0.7 + 0.3 * sin(clock * 6) + h.glow; g.sprite(fx.glow, ex, ey, (80 + 110 * h.glow) * k, (80 + 110 * h.glow) * k, 0, VIOLET[3], min(1, e), 1); if (h.glow > 0.3) g.sprite(fx.flare, ex, ey, 150 * h.glow * k, 150 * h.glow * k, clock * 2, WHITE, h.glow * 0.8, 1);
}
const clip = (cell, x, y, w, h, B, col, a, add) => { const l = max(x - w / 2, B[0]), r = min(x + w / 2, B[2]), t = max(y - h / 2, B[1]), b = min(y + h / 2, B[3]); if (r <= l || b <= t) return; g.face(cell, [l, t, 1, 0], [r, t, 1, 0], [r, b, 1, 0], [l, b, 1, 0], col, a, undefined, [(l - x) / w + 0.5, (t - y) / h + 0.5, (r - x) / w + 0.5, (b - y) / h + 0.5], add); };
// What the canopy mirrors show: the street running away behind us, and sometimes what follows.
function mirror(side) {
  const u = ease(mirrors.u), w = 116, h = 52, x = side < 0 ? 62 - (1 - u) * 130 : W - 62 + (1 - u) * 130, y = 38, B = [x - w / 2 + 6, y - h / 2 + 5, x + w / 2 - 6, y + h / 2 - 7], my = y - 5; if (u < 0.02) return; const hz = S.haze;
  clip(fx.dot, x, y, w, h, B, blend(hz, [0.35, 0.6, 0.85], 0.45), 1); clip(fx.dot, x, y + h / 2, w, h * 0.9, B, blend(hz, [0.2, 0.27, 0.35], 0.72), 1);
  for (let i = 0; i < 12; i++) { const v = (i / 12 + clock * 0.16) % 1, q = (1 - v) ** 2.2, n = noise(i * 3 + 1), sx = i % 2 ? 1 : -1, k = 0.1 + q * 1.6, far1 = blend(hz, [0.85, 0.9, 0.95], min(1, 0.2 + q * 1.6)); clip(art.wall[i % 6], x + sx * (9 + 62 * q + 15 * k), my + 2 - 9 * k * (0.6 + n), 30 * k, (34 + 40 * n) * k, B, far1, 1); }
  clip(fx.dot, x, my + 3, 9, 1.5, B, WHITE, 0.5);
  if (mirrors.side === side && mirrors.near > 0) { const v = mirrors.near, k = 0.16 + 0.84 * v * v, q = sheet.face[round(1 + clamp(sin(clock * 2.4) * 1.2, -1, 1))]; clip(fx.glow, x, my + 4, 120 * k, 90 * k, B, VIOLET[3], 0.5 + 0.3 * sin(clock * 9), 1); clip(q, x + 9 * sin(clock * 3) * (1 - v), my + 3, q.w * 0.5 * k, q.h * 0.5 * k, B, WHITE, 1); }
  g.sprite(fx.glassframe, x, y, w, h, 0, WHITE, 1); if (mirrors.side === side && mirrors.near > 0) g.sprite(fx.glassframe, x, y, w, h, 0, [1, 0.25, 0.4], 0.45 + 0.35 * sin(clock * 9), 1);
}
function draw() {
  const q = calm ? 0 : shake; S.shakeX = q * (R() - 0.5); S.shakeY = q * (R() - 0.5); S.haze = S.light(); g.begin(...S.haze); S.under(clock);
  const k = S.kind === 'city' ? 0.3 : S.alt < 400 ? 0.34 * clamp(1 - (S.alt - 40) / 360) : 0.12, sz = S.kind === 'city' ? 210 : min(S.alt - 6, 300);
  if (k > 0.02) { for (const m of [P, ...mates]) { const c = frameOf(sheet['bird' + (m.i || 0)], m.bank, 54); if (m.state !== 'off') S.item(c, m.x + 22, m.y + 30, sz, c.w * 0.43, c.h * 0.43, 0, shadeOf, k); } if (hunter.on && hunter.z > -60 && hunter.z < sz) { const c = frameOf(sheet.hunter, hunter.bank, 40); S.item(c, hunter.x + 26, hunter.y + 36, sz, c.w * hunter.size / 300, c.h * hunter.size / 300, hunter.rot, shadeOf, k); } }
  level.paint?.(game, g, fx, T); for (const m of mates) if (m.state === 'off' && m.t < 6) plane(m.i, m.x, m.y, m.z, m.bank, { burn: 0.25, a: clamp(6 - m.t) }); if (hunter.on && hunter.z >= 0) beast(hunter);
  for (const e of foes) { const s = S.sc(e.z), L = sheet[e.type], c = e.type === 'crown' ? L[floor(clock * 14) % 6] : e.type === 'drone' ? L[floor(1 + clamp(e.bank / 20, -1, 1) + 0.5)] : frameOf(L, e.bank, e.type === 'ray' ? 16 : 50), x = S.X(e.x, s), y = S.Y(e.y, s), z = 0.43 * e.k * s; if (e.type !== 'drone') g.sprite(fx.glow, x, y, e.r * 4.4, e.r * 4.4, 0, VIOLET[2], 0.3, 1); g.sprite(c, x, y, c.w * z, c.h * z, e.rot, S.lit); if (e.flash > 0) g.sprite(c, x, y, c.w * z, c.h * z, e.rot, WHITE, e.flash * 0.7, 1); if (e.glow > 0) g.sprite(fx.glow, x, y + e.r * 0.3, 90 * e.glow, 90 * e.glow, 0, VIOLET[3], e.glow, 1); }
  for (const s of shots) { const [w, h, c, a] = MY[s.kind], rot = s.kind === 'wave' ? 0 : atan2(s.vx, -s.vy); const col = GUNS[s.who], v = a * (s.kind === 'wave' ? clamp(1.5 - s.t) : 1); g.sprite(fx[c], s.x, s.y, w * 1.25, h, rot, col, v, 0.15); if (s.kind !== 'wave') g.sprite(fx[c], s.x, s.y, w * 0.55, h * 0.8, rot, WHITE, v * 0.9, 0.5); if (s.kind === 'eye') g.sprite(fx.disc, s.x, s.y, 5, 5, 0, WHITE, 0.9); }
  for (const q of picks) if (q.wait <= 0) { const p = 1 + 0.12 * sin(clock * 5), c = TEAM[q.i]; g.sprite(fx.glow, q.x, q.y, 110 * p, 110 * p, 0, c, 0.6, 1); g.sprite(fx.ring, q.x, q.y, 62 * p, 62 * p, 0, c, 0.9, 1); g.sprite(fx.plume, q.x, q.y, 19, 62, 0.5 * sin(q.t * 2.2), shadeOf, 0.5); g.sprite(fx.plume, q.x, q.y, 16, 56, 0.5 * sin(q.t * 2.2), c, 1); }
  for (const m of [...mates].reverse()) if (m.state !== 'off') { vapour(m); plane(m.i, m.x, m.y, 0, m.bank, { burn: 0.85 + 0.3 * tight, flash: m.flash }); }
  vapour(P); const blinkOn = P.safe > 0 && tally.hits > 0 && !big && floor(clock * 7) % 2; plane(0, P.x, P.y, P.down * 130, P.down ? 54 * sin(P.bank * PI / 180) : P.bank, { rot: P.down ? P.down * 3 : 0, burn: P.down ? 0.2 : 1.1 + clamp(-P.vy / 500, -0.4, 0.5) + (S.boost || 0), a: blinkOn ? 0.55 : 1 });
  for (const p of parts) { if (p.wait > 0) continue; const u = p.t / p.life, s = S.sc(p.z), w = p.w * s, h = (p.h || p.w * p.cell.h / p.cell.w) * s; g.sprite(p.cell, S.X(p.x, s), S.Y(p.y, s), w, h, p.aim ? atan2(p.vx, -p.vy) : p.rot, p.col, p.a * (u < 0.15 && !p.add ? u / 0.15 : 1) * (1 - u) ** (p.add ? 1 : 1.3), p.add); }
  fireBird(); S.over(); let closest = 99;
  for (const r of rounds) { const grow = min(1, 0.35 + r.t * 5); closest = min(closest, hypot(r.x - P.x, r.y - P.y)); if (r.kind === 'spine') g.sprite(fx.spine, r.x, r.y, 15, 42 * grow, atan2(r.vx, -r.vy)); else { const z = (r.r * 2 + 11) * grow; g.sprite(fx.orb, r.x, r.y, z, z); } }
  show = mix(show, closest < 105 && !P.down && mode === 'play' ? 1 : 0, 0.12); if (show > 0.03) { g.sprite(fx.glow, P.x, P.y, 30, 30, 0, [0.3, 0.9, 1], show * 0.7, 1); g.sprite(fx.heart, P.x, P.y, 12, 12, 0, WHITE, show); }
  if (hunter.on && hunter.z < 0) { const s = S.sc(hunter.z); g.sprite(fx.glow, S.X(hunter.x, s), S.Y(hunter.y, s) + 60, 900, 900, 0, [0, 0, 0.05], 0.4 * clamp(-hunter.z / 120), 0); beast(hunter); }
  if (mirrors.u > 0.01) { mirror(-1); mirror(1); } g.flush();
  deck.draw({ charge: big && !big.gone ? 1 : charge, ready: charge >= 1, press: keyDown, kts: clamp(0.12 + S.speed / 360 - (P.down ? 0.5 : 0) + 0.03 * sin(clock * 5) + clamp(-P.vy / 2400, -0.1, 0.12)), lamps, blink: lamps.map((v, i) => i > 0 && picks.some(q => q.i === i && q.wait <= 0)), score, links: links(), t: clock });
}

// ---- The loop ----
let before = 0, keyDown = false, meter = []; const fast = +query.get('fast') || 1;
function tick(now) {
  requestAnimationFrame(tick); const real = min(0.1, (now - before) / 1000); before = now; if (game.frozen) { draw(); return; } if (mode === 'pause' || document.hidden) return;
  if (real > 0) { meter.push(real); if (meter.length > 90) { const s = meter.sort((a, b) => a - b)[60]; meter = []; if (s > 0.021 && sharp > 1.1 && !query.has('sharp')) { sharp = max(1, sharp * 0.8); fit(); } } }
  // One step for each picture, as long as the picture took, so that a 90 Hz screen moves as evenly as a 60 Hz one.
  const n = max(1, ceil(real * fast * 60 - 0.25)), h = real * fast / n; for (let i = 0; i < n; i++) { const k = freeze > 0 ? 0.06 : slow > 0 ? 0.35 : 1; freeze = max(0, freeze - h); slow = max(0, slow - h); shake = max(0, shake - h * (8 + shake * 5)); if (bot) bot(h); step(h * k); }
  if (radioT > 0 && (radioT -= real * fast) <= 0) $('#radio').classList.remove('on'); draw();
}
function begin(from = 0, kept = 0) {
  part = from; mode = 'play'; foes = []; shots = []; rounds = []; parts = []; picks = []; big = null; Object.assign(hunter, { on: false, solid: false, hurt: 0, glow: 0, rot: 0, z: 0, heat: 1, a: 1 }); Object.assign(mirrors, { u: 0, side: 0, near: 0 }); Object.assign(P, { x: 206, y: H * 0.66, tx: 206, ty: H * 0.66, vx: 0, vy: 0, bank: 0, safe: 1.5, down: 0, heat: 1, trail: [] });
  score = kept; T = query.has('t') && !retry ? +query.get('t') : level.parts[from]; if (T > level.parts[from]) for (let i = level.parts.length - 1; i >= 0; i--) if (level.parts[i] <= T) { part = i; break; } retry++; tally = fresh(); charge = from ? 0.7 : 0.3; wasReady = false; lamps = [0, 0, 0, 0, 0].map(() => from ? 1 : 0); freeze = slow = shake = 0;
  level.reset(S, T, game); mates.forEach(m => Object.assign(m, { state: 'on', x: 206 + SLOT[m.i][0], y: T < level.joined ? H + 60 + 50 * m.i : P.y + SLOT[m.i][1], z: 0, t: 0, trail: [], bank: 0 })); finger = null; $('#title').hidden = true; if ($('#panel').open) $('#panel').close(); stage.dataset.mode = 'play'; $('#radio').classList.remove('on'); music(T > 58 ? 'storm' : 'music'); if (T > 58) music('music');
}
// ---- Panels: the cabinet's terminal, as in the other games ----
const panel = $('#panel'), ask = (title, html, buttons) => { panel.innerHTML = `<h2 id="panel-title">${title}</h2>${html}`; for (const [label, f, gold] of buttons) { const b = document.createElement('button'); b.textContent = label; if (gold) b.className = 'primary'; b.onclick = f; panel.append(b); } if (!panel.open) panel.showModal(); panel.querySelector('.primary')?.focus(); };
const HELP = `<p>Drag anywhere and the jet flies just above your finger. It shoots by itself. Arrows or WASD work too.</p><p>The big red button, or Space, locks all five into <b>one bird</b> that sweeps the sky. Near misses charge it faster.</p><p>The lamps are your wingmen. A hit drives one off. Catch the <b>feather</b> in their colour and they come back. Your score is multiplied by the lamps that are lit.</p><p>Brushing a roof only throws sparks. Flying into one is a hit.</p>`;
function pause() { if (mode !== 'play' || P.down) return; mode = 'pause'; hold(true); finger = null; ask('Paused', HELP, [['Resume', resume, true], ['Start over', () => { hold(false); begin(0); }]]); }
function resume() { panel.close(); hold(false); mode = 'play'; before = performance.now(); }
const row1 = L => `<p class="lamps" role="img" aria-label="${L} of 5 home">${NAMES.map((n, i) => `<i class="${i === 0 || mates[i - 1].state !== 'off' ? 'on' : ''}" style="--c:rgb(${TEAM[i].map(v => round(v * 255))})">${n}</i>`).join('')}</p>`;
function lost() { mode = 'over'; const back = part, kept = round(score * 0.5 / 10) * 10; ask('Jet lost', '<p>All five lamps are dark. Your wingmen are waiting where this stretch began, and you keep half the score.</p>', [['Fly on from here', () => begin(back, kept), true], ['Start over', () => begin(0)]]); }
function finish() {
  mode = 'over'; const home = links(), off = min(100, round(hunter.hurt / level.tough * 100)), bonus = home * 1000 + off * 20; score += bonus; const first = !save.best, best = score > (save.best || 0); if (best && !bot) { save.best = score; keep(); }
  ask(home === 5 ? 'Five went up, five came home' : home === 1 ? 'You made it, alone' : `${['', '', 'Two', 'Three', 'Four'][home]} came home`, `${row1(home)}<p class="total">${score.toLocaleString('en')}</p><p class="facts"><span>Near misses <b>${tally.near}</b></span><span>Hits taken <b>${tally.hits}</b></span><span>Wingmen brought back <b>${tally.back}</b></span><span>Damage to the attacker <b>${off}%</b></span><span>${best ? first ? 'First flight on record' : 'New best' : `Best <b>${save.best.toLocaleString('en')}</b>`}</span></p><p>It climbed into the storm. It isn't finished with you.</p>`, [['Play again', () => begin(0), true], ['Title', home1]]);
}
function home1() { if (panel.open) panel.close(); mode = 'title'; begin(1); mode = 'title'; T = 20; stage.dataset.mode = 'title'; $('#title').hidden = false; $('#best').textContent = save.best ? 'Best ' + save.best.toLocaleString('en') : ''; music('music'); }

// ---- Hands ----
const at = e => { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / unit, (e.clientY - r.top) / unit]; }, LIFT = 74;
stage.addEventListener('pointerdown', e => { if (e.target.closest('button,dialog')) return; wake(); if (mode !== 'play') return; if (finger && finger.id !== e.pointerId) { lockOn(); return; } const [x, y] = at(e), up = e.pointerType === 'mouse' ? 0 : LIFT; finger = { id: e.pointerId, up, x, y: y - up }; try { stage.setPointerCapture(e.pointerId); } catch { /* a made-up pointer */ } });
stage.addEventListener('pointermove', e => { if (finger?.id !== e.pointerId) return; const [x, y] = at(e); finger.x = x; finger.y = y - finger.up; });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) stage.addEventListener(n, e => { if (finger?.id === e.pointerId) finger = null; });
const form = $('#form'); form.addEventListener('pointerdown', e => { e.preventDefault(); wake(); keyDown = true; lockOn(); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) form.addEventListener(n, () => { keyDown = false; }); form.addEventListener('click', e => { if (e.detail === 0) lockOn(); });
const held = new Set(), MOVES = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] }, lean = () => { steer = { x: 0, y: 0 }; for (const k of held) { steer.x += MOVES[k][0]; steer.y += MOVES[k][1]; } steer.x = sign(steer.x); steer.y = sign(steer.y); };
addEventListener('keydown', e => { if (panel.open) return; if (MOVES[e.code]) { held.add(e.code); lean(); wake(); e.preventDefault(); } else if (e.code === 'Space') { if (mode === 'play') { e.preventDefault(); wake(); if (!e.repeat) { keyDown = true; lockOn(); } } } else if (e.code === 'KeyP' || e.code === 'Escape') { e.preventDefault(); pause(); } });
addEventListener('keyup', e => { held.delete(e.code); lean(); if (e.code === 'Space') keyDown = false; }); addEventListener('blur', () => { held.clear(); lean(); pause(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }); addEventListener('resize', () => { fit(); P.ty = min(P.ty, H - DECK - 26); });
panel.addEventListener('cancel', e => { e.preventDefault(); if (mode === 'pause') resume(); }); $('#pause').onclick = pause; $('#start').onclick = () => { wake(); begin(0); }; $('#how').onclick = () => ask('How to fly', HELP, [['Got it', () => panel.close(), true]]); $('#sound').onclick = e => { save.quiet = !save.quiet; keep(); mute(save.quiet); e.currentTarget.setAttribute('aria-pressed', !save.quiet); }; mute(!!save.quiet); $('#sound').setAttribute('aria-pressed', !save.quiet); document.addEventListener('sound-found', () => { $('#sound').hidden = !any(); });
document.addEventListener('contextmenu', e => e.preventDefault());

// ?bot flies by itself, for testing: it looks at a few dozen places around the jet and goes where the least is coming.
// ?bot=8 makes up its mind only eight times in a while, as a hand does that is new to the game.
let wait = 0; const bot = !query.has('bot') ? null : () => { if (mode !== 'play' || wait-- > 0) return; wait = +query.get('bot') || 0; if (charge >= 1 && (foes.length > 4 || rounds.length > 14 || hunter.solid && hunter.y > 60)) lockOn(); let best = 1e9, to = [P.x, P.y]; const want = foes.filter(e => e.y > 0 && e.z < 30).sort((a, b) => b.y - a.y)[0], gx = picks.find(q => q.wait <= 0 && q.y > 60)?.x ?? (hunter.solid ? hunter.x : want?.x ?? 206), pick = picks.find(q => q.wait <= 0 && q.y > 200); for (let i = -5; i <= 5; i++) for (let j = -2; j <= 2; j++) { const x = clamp(P.x + i * 20, 20, W - 20), y = clamp(P.y + j * 22, H * 0.4, H - DECK - 30); let d = abs(x - gx) * 0.02 + abs(y - (pick ? pick.y : H * 0.7)) * 0.012 + (abs(i) + abs(j)) * 0.05; for (const r of rounds) for (const s of [0.05, 0.18, 0.34, 0.5]) { const q = hypot(r.x + r.vx * s - x, r.y + r.vy * s - y); if (q < 30) d += (30 - q) * (0.55 - s * 0.6); } for (const e of foes) { const q = hypot(e.x - x, e.y - y); if (q < e.r + 34) d += (e.r + 34 - q) * 0.5; } d += level.danger?.(game, x, y) || 0; if (S.kind === 'city') for (const a of [0, 60, 130, 210]) { const k = floor(S.rowNow(y - a)); for (const b of S.rowAt(k).list) if (b.tall && x > b.x0 - 20 && x < b.x1 + 20) d += 14 - a * 0.03; for (const F of S.falls) { const fy = S.yOf(F.at), q = F.x + F.side * F.long; if (abs(fy - (y - a)) < 90 && fy < y + 90 && x > min(F.x, q) - 24 && x < max(F.x, q) + 24) d += 12; } } if (d < best) { best = d; to = [x, y]; } } const k = wait ? 1 : 0.3; P.tx = mix(P.tx, to[0], k); P.ty = mix(P.ty, to[1], k); };

const game = { S, P, hunter, mirrors, mates, foe, fan, ring, theirs, toUs, boom, spark, puff, radio, play, music, hurt, points, finish, fx, VIOLET, FIRE, W, calm, lockOn, R, get H() { return H; }, get T() { return T; }, get charge() { return charge; }, set charge(v) { charge = v; }, get foes() { return foes; }, get rounds() { return rounds; }, clear() { for (const r of rounds) r.dead = true; }, quake(v) { shake = max(shake, v); }, stop(v) { freeze = max(freeze, v); }, call() { $('#form').classList.add('call'); } };
fit(); if (query.has('bot') || query.has('test')) window.game = Object.defineProperties(game, Object.getOwnPropertyDescriptors({ get mode() { return mode; }, get score() { return score; }, get tally() { return tally; }, get links() { return links(); }, draw, step(t) { for (let i = 0; i < t * 60; i++) { if (bot) bot(); step(1 / 60); } }, set pauseLoop(v) { if (v) mode = 'pause'; }, set setMode(v) { mode = v; }, get sharp() { return sharp; }, get parts() { return parts.length; } }));
if (query.has('part') || query.has('t')) begin(clamp((+query.get('part') || 1) - 1, 0, level.parts.length - 1)); else home1();
$('#title').classList.add('in'); requestAnimationFrame(t => { before = t; requestAnimationFrame(tick); });
