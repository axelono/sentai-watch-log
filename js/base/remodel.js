// The milestone remodel (Axel's pick, 2026-12-20): after every tenth finished season the whole window becomes the
// outside of the base, and the new wing goes up section by section, opens, and is there on the page from then on.
// Like the send-off, one Web Animation is the clock. Lights come on in one slow rise; nothing flashes.
import { K, clamp, lerp, tau, noise, rgba, light, deep, fade, line, poly, disc, glow, frac, ease, makeEnv, wake } from './engine.js';
import { models, crew, stand, walker, panel, hazard, lampStrip, rivet, girder, tower, plateFont, flatFont, catwalk, once } from './props.js';
import { sky, clouds, city, grounds } from './outside.js';
import { dish, pad, scout } from './roof.js';
import { WINGS, EVERY, standing, standingLive, carrierMesh, jetWash, PODS, dockAt, crownAt, scaffold } from './wings.js';

const at = (t, a, b) => clamp((t - a) / (b - a), 0, 1), up = (t, a, b) => ease(at(t, a, b));
const GOLD = ['#fff0b0', '#e3ae3c', '#8f5f12'], TEAM = ['#e8574a', '#4d8fd6', '#ffcb42', '#58ba87', '#ee8fb4'];
const BEAT = { shut: 0.8, open: 2.1, clear: 3.0, build: 3.2, built: 10.4, lit: 12.2, plate: 12.3, shut2: 16.6, open2: 18.0, end: 19.0 };
const F = 430, T = 560; // half the front's width, and its height
// One bank of cloud, soft at the edge: white tops, the sky's own shade underneath.
function bank(seed, era) {
  const pic = document.createElement('canvas'); pic.width = 640; pic.height = 360; const g = pic.getContext('2d');
  const puff = (x, y, r, tone, a) => { const f = g.createRadialGradient(x, y - r * 0.2, r * 0.1, x, y, r); f.addColorStop(0, rgba(tone, a)); f.addColorStop(0.55, rgba(tone, a * 0.8)); f.addColorStop(1, rgba(tone, 0)); g.fillStyle = f; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  const low = light(era.sky[1], 0.45), mid = light(era.sky[2], 0.6);
  for (const [n, tone, dy, size, a] of [[16, low, 34, 1, 0.75], [20, mid, 8, 0.92, 0.8], [26, '#ffffff', -26, 0.7, 0.7]]) for (let k = 0; k < n; k++) {
    const u = noise(k * 5 + seed * 11 + n) * 2 - 1, r = (56 + 50 * noise(k * 3 + seed + n)) * size * (1 - 0.45 * Math.abs(u));
    puff(320 + u * 220, 205 + dy - (1 - u * u) * 62 * noise(k + seed * 7 + n), r, tone, a);
  }
  return pic;
}
// The carrier's opening: the docks rise, its shadow comes over, it breaks through the cloud, sinks onto the jaws, they shut.
const SKY = { dock: 5.2, shade: 4.4, come: 4.9, hover: 9.1, down: 10.0, grip: 10.35, size: 0.74, dockH: 200, dockX: 225 };

// wing: which one opens (0 to 3); before: called behind the closed doors, to put it on the page; hold: see animations.js.
export async function play({ wing, state, before, hold }) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.className = 'remodel';
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:60;touch-action:none';
  const c = canvas.getContext('2d'), W = innerWidth, H = innerHeight, wide = W > 740, dpr = Math.min(window.devicePixelRatio || 1, 1.5), era = state.era;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  document.body.append(canvas);
  const e = makeEnv({ state, cache: new Map(), top: 0 }), L = models().lamps({ ...era.lights, amb: 0.5 });
  Object.assign(e, { W: 3000, H: 6000, open: F, fy: 3000, D: 1100, full: true, dpr });
  e.P.f = e.D;
  const clock = canvas.animate([{ opacity: 1 }, { opacity: 1 }], { duration: BEAT.end * 1000, fill: 'both' });
  // the wings on their ground, all to one scale with the front
  const place = [{ x: F + 215, z: 70, size: 0.95, T, up: 330 }, { x: -F - 215, z: 70, size: 0.95, T, up: 300 }, { x: 0, z: 200, size: SKY.size, up: 420 }, { x: 0, z: 90, size: 0.95, up: 330 }];
  const p = place[wing], tall = wing < 2 ? p.T + p.up : p.up, base = wing < 2 ? 0 : T, n = wing === 3 ? 4 : 8;
  // the camera: where it looks (at the front's depth) and how close. It climbs with the work, then draws back to see it all.
  const near = (wide ? Math.min(1.5, H / 620) : W / 440) * (wing === 2 ? 0.72 : 1), whole = wing < 2 ? T + 420 : wing === 2 ? T + 560 : T + 480;
  const far = wide ? Math.min(W / 1560, H / (whole + 150)) : Math.min(W / (wing === 2 ? 1060 : 640), H / (whole + 190));
  const swap = { done: false };
  let raf = 0, told = false;
  const doors = shutters(era, W, H, dpr, wing);

  function frame() {
    const t = (clock.currentTime || 0) / 1000;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.lineCap = c.lineJoin = 'round';
    c.clearRect(0, 0, W, H);
    const inside = t > BEAT.shut && t < BEAT.shut2 + 0.9;
    if (inside) try { scene(t); } catch (error) { if (!told) { told = true; console.error(error); } }
    if (t > BEAT.shut2 + 0.95) toRoof();
    const shut = t < BEAT.open ? up(t, 0, BEAT.shut) * (1 - up(t, BEAT.open, BEAT.clear)) : t < BEAT.shut2 ? 1 - up(t, BEAT.open, BEAT.clear) : up(t, BEAT.shut2, BEAT.shut2 + 0.8) * (1 - up(t, BEAT.open2, BEAT.end));
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (shut > 0) doors(c, shut);
    if (clock.playState === 'finished' || clock.playState === 'idle' || !canvas.isConnected) return;
    raf = requestAnimationFrame(frame);
  }

  // behind the closed doors: up to the roof, with the new wing in place
  function toRoof() { if (swap.done) return; swap.done = true; if (hold) hold.to(0); else scrollTo({ top: 0, behavior: 'instant' }); before?.(); }

  function scene(t) {
    const work = at(t, BEAT.build, BEAT.built), k = Math.min(n - 1, Math.floor(work * n)), v = work * n - k, fall = 1 - up(v, 0, 0.72), top = base + tall * (work < 1 ? (k + up(v, 0.3, 1)) / n : 1);
    const back = wing === 2 ? up(t, 6.4, BEAT.built + 0.2) : up(t, BEAT.built + 0.1, BEAT.lit + 0.6), start = up(t, BEAT.open, BEAT.build + 0.8);
    const landed = work < 1 ? (v > 0.72 ? v - 0.72 : -1) : -1, jolt = landed >= 0 && wing !== 2 ? 5 * Math.exp(-landed * 22) * Math.cos(landed * 70) : wing === 2 && t > SKY.grip ? 6 * Math.exp(-(t - SKY.grip) * 9) * Math.cos((t - SKY.grip) * 34) : 0;
    const focus = wing < 2 ? p.x * e.s(p.z) : 0, cx = lerp(lerp(0, focus, start), wide ? 0 : wing < 2 ? Math.sign(p.x) * (F + 14) : 0, back);
    const z1 = lerp(lerp(far * 1.05, near, start), far, back), low = H / z1 / 2 - 96;
    const seat = wing === 2 ? T + 40 + 330 * up(t, SKY.come - 0.4, 7) : top - (wing < 2 ? 40 : -30); // the carrier: from the crew on the roof up to the clouds
    const cy = Math.max(low, lerp(lerp(T * 0.4, seat, start), whole * 0.5 - (wide ? 40 : 10), back));
    e.cam.x = cx * 0.9; e.cam.y = cy; e.P.pos = [e.cam.x, e.cam.y, -e.D]; e.t = 40 + t; e.dt = 0; e.still = false;
    e.view = [-cy - H / z1 / 2 - 8, -cy + H / z1 / 2 + 8];
    c.save(); c.translate(W / 2, H / 2 + jolt * z1); c.scale(z1, z1); c.translate(-cx, cy);
    const crisp = Math.max(1, Math.round(z1 * 2) / 2);
    sky(c, e, era); clouds(c, e, era); city(c, e, era, 0);
    e.level(c, 'apron', { y: 0, z0: -760, z1: 34, half: 1500, tw: 1800, th: 700 }, (g, w, h) => {
      g.fillStyle = fade(g, 0, 0, 0, h, light(era.concrete, 0.1), era.concrete, deep(era.concrete, 0.25)); g.fillRect(0, 0, w, h);
      for (let i = 0; i <= 12; i++) line(g, [[i * w / 12, 0], [i * w / 12, h]], 'rgba(0,0,0,.24)', 3); for (let i = 0; i <= 5; i++) line(g, [[0, i * h / 5], [w, i * h / 5]], 'rgba(0,0,0,.24)', 3);
      for (let i = 0; i < 900; i++) disc(g, w * noise(i * 1.3), h * noise(i * 2.7), 1 + 2.6 * noise(i), i % 3 ? 'rgba(0,0,0,.09)' : 'rgba(255,255,255,.09)');
      g.lineWidth = 9; g.strokeStyle = era.floorLine; for (const x of [0.37, 0.63]) line(g, [[w * x, 0], [w * x, h]], era.floorLine, 9); hazard(g, 0, h - 22, w, 14, era.floorLine);
    });
    const share = i => i < wing ? 1 : i === wing ? work : 0;
    grounds(c, e, era, 0, () => {});
    for (const i of [0, 1]) {
      if (i > wing) { scaffold(c, e, era, place[i], 0, 0.07, { crisp }); continue; }
      if (i === wing) { const g = c.globalAlpha; c.globalAlpha = g * (1 - up(t, BEAT.built, BEAT.built + 0.9)); scaffold(c, e, era, place[i], 0, 0.94, { crisp }); c.globalAlpha = g; }
      if (share(i) > 0) standing(c, e, era, i, place[i], 0, { u: share(i), drop: i === wing ? fall * 620 : 0, crisp });
      if (share(i) >= 1) standingLive(c, e, era, i, place[i], 0, L);
      if (i === wing && t < BEAT.built + 0.9) rig(place[i], work < 1 ? tall * (k + 1) / n + fall * 620 : 0, 1 - up(t, BEAT.built, BEAT.built + 0.9));
    }
    front(crisp);
    if (wing >= 2) ship(t);
    // the roof, at its own level
    e.cam.y -= T; e.P.pos[1] -= T; const view = e.view; e.view = view.map(q => q + T); c.save(); c.translate(0, -T);
    if (wing >= 2) {
      // the docks come up out of the roof
      const q = wing === 2 ? up(t, BEAT.build, SKY.dock) : 1, grip = wing === 2 ? up(t, SKY.down, SKY.grip) : 1; c.save(); c.beginPath(); c.rect(-F, -900, 2 * F, 900 + e.Y(0, 30)); c.clip();
      for (const s of [-1, 1]) dockAt(c, e, era, s * SKY.dockX, 180, SKY.dockH, 0.95, { crisp, y: -SKY.dockH * 1.3 * (1 - q), grip }); c.restore();
    }
    if (wing === 3 && work > 0) { crownAt(c, e, era, 0, 90, p.up, p.size, { crisp, u: work, drop: fall * 520 }); } if (wing === 3 && t < BEAT.built + 0.9) rig(p, work < 1 ? tall * (k + 1) / n + fall * 520 : 0, 1 - up(t, BEAT.built, BEAT.built + 0.9));
    dish(c, e, era, -F * (wing >= 2 ? 0.88 : 0.72), 150, wing >= 2 ? 96 : 120, L); if (wing !== 3) pad(c, e, era, F * 0.66, 120, 0.62, L);
    e.layer(c, 'rail', 4, [-F - 10, 0, F + 10, 30], g => { for (let q = -F; q <= F; q += 34) line(g, [[q, 0], [q, -20]], era.steel, 2.4); for (const f of [-20, -11]) line(g, [[-F, f], [F, f]], light(era.steel, 0.25), 2.4); }, { crisp });
    const joy = t > BEAT.built + 0.2; for (let i = 0; i < 6; i++) stand(c, e, crew(era, i, joy ? i % 2 ? 'cheer' : 'wave' + Math.floor(t * 1.8 + i) % 2 : ['look', 'board', 'stand'][i % 3], i % 3 ? 'worker' : 'officer'), -F * 0.42 + i * 62 + 14 * noise(i), 0, 26 + 12 * (i % 2), 50, { flip: i % 2 > 0 });
    c.restore(); e.cam.y += T; e.P.pos[1] += T; e.view = view;
    dust(t, k, v);
    if (t > BEAT.built) opening(t);
    crowd(t);
    c.restore();
    if (t > BEAT.built + 0.4) confetti(t - BEAT.built - 0.4);
    // the sky's own light on everything, a shade darker until the wing opens
    const dim = 0.2 * (1 - up(t, BEAT.built, BEAT.lit)); if (dim > 0) { c.fillStyle = rgba('#0a1024', dim); c.fillRect(0, 0, W, H); }
    plate(t);
  }

  // ---- the pieces ----
  // The front of the base: three storeys of panels and windows, the great door, and the sign.
  function front(crisp) {
    e.layer(c, 'front', 0, [-F - 34, -40, F + 34, T + 12], g => {
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-F - 30, -4, 2 * F + 60, 14);
      const rows = [[0, 236], [236, 398], [398, T]];
      rows.forEach(([a, b], r) => { const m = 10; for (let i = 0; i < m; i++) panel(g, era, -F + i * 2 * F / m, -b, 2 * F / m, b - a, i * 7 + r * 31, 0.06); });
      for (const y of [398, 236]) { g.fillStyle = fade(g, 0, -y - 10, 0, -y + 10, light(era.concrete, 0.25), era.concrete, era.concreteDeep); g.fillRect(-F - 12, -y - 10, 2 * F + 24, 20); hazard(g, -F - 12, -y - 10, 2 * F + 24, 6, era.floorLine); }
      const lit = (x, y, w, h, s) => { g.fillStyle = '#0f151d'; g.fillRect(x - 4, y - 4, w + 8, h + 8); g.fillStyle = fade(g, 0, y, 0, y + h, era.lampHot, light(era.lamp, 0.1), deep(era.lamp, 0.3)); g.fillRect(x, y, w, h); for (let q = 1; q < w / 34; q++) line(g, [[x + q * 34, y], [x + q * 34, y + h]], '#1a222c', 3); const who = noise(s); if (who > 0.35) { g.fillStyle = 'rgba(16,22,32,.75)'; const X = x + w * who; disc(g, X, y + h * 0.5, 7, 'rgba(16,22,32,.75)'); g.fillRect(X - 9, y + h * 0.62, 18, h * 0.38); } };
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) lit(s * (150 + i * 92) - 34, -T + 46, 68, 46, i * 5 + s);
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) lit(s * (196 + i * 82) - 29, -372, 58, 50, i * 9 + s + 40);
      // the great door, a third open on the lit hangar, with the robot's shape inside
      const D = 172; g.fillStyle = '#12171e'; g.fillRect(-D - 10, -226, 2 * D + 20, 226); g.fillStyle = fade(g, 0, -216, 0, 0, light(era.lamp, 0.5), era.lamp, deep(era.lamp, 0.5)); g.fillRect(-D, -216, 2 * D, 216);
      g.save(); g.globalAlpha = 0.72; g.fillStyle = '#1b2530'; for (const [x, y, w, h] of [[-13, -196, 26, 24], [-38, -168, 76, 58], [-58, -166, 17, 66], [41, -166, 17, 66], [-26, -108, 52, 20], [-28, -88, 22, 62], [6, -88, 22, 62], [-34, -26, 30, 14], [4, -26, 30, 14]]) g.fillRect(x, y, w, h); g.restore();
      for (const s of [-1, 1]) { const x = s > 0 ? 74 : -D; g.fillStyle = fade(g, x, 0, x + D - 74, 0, light(era.steel, 0.3), era.steel, deep(era.steel, 0.35)); g.fillRect(x, -216, D - 74, 216); for (let y = -212; y < 0; y += 11) { g.fillStyle = 'rgba(0,0,0,.24)'; g.fillRect(x, y, D - 74, 3); } hazard(g, s > 0 ? 74 : -84, -216, 10, 216, era.floorLine); }
      hazard(g, -D - 10, -232, 2 * D + 20, 11, era.floorLine);
      for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const x = s * (246 + i * 112); g.fillStyle = fade(g, 0, -130, 0, 0, light(era.trim, 0.1), deep(era.trim, 0.4)); g.fillRect(x - 38, -122, 76, 122); for (let y = -118; y < 0; y += 10) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 38, y, 76, 3); } lampStrip(g, x, -148, 56, era, 5); g.font = flatFont(40); g.textAlign = 'center'; g.fillStyle = '#f6eed8'; g.fillText(String(s > 0 ? i + 3 : 2 - i), x, -46); }
      // the sign
      g.save(); g.transform(1, 0, -0.16, 1, 0, 0); const sy = -300; g.fillStyle = '#14161b'; g.fillRect(-196, sy - 84, 330, 92); g.fillStyle = fade(g, 0, sy - 78, 0, sy + 2, light(era.trim, 0.25), '#c02a35', '#7e1622'); g.fillRect(-190, sy - 78, 318, 80); g.restore();
      g.font = plateFont(66); g.textAlign = 'center'; g.fillStyle = '#fff3d6'; g.fillText('SENTAI HQ', 22, sy - 14); chevron(g, -138, sy - 42, 24, 30);
      for (const s of [-1, 1]) { const x = s > 0 ? F : -F - 30; g.fillStyle = fade(g, x, 0, x + 30, 0, light(era.concrete, 0.2), era.concrete, era.concreteDeep); g.fillRect(x, -T - 8, 30, T + 8); for (let y = -T + 40; y < 0; y += 70) { rivet(g, x + 15, y, 3, era.concrete); } }
      g.fillStyle = fade(g, 0, -T - 12, 0, -T + 16, light(era.concrete, 0.3), era.concrete, era.concreteDeep); g.fillRect(-F - 34, -T - 6, 2 * F + 68, 22); hazard(g, -F - 34, -T - 6, 2 * F + 68, 7, era.floorLine);
    }, { crisp });
    const s = 0.5 + 0.1 * Math.sin(e.t * 0.9); glow(c, 0, -90, 260, era.lamp, s * 0.6);
    // light from the door across the apron
    c.save(); c.globalCompositeOperation = 'lighter'; poly(c, [[-74, 0], [74, 0], [170, 96], [-170, 96]], fade(c, 0, 0, 0, 96, rgba(era.lamp, 0.5), rgba(era.lamp, 0))); c.restore();
  }
  function chevron(g, x, y, w, h) { poly(g, [[-1, -0.55], [0, 0.02], [1, -0.55], [0.66, 0.2], [0, 0.78], [-0.66, 0.2]].map(([a, b]) => [x + a * w, y + b * h]), fade(g, x, y - h, x, y + h, ...GOLD), 'rgba(60,30,0,.7)', 1.6); }
  // The tower crane beside the work, its trolley over the wing and the section on its cable. h: the section's top now.
  function rig(q, h, alpha) {
    const s = e.s(q.z), X = e.X(q.x, q.z), side = Math.sign(q.x) || 1, tip = e.Y(tall + 420, q.z), Y = e.Y(h, q.z), col = era.floorLine;
    e.layer(c, 'rig', q.z + 1, [q.x + side * 260 - 380, 0, q.x + side * 260 + 380, tall + 520], g => { const x = q.x + side * (wing === 3 ? 330 : 205), y = -tall - 420; tower(g, x - 17, y, 34, 0, col, 36); girder(g, Math.min(x + side * 90, x - side * 330), y - 26, Math.max(x + side * 90, x - side * 330), 26, col, 28); g.fillStyle = era.concrete; g.fillRect(x + side * 60 - 24, y - 4, 48, 44); poly(g, [[x - 14, y - 26], [x, y - 84], [x + 14, y - 26]], col); line(g, [[x, y - 82], [x - side * 300, y - 26]], '#101317', 3); line(g, [[x, y - 82], [x + side * 80, y - 26]], '#101317', 3); g.fillStyle = '#eef0ea'; g.fillRect(x - side * 40 - 20, y + 2, 40, 34); g.fillStyle = '#1b2733'; g.fillRect(x - side * 40 - 15, y + 7, 30, 16); }, { alpha });
    if (!h) return;
    line(c, [[X, tip], [X, Y - 34 * s]], '#101317', 3); for (const k of [-1, 1]) line(c, [[X, Y - 34 * s], [X + k * 60 * q.size * s, Y]], '#101317', 2.2); disc(c, X, Y - 36 * s, 7 * s, col);
  }
  // The carrier. It comes in over your head, belly first and bigger than the window; turns broadside as it sinks past the
  // clouds, with its shadow over the base and three scouts leaving its deck; and settles into the jaws.
  function ship(t) {
    const M = models(), here = wing > 2, u = here ? 1 : at(t, SKY.come, SKY.hover), q = 1 - Math.pow(1 - u, 2.2), land = here ? 1 : up(t, SKY.hover, SKY.down), S = SKY.size;
    const x = lerp(330, 0, q), y = T + SKY.dockH + 118 * S - 34 + 46 + 350 * Math.pow(1 - q, 1.2) - 46 * land, z = lerp(-430, 200, ease(u)), turnY = lerp(1.12, 0.12, ease(Math.min(1, u * 1.15))), lean = 0.1 * Math.sin(u * Math.PI), nod = -0.05 * (1 - q);
    if (!here) {
      // its shadow, sliding over the front and the apron
      const dark = 0.46 * up(t, SKY.shade, 6.4) * (1 - 0.62 * up(t, 8.6, BEAT.lit)), X = lerp(1300, 0, up(t, SKY.shade, 6.6));
      c.save(); c.fillStyle = fade(c, X - 780, 0, X + 780, 0, 'rgba(6,9,20,0)', rgba('#060914', dark), rgba('#060914', dark), rgba('#060914', dark), 'rgba(6,9,20,0)'); c.fillRect(X - 780, -T - 10, 1560, T + 200); c.restore();
    }
    if (t < SKY.come && !here) return;
    const place = { at: [x, y, z], turn: [nod, turnY, lean], scale: S }, R = M.turn(nod, turnY, lean), spot = v => e.P.proj([x + S * (R[0] * v[0] + R[1] * v[1] + R[2] * v[2]), y + S * (R[3] * v[0] + R[4] * v[1] + R[5] * v[2]), z + S * (R[6] * v[0] + R[7] * v[1] + R[8] * v[2])]);
    const push = here ? 0.55 : lerp(1, 0.5, land) * (0.9 + 0.1 * Math.sin(t * 7));
    const wash = near => { c.save(); c.globalCompositeOperation = 'lighter'; for (const v of PODS) { if (v[2] < 0 !== near) continue; const a = spot(v); if (a) jetWash(c, a[0], a[1], S * e.D / a[2], era, push, 150 + 90 * push); } c.restore(); };
    wash(false); M.draw(c, e.P, carrierMesh(era), place, L, { seam: 0.9 }); wash(true);
    if (here) return;
    // the cloud it breaks through: soft banks that gather over the roof, then roll off to both sides as the hull comes down
    const thick = up(t, SKY.shade - 0.8, SKY.come + 0.2);
    for (let i = 0; i < 18; i++) {
      const s = i % 2 ? 1 : -1, open = ease(at(t, SKY.come - 0.1 + 0.05 * i, SKY.come + 1.7 + 0.06 * i)), a = thick * (1 - up(open, 0.45, 1)); if (a <= 0.01) continue;
      const X = s * (40 + 640 * noise(i * 3) + 760 * open), Y = -(T + 500 + 300 * noise(i + 7) + 90 * open), w = (520 + 320 * noise(i + 3)) * (1 + 0.3 * open), puff = e.keep('puff' + i % 3, () => bank(i, era));
      c.save(); c.globalAlpha = a * 0.94; c.drawImage(puff, X - w / 2, Y - w * 0.28, w, w * 0.56); c.restore();
    }
    for (let i = 0; i < 34; i++) { const v = frac(t * 0.5 + noise(i)), a = spot([640 - 1300 * noise(i + 5) + 260 * v, 60 - 130 * noise(i + 9), (i % 2 ? -1 : 1) * 130]); if (a) glow(c, a[0] + 90 * v, a[1] - 60 * v, (22 + 60 * v) * e.D / a[2], '#ffffff', 0.2 * Math.sin(v * Math.PI) * (1 - land)); }
    // three scouts off the deck, round in front and away
    for (let i = 0; i < 3; i++) {
      const f = at(t, 6.9 + i * 0.32, 9.3 + i * 0.32); if (f <= 0 || f >= 1) continue;
      const pos = k => [lerp(120, -1250, k) + 160 * i, T + 520 + 120 * i - 330 * Math.sin(k * 2.6) + 260 * k * k, lerp(60, -420, Math.sin(k * Math.PI * 0.8))], a = pos(f), b = pos(f + 0.02), trail = [];
      for (let k = 0; k <= 9; k++) { const v = e.P.proj(pos(Math.max(0, f - k * 0.018))); if (v) trail.push([v[0], v[1]]); }
      if (trail.length > 1) { line(c, trail, 'rgba(255,255,255,.3)', 7); line(c, trail, 'rgba(255,255,255,.7)', 2.4); }
      M.draw(c, e.P, scout(era), { at: a, turn: [0.3, Math.PI + 0.35, Math.atan2(b[1] - a[1], Math.abs(b[0] - a[0])) * -1], scale: 0.95 }, L, { seam: 0.8 });
    }
    // the wash of its engines rolling across the roof and the apron
    const blow = up(t, 8, 9) * (1 - up(t, SKY.grip, SKY.grip + 1));
    if (blow > 0) for (let i = 0; i < 44; i++) { const v = frac(t * 0.75 + noise(i)), s = i % 2 ? 1 : -1, roof = i % 3, X = s * (90 + 560 * v), Y = roof ? -T + 8 : 40 + 50 * noise(i + 2); if (roof && Math.abs(X) > F) continue; glow(c, X, Y - 26 * v, 26 + 66 * v, '#efe6d6', 0.42 * blow * Math.sin(v * Math.PI)); }
    if (t > SKY.grip - 0.05 && t < SKY.grip + 0.9) { const k = (t - SKY.grip + 0.05) / 0.95; c.save(); c.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) for (let i = 0; i < 26; i++) { const a = noise(i * 3 + s) * tau, d = 170 * k * (0.35 + noise(i)); disc(c, s * SKY.dockX + Math.cos(a) * d, -(T + SKY.dockH + 8) - Math.sin(a) * d * 0.7 + 150 * k * k, 3 * (1 - k), '#ffd98a'); } c.restore(); }
  }
  function dust(t, k, v) {
    if (wing === 2 || t < BEAT.build || t > BEAT.built + 0.9) return;
    const each = (BEAT.built - BEAT.build) / n;
    for (let i = Math.max(0, k - 1); i <= k; i++) {
      const u = (t - BEAT.build - (i + 0.72) * each) / 1.1; if (u <= 0 || u >= 1) continue;
      const y = e.Y(base + tall * i / n, p.z), X = e.X(p.x, p.z), w = (wing === 3 ? 200 : 70) * p.size;
      for (let j = 0; j < 18; j++) { const s = j % 2 ? 1 : -1, a = 0.3 + 0.7 * noise(j + i * 9); disc(c, X + s * (w * noise(j + 3) + 90 * a * Math.sqrt(u)), y - 16 * u * noise(j + 5) + 10, 8 + 26 * u * a, rgba('#e9dcc6', 0.4 * (1 - u) * a)); }
      c.save(); c.globalCompositeOperation = 'lighter'; for (let j = 0; j < 22; j++) { const a = noise(j * 3 + i) * tau, r = 150 * u * (0.4 + noise(j)); disc(c, X + Math.cos(a) * r, y - Math.abs(Math.sin(a)) * r * 0.7 + 130 * u * u, 2.2 * (1 - u), '#ffd98a'); } c.restore();
    }
  }
  // Light rising up the finished wing, two slow searchlights behind it, and flags.
  function opening(t) {
    const u = at(t, BEAT.built + 0.1, BEAT.lit), a = Math.sin(Math.min(1, u * 1.02) * Math.PI), X = e.X(p.x, p.z), y = e.Y(base + tall * u, p.z), w = (wing === 2 ? 320 : wing === 3 ? 330 : 190) * p.size;
    c.save(); c.globalCompositeOperation = 'lighter'; if (a > 0) glow(c, X, y, w, '#ffe2a0', 0.6 * a);
    const b = up(t, BEAT.lit - 0.8, BEAT.lit + 0.6);
    for (const s of [-1, 1]) { const x0 = s * (F - 40), r = 0.5 * Math.sin(t * 0.5 + s) - s * 0.25, l = 900; poly(c, [[x0 - 8, -T], [x0 + 8, -T], [x0 + Math.sin(r) * l + 90, -T - Math.cos(r) * l], [x0 + Math.sin(r) * l - 90, -T - Math.cos(r) * l]], fade(c, x0, -T, x0 + Math.sin(r) * l, -T - Math.cos(r) * l, rgba('#fff3d0', 0.34 * b), rgba('#fff3d0', 0))); }
    c.restore();
  }
  function crowd(t) {
    const joy = t > BEAT.built + 0.1, x0 = wing < 2 ? Math.sign(p.x) * 330 : 0;
    for (let i = 0; i < 11; i++) { const x = x0 + (i - 5) * 64 + 30 * noise(i * 3), z = -30 - 120 * noise(i * 7); stand(c, e, crew(era, i, joy ? ['cheer', 'wave0', 'cheer', 'wave1'][(i + Math.floor(t * 2 + i * 0.4)) % 4] : ['standb', 'look', 'board', 'standb', 'type0b'][i % 5], i % 4 === 1 ? 'officer' : 'worker'), x, 0, z, 60, { flip: i % 2 > 0 }); }
    if (!joy) { walker(c, e, era, 1, { x0: x0 - 260, x1: x0 + 200, v: 46, wait: 2, off: 3 }, { z: -20, tall: 60 }); walker(c, e, era, 0, { x0: x0 + 300, x1: x0 - 120, v: 38, wait: 2, off: 1 }, { z: -90, tall: 60 }); }
  }
  function confetti(t) {
    const m = wide ? 230 : 120;
    for (let i = 0; i < m; i++) {
      const d = noise(i) * 1.8, q = t - d; if (q <= 0) continue;
      const y = -30 + q * (90 + 130 * noise(i + 5)) * (H / 700), x = W * noise(i * 1.7) + 34 * Math.sin(q * 1.6 + i); if (y > H + 20) continue;
      c.save(); c.translate(x, y); c.rotate(q * (1.4 + 2 * noise(i + 2)) + i); c.scale(1, Math.cos(q * 3 + i)); c.fillStyle = TEAM[i % 5]; const s = (wide ? 11 : 8) * (0.6 + 0.7 * noise(i + 8)); if (i % 6) c.fillRect(-s / 2, -s / 3, s, s * 0.62); else c.fillRect(-s * 1.4, -s * 0.12, s * 2.8, s * 0.26); c.restore();
    }
  }
  function plate(t) {
    const u = up(t, BEAT.plate, BEAT.plate + 0.7), y = H * (wide ? 0.8 : 0.78), x = lerp(-W, 0, u); if (u <= 0) return;
    const name = WINGS[wing].name.toUpperCase(); let size = Math.min(92, W / 7.4); c.font = plateFont(size); while (c.measureText(name).width > W * 0.78 && size > 20) c.font = plateFont(size -= 1); const w = Math.max(c.measureText(name).width + size * 1.5, size * 5.4), X = W / 2 + x;
    c.save(); c.translate(X, y); c.transform(1, 0, -0.16, 1, 0, 0); c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(-w / 2 + 8, -size * 0.62 + 10, w, size * 1.24); c.fillStyle = '#14161b'; c.fillRect(-w / 2 - 6, -size * 0.62 - 6, w + 12, size * 1.24 + 12); c.fillStyle = fade(c, 0, -size * 0.62, 0, size * 0.62, '#e04a50', '#c1283a', '#7e1622'); c.fillRect(-w / 2, -size * 0.62, w, size * 1.24); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(-w / 2, -size * 0.62, w, size * 0.1); c.restore();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff3d6'; c.fillText(name, X, y + size * 0.05);
    const s2 = size * 0.4, y2 = y + size * 1.02; c.font = plateFont(s2); const line2 = (wing + 1) * EVERY + ' SEASONS · ' + WINGS[wing].line.toUpperCase(), w2 = c.measureText(line2).width + s2 * 1.6, X2 = W / 2 - lerp(-W, 0, up(t, BEAT.plate + 0.25, BEAT.plate + 1)); c.save(); c.translate(X2, y2); c.transform(1, 0, -0.16, 1, 0, 0); c.fillStyle = '#ffcb42'; c.fillRect(-w2 / 2, -s2 * 0.72, w2, s2 * 1.44); c.restore(); c.fillStyle = '#1d1a14'; c.fillText(line2, X2, y2 + s2 * 0.05); c.textBaseline = 'alphabetic';
  }

  const still = ev => { if (ev.cancelable) ev.preventDefault(); };
  canvas.addEventListener('wheel', still, { passive: false }); canvas.addEventListener('touchmove', still, { passive: false });
  try { frame(); await clock.finished; } catch { /* cancelled */ } finally {
    cancelAnimationFrame(raf);
    toRoof();
    canvas.remove(); clock.cancel(); wake();
  }
}

// Two steel leaves that meet in the middle of the window, with the milestone stencilled across them.
function shutters(era, W, H, dpr, wing) {
  const half = Math.ceil(W / 2) + 1, pic = [0, 1].map(s => {
    const p = document.createElement('canvas'); p.width = Math.ceil(half * dpr); p.height = Math.ceil(H * dpr); const g = p.getContext('2d'); g.scale(dpr, dpr); g.lineCap = g.lineJoin = 'round';
    const n = Math.ceil(H / 190), m = Math.max(2, Math.round(half / 230)); for (let r = 0; r < n; r++) for (let i = 0; i < m; i++) panel(g, era, i * half / m, r * H / n, half / m, H / n, r * 13 + i * 5 + s * 40, -0.05);
    const x = s ? 0 : half - 26; hazard(g, x, 0, 26, H, era.floorLine, '#1b1a18', 34); g.fillStyle = fade(g, s ? 26 : half - 90, 0, s ? 90 : half - 26, 0, ...(s ? ['rgba(0,0,0,.5)', 'rgba(0,0,0,0)'] : ['rgba(0,0,0,0)', 'rgba(0,0,0,.5)'])); g.fillRect(s ? 26 : half - 90, 0, 64, H);
    // both leaves carry the same plaque about the seam, each showing its own half
    g.save(); g.translate(s ? 0 : half, 0); const cx = 0;
    const big = Math.min(W * 0.34, H * 0.34); { const pw = Math.min(W * 0.46, big * 1.75), y0 = H * 0.43 - big * 0.72, y1 = H * 0.43 + big * 0.62 + Math.min(64, W / 11) * 2.3; const box = (m, col) => poly(g, [[-pw + 26 - m, y0 - m], [pw - 26 + m, y0 - m], [pw + m, y0 + 26 - m], [pw + m, y1 - 26 + m], [pw - 26 + m, y1 + m], [-pw + 26 - m, y1 + m], [-pw - m, y1 - 26 + m], [-pw - m, y0 + 26 - m]], col);
      box(9, 'rgba(0,0,0,.55)'); box(5, fade(g, 0, y0, 0, y1, ...GOLD)); box(0, fade(g, 0, y0, 0, y1, '#232a33', '#12161c')); line(g, [[0, y0], [0, y1]], 'rgba(0,0,0,.8)', 3); for (const X of [-pw + 24, pw - 24]) for (const Y of [y0 + 24, y1 - 24]) rivet(g, X, Y, 5, '#cfa04a'); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = plateFont(big); g.fillStyle = '#14161b'; g.fillText(String((wing + 1) * EVERY), cx + 6, H * 0.43 + 8); g.fillStyle = fade(g, 0, H * 0.43 - big * 0.4, 0, H * 0.43 + big * 0.4, ...GOLD.slice(0, 2)); g.fillText(String((wing + 1) * EVERY), cx, H * 0.43);
    const s2 = Math.min(64, W / 11); g.font = plateFont(s2); g.fillStyle = '#fff3d6'; g.fillText('SEASONS DONE', cx, H * 0.43 + big * 0.52 + s2 * 0.5); g.font = flatFont(s2 * 0.5); g.fillStyle = era.floorLine; g.fillText('THE BASE GETS A NEW WING', cx, H * 0.43 + big * 0.52 + s2 * 1.5); g.restore();
    return p;
  });
  return (c, u) => { const o = (1 - u) * half; c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = u < 1 ? 24 : 0; c.drawImage(pic[0], -o + W / 2 - half, 0, half, H); c.drawImage(pic[1], W / 2 + o, 0, half, H); c.restore(); };
}
