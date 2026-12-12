// Jetman (1991), a new key (Axel, 2026-12-12: 16 of 18 picks). Premise only: a squadron given the powers of birds
// defends Earth from invaders who come from another dimension. Click: a tear runs across the page through the key and
// the page opens on to sky, clouds racing past; the key's bird wings unfold out to the edges of the screen; five birds
// (hawk, condor, owl, swan, swallow, one for each member) swoop across the page, each lighting its mark on the key;
// five jets cut coloured contrails across the sky; a crack from the invaders' dimension opens and the birds dive into it
// and drive it shut; a shimmering wave rolls out from the seal over the whole screen and a storm of feathers in the
// team's colours whirls up round the key. Flight: the page stays sky, with clouds in layers sliding past at their own
// speeds, the two hip guards fly in formation with five jets, through a loop, a sonic boom on the straight and a barrel
// roll, the jets drawing contrail ribbons, five glowing birds flying escort. Landing: the bay becomes a flight deck with
// chasing landing lights and an arrester wire, giant wings spread behind the robot, the five jets dock round the hip
// guards and merge into them, the wings fold, and feathers drift down and settle while the page clears.
// Registers its theme in SentaiKeyTurnKit.themes; keys/key-turn.js plays it (see docs/DESIGN.md, "Part install").
(function (root) {
  'use strict';
  const { themes, svgEl, randomId, bayBox, pageLayer } = root.SentaiKeyTurnKit;

  const JM_TEAM = ['#e5383b', '#2b2b35', '#f2c230', '#f4f4f8', '#2f7fe0'];   // hawk red, condor black, owl yellow, swan white, swallow blue
  const JM_EDGE = ['#ffb3a8', '#c4c4d4', '#fff0b0', '#9fb3c8', '#b8d8ff'];   // a rim, so the black shows on the sky and the white on a cloud
  const JM_GLOW = ['#ff8a80', '#b8b4e0', '#ffe58a', '#ffffff', '#8fc4ff'];   // the colours as light (the black member's is a pale violet)
  const JM_TRAIL = ['#e5383b', '#8a86b8', '#f2c230', '#ffffff', '#2f7fe0'];   // contrails: the black member's shows as smoky violet
  const JM_RED = '#973E45', JM_SKY = '#8ED8F2', JM_DEEP = '#5e1f27', JM_CREAM = '#f7f1e3';
  const JM_RIFT = '#12081f', JM_RIFT_EDGE = '#d36bff', JM_RIFT_GLOW = '#9b3dff';
  const JM_SKY_STOPS = [[0, '#2d62b3'], [0.55, '#6aaee6'], [1, '#cde8f6']], JM_SKY_MID = '#5c9fdc';
  const JM_SEAL = [120, 113];                                                // the middle of the key's bird
  const JM_WINGTIPS = [[44, 116], [196, 116]];                               // the key bird's wingtips

  const px = v => (+v).toFixed(1);
  // turn and scale round the layer's own 0 0, so every transform carries its own translate
  const pin = node => { node.style.transformBox = 'view-box'; node.style.transformOrigin = '0px 0px'; return node; };
  const TF = (x, y, s = 1, r = 0, sy = s) => `translate(${px(x)}px, ${px(y)}px) rotate(${px(r)}deg) scale(${(+s).toFixed(3)}, ${(+sy).toFixed(3)})`;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const deg = r => r * 180 / Math.PI;
  function jmRandom(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  // A soft fill for clouds and glows: a radial fade to clear, in place of a blur filter (filters on big or moving
  // shapes made the Maskman page flicker on a phone).
  function jmGlow(defs, colour, stops) {
    const id = randomId('jm-glow-'), g = svgEl('radialGradient', { id }, defs);
    (stops || [[0, 1], [0.45, 0.7], [0.75, 0.25], [1, 0]]).forEach(([off, op]) => svgEl('stop', { offset: off, 'stop-color': colour, 'stop-opacity': op }, g));
    return `url(#${id})`;
  }
  function jmLayer(z) { const p = pageLayer(); if (p && z != null) p.style.zIndex = String(z); return p; }
  const jmView = () => [typeof innerWidth === 'number' ? innerWidth : 800, typeof innerHeight === 'number' ? innerHeight : 600];
  const jmMapPath = (d, f) => d.replace(/(-?\d*\.?\d+)[ ,]+(-?\d*\.?\d+)/g, (_, x, y) => f(+x, +y).map(px).join(' '));

  // The sky page: a layer at z-index 4, above the bench and the bay but under the flying part (its overlay is at 5).
  // Everything on it sits in one group behind a clip path, an outline of the window with holes cut (even-odd) where
  // the key and the bay show through. fill is the sky's gradient, top to bottom of the window.
  function jmPage(page, vw, vh) {
    const defs = svgEl('defs', {}, page), id = randomId('jm-page-'), m = 60;
    const outer = `M${-m} ${-m} H${px(vw + m)} V${px(vh + m)} H${-m} Z`, holes = [];
    const cut = svgEl('path', { d: outer, 'clip-rule': 'evenodd' }, svgEl('clipPath', { id, clipPathUnits: 'userSpaceOnUse' }, defs));
    const back = svgEl('g', { 'clip-path': `url(#${id})` }, page);
    const gid = randomId('jm-sky-'), grad = svgEl('linearGradient', { id: gid, gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: 0, y2: px(vh) }, defs);
    JM_SKY_STOPS.forEach(([off, c]) => svgEl('stop', { offset: off, 'stop-color': c }, grad));
    return { page, defs, back, fill: `url(#${gid})`, m, cut(d) { holes.push(d); cut.setAttribute('d', outer + ' ' + holes.join(' ')); } };
  }
  // the whole sky in one group: the gradient and a pale sun glow high on one side
  function jmSky(pg, parent, vw, vh) {
    const g = svgEl('g', {}, parent), m = pg.m;
    svgEl('rect', { x: -m, y: -m, width: px(vw + 2 * m), height: px(vh + 2 * m), fill: pg.fill }, g);
    svgEl('circle', { cx: px(vw * 0.82), cy: px(vh * 0.12), r: px(Math.max(vw, vh) * 0.3), fill: jmGlow(pg.defs, '#fff6d6', [[0, 0.55], [0.3, 0.25], [1, 0]]) }, g);
    return g;
  }
  // A cloud round 0 0 about w wide: soft puffs (radial fades) in a heap, flatter at the bottom.
  function jmCloud(parent, fill, w, rnd) {
    const g = svgEl('g', {}, parent), n = 5 + Math.floor(rnd() * 3);
    for (let k = 0; k < n; k++) {
      const u = k / (n - 1) - 0.5, r = w * (0.2 + (0.5 - Math.abs(u)) * 0.34) * (0.8 + rnd() * 0.4);
      svgEl('ellipse', { cx: px(u * w * 0.78), cy: px(-r * 0.35 + rnd() * w * 0.04), rx: px(r * 1.25), ry: px(r), fill }, g);
    }
    svgEl('ellipse', { cx: 0, cy: px(w * 0.06), rx: px(w * 0.56), ry: px(w * 0.13), fill }, g);
    return g;
  }
  // A layer of clouds drifting leftwards across the window forever (each starts part way through its crossing, so the
  // sky is full from the first frame). The animations are not waited on; they end when their page is removed.
  function jmClouds(parent, defs, vw, vh, opt, rnd) {
    const g = svgEl('g', { opacity: opt.op }, parent), fill = jmGlow(defs, opt.tint || '#ffffff', [[0, 0.95], [0.55, 0.75], [1, 0]]), anims = [];
    for (let k = 0; k < opt.n; k++) {
      const w = opt.size * (0.7 + rnd() * 0.6), y = opt.y0 + rnd() * (opt.y1 - opt.y0), c = pin(jmCloud(g, fill, w, rnd));
      const dur = (vw + w * 2.4) / opt.speed * 1000;
      anims.push(c.animate([{ transform: TF(vw + w * 1.2, y) }, { transform: TF(-w * 1.2, y) }], { duration: dur, delay: -dur * (k + rnd() * 0.8) / opt.n, iterations: Infinity, easing: 'linear' }));
    }
    return { g, anims };
  }
  // a hole in the page, there at once; with t, a veil in the sky's colour fades from t over ms, so it seems to open
  // (on veilPage when given, a layer of its own above a lifted bay)
  function jmHole(pg, r, keep, t, ms, veilPage) {
    pg.cut(`M${px(r.left)} ${px(r.top)} H${px(r.left + r.width)} V${px(r.top + r.height)} H${px(r.left)} Z`);
    if (t == null) return null;
    const veil = svgEl('rect', { x: px(r.left), y: px(r.top), width: px(r.width), height: px(r.height), fill: JM_SKY_MID, opacity: 0.95 }, veilPage || pg.page);
    return keep(veil.animate([{ opacity: 0.95 }, { opacity: 0 }], { duration: ms, delay: t, fill: 'both' }));
  }
  // While the flight and the landing run, the bay is lifted above the sky page (z-index 5 against the page's 4), so
  // the robot never shows only through a hole in the page (it blinked on a phone when it did, on Maskman). Put back
  // when the landing ends, or after a minute.
  let jmLifted = null;
  function jmLift(bay) {
    if (!bay || !bay.style) return;
    if (!jmLifted || jmLifted.bay !== bay) {
      jmDrop();
      jmLifted = { bay, position: bay.style.position, zIndex: bay.style.zIndex };
      bay.style.position = 'relative'; bay.style.zIndex = '5';
    }
    clearTimeout(jmLifted.timer);
    jmLifted.timer = setTimeout(jmDrop, 60000);
  }
  function jmDrop() {
    const l = jmLifted;
    if (!l) return;
    jmLifted = null; clearTimeout(l.timer);
    l.bay.style.position = l.position; l.bay.style.zIndex = l.zIndex;
  }
  function jmShake(nodes, t, ms, amp, keep) {
    const rnd = jmRandom(61), frames = [];
    for (let n = 0; n <= 12; n++) {
      const a = amp * (1 - n / 12);
      frames.push({ transform: n === 12 ? 'translate(0px, 0px)' : `translate(${px((rnd() * 2 - 1) * a)}px, ${px((rnd() * 2 - 1) * a)}px)` });
    }
    nodes.filter(Boolean).forEach(node => keep(node.animate(frames, { duration: ms, delay: t, easing: 'linear' })));
  }

  // One feather from (x0, y0) along the angle a, len long and w wide at its widest, as a closed shape.
  function jmFeatherD(x0, y0, a, len, w) {
    const c = Math.cos(a), s = Math.sin(a), tx = x0 + c * len, ty = y0 + s * len, mx = x0 + c * len * 0.55, my = y0 + s * len * 0.55;
    return `M${px(x0)} ${px(y0)} Q${px(mx - s * w)} ${px(my + c * w)} ${px(tx)} ${px(ty)} Q${px(mx + s * w * 0.55)} ${px(my - c * w * 0.55)} ${px(x0)} ${px(y0)} Z`;
  }
  // a loose feather round 0 0, about 2s long, with its quill
  function jmLooseFeather(parent, colour, edge, s) {
    const g = svgEl('g', {}, parent);
    svgEl('path', { d: jmFeatherD(-s, 0, 0, s * 2, s * 0.46), fill: colour, stroke: edge, 'stroke-width': px(Math.max(0.8, s * 0.07)), 'stroke-linejoin': 'round' }, g);
    svgEl('path', { d: `M${px(-s * 1.25)} 0 L${px(s * 0.9)} 0`, stroke: edge, 'stroke-width': px(Math.max(0.6, s * 0.05)), opacity: 0.8 }, g);
    return g;
  }
  // A bird wing spread along +x from the shoulder at 0 0, L long: a fan of long flight feathers, the shorter covert
  // feathers over their roots, and the bone of the leading edge. The key's red, rimmed in its sky blue.
  function jmWing(parent, L) {
    const g = svgEl('g', { 'stroke-linejoin': 'round' }, parent), sw = px(clamp(L * 0.006, 1, 3));
    for (let k = 8; k >= 0; k--) {
      const a = -0.52 + k * 0.09, len = L * (1 - k * 0.055), w = L * (0.05 + k * 0.004);
      svgEl('path', { d: jmFeatherD(L * 0.06, L * 0.01 * k, a, len, w), fill: k % 2 ? JM_RED : '#a84650', stroke: JM_SKY, 'stroke-width': sw }, g);
    }
    for (let k = 6; k >= 0; k--) {
      const a = -0.46 + k * 0.1, len = L * (0.5 - k * 0.02), w = L * 0.055;
      svgEl('path', { d: jmFeatherD(L * 0.02, L * 0.006 * k, a, len, w), fill: k % 2 ? '#b85862' : '#c9656e', stroke: '#e8c3c6', 'stroke-width': sw }, g);
    }
    svgEl('path', { d: `M0 0 Q${px(L * 0.2)} ${px(-L * 0.15)} ${px(L * 0.47)} ${px(-L * 0.25)}`, fill: 'none', stroke: JM_DEEP, 'stroke-width': px(clamp(L * 0.03, 3, 12)), 'stroke-linecap': 'round' }, g);
    svgEl('path', { d: `M0 0 Q${px(L * 0.2)} ${px(-L * 0.15)} ${px(L * 0.47)} ${px(-L * 0.25)}`, fill: 'none', stroke: JM_SKY, 'stroke-width': sw, 'stroke-linecap': 'round', opacity: 0.8 }, g);
    return g;
  }

  // The five birds from above, flying along +x, about 64 across the wings: a body and one wing (the other is its
  // mirror). Hawk: broad wings and a fan tail. Condor: long wings with fingered tips. Owl: a round head and round
  // wings. Swan: a long neck. Swallow: swept-back wings and a forked tail.
  const JM_BIRDS = [
    { body: 'M28 0 Q24 -5 14 -5 L-16 -4 L-30 -10 L-30 10 L-16 4 L14 5 Q24 5 28 0 Z', wing: 'M10 -3 L4 -32 Q-4 -38 -12 -34 L-8 -3 Z' },
    { body: 'M30 0 Q24 -4 14 -4 L-18 -3 L-27 -6 L-27 6 L-18 3 L14 4 Q24 4 30 0 Z', wing: 'M10 -3 L9 -40 L5 -46 L2 -40 L-1 -46 L-4 -40 L-7 -45 L-9 -38 L-13 -36 L-10 -3 Z' },
    { body: 'M22 0 Q22 -10 12 -11 Q0 -10 -10 -7 L-20 -5 L-20 5 L-10 7 Q0 10 12 11 Q22 10 22 0 Z', wing: 'M8 -8 Q10 -34 -2 -38 Q-14 -36 -12 -8 Z' },
    { body: 'M34 -2 Q36 -4 32 -5 L22 -3 Q8 -2 0 -6 L-20 -6 L-28 0 L-20 6 L0 6 Q8 2 22 3 L32 5 Q36 4 34 2 Z', wing: 'M2 -5 Q8 -30 -6 -40 Q-14 -30 -16 -6 Z' },
    { body: 'M24 0 Q18 -4 8 -3 L-14 -2 L-32 -10 L-21 0 L-32 10 L-14 2 L8 3 Q18 4 24 0 Z', wing: 'M8 -2 Q2 -20 -18 -38 Q-6 -22 -6 -2 Z' },
  ];
  // bird i (team order) in its colour; flap(t, ms, keep) beats its wings from t over ms
  function jmBird(parent, i, s) {
    const g = svgEl('g', {}, parent), b = JM_BIRDS[i], st = { fill: JM_TEAM[i], stroke: JM_EDGE[i], 'stroke-width': px(1.6 / s), 'stroke-linejoin': 'round' };
    const inner = svgEl('g', { transform: `scale(${s.toFixed(3)})` }, g), wings = [];
    [1, -1].forEach(side => { const outer = svgEl('g', { transform: `scale(1 ${side})` }, inner); const w = pin(svgEl('g', {}, outer)); svgEl('path', { d: b.wing, ...st }, w); wings.push(w); });
    svgEl('path', { d: b.body, ...st }, inner);
    return {
      g,
      flap(t, ms, keep, per = 260) {
        const n = Math.max(1, Math.round(ms / per));
        wings.forEach(w => keep(w.animate([{ transform: 'scale(1, 1)' }, { transform: 'scale(1, 0.3)' }, { transform: 'scale(1, 1)' }], { duration: per, delay: t, iterations: n, easing: 'ease-in-out' })));
      },
    };
  }
  // A jet from above, pointing along +x, about 46 long: a delta wing in a member's colour, a light rim, a canopy and
  // a glowing exhaust.
  function jmJet(parent, i, s, defs) {
    const g = svgEl('g', {}, parent), inner = svgEl('g', { transform: `scale(${s.toFixed(3)})` }, g);
    if (defs) svgEl('circle', { cx: -25, cy: 0, r: 7, fill: jmGlow(defs, '#ffb35c') }, inner);
    svgEl('path', { d: 'M24 0 L6 -4 L-6 -21 L-12 -21 L-8 -4 L-16 -3 L-20 -10 L-23 -10 L-21 0 L-23 10 L-20 10 L-16 3 L-8 4 L-12 21 L-6 21 L6 4 Z', fill: JM_TEAM[i], stroke: JM_EDGE[i], 'stroke-width': px(1.5 / s), 'stroke-linejoin': 'round' }, inner);
    svgEl('path', { d: 'M18 0 Q12 -2.6 6 -2 L6 2 Q12 2.6 18 0 Z', fill: '#bfe8ff', stroke: '#1d2c3a', 'stroke-width': px(0.8 / s) }, inner);
    svgEl('path', { d: 'M-4 -10 L-9 -18 M-4 10 L-9 18', stroke: JM_SKY, 'stroke-width': px(1.4 / s), 'stroke-linecap': 'round' }, inner);
    return g;
  }
  // frames along a quadratic curve from a through c to b, nose along the curve, n steps
  function jmCurve(a, c, b, n, s, extra) {
    const frames = [];
    for (let k = 0; k <= n; k++) {
      const u = k / n, x = (1 - u) * (1 - u) * a.x + 2 * u * (1 - u) * c.x + u * u * b.x, y = (1 - u) * (1 - u) * a.y + 2 * u * (1 - u) * c.y + u * u * b.y;
      const dx = 2 * (1 - u) * (c.x - a.x) + 2 * u * (b.x - c.x), dy = 2 * (1 - u) * (c.y - a.y) + 2 * u * (b.y - c.y);
      frames.push({ transform: TF(x, y, s, deg(Math.atan2(dy, dx))), offset: u, ...(extra ? extra(u) : {}) });
    }
    return frames;
  }

  // Click timetable (ms): the tear and the sky opening, the clouds, the wings unfolding (with a beat), the five birds
  // swooping (each lighting its mark, the key's lines drawing in), the five jets and their contrails, the rift opening
  // and the birds driving it shut, the wave from the seal, the feather storm, the wings folding, then everything but
  // the sky clears for the flight.
  const JMC = { tear: 150, tearMs: 320, open: 420, openMs: 850, clouds: 1000, wings: 1500, wingsMs: 950, beat: 2900, beatMs: 700,
    birds: [2300, 2780, 3120, 3650, 3980], birdMs: 1750, keyLines: [2500, 3000, 3500, 4150],
    jets: [5100, 5290, 5420, 5680, 5800], jetMs: 1900, rift: 7300, riftMs: 800, dive: 8500, diveGaps: [0, 130, 210, 360, 430], diveMs: 420,
    close: 9150, closeMs: 380, wave: 9700, feathers: 10050, fold: 11100, foldMs: 650, clear: 12300, clearMs: 900 };
  // the sky the click leaves up for the flight
  let jmHeld = null;
  function jmDropHeld() { if (!jmHeld) return; clearTimeout(jmHeld.timer); jmHeld.page.remove(); jmHeld = null; }

  async function skyClick({ rotor, face, layer }) {
    jmDropHeld();
    const emblem = layer(face, 'emblem');
    if (!emblem) return;
    const C = JMC, E = C.clear + C.clearMs, anims = [];
    const keep = a => { anims.push(a); return a; };
    const o = ms => clamp(ms / E, 0, 1);
    const at = (node, x, y) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = `${x}px ${y}px`; return node; };
    const overlay = svgEl('svg', { viewBox: '0 0 240 545', 'aria-hidden': 'true' }, rotor);
    overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    const marks = Array.from((layer(face, 'marks') || { children: [] }).children);
    const linesLayer = layer(face, 'lines');
    const keyLines = linesLayer ? Array.from(linesLayer.querySelectorAll('path,line,polyline')) : [];
    const box = rotor.getBoundingClientRect();
    const toScreen = (x, y) => [box.left + box.width * x / 240, box.top + box.height * y / 545];
    const [kx, ky] = toScreen(...JM_SEAL);
    const [vw, vh] = jmView();
    const reach = Math.hypot(Math.max(kx, vw - kx), Math.max(ky, vh - ky)) + 24;
    const sc = clamp(Math.min(vw, vh) / 480, 0.75, 1.7);
    const backPage = jmLayer(4), front = jmLayer(null);
    let held = null;
    try {
      // On the key: its four lines draw in, and each mark takes its member's colour as that member's bird passes
      // (a dot over the mark, gone by the end, so nothing snaps as it locks in).
      keyLines.forEach((line, k) => {
        const L = +line.dataset.len || 60, t = C.keyLines[k % C.keyLines.length];
        keep(line.animate([{ strokeDashoffset: L }, { strokeDashoffset: L, offset: o(t) }, { strokeDashoffset: 0, offset: o(t + 420) }, { strokeDashoffset: 0 }], { duration: E, easing: 'linear', fill: 'both' }));
      });
      marks.forEach((mark, i) => {
        const lit = C.birds[i % 5] + C.birdMs * 0.5;
        const mx = +mark.getAttribute('cx') || 120, my = +mark.getAttribute('cy') || 184, mr = +mark.getAttribute('r') || 8;
        const dot = at(svgEl('circle', { cx: mx, cy: my, r: mr, fill: JM_TEAM[i % 5], stroke: JM_EDGE[i % 5], 'stroke-width': 1.6, opacity: 0 }, overlay), mx, my);
        keep(dot.animate([{ opacity: 0 }, { opacity: 0, offset: o(lit) }, { opacity: 1, offset: o(lit + 120) }, { opacity: 1, offset: o(C.clear) }, { opacity: 0 }], { duration: E, easing: 'linear', fill: 'both' }));
        [mark, dot].forEach(n => { at(n, mx, my); keep(n.animate([{ transform: 'scale(1.7)' }, { transform: 'scale(1)' }], { duration: 480, delay: lit, easing: 'ease-out' })); });
      });
      // the key's bird beats with the wings, and swells as the wave leaves the seal
      at(emblem, JM_SEAL[0], JM_SEAL[1]);
      keep(emblem.animate([{ transform: 'scale(1, 1)' }, { transform: 'scale(1, 1)', offset: o(C.wings) }, { transform: 'scale(1.12, 0.94)', offset: o(C.wings + 300) }, { transform: 'scale(1, 1)', offset: o(C.wings + 700) },
        { transform: 'scale(1, 1)', offset: o(C.wave - 150) }, { transform: 'scale(1.2, 1.2)', offset: o(C.wave + 60) }, { transform: 'scale(1, 1)', offset: o(C.wave + 600) }, { transform: 'scale(1, 1)' }],
      { duration: E, easing: 'linear', fill: 'both' }));

      if (backPage && front) {
        const pg = jmPage(backPage, vw, vh), rnd = jmRandom(1991);
        const frame = layer(face, 'frame'), frameD = frame && frame.getAttribute && frame.getAttribute('d');
        if (frameD) pg.cut(jmMapPath(frameD, (x, y) => toScreen(x, y)));
        const fdefs = svgEl('defs', {}, front), fg = svgEl('g', {}, front);
        const wingsG = svgEl('g', {}, fg), skyFx = svgEl('g', {}, fg), birdsG = svgEl('g', {}, fg), topFx = svgEl('g', {}, fg);

        // 1. the tear: a bright jagged crack runs across the page through the key, and the page opens along it on to
        //    sky, the two torn edges racing apart (the sky above the crack grows up from it, the sky below grows down)
        const ty = ky, jag = [];
        for (let x = -20; x <= vw + 20; x += clamp(vw / 26, 14, 40)) jag.push([x, (rnd() - 0.5) * 18]);
        const jagD = (dy, sgn) => jag.map(([x, y], k) => `${k ? 'L' : 'M'}${px(x)} ${px(dy + y * sgn)}`).join(' ');
        const crack = svgEl('path', { d: jagD(ty, 1), fill: 'none', stroke: '#fffbe8', 'stroke-width': 4, 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1, opacity: 0 }, topFx);
        keep(crack.animate([{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1 }], { duration: C.tearMs, delay: C.tear, easing: 'ease-in', fill: 'forwards' }));
        keep(crack.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, delay: C.open + 150, fill: 'forwards' }));
        const ease = 'cubic-bezier(.5,0,.2,1)';
        [[-1, ty + pg.m], [1, vh - ty + pg.m]].forEach(([dir, span]) => {
          const half = svgEl('g', {}, pg.back), clipId = randomId('jm-half-');
          svgEl('rect', { x: -pg.m, y: px(dir < 0 ? -pg.m : ty), width: px(vw + 2 * pg.m), height: px(span) }, svgEl('clipPath', { id: clipId, clipPathUnits: 'userSpaceOnUse' }, pg.defs));
          half.setAttribute('clip-path', `url(#${clipId})`);
          const grow = at(svgEl('g', {}, half), 0, ty);
          jmSky(pg, grow, vw, vh);
          keep(grow.animate([{ transform: 'scale(1, 0)' }, { transform: 'scale(1, 1)' }], { duration: C.openMs, delay: C.open, easing: ease, fill: 'both' }));
          // the torn edge: a cream lip with teeth, riding the front of the opening
          const lip = pin(svgEl('g', {}, topFx)), teeth = jagD(0, dir);
          svgEl('path', { d: `${teeth} L${px(vw + 20)} ${px(dir * 10)} L-20 ${px(dir * 10)} Z`, fill: JM_CREAM, opacity: 0.92 }, lip);
          svgEl('path', { d: teeth, fill: 'none', stroke: '#c9bfa3', 'stroke-width': 1.5 }, lip);
          keep(lip.animate([{ transform: TF(0, ty), opacity: 1 }, { transform: TF(0, dir < 0 ? -40 : vh + 40), opacity: 1 }], { duration: C.openMs, delay: C.open, easing: ease, fill: 'forwards' }));
          keep(lip.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1, delay: C.open, fill: 'backwards' }));
        });
        const flash = svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: '#ffffff', opacity: 0 }, topFx);
        keep(flash.animate([{ opacity: 0 }, { opacity: 0.35, offset: 0.2 }, { opacity: 0 }], { duration: 500, delay: C.open, easing: 'ease-out', fill: 'both' }));
        // clouds race past the key once the sky is open: far ones small and slow, near ones big and quick
        const cloudsG = svgEl('g', { opacity: 0 }, pg.back);
        const cs = clamp(Math.min(vw, vh) * 0.32, 110, 320);
        jmClouds(cloudsG, pg.defs, vw, vh, { n: 6, y0: vh * 0.05, y1: vh * 0.55, size: cs * 0.55, speed: cs * 0.5, op: 0.55 }, rnd);
        jmClouds(cloudsG, pg.defs, vw, vh, { n: 5, y0: vh * 0.2, y1: vh * 0.95, size: cs, speed: cs * 1.6, op: 0.8 }, rnd);
        keep(cloudsG.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: C.clouds, fill: 'forwards' }));

        // 2. the wings unfold from the key bird's wingtips, beat once, and fold back. Both wings are the same length,
        //    in scale with the key (most of its height), wherever the key sits on the page; a wing that runs past
        //    the screen edge is simply cut by it (one length per side, to each edge, made the far wing huge)
        const wingTips = JM_WINGTIPS.map(([wx, wy]) => toScreen(wx, wy));
        const Lw = Math.max(40, box.height * 0.8);
        wingTips.forEach(([rx, ry], k) => {
          const side = k ? 1 : -1;
          const wing = pin(svgEl('g', {}, wingsG));
          jmWing(wing, Lw);
          const S = (s, r = 0, sy = s) => TF(rx, ry, side * s, side * r, sy);
          keep(wing.animate([{ transform: S(0.04, 30, 0.2), opacity: 0 }, { transform: S(0.04, 30, 0.2), opacity: 1, offset: 0.02 }, { transform: S(1.04, -4, 1.02), opacity: 1, offset: 0.75 }, { transform: S(1, 0), opacity: 1 }],
            { duration: C.wingsMs, delay: C.wings, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' }));
          keep(wing.animate([{ transform: S(1, 0) }, { transform: S(1, -9, 0.82), offset: 0.35 }, { transform: S(1, 6, 1.04), offset: 0.7 }, { transform: S(1, 0) }], { duration: C.beatMs, delay: C.beat, easing: 'ease-in-out' }));
          keep(wing.animate([{ transform: S(1, 0), opacity: 1 }, { transform: S(0.05, 30, 0.2), opacity: 0 }], { duration: C.foldMs, delay: C.fold, easing: 'ease-in', fill: 'forwards' }));
        });

        // 3. the five birds swoop across the page, each one diving past the key (lighting its mark) and away
        const bs = clamp(Math.min(vw, vh) / 420, 0.9, 2.4);
        C.birds.forEach((t, i) => {
          const fromLeft = i % 2 === 0, a = { x: fromLeft ? -80 : vw + 80, y: vh * (0.12 + rnd() * 0.3) }, b = { x: fromLeft ? vw + 80 : -80, y: vh * (0.1 + rnd() * 0.35) };
          const c = { x: kx + (fromLeft ? -1 : 1) * vw * 0.08, y: ky + vh * (0.18 + rnd() * 0.15) };
          const bird = jmBird(birdsG, i, bs * (i === 1 ? 1.25 : 1)), node = pin(bird.g);
          node.style.opacity = '0';
          keep(node.animate(jmCurve(a, c, b, 16, 1, () => ({ opacity: 1 })), { duration: C.birdMs, delay: t, easing: 'cubic-bezier(.35,.1,.55,.95)', fill: 'none' }));
          bird.flap(t, C.birdMs, keep, i === 1 ? 420 : i === 4 ? 180 : 280);
          // a streak of the bird's colour along its path
          let d = '';
          for (let k = 0; k <= 24; k++) { const u = k / 24; d += `${k ? 'L' : 'M'}${px((1 - u) * (1 - u) * a.x + 2 * u * (1 - u) * c.x + u * u * b.x)} ${px((1 - u) * (1 - u) * a.y + 2 * u * (1 - u) * c.y + u * u * b.y)}`; }
          const streak = svgEl('path', { d, fill: 'none', stroke: JM_GLOW[i], 'stroke-width': px(3 * bs), 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '0.18 1', 'stroke-dashoffset': 0.18, opacity: 0 }, skyFx);
          keep(streak.animate([{ strokeDashoffset: 0.18, opacity: 0.7 }, { strokeDashoffset: -1, opacity: 0.7 }], { duration: C.birdMs, delay: t, easing: 'cubic-bezier(.35,.1,.55,.95)', fill: 'none' }));
        });

        // 4. five jets cut contrails across the sky, climbing from low on one side in a fan
        const js = clamp(Math.min(vw, vh) / 500, 0.8, 1.9);
        C.jets.forEach((t, i) => {
          const fromLeft = i !== 2, y0 = vh * (0.72 + i * 0.05), ang = (-0.42 + i * 0.13) * (fromLeft ? 1 : -1);
          const a = { x: fromLeft ? -60 : vw + 60, y: y0 }, len = Math.hypot(vw, vh) + 160, b = { x: a.x + (fromLeft ? 1 : -1) * Math.cos(ang) * len, y: a.y + Math.sin(Math.abs(ang)) * -len * 0.75 };
          const c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + vh * 0.06 * (i % 2 ? 1 : -1) };
          const trail = `M${px(a.x)} ${px(a.y)} Q${px(c.x)} ${px(c.y)} ${px(b.x)} ${px(b.y)}`;
          [[JM_TRAIL[i], 8 * js, 0.7], [JM_CREAM, 3 * js, 0.9]].forEach(([col, w, op]) => {
            const p = svgEl('path', { d: trail, fill: 'none', stroke: col, 'stroke-width': px(w), 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1, opacity: 0 }, skyFx);
            keep(p.animate([{ strokeDashoffset: 1, opacity: op }, { strokeDashoffset: 0, opacity: op }], { duration: C.jetMs, delay: t, easing: 'linear', fill: 'forwards' }));
            keep(p.animate([{ opacity: op }, { opacity: 0 }], { duration: 1600, delay: t + C.jetMs, easing: 'ease-in', fill: 'forwards' }));
          });
          const jet = pin(jmJet(birdsG, i, js, fdefs));
          jet.style.opacity = '0';
          keep(jet.animate(jmCurve(a, c, b, 14, 1, () => ({ opacity: 1 })), { duration: C.jetMs, delay: t, easing: 'linear', fill: 'none' }));
        });

        // 5. the rift: a crack from the invaders' dimension tears open in the sky away from the key, the sky darkens
        //    round it; the five birds come back and dive into it from every side, and it slams shut in a flash
        const above = ky > vh * 0.45, rxp = vw * (kx < vw / 2 ? 0.68 : 0.32), ryp = above ? vh * 0.24 : vh * 0.72, rh = clamp(Math.min(vw, vh) * 0.5, 180, 520);
        const gloom = pin(svgEl('circle', { r: px(rh * 1.3), fill: jmGlow(fdefs, '#140a24', [[0, 0.75], [0.5, 0.45], [1, 0]]), opacity: 0 }, skyFx));
        keep(gloom.animate([{ transform: TF(rxp, ryp, 0.3), opacity: 0 }, { transform: TF(rxp, ryp, 1.2), opacity: 1, offset: 0.25 }, { transform: TF(rxp, ryp, 1.3), opacity: 1, offset: 0.8 }, { transform: TF(rxp, ryp, 0.4), opacity: 0 }],
          { duration: C.close + C.closeMs + 300 - C.rift, delay: C.rift, easing: 'ease-in-out', fill: 'both' }));
        const rift = pin(svgEl('g', { opacity: 0 }, skyFx)), rw = rh * 0.17;
        let L = '', R = '';
        for (let k = 0; k <= 14; k++) {
          const u = k / 14, y = -rh / 2 + rh * u, w = rw * Math.sqrt(Math.max(0, 1 - Math.pow(2 * u - 1, 2))) * (0.7 + rnd() * 0.6);
          L += `${k ? 'L' : 'M'}${px(-w + (rnd() - 0.5) * rw * 0.3)} ${px(y)}`; R = `L${px(w + (rnd() - 0.5) * rw * 0.3)} ${px(y)}` + R;
        }
        svgEl('ellipse', { rx: px(rw * 3), ry: px(rh * 0.62), fill: jmGlow(fdefs, JM_RIFT_GLOW, [[0, 0.7], [0.4, 0.35], [1, 0]]) }, rift);
        svgEl('path', { d: L + R + ' Z', fill: JM_RIFT, stroke: JM_RIFT_EDGE, 'stroke-width': 3, 'stroke-linejoin': 'round' }, rift);
        for (let k = 0; k < 18; k++) svgEl('circle', { cx: px((rnd() - 0.5) * rw * 0.8), cy: px((rnd() - 0.5) * rh * 0.7), r: px(1 + rnd() * 2), fill: k % 3 ? '#e9c7ff' : '#7df3ff', opacity: 0.8 }, rift);
        const spark = svgEl('path', { d: '', fill: 'none', stroke: '#f1d6ff', 'stroke-width': 2, 'stroke-linejoin': 'round' }, rift);
        let sd = '';
        for (let j = 0; j < 4; j++) { let y = -rh * 0.4 + rnd() * rh * 0.8, x = (j % 2 ? 1 : -1) * rw * 0.8; sd += `M${px(x)} ${px(y)}`; for (let n = 0; n < 4; n++) { x += (j % 2 ? 1 : -1) * (8 + rnd() * 16); y += (rnd() - 0.5) * 26; sd += ` L${px(x)} ${px(y)}`; } }
        spark.setAttribute('d', sd);
        keep(spark.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }, { opacity: 0.8 }, { opacity: 0 }], { duration: 420, delay: C.rift + C.riftMs, iterations: 3, fill: 'none' }));
        const rT = (sx, op) => ({ transform: TF(rxp, ryp, sx, -8, 1), opacity: op });
        keep(rift.animate([{ ...rT(0.03, 0), offset: 0 }, { ...rT(0.2, 1), offset: 0.1 }, { ...rT(0.6, 1), offset: 0.35 }, { ...rT(0.45, 1), offset: 0.5 }, { ...rT(1, 1), offset: 1 }], { duration: C.riftMs, delay: C.rift, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' }));
        keep(rift.animate([rT(1, 1), { ...rT(1.06, 1), offset: 0.6 }, rT(1, 1)], { duration: C.close - C.rift - C.riftMs, delay: C.rift + C.riftMs, easing: 'ease-in-out' }));
        keep(rift.animate([rT(1, 1), { ...rT(0.6, 1), offset: 0.6 }, rT(0.01, 0)], { duration: C.closeMs, delay: C.close, easing: 'cubic-bezier(.7,0,1,.6)', fill: 'forwards' }));
        C.diveGaps.forEach((g, i) => {
          const t = C.dive + g, ang = -Math.PI / 2 + (i - 2) * 0.9 + (above ? 0 : Math.PI), d = reach * 0.9;
          const a = { x: rxp + Math.cos(ang) * d, y: ryp + Math.sin(ang) * d }, b = { x: rxp, y: ryp }, c = { x: (a.x + b.x) / 2 + Math.sin(ang) * d * 0.2, y: (a.y + b.y) / 2 - Math.cos(ang) * d * 0.2 };
          const bird = jmBird(birdsG, i, bs * 0.9), node = pin(bird.g);
          node.style.opacity = '0';
          keep(node.animate(jmCurve(a, c, b, 10, 1, u => ({ opacity: u > 0.96 ? 0 : 1 })), { duration: C.diveMs + 300, delay: t, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'none' }));
          const glow = pin(svgEl('circle', { r: 40, fill: jmGlow(fdefs, JM_GLOW[i]), opacity: 0 }, skyFx));
          keep(glow.animate([{ transform: TF(rxp, ryp, 0.3), opacity: 1 }, { transform: TF(rxp, ryp, 2.4), opacity: 0 }], { duration: 600, delay: t + C.diveMs + 280, easing: 'ease-out', fill: 'forwards' }));
          let d2 = '';
          for (let k = 0; k <= 16; k++) { const u = k / 16; d2 += `${k ? 'L' : 'M'}${px((1 - u) * (1 - u) * a.x + 2 * u * (1 - u) * c.x + u * u * b.x)} ${px((1 - u) * (1 - u) * a.y + 2 * u * (1 - u) * c.y + u * u * b.y)}`; }
          const streak = svgEl('path', { d: d2, fill: 'none', stroke: JM_GLOW[i], 'stroke-width': px(4 * bs), 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1, opacity: 0 }, skyFx);
          keep(streak.animate([{ strokeDashoffset: 1, opacity: 0.85 }, { strokeDashoffset: 0, opacity: 0.85, offset: 0.6 }, { strokeDashoffset: 0, opacity: 0 }], { duration: C.diveMs + 700, delay: t, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' }));
        });
        const shut = C.close + C.closeMs;
        const sflash = svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: '#fff8f0', opacity: 0 }, topFx);
        keep(sflash.animate([{ opacity: 0 }, { opacity: 0.45, offset: 0.12 }, { opacity: 0 }], { duration: 600, delay: shut, easing: 'ease-out', fill: 'both' }));
        const sring = pin(svgEl('circle', { r: 100, fill: 'none', stroke: '#ffffff', 'stroke-width': 4, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, topFx));
        keep(sring.animate([{ transform: TF(rxp, ryp, 0.1), opacity: 0.9 }, { transform: TF(rxp, ryp, reach / 100), opacity: 0 }], { duration: 900, delay: shut, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' }));
        jmShake([pg.back, fg], shut, 480, 8, keep);

        // 6. the wave: a shimmering band of light rolls out from the seal over the whole screen, the team's colours
        //    riding just behind its front
        const waves = svgEl('g', {}, topFx);
        [[JM_SKY, 10, 0], ...JM_GLOW.map((c, i) => [c, 4, 50 + i * 45]), [JM_CREAM, 2, 330]].forEach(([c, w, lag], k) => {
          const ring = pin(svgEl('circle', { r: 100, fill: 'none', stroke: c, 'stroke-width': w, 'vector-effect': 'non-scaling-stroke', 'stroke-dasharray': k ? '18 10' : 'none', opacity: 0 }, waves));
          keep(ring.animate([{ transform: TF(kx, ky, 0.15, 0), opacity: 0.95 }, { transform: TF(kx, ky, reach / 100 * 1.05, 40), opacity: 0 }], { duration: 1500, delay: C.wave + lag, easing: 'cubic-bezier(.25,.6,.45,1)', fill: 'forwards' }));
        });
        const band = pin(svgEl('circle', { r: 100, fill: jmGlow(fdefs, JM_SKY, [[0, 0], [0.75, 0], [0.9, 0.45], [1, 0]]), opacity: 0 }, waves));
        keep(band.animate([{ transform: TF(kx, ky, 0.2), opacity: 1 }, { transform: TF(kx, ky, reach / 100 * 1.1), opacity: 0 }], { duration: 1500, delay: C.wave, easing: 'cubic-bezier(.25,.6,.45,1)', fill: 'forwards' }));

        // 7. the feather storm: feathers in the five colours whirl up round the key in a widening spiral and scatter
        for (let k = 0; k < 46; k++) {
          const i = k % 5, f = pin(jmLooseFeather(birdsG, JM_TEAM[i], JM_EDGE[i], 14 * sc * (0.7 + rnd() * 0.6)));
          f.style.opacity = '0';
          const a0 = rnd() * Math.PI * 2, turns = 1.1 + rnd() * 0.8, r1 = reach * (0.35 + rnd() * 0.6), rise = vh * (0.25 + rnd() * 0.4), frames = [];
          for (let n = 0; n <= 12; n++) {
            const u = n / 12, a = a0 + u * turns * Math.PI * 2, r = 20 + r1 * Math.pow(u, 1.3);
            frames.push({ transform: TF(kx + Math.cos(a) * r, ky + Math.sin(a) * r * 0.55 - rise * u, 1, deg(a) + 90 + u * 200), opacity: u > 0.8 ? (1 - u) * 5 : 1, offset: u });
          }
          keep(f.animate(frames, { duration: 1700 + rnd() * 900, delay: C.feathers + rnd() * 500, easing: 'cubic-bezier(.2,.5,.5,1)', fill: 'none' }));
        }

        // 8. everything but the sky and its clouds clears for the flight
        [fg].forEach(node => keep(node.animate([{ opacity: 1 }, { opacity: 0 }], { duration: C.clearMs, delay: C.clear, easing: 'ease-in', fill: 'forwards' })));
        held = { pg, vw, vh, clouds: cloudsG };
      }
      await Promise.all(anims.filter(a => a.playState !== 'idle').map(a => a.finished.catch(() => {})));
    } finally {
      [emblem, linesLayer, ...marks, ...keyLines].filter(Boolean).forEach(n => n.getAnimations && n.getAnimations().forEach(a => a.cancel()));
      keyLines.forEach(l => { l.style.strokeDashoffset = 0; });
      overlay.remove();
      if (front) front.remove();
      if (held && backPage && backPage.isConnected !== false) {
        jmHeld = { page: backPage, pg: held.pg, clouds: held.clouds, vw: held.vw, vh: held.vh, timer: setTimeout(jmDropHeld, 15000) };
      } else if (backPage) backPage.remove();
    }
  }

  // Jetman flight: the sky stays up, with more layers of cloud and a cloud floor far below; the two hip guards fly in
  // formation with five jets through a loop, along a straight where they break the sound barrier, and through a
  // barrel roll, the jets drawing contrail ribbons; five glowing birds fly escort and peel away before the bay.
  const JM_FLY = { duration: 10500 };
  // jmLand: the flight's sky, kept up at contact so the landing can fade it off its own sky
  let jmPlan = null, jmFly = null, jmLand = null;
  // The space the part can fly in, in stage pixels: the window, cut down to every box round the stage that clips
  // what spills out of it (the app's console screen does)
  function jmFlySpace(stage, r) {
    const [vw, vh] = jmView();
    let x0 = 0, y0 = 0, x1 = vw, y1 = vh;
    for (let n = stage.parentElement; n && n !== document.body && n.getBoundingClientRect; n = n.parentElement) {
      const cs = typeof getComputedStyle === 'function' ? getComputedStyle(n) : null;
      if (!cs || !/(hidden|clip|auto|scroll)/.test(cs.overflow + cs.overflowX + cs.overflowY)) continue;
      const b = n.getBoundingClientRect();
      if (!(b.width > 0 && b.height > 0)) continue;
      x0 = Math.max(x0, b.left); y0 = Math.max(y0, b.top); x1 = Math.min(x1, b.right); y1 = Math.min(y1, b.bottom);
    }
    if (!(x1 - x0 > 80 && y1 - y0 > 80)) { x0 = r.left; y0 = r.top; x1 = r.left + (r.width || 400); y1 = r.top + (r.height || 400); }
    return { x: x0 - r.left, y: y0 - r.top, w: x1 - x0, h: y1 - y0 };
  }
  // The flight path in stage pixels: a climb out to the left, a loop in the upper left, a straight dash up to the
  // right (the sonic boom is half way along it), a barrel roll on the way down, and in to the bay, as a smooth curve
  // sampled closely. Each point's pace (w) is slower where the part flies leftwards, over the top of the loop, and
  // quicker on the dash. Timed the way SentaiInstall times a route: each point costs its distance from the last (plus a
  // half) times its w.
  function jmLinePlan(stage, start, slot) {
    const r = stage.getBoundingClientRect(), box = jmFlySpace(stage, r), w = box.w, h = box.h;
    const R = clamp(Math.min(w, h) * 0.15, 44, 140);
    const lc = { x: box.x + w * 0.34, y: Math.max(box.y + h * 0.3, box.y + R + 24) };
    const loop = [90, 40, -10, -60, -110, -160, -210, -255].map(a => ({ x: lc.x + R * Math.cos(a * Math.PI / 180), y: lc.y + R * Math.sin(a * Math.PI / 180) }));
    const d1 = { x: box.x + w * 0.88, y: box.y + Math.max(h * 0.16, 40) }, q = { x: box.x + w * 0.74, y: box.y + h * 0.72 };
    const roll = [1, 2, 3, 4].map(k => { const u = k / 5, s = k % 2 ? 1 : -1; return { x: d1.x + (q.x - d1.x) * u + s * R * 0.3, y: d1.y + (q.y - d1.y) * u }; });
    const P = [start, { x: box.x + w * 0.12, y: box.y + h * 0.6 }, { x: lc.x - R * 1.25, y: lc.y + R * 1.05 }, ...loop, { x: lc.x + R * 1.6, y: lc.y + R * 0.7 }, d1, ...roll, q, slot];
    const all = [start], at = [0];
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      const n = clamp(Math.round(Math.hypot(p2.x - p1.x, p2.y - p1.y) / 14), 4, 24);
      for (let j = 1; j <= n; j++) {
        const t = j / n, t2 = t * t, t3 = t2 * t;
        const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        all.push({ x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y) });
      }
      at.push(all.length - 1);
    }
    const head = all.map((p, k) => { const a = all[Math.max(0, k - 1)], b = all[Math.min(all.length - 1, k + 1)]; return Math.atan2(b.y - a.y, b.x - a.x); });
    const wrap = a => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
    const turn = all.map((p, k) => k && k < all.length - 1 ? wrap(head[k + 1] - head[k - 1]) / 2 : 0);
    const dash = [at[11], at[12]];
    // the route leaves out the start (where the part already is) and the slot (SentaiInstall adds it)
    const route = [];
    for (let k = 1; k < all.length - 1; k++) route.push({ x: all[k].x, y: all[k].y, w: (1 + 0.9 * Math.max(0, -Math.cos(head[k]))) * (k > dash[0] && k <= dash[1] ? 0.6 : 1) });
    // when the part passes each point, as a share of the flight
    const cost = (p, q2, wt) => (Math.hypot(q2.x - p.x, q2.y - p.y) + 0.5) * wt;
    let run = 0, prev = start;
    const times = [0];
    route.forEach(p => { run += cost(prev, p, p.w); prev = p; times.push(run); });
    run += cost(prev, slot, 1);
    times.push(run);
    const samples = all.map((p, k) => ({ x: p.x, y: p.y, h: head[k], turn: turn[k], t: (k < times.length ? times[k] : run) / (run || 1) }));
    const boom = samples[Math.round((dash[0] + dash[1]) / 2)].t;
    return { stage, route, samples, w, h, lc, R, at, boom, roll: [samples[at[12]].t, samples[at[17]].t] };
  }
  // where the plan has the part at f (a share of the flight): place, heading and bend, between samples
  function jmPlanAt(plan, f) {
    const S = plan.samples;
    let lo = 0, hi = S.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (S[mid].t <= f) lo = mid; else hi = mid; }
    const a = S[lo], b = S[hi], u = clamp((f - a.t) / ((b.t - a.t) || 1), 0, 1);
    let dh = b.h - a.h; while (dh > Math.PI) dh -= Math.PI * 2; while (dh < -Math.PI) dh += Math.PI * 2;
    return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, h: a.h + dh * u, turn: a.turn + (b.turn - a.turn) * u };
  }
  function jmDropFly(fly) { if (!fly) return; clearTimeout(fly.timer); fly.page.remove(); }

  // Cue: the click's sky is still up (laid again if it has gone); far below, a floor of cloud slides past, and more
  // layers of cloud come in at their own speeds; the bay opens through the page.
  async function skyCue({ robot, stage, start, slot }) {
    const held = jmHeld;
    if (held) { clearTimeout(held.timer); jmHeld = null; }
    jmDropFly(jmFly); jmFly = null;
    jmDropFly(jmLand); jmLand = null;
    jmPlan = stage && start && slot ? jmLinePlan(stage, start, slot) : null;
    const [vw, vh] = held ? [held.vw, held.vh] : jmView();
    const page = held ? held.page : jmLayer(4);
    if (!page || !jmPlan) { if (page) page.remove(); return; }
    const anims = [], keep = a => { anims.push(a); return a; }, rnd = jmRandom(12);
    let pg = held ? held.pg : null;
    if (!pg) {
      pg = jmPage(page, vw, vh);
      const sky = jmSky(pg, pg.back, vw, vh);
      keep(sky.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'forwards' }));
    }
    const bay = robot ? bayBox(robot).bay : null;
    if (bay && bay.getBoundingClientRect) {
      const veilPage = jmLayer(5);
      jmLift(bay);
      const veil = jmHole(pg, bay.getBoundingClientRect(), keep, 0, 600, veilPage);
      if (veilPage && veil) veil.finished.then(() => veilPage.remove(), () => veilPage.remove());
    }
    // above the clouds: a floor of cloud along the bottom (slow, it is far below), a far layer high up, and a near
    // layer of big fast clouds; the click's clouds stay where they are
    const cs = clamp(Math.min(vw, vh) * 0.32, 110, 320), layers = svgEl('g', { opacity: 0 }, pg.back), cloudAnims = [];
    const deck = svgEl('g', {}, layers);
    svgEl('rect', { x: -pg.m, y: px(vh * 0.86), width: px(vw + 2 * pg.m), height: px(vh * 0.14 + pg.m), fill: '#eef6fb', opacity: 0.85 }, deck);
    [[{ n: 9, y0: vh * 0.8, y1: vh * 0.9, size: cs * 1.1, speed: cs * 0.35, op: 0.95 }], [{ n: 7, y0: vh * 0.02, y1: vh * 0.3, size: cs * 0.4, speed: cs * 0.3, op: 0.45, tint: '#f3f8ff' }],
      [{ n: 4, y0: vh * 0.1, y1: vh * 0.85, size: cs * 1.5, speed: cs * 2.4, op: 0.6 }]].forEach(([opt]) => cloudAnims.push(...jmClouds(layers, pg.defs, vw, vh, opt, rnd).anims));
    if (held && held.clouds) held.clouds.querySelectorAll('g').forEach(n => n.getAnimations().forEach(a => cloudAnims.push(a)));
    keep(layers.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, fill: 'forwards' }));
    const fly = { page, pg, vw, vh, cloudAnims };
    fly.timer = setTimeout(() => { if (jmFly === fly) jmFly = null; jmDropFly(fly); }, 30000);
    jmFly = fly;
    await Promise.all(anims.map(a => a.finished.catch(() => {})));
  }

  function skyRoute({ stage, start, slot }) {
    if (!jmPlan || jmPlan.stage !== stage) jmPlan = jmLinePlan(stage, start, slot);
    return jmPlan.route;
  }

  // the formation round the hip guards, in the part's own frame (x ahead, y to its right), in units of the jet size:
  // two jets on the wings, two further out, one behind
  const JM_FORM = [[-1.4, -1.7], [-1.4, 1.7], [-2.6, -3.1], [-2.6, 3.1], [-3.8, 0]];
  // the escort: five glowing birds further out, a little ahead
  const JM_ESCORT = [[0.4, -4.6], [-0.6, -6], [0.4, 4.6], [-0.6, 6], [-1.6, -7.2]];

  function jetTrail({ overlay, pieces, stage, duration }) {
    const plan = jmPlan, fly = jmFly;
    jmPlan = null; jmFly = null;
    if (fly) clearTimeout(fly.timer);
    const group = svgEl('g', { 'aria-hidden': 'true' });
    overlay.insertBefore(group, pieces[0] || null);
    const defs = svgEl('defs', {}, group), trails = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, group);
    const escortG = svgEl('g', {}, group), jetsG = svgEl('g', {}, group), fx = svgEl('g', {}, group);
    const [vw, vh] = jmView(), js = clamp(Math.min(vw, vh) / 520, 0.75, 1.6), unit = 30 * js;
    const jets = JM_TEAM.map((c, i) => pin(jmJet(jetsG, i, js, defs)));
    const escort = JM_TEAM.map((c, i) => {
      const g = pin(svgEl('g', {}, escortG));
      svgEl('circle', { r: px(26 * js), fill: jmGlow(defs, JM_GLOW[i], [[0, 0.8], [0.5, 0.35], [1, 0]]) }, g);
      const b = jmBird(g, i, js * 0.75);
      return { g, b };
    });
    // each jet's contrail: where it has been over the last stretch, drawn as a soft wide ribbon with a bright core
    const ribbons = JM_TEAM.map((c, i) => ({ pts: [], wide: svgEl('path', { stroke: JM_TRAIL[i], 'stroke-width': px(7 * js), opacity: 0.6 }, trails), core: svgEl('path', { stroke: JM_CREAM, 'stroke-width': px(2.2 * js), opacity: 0.8 }, trails) }));
    // a piece's middle in stage pixels: from its transform (translate and scale round its origin)
    function centre(pc, f) {
      const cs = typeof getComputedStyle === 'function' ? getComputedStyle(pc) : null, mt = cs && cs.transform;
      const mm = mt && /matrix\(([^)]+)\)/.exec(mt), org = (pc.style.transformOrigin || '').match(/-?\d*\.?\d+/g);
      if (mm && org && org.length >= 2) {
        const v = mm[1].split(',').map(Number);
        if (v.length === 6 && v.every(Number.isFinite)) return { x: +org[0] + v[4], y: +org[1] + v[5] };
      }
      const q = plan ? jmPlanAt(plan, f) : { x: 0, y: 0 };
      return { x: q.x, y: q.y };
    }
    const start = performance.now();
    let alive = true, raf = 0, boomed = false, slowTimer = 0;
    const cloudAnims = fly ? fly.cloudAnims || [] : [];
    const rate = r => cloudAnims.forEach(a => { try { if (a.updatePlaybackRate) a.updatePlaybackRate(r); else a.playbackRate = r; } catch (e) { /* gone */ } });
    // the sonic boom: a cone of vapour round the part, two shock rings and a quick flash of the sky, and the clouds rush
    // past for a moment
    function boom(x, y, h) {
      const cone = pin(svgEl('g', {}, fx));
      svgEl('path', { d: 'M30 0 Q-6 -46 -52 -58 Q-34 0 -52 58 Q-6 46 30 0 Z', fill: jmGlow(defs, '#ffffff', [[0, 0.9], [0.6, 0.55], [1, 0]]) }, cone);
      svgEl('path', { d: 'M30 0 Q-6 -46 -52 -58 M30 0 Q-6 46 -52 58', fill: 'none', stroke: '#ffffff', 'stroke-width': 2, opacity: 0.8 }, cone);
      cone.animate([{ transform: TF(x, y, 0.6 * js, deg(h)), opacity: 1 }, { transform: TF(x, y, 2.2 * js, deg(h)), opacity: 0 }], { duration: 650, easing: 'ease-out', fill: 'forwards' }).finished.then(() => cone.remove(), () => cone.remove());
      [0, 120].forEach((t, k) => {
        const ring = pin(svgEl('circle', { r: 100, fill: 'none', stroke: '#ffffff', 'stroke-width': k ? 2 : 4, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, fx));
        ring.animate([{ transform: TF(x, y, 0.1), opacity: 0.9 }, { transform: TF(x, y, Math.max(vw, vh) / 100 * 0.9), opacity: 0 }], { duration: 1000, delay: t, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'both' })
          .finished.then(() => ring.remove(), () => ring.remove());
      });
      for (let k = 0; k < 14; k++) {
        const a = h + Math.PI + (k - 7) * 0.12, len = 60 + k % 4 * 30, sx = x + Math.cos(h) * 10, sy = y + Math.sin(h) * 10 + (k - 7) * 6 * js;
        const line = svgEl('path', { d: `M${px(sx)} ${px(sy)} L${px(sx + Math.cos(a) * len * js)} ${px(sy + Math.sin(a) * len * js)}`, stroke: '#ffffff', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.8 }, fx);
        line.animate([{ opacity: 0.8 }, { opacity: 0 }], { duration: 500 + k * 20, fill: 'forwards' }).finished.then(() => line.remove(), () => line.remove());
      }
      if (fly && fly.page) {
        const wash = svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: '#ffffff', opacity: 0 }, fly.page);
        wash.animate([{ opacity: 0 }, { opacity: 0.35, offset: 0.15 }, { opacity: 0 }], { duration: 550, easing: 'ease-out', fill: 'both' }).finished.then(() => wash.remove(), () => wash.remove());
      }
      rate(4);
      slowTimer = setTimeout(() => rate(1), 1300);
    }
    (function frame() {
      if (!alive) return;
      const now = performance.now(), f = clamp((now - start) / duration, 0, 1), q = plan ? jmPlanAt(plan, f) : { h: 0, turn: 0 };
      // the middle of the two guards, and the heading
      let cx = 0, cy = 0;
      pieces.forEach(pc => { const c = centre(pc, f); cx += c.x; cy += c.y; });
      cx /= pieces.length || 1; cy /= pieces.length || 1;
      const h = q.h, ch = Math.cos(h), sh = Math.sin(h);
      // the barrel roll turns the formation round the line of flight: the side offsets swing through zero and over
      const phi = plan && f > plan.roll[0] && f < plan.roll[1] ? (f - plan.roll[0]) / (plan.roll[1] - plan.roll[0]) * Math.PI * 4 : 0, roll = Math.cos(phi);
      const bank = clamp(q.turn * 9, -1.1, 1.1);
      const into = clamp(f / 0.05, 0, 1), out = clamp((0.86 - f) / 0.06, 0, 1);
      jets.forEach((jet, i) => {
        const [ax, ay] = JM_FORM[i], ox = ax * unit, oy = ay * unit * roll * into, x = cx + ch * ox - sh * oy, y = cy + sh * ox + ch * oy;
        const sy = roll * Math.max(0.2, Math.cos(bank));
        jet.setAttribute('transform', `translate(${px(x)} ${px(y)}) rotate(${px(deg(h))}) scale(${(0.4 + 0.6 * into).toFixed(3)} ${((Math.abs(sy) < 0.12 ? 0.12 * Math.sign(sy || 1) : sy) * (0.4 + 0.6 * into)).toFixed(3)})`);
        jet.setAttribute('opacity', px(out));
        const rb = ribbons[i];
        if (out > 0) rb.pts.push({ x: x - ch * 24 * js, y: y - sh * 24 * js, t: now });
        while (rb.pts.length && now - rb.pts[0].t > 1500) rb.pts.shift();
        if (rb.pts.length > 60) rb.pts.splice(0, rb.pts.length - 60);
        const d = rb.pts.length > 1 ? rb.pts.map((p, k) => `${k ? 'L' : 'M'}${px(p.x)} ${px(p.y)}`).join(' ') : '';
        rb.wide.setAttribute('d', d); rb.core.setAttribute('d', d);
      });
      // the escort birds: in from the side, flying alongside, then peeling away up and out before the bay
      const peel = clamp((f - 0.74) / 0.12, 0, 1);
      escort.forEach(({ g }, i) => {
        const [ax, ay] = JM_ESCORT[i], side = ay < 0 ? -1 : 1, ox = ax * unit + peel * unit * 6, oy = ay * unit * (0.6 + 0.4 * into) + side * peel * unit * 8;
        const x = cx + ch * ox - sh * oy, y = cy + sh * ox + ch * oy, flap = 0.55 + 0.45 * Math.abs(Math.sin(now / (150 + i * 30)));
        g.setAttribute('transform', `translate(${px(x)} ${px(y)}) rotate(${px(deg(h) + side * peel * 40)}) scale(1 ${flap.toFixed(3)})`);
        g.setAttribute('opacity', px(clamp(f / 0.08, 0, 1) * (1 - peel)));
      });
      if (plan && !boomed && f >= plan.boom) { boomed = true; boom(cx, cy, h); }
      raf = requestAnimationFrame(frame);
    })();
    return () => {
      alive = false; cancelAnimationFrame(raf);
      clearTimeout(slowTimer); rate(1);
      // the flight overlay hides at contact, so the contrails fade on a layer of their own
      const layer = svgEl('svg', { 'aria-hidden': 'true' });
      layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:6';
      stage.appendChild(layer); layer.appendChild(group);
      jetsG.remove(); escortG.remove();
      group.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' }).finished.then(() => layer.remove(), () => layer.remove());
      // the sky stays up for the landing, which takes it over at contact; if no landing does, it fades
      if (fly) {
        clearTimeout(fly.timer);
        jmLand = fly;
        fly.timer = setTimeout(() => {
          if (jmLand !== fly) return;
          jmLand = null;
          fly.page.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' }).finished.then(() => fly.page.remove(), () => fly.page.remove());
        }, 1500);
      }
    };
  }

  // Jetman landing (robot units, the bay's 400 x 560 drawing, from contact): the hip guards pop loose and hover while
  // the bay turns into a flight deck (sky above the horizon, the deck running down to the robot's feet, its lines and
  // two rows of landing lights chasing towards the robot, an arrester wire); out on the page giant wings spread from
  // behind the robot; the five jets fly in and dock round the hip guards; the guards slide home, the jets merge into
  // them, the wings beat and fold; feathers drift down over everything and settle, and everything fades out together.
  const JML = { pop: 0, popMs: 420, deck: 150, deckMs: 900, lights: 900, lightsGap: 1200, wings: 1500, wingsMs: 1200, beat: 4300, beatMs: 800,
    dock: [2300, 2620, 2840, 3250, 3420], dockMs: 900, home: 4900, homeMs: 600, merge: [5600, 5700, 5760, 5900, 5960], swap: 6200,
    fold: 6900, foldMs: 900, feathers: 7300, fadeOut: 10900, end: 11900 };
  // where the jets dock, round the two hip guards (robot units), and the way each comes in from
  const JM_DOCK = [[128, 300], [272, 300], [160, 350], [240, 350], [200, 330]];

  function jmLanding({ robot, part: flown }) {
    const L = JML, anims = [], keep = a => { anims.push(a); return a; };
    const o = ms => clamp(ms / L.end, 0, 1);
    const { vb, bay: owner } = bayBox(robot);
    jmLift(owner);
    const part = robot.querySelector('[data-part-number="12"]') || flown;
    // visibility, not opacity: the install job puts the part's opacity back when it ends, which in the app is at contact
    if (part) part.style.visibility = 'hidden';
    const layer = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, robot);
    const ldefs = svgEl('defs', {}, layer);
    const bayEl = robot.parentNode && robot.parentNode.namespaceURI === robot.namespaceURI ? robot.parentNode : null;
    const back = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    if (bayEl) bayEl.insertBefore(back, robot); else robot.insertBefore(back, robot.firstChild);
    const left = vb.x, right = vb.x + vb.width, top = vb.y, bottom = vb.y + vb.height, W = vb.width, rnd = jmRandom(1991);
    const U = x => left + W * x / 400;

    // the flight deck: sky down to a horizon, the deck below it in perspective, its edge lines and dashed centre line
    // running to the robot's feet, two rows of landing lights that chase towards the robot, and an arrester wire
    const deck = svgEl('g', {}, back), hz = top + vb.height * 0.42, vx = U(200);
    // the bay's sky uses the page sky's own gradient, laid over the whole screen height, so at the bay's edges the
    // two skies are the same colour and the bay reads as a window on the page's sky, not a separate picture
    const cm = robot.getScreenCTM ? robot.getScreenCTM() : null, vh0 = jmView()[1];
    const skyY = ys => (cm && cm.d ? (ys - cm.f) / cm.d : top + (bottom - top) * ys / vh0);
    const sid = randomId('jm-deck-sky-'), sg = svgEl('linearGradient', { id: sid, gradientUnits: 'userSpaceOnUse', x1: 0, y1: px(skyY(0)), x2: 0, y2: px(skyY(vh0)) }, ldefs);
    JM_SKY_STOPS.forEach(([off, c]) => svgEl('stop', { offset: off, 'stop-color': c }, sg));
    svgEl('rect', { x: left, y: top, width: W, height: hz - top, fill: `url(#${sid})` }, deck);
    // the page's clouds drift on through the bay's sky too: the same clouds (same seed, started together), drawn in
    // screen units under the inverse of the robot's screen transform, so a cloud crossing the bay's edge carries on
    // inside it instead of slipping behind the bay
    const [vw0] = jmView(), cs0 = clamp(Math.min(vw0, vh0) * 0.32, 110, 320), hs0 = cm ? cm.b * vx + cm.d * hz + cm.f : vh0 * 0.5;
    const skyClouds = (parent, defs) => {
      const r = jmRandom(1972);
      jmClouds(parent, defs, vw0, vh0, { n: 6, y0: vh0 * 0.05, y1: vh0 * 0.5, size: cs0 * 0.55, speed: cs0 * 0.3, op: 0.55 }, r);
      jmClouds(parent, defs, vw0, vh0, { n: 7, y0: hs0 - cs0 * 0.28, y1: hs0 - cs0 * 0.12, size: cs0 * 1.1, speed: cs0 * 0.2, op: 0.85 }, r);
    };
    if (cm) {
      const det = cm.a * cm.d - cm.b * cm.c || 1, ia = cm.d / det, ib = -cm.b / det, ic = -cm.c / det, id = cm.a / det;
      const ie = -(ia * cm.e + ic * cm.f), iff = -(ib * cm.e + id * cm.f);
      const inBay = svgEl('g', { transform: `matrix(${[ia, ib, ic, id, ie, iff].map(v => +v.toFixed(6)).join(' ')})` }, deck);
      skyClouds(inBay, ldefs);
    }
    svgEl('rect', { x: left, y: hz - 14, width: W, height: 14, fill: '#eef6fb', opacity: 0.9 }, deck);
    const nearL = left - W * 0.1, nearR = right + W * 0.1, farL = vx - W * 0.16, farR = vx + W * 0.16;
    svgEl('path', { d: `M${px(farL)} ${px(hz)} L${px(farR)} ${px(hz)} L${px(nearR)} ${px(bottom)} L${px(nearL)} ${px(bottom)} Z`, fill: '#3b424b' }, deck);
    svgEl('path', { d: `M${left} ${px(hz)} L${px(farL)} ${px(hz)} L${px(nearL)} ${px(bottom)} L${left} ${bottom} Z M${right} ${px(hz)} L${px(farR)} ${px(hz)} L${px(nearR)} ${px(bottom)} L${right} ${bottom} Z`, fill: '#2b3138' }, deck);
    const lane = (u, v) => [farL + (farR - farL) * u + ((nearL + (nearR - nearL) * u) - (farL + (farR - farL) * u)) * v, hz + (bottom - hz) * v];
    [0.06, 0.94].forEach(u => { const [a, b] = lane(u, 0), [c, d] = lane(u, 1); svgEl('path', { d: `M${px(a)} ${px(b)} L${px(c)} ${px(d)}`, stroke: '#f2c230', 'stroke-width': 3 }, deck); });
    for (let k = 0; k < 9; k++) {
      const v0 = Math.pow(k / 9, 1.6), v1 = Math.pow((k + 0.5) / 9, 1.6), [a, b] = lane(0.5, v0), [c, d] = lane(0.5, v1);
      svgEl('path', { d: `M${px(a)} ${px(b)} L${px(c)} ${px(d)}`, stroke: '#f4f4f8', 'stroke-width': px(1.5 + v1 * 4), opacity: 0.85 }, deck);
    }
    const lights = svgEl('g', {}, deck), nLights = 9, runs = Math.max(1, Math.floor((L.fadeOut - L.lights) / L.lightsGap));
    for (let k = 0; k < nLights; k++) {
      const v = Math.pow(k / (nLights - 1), 1.5);
      [0.0, 1.0].forEach(u => {
        const [x, y] = lane(u, v), r = 2 + v * 5;
        svgEl('circle', { cx: px(x), cy: px(y), r: px(r), fill: '#5a4a1e' }, lights);
        const lamp = svgEl('circle', { cx: px(x), cy: px(y), r: px(r * 1.6), fill: jmGlow(ldefs, '#ffe58a'), opacity: 0 }, lights);
        keep(lamp.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 0, offset: 0.4 }, { opacity: 0 }], { duration: L.lightsGap, delay: L.lights + k * 90, iterations: runs, fill: 'none' }));
      });
    }
    const wy = bottom - 34, [wl] = lane(0.04, (wy - hz) / (bottom - hz)), [wr] = lane(0.96, (wy - hz) / (bottom - hz));
    const wire = svgEl('path', { d: `M${px(wl)} ${px(wy)} L${px(wr)} ${px(wy)}`, stroke: '#c9ced6', 'stroke-width': 2.4 }, deck);
    [wl, wr].forEach(x => svgEl('circle', { cx: px(x), cy: px(wy), r: 5, fill: '#6b7380', stroke: '#c9ced6', 'stroke-width': 1.5 }, deck));
    wire.style.transformBox = 'view-box'; wire.style.transformOrigin = `${px(vx)}px ${px(wy)}px`;
    keep(wire.animate([{ transform: 'scale(1, 1)' }, { transform: 'translateY(5px)' }, { transform: 'translateY(-3px)' }, { transform: 'translateY(1.5px)' }, { transform: 'translateY(0px)' }], { duration: 600, delay: L.home + L.homeMs, easing: 'ease-out' }));
    keep(deck.animate([{ opacity: 0 }, { opacity: 0, offset: o(L.deck) }, { opacity: 1, offset: o(L.deck + L.deckMs) }, { opacity: 1, offset: o(L.fadeOut) }, { opacity: 0 }], { duration: L.end, easing: 'linear', fill: 'both' }));

    // the hip guards, as copies of the real part cut in half: they pop loose at contact, hover, then slide home
    const loose = svgEl('g', {}, layer), halves = [];
    if (part && part.cloneNode) {
      [-1, 1].forEach(side => {
        const id = randomId('jm-half-');
        svgEl('rect', { x: side < 0 ? -200 : 200, y: -200, width: 400, height: 960 }, svgEl('clipPath', { id, clipPathUnits: 'userSpaceOnUse' }, ldefs));
        const hg = svgEl('g', {}, loose), copy = part.cloneNode(true);
        copy.removeAttribute('id'); copy.removeAttribute('data-part-number'); copy.style.visibility = ''; copy.style.opacity = '';
        copy.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
        const clip = svgEl('g', { 'clip-path': `url(#${id})` }, hg);
        clip.appendChild(copy);
        const ox = side < 0 ? 162 : 238;
        hg.style.transformBox = 'view-box'; hg.style.transformOrigin = `${ox}px 312px`;
        const P = (dx, dy, r) => `translate(${px(dx)}px, ${px(dy)}px) rotate(${px(r)}deg)`, out = side * 24;
        const frames = [{ transform: P(0, 0, 0), offset: 0, easing: 'cubic-bezier(.1,.8,.3,1)' }, { transform: P(out, -14, -side * 12), offset: o(L.popMs) }];
        for (let t = L.popMs + 500, n = 0; t < L.home - 200; t += 500, n++) frames.push({ transform: P(out + side * (n % 2 ? 2 : -2), -14 + (n % 2 ? -5 : 5), -side * (12 + (n % 2 ? 3 : -3))), offset: o(t), easing: 'ease-in-out' });
        frames.push({ transform: P(out, -14, -side * 12), offset: o(L.home), easing: 'cubic-bezier(.6,0,.4,1)' }, { transform: P(0, 0, 0), offset: o(L.home + L.homeMs) }, { transform: P(0, 0, 0) });
        keep(hg.animate(frames, { duration: L.end, fill: 'both' }));
        halves.push(hg);
      });
      keep(loose.animate([{ opacity: 1 }, { opacity: 1, offset: o(L.swap) }, { opacity: 0, offset: o(L.swap + 1) }, { opacity: 0 }], { duration: L.end, fill: 'both' }));
    }
    let revealTimer = 0;
    if (part) revealTimer = setTimeout(() => { part.style.visibility = ''; }, L.swap);

    // the jets dock: each flies in from above the bay, turns nose up and latches beside a guard with a ring in its
    // colour; once the guards are home they merge into them in a spark of light
    const jetsG = svgEl('g', {}, layer);
    JM_DOCK.forEach(([dx, dy], i) => {
      const t = L.dock[i], side = dx < 200 ? -1 : dx > 200 ? 1 : 0, a = { x: dx + side * 150 + (side ? 0 : 120), y: top - 40 }, c = { x: dx + side * 60, y: dy - 120 }, b = { x: dx, y: dy };
      const jet = pin(jmJet(jetsG, i, 0.95, ldefs));
      const frames = jmCurve(a, c, b, 12, 1).map(fr => ({ ...fr, opacity: 1 }));
      frames[frames.length - 1] = { transform: TF(b.x, b.y, 1, -90), opacity: 1, offset: 1 };
      const tIn = (ms) => o(t + ms);
      const kf = [{ transform: frames[0].transform, opacity: 0, offset: 0 }, { transform: frames[0].transform, opacity: 0, offset: tIn(0) }];
      frames.forEach(fr => kf.push({ ...fr, offset: tIn(L.dockMs * fr.offset) }));
      const mg = L.merge[i];
      kf.push({ transform: TF(b.x, b.y, 1, -90), opacity: 1, offset: o(mg) }, { transform: TF(b.x + (dx < 200 ? 16 : dx > 200 ? -16 : 0), b.y - 12, 0.25, -90), opacity: 0, offset: o(mg + 320) }, { transform: TF(b.x, b.y - 12, 0.25, -90), opacity: 0, offset: 1 });
      for (let k = 1; k < kf.length; k++) kf[k].offset = Math.max(kf[k].offset, kf[k - 1].offset);
      keep(jet.animate(kf, { duration: L.end, easing: 'linear', fill: 'both' }));
      [[t + L.dockMs, JM_GLOW[i], 26], [mg + 280, '#ffffff', 34]].forEach(([tt, col, rr]) => {
        const ring = pin(svgEl('circle', { r: rr, fill: 'none', stroke: col, 'stroke-width': 3, opacity: 0 }, layer));
        keep(ring.animate([{ transform: TF(b.x, b.y, 0.3), opacity: 1 }, { transform: TF(b.x, b.y, 1.6), opacity: 0 }], { duration: 520, delay: tt, easing: 'ease-out', fill: 'forwards' }));
      });
    });
    // the guards lock in with a sky-blue glint
    [162, 238].forEach(x => {
      const g = pin(svgEl('circle', { r: 34, fill: jmGlow(ldefs, JM_SKY), opacity: 0 }, layer));
      keep(g.animate([{ transform: TF(x, 312, 0.4), opacity: 1 }, { transform: TF(x, 312, 1.8), opacity: 0 }], { duration: 700, delay: L.swap, easing: 'ease-out', fill: 'forwards' }));
    });

    // the page: the sky again round the bay, the wings behind the robot, and the falling feathers over everything
    const m = robot.getScreenCTM ? robot.getScreenCTM() : null;
    const [vw, vh] = jmView();
    // the flight's sky stays up over the landing's own sky, which is there at full strength from contact, and fades
    // off it; the sky never fades out and back in, so the page never shows through (that flickered on Fiveman)
    const fly = jmLand;
    if (fly) { clearTimeout(fly.timer); jmLand = null; }
    const backPage = m ? jmLayer(4) : null, front = m ? jmLayer(null) : null;
    const br = owner && owner.getBoundingClientRect ? owner.getBoundingClientRect() : null;
    if (fly) {
      if (backPage) { fly.page.style.zIndex = '5'; fly.page.parentNode.appendChild(fly.page); }
      fly.page.animate([{ opacity: 1 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], { duration: 1000, easing: 'ease-in', fill: 'forwards' }).finished.then(() => fly.page.remove(), () => fly.page.remove());
    }
    if (backPage && front && br) {
      const pg = jmPage(backPage, vw, vh);
      jmHole(pg, br, keep);
      const sky = svgEl('g', {}, pg.back);
      jmSky(pg, sky, vw, vh);
      // the flight deck runs on past the bay across the whole page: the same horizon, the same vanishing point, the
      // deck's edge lines, centre line and landing lights carried on out to the screen edges and down to the bottom,
      // so the bay is a window on one big carrier deck rather than a picture cut off from the sky round it
      const S2 = (x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f], [, hs] = S2(vx, hz), ds = Math.abs(m.d) || 1;
      skyClouds(sky, pg.defs);
      const pdeck = svgEl('g', {}, pg.back);
      // v for a screen height: the deck's depth runs on past the bay's bottom (v > 1) down to the screen's bottom
      const vEnd = Math.max(1, ((vh + 30 - m.f) / ds - hz) / (bottom - hz));
      const P = (u, v) => S2(...lane(u, v));
      svgEl('rect', { x: -pg.m, y: px(hs), width: px(vw + 2 * pg.m), height: px(Math.max(0, vh - hs + pg.m)), fill: '#2b3138' }, pdeck);
      // the deck's darker centre lane (between lane u = 0 and u = 1), the haze on the horizon and the yellow edge lines
      const [a0, b0] = P(0, 0), [a1, b1] = P(1, 0), [c1, d1] = P(1, vEnd), [c0, d0] = P(0, vEnd);
      svgEl('path', { d: `M${px(a0)} ${px(b0)} L${px(a1)} ${px(b1)} L${px(c1)} ${px(d1)} L${px(c0)} ${px(d0)} Z`, fill: '#3b424b' }, pdeck);
      svgEl('rect', { x: -pg.m, y: px(hs - 14 * ds), width: px(vw + 2 * pg.m), height: px(14 * ds), fill: '#eef6fb', opacity: 0.9 }, pdeck);
      [0.06, 0.94].forEach(u => { const [x0, y0] = P(u, 0), [x1, y1] = P(u, vEnd); svgEl('path', { d: `M${px(x0)} ${px(y0)} L${px(x1)} ${px(y1)}`, stroke: '#f2c230', 'stroke-width': px(3 * ds) }, pdeck); });
      for (let k = 0; k < 9 * vEnd; k++) {
        const v0 = Math.pow(k / 9, 1.6), v1 = Math.pow((k + 0.5) / 9, 1.6);
        if (v0 > vEnd) break;
        const [x0, y0] = P(0.5, v0), [x1, y1] = P(0.5, Math.min(v1, vEnd));
        svgEl('path', { d: `M${px(x0)} ${px(y0)} L${px(x1)} ${px(y1)}`, stroke: '#f4f4f8', 'stroke-width': px((1.5 + v1 * 4) * ds), opacity: 0.85 }, pdeck);
      }
      // the landing lights carry on down the deck's two edges, chasing on from the bay's own rows
      const nPage = Math.ceil((nLights - 1) * Math.pow(vEnd, 1 / 1.5));
      for (let k = 0; k <= nPage; k++) {
        const v = Math.pow(k / (nLights - 1), 1.5);
        if (v > vEnd) break;
        [0, 1].forEach(u => {
          const [x, y] = P(u, v), r = (2 + v * 5) * ds;
          svgEl('circle', { cx: px(x), cy: px(y), r: px(r), fill: '#5a4a1e' }, pdeck);
          const lamp = svgEl('circle', { cx: px(x), cy: px(y), r: px(r * 1.6), fill: jmGlow(pg.defs, '#ffe58a'), opacity: 0 }, pdeck);
          keep(lamp.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 0, offset: 0.4 }, { opacity: 0 }], { duration: L.lightsGap, delay: L.lights + k * 90, iterations: runs, fill: 'none' }));
        });
      }
      keep(pdeck.animate([{ opacity: 0 }, { opacity: 0, offset: o(L.deck) }, { opacity: 1, offset: o(L.deck + L.deckMs) }, { opacity: 1, offset: o(L.fadeOut) }, { opacity: 0 }], { duration: L.end, easing: 'linear', fill: 'both' }));
      keep(sky.animate([{ opacity: fly ? 1 : 0 }, { opacity: 1, offset: o(700) }, { opacity: 1, offset: o(L.fadeOut) }, { opacity: 0 }], { duration: L.end, easing: 'linear', fill: 'both' }));

      // the wings: from behind the robot's back, tilted up; a beat, then they fold. Both the same length, in scale
      // with the robot (most of its height), whatever room each side has on the page
      const sx = m.a * 200 + m.c * 120 + m.e, sy = m.b * 200 + m.d * 120 + m.f;
      const rb = robot.getBoundingClientRect ? robot.getBoundingClientRect() : null, rh = rb && rb.height ? rb.height : br.height;
      const Lw = Math.max(40, rh * 0.7);
      [-1, 1].forEach(side => {
        const wing = pin(svgEl('g', {}, pg.back));
        jmWing(wing, Lw);
        const S = (s, r, ssy = s, op = 1) => ({ transform: TF(sx, sy, side * s, side * r, ssy), opacity: op });
        keep(wing.animate([{ ...S(0.05, 10, 0.2, 0), offset: 0 }, { ...S(0.05, 10, 0.2, 0), offset: o(L.wings) }, { ...S(0.05, 10, 0.2, 1), offset: o(L.wings + 1), easing: 'cubic-bezier(.2,.7,.3,1)' },
          { ...S(1.04, -34, 1.02), offset: o(L.wings + L.wingsMs * 0.75), easing: 'ease-in-out' }, { ...S(1, -30), offset: o(L.wings + L.wingsMs) },
          { ...S(1, -30), offset: o(L.beat), easing: 'ease-in-out' }, { ...S(1, -44, 0.8), offset: o(L.beat + L.beatMs * 0.4) }, { ...S(1, -22, 1.04), offset: o(L.beat + L.beatMs * 0.75) }, { ...S(1, -30), offset: o(L.beat + L.beatMs) },
          { ...S(1, -30), offset: o(L.fold), easing: 'ease-in' }, { ...S(0.05, 20, 0.2, 0), offset: o(L.fold + L.foldMs) }, { ...S(0.05, 20, 0.2, 0), offset: 1 }],
        { duration: L.end, easing: 'linear', fill: 'both' }));
      });
      // a gust off the wings as they beat: a pale arc each side
      [-1, 1].forEach(side => {
        const arc = pin(svgEl('path', { d: 'M0 -60 Q40 0 0 60', fill: 'none', stroke: '#ffffff', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0 }, pg.back));
        keep(arc.animate([{ transform: TF(sx + side * 60, sy, side), opacity: 0.8 }, { transform: TF(sx + side * vw * 0.45, sy + 20, side * 2.4), opacity: 0 }], { duration: 800, delay: L.beat + L.beatMs * 0.4, easing: 'ease-out', fill: 'forwards' }));
      });

      // feathers drift down over the whole screen, swaying, and settle low on the page, then fade with everything
      const fall = svgEl('g', {}, front), sc = clamp(Math.min(vw, vh) / 480, 0.75, 1.7);
      for (let k = 0; k < 38; k++) {
        const i = k % 5, f = pin(jmLooseFeather(fall, JM_TEAM[i], JM_EDGE[i], 15 * sc * (0.7 + rnd() * 0.6)));
        const x0 = rnd() * vw, y1 = vh * (0.55 + rnd() * 0.4), sway = 20 + rnd() * 40, t = L.feathers + rnd() * 1800, ms = 2600 + rnd() * 1400, rot = rnd() * 360, frames = [];
        for (let n = 0; n <= 10; n++) { const u = n / 10, e = 1 - Math.pow(1 - u, 1.6); frames.push({ transform: TF(x0 + Math.sin(u * Math.PI * 3 + k) * sway * (1 - u * 0.6), -60 + (y1 + 60) * e, 1, rot + Math.sin(u * Math.PI * 3 + k) * 50), offset: u }); }
        keep(f.animate(frames, { duration: ms, delay: t, easing: 'linear', fill: 'both' }));
      }
      keep(fall.animate([{ opacity: 1 }, { opacity: 1, offset: o(L.fadeOut) }, { opacity: 0 }], { duration: L.end, fill: 'both' }));
    }
    return Promise.allSettled(anims.map(x => x.finished)).then(() => {
      clearTimeout(revealTimer);
      if (part) part.style.visibility = '';
      layer.remove(); back.remove();
      jmDrop();
      if (backPage) backPage.remove();
      if (front) front.remove();
    });
  }

  // click: the tear into sky, the wings, the five birds, the contrails, the rift driven shut, the wave, the feather
  // storm; flight: above the clouds in formation with the jets, a loop, a sonic boom and a barrel roll, the bird escort;
  // landing: the flight deck, the wings behind the robot, the jets docking, the falling feathers
  themes.jetman = { charge: skyClick, flight: { duration: JM_FLY.duration, cue: skyCue, route: skyRoute, easing: 'linear', wake: false, trail: jetTrail, land: jmLanding } };
})(typeof window !== 'undefined' ? window : globalThis);
