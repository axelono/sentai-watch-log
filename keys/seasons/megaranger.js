// Megaranger (1997), a new key (Axel, 2026-12-12: all 18 picks). Premise only: five young people are given suits made
// with a computer network's technology and fight an invading digital empire; five members, red, black, blue,
// yellow and pink. The one idea through the whole moment: a late-90s home computer. The page becomes its desktop, the
// bay is a 3D window on it called HANGAR, and the key's own pixel cursor stays on screen from the click to the landing.
// Click: the screen switches on like an old CRT and boots with beeps and a pixel loading bar; the desktop comes up,
// with icons, a taskbar and the HANGAR window, where the robot renders in as a wireframe and then line by line; the
// cursor hops off the key's emblem and double-clicks Network, and a dial-up line screeches its way to the key, which
// connects; corrupt glitch blocks leak in from the edges and the cursor drags each one to the Trash; it runs Setup,
// a wizard whose fighter select locks in the five members, a sixth slot left locked (each lights its mark on the key); five pop-ups in the
// team's colours cascade open, fill their progress bars and minimize into five taskbar buttons that stay to the end.
// Then a versus screen, ROUND 1 and FIGHT!, and a tag-team bout: black, blue, yellow and pink each tag in for one move
// on a glitch fighter and red's special move is the K.O.
// Flight: a download dialog fills across the whole flight; the cursor drags the part through a network of glowing
// cables between pixel monitors set at the corners of a giant cursor arrow, the part riding as a data packet and
// leaving square pixels that fill in the arrow as pixel art; then a browser window opens on an 8-bit side-scroller
// where the part hops the gaps and strikes a glitch boss at the top of each hop in Round 2, the health bars draining to a
// K.O., and it drops into the HANGAR window as the download reaches 100%.
// Landing: the core casing renders in, wireframe, flat polygons, then texture; the final round in the HANGAR window,
// the robot against a big glitch fighter to K.O. and PERFECT; the cursor clicks Save and a floppy
// spins and writes, GAME SAVED; a high score table fills in (a sixth row stays question marks), the team entering initials as the scores count up, the
// perfect bonus from the flight included; the screen powers off to a bright dot and the hangar comes back.
// Registers its theme in SentaiKeyTurnKit.themes; keys/key-turn.js plays it (see docs/DESIGN.md, "Part install").
(function (root) {
  'use strict';
  const { themes, svgEl, randomId, bayBox, pageLayer } = root.SentaiKeyTurnKit;

  // red, black, blue, yellow, pink
  const MG_TEAM = ['#e23a3a', '#2b2d36', '#2f6fd6', '#f2c230', '#f06aa8'];
  const MG_LIGHT = ['#ff9a8a', '#d6d9e4', '#9cc4ff', '#ffe58a', '#ffbcdc'];
  const MG_INIT = ['RED', 'BLK', 'BLU', 'YEL', 'PNK'];
  const MG_NAME = ['RED', 'BLACK', 'BLUE', 'YELLOW', 'PINK'];
  // where each member stands in a row, left to right: black, blue, red, yellow, pink (red in the middle); the key's
  // five marks, the team select slots, the pop-ups and the taskbar buttons all go in this order
  const MG_ROW = [1, 2, 0, 3, 4];
  const MG_IND = '#484A87', MG_IND_DK = '#1d1e46', MG_MINT = '#63E5AB', MG_MINT_LT = '#c6fbe3';
  const MG_GREY = '#c3c3c3', MG_HI = '#ffffff', MG_LO = '#6e6e78', MG_INK = '#101018', MG_SCREEN = '#0c0e2a';
  const MG_SOCKET = [120, 224];
  const MG_MARKS = [76, 98, 120, 142, 164].map(x => [x, 192]);
  const MG_TIP = [94, 58];      // the emblem cursor's tip, key units
  const MG_KEY_ARROW = 98;     // the emblem cursor's height, key units
  // the cursor arrow, in its own units (tip at 0 0, 18 tall)
  const MG_ARROW = [[0, 0], [0, 16], [4, 12.4], [6.6, 18], [9.2, 16.8], [6.8, 11.4], [11.4, 11.4]];
  // the core casing, robot units
  const MG_CORE = [[158, 204], [242, 204], [239, 218], [232, 226], [235, 237], [230, 247], [233, 257], [224, 280], [211, 284], [189, 284], [176, 280], [167, 257], [170, 247], [165, 237], [168, 226], [161, 218]];
  const MG_CORE_BARS = [212, 226, 262];

  const px = v => (+v).toFixed(1);
  const pin = node => { node.style.transformBox = 'view-box'; node.style.transformOrigin = '0px 0px'; return node; };
  const around = (node, x, y) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = `${px(x)}px ${px(y)}px`; return node; };
  const TF = (x, y, s = 1, r = 0, sy = Math.abs(s)) => `translate(${px(x)}px, ${px(y)}px) rotate(${px(r)}deg) scale(${(+s).toFixed(3)}, ${(+sy).toFixed(3)})`;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = u => { u = clamp(u, 0, 1); return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; };
  function mgRandom(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  // a soft fill for glows: a radial fade to clear, in place of a blur filter
  function mgGlow(defs, colour, stops) {
    const id = randomId('mg-glow-'), g = svgEl('radialGradient', { id }, defs);
    (stops || [[0, 1], [0.45, 0.7], [0.75, 0.25], [1, 0]]).forEach(([off, op]) => svgEl('stop', { offset: off, 'stop-color': colour, 'stop-opacity': op }, g));
    return `url(#${id})`;
  }
  function mgLinear(defs, stops, x1, y1, x2, y2) {
    const id = randomId('mg-lin-'), g = svgEl('linearGradient', { id, x1, y1, x2, y2 }, defs);
    stops.forEach(([off, c, op]) => svgEl('stop', { offset: off, 'stop-color': c, 'stop-opacity': op == null ? 1 : op }, g));
    return `url(#${id})`;
  }
  function mgLayer(z) { const p = pageLayer(); if (p && z != null) p.style.zIndex = String(z); return p; }
  const mgView = () => [typeof innerWidth === 'number' ? innerWidth : 800, typeof innerHeight === 'number' ? innerHeight : 600];
  // a path's points mapped through f: every command (absolute or relative M L H V Q C S T Z) is tracked from the
  // current point and written back absolute, H and V as L, so no coordinate is left in the path's own units
  function mgMapPath(d, f) {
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
  const mgPoly = pts => 'M' + pts.map(([x, y]) => `${px(x)} ${px(y)}`).join(' L') + ' Z';
  const mgLine = pts => 'M' + pts.map(([x, y]) => `${px(x)} ${px(y)}`).join(' L');
  const mgDot = (x, y, r) => `M${px(x - r)} ${px(y)} a${px(r)} ${px(r)} 0 1 0 ${px(2 * r)} 0 a${px(r)} ${px(r)} 0 1 0 ${px(-2 * r)} 0 Z`;
  // an n-pointed star round cx cy, its first point straight up


  // The page: a layer at z-index 4, above the bench and the bay but under the flying part (its overlay is at 5).
  // Everything on it sits in one group behind a clip path, an outline of the window with holes cut (even-odd) where
  // the key shows through.
  function mgPage(page, vw, vh) {
    const defs = svgEl('defs', {}, page), id = randomId('mg-page-'), m = 60;
    const outer = `M${-m} ${-m} H${px(vw + m)} V${px(vh + m)} H${-m} Z`, holes = [];
    const cut = svgEl('path', { d: outer, 'clip-rule': 'evenodd' }, svgEl('clipPath', { id, clipPathUnits: 'userSpaceOnUse' }, defs));
    const back = svgEl('g', { 'clip-path': `url(#${id})` }, page);
    return { page, defs, back, m, cut(d) { holes.push(d); cut.setAttribute('d', outer + ' ' + holes.join(' ')); }, uncut() { holes.length = 0; cut.setAttribute('d', outer); } };
  }
  // While the page is up, the bay is lifted above it (z-index 5 against the page's 4) and the hangar drawn behind the
  // robot is hidden, so the robot stands on the desktop, not in a box. Put back as the page fades
  // (the hangar fades in), or after four minutes.
  let mgLifted = null;
  function mgLift(bay, robot) {
    if (!bay || !bay.style) return;
    if (!mgLifted || mgLifted.bay !== bay) {
      mgDrop();
      mgLifted = { bay, position: bay.style.position, zIndex: bay.style.zIndex, art: [] };
      bay.style.position = 'relative'; bay.style.zIndex = '5';
    }
    let own = robot;
    while (own && own.parentNode && own.parentNode !== bay) own = own.parentNode;
    if (own && own.parentNode === bay && !mgLifted.art.length) {
      for (let n = bay.firstElementChild; n && n !== own; n = n.nextElementSibling) {
        if (!n.style || n.tagName === 'defs' || n.tagName === 'title') continue;
        mgLifted.art.push({ n, v: n.style.visibility });
        n.style.visibility = 'hidden';
      }
    }
    clearTimeout(mgLifted.timer);
    mgLifted.timer = setTimeout(mgDrop, 240000);
  }
  function mgShowArt(ms) {
    const l = mgLifted;
    if (!l) return;
    l.art.forEach(({ n, v }) => {
      n.style.visibility = v;
      if (ms && n.animate) n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, easing: 'ease-in-out' });
    });
    l.art = [];
  }
  function mgDrop() {
    const l = mgLifted;
    if (!l) return;
    mgShowArt(0);
    mgLifted = null; clearTimeout(l.timer);
    l.bay.style.position = l.position; l.bay.style.zIndex = l.zIndex;
  }
  function mgFindBay() {
    const doc = root.document, robot = doc && doc.querySelector ? doc.querySelector('svg[data-era] svg[data-robot]') : null;
    const bay = robot && robot.ownerSVGElement;
    return bay && bay.style ? { bay, robot } : null;
  }
  // run fn after ms of animation time (an animation, not a timer, so it keeps step when the preview slows things down)
  function mgAfter(parent, ms, fn) {
    const tick = svgEl('g', {}, parent);
    const a = tick.animate([{ opacity: 1 }, { opacity: 1 }], { duration: Math.max(1, ms) });
    a.finished.then(() => { tick.remove(); fn(); }, () => tick.remove());
    return a;
  }
  // fn(t) every frame, t read from an animation clock (so it keeps step with the preview's speed), until the clock
  // ends or node leaves the page; hands back a stop
  function mgDrive(node, clock, fn) {
    let raf = 0, on = true;
    const frame = () => {
      if (!on || !node.isConnected) return;
      fn(+clock.currentTime || 0);
      if (clock.playState !== 'finished') raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { on = false; cancelAnimationFrame(raf); };
  }
  // sparks out of x y, n of them, about d far
  function mgSparks(parent, x, y, d, t, keep, rnd, colours, n = 10, r = 2.6) {
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2 + rnd() * 0.4, dd = d * (0.6 + rnd() * 0.5), sp = pin(svgEl('circle', { r: px(r), fill: colours[k % colours.length], opacity: 0 }, parent));
      keep(sp.animate([{ transform: TF(x, y, 1), opacity: 1 }, { transform: TF(x + Math.cos(a) * dd, y + Math.sin(a) * dd, 0.4), opacity: 0 }], { duration: 650, delay: t + rnd() * 40, easing: 'ease-out', fill: 'forwards' }));
    }
  }

  const mgRect = (x, y, w, h) => `M${px(x)} ${px(y)} h${px(w)} v${px(h)} h${px(-w)} Z`;
  // a rounded rectangle
  function mgRound(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    return `M${px(x + r)} ${px(y)} H${px(x + w - r)} Q${px(x + w)} ${px(y)} ${px(x + w)} ${px(y + r)} V${px(y + h - r)} Q${px(x + w)} ${px(y + h)} ${px(x + w - r)} ${px(y + h)} H${px(x + r)} Q${px(x)} ${px(y + h)} ${px(x)} ${px(y + h - r)} V${px(y + r)} Q${px(x)} ${px(y)} ${px(x + r)} ${px(y)} Z`;
  }
  const MG_FONT = "'Lucida Console', 'Courier New', monospace";
  function mgText(parent, x, y, size, str, fill, extra = {}) {
    const t = svgEl('text', Object.assign({ x: px(x), y: px(y), 'font-size': px(size), 'font-family': MG_FONT, 'font-weight': 700, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill }, extra), parent);
    t.textContent = str;
    return t;
  }

  // ---------- small helpers ----------

  // keyframes on a timeline E long from [ms, props] pairs, offsets kept in order, held at both ends
  function mgKF(E, pairs) {
    const out = [Object.assign({}, pairs[0][1], { offset: 0 })];
    let last = 0;
    pairs.forEach(([t, k]) => { last = clamp(t / E, last, 1); out.push(Object.assign({}, k, { offset: last })); });
    out.push(Object.assign({}, pairs[pairs.length - 1][1], { offset: 1 }));
    out.forEach(k => { if (k.easing == null) delete k.easing; });
    return out;
  }
  const STEP = 'steps(1, end)';
  // The character sheet uses one transparent 128px cell per pose, with a
  // portrait in the last column. Resolve beside this season's script so the
  // main page and the nested part-install preview share the same asset.
  const sheetPath = '../../assets/sprites/megaranger/fighters.png';
  const scriptURL = root.document?.currentScript?.src;
  const sheetURL = scriptURL ? new URL(sheetPath, scriptURL).href : sheetPath;
  const columns = ['idle', 'idle2', 'windup', 'punch', 'kick', 'block', 'hit', 'upper', 'sweep', 'special', 'win', 'portrait'];
  const GLITCH = 5, MECHA = 6;
  function mgCell(parent, row, pose, x, y, size) {
    const cell = svgEl('svg', { x, y, width: size, height: size, overflow: 'hidden',
      viewBox: `${128 * columns.indexOf(pose)} ${128 * row} 128 128` }, parent);
    const image = svgEl('image', { href: sheetURL, width: 128 * columns.length, height: 128 * 7 }, cell);
    image.style.imageRendering = 'pixelated';
    return cell;
  }
  function mgFigure(parent, row, pose, unit) {
    const scale = unit / 2.4;
    return mgCell(parent, row, pose, -(row === GLITCH ? 72 : 56) * scale, -121 * scale, 128 * scale);
  }
  function mgFrames(parent, row, unit) {
    return {
      play(tl, seq) {
        for (const pose of new Set(seq.map(([, name]) => name))) {
          const frame = svgEl('g', { opacity: 0 }, parent);
          mgFigure(frame, row, pose, unit);
          tl(frame, seq.map(([t, name]) => [t, { opacity: name === pose ? 1 : 0, easing: STEP }]));
        }
      }
    };
  }
  // the idle bob between moves: [t, pose] pairs from t0 to t1
  const mgBob = (t0, t1, gap = 280) => { const o = []; for (let t = t0, k = 0; t < t1; t += gap, k++) o.push([t, k % 2 ? 'idle2' : 'idle']); return o; };
  // the bob from t0 to t1 with moves laid over it: events are [from, to, pose], in time order
  function mgSeq(t0, t1, events) {
    let seq = mgBob(t0, t1);
    events.forEach(([a, b, n]) => { seq = seq.filter(([t]) => t < a || t >= b); seq.push([a, n]); if (b < t1) seq.push([b, 'idle']); });
    seq.sort((x, y) => x[0] - y[0]);
    return [[0, 'idle'], ...seq.filter(([t]) => t > 0)];
  }
  function mgInside(V, x, y) {
    let c = false;
    for (let i = 0, j = V.length - 1; i < V.length; j = i++) {
      const [xi, yi] = V[i], [xj, yj] = V[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // the cells of a pixel-art cursor arrow n cells tall: those whose middle is inside the arrow; edge cells are the
  // ones with a neighbour outside
  function mgArrowCells(n) {
    const k = n / 18, V = MG_ARROW.map(([x, y]) => [x * k, y * k]), cells = [], on = {};
    for (let j = 0; j < n; j++) for (let i = 0; i < Math.ceil(12 * k); i++) if (mgInside(V, i + 0.5, j + 0.5)) { on[i + ',' + j] = true; cells.push({ i, j }); }
    cells.forEach(c => { c.edge = ![[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => on[(c.i + a) + ',' + (c.j + b)]); });
    return { cells, V };
  }
  const intersects = (a, b, m = 0) => a.x0 < b.x1 + m && a.x1 > b.x0 - m && a.y0 < b.y1 + m && a.y1 > b.y0 - m;
  const R = (x0, y0, x1, y1) => ({ x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 });
  const fromBox = b => R(b.left, b.top, b.left + b.width, b.top + b.height);
  // the biggest of the four bands round the obstacle o inside the box b (above, below, left or right of it)
  function mgFree(b, o) {
    if (!o) return b;
    const c = [R(b.x0, b.y0, b.x1, Math.min(b.y1, o.y0)), R(b.x0, Math.max(b.y0, o.y1), b.x1, b.y1),
      R(b.x0, b.y0, Math.min(b.x1, o.x0), b.y1), R(Math.max(b.x0, o.x1), b.y0, b.x1, b.y1)].filter(r => r.w > 0 && r.h > 0);
    c.sort((p, q) => Math.min(q.w, q.h * 1.6) * q.h - Math.min(p.w, p.h * 1.6) * p.h);
    return c[0] || b;
  }

  // the cursor: the classic arrow, white with a black edge, tip at 0 0, 18 units tall
  function mgCursor(parent) {
    const g = svgEl('g', {}, parent);
    svgEl('path', { d: mgPoly(MG_ARROW.map(([x, y]) => [x + 0.9, y + 1.1])), fill: '#000000', opacity: 0.35 }, g);
    svgEl('path', { d: mgPoly(MG_ARROW), fill: MG_HI, stroke: MG_INK, 'stroke-width': 1.2, 'stroke-linejoin': 'miter', 'vector-effect': 'non-scaling-stroke' }, g);
    return g;
  }
  // a bevelled grey panel (raised, or sunk when in is true)
  function mgBevel(parent, x, y, w, h, opt = {}) {
    const g = svgEl('g', {}, parent), b = opt.b || 1.6;
    svgEl('path', { d: mgRect(x, y, w, h), fill: opt.fill || MG_GREY }, g);
    const tl = opt.in ? MG_LO : MG_HI, br = opt.in ? MG_HI : MG_LO;
    svgEl('path', { d: `M${px(x)} ${px(y + h)} V${px(y)} H${px(x + w)}`, fill: 'none', stroke: tl, 'stroke-width': px(b) }, g);
    svgEl('path', { d: `M${px(x)} ${px(y + h)} H${px(x + w)} V${px(y)}`, fill: 'none', stroke: br, 'stroke-width': px(b) }, g);
    if (!opt.in) svgEl('path', { d: mgRect(x, y, w, h), fill: 'none', stroke: MG_INK, 'stroke-width': 0.8, opacity: 0.6 }, g);
    return g;
  }
  function mgButton(parent, x, y, w, h, label, s) {
    const g = svgEl('g', {}, parent);
    mgBevel(g, x, y, w, h, { b: 1.4 * s });
    if (label) mgText(g, x + w / 2, y + h / 2 + 0.5, 10 * s, label, MG_INK, { 'font-weight': 400 });
    return g;
  }
  // a window: a bevelled frame with a title bar (bar is the title bar's colour) and the three buttons; hands back the
  // group and the body's box
  function mgWin(parent, defs, x, y, w, h, title, s, opt = {}) {
    const g = svgEl('g', {}, parent), tb = 18 * s, p = 3 * s;
    mgBevel(g, x, y, w, h, { b: 2 * s });
    const bar = opt.bar || MG_IND, fillBar = mgLinear(defs, [[0, opt.barDark || '#0a0a52'], [1, bar]], 0, 0, 1, 0);
    svgEl('path', { d: mgRect(x + p, y + p, w - 2 * p, tb), fill: fillBar }, g);
    if (opt.icon !== false) { const ic = svgEl('g', { transform: `translate(${px(x + p + 4 * s)} ${px(y + p + 3 * s)}) scale(${(0.66 * s).toFixed(3)})` }, g); mgCursor(ic); }
    mgText(g, x + p + 18 * s, y + p + tb / 2 + 0.5, 10 * s, title, MG_HI, { 'text-anchor': 'start' });
    const bs = tb - 5 * s;
    ['x', 'o', '_'].forEach((c, k) => {
      const bx = x + w - p - 3 * s - (k + 1) * (bs + 2 * s) + 2 * s, by = y + p + 2.5 * s, b = mgBevel(g, bx, by, bs, bs, { b: 1.2 * s });
      if (c === 'x') svgEl('path', { d: `M${px(bx + bs * 0.28)} ${px(by + bs * 0.28)} L${px(bx + bs * 0.72)} ${px(by + bs * 0.72)} M${px(bx + bs * 0.72)} ${px(by + bs * 0.28)} L${px(bx + bs * 0.28)} ${px(by + bs * 0.72)}`, stroke: MG_INK, 'stroke-width': px(1.6 * s) }, b);
      else if (c === 'o') svgEl('path', { d: mgRect(bx + bs * 0.25, by + bs * 0.25, bs * 0.5, bs * 0.45), fill: 'none', stroke: MG_INK, 'stroke-width': px(1.2 * s) }, b);
      else svgEl('path', { d: `M${px(bx + bs * 0.25)} ${px(by + bs * 0.72)} H${px(bx + bs * 0.65)}`, stroke: MG_INK, 'stroke-width': px(1.8 * s) }, b);
    });
    return { g, body: R(x + p, y + p + tb + 2 * s, x + w - p, y + h - p), tb };
  }
  // the desktop icons, 32 units across, centred on 0 0
  function mgIcon(parent, kind, s) {
    const g = svgEl('g', {}, parent), k = svgEl('g', { transform: `scale(${s.toFixed(3)})` }, g);
    const P = (d, fill, extra) => svgEl('path', Object.assign({ d, fill, stroke: MG_INK, 'stroke-width': 1.2, 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke' }, extra || {}), k);
    if (kind === 'net') {
      P(mgRect(-13, -12, 20, 15), '#d8d8d8'); P(mgRect(-11, -10, 16, 11), '#1f6fd0'); P(mgRect(-7, 3, 8, 4), '#a8a8a8');
      P(mgDot(7, 4, 8), '#3fa0e6'); P('M-1 4 Q7 0 15 4 M-1 4 Q7 8 15 4 M7 -4 V12', 'none', { 'stroke-width': 0.9 });
      P('M5 -6 L10 -12 M10 -12 L15 -10', 'none', { stroke: MG_MINT, 'stroke-width': 1.6 });
    } else if (kind === 'setup') {
      P(mgRect(-12, -10, 22, 20), '#e8c070'); P('M-12 -10 L-6 -15 L16 -15 L10 -10 Z', '#f6d896'); P('M10 -10 L16 -15 V5 L10 10 Z', '#c89a46');
      P(mgDot(-1, 0, 7), '#e9eef4'); P(mgDot(-1, 0, 2), '#9aa3ad'); P('M-6 -4 Q-1 -8 4 -4', 'none', { stroke: '#d77cff', 'stroke-width': 1.4 });
    } else if (kind === 'trash') {
      P('M-9 -8 L9 -8 L7 14 L-7 14 Z', '#b9c2cc'); P(mgRect(-11, -12, 22, 4), '#d6dde4'); P(mgRect(-3, -15, 6, 3), '#d6dde4');
      P('M-4 -4 L-3.5 11 M0 -4 V11 M4 -4 L3.5 11', 'none', { 'stroke-width': 1 });
    } else if (kind === 'game') {
      P(mgRound(-14, -4, 28, 14, 5), '#5a5e70'); P(mgDot(-7, 3, 3.4), '#2b2d36'); P(mgDot(6, 1, 2.2), '#e23a3a'); P(mgDot(10, 5, 2.2), '#f2c230');
      P('M-7 -4 V-12', 'none', { 'stroke-width': 2.4 }); P(mgDot(-7, -13, 3), '#e23a3a');
    } else {
      P('M-9 -14 H5 L11 -8 V14 H-9 Z', '#ffffff'); P('M5 -14 V-8 H11', '#e8e8e8');
      P('M-5 -5 H6 M-5 -1 H6 M-5 3 H6 M-5 7 H2', 'none', { stroke: '#7a7a90', 'stroke-width': 1 });
    }
    return g;
  }

  // ---------- the desktop ----------

  // The page as the computer's desktop (window pixels): indigo wallpaper with a big faint cursor, faint scan lines,
  // icons down the edges (kept off the key and the bay), the taskbar with the MEGA button, the five team buttons and
  // the clock, and the HANGAR window round the bay: a dark 3D viewport with a floor grid that the robot stands in
  // (the bay is lifted above the page). Everything is drawn in its end state; the click animates it in.
  function mgWorld(pg, g, vw, vh, at) {
    const defs = pg.defs, m = pg.m, sc = clamp(Math.min(vw, vh) / 480, 0.75, 1.8), s = clamp(sc, 0.85, 1.5);
    const world = svgEl('g', {}, g);
    svgEl('path', { d: mgRect(-m, -m, vw + 2 * m, vh + 2 * m), fill: mgLinear(defs, [[0, '#17183f'], [0.55, MG_IND], [1, '#2a5f6e']], 0, 0, 0.5, 1) }, world);
    const wm = svgEl('g', { transform: `translate(${px(vw * 0.5 - 60 * sc)} ${px(vh * 0.32)}) scale(${(9 * sc).toFixed(3)})`, opacity: 0.08 }, world);
    svgEl('path', { d: mgPoly(MG_ARROW), fill: MG_MINT }, wm);
    mgText(world, vw * 0.5, vh * 0.32 + 190 * sc, 34 * sc, 'MEGA', MG_MINT, { opacity: 0.1, 'letter-spacing': px(10 * sc) });
    const tbH = clamp(30 * sc, 24, 42), tbY = vh - tbH;
    // the HANGAR window, round the bay
    const bayR = at.bay ? fromBox(at.bay) : null;
    let hangar = null;
    if (bayR && bayR.w > 20 && bayR.h > 20) {
      const tb = 18 * s, pad = 4 * s, wy = bayR.y0 - pad - tb - 4 * s, top = wy < 4;
      const x = bayR.x0 - pad, y = top ? bayR.y0 : wy, w = bayR.w + 2 * pad, h = (top ? bayR.h : bayR.y1 - wy) + pad;
      const win = mgWin(world, defs, x, y, w, h, 'HANGAR', s);
      const body = top ? R(bayR.x0, bayR.y0 + tb + 4 * s, bayR.x1, bayR.y1) : R(bayR.x0, bayR.y0, bayR.x1, bayR.y1);
      const iid = randomId('mg-in-'), inner = svgEl('g', { id: iid }, defs);
      svgEl('path', { d: mgRect(body.x0, body.y0, body.w, body.h), fill: mgLinear(defs, [[0, '#06071c'], [0.6, MG_SCREEN], [1, '#152a3a']], 0, 0, 0, 1) }, inner);
      const hz = body.y0 + body.h * 0.6, vx = (body.x0 + body.x1) / 2;
      let grid = '';
      for (let k = -8; k <= 8; k++) grid += `M${px(vx + k * body.w * 0.06)} ${px(hz)} L${px(vx + k * body.w * 0.34)} ${px(body.y1)} `;
      for (let k = 0; k < 7; k++) { const y = hz + (body.y1 - hz) * Math.pow(k / 6, 1.7); grid += `M${px(body.x0)} ${px(y)} H${px(body.x1)} `; }
      svgEl('path', { d: grid, stroke: MG_MINT, 'stroke-width': 1, opacity: 0.35, fill: 'none' }, inner);
      svgEl('path', { d: `M${px(body.x0)} ${px(hz)} H${px(body.x1)}`, stroke: MG_MINT_LT, 'stroke-width': 1.4, opacity: 0.6 }, inner);
      for (let k = 0; k < 30; k++) { const sx = body.x0 + body.w * ((k * 0.618) % 1), sy = body.y0 + (hz - body.y0) * ((k * 0.381 + 0.07) % 1); svgEl('path', { d: mgRect(sx, sy, 1.6, 1.6), fill: MG_MINT_LT, opacity: 0.5 }, inner); }
      svgEl('use', { href: '#' + iid }, win.g);
      // a Save button on the title bar, for the landing
      const bw = 44 * s, bx = x + w - 3 * s - 3 * (tb - 3 * s) - 10 * s - bw, by = y + 3 * s + 2 * s;
      const save = mgButton(win.g, bx, by, bw, tb - 4 * s, '', s);
      mgFloppy(save, bx + 8 * s, by + (tb - 4 * s) / 2, 0.26 * s);
      mgText(save, bx + 29 * s, by + (tb - 4 * s) / 2 + 0.5, 8.5 * s, 'Save', MG_INK, { 'font-weight': 400 });
      hangar = { win, body, iid, save, saveAt: [bx + bw / 2, by + (tb - 4 * s) / 2], rect: R(x, y, x + w, y + h) };
    }
    // the taskbar
    const bar = svgEl('g', {}, world);
    mgBevel(bar, -m, tbY, vw + 2 * m, tbH + m, { b: 2 });
    const sb = mgBevel(bar, 4 * s, tbY + 4 * s, 64 * s, tbH - 8 * s, { b: 1.6 * s });
    const sbi = svgEl('g', { transform: `translate(${px(10 * s)} ${px(tbY + tbH / 2 - 7 * s)}) scale(${(0.78 * s).toFixed(3)})` }, sb);
    mgCursor(sbi);
    mgText(sb, 44 * s, tbY + tbH / 2 + 0.5, 11 * s, 'MEGA', MG_INK);
    const cw = 52 * s, clockX = vw - 6 * s - cw;
    mgBevel(bar, clockX, tbY + 4 * s, cw, tbH - 8 * s, { in: true, b: 1.4 * s });
    const now = new Date(), hh = now.getHours(), mm = now.getMinutes();
    mgText(bar, clockX + cw / 2, tbY + tbH / 2 + 0.5, 10 * s, `${hh % 12 || 12}:${String(mm).padStart(2, '0')} ${hh < 12 ? 'AM' : 'PM'}`, MG_INK, { 'font-weight': 400 });
    const tx0 = 76 * s, tbw = clamp((clockX - 6 * s - tx0) / 5 - 4 * s, 18 * s, 64 * s), taskBtns = [];
    for (let j = 0; j < 5; j++) {
      const i = MG_ROW[j], x = tx0 + j * (tbw + 4 * s), b = mgBevel(world, x, tbY + 4 * s, tbw, tbH - 8 * s, { b: 1.4 * s });
      svgEl('path', { d: mgRect(x + 4 * s, tbY + tbH / 2 - 4.5 * s, 9 * s, 9 * s), fill: MG_TEAM[i], stroke: i === 1 ? MG_LIGHT[1] : MG_INK, 'stroke-width': 1 }, b);
      if (tbw > 34 * s) mgText(b, x + 16 * s + (tbw - 18 * s) / 2, tbY + tbH / 2 + 0.5, 8.5 * s, MG_INIT[i], MG_INK, { 'font-weight': 400 });
      taskBtns.push({ g: b, j, x: x + tbw / 2, y: tbY + tbH / 2 });
    }
    // the icons, in slots down the left edge then the right, off the key and the HANGAR window
    const avoid = (at.avoid || []).concat(hangar ? [hangar.rect] : []), icons = {}, slots = [];
    const iw = 64 * s, ih = 58 * s;
    [0, 1].forEach(side => {
      for (let y = 10 * s; y + ih < tbY - 6 * s; y += ih + 8 * s) {
        const x = side ? vw - 8 * s - iw : 8 * s, r = R(x, y, x + iw, y + ih);
        if (!avoid.some(a => intersects(a, r, 6 * s))) slots.push({ x: x + iw / 2, y: y + 18 * s, side });
      }
    });
    const fallback = k => ({ x: k % 2 ? vw - 8 * s - iw / 2 : 8 * s + iw / 2, y: 28 * s + Math.floor(k / 2) * (ih + 8 * s) });
    const right = slots.filter(p => p.side), trashAt = right.length ? right[right.length - 1] : (slots.length ? slots[slots.length - 1] : fallback(1));
    const rest = slots.filter(p => p !== trashAt);
    const iconG = svgEl('g', {}, world);
    [['net', 'Network'], ['setup', 'Setup'], ['game', 'Arcade'], ['file', 'README.TXT'], ['file', 'MEGA.EXE'], ['trash', 'Trash']].forEach(([kind, label], k) => {
      const p = kind === 'trash' ? trashAt : (rest[k] || (k < 2 ? fallback(k * 2) : null));
      if (!p) return;
      const ig = around(svgEl('g', {}, iconG), p.x, p.y), sel = svgEl('path', { d: mgRect(p.x - 20 * s, p.y - 20 * s, 40 * s, 40 * s), fill: MG_MINT, opacity: 0 }, ig);
      const art = mgIcon(svgEl('g', { transform: `translate(${px(p.x)} ${px(p.y)})` }, ig), kind, s);
      const lab = mgText(ig, p.x, p.y + 28 * s, 9 * s, label, MG_HI, { 'font-weight': 400, stroke: MG_IND_DK, 'stroke-width': px(2.4 * s), 'paint-order': 'stroke' });
      icons[label === 'Network' ? 'net' : label === 'Setup' ? 'setup' : label === 'Trash' ? 'trash' : 'f' + k] = { g: ig, art, sel, lab, x: p.x, y: p.y };
    });
    // the cursor, parked where the click leaves it (the click and the landing draw their own over the bay)
    const cz = 1.45 * s, cursor = pin(mgCursor(svgEl('g', {}, world)).parentNode);
    cursor.firstChild.setAttribute('transform', `scale(${cz.toFixed(3)})`);
    const placeCursor = (x, y) => { cursor.style.transform = TF(x, y); W.cursorAt = [x, y]; };
    // a faint scan line pattern over it all, and a dark edge like the glass of an old screen
    const pid = randomId('mg-scan-'), pat = svgEl('pattern', { id: pid, width: 4, height: px(3), patternUnits: 'userSpaceOnUse' }, defs);
    svgEl('rect', { width: 4, height: 1, fill: '#000000', opacity: 0.18 }, pat);
    const glass = svgEl('g', { 'pointer-events': 'none' }, g);
    svgEl('path', { d: mgRect(-m, -m, vw + 2 * m, vh + 2 * m), fill: `url(#${pid})` }, glass);
    svgEl('path', { d: mgRect(-m, -m, vw + 2 * m, vh + 2 * m), fill: mgGlow(defs, '#000000', [[0, 0], [0.7, 0], [1, 0.35]]) }, glass);
    const flyG = svgEl('g', {}, g);
    const W = { world, glass, flyG, sc, s, cz, tbH, tbY, hangar, taskBtns, icons, bar, startBtn: sb, cursor, cursorAt: [vw / 2, vh / 2], placeCursor, bayR, avoid, coins: 0 };
    placeCursor(vw / 2, vh / 2);
    return W;
  }
  // a pixel floppy disk, 40 units across, centred on its middle when drawn at cx cy
  function mgFloppy(parent, cx, cy, s, opt = {}) {
    const g = svgEl('g', { transform: `translate(${px(cx)} ${px(cy)}) scale(${s.toFixed(3)})` }, parent);
    svgEl('path', { d: 'M-20 -20 H14 L20 -14 V20 H-20 Z', fill: opt.body || '#2a3a8a', stroke: MG_INK, 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke' }, g);
    const shutter = svgEl('path', { d: mgRect(-10, -20, 22, 13), fill: '#c9ced6', stroke: MG_INK, 'stroke-width': 1.4, 'vector-effect': 'non-scaling-stroke' }, g);
    svgEl('path', { d: mgRect(4, -18, 5, 9), fill: '#2a3a8a' }, g);
    svgEl('path', { d: mgRect(-14, 2, 28, 16), fill: '#f4f4f0', stroke: MG_INK, 'stroke-width': 1, 'vector-effect': 'non-scaling-stroke' }, g);
    svgEl('path', { d: 'M-10 7 H10 M-10 11 H6 M-10 15 H8', stroke: MG_TEAM[0], 'stroke-width': 1.4 }, g);
    return { g, shutter };
  }

  // ---------- click ----------

  const MGC = { crt: 0, boot: 500, bootMs: 2700, desk: 3200, deskMs: 700, digit: 3700, digitMs: 2400, hop: 6300, hopMs: 600, net: 7300, dbl: 7800,
    dial: 8200, dialMs: 2300, connect: 10500, glitch: 10900, drag: [11800, 12650, 13500, 14350], dragMs: 520, setup: 15200, setupDbl: 15700,
    wiz: 16000, next: 16900, team: 17300, teamGap: 430, finish: 19700, wizOut: 19950, pop: 20300, popGap: 230, popMs: 1100, min: 21900, minGap: 150,
    vs: 22900, vsOut: 25100, round: 25400, fight: 26300, bout: 27200, tagMs: 1500, red: 33200, special: 33600, specialGap: 220,
    boutOut: 37200, park: 37900, clear: 38300, clearMs: 700 };
  // Mount the ink inside the same SVG group as the actors. Window transforms, screen
  // shake and clipping then move both together. Each phase supplies its existing clock.
  function mgFightInk(parent, box) {
    const canvas = document.createElement('canvas');
    const ctx = box.w > 0 && box.h > 0 ? canvas.getContext('2d') : null;
    const cues = [];
    if (ctx) {
      const holder = svgEl('foreignObject', { x: box.x0, y: box.y0, width: box.w, height: box.h,
        'aria-hidden': 'true', 'pointer-events': 'none' }, parent);
      const scale = Math.min(root.devicePixelRatio || 1, 1.5, 1800 / Math.max(box.w, box.h));
      canvas.width = Math.max(1, Math.ceil(box.w * scale));
      canvas.height = Math.max(1, Math.ceil(box.h * scale));
      canvas.style.cssText = 'display:block;width:100%;height:100%';
      holder.appendChild(canvas);
      ctx.setTransform(canvas.width / box.w, 0, 0, canvas.height / box.h,
        -box.x0 * canvas.width / box.w, -box.y0 * canvas.height / box.h);
      ctx.globalCompositeOperation = 'lighter';
    }
    let painted = false;
    return {
      // A tapered ribbon advances along a quadratic path. The luminous edge gets to
      // the point of contact first, then the packet train collapses into that point.
      sweep(start, ms, colour, width, from, bend, to) {
        cues.push({ start, ms, paint(u) {
          const head = Math.min(1, u / 0.72), tail = Math.max(0, (u - 0.26) / 0.74);
          const point = q => {
            const v = 1 - q;
            return [
              v * v * from[0] + 2 * v * q * bend[0] + q * q * to[0],
              v * v * from[1] + 2 * v * q * bend[1] + q * q * to[1]
            ];
          };
          const left = [], right = [];
          for (let j = 0; j <= 16; j++) {
            const f = j / 16, q = tail + (head - tail) * f, [x, y] = point(q);
            const dx = (1 - q) * (bend[0] - from[0]) + q * (to[0] - bend[0]);
            const dy = (1 - q) * (bend[1] - from[1]) + q * (to[1] - bend[1]);
            const r = width * Math.sin(Math.PI * f) * Math.sqrt(Math.max(0, head - tail)) / (Math.hypot(dx, dy) || 1);
            left.push([x - dy * r, y + dx * r]); right.push([x + dy * r, y - dx * r]);
          }
          ctx.fillStyle = colour; ctx.globalAlpha = 0.8;
          ctx.beginPath();
          ctx.moveTo(...left[0]);
          for (const p of left) ctx.lineTo(...p);
          for (let j = 16; j >= 0; j--) ctx.lineTo(...right[j]);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(...left[0]);
          for (const p of left) ctx.lineTo(...p);
          ctx.lineWidth = Math.max(1, width * 0.18);
          ctx.strokeStyle = '#defff7';
          ctx.stroke();
          for (let j = 1; j <= 8; j++) {
            const [x, y] = point(tail + (head - tail) * j / 9), d = width * (1 - u);
            ctx.fillRect(x - d / 4, y + d * (j % 2 ? 1.6 : -1.9), d * 0.6, d * 0.35);
          }
        } });
      },
      // Rings bank against a guard, travel along the floor or converge on a charge.
      pulse(start, ms, colour, x, y, rx, ry, inward = false) {
        cues.push({ start, ms, paint(u) {
          ctx.strokeStyle = colour; ctx.fillStyle = colour;
          for (let j = 0; j < 2; j++) {
            const f = clamp((u - j * 0.16) / 0.84, 0, 1);
            if (f <= 0 || f >= 1) continue;
            const r = 0.06 + 0.94 * (inward ? (1 - f) * (1 - f) : 1 - (1 - f) * (1 - f));
            ctx.globalAlpha = Math.sin(Math.PI * f) * (j ? 0.5 : 0.95);
            ctx.lineWidth = Math.max(1.1, Math.min(rx, ry) * 0.18 * (1 - f));
            ctx.beginPath();
            ctx.ellipse(x, y, rx * r, ry * r, 0, 0, Math.PI * 2);
            ctx.stroke();
            if (j) continue;
            const size = Math.max(1.4, Math.min(rx, ry) * 0.14);
            for (let k = 0; k < 12; k++) {
              const a = k * Math.PI / 6 + f * (inward ? -0.6 : 0.3);
              ctx.fillRect(x + rx * r * 1.2 * Math.cos(a) - size / 2, y + ry * r * 1.2 * Math.sin(a) - size / 2, size, size);
            }
          }
        } });
      },
      draw(t) {
        if (!ctx) return;
        if (painted) ctx.clearRect(box.x0, box.y0, box.w, box.h);
        painted = false;
        for (const cue of cues) {
          if (t <= cue.start || t >= cue.start + cue.ms) continue;
          cue.paint((t - cue.start) / cue.ms);
          painted = true;
        }
      }
    };
  }

  // the click's canvas layer, over everything: sparks and pixel shards at each hit, and the CRT's scanlines with a
  // slow rolling band. Its clock is a Web Animation on the canvas, so it keeps pace with the rest of the click
  // (the preview's speed setting slows it too). Drawn from the time alone, so a hiccup skips frames, never effects.
  let mgCv = null;
  function mgCanvasDrop() { if (mgCv) { mgCv.stop(); mgCv = null; } }
  function mgCanvas(E, C, hits, vw, vh, keep, ink) {
    mgCanvasDrop();
    if (typeof document === 'undefined') return;
    const cv = document.createElement('canvas'), ctx = cv.getContext && cv.getContext('2d');
    if (!ctx || !cv.animate) return;
    const dpr = Math.min(2, root.devicePixelRatio || 1);
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = `position:fixed;left:0;top:0;width:${vw}px;height:${vh}px;pointer-events:none;z-index:61`;
    document.body.appendChild(cv);
    const clk = keep(cv.animate(mgKF(E, [[0, { opacity: 1 }], [C.clear, { opacity: 1 }], [C.clear + C.clearMs, { opacity: 0 }]]), { duration: E, easing: 'linear', fill: 'both' }));
    const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177) >>> 0; h = Math.imul(h ^ (h >>> 13), 1103515245) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const sCols = ['#ffffff', '#ffe14a', '#ff9a3a', MG_MINT_LT], gCols = ['#ff2bd6', '#29ff7a', '#2b6bff', '#ffffff', '#101018'];
    const lines = document.createElement('canvas');
    lines.width = 1; lines.height = 3;
    const lc = lines.getContext('2d');
    if (lc) { lc.fillStyle = 'rgba(0,0,0,0.16)'; lc.fillRect(0, 2, 1, 1); }
    const scan = lc ? ctx.createPattern(lines, 'repeat') : null, crtOn = 330;
    let raf = 0, stopped = false;
    const stop = () => { stopped = true; cancelAnimationFrame(raf); cv.remove(); };
    mgCv = { stop };
    const frame = () => {
      if (stopped) return;
      if (!cv.isConnected || clk.playState === 'finished' || clk.playState === 'idle') { stop(); return; }
      const t = clk.currentTime || 0;
      ink.draw(t);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);
      if (t > crtOn) {
        if (scan) { ctx.fillStyle = scan; ctx.fillRect(0, 0, vw, vh); }
        const by = ((t / 3200) % 1) * (vh + 160) - 80, g = ctx.createLinearGradient(0, by - 50, 0, by + 50);
        g.addColorStop(0, 'rgba(198,251,227,0)'); g.addColorStop(0.5, 'rgba(198,251,227,0.06)'); g.addColorStop(1, 'rgba(198,251,227,0)');
        ctx.fillStyle = g; ctx.fillRect(0, by - 50, vw, 100);
      }
      const sz = Math.min(vw, vh) / 480;
      hits.forEach((h, n) => {
        const a = t - h.t;
        if (a < 0 || a > 900) return;
        const u = a / 1000;
        if (h.sparks && a < 520) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.lineCap = 'round';
          for (let k = 0; k < h.sparks; k++) {
            const ang = hash(n, k) * Math.PI * 2, sp = (180 + hash(n, k + 99) * 380) * sz, d = sp * u * (1 - u * 0.9), len = (14 + 20 * (1 - a / 520)) * sz;
            const x = h.x + Math.cos(ang) * d, y = h.y + Math.sin(ang) * d;
            ctx.strokeStyle = k % 3 === 0 && h.col ? h.col : sCols[k % sCols.length];
            ctx.globalAlpha = 1 - a / 520;
            ctx.lineWidth = 2.4 * sz;
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(ang) * len, y - Math.sin(ang) * len); ctx.stroke();
          }
          if (a < 140) { ctx.globalAlpha = (1 - a / 140) * 0.8; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(h.x, h.y, (10 + a * 0.15) * sz, 0, Math.PI * 2); ctx.fill(); }
        }
        if (h.shards) {
          ctx.globalCompositeOperation = 'source-over';
          for (let k = 0; k < h.shards; k++) {
            const ang = hash(n + 50, k) * Math.PI * 2, sp = (90 + hash(n + 50, k + 7) * 260) * sz, q = (3 + hash(n, k + 31) * 6) * sz;
            const x = h.x + Math.cos(ang) * sp * u, y = h.y + Math.sin(ang) * sp * u + 420 * sz * u * u;
            ctx.globalAlpha = Math.max(0, 1 - a / 900);
            ctx.fillStyle = gCols[k % gCols.length];
            ctx.save(); ctx.translate(x, y); ctx.rotate(hash(n, k + 5) * 6 + u * 9); ctx.fillRect(-q / 2, -q / 2, q, q); ctx.restore();
          }
        }
      });
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  }
  // the order the team select locks in, by row: red first, then outward
  const MG_LOCK = [2, 1, 3, 0, 4];
  const MG_BOOT = [['MEGA-BIOS (C) 1997', 0], ['Memory test ...... 640K OK', 380], ['Keyboard ......... OK', 720], ['Detecting key .... FOUND', 1120], ['Starting MEGA OS', 1650]];
  let mgHeld = null;
  function mgDropHeld() { if (!mgHeld) return; clearTimeout(mgHeld.timer); mgHeld.page.remove(); mgHeld = null; mgDrop(); }
  // a new click while a landing still plays (a replay in the preview) stops that landing at once, and the landing's
  // own clean-up then leaves the bay alone, since the new click has it
  let mgGen = 0, mgStopLanding = null;

  // a cursor path for one timeline: stops [ms, x, y, scale?], and clicks at given times (a quick press)
  function mgCursorFrames(E, stops, clicks, cz) {
    const pts = [];
    stops.forEach(([t, x, y, s, e]) => pts.push([t, { transform: TF(x, y, s == null ? cz : s), easing: e || 'ease-in-out' }]));
    pts.sort((a, b) => a[0] - b[0]);
    const at = t => { let p = pts[0]; for (const q of pts) if (q[0] <= t) p = q; return p[1].transform; };
    const out = pts.slice();
    clicks.forEach(t => {
      const base = at(t), pressed = base.replace(/scale\(([\d.]+), ([\d.]+)\)/, (_, a, b) => `scale(${(a * 0.82).toFixed(3)}, ${(b * 0.82).toFixed(3)})`);
      out.push([t, { transform: base, easing: 'linear' }], [t + 60, { transform: pressed, easing: 'linear' }], [t + 120, { transform: base, easing: 'linear' }]);
    });
    out.sort((a, b) => a[0] - b[0]);
    return mgKF(E, out);
  }

  async function mgClick({ rotor, face, layer }) {
    mgGen++;
    if (mgStopLanding) { const st = mgStopLanding; mgStopLanding = null; st(); }
    mgDropHeld();
    const emblem = layer(face, 'emblem');
    if (!emblem) return;
    const C = MGC, E = C.clear + C.clearMs, anims = [], wAnims = [];
    const keep = a => { anims.push(a); return a; };
    const wk = a => { anims.push(a); wAnims.push(a); return a; };
    const tl = (node, pairs, w) => (w ? wk : keep)(node.animate(mgKF(E, pairs), { duration: E, easing: 'linear', fill: 'both' }));
    const overlay = svgEl('svg', { viewBox: '0 0 240 545', 'aria-hidden': 'true' }, rotor);
    overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    const odefs = svgEl('defs', {}, overlay);
    const marks = Array.from((layer(face, 'marks') || { children: [] }).children);
    const lineEls = Array.from(((layer(face, 'lines') || { querySelectorAll: () => [] }).querySelectorAll('path')));
    const box = rotor.getBoundingClientRect();
    const toScreen = (x, y) => [box.left + box.width * x / 240, box.top + box.height * y / 545];
    const [kx, ky] = toScreen(...MG_SOCKET);
    const [vw, vh] = mgView();
    const sc = clamp(Math.min(vw, vh) / 480, 0.75, 1.8), ku = box.width / 240;
    const backPage = mgLayer(4), front = mgLayer(null);
    const rnd = mgRandom(1997);
    let held = null;
    try {
      // On the key: the socket lights mint when the line connects, with the lines; each mark lights in its member's
      // colour as the team select locks them in; the emblem's cursor dims while the cursor is off it
      const [sx, sy] = MG_SOCKET, sock = around(svgEl('g', {}, overlay), sx, sy);
      svgEl('circle', { cx: sx, cy: sy, r: 46, fill: mgGlow(odefs, MG_MINT) }, sock);
      svgEl('circle', { cx: sx, cy: sy, r: 15, fill: MG_MINT, stroke: MG_MINT_LT, 'stroke-width': 2.5 }, sock);
      svgEl('circle', { cx: sx, cy: sy, r: 6, fill: '#ffffff' }, sock);
      const sf = [[0, { opacity: 0, transform: 'scale(1)' }]];
      for (let t = C.dial + 300; t < C.connect - 200; t += 420) sf.push([t, { opacity: 0, transform: 'scale(1)' }], [t + 90, { opacity: 0.35, transform: 'scale(0.9)' }], [t + 260, { opacity: 0, transform: 'scale(1)' }]);
      sf.push([C.connect - 10, { opacity: 0, transform: 'scale(1)' }], [C.connect + 120, { opacity: 1, transform: 'scale(1.5)' }], [C.connect + 500, { opacity: 1, transform: 'scale(1)' }], [C.clear + 300, { opacity: 1 }], [E, { opacity: 0 }]);
      tl(sock, sf);
      if (lineEls.length) {
        const lit = svgEl('g', {}, overlay);
        lineEls.forEach(l => svgEl('path', { d: l.getAttribute('d') || '', fill: 'none', stroke: MG_MINT_LT, 'stroke-width': 4.5, 'stroke-linecap': 'round' }, lit));
        tl(lit, [[0, { opacity: 0 }], [C.connect, { opacity: 0 }], [C.connect + 150, { opacity: 1 }], [C.connect + 900, { opacity: 0.7 }], [C.clear + 300, { opacity: 0.7 }], [E, { opacity: 0 }]]);
      }
      marks.forEach((mark, j) => {
        const i = MG_ROW[j % 5], t = C.team + MG_LOCK.indexOf(j % 5) * C.teamGap + 120, [mx, my] = MG_MARKS[j % 5];
        const lit = around(svgEl('circle', { cx: mx, cy: my, r: 9, fill: MG_TEAM[i], stroke: MG_LIGHT[i], 'stroke-width': 2.5 }, overlay), mx, my);
        tl(lit, [[0, { opacity: 0, transform: 'scale(1)' }], [t, { opacity: 0, transform: 'scale(1)' }], [t + 140, { opacity: 1, transform: 'scale(1.6)' }], [t + 400, { opacity: 1, transform: 'scale(1)' }], [C.clear + 300, { opacity: 1 }], [E, { opacity: 0 }]]);
      });
      tl(emblem, [[0, { opacity: 1 }], [C.hop, { opacity: 1 }], [C.hop + 150, { opacity: 0.25 }], [C.clear, { opacity: 0.25 }], [E, { opacity: 1 }]]);

      if (backPage && front) {
        const pg = mgPage(backPage, vw, vh);
        const frame = layer(face, 'frame'), frameD = frame && frame.getAttribute && frame.getAttribute('d');
        const keyHole = frameD ? mgMapPath(frameD, (x, y) => toScreen(x, y)) : '';
        if (keyHole) pg.cut(keyHole);
        const found = mgFindBay();
        if (found) mgLift(found.bay, found.robot);
        const bayBoxR = found && found.bay.getBoundingClientRect ? found.bay.getBoundingClientRect() : null;
        const keyR = R(box.left, box.top, box.left + box.width, box.top + box.height);
        const W = mgWorld(pg, pg.back, vw, vh, { bay: bayBoxR, avoid: [keyR] }), s = W.s, cz = W.cz;
        const fdefs = svgEl('defs', {}, front), fg = svgEl('g', {}, front), fx = svgEl('g', {}, front), top = svgEl('g', {}, front);
        keep(svgEl('g', {}, overlay).animate([{ opacity: 1 }, { opacity: 1 }], { duration: E }));
        tl(W.world, [[0, { opacity: 0 }], [C.desk, { opacity: 0 }], [C.desk + C.deskMs, { opacity: 1 }]], true);
        tl(W.glass, [[0, { opacity: 0 }], [C.desk, { opacity: 0 }], [C.desk + C.deskMs, { opacity: 1 }]], true);

        // 1. the screen switches on: a bright line opens across the middle and blooms, then the boot screen (the key
        //    shows through it)
        const outer = `M${-pg.m} ${-pg.m} H${px(vw + pg.m)} V${px(vh + pg.m)} H${-pg.m} Z`;
        const boot = svgEl('g', {}, top);
        svgEl('path', { d: outer + ' ' + keyHole, fill: '#040508', 'fill-rule': 'evenodd' }, boot);
        tl(boot, [[0, { opacity: 1 }], [C.desk, { opacity: 1 }], [C.desk + C.deskMs, { opacity: 0 }]]);
        const line = around(svgEl('g', {}, top), vw / 2, vh / 2);
        svgEl('path', { d: mgRect(-pg.m, vh / 2 - 1.5, vw + 2 * pg.m, 3), fill: '#ffffff' }, line);
        svgEl('path', { d: mgRect(-pg.m, vh / 2 - 30, vw + 2 * pg.m, 60), fill: mgLinear(fdefs, [[0, MG_MINT_LT, 0], [0.5, MG_MINT_LT, 0.5], [1, MG_MINT_LT, 0]], 0, 0, 0, 1) }, line);
        tl(line, [[0, { transform: 'scale(0, 1)', opacity: 1 }], [180, { transform: 'scale(1, 1)', opacity: 1, easing: 'ease-in' }], [330, { transform: `scale(1, ${px(vh / 30)})`, opacity: 0.9 }], [C.boot, { transform: `scale(1, ${px(vh / 30)})`, opacity: 0 }]]);
        // the boot text, line by line, two beeps, the MEGA logo and its pixel loading bar
        const bx = 16 * sc, fs = clamp(12 * sc, 10, 18), bootTx = svgEl('g', {}, boot);
        MG_BOOT.forEach(([str, t], n) => {
          const tx = mgText(bootTx, bx, 24 * sc + n * fs * 1.5, fs, str, n === 0 ? MG_MINT_LT : MG_MINT, { 'text-anchor': 'start', 'font-weight': 400 });
          tl(tx, [[0, { opacity: 0 }], [C.boot + t, { opacity: 0, easing: STEP }], [C.boot + t + 1, { opacity: 1 }]]);
        });
        [[C.boot + 60, 0], [C.boot + 1120, 1]].forEach(([t, n]) => {
          const b = pin(svgEl('g', {}, boot)), x = vw - 70 * sc, y = 30 * sc + n * 26 * sc;
          mgText(b, 0, 0, fs * 1.1, n ? 'beep!' : 'BEEP', '#ffffff');
          svgEl('path', { d: `M${px(-34 * sc)} ${px(-6 * sc)} h${px(6 * sc)} l${px(6 * sc)} ${px(-5 * sc)} v${px(22 * sc)} l${px(-6 * sc)} ${px(-5 * sc)} h${px(-6 * sc)} Z`, fill: MG_MINT }, b);
          tl(b, [[0, { transform: TF(x, y, 0.4), opacity: 0 }], [t, { transform: TF(x, y, 0.4), opacity: 0 }], [t + 80, { transform: TF(x, y, 1.15), opacity: 1 }], [t + 420, { transform: TF(x, y - 6 * sc, 1), opacity: 0 }]]);
        });
        const lg = svgEl('g', {}, boot), lx = vw / 2, ly = vh * 0.5;
        const lgc = svgEl('g', { transform: `translate(${px(lx - 70 * sc)} ${px(ly - 34 * sc)}) scale(${(2.4 * sc).toFixed(3)})` }, lg);
        mgCursor(lgc);
        mgText(lg, lx + 16 * sc, ly - 14 * sc, 34 * sc, 'MEGA', MG_MINT, { 'letter-spacing': px(4 * sc) });
        mgText(lg, lx + 16 * sc, ly + 12 * sc, 10 * sc, 'OPERATING\u00a0\u00a0SYSTEM', MG_MINT_LT, { 'font-weight': 400, 'letter-spacing': px(3.2 * sc) });
        const lbw = 180 * sc, lbx = lx - lbw / 2, lby = ly + 34 * sc, cells = 16, cw = lbw / cells;
        svgEl('path', { d: mgRect(lbx - 3, lby - 3, lbw + 6, 14 * sc + 6), fill: 'none', stroke: MG_MINT, 'stroke-width': 1.5 }, lg);
        tl(lg, [[0, { opacity: 0 }], [C.boot + 1650, { opacity: 0, easing: STEP }], [C.boot + 1651, { opacity: 1 }]]);
        let lt = C.boot + 1750;
        for (let k = 0; k < cells; k++) {
          lt += 40 + rnd() * 70 + (k === 9 ? 260 : 0);
          const c = svgEl('path', { d: mgRect(lbx + k * cw + 1, lby + 1, cw - 2, 14 * sc - 2), fill: k > 12 ? MG_MINT_LT : MG_MINT }, lg);
          tl(c, [[0, { opacity: 0 }], [Math.min(lt, C.desk - 40), { opacity: 0, easing: STEP }], [Math.min(lt, C.desk - 40) + 1, { opacity: 1 }]]);
        }

        // 2. the desktop comes up: the taskbar slides up, the HANGAR window opens, the icons pop in one by one
        tl(W.bar, [[0, { transform: `translateY(${px(W.tbH + 10)}px)` }], [C.desk + 150, { transform: `translateY(${px(W.tbH + 10)}px)`, easing: 'ease-out' }], [C.desk + 550, { transform: 'translateY(0px)' }]], true);
        W.taskBtns.forEach(b => tl(b.g, [[0, { opacity: 0 }], [C.min + b.j * C.minGap + 160, { opacity: 0, easing: STEP }], [C.min + b.j * C.minGap + 161, { opacity: 1 }]], true));
        if (W.hangar) {
          const h = W.hangar, hr = h.rect;
          around(h.win.g, (hr.x0 + hr.x1) / 2, (hr.y0 + hr.y1) / 2);
          tl(h.win.g, [[0, { transform: 'scale(0.6)', opacity: 0 }], [C.desk + 100, { transform: 'scale(0.6)', opacity: 0, easing: 'steps(4, end)' }], [C.desk + 420, { transform: 'scale(1)', opacity: 1 }]], true);
        }
        Object.keys(W.icons).forEach((k, n) => {
          const ic = W.icons[k], t = C.desk + 300 + n * 110;
          tl(ic.g, [[0, { transform: 'scale(0)', opacity: 0 }], [t, { transform: 'scale(0)', opacity: 0 }], [t + 120, { transform: 'scale(1.2)', opacity: 1 }], [t + 220, { transform: 'scale(1)', opacity: 1 }]], true);
        });
        tl(W.cursor, [[0, { opacity: 0 }], [C.clear + 200, { opacity: 0, easing: STEP }], [C.clear + 201, { opacity: 1 }]], true);

        // 3. the robot renders into the HANGAR window: a mint wireframe draws over the empty viewport, then the
        //    viewport peels away line by line under a bright scan line, showing the robot as it is
        const robotR = found && found.robot.getBoundingClientRect ? fromBox(found.robot.getBoundingClientRect()) : null;
        if (W.hangar && robotR) {
          const b = W.hangar.body, cr = R(Math.max(b.x0, robotR.x0), Math.max(b.y0, robotR.y0), Math.min(b.x1, robotR.x1), Math.min(b.y1, robotR.y1));
          if (cr.w > 4 && cr.h > 4) {
            const cover = svgEl('g', {}, fg), N = 26, bh = cr.h / N;
            for (let k = 0; k < N; k++) {
              const id = randomId('mg-band-');
              svgEl('path', { d: mgRect(cr.x0, cr.y0 + k * bh - 0.5, cr.w, bh + 1) }, svgEl('clipPath', { id, clipPathUnits: 'userSpaceOnUse' }, fdefs));
              const band = svgEl('g', { 'clip-path': `url(#${id})` }, cover);
              svgEl('use', { href: '#' + W.hangar.iid }, band);
              const t = C.digit + 1100 + (k / N) * (C.digitMs - 1100);
              tl(band, [[0, { opacity: 1 }], [t, { opacity: 1, easing: STEP }], [t + 1, { opacity: 0 }]]);
            }
            const wire = svgEl('g', {}, fg);
            let count = 0;
            Array.from(found.robot.querySelectorAll('path,rect,circle,ellipse,polygon,polyline,line')).some(el => {
              if (count > 600) return true;
              if (el.closest && (el.closest('defs,clipPath,mask,pattern,[data-part-number="18"]'))) return false;
              const m = el.getScreenCTM ? el.getScreenCTM() : null;
              if (!m) return false;
              const c = el.cloneNode(false);
              ['id', 'class', 'style', 'filter', 'mask', 'clip-path', 'opacity', 'fill-opacity', 'stroke-opacity', 'stroke-dasharray'].forEach(a => c.removeAttribute(a));
              Object.entries({ transform: `matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].map(v => (+v).toFixed(3)).join(' ')})`, fill: 'none', stroke: MG_MINT, 'stroke-width': 1, 'vector-effect': 'non-scaling-stroke', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }).forEach(([a, v]) => c.setAttribute(a, v));
              wire.appendChild(c);
              count++;
              return false;
            });
            Array.from(wire.children).forEach((c, n) => {
              const t = C.digit + 80 + (n / Math.max(1, count)) * 700;
              tl(c, [[0, { strokeDashoffset: 1 }], [t, { strokeDashoffset: 1, easing: 'ease-out' }], [t + 420, { strokeDashoffset: 0 }]]);
            });
            tl(wire, [[0, { opacity: 1 }], [C.digit + C.digitMs - 200, { opacity: 1 }], [C.digit + C.digitMs + 400, { opacity: 0 }]]);
            const scan = pin(svgEl('g', {}, fg));
            svgEl('path', { d: mgRect(0, -8, cr.w, 16), fill: mgLinear(fdefs, [[0, MG_MINT, 0], [0.5, MG_MINT_LT, 0.8], [1, MG_MINT, 0]], 0, 0, 0, 1) }, scan);
            svgEl('path', { d: mgRect(0, -1, cr.w, 2), fill: '#ffffff' }, scan);
            const sfr = [[0, { transform: TF(cr.x0, cr.y0), opacity: 0 }], [C.digit + 1050, { transform: TF(cr.x0, cr.y0), opacity: 0 }], [C.digit + 1100, { transform: TF(cr.x0, cr.y0), opacity: 1, easing: 'steps(26, end)' }],
              [C.digit + C.digitMs, { transform: TF(cr.x0, cr.y1), opacity: 1 }], [C.digit + C.digitMs + 200, { transform: TF(cr.x0, cr.y1), opacity: 0 }]];
            tl(scan, sfr);
          }
        }

        // 4. the cursor: it lifts off the key's emblem (the emblem dims), shrinks to desktop size and goes about its
        //    jobs: Network, the glitch blocks, Setup, the wizard; then it parks by the key for the flight
        const ic = W.icons, net = ic.net || { x: vw * 0.2, y: vh * 0.2 }, setup = ic.setup || { x: vw * 0.2, y: vh * 0.35 }, trash = ic.trash || { x: vw * 0.85, y: vh * 0.8 };
        const [tx0, ty0] = toScreen(...MG_TIP), sKey = ku * MG_KEY_ARROW / 18;
        const park = [clamp(kx + 40 * sc, 20, vw - 40), clamp(ky + 30 * sc, 20, W.tbY - 30)];
        const stops = [[0, tx0, ty0, sKey], [C.hop, tx0, ty0, sKey], [C.hop + 260, tx0 + 20 * sc, ty0 - 40 * sc, (sKey + cz) / 2], [C.hop + C.hopMs, tx0 + 34 * sc, ty0 - 10 * sc, cz]];
        stops.push([C.net - 200, net.x + 6 * s, net.y + 2 * s], [C.dial + 300, net.x + 6 * s, net.y + 2 * s], [C.dial + 700, net.x + 40 * s, net.y + 30 * s]);
        const clicks = [C.dbl, C.dbl + 170, C.setupDbl, C.setupDbl + 170];
        // 6. glitch blocks leak in from the edges; the cursor drags each to the Trash, which gulps it down
        const blocks = [];
        C.drag.forEach((td, k) => {
          let p = null;
          for (let tries = 0; tries < 40 && !p; tries++) {
            const x = vw * (0.15 + rnd() * 0.7), y = vh * (0.12 + rnd() * 0.6), r = R(x - 20 * s, y - 20 * s, x + 20 * s, y + 20 * s);
            if (!W.avoid.some(a => intersects(a, r, 8 * s)) && Math.hypot(x - trash.x, y - trash.y) > 80 * s) p = [x, y];
          }
          if (!p) p = [vw * (0.3 + 0.13 * k), vh * 0.3];
          const side = k % 4, from = side === 0 ? [-40, p[1]] : side === 1 ? [vw + 40, p[1]] : side === 2 ? [p[0], -40] : [p[0], W.tbY];
          blocks.push({ p, from, td, t0: C.glitch + k * 170 });
          stops.push([td - 260, p[0] + 3 * s, p[1] + 3 * s], [td, p[0] + 3 * s, p[1] + 3 * s], [td + C.dragMs, trash.x + 3 * s, trash.y - 6 * s]);
          clicks.push(td - 80);
        });
        blocks.forEach((b, k) => {
          const g = pin(svgEl('g', {}, fx)), cs = 7 * s, cols = ['#ff2bd6', '#29ff7a', '#101018', '#ffffff', '#2b6bff'];
          for (let a = 0; a < 4; a++) for (let c = 0; c < 4; c++) if (rnd() < 0.78) svgEl('path', { d: mgRect((a - 2) * cs, (c - 2) * cs, cs, cs), fill: cols[Math.floor(rnd() * cols.length)] }, g);
          const fr = [[0, { transform: TF(b.from[0], b.from[1]), opacity: 0 }], [b.t0 - 1, { transform: TF(b.from[0], b.from[1]), opacity: 0 }], [b.t0, { transform: TF(b.from[0], b.from[1]), opacity: 1, easing: 'steps(6, end)' }], [b.t0 + 500, { transform: TF(b.p[0], b.p[1]), opacity: 1 }]];
          for (let t = b.t0 + 560; t < b.td - 60; t += 110) fr.push([t, { transform: TF(b.p[0] + (rnd() - 0.5) * 6 * s, b.p[1] + (rnd() - 0.5) * 6 * s), opacity: 1, easing: STEP }]);
          fr.push([b.td, { transform: TF(b.p[0], b.p[1]), opacity: 1, easing: 'ease-in-out' }], [b.td + C.dragMs, { transform: TF(trash.x, trash.y - 14 * s), opacity: 1, easing: 'ease-in' }], [b.td + C.dragMs + 160, { transform: TF(trash.x, trash.y, 0.1), opacity: 0 }]);
          tl(g, fr);
          const er = mgText(fx, b.p[0], b.p[1] - 26 * s, 9 * s, k % 2 ? 'ERR0R' : '#@!?%', '#ff2bd6', { stroke: '#000000', 'stroke-width': px(2 * s), 'paint-order': 'stroke' });
          tl(er, [[0, { opacity: 0 }], [b.t0 + 520, { opacity: 0, easing: STEP }], [b.t0 + 521, { opacity: 1, easing: STEP }], [b.t0 + 700, { opacity: 0, easing: STEP }], [b.t0 + 800, { opacity: 1, easing: STEP }], [b.td - 100, { opacity: 0 }]]);
        });
        if (ic.trash) {
          const bf = [[0, { transform: 'scale(1)' }]];
          blocks.forEach(b => { const t = b.td + C.dragMs + 120; bf.push([t, { transform: 'scale(1)' }], [t + 110, { transform: 'scale(1.3, 1.15)' }], [t + 260, { transform: 'scale(0.92, 1.05)' }], [t + 380, { transform: 'scale(1)' }]); });
          around(ic.trash.art, 0, 14 * s);
          tl(ic.trash.art, bf, true);
        }
        stops.push([C.setup + 300, setup.x + 6 * s, setup.y + 2 * s], [C.setupDbl + 300, setup.x + 6 * s, setup.y + 2 * s]);
        // double-click flashes on Network and Setup
        [[net, C.dbl], [setup, C.setupDbl]].forEach(([icn, t]) => {
          if (!icn.sel) return;
          tl(icn.sel, [[0, { opacity: 0 }], [t - 300, { opacity: 0, easing: STEP }], [t - 299, { opacity: 0.55, easing: STEP }], [t + 60, { opacity: 0.9, easing: STEP }], [t + 230, { opacity: 0.55 }], [t + 900, { opacity: 0.55 }], [t + 1100, { opacity: 0 }]], true);
        });

        // 5. the dial-up: a phone line runs in from the edge of the screen to the key; the handshake screeches along
        //    it in squiggles while the Dial-up window works through its states; the key's socket connects
        const ex = kx < vw / 2 ? -pg.m : vw + pg.m, eyy = clamp(ky + 70 * sc, 0, vh);
        const ctl = [(ex + kx) / 2, Math.max(ky, eyy) + 60 * sc], cord = [];
        for (let n = 0; n <= 40; n++) { const u = n / 40, v = 1 - u; cord.push([v * v * ex + 2 * v * u * ctl[0] + u * u * kx, v * v * eyy + 2 * v * u * ctl[1] + u * u * ky]); }
        const dialG = svgEl('g', {}, fg);
        svgEl('path', { d: mgLine(cord), fill: 'none', stroke: '#2b2d36', 'stroke-width': px(5 * sc), 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, dialG);
        svgEl('path', { d: mgLine(cord), fill: 'none', stroke: '#7a7f92', 'stroke-width': px(2 * sc), 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, dialG);
        Array.from(dialG.children).forEach(c => tl(c, [[0, { strokeDashoffset: 1 }], [C.dial, { strokeDashoffset: 1, easing: 'ease-out' }], [C.dial + 500, { strokeDashoffset: 0 }]]));
        [[MG_MINT, 9, 0], [MG_TEAM[4], 6, 0.5], ['#ffffff', 4, 0.25]].forEach(([col, amp, ph]) => {
          const sq = [];
          for (let n = 0; n <= 200; n++) {
            const u = n / 200, k = u * 40, a = Math.floor(Math.min(39, k)), w = k - a, p0 = cord[a], p1 = cord[a + 1];
            const x = p0[0] + (p1[0] - p0[0]) * w, y = p0[1] + (p1[1] - p0[1]) * w, dx = p1[0] - p0[0], dy = p1[1] - p0[1], dl = Math.hypot(dx, dy) || 1;
            const off = Math.sin(u * 70 + ph * 6) * amp * sc * (0.6 + 0.4 * Math.sin(u * 9));
            sq.push([x - dy / dl * off, y + dx / dl * off]);
          }
          const w = svgEl('path', { d: mgLine(sq), fill: 'none', stroke: col, 'stroke-width': px(2 * sc), 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '0.16 0.84' }, dialG);
          const fr = [[0, { strokeDashoffset: 1.16 + ph, opacity: 0 }], [C.dial + 400, { strokeDashoffset: 1.16 + ph, opacity: 1 }]];
          for (let t = C.dial + 400, n = 1; t < C.connect; t += 520, n++) fr.push([Math.min(t + 520, C.connect), { strokeDashoffset: 1.16 + ph - n, opacity: 1 }]);
          fr.push([C.connect + 200, { opacity: 0 }]);
          tl(w, fr);
        });
        tl(dialG, [[0, { opacity: 1 }], [C.connect + 500, { opacity: 1 }], [C.connect + 1100, { opacity: 0 }]]);
        [['beee-dee-dee', 0.3, C.dial + 500], ['KSSHHHHH', 0.55, C.dial + 1100], ['bong... bong', 0.75, C.dial + 1700]].forEach(([str, u, t]) => {
          const fs = clamp(12 * sc, 10, 18), half = str.length * fs * 0.32 + 6, c0 = cord[Math.round(u * 40)];
          // kept on screen: on a narrow screen the cord comes in near the edge
          const p = [clamp(c0[0], half, Math.max(half, vw - half)), c0[1]], b = pin(svgEl('g', {}, fx));
          mgText(b, 0, 0, fs, str, '#ffffff', { stroke: MG_IND_DK, 'stroke-width': px(3 * sc), 'paint-order': 'stroke' });
          tl(b, [[0, { transform: TF(p[0], p[1] - 22 * sc, 0.5), opacity: 0 }], [t, { transform: TF(p[0], p[1] - 22 * sc, 0.5), opacity: 0 }], [t + 120, { transform: TF(p[0], p[1] - 26 * sc, 1.1), opacity: 1 }], [t + 650, { transform: TF(p[0], p[1] - 34 * sc, 1), opacity: 0 }]]);
        });
        const free = mgFree(R(0, 0, vw, W.tbY), W.hangar ? W.hangar.rect : null);
        const dw = Math.min(free.w - 16, 230 * s), dh = 84 * s, dx = clamp(net.x + 30 * s, free.x0 + 8, Math.max(free.x0 + 8, free.x1 - dw - 8)), dy = clamp(net.y + 20 * s, free.y0 + 8, Math.max(free.y0 + 8, free.y1 - dh - 8));
        const dwin = mgWin(fg, fdefs, dx, dy, dw, dh, 'Dial-up Networking', s), db = dwin.body;
        [['Dialing MEGA-NET...', C.dial, C.dial + 1300], ['Verifying key...', C.dial + 1300, C.connect], ['Connected at 28,800 bps', C.connect, E]].forEach(([str, a, b], n) => {
          const tx = mgText(dwin.g, db.x0 + 10 * s, db.y0 + 16 * s, 10 * s, str, n === 2 ? '#0a7a3a' : MG_INK, { 'text-anchor': 'start', 'font-weight': n === 2 ? 700 : 400 });
          tl(tx, [[0, { opacity: 0 }], [a, { opacity: 0, easing: STEP }], [a + 1, { opacity: 1, easing: STEP }], [b, { opacity: 0 }]]);
        });
        const pr = mgBevel(dwin.g, db.x0 + 10 * s, db.y0 + 30 * s, db.w - 20 * s, 14 * s, { in: true, fill: '#ffffff', b: 1.2 * s });
        const prf = around(svgEl('path', { d: mgRect(db.x0 + 12 * s, db.y0 + 32 * s, db.w - 24 * s, 10 * s), fill: MG_IND }, pr), db.x0 + 12 * s, 0);
        tl(prf, [[0, { transform: 'scaleX(0)' }], [C.dial, { transform: 'scaleX(0)', easing: 'steps(12, end)' }], [C.connect, { transform: 'scaleX(1)' }]]);
        around(dwin.g, dx + dw / 2, dy + dh / 2);
        tl(dwin.g, [[0, { transform: 'scale(0.5)', opacity: 0 }], [C.dbl + 250, { transform: 'scale(0.5)', opacity: 0, easing: 'steps(3, end)' }], [C.dbl + 450, { transform: 'scale(1)', opacity: 1 }], [C.connect + 800, { transform: 'scale(1)', opacity: 1, easing: 'steps(3, end)' }], [C.connect + 1000, { transform: 'scale(0.5)', opacity: 0 }]]);
        mgSparks(fx, kx, ky, 40 * sc, C.connect, keep, rnd, [MG_MINT, '#ffffff', MG_MINT_LT], 14, 2.6 * sc);
        const con = pin(svgEl('g', {}, fx));
        mgText(con, 0, 0, clamp(14 * sc, 11, 22), 'CONNECT', MG_MINT_LT, { stroke: MG_IND_DK, 'stroke-width': px(3 * sc), 'paint-order': 'stroke' });
        tl(con, [[0, { transform: TF(kx, ky - 50 * sc, 0.4), opacity: 0 }], [C.connect, { transform: TF(kx, ky - 50 * sc, 0.4), opacity: 0 }], [C.connect + 140, { transform: TF(kx, ky - 60 * sc, 1.2), opacity: 1 }], [C.connect + 900, { transform: TF(kx, ky - 72 * sc, 1), opacity: 0 }]]);

        // 7. the Setup wizard: Welcome, Next; the team select, five slots locked in one by one (each lights its mark
        //    on the key); Finish
        const ww = Math.min(free.w - 16, 340 * s), wh = 190 * s;
        const wx = clamp((free.x0 + free.x1) / 2 - ww / 2, 4, vw - ww - 4), wy = clamp((free.y0 + free.y1) / 2 - wh / 2, 4, Math.max(4, W.tbY - wh - 4));
        const wiz = mgWin(fg, fdefs, wx, wy, ww, wh, 'MEGA Setup', s), wb = wiz.body;
        const ban = wb.w * 0.28;
        svgEl('path', { d: mgRect(wb.x0 + 4 * s, wb.y0 + 4 * s, ban, wb.h - 8 * s), fill: mgLinear(fdefs, [[0, MG_IND_DK], [1, MG_IND]], 0, 0, 0, 1) }, wiz.g);
        const banc = svgEl('g', { transform: `translate(${px(wb.x0 + 4 * s + ban * 0.3)} ${px(wb.y0 + 20 * s)}) scale(${(clamp(ban / 22, 1, 4)).toFixed(3)})` }, wiz.g);
        svgEl('path', { d: mgPoly(MG_ARROW), fill: MG_MINT, stroke: MG_INK, 'stroke-width': 1, 'vector-effect': 'non-scaling-stroke' }, banc);
        const cx0 = wb.x0 + ban + 14 * s, cwid = wb.x1 - cx0 - 8 * s, bw = 62 * s, bh2 = 18 * s, byy = wb.y1 - bh2 - 8 * s;
        const step1 = svgEl('g', {}, wiz.g), step2 = svgEl('g', {}, wiz.g);
        mgText(step1, cx0, wb.y0 + 18 * s, 12 * s, 'Welcome to MEGA Setup', MG_INK, { 'text-anchor': 'start' });
        mgText(step1, cx0, wb.y0 + 40 * s, 9 * s, 'This will install the team', MG_INK, { 'text-anchor': 'start', 'font-weight': 400 });
        mgText(step1, cx0, wb.y0 + 54 * s, 9 * s, 'on your computer.', MG_INK, { 'text-anchor': 'start', 'font-weight': 400 });
        mgButton(step1, wb.x1 - bw - 8 * s, byy, bw, bh2, 'Next >', s);
        // the team select is a fighting-game character select: a dark grid of five portraits, greyed until chosen; the
        // P1 frame hops to each one as it locks in, the portrait flashes and fills in its member's colour
        svgEl('path', { d: mgRect(cx0 - 6 * s, wb.y0 + 4 * s, wb.x1 - cx0 + 2 * s, byy - wb.y0 - 8 * s), fill: '#12132a' }, step2);
        mgText(step2, cx0, wb.y0 + 16 * s, 11 * s, 'SELECT YOUR FIGHTER', '#ffe14a', { 'text-anchor': 'start', stroke: '#7a1010', 'stroke-width': px(1.6 * s), 'paint-order': 'stroke' });
        mgButton(step2, wb.x1 - bw - 8 * s, byy, bw, bh2, 'Finish', s);
        const q = Math.min(cwid / 6 - 6 * s, 30 * s), slotY = wb.y0 + 32 * s, slots = [];
        for (let j = 0; j < 5; j++) {
          const i = MG_ROW[j], x = cx0 + j * (q + 6 * s), sl = svgEl('g', {}, step2);
          svgEl('path', { d: mgRect(x, slotY, q, q), fill: '#1f2140', stroke: '#3a3d6e', 'stroke-width': px(1.2 * s) }, sl);
          mgCell(sl, i, 'portrait', x, slotY, q).style.filter = 'grayscale(1) brightness(.65)';
          const lock = around(svgEl('g', {}, sl), x + q / 2, slotY + q / 2);
          svgEl('path', { d: mgRect(x, slotY, q, q), fill: MG_TEAM[i], stroke: i === 1 ? MG_LIGHT[1] : MG_LIGHT[i], 'stroke-width': px(1.2 * s) }, lock);
          mgCell(lock, i, 'portrait', x, slotY, q);
          const flash = svgEl('path', { d: mgRect(x, slotY, q, q), fill: '#ffffff' }, sl);
          mgText(sl, x + q / 2, slotY + q + 10 * s, 8 * s, MG_INIT[i], MG_MINT_LT, { 'font-weight': 400 });
          const t = C.team + MG_LOCK.indexOf(j) * C.teamGap;
          tl(lock, [[0, { transform: 'scale(1)', opacity: 0 }], [t, { transform: 'scale(1)', opacity: 0, easing: STEP }], [t + 1, { transform: 'scale(1.18)', opacity: 1 }], [t + 200, { transform: 'scale(1)', opacity: 1 }]]);
          tl(flash, [[0, { opacity: 0 }], [t, { opacity: 0, easing: STEP }], [t + 1, { opacity: 0.95 }], [t + 160, { opacity: 0 }]]);
          slots.push([x + q / 2, slotY + q / 2, t]);
        }
        // a sixth slot stays locked: a question mark and a padlock, a name of question marks, and a flicker of static
        // as the team finishes locking in; the P1 frame never goes there
        {
          const x = cx0 + 5 * (q + 6 * s), sl = svgEl('g', {}, step2);
          svgEl('path', { d: mgRect(x, slotY, q, q), fill: '#0d0e1c', stroke: '#3a3d6e', 'stroke-width': px(1.2 * s), 'stroke-dasharray': `${px(3 * s)} ${px(2 * s)}` }, sl);
          mgText(sl, x + q / 2, slotY + q * 0.46, q * 0.62, '?', '#5a5e78');
          const lx = x + q * 0.7, ly = slotY + q * 0.68, lw = q * 0.24;
          svgEl('path', { d: `M${px(lx + lw * 0.2)} ${px(ly)} V${px(ly - lw * 0.35)} A${px(lw * 0.3)} ${px(lw * 0.3)} 0 0 1 ${px(lx + lw * 0.8)} ${px(ly - lw * 0.35)} V${px(ly)}`, fill: 'none', stroke: '#9aa0c8', 'stroke-width': px(1.4 * s) }, sl);
          svgEl('path', { d: mgRect(lx, ly, lw, lw * 0.75), fill: '#9aa0c8' }, sl);
          mgText(sl, x + q / 2, slotY + q + 10 * s, 8 * s, '???', '#5a5e78', { 'font-weight': 400 });
          const st = svgEl('g', { opacity: 0 }, sl), cell = q / 6;
          for (let a = 0; a < 6; a++) for (let c = 0; c < 6; c++) if (rnd() < 0.45) svgEl('path', { d: mgRect(x + a * cell, slotY + c * cell, cell, cell), fill: rnd() < 0.5 ? '#ffffff' : '#9aa0c8' }, st);
          const tz = C.team + 4 * C.teamGap + 420;
          tl(st, [[0, { opacity: 0 }], [tz, { opacity: 0, easing: STEP }], [tz + 1, { opacity: 0.85, easing: STEP }], [tz + 70, { opacity: 0, easing: STEP }], [tz + 160, { opacity: 0.6, easing: STEP }], [tz + 210, { opacity: 0 }]]);
        }
        // the P1 frame: a yellow box with its tag, on the first portrait when the step opens, hopping to each pick
        const p1 = pin(svgEl('g', {}, step2)), fq = q + 5 * s;
        svgEl('path', { d: mgRect(-fq / 2, -fq / 2, fq, fq), fill: 'none', stroke: '#ffe14a', 'stroke-width': px(2.2 * s) }, p1);
        svgEl('path', { d: mgRect(-fq / 2, -fq / 2 - 9 * s, 16 * s, 9 * s), fill: '#ffe14a' }, p1);
        mgText(p1, -fq / 2 + 8 * s, -fq / 2 - 4.5 * s, 7 * s, 'P1', '#7a1010');
        const pf = [[0, { transform: TF(slots[MG_LOCK[0]][0], slots[MG_LOCK[0]][1]) }]];
        MG_LOCK.forEach(j => { const [x, y, t] = slots[j]; pf.push([t - 170, { transform: TF(x, y), easing: STEP }], [t - 169, { transform: TF(x, y, 1.12), easing: 'ease-out' }], [t + 120, { transform: TF(x, y) }]); });
        tl(p1, pf);
        tl(step1, [[0, { opacity: 1 }], [C.next + 140, { opacity: 1, easing: STEP }], [C.next + 141, { opacity: 0 }]]);
        tl(step2, [[0, { opacity: 0 }], [C.next + 140, { opacity: 0, easing: STEP }], [C.next + 141, { opacity: 1 }]]);
        around(wiz.g, wx + ww / 2, wy + wh / 2);
        tl(wiz.g, [[0, { transform: 'scale(0.5)', opacity: 0 }], [C.wiz, { transform: 'scale(0.5)', opacity: 0, easing: 'steps(3, end)' }], [C.wiz + 220, { transform: 'scale(1)', opacity: 1 }], [C.wizOut, { transform: 'scale(1)', opacity: 1, easing: 'steps(3, end)' }], [C.wizOut + 200, { transform: 'scale(0.5)', opacity: 0 }]]);
        const nx = wb.x1 - bw / 2 - 8 * s, ny = byy + bh2 / 2;
        stops.push([C.next - 250, nx, ny], [C.next + 150, nx, ny]);
        clicks.push(C.next, C.finish);
        MG_LOCK.forEach(j => { const [x, y, t] = slots[j]; stops.push([t - 160, x + 4 * s, y + 4 * s], [t + 60, x + 4 * s, y + 4 * s]); clicks.push(t - 40); });
        stops.push([C.finish - 250, nx, ny], [C.finish + 150, nx, ny]);

        // 8. the pop-ups: five windows in the team's colours cascade open, each fills its own progress bar, then they
        //    minimize one by one into the taskbar, where their buttons stay
        const pw = Math.min(free.w - 40 * s, 220 * s), ph = 66 * s, step = 18 * s;
        const px0 = clamp((free.x0 + free.x1) / 2 - pw / 2 - 2 * step, 4, vw - pw - 4 * step - 4), py0 = clamp((free.y0 + free.y1) / 2 - ph / 2 - 2 * step, 4, Math.max(4, W.tbY - ph - 4 * step - 4));
        for (let j = 0; j < 5; j++) {
          const i = MG_ROW[j], x = px0 + j * step, y = py0 + j * step, t = C.pop + j * C.popGap, tm = C.min + j * C.minGap, tb = W.taskBtns[j];
          const win = mgWin(fg, fdefs, x, y, pw, ph, `Installing ${MG_NAME[i]}`, s, { bar: MG_TEAM[i], barDark: i === 1 ? '#000000' : MG_IND_DK }), b = win.body;
          const pb = mgBevel(win.g, b.x0 + 8 * s, b.y0 + 12 * s, b.w - 16 * s, 14 * s, { in: true, fill: '#ffffff', b: 1.2 * s });
          const fill = around(svgEl('path', { d: mgRect(b.x0 + 10 * s, b.y0 + 14 * s, b.w - 20 * s, 10 * s), fill: MG_TEAM[i], stroke: i === 1 ? MG_LIGHT[1] : 'none' }, pb), b.x0 + 10 * s, 0);
          const ff = [[0, { transform: 'scaleX(0)' }], [t + 150, { transform: 'scaleX(0)', easing: STEP }]];
          let u = 0, tt = t + 150;
          while (u < 1) { tt += 60 + rnd() * 140; u = Math.min(1, u + 0.08 + rnd() * 0.14); ff.push([Math.min(tt, tm - 60), { transform: `scaleX(${u.toFixed(3)})`, easing: STEP }]); }
          tl(fill, ff);
          const cxw = x + pw / 2, cyw = y + ph / 2, dx2 = tb.x - cxw, dy2 = tb.y - cyw;
          around(win.g, cxw, cyw);
          tl(win.g, [[0, { transform: 'translate(0px, 0px) scale(0.3)', opacity: 0 }], [t, { transform: 'translate(0px, 0px) scale(0.3)', opacity: 0, easing: 'steps(3, end)' }], [t + 150, { transform: 'translate(0px, 0px) scale(1)', opacity: 1 }],
            [tm, { transform: 'translate(0px, 0px) scale(1)', opacity: 1, easing: 'ease-in' }], [tm + 220, { transform: `translate(${px(dx2)}px, ${px(dy2)}px) scale(0.08)`, opacity: 0.6 }], [tm + 230, { transform: `translate(${px(dx2)}px, ${px(dy2)}px) scale(0.08)`, opacity: 0 }]]);
        }
        // 8b. the versus screen: two panels slam in from either side, the team's five portraits against the digital
        //     empire, a corrupt pixel face; VS crashes down between them; then ROUND 1 crosses the screen and FIGHT!
        //     slams in, and the flight starts
        const vsG = svgEl('g', {}, fx), vsDim = svgEl('path', { d: outer, fill: '#05040c' }, vsG);
        tl(vsDim, [[0, { opacity: 0 }], [C.vs, { opacity: 0 }], [C.vs + 250, { opacity: 0.8 }], [C.fight + 500, { opacity: 0.8 }], [C.fight + 900, { opacity: 0 }]]);
        const vsIn = C.vs + 320, mid = vw / 2, slant = Math.min(vw, vh) * 0.08;
        const lp = pin(svgEl('g', {}, vsG)), rp = pin(svgEl('g', {}, vsG));
        svgEl('path', { d: `M${-pg.m} ${px(vh * 0.16)} H${px(mid + slant)} L${px(mid - slant)} ${px(vh * 0.84)} H${-pg.m} Z`, fill: mgLinear(fdefs, [[0, MG_IND_DK], [1, MG_IND]], 0, 0, 1, 0) }, lp);
        svgEl('path', { d: `M${-pg.m} ${px(vh * 0.16)} H${px(mid + slant)}`, stroke: MG_MINT, 'stroke-width': px(3 * sc) }, lp);
        svgEl('path', { d: `M${-pg.m} ${px(vh * 0.84)} H${px(mid - slant)}`, stroke: MG_MINT, 'stroke-width': px(3 * sc) }, lp);
        svgEl('path', { d: `M${px(vw + pg.m)} ${px(vh * 0.16)} H${px(mid + slant)} L${px(mid - slant)} ${px(vh * 0.84)} H${px(vw + pg.m)} Z`, fill: mgLinear(fdefs, [[0, '#4a0b3c'], [1, '#14030f']], 0, 0, 1, 0) }, rp);
        svgEl('path', { d: `M${px(vw + pg.m)} ${px(vh * 0.16)} H${px(mid + slant)}`, stroke: '#ff2bd6', 'stroke-width': px(3 * sc) }, rp);
        svgEl('path', { d: `M${px(vw + pg.m)} ${px(vh * 0.84)} H${px(mid - slant)}`, stroke: '#ff2bd6', 'stroke-width': px(3 * sc) }, rp);
        // the team: five portraits in a row, red in the middle and a step forward
        const hw = Math.min((mid - 24 * sc) / 5.6, 62 * sc), lcx = mid * 0.5, hy = vh * 0.47;
        const labY = hy + Math.max(hw * 1.05, Math.min((vw - mid) * 0.32, vh * 0.17) + 14 * sc);
        for (let j = 0; j < 5; j++) {
          const i = MG_ROW[j], fwd = j === 2 ? 1.18 : 1, w = hw * fwd, x = lcx + (j - 2) * hw * 1.08 - w / 2, y = hy - w / 2 - (j === 2 ? 6 * sc : 0);
          svgEl('path', { d: mgRect(x, y, w, w), fill: MG_TEAM[i], stroke: MG_LIGHT[i], 'stroke-width': px(1.6 * sc) }, lp);
          mgCell(lp, i, 'portrait', x, y, w);
        }
        mgText(lp, lcx, labY, clamp(16 * sc, 12, 26), 'MEGARANGER', MG_MINT_LT, { stroke: MG_IND_DK, 'stroke-width': px(3 * sc), 'paint-order': 'stroke', 'letter-spacing': px(2 * sc) });
        // the digital empire: a face of corrupt pixels with two red eyes
        const rcx = mid + (vw - mid) * 0.5, fr0 = Math.min((vw - mid) * 0.32, vh * 0.17);
        mgCell(rp, GLITCH, 'portrait', rcx - fr0, hy - fr0, 2 * fr0);
        mgText(rp, rcx, labY, clamp(16 * sc, 12, 26), 'DIGITAL EMPIRE', '#ff9ae6', { stroke: '#14030f', 'stroke-width': px(3 * sc), 'paint-order': 'stroke', 'letter-spacing': px(2 * sc) });
        const off = vw * 0.75 + pg.m;
        tl(lp, [[0, { transform: TF(-off, 0) }], [C.vs, { transform: TF(-off, 0), easing: 'cubic-bezier(.2,.9,.3,1.15)' }], [vsIn, { transform: TF(0, 0) }], [C.vsOut, { transform: TF(0, 0), easing: 'ease-in' }], [C.vsOut + 300, { transform: TF(-off, 0) }]]);
        tl(rp, [[0, { transform: TF(off, 0) }], [C.vs, { transform: TF(off, 0), easing: 'cubic-bezier(.2,.9,.3,1.15)' }], [vsIn, { transform: TF(0, 0) }], [C.vsOut, { transform: TF(0, 0), easing: 'ease-in' }], [C.vsOut + 300, { transform: TF(off, 0) }]]);
        const vsT = pin(svgEl('g', {}, vsG)), vfs = clamp(64 * sc, 44, 120);
        mgText(vsT, 0, 0, vfs, 'VS', '#ffe14a', { stroke: '#a01010', 'stroke-width': px(vfs * 0.09), 'paint-order': 'stroke', 'font-style': 'italic' });
        tl(vsT, [[0, { transform: TF(mid, vh / 2, 3.2), opacity: 0 }], [vsIn + 80, { transform: TF(mid, vh / 2, 3.2), opacity: 0, easing: 'ease-in' }], [vsIn + 260, { transform: TF(mid, vh / 2, 1), opacity: 1 }], [vsIn + 400, { transform: TF(mid, vh / 2, 1.12), opacity: 1 }], [vsIn + 520, { transform: TF(mid, vh / 2, 1), opacity: 1 }], [C.vsOut, { transform: TF(mid, vh / 2, 1), opacity: 1 }], [C.vsOut + 250, { transform: TF(mid, vh / 2, 0.6), opacity: 0 }]]);
        const rfs = clamp(40 * sc, 28, 76), rnT = pin(svgEl('g', {}, vsG));
        mgText(rnT, 0, 0, rfs, 'ROUND 1', '#ffffff', { stroke: MG_IND_DK, 'stroke-width': px(rfs * 0.12), 'paint-order': 'stroke', 'letter-spacing': px(3 * sc) });
        tl(rnT, [[0, { transform: TF(-vw * 0.5, vh / 2), opacity: 1 }], [C.round, { transform: TF(-vw * 0.5, vh / 2), easing: 'cubic-bezier(.15,.85,.3,1)' }], [C.round + 300, { transform: TF(mid, vh / 2) }], [C.fight - 250, { transform: TF(mid + 14 * sc, vh / 2), easing: 'ease-in' }], [C.fight - 30, { transform: TF(vw * 1.5, vh / 2) }]]);
        const ffs = clamp(72 * sc, 50, 140), fiT = pin(svgEl('g', {}, vsG));
        mgText(fiT, 0, 0, ffs, 'FIGHT!', '#ff3a2a', { stroke: '#ffe14a', 'stroke-width': px(ffs * 0.08), 'paint-order': 'stroke', 'font-style': 'italic' });
        tl(fiT, [[0, { transform: TF(mid, vh / 2, 2.8), opacity: 0 }], [C.fight, { transform: TF(mid, vh / 2, 2.8), opacity: 0, easing: 'ease-in' }], [C.fight + 140, { transform: TF(mid, vh / 2, 1), opacity: 1 }], [C.fight + 260, { transform: TF(mid, vh / 2, 1.1), opacity: 1 }], [C.fight + 380, { transform: TF(mid, vh / 2, 1), opacity: 1 }], [C.fight + 600, { transform: TF(mid, vh / 2, 1), opacity: 1 }], [C.fight + 900, { transform: TF(mid, vh / 2, 1.5), opacity: 0 }]]);

        // 8b-ii. the combo counter: each glitch the Trash gulps adds a hit, over the Trash, building to a 4 HIT COMBO
        blocks.forEach((b, k) => {
          const t = b.td + C.dragMs + 120, last = k === blocks.length - 1, cfs = clamp((last ? 20 : 16) * sc, 13, 34);
          const cx = clamp(trash.x, 70 * sc, vw - 70 * sc), cy = clamp(trash.y - 70 * s, 40 * sc, vh), cg = pin(svgEl('g', {}, fx));
          mgText(cg, 0, 0, cfs, last ? `${k + 1} HIT COMBO!` : `${k + 1} HIT${k ? 'S' : ''}`, last ? '#ffe14a' : '#ffffff', { stroke: '#a01010', 'stroke-width': px(cfs * 0.16), 'paint-order': 'stroke', 'font-style': 'italic' });
          const tEnd = last ? t + 1300 : blocks[k + 1].td + C.dragMs + 120;
          tl(cg, [[0, { transform: TF(cx, cy, 0.4), opacity: 0 }], [t, { transform: TF(cx, cy, 0.4), opacity: 0, easing: 'ease-out' }], [t + 110, { transform: TF(cx, cy, 1.3), opacity: 1 }], [t + 220, { transform: TF(cx, cy, 1), opacity: 1 }], [tEnd - 1, { transform: TF(cx, cy, 1), opacity: 1, easing: STEP }], [tEnd, { transform: TF(cx, cy, 1), opacity: 0 }]]);
        });

        // 8b-iii. Round 1, a tag-team bout: the stage comes up as the versus panels slide away, the health bars and the
        //     round timer across the top and the glitch fighter on the right, red in stance on the left for ROUND 1 and
        //     FIGHT!; red tags out and black, blue, yellow and pink each dash in for one move (a double jab, a flying
        //     kick, a block then an uppercut, a sweep); red comes back, the special move's inputs show over them one by
        //     one, SPECIAL!, and the fireball is the K.O.; YOU WIN, and the stage clears for the flight
        const bout = svgEl('g', {}, vsG), boutHits = [];
        vsG.insertBefore(bout, lp);
        const gyB = vh * 0.7, Hf = clamp(Math.min(vh * 0.2, vw * 0.3), 80, 230), uF = Hf / 46, uG = Hf * 1.12 / 46;
        svgEl('path', { d: outer, fill: mgLinear(fdefs, [[0, '#07081a'], [0.6, '#160a2c'], [1, '#05040c']], 0, 0, 0, 1) }, bout);
        svgEl('path', { d: mgRect(-pg.m, gyB, vw + 2 * pg.m, vh - gyB + pg.m), fill: '#0d0f2e' }, bout);
        // The arena is inside a circuit board. The two banks of etched buses
        // slide behind the fighters, with the HUD and the floor locked in place.
        const boardTraces = svgEl('g', { fill: 'none' }, bout);
        for (const side of [-1, 1]) {
          const bank = pin(svgEl('g', {}, boardTraces));
          const bankX = n => mid + side*vw*n;
          for (let row = 0; row < 6; row++) {
            const y = gyB-Hf*(0.28 + row*0.15), end = bankX(0.16 + (row%3)*0.042);
            const trace = mgLine([[bankX(0.56),y-Hf*0.22], [bankX(0.36+row*0.012),y-Hf*0.22], [bankX(0.30+row*0.012),y], [end,y]]);
            svgEl('path', { d: trace, stroke: '#304361', 'stroke-width': 1.3*sc }, bank);
            svgEl('circle', { cx: end, cy: y, r: 2.8*sc, stroke: '#497a87', 'stroke-width': 1.2*sc }, bank);
            const signal = svgEl('path', { d: trace, stroke: side < 0 ? '#5ee5c1' : '#d978b6',
              'stroke-width': 2*sc, pathLength: 1, 'stroke-dasharray': '0.07 1', opacity: 0.65 }, bank);
            const passes = [];
            for (let k = 0; k < 4; k++) {
              const t = C.bout - 740 + row*105 + k*2100;
              passes.push([t, { strokeDashoffset: '0.08' }], [t+950, { strokeDashoffset: '-1', easing: STEP }]);
            }
            tl(signal, passes);
          }
          tl(bank, [[C.vsOut, { transform: TF(side*vw*0.06,0) }], [C.bout, { transform: TF(0,0) }],
            [C.red, { transform: TF(-side*vw*0.025,0) }], [C.boutOut, { transform: TF(0,0) }]]);
        }
        const grid = [];
        for (let k = -8; k <= 8; k++) grid.push(`M${px(mid + k * vw * 0.07)} ${px(gyB)} L${px(mid + k * vw * 0.32)} ${px(vh + pg.m)}`);
        for (let n = 1; n <= 6; n++) { const y = gyB + (vh + pg.m - gyB) * Math.pow(n / 6, 1.7); grid.push(`M${-pg.m} ${px(y)} H${px(vw + pg.m)}`); }
        svgEl('path', { d: grid.join(' '), fill: 'none', stroke: MG_MINT, 'stroke-width': px(1.2 * sc), opacity: 0.45 }, bout);
        svgEl('path', { d: `M${-pg.m} ${px(gyB)} H${px(vw + pg.m)}`, stroke: MG_MINT_LT, 'stroke-width': px(2 * sc) }, bout);
        tl(bout, [[0, { opacity: 0 }], [C.vsOut, { opacity: 0 }], [C.vsOut + 300, { opacity: 1 }], [C.boutOut, { opacity: 1, easing: 'ease-in' }], [C.boutOut + 400, { opacity: 0 }]]);
        // the health bars and the timer
        const hy0 = Math.max(vh * 0.07, 26 * sc), hh = clamp(10 * sc, 8, 18), hgap = clamp(24 * sc, 18, 40), bL = [12 * sc, mid - hgap], bR = [mid + hgap, vw - 12 * sc];
        [bL, bR].forEach(([x0, x1]) => svgEl('path', { d: mgRect(x0 - 2, hy0 - 2, x1 - x0 + 4, hh + 4), fill: '#2a0a0a', stroke: '#000000', 'stroke-width': 1.5 }, bout));
        svgEl('path', { d: mgRect(bL[0], hy0, bL[1] - bL[0], hh), fill: '#ffd23a' }, bout);
        const rTr = around(svgEl('path', { d: mgRect(bR[0], hy0, bR[1] - bR[0], hh), fill: '#e23a3a' }, bout), bR[1], 0);
        const rFi = around(svgEl('path', { d: mgRect(bR[0], hy0, bR[1] - bR[0], hh), fill: '#ffd23a' }, bout), bR[1], 0);
        const hl = { stroke: '#000000', 'stroke-width': px(2.4 * sc), 'paint-order': 'stroke' }, hfs = clamp(11 * sc, 9, 20);
        mgText(bout, bL[0], hy0 + hh + hfs * 0.9, hfs, 'MEGARANGER', '#ffffff', Object.assign({ 'text-anchor': 'start' }, hl));
        mgText(bout, bR[1], hy0 + hh + hfs * 0.9, hfs, 'GLITCH', '#ff9ae6', Object.assign({ 'text-anchor': 'end' }, hl));
        for (let n = 0; n < 12; n++) {
          const t0 = C.fight + n * 1000, tx = mgText(bout, mid, hy0 + hh / 2, clamp(18 * sc, 14, 32), String(99 - n), '#ffffff', hl);
          tl(tx, n ? [[0, { opacity: 0 }], [t0, { opacity: 0, easing: STEP }], [t0 + 1, { opacity: n === 11 ? 1 : 1, easing: STEP }], [n === 11 ? E : t0 + 1000, { opacity: 1, easing: STEP }], [n === 11 ? E : t0 + 1001, { opacity: n === 11 ? 1 : 0 }]]
            : [[0, { opacity: 1 }], [t0 + 1000, { opacity: 1, easing: STEP }], [t0 + 1001, { opacity: 0 }]]);
        }
        const ink = mgFightInk(bout, R(0, Math.max(0, gyB - 2.3 * Hf), vw, Math.min(vh, gyB + Hf * 0.42)));
        // the glitch fighter, and its white flash for every hit
        const gw = 22 * uG, fwid = 14 * uF, gx = clamp(vw * 0.72, mid + gw * 0.5, vw - gw * 0.55), contact = gx - 9 * uG - 15 * uF;
        const redX = Math.max(fwid, Math.min(vw * 0.29, contact - Hf * 0.55)), offL = -22 * uF - 40 * sc, offR = vw + 16 * uG + 40 * sc;
        const gl = pin(svgEl('g', {}, bout)), glIn = svgEl('g', {}, gl), gEv = [];
        const glF = mgFrames(glIn, GLITCH, uG);
        const glFl = svgEl('g', { opacity: 0 }, glIn);
        mgFigure(glFl, GLITCH, 'hit', uG).style.filter = 'brightness(0) invert(1)';
        const gk = [[0, { transform: TF(offR, gyB) }], [C.vsOut + 200, { transform: TF(offR, gyB), easing: 'ease-out' }], [C.round, { transform: TF(gx, gyB) }]];
        const fl = [[0, { opacity: 0 }]], fill = [[0, { transform: 'scaleX(1)' }]], trail = [[0, { transform: 'scaleX(1)' }]];
        let hp = 1, hpTrail = 1;
        const strike = (t, x, y, to, col, big) => {
          fl.push([t, { opacity: 0, easing: STEP }], [t + 1, { opacity: 0.95 }], [t + 140, { opacity: 0 }]);
          gEv.push([t, t + 260, 'hit']);
          fill.push([t, { transform: `scaleX(${hp.toFixed(3)})` }], [t + 120, { transform: `scaleX(${to.toFixed(3)})` }]);
          hp = to;
          boutHits.push({ t, x, y, shards: big ? 34 : 0, sparks: big ? 36 : 16, shake: big ? 16 : 6, col });
        };
        const settle = t => { trail.push([t, { transform: `scaleX(${hpTrail.toFixed(3)})` }], [t + 450, { transform: `scaleX(${hp.toFixed(3)})` }]); hpTrail = hp; };
        const knock = (t, dx, dy = 0, tilt = 0) => gk.push(
          [t, { transform: TF(gx, gyB) }], [t + 45, { transform: TF(gx, gyB), easing: 'ease-out' }],
          [t + 135, { transform: TF(gx + dx, gyB + dy, 1, tilt), easing: 'ease-in' }],
          [t + 250, { transform: TF(gx, gyB) }]);
        // a member and its frames
        const member = i => { const m = pin(svgEl('g', {}, bout)), body = svgEl('g', {}, m); return { m, body, fr: mgFrames(body, i, uF) }; };
        const yHi = gyB - 31 * uF, yLo = gyB - 2 * uF, hitX = gx - 7 * uG;
        [1, 2, 3, 4].forEach((i, k) => {
          const t0 = C.bout + k * C.tagMs, { m, body, fr } = member(i), u = uF, lt = MG_LIGHT[i], ev = [];
          // Root travel is independent of the stepped atlas pose. The repeated
          // contact keys hold the silhouette for a few frames before the recoil.
          const entry = Math.max(fwid, contact - 32*u);
          const path = [[0, { transform: TF(offL, gyB) }], [t0, { transform: TF(offL, gyB), easing: 'ease-out' }]];
          const step = (dt, x, lift = 0, angle = 0, easing = 'ease-out') =>
            path.push([t0+dt, { transform: TF(x, gyB-lift*u, 1, angle), easing }]);
          if (i === 1) {          // black: a double jab
            step(230, entry); step(350, contact-12*u, 0, -8, 'ease-in'); step(450, contact, 0, 5);
            step(495, contact, 0, 5); step(610, contact-9*u, 0, -6, 'ease-in');
            step(710, contact+2*u, 0, 6); step(760, contact+2*u, 0, 6); step(990, contact-9*u);
            ink.sweep(t0+340, 155, lt, 2.1*u, [contact-10*u,yHi+4*u], [contact,yHi], [hitX,yHi]);
            ink.sweep(t0+595, 160, '#ffba66', 3.1*u, [contact-7*u,yHi+9*u], [contact+9*u,yHi+6*u], [hitX,yHi]);
            ev.push([t0 + 300, t0 + 380, 'windup'], [t0 + 380, t0 + 590, 'punch'], [t0 + 590, t0 + 640, 'windup'], [t0 + 640, t0 + 900, 'punch']);
            strike(t0 + 450, hitX, yHi, 0.88, lt); knock(t0 + 450, 1.5 * uG);
            strike(t0 + 710, hitX, yHi, 0.76, lt); knock(t0 + 710, 2.5 * uG);
          } else if (i === 2) {   // blue: a flying kick
            step(195, entry); step(300, entry+2*u, 0, -11);
            step(420, contact-9*u, 16, -8, 'linear'); step(480, contact+u, 11, 5);
            step(530, contact+u, 11, 5, 'ease-in'); step(730, contact-4*u, 0, 7); step(865, contact-9*u);
            ink.sweep(t0+285, 290, '#55c7ff', 5*u, [entry,gyB-4*u], [contact-15*u,gyB-63*u], [hitX,gyB-36*u]);
            ink.pulse(t0+730, 360, lt, contact-4*u,gyB, 17*u,3*u);
            ev.push([t0 + 280, t0 + 400, 'windup'], [t0 + 400, t0 + 720, 'kick']);
            strike(t0 + 480, hitX, gyB - 36 * u, 0.58, lt); knock(t0 + 480, 4 * uG, -1 * uG, 8);
          } else if (i === 3) {   // yellow: the glitch lunges and yellow blocks, then an uppercut
            step(255, contact); step(420, contact); step(520, contact-4*u, 0, -7);
            step(700, contact-4*u, 0, -7, 'ease-in'); step(850, contact+4*u, 3);
            step(905, contact+4*u, 3); step(1010, contact+5*u, 10, -4, 'ease-in'); step(1170, contact);
            ink.pulse(t0+410, 310, MG_MINT, contact+14*u,gyB-30*u, 5*u,14*u);
            ink.sweep(t0+730, 200, lt, 4*u, [contact,gyB-6*u], [hitX+6*u,gyB-14*u], [hitX,gyB-40*u]);
            gk.push([t0 + 300, { transform: TF(gx, gyB), easing: 'ease-in' }], [t0 + 420, { transform: TF(gx - 2.5 * uG, gyB) }], [t0 + 620, { transform: TF(gx, gyB) }]);
            gEv.push([t0 + 300, t0 + 620, 'punch']);
            const guard = around(svgEl('g', { opacity: 0 }, body), 13 * u, -30 * u);
            svgEl('path', { d: `M${px(12 * u)} ${px(-44 * u)} Q${px(18 * u)} ${px(-30 * u)} ${px(12 * u)} ${px(-16 * u)}`, fill: 'none', stroke: MG_MINT_LT, 'stroke-width': px(2.6 * u), 'stroke-linecap': 'round' }, guard);
            tl(guard, [[0, { opacity: 0, transform: 'scale(0.6)' }], [t0 + 360, { opacity: 0, transform: 'scale(0.6)', easing: 'ease-out' }], [t0 + 420, { opacity: 1, transform: 'scale(1.15)' }], [t0 + 560, { opacity: 1, transform: 'scale(1)' }], [t0 + 680, { opacity: 0, transform: 'scale(1)' }]]);
            const bk = pin(svgEl('g', {}, bout)), bfs = clamp(14 * sc, 11, 24);
            mgText(bk, 0, 0, bfs, 'BLOCK', MG_MINT_LT, { stroke: MG_IND_DK, 'stroke-width': px(bfs * 0.2), 'paint-order': 'stroke', 'font-style': 'italic' });
            const bxp = contact + 8 * u, byp = gyB - Hf - 10 * sc;
            tl(bk, [[0, { transform: TF(bxp, byp, 0.4), opacity: 0 }], [t0 + 420, { transform: TF(bxp, byp, 0.4), opacity: 0, easing: 'ease-out' }], [t0 + 520, { transform: TF(bxp, byp, 1.1), opacity: 1 }], [t0 + 900, { transform: TF(bxp, byp - 8 * sc, 1), opacity: 1 }], [t0 + 1100, { transform: TF(bxp, byp - 12 * sc, 1), opacity: 0 }]]);
            boutHits.push({ t: t0 + 420, x: contact + 14 * u, y: gyB - 30 * u, shards: 0, sparks: 10, shake: 3, col: MG_MINT_LT });
            ev.push([t0 + 340, t0 + 700, 'block'], [t0 + 720, t0 + 790, 'windup'], [t0 + 790, t0 + 1120, 'upper']);
            strike(t0 + 850, hitX, gyB - 40 * u, 0.42, lt);
            gk.push([t0 + 850, { transform: TF(gx, gyB) }], [t0 + 980, { transform: TF(gx + 1.5 * uG, gyB - 12 * uG, 1, 18), easing: 'ease-in' }], [t0 + 1180, { transform: TF(gx, gyB) }]);
          } else {                // pink: a crouch and a sweep, and the glitch trips
            step(235, entry); step(350, entry+3*u, 0, -7, 'ease-in');
            step(500, contact, 0, 2); step(555, contact, 0, 2); step(710, contact+5*u); step(980, contact-7*u);
            ink.sweep(t0+340, 245, '#ff82bd', 3.6*u, [entry,gyB-2*u], [contact,gyB+5*u], [hitX,yLo]);
            ink.pulse(t0+620, 350, lt, gx+uG,gyB, 18*u,3*u);
            ev.push([t0 + 300, t0 + 400, 'windup'], [t0 + 400, t0 + 820, 'sweep']);
            strike(t0 + 500, hitX, yLo, 0.26, lt); knock(t0 + 500, 4 * uG, -2 * uG, -34);
          }
          step(1200, entry, 0, -6, 'ease-in'); step(C.tagMs-45, offL);
          tl(m, path);
          fr.play(tl, mgSeq(t0, t0 + C.tagMs, ev));
          settle(t0 + C.tagMs - 500);
        });
        // red: in stance for FIGHT!, tags out, and comes back for the finish
        const { m: rm, body: rb, fr: rf } = member(0);
        tl(rm, [[0, { transform: TF(offL, gyB) }], [C.vsOut + 200, { transform: TF(offL, gyB), easing: 'ease-out' }], [C.round, { transform: TF(redX, gyB) }], [C.bout - 200, { transform: TF(redX, gyB), easing: 'ease-in' }], [C.bout + 80, { transform: TF(offL, gyB) }],
          [C.red, { transform: TF(offL, gyB), easing: 'ease-out' }], [C.red + 260, { transform: TF(redX, gyB) }]]);
        const spT = C.special + 3 * C.specialGap + 160, koT = spT + 480;
        const smx = redX, smy = Math.max(gyB - Hf - 46 * sc, hy0 + hh + 60 * sc), sq = clamp(26 * sc, 20, 44), sgap = sq * 1.25;
        const arrowD = ang => { const r = sq * 0.3; const pts = [[-r, -r * 0.35], [r * 0.2, -r * 0.35], [r * 0.2, -r * 0.8], [r, 0], [r * 0.2, r * 0.8], [r * 0.2, r * 0.35], [-r, r * 0.35]]; const c = Math.cos(ang), n = Math.sin(ang); return mgPoly(pts.map(([x, y]) => [x * c - y * n, x * n + y * c])); };
        [Math.PI / 2, Math.PI / 4, 0, null].forEach((ang, k) => {
          const t = C.special + k * C.specialGap, x = clamp(smx + (k - 1.5) * sgap, sq, vw - sq), ig = pin(svgEl('g', {}, fx));
          if (ang == null) {
            svgEl('circle', { cx: 0, cy: 0, r: sq * 0.48, fill: '#e23a3a', stroke: '#ffffff', 'stroke-width': px(2 * sc) }, ig);
            mgText(ig, 0, 0, sq * 0.5, 'P', '#ffffff');
          } else {
            svgEl('path', { d: mgRect(-sq / 2, -sq / 2, sq, sq), fill: '#12132a', stroke: MG_MINT, 'stroke-width': px(1.6 * sc) }, ig);
            svgEl('path', { d: arrowD(ang), fill: '#ffffff' }, ig);
          }
          tl(ig, [[0, { transform: TF(x, smy, 0.3), opacity: 0 }], [t, { transform: TF(x, smy, 0.3), opacity: 0, easing: 'ease-out' }], [t + 120, { transform: TF(x, smy, 1.2), opacity: 1 }], [t + 200, { transform: TF(x, smy, 1), opacity: 1 }], [koT, { transform: TF(x, smy, 1), opacity: 1 }], [koT + 250, { transform: TF(x, smy - 10 * sc, 1), opacity: 0 }]]);
        });
        const sfs = clamp(30 * sc, 22, 56), spg = pin(svgEl('g', {}, fx)), spx = clamp(smx, sfs * 2.4, vw - sfs * 2.4);
        mgText(spg, 0, 0, sfs, 'SPECIAL!', '#ffe14a', { stroke: '#a01010', 'stroke-width': px(sfs * 0.12), 'paint-order': 'stroke', 'font-style': 'italic' });
        tl(spg, [[0, { transform: TF(spx, smy - sq * 1.3, 2.2), opacity: 0 }], [spT, { transform: TF(spx, smy - sq * 1.3, 2.2), opacity: 0, easing: 'ease-in' }], [spT + 140, { transform: TF(spx, smy - sq * 1.3, 1), opacity: 1 }], [koT, { transform: TF(spx, smy - sq * 1.3, 1), opacity: 1 }], [koT + 250, { transform: TF(spx, smy - sq * 1.5, 1), opacity: 0 }]]);
        // red pushes both hands out and the fireball crosses: a mint pixel ball that grows as it goes
        rf.play(tl, mgSeq(C.round, C.boutOut, [[spT - 80, koT + 500, 'special'], [koT + 850, C.boutOut + 1000, 'win']]));
        const ball = pin(svgEl('g', { opacity: 0 }, bout)), br0 = 6 * uF;
        svgEl('circle', { cx: 0, cy: 0, r: px(br0 * 1.6), fill: MG_MINT, opacity: 0.35 }, ball);
        for (let a = -2; a < 2; a++) for (let c = -2; c < 2; c++) if (Math.abs(a + 0.5) + Math.abs(c + 0.5) < 3) svgEl('path', { d: mgRect(a * br0 / 2, c * br0 / 2, br0 / 2, br0 / 2), fill: (a + c) % 2 ? MG_MINT_LT : '#ffffff' }, ball);
        const bx0 = redX + 17 * uF, by0 = gyB - 31 * uF;
        ink.pulse(C.special, spT-C.special, MG_MINT, bx0,by0, 19*uF,16*uF, true);
        ink.sweep(spT, (koT-spT)/0.72, MG_MINT, 5*uF, [bx0,by0], [(bx0+hitX)/2,by0], [hitX,by0]);
        ink.pulse(koT, 540, '#ffa15e', hitX,by0, 24*uF,18*uF);
        tl(ball, [[0, { transform: TF(bx0, by0, 0.4), opacity: 0 }], [spT, { transform: TF(bx0, by0, 0.4), opacity: 0, easing: STEP }], [spT + 1, { transform: TF(bx0, by0, 0.6, 0), opacity: 1, easing: 'linear' }], [koT, { transform: TF(hitX, by0, 1.6, 360), opacity: 1, easing: STEP }], [koT + 1, { transform: TF(hitX, by0, 1.6, 360), opacity: 0 }]]);
        strike(koT, hitX, by0, 0, '#ffffff', true);
        settle(koT + 200);
        gk.push([koT, { transform: TF(gx, gyB), easing: 'ease-out' }], [koT + 260, { transform: TF(gx + 4 * uG, gyB - 3 * uG, 1.3, 20), opacity: 1 }], [koT + 420, { transform: TF(gx + 5 * uG, gyB - 3 * uG, 1.6, 24), opacity: 0 }]);
        tl(gl, gk.map(([t, f]) => [t, Object.assign({ opacity: t > koT + 300 ? 0 : 1 }, f)]));
        gEv.push([koT, C.boutOut + 1000, 'hit']);
        glF.play(tl, mgSeq(C.round, C.boutOut, gEv.sort((a, b) => a[0] - b[0])));
        tl(glFl, fl); tl(rFi, fill); tl(rTr, trail);
        // red's win: a hop, K.O. over the stage, then YOU WIN
        tl(rb, [[0, { transform: 'translateY(0px)' }], [koT + 900, { transform: 'translateY(0px)', easing: 'ease-out' }], [koT + 1060, { transform: `translateY(${px(-10 * uF)}px)`, easing: 'ease-in' }], [koT + 1240, { transform: 'translateY(0px)' }]]);
        const kfs = clamp(80 * sc, 54, 150), koG = pin(svgEl('g', {}, bout)), wfs = clamp(34 * sc, 24, 64), winG = pin(svgEl('g', {}, bout)), ky0 = vh * 0.4;
        mgText(koG, 0, 0, kfs, 'K.O.', '#ff3a2a', { stroke: '#ffe14a', 'stroke-width': px(kfs * 0.08), 'paint-order': 'stroke', 'font-style': 'italic' });
        mgText(winG, 0, 0, wfs, 'YOU WIN', '#ffe14a', { stroke: '#a01010', 'stroke-width': px(wfs * 0.12), 'paint-order': 'stroke', 'letter-spacing': px(3 * sc) });
        tl(koG, [[0, { transform: TF(mid, ky0, 2.6), opacity: 0 }], [koT + 60, { transform: TF(mid, ky0, 2.6), opacity: 0, easing: 'ease-in' }], [koT + 200, { transform: TF(mid, ky0, 1), opacity: 1 }], [koT + 280, { transform: TF(mid, ky0, 1.08), opacity: 1 }], [koT + 360, { transform: TF(mid, ky0, 1), opacity: 1 }], [koT + 1100, { transform: TF(mid, ky0, 1), opacity: 1 }], [koT + 1300, { transform: TF(mid, ky0, 1.2), opacity: 0 }]]);
        tl(winG, [[0, { transform: TF(mid, ky0, 0.4), opacity: 0 }], [koT + 1150, { transform: TF(mid, ky0, 0.4), opacity: 0, easing: 'ease-out' }], [koT + 1300, { transform: TF(mid, ky0, 1.15), opacity: 1 }], [koT + 1420, { transform: TF(mid, ky0, 1), opacity: 1 }], [C.boutOut, { transform: TF(mid, ky0, 1), opacity: 1 }]]);

        // 8c. canvas: every hit throws sparks and shakes the screen; the glitch blocks shed pixel shards when the
        //     cursor grabs them and when the Trash gulps them; the CRT's scanlines and rolling band sit over all of it
        const hits = [];
        blocks.forEach(b => {
          hits.push({ t: b.td, x: b.p[0], y: b.p[1], shards: 14, sparks: 0, shake: 0 });
          hits.push({ t: b.td + C.dragMs + 120, x: trash.x, y: trash.y - 8 * s, shards: 18, sparks: 10, shake: 4 });
        });
        MG_LOCK.forEach(j => { const [x, y, t] = slots[j]; hits.push({ t, x, y, shards: 0, sparks: 12, shake: 3, col: MG_LIGHT[MG_ROW[j]] }); });
        hits.push({ t: vsIn, x: mid, y: vh / 2, shards: 0, sparks: 18, shake: 9 }, { t: vsIn + 260, x: mid, y: vh / 2, shards: 0, sparks: 26, shake: 12 });
        hits.push({ t: C.fight + 140, x: mid, y: vh / 2, shards: 0, sparks: 30, shake: 14 });
        hits.push({ t: spT, x: clamp(smx + 1.5 * sgap, sq, vw - sq), y: smy, shards: 0, sparks: 22, shake: 8, col: '#e23a3a' }, ...boutHits);
        hits.sort((a, b) => a.t - b.t);
        const shk = [[0, { translate: '0px 0px' }]];
        hits.forEach(h => { if (!h.shake) return; const d = h.shake * Math.min(1.4, sc); shk.push([h.t, { translate: '0px 0px' }], [h.t + 40, { translate: `${px(d)}px ${px(-d * 0.6)}px` }], [h.t + 85, { translate: `${px(-d * 0.8)}px ${px(d * 0.5)}px` }], [h.t + 130, { translate: `${px(d * 0.4)}px 0px` }], [h.t + 180, { translate: '0px 0px' }]); });
        [backPage, front].forEach(n => tl(n, shk, true));
        mgCanvas(E, C, hits, vw, vh, keep, ink);
        stops.push([C.park - 700, nx, ny], [C.park, park[0], park[1]]);
        const cur = pin(svgEl('g', {}, top)), curIn = mgCursor(cur);
        keep(cur.animate(mgCursorFrames(E, stops, clicks, cz), { duration: E, easing: 'linear', fill: 'both' }));
        tl(curIn, [[0, { opacity: 0 }], [C.hop, { opacity: 0, easing: STEP }], [C.hop + 1, { opacity: 1 }], [C.vs, { opacity: 1 }], [C.vs + 150, { opacity: 0 }], [C.boutOut + 200, { opacity: 0 }], [C.boutOut + 400, { opacity: 1 }], [C.clear + 200, { opacity: 1, easing: STEP }], [C.clear + 201, { opacity: 0 }]]);
        W.placeCursor(park[0], park[1]);

        // 9. the click's effects clear for the flight; the desktop, the taskbar buttons and the cursor stay
        keep(fg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: C.clearMs, delay: C.clear, easing: 'ease-in', fill: 'forwards' }));
        keep(fx.animate([{ opacity: 1 }, { opacity: 0 }], { duration: C.clearMs, delay: C.clear, easing: 'ease-in', fill: 'forwards' }));
        held = { pg, vw, vh, W };
      }
      await Promise.all(anims.filter(a => a.playState !== 'idle').map(a => a.finished.catch(() => {})));
    } finally {
      [emblem, ...marks].filter(Boolean).forEach(n => n.getAnimations && n.getAnimations().forEach(a => a.cancel()));
      overlay.remove();
      mgCanvasDrop();
      if (front) front.remove();
      if (held && backPage && backPage.isConnected !== false) {
        wAnims.forEach(a => a.cancel());
        mgHeld = { page: backPage, pg: held.pg, W: held.W, vw: held.vw, vh: held.vh, timer: setTimeout(mgDropHeld, 15000) };
      } else {
        if (backPage) backPage.remove();
        mgDrop();
      }
    }
  }

  // ---------- flight ----------

  // Megaranger flight: the desktop from the click stays up, the robot in the HANGAR window. A download dialog fills
  // across the whole flight. The cursor drags the part out of the key and into a network: glowing cables between
  // pixel monitors set at the corners of a giant cursor arrow; the part rides them as a data packet, bits spinning
  // round it, and leaves square pixels behind that fill in the arrow as pixel art. Then a browser window opens on an
  // 8-bit side-scroller with a fighting game's health bars and round timer: the part runs along the ground, hops the
  // two gaps and strikes the glitch boss at the top of each of five hops, to a K.O. and PERFECT, and leaves the level for the HANGAR window as the download reaches 100%.
  const MG_FLY = { duration: 15000 };
  const MG_COINS = [[0.15, 0.055, 0.3], [0.34, 0.085, 0.5], [0.5, 0.055, 0.3], [0.69, 0.085, 0.5], [0.86, 0.055, 0.3]];   // run fraction, half width, height
  const MG_GAPS = [[0.3, 0.38], [0.65, 0.73]];
  let mgPlan = null, mgFly = null, mgLand = null;
  function mgHole(pg, r) { pg.cut(`M${px(r.left)} ${px(r.top)} H${px(r.left + r.width)} V${px(r.top + r.height)} H${px(r.left)} Z`); }
  // The space the part can fly in, in stage pixels: the window, cut down to every box round the stage that clips
  // what spills out of it (the app's console screen does)
  function mgFlySpace(stage, r) {
    const [vw, vh] = mgView();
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
  // The flight path, worked out in window pixels (where the desktop is) and handed over in the stage's: an arc from
  // the key to the arrow's tip; round the arrow's seven corners and back to the tip; across to the browser's level,
  // along it hopping the gaps and up to each strike on the boss; and an arc down into the bay. Sampled every few pixels and lightly
  // smoothed, each point timed by its distance from the last (plus a half) times its pace w, as the install job times it.
  function mgLinePlan(stage, start, slot, W) {
    const r = stage.getBoundingClientRect(), box = mgFlySpace(stage, r), sc = W.sc, s = W.s;
    const B = R(box.x + r.left, box.y + r.top, box.x + r.left + box.w, box.y + r.top + box.h);
    const sw = { x: slot.x + r.left, y: slot.y + r.top };
    const fr = mgFree(R(B.x0, B.y0, B.x1, Math.max(B.y0 + 120, Math.min(B.y1, W.tbY))), W.hangar ? W.hangar.rect : W.bayR);
    const dw = Math.max(120, Math.min(fr.w - 16, 300 * s)), dh = 66 * s, dcx = (fr.x0 + fr.x1) / 2;
    const dlg = R(dcx - dw / 2, fr.y0 + 8, dcx + dw / 2, fr.y0 + 8 + dh);
    const rest = R(fr.x0 + 8, dlg.y1 + 10 * s, fr.x1 - 8, Math.max(dlg.y1 + 160 * s, fr.y1 - 8));
    const wide = rest.w > rest.h * 1.05;
    const A = wide ? R(rest.x0, rest.y0, rest.x0 + rest.w * 0.4, rest.y1) : R(rest.x0, rest.y0, rest.x1, rest.y0 + rest.h * 0.52);
    const Bw = wide ? R(A.x1 + 12 * s, rest.y0, rest.x1, rest.y1) : R(rest.x0, A.y1 + 10 * s, rest.x1, rest.y1);
    // the arrow: 18 cells tall, as big as its area allows
    const u = Math.max(4, Math.min((A.h - 24 * s) / 18, (A.w - 24 * s) / 12)), ax = (A.x0 + A.x1) / 2 - 5.7 * u, ay = (A.y0 + A.y1) / 2 - 9 * u;
    const V = MG_ARROW.map(([x, y]) => ({ x: ax + x * u, y: ay + y * u }));
    // the browser and its level
    const tb = 18 * s, url = 20 * s, pad = 5 * s;
    const vp = R(Bw.x0 + pad + 3 * s, Bw.y0 + 3 * s + tb + url + 6 * s, Bw.x1 - pad - 3 * s, Bw.y1 - pad - 3 * s);
    const bay = W.hangar ? W.hangar.rect : (W.bayR || R(sw.x - 10, sw.y - 10, sw.x + 10, sw.y + 10));
    const dir = (bay.x0 + bay.x1) / 2 >= (vp.x0 + vp.x1) / 2 ? 1 : -1;
    const gy = vp.y1 - Math.max(14 * s, vp.h * 0.2), hov = clamp(12 * sc, 9, 20), lx0 = dir > 0 ? vp.x0 + 12 * s : vp.x1 - 12 * s, lx1 = dir > 0 ? vp.x1 - 12 * s : vp.x0 + 12 * s;
    const X = f => lx0 + (lx1 - lx0) * f, hopH = h => Math.min(vp.h * h, gy - vp.y0 - hov - 14 * s);
    const yRun = f => {
      let y = gy - hov;
      MG_COINS.forEach(([c, hw, h]) => { if (Math.abs(f - c) < hw) y -= hopH(h) * Math.sin(Math.PI * (f - c + hw) / (2 * hw)); });
      return y;
    };
    const raw = [{ x: start.x + r.left, y: start.y + r.top, w: 1 }], last = () => raw[raw.length - 1];
    const add = (x, y, w) => raw.push({ x, y, w });
    const bez = (c, b, n, w) => { const a = last(); for (let j = 1; j <= n; j++) { const q = j / n, v = 1 - q; add(v * v * a.x + 2 * v * q * c.x + q * q * b.x, v * v * a.y + 2 * v * q * c.y + q * q * b.y, w); } };
    const line = (b, w) => { const a = last(), n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 12)); for (let j = 1; j <= n; j++) add(a.x + (b.x - a.x) * j / n, a.y + (b.y - a.y) * j / n, w); };
    // 1. to the arrow's tip, then round its corners and back to the tip
    bez({ x: (last().x + V[0].x) / 2, y: Math.min(last().y, V[0].y) - 60 * sc }, V[0], 18, 1);
    const vIdx = [raw.length - 1];
    V.slice(1).concat([V[0]]).forEach(p => { line(p, 0.85); vIdx.push(raw.length - 1); });
    // 2. across to the level, along it, and 3. off it and down into the bay
    const E0 = { x: X(0), y: yRun(0) };
    bez({ x: (last().x + E0.x) / 2, y: Math.min(last().y, E0.y) - 40 * sc }, E0, 18, 1);
    const run0 = raw.length - 1, n = Math.max(40, Math.ceil(Math.abs(lx1 - lx0) / 6));
    for (let j = 1; j <= n; j++) add(X(j / n), yRun(j / n), 1.4);
    const run1 = raw.length - 1;
    bez({ x: (last().x + sw.x) / 2, y: Math.min(last().y, sw.y) - 70 * sc }, sw, 22, 1);
    // dense samples, about 10 px apart, smoothed lightly (the arrow's corners stay sharp enough to read)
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
    const runF = q => ft(run0 + Math.round(clamp(q, 0, 1) * n));
    return {
      stage, r, samples, route: pts.slice(1, -1).map(p => ({ x: p.x - r.left, y: p.y - r.top, w: p.w })), sc, s, dlg, V, u, ax, ay, vF: vIdx.map(ft),
      br: Bw, vp, tb, url, dir, gy, X, gaps: MG_GAPS, coins: MG_COINS.map(([c]) => ({ x: X(c), y: yRun(c), f: runF(c) })), run: [ft(run0), ft(run1)], sw
    };
  }
  function mgSampleAt(plan, f) {
    const S = plan.samples;
    let lo = 0, hi = S.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (S[mid].t <= f) lo = mid; else hi = mid; }
    const a = S[lo], b = S[hi], q = clamp((f - a.t) / ((b.t - a.t) || 1), 0, 1);
    return { x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q };
  }
  function mgDropFly(fly) { if (!fly) return; clearTimeout(fly.timer); fly.page.remove(); }
  // the desktop as the click leaves it, built afresh (for a flight or a landing with no click before it)
  function mgRebuild(page, vw, vh, keep) {
    const pg = mgPage(page, vw, vh), found = mgFindBay();
    if (found) mgLift(found.bay, found.robot);
    const W = mgWorld(pg, pg.back, vw, vh, { bay: found && found.bay.getBoundingClientRect ? found.bay.getBoundingClientRect() : null, avoid: [] });
    keep(page.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'backwards' }));
    return { pg, W };
  }

  // Cue: the click's desktop is still up (built afresh, the click's end state, if it has gone); the bay is lifted.
  async function mgCue({ robot, stage, start, slot }) {
    const held = mgHeld;
    if (held) { clearTimeout(held.timer); mgHeld = null; }
    mgDropFly(mgFly); mgFly = null;
    mgDropFly(mgLand); mgLand = null;
    const [vw, vh] = held ? [held.vw, held.vh] : mgView();
    const page = held ? held.page : mgLayer(4);
    if (!page) { mgPlan = null; return; }
    const anims = [];
    let pg = held ? held.pg : null, W = held ? held.W : null;
    if (!pg) ({ pg, W } = mgRebuild(page, vw, vh, a => anims.push(a)));
    const bay = robot ? bayBox(robot).bay : null;
    if (bay && bay.getBoundingClientRect) {
      if (bay.style) mgLift(bay, robot);
      else mgHole(pg, bay.getBoundingClientRect());
    }
    if (!held && start && stage && stage.getBoundingClientRect) { const r = stage.getBoundingClientRect(); W.placeCursor(start.x + r.left + 10, start.y + r.top + 10); }
    mgPlan = stage && start && slot ? mgLinePlan(stage, start, slot, W) : null;
    if (!mgPlan) { page.remove(); mgDrop(); return; }
    const fly = { page, pg, vw, vh, W };
    fly.timer = setTimeout(() => { if (mgFly === fly) mgFly = null; mgDropFly(fly); mgDrop(); }, 30000);
    mgFly = fly;
    await Promise.all(anims.map(a => a.finished.catch(() => {})));
  }

  function mgRoute({ stage, start, slot }) {
    if (!mgPlan || mgPlan.stage !== stage) {
      if (!mgFly) return [];
      mgPlan = mgLinePlan(stage, start, slot, mgFly.W);
    }
    return mgPlan.route;
  }

  // a little pixel monitor, 20 units across, centred on 0 0; hands back its screen
  function mgMonitor(parent, s) {
    const g = svgEl('g', {}, parent), k = svgEl('g', { transform: `scale(${s.toFixed(3)})` }, g);
    svgEl('path', { d: mgRect(-10, -9, 20, 15), fill: '#d8d8d8', stroke: MG_INK, 'stroke-width': 1.2, 'vector-effect': 'non-scaling-stroke' }, k);
    const scr = svgEl('path', { d: mgRect(-8, -7, 16, 11), fill: '#0c1840' }, k);
    svgEl('path', { d: 'M-4 6 H4 V9 H6 V11 H-6 V9 H-4 Z', fill: '#a8a8a8', stroke: MG_INK, 'stroke-width': 1, 'vector-effect': 'non-scaling-stroke' }, k);
    return { g, scr };
  }

  // Glitch lands on the far lip of each gap and fires back across it. Time the
  // crossing against the casing's actual jump, which varies with the window.
  function mgGapCounter(level, ink, plan, gap, hit, next, size, duration, poseEvents, timeline) {
    const { dir, gy, vp } = plan, span = next.f - hit.f;
    const ledgeX = clamp(plan.X(gap[1] + 0.06), vp.x0 + size / 2, vp.x1 - size / 2);
    const ledgeY = gy - size * (121 - 64) / 128;
    // Offset from the sprite pivot to the extended hand in the special pose.
    const muzzleX = ledgeX - dir * size * 0.37, muzzleY = ledgeY - size * 0.07;
    const endX = plan.X(gap[0] - 0.045), endY = gy - size * 0.04;
    const crossAt = 0.91;
    const crossing = mgSampleAt(plan, hit.f + crossAt * span);
    const ratio = clamp((crossing.x + plan.r.left - muzzleX) / (endX - muzzleX), 0, 1);
    const travel = 0.20, release = crossAt - travel * ratio;
    const time = u => (hit.f + u * span) * duration;
    const charge = time(0.36), fire = time(release), land = time(release + travel);
    poseEvents.push([charge, fire - 1, 'windup'], [fire - 1, time(release + 0.10), 'special']);

    const sizePx = clamp(size * 0.085, 2.5, 5.5);
    const bolt = pin(svgEl('g', { opacity: 0 }, level));
    const pixels = svgEl('g', { transform: `scale(${-dir * sizePx} ${sizePx})` }, bolt);
    svgEl('path', { d: 'M-3 -1H0V-1.6H1.5L3 0 1.5 1.6H0V1H-3L-1.8 0Z', fill: '#d52284', stroke: '#351643', 'stroke-width': 0.45 }, pixels);
    svgEl('path', { d: 'M-0.8 -0.45H1L1.8 0 1 0.45H-0.8ZM-4 -1.1H-3.35V-0.55H-4Z', fill: '#fff0fe' }, pixels);
    timeline(bolt, [[0, { transform: TF(muzzleX, muzzleY), opacity: 0, easing: STEP }],
      [fire, { transform: TF(muzzleX, muzzleY), opacity: 1 }],
      [land, { transform: TF(endX, endY), opacity: 1, easing: STEP }],
      [land + 1, { transform: TF(endX, endY), opacity: 0 }]]);

    ink.pulse(charge, fire - charge, '#ff74c5', muzzleX, muzzleY, size * 0.48, size * 0.34, true);
    ink.sweep(fire, (land - fire) / 0.72, '#ff4fa9', sizePx * 1.2, [muzzleX, muzzleY],
      [(muzzleX + endX) / 2, (muzzleY + endY) / 2], [endX, endY]);
    ink.pulse(land, 240, '#ff90ce', endX, gy, size * 0.42, size * 0.09);

    // Snap back from the hit, plant on the ledge, then recoil into the jump
    // that leaves Glitch exposed directly above the casing at the next hit.
    return u => {
      const advance = ease((u - 0.13) / 0.23);
      if (u < 0.36) {
        const x = hit.x + (ledgeX - hit.x) * advance;
        const y = hit.y + (ledgeY - hit.y) * advance;
        const recoil = Math.sin(Math.PI * clamp(u / 0.36, 0, 1));
        return [x + dir * size * 0.23 * recoil, y - size * 0.18 * recoil];
      }
      const jump = clamp((u - release) / (1 - release), 0, 1);
      return [ledgeX + (next.x - ledgeX) * ease(jump) + dir * size * 0.12 * Math.sin(Math.PI * jump),
        ledgeY + (next.y - ledgeY) * ease(jump) - size * 0.14 * Math.sin(Math.PI * jump)];
    };
  }

  function mgTrail({ overlay, pieces, stage, duration }) {
    const plan = mgPlan, fly = mgFly;
    mgPlan = null; mgFly = null;
    if (fly) clearTimeout(fly.timer);
    const group = svgEl('g', { 'aria-hidden': 'true' });
    overlay.insertBefore(group, pieces[0] || null);
    const above = svgEl('g', { 'aria-hidden': 'true' });
    overlay.appendChild(above);
    const defs = svgEl('defs', {}, group);
    const rnd = mgRandom(18);
    const sr = stage && stage.getBoundingClientRect ? stage.getBoundingClientRect() : { left: 0, top: 0 };
    const W = fly ? fly.W : null, pdefs = fly ? fly.pg.defs : defs;
    const ok = !!(plan && W), s = W ? W.s : 1, cz = W ? W.cz : 1.4, sc = W ? W.sc : 1;
    const pageG = ok ? svgEl('g', {}, W.flyG) : null;
    if (W) { W.cursor.style.visibility = 'hidden'; W.coins = 0; }
    // the icons under the arrow the network draws step back while it is up, so the arrow reads on its own
    if (ok && plan.V) {
      const xs = plan.V.map(v => v.x), ys = plan.V.map(v => v.y), m = 26 * s;
      const box = R(Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m);
      Object.keys(W.icons).forEach(k => {
        const ic = W.icons[k];
        if (ic.x > box.x0 && ic.x < box.x1 && ic.y > box.y0 && ic.y < box.y1) ic.g.animate([{ opacity: 1 }, { opacity: 0.12, offset: 0.05 }, { opacity: 0.12, offset: 0.95 }, { opacity: 1 }], { duration });
      });
    }
    const ms = f => f * duration;
    let barFill = null, pct = null, title2 = null, cells = [], inner = [], monitors = [], hits = [], fight = null;
    if (ok) {
      // the download dialog: it opens as the part leaves the key and fills across the whole flight
      const D = plan.dlg, dwin = mgWin(pageG, pdefs, D.x0, D.y0, D.w, D.h, 'Downloading...', s), db = dwin.body;
      title2 = mgText(dwin.g, db.x0 + 8 * s, db.y0 + 10 * s, 9.5 * s, 'CORE_CASING.PRT from MEGA-NET', MG_INK, { 'text-anchor': 'start', 'font-weight': 400 });
      const bb = mgBevel(dwin.g, db.x0 + 8 * s, db.y0 + 20 * s, db.w - 52 * s, 14 * s, { in: true, fill: '#ffffff', b: 1.2 * s });
      barFill = around(svgEl('path', { d: mgRect(db.x0 + 10 * s, db.y0 + 22 * s, db.w - 56 * s, 10 * s), fill: MG_IND }, bb), db.x0 + 10 * s, 0);
      barFill.style.transform = 'scaleX(0)';
      pct = mgText(dwin.g, db.x1 - 22 * s, db.y0 + 27 * s, 10 * s, '0%', MG_INK);
      around(dwin.g, (D.x0 + D.x1) / 2, (D.y0 + D.y1) / 2);
      dwin.g.animate([{ transform: 'scale(0.4)', opacity: 0, easing: 'steps(3, end)' }, { transform: 'scale(1)', opacity: 1 }], { duration: 240, fill: 'backwards' });

      // the network: pixel monitors at the arrow's corners pop up, and glowing cables run between them
      const net = svgEl('g', {}, pageG), cab = svgEl('g', {}, net), V = plan.V;
      V.forEach((a, k) => {
        const b = V[(k + 1) % V.length], d = `M${px(a.x)} ${px(a.y)} L${px(b.x)} ${px(b.y)}`;
        const t = 200 + k * 140;
        [[MG_MINT, 9 * s, 0.25], [MG_MINT, 3.5 * s, 0.9], ['#ffffff', 1.2 * s, 1]].forEach(([c, w, op]) => {
          svgEl('path', { d, stroke: c, 'stroke-width': px(w), 'stroke-linecap': 'round', opacity: op, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, cab)
            .animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 260, delay: t, easing: 'ease-out', fill: 'both' });
        });
      });
      // the pixel art: the arrow's cells, the edge ones dropped as the part passes, the inside filled once it closes
      const art = svgEl('g', {}, net), { cells: all } = mgArrowCells(18), u = plan.u;
      const vF = plan.vF, segs = V.map((a, k) => [a, V[(k + 1) % V.length]]), lens = segs.map(([a, b]) => Math.hypot(b.x - a.x, b.y - a.y));
      all.forEach(c => {
        const x = plan.ax + c.i * u, y = plan.ay + c.j * u, cx = x + u / 2, cy = y + u / 2;
        const el = around(svgEl('path', { d: mgRect(x + 0.6, y + 0.6, u - 1.2, u - 1.2), fill: c.edge ? MG_MINT : MG_HI, stroke: c.edge ? MG_IND_DK : 'none', 'stroke-width': 0.8, opacity: 0 }, art), cx, cy);
        if (!c.edge) { inner.push({ el, j: c.j }); return; }
        let best = 1e9, bf = 0;
        segs.forEach(([a, b], k) => {
          const dx = b.x - a.x, dy = b.y - a.y, q = clamp(((cx - a.x) * dx + (cy - a.y) * dy) / ((lens[k] * lens[k]) || 1), 0, 1);
          const d = Math.hypot(a.x + dx * q - cx, a.y + dy * q - cy);
          if (d < best) { best = d; bf = vF[k] + (vF[k + 1] - vF[k]) * q; }
        });
        cells.push({ el, f: bf });
      });
      cells.sort((a, b) => a.f - b.f);
      V.forEach((a, k) => {
        const mon = mgMonitor(svgEl('g', { transform: `translate(${px(a.x)} ${px(a.y)})` }, net), s);
        around(mon.g, 0, 0);
        mon.g.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.3)', offset: 0.6 }, { transform: 'scale(1)' }], { duration: 260, delay: 100 + k * 140, easing: 'ease-out', fill: 'backwards' });
        monitors.push({ scr: mon.scr, f: vF[k], f2: vF[k + 1] != null ? vF[k + 1] : 2 });
      });

      // the browser window and its level: sky, pixel clouds and brick ground with two gaps, where the boss fight
      // plays; it opens a little before the part gets there
      const Bw = plan.br, vp = plan.vp, bwin = mgWin(pageG, pdefs, Bw.x0, Bw.y0, Bw.w, Bw.h, 'MEGA Explorer', s), bg = bwin.g;
      const ub = mgBevel(bg, Bw.x0 + 8 * s, Bw.y0 + 3 * s + plan.tb + 4 * s, Bw.w - 16 * s, plan.url - 4 * s, { in: true, fill: '#ffffff', b: 1.2 * s });
      mgText(ub, Bw.x0 + 14 * s, Bw.y0 + 3 * s + plan.tb + 2 * s + plan.url / 2, 9 * s, 'mega://arcade/level-1', '#1a1a8a', { 'text-anchor': 'start', 'font-weight': 400 });
      const vid = randomId('mg-vp-');
      svgEl('path', { d: mgRect(vp.x0, vp.y0, vp.w, vp.h) }, svgEl('clipPath', { id: vid, clipPathUnits: 'userSpaceOnUse' }, pdefs));
      const lv = svgEl('g', { 'clip-path': `url(#${vid})` }, bg);
      svgEl('path', { d: mgRect(vp.x0, vp.y0, vp.w, vp.h), fill: mgLinear(pdefs, [[0, '#3c7cff'], [1, '#9cd2ff']], 0, 0, 0, 1) }, lv);
      const cell = Math.max(4, 6 * s);
      for (let k = 0; k < 3; k++) {
        const cl = svgEl('g', {}, lv), cx = vp.x0 + vp.w * (0.15 + k * 0.33), cy = vp.y0 + vp.h * (0.14 + (k % 2) * 0.12);
        [[0, 1, 3], [1, 0, 2], [1, 1, 4], [2, 1, 3]].forEach(([a, b, w]) => svgEl('path', { d: mgRect(cx + (b - 1) * cell * 1.5 + a * 0, cy + a * cell - cell, w * cell * 1.2, cell), fill: '#ffffff' }, cl));
        cl.animate([{ transform: 'translateX(0px)' }, { transform: `translateX(${px(-plan.dir * vp.w * 0.2)}px)` }], { duration: duration * 1.2, easing: 'linear', fill: 'both' });
      }
      const gy = plan.gy, gb = svgEl('g', {}, lv);
      const inGap = q => MG_GAPS.some(([a, b]) => q > a && q < b);
      const xs = [vp.x0, vp.x1].sort((a, b) => a - b), bw = 2 * cell;
      for (let x = xs[0]; x < xs[1]; x += bw) {
        const q = (x + bw / 2 - plan.X(0)) / (plan.X(1) - plan.X(0));
        if (inGap(q)) continue;
        for (let y = gy; y < vp.y1; y += cell * 1.4) svgEl('path', { d: mgRect(x + ((Math.round((y - gy) / (cell * 1.4)) % 2) * bw / 2) - bw / 2, y, bw - 1, cell * 1.4 - 1), fill: y === gy ? '#3fbf4a' : '#c0622a', stroke: y === gy ? '#1e7a2a' : '#6a2a10', 'stroke-width': 0.8 }, gb);
      }
      MG_GAPS.forEach(([a, b]) => { const x0 = Math.min(plan.X(a), plan.X(b)), x1 = Math.max(plan.X(a), plan.X(b)); svgEl('path', { d: mgRect(x0, gy, x1 - x0, vp.y1 - gy), fill: '#0a0a24' }, lv); });
      // Glitch counters from the far ledge of both gaps. The casing clears each shot
      // on its way to the next hit, keeping the team's health and combo intact.
      const bossW = clamp(vp.h * 0.26, 18 * s, 44 * s);
      const impactInk = mgFightInk(lv, vp);
      const boss = pin(svgEl('g', {}, lv)), bIn = svgEl('g', {}, boss);
      const size = bossW * 1.45;
      const actor = svgEl('g', { transform: `translate(0 ${px(size * (121 - 64) / 128)}) scale(${plan.dir} 1)` }, bIn);
      const timeline = (node, pairs) => node.animate(mgKF(duration, pairs), { duration, fill: 'both', easing: 'linear' });
      const bFlash = svgEl('path', { d: mgDot(0, 0, bossW * 0.55), fill: '#ffffff', opacity: 0 }, bIn);
      const hudY = vp.y0 + 4 * s, hh = Math.max(4, 6 * s), mid = (vp.x0 + vp.x1) / 2, hg = 13 * s, bL = [vp.x0 + 5 * s, mid - hg], bR = [mid + hg, vp.x1 - 5 * s];
      [bL, bR].forEach(([x0, x1]) => svgEl('path', { d: mgRect(x0 - 1, hudY - 1, x1 - x0 + 2, hh + 2), fill: '#2a0a0a', stroke: '#000000', 'stroke-width': 1 }, lv));
      svgEl('path', { d: mgRect(bL[0], hudY, bL[1] - bL[0], hh), fill: '#ffd23a' }, lv);
      const rTrail = around(svgEl('path', { d: mgRect(bR[0], hudY, bR[1] - bR[0], hh), fill: '#e23a3a' }, lv), bR[1], 0);
      const rFill = around(svgEl('path', { d: mgRect(bR[0], hudY, bR[1] - bR[0], hh), fill: '#ffd23a' }, lv), bR[1], 0);
      const lab = { stroke: '#000000', 'stroke-width': px(1.6 * s), 'paint-order': 'stroke' };
      mgText(lv, bL[0], hudY + hh + 6 * s, 6.5 * s, 'MEGA', '#ffffff', Object.assign({ 'text-anchor': 'start' }, lab));
      mgText(lv, bR[1], hudY + hh + 6 * s, 6.5 * s, 'GLITCH', '#ff9ae6', Object.assign({ 'text-anchor': 'end' }, lab));
      const timer = mgText(lv, mid, hudY + hh / 2 + 1 * s, 10 * s, '99', '#ffffff', lab);
      const combo = pin(svgEl('g', { opacity: 0 }, lv)), comboTx = mgText(combo, 0, 0, 11 * s, '1 HIT', '#ffffff', { stroke: '#a01010', 'stroke-width': px(2.4 * s), 'paint-order': 'stroke', 'font-style': 'italic' });
      const cAt = [plan.dir > 0 ? vp.x0 + vp.w * 0.2 : vp.x1 - vp.w * 0.2, vp.y0 + vp.h * 0.4];
      hits = plan.coins.map(c => ({ x: c.x, y: Math.max(c.y - 4 * s - bossW / 2, hudY + hh + 12 * s + bossW / 2), px: c.x, py: c.y, f: c.f, done: false }));
      hits.forEach((h, i) => {
        const impact = ms(h.f), span = i ? Math.min(240, (impact-ms(hits[i-1].f))*0.5) : 200;
        // Sample the flying casing's route; the trail stays attached in either
        // travel direction and on narrower versions of the browser window.
        const pos = t => {
          const p = mgSampleAt(plan, clamp(t / duration, 0, 1));
          return [p.x + plan.r.left, p.y + plan.r.top];
        };
        const from = pos(impact-span), midPoint = pos(impact-span/2), to = pos(impact);
        const bend = midPoint.map((v, axis) => 2*v - (from[axis]+to[axis])/2);
        impactInk.sweep(impact-span, span/0.72, '#a0fbff', bossW*0.13, from, bend, to);
        impactInk.pulse(impact, 300, i === hits.length-1 ? '#ff87cc' : '#ffe390',
          h.x,h.y+bossW*0.32, bossW*(i === hits.length-1 ? 1.2 : 0.7),bossW*0.45);
      });
      const poses = hits.map(h => [ms(h.f), ms(h.f) + 160, 'hit']);
      const counters = new Map();
      hits.slice(1).forEach((next, k) => {
        const jumpX = MG_COINS[k + 1][0];
        const gap = MG_GAPS.find(([a, b]) => a <= jumpX && jumpX <= b);
        if (gap) counters.set(k, mgGapCounter(lv, impactInk, plan, gap, hits[k], next, size, duration, poses, timeline));
      });
      mgFrames(actor, GLITCH, size * 2.4 / 128).play(timeline,
        mgSeq(ms(plan.run[0]), duration, poses.sort((a, b) => a[0] - b[0])));
      const ent = { x: plan.dir > 0 ? vp.x1 + bossW : vp.x0 - bossW, y: hits[0].y }, f0 = plan.run[0] - 0.06;
      const bossAt = f => {
        const H = hits, L = H.length - 1, lp = (a, b, u) => [a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u];
        if (f < H[0].f) return lp(ent, H[0], ease(clamp((f - f0) / (H[0].f - 0.015 - f0), 0, 1)));
        for (let k = 0; k < L; k++) {
          if (f >= H[k + 1].f) continue;
          const u = (f - H[k].f) / (H[k + 1].f - H[k].f), kb = { x: H[k].x + plan.dir * bossW * 0.5, y: H[k].y - bossW * 0.35 };
          const counter = counters.get(k);
          if (counter) return counter(u);
          if (u < 0.22) return lp(H[k], kb, ease(u / 0.22));
          const dash = clamp((u-0.22)/0.64, 0, 1);
          const [x,y] = lp(kb, H[k+1], ease(dash));
          return [x, Math.max(hudY+hh+12*s+bossW/2, y-bossW*0.55*Math.sin(Math.PI*dash))];
        }
        return [H[L].x, H[L].y];
      };
      // K.O., over the whole screen
      const VW = root.innerWidth || 400, VH = root.innerHeight || 700, ksc = clamp(Math.min(VW, VH) / 480, 0.75, 1.8);
      const ko = pin(svgEl('g', { opacity: 0 }, pageG)), kfs = clamp(80 * ksc, 54, 150);
      mgText(ko, 0, 0, kfs, 'K.O.', '#ff3a2a', { stroke: '#ffe14a', 'stroke-width': px(kfs * 0.08), 'paint-order': 'stroke', 'font-style': 'italic' });
      fight = { impactInk, boss, bIn, bFlash, rFill, rTrail, timer, combo, comboTx, cAt, bossAt, ko, VW, VH, kfs, bossW, win: null };
      around(bg, (Bw.x0 + Bw.x1) / 2, (Bw.y0 + Bw.y1) / 2);
      const tOpen = Math.max(0, ms(plan.run[0]) - 1500);
      bg.animate([{ transform: 'scale(0.3)', opacity: 0, easing: 'steps(4, end)' }, { transform: 'scale(1)', opacity: 1 }], { duration: 300, delay: tOpen, fill: 'backwards' });
      fight.win = bg;
      // ROUND 2 across the level as the window opens
      const r2 = pin(svgEl('g', { opacity: 0 }, lv)), r2fs = clamp(vp.h * 0.16, 10 * s, 26 * s);
      mgText(r2, 0, 0, r2fs, 'ROUND 2', '#ffffff', { stroke: MG_IND_DK, 'stroke-width': px(r2fs * 0.14), 'paint-order': 'stroke', 'letter-spacing': px(2 * s) });
      const r2y = vp.y0 + vp.h * 0.45, r2c = (vp.x0 + vp.x1) / 2;
      r2.animate([{ transform: TF(vp.x0 - vp.w * 0.4, r2y), opacity: 1 }, { transform: TF(r2c, r2y), opacity: 1, offset: 0.2 }, { transform: TF(r2c + 6 * s, r2y), opacity: 1, offset: 0.8 }, { transform: TF(vp.x1 + vp.w * 0.4, r2y), opacity: 1 }], { duration: 1500, delay: tOpen + 350, easing: 'ease-in-out', fill: 'backwards' });
    }

    // on the flying part (stage pixels): the data packet's bits spinning round it in the network, and the cursor
    // that drags it the whole way
    const bits = pin(svgEl('g', { opacity: 0 }, group)), spin = svgEl('g', {}, bits);
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * Math.PI * 2, rr = 22 * s;
      mgText(spin, Math.cos(a) * rr, Math.sin(a) * rr, 10 * s, k % 3 ? '1' : '0', k % 2 ? MG_MINT_LT : MG_MINT, { stroke: MG_IND_DK, 'stroke-width': px(2 * s), 'paint-order': 'stroke' });
    }
    spin.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 1400, iterations: Math.ceil(duration / 1400) + 4, easing: 'linear' });
    const cur = pin(svgEl('g', {}, above));
    mgCursor(cur);
    const clock = svgEl('g', {}, group).animate([{ opacity: 1 }, { opacity: 1 }], { duration: duration * 1.3, fill: 'forwards' });
    const done = new Set();
    let alive = true, raf = 0, ci = 0;
    const toStage = (x, y) => [x - sr.left, y - sr.top];
    (function frame() {
      if (!alive) return;
      const t = +clock.currentTime || 0, f = t / duration;
      if (ok) {
        const p = mgSampleAt(plan, clamp(f, 0, 1));
        cur.style.transform = TF(p.x + 3 * s, p.y + 3 * s, cz);
        bits.style.transform = TF(p.x, p.y);
        const inNet = f > plan.vF[0] - 0.03 && f < plan.vF[plan.vF.length - 1] + 0.02;
        bits.style.opacity = inNet ? '1' : '0';
        // the download
        const q = clamp(f, 0, 1);
        barFill.style.transform = `scaleX(${(Math.floor(q * 24) / 24).toFixed(3)})`;
        pct.textContent = Math.floor(q * 100) + '%';
        // the pixels dropped behind the part, and each monitor lighting as it passes through
        while (ci < cells.length && cells[ci].f <= f) {
          cells[ci].el.animate([{ opacity: 0, transform: 'scale(0.2)' }, { opacity: 1, transform: 'scale(1.5)', offset: 0.5 }, { opacity: 1, transform: 'scale(1)' }], { duration: 260, easing: 'ease-out', fill: 'forwards' });
          ci++;
        }
        monitors.forEach((m, k) => {
          if (f >= m.f && !done.has('mon' + k)) {
            done.add('mon' + k);
            m.scr.animate([{ fill: '#0c1840' }, { fill: MG_MINT_LT, offset: 0.2 }, { fill: MG_MINT }], { duration: 500, fill: 'forwards' });
            mgSparks(group, ...toStage(plan.V[k].x, plan.V[k].y), 26 * s, 0, a => a, rnd, [MG_MINT, '#ffffff'], 6, 2 * s);
          }
        });
        // the arrow closes: its inside fills in row by row and the whole of it flashes
        const fClose = plan.vF[plan.vF.length - 1];
        if (f >= fClose && !done.has('fill')) {
          done.add('fill');
          cells.slice(ci).forEach(c => c.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, fill: 'forwards' }));
          ci = cells.length;
          inner.forEach(c => c.el.animate([{ opacity: 0, transform: 'scale(0.3)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 200, delay: c.j * 45, easing: 'ease-out', fill: 'forwards' }));
          const fl = svgEl('g', {}, pageG);
          svgEl('path', { d: mgPoly(plan.V.map(v => [v.x, v.y])), fill: '#ffffff', opacity: 0 }, fl).animate([{ opacity: 0 }, { opacity: 0.7, offset: 0.3 }, { opacity: 0 }], { duration: 600, delay: 18 * 45 + 100, fill: 'both' });
        }
        // The boss's movement, counter effects and casing follow the same flight clock.
        // Damage and the combo advance once per contact; the fifth is the K.O.
        const Fi = fight, ko = hits.length && hits[hits.length - 1].done;
        Fi.impactInk.draw(t);
        if (!ko) { const [bx, by] = Fi.bossAt(f); Fi.boss.style.transform = TF(bx, by); }
        Fi.timer.textContent = String(Math.max(0, 99 - Math.floor(t / 400)));
        hits.forEach((h, k) => {
          if (h.done || f < h.f) return;
          h.done = true; W.coins++;
          const n = hits.length, was = 1 - k / n, left = 1 - (k + 1) / n, last = k === n - 1;
          Fi.rFill.animate([{ transform: `scaleX(${was.toFixed(3)})` }, { transform: `scaleX(${left.toFixed(3)})` }], { duration: 120, fill: 'forwards' });
          Fi.rTrail.animate([{ transform: `scaleX(${was.toFixed(3)})` }, { transform: `scaleX(${left.toFixed(3)})` }], { duration: 450, delay: 300, fill: 'forwards' });
          Fi.bFlash.animate([{ opacity: 0.95 }, { opacity: 0 }], { duration: 220 });
          Fi.bIn.animate([{ rotate: '0deg' }, { rotate: `${plan.dir * 18}deg` }, { rotate: `${-plan.dir * 8}deg` }, { rotate: '0deg' }], { duration: 360, composite: 'add' });
          mgSparks(group, ...toStage(h.px, h.py - 8 * s), 30 * s, 0, a => a, rnd, ['#ffffff', '#ffe14a', '#ff9a3a'], 10, 2.4 * s);
          if (Fi.win) Fi.win.animate([{ translate: '0px 0px' }, { translate: `${px(4 * s)}px ${px(-3 * s)}px` }, { translate: `${px(-3 * s)}px ${px(2 * s)}px` }, { translate: '0px 0px' }], { duration: 180 });
          Fi.comboTx.textContent = last ? `${n} HIT COMBO!` : `${k + 1} HIT${k ? 'S' : ''}`;
          Fi.combo.animate([{ opacity: 1, transform: TF(Fi.cAt[0], Fi.cAt[1], 1.4) }, { opacity: 1, transform: TF(Fi.cAt[0], Fi.cAt[1], 1), offset: 0.15 }, { opacity: 1, transform: TF(Fi.cAt[0], Fi.cAt[1], 1), offset: 0.85 }, { opacity: 0, transform: TF(Fi.cAt[0], Fi.cAt[1], 1) }], { duration: last ? 1600 : 900, fill: 'forwards' });
          if (last) {
            Fi.bIn.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.3)', opacity: 1, offset: 0.3 }, { transform: 'scale(2)', opacity: 0 }], { duration: 450, fill: 'forwards' });
            mgSparks(group, ...toStage(h.x, h.y), Fi.bossW * 1.6, 0, a => a, rnd, ['#ff2bd6', '#29ff7a', '#2b6bff', '#ffffff'], 18, 3 * s);
            const cx = Fi.VW / 2, cy = Fi.VH * 0.42;
            Fi.ko.animate([{ opacity: 0, transform: TF(cx, cy, 2.6) }, { opacity: 1, transform: TF(cx, cy, 1), offset: 0.08 }, { opacity: 1, transform: TF(cx, cy, 1.08), offset: 0.12 }, { opacity: 1, transform: TF(cx, cy, 1), offset: 0.16 }, { opacity: 1, transform: TF(cx, cy, 1), offset: 0.85 }, { opacity: 0, transform: TF(cx, cy, 1.3) }], { duration: 2000, fill: 'forwards' });
            if (Fi.win) Fi.win.animate([{ translate: '0px 0px' }, { translate: `${px(9 * s)}px ${px(-6 * s)}px` }, { translate: `${px(-7 * s)}px ${px(5 * s)}px` }, { translate: `${px(4 * s)}px 0px` }, { translate: '0px 0px' }], { duration: 260 });
          }
        });
      }
      raf = requestAnimationFrame(frame);
    })();
    return () => {
      alive = false; cancelAnimationFrame(raf);
      // the flight overlay hides at contact, so the bits and the sparks fade on a layer of their own; the cursor is
      // handed to the landing
      const layer = svgEl('svg', { 'aria-hidden': 'true' });
      layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:6';
      stage.appendChild(layer); layer.appendChild(group);
      above.remove();
      group.animate([{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }], { duration: 1000, fill: 'forwards' }).finished.then(() => layer.remove(), () => layer.remove());
      if (ok) {
        barFill.style.transform = 'scaleX(1)'; pct.textContent = '100%'; title2.textContent = 'Download complete';
        W.cursorAt = [plan.sw.x + 3 * s, plan.sw.y + 3 * s];
        if (pageG) pageG.animate([{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], { duration: 1400, fill: 'forwards' });
      }
      void sc;
      // the desktop stays up for the landing, which takes it over at contact; if no landing does, it fades
      if (fly) {
        mgLand = fly;
        fly.timer = setTimeout(() => {
          if (mgLand !== fly) return;
          mgLand = null;
          mgShowArt(900);
          fly.page.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' }).finished.then(() => { fly.page.remove(); mgDrop(); }, () => { fly.page.remove(); mgDrop(); });
        }, 1500);
      }
    };
  }

  // ---------- landing ----------

  // Megaranger landing: the core casing renders in on the robot, a mint wireframe, then flat polygons that fill in,
  // then a scan line passes down it and the textured part shows; the cursor clicks Save on the HANGAR window and a big
  // pixel floppy spins, writes and says GAME SAVED; an arcade high score table fills in, each member entering their
  // initials as their score counts up, red's taking the perfect bonus from the flight; the screen powers off to a bright dot and the hangar is back.
  const MGL = { wire: 0, wireMs: 900, mesh: 800, meshMs: 1300, scan: 2300, scanMs: 900, glint: 3300, final: 3700, move: 9300, click: 10000, floppy: 10200,
    spinMs: 1100, write: 11300, writeMs: 1300, saved: 12600, savedOut: 13800, board: 14100, rowGap: 650, rowMs: 900, bonus: 18000,
    idle: 19400, off: 20200, art: 20500, black: 20800, blackMs: 700, end: 21600 };
  const MG_SCORES = [48200, 41700, 39900, 36400, 33100];   // red, black, blue, yellow, pink

  function mgLanding({ robot, part: flown }) {
    const L = MGL, E = L.end, anims = [], keep = a => { anims.push(a); return a; };
    const gen = mgGen, mine = fn => () => { if (gen === mgGen) fn(); };
    const tl = (node, pairs) => keep(node.animate(mgKF(E, pairs), { duration: E, easing: 'linear', fill: 'both' }));
    const { bay: owner } = bayBox(robot);
    mgLift(owner, robot);
    const part = robot.querySelector('[data-part-number="18"]') || flown;
    // visibility, not opacity: the install job puts the part's opacity back when it ends, which in the app is at contact
    if (part) part.style.visibility = 'hidden';
    const layer = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, robot);
    const ldefs = svgEl('defs', {}, layer);
    const rnd = mgRandom(1997);
    const m = robot.getScreenCTM ? robot.getScreenCTM() : null;
    const [vw, vh] = mgView();
    const S2 = (x, y) => m ? [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f] : [x, y];
    const fly = mgLand;
    if (fly) { clearTimeout(fly.timer); mgLand = null; }
    if (part) mgAfter(layer, L.scan, mine(() => { part.style.visibility = ''; }));

    // 14. render in, on the robot (robot units): the wireframe draws, flat polygons fill in, and a scan line passes
    //     down taking them away and leaving the textured part
    const coreD = mgPoly(MG_CORE), cid = randomId('mg-core-');
    svgEl('path', { d: coreD }, svgEl('clipPath', { id: cid }, ldefs));
    const wire = svgEl('g', {}, layer);
    let wd = coreD + ' ';
    MG_CORE_BARS.forEach(y => { wd += mgRect(170, y, 60, 6) + ' '; });
    MG_CORE.forEach(([x, y], k) => { if (k % 3 === 0) wd += `M${x} ${y} L200 244 `; });
    svgEl('path', { d: wd, fill: 'none', stroke: MG_MINT, 'stroke-width': 1.4, 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': '1 1' }, wire);
    tl(wire.firstChild, [[0, { strokeDashoffset: 1 }], [L.wire + L.wireMs, { strokeDashoffset: 0 }]]);
    MG_CORE.forEach(([x, y], k) => {
      const d = around(svgEl('path', { d: mgRect(x - 2.5, y - 2.5, 5, 5), fill: MG_MINT_LT }, wire), x, y), t = L.wire + k / MG_CORE.length * L.wireMs;
      tl(d, [[0, { transform: 'scale(0)' }], [t, { transform: 'scale(0)' }], [t + 120, { transform: 'scale(1.6)' }], [t + 220, { transform: 'scale(1)' }]]);
    });
    const mesh = svgEl('g', { 'clip-path': `url(#${cid})` }, layer), cols = 6, rows = 5, x0 = 156, y0 = 202, cw = 88 / cols, ch = 84 / rows;
    const vtx = [];
    for (let j = 0; j <= rows; j++) { vtx.push([]); for (let i = 0; i <= cols; i++) { const edge = i === 0 || j === 0 || i === cols || j === rows; vtx[j].push([x0 + i * cw + (edge ? 0 : (rnd() - 0.5) * cw * 0.6), y0 + j * ch + (edge ? 0 : (rnd() - 0.5) * ch * 0.6)]); } }
    const shades = ['#4f5866', '#6b7583', '#8a94a2', '#a9b2bd', '#c9d0d8', '#e2e7ec'];
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const a = vtx[j][i], b = vtx[j][i + 1], c = vtx[j + 1][i + 1], d = vtx[j + 1][i];
      [[a, b, c], [a, c, d]].forEach((tri, k) => {
        const lightv = clamp(0.5 + (k ? -0.15 : 0.15) + (i - cols / 2) * -0.06 + (rnd() - 0.5) * 0.4, 0, 0.999);
        const el = svgEl('path', { d: mgPoly(tri), fill: shades[Math.floor(lightv * shades.length)], stroke: MG_MINT, 'stroke-width': 0.6 }, mesh);
        const t = L.mesh + rnd() * L.meshMs, ty = (tri[0][1] + tri[1][1] + tri[2][1]) / 3, tg = L.scan + clamp((ty - 204) / 80, 0, 1) * L.scanMs;
        tl(el, [[0, { opacity: 0 }], [t, { opacity: 0, easing: STEP }], [t + 1, { opacity: 1 }], [tg, { opacity: 1, easing: STEP }], [tg + 1, { opacity: 0 }]]);
      });
    }
    tl(wire, [[0, { opacity: 1 }], [L.scan + L.scanMs, { opacity: 1 }], [L.scan + L.scanMs + 300, { opacity: 0 }]]);
    const scan = svgEl('g', { 'clip-path': `url(#${cid})` }, layer), bar = svgEl('g', {}, scan);
    svgEl('path', { d: mgRect(150, -6, 100, 12), fill: mgLinear(ldefs, [[0, MG_MINT, 0], [0.5, MG_MINT_LT, 0.9], [1, MG_MINT, 0]], 0, 0, 0, 1) }, bar);
    svgEl('path', { d: mgRect(150, -1, 100, 2), fill: '#ffffff' }, bar);
    tl(bar, [[0, { transform: 'translateY(204px)', opacity: 0 }], [L.scan - 1, { transform: 'translateY(204px)', opacity: 0 }], [L.scan, { transform: 'translateY(204px)', opacity: 1 }], [L.scan + L.scanMs, { transform: 'translateY(284px)', opacity: 1 }], [L.scan + L.scanMs + 150, { transform: 'translateY(284px)', opacity: 0 }]]);
    const glint = svgEl('path', { d: coreD, fill: 'none', stroke: '#ffffff', 'stroke-width': 3, 'stroke-linejoin': 'round' }, layer);
    tl(glint, [[0, { opacity: 0 }], [L.glint, { opacity: 0 }], [L.glint + 100, { opacity: 1 }], [L.glint + 600, { opacity: 0 }]]);

    // the page: the desktop from the flight (built afresh if it has gone) and the effects in front
    let page = fly ? fly.page : null, pg = fly ? fly.pg : null, W = fly ? fly.W : null;
    // the key has left its socket for the rack: close the hole the page kept round it
    if (pg) pg.uncut();
    const front = m ? mgLayer(null) : null;
    if (m && !page) {
      page = mgLayer(4);
      if (page) ({ pg, W } = mgRebuild(page, vw, vh, keep));
    }
    let stop = null, hangarInk = null;
    if (W && front) {
      const fdefs = svgEl('defs', {}, front), fg = svgEl('g', {}, front), top = svgEl('g', {}, front), s = W.s, sc = W.sc;
      W.cursor.style.visibility = 'hidden';
      const [rcx, rcy] = S2(200, 260), hb = W.hangar ? W.hangar.body : R(rcx - 120, rcy - 200, rcx + 120, rcy + 200);
      // the open desktop beside the HANGAR window, kept off the icon columns down the edges where it has room
      const free0 = mgFree(R(0, 0, vw, W.tbY), W.hangar ? W.hangar.rect : W.bayR);
      const freeIn = R(Math.max(free0.x0, 92 * s), free0.y0, Math.min(free0.x1, vw - 92 * s), free0.y1);
      const free = freeIn.w > 220 * s ? freeIn : free0;
      const saveAt = W.hangar ? W.hangar.saveAt : [hb.x1 - 20, hb.y0 + 10], start = W.cursorAt || S2(200, 244);

      // 14b. the final round, in the HANGAR window: FINAL ROUND crosses the screen, the health bars come up across the
      //      top of the window and a big glitch fighter comes in from the right edge; FIGHT!; it lunges and the robot
      //      blocks, the robot steps in with a punch, then charges and steps in again for the K.O. and PERFECT, before
      //      the save
      {
        const F = L.final, mx = vw / 2, my = vh * 0.42, fsc = clamp(Math.min(vw, vh) / 480, 0.75, 1.8);
        // the robot turns into its own sprite for the round, on the left of the window, and the glitch fighter
        // comes in on the right; both stand about half as tall as the window and fit inside it side by side
        // On a short screen the bottom of the window can sit behind the taskbar.
        const floor = Math.max(hb.y0, Math.min(hb.y1, W.tbY));
        const visibleHeight = floor - hb.y0;
        const gyL = floor - Math.max(3 * s, visibleHeight * 0.05);
        const uL = clamp(Math.min(visibleHeight * 0.52 / 46, hb.w / 72), 2, 14);
        const prx = hb.x0 + hb.w * 0.28, gxL = hb.x0 + hb.w * 0.7, offX = vw + 20 * uL;
        const hit1 = F + 2700, hit2 = F + 3800, back = L.move - 700;
        hangarInk = mgFightInk(fg, hb);
        const guardX = prx + 14*uL;
        const targetX = gxL - 6*uL;
        const jabX = Math.max(prx, targetX - 20*uL);
        const counterX = Math.min(gxL, guardX + 20*uL);
        const big = pin(svgEl('g', {}, fg)), bigIn = svgEl('g', {}, big), bigEv = [[F + 1900, F + 2300, 'punch'], [hit1, hit1 + 300, 'hit'], [hit2, E, 'hit']];
        mgFrames(bigIn, GLITCH, uL).play(tl, mgSeq(F + 200, back, bigEv));
        const bigFl = svgEl('g', { opacity: 0 }, bigIn);
        mgFigure(bigFl, GLITCH, 'hit', uL).style.filter = 'brightness(0) invert(1)';
        tl(big, [[0, { transform: TF(offX, gyL), opacity: 1 }], [F + 200, { transform: TF(offX, gyL), opacity: 1, easing: 'ease-out' }], [F + 700, { transform: TF(gxL, gyL), opacity: 1 }],
          [F + 1780, { transform: TF(gxL, gyL), opacity: 1 }], [F + 1900, { transform: TF(gxL+2*uL, gyL, 1, 6), opacity: 1, easing: 'ease-in' }],
          [F + 2050, { transform: TF(counterX, gyL), opacity: 1 }], [F + 2100, { transform: TF(counterX, gyL), opacity: 1 }], [F + 2300, { transform: TF(gxL, gyL), opacity: 1 }],
          [hit1, { transform: TF(gxL, gyL), opacity: 1, easing: 'ease-out' }], [hit1 + 80, { transform: TF(gxL + 3 * uL, gyL, 1, 6), opacity: 1 }], [hit1 + 320, { transform: TF(gxL, gyL), opacity: 1 }],
          [hit2, { transform: TF(gxL, gyL), opacity: 1, easing: 'ease-out' }], [hit2 + 200, { transform: TF(gxL + 3 * uL, gyL - 3 * uL, 1.3, 14), opacity: 1 }], [hit2 + 360, { transform: TF(gxL + 3 * uL, gyL - 3 * uL, 1.6, 18), opacity: 0 }]]);
        tl(bigFl, [[0, { opacity: 0 }], [hit1, { opacity: 0, easing: STEP }], [hit1 + 1, { opacity: 0.95 }], [hit1 + 160, { opacity: 0 }], [hit2, { opacity: 0, easing: STEP }], [hit2 + 1, { opacity: 0.95 }], [hit2 + 200, { opacity: 0.4 }]]);
        // the health bars, across the top of the window's body
        const hud = svgEl('g', {}, fg), hyL = hb.y0 + 6 * s, hhL = Math.max(5, 7 * s), cxL = (hb.x0 + hb.x1) / 2, gL = 8 * s, aL = [hb.x0 + 6 * s, cxL - gL], aR = [cxL + gL, hb.x1 - 6 * s];
        [aL, aR].forEach(([x0, x1]) => svgEl('path', { d: mgRect(x0 - 1, hyL - 1, x1 - x0 + 2, hhL + 2), fill: '#2a0a0a', stroke: '#000000', 'stroke-width': 1 }, hud));
        svgEl('path', { d: mgRect(aL[0], hyL, aL[1] - aL[0], hhL), fill: '#ffd23a' }, hud);
        const tR = around(svgEl('path', { d: mgRect(aR[0], hyL, aR[1] - aR[0], hhL), fill: '#e23a3a' }, hud), aR[1], 0);
        const fR = around(svgEl('path', { d: mgRect(aR[0], hyL, aR[1] - aR[0], hhL), fill: '#ffd23a' }, hud), aR[1], 0);
        const lab = { stroke: '#000000', 'stroke-width': px(1.6 * s), 'paint-order': 'stroke' }, lfs = clamp(7 * s, 7, 12);
        mgText(hud, aL[0], hyL + hhL + lfs * 0.8, lfs, 'MEGA', '#ffffff', Object.assign({ 'text-anchor': 'start' }, lab));
        mgText(hud, aR[1], hyL + hhL + lfs * 0.8, lfs, 'GLITCH', '#ff9ae6', Object.assign({ 'text-anchor': 'end' }, lab));
        tl(fR, [[0, { transform: 'scaleX(1)' }], [hit1, { transform: 'scaleX(1)' }], [hit1 + 120, { transform: 'scaleX(0.45)' }], [hit2, { transform: 'scaleX(0.45)' }], [hit2 + 120, { transform: 'scaleX(0)' }]]);
        tl(tR, [[0, { transform: 'scaleX(1)' }], [hit1 + 300, { transform: 'scaleX(1)' }], [hit1 + 750, { transform: 'scaleX(0.45)' }], [hit2 + 300, { transform: 'scaleX(0.45)' }], [hit2 + 750, { transform: 'scaleX(0)' }]]);
        tl(hud, [[0, { opacity: 0 }], [F + 300, { opacity: 0, easing: 'steps(3, end)' }], [F + 500, { opacity: 1 }], [L.move - 300, { opacity: 1 }], [L.move, { opacity: 0 }]]);
        // the robot breaks into pixels and its sprite steps out to the left, then the sprite steps back and the robot
        // builds back up before the save; the sprite blocks the lunge, punches, charges and steps in for the K.O.
        const pr = pin(svgEl('g', {}, fg)), coilX = prx-3*uL, swap = [F + 300, F + 700];
        if (robot && robot.animate) keep(robot.animate(mgKF(E, [[0, { opacity: 1 }], [swap[0], { opacity: 1, easing: 'steps(4, end)' }], [swap[1], { opacity: 0 }], [back, { opacity: 0, easing: 'steps(4, end)' }], [back + 400, { opacity: 1 }]]), { duration: E, easing: 'linear', fill: 'none' }));
        mgFrames(pr, MECHA, uL).play(tl, mgSeq(swap[0], back + 400, [[F + 1950, F + 2350, 'block'], [hit1 - 250, hit1 - 100, 'windup'], [hit1 - 100, hit1 + 260, 'punch'], [F + 3100, F + 3650, 'special'], [F + 3650, hit2 + 420, 'punch'], [hit2 + 700, back + 400, 'win']]));
        tl(pr, [[0, { transform: TF(rcx, gyL), opacity: 0 }], [swap[0], { transform: TF(rcx, gyL), opacity: 0, easing: 'steps(4, end)' }], [swap[1], { transform: TF(rcx, gyL), opacity: 1, easing: 'ease-in-out' }], [F + 1100, { transform: TF(prx, gyL), opacity: 1 }],
          [F + 2050, { transform: TF(prx, gyL), opacity: 1 }], [F + 2130, { transform: TF(prx-3*uL, gyL, 1, -6), opacity: 1 }],
          [hit1 - 120, { transform: TF(prx-2*uL, gyL, 1, -3), opacity: 1, easing: 'ease-in' }],
          [hit1, { transform: TF(jabX, gyL), opacity: 1 }], [hit1+65, { transform: TF(jabX, gyL), opacity: 1 }], [hit1 + 280, { transform: TF(prx, gyL), opacity: 1 }],
          [F + 3300, { transform: TF(prx, gyL), opacity: 1 }], [F + 3420, { transform: TF(coilX, gyL), opacity: 1, easing: 'ease-in' }], [hit2, { transform: TF(jabX, gyL), opacity: 1 }], [hit2 + 500, { transform: TF(jabX, gyL), opacity: 1, easing: 'ease-in-out' }],
          [back - 500, { transform: TF(rcx, gyL), opacity: 1 }], [back, { transform: TF(rcx, gyL), opacity: 1, easing: 'steps(4, end)' }], [back + 400, { transform: TF(rcx, gyL), opacity: 0 }]]);
        const gdx = prx + 14 * uL, gdy = gyL - 30 * uL, guard = around(svgEl('path', { d: `M${px(gdx)} ${px(gdy - 14 * uL)} Q${px(gdx + 6 * uL)} ${px(gdy)} ${px(gdx)} ${px(gdy + 14 * uL)}`, fill: 'none', stroke: MG_MINT_LT, 'stroke-width': px(2.4 * uL), 'stroke-linecap': 'round' }, fg), gdx, gdy);
        tl(guard, [[0, { opacity: 0, transform: 'scale(0.6)' }], [F + 1980, { opacity: 0, transform: 'scale(0.6)', easing: 'ease-out' }], [F + 2050, { opacity: 1, transform: 'scale(1.15)' }], [F + 2200, { opacity: 1, transform: 'scale(1)' }], [F + 2350, { opacity: 0, transform: 'scale(1)' }]]);
        const rgx = coilX, rgy = gyL - 24 * uL, ring = around(svgEl('circle', { cx: px(rgx), cy: px(rgy), r: px(26 * uL), fill: 'none', stroke: MG_MINT, 'stroke-width': px(3 * s) }, fg), rgx, rgy);
        tl(ring, [[0, { transform: 'scale(0.2)', opacity: 0 }], [F + 3150, { transform: 'scale(0.2)', opacity: 0, easing: 'ease-out' }], [F + 3200, { transform: 'scale(0.3)', opacity: 1 }], [F + 3600, { transform: 'scale(1.2)', opacity: 0 }]]);
        // A shield compression, a short counter, then a much heavier dash punch.
        // Both finishes land at the boss's near shoulder on every hangar aspect ratio.
        hangarInk.sweep(F+1880, 235, '#e767bd', 2.5*uL, [gxL,gyL-24*uL], [counterX,gyL-31*uL], [guardX,gdy]);
        hangarInk.pulse(F+2040, 340, MG_MINT, guardX,gdy, 5*uL,13*uL);
        hangarInk.sweep(hit1-120, 175, '#ffd278', 3*uL, [prx+5*uL,gdy+4*uL], [jabX+11*uL,gdy], [targetX,gdy]);
        hangarInk.pulse(F+3100, 570, MG_MINT, coilX+12*uL,gdy, 19*uL,14*uL, true);
        hangarInk.sweep(F+3500, 415, '#64edda', 5*uL, [coilX,gdy+8*uL], [jabX+4*uL,gdy], [targetX,gdy]);
        hangarInk.pulse(hit2, 470, '#ff98d9', targetX,gdy, 23*uL,18*uL);
        hangarInk.pulse(hit2+100, 460, MG_MINT_LT, jabX,gyL, 24*uL,4*uL);
        mgSparks(fg, rcx, gyL - 23 * uL, 26 * uL, swap[0], keep, rnd, [MG_MINT_LT, '#ffffff', '#2f56c8', '#d8343a'], 14, 2.4 * s);
        mgSparks(fg, rcx, gyL - 23 * uL, 26 * uL, back, keep, rnd, [MG_MINT_LT, '#ffffff', '#2f56c8', '#d8343a'], 14, 2.4 * s);
        mgSparks(fg, gdx, gdy, 22 * s, F + 2050, keep, rnd, [MG_MINT_LT, '#ffffff'], 8, 2 * s);
        mgSparks(fg, gxL - 8 * uL, gyL - 30 * uL, 34 * s, hit1, keep, rnd, ['#ffffff', '#ffe14a', '#ff9a3a'], 12, 2.6 * s);
        mgSparks(fg, gxL, gyL - 24 * uL, 20 * uL, hit2, keep, rnd, ['#ff2bd6', '#29ff7a', '#2b6bff', '#ffffff'], 20, 3.4 * s);
        // the words over the whole screen
        const bfs = clamp(40 * fsc, 28, 76), banner = pin(svgEl('g', {}, top));
        mgText(banner, 0, 0, bfs, 'FINAL ROUND', '#ffffff', { stroke: MG_IND_DK, 'stroke-width': px(bfs * 0.12), 'paint-order': 'stroke', 'letter-spacing': px(3 * fsc) });
        tl(banner, [[0, { transform: TF(-vw * 0.6, my) }], [F, { transform: TF(-vw * 0.6, my), easing: 'cubic-bezier(.15,.85,.3,1)' }], [F + 300, { transform: TF(mx, my) }], [F + 850, { transform: TF(mx + 14 * fsc, my), easing: 'ease-in' }], [F + 1070, { transform: TF(vw * 1.6, my) }]]);
        const words = (str, fs, fill, stroke, t, t2, extra = {}) => {
          const g = pin(svgEl('g', {}, top));
          mgText(g, 0, 0, fs, str, fill, Object.assign({ stroke, 'stroke-width': px(fs * 0.09), 'paint-order': 'stroke', 'font-style': 'italic' }, extra));
          tl(g, [[0, { transform: TF(mx, my, 2.6), opacity: 0 }], [t, { transform: TF(mx, my, 2.6), opacity: 0, easing: 'ease-in' }], [t + 140, { transform: TF(mx, my, 1), opacity: 1 }], [t + 240, { transform: TF(mx, my, 1.08), opacity: 1 }], [t + 340, { transform: TF(mx, my, 1), opacity: 1 }], [t2, { transform: TF(mx, my, 1), opacity: 1 }], [t2 + 250, { transform: TF(mx, my, 1.3), opacity: 0 }]]);
          return g;
        };
        words('FIGHT!', clamp(72 * fsc, 50, 140), '#ff3a2a', '#ffe14a', F + 1100, F + 1550);
        words('K.O.', clamp(80 * fsc, 54, 150), '#ff3a2a', '#ffe14a', hit2 + 60, hit2 + 1100);
        words('PERFECT', clamp(40 * fsc, 28, 76), '#ffe14a', '#a01010', hit2 + 1300, L.move - 300, { 'font-style': 'normal', 'letter-spacing': px(3 * fsc) });
      }
      
      // 15. save the game: the cursor clicks Save; a big pixel floppy turns over, its shutter slides and the drive
      //     light blinks as it writes, GAME SAVED, and it drops into the Save button
      const cur = pin(svgEl('g', {}, top)), curIn = mgCursor(cur);
      // it waits out on the desktop, off the robot, while the scores come in
      const park = [clamp(free.x1 - 26 * s, 10, vw - 10), clamp(free.y1 - 30 * s, 10, W.tbY - 10)];
      keep(cur.animate(mgCursorFrames(E, [[0, start[0], start[1]], [L.move, start[0], start[1]], [L.click - 150, saveAt[0] + 2 * s, saveAt[1] + 2 * s], [L.click + 400, saveAt[0] + 2 * s, saveAt[1] + 2 * s], [L.board + 400, park[0], park[1]]], [L.click], W.cz), { duration: E, easing: 'linear', fill: 'both' }));
      tl(curIn, [[0, { opacity: 1 }], [L.idle + 300, { opacity: 1 }], [L.idle + 700, { opacity: 0 }]]);
      if (W.hangar) {
        const sv = W.hangar.save;
        around(sv, saveAt[0], saveAt[1]);
        tl(sv, [[0, { transform: 'scale(1)' }], [L.click, { transform: 'scale(1)', easing: STEP }], [L.click + 1, { transform: 'scale(0.9)', easing: STEP }], [L.click + 160, { transform: 'scale(1)' }], [L.savedOut + 380, { transform: 'scale(1)' }], [L.savedOut + 480, { transform: 'scale(1.35)' }], [L.savedOut + 640, { transform: 'scale(1)' }]]);
      }
      // the floppy turns over in the open desktop beside the HANGAR window, so the robot stays in view
      const fsz = clamp(Math.min(free.w, free.h) * 0.42, 60, 200), fcx = (free.x0 + free.x1) / 2, fcy = clamp((free.y0 + free.y1) / 2 - fsz * 0.2, fsz * 0.6, Math.max(fsz * 0.6, W.tbY - fsz));
      const fl = pin(svgEl('g', {}, fg)), flip = svgEl('g', {}, fl), disk = mgFloppy(flip, 0, 0, fsz / 40);
      const light = svgEl('path', { d: mgRect(fsz * 0.36, fsz * 0.28, fsz * 0.08, fsz * 0.08), fill: '#29ff7a', stroke: MG_INK, 'stroke-width': 1 }, flip);
      tl(fl, [[0, { transform: TF(fcx, fcy, 0), opacity: 0 }], [L.floppy, { transform: TF(fcx, fcy, 0), opacity: 1, easing: 'steps(4, end)' }], [L.floppy + 260, { transform: TF(fcx, fcy, 1), opacity: 1 }],
        [L.savedOut, { transform: TF(fcx, fcy, 1), opacity: 1, easing: 'ease-in' }], [L.savedOut + 400, { transform: TF(saveAt[0], saveAt[1], 0.08), opacity: 1 }], [L.savedOut + 420, { transform: TF(saveAt[0], saveAt[1], 0.08), opacity: 0 }]]);
      const ff = [[0, { transform: 'scaleX(1)' }], [L.floppy + 260, { transform: 'scaleX(1)', easing: 'ease-in' }]];
      for (let n = 0; n < 2; n++) { const t = L.floppy + 260 + n * L.spinMs / 2; ff.push([t + L.spinMs / 8, { transform: 'scaleX(0.06)', easing: 'ease-out' }], [t + L.spinMs / 4, { transform: 'scaleX(-1)', easing: 'ease-in' }], [t + L.spinMs * 3 / 8, { transform: 'scaleX(-0.06)', easing: 'ease-out' }], [t + L.spinMs / 2, { transform: 'scaleX(1)' }]); }
      tl(flip, ff);
      const shf = [[0, { transform: 'translateX(0px)' }]];
      for (let t = L.write, n = 0; t < L.write + L.writeMs; t += 260, n++) shf.push([t, { transform: `translateX(${n % 2 ? 0 : -7}px)`, easing: 'ease-in-out' }]);
      shf.push([L.write + L.writeMs, { transform: 'translateX(0px)' }]);
      tl(disk.shutter, shf);
      const lf = [[0, { opacity: 0 }]];
      for (let t = L.write; t < L.write + L.writeMs; t += 90 + Math.floor(rnd() * 90)) lf.push([t, { opacity: rnd() < 0.6 ? 1 : 0.15, easing: STEP }]);
      lf.push([L.write + L.writeMs, { opacity: 0 }]);
      tl(light, lf);
      const blocks = svgEl('g', {}, fl), nb = 12, bwid = fsz * 1.1 / nb;
      for (let k = 0; k < nb; k++) {
        const b = svgEl('path', { d: mgRect(-fsz * 0.55 + k * bwid + 1, fsz * 0.66, bwid - 2, fsz * 0.08), fill: k < 9 ? MG_MINT : MG_MINT_LT }, blocks), t = L.write + (k + 1) / nb * L.writeMs * (0.85 + rnd() * 0.15);
        tl(b, [[0, { opacity: 0 }], [t, { opacity: 0, easing: STEP }], [t + 1, { opacity: 1 }]]);
      }
      tl(blocks, [[0, { opacity: 1 }], [L.saved, { opacity: 1, easing: STEP }], [L.saved + 1, { opacity: 0 }]]);
      const saving = mgText(fl, 0, fsz * 0.86, clamp(fsz * 0.1, 9, 16), 'SAVING', '#ffffff', { stroke: MG_IND_DK, 'stroke-width': px(3 * sc), 'paint-order': 'stroke' });
      tl(saving, [[0, { opacity: 0 }], [L.write, { opacity: 0, easing: STEP }], [L.write + 1, { opacity: 1, easing: STEP }], [L.saved, { opacity: 0 }]]);
      const gs = pin(svgEl('g', {}, fg));
      mgText(gs, 0, 0, clamp(fsz * 0.24, 18, 44), 'GAME SAVED', MG_MINT_LT, { stroke: MG_IND_DK, 'stroke-width': px(5 * sc), 'paint-order': 'stroke', 'letter-spacing': px(2 * sc) });
      tl(gs, [[0, { transform: TF(fcx, fcy + fsz * 0.86, 0.2), opacity: 0 }], [L.saved, { transform: TF(fcx, fcy + fsz * 0.86, 0.2), opacity: 0, easing: 'steps(3, end)' }], [L.saved + 180, { transform: TF(fcx, fcy + fsz * 0.86, 1.15), opacity: 1 }], [L.saved + 300, { transform: TF(fcx, fcy + fsz * 0.86, 1), opacity: 1 }], [L.savedOut + 200, { transform: TF(fcx, fcy + fsz * 0.86, 1), opacity: 1 }], [L.savedOut + 400, { transform: TF(fcx, fcy + fsz * 0.86, 1), opacity: 0 }]]);
      mgSparks(fg, fcx, fcy + fsz * 0.86, 70 * sc, L.saved, keep, rnd, [MG_MINT, '#ffffff', MG_MINT_LT, '#ffe58a'], 14, 2.6 * sc);

      // 16. the high score table: each member's row comes in, their initials ticking through the alphabet and
      //     locking in as their score counts up; red's takes the perfect bonus from the flight
      const pw = Math.min(free.w - 16, 300 * s), ph = Math.min(free.h - 16, 210 * s);
      const bx = clamp((free.x0 + free.x1) / 2 - pw / 2, 4, vw - pw - 4), by = clamp((free.y0 + free.y1) / 2 - ph / 2, 4, Math.max(4, W.tbY - ph - 4));
      const board = svgEl('g', {}, fg);
      svgEl('path', { d: mgRect(bx, by, pw, ph), fill: '#05060f', stroke: MG_MINT, 'stroke-width': px(2 * s) }, board);
      svgEl('path', { d: mgRect(bx + 4 * s, by + 4 * s, pw - 8 * s, ph - 8 * s), fill: 'none', stroke: MG_IND, 'stroke-width': px(1.4 * s) }, board);
      const rowH = (ph - 70 * s) / 6, fsR = clamp(rowH * 0.5, 9, 18 * s);
      const ttl = mgText(board, bx + pw / 2, by + 18 * s, clamp(15 * s, 12, 24), 'HIGH SCORES', '#ffe58a', { 'letter-spacing': px(2 * s) });
      const tf = [[0, { fill: '#ffe58a' }]];
      for (let t = L.board, n = 0; t < L.idle; t += 220, n++) tf.push([t, { fill: ['#ffe58a', MG_MINT, '#ff6ab0', '#9cc4ff'][n % 4], easing: STEP }]);
      tl(ttl, tf);
      [['RANK', 0.14], ['SCORE', 0.5], ['NAME', 0.84]].forEach(([str, u]) => mgText(board, bx + pw * u, by + 38 * s, clamp(9 * s, 8, 14), str, '#9aa0c8'));
      const rowsLive = [];
      ['1ST', '2ND', '3RD', '4TH', '5TH'].forEach((rk, i) => {
        const y = by + 52 * s + (i + 0.5) * rowH, t = L.board + 200 + i * L.rowGap, row = svgEl('g', {}, board), col = i === 1 ? '#d6d9e4' : MG_LIGHT[i];
        mgText(row, bx + pw * 0.14, y, fsR, rk, col);
        const sTx = mgText(row, bx + pw * 0.5, y, fsR, '000000', col), nTx = mgText(row, bx + pw * 0.84, y, fsR, '---', col, { 'letter-spacing': px(1.5 * s) });
        svgEl('path', { d: mgRect(bx + pw * 0.66, y - fsR * 0.45, fsR * 0.9, fsR * 0.9), fill: MG_TEAM[i], stroke: col, 'stroke-width': 1 }, row);
        tl(row, [[0, { opacity: 0 }], [t, { opacity: 0, easing: STEP }], [t + 1, { opacity: 1 }]]);
        rowsLive.push({ sTx, nTx, t, i });
      });
      // a sixth row nobody has claimed: question marks for the score and the name, flickering, its box empty
      {
        const y = by + 52 * s + 5.5 * rowH, t = L.board + 200 + 5 * L.rowGap, row = svgEl('g', {}, board), col = '#5a5e78';
        mgText(row, bx + pw * 0.14, y, fsR, '6TH', col);
        mgText(row, bx + pw * 0.5, y, fsR, '??????', col);
        mgText(row, bx + pw * 0.84, y, fsR, '???', col, { 'letter-spacing': px(1.5 * s) });
        svgEl('path', { d: mgRect(bx + pw * 0.66, y - fsR * 0.45, fsR * 0.9, fsR * 0.9), fill: 'none', stroke: col, 'stroke-width': 1, 'stroke-dasharray': '2 2' }, row);
        const rf = [[0, { opacity: 0 }], [t, { opacity: 0, easing: STEP }]];
        for (let tt = t, n = 0; tt < L.idle; tt += 160 + Math.floor(rnd() * 260), n++) rf.push([tt + 1, { opacity: n % 3 === 1 ? 0.25 : 1, easing: STEP }]);
        tl(row, rf);
      }
      const bonus = (W.coins || 0) * 100, bTx = mgText(board, bx + pw / 2, by + ph - 9 * s, clamp(9 * s, 8, 14), `PERFECT BONUS +${bonus}`, '#ffe58a', { opacity: 0 });
      if (bonus) tl(bTx, [[0, { opacity: 0 }], [L.bonus, { opacity: 0, easing: STEP }], [L.bonus + 1, { opacity: 1, easing: STEP }], [L.bonus + 150, { opacity: 0.2, easing: STEP }], [L.bonus + 300, { opacity: 1 }]]);
      tl(board, [[0, { opacity: 0 }], [L.board, { opacity: 0, easing: 'steps(3, end)' }], [L.board + 200, { opacity: 1 }], [L.idle, { opacity: 1, easing: 'steps(4, end)' }], [L.idle + 400, { opacity: 0 }]]);
      const clock = keep(svgEl('g', {}, layer).animate([{ opacity: 1 }, { opacity: 1 }], { duration: E }));
      const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      stop = mgDrive(board, clock, t => {
        hangarInk?.draw(t);
        rowsLive.forEach(r => {
          if (t < r.t) return;
          const u = clamp((t - r.t) / L.rowMs, 0, 1), base = MG_SCORES[r.i];
          let sc0 = Math.round(base * ease(u) / 100) * 100;
          if (r.i === 0 && bonus && t >= L.bonus) sc0 = base + Math.round(bonus * clamp((t - L.bonus) / 600, 0, 1) / 100) * 100;
          const sv = String(sc0).padStart(6, '0');
          if (r.sTx.textContent !== sv) r.sTx.textContent = sv;
          let nm = '';
          for (let c = 0; c < 3; c++) { const lock = r.t + 250 + c * 220; nm += t >= lock ? MG_INIT[r.i][c] : (t >= r.t + c * 80 ? AZ[Math.floor(t / 45 + c * 7 + r.i * 3) % 26] : '-'); }
          if (r.nTx.textContent !== nm) r.nTx.textContent = nm;
        });
      });

      // 18. the screen powers off: black, the picture squeezes to a bright line and then to a dot, which fades; the
      //     desktop goes and the hangar comes back into the bay as the black lifts
      const off = svgEl('g', {}, top);
      svgEl('path', { d: mgRect(-60, -60, vw + 120, vh + 120), fill: '#000000' }, off);
      tl(off, [[0, { opacity: 0 }], [L.off, { opacity: 0 }], [L.off + 120, { opacity: 1 }], [L.black, { opacity: 1, easing: 'ease-in' }], [L.black + L.blackMs, { opacity: 0 }]]);
      const sq = around(svgEl('path', { d: mgRect(-60, -60, vw + 120, vh + 120), fill: '#eafff6' }, top), vw / 2, vh / 2);
      tl(sq, [[0, { transform: 'scale(1, 1)', opacity: 0 }], [L.off, { transform: 'scale(1, 1)', opacity: 0, easing: STEP }], [L.off + 1, { transform: 'scale(1, 1)', opacity: 0.9, easing: 'ease-in' }], [L.off + 140, { transform: 'scale(1, 0.006)', opacity: 1, easing: 'ease-in' }],
        [L.off + 300, { transform: 'scale(0.004, 0.006)', opacity: 1 }], [L.off + 320, { transform: 'scale(0.004, 0.006)', opacity: 0 }]]);
      const dot = around(svgEl('circle', { cx: px(vw / 2), cy: px(vh / 2), r: px(26 * sc), fill: mgGlow(fdefs, '#ffffff', [[0, 1], [0.25, 0.9], [0.6, 0.3], [1, 0]]) }, top), vw / 2, vh / 2);
      tl(dot, [[0, { transform: 'scale(1)', opacity: 0 }], [L.off + 290, { transform: 'scale(1)', opacity: 0 }], [L.off + 320, { transform: 'scale(1)', opacity: 1, easing: 'ease-in' }], [L.off + 900, { transform: 'scale(0.2)', opacity: 0 }]]);
      tl(page, [[0, { opacity: 1 }], [L.off + 120, { opacity: 1, easing: STEP }], [L.off + 121, { opacity: 0 }]]);
      tl(fg, [[0, { opacity: 1 }], [L.off + 120, { opacity: 1, easing: STEP }], [L.off + 121, { opacity: 0 }]]);
      mgAfter(layer, L.art, mine(() => mgShowArt(0)));
    } else {
      if (page) page.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' });
      mgAfter(layer, L.art, mine(() => mgShowArt(L.end - L.art)));
    }
    const stopNow = () => anims.forEach(a => a.cancel());
    mgStopLanding = stopNow;
    return Promise.allSettled(anims.map(x => x.finished)).then(() => {
      if (mgStopLanding === stopNow) mgStopLanding = null;
      if (stop) stop();
      if (part) part.style.visibility = '';
      layer.remove();
      if (gen === mgGen) mgDrop();
      if (page) page.remove();
      if (front) front.remove();
    });
  }

  // click: boot, the desktop, the robot rendering in, the dial-up, the glitch blocks, the Setup wizard and the team's
  // pop-ups; flight: the download, the network drawing the pixel cursor and the side-scroller; landing: render in, save
  // the game, the high scores and the screen powering off
  themes.megaranger = { charge: mgClick, flight: { duration: MG_FLY.duration, cue: mgCue, route: mgRoute, easing: 'linear', wake: false, trail: mgTrail, land: mgLanding } };
})(typeof window !== 'undefined' ? window : globalThis);
