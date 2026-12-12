// Bioman (1984): the machines over the page and the Bio Planet burning them away, the ride down the helix into the
// artery at the heart's pace, and the flatline-to-life landing with the cell bloom, the helix and the garden.
// Registers its theme in SentaiKeyTurnKit.themes; keys/key-turn.js plays it (see docs/DESIGN.md, "Part install").
(function (root) {
  'use strict';
  const { themes, svgEl, clamp, randomId, pageLayer } = root.SentaiKeyTurnKit;

  const BIF_RIDE = 11000;   // Bioman's ride down the helix and the artery, ms (Axel, 2026-12-12)

  // Bioman: the key's lime pulse runs across the page along a vein into the empty chest slot, which answers with a
  // heartbeat (lub-dub); each beat pumps lime light out through the parts already installed, like blood through veins.
  const BIO_LIME = '#d0ef72', BIO_GLOW = '#a6ec53', BIO_LIGHT = '#f1ffd1';
  const BIO_MEMBERS = ['#e8473c', '#3dbb5b', '#3c7fe0', '#f2c230', '#ff7fb0'];
  let bioCirculation = null; // the veins, handed from the cue to the landing

  async function chestHeartbeat({ robot, part, bbox, screen }) {
    // 1. the pulse crosses the page from the key's seal to the slot
    const page = screen && screen.key ? pageLayer() : null;
    if (page) {
      const { key: k, slot: t } = screen;
      const mx = (k.x + t.x) / 2, my = Math.min(k.y, t.y) - Math.max(40, Math.abs(k.x - t.x) * 0.25);
      const d = `M${k.x.toFixed(1)} ${k.y.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${t.x.toFixed(1)} ${t.y.toFixed(1)}`;
      const vein = svgEl('path', { d, fill: 'none', stroke: BIO_GLOW, 'stroke-width': 3, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1', opacity: 0.55 }, page);
      vein.style.filter = `drop-shadow(0 0 4px ${BIO_GLOW})`;
      const bead = svgEl('path', { d, fill: 'none', stroke: BIO_LIGHT, 'stroke-width': 7, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '0.12 1.2' }, page);
      bead.style.filter = `drop-shadow(0 0 8px ${BIO_LIME})`;
      vein.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 420, easing: 'ease-in', fill: 'forwards' });
      await bead.animate([{ strokeDashoffset: 0.12 }, { strokeDashoffset: -1 }], { duration: 460, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
      vein.animate([{ opacity: 0.55 }, { opacity: 0 }], { duration: 500, fill: 'forwards' }).finished.then(() => page.remove(), () => page.remove());
    }
    // 2. the heartbeat, and the circulation it starts
    const g = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, robot);
    const cx = bbox.x + bbox.width / 2, cy = bbox.y + bbox.height / 2;
    const glow = svgEl('ellipse', { cx, cy, rx: bbox.width * 0.62, ry: bbox.height * 0.62, fill: BIO_LIME }, g);
    glow.style.filter = `drop-shadow(0 0 12px ${BIO_GLOW})`;
    glow.style.transformBox = 'fill-box'; glow.style.transformOrigin = 'center';
    const veins = bioVeins(robot, part, cx, cy);
    if (veins) { veins.beat(0); veins.beat(250); }
    return glow.animate([
      { opacity: 0, transform: 'scale(.8)' }, { opacity: 0.75, transform: 'scale(1.05)', offset: 0.18 },
      { opacity: 0.15, transform: 'scale(.92)', offset: 0.42 }, { opacity: 0.6, transform: 'scale(1.1)', offset: 0.58 },
      { opacity: 0, transform: 'scale(1.2)' },
    ], { duration: 420, easing: 'ease-out' }).finished.then(() => g.remove(), () => g.remove());
  }

  // The veins: every outline of the installed parts (never the one being installed, never ghosts) traced in lime.
  // beat() sends pulses of light out along them, nearest parts first; they hold a faint glow through the flight.
  function bioVeins(robot, part, cx, cy) {
    if (bioCirculation) bioCirculation.remove();
    const layer = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, robot);
    const lines = [];
    const add = (g, hidden) => {
      for (const shape of g.querySelectorAll(':scope > path')) {
        if (!hidden && shape.getAttribute('stroke-dasharray')) continue; // a ghost outline, not an installed part
        const d = shape.getAttribute('d');
        const bb = shape.getBBox();
        const dist = Math.hypot(bb.x + bb.width / 2 - cx, bb.y + bb.height / 2 - cy);
        const base = svgEl('path', { d, stroke: BIO_GLOW, 'stroke-width': 2.2, opacity: 0 }, layer);
        const flow = svgEl('path', { d, stroke: BIO_LIGHT, 'stroke-width': 2.6, pathLength: 1, 'stroke-dasharray': '0.18 0.82', opacity: 0 }, layer);
        flow.style.filter = `drop-shadow(0 0 3px ${BIO_LIME})`;
        lines.push({ base, flow, dist, y: bb.y + bb.height / 2, newcomer: hidden });
      }
    };
    for (const g of robot.querySelectorAll(':scope > g[data-part-number]')) if (g !== part) add(g, false);
    if (!lines.length) { layer.remove(); return null; }
    const far = Math.max(...lines.map(l => l.dist)) || 1;
    const api = {
      beat(delay, only) {
        for (const l of lines) {
          if (only && !l.newcomer) continue;
          const lag = delay + (only ? 0 : 260 * l.dist / far);
          l.flow.animate([{ opacity: 0, strokeDashoffset: 0.18 }, { opacity: 1, offset: 0.15 }, { opacity: 0, strokeDashoffset: -0.82 }],
            { duration: 520, delay: lag, easing: 'ease-out' });
          l.base.animate([{ opacity: 0 }, { opacity: 0.8, offset: 0.2 }, { opacity: 0.28 }], { duration: 520, delay: lag, fill: 'forwards' });
        }
      },
      join(g) { add(g, true); },
      // a wave of life from the feet up: every vein lights in turn, lowest first
      wave(delay, duration) {
        const ys = lines.map(l => l.y), lo = Math.min(...ys), hi = Math.max(...ys), span = (hi - lo) || 1;
        for (const l of lines) {
          const lag = delay + duration * (hi - l.y) / span;
          l.flow.animate([{ opacity: 0, strokeDashoffset: 0.18 }, { opacity: 1, offset: 0.2 }, { opacity: 0, strokeDashoffset: -0.82 }],
            { duration: 700, delay: lag, easing: 'ease-out' });
          l.base.animate([{ opacity: 0.28 }, { opacity: 1, offset: 0.2 }, { opacity: 0.5 }], { duration: 900, delay: lag, fill: 'forwards' });
        }
      },
      fade(delay, duration) {
        return Promise.allSettled(lines.map(l => l.base.animate([{ opacity: 0.28 }, { opacity: 0.6, offset: 0.15 }, { opacity: 0 }],
          { duration, delay, fill: 'forwards' }).finished)).then(api.remove);
      },
      remove() { layer.remove(); if (bioCirculation === api) bioCirculation = null; },
    };
    bioCirculation = api;
    return api;
  }

  // Bioman flight (Axel's picks, 2026-12-12: zip down the helix, bloodstream ride, heartbeat pace, then "helix of
  // blood vessels" so the two read as one line). The part climbs to the top of a double helix whose strands are blood
  // vessels and slides down it like a zipper, the strands closing behind it; at the foot they uncoil into one artery
  // and it rides on to the robot with the same blood flowing beside it. It surges on every heartbeat and drifts between them, the
  // heart beating faster as it nears the robot, and a heart-monitor line traces its path. Stage pixels.
  let bioRelay = null;
  const bioD = pts => pts.map((p, i) => (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join(' ');

  // the heart monitor's trace, d ms after a beat: a small dip, the spike, a deeper dip, then the slow T wave
  function bioEcg(d) {
    if (!(d >= 0) || d >= 420) return 0;
    const seg = [[0, 0], [18, -0.18], [40, 1], [64, -0.4], [92, 0], [210, 0], [270, 0.24], [340, 0.24], [420, 0]];
    for (let i = 1; i < seg.length; i++) if (d <= seg[i][0]) {
      const [a, va] = seg[i - 1], [b, vb] = seg[i];
      return va + (vb - va) * (d - a) / (b - a);
    }
    return 0;
  }

  function bioRunGeo(start, slot, W, H) {
    W = Math.max(W, 200); H = Math.max(H, 200);
    const P = (x, y) => ({ x: clamp(x, 16, W - 16), y: clamp(y, 16, H - 16) });
    const T = P(W * 0.16, H * 0.09), E = P(W * 0.58, H * 0.45);
    const A1 = P(W * 0.24, H * 0.67), A2 = P(W * 0.5, H * 0.89);
    const A3 = P(Math.max(slot.x, W * 0.5) + W * 0.1, Math.max(slot.y + H * 0.18, (A2.y + slot.y) / 2));
    const pts = [], mark = {};
    // the climb from the bench to the top of the helix
    const qc = { x: start.x, y: T.y + (start.y - T.y) * 0.25 };
    for (let k = 0; k <= 24; k++) {
      const u = k / 24, v = 1 - u;
      pts.push({ x: v * v * start.x + 2 * v * u * qc.x + u * u * T.x, y: v * v * start.y + 2 * v * u * qc.y + u * u * T.y });
    }
    mark.helix0 = pts.length - 1;
    // down the helix's axis
    for (let k = 1; k <= 40; k++) pts.push({ x: T.x + (E.x - T.x) * k / 40, y: T.y + (E.y - T.y) * k / 40 });
    mark.helix1 = pts.length - 1;
    // the artery: a Catmull-Rom curve through its points into the slot
    const ctl = [T, E, A1, A2, A3, slot, slot], artery = [E];
    for (let s = 1; s < ctl.length - 2; s++) {
      const p0 = ctl[s - 1], p1 = ctl[s], p2 = ctl[s + 1], p3 = ctl[s + 2];
      for (let k = 1; k <= 24; k++) {
        const t = k / 24, t2 = t * t, t3 = t2 * t;
        const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        const p = { x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y) };
        pts.push(p); artery.push(p);
      }
    }
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    const L = cum[cum.length - 1] || 1;
    const acum = [0];
    for (let i = 1; i < artery.length; i++) acum.push(acum[i - 1] + Math.hypot(artery[i].x - artery[i - 1].x, artery[i].y - artery[i - 1].y));
    // the heartbeat: about 62 beats a minute at the bench, about 105 at the robot; each beat (lub) and its echo (dub)
    // push the part forward, and it drifts between them
    const D = BIF_RIDE, beats = [];
    for (let t = 420; t < D - 300;) { const I = 970 - 400 * Math.pow(t / D, 1.2); beats.push({ t, I }); t += I; }
    const vel = t => {
      let v = 0.2;
      for (const b of beats) {
        const d = t - b.t;
        if (d < -60 || d > b.I) continue;
        v += 1.7 * Math.exp(-Math.pow((d - 80) / (0.15 * b.I), 2)) + 0.6 * Math.exp(-Math.pow((d - 0.34 * b.I - 60) / (0.11 * b.I), 2));
      }
      return v;
    };
    const dt = 40, n = Math.round(D / dt), acc = [0];
    for (let i = 1; i <= n; i++) acc.push(acc[i - 1] + vel((i - 0.5) * dt) * dt);
    const posAt = (s, list = pts, c = cum) => {
      let lo = 0, hi = c.length - 1;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] <= s) lo = m; else hi = m; }
      const u = Math.min(1, Math.max(0, (s - c[lo]) / ((c[hi] - c[lo]) || 1)));
      return { x: list[lo].x + (list[hi].x - list[lo].x) * u, y: list[lo].y + (list[hi].y - list[lo].y) * u };
    };
    const sAtTime = t => {
      const f = clamp(t / dt, 0, n), i = Math.min(n - 1, Math.floor(f));
      return (acc[i] + (acc[i + 1] - acc[i]) * (f - i)) / acc[n] * L;
    };
    // the route: one point every 40 ms of the ride, each weighted so the part reaches it on time
    const route = [];
    let prev = { x: start.x, y: start.y };
    for (let i = 1; i <= n; i++) {
      const p = posAt(acc[i] / acc[n] * L);
      route.push({ x: p.x, y: p.y, w: dt / (Math.hypot(p.x - prev.x, p.y - prev.y) + 0.5) });
      prev = p;
    }
    const amp = clamp(Math.min(W, H) * 0.045, 10, 20);
    return { pts, route, beats, vel, sAtTime, T, E, artery, acum, posAt, hs0: cum[mark.helix0], hs1: cum[mark.helix1], amp, turns: 4.5, W, H };
  }

  // the run's art, drawn in the stage before the lift (Axel, 2026-12-12: "helix of blood vessels", one line): the
  // helix's two strands are blood vessels with blood running down inside them; ahead of the part they hang open, and
  // behind it they zip shut, rung by rung. At the bottom the strands uncoil and run together into the one artery
  // that carries on to the slot, so the blood that came down the helix flows on into the artery.
  function bioRunArt(stage, geo) {
    const mk = z => {
      const l = svgEl('svg', { 'aria-hidden': 'true' });
      l.style.cssText = `position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:${z}`;
      stage.appendChild(l);
      return l;
    };
    const back = mk(4), front = mk(6);
    const anims = [];
    const WALL = '#7a1d2a', LUMEN = '#c63a48';
    // the artery: twice as wide as one strand, since it is where the two meet
    const ad = bioD(geo.artery);
    const vessel = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, back);
    const halo = svgEl('path', { d: ad, stroke: BIO_GLOW, 'stroke-width': 28, opacity: 0.22, pathLength: 1, 'stroke-dasharray': '1 1' }, vessel);
    const wall = svgEl('path', { d: ad, stroke: WALL, 'stroke-width': 18, opacity: 0.9, pathLength: 1, 'stroke-dasharray': '1 1' }, vessel);
    const lumen = svgEl('path', { d: ad, stroke: LUMEN, 'stroke-width': 11, opacity: 0.85, pathLength: 1, 'stroke-dasharray': '1 1' }, vessel);
    halo.style.filter = 'blur(4px)';
    // the artery fills on from the foot of the helix after the helix is in place
    for (const p of [halo, wall, lumen]) anims.push(p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 900, delay: 520, easing: 'ease-in-out', fill: 'both' }));
    // the helix: two vessels, each drawn as wall and lumen, bright and zipped behind the part, dim and open ahead
    const helix = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, back);
    const glow = svgEl('g', { opacity: 0.5 }, helix), open = svgEl('g', { opacity: 0.55 }, helix), shut = svgEl('g', {}, helix);
    const vesselPair = (parent, w) => ({
      halo: parent === shut ? svgEl('path', { stroke: BIO_GLOW, 'stroke-width': w + 8, opacity: 0.25 }, glow) : null,
      wall: svgEl('path', { stroke: WALL, 'stroke-width': w }, parent),
      lumen: svgEl('path', { stroke: LUMEN, 'stroke-width': w * 0.55 }, parent),
    });
    const aO = vesselPair(open, 8), bO = vesselPair(open, 8), aZ = vesselPair(shut, 9), bZ = vesselPair(shut, 9);
    glow.style.filter = 'blur(3px)';
    const rungs = svgEl('path', { stroke: BIO_LIME, 'stroke-width': 2.2 }, helix);
    rungs.style.filter = `drop-shadow(0 0 3px ${BIO_GLOW})`;
    anims.push(helix.animate([{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 560, easing: 'ease-out', fill: 'both' }));
    const { T, E } = geo, ax = E.x - T.x, ay = E.y - T.y, al = Math.hypot(ax, ay) || 1, nx = -ay / al, ny = ax / al;
    const smooth = v => { const c = Math.max(0, Math.min(1, v)); return c * c * (3 - 2 * c); };
    // a strand's offset from the axis at f (0 top, 1 foot of the helix), with the zipper at u, at time t
    let zu = 0, zt = 0;
    const strandOff = (f, u = zu, t = zt) => {
      const ph = f * geo.turns * Math.PI * 2 * (1 - 0.3 * f) - t * 0.0022;   // the coil loosens towards the foot
      const op = smooth((f - u) / 0.12);
      const taper = 1 - smooth((f - 0.8) / 0.2);                             // the strands run together at the foot
      return (Math.sin(ph) * geo.amp * (1 - 0.35 * op) + op * geo.amp * 1.6) * taper;
    };
    const strandAt = (f, side, u, t) => {
      const off = strandOff(f, u, t) * side;
      return { x: T.x + ax * f + nx * off, y: T.y + ay * f + ny * off };
    };
    const setPair = (pair, d) => { for (const k of ['halo', 'wall', 'lumen']) if (pair[k]) pair[k].setAttribute('d', d || 'M0 0'); };
    let locked = 0;
    const zip = (u, t) => {
      zu = u; zt = t;
      const N = 72;
      let a1 = '', b1 = '', a2 = '', b2 = '', r = '', count = 0;
      for (let k = 0; k <= N; k++) {
        const f = k / N, pa0 = strandAt(f, 1, u, t), pb0 = strandAt(f, -1, u, t);
        const pa = `${pa0.x.toFixed(1)} ${pa0.y.toFixed(1)}`, pb = `${pb0.x.toFixed(1)} ${pb0.y.toFixed(1)}`;
        if (f <= u + 1 / N) { a1 += (a1 ? ' L' : 'M') + pa; b1 += (b1 ? ' L' : 'M') + pb; }
        if (f >= u - 1 / N) { a2 += (a2 ? ' L' : 'M') + pa; b2 += (b2 ? ' L' : 'M') + pb; }
        if (k % 3 === 0 && f < u && f < 0.86) { r += `M${pa} L${pb} `; count++; }
      }
      setPair(aZ, a1); setPair(bZ, b1); setPair(aO, a2); setPair(bO, b2);
      rungs.setAttribute('d', r || 'M0 0');
      // each rung that locks behind the part gives a small flash
      if (count > locked) {
        const f = (count - 1) * 3 / N, px = T.x + ax * f, py = T.y + ay * f;
        const spark = svgEl('circle', { cx: px, cy: py, r: geo.amp * 0.9, fill: BIO_LIGHT, opacity: 0 }, front);
        spark.style.transformBox = 'fill-box'; spark.style.transformOrigin = 'center';
        spark.animate([{ opacity: 0.9, transform: 'scale(.3)' }, { opacity: 0, transform: 'scale(1.4)' }], { duration: 300, easing: 'ease-out' })
          .finished.then(() => spark.remove(), () => spark.remove());
        locked = count;
      }
    };
    zip(0, 0);
    // the blood: one stream down both strands of the helix and on along the artery; a cell in a strand keeps to
    // its strand, and where the strands meet they all run on into the artery
    const Lh = al, La = geo.acum[geo.acum.length - 1] || 1, Lt = Lh + La;
    const blood = svgEl('g', {}, back);
    const cells = Array.from({ length: 46 }, (_, i) => {
      const lime = i % 6 === 5;
      const el = svgEl('circle', { cx: -99, cy: -99, r: lime ? 2 : 2.6 + Math.random() * 1.4, fill: lime ? BIO_LIGHT : '#ff5d63', stroke: lime ? BIO_LIME : '#ffd0d0', 'stroke-width': lime ? 1.4 : 1 }, blood);
      return { el, q: i / 46 + Math.random() * 0.01, strand: i % 2 ? 1 : -1, side: (Math.random() - 0.5) * 9 };
    });
    anims.push(blood.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 700, fill: 'both' }));
    // the blood flows at the heart's pace: it surges on each beat like the part
    const flow = (t, step) => {
      const adv = 0.17 * geo.vel(t) * step / Lt;
      for (const c of cells) {
        c.q = (c.q + adv) % 1;
        const s = c.q * Lt;
        let x, y;
        if (s < Lh) {
          const p = strandAt(s / Lh, c.strand);
          x = p.x; y = p.y;
        } else {
          const sa = s - Lh, p = geo.posAt(sa, geo.artery, geo.acum), p2 = geo.posAt(Math.min(La, sa + 2), geo.artery, geo.acum);
          const dx = p2.x - p.x, dy = p2.y - p.y, l = Math.hypot(dx, dy) || 1;
          const side = c.side * Math.min(1, sa / 40);                            // they spread out once in the artery
          x = p.x - dy / l * side; y = p.y + dx / l * side;
        }
        c.el.setAttribute('cx', x.toFixed(1));
        c.el.setAttribute('cy', y.toFixed(1));
      }
    };
    flow(0, 0);
    // a beat: every vessel swells, the glow brightens and the rungs flash
    const beat = () => {
      wall.animate([{ strokeWidth: 18 }, { strokeWidth: 23, offset: 0.25 }, { strokeWidth: 18 }], { duration: 360, easing: 'ease-out' });
      lumen.animate([{ strokeWidth: 11 }, { strokeWidth: 16, offset: 0.25 }, { strokeWidth: 11 }], { duration: 360, easing: 'ease-out' });
      halo.animate([{ opacity: 0.22 }, { opacity: 0.55, offset: 0.25 }, { opacity: 0.22 }], { duration: 420 });
      for (const pair of [aZ, bZ, aO, bO]) {
        const w = Number(pair.wall.getAttribute('stroke-width'));
        pair.wall.animate([{ strokeWidth: w }, { strokeWidth: w * 1.35, offset: 0.25 }, { strokeWidth: w }], { duration: 360, easing: 'ease-out' });
      }
      glow.animate([{ opacity: 0.5 }, { opacity: 1, offset: 0.25 }, { opacity: 0.5 }], { duration: 420 });
      rungs.animate([{ opacity: 1 }, { opacity: 0.4, offset: 0.2 }, { opacity: 1 }], { duration: 360 });
    };
    return { back, front, zip, flow, beat, ready: Promise.allSettled(anims.map(a => a.finished)) };
  }

  async function bioCue(ctx) {
    bioRelay = null;
    const { stage, start, slot } = ctx;
    const heart = chestHeartbeat(ctx);   // the key's pulse crosses the page and the heart answers
    if (typeof document === 'undefined' || !stage || !start || !slot) return heart;
    const sr = stage.getBoundingClientRect();
    const geo = bioRunGeo(start, slot, sr.width, sr.height);
    const art = bioRunArt(stage, geo);
    bioRelay = { geo, art };
    await Promise.allSettled([heart, art.ready]);
  }

  function bioRoute({ start, slot, stage }) {
    if (!start || !slot) return [];
    if (!bioRelay) {
      const sr = stage ? stage.getBoundingClientRect() : { width: 0, height: 0 };
      bioRelay = { geo: bioRunGeo(start, slot, sr.width, sr.height) };
    }
    return bioRelay.geo.route;
  }

  function bioTrail({ overlay, pieces, stage }) {
    const relay = bioRelay; bioRelay = null;
    if (!relay || !relay.art) return () => {};
    const { geo, art } = relay;
    const trace = svgEl('path', { fill: 'none', stroke: BIO_LIGHT, 'stroke-width': 2.6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, art.front);
    trace.style.filter = `drop-shadow(0 0 4px ${BIO_LIME})`;
    const hist = [], t0 = performance.now(), AMP = clamp(geo.amp * 1.2, 12, 22);
    let raf = 0, alive = true, next = 0, last = t0;
    const lastBeat = t => { let b = -1; for (const x of geo.beats) if (x.t <= t) b = x.t; else break; return b; };
    (function frame(stamp) {
      if (!alive) return;
      const now = stamp || performance.now(), t = now - t0;
      while (next < geo.beats.length && geo.beats[next].t <= t) {
        art.beat();
        if (bioCirculation) bioCirculation.beat(0);
        next++;
      }
      const s = geo.sAtTime(t);
      art.zip(clamp((s - geo.hs0) / ((geo.hs1 - geo.hs0) || 1), 0, 1), t);
      art.flow(t, Math.min(60, now - last)); last = now;
      // the heart monitor's line, drawn along the path behind the part
      const o = stage.getBoundingClientRect(), r = pieces[0].getBoundingClientRect();
      hist.push({ x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2, t });
      while (hist.length > 2 && t - hist[0].t > 1800) hist.shift();
      if (hist.length > 2) {
        let d = '';
        for (let k = 0; k < hist.length; k++) {
          const p = hist[Math.max(0, k - 1)], q = hist[Math.min(hist.length - 1, k + 1)];
          const dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy);
          const lb = lastBeat(hist[k].t), v = lb < 0 || l < 0.01 ? 0 : bioEcg(hist[k].t - lb) * AMP;
          const x = hist[k].x + (l ? dy / l : 0) * v, y = hist[k].y - (l ? dx / l : 0) * v;
          d += (k ? ' L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
        }
        trace.setAttribute('d', d);
      }
      raf = requestAnimationFrame(frame);
    })();
    return () => {
      alive = false; cancelAnimationFrame(raf);
      for (const l of [art.back, art.front]) {
        l.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: 'forwards' }).finished.then(() => l.remove(), () => l.remove());
      }
    };
  }

  // Bioman landing (Axel's picks, 2026-12-12: flatline to life, cell division bloom, garden in the bay, robot comes
  // alive). On contact the bay dims to a heart monitor whose line runs flat while Bio Particles from all over the bay
  // spiral into the chest. The line spikes and the heart starts: the chest flares, and each beat sends a lime
  // shockwave out past the walls. Light from the chest splits into cells that keep dividing until they fill the bay,
  // then fold back into the giant helix while Bio Particles rain. Vines and flowers in the members' colours grow from
  // the floor and walls; a wave of life runs up the installed parts and two eyes open where the head will go; the
  // rhythm settles, the helix unwinds and the lights come back. Robot units.
  function bioLanding({ robot, part, bbox }) {
    const bay = robot.ownerSVGElement || robot;
    const vb = bay.viewBox && bay.viewBox.baseVal && bay.viewBox.baseVal.width ? bay.viewBox.baseVal : { x: 0, y: 0, width: 400, height: 560 };
    const cx = bbox.x + bbox.width / 2, cy = bbox.y + bbox.height / 2;
    const LIFE = 1800;
    // the cells hold the full bloom for a few beats, then gather onto the helix pair by pair, top first, each pair
    // flashing as it locks, and stay there as the helix's beads until it unwinds (Axel, 2026-12-12: "hold the full
    // bloom", "visible gathering", "cells stay on the helix", "lock flash")
    const GENS = 6, GEN = 380, CELLS = LIFE + 150, BLOOM = CELLS + GEN * GENS, GATHER = BLOOM + 2400;
    const PAIR_GAP = 70, TRAVEL = 1400, LOCKED = GATHER + PAIR_GAP * 31 + TRAVEL, HELIX = LOCKED + 150;
    const BEATS = [0, 640, 1420].map(t => LIFE + t);
    while (BEATS[BEATS.length - 1] < HELIX + 3700) BEATS.push(BEATS[BEATS.length - 1] + 750);
    const after = t => BEATS.find(b => b >= t);
    const GARDEN = HELIX + 200, ALIVE = after(HELIX + 1500), EYES = after(ALIVE + 1), END = BEATS[BEATS.length - 1] + 900;
    const UNWIND = END - 900;
    const anims = [], keep = a => (anims.push(a), a);
    const room = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none', fill: 'none', 'stroke-linecap': 'round' });
    bay.insertBefore(room, robot);
    const sky = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    bay.append(sky);
    const front = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, robot);
    const total = END + 700;
    const dimFrames = peak => [{ opacity: 0 }, { opacity: peak, offset: 300 / total }, { opacity: peak, offset: (END - 300) / total }, { opacity: 0 }];

    // the bay dims to a heart monitor: dark, a faint grid
    const dark = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: '#03100a' }, room);
    keep(dark.animate(dimFrames(0.78), { duration: total, easing: 'ease-in-out', fill: 'both' }));
    const grid = svgEl('g', { stroke: BIO_GLOW, 'stroke-width': 0.6 }, room);
    let gd = '';
    for (let x = vb.x + 20; x < vb.x + vb.width; x += 32) gd += `M${x} ${vb.y} V${vb.y + vb.height} `;
    for (let y = vb.y + 20; y < vb.y + vb.height; y += 32) gd += `M${vb.x} ${y} H${vb.x + vb.width} `;
    svgEl('path', { d: gd }, grid);
    keep(grid.animate(dimFrames(0.16), { duration: total, fill: 'both' }));

    // the monitor's line across the bay at the chest: flat, then the heart starts
    const monitor = svgEl('g', {}, room);
    const line = svgEl('path', { stroke: BIO_LIME, 'stroke-width': 3, 'stroke-linejoin': 'round' }, monitor);
    line.style.filter = `drop-shadow(0 0 4px ${BIO_GLOW})`;
    const head = svgEl('circle', { r: 4, fill: BIO_LIGHT }, monitor);
    head.style.filter = `drop-shadow(0 0 6px ${BIO_LIME})`;
    keep(monitor.animate(dimFrames(1), { duration: total, fill: 'both' }));
    const ly = clamp(cy, vb.y + 50, vb.y + vb.height - 50), lamp = Math.min(64, vb.height * 0.11);
    const x0 = vb.x + 4, x1 = vb.x + vb.width - 8, SPAN = 2600;
    const val = t => {
      let k = -1;
      for (let i = 0; i < BEATS.length; i++) if (BEATS[i] <= t) k = i;
      return k < 0 ? 0 : bioEcg(t - BEATS[k]) * (k === 0 ? 1.5 : k === 1 ? 1.2 : 1);
    };
    const tStart = performance.now();
    keep({ finished: new Promise(resolve => {
      (function frame(stamp) {
        const t = (stamp || performance.now()) - tStart;
        let d = '';
        for (let j = 0; j <= 120; j++) {
          const x = x0 + (x1 - x0) * j / 120, tt = t - (x1 - x) / (x1 - x0) * SPAN;
          if (tt < 0) continue;
          d += (d ? ' L' : 'M') + x.toFixed(1) + ' ' + (ly - val(tt) * lamp).toFixed(1);
        }
        line.setAttribute('d', d || `M${x1} ${ly}`);
        head.setAttribute('cx', x1.toFixed(1)); head.setAttribute('cy', (ly - val(t) * lamp).toFixed(1));
        if (t < total) requestAnimationFrame(frame); else resolve();
      })();
    }) });

    // during the flatline, Bio Particles from all over the bay spiral into the chest
    const ABSORB = LIFE - 120;
    for (let i = 0; i < 64; i++) {
      const xs = vb.x + Math.random() * vb.width, ys = vb.y + Math.random() * vb.height;
      const r0 = Math.hypot(xs - cx, ys - cy), a0 = Math.atan2(ys - cy, xs - cx), spin = (Math.random() < 0.5 ? 1 : -1) * Math.PI * (1.2 + Math.random() * 0.8);
      const dot = svgEl('circle', { cx: 0, cy: 0, r: 2.2 + Math.random() * 2.4, fill: i % 4 === 3 ? BIO_LIME : BIO_MEMBERS[i % 5] }, sky);
      dot.style.filter = `drop-shadow(0 0 4px ${BIO_GLOW})`;
      const frames = [];
      for (let k = 0; k <= 8; k++) {
        const t = k / 8, r = r0 * Math.pow(1 - t, 1.3), a = a0 + spin * t;
        frames.push({ transform: `translate(${(cx + Math.cos(a) * r).toFixed(1)}px, ${(cy + Math.sin(a) * r).toFixed(1)}px) scale(${(1 - 0.6 * t).toFixed(2)})`, opacity: k === 0 ? 0 : k === 8 ? 0.2 : 1 });
      }
      const delay = 200 + Math.random() * 420;
      keep(dot.animate(frames, { duration: ABSORB - delay, delay, easing: 'cubic-bezier(.5,0,.85,.6)', fill: 'both' }));
    }

    // the heart starts: the chest flares, and every beat sends a lime shockwave out past the walls
    const flare = svgEl('circle', { cx, cy, r: Math.max(bbox.width, bbox.height) * 0.7, fill: BIO_LIGHT }, sky);
    flare.style.transformBox = 'fill-box'; flare.style.transformOrigin = 'center';
    flare.style.filter = `drop-shadow(0 0 18px ${BIO_GLOW})`;
    keep(flare.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 0.95, transform: 'scale(1)', offset: 0.18 }, { opacity: 0, transform: 'scale(2.4)' }],
      { duration: 600, delay: LIFE, easing: 'ease-out', fill: 'both' }));
    const reach = Math.max(...[[vb.x, vb.y], [vb.x + vb.width, vb.y], [vb.x, vb.y + vb.height], [vb.x + vb.width, vb.y + vb.height]]
      .map(([x, y]) => Math.hypot(x - cx, y - cy))) + 20;
    const s0 = Math.max(bbox.width, bbox.height) / 2 / reach;
    BEATS.forEach((at, i) => {
      const k = i < 2 ? 1 - i * 0.15 : 0.55;   // the first beats catch hard, then the rhythm settles
      for (const [width, colour, opacity] of [[26, BIO_GLOW, 0.35], [6, BIO_LIME, 0.95]]) {
        const ring = svgEl('circle', { cx, cy, r: reach, stroke: colour, 'stroke-width': width * (0.6 + 0.4 * k) }, room);
        ring.style.transformBox = 'view-box'; ring.style.transformOrigin = `${cx}px ${cy}px`;
        keep(ring.animate([
          { transform: `scale(${s0})`, opacity: 0 }, { transform: `scale(${(s0 * 1.4).toFixed(4)})`, opacity: opacity * k, offset: 0.08 },
          { transform: `scale(${i < 2 ? 1 : 0.7})`, opacity: 0 },
        ], { duration: 900, delay: at, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' }));
      }
      const lift = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: BIO_GLOW }, room);
      keep(lift.animate([{ opacity: 0 }, { opacity: 0.16 * k, offset: 0.12 }, { opacity: 0 }], { duration: 380, delay: at, fill: 'both' }));
    });
    for (const at of [LIFE, BEATS[0] + 40, BEATS[2]]) {
      const soak = svgEl('ellipse', { cx, cy, rx: bbox.width * 0.6, ry: bbox.height * 0.6, fill: BIO_LIME }, front);
      soak.style.filter = `drop-shadow(0 0 14px ${BIO_GLOW})`;
      keep(soak.animate([{ opacity: 0 }, { opacity: 0.7, offset: 0.25 }, { opacity: 0 }], { duration: 520, delay: at, easing: 'ease-out', fill: 'both' }));
    }

    // the giant helix, where the cells fold back to (whole bay)
    const amp = Math.min(130, vb.width * 0.28), turns = 3.2, bottom = vb.y + vb.height - 10, top = vb.y + 10;
    const hx = (f, strand) => cx + (strand ? -1 : 1) * Math.sin(f * turns * Math.PI * 2) * amp;
    const hy = f => bottom + (top - bottom) * f;

    // cell division bloom: one cell of light from the chest divides, and divides again, until 64 cells fill the bay
    const N = 1 << GENS, homes = [];
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) homes.push({
      x: vb.x + vb.width * (0.07 + 0.86 * (c + 0.5 + (Math.random() - 0.5) * 0.6) / 8),
      y: vb.y + vb.height * (0.06 + 0.88 * (r + 0.5 + (Math.random() - 0.5) * 0.6) / 8),
    });
    const centroid = list => ({ x: list.reduce((s, p) => s + p.x, 0) / list.length, y: list.reduce((s, p) => s + p.y, 0) / list.length });
    const leaves = [];
    (function split(list, chain) {
      const node = centroid(list), ch = [...chain, node];
      if (list.length === 1) { leaves.push({ home: list[0], chain: ch }); return; }
      const key = ch.length % 2 ? 'x' : 'y';
      list.sort((a, b) => a[key] - b[key]);
      split(list.slice(0, list.length / 2), ch); split(list.slice(list.length / 2), ch);
    })(homes, []);
    // the fold: cells nearer the top go to the top of the helix, each pair to its two strands
    const byY = leaves.map((l, i) => i).sort((a, b) => leaves[a].home.y - leaves[b].home.y);
    for (let j = 0; j < N; j += 2) {
      const f = 1 - (j / 2 + 0.5) / (N / 2), [p, q] = [byY[j], byY[j + 1]].sort((a, b) => leaves[a].home.x - leaves[b].home.x);
      const left = hx(f, 0) < hx(f, 1) ? 0 : 1;
      leaves[p].fold = { x: hx(f, left), y: hy(f) }; leaves[q].fold = { x: hx(f, 1 - left), y: hy(f) };
    }
    // the helix group holds the strands, the rungs and the cells, so they all unwind together
    const helix = svgEl('g', {}, room);
    helix.style.transformBox = 'view-box'; helix.style.transformOrigin = `${cx}px ${(top + bottom) / 2}px`;
    const strandsG = svgEl('g', {}, helix), rungsG = svgEl('g', {}, helix);
    const cellsG = svgEl('g', {}, helix);
    cellsG.style.filter = `drop-shadow(0 0 5px ${BIO_GLOW})`;
    const SC = [2.4, 1.9, 1.55, 1.3, 1.12, 0.98, 0.86], BEAD = 0.72, dur = END - CELLS;
    const off = t => clamp((t - CELLS) / dur, 0, 1);
    const at = (p, sx, sy) => `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
    const ease = u => u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    // each pair's place on the helix, top first: pair j holds byY[2j] and byY[2j+1]
    const pairOf = new Array(N);
    for (let j = 0; j < N; j += 2) { pairOf[byY[j]] = j / 2; pairOf[byY[j + 1]] = j / 2; }
    const lockAt = j => GATHER + j * PAIR_GAP + TRAVEL;
    leaves.forEach((leaf, i) => {
      const pos = g => {
        const c = leaf.chain[g], k = Math.pow(g / GENS, 0.85);
        return { x: cx + (c.x - cx) * k, y: cy + (c.y - cy) * k };
      };
      const colour = BIO_MEMBERS[(i >> 3) % 5], lime = ((i >> 3) % 8) >= 5;
      const cell = svgEl('g', {}, cellsG), body = svgEl('g', {}, cell);
      svgEl('circle', { cx: 0, cy: 0, r: 10, fill: BIO_LIME, 'fill-opacity': 0.28, stroke: BIO_LIGHT, 'stroke-width': 1.4 }, body);
      const nucleus = svgEl('circle', { cx: 1.5, cy: -1, r: 3.6, fill: lime ? BIO_LIME : colour }, body);
      const io = 'ease-in-out';
      const f = [{ transform: at(pos(0), 0.2, 0.2), opacity: 0, offset: 0, easing: io }, { transform: at(pos(0), SC[0], SC[0]), opacity: 1, offset: off(CELLS + 220), easing: io }];
      for (let g = 1; g <= GENS; g++) {
        const tg = CELLS + g * GEN, a = pos(g - 1), b = pos(g), m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        const s0 = SC[g - 1], horiz = Math.abs(b.x - a.x) > Math.abs(b.y - a.y);
        f.push({ transform: at(a, s0, s0), opacity: 1, offset: off(tg), easing: io });
        f.push({ transform: at(m, horiz ? s0 * 1.25 : s0 * 0.8, horiz ? s0 * 0.8 : s0 * 1.25), opacity: 1, offset: off(tg + GEN * 0.4), easing: io });
        f.push({ transform: at(b, SC[g], SC[g]), opacity: 1, offset: off(tg + GEN * 0.8), easing: io });
      }
      // the full bloom holds, filling the bay
      const j = pairOf[i], go = GATHER + j * PAIR_GAP, lock = lockAt(j);
      f.push({ transform: at(leaf.home, SC[GENS], SC[GENS]), opacity: 1, offset: off(Math.max(BLOOM + 60, go - 1)) });
      // then it swims to its place on the helix on a swirling curve
      const h = leaf.home, d = leaf.fold, mx = (h.x + d.x) / 2, my = (h.y + d.y) / 2, len = Math.hypot(d.x - h.x, d.y - h.y) || 1;
      const side = d.x < cx ? 1 : -1, ctl = { x: mx - (d.y - h.y) / len * len * 0.45 * side, y: my + (d.x - h.x) / len * len * 0.45 * side };
      for (let k = 1; k <= 10; k++) {
        const u = ease(k / 10), v = 1 - u;
        const p = { x: v * v * h.x + 2 * v * u * ctl.x + u * u * d.x, y: v * v * h.y + 2 * v * u * ctl.y + u * u * d.y };
        const sc = SC[GENS] + (BEAD - SC[GENS]) * u;
        f.push({ transform: at(p, sc, sc), opacity: 1, offset: off(go + TRAVEL * k / 10) });
      }
      // and stays there as a bead of the helix until the helix unwinds
      f.push({ transform: at(d, BEAD, BEAD), opacity: 1, offset: 1 });
      keep(cell.animate(f, { duration: dur, delay: CELLS, fill: 'both' }));
      // the cells take the members' colours as they divide
      keep(nucleus.animate([{ opacity: 0 }, { opacity: 0, offset: 3 * GEN / dur }, { opacity: 1, offset: 4 * GEN / dur }, { opacity: 1 }],
        { duration: dur, delay: CELLS, fill: 'both' }));
      // they pulse with the heart while the bloom holds and while they sit on the helix
      const beatsHere = BEATS.filter(b => (b > BLOOM && b < go - 200) || (b > lock + 100 && b < UNWIND - 200));
      if (beatsHere.length) {
        body.style.transformBox = 'fill-box'; body.style.transformOrigin = 'center';
        const bf = [{ transform: 'scale(1)', offset: 0 }];
        for (const b of beatsHere) {
          bf.push({ transform: 'scale(1)', offset: off(b) }, { transform: 'scale(1.32)', offset: off(b + 90) }, { transform: 'scale(1)', offset: off(b + 380) });
        }
        bf.push({ transform: 'scale(1)', offset: 1 });
        keep(body.animate(bf, { duration: dur, delay: CELLS, fill: 'both' }));
      }
    });
    // lock flash: as each pair reaches its two strands, both cells flash and the rung between them lights
    for (let j = 0; j < N / 2; j++) {
      const p = leaves[byY[2 * j]].fold, q = leaves[byY[2 * j + 1]].fold, t = lockAt(j);
      const rung = svgEl('path', { d: `M${p.x.toFixed(1)} ${p.y.toFixed(1)} L${q.x.toFixed(1)} ${q.y.toFixed(1)}`, stroke: BIO_LIGHT, 'stroke-width': 3, pathLength: 1, 'stroke-dasharray': '1 1' }, rungsG);
      keep(rung.animate([{ strokeDashoffset: 1, opacity: 1, stroke: '#ffffff' }, { strokeDashoffset: 0, opacity: 1, stroke: '#ffffff', offset: 0.3 }, { strokeDashoffset: 0, opacity: 0.85, stroke: BIO_GLOW }],
        { duration: 600, delay: t - 60, easing: 'ease-out', fill: 'both' }));
      for (const c of [p, q]) {
        const ring = svgEl('circle', { cx: c.x, cy: c.y, r: 12, stroke: '#ffffff', 'stroke-width': 2.5 }, rungsG);
        ring.style.transformBox = 'fill-box'; ring.style.transformOrigin = 'center';
        keep(ring.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)', offset: 0.2 }, { opacity: 0, transform: 'scale(2.2)' }],
          { duration: 520, delay: t - 40, easing: 'ease-out', fill: 'both' }));
        const pop = svgEl('circle', { cx: c.x, cy: c.y, r: 7, fill: '#ffffff' }, cellsG);
        keep(pop.animate([{ opacity: 0 }, { opacity: 0.95, offset: 0.2 }, { opacity: 0 }], { duration: 360, delay: t - 40, fill: 'both' }));
      }
    }
    for (const b of BEATS) if (b > HELIX + 500 && b < UNWIND - 200) rungsG.animate([{ opacity: 1 }, { opacity: 0.45, offset: 0.25 }, { opacity: 1 }], { duration: 420, delay: b });

    // the helix forms from the folded cells, pulses with the beats, then unwinds as the lights come back
    let sa = '', sb = '', rungs = '';
    for (let k = 0; k <= 96; k++) {
      const f = k / 96, y = hy(f), xa = hx(f, 0), xb = hx(f, 1);
      sa += (k ? ' L' : 'M') + xa.toFixed(1) + ' ' + y.toFixed(1);
      sb += (k ? ' L' : 'M') + xb.toFixed(1) + ' ' + y.toFixed(1);
      if (k % 4 === 2) rungs += `M${xa.toFixed(1)} ${y.toFixed(1)} L${xb.toFixed(1)} ${y.toFixed(1)} `;
    }
    for (const [d, colour] of [[sa, BIO_LIGHT], [sb, BIO_LIME]]) {
      const glow = svgEl('path', { d, stroke: BIO_GLOW, 'stroke-width': 14, opacity: 0.35, pathLength: 100, 'stroke-dasharray': '100 100' }, strandsG);
      const core = svgEl('path', { d, stroke: colour, 'stroke-width': 5, pathLength: 100, 'stroke-dasharray': '100 100' }, strandsG);
      for (const p of [glow, core]) keep(p.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: 700, delay: HELIX - 300, easing: 'cubic-bezier(.3,.6,.3,1)', fill: 'both' }));
    }
    keep(helix.animate([
      { transform: 'scaleX(1)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 1, offset: (UNWIND - HELIX) / (END - HELIX) },
      { transform: 'scaleX(0)', opacity: 0 },
    ], { duration: END - HELIX, delay: HELIX, easing: 'ease-in', fill: 'forwards' }));
    // and Bio Particles rain across the bay as it forms
    for (let i = 0; i < 34; i++) {
      const x = vb.x + Math.random() * vb.width, y0 = vb.y - 20 - Math.random() * 120;
      const p = svgEl('circle', { cx: 0, cy: 0, r: 2 + Math.random() * 2.6, fill: i % 3 ? BIO_LIME : BIO_LIGHT }, room);
      p.style.filter = `drop-shadow(0 0 3px ${BIO_GLOW})`;
      keep(p.animate([
        { transform: `translate(${x.toFixed(1)}px, ${y0.toFixed(1)}px)`, opacity: 0 },
        { transform: `translate(${x.toFixed(1)}px, ${(y0 + 60).toFixed(1)}px)`, opacity: 1, offset: 0.15 },
        { transform: `translate(${(x + (Math.random() - 0.5) * 30).toFixed(1)}px, ${(vb.y + vb.height + 20).toFixed(1)}px)`, opacity: 0.2 },
      ], { duration: 900 + Math.random() * 400, delay: HELIX - 200 + Math.random() * 500, easing: 'ease-in', fill: 'both' }));
    }

    // the garden: vines grow from the floor and both walls, with leaves, and flowers in the members' colours
    const garden = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, room);
    const sprouts = [];
    for (let i = 0; i < 7; i++) sprouts.push({ x: vb.x + vb.width * (0.06 + 0.88 * i / 6) + (Math.random() - 0.5) * 14, y: vb.y + vb.height - 2, a: -Math.PI / 2 + (Math.random() - 0.5) * 0.4, len: vb.height * (0.22 + Math.random() * 0.2) });
    for (const side of [0, 1]) for (const f of [0.32, 0.56, 0.8]) sprouts.push({
      x: side ? vb.x + vb.width - 2 : vb.x + 2, y: vb.y + vb.height * f,
      a: side ? Math.PI + 0.45 : -0.45, len: vb.width * (0.2 + Math.random() * 0.12),
    });
    sprouts.forEach((sp, i) => {
      const steps = 24, step = sp.len / steps, curl = i % 2 ? 1 : -1, pts = [{ x: sp.x, y: sp.y }];
      let a = sp.a, x = sp.x, y = sp.y;
      const heads = [];
      for (let k = 1; k <= steps; k++) {
        a += Math.sin(k * 0.5 + i * 1.7) * 0.14 + (k > 17 ? curl * 0.3 : 0);
        x += Math.cos(a) * step; y += Math.sin(a) * step;
        pts.push({ x, y }); heads.push(a);
      }
      const d = bioD(pts), delay = GARDEN + i * 110, GROW = 1300;
      for (const [w, c] of [[3.6, '#2f9e52'], [1.2, BIO_LIME]]) {
        const stem = svgEl('path', { d, stroke: c, 'stroke-width': w, pathLength: 1, 'stroke-dasharray': '1 1' }, garden);
        keep(stem.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: GROW, delay, easing: 'ease-out', fill: 'both' }));
      }
      [7, 12, 16, 20].forEach((k, j) => {
        const p = pts[k], g = svgEl('g', { transform: `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(heads[k - 1] * 180 / Math.PI + (j % 2 ? 50 : -50)).toFixed(1)})` }, garden);
        const leaf = svgEl('ellipse', { cx: 6, cy: 0, rx: 6.5, ry: 2.6, fill: '#3dbb5b', stroke: '#2f9e52', 'stroke-width': 0.8 }, g);
        leaf.style.transformBox = 'fill-box'; leaf.style.transformOrigin = 'left center';
        keep(leaf.animate([{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 320, delay: delay + GROW * Math.pow(k / steps, 0.6), easing: 'ease-out', fill: 'both' }));
      });
      const flowerAt = [steps];
      if (i < 7) flowerAt.push(13);
      flowerAt.forEach((k, j) => {
        const p = pts[k], colour = BIO_MEMBERS[(i + j * 2) % 5];
        const g = svgEl('g', { transform: `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})` }, garden);
        const bloom = svgEl('g', {}, g);
        const size = k === steps ? 1 : 0.75;
        for (let q = 0; q < 5; q++) svgEl('ellipse', { cx: 0, cy: -5.5 * size, rx: 3.3 * size, ry: 5.5 * size, fill: colour, stroke: '#ffffff', 'stroke-width': 0.6, transform: `rotate(${q * 72})` }, bloom);
        svgEl('circle', { cx: 0, cy: 0, r: 2.6 * size, fill: BIO_LIGHT }, bloom);
        bloom.style.transformBox = 'fill-box'; bloom.style.transformOrigin = 'center';
        keep(bloom.animate([
          { opacity: 0, transform: 'scale(0) rotate(-90deg)' }, { opacity: 1, transform: 'scale(1.2) rotate(10deg)', offset: 0.7 }, { opacity: 1, transform: 'scale(1) rotate(0deg)' },
        ], { duration: 520, delay: delay + GROW * Math.pow(k / steps, 0.6), easing: 'ease-out', fill: 'both' }));
      });
    });
    keep(garden.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, delay: END, fill: 'forwards' }));

    // the robot comes alive: a wave of life runs up the installed parts, and two eyes open where the head will go
    const eyes = svgEl('g', {}, front);
    for (const ex of [194, 206]) {
      const e = svgEl('ellipse', { cx: ex, cy: 68, rx: 4.6, ry: 2.4, fill: BIO_LIGHT }, eyes);
      e.style.filter = `drop-shadow(0 0 4px ${BIO_LIME}) drop-shadow(0 0 10px ${BIO_GLOW})`;
      e.style.transformBox = 'fill-box'; e.style.transformOrigin = 'center';
      keep(e.animate([
        { opacity: 0, transform: 'scaleY(0)' }, { opacity: 1, transform: 'scaleY(1.5)', offset: 0.08 }, { opacity: 1, transform: 'scaleY(1)', offset: 0.14 },
        { opacity: 1, transform: 'scaleY(1)', offset: 0.8 }, { opacity: 0, transform: 'scaleY(.2)' },
      ], { duration: END + 700 - EYES, delay: EYES, easing: 'ease-out', fill: 'both' }));
      const glint = svgEl('circle', { cx: ex, cy: 68, r: 14, stroke: BIO_LIME, 'stroke-width': 2, fill: 'none' }, eyes);
      glint.style.transformBox = 'fill-box'; glint.style.transformOrigin = 'center';
      keep(glint.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 0.9, transform: 'scale(.6)', offset: 0.2 }, { opacity: 0, transform: 'scale(1.6)' }],
        { duration: 700, delay: EYES, easing: 'ease-out', fill: 'both' }));
    }
    // afterwards a few motes drift up from the chest
    for (let i = 0; i < 9; i++) {
      const x = bbox.x + Math.random() * bbox.width, y = bbox.y + Math.random() * bbox.height;
      const m = svgEl('circle', { cx: 0, cy: 0, r: 2 + Math.random() * 1.8, fill: BIO_LIGHT, stroke: BIO_GLOW, 'stroke-width': 1 }, front);
      keep(m.animate([
        { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`, opacity: 0 },
        { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`, opacity: 1, offset: 0.1 },
        { transform: `translate(${(x + (Math.random() - 0.5) * 24).toFixed(1)}px, ${(y - 50 - Math.random() * 40).toFixed(1)}px)`, opacity: 0 },
      ], { duration: 900 + Math.random() * 300, delay: END - 400 + Math.random() * 300, easing: 'ease-out', fill: 'both' }));
    }
    // the new part joins the circulation; every vein beats with the heart, the wave of life runs up them, then the
    // glow fades slowly
    const veins = bioCirculation;
    const partG = part && part.querySelectorAll ? part : null;
    if (veins && partG) {
      veins.join(partG);
      veins.beat(LIFE, true);
      for (const b of BEATS) veins.beat(b);
      veins.wave(ALIVE, 1100);
      keep({ finished: veins.fade(END - 200, 1400) });
    } else if (veins) veins.remove();
    return Promise.allSettled(anims.map(a => a.finished)).then(() => { room.remove(); sky.remove(); front.remove(); });
  }

  // Bioman: the lineage. A double helix of Bio Particles comes down from above the window onto the key, unzips
  // just above it, and its particles scatter as a rain down the page; only five, in the member colours, are chosen
  // and dive to the key, where the key's own motes take over (screen pixels).
  // the key's part of Bioman plays slower than the rest, so the lineage and the bloom can be seen (Axel)
  const BIO_SLOW = 1.5;
  function bioLineage(page, [kx, ky], box, chosen, from, onUnzip) {
    const vw = innerWidth, vh = innerHeight;
    const stopY = Math.max(40, box.top - Math.max(24, box.height * 0.25));
    // it comes down from the Bio Planet when there is one (Axel, 2026-12-12), otherwise from above the window
    const top = from ? Math.min(from.y, stopY - 120) : -40;
    const sx = from ? from.x : kx + (kx > vw / 2 ? -1 : 1) * Math.min(120, vw * 0.15);
    const descend = 720 * BIO_SLOW, unzip = 360 * BIO_SLOW, begin = performance.now();
    const g = svgEl('g', { fill: 'none', 'stroke-linecap': 'round' }, page);
    const a = svgEl('path', { stroke: BIO_LIGHT, 'stroke-width': 4 }, g);
    const b = svgEl('path', { stroke: BIO_LIME, 'stroke-width': 4 }, g);
    const rungs = svgEl('path', { stroke: BIO_GLOW, 'stroke-width': 2, opacity: 0.85 }, g);
    g.style.filter = `drop-shadow(0 0 6px ${BIO_GLOW})`;
    const amp = Math.max(10, Math.min(22, box.width * 0.5));
    const centre = f => [sx + (kx - sx) * f * f, top + (stopY - top) * f]; // bends in toward the key as it nears
    let unzipped = false;
    const done = new Promise(resolve => {
      (function frame(stamp) {
        const now = stamp || performance.now(), el = now - begin;
        const head = Math.min(1, el / descend);
        const open = Math.max(0, (el - descend) / unzip); // 0..1 while unzipping
        const tail = Math.max(0, head - 0.55);
        let da = '', db = '', dr = '';
        const N = 60;
        for (let k = 0; k <= N; k++) {
          const f = tail + (head - tail) * (k / N), [x, y] = centre(f);
          const ph = f * 9 * Math.PI - el / (90 * BIO_SLOW);
          const peel = open * (k / N) * (k / N) * 80; // the lowest part peels apart first
          const xa = x + Math.sin(ph) * amp - peel, xb = x - Math.sin(ph) * amp + peel;
          da += (k ? ' L' : 'M') + xa.toFixed(1) + ' ' + y.toFixed(1);
          db += (k ? ' L' : 'M') + xb.toFixed(1) + ' ' + y.toFixed(1);
          if (k % 4 === 2 && open < 0.3) dr += `M${xa.toFixed(1)} ${y.toFixed(1)} L${xb.toFixed(1)} ${y.toFixed(1)} `;
        }
        a.setAttribute('d', da); b.setAttribute('d', db); rungs.setAttribute('d', dr);
        g.style.opacity = String(1 - open);
        if (open > 0 && !unzipped) { unzipped = true; scatter(); }
        if (open < 1) requestAnimationFrame(frame); else { g.remove(); resolve(); }
      })();
    });
    const flights = [];
    function scatter() {
      const [hx, hy] = centre(1);
      if (onUnzip) onUnzip(hx, hy);
      // the rain: most particles drift past, down the page
      for (let i = 0; i < 34; i++) {
        const p = svgEl('circle', { r: 2.5 + Math.random() * 3, fill: i % 3 ? BIO_LIME : BIO_LIGHT }, page);
        p.style.filter = `drop-shadow(0 0 4px ${BIO_GLOW})`;
        const x0 = hx + (Math.random() - 0.5) * amp * 2, y0 = hy - Math.random() * 120;
        const x1 = x0 + (Math.random() - 0.5) * vw * 0.7, y1 = vh + 30;
        flights.push(p.animate([
          { transform: `translate(${x0}px,${y0}px)`, opacity: 0 },
          { transform: `translate(${x0 + (x1 - x0) * 0.2}px,${y0 + 40}px)`, opacity: 1, offset: 0.15 },
          { transform: `translate(${x1}px,${y1}px)`, opacity: 0.3 },
        ], { duration: (1100 + Math.random() * 600) * BIO_SLOW, delay: Math.random() * 180 * BIO_SLOW, easing: 'ease-in', fill: 'both' }).finished.then(() => p.remove(), () => p.remove()));
      }
      // the chosen five: each in its member's colour, diving to the point where the key's mote takes over
      const t0 = performance.now() - begin;
      chosen.forEach(({ to: [x1, y1], at }, i) => {
        const p = svgEl('circle', { r: 6, fill: BIO_MEMBERS[i], stroke: BIO_LIGHT, 'stroke-width': 2.5 }, page);
        p.style.filter = `drop-shadow(0 0 6px ${BIO_MEMBERS[i]})`;
        const x0 = hx + (i - 2) * amp * 0.6, y0 = hy;
        const mx = (x0 + x1) / 2 + (i - 2) * 30, my = Math.min(y0, y1) - 30;
        const frames = Array.from({ length: 11 }, (_, k) => {
          const t = k / 10, u = 1 - t;
          return { transform: `translate(${(u * u * x0 + 2 * u * t * mx + t * t * x1).toFixed(1)}px,${(u * u * y0 + 2 * u * t * my + t * t * y1).toFixed(1)}px)`, opacity: k === 10 ? 0 : 1 };
        });
        flights.push(p.animate(frames, { duration: Math.max(200, at - t0), easing: 'ease-in-out', fill: 'both' }).finished.then(() => p.remove(), () => p.remove()));
      });
    }
    return done.then(() => Promise.allSettled(flights));
  }

  // Bioman click helpers (Axel's picks, 2026-12-12: machines burned away, Bio Planet rises, cells split out, living
  // key). All drawn on the page layer, in window pixels.
  function bioGear(r, n) {
    const ri = r * 0.78, w = Math.PI / n, pts = [];
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2;
      for (const [b, rr] of [[a - w * 0.55, ri], [a - w * 0.32, r], [a + w * 0.32, r], [a + w * 0.55, ri]]) pts.push(`${(Math.cos(b) * rr).toFixed(1)} ${(Math.sin(b) * rr).toFixed(1)}`);
    }
    const h = r * 0.3;
    return `M${pts.join(' L')} Z M${-h} 0 a${h} ${h} 0 1 0 ${2 * h} 0 a${h} ${h} 0 1 0 ${-2 * h} 0 Z`;
  }

  // the machines: grey gears and static take their time creeping in from the edges of the page and grind round the
  // key (Axel, 2026-12-12: "machines take over first"); push(...) is the planet's light shoving them back a little
  // while they strain against it; burn(x, y) sends a slow green wave out from that point that sets the gears alight
  // one by one, with sparks and smoke, before they crumble ("slower burn").
  const BIO_CREEP = 3000;
  function bioMachines(page, vw, vh, [kx, ky]) {
    const uid = randomId('bm');
    const defs = svgEl('defs', {}, page);
    const vg = svgEl('radialGradient', { id: uid, gradientUnits: 'userSpaceOnUse', cx: kx, cy: ky, r: Math.hypot(vw, vh) * 0.75 }, defs);
    [[0, 0], [0.32, 0], [1, 0.9]].forEach(([o, a]) => svgEl('stop', { offset: o, 'stop-color': '#1d2226', 'stop-opacity': a }, vg));
    const g = svgEl('g', {}, page);
    const veil = svgEl('rect', { x: -20, y: -20, width: vw + 40, height: vh + 40, fill: `url(#${uid})` }, g);
    veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: BIO_CREEP, easing: 'ease-in', fill: 'forwards' });
    const R = Math.min(vw, vh), gears = [], bars = [];
    for (let i = 0; i < 14; i++) {
      const side = i % 4, f = 0.1 + Math.floor(i / 4) * 0.26 + Math.random() * 0.1;
      const [x, y] = side === 0 ? [vw * f, 0] : side === 1 ? [vw, vh * f] : side === 2 ? [vw * (1 - f), vh] : [0, vh * (1 - f)];
      const r = R * (0.06 + Math.random() * 0.07), n = 8 + (i % 4) * 2, d = bioGear(r, n);
      const reach = 0.16 + Math.random() * 0.1, ex = x + (kx - x) * reach, ey = y + (ky - y) * reach;
      const outer = svgEl('g', {}, g), shove = svgEl('g', {}, outer), crumble = svgEl('g', {}, shove), spin = svgEl('g', {}, crumble);
      svgEl('path', { d, fill: '#5d646a', stroke: '#2d3236', 'stroke-width': 2, 'fill-rule': 'evenodd' }, spin);
      const hot = svgEl('path', { d, fill: BIO_LIME, stroke: BIO_LIGHT, 'stroke-width': 2, 'fill-rule': 'evenodd', opacity: 0 }, spin);
      for (const n2 of [crumble, spin]) { n2.style.transformBox = 'fill-box'; n2.style.transformOrigin = 'center'; }
      // each gear grinds in on its own, in fits and starts, not all together
      const wait = Math.random() * 700;
      const ol = Math.hypot(x - kx, y - ky) || 1, off = r * 1.2 + 14;   // starts fully off the page
      const from = `translate(${(x + (x - kx) / ol * off).toFixed(1)}px, ${(y + (y - ky) / ol * off).toFixed(1)}px)`;
      const mid = (k, j) => `translate(${(x + (ex - x) * k + j).toFixed(1)}px, ${(y + (ey - y) * k + j).toFixed(1)}px)`;
      outer.animate([{ transform: from }, { transform: mid(0.35, 2), offset: 0.3 }, { transform: mid(0.4, -1), offset: 0.45 }, { transform: mid(0.75, 1), offset: 0.7 },
        { transform: mid(0.8, 0), offset: 0.82 }, { transform: `translate(${ex.toFixed(1)}px, ${ey.toFixed(1)}px)` }],
        { duration: BIO_CREEP - wait, delay: wait, easing: 'ease-out', fill: 'both' });
      spin.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${i % 2 ? 360 : -360}deg)` }], { duration: 2600 + Math.random() * 2000, iterations: Infinity });
      gears.push({ x: ex, y: ey, r, shove, crumble, hot, spin });
    }
    // static: grey bars that flicker round the edges, away from the key, building as the machines close in
    for (let i = 0; i < 48; i++) {
      let x, y, tries = 0;
      do { x = Math.random() * vw; y = Math.random() * vh; } while (Math.hypot(x - kx, y - ky) < R * 0.34 && ++tries < 12);
      const bar = svgEl('rect', { x: x.toFixed(1), y: y.toFixed(1), width: (10 + Math.random() * 44).toFixed(1), height: (1.5 + Math.random() * 2).toFixed(1), fill: i % 3 ? '#9aa1a6' : '#d5d9dc', opacity: 0 }, g);
      bar.animate([{ opacity: 0 }, { opacity: 0.75 }, { opacity: 0.1 }, { opacity: 0.55 }, { opacity: 0 }],
        { duration: 260 + Math.random() * 280, delay: 300 + Math.random() * BIO_CREEP, iterations: Infinity });
      bars.push({ el: bar, x, y });
    }
    // the planet's light pushes the gears back from (ox, oy): they strain and shake, give ground, and hold there
    function push(ox, oy, at, dur) {
      const anims = [];
      for (const gr of gears) {
        const dx = gr.x - ox, dy = gr.y - oy, l = Math.hypot(dx, dy) || 1, k = clamp(320 / l, 0.35, 1.4);
        const px = dx / l * (gr.r * 0.6 + 22) * k, py = dy / l * (gr.r * 0.6 + 22) * k;
        const at2 = (f, j) => `translate(${(px * f + j).toFixed(1)}px, ${(py * f - j).toFixed(1)}px)`;
        anims.push(gr.shove.animate([{ transform: at2(0, 0) }, { transform: at2(0.15, 2) }, { transform: at2(0.12, -2), offset: 0.2 }, { transform: at2(0.4, 2), offset: 0.35 },
          { transform: at2(0.34, -2), offset: 0.45 }, { transform: at2(0.75, 1.5), offset: 0.62 }, { transform: at2(0.7, -1.5), offset: 0.72 }, { transform: at2(1, 0) }],
        { duration: dur, delay: at, easing: 'ease-in-out', fill: 'both' }));
        // they grind slower against the light
        anims.push(gr.spin.animate([{ opacity: 1 }, { opacity: 0.7, offset: 0.5 }, { opacity: 0.85 }], { duration: dur, delay: at, fill: 'both' }));
        gr.x += px; gr.y += py;
      }
      return anims;
    }
    function burn(ox, oy, at = 0) {
      const anims = [];
      const far = Math.max(...[[0, 0], [vw, 0], [0, vh], [vw, vh]].map(([x, y]) => Math.hypot(x - ox, y - oy))) + 40, W = 2600;
      const when = (x, y) => at + W * Math.hypot(x - ox, y - oy) / far;
      const wave = svgEl('g', {}, page);
      const fillDisc = svgEl('circle', { cx: ox, cy: oy, r: far, fill: BIO_GLOW, opacity: 0 }, wave);
      const ring = svgEl('circle', { cx: ox, cy: oy, r: far, fill: 'none', stroke: BIO_LIME, 'stroke-width': 30, opacity: 0 }, wave);
      ring.style.filter = `drop-shadow(0 0 12px ${BIO_GLOW})`;
      for (const c of [fillDisc, ring]) { c.style.transformBox = 'fill-box'; c.style.transformOrigin = 'center'; }
      anims.push(ring.animate([{ transform: 'scale(.01)', opacity: 0 }, { transform: 'scale(.05)', opacity: 0.95, offset: 0.04 }, { transform: 'scale(1)', opacity: 0.35 }],
        { duration: W, delay: at, easing: 'linear', fill: 'both' }));
      anims.push(fillDisc.animate([{ transform: 'scale(.01)', opacity: 0 }, { transform: 'scale(.9)', opacity: 0.16, offset: 0.85 }, { transform: 'scale(1)', opacity: 0 }],
        { duration: W + 400, delay: at, easing: 'linear', fill: 'both' }));
      // motes ride the wave out
      for (let i = 0; i < 40; i++) {
        const a = Math.random() * Math.PI * 2, d = far * (0.4 + Math.random() * 0.6);
        const m = svgEl('circle', { cx: ox, cy: oy, r: 2 + Math.random() * 2.5, fill: i % 3 ? BIO_LIME : BIO_LIGHT, opacity: 0 }, wave);
        anims.push(m.animate([{ transform: 'translate(0px, 0px)', opacity: 0 }, { transform: 'translate(0px, 0px)', opacity: 1, offset: 0.1 },
          { transform: `translate(${(Math.cos(a) * d).toFixed(1)}px, ${(Math.sin(a) * d).toFixed(1)}px)`, opacity: 0 }],
        { duration: W * d / far, delay: at, easing: 'linear', fill: 'both' }));
      }
      anims.push(veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: W, delay: at, easing: 'ease-out', fill: 'forwards' }));
      let last = 0;
      for (const gr of gears) {
        const tb = when(gr.x, gr.y);
        last = Math.max(last, tb);
        // it catches: the lime creeps over it and flickers, sparks fly, smoke rises, then it crumbles into embers
        anims.push(gr.hot.animate([{ opacity: 0 }, { opacity: 0.5, offset: 0.25 }, { opacity: 0.25, offset: 0.35 }, { opacity: 0.85, offset: 0.6 }, { opacity: 0.6, offset: 0.75 }, { opacity: 1 }],
          { duration: 800, delay: tb, fill: 'both' }));
        anims.push(gr.crumble.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.04)', opacity: 1, offset: 0.55 }, { transform: 'scale(1.12)', opacity: 1, offset: 0.7 },
          { transform: 'scale(.3)', opacity: 0 }], { duration: 1500, delay: tb, easing: 'ease-in', fill: 'both' }));
        for (let k = 0; k < 10; k++) {   // sparks while it burns
          const a = Math.random() * Math.PI * 2, d = gr.r * (1.2 + Math.random() * 1.5), when2 = tb + Math.random() * 800;
          const sp = svgEl('circle', { cx: gr.x, cy: gr.y, r: 1.3 + Math.random() * 1.2, fill: k % 2 ? BIO_LIGHT : '#fff3b0', opacity: 0 }, page);
          anims.push(sp.animate([{ transform: 'translate(0px, 0px)', opacity: 0 }, { transform: 'translate(0px, 0px)', opacity: 1, offset: 0.05 },
            { transform: `translate(${(Math.cos(a) * d).toFixed(1)}px, ${(Math.sin(a) * d).toFixed(1)}px)`, opacity: 0 }],
          { duration: 380 + Math.random() * 260, delay: when2, easing: 'ease-out', fill: 'both' }));
        }
        for (let k = 0; k < 3; k++) {    // smoke
          const sm = svgEl('circle', { cx: gr.x + (k - 1) * gr.r * 0.4, cy: gr.y, r: gr.r * 0.5, fill: '#6f767b', opacity: 0 }, page);
          sm.style.filter = 'blur(6px)'; sm.style.transformBox = 'fill-box'; sm.style.transformOrigin = 'center';
          anims.push(sm.animate([{ transform: 'translate(0px, 0px) scale(.4)', opacity: 0 }, { transform: 'translate(0px, -10px) scale(.8)', opacity: 0.5, offset: 0.25 },
            { transform: `translate(${((k - 1) * 14).toFixed(1)}px, ${(-gr.r * 2.2 - 30).toFixed(1)}px) scale(1.8)`, opacity: 0 }],
          { duration: 1800, delay: tb + 300 + k * 160, easing: 'ease-out', fill: 'both' }));
        }
        for (let k = 0; k < 14; k++) {   // embers and ash as it crumbles
          const a = Math.random() * Math.PI * 2, d = gr.r * (1 + Math.random() * 1.6);
          const e = svgEl('circle', { cx: gr.x, cy: gr.y, r: 1.5 + Math.random() * 2, fill: k % 3 === 0 ? '#8a8f93' : k % 3 === 1 ? '#ffb347' : BIO_LIME, opacity: 0 }, page);
          anims.push(e.animate([{ transform: 'translate(0px, 0px)', opacity: 0 }, { transform: 'translate(0px, 0px)', opacity: 1, offset: 0.05 },
            { transform: `translate(${(Math.cos(a) * d).toFixed(1)}px, ${(Math.sin(a) * d - 30).toFixed(1)}px)`, opacity: 0 }],
          { duration: 900 + Math.random() * 500, delay: tb + 1000, easing: 'ease-out', fill: 'both' }));
        }
      }
      for (const b of bars) anims.push(b.el.animate([{ opacity: 0.6 }, { opacity: 0 }], { duration: 200, delay: when(b.x, b.y), fill: 'forwards' }));
      anims.push(g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: last + 1500, fill: 'forwards' }));
      anims.push(wave.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, delay: at + W, fill: 'forwards' }));
      return anims;
    }
    return { push, burn };
  }

  // the Bio Planet: a green planet rises above the key and fights the machines back (push), then fires the wave that
  // burns them away (flare); the lineage comes down from it, it stays up through the rest of the click, and sets as
  // the key locks (Axel, 2026-12-12: "planet fights back", "burn from the planet", "planet stays")
  function bioPlanet(page, [kx, ky], box, at) {
    const vw = innerWidth, vh = innerHeight;
    const R = clamp(Math.min(vw, vh) * 0.17, 46, 100);
    const px = kx + (kx > vw / 2 ? -1 : 1) * Math.min(70, vw * 0.12), py = Math.max(R * 0.55, box.top - R - Math.min(150, box.top * 0.3)); // high enough that the lineage has a way to come down
    const uid = randomId('bp');
    const defs = svgEl('defs', {}, page);
    const gr = svgEl('radialGradient', { id: uid + 'g', cx: 0.36, cy: 0.3, r: 0.78 }, defs);
    [[0, '#f1ffd1'], [0.22, '#a6ec53'], [0.6, '#3dbb5b'], [1, '#0f4a2a']].forEach(([o, c]) => svgEl('stop', { offset: o, 'stop-color': c }, gr));
    const lg = svgEl('radialGradient', { id: uid + 'l' }, defs);
    [[0, BIO_GLOW, 0.5], [0.5, BIO_GLOW, 0.18], [1, BIO_GLOW, 0]].forEach(([o, c, a]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, lg));
    const clip = svgEl('clipPath', { id: uid + 'c' }, defs);
    svgEl('circle', { cx: 0, cy: 0, r: R }, clip);
    const g = svgEl('g', { opacity: 0 }, page);
    // its light, which swells as it pushes the machines back
    const light = svgEl('circle', { cx: 0, cy: 0, r: R * 4, fill: `url(#${uid}l)`, opacity: 0 }, g);
    light.style.transformBox = 'fill-box'; light.style.transformOrigin = 'center';
    const halo = svgEl('circle', { cx: 0, cy: 0, r: R * 1.35, fill: BIO_GLOW, opacity: 0.3 }, g);
    halo.style.filter = 'blur(14px)';
    svgEl('circle', { cx: 0, cy: 0, r: R, fill: `url(#${uid}g)` }, g);
    // land, turning slowly
    const land = svgEl('g', { 'clip-path': `url(#${uid}c)` }, g);
    const lands = svgEl('g', {}, land);
    for (let i = 0; i < 6; i++) {
      const bx = (Math.random() - 0.5) * R * 2.4, by = (Math.random() - 0.5) * R * 1.4, br = R * (0.16 + Math.random() * 0.16);
      const pts = Array.from({ length: 9 }, (_, k) => {
        const a = k / 9 * Math.PI * 2, rr = br * (0.7 + Math.random() * 0.5);
        return `${(bx + Math.cos(a) * rr * 1.4).toFixed(1)} ${(by + Math.sin(a) * rr).toFixed(1)}`;
      });
      svgEl('path', { d: `M${pts.join(' L')} Z`, fill: '#1f7a3e', opacity: 0.55, 'stroke-linejoin': 'round', stroke: '#1f7a3e', 'stroke-width': R * 0.08 }, lands);
    }
    lands.animate([{ transform: 'translateX(0px)' }, { transform: `translateX(${(R * 1.2).toFixed(1)}px)` }], { duration: 18000, fill: 'forwards' });
    const rim = svgEl('circle', { cx: 0, cy: 0, r: R, fill: 'none', stroke: BIO_LIGHT, 'stroke-width': 2, opacity: 0.6 }, g);
    const flash = svgEl('circle', { cx: 0, cy: 0, r: R, fill: '#f6ffe0', opacity: 0 }, g);
    const placed = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) scale(1)`;
    const rise = g.animate([
      { transform: `translate(${px.toFixed(1)}px, ${(py + R * 1.4).toFixed(1)}px) scale(.85)`, opacity: 0 },
      { transform: placed, opacity: 1 },
    ], { duration: 1600, delay: at, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' });
    return {
      rise, x: px, y: py, R,
      mouth: { x: px, y: py + R * 0.7 },
      // one long push: its light swells out and holds the machines off
      push(t, dur) {
        return [
          light.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 0.6, transform: 'scale(.7)', offset: 0.3 }, { opacity: 0.9, transform: 'scale(1)', offset: 0.85 }, { opacity: 0.75, transform: 'scale(.95)' }],
            { duration: dur, delay: t, easing: 'ease-in-out', fill: 'both' }),
          halo.animate([{ opacity: 0.3 }, { opacity: 0.6, offset: 0.8 }, { opacity: 0.5 }], { duration: dur, delay: t, fill: 'both' }),
          rim.animate([{ opacity: 0.6 }, { opacity: 1, offset: 0.8 }, { opacity: 0.8 }], { duration: dur, delay: t, fill: 'both' }),
        ];
      },
      // it flares and the burn goes out from it
      flare(t) {
        return [
          flash.animate([{ opacity: 0 }, { opacity: 0.9, offset: 0.15 }, { opacity: 0 }], { duration: 900, delay: t, easing: 'ease-out', fill: 'both' }),
          light.animate([{ opacity: 0.75, transform: 'scale(.95)' }, { opacity: 1, transform: 'scale(1.25)', offset: 0.15 }, { opacity: 0.25, transform: 'scale(.8)' }],
            { duration: 1400, delay: t, easing: 'ease-out', fill: 'forwards' }),  // forwards only: its backward fill would undo the push
        ];
      },
      // it sinks away below the key as the key locks
      set(t, dur) {
        return [g.animate([{ transform: placed, opacity: 1 }, { transform: `translate(${px.toFixed(1)}px, ${(py + R * 1.2).toFixed(1)}px) scale(.9)`, opacity: 0.6, offset: 0.6 },
          { transform: `translate(${px.toFixed(1)}px, ${(py + R * 1.8).toFixed(1)}px) scale(.85)`, opacity: 0 }], { duration: dur, delay: t, easing: 'ease-in', fill: 'forwards' })];
      },
    };
  }

  // cells from offscreen: five cells in the members' colours drift in from beyond the edges of the page, hold in a
  // ring round the key, then dive in and fuse with it (Axel, 2026-12-12: "cells from offscreen")
  function bioCellsIn(page, [kx, ky], at, dur) {
    const vw = innerWidth, vh = innerHeight, anims = [];
    const R = clamp(Math.min(vw, vh) * 0.3, 90, 230), move = (x, y, sx, sy = sx) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${sx}, ${sy})`;
    BIO_MEMBERS.forEach((colour, i) => {
      const a = -Math.PI / 2 + i * Math.PI * 2 / 5 + 0.3;
      const cx = Math.cos(a), cy = Math.sin(a);
      const tx = clamp(kx + cx * R, 34, vw - 34), ty = clamp(ky + cy * R, 34, vh - 34);
      // where the ray from the key leaves the page, plus a margin
      const tEdge = Math.min(cx > 0 ? (vw - kx) / cx : cx < 0 ? -kx / cx : Infinity, cy > 0 ? (vh - ky) / cy : cy < 0 ? -ky / cy : Infinity) + 60;
      const sx = kx + cx * tEdge, sy = ky + cy * tEdge;
      // it comes in on a curve, not straight
      const bx = (sx + tx) / 2 - cy * 60 * (i % 2 ? 1 : -1), by = (sy + ty) / 2 + cx * 60 * (i % 2 ? 1 : -1);
      const cell = svgEl('g', {}, page);
      const mem = svgEl('circle', { cx: 0, cy: 0, r: 24, fill: colour, 'fill-opacity': 0.3, stroke: colour, 'stroke-width': 3 }, cell);
      mem.style.filter = `drop-shadow(0 0 7px ${colour})`;
      svgEl('circle', { cx: 4, cy: -3, r: 8, fill: colour }, cell);
      svgEl('circle', { cx: 5.5, cy: -5, r: 2.6, fill: BIO_LIGHT }, cell);
      for (const [ox, oy] of [[-10, 7], [-6, -12], [10, 10]]) svgEl('circle', { cx: ox, cy: oy, r: 2, fill: BIO_LIGHT, opacity: 0.8 }, cell);
      const frames = [];
      for (let k = 0; k <= 6; k++) {   // the drift in, 0 to 0.42
        const u = k / 6, v = 1 - u, e = 1 - Math.pow(1 - u, 2);
        const x = v * v * sx + 2 * v * u * bx + u * u * tx, y = v * v * sy + 2 * v * u * by + u * u * ty;
        frames.push({ transform: move(x, y, 1 + 0.08 * Math.sin(u * 6), 1 - 0.08 * Math.sin(u * 6)), opacity: 1, offset: 0.42 * e });
      }
      frames.push({ transform: move(tx, ty, 1.08, 0.93), opacity: 1, offset: 0.52 });
      frames.push({ transform: move(tx, ty, 0.94, 1.07), opacity: 1, offset: 0.62 });
      frames.push({ transform: move(tx, ty, 1), opacity: 1, offset: 0.7 });
      frames.push({ transform: move((tx + kx) / 2, (ty + ky) / 2, 0.85, 1.12), opacity: 1, offset: 0.86 });
      frames.push({ transform: move(kx, ky, 0.2), opacity: 0, offset: 1 });
      anims.push(cell.animate(frames, { duration: dur, delay: at + i * 110, easing: 'ease-in-out', fill: 'both' }));
    });
    const f = svgEl('circle', { cx: kx, cy: ky, r: 40, fill: 'none', stroke: BIO_LIME, 'stroke-width': 6 }, page);
    f.style.filter = `drop-shadow(0 0 8px ${BIO_GLOW})`; f.style.transformBox = 'fill-box'; f.style.transformOrigin = 'center';
    anims.push(f.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(.7)', offset: 0.2 }, { opacity: 0, transform: 'scale(2)' }],
      { duration: 620, delay: at + dur + 4 * 110 - 100, easing: 'ease-out', fill: 'both' }));
    return anims;
  }

  // the living key: vines creep in from beyond the edges of the page and reach the key, beads of light running along
  // them to it, then they wither, drop their leaves and fade (Axel, 2026-12-12: "vines from the edges")
  function bioEdgeVines(page, [kx, ky], at, dur) {
    const vw = innerWidth, vh = innerHeight, anims = [], diag = Math.hypot(vw, vh);
    const g = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, page);
    g.style.filter = `drop-shadow(0 0 4px ${BIO_GLOW})`;
    const grow = [{ strokeDashoffset: 1 }, { strokeDashoffset: 0, offset: 0.4 }, { strokeDashoffset: 0 }];
    const out = (x, y) => x < -30 || y < -30 || x > vw + 30 || y > vh + 30;
    for (let i = 0; i < 9; i++) {
      const step = diag * 0.016, curl = i % 2 ? 1 : -1;
      let a = i * Math.PI * 2 / 9 + 0.2 + (Math.random() - 0.5) * 0.3, x = kx, y = ky;
      // drawn from the key outwards until it is off the page, then turned round, so it grows in from the edge
      const pts = [{ x, y }], heads = [];
      for (let k = 1; k <= 90 && !out(x, y); k++) {
        a += Math.sin(k * 0.45 + i) * 0.12 + (k < 7 ? curl * 0.34 : 0);
        x += Math.cos(a) * step; y += Math.sin(a) * step;
        pts.push({ x, y }); heads.push(a);
      }
      pts.reverse(); heads.reverse();
      const steps = pts.length - 1, d = bioD(pts), delay = at + i * 70;
      const stems = [];
      for (const [w, c] of [[4.5, '#2f9e52'], [1.6, BIO_LIME]]) {
        const stem = svgEl('path', { d, stroke: c, 'stroke-width': w, pathLength: 1, 'stroke-dasharray': '1 1' }, g);
        anims.push(stem.animate(grow, { duration: dur, delay, easing: 'ease-in-out', fill: 'both' }));
        stems.push(stem);
      }
      // it withers: brown and limp, then gone
      const vine = svgEl('g', {}, g);
      for (const st of stems) vine.appendChild(st);
      anims.push(stems[0].animate([{ stroke: '#2f9e52' }, { stroke: '#2f9e52', offset: 0.7 }, { stroke: '#7a6233', offset: 0.85 }, { stroke: '#5a4826' }], { duration: dur, delay, fill: 'both' }));
      anims.push(stems[1].animate([{ stroke: BIO_LIME }, { stroke: BIO_LIME, offset: 0.7 }, { stroke: '#a68b4a', offset: 0.85 }, { stroke: '#7a6a3a' }], { duration: dur, delay, fill: 'both' }));
      anims.push(vine.animate([{ opacity: 1, transform: 'translateY(0px)' }, { opacity: 1, transform: 'translateY(0px)', offset: 0.78 }, { opacity: 0, transform: 'translateY(8px)' }],
        { duration: dur, delay, easing: 'ease-in', fill: 'both' }));
      // beads of light run along it to the key while it is grown
      const beads = svgEl('path', { d, stroke: BIO_LIGHT, 'stroke-width': 5, pathLength: 1, 'stroke-dasharray': '0.03 0.22' }, g);
      anims.push(beads.animate([{ opacity: 0 }, { opacity: 0, offset: 0.36 }, { opacity: 1, offset: 0.44 }, { opacity: 1, offset: 0.66 }, { opacity: 0, offset: 0.72 }, { opacity: 0 }],
        { duration: dur, delay, fill: 'both' }));
      anims.push(beads.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -1 }], { duration: dur, delay, easing: 'linear', fill: 'both' }));
      [0.3, 0.55, 0.78].forEach((fr, j) => {
        const k = Math.max(1, Math.min(steps - 1, Math.round(steps * fr))), p = pts[k];
        const holder = svgEl('g', { transform: `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(heads[k - 1] * 180 / Math.PI + (j % 2 ? 50 : -50)).toFixed(1)})` }, g);
        const leaf = svgEl('ellipse', { cx: 7, cy: 0, rx: 8, ry: 3.2, fill: '#3dbb5b', stroke: '#2f9e52', 'stroke-width': 1 }, holder);
        leaf.style.transformBox = 'fill-box'; leaf.style.transformOrigin = 'left center';
        const on = 0.4 * fr;
        anims.push(leaf.animate([{ opacity: 0, transform: 'scale(0)', fill: '#3dbb5b' }, { opacity: 0, transform: 'scale(0)', fill: '#3dbb5b', offset: on }, { opacity: 1, transform: 'scale(1)', fill: '#3dbb5b', offset: on + 0.06 },
          { opacity: 1, transform: 'scale(1)', fill: '#3dbb5b', offset: 0.7 }, { opacity: 1, transform: 'scale(1)', fill: '#9a7b3c', offset: 0.78 }, { opacity: 0, transform: 'translate(4px, 34px) rotate(70deg) scale(.8)', fill: '#7a6233' }],
        { duration: dur, delay, fill: 'both' }));
      });
    }
    return anims;
  }

  // Bioman click (Axel's picks, 2026-12-12, reworked the same night). Grey gears and static take over the page and
  // grind round the key before anything else; the Bio Planet rises above the key and its light pushes them back, then
  // it flares and its green wave burns them away slowly, gear by gear. The lineage comes down from the planet and
  // unzips; the chosen five dive into the key, whose own helix opens and blooms; five cells drift in from beyond the
  // page and fuse into the key, vines creep in from the edges and wither, and the planet sets as the key locks.
  async function bioInfusion({ rotor, face, layer }) {
    const overlay = svgEl('svg', { viewBox:'0 0 240 545', 'aria-hidden':'true' }, rotor);
    overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    const animations = [];
    const closedStrands = root.SentaiKeys.designs.bioman.emblem.strands;
    // the page comes first: the machines, the planet and the lineage; everything on the key waits for it (lead)
    const page = pageLayer();
    const S = BIO_SLOW, PLANET = BIO_CREEP - 600, PUSH = PLANET + 1600, PUSH_FOR = 1800, BURN = PUSH + PUSH_FOR, LINEAGE = BURN + 900;
    const lead = page ? LINEAGE + 1000 * S : 0;
    const CELLS = lead + 900 * S, CELLS_FOR = 2600, VINES = CELLS + CELLS_FOR - 150, VINES_FOR = 3000;
    const LOCK = page ? VINES + VINES_FOR - 300 : lead + 890 * S;
    // Each incoming mote touches its own member lamp before passing into the open helix.
    const starts = [[-56,60],[-32,-18],[132,-48],[274,-12],[295,120]];
    let lineage = Promise.resolve();
    try {
      if (page) {
        const box = rotor.getBoundingClientRect();
        const keyPx = ([x, y]) => [box.left + box.width * x / 240, box.top + box.height * y / 545];
        const key = keyPx([120, 112]);
        const machines = bioMachines(page, innerWidth, innerHeight, key);
        const planet = bioPlanet(page, key, box, PLANET);
        animations.push(planet.rise);
        animations.push(...planet.push(PUSH, PUSH_FOR), ...machines.push(planet.x, planet.y, PUSH, PUSH_FOR));
        animations.push(...planet.flare(BURN), ...machines.burn(planet.x, planet.y, BURN));
        lineage = new Promise(r => setTimeout(r, LINEAGE)).then(() => bioLineage(page, key, box,
          starts.map((st, i) => ({ to: keyPx(st), at: lead - LINEAGE + (115 + i * 32 + 30) * S })), planet.mouth, null));
        animations.push(...bioCellsIn(page, key, CELLS, CELLS_FOR));
        animations.push(...bioEdgeVines(page, key, VINES, VINES_FOR));
        animations.push(...planet.set(LOCK - 1000, 1400));
      }
      // Keep the two ends anchored. The middle of each sampled strand curls past the bow.
      closedStrands.forEach((closed, i) => {
        const points = closed.slice(1).split(' L');
        const open = points.map((pair, j) => {
          const [x, y] = pair.split(' ').map(Number);
          const t = j / (points.length - 1), bend = Math.sin(Math.PI * t);
          const side = i === 0 ? -1 : 1;
          const ox = x + side * bend * Math.sin(2 * Math.PI * t) * 120;
          const oy = y + side * bend * (140 + 24 * Math.cos(2 * Math.PI * t));
          return (j === 0 ? 'M' : 'L') + ox.toFixed(1) + ' ' + oy.toFixed(1);
        }).join(' ');
        const strand = svgEl('path', { d:closed, fill:'none', stroke:i ? '#d0ef72' : '#dbffe1',
          'stroke-width':10, 'stroke-linecap':'round', 'stroke-linejoin':'round' }, overlay);
        animations.push(strand.animate([
          {d:`path("${closed}")`}, {d:`path("${open}")`, offset:.32},
          {d:`path("${open}")`, offset:.72}, {d:`path("${closed}")`}
        ], {duration:815 * S, delay:lead, fill:'both'}));
      });
      // The five particles unfold a five-petal iris on the key itself. Stagger the
      // opening, then fold all the petals back into the seal together.
      const iris = svgEl('g', {transform:'translate(120 112)'}, overlay);
      Array.from(layer(face, 'marks').children).forEach((mark, i) => {
        const x = mark.cx.baseVal.value, y = mark.cy.baseVal.value;
        const socket = svgEl('g', {transform:`rotate(${i * 72})`}, iris);
        const petal = svgEl('g', {}, socket);
        svgEl('path', {d:'M0 4 Q-52 -39 -13 -103 L0 -149 Q46 -106 34 -57 Q25 -20 0 4Z',
          fill:'#287f71', stroke:'#d7ff83', 'stroke-width':6}, petal);
        svgEl('path', {d:'M0 -5 Q16 -62 0 -130', fill:'none', stroke:'#a7ffca', 'stroke-width':6}, petal);
        const arrival = 390 + i * 32;  // relative to the lead
        const lifetime = 830 - arrival;
        animations.push(petal.animate([
          {opacity:0, transform:'rotate(-65deg) scale(.08)'},
          {opacity:1, transform:'rotate(6deg) scale(1.06)', offset:110 / lifetime},
          {opacity:1, transform:'rotate(0) scale(1)', offset:(665 - arrival) / lifetime},
          {opacity:0, transform:'rotate(68deg) scale(.06)'}
        ], {delay:lead + arrival * S, duration:lifetime * S, fill:'both'}));
        const dot = svgEl('circle', {r:9, fill:BIO_MEMBERS[i], stroke:'#f1ffd1', 'stroke-width':4}, overlay);
        const move = (x, y) => `translate(${x}px,${y}px)`;
        animations.push(dot.animate([
          {transform:move(...starts[i]), opacity:0},
          {transform:move((starts[i][0] + x) / 2, (starts[i][1] + y) / 2 - 25), opacity:1, offset:.3},
          {transform:move(x,y), opacity:1, offset:.64},
          {transform:move(120,112), opacity:0}
        ], {duration:300 * S, delay:lead + (115 + i * 32) * S, fill:'both'}));
        animations.push(mark.animate([{fill:BIO_MEMBERS[i]}, {fill:'#f4ffd2', offset:.4}, {fill:'#d0ef72'}],
          {duration:320 * S, delay:lead + (307 + i * 32) * S}));
      });
      // the key glows as the cells fuse into it and the vines reach it, then locks with one lime pulse
      if (page) {
        const glow = svgEl('ellipse', {cx:120, cy:112, rx:80, ry:52, fill:'#d0ef72'}, overlay);
        glow.style.filter = 'blur(10px)';
        animations.push(glow.animate([{opacity:0}, {opacity:.55, offset:.08}, {opacity:.15, offset:.3}, {opacity:.15, offset:.7}, {opacity:.6, offset:.82}, {opacity:0}],
          {duration:LOCK - CELLS, delay:CELLS, fill:'both'}));
      }
      const pulse = svgEl('ellipse', {cx:120, cy:112, rx:87, ry:55, fill:'none', stroke:'#dcff92', 'stroke-width':10}, overlay);
      pulse.style.transformOrigin = '120px 112px';
      animations.push(pulse.animate([{opacity:0, transform:'scale(.45)'},
        {opacity:1, transform:'scale(1)', offset:.34}, {opacity:0, transform:'scale(1.55)'}],
        {duration:250 * S, delay:LOCK, fill:'both'}));
      await Promise.all(animations.map(a => a.finished));
      await Promise.allSettled([lineage]);
    } finally {
      animations.forEach(a => a.cancel());
      overlay.remove();
      if (page) page.remove();
    }
  }

  // click: machines creep over the page, the Bio Planet rises and its lineage burns them away, the key splits into
  // five cells and grows vines; flight: zips down a helix and rides an artery at the heart's pace; landing: flatline
  // to life, cell division bloom, a garden in the bay and the robot comes alive (Axel's picks, 2026-12-12)
  themes.bioman = { charge: bioInfusion, flight: { cue: bioCue, route: bioRoute, duration: BIF_RIDE, wake: false, easing: 'linear', trail: bioTrail, land: bioLanding } };
})(typeof window !== 'undefined' ? window : globalThis);
