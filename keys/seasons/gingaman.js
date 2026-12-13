// Gingaman (1998), a new key (Axel, 2026-12-12: 17 of 18 picks, all but the galaxy through the leaves; 2026-12-13:
// more star beasts and the click's sword circle through the flight and landing). Premise only:
// the warriors of a forest hidden from the world, each with a star beast, fight space pirates with a power that comes
// from the Earth; five members, red, green, blue, yellow and pink (lion, falcon, gorilla, wolf, wildcat), with fire,
// wind, water, thunder and flowers. The one idea through the whole moment: the hidden forest's giant old trees. The
// page becomes the forest, the bay a clearing in it, and the key's antlers are the forest's own.
// Click: a curtain of mist and hanging vines covers the page and parts in the middle; giant trunks rise from the bottom
// edge and leaves close over the top; the key's antlers grow out across the page as a gold tree crown and bud leaves;
// dusk falls and five pairs of eyes open in the trees, the star beasts' outlines round them; the five elements sweep
// in, each from its own edge, and light a mark; five swords plunge into the ground round the key, each blade lit by its
// element, and a ring of light joins them.
// Flight: the green falcon swoops down and takes the collar; it weaves between the trunks with branches rushing past at
// different depths, leaves swirling round it in a gust; it skims a forest river, throwing up spray; it climbs drawing
// one of the key's antlers in the air, flowers blooming along the line; and it bursts out through a veil of mist into
// the clearing. All the way the other four star beasts run along the ground below it, and the five swords from the
// click fly after the beasts, each sword chasing its own beast (2026-12-13 picks): a sword circle opens at every turn
// and the part goes through it, and runes light up in the bark of each trunk as the part passes.
// Each beast in the flight (2026-12-13, second round): runs in its own gait (the lion bounds, the gorilla rocks along
// on its knuckles, the wolf stretches into long strides, the wildcat darts and pauses); logs drop and roots heave up
// just ahead and each beast knocks its own out of the way; at each low sword circle the beasts leap through it in
// turn, and one sends its element through it (fire, thunder, water, petals); at the river the lion swims, the gorilla
// wades, the wolf bounds through the shallows and the wildcat hops across stepping stones; three climb the antler's
// tines as it blooms and perch at the tips, the lion takes the top and breathes fire; then all leap into the mist.
// Landing: a great tree grows up behind the robot, its roots spreading over the floor and its branches out to the
// sides; the click's sword circle opens on the floor round the robot's feet and the five swords drop into its points;
// the beasts rise out of the circle in pillars of light, each in front of its sword (the falcon flies down to hover
// over its own), and send their element up to the neck; a wreath of vines and leaves wraps the neck, runes ring it and
// close in, and it hardens into the metal collar; the beasts face the robot and roar together, then leap up to the
// branches; the tree goes through spring, summer, autumn and winter and turns green again; then the circle stands up
// as a great seal with a pentagram, runes and the five swords, covers the page, and closes into the collar as the
// forest hides.
// Registers its theme in SentaiKeyTurnKit.themes; keys/key-turn.js plays it (see docs/DESIGN.md, "Part install").
(function (root) {
  'use strict';
  const { themes, svgEl, randomId, bayBox, pageLayer, mix } = root.SentaiKeyTurnKit;

  // red, green, blue, yellow, pink: lion, falcon, gorilla, wolf, wildcat; fire, wind, water, thunder, flowers
  const GM_TEAM = ['#d8342c', '#2f9e4a', '#2f6fd6', '#f2c230', '#f06aa8'];
  const GM_LIGHT = ['#ffa08c', '#a8f0b4', '#a8ccff', '#ffe58a', '#ffbcdc'];
  // where each member stands in a row, left to right: green, blue, red, yellow, pink (red in the middle); the key's
  // five marks go in this order
  const GM_ROW = [1, 2, 0, 3, 4];
  const GM_GREEN = '#286A4E', GM_GOLD = '#EDBC74', GM_GOLD_LT = '#fff0c8', GM_MIST = '#e4efe7';
  const GM_LEAF = ['#123620', '#1a4a2b', '#235e35', '#2f7440', '#3f8a4c'];
  const GM_BARK = '#2b1e15', GM_BARK_LT = '#5a4030', GM_NIGHT = '#06120c';
  const GM_SOCKET = [120, 218];
  const GM_MARKS = [76, 98, 120, 142, 164].map(x => [x, 186]);
  // the antlers' tips on the key (key units): the two beams' tips and the two outer tines, with the way each points
  const GM_TIPS = [[74, 76, -2.05], [58, 106, -2.75], [166, 76, -1.09], [182, 106, -0.39]];
  // the collar, robot units, and the neck's middle
  const GM_COLLAR = [[168, 100], [232, 100], [240, 124], [160, 124]];
  const GM_NECK = [200, 112];


  const px = v => (+v).toFixed(1);
  const pin = node => { node.style.transformBox = 'view-box'; node.style.transformOrigin = '0px 0px'; return node; };
  const around = (node, x, y) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = `${px(x)}px ${px(y)}px`; return node; };
  const TF = (x, y, s = 1, r = 0, sy = Math.abs(s)) => `translate(${px(x)}px, ${px(y)}px) rotate(${px(r)}deg) scale(${(+s).toFixed(3)}, ${(+sy).toFixed(3)})`;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = u => { u = clamp(u, 0, 1); return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; };
  function gmRandom(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  // a soft fill for glows: a radial fade to clear, in place of a blur filter
  function gmGlow(defs, colour, stops) {
    const id = randomId('gm-glow-'), g = svgEl('radialGradient', { id }, defs);
    (stops || [[0, 1], [0.45, 0.7], [0.75, 0.25], [1, 0]]).forEach(([off, op]) => svgEl('stop', { offset: off, 'stop-color': colour, 'stop-opacity': op }, g));
    return `url(#${id})`;
  }
  function gmLinear(defs, stops, x1, y1, x2, y2) {
    const id = randomId('gm-lin-'), g = svgEl('linearGradient', { id, x1, y1, x2, y2 }, defs);
    stops.forEach(([off, c, op]) => svgEl('stop', { offset: off, 'stop-color': c, 'stop-opacity': op == null ? 1 : op }, g));
    return `url(#${id})`;
  }
  function gmLayer(z) { const p = pageLayer(); if (p && z != null) p.style.zIndex = String(z); return p; }
  const gmView = () => [typeof innerWidth === 'number' ? innerWidth : 800, typeof innerHeight === 'number' ? innerHeight : 600];
  // a path's points mapped through f: every command (absolute or relative M L H V Q C S T Z) is tracked from the
  // current point and written back absolute, H and V as L, so no coordinate is left in the path's own units
  function gmMapPath(d, f) {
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
  const gmPoly = pts => 'M' + pts.map(([x, y]) => `${px(x)} ${px(y)}`).join(' L') + ' Z';
  const gmLine = pts => 'M' + pts.map(([x, y]) => `${px(x)} ${px(y)}`).join(' L');
  // an n-pointed star round cx cy, its first point straight up


  // The page: a layer at z-index 4, above the bench and the bay but under the flying part (its overlay is at 5).
  // Everything on it sits in one group behind a clip path, an outline of the window with holes cut (even-odd) where
  // the key shows through.
  function gmPage(page, vw, vh) {
    const defs = svgEl('defs', {}, page), id = randomId('gm-page-'), m = 60;
    const outer = `M${-m} ${-m} H${px(vw + m)} V${px(vh + m)} H${-m} Z`, holes = [];
    const cut = svgEl('path', { d: outer, 'clip-rule': 'evenodd' }, svgEl('clipPath', { id, clipPathUnits: 'userSpaceOnUse' }, defs));
    const back = svgEl('g', { 'clip-path': `url(#${id})` }, page);
    return { page, defs, back, m, cut(d) { holes.push(d); cut.setAttribute('d', outer + ' ' + holes.join(' ')); }, uncut() { holes.length = 0; cut.setAttribute('d', outer); } };
  }
  // While the page is up, the bay is lifted above it (z-index 5 against the page's 4) and the hangar drawn behind the
  // robot is hidden, so the robot stands in the forest, not in a box. Put back as the page fades
  // (the hangar fades in), or after four minutes.
  let gmLifted = null;
  function gmLift(bay, robot) {
    if (!bay || !bay.style) return;
    if (!gmLifted || gmLifted.bay !== bay) {
      gmDrop();
      gmLifted = { bay, position: bay.style.position, zIndex: bay.style.zIndex, art: [] };
      bay.style.position = 'relative'; bay.style.zIndex = '5';
    }
    let own = robot;
    while (own && own.parentNode && own.parentNode !== bay) own = own.parentNode;
    if (own && own.parentNode === bay && !gmLifted.art.length) {
      for (let n = bay.firstElementChild; n && n !== own; n = n.nextElementSibling) {
        if (!n.style || n.tagName === 'defs' || n.tagName === 'title') continue;
        gmLifted.art.push({ n, v: n.style.visibility });
        n.style.visibility = 'hidden';
      }
    }
    clearTimeout(gmLifted.timer);
    gmLifted.timer = setTimeout(gmDrop, 240000);
  }
  function gmShowArt(ms) {
    const l = gmLifted;
    if (!l) return;
    l.art.forEach(({ n, v }) => {
      n.style.visibility = v;
      if (ms && n.animate) n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, easing: 'ease-in-out' });
    });
    l.art = [];
  }
  function gmDrop() {
    const l = gmLifted;
    if (!l) return;
    gmShowArt(0);
    gmLifted = null; clearTimeout(l.timer);
    l.bay.style.position = l.position; l.bay.style.zIndex = l.zIndex;
  }
  function gmFindBay() {
    const doc = root.document, robot = doc && doc.querySelector ? doc.querySelector('svg[data-era] svg[data-robot]') : null;
    const bay = robot && robot.ownerSVGElement;
    return bay && bay.style ? { bay, robot } : null;
  }
  // run fn after ms of animation time (an animation, not a timer, so it keeps step when the preview slows things down)
  function gmAfter(parent, ms, fn) {
    const tick = svgEl('g', {}, parent);
    const a = tick.animate([{ opacity: 1 }, { opacity: 1 }], { duration: Math.max(1, ms) });
    a.finished.then(() => { tick.remove(); fn(); }, () => tick.remove());
    return a;
  }
  // sparks out of x y, n of them, about d far
  function gmSparks(parent, x, y, d, t, keep, rnd, colours, n = 10, r = 2.6) {
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2 + rnd() * 0.4, dd = d * (0.6 + rnd() * 0.5), sp = pin(svgEl('circle', { r: px(r), fill: colours[k % colours.length], opacity: 0 }, parent));
      keep(sp.animate([{ transform: TF(x, y, 1), opacity: 1 }, { transform: TF(x + Math.cos(a) * dd, y + Math.sin(a) * dd, 0.4), opacity: 0 }], { duration: 650, delay: t + rnd() * 40, easing: 'ease-out', fill: 'forwards' }));
    }
  }

  // a star beast's element let out from x y along ux uy: fire from the lion, water from the gorilla, thunder from the
  // wolf, petals from the wildcat; k scales it
  function gmElement(parent, kind, x, y, ux, uy, s, rnd, k = 1) {
    const L = Math.hypot(ux, uy) || 1, nx = -uy / L, ny = ux / L;
    ux /= L; uy /= L;
    const go = (el, kf, d, delay) => el.animate(kf, { duration: d, delay: delay || 0, easing: 'ease-out', fill: 'both' }).finished.then(() => el.remove(), () => {});
    if (kind === 'thunder') {
      [-0.35, 0.3].forEach((sp, b) => {
        const len = (110 + rnd() * 40) * s * k, ax = ux + nx * sp, ay = uy + ny * sp, pts = [[x, y]];
        for (let q = 1; q <= 6; q++) { const d = len * q / 6, off = q < 6 ? (rnd() - 0.5) * 24 * s * k : 0; pts.push([x + ax * d + nx * off, y + ay * d + ny * off]); }
        const d = 'M' + pts.map(p => `${px(p[0])} ${px(p[1])}`).join(' L'), bg = svgEl('g', { opacity: 0 }, parent);
        svgEl('path', { d, fill: 'none', stroke: GM_TEAM[3], 'stroke-width': px(8 * s * k), 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: 0.45 }, bg);
        svgEl('path', { d, fill: 'none', stroke: '#fffbe0', 'stroke-width': px(2.4 * s * k), 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, bg);
        go(bg, [{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 0.2, offset: 0.3 }, { opacity: 1, offset: 0.45 }, { opacity: 0 }], 520 + b * 60, b * 50);
      });
      gmSparks(parent, x + ux * 40 * s * k, y + uy * 40 * s * k, 30 * s * k, 0, a => a, rnd, ['#fffbe0', GM_TEAM[3], '#ffffff'], 8, 2 * s);
      return;
    }
    const cols = { fire: ['#fff2b0', '#ffc04a', '#ff7a2a', '#d8342c'], water: ['#ffffff', '#d8f0ff', '#8fd4ff', GM_TEAM[2]], petals: ['#ffd0e6', GM_TEAM[4], '#ffffff', '#ffbcdc'] }[kind];
    const n = Math.round(13 * k);
    for (let q = 0; q < n; q++) {
      const sp = (rnd() - 0.5) * 0.9, ax = ux + nx * sp, ay = uy + ny * sp, d = (60 + rnd() * 80) * s * k, c = cols[q % cols.length], dl = rnd() * 140;
      if (kind === 'fire') {
        const el = pin(svgEl('circle', { r: px((3 + rnd() * 3) * s * k), fill: c }, parent));
        go(el, [{ transform: TF(x, y, 0.5), opacity: 1 }, { transform: TF(x + ax * d * 0.6, y + ay * d * 0.6 - 6 * s, 1.5), opacity: 0.95, offset: 0.45 }, { transform: TF(x + ax * d, y + ay * d - 22 * s, 0.4), opacity: 0 }], 520 + rnd() * 260, dl);
      } else if (kind === 'water') {
        const el = pin(svgEl('circle', { r: px((2 + rnd() * 2.2) * s * k), fill: c }, parent)), up = (18 + rnd() * 26) * s * k;
        go(el, [{ transform: TF(x, y, 1), opacity: 1 }, { transform: TF(x + ax * d * 0.55, y + ay * d * 0.55 - up, 1), opacity: 1, offset: 0.5 }, { transform: TF(x + ax * d, y + ay * d + 18 * s, 0.6), opacity: 0 }], 620 + rnd() * 240, dl);
      } else {
        const el = pin(svgEl('path', { d: gmLeafD(5.5 * s * k), fill: c, stroke: '#c0507e', 'stroke-width': 0.5 }, parent)), r0 = rnd() * 360, sw = (rnd() - 0.5) * 50 * s;
        go(el, [{ transform: TF(x, y, 0.6, r0), opacity: 1 }, { transform: TF(x + ax * d * 0.6, y + ay * d * 0.6, 1, r0 + 180), opacity: 1, offset: 0.5 }, { transform: TF(x + ax * d + nx * sw, y + ay * d + 30 * s, 0.8, r0 + 400), opacity: 0 }], 1000 + rnd() * 300, dl);
      }
    }
  }

  const gmRect = (x, y, w, h) => `M${px(x)} ${px(y)} h${px(w)} v${px(h)} h${px(-w)} Z`;
  // ---------- small helpers ----------

  // keyframes on a timeline E long from [ms, props] pairs, offsets kept in order, held at both ends
  function gmKF(E, pairs) {
    const out = [Object.assign({}, pairs[0][1], { offset: 0 })];
    let last = 0;
    pairs.forEach(([t, k]) => { last = clamp(t / E, last, 1); out.push(Object.assign({}, k, { offset: last })); });
    out.push(Object.assign({}, pairs[pairs.length - 1][1], { offset: 1 }));
    out.forEach(k => { if (k.easing == null) delete k.easing; });
    return out;
  }
  const STEP = 'steps(1, end)';
  const intersects = (a, b, m = 0) => a.x0 < b.x1 + m && a.x1 > b.x0 - m && a.y0 < b.y1 + m && a.y1 > b.y0 - m;
  const R = (x0, y0, x1, y1) => ({ x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 });
  const fromBox = b => R(b.left, b.top, b.left + b.width, b.top + b.height);
  // the biggest of the four bands round the obstacle o inside the box b (above, below, left or right of it)
  function gmFree(b, o) {
    if (!o) return b;
    const c = [R(b.x0, b.y0, b.x1, Math.min(b.y1, o.y0)), R(b.x0, Math.max(b.y0, o.y1), b.x1, b.y1),
      R(b.x0, b.y0, Math.min(b.x1, o.x0), b.y1), R(Math.max(b.x0, o.x1), b.y0, b.x1, b.y1)].filter(r => r.w > 0 && r.h > 0);
    c.sort((p, q) => Math.min(q.w, q.h * 1.6) * q.h - Math.min(p.w, p.h * 1.6) * p.h);
    return c[0] || b;
  }
  // The space the part can fly in, in stage pixels: the window, cut down to every box round the stage that clips
  // what spills out of it (the app's console screen does)
  function gmFlySpace(stage, r) {
    const [vw, vh] = gmView();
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
  function gmSampleAt(plan, f) {
    const S = plan.samples;
    let lo = 0, hi = S.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (S[mid].t <= f) lo = mid; else hi = mid; }
    const a = S[lo], b = S[hi], q = clamp((f - a.t) / ((b.t - a.t) || 1), 0, 1);
    return { x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q };
  }

  // ---------- drawing ----------

  // a cluster of leaves round cx cy, about r across: overlapping round clumps, dark underneath and lit on top
  function gmCluster(parent, cx, cy, r, rnd, cols) {
    const g = svgEl('g', {}, parent), c = cols || GM_LEAF;
    const n = 5 + Math.floor(rnd() * 3);
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2 + rnd(), d = r * (0.25 + rnd() * 0.35), rr = r * (0.38 + rnd() * 0.2);
      svgEl('circle', { cx: px(cx + Math.cos(a) * d), cy: px(cy + Math.sin(a) * d * 0.7 + r * 0.08), r: px(rr), fill: c[Math.min(c.length - 1, 1 + Math.floor(rnd() * 2))] }, g);
    }
    svgEl('circle', { cx: px(cx - r * 0.12), cy: px(cy - r * 0.18), r: px(r * 0.42), fill: c[c.length - 1], opacity: 0.55 }, g);
    svgEl('circle', { cx: px(cx + r * 0.1), cy: px(cy + r * 0.32), r: px(r * 0.36), fill: c[0], opacity: 0.6 }, g);
    return g;
  }
  // a tree trunk from the ground at x up past the top: a little taper, a flare of roots at the foot, bark lines
  function gmTrunk(parent, defs, x, w, top, foot, col, lit, rnd) {
    const g = svgEl('g', {}, parent), wt = w * 0.78, fl = w * 0.55;
    const fill = gmLinear(defs, [[0, gmShade(col, -0.35)], [0.35, col], [0.7, lit], [1, gmShade(col, -0.2)]], 0, 0, 1, 0);
    const d = `M${px(x - wt / 2)} ${px(top)} L${px(x - w / 2)} ${px(foot - fl * 0.8)} Q${px(x - w / 2 - fl * 0.2)} ${px(foot - fl * 0.2)} ${px(x - w / 2 - fl)} ${px(foot + 4)}`
      + ` L${px(x + w / 2 + fl)} ${px(foot + 4)} Q${px(x + w / 2 + fl * 0.2)} ${px(foot - fl * 0.2)} ${px(x + w / 2)} ${px(foot - fl * 0.8)} L${px(x + wt / 2)} ${px(top)} Z`;
    svgEl('path', { d, fill }, g);
    let bark = '';
    for (let k = 0; k < Math.max(2, Math.round(w / 12)); k++) {
      const bx = x - w * 0.36 + k * (w * 0.72) / Math.max(1, Math.round(w / 12) - 1 || 1);
      let y = top, dd = `M${px(bx)} ${px(y)}`;
      while (y < foot - fl) { const y2 = Math.min(foot - fl, y + 30 + rnd() * 40); dd += ` Q${px(bx + (rnd() - 0.5) * w * 0.14)} ${px((y + y2) / 2)} ${px(bx + (rnd() - 0.5) * w * 0.06)} ${px(y2)}`; y = y2; }
      bark += dd + ' ';
    }
    svgEl('path', { d: bark, fill: 'none', stroke: gmShade(col, -0.5), 'stroke-width': px(Math.max(1, w * 0.04)), opacity: 0.55, 'stroke-linecap': 'round' }, g);
    // a knot, and moss on the shady side near the foot
    const ky = top + (foot - top) * (0.45 + rnd() * 0.25);
    svgEl('ellipse', { cx: px(x + (rnd() - 0.5) * w * 0.3), cy: px(ky), rx: px(w * 0.09), ry: px(w * 0.15), fill: gmShade(col, -0.55), opacity: 0.7 }, g);
    svgEl('path', { d: `M${px(x - w / 2 - fl * 0.6)} ${px(foot)} Q${px(x - w / 2)} ${px(foot - fl * 1.6)} ${px(x - w * 0.15)} ${px(foot - fl * 2.4)} L${px(x - w * 0.3)} ${px(foot)} Z`, fill: '#3f7a3a', opacity: 0.45 }, g);
    return g;
  }
  // a colour lightened (f > 0) or darkened (f < 0)
  function gmShade(hex, f) { return f >= 0 ? mix(hex, '#ffffff', f) : mix(hex, '#000000', -f); }
  // a leaf, its stem at 0 0, pointing along +y, l long
  const gmLeafD = l => `M0 0 Q${px(l * 0.42)} ${px(l * 0.35)} 0 ${px(l)} Q${px(-l * 0.42)} ${px(l * 0.35)} 0 0 Z`;
  // a five-petal flower, r across, round 0 0
  function gmFlower(parent, r, col, mid) {
    const g = svgEl('g', {}, parent);
    for (let k = 0; k < 5; k++) svgEl('ellipse', { cx: 0, cy: px(-r * 0.55), rx: px(r * 0.36), ry: px(r * 0.55), fill: col, transform: `rotate(${k * 72})` }, g);
    svgEl('circle', { r: px(r * 0.26), fill: mid || GM_GOLD }, g);
    return g;
  }

  // The five star beasts, sitting facing us, feet at 0 0, about 100 units tall. dark draws a shadow with a rim in the
  // beast's colour (the click's eyes in the trees); otherwise it is drawn in its colour. Hands back the group and the
  // eyes (a group round their middle, to blink and flare).
  const GM_EYE_Y = [-68, -82, -76, -70, -60];
  function gmBeast(parent, i, dark) {
    const g = svgEl('g', {}, parent), col = GM_TEAM[i], lt = GM_LIGHT[i], dk = gmShade(col, -0.45);
    const body = dark ? { fill: GM_NIGHT, stroke: col, 'stroke-width': 2.2, 'stroke-opacity': 0.7, 'stroke-linejoin': 'round' } : { fill: col, stroke: dk, 'stroke-width': 2, 'stroke-linejoin': 'round' };
    const P = (d, extra) => svgEl('path', Object.assign({ d }, body, extra || {}), g);
    const hi = (d, op) => { if (!dark) svgEl('path', { d, fill: lt, opacity: op == null ? 0.55 : op }, g); };
    const ink = (d, w) => { if (!dark) svgEl('path', { d, fill: 'none', stroke: dk, 'stroke-width': w || 2, 'stroke-linecap': 'round' }, g); };
    if (i === 0) {          // lion: a spiky mane round the face
      P('M-26 0 Q-32 -40 -14 -52 L14 -52 Q32 -40 26 0 Z');
      hi('M-12 -2 Q-14 -30 0 -40 Q14 -30 12 -2 Z');
      P(gmStarD(0, -66, 31, 21, 14), dark ? {} : { fill: gmShade(col, -0.2) });
      if (!dark) svgEl('path', { d: gmStarD(0, -66, 25, 18, 14), fill: '#e86a2a', opacity: 0.8 }, g);
      P('M-15 -64 Q-15 -82 0 -82 Q15 -82 15 -64 Q15 -48 0 -46 Q-15 -48 -15 -64 Z', dark ? {} : { fill: '#f6b45a' });
      ink('M-4 -55 L0 -52 L4 -55 M0 -52 V-49');
      if (!dark) svgEl('path', { d: 'M-3 -58 L3 -58 L0 -55 Z', fill: '#5a2a18' }, g);
      ink('M-20 0 V-16 M20 0 V-16', 2.4);
    } else if (i === 1) {   // falcon: wings folded, a hooked beak
      P('M0 -90 Q-24 -74 -22 -32 Q-18 -4 0 0 Q18 -4 22 -32 Q24 -74 0 -90 Z');
      hi('M0 -62 Q-12 -46 -10 -18 Q-4 -4 0 -4 Q4 -4 10 -18 Q12 -46 0 -62 Z', 0.7);
      ink('M-20 -60 Q-26 -34 -14 -6 M20 -60 Q26 -34 14 -6');
      ink('M-6 -40 l3 3 l3 -3 M-6 -28 l3 3 l3 -3 M0 -34 l3 3 l3 -3', 1.4);
      P('M-13 -84 Q-13 -100 0 -100 Q13 -100 13 -84 Q12 -72 0 -70 Q-12 -72 -13 -84 Z', dark ? {} : { fill: gmShade(col, -0.15) });
      if (!dark) svgEl('path', { d: 'M-4 -80 L4 -80 L0 -70 Z', fill: GM_GOLD, stroke: '#6a4a10', 'stroke-width': 1 }, g);
      ink('M-8 2 l-4 4 M-4 2 l0 5 M8 2 l4 4 M4 2 l0 5', 1.6);
    } else if (i === 2) {   // gorilla: broad shoulders, knuckles down, a heavy brow
      P('M-38 0 Q-44 -42 -28 -60 Q-12 -72 0 -72 Q12 -72 28 -60 Q44 -42 38 0 Z');
      hi('M-16 -4 Q-20 -34 0 -46 Q20 -34 16 -4 Z', 0.45);
      P('M-46 0 Q-48 -10 -38 -12 Q-30 -10 -30 0 Z M46 0 Q48 -10 38 -12 Q30 -10 30 0 Z');
      P('M-16 -74 Q-16 -94 0 -94 Q16 -94 16 -74 Q16 -60 0 -58 Q-16 -60 -16 -74 Z', dark ? {} : { fill: gmShade(col, -0.2) });
      if (!dark) svgEl('path', { d: 'M-10 -70 Q0 -76 10 -70 Q10 -61 0 -60 Q-10 -61 -10 -70 Z', fill: lt, opacity: 0.8 }, g);
      ink('M-12 -80 Q0 -84 12 -80', 3);
    } else if (i === 3) {   // wolf: sitting tall, pointed ears, a long snout
      P('M-20 0 Q-24 -40 -11 -58 L11 -58 Q24 -40 20 0 Z');
      hi('M-8 -2 Q-10 -36 0 -50 Q10 -36 8 -2 Z');
      P('M-18 -66 L-14 -92 L-5 -76 L5 -76 L14 -92 L18 -66 Q14 -52 0 -46 Q-14 -52 -18 -66 Z', dark ? {} : { fill: gmShade(col, -0.12) });
      if (!dark) svgEl('path', { d: 'M-8 -62 Q0 -66 8 -62 Q6 -50 0 -48 Q-6 -50 -8 -62 Z', fill: lt, opacity: 0.85 }, g);
      if (!dark) svgEl('path', { d: 'M-2.5 -52 L2.5 -52 L0 -49 Z', fill: '#3a2a10' }, g);
      ink('M-14 -88 L-10 -78 M14 -88 L10 -78', 1.6);
    } else {                // wildcat: a striped coat and a curled tail
      P('M18 -4 Q40 -8 34 -36 Q32 -44 26 -40', { fill: 'none', 'stroke-width': dark ? 2.2 : 6, stroke: dark ? col : col, 'stroke-linecap': 'round' });
      P('M-19 0 Q-25 -34 -12 -48 L12 -48 Q25 -34 19 0 Z');
      hi('M-8 -2 Q-10 -28 0 -38 Q10 -28 8 -2 Z');
      ink('M-18 -24 l7 2 M-19 -14 l7 2 M18 -24 l-7 2 M19 -14 l-7 2', 1.8);
      P('M-14 -58 L-13 -80 L-3 -70 L3 -70 L13 -80 L14 -58 Q13 -46 0 -44 Q-13 -46 -14 -58 Z', dark ? {} : { fill: gmShade(col, -0.1) });
      ink('M-4 -72 l1 4 M4 -72 l-1 4 M0 -73 v4', 1.4);
      if (!dark) svgEl('path', { d: 'M-2.5 -52 L2.5 -52 L0 -49.5 Z', fill: '#6a2040' }, g);
    }
    const ey = GM_EYE_Y[i], eyes = svgEl('g', {}, g), ew = i === 2 ? 4 : 5.5;
    [-1, 1].forEach(sd => {
      const sp = i === 1 ? 5 : i === 2 ? 5.5 : 6.5;
      if (dark) svgEl('circle', { cx: px(sd * sp), cy: ey, r: 7, fill: gmGlowFill(parent, col) }, eyes);
      svgEl('ellipse', { cx: px(sd * sp), cy: ey, rx: px(ew * 0.55), ry: px(ew * 0.42), fill: dark ? GM_LIGHT[i] : (i === 1 || i === 3 ? GM_GOLD : '#2a1a08') }, eyes);
      svgEl('ellipse', { cx: px(sd * sp), cy: ey, rx: px(ew * 0.16), ry: px(ew * 0.36), fill: dark ? '#ffffff' : '#000000', opacity: dark ? 0.9 : 1 }, eyes);
    });
    around(eyes, 0, ey);
    return { g, eyes };
  }
  // an n-pointed star round cx cy, its first point straight up
  function gmStarD(cx, cy, ro, ri, n) {
    const pts = [];
    for (let k = 0; k < n * 2; k++) { const a = -Math.PI / 2 + k * Math.PI / n, rr = k % 2 ? ri : ro; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    return gmPoly(pts);
  }
  // a glow fill for an eye, made once per colour in the nearest defs above parent
  function gmGlowFill(parent, col) {
    const svg = parent.ownerSVGElement || parent;
    svg.gmGlows = svg.gmGlows || {};
    if (!svg.gmGlows[col]) { const defs = svg.querySelector('defs') || svgEl('defs', {}, svg); svg.gmGlows[col] = gmGlow(defs, col, [[0, 0.9], [0.4, 0.5], [1, 0]]); }
    return svg.gmGlows[col];
  }
  // a sword, point down at 0 0, about l long: the blade lit in an element's colour, a gold guard and a green grip
  function gmSword(parent, l, col) {
    const g = svgEl('g', {}, parent), bw = l * 0.06;
    const blade = svgEl('path', { d: `M0 0 L${px(-bw)} ${px(-l * 0.14)} L${px(-bw)} ${px(-l * 0.7)} L${px(bw)} ${px(-l * 0.7)} L${px(bw)} ${px(-l * 0.14)} Z`, fill: '#dfe7ea', stroke: '#6c7a80', 'stroke-width': 1 }, g);
    const lit = svgEl('path', { d: `M0 ${px(-l * 0.04)} L${px(-bw * 0.45)} ${px(-l * 0.15)} L${px(-bw * 0.45)} ${px(-l * 0.68)} L${px(bw * 0.45)} ${px(-l * 0.68)} L${px(bw * 0.45)} ${px(-l * 0.15)} Z`, fill: col, opacity: 0 }, g);
    svgEl('path', { d: gmRect(-l * 0.17, -l * 0.74, l * 0.34, l * 0.05), fill: GM_GOLD, stroke: '#7a5a20', 'stroke-width': 1 }, g);
    svgEl('path', { d: `M${px(-l * 0.17)} ${px(-l * 0.715)} q${px(-l * 0.05)} ${px(-l * 0.06)} ${px(-l * 0.02)} ${px(-l * 0.1)} M${px(l * 0.17)} ${px(-l * 0.715)} q${px(l * 0.05)} ${px(-l * 0.06)} ${px(l * 0.02)} ${px(-l * 0.1)}`, fill: 'none', stroke: GM_GOLD, 'stroke-width': px(l * 0.025), 'stroke-linecap': 'round' }, g);
    svgEl('path', { d: gmRect(-bw * 0.8, -l * 0.94, bw * 1.6, l * 0.2), fill: GM_GREEN, stroke: '#123222', 'stroke-width': 1 }, g);
    svgEl('circle', { cy: px(-l * 0.97), r: px(bw * 1.3), fill: GM_GOLD, stroke: '#7a5a20', 'stroke-width': 1 }, g);
    return { g, blade, lit };
  }

  // Runes (the sword circle's script): six marks, each a few strokes in a box two units across round 0 0
  const GM_RUNE_D = [
    'M0 -1 V1 M0 -0.35 L0.6 -0.95 M0 0.2 L0.6 -0.4',
    'M0 -1 V1 M0 -0.15 L-0.62 -0.9 M0 -0.15 L0.62 -0.9',
    'M0 -1 L0.6 -0.35 L0 0.3 L-0.6 -0.35 Z M-0.6 1 L0 0.3 L0.6 1',
    'M0 -1 V1 M-0.62 -0.4 L0 -1 L0.62 -0.4',
    'M-0.4 -1 V1 M-0.4 -1 L0.42 -0.52 L-0.4 0 L0.42 1',
    'M-0.5 -1 V1 M0.5 -1 V1 M-0.5 -0.3 L0.5 0.3'
  ];
  // rune k at x y, r tall (half), in a glow and a bright core; sy squashes it (a rune lying on the ground); hands back
  // its group, placed by its transform attribute (wrap it to move it with CSS)
  function gmRune(parent, k, x, y, r, w, col, sy = 1) {
    const g = svgEl('g', { transform: `translate(${px(x)} ${px(y)}) scale(${(+r).toFixed(3)} ${(r * sy).toFixed(3)})` }, parent), d = GM_RUNE_D[k % GM_RUNE_D.length];
    svgEl('path', { d, fill: 'none', stroke: col || GM_GOLD, 'stroke-width': (w * 2.6 / r).toFixed(3), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.35 }, g);
    svgEl('path', { d, fill: 'none', stroke: GM_GOLD_LT, 'stroke-width': (w / r).toFixed(3), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    return g;
  }
  // an ellipse rx ry round cx cy as two half arcs (left rxL, right rxR), for a ring drawn in one stroke
  const gmRingD = (cx, cy, rxL, rxR, ry) => `M${px(cx)} ${px(cy - ry)} A${px(rxL)} ${px(ry)} 0 0 0 ${px(cx)} ${px(cy + ry)} A${px(rxR)} ${px(ry)} 0 0 0 ${px(cx)} ${px(cy - ry)}`;
  // a point along the quadratic a c b at q
  const gmQ = (a, c, b, q) => { const u = 1 - q; return { x: u * u * a.x + 2 * u * q * c.x + q * q * b.x, y: u * u * a.y + 2 * u * q * c.y + q * q * b.y }; };

  // ---------- the forest ----------

  // The page as the hidden forest (window pixels): a deep green dusk under the trees, faint far trunks, middle and near
  // trunks (kept off the key), a leafy canopy along the top, light falling in shafts, a mossy floor, and motes in the
  // air. Everything is drawn in its end state; the click animates it in.
  function gmWorld(pg, g, vw, vh, at) {
    const defs = pg.defs, m = pg.m, sc = clamp(Math.min(vw, vh) / 480, 0.75, 1.8), s = clamp(sc, 0.85, 1.5);
    const rnd = gmRandom(1998), world = svgEl('g', {}, g);
    const floorY = vh - clamp(58 * sc, 42, 110);
    const sky = svgEl('path', { d: gmRect(-m, -m, vw + 2 * m, vh + 2 * m), fill: gmLinear(defs, [[0, '#0a1f14'], [0.4, '#1b4630'], [0.75, '#2f5f3e'], [1, '#183522']], 0, 0, 0, 1) }, world);
    svgEl('ellipse', { cx: px(vw * 0.5), cy: px(vh * 0.18), rx: px(vw * 0.6), ry: px(vh * 0.45), fill: gmGlow(defs, GM_GOLD, [[0, 0.32], [0.5, 0.12], [1, 0]]) }, world);
    const keyR = (at.avoid || [])[0], bayR = at.bay ? fromBox(at.bay) : null;
    const clearOfKey = (x, w) => !keyR || x + w / 2 < keyR.x0 - 8 || x - w / 2 > keyR.x1 + 8;
    const far = svgEl('g', { opacity: 0.45 }, world);
    for (let x = -m * 0.5; x < vw + m * 0.5; x += 46 * sc + rnd() * 50 * sc) {
      const w = (8 + rnd() * 12) * sc;
      svgEl('path', { d: gmRect(x - w / 2, -m, w, floorY + m + 4), fill: mix('#3d5e48', '#56785e', rnd()) }, far);
    }
    svgEl('path', { d: gmRect(-m, floorY - vh * 0.3, vw + 2 * m, vh * 0.3), fill: gmLinear(defs, [[0, GM_MIST, 0], [1, GM_MIST, 0.22]], 0, 0, 0, 1) }, world);
    const mid = [], near = [];
    const midG = svgEl('g', {}, world);
    for (let x = 30 * sc + rnd() * 60 * sc; x < vw; x += 110 * sc + rnd() * 90 * sc) {
      const w = (22 + rnd() * 16) * sc;
      if (!clearOfKey(x, w)) continue;
      const t = pin(gmTrunk(svgEl('g', {}, midG), defs, x, w, -m, floorY - 6 * sc, '#2a3a28', '#4a5e44', rnd));
      t.setAttribute('opacity', '0.8');
      mid.push({ g: t, x, w });
    }
    svgEl('path', { d: gmRect(-m, floorY - vh * 0.14, vw + 2 * m, vh * 0.14), fill: gmLinear(defs, [[0, GM_MIST, 0], [1, GM_MIST, 0.16]], 0, 0, 0, 1) }, world);
    const nearG = svgEl('g', {}, world);
    const nearXs = [];
    for (let x = -10 * sc + rnd() * 40 * sc; x < vw + 30 * sc; x += 170 * sc + rnd() * 110 * sc) nearXs.push(x);
    nearXs.forEach(x => {
      const w = (52 + rnd() * 40) * sc;
      if (!clearOfKey(x, w * 1.6)) return;
      near.push({ g: pin(gmTrunk(svgEl('g', {}, nearG), defs, x, w, -m, floorY + 10 * sc, GM_BARK, GM_BARK_LT, rnd)), x, w });
    });
    // the floor: moss with a ragged top edge, roots, stones and small mushrooms
    const floor = svgEl('g', {}, world);
    let fd = `M${-m} ${px(vh + m)} L${-m} ${px(floorY)}`;
    for (let x = -m; x <= vw + m; x += 18 * sc) fd += ` Q${px(x + 9 * sc)} ${px(floorY - (3 + rnd() * 7) * sc)} ${px(x + 18 * sc)} ${px(floorY)}`;
    fd += ` L${px(vw + m)} ${px(vh + m)} Z`;
    svgEl('path', { d: fd, fill: gmLinear(defs, [[0, '#2c5a30'], [0.25, '#16341d'], [1, '#08180d']], 0, 0, 0, 1) }, floor);
    let roots = '';
    for (let k = 0; k < Math.max(4, vw / 120); k++) { const x = rnd() * vw, y = floorY + (4 + rnd() * 20) * sc, l = (40 + rnd() * 80) * sc; roots += `M${px(x)} ${px(y)} q${px(l * 0.4)} ${px(-8 * sc)} ${px(l)} ${px((rnd() - 0.3) * 10 * sc)} `; }
    svgEl('path', { d: roots, fill: 'none', stroke: '#2a1c12', 'stroke-width': px(4 * sc), 'stroke-linecap': 'round', opacity: 0.8 }, floor);
    for (let k = 0; k < Math.max(5, vw / 90); k++) {
      const x = rnd() * vw, y = floorY + (6 + rnd() * 16) * sc;
      if (rnd() < 0.5) svgEl('ellipse', { cx: px(x), cy: px(y), rx: px((5 + rnd() * 6) * sc), ry: px(3.5 * sc), fill: '#5c6a5a' }, floor);
      else {
        const mu = svgEl('g', {}, floor), r = (3 + rnd() * 3) * sc;
        svgEl('path', { d: gmRect(x - r * 0.25, y - r * 1.4, r * 0.5, r * 1.4), fill: '#e8dcc0' }, mu);
        svgEl('path', { d: `M${px(x - r)} ${px(y - r * 1.3)} Q${px(x)} ${px(y - r * 2.6)} ${px(x + r)} ${px(y - r * 1.3)} Z`, fill: '#c0503a' }, mu);
      }
    }
    // light falling in shafts from gaps in the leaves
    const shafts = svgEl('g', {}, world), shaftFill = gmLinear(defs, [[0, GM_GOLD_LT, 0.55], [0.7, GM_GOLD, 0.12], [1, GM_GOLD, 0]], 0, 0, 0, 1);
    [0.16, 0.38, 0.63, 0.86].forEach((f, k) => {
      const x = vw * f, w = (30 + k * 9) * sc, lean = vh * 0.28;
      svgEl('path', { d: `M${px(x)} ${px(-m)} L${px(x + w)} ${px(-m)} L${px(x + w * 2.2 + lean)} ${px(floorY)} L${px(x + lean - w * 0.6)} ${px(floorY)} Z`, fill: shaftFill, opacity: 0.35 }, shafts);
    });
    // the canopy: a row of clumps along the top, with more hanging down at the sides
    const canopyG = svgEl('g', {}, world), canopy = [];
    for (let x = -m * 0.5; x < vw + m; x += 52 * sc + rnd() * 26 * sc) {
      const r = (42 + rnd() * 34) * sc, cy = -r * 0.25 + rnd() * 26 * sc;
      canopy.push({ g: pin(gmCluster(svgEl('g', {}, canopyG), x, cy, r, rnd)), x, y: cy, r });
    }
    [[0, 1], [vw, -1]].forEach(([ex, dir]) => {
      for (let y = 60 * sc; y < vh * 0.42; y += 46 * sc + rnd() * 30 * sc) {
        const r = (30 + rnd() * 26) * sc;
        canopy.push({ g: pin(gmCluster(svgEl('g', {}, canopyG), ex + dir * (r * 0.3 - rnd() * 10 * sc), y, r, rnd)), x: ex, y, r });
      }
    });
    // motes drifting in the light
    const motes = svgEl('g', {}, world);
    for (let k = 0; k < 26; k++) {
      const x = rnd() * vw, y = vh * (0.15 + rnd() * 0.7), r = (1 + rnd() * 1.6) * sc;
      const mo = svgEl('circle', { cx: px(x), cy: px(y), r: px(r), fill: GM_GOLD_LT, opacity: 0.6 }, motes);
      if (mo.animate) mo.animate([{ transform: 'translate(0px, 0px)', opacity: 0.15 }, { transform: `translate(${px((rnd() - 0.5) * 30 * sc)}px, ${px(-20 * sc)}px)`, opacity: 0.8 }, { transform: `translate(${px((rnd() - 0.5) * 30 * sc)}px, ${px(-40 * sc)}px)`, opacity: 0.1 }], { duration: 5000, delay: -rnd() * 4000, iterations: 14 });
    }
    return { world, sky, far, mid, near, floor, shafts, canopy, canopyG, motes, s, sc, floorY, bayR, keyR };
  }

  // ---------- click ----------

  const GMC = { veil: 0, veilMs: 900, part: 1300, partMs: 1500, rise: 2000, riseMs: 1600, canopy: 2700, canopyMs: 1500, shafts: 4200, shaftsMs: 800,
    crown: 5000, crownMs: 2200, bud: 6800, dusk: 7900, duskMs: 900, eyes: [8700, 9150, 9450, 10050, 10300], elem: [10900, 11550, 11900, 12750, 13150], elemMs: 750,
    swords: [14000, 14300, 14650, 14900, 15350], swordMs: 380, ring: 15800, ringMs: 700, lift: 16500, liftMs: 900, clear: 17200, clearMs: 700 };
  // the order the elements arrive in (by member): wind, water, fire, flowers, and thunder last
  const GM_ELEM_ORDER = [1, 2, 0, 4, 3];
  // the order the eyes open in, and the swords fall in (by member)
  const GM_EYE_ORDER = [0, 3, 1, 4, 2];
  const GM_SWORD_ORDER = [0, 2, 4, 1, 3];
  let gmHeld = null;
  function gmDropHeld() { if (!gmHeld) return; clearTimeout(gmHeld.timer); gmHeld.page.remove(); gmHeld = null; gmDrop(); }
  // a new click while a landing still plays (a replay in the preview) stops that landing at once, and the landing's
  // own clean-up then leaves the bay alone, since the new click has it
  let gmGen = 0, gmStopLanding = null;

  // n spots, size across, spread over the window and kept off the boxes in avoid
  // (soft boxes are kept clear where the page has room, and crossed as little as it can where it doesn't)
  function gmSpots(vw, vh, avoid, n, size, rnd, y0 = 0.3, y1 = 0.66, soft = []) {
    const out = [], tries = [], spare = [];
    for (let k = 0; k < 7; k++) for (let j = 0; j < 4; j++) tries.push([0.08 + k * 0.84 / 6 + (rnd() - 0.5) * 0.04, y0 + (y1 - y0) * ((j * 0.37 + k * 0.23) % 1)]);
    tries.sort(() => rnd() - 0.5);
    for (const [fx, fy] of tries) {
      if (out.length >= n) break;
      const x = fx * vw, y = fy * vh, b = R(x - size / 2, y - size / 2, x + size / 2, y + size / 2);
      if (avoid.some(a => a && intersects(a, b, 6))) continue;
      if (out.some(o => Math.hypot(o.x - x, o.y - y) < size * 1.1)) continue;
      const hits = soft.filter(a => intersects(a, b, 4)).length;
      if (hits) { spare.push({ x, y, hits }); continue; }
      out.push({ x, y });
    }
    spare.sort((a, b) => a.hits - b.hits);
    for (const sp of spare) { if (out.length >= n) break; if (!out.some(o => Math.hypot(o.x - sp.x, o.y - sp.y) < size * 1.1)) out.push({ x: sp.x, y: sp.y }); }
    while (out.length < n) out.push({ x: vw * (0.1 + out.length * 0.2), y: vh * 0.2 });
    return out.sort((a, b) => a.x - b.x);
  }
  // a branching crown: from p, pointing a, l long, forking down to the given depth; hands back the branches
  function gmBranches(p, a, l, depth, rnd, out = [], d = 0) {
    const q = { x: p.x + Math.cos(a) * l, y: p.y + Math.sin(a) * l };
    out.push({ a: p, b: q, c: { x: (p.x + q.x) / 2 + Math.cos(a + 1.57) * l * 0.12 * (rnd() - 0.5), y: (p.y + q.y) / 2 + Math.sin(a + 1.57) * l * 0.12 * (rnd() - 0.5) }, d, ang: a, tip: d === depth });
    if (d < depth) [-1, 1].forEach(sd => gmBranches(q, a + sd * (0.34 + rnd() * 0.26), l * (0.68 + rnd() * 0.1), depth, rnd, out, d + 1));
    return out;
  }
  // points along a quadratic curve, n of them
  // a tapered limb along the curve a c b, w0 wide at a and w1 at b, with a round tip
  function gmLimbD(a, c, b, w0, w1) {
    const P = gmCurve(a, c, b, 18), up = [], dn = [];
    P.forEach((p, k) => {
      const q = P[Math.min(k + 1, P.length - 1)], o = P[Math.max(k - 1, 0)], tx = q.x - o.x, ty = q.y - o.y, l = Math.hypot(tx, ty) || 1;
      const w = (w0 + (w1 - w0) * k / (P.length - 1)) / 2, nx = -ty / l * w, ny = tx / l * w;
      up.push(`${px(p.x + nx)} ${px(p.y + ny)}`); dn.push(`${px(p.x - nx)} ${px(p.y - ny)}`);
    });
    return `M${up.join(' L')} A${px(w1 / 2)} ${px(w1 / 2)} 0 0 1 ${dn[dn.length - 1]} L${dn.reverse().join(' L')} Z`;
  }
  const gmCurve = (a, c, b, n) => Array.from({ length: n + 1 }, (_, k) => { const t = k / n, u = 1 - t; return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y }; });

  async function gmClick({ rotor, face, layer }) {
    gmGen++;
    if (gmStopLanding) { const st = gmStopLanding; gmStopLanding = null; st(); }
    gmDropHeld();
    const emblem = layer(face, 'emblem');
    if (!emblem) return;
    const C = GMC, E = C.clear + C.clearMs, anims = [], wAnims = [];
    const keep = a => { anims.push(a); return a; };
    const wk = a => { anims.push(a); wAnims.push(a); return a; };
    const tl = (node, pairs, w) => (w ? wk : keep)(node.animate(gmKF(E, pairs), { duration: E, easing: 'linear', fill: 'both' }));
    const overlay = svgEl('svg', { viewBox: '0 0 240 545', 'aria-hidden': 'true' }, rotor);
    overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    const odefs = svgEl('defs', {}, overlay);
    const marks = Array.from((layer(face, 'marks') || { children: [] }).children);
    const embPaths = Array.from(emblem.querySelectorAll ? emblem.querySelectorAll('path') : []);
    const box = rotor.getBoundingClientRect();
    const toScreen = (x, y) => [box.left + box.width * x / 240, box.top + box.height * y / 545];
    const [kx, ky] = toScreen(...GM_SOCKET);
    const [vw, vh] = gmView();
    const backPage = gmLayer(4), front = gmLayer(null);
    const rnd = gmRandom(1998);
    const tMember = i => C.elem[GM_ELEM_ORDER.indexOf(i)] + C.elemMs;
    let held = null, clickG = null;
    try {
      // On the key: the antlers glow gold as the crown grows and again when the swords' ring closes; each mark lights
      // in its member's colour as its element arrives; the socket glows gold with the ring
      const ant = svgEl('g', {}, overlay);
      embPaths.forEach(p => {
        const d = p.getAttribute('d') || '';
        svgEl('path', { d, fill: 'none', stroke: GM_GOLD, 'stroke-width': 11, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.45 }, ant);
        svgEl('path', { d, fill: 'none', stroke: GM_GOLD_LT, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ant);
      });
      tl(ant, [[0, { opacity: 0 }], [C.crown - 300, { opacity: 0 }], [C.crown, { opacity: 1 }], [C.dusk + C.duskMs, { opacity: 0.55 }], [C.ring, { opacity: 0.55 }], [C.ring + 120, { opacity: 1 }], [C.clear, { opacity: 0.8 }], [E, { opacity: 0 }]]);
      const [sx, sy] = GM_SOCKET, sock = around(svgEl('g', {}, overlay), sx, sy);
      svgEl('circle', { cx: sx, cy: sy, r: 48, fill: gmGlow(odefs, GM_GOLD) }, sock);
      svgEl('circle', { cx: sx, cy: sy, r: 8, fill: GM_GOLD_LT }, sock);
      tl(sock, [[0, { opacity: 0, transform: 'scale(1)' }], [C.ring, { opacity: 0, transform: 'scale(1)' }], [C.ring + 150, { opacity: 1, transform: 'scale(1.6)' }], [C.ring + 600, { opacity: 0.9, transform: 'scale(1)' }], [C.clear + 300, { opacity: 0.9 }], [E, { opacity: 0 }]]);
      marks.forEach((mark, j) => {
        const i = GM_ROW[j % 5], t = tMember(i), [mx, my] = GM_MARKS[j % 5];
        const lit = around(svgEl('g', {}, overlay), mx, my);
        svgEl('circle', { cx: mx, cy: my, r: 22, fill: gmGlow(odefs, GM_TEAM[i]) }, lit);
        svgEl('circle', { cx: mx, cy: my, r: 9, fill: GM_TEAM[i], stroke: GM_LIGHT[i], 'stroke-width': 2.5 }, lit);
        tl(lit, [[0, { opacity: 0, transform: 'scale(1)' }], [t, { opacity: 0, transform: 'scale(1)' }], [t + 140, { opacity: 1, transform: 'scale(1.7)' }], [t + 450, { opacity: 1, transform: 'scale(1)' }], [C.clear + 300, { opacity: 1 }], [E, { opacity: 0 }]]);
        const ring = around(svgEl('circle', { cx: mx, cy: my, r: 12, fill: 'none', stroke: GM_LIGHT[i], 'stroke-width': 3 }, overlay), mx, my);
        tl(ring, [[0, { opacity: 0, transform: 'scale(1)' }], [t, { opacity: 0, transform: 'scale(1)' }], [t + 10, { opacity: 1, transform: 'scale(1)' }], [t + 500, { opacity: 0, transform: 'scale(3.2)' }]]);
      });

      if (backPage && front) {
        const pg = gmPage(backPage, vw, vh);
        const frame = layer(face, 'frame'), frameD = frame && frame.getAttribute && frame.getAttribute('d');
        const keyHole = frameD ? gmMapPath(frameD, (x, y) => toScreen(x, y)) : '';
        if (keyHole) pg.cut(keyHole);
        const found = gmFindBay();
        if (found) gmLift(found.bay, found.robot);
        const bayBoxR = found && found.bay.getBoundingClientRect ? found.bay.getBoundingClientRect() : null;
        const keyR = R(box.left, box.top, box.left + box.width, box.top + box.height);
        const W = gmWorld(pg, pg.back, vw, vh, { bay: bayBoxR, avoid: [keyR] }), sc = W.sc;
        const fdefs = svgEl('defs', {}, front), fx = svgEl('g', {}, front), top = svgEl('g', {}, front);
        // what only the click needs sits in its own group on the page, taken off when the click ends
        clickG = svgEl('g', {}, pg.back);
        const dusk = svgEl('path', { d: gmRect(-pg.m, -pg.m, vw + 2 * pg.m, vh + 2 * pg.m), fill: GM_NIGHT, opacity: 0 }, clickG);
        const crownG = svgEl('g', {}, clickG), beastG = svgEl('g', {}, clickG), swordG = svgEl('g', {}, clickG);
        keep(svgEl('g', {}, overlay).animate([{ opacity: 1 }, { opacity: 1 }], { duration: E }));

        // 1. a curtain of mist and hanging vines covers the page (the key shows through) and parts in the middle
        const outer = `M${-pg.m} ${-pg.m} H${px(vw + pg.m)} V${px(vh + pg.m)} H${-pg.m} Z`;
        const vid = randomId('gm-veil-');
        svgEl('path', { d: outer + ' ' + keyHole, 'clip-rule': 'evenodd' }, svgEl('clipPath', { id: vid, clipPathUnits: 'userSpaceOnUse' }, fdefs));
        const veil = svgEl('g', { 'clip-path': `url(#${vid})` }, top);
        const mist = svgEl('g', {}, veil);
        svgEl('path', { d: gmRect(-pg.m, -pg.m, vw + 2 * pg.m, vh + 2 * pg.m), fill: gmLinear(fdefs, [[0, '#cfe0d4'], [0.5, GM_MIST], [1, '#b9d0bf']], 0, 0, 0, 1) }, mist);
        const puffFill = gmGlow(fdefs, '#ffffff', [[0, 0.75], [0.6, 0.3], [1, 0]]);
        for (let k = 0; k < 14; k++) {
          const x = rnd() * vw, y = rnd() * vh, r = (70 + rnd() * 90) * sc, pf = pin(svgEl('ellipse', { cx: 0, cy: 0, rx: px(r), ry: px(r * 0.6), fill: puffFill }, mist));
          const dir = x < vw / 2 ? -1 : 1;
          tl(pf, [[0, { transform: TF(x, y), opacity: 1 }], [C.part, { transform: TF(x + dir * 20 * sc, y), opacity: 1, easing: 'ease-in' }], [C.part + C.partMs + 300, { transform: TF(x + dir * vw * 0.45, y - 30 * sc, 1.3), opacity: 0 }]]);
        }
        tl(mist.firstChild, [[0, { opacity: 0.92 }], [C.part + 200, { opacity: 0.92, easing: 'ease-in' }], [C.part + C.partMs, { opacity: 0 }]]);
        tl(mist, [[0, { opacity: 0 }], [C.veil + 400, { opacity: 1 }]]);
        const halves = [svgEl('g', {}, veil), svgEl('g', {}, veil)];
        for (let x = -10 * sc; x < vw + 10 * sc; x += (16 + rnd() * 12) * sc) {
          const h = halves[x < vw / 2 ? 0 : 1], l = vh * (0.6 + rnd() * 0.5), sw = (2.4 + rnd() * 2.2) * sc, amp = (4 + rnd() * 8) * sc;
          let d = `M${px(x)} ${px(-pg.m)}`;
          for (let y = -pg.m; y < l; y += 40 * sc) d += ` q${px(amp)} ${px(20 * sc)} 0 ${px(40 * sc)}`;
          svgEl('path', { d, fill: 'none', stroke: mix('#1f4a2a', '#3f7a3c', rnd()), 'stroke-width': px(sw), 'stroke-linecap': 'round' }, h);
          for (let y = rnd() * 30 * sc; y < l; y += (22 + rnd() * 26) * sc) {
            const lf = svgEl('path', { d: gmLeafD((9 + rnd() * 7) * sc), fill: GM_LEAF[2 + Math.floor(rnd() * 3)], transform: `translate(${px(x + amp * 0.5)} ${px(y)}) rotate(${px((rnd() < 0.5 ? -1 : 1) * (40 + rnd() * 50))})` }, h);
            void lf;
          }
        }
        halves.forEach((h, k) => {
          const dir = k ? 1 : -1;
          tl(h, [[0, { transform: `translate(0px, ${px(-vh - pg.m)}px)` }], [C.veil + 200, { transform: `translate(0px, ${px(-vh - pg.m)}px)`, easing: 'cubic-bezier(.3,1.3,.6,1)' }], [C.veil + C.veilMs, { transform: 'translate(0px, 0px)' }],
            [C.part, { transform: 'translate(0px, 0px)', easing: 'ease-in' }], [C.part + 250, { transform: `translate(${px(dir * 14 * sc)}px, 0px)`, easing: 'ease-in' }], [C.part + C.partMs, { transform: `translate(${px(dir * (vw / 2 + pg.m + 40))}px, 0px)` }]]);
        });

        // 2. the forest takes the page: giant trunks rise from the bottom edge, nearest last, and the leaves close over
        //    the top from the sides in; then the light falls in shafts
        const order = (x) => Math.abs(x - vw / 2) / (vw / 2);
        W.mid.forEach(t => {
          const t0 = C.rise + order(t.x) * 500 + rnd() * 200;
          tl(t.g, [[0, { transform: `translate(0px, ${px(vh + 2 * pg.m)}px)` }], [t0, { transform: `translate(0px, ${px(vh + 2 * pg.m)}px)`, easing: 'cubic-bezier(.2,.9,.3,1)' }], [t0 + C.riseMs * 0.8, { transform: 'translate(0px, 0px)' }]], true);
        });
        W.near.forEach(t => {
          const t0 = C.rise + 300 + order(t.x) * 600 + rnd() * 200;
          tl(t.g, [[0, { transform: `translate(0px, ${px(vh + 2 * pg.m)}px)` }], [t0, { transform: `translate(0px, ${px(vh + 2 * pg.m)}px)`, easing: 'cubic-bezier(.25,.9,.35,1.04)' }], [t0 + C.riseMs, { transform: 'translate(0px, 0px)' }]], true);
          // a burst of dust and earth where it breaks out of the ground
          for (let k = 0; k < 5; k++) {
            const d = pin(svgEl('ellipse', { rx: px((10 + rnd() * 12) * sc), ry: px((6 + rnd() * 5) * sc), fill: '#6a5a40', opacity: 0 }, fx)), dx = (rnd() - 0.5) * t.w * 2.4;
            tl(d, [[0, { transform: TF(t.x, W.floorY + 6 * sc, 0.3), opacity: 0 }], [t0, { transform: TF(t.x, W.floorY + 6 * sc, 0.3), opacity: 0 }], [t0 + 60, { transform: TF(t.x, W.floorY, 0.6), opacity: 0.7, easing: 'ease-out' }], [t0 + 900, { transform: TF(t.x + dx, W.floorY - (10 + rnd() * 30) * sc, 1.6), opacity: 0 }]]);
          }
        });
        W.canopy.forEach(c => {
          const t0 = C.canopy + (1 - order(c.x)) * 900 * (c.y < 40 * sc ? 1 : 0.5) + rnd() * 250, side = c.x < vw / 2 ? -1 : 1, edge = c.y > 50 * sc;
          const from = edge ? `translate(${px(side * c.r * 2.6)}px, 0px) scale(0.6)` : `translate(0px, ${px(-c.r * 2.4)}px) scale(0.6)`;
          around(c.g, c.x, c.y);
          tl(c.g, [[0, { transform: from }], [t0, { transform: from, easing: 'cubic-bezier(.3,1.25,.5,1)' }], [t0 + 600, { transform: 'translate(0px, 0px) scale(1)' }]], true);
        });
        tl(W.shafts, [[0, { opacity: 0 }], [C.shafts, { opacity: 0 }], [C.shafts + C.shaftsMs, { opacity: 1 }]], true);
        tl(W.motes, [[0, { opacity: 0 }], [C.shafts, { opacity: 0 }], [C.shafts + C.shaftsMs, { opacity: 1 }]], true);
        // leaves flutter down as the canopy closes
        for (let k = 0; k < 18; k++) {
          const x = rnd() * vw, t0 = C.canopy + 300 + rnd() * 1800, fall = vh * (0.4 + rnd() * 0.5), lf = pin(svgEl('path', { d: gmLeafD((10 + rnd() * 6) * sc), fill: GM_LEAF[2 + (k % 3)], opacity: 0 }, fx));
          const kf = [[0, { transform: TF(x, -10, 1, 0), opacity: 0 }], [t0, { transform: TF(x, -10, 1, 0), opacity: 0 }]];
          for (let q = 1; q <= 6; q++) kf.push([t0 + q * 380, { transform: TF(x + Math.sin(q * 1.7 + k) * 30 * sc, -10 + fall * q / 6, 1, Math.sin(q * 1.3 + k) * 70), opacity: q === 6 ? 0 : 0.9 }]);
          tl(lf, kf);
        }

        // 3. the antlers branch out: from the key's antler tips a gold crown grows across the page, forking as it goes,
        //    and buds green leaves at its tips; it glows on through the dusk
        const L0 = clamp(Math.min(vw, vh) * 0.15, 44, 170), tips = [];
        GM_TIPS.forEach(([x, y, a], n) => {
          const [tx, ty] = toScreen(x, y);
          gmBranches({ x: tx, y: ty }, a, L0 * (n % 2 ? 0.8 : 1), 4, rnd).forEach(b => tips.push(b));
        });
        const crownGlow = svgEl('g', { opacity: 0.4 }, crownG), crownCore = svgEl('g', {}, crownG), leafG = svgEl('g', {}, crownG);
        tips.forEach(b => {
          const d = `M${px(b.a.x)} ${px(b.a.y)} Q${px(b.c.x)} ${px(b.c.y)} ${px(b.b.x)} ${px(b.b.y)}`, t0 = C.crown + b.d * C.crownMs / 5.4 + rnd() * 80, w = (5.2 - b.d) * 1.6 * sc;
          [[crownGlow, GM_GOLD, w * 2.6], [crownCore, GM_GOLD_LT, w]].forEach(([gg, c, ww]) => {
            const p = svgEl('path', { d, fill: 'none', stroke: c, 'stroke-width': px(ww), 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1' }, gg);
            tl(p, [[0, { strokeDashoffset: 1 }], [t0, { strokeDashoffset: 1, easing: 'ease-out' }], [t0 + C.crownMs / 5.4 + 60, { strokeDashoffset: 0 }]]);
          });
          if (b.tip) {
            for (let k = 0; k < 2; k++) {
              const at = svgEl('g', { transform: `translate(${px(b.b.x)} ${px(b.b.y)}) rotate(${px(b.ang * 180 / Math.PI - 90 + (k ? 40 : -40))})` }, leafG);
              const lf = pin(svgEl('path', { d: gmLeafD((13 + rnd() * 7) * sc), fill: GM_LEAF[3 + (k % 2)], stroke: '#0f2a18', 'stroke-width': 0.8 }, at));
              const tb = C.bud + rnd() * 700;
              tl(lf, [[0, { transform: 'scale(0)' }], [tb, { transform: 'scale(0)', easing: 'cubic-bezier(.3,1.6,.6,1)' }], [tb + 380, { transform: 'scale(1)' }]]);
            }
          }
        });
        tl(crownG, [[0, { opacity: 1 }], [C.dusk, { opacity: 1 }], [C.dusk + C.duskMs, { opacity: 0.32 }], [C.ring, { opacity: 0.32 }], [C.ring + C.ringMs, { opacity: 1 }], [C.lift, { opacity: 1 }], [C.lift + C.liftMs, { opacity: 0 }]]);

        // 4. dusk falls, and five pairs of eyes open in the trees: the star beasts, only their outlines and their eyes
        //    in the team colours; each flares as its element arrives
        tl(dusk, [[0, { opacity: 0 }], [C.dusk, { opacity: 0 }], [C.dusk + C.duskMs, { opacity: 0.62 }], [C.lift, { opacity: 0.62 }], [C.lift + C.liftMs, { opacity: 0 }]]);
        const bsz = clamp(Math.min(vw, vh) * 0.16, 58, 150);
        const limbs = tips.filter(b => b.d <= 2).map(b => R(Math.min(b.a.x, b.b.x) - 8, Math.min(b.a.y, b.b.y) - 8, Math.max(b.a.x, b.b.x) + 8, Math.max(b.a.y, b.b.y) + 8));
        const spots = gmSpots(vw, vh, [keyR, W.bayR], 5, bsz * 1.1, rnd, 0.3, 0.66, limbs);
        // left to right in the row order, so the team stands as on the key
        GM_ROW.forEach((i, j) => {
          const sp = spots[j], bt = gmBeast(beastG, i, true), k = bsz / 100, t0 = C.eyes[GM_EYE_ORDER.indexOf(i)], tf = tMember(i);
          bt.g.setAttribute('transform', `translate(${px(sp.x)} ${px(sp.y + bsz * 0.5)}) scale(${k.toFixed(3)})`);
          const rim = Array.from(bt.g.children).filter(n => n !== bt.eyes);
          rim.forEach(n => tl(n, [[0, { opacity: 0 }], [t0 + 200, { opacity: 0 }], [t0 + 900, { opacity: 0.55 }], [tf, { opacity: 0.55 }], [tf + 150, { opacity: 1 }], [tf + 900, { opacity: 0.7 }]]));
          const sx2 = (kx - sp.x) / Math.max(1, Math.hypot(kx - sp.x, ky - sp.y)) * 2.2;
          tl(bt.eyes, [[0, { transform: 'translate(0px, 0px) scale(1, 0)', opacity: 0 }], [t0, { transform: 'translate(0px, 0px) scale(1, 0)', opacity: 1, easing: 'ease-out' }], [t0 + 260, { transform: 'translate(0px, 0px) scale(1, 1)' }],
            [t0 + 900, { transform: 'translate(0px, 0px) scale(1, 1)', easing: 'ease-in-out' }], [t0 + 980, { transform: 'translate(0px, 0px) scale(1, 0.1)' }], [t0 + 1080, { transform: 'translate(0px, 0px) scale(1, 1)', easing: 'ease-in-out' }],
            [t0 + 1500, { transform: `translate(${px(sx2)}px, 0px) scale(1, 1)` }], [tf, { transform: `translate(${px(sx2)}px, 0px) scale(1, 1)`, easing: 'ease-out' }], [tf + 160, { transform: `translate(${px(sx2)}px, 0px) scale(1.7, 1.7)` }], [tf + 700, { transform: `translate(${px(sx2)}px, 0px) scale(1.15, 1.15)` }]]);
        });
        tl(beastG, [[0, { opacity: 1 }], [C.lift, { opacity: 1 }], [C.lift + C.liftMs, { opacity: 0 }]]);

        // 5. the five elements sweep in, each from its own edge, and light a mark: wind from the left, water from the
        //    right, fire from the bottom left, flowers from the bottom right, and thunder strikes from the top
        GM_ROW.forEach((i, j) => {
          const [mx, my] = toScreen(...GM_MARKS[j]), t1 = tMember(i), t0 = t1 - C.elemMs, M = { x: mx, y: my };
          const from = [{ x: -40, y: vh * 0.78 }, { x: -40, y: vh * 0.35 }, { x: vw + 40, y: vh * 0.42 }, { x: mx + (rnd() - 0.5) * 60, y: -40 }, { x: vw + 40, y: vh * 0.85 }][i];
          const c = { x: (from.x + mx) / 2 + (i === 2 ? 0 : 0), y: Math.min(from.y, my) - vh * (i === 3 ? 0 : 0.18) };
          const pts = gmCurve(from, c, M, 14), d = gmLine(pts.map(p => [p.x, p.y]));
          const col = GM_TEAM[i], lt = GM_LIGHT[i], g = svgEl('g', {}, fx);
          tl(g, [[0, { opacity: 1 }], [t1 + 500, { opacity: 1 }], [t1 + 1000, { opacity: 0 }]]);
          const draw = (attrs, dt = 0, ms = C.elemMs) => {
            const p = svgEl('path', Object.assign({ d, fill: 'none', 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1' }, attrs), g);
            tl(p, [[0, { strokeDashoffset: 1 }], [t0 + dt, { strokeDashoffset: 1, easing: 'ease-in' }], [t0 + dt + ms, { strokeDashoffset: 0 }]]);
            return p;
          };
          const head = pin(svgEl('g', {}, g)), hk = [[0, { transform: TF(from.x, from.y, 0), opacity: 0 }], [t0, { transform: TF(from.x, from.y, 1), opacity: 1 }]];
          pts.forEach((p, n) => { if (n) hk.push([t0 + C.elemMs * Math.pow(n / 14, 1.6), { transform: TF(p.x, p.y, 1, Math.atan2(p.y - pts[n - 1].y, p.x - pts[n - 1].x) * 180 / Math.PI) }]); });
          hk.push([t1 + 1, { transform: TF(mx, my, 1.4), opacity: 0 }]);
          if (i === 3) {
            // thunder: a jagged bolt drawn at once, a white flash over the page, and a flicker
            let zz = [[from.x, from.y]];
            for (let n = 1; n < 9; n++) { const q = n / 9; zz.push([from.x + (mx - from.x) * q + (rnd() - 0.5) * 50 * sc, from.y + (my - from.y) * q]); }
            zz.push([mx, my]);
            const bolt = svgEl('g', {}, g), bd = gmLine(zz);
            svgEl('path', { d: bd, fill: 'none', stroke: col, 'stroke-width': px(10 * sc), opacity: 0.45, 'stroke-linejoin': 'round' }, bolt);
            svgEl('path', { d: bd, fill: 'none', stroke: '#ffffff', 'stroke-width': px(3 * sc), 'stroke-linejoin': 'round' }, bolt);
            tl(bolt, [[0, { opacity: 0 }], [t1 - 120, { opacity: 0, easing: STEP }], [t1 - 119, { opacity: 1 }], [t1 + 60, { opacity: 0.2, easing: STEP }], [t1 + 120, { opacity: 1 }], [t1 + 500, { opacity: 0 }]]);
            const fl = svgEl('path', { d: gmRect(-pg.m, -pg.m, vw + 2 * pg.m, vh + 2 * pg.m), fill: '#fffbe6', opacity: 0 }, top);
            tl(fl, [[0, { opacity: 0 }], [t1 - 120, { opacity: 0 }], [t1 - 60, { opacity: 0.55 }], [t1 + 40, { opacity: 0.1 }], [t1 + 100, { opacity: 0.35 }], [t1 + 400, { opacity: 0 }]]);
            gmSparks(fx, mx, my, 40 * sc, t1, keep, rnd, [col, '#ffffff'], 12, 2.4 * sc);
            return;
          }
          if (i === 0) {          // fire: a flame that streaks in, leaving a burning ribbon and embers
            draw({ stroke: '#ff7a1a', 'stroke-width': px(14 * sc), opacity: 0.35 });
            draw({ stroke: '#ffd25a', 'stroke-width': px(5 * sc) });
            svgEl('path', { d: `M${px(-16 * sc)} 0 Q${px(-6 * sc)} ${px(-12 * sc)} ${px(12 * sc)} 0 Q${px(-6 * sc)} ${px(12 * sc)} ${px(-16 * sc)} 0 Z`, fill: '#ff8a2a' }, head);
            svgEl('path', { d: `M${px(-8 * sc)} 0 Q${px(-2 * sc)} ${px(-6 * sc)} ${px(8 * sc)} 0 Q${px(-2 * sc)} ${px(6 * sc)} ${px(-8 * sc)} 0 Z`, fill: '#fff1a8' }, head);
            pts.forEach((p, n) => { if (n % 2) gmSparks(fx, p.x, p.y, 18 * sc, t0 + C.elemMs * Math.pow(n / 14, 1.6), keep, rnd, ['#ff7a1a', '#ffd25a'], 3, 1.8 * sc); });
          } else if (i === 1) {   // wind: three curling lines with leaves riding them
            [-1, 0, 1].forEach((o, n) => {
              const p = draw({ stroke: n === 1 ? '#ffffff' : lt, 'stroke-width': px((n === 1 ? 2.4 : 1.6) * sc), opacity: 0.85 }, n * 60);
              p.setAttribute('transform', `translate(0 ${px(o * 10 * sc)})`);
            });
            for (let k = 0; k < 3; k++) svgEl('path', { d: gmLeafD(10 * sc), fill: GM_LEAF[3 + (k % 2)], transform: `translate(${px(-k * 14 * sc)} ${px((k - 1) * 9 * sc)}) rotate(${-90 + k * 60})` }, head);
          } else if (i === 2) {   // water: a wave ribbon with droplets flung off it
            const p = draw({ stroke: col, 'stroke-width': px(10 * sc), opacity: 0.6 });
            draw({ stroke: '#d8f0ff', 'stroke-width': px(3 * sc), 'stroke-dasharray': '1 1' });
            void p;
            svgEl('path', { d: `M${px(-14 * sc)} ${px(6 * sc)} Q${px(-4 * sc)} ${px(-14 * sc)} ${px(12 * sc)} ${px(-2 * sc)} Q${px(2 * sc)} ${px(-2 * sc)} ${px(0)} ${px(8 * sc)} Z`, fill: '#bfe4ff', stroke: col, 'stroke-width': 1.5 }, head);
            pts.forEach((p, n) => { if (n % 3 === 1) gmSparks(fx, p.x, p.y, 22 * sc, t0 + C.elemMs * Math.pow(n / 14, 1.6), keep, rnd, ['#bfe4ff', col], 3, 2.2 * sc); });
          } else {                // flowers: a stream of petals
            for (let k = 0; k < 9; k++) {
              const pt = pin(svgEl('g', {}, g)), pf = gmFlower(pt, (5 + rnd() * 4) * sc, k % 2 ? '#ffd0e6' : col, '#fff3b0'), lag = k * 55;
              void pf;
              const kk = [[0, { transform: TF(from.x, from.y, 0), opacity: 0 }], [t0 + lag, { transform: TF(from.x, from.y, 1), opacity: 1 }]];
              pts.forEach((p, n) => { if (n) kk.push([t0 + lag + C.elemMs * Math.pow(n / 14, 1.6), { transform: TF(p.x + Math.sin(n + k) * 10 * sc, p.y + Math.cos(n * 1.3 + k) * 10 * sc, 1, n * 40 + k * 30) }]); });
              kk.push([t1 + lag + 1, { transform: TF(mx, my, 0.3), opacity: 0 }]);
              tl(pt, kk);
            }
            gmFlower(head, 9 * sc, col);
          }
          tl(head, hk);
          gmSparks(fx, mx, my, 30 * sc, t1, keep, rnd, [col, lt, '#ffffff'], 10, 2.2 * sc);
        });

        // 6. five swords plunge into the ground round the key, each blade lit by its element, and a ring of light joins
        //    them; the key flares, the dusk lifts and the beasts fade back into the trees
        const [rcx, rcy] = toScreen(120, 200), rx = Math.max(box.width * 1.1, 140 * sc), ry = rx * 0.35, SL = clamp(110 * sc, 80, 190);
        const angs = [270, 215, 325, 145, 35].map(a => a * Math.PI / 180);
        // on a narrow page the ring hugs the key on the short side, so every sword stays on screen
        const rxL = Math.max(box.width * 0.62, Math.min(rx, rcx - 26 * sc)), rxR = Math.max(box.width * 0.62, Math.min(rx, vw - rcx - 26 * sc)), rxA = a => Math.cos(a) < 0 ? rxL : rxR;
        const ringD = `M${px(rcx)} ${px(rcy - ry)} A${px(rxL)} ${px(ry)} 0 0 0 ${px(rcx)} ${px(rcy + ry)} A${px(rxR)} ${px(ry)} 0 0 0 ${px(rcx)} ${px(rcy - ry)}`;
        const ringG = svgEl('g', {}, swordG);
        [[GM_GOLD, 12 * sc, 0.35], [GM_GOLD_LT, 3.5 * sc, 1]].forEach(([c, w, op]) => {
          const p = svgEl('path', { d: ringD, fill: 'none', stroke: c, 'stroke-width': px(w), opacity: op, pathLength: 1, 'stroke-dasharray': '1 1' }, ringG);
          tl(p, [[0, { strokeDashoffset: 1 }], [C.ring, { strokeDashoffset: 1, easing: 'ease-in-out' }], [C.ring + C.ringMs, { strokeDashoffset: 0 }]]);
        });
        tl(ringG, [[0, { opacity: 1 }], [C.clear, { opacity: 1 }], [E, { opacity: 0 }]]);
        const sws = angs.map((a, n) => ({ a, x: rcx + Math.cos(a) * rxA(a), y: rcy + Math.sin(a) * ry, i: GM_SWORD_ORDER[n] })).sort((p, q) => p.y - q.y);
        sws.forEach(sw => {
          const i = sw.i, t = C.swords[GM_SWORD_ORDER.indexOf(i)], depth = 0.8 + 0.2 * (sw.y - (rcy - ry)) / (2 * ry), L = SL * depth;
          const holder = pin(svgEl('g', {}, swordG)), sword = gmSword(holder, L, GM_TEAM[i]);
          const glow = svgEl('ellipse', { cx: 0, cy: px(-L * 0.4), rx: px(L * 0.16), ry: px(L * 0.5), fill: gmGlow(pg.defs, GM_TEAM[i]), opacity: 0 }, holder);
          holder.insertBefore(glow, sword.g);
          tl(holder, [[0, { transform: TF(sw.x, sw.y - vh, 1), opacity: 0 }], [t - 300, { transform: TF(sw.x, sw.y - vh, 1), opacity: 1, easing: 'cubic-bezier(.6,0,1,1)' }], [t, { transform: TF(sw.x, sw.y + 3 * sc, 1) }],
            [t + 80, { transform: TF(sw.x, sw.y, 1, 2) }], [t + 160, { transform: TF(sw.x, sw.y, 1, -1.2) }], [t + 260, { transform: TF(sw.x, sw.y, 1, 0) }],
            [C.clear, { transform: TF(sw.x, sw.y, 1), opacity: 1, easing: 'ease-in' }], [E, { transform: TF(sw.x, sw.y + L * 0.5, 1), opacity: 0 }]]);
          tl(sword.lit, [[0, { opacity: 0 }], [t + 120, { opacity: 0 }], [t + 380, { opacity: 0.95 }]]);
          tl(glow, [[0, { opacity: 0 }], [t + 120, { opacity: 0 }], [t + 380, { opacity: 0.8 }], [C.ring + 150, { opacity: 1 }], [C.clear, { opacity: 0.6 }]]);
          // dust where it bites into the ground, and the earth cracks round it
          for (let k = 0; k < 6; k++) {
            const dd = pin(svgEl('ellipse', { rx: px(9 * sc * depth), ry: px(5 * sc * depth), fill: '#7a6a50', opacity: 0 }, swordG)), dx = (k - 2.5) * 12 * sc * depth;
            tl(dd, [[0, { transform: TF(sw.x, sw.y, 0.3), opacity: 0 }], [t, { transform: TF(sw.x, sw.y, 0.3), opacity: 0.8, easing: 'ease-out' }], [t + 700, { transform: TF(sw.x + dx, sw.y - (6 + rnd() * 16) * sc, 1.6), opacity: 0 }]]);
          }
          let cr = '';
          for (let k = 0; k < 5; k++) { const a = rnd() * Math.PI * 2, l = (10 + rnd() * 16) * sc * depth; cr += `M${px(sw.x)} ${px(sw.y)} l${px(Math.cos(a) * l * 0.5)} ${px(Math.sin(a) * l * 0.2)} l${px(Math.cos(a + 0.4) * l * 0.5)} ${px(Math.sin(a + 0.4) * l * 0.2)} `; }
          const crack = svgEl('path', { d: cr, fill: 'none', stroke: GM_TEAM[i], 'stroke-width': px(2 * sc), 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1' }, swordG);
          swordG.insertBefore(crack, holder);
          tl(crack, [[0, { strokeDashoffset: 1, opacity: 1 }], [t, { strokeDashoffset: 1, opacity: 1, easing: 'ease-out' }], [t + 260, { strokeDashoffset: 0 }], [C.clear, { strokeDashoffset: 0, opacity: 1 }], [E, { strokeDashoffset: 0, opacity: 0 }]]);
          gmSparks(fx, sw.x, sw.y - 4 * sc, 24 * sc, t, keep, rnd, [GM_TEAM[i], '#ffffff'], 7, 2 * sc);
          // a pulse runs round the ring from each sword when it closes
          const pu = pin(svgEl('circle', { r: px(14 * sc), fill: gmGlow(pg.defs, GM_LIGHT[i]), opacity: 0 }, swordG));
          tl(pu, [[0, { transform: TF(sw.x, sw.y, 0.4), opacity: 0 }], [C.ring + C.ringMs, { transform: TF(sw.x, sw.y, 0.4), opacity: 0 }], [C.ring + C.ringMs + 120, { transform: TF(sw.x, sw.y, 2.4), opacity: 1 }], [C.ring + C.ringMs + 700, { transform: TF(sw.x, sw.y, 1), opacity: 0 }]]);
        });
        // the key flares when the ring closes: a gold flash and rays round it
        const flare = svgEl('g', {}, top), fr0 = C.ring + C.ringMs;
        svgEl('path', { d: gmRect(-pg.m, -pg.m, vw + 2 * pg.m, vh + 2 * pg.m), fill: GM_GOLD_LT }, flare);
        tl(flare, [[0, { opacity: 0 }], [fr0 - 40, { opacity: 0 }], [fr0 + 60, { opacity: 0.45 }], [fr0 + 600, { opacity: 0 }]]);
        const rays = around(svgEl('g', {}, fx), kx, ky);
        for (let k = 0; k < 16; k++) {
          const a = k / 16 * Math.PI * 2, l = Math.max(vw, vh) * 0.7, w = 0.045;
          svgEl('path', { d: `M${px(kx)} ${px(ky)} L${px(kx + Math.cos(a - w) * l)} ${px(ky + Math.sin(a - w) * l)} L${px(kx + Math.cos(a + w) * l)} ${px(ky + Math.sin(a + w) * l)} Z`, fill: k % 2 ? GM_GOLD : GM_GOLD_LT, opacity: 0.35 }, rays);
        }
        tl(rays, [[0, { opacity: 0, transform: 'rotate(0deg) scale(0.2)' }], [fr0, { opacity: 0, transform: 'rotate(0deg) scale(0.2)', easing: 'ease-out' }], [fr0 + 250, { opacity: 1, transform: 'rotate(8deg) scale(1)' }], [fr0 + 1300, { opacity: 0, transform: 'rotate(20deg) scale(1.1)' }]]);

        // 7. the click's effects clear for the flight; the forest stays up
        keep(fx.animate([{ opacity: 1 }, { opacity: 0 }], { duration: C.clearMs, delay: C.clear, easing: 'ease-in', fill: 'forwards' }));
        held = { pg, vw, vh, W };
      }
      await Promise.all(anims.filter(a => a.playState !== 'idle').map(a => a.finished.catch(() => {})));
    } finally {
      [emblem, ...marks].filter(Boolean).forEach(n => n.getAnimations && n.getAnimations().forEach(a => a.cancel()));
      overlay.remove();
      if (front) front.remove();
      if (held && backPage && backPage.isConnected !== false) {
        wAnims.forEach(a => a.cancel());
        if (clickG) clickG.remove();
        gmHeld = { page: backPage, pg: held.pg, W: held.W, vw: held.vw, vh: held.vh, timer: setTimeout(gmDropHeld, 15000) };
      } else {
        if (backPage) backPage.remove();
        gmDrop();
      }
    }
  }

  // ---------- flight ----------

  // Gingaman flight: the forest from the click stays up. The green falcon swoops in from off the page, takes the part
  // in its talons and carries it the whole way, a gust of leaves swirling round them. It weaves between the giant
  // trunks while branches rush past in front; dives to a river along the forest floor and skims it, spray flying;
  // climbs tracing an antler in the air, blossoms opening along the line so the antler is drawn in flowers; and bursts
  // out of a wall of mist into the bay.
  const GM_FLY = { duration: 14000 };
  let gmPlan = null, gmFly = null, gmLand = null;
  function gmHole(pg, r) { pg.cut(`M${px(r.left)} ${px(r.top)} H${px(r.left + r.width)} V${px(r.top + r.height)} H${px(r.left)} Z`); }
  // The flight path, worked out in window pixels (where the forest is) and handed over in the stage's: up out of the
  // key; a weave across the free part of the page; a dive to the river and a skim along it; a climb along an antler,
  // out and back along each of its tines; and through the mist into the bay. Sampled every few pixels and lightly
  // smoothed, each point timed by its distance from the last (plus a half) times its pace w, as the install job times it.
  function gmLinePlan(stage, start, slot, W) {
    const r = stage.getBoundingClientRect(), box = gmFlySpace(stage, r), sc = W.sc, s = W.s;
    const B = R(box.x + r.left, box.y + r.top, box.x + r.left + box.w, box.y + r.top + box.h);
    const sw = { x: slot.x + r.left, y: slot.y + r.top }, st = { x: start.x + r.left, y: start.y + r.top };
    const fr0 = gmFree(B, W.bayR), mg = clamp(26 * sc, 18, 46);
    const fr = R(fr0.x0 + mg, fr0.y0 + mg, fr0.x1 - mg, Math.min(fr0.y1, W.floorY + 20 * sc) - mg * 0.6);
    const bay = W.bayR || R(sw.x - 10, sw.y - 10, sw.x + 10, sw.y + 10);
    const dir = (bay.x0 + bay.x1) / 2 >= (fr.x0 + fr.x1) / 2 ? 1 : -1;
    // x across the free part from the bay's side (0) to the far side (1)
    const X = q => dir > 0 ? fr.x1 - fr.w * q : fr.x0 + fr.w * q;
    const yW = fr.y0 + fr.h * 0.28, amp = Math.min(fr.h * 0.13, 60 * sc), yR = fr.y1 - Math.min(fr.h * 0.07, 24 * sc);
    const raw = [{ x: st.x, y: st.y, w: 1 }], last = () => raw[raw.length - 1];
    const add = (x, y, w) => raw.push({ x, y, w });
    const bez = (c, b, n, w) => { const a = last(); for (let j = 1; j <= n; j++) { const q = j / n, v = 1 - q; add(v * v * a.x + 2 * v * q * c.x + q * q * b.x, v * v * a.y + 2 * v * q * c.y + q * q * b.y, w); } };
    const line = (b, w) => { const a = last(), n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 12)); for (let j = 1; j <= n; j++) add(a.x + (b.x - a.x) * j / n, a.y + (b.y - a.y) * j / n, w); };
    // 1. the falcon lifts it out of the key, slowly at first
    const W0 = { x: X(0.12), y: yW };
    bez({ x: st.x, y: Math.min(st.y, W0.y) - 70 * sc }, W0, 20, 1.25);
    // 2. the weave: two and a half swings across to the far side
    const weave0 = raw.length - 1, nW = Math.max(40, Math.ceil(fr.w * 0.8 / 8));
    for (let j = 1; j <= nW; j++) { const q = j / nW; add(X(0.12 + 0.8 * q), yW + Math.sin(q * Math.PI * 5) * amp, 1); }
    const weave1 = raw.length - 1;
    // 3. the dive to the river, and the skim back along it
    const R0 = { x: X(0.97), y: yR };
    bez({ x: X(1.02), y: (last().y + yR) / 2 }, R0, 16, 0.85);
    const river0 = raw.length - 1;
    // the beam's foot: where the antler stands clearest of the key
    const kx = W.keyR ? (W.keyR.x0 + W.keyR.x1) / 2 : -1e9;
    const bq = [0.46, 0.56, 0.66, 0.76].reduce((a, q) => Math.abs(X(q - 0.12) - kx) > Math.abs(X(a - 0.12) - kx) ? q : a, 0.56);
    line({ x: X(bq), y: yR }, 0.8);
    const river1 = raw.length - 1;
    // 4. the antler: its beam climbs from the river with a lean toward the bay, and the part goes out to the tip of
    //    each tine and back
    const H = Math.min(fr.h * 0.66, yR - fr.y0 - 10), Lt = clamp(Math.min(fr.w * 0.2, H * 0.4), 40, 230);
    const A0 = { x: X(bq), y: yR }, A1 = { x: X(bq - 0.24), y: yR - H }, Ac = { x: X(bq + 0.07), y: yR - H * 0.55 };
    const beam = q => { const u = 1 - q; return { x: u * u * A0.x + 2 * u * q * Ac.x + q * q * A1.x, y: u * u * A0.y + 2 * u * q * Ac.y + q * q * A1.y }; };
    const ant0 = raw.length - 1, tines = [];
    [[0.36, 0.9], [0.62, 0.75], [0.84, 0.6]].forEach(([q, k], n) => {
      for (let j = 1; j <= 10; j++) { const p = beam((n ? [0.36, 0.62, 0.84][n - 1] : 0) + (q - (n ? [0.36, 0.62, 0.84][n - 1] : 0)) * j / 10); add(p.x, p.y, 1.3); }
      const b = last(), a = -Math.PI / 2 - dir * (0.78 - n * 0.14), tip = { x: b.x + Math.cos(a) * Lt * k, y: b.y + Math.sin(a) * Lt * k };
      line(tip, 1.3); tines.push(raw.length - 1); line({ x: b.x, y: b.y }, 1.1);
    });
    for (let j = 1; j <= 8; j++) { const p = beam(0.84 + 0.16 * j / 8); add(p.x, p.y, 1.3); }
    const ant1 = raw.length - 1;
    // 5. across to the mist wall and through it into the bay
    const mx = A1.x + (sw.x - A1.x) * 0.55, M = { x: mx, y: (A1.y + sw.y) / 2 - 30 * sc };
    bez({ x: (A1.x + mx) / 2, y: Math.min(A1.y, M.y) - 50 * sc }, M, 16, 1);
    const mist = raw.length - 1;
    bez({ x: (M.x + sw.x) / 2, y: Math.min(M.y, sw.y) - 60 * sc }, sw, 20, 1);
    // dense samples, about 10 px apart, smoothed lightly
    const pts = [{ x: raw[0].x, y: raw[0].y, w: 1 }], map = [0];
    for (let i = 1; i < raw.length; i++) {
      const a = raw[i - 1], b = raw[i], m = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 10));
      for (let j = 1; j <= m; j++) pts.push({ x: a.x + (b.x - a.x) * j / m, y: a.y + (b.y - a.y) * j / m, w: b.w });
      map.push(pts.length - 1);
    }
    const prev = pts.map(p => ({ x: p.x, y: p.y }));
    for (let i = 1; i < pts.length - 1; i++) { pts[i].x = (prev[i - 1].x + 2 * prev[i].x + prev[i + 1].x) / 4; pts[i].y = (prev[i - 1].y + 2 * prev[i].y + prev[i + 1].y) / 4; }
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + (Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y) + 0.5) * pts[i].w);
    const T = cum[cum.length - 1] || 1;
    const samples = pts.map((p, i) => ({ x: p.x - r.left, y: p.y - r.top, t: cum[i] / T }));
    const ft = i => samples[map[i]].t;
    // the antler, in window pixels, for the blossoms: the beam and each tine as its own line
    const antler = [{ pts: Array.from({ length: 25 }, (_, j) => beam(j / 24)) }];
    const tineLines = tines.map((i, n) => { const tip = raw[i]; let k = i - 1; while (k > 0 && Math.hypot(raw[k].x - tip.x, raw[k].y - tip.y) < Lt * [0.9, 0.75, 0.6][n] * 0.98) k--; return [raw[k], tip]; });
    tineLines.forEach(([a, b]) => antler.push({ pts: Array.from({ length: 9 }, (_, j) => ({ x: a.x + (b.x - a.x) * j / 8, y: a.y + (b.y - a.y) * j / 8 })) }));
    return {
      stage, r, samples, route: pts.slice(1, -1).map(p => ({ x: p.x - r.left, y: p.y - r.top, w: p.w })), sc, s, fr, dir, yR, M, sw,
      weave: [ft(weave0), ft(weave1)], river: [ft(river0), ft(river1)], ant: [ft(ant0), ft(ant1)], mist: ft(mist), antler,
      blossomAt: (x, y) => {
        // the time the part passes nearest to x y, within the antler stretch
        let best = 1e9, bt = 0;
        for (let i = map[ant0]; i <= map[ant1]; i++) { const S = samples[i], d = Math.hypot(S.x + r.left - x, S.y + r.top - y); if (d < best) { best = d; bt = S.t; } }
        return bt;
      }
    };
  }
  function gmDropFly(fly) { if (!fly) return; clearTimeout(fly.timer); fly.page.remove(); }
  // the forest as the click leaves it, built afresh (for a flight or a landing with no click before it)
  function gmRebuild(page, vw, vh, keep) {
    const pg = gmPage(page, vw, vh), found = gmFindBay();
    if (found) gmLift(found.bay, found.robot);
    const W = gmWorld(pg, pg.back, vw, vh, { bay: found && found.bay.getBoundingClientRect ? found.bay.getBoundingClientRect() : null, avoid: [] });
    keep(page.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'backwards' }));
    return { pg, W };
  }

  // Cue: the click's forest is still up (built afresh, the click's end state, if it has gone); the bay is lifted.
  async function gmCue({ robot, stage, start, slot }) {
    const held = gmHeld;
    if (held) { clearTimeout(held.timer); gmHeld = null; }
    gmDropFly(gmFly); gmFly = null;
    gmDropFly(gmLand); gmLand = null;
    const [vw, vh] = held ? [held.vw, held.vh] : gmView();
    const page = held ? held.page : gmLayer(4);
    if (!page) { gmPlan = null; return; }
    const anims = [];
    let pg = held ? held.pg : null, W = held ? held.W : null;
    if (!pg) ({ pg, W } = gmRebuild(page, vw, vh, a => anims.push(a)));
    const bay = robot ? bayBox(robot).bay : null;
    if (bay && bay.getBoundingClientRect) {
      if (bay.style) gmLift(bay, robot);
      else gmHole(pg, bay.getBoundingClientRect());
      W.bayR = fromBox(bay.getBoundingClientRect());
    }
    gmPlan = stage && start && slot ? gmLinePlan(stage, start, slot, W) : null;
    if (!gmPlan) { page.remove(); gmDrop(); return; }
    const fly = { page, pg, vw, vh, W };
    fly.timer = setTimeout(() => { if (gmFly === fly) gmFly = null; gmDropFly(fly); gmDrop(); }, 30000);
    gmFly = fly;
    await Promise.all(anims.map(a => a.finished.catch(() => {})));
  }

  function gmRoute({ stage, start, slot }) {
    if (!gmPlan || gmPlan.stage !== stage) {
      if (!gmFly) return [];
      gmPlan = gmLinePlan(stage, start, slot, gmFly.W);
    }
    return gmPlan.route;
  }

  // the green falcon, wings out, facing +x, about 70 units across, centred on its back; hands back the group and its
  // two wings (each a group round its shoulder, to flap)
  function gmFalcon(parent) {
    const g = svgEl('g', {}, parent), col = GM_TEAM[1], dk = gmShade(col, -0.45), lt = GM_LIGHT[1];
    const wing = sd => {
      const w = around(svgEl('g', {}, g), -2, 0);
      svgEl('path', { d: `M-8 0 Q-6 ${-sd * 22} -24 ${-sd * 34} L-30 ${-sd * 33} L-22 ${-sd * 24} L-34 ${-sd * 26} L-26 ${-sd * 17} L-36 ${-sd * 16} L-22 ${-sd * 8} Q-14 ${-sd * 4} -8 0 Z`, fill: sd > 0 ? col : gmShade(col, -0.2), stroke: dk, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, w);
      svgEl('path', { d: `M-8 ${-sd * 2} Q-10 ${-sd * 16} -22 ${-sd * 26}`, fill: 'none', stroke: lt, 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.8 }, w);
      return w;
    };
    const far = wing(-1);
    svgEl('path', { d: 'M-30 0 L-40 -5 L-38 0 L-40 5 Z', fill: dk }, g);
    svgEl('path', { d: 'M-30 0 Q-18 -9 2 -7 Q14 -7 18 -3 Q14 4 2 6 Q-18 9 -30 0 Z', fill: col, stroke: dk, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, g);
    svgEl('path', { d: 'M-22 2 Q-8 7 6 4', fill: 'none', stroke: lt, 'stroke-width': 2.4, 'stroke-linecap': 'round' }, g);
    svgEl('circle', { cx: 15, cy: -4, r: 6.5, fill: col, stroke: dk, 'stroke-width': 1.6 }, g);
    svgEl('path', { d: 'M20 -5 L27 -2 L20 0 Z', fill: GM_GOLD, stroke: '#7a5a20', 'stroke-width': 1 }, g);
    svgEl('circle', { cx: 17, cy: -5.5, r: 1.6, fill: '#111111' }, g);
    svgEl('path', { d: 'M13 -2 Q17 0 21 -1', fill: 'none', stroke: GM_GOLD, 'stroke-width': 1.4 }, g);
    // talons, reaching down
    svgEl('path', { d: 'M-4 5 L-2 13 M-2 13 l-3 3 M-2 13 l3 3 M4 5 L6 13 M6 13 l-3 3 M6 13 l3 3', fill: 'none', stroke: GM_GOLD, 'stroke-width': 1.8, 'stroke-linecap': 'round' }, g);
    const near = wing(1);
    return { g, wings: [far, near] };
  }
  const gmFlap = (w, ms, n) => w.animate([{ transform: 'scale(1, 1)' }, { transform: 'scale(1, -0.35)', offset: 0.45 }, { transform: 'scale(1, 1)' }], { duration: ms, iterations: n, easing: 'ease-in-out' });

  // how each star beast runs: amp (bound height), step (stride), tau (how quick it closes up), sq (squash), lean
  // (how far it leans in), and rock (a knuckle-walk's roll), long (a lope's stretch) and dart (dashes ahead); el, its
  // element
  const GM_GAIT = {
    0: { amp: 0.38, step: 0.52, tau: 260, sq: 0.16, lean: 16, el: 'fire' },
    2: { amp: 0.07, step: 0.3, tau: 340, sq: 0.05, lean: 8, rock: 7, el: 'water' },
    3: { amp: 0.15, step: 0.66, tau: 220, sq: 0.07, lean: 22, long: 0.08, el: 'thunder' },
    4: { amp: 0.13, step: 0.17, tau: 120, sq: 0.06, lean: 12, dart: 0.4, el: 'petals' }
  };
  function gmTrail({ overlay, pieces, stage, duration }) {
    const plan = gmPlan, fly = gmFly;
    gmPlan = null; gmFly = null;
    if (fly) clearTimeout(fly.timer);
    const group = svgEl('g', { 'aria-hidden': 'true' });
    overlay.insertBefore(group, pieces[0] || null);
    const above = svgEl('g', { 'aria-hidden': 'true' });
    overlay.appendChild(above);
    const defs = svgEl('defs', {}, group);
    const rnd = gmRandom(19);
    const sr = stage && stage.getBoundingClientRect ? stage.getBoundingClientRect() : { left: 0, top: 0 };
    const W = fly ? fly.W : null, pdefs = fly ? fly.pg.defs : defs;
    const ok = !!(plan && W), s = W ? W.s : 1, sc = W ? W.sc : 1;
    const pageG = ok ? svgEl('g', {}, fly.pg.back) : null;
    const ms = f => f * duration;
    const toStage = (x, y) => [x - sr.left, y - sr.top];
    const [vw, vh] = fly ? [fly.vw, fly.vh] : gmView();
    let blooms = [], ripples = [], mistG = null, puffs = [], groundY = W ? W.floorY : 0;
    const runeGs = [], portalAt = [], circles = [];
    let surf = 0, stoneY = 0, stones = [];
    if (ok) {
      const fr = plan.fr;
      // the river along the floor: it fills in from the far side as the part dives, and ripples and shimmers
      const rh = clamp(30 * sc, 22, 60), ry = plan.yR + 6 * sc, e = plan.dir;
      const xa = e > 0 ? -fly.pg.m - 40 : vw + fly.pg.m + 40, xb = e > 0 ? fr.x1 + 50 * sc : fr.x0 - 50 * sc;
      const rx0 = Math.min(xa, xb), rx1 = Math.max(xa, xb), stp = 30 * sc, nS = Math.max(1, Math.round(Math.abs(xb - xa) / stp)), dx = (xb - xa) / nS;
      const bankG = svgEl('g', {}, pageG), riv = svgEl('g', {}, pageG);
      // where the free page ends well above the floor (a tall, narrow page), the river runs along a mossy bank of
      // earth, so it isn't left hanging in the air; the bank is there from the start (the beasts run along it) and the
      // river floods in over it later
      groundY = W.floorY + 4 * sc;
      if (ry < W.floorY - 60 * sc) {
        const bh = clamp(46 * sc, 34, 80), yb = ry + rh * 0.55;
        groundY = yb + 3 * sc;
        let bd = `M${px(xa)} ${px(yb)} L${px(xb)} ${px(yb)} C${px(xb + e * bh * 0.7)} ${px(yb)} ${px(xb + e * bh * 0.4)} ${px(yb + bh)} ${px(xb - e * bh * 0.2)} ${px(yb + bh)}`;
        for (let k = 1; k <= nS; k++) bd += ` Q${px(xb - dx * (k - 0.5))} ${px(yb + bh * (k % 2 ? 1.25 : 0.85))} ${px(xb - dx * k)} ${px(yb + bh)}`;
        svgEl('path', { d: bd + ' Z', fill: gmLinear(pdefs, [[0, '#4a3420'], [1, '#22160c']], 0, 0, 0, 1), stroke: '#1a1008', 'stroke-width': px(1.2 * sc) }, bankG);
        svgEl('path', { d: `M${px(xa)} ${px(yb + 2 * sc)} L${px(xb + e * bh * 0.3)} ${px(yb + 2 * sc)}`, stroke: '#3f7a3c', 'stroke-width': px(7 * sc), 'stroke-linecap': 'round' }, bankG);
        for (let k = 0; k < Math.abs(xb - xa) / (34 * sc); k++) {
          const x = xa + (xb - xa) * (k + rnd() * 0.6) / (Math.abs(xb - xa) / (34 * sc)), l = (10 + rnd() * 26) * sc;
          svgEl('path', { d: `M${px(x)} ${px(yb + bh * 0.8)} q${px(4 * sc)} ${px(l * 0.5)} ${px(-2 * sc)} ${px(l)}`, fill: 'none', stroke: rnd() < 0.5 ? '#2f5a2c' : '#3b2a1a', 'stroke-width': px(2.2 * sc), 'stroke-linecap': 'round' }, bankG);
        }
      }
      let d = `M${px(xa)} ${px(ry - rh * 0.4)}`;
      for (let k = 0; k < nS; k++) d += ` Q${px(xa + dx * (k + 0.5))} ${px(ry - rh * 0.5 - 3 * sc)} ${px(xa + dx * (k + 1))} ${px(ry - rh * 0.4)}`;
      d += ` C${px(xb + e * rh * 0.8)} ${px(ry - rh * 0.4)} ${px(xb + e * rh * 0.8)} ${px(ry + rh * 0.7)} ${px(xb)} ${px(ry + rh * 0.7)} L${px(xa)} ${px(ry + rh * 0.7)} Z`;
      svgEl('path', { d, fill: gmLinear(pdefs, [[0, '#8fd4ff'], [0.4, GM_TEAM[2]], [1, '#123a6a']], 0, 0, 0, 1), stroke: '#d8f0ff', 'stroke-width': px(1.6 * sc) }, riv);
      // stepping stones along the skim, for the wildcat to hop across (they come in with the river)
      surf = ry - rh * 0.3 - sr.top;
      {
        const xs = plan.samples.filter(S => S.t >= plan.river[0] && S.t <= plan.river[1]).map(S => S.x);
        const bs = clamp(Math.min(vw, vh) * 0.11, 42, 92), gapS = bs * 0.8;
        if (xs.length) {
          const a = Math.min(...xs) - gapS, b = Math.max(...xs) + gapS, nSt = Math.max(2, Math.round((b - a) / gapS));
          for (let k = 0; k <= nSt; k++) {
            const x = a + (b - a) * k / nSt, wx = x + sr.left;
            stones.push(x);
            stoneY = ry - rh * 0.22 - bs * 0.07 - sr.top;
            svgEl('ellipse', { cx: px(wx), cy: px(ry - rh * 0.22), rx: px(bs * 0.24), ry: px(bs * 0.085), fill: '#7d847a', stroke: '#3c423a', 'stroke-width': px(1.2 * sc) }, riv);
            svgEl('ellipse', { cx: px(wx - bs * 0.04), cy: px(ry - rh * 0.22 - bs * 0.03), rx: px(bs * 0.13), ry: px(bs * 0.035), fill: '#b4bbae', opacity: 0.8 }, riv);
          }
        }
      }
      const shim = svgEl('g', {}, riv);
      for (let k = 0; k < Math.max(8, fr.w / 50); k++) {
        const x = rx0 + rnd() * (rx1 - rx0), y = ry - rh * 0.1 + rnd() * rh * 0.6, l = (10 + rnd() * 22) * sc;
        const sh = svgEl('path', { d: `M${px(x)} ${px(y)} h${px(l)}`, stroke: '#e8f8ff', 'stroke-width': px(1.6 * sc), 'stroke-linecap': 'round', opacity: 0.6 }, shim);
        sh.animate([{ transform: 'translateX(0px)', opacity: 0.1 }, { transform: `translateX(${px(-plan.dir * 18 * sc)}px)`, opacity: 0.8 }, { transform: `translateX(${px(-plan.dir * 36 * sc)}px)`, opacity: 0.1 }], { duration: 1600 + rnd() * 900, delay: -rnd() * 1600, iterations: Math.ceil(duration / 1600) + 2 });
      }
      // it floods in from the far side, ahead of the dive
      const t0 = Math.max(0, ms(plan.weave[1]) - 1200), t1 = ms(plan.river[0]) - 100;
      riv.animate([{ transform: `translateX(${px(-e * (rx1 - rx0 + rh * 2))}px)` }, { transform: 'translateX(0px)' }], { duration: Math.max(200, t1 - t0), delay: t0, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' });
      bankG.animate([{ transform: `translateX(${px(-e * (rx1 - rx0 + 120 * sc))}px)` }, { transform: 'translateX(0px)' }], { duration: 1300, delay: 100, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' });
      ripples = { g: svgEl('g', {}, pageG), ry, last: -1 };

      // the blossoms: flowers along the antler, each opening as the part passes it
      const bG = svgEl('g', {}, pageG), bcols = ['#ffd0e6', GM_TEAM[4], '#ffffff', '#ffe0a0'];
      plan.antler.forEach((ln, n) => ln.pts.forEach((p, j) => {
        if (n === 0 && j === 0) return;
        const t = ms(plan.blossomAt(p.x, p.y)) + 80, f = pin(svgEl('g', {}, bG)), k = (n ? 0.85 : 1.1) * sc;
        gmFlower(f, (7 + rnd() * 4) * k, bcols[(j + n) % bcols.length], GM_GOLD);
        for (let q = 0; q < 2; q++) svgEl('path', { d: gmLeafD(9 * k), fill: GM_LEAF[3 + q], transform: `rotate(${q ? 140 : -140})` }, f).parentNode.insertBefore(f.lastChild, f.firstChild);
        f.style.transform = TF(p.x, p.y, 0, rnd() * 90);
        blooms.push({ el: f, t, x: p.x, y: p.y, r: rnd() * 90 });
      }));
      // the whole antler of flowers glows once its last tine is drawn
      const aglow = svgEl('g', { opacity: 0 }, pageG);
      pageG.insertBefore(aglow, bG);
      plan.antler.forEach(ln => svgEl('path', { d: gmLine(ln.pts.map(p => [p.x, p.y])), fill: 'none', stroke: GM_GOLD_LT, 'stroke-width': px(14 * sc), 'stroke-linecap': 'round', opacity: 0.35 }, aglow));
      aglow.animate([{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0.6 }], { duration: 1400, delay: ms(plan.ant[1]), fill: 'both' });

      // the mist wall: it rises across the way to the bay a little before the part gets there, and bursts open as it
      // goes through
      mistG = svgEl('g', {}, pageG);
      const mH = vh * 0.9, puffFill = gmGlow(pdefs, '#ffffff', [[0, 0.85], [0.55, 0.45], [1, 0]]);
      for (let k = 0; k < 16; k++) {
        const y = plan.M.y - mH / 2 + k / 15 * mH, x = plan.M.x + (rnd() - 0.5) * 50 * sc, rr = (55 + rnd() * 45) * sc;
        const p = pin(svgEl('ellipse', { rx: px(rr), ry: px(rr * 0.7), fill: puffFill, opacity: 0 }, mistG));
        p.style.transform = TF(x, y);
        puffs.push({ el: p, x, y, rr });
      }
      const tIn = ms(plan.mist) - 2600;
      puffs.forEach((p, k) => p.el.animate([{ opacity: 0, transform: TF(p.x, p.y + 40 * sc, 0.6) }, { opacity: 1, transform: TF(p.x, p.y, 1) }], { duration: 1200, delay: Math.max(0, tIn + k * 60), easing: 'ease-out', fill: 'both' }));
      // the trunks drift the other way as the falcon weaves past them, so the forest has depth
      const wd2 = ms(plan.weave[1]) - ms(plan.weave[0]);
      W.near.forEach(t => t.g.animate([{ transform: 'translateX(0px)' }, { transform: `translateX(${px(plan.dir * 40 * sc)}px)` }, { transform: 'translateX(0px)' }], { duration: wd2 + 1600, delay: ms(plan.weave[0]), easing: 'ease-in-out' }));
      W.mid.forEach(t => t.g.animate([{ transform: 'translateX(0px)' }, { transform: `translateX(${px(plan.dir * 16 * sc)}px)` }, { transform: 'translateX(0px)' }], { duration: wd2 + 1600, delay: ms(plan.weave[0]), easing: 'ease-in-out' }));

      // runes in the bark: on every trunk, marks of the circle's script light up gold as the part goes past it, and
      // stay glowing
      const passAt = x => {
        let best = 1e9, bt = 0;
        for (const S of plan.samples) { const d = Math.abs(S.x + plan.r.left - x); if (d < best - 0.5) { best = d; bt = S.t; } }
        return bt;
      };
      [...W.near.map(t => [t, 1]), ...W.mid.map(t => [t, 0.75])].forEach(([t, k], n) => {
        const rg = svgEl('g', { opacity: 0 }, t.g), r = clamp(t.w * 0.17, 6 * sc, 16 * sc), t0 = ms(passAt(t.x));
        [0.34, 0.5, 0.66].forEach((f, j) => gmRune(rg, n * 3 + j, t.x + (rnd() - 0.5) * t.w * 0.2, W.floorY * f, r, 1.6 * sc * k, GM_GOLD));
        rg.animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 0.6 }], { duration: 1100, delay: Math.max(0, t0 - 200), easing: 'ease-out', fill: 'both' });
        runeGs.push(rg);
      });
    }

    // branches rush past in front during the weave (stage pixels, over everything)
    if (ok) {
      const t0 = ms(plan.weave[0]), t1 = ms(plan.weave[1]);
      for (let k = 0; k < 5; k++) {
        const br = pin(svgEl('g', {}, above)), fromTop = k % 2 === 0, L = clamp(Math.min(vw, vh) * 0.42, 140, 420), y0 = fromTop ? -10 : vh + 10;
        const [bx, by] = toStage(0, y0);
        const sd = fromTop ? 1 : -1;
        svgEl('path', { d: `M0 0 Q${px(L * 0.2)} ${px(sd * L * 0.25)} ${px(L * 0.1)} ${px(sd * L * 0.55)}`, fill: 'none', stroke: '#0c1a10', 'stroke-width': px(10 * sc), 'stroke-linecap': 'round' }, br);
        for (let q = 0; q < 6; q++) gmCluster(br, L * (0.05 + q * 0.04) + (rnd() - 0.5) * 30 * sc, sd * L * (0.15 + q * 0.09), (26 + rnd() * 16) * sc, rnd, ['#06100a', '#0a1a0f', '#0f2416', '#163020', '#1d3a27']);
        const t = t0 + (t1 - t0) * (k + 0.3) / 5, xs = plan.dir > 0 ? [-L, vw + L] : [vw + L, -L];
        const [sx0] = toStage(xs[0], 0), [sx1] = toStage(xs[1], 0);
        br.animate([{ transform: TF(sx0, by, 1), opacity: 0.92 }, { transform: TF(sx1, by, 1), opacity: 0.92 }], { duration: 900 + rnd() * 300, delay: t, easing: 'linear', fill: 'both' }).finished.then(() => br.remove(), () => {});
        br.style.opacity = '0';
        void bx;
      }
    }

    // a sword circle at every turn: a ring of light stands across the way, five small swords set in it pointing in and
    // runes round it; it opens just before the part gets there, the part goes through it (the near half of the ring
    // is drawn over the part, the far half under it), it flares and it widens away
    if (ok) {
      const turns = [plan.weave[0], plan.weave[1], plan.river[0], plan.ant[0], plan.ant[1], plan.mist];
      turns.forEach((f, n) => {
        const p = gmSampleAt(plan, f), a = gmSampleAt(plan, clamp(f - 0.006, 0, 1)), b = gmSampleAt(plan, clamp(f + 0.006, 0, 1));
        const rot = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI, rr = (n === 5 ? 60 : 46) * s, rx = rr * 0.36;
        const halves = [pin(svgEl('g', {}, group)), pin(svgEl('g', {}, above))];
        const back = halves[0], front = halves[1];
        svgEl('ellipse', { rx: px(rx * 0.9), ry: px(rr * 0.92), fill: gmGlow(defs, GM_GOLD_LT, [[0, 0.35], [0.7, 0.18], [1, 0]]) }, back);
        [[back, 0], [front, 1]].forEach(([g, sw]) => {
          [[GM_GOLD, 7 * s, 0.4], [GM_GOLD_LT, 2.4 * s, 1]].forEach(([c, w, op]) => svgEl('path', { d: `M0 ${px(-rr)} A${px(rx)} ${px(rr)} 0 0 ${sw} 0 ${px(rr)}`, fill: 'none', stroke: c, 'stroke-width': px(w), opacity: op, 'stroke-linecap': 'round' }, g));
        });
        GM_ROW.forEach((i, j) => {
          const an = -Math.PI / 2 + j / 5 * Math.PI * 2 + n * 0.4, x = Math.cos(an) * rx, y = Math.sin(an) * rr;
          const hold = svgEl('g', { transform: `translate(${px(x)} ${px(y)}) rotate(${px(Math.atan2(-y, -x) * 180 / Math.PI - 90)})` }, x >= 0 ? front : back);
          const sw = gmSword(hold, rr * 0.5, GM_TEAM[i]);
          sw.lit.setAttribute('opacity', '0.95');
          const ra = an + Math.PI / 5;
          gmRune(Math.cos(ra) >= 0 ? front : back, n * 5 + j, Math.cos(ra) * rx * 1.25, Math.sin(ra) * rr * 1.12, 5.5 * s, 1.3 * s, GM_GOLD);
        });
        // the circles the beasts leap through after the falcon (all but the antler's top, where they are perched,
        // and the mist, which they leap into) stay up until the last of them is through
        const t = ms(f), held = n < 4 ? 1500 : 0, t0 = Math.max(0, t - 650), D = t + 1100 + held - t0, o = q => clamp((q - t0) / D, 0, 1);
        const kf = [{ offset: 0, transform: TF(p.x, p.y, 0.1, rot), opacity: 0 }, { offset: o(t - 180), transform: TF(p.x, p.y, 1, rot), opacity: 1 }, { offset: o(t + 60), transform: TF(p.x, p.y, 1.12, rot), opacity: 1 },
          { offset: o(t + 380), transform: TF(p.x, p.y, 1, rot), opacity: 0.9 }];
        if (held) kf.push({ offset: o(t + 380 + held), transform: TF(p.x, p.y, 1, rot), opacity: 0.9 });
        kf.push({ offset: 1, transform: TF(p.x, p.y, 1.5, rot), opacity: 0 });
        circles.push({ n, t, x: p.x, y: p.y, rot, rr, rx });
        halves.forEach(g => { g.style.opacity = '0'; g.animate(kf, { duration: D, delay: t0, easing: 'ease-out', fill: 'forwards' }); });
        portalAt.push({ t, x: p.x, y: p.y });
      });
    }

    // the gust of leaves round the part (under the pieces), and the falcon that carries it (over them)
    const gust = pin(svgEl('g', {}, group)), spin = around(svgEl('g', {}, gust), 0, 0);
    for (let k = 0; k < 9; k++) {
      const a = k / 9 * Math.PI * 2, rr = (24 + (k % 3) * 7) * s;
      svgEl('path', { d: gmLeafD((9 + (k % 3) * 2) * s), fill: GM_LEAF[2 + (k % 3)], stroke: '#0c2414', 'stroke-width': 0.6, transform: `translate(${px(Math.cos(a) * rr)} ${px(Math.sin(a) * rr * 0.75)}) rotate(${px(a * 180 / Math.PI + 90)})` }, spin);
    }
    spin.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 1800, iterations: Math.ceil(duration / 1800) + 4, easing: 'linear' });
    gust.style.opacity = '0';
    const fal = pin(svgEl('g', {}, above)), F = gmFalcon(fal);
    const fk = 1.4 * s;
    F.wings.forEach(w => gmFlap(w, 420, Math.ceil(duration / 420) + 8));
    fal.style.transform = TF(-200, -200, fk);
    // the star beasts run through the forest under the falcon, bounding along the floor (or the river bank) behind the
    // part, and the five swords chase them through the air, each after its own beast (the green one after the falcon),
    // point first with a streak of its colour behind; at the mist they all leap into it and are gone
    const runners = [], blades = [], fires = [], obstacles = [];
    if (ok) {
      const bsz = clamp(Math.min(vw, vh) * 0.11, 42, 92), kb = bsz / 100, fr = plan.fr;
      const lo = fr.x0 - sr.left + bsz * 0.45, hi = Math.max(lo, fr.x1 - sr.left - bsz * 0.45), gy = groundY - sr.top;
      const runG = svgEl('g', {}, group), bladeG = svgEl('g', {}, group);
      group.insertBefore(bladeG, gust); group.insertBefore(runG, bladeG);
      // front to back behind the part: lion, wolf, wildcat, gorilla
      [0, 3, 4, 2].forEach((i, j) => {
        const g = pin(svgEl('g', {}, runG)), b = gmBeast(g, i, false), x0 = plan.dir > 0 ? -bsz * (1.5 + j) : vw + bsz * (1.5 + j);
        // a clip at the water line, in the beast's own units, so a swimmer or a wader sinks into the river
        const cid = randomId('gm-wade-'), cp = svgEl('clipPath', { id: cid }, defs);
        const clipR = svgEl('rect', { x: -120, y: -400, width: 240, height: 2000 }, cp);
        b.g.setAttribute('clip-path', `url(#${cid})`);
        g.style.transform = TF(x0, gy, kb);
        runners.push({ g, i, j, x: x0, y: gy, rx: x0, ry: gy, ph: j * 1.3, lean: 0, op: 1, go: 500 + j * 220, hist: [], clipR, clipH: 2000, leaps: [], leap: null, lastSp: 0, lastRip: 0, sx: kb, sy: kb });
      });
      const SL = clamp(bsz * 0.95, 44, 90);
      [1, 0, 3, 4, 2].forEach((i, j) => {
        const g = pin(svgEl('g', {}, bladeG)), tail = svgEl('path', { fill: 'none', stroke: GM_TEAM[i], 'stroke-width': px(4 * s), 'stroke-linecap': 'round', opacity: 0.5 }, bladeG);
        const glow = svgEl('ellipse', { cx: 0, cy: px(-SL * 0.42), rx: px(SL * 0.15), ry: px(SL * 0.48), fill: gmGlow(defs, GM_TEAM[i]), opacity: 0.8 }, g), sw = gmSword(g, SL, GM_TEAM[i]);
        void glow;
        sw.lit.setAttribute('opacity', '0.95');
        bladeG.insertBefore(tail, g);
        g.style.opacity = '0'; tail.style.opacity = '0';
        blades.push({ g, tail, i, who: i === 1 ? null : runners.find(r => r.i === i), lag: 300 + j * 40, ang: 90, hist: [] });
      });
      runners.forEach(r => { r.bsz = bsz; r.kb = kb; r.lo = lo; r.hi = hi; r.gy = gy; });
      blades.forEach(b => { b.up = b.who ? bsz * 1.15 : 34 * s; });
      const byI = i => runners.find(r => r.i === i);
      // through the circles: each beast leaps through every circle after the falcon, in turn, and the one whose
      // element it is lets it out as it goes through (fire, thunder, water, petals)
      const ELEM = { 0: [0, 'fire'], 1: [3, 'thunder'], 2: [2, 'water'], 3: [4, 'petals'] };
      circles.filter(c => c.n < 4).forEach(c => runners.forEach(r => {
        const h = Math.max(0, gy - c.y), dur = clamp(520 + h * 1.1, 560, 1250);
        r.leaps.push({ c, tP: c.t + 300 + r.j * 240, dur, el: ELEM[c.n][0] === r.i ? ELEM[c.n][1] : null });
      }));
      // the antler's top: the lion lands on it and roars fire up through the circle there
      const top = circles.find(c => c.n === 4);
      if (top) fires.push({ t: top.t + 420, c: top, who: byI(0) });
      // the river: from just after each one's leap into it until the antler, each crosses in its own way
      runners.forEach(r => { r.rv0 = ms(plan.river[0]) + 650 + r.j * 260; r.rv1 = Math.max(ms(plan.river[1]) + r.j * 160, r.rv0 + 2000); });
      // up the antler: each climbs to its own perch, hopping from flower to flower once the falcon has drawn it
      const exitAt = ms(plan.mist - 0.025), A = plan.antler.map(ln => ln.pts.map(p => ({ x: p.x - sr.left, y: p.y - sr.top })));
      const beam = q => A[0][Math.round(clamp(q, 0, 1) * (A[0].length - 1))], tine = n => A[1 + n] || A[0];
      const tipT = n => ms(plan.blossomAt(tine(n)[tine(n).length - 1].x + sr.left, tine(n)[tine(n).length - 1].y + sr.top));
      // the wolf and the wildcat take the low tines, the gorilla the high one, the lion the top of the beam (the
      // swimmers last out of the water)
      const route = {
        3: [tipT(0) + 120, [beam(0.18), tine(0)[0], tine(0)[tine(0).length - 1]]],
        4: [tipT(1) + 120, [beam(0.3), tine(1)[0], tine(1)[tine(1).length - 1]]],
        2: [tipT(2) + 120, [beam(0.4), beam(0.7), tine(2)[0], tine(2)[tine(2).length - 1]]],
        0: [ms(plan.ant[1]) + 150 - 4 * 380, [beam(0.3), beam(0.6), beam(0.85), beam(1)]]
      };
      runners.forEach(r => {
        const [t0, pts] = route[r.i];
        let hop = 380;
        if (t0 + pts.length * hop > exitAt - 120) hop = Math.max(200, (exitAt - 120 - t0) / pts.length);
        r.climb = { t0: Math.min(t0, exitAt - 120 - pts.length * hop), pts, hop, at: null };
      });
      // clear the path: fallen logs and roots across the floor ahead, each knocked away by its own beast, who
      // surges to the front for it: the lion swipes, the wolf rams, the gorilla smashes, the wildcat pounces
      const obsG = svgEl('g', {}, group);
      group.insertBefore(obsG, runG);
      const Xw = q => plan.dir > 0 ? fr.x1 - fr.w * q : fr.x0 + fr.w * q;
      [[0.3, 0], [0.47, 3], [0.64, 2], [0.81, 4]].forEach(([q, who], k) => {
        const ox = Xw(q) - sr.left;
        let best = 1e9, ft = plan.weave[0];
        plan.samples.forEach(S => { if (S.t >= plan.weave[0] && S.t <= plan.weave[1] && Math.abs(S.x - ox) < best) { best = Math.abs(S.x - ox); ft = S.t; } });
        const g = pin(svgEl('g', {}, obsG)), L = bsz * 1.25, hh = bsz * 0.24;
        if (k % 2 === 0) {
          svgEl('path', { d: `M${px(-L / 2)} ${px(-hh)} H${px(L / 2)} A${px(hh * 0.45)} ${px(hh / 2)} 0 0 1 ${px(L / 2)} 0 H${px(-L / 2)} Z`, fill: '#5a3a20', stroke: '#24150a', 'stroke-width': px(1.4 * s) }, g);
          svgEl('ellipse', { cx: px(-L / 2), cy: px(-hh / 2), rx: px(hh * 0.45), ry: px(hh / 2), fill: '#c89a60', stroke: '#24150a', 'stroke-width': px(1.2 * s) }, g);
          svgEl('ellipse', { cx: px(-L / 2), cy: px(-hh / 2), rx: px(hh * 0.22), ry: px(hh * 0.25), fill: 'none', stroke: '#8a6236', 'stroke-width': px(1 * s) }, g);
          svgEl('path', { d: `M${px(-L * 0.3)} ${px(-hh)} q${px(L * 0.2)} ${px(-hh * 0.5)} ${px(L * 0.5)} 0`, fill: 'none', stroke: '#3f7a3c', 'stroke-width': px(4 * s), 'stroke-linecap': 'round' }, g);
          svgEl('path', { d: `M${px(L * 0.1)} ${px(-hh)} l${px(L * 0.08)} ${px(-hh * 0.9)} M${px(L * 0.18)} ${px(-hh * 1.5)} l${px(L * 0.07)} ${px(-hh * 0.2)}`, fill: 'none', stroke: '#3b2412', 'stroke-width': px(2.2 * s), 'stroke-linecap': 'round' }, g);
        } else {
          [[-0.45, 0.2, 1.1], [-0.1, 0.5, 1.3], [0.2, 0.45, 0.9]].forEach(([a, w, hk]) => svgEl('path', { d: `M${px(L * a)} 0 C${px(L * a)} ${px(-hh * 2.4 * hk)} ${px(L * (a + w))} ${px(-hh * 2.4 * hk)} ${px(L * (a + w))} 0`, fill: 'none', stroke: '#4a3020', 'stroke-width': px(5 * s), 'stroke-linecap': 'round' }, g));
          svgEl('path', { d: `M${px(-L * 0.5)} 0 H${px(L * 0.55)}`, stroke: '#2c1a0c', 'stroke-width': px(3 * s), 'stroke-linecap': 'round' }, g);
        }
        // they come just ahead of the pack: a log drops out of the canopy, a root heaves up out of the ground
        const tH = ms(ft) + 220, wd = -plan.dir;
        g.style.transform = TF(ox, gy);
        if (k % 2 === 0) {
          g.animate([{ transform: TF(ox, -sr.top - bsz * 2, 1, -50 * wd) }, { transform: TF(ox, gy, 1, 0), offset: 0.75, easing: 'ease-out' }, { transform: TF(ox, gy - 8 * s, 1, 4 * wd), offset: 0.88 }, { transform: TF(ox, gy) }],
            { duration: 560, delay: Math.max(0, tH - 1150), easing: 'ease-in', fill: 'backwards' });
        } else {
          g.animate([{ transform: TF(ox, gy, 1, 0, 0.01) }, { transform: TF(ox, gy, 1, 0, 1.15), offset: 0.7 }, { transform: TF(ox, gy) }],
            { duration: 520, delay: Math.max(0, tH - 1100), easing: 'ease-out', fill: 'backwards' });
        }
        obstacles.push({ g, x: ox, y: gy, who: byI(who), tH, done: false, k, land: Math.max(0, tH - 1150) + 420 });
      });
      obstacles.forEach(o => { o.who.rush = o; });
    }
    const atLag = (hist, t) => {
      if (!hist.length) return null;
      let k = hist.length - 1;
      while (k > 0 && hist[k].t > t) k--;
      const a = hist[k], b = hist[Math.min(k + 1, hist.length - 1)], q = b.t > a.t ? clamp((t - a.t) / (b.t - a.t), 0, 1) : 0;
      return { x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q, op: a.op };
    };
    // a circle flashes in a beast's colour as it goes through
    const flashRing = (c, i) => {
      const g = pin(svgEl('g', {}, above));
      [[GM_TEAM[i], 5], ['#ffffff', 1.6]].forEach(([col, w]) => svgEl('ellipse', { rx: px(c.rx), ry: px(c.rr), fill: 'none', stroke: col, 'stroke-width': px(w * s) }, g));
      g.animate([{ transform: TF(c.x, c.y, 1, c.rot), opacity: 1 }, { transform: TF(c.x, c.y, 1.3, c.rot), opacity: 0 }], { duration: 520, easing: 'ease-out', fill: 'forwards' }).finished.then(() => g.remove(), () => {});
      gmSparks(group, c.x, c.y, c.rr * 0.9, 0, a => a, rnd, [GM_TEAM[i], GM_LIGHT[i], '#ffffff'], 8, 2.2 * s);
    };
    const falHist = [];
    let lastT = 0, exitT = null;
    const spray = svgEl('g', {}, group);
    const clock = svgEl('g', {}, group).animate([{ opacity: 1 }, { opacity: 1 }], { duration: duration * 1.3, fill: 'forwards' });
    const done = new Set();
    let alive = true, raf = 0, bi = 0, lastP = null, face = 1, lastSpray = -1;
    blooms.sort((a, b) => a.t - b.t);
    // where the falcon comes from: off the page on the far side, high up
    const [enX, enY] = ok ? toStage(plan.dir > 0 ? -120 : vw + 120, -80) : [-120, -80];
    const holdY = 26 * s;
    (function frame() {
      if (!alive) return;
      const t = +clock.currentTime || 0, f = t / duration;
      if (ok) {
        const p = gmSampleAt(plan, clamp(f, 0, 1)), q = gmSampleAt(plan, clamp(f + 0.004, 0, 1));
        const vx = q.x - p.x, vy = q.y - p.y;
        if (Math.abs(vx) > 0.6) face = vx > 0 ? 1 : -1;
        const tilt = clamp(Math.atan2(vy, Math.abs(vx) + 0.001) * 180 / Math.PI * 0.6, -35, 35) * face;
        let fx = p.x, fy = p.y - holdY;
        if (t < 900) { const u = ease(t / 900); fx = enX + (fx - enX) * u; fy = enY + (fy - enY) * u; if (t < 880) face = plan.dir > 0 ? 1 : -1; }
        fal.style.transform = TF(fx, fy, face * fk, tilt, fk);
        // the beasts: each eases toward its place behind the part, bounding as it goes and leaning into its run
        const dt = clamp(t - lastT, 0, 80);
        lastT = t;
        if (exitT == null && f >= plan.mist - 0.025) exitT = t;
        obstacles.forEach(o => {
          if (!o.landed && t >= o.land) { o.landed = true; gmSparks(group, o.x, o.y, 30 * s, 0, a => a, rnd, ['#8a6236', '#5a3a20', GM_LEAF[3]], 8, 2 * s); }
        });
        runners.forEach(r => {
          let x, y, sx = r.kb, sy = r.kb, clipAt = 2000;
          const G = GM_GAIT[r.i], bsz = r.bsz;
          if (exitT != null && t > exitT + r.j * 90) {
            // into the mist: the last circle flashes in each one's colour as it goes through, and each lets out its
            // element on the way
            if (r.ex == null) { r.ex = r.rx; r.ey = r.ry; r.leap = null; }
            const u = clamp((t - exitT - r.j * 90) / 650, 0, 1), M = { x: plan.M.x - sr.left, y: plan.M.y - sr.top };
            x = r.ex + (M.x - r.ex) * ease(u); y = r.ey + (M.y - r.ey) * ease(u) - Math.sin(u * Math.PI) * bsz * 1.2;
            r.op = 1 - clamp((u - 0.55) / 0.45, 0, 1);
            r.lean = -face * 20 * u;
            sx *= r.k2 || 1; sy *= r.k2 || 1;
            if (u >= 0.5 && !r.misted) {
              r.misted = true;
              const c = circles.find(q => q.n === 5);
              if (c) flashRing(c, r.i);
              gmElement(group, GM_GAIT[r.i].el, x, y - 60 * r.kb, plan.sw.x - sr.left - x, plan.sw.y - sr.top - y, s, rnd, 0.6);
            }
          } else if (r.climb.at != null || (t >= r.climb.t0 && !r.leap)) {
            // up the antler: hop by hop to its perch, petals bursting where it lands, then waits there
            const C = r.climb;
            if (C.at == null) { C.at = t; C.from = { x: r.rx, y: r.ry }; C.k = 0; }
            const k = Math.min(Math.floor((t - C.at) / C.hop), C.pts.length);
            while (C.k < k) { const L = C.pts[C.k++]; gmSparks(group, L.x, L.y, 22 * s, 0, a => a, rnd, ['#ffd0e6', GM_TEAM[4], '#ffffff', GM_LIGHT[r.i]], 8, 2 * s); }
            const sc2 = 1 - 0.18 * clamp((t - C.at) / (C.hop * C.pts.length), 0, 1);
            if (k >= C.pts.length) {
              const P = C.pts[C.pts.length - 1];
              x = P.x; y = P.y - Math.abs(Math.sin(t / 420 + r.j)) * 2 * s;
              r.lean *= 0.9;
            } else {
              const a = k ? C.pts[k - 1] : C.from, b = C.pts[k], u = (t - C.at - k * C.hop) / C.hop, hgt = Math.max(bsz * 0.3, (a.y - b.y) * 0.35);
              x = a.x + (b.x - a.x) * ease(u); y = a.y + (b.y - a.y) * u - Math.sin(u * Math.PI) * hgt;
              r.lean += (clamp((b.x - a.x) * 0.25, -20, 20) - r.lean) * 0.3;
              sy *= 1 + 0.1 * Math.sin(u * Math.PI); sx *= 1 - 0.06 * Math.sin(u * Math.PI);
            }
            sx *= sc2; sy *= sc2; r.k2 = sc2;
            r.x = x;
          } else {
            // the run, in each one's own way: the lion bounds, the gorilla knuckle-walks, the wolf lopes long and
            // low, the wildcat darts ahead and checks
            const gap = bsz * 0.85, back = face > 0 ? 3 - r.j : r.j;
            const dart = G.dart ? face * bsz * G.dart * (((t / 700 + r.j * 0.37) % 1) < 0.45 ? 1 : -0.3) : 0;
            const tx = t < r.go ? r.x : clamp(p.x - face * bsz * (0.75 + r.j * 0.95) + dart, r.lo + back * gap, r.hi - (3 - back) * gap), dx = (tx - r.x) * (1 - Math.exp(-dt / G.tau));
            r.x += dx;
            const v = dt ? dx / dt : 0, mv = clamp(Math.abs(v) * 5, 0, 1);
            r.ph += Math.abs(dx) / (bsz * G.step);
            const bob = Math.abs(Math.sin(r.ph));
            x = r.x;
            y = r.gy - bob * bsz * G.amp * mv;
            r.lean += (clamp(v * 40, -1, 1) * G.lean + (G.rock ? Math.sin(r.ph) * G.rock * mv : 0) - r.lean) * 0.2;
            const st = mv * (bob - 0.4) * G.sq;
            sx *= 1 - st * 0.6 + (G.long || 0) * mv; sy *= 1 + st - (G.long || 0) * 0.7 * mv;
            // the river: the lion swims, the gorilla wades, the wolf leaps it in long bounds, the wildcat hops the stones
            const w = clamp(Math.min((t - r.rv0) / 380, (r.rv1 - t) / 380), 0, 1);
            if (w > 0) {
              const ww = ease(w);
              let wx = x, wy, onStone = false;
              if (r.i === 0) wy = surf + bsz * 0.56 + Math.sin(t / 260 + r.j) * 1.5 * s;
              else if (r.i === 2) wy = surf + bsz * 0.36 - bob * bsz * 0.05;
              else if (r.i === 3) wy = surf + bsz * 0.04 - bob * bsz * 0.55 * mv;
              else {
                if (stones.length > 1) {
                  const g0 = stones[0], gp = stones[1] - stones[0], f2 = clamp((x - g0) / gp, 0, stones.length - 1), k = Math.min(Math.floor(f2), stones.length - 2), q = f2 - k;
                  const qh = clamp((q - 0.55) / 0.45, 0, 1);
                  wx = g0 + (k + ease(qh)) * gp; wy = stoneY - Math.sin(qh * Math.PI) * bsz * 0.32;
                  onStone = qh < 0.04;
                } else wy = stoneY;
              }
              x += (wx - x) * ww; y += (wy - y) * ww;
              clipAt = surf + (1 - ww) * bsz * 2;
              // spray and rings on the water
              if (ww > 0.5 && mv > 0.2) {
                if ((r.i === 0 || r.i === 2) && t - r.lastRip > 300) {
                  r.lastRip = t;
                  const rg = pin(svgEl('ellipse', { rx: px(bsz * 0.35), ry: px(bsz * 0.08), fill: 'none', stroke: '#e8f8ff', 'stroke-width': px(1.4 * s) }, spray));
                  rg.animate([{ transform: TF(x, surf, 0.5), opacity: 0.9 }, { transform: TF(x, surf, 1.8), opacity: 0 }], { duration: 900, easing: 'ease-out', fill: 'forwards' }).finished.then(() => rg.remove(), () => {});
                }
                const touch = r.i === 3 ? bob < 0.12 : r.i === 2 ? bob > 0.9 : r.i === 4 ? onStone && ww > 0.9 : false;
                if (touch && t - r.lastSp > (r.i === 3 ? 240 : 320)) {
                  r.lastSp = t;
                  for (let q = 0; q < (r.i === 4 ? 2 : 4); q++) {
                    const d = pin(svgEl('circle', { r: px((1.6 + rnd() * 1.4) * s), fill: q % 2 ? '#d8f0ff' : '#ffffff' }, spray)), ddx = (rnd() - 0.5) * bsz * 0.8, up = (10 + rnd() * 18) * s;
                    d.animate([{ transform: TF(x, surf), opacity: 1 }, { transform: TF(x + ddx * 0.6, surf - up, 1), opacity: 1, offset: 0.5 }, { transform: TF(x + ddx, surf + 6 * s, 0.6), opacity: 0 }], { duration: 560, easing: 'ease-out', fill: 'forwards' }).finished.then(() => d.remove(), () => {});
                  }
                }
              }
            }
            // clear the path: it surges to the front for its log or root and knocks it out of the way
            const o = r.rush;
            if (o && t > o.tH - 450 && t < o.tH + 550) {
              const bl = t < o.tH ? ease((t - (o.tH - 450)) / 450) : 1 - ease((t - o.tH) / 550), wd = -plan.dir;
              x += (o.x - wd * bsz * 0.4 - x) * bl;
              const u = clamp((t - (o.tH - 380)) / 380, 0, 1);
              if (r.i === 2 || r.i === 4) y -= Math.sin(u * Math.PI) * bsz * (r.i === 2 ? 0.5 : 0.45) * bl;
              r.lean += (wd * (r.i === 3 ? 26 : r.i === 0 ? 30 : 12) * bl - r.lean) * 0.3;
              if (t >= o.tH && !o.done) {
                o.done = true;
                const dd = (150 + rnd() * 60) * s, spn = wd * (200 + rnd() * 160);
                o.g.animate([{ transform: TF(o.x, o.y), opacity: 1 }, { transform: TF(o.x + wd * dd * 0.6, o.y - (r.i === 2 ? 60 : 130) * s, 0.9, spn * 0.5), opacity: 1, offset: 0.45 }, { transform: TF(o.x + wd * dd, o.y + 40 * s, 0.7, spn), opacity: 0 }], { duration: 900, easing: 'ease-out', fill: 'forwards' });
                gmSparks(group, o.x, o.y - bsz * 0.15, 40 * s, 0, a => a, rnd, [GM_LEAF[3], GM_LEAF[4], '#8a6236', GM_LIGHT[r.i]], 12, 2.4 * s);
              }
            }
            // a leap through a circle, the circle flashing its colour as it goes through
            if (!r.leap) {
              while (r.leaps.length && t >= r.leaps[0].tP - r.leaps[0].dur / 2) {
                const L = r.leaps.shift(), late = t - (L.tP - L.dur / 2);
                if (late > 500 || r.climb.at != null) { if (L.el) gmElement(group, L.el, x, y - 60 * r.kb, L.c.x - x, L.c.y - y, s, rnd); continue; }
                const S = { x, y }, dl = Math.sign(L.c.x - S.x) || face, E = { x: clamp(L.c.x + dl * Math.max(bsz * 1.2, Math.abs(L.c.x - S.x) * 0.8), r.lo, r.hi), y: r.gy };
                r.leap = Object.assign(L, { S, E, at: t, Q: { x: 2 * L.c.x - (S.x + E.x) / 2, y: 2 * L.c.y - (S.y + E.y) / 2 }, through: false });
                break;
              }
            }
            const L = r.leap;
            if (L) {
              const u = clamp((t - L.at) / L.dur, 0, 1), v2 = 1 - u;
              x = v2 * v2 * L.S.x + 2 * v2 * u * L.Q.x + u * u * L.E.x;
              y = v2 * v2 * L.S.y + 2 * v2 * u * L.Q.y + u * u * L.E.y;
              const tdx = 2 * v2 * (L.Q.x - L.S.x) + 2 * u * (L.E.x - L.Q.x), tdy = 2 * v2 * (L.Q.y - L.S.y) + 2 * u * (L.E.y - L.Q.y);
              r.lean += (clamp(Math.atan2(tdy, Math.abs(tdx) + 0.001) * 90 / Math.PI, -30, 30) * (tdx >= 0 ? 1 : -1) - r.lean) * 0.3;
              sx = r.kb * 0.94; sy = r.kb * 1.1;
              if (u >= 0.5 && !L.through) {
                L.through = true;
                flashRing(L.c, r.i);
                if (L.el) gmElement(group, L.el, x, y - 60 * r.kb, L.E.x - L.S.x, L.E.y - L.S.y - bsz, s, rnd);
              }
              if (u >= 1) { r.leap = null; r.x = L.E.x; }
            }
          }
          // the lion's fire at the antler's top, from its perch
          while (fires.length && fires[0].t <= t) { const F2 = fires.shift(), wh = F2.who; if (wh) { const hx = wh.rx, hy = wh.ry - 60 * wh.kb, far = Math.hypot(F2.c.x - hx, F2.c.y - hy) > wh.bsz; gmElement(group, 'fire', hx, hy, far ? F2.c.x - hx : plan.sw.x - sr.left - hx, far ? F2.c.y - hy : -wh.bsz * 2, s, rnd); } }
          r.rx = x; r.ry = y;
          r.g.style.transform = TF(x, y, sx, r.lean, sy);
          r.g.style.opacity = String(r.op);
          // the water line, in the beast's own units
          const cl = clipAt >= 1999 ? 2000 : Math.round(clamp((clipAt - y) / ((sy + sx) / 2) + 400, 0, 2000));
          if (cl !== r.clipH) { r.clipH = cl; r.clipR.setAttribute('height', cl); }
          r.hist.push({ t, x, y, op: r.op });
          if (r.hist.length > 90) r.hist.shift();
        });
        falHist.push({ t, x: fx, y: fy, op: exitT != null ? 1 - clamp((t - exitT) / 650, 0, 1) : 1 });
        if (falHist.length > 90) falHist.shift();
        // the swords: each where its beast was a moment ago, above it, pointing the way it is going
        blades.forEach(b => {
          const h = b.who ? b.who.hist : falHist, at = atLag(h, t - b.lag), was = atLag(h, t - b.lag - 140), far = atLag(h, t - b.lag - 260);
          if (!at || !was) return;
          const x = at.x, y = at.y - b.up, vx = at.x - was.x, vy = at.y - was.y, sp = Math.hypot(vx, vy);
          const want = sp > 3 ? Math.atan2(vy, vx) * 180 / Math.PI - 90 : 0;
          let dA = ((want - b.ang) % 360 + 540) % 360 - 180;
          b.ang += dA * 0.18;
          const op = t < 300 ? 0 : at.op;
          b.g.style.transform = TF(x, y, 1, b.ang);
          b.g.style.opacity = String(op);
          if (far) {
            // a short tail: never longer than a sword or two, however fast the beast goes
            const tx = far.x - x, ty = far.y - b.up - y, tL = Math.hypot(tx, ty), kT = tL > 80 * s ? 80 * s / tL : 1;
            const mx = x + (was.x - x) * kT, my = y + (was.y - b.up - y) * kT;
            b.tail.setAttribute('d', `M${px(x + tx * kT)} ${px(y + ty * kT)} Q${px(mx)} ${px(my)} ${px(x)} ${px(y)}`);
          }
          b.tail.style.opacity = String(op * clamp(sp / 8, 0, 1));
        });
        // a flash as the part goes through each sword circle
        while (portalAt.length && portalAt[0].t <= t) {
          const pc = portalAt.shift();
          gmSparks(group, pc.x, pc.y, 46 * s, 0, a => a, rnd, [GM_GOLD_LT, '#ffffff', GM_GOLD], 12, 2.4 * s);
        }
        gust.style.transform = TF(p.x, p.y);
        gust.style.opacity = t > 700 ? '1' : String(clamp((t - 300) / 400, 0, 1));
        lastP = p;
        // the blossoms open as the part passes
        while (bi < blooms.length && blooms[bi].t <= t) {
          const b = blooms[bi++];
          b.el.animate([{ transform: TF(b.x, b.y, 0, b.r) }, { transform: TF(b.x, b.y, 1.35, b.r + 50) }, { transform: TF(b.x, b.y, 1, b.r + 40) }], { duration: 420, easing: 'ease-out', fill: 'forwards' });
          if (bi % 3 === 0) gmSparks(group, ...toStage(b.x, b.y), 16 * s, 0, a => a, rnd, ['#ffd0e6', '#ffffff'], 4, 1.8 * s);
        }
        // the river: spray behind the part and rings on the water while it skims
        if (f >= plan.river[0] - 0.005 && f <= plan.river[1] + 0.005 && t - lastSpray > 90) {
          lastSpray = t;
          for (let k = 0; k < 3; k++) {
            const d = pin(svgEl('circle', { r: px((1.6 + rnd() * 1.6) * s), fill: k % 2 ? '#d8f0ff' : '#ffffff' }, spray)), dx = -face * (10 + rnd() * 26) * s, up = (14 + rnd() * 26) * s;
            d.animate([{ transform: TF(p.x, p.y + 8 * s), opacity: 1 }, { transform: TF(p.x + dx * 0.6, p.y - up, 1), opacity: 1, offset: 0.5 }, { transform: TF(p.x + dx, p.y + 10 * s, 0.6), opacity: 0 }], { duration: 650, easing: 'ease-out', fill: 'forwards' }).finished.then(() => d.remove(), () => {});
          }
          const [wx] = [p.x + sr.left], rg = around(svgEl('ellipse', { cx: px(wx), cy: px(ripples.ry - 2 * sc), rx: px(10 * sc), ry: px(3 * sc), fill: 'none', stroke: '#e8f8ff', 'stroke-width': px(1.4 * sc) }, ripples.g), wx, ripples.ry);
          rg.animate([{ transform: 'scale(0.4)', opacity: 0.9 }, { transform: 'scale(2.6)', opacity: 0 }], { duration: 900, easing: 'ease-out', fill: 'forwards' }).finished.then(() => rg.remove(), () => {});
        }
        if (f >= plan.river[0] && !done.has('splash')) {
          done.add('splash');
          gmSparks(group, p.x, p.y + 6 * s, 40 * s, 0, a => a, rnd, ['#ffffff', '#a8ccff', GM_TEAM[2]], 14, 2.6 * s);
        }
        // through the mist: it bursts open round the part
        if (f >= plan.mist - 0.01 && !done.has('mist')) {
          done.add('mist');
          const [mx, my] = [plan.M.x, plan.M.y];
          puffs.forEach(pf => {
            const a = Math.atan2(pf.y - my, pf.x - mx), d = (120 + rnd() * 120) * sc;
            pf.el.animate([{ opacity: 1, transform: TF(pf.x, pf.y, 1) }, { opacity: 0, transform: TF(pf.x + Math.cos(a) * d, pf.y + Math.sin(a) * d * 0.6, 1.7) }], { duration: 1100, easing: 'ease-out', fill: 'forwards' });
          });
          gmSparks(group, p.x, p.y, 60 * s, 0, a => a, rnd, ['#ffffff', GM_MIST], 16, 3.2 * s);
        }
      }
      raf = requestAnimationFrame(frame);
    })();
    return () => {
      alive = false; cancelAnimationFrame(raf);
      // the flight overlay hides at contact, so the leaves and the sparks fade on a layer of their own; the falcon is
      // handed to the landing, which flies it to its branch
      const layer = svgEl('svg', { 'aria-hidden': 'true' });
      layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:6';
      stage.appendChild(layer); layer.appendChild(group);
      above.remove();
      group.animate([{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }], { duration: 1000, fill: 'forwards' }).finished.then(() => layer.remove(), () => layer.remove());
      if (pageG) pageG.animate([{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }], { duration: 1600, fill: 'forwards' }).finished.then(() => pageG.remove(), () => {});
      if (fly) {
        if (ok && lastP) fly.falconAt = [lastP.x + sr.left, lastP.y + sr.top - holdY, face];
        gmLand = fly;
        fly.timer = setTimeout(() => {
          if (gmLand !== fly) return;
          gmLand = null;
          gmShowArt(900);
          fly.page.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' }).finished.then(() => { fly.page.remove(); gmDrop(); }, () => { fly.page.remove(); gmDrop(); });
        }, 1500);
      }
      void sc;
    };
  }

  // ---------- landing ----------

  // Gingaman landing: a great tree grows up behind the robot, its roots spreading over the floor and its branches
  // reaching out past the bay; a wreath of vines and leaves winds round the robot's neck and hardens into the steel
  // collar; the star beasts come out on the branches one at a time (the falcon flying up from the collar to its own),
  // each with its own move; the seasons pass over the tree, blossom, summer, autumn and snow, and back to green; then the
  // mist and the vines close over the forest and it hides again, and the hangar is back.
  const GML = { tree: 0, treeMs: 2400, roots: 500, rootsMs: 1800, branch: 900, branchMs: 1500, crown: 1700, circle: 600, circleMs: 1200,
    swords: [1900, 2150, 2400, 2650, 2900], rise: [3400, 3900, 4400, 4900, 5400], gift: 650, giftMs: 800, wreath: 3600, wreathMs: 3000,
    runes: 6400, runesMs: 1600, steel: 8000, steelMs: 1000, show: 8400, glint: 8900, roar: 8400, leap: [9800, 10050, 10300, 10550, 10800], act: 1100,
    season: [12800, 14200, 15600, 17000], seasonMs: 1400, green: 18200, hide: 18600, art: 21950, end: 23600 };
  // the order the beasts come out, by member: the falcon flies up first, then the gorilla, lion, wildcat and wolf
  const GM_OUT = [1, 2, 0, 4, 3];
  const GM_SEASONS = [
    { cols: ['#7a3a5a', '#c0607e', '#e88aa8', '#f6b8cc', '#ffe0ec'], tint: '#ffd0e6', op: 0.14, fall: ['#ffd0e6', '#ffffff', '#f6a8c4'], kind: 'petal' },
    { cols: ['#164a18', '#21661f', '#2f8a2a', '#4aa83a', '#8ad050'], tint: '#fff0a0', op: 0.12, fall: ['#ffe58a', '#fff6c8'], kind: 'fly' },
    { cols: ['#5a2008', '#9a3a10', '#c8601a', '#e8902a', '#f6c050'], tint: '#ff9a3a', op: 0.14, fall: ['#e8902a', '#c8601a', '#f6c050'], kind: 'leaf' },
    { cols: ['#6a7a8a', '#a8b8c8', '#d0dce8', '#eef4fa', '#ffffff'], tint: '#d8ecff', op: 0.28, fall: ['#ffffff', '#e8f4ff'], kind: 'snow' }
  ];

  function gmLanding({ robot, part: flown }) {
    const L = GML, E = L.end, anims = [], keep = a => { anims.push(a); return a; };
    const gen = gmGen, mine = fn => () => { if (gen === gmGen) fn(); };
    const tl = (node, pairs) => keep(node.animate(gmKF(E, pairs), { duration: E, easing: 'linear', fill: 'both' }));
    const { bay: owner } = bayBox(robot);
    gmLift(owner, robot);
    const part = robot.querySelector('[data-part-number="19"]') || flown;
    // visibility, not opacity: the install job puts the part's opacity back when it ends, which in the app is at contact
    if (part) part.style.visibility = 'hidden';
    const layer = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, robot);
    const ldefs = svgEl('defs', {}, layer);
    const rnd = gmRandom(1999);
    const m = robot.getScreenCTM ? robot.getScreenCTM() : null;
    const [vw, vh] = gmView();
    const S2 = (x, y) => m ? [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f] : [x, y];
    const fly = gmLand;
    if (fly) { clearTimeout(fly.timer); gmLand = null; }
    if (part) gmAfter(layer, L.show, mine(() => { part.style.visibility = ''; }));

    // 15. the wreath, on the robot (robot units): a vine winds round the neck, leaves and small white flowers open
    //     along it, then it hardens into the steel collar: grey runs over it, the vine goes and the collar shows,
    //     and a glint runs along it
    const [nx, ny] = GM_NECK, colD = gmPoly(GM_COLLAR);
    let vine = '';
    for (let k = 0; k <= 48; k++) {
      const a = k / 48 * Math.PI * 2 * 1.5 - Math.PI / 2, rr = 1 + Math.sin(k * 0.9) * 0.08;
      vine += (k ? ' L' : 'M') + `${px(nx + Math.cos(a) * 48 * rr)} ${px(ny + Math.sin(a) * 17 * rr + (k / 48 - 0.5) * 4)}`;
    }
    const wreath = svgEl('g', {}, layer);
    [['#1d4a26', 6], ['#3f8a4c', 3.2], ['#8ad050', 1.1]].forEach(([c, w]) => {
      const p = svgEl('path', { d: vine, fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': '1 1' }, wreath);
      tl(p, [[0, { strokeDashoffset: 1 }], [L.wreath, { strokeDashoffset: 1, easing: 'ease-in-out' }], [L.wreath + L.wreathMs * 0.7, { strokeDashoffset: 0 }]]);
    });
    for (let k = 0; k < 20; k++) {
      const a = k / 20 * Math.PI * 2 - Math.PI / 2, x = nx + Math.cos(a) * 48, y = ny + Math.sin(a) * 17, t = L.wreath + (k / 20) * L.wreathMs * 0.7 + 150;
      const lf = around(svgEl('g', { transform: `translate(${px(x)} ${px(y)})` }, wreath), 0, 0);
      if (k % 4 === 2) gmFlower(lf, 5, '#ffffff', GM_GOLD);
      else svgEl('path', { d: gmLeafD(9), fill: GM_LEAF[2 + (k % 3)], stroke: '#0c2414', 'stroke-width': 0.6, transform: `rotate(${px(a * 180 / Math.PI + (k % 2 ? 60 : 120))})` }, lf);
      tl(lf, [[0, { transform: 'scale(0)' }], [t, { transform: 'scale(0)', easing: 'cubic-bezier(.3,1.6,.6,1)' }], [t + 320, { transform: 'scale(1)' }]]);
    }
    tl(wreath, [[0, { opacity: 1 }], [L.steel + 200, { opacity: 1, easing: 'ease-in' }], [L.steel + L.steelMs, { opacity: 0 }]]);
    const steel = svgEl('g', {}, layer);
    svgEl('path', { d: colD, fill: gmLinear(ldefs, [[0, '#f2f6f8'], [0.45, '#a8b4bc'], [1, '#5a6670']], 0, 0, 0, 1), stroke: '#3a444c', 'stroke-width': 1.5 }, steel);
    tl(steel, [[0, { opacity: 0 }], [L.steel, { opacity: 0 }], [L.steel + 350, { opacity: 1 }], [L.show + 100, { opacity: 1 }], [L.show + 700, { opacity: 0 }]]);
    const glint = svgEl('path', { d: colD, fill: 'none', stroke: '#ffffff', 'stroke-width': 3, 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': '0.2 0.8' }, layer);
    tl(glint, [[0, { opacity: 0, strokeDashoffset: 0.2 }], [L.glint, { opacity: 0, strokeDashoffset: 0.2 }], [L.glint + 80, { opacity: 1, strokeDashoffset: 0.15 }], [L.glint + 700, { opacity: 1, strokeDashoffset: -0.75 }], [L.glint + 800, { opacity: 0, strokeDashoffset: -0.8 }]]);
    const gl = around(svgEl('circle', { cx: nx, cy: ny, r: 40, fill: gmGlow(ldefs, GM_GOLD_LT) }, layer), nx, ny);
    tl(gl, [[0, { opacity: 0, transform: 'scale(0.5)' }], [L.show - 60, { opacity: 0, transform: 'scale(0.5)' }], [L.show + 60, { opacity: 0.9, transform: 'scale(1.2)' }], [L.show + 700, { opacity: 0, transform: 'scale(1.6)' }]]);
    // runes ring the collar: a ring of light round the neck with the circle's runes on it, turning and drawing in
    //     tight onto the wreath just as it hardens into steel
    const cring = around(svgEl('ellipse', { cx: nx, cy: ny, rx: 48, ry: 17, fill: 'none', stroke: GM_GOLD_LT, 'stroke-width': 1.6, pathLength: 1, 'stroke-dasharray': '0.05 0.03' }, layer), nx, ny);
    tl(cring, [[0, { opacity: 0, transform: 'scale(1.5)', strokeDashoffset: 0 }], [L.runes, { opacity: 0, transform: 'scale(1.5)', strokeDashoffset: 0 }], [L.runes + 300, { opacity: 1, transform: 'scale(1.45)' }],
      [L.steel, { opacity: 1, transform: 'scale(1)', strokeDashoffset: -1.2 }], [L.steel + 450, { opacity: 0, transform: 'scale(0.95)', strokeDashoffset: -1.4 }]]);
    for (let k = 0; k < 10; k++) {
      const w = pin(svgEl('g', {}, layer)), a0 = k / 10 * Math.PI * 2, kf = [[0, { transform: TF(nx, ny, 0), opacity: 0 }]];
      gmRune(w, k, 0, 0, 5.5, 1.2, GM_GOLD);
      for (let q = 0; q <= 12; q++) {
        const u = q / 12, a = a0 + u * Math.PI * 2.5, sc2 = 1.5 - 0.5 * ease(u);
        kf.push([L.runes + (L.steel - L.runes) * u, { transform: TF(nx + Math.cos(a) * 48 * sc2, ny + Math.sin(a) * 17 * sc2), opacity: q ? 1 : 0 }]);
      }
      kf.push([L.steel + 150, { opacity: 1 }], [L.steel + 500, { opacity: 0 }]);
      tl(w, kf);
    }

    // the page: the forest from the flight (built afresh if it has gone) and the effects in front
    let page = fly ? fly.page : null, pg = fly ? fly.pg : null, W = fly ? fly.W : null;
    // the key has left its socket for the rack: close the hole the page kept round it
    if (pg) pg.uncut();
    const front = m ? gmLayer(null) : null;
    if (m && !page) {
      page = gmLayer(4);
      if (page) ({ pg, W } = gmRebuild(page, vw, vh, keep));
    }
    if (W && front) {
      const fdefs = svgEl('defs', {}, front), fx = svgEl('g', {}, front), top = svgEl('g', {}, front), sc = W.sc;
      const rb = robot.getBoundingClientRect ? fromBox(robot.getBoundingClientRect()) : W.bayR;
      const bay = (owner && owner.getBoundingClientRect ? fromBox(owner.getBoundingClientRect()) : null) || W.bayR || rb;
      const [tx] = S2(200, 260), floorY = Math.max(W.floorY, Math.min(vh - 10, rb.y1 + 6 * sc));
      const tw = clamp(rb.w * 0.34, 46 * sc, 200 * sc);
      const tree = svgEl('g', {}, pg.back);

      // 14. the great tree: it grows up from the floor behind the robot, its roots draw out over the floor, its
      //     branches reach out to the sides past the bay, and its leaves close in over the top
      const roots = svgEl('g', {}, tree);
      for (let k = 0; k < 8; k++) {
        const sd = k % 2 ? 1 : -1, l = (vw * 0.18 + rnd() * vw * 0.25), y = floorY + (2 + rnd() * 14) * sc, x0 = tx + sd * tw * 0.4;
        const d = `M${px(x0)} ${px(floorY - 8 * sc)} Q${px(x0 + sd * l * 0.3)} ${px(y - 6 * sc)} ${px(x0 + sd * l * 0.6)} ${px(y)} T${px(x0 + sd * l)} ${px(y + (rnd() - 0.4) * 10 * sc)}`;
        const p = svgEl('path', { d, fill: 'none', stroke: k % 3 ? GM_BARK : GM_BARK_LT, 'stroke-width': px((9 - k * 0.6) * sc), 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1' }, roots);
        const t = L.roots + k * 120;
        tl(p, [[0, { strokeDashoffset: 1 }], [t, { strokeDashoffset: 1, easing: 'ease-out' }], [t + L.rootsMs - k * 100, { strokeDashoffset: 0 }]]);
      }
      // the branches: five reaching out, a pair low, a pair high and one up over the top; each ends in a perch
      const reach = Math.max(bay.w * 0.5 + 60 * sc, Math.min(vw * 0.42, 420 * sc));
      const bsz = clamp(Math.min(vw, vh) * 0.13, 50, 118), kb = bsz / 100;
      const yTop = Math.max(bsz + 24 * sc, bay.y0 + bay.h * 0.12), yLow = Math.max(yTop + bsz * 0.9, bay.y0 + bay.h * 0.5);
      const spec = [[-1, yLow, 0.95], [-1, yTop + bsz * 0.15, 0.8], [0, Math.max(bsz + 14 * sc, bay.y0 - 6 * sc), 0], [1, yTop + bsz * 0.15, 0.8], [1, yLow, 0.95]];
      const branches = spec.map(([sd, y, len], n) => {
        const ex = sd ? clamp(tx + sd * reach * len, bsz * 0.6, vw - bsz * 0.6) : clamp(tx + (rnd() - 0.5) * 30 * sc, bsz * 0.6, vw - bsz * 0.6);
        const sy = sd ? y + bsz * 0.9 : Math.max(y + bsz * 1.1, bay.y0 + bay.h * 0.2), sx = tx + sd * tw * 0.3;
        const c = { x: sx + (ex - sx) * 0.45, y: sd ? sy - bsz * 0.1 : (sy + y) / 2 };
        const t = L.branch + [0, 250, 500, 150, 380][n];
        // a limb that tapers from the trunk to its tip, with a lit upper edge; it grows out from the trunk
        const b = around(svgEl('g', {}, tree), sx, sy);
        svgEl('path', { d: gmLimbD({ x: sx, y: sy }, c, { x: ex, y }, 20 * sc, 5 * sc), fill: GM_BARK, stroke: '#1c120a', 'stroke-width': px(1.2 * sc) }, b);
        svgEl('path', { d: gmLimbD({ x: sx, y: sy - 4 * sc }, { x: c.x, y: c.y - 3 * sc }, { x: ex, y: y - 1.5 * sc }, 6 * sc, 1.6 * sc), fill: GM_BARK_LT, opacity: 0.85 }, b);
        tl(b, [[0, { transform: 'scale(0)' }], [t, { transform: 'scale(0)', easing: 'cubic-bezier(.3,1.15,.5,1)' }], [t + L.branchMs, { transform: 'scale(1)' }]]);
        return { sx, sy, c, ex, ey: y, t, n, sd };
      });
      // the trunk, in front of the roots and the branches' foot, behind the robot
      const trunk = around(svgEl('g', {}, tree), tx, floorY);
      gmTrunk(trunk, pg.defs, tx, tw, -pg.m, floorY, GM_BARK, GM_BARK_LT, rnd);
      tl(trunk, [[0, { transform: 'scaleY(0)' }], [L.tree, { transform: 'scaleY(0)', easing: 'cubic-bezier(.25,.9,.35,1.02)' }], [L.tree + L.treeMs, { transform: 'scaleY(1)' }]]);
      // the crown: clumps along each branch and over the top, drawn once in green and once for each season
      const spots = [];
      branches.forEach(b => [0.5, 0.75, 1].forEach(q => {
        const u = 1 - q, x = u * u * b.sx + 2 * u * q * b.c.x + q * q * b.ex, y = u * u * b.sy + 2 * u * q * b.c.y + q * q * b.ey;
        spots.push({ x: x + (rnd() - 0.5) * 20 * sc, y: y - bsz * (q === 1 ? 0.55 : 0.35), r: bsz * (q === 1 ? 0.7 : 0.6), t: b.t + L.branchMs * q });
      }));
      for (let x = Math.min(...branches.map(b => b.ex)) - 20 * sc; x < Math.max(...branches.map(b => b.ex)) + 20 * sc; x += 60 * sc) spots.push({ x, y: (rnd() * 30 - 20) * sc, r: (50 + rnd() * 20) * sc, t: L.crown + rnd() * 900 });
      spots.sort((a, b) => a.y - b.y);
      const crown = svgEl('g', {}, tree), seasons = [];
      const drawCrown = (cols, parent) => spots.map((sp, k) => gmCluster(parent, sp.x, sp.y, sp.r, gmRandom(300 + k), cols));
      const base = drawCrown(GM_LEAF, crown);
      base.forEach((c, k) => {
        const sp = spots[k];
        around(c, sp.x, sp.y);
        tl(c, [[0, { transform: 'scale(0)' }], [sp.t, { transform: 'scale(0)', easing: 'cubic-bezier(.3,1.4,.6,1)' }], [sp.t + 500, { transform: 'scale(1)' }]]);
      });

      // 16. the sword circle returns: a ring of light draws itself on the floor round the robot's feet with runes lying
      //     round it, and the five swords plunge into it, each at its own point; the star beasts rise out of the circle
      //     in pillars of light, each in front of its sword (the falcon flies down from the collar to hover over its
      //     own); each sends its element up into the wreath on the neck; they all turn to the robot and roar together
      //     as the collar locks; then they leap up to the branch tips, and each has its own move there
      const [Nx, Ny] = S2(nx, ny), N = { x: Nx, y: Ny }, rcx = (rb.x0 + rb.x1) / 2;
      const cRx = Math.max(rb.w * 0.5 + bsz * 0.75, 110 * sc);
      const cRxL = Math.max(bsz * 0.8, Math.min(cRx, rcx - bsz * 0.55)), cRxR = Math.max(bsz * 0.8, Math.min(cRx, vw - rcx - bsz * 0.55));
      const cRy = Math.max(cRxL, cRxR) * 0.26, rcy = Math.min(rb.y1 - 2 * sc, vh - cRy - 8 * sc), cRxA = a => Math.cos(a) < 0 ? cRxL : cRxR;
      const circ = svgEl('g', {}, pg.back);
      const cglow = svgEl('ellipse', { cx: px(rcx), cy: px(rcy), rx: px((cRxL + cRxR) / 2), ry: px(cRy), fill: gmGlow(pg.defs, GM_GOLD, [[0, 0.45], [0.7, 0.16], [1, 0]]) }, circ);
      tl(cglow, [[0, { opacity: 0 }], [L.circle, { opacity: 0 }], [L.circle + L.circleMs, { opacity: 1 }]]);
      [[1, GM_GOLD, 12, 0.35, 0], [1, GM_GOLD_LT, 3.5, 1, 0], [0.76, GM_GOLD_LT, 1.6, 0.75, 300]].forEach(([k, c, w, op, dt]) => {
        const p = svgEl('path', { d: gmRingD(rcx, rcy, cRxL * k, cRxR * k, cRy * k), fill: 'none', stroke: c, 'stroke-width': px(w * sc), opacity: op, pathLength: 1, 'stroke-dasharray': '1 1' }, circ);
        tl(p, [[0, { strokeDashoffset: 1 }], [L.circle + dt, { strokeDashoffset: 1, easing: 'ease-in-out' }], [L.circle + dt + L.circleMs, { strokeDashoffset: 0 }]]);
      });
      const nRu = 16, ruR = clamp(Math.min(cRxL, cRxR) * 0.05, 4 * sc, 11 * sc);
      for (let k = 0; k < nRu; k++) {
        const a = k / nRu * Math.PI * 2, g = gmRune(circ, k, rcx + Math.cos(a) * cRxA(a) * 0.88, rcy + Math.sin(a) * cRy * 0.88, ruR, 1.3 * sc, GM_GOLD, 0.55), t = L.circle + 300 + k / nRu * L.circleMs;
        tl(g, [[0, { opacity: 0 }], [t, { opacity: 0 }], [t + 200, { opacity: 1 }], [t + 600, { opacity: 0.75 }]]);
      }
      tl(circ, [[0, { opacity: 1 }], [L.hide + 100, { opacity: 1 }], [L.hide + 500, { opacity: 0 }]]);
      // the five points, left to right in the row order: the two sides, the two front corners and the middle front
      const cAng = [180, 145, 90, 35, 0].map(a => a * Math.PI / 180);
      const cPts = cAng.map(a => ({ x: rcx + Math.cos(a) * cRxA(a), y: rcy + Math.sin(a) * cRy }));
      const SLc = clamp(bsz * 1.35, 60, 170);
      const swordsG = svgEl('g', {}, fx), giftG = svgEl('g', {}, fx), beasts = svgEl('g', {}, fx);
      GM_ROW.forEach((i, j) => {
        const P = cPts[j], ts = L.swords[GM_OUT.indexOf(i)];
        const holder = pin(svgEl('g', {}, swordsG)), sword = gmSword(holder, SLc, GM_TEAM[i]);
        const glow = svgEl('ellipse', { cx: 0, cy: px(-SLc * 0.4), rx: px(SLc * 0.16), ry: px(SLc * 0.5), fill: gmGlow(fdefs, GM_TEAM[i]), opacity: 0 }, holder);
        holder.insertBefore(glow, sword.g);
        const y = P.y - 3 * sc;
        tl(holder, [[0, { transform: TF(P.x, y - vh, 1), opacity: 0 }], [ts - 300, { transform: TF(P.x, y - vh, 1), opacity: 1, easing: 'cubic-bezier(.6,0,1,1)' }], [ts, { transform: TF(P.x, y + 3 * sc, 1) }],
          [ts + 80, { transform: TF(P.x, y, 1, 2) }], [ts + 160, { transform: TF(P.x, y, 1, -1.2) }], [ts + 260, { transform: TF(P.x, y, 1, 0) }]]);
        tl(sword.lit, [[0, { opacity: 0 }], [ts + 120, { opacity: 0 }], [ts + 380, { opacity: 0.95 }]]);
        tl(glow, [[0, { opacity: 0 }], [ts + 120, { opacity: 0 }], [ts + 380, { opacity: 0.8 }], [L.roar, { opacity: 0.8 }], [L.roar + 150, { opacity: 1 }], [L.roar + 800, { opacity: 0.7 }]]);
        gmSparks(fx, P.x, P.y, 34 * sc, ts, keep, rnd, [GM_TEAM[i], '#d8c8a0', '#ffffff'], 8, 2.2 * sc);
      });
      // what each beast sends up into the wreath: its element along a ribbon, flaring on the neck as it arrives
      const gift = (i, from, tg) => {
        const col = GM_TEAM[i], lt = GM_LIGHT[i], c = { x: (from.x + N.x) / 2, y: Math.min(from.y, N.y) - 90 * sc }, pts = gmCurve(from, c, N, 14);
        const g = svgEl('g', {}, giftG), t1 = tg + L.giftMs;
        tl(g, [[0, { opacity: 1 }], [t1 + 300, { opacity: 1 }], [t1 + 800, { opacity: 0 }]]);
        if (i === 3) {
          // thunder: a jagged bolt up to the neck, flickering
          const zz = [[from.x, from.y]];
          for (let n = 1; n < 8; n++) { const q = n / 8, p = gmQ(from, c, N, q); zz.push([p.x + (rnd() - 0.5) * 30 * sc, p.y + (rnd() - 0.5) * 16 * sc]); }
          zz.push([N.x, N.y]);
          const bolt = svgEl('g', {}, g), bd = gmLine(zz);
          svgEl('path', { d: bd, fill: 'none', stroke: col, 'stroke-width': px(9 * sc), opacity: 0.45, 'stroke-linejoin': 'round' }, bolt);
          svgEl('path', { d: bd, fill: 'none', stroke: '#ffffff', 'stroke-width': px(2.6 * sc), 'stroke-linejoin': 'round' }, bolt);
          tl(bolt, [[0, { opacity: 0 }], [t1 - 140, { opacity: 0, easing: STEP }], [t1 - 139, { opacity: 1 }], [t1 + 40, { opacity: 0.2, easing: STEP }], [t1 + 100, { opacity: 1 }], [t1 + 450, { opacity: 0 }]]);
        } else {
          const d = gmLine(pts.map(p => [p.x, p.y]));
          [[col, 9 * sc, 0.45], [lt, 3 * sc, 1]].forEach(([cc, w, op]) => {
            const p = svgEl('path', { d, fill: 'none', stroke: cc, 'stroke-width': px(w), opacity: op, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1' }, g);
            tl(p, [[0, { strokeDashoffset: 1 }], [tg, { strokeDashoffset: 1, easing: 'ease-in' }], [t1, { strokeDashoffset: 0 }]]);
          });
          const head = pin(svgEl('g', {}, g)), hk = [[0, { transform: TF(from.x, from.y, 0), opacity: 0 }], [tg, { transform: TF(from.x, from.y, 1), opacity: 1 }]];
          pts.forEach((p, n) => { if (n) hk.push([tg + L.giftMs * Math.pow(n / 14, 1.6), { transform: TF(p.x, p.y, 1, Math.atan2(p.y - pts[n - 1].y, p.x - pts[n - 1].x) * 180 / Math.PI) }]); });
          hk.push([t1 + 1, { transform: TF(N.x, N.y, 1.4), opacity: 0 }]);
          if (i === 0) {          // fire: a flame
            svgEl('path', { d: `M${px(-16 * sc)} 0 Q${px(-6 * sc)} ${px(-12 * sc)} ${px(12 * sc)} 0 Q${px(-6 * sc)} ${px(12 * sc)} ${px(-16 * sc)} 0 Z`, fill: '#ff8a2a' }, head);
            svgEl('path', { d: `M${px(-8 * sc)} 0 Q${px(-2 * sc)} ${px(-6 * sc)} ${px(8 * sc)} 0 Q${px(-2 * sc)} ${px(6 * sc)} ${px(-8 * sc)} 0 Z`, fill: '#fff1a8' }, head);
          } else if (i === 1) {   // wind: leaves in a whirl
            for (let k = 0; k < 3; k++) svgEl('path', { d: gmLeafD(10 * sc), fill: GM_LEAF[3 + (k % 2)], transform: `translate(${px(-k * 12 * sc)} ${px((k - 1) * 8 * sc)}) rotate(${-90 + k * 60})` }, head);
          } else if (i === 2) {   // water: a drop
            svgEl('path', { d: `M${px(-14 * sc)} ${px(6 * sc)} Q${px(-4 * sc)} ${px(-14 * sc)} ${px(12 * sc)} ${px(-2 * sc)} Q${px(2 * sc)} ${px(-2 * sc)} 0 ${px(8 * sc)} Z`, fill: '#bfe4ff', stroke: col, 'stroke-width': 1.5 }, head);
          } else {                // flowers: a blossom
            gmFlower(head, 9 * sc, col, '#fff3b0');
          }
          tl(head, hk);
        }
        const fl = around(svgEl('circle', { cx: px(N.x), cy: px(N.y), r: px(46 * sc), fill: gmGlow(fdefs, col) }, giftG), N.x, N.y);
        tl(fl, [[0, { opacity: 0, transform: 'scale(0.4)' }], [t1 - 20, { opacity: 0, transform: 'scale(0.4)' }], [t1 + 100, { opacity: 1, transform: 'scale(1.2)' }], [t1 + 700, { opacity: 0, transform: 'scale(1.6)' }]]);
        gmSparks(fx, N.x, N.y, 34 * sc, t1, keep, rnd, [col, lt, '#ffffff'], 10, 2.2 * sc);
      };
      GM_ROW.forEach((i, j) => {
        const b = branches[j], P = cPts[j], kO = GM_OUT.indexOf(i), tR = L.rise[kO], tL = L.leap[kO], ta = tL + L.act;
        const lean = Math.sign(rcx - P.x) * 9;
        const spot = pin(svgEl('g', {}, beasts));
        const bx = b.ex, by = b.ey - 4 * sc, mid = [(P.x + bx) / 2, Math.min(P.y, by) - bsz * 1.2];
        if (i === 1) spot.style.transform = TF(bx, by, kb);
        else {
          tl(spot, [[0, { transform: TF(P.x, P.y, kb, 0) }], [L.roar - 450, { transform: TF(P.x, P.y, kb, 0), easing: 'ease-in-out' }], [L.roar - 100, { transform: TF(P.x, P.y, kb, lean) }],
            [L.roar + 1000, { transform: TF(P.x, P.y, kb, lean), easing: 'ease-in-out' }], [tL, { transform: TF(P.x, P.y, kb, 0), easing: 'ease-out' }],
            [tL + 350, { transform: TF(mid[0], mid[1], kb, -lean), easing: 'ease-in' }], [tL + 700, { transform: TF(bx, by, kb, 0) }]]);
          // a pillar of light where it rises out of the ground
          // three nested tapered beams, so the light has soft sides instead of a hard box
          const pil = around(svgEl('g', {}, beasts), P.x, P.y);
          beasts.insertBefore(pil, beasts.firstChild);
          const pH = bsz * 2.6;
          [[0.55, 0.3], [0.34, 0.45], [0.14, 0.8]].forEach(([hw, op]) => {
            const wB = bsz * hw, wT = wB * 0.45;
            svgEl('path', { d: `M${P.x - wB},${P.y} Q${P.x - wB},${P.y + wB * 0.3} ${P.x},${P.y + wB * 0.3} Q${P.x + wB},${P.y + wB * 0.3} ${P.x + wB},${P.y} L${P.x + wT},${P.y - pH} L${P.x - wT},${P.y - pH}Z`,
              fill: gmLinear(fdefs, [[0, GM_LIGHT[i], 0], [0.55, GM_LIGHT[i], op * 0.6], [1, '#ffffff', op]], 0, 0, 0, 1) }, pil);
          });
          tl(pil, [[0, { opacity: 0, transform: 'scale(0.4, 0)' }], [tR - 250, { opacity: 0, transform: 'scale(0.4, 0)', easing: 'ease-out' }], [tR, { opacity: 1, transform: 'scale(1, 1)' }], [tR + 500, { opacity: 0.8, transform: 'scale(0.8, 1)' }], [tR + 1100, { opacity: 0, transform: 'scale(0.3, 1.1)' }]]);
          gmSparks(fx, P.x, P.y - bsz * 0.4, 50 * sc, tR, keep, rnd, [GM_TEAM[i], GM_LIGHT[i], '#ffffff'], 10, 2.4 * sc);
          // the leap leaves a streak of its colour
          gmSparks(fx, P.x, P.y - bsz * 0.3, 30 * sc, tL, keep, rnd, [GM_TEAM[i], GM_LIGHT[i]], 6, 2 * sc);
          gmSparks(fx, bx, by - bsz * 0.3, 30 * sc, tL + 700, keep, rnd, [GM_TEAM[i], GM_LIGHT[i], '#ffffff'], 8, 2 * sc);
        }
        const ring = around(svgEl('circle', { cx: 0, cy: -50, r: 70, fill: gmGlow(fdefs, GM_TEAM[i]) }, spot), 0, -50);
        const tOn = i === 1 ? tL + 800 : tR;
        tl(ring, [[0, { opacity: 0, transform: 'scale(0.4)' }], [tOn, { opacity: 0, transform: 'scale(0.4)' }], [tOn + 200, { opacity: 0.9, transform: 'scale(1.1)' }], [tOn + 900, { opacity: 0.3, transform: 'scale(1)' }]]);
        const body = around(svgEl('g', {}, spot), 0, 0);
        gmBeast(body, i, false);
        // out of the ground, then the roar with the others as the collar locks, then the leap to the branch
        const pop = [[0, { transform: 'translate(0px, 60px) scale(0.3)', opacity: 0 }], [tR, { transform: 'translate(0px, 60px) scale(0.3)', opacity: 0, easing: 'cubic-bezier(.3,1.5,.6,1)' }], [tR + 500, { transform: 'translate(0px, 0px) scale(1)', opacity: 1 }],
          [L.roar, { transform: 'translate(0px, 0px) scale(1)', easing: 'ease-out' }], [L.roar + 160, { transform: 'translate(0px, -8px) scale(1.18)' }], [L.roar + 260, { transform: 'translate(-3px, -8px) scale(1.18)' }],
          [L.roar + 360, { transform: 'translate(3px, -8px) scale(1.18)' }], [L.roar + 460, { transform: 'translate(-2px, -8px) scale(1.18)' }], [L.roar + 800, { transform: 'translate(0px, 0px) scale(1)' }],
          [tL - 140, { transform: 'translate(0px, 0px) scale(1)', easing: 'ease-in' }], [tL, { transform: 'translate(0px, 6px) scale(0.92)', easing: 'ease-out' }], [tL + 120, { transform: 'translate(0px, -4px) scale(1.05)' }],
          [tL + 700, { transform: 'translate(0px, 0px) scale(1)', easing: 'ease-out' }], [tL + 820, { transform: 'translate(0px, 4px) scale(0.95)' }], [tL + 960, { transform: 'translate(0px, 0px) scale(1)' }]];
        if (i !== 1) {
          // the roar: rings out of its mouth in its colour
          for (let q = 0; q < 3; q++) {
            // an arc in front of its face, opening toward the robot, so the sound goes at it
            const dr = Math.sign(rcx - P.x) || 1, ca = 22 * Math.cos(Math.PI * 55 / 180), sa = 22 * Math.sin(Math.PI * 55 / 180);
            const rr = around(svgEl('path', { d: `M${dr * ca} ${-64 - sa} A22 22 0 0 ${dr > 0 ? 1 : 0} ${dr * ca} ${-64 + sa}`, fill: 'none', stroke: GM_LIGHT[i], 'stroke-width': 4, 'stroke-linecap': 'round' }, spot), 0, -64), tq = L.roar + 120 + q * 170;
            tl(rr, [[0, { opacity: 0, transform: 'scale(0.5)' }], [tq, { opacity: 0, transform: 'scale(0.5)' }], [tq + 10, { opacity: 0.9, transform: 'scale(0.6)' }], [tq + 650, { opacity: 0, transform: 'scale(2.8)' }]]);
          }
          gift(i, { x: P.x, y: P.y - bsz * 0.55 }, tR + L.gift);
        }
        if (i === 0) {          // lion: a roar, the mane flaring, and a ring out from its mouth
          pop.push([ta, { transform: 'translate(0px, 0px) scale(1)', easing: 'ease-out' }], [ta + 160, { transform: 'translate(0px, -6px) scale(1.16)' }], [ta + 260, { transform: 'translate(-3px, -6px) scale(1.16)' }], [ta + 360, { transform: 'translate(3px, -6px) scale(1.16)' }], [ta + 700, { transform: 'translate(0px, 0px) scale(1)' }]);
          for (let q = 0; q < 3; q++) {
            const rr = around(svgEl('circle', { cx: 0, cy: -46, r: 30, fill: 'none', stroke: GM_LIGHT[0], 'stroke-width': 4 }, spot), 0, -46), tq = ta + 120 + q * 160;
            tl(rr, [[0, { opacity: 0, transform: 'scale(0.5)' }], [tq, { opacity: 0, transform: 'scale(0.5)' }], [tq + 10, { opacity: 0.9, transform: 'scale(0.6)' }], [tq + 600, { opacity: 0, transform: 'scale(2.6)' }]]);
          }
        } else if (i === 2) {   // gorilla: beats its chest, bouncing
          pop.push([ta, { transform: 'translate(0px, 0px) scale(1)' }]);
          for (let q = 0; q < 4; q++) pop.push([ta + q * 180 + 90, { transform: 'translate(0px, -9px) scale(1.04, 0.97)' }], [ta + q * 180 + 180, { transform: 'translate(0px, 0px) scale(1)' }]);
          for (let q = 0; q < 4; q++) gmSparks(spot, 0, -40, 34, ta + q * 180 + 90, keep, rnd, [GM_LIGHT[2], '#ffffff'], 4, 3);
        } else if (i === 3) {   // wolf: throws its head back and howls, with sound rings going up
          pop.push([ta, { transform: 'translate(0px, 0px) rotate(0deg) scale(1)', easing: 'ease-out' }], [ta + 300, { transform: 'translate(0px, 0px) rotate(-14deg) scale(1)' }], [ta + 1100, { transform: 'translate(0px, 0px) rotate(-14deg) scale(1)', easing: 'ease-in-out' }], [ta + 1400, { transform: 'translate(0px, 0px) rotate(0deg) scale(1)' }]);
          pop.forEach(k => { if (!/rotate/.test(k[1].transform)) k[1].transform = k[1].transform.replace(' scale', ' rotate(0deg) scale'); });
          for (let q = 0; q < 3; q++) {
            const a = svgEl('path', { d: 'M-14 -96 Q0 -108 14 -96', fill: 'none', stroke: GM_LIGHT[3], 'stroke-width': 3.5, 'stroke-linecap': 'round' }, spot), tq = ta + 300 + q * 250;
            tl(a, [[0, { opacity: 0, transform: 'translate(0px, 0px)' }], [tq, { opacity: 0, transform: 'translate(0px, 0px)' }], [tq + 60, { opacity: 1, transform: 'translate(-4px, -6px)' }], [tq + 700, { opacity: 0, transform: 'translate(-14px, -40px)' }]]);
          }
        } else if (i === 4) {   // wildcat: a long stretch, then sits up
          pop.push([ta, { transform: 'translate(0px, 0px) scale(1, 1)', easing: 'ease-in-out' }], [ta + 400, { transform: 'translate(0px, 4px) scale(1.2, 0.82)' }], [ta + 800, { transform: 'translate(0px, 4px) scale(1.2, 0.82)', easing: 'ease-in-out' }], [ta + 1100, { transform: 'translate(0px, -4px) scale(0.96, 1.06)' }], [ta + 1300, { transform: 'translate(0px, 0px) scale(1, 1)' }]);
          pop.forEach(k => { k[1].transform = k[1].transform.replace(/scale\(([\d.]+)\)$/, 'scale($1, $1)'); });
        }
        // the falcon flies down from the collar and hovers over its sword, sends up its wind, cries out with the others as
        // the collar locks, then flies up to its branch and sits down there
        if (i === 1) {
          const from = (fly && fly.falconAt) || [N.x, N.y], fl = pin(svgEl('g', {}, fx)), F = gmFalcon(fl), fk = 1.4 * W.s, tA = tL + 800;
          const H = [P.x, P.y - SLc - 22 * sc], f1 = H[0] >= from[0] ? 1 : -1, f2 = bx >= H[0] ? 1 : -1;
          const m1 = [(from[0] + H[0]) / 2, Math.min(from[1], H[1]) - 40 * sc], m2 = [(H[0] + bx) / 2, Math.min(H[1], by) - 70 * sc];
          F.wings.forEach(w => keep(gmFlap(w, 380, Math.ceil(tA / 380) + 4)));
          const fkf = [[0, { transform: TF(from[0], from[1], f1 * fk, 0, fk), opacity: 1 }], [tR - 700, { transform: TF(m1[0], m1[1], f1 * fk, -12 * f1, fk), easing: 'ease-in-out' }], [tR, { transform: TF(H[0], H[1], f1 * fk, 6 * f1, fk) }]];
          for (let q = tR + 450, n = 0; q < tL - 250; q += 500, n++) if (q < L.roar - 300 || q > L.roar + 700) fkf.push([q, { transform: TF(H[0], H[1] - (n % 2 ? 0 : 8 * sc), f1 * fk, 0, fk), easing: 'ease-in-out' }]);
          fkf.push([L.roar, { transform: TF(H[0], H[1] - 6 * sc, f1 * fk * 1.3, -12 * f1, fk * 1.3), easing: 'ease-in-out' }], [L.roar + 600, { transform: TF(H[0], H[1], f1 * fk, 0, fk) }],
            [tL, { transform: TF(H[0], H[1], f1 * fk, 0, fk), easing: 'ease-in-out' }], [tL + 400, { transform: TF(m2[0], m2[1], f2 * fk, -16 * f2, fk), easing: 'ease-in' }],
            [tA, { transform: TF(bx, by - bsz * 0.5, f2 * fk, 10 * f2, fk), opacity: 1, easing: STEP }], [tA + 1, { opacity: 0 }]);
          fkf.sort((p, q) => p[0] - q[0]);
          tl(fl, fkf);
          gift(1, { x: H[0], y: H[1] }, tR + L.gift);
          for (let q = 0; q < 3; q++) {
            const rr = around(svgEl('circle', { cx: px(H[0]), cy: px(H[1]), r: px(20 * sc), fill: 'none', stroke: GM_LIGHT[1], 'stroke-width': px(3 * sc) }, fx), H[0], H[1]), tq = L.roar + 120 + q * 170;
            tl(rr, [[0, { opacity: 0, transform: 'scale(0.5)' }], [tq, { opacity: 0, transform: 'scale(0.5)' }], [tq + 10, { opacity: 0.9, transform: 'scale(0.6)' }], [tq + 650, { opacity: 0, transform: 'scale(2.8)' }]]);
          }
          pop.length = 0;
          pop.push([0, { transform: 'translate(0px, 0px) scale(1)', opacity: 0 }], [tA, { transform: 'translate(0px, 0px) scale(1)', opacity: 0, easing: STEP }], [tA + 1, { transform: 'translate(0px, 0px) scale(1)', opacity: 1 }],
            [tA + 120, { transform: 'translate(0px, -5px) scale(1.06)' }], [tA + 300, { transform: 'translate(0px, 0px) scale(1)' }]);
          gmSparks(fx, bx, by - bsz * 0.5, 40 * sc, tA, keep, rnd, [GM_TEAM[1], GM_LIGHT[1], '#ffffff'], 10, 2.4 * sc);
        }
        tl(body, pop);
      });

      // 17. the seasons pass over the tree: each crown fades in over the last, the light turns, and blossom, fireflies,
      //     leaves or snow come down; then the green comes back
      const tint = svgEl('path', { d: gmRect(-pg.m, -pg.m, vw + 2 * pg.m, vh + 2 * pg.m), fill: '#ffffff', opacity: 0 }, pg.back);
      pg.back.insertBefore(tint, tree.nextSibling);
      const tintK = [[0, { fill: GM_SEASONS[0].tint, opacity: 0 }], [L.season[0], { fill: GM_SEASONS[0].tint, opacity: 0 }]];
      GM_SEASONS.forEach((S, n) => {
        const t = L.season[n], t1 = n < 3 ? L.season[n + 1] : L.green, g = svgEl('g', {}, crown);
        drawCrown(S.cols, g);
        tl(g, [[0, { opacity: 0 }], [t, { opacity: 0, easing: 'ease-in-out' }], [t + L.seasonMs * 0.6, { opacity: 1 }], [t1 + L.seasonMs * 0.6, { opacity: n < 3 ? 1 : 0 }], [L.green + L.seasonMs * 0.6, { opacity: 0 }]]);
        seasons.push(g);
        tintK.push([t + L.seasonMs * 0.6, { fill: S.tint, opacity: S.op }], [t1, { fill: S.tint, opacity: S.op }]);
        // what falls
        for (let k = 0; k < 18; k++) {
          const x = rnd() * vw, t0 = t + rnd() * (t1 - t + 200), dur = 2200 + rnd() * 1400, fall = vh * (0.5 + rnd() * 0.5), c = S.fall[k % S.fall.length];
          let el;
          if (S.kind === 'petal') { el = pin(svgEl('ellipse', { rx: px(4 * sc), ry: px(2.6 * sc), fill: c }, fx)); }
          else if (S.kind === 'leaf') { el = pin(svgEl('path', { d: gmLeafD(11 * sc), fill: c }, fx)); }
          else if (S.kind === 'snow') { el = pin(svgEl('circle', { r: px((1.6 + rnd() * 2.2) * sc), fill: c }, fx)); }
          else { el = pin(svgEl('circle', { r: px(2.4 * sc), fill: gmGlow(fdefs, c) }, fx)); el.setAttribute('r', px(7 * sc)); }
          const y0 = S.kind === 'fly' ? vh * (0.3 + rnd() * 0.5) : -20, kf = [[0, { transform: TF(x, y0, 1, 0), opacity: 0 }], [t0, { transform: TF(x, y0, 1, 0), opacity: 0 }]];
          for (let q = 1; q <= 6; q++) {
            const yq = S.kind === 'fly' ? y0 - q * 6 * sc + Math.sin(q * 2 + k) * 14 * sc : y0 + fall * q / 6;
            kf.push([t0 + dur * q / 6, { transform: TF(x + Math.sin(q * 1.4 + k) * 26 * sc, yq, 1, q * (S.kind === 'snow' ? 0 : 60)), opacity: q === 6 ? 0 : (S.kind === 'fly' ? (q % 2 ? 1 : 0.25) : 0.95) }]);
          }
          tl(el, kf);
        }
      });
      tintK.push([L.green + L.seasonMs * 0.6, { fill: GM_SEASONS[3].tint, opacity: 0 }]);
      tl(tint, tintK);
      // the green crown lifts back with a burst of new leaves
      for (let k = 0; k < 14; k++) {
        const sp = spots[Math.floor(rnd() * spots.length)], lf = pin(svgEl('path', { d: gmLeafD(10 * sc), fill: GM_LEAF[3 + (k % 2)] }, fx)), a = rnd() * Math.PI * 2, d = (30 + rnd() * 50) * sc, t0 = L.green + 200 + rnd() * 300;
        tl(lf, [[0, { transform: TF(sp.x, sp.y, 0), opacity: 0 }], [t0, { transform: TF(sp.x, sp.y, 0), opacity: 1, easing: 'ease-out' }], [t0 + 800, { transform: TF(sp.x + Math.cos(a) * d, sp.y + Math.sin(a) * d, 1, rnd() * 180), opacity: 0 }]]);
      }

      // 18. the forest is sealed: the circle lifts off the floor, stands up and grows round the robot into a great sigil
      //     (rings, runes, the five swords pointing in and the star that joins them), turning slowly; its face fills in
      //     and it widens until it covers the whole page; behind it the forest goes and the hangar comes back; then the
      //     seal closes down into the collar and is gone in a flash
      const scx = (rb.x0 + rb.x1) / 2, scy = (rb.y0 + rb.y1) / 2, r0 = clamp(Math.min(vw, vh) * 0.42, 120, 520);
      const Rf = (Math.hypot(Math.max(scx, vw - scx), Math.max(scy, vh - scy)) + 40) / r0;
      const seal = pin(svgEl('g', {}, top)), sid = randomId('gm-seal-'), sgr = svgEl('radialGradient', { id: sid }, fdefs);
      [[0, '#2a6a46'], [0.55, '#123a26'], [0.9, '#0a2418'], [1, '#06140c']].forEach(([o, c]) => svgEl('stop', { offset: o, 'stop-color': c }, sgr));
      const face = svgEl('circle', { r: px(r0), fill: `url(#${sid})`, opacity: 0 }, seal);
      const sig = svgEl('g', {}, seal);
      [[1, GM_GOLD, 16, 0.35], [1, GM_GOLD_LT, 4.5, 1], [0.8, GM_GOLD_LT, 2.2, 0.85], [0.36, GM_GOLD_LT, 2.2, 0.85]].forEach(([k, c, w, op]) => svgEl('circle', { r: px(r0 * k), fill: 'none', stroke: c, 'stroke-width': px(w * sc), opacity: op }, sig));
      const star = [];
      for (let j = 0; j < 5; j++) { const a = -Math.PI / 2 + j * 2 * 2 * Math.PI / 5; star.push([Math.cos(a) * r0 * 0.8, Math.sin(a) * r0 * 0.8]); }
      [[GM_GOLD, 8, 0.35], [GM_GOLD_LT, 2.2, 0.9]].forEach(([c, w, op]) => svgEl('path', { d: gmPoly(star), fill: 'none', stroke: c, 'stroke-width': px(w * sc), opacity: op, 'stroke-linejoin': 'round' }, sig));
      for (let k = 0; k < 20; k++) {
        const a = k / 20 * Math.PI * 2;
        const g = svgEl('g', { transform: `rotate(${px(a * 180 / Math.PI + 90)})` }, sig);
        gmRune(g, k, 0, -r0 * 0.9, r0 * 0.045, 1.6 * sc, GM_GOLD);
      }
      GM_ROW.forEach((i, j) => {
        const a = -90 + j * 72, hold = svgEl('g', { transform: `rotate(${a + 90}) translate(0 ${px(-r0 * 1.02)})` }, sig), sw = gmSword(hold, r0 * 0.3, GM_TEAM[i]);
        sw.g.setAttribute('transform', 'rotate(180)');
        sw.lit.setAttribute('opacity', '0.95');
        const gl2 = svgEl('circle', { cy: px(r0 * 0.22), r: px(r0 * 0.12), fill: gmGlow(fdefs, GM_TEAM[i]) }, hold);
        hold.insertBefore(gl2, sw.g);
      });
      svgEl('circle', { r: px(r0 * 0.3), fill: gmGlow(fdefs, GM_GOLD_LT, [[0, 0.8], [0.5, 0.35], [1, 0]]) }, sig);
      const flat = (cRxL + cRxR) / 2 / r0, h0 = L.hide, up = h0 + 500, stand = h0 + 1700, cover0 = h0 + 2500, cover1 = h0 + 3300, close0 = h0 + 3700, close1 = h0 + 4700;
      tl(seal, [[0, { transform: TF(rcx, rcy, flat, 0, cRy / r0), opacity: 0 }], [h0, { transform: TF(rcx, rcy, flat, 0, cRy / r0), opacity: 0 }], [h0 + 400, { transform: TF(rcx, rcy, flat, 0, cRy / r0), opacity: 1 }],
        [up, { transform: TF(rcx, rcy, flat, 0, cRy / r0), easing: 'ease-in-out' }], [stand, { transform: TF(scx, scy, 1, 40, 1) }], [cover0, { transform: TF(scx, scy, 1, 75, 1), easing: 'ease-in' }],
        [cover1, { transform: TF(scx, scy, Rf, 120, Rf) }], [close0, { transform: TF(scx, scy, Rf, 135, Rf), easing: 'cubic-bezier(.6,0,.4,1)' }], [close1, { transform: TF(N.x, N.y, 0.03, 300, 0.03), opacity: 1 }], [close1 + 80, { opacity: 0 }]]);
      tl(face, [[0, { opacity: 0 }], [stand - 300, { opacity: 0 }], [cover1 - 200, { opacity: 1 }]]);
      // once the seal covers the page, the forest goes behind it and the hangar is back in the bay
      tl(page, [[0, { opacity: 1 }], [cover1 + 50, { opacity: 1, easing: STEP }], [cover1 + 51, { opacity: 0 }]]);
      tl(fx, [[0, { opacity: 1 }], [cover1 + 50, { opacity: 1, easing: STEP }], [cover1 + 51, { opacity: 0 }]]);
      // the flash where it closes into the collar
      const flash = around(svgEl('circle', { cx: px(N.x), cy: px(N.y), r: px(70 * sc), fill: gmGlow(fdefs, GM_GOLD_LT) }, top), N.x, N.y);
      tl(flash, [[0, { opacity: 0, transform: 'scale(0.3)' }], [close1 - 60, { opacity: 0, transform: 'scale(0.3)' }], [close1 + 60, { opacity: 1, transform: 'scale(1.4)' }], [close1 + 700, { opacity: 0, transform: 'scale(2.2)' }]]);
      gmSparks(top, N.x, N.y, 60 * sc, close1, keep, rnd, [GM_GOLD_LT, '#ffffff', ...GM_TEAM], 14, 2.6 * sc);
      gmAfter(layer, L.art, mine(() => gmShowArt(200)));
    } else {
      if (page) page.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' });
      gmAfter(layer, L.art, mine(() => gmShowArt(L.end - L.art)));
    }
    const stopNow = () => anims.forEach(a => a.cancel());
    gmStopLanding = stopNow;
    return Promise.allSettled(anims.map(x => x.finished)).then(() => {
      if (gmStopLanding === stopNow) gmStopLanding = null;
      if (part) part.style.visibility = '';
      layer.remove();
      if (gen === gmGen) gmDrop();
      if (page) page.remove();
      if (front) front.remove();
    });
  }

  // click: the forest takes the page, the antlers branch out, the eyes in the trees, the five elements and the ring of
  // swords; flight: the falcon carries the part through the trunks, along the river, up an antler drawn in blossom
  // and out of the mist; landing: the great tree, the wreath that becomes the collar, the beasts on the branches,
  // the seasons, and the forest hiding again
  themes.gingaman = { charge: gmClick, flight: { duration: GM_FLY.duration, cue: gmCue, route: gmRoute, easing: 'linear', wake: false, trail: gmTrail, land: gmLanding } };
})(typeof window !== 'undefined' ? window : globalThis);
