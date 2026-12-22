// The hangar is rebuilt (Axel's pick, 2026-12-22): at 5, 15, 25 and 35 finished seasons the window becomes the inside of
// the hangar and the next room takes the old one's place piece by piece, each stage in its own way, around the robot, which
// takes its own step at the end: it stands by itself, the arms unfold round it, its eyes open, the roof opens over it.
// Like the wings' openings, one Web Animation is the clock, and light only ever comes up in one slow rise.
import { clamp, lerp, tau, noise, rgba, light, line, poly, glow, ease, makeEnv, wake } from './engine.js';
import { models, crew, stand, crewReady, picturesReady } from './props.js';
import { STAGES, GROWS } from './looks.js';
import { hangar } from './hangar.js';
import { shutters, plate, confetti, at, up } from './opening.js';
import { EYES } from '../view.js';

const BEAT = { shut: 0.8, open: 2.0, clear: 2.9, build: 3.9, built: 9.2, step: 9.3, done: 11.6, plate: 11.4, shut2: 15.4, open2: 16.8, end: 17.8 };
const LINES = [null, 'THE ROBOT STANDS BY ITSELF', 'THE ARMS DO THE HEAVY WORK', 'ITS EYES ARE OPEN', 'POWER TO THE ROBOT'];

// stage: the one that opens (1 to 4); before: called behind the closed doors, to put it on the page; hold: see animations.js.
export async function play({ stage, state, before, hold }) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.className = 'remodel';
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:60;touch-action:none';
  const c = canvas.getContext('2d'), W = innerWidth, H = innerHeight, wide = W > 740, dpr = Math.min(window.devicePixelRatio || 1, 1.5), n = GROWS[stage];
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  document.body.append(canvas);
  // two rooms on one stage, the old and the new; the season's part is already on the robot
  const fy = Math.round(H * (wide ? 0.84 : 0.8)), tall = Math.min(W * 1.04, H * (wide ? 0.64 : 0.54)), robot = { x: 0, y: wide ? 40 : 24, h: tall, s: tall / 480 };
  const room = (k, grown) => { const e = makeEnv({ state: { ...state, stage: k, era: STAGES[k], grown, done: n, next: n + 1 }, cache: new Map(), top: 0 }); Object.assign(e, { W, H, cx: W / 2, open: W / 2, fy, top: fy, slab: 0, rise: H - fy, D: wide ? 1000 : 760, dpr, full: wide, robot, still: true, t: 40 }); e.P.f = e.D; e.cam.y = fy - H / 2; e.P.pos = [0, e.cam.y, -e.D]; e.view = [-fy - 4, H - fy + 4]; return e; };
  const old = room(stage - 1, n - 1), now = room(stage, n), era = STAGES[stage]; now.grow = 0;
  const figure = [0, 1].map(i => models().drawing(SentaiRobot.render(Array.from({ length: n }, (_, j) => j + 1), { cradle: false }).replace(/<\/svg>\s*$/, (i ? stage >= 3 : stage > 3) ? EYES + '</svg>' : '</svg>'), Math.round(400 * robot.s * dpr * 1.2), Math.round(560 * robot.s * dpr * 1.2)));
  await Promise.race([Promise.all([crewReady(STAGES[stage - 1]), crewReady(era), ...figure.map(f => f.ready), picturesReady(state.seasons.slice(0, n).map(s => s.id), [1, 2, 3, 4, 5, 6, 7, 8].map(k => n + k))]), new Promise(r => setTimeout(r, 1500))]);

  const clock = canvas.animate([{ opacity: 1 }, { opacity: 1 }], { duration: BEAT.end * 1000, fill: 'both' });
  const doors = shutters(era, W, H, dpr, n, 'THE HANGAR IS REBUILT');
  let raf = 0, told = false, swapped = false, A = null, Z = null;
  // the pieces the new room comes in, each with its moment
  const cols = wide ? 12 : 6, rows = Math.round(cols * H / W * (wide ? 1.05 : 0.86)), w = W / cols, h = H / rows, tiles = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const x = (i + 0.5) / cols, y = (j + 0.5) / rows, r = noise(i * 7 + j * 13 + stage), order = [0, 1 - y + 0.25 * r, 0.7 * Math.abs(x - 0.5) * 2 + 0.3 * (i % 2 ? y : 1 - y), x * 0.6 + y * 0.4 + 0.12 * r, Math.hypot((x - 0.5) * 1.2, y) + 0.06 * r][stage]; tiles.push({ i, j, r, order });
  }
  { const lo = Math.min(...tiles.map(q => q.order)), hi = Math.max(...tiles.map(q => q.order)); for (const q of tiles) q.from = lerp(BEAT.build, BEAT.built - 1.05, (q.order - lo) / (hi - lo)); tiles.sort((a, b) => a.from - b.from); }

  const picture = e => { const p = document.createElement('canvas'); p.width = canvas.width; p.height = canvas.height; const g = p.getContext('2d'); g.lineCap = g.lineJoin = 'round'; paint(g, e); return p; };
  function paint(g, e) { g.save(); g.setTransform(dpr, 0, 0, dpr, W / 2 * dpr, fy * dpr); hangar.draw(g, e); g.restore(); }

  function frame() {
    const t = (clock.currentTime || 0) / 1000;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.lineCap = c.lineJoin = 'round'; c.clearRect(0, 0, W, H);
    if (t > BEAT.shut + 0.05 && t < BEAT.shut2 + 0.9) try { if (!A) A = picture(old); else if (!Z) Z = picture(now); if (A) scene(t); } catch (error) { if (!told) { told = true; console.error(error); } }
    if (t > BEAT.shut2 + 0.95) toHangar();
    const shut = t < BEAT.open ? up(t, 0, BEAT.shut) : t < BEAT.shut2 ? 1 - up(t, BEAT.open, BEAT.clear) : up(t, BEAT.shut2, BEAT.shut2 + 0.8) * (1 - up(t, BEAT.open2, BEAT.end));
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (shut > 0) doors(c, shut);
    if (clock.playState === 'finished' || clock.playState === 'idle' || !canvas.isConnected) return;
    raf = requestAnimationFrame(frame);
  }
  // behind the closed doors: to the hangar's floor, with the new room in place
  function toHangar() {
    if (swapped) return; swapped = true; before?.();
    const box = document.querySelector('[data-floor="hangar"]').getBoundingClientRect(), y = Math.max(0, Math.round(scrollY + box.top + Math.min(0, (box.height - H) / 2) - 8)); if (hold) hold.to(y); else scrollTo({ top: y, behavior: 'instant' });
  }

  function scene(t) {
    const near = 1.13 - 0.13 * up(t, BEAT.open, BEAT.built) + 0.05 * Math.sin(Math.PI * at(t, BEAT.step, BEAT.done + 1)), step = at(t, BEAT.step, BEAT.done);
    const thud = stage === 1 && t > BEAT.step + 0.55 ? 7 * Math.exp(-(t - BEAT.step - 0.55) * 9) * Math.cos((t - BEAT.step - 0.55) * 34) : 0;
    c.save(); c.translate(W / 2, fy - robot.y - robot.h * 0.5 + thud); c.scale(near, near); c.translate(-W / 2, -(fy - robot.y - robot.h * 0.5));
    if (t < BEAT.built) {
      c.drawImage(A, 0, 0, W, H);
      if (Z) for (const q of tiles) piece(q, t);
    } else { now.grow = step; now.still = false; now.t = 40 + t - BEAT.built; now.dt = 0.03; paint2(); }
    // the hands that do it, waving the pieces in from either side
    c.save(); c.translate(W / 2, fy); hands(t); c.restore();
    figureAt(t, step);
    if (stage === 1 && t > BEAT.step + 0.5) ring(t - BEAT.step - 0.55);
    c.restore();
    if (t > BEAT.done - 0.2) confetti(c, t - BEAT.done + 0.2, W, H);
    plate(c, t - BEAT.plate, W, H, era.title, n + ' SEASONS · ' + LINES[stage], 0.87);
  }
  function paint2() { c.save(); c.translate(W / 2, fy); hangar.draw(c, now); c.restore(); }

  // One piece on its way into place; u runs 0 to 1, then it stays.
  function piece({ i, j, r, from }, t) {
    const long = [0, 0.75, 0.95, 0.8, 0.9][stage], u = (t - from) / long; if (u <= 0) return;
    const x = i * w, y = j * h, src = () => c.drawImage(Z, x * dpr, y * dpr, w * dpr, h * dpr, x, y, w + 0.6, h + 0.6);
    if (u >= 1) { src(); const cool = 1 - (u - 1) * 2.2; if (cool > 0) landed(x, y, cool, r, u - 1); return; }
    const v = ease(u); c.save();
    if (stage === 1) { // steel plates swing in from behind the viewer and land with dust
      const k = 1 + 1.7 * (1 - v) ** 1.6, dx = (r - 0.5) * W * 0.9 * (1 - v), dy = -H * 0.34 * (1 - v) * (0.4 + r); c.translate(x + w / 2 + dx, y + h / 2 + dy); c.rotate((r - 0.5) * 1.7 * (1 - v)); c.scale(k, k); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 26 * (1 - v); c.translate(-x - w / 2, -y - h / 2); c.fillStyle = era.steel; c.fillRect(x, y, w, h); c.shadowBlur = 0; src(); edge(x, y, 1 - v * 0.7);
    } else if (stage === 2) { // modules ride in on rails, up out of the floor and down from the roof
      const s = (i + j) % 2 ? 1 : -1, dy = s * (H * 0.9) * (1 - v); line(c, [[x + w * 0.5, 0], [x + w * 0.5, H]], rgba(era.floorLine, 0.3 * (1 - v)), 2); c.translate(0, dy); c.fillStyle = '#1b2430'; c.fillRect(x - 3, y - 3, w + 6, h + 6); src(); edge(x, y, 1 - v * 0.5); for (const q of [0.1, 0.9]) { c.fillStyle = era.floorLine; c.fillRect(x + w * q - 4, s > 0 ? y + h : y - 12, 8, 12); }
    } else if (stage === 3) { // panes turn over, dark glass first, then the lit room
      const a = Math.cos(v * Math.PI), k = Math.max(0.02, Math.abs(a)); c.translate(x + w / 2, 0); c.scale(k, 1); c.translate(-x - w / 2, 0); if (a > 0) { c.drawImage(A, x * dpr, y * dpr, w * dpr, h * dpr, x, y, w, h); c.fillStyle = rgba('#081024', 1 - a); c.fillRect(x, y, w, h); } else { src(); c.fillStyle = rgba('#bfe6ff', 0.5 * (1 + a)); c.fillRect(x, y, w, h); } c.strokeStyle = rgba(era.accent, 0.9); c.lineWidth = 2.4 / k; c.strokeRect(x, y, w, h);
    } else { // plates slide out from the middle of the roof down the round wall, each with a line of light ahead of it
      const cx = W / 2, px = x + w / 2, dx = (cx - px) * (1 - v), dy = -(y + h) * 0.75 * (1 - v); c.globalAlpha = clamp(u * 4, 0, 1); c.translate(px + dx, y + h / 2 + dy); const k = 0.35 + 0.65 * v; c.scale(k, k); c.translate(-px, -y - h / 2); c.shadowColor = rgba(era.lamp, 0.9); c.shadowBlur = 22 * (1 - v); c.fillStyle = '#e8eef2'; c.fillRect(x, y, w, h); c.shadowBlur = 0; src(); edge(x, y, 1 - v * 0.6);
    }
    c.restore();
  }
  function edge(x, y, a) { c.strokeStyle = rgba(light(era.steel, 0.5), a); c.lineWidth = 3; c.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3); c.strokeStyle = rgba('#0c1016', a); c.lineWidth = 1; c.strokeRect(x + 4, y + 4, w - 8, h - 8); }
  // what a piece leaves behind as it seats: dust, a line of welds, a glow that cools
  function landed(x, y, a, r, u) {
    if (stage === 1) { for (let k = 0; k < 5; k++) { const s = k % 2 ? 1 : -1; glow(c, x + w / 2 + s * (w * 0.4 + 50 * u * noise(k + r * 9)), y + h * (0.3 + 0.7 * noise(k * 3 + r * 5)), 16 + 60 * u, '#d9c3a2', 0.34 * a); } c.strokeStyle = rgba('#ffc46a', 0.55 * a); c.lineWidth = 2; c.strokeRect(x, y, w, h); }
    else { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba(stage === 4 ? era.floorLine : era.accent, 0.7 * a); c.lineWidth = 2.4; c.strokeRect(x, y, w, h); c.restore(); }
  }
  // the robot, through all of it: hanging in its chains, then on its own feet
  function figureAt(t, step) {
    const s = robot.s, pic = figure[t < BEAT.built ? 0 : 1], drop = stage === 1 ? (step <= 0 ? 0 : step < 0.24 ? -10 * Math.sin(step / 0.24 * Math.PI) : 0) : 0, sway = stage === 1 && t < BEAT.step ? 0.012 * Math.sin(t * 1.7) * up(t, BEAT.open, BEAT.clear) : 0;
    const X = W / 2, Y = fy - robot.y + drop; c.save(); c.translate(X, Y - robot.h); c.rotate(sway); c.translate(-X, -(Y - robot.h));
    c.drawImage(pic, X - 200 * s, Y - 534 * s, 400 * s, 560 * s); c.restore();
    if (stage === 3 && t > BEAT.built) { const a = up(t, BEAT.step + 0.7, BEAT.done), y = Y - (534 - 74.5) * s; c.save(); c.globalCompositeOperation = 'lighter'; glow(c, X, y, 120 * s * (0.6 + a), '#7ff0ff', 0.7 * a * (1 - 0.55 * at(t, BEAT.done, BEAT.done + 2))); c.restore(); if (a < 1) { c.fillStyle = rgba('#12202c', (1 - a) * 0.94); poly(c, [[X - 12.5 * s, y - 4 * s], [X + 12.5 * s, y - 4 * s], [X + 10.4 * s, y + 4 * s], [X - 10.4 * s, y + 4 * s]], rgba('#12202c', (1 - a) * 0.94)); } }
    if (stage === 4 && t > BEAT.built) { // power climbs the robot from the turntable, once
      const u = at(t, BEAT.step + 0.6, BEAT.done + 0.3), y = lerp(Y, Y - robot.h * 1.05, u), a = Math.sin(u * Math.PI); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, X, y, robot.h * 0.34, era.floorLine, 0.62 * a); c.strokeStyle = rgba('#fff3cf', 0.85 * a); c.lineWidth = 3; c.beginPath(); c.ellipse(X, y, robot.h * 0.3, robot.h * 0.05, 0, 0, tau); c.stroke(); c.restore(); }
  }
  // the ring of dust as its feet take the weight
  function ring(u) { if (u < 0 || u > 1.6) return; for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1, d = robot.h * (0.16 + 0.42 * Math.sqrt(u) * (0.5 + noise(i))); glow(c, W / 2 + s * d, fy - robot.y + 4 - 34 * u * noise(i + 4), 18 + 46 * u, '#e6d6ba', 0.5 * (1 - u / 1.6)); } }
  function hands(t) {
    const e = old, joy = t > BEAT.done - 0.3, size = wide ? 92 : 70, spots = wide ? [-0.44, -0.37, -0.3, 0.3, 0.37, 0.44] : [-0.43, -0.33, 0.33, 0.43];
    spots.forEach((u, i) => { const flip = u < 0, x = u * W, beat = Math.floor(t * 2 + i * 0.6); const who = crew(t < BEAT.built ? old.state.era : era, i, joy ? ['cheer', 'wave0', 'cheer', 'wave1'][beat % 4] : t < BEAT.build ? 'look' : ['reach', 'wave0', 'look', 'wave1'][Math.floor(t * 0.9 + i) % 4], i === 0 && wide ? 'officer' : 'worker');
      stand(c, e, who, x, wide ? -26 : -34, -46 - 14 * (i % 2), size, { flip }); });
  }

  const still = ev => { if (ev.cancelable) ev.preventDefault(); };
  canvas.addEventListener('wheel', still, { passive: false }); canvas.addEventListener('touchmove', still, { passive: false });
  try { frame(); await clock.finished; } catch { /* cancelled */ } finally {
    cancelAnimationFrame(raf);
    toHangar();
    canvas.remove(); clock.cancel(); wake();
  }
}
