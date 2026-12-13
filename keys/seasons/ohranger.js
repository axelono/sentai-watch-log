// Ohranger (1995), a new key (Axel, 2026-12-12: all 18 picks). Premise only: officers of a defense force wield the
// super power of an ancient civilisation against an invading machine empire; five members, each with a shape (red
// star, green square, blue triangle, yellow two bars, pink circle). The one idea through the whole moment: the
// machine metal takes the page, and the ancient light breaks it open into a giant stone pyramid, the key's own,
// which stays as the world through the flight and the landing, until the metal is gone and the pyramid is whole.
// Click: riveted plates, gears and bolts creep in from the edges until the page is cold metal; the base's alarm goes
// off, red lights and a radar sweep that finds the machines; the key's pyramid flashes, its outline grows to giant size
// and the stone pyramid rises from below the page through the metal, tearing the plates away; the glyphs carved on it
// light gold one after another up to its open top; gold pours down its steps and runs into the key's socket; the five
// shapes fly off the key's marks and stamp into the page round the top, each in its colour; the five rays above the
// pyramid swing across the page like searchlights. Flight: up a beam of light from the open top, a line of glowing
// glyphs written across the sky, a slalom down through the gears, through five giant gates in the shapes, then a fast
// jet run with contrails, down into the bay. Landing: the metal cracks and falls away, showing ancient stone; a
// stepped pyramid stacks up under the robot's feet; the five shapes lift off the page, circle the forearms and slam
// into the guards as a sun crown of gold rays bursts behind the robot; five officers march in and salute at the foot;
// a gold capstone drops onto the giant pyramid's open top as the final lock, and the page goes out in gold light.
// Registers its theme in SentaiKeyTurnKit.themes; keys/key-turn.js plays it (see docs/DESIGN.md, "Part install").
(function (root) {
  'use strict';
  const { themes, svgEl, randomId, bayBox, pageLayer } = root.SentaiKeyTurnKit;

  // red star, green square, blue triangle, yellow two bars, pink circle
  const OH_TEAM = ['#e0342c', '#2e9a48', '#2f6fd6', '#f2c230', '#f06aa8'];
  const OH_RIM = ['#ffd2c8', '#c9f2d4', '#d2e2ff', '#7a5a08', '#ffd8ec'];   // an edge for each, to read on metal and on stone
  const OH_GLOW = ['#ff8a70', '#7ef0a0', '#8fb8ff', '#ffe27a', '#ff9fd0'];   // the colours as light
  const OH_KIND = ['star', 'square', 'triangle', 'bars', 'circle'];
  // where each member stands in a row, left to right: green, blue, red, yellow, pink (red in the middle); the key's
  // five marks, the stamps, the gates and the officers all go in this order
  const OH_ROW = [1, 2, 0, 3, 4];
  const OH_GOLD = '#EEB747', OH_GOLD_LT = '#fff0b8', OH_GOLD_DK = '#9a6a14';
  const OH_STONE_LN = '#6e5636';
  const OH_METAL = '#6a7480', OH_METAL_LT = '#a3adb8', OH_METAL_DK = '#2a3038', OH_ALARM = '#ff3b30', OH_RADAR = '#59f29a';
  const OH_SOCKET = [120, 228], OH_APEX = [120, 92];
  const OH_MARKS = [76, 98, 120, 142, 164].map(x => [x, 198]);
  const OH_RAYS = [-151, -124, -90, -56, -29];   // the key's five rays, as angles from the top of the pyramid
  const OH_GUARD = [[113, 266], [287, 266]];      // the forearm guards' middles, robot units
  // The key's pyramid in key units, from the top of its apex (120 92): the apex, then three tiers, each 14 tall with a
  // gap of 6, its half width 24 + 12 k at the top and 32 + 12 k at the foot. The giant pyramid is this, scaled up.
  const OH_APEX_D = 'M0 0 L20 20 H-20 Z';
  const OH_TIERS = [0, 1, 2].map(k => ({ k, y0: 26 + 20 * k, y1: 40 + 20 * k, ht: 24 + 12 * k, hb: 32 + 12 * k }));
  const ohHalf = y => y < 24 ? Math.max(0, y) : Math.min(56, 24 + (y - 24) * 0.6);   // the outline's half width at y

  const px = v => (+v).toFixed(1);
  const pin = node => { node.style.transformBox = 'view-box'; node.style.transformOrigin = '0px 0px'; return node; };
  const around = (node, x, y) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = `${px(x)}px ${px(y)}px`; return node; };
  const TF = (x, y, s = 1, r = 0, sy = Math.abs(s)) => `translate(${px(x)}px, ${px(y)}px) rotate(${px(r)}deg) scale(${(+s).toFixed(3)}, ${(+sy).toFixed(3)})`;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = u => { u = clamp(u, 0, 1); return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; };
  const easeIn = u => { u = clamp(u, 0, 1); return u * u * u; };
  function ohRandom(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  // a soft fill for glows: a radial fade to clear, in place of a blur filter
  function ohGlow(defs, colour, stops) {
    const id = randomId('oh-glow-'), g = svgEl('radialGradient', { id }, defs);
    (stops || [[0, 1], [0.45, 0.7], [0.75, 0.25], [1, 0]]).forEach(([off, op]) => svgEl('stop', { offset: off, 'stop-color': colour, 'stop-opacity': op }, g));
    return `url(#${id})`;
  }
  function ohLinear(defs, stops, x1, y1, x2, y2) {
    const id = randomId('oh-lin-'), g = svgEl('linearGradient', { id, x1, y1, x2, y2 }, defs);
    stops.forEach(([off, c, op]) => svgEl('stop', { offset: off, 'stop-color': c, 'stop-opacity': op == null ? 1 : op }, g));
    return `url(#${id})`;
  }
  // a radial fade round a point in the user space of whatever uses it (for wedges, whose box is not round the point)
  function ohRadial(defs, cx, cy, r, stops) {
    const id = randomId('oh-rad-'), g = svgEl('radialGradient', { id, gradientUnits: 'userSpaceOnUse', cx: px(cx), cy: px(cy), r: px(r) }, defs);
    stops.forEach(([off, c, op]) => svgEl('stop', { offset: off, 'stop-color': c, 'stop-opacity': op }, g));
    return `url(#${id})`;
  }
  function ohLayer(z) { const p = pageLayer(); if (p && z != null) p.style.zIndex = String(z); return p; }
  const ohView = () => [typeof innerWidth === 'number' ? innerWidth : 800, typeof innerHeight === 'number' ? innerHeight : 600];
  // a path's points mapped through f: every command (absolute or relative M L H V Q C S T Z) is tracked from the
  // current point and written back absolute, H and V as L, so no coordinate is left in the path's own units
  function ohMapPath(d, f) {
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
  const ohPoly = pts => 'M' + pts.map(([x, y]) => `${px(x)} ${px(y)}`).join(' L') + ' Z';
  const ohLine = pts => 'M' + pts.map(([x, y]) => `${px(x)} ${px(y)}`).join(' L');
  const ohDot = (x, y, r) => `M${px(x - r)} ${px(y)} a${px(r)} ${px(r)} 0 1 0 ${px(2 * r)} 0 a${px(r)} ${px(r)} 0 1 0 ${px(-2 * r)} 0 Z`;
  // an n-pointed star round cx cy, its first point straight up
  function ohStar(cx, cy, R, r, n) {
    const pts = [];
    for (let k = 0; k < 2 * n; k++) { const a = (-90 + k * 180 / n) * Math.PI / 180, rr = k % 2 ? r : R; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    return pts;
  }
  const ohTierPath = (t, f = p => p) => ohPoly([[-t.ht, t.y0], [t.ht, t.y0], [t.hb, t.y1], [-t.hb, t.y1]].map(f));

  // The page: a layer at z-index 4, above the bench and the bay but under the flying part (its overlay is at 5).
  // Everything on it sits in one group behind a clip path, an outline of the window with holes cut (even-odd) where
  // the key shows through.
  function ohPage(page, vw, vh) {
    const defs = svgEl('defs', {}, page), id = randomId('oh-page-'), m = 60;
    const outer = `M${-m} ${-m} H${px(vw + m)} V${px(vh + m)} H${-m} Z`, holes = [];
    const cut = svgEl('path', { d: outer, 'clip-rule': 'evenodd' }, svgEl('clipPath', { id, clipPathUnits: 'userSpaceOnUse' }, defs));
    const back = svgEl('g', { 'clip-path': `url(#${id})` }, page);
    return { page, defs, back, m, cut(d) { holes.push(d); cut.setAttribute('d', outer + ' ' + holes.join(' ')); }, uncut() { holes.length = 0; cut.setAttribute('d', outer); } };
  }
  // While the page is up, the bay is lifted above it (z-index 5 against the page's 4) and the hangar drawn behind the
  // robot is hidden, so the robot stands in front of the pyramid, not in a box. Put back as the page goes out in gold
  // (the hangar fades in), or after four minutes.
  let ohLifted = null;
  function ohLift(bay, robot) {
    if (!bay || !bay.style) return;
    if (!ohLifted || ohLifted.bay !== bay) {
      ohDrop();
      ohLifted = { bay, position: bay.style.position, zIndex: bay.style.zIndex, art: [] };
      bay.style.position = 'relative'; bay.style.zIndex = '5';
    }
    let own = robot;
    while (own && own.parentNode && own.parentNode !== bay) own = own.parentNode;
    if (own && own.parentNode === bay && !ohLifted.art.length) {
      for (let n = bay.firstElementChild; n && n !== own; n = n.nextElementSibling) {
        if (!n.style || n.tagName === 'defs' || n.tagName === 'title') continue;
        ohLifted.art.push({ n, v: n.style.visibility });
        n.style.visibility = 'hidden';
      }
    }
    clearTimeout(ohLifted.timer);
    ohLifted.timer = setTimeout(ohDrop, 240000);
  }
  function ohShowArt(ms) {
    const l = ohLifted;
    if (!l) return;
    l.art.forEach(({ n, v }) => {
      n.style.visibility = v;
      if (ms && n.animate) n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, easing: 'ease-in-out' });
    });
    l.art = [];
  }
  function ohDrop() {
    const l = ohLifted;
    if (!l) return;
    ohShowArt(0);
    ohLifted = null; clearTimeout(l.timer);
    l.bay.style.position = l.position; l.bay.style.zIndex = l.zIndex;
  }
  function ohFindBay() {
    const doc = root.document, robot = doc && doc.querySelector ? doc.querySelector('svg[data-era] svg[data-robot]') : null;
    const bay = robot && robot.ownerSVGElement;
    return bay && bay.style ? { bay, robot } : null;
  }
  function ohShake(nodes, t, ms, amp, keep, seed) {
    const rnd = ohRandom(seed || 61), frames = [];
    for (let n = 0; n <= 14; n++) {
      const a = amp * (1 - n / 14);
      frames.push({ transform: n === 14 ? 'translate(0px, 0px)' : `translate(${px((rnd() * 2 - 1) * a)}px, ${px((rnd() * 2 - 1) * a)}px)` });
    }
    nodes.filter(Boolean).forEach(node => keep(node.animate(frames, { duration: ms, delay: t, easing: 'linear' })));
  }
  // run fn after ms of animation time (an animation, not a timer, so it keeps step when the preview slows things down)
  function ohAfter(parent, ms, fn) {
    const tick = svgEl('g', {}, parent);
    const a = tick.animate([{ opacity: 1 }, { opacity: 1 }], { duration: Math.max(1, ms) });
    a.finished.then(() => { tick.remove(); fn(); }, () => tick.remove());
    return a;
  }
  // fn(t) every frame, t read from an animation clock (so it keeps step with the preview's speed), until the clock
  // ends or node leaves the page; hands back a stop
  function ohDrive(node, clock, fn) {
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
  function ohPuff(parent, defs, x, y, r, t, keep, rnd, opt = {}) {
    const g = svgEl('g', {}, parent), fill = ohGlow(defs, opt.colour || '#e8d6ae', [[0, 0.9], [0.55, 0.7], [1, 0]]), n = opt.n || 6, ms = opt.ms || 900;
    for (let k = 0; k < n; k++) {
      const a = rnd() * Math.PI * 2, d = r * (0.12 + rnd() * 0.32), b = pin(svgEl('circle', { r: px(r * (0.28 + rnd() * 0.2)), fill, opacity: 0 }, g));
      const x1 = x + Math.cos(a) * d, y1 = y + Math.sin(a) * d * 0.6;
      keep(b.animate([{ transform: TF(x, y, 0.2), opacity: 0.9 }, { transform: TF(x1, y1, 1), opacity: 0.8, offset: 0.35 }, { transform: TF(x1 + (rnd() - 0.5) * r * 0.3, y1 - r * 0.35, 1.3), opacity: 0 }],
        { duration: ms * (0.8 + rnd() * 0.4), delay: t + rnd() * 60, easing: 'ease-out', fill: 'forwards' }));
    }
    return g;
  }
  // sparks out of x y, n of them, about d far
  function ohSparks(parent, x, y, d, t, keep, rnd, colours, n = 10, r = 2.6) {
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2 + rnd() * 0.4, dd = d * (0.6 + rnd() * 0.5), sp = pin(svgEl('circle', { r: px(r), fill: colours[k % colours.length], opacity: 0 }, parent));
      keep(sp.animate([{ transform: TF(x, y, 1), opacity: 1 }, { transform: TF(x + Math.cos(a) * dd, y + Math.sin(a) * dd, 0.4), opacity: 0 }], { duration: 650, delay: t + rnd() * 40, easing: 'ease-out', fill: 'forwards' }));
    }
  }

  // ---------- drawings ----------

  // one of the five shapes, round cx cy, about R across from the middle: a five-point star, a square, a triangle, two
  // upright bars, a disc
  function ohShapePath(kind, cx, cy, R) {
    if (kind === 'star') return ohPoly(ohStar(cx, cy, R, R * 0.42, 5));
    if (kind === 'square') { const h = R * 0.76; return ohPoly([[cx - h, cy - h], [cx + h, cy - h], [cx + h, cy + h], [cx - h, cy + h]]); }
    if (kind === 'triangle') return ohPoly([[cx, cy - R], [cx + R * 0.95, cy + R * 0.62], [cx - R * 0.95, cy + R * 0.62]]);
    if (kind === 'bars') {
      const w = R * 0.36, g = R * 0.18, h = R * 0.86;
      return ohPoly([[cx - g - w, cy - h], [cx - g, cy - h], [cx - g, cy + h], [cx - g - w, cy + h]]) + ' ' + ohPoly([[cx + g, cy - h], [cx + g + w, cy - h], [cx + g + w, cy + h], [cx + g, cy + h]]);
    }
    return ohDot(cx, cy, R * 0.84);
  }
  // member i's shape on a soft glow of its colour, centred on 0 0, R across
  function ohShape(parent, defs, i, R, glow = 1.9) {
    const g = svgEl('g', {}, parent);
    if (glow) svgEl('circle', { r: px(R * glow), fill: ohGlow(defs, OH_GLOW[i], [[0, 0.55], [0.5, 0.2], [1, 0]]) }, g);
    svgEl('path', { d: ohShapePath(OH_KIND[i], 0, 0, R), fill: OH_TEAM[i], stroke: OH_RIM[i], 'stroke-width': px(Math.max(1.5, R * 0.09)), 'stroke-linejoin': 'round' }, g);
    return g;
  }
  // A carved glyph, as a stroke, round x y, s across from the middle: a sun, an eye, water, a spiral, a stepped
  // pyramid, a bird, a looped cross, nested diamonds
  function ohGlyph(k, x, y, s) {
    const P = (a, b) => `${px(x + a * s)} ${px(y + b * s)}`;
    switch (((k % 8) + 8) % 8) {
      case 0: {
        let d = ohDot(x, y, s * 0.42);
        for (let n = 0; n < 8; n++) { const a = n * Math.PI / 4; d += ` M${px(x + Math.cos(a) * s * 0.62)} ${px(y + Math.sin(a) * s * 0.62)} L${px(x + Math.cos(a) * s)} ${px(y + Math.sin(a) * s)}`; }
        return d;
      }
      case 1: return `M${P(-1, 0)} Q${P(0, -0.85)} ${P(1, 0)} Q${P(0, 0.85)} ${P(-1, 0)} Z ` + ohDot(x, y, s * 0.26);
      case 2: return `M${P(-1, -0.3)} L${P(-0.5, -0.75)} L${P(0, -0.3)} L${P(0.5, -0.75)} L${P(1, -0.3)} M${P(-1, 0.6)} L${P(-0.5, 0.15)} L${P(0, 0.6)} L${P(0.5, 0.15)} L${P(1, 0.6)}`;
      case 3: {
        const pts = [];
        for (let n = 0; n <= 28; n++) { const u = n / 28, a = u * Math.PI * 3.5, r = s * (0.08 + 0.92 * u); pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
        return ohLine(pts);
      }
      case 4: return `M${P(-1, 0.85)} L${P(1, 0.85)} M${P(-0.7, 0.85)} L${P(-0.7, 0.3)} L${P(0.7, 0.3)} L${P(0.7, 0.85)} M${P(-0.4, 0.3)} L${P(-0.4, -0.25)} L${P(0.4, -0.25)} L${P(0.4, 0.3)} M${P(-0.15, -0.25)} L${P(0, -0.85)} L${P(0.15, -0.25)}`;
      case 5: return `M${P(-1, 0.1)} Q${P(-0.5, -0.8)} ${P(0, -0.05)} Q${P(0.5, -0.8)} ${P(1, 0.1)} M${P(0, -0.05)} L${P(0, 0.9)} M${P(-0.35, 0.55)} L${P(0.35, 0.55)}`;
      case 6: return `M${P(0, -0.15)} C${P(-0.6, -0.4)} ${P(-0.35, -1)} ${P(0, -1)} C${P(0.35, -1)} ${P(0.6, -0.4)} ${P(0, -0.15)} M${P(-0.65, 0.05)} L${P(0.65, 0.05)} M${P(0, -0.15)} L${P(0, 1)}`;
      default: return ohPoly([[x, y - s], [x + s * 0.72, y], [x, y + s], [x - s * 0.72, y]]) + ' ' + ohPoly([[x, y - s * 0.42], [x + s * 0.3, y], [x, y + s * 0.42], [x - s * 0.3, y]]);
    }
  }
  // a gear round cx cy, R to the tips of its teeth, with a hub and holes in its web (even-odd)
  function ohGearPath(cx, cy, R, teeth) {
    const ri = R * 0.8, half = Math.PI / teeth, pts = [];
    for (let n = 0; n < teeth; n++) {
      const a = n * 2 * half;
      [[a - half * 0.62, ri], [a - half * 0.36, R], [a + half * 0.36, R], [a + half * 0.62, ri]].forEach(([b, r]) => pts.push([cx + Math.cos(b) * r, cy + Math.sin(b) * r]));
    }
    let d = ohPoly(pts) + ' ' + ohDot(cx, cy, R * 0.2);
    for (let n = 0; n < 5; n++) { const a = n * Math.PI * 2 / 5 + 0.3; d += ' ' + ohDot(cx + Math.cos(a) * R * 0.5, cy + Math.sin(a) * R * 0.5, R * 0.14); }
    return d;
  }
  // a hex bolt round cx cy, r across
  function ohBoltPath(cx, cy, r) {
    const pts = [];
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return ohPoly(pts) + ' ' + ohDot(cx, cy, r * 0.45);
  }
  // a long wedge of light from ox oy, pointing right (rotate it into place), fading out along its length
  function ohRay(parent, defs, ox, oy, L, halfDeg, colour) {
    const h = Math.tan(halfDeg * Math.PI / 180) * L;
    return svgEl('path', { d: ohPoly([[ox, oy], [ox + L, oy - h], [ox + L, oy + h]]), fill: ohLinear(defs, [[0, OH_GOLD_LT, 0.95], [0.35, colour || OH_GOLD, 0.5], [1, colour || OH_GOLD, 0]], 0, 0, 1, 0) }, parent);
  }
  // A defense force officer in member i's colour, facing us, feet on 0 0, about 100 tall at s = 1: dark trousers, a
  // jacket in the colour with a white collar, a peaked cap with a band in the colour. The right arm (on our left) is
  // two groups, the upper arm turning at the shoulder and the forearm at the elbow, to salute.
  function ohOfficer(parent, i, s) {
    const g = svgEl('g', {}, parent), inner = svgEl('g', { transform: `scale(${s.toFixed(3)})` }, g);
    const line = { stroke: '#141826', 'stroke-width': 1.6, 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke' };
    const P = (d, fill, par = inner, extra = line) => svgEl('path', Object.assign({ d, fill }, extra), par);
    P('M-10 -44 L-11 -2 H-2 L0 -30 L2 -2 H11 L10 -44 Z', '#1f2740');
    P('M-12 -3 H-1 V1 H-13 Z M1 -3 H12 L13 1 H1 Z', '#0e111c');
    P('M-14 -63 Q0 -67 14 -63 L13 -40 Q0 -37 -13 -40 Z', OH_TEAM[i]);
    P('M-13 -44 H13 V-40 H-13 Z', '#1a1e2c');
    P('M-5 -64 L0 -56 L5 -64 Z', '#f4f1ea');
    P('M13 -62 L18 -41 L14 -39 L10 -56 Z', OH_TEAM[i]);
    P(ohDot(0, -73, 7.5), '#e8c4a0');
    P('M-10 -79 Q0 -91 10 -79 Z', '#1f2740');
    P('M-10 -80.5 H10 V-77.5 H-10 Z', OH_TEAM[i], inner, { stroke: 'none' });
    P('M-10 -78 H9 L5 -74.5 H-8 Z', '#0e111c');
    const up = svgEl('g', {}, inner);
    up.style.transformBox = 'view-box'; up.style.transformOrigin = '0px 0px';
    const upT = svgEl('g', { transform: 'translate(-13 -62)' }, inner);
    upT.appendChild(up);
    P('M-3 0 L3 0 L3 21 L-3 21 Z', OH_TEAM[i], up);
    const foreT = svgEl('g', { transform: 'translate(0 20)' }, up), fore = svgEl('g', {}, foreT);
    fore.style.transformBox = 'view-box'; fore.style.transformOrigin = '0px 0px';
    P('M-2.6 0 L2.6 0 L2.3 22 L-2.3 22 Z', OH_TEAM[i], fore);
    P(ohDot(0, 24, 2.8), '#e8c4a0', fore);
    return { g, up, fore };
  }

  // The world on the page, in window pixels. Under everything, the ancient stone: dark warm blocks with faint carvings,
  // lit gold from the pyramid's open top. On it the giant pyramid, the key's own, its foot on the foot of the page:
  // stone tiers with gaps between them, the right half in shade like the key's, glyphs carved along every tier (each
  // with a gold copy to light), and an open top where the capstone belongs. Over it all, the machine: a grid of
  // riveted plates (the ones over the pyramid tear away as it rises), gears and loose bolts on the flanks. Then the
  // five stamps round the top, the flight's glyph line, and a layer for the landing's own things.
  function ohWorld(pg, parent, vw, vh, seed = 1995) {
    const m = pg.m, defs = pg.defs, rnd = ohRandom(seed), mn = Math.min(vw, vh), sc = clamp(mn / 480, 0.75, 1.8);
    const world = svgEl('g', {}, parent);
    const base = vh * 0.97, G = Math.max(2, Math.min((base - vh * 0.3) / 80, vw * 0.94 / 112)), PX = vw / 2, PT = base - 80 * G;
    // how far up the pyramid's outline x y is, in its own units (null where it is outside, more than pad off it)
    const relIn = (x, y, pad) => {
      const ry = (y - PT) / G, hw = Math.abs(x - PX) / G;
      if (ry < -pad / G || hw > ohHalf(Math.min(Math.max(ry, 0), 80)) + pad / G) return null;
      return hw <= 24 ? hw : 24 + (Math.min(hw, 56) - 24) / 0.6;
    };
    // the stone under the machine
    const under = svgEl('g', {}, world);
    svgEl('rect', { x: -m, y: -m, width: px(vw + 2 * m), height: px(vh + 2 * m), fill: ohLinear(defs, [[0, '#3a2a1c'], [0.55, '#5e452c'], [1, '#7a5c38']], 0, 0, 0, 1) }, under);
    const bh = clamp(mn * 0.07, 22, 60), bw = bh * 2.3;
    let joints = '';
    for (let y = -m, r = 0; y < vh + m; y += bh, r++) {
      joints += `M${-m} ${px(y)} H${px(vw + m)} `;
      for (let x = -m + (r % 2 ? bw / 2 : 0); x < vw + m; x += bw) joints += `M${px(x)} ${px(y)} v${px(bh)} `;
    }
    svgEl('path', { d: joints, fill: 'none', stroke: '#22160c', 'stroke-width': 1.5, opacity: 0.6 }, under);
    let carv = '';
    for (let n = 0; n < 26; n++) carv += ohGlyph(n, rnd() * vw, rnd() * vh, (6 + rnd() * 6) * sc) + ' ';
    svgEl('path', { d: carv, fill: 'none', stroke: '#c89a52', 'stroke-width': 1.4, opacity: 0.32, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, under);
    const warm = svgEl('circle', { cx: px(PX), cy: px(PT + 12 * G), r: px(Math.max(vw, vh) * 0.8), fill: ohGlow(defs, OH_GOLD, [[0, 0.6], [0.35, 0.22], [1, 0]]), opacity: 0.6 }, under);

    // the giant pyramid, in the key's units from the top of its apex
    const NS = { 'vector-effect': 'non-scaling-stroke', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    const pyrG = pin(svgEl('g', {}, world));
    const pyr = svgEl('g', { transform: `translate(${px(PX)} ${px(PT)}) scale(${G.toFixed(4)})` }, pyrG);
    svgEl('path', { d: ohPoly([[-25, 22], [25, 22], [58, 81], [-58, 81]]), fill: '#3e2c18' }, pyr);
    const topGlow = svgEl('circle', { cx: 0, cy: 13, r: 34, fill: ohGlow(defs, OH_GOLD_LT, [[0, 0.95], [0.35, 0.5], [1, 0]]), opacity: 0.35 }, pyr);
    const stoneF = ohLinear(defs, [[0, '#dcc08a'], [0.45, '#bd9a62'], [1, '#8a6b45']], 0, 0, 0, 1);
    const glyphs = [];
    let shade = '', joint = '', lip = '';
    OH_TIERS.forEach(t => {
      svgEl('path', Object.assign({ d: ohTierPath(t), fill: stoneF, stroke: OH_STONE_LN, 'stroke-width': 1.6 }, NS), pyr);
      shade += ohPoly([[0, t.y0], [t.ht, t.y0], [t.hb, t.y1], [0, t.y1]]) + ' ';
      lip += `M${-t.ht} ${t.y0 + 0.6} H${t.ht} `;
      const n = 3 + 2 * t.k, yc = (t.y0 + t.y1) / 2;
      for (let q = 0; q < n; q++) glyphs.push({ x: (q - (n - 1) / 2) * 13, y: yc, kind: (t.k * 3 + q * 5) % 8, k: t.k, q });
      for (let q = 0; q <= n; q++) { const x = (q - n / 2) * 13; joint += `M${x} ${t.y0 + 1.5} V${t.y1 - 1.5} `; }
    });
    svgEl('path', Object.assign({ d: joint, fill: 'none', stroke: OH_STONE_LN, 'stroke-width': 1, opacity: 0.4 }, NS), pyr);
    svgEl('path', Object.assign({ d: lip, fill: 'none', stroke: '#fff4d2', 'stroke-width': 1.4, opacity: 0.6 }, NS), pyr);
    const carveG = svgEl('g', {}, pyr), litG = svgEl('g', {}, pyr);
    glyphs.forEach(gq => {
      const d = ohGlyph(gq.kind, gq.x, gq.y, 4.4);
      svgEl('path', Object.assign({ d, fill: 'none', stroke: '#4a3218', 'stroke-width': 1.8 }, NS), carveG);
      const lit = svgEl('g', { opacity: 0 }, litG);
      svgEl('path', Object.assign({ d, fill: 'none', stroke: '#ffb21e', 'stroke-width': 8, opacity: 0.5 }, NS), lit);
      svgEl('path', Object.assign({ d, fill: 'none', stroke: '#fff1b8', 'stroke-width': 2.4 }, NS), lit);
      gq.lit = lit;
      // the screen point, for the ones the page shows
      gq.sx = PX + gq.x * G; gq.sy = PT + gq.y * G;
    });
    svgEl('path', { d: shade, fill: '#2a1808', opacity: 0.22 }, pyr);
    // the order they light in: up the pyramid, tier by tier, snaking
    glyphs.sort((a, b) => b.k - a.k || (a.k % 2 ? b.q - a.q : a.q - b.q));

    // the machine: the plates
    const P = clamp(mn * 0.2, 70, 150), plateG = svgEl('g', {}, world), metalF = ohLinear(defs, [[0, OH_METAL_LT], [0.5, OH_METAL], [1, '#454d57']], 0, 0, 1, 1);
    const plates = [];
    for (let y = -m; y < vh + m; y += P) for (let x = -m; x < vw + m; x += P) {
      const cx = x + P / 2, cy = y + P / 2, rel = relIn(cx, cy, P * 0.45);
      const g = around(svgEl('g', {}, plateG), cx, cy);
      svgEl('rect', { x: px(x + 1), y: px(y + 1), width: px(P - 2), height: px(P - 2), rx: 3, fill: metalF, stroke: OH_METAL_DK, 'stroke-width': 2 }, g);
      const ri = P * 0.12, rr = clamp(P * 0.032, 2, 4.5);
      let d = '';
      [[ri, ri], [P - ri, ri], [P - ri, P - ri], [ri, P - ri]].forEach(([a, b]) => { d += ohDot(x + a, y + b, rr) + ' '; });
      if (rnd() < 0.28) for (let v = 0; v < 3; v++) d += `M${px(x + P * 0.3)} ${px(y + P * (0.38 + 0.11 * v))} h${px(P * 0.4)} v${px(P * 0.045)} h${px(-P * 0.4)} Z `;
      svgEl('path', { d, fill: '#2a3038' }, g);
      svgEl('path', { d: `M${px(x + 3)} ${px(y + P - 4)} V${px(y + 3)} H${px(x + P - 4)}`, fill: 'none', stroke: '#d2dae3', 'stroke-width': 1.2, opacity: 0.55 }, g);
      // a crack across it, shown in the landing
      const vert = rnd() < 0.5, cp = [];
      for (let k = 0; k <= 4; k++) {
        const u = k / 4, j = k && k < 4 ? (rnd() - 0.5) * P * 0.26 : 0, w = P * (0.25 + rnd() * 0.5);
        cp.push(vert ? [x + (k === 0 || k === 4 ? w : P * 0.5) + j, y + u * P] : [x + u * P, y + (k === 0 || k === 4 ? w : P * 0.5) + j]);
      }
      const crack = svgEl('path', { d: ohLine(cp), fill: 'none', stroke: '#fff0b8', 'stroke-width': px(clamp(2.2 * sc, 2, 4)), 'stroke-linejoin': 'round', opacity: 0 }, g);
      plates.push({ g, x, y, cx, cy, torn: rel != null, rel, crack });
    }
    // the gears and loose bolts on the flanks, clear of the pyramid
    const gearG = svgEl('g', {}, world), gears = [], bolts = [], GR = clamp(mn * 0.12, 40, 110);
    const gearF = ohLinear(defs, [[0, '#a6b0ba'], [0.55, '#6e7884'], [1, '#3e464f']], 0, 0, 1, 1);
    [[-1, 0.1, 0.27, 1, 12], [-1, 0.24, 0.43, 0.8, 10], [-1, 0.1, 0.59, 0.95, 12], [1, 0.9, 0.62, 0.92, 11], [1, 0.88, 0.8, 0.8, 10]].forEach(([side, fx, fy, k, teeth]) => {
      const R = GR * k, x = vw * fx, y = vh * fy;
      if (relIn(x, y, R * 0.9) != null) return;
      const g = around(svgEl('g', {}, gearG), x, y), rot = around(svgEl('g', {}, g), x, y);
      svgEl('path', { d: ohGearPath(x, y, R, teeth), fill: gearF, stroke: '#1e2329', 'stroke-width': 2.5, 'fill-rule': 'evenodd', 'stroke-linejoin': 'round' }, rot);
      svgEl('circle', { cx: px(x), cy: px(y), r: px(R * 0.32), fill: 'none', stroke: '#2a3038', 'stroke-width': px(R * 0.08) }, rot);
      svgEl('path', { d: `M${px(x - R * 0.72)} ${px(y)} A${px(R * 0.72)} ${px(R * 0.72)} 0 0 1 ${px(x)} ${px(y - R * 0.72)}`, fill: 'none', stroke: '#e2e8ee', 'stroke-width': 1.5, opacity: 0.5 }, rot);
      gears.push({ g, rot, x, y, R, side });
    });
    for (let n = 0; n < 9; n++) {
      const x = vw * (n % 2 ? 0.55 + rnd() * 0.4 : 0.05 + rnd() * 0.4), y = vh * (0.08 + rnd() * 0.62), r = clamp(7 * sc, 5, 13);
      if (relIn(x, y, r * 3) != null) continue;
      const g = around(svgEl('g', {}, gearG), x, y);
      svgEl('path', { d: ohBoltPath(x, y, r), fill: '#8c96a2', stroke: '#1e2329', 'stroke-width': 1.5, 'fill-rule': 'evenodd' }, g);
      bolts.push({ g, x, y, r });
    }
    // the five stamps round the open top, in an arc
    const stampG = svgEl('g', {}, world), SR = clamp(mn * 0.2, 90, 170), sr = clamp(mn * 0.055, 20, 44), SCx = PX, SCy = PT + 4 * G;
    const stamps = OH_ROW.map((i, j) => {
      const a = (-155 + 32.5 * j) * Math.PI / 180, x = SCx + Math.cos(a) * SR, y = SCy + Math.sin(a) * SR;
      const g = svgEl('g', { opacity: 0 }, stampG);
      g.style.transform = `translate(${px(x)}px, ${px(y)}px)`;
      svgEl('circle', { r: px(sr * 1.35), fill: '#1e242c', opacity: 0.55 }, g);
      svgEl('path', { d: ohShapePath(OH_KIND[i], 1.5, 2, sr), fill: '#0c0f14', opacity: 0.6 }, g);
      ohShape(g, defs, i, sr, 1.7);
      svgEl('path', { d: ohShapePath(OH_KIND[i], 0, 0, sr * 0.58), fill: '#000', opacity: 0.14 }, g);
      return { g, i, j, x, y, r: sr };
    });
    const glyphTrail = svgEl('g', {}, world), extra = svgEl('g', {}, world);
    return {
      world, under, warm, pyrG, topGlow, glyphs, plates, gears, bolts, stamps, glyphTrail, extra, PX, PT, G, P, SR, sr, relIn,
      // the state the click leaves: the plates over the pyramid gone, its glyphs glowing, the stamps on the page
      settle() {
        plates.forEach(p => { if (p.torn) p.g.style.display = 'none'; });
        glyphs.forEach(gq => gq.lit.setAttribute('opacity', '0.55'));
        topGlow.setAttribute('opacity', '0.85');
        stamps.forEach(st => st.g.setAttribute('opacity', '1'));
      }
    };
  }

  // ---------- click ----------

  // Ohranger click: riveted plates, gears and bolts creep in from the edges until the page is cold metal; the base's
  // alarm, red lights and a radar sweep round the key that finds every gear; the key's pyramid flashes, its outline
  // grows out of the key to giant size and the stone pyramid rises from below the page into it, tearing the plates
  // away; its glyphs light gold one after another, up to its open top; gold pours down its steps and runs to the
  // key's socket; the five shapes fly off the key's marks and stamp into the metal round the top; the five rays swing
  // across the page like searchlights. The robot stands in front of the pyramid from the moment it rises.
  const OHC = { creep: 100, creepMs: 2100, gears: 600, gearsMs: 1500, alarm: 2500, alarmMs: 2500, ghost: 4500, ghostMs: 800, rise: 5200, riseMs: 1500,
    glyph: 6900, glyphMs: 1500, pour: 8600, pourMs: 1900, stamp: 10700, stampFly: 650, rays: 13100, raysMs: 2300, clear: 15600, clearMs: 900 };
  const OH_STAMP_AT = [0, 700, 1650, 1100, 420];   // by row: the outer pair first, then blue and yellow, red last
  // the page the click leaves up for the flight
  let ohHeld = null;
  function ohDropHeld() { if (!ohHeld) return; clearTimeout(ohHeld.timer); ohHeld.page.remove(); ohHeld = null; ohDrop(); }

  async function ohClick({ rotor, face, layer }) {
    ohDropHeld();
    const emblem = layer(face, 'emblem');
    if (!emblem) return;
    const C = OHC, E = C.clear + C.clearMs, anims = [], wAnims = [];
    const keep = a => { anims.push(a); return a; };
    const wk = a => { anims.push(a); wAnims.push(a); return a; };
    const o = ms => clamp(ms / E, 0, 1);
    const at = (node, x, y) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = `${x}px ${y}px`; return node; };
    const overlay = svgEl('svg', { viewBox: '0 0 240 545', 'aria-hidden': 'true' }, rotor);
    overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    const odefs = svgEl('defs', {}, overlay);
    const marks = Array.from((layer(face, 'marks') || { children: [] }).children);
    const lineEls = Array.from(((layer(face, 'lines') || { querySelectorAll: () => [] }).querySelectorAll('path')));
    const box = rotor.getBoundingClientRect();
    const toScreen = (x, y) => [box.left + box.width * x / 240, box.top + box.height * y / 545];
    const [kx, ky] = toScreen(...OH_SOCKET), [ax, ay] = toScreen(...OH_APEX);
    const [vw, vh] = ohView();
    const mn = Math.min(vw, vh), sc = clamp(mn / 480, 0.75, 1.8), ku = box.width / 240;
    const backPage = ohLayer(4), front = ohLayer(null);
    const rnd = ohRandom(1995);
    let held = null;
    try {
      // On the key: the pyramid flashes gold as its outline leaves it; each mark lights in its member's colour as its
      // shape flies off, and stays dim until the end; the socket fills with gold; the rays light as they swing
      const flash = at(svgEl('g', { opacity: 0 }, overlay), 120, 132);
      Array.from(emblem.querySelectorAll('path')).forEach(p => svgEl('path', { d: p.getAttribute('d') || '', fill: OH_GOLD_LT, stroke: OH_GOLD, 'stroke-width': 2 }, flash));
      keep(flash.animate([{ opacity: 0, transform: 'scale(1)' }, { opacity: 0, offset: o(C.ghost) }, { opacity: 1, transform: 'scale(1.12)', offset: o(C.ghost + 200) }, { opacity: 0.6, transform: 'scale(1)', offset: o(C.ghost + 600) },
        { opacity: 0, offset: o(C.rise + 400) }, { opacity: 0 }], { duration: E, easing: 'linear', fill: 'both' }));
      marks.forEach((mark, j) => {
        const i = OH_ROW[j % 5], t = C.stamp + OH_STAMP_AT[j % 5], [mx, my] = OH_MARKS[j % 5];
        const lit = at(svgEl('circle', { cx: mx, cy: my, r: 9, fill: OH_GLOW[i], opacity: 0 }, overlay), mx, my);
        keep(lit.animate([{ opacity: 0, transform: 'scale(1)' }, { opacity: 0, offset: o(t) }, { opacity: 1, transform: 'scale(1.5)', offset: o(t + 140) }, { opacity: 0, transform: 'scale(1)', offset: o(t + 460) }, { opacity: 0 }], { duration: E, easing: 'linear', fill: 'both' }));
        keep(mark.animate([{ opacity: 1 }, { opacity: 1, offset: o(t + 150) }, { opacity: 0.3, offset: o(t + 400) }, { opacity: 0.3, offset: o(C.clear) }, { opacity: 1, offset: o(C.clear + 500) }, { opacity: 1 }], { duration: E, easing: 'linear', fill: 'both' }));
      });
      const [sx, sy] = OH_SOCKET, sockLit = at(svgEl('g', { opacity: 0 }, overlay), sx, sy);
      svgEl('circle', { cx: sx, cy: sy, r: 46, fill: ohGlow(odefs, OH_GOLD) }, sockLit);
      svgEl('circle', { cx: sx, cy: sy, r: 15, fill: OH_GOLD, stroke: OH_GOLD_LT, 'stroke-width': 2.5 }, sockLit);
      svgEl('path', { d: ohShapePath('triangle', sx, sy + 1, 7), fill: OH_GOLD_LT }, sockLit);
      const lit0 = C.pour + C.pourMs - 150;
      keep(sockLit.animate([{ opacity: 0, transform: 'scale(1)' }, { opacity: 0, offset: o(lit0) }, { opacity: 1, transform: 'scale(1.35)', offset: o(lit0 + 150) }, { opacity: 1, transform: 'scale(1)', offset: o(lit0 + 450) }, { opacity: 1, offset: o(C.clear + 300) }, { opacity: 0 }], { duration: E, easing: 'linear', fill: 'both' }));
      if (lineEls.length) {
        const rays = svgEl('g', { opacity: 0 }, overlay);
        lineEls.forEach(l => svgEl('path', { d: l.getAttribute('d') || '', fill: 'none', stroke: OH_GOLD_LT, 'stroke-width': 4.5, 'stroke-linecap': 'round' }, rays));
        keep(rays.animate([{ opacity: 0 }, { opacity: 0, offset: o(C.rays - 200) }, { opacity: 1, offset: o(C.rays) }, { opacity: 1, offset: o(C.rays + C.raysMs) }, { opacity: 0, offset: o(C.clear + 300) }, { opacity: 0 }], { duration: E, easing: 'linear', fill: 'both' }));
      }

      if (backPage && front) {
        const pg = ohPage(backPage, vw, vh);
        const frame = layer(face, 'frame'), frameD = frame && frame.getAttribute && frame.getAttribute('d');
        if (frameD) pg.cut(ohMapPath(frameD, (x, y) => toScreen(x, y)));
        const W = ohWorld(pg, pg.back, vw, vh), P = W.P;
        const clickBack = svgEl('g', {}, pg.back);
        const fdefs = svgEl('defs', {}, front), fg = svgEl('g', {}, front), fx = svgEl('g', {}, front);
        keep(svgEl('g', {}, overlay).animate([{ opacity: 1 }, { opacity: 1 }], { duration: E }));

        // 1. the machine takes the page: every plate slides in from its nearest edge, the outer ones first, until the
        //    page is cold metal; the plates over the pyramid tear away as it rises through them
        const edge = p => Math.min(p.cx, vw - p.cx, p.cy, vh - p.cy);
        const maxEdge = Math.max(1, ...W.plates.map(edge));
        const D = vh + pg.m - W.PT + 20;   // how far below its place the pyramid starts
        W.plates.forEach(p => {
          const dl = p.cx, dr = vw - p.cx, dt = p.cy, db = vh - p.cy, near = Math.min(dl, dr, dt, db);
          const [dx, dy] = near === dl ? [-1, 0] : near === dr ? [1, 0] : near === dt ? [0, -1] : [0, 1];
          const far = Math.max(0, near) + P * 1.3, t = C.creep + clamp(edge(p) / maxEdge, 0, 1) * C.creepMs * 0.72 + rnd() * 140;
          const off = `translate(${px(dx * far)}px, ${px(dy * far)}px) rotate(0deg) scale(1)`, home = 'translate(0px, 0px) rotate(0deg) scale(1)';
          const fr = [{ transform: off, opacity: 1, offset: 0 }, { transform: off, opacity: 1, offset: o(t), easing: 'cubic-bezier(.2,.8,.3,1.12)' }, { transform: home, opacity: 1, offset: o(t + 560) }];
          if (p.torn) {
            // it tears away when the rising pyramid's outline reaches it
            const yEff = p.y + P - p.rel * W.G, need = clamp((yEff - W.PT) / D, 0, 1), u = 1 - Math.cbrt(need);
            const tb = Math.max(t + 600, C.rise + u * C.riseMs), sx2 = Math.sign(p.cx - W.PX) || (rnd() < 0.5 ? -1 : 1);
            fr.push({ transform: home, opacity: 1, offset: o(tb), easing: 'cubic-bezier(.3,.6,.5,1)' },
              { transform: `translate(${px(sx2 * (P * 1.2 + rnd() * P * 1.4))}px, ${px(-(P * 1.4 + rnd() * P * 1.6))}px) rotate(${px(sx2 * (40 + rnd() * 80))}deg) scale(0.8)`, opacity: 0, offset: o(tb + 750) },
              { transform: home, opacity: 0, offset: Math.min(1, o(tb + 751)) }, { transform: home, opacity: 0 });
          } else fr.push({ transform: home, opacity: 1 });
          wk(p.g.animate(fr, { duration: E, easing: 'linear', fill: 'both' }));
        });
        // the gears roll in from their side of the page, turning, and keep turning slowly; the bolts spin in and land
        W.gears.forEach((g, k) => {
          const t = C.gears + k * 260 + rnd() * 120, from = g.side < 0 ? -(g.x + g.R * 1.3) : vw - g.x + g.R * 1.3;
          wk(g.g.animate([{ transform: `translate(${px(from)}px, 0px)` }, { transform: `translate(${px(from)}px, 0px)`, offset: o(t), easing: 'cubic-bezier(.25,.8,.35,1.08)' }, { transform: 'translate(0px, 0px)', offset: o(t + C.gearsMs * 0.6) }, { transform: 'translate(0px, 0px)' }], { duration: E, easing: 'linear', fill: 'both' }));
          const spin = (g.side < 0 ? 1 : -1) * (from / (g.R * 0.0175) * -1);
          wk(g.rot.animate([{ transform: `rotate(${px(-spin)}deg)` }, { transform: `rotate(${px(-spin)}deg)`, offset: o(t) }, { transform: 'rotate(0deg)', offset: o(t + C.gearsMs * 0.6) }, { transform: `rotate(${(k % 2 ? -1 : 1) * 40}deg)` }], { duration: E, easing: 'linear', fill: 'both' }));
        });
        W.bolts.forEach(b => {
          const t = C.gears + 300 + rnd() * 1400, fx0 = (rnd() - 0.5) * vw * 0.6, fy0 = -(b.y + 40 + rnd() * 80);
          wk(b.g.animate([{ transform: `translate(${px(fx0)}px, ${px(fy0)}px) rotate(0deg)`, opacity: 0 }, { transform: `translate(${px(fx0)}px, ${px(fy0)}px) rotate(0deg)`, opacity: 0, offset: o(t) },
            { transform: 'translate(0px, -6px) rotate(620deg)', opacity: 1, offset: o(t + 520) }, { transform: 'translate(0px, 0px) rotate(720deg)', opacity: 1, offset: o(t + 640) }, { transform: 'translate(0px, 0px) rotate(720deg)', opacity: 1 }], { duration: E, easing: 'ease-in', fill: 'both' }));
        });

        // 2. the base's alarm: red lights spin at the top corners, the edges of the page pulse red and a radar sweeps
        //    round the key twice; every gear it passes shows up as a red blip
        const A0 = C.alarm, AM = C.alarmMs, aOut = A0 + AM - 400;
        const radar = svgEl('g', { opacity: 0 }, clickBack), LR = Math.hypot(vw, vh) * 1.15;
        keep(radar.animate([{ opacity: 0 }, { opacity: 0, offset: o(A0) }, { opacity: 1, offset: o(A0 + 300) }, { opacity: 1, offset: o(aOut) }, { opacity: 0, offset: o(aOut + 500) }, { opacity: 0 }], { duration: E, easing: 'linear', fill: 'both' }));
        svgEl('rect', { x: -pg.m, y: -pg.m, width: px(vw + 2 * pg.m), height: px(vh + 2 * pg.m), fill: '#06140c', opacity: 0.35 }, radar);
        let grid = '';
        for (let r = 60 * sc; r < LR; r += 90 * sc) grid += ohDot(kx, ky, r) + ' ';
        for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; grid += `M${px(kx)} ${px(ky)} L${px(kx + Math.cos(a) * LR)} ${px(ky + Math.sin(a) * LR)} `; }
        svgEl('path', { d: grid, fill: 'none', stroke: OH_RADAR, 'stroke-width': 1, opacity: 0.22 }, radar);
        const sweep = at(svgEl('g', {}, radar), kx, ky);
        [[0, 0.34], [9, 0.2], [18, 0.11], [27, 0.05]].forEach(([back, op]) => {
          const a0 = (-back - 9) * Math.PI / 180, a1 = -back * Math.PI / 180;
          svgEl('path', { d: ohPoly([[kx, ky], [kx + Math.cos(a0) * LR, ky + Math.sin(a0) * LR], [kx + Math.cos(a1) * LR, ky + Math.sin(a1) * LR]]), fill: OH_RADAR, opacity: op }, sweep);
        });
        svgEl('path', { d: `M${px(kx)} ${px(ky)} L${px(kx + LR)} ${px(ky)}`, stroke: '#c8ffe0', 'stroke-width': px(2 * sc), opacity: 0.85 }, sweep);
        const period = AM / 2;
        keep(sweep.animate([{ transform: 'rotate(-90deg)' }, { transform: 'rotate(630deg)' }], { duration: AM, delay: A0, easing: 'linear', fill: 'both' }));
        [...W.gears.map(g => [g.x, g.y, g.R]), ...W.bolts.filter((b, n) => n % 3 === 0).map(b => [b.x, b.y, b.r * 2])].forEach(([gx, gy, gr]) => {
          const a = (Math.atan2(gy - ky, gx - kx) * 180 / Math.PI + 90 + 720) % 360;
          for (let n = 0; n < 2; n++) {
            const t = A0 + (a / 360 + n) * period;
            if (t > aOut) continue;
            const bl = pin(svgEl('g', { opacity: 0 }, radar));
            svgEl('circle', { r: px(Math.max(5, gr * 0.22)), fill: OH_ALARM }, bl);
            svgEl('circle', { r: px(Math.max(10, gr * 0.5)), fill: 'none', stroke: OH_ALARM, 'stroke-width': 2 }, bl);
            keep(bl.animate([{ transform: TF(gx, gy, 0.5), opacity: 1 }, { transform: TF(gx, gy, 1.3), opacity: 0.9, offset: 0.3 }, { transform: TF(gx, gy, 1.6), opacity: 0 }], { duration: 700, delay: t, easing: 'ease-out', fill: 'forwards' }));
          }
        });
        const vig = svgEl('rect', { x: -pg.m, y: -pg.m, width: px(vw + 2 * pg.m), height: px(vh + 2 * pg.m), fill: ohGlow(fdefs, OH_ALARM, [[0, 0], [0.55, 0], [0.85, 0.45], [1, 0.8]]), opacity: 0 }, fg);
        const vf = [{ opacity: 0 }];
        for (let n = 0; n < 5; n++) vf.push({ opacity: 0.85, offset: (n + 0.3) / 5.2 }, { opacity: 0.2, offset: (n + 0.85) / 5.2 });
        vf.push({ opacity: 0 });
        keep(vig.animate(vf, { duration: AM, delay: A0, easing: 'ease-in-out', fill: 'both' }));
        const br = clamp(15 * sc, 11, 26);
        [[br * 1.6, br * 1.3], [vw - br * 1.6, br * 1.3]].forEach(([bx, by], k) => {
          const bc = svgEl('g', { opacity: 0 }, fg), fan = at(svgEl('g', {}, bc), bx, by);
          [0, 180].forEach(a0 => {
            const ray = ohRay(fan, fdefs, bx, by, mn * 0.9, 9, OH_ALARM);
            ray.setAttribute('transform', `rotate(${a0} ${px(bx)} ${px(by)})`);
          });
          svgEl('circle', { cx: px(bx), cy: px(by), r: px(br * 2.4), fill: ohGlow(fdefs, OH_ALARM) }, bc);
          svgEl('path', { d: `M${px(bx - br)} ${px(by + br * 0.4)} A${px(br)} ${px(br)} 0 0 1 ${px(bx + br)} ${px(by + br * 0.4)} Z`, fill: OH_ALARM, stroke: '#5a0a06', 'stroke-width': 2 }, bc);
          svgEl('rect', { x: px(bx - br * 1.25), y: px(by + br * 0.4), width: px(br * 2.5), height: px(br * 0.55), fill: '#2a3038', stroke: '#101418', 'stroke-width': 1.5 }, bc);
          svgEl('circle', { cx: px(bx - br * 0.35), cy: px(by - br * 0.1), r: px(br * 0.22), fill: '#ffd0c8', opacity: 0.8 }, bc);
          keep(bc.animate([{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.88 }, { opacity: 0 }], { duration: AM, delay: A0, easing: 'linear', fill: 'both' }));
          keep(fan.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${k ? -1260 : 1260}deg)` }], { duration: AM, delay: A0, easing: 'linear', fill: 'both' }));
        });

        // 3. the pyramid rises: its outline grows out of the key to giant size, and the stone pyramid comes up from
        //    below the page into it, through the metal
        const ghost = pin(svgEl('g', { opacity: 0 }, fg));
        const gd = OH_APEX_D + ' ' + OH_TIERS.map(t => ohTierPath(t)).join(' ');
        svgEl('path', { d: gd, fill: 'none', stroke: OH_GOLD, 'stroke-width': px(9 * sc), opacity: 0.35, 'vector-effect': 'non-scaling-stroke', 'stroke-linejoin': 'round' }, ghost);
        svgEl('path', { d: gd, fill: 'none', stroke: OH_GOLD_LT, 'stroke-width': px(2.5 * sc), 'vector-effect': 'non-scaling-stroke', 'stroke-linejoin': 'round' }, ghost);
        const GT = C.rise + C.riseMs + 400 - C.ghost, go = ms => clamp((ms - C.ghost) / GT, 0, 1);
        keep(ghost.animate([{ transform: TF(ax, ay, ku), opacity: 0 }, { transform: TF(ax, ay, ku * 1.25), opacity: 1, offset: go(C.ghost + 180) },
          { transform: TF(W.PX, W.PT, W.G), opacity: 1, offset: go(C.ghost + C.ghostMs), easing: 'ease-in-out' }, { transform: TF(W.PX, W.PT, W.G), opacity: 1, offset: go(C.rise + C.riseMs * 0.7) }, { transform: TF(W.PX, W.PT, W.G), opacity: 0 }],
        { duration: GT, delay: C.ghost, easing: 'ease-out', fill: 'both' }));
        wk(W.pyrG.animate([{ transform: `translate(0px, ${px(D)}px)` }, { transform: `translate(0px, ${px(D)}px)`, offset: o(C.rise), easing: 'cubic-bezier(.33,1,.68,1)' }, { transform: 'translate(0px, 0px)', offset: o(C.rise + C.riseMs) }, { transform: 'translate(0px, 0px)' }], { duration: E, easing: 'linear', fill: 'both' }));
        ohShake([pg.back], C.rise + 200, C.riseMs - 200, 5 * sc, keep, 16);
        ohShake([pg.back], C.rise + C.riseMs - 60, 420, 9 * sc, keep, 17);
        const apexF = pin(svgEl('circle', { r: 100, fill: ohGlow(fdefs, OH_GOLD_LT), opacity: 0 }, fx));
        keep(apexF.animate([{ transform: TF(W.PX, W.PT + 10 * W.G, 0.3), opacity: 1 }, { transform: TF(W.PX, W.PT + 10 * W.G, 2.4 * sc), opacity: 0 }], { duration: 800, delay: C.rise + C.riseMs - 80, easing: 'ease-out', fill: 'forwards' }));
        // the robot: in front of the pyramid from the moment it rises (the bay lifted over the page, its hangar hidden)
        const found = ohFindBay();
        if (found) ohAfter(overlay, C.rise + 300, () => {
          if (!overlay.isConnected) return;
          ohLift(found.bay, found.robot);
          if (found.bay.animate) found.bay.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-out' });
        });

        // 4. the glyphs wake up: one after another, up the pyramid, each flashes gold and keeps glowing; the open top
        //    fills with light when they reach it
        const vis = W.glyphs.filter(gq => gq.sx > -20 && gq.sx < vw + 20 && gq.sy < vh + 10);
        const gStep = C.glyphMs / Math.max(1, vis.length);
        vis.forEach((gq, n) => {
          const t = C.glyph + n * gStep;
          wk(gq.lit.animate([{ opacity: 0 }, { opacity: 0, offset: o(t) }, { opacity: 1, offset: o(t + 110) }, { opacity: 0.55, offset: o(t + 520) }, { opacity: 0.55 }], { duration: E, easing: 'linear', fill: 'both' }));
        });
        wk(W.topGlow.animate([{ opacity: 0.35 }, { opacity: 0.35, offset: o(C.glyph + C.glyphMs) }, { opacity: 1, offset: o(C.glyph + C.glyphMs + 300) }, { opacity: 0.85 }], { duration: E, easing: 'linear', fill: 'both' }));

        // 5. gold pours down the steps: out of the open top, over each tier in turn, spreading as it goes; from the tier
        //    nearest the key a stream runs along to the socket
        const S = (x, y) => [W.PX + x * W.G, W.PT + y * W.G];
        const pour = svgEl('g', {}, clickBack), goldF = ohLinear(pg.defs, [[0, OH_GOLD_LT], [0.5, OH_GOLD], [1, '#d99a1c']], 0, 0, 0, 1);
        const tierAt = [];
        // a narrow run of gold down the middle of a step, top to foot
        const run = (y0, y1, w0, w1, t, ms) => {
          const el = around(svgEl('path', { d: ohPoly([S(-w0, y0), S(w0, y0), S(w1, y1), S(-w1, y1)]), fill: goldF, opacity: 0 }, pour), W.PX, S(0, y0)[1]);
          keep(el.animate([{ transform: 'scale(1, 0)', opacity: 0.95 }, { transform: 'scale(1, 0)', opacity: 0.95, offset: o(t) }, { transform: 'scale(1, 1)', opacity: 0.95, offset: o(t + ms) }, { transform: 'scale(1, 1)', opacity: 0.8 }], { duration: E, easing: 'ease-in', fill: 'both' }));
        };
        // the gold spreading out both ways along a step's top edge
        const spread = (t, at0, ms) => {
          const y = S(0, t.y0)[1], h = Math.max(3, 2.6 * W.G), el = around(svgEl('g', { opacity: 0 }, pour), W.PX, y);
          svgEl('path', { d: ohPoly([[W.PX - t.ht * W.G, y - h * 0.2], [W.PX + t.ht * W.G, y - h * 0.2], [W.PX + t.ht * W.G, y + h], [W.PX - t.ht * W.G, y + h]]), fill: OH_GOLD }, el);
          svgEl('path', { d: `M${px(W.PX - t.ht * W.G)} ${px(y)} H${px(W.PX + t.ht * W.G)}`, stroke: '#fff6d0', 'stroke-width': px(Math.max(1.5, h * 0.3)), 'stroke-linecap': 'round' }, el);
          keep(el.animate([{ transform: 'scale(0, 1)', opacity: 1 }, { transform: 'scale(0, 1)', opacity: 1, offset: o(at0) }, { transform: 'scale(1, 1)', opacity: 1, offset: o(at0 + ms) }, { transform: 'scale(1, 1)', opacity: 0.9 }], { duration: E, easing: 'ease-out', fill: 'both' }));
        };
        let tp = C.pour;
        run(10, 26, 2.2, 3, tp, 300); tp += 280;
        OH_TIERS.forEach(t => {
          tierAt.push(tp);
          spread(t, tp, 420);
          run(t.y0, t.y1, 3 + t.k * 0.8, 3.6 + t.k * 0.8, tp + 160, 300); tp += 420;
          if (t.k < 2) { run(t.y1, t.y1 + 6, 3.6 + t.k * 0.8, 4 + t.k * 0.8, tp, 140); tp += 130; }
        });
        // the tier whose top is nearest the socket's height, and the stream from its gold to the socket
        let best = 0;
        OH_TIERS.forEach((t, k) => { if (Math.abs(S(0, t.y0)[1] - ky) < Math.abs(S(0, OH_TIERS[best].y0)[1] - ky)) best = k; });
        const tb = OH_TIERS[best], dir = kx < W.PX ? -1 : 1, [s0x, s0y] = S(dir * tb.ht, tb.y0 + 1);
        const sd = `M${px(s0x)} ${px(s0y)} Q${px(kx + (s0x - kx) * 0.15)} ${px(s0y)} ${px(kx)} ${px(ky)}`;
        const tS = tierAt[best] + 200, tE = C.pour + C.pourMs - 150;
        [[14 * sc, 0.35, OH_GOLD], [6 * sc, 1, OH_GOLD_LT]].forEach(([w, op, c]) => {
          const st = svgEl('path', { d: sd, fill: 'none', stroke: c, 'stroke-width': px(w), 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1, opacity: op }, pour);
          keep(st.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 1, offset: o(tS) }, { strokeDashoffset: 0, offset: o(tE) }, { strokeDashoffset: 0 }], { duration: E, easing: 'linear', fill: 'both' }));
        });
        const drip = pin(svgEl('circle', { r: px(5 * sc), fill: OH_GOLD_LT, opacity: 0 }, fx));
        keep(drip.animate([{ transform: TF(kx, ky, 1), opacity: 1 }, { transform: TF(kx, ky, 6), opacity: 0 }], { duration: 600, delay: tE, easing: 'ease-out', fill: 'forwards' }));

        // 6. the five shapes stamp: each flies off its mark on the key, spins up big and slams into the metal round the
        //    top of the pyramid, a ring of its colour and a jolt
        W.stamps.forEach(st => {
          const t = C.stamp + OH_STAMP_AT[st.j], [mx, my] = toScreen(...OH_MARKS[st.j]), F = C.stampFly, i = st.i;
          const flyer = pin(svgEl('g', { opacity: 0 }, fx));
          ohShape(flyer, fdefs, i, st.r, 2.2);
          const s0 = 8 * ku / st.r, peakX = (mx + st.x) / 2, peakY = Math.min(my, st.y) - vh * 0.12;
          const fr = [];
          for (let n = 0; n <= 10; n++) {
            const u = n / 10, v = 1 - u, x = v * v * mx + 2 * v * u * peakX + u * u * st.x, y = v * v * my + 2 * v * u * peakY + u * u * st.y;
            const s = n < 8 ? s0 + (1.7 - s0) * ease(u / 0.8) : 1.7 - 0.7 * ((n - 8) / 2);
            fr.push({ transform: TF(x, y, s, u * 360), opacity: 1, offset: u * 0.86 });
          }
          fr.push({ transform: TF(st.x, st.y, 1, 360), opacity: 1, offset: 0.93 }, { transform: TF(st.x, st.y, 1, 360), opacity: 0 });
          keep(flyer.animate(fr, { duration: F + 120, delay: t, easing: 'ease-in', fill: 'forwards' }));
          wk(st.g.animate([{ opacity: 0 }, { opacity: 0, offset: o(t + F) }, { opacity: 1, offset: o(t + F + 1) }, { opacity: 1 }], { duration: E, easing: 'linear', fill: 'both' }));
          const ring = pin(svgEl('circle', { r: 40, fill: 'none', stroke: OH_GLOW[i], 'stroke-width': px(6 / 1), opacity: 0 }, fx));
          keep(ring.animate([{ transform: TF(st.x, st.y, st.r / 40), opacity: 1 }, { transform: TF(st.x, st.y, st.r * 3.4 / 40), opacity: 0 }], { duration: 650, delay: t + F, easing: 'ease-out', fill: 'forwards' }));
          ohSparks(fx, st.x, st.y, st.r * 2.2, t + F, keep, rnd, [OH_GLOW[i], '#ffffff'], 8, 2.4 * sc);
          ohShake([pg.back], t + F, 260, (i === 0 ? 7 : 4) * sc, keep, 30 + i);
        });

        // 7. the rays sweep the page: the five rays above the pyramid open out of its top and swing across the page
        //    like searchlights, crossing, and settle as a fan
        const rays = svgEl('g', {}, clickBack), RL = Math.hypot(vw, vh) * 1.25, [rx, ry] = S(0, 4);
        const rayGlow = pin(svgEl('circle', { r: 100, fill: ohGlow(pg.defs, OH_GOLD_LT), opacity: 0 }, rays));
        keep(rayGlow.animate([{ transform: TF(rx, ry, 0.3), opacity: 0 }, { transform: TF(rx, ry, 0.3), opacity: 0, offset: o(C.rays) }, { transform: TF(rx, ry, 1.6 * sc), opacity: 1, offset: o(C.rays + 300) }, { transform: TF(rx, ry, 1.2 * sc), opacity: 0.7, offset: o(C.clear) }, { transform: TF(rx, ry, 1.2 * sc), opacity: 0 }], { duration: E, easing: 'linear', fill: 'both' }));
        OH_RAYS.forEach((b, k) => {
          const ray = around(ohRay(rays, pg.defs, rx, ry, RL, 2.4), rx, ry), sw = (k % 2 ? -1 : 1) * (30 + k * 6), R = C.rays, M = C.raysMs;
          const fr = [{ transform: 'rotate(-90deg)', opacity: 0, offset: 0 }, { transform: 'rotate(-90deg)', opacity: 0, offset: o(R) }, { transform: `rotate(${b}deg)`, opacity: 0.95, offset: o(R + M * 0.18) },
            { transform: `rotate(${b + sw}deg)`, opacity: 0.95, offset: o(R + M * 0.42) }, { transform: `rotate(${b - sw * 0.9}deg)`, opacity: 0.95, offset: o(R + M * 0.7) }, { transform: `rotate(${b + sw * 0.3}deg)`, opacity: 0.95, offset: o(R + M * 0.88) },
            { transform: `rotate(${b}deg)`, opacity: 0.9, offset: o(R + M) }, { transform: `rotate(${b}deg)`, opacity: 0.9, offset: o(C.clear) }, { transform: `rotate(${b}deg)`, opacity: 0 }];
          keep(ray.animate(fr, { duration: E, easing: 'ease-in-out', fill: 'both' }));
        });

        // 8. the effects clear for the flight; the metal, the pyramid and the stamps stay
        keep(fg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: C.clearMs, delay: C.clear, easing: 'ease-in', fill: 'forwards' }));
        keep(clickBack.animate([{ opacity: 1 }, { opacity: 0 }], { duration: C.clearMs, delay: C.clear, easing: 'ease-in', fill: 'forwards' }));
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
        ohHeld = { page: backPage, pg: held.pg, W: held.W, vw: held.vw, vh: held.vh, timer: setTimeout(ohDropHeld, 15000) };
      } else {
        if (backPage) backPage.remove();
        ohDrop();
      }
    }
  }

  // ---------- flight ----------

  // Ohranger flight: the page from the click stays up, the robot in front of the pyramid. The forearm guards fly into
  // the pyramid's open top and shoot straight up a beam of light out of it; they write a line of glowing glyphs right
  // across the sky, like an inscription; they slalom down the left of the page between the turning gears, past loose
  // wreckage; they fly through five giant gates in the five shapes, one after another, each bursting as they pass; then
  // a fast run like fighter jets, two contrails behind them, a climb, a long dive and a loop; then down into the bay.
  // The glyph line stays on the page for the landing.
  const OH_FLY = { duration: 15000 };
  let ohPlan = null, ohFly = null, ohLand = null;
  function ohHole(pg, r) { pg.cut(`M${px(r.left)} ${px(r.top)} H${px(r.left + r.width)} V${px(r.top + r.height)} H${px(r.left)} Z`); }
  // The space the part can fly in, in stage pixels: the window, cut down to every box round the stage that clips
  // what spills out of it (the app's console screen does)
  function ohFlySpace(stage, r) {
    const [vw, vh] = ohView();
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
  // Catmull-Rom through pts, n samples a segment
  function ohSpline(pts, n) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let j = 1; j <= n; j++) {
        const u = j / n, u2 = u * u, u3 = u2 * u;
        out.push([0, 1].map(k => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u3)));
      }
    }
    return out;
  }
  // The flight path in stage pixels, through the world's own places (window pixels, moved into the stage's): into the
  // open top and straight up its beam; across to the right and along the sky to the left (the glyph line); down the
  // left, round the gears on alternate sides; up through the five gates in a wave; a climb, a dive and a loop (the jet
  // run); down into the bay. Sampled every few pixels and smoothed (the beam and the glyph line kept straight), each
  // point timed by its distance from the last (plus a half) times its pace w, as the install job times it.
  function ohLinePlan(stage, start, slot, W) {
    const r = stage.getBoundingClientRect(), box = ohFlySpace(stage, r), [vw, vh] = ohView(), mn = Math.min(vw, vh), sc = clamp(mn / 480, 0.75, 1.8);
    const X = f => box.x + box.w * f, Y = f => box.y + box.h * f, wx = x => x - r.left, wy = y => y - r.top;
    const raw = [{ x: start.x, y: start.y, w: 1 }], last = () => raw[raw.length - 1];
    const add = (x, y, w, k) => raw.push({ x, y, w, k });
    const bez = (c, b, n, w) => { const a = last(); for (let j = 1; j <= n; j++) { const u = j / n, v = 1 - u; add(v * v * a.x + 2 * v * u * c.x + u * u * b.x, v * v * a.y + 2 * v * u * c.y + u * u * b.y, w); } };
    const through = (pts, n, w) => ohSpline([[last().x, last().y], ...pts], n).forEach(([x, y]) => add(x, y, w));
    // 1. into the open top, and up the beam
    const A = { x: wx(W.PX), y: wy(W.PT + 12 * W.G) }, Bt = { x: A.x, y: Y(0.04) };
    bez({ x: (start.x + A.x) / 2, y: Math.min(start.y, A.y) - box.h * 0.12 }, A, 16, 1);
    const beam0 = raw.length - 1;
    for (let j = 1; j <= 14; j++) add(A.x, A.y + (Bt.y - A.y) * j / 14, 0.45, 1);
    const beam1 = raw.length - 1;
    // 2. over to the right, then the glyph line along the sky to the left
    // Both armour plates span the glyph line together, including at its ends.
    const edge = Math.min(box.w / 4, Math.max(44, box.w * 0.08));
    const gy = Y(0.075), G0 = { x: box.x + box.w - edge, y: gy }, G1 = { x: box.x + edge, y: gy };
    bez({ x: Math.min(X(0.98), A.x + box.w * 0.34), y: Y(0.0) }, G0, 14, 1);
    raw[raw.length - 1].k = 1;
    const line0 = raw.length - 1;
    for (let j = 1; j <= 40; j++) add(G0.x + (G1.x - G0.x) * j / 40, gy, 1.35, 1);
    const line1 = raw.length - 1;
    // 3. the gear field: down the left, round each gear on the side with room
    const left = W.gears.filter(g => g.side < 0).map(g => ({ x: wx(g.x), y: wy(g.y), R: g.R })).sort((a, b) => a.y - b.y);
    const way = [];
    let side = 1;
    left.forEach(g => {
      const gap = g.R + 26 * sc;
      let s = side;
      if (g.x + s * gap > box.x + box.w - edge || g.x + s * gap < box.x + edge) s = -s;
      way.push([clamp(g.x + s * gap, box.x + edge, box.x + box.w - edge), g.y]);
      side = -s;
    });
    if (!way.length) way.push([X(0.12), Y(0.3)], [X(0.25), Y(0.45)]);
    const gear0 = raw.length - 1;
    through([...way, [X(0.22), Math.max(way[way.length - 1][1] + box.h * 0.08, Y(0.5))]], 14, 1.05);
    const gear1 = raw.length - 1;
    // 4. the gates: five in a wave rising across the middle of the sky, in the row's order
    const gR = clamp(mn * 0.15, 62, 130);
    const gates = OH_ROW.map((i, k) => ({ i, k, x: X(0.18 + 0.16 * k), y: Y([0.42, 0.24, 0.38, 0.2, 0.34][k]), R: gR }));
    const gateIdx = [];
    gates.forEach(g => { through([[g.x, g.y]], 16, 1.15); gateIdx.push(raw.length - 1); });
    // 5. the jet run: a climb to the top right, a long dive across to the left and a loop
    const jet0 = raw.length - 1;
    bez({ x: X(0.86), y: Y(0.2) }, { x: X(0.62), y: Y(0.07) }, 12, 0.6);
    bez({ x: X(0.5), y: Y(0.12) }, { x: X(0.2), y: Y(0.44) }, 18, 0.6);
    const lr = Math.min(box.w * 0.12, box.h * 0.09), lc = { x: X(0.2) + lr, y: Y(0.44) };
    for (let j = 1; j <= 24; j++) { const a = Math.PI + j / 24 * Math.PI * 2; add(lc.x + Math.cos(a) * lr, lc.y + Math.sin(a) * lr * 1.1, 0.6); }
    const jet1 = raw.length - 1;
    // 6. down into the bay
    const a6 = last();
    bez({ x: (a6.x + slot.x) / 2, y: Math.max(a6.y, slot.y) + box.h * 0.04 }, slot, 24, 1);
    // dense samples, about 12 px apart, smoothed (except the straight runs)
    const pts = [{ x: raw[0].x, y: raw[0].y, w: 1 }], map = [0];
    for (let i = 1; i < raw.length; i++) {
      const a = raw[i - 1], b = raw[i], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 12));
      for (let j = 1; j <= n; j++) pts.push({ x: a.x + (b.x - a.x) * j / n, y: a.y + (b.y - a.y) * j / n, w: b.w, k: b.k && (a.k || j === n) });
      map.push(pts.length - 1);
    }
    for (let pass = 0; pass < 2; pass++) {
      const prev = pts.map(p => ({ x: p.x, y: p.y }));
      for (let i = 1; i < pts.length - 1; i++) { if (pts[i].k) continue; pts[i].x = (prev[i - 1].x + 2 * prev[i].x + prev[i + 1].x) / 4; pts[i].y = (prev[i - 1].y + 2 * prev[i].y + prev[i + 1].y) / 4; }
    }
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + (Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y) + 0.5) * pts[i].w);
    const T = cum[cum.length - 1] || 1;
    const samples = pts.map((p, i) => ({ x: p.x, y: p.y, t: cum[i] / T }));
    const ft = i => samples[map[i]].t;
    return {
      stage, r, samples, route: pts.slice(1, -1).map(p => ({ x: p.x, y: p.y, w: p.w })), slot: { x: slot.x, y: slot.y }, sc, mn,
      beam: [ft(beam0), ft(beam1)], A, Bt, line: [ft(line0), ft(line1)], gear: [ft(gear0), ft(gear1)], jet: [ft(jet0), ft(jet1)],
      gates: gates.map((g, n) => Object.assign({ f: ft(gateIdx[n]) }, g))
    };
  }
  function ohSampleAt(plan, f) {
    const S = plan.samples;
    let lo = 0, hi = S.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (S[mid].t <= f) lo = mid; else hi = mid; }
    const a = S[lo], b = S[hi], u = clamp((f - a.t) / ((b.t - a.t) || 1), 0, 1);
    return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
  }
  function ohDropFly(fly) { if (!fly) return; clearTimeout(fly.timer); fly.page.remove(); }

  // Cue: the click's page is still up (built afresh, already risen, if it has gone); the bay is lifted over it.
  async function ohCue({ robot, stage, start, slot }) {
    const held = ohHeld;
    if (held) { clearTimeout(held.timer); ohHeld = null; }
    ohDropFly(ohFly); ohFly = null;
    ohDropFly(ohLand); ohLand = null;
    const [vw, vh] = held ? [held.vw, held.vh] : ohView();
    const page = held ? held.page : ohLayer(4);
    if (!page) { ohPlan = null; return; }
    const anims = [];
    let pg = held ? held.pg : null, W = held ? held.W : null;
    if (!pg) {
      pg = ohPage(page, vw, vh);
      W = ohWorld(pg, pg.back, vw, vh);
      W.settle();
      anims.push(W.world.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'forwards' }));
    }
    ohPlan = stage && start && slot ? ohLinePlan(stage, start, slot, W) : null;
    if (!ohPlan) { page.remove(); ohDrop(); return; }
    const bay = robot ? bayBox(robot).bay : null;
    if (bay && bay.getBoundingClientRect) {
      if (bay.style) ohLift(bay, robot);
      else ohHole(pg, bay.getBoundingClientRect());
    }
    const fly = { page, pg, vw, vh, W };
    fly.timer = setTimeout(() => { if (ohFly === fly) ohFly = null; ohDropFly(fly); ohDrop(); }, 30000);
    ohFly = fly;
    await Promise.all(anims.map(a => a.finished.catch(() => {})));
  }

  function ohRoute({ stage, start, slot }) {
    if (!ohPlan || ohPlan.stage !== stage) {
      if (!ohFly) return [];
      ohPlan = ohLinePlan(stage, start, slot, ohFly.W);
    }
    return ohPlan.route;
  }

  function ohTrail({ overlay, pieces, stage, duration }) {
    const plan = ohPlan, fly = ohFly;
    ohPlan = null; ohFly = null;
    if (fly) clearTimeout(fly.timer);
    const group = svgEl('g', { 'aria-hidden': 'true' });
    overlay.insertBefore(group, pieces[0] || null);
    const defs = svgEl('defs', {}, group);
    const [vw, vh] = ohView(), mn = Math.min(vw, vh), sc = clamp(mn / 480, 0.75, 1.8);
    const rnd = ohRandom(16);
    const sr = stage && stage.getBoundingClientRect ? stage.getBoundingClientRect() : { left: 0, top: 0 };
    // the gears turn the whole way
    const turning = [];
    if (fly) fly.W.gears.forEach((g, k) => turning.push(g.rot.animate([{ transform: 'rotate(40deg)' }, { transform: `rotate(${px(40 + (k % 2 ? -1 : 1) * duration / 28)}deg)` }], { duration, easing: 'linear', fill: 'forwards' })));
    // loose wreckage drifting round the left gears: broken girders and bolts
    const wreck = svgEl('g', {}, group);
    if (fly) fly.W.gears.filter(g => g.side < 0).forEach((g, k) => {
      for (let n = 0; n < 2; n++) {
        const a = rnd() * Math.PI * 2, d = g.R * (1.25 + rnd() * 0.5), x = g.x - sr.left + Math.cos(a) * d, y = g.y - sr.top + Math.sin(a) * d, s = clamp(9 * sc, 6, 16);
        const w = pin(svgEl('g', {}, wreck));
        if ((k + n) % 2) svgEl('path', { d: ohBoltPath(0, 0, s * 0.8), fill: '#8c96a2', stroke: '#1e2329', 'stroke-width': 1.5, 'fill-rule': 'evenodd' }, w);
        else svgEl('path', { d: `M${px(-s * 2.2)} ${px(-s * 0.4)} H${px(s * 1.6)} L${px(s * 2.2)} ${px(s * 0.1)} L${px(s * 1.7)} ${px(s * 0.4)} H${px(-s * 2.2)} Z ` + ohDot(-s * 1.2, 0, s * 0.18) + ' ' + ohDot(0, 0, s * 0.18) + ' ' + ohDot(s * 1.1, 0, s * 0.18), fill: '#5e6874', stroke: '#1e2329', 'stroke-width': 1.5, 'fill-rule': 'evenodd' }, w);
        const dx = (rnd() - 0.5) * 40 * sc, dy = (rnd() - 0.5) * 30 * sc, r0 = rnd() * 360;
        w.animate([{ transform: TF(x, y, 1, r0) }, { transform: TF(x + dx, y + dy, 1, r0 + (rnd() < 0.5 ? -1 : 1) * 160) }], { duration, easing: 'ease-in-out', fill: 'forwards' });
      }
    });
    // the beam: a column of gold light up out of the open top, growing with them
    const beamG = svgEl('g', { opacity: 0 }, group), BW = clamp(22 * sc, 16, 40);
    const beamGlow = svgEl('rect', { fill: ohLinear(defs, [[0, OH_GOLD, 0], [0.5, OH_GOLD, 0.65], [1, OH_GOLD, 0]], 0, 0, 1, 0) }, beamG);
    const beamCore = svgEl('rect', { fill: ohLinear(defs, [[0, OH_GOLD_LT, 0], [0.5, '#ffffff', 0.95], [1, OH_GOLD_LT, 0]], 0, 0, 1, 0) }, beamG);
    const setBeam = (y0, y1) => {
      const h = Math.max(0, y1 - y0);
      [[beamGlow, BW * 2.6], [beamCore, BW]].forEach(([el, w]) => { el.setAttribute('x', px(plan.A.x - w / 2)); el.setAttribute('width', px(w)); el.setAttribute('y', px(y0)); el.setAttribute('height', px(h)); });
    };
    // the gates, built now and shown as they come up
    const gateG = svgEl('g', {}, group);
    const gates = plan ? plan.gates.map(g => {
      const el = pin(svgEl('g', { opacity: 0 }, gateG));
      el.style.transform = TF(g.x, g.y, 0.6);
      svgEl('circle', { r: px(g.R * 1.5), fill: ohGlow(defs, OH_GLOW[g.i], [[0, 0.35], [0.6, 0.12], [1, 0]]) }, el);
      const d = ohShapePath(OH_KIND[g.i], 0, 0, g.R);
      svgEl('path', { d, fill: 'none', stroke: OH_TEAM[g.i], 'stroke-width': px(9 * sc), 'stroke-linejoin': 'round' }, el);
      svgEl('path', { d, fill: 'none', stroke: OH_RIM[g.i], 'stroke-width': px(2.2 * sc), 'stroke-linejoin': 'round' }, el);
      return { g, el };
    }) : [];
    // the contrails, one behind each guard
    const trailG = svgEl('g', {}, group);
    const trails = pieces.map(() => ({ hist: [], wide: svgEl('path', { fill: 'none', stroke: '#ffffff', 'stroke-width': px(9 * sc), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.18 }, trailG),
      core: svgEl('path', { fill: 'none', stroke: '#ffffff', 'stroke-width': px(3 * sc), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.8 }, trailG) }));
    // the glyph line: written on the page itself (window pixels), or in the flight's own layer where there is no page
    const lineG = fly ? svgEl('g', {}, fly.W.glyphTrail) : svgEl('g', {}, group), ox = fly ? sr.left : 0, oy = fly ? sr.top : 0;
    const gs = clamp(11 * sc, 8, 18), gsp = gs * 2.9, gdefs = fly ? fly.pg.defs : defs;
    // a guard's own middle in stage pixels: the pair's middle (the wrapper's origin, moved by its transform) plus the
    // guard's offset from the robot's middle line, at the robot's scale times the flight's
    function centre(pc, side) {
      const cs = typeof getComputedStyle === 'function' ? getComputedStyle(pc) : null, mt = cs && cs.transform;
      const mm = mt && /matrix\(([^)]+)\)/.exec(mt), org = (pc.style.transformOrigin || '').match(/-?\d*\.?\d+/g);
      if (mm && org && org.length >= 2) {
        const v = mm[1].split(',').map(Number), u = pc.firstElementChild, mu = u && /matrix\(([^)]+)\)/.exec(u.getAttribute('transform') || '');
        const a = mu ? Math.abs(+mu[1].split(/[\s,]+/)[0]) || 0 : 0;
        if (v.length === 6 && v.every(Number.isFinite)) return [+org[0] + v[4] + side * (OH_GUARD[1][0] - 200) * a * v[0], +org[1] + v[5]];
      }
      return null;
    }
    const clock = svgEl('g', {}, group).animate([{ opacity: 1 }, { opacity: 1 }], { duration: duration * 1.3, fill: 'forwards' });
    const done = new Set();
    let alive = true, raf = 0, lastG = null, nG = 0;
    (function frame() {
      if (!alive) return;
      const t = +clock.currentTime || 0, f = t / duration;
      if (plan) {
        const s = ohSampleAt(plan, clamp(f, 0, 1));
        // the beam grows up with them, holds, and fades once they are along the sky
        const [b0, b1] = plan.beam;
        if (f >= b0 - 0.004 && !done.has('beam')) { done.add('beam'); beamG.setAttribute('opacity', '1'); }
        if (f >= b0 - 0.004 && f <= b1) setBeam(Math.min(plan.A.y, s.y - BW), plan.A.y + BW);
        else if (f > b1 && !done.has('beamFull')) { done.add('beamFull'); setBeam(plan.Bt.y - BW * 2, plan.A.y + BW); }
        if (f >= plan.line[0] + 0.02 && !done.has('beamOff')) { done.add('beamOff'); beamG.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, easing: 'ease-in', fill: 'forwards' }); }
        // the glyph line: a glyph every few steps, each popping up gold and staying
        const [l0, l1] = plan.line;
        if (f >= l0 && f <= l1 + 0.001) {
          if (!lastG || Math.hypot(s.x - lastG[0], s.y - lastG[1]) >= gsp) {
            lastG = [s.x, s.y];
            const x = s.x + ox, y = s.y + oy, el = pin(svgEl('g', {}, lineG)), d = ohGlyph(nG, 0, 0, gs);
            svgEl('circle', { r: px(gs * 1.9), fill: ohGlow(gdefs, OH_GOLD, [[0, 0.45], [0.6, 0.15], [1, 0]]) }, el);
            svgEl('path', { d, fill: 'none', stroke: OH_GOLD, 'stroke-width': px(6 * sc), opacity: 0.35, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, el);
            svgEl('path', { d, fill: 'none', stroke: '#fff2c0', 'stroke-width': px(2.2 * sc), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, el);
            el.style.transform = TF(x, y, 1);
            el.animate([{ transform: TF(x, y + 6 * sc, 0.2), opacity: 0 }, { transform: TF(x, y, 1.35), opacity: 1, offset: 0.4 }, { transform: TF(x, y, 1), opacity: 0.9 }], { duration: 520, easing: 'ease-out', fill: 'forwards' });
            nG++;
          }
        }
        // the gates: each shows as they come up to it and bursts as they pass through
        gates.forEach(({ g, el }) => {
          if (f >= g.f - 0.06 && !done.has('in' + g.k)) { done.add('in' + g.k); el.animate([{ transform: TF(g.x, g.y, 0.6), opacity: 0 }, { transform: TF(g.x, g.y, 1), opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'forwards' }); }
          if (f >= g.f && !done.has('out' + g.k)) {
            done.add('out' + g.k);
            el.animate([{ transform: TF(g.x, g.y, 1), opacity: 1 }, { transform: TF(g.x, g.y, 1.2), opacity: 1, offset: 0.25 }, { transform: TF(g.x, g.y, 1.9), opacity: 0 }], { duration: 520, easing: 'ease-out', fill: 'forwards' });
            const fl = pin(svgEl('circle', { r: 100, fill: ohGlow(defs, OH_GLOW[g.i]), opacity: 0 }, gateG));
            fl.animate([{ transform: TF(g.x, g.y, g.R / 100), opacity: 0.9 }, { transform: TF(g.x, g.y, g.R * 2.4 / 100), opacity: 0 }], { duration: 600, easing: 'ease-out', fill: 'forwards' });
          }
        });
        // the jet run: a contrail behind each guard, fading once the run is over
        const [j0, j1] = plan.jet;
        if (f >= j0 && f <= j1) {
          pieces.forEach((pc, n) => {
            const c = centre(pc, pieces.length > 1 ? (n ? 1 : -1) : 0) || [s.x, s.y], tr = trails[n], lp = tr.hist[tr.hist.length - 1];
            if (!lp || Math.hypot(c[0] - lp[0], c[1] - lp[1]) > 3) { tr.hist.push(c); if (tr.hist.length > 70) tr.hist.shift(); }
            if (tr.hist.length > 1) { tr.wide.setAttribute('d', ohLine(tr.hist)); tr.core.setAttribute('d', ohLine(tr.hist.slice(-28))); }
          });
        } else if (f > j1 && !done.has('trailsOff')) { done.add('trailsOff'); trailG.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1300, easing: 'ease-out', fill: 'forwards' }); }
      }
      raf = requestAnimationFrame(frame);
    })();
    return () => {
      alive = false; cancelAnimationFrame(raf);
      turning.forEach(a => { try { a.finish(); } catch (e) { /* gone */ } });
      // the flight overlay hides at contact, so the gates, the wreckage and the trails fade on a layer of their own
      const layer = svgEl('svg', { 'aria-hidden': 'true' });
      layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:6';
      stage.appendChild(layer); layer.appendChild(group);
      group.animate([{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }], { duration: 1200, fill: 'forwards' }).finished.then(() => layer.remove(), () => layer.remove());
      // the page, with the glyph line on it, stays up for the landing, which takes it over at contact; if no landing
      // does, it fades
      if (fly) {
        ohLand = fly;
        fly.timer = setTimeout(() => {
          if (ohLand !== fly) return;
          ohLand = null;
          ohShowArt(900);
          fly.page.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' }).finished.then(() => { fly.page.remove(); ohDrop(); }, () => { fly.page.remove(); ohDrop(); });
        }, 1500);
      }
    };
  }

  // ---------- landing ----------

  // Ohranger landing (robot units, the bay's 400 x 560 drawing, from contact; the page in screen pixels): the metal
  // cracks, gold light in every crack, out from the robot, and the plates, gears and bolts fall away, showing the
  // ancient stone under them; a stepped pyramid stacks up under the robot's feet, the lowest tier first, until it
  // stands on top; five officers march in to the foot of the page; the five stamps lift off the page, circle the
  // forearms and slam into the guards (each shape into both), and a sun crown of gold rays bursts out behind the
  // robot; the officers salute; a gold capstone drops onto the giant pyramid's open top, the glyphs flare and the
  // rays burst out of it, the final lock; the page goes out in gold light and the hangar comes back.
  const OHL = { crack: 100, crackMs: 1000, fall: 800, fallSpread: 1400, fallMs: 1100, tiers: 1900, tierMs: 460, march: 3200, marchMs: 1400,
    lift: 4300, liftGap: 90, orbit0: 5300, slam: 7000, lock: 7350, salute: 7750, capDrop: 8700, capHit: 9300, fadeFx: 10400, wash: 10600, washMs: 900, art: 11000, fade: 11500, fadeMs: 1000, end: 12700 };

  function ohLanding({ robot, part: flown }) {
    const L = OHL, anims = [], keep = a => { anims.push(a); return a; };
    const o = ms => clamp(ms / L.end, 0, 1);
    const { bay: owner } = bayBox(robot);
    ohLift(owner, robot);
    const part = robot.querySelector('[data-part-number="16"]') || flown;
    // visibility, not opacity: the install job puts the part's opacity back when it ends, which in the app is at contact
    if (part) part.style.visibility = 'hidden';
    const layer = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, robot);
    const rnd = ohRandom(1995);
    const m = robot.getScreenCTM ? robot.getScreenCTM() : null;
    const [vw, vh] = ohView(), mn = Math.min(vw, vh), sc = clamp(mn / 480, 0.75, 1.8);
    const S2 = (x, y) => m ? [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f] : [x, y];
    const fly = ohLand;
    if (fly) { clearTimeout(fly.timer); ohLand = null; }
    if (part) ohAfter(layer, L.lock, () => { part.style.visibility = ''; });
    const clock = keep(svgEl('g', {}, layer).animate([{ opacity: 1 }, { opacity: 1 }], { duration: L.end }));
    // the five shapes on each guard, top to bottom in the row's order, in the robot's own units so they sit on it
    OH_GUARD.forEach(([gx, gy]) => OH_ROW.forEach((i, j) => {
      const g = svgEl('g', { opacity: 0 }, layer);
      svgEl('path', { d: ohShapePath(OH_KIND[i], gx, gy - 22 + 11 * j, 4.6), fill: OH_TEAM[i], stroke: '#141826', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, g);
      keep(g.animate([{ opacity: 0 }, { opacity: 0, offset: o(L.lock) }, { opacity: 1, offset: o(L.lock + 1) }, { opacity: 1, offset: o(L.fadeFx) }, { opacity: 0, offset: o(L.fadeFx + 700) }, { opacity: 0 }], { duration: L.end, easing: 'linear', fill: 'both' }));
    }));

    // the page: the one from the flight (built afresh, already risen, if it has gone) and the effects in front
    let page = fly ? fly.page : null, pg = fly ? fly.pg : null, W = fly ? fly.W : null;
    // the key has left its socket for the rack: close the hole the page kept round it
    if (pg) pg.uncut();
    const front = m ? ohLayer(null) : null;
    if (m && !page) {
      page = ohLayer(4);
      if (page) {
        pg = ohPage(page, vw, vh);
        W = ohWorld(pg, pg.back, vw, vh);
        W.settle();
        keep(W.world.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, fill: 'forwards' }));
      }
    }
    let stop = null;
    if (W && front) {
      const fdefs = svgEl('defs', {}, front), offG = svgEl('g', {}, front), fx = svgEl('g', {}, front);
      const rb0 = robot.getBoundingClientRect ? robot.getBoundingClientRect() : { width: 300, height: 420 };
      const rh = rb0.height || 420, su = Math.hypot(m.a, m.b) || 1;
      const [rcx, rcy] = S2(200, 290), Gf = clamp(S2(200, 535)[1], vh * 0.3, vh - 10);

      // 13. the metal cracks, out from the robot, and falls away: gold in the cracks, then plate after plate drops,
      //     turning, with the gears and the bolts; the stone under it warms
      const live = W.plates.filter(p => p.g.style.display !== 'none');
      const dist = (x, y) => Math.hypot(x - rcx, y - rcy), dmax = Math.max(1, ...live.map(p => dist(p.cx, p.cy)));
      const fall = (node, x, y, t, k) => {
        const sx = x < rcx ? -1 : 1, dx = sx * (20 + rnd() * 70) * sc, dy = vh * (0.55 + rnd() * 0.45) + 80, rot = sx * (25 + rnd() * 75) * k;
        keep(node.animate([{ transform: 'translate(0px, 0px) rotate(0deg)', opacity: 1 }, { transform: 'translate(0px, 0px) rotate(0deg)', opacity: 1, offset: o(t) },
          { transform: `translate(${px(dx * 0.12)}px, ${px(-8 * sc)}px) rotate(${px(rot * 0.08)}deg)`, opacity: 1, offset: o(t + 180) },
          { transform: `translate(${px(dx)}px, ${px(dy)}px) rotate(${px(rot)}deg)`, opacity: 0, offset: o(t + L.fallMs) }, { transform: `translate(${px(dx)}px, ${px(dy)}px) rotate(${px(rot)}deg)`, opacity: 0 }],
        { duration: L.end, easing: 'ease-in', fill: 'both' }));
      };
      live.forEach(p => {
        const u = dist(p.cx, p.cy) / dmax, tc = L.crack + u * L.crackMs;
        keep(p.crack.animate([{ opacity: 0 }, { opacity: 0, offset: o(tc) }, { opacity: 1, offset: o(tc + 100) }, { opacity: 1 }], { duration: L.end, easing: 'linear', fill: 'both' }));
        fall(p.g, p.cx, p.cy, L.fall + u * L.fallSpread + rnd() * 150, 1);
      });
      W.gears.forEach(g => fall(g.g, g.x, g.y, L.fall + dist(g.x, g.y) / dmax * L.fallSpread + 120, 1.5));
      W.bolts.forEach(b => fall(b.g, b.x, b.y, L.fall + dist(b.x, b.y) / dmax * L.fallSpread, 3));
      keep(W.warm.animate([{ opacity: 0.6 }, { opacity: 0.6, offset: o(L.fall) }, { opacity: 1, offset: o(L.fall + L.fallSpread + 600) }, { opacity: 1 }], { duration: L.end, easing: 'linear', fill: 'both' }));

      // 14. the pyramid builds under the robot: stone tiers like the key's, a gold edge on each, the top one under its
      //     feet; they stack up from the lowest, each rising from behind the one below it
      const th = clamp(26 * su, 16, 46), tg = th * 0.3, hw0 = Math.abs(S2(296, 535)[0] - S2(104, 535)[0]) / 2;
      const tiers = [];
      for (let k = 0; k < 8; k++) {
        const y0 = Gf + k * (th + tg);
        if (y0 > vh + pg.m) break;
        const ht = hw0 + k * (th + tg) * 0.9;
        tiers.push({ k, y0, y1: y0 + th, ht, hb: ht + th * 0.55 });
      }
      const nearG = svgEl('g', {}, W.extra), nearF = ohLinear(pg.defs, [[0, '#dcc08a'], [0.55, '#bd9a62'], [1, '#8a6b45']], 0, 0, 0, 1);
      tiers.forEach(t => {
        const g = pin(svgEl('g', { opacity: 0 }, nearG));
        svgEl('path', { d: ohPoly([[rcx - t.ht, t.y0], [rcx + t.ht, t.y0], [rcx + t.hb, t.y1], [rcx - t.hb, t.y1]]), fill: nearF, stroke: OH_STONE_LN, 'stroke-width': 2, 'stroke-linejoin': 'round' }, g);
        let carv = '';
        const gsz = th * 0.28, step = th * 1.05;
        for (let x = -t.ht + step * 0.6; x < t.ht - step * 0.4; x += step) carv += ohGlyph(Math.round((x + t.ht) / step) + t.k * 3, rcx + x, (t.y0 + t.y1) / 2, gsz) + ' ';
        svgEl('path', { d: carv, fill: 'none', stroke: '#6e5232', 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
        svgEl('path', { d: ohPoly([[rcx, t.y0], [rcx + t.ht, t.y0], [rcx + t.hb, t.y1], [rcx, t.y1]]), fill: '#2a1808', opacity: 0.2 }, g);
        svgEl('path', { d: `M${px(rcx - t.ht)} ${px(t.y0 + 1)} H${px(rcx + t.ht)}`, fill: 'none', stroke: OH_GOLD, 'stroke-width': px(clamp(3 * sc, 2, 5)), 'stroke-linecap': 'round' }, g);
        t.g = g;
      });
      let ts = L.tiers;
      tiers.slice().reverse().forEach((t, n) => {
        const from = n === 0 ? Math.max(th + tg, vh + pg.m - t.y0 + 10) : (th + tg) * 1.05;
        keep(t.g.animate([{ transform: `translate(0px, ${px(from)}px)`, opacity: 0 }, { transform: `translate(0px, ${px(from)}px)`, opacity: 0, offset: o(ts) }, { transform: `translate(0px, ${px(from)}px)`, opacity: 1, offset: o(ts + 1) },
          { transform: 'translate(0px, -5px)', opacity: 1, offset: o(ts + L.tierMs * 0.75) }, { transform: 'translate(0px, 0px)', opacity: 1, offset: o(ts + L.tierMs) }, { transform: 'translate(0px, 0px)', opacity: 1 }],
        { duration: L.end, easing: 'cubic-bezier(.3,0,.4,1)', fill: 'both' }));
        [-1, 1].forEach(sd => ohPuff(fx, fdefs, rcx + sd * t.ht, t.y0 + 4, th * 1.6, ts + L.tierMs * 0.8, keep, rnd, { n: 4, ms: 700 }));
        ts += L.tierMs * 0.55 + 380 * Math.pow(0.78, n);
      });
      ohShake([owner && owner.style ? owner : null], ts - 200, 380, 4 * sc, keep, 41);

      // 17. five officers march in from the sides to the foot of the page, the red one up the middle, and salute
      // the row stands beside the robot where there is room for it (left first), clear of its feet and of the steps
      // under it; under the robot only where neither side has room
      const Hs = clamp(rh * 0.2, 46, 130), os = Hs / 100, foot = vh - Math.max(6, vh * 0.012), sp = Math.min(Hs * 0.62, (vw - 24) / 5.4), half = sp * 2.5 + 12;
      const rL = rb0.left != null ? rb0.left : rcx - 150, rR = rb0.right != null ? rb0.right : rcx + 150;
      const cxr = rL - 8 >= 2 * half ? Math.max(half, rL - 8 - half) : vw - rR - 8 >= 2 * half ? Math.min(vw - half, rR + 8 + half) : clamp(rcx, half, vw - half);
      OH_ROW.forEach((i, j) => {
        const x = cxr + (j - 2) * sp, off = ohOfficer(offG, i, os), g = pin(off.g), t0 = L.march + [80, 260, 520, 300, 120][j];
        const x0 = j < 2 ? -Hs * 0.6 - (1 - j) * sp : j > 2 ? vw + Hs * 0.6 + (j - 3) * sp : x, y0 = j === 2 ? foot + Hs * 1.1 : foot;
        const fr = [{ transform: TF(x0, y0), offset: 0 }, { transform: TF(x0, y0), offset: o(t0) }];
        for (let n = 1; n <= 8; n++) { const u = n / 8; fr.push({ transform: TF(x0 + (x - x0) * u, y0 + (foot - y0) * u - (n % 2 ? 3 * os : 0)), offset: o(t0 + L.marchMs * u) }); }
        fr.push({ transform: TF(x, foot) });
        keep(g.animate(fr, { duration: L.end, easing: 'linear', fill: 'both' }));
        const ts2 = L.salute + j * 45;
        keep(off.up.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(0deg)', offset: o(ts2) }, { transform: 'rotate(115deg)', offset: o(ts2 + 260) }, { transform: 'rotate(115deg)' }], { duration: L.end, easing: 'ease-out', fill: 'both' }));
        keep(off.fore.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(0deg)', offset: o(ts2 + 60) }, { transform: 'rotate(117deg)', offset: o(ts2 + 300) }, { transform: 'rotate(117deg)' }], { duration: L.end, easing: 'ease-out', fill: 'both' }));
      });

      // 16. the five stamps lift off the page, circle the forearms and slam into the guards, each shape into both
      const [Ox, Oy] = S2(200, 266), orx = Math.abs(S2(340, 266)[0] - S2(60, 266)[0]) / 2, ory = orx * 0.3;
      const gL = S2(...OH_GUARD[0]), gR = S2(...OH_GUARD[1]), shR = clamp(su * 15, 10, 30), om = Math.PI * 2 * 1.3 / (L.slam - L.orbit0);
      const flyers = W.stamps.map(st => {
        const mk = () => { const g = svgEl('g', { opacity: 0 }, fx); ohShape(g, fdefs, st.i, shR, 2); return g; };
        const t0 = L.lift + st.j * L.liftGap;
        keep(st.g.animate([{ opacity: 1 }, { opacity: 1, offset: o(t0) }, { opacity: 0, offset: o(t0 + 160) }, { opacity: 0 }], { duration: L.end, easing: 'linear', fill: 'both' }));
        return { st, t0, a: mk(), b: mk(), th0: -Math.PI / 2 + (st.j - 2) * Math.PI * 2 / 5 };
      });
      const orbitAt = (th, u) => [Ox + Math.cos(th) * orx * (1 - 0.2 * u), Oy + Math.sin(th) * ory * (1 - 0.2 * u)];
      const place = (el, x, y, s, r, op) => { el.setAttribute('transform', `translate(${px(x)} ${px(y)}) rotate(${px(r)}) scale(${s.toFixed(3)})`); el.setAttribute('opacity', px(op)); };
      stop = ohDrive(layer, clock, t => {
        flyers.forEach(f => {
          const { st, a, b } = f;
          if (t < f.t0 || t >= L.lock) { a.setAttribute('opacity', '0'); b.setAttribute('opacity', '0'); return; }
          if (t < L.orbit0) {
            const u = ease((t - f.t0) / (L.orbit0 - f.t0)), [ex, ey] = orbitAt(f.th0, 0);
            place(a, st.x + (ex - st.x) * u, st.y + (ey - st.y) * u - Math.sin(u * Math.PI) * vh * 0.08, st.r / shR + (1 - st.r / shR) * u, u * 360, 1);
          } else if (t < L.slam) {
            const u = (t - L.orbit0) / (L.slam - L.orbit0), th = f.th0 + om * (t - L.orbit0), [x, y] = orbitAt(th, u), back = (1 - Math.sin(th)) / 2;
            place(a, x, y, 1 - 0.22 * back, 0, 1 - 0.3 * back);
          } else {
            const u = easeIn((t - L.slam) / (L.lock - L.slam)), th = f.th0 + om * (L.slam - L.orbit0), [x, y] = orbitAt(th, 1);
            place(a, x + (gL[0] - x) * u, y + (gL[1] - y) * u, 1 - 0.6 * u, 0, 1);
            place(b, x + (gR[0] - x) * u, y + (gR[1] - y) * u, 1 - 0.6 * u, 0, 1);
          }
        });
      });
      // the lock: a flash on both guards, sparks in the five colours, a jolt
      [gL, gR].forEach(([x, y]) => {
        const fl = pin(svgEl('circle', { r: 100, fill: ohGlow(fdefs, OH_GOLD_LT), opacity: 0 }, fx));
        keep(fl.animate([{ transform: TF(x, y, 0.2), opacity: 1 }, { transform: TF(x, y, Math.max(0.8, shR * 4 / 100)), opacity: 0 }], { duration: 700, delay: L.lock, easing: 'ease-out', fill: 'forwards' }));
        ohSparks(fx, x, y, shR * 3, L.lock, keep, rnd, OH_GLOW, 10, 2.6 * sc);
      });
      ohShake([owner && owner.style ? owner : null], L.lock, 420, 6 * sc, keep, 43);

      // 15. the sun crown: a fan of gold rays bursts out behind the robot at the lock and turns slowly
      const [ccx, ccy] = S2(200, 250), CL = clamp(rh * 1.05, 180, Math.max(vw, vh) * 0.95), crown = pin(svgEl('g', { opacity: 0 }, W.extra));
      const crownF = ohRadial(pg.defs, 0, 0, CL, [[0, OH_GOLD_LT, 0.95], [0.3, OH_GOLD, 0.6], [1, OH_GOLD, 0]]);
      svgEl('circle', { r: px(CL * 0.35), fill: ohGlow(pg.defs, OH_GOLD_LT, [[0, 0.8], [0.5, 0.3], [1, 0]]) }, crown);
      let wedges = '';
      for (let k = 0; k < 20; k++) { const a = k * Math.PI / 10, h = Math.PI / 20 * (k % 2 ? 0.35 : 0.55); wedges += ohPoly([[0, 0], [Math.cos(a - h) * CL, Math.sin(a - h) * CL], [Math.cos(a + h) * CL, Math.sin(a + h) * CL]]) + ' '; }
      svgEl('path', { d: wedges, fill: crownF }, crown);
      keep(crown.animate([{ transform: TF(ccx, ccy, 0.2, 0), opacity: 0 }, { transform: TF(ccx, ccy, 0.2, 0), opacity: 0, offset: o(L.lock) }, { transform: TF(ccx, ccy, 1.12, 6), opacity: 1, offset: o(L.lock + 380) },
        { transform: TF(ccx, ccy, 1, 10), opacity: 0.85, offset: o(L.lock + 750) }, { transform: TF(ccx, ccy, 1, 30), opacity: 0.85, offset: o(L.wash) }, { transform: TF(ccx, ccy, 1.05, 36), opacity: 0 }],
      { duration: L.end, easing: 'ease-out', fill: 'both' }));

      // 18. the capstone: gold, dropping out of the sky onto the giant pyramid's open top, the final lock; the glyphs
      //     flare, the rays burst out of it and the page jolts
      const cap = pin(svgEl('g', { opacity: 0 }, W.extra)), capIn = svgEl('g', { transform: `scale(${W.G.toFixed(4)})` }, cap), drop = W.PT + 30 * W.G + pg.m;
      svgEl('circle', { cx: 0, cy: 13, r: 34, fill: ohGlow(pg.defs, OH_GOLD_LT, [[0, 0.8], [0.4, 0.3], [1, 0]]) }, capIn);
      svgEl('path', { d: OH_APEX_D, fill: ohLinear(pg.defs, [[0, '#fff3c4'], [0.5, OH_GOLD], [1, OH_GOLD_DK]], 0, 0, 1, 1), stroke: '#6a4508', 'stroke-width': 2, 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke' }, capIn);
      svgEl('path', { d: 'M0 0 L20 20 H0 Z', fill: '#5a3a08', opacity: 0.25 }, capIn);
      svgEl('path', { d: 'M0 6 L-4 14 H4 Z M-12 18 H12', fill: 'none', stroke: '#fff7d8', 'stroke-width': 1.4, 'vector-effect': 'non-scaling-stroke', 'stroke-linejoin': 'round' }, capIn);
      const [PX, PT] = [W.PX, W.PT];
      keep(cap.animate([{ transform: TF(PX, PT - drop), opacity: 0 }, { transform: TF(PX, PT - drop), opacity: 0, offset: o(L.capDrop) }, { transform: TF(PX, PT - drop * 0.9), opacity: 1, offset: o(L.capDrop + 80), easing: 'cubic-bezier(.5,0,1,1)' },
        { transform: TF(PX, PT), opacity: 1, offset: o(L.capHit) }, { transform: TF(PX, PT - 6 * sc), opacity: 1, offset: o(L.capHit + 120) }, { transform: TF(PX, PT), opacity: 1, offset: o(L.capHit + 260) }, { transform: TF(PX, PT), opacity: 1 }],
      { duration: L.end, easing: 'ease-out', fill: 'both' }));
      keep(W.topGlow.animate([{ opacity: 0.85 }, { opacity: 0.85, offset: o(L.capHit) }, { opacity: 0, offset: o(L.capHit + 1) }, { opacity: 0 }], { duration: L.end, easing: 'linear', fill: 'both' }));
      W.glyphs.forEach(gq => keep(gq.lit.animate([{ opacity: 0.55 }, { opacity: 0.55, offset: o(L.capHit) }, { opacity: 1, offset: o(L.capHit + 120) }, { opacity: 0.85 }], { duration: L.end, easing: 'linear', fill: 'both' })));
      const [rx, ry] = [PX, PT + 4 * W.G], burst = svgEl('g', {}, W.extra), RL = Math.hypot(vw, vh) * 1.2;
      OH_RAYS.forEach((b, k) => {
        const ray = around(ohRay(burst, pg.defs, rx, ry, RL, 2.6), rx, ry);
        keep(ray.animate([{ transform: `rotate(${b}deg) scale(0, 1)`, opacity: 0 }, { transform: `rotate(${b}deg) scale(0, 1)`, opacity: 0, offset: o(L.capHit + k * 30) }, { transform: `rotate(${b}deg) scale(1, 1)`, opacity: 1, offset: o(L.capHit + k * 30 + 350) },
          { transform: `rotate(${b}deg) scale(1, 1)`, opacity: 0.85, offset: o(L.wash) }, { transform: `rotate(${b}deg) scale(1, 1)`, opacity: 0 }], { duration: L.end, easing: 'ease-out', fill: 'both' }));
      });
      const capF = pin(svgEl('circle', { r: 100, fill: ohGlow(fdefs, OH_GOLD_LT), opacity: 0 }, fx));
      keep(capF.animate([{ transform: TF(PX, PT + 10 * W.G, 0.3), opacity: 1 }, { transform: TF(PX, PT + 10 * W.G, 3 * sc), opacity: 0 }], { duration: 900, delay: L.capHit, easing: 'ease-out', fill: 'forwards' }));
      ohSparks(fx, PX, PT + 10 * W.G, 120 * sc, L.capHit, keep, rnd, [OH_GOLD_LT, OH_GOLD, '#ffffff'], 16, 3 * sc);
      ohShake([pg.back, owner && owner.style ? owner : null], L.capHit, 520, 10 * sc, keep, 47);
      keep(fx.animate([{ opacity: 1 }, { opacity: 1, offset: o(L.fadeFx) }, { opacity: 0, offset: o(L.fadeFx + 600) }, { opacity: 0 }], { duration: L.end, fill: 'both' }));
      keep(offG.animate([{ opacity: 1 }, { opacity: 1, offset: o(L.fadeFx) }, { opacity: 0, offset: o(L.fadeFx + 700) }, { opacity: 0 }], { duration: L.end, fill: 'both' }));

      // the page goes out in gold: light floods out from the capstone over the whole page, then the page fades and the
      // hangar comes back into the bay
      const wash = pin(svgEl('circle', { r: 100, fill: ohGlow(pg.defs, OH_GOLD_LT, [[0, 1], [0.6, 0.85], [1, 0]]), opacity: 0 }, W.extra)), wr = Math.hypot(vw, vh) * 1.6 / 100;
      keep(wash.animate([{ transform: TF(PX, PT + 10 * W.G, 0.1), opacity: 0 }, { transform: TF(PX, PT + 10 * W.G, 0.1), opacity: 0, offset: o(L.wash) }, { transform: TF(PX, PT + 10 * W.G, wr), opacity: 0.9, offset: o(L.wash + L.washMs) }, { transform: TF(PX, PT + 10 * W.G, wr), opacity: 0.9 }],
        { duration: L.end, easing: 'ease-in', fill: 'both' }));
      keep(page.animate([{ opacity: 1 }, { opacity: 1, offset: o(L.fade) }, { opacity: 0, offset: o(L.fade + L.fadeMs) }, { opacity: 0 }], { duration: L.end, easing: 'linear', fill: 'both' }));
      ohAfter(layer, L.art, () => ohShowArt(L.end - L.art));
    } else {
      if (page) page.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' });
      ohAfter(layer, L.art, () => ohShowArt(L.end - L.art));
    }
    return Promise.allSettled(anims.map(x => x.finished)).then(() => {
      if (stop) stop();
      if (part) part.style.visibility = '';
      layer.remove();
      ohDrop();
      if (page) page.remove();
      if (front) front.remove();
    });
  }

  // click: the machine takes the page, the base alarm, the pyramid rises, the glyphs wake, the gold pours, the five
  // shapes stamp and the rays sweep; flight: up the apex beam, the glyph trail, the gear field, the shape gates and
  // the jet run; landing: the plates crack off, the pyramid builds under the robot, the sun crown, the shapes orbit and
  // lock, the officers salute and the capstone seals it
  themes.ohranger = { charge: ohClick, flight: { duration: OH_FLY.duration, cue: ohCue, route: ohRoute, easing: 'linear', wake: false, trail: ohTrail, land: ohLanding } };
})(typeof window !== 'undefined' ? window : globalThis);
