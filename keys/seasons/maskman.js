// Maskman (1987), rebuilt from scratch (Axel, 2026-12-12: "we can go full overhaul here", then 14 of 16 picks).
// A martial-arts team who draw on their inner aura. Click: the page goes ink black, paper screens slide shut and a
// floor of boards comes up, the aura paints misty mountains across the screens, the five members take their stances
// round the key, five masks drift in and settle on their faces, a waterfall of light pours onto the key, the aura
// bursts out, parts the falls and fills the screen with flame, and a silent shout shakes the page. Flight: through the
// ink mountains, leaping between stances on wide spinning kick arcs, as a five-colour comet. Landing: an aura eruption
// from the hands, the bay becomes a dojo with screens and hanging scrolls, the masks hang in a ring on the wall, five
// giant aura figures run a form behind the robot and its hands finish it with the fist and palm salute.
// Registers its theme in SentaiKeyTurnKit.themes; keys/key-turn.js plays it (see docs/DESIGN.md, "Part install").
(function (root) {
  'use strict';
  const { themes, svgEl, randomId, qPt, mix, bayBox, pageLayer } = root.SentaiKeyTurnKit;

  const MM_TEAM = ['#e5383b', '#2b2b35', '#2f7fe0', '#f2c230', '#ff7ab8'];   // red, black, blue, yellow, pink
  const MM_EDGE = ['#ffb3a8', '#c4c4d4', '#b8d8ff', '#fff0b0', '#ffd0e6'];   // a light rim, so the black member shows on a dark page
  const MM_FLAME = ['#e5383b', '#4a4a5c', '#2f7fe0', '#f2c230', '#ff7ab8'];  // flame colours (the black member's a lighter charcoal)
  const MM_AURA = ['#ff6a5e', '#a8a8c8', '#5aa2ff', '#ffd75a', '#ff9ccc'];   // brighter aura, to glow on the ink (the black member's is silver)
  const MM_INK = '#0b0a12', MM_GOLD = '#ffd9a0', MM_LIGHT = '#fff4dc', MM_WOOD = '#5a4330', MM_PAPER = '#f3e4c4';
  const MM_C = [120, 112];                                                   // the lotus flame's centre on the key
  const MM_LOTUS = 'M120 64 Q142 108 120 156 Q98 108 120 64 Z M120 156 Q84 140 72 96 Q104 108 120 156 Z M120 156 Q156 140 168 96 Q136 108 120 156 Z';

  const px = v => (+v).toFixed(1);
  // turn and scale round the layer's own 0 0, so every transform carries its own translate
  const pin = node => { node.style.transformBox = 'view-box'; node.style.transformOrigin = '0px 0px'; return node; };
  const TR = (x, y, s = 1, r = 0, sy = s) => `translate(${px(x)}px, ${px(y)}px) rotate(${px(r)}deg) scale(${(+s).toFixed(3)}, ${(+sy).toFixed(3)})`;
  // a seeded random, so the mountains drawn again for the flight and the landing are the same mountains
  function mmRandom(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  // a tongue of flame pointing up, its base at 0 0
  const mmTongue = (w, h) => `M${px(-w)} 0 Q${px(-w * 1.1)} ${px(-h * 0.45)} ${px(-w * 0.35)} ${px(-h * 0.7)} Q0 ${px(-h * 1.05)} ${px(w * 0.35)} ${px(-h * 0.7)} Q${px(w * 1.1)} ${px(-h * 0.45)} ${px(w)} 0 Q0 ${px(h * 0.18)} ${px(-w)} 0 Z`;
  // A soft fill for mist, spray and glows: a radial fade to clear. It stands in for a blur filter, which phones have
  // to redraw on every frame and which made the whole page flicker (Axel, 2026-12-12).
  function mmGlow(defs, colour) {
    const id = randomId('mm-glow-'), g = svgEl('radialGradient', { id }, defs);
    [[0, 1], [0.45, 0.7], [0.75, 0.25], [1, 0]].forEach(([off, op]) => svgEl('stop', { offset: off, 'stop-color': colour, 'stop-opacity': op }, g));
    return `url(#${id})`;
  }
  function mmLayer(z) { const p = pageLayer(); if (p && z != null) p.style.zIndex = String(z); return p; }
  const mmView = () => [typeof innerWidth === 'number' ? innerWidth : 800, typeof innerHeight === 'number' ? innerHeight : 600];

  // The ink page: a layer at z-index 4, above the bench and the bay but under the flying part (its overlay is at 5),
  // so the part flies in front of the mountains. Everything on it sits in one group behind a clip path, an outline of
  // the window with holes cut (even-odd) where the key and the bay show through. (It was a mask three windows wide,
  // which a phone redraws whole on every frame: the page-wide flicker Axel saw.)
  function mmInkPage(page, vw, vh) {
    const defs = svgEl('defs', {}, page), id = randomId('mm-ink-'), m = 60;
    const outer = `M${-m} ${-m} H${px(vw + m)} V${px(vh + m)} H${-m} Z`, holes = [];
    const cut = svgEl('path', { d: outer, 'clip-rule': 'evenodd' }, svgEl('clipPath', { id, clipPathUnits: 'userSpaceOnUse' }, defs));
    const back = svgEl('g', { 'clip-path': `url(#${id})` }, page);
    const night = svgEl('rect', { x: -m, y: -m, width: px(vw + 2 * m), height: px(vh + 2 * m), fill: MM_INK, opacity: 0 }, back);
    return { page, defs, back, night, cut(d) { holes.push(d); cut.setAttribute('d', outer + ' ' + holes.join(' ')); } };
  }
  // a path with every x, y pair moved through f (absolute M, L, Q and C commands only)
  const mmMapPath = (d, f) => d.replace(/(-?\d*\.?\d+)[ ,]+(-?\d*\.?\d+)/g, (_, x, y) => f(+x, +y).map(px).join(' '));
  // a hole in the ink, there at once; with t, a veil of ink over it fades from t over ms, so it seems to open (on
  // veilPage when given, a layer of its own above a lifted bay)
  function mmHole(ink, r, keep, t, ms, veilPage) {
    ink.cut(`M${px(r.left)} ${px(r.top)} H${px(r.left + r.width)} V${px(r.top + r.height)} H${px(r.left)} Z`);
    if (t == null) return;
    const veil = svgEl('rect', { x: px(r.left), y: px(r.top), width: px(r.width), height: px(r.height), fill: MM_INK, opacity: 0.94 }, veilPage || ink.page);
    keep(veil.animate([{ opacity: 0.94 }, { opacity: 0 }], { duration: ms, delay: t, fill: 'both' }));
  }
  // While the flight and the landing run, the bay is lifted above the ink page (z-index 5 against the page's 4; the
  // flying part's overlay is also at 5 and later in the page, so it still passes in front). Seen only through the
  // ink's hole, the robot blinked out on a phone whenever the ink was redrawn (Axel, 2026-12-12); the hole stays,
  // in case a page puts the bay where it can't be lifted. Put back when the landing ends, or after a minute.
  let mmLifted = null;
  function mmLift(bay) {
    if (!bay || !bay.style) return;
    if (!mmLifted || mmLifted.bay !== bay) {
      mmDrop();
      mmLifted = { bay, position: bay.style.position, zIndex: bay.style.zIndex };
      bay.style.position = 'relative'; bay.style.zIndex = '5';
    }
    clearTimeout(mmLifted.timer);
    mmLifted.timer = setTimeout(mmDrop, 60000);
  }
  function mmDrop() {
    const l = mmLifted;
    if (!l) return;
    mmLifted = null; clearTimeout(l.timer);
    l.bay.style.position = l.position; l.bay.style.zIndex = l.zIndex;
  }

  // Misty mountains, four ridges from far (high, pale) to near (low, dark), across the whole page: sharp peaks with
  // steep, hollow sides, as an ink painting draws them.
  function mmRidges(vw, vh, seed) {
    const rnd = mmRandom(seed);
    return [[0.46, 0.27, 0.25, 3], [0.58, 0.22, 0.5, 4], [0.7, 0.16, 0.75, 5], [0.83, 0.1, 1, 6]].map(([base, amp, tone, peaks], k) => {
      const pts = [], n = peaks * 2, step = vw * 1.1 / n;
      for (let i = 0; i <= n; i++) {
        const x = -vw * 0.05 + step * i + (i && i < n ? (rnd() - 0.5) * step * 0.7 : 0);
        const lift = i % 2 ? (0.55 + rnd() * 0.45) * (i === 1 + 2 * Math.floor(rnd() * peaks) ? 1.3 : 1) : rnd() * 0.18;
        pts.push([x, vh * (base - amp * lift)]);
      }
      let d = `M${px(pts[0][0])} ${px(pts[0][1])}`;
      for (let i = 1; i <= n; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], up = i % 2 === 1;
        // the side bows in, so it rises steeply into a sharp peak and spreads out at the foot
        const cx = up ? x0 + (x1 - x0) * 0.6 : x0 + (x1 - x0) * 0.4, cy = up ? y0 + (y1 - y0) * 0.42 : y1 + (y0 - y1) * 0.42;
        d += ` Q${px(cx)} ${px(cy)} ${px(x1)} ${px(y1)}`;
      }
      return { d, fill: `${d} L${px(vw * 1.05)} ${px(vh * 1.1)} L${px(-vw * 0.05)} ${px(vh * 1.1)} Z`, tone, k };
    });
  }
  // The aura paints them: a brush line along each ridge, then the wash under it fills in. t0 null draws them at once.
  function mmPaint(land, ridges, t0, gap, ms, keep) {
    ridges.forEach(r => {
      const at = t0 == null ? null : t0 + r.k * gap, near = r.tone;
      const wash = svgEl('path', { d: r.fill, fill: mix('#2e2a46', '#110e19', near), opacity: at == null ? 0.93 : 0 }, land);
      [[MM_GOLD, 2 + near * 6, 0.1 + near * 0.12], [mix(MM_GOLD, MM_LIGHT, near), 1 + near * 1.8, 0.45 + near * 0.45]].forEach(([stroke, w, op]) => {
        const line = svgEl('path', { d: r.d, fill: 'none', stroke, 'stroke-width': px(w), 'stroke-linecap': 'round', opacity: px(op), pathLength: 1,
          'stroke-dasharray': '1 1', 'stroke-dashoffset': at == null ? 0 : 1 }, land);
        if (at != null) keep(line.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: ms, delay: at, easing: 'cubic-bezier(.4,.1,.3,1)', fill: 'forwards' }));
      });
      if (at != null) keep(wash.animate([{ opacity: 0 }, { opacity: 0.93 }], { duration: 800, delay: at + ms * 0.4, easing: 'ease-out', fill: 'forwards' }));
    });
  }
  // Mist: soft bands between the ridges, drifting slowly (the drift is not waited on).
  function mmMist(land, vw, vh, soft, t0, keep) {
    [[0.4, 0.5], [0.52, 0.45], [0.65, 0.4], [0.78, 0.35]].forEach(([y, op], i) => {
      const band = pin(svgEl('ellipse', { cx: 0, cy: 0, rx: px(vw * 0.58), ry: px(vh * 0.075), fill: soft, opacity: t0 == null ? op : 0 }, land));
      const x0 = vw * (0.15 + 0.25 * i), drift = vw * 0.12 * (i % 2 ? -1 : 1);
      band.animate([{ transform: TR(x0, vh * y) }, { transform: TR(x0 + drift, vh * y) }], { duration: 26000, easing: 'linear', fill: 'forwards' });
      if (t0 != null) keep(band.animate([{ opacity: 0 }, { opacity: op }], { duration: 1400, delay: t0 + i * 220, easing: 'ease-out', fill: 'forwards' }));
    });
  }

  // A member in a fighting stance, about 100 tall with the feet at 0 0: legs wide, body, head, and two arms that turn
  // at the shoulder and the elbow. Angles are from straight down; the screen-left arm turns out with positive angles.
  function mmFigure(parent, i) {
    const colour = MM_AURA[i], rim = MM_EDGE[i];
    const g = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, parent);
    const lines = (target, d, w) => {
      svgEl('path', { d, stroke: colour, 'stroke-width': w + 11, opacity: 0.16 }, target);    // the aura round the figure
      svgEl('path', { d, stroke: rim, 'stroke-width': w + 3.5, opacity: 0.55 }, target);
      svgEl('path', { d, stroke: colour, 'stroke-width': w }, target);
    };
    lines(g, 'M-4 -47 L-17 -27 L-25 0 M4 -47 L17 -27 L25 0', 7);
    lines(g, 'M0 -48 L0 -76 M-8 -75 L8 -75', 9);
    svgEl('circle', { cx: 0, cy: -87, r: 14, fill: colour, opacity: 0.16 }, g);
    svgEl('circle', { cx: 0, cy: -87, r: 8.5, fill: colour, stroke: rim, 'stroke-width': 2 }, g);
    const arms = [-1, 1].map(side => {
      const sx = side * 7;
      const up = svgEl('g', {}, g);
      up.style.transformBox = 'view-box'; up.style.transformOrigin = `${sx}px -74px`;
      lines(up, `M${sx} -74 L${sx} -59`, 6);
      const fore = svgEl('g', {}, up);
      fore.style.transformBox = 'view-box'; fore.style.transformOrigin = `${sx}px -59px`;
      lines(fore, `M${sx} -59 L${sx} -45`, 5.5);
      svgEl('circle', { cx: sx, cy: -44, r: 4.2, fill: colour, stroke: rim, 'stroke-width': 1.6 }, fore);
      return { up, fore };
    });
    return { g, arms };
  }
  // Poses, [upper arm, forearm] from straight down, screen-left arm then screen-right arm.
  const MM_POSES = {
    rest: [[12, 8], [-12, -8]],
    guard: [[50, 165], [20, 150]],          // the left fist up in front, the right at the chest
    punchL: [[88, 92], [20, 150]],          // the left arm strikes straight out
    punchR: [[-20, -150], [-88, -92]],      // the right arm strikes straight out
    block: [[125, 205], [-125, -205]],      // both forearms up over the head
    salute: [[20, -120], [-20, 120]],       // the fists meet in front of the chest
  };
  function mmSetPose(fig, name) {
    MM_POSES[name].forEach(([u, f], i) => { fig.arms[i].up.style.transform = `rotate(${u}deg)`; fig.arms[i].fore.style.transform = `rotate(${f - u}deg)`; });
  }
  // a run of poses: steps [[ms, pose], ...] from 0, starting after delay
  function mmKata(fig, steps, delay, keep) {
    const total = steps[steps.length - 1][0] || 1;
    [0, 1].forEach(i => {
      const frames = fore => steps.map(([ms, p]) => ({ transform: `rotate(${fore ? MM_POSES[p][i][1] - MM_POSES[p][i][0] : MM_POSES[p][i][0]}deg)`, offset: ms / total, easing: 'cubic-bezier(.3,0,.2,1)' }));
      keep(fig.arms[i].up.animate(frames(false), { duration: total, delay, fill: 'both' }));
      keep(fig.arms[i].fore.animate(frames(true), { duration: total, delay, fill: 'both' }));
    });
  }
  // A member's mask, about 22 wide and 31 tall round 0 0: helmet, crest and visor; the eyes light separately.
  const MM_MASK = 'M-11 -4 Q-11 -15 0 -16 Q11 -15 11 -4 L10 7 Q6 14 0 15 Q-6 14 -10 7 Z';
  const MM_EYES = 'M-8.5 -2 L-1.5 0.5 L-2.5 4 L-8.5 1.5 Z M8.5 -2 L1.5 0.5 L2.5 4 L8.5 1.5 Z';
  function mmMask(parent, i) {
    const g = svgEl('g', {}, parent);
    svgEl('path', { d: MM_MASK, fill: 'none', stroke: MM_AURA[i], 'stroke-width': 7, 'stroke-linejoin': 'round', opacity: 0.35 }, g);   // its aura
    svgEl('path', { d: MM_MASK, fill: MM_TEAM[i], stroke: MM_EDGE[i], 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, g);
    svgEl('path', { d: 'M0 -16 L0 -7 M-7 9 Q0 12 7 9', fill: 'none', stroke: MM_EDGE[i], 'stroke-width': 1.3, opacity: 0.8 }, g);
    svgEl('path', { d: MM_EYES, fill: '#15121c' }, g);
    const eyes = svgEl('path', { d: MM_EYES, fill: '#fffbe6', opacity: 0 }, g);
    return { g, eyes };
  }
  // Flames along every edge of the page, pointing in and flickering from t0 to t1.
  function mmEdgeFlames(parent, vw, vh, t0, t1, keep) {
    const g = svgEl('g', { opacity: 0 }, parent), rnd = mmRandom(669), step = 36, life = t1 - t0;
    const spots = [];
    for (let x = step / 2; x < vw; x += step) spots.push([x, 0, 180], [x, vh, 0]);
    for (let y = step / 2; y < vh; y += step) spots.push([0, y, 90], [vw, y, -90]);
    spots.forEach(([x, y, a], j) => {
      const c = MM_AURA[j % 5], tongue = pin(svgEl('path', { d: mmTongue(13 + rnd() * 7, 60 + rnd() * 70), fill: c, 'fill-opacity': 0.75, stroke: mix(c, '#ffffff', 0.5), 'stroke-width': 1 }, g));
      const frames = [];
      for (let n = 0; n <= 10; n++) frames.push({ transform: TR(x, y, 1, a, n === 0 || n === 10 ? 0.1 : 0.6 + rnd() * 0.7), offset: n / 10 });
      keep(tongue.animate(frames, { duration: life, delay: t0, easing: 'ease-in-out', fill: 'both' }));
    });
    keep(g.animate([{ opacity: 0 }, { opacity: 0.9, offset: Math.min(0.3, 400 / life) }, { opacity: 0.9, offset: 0.85 }, { opacity: 0 }], { duration: life, delay: t0, fill: 'both' }));
    return g;
  }
  // Shake: the given groups (and the page's main column) jolt and settle.
  function mmShake(nodes, t, ms, amp, keep) {
    const rnd = mmRandom(87), frames = [];
    for (let n = 0; n <= 14; n++) {
      const a = amp * (1 - n / 14);
      frames.push({ transform: n === 14 ? 'translate(0px, 0px)' : `translate(${px((rnd() * 2 - 1) * a)}px, ${px((rnd() * 2 - 1) * a)}px)` });
    }
    nodes.filter(Boolean).forEach(node => keep(node.animate(frames, { duration: ms, delay: t, easing: 'linear' })));
  }
  // A waterfall of light: streaks flowing down from y0 to y1 across x0 to x0 + w, split into a left and a right half
  // that part when the aura bursts out.
  function mmFalls(parent, x0, w, y0, y1, t0, burst, keep, seed) {
    const rnd = mmRandom(seed), life = burst + 900 - t0;
    return [0, 1].map(side => {
      const h = pin(svgEl('g', {}, parent));
      svgEl('rect', { x: px(x0 + side * w / 2), y: px(y0), width: px(w / 2), height: px(Math.max(1, y1 - y0)), fill: '#cfe6ff', opacity: 0.13 }, h);
      for (let j = 0; j < 14; j++) {
        const x = x0 + side * w / 2 + rnd() * w / 2, dash = 40 + rnd() * 90, gap = 20 + rnd() * 60, speed = 0.9 + rnd() * 0.6;
        const streak = svgEl('path', { d: `M${px(x)} ${px(y0)} L${px(x)} ${px(y1)}`, stroke: ['#e8f4ff', '#bfe0ff', MM_LIGHT][j % 3], 'stroke-width': px(1 + rnd() * 2.6),
          'stroke-linecap': 'round', 'stroke-dasharray': `${px(dash)} ${px(gap)}`, opacity: px(0.5 + rnd() * 0.45) }, h);
        keep(streak.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: px(-life * speed) }], { duration: life, delay: t0, easing: 'linear', fill: 'both' }));
      }
      const out = (side ? 1 : -1) * w * 1.2, k = (burst - t0) / life;
      keep(h.animate([{ transform: TR(0, 0), opacity: 0 }, { transform: TR(0, 0), opacity: 1, offset: 400 / life }, { transform: TR(0, 0), opacity: 1, offset: k },
        { transform: TR(out, 0), opacity: 0 }], { duration: life, delay: t0, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'both' }));
      return h;
    });
  }

  // Click timetable (ms): ink, screens and floor, the painting, the mist, the members, the masks and their eyes, the
  // falls, the burst, the shout, then everything but the ink and the mountains clears for the flight.
  const MMC = { inkMs: 900, screens: 300, screensMs: 1500, floor: 600, paint: 1700, ridgeGap: 320, ridgeMs: 1000, mist: 2800,
    figures: 3700, figGap: 240, masks: 5200, maskFly: 1400, maskGap: 220, eyes: 6800, eyeGap: 260, falls: 8200,
    burst: 11000, kiMs: 1900, edges: 11400, shout: 13300, shoutMs: 800, clear: 14300, clearMs: 1100 };
  // the ink landscape the click leaves up for the flight
  let mmInk = null;
  function mmDropInk() { if (!mmInk) return; clearTimeout(mmInk.timer); mmInk.page.remove(); mmInk = null; }

  async function dojoClick({ rotor, face, layer }) {
    mmDropInk();
    const emblem = layer(face, 'emblem');
    if (!emblem) return;
    const C = MMC, E = C.clear + C.clearMs, anims = [];
    const keep = a => { anims.push(a); return a; };
    const at = (node, x, y) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = `${x}px ${y}px`; return node; };
    at(emblem, ...MM_C);
    const overlay = svgEl('svg', { viewBox: '0 0 240 545', 'aria-hidden': 'true' }, rotor);
    overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    const lotusPath = (emblem.children[0] && emblem.children[0].getAttribute('d')) || MM_LOTUS;
    const glow = at(svgEl('path', { d: lotusPath, fill: '#fff2cc', opacity: 0 }, overlay), ...MM_C);
    const marks = Array.from((layer(face, 'marks') || { children: [] }).children);
    const box = rotor.getBoundingClientRect();
    const kx = box.left + box.width * MM_C[0] / 240, ky = box.top + box.height * MM_C[1] / 545;
    const [vw, vh] = mmView();
    const reach = Math.hypot(Math.max(kx, vw - kx), Math.max(ky, vh - ky)) + 24;
    const inkPage = mmLayer(4), front = mmLayer(null);
    let held = null;
    try {
      // the lotus on the key glows through the whole click: faint while the dojo forms, full under the falls, a flare
      // at the burst and at the shout
      const o = ms => Math.min(1, ms / E);
      keep(glow.animate([{ opacity: 0 }, { opacity: 0.3, offset: o(C.paint) }, { opacity: 0.3, offset: o(C.falls) }, { opacity: 0.95, offset: o(C.falls + 700) },
        { opacity: 0.95, offset: o(C.burst - 100) }, { opacity: 1, offset: o(C.burst + 150) }, { opacity: 0.6, offset: o(C.shout - 150) }, { opacity: 1, offset: o(C.shout + 100) },
        { opacity: 0.4, offset: o(C.clear) }, { opacity: 0 }], { duration: E, easing: 'ease-in-out', fill: 'forwards' }));
      keep(emblem.animate([{ transform: 'scale(1)' }, { transform: 'scale(1)', offset: o(C.burst - 80) }, { transform: 'scale(1.25)', offset: o(C.burst + 160) },
        { transform: 'scale(1.05)', offset: o(C.burst + 700) }, { transform: 'scale(1.05)', offset: o(C.shout - 60) }, { transform: 'scale(1.3)', offset: o(C.shout + 120) },
        { transform: 'scale(1)', offset: o(C.shout + 800) }, { transform: 'scale(1)' }], { duration: E, easing: 'ease-out' }));
      if (inkPage && front) {
        const ink = mmInkPage(inkPage, vw, vh);
        // the key shows through the ink
        const frame = layer(face, 'frame'), frameD = frame && frame.getAttribute && frame.getAttribute('d');
        if (frameD) ink.cut(mmMapPath(frameD, (x, y) => [box.left + x * box.width / 240, box.top + y * box.height / 545]));
        const fdefs = svgEl('defs', {}, front);
        const fg = svgEl('g', {}, front);
        // 1. the page goes ink black
        keep(ink.night.animate([{ opacity: 0 }, { opacity: 0.94 }], { duration: C.inkMs, easing: 'ease-in', fill: 'forwards' }));
        // 2. paper screens slide shut from both sides, lit faintly from behind
        const screens = svgEl('g', {}, ink.back);
        const floorY = vh * 0.86, half = vw / 2;
        [0, 1].forEach(side => {
          const panel = pin(svgEl('g', {}, screens)), x0 = side * half;
          svgEl('rect', { x: px(x0), y: 0, width: px(half), height: px(floorY), fill: MM_PAPER, opacity: 0.09 }, panel);
          const cols = 3, rows = 7, lattice = svgEl('g', { stroke: MM_WOOD, fill: 'none', opacity: 0.9 }, panel);
          for (let c = 1; c < cols; c++) svgEl('path', { d: `M${px(x0 + half * c / cols)} 0 V${px(floorY)}`, 'stroke-width': 3 }, lattice);
          for (let r = 1; r < rows; r++) svgEl('path', { d: `M${px(x0)} ${px(floorY * r / rows)} H${px(x0 + half)}`, 'stroke-width': 2.4 }, lattice);
          svgEl('rect', { x: px(x0 + 3), y: 3, width: px(half - 6), height: px(floorY - 6), 'stroke-width': 6 }, lattice);
          const from = side ? half + 20 : -half - 20;
          keep(panel.animate([{ transform: TR(from, 0) }, { transform: TR(0, 0) }], { duration: C.screensMs, delay: C.screens + side * 120, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' }));
        });
        // 3. the aura paints the mountains across the screens, and the mist rolls in (both stay for the flight)
        const land = svgEl('g', {}, ink.back);
        const ridges = mmRidges(vw, vh, 1987);
        mmPaint(land, ridges, C.paint, C.ridgeGap, C.ridgeMs, keep);
        mmMist(land, vw, vh, mmGlow(ink.defs, '#d6cff0'), C.mist, keep);
        // and the floor of boards comes up in front of them
        const floor = pin(svgEl('g', {}, ink.back));
        svgEl('rect', { x: -10, y: px(floorY), width: px(vw + 20), height: px(vh - floorY + 10), fill: '#2a1d13', opacity: 0.96 }, floor);
        svgEl('path', { d: `M-10 ${px(floorY)} H${px(vw + 10)}`, stroke: MM_GOLD, 'stroke-width': 1.4, opacity: 0.5 }, floor);
        for (let b = -6; b <= 6; b++) {
          const xb = kx + b * vw / 7, xt = kx + (xb - kx) * 0.55;
          svgEl('path', { d: `M${px(xt)} ${px(floorY)} L${px(xb)} ${px(vh + 10)}`, stroke: '#4a3424', 'stroke-width': 2 }, floor);
        }
        keep(floor.animate([{ transform: TR(0, vh - floorY), opacity: 0 }, { transform: TR(0, 0), opacity: 1 }], { duration: 900, delay: C.floor, easing: 'ease-out', fill: 'both' }));
        // the members and the lower falls stand in front of the mountains
        const actors = svgEl('g', {}, ink.back);
        // the falls go on down behind the key to the floor (the part over the key is on the front layer)
        const fallW = Math.max(60, box.width * 1.7), fallX = kx - fallW / 2;
        mmFalls(actors, fallX, fallW, ky, floorY, C.falls, C.burst, keep, 31);
        // 4. the members take their stances round the key: red behind it, the others either side
        const slots = [0.1, 0.3, 0.7, 0.9].map(f => {
          let x = vw * f;
          if (Math.abs(x - kx) < vw * 0.11) x = kx + Math.sign(x - kx || 1) * vw * 0.11;
          return Math.max(vw * 0.06, Math.min(vw * 0.94, x));
        });
        const hs = vh * 0.34 / 100, feet = vh * 0.95;
        const spots = [[kx, hs * 1.35], [slots[1], hs], [slots[2], hs], [slots[0], hs], [slots[3], hs]];   // red, black, blue, yellow, pink
        const faces = spots.map(([fx, s], i) => {
          const t = C.figures + i * C.figGap, holder = pin(svgEl('g', { opacity: 0 }, actors));
          const fig = mmFigure(holder, i);
          mmSetPose(fig, 'rest');
          keep(holder.animate([{ transform: TR(fx, feet + 18, s * 0.92), opacity: 0 }, { transform: TR(fx, feet, s), opacity: 1 }], { duration: 650, delay: t, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both' }));
          const strike = i % 2 ? 'punchR' : 'punchL';
          mmKata(fig, [[0, 'rest'], [600, 'guard'], [C.burst - t, 'guard'], [C.burst - t + 300, 'block'], [C.shout - t - 120, 'block'], [C.shout - t + 140, strike],
            [E - t, strike]], t, keep);
          return [fx, feet - 87 * s, s];
        });
        // 5. five masks drift in from the edges, gather round the key, and settle on the members' faces; then their
        //    eyes light one after another, and the matching mark on the key lights with them
        const starts = [[kx, -60], [-60, vh * 0.25], [vw + 60, vh * 0.25], [-60, vh * 0.7], [vw + 60, vh * 0.7]];
        const ringR = Math.min(vw, vh) * 0.16;
        faces.forEach(([fx, fy, s], i) => {
          const m = mmMask(fg, i), g = pin(m.g), t = C.masks + i * C.maskGap, spin = i % 2 ? -1 : 1;
          const a = (-90 + i * 72) * Math.PI / 180, rx = kx + Math.cos(a) * ringR, ry = ky + Math.sin(a) * ringR, ms = s * 0.78;
          keep(g.animate([{ transform: TR(starts[i][0], starts[i][1], 2.2, spin * 220), opacity: 0 }, { transform: TR(rx, ry, 1.6, spin * 30), opacity: 1, offset: 0.55 },
            { transform: TR(rx, ry, 1.6, 0), opacity: 1, offset: 0.68 }, { transform: TR(fx, fy, ms, 0), opacity: 1 }],
            { duration: C.maskFly, delay: t, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'both' }));
          const lit = C.eyes + i * C.eyeGap;
          keep(m.eyes.animate([{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0.85 }], { duration: 500, delay: lit, easing: 'ease-out', fill: 'forwards' }));
          // the colour is a dot laid over the key's own mark, which pops with it and fades as the click clears, so
          // the mark is never snapped back to ivory at the end (Axel saw the key's parts jump as it locked in)
          const mark = marks[i];
          if (mark) {
            const mx = +mark.getAttribute('cx') || 120, my = +mark.getAttribute('cy') || 186, mr = +mark.getAttribute('r') || 8;
            const dot = at(svgEl('circle', { cx: mx, cy: my, r: mr, fill: MM_TEAM[i], stroke: MM_EDGE[i], 'stroke-width': 1.6, opacity: 0 }, overlay), mx, my);
            keep(dot.animate([{ opacity: 0 }, { opacity: 0, offset: o(lit + 80) }, { opacity: 1, offset: o(lit + 160) }, { opacity: 1, offset: o(C.clear) }, { opacity: 0 }],
              { duration: E, easing: 'ease-in-out', fill: 'both' }));
            [mark, dot].forEach(n => { at(n, mx, my); keep(n.animate([{ transform: 'scale(1.6)' }, { transform: 'scale(1)' }], { duration: 500, delay: lit + 80, easing: 'ease-out' })); });
          }
        });
        // 6. a waterfall of light pours down onto the key, which holds still under it, with spray where it lands
        mmFalls(fg, fallX, fallW, -20, ky, C.falls, C.burst, keep, 13);
        const spray = pin(svgEl('ellipse', { cx: 0, cy: 0, rx: px(fallW * 0.8), ry: 28, fill: mmGlow(fdefs, '#e6f3ff'), opacity: 0 }, fg));
        keep(spray.animate([{ transform: TR(kx, ky), opacity: 0 }, { transform: TR(kx, ky, 1.1, 0, 1.3), opacity: 0.55, offset: 0.2 }, { transform: TR(kx, ky, 0.9), opacity: 0.4, offset: 0.6 },
          { transform: TR(kx, ky, 1.1, 0, 1.3), opacity: 0.55, offset: 0.9 }, { transform: TR(kx, ky, 1.6), opacity: 0 }], { duration: C.burst + 500 - C.falls, delay: C.falls, fill: 'both' }));
        const rnd = mmRandom(8);
        for (let d = 0; d < 18; d++) {
          const drop = pin(svgEl('circle', { r: px(1.2 + rnd() * 1.8), fill: '#eaf6ff', opacity: 0 }, fg));
          const dir = d % 2 ? 1 : -1, far = fallW * (0.4 + rnd() * 0.6), t = C.falls + 400 + rnd() * (C.burst - C.falls - 900);
          keep(drop.animate([{ transform: TR(kx + dir * fallW * 0.2, ky), opacity: 0.9 }, { transform: TR(kx + dir * far * 0.6, ky - 30 - rnd() * 30), opacity: 0.8, offset: 0.4 },
            { transform: TR(kx + dir * far, ky + 40), opacity: 0 }], { duration: 650, delay: t, easing: 'ease-out', fill: 'both' }));
        }
        // 7. the aura bursts out of the key: a ring, the falls part, and a flame of the five colours grows from the key
        //    until it fills the screen, flickering, with flames all round the edges of the page
        const ring = pin(svgEl('circle', { r: 100, fill: 'none', stroke: MM_LIGHT, 'stroke-width': 3, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, fg));
        keep(ring.animate([{ transform: TR(kx, ky, 0.05), opacity: 0.95 }, { transform: TR(kx, ky, reach / 100), opacity: 0 }], { duration: 900, delay: C.burst, easing: 'cubic-bezier(.15,.6,.3,1)', fill: 'both' }));
        const gradId = randomId('mm-ki-'), grad = svgEl('radialGradient', { id: gradId }, fdefs);
        [[0, MM_LIGHT, 0.55], [0.35, MM_GOLD, 0.3], [0.7, MM_AURA[0], 0.12], [1, MM_AURA[0], 0]].forEach(([off, c, op]) => svgEl('stop', { offset: off, 'stop-color': c, 'stop-opacity': op }, grad));
        const wash = pin(svgEl('circle', { r: 100, fill: `url(#${gradId})`, opacity: 0 }, fg));
        const kiLife = C.clear + C.clearMs - C.burst, ok = ms => Math.min(1, ms / kiLife);
        keep(wash.animate([{ transform: TR(kx, ky, 0.05), opacity: 0 }, { transform: TR(kx, ky, reach / 90), opacity: 1, offset: ok(C.kiMs) },
          { transform: TR(kx, ky, reach / 85), opacity: 0.85, offset: ok(C.shout - C.burst) }, { transform: TR(kx, ky, reach / 70), opacity: 1, offset: ok(C.shout - C.burst + 200) },
          { transform: TR(kx, ky, reach / 70), opacity: 0.8, offset: ok(C.clear - C.burst) }, { transform: TR(kx, ky, reach / 60), opacity: 0 }], { duration: kiLife, delay: C.burst, easing: 'ease-out', fill: 'both' }));
        const fire = pin(svgEl('g', { opacity: 0 }, fg)), base = Math.min(vh + 40, ky + reach * 0.35), big = reach / 110;
        [[0, 0, 1], [1, -26, 0.85], [2, 26, 0.85], [3, -50, 0.7], [4, 50, 0.7]].forEach(([i, ang, h]) => {
          const tongue = pin(svgEl('path', { d: mmTongue(30, 130 * h), fill: MM_AURA[i], 'fill-opacity': 0.42 }, fire)), frames = [];
          for (let n = 0; n <= 16; n++) frames.push({ transform: `rotate(${ang}deg) scale(${(1 + Math.sin(n * 1.7 + i) * 0.06).toFixed(3)}, ${(1 + Math.sin(n * 2.3 + i * 1.4) * 0.12).toFixed(3)})`, offset: n / 16 });
          keep(tongue.animate(frames, { duration: kiLife, delay: C.burst, easing: 'linear', fill: 'both' }));
        });
        keep(fire.animate([{ transform: TR(kx, base, big * 0.04), opacity: 0 }, { transform: TR(kx, base, big), opacity: 1, offset: ok(C.kiMs) },
          { transform: TR(kx, base, big * 1.04), opacity: 0.9, offset: ok(C.shout - C.burst) }, { transform: TR(kx, base, big * 1.15), opacity: 1, offset: ok(C.shout - C.burst + 200) },
          { transform: TR(kx, base, big * 1.1), opacity: 0.8, offset: ok(C.clear - C.burst) }, { transform: TR(kx, base, big * 1.2), opacity: 0 }], { duration: kiLife, delay: C.burst, easing: 'ease-out', fill: 'both' }));
        mmEdgeFlames(fg, vw, vh, C.edges, C.clear + C.clearMs, keep);
        // 8. the silent shout: a flash, rings in the five colours going out from the key, and the whole page shakes
        const flash = svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: '#fffaf0', opacity: 0 }, fg);
        keep(flash.animate([{ opacity: 0 }, { opacity: 0.6, offset: 0.12 }, { opacity: 0 }], { duration: 520, delay: C.shout, easing: 'ease-out', fill: 'both' }));
        MM_AURA.forEach((c, i) => {
          const wave = pin(svgEl('circle', { r: 100, fill: 'none', stroke: c, 'stroke-width': 5, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, fg));
          keep(wave.animate([{ transform: TR(kx, ky, 0.05), opacity: 1 }, { transform: TR(kx, ky, reach / 100 * (0.8 + i * 0.1)), opacity: 0 }],
            { duration: 1000, delay: C.shout + i * 70, easing: 'cubic-bezier(.15,.6,.3,1)', fill: 'both' }));
        });
        const column = rotor.closest ? rotor.closest('main') : null;
        mmShake([ink.back, fg, column], C.shout, C.shoutMs, 12, keep);
        // 9. everything but the ink and the mountains clears for the flight
        [screens, floor, actors, fg].forEach(node => keep(node.animate([{ opacity: 1 }, { opacity: 0 }], { duration: C.clearMs, delay: C.clear, easing: 'ease-in', fill: 'forwards' })));
        held = { ink, land, drop: [screens, floor, actors], vw, vh };
      }
      await Promise.all(anims.filter(a => a.playState !== 'idle').map(a => a.finished.catch(() => {})));
    } finally {
      [emblem, ...marks].forEach(n => n.getAnimations && n.getAnimations().forEach(a => a.cancel()));
      overlay.remove();
      if (front) front.remove();
      if (held && inkPage && inkPage.isConnected !== false) {
        held.drop.forEach(n => n.remove());
        mmInk = { page: inkPage, ink: held.ink, land: held.land, vw: held.vw, vh: held.vh, timer: setTimeout(mmDropInk, 15000) };
      } else if (inkPage) inkPage.remove();
    }
  }

  // Maskman flight: through the ink mountains (the click's, still up), leaping from stance to stance. Each leap is a
  // wide spinning arc like a round kick that leaves a trail in one member's colour; the part flies as a comet of aura
  // in the five colours; at each stance it stops with a burst of aura and a member's figure strikes the pose behind
  // it; and the mist in front of each stance parts as the part comes through.
  const MM_FLY = { duration: 9800, hold: 0.34 };
  const MM_STANCE = [[0.16, 0.3, 'punchL'], [0.6, 0.15, 'block'], [0.3, 0.62, 'punchR'], [0.84, 0.42, 'guard']];
  let mmPlan = null, mmFly = null;
  // The route in stage pixels, timed the way SentaiInstall times a route: each point costs its distance from the last
  // (plus a half) times its w, so a hold is the stance point again with a big w, and the kicks slow at either end.
  function mmKickPlan(stage, start, slot) {
    const r = stage.getBoundingClientRect(), w = r.width || 400, h = r.height || 400;
    const stances = MM_STANCE.map(([x, y, pose]) => ({ x: w * x, y: h * y, pose }));
    const ends = [start, ...stances, slot], kicks = [];
    let spin = 0;
    for (let k = 0; k < ends.length - 1; k++) {
      const a = ends[k], b = ends[k + 1], dx = b.x - a.x, dy = b.y - a.y, side = k % 2 ? 1 : -1;
      // the control point sits out to one side, alternating, so every leap is a wide arc
      const c = { x: (a.x + b.x) / 2 - dy * 0.6 * side, y: (a.y + b.y) / 2 + dx * 0.6 * side };
      const last = k === ends.length - 2, n = 14, pts = [];
      for (let j = 1; j <= (last ? n - 1 : n); j++) {
        const u = j / n, p = qPt(a, c, b, u);
        pts.push({ x: p.x, y: p.y, w: 0.6 + 1.6 * (1 - Math.sin(Math.PI * u)), r: spin + side * 360 * u });
      }
      spin += side * 360;
      kicks.push({ a, c, b, pts, last });
    }
    // the hold on each stance: a share of the whole flight, split evenly
    const cost = (p, q, wt) => (Math.hypot(q.x - p.x, q.y - p.y) + 0.5) * wt;
    let prev = start, kickCost = 0;
    kicks.forEach(kick => {
      kick.pts.forEach(p => { kickCost += cost(prev, p, p.w); prev = p; });
      if (kick.last) kickCost += cost(prev, slot, 1);
    });
    const H = MM_FLY.hold * kickCost / (stances.length * 0.5 * (1 - MM_FLY.hold));
    const route = [];
    kicks.forEach(kick => {
      route.push(...kick.pts);
      if (!kick.last) route.push({ x: kick.b.x, y: kick.b.y, w: H, r: kick.pts[kick.pts.length - 1].r });
    });
    // when each kick and each hold happen, as shares of the flight
    let run = 0;
    prev = start;
    const marks = route.map(p => { run += cost(prev, p, p.w); prev = p; return run; });
    run += cost(prev, slot, 1);
    let at = 0;
    kicks.forEach((kick, k) => {
      kick.t0 = at ? marks[at - 1] / run : 0;
      at += kick.pts.length;
      kick.t1 = kick.last ? 1 : marks[at - 1] / run;
      if (!kick.last) { stances[k].t0 = kick.t1; stances[k].t1 = marks[at] / run; at += 1; }
    });
    return { stage, route, kicks, stances, w, h };
  }
  function mmDropFly(fly) { if (!fly) return; clearTimeout(fly.timer); fly.page.remove(); fly.mistPage.remove(); }

  // Cue: the click's ink and mountains are still up (painted again if they have gone); the bay opens through the ink,
  // an ensō, the brush circle, is painted at each stance, and a bank of mist gathers in front of each one.
  async function inkCue({ robot, stage, start, slot }) {
    const held = mmInk;
    if (held) { clearTimeout(held.timer); mmInk = null; }
    mmDropFly(mmFly); mmFly = null;
    mmPlan = stage && start && slot ? mmKickPlan(stage, start, slot) : null;
    const [vw, vh] = held ? [held.vw, held.vh] : mmView();
    const page = held ? held.page : mmLayer(4), mistPage = mmLayer(null);
    if (!page || !mistPage || !mmPlan) { if (page) page.remove(); if (mistPage) mistPage.remove(); return; }
    const anims = [], keep = a => { anims.push(a); return a; };
    let ink = held ? held.ink : null, land = held ? held.land : null;
    if (!ink) {
      ink = mmInkPage(page, vw, vh);
      keep(ink.night.animate([{ opacity: 0 }, { opacity: 0.94 }], { duration: 500, fill: 'forwards' }));
      land = svgEl('g', {}, ink.back);
      mmPaint(land, mmRidges(vw, vh, 1987), 0, 120, 600, keep);
      mmMist(land, vw, vh, mmGlow(ink.defs, '#d6cff0'), 0, keep);
    }
    const bay = robot ? bayBox(robot).bay : null;
    if (bay && bay.getBoundingClientRect) {
      const veilPage = mmLayer(5);
      mmLift(bay);
      mmHole(ink, bay.getBoundingClientRect(), keep, 0, 600, veilPage);
      if (veilPage) anims[anims.length - 1].finished.then(() => veilPage.remove(), () => veilPage.remove());
    }
    const r = stage.getBoundingClientRect(), soft = mmGlow(svgEl('defs', {}, mistPage), '#e2dcf6');
    const banks = mmPlan.stances.map((s, i) => {
      const x = r.left + s.x, y = r.top + s.y;
      // the ensō: one brush circle, not quite closed, in the colour of the kick that lands there
      const enso = svgEl('path', { d: `M${px(x + 30)} ${px(y - 6)} A31 31 0 1 0 ${px(x + 24)} ${px(y + 20)}`, fill: 'none', stroke: MM_AURA[i], 'stroke-width': 4,
        'stroke-linecap': 'round', opacity: 0.85, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, ink.back);
      keep(enso.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 520, delay: 200 + i * 160, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }));
      return [-1, 1].map(side => {
        const puff = pin(svgEl('ellipse', { cx: 0, cy: 0, rx: 96, ry: 42, fill: soft, opacity: 0 }, mistPage));
        keep(puff.animate([{ transform: TR(x + side * 60, y), opacity: 0 }, { transform: TR(x + side * 34, y), opacity: 0.5 }], { duration: 700, delay: 300 + i * 160, easing: 'ease-out', fill: 'forwards' }));
        return { puff, x, y, side };
      });
    });
    const fly = { page, mistPage, land, banks };
    // if the flight never gets to its trail, the pages still go
    fly.timer = setTimeout(() => { if (mmFly === fly) mmFly = null; mmDropFly(fly); }, 30000);
    mmFly = fly;
    await Promise.all(anims.map(a => a.finished.catch(() => {})));
  }

  function mmKickRoute({ stage, start, slot }) {
    if (!mmPlan || mmPlan.stage !== stage) mmPlan = mmKickPlan(stage, start, slot);
    return mmPlan.route;
  }

  function mmKickTrail({ overlay, pieces, stage, duration }) {
    const plan = mmPlan, fly = mmFly;
    mmPlan = null; mmFly = null;
    if (fly) clearTimeout(fly.timer);
    const group = svgEl('g', { 'aria-hidden': 'true' });
    overlay.insertBefore(group, pieces[0] || null);
    if (plan) {
      // a trail along every kick arc in one member's colour, drawn as the part flies it, lingering a while
      plan.kicks.forEach((kick, k) => {
        const d = `M${px(kick.a.x)} ${px(kick.a.y)} Q${px(kick.c.x)} ${px(kick.c.y)} ${px(kick.b.x)} ${px(kick.b.y)}`, colour = MM_AURA[k % 5];
        const arc = svgEl('g', { fill: 'none', 'stroke-linecap': 'round' }, group);
        const t0 = kick.t0 * duration, len = Math.max(1, (kick.t1 - kick.t0) * duration);
        [[colour, 10, 0.3], [colour, 3.6, 0.95], [MM_LIGHT, 1.2, 0.8]].forEach(([stroke, w, op]) => {
          const p = svgEl('path', { d, stroke, 'stroke-width': w, opacity: op, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, arc);
          p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: len, delay: t0, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' });
        });
        arc.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, delay: t0 + len + 1500, easing: 'ease-in', fill: 'forwards' });
      });
      // the stances: a burst of aura, and a member strikes the pose behind the part
      const sc = plan.h * 0.0036;
      plan.stances.forEach((s, i) => {
        const t = s.t0 * duration, hold = Math.max(200, (s.t1 - s.t0) * duration), colour = MM_AURA[i];
        const ghost = pin(svgEl('g', { opacity: 0 }, group));
        const fig = mmFigure(ghost, i);
        mmSetPose(fig, s.pose);
        ghost.style.transform = TR(s.x, s.y + 62 * sc, sc);
        ghost.animate([{ opacity: 0 }, { opacity: 0.8, offset: 0.12 }, { opacity: 0.7, offset: 0.75 }, { opacity: 0 }], { duration: hold + 300, delay: Math.max(0, t - 60), easing: 'ease-out', fill: 'both' });
        const burst = pin(svgEl('g', {}, group));
        svgEl('circle', { r: 14, fill: 'none', stroke: colour, 'stroke-width': 3, 'vector-effect': 'non-scaling-stroke' }, burst);
        for (let j = 0; j < 9; j++) svgEl('path', { d: mmTongue(5, 26), transform: `rotate(${j * 40}) translate(0 -16)`, fill: colour, 'fill-opacity': 0.8 }, burst);
        burst.animate([{ transform: TR(s.x, s.y, 0.3), opacity: 1 }, { transform: TR(s.x, s.y, 1.6, 20), opacity: 0.9, offset: 0.4 }, { transform: TR(s.x, s.y, 2.6, 35), opacity: 0 }],
          { duration: 700, delay: t, easing: 'ease-out', fill: 'both' });
      });
    }
    // the mist parts in front of each stance as the part comes in, and the mountains drift as it crosses the page
    if (fly && plan) {
      fly.banks.forEach((pair, i) => pair.forEach(({ puff, x, y, side }) => {
        const t = Math.max(0, plan.stances[i].t0 * duration - 420);
        puff.animate([{ transform: TR(x + side * 34, y), opacity: 0.5 }, { transform: TR(x + side * 150, y - 10), opacity: 0 }], { duration: 800, delay: t, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' });
      }));
      if (fly.land) {
        const frames = [{ transform: 'translate(0px, 0px)', offset: 0 }];
        plan.stances.forEach(s => frames.push({ transform: `translate(${px(-(s.x - plan.w / 2) * 0.05)}px, ${px(-(s.y - plan.h / 2) * 0.03)}px)`, offset: s.t1 }));
        frames.push({ transform: 'translate(0px, 0px)', offset: 1 });
        fly.land.animate(frames, { duration, easing: 'ease-in-out', fill: 'forwards' });
      }
    }
    // the comet: five bands of colour and a white core behind every piece, with a glowing head
    const comet = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, group);
    const trails = pieces.map(piece => {
      const bands = [[MM_LIGHT, 36, 0.1], [MM_AURA[4], 24, 0.35], [MM_AURA[3], 18, 0.45], [MM_AURA[2], 13, 0.55], [MM_AURA[1], 9, 0.65], [MM_AURA[0], 5.5, 0.85], [MM_LIGHT, 2.2, 1]]
        .map(([stroke, w, op]) => svgEl('path', { stroke, 'stroke-width': w, opacity: op }, comet));
      svgEl('circle', { r: 24, fill: MM_LIGHT, opacity: 0.18 }, comet);
      const head = svgEl('circle', { r: 14, fill: MM_LIGHT, opacity: 0.55 }, comet);
      return { piece, bands, head, history: [] };
    });
    let raf = 0, alive = true;
    (function frame() {
      if (!alive) return;
      const origin = stage.getBoundingClientRect();
      for (const t of trails) {
        const b = t.piece.getBoundingClientRect(), p = { x: b.left - origin.left + b.width / 2, y: b.top - origin.top + b.height / 2 };
        t.history.push(p);
        if (t.history.length > 16) t.history.shift();
        t.head.setAttribute('cx', px(p.x)); t.head.setAttribute('cy', px(p.y));
        if (t.history.length < 2) continue;
        const n = t.history.length;
        // the outer bands are shorter, so the tail tapers to the white core
        t.bands.forEach((band, k) => {
          const from = Math.floor((n - 1) * (1 - (k + 1) / t.bands.length) * 0.6);
          band.setAttribute('d', t.history.slice(from).map((q, j) => (j ? ' L' : 'M') + px(q.x) + ' ' + px(q.y)).join(''));
        });
      }
      raf = requestAnimationFrame(frame);
    })();
    return () => {
      alive = false; cancelAnimationFrame(raf);
      // the flight overlay hides at contact, so the trails fade on a layer of their own
      const layer = svgEl('svg', { 'aria-hidden': 'true' });
      layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:6';
      stage.appendChild(layer); layer.appendChild(group);
      group.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, fill: 'forwards' }).finished.then(() => layer.remove(), () => layer.remove());
      if (fly) [fly.page, fly.mistPage].forEach(p => p.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: 'forwards' }).finished.then(() => p.remove(), () => p.remove()));
    };
  }

  // Maskman landing (robot units, the bay's 400 x 560 drawing, from contact): an aura eruption bursts from the hands
  // and fills the screen, then settles into the metal; the bay becomes a dojo, paper screens sliding in on both sides
  // and a scroll unrolling either side of the robot; the five masks hang in a ring on the wall and their eyes light;
  // five giant aura figures, masked, stand behind the robot and run a form, the robot's hands strike with them, and
  // they all finish with the fist and palm salute. Outside the hangar the page stays dark with the mountains.
  const MML = { erupt: 0, eruptMs: 1400, settle: 1500, settleMs: 1100, screens: 400, screensMs: 1300, scroll: 1500, scrollMs: 1300,
    masks: 2500, maskGap: 190, eyes: 3500, eyeGap: 200, figures: 3300, guard: 4300, punchL: 5200, punchR: 5900, block: 6700,
    raise: 7400, raiseMs: 1000, fold: 7900, meet: 8400, unfold: 10000, lower: 10200, lowerMs: 1000, end: 11800 };
  const MM_HAND = [[113, 318], [287, 318]];                 // centres of the two hands, screen-left then screen-right
  const MM_ELBOW = [[112, 230], [288, 230]];
  const MM_SALUTE = 112;                                     // degrees each forearm turns to bring the hands to the middle
  const MM_RING = [[107, 104], [293, 104], [350, 281], [200, 392], [50, 281]];   // the masks on the wall, round the robot and clear of it
  function mmPose(robot) {
    // copies of the arm frame and the hands, split at the elbow and down the middle, so the forearms can turn;
    // the real parts are hidden while the copies move and shown again at the end
    const arm = robot.querySelector('[data-part-number="7"]'), hand = robot.querySelector('[data-part-number="8"]');
    if (!arm || !hand || arm === hand) return null;
    const g = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, robot);
    const defs = svgEl('defs', {}, g), id = randomId('mm-pose-');
    const clip = (name, d) => { svgEl('path', { d }, svgEl('clipPath', { id: id + name, clipPathUnits: 'userSpaceOnUse' }, defs)); return `url(#${id + name})`; };
    const copy = (node, clipUrl, parent) => {
      const c = node.cloneNode(true);
      c.removeAttribute('id'); c.removeAttribute('data-part-number'); c.removeAttribute('data-part'); c.removeAttribute('style');
      svgEl('g', { 'clip-path': clipUrl }, parent).appendChild(c);
      return c;
    };
    const turn = (node, [x, y]) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = `${x}px ${y}px`; return node; };
    const sides = [0, 1].map(i => {
      const x0 = i ? 200 : -999, x1 = i ? 1399 : 200;
      copy(arm, clip('u' + i, `M${x0} -999 H${x1} V226 H${x0} Z`), g);
      const fore = turn(svgEl('g', {}, g), MM_ELBOW[i]);
      copy(arm, clip('f' + i, `M${x0} 226 H${x1} V1599 H${x0} Z`), fore);
      const handG = turn(svgEl('g', {}, fore), MM_HAND[i]);
      copy(hand, clip('p' + i, `M${x0} -999 H${x1} V314 H${x0} Z`), handG);
      const fingers = turn(svgEl('g', {}, handG), [MM_HAND[i][0], 314]);
      copy(hand, clip('k' + i, `M${x0} 314 H${x1} V1599 H${x0} Z`), fingers);
      return { fore, hand: handG, fingers };
    });
    // visibility, not opacity: the install job puts the part's opacity back when it ends, which in the app is at
    // contact, and the real hands showed over the moving copies
    arm.style.visibility = 'hidden'; hand.style.visibility = 'hidden';
    return { g, sides, done() { arm.style.visibility = ''; hand.style.visibility = ''; g.remove(); } };
  }
  function mmLanding({ robot }) {
    const L = MML, anims = [], keep = a => { anims.push(a); return a; };
    const o = ms => Math.max(0, Math.min(1, ms / L.end));
    const pose = mmPose(robot);
    const { vb } = bayBox(robot);
    mmLift(bayBox(robot).bay);
    const layer = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, robot);
    // drawn in the bay behind the robot (the robot's svg sits in the bay's own box, so the units match)
    const bay = robot.parentNode && robot.parentNode.namespaceURI === robot.namespaceURI ? robot.parentNode : null;
    const back = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    if (bay) bay.insertBefore(back, robot); else robot.insertBefore(back, robot.firstChild);
    const T = (x, y, s = 1, sy = s) => `translate(${px(x)}px, ${px(y)}px) scale(${(+s).toFixed(3)}, ${(+sy).toFixed(3)})`;
    const fade = (from, to) => [{ opacity: 0 }, { opacity: 0, offset: o(from) }, { opacity: 1, offset: o(from + 500) }, { opacity: 1, offset: o(to) }, { opacity: 0, offset: o(to + 600) }, { opacity: 0 }];

    // the dojo: paper screens slide in on both sides of the bay, lit from behind, and the floor turns to boards
    const left = vb.x, right = vb.x + vb.width;
    [[left, 138, -1], [262, right, 1]].forEach(([x0, x1, side]) => {
      const panel = pin(svgEl('g', {}, back)), wd = x1 - x0;
      svgEl('rect', { x: px(x0), y: 40, width: px(wd), height: 492, fill: MM_PAPER, opacity: 0.2 }, panel);
      const lattice = svgEl('g', { stroke: MM_WOOD, fill: 'none' }, panel);
      for (let c = 1; c < 3; c++) svgEl('path', { d: `M${px(x0 + wd * c / 3)} 40 V532`, 'stroke-width': 3 }, lattice);
      for (let rw = 1; rw < 8; rw++) svgEl('path', { d: `M${px(x0)} ${px(40 + rw * 61.5)} H${px(x1)}`, 'stroke-width': 2.4 }, lattice);
      svgEl('rect', { x: px(x0 + 2), y: 42, width: px(wd - 4), height: 488, 'stroke-width': 5 }, lattice);
      keep(panel.animate([{ transform: T(side * (wd + 20), 0) }, { transform: T(side * (wd + 20), 0), offset: o(L.screens) }, { transform: T(0, 0), offset: o(L.screens + L.screensMs) },
        { transform: T(0, 0), offset: o(L.end - 700) }, { transform: T(side * (wd + 20), 0) }], { duration: L.end, easing: 'cubic-bezier(.3,.6,.3,1)', fill: 'both' }));
    });
    const boards = svgEl('g', {}, back);
    svgEl('rect', { x: px(left), y: 532, width: px(vb.width), height: 30, fill: '#3a2818' }, boards);
    for (let b = 0; b <= 10; b++) svgEl('path', { d: `M${200 + (b - 5) * 34} 532 L${200 + (b - 5) * 58} 562`, stroke: '#5a3e28', 'stroke-width': 1.6 }, boards);
    keep(boards.animate(fade(L.screens + 300, L.end - 1000), { duration: L.end, easing: 'ease-in-out', fill: 'both' }));
    // five giant aura figures, masked, stand behind the robot and run a form; red in the middle, the tallest
    const crew = svgEl('g', {}, back);
    const steps = [[0, 'rest'], [L.guard, 'guard'], [L.punchL - 200, 'guard'], [L.punchL, 'punchL'], [L.punchR - 250, 'guard'], [L.punchR, 'punchR'],
      [L.block - 250, 'guard'], [L.block, 'block'], [L.raise, 'block'], [L.meet, 'salute'], [L.lower, 'salute'], [L.lower + L.lowerMs, 'rest']].map(([ms, p]) => [Math.max(0, ms - L.figures), p]);
    [[0.5, 0, 1.45], [0.3, 1, 1], [0.7, 2, 1], [0.1, 3, 1], [0.9, 4, 1]].forEach(([fx, i, big], n) => {
      const holder = pin(svgEl('g', { opacity: 0 }, crew)), sc = 2.9 * big, x = vb.x + vb.width * fx;
      const fig = mmFigure(holder, i);
      mmSetPose(fig, 'rest');
      const mask = mmMask(fig.g, i);
      mask.g.setAttribute('transform', 'translate(0 -87) scale(0.78)');
      mask.eyes.setAttribute('opacity', '0.9');
      const t = L.figures + n * 150;
      keep(holder.animate([{ transform: T(x, 560, sc * 0.95), opacity: 0 }, { transform: T(x, 560, sc * 0.95), opacity: 0, offset: o(t) },
        { transform: T(x, 532, sc), opacity: 0.55, offset: o(t + 800) }, { transform: T(x, 532, sc), opacity: 0.55, offset: o(L.end - 900) }, { transform: T(x, 532, sc), opacity: 0 }],
        { duration: L.end, easing: 'ease-out', fill: 'both' }));
      mmKata(fig, steps, L.figures, keep);
    });
    // a scroll unrolls on each side of the robot, with a brush lotus and a red seal on it
    [[24, 62], [338, 376]].forEach(([x0, x1], side) => {
      const wd = x1 - x0, top = 44, len = 190, cx = (x0 + x1) / 2;
      const roll = svgEl('g', {}, back);
      const paper = pin(svgEl('g', {}, roll));
      svgEl('rect', { x: x0, y: top, width: wd, height: len, fill: '#7a2e2a' }, paper);
      svgEl('rect', { x: x0 + 4, y: top + 14, width: wd - 8, height: len - 28, fill: '#efe3c6' }, paper);
      svgEl('path', { d: `M${cx} ${top + 40} Q${cx + 11} ${top + 70} ${cx} ${top + 96} Q${cx - 11} ${top + 70} ${cx} ${top + 40} Z M${cx} ${top + 96} Q${cx - 16} ${top + 88} ${cx - 18} ${top + 66} Q${cx - 6} ${top + 74} ${cx} ${top + 96} Z M${cx} ${top + 96} Q${cx + 16} ${top + 88} ${cx + 18} ${top + 66} Q${cx + 6} ${top + 74} ${cx} ${top + 96} Z`,
        fill: 'none', stroke: '#1a1622', 'stroke-width': 2.6, 'stroke-linejoin': 'round', transform: `translate(${cx} ${top + 66}) scale(0.72) translate(${-cx} ${-(top + 66)})` }, paper);
      svgEl('path', { d: `M${cx - 5} ${top + 108} Q${cx + 7} ${top + 124} ${cx - 2} ${top + 138} Q${cx - 8} ${top + 148} ${cx + 3} ${top + 156}`, fill: 'none', stroke: '#1a1622', 'stroke-width': 3.2, 'stroke-linecap': 'round' }, paper);
      svgEl('rect', { x: cx - 5, y: top + len - 28, width: 10, height: 10, fill: '#c22a2a' }, paper);
      svgEl('rect', { x: x0 - 4, y: top - 4, width: wd + 8, height: 7, rx: 3, fill: '#3a2414' }, roll);
      const rod = pin(svgEl('rect', { x: x0 - 5, y: -4, width: wd + 10, height: 8, rx: 4, fill: '#3a2414' }, roll));
      const t0 = L.scroll + side * 160, unroll = s => `translate(0px, ${top}px) scale(1, ${s}) translate(0px, ${-top}px)`;
      keep(paper.animate([{ transform: unroll(0.01) }, { transform: unroll(0.01), offset: o(t0) }, { transform: unroll(1), offset: o(t0 + L.scrollMs) }, { transform: unroll(1) }],
        { duration: L.end, easing: 'cubic-bezier(.4,.1,.3,1)', fill: 'both' }));
      keep(rod.animate([{ transform: T(0, top + 2) }, { transform: T(0, top + 2), offset: o(t0) }, { transform: T(0, top + len), offset: o(t0 + L.scrollMs) }, { transform: T(0, top + len) }],
        { duration: L.end, easing: 'cubic-bezier(.4,.1,.3,1)', fill: 'both' }));
      keep(roll.animate(fade(t0 - 200, L.end - 900), { duration: L.end, easing: 'ease-in-out', fill: 'both' }));
    });
    // the masks hang in a ring on the wall, each with a glow behind it, and their eyes light one after another
    MM_RING.forEach(([x, y], i) => {
      const hang = pin(svgEl('g', {}, back)), t = L.masks + i * L.maskGap;
      svgEl('circle', { r: 26, fill: MM_AURA[i], opacity: 0.25 }, hang);
      const m = mmMask(hang, i);
      m.g.setAttribute('transform', 'scale(1.5)');
      keep(hang.animate([{ transform: T(x, y - 40), opacity: 0 }, { transform: T(x, y - 40), opacity: 0, offset: o(t) }, { transform: T(x, y), opacity: 1, offset: o(t + 600) },
        { transform: T(x, y), opacity: 1, offset: o(L.end - 800) }, { transform: T(x, y), opacity: 0 }], { duration: L.end, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'both' }));
      const lit = L.eyes + i * L.eyeGap;
      keep(m.eyes.animate([{ opacity: 0 }, { opacity: 0, offset: o(lit) }, { opacity: 1, offset: o(lit + 200) }, { opacity: 0.85, offset: o(L.meet - 100) }, { opacity: 1, offset: o(L.meet + 200) },
        { opacity: 0.85, offset: o(L.end - 800) }, { opacity: 0 }], { duration: L.end, easing: 'ease-out', fill: 'both' }));
    });

    // the aura eruption: five big tongues burst up out of each hand, then sink back into it and tint the metal
    MM_HAND.forEach(([hx, hy], i) => {
      const home = pose ? pose.sides[i].hand : layer;
      MM_FLAME.forEach((colour, k) => {
        const holder = pin(svgEl('g', {}, home));
        svgEl('path', { d: mmTongue(30 - k * 2, 160 - k * 14), transform: `rotate(${(k % 2 ? -1 : 1) * Math.ceil(k / 2) * 14})`,
          fill: colour, 'fill-opacity': 0.7, stroke: mix(colour, '#ffffff', 0.5), 'stroke-width': 1.2 }, holder);
        const t1 = L.settle + k * 140;
        keep(holder.animate([{ transform: T(hx, hy + 8, 0.1, 0.05), opacity: 0 }, { transform: T(hx, hy + 8, 1.15, 1.2), opacity: 0.95, offset: o(L.erupt + 350 + k * 60) },
          { transform: T(hx, hy + 8, 1, 1), opacity: 0.85, offset: o(t1) }, { transform: T(hx, hy + 12, 0.6, 0.05), opacity: 0, offset: o(t1 + 600) }, { transform: T(hx, hy + 12, 0.6, 0.05), opacity: 0 }],
          { duration: L.end, easing: 'cubic-bezier(.4,0,.4,1)', fill: 'both' }));
        const tint = pin(svgEl('rect', { x: -15, y: -18, width: 30, height: 36, rx: 6, fill: colour }, home));
        keep(tint.animate([{ transform: T(hx, hy), opacity: 0 }, { transform: T(hx, hy), opacity: 0, offset: o(t1 + 350) }, { transform: T(hx, hy), opacity: 0.45, offset: o(t1 + 500) },
          { transform: T(hx, hy), opacity: 0, offset: o(t1 + 1000) }, { transform: T(hx, hy), opacity: 0 }], { duration: L.end, easing: 'ease-out', fill: 'both' }));
      });
    });
    // the strikes of the form: each hand thrusts out as the figures strike on its side
    if (pose) [L.punchL, L.punchR].forEach((t, i) => keep(pose.sides[i].hand.animate([{ transform: 'scale(1)' }, { transform: 'scale(.9)', offset: 0.25 }, { transform: 'scale(1.25)', offset: 0.45 },
      { transform: 'scale(1.25)', offset: 0.7 }, { transform: 'scale(1)' }], { duration: 700, delay: t - 150, easing: 'ease-in-out', fill: 'both' })));

    // the page: dark outside the hangar with the mountains faint, the eruption's wash and edge flames over everything
    const m = robot.getScreenCTM ? robot.getScreenCTM() : null;
    const [vw, vh] = mmView();
    const inkPage = m ? mmLayer(4) : null, front = m ? mmLayer(null) : null;
    if (inkPage && front) {
      const toScreen = ([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
      const ink = mmInkPage(inkPage, vw, vh), owner = bayBox(robot).bay;
      if (owner.getBoundingClientRect) mmHole(ink, owner.getBoundingClientRect(), keep);
      keep(ink.night.animate([{ opacity: 0 }, { opacity: 0.9, offset: o(700) }, { opacity: 0.9, offset: o(L.end - 900) }, { opacity: 0 }], { duration: L.end, easing: 'ease-in-out', fill: 'both' }));
      const land = svgEl('g', { opacity: 0 }, ink.back);
      mmPaint(land, mmRidges(vw, vh, 1987), null, 0, 0, keep);
      keep(land.animate([{ opacity: 0 }, { opacity: 0.6, offset: o(900) }, { opacity: 0.6, offset: o(L.end - 900) }, { opacity: 0 }], { duration: L.end, easing: 'ease-in-out', fill: 'both' }));
      // the eruption's wash: from between the hands out past the edges of the window, then back into the hands
      const [cx, cy] = toScreen([200, 318]), reach = Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy)) + 30;
      const fdefs = svgEl('defs', {}, front), gid = randomId('mm-erupt-'), grad = svgEl('radialGradient', { id: gid }, fdefs);
      [[0, MM_LIGHT, 0.6], [0.3, MM_GOLD, 0.35], [0.6, MM_AURA[2], 0.15], [0.85, MM_AURA[4], 0.08], [1, MM_AURA[4], 0]].forEach(([off, c, op]) => svgEl('stop', { offset: off, 'stop-color': c, 'stop-opacity': op }, grad));
      const wash = pin(svgEl('circle', { r: 100, fill: `url(#${gid})`, opacity: 0 }, front));
      keep(wash.animate([{ transform: TR(cx, cy, 0.05), opacity: 0 }, { transform: TR(cx, cy, reach / 85), opacity: 1, offset: o(L.eruptMs) }, { transform: TR(cx, cy, reach / 80), opacity: 0.9, offset: o(L.settle) },
        { transform: TR(cx, cy, 0.1), opacity: 0, offset: o(L.settle + L.settleMs) }, { transform: TR(cx, cy, 0.1), opacity: 0 }], { duration: L.end, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'both' }));
      mmEdgeFlames(front, vw, vh, 200, L.settle + 500, keep);
      // where the hands meet, rings go out over the page too
      const [mx, my] = toScreen([200, 197]);
      MM_AURA.forEach((c, i) => {
        const wave = pin(svgEl('circle', { r: 100, fill: 'none', stroke: c, 'stroke-width': 4, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, front));
        keep(wave.animate([{ transform: TR(mx, my, 0.05), opacity: 1 }, { transform: TR(mx, my, reach / 100 * (0.7 + i * 0.12)), opacity: 0 }],
          { duration: 1300, delay: L.meet + 60 + i * 90, easing: 'cubic-bezier(.15,.6,.3,1)', fill: 'both' }));
      });
    }

    if (pose) {
      MM_HAND.forEach(([hx, hy], i) => {
        // the flame comes back for the salute (kept from the first Maskman): five tongues fanned round each hand, lit
        // as the arms come up, flaring as the hands meet, gone as the arms go down. The holder turns against the
        // forearm, so the tongues keep pointing up while the arm swings; it sits behind the hand.
        const home = pose.sides[i].hand;
        const a = i ? MM_SALUTE : -MM_SALUTE, from = L.raise - 250, life = L.lower + L.lowerMs - from;
        const R = rr => `translate(${hx}px, ${hy}px) rotate(${rr}deg)`;
        const holder = pin(svgEl('g', {}, home));
        home.insertBefore(holder, home.firstChild);
        const turn = L.raise - from, up = turn + L.raiseMs, down = L.lower - from;
        keep(holder.animate([{ transform: R(0) }, { transform: R(0), offset: turn / life }, { transform: R(-a), offset: up / life }, { transform: R(-a), offset: down / life }, { transform: R(0) }],
          { duration: life, delay: from, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'both' }));
        [[0, 0, 100], [1, -22, 86], [2, 22, 86], [3, -42, 70], [4, 42, 70]].forEach(([k, ang, h]) => {
          const colour = MM_FLAME[k];
          const tongue = pin(svgEl('path', { d: mmTongue(19, h), fill: colour, stroke: mix(colour, '#ffffff', 0.55), 'stroke-width': 1, 'fill-opacity': 0.7 }, holder));
          const Tk = (sx, sy) => `translate(0px, 6px) rotate(${ang}deg) translate(0px, 8px) scale(${sx.toFixed(2)}, ${sy.toFixed(2)})`;
          const frames = [], count = Math.round(life / 110);
          for (let n = 0; n <= count; n++) {
            const t = n / count, ms = t * life + from;
            const env = ms < from + 450 ? (ms - from) / 450 : ms > L.lower ? Math.max(0, 1 - (ms - L.lower) / 600) : 1;
            const flare = Math.max(0, 1 - Math.abs(ms - (L.meet + 100)) / 500) * 0.35;
            const flick = 1 + Math.sin(n * 1.9 + k * 1.3) * 0.12;
            frames.push({ transform: Tk(Math.max(0.05, env * (1 + flare)), Math.max(0.05, env * (flick + flare))), opacity: Math.min(1, env * 0.95), offset: t });
          }
          keep(tongue.animate(frames, { duration: life, delay: from, easing: 'linear', fill: 'both' }));
        });
      });
      // the salute: the forearms come up and the hands meet in front of the chest; the screen-left hand closes
      // into a fist and the other stays open, laid over it (drawn on top), held, then the arms go back down
      pose.sides.forEach(({ fore, fingers }, i) => {
        const a = i ? MM_SALUTE : -MM_SALUTE, life = L.lower + L.lowerMs - L.raise;
        keep(fore.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${a}deg)`, offset: L.raiseMs / life },
          { transform: `rotate(${a}deg)`, offset: (L.lower - L.raise) / life }, { transform: 'rotate(0deg)' }],
          { duration: life, delay: L.raise, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'both' }));
        if (!i) keep(fingers.animate([{ transform: 'scale(1, 1)' }, { transform: 'scale(1, .3)', offset: 500 / (L.unfold + 300 - L.fold) },
          { transform: 'scale(1, .3)', offset: (L.unfold - L.fold) / (L.unfold + 300 - L.fold) }, { transform: 'scale(1, 1)' }],
          { duration: L.unfold + 300 - L.fold, delay: L.fold, easing: 'ease-in-out', fill: 'both' }));
      });
      // where they meet, a light and a ring in each of the five colours
      const glow = pin(svgEl('circle', { r: 16, fill: MM_LIGHT }, layer));
      keep(glow.animate([{ transform: T(200, 197, 0.3), opacity: 0 }, { transform: T(200, 197, 1), opacity: 0.75, offset: 0.25 }, { transform: T(200, 197, 1.6), opacity: 0 }],
        { duration: 900, delay: L.meet, easing: 'ease-out', fill: 'both' }));
      MM_FLAME.forEach((colour, k) => {
        const ring = pin(svgEl('circle', { r: 20, fill: 'none', stroke: colour, 'stroke-width': 2.4, 'vector-effect': 'non-scaling-stroke' }, layer));
        keep(ring.animate([{ transform: T(200, 197, 0.4), opacity: 0 }, { transform: T(200, 197, 1.2), opacity: 0.95, offset: 0.15 }, { transform: T(200, 197, 5 + k), opacity: 0 }],
          { duration: 1500, delay: L.meet + 80 + k * 110, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' }));
      });
    }
    return Promise.allSettled(anims.map(x => x.finished)).then(() => {
      layer.remove(); back.remove(); if (pose) pose.done();
      mmDrop();
      if (inkPage) inkPage.remove();
      if (front) front.remove();
    });
  }

  // click: the dojo, the ink mountains, the team and their masks, the waterfall, the aura and the shout; flight: leaps
  // between stances on spinning kick arcs, a comet of aura, through the ink mountains; landing: the eruption, the dojo
  // in the bay, the masks on the wall, the giant figures' form and the salute (Axel's picks, 2026-12-12)
  themes.maskman = { charge: dojoClick, flight: { duration: MM_FLY.duration, cue: inkCue, route: mmKickRoute, easing: 'linear', wake: false, trail: mmKickTrail, land: mmLanding } };
})(typeof window !== 'undefined' ? window : globalThis);
