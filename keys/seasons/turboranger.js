// Turboranger (1989), a new key (Axel, 2026-12-12: 14 of 17 picks). Premise only: high schoolers who drive turbo
// cars against demons sealed long ago. Click: the page turns into a race track with the key on pole, old seal marks
// round the page crack open, a giant rev gauge fills the screen behind the key, five cars in the team's colours drive
// in and circle the key, five start lights in the team's colours light one by one while the wheel spins in place in a
// burnout and smoke rolls across the screen; the lights go green, the wheel grips and turns, the key's light pushes the
// seals back and the cars launch. Flight: a circuit is laid along the racing line, the part drifts through its corners
// leaving tyre marks, the five cars race alongside and peel off near the bay, and the page streaks with speed while
// the part leaves afterimages. Landing: the plating flies apart into five panels in the team's colours, the bay turns
// into a pit garage, the panels slide in and lock together, two pit arms bolt them on with wrench spins and sparks, a
// giant checkered flag sweeps the screen, headlights flash on across the chest with exhaust flames out of the sides,
// and a streak of light runs a victory lap round the bay.
// Registers its theme in SentaiKeyTurnKit.themes; keys/key-turn.js plays it (see docs/DESIGN.md, "Part install").
(function (root) {
  'use strict';
  const { themes, svgEl, randomId, mix, bayBox, pageLayer } = root.SentaiKeyTurnKit;

  const TB_TEAM = ['#e5383b', '#2b2b35', '#2f7fe0', '#f2c230', '#ff7ab8'];   // red, black, blue, yellow, pink
  const TB_EDGE = ['#ffb3a8', '#c4c4d4', '#b8d8ff', '#fff0b0', '#ffd0e6'];   // a light rim, so the black car shows on the dark page
  // each car on the grid: how hard it revs and twitches, how it creeps forward, when it gets away at green and how
  // hard; red fishtails, black is clean, blue jumps the start, yellow spins its wheels, pink gets away first
  const TB_GRID = [
    { rev: 3.5, twitch: 6, creep: 0.05, creepMs: 520, delay: 170, launchMs: 1000, punch: 2, fish: 22 },
    { rev: 1.2, twitch: 1, creep: 0.02, creepMs: 900, delay: 90, launchMs: 950, punch: 2, fish: 0 },
    { rev: 3, twitch: 4, creep: 0.04, creepMs: 380, delay: 260, launchMs: 900, punch: 2.2, fish: 0, jump: true },
    { rev: 2.5, twitch: 3, creep: 0.03, creepMs: 640, delay: 600, launchMs: 820, punch: 2.4, fish: 6, spin: true },
    { rev: 1, twitch: 1, creep: 0.015, creepMs: 760, delay: 0, launchMs: 720, punch: 1.7, fish: 0 },
  ];
  const TB_GLOW = ['#ff5a4e', '#b4b8cc', '#5aa2ff', '#ffd75a', '#ff9ccc'];   // the lights' glow (the black member's is silver)
  const TB_NIGHT = '#0e0f14', TB_TARMAC = '#262830', TB_LINE = '#eef1f6', TB_KERB = '#e23b33', TB_GREEN = '#3df06a';
  const TB_SEAL = '#c9a2ff', TB_SEAL_DARK = '#5b3f86', TB_HOT = '#FA785A', TB_LIGHT = '#fff6e0', TB_SMOKE = '#d4d8e0';
  const TB_HUB = [120, 118];                                                // the wheel's hub on the key

  const px = v => (+v).toFixed(1);
  // turn and scale round the layer's own 0 0, so every transform carries its own translate
  const pin = node => { node.style.transformBox = 'view-box'; node.style.transformOrigin = '0px 0px'; return node; };
  const TF = (x, y, s = 1, r = 0, sy = s) => `translate(${px(x)}px, ${px(y)}px) rotate(${px(r)}deg) scale(${(+s).toFixed(3)}, ${(+sy).toFixed(3)})`;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const deg = r => r * 180 / Math.PI;
  function tbRandom(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  // a tongue of flame pointing up, its base at 0 0
  const tbTongue = (w, h) => `M${px(-w)} 0 Q${px(-w * 1.1)} ${px(-h * 0.45)} ${px(-w * 0.35)} ${px(-h * 0.7)} Q0 ${px(-h * 1.05)} ${px(w * 0.35)} ${px(-h * 0.7)} Q${px(w * 1.1)} ${px(-h * 0.45)} ${px(w)} 0 Q0 ${px(h * 0.18)} ${px(-w)} 0 Z`;
  // A soft fill for smoke and glows: a radial fade to clear, in place of a blur filter (filters on big or moving
  // shapes made the Maskman page flicker on a phone).
  function tbGlow(defs, colour, stops) {
    const id = randomId('tb-glow-'), g = svgEl('radialGradient', { id }, defs);
    (stops || [[0, 1], [0.45, 0.7], [0.75, 0.25], [1, 0]]).forEach(([off, op]) => svgEl('stop', { offset: off, 'stop-color': colour, 'stop-opacity': op }, g));
    return `url(#${id})`;
  }
  function tbLayer(z) { const p = pageLayer(); if (p && z != null) p.style.zIndex = String(z); return p; }
  const tbView = () => [typeof innerWidth === 'number' ? innerWidth : 800, typeof innerHeight === 'number' ? innerHeight : 600];

  // The track page: a layer at z-index 4, above the bench and the bay but under the flying part (its overlay is at 5).
  // Everything on it sits in one group behind a clip path, an outline of the window with holes cut (even-odd) where
  // the key and the bay show through.
  function tbPage(page, vw, vh) {
    const defs = svgEl('defs', {}, page), id = randomId('tb-page-'), m = 60;
    const outer = `M${-m} ${-m} H${px(vw + m)} V${px(vh + m)} H${-m} Z`, holes = [];
    const cut = svgEl('path', { d: outer, 'clip-rule': 'evenodd' }, svgEl('clipPath', { id, clipPathUnits: 'userSpaceOnUse' }, defs));
    const back = svgEl('g', { 'clip-path': `url(#${id})` }, page);
    const night = svgEl('rect', { x: -m, y: -m, width: px(vw + 2 * m), height: px(vh + 2 * m), fill: TB_NIGHT, opacity: 0 }, back);
    return { page, defs, back, night, cut(d) { holes.push(d); cut.setAttribute('d', outer + ' ' + holes.join(' ')); } };
  }
  const tbMapPath = (d, f) => d.replace(/(-?\d*\.?\d+)[ ,]+(-?\d*\.?\d+)/g, (_, x, y) => f(+x, +y).map(px).join(' '));
  // a hole in the page, there at once; with t, a veil fades from t over ms, so it seems to open (on veilPage when
  // given, a layer of its own above a lifted bay)
  function tbHole(pg, r, keep, t, ms, veilPage) {
    pg.cut(`M${px(r.left)} ${px(r.top)} H${px(r.left + r.width)} V${px(r.top + r.height)} H${px(r.left)} Z`);
    if (t == null) return null;
    const veil = svgEl('rect', { x: px(r.left), y: px(r.top), width: px(r.width), height: px(r.height), fill: TB_NIGHT, opacity: 0.94 }, veilPage || pg.page);
    return keep(veil.animate([{ opacity: 0.94 }, { opacity: 0 }], { duration: ms, delay: t, fill: 'both' }));
  }
  // While the flight and the landing run, the bay is lifted above the track page (z-index 5 against the page's 4),
  // so the robot never shows only through a hole in the page (it blinked on a phone when it did, on Maskman). Put
  // back when the landing ends, or after a minute.
  let tbLifted = null;
  function tbLift(bay) {
    if (!bay || !bay.style) return;
    if (!tbLifted || tbLifted.bay !== bay) {
      tbDrop();
      tbLifted = { bay, position: bay.style.position, zIndex: bay.style.zIndex };
      bay.style.position = 'relative'; bay.style.zIndex = '5';
    }
    clearTimeout(tbLifted.timer);
    tbLifted.timer = setTimeout(tbDrop, 60000);
  }
  function tbDrop() {
    const l = tbLifted;
    if (!l) return;
    tbLifted = null; clearTimeout(l.timer);
    l.bay.style.position = l.position; l.bay.style.zIndex = l.zIndex;
  }
  function tbShake(nodes, t, ms, amp, keep) {
    const rnd = tbRandom(89), frames = [];
    for (let n = 0; n <= 12; n++) {
      const a = amp * (1 - n / 12);
      frames.push({ transform: n === 12 ? 'translate(0px, 0px)' : `translate(${px((rnd() * 2 - 1) * a)}px, ${px((rnd() * 2 - 1) * a)}px)` });
    }
    nodes.filter(Boolean).forEach(node => keep(node.animate(frames, { duration: ms, delay: t, easing: 'linear' })));
  }

  // A turbo car seen from above, pointing along +x, about 52 long with its middle at 0 0: wheels, soft headlight
  // beams, the body in the member's colour with a light rim, a white stripe, the cockpit and the rear wing.
  function tbCar(parent, i) {
    const g = svgEl('g', {}, parent), c = TB_TEAM[i], rim = TB_EDGE[i];
    svgEl('path', { d: 'M22 -6 L66 -18 L66 18 L22 6 Z', fill: TB_LIGHT, opacity: 0.13 }, g);
    [[-13, -10], [-13, 10], [12, -9.5], [12, 9.5]].forEach(([x, y]) => svgEl('rect', { x: x - 5, y: y - 3, width: 10, height: 6, rx: 2, fill: '#08080c' }, g));
    svgEl('path', { d: 'M-22 -8 Q-24 0 -22 8 L-4 10 Q14 9 22 5 Q26 0 22 -5 Q14 -9 -4 -10 Z', fill: c, stroke: rim, 'stroke-width': 1.4 }, g);
    svgEl('path', { d: 'M-20 0 H21', stroke: '#ffffff', 'stroke-width': 2.2, opacity: 0.55 }, g);
    svgEl('path', { d: 'M-7 -5.5 Q4 -5.5 9 0 Q4 5.5 -7 5.5 Z', fill: '#121a2a', stroke: rim, 'stroke-width': 0.8 }, g);
    svgEl('rect', { x: -27, y: -11, width: 4.5, height: 22, rx: 1.5, fill: mix(c, '#000000', 0.3), stroke: rim, 'stroke-width': 0.8 }, g);
    [-4.2, 4.2].forEach(y => svgEl('circle', { cx: 21.5, cy: y, r: 1.7, fill: TB_LIGHT }, g));
    return g;
  }

  // An old seal mark: rings, ticks and a diamond, dull violet, with three cracks that split open and a light that
  // leaks from them. Drawn round 0 0 with radius r.
  function tbSeal(parent, defs, r, seed) {
    const rnd = tbRandom(seed), g = pin(svgEl('g', { opacity: 0 }, parent));
    const glow = svgEl('circle', { r: px(r * 1.7), fill: tbGlow(defs, TB_SEAL), opacity: 0 }, g);
    const body = svgEl('g', { fill: 'none', stroke: TB_SEAL_DARK, 'stroke-linecap': 'round' }, g);
    svgEl('circle', { r: px(r), 'stroke-width': px(Math.max(2, r * 0.07)) }, body);
    svgEl('circle', { r: px(r * 0.78), 'stroke-width': px(Math.max(1.2, r * 0.035)) }, body);
    for (let k = 0; k < 16; k++) {
      const a = k * Math.PI / 8, r0 = r * 0.8, r1 = r * (k % 2 ? 0.9 : 0.97);
      svgEl('path', { d: `M${px(Math.cos(a) * r0)} ${px(Math.sin(a) * r0)} L${px(Math.cos(a) * r1)} ${px(Math.sin(a) * r1)}`, 'stroke-width': px(Math.max(1, r * 0.03)) }, body);
    }
    const q = r * 0.52;
    svgEl('path', { d: `M0 ${px(-q)} L${px(q)} 0 L0 ${px(q)} L${px(-q)} 0 Z M${px(-q * 0.7)} ${px(-q * 0.7)} H${px(q * 0.7)} V${px(q * 0.7)} H${px(-q * 0.7)} Z`, 'stroke-width': px(Math.max(1.2, r * 0.04)) }, body);
    svgEl('circle', { r: px(r * 0.12), fill: TB_SEAL_DARK }, body);
    const cracks = [0, 1, 2].map(k => {
      const a0 = (k * 120 + rnd() * 50) * Math.PI / 180, pts = [[0, 0]];
      for (let s = 1; s <= 5; s++) {
        const rr = r * 1.05 * s / 5, a = a0 + (rnd() - 0.5) * 0.5;
        pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
      }
      const d = pts.map(([x, y], j) => (j ? 'L' : 'M') + px(x) + ' ' + px(y)).join(' ');
      return svgEl('path', { d, fill: 'none', stroke: TB_SEAL, 'stroke-width': px(Math.max(1.6, r * 0.06)), 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
        pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, g);
    });
    return { g, glow, body, cracks };
  }

  // The rev gauge: a giant dial round the key's hub, 0 to 10 with the red from 8, and a needle. v 0 to 1 sweeps from
  // the bottom left, over the top, to the bottom right.
  const tbGaugeAngle = v => 135 + 270 * v;
  function tbArc(cx, cy, r, v0, v1) {
    const a0 = tbGaugeAngle(v0) * Math.PI / 180, a1 = tbGaugeAngle(v1) * Math.PI / 180, big = (v1 - v0) * 270 > 180 ? 1 : 0;
    return `M${px(cx + Math.cos(a0) * r)} ${px(cy + Math.sin(a0) * r)} A${px(r)} ${px(r)} 0 ${big} 1 ${px(cx + Math.cos(a1) * r)} ${px(cy + Math.sin(a1) * r)}`;
  }
  function tbGauge(parent, defs, cx, cy, R) {
    const g = svgEl('g', { opacity: 0 }, parent);
    const faceId = randomId('tb-face-'), face = svgEl('radialGradient', { id: faceId }, defs);
    [[0, '#1d2333', 0.8], [0.7, '#141927', 0.55], [1, '#0e121c', 0.35]].forEach(([off, c, op]) => svgEl('stop', { offset: off, 'stop-color': c, 'stop-opacity': op }, face));
    svgEl('circle', { cx: px(cx), cy: px(cy), r: px(R), fill: `url(#${faceId})` }, g);
    svgEl('path', { d: tbArc(cx, cy, R * 0.96, 0, 1), fill: 'none', stroke: '#7d8698', 'stroke-width': px(R * 0.018), opacity: 0.8 }, g);
    svgEl('path', { d: tbArc(cx, cy, R * 0.9, 0.8, 1), fill: 'none', stroke: TB_KERB, 'stroke-width': px(R * 0.07), opacity: 0.9 }, g);
    const ticks = svgEl('g', { stroke: TB_LINE, 'stroke-linecap': 'round' }, g);
    for (let k = 0; k <= 40; k++) {
      const v = k / 40, a = tbGaugeAngle(v) * Math.PI / 180, major = k % 4 === 0, r0 = R * (major ? 0.8 : 0.86), r1 = R * 0.93;
      svgEl('path', { d: `M${px(cx + Math.cos(a) * r0)} ${px(cy + Math.sin(a) * r0)} L${px(cx + Math.cos(a) * r1)} ${px(cy + Math.sin(a) * r1)}`,
        'stroke-width': px(R * (major ? 0.016 : 0.007)), stroke: v > 0.8 ? '#ffb0a8' : TB_LINE, opacity: major ? 0.95 : 0.6 }, ticks);
      if (major) {
        const rt = R * 0.68, t = svgEl('text', { x: px(cx + Math.cos(a) * rt), y: px(cy + Math.sin(a) * rt), fill: v > 0.8 ? '#ff8a80' : TB_LINE, 'font-size': px(R * 0.09),
          'font-family': 'system-ui, sans-serif', 'font-weight': 700, 'text-anchor': 'middle', 'dominant-baseline': 'central', opacity: 0.85 }, g);
        t.textContent = String(k / 4);
      }
    }
    const label = svgEl('text', { x: px(cx), y: px(cy + R * 0.5), fill: '#9aa3b5', 'font-size': px(R * 0.055), 'font-family': 'system-ui, sans-serif', 'font-weight': 600,
      'letter-spacing': px(R * 0.01), 'text-anchor': 'middle', opacity: 0.8 }, g);
    label.textContent = 'x1000 RPM';
    const needle = pin(svgEl('g', {}, g));
    svgEl('path', { d: `M${px(-R * 0.14)} 0 L${px(R * 0.88)} 0`, stroke: TB_HOT, 'stroke-width': px(R * 0.05), 'stroke-linecap': 'round', opacity: 0.25 }, needle);
    svgEl('path', { d: `M${px(-R * 0.14)} ${px(-R * 0.012)} L${px(R * 0.88)} 0 L${px(-R * 0.14)} ${px(R * 0.012)} Z`, fill: TB_HOT }, needle);
    needle.style.transform = TF(cx, cy, 1, tbGaugeAngle(0));
    return { g, needle };
  }

  // Click timetable (ms): the night and the track, the grid and the line, the gauge, the seals and their cracks, the
  // cars, the gantry and the five lights, the burnout, green (the grip, the push and the launch), then everything but
  // the night and the track clears for the flight.
  const TBC = { nightMs: 700, edges: 250, edgesMs: 1100, kerbs: 650, grid: 900, gridGap: 130, line: 1500, pole: 1800,
    gauge: 1900, gaugeMs: 900, seals: 2400, sealGap: 160, crack: 3700, crackMs: 800, cars: 3000, carGap: 280, carIn: 1300,
    gantry: 3900, lights: 4800, lightGap: 650, burn: 5000, green: 8500, gripMs: 800, clear: 10100, clearMs: 1000 };
  // the night and the track the click leaves up for the flight
  let tbHeld = null;
  function tbDropHeld() { if (!tbHeld) return; clearTimeout(tbHeld.timer); tbHeld.page.remove(); tbHeld = null; }

  async function trackClick({ rotor, face, layer }) {
    tbDropHeld();
    const emblem = layer(face, 'emblem');
    if (!emblem) return;
    const C = TBC, E = C.clear + C.clearMs, G = C.green, anims = [];
    const keep = a => { anims.push(a); return a; };
    const o = ms => clamp(ms / E, 0, 1);
    const at = (node, x, y) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = `${x}px ${y}px`; return node; };
    at(emblem, ...TB_HUB);
    const overlay = svgEl('svg', { viewBox: '0 0 240 545', 'aria-hidden': 'true' }, rotor);
    overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    const marks = Array.from((layer(face, 'marks') || { children: [] }).children);
    const box = rotor.getBoundingClientRect();
    const toScreen = (x, y) => [box.left + box.width * x / 240, box.top + box.height * y / 545];
    const [kx, ky] = toScreen(...TB_HUB);
    const [vw, vh] = tbView();
    const reach = Math.hypot(Math.max(kx, vw - kx), Math.max(ky, vh - ky)) + 24;
    const sc = clamp(Math.min(vw, vh) / 480, 0.75, 1.7);
    const backPage = tbLayer(4), front = tbLayer(null);
    let held = null;
    try {
      // the burnout on the key: the wheel spins in place faster and faster, glowing hot, a blur of spokes over it;
      // on green it grips and makes two clean turns (a whole number of turns in all, so nothing jumps when it stops)
      const spin = [{ transform: 'rotate(0deg)', offset: 0 }, { transform: 'rotate(0deg)', offset: o(C.burn) }];
      for (let k = 1; k <= 14; k++) { const u = k / 14; spin.push({ transform: `rotate(${px(3600 * u * u)}deg)`, offset: o(C.burn + (G - C.burn) * u) }); }
      spin.push({ transform: 'rotate(3960deg)', offset: o(G + C.gripMs * 0.45) }, { transform: 'rotate(4320deg)', offset: o(G + C.gripMs) }, { transform: 'rotate(4320deg)', offset: 1 });
      keep(emblem.animate(spin, { duration: E, easing: 'linear', fill: 'forwards' }));
      const hot = at(svgEl('circle', { cx: TB_HUB[0], cy: TB_HUB[1], r: 42, fill: 'none', stroke: '#ff8a3d', 'stroke-width': 11, opacity: 0 }, overlay), ...TB_HUB);
      keep(hot.animate([{ opacity: 0 }, { opacity: 0, offset: o(C.burn + 600) }, { opacity: 0.7, offset: o(G) }, { opacity: 0.85, offset: o(G + 200) }, { opacity: 0, offset: o(G + 1400) }, { opacity: 0 }],
        { duration: E, easing: 'ease-in', fill: 'both' }));
      const blur = svgEl('g', { opacity: 0 }, overlay), rnd0 = tbRandom(3);
      svgEl('circle', { cx: TB_HUB[0], cy: TB_HUB[1], r: 30, fill: 'none', stroke: TB_LIGHT, 'stroke-width': 20, opacity: 0.18 }, blur);
      for (let k = 0; k < 10; k++) {
        const a = rnd0() * Math.PI * 2, r0 = 14 + rnd0() * 10, r1 = 36 + rnd0() * 8;
        svgEl('path', { d: `M${px(120 + Math.cos(a) * r0)} ${px(118 + Math.sin(a) * r0)} A${px((r0 + r1) / 2)} ${px((r0 + r1) / 2)} 0 0 1 ${px(120 + Math.cos(a + 0.9) * r1)} ${px(118 + Math.sin(a + 0.9) * r1)}`,
          fill: 'none', stroke: TB_LIGHT, 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: 0.55 }, blur);
      }
      keep(blur.animate([{ opacity: 0 }, { opacity: 0, offset: o(C.burn + 900) }, { opacity: 0.9, offset: o(G - 200) }, { opacity: 0.9, offset: o(G) }, { opacity: 0, offset: o(G + 350) }, { opacity: 0 }],
        { duration: E, easing: 'ease-in', fill: 'both' }));
      at(blur, ...TB_HUB);
      keep(blur.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(0deg)', offset: o(C.burn + 900) }, { transform: 'rotate(5400deg)', offset: o(G + 350) }, { transform: 'rotate(5400deg)' }],
        { duration: E, easing: 'linear', fill: 'both' }));
      // the five marks light with the five start lights, each in its member's colour (a dot over the key's own mark,
      // which fades as the click clears, so the key never snaps back as it locks in)
      marks.forEach((mark, i) => {
        const lit = C.lights + i * C.lightGap;
        const mx = +mark.getAttribute('cx') || 120, my = +mark.getAttribute('cy') || 186, mr = +mark.getAttribute('r') || 8;
        const dot = at(svgEl('circle', { cx: mx, cy: my, r: mr, fill: TB_TEAM[i], stroke: TB_EDGE[i], 'stroke-width': 1.6, opacity: 0 }, overlay), mx, my);
        keep(dot.animate([{ opacity: 0 }, { opacity: 0, offset: o(lit) }, { opacity: 1, offset: o(lit + 90) }, { opacity: 1, offset: o(C.clear) }, { opacity: 0 }], { duration: E, easing: 'ease-in-out', fill: 'both' }));
        [mark, dot].forEach(n => { at(n, mx, my); keep(n.animate([{ transform: 'scale(1.7)' }, { transform: 'scale(1)' }], { duration: 480, delay: lit, easing: 'ease-out' })); });
      });

      if (backPage && front) {
        const pg = tbPage(backPage, vw, vh);
        const frame = layer(face, 'frame'), frameD = frame && frame.getAttribute && frame.getAttribute('d');
        if (frameD) pg.cut(tbMapPath(frameD, (x, y) => toScreen(x, y)));
        const fdefs = svgEl('defs', {}, front), fg = svgEl('g', {}, front);
        // 1. the page goes dark, and a race track draws itself straight up the page through the key
        keep(pg.night.animate([{ opacity: 0 }, { opacity: 0.95 }], { duration: C.nightMs, easing: 'ease-in', fill: 'forwards' }));
        const track = svgEl('g', {}, pg.back);
        const tw = clamp(Math.max(box.width * 1.6, vw * 0.34), 120, vw * 0.8), tl = kx - tw / 2, tr = kx + tw / 2, kw = clamp(tw * 0.07, 8, 18);
        const tarmac = svgEl('rect', { x: px(tl), y: -20, width: px(tw), height: px(vh + 40), fill: TB_TARMAC, opacity: 0 }, track);
        keep(tarmac.animate([{ opacity: 0 }, { opacity: 0.95 }], { duration: 600, delay: C.edges, fill: 'forwards' }));
        [tl, tr].forEach((x, side) => {
          // the white edge line, then a kerb of red and white blocks just outside it
          const edge = svgEl('path', { d: `M${px(x)} ${px(vh + 20)} V-20`, stroke: TB_LINE, 'stroke-width': 3, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, track);
          keep(edge.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: C.edgesMs, delay: C.edges + side * 80, easing: 'cubic-bezier(.3,.6,.3,1)', fill: 'forwards' }));
          const kxx = side ? x + kw / 2 + 2 : x - kw / 2 - 2, kerb = svgEl('g', { opacity: 0 }, track);
          svgEl('path', { d: `M${px(kxx)} -20 V${px(vh + 20)}`, stroke: '#f4f4f4', 'stroke-width': px(kw) }, kerb);
          svgEl('path', { d: `M${px(kxx)} -20 V${px(vh + 20)}`, stroke: TB_KERB, 'stroke-width': px(kw), 'stroke-dasharray': `${px(kw * 1.6)} ${px(kw * 1.6)}` }, kerb);
          keep(kerb.animate([{ opacity: 0 }, { opacity: 0.9 }], { duration: 600, delay: C.kerbs + side * 120, fill: 'forwards' }));
        });
        // the grid down the straight below the key: empty boxes, staggered, appearing from the back forward
        const top = toScreen(120, 12)[1], foot = toScreen(120, 230)[1], slotH = clamp(box.height * 0.22, 46, 120), half = clamp(box.width * 0.62, 34, tw * 0.42);
        for (let n = 1; n <= 6; n++) {
          const side = n % 2 ? 1 : -1, x = kx + side * tw * 0.22, y = foot + n * slotH * 0.85;
          if (y > vh + 20) break;
          const box2 = svgEl('path', { d: `M${px(x - half * 0.7)} ${px(y + slotH * 0.5)} V${px(y)} H${px(x + half * 0.7)} V${px(y + slotH * 0.5)}`, fill: 'none', stroke: TB_LINE,
            'stroke-width': 2.4, opacity: 0 }, track);
          keep(box2.animate([{ opacity: 0 }, { opacity: 0.7 }], { duration: 300, delay: C.grid + (6 - n) * C.gridGap, fill: 'forwards' }));
        }
        // the start line, checkered, across the track just ahead of the key
        const lineY = top - clamp(box.height * 0.05, 14, 36), cell = clamp(tw / 16, 6, 16), line = svgEl('g', { opacity: 0 }, track);
        for (let c = 0; c * cell < tw; c++) for (let r = 0; r < 2; r++) {
          svgEl('rect', { x: px(tl + c * cell), y: px(lineY - cell * 2 + r * cell), width: px(cell), height: px(cell), fill: (c + r) % 2 ? '#111317' : TB_LINE }, line);
        }
        keep(line.animate([{ opacity: 0 }, { opacity: 0.95 }], { duration: 400, delay: C.line, fill: 'forwards' }));
        // pole: the key's own box, lit in the key's colour
        const pole = svgEl('path', { d: `M${px(kx - half)} ${px(foot + 6)} V${px(lineY + 6)} H${px(kx + half)} V${px(foot + 6)}`, fill: 'none', stroke: TB_HOT, 'stroke-width': 3.2,
          'stroke-linejoin': 'round', opacity: 0 }, track);
        keep(pole.animate([{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0.4, offset: 0.55 }, { opacity: 1, offset: 0.8 }, { opacity: 0.85 }], { duration: 700, delay: C.pole, fill: 'forwards' }));
        const poleTag = svgEl('text', { x: px(kx + half + 8), y: px(lineY + 18), fill: TB_HOT, 'font-size': px(13 * sc), 'font-family': 'system-ui, sans-serif', 'font-weight': 800, opacity: 0 }, track);
        poleTag.textContent = 'P1';
        keep(poleTag.animate([{ opacity: 0 }, { opacity: 0.9 }], { duration: 400, delay: C.pole + 300, fill: 'forwards' }));

        // 2. the rev gauge fills the screen behind the key
        const R = Math.min(Math.max(vw, vh) * 0.46, reach * 0.8), gauge = tbGauge(pg.back, pg.defs, kx, ky, R);
        pin(gauge.g);
        keep(gauge.g.animate([{ opacity: 0, transform: TF(kx, ky, 0.6) + ` translate(${px(-kx)}px, ${px(-ky)}px)` }, { opacity: 0.85, transform: TF(kx, ky, 1) + ` translate(${px(-kx)}px, ${px(-ky)}px)` }],
          { duration: C.gaugeMs, delay: C.gauge, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both' }));
        // the needle: idling, a step up with every light, bouncing on the limiter in the red, a drop as the wheel grips
        const nv = [[0, 0], [C.gauge + 400, 0.06], [C.burn - 200, 0.1]];
        for (let i = 0; i < 5; i++) nv.push([C.lights + i * C.lightGap, 0.2 + 0.15 * i - 0.05], [C.lights + i * C.lightGap + 160, 0.2 + 0.15 * i]);
        for (let t = C.lights + 4 * C.lightGap + 260, k = 0; t < G - 60; t += 110, k++) nv.push([t, k % 2 ? 0.84 : 0.9]);
        nv.push([G, 0.92], [G + 160, 0.5], [G + 1000, 0.8], [C.clear, 0.62], [E, 0.62]);
        keep(gauge.needle.animate(nv.map(([t, v]) => ({ transform: TF(kx, ky, 1, tbGaugeAngle(v)), offset: o(t) })), { duration: E, easing: 'ease-out', fill: 'forwards' }));

        // 3. old seal marks round the page, out on the run-off; they crack and their light leaks out
        const seals = svgEl('g', {}, pg.back), runL = tl - 2 * kw, runR = vw - tr - 2 * kw;
        const spots = [];
        [[runL, (tl - kw) / 2], [runR, tr + kw + (vw - tr - kw) / 2]].forEach(([room, x]) => {
          if (room < 40) return;
          [0.18, 0.5, 0.82].forEach((fy, n) => spots.push([x + (n === 1 ? (x < kx ? -1 : 1) * room * 0.08 : 0), vh * fy, clamp(room * 0.36, 22, 92)]));
        });
        if (!spots.length) [[vw * 0.15, vh * 0.12], [vw * 0.85, vh * 0.12], [vw * 0.15, vh * 0.88], [vw * 0.85, vh * 0.88]].forEach(([x, y]) => spots.push([x, y, 30]));
        spots.forEach(([x, y, r], n) => {
          const s = tbSeal(seals, pg.defs, r, 40 + n);
          const t = C.seals + n * C.sealGap, crack = C.crack + n * 110, push = G + 80 + Math.hypot(x - kx, y - ky) / reach * 400;
          const dx = x - kx, dy = y - ky, len = Math.hypot(dx, dy) || 1, far = reach * 0.9;
          // dormant, then a tremble as the cracks open, then pushed back off the page by the key's light
          const frames = [{ transform: TF(x, y, 0.8), opacity: 0, offset: 0 }, { transform: TF(x, y, 0.8), opacity: 0, offset: o(t) }, { transform: TF(x, y, 1), opacity: 0.75, offset: o(t + 600) }];
          for (let k = 0; k < 8; k++) frames.push({ transform: TF(x + (k % 2 ? 2 : -2), y + (k % 3 ? 1 : -1), 1, k % 2 ? 3 : -3), opacity: 0.95, offset: o(crack + k * 120) });
          frames.push({ transform: TF(x, y, 1.05), opacity: 1, offset: o(push - 40) }, { transform: TF(x + dx / len * far, y + dy / len * far, 0.45, dx > 0 ? 50 : -50), opacity: 0, offset: o(push + 700) },
            { transform: TF(x + dx / len * far, y + dy / len * far, 0.45), opacity: 0, offset: 1 });
          keep(s.g.animate(frames, { duration: E, easing: 'ease-out', fill: 'both' }));
          s.cracks.forEach((c, k) => keep(c.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: C.crackMs, delay: crack + k * 160, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'both' })));
          keep(s.glow.animate([{ opacity: 0 }, { opacity: 0, offset: o(crack) }, { opacity: 0.55, offset: o(crack + 700) }, { opacity: 0.35, offset: o(crack + 1300) }, { opacity: 0.6, offset: o(crack + 2000) },
            { opacity: 0.4, offset: o(G - 300) }, { opacity: 0.75, offset: o(push - 40) }, { opacity: 0, offset: o(push + 300) }, { opacity: 0 }], { duration: E, easing: 'ease-in-out', fill: 'both' }));
        });

        // 4. the burnout's smoke rolls out from under the key and across the screen, then blasts out at green
        const smoke = svgEl('g', {}, pg.back), soft = tbGlow(pg.defs, TB_SMOKE, [[0, 0.75], [0.5, 0.45], [0.8, 0.15], [1, 0]]), rnd = tbRandom(1989);
        const [sx, sy] = toScreen(120, 200);
        for (let n = 0; n < 40; n++) {
          const t = C.burn + 300 + n * (G - C.burn - 300) / 40, side = n % 2 ? 1 : -1;
          const ang = (side > 0 ? 0 : Math.PI) + (rnd() - 0.35) * 1.1 * side, dist = reach * (0.35 + rnd() * 0.75), life = 2300 + rnd() * 1100;
          const puff = pin(svgEl('ellipse', { rx: px(30 * sc), ry: px(22 * sc), fill: soft, opacity: 0 }, smoke));
          const ex = sx + Math.cos(ang) * dist, ey = sy + Math.sin(ang) * dist * 0.7 + 30 * sc;
          keep(puff.animate([{ transform: TF(sx + side * 10, sy, 0.4), opacity: 0 }, { transform: TF(sx + (ex - sx) * 0.3, sy + (ey - sy) * 0.3, 1.6, rnd() * 40), opacity: 0.55, offset: 0.2 },
            { transform: TF(ex, ey, 3.6 + rnd() * 1.8, rnd() * 80), opacity: 0 }], { duration: life, delay: t, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'both' }));
        }
        for (let n = 0; n < 14; n++) {
          const ang = n / 14 * Math.PI * 2 + rnd() * 0.3, puff = pin(svgEl('ellipse', { rx: px(40 * sc), ry: px(30 * sc), fill: soft, opacity: 0 }, smoke));
          keep(puff.animate([{ transform: TF(sx, sy, 0.6), opacity: 0.7 }, { transform: TF(sx + Math.cos(ang) * reach * 0.9, sy + Math.sin(ang) * reach * 0.9, 4.5), opacity: 0 }],
            { duration: 1300, delay: G + n * 20, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'both' }));
        }

        // 5. five cars in the team's colours drive in from the edges and circle the key, each revving and creeping in
        //    its own way; one jumps the start and backs up. At green they scramble: one gets away first, one spins its
        //    wheels in a cloud of smoke, one fishtails, and each leaves along its own tangent
        const cars = svgEl('g', {}, fg), cs = clamp(Math.min(vw, vh) / 520, 0.8, 1.6);
        const orbit = clamp(Math.min(vw, vh) * 0.33, 110, 280), w = Math.PI * 2 / 2600;
        const entries = [[kx, vh + 60], [-60, vh * 0.3], [vw + 60, vh * 0.3], [-60, vh * 0.85], [vw + 60, vh * 0.85]];
        TB_TEAM.forEach((_, i) => {
          const car = pin(tbCar(cars, i)), t0 = C.cars + i * C.carGap, t1 = t0 + C.carIn, frames = [], st = TB_GRID[i];
          // the car's own creep: small surges forward round the ring at its own rhythm, bigger once the lights start;
          // the jumper lunges well forward on the third light and rolls back
          const creep = t => {
            const on = clamp((t - C.lights + 600) / 600, 0, 1), beat = Math.max(0, Math.sin((t - t1) * Math.PI * 2 / st.creepMs + i));
            let a = st.creep * (0.4 + on) * beat * beat;
            if (st.jump) {
              const j0 = C.lights + 2 * C.lightGap + 120, u = (t - j0) / 1100;
              if (u > 0 && u < 1) a += 0.34 * (u < 0.2 ? Math.sin(u / 0.2 * Math.PI / 2) : Math.cos((u - 0.2) / 0.8 * Math.PI / 2) ** 2);
            }
            return a;
          };
          const theta = t => -Math.PI / 2 + (t - C.cars) * w + i * Math.PI * 2 / 5 + creep(t);
          const ring = (t, wob = 0) => { const a = theta(t), r = orbit + wob; return [kx + Math.cos(a) * r, ky + Math.sin(a) * r * 0.82, deg(Math.atan2(Math.cos(a) * 0.82, -Math.sin(a)))]; };
          const [ax, ay, ah] = ring(t1), [ex, ey] = entries[i], tan = ah * Math.PI / 180;
          const cx = ax - Math.cos(tan) * orbit * 1.1, cy = ay - Math.sin(tan) * orbit * 1.1;
          const step = 60;
          frames.push({ transform: TF(ex, ey, cs, deg(Math.atan2(cy - ey, cx - ex))), opacity: 0, offset: 0 }, { transform: TF(ex, ey, cs, deg(Math.atan2(cy - ey, cx - ex))), opacity: 1, offset: o(t0) });
          for (let t = t0 + step; t < t1; t += step) {
            const u = (t - t0) / C.carIn, e = 1 - (1 - u) * (1 - u), v = 1 - e;
            const x = v * v * ex + 2 * v * e * cx + e * e * ax, y = v * v * ey + 2 * v * e * cy + e * e * ay;
            const dx = 2 * v * (cx - ex) + 2 * e * (ax - cx), dy = 2 * v * (cy - ey) + 2 * e * (ay - cy);
            frames.push({ transform: TF(x, y, cs, deg(Math.atan2(dy, dx))), opacity: 1, offset: o(t) });
          }
          // circling: each car shakes with its own revs (harder once all five lights are on) and twitches its nose;
          // the wheelspinner stops on the spot at green, sliding its tail from side to side before it bites
          const go = G + st.delay, held = st.spin ? G : go;
          for (let t = t1, k = 0; t < go; t += step, k++) {
            const rev = (t > C.lights + 4 * C.lightGap ? 2 : t > C.lights ? 1 : 0.35) * st.rev, tt = Math.min(t, held);
            const [x, y, h] = ring(tt, rev * (k % 2 ? 1 : -1));
            const twitch = t > held ? (k % 2 ? 1 : -1) * 14 : st.twitch * Math.sin(t / 97 + i * 2);
            frames.push({ transform: TF(x, y, cs, h + twitch), opacity: 1, offset: o(t) });
          }
          // launch: off along the tangent, each at its own pace; the fishtailer swings its tail as it goes
          const [gx, gy, gh] = ring(held), gr = gh * Math.PI / 180, out = Math.hypot(vw, vh) * 1.1, nx = -Math.sin(gr), ny = Math.cos(gr);
          for (let k = 1; k <= 10; k++) {
            const u = k / 10, d = out * Math.pow(u, st.punch), fish = st.fish * Math.sin(u * Math.PI * 2.5) * (1 - u);
            frames.push({ transform: TF(gx + Math.cos(gr) * d + nx * fish * 0.6, gy + Math.sin(gr) * d + ny * fish * 0.6, cs, gh + fish), opacity: 1, offset: o(go + 40 + u * st.launchMs) });
          }
          frames.push({ transform: TF(gx + Math.cos(gr) * out, gy + Math.sin(gr) * out, cs, gh), opacity: 0, offset: 1 });
          keep(car.animate(frames, { duration: E, easing: 'linear', fill: 'both' }));
          // the launch leaves a streak of the car's colour behind it
          const streak = svgEl('path', { d: `M${px(gx)} ${px(gy)} L${px(gx + Math.cos(gr) * out)} ${px(gy + Math.sin(gr) * out)}`, stroke: TB_GLOW[i], 'stroke-width': px(7 * cs),
            'stroke-linecap': 'round', opacity: 0, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, cars);
          cars.insertBefore(streak, cars.firstChild);
          keep(streak.animate([{ strokeDashoffset: 1, opacity: 0.8 }, { strokeDashoffset: 0, opacity: 0.6, offset: 0.6 }, { strokeDashoffset: 0, opacity: 0 }],
            { duration: st.launchMs + 400, delay: go + 40, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'both' }));
          // the wheelspinner's smoke boils up round it while it sits there, then trails it away
          if (st.spin) {
            for (let n = 0; n < 9; n++) {
              const puff = pin(svgEl('ellipse', { rx: px(22 * cs), ry: px(16 * cs), fill: soft, opacity: 0 }, cars)), a = gr + Math.PI + (n % 2 ? 0.5 : -0.5) * (0.4 + n * 0.08);
              cars.insertBefore(puff, cars.firstChild);
              const bx = gx - Math.cos(gr) * 20 * cs, by = gy - Math.sin(gr) * 20 * cs, dd = (40 + n * 9) * cs;
              keep(puff.animate([{ transform: TF(bx, by, 0.5), opacity: 0.75 }, { transform: TF(bx + Math.cos(a) * dd, by + Math.sin(a) * dd, 2.6 + n * 0.15, n * 20), opacity: 0 }],
                { duration: 1100, delay: G + n * (st.delay / 9), easing: 'ease-out', fill: 'both' }));
            }
          }
        });

        // 6. the gantry of five start lights drops in over the track; they light one by one in the team's colours,
        //    hold, and all turn green together
        const span = clamp(tw * 1.25, 220, vw * 0.92), pod = span / 5, gy = clamp(Math.min(lineY - pod * 1.4, vh * 0.16), pod * 0.7 + 6, vh * 0.4);
        const gantry = pin(svgEl('g', {}, fg));
        svgEl('rect', { x: px(kx - span / 2 - 10), y: px(gy - pod * 0.12), width: px(span + 20), height: px(pod * 0.24), rx: 4, fill: '#2c303a', stroke: '#565c6a', 'stroke-width': 1.5 }, gantry);
        [-1, 1].forEach(s => svgEl('path', { d: `M${px(kx + s * (span / 2 + 4))} ${px(gy)} V-40`, stroke: '#3a3f4b', 'stroke-width': px(pod * 0.1) }, gantry));
        keep(gantry.animate([{ transform: TF(0, -gy - pod * 1.2) }, { transform: TF(0, 8) }, { transform: TF(0, 0) }], { duration: 700, delay: C.gantry, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'both' }));
        for (let i = 0; i < 5; i++) {
          const cx = kx - span / 2 + pod * (i + 0.5), cy = gy + pod * 0.42, lr = pod * 0.3;
          svgEl('rect', { x: px(cx - pod * 0.42), y: px(gy - pod * 0.08), width: px(pod * 0.84), height: px(pod), rx: px(pod * 0.18), fill: '#16181e', stroke: '#4a4f5c', 'stroke-width': 1.5 }, gantry);
          svgEl('circle', { cx: px(cx), cy: px(cy), r: px(lr), fill: '#262a33' }, gantry);
          const lit = C.lights + i * C.lightGap;
          const halo = svgEl('circle', { cx: px(cx), cy: px(cy), r: px(lr * 3), fill: tbGlow(fdefs, TB_GLOW[i]), opacity: 0 }, gantry);
          const lamp = svgEl('circle', { cx: px(cx), cy: px(cy), r: px(lr), fill: TB_GLOW[i], stroke: TB_EDGE[i], 'stroke-width': 1.5, opacity: 0 }, gantry);
          const gHalo = svgEl('circle', { cx: px(cx), cy: px(cy), r: px(lr * 3.4), fill: tbGlow(fdefs, TB_GREEN), opacity: 0 }, gantry);
          const gLamp = svgEl('circle', { cx: px(cx), cy: px(cy), r: px(lr), fill: TB_GREEN, stroke: '#d8ffe2', 'stroke-width': 1.5, opacity: 0 }, gantry);
          keep(lamp.animate([{ opacity: 0 }, { opacity: 0, offset: o(lit) }, { opacity: 1, offset: o(lit + 60) }, { opacity: 1, offset: o(G) }, { opacity: 0, offset: o(G + 40) }, { opacity: 0 }], { duration: E, fill: 'both' }));
          keep(halo.animate([{ opacity: 0 }, { opacity: 0, offset: o(lit) }, { opacity: 0.9, offset: o(lit + 90) }, { opacity: 0.6, offset: o(lit + 400) }, { opacity: 0.6, offset: o(G) }, { opacity: 0, offset: o(G + 40) }, { opacity: 0 }],
            { duration: E, fill: 'both' }));
          [gLamp, gHalo].forEach((n, k) => keep(n.animate([{ opacity: 0 }, { opacity: 0, offset: o(G) }, { opacity: 1, offset: o(G + 40) }, { opacity: k ? 0.7 : 1, offset: o(C.clear) }, { opacity: 0 }],
            { duration: E, fill: 'both' })));
        }

        // 7. green: the key's light bursts out over the page in green and gold, pushing the seals back
        const flash = svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: TB_GREEN, opacity: 0 }, fg);
        keep(flash.animate([{ opacity: 0 }, { opacity: 0.32, offset: 0.12 }, { opacity: 0 }], { duration: 650, delay: G, easing: 'ease-out', fill: 'both' }));
        const gradId = randomId('tb-go-'), grad = svgEl('radialGradient', { id: gradId }, fdefs);
        [[0, TB_LIGHT, 0.6], [0.3, '#ffe9a8', 0.35], [0.65, TB_GREEN, 0.14], [1, TB_GREEN, 0]].forEach(([off, c, op]) => svgEl('stop', { offset: off, 'stop-color': c, 'stop-opacity': op }, grad));
        const wash = pin(svgEl('circle', { r: 100, fill: `url(#${gradId})`, opacity: 0 }, fg));
        keep(wash.animate([{ transform: TF(kx, ky, 0.05), opacity: 0 }, { transform: TF(kx, ky, reach / 70), opacity: 1, offset: 0.4 }, { transform: TF(kx, ky, reach / 55), opacity: 0 }],
          { duration: 1500, delay: G, easing: 'cubic-bezier(.15,.6,.3,1)', fill: 'both' }));
        [TB_LIGHT, TB_GREEN, TB_HOT].forEach((c, k) => {
          const wave = pin(svgEl('circle', { r: 100, fill: 'none', stroke: c, 'stroke-width': 4, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, fg));
          keep(wave.animate([{ transform: TF(kx, ky, 0.05), opacity: 1 }, { transform: TF(kx, ky, reach / 100 * (0.9 + k * 0.15)), opacity: 0 }],
            { duration: 1000, delay: G + 40 + k * 90, easing: 'cubic-bezier(.15,.6,.3,1)', fill: 'both' }));
        });
        tbShake([pg.back, fg], G, 500, 7, keep);
        // 8. everything but the night and the track clears for the flight
        [gauge.g, seals, smoke, fg].forEach(node => keep(node.animate([{ opacity: 1 }, { opacity: 0 }], { duration: C.clearMs, delay: C.clear, easing: 'ease-in', fill: 'forwards' })));
        held = { pg, track, drop: [gauge.g, seals, smoke], vw, vh };
      }
      await Promise.all(anims.filter(a => a.playState !== 'idle').map(a => a.finished.catch(() => {})));
    } finally {
      [emblem, ...marks].forEach(n => n.getAnimations && n.getAnimations().forEach(a => a.cancel()));
      overlay.remove();
      if (front) front.remove();
      if (held && backPage && backPage.isConnected !== false) {
        held.drop.forEach(n => n.remove());
        tbHeld = { page: backPage, pg: held.pg, track: held.track, vw: held.vw, vh: held.vh, timer: setTimeout(tbDropHeld, 15000) };
      } else if (backPage) backPage.remove();
    }
  }

  // Turboranger flight: a circuit is laid along the racing line from the bench to the bay; the part drifts through
  // its corners (slower, sliding sideways, leaving tyre marks and smoke), the five cars race alongside and peel off
  // near the bay, and the whole page streaks with speed while the part leaves afterimages.
  const TB_FLY = { duration: 9000 };
  // the apexes, as shares of the space the part can fly in: up the left, over the top, down the right, then in to the
  // bay from below on the right, so on a wide screen the circuit runs round the bay and not under it
  const TB_APEX = [[0.12, 0.34], [0.52, 0.08], [0.9, 0.3], [0.84, 0.86]];
  let tbPlan = null, tbFly = null;
  // The space the part can fly in, in stage pixels: the window, cut down to every box round the stage that clips
  // what spills out of it (the app's console screen does)
  function tbFlySpace(stage, r) {
    const [vw, vh] = tbView();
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
  // The racing line in stage pixels: a smooth curve through the apexes, sampled closely. Each point's pace (w) is
  // slower where the line bends and its spin (r) is the drift, the part sliding sideways into the bend. Timed the
  // way SentaiInstall times a route: each point costs its distance from the last (plus a half) times its w.
  function tbLinePlan(stage, start, slot) {
    const r = stage.getBoundingClientRect(), box = tbFlySpace(stage, r), w = box.w, h = box.h;
    const P = [start, ...TB_APEX.map(([x, y]) => ({ x: box.x + w * x, y: box.y + h * y })), slot];
    const n = 20, pts = [];
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      for (let j = 1; j <= n; j++) {
        const t = j / n, t2 = t * t, t3 = t2 * t;
        const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        pts.push({ x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y) });
      }
    }
    const all = [start, ...pts];
    const head = all.map((p, k) => { const a = all[Math.max(0, k - 1)], b = all[Math.min(all.length - 1, k + 1)]; return Math.atan2(b.y - a.y, b.x - a.x); });
    const wrap = a => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
    const turnRaw = all.map((p, k) => k && k < all.length - 1 ? wrap(head[k + 1] - head[k - 1]) / 2 : 0);
    const turn = turnRaw.map((_, k) => { let s = 0, c = 0; for (let j = -2; j <= 2; j++) { const v = turnRaw[k + j]; if (v != null) { s += v; c++; } } return s / c; });
    const peak = Math.max(0.0001, ...turn.map(Math.abs));
    // the route leaves out the start (where the part already is) and the slot (SentaiInstall adds it)
    const route = [];
    for (let k = 1; k < all.length - 1; k++) {
      const c = Math.abs(turn[k]) / peak, fade = Math.min(1, (all.length - 2 - k) / 10);
      route.push({ x: all[k].x, y: all[k].y, w: 0.5 + 1.8 * c * c, r: clamp(deg(turn[k]) * 3.4, -34, 34) * fade });
    }
    // when the part passes each point, as a share of the flight
    const cost = (p, q, wt) => (Math.hypot(q.x - p.x, q.y - p.y) + 0.5) * wt;
    let run = 0, prev = start;
    const times = [0];
    route.forEach(p => { run += cost(prev, p, p.w); prev = p; times.push(run); });
    run += cost(prev, slot, 1);
    times.push(run);
    const samples = all.map((p, k) => ({ x: p.x, y: p.y, h: head[k], turn: turn[k], t: (k < times.length ? times[k] : run) / run }));
    samples.push({ x: slot.x, y: slot.y, h: head[head.length - 1], turn: 0, t: 1 });
    // the corners: runs of points where the line bends hard
    const corners = [];
    let cur = null;
    samples.forEach((s, k) => {
      const hard = Math.abs(s.turn) / peak > 0.35 && k < samples.length - 3;
      if (hard && !cur) cur = { i0: k, i1: k, side: Math.sign(s.turn) };
      else if (hard) cur.i1 = k;
      else if (cur) { if (cur.i1 - cur.i0 >= 3) corners.push(cur); cur = null; }
    });
    if (cur && cur.i1 - cur.i0 >= 3) corners.push(cur);
    const roadW = clamp(Math.min(w, h) * 0.14, 56, 120);
    return { stage, route, samples, corners, w, h, roadW };
  }
  // a line through some samples, moved sideways by off (positive is to the right of the direction of travel)
  function tbOffsetPath(samples, i0, i1, off, ox = 0, oy = 0) {
    let d = '';
    for (let k = Math.max(0, i0); k <= Math.min(samples.length - 1, i1); k++) {
      const s = samples[k], x = s.x - Math.sin(s.h) * off + ox, y = s.y + Math.cos(s.h) * off + oy;
      d += (d ? ' L' : 'M') + px(x) + ' ' + px(y);
    }
    return d;
  }
  function tbDropFly(fly) { if (!fly) return; clearTimeout(fly.timer); fly.page.remove(); }

  // Cue: the click's night and track are still up (laid again if they have gone); the bay opens through the page, the
  // straight dims, and the circuit is laid along the racing line, unrolling from the bench to the bay, with kerbs on
  // the inside of every corner.
  async function circuitCue({ robot, stage, start, slot }) {
    const held = tbHeld;
    if (held) { clearTimeout(held.timer); tbHeld = null; }
    tbDropFly(tbFly); tbFly = null;
    tbPlan = stage && start && slot ? tbLinePlan(stage, start, slot) : null;
    const [vw, vh] = held ? [held.vw, held.vh] : tbView();
    const page = held ? held.page : tbLayer(4);
    if (!page || !tbPlan) { if (page) page.remove(); return; }
    const anims = [], keep = a => { anims.push(a); return a; };
    let pg = held ? held.pg : null;
    if (!pg) {
      pg = tbPage(page, vw, vh);
      keep(pg.night.animate([{ opacity: 0 }, { opacity: 0.95 }], { duration: 500, fill: 'forwards' }));
    } else if (held.track) keep(held.track.animate([{ opacity: 1 }, { opacity: 0.3 }], { duration: 700, fill: 'forwards' }));
    const bay = robot ? bayBox(robot).bay : null;
    if (bay && bay.getBoundingClientRect) {
      const veilPage = tbLayer(5);
      tbLift(bay);
      const veil = tbHole(pg, bay.getBoundingClientRect(), keep, 0, 600, veilPage);
      if (veilPage && veil) veil.finished.then(() => veilPage.remove(), () => veilPage.remove());
    }
    const r = stage.getBoundingClientRect(), plan = tbPlan, rw = plan.roadW;
    const road = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, pg.back);
    const d = tbOffsetPath(plan.samples, 0, plan.samples.length - 1, 0, r.left, r.top);
    [[TB_LINE, rw + 7, 0.85], [TB_TARMAC, rw, 1]].forEach(([stroke, sw, op]) => {
      const p = svgEl('path', { d, stroke, 'stroke-width': px(sw), opacity: op, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, road);
      keep(p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 900, delay: 150, easing: 'cubic-bezier(.4,.1,.3,1)', fill: 'forwards' }));
    });
    const centre = svgEl('path', { d, stroke: '#d8dce4', 'stroke-width': 2, 'stroke-dasharray': '14 16', opacity: 0 }, road);
    keep(centre.animate([{ opacity: 0 }, { opacity: 0.45 }], { duration: 400, delay: 900, fill: 'forwards' }));
    plan.corners.forEach((c, k) => {
      const kw = rw * 0.16, off = c.side * (rw / 2 - kw / 2 + 1), kd = tbOffsetPath(plan.samples, c.i0 - 2, c.i1 + 2, off, r.left, r.top);
      const kerb = svgEl('g', { opacity: 0 }, road);
      svgEl('path', { d: kd, stroke: '#f4f4f4', 'stroke-width': px(kw), 'stroke-linecap': 'butt' }, kerb);
      svgEl('path', { d: kd, stroke: TB_KERB, 'stroke-width': px(kw), 'stroke-linecap': 'butt', 'stroke-dasharray': `${px(kw * 1.4)} ${px(kw * 1.4)}` }, kerb);
      keep(kerb.animate([{ opacity: 0 }, { opacity: 0.95 }], { duration: 350, delay: 500 + k * 120, fill: 'forwards' }));
    });
    // the speed lines live on this page; they show only while the part is moving fast
    const streaks = svgEl('g', { stroke: '#e8ecf4', 'stroke-linecap': 'round' }, pg.back);
    const fly = { page, pg, road, streaks, vw, vh };
    fly.timer = setTimeout(() => { if (tbFly === fly) tbFly = null; tbDropFly(fly); }, 30000);
    tbFly = fly;
    await Promise.all(anims.map(a => a.finished.catch(() => {})));
  }

  function circuitRoute({ stage, start, slot }) {
    if (!tbPlan || tbPlan.stage !== stage) tbPlan = tbLinePlan(stage, start, slot);
    return tbPlan.route;
  }

  // Afterimages: a fading copy of the part, a few times a second, at the part's place at that moment.
  function tbGhost(group, piece) {
    const cs = typeof getComputedStyle === 'function' ? getComputedStyle(piece) : null, m = cs && cs.transform;
    if (!m || m === 'none') return null;
    const copy = piece.cloneNode(true);
    copy.removeAttribute('id');
    copy.style.transform = m;
    group.appendChild(copy);
    const a = copy.animate([{ opacity: 0.4 }, { opacity: 0 }], { duration: 380, easing: 'ease-out', fill: 'forwards' });
    a.finished.then(() => copy.remove(), () => copy.remove());
    return copy;
  }

  // The race round the circuit: where each car is over the flight, as a gap behind the part (a share of the flight;
  // below zero is ahead of it) and a lane across the road (a share of the road's width, to the right of travel). The
  // moves hang on the first corners: at the first, pink takes the part on the inside and yellow dives past black;
  // down the next straight blue sits in yellow's slipstream, pulls out and slingshots past; at the second corner red
  // spins out, then hunts the pack down; black and yellow race side by side to the third, nudging; then the pack fans
  // out for the finish line near the bay and crosses it one car at a time.
  const TB_LINES = [-0.3, 0.18, 0.3, 0.46, 0];     // each car's line through a corner: red wide, blue dives inside, yellow on the kerb
  const TB_FINISH = [[-0.016, 0.32], [-0.068, 0.04], [-0.094, -0.3], [-0.042, -0.17], [-0.12, 0.3]];
  function tbRace(plan) {
    const S = plan.samples, last = S.length - 1;
    let len = 0;
    for (let k = 1; k <= last; k++) len += Math.hypot(S[k].x - S[k - 1].x, S[k].y - S[k - 1].y);
    len = Math.max(len, 1);
    const peak = Math.max(0.0001, ...S.map(q => Math.abs(q.turn)));
    // a point on the racing line at a share of the flight; before the start and past the end it runs on straight
    const at = t => {
      if (t <= 0) { const q = S[0]; return { x: q.x + Math.cos(q.h) * t * len, y: q.y + Math.sin(q.h) * t * len, h: q.h, turn: 0 }; }
      if (t >= 1) { const q = S[last]; return { x: q.x + Math.cos(q.h) * (t - 1) * len, y: q.y + Math.sin(q.h) * (t - 1) * len, h: q.h, turn: 0 }; }
      let lo = 0, hi = last;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m].t <= t) lo = m; else hi = m; }
      const a = S[lo], b = S[hi], u = b.t > a.t ? (t - a.t) / (b.t - a.t) : 0;
      let dh = b.h - a.h;
      while (dh > Math.PI) dh -= Math.PI * 2;
      while (dh < -Math.PI) dh += Math.PI * 2;
      return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, h: a.h + dh * u, turn: a.turn + (b.turn - a.turn) * u };
    };
    const mids = plan.corners.map(c => S[Math.round((c.i0 + c.i1) / 2)]).filter(q => q.t > 0.1 && q.t < 0.66);
    const A = clamp(mids[0] ? mids[0].t : 0.2, 0.12, 0.3);
    const B = clamp(mids[1] && mids[1].t > A + 0.1 ? mids[1].t : A + 0.18, A + 0.1, 0.48);
    const C = clamp(mids.find(q => q.t > B + 0.08) ? mids.find(q => q.t > B + 0.08).t : B + 0.16, B + 0.08, 0.62);
    const side = t => Math.sign(at(t).turn) || 1, sA = side(A), sB = side(B);
    const M = (A + B) / 2, F0 = Math.max(C + 0.04, 0.64), FIN = 0.84;
    const keys = [
      [[0, 0.08, 0.1], [A, 0.075, 0.1], [B - 0.02, 0.07, 0], [B + 0.05, 0.15, -0.42 * sB], [C + 0.04, 0.08, 0.12]],
      [[0, 0.035, -0.15], [A - 0.04, 0.035, -0.15], [A + 0.03, 0.05, -0.12], [B + 0.01, 0.05, -0.1], [B + 0.05, 0.045, -0.22], [C, 0.045, -0.22], [C + 0.04, 0.035, -0.1]],
      [[0, 0.05, 0.15], [A, 0.05, 0.15], [A + 0.06, 0.047, 0], [M, 0.045, 0], [M + 0.03, 0.04, 0.3], [B - 0.03, 0.015, 0.25], [C, -0.02, 0.3]],
      [[0, 0.065, -0.15], [A - 0.04, 0.065, -0.15], [A + 0.03, 0.03, 0.22 * sA], [A + 0.06, 0.03, 0], [B - 0.03, 0.03, -0.05], [B + 0.05, 0.045, 0.22], [C, 0.045, 0.22], [C + 0.04, 0.05, 0.05]],
      [[0, 0.02, 0.15], [A - 0.05, 0.02, 0.15], [A + 0.02, -0.025, 0.3 * sA], [B - 0.02, -0.035, 0], [C, -0.05, 0.1]],
    ].map((k, i) => {
      k.push([F0, ...TB_FINISH[i]]);
      for (let n = 1; n < k.length; n++) k[n][0] = Math.max(k[n][0], k[n - 1][0] + 0.006);
      return k;
    });
    return { at, len, peak, keys, A, B, C, FIN, spin: [B - 0.005, B + 0.045], spinSide: -sB, nudges: [B + (C - B) * 0.35, B + (C - B) * 0.72] };
  }
  // a puff of tyre smoke off the rear of a car at c (from carAt), drifting out and fading
  function tbPuff(parent, fill, c, cs) {
    const bx = c.x - Math.cos(c.h) * 22 * cs, by = c.y - Math.sin(c.h) * 22 * cs, ox = Math.sin(c.h) * c.side * 26 * cs, oy = -Math.cos(c.h) * c.side * 26 * cs;
    const puff = pin(svgEl('ellipse', { rx: px(16 * cs), ry: px(12 * cs), fill, opacity: 0 }, parent));
    const a = puff.animate([{ transform: TF(bx, by, 0.6), opacity: 0.7 }, { transform: TF(bx + ox, by + oy, 2.4, 40), opacity: 0 }], { duration: 900, easing: 'ease-out', fill: 'forwards' });
    a.finished.then(() => puff.remove(), () => puff.remove());
  }
  const tbSmooth = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  function tbKey(keys, f) {
    if (f <= keys[0][0]) return [keys[0][1], keys[0][2]];
    for (let n = 1; n < keys.length; n++) {
      if (f <= keys[n][0]) {
        const a = keys[n - 1], b = keys[n], u = tbSmooth((f - a[0]) / (b[0] - a[0]));
        return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
      }
    }
    const z = keys[keys.length - 1];
    return [z[1], z[2]];
  }

  function circuitTrail({ overlay, pieces, stage, duration }) {
    const plan = tbPlan, fly = tbFly;
    tbPlan = null; tbFly = null;
    if (fly) clearTimeout(fly.timer);
    const group = svgEl('g', { 'aria-hidden': 'true' });
    overlay.insertBefore(group, pieces[0] || null);
    const marksG = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, group);
    const ghosts = svgEl('g', {}, group), carsG = svgEl('g', {}, group);
    const rw = plan ? plan.roadW : 70;
    if (plan) {
      // tyre marks through every corner, laid as the part slides through it, and a puff of smoke at the apex
      const defs = svgEl('defs', {}, group), soft = tbGlow(defs, TB_SMOKE, [[0, 0.6], [0.5, 0.35], [1, 0]]);
      plan.corners.forEach(c => {
        const t0 = plan.samples[c.i0].t * duration, t1 = plan.samples[Math.min(plan.samples.length - 1, c.i1 + 1)].t * duration, len = Math.max(120, t1 - t0);
        [-1, 1].forEach(s => {
          const m = svgEl('path', { d: tbOffsetPath(plan.samples, c.i0, c.i1 + 1, s * rw * 0.17), stroke: '#050507', 'stroke-width': 3.4, opacity: 0.75,
            pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, marksG);
          m.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: len, delay: t0, easing: 'linear', fill: 'forwards' });
        });
        const apex = plan.samples[Math.round((c.i0 + c.i1) / 2)], out = -c.side * rw * 0.5;
        for (let k = 0; k < 4; k++) {
          const puff = pin(svgEl('ellipse', { rx: 18, ry: 13, fill: soft, opacity: 0 }, marksG));
          const x = apex.x - Math.sin(apex.h) * out * 0.4, y = apex.y + Math.cos(apex.h) * out * 0.4;
          const ex = apex.x - Math.sin(apex.h) * out * (1.4 + k * 0.4) - Math.cos(apex.h) * 30 * k, ey = apex.y + Math.cos(apex.h) * out * (1.4 + k * 0.4) - Math.sin(apex.h) * 30 * k;
          puff.animate([{ transform: TF(x, y, 0.5), opacity: 0.7 }, { transform: TF(ex, ey, 2.6 + k * 0.4), opacity: 0 }], { duration: 1300, delay: t0 + (t1 - t0) * 0.3 + k * 90, easing: 'ease-out', fill: 'both' });
        }
      });
    }
    // the five cars race the part round the circuit (see tbRace); without a plan they ride alongside it instead, a few
    // frames back along its own path
    const LANE = [[0, 9], [-0.62, 4], [0.62, 4], [-1.2, 7], [1.2, 7]], cs = rw / 78;
    const cars = TB_TEAM.map((_, i) => { const g = tbCar(carsG, i); g.setAttribute('opacity', '0'); return g; });
    const race = plan ? tbRace(plan) : null, crossed = [false, false, false, false, false];
    let finish = null, puffSoft = null, lastPuff = [0, 0, 0, 0, 0];
    if (race) {
      // the finish line: a checkered band across the road near the bay, which flashes each car's colour as it crosses
      const q = race.at(race.FIN), cell = rw / 8;
      finish = svgEl('g', { transform: `translate(${px(q.x)} ${px(q.y)}) rotate(${px(deg(q.h))})`, opacity: 0 }, marksG);
      svgEl('rect', { x: px(-cell), y: px(-rw / 2), width: px(cell * 2), height: px(rw), fill: '#f4f4f4' }, finish);
      for (let r = 0; r < 8; r++) for (let c = 0; c < 2; c++) if ((r + c) % 2) svgEl('rect', { x: px(-cell + c * cell), y: px(-rw / 2 + r * cell), width: px(cell), height: px(cell), fill: '#101014' }, finish);
      [-1, 1].forEach(e => svgEl('rect', { x: px(-cell * 0.6), y: px(e * (rw / 2 + cell * 0.8) - cell * 0.5), width: px(cell * 1.2), height: px(cell), rx: 2, fill: TB_HOT }, finish));
      finish.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: duration * 0.3, fill: 'forwards' });
      puffSoft = tbGlow(svgEl('defs', {}, group), TB_SMOKE, [[0, 0.55], [0.5, 0.3], [1, 0]]);
    }
    // a car's place at a share of the flight: its gap and lane from the race, its own line through corners, the
    // weaver's swerves, the duel's nudges, and the peel off out of the race once past the finish
    const carAt = (i, f) => {
      const [gap, lane0] = tbKey(race.keys[i], f), fin = TB_FINISH[i], crossF = race.FIN + fin[0];
      const peel = clamp((f - crossF - 0.012) / 0.12, 0, 1), tp = f - gap + peel * peel * 0.05, q = race.at(tp);
      const corner = tbSmooth(Math.abs(q.turn) / race.peak / 0.6), side = Math.sign(q.turn) || 1;
      let lane = lane0 + TB_LINES[i] * side * corner * (1 - peel);
      if (i === 2) lane += 0.1 * Math.sin(f * 46) * (1 - corner) * (1 - peel);
      if (i === 1 || i === 3) race.nudges.forEach(t => { const u = (f - t) / 0.02; if (u > -1 && u < 1) lane += (i === 1 ? 1 : -1) * 0.09 * (1 - u * u); });
      lane = clamp(lane, -0.5, 0.5) + Math.sign(fin[1] || 1) * peel * peel * 3;
      const off = lane * rw;
      return { x: q.x - Math.sin(q.h) * off, y: q.y + Math.cos(q.h) * off, h: q.h, tp, corner, side, peel, lane };
    };
    // the speed lines: streaks across the whole page that run back past the part, longer and brighter as it goes faster
    const rnd = tbRandom(7), vw = fly ? fly.vw : 0, vh = fly ? fly.vh : 0;
    const lines = fly ? Array.from({ length: 26 }, () => ({ x: rnd() * vw, y: rnd() * vh, k: 0.6 + rnd() * 0.8,
      el: svgEl('path', { 'stroke-width': px(1 + rnd() * 2.2), opacity: 0 }, fly.streaks) })) : [];
    const hist = [], t0 = typeof performance !== 'undefined' ? performance.now() : 0;
    let raf = 0, alive = true, heading = 0, lastGhost = -1e9;
    const dirAt = k => {
      const a = hist[Math.max(0, k - 4)], b = hist[k];
      return a && b && Math.hypot(b.x - a.x, b.y - a.y) > 0.8 ? Math.atan2(b.y - a.y, b.x - a.x) : null;
    };
    (function frame() {
      if (!alive) return;
      const now = typeof performance !== 'undefined' ? performance.now() : 0, f = clamp((now - t0) / duration, 0, 1);
      const origin = stage.getBoundingClientRect(), piece = pieces[0];
      if (piece) {
        const b = piece.getBoundingClientRect(), p = { x: b.left + b.width / 2, y: b.top + b.height / 2 };
        hist.push(p);
        if (hist.length > 40) hist.shift();
        const n = hist.length, dir = dirAt(n - 1);
        if (dir != null) heading = dir;
        const speed = n > 1 ? Math.hypot(hist[n - 1].x - hist[n - 2].x, hist[n - 1].y - hist[n - 2].y) : 0;
        const ux = Math.cos(heading), uy = Math.sin(heading);
        // speed lines
        lines.forEach(l => {
          l.x -= ux * speed * 2.4 * l.k; l.y -= uy * speed * 2.4 * l.k;
          if (l.x < -80) l.x += vw + 160; else if (l.x > vw + 80) l.x -= vw + 160;
          if (l.y < -80) l.y += vh + 160; else if (l.y > vh + 80) l.y -= vh + 160;
          const len = 30 + speed * 12 * l.k;
          l.el.setAttribute('d', `M${px(l.x)} ${px(l.y)} L${px(l.x + ux * len)} ${px(l.y + uy * len)}`);
          l.el.setAttribute('opacity', px(clamp((speed - 1.5) / 9, 0, 0.5) * (1 - Math.max(0, f - 0.9) * 10)));
        });
        // the cars: in from behind over the first moments, racing, then over the line and away
        if (race) {
          const show = Math.min(1, f / 0.06);
          cars.forEach((car, i) => {
            const c = carAt(i, f), b = carAt(i, Math.max(0, f - 0.004)), d = Math.hypot(c.x - b.x, c.y - b.y);
            let rot = deg(d > 0.6 ? Math.atan2(c.y - b.y, c.x - b.x) : c.h), sc = cs;
            if (i === 0) {
              // red drifts every corner sideways, nose in, smoke off the rear; at the second corner it spins right round
              rot += c.side * 28 * c.corner;
              const [s0, s1] = race.spin, u = (f - s0) / (s1 - s0);
              if (u > 0) rot += 360 * tbSmooth(u) * race.spinSide;
              if ((c.corner > 0.45 || (u > 0 && u < 1.3)) && now - lastPuff[i] > 90 && marksG.childNodes.length < 90) { lastPuff[i] = now; tbPuff(marksG, puffSoft, c, cs); }
            } else if (i === 3 && Math.abs(c.lane) > 0.36) {
              // yellow bounces over the kerbs
              sc = cs * (1 + 0.08 * Math.abs(Math.sin(now / 38)));
              rot += 4 * Math.sin(now / 27);
            }
            car.setAttribute('transform', `translate(${px(c.x)} ${px(c.y)}) rotate(${px(rot)}) scale(${sc.toFixed(3)})`);
            car.setAttribute('opacity', px(show * (1 - c.peel)));
            if (!crossed[i] && c.tp >= race.FIN) {
              crossed[i] = true;
              const flash = svgEl('rect', { x: px(-rw / 8), y: px(-rw / 2), width: px(rw / 4), height: px(rw), fill: TB_GLOW[i], opacity: 0 }, finish);
              flash.animate([{ opacity: 0.95 }, { opacity: 0 }], { duration: 520, easing: 'ease-out', fill: 'forwards' });
            }
          });
        } else cars.forEach((car, i) => {
          const peel = Math.max(0, (f - 0.78) / 0.22), show = Math.min(1, f / 0.06) * (1 - peel);
          const [lane, lag] = LANE[i], k = Math.max(0, n - 1 - lag), q = hist[k], h = dirAt(k);
          const hh = h == null ? heading : h, off = lane * rw * (1 + peel * peel * 6), fwd = peel * peel * rw * 4 * (i ? 1 : -0.3);
          const x = q.x - origin.left - Math.sin(hh) * off + Math.cos(hh) * fwd, y = q.y - origin.top + Math.cos(hh) * off + Math.sin(hh) * fwd;
          const turn = lane ? Math.sign(lane) * peel * 40 : 0;
          car.setAttribute('transform', `translate(${px(x)} ${px(y)}) rotate(${px(deg(hh) + turn)}) scale(${cs.toFixed(3)})`);
          car.setAttribute('opacity', px(show));
        });
        // afterimages while it moves fast
        if (speed > 3 && now - lastGhost > 85 && ghosts.childNodes.length < 8) { lastGhost = now; pieces.forEach(pc => tbGhost(ghosts, pc)); }
      }
      raf = requestAnimationFrame(frame);
    })();
    return () => {
      alive = false; cancelAnimationFrame(raf);
      // the flight overlay hides at contact, so the marks and cars fade on a layer of their own
      const layer = svgEl('svg', { 'aria-hidden': 'true' });
      layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:6';
      stage.appendChild(layer); layer.appendChild(group);
      group.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: 'forwards' }).finished.then(() => layer.remove(), () => layer.remove());
      if (fly) fly.page.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: 'forwards' }).finished.then(() => fly.page.remove(), () => fly.page.remove());
    };
  }

  // Turboranger landing (robot units, the bay's 400 x 560 drawing, from contact): the plating flies apart into five
  // panels in the team's colours while the bay turns into a pit garage; the panels slide back in and lock together;
  // two pit arms come down from the gantry and bolt the plating on, a wrench spin and a spray of sparks at every
  // bolt; at the last bolt a giant checkered flag sweeps across the screen, the headlights flash on across the chest
  // with exhaust flames out of both sides, and a streak of light runs a victory lap round the bay.
  const TBL = { burst: 0, burstMs: 450, garage: 200, garageMs: 1000, slide: 1300, lock: 2700, armsIn: 2900, armsInMs: 600,
    bolts: [3800, 4560, 4100, 4860], boltMs: 450, armsOut: 5600, armsOutMs: 700, flag: 5700, flagMs: 2200, reveal: 6100, revealMs: 900,
    lights: 6400, exhaust: 6600, exhaustGap: 480, park: 7000, parkGap: 340, parkMs: 1200, lap: 8000, lapMs: 2000, end: 11000 };
  const TB_CHEST = [200, 164];
  const TB_PANELS = [
    [[188, 124], [212, 124], [216, 164], [200, 172], [184, 164]],
    [[172, 124], [188, 124], [184, 164], [164, 150]],
    [[212, 124], [228, 124], [236, 150], [216, 164]],
    [[164, 150], [184, 164], [200, 172], [200, 204], [174, 204]],
    [[236, 150], [216, 164], [200, 172], [200, 204], [226, 204]],
  ];
  const TB_BOLTS = [[177, 131], [181, 196], [223, 131], [219, 196]];      // the left arm takes the first two, the right the rest
  const TB_SHOULDER = [[46, 30], [354, 30]], TB_ARM = [150, 132];
  // two-link reach: the turns of the upper arm (from straight down) and of the forearm (from the upper arm's line)
  // that put the wrist on (tx, ty), with the elbow bent away from the middle of the bay
  function tbReach([sx, sy], [tx, ty]) {
    const [L1, L2] = TB_ARM, dx = tx - sx, dy = ty - sy, D = clamp(Math.hypot(dx, dy), Math.abs(L1 - L2) + 1, L1 + L2 - 1);
    const phi = Math.atan2(-dx, dy), beta = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
    const pick = [phi + beta, phi - beta].map(a1 => {
      const ex = sx - Math.sin(a1) * L1, ey = sy + Math.cos(a1) * L1;
      const a12 = Math.atan2(-(tx - ex), ty - ey);
      return { a1, a2: Math.atan2(Math.sin(a12 - a1), Math.cos(a12 - a1)), out: Math.abs(ex - 200) };
    }).sort((a, b) => b.out - a.out)[0];
    return [deg(pick.a1), deg(pick.a2)];
  }
  function tbArmRig(parent, i) {
    const [sx, sy] = TB_SHOULDER[i], [L1, L2] = TB_ARM, ex = sx, ey = sy + L1, wy = ey + L2;
    const turn = (node, x, y) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = `${x}px ${y}px`; return node; };
    const rig = turn(svgEl('g', {}, parent), sx, sy);
    svgEl('rect', { x: sx - 8, y: sy, width: 16, height: L1, rx: 8, fill: '#8c95a6', stroke: '#2a2f3a', 'stroke-width': 2 }, rig);
    for (let k = 0; k < 4; k++) svgEl('path', { d: `M${sx - 7} ${sy + 22 + k * 12} L${sx + 7} ${sy + 14 + k * 12} V${sy + 20 + k * 12} L${sx - 7} ${sy + 28 + k * 12} Z`, fill: '#f2c230', opacity: 0.85 }, rig);
    svgEl('circle', { cx: sx, cy: sy, r: 12, fill: '#4a5262', stroke: '#2a2f3a', 'stroke-width': 2 }, rig);
    const fore = turn(svgEl('g', {}, rig), ex, ey);
    svgEl('rect', { x: ex - 6, y: ey, width: 12, height: L2 - 10, rx: 6, fill: '#a7b0c0', stroke: '#2a2f3a', 'stroke-width': 2 }, fore);
    svgEl('rect', { x: ex - 9, y: wy - 26, width: 18, height: 20, rx: 4, fill: '#3a4252', stroke: '#1c2029', 'stroke-width': 1.6 }, fore);
    const spinner = turn(svgEl('g', {}, fore), ex, wy);
    svgEl('circle', { cx: ex, cy: wy, r: 8.5, fill: '#cfd5df', stroke: '#2a2f3a', 'stroke-width': 1.8 }, spinner);
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; svgEl('path', { d: `M${px(ex + Math.cos(a) * 3)} ${px(wy + Math.sin(a) * 3)} L${px(ex + Math.cos(a) * 7.5)} ${px(wy + Math.sin(a) * 7.5)}`, stroke: '#2a2f3a', 'stroke-width': 1.6 }, spinner); }
    svgEl('circle', { cx: ex, cy: wy, r: 2.4, fill: TB_HOT }, spinner);
    svgEl('circle', { cx: ex, cy: ey, r: 9, fill: '#4a5262', stroke: '#2a2f3a', 'stroke-width': 2 }, fore);
    return { rig, fore, spinner };
  }
  function tbLanding({ robot, part: flown }) {
    const L = TBL, anims = [], keep = a => { anims.push(a); return a; };
    const o = ms => clamp(ms / L.end, 0, 1);
    const { vb, bay: owner } = bayBox(robot);
    tbLift(owner);
    const part = robot.querySelector('[data-part-number="10"]') || flown;
    // visibility, not opacity: the install job puts the part's opacity back when it ends, which in the app is at contact
    if (part) part.style.visibility = 'hidden';
    const layer = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, robot);
    const ldefs = svgEl('defs', {}, layer);
    const bayEl = robot.parentNode && robot.parentNode.namespaceURI === robot.namespaceURI ? robot.parentNode : null;
    const back = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    if (bayEl) bayEl.insertBefore(back, robot); else robot.insertBefore(back, robot.firstChild);
    const T = (x, y, s = 1, sy = s) => `translate(${px(x)}px, ${px(y)}px) scale(${(+s).toFixed(3)}, ${(+sy).toFixed(3)})`;
    const fade = (from, to, ms = 500) => [{ opacity: 0 }, { opacity: 0, offset: o(from) }, { opacity: 1, offset: o(from + ms) }, { opacity: 1, offset: o(to) }, { opacity: 0, offset: o(to + 600) }, { opacity: 0 }];
    const left = vb.x, right = vb.x + vb.width, top = vb.y, bottom = vb.y + vb.height;

    // the pit garage: a steel back wall, roller doors rolling down either side, a gantry beam with a checkered strip
    // and cool blue strip lights, a band of the team's colours, and a yellow pit box on the floor
    const garage = svgEl('g', {}, back);
    svgEl('rect', { x: left, y: top, width: vb.width, height: vb.height, fill: '#151924', opacity: 0.9 }, garage);
    for (let x = left + 50; x < right; x += 50) svgEl('path', { d: `M${x} ${top + 40} V${bottom - 40}`, stroke: '#232937', 'stroke-width': 2 }, garage);
    [[left + 6, left + 70], [right - 70, right - 6]].forEach(([x0, x1], side) => {
      const door = pin(svgEl('g', {}, garage)), y0 = top + 54, hgt = bottom - 40 - y0;
      svgEl('rect', { x: x0, y: y0, width: x1 - x0, height: hgt, fill: '#2a3142', stroke: '#11141c', 'stroke-width': 2 }, door);
      for (let y = y0 + 9; y < y0 + hgt; y += 9) svgEl('path', { d: `M${x0 + 2} ${y} H${x1 - 2}`, stroke: '#1a1f2b', 'stroke-width': 1.6 }, door);
      const roll = s => `translate(0px, ${y0}px) scale(1, ${s}) translate(0px, ${-y0}px)`;
      keep(door.animate([{ transform: roll(0.02) }, { transform: roll(0.02), offset: o(L.garage + side * 150) }, { transform: roll(1), offset: o(L.garage + side * 150 + L.garageMs) }, { transform: roll(1) }],
        { duration: L.end, easing: 'cubic-bezier(.4,.1,.3,1)', fill: 'both' }));
    });
    svgEl('rect', { x: left, y: top + 14, width: vb.width, height: 18, fill: '#3a4252', stroke: '#1c2029', 'stroke-width': 1.5 }, garage);
    for (let x = left, c = 0; x < right; x += 9, c++) for (let r = 0; r < 2; r++) if ((c + r) % 2) svgEl('rect', { x, y: top + 15 + r * 8, width: 9, height: 8, fill: '#e8ecf4', opacity: 0.85 }, garage);
    const strip = svgEl('g', {}, garage);
    [left + 90, 200, right - 90].forEach(x => {
      svgEl('rect', { x: x - 34, y: top + 36, width: 68, height: 5, rx: 2.5, fill: '#bfe4ff' }, strip);
      svgEl('ellipse', { cx: x, cy: top + 46, rx: 70, ry: 24, fill: tbGlow(ldefs, '#7cc4ff'), opacity: 0.45 }, strip);
    });
    keep(strip.animate([{ opacity: 0 }, { opacity: 0, offset: o(L.garage + 400) }, { opacity: 1, offset: o(L.garage + 460) }, { opacity: 0.3, offset: o(L.garage + 540) },
      { opacity: 1, offset: o(L.garage + 640) }, { opacity: 1, offset: o(L.end - 900) }, { opacity: 0, offset: o(L.end - 300) }, { opacity: 0 }], { duration: L.end, fill: 'both' }));
    TB_TEAM.forEach((c, i) => svgEl('rect', { x: left + vb.width * i / 5, y: bottom - 52, width: vb.width / 5, height: 8, fill: c, stroke: TB_EDGE[i], 'stroke-width': 0.8 }, garage));
    svgEl('rect', { x: left, y: bottom - 40, width: vb.width, height: 40, fill: '#1e222c' }, garage);
    svgEl('path', { d: `M${left} ${bottom - 40} H${right}`, stroke: TB_LINE, 'stroke-width': 2, opacity: 0.7 }, garage);
    svgEl('rect', { x: 92, y: bottom - 34, width: 216, height: 30, fill: 'none', stroke: '#f2c230', 'stroke-width': 3 }, garage);
    keep(garage.animate(fade(L.garage, L.end - 1000, 600), { duration: L.end, easing: 'ease-in-out', fill: 'both' }));

    // the five panels: blown apart at contact, held out round the chest, then slid back in to lock together
    const panels = svgEl('g', {}, layer), lockAt = o(L.lock);
    TB_PANELS.forEach((poly, i) => {
      const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length, cy = poly.reduce((s, p) => s + p[1], 0) / poly.length;
      let dx = cx - TB_CHEST[0], dy = cy - TB_CHEST[1];
      if (Math.hypot(dx, dy) < 4) { dx = 0; dy = -1; }
      const len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, far = 92, spin = (i % 2 ? -1 : 1) * (40 + i * 12);
      const P = (d, r, s = 1) => `translate(${px(cx + ux * d)}px, ${px(cy + uy * d)}px) rotate(${px(r)}deg) scale(${s}) translate(${px(-cx)}px, ${px(-cy)}px)`;
      const g = svgEl('g', {}, panels);
      g.style.transformBox = 'view-box'; g.style.transformOrigin = '0px 0px';
      const d = 'M' + poly.map(p => p.join(' ')).join(' L') + ' Z';
      svgEl('path', { d, fill: TB_TEAM[i], stroke: TB_EDGE[i], 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, g);
      svgEl('path', { d, fill: 'none', stroke: '#ffffff', 'stroke-width': 0.8, opacity: 0.5, transform: `translate(${px(cx)} ${px(cy)}) scale(0.78) translate(${px(-cx)} ${px(-cy)})` }, g);
      const slideIn = o(L.slide + i * 160), hover = (L.slide - L.burstMs) / 2;
      keep(g.animate([{ transform: P(0, 0), offset: 0, easing: 'cubic-bezier(.1,.8,.3,1)' }, { transform: P(far, spin), offset: o(L.burstMs) },
        { transform: P(far + 8, spin * 1.15), offset: o(L.burstMs + hover), easing: 'ease-in-out' }, { transform: P(far, spin), offset: slideIn, easing: 'cubic-bezier(.6,0,.4,1)' },
        { transform: P(0, 0), offset: lockAt - 0.005, easing: 'ease-out' }, { transform: P(-2, 0, 1.03), offset: lockAt + 0.01 }, { transform: P(0, 0) }], { duration: L.end, fill: 'both' }));
    });
    keep(panels.animate([{ opacity: 1 }, { opacity: 1, offset: o(L.reveal) }, { opacity: 0, offset: o(L.reveal + L.revealMs) }, { opacity: 0 }], { duration: L.end, fill: 'both' }));
    const chestD = 'M' + [[172, 124], [228, 124], [236, 150], [226, 204], [174, 204], [164, 150]].map(p => p.join(' ')).join(' L') + ' Z';
    const lockFlash = svgEl('path', { d: chestD, fill: TB_LIGHT, opacity: 0 }, layer);
    keep(lockFlash.animate([{ opacity: 0 }, { opacity: 0.85, offset: 0.15 }, { opacity: 0 }], { duration: 500, delay: L.lock, easing: 'ease-out', fill: 'both' }));
    const lockRing = pin(svgEl('circle', { r: 30, fill: 'none', stroke: TB_HOT, 'stroke-width': 3, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, layer));
    keep(lockRing.animate([{ transform: T(...TB_CHEST, 0.8), opacity: 1 }, { transform: T(...TB_CHEST, 3.2), opacity: 0 }], { duration: 700, delay: L.lock, easing: 'ease-out', fill: 'both' }));

    // the bolts, then two pit arms come down from the gantry and run them home, wrench spinning, sparks flying
    TB_BOLTS.forEach(([x, y], k) => {
      const b = svgEl('g', {}, layer);
      b.style.transformBox = 'view-box'; b.style.transformOrigin = `${x}px ${y}px`;
      const hex = Array.from({ length: 6 }, (_, j) => [x + Math.cos(j * Math.PI / 3) * 3.6, y + Math.sin(j * Math.PI / 3) * 3.6]);
      svgEl('path', { d: 'M' + hex.map(p => p.map(px).join(' ')).join(' L') + ' Z', fill: '#d4d9e2', stroke: '#4a5060', 'stroke-width': 1 }, b);
      svgEl('path', { d: `M${px(x - 1.8)} ${px(y)} H${px(x + 1.8)}`, stroke: '#4a5060', 'stroke-width': 1 }, b);
      const tb = L.bolts[k];
      keep(b.animate([{ opacity: 0, transform: 'rotate(0deg) scale(1.6)' }, { opacity: 0, transform: 'rotate(0deg) scale(1.6)', offset: o(L.lock) }, { opacity: 1, transform: 'rotate(0deg) scale(1)', offset: o(L.lock + 200) },
        { opacity: 1, transform: 'rotate(0deg) scale(1)', offset: o(tb) }, { opacity: 1, transform: 'rotate(360deg) scale(1)', offset: o(tb + L.boltMs) }, { opacity: 1, transform: 'rotate(360deg) scale(1)', offset: o(L.reveal + L.revealMs) },
        { opacity: 0, transform: 'rotate(360deg) scale(1)' }], { duration: L.end, fill: 'both' }));
    });
    const armsG = svgEl('g', {}, layer);
    [0, 1].forEach(i => {
      const arm = tbArmRig(armsG, i), [sx, sy] = TB_SHOULDER[i], restT = [sx + (i ? -36 : 36), sy + 150];
      const [r1, r2] = tbReach(TB_SHOULDER[i], restT);
      const stops = [[0, restT, -220], [L.armsIn, restT, -220], [L.armsIn + L.armsInMs, restT, 0]];
      [0, 1].forEach(j => {
        const k = i * 2 + j, tb = L.bolts[k], bolt = TB_BOLTS[k];
        stops.push([tb - 260, bolt, 0], [tb + L.boltMs, bolt, 0]);
      });
      stops.push([L.armsOut, restT, 0], [L.armsOut + L.armsOutMs, restT, -240], [L.end, restT, -240]);
      const up = [], fore = [];
      stops.forEach(([t, target, lift]) => {
        const [a1, a2] = target === restT ? [r1, r2] : tbReach(TB_SHOULDER[i], target);
        up.push({ transform: `translate(0px, ${px(lift)}px) rotate(${px(a1)}deg)`, offset: o(t) });
        fore.push({ transform: `rotate(${px(a2)}deg)`, offset: o(t) });
      });
      up[up.length - 1].offset = 1; fore[fore.length - 1].offset = 1;
      keep(arm.rig.animate(up, { duration: L.end, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'both' }));
      keep(arm.fore.animate(fore, { duration: L.end, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'both' }));
      [0, 1].forEach(j => keep(arm.spinner.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(1080deg)' }], { duration: L.boltMs, delay: L.bolts[i * 2 + j], easing: 'cubic-bezier(.3,0,.5,1)', fill: 'both' })));
    });
    keep(armsG.animate([{ opacity: 0 }, { opacity: 0, offset: o(L.armsIn) }, { opacity: 1, offset: o(L.armsIn + 150) }, { opacity: 1, offset: o(L.armsOut + L.armsOutMs - 150) }, { opacity: 0, offset: o(L.armsOut + L.armsOutMs) }, { opacity: 0 }],
      { duration: L.end, fill: 'both' }));
    const sparks = svgEl('g', { 'stroke-linecap': 'round' }, layer), rnd = tbRandom(10);
    TB_BOLTS.forEach(([x, y], k) => {
      const tb = L.bolts[k] + 60;
      const flash = pin(svgEl('circle', { r: 7, fill: TB_LIGHT, opacity: 0 }, sparks));
      keep(flash.animate([{ transform: T(x, y, 0.4), opacity: 0 }, { transform: T(x, y, 1.4), opacity: 0.95, offset: 0.2 }, { transform: T(x, y, 0.8), opacity: 0.6, offset: 0.5 }, { transform: T(x, y, 2), opacity: 0 }],
        { duration: L.boltMs, delay: tb, easing: 'ease-out', fill: 'both' }));
      for (let n = 0; n < 12; n++) {
        const a = rnd() * Math.PI * 2, d = 22 + rnd() * 34, s = pin(svgEl('path', { d: 'M-4 0 H4', stroke: n % 3 ? '#ffd36a' : TB_LIGHT, 'stroke-width': 1.6, opacity: 0 }, sparks));
        const r = deg(a), ex = x + Math.cos(a) * d, ey = y + Math.sin(a) * d;
        keep(s.animate([{ transform: TF(x, y, 1, r), opacity: 1 }, { transform: TF(x + Math.cos(a) * d * 0.6, y + Math.sin(a) * d * 0.6 - 4, 1, r), opacity: 1, offset: 0.5 },
          { transform: TF(ex, ey + 18, 0.6, r + 40), opacity: 0 }], { duration: 420 + rnd() * 200, delay: tb + rnd() * L.boltMs * 0.8, easing: 'ease-out', fill: 'both' }));
      }
    });
    // the plating's own metal comes back under the panels as they fade
    let revealTimer = 0;
    if (part) revealTimer = setTimeout(() => { part.style.visibility = ''; }, L.reveal);

    // headlights flash on across the chest, then a row of five marker lights; exhaust flames burst out of both sides
    const lamps = svgEl('g', {}, layer);
    [[180, 140, -8], [220, 140, 8]].forEach(([x, y, r]) => {
      const g = svgEl('g', {}, lamps);
      svgEl('circle', { cx: x, cy: y, r: 22, fill: tbGlow(ldefs, TB_LIGHT), opacity: 0.8 }, g);
      svgEl('ellipse', { cx: x, cy: y, rx: 7, ry: 3.8, fill: TB_LIGHT, stroke: '#ffffff', 'stroke-width': 1, transform: `rotate(${r} ${x} ${y})` }, g);
      keep(g.animate([{ opacity: 0 }, { opacity: 0, offset: o(L.lights) }, { opacity: 1, offset: o(L.lights + 60) }, { opacity: 0.15, offset: o(L.lights + 160) }, { opacity: 1, offset: o(L.lights + 240) },
        { opacity: 0.3, offset: o(L.lights + 320) }, { opacity: 1, offset: o(L.lights + 420) }, { opacity: 1, offset: o(L.end - 1000) }, { opacity: 0, offset: o(L.end - 300) }, { opacity: 0 }], { duration: L.end, fill: 'both' }));
    });
    TB_GLOW.forEach((c, i) => {
      const x = 186 + i * 7, t = L.lights + 500 + i * 90;
      const dot = svgEl('circle', { cx: x, cy: 192, r: 2.6, fill: c, stroke: TB_EDGE[i], 'stroke-width': 0.8 }, lamps);
      keep(dot.animate([{ opacity: 0 }, { opacity: 0, offset: o(t) }, { opacity: 1, offset: o(t + 80) }, { opacity: 1, offset: o(L.end - 1000) }, { opacity: 0, offset: o(L.end - 300) }, { opacity: 0 }], { duration: L.end, fill: 'both' }));
    });
    [[167, 172, -1], [233, 172, 1]].forEach(([x, y, side]) => {
      const pipe = svgEl('rect', { x: side < 0 ? x - 9 : x, y: y - 4, width: 9, height: 8, rx: 2, fill: '#3a4252', stroke: '#1c2029', 'stroke-width': 1.2 }, lamps);
      keep(pipe.animate(fade(L.exhaust - 300, L.end - 1200, 200), { duration: L.end, fill: 'both' }));
      for (let b = 0; b < 3; b++) {
        const t = L.exhaust + b * L.exhaustGap, holder = pin(svgEl('g', {}, lamps));
        [['#5aa2ff', 13, 74], ['#ff8a3d', 10, 58], ['#ffe08a', 6, 38]].forEach(([c, w, h]) => svgEl('path', { d: tbTongue(w, h), fill: c, 'fill-opacity': 0.85, stroke: mix(c, '#ffffff', 0.5), 'stroke-width': 0.8 }, holder));
        const R = side * 90, ex = x + side * 9;
        keep(holder.animate([{ transform: TF(ex, y, 0.1, R, 0.05), opacity: 0 }, { transform: TF(ex, y, 1.1, R, 1.35), opacity: 1, offset: 0.25 }, { transform: TF(ex, y, 0.9, R, 0.9), opacity: 0.9, offset: 0.55 },
          { transform: TF(ex, y, 0.3, R, 0.1), opacity: 0 }], { duration: 420, delay: t, easing: 'ease-out', fill: 'both' }));
        const puff = pin(svgEl('ellipse', { rx: 14, ry: 10, fill: tbGlow(ldefs, '#aab0bc'), opacity: 0 }, lamps));
        keep(puff.animate([{ transform: T(ex + side * 30, y), opacity: 0.6 }, { transform: T(ex + side * 90, y - 30, 3), opacity: 0 }], { duration: 900, delay: t + 200, easing: 'ease-out', fill: 'both' }));
      }
    });

    // pit lane: the five cars come in off the race in the order they finished, pull into the garage along the floor and
    // park nose to tail in front of the robot, rocking on their springs as they stop
    const parked = svgEl('g', {}, layer), floorY = bottom - 20, ps = 0.62;
    [4, 2, 1, 3, 0].forEach((i, k) => {
      const car = pin(tbCar(parked, i)), t = L.park + k * L.parkGap, x = 112 + k * 40, x0 = right + 50;
      const at = (ms, xx, r = 180, op = 1) => ({ transform: TF(xx, floorY, ps, r), opacity: op, offset: o(ms) });
      keep(car.animate([at(0, x0, 180, 0), at(t, x0, 180, 0), { ...at(t + 80, x0 - 14), easing: 'cubic-bezier(.2,.6,.3,1)' }, at(t + L.parkMs, x - 3, 180),
        at(t + L.parkMs + 140, x + 1, 184), at(t + L.parkMs + 300, x, 178), at(t + L.parkMs + 420, x, 180), at(L.end - 1000, x, 180), at(L.end - 400, x, 180, 0), at(L.end, x, 180, 0)],
      { duration: L.end, easing: 'ease-in-out', fill: 'both' }));
    });

    // the victory lap: a streak of white with a tail in the team's colours runs twice round the bay's edge, then the
    // whole edge glows once
    const inset = 7, rr = 18, x0 = left + inset, y0 = top + inset, x1 = right - inset, y1 = bottom - inset;
    const lapD = `M${x0 + rr} ${y0} H${x1 - rr} Q${x1} ${y0} ${x1} ${y0 + rr} V${y1 - rr} Q${x1} ${y1} ${x1 - rr} ${y1} H${x0 + rr} Q${x0} ${y1} ${x0} ${y1 - rr} V${y0 + rr} Q${x0} ${y0} ${x0 + rr} ${y0} Z`;
    const lap = svgEl('g', { fill: 'none', 'stroke-linecap': 'round' }, layer);
    const edge = svgEl('path', { d: lapD, stroke: TB_HOT, 'stroke-width': 3, opacity: 0 }, lap);
    keep(edge.animate([{ opacity: 0 }, { opacity: 0, offset: o(L.lap + L.lapMs - 100) }, { opacity: 0.9, offset: o(L.lap + L.lapMs + 80) }, { opacity: 0, offset: o(L.lap + L.lapMs + 900) }, { opacity: 0 }],
      { duration: L.end, fill: 'both' }));
    [...TB_GLOW.map((c, i) => [c, 0.05, 7 - i * 0.6, 0.85, 0.045 * (5 - i)]), [TB_LIGHT, 0.03, 7, 1, 0]].forEach(([c, dash, sw, op, lag]) => {
      const p = svgEl('path', { d: lapD, stroke: c, 'stroke-width': sw, opacity: 0, pathLength: 1, 'stroke-dasharray': `${dash} ${1 - dash}` }, lap);
      keep(p.animate([{ strokeDashoffset: lag, opacity: 0 }, { strokeDashoffset: lag, opacity: op, offset: 0.05 }, { strokeDashoffset: lag - 2, opacity: op, offset: 0.95 }, { strokeDashoffset: lag - 2, opacity: 0 }],
        { duration: L.lapMs, delay: L.lap, easing: 'cubic-bezier(.35,0,.65,1)', fill: 'both' }));
    });

    // the page: dark outside the hangar with kerbs down both sides, the flares of the headlights, and the giant
    // checkered flag sweeping across the whole screen at the last bolt
    const m = robot.getScreenCTM ? robot.getScreenCTM() : null;
    const [vw, vh] = tbView();
    const backPage = m ? tbLayer(4) : null, front = m ? tbLayer(null) : null;
    if (backPage && front) {
      const toScreen = ([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
      const pg = tbPage(backPage, vw, vh);
      if (owner.getBoundingClientRect) tbHole(pg, owner.getBoundingClientRect(), keep);
      keep(pg.night.animate([{ opacity: 0 }, { opacity: 0.88, offset: o(600) }, { opacity: 0.88, offset: o(L.end - 900) }, { opacity: 0 }], { duration: L.end, easing: 'ease-in-out', fill: 'both' }));
      const kerbs = svgEl('g', {}, pg.back), kw = clamp(vw * 0.03, 10, 22);
      [kw / 2, vw - kw / 2].forEach(x => {
        svgEl('path', { d: `M${px(x)} -20 V${px(vh + 20)}`, stroke: '#f4f4f4', 'stroke-width': px(kw) }, kerbs);
        svgEl('path', { d: `M${px(x)} -20 V${px(vh + 20)}`, stroke: TB_KERB, 'stroke-width': px(kw), 'stroke-dasharray': `${px(kw * 1.6)} ${px(kw * 1.6)}` }, kerbs);
      });
      keep(kerbs.animate([{ opacity: 0 }, { opacity: 0.8, offset: o(800) }, { opacity: 0.8, offset: o(L.end - 900) }, { opacity: 0 }], { duration: L.end, fill: 'both' }));
      // headlight flares: a long streak across the page and a glow at each lamp, flashing on with the lamps
      const fdefs = svgEl('defs', {}, front), flares = svgEl('g', {}, front), streak = tbGlow(fdefs, TB_LIGHT, [[0, 0.8], [0.3, 0.35], [1, 0]]);
      [[180, 140], [220, 140]].forEach(p => {
        const [x, y] = toScreen(p), z = Math.max(0.5, Math.hypot(m.a, m.b));
        svgEl('ellipse', { cx: px(x), cy: px(y), rx: px(vw * 0.55), ry: px(4 * z), fill: streak }, flares);
        svgEl('circle', { cx: px(x), cy: px(y), r: px(40 * z), fill: streak }, flares);
      });
      keep(flares.animate([{ opacity: 0 }, { opacity: 0, offset: o(L.lights) }, { opacity: 1, offset: o(L.lights + 60) }, { opacity: 0.1, offset: o(L.lights + 160) }, { opacity: 1, offset: o(L.lights + 240) },
        { opacity: 0.2, offset: o(L.lights + 320) }, { opacity: 1, offset: o(L.lights + 420) }, { opacity: 0.5, offset: o(L.lights + 1400) }, { opacity: 0.5, offset: o(L.end - 1000) }, { opacity: 0, offset: o(L.end - 300) }, { opacity: 0 }],
        { duration: L.end, fill: 'both' }));
      // the flag: columns of checks that ripple as it sweeps, on a pole, tilted into the wind
      const fh = vh * 0.62, cell = fh / 8, cols = Math.max(8, Math.round(Math.min(vw * 1.1, fh * 1.5) / cell)), fw = cols * cell;
      const flag = pin(svgEl('g', { opacity: 0 }, front)), cloth = svgEl('g', {}, flag), wave = cell * 0.5, cycle = 520;
      svgEl('rect', { x: -10, y: -cell * 0.6, width: 7, height: fh + cell * 2.6, rx: 3, fill: '#d4d9e2', stroke: '#5a6070', 'stroke-width': 1.5 }, flag);
      svgEl('circle', { cx: -6.5, cy: -cell * 0.6, r: 7, fill: '#f2c230' }, flag);
      for (let c = 0; c < cols; c++) {
        const col = pin(svgEl('g', {}, cloth));
        svgEl('rect', { x: px(c * cell - 0.5), y: 0, width: px(cell + 1), height: px(fh), fill: '#f6f7fa' }, col);
        for (let r = 0; r < 8; r++) if ((c + r) % 2) svgEl('rect', { x: px(c * cell - 0.5), y: px(r * cell), width: px(cell + 1), height: px(cell + 0.5), fill: '#101216' }, col);
        if (c % 2) svgEl('rect', { x: px(c * cell), y: 0, width: px(cell), height: px(fh), fill: '#000000', opacity: 0.12 }, col);
        const frames = [];
        const amp = wave * Math.min(1, c / 3), steps = Math.ceil(L.flagMs / cycle * 8);
        for (let n = 0; n <= steps; n++) frames.push({ transform: TF(0, Math.sin(n / 8 * Math.PI * 2 - c * 0.7) * amp), offset: n / steps });
        keep(col.animate(frames, { duration: L.flagMs, delay: L.flag, easing: 'linear', fill: 'both' }));
      }
      // tilted and rippling, its far corners reach past the cloth's own width, so it starts and ends far enough out
      // to be wholly off screen while it waits and after it has gone
      const fy = (vh - fh) / 2, reach = (fh + cell * 2.6) * 0.2 + wave + 30;
      keep(flag.animate([{ transform: TF(-fw - reach, fy + 40, 1, -10), opacity: 1 }, { transform: TF(vw * 0.5 - fw * 0.5, fy, 1, -4), opacity: 0.95, offset: 0.5 }, { transform: TF(vw + reach, fy - 30, 1, 4), opacity: 1 }],
        { duration: L.flagMs, delay: L.flag, easing: 'cubic-bezier(.35,.1,.55,.9)', fill: 'both' }));
      const glint = svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: TB_LIGHT, opacity: 0 }, front);
      keep(glint.animate([{ opacity: 0 }, { opacity: 0.22, offset: 0.2 }, { opacity: 0 }], { duration: 500, delay: Math.max(...L.bolts) + 80, easing: 'ease-out', fill: 'both' }));
    }
    return Promise.allSettled(anims.map(x => x.finished)).then(() => {
      clearTimeout(revealTimer);
      if (part) part.style.visibility = '';
      layer.remove(); back.remove();
      tbDrop();
      if (backPage) backPage.remove();
      if (front) front.remove();
    });
  }

  // click: the track with the key on pole, the seals, the rev gauge, the five cars, the start lights and the burnout;
  // flight: the circuit along the racing line, the drift and its tyre marks, the car escort, the speed lines and
  // afterimages; landing: the panels, the pit garage and its arms, the checkered flag, the headlights and exhausts,
  // and the victory lap (Axel's picks, 2026-12-12)
  themes.turboranger = { charge: trackClick, flight: { duration: TB_FLY.duration, cue: circuitCue, route: circuitRoute, easing: 'linear', wake: false, trail: circuitTrail, land: tbLanding } };
})(typeof window !== 'undefined' ? window : globalThis);
