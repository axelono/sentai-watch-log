// Denziman, rebuilt under the 2026-12-14 rules (SVG for shapes, canvas for energy). An experiment Axel asked for out
// of curiosity: it does NOT replace keys/seasons/denziman.js, which stays final. It only plays on
// assets/references/denziman-v2.html, which loads this file before the key so the page's Denziman uses it.
//
// One idea through every phase: a thunderstorm that powers the team against the Vader clan's smog (premise only:
// the clan wants to pollute the Earth; the team is the electronic squadron; their device is the ring on their hand).
// The storm is the recurring character: it rolls in for the click, follows the part through the flight and clears
// at the end of the landing.
//
// Click (Axel took all 18 options):
//   1 Storm takes the page  cloud banks roll in from both sides, sheet lightning flickers inside them at random
//   2 Vader smog            murky smog creeps up from the bottom of the page
//   3 The ring catches it   a ring of light closes round the key, five team colours on it, and a streamer reaches up
//   4 Grown strike          a stepped leader feels its way down in forks, meets the streamer, the return stroke blazes
//   5 Board and current     a circuit board spreads over the page; current in the five team colours streams back
//                           along it to the key and burns the smog off wherever it passes
//   6 Overload              arcs jump round the key's rim, it trembles, then discharges: sparks fall, bounce and cool
// Flight:
//   7 Power line            pylons rise in from below the page and a line is strung from the bench to the robot
//   8 Plasma rider          the spine rides the line in a ball of plasma, the line glowing behind it
//   9 Storm follows         a storm cell keeps pace overhead and strikes the line ahead at random
//  10 Rain                  slanting rain across the page
//  11 Insulators            each pylon's insulator flashes and arcs as the spine passes
//  12 Smog fights back      smog drifts in towards the line and the rider burns through it
// Landing:
//  13 Robot in the storm    the robot shows in the click's flashes and stands in the storm from the start of the flight
//  14 Drive-in bolt         the biggest strike of the run grows down as the spine arrives and drives it in
//  15 Blackout              the bay goes dark; embers fall from the joint
//  16 Reboot                current runs out along the bay floor and up the walls, and the lights stutter back
//  17 The future, outlined  live current traces the whole finished robot (Denziman only), then a spark writes the emblem over it
//  18 Storm clears          the clouds part, the rain stops, the last smog goes and the hangar comes back
(function (root) {
  'use strict';
  const { themes, svgEl, pageLayer, bayBox } = root.SentaiKeyTurnKit;
  const K = root.SentaiKeyCanvas;
  const { R, clamp, ease, tau } = K;

  const BLUE = '#4fc3ff';
  const TEAM = ['255,92,84', '92,170,255', '255,214,90', '110,226,130', '255,140,196'];   // red, blue, yellow, green, pink
  const SMOG = ['92,84,54', '74,56,84', '66,72,48'];
  // the Denziman key's emblem (keys/vector-keys.js, key units)
  const EMBLEM = 'M140 40 L82 122 L114 122 L92 176 L164 96 L130 96 L158 40 Z';
  // phase timings (ms on the animation clock)
  const CL = { storm: 2300, smog: 900, ring: 1200, grow: 950, stroke: 900, board: 1700, feed: 3400, overload: 2600, out: 1500 };
  const FL = { cue: 2400, ride: 9800, bigGrow: 700 };
  const LA = { dark: 5200, outline: 500, spread: 1800, emblem: 2900, write: 1500, reboot: 1100, clear: 1800 };

  // everything the storm needs across the phases
  let S = null;

  // ---- the shared storm ----------------------------------------------------------------------------------------

  // A page SVG layer at a given z-index, under or over the bay and the flying part (both at 5).
  function svgLayer(z) { const p = pageLayer(); if (p) p.style.zIndex = String(z); return p; }

  function makeStorm(instant) {
    const vw = innerWidth, vh = innerHeight, u = clamp(Math.min(vw, vh) / 700, 0.55, 1.4);
    // DOM order sets the stacking within one z-index: page SVG, then the back canvas over it (both z 4, under the
    // bay); then the top SVG and the front canvas (z 6, over the bay and the flying part).
    const page = svgLayer(4), back = K.layer({ z: 4 }), top = svgLayer(6), fx = K.layer({ z: 6 });
    const s = { vw, vh, u, page, back, top, fx, effects: [], anims: [] };
    s.cb = Math.round(clamp(vh * 0.26, 70 * u, vh * 0.4));    // the cloud base
    // the veil: the page goes dark under the storm
    s.veil = svgEl('rect', { x: -40, y: -40, width: vw + 80, height: vh + 80, fill: '#040a12', opacity: instant ? 0.8 : 0 }, page);
    // the sky above the clouds and two banks of cloud that roll in from the sides and meet
    const gid = 'dz2-cloud-' + Math.random().toString(36).slice(2, 7);
    // one gradient over the whole sky in page units, so every puff and the bank behind it shade as one mass:
    // dark up top, the underside lit from below by the city and the strikes
    const grad = svgEl('linearGradient', { id: gid, gradientUnits: 'userSpaceOnUse', x1: 0, y1: -60, x2: 0, y2: s.cb }, svgEl('defs', {}, page));
    svgEl('stop', { offset: 0, 'stop-color': '#0b121b' }, grad);
    svgEl('stop', { offset: 0.6, 'stop-color': '#1b2837' }, grad);
    svgEl('stop', { offset: 1, 'stop-color': '#2e3f55' }, grad);
    const lit = svgEl('radialGradient', { id: gid + '-lit', cx: 0.5, cy: 0.95, r: 0.75 }, grad.parentNode);
    svgEl('stop', { offset: 0, 'stop-color': '#5d7a9c', 'stop-opacity': 0.55 }, lit);
    svgEl('stop', { offset: 0.55, 'stop-color': '#3a5070', 'stop-opacity': 0.18 }, lit);
    svgEl('stop', { offset: 1, 'stop-color': '#3a5070', 'stop-opacity': 0 }, lit);
    s.banks = [-1, 1].map(side => {
      const g = svgEl('g', { fill: `url(#${gid})` }, page);
      const x0 = side < 0 ? -80 : vw * 0.42, x1 = side < 0 ? vw * 0.58 : vw + 80;
      // the leading edge is a column of puffs, so a bank never shows a straight side as it rolls in or out
      const edge = side < 0 ? x1 - 30 * u : x0 + 30 * u;
      svgEl('rect', { x: side < 0 ? x0 : edge, y: -60, width: side < 0 ? edge - x0 : x1 - edge, height: s.cb - 40 * u + 60 }, g);
      for (let y = -40; y < s.cb - 50 * u; y += R(38, 52) * u) {
        svgEl('circle', { cx: (edge + R(-14, 14) * u).toFixed(1), cy: y.toFixed(1), r: (R(42, 60) * u).toFixed(1) }, g);
      }
      const lobes = [];
      for (let x = x0; x < x1; x += R(30, 56) * u) {
        const r = R(26, 70) * u;
        svgEl('circle', { cx: (x + R(-20, 20) * u).toFixed(1), cy: (s.cb - r * 1.6 - R(0, 30) * u).toFixed(1), r: (r * R(0.8, 1.2)).toFixed(1) }, g);
        lobes.push([x, s.cb - r * R(0.2, 0.75), r]);
      }
      // the underside hangs in lobes of different sizes, each lit a little from below, so the base reads as
      // heavy puffs and not a flat curtain
      lobes.sort((a, b) => a[1] - b[1]).forEach(([x, y, r]) => {
        svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: r.toFixed(1) }, g);
        svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: r.toFixed(1), fill: `url(#${gid}-lit)` }, g);
      });
      g.dataset.from = String(side < 0 ? -(x1 + 60 * u + 40) : vw - x0 + 60 * u + 40);
      if (!instant) g.style.transform = `translate(${g.dataset.from}px, 0px)`;
      return g;
    });
    // sheet lightning inside the clouds at random, more often when rate is higher
    s.glow = back.add({ rate: 0, next: 0, list: [], draw(g, t) {
      if (this.rate > 0 && t > this.next) {
        this.next = t + R(260, 1100) / this.rate;
        const x = R(0.05, 0.95) * vw, y = R(0.35, 0.9) * s.cb, r = R(60, 130) * u;
        this.list.push({ x, y, r, t0: t, life: R(120, 260), a: R(0.25, 0.55) });
        if (Math.random() < 0.35) this.list.push({ x: x + R(-40, 40) * u, y, r: r * 0.7, t0: t + R(90, 180), life: 140, a: R(0.2, 0.4) });
        if (s.robotFlash && Math.random() < 0.5) s.robotFlash(0.3);
      }
      this.list = this.list.filter(f => t < f.t0 + f.life);
      for (const f of this.list) if (t >= f.t0) K.orb(g, f.x, f.y, f.r, f.a * (1 - (t - f.t0) / f.life), '150,200,255');
      return true;
    } });
    s.smog = back.add(smogCloud(s));
    s.sparks = fx.add(K.sparks({}));
    s.rain = fx.add(K.rain(vw, vh, { count: 130 }));
    s.robot = findRobot();
    s.robotFlash = robotFlasher(s);
    return s;
  }

  // Vader smog: murky puffs on the back canvas. They rise from the bottom of the page, drift, and burn away (a warm
  // smoulder and a few embers) wherever current or the rider passes.
  function smogCloud(s) {
    const { vw, vh, u } = s;
    const puffs = [];
    return {
      puffs, alpha: 1,
      rise(n) {
        for (let i = 0; i < n; i++) puffs.push({ x: R(-0.05, 1.05) * vw, y: vh + R(40, 140) * u, r: R(40, 90) * u, vx: R(-0.15, 0.15), vy: -R(0.35, 0.8),
          stop: vh * R(0.55, 0.95), c: SMOG[Math.floor(Math.random() * SMOG.length)], a: 0, burn: 0 });
      },
      // from a random edge towards a point
      creep(tx, ty) {
        const side = Math.random() < 0.5 ? (Math.random() < 0.5 ? 'l' : 'r') : 'b';
        const x = side === 'l' ? -60 * u : side === 'r' ? vw + 60 * u : R(0.1, 0.9) * vw, y = side === 'b' ? vh + 60 * u : R(0.45, 0.95) * vh;
        const d = Math.hypot(tx - x, ty - y) || 1, v = R(0.5, 0.9);
        puffs.push({ x, y, r: R(36, 70) * u, vx: (tx - x) / d * v, vy: (ty - y) / d * v, stop: -Infinity, c: SMOG[Math.floor(Math.random() * SMOG.length)], a: 0, burn: 0 });
      },
      burn(x, y, rad) {
        for (const p of puffs) {
          if (p.burn > 0 && p.burn >= 1) continue;
          if (Math.hypot(p.x - x, p.y - y) < rad + p.r * 0.6) {
            if (!p.burn && s.sparks) s.sparks.emit(p.x + R(-0.4, 0.4) * p.r, p.y + R(-0.4, 0.4) * p.r, 5, { speed: 1.6, gravity: 0.03, decay: 0.03, hot: 1.4 });
            p.burn = Math.max(p.burn, 0.02);
          }
        }
      },
      draw(g, t, dt) {
        const k = dt / 16.7;
        for (let i = puffs.length - 1; i >= 0; i--) {
          const p = puffs[i];
          p.a = Math.min(1, p.a + 0.02 * k);
          if (p.y > p.stop) { p.x += p.vx * k; p.y += p.vy * k; } else { p.x += p.vx * 0.4 * k; p.y += Math.sin(t / 900 + i) * 0.1 * k; }
          if (p.burn) p.burn += 0.025 * k;
          if (p.burn >= 1) { puffs.splice(i, 1); continue; }
          const a = 0.55 * p.a * (1 - p.burn) * this.alpha;
          if (a <= 0.01) continue;
          const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          gr.addColorStop(0, `rgba(${p.c},${a})`); gr.addColorStop(0.6, `rgba(${p.c},${a * 0.55})`); gr.addColorStop(1, `rgba(${p.c},0)`);
          g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, p.r, 0, tau); g.fill();
          if (p.burn) {
            g.save(); g.globalCompositeOperation = 'lighter';
            // the puff smoulders: a warm glow through its middle that dies with it, and a few embers (no ring)
            const ba = (1 - p.burn) * (1 - p.burn) * 0.32 * this.alpha;
            const br = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 0.8);
            br.addColorStop(0, `rgba(255,150,60,${ba})`);
            br.addColorStop(1, 'rgba(255,120,40,0)');
            g.fillStyle = br; g.beginPath(); g.arc(p.x, p.y, p.r * 0.8, 0, tau); g.fill(); g.restore();
            if (Math.random() < 0.08 * k && s.sparks) s.sparks.emit(p.x + R(-0.5, 0.5) * p.r, p.y + R(-0.5, 0.5) * p.r, 1, { speed: 0.8, gravity: -0.01, decay: 0.025, hot: 1.2 });
          }
        }
        return true;
      },
    };
  }

  function findRobot() {
    const doc = root.document;
    return doc && doc.querySelector ? doc.querySelector('svg[data-era] svg[data-robot]') || doc.querySelector('svg[data-robot]') : null;
  }

  // The robot's outline, prepared once in robot units: every part's paths as Path2D with their lengths and a few
  // points along each, and how far the part sits from the spine's joint.
  function robotPaths(robot) {
    const list = (root.SentaiRobot && root.SentaiRobot.shapes) || [];
    if (!robot || !list.length || typeof Path2D === 'undefined') return [];
    return list.map(({ n, d }) => {
      let cx = 0, cy = 0, area = 0;
      const paths = d.map(path => {
        const el = svgEl('path', { d: path, fill: 'none' }, robot);
        const L = el.getTotalLength ? el.getTotalLength() : 0;
        const pts = [];
        for (let i = 0; i <= 24; i++) { const p = el.getPointAtLength ? el.getPointAtLength(L * i / 24) : { x: 0, y: 0 }; pts.push([p.x, p.y]); }
        const b = el.getBBox ? el.getBBox() : { x: 0, y: 0, width: 0, height: 0 };
        const a = b.width * b.height + 1;
        cx += (b.x + b.width / 2) * a; cy += (b.y + b.height / 2) * a; area += a;
        el.remove();
        return { p2d: new Path2D(path), L, pts };
      });
      return { n, paths, cx: cx / area, cy: cy / area };
    });
  }
  // the robot's screen matrix, as canvas pixels of layer fx
  function robotMatrix(fx, el) {
    const m = el && el.getScreenCTM ? el.getScreenCTM() : null;
    if (!m) return null;
    const [sx, sy] = fx.shift();
    return { a: m.a, b: m.b, c: m.c, d: m.d, e: m.e + sx, f: m.f + sy };
  }
  const apply = (m, [x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];

  // The robot shows in the storm's flashes before the flight brings it on: its whole outline glints for a moment.
  function robotFlasher(s) {
    let paths = null;
    return strength => {
      if (!s.robot || s.liftedRobot) return;
      if (!paths) paths = robotPaths(s.robot);
      if (!paths.length) return;
      const t0 = s.fx.now(), life = 420;
      s.fx.add({ draw(g, t) {
        const p = (t - t0) / life;
        if (p >= 1) return false;
        const m = robotMatrix(s.fx, s.robot);
        if (!m) return false;
        const dpr = g.getTransform ? g.getTransform().a : 1;
        g.save(); g.setTransform(dpr * m.a, dpr * m.b, dpr * m.c, dpr * m.d, dpr * m.e, dpr * m.f);
        g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round';
        g.strokeStyle = `rgba(190,230,255,${strength * (1 - p) * (p < 0.15 ? p / 0.15 : 1)})`; g.lineWidth = 1.4 / Math.max(0.2, Math.abs(m.a));
        for (const part of paths) for (const q of part.paths) g.stroke(q.p2d);
        g.restore();
        return true;
      } });
    };
  }

  // While the storm is up in the flight and landing, the bay is lifted over the page (z 5 against the page's 4) and
  // the hangar art behind the robot is hidden, so the robot stands in the storm instead of in a box.
  function lift(s) {
    const robot = s.robot = s.robot || findRobot();
    if (!robot || s.lifted) return;
    const { bay } = bayBox(robot);
    s.lifted = { bay, position: bay.style.position, zIndex: bay.style.zIndex, art: [] };
    bay.style.position = 'relative'; bay.style.zIndex = '5';
    let own = robot;
    while (own && own.parentNode && own.parentNode !== bay) own = own.parentNode;
    s.own = own;
    if (own && own.parentNode === bay) {
      for (let n = bay.firstElementChild; n && n !== own; n = n.nextElementSibling) {
        if (!n.style || n.tagName === 'defs' || n.tagName === 'title') continue;
        s.lifted.art.push({ n, v: n.style.visibility });
        n.style.visibility = 'hidden';
      }
    }
    s.liftedRobot = true;
  }
  function drop(s, ms) {
    const l = s && s.lifted;
    if (!l) return;
    l.art.forEach(({ n, v }) => { n.style.visibility = v; if (ms && n.animate) n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, easing: 'ease-in-out' }); });
    l.bay.style.position = l.position; l.bay.style.zIndex = l.zIndex;
    s.lifted = null;
  }

  // The storm clears: the banks roll back out, the rain stops, the last smog goes and the page comes back.
  async function clearStorm(s, ms = LA.clear) {
    if (!s || s.cleared) return;
    s.cleared = true;
    if (S === s) S = null;
    clearTimeout(s.orphan);
    s.rain.target = 0; s.glow.rate = 0.25;
    const out = [];
    s.banks.forEach(b => out.push(b.animate([{ transform: 'translate(0px, 0px)' }, { transform: `translate(${b.dataset.from}px, 0px)` }], { duration: ms, easing: 'ease-in', fill: 'forwards' })));
    if (s.cell) out.push(s.cell.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms * 0.7, fill: 'forwards' }));
    for (const g of [s.pylons, s.wire, s.emblem]) if (g) out.push(g.animate([{ opacity: 0 }], { duration: ms * 0.8, fill: 'forwards' }));
    out.push(s.veil.animate([{ opacity: +s.veil.getAttribute('opacity') }, { opacity: 0 }], { duration: ms, delay: ms * 0.3, easing: 'ease-in-out', fill: 'forwards' }));
    if (s.robot) out.push(s.robot.animate([{ filter: s.robot.style.filter || 'none' }, { filter: 'none' }], { duration: ms, fill: 'forwards' }));
    const fade = { draw() { s.smog.alpha = Math.max(0, s.smog.alpha - 0.02); s.glow.rate = Math.max(0, s.glow.rate - 0.004); return s.smog.alpha > 0; } };
    s.back.add(fade);
    drop(s, ms);
    await Promise.allSettled(out.map(a => a.finished));
    if (s.holder) s.holder.style.zIndex = s.holderZ;
    if (s.robot) { s.robot.getAnimations().forEach(a => a.cancel()); s.robot.style.filter = s.robotFilter || ''; }
    s.page.remove(); s.top.remove(); s.back.destroy(); s.fx.destroy();
  }

  // ---- click -----------------------------------------------------------------------------------------------------

  // a right-angled trace with its corners cut at 45 degrees, heading out from (x, y) in direction dir
  function trace(x, y, dir, steps, len, c) {
    const raw = [[x, y]];
    let d = dir;
    for (let i = 0; i < steps; i++) {
      const [px, py] = raw[raw.length - 1], l = R(0.55, 1) * len;
      raw.push([px + d[0] * l, py + d[1] * l]);
      // turn left or right, but never back towards the key
      const turn = Math.random() < 0.5 ? [d[1], -d[0]] : [-d[1], d[0]];
      d = i % 2 ? dir : turn;
    }
    const out = [raw[0]];
    for (let i = 1; i < raw.length - 1; i++) {
      const [a, p, b] = [raw[i - 1], raw[i], raw[i + 1]];
      const la = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1, lb = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, k = Math.min(c, la / 2, lb / 2);
      out.push([p[0] + (a[0] - p[0]) / la * k, p[1] + (a[1] - p[1]) / la * k], [p[0] + (b[0] - p[0]) / lb * k, p[1] + (b[1] - p[1]) / lb * k]);
    }
    out.push(raw[raw.length - 1]);
    return out;
  }
  const dPath = pts => 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');

  // the circuit board spreading out of the key over the page (SVG, under the bay)
  function board(s, rim, kx, ky) {
    const { page, vw, vh, u } = s;
    const g = svgEl('g', { fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, page);
    const len = Math.min(vw, vh) * 0.16, traces = [];
    const n = 18;
    for (let i = 0; i < n; i++) {
      const p = rim[Math.floor(i / n * rim.length + R(0, rim.length / n))];
      const a = Math.atan2(p[1] - ky, p[0] - kx);
      const dir = Math.abs(Math.cos(a)) > Math.abs(Math.sin(a)) ? [Math.sign(Math.cos(a)), 0] : [0, Math.sign(Math.sin(a))];
      const pts = trace(p[0], p[1], dir, Math.floor(R(3, 6)), len, 8 * u);
      const end = pts[pts.length - 1];
      const path = svgEl('path', { d: dPath(pts), stroke: '#2b6880', 'stroke-width': 2.2 * u, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, g);
      const kind = Math.floor(R(0, 3));
      const partEl = kind === 0 ? svgEl('rect', { x: end[0] - 8 * u, y: end[1] - 6 * u, width: 16 * u, height: 12 * u, fill: '#0e2432', stroke: '#3c8aa6', 'stroke-width': 1.4 * u }, g)
        : kind === 1 ? svgEl('circle', { cx: end[0], cy: end[1], r: 4.5 * u, fill: '#0e2432', stroke: '#3c8aa6', 'stroke-width': 1.4 * u }, g)
          : svgEl('rect', { x: end[0] - 7 * u, y: end[1] - 3 * u, width: 14 * u, height: 6 * u, fill: '#0e2432', stroke: '#3c8aa6', 'stroke-width': 1.4 * u }, g);
      partEl.style.opacity = 0;
      const dist = Math.hypot(end[0] - kx, end[1] - ky);
      traces.push({ pts, path, partEl, dist });
    }
    const far = Math.max(1, ...traces.map(t => t.dist));
    const anims = [];
    for (const t of traces) {
      const delay = R(0, 260);
      anims.push(t.path.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: CL.board * 0.7, delay, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' }));
      anims.push(t.partEl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: delay + CL.board * 0.6, fill: 'forwards' }));
    }
    return { g, traces, far, anims };
  }

  async function click({ rotor, face, layer }) {
    if (S) await clearStorm(S, 0);
    const s = S = makeStorm(false);
    const { fx, back, vw, vh, u } = s;
    const box = rotor.getBoundingClientRect();
    const ku = box.width / 240;
    const key = (x, y) => [box.left + x * ku, box.top + y * box.height / 545];
    const [kx, ky] = key(120, 108);
    const frameEl = layer(face, 'frame');
    const framePath = frameEl && (frameEl.tagName === 'path' ? frameEl : frameEl.querySelector('path'));
    const fb = frameEl && frameEl.getBBox ? frameEl.getBBox() : { x: 10, y: 10, width: 220, height: 240 };
    const faceTop = key(120, fb.y)[1];
    // points round the key's rim, in window pixels
    const rim = [];
    const RL = framePath && framePath.getTotalLength ? framePath.getTotalLength() : 0;
    for (let i = 0; i < 72; i++) {
      if (RL) { const p = framePath.getPointAtLength(RL * i / 72); rim.push(key(p.x, p.y)); } else { const a = i / 72 * tau; rim.push([kx + Math.cos(a) * box.width * 0.48, ky + Math.sin(a) * box.width * 0.5]); }
    }
    const kr = Math.max(...rim.map(([x, y]) => Math.hypot(x - kx, y - ky)));
    // the key stays over the storm
    s.holder = rotor.closest ? rotor.closest('.keywell') || rotor.parentElement.parentElement : null;
    if (s.holder) { s.holderZ = s.holder.style.zIndex; s.holder.style.zIndex = '5'; }
    const bench = s.holder && s.holder.parentElement;
    const floor = bench && bench.getBoundingClientRect ? bench.getBoundingClientRect().bottom - 6 : vh - 6;
    const emblem = layer(face, 'emblem'), bolt = emblem ? emblem.querySelector('path') : null;
    const anims = [];
    try {
      // 1. The storm takes the page: the veil falls, the banks roll in from both sides, sheet lightning inside them.
      anims.push(s.veil.animate([{ opacity: 0 }, { opacity: 0.82 }], { duration: CL.storm * 0.8, easing: 'ease-in', fill: 'forwards' }));
      s.veil.setAttribute('opacity', 0.82);
      s.banks.forEach((b, i) => anims.push(b.animate([{ transform: `translate(${b.dataset.from}px, 0px)` }, { transform: 'translate(0px, 0px)' }],
        { duration: CL.storm, delay: i * 120, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' })));
      back.after(CL.storm * 0.4, () => { s.glow.rate = 1; });
      // 2. The Vader smog creeps up from the bottom of the page.
      back.after(CL.storm * 0.55, () => s.smog.rise(Math.round(10 + vw / 90)));
      await fx.wait(CL.storm + CL.smog);

      // 3. The ring: a ring of light closes round the key, five team colours turning on it, and a streamer reaches up.
      const ring = { r: 0, a: 0, spin: 0, streamer: true };
      const r0 = Math.hypot(vw, vh) * 0.6, r1 = kr * 1.08, tRing = fx.now();
      fx.add({ draw(g, t, dt) {
        const p = ease((t - tRing) / CL.ring);
        ring.r = r0 + (r1 - r0) * p; ring.spin += dt / 900;
        if (ring.a < 1 && !ring.out) ring.a = Math.min(1, ring.a + dt / 300);
        if (ring.out) ring.a = Math.max(0, ring.a - dt / 500);
        if (ring.a <= 0 && ring.out) return false;
        const flick = ring.hot ? R(0.8, 1) : 1;
        g.save(); g.globalCompositeOperation = 'lighter';
        g.strokeStyle = `rgba(255,236,170,${0.85 * ring.a * flick})`; g.lineWidth = (ring.hot ? 3.4 : 2.2) * u; g.shadowColor = '#ffd66b'; g.shadowBlur = 12 * u;
        g.beginPath(); g.arc(kx, ky, ring.r, 0, tau); g.stroke();
        g.shadowBlur = 8 * u;
        TEAM.forEach((c, i) => {
          const a = ring.spin + i / TEAM.length * tau;
          g.fillStyle = `rgba(${c},${ring.a})`; g.shadowColor = `rgb(${c})`;
          g.beginPath(); g.arc(kx + Math.cos(a) * ring.r, ky + Math.sin(a) * ring.r, 3.6 * u, 0, tau); g.fill();
        });
        g.restore();
        return true;
      } });
      await fx.wait(CL.ring);

      // 4. The grown strike: a stepped leader feels its way down out of the cloud base towards the key, a streamer
      //    rises off the key to meet it, and the return stroke blazes up the channel (a new shape every run).
      const from = [clamp(kx + R(-0.3, 0.3) * vw * 0.5, 30, vw - 30), s.cb - 20 * u];
      const meet = [kx + R(-10, 10) * u, faceTop - R(20, 34) * u];
      const tree = K.leader(from, meet, { forks: 0.26 });
      const tGrow = fx.now();
      let struck = false, strokeAt = 0;
      const restrikes = [R(220, 360), Math.random() < 0.5 ? R(480, 640) : -1];
      fx.add({ draw(g, t) {
        const p = (t - tGrow) / CL.grow;
        if (!struck) {
          K.drawLeader(g, tree, Math.min(1, p) * tree.steps);
          // the streamer off the key: a short flickering channel reaching for the tip
          const sp = clamp((p - 0.55) / 0.45);
          if (sp > 0) K.channel(g, [[kx, faceTop], [kx + R(-4, 4) * u, faceTop + (meet[1] - faceTop) * sp * 0.5], [meet[0], faceTop + (meet[1] - faceTop) * sp]], 1.2, R(0.5, 0.9), '#e8f7ff', BLUE);
          return true;
        }
        const e = t - strokeAt;
        let a = Math.max(0, 1 - e / CL.stroke);
        for (const r of restrikes) if (r > 0 && e > r && e < r + 120) a = Math.max(a, 0.95);
        if (a <= 0) return false;
        K.drawStroke(g, tree, a * R(0.85, 1), 3.4 * u);
        K.channel(g, [meet, [kx, faceTop]], 3 * u, a, '#ffffff', BLUE);
        return true;
      } });
      await fx.wait(CL.grow);
      struck = true; strokeAt = fx.now(); ring.hot = true;
      K.flash(fx, 0.6, 420);
      s.robotFlash(0.6);
      s.sparks.emit(kx, faceTop, 40, { speed: 5 * u, dir: -Math.PI / 2, spread: Math.PI * 1.4, decay: 0.02 });
      anims.push(face.animate([{ filter: 'brightness(2.2)' }, { filter: 'brightness(1)' }], { duration: 500, easing: 'ease-out' }));
      await fx.wait(CL.stroke * 0.6);

      // 5. The board spreads out of the key across the page, and current in the five team colours streams back along
      //    it, farthest traces first, burning the smog off wherever it passes.
      const b = board(s, rim, kx, ky);
      anims.push(...b.anims);
      await fx.wait(CL.board);
      let arrived = 0;
      const feed = K.flow(b.traces.map(t => t.pts.slice().reverse()), { density: 0, speed: 0.22 * u, colours: TEAM, onArrive: () => { arrived++; } });
      back.add(feed);
      const tFeed = fx.now();
      const burner = back.add({ draw(g, t) {
        const p = clamp((t - tFeed) / CL.feed);
        feed.density = feed.alpha > 0 ? 0.3 + p * 1.5 : 0;
        for (let i = 0; i < feed.beads.length; i += 3) { const [x, y] = feed.beads[i].line.at(feed.beads[i].s); s.smog.burn(x, y, 22 * u); }
        // the far end of each trace lights as its current leaves
        return feed.alpha > 0;
      } });
      fx.add({ draw(g) { if (feed.alpha <= 0) return false; K.orb(g, kx, ky, (24 + Math.min(40, arrived * 0.6)) * u, Math.min(0.7, 0.15 + arrived * 0.01)); return true; } });
      b.traces.forEach(t => anims.push(t.path.animate([{ stroke: '#2b6880' }, { stroke: '#5fc6ea' }], { duration: CL.feed, delay: (1 - t.dist / b.far) * CL.feed * 0.4, fill: 'forwards' })));
      await fx.wait(CL.feed);

      // 6. Overload: arcs jump round the key's rim, more and more of them, while it trembles and its bolt warms white.
      const tOver = fx.now();
      let over = true;
      fx.add({ draw(g, t) {
        if (!over) return false;
        const p = clamp((t - tOver) / CL.overload);
        const count = Math.random() < 0.25 + p * 0.7 ? 1 + Math.floor(p * 4 * Math.random()) : 0;
        for (let n = 0; n < count; n++) {
          const i = Math.floor(R(0, rim.length)), j = (i + Math.floor(R(4, 16))) % rim.length;
          const a = rim[i], c = rim[j], pts = [a];
          for (let k = 1; k < 5; k++) {
            const f = k / 5, x = a[0] + (c[0] - a[0]) * f, y = a[1] + (c[1] - a[1]) * f;
            const out = Math.atan2(y - ky, x - kx), bulge = Math.sin(f * Math.PI) * R(6, 16) * u;
            pts.push([x + Math.cos(out) * bulge + R(-3, 3) * u, y + Math.sin(out) * bulge + R(-3, 3) * u]);
          }
          pts.push(c);
          K.channel(g, pts, 1.3 * u, R(0.6, 1));
        }
        return true;
      } });
      const amp = Math.max(0.8, box.width * 0.025), shake = [];
      for (let i = 0; i <= 60; i++) {
        const t = i / 60, a = amp * t * t;
        shake.push({ transform: `rotateY(0deg) translate(${((Math.random() - 0.5) * 2 * a).toFixed(2)}px, ${((Math.random() - 0.5) * 2 * a).toFixed(2)}px)`, offset: t });
      }
      shake[0].transform = shake[60].transform = 'rotateY(0deg) translate(0px, 0px)';
      anims.push(rotor.animate(shake, { duration: CL.overload, easing: 'linear' }));
      anims.push(face.animate([{ filter: 'drop-shadow(0 0 0px #4fc3ff) brightness(1)' }, { filter: 'drop-shadow(0 0 6px #4fc3ff) brightness(1.3)' }], { duration: CL.overload, easing: 'ease-in', fill: 'forwards' }));
      if (bolt) anims.push(bolt.animate([{ fill: '#ffcb57' }, { fill: '#fff6dc' }], { duration: CL.overload, easing: 'ease-in', fill: 'forwards' }));
      await fx.wait(CL.overload);
      over = false;

      // the discharge: a white flash, the bolt white hot, sparks fan out, fall, bounce off the bench and cool; the
      // board drains and the ring sinks into the key. The storm stays for the flight.
      K.flash(fx, 0.7, 520);
      s.robotFlash(0.7);
      s.sparks.list.length = 0;
      s.sparks.emit(kx, ky, 110, { speed: 7 * u, gravity: 0.2 * u, decay: 0.009 });
      const s2 = fx.add(K.sparks({ floor }));
      s2.emit(kx, ky, 70, { speed: 5.5 * u, dir: -Math.PI / 2, spread: Math.PI * 1.6, gravity: 0.22 * u, decay: 0.008 });
      const tOut = fx.now();
      fx.add({ draw(g, t) {
        const p = (t - tOut) / 700;
        if (p >= 1) return false;
        g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(207,238,255,${0.9 * (1 - p)})`; g.lineWidth = 3 * u * (1 - p) + 0.5;
        g.beginPath(); g.arc(kx, ky, kr + ease(p) * Math.hypot(vw, vh) * 0.5, 0, tau); g.stroke(); g.restore();
        return true;
      } });
      ring.out = true;
      feed.alpha = 0;
      anims.push(face.animate([{ filter: 'drop-shadow(0 0 10px #74efff) brightness(1.7)' }, { filter: 'drop-shadow(0 0 0px #74efff) brightness(1)' }], { duration: CL.out * 0.7, easing: 'ease-out', fill: 'forwards' }));
      if (bolt) anims.push(bolt.animate([{ fill: '#ffffff' }, { fill: '#ffffff', offset: 0.4 }, { fill: '#ffcb57' }], { duration: CL.out * 0.6, fill: 'forwards' }));
      anims.push(b.g.animate([{ opacity: 1 }, { opacity: 1, offset: 0.15 }, { opacity: 0 }], { duration: CL.out, fill: 'forwards' }));
      // what smog is left pulls back towards the edges, to come back in the flight
      for (const p of s.smog.puffs) { p.vx = (p.x < vw / 2 ? -1 : 1) * R(0.6, 1.2); p.vy = R(0.1, 0.4); p.stop = -Infinity; }
      await fx.wait(CL.out);
      burner.done = true;
      b.g.remove();
      s.kx = kx; s.ky = ky;
      // if no flight comes (the key shown on its own), the storm clears by itself
      s.orphan = setTimeout(() => { if (S === s && !s.flying) clearStorm(s); }, 6000);
    } catch (e) {
      clearStorm(s, 0);
      throw e;
    } finally {
      face.getAnimations().forEach(a => { const k = a.effect && a.effect.getKeyframes ? JSON.stringify(a.effect.getKeyframes()) : ''; if (/drop-shadow/.test(k)) a.cancel(); });
    }
  }

  // ---- flight ----------------------------------------------------------------------------------------------------

  // a pylon: a lattice tower from below the page up to its top, a crossarm, and an insulator string the line hangs on
  function pylon(parent, x, top, bottom, u) {
    const g = svgEl('g', { fill: 'none', stroke: '#3f5a6c', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, parent);
    const h = bottom - top, wt = 7 * u, wb = Math.max(18 * u, h * 0.16);
    const L = y => x - wt - (wb - wt) * (y - top) / h, Rr = y => x + wt + (wb - wt) * (y - top) / h;
    svgEl('path', { d: `M${L(top)} ${top} L${L(bottom)} ${bottom} M${Rr(top)} ${top} L${Rr(bottom)} ${bottom}`, 'stroke-width': 2.4 * u }, g);
    let d = '';
    const step = 26 * u;
    for (let y = top; y + step <= bottom + 1; y += step) {
      d += `M${L(y).toFixed(1)} ${y.toFixed(1)} L${Rr(y + step).toFixed(1)} ${(y + step).toFixed(1)} M${Rr(y).toFixed(1)} ${y.toFixed(1)} L${L(y + step).toFixed(1)} ${(y + step).toFixed(1)} `;
      d += `M${L(y).toFixed(1)} ${y.toFixed(1)} L${Rr(y).toFixed(1)} ${y.toFixed(1)} `;
    }
    svgEl('path', { d, 'stroke-width': 1.1 * u, opacity: 0.85 }, g);
    // the crossarm and its insulator string
    const arm = top - 16 * u;
    svgEl('path', { d: `M${x - 26 * u} ${arm} L${x + 26 * u} ${arm} M${x - 26 * u} ${arm} L${L(top)} ${top} M${x + 26 * u} ${arm} L${Rr(top)} ${top} M${x} ${arm} V${top}`, 'stroke-width': 2 * u }, g);
    const ins = svgEl('g', { stroke: '#9fb7c6', 'stroke-width': 1.4 * u, fill: '#1b2a36' }, g);
    for (let y = arm + 4 * u; y < top - 2 * u; y += 4 * u) svgEl('ellipse', { cx: x, cy: y, rx: 4.5 * u, ry: 1.6 * u }, ins);
    return { g, ins, x, top, arm };
  }

  // a hanging span between two points, sagging under its weight
  function span(a, b, sag, n = 18) {
    const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag * 2];
    const out = [];
    for (let i = 0; i <= n; i++) { const t = i / n; out.push([(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]]); }
    return out;
  }

  // a storm cell: a dark knot of cloud that follows the part
  function stormCell(parent, x, y, u) {
    const g = svgEl('g', { fill: '#1a2533' }, parent);
    for (let i = 0; i < 9; i++) svgEl('circle', { cx: (x + R(-60, 60) * u).toFixed(1), cy: (y + R(-18, 10) * u).toFixed(1), r: (R(22, 38) * u).toFixed(1) }, g);
    svgEl('ellipse', { cx: x, cy: y + 8 * u, rx: 70 * u, ry: 14 * u, fill: '#0f1824' }, g);
    return g;
  }

  async function cue({ stage, start, slot, robot }) {
    let s = S;
    if (!s) { s = S = makeStorm(true); s.glow.rate = 1; }
    s.flying = true;
    clearTimeout(s.orphan);
    const { fx, page, vh, u } = s;
    s.robot = robot || s.robot;
    // 13. The robot stands in the storm: the bay comes up over the page with its hangar hidden, the robot dim until lit.
    lift(s);
    if (s.robot) {
      s.robotFilter = s.robot.style.filter;
      s.robot.animate([{ filter: 'brightness(.2) saturate(.8)' }, { filter: 'brightness(.6) saturate(.8)' }], { duration: 900, easing: 'ease-out', fill: 'forwards' });
      s.robot.style.filter = 'brightness(.6) saturate(.8)';
    }
    s.rain.target = 0.85;
    const sr = stage.getBoundingClientRect();
    const A = [sr.left + start.x, sr.top + start.y], B = [sr.left + slot.x, sr.top + slot.y];
    // 7. The power line: pylons rise in from below the page between the bench and the robot, and the line is strung.
    const dx = B[0] - A[0], n = Math.abs(dx) > 380 ? 4 : 2;
    const topY = Math.max(s.cb + 30 * u, Math.min(A[1], B[1]) - 70 * u, 50 * u);
    s.pylons = svgEl('g', {}, page);
    const towers = [];
    for (let i = 1; i <= n; i++) towers.push(pylon(s.pylons, A[0] + dx * i / (n + 1), topY + R(-8, 8) * u, vh + 20, u));
    towers.forEach((t, i) => t.g.animate([{ transform: `translate(0px, ${(vh - t.arm + 40).toFixed(0)}px)` }, { transform: 'translate(0px, 0px)' }],
      { duration: 1000, delay: i * 240, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }));
    const stops = [A, ...towers.map(t => [t.x, t.top]), B];
    let wire = [];
    for (let i = 1; i < stops.length; i++) {
      const a = stops[i - 1], b = stops[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      wire = wire.concat(span(a, b, 6 * u + l * 0.05).slice(i > 1 ? 1 : 0));
    }
    s.wirePts = wire; s.towers = towers; s.A = A; s.B = B;
    s.wire = svgEl('path', { d: dPath(wire), fill: 'none', stroke: '#8aa3b4', 'stroke-width': 1.8 * u, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, page);
    s.wire.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 900, delay: 1000 + n * 240, easing: 'ease-in-out', fill: 'forwards' });
    // the route for the part, in stage pixels, without its two ends (the flight adds them)
    s.route = wire.slice(1, -1).filter((_, i) => i % 2 === 0).map(([x, y]) => ({ x: x - sr.left, y: y - sr.top }));
    // 9. The storm cell rolls in from the left above the bench, to follow the part
    s.cellY = Math.max(s.cb - 10 * u, topY - 90 * u);
    s.cellX = A[0];
    s.cell = stormCell(page, A[0], s.cellY, u);
    s.cell.animate([{ transform: `translate(${-(A[0] + 160 * u).toFixed(0)}px, 0px)` }, { transform: 'translate(0px, 0px)' }], { duration: 1400, easing: 'ease-out' });
    // 12. the smog creeps back towards the line
    for (let i = 0; i < 6; i++) { const p = wire[Math.floor(R(0.2, 0.9) * wire.length)]; s.smog.creep(p[0], p[1]); }
    await fx.wait(FL.cue);
  }

  function route() { return S && S.route ? S.route : []; }

  function trail({ pieces, duration }) {
    const s = S;
    if (!s) return null;
    const { fx, u } = s;
    const wire = K.measure(s.wirePts);
    const t0 = fx.now(), hist = [];
    let riding = true, at = 0, nextStrike = t0 + R(700, 1200), nextSmog = t0 + 600;
    const fired = new Set();
    const piece = pieces[0];
    // 14. the drive-in bolt starts growing before the part arrives
    s.big = null;
    const rider = fx.add({ draw(g, t) {
      if (!riding) return false;
      const r = piece.getBoundingClientRect(), [sx, sy] = fx.shift();
      const x = r.left + r.width / 2 + sx, y = r.top + r.height / 2 + sy;
      // where along the line the rider is (searching forward from where it was)
      let best = at, bd = Infinity;
      for (let d = Math.max(0, at - 30); d <= Math.min(wire.L, at + 160); d += 4) { const [px, py] = wire.at(d); const q = Math.hypot(px - x, py - y); if (q < bd) { bd = q; best = d; } }
      at = best;
      // 8. the line glows behind the rider; its plasma trail; the plasma ball with arcs to the line
      const behind = []; for (let d = Math.max(0, at - 160 * u); d <= at; d += 6) behind.push(wire.at(d));
      K.channel(g, behind, 1.4 * u, 0.6, '#dff4ff', BLUE);
      hist.push([x, y]); if (hist.length > 22) hist.shift();
      for (let i = 1; i < hist.length; i++) K.channel(g, [hist[i - 1], hist[i]], (1 + i / hist.length * 3) * u, i / hist.length * 0.7, '#e8f7ff', BLUE);
      K.orb(g, x, y, R(24, 32) * u, R(0.45, 0.65));
      for (let k = 0, m = 2 + Math.floor(Math.random() * 3); k < m; k++) {
        const a = R(0, tau), l = R(16, 34) * u, pts = [[x, y]];
        for (let j = 1; j <= 3; j++) pts.push([x + Math.cos(a) * l * j / 3 + R(-4, 4) * u, y + Math.sin(a) * l * j / 3 + R(-4, 4) * u]);
        K.channel(g, pts, 0.9 * u, R(0.5, 0.9));
      }
      if (Math.random() < 0.3) s.sparks.emit(x, y, 1, { speed: 1.5 * u, dir: Math.PI / 2, spread: 1.4, gravity: 0.12 * u, decay: 0.03 });
      // 9. the storm cell keeps pace, a little ahead
      s.cellX += (x + 50 * u - s.cellX) * 0.05;
      s.cell.setAttribute('transform', `translate(${(s.cellX - s.A[0]).toFixed(1)} 0)`);
      const base = [s.cellX + R(-30, 30) * u, s.cellY + 16 * u];
      // ...and strikes the line ahead at random
      if (t > nextStrike && t < t0 + duration - 1400 && at < wire.L - 60 * u) {
        nextStrike = t + R(600, 1500);
        const hit = wire.at(Math.min(wire.L - 20, at + R(50, 170) * u));
        strike(s, base, hit, 0.6);
      }
      // 11. each pylon's insulator flashes and arcs as the rider passes
      s.towers.forEach((tw, i) => {
        if (fired.has(i) || Math.abs(x - tw.x) > 12 * u) return;
        fired.add(i);
        tw.ins.animate([{ stroke: '#ffffff', filter: 'drop-shadow(0 0 4px #4fc3ff)' }, { stroke: '#9fb7c6', filter: 'none' }], { duration: 900, easing: 'ease-out' });
        const tA = fx.now();
        fx.add({ draw(g2, tt) {
          const p = (tt - tA) / 500;
          if (p >= 1) return false;
          for (const side of [-1, 1]) {
            const end = [tw.x + side * 26 * u, tw.arm], pts = [[tw.x, tw.top]];
            for (let j = 1; j < 4; j++) pts.push([tw.x + (end[0] - tw.x) * j / 4 + R(-4, 4) * u, tw.top + (end[1] - tw.top) * j / 4 + R(-4, 4) * u]);
            pts.push(end);
            K.channel(g2, pts, 1.2 * u, (1 - p) * R(0.6, 1));
          }
          return true;
        } });
        s.sparks.emit(tw.x, tw.top, 22, { speed: 3.5 * u, gravity: 0.15 * u, decay: 0.02 });
      });
      // 12. smog drifts in towards the line ahead, and the rider burns through it
      if (t > nextSmog && t < t0 + duration - 2000) { nextSmog = t + R(500, 1100); const p = wire.at(Math.min(wire.L, at + R(80, 260) * u)); s.smog.creep(p[0], p[1]); }
      s.smog.burn(x, y, 40 * u);
      // 14. the drive-in bolt: the biggest leader of the run starts growing towards the slot before the part arrives
      if (!s.big && t > t0 + duration - FL.bigGrow) {
        s.big = { tree: K.leader([s.cellX, s.cellY + 16 * u], s.B, { forks: 0.32, step: Math.max(7, Math.hypot(s.B[0] - s.cellX, s.B[1] - s.cellY) / 26) }), t0: t, struck: false };
        const big = s.big;
        fx.add({ draw(g2, tt) { if (big.struck) return false; K.drawLeader(g2, big.tree, Math.min(1, (tt - big.t0) / FL.bigGrow) * big.tree.steps); return true; } });
      }
      return true;
    } });
    return () => { riding = false; fx.remove(rider); };
  }

  // a quick strike from a to b: a short leader, a return stroke, sparks and a dim flash
  function strike(s, a, b, strength = 1) {
    const { fx, u } = s, tree = K.leader(a, b, { forks: 0.18 }), t0 = fx.now();
    fx.add({ draw(g, t) {
      const e = t - t0;
      if (e < 180) { K.drawLeader(g, tree, e / 180 * tree.steps, strength); return true; }
      const p = (e - 180) / 320;
      if (p >= 1) return false;
      if (!this.hit) { this.hit = true; s.sparks.emit(b[0], b[1], 18, { speed: 3.5 * u, gravity: 0.16 * u, decay: 0.025 }); K.flash(fx, 0.16 * strength, 260); if (s.robotFlash) s.robotFlash(0.3); flashRobot(s, 1.4); }
      K.drawStroke(g, tree, (1 - p) * strength * R(0.8, 1), 2.4 * u);
      return true;
    } });
  }
  // the lifted robot brightens for a moment in a flash
  function flashRobot(s, k) {
    if (!s.robot || !s.liftedRobot || s.dark) return;
    s.robot.animate([{ filter: `brightness(${k}) saturate(.9)` }, { filter: 'brightness(.6) saturate(.8)' }], { duration: 380, easing: 'ease-out' });
  }

  // ---- landing ---------------------------------------------------------------------------------------------------

  async function land({ robot, bbox }) {
    const s = S;
    if (!s) return;
    const { fx, u } = s;
    s.robot = robot;
    const { bay, vb } = bayBox(robot);
    const m0 = robotMatrix(fx, robot);
    const joint = m0 ? apply(m0, [bbox.x + bbox.width / 2, bbox.y + bbox.height / 2]) : s.B;
    const br = bay.getBoundingClientRect(), [shx, shy] = fx.shift();
    const bayR = { l: br.left + shx, t: br.top + shy, r: br.right + shx, b: br.bottom + shy };
    const anims = [];
    // 14. The drive-in bolt lands: the return stroke of the big leader, a white flash, sparks off the joint.
    const big = s.big || { tree: K.leader([joint[0] + R(-60, 60) * u, s.cb], joint, { forks: 0.3 }) };
    big.struck = true;
    const tS = fx.now();
    fx.add({ draw(g, t) {
      const e = t - tS;
      let a = Math.max(0, 1 - e / 900);
      if (e > 260 && e < 360) a = Math.max(a, 1);
      if (a <= 0) return false;
      K.drawStroke(g, big.tree, a * R(0.85, 1), 5 * u);
      return true;
    } });
    K.flash(fx, 0.75, 600);
    s.sparks.emit(joint[0], joint[1], 120, { speed: 7 * u, gravity: 0.2 * u, decay: 0.012 });
    const embers = fx.add(K.sparks({ floor: bayR.b - 4 }));
    embers.emit(joint[0], joint[1], 60, { speed: 4 * u, dir: -Math.PI / 2, spread: Math.PI * 1.5, gravity: 0.18 * u, decay: 0.007 });

    // 15. Blackout: the bay goes dark and the robot with it; embers keep falling from the joint.
    s.dark = true;
    const room = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    bay.insertBefore(room, s.own && s.own.parentNode === bay ? s.own : robot);
    const dark = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: '#01050b', opacity: 0 }, room);
    anims.push(dark.animate([{ opacity: 0 }, { opacity: 0.9 }], { duration: 160, delay: 120, fill: 'forwards' }));
    // the power line has done its job: the pylons and the wire go dark and sink back with the lights
    for (const g of [s.pylons, s.wire]) if (g) anims.push(g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, delay: 200, easing: 'ease-in', fill: 'forwards' }));
    if (s.pylons) anims.push(s.pylons.animate([{ transform: 'translateY(0px)' }, { transform: `translateY(${60 * u}px)` }], { duration: 1100, delay: 200, easing: 'ease-in', fill: 'forwards' }));
    robot.getAnimations().forEach(a => a.cancel());
    anims.push(robot.animate([{ filter: 'brightness(1.8)' }, { filter: 'brightness(.18) saturate(.6)' }], { duration: 420, delay: 80, easing: 'ease-out', fill: 'forwards' }));
    let emberOn = true;
    fx.add({ draw() { if (!emberOn) return false; if (Math.random() < 0.25) embers.emit(joint[0] + R(-6, 6) * u, joint[1], 1, { speed: 1.2 * u, dir: Math.PI / 2, spread: 1.2, gravity: 0.08 * u, decay: 0.008 }); return true; } });

    // 17. The future, outlined: live current runs out of the joint along the outline of the whole finished robot,
    //     every part still to come included, nearest first; then it hums with current crawling along it.
    const parts = robotPaths(robot);
    const local = m0 ? [(bbox.x + bbox.width / 2), (bbox.y + bbox.height / 2)] : [0, 0];
    const far = Math.max(1, ...parts.map(p => Math.hypot(p.cx - local[0], p.cy - local[1])));
    const tO = fx.now() + LA.outline;
    parts.forEach(p => { p.at = tO + Math.hypot(p.cx - local[0], p.cy - local[1]) / far * LA.spread + R(0, 140); p.run = R(0, 1); });
    let outlineAlpha = 1;
    fx.add({ draw(g, t, dt) {
      if (outlineAlpha <= 0) return false;
      const m = robotMatrix(fx, robot);
      if (!m) return true;
      const dpr = g.getTransform ? g.getTransform().a : 1, sc = Math.max(0.2, Math.hypot(m.a, m.b));
      g.save(); g.setTransform(dpr * m.a, dpr * m.b, dpr * m.c, dpr * m.d, dpr * m.e, dpr * m.f);
      g.globalCompositeOperation = 'lighter'; g.lineJoin = g.lineCap = 'round';
      const hum = 0.75 + Math.random() * 0.25;
      for (const p of parts) {
        if (t < p.at) continue;
        const f = clamp((t - p.at) / 420);
        for (const q of p.paths) {
          g.setLineDash([q.L * f, q.L + 1]);
          g.strokeStyle = `rgba(79,195,255,${0.45 * outlineAlpha * hum})`; g.lineWidth = 4.5 / sc * 1.4; g.stroke(q.p2d);
          g.strokeStyle = `rgba(240,250,255,${0.95 * outlineAlpha * hum})`; g.lineWidth = 1.3 / sc * 1.4; g.stroke(q.p2d);
        }
        // a bead of current crawling along the part's first outline once it is lit
        if (f >= 1) {
          p.run = (p.run + dt / 1400) % 1;
          const pts = p.paths[0].pts, i = p.run * (pts.length - 1), a = pts[Math.floor(i)], b = pts[Math.min(pts.length - 1, Math.floor(i) + 1)], k = i % 1;
          g.setLineDash([]);
          g.fillStyle = `rgba(255,255,255,${outlineAlpha})`;
          g.beginPath(); g.arc(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, 2.2 / sc * 1.4, 0, tau); g.fill();
        }
      }
      g.restore();
      return true;
    } });

    // ...then a spark writes the team's emblem large across the bay, over the robot, while the outline dims to let it read.
    await fx.wait(LA.emblem);
    const front = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, bay);
    const fade = (to, ms) => { const a0 = outlineAlpha, t0 = fx.now(); fx.add({ draw(g, t) { const k = clamp((t - t0) / ms); outlineAlpha = a0 + (to - a0) * k; return k < 1; } }); };
    fade(0.35, 500);
    const sE = vb.height * 0.62 / 136, cx = vb.x + vb.width / 2, cy = vb.y + vb.height * 0.44;
    s.emblem = svgEl('g', { transform: `translate(${(cx - 123 * sE).toFixed(1)} ${(cy - 108 * sE).toFixed(1)}) scale(${sE.toFixed(3)})`, fill: 'none', 'stroke-linejoin': 'round' }, front);
    const eGlow = svgEl('path', { d: EMBLEM, stroke: BLUE, 'stroke-width': 7, opacity: 0.5, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, s.emblem);
    eGlow.style.filter = 'blur(3px)';
    const eCore = svgEl('path', { d: EMBLEM, stroke: '#e8f7ff', 'stroke-width': 2, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, s.emblem);
    const eFill = svgEl('path', { d: EMBLEM, fill: '#ffcb57', stroke: 'none', opacity: 0 }, s.emblem);
    s.emblem.insertBefore(eFill, eGlow);
    for (const p of [eGlow, eCore]) anims.push(p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: LA.write, easing: 'linear', fill: 'forwards' }));
    anims.push(eFill.animate([{ opacity: 0 }, { opacity: 0.6 }], { duration: 600, delay: LA.write, fill: 'forwards' }));
    // the spark at the pen's tip (canvas), following the path through the emblem's own screen matrix
    const EL = eCore.getTotalLength ? eCore.getTotalLength() : 0, tW = fx.now();
    if (EL) fx.add({ draw(g, t) {
      const p = (t - tW) / LA.write;
      if (p >= 1) return false;
      const m = robotMatrix(fx, eCore);
      if (!m) return false;
      const q = eCore.getPointAtLength(EL * p), [x, y] = apply(m, [q.x, q.y]);
      K.orb(g, x, y, 16 * u, 0.9);
      if (Math.random() < 0.6) s.sparks.emit(x, y, 2, { speed: 2.4 * u, gravity: 0.1 * u, decay: 0.03 });
      return true;
    } });
    await fx.wait(LA.dark - LA.emblem);
    emberOn = false;

    // 16. Reboot: current runs out of the joint along the bay floor to both walls and up them, and the lights stutter back.
    const fy = bayR.b - (bayR.b - bayR.t) * 0.05;
    const reboot = K.flow([[[joint[0], fy], [bayR.l + 4, fy], [bayR.l + 4, bayR.t + 4]], [[joint[0], fy], [bayR.r - 4, fy], [bayR.r - 4, bayR.t + 4]]],
      { density: 3, speed: 0.5 * u, colours: ['207,238,255', '255,240,190'] });
    fx.add(reboot);
    await fx.wait(LA.reboot * 0.6);
    // the emblem sinks into the robot as its own lights come back, and the outline comes back up with them
    anims.push(s.emblem.animate([{ opacity: 1 }, { opacity: 0 }], { duration: LA.reboot, easing: 'ease-in', fill: 'forwards' }));
    fade(1, LA.reboot * 0.6);
    const step = 'steps(1, end)';
    anims.push(dark.animate([{ opacity: 0.9, easing: step }, { opacity: 0.5, offset: 0.2, easing: step }, { opacity: 0.8, offset: 0.32, easing: step }, { opacity: 0.25, offset: 0.55, easing: step }, { opacity: 0.45, offset: 0.65, easing: step }, { opacity: 0, easing: step }],
      { duration: LA.reboot, fill: 'forwards' }));
    anims.push(robot.animate([{ filter: 'brightness(.18) saturate(.6)', easing: step }, { filter: 'brightness(.7)', offset: 0.2, easing: step }, { filter: 'brightness(.3)', offset: 0.32, easing: step }, { filter: 'brightness(1)', offset: 0.55, easing: step }, { filter: 'brightness(.7)', offset: 0.65, easing: step }, { filter: 'brightness(1)' }],
      { duration: LA.reboot, fill: 'forwards' }));
    await fx.wait(LA.reboot);
    reboot.alpha = 0;
    s.dark = false;

    // 18. The storm clears: the outline and the emblem fade, the clouds part, the rain stops, the hangar comes back.
    const tF = fx.now(), aF = outlineAlpha;
    fx.add({ draw(g, t) { outlineAlpha = Math.max(0, aF * (1 - (t - tF) / LA.clear)); return outlineAlpha > 0; } });
    anims.push(room.animate([{ opacity: 1 }, { opacity: 0 }], { duration: LA.clear, fill: 'forwards' }));
    await clearStorm(s);
    await Promise.allSettled(anims.map(a => a.finished));
    room.remove();
    front.remove();
    robot.getAnimations().forEach(a => a.cancel());
    robot.style.filter = s.robotFilter || '';
  }

  // flight.duration is the ride along the line; the trail, the strikes and the drive-in bolt are timed from it
  themes.denziman = { afterFlood: click, flight: { cue, route, duration: FL.ride, wake: false, easing: 'cubic-bezier(.35,0,.65,1)', trail, land } };
  themes.denziman.experiment = 'denziman-v2';
})(typeof window !== 'undefined' ? window : globalThis);
