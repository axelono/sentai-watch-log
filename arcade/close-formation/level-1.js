// Level 1: up through the morning cloud, five in formation; then something tears the sky, and the only way out is down.
// Everything hangs on one clock T, so the level can be joined anywhere (?t= in seconds, ?part=1 to 4).
import { clamp, mix, ease, W, D, DEEP } from './world.js';
import { rgb } from './gl.js';
const { sin, cos, PI, min, max, abs, floor, atan2, hypot, round } = Math;
const TEAR = 55, OVER = 58.6, UNDER = 62.4, CITY = 70, TOWER1 = 94, TOWER2 = 99.8, PLAZA = 107, STAND = 110.5, LEAVE = 126.5, END = 132;
const up = (t, a, b) => ease((t - a) / (b - a)), PINK = rgb('#ff4f8e'), LILAC = rgb('#c690ff');
// Ground speed: brakes come on for the two falling towers.
const speedAt = t => mix(0, 330, up(t, 0.4, 2.6)) - 150 * up(t, 4, 11) + 90 * up(t, 64, 69) - 95 * (up(t, TOWER1 - 0.6, TOWER1 + 0.4) - up(t, TOWER1 + 2.6, TOWER1 + 3.6)) - 95 * (up(t, TOWER2 - 0.6, TOWER2 + 0.4) - up(t, TOWER2 + 2.6, TOWER2 + 3.6)) - 60 * up(t, PLAZA, STAND) + 90 * up(t, LEAVE + 1, END);
const altAt = t => t < UNDER ? 26 + 1474 * up(t, 2.2, 13.5) : 1500 - 880 * up(t, UNDER, CITY) + 900 * up(t, LEAVE - 0.5, END + 1);
const DIST = (() => { const L = new Float32Array(60 * 400); let d = 0; for (let i = 0; i < L.length; i++) { L[i] = d; d += speedAt(i / 60) / 60; } return t => L[clamp(round(t * 60), 0, L.length - 1)]; })();

// ---- How things fly ----
const sway = (amp, f, vy, x0) => (e, dt) => { const o = e.x; e.y += vy * dt; e.x = x0 + amp * sin(e.t * f); e.bank = clamp((e.x - o) / dt * 0.16, -20, 20); };
const dash = (path, sec) => (e, dt) => { const u = e.t / sec; if (u >= 1) { e.dead = true; return; } const [a, b, c, d] = path, v = 1 - u, ox = e.x, oy = e.y; e.x = v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0]; e.y = v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1]; const r = atan2(e.y - oy, e.x - ox) - PI / 2; e.rot = r; e.bank = clamp((e.x - ox) / dt * 0.22, -50, 50); };
const shooter = (G, every, first, n, spread, v) => { let w = first; return (e, dt) => { w -= dt; e.glow = clamp(1 - w / 0.45); if (w <= 0) { w = every; if (e.y > 20 && e.y < G.H * 0.58) G.fan(e.x, e.y + e.r * 0.4, n, spread, v); } }; };
const both = (...f) => (e, dt) => f.forEach(q => q(e, dt));

// ---- Part 1 and 2: practice, and then something that isn't ---- [time, what happens]
const SKY = [
  [3.2, G => G.radio(0, 'Drag to fly. The guns look after themselves.', 4.5)],
  [8.2, G => { for (let i = 0; i < 5; i++) G.foe('drone', 206, -40 - abs(i - 2) * 34, sway(40, 1.1, 92, 206 + (i - 2) * 62)); G.radio(3, 'Practice drones. Warm up on those.'); }],
  [12.6, G => { for (let i = 0; i < 6; i++) G.foe('drone', 0, -40 - i * 44, sway(70, 1.5, 105, 110)); for (let i = 0; i < 6; i++) G.foe('drone', 0, -62 - i * 44, sway(-70, 1.5, 105, 302)); }],
  [17.5, G => { for (let i = 0; i < 4; i++) G.foe('drone', 0, -40 - (i % 2) * 50, both(sway(26, 1.3, 64, 76 + i * 87), shooter(G, 2.1, 1.3 + i * 0.35, 1, 0, 112))); G.radio(4, 'These ones shoot paint. Don\'t get any on you.'); }],
  [23.2, G => { G.charge = 1; G.call(); G.radio(0, 'Close formation! Hit the red button.', 6); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) G.foe('drone', 0, -40 - j * 50, both(sway(20, 1.2, 62, 56 + i * 60), i === j + 1 ? shooter(G, 2.6, 2.4 + j * 0.3, 3, 0.5, 105) : () => 0)); }],
  [30.5, G => { G.radio(2, 'Lead, that one isn\'t ours.', 3.5); crack(G, 300, 150); }],
  [31.4, G => thorns(G, 300, 150, -1, 6)], [34.4, G => { crack(G, 110, 120); }], [35.2, G => thorns(G, 110, 120, 1, 6)],
  [38.2, G => { for (const s of [-1, 1]) G.foe('crown', 206 + s * 105, -50, crowned(G, 206 + s * 105, 130, 5.5, s)); }],
  [41.5, G => { for (let i = 0; i < 5; i++) G.foe('thorn', -30, 200, both(dash([[-30, 120], [160, 60], [250, 330], [450, 260]], 3.4), shooter(G, 9, 1.2, 2, 0.3, 128)), { t: -i * 0.28 }); }],
  [44.2, G => { for (let i = 0; i < 5; i++) G.foe('thorn', 440, 200, both(dash([[442, 120], [250, 60], [160, 330], [-40, 260]], 3.4), shooter(G, 9, 1.2, 2, 0.3, 128)), { t: -i * 0.28 }); }],
  [46.4, G => { G.radio(1, 'Big one, dead ahead.'); G.foe('ray', 206, -80, maw(G)); }],
  [49.5, G => { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) G.foe('thorn', 206 + s * 190, -40, dash([[206 + s * 190, -40], [206 + s * 190, 200], [206 + s * 60, 300], [206 + s * 230, 460]], 3.6), { t: -i * 0.35 }); }],
  [26.6, G => { for (let i = 0; i < 4; i++) G.foe('drone', 0, -40 - i * 60, both(sway(120, 1.1, 95, 206), shooter(G, 2.4, 1.1, 1, 0, 118))); }],
  [51.2, G => { G.radio(3, 'More behind it!'); thorns(G, 60, 60, 1, 5); thorns(G, 352, 60, -1, 5); }]
];
const cracks = [];
function crack(G, x, y, w = 150) { cracks.push({ x, y, w, t: 0, life: 4.2 }); for (let i = 0; i < 12; i++) G.spark({ x: x + (G.R() - 0.5) * w, y, vx: (G.R() - 0.5) * 200, vy: 60 + 100 * G.R(), w: 30, life: 0.5, col: LILAC }); G.quake(3); }
const thorns = (G, x, y, s, n) => { for (let i = 0; i < n; i++) G.foe('thorn', x, y, both(dash([[x, y], [x + s * 190, y + 40], [x + s * 200, y + 330], [x - s * 160, y + 620]], 3.5), shooter(G, 1.5, 0.9 + (i % 2) * 0.35, 1, 0, 130)), { t: -i * 0.3 }); };
const crowned = (G, x, y, stay, s) => { let w = 1.4, k = 0; return (e, dt) => { const inn = ease(e.t / 1.2), out = Math.max(0, e.t - stay); e.x = x + 16 * sin(e.t * 1.4) * s; e.y = mix(-50, y, inn) - out * out * 90; w -= dt; e.glow = clamp(1 - w / 0.5); if (w <= 0 && out === 0) { w = 1.35; G.ring(e.x, e.y, 9, 98, k++ * 0.35); } }; };
const maw = G => { let w = 1.6, k = 0; return (e, dt) => { const out = max(0, e.t - 8.2); e.x = 206 + 70 * sin(e.t * 0.8); e.bank = 14 * cos(e.t * 0.8); e.y = mix(-90, 130, ease(e.t / 1.5)) - out * out * 120; w -= dt; e.glow = clamp(1 - w / 0.6); if (w <= 0 && !out) { k++; w = 1.25; if (k % 3) G.fan(e.x, e.y + 30, 5, 1.1, 122); else for (const s of [-1, 1]) for (let i = 0; i < 4; i++) G.theirs(e.x + s * 46, e.y + 10, PI / 2 + s * (0.1 + i * 0.2), 92 + i * 12); } }; };

// ---- Part 3: the city, with it behind us ---- [time, side] : it shows in that mirror, then charges up that side of the street
const LUNGES = [[72.4, -1], [77.6, 1], [82.3, -1], [87.2, 1]], LOOK = 2, RUSH = 0.62;
const wayX = (S, y, side) => { const [l, r] = S.way(y), w = min(0.27, 52 / (r - l)); return side < 0 ? mix(l, r, w) : mix(r, l, w); };
function lunge(G, t, dt, t0, side) {
  const { S, hunter: h, mirrors: m } = G, u = t - t0; if (u < 0 || u > LOOK + RUSH + 3) return false;
  if (u < LOOK) { m.side = side; m.near = clamp(u / LOOK); if (u - dt <= 0) { G.play('warning'); G.radio(u && t0 < 73 ? 0 : null, t0 < 73 ? 'It\'s behind us! Watch the mirrors.' : side < 0 ? 'Left mirror!' : 'Right mirror!', 2.4); } h.on = false; return true; }
  const a = u - LOOK; m.near = 0;
  if (a < RUSH) { if (!h.on) { h.on = true; G.play('lunge'); G.quake(7); } const q = a / RUSH; h.y = mix(G.H + 90, 105, 1 - (1 - q) ** 1.7); h.x = wayX(S, max(60, h.y), side); h.z = 0; h.rot = 0; h.heat = 1.7; h.bank = 0; h.solid = true; h.glow = 0; if (abs(h.x - G.P.x) < 48 && abs(h.y - G.P.y) < 70) G.hurt(h.x, h.y); for (const r of G.rounds) if (abs(r.x - h.x) < 50 && abs(r.y - h.y) < 60) r.dead = true; for (let i = 0; i < 3; i++) G.spark({ cell: G.fx.spark, x: h.x + (G.R() - 0.5) * 90, y: h.y + 70, vy: 420, vx: 0, w: 8, h: 60, life: 0.4, col: LILAC, aim: true }); return true; }
  const b = a - RUSH; // it hangs ahead of us for a moment, its back to our guns, and throws a handful behind it
  h.x = mix(h.x, 206 + side * -30 + 50 * sin(b * 2), dt * 2.2); h.y = 105 + 14 * sin(b * 3); h.heat = 0.7; h.bank = clamp(-side * 30 * cos(b * 2), -40, 40); h.glow = b < 1.1 ? clamp(b / 0.9) : 0; if (b >= 1.1 && b - dt < 1.1) G.fan(h.x, h.y + 40, t0 > 80 ? 7 : 5, 1.25, 128);
  if (b > 1.9) { const q = (b - 1.9) / 0.48; h.z = 700 * q * q; h.y = 105 - 60 * q; h.solid = q < 0.4; if (q > 0.96) h.on = false; } return true;
}
// It cuts a tower's head off and the tower comes down across the street. from: the side it falls from.
function topple(G, t, dt, t0, F) {
  const { S, hunter: h } = G, u = t - t0; if (u < -1.6 || u > 6) return false;
  if (u < 0) { const q = clamp((u + 1.6) / 1.6); if (u - dt <= -1.6) { h.on = true; G.play('lunge'); G.radio(F.side > 0 ? 1 : 4, F.side > 0 ? 'It\'s cutting the tower! Go right!' : 'Again! Left side, left side!', 3.4); } h.solid = false; h.z = 0; h.heat = 1.6; h.x = mix(F.side > 0 ? 70 : 342, F.x + F.side * 30, ease(q)); h.y = mix(G.H + 100, S.yOf(F.at) + 20, ease(q)); h.bank = -F.side * 40 * ease(q); h.rot = -F.side * 0.7 * q; if (abs(h.x - G.P.x) < 40 && abs(h.y - G.P.y) < 60 && q > 0.1) G.hurt(h.x, h.y); return true; }
  const y = S.yOf(F.at);
  if (u - dt <= 0) { F.cut = true; G.stop(0.07); G.quake(9); G.play('boom'); for (let i = 0; i < 16; i++) G.spark({ cell: G.fx.spark, x: F.x - F.side * 84 * G.R(), y: y + 60 * (G.R() - 0.5), vx: F.side * (200 + 300 * G.R()), vy: 200 * (G.R() - 0.5), w: 9, h: 60, life: 0.5, col: i % 2 ? LILAC : G.FIRE[1], aim: true }); }
  if (u < 1) { h.y -= 420 * dt; h.x += F.side * 260 * dt; h.rot = F.side * 0.5; h.z = 900 * u * u; if (u > 0.92) h.on = false; } else h.on = false;
  const a = PI / 2 * clamp((u / 1.75) ** 2.4); if (a < 1.5 && G.R() < 0.6) G.puff(F.x + F.side * 20 * G.R(), y + 50 * (G.R() - 0.5), rgb('#b9a99a'), 34); if (F.angle < 1.5 && a >= 1.5) { G.quake(13); G.stop(0.05); G.play('boom', 0.8); for (let i = 0; i < 22; i++) G.puff(F.x + F.side * F.long * G.R(), y + 130 * (G.R() - 0.5), rgb(i % 2 ? '#c9b8a6' : '#8f8378'), 40 + 30 * G.R(), { vx: F.side * 90 * G.R(), life: 1.5 }); } F.angle = a; return true;
}
const STREET = [
  [76.1, (G, S) => street(G, 5, 1)], [80.9, (G, S) => street(G, 6, -1)], [84.6, G => roofs(G, 2)], [90.4, G => street(G, 5, 1)], [103.2, G => { street(G, 6, -1); }], [104.4, G => roofs(G, 2)]
];
const street = (G, n, s) => { for (let i = 0; i < n; i++) G.foe('thorn', 206, -40, (e, dt) => { const ox = e.x, [l, r] = G.S.way(max(20, e.y)), u = 0.5 + 0.36 * s * sin(e.t * 1.9); e.x = mix(e.x, mix(l + 20, r - 20, u), 1 - Math.exp(-dt * 7)); e.y += 128 * dt; e.bank = clamp((e.x - ox) / dt * 0.2, -50, 50); if (e.t > 1 + i % 2 * 0.3 && e.t - dt <= 1 + i % 2 * 0.3) G.fan(e.x, e.y, i % 3 ? 1 : 3, 0.6, 132); }, { t: -i * 0.36 }); };
// Crowns that sit on the roofs beside us and turn with them.
const roofs = (G, n) => { const k = floor(G.S.rowNow(-90)) + 1; for (let i = 0; i < n; i++) for (const s of i ? [1] : [-1]) { const row = k + i * 2, [l, r] = G.S.wayAt(row); let w = 1.1, a = 0; G.foe('crown', s < 0 ? l - 42 : r + 42, -100, (e, dt) => { e.x = clamp(s < 0 ? l - 34 : r + 34, 20, W - 20); e.y = G.S.rowY(row) - 75; if (e.y < -20) return; w -= dt; e.glow = clamp(1 - w / 0.5); if (w <= 0 && e.y < G.H * 0.5) { w = 1.2; for (let j = 0; j < 4; j++) G.theirs(e.x, e.y, PI / 2 + s * (0.15 + j * 0.3) + a, 104); a = a ? 0 : 0.14; } }, { hp: 26 }); } };

// ---- Part 4: nowhere left to hide. Three patterns, each one shown before it starts. ----
function stand(G, t, dt) {
  const { hunter: h } = G, u = t - STAND; if (u < -2.4 || t > LEAVE + 3) return;
  if (u < 0) { const q = ease((u + 2.4) / 2); if (!h.on) { h.on = true; G.play('overhead'); G.radio(0, 'It\'s turning round. Everything we\'ve got!', 3); } h.solid = q > 0.9; h.z = 500 * (1 - q); h.x = 206 + 130 * (1 - q); h.y = mix(-60, 150, q); h.rot = PI * ease(q * 1.3) * 1; h.bank = 40 * (1 - q); h.heat = 1; return; }
  if (t < LEAVE) {
    h.rot = PI; h.z = 0; h.solid = true; const k = floor(u / 5.33), v = u % 5.33, side = sin(u * 0.9); h.x = 206 + (k === 1 ? 20 : 92) * side; h.y = 150 + 12 * sin(u * 2); h.bank = -24 * cos(u * 0.9) * (k === 1 ? 0.2 : 1); h.heat = 0.5; h.glow = v < 0.9 ? v / 0.9 : max(0, h.glow - dt); const beat = (every, from = 0.9, to = 4.6) => v > from && v < to && floor((v - from) / every) !== floor((v - dt - from) / every);
    if (k === 0 && beat(0.62)) G.fan(h.x, h.y + 60, 7, 1.4, 138);
    if (k === 1 && beat(0.15)) for (const s of [0, PI * 2 / 3, PI * 4 / 3]) G.theirs(h.x, h.y + 50, v * 1.3 + s, 102); 
    if (k === 2 && beat(0.3)) { const gap = 206 + 120 * sin(v * 1.35 + 0.4); for (let i = 0; i < 8; i++) { const x = 12 + i * 55.5; if (abs(x - gap) > 46) G.theirs(x, 40 + 14 * sin(i), PI / 2, 150, { kind: 'spine', r: 5 }); } }
    return;
  }
  const a = t - LEAVE; if (a - dt <= 0) { G.clear(); h.glow = 0; G.boom(h.x, h.y, 1.6); G.play('overhead'); G.radio(0, G.hunter.hurt > one.tough * 0.6 ? 'We hurt it. It\'s running for the storm!' : 'It\'s breaking off. Into the storm!', 4); } h.solid = false; h.rot = PI * (1 - ease(a / 0.8)); h.heat = 2; h.x = mix(h.x, 206, dt * 1.5); h.y = a < 0.7 ? 150 + 50 * sin(a / 0.7 * PI) : 150 - 260 * (a - 0.7) ** 1.5; h.z = a < 0.7 ? 0 : 500 * (a - 0.7); if (a < 2 && G.R() < 0.7) G.puff(h.x, h.y + 30, rgb('#5b3d78'), 30); if (a > 2.6) h.on = false;
}

export const one = {
  name: 'Break', parts: [0, 30, 70.5, 107.4], tough: 850, joined: 7.5, armed: 7, city: CITY,
  lamp: i => [0.6, 2.6, 3.5, 4.4, 5.3][i], quiet: t => t > TEAR + 0.6 && t < CITY + 1 || t > LEAVE + 1,
  reset(S, t, G) {
    cracks.length = 0; S.dist = DIST(t); S.cityFrom = DIST(UNDER) - 900; S.plaza = floor((DIST(PLAZA) + S.vy - S.cityFrom) / 150); S.gloom = 0; S.boost = 0; S.falls = []; S.wide = {}; S.isles = {};
    for (const [t0, side] of [[TOWER1, 1], [TOWER2, -1]]) { const row = floor((DIST(t0) + S.vy + 10 - S.cityFrom) / 150); for (let i = -1; i < 2; i++) S.wide[row + i] = [41, 371]; S.falls.push({ at: S.cityFrom + (row + 0.5) * 150, side, x: side > 0 ? 41 : 371, long: 205, angle: 0, drop: 0, look: side > 0 ? 3 : 2, t0 }); }
    for (const [t0, dx] of [[79.2, -26], [85.4, 26]]) { const row = floor((DIST(t0) + S.vy + 100 - S.cityFrom) / 150); for (const i of [-1, 0, 1]) S.wide[row + i] = [26, 386]; S.isles[row] = dx; }
    S.clearRows(); S.way = y => { const r = S.rowAt(floor(S.rowNow(y))); return [r.l, r.r]; }; this.place(S, t, 0);
  },
  place(S, t, dt) {
    S.speed = speedAt(t); S.dist += S.speed * dt; S.alt = altAt(t); S.kind = t < 20 ? 'base' : t < UNDER ? 'sea' : 'city'; S.hour = up(t, 6, 24); S.gloom = 0.55 * (up(t, TEAR, OVER) - up(t, UNDER + 1, CITY)) + 0.1 * up(t, 88, PLAZA) + 0.6 * up(t, LEAVE - 3, END); S.boost = 0.9 * (up(t, 1, 2) - up(t, 6, 9)) + 0.9 * (up(t, 61, 63) - up(t, 68, 70));
    S.thick = 1 + 0.9 * (up(t, TEAR, OVER) - up(t, 63.5, 66)); S.veil = 1 - up(t, 67.6, 70.2) + up(t, LEAVE, LEAVE + 2.5); S.dark = 0.55 * (up(t, TEAR, OVER + 1) - up(t, 65, 69)) + up(t, LEAVE, LEAVE + 2);
  },
  run(G, t, dt) {
    for (const [a, f] of t < TEAR ? SKY : STREET) if (t >= a && t - dt < a) f(G, G.S);
    for (const c of cracks) c.t += dt; for (let i = cracks.length; i--;) if (cracks[i].t > cracks[i].life) cracks.splice(i, 1);
    const { hunter: h, mirrors: m, S } = G; m.u = clamp(m.u + dt * (t > CITY && t < PLAZA + 1 ? 1.6 : -1.6));
    if (t > TEAR && t < UNDER) { // the tear, and what comes out of it
      const u = t - TEAR; if (u - dt <= 0) { G.radio(3, 'The sky. Look at the sky.', 3.5); G.play('warning'); G.clear(); } if (G.R() < 0.4) G.spark({ x: 206 + (G.R() - 0.5) * 300, y: 118, vx: (G.R() - 0.5) * 60, vy: 120 * G.R(), w: 34, life: 0.7, col: LILAC, a: 0.6 }); if (u < 3.2) G.quake(1.5 + u);
      const q = t - (OVER - 1.2); if (q > 0 && q < 3.3) { if (!h.on) { h.on = true; G.play('overhead'); } const a = q / 3.3, near = ease(clamp((a - 0.1) / 0.55)); h.solid = false; h.rot = PI; h.x = 206 + 60 * sin(a * 3) * (1 - a); h.z = G.calm ? mix(900, -60, near) : mix(900, -385, near); h.y = mix(118, G.H * 0.5, near) + max(0, a - 0.62) * 2600; h.bank = 26 * sin(a * 7); h.heat = 1.3; h.glow = 0.5 * near; if (a > 0.55) G.quake(10 * (1 - a) + 3); if (a > 0.96) h.on = false; }
      if (u > 5.4 && u - dt <= 5.4) { G.radio(0, 'Break! Break! Down to the city!', 4); }
    }
    let busy = false; for (const [a, s] of LUNGES) busy = lunge(G, t, dt, a, s) || busy; for (const F of S.falls) busy = topple(G, t, dt, F.t0, F) || busy; if (!busy && t > CITY && t < STAND - 2.5) { m.near = 0; h.on = false; }
    stand(G, t, dt); if (t >= END && t - dt < END) G.finish();
  },
  onBird() {},
  danger(G, x, y) { let d = 0; for (const [a, s] of LUNGES) { const u = G.T - a; if (u > 0.5 && u < LOOK + RUSH) d += max(0, 70 - abs(x - wayX(G.S, y, s))) * 0.4; } for (const F of G.S.falls) { const u = G.T - F.t0; if (u > -1.6 && u < 4) d += max(0, F.side > 0 ? F.x + 245 - x : x - F.x + 245) * 0.12; } return d; },
  // Painted under the jets: the tears, and the lane it is about to come up.
  paint(G, g, fx, t) {
    for (const c of cracks) { const u = ease(c.t / 0.5) * ease((c.life - c.t) / 0.6); g.sprite(fx.glow, c.x, c.y, c.w * 1.6 * u, 110 * u, 0, LILAC, 0.6 * u, 1); g.sprite(fx.tear, c.x, c.y, c.w * (0.4 + 0.6 * u), c.w * 0.34 * u, 0.06, undefined, 1); }
    if (t > TEAR && t < UNDER + 1) { const u = ease((t - TEAR) / 2.6) * ease((UNDER + 0.6 - t) / 1.2), y = 118 - max(0, t - 60) * 30; g.sprite(fx.glow, 206, y, 620 * u, 330 * u, 0, LILAC, 0.55 * u, 1); for (let i = 0; i < 9; i++) g.sprite(fx.bolt, 206 + (i - 4) * 42 * u, y + 130, 60, (300 + 60 * sin(t * 1.3 + i * 2)) * u, -(i - 4) * 0.07, LILAC, 0.2 * u, 1); g.sprite(fx.tear, 206, y, 430 * (0.3 + 0.7 * u), 150 * u, 0.03 * sin(t * 2), undefined, 1); g.sprite(fx.tear, 206, y, 430 * (0.3 + 0.7 * u), 150 * u, 0.03 * sin(t * 2), LILAC, 0.25 + 0.15 * sin(t * 3), 1); }
    for (const [a, s] of LUNGES) { const u = t - a; if (u < 0.5 || u > LOOK + 0.25) continue; const v = clamp((u - 0.5) / 1.2), k = u > LOOK ? 1 - (u - LOOK) / 0.25 : v; for (let i = 0; i < 9; i++) { const y = G.H - 130 - ((i * 84 + t * 330) % 756), x = wayX(G.S, max(0, y), s); g.sprite(fx.chevron, x, y, 62, 38, 0, PINK, 0.85 * k * clamp(y / 160), 0.35); } }
    for (const F of G.S.falls) { const u = t - F.t0; if (u < -1.4 || u > 1.5) continue; const y = G.S.yOf(F.at), k = clamp((u + 1.4) * 2) * (0.6 + 0.3 * sin(t * 9)); for (let i = 0; i < 3; i++) g.sprite(fx.chevron, F.x + F.side * (50 + i * 62), y + 10, 52, 34, F.side * PI / 2, PINK, k * 0.8, 0.5); }
  }
};
