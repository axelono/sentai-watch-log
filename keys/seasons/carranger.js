// Carranger (1996), a new key (Axel, 2026-12-12: all 18 picks of the second set, made to stand apart from Turboranger's
// race circuit). Premise only: five workers at a small car garage become racing warriors and fight a gang of outlaws
// from space, with a playful tone; five members, red, blue, green, yellow and pink. The one idea through the whole
// moment: a day at the little garage in town. The town at dusk is the world on the page, the garage stands round the
// robot, and the space gang's hot rods stay in it from the click to the landing.
// Click: the shutter rattles up and the neon Open sign flickers on; the robot rises into view on the garage's car
// lift; a spray gun paints a red racing stripe across the page to the key, then it is lit and burns along like a fuse,
// leaving a glowing ember line; the key turns like an ignition key, sputters puffs of exhaust and catches as the spark
// reaches it, and the town's windows light up;
// each mark on the key flies out as a tool in its member's colour and hangs itself on the pegboard; the space gang's
// hot rods drop out of the sky onto the street, honk and leave scorch marks; road signs sprout all along the street and
// the hot rods knock a few crooked.
// Flight: a road map of the town unfolds over the sky, the ember line lifts off the page in pieces that land on it
// as the route, and the helmet drives that route; down onto the street, where
// the hot rods bolt and it chases them through the traffic (a bus, cones, a crossing with a confused cat), the traffic
// lights turning green ahead of it, catching them one by one so they spin out; then the road lifts off into a looping
// overpass above the rooftops that brings it down into the garage. Landing: the lift raises the robot and lowers it
// as the helmet clamps on; the visor snaps down and glints; a car wash with suds, big spinning brushes, a rinse and a
// final polish; a tow truck backs in and drags the hot rods away; the crew step out in overalls and wave shop rags;
// the neon sign flips to Closed and the shutter rolls down as the page fades.
// Registers its theme in SentaiKeyTurnKit.themes; keys/key-turn.js plays it (see docs/DESIGN.md, "Part install").
(function (root) {
  'use strict';
  const { themes, svgEl, randomId, bayBox, pageLayer } = root.SentaiKeyTurnKit;

  // red, blue, green, yellow, pink
  const CR_TEAM = ['#e2352d', '#2f6fd6', '#2fa24e', '#f2c230', '#f06aa8'];
  const CR_DARK = ['#8a1712', '#173f86', '#146030', '#9a6f06', '#a03468'];
  const CR_LIGHT = ['#ff9a8a', '#9cc4ff', '#8ff0a8', '#ffe58a', '#ffbcdc'];
  // where each member stands in a row, left to right: blue, green, red, yellow, pink (red in the middle); the key's five
  // marks, the tools on the pegboard and the crew all go in this order
  const CR_ROW = [1, 2, 0, 3, 4];
  const CR_TOOL = ['wrench', 'screwdriver', 'hammer', 'oilcan', 'gauge'];   // by member
  const CR_RED = '#AC3837', CR_TEAL = '#66D8CE', CR_TEAL_LT = '#c8fbf4', CR_NEON = '#ff5fa8';
  const CR_ASPHALT = '#3a3c44', CR_KERB = '#b9b2a4', CR_CREAM = '#efe3c6';
  const CR_SOCKET = [120, 220];
  const CR_MARKS = [76, 98, 120, 142, 164].map(x => [x, 186]);
  const CR_HELM = [200, 72];   // the helmet's middle, robot units
  const CR_FEET = 535;         // the robot's feet, robot units

  const px = v => (+v).toFixed(1);
  const pin = node => { node.style.transformBox = 'view-box'; node.style.transformOrigin = '0px 0px'; return node; };
  const around = (node, x, y) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = `${px(x)}px ${px(y)}px`; return node; };
  const TF = (x, y, s = 1, r = 0, sy = Math.abs(s)) => `translate(${px(x)}px, ${px(y)}px) rotate(${px(r)}deg) scale(${(+s).toFixed(3)}, ${(+sy).toFixed(3)})`;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = u => { u = clamp(u, 0, 1); return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; };
  function crRandom(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  // a soft fill for glows: a radial fade to clear, in place of a blur filter
  function crGlow(defs, colour, stops) {
    const id = randomId('cr-glow-'), g = svgEl('radialGradient', { id }, defs);
    (stops || [[0, 1], [0.45, 0.7], [0.75, 0.25], [1, 0]]).forEach(([off, op]) => svgEl('stop', { offset: off, 'stop-color': colour, 'stop-opacity': op }, g));
    return `url(#${id})`;
  }
  function crLinear(defs, stops, x1, y1, x2, y2) {
    const id = randomId('cr-lin-'), g = svgEl('linearGradient', { id, x1, y1, x2, y2 }, defs);
    stops.forEach(([off, c, op]) => svgEl('stop', { offset: off, 'stop-color': c, 'stop-opacity': op == null ? 1 : op }, g));
    return `url(#${id})`;
  }
  function crLayer(z) { const p = pageLayer(); if (p && z != null) p.style.zIndex = String(z); return p; }
  const crView = () => [typeof innerWidth === 'number' ? innerWidth : 800, typeof innerHeight === 'number' ? innerHeight : 600];
  // a path's points mapped through f: every command (absolute or relative M L H V Q C S T Z) is tracked from the
  // current point and written back absolute, H and V as L, so no coordinate is left in the path's own units
  function crMapPath(d, f) {
    const toks = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) || [], out = [];
    const N = { M: 2, L: 2, T: 2, H: 1, V: 1, Q: 4, S: 4, C: 6, Z: 0 };
    let i = 0, cmd = null, cx = 0, cy = 0, sx = 0, sy = 0;
    const pt = (x, y) => f(x, y).map(px).join(' ');
    while (i < toks.length) {
      if (/[a-zA-Z]/.test(toks[i])) cmd = toks[i++];
      if (!cmd) break;
      const U = cmd.toUpperCase(), rel = cmd !== U, n = N[U];
      if (n == null) break;
      if (U === 'Z') { out.push('Z'); cx = sx; cy = sy; cmd = null; continue; }
      const a = toks.slice(i, i + n).map(Number);
      if (a.length < n || a.some(v => !Number.isFinite(v))) break;
      i += n;
      if (U === 'H') { cx = rel ? cx + a[0] : a[0]; out.push('L' + pt(cx, cy)); continue; }
      if (U === 'V') { cy = rel ? cy + a[0] : a[0]; out.push('L' + pt(cx, cy)); continue; }
      const ps = [];
      for (let k = 0; k < n; k += 2) ps.push([rel ? cx + a[k] : a[k], rel ? cy + a[k + 1] : a[k + 1]]);
      out.push(U + ps.map(([x, y]) => pt(x, y)).join(' '));
      [cx, cy] = ps[ps.length - 1];
      if (U === 'M') { sx = cx; sy = cy; cmd = rel ? 'l' : 'L'; }
    }
    return out.join(' ');
  }
  const crPoly = pts => 'M' + pts.map(([x, y]) => `${px(x)} ${px(y)}`).join(' L') + ' Z';
  const crLine = pts => 'M' + pts.map(([x, y]) => `${px(x)} ${px(y)}`).join(' L');
  const crDot = (x, y, r) => `M${px(x - r)} ${px(y)} a${px(r)} ${px(r)} 0 1 0 ${px(2 * r)} 0 a${px(r)} ${px(r)} 0 1 0 ${px(-2 * r)} 0 Z`;
  // an n-pointed star round cx cy, its first point straight up


  // The page: a layer at z-index 4, above the bench and the bay but under the flying part (its overlay is at 5).
  // Everything on it sits in one group behind a clip path, an outline of the window with holes cut (even-odd) where
  // the key shows through.
  function crPage(page, vw, vh) {
    const defs = svgEl('defs', {}, page), id = randomId('cr-page-'), m = 60;
    const outer = `M${-m} ${-m} H${px(vw + m)} V${px(vh + m)} H${-m} Z`, holes = [];
    const cut = svgEl('path', { d: outer, 'clip-rule': 'evenodd' }, svgEl('clipPath', { id, clipPathUnits: 'userSpaceOnUse' }, defs));
    const back = svgEl('g', { 'clip-path': `url(#${id})` }, page);
    return { page, defs, back, m, cut(d) { holes.push(d); cut.setAttribute('d', outer + ' ' + holes.join(' ')); }, uncut() { holes.length = 0; cut.setAttribute('d', outer); } };
  }
  // While the page is up, the bay is lifted above it (z-index 5 against the page's 4) and the hangar drawn behind the
  // robot is hidden, so the robot stands in the garage, not in a box. Put back as the page fades
  // (the hangar fades in), or after four minutes.
  let crLifted = null;
  function crLift(bay, robot) {
    if (!bay || !bay.style) return;
    if (!crLifted || crLifted.bay !== bay) {
      crDrop();
      crLifted = { bay, position: bay.style.position, zIndex: bay.style.zIndex, art: [] };
      bay.style.position = 'relative'; bay.style.zIndex = '5';
    }
    let own = robot;
    while (own && own.parentNode && own.parentNode !== bay) own = own.parentNode;
    if (own && own.parentNode === bay && !crLifted.art.length) {
      for (let n = bay.firstElementChild; n && n !== own; n = n.nextElementSibling) {
        if (!n.style || n.tagName === 'defs' || n.tagName === 'title') continue;
        crLifted.art.push({ n, v: n.style.visibility });
        n.style.visibility = 'hidden';
      }
    }
    clearTimeout(crLifted.timer);
    crLifted.timer = setTimeout(crDrop, 240000);
  }
  function crShowArt(ms) {
    const l = crLifted;
    if (!l) return;
    l.art.forEach(({ n, v }) => {
      n.style.visibility = v;
      if (ms && n.animate) n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, easing: 'ease-in-out' });
    });
    l.art = [];
  }
  function crDrop() {
    const l = crLifted;
    if (!l) return;
    crShowArt(0);
    crLifted = null; clearTimeout(l.timer);
    l.bay.style.position = l.position; l.bay.style.zIndex = l.zIndex;
  }
  function crFindBay() {
    const doc = root.document, robot = doc && doc.querySelector ? doc.querySelector('svg[data-era] svg[data-robot]') : null;
    const bay = robot && robot.ownerSVGElement;
    return bay && bay.style ? { bay, robot } : null;
  }
  function crShake(nodes, t, ms, amp, keep, seed) {
    const rnd = crRandom(seed || 61), frames = [];
    for (let n = 0; n <= 14; n++) {
      const a = amp * (1 - n / 14);
      frames.push({ transform: n === 14 ? 'translate(0px, 0px)' : `translate(${px((rnd() * 2 - 1) * a)}px, ${px((rnd() * 2 - 1) * a)}px)` });
    }
    nodes.filter(Boolean).forEach(node => keep(node.animate(frames, { duration: ms, delay: t, easing: 'linear' })));
  }
  // run fn after ms of animation time (an animation, not a timer, so it keeps step when the preview slows things down)
  function crAfter(parent, ms, fn) {
    const tick = svgEl('g', {}, parent);
    const a = tick.animate([{ opacity: 1 }, { opacity: 1 }], { duration: Math.max(1, ms) });
    a.finished.then(() => { tick.remove(); fn(); }, () => tick.remove());
    return a;
  }
  // fn(t) every frame, t read from an animation clock (so it keeps step with the preview's speed), until the clock
  // ends or node leaves the page; hands back a stop
  function crDrive(node, clock, fn) {
    let raf = 0, on = true;
    const frame = () => {
      if (!on || !node.isConnected) return;
      fn(+clock.currentTime || 0);
      if (clock.playState !== 'finished') raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { on = false; cancelAnimationFrame(raf); };
  }
  // a puff of dust at x y, about r across: soft balls that swell out, drift up and thin away
  function crPuff(parent, defs, x, y, r, t, keep, rnd, opt = {}) {
    const g = svgEl('g', {}, parent), fill = crGlow(defs, opt.colour || '#e8d6ae', [[0, 0.9], [0.55, 0.7], [1, 0]]), n = opt.n || 6, ms = opt.ms || 900;
    for (let k = 0; k < n; k++) {
      const a = rnd() * Math.PI * 2, d = r * (0.12 + rnd() * 0.32), b = pin(svgEl('circle', { r: px(r * (0.28 + rnd() * 0.2)), fill, opacity: 0 }, g));
      const x1 = x + Math.cos(a) * d, y1 = y + Math.sin(a) * d * 0.6;
      keep(b.animate([{ transform: TF(x, y, 0.2), opacity: 0.9 }, { transform: TF(x1, y1, 1), opacity: 0.8, offset: 0.35 }, { transform: TF(x1 + (rnd() - 0.5) * r * 0.3, y1 - r * 0.35, 1.3), opacity: 0 }],
        { duration: ms * (0.8 + rnd() * 0.4), delay: t + rnd() * 60, easing: 'ease-out', fill: 'forwards' }));
    }
    return g;
  }
  // sparks out of x y, n of them, about d far
  function crSparks(parent, x, y, d, t, keep, rnd, colours, n = 10, r = 2.6) {
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2 + rnd() * 0.4, dd = d * (0.6 + rnd() * 0.5), sp = pin(svgEl('circle', { r: px(r), fill: colours[k % colours.length], opacity: 0 }, parent));
      keep(sp.animate([{ transform: TF(x, y, 1), opacity: 1 }, { transform: TF(x + Math.cos(a) * dd, y + Math.sin(a) * dd, 0.4), opacity: 0 }], { duration: 650, delay: t + rnd() * 40, easing: 'ease-out', fill: 'forwards' }));
    }
  }

  // an n-pointed star round cx cy, its first point straight up
  function crStar(cx, cy, R, r, n) {
    const pts = [];
    for (let k = 0; k < 2 * n; k++) { const a = (-90 + k * 180 / n) * Math.PI / 180, rr = k % 2 ? r : R; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    return crPoly(pts);
  }
  const crRect = (x, y, w, h) => `M${px(x)} ${px(y)} h${px(w)} v${px(h)} h${px(-w)} Z`;
  // a rounded rectangle
  function crRound(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    return `M${px(x + r)} ${px(y)} H${px(x + w - r)} Q${px(x + w)} ${px(y)} ${px(x + w)} ${px(y + r)} V${px(y + h - r)} Q${px(x + w)} ${px(y + h)} ${px(x + w - r)} ${px(y + h)} H${px(x + r)} Q${px(x)} ${px(y + h)} ${px(x)} ${px(y + h - r)} V${px(y + r)} Q${px(x)} ${px(y)} ${px(x + r)} ${px(y)} Z`;
  }
  const CR_FONT = "'Saira Condensed', 'Arial Narrow', Arial, sans-serif";
  function crText(parent, x, y, size, str, fill, extra = {}) {
    const t = svgEl('text', Object.assign({ x: px(x), y: px(y), 'font-size': px(size), 'font-family': CR_FONT, 'font-weight': 700, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill }, extra), parent);
    t.textContent = str;
    return t;
  }

  // ---------- drawings (each centred on 0 0 unless it says otherwise) ----------

  const INK = { stroke: '#1b1d24', 'stroke-width': 1.6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke' };
  const P = (parent, d, fill, extra) => svgEl('path', Object.assign({ d, fill }, INK, extra || {}), parent);

  // A tool in member i's colour, about 40 long at s = 1, pointing up: a wrench, a screwdriver, a hammer, an oil can or
  // a tyre gauge
  function crTool(parent, i, s) {
    const g = svgEl('g', {}, parent), k = svgEl('g', { transform: `scale(${s.toFixed(3)})` }, g), c = CR_TEAM[i], d = CR_DARK[i], steel = '#c7ccd3';
    switch (CR_TOOL[i]) {
      case 'wrench':
        P(k, 'M-3 -12 L3 -12 L3 16 L-3 16 Z', c);
        P(k, 'M-8 -22 Q-9 -12 0 -10 Q9 -12 8 -22 L4 -22 L4 -16 L-4 -16 L-4 -22 Z', steel);
        P(k, 'M-6 20 A6 6 0 1 0 6 20 A6 6 0 1 0 -6 20 Z M-2.5 20 A2.5 2.5 0 1 1 2.5 20 A2.5 2.5 0 1 1 -2.5 20 Z', steel, { 'fill-rule': 'evenodd' });
        break;
      case 'screwdriver':
        P(k, 'M-4.5 2 L4.5 2 L4 22 Q0 25 -4 22 Z', c);
        P(k, 'M-1.5 -20 L1.5 -20 L1.5 2 L-1.5 2 Z', steel);
        P(k, 'M-1.5 -20 L0 -24 L1.5 -20 Z', steel);
        P(k, 'M-2 8 V19 M2 8 V19', 'none', { stroke: d });
        break;
      case 'hammer':
        P(k, 'M-2.5 -10 L2.5 -10 L3 22 L-3 22 Z', '#b9874a');
        P(k, 'M-3 14 L3 14 L3.2 22 L-3.2 22 Z', c);
        P(k, 'M-11 -20 L8 -20 L10 -12 L-11 -12 Z', steel);
        P(k, 'M8 -20 Q14 -22 15 -15 L10 -12 Z', steel);
        break;
      case 'oilcan':
        P(k, 'M-9 -2 L9 -2 L10 20 L-10 20 Z', c);
        P(k, 'M-7 -2 Q0 -9 7 -2 Z', d);
        P(k, 'M2 -6 L14 -24 L16 -23 L5 -4 Z', steel);
        P(k, 'M-9 4 Q-16 8 -9 14', 'none', { stroke: '#1b1d24', 'stroke-width': 2.4 });
        P(k, 'M-6 8 H6', 'none', { stroke: '#ffffff', opacity: 0.6 });
        break;
      default:
        P(k, 'M-3.5 -4 L3.5 -4 L3 22 L-3 22 Z', c);
        P(k, 'M-9 -13 A9 9 0 1 1 9 -13 A9 9 0 1 1 -9 -13 Z', steel);
        P(k, 'M-6.5 -13 A6.5 6.5 0 1 1 6.5 -13 A6.5 6.5 0 1 1 -6.5 -13 Z', '#fffdf4');
        P(k, 'M0 -13 L4 -17', 'none', { stroke: d, 'stroke-width': 2 });
    }
    return g;
  }

  // A space gang hot rod, about 100 long at s = 1, its wheels on y = 0, facing right: a long low body with a big
  // engine and blower, flames down the side, tail fins, fat back wheels, and a little alien driver with goggles and
  // an antenna
  const CR_ROD = [['#6b3fa0', '#b7f23a', '#3a1d62'], ['#1f8f7a', '#ff9a2e', '#0d4c40'], ['#b33a8c', '#9ef0ff', '#5c1546']];
  function crRod(parent, k, s) {
    const g = svgEl('g', {}, parent), body = svgEl('g', { transform: `scale(${s.toFixed(3)})` }, g), [c, flame, dk] = CR_ROD[k % 3];
    const driver = svgEl('g', {}, body);
    P(driver, 'M-12 -30 Q-12 -44 -2 -44 Q8 -44 8 -30 Z', '#9be06a');
    P(driver, 'M-10 -38 H6 V-33 H-10 Z', '#2b2b38');
    P(driver, 'M-7 -37 A2 2 0 1 0 -3 -37 A2 2 0 1 0 -7 -37 Z M0 -37 A2 2 0 1 0 4 -37 A2 2 0 1 0 0 -37 Z', CR_TEAL_LT, { stroke: 'none' });
    P(driver, 'M-2 -44 Q-4 -52 -8 -55', 'none');
    P(driver, 'M-10 -57 A2.6 2.6 0 1 0 -5 -54 A2.6 2.6 0 1 0 -10 -57 Z', flame);
    P(body, 'M-50 -8 Q-52 -22 -40 -24 L-22 -26 L-16 -30 L14 -30 L20 -24 L44 -20 Q54 -18 52 -8 Z', c);
    P(body, 'M-50 -16 L-58 -34 L-50 -34 L-38 -22 Z', dk);
    P(body, 'M-14 -30 L-10 -36 L12 -36 L16 -30 Z', '#9fd8ff', { opacity: 0.9 });
    P(body, 'M18 -26 L22 -40 L38 -40 L40 -24 Z', '#c7ccd3');
    P(body, 'M24 -40 V-46 M30 -40 V-48 M36 -40 V-46', 'none', { stroke: '#7a808a', 'stroke-width': 2.2 });
    P(body, 'M-36 -18 Q-28 -24 -22 -18 Q-16 -25 -8 -18 Q0 -26 8 -18 Q14 -23 22 -16 L22 -13 Q-8 -13 -36 -14 Z', flame, { stroke: 'none' });
    P(body, 'M-60 -14 L-52 -14 M-62 -10 L-52 -10', 'none', { stroke: '#7a808a', 'stroke-width': 2.4 });
    P(body, 'M-46 0 A14 14 0 1 0 -18 0 A14 14 0 1 0 -46 0 Z', '#1d1e24');
    P(body, 'M-38 0 A6 6 0 1 0 -26 0 A6 6 0 1 0 -38 0 Z', '#c7ccd3');
    P(body, 'M26 0 A10 10 0 1 0 46 0 A10 10 0 1 0 26 0 Z', '#1d1e24');
    P(body, 'M31.5 0 A4.5 4.5 0 1 0 40.5 0 A4.5 4.5 0 1 0 31.5 0 Z', '#c7ccd3');
    return { g, body, driver };
  }
  // a speech bubble with a word in it, its tail at 0 0, about w wide
  function crBubble(parent, word, w, colour = '#fffdf4') {
    const g = svgEl('g', {}, parent), h = w * 0.5;
    P(g, `M${px(-w / 2)} ${px(-h - w * 0.18)} H${px(w / 2)} V${px(-w * 0.18)} H${px(w * 0.08)} L0 0 L${px(-w * 0.08)} ${px(-w * 0.18)} H${px(-w / 2)} Z`, colour);
    crText(g, 0, -h / 2 - w * 0.18, Math.min(h * 0.62, w * 0.88 / (word.length * 0.62)), word, '#1b1d24');
    return g;
  }
  // a road sign on a pole, the pole's foot on 0 0, about 70 tall at s = 1
  const CR_SIGNS = ['stop', 'arrow', 'speed', 'curve', 'garage', 'yield', 'oneway'];
  function crSign(parent, kind, s) {
    const g = svgEl('g', {}, parent), k = svgEl('g', { transform: `scale(${s.toFixed(3)})` }, g);
    P(k, 'M-1.6 0 V-48 H1.6 V0 Z', '#9aa1aa');
    const y = -56;
    switch (kind) {
      case 'stop': {
        const pts = [];
        for (let n = 0; n < 8; n++) { const a = (n * 45 + 22.5) * Math.PI / 180; pts.push([Math.cos(a) * 13, y + Math.sin(a) * 13]); }
        P(k, crPoly(pts), '#d8322b'); crText(k, 0, y, 7.4, 'STOP', '#ffffff'); break;
      }
      case 'arrow': P(k, crRound(-12, y - 12, 24, 24, 3), '#2c63c8'); P(k, `M-7 ${y + 3} H2 V${y + 7} L9 ${y} L2 ${y - 7} V${y - 3} H-7 Z`, '#ffffff', { stroke: 'none' }); break;
      case 'speed': P(k, `M-13 ${y} A13 13 0 1 0 13 ${y} A13 13 0 1 0 -13 ${y} Z`, '#ffffff'); P(k, `M-10.5 ${y} A10.5 10.5 0 1 0 10.5 ${y} A10.5 10.5 0 1 0 -10.5 ${y} Z`, 'none', { stroke: '#d8322b', 'stroke-width': 3.4 }); crText(k, 0, y + 0.5, 10, '60', '#1b1d24'); break;
      case 'curve': P(k, `M0 ${y - 15} L15 ${y} L0 ${y + 15} L-15 ${y} Z`, '#f2c230'); P(k, `M-3 ${y + 8} V${y + 1} Q-3 ${y - 4} 3 ${y - 4}`, 'none', { 'stroke-width': 2.4 }); P(k, `M1 ${y - 7.5} L5 ${y - 4} L1 ${y - 0.5} Z`, '#1b1d24'); break;
      case 'garage': P(k, crRound(-17, y - 9, 34, 18, 3), CR_TEAL); crText(k, -2, y, 7, 'GARAGE', '#10302c'); P(k, `M11 ${y - 3} L15 ${y} L11 ${y + 3} Z`, '#10302c', { stroke: 'none' }); break;
      case 'yield': P(k, `M-14 ${y - 10} H14 L0 ${y + 14} Z`, '#ffffff'); P(k, `M-9 ${y - 7} H9 L0 ${y + 8} Z`, 'none', { stroke: '#d8322b', 'stroke-width': 3.2 }); break;
      default: P(k, crRound(-18, y - 6, 36, 12, 2), '#1b1d24'); P(k, `M-13 ${y + 1.5} H8 V${y + 4} L15 ${y} L8 ${y - 4} V${y - 1.5} H-13 Z`, '#ffffff', { stroke: 'none' });
    }
    return g;
  }
  // a traffic light on a pole, the foot on 0 0, about 80 tall at s = 1; red lit, green ready to light
  function crLight(parent, defs, s) {
    const g = svgEl('g', {}, parent), k = svgEl('g', { transform: `scale(${s.toFixed(3)})` }, g);
    P(k, 'M-1.8 0 V-52 H1.8 V0 Z', '#5e646c');
    P(k, crRound(-8, -84, 16, 34, 4), '#23262c');
    const lamp = (y, c) => P(k, `M-4.6 ${y} A4.6 4.6 0 1 0 4.6 ${y} A4.6 4.6 0 1 0 -4.6 ${y} Z`, c, { 'stroke-width': 1 });
    lamp(-76, '#4a1512'); lamp(-67, '#4a3a10'); lamp(-58, '#123a1c');
    const red = svgEl('g', {}, k), amber = svgEl('g', { opacity: 0 }, k), green = svgEl('g', { opacity: 0 }, k);
    [[red, -76, '#ff3b30'], [amber, -67, '#ffb21e'], [green, -58, '#3dff7a']].forEach(([el, y, c]) => {
      svgEl('circle', { cy: y, r: 13, fill: crGlow(defs, c, [[0, 0.7], [0.4, 0.25], [1, 0]]) }, el);
      svgEl('circle', { cy: y, r: 4.6, fill: c }, el);
    });
    return { g, red, amber, green };
  }
  // a town bus, wheels on y = 0, facing left, about 150 long at s = 1
  function crBus(parent, s) {
    const g = svgEl('g', {}, parent), k = svgEl('g', { transform: `scale(${s.toFixed(3)})` }, g);
    P(k, crRound(-75, -58, 150, 52, 8), '#f28c28');
    P(k, crRect(-75, -24, 150, 8), '#ffffff', { stroke: 'none' });
    for (let n = 0; n < 6; n++) P(k, crRound(-62 + n * 22, -52, 17, 20, 2), '#9fd8ff');
    P(k, crRound(-74, -52, 10, 34, 2), '#9fd8ff');
    [-48, 48].forEach(x => { P(k, `M${x - 11} -4 A11 11 0 1 0 ${x + 11} -4 A11 11 0 1 0 ${x - 11} -4 Z`, '#1d1e24'); P(k, `M${x - 4.5} -4 A4.5 4.5 0 1 0 ${x + 4.5} -4 A4.5 4.5 0 1 0 ${x - 4.5} -4 Z`, '#c7ccd3'); });
    return g;
  }
  // a traffic cone, its foot on 0 0, about 26 tall at s = 1
  function crCone(parent, s) {
    const g = svgEl('g', {}, parent), k = svgEl('g', { transform: `scale(${s.toFixed(3)})` }, g);
    P(k, 'M-11 0 H11 V-3 H-11 Z', '#e65a12');
    P(k, 'M-7 -3 L-2 -26 H2 L7 -3 Z', '#ff7a1e');
    P(k, 'M-5.3 -10 H5.3 L4.4 -15 H-4.4 Z', '#ffffff', { stroke: 'none' });
    return g;
  }
  // a cat sitting, its paws on 0 0, about 30 tall at s = 1, looking left; its head turns
  function crCat(parent, s) {
    const g = svgEl('g', {}, parent), k = svgEl('g', { transform: `scale(${s.toFixed(3)})` }, g);
    P(k, 'M6 -2 Q22 -4 18 -16 Q16 -22 12 -18', 'none', { 'stroke-width': 3.2, stroke: '#2b2b30' });
    P(k, 'M-8 0 Q-10 -18 0 -20 Q10 -18 8 0 Z', '#2b2b30');
    const head = svgEl('g', {}, k);
    head.style.transformBox = 'view-box'; head.style.transformOrigin = '0px -22px';
    P(head, 'M-8 -24 Q-8 -34 0 -34 Q8 -34 8 -24 Q8 -17 0 -17 Q-8 -17 -8 -24 Z', '#2b2b30');
    P(head, 'M-8 -28 L-7 -37 L-3 -33 Z M8 -28 L7 -37 L3 -33 Z', '#2b2b30');
    P(head, 'M-5 -26 A1.8 1.8 0 1 0 -1.4 -26 A1.8 1.8 0 1 0 -5 -26 Z M1.4 -26 A1.8 1.8 0 1 0 5 -26 A1.8 1.8 0 1 0 1.4 -26 Z', '#d7f25a', { stroke: 'none' });
    return { g, head };
  }
  // a small town car, wheels on y = 0, facing left, about 70 long at s = 1
  // A garage worker in member i's colour, in overalls and a cap, facing us, feet on 0 0, about 100 tall at s = 1;
  // the right arm (on our left) holds a shop rag up and is one group, to wave
  function crCrew(parent, i, s) {
    const g = svgEl('g', {}, parent), k = svgEl('g', { transform: `scale(${s.toFixed(3)})` }, g), c = CR_TEAM[i], d = CR_DARK[i];
    P(k, 'M-11 -46 L-12 -3 H-2 L0 -30 L2 -3 H12 L11 -46 Z', c);
    P(k, 'M-13 -4 H-1 V1 H-14 Z M1 -4 H13 L14 1 H1 Z', '#1d1e24');
    P(k, 'M-13 -66 Q0 -70 13 -66 L12 -42 Q0 -39 -12 -42 Z', c);
    P(k, 'M-8 -66 L-6 -48 M8 -66 L6 -48', 'none', { stroke: d, 'stroke-width': 2 });
    P(k, 'M-6 -56 H6 V-47 H-6 Z', d);
    P(k, 'M12 -64 L17 -42 L13 -40 L9 -56 Z', c);
    P(k, 'M13 -40 A3 3 0 1 0 19 -40 A3 3 0 1 0 13 -40 Z', '#e8c4a0');
    P(k, 'M-7.5 -76 A7.5 7.5 0 1 0 7.5 -76 A7.5 7.5 0 1 0 -7.5 -76 Z', '#e8c4a0');
    P(k, 'M-9 -79 Q0 -92 9 -79 Z', c);
    P(k, 'M-9 -80 H-16 V-77 H-9 Z', d);
    P(k, 'M-3.2 -76 A1.2 1.2 0 1 0 -0.8 -76 A1.2 1.2 0 1 0 -3.2 -76 Z M0.8 -76 A1.2 1.2 0 1 0 3.2 -76 A1.2 1.2 0 1 0 0.8 -76 Z', '#1d1e24', { stroke: 'none' });
    P(k, 'M-3 -71 Q0 -69 3 -71', 'none', { 'stroke-width': 1.2 });
    const armT = svgEl('g', { transform: 'translate(-12 -64)' }, k), arm = svgEl('g', {}, armT);
    arm.style.transformBox = 'view-box'; arm.style.transformOrigin = '0px 0px';
    P(arm, 'M-3 0 L3 0 L1 -24 L-5 -24 Z', c);
    P(arm, 'M-5 -24 A3 3 0 1 0 1 -24 A3 3 0 1 0 -5 -24 Z', '#e8c4a0');
    P(arm, 'M-3 -27 Q-14 -34 -10 -42 Q-4 -36 2 -40 Q0 -32 -1 -27 Z', '#fffdf4');
    return { g, arm };
  }
  // a tow truck, wheels on y = 0, its back (with the boom and hook) facing right, about 130 long at s = 1; the hook's
  // tip at (hookX, hookY) in its own units
  function crTow(parent, s) {
    const g = svgEl('g', {}, parent), k = svgEl('g', { transform: `scale(${s.toFixed(3)})` }, g);
    P(k, 'M-64 -8 L-64 -30 Q-63 -38 -54 -40 L-40 -42 L-32 -58 L-8 -58 L-4 -42 L56 -42 L56 -8 Z', '#f2c230');
    P(k, 'M-30 -54 L-36 -44 H-14 V-54 Z', '#9fd8ff');
    P(k, crRect(-24, -66, 14, 7), '#ff8a1e');
    P(k, 'M-4 -30 H54 M-4 -20 H54', 'none', { stroke: '#1b1d24', opacity: 0.5 });
    crText(k, 26, -34, 9, 'TOW', '#1b1d24');
    P(k, 'M30 -42 L62 -78 L67 -74 L38 -40 Z', '#7a808a');
    P(k, 'M64 -76 V-36', 'none', { stroke: '#30333a', 'stroke-width': 1.4 });
    P(k, 'M64 -36 Q64 -30 69 -30 Q73 -31 72 -35', 'none', { stroke: '#30333a', 'stroke-width': 2.4 });
    [-44, 36].forEach(x => { P(k, `M${x - 11} -2 A11 11 0 1 0 ${x + 11} -2 A11 11 0 1 0 ${x - 11} -2 Z`, '#1d1e24'); P(k, `M${x - 4.5} -2 A4.5 4.5 0 1 0 ${x + 4.5} -2 A4.5 4.5 0 1 0 ${x - 4.5} -2 Z`, '#c7ccd3'); });
    return { g, hookX: 70, hookY: -32 };
  }
  // a spray gun, its nozzle at 0 0 pointing left, about 40 long at s = 1
  function crSprayGun(parent, s) {
    const g = svgEl('g', {}, parent), k = svgEl('g', { transform: `scale(${s.toFixed(3)})` }, g);
    P(k, 'M0 -3 L10 -4 L10 4 L0 3 Z', '#c7ccd3');
    P(k, 'M10 -9 L32 -9 Q36 -9 36 -5 L36 5 Q36 9 32 9 L10 9 Z', CR_RED);
    P(k, 'M22 9 L26 30 L34 30 L32 9 Z', '#30333a');
    P(k, 'M14 -9 L16 -24 L28 -24 L28 -9 Z', '#d6dbe2');
    P(k, 'M18 9 Q16 16 20 20', 'none', { 'stroke-width': 2.2 });
    return g;
  }

  // ---------- the town ----------

  // Where the robot stands on screen, from the bay's robot (its 400 x 560 drawing), or a guess at the right of the
  // window where there is none
  function crGeom(vw, vh) {
    const found = crFindBay(), robot = found && found.robot, m = robot && robot.getScreenCTM ? robot.getScreenCTM() : null;
    let S;
    if (m && Number.isFinite(m.a) && Math.hypot(m.a, m.b) > 0.01) S = (x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
    else {
      const u = Math.min(vh * 0.6 / 520, vw * 0.4 / 320), cx = vw * 0.62, F = vh * 0.92;
      S = (x, y) => [cx + (x - 200) * u, F + (y - 535) * u];
    }
    const a = S(200, 0), b = S(200, 100), u = Math.hypot(b[0] - a[0], b[1] - a[1]) / 100 || 1;
    return { S, u, L: S(48, 300)[0], R: S(352, 300)[0], T: S(200, 30)[1], F: S(200, 535)[1], cx: S(200, 300)[0] };
  }

  // The town at dusk, in window pixels: the sky and a low sun, a skyline whose windows light up, the sidewalk and the
  // street, and the garage round the robot (a cream front with a red sign board, a neon Open sign, the bay opening with
  // a pegboard each side and a lift under the robot's feet). On the street: road signs and traffic lights, a parked
  // bus, a row of cones, a crossing with a cat beside it, and the space gang's three hot rods. The street runs along
  // the foot of the page; where the robot's feet are below the window it runs along the side the robot leaves free.
  function crWorld(pg, parent, vw, vh, seed = 1996) {
    const m = pg.m, defs = pg.defs, rnd = crRandom(seed), mn = Math.min(vw, vh), sc = clamp(mn / 480, 0.75, 1.8);
    const R = crGeom(vw, vh), rw = Math.max(40, R.R - R.L), rh = Math.max(60, R.F - R.T);
    const world = svgEl('g', {}, parent);
    // the ground: the sidewalk's line, the street below it and its two lanes
    const Gf = R.F, Gs = vh - Gf >= 44 * sc ? Gf : clamp(vh * 0.86, vh * 0.5, vh - 30 * sc), covered = Gs < Gf - 8;
    const roadTop = Gs + clamp(4 * sc, 3, 7), band = Math.max(30, vh - roadTop);
    const yU = roadTop + band * 0.32, yL = Math.min(vh - 6, roadTop + band * 0.72), gap = Math.max(8, yL - yU);
    const carS = clamp(gap * 1.05 / 36, 0.3, 0.9);
    // the street run's span, se the end by the garage and sa the far end
    const pad = 14 * sc;
    let sa, se;
    if (!covered) { const right = R.cx > vw / 2; se = right ? vw * 0.95 : vw * 0.05; sa = right ? vw * 0.04 : vw * 0.96; }
    else if (R.L - pad >= vw - R.R - pad) { se = R.L - pad; sa = vw * 0.03; }
    else { se = R.R + pad; sa = vw * 0.97; }
    const dir = Math.sign(sa - se) || -1, X = f => se + (sa - se) * f, spanLen = Math.abs(sa - se);
    // where the street run weaves round the cones: an offset from the lower lane, both the hot rods and the helmet
    const CONE0 = 0.6, CONE_STEP = 0.045, A = gap * 0.42;
    const slalom = f => {
      const a = CONE0 - CONE_STEP / 2, b = CONE0 + CONE_STEP * 3.5;
      if (f <= a || f >= b) return 0;
      const env = Math.pow(Math.sin(Math.PI * (f - a) / (b - a)), 0.6);
      return -A * env * Math.cos(Math.PI * (f - CONE0) / CONE_STEP);
    };

    // the sky at dusk and a low sun
    const hf = clamp((Gs + m) / (vh + 2 * m), 0.3, 1);
    svgEl('rect', { x: -m, y: -m, width: px(vw + 2 * m), height: px(vh + 2 * m), fill: crLinear(defs, [[0, '#1c2350'], [hf * 0.5, '#4b3f7e'], [hf * 0.82, '#d9735d'], [hf, '#f6b46a'], [1, '#2a2b31']], 0, 0, 0, 1) }, world);
    const sunX = covered ? (sa + se) / 2 : vw * (R.cx > vw / 2 ? 0.3 : 0.7), sunR = clamp(46 * sc, 34, 90);
    svgEl('circle', { cx: px(sunX), cy: px(Gs - sunR * 0.4), r: px(sunR * 3.2), fill: crGlow(defs, '#ffd08a', [[0, 0.7], [0.3, 0.3], [1, 0]]) }, world);
    svgEl('circle', { cx: px(sunX), cy: px(Gs - sunR * 0.4), r: px(sunR), fill: '#ffcf7a', opacity: 0.95 }, world);
    let stars = '';
    for (let k = 0; k < 26; k++) stars += crDot(rnd() * vw, rnd() * Gs * 0.35, 0.8 + rnd() * 1.1) + ' ';
    svgEl('path', { d: stars, fill: '#fff6dc', opacity: 0.7 }, world);

    // the skyline: blocks of every height along the horizon, their windows dark until the engine catches
    const town = svgEl('g', {}, world), towns = [], bw0 = clamp(46 * sc, 32, 90);
    for (let x = -m; x < vw + m;) {
      const w = bw0 * (0.7 + rnd() * 0.9), h = clamp(vh * (0.08 + rnd() * 0.22), 40, Gs - 20), top = Gs - h;
      const tone = ['#3b3552', '#45405f', '#352f49', '#4d4462'][Math.floor(rnd() * 4)];
      const b = svgEl('g', {}, town);
      svgEl('path', { d: crRect(x, top, w, h + 2), fill: tone, stroke: '#1d1a2a', 'stroke-width': 1.5 }, b);
      if (rnd() < 0.35) svgEl('path', { d: crRect(x + w * 0.2, top - h * 0.08, w * 0.18, h * 0.08), fill: tone, stroke: '#1d1a2a', 'stroke-width': 1.5 }, b);
      let dark = '', lit = '';
      const ww = Math.max(3, w * 0.12), wh = ww * 1.3;
      for (let yy = top + wh; yy < Gs - wh * 1.5; yy += wh * 2) for (let xx = x + ww; xx < x + w - ww * 1.2; xx += ww * 2) {
        const d = crRect(xx, yy, ww, wh) + ' ';
        if (rnd() < 0.62) lit += d; else dark += d;
      }
      svgEl('path', { d: dark + lit, fill: '#221f33' }, b);
      const on = svgEl('path', { d: lit, fill: '#ffd27a', opacity: 0 }, b);
      towns.push({ on, x: x + w / 2 });
      x += w + rnd() * 6 * sc;
    }

    // the sidewalk and the street
    svgEl('path', { d: crRect(-m, Gs - clamp(6 * sc, 4, 10), vw + 2 * m, roadTop - Gs + clamp(6 * sc, 4, 10)), fill: '#a59e92', stroke: '#5c574f', 'stroke-width': 1.2 }, world);
    svgEl('path', { d: crRect(-m, roadTop, vw + 2 * m, vh + m - roadTop), fill: CR_ASPHALT }, world);
    svgEl('path', { d: `M${-m} ${px(roadTop)} H${px(vw + m)}`, stroke: CR_KERB, 'stroke-width': px(clamp(3 * sc, 2, 5)) }, world);
    const mid = (yU + yL) / 2;
    svgEl('path', { d: `M${-m} ${px(mid)} H${px(vw + m)}`, stroke: '#f2d36b', 'stroke-width': px(clamp(2 * sc, 1.5, 4)), 'stroke-dasharray': `${px(16 * sc)} ${px(12 * sc)}`, opacity: 0.85 }, world);
    // the crossing, where the cat waits
    const CAT_F = 0.92, xc = X(CAT_F);
    let zeb = '';
    for (let y = roadTop + 2, n = 0; y < vh + m && n < 14; y += band / 7, n++) zeb += crRect(xc - 14 * sc, y, 28 * sc, band / 14) + ' ';
    svgEl('path', { d: zeb, fill: '#f1ede2', opacity: 0.85 }, world);

    // the garage round the robot: the bay opening is the robot's box, padded; the front is cream with a red sign
    // board on top; the opening shows the back wall, a pegboard each side and the lift under the feet
    const padX = clamp(rw * 0.18, 22, 90), wallW = clamp(38 * sc, 26, 80), boardH = clamp(30 * sc, 22, 54);
    const O = { l: R.L - padX, r: R.R + padX, t: R.T - clamp(16 * sc, 10, 30), b: Gf + 4 };
    const fx0 = O.l - wallW, fx1 = O.r + wallW, ft = O.t - boardH - clamp(12 * sc, 8, 20);
    const garage = svgEl('g', {}, world);
    svgEl('path', { d: crRect(O.l, O.t, O.r - O.l, O.b - O.t), fill: '#3a3e47' }, garage);
    svgEl('path', { d: crRect(O.l, O.t + (O.b - O.t) * 0.72, O.r - O.l, (O.b - O.t) * 0.28), fill: '#4a505a' }, garage);
    let tiles = '';
    for (let x = O.l; x < O.r; x += 18 * sc) tiles += `M${px(x)} ${px(O.t + (O.b - O.t) * 0.72)} V${px(O.b)} `;
    svgEl('path', { d: tiles, stroke: '#30343b', 'stroke-width': 1 }, garage);
    // the pegboards, and the hooks the tools hang on: two on the left board, three on the right
    const hooks = [], boards = [[O.l + 4, R.L - 4], [R.R + 4, O.r - 4]];
    const by0 = O.t + rh * 0.12, by1 = O.t + rh * 0.6;
    boards.forEach(([a, b], side) => {
      if (b - a < 8) return;
      svgEl('path', { d: crRect(a, by0, b - a, by1 - by0), fill: '#b98d57', stroke: '#5a3f1f', 'stroke-width': 1.5 }, garage);
      let holes = '';
      for (let y = by0 + 6 * sc; y < by1 - 3; y += 8 * sc) for (let x = a + 5 * sc; x < b - 3; x += 8 * sc) holes += crDot(x, y, 1.1 * sc) + ' ';
      svgEl('path', { d: holes, fill: '#6a4a26' }, garage);
      const n = side ? 3 : 2;
      for (let k = 0; k < n; k++) hooks.push({ x: (a + b) / 2, y: by0 + (by1 - by0) * (k + 0.5) / n - (by1 - by0) * 0.18 / n, side });
    });
    while (hooks.length < 5) hooks.push({ x: hooks.length % 2 ? O.r - padX / 2 : O.l + padX / 2, y: by0 + (by1 - by0) * (0.2 + 0.15 * hooks.length), side: hooks.length % 2 });
    const toolS = clamp((padX - 8) * 0.8 / 22, 0.45, 1.8);
    // the front, with the opening cut out
    svgEl('path', { d: crRect(fx0, ft, fx1 - fx0, O.b - ft + m) + ' ' + crRect(O.l, O.t, O.r - O.l, O.b - O.t + m), fill: CR_CREAM, stroke: '#6b5c44', 'stroke-width': 2, 'fill-rule': 'evenodd' }, garage);
    svgEl('path', { d: crRect(O.l - 3 * sc, O.t - 3 * sc, O.r - O.l + 6 * sc, 6 * sc), fill: CR_RED, stroke: '#5a1a18', 'stroke-width': 1.2 }, garage);
    [O.l - 3 * sc, O.r - 3 * sc].forEach(x => svgEl('path', { d: crRect(x, O.t, 6 * sc, O.b - O.t + m), fill: CR_RED, stroke: '#5a1a18', 'stroke-width': 1.2 }, garage));
    svgEl('path', { d: crRound(fx0 + 6, ft + 5, fx1 - fx0 - 12, boardH, 4 * sc), fill: CR_RED, stroke: '#5a1a18', 'stroke-width': 2 }, garage);
    crText(garage, (fx0 + fx1) / 2, ft + 5 + boardH / 2, boardH * 0.62, 'GARAGE', CR_CREAM, { 'letter-spacing': px(boardH * 0.12) });
    // the neon sign on the roof, over the middle of the board, on two posts; Open and Closed faces
    const nw = clamp(64 * sc, 44, 110), nh = nw * 0.42, nx = clamp((Math.max(fx0, 0) + Math.min(fx1, vw)) / 2, nw / 2 + 4, vw - nw / 2 - 4);
    const ny = ft - nh / 2 - clamp(10 * sc, 7, 18), top = ny - nh / 2 - 4 * sc;
    svgEl('path', { d: crRect(nx - nw * 0.3 - 1.5 * sc, ny, 3 * sc, ft - ny) + ' ' + crRect(nx + nw * 0.3 - 1.5 * sc, ny, 3 * sc, ft - ny), fill: '#4a4d55' }, garage);
    const neon = around(svgEl('g', {}, garage), nx, ny), neonOn = svgEl('g', { opacity: 0 }, neon), neonOff = svgEl('g', { opacity: 0 }, neon);
    svgEl('path', { d: crRound(nx - nw / 2, ny - nh / 2, nw, nh, nh * 0.25), fill: '#201a26', stroke: '#0e0b12', 'stroke-width': 2 }, neon);
    const neonDark = crText(neon, nx, ny, nh * 0.56, 'OPEN', '#5a3a4a');
    neon.appendChild(neonOn); neon.appendChild(neonOff);
    svgEl('circle', { cx: px(nx), cy: px(ny), r: px(nw * 0.95), fill: crGlow(defs, CR_NEON, [[0, 0.55], [0.5, 0.18], [1, 0]]) }, neonOn);
    crText(neonOn, nx, ny, nh * 0.56, 'OPEN', '#ffd6ea', { stroke: CR_NEON, 'stroke-width': px(1.6 * sc), 'paint-order': 'stroke' });
    svgEl('circle', { cx: px(nx), cy: px(ny), r: px(nw * 0.95), fill: crGlow(defs, '#ff3b30', [[0, 0.45], [0.5, 0.15], [1, 0]]) }, neonOff);
    crText(neonOff, nx, ny, nh * 0.5, 'CLOSED', '#ffd2cc', { stroke: '#ff3b30', 'stroke-width': px(1.4 * sc), 'paint-order': 'stroke' });
    // the lift: a plate under the robot's feet on a chrome ram out of the floor (only what is above the floor shows)
    const liftClip = randomId('cr-lift-'), ph = clamp(7 * R.u, 4, 14);
    svgEl('path', { d: crRect(-m, -m, vw + 2 * m, Gf + ph + m) }, svgEl('clipPath', { id: liftClip, clipPathUnits: 'userSpaceOnUse' }, defs));
    const liftWrap = svgEl('g', { 'clip-path': `url(#${liftClip})` }, garage), lift = svgEl('g', {}, liftWrap);
    const [plx0] = R.S(110, 535), [plx1] = R.S(290, 535), ramW = (plx1 - plx0) * 0.16;
    svgEl('path', { d: crRect((plx0 + plx1) / 2 - ramW / 2, Gf + ph, ramW, vh + m), fill: crLinear(defs, [[0, '#7d848e'], [0.4, '#eef2f6'], [1, '#6c727c']], 0, 0, 1, 0), stroke: '#2a2e35', 'stroke-width': 1.5 }, lift);
    svgEl('path', { d: crRect(plx0, Gf, plx1 - plx0, ph), fill: '#5c636d', stroke: '#22262c', 'stroke-width': 1.5 }, lift);
    svgEl('path', { d: `M${px(plx0)} ${px(Gf + ph * 0.5)} H${px(plx1)}`, stroke: '#f2c230', 'stroke-width': px(ph * 0.3), 'stroke-dasharray': `${px(ph)} ${px(ph)}` }, lift);
    svgEl('path', { d: crRect(plx0 - ph, Gf + ph, plx1 - plx0 + 2 * ph, ph * 0.8), fill: '#2a2d33' }, garage);

    // the road signs and traffic lights along the sidewalk, in front of the town
    const signS = clamp(vh * 0.07 / 70, 0.42, 1.15), kerbY = Gs - 1;
    const street = svgEl('g', {}, world);
    const LIGHT_F = [0.1, 0.35, 0.64, 0.86];
    // nothing stands on the sidewalk in front of the opening, where it would hide the robot
    const clear = x => x > O.l - 10 * sc && x < O.r + 10 * sc;
    const lights = LIGHT_F.map(f => { const l = crLight(street, defs, signS); pin(l.g).style.transform = TF(X(f), kerbY); if (clear(X(f))) l.g.style.display = 'none'; return Object.assign(l, { f, x: X(f) }); });
    const SIGN_F = [0.02, 0.18, 0.27, 0.47, 0.54, 0.74, 0.8], KNOCK = { 0: 12, 1: -18, 2: 24 };
    const signs = SIGN_F.map((f, k) => {
      const g = pin(crSign(street, CR_SIGNS[(k + 4) % 7], signS));
      g.style.transform = TF(X(f), kerbY);
      if (clear(X(f))) g.style.display = 'none';
      return { g, f, x: X(f), tilt: KNOCK[k] || 0 };
    });
    // the bus parked in the upper lane, the cones in the lower lane and the cat on the kerb by the crossing
    const BUS_F = 0.42, busG = pin(svgEl('g', {}, street)), busFace = dir < 0 ? 1 : -1;
    crBus(busG, carS * 0.9);
    busG.style.transform = TF(X(BUS_F), yU, busFace, 0, 1);
    // where the bus's stop would be in front of the opening, it isn't parked there: it comes the other way down the
    // street during the flight, off the page until then
    const busAway = clear(X(BUS_F)), busOffX = (dir > 0 ? vw + m : -m) + dir * 110 * carS;
    if (busAway) busG.style.transform = TF(busOffX, yU, -busFace, 0, 1);
    const cones = [0, 1, 2, 3].map(k => {
      const g = pin(crCone(street, clamp(carS * 1.05, 0.35, 1)));
      const f = CONE0 + k * CONE_STEP, y = yL + A * 0.95 * (k % 2 ? -1 : 1);
      g.style.transform = TF(X(f), y);
      return { g, f, x: X(f), y };
    });
    const cat = crCat(street, clamp(carS * 0.9, 0.3, 0.9)), catG = pin(cat.g);
    catG.style.transform = TF(xc + 18 * sc * -dir, kerbY, dir < 0 ? 1 : -1, 0, 1);
    // the space gang's scorch marks and hot rods; each parks in the lower lane ahead of the garage
    const scorch = svgEl('g', {}, world), rodG = svgEl('g', {}, world);
    const PARK_F = [0.12, 0.2, 0.28], CATCH_F = [0.3, 0.56, 0.84];
    const rods = PARK_F.map((p, k) => {
      const x = X(p), sco = svgEl('g', { opacity: 0 }, scorch);
      svgEl('ellipse', { cx: px(x), cy: px(yL + 1), rx: px(56 * carS), ry: px(6 * carS), fill: '#141418', opacity: 0.55 }, sco);
      svgEl('path', { d: `M${px(x - dir * 40 * carS)} ${px(yL - 2)} l${px(-dir * 60 * carS)} ${px(2)} M${px(x - dir * 34 * carS)} ${px(yL + 3)} l${px(-dir * 50 * carS)} 0`, stroke: '#141418', 'stroke-width': px(3 * carS), 'stroke-linecap': 'round', opacity: 0.5 }, sco);
      const r = crRod(rodG, k, carS), g = pin(r.g);
      g.style.transform = TF(x, yL, dir, 0, 1);
      return Object.assign(r, { g, k, p, c: CATCH_F[k], x, y: yL, sco });
    });
    // the tools on the pegboard hooks, hidden until each one is hung
    const toolG = svgEl('g', {}, world);
    const tools = CR_ROW.map((i, j) => {
      const h = hooks[j], g = pin(svgEl('g', { opacity: 0 }, toolG)), swing = svgEl('g', {}, g);
      svgEl('circle', { r: px(2 * toolS), cy: 0, fill: '#2a2e35' }, swing);
      const t = crTool(swing, i, toolS);
      t.setAttribute('transform', `translate(0 ${px(24 * toolS)})`);
      swing.style.transformBox = 'view-box'; swing.style.transformOrigin = '0px 0px';
      g.style.transform = TF(h.x, h.y);
      return { g, swing, i, j, x: h.x, y: h.y };
    });
    // the racing stripe: from the far side of the page across to the key (its path is set by the click, which knows
    // where the key is); a red band with white pinstripes either side
    const stripeG = svgEl('g', {}, world);
    // the flight's map and overpass, and the landing's extras, on top
    const flyG = svgEl('g', {}, world), extra = svgEl('g', {}, world);
    const lane = f => [X(f), yL + slalom(f)];
    const W = {
      world, R, rw, rh, Gs, Gf, covered, roadTop, band, yU, yL, gap, carS, se, sa, dir, X, spanLen, slalom, lane, sc,
      towns, O, fx0, fx1, ft, top, neon, neonOn, neonOff, neonDark, lift, hooks, tools, toolS, lights, signs, busG, busFace, busAway, busOffX, cones, cat, catG,
      scorch, rods, stripeG, flyG, extra, garage, kerbY, BUS_F, CAT_F, CONE0, CONE_STEP, CATCH_F, signS,
      stripeD: null, stripePts: null,
      // the state the click leaves: the sign lit, the town's windows lit, the tools hung, the gang parked on their
      // scorch marks, the signs up (a few crooked) and the stripe painted
      settle() {
        neonOn.setAttribute('opacity', '1'); neonDark.setAttribute('opacity', '0');
        towns.forEach(b => b.on.setAttribute('opacity', '1'));
        tools.forEach(t => t.g.setAttribute('opacity', '1'));
        rods.forEach(r => { r.sco.setAttribute('opacity', '1'); r.g.style.transform = TF(r.x, r.y, dir, 0, 1); });
        signs.forEach(s => { s.g.style.transform = TF(s.x, kerbY, 1, s.tilt); });
        stripeG.querySelectorAll('path').forEach(p => p.setAttribute('stroke-dashoffset', p.getAttribute('data-k') === 'paint' ? '-1' : '0'));
      },
      // the gang's hot rods spun out where the helmet caught them (for a landing with no flight before it)
      caught() {
        rods.forEach(r => { const [x, y] = lane(r.c); r.x = x; r.y = y; r.rot = (r.k % 2 ? -1 : 1) * 14; r.g.style.transform = TF(x, y, dir, r.rot, 1); });
      }
    };
    return W;
  }

  // ---------- click ----------

  // Carranger click: the town at dusk fades up round the key and the garage stands round the robot's place; the neon
  // Open sign flickers on and the shutter rattles up on an empty bay; the robot rises into it on the lift; a spray gun
  // paints a red racing stripe across the page to the key and it is lit at the far end like a fuse; the key
  // turns like an ignition key, coughs puffs of exhaust out of its socket and catches with a roar as the spark burns into it, the town's windows
  // lighting up from the key outwards; each mark flies off the key as a tool in its member's colour and hangs itself on
  // the pegboard; the space gang's hot rods drop out of the sky on rocket flames, bounce onto the street, leave scorch
  // marks and honk; road signs spring up all along the street, and the hot rods rev and lurch and knock a few of them
  // crooked.
  const CRC = { fade: 0, fadeMs: 600, neon: 600, neonMs: 700, shutter: 1300, shutterMs: 1600, rise: 2100, riseMs: 1800,
    paint: 4000, paintMs: 2000, fuse: 6300, fuseMs: 2500, sputter: [6750, 7300, 7800, 8250], catch: 8800, tools: 9600, toolFly: 720,
    gang: 11700, honk: 13200, signs: 13900, rev: 15000, knock: 15250, clear: 16400, clearMs: 800 };
  const CR_TOOL_AT = [0, 380, 950, 600, 1250];   // by row
  const CR_DROP_AT = [0, 260, 610];
  const CR_HONK = ['HONK!', 'BEEP!', 'HONK!'];
  let crHeld = null;
  function crDropHeld() { if (!crHeld) return; clearTimeout(crHeld.timer); crHeld.page.remove(); crHeld = null; crDrop(); }
  // a new click while a landing still plays (a replay in the preview) stops that landing at once, and the landing's
  // own clean-up then leaves the bay alone, since the new click has it
  let crGen = 0, crStopLanding = null;

  async function crClick({ rotor, face, layer }) {
    crGen++;
    if (crStopLanding) { const s = crStopLanding; crStopLanding = null; s(); }
    crDropHeld();
    const emblem = layer(face, 'emblem');
    if (!emblem) return;
    const C = CRC, E = C.clear + C.clearMs, anims = [], wAnims = [];
    const keep = a => { anims.push(a); return a; };
    const wk = a => { anims.push(a); wAnims.push(a); return a; };
    const o = ms => clamp(ms / E, 0, 1);
    const overlay = svgEl('svg', { viewBox: '0 0 240 545', 'aria-hidden': 'true' }, rotor);
    overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    const odefs = svgEl('defs', {}, overlay);
    const marks = Array.from((layer(face, 'marks') || { children: [] }).children);
    const lineEls = Array.from(((layer(face, 'lines') || { querySelectorAll: () => [] }).querySelectorAll('path')));
    const box = rotor.getBoundingClientRect();
    const toScreen = (x, y) => [box.left + box.width * x / 240, box.top + box.height * y / 545];
    const [kx, ky] = toScreen(...CR_SOCKET);
    const [vw, vh] = crView();
    const mn = Math.min(vw, vh), sc = clamp(mn / 480, 0.75, 1.8), ku = box.width / 240;
    const backPage = crLayer(4), front = crLayer(null);
    const rnd = crRandom(1996);
    let held = null;
    try {
      // On the key: the socket coughs teal with each sputter and lights for good when the engine catches, the lines
      // light with it; each mark lights in its member's colour as its tool flies off and stays dim until the end; the
      // flag flashes red when the fuse burns into the key
      const [sx, sy] = CR_SOCKET, sock = around(svgEl('g', { opacity: 0 }, overlay), sx, sy);
      svgEl('circle', { cx: sx, cy: sy, r: 48, fill: crGlow(odefs, CR_TEAL) }, sock);
      svgEl('circle', { cx: sx, cy: sy, r: 16, fill: CR_TEAL, stroke: CR_TEAL_LT, 'stroke-width': 2.5 }, sock);
      svgEl('circle', { cx: sx, cy: sy, r: 6, fill: CR_TEAL_LT }, sock);
      const sf = [{ opacity: 0, transform: 'scale(1)' }];
      C.sputter.forEach((t, n) => sf.push({ opacity: 0, transform: 'scale(1)', offset: o(t - 20) }, { opacity: 0.55 + 0.1 * n, transform: 'scale(1.15)', offset: o(t + 60) }, { opacity: 0, transform: 'scale(1)', offset: o(t + 260) }));
      sf.push({ opacity: 0, transform: 'scale(1)', offset: o(C.catch - 20) }, { opacity: 1, transform: 'scale(1.5)', offset: o(C.catch + 120) }, { opacity: 1, transform: 'scale(1)', offset: o(C.catch + 500) },
        { opacity: 1, offset: o(C.clear + 300) }, { opacity: 0 });
      keep(sock.animate(sf, { duration: E, easing: 'linear', fill: 'both' }));
      if (lineEls.length) {
        const lit = svgEl('g', { opacity: 0 }, overlay);
        lineEls.forEach(l => svgEl('path', { d: l.getAttribute('d') || '', fill: 'none', stroke: CR_TEAL_LT, 'stroke-width': 4.5, 'stroke-linecap': 'round' }, lit));
        keep(lit.animate([{ opacity: 0 }, { opacity: 0, offset: o(C.catch) }, { opacity: 1, offset: o(C.catch + 150) }, { opacity: 0.7, offset: o(C.catch + 900) }, { opacity: 0.7, offset: o(C.clear + 300) }, { opacity: 0 }], { duration: E, easing: 'linear', fill: 'both' }));
      }
      marks.forEach((mark, j) => {
        const i = CR_ROW[j % 5], t = C.tools + CR_TOOL_AT[j % 5], [mx, my] = CR_MARKS[j % 5];
        const lit = around(svgEl('circle', { cx: mx, cy: my, r: 9, fill: CR_LIGHT[i], opacity: 0 }, overlay), mx, my);
        keep(lit.animate([{ opacity: 0, transform: 'scale(1)' }, { opacity: 0, offset: o(t) }, { opacity: 1, transform: 'scale(1.5)', offset: o(t + 140) }, { opacity: 0, transform: 'scale(1)', offset: o(t + 460) }, { opacity: 0 }], { duration: E, easing: 'linear', fill: 'both' }));
        keep(mark.animate([{ opacity: 1 }, { opacity: 1, offset: o(t + 150) }, { opacity: 0.3, offset: o(t + 400) }, { opacity: 0.3, offset: o(C.clear) }, { opacity: 1, offset: o(C.clear + 500) }, { opacity: 1 }], { duration: E, easing: 'linear', fill: 'both' }));
      });
      const paintEnd = C.catch, flag = around(svgEl('g', { opacity: 0 }, overlay), 136, 106);
      Array.from(emblem.querySelectorAll('path')).forEach(p => svgEl('path', { d: p.getAttribute('d') || '', fill: '#ff8a7a', stroke: '#ffffff', 'stroke-width': 2 }, flag));
      keep(flag.animate([{ opacity: 0, transform: 'scale(1)' }, { opacity: 0, offset: o(paintEnd - 40) }, { opacity: 1, transform: 'scale(1.1)', offset: o(paintEnd + 120) }, { opacity: 0, transform: 'scale(1)', offset: o(paintEnd + 700) }, { opacity: 0 }], { duration: E, easing: 'linear', fill: 'both' }));

      if (backPage && front) {
        const pg = crPage(backPage, vw, vh);
        const frame = layer(face, 'frame'), frameD = frame && frame.getAttribute && frame.getAttribute('d');
        if (frameD) pg.cut(crMapPath(frameD, (x, y) => toScreen(x, y)));
        const W = crWorld(pg, pg.back, vw, vh), dir = W.dir, cs = W.carS;
        const clickBack = svgEl('g', {}, pg.back);
        const fdefs = svgEl('defs', {}, front), fg = svgEl('g', {}, front), fx = svgEl('g', {}, front);
        keep(svgEl('g', {}, overlay).animate([{ opacity: 1 }, { opacity: 1 }], { duration: E }));
        keep(W.world.animate([{ opacity: 0 }, { opacity: 1 }], { duration: C.fadeMs, delay: C.fade, easing: 'ease-out', fill: 'backwards' }));

        // 1. the neon Open sign flickers on, unsure, then holds
        const nf = [{ opacity: 0 }, { opacity: 0, offset: o(C.neon) }];
        [[60, 1], [110, 0], [190, 0.8], [230, 0], [380, 1], [420, 0.2], [470, 1]].forEach(([d, v]) => nf.push({ opacity: v, offset: o(C.neon + d) }));
        nf.push({ opacity: 1 });
        nf.forEach(k => { k.easing = 'steps(1, end)'; });
        wk(W.neonOn.animate(nf, { duration: E, easing: 'linear', fill: 'both' }));
        wk(W.neonDark.animate([{ opacity: 1 }, { opacity: 1, offset: o(C.neon + 470) }, { opacity: 0, offset: o(C.neon + 471) }, { opacity: 0 }], { duration: E, easing: 'linear', fill: 'both' }));

        // 2. the shutter rattles up over the empty bay (on the front layer, over everything in the opening)
        const O = W.O, ob = Math.min(O.b, vh + pg.m), sh = around(svgEl('g', {}, fg), 0, O.t), shH = ob - O.t;
        svgEl('path', { d: crRect(O.l, O.t, O.r - O.l, shH), fill: crLinear(fdefs, [[0, '#c9ced6'], [0.5, '#9aa2ad'], [1, '#c3c9d1']], 0, 0, 1, 0), stroke: '#3a3f47', 'stroke-width': 2 }, sh);
        let slats = '';
        for (let y = O.t + 9 * sc; y < ob; y += 9 * sc) slats += `M${px(O.l)} ${px(y)} H${px(O.r)} `;
        svgEl('path', { d: slats, stroke: '#5c636d', 'stroke-width': 1.4 }, sh);
        svgEl('path', { d: crRound((O.l + O.r) / 2 - 16 * sc, ob - 16 * sc, 32 * sc, 6 * sc, 3 * sc), fill: '#3a3f47' }, sh);
        const drum = svgEl('path', { d: crRound(O.l - 4, O.t - 10 * sc, O.r - O.l + 8, 12 * sc, 6 * sc), fill: '#7a828c', stroke: '#2a2e35', 'stroke-width': 1.5 }, fg);
        const shf = [{ transform: 'translateY(0px) scaleY(1)' }, { transform: 'translateY(0px) scaleY(1)', offset: o(C.shutter) }];
        [[0.1, 0.9, -3], [0.18, 0.86, 2], [0.3, 0.72, -2], [0.42, 0.66, 2], [0.55, 0.48, -3], [0.66, 0.4, 1], [0.8, 0.2, -2], [0.92, 0.07, 1]].forEach(([u, s, j]) => shf.push({ transform: `translateY(${px(j)}px) scaleY(${s})`, offset: o(C.shutter + u * C.shutterMs) }));
        shf.push({ transform: 'translateY(0px) scaleY(0)', offset: o(C.shutter + C.shutterMs) }, { transform: 'translateY(0px) scaleY(0)' });
        keep(sh.animate(shf, { duration: E, easing: 'linear', fill: 'both' }));
        keep(drum.animate([{ opacity: 1 }, { opacity: 1, offset: o(C.shutter + C.shutterMs + 200) }, { opacity: 0, offset: o(C.shutter + C.shutterMs + 600) }, { opacity: 0 }], { duration: E, easing: 'linear', fill: 'both' }));
        crShake([pg.back], C.shutter, C.shutterMs, 1.5 * sc, keep, 11);

        // 3. the robot rises into the bay on the lift, out of the floor: the bay itself moves up from below the floor,
        //    clipped at the floor line, and the lift's plate and ram rise with it; air hisses out at the top
        const found = crFindBay(), floorY = Math.min(W.Gf, vh + 2), D = Math.max(40, floorY - W.R.T + 16 * sc);
        if (found) crAfter(overlay, C.fade + C.fadeMs, () => {
          if (!overlay.isConnected) return;
          crLift(found.bay, found.robot);
          const b = found.bay.getBoundingClientRect ? found.bay.getBoundingClientRect() : null;
          if (!b || !found.bay.animate) return;
          const ib = Math.max(0, b.bottom - floorY), t = C.rise - C.fade - C.fadeMs;
          found.bay.animate([{ transform: `translateY(${px(D)}px)`, clipPath: `inset(0px 0px ${px(ib + D)}px 0px)` }, { transform: 'translateY(0px)', clipPath: `inset(0px 0px ${px(ib)}px 0px)` }],
            { duration: C.riseMs, delay: t, easing: 'cubic-bezier(.35,.6,.35,1)', fill: 'backwards' });
        });
        wk(W.lift.animate([{ transform: `translateY(${px(D)}px)` }, { transform: `translateY(${px(D)}px)`, offset: o(C.rise), easing: 'cubic-bezier(.35,.6,.35,1)' }, { transform: 'translateY(0px)', offset: o(C.rise + C.riseMs) }, { transform: 'translateY(0px)' }], { duration: E, easing: 'linear', fill: 'both' }));
        [-1, 1].forEach(sd => crPuff(fx, fdefs, sd < 0 ? W.R.L : W.R.R, floorY - 6 * sc, 44 * sc, C.rise + C.riseMs - 200, keep, rnd, { colour: '#eef2f6', n: 5, ms: 900 }));
        crShake([pg.back], C.rise + C.riseMs - 60, 300, 3 * sc, keep, 12);

        // 4. the ignition: the key coughs puffs of exhaust out of its socket, unevenly, and catches with a roar; the
        //    page rumbles and the town's windows light up from the key outwards
        C.sputter.forEach((t, n) => {
          crPuff(fx, fdefs, kx, ky, (24 + 8 * n) * sc, t, keep, rnd, { colour: '#b8bcc6', n: 4 + n, ms: 800 });
          crShake([pg.back], t, 180, (1.5 + n * 0.5) * sc, keep, 20 + n);
        });
        crPuff(fx, fdefs, kx, ky, 80 * sc, C.catch, keep, rnd, { colour: '#c9cdd6', n: 9, ms: 1300 });
        const roar = pin(svgEl('circle', { r: 100, fill: 'none', stroke: CR_TEAL_LT, 'stroke-width': px(4 * sc), opacity: 0 }, fx));
        keep(roar.animate([{ transform: TF(kx, ky, 0.2), opacity: 1 }, { transform: TF(kx, ky, mn * 0.7 / 100), opacity: 0 }], { duration: 900, delay: C.catch, easing: 'ease-out', fill: 'forwards' }));
        crShake([pg.back, found && found.bay && found.bay.style ? found.bay : null], C.catch, 700, 5 * sc, keep, 25);
        W.towns.forEach(b => {
          const t = C.catch + 120 + Math.abs(b.x - kx) / Math.max(1, vw) * 1100 + rnd() * 120;
          wk(b.on.animate([{ opacity: 0 }, { opacity: 0, offset: o(t) }, { opacity: 1, offset: o(t + 90) }, { opacity: 1 }], { duration: E, easing: 'linear', fill: 'both' }));
        });

        // 5. the tools: each mark on the key flies out as a tool in its member's colour, turning over, and hangs itself
        //    on its hook on the pegboard, where it swings to a stop
        W.tools.forEach(tl => {
          const j = tl.j, t = C.tools + CR_TOOL_AT[j], [mx, my] = toScreen(...CR_MARKS[j]), F = C.toolFly;
          const flyer = pin(svgEl('g', { opacity: 0 }, fx));
          crTool(flyer, tl.i, W.toolS);
          const s0 = 9 * ku / (22 * W.toolS), peakX = (mx + tl.x) / 2, peakY = Math.min(my, tl.y) - vh * 0.1, hangY = tl.y + 24 * W.toolS, spin = (j % 2 ? -1 : 1) * 360;
          const fr = [];
          for (let n = 0; n <= 10; n++) {
            const u = n / 10, v = 1 - u, x = v * v * mx + 2 * v * u * peakX + u * u * tl.x, y = v * v * my + 2 * v * u * peakY + u * u * hangY;
            fr.push({ transform: TF(x, y, s0 + (1 - s0) * ease(u), u * spin), opacity: 1, offset: u * 0.95 });
          }
          fr.push({ transform: TF(tl.x, hangY, 1, spin), opacity: 0 });
          keep(flyer.animate(fr, { duration: F, delay: t, easing: 'ease-in-out', fill: 'forwards' }));
          wk(tl.g.animate([{ opacity: 0 }, { opacity: 0, offset: o(t + F * 0.95) }, { opacity: 1, offset: o(t + F * 0.95 + 1) }, { opacity: 1 }], { duration: E, easing: 'linear', fill: 'both' }));
          const sw = [{ transform: 'rotate(0deg)' }, { transform: `rotate(${j % 2 ? -26 : 26}deg)`, offset: 0.15 }, { transform: `rotate(${j % 2 ? 16 : -16}deg)`, offset: 0.38 },
            { transform: `rotate(${j % 2 ? -8 : 8}deg)`, offset: 0.6 }, { transform: `rotate(${j % 2 ? 3 : -3}deg)`, offset: 0.8 }, { transform: 'rotate(0deg)' }];
          wk(tl.swing.animate(sw, { duration: 1300, delay: t + F * 0.95, easing: 'ease-in-out', fill: 'both' }));
          crSparks(fx, tl.x, tl.y, 14 * sc, t + F * 0.95, keep, rnd, [CR_LIGHT[tl.i], '#ffffff'], 6, 2 * sc);
        });

        // 6. the space gang: three outlaw hot rods drop out of the sky on rocket flames, bounce onto the street in front
        //    of the garage and leave scorch marks; then they honk
        // (each hot rod has one animation for the whole click: the drop, then the rev and lurch of step 7)
        W.rods.forEach(r => {
          const t = C.gang + CR_DROP_AT[r.k], x = r.x, y0 = -pg.m - 90 * cs, y = W.yL, fall = 720, tilt = -dir * 14;
          const at = (off, xx, yy, rr, ez) => Object.assign({ transform: TF(xx, yy, dir, rr, 1), offset: off }, ez ? { easing: ez } : {});
          const fr = [at(0, x, y0, tilt), at(o(t), x, y0, tilt, 'cubic-bezier(.5,0,.9,.6)'), at(o(t + fall), x, y, 0), at(o(t + fall + 130), x, y - 18 * cs, dir * 4),
            at(o(t + fall + 280), x, y, 0), at(o(t + fall + 360), x, y - 5 * cs, 0), at(o(t + fall + 430), x, y, 0)];
          // 7b. later, the rev: it shudders, rears up and lurches forward, and settles back
          const tr = C.rev + [0, 160, 90][r.k], up = -dir * 11, lunge = dir * 26 * cs;
          fr.push(at(o(tr), x, y, 0));
          [[60, 1.5], [120, -1.5], [180, 1.5], [240, -1]].forEach(([d, j]) => fr.push(at(o(tr + d), x + j, y, 0)));
          fr.push(at(o(tr + 420), x + lunge * 0.5, y, up), at(o(tr + 560), x + lunge, y, up * 0.6), at(o(tr + 760), x + lunge * 0.4, y, 0), at(o(tr + 1000), x, y, 0));
          fr.push({ transform: TF(x, y, dir, 0, 1) });
          wk(r.g.animate(fr, { duration: E, easing: 'ease-out', fill: 'both' }));
          crPuff(fx, fdefs, x - dir * 60 * cs, y - 10 * cs, 34 * sc, tr, keep, rnd, { colour: '#9aa0aa', n: 5, ms: 800 });
          crPuff(fx, fdefs, x - dir * 60 * cs, y - 10 * cs, 28 * sc, tr + 360, keep, rnd, { colour: '#9aa0aa', n: 4, ms: 700 });
          // the rocket flames under them as they fall, out as they land
          const fl = pin(svgEl('g', { opacity: 0 }, fx)), fl2 = svgEl('g', { transform: `scale(${cs.toFixed(3)})` }, fl);
          svgEl('path', { d: 'M-46 4 Q-50 26 -38 46 Q-32 26 -26 4 Z M20 4 Q18 22 30 38 Q36 22 40 4 Z', fill: '#ffb21e', opacity: 0.9 }, fl2);
          svgEl('path', { d: 'M-42 4 Q-42 18 -37 30 Q-33 18 -30 4 Z M24 4 Q24 15 30 25 Q33 15 36 4 Z', fill: '#fff3c4' }, fl2);
          keep(fl.animate([{ transform: TF(x, y0, dir, tilt, 1), opacity: 1 }, { transform: TF(x, y - 4 * cs, dir, 0, 1), opacity: 1, offset: 0.92 }, { transform: TF(x, y, dir, 0, 1), opacity: 0 }],
            { duration: fall, delay: t, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' }));
          wk(r.sco.animate([{ opacity: 0 }, { opacity: 0, offset: o(t + fall) }, { opacity: 1, offset: o(t + fall + 200) }, { opacity: 1 }], { duration: E, easing: 'linear', fill: 'both' }));
          crPuff(fx, fdefs, x, y, 60 * cs, t + fall, keep, rnd, { colour: '#8a8070', n: 6, ms: 900 });
          crSparks(fx, x, y - 4, 40 * cs, t + fall, keep, rnd, ['#ffb21e', '#fff3c4'], 8, 2 * sc);
          crShake([pg.back], t + fall, 260, 4 * sc, keep, 30 + r.k);
          // the honk
          const hb = pin(crBubble(fx, CR_HONK[r.k], clamp(52 * sc, 38, 90), r.k === 1 ? '#d7f25a' : '#fffdf4')), ht = C.honk + [0, 210, 470][r.k], hx = x, hy = y - 52 * cs;
          keep(hb.animate([{ transform: TF(hx, hy, 0), opacity: 0 }, { transform: TF(hx, hy, 1.2, -6), opacity: 1, offset: 0.12 }, { transform: TF(hx, hy, 1, 3), opacity: 1, offset: 0.22 }, { transform: TF(hx, hy, 1, 0), opacity: 1, offset: 0.8 }, { transform: TF(hx, hy - 10 * sc, 0.9), opacity: 0 }],
            { duration: 1100, delay: ht, easing: 'ease-out', fill: 'both' }));
          crShake([r.driver], ht, 300, 2, keep, 34 + r.k);
        });

        // 7. the road signs spring up all along the street; the hot rods rev, rear up and lurch, and knock a few crooked
        W.signs.forEach((s, n) => {
          const t = C.signs + [0, 330, 120, 560, 240, 720, 450][n % 7];
          const fr = [{ transform: TF(s.x, W.kerbY, 1, 0, 0.01) }, { transform: TF(s.x, W.kerbY, 1, 0, 0.01), offset: o(t) }, { transform: TF(s.x, W.kerbY, 1, 0, 1.2), offset: o(t + 220) }, { transform: TF(s.x, W.kerbY, 1, 0, 0.92), offset: o(t + 330) }, { transform: TF(s.x, W.kerbY, 1, 0, 1), offset: o(t + 420) }];
          if (s.tilt) {
            const k = C.knock + 140 * n % 400;
            fr.push({ transform: TF(s.x, W.kerbY, 1, 0, 1), offset: o(k) }, { transform: TF(s.x, W.kerbY, 1, s.tilt * 1.6, 1), offset: o(k + 140) }, { transform: TF(s.x, W.kerbY, 1, s.tilt * 0.7, 1), offset: o(k + 320) }, { transform: TF(s.x, W.kerbY, 1, s.tilt, 1), offset: o(k + 480) });
            crPuff(fx, fdefs, s.x, W.kerbY, 30 * sc, k, keep, rnd, { colour: '#b9b2a4', n: 4, ms: 600 });
          }
          fr.push({ transform: TF(s.x, W.kerbY, 1, s.tilt, 1) });
          wk(s.g.animate(fr, { duration: E, easing: 'ease-out', fill: 'both' }));
        });
        // 8. (plays between the rise and the ignition) the spray job: a spray gun paints a red racing stripe with white pinstripes right across the page, from
        //    the far side to the key's socket, in a mist of red; then it is lit at the far end and burns along like a
        //    fuse, the paint burning off behind the spark and leaving a glowing ember line, and when the spark reaches
        //    the key the engine catches (the ember line later becomes the route on the town map)
        const far = kx < vw / 2 ? vw + pg.m : -pg.m, y0 = clamp(W.top - vh * 0.06, vh * 0.08, ky);
        // over the garage's roof, in the sky, and down past its wall to the key
        const gx = far > kx ? clamp(W.fx0 - 40 * sc, kx, far) : clamp(W.fx1 + 40 * sc, far, kx);
        const P0 = [far, y0], P1 = [far + (kx - far) * 0.45, y0 - vh * 0.03], P2 = [gx, y0 - vh * 0.01], P3 = [kx, ky];
        const bez = u => { const v = 1 - u; return [0, 1].map(k => v * v * v * P0[k] + 3 * v * v * u * P1[k] + 3 * v * u * u * P2[k] + u * u * u * P3[k]); };
        const sd = `M${px(P0[0])} ${px(P0[1])} C${px(P1[0])} ${px(P1[1])} ${px(P2[0])} ${px(P2[1])} ${px(P3[0])} ${px(P3[1])}`;
        W.stripeD = sd;
        const SW = clamp(18 * sc, 12, 32), T0 = C.paint, TM = C.paintMs, F0 = C.fuse, FM = C.catch - C.fuse;
        // painted on from the far side, then burnt off from the far side as the fuse runs
        const burn = [{ strokeDashoffset: 1 }, { strokeDashoffset: 1, offset: o(T0) }, { strokeDashoffset: 0, offset: o(T0 + TM) }, { strokeDashoffset: 0, offset: o(F0) },
          { strokeDashoffset: -1, offset: o(F0 + FM) }, { strokeDashoffset: -1 }];
        [[SW * 1.5, '#fffaf0'], [SW * 1.15, CR_RED], [SW * 0.9, '#e2352d']].forEach(([w, c]) => {
          const st = svgEl('path', { d: sd, fill: 'none', stroke: c, 'stroke-width': px(w), 'stroke-linecap': 'butt', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1, 'data-k': 'paint' }, W.stripeG);
          wk(st.animate(burn, { duration: E, easing: 'linear', fill: 'both' }));
        });
        const pin2 = svgEl('path', { d: sd, fill: 'none', stroke: '#fffaf0', 'stroke-width': px(1.2 * sc), pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1, opacity: 0.8, 'data-k': 'paint' }, W.stripeG);
        wk(pin2.animate(burn, { duration: E, easing: 'linear', fill: 'both' }));
        // the ember line the fuse leaves behind: a soft glow and a hot core, drawn in behind the spark
        [[SW * 0.75, '#ff7a3c', 0.3], [SW * 0.28, '#ff5a3c', 1]].forEach(([w, c, op]) => {
          const em = svgEl('path', { d: sd, fill: 'none', stroke: c, 'stroke-width': px(w), 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1, opacity: op, 'data-k': 'ember' }, W.stripeG);
          wk(em.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 1, offset: o(F0) }, { strokeDashoffset: 0, offset: o(F0 + FM) }, { strokeDashoffset: 0 }], { duration: E, easing: 'linear', fill: 'both' }));
        });
        // the gun, at the head of the stripe by length along it
        const N = 60, pts = [], cum = [0];
        for (let n = 0; n <= N; n++) { pts.push(bez(n / N)); if (n) cum.push(cum[n - 1] + Math.hypot(pts[n][0] - pts[n - 1][0], pts[n][1] - pts[n - 1][1])); }
        const Ltot = cum[N] || 1, gun = pin(svgEl('g', { opacity: 0 }, fx)), gs = clamp(1.1 * sc, 0.8, 2);
        crSprayGun(gun, gs);
        const gfr = [];
        for (let n = 0; n <= N; n += 3) {
          const u = cum[n] / Ltot, a = pts[Math.min(N, n + 1)], b = pts[Math.max(0, n - 1)], ang = Math.atan2(a[1] - b[1], a[0] - b[0]) * 180 / Math.PI;
          const face = Math.cos(ang * Math.PI / 180) > 0 ? -1 : 1;
          gfr.push({ transform: TF(pts[n][0], pts[n][1] - SW * 0.9, face, 0, 1), opacity: 1, offset: u });
        }
        gfr[0].opacity = 0;
        keep(gun.animate(gfr, { duration: TM, delay: T0, easing: 'linear', fill: 'none' }));
        for (let n = 0; n < N; n += 4) crPuff(fx, fdefs, pts[n][0], pts[n][1], SW * 1.6, T0 + cum[n] / Ltot * TM, keep, rnd, { colour: '#ff6a5a', n: 3, ms: 700 });
        W.stripePts = pts;
        // the fuse: a lighter's flame at the far end, then a fizzing spark that runs along the stripe to the key, throwing
        // sparks as it goes
        const spark = pin(svgEl('g', { opacity: 0 }, fx)), sr = clamp(9 * sc, 7, 16);
        svgEl('circle', { r: px(sr * 2.4), fill: crGlow(fdefs, '#ffb347') }, spark);
        const star = svgEl('g', {}, spark);
        for (let n = 0; n < 8; n++) {
          const a = n * Math.PI / 4, l = n % 2 ? sr * 0.9 : sr * 1.6;
          svgEl('path', { d: `M0 0 L${px(Math.cos(a) * l)} ${px(Math.sin(a) * l)}`, stroke: n % 2 ? '#ffd76a' : '#fff6c8', 'stroke-width': px(1.6 * sc), 'stroke-linecap': 'round' }, star);
        }
        svgEl('circle', { r: px(sr * 0.45), fill: '#ffffff' }, spark);
        const sfr = [];
        for (let n = 0; n <= N; n += 2) sfr.push({ transform: TF(pts[n][0], pts[n][1]), opacity: 1, offset: cum[n] / Ltot });
        sfr[0].opacity = 0; sfr[1].opacity = 1;
        keep(spark.animate(sfr, { duration: FM, delay: F0, easing: 'linear', fill: 'none' }));
        keep(star.animate([{ transform: 'rotate(0deg) scale(1)' }, { transform: 'rotate(40deg) scale(1.3)' }, { transform: 'rotate(80deg) scale(0.9)' }, { transform: 'rotate(120deg) scale(1.2)' }],
          { duration: 220, delay: F0, iterations: Math.ceil(FM / 220), easing: 'linear' }));
        const lit = pin(svgEl('g', {}, fx));
        svgEl('circle', { r: px(sr * 3), fill: crGlow(fdefs, '#ffb347') }, lit);
        keep(lit.animate([{ transform: TF(pts[0][0], pts[0][1], 0.2), opacity: 0 }, { transform: TF(pts[0][0], pts[0][1], 1.2), opacity: 1, offset: 0.4 }, { transform: TF(pts[0][0], pts[0][1], 0.6), opacity: 0 }],
          { duration: 600, delay: F0 - 300, easing: 'ease-out', fill: 'both' }));
        for (let n = 0; n < N; n += 3) crSparks(fx, pts[n][0], pts[n][1], 22 * sc, F0 + cum[n] / Ltot * FM, keep, rnd, ['#ffd76a', '#ff8a3c', '#ffffff'], 4, 1.8 * sc);
        crSparks(fx, kx, ky, 40 * sc, C.catch, keep, rnd, ['#ffd76a', '#ffffff', CR_TEAL_LT], 14, 2.6 * sc);

        // 9. the effects clear for the flight; the town, the garage, the gang and the ember line stay
        keep(fg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: C.clearMs, delay: C.clear, easing: 'ease-in', fill: 'forwards' }));
        keep(fx.animate([{ opacity: 1 }, { opacity: 0 }], { duration: C.clearMs, delay: C.clear, easing: 'ease-in', fill: 'forwards' }));
        held = { pg, vw, vh, W, clickBack };
      }
      await Promise.all(anims.filter(a => a.playState !== 'idle').map(a => a.finished.catch(() => {})));
    } finally {
      [emblem, ...marks].filter(Boolean).forEach(n => n.getAnimations && n.getAnimations().forEach(a => a.cancel()));
      overlay.remove();
      if (front) front.remove();
      if (held && backPage && backPage.isConnected !== false) {
        held.clickBack.remove();
        wAnims.forEach(a => a.cancel());
        held.W.settle();
        crHeld = { page: backPage, pg: held.pg, W: held.W, vw: held.vw, vh: held.vh, timer: setTimeout(crDropHeld, 15000) };
      } else {
        if (backPage) backPage.remove();
        crDrop();
      }
    }
  }

  // ---------- flight ----------

  // Carranger flight: the page from the click stays up, the robot in its bay. A road map of the town unfolds over the
  // sky above the garage, panel by panel, and the helmet drives its streets, leaving a dotted red route, and the map
  // folds away behind it; it swoops down onto the street by the garage, where the hot rods bolt and it chases them
  // through the traffic: a bus pulls out and it hops over it, it weaves between the cones, a cat walks onto the
  // crossing and it hops over that too; the traffic lights turn green just ahead of it, and it catches the hot rods one
  // by one, each spinning out in a puff of smoke, seeing stars. At the end of the street the road lifts off into an
  // overpass that climbs above the rooftops, loops the loop and brings it back to the garage, into the bay.
  const CR_FLY = { duration: 15000 };
  let crPlan = null, crFly = null, crLand = null;
  function crHole(pg, r) { pg.cut(`M${px(r.left)} ${px(r.top)} H${px(r.left + r.width)} V${px(r.top + r.height)} H${px(r.left)} Z`); }
  // The space the part can fly in, in stage pixels: the window, cut down to every box round the stage that clips
  // what spills out of it (the app's console screen does)
  function crFlySpace(stage, r) {
    const [vw, vh] = crView();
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
  // the hot rod k's place along the street (as a fraction of it) at flight fraction f, while it flees
  function crRodF(plan, r, f) {
    const u = clamp((f - plan.st[0]) / ((plan.catchF[r.k] - plan.st[0]) || 1), 0, 1);
    return r.p + (r.c - r.p) * (1 - (1 - u) * (1 - u));
  }
  // The flight path, worked out in window pixels (where the page's town is) and handed over in the stage's: an arc up
  // from the key to the map's corner; along the map's streets, a turn at each corner; a swoop down to the street by
  // the garage; the street run to its far end, weaving round the cones and hopping over the bus and the cat; up the
  // overpass's ramp, round its loop and along it back to the garage; and down into the bay. Sampled every few pixels
  // and lightly smoothed, each point timed by its distance from the last (plus a half) times its pace w, as the install
  // job times it.
  function crLinePlan(stage, start, slot, W) {
    const r = stage.getBoundingClientRect(), box = crFlySpace(stage, r), [vw, vh] = crView(), sc = W.sc;
    const bx0 = box.x + r.left, by0 = box.y + r.top, bx1 = bx0 + box.w, by1 = by0 + box.h;
    const sw = { x: slot.x + r.left, y: slot.y + r.top };
    const raw = [{ x: start.x + r.left, y: start.y + r.top, w: 1 }], last = () => raw[raw.length - 1];
    const add = (x, y, w) => raw.push({ x, y, w });
    const bez = (c, b, n, w) => { const a = last(); for (let j = 1; j <= n; j++) { const u = j / n, v = 1 - u; add(v * v * a.x + 2 * v * u * c.x + u * u * b.x, v * v * a.y + 2 * v * u * c.y + u * u * b.y, w); } };
    const line = (b, w) => { const a = last(), n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 14)); for (let j = 1; j <= n; j++) add(a.x + (b.x - a.x) * j / n, a.y + (b.y - a.y) * j / n, w); };
    // 1. the map, over the sky above the garage, and its streets;
    //    big: it may cover the garage's sign and roof, down to just above the opening
    const my0 = Math.max(by0 + 10, vh * 0.05), my1 = clamp(Math.min(W.O.t - 10 * sc, vh * 0.6), my0 + vh * 0.2, by1 - 40);
    const mh = my1 - my0, mw = Math.min((bx1 - bx0) * 0.92, mh * 2.2), mx0 = clamp(vw / 2, bx0 + mw / 2 + 8, bx1 - mw / 2 - 8) - mw / 2, mx1 = mx0 + mw;
    const gx0 = mx0 + mw * 0.1, gw = mw * 0.8, gy0 = my0 + mh * 0.14, gh = mh * 0.72;
    const mirror = W.se < vw / 2;
    const node = ([c, rr]) => ({ x: gx0 + (mirror ? 4 - c : c) * gw / 4, y: gy0 + rr * gh / 2 });
    const pattern = [[0, 2], [0, 0], [2, 0], [2, 2], [3, 2], [3, 1], [4, 1], [4, 2]].map(node);
    bez({ x: (last().x + pattern[0].x) / 2, y: Math.min(last().y, pattern[0].y) - mh * 0.2 }, pattern[0], 18, 1);
    const mapA = raw.length - 1;
    pattern.slice(1).forEach(p => line(p, 0.62));
    const mapB = raw.length - 1;
    // 2. the swoop down to the street by the garage
    const hov = clamp(W.carS * 24, 10, 26), yRun = f => W.yL + W.slalom(f) - hov;
    const S0 = { x: W.X(0), y: yRun(0) };
    bez({ x: S0.x, y: last().y }, S0, 18, 0.8);
    // 3. the street run, hopping over the bus and the cat (both pull out into the lane after the hot rods are past)
    const st0 = raw.length - 1, n = Math.max(30, Math.ceil(W.spanLen / 9)), streetIdx = [st0], streetF = [0];
    const busHalf = (78 * W.carS * 0.9 + 26 * sc) / Math.max(1, W.spanLen), catHalf = (30 * sc) / Math.max(1, W.spanLen);
    const hop = (f, f0, half, h) => Math.abs(f - f0) < half ? h * Math.sin(Math.PI * (f - f0 + half) / (2 * half)) : 0;
    for (let j = 1; j <= n; j++) {
      const f = j / n, y = yRun(f) - hop(f, W.BUS_F, busHalf, W.carS * 62 + 14 * sc) - hop(f, W.CAT_F, catHalf, 36 * sc);
      add(W.X(f), y, 1.3);
      streetIdx.push(raw.length - 1); streetF.push(f);
    }
    // 4. the overpass: a ramp from the street's far end up above the rooftops, a loop, and on back toward the garage
    const ov0 = raw.length - 1, roofY = clamp(W.Gs - vh * 0.34, vh * 0.2, W.Gs - 60 * sc);
    // The helmet rides two radii above the ramp at the crown of the loop.
    const lr = Math.min(clamp(Math.min(W.spanLen * 0.12, vh * 0.1), 28, 110), Math.max(1, (roofY - by0 - 32 * sc) / 2));
    const back = -W.dir, LC = { x: clamp(W.sa + back * Math.max(W.spanLen * 0.32, lr * 2.4), bx0 + lr + 10, bx1 - lr - 10), y: roofY - lr };
    const ribbon0 = raw.length - 1;
    bez({ x: W.sa, y: roofY }, { x: LC.x, y: roofY }, 22, 0.85);
    const loop0 = raw.length - 1;
    for (let j = 1; j <= 30; j++) { const th = j / 30 * Math.PI * 2; add(LC.x + back * lr * Math.sin(th), LC.y + lr * Math.cos(th), 0.85); }
    const loop1 = raw.length - 1;
    const Ex = sw.x - back * (W.rw * 0.6 + 26 * sc), Ey = Math.min(roofY - lr * 0.2, sw.y + 30 * sc);
    const end = { x: clamp(Ex, bx0 + 20, bx1 - 20), y: Ey };
    const cA = last();
    bez({ x: (cA.x + end.x) / 2, y: cA.y }, end, 22, 0.85);
    const ov1 = raw.length - 1;
    // 5. off the end of the overpass and down into the bay
    bez({ x: (end.x + sw.x) / 2, y: Math.min(end.y, sw.y) - 50 * sc }, sw, 20, 1);
    const ribbon = raw.slice(ribbon0, ov1 + 1).map(p => [p.x, p.y]), loopIdx = [loop0 - ribbon0, loop1 - ribbon0];
    // dense samples, about 12 px apart, smoothed
    const pts = [{ x: raw[0].x, y: raw[0].y, w: 1 }], map = [0];
    for (let i = 1; i < raw.length; i++) {
      const a = raw[i - 1], b = raw[i], m = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 12));
      for (let j = 1; j <= m; j++) pts.push({ x: a.x + (b.x - a.x) * j / m, y: a.y + (b.y - a.y) * j / m, w: b.w });
      map.push(pts.length - 1);
    }
    for (let pass = 0; pass < 2; pass++) {
      const prev = pts.map(p => ({ x: p.x, y: p.y }));
      for (let i = 1; i < pts.length - 1; i++) { pts[i].x = (prev[i - 1].x + 2 * prev[i].x + prev[i + 1].x) / 4; pts[i].y = (prev[i - 1].y + 2 * prev[i].y + prev[i + 1].y) / 4; }
    }
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + (Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y) + 0.5) * pts[i].w);
    const T = cum[cum.length - 1] || 1;
    const samples = pts.map((p, i) => ({ x: p.x - r.left, y: p.y - r.top, t: cum[i] / T }));
    const ft = i => samples[map[i]].t;
    const sF = streetIdx.map(ft);
    // the flight fraction at street fraction fs
    const sf = fs => { const k = clamp(fs, 0, 1) * n, i = Math.min(n - 1, Math.floor(k)), u = k - i; return sF[i] + (sF[i + 1] - sF[i]) * u; };
    return {
      stage, r, samples, route: pts.slice(1, -1).map(p => ({ x: p.x - r.left, y: p.y - r.top, w: p.w })), slot: { x: slot.x, y: slot.y }, sc,
      map: { x0: mx0, y0: my0, x1: mx1, y1: my1, gx0, gy0, gw, gh, mirror, pattern, f: [ft(mapA), ft(mapB)] },
      st: [ft(st0), ft(st0 + n)], sf, catchF: W.CATCH_F.map(sf), ov: [ft(ov0), ft(ov1)], ribbon, loopIdx, roofY, hov
    };
  }
  function crSampleAt(plan, f) {
    const S = plan.samples;
    let lo = 0, hi = S.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (S[mid].t <= f) lo = mid; else hi = mid; }
    const a = S[lo], b = S[hi], u = clamp((f - a.t) / ((b.t - a.t) || 1), 0, 1);
    return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
  }
  function crDropFly(fly) { if (!fly) return; clearTimeout(fly.timer); fly.page.remove(); }

  // Cue: the click's page is still up (built afresh, the click's end state, if it has gone); the bay is lifted over it.
  async function crCue({ robot, stage, start, slot }) {
    const held = crHeld;
    if (held) { clearTimeout(held.timer); crHeld = null; }
    crDropFly(crFly); crFly = null;
    crDropFly(crLand); crLand = null;
    const [vw, vh] = held ? [held.vw, held.vh] : crView();
    const page = held ? held.page : crLayer(4);
    if (!page) { crPlan = null; return; }
    const anims = [];
    let pg = held ? held.pg : null, W = held ? held.W : null;
    if (!pg) {
      pg = crPage(page, vw, vh);
      W = crWorld(pg, pg.back, vw, vh);
      W.settle();
      anims.push(W.world.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'forwards' }));
    }
    crPlan = stage && start && slot ? crLinePlan(stage, start, slot, W) : null;
    if (!crPlan) { page.remove(); crDrop(); return; }
    const bay = robot ? bayBox(robot).bay : null;
    if (bay && bay.getBoundingClientRect) {
      if (bay.style) crLift(bay, robot);
      else crHole(pg, bay.getBoundingClientRect());
    }
    const fly = { page, pg, vw, vh, W };
    fly.timer = setTimeout(() => { if (crFly === fly) crFly = null; crDropFly(fly); crDrop(); }, 30000);
    crFly = fly;
    await Promise.all(anims.map(a => a.finished.catch(() => {})));
  }

  function crRoute({ stage, start, slot }) {
    if (!crPlan || crPlan.stage !== stage) {
      if (!crFly) return [];
      crPlan = crLinePlan(stage, start, slot, crFly.W);
    }
    return crPlan.route;
  }

  // the town map, drawn into g (window pixels): paper, blocks, a park and a pond, the streets, the key's star where
  // the helmet comes in and the garage where it leaves
  function crMapArt(g, defs, M, sc) {
    const w = M.x1 - M.x0, h = M.y1 - M.y0, sw = clamp(6 * sc, 4, 10), cw = M.gw / 4, rh = M.gh / 2;
    svgEl('path', { d: crRound(M.x0, M.y0, w, h, 4 * sc), fill: '#f4ecd6', stroke: '#8a7a58', 'stroke-width': 2 }, g);
    const tones = ['#dfe8c8', '#efdcc0', '#d8e0ea', '#ecd2c8'];
    for (let c = -1; c <= 4; c++) for (let r = -1; r <= 2; r++) {
      const x0 = Math.max(M.x0 + 4, M.gx0 + c * cw + sw), x1 = Math.min(M.x1 - 4, M.gx0 + (c + 1) * cw - sw);
      const y0 = Math.max(M.y0 + 4, M.gy0 + r * rh + sw), y1 = Math.min(M.y1 - 4, M.gy0 + (r + 1) * rh - sw);
      if (x1 - x0 < 4 || y1 - y0 < 4) continue;
      const park = c === 1 && r === 0, pond = c === 3 && r === 1;
      svgEl('path', { d: crRound(x0, y0, x1 - x0, y1 - y0, 3 * sc), fill: park ? '#a9d08e' : tones[(c + r + 8) % 4], stroke: '#c9b994', 'stroke-width': 1 }, g);
      if (park) { let trees = ''; for (let k = 0; k < 6; k++) trees += crDot(x0 + (x1 - x0) * (0.2 + 0.6 * ((k * 0.37) % 1)), y0 + (y1 - y0) * (0.25 + 0.5 * ((k * 0.61) % 1)), Math.min(x1 - x0, y1 - y0) * 0.09) + ' '; svgEl('path', { d: trees, fill: '#5f9a4a' }, g); }
      if (pond) svgEl('ellipse', { cx: px((x0 + x1) / 2), cy: px((y0 + y1) / 2), rx: px((x1 - x0) * 0.32), ry: px((y1 - y0) * 0.28), fill: '#8cc4e8', stroke: '#5a94bc', 'stroke-width': 1.2 }, g);
    }
    let roads = '';
    for (let c = 0; c <= 4; c++) roads += `M${px(M.gx0 + c * cw)} ${px(M.y0 + 4)} V${px(M.y1 - 4)} `;
    for (let r = 0; r <= 2; r++) roads += `M${px(M.x0 + 4)} ${px(M.gy0 + r * rh)} H${px(M.x1 - 4)} `;
    svgEl('path', { d: roads, fill: 'none', stroke: '#b6ab92', 'stroke-width': px(sw * 2 + 2) }, g);
    svgEl('path', { d: roads, fill: 'none', stroke: '#fffdf6', 'stroke-width': px(sw * 2) }, g);
    const a = M.pattern[0], b = M.pattern[M.pattern.length - 1], ms = clamp(9 * sc, 6, 16);
    svgEl('path', { d: crStar(a.x, a.y, ms, ms * 0.45, 4), fill: CR_TEAL, stroke: '#10302c', 'stroke-width': 1.2 }, g);
    svgEl('path', { d: crRound(b.x - ms, b.y - ms, ms * 2, ms * 2, ms * 0.3), fill: CR_RED, stroke: '#5a1a18', 'stroke-width': 1.2 }, g);
    crText(g, b.x, b.y + 0.5, ms * 1.3, 'G', CR_CREAM);
    crText(g, M.x0 + w * 0.5, M.y0 + Math.min(h * 0.07, 14 * sc), clamp(10 * sc, 8, 16), 'TOWN MAP', '#6b5c44', { 'letter-spacing': px(2 * sc) });
  }

  function crTrail({ overlay, pieces, stage, duration }) {
    const plan = crPlan, fly = crFly;
    crPlan = null; crFly = null;
    if (fly) clearTimeout(fly.timer);
    const group = svgEl('g', { 'aria-hidden': 'true' });
    overlay.insertBefore(group, pieces[0] || null);
    const defs = svgEl('defs', {}, group);
    const [vw, vh] = crView(), mn = Math.min(vw, vh), sc = clamp(mn / 480, 0.75, 1.8);
    const rnd = crRandom(17), none = a => a;
    const sr = stage && stage.getBoundingClientRect ? stage.getBoundingClientRect() : { left: 0, top: 0 };
    const W = fly ? fly.W : null, pdefs = fly ? fly.pg.defs : defs;
    const ok = !!(plan && W);
    // what goes on the page (window pixels): the map, the route dots, the overpass
    const pageG = ok ? svgEl('g', {}, W.flyG) : null;
    let panels = [], dotG = null, deck = null, edge = null, pillars = [];
    if (ok) {
      // the map's four panels, each a strip of the whole map, folded flat until it opens out from the side the
      // helmet comes in on
      const M = plan.map, pw = (M.x1 - M.x0) / 4, mapG = svgEl('g', {}, pageG);
      panels = [0, 1, 2, 3].map(k => {
        const id = randomId('cr-map-'), x = M.x0 + k * pw;
        svgEl('path', { d: crRect(x - 0.5, M.y0 - 4, pw + 1, M.y1 - M.y0 + 8) }, svgEl('clipPath', { id, clipPathUnits: 'userSpaceOnUse' }, pdefs));
        const hinge = M.mirror ? x + pw : x, pan = around(svgEl('g', {}, mapG), hinge, M.y0), inner = svgEl('g', { 'clip-path': `url(#${id})` }, pan);
        crMapArt(inner, pdefs, M, sc);
        svgEl('path', { d: `M${px(x)} ${px(M.y0)} V${px(M.y1)}`, stroke: '#8a7a58', 'stroke-width': 1, opacity: 0.5 }, inner);
        const shade = svgEl('path', { d: crRect(x, M.y0, pw, M.y1 - M.y0), fill: '#2a2010', opacity: 0 }, inner);
        pan.style.transform = 'scaleX(0)';
        return { pan, shade, k: M.mirror ? 3 - k : k };
      });
      const t0 = Math.max(0, plan.map.f[0] * duration - 1300);
      panels.forEach(p => {
        const t = t0 + p.k * 170;
        p.pan.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1.04)', offset: 0.8 }, { transform: 'scaleX(1)' }], { duration: 300, delay: t, easing: 'ease-out', fill: 'both' });
        p.shade.animate([{ opacity: 0.45 }, { opacity: 0 }], { duration: 300, delay: t, easing: 'ease-out', fill: 'both' });
      });
      dotG = svgEl('g', {}, pageG);
      // the route: the ember line the fuse left breaks into red dots that lift off the page, the key's end first, and
      // land along the map's streets from the star to the garage, just before the helmet drives over them
      const [m0, m1] = plan.map.f, route = [];
      for (let n = 0; n <= 400; n++) {
        const q = crSampleAt(plan, m0 + (m1 - m0) * n / 400), x = q.x + sr.left, y = q.y + sr.top, l = route[route.length - 1];
        if (!l || Math.hypot(x - l[0], y - l[1]) >= 11 * sc) route.push([x, y]);
      }
      const SP = W.stripePts, K = route.length, rr = px(clamp(2.8 * sc, 2, 5)), tA = t0 + 100;
      if (SP && SP.length > 1) W.stripeG.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, delay: tA, easing: 'ease-in', fill: 'forwards' });
      route.forEach(([rx, ry], k) => {
        const d = pin(svgEl('circle', { r: rr, fill: '#e2352d', stroke: '#7a1010', 'stroke-width': 0.8, opacity: 0 }, dotG));
        const u = K > 1 ? k / (K - 1) : 0, lag = u * 650, fly = 650, tot = lag + fly;
        if (SP && SP.length > 1) {
          const [qx, qy] = SP[Math.round((1 - u) * (SP.length - 1))], mx = (qx + rx) / 2, my = Math.min(qy, ry) - 40 * sc;
          d.animate([{ transform: TF(qx, qy, 1.2), opacity: 0 }, { transform: TF(qx, qy, 1.2), opacity: 1, offset: 120 / tot }, { transform: TF(qx, qy, 1.2), opacity: 1, offset: Math.max(120, lag) / tot },
            { transform: TF(mx, my, 1.5), opacity: 1, offset: (lag + fly * 0.5) / tot }, { transform: TF(rx, ry, 1), opacity: 1 }], { duration: tot, delay: tA, easing: 'ease-in-out', fill: 'forwards' });
        } else {
          d.animate([{ transform: TF(rx, ry, 0.2), opacity: 1 }, { transform: TF(rx, ry, 1.4), opacity: 1, offset: 0.5 }, { transform: TF(rx, ry, 1), opacity: 1 }], { duration: 300, delay: tA + lag, easing: 'ease-out', fill: 'forwards' });
        }
      });
      // the overpass: a road deck with light edges, drawn ahead of the helmet, on pillars down to the street
      const rd = crLine(plan.ribbon), RW = clamp(16 * sc, 11, 28);
      const ovG = svgEl('g', {}, pageG), pilG = svgEl('g', {}, ovG);
      edge = svgEl('path', { d: rd, fill: 'none', stroke: '#d6d0c2', 'stroke-width': px(RW + 6 * sc), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, ovG);
      deck = svgEl('path', { d: rd, fill: 'none', stroke: '#4a4d55', 'stroke-width': px(RW), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, ovG);
      const L = plan.ribbon.length;
      let lastX = null;
      plan.ribbon.forEach(([x, y], i) => {
        if (i >= plan.loopIdx[0] - 2 && i <= plan.loopIdx[1] + 2) return;
        if (y > W.Gs - 30 * sc || (lastX != null && Math.abs(x - lastX) < 70 * sc)) return;
        lastX = x;
        const p = around(svgEl('g', {}, pilG), x, W.Gs);
        svgEl('path', { d: crRect(x - 4 * sc, y + RW / 2, 8 * sc, W.Gs - y - RW / 2), fill: '#8a8f98', stroke: '#3a3e46', 'stroke-width': 1.2 }, p);
        p.style.transform = 'scaleY(0)';
        pillars.push({ p, u: i / Math.max(1, L - 1) });
      });
    }
    // the hot rods' bodies go where the frame puts them; each caught one is handed to an animation
    const rods = ok ? W.rods : [];
    // the street's other traffic
    const lane = ok ? W.lane : () => [0, 0];
    const streakG = svgEl('g', {}, group), streak = svgEl('path', { fill: 'none', stroke: '#ffffff', 'stroke-width': px(3 * sc), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.55 }, streakG);
    const streak2 = svgEl('path', { fill: 'none', stroke: CR_TEAL_LT, 'stroke-width': px(1.6 * sc), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.6 }, streakG);
    const hist = [];
    const clock = svgEl('g', {}, group).animate([{ opacity: 1 }, { opacity: 1 }], { duration: duration * 1.3, fill: 'forwards' });
    const done = new Set();
    let alive = true, raf = 0;
    // when the last hot rod still running is past street fraction fs (or never reaches it), as a flight fraction
    const passed = fs => {
      let f = plan.st[0];
      rods.forEach(r => { if (r.c <= fs) return; const u = clamp((fs + 0.06 - r.p) / (r.c - r.p), 0, 0.999), uu = 1 - Math.sqrt(1 - u); f = Math.max(f, plan.st[0] + uu * (plan.catchF[r.k] - plan.st[0])); });
      return f;
    };
    const fBus = ok ? plan.sf(W.BUS_F) : 0, fCat = ok ? plan.sf(W.CAT_F) : 0, ms = f => f * duration;
    const busOut = ok ? Math.max(passed(W.BUS_F) + 0.004, fBus - 1100 / duration) : 0, catOut = ok ? Math.max(passed(W.CAT_F) + 0.004, fCat - 1300 / duration) : 0;
    (function frame() {
      if (!alive) return;
      const t = +clock.currentTime || 0, f = t / duration;
      if (ok) {
        const s = crSampleAt(plan, clamp(f, 0, 1));
        // the map folds away behind the helmet
        const m1 = plan.map.f[1];
        if (f >= m1 + 0.015 && !done.has('fold')) {
          done.add('fold');
          panels.forEach(p => {
            const tt = (3 - p.k) * 130;
            p.pan.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: 260, delay: tt, easing: 'ease-in', fill: 'forwards' });
            p.shade.animate([{ opacity: 0 }, { opacity: 0.45 }], { duration: 260, delay: tt, easing: 'ease-in', fill: 'forwards' });
          });
          dotG.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, delay: 0, fill: 'forwards' });
        }
        // the street run: the speed streak behind the helmet
        const st0 = plan.st[0];
        if (f >= st0 - 0.01 && f <= plan.ov[1]) {
          const lp = hist[hist.length - 1];
          if (!lp || Math.hypot(s.x - lp[0], s.y - lp[1]) > 3) { hist.push([s.x, s.y]); if (hist.length > 16) hist.shift(); }
          if (hist.length > 1) { streak.setAttribute('d', crLine(hist)); streak2.setAttribute('d', crLine(hist.map(([x, y]) => [x, y + 5 * sc]))); }
        } else if (f > plan.ov[1] && !done.has('streak')) { done.add('streak'); streakG.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' }); }
        // the hot rods bolt as the helmet comes down, weave the same way it does, and are caught one by one: each
        // spins round in a puff of smoke and sits there facing the wrong way, seeing stars
        rods.forEach(r => {
          const fc = plan.catchF[r.k];
          if (f < st0 || done.has('rod' + r.k)) return;
          if (f < fc) {
            const rf = crRodF(plan, r, f), [x, y] = lane(rf), u = (f - st0) / Math.max(0.001, fc - st0);
            r.g.style.transform = TF(x, y, W.dir, u < 0.15 ? -W.dir * 9 * Math.sin(u / 0.15 * Math.PI) : 0, 1);
            return;
          }
          done.add('rod' + r.k);
          const [x, y] = lane(r.c), cs = W.carS, fr = [], x2 = x + W.dir * 26 * cs, rot = (r.k % 2 ? 1 : -1) * 7;
          for (let n = 0; n <= 14; n++) {
            const u = n / 14, sx = W.dir * Math.cos(Math.PI * 3 * u);
            fr.push({ transform: TF(x + (x2 - x) * (1 - (1 - u) * (1 - u)), y - 10 * cs * Math.sin(Math.PI * u), Math.abs(sx) < 0.08 ? Math.sign(sx || 1) * 0.08 : sx, rot * u, 1) });
          }
          r.g.animate(fr, { duration: 700, easing: 'linear', fill: 'forwards' });
          Object.assign(r, { x: x2, y, rot, face: -W.dir });
          crPuff(W.extra, pdefs, x, y - 10 * cs, 70 * cs, 0, none, rnd, { colour: '#c9cdd6', n: 8, ms: 1100 });
          crSparks(group, x - sr.left, y - 20 * cs - sr.top, 46 * cs, 0, none, rnd, ['#ffffff', CR_TEAL_LT, '#ffe58a'], 10, 2.4 * sc);
          const dz = svgEl('g', { transform: `translate(0 ${px(-62 * cs)})` }, r.g), spin = svgEl('g', {}, dz);
          for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; svgEl('path', { d: crStar(Math.cos(a) * 14 * cs, Math.sin(a) * 5 * cs, 5 * cs, 2 * cs, 4), fill: '#ffe58a', stroke: '#7a5a08', 'stroke-width': 0.8 }, spin); }
          spin.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 1100, delay: 500, iterations: 24, easing: 'linear', fill: 'both' });
        });
        // cones wobble as things go past them
        W.cones.forEach((c, k) => {
          if (f >= plan.sf(c.f) - 0.004 && !done.has('cone' + k)) {
            done.add('cone' + k);
            c.g.animate([{ transform: TF(c.x, c.y) }, { transform: TF(c.x, c.y, 1, 16) }, { transform: TF(c.x, c.y, 1, -10) }, { transform: TF(c.x, c.y, 1, 5) }, { transform: TF(c.x, c.y) }], { duration: 700, easing: 'ease-out', fill: 'forwards' });
          }
        });
        // the bus pulls out into the lane once the hot rods are past, honks as the helmet hops it, and pulls back in
        if (f >= busOut - (W.busAway ? 1300 / duration : 0) && !done.has('busOut') && busOut < fBus - 250 / duration) {
          done.add('busOut');
          const x = W.X(W.BUS_F), a = TF(x, W.yU, W.busFace, 0, 1), b = TF(x, W.yL, W.busFace, 0, 1);
          if (W.busAway) {
            // the bus comes the other way, swerves across into the helmet's lane in front of it and carries on past
            // the garage and off the page once the helmet has hopped it
            const fc = -W.busFace, a2 = TF(x, W.yU, fc, 0, 1), b2 = TF(x, W.yL, fc, 0, 1), xe = (W.dir > 0 ? -fly.pg.m : vw + fly.pg.m) - W.dir * 110 * W.carS;
            W.busG.animate([{ transform: TF(W.busOffX, W.yU, fc, 0, 1) }, { transform: a2, offset: 0.7 }, { transform: TF(x, (W.yU + W.yL) / 2, fc, fc * 3, 1), offset: 0.85 }, { transform: b2 }], { duration: 1300, easing: 'ease-out', fill: 'forwards' });
            W.busG.animate([{ transform: b2 }, { transform: TF(xe, W.yL, fc, 0, 1) }], { duration: 1400, delay: 1300 + ms(fBus - busOut) + 450, easing: 'ease-in', fill: 'forwards' });
          } else {
            W.busG.animate([{ transform: a }, { transform: TF(x, (W.yU + W.yL) / 2, W.busFace, W.busFace * -3, 1), offset: 0.5 }, { transform: b }], { duration: 520, easing: 'ease-in-out', fill: 'forwards' });
            W.busG.animate([{ transform: b }, { transform: a }], { duration: 700, delay: ms(fBus - busOut) + 500, easing: 'ease-in-out', fill: 'forwards' });
          }
        }
        if (f >= fBus - 0.006 && !done.has('busHonk')) {
          done.add('busHonk');
          const x = W.X(W.BUS_F) - W.dir * 40 * W.carS, y = W.yL - 66 * W.carS, hb = pin(crBubble(W.extra, 'HONK!', clamp(46 * sc, 34, 80)));
          hb.animate([{ transform: TF(x, y, 0), opacity: 0 }, { transform: TF(x, y, 1.15, 5), opacity: 1, offset: 0.15 }, { transform: TF(x, y, 1), opacity: 1, offset: 0.75 }, { transform: TF(x, y - 8 * sc, 0.9), opacity: 0 }], { duration: 1000, easing: 'ease-out', fill: 'forwards' });
        }
        // the cat wanders onto the crossing, watches the helmet hop over it and wonders what that was
        if (f >= catOut && !done.has('catOut')) {
          done.add('catOut');
          const xc = W.X(W.CAT_F), x0 = xc + 18 * W.sc * -W.dir, face = W.dir < 0 ? 1 : -1;
          const fr = [{ transform: TF(x0, W.kerbY, face, 0, 1) }];
          for (let n = 1; n <= 6; n++) { const u = n / 6; fr.push({ transform: TF(x0 + (xc - x0) * u, W.kerbY + (W.yL - W.kerbY) * u - (n % 2 ? 2 * W.sc : 0), face, 0, 1) }); }
          W.catG.animate(fr, { duration: 800, easing: 'linear', fill: 'forwards' });
        }
        if (f >= fCat - 0.004 && !done.has('catLook')) {
          done.add('catLook');
          W.cat.head.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-28deg)', offset: 0.3 }, { transform: 'rotate(22deg)', offset: 0.7 }, { transform: 'rotate(14deg)' }], { duration: 900, easing: 'ease-in-out', fill: 'forwards' });
          const x = W.X(W.CAT_F), y = W.yL - 50 * W.carS, q = pin(svgEl('g', {}, W.extra));
          crText(q, 0, 0, clamp(22 * sc, 16, 36), '?', '#fffdf4', { stroke: '#1b1d24', 'stroke-width': px(1.5 * sc), 'paint-order': 'stroke' });
          q.animate([{ transform: TF(x, y + 6 * sc, 0), opacity: 0 }, { transform: TF(x, y, 1.3, -10), opacity: 1, offset: 0.25 }, { transform: TF(x, y, 1, 0), opacity: 1, offset: 0.85 }, { transform: TF(x, y, 1, 0), opacity: 0 }], { duration: 1600, easing: 'ease-out', fill: 'forwards' });
        }
        // the traffic lights turn green just ahead of the helmet
        W.lights.forEach((l, k) => {
          if (f >= plan.sf(l.f - 110 * sc / Math.max(1, W.spanLen)) && f >= st0 - 0.02 && !done.has('light' + k)) {
            done.add('light' + k);
            l.red.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 80, fill: 'forwards' });
            l.amber.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 260, fill: 'forwards' });
            l.green.animate([{ opacity: 0 }, { opacity: 0, offset: 0.8 }, { opacity: 1 }], { duration: 300, fill: 'forwards' });
          }
        });
        // the overpass: its deck drawn just ahead of the helmet, each pillar going up as the deck reaches it
        const [o0, o1] = plan.ov;
        if (f >= o0 - 0.01 && deck) {
          const rv = clamp((f - o0) / Math.max(0.001, o1 - o0) + 0.08, 0, 1);
          deck.style.strokeDashoffset = px(1 - rv); edge.style.strokeDashoffset = px(1 - rv);
          pillars.forEach(p => {
            if (p.up || p.u > rv) return;
            p.up = true;
            p.p.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1.05)', offset: 0.8 }, { transform: 'scaleY(1)' }], { duration: 260, easing: 'ease-out', fill: 'forwards' });
          });
        }
      }
      raf = requestAnimationFrame(frame);
    })();
    return () => {
      alive = false; cancelAnimationFrame(raf);
      // the flight overlay hides at contact, so the streak and the sparks fade on a layer of their own
      const layer = svgEl('svg', { 'aria-hidden': 'true' });
      layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:6';
      stage.appendChild(layer); layer.appendChild(group);
      group.animate([{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }], { duration: 1200, fill: 'forwards' }).finished.then(() => layer.remove(), () => layer.remove());
      if (ok) {
        // any hot rod not yet caught is put where it would be; the overpass fades
        rods.forEach(r => { if (r.face == null) { const [x, y] = lane(r.c); Object.assign(r, { x, y, rot: 0, face: W.dir }); r.g.style.transform = TF(x, y, W.dir, 0, 1); } });
        W.caughtDone = true;
        if (pageG) pageG.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1000, delay: 200, fill: 'forwards' });
      }
      // the page stays up for the landing, which takes it over at contact; if no landing does, it fades
      if (fly) {
        crLand = fly;
        fly.timer = setTimeout(() => {
          if (crLand !== fly) return;
          crLand = null;
          crShowArt(900);
          fly.page.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' }).finished.then(() => { fly.page.remove(); crDrop(); }, () => { fly.page.remove(); crDrop(); });
        }, 1500);
      }
    };
  }

  // ---------- landing ----------

  // Carranger landing: the lift raises the robot to meet the helmet and a press ratchets in from both sides and clamps
  // it on, then the lift lowers it back to the floor with a thunk; the visor snaps down and glints; the car wash: suds
  // all over, two big striped brushes spin in from the sides, a rinse, then a polish that sparkles; a tow truck backs
  // in down the street, beeping, chains the spun-out hot rods one behind the other and drags them away, each chain
  // going taut in turn; the crew step out beside the robot in their overalls and wave their shop rags; the neon sign
  // flips to Closed and the shutter rolls down as the page fades.
  const CRL = { lock: 40, upMs: 600, jaw: [350, 620, 820, 1060, 1260], clamp: 1450, lower: 1650, lowerMs: 1100, thunk: 2750, jawOut: 2850, jawOutMs: 400,
    visor: 3150, visorMs: 350, glint: 3600, suds: 4000, sudsMs: 1500, brushIn: 4400, brushMs: 450, brushOut: 6100, rinse: 6500, rinseMs: 900,
    polish: 7400, polishMs: 1100, tow: 8500, towMs: 1300, hook: 9950, pull: 10700, pullMs: 2300, crew: 8300, crewMs: 1400, wave: 9800,
    neon: 12900, shutter: 13300, shutterMs: 1000, fade: 14400, fadeMs: 1000, art: 14500, end: 15500 };
  // the helmet's visor band, robot units
  const CR_VISOR = [[174, 62], [226, 62], [229, 71], [224, 80], [176, 80], [171, 71]];

  function crLanding({ robot, part: flown }) {
    const L = CRL, anims = [], keep = a => { anims.push(a); return a; };
    const gen = crGen, mine = fn => () => { if (gen === crGen) fn(); };
    const o = ms => clamp(ms / L.end, 0, 1);
    const { bay: owner } = bayBox(robot);
    crLift(owner, robot);
    const part = robot.querySelector('[data-part-number="17"]') || flown;
    // visibility, not opacity: the install job puts the part's opacity back when it ends, which in the app is at contact
    if (part) part.style.visibility = 'hidden';
    const layer = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, robot);
    const ldefs = svgEl('defs', {}, layer);
    const rnd = crRandom(1996);
    const m = robot.getScreenCTM ? robot.getScreenCTM() : null;
    const [vw, vh] = crView(), mn = Math.min(vw, vh), sc = clamp(mn / 480, 0.75, 1.8);
    const S2 = (x, y) => m ? [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f] : [x, y];
    const fly = crLand;
    if (fly) { clearTimeout(fly.timer); crLand = null; }
    if (part) crAfter(layer, L.lock, mine(() => { part.style.visibility = ''; }));
    const clock = keep(svgEl('g', {}, layer).animate([{ opacity: 1 }, { opacity: 1 }], { duration: L.end }));
    const moved = [];

    // 13. on the robot: the press ratchets in from both sides at helmet height and clamps the helmet on, holds while
    //     the lift lowers, then opens and slides away; the visor drops down over the helmet with a snap and glints
    const [hx, hy] = CR_HELM;
    [-1, 1].forEach(sd => {
      const jaw = svgEl('g', { opacity: 0 }, layer), inner = svgEl('g', {}, jaw);
      const x0 = hx + sd * 34;
      svgEl('path', { d: crRect(sd < 0 ? x0 - 70 : x0 + 8, hy - 5, 62, 10), fill: crLinear(ldefs, [[0, '#7d848e'], [0.5, '#eef2f6'], [1, '#6c727c']], 0, 0, 0, 1), stroke: '#2a2e35', 'stroke-width': 1.2 }, inner);
      svgEl('path', { d: `M${px(x0 + sd * 8)} ${px(hy - 16)} Q${px(x0 - sd * 2)} ${px(hy)} ${px(x0 + sd * 8)} ${px(hy + 16)} L${px(x0 + sd * 14)} ${px(hy + 16)} L${px(x0 + sd * 14)} ${px(hy - 16)} Z`, fill: '#f2c230', stroke: '#2a2e35', 'stroke-width': 1.4 }, inner);
      svgEl('path', { d: `M${px(x0 + sd * 9)} ${px(hy - 10)} l${px(sd * 5)} -4 M${px(x0 + sd * 8)} ${px(hy - 2)} l${px(sd * 6)} -4 M${px(x0 + sd * 9)} ${px(hy + 6)} l${px(sd * 5)} -4`, stroke: '#1b1d24', 'stroke-width': 2 }, inner);
      const out = sd * 46, fr = [{ transform: `translateX(${out}px)`, opacity: 0 }, { transform: `translateX(${out}px)`, opacity: 1, offset: o(L.jaw[0] - 150) }];
      L.jaw.forEach((t, n) => {
        const v = out * (1 - (n + 1) / L.jaw.length) * (n === L.jaw.length - 1 ? 0 : 1);
        fr.push({ transform: `translateX(${px(out * (1 - n / L.jaw.length))}px)`, opacity: 1, offset: o(t) }, { transform: `translateX(${px(v)}px)`, opacity: 1, offset: o(t + 90) });
      });
      fr.push({ transform: 'translateX(0px)', opacity: 1, offset: o(L.clamp) }, { transform: `translateX(${-sd * 1.5}px)`, opacity: 1, offset: o(L.clamp + 50) }, { transform: 'translateX(0px)', opacity: 1, offset: o(L.clamp + 120) },
        { transform: 'translateX(0px)', opacity: 1, offset: o(L.jawOut) }, { transform: `translateX(${out * 1.6}px)`, opacity: 0, offset: o(L.jawOut + L.jawOutMs) }, { transform: `translateX(${out * 1.6}px)`, opacity: 0 });
      keep(jaw.animate(fr, { duration: L.end, easing: 'linear', fill: 'both' }));
    });
    const visor = svgEl('g', { opacity: 0 }, layer);
    const vd = crPoly(CR_VISOR), vid = randomId('cr-visor-');
    svgEl('path', { d: vd }, svgEl('clipPath', { id: vid }, ldefs));
    svgEl('path', { d: vd, fill: crLinear(ldefs, [[0, '#24406e'], [0.6, '#10203c'], [1, '#0a1428']], 0, 0, 0, 1), stroke: CR_TEAL, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, visor);
    svgEl('path', { d: 'M180 66 H220', stroke: CR_TEAL_LT, 'stroke-width': 1, opacity: 0.6 }, visor);
    const glintG = svgEl('g', { 'clip-path': `url(#${vid})` }, visor), glint = svgEl('path', { d: 'M150 82 L166 58 L176 58 L160 82 Z', fill: '#ffffff', opacity: 0.85 }, glintG);
    keep(visor.animate([{ transform: 'translateY(-26px)', opacity: 0 }, { transform: 'translateY(-26px)', opacity: 0, offset: o(L.visor) }, { transform: 'translateY(-26px)', opacity: 1, offset: o(L.visor + 1), easing: 'cubic-bezier(.6,0,1,1)' },
      { transform: 'translateY(0px)', opacity: 1, offset: o(L.visor + L.visorMs * 0.7) }, { transform: 'translateY(-3px)', opacity: 1, offset: o(L.visor + L.visorMs * 0.85) }, { transform: 'translateY(0px)', opacity: 1, offset: o(L.visor + L.visorMs) },
      { transform: 'translateY(0px)', opacity: 1, offset: o(L.fade) }, { transform: 'translateY(0px)', opacity: 0, offset: o(L.fade + 500) }, { transform: 'translateY(0px)', opacity: 0 }], { duration: L.end, easing: 'linear', fill: 'both' }));
    keep(glint.animate([{ transform: 'translateX(0px)' }, { transform: 'translateX(0px)', offset: o(L.glint) }, { transform: 'translateX(90px)', offset: o(L.glint + 380) }, { transform: 'translateX(90px)' }], { duration: L.end, easing: 'ease-in-out', fill: 'both' }));
    const star = around(svgEl('path', { d: crStar(221, 64, 14, 2.6, 4), fill: '#ffffff', opacity: 0 }, layer), 221, 64);
    keep(star.animate([{ transform: 'scale(0) rotate(0deg)', opacity: 0 }, { transform: 'scale(0) rotate(0deg)', opacity: 0, offset: o(L.glint + 300) }, { transform: 'scale(1.3) rotate(45deg)', opacity: 1, offset: o(L.glint + 450) },
      { transform: 'scale(0) rotate(90deg)', opacity: 0, offset: o(L.glint + 800) }, { transform: 'scale(0) rotate(90deg)', opacity: 0 }], { duration: L.end, easing: 'ease-out', fill: 'both' }));

    // the page: the one from the flight (built afresh, the hot rods spun out on the street, if it has gone) and the
    // effects in front
    let page = fly ? fly.page : null, pg = fly ? fly.pg : null, W = fly ? fly.W : null;
    // the key has left its socket for the rack: close the hole the page kept round it
    if (pg) pg.uncut();
    const front = m ? crLayer(null) : null;
    if (m && !page) {
      page = crLayer(4);
      if (page) {
        pg = crPage(page, vw, vh);
        W = crWorld(pg, pg.back, vw, vh);
        W.settle();
        keep(W.world.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, fill: 'forwards' }));
      }
    }
    let stop = null;
    if (W && front) {
      const fdefs = svgEl('defs', {}, front), shutG = svgEl('g', {}, front), washG = svgEl('g', {}, front), crewG = svgEl('g', {}, front), fx = svgEl('g', {}, front);
      const rb0 = robot.getBoundingClientRect ? robot.getBoundingClientRect() : { width: 300, height: 420 };
      const rh = rb0.height || 420, su = Math.hypot(m.a, m.b) || 1, dir = W.dir, cs = W.carS;
      const [rcx] = S2(200, 300);

      // 13. the lift: up to meet the helmet, a hold while the press clamps it, down to the floor and a thunk
      const d = clamp(rh * 0.06, 14, 50);
      const liftF = [{ transform: 'translateY(0px)' }, { transform: `translateY(${px(-d)}px)`, offset: o(L.upMs), easing: 'ease-in-out' }, { transform: `translateY(${px(-d)}px)`, offset: o(L.lower), easing: 'cubic-bezier(.45,0,.75,1)' },
        { transform: 'translateY(0px)', offset: o(L.thunk) }, { transform: `translateY(${px(-3 * sc)}px)`, offset: o(L.thunk + 90) }, { transform: 'translateY(0px)', offset: o(L.thunk + 200) }, { transform: 'translateY(0px)' }];
      if (owner && owner.animate && owner.style) moved.push(keep(owner.animate(liftF, { duration: L.end, easing: 'ease-out', fill: 'both' })));
      keep(W.lift.animate(liftF, { duration: L.end, easing: 'ease-out', fill: 'both' }));
      [-1, 1].forEach(sd => crPuff(fx, fdefs, S2(sd < 0 ? 110 : 290, CR_FEET)[0], Math.min(W.Gf, vh) - 4 * sc, 40 * sc, L.thunk - 60, keep, rnd, { colour: '#eef2f6', n: 4, ms: 800 }));
      crShake([pg.back], L.thunk, 360, 5 * sc, keep, 71);
      const [cxL, cyH] = S2(hx - 30, hy), [cxR] = S2(hx + 30, hy);
      [cxL, cxR].forEach(x => crSparks(fx, x, cyH, 22 * sc, L.clamp, keep, rnd, ['#ffffff', '#ffe58a'], 6, 2 * sc));
      L.jaw.forEach((t, n) => {
        const b = pin(svgEl('g', { opacity: 0 }, fx)), [bx, by] = S2(hx + (n % 2 ? 40 : -40), hy - 26);
        crText(b, 0, 0, clamp(11 * sc, 9, 18), n === L.jaw.length - 1 ? 'CLUNK' : 'clk', '#fffdf4', { stroke: '#1b1d24', 'stroke-width': px(2 * sc), 'paint-order': 'stroke' });
        keep(b.animate([{ transform: TF(bx, by, 0.6), opacity: 0 }, { transform: TF(bx, by, 0.6), opacity: 0, offset: o(t) }, { transform: TF(bx, by - 4 * sc, 1.1), opacity: 1, offset: o(t + 60) }, { transform: TF(bx, by - 10 * sc, 1), opacity: 0, offset: o(t + 420) }, { transform: TF(bx, by - 10 * sc, 1), opacity: 0 }],
          { duration: L.end, easing: 'ease-out', fill: 'both' }));
      });

      // 15. the car wash, over the robot: suds build up all over it; two big striped brushes slide in from the sides
      //     and spin; they slide out, the rinse washes the suds down, and the polish leaves it sparkling
      const [bx0, by0] = S2(56, 30), [bx1, by1] = S2(344, CR_FEET), bw = bx1 - bx0, bh = by1 - by0;
      for (let k = 0; k < 46; k++) {
        const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()), x = (bx0 + bx1) / 2 + Math.cos(a) * rr * bw * 0.42, y = by0 + bh * 0.48 + Math.sin(a) * rr * bh * 0.46;
        const r = clamp((6 + rnd() * 12) * su, 4, 26), b = pin(svgEl('g', { opacity: 0 }, washG));
        svgEl('circle', { r: px(r), fill: '#ffffff', 'fill-opacity': 0.82, stroke: '#bfe2f6', 'stroke-width': 1.2 }, b);
        svgEl('circle', { cx: px(-r * 0.35), cy: px(-r * 0.35), r: px(r * 0.22), fill: '#ffffff' }, b);
        const t = L.suds + (y - by0) / Math.max(1, bh) * L.sudsMs * 0.7 + rnd() * L.sudsMs * 0.3, tr = L.rinse + (y - by0) / Math.max(1, bh) * L.rinseMs * 0.5 + rnd() * 150;
        keep(b.animate([{ transform: TF(x, y, 0), opacity: 0 }, { transform: TF(x, y, 0), opacity: 0, offset: o(t) }, { transform: TF(x, y, 1.15), opacity: 1, offset: o(t + 180) }, { transform: TF(x, y, 1), opacity: 1, offset: o(t + 300) },
          { transform: TF(x + (rnd() - 0.5) * 6 * sc, y, 1.05), opacity: 1, offset: o(tr) }, { transform: TF(x, y + 50 * sc, 0.6), opacity: 0, offset: o(tr + 420) }, { transform: TF(x, y + 50 * sc, 0.6), opacity: 0 }],
        { duration: L.end, easing: 'ease-out', fill: 'both' }));
      }
      const brW = clamp(bw * 0.2, 26, 120), brH = bh * 0.9, period = brW * 0.7, nStripe = Math.ceil(brH / period) + 3;
      [-1, 1].forEach((sd, k) => {
        const xIn = sd < 0 ? bx0 + brW * 0.15 : bx1 - brW * 0.15, xOut = sd < 0 ? Math.min(-brW, bx0 - brW * 1.6) : Math.max(vw + brW, bx1 + brW * 1.6), y0 = by0 + bh * 0.06;
        const br = pin(svgEl('g', {}, washG)), cid = randomId('cr-brush-');
        svgEl('path', { d: crRound(-brW / 2, 0, brW, brH, brW * 0.3) }, svgEl('clipPath', { id: cid, clipPathUnits: 'userSpaceOnUse' }, fdefs));
        svgEl('path', { d: crRect(-3 * sc, -14 * sc, 6 * sc, brH + 28 * sc), fill: '#7a808a', stroke: '#2a2e35', 'stroke-width': 1.2 }, br);
        const clip = svgEl('g', { 'clip-path': `url(#${cid})` }, br);
        svgEl('path', { d: crRect(-brW / 2, 0, brW, brH), fill: k ? '#ff7a9e' : '#5aa0ff' }, clip);
        const stripes = svgEl('g', {}, clip);
        let sp = '';
        for (let n = -2; n < nStripe; n++) { const y = n * period; sp += `M${px(-brW / 2 - 2)} ${px(y)} L${px(brW / 2 + 2)} ${px(y - period * 0.6)} L${px(brW / 2 + 2)} ${px(y - period * 0.25)} L${px(-brW / 2 - 2)} ${px(y + period * 0.35)} Z `; }
        svgEl('path', { d: sp, fill: k ? '#ffd2df' : '#cfe3ff' }, stripes);
        svgEl('path', { d: crRect(-brW / 2, 0, brW * 0.22, brH), fill: '#000000', opacity: 0.16 }, clip);
        svgEl('path', { d: crRect(brW * 0.28, 0, brW * 0.22, brH), fill: '#000000', opacity: 0.12 }, clip);
        svgEl('path', { d: crRound(-brW / 2, 0, brW, brH, brW * 0.3), fill: 'none', stroke: '#2a2e35', 'stroke-width': 1.5 }, br);
        const spinMs = L.brushOut + L.brushMs - L.brushIn;
        stripes.animate([{ transform: 'translateY(0px)' }, { transform: `translateY(${px(period * (k ? 1 : -1))}px)` }], { duration: 160, delay: L.brushIn, iterations: Math.ceil(spinMs / 160), easing: 'linear' });
        keep(br.animate([{ transform: TF(xOut, y0) }, { transform: TF(xOut, y0), offset: o(L.brushIn) }, { transform: TF(xIn - sd * 6 * sc, y0), offset: o(L.brushIn + L.brushMs), easing: 'ease-in-out' },
          { transform: TF(xIn, y0), offset: o(L.brushIn + L.brushMs + 200) }, { transform: TF(xIn + sd * brW * 0.25, y0), offset: o((L.brushIn + L.brushOut) / 2) }, { transform: TF(xIn, y0), offset: o(L.brushOut) }, { transform: TF(xOut, y0), offset: o(L.brushOut + L.brushMs) }, { transform: TF(xOut, y0) }],
        { duration: L.end, easing: 'ease-in-out', fill: 'both' }));
        for (let n = 0; n < 8; n++) {
          const t = L.brushIn + L.brushMs + n * 200 + rnd() * 120, fy = y0 + brH * (0.15 + rnd() * 0.7);
          const fl = pin(svgEl('circle', { r: px(clamp(4 * su, 2.5, 8)), fill: '#ffffff', stroke: '#bfe2f6', 'stroke-width': 1, opacity: 0 }, fx));
          keep(fl.animate([{ transform: TF(xIn - sd * brW * 0.5, fy, 1), opacity: 1 }, { transform: TF(xIn - sd * brW * (1.4 + rnd()), fy - (20 + rnd() * 30) * sc, 0.5), opacity: 0 }], { duration: 600, delay: t, easing: 'ease-out', fill: 'forwards' }));
        }
      });
      for (let k = 0; k < 40; k++) {
        const x = bx0 + bw * (0.08 + rnd() * 0.84), t = L.rinse + rnd() * L.rinseMs, ln = (10 + rnd() * 12) * sc;
        const dr = pin(svgEl('path', { d: `M0 0 V${px(ln)}`, stroke: k % 3 ? '#8cd0ff' : '#e8f6ff', 'stroke-width': px(2 * sc), 'stroke-linecap': 'round', opacity: 0 }, fx));
        keep(dr.animate([{ transform: TF(x, by0 - 30 * sc), opacity: 0.9 }, { transform: TF(x + 6 * sc, by1 - ln), opacity: 0.6, offset: 0.9 }, { transform: TF(x + 6 * sc, by1 - ln), opacity: 0 }], { duration: 560 + rnd() * 200, delay: t, easing: 'ease-in', fill: 'forwards' }));
      }
      for (let k = 0; k < 14; k++) {
        const x = bx0 + bw * (0.12 + rnd() * 0.76), y = by0 + bh * (0.06 + rnd() * 0.85), t = L.polish + (k / 14) * L.polishMs * 0.8, sz = clamp((8 + rnd() * 10) * su, 6, 26);
        const sp = pin(svgEl('path', { d: crStar(0, 0, sz, sz * 0.18, 4), fill: k % 4 ? '#ffffff' : CR_TEAL_LT, opacity: 0 }, fx));
        keep(sp.animate([{ transform: TF(x, y, 0, 0), opacity: 0 }, { transform: TF(x, y, 1.2, 45), opacity: 1, offset: 0.4 }, { transform: TF(x, y, 0, 90), opacity: 0 }], { duration: 520, delay: t, easing: 'ease-out', fill: 'both' }));
      }

      // 16. the tow truck backs in down the street, beeping and flashing, and stops ahead of the hot rods; chains drop
      //     from its hook to the first and from each to the next; it pulls away and each chain goes taut in turn,
      //     dragging the hot rods off the page one behind the other, wrong way round
      const rods = W.rods.slice();
      rods.forEach(r => r.g.getAnimations && r.g.getAnimations().forEach(a => a.cancel()));
      if (!W.caughtDone) { W.caught(); rods.forEach(r => { r.face = -dir; }); }
      rods.forEach(r => { if (r.face == null) r.face = -dir; if (r.rot == null) r.rot = 0; r.g.style.transform = TF(r.x, r.y, r.face, r.rot, 1); });
      rods.sort((a, b) => (b.x - a.x) * dir);
      const X0 = W.X(0), sOf = x => (x - X0) * dir, xOf = s => X0 + s * dir;
      const ts = clamp(cs * 1.15, 0.35, 1.05), chain = 26 * cs, yL = W.yL, edgeS = sOf(dir > 0 ? vw + pg.m : -pg.m);
      const truck = crTow(W.extra, ts), tg = pin(truck.g), lamp = svgEl('circle', { cx: px(-17 * ts), cy: px(-66 * ts), r: px(12 * ts), fill: crGlow(pg.defs, '#ff9a1e'), opacity: 0 }, truck.g);
      lamp.animate([{ opacity: 0 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], { duration: 420, delay: L.tow, iterations: Math.ceil((L.pull + L.pullMs - L.tow) / 420), easing: 'steps(2, end)' });
      const rodS = rods.map(r => sOf(r.x)), rodY0 = rods.map(r => r.y), rodR0 = rods.map(r => r.rot);
      const sStop = rodS[0] + 60 * cs + chain * 0.7 + 70 * ts, sT0 = Math.max(edgeS + 80 * ts, sStop + 120 * sc);
      // where each hot rod sits behind the one ahead of it once its chain is taut: rear to the hook (or the nose ahead)
      const offs = [70 * ts + chain + 60 * cs];
      for (let k = 1; k < rods.length; k++) offs.push(offs[k - 1] + 54 * cs + chain + 60 * cs);
      const sEnd = Math.max(edgeS + 80 * cs + offs[offs.length - 1] + 70 * cs, sStop + 200);
      const cy = r => r.y - 14 * cs, chains = rods.map(() => svgEl('path', { fill: 'none', stroke: '#2a2d33', 'stroke-width': px(clamp(3 * cs, 1.5, 4)), 'stroke-dasharray': `${px(4 * cs)} ${px(2 * cs)}`, 'stroke-linecap': 'round', opacity: 0 }, W.extra));
      W.extra.insertBefore(truck.g, null);
      const beepW = clamp(84 * sc, 64, 140), beep = pin(crBubble(W.extra, 'BEEP BEEP', beepW)), beepX = () => clamp(xOf(sStop + 40 * ts), beepW / 2 + 4, vw - beepW / 2 - 4);
      beep.style.opacity = '0';
      let beepOn = false;
      const hookY = yL - 32 * ts;
      stop = crDrive(layer, clock, t => {
        // the truck
        let sT;
        if (t < L.tow) sT = sT0;
        else if (t < L.tow + L.towMs) { const u = (t - L.tow) / L.towMs; sT = sT0 + (sStop - sT0) * (1 - Math.pow(1 - u, 3)); }
        else if (t < L.pull) sT = sStop;
        else { const u = clamp((t - L.pull) / L.pullMs, 0, 1); sT = sStop + (sEnd - sStop) * u * u * (1.6 - 0.6 * u); }
        const bob = t > L.pull ? Math.sin(t / 60) * 0.8 * ts : 0;
        tg.style.transform = TF(xOf(sT), yL + bob, -dir, 0, 1);
        if (!beepOn && t >= L.tow + 100) {
          beepOn = true;
          const by = yL - 100 * ts;
          beep.animate([{ transform: TF(beepX(), by, 0), opacity: 0 }, { transform: TF(beepX(), by, 1.1, -4), opacity: 1, offset: 0.12 },
            { transform: TF(beepX(), by, 1, 3), opacity: 1, offset: 0.85 }, { transform: TF(beepX(), by - 8 * sc, 0.9), opacity: 0 }], { duration: L.towMs + 200, easing: 'ease-out', fill: 'forwards' });
        }
        // the hot rods: they straighten up on the street once hooked, and each moves only when its chain is pulled taut
        const su2 = clamp((t - L.hook - 300) / 500, 0, 1);
        let lead = sT - 70 * ts;
        rods.forEach((r, k) => {
          const want = lead - chain - 60 * cs, s = Math.max(rodS[k], want);
          const taut = want >= rodS[k] - 0.5;
          rodS[k] = s;
          r.y = rodY0[k] + (yL - rodY0[k]) * ease(su2);
          const rot = rodR0[k] * (1 - ease(su2)) + (taut && t > L.pull ? Math.sin(t / 45 + k) * 1.5 : 0);
          r.x = xOf(s);
          r.g.style.transform = TF(r.x, r.y, r.face, rot, 1);
          // the chain, from the hook (or the nose of the hot rod ahead) to this one's tail; slack lies on the road
          const ax = xOf(lead), ay = k ? cy(rods[k - 1]) : hookY, bx = xOf(s + 60 * cs), by = cy(r), slack = Math.max(0, (lead - (s + 60 * cs)) - chain);
          const sag = Math.min(yL + 2 - (ay + by) / 2, chain * 0.35 + slack * 0.5);
          chains[k].setAttribute('d', `M${px(ax)} ${px(ay)} Q${px((ax + bx) / 2)} ${px((ay + by) / 2 + sag * 2)} ${px(bx)} ${px(by)}`);
          lead = s - 54 * cs;
        });
      });
      rods.forEach((r, k) => {
        const t = L.hook + k * 220;
        keep(chains[k].animate([{ opacity: 0 }, { opacity: 0, offset: o(t) }, { opacity: 1, offset: o(t + 60) }, { opacity: 1, offset: o(L.fade) }, { opacity: 0, offset: o(L.fade + 400) }, { opacity: 0 }], { duration: L.end, easing: 'linear', fill: 'both' }));
        crSparks(W.extra, r.x + 60 * cs * dir, cy(r), 18 * cs, t, keep, rnd, ['#ffffff', '#ffe58a'], 5, 1.6 * sc);
        const clink = pin(svgEl('g', { opacity: 0 }, W.extra)), cx = r.x + 60 * cs * dir, cyy = cy(r) - 26 * cs;
        crText(clink, 0, 0, clamp(10 * sc, 8, 16), 'CLINK', '#fffdf4', { stroke: '#1b1d24', 'stroke-width': px(2 * sc), 'paint-order': 'stroke' });
        keep(clink.animate([{ transform: TF(cx, cyy, 0.6), opacity: 0 }, { transform: TF(cx, cyy, 0.6), opacity: 0, offset: o(t) }, { transform: TF(cx, cyy - 4 * sc, 1.1), opacity: 1, offset: o(t + 80) }, { transform: TF(cx, cyy - 12 * sc, 1), opacity: 0, offset: o(t + 600) }, { transform: TF(cx, cyy - 12 * sc, 1), opacity: 0 }],
          { duration: L.end, easing: 'ease-out', fill: 'both' }));
      });
      crPuff(W.extra, pg.defs, xOf(sStop + 64 * ts), yL - 10 * ts, 50 * ts, L.pull, keep, rnd, { colour: '#9aa0aa', n: 5, ms: 900 });

      // 17. the crew step out of the garage's side onto the sidewalk in their overalls, blue, green, red, yellow,
      //     pink, and wave their shop rags; they stand beside the garage's front, on whichever side has more room, else
      //     in front of the opening
      const roomL = Math.max(0, W.fx0), roomR = Math.max(0, vw - W.fx1), side = roomL >= roomR ? -1 : 1, room = Math.max(roomL, roomR);
      const fits = room >= 2.75 * 40 + 16;
      const Hs = fits ? Math.min(clamp(rh * 0.2, 46, 130), (room - 16) / 2.75) : clamp(rh * 0.16, 40, 110), os = Hs / 100;
      const foot = Math.min(vh - Math.max(6, vh * 0.012), W.Gs - 2), sp = Hs * 0.55, half = sp * 2.5 + 8;
      const cxr = fits ? (side < 0 ? Math.max(half, W.fx0 - 8 - half) : Math.min(vw - half, W.fx1 + 8 + half)) : clamp(rcx, half, vw - half);
      CR_ROW.forEach((i, j) => {
        const x = cxr + (j - 2) * sp, cr = crCrew(crewG, i, os), g = pin(cr.g), t0 = L.crew + [120, 300, 0, 260, 80][j];
        const x0 = cxr < vw / 2 ? -Hs * 0.6 - (4 - j) * sp * 0.6 : vw + Hs * 0.6 + j * sp * 0.6;
        const fr = [{ transform: TF(x0, foot), offset: 0 }, { transform: TF(x0, foot), offset: o(t0) }];
        for (let n = 1; n <= 8; n++) { const u = n / 8; fr.push({ transform: TF(x0 + (x - x0) * u, foot - (n % 2 ? 3 * os : 0)), offset: o(t0 + L.crewMs * u) }); }
        fr.push({ transform: TF(x, foot), offset: o(L.fade) }, { transform: TF(x, foot) });
        keep(g.animate(fr, { duration: L.end, easing: 'linear', fill: 'both' }));
        const wv = [{ transform: 'rotate(0deg)' }, { transform: 'rotate(0deg)', offset: o(L.wave + j * 70) }];
        for (let n = 0; n < 10; n++) wv.push({ transform: `rotate(${n % 2 ? -36 : 30}deg)`, offset: o(L.wave + j * 70 + 180 + n * 260) });
        wv.push({ transform: 'rotate(0deg)', offset: o(L.wave + j * 70 + 180 + 10 * 260 + 200) }, { transform: 'rotate(0deg)' });
        keep(cr.arm.animate(wv, { duration: L.end, easing: 'ease-in-out', fill: 'both' }));
      });
      // the signs and lights where they stand step aside, so the crew have the sidewalk to themselves
      const cl = cxr - half - 12 * sc, cr2 = cxr + half + 12 * sc;
      W.lights.concat(W.signs).forEach(s => {
        if (s.x < cl || s.x > cr2 || s.g.style.display === 'none') return;
        keep(s.g.animate([{ opacity: 1 }, { opacity: 1, offset: o(L.crew - 200) }, { opacity: 0, offset: o(L.crew + 250) }, { opacity: 0 }], { duration: L.end, easing: 'linear', fill: 'both' }));
      });

      // 18. closing time: the neon sign flips over to Closed and the shutter rolls down over the bay, then the page
      //     fades and the hangar comes back into the bay
      const nf = W.neon;
      keep(nf.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(1)', offset: o(L.neon) }, { transform: 'scaleX(0)', offset: o(L.neon + 220) }, { transform: 'scaleX(1.1)', offset: o(L.neon + 440) }, { transform: 'scaleX(1)', offset: o(L.neon + 560) }, { transform: 'scaleX(1)' }],
        { duration: L.end, easing: 'ease-in-out', fill: 'both' }));
      keep(W.neonOn.animate([{ opacity: 1 }, { opacity: 1, offset: o(L.neon + 220) }, { opacity: 0, offset: o(L.neon + 221) }, { opacity: 0 }], { duration: L.end, easing: 'linear', fill: 'both' }));
      keep(W.neonOff.animate([{ opacity: 0 }, { opacity: 0, offset: o(L.neon + 220) }, { opacity: 1, offset: o(L.neon + 221) }, { opacity: 0.7, offset: o(L.neon + 320) }, { opacity: 1, offset: o(L.neon + 400) }, { opacity: 1 }].map(k => Object.assign(k, { easing: 'steps(1, end)' })), { duration: L.end, easing: 'linear', fill: 'both' }));
      const O = W.O, ob = Math.min(O.b, vh + pg.m), sh = around(svgEl('g', {}, shutG), 0, O.t), shH = ob - O.t;
      svgEl('path', { d: crRect(O.l, O.t, O.r - O.l, shH), fill: crLinear(fdefs, [[0, '#c9ced6'], [0.5, '#9aa2ad'], [1, '#c3c9d1']], 0, 0, 1, 0), stroke: '#3a3f47', 'stroke-width': 2 }, sh);
      let slats = '';
      for (let y = O.t + 9 * sc; y < ob; y += 9 * sc) slats += `M${px(O.l)} ${px(y)} H${px(O.r)} `;
      svgEl('path', { d: slats, stroke: '#5c636d', 'stroke-width': 1.4 }, sh);
      svgEl('path', { d: crRound((O.l + O.r) / 2 - 16 * sc, ob - 16 * sc, 32 * sc, 6 * sc, 3 * sc), fill: '#3a3f47' }, sh);
      const drum = svgEl('path', { d: crRound(O.l - 4, O.t - 10 * sc, O.r - O.l + 8, 12 * sc, 6 * sc), fill: '#7a828c', stroke: '#2a2e35', 'stroke-width': 1.5, opacity: 0 }, shutG);
      keep(drum.animate([{ opacity: 0 }, { opacity: 0, offset: o(L.shutter - 300) }, { opacity: 1, offset: o(L.shutter) }, { opacity: 1 }], { duration: L.end, easing: 'linear', fill: 'both' }));
      const shf = [{ transform: 'scaleY(0)' }, { transform: 'scaleY(0)', offset: o(L.shutter) }];
      [[0.15, 0.14], [0.3, 0.32], [0.45, 0.5], [0.6, 0.68], [0.75, 0.86], [0.88, 1], [0.94, 0.95], [1, 1]].forEach(([u, s]) => shf.push({ transform: `scaleY(${s})`, offset: o(L.shutter + u * L.shutterMs) }));
      shf.push({ transform: 'scaleY(1)' });
      keep(sh.animate(shf, { duration: L.end, easing: 'linear', fill: 'both' }));
      crShake([pg.back], L.shutter + L.shutterMs * 0.88, 300, 4 * sc, keep, 83);
      crPuff(fx, fdefs, (O.l + O.r) / 2, Math.min(O.b, vh) - 4 * sc, 70 * sc, L.shutter + L.shutterMs * 0.88, keep, rnd, { colour: '#d8d2c2', n: 6, ms: 900 });
      keep(page.animate([{ opacity: 1 }, { opacity: 1, offset: o(L.fade) }, { opacity: 0, offset: o(L.fade + L.fadeMs) }, { opacity: 0 }], { duration: L.end, easing: 'linear', fill: 'both' }));
      keep(front.animate([{ opacity: 1 }, { opacity: 1, offset: o(L.fade) }, { opacity: 0, offset: o(L.fade + L.fadeMs) }, { opacity: 0 }], { duration: L.end, easing: 'linear', fill: 'both' }));
      crAfter(layer, L.art, mine(() => crShowArt(L.end - L.art)));
    } else {
      if (page) page.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' });
      crAfter(layer, L.art, mine(() => crShowArt(L.end - L.art)));
    }
    const stopNow = () => anims.forEach(a => a.cancel());
    crStopLanding = stopNow;
    return Promise.allSettled(anims.map(x => x.finished)).then(() => {
      if (crStopLanding === stopNow) crStopLanding = null;
      if (stop) stop();
      moved.forEach(a => a.cancel());
      if (part) part.style.visibility = '';
      layer.remove();
      if (gen === crGen) crDrop();
      if (page) page.remove();
      if (front) front.remove();
    });
  }

  // click: the town and the garage, the lift, the ignition, the tools, the space gang, the road signs and the racing
  // stripe; flight: the town map, the street chase through the traffic and the looping overpass; landing: the lift and
  // the press, the visor, the car wash, the tow truck, the crew waving and closing time
  themes.carranger = { charge: crClick, flight: { duration: CR_FLY.duration, cue: crCue, route: crRoute, easing: 'linear', wake: false, trail: crTrail, land: crLanding } };
})(typeof window !== 'undefined' ? window : globalThis);
