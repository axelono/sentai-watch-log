// Roll-call signature events: each season's "moment", like Denziman's thunderbolt. An event fires at a random
// interval, is shaped differently every time, builds, peaks and settles, and makes part of the drawing react at
// the peak. Events are made of general steps (burst, streak, ring, bolt, beam, scribble, glitch) configured per
// season in scene units (the 360x128 viewBox). Drawn on the same canvas as the atmosphere, inside the same
// 144-360 window. Pause motion and reduced motion show one event caught at its peak.
const tau = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const pick = list => list[Math.floor(Math.random() * list.length)];
const point = spot => spot.length === 4 ? [rand(spot[0], spot[0] + spot[2]), rand(spot[1], spot[1] + spot[3])] : spot;
const ease = p => 1 - (1 - p) ** 3;
const wave = p => Math.sin(Math.PI * Math.min(1, Math.max(0, p)));

// prettier-ignore
export const EVENTS = {
  sunvulcan: { every: [4, 8], react: '.sun', steps: [
    { kind: 'ring', at: [296, 104], radius: 34, aspect: .55, dur: 1.4 },
    { kind: 'beam', from: [296, 104], to: [150, 118, 110, 6], width: 3, dur: 1.2, delay: .2 },
    { kind: 'burst', at: [296, 104], count: 22, speed: 1.6, dir: -90, spread: 160, gravity: .01, life: 1.4 } ] },
  'goggle-v': { every: [3.5, 7], react: '.gem', steps: [
    { kind: 'burst', at: [344, 82], count: 20, speed: 1.4, dir: -90, spread: 360, gravity: .015, life: 1, shape: 'star' },
    { kind: 'streak', from: [344, 80], to: [[246, 58], [276, 66], [324, 42]], arc: -18, dur: .9, tail: .35, head: 'star', delay: .15 } ] },
  dynaman: { every: [3, 7], react: '.nucleus', steps: [
    { kind: 'ring', at: [286, 40], radius: 22, dur: .9 },
    { kind: 'streak', from: [286, 40], to: [190, 6, 160, 30], arc: -14, dur: .8, tail: .5, head: 'dot', id: 'shot' },
    { kind: 'burst', at: 'shot', count: 30, speed: 1.6, spread: 360, gravity: .025, life: 1.3, delay: .8 } ] },
  bioman: { every: [3.5, 7.5], react: '.gear', steps: [
    { kind: 'ring', at: [290, 40], radius: 34, dur: 1.2 },
    { kind: 'burst', at: [290, 52], count: 34, speed: 1.3, dir: 90, spread: 70, gravity: .03, life: 1.8, delay: .1 } ] },
  changeman: { every: [3, 6.5], react: { sel: '.col', one: true }, steps: [
    { kind: 'burst', at: 'reactTop', count: 24, speed: 1.7, dir: -90, spread: 30, gravity: -.01, life: 1.2 },
    { kind: 'ring', at: 'reactBottom', radius: 70, aspect: .1, width: 1.6, dur: 1.3, delay: .05 },
    { kind: 'burst', at: [250, 120], count: 18, speed: 1, dir: -90, spread: 120, gravity: .05, life: .9, colour: '#a9c99c', delay: .1 } ] },
  flashman: { every: [4, 8], choices: [
    { steps: [ { kind: 'streak', from: [300, 0, 60, 14], to: [170, 40, 90, 30], dur: .7, tail: .4, head: 'dot' } ] },
    { react: { sel: '.star', stagger: .12 }, steps: [ { kind: 'ring', at: [226, 30], radius: 30, dur: 1.4 },
      { kind: 'burst', at: [226, 30], count: 24, speed: 1.4, spread: 360, gravity: 0, life: 1.1, shape: 'star' } ] } ] },
  maskman: { every: [3.5, 7], react: '.fall', steps: [
    { kind: 'ring', at: [224, 102], radius: 56, aspect: .38, width: 1.6, dur: 1.3 },
    { kind: 'ring', at: [224, 102], radius: 40, aspect: .38, dur: 1.1, delay: .18 },
    { kind: 'burst', at: [314, 114], count: 26, speed: 1.5, dir: -90, spread: 80, gravity: .06, life: 1.1, delay: .25 } ] },
  liveman: { every: [3.5, 7], choices: [
    { react: '.waves', steps: [ { kind: 'streak', from: [282, 126, 24, 2], to: [326, 126, 30, 2], arc: -30, dur: 1.2, tail: .25, head: 'dolphin', id: 'leap' },
      { kind: 'burst', at: 'leap', count: 22, speed: 1.4, dir: -90, spread: 90, gravity: .07, life: 1, delay: 1.15 } ] },
    { steps: [ { kind: 'streak', from: [236, 34], to: [176, 104, 70, 8], arc: 10, dur: .9, tail: .4, head: 'bird' } ] } ] },
  turboranger: { every: [5, 9], react: { sel: '.light', stagger: .35 }, steps: [
    { kind: 'streak', path: [[176, 118], [216, 106], [274, 102], [316, 99], [350, 92]], dur: .9, tail: .45, head: 'car', delay: 1.8, id: 'lap' },
    { kind: 'burst', at: [274, 102], count: 16, speed: 1.2, dir: -120, spread: 70, gravity: .05, life: .8, delay: 2.15 } ] },
  fiveman: { every: [4, 8], choices: [
    { react: '.chalk', steps: [ { kind: 'scribble', area: [192, 34, 150, 50], dur: 2.4 } ] },
    { react: '.blink', steps: [ { kind: 'beam', from: [332, 25], to: [190, 80, 120, 4], width: 7, dur: 1.4, sweep: true } ] } ] },
  jetman: { every: [3, 6.5], react: '.rift', steps: [
    { kind: 'bolt', from: [304, 6, 8, 4], to: [298, 30, 16, 20], branches: 3, dur: .6 },
    { kind: 'bolt', from: [304, 20, 8, 10], to: [270, 10, 70, 40], branches: 1, dur: .5, delay: .12 },
    { kind: 'burst', at: [305, 28], count: 20, speed: 1.3, spread: 360, gravity: 0, life: .7, delay: .1 } ] },
  zyuranger: { every: [3.5, 7.5], react: '.lava', steps: [
    { kind: 'ring', at: [284, 56], radius: 14, aspect: .5, dur: .7 },
    { kind: 'burst', at: [284, 54], count: 40, speed: 2.1, dir: -90, spread: 70, gravity: .06, life: 1.6, shape: 'ember' },
    { kind: 'burst', at: [284, 50], count: 10, speed: .5, dir: -90, spread: 40, gravity: -.004, life: 2.6, shape: 'puff', colour: '#8fb59a', delay: .15 } ] },
  dairanger: { every: [5, 9], react: '.pearl', steps: [
    { kind: 'streak', from: [150, 46, 10, 40], to: [350, 30, 10, 50], wave: 9, dur: 3, tail: .55, head: 'dragon', width: 2.4 },
    { kind: 'ring', at: [292, 22], radius: 18, dur: 1.2, delay: 1.5 } ] },
  kakuranger: { every: [4, 8], react: '.lamp', steps: [
    { kind: 'streak', from: [350, 20, 10, 30], to: [180, 20, 40, 50], arc: -6, dur: .8, tail: .3, head: 'shuriken' } ] },
  ohranger: { every: [4, 8], react: { sel: '.red', stagger: .18 }, steps: [
    { kind: 'ring', at: [272, 44], radius: 16, dur: .8 },
    { kind: 'beam', from: [272, 42], to: [262, 0, 20, 2], width: 4, dur: 1.4, delay: .1 },
    { kind: 'burst', at: [272, 40], count: 18, speed: 1.2, spread: 360, gravity: 0, life: .9, delay: .1 } ] },
  carranger: { every: [5, 9], react: { sel: '.sign', delay: .9 }, steps: [
    { kind: 'streak', path: [[362, 118], [300, 118], [240, 119], [142, 120]], dur: 2.2, tail: .12, head: 'headlights' } ] },
  megaranger: { every: [3.5, 7], react: '.invaders', steps: [
    { kind: 'streak', path: [[337, 104], [337, 92], [310, 92], [300, 60], [272, 56]], dur: .7, tail: .5, head: 'dot' },
    { kind: 'glitch', area: [222, 30, 72, 50], dur: .9, delay: .6 } ] },
  gingaman: { every: [4.5, 8.5], react: '.eye', steps: [
    { kind: 'ring', at: [330, 98], radius: 10, dur: .8 },
    { kind: 'burst', at: [267, 48], count: 26, speed: 1.1, dir: 160, spread: 60, gravity: .02, life: 2.4, shape: 'leaf', delay: .3 } ] },
};

// ---- steps: each returns { at (start, s), dur, draw(g, p) } with random shape chosen now
function burst(o, ctx) {
  const [x, y] = ctx.resolve(o.at);
  const ps = Array.from({ length: o.count ?? 20 }, () => {
    const a = ((o.dir ?? 0) + rand(-1, 1) * (o.spread ?? 360) / 2) * Math.PI / 180, v = (o.speed ?? 1.4) * rand(.4, 1);
    return { vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rand(0, tau), s: rand(.6, 1.2) };
  });
  const life = o.life ?? 1, g0 = o.gravity ?? .03, frames = life * 30;
  return { dur: life, draw(g, p) {
    const f = p * frames, damp = (1 - .97 ** f) / .03;
    for (const q of ps) {
      const px = x + q.vx * damp, py = y + q.vy * damp + g0 * f * f / 2;
      g.globalAlpha = (1 - p) ** 1.2;
      if (o.shape === 'puff') { g.globalAlpha *= .25; dot(g, px, py, 1.5 + p * 5 * q.s); }
      else if (o.shape === 'leaf') { g.save(); g.translate(px + Math.sin(f / 6 + q.r) * 3, py); g.rotate(q.r + f / 10); g.beginPath(); g.ellipse(0, 0, 2.2 * q.s, .8, 0, 0, tau); g.fill(); g.restore(); }
      else if (o.shape === 'star') { const r = 2.6 * q.s * (1 - p); line(g, px - r, py, 2 * r, 0); line(g, px, py - r, 0, 2 * r); }
      else if (o.shape === 'ember') { line(g, px, py, -q.vx * 1.6, -q.vy * 1.6); }
      else dot(g, px, py, 1.15 * q.s);
    }
  } };
}
function streak(o, ctx) {
  const from = point(o.from ?? [0, 0]);
  const to = o.to ? point(Array.isArray(o.to[0]) ? pick(o.to) : o.to) : null;
  const path = o.path ?? (() => {
    const pts = [], n = 24;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      let x = from[0] + (to[0] - from[0]) * t, y = from[1] + (to[1] - from[1]) * t;
      if (o.arc) y += o.arc * rand(.7, 1.3) * 4 * t * (1 - t);
      if (o.wave) y += Math.sin(t * tau * 1.5 + ctx.seed * 6) * o.wave;
      pts.push([x, y]);
    }
    return pts;
  })();
  if (o.id) ctx.points[o.id] = path.at(-1);
  return { dur: o.dur ?? 1, draw(g, p) {
    const head = ease(p), tail = Math.max(0, head - (o.tail ?? .3));
    g.globalAlpha = Math.min(1, (1 - p) * 4);
    g.lineWidth = o.width ?? 1.8;
    g.beginPath();
    for (let i = 0; i <= 16; i++) { const [x, y] = along(path, tail + (head - tail) * i / 16); i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
    const [hx, hy] = along(path, head), [bx, by] = along(path, Math.max(0, head - .02));
    const ang = Math.atan2(hy - by, hx - bx);
    g.save(); g.translate(hx, hy); g.rotate(ang);
    if (o.head === 'shuriken') { g.rotate(p * 30); for (let k = 0; k < 4; k++) { g.rotate(tau / 4); line(g, 0, 0, 3, -1); } }
    else if (o.head === 'car') { g.fillRect(-4, -1.6, 8, 3.2); }
    else if (o.head === 'headlights') { g.globalAlpha *= .22; g.beginPath(); g.moveTo(0, 0); g.lineTo(-40, -8); g.lineTo(-40, 4); g.closePath(); g.fill(); g.globalAlpha /= .22; g.fillRect(-1, -2, 6, 3); }
    else if (o.head === 'dragon') { g.beginPath(); g.moveTo(4, 0); g.lineTo(-2, -2.5); g.lineTo(-1, 0); g.lineTo(-2, 2.5); g.closePath(); g.fill(); }
    else if (o.head === 'dolphin') { g.beginPath(); g.ellipse(0, 0, 5, 1.6, 0, 0, tau); g.fill(); line(g, -5, 0, -2, -2); line(g, -5, 0, -2, 2); }
    else if (o.head === 'bird') { line(g, 0, 0, -4, -3); line(g, 0, 0, -4, 3); }
    else if (o.head === 'star') { line(g, -2, 0, 4, 0); line(g, 0, -2, 0, 4); }
    else dot(g, 0, 0, 1.8);
    g.restore(); g.lineWidth = 1.5;
  } };
}
function ring(o, ctx) {
  const [x, y] = ctx.resolve(o.at), r0 = o.radius * rand(.85, 1.15);
  return { dur: o.dur ?? 1, draw(g, p) {
    const r = 1 + ease(p) * r0;
    g.globalAlpha = (1 - p) * .9; g.lineWidth = o.width ?? 1.8;
    g.beginPath(); g.ellipse(x, y, r, r * (o.aspect ?? 1), 0, 0, tau); g.stroke(); g.lineWidth = 1.5;
  } };
}
function jag(a, b, rough) {
  const pts = [a], n = 7;
  for (let i = 1; i < n; i++) { const t = i / n; pts.push([a[0] + (b[0] - a[0]) * t + rand(-rough, rough), a[1] + (b[1] - a[1]) * t + rand(-rough, rough)]); }
  pts.push(b); return pts;
}
function bolt(o) {
  const a = point(o.from), b = point(o.to), main = jag(a, b, 3.5);
  const branches = Array.from({ length: o.branches ?? 0 }, () => { const s = pick(main.slice(1, -1)); return jag(s, [s[0] + rand(-16, 16), s[1] + rand(-4, 14)], 2.5); });
  return { dur: o.dur ?? .6, draw(g, p) {
    g.globalAlpha = p < .15 ? 1 : (1 - p) * (Math.random() < .3 ? .4 : 1);
    g.lineWidth = 2.2;
    for (const pts of [main, ...branches]) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.lineWidth = 1.3; }
    g.lineWidth = 1.5;
  } };
}
function beam(o) {
  const a = point(o.from), b0 = point(o.to), b1 = o.sweep ? point(o.to) : b0;
  return { dur: o.dur ?? 1.2, draw(g, p) {
    const b = [b0[0] + (b1[0] - b0[0]) * p, b0[1] + (b1[1] - b0[1]) * p];
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2, w = (o.width ?? 3) / 2;
    g.globalAlpha = wave(p) * .35;
    g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0] + Math.cos(ang) * w, b[1] + Math.sin(ang) * w); g.lineTo(b[0] - Math.cos(ang) * w, b[1] - Math.sin(ang) * w); g.closePath(); g.fill();
    g.globalAlpha = wave(p); line(g, a[0], a[1], b[0] - a[0], b[1] - a[1]);
  } };
}
function scribble(o) {
  const [x, y, w, h] = o.area, cx = rand(x + 20, x + w - 20), cy = rand(y + 14, y + h - 14), s = rand(8, 14);
  const shapes = [
    () => Array.from({ length: 33 }, (_, i) => [cx + Math.cos(i / 32 * tau) * s, cy + Math.sin(i / 32 * tau) * s]),
    () => [[cx - s, cy + s], [cx + s, cy + s], [cx - s, cy - s], [cx - s, cy + s]],
    () => Array.from({ length: 25 }, (_, i) => { const t = i / 24 - .5; return [cx + t * 2.4 * s, cy - s + 4 * t * t * 2 * s]; }),
    () => [[cx - s * 1.4, cy], [cx + s * 1.2, cy], [cx + s * .6, cy - s * .5], [cx + s * 1.2, cy], [cx + s * .6, cy + s * .5]],
    () => Array.from({ length: 30 }, (_, i) => [cx - s * 1.4 + i * s * 2.8 / 29, cy + Math.sin(i / 29 * tau * 1.5) * s * .6]),
  ];
  const pts = pick(shapes)();
  return { dur: o.dur ?? 2.4, draw(g, p) {
    const upto = Math.min(1, p / .45);
    g.globalAlpha = p < .8 ? 1 : (1 - p) / .2;
    g.beginPath();
    const n = Math.max(2, Math.floor(pts.length * upto));
    pts.slice(0, n).forEach(([px, py], i) => i ? g.lineTo(px + rand(-.25, .25), py + rand(-.25, .25)) : g.moveTo(px, py));
    g.stroke();
  } };
}
function glitch(o) {
  const [x, y, w, h] = o.area;
  return { dur: o.dur ?? .8, draw(g, p) {
    g.globalAlpha = (1 - p) * .8;
    for (let i = 0; i < 9; i++) { if (Math.random() < .4) continue; g.fillRect(rand(x, x + w - 10), rand(y, y + h - 3), rand(4, 18), rand(1, 3)); }
  } };
}
const KINDS = { burst, streak, ring, bolt, beam, scribble, glitch };

function line(g, x, y, dx, dy) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx, y + dy); g.stroke(); }
function dot(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, tau); g.fill(); }
function along(pts, p) {
  const seg = Math.min(p * (pts.length - 1), pts.length - 1.00001), i = Math.max(0, Math.floor(seg)), f = seg - i;
  return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
}

// the drawing reacts at the peak: matching SVG elements flash bright for a moment
function react(svg, spec, start) {
  if (!spec) return;
  const o = typeof spec === 'string' ? { sel: spec } : spec;
  let nodes = [...svg.querySelectorAll(o.sel)];
  if (o.one && nodes.length) nodes = [pick(nodes)];
  nodes.forEach((node, i) => {
    node.animate([{ stroke: '#f0fff0', strokeWidth: '2.2px', opacity: 1 }, { }],
      { duration: 900, delay: (start + (o.delay ?? 0) + i * (o.stagger ?? 0)) * 1000, easing: 'ease-out' });
  });
  return nodes;
}

function stillNodes(svg, spec) {
  if (!spec) return [];
  const nodes = [...svg.querySelectorAll(typeof spec === 'string' ? spec : spec.sel)];
  return spec.one && nodes.length ? [nodes[0]] : nodes;
}

export function prepareEvents(id, svg) {
  const spec = EVENTS[id];
  return spec ? { spec, svg, live: [], next: rand(1.2, 2.5) } : null;
}

function fire(ev, now, still = false) {
  const base = ev.spec.choices ? { ...ev.spec, ...pick(ev.spec.choices) } : ev.spec;
  const ctx = { points: {}, seed: Math.random(), nodes: [] };
  ctx.nodes = (still ? stillNodes(ev.svg, base.react) : react(ev.svg, base.react, 0)) ?? [];
  const bboxOf = n => { try { return n.getBBox(); } catch { return null; } };
  ctx.resolve = at => {
    if (Array.isArray(at)) return point(at);
    if (ctx.points[at]) return ctx.points[at];
    const b = ctx.nodes[0] && bboxOf(ctx.nodes[0]);
    if (b && at === 'reactTop') return [b.x + b.width / 2, b.y];
    if (b && at === 'reactBottom') return [b.x + b.width / 2, b.y + b.height];
    return [252, 64];
  };
  for (const step of base.steps) {
    const made = KINDS[step.kind](step, ctx);
    ev.live.push({ ...made, start: now + (step.delay ?? 0), colour: step.colour });
  }
}

export function drawEvents(g, ev, now, still) {
  if (!ev) return;
  if (still) {
    if (!ev.stillLive) { const keep = ev.live; ev.live = []; fire(ev, 0, true); ev.stillLive = ev.live; ev.live = keep; }
    for (const s of ev.stillLive) draw(g, s, Math.min(.98, .35 + Math.max(0, -s.start) / s.dur));
    return;
  }
  if (now >= ev.next) { fire(ev, now); const [a, b] = ev.spec.every; ev.next = now + rand(a, b) + 2; }
  ev.live = ev.live.filter(s => now < s.start + s.dur);
  for (const s of ev.live) if (now >= s.start) draw(g, s, (now - s.start) / s.dur);
}
function draw(g, s, p) {
  g.save(); g.strokeStyle = g.fillStyle = s.colour ?? '#e2ffe2'; g.lineWidth = 1.5;
  g.shadowColor = '#7be79a'; g.shadowBlur = 4;
  s.draw(g, p); g.restore();
}
