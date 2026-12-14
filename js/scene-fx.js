// Roll-call scene effects: a transparent canvas over the season's SVG scene for what line art can't do well:
// rain, a new random lightning bolt each strike, sparks. The SVG keeps its own CSS life underneath.
// Each season only declares which effects it uses and where, in the scene's own units (the 360x128 viewBox).
// The loop runs at ~30 fps and only while the roll-call is on screen; it stops for Pause motion, reduced motion,
// a background tab and while an install plays. When stopped it leaves one still frame (a bolt mid-strike).
export const FX = {
  denziman: { rain: { count: 70, slant: .3 }, bolt: { to: [281, 28], every: [2600, 6500] } },
};

const COLOURS = { rain: 'rgba(143,242,172,.33)', bolt: '230,255,230', glow: '#7be79a', spark: '214,255,214', flash: '123,231,154' };
const FRAME = 1000 / 30;

let current = null;

export function startFx(box, id) {
  stopFx();
  const config = FX[id];
  const svg = box.querySelector('svg');
  if (!config || !svg) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'scene-fx';
  canvas.setAttribute('aria-hidden', 'true');
  box.append(canvas);
  const g = canvas.getContext('2d');
  const state = { canvas, g, svg, config, map: null, w: 0, h: 0, drops: [], bolt: null, flash: 0, sparks: [], next: 0,
    visible: true, timer: 0, raf: 0, last: 0, stillDrawn: false };
  current = state;

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const r = box.getBoundingClientRect();
    state.w = r.width; state.h = r.height;
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    // scene units -> canvas pixels, through the SVG's own fit (viewBox + preserveAspectRatio)
    const m = svg.getScreenCTM();
    if (!m) return;
    const pt = (x, y) => { const p = new DOMPoint(x, y).matrixTransform(m); return [p.x - r.left, p.y - r.top]; };
    const [x0, y0] = pt(0, 0), [x1, y1] = pt(1, 1);
    state.map = (x, y) => [x0 + (x1 - x0) * x, y0 + (y1 - y0) * y];
    state.scale = Math.abs(x1 - x0);
    if (config.rain) state.drops = Array.from({ length: config.rain.count }, () => [Math.random() * state.w * 1.2, Math.random() * state.h, 2 + Math.random() * 2.5]);
    state.stillDrawn = false;
  };
  state.ro = new ResizeObserver(resize); state.ro.observe(box);
  state.io = new IntersectionObserver(([e]) => { state.visible = e.isIntersecting; }); state.io.observe(box);
  resize();
  state.next = performance.now() + 900;
  loop(state);
}

export function stopFx() {
  if (!current) return;
  cancelAnimationFrame(current.raf); clearTimeout(current.timer);
  current.ro.disconnect(); current.io.disconnect();
  current.canvas.remove();
  current = null;
}

function moving(state) {
  return state.visible && !document.hidden && document.documentElement.dataset.motion !== 'paused'
    && !matchMedia('(prefers-reduced-motion: reduce)').matches && !document.getElementById('keys')?.inert;
}

function loop(state) {
  if (current !== state) return;
  if (!moving(state)) {
    if (!state.stillDrawn && state.map) { drawStill(state); state.stillDrawn = true; }
    state.timer = setTimeout(() => loop(state), 400);
    return;
  }
  state.stillDrawn = false;
  state.raf = requestAnimationFrame(now => {
    if (now - state.last >= FRAME && state.map) { step(state, now, Math.min(2, (now - state.last) / FRAME || 1)); state.last = now; }
    loop(state);
  });
}

function step(state, now, k) {
  const { g, w, h, config } = state;
  g.clearRect(0, 0, w, h);
  if (state.flash > 0) {
    g.fillStyle = `rgba(${COLOURS.flash},${state.flash * .22})`; g.fillRect(0, 0, w, h * .45);
    state.flash -= .06 * k;
  }
  if (config.rain) rain(state, k);
  if (config.bolt) {
    if (now > state.next) { strike(state); const [a, b] = config.bolt.every; state.next = now + a + Math.random() * (b - a); }
    if (state.bolt) { drawBolt(state, state.bolt.pts, state.bolt.life); state.bolt.life -= .07 * k; if (state.bolt.life <= 0) state.bolt = null; }
    sparks(state, k);
  }
}

function rain(state, k) {
  const { g, w, h, drops, config } = state;
  const slant = config.rain.slant ?? .25;
  g.strokeStyle = COLOURS.rain; g.lineWidth = 1;
  g.beginPath();
  for (const d of drops) {
    g.moveTo(d[0], d[1]); g.lineTo(d[0] - 6 * slant, d[1] + 6);
    if (k) { d[1] += d[2] * 2 * k; d[0] -= d[2] * 2 * slant * k; if (d[1] > h) { d[1] = -8; d[0] = Math.random() * w * 1.2; } }
  }
  g.stroke();
}

function boltPath(state) {
  const [tx, ty] = state.map(...state.config.bolt.to);
  const pts = [[tx - 26 + Math.random() * 52, -6]];
  while (pts.at(-1)[1] < ty - 6) {
    const [x, y] = pts.at(-1), left = ty - y;
    pts.push([x + (tx - x) * .35 + (Math.random() - .5) * 18, y + Math.min(left - 2, 5 + Math.random() * 8)]);
  }
  pts.push([tx, ty]);
  return pts;
}

function strike(state) {
  const pts = boltPath(state);
  state.bolt = { pts, life: 1 }; state.flash = 1;
  const [tx, ty] = pts.at(-1);
  state.sparks = Array.from({ length: 12 }, () => ({ x: tx, y: ty, vx: (Math.random() - .5) * 3, vy: -Math.random() * 2.4, life: 1 }));
}

function drawBolt(state, pts, life) {
  const { g } = state;
  g.save();
  g.strokeStyle = `rgba(${COLOURS.bolt},${life})`; g.lineWidth = 1.6; g.shadowColor = COLOURS.glow; g.shadowBlur = 8;
  g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
  const [tx, ty] = pts.at(-1);
  g.fillStyle = `rgba(${COLOURS.bolt},${life})`; g.beginPath(); g.arc(tx, ty, 2.2, 0, Math.PI * 2); g.fill();
  g.restore();
}

function sparks(state, k) {
  const { g } = state;
  for (const s of state.sparks) {
    if (s.life <= 0) continue;
    g.fillStyle = `rgba(${COLOURS.spark},${s.life})`; g.fillRect(s.x, s.y, 1.4, 1.4);
    s.x += s.vx * k; s.y += s.vy * k; s.vy += .18 * k; s.life -= .035 * k;
  }
}

// the still frame for Pause motion and reduced motion: rain hangs, and the bolt is caught mid-strike
function drawStill(state) {
  const { g, w, h, config } = state;
  g.clearRect(0, 0, w, h);
  if (config.rain) rain(state, 0);
  if (config.bolt) drawBolt(state, state.stillBolt ??= boltPath(state), 1);
}
