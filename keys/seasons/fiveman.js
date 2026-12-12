// Fiveman (1990), a new key (Axel, 2026-12-12: 14 of 17 picks). Premise only: siblings who teach at a school and
// defend Earth from an alien empire that conquers planets. Click: the page turns into a chalkboard with the key pinned
// in the middle, a big school bell rings and its sound ripples across the board, the lesson writes itself in chalk
// (lines of writing, diagrams, arrows to the key) while the key's own lines fill in, the folio riffles its pages and
// giant pages sweep across the screen, an alien fleet's shadow crosses the board and the chalk lesson pushes it back,
// then the folio snaps shut in a cloud of coloured chalk dust. Flight: the route is drawn ahead in chalk like an arrow
// on the board, the two shoulder shells fly it as paper planes folded from the lesson's pages, looping once, while
// angle marks, dotted lines and arrows work the flight out like a problem and loose pages flutter in the wake.
// Landing: the bay becomes a classroom (a board, desks in the team's colours, a clock), the shells sit loose while the
// board shows where they go, a classroom globe rises beside the bay and Earth is ringed in the team's colours, the
// folio closes over the bay and opens to show the shoulders fitted, and a giant gold-star stamp gives full marks.
// Registers its theme in SentaiKeyTurnKit.themes; keys/key-turn.js plays it (see docs/DESIGN.md, "Part install").
(function (root) {
  'use strict';
  const { themes, svgEl, randomId, bayBox, pageLayer } = root.SentaiKeyTurnKit;

  const FM_TEAM = ['#e5383b', '#2f7fe0', '#2b2b35', '#ff7ab8', '#f2c230'];   // red, blue, black, pink, yellow
  const FM_EDGE = ['#ffb3a8', '#b8d8ff', '#c4c4d4', '#ffd0e6', '#fff0b0'];   // a light rim, so the black shows on a dark page
  // the team's colours as chalk on a green board (black chalk would vanish on it, so the black member's is silver)
  const FM_CHALK = ['#ff9a92', '#9cc8ff', '#d9dde6', '#ffb8d9', '#ffe89a'];
  const FM_WHITE = '#f4f1e6', FM_GOLD = '#F3CA72', FM_COVER = '#476A99', FM_PAPER = '#f6efdc', FM_RULE = '#9fb8d8';
  const FM_BOARD = '#1f3a2c', FM_WOOD = '#7a5230', FM_INK = '#c8312e', FM_SHIP = '#0b1310', FM_ALIEN = '#8a6cff';
  const FM_FONT = "'Chalkboard SE', Chalkboard, 'Marker Felt', 'Comic Sans MS', 'Segoe Print', cursive";
  const FM_BOOK = [120, 114];                                                // the folio's spine on the key
  const FM_PAGE_R = 'M184 84 Q152 72 122 86 V156 Q152 142 184 154 Z';       // the key's right-hand page

  const px = v => (+v).toFixed(1);
  // turn and scale round the layer's own 0 0, so every transform carries its own translate
  const pin = node => { node.style.transformBox = 'view-box'; node.style.transformOrigin = '0px 0px'; return node; };
  const TF = (x, y, s = 1, r = 0, sy = s) => `translate(${px(x)}px, ${px(y)}px) rotate(${px(r)}deg) scale(${(+s).toFixed(3)}, ${(+sy).toFixed(3)})`;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const deg = r => r * 180 / Math.PI;
  function fmRandom(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  // A soft fill for dust and glows: a radial fade to clear, in place of a blur filter (filters on big or moving
  // shapes made the Maskman page flicker on a phone).
  function fmGlow(defs, colour, stops) {
    const id = randomId('fm-glow-'), g = svgEl('radialGradient', { id }, defs);
    (stops || [[0, 1], [0.45, 0.7], [0.75, 0.25], [1, 0]]).forEach(([off, op]) => svgEl('stop', { offset: off, 'stop-color': colour, 'stop-opacity': op }, g));
    return `url(#${id})`;
  }
  function fmLayer(z) { const p = pageLayer(); if (p && z != null) p.style.zIndex = String(z); return p; }
  const fmView = () => [typeof innerWidth === 'number' ? innerWidth : 800, typeof innerHeight === 'number' ? innerHeight : 600];
  const overlaps = (a, b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;

  // The board page: a layer at z-index 4, above the bench and the bay but under the flying part (its overlay is at 5).
  // Everything on it sits in one group behind a clip path, an outline of the window with holes cut (even-odd) where
  // the key and the bay show through. The board is a dark green with a lighter middle and old eraser smudges.
  function fmPage(page, vw, vh) {
    const defs = svgEl('defs', {}, page), id = randomId('fm-page-'), m = 60;
    const outer = `M${-m} ${-m} H${px(vw + m)} V${px(vh + m)} H${-m} Z`, holes = [];
    const cut = svgEl('path', { d: outer, 'clip-rule': 'evenodd' }, svgEl('clipPath', { id, clipPathUnits: 'userSpaceOnUse' }, defs));
    const back = svgEl('g', { 'clip-path': `url(#${id})` }, page);
    const board = svgEl('g', { opacity: 0 }, back);
    svgEl('rect', { x: -m, y: -m, width: px(vw + 2 * m), height: px(vh + 2 * m), fill: FM_BOARD }, board);
    svgEl('ellipse', { cx: px(vw / 2), cy: px(vh * 0.45), rx: px(vw * 0.7), ry: px(vh * 0.6), fill: fmGlow(defs, '#3d6a50', [[0, 0.55], [0.6, 0.2], [1, 0]]) }, board);
    const rnd = fmRandom(vw * 7 + vh), smudge = svgEl('g', { fill: 'none', stroke: '#d7eadd', 'stroke-linecap': 'round', opacity: 0.05 }, board);
    for (let k = 0; k < 7; k++) {
      const x = rnd() * vw, y = rnd() * vh, w = 60 + rnd() * 180;
      svgEl('path', { d: `M${px(x - w)} ${px(y + 10)} Q${px(x)} ${px(y - 30 - rnd() * 30)} ${px(x + w)} ${px(y + 10)}`, 'stroke-width': px(26 + rnd() * 30) }, smudge);
    }
    const set = () => cut.setAttribute('d', [outer, ...holes.map(h => h.d)].join(' '));
    return { page, defs, back, board, cut(d, tag) { holes.push({ d, tag }); set(); },
      others: tag => holes.filter(h => h.tag !== tag).map(h => h.d), keepOnly(tag) { holes.splice(0, holes.length, ...holes.filter(h => h.tag === tag)); set(); } };
  }
  // the wooden frame round the window's edge and a chalk tray along the bottom with a stick of each colour
  function fmFrame(parent, vw, vh) {
    const g = svgEl('g', {}, parent), fw = clamp(Math.min(vw, vh) * 0.018, 8, 16);
    svgEl('rect', { x: px(fw / 2), y: px(fw / 2), width: px(vw - fw), height: px(vh - fw), fill: 'none', stroke: FM_WOOD, 'stroke-width': px(fw) }, g);
    svgEl('rect', { x: px(fw), y: px(fw), width: px(vw - 2 * fw), height: px(vh - 2 * fw), fill: 'none', stroke: '#4c3119', 'stroke-width': 2 }, g);
    const ty = vh - fw - 10;
    svgEl('rect', { x: px(fw), y: px(ty), width: px(vw - 2 * fw), height: 10, fill: '#6b4627', stroke: '#3e2814', 'stroke-width': 1.5 }, g);
    [FM_WHITE, ...FM_CHALK].forEach((c, k) => svgEl('rect', { x: px(vw * (0.18 + k * 0.1)), y: px(ty - 5), width: 26, height: 6, rx: 3, fill: c, transform: `rotate(${k % 2 ? 4 : -3} ${px(vw * (0.18 + k * 0.1) + 13)} ${px(ty - 2)})` }, g));
    return g;
  }
  const fmMapPath = (d, f) => d.replace(/(-?\d*\.?\d+)[ ,]+(-?\d*\.?\d+)/g, (_, x, y) => f(+x, +y).map(px).join(' '));
  // a hole in the page, there at once; with t, a veil fades from t over ms, so it seems to open (on veilPage when
  // given, a layer of its own above a lifted bay)
  function fmHole(pg, r, keep, t, ms, veilPage, tag) {
    pg.cut(`M${px(r.left)} ${px(r.top)} H${px(r.left + r.width)} V${px(r.top + r.height)} H${px(r.left)} Z`, tag);
    if (t == null) return null;
    const veil = svgEl('rect', { x: px(r.left), y: px(r.top), width: px(r.width), height: px(r.height), fill: FM_BOARD, opacity: 0.95 }, veilPage || pg.page);
    return keep(veil.animate([{ opacity: 0.95 }, { opacity: 0 }], { duration: ms, delay: t, fill: 'both' }));
  }
  // While the flight and the landing run, the bay is lifted above the board page (z-index 5 against the page's 4),
  // so the robot never shows only through a hole in the page (it blinked on a phone when it did, on Maskman). Put
  // back when the landing ends, or after a minute.
  let fmLifted = null;
  function fmLift(bay) {
    if (!bay || !bay.style) return;
    if (!fmLifted || fmLifted.bay !== bay) {
      fmDrop();
      fmLifted = { bay, position: bay.style.position, zIndex: bay.style.zIndex };
      bay.style.position = 'relative'; bay.style.zIndex = '5';
    }
    clearTimeout(fmLifted.timer);
    fmLifted.timer = setTimeout(fmDrop, 60000);
  }
  function fmDrop() {
    const l = fmLifted;
    if (!l) return;
    fmLifted = null; clearTimeout(l.timer);
    l.bay.style.position = l.position; l.bay.style.zIndex = l.zIndex;
  }
  function fmShake(nodes, t, ms, amp, keep) {
    const rnd = fmRandom(53), frames = [];
    for (let n = 0; n <= 12; n++) {
      const a = amp * (1 - n / 12);
      frames.push({ transform: n === 12 ? 'translate(0px, 0px)' : `translate(${px((rnd() * 2 - 1) * a)}px, ${px((rnd() * 2 - 1) * a)}px)` });
    }
    nodes.filter(Boolean).forEach(node => keep(node.animate(frames, { duration: ms, delay: t, easing: 'linear' })));
  }

  // A chalk stroke that writes itself from t over ms: the colour, with a thin lighter core a hair off it for the grain.
  function fmChalk(parent, d, colour, w, t, ms, keep, op = 0.88) {
    const g = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, parent);
    [[colour, w, op, ''], [FM_WHITE, w * 0.4, 0.45, 'translate(0.6 -0.5)']].forEach(([stroke, sw, o, tr]) => {
      const p = svgEl('path', { d, stroke, 'stroke-width': px(sw), opacity: o, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, g);
      if (tr) p.setAttribute('transform', tr);
      keep(p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: Math.max(60, ms), delay: Math.max(0, t), easing: 'cubic-bezier(.35,.1,.45,1)', fill: 'both' }));
    });
    return g;
  }
  // a dotted chalk line, fading in from t
  function fmDots(parent, d, colour, w, t, keep, op = 0.8) {
    const p = svgEl('path', { d, fill: 'none', stroke: colour, 'stroke-width': px(w), 'stroke-linecap': 'round', 'stroke-dasharray': `${px(w * 0.2)} ${px(w * 3.2)}`, opacity: 0 }, parent);
    keep(p.animate([{ opacity: 0 }, { opacity: op }], { duration: 420, delay: Math.max(0, t), easing: 'ease-out', fill: 'both' }));
    return p;
  }
  // chalk letters (a label in a diagram), fading in with a small push as if written
  function fmLabel(parent, x, y, text, size, colour, t, keep) {
    const n = pin(svgEl('text', { x: 0, y: 0, 'font-family': FM_FONT, 'font-size': px(size), 'font-weight': 600, fill: colour, 'text-anchor': 'middle', 'dominant-baseline': 'middle', opacity: 0 }, parent));
    n.textContent = text;
    keep(n.animate([{ transform: TF(x - size * 0.2, y, 0.9), opacity: 0 }, { transform: TF(x, y, 1), opacity: 0.9 }], { duration: 380, delay: Math.max(0, t), easing: 'ease-out', fill: 'both' }));
    return n;
  }
  // A line of handwriting from x0 along the baseline y0, about len long and h tall: a run of loops like joined-up
  // letters (a prolate cycloid, with a tall letter now and then), broken into words.
  function fmScrawl(x0, y0, len, h, rnd) {
    let d = '', x = x0;
    while (x < x0 + len - h) {
      const word = Math.min(x0 + len - x, h * (2.2 + rnd() * 4.5)), n = Math.max(2, Math.round(word / (h * 0.62))), a = word / (n * Math.PI * 2);
      for (let L = 0; L < n; L++) {
        const amp = rnd() < 0.18 ? h * (0.85 + rnd() * 0.3) : h * (0.3 + rnd() * 0.22), b = a * (1.2 + rnd() * 0.5);
        for (let j = L ? 1 : 0; j <= 8; j++) {
          const t = (L + j / 8) * Math.PI * 2, X = x + a * t - b * Math.sin(t), Y = y0 - amp * (1 - Math.cos(t)) * 0.5 + (rnd() - 0.5) * h * 0.04;
          d += (d && (L || j) ? ' L' : (d ? ' M' : 'M')) + px(X) + ' ' + px(Y);
        }
      }
      x += word + h * (0.7 + rnd() * 0.5);
    }
    return d;
  }
  // a curved chalk arrow from a to b, its head at b
  function fmArrow(a, b, bend) {
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1;
    const cx = mx - dy / L * bend, cy = my + dx / L * bend, h = Math.atan2(b.y - cy, b.x - cx), s = clamp(L * 0.12, 8, 18);
    return `M${px(a.x)} ${px(a.y)} Q${px(cx)} ${px(cy)} ${px(b.x)} ${px(b.y)} M${px(b.x - Math.cos(h - 0.45) * s)} ${px(b.y - Math.sin(h - 0.45) * s)} L${px(b.x)} ${px(b.y)} L${px(b.x - Math.cos(h + 0.45) * s)} ${px(b.y - Math.sin(h + 0.45) * s)}`;
  }
  // a five-point star round 0 0
  function fmStar(r, inner = 0.42) {
    let d = '';
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * inner : r; d += (k ? ' L' : 'M') + px(Math.cos(a) * rr) + ' ' + px(Math.sin(a) * rr); }
    return d + ' Z';
  }
  // A diagram on the board in a box of size D round c: a circle with its radius, a right triangle with its angle, a
  // curve on axes, or a sum, each written in chalk from t, with its labels.
  function fmDiagram(parent, kind, c, D, t, keep, rnd) {
    const g = svgEl('g', {}, parent), w = clamp(D * 0.018, 2, 3.4), s = D / 2, fs = clamp(D * 0.13, 12, 26);
    if (kind === 0) {
      const r = s * 0.72;
      fmChalk(g, `M${px(c.x + r)} ${px(c.y)} A${px(r)} ${px(r)} 0 1 1 ${px(c.x + r - 0.01)} ${px(c.y - 0.5)}`, FM_WHITE, w, t, 900, keep);
      fmChalk(g, `M${px(c.x)} ${px(c.y)} L${px(c.x + r * 0.7)} ${px(c.y - r * 0.7)}`, FM_CHALK[4], w, t + 950, 300, keep);
      fmChalk(g, `M${px(c.x - 2)} ${px(c.y)} L${px(c.x + 2)} ${px(c.y)}`, FM_WHITE, w * 2, t + 900, 60, keep);
      fmLabel(g, c.x + r * 0.2, c.y - r * 0.5, 'r', fs, FM_CHALK[4], t + 1300, keep);
      fmLabel(g, c.x, c.y + r + fs * 0.9, 'A = πr²', fs * 0.85, FM_WHITE, t + 1500, keep);
    } else if (kind === 1) {
      const a = { x: c.x - s * 0.75, y: c.y + s * 0.5 }, b = { x: c.x + s * 0.75, y: c.y + s * 0.5 }, top = { x: c.x + s * 0.75, y: c.y - s * 0.55 };
      fmChalk(g, `M${px(a.x)} ${px(a.y)} L${px(b.x)} ${px(b.y)} L${px(top.x)} ${px(top.y)} Z`, FM_WHITE, w, t, 1000, keep);
      const q = s * 0.14;
      fmChalk(g, `M${px(b.x - q)} ${px(b.y)} V${px(b.y - q)} H${px(b.x)}`, FM_WHITE, w * 0.8, t + 1000, 200, keep);
      const ar = s * 0.42, ang = Math.atan2(top.y - a.y, top.x - a.x);
      fmChalk(g, `M${px(a.x + ar)} ${px(a.y)} A${px(ar)} ${px(ar)} 0 0 0 ${px(a.x + Math.cos(ang) * ar)} ${px(a.y + Math.sin(ang) * ar)}`, FM_CHALK[0], w, t + 1150, 300, keep);
      fmLabel(g, a.x + ar * 1.35, a.y - ar * 0.3, 'θ', fs, FM_CHALK[0], t + 1450, keep);
      fmLabel(g, c.x, a.y + fs * 0.9, 'a² + b² = c²', fs * 0.8, FM_WHITE, t + 1600, keep);
    } else if (kind === 2) {
      const ox = c.x - s * 0.8, oy = c.y + s * 0.6;
      fmChalk(g, fmArrow({ x: ox, y: oy }, { x: c.x + s * 0.85, y: oy }, 0) + ' ' + fmArrow({ x: ox, y: oy }, { x: ox, y: c.y - s * 0.8 }, 0), FM_WHITE, w, t, 700, keep);
      let d = '';
      for (let k = 0; k <= 20; k++) { const u = k / 20, x = ox + s * 0.15 + u * s * 1.45, y = oy - s * 1.25 * (1 - Math.pow(2 * u - 1, 2)); d += (k ? ' L' : 'M') + px(x) + ' ' + px(y); }
      fmChalk(g, d, FM_CHALK[1], w, t + 750, 800, keep);
      const peak = { x: ox + s * 0.875, y: oy - s * 1.25 };
      fmDots(g, `M${px(peak.x)} ${px(peak.y)} V${px(oy)}`, FM_WHITE, w * 0.7, t + 1550, keep);
      fmLabel(g, peak.x + fs * 0.9, peak.y - fs * 0.2, 'y', fs, FM_CHALK[1], t + 1650, keep);
    } else {
      const lines = [['2x + 3 = 25', FM_WHITE], ['x = 11', FM_CHALK[3]]];
      lines.forEach(([txt, col], k) => fmLabel(g, c.x, c.y - s * 0.25 + k * fs * 1.6, txt, fs * (k ? 1.3 : 1), col, t + k * 700, keep));
      const bw = fs * 3.4, bh = fs * 1.7, by = c.y - s * 0.25 + fs * 1.6;
      fmChalk(g, `M${px(c.x - bw / 2)} ${px(by - bh / 2)} H${px(c.x + bw / 2)} V${px(by + bh / 2)} H${px(c.x - bw / 2)} Z`, FM_CHALK[3], w, t + 1100, 600, keep);
      fmChalk(g, `M${px(c.x - bw * 0.7)} ${px(by + bh * 0.9)} Q${px(c.x)} ${px(by + bh * 1.2 + rnd() * 4)} ${px(c.x + bw * 0.7)} ${px(by + bh * 0.8)}`, FM_WHITE, w * 0.8, t + 1700, 400, keep);
    }
    return g;
  }

  // Click timetable (ms): the board and its frame, the bell and its rings, the lesson writing itself (lines, diagrams,
  // arrows to the key) while the key's lines fill in and its marks take the team's colours, a gust that riffles the
  // folio and sweeps giant pages across the screen, the fleet's shadow and the push back, the snap and the chalk dust,
  // then everything but the board and a ghost of the lesson clears for the flight.
  const FMC = { boardMs: 700, frame: 200, bell: 350, ring: 900, swing: 330, swings: 6, bellOut: 3000, write: 1300, writeEnd: 5200,
    diagrams: 1900, arrows: 4700, keyLines: [1700, 2150, 2550, 3050, 3400, 3900], marks: [1950, 2500, 2950, 3550, 4150],
    gust: 5300, riffle: 5450, sheets: 5500, shadow: 6900, ships: 7000, push: 8250, retreat: 8900, snap: 9700, dust: 9760,
    reopen: 10350, clear: 10500, clearMs: 1000 };
  // the board and the faded lesson the click leaves up for the flight
  let fmHeld = null;
  function fmDropHeld() { if (!fmHeld) return; clearTimeout(fmHeld.timer); fmHeld.page.remove(); fmHeld = null; }

  async function lessonClick({ rotor, face, layer }) {
    fmDropHeld();
    const emblem = layer(face, 'emblem');
    if (!emblem) return;
    const C = FMC, E = C.clear + C.clearMs, anims = [];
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
    const [kx, ky] = toScreen(...FM_BOOK);
    const [vw, vh] = fmView();
    const reach = Math.hypot(Math.max(kx, vw - kx), Math.max(ky, vh - ky)) + 24;
    const sc = clamp(Math.min(vw, vh) / 480, 0.75, 1.7);
    const backPage = fmLayer(4), front = fmLayer(null);
    let held = null;
    try {
      // On the key: its six lines write themselves in chalk, and each mark takes its member's colour as that colour
      // of chalk starts writing on the board (a dot over the mark, gone by the end, so nothing snaps as it locks in).
      keyLines.forEach((line, k) => {
        const L = +line.dataset.len || 60, t = C.keyLines[k % C.keyLines.length];
        keep(line.animate([{ strokeDashoffset: L }, { strokeDashoffset: L, offset: o(t) }, { strokeDashoffset: 0, offset: o(t + 420) }, { strokeDashoffset: 0 }], { duration: E, easing: 'ease-out', fill: 'both' }));
      });
      marks.forEach((mark, i) => {
        const lit = C.marks[i % C.marks.length];
        const mx = +mark.getAttribute('cx') || 120, my = +mark.getAttribute('cy') || 180, mr = +mark.getAttribute('r') || 8;
        const dot = at(svgEl('circle', { cx: mx, cy: my, r: mr, fill: FM_TEAM[i % 5], stroke: FM_EDGE[i % 5], 'stroke-width': 1.6, opacity: 0 }, overlay), mx, my);
        keep(dot.animate([{ opacity: 0 }, { opacity: 0, offset: o(lit) }, { opacity: 1, offset: o(lit + 120) }, { opacity: 1, offset: o(C.clear) }, { opacity: 0 }], { duration: E, easing: 'ease-in-out', fill: 'both' }));
        [mark, dot].forEach(n => { at(n, mx, my); keep(n.animate([{ transform: 'scale(1.7)' }, { transform: 'scale(1)' }], { duration: 480, delay: lit, easing: 'ease-out' })); });
      });
      // the gust riffles the folio: page after page flips over the spine, quick and uneven
      const riffle = svgEl('g', {}, overlay), rr = fmRandom(17);
      for (let k = 0, t = C.riffle; k < 9; k++) {
        const pg = at(svgEl('g', { opacity: 0 }, riffle), FM_BOOK[0], FM_BOOK[1]);
        svgEl('path', { d: FM_PAGE_R, fill: FM_PAPER, stroke: '#b7a77f', 'stroke-width': 1.2 }, pg);
        [100, 114, 128].forEach(y => svgEl('path', { d: `M132 ${y} Q152 ${y - 8} 174 ${y - 2}`, stroke: FM_RULE, 'stroke-width': 1.2, fill: 'none' }, pg));
        const ms = 170 + rr() * 110;
        keep(pg.animate([{ transform: 'scale(1, 1)', opacity: 1 }, { transform: 'scale(0.04, 1.04)', opacity: 1, offset: 0.5 }, { transform: 'scale(-1, 1)', opacity: 1, offset: 0.98 }, { transform: 'scale(-1, 1)', opacity: 0 }],
          { duration: ms, delay: t, easing: 'ease-in-out', fill: 'forwards' }));
        t += ms * (0.45 + rr() * 0.5);
      }
      // the folio snaps shut (both pages fold to the spine) with the chalk dust, and opens again as the click clears
      [emblem, linesLayer].filter(Boolean).forEach(n => {
        at(n, FM_BOOK[0], FM_BOOK[1]);
        keep(n.animate([{ transform: 'scale(1, 1)' }, { transform: 'scale(1, 1)', offset: o(C.snap) }, { transform: 'scale(0.05, 1.04)', offset: o(C.snap + 140) },
          { transform: 'scale(0.05, 1.04)', offset: o(C.reopen) }, { transform: 'scale(1.06, 1)', offset: o(C.reopen + 300) }, { transform: 'scale(1, 1)', offset: o(C.reopen + 450) }, { transform: 'scale(1, 1)' }],
        { duration: E, easing: 'ease-in-out', fill: 'both' }));
      });

      if (backPage && front) {
        const pg = fmPage(backPage, vw, vh);
        const frame = layer(face, 'frame'), frameD = frame && frame.getAttribute && frame.getAttribute('d');
        if (frameD) pg.cut(fmMapPath(frameD, (x, y) => toScreen(x, y)));
        const fdefs = svgEl('defs', {}, front), fg = svgEl('g', {}, front);
        // 1. the page turns into a chalkboard: green slate, a wooden frame round the window and a tray of chalk
        keep(pg.board.animate([{ opacity: 0 }, { opacity: 0.97 }], { duration: C.boardMs, easing: 'ease-in', fill: 'forwards' }));
        const woodFrame = fmFrame(pg.back, vw, vh);
        keep(woodFrame.animate([{ opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 1 }], { duration: 900, delay: C.frame, fill: 'both' }));
        // the key pinned in the middle: a chalk ring round it and two strips of tape across its corners
        const [fx0, fy0] = toScreen(2, 2), [fx1, fy1] = toScreen(238, 262), pinR = Math.max(fx1 - fx0, fy1 - fy0) * 0.62;
        fmChalk(pg.back, `M${px(kx + pinR)} ${px(ky)} A${px(pinR)} ${px(pinR * 0.92)} 0 1 1 ${px(kx + pinR - 1)} ${px(ky - 6)}`, FM_WHITE, 3, 700, 700, keep, 0.5);
        [[fx0, fy0, -38], [fx1, fy0, 38]].forEach(([x, y, r]) => {
          const tape = pin(svgEl('rect', { x: -22, y: -7, width: 44, height: 14, fill: '#efe6c8', opacity: 0, stroke: '#cbbd94', 'stroke-width': 1 }, fg));
          keep(tape.animate([{ transform: TF(x, y, 1.4, r), opacity: 0 }, { transform: TF(x, y, 1, r), opacity: 0.85, offset: 0.4 }, { transform: TF(x, y, 1, r), opacity: 0.85, offset: 0.9 }, { transform: TF(x, y, 1, r), opacity: 0 }],
            { duration: C.clear - 500, delay: 500, easing: 'ease-out', fill: 'both' }));
        });

        // 2. the lesson writes itself: diagrams in the free corners, lines of writing round them and the key, then a
        //    chalk arrow from each diagram to the key
        const rnd = fmRandom(1990), keyR = { l: fx0 - 24, t: fy0 - 24, r: fx1 + 24, b: fy1 + 24 };
        const bs = clamp(Math.min(vw, vh) * 0.15, 56, 120), bellR = { l: vw / 2 - bs, t: 0, r: vw / 2 + bs, b: bs * 2.2 };
        const reserved = [keyR, bellR], chalk = svgEl('g', {}, pg.back);
        const D = clamp(Math.min(vw, vh) * 0.26, 96, 220), diagrams = [];
        [[0.2, 0.24], [0.8, 0.26], [0.22, 0.76], [0.8, 0.74], [0.5, 0.86], [0.12, 0.5], [0.88, 0.5]].forEach(([u, v]) => {
          if (diagrams.length >= 4) return;
          const c = { x: vw * u, y: vh * v }, r = { l: c.x - D * 0.6, t: c.y - D * 0.6, r: c.x + D * 0.6, b: c.y + D * 0.75 };
          if (r.l < 12 || r.r > vw - 12 || r.t < 12 || r.b > vh - 20 || reserved.some(q => overlaps(q, r))) return;
          reserved.push(r); diagrams.push({ c, r });
        });
        diagrams.forEach((dg, k) => fmDiagram(chalk, k, dg.c, D, C.diagrams + k * 650 + rnd() * 200, keep, rnd));
        const lh = clamp(Math.min(vw, vh) * 0.026, 9, 17), rows = [];
        for (let y = lh * 3.2; y < vh - lh * 2.6; y += lh * 2.3) rows.push(y);
        const lines = [];
        rows.forEach(y => {
          // the stretches of this row clear of the key, the bell and the diagrams
          let spans = [[24, vw - 24]];
          reserved.forEach(q => {
            if (y < q.t - lh * 0.4 || y - lh > q.b) return;
            spans = spans.flatMap(([a, b]) => [[a, Math.min(b, q.l - 10)], [Math.max(a, q.r + 10), b]]).filter(([a, b]) => b - a > lh * 5);
          });
          spans.forEach(([a, b]) => {
            if (rnd() < 0.3) return;
            const len = (b - a) * (0.45 + rnd() * 0.45), x = a + rnd() * (b - a - len);
            lines.push({ x, y, len });
          });
        });
        const span = C.writeEnd - C.write, cols = [FM_WHITE, FM_WHITE, ...FM_CHALK];
        lines.forEach((ln, k) => {
          const t = C.write + (k / Math.max(1, lines.length)) * span * 0.85 + rnd() * 260, ms = 250 + ln.len / Math.max(200, vw) * 1100;
          fmChalk(chalk, fmScrawl(ln.x, ln.y, ln.len, lh, rnd), cols[Math.floor(rnd() * cols.length)], clamp(lh * 0.16, 1.4, 2.6), t, ms, keep, 0.75);
          if (rnd() < 0.12) fmChalk(chalk, `M${px(ln.x)} ${px(ln.y + lh * 0.45)} Q${px(ln.x + ln.len / 2)} ${px(ln.y + lh * 0.65)} ${px(ln.x + ln.len)} ${px(ln.y + lh * 0.4)}`, FM_CHALK[4], 1.6, t + ms + 80, 260, keep, 0.7);
        });
        const keyReach = Math.max(keyR.r - keyR.l, keyR.b - keyR.t) * 0.42 + 14;
        diagrams.forEach((dg, k) => {
          const dx = kx - dg.c.x, dy = ky - dg.c.y, L = Math.hypot(dx, dy) || 1, a = { x: dg.c.x + dx / L * D * 0.5, y: dg.c.y + dy / L * D * 0.5 };
          const b = { x: kx - dx / L * keyReach, y: ky - dy / L * keyReach };
          if (Math.hypot(b.x - a.x, b.y - a.y) > 30) fmChalk(chalk, fmArrow(a, b, (k % 2 ? 1 : -1) * L * 0.12), FM_CHALK[k % 5], clamp(D * 0.02, 2, 3.2), C.arrows + k * 220, 420, keep);
        });

        // 3. the school bell drops in at the top and rings, its sound rippling across the board at every swing
        const bellG = pin(svgEl('g', {}, fg)), bell = pin(svgEl('g', {}, bellG));
        const brass = randomId('fm-brass-'), bg = svgEl('linearGradient', { id: brass, x1: 0, y1: 0, x2: 1, y2: 0 }, fdefs);
        [[0, '#a8761f'], [0.35, '#f6d77a'], [0.6, '#e0b04a'], [1, '#8a5f16']].forEach(([off, c]) => svgEl('stop', { offset: off, 'stop-color': c }, bg));
        svgEl('rect', { x: -bs * 0.08, y: -bs * 0.25, width: bs * 0.16, height: bs * 0.28, fill: '#5b4a35' }, bell);
        svgEl('circle', { cx: 0, cy: bs * 0.62, r: bs * 0.1, fill: '#6b5226' }, bell);
        svgEl('path', { d: `M${px(-bs * 0.52)} ${px(bs * 0.56)} Q${px(-bs * 0.46)} ${px(bs * 0.1)} ${px(-bs * 0.3)} ${px(-bs * 0.02)} Q0 ${px(-bs * 0.12)} ${px(bs * 0.3)} ${px(-bs * 0.02)} Q${px(bs * 0.46)} ${px(bs * 0.1)} ${px(bs * 0.52)} ${px(bs * 0.56)} Z`,
          fill: `url(#${brass})`, stroke: '#6b4a12', 'stroke-width': 2 }, bell);
        svgEl('rect', { x: -bs * 0.6, y: bs * 0.52, width: bs * 1.2, height: bs * 0.1, rx: bs * 0.05, fill: '#c9962f', stroke: '#6b4a12', 'stroke-width': 1.5 }, bell);
        svgEl('path', { d: `M${px(-bs * 0.24)} ${px(bs * 0.08)} Q${px(-bs * 0.3)} ${px(bs * 0.3)} ${px(-bs * 0.34)} ${px(bs * 0.48)}`, stroke: '#fff4c8', 'stroke-width': px(bs * 0.05), fill: 'none', 'stroke-linecap': 'round', opacity: 0.6 }, bell);
        svgEl('rect', { x: -bs * 0.8, y: -bs * 0.32, width: bs * 1.6, height: bs * 0.1, rx: bs * 0.04, fill: '#4c3119' }, bellG);
        const bx = vw / 2, by = bs * 0.42;
        keep(bellG.animate([{ transform: TF(bx, -bs * 1.4) }, { transform: TF(bx, by + 8), offset: 0.75 }, { transform: TF(bx, by) }], { duration: 520, delay: C.bell, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'both' }));
        keep(bellG.animate([{ transform: TF(bx, by) }, { transform: TF(bx, -bs * 1.6) }], { duration: 450, delay: C.bellOut, easing: 'ease-in', fill: 'forwards' }));
        const sw = [{ transform: 'rotate(0deg)', offset: 0 }];
        for (let k = 0; k < C.swings; k++) sw.push({ transform: `rotate(${k % 2 ? -26 : 26}deg)`, offset: (k + 0.5) / (C.swings + 1) });
        sw.push({ transform: 'rotate(0deg)', offset: 1 });
        keep(bell.animate(sw, { duration: C.swing * (C.swings + 1), delay: C.ring, easing: 'ease-in-out', fill: 'both' }));
        for (let k = 0; k < C.swings; k++) {
          const t = C.ring + C.swing * (k + 0.5);
          [0, 1].forEach(j => {
            const wave = pin(svgEl('circle', { r: 100, fill: 'none', stroke: '#fff4cf', 'stroke-width': 3, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, fg));
            fg.insertBefore(wave, fg.firstChild);
            keep(wave.animate([{ transform: TF(bx, by + bs * 0.5, 0.3), opacity: 0.7 }, { transform: TF(bx, by + bs * 0.5, reach / 100 * (0.8 + j * 0.25)), opacity: 0 }],
              { duration: 1300, delay: t + j * 110, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' }));
          });
        }

        // 4. a gust: wind streaks across the board, and giant pages sweep across the screen, flipping as they go
        const gust = svgEl('g', { stroke: FM_WHITE, 'stroke-linecap': 'round', fill: 'none' }, fg);
        for (let k = 0; k < 7; k++) {
          const y = vh * (0.12 + rnd() * 0.76), len = vw * (0.2 + rnd() * 0.25);
          const s = svgEl('path', { d: `M${px(-len)} ${px(y)} Q${px(-len / 2)} ${px(y - 14)} 0 ${px(y)}`, 'stroke-width': px(1.5 + rnd() * 2), opacity: 0 }, gust);
          keep(s.animate([{ transform: 'translateX(0px)', opacity: 0 }, { opacity: 0.5, offset: 0.3 }, { transform: `translateX(${px(vw + len * 2)}px)`, opacity: 0 }],
            { duration: 900 + rnd() * 400, delay: C.gust + k * 120, easing: 'ease-in', fill: 'both' }));
        }
        const SW = clamp(vw * 0.3, 130, 400), SH = SW * 1.3;
        for (let k = 0; k < 6; k++) {
          const sheet = pin(svgEl('g', { opacity: 0 }, fg)), inner = svgEl('g', {}, sheet);
          svgEl('rect', { x: -SW / 2, y: -SH / 2, width: SW, height: SH, fill: FM_PAPER, stroke: '#c9bfa5', 'stroke-width': 1.5 }, inner);
          for (let y = -SH / 2 + SH * 0.12; y < SH / 2 - 8; y += SH * 0.065) svgEl('path', { d: `M${px(-SW / 2 + 6)} ${px(y)} H${px(SW / 2 - 6)}`, stroke: FM_RULE, 'stroke-width': 1 }, inner);
          svgEl('path', { d: `M${px(-SW / 2 + SW * 0.16)} ${px(-SH / 2)} V${px(SH / 2)}`, stroke: '#e58a8a', 'stroke-width': 1.4 }, inner);
          for (let j = 0; j < 4; j++) svgEl('path', { d: fmScrawl(-SW / 2 + SW * 0.22, -SH / 2 + SH * (0.18 + j * 0.13), SW * (0.45 + rnd() * 0.25), SH * 0.035, rnd), stroke: '#3c4a66', 'stroke-width': 1.3, fill: 'none', opacity: 0.7 }, inner);
          const y0 = vh * (0.1 + rnd() * 0.8), y1 = y0 + (rnd() - 0.5) * vh * 0.5, t = C.sheets + k * 230 + rnd() * 120, ms = 1300 + rnd() * 500, spin = (rnd() - 0.5) * 120;
          const frames = [];
          for (let n = 0; n <= 10; n++) {
            const u = n / 10, x = -SW + (vw + SW * 2) * u, y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI * 2) * 30;
            frames.push({ transform: `${TF(x, y, 1, spin * u - 20)} scale(${Math.cos(u * Math.PI * 3).toFixed(3)}, 1)`, opacity: 0.96, offset: u });
          }
          keep(sheet.animate(frames, { duration: ms, delay: t, easing: 'linear', fill: 'none' }));
        }

        // 5. the invaders: a shadow comes down over the board and the fleet slides in under it; the chalk dims under
        //    it, then flares, and five bolts of coloured chalk fly from the key to the ships, which flash and pull back
        //    off the top with their shadow
        const shadowId = randomId('fm-shadow-'), sgr = svgEl('linearGradient', { id: shadowId, x1: 0, y1: 0, x2: 0, y2: 1 }, fdefs);
        [[0, 0.82], [0.55, 0.5], [1, 0]].forEach(([off, op]) => svgEl('stop', { offset: off, 'stop-color': '#050a08', 'stop-opacity': op }, sgr));
        const shadow = svgEl('rect', { x: -40, y: 0, width: vw + 80, height: px(vh * 0.75), fill: `url(#${shadowId})`, opacity: 0 }, fg);
        keep(shadow.animate([{ transform: `translateY(${px(-vh * 0.75)}px)`, opacity: 1 }, { transform: 'translateY(0px)', opacity: 1, offset: (C.ships + 900 - C.shadow) / (C.retreat + 800 - C.shadow) },
          { transform: 'translateY(0px)', opacity: 1, offset: 0.62 }, { transform: `translateY(${px(-vh * 0.8)}px)`, opacity: 0.6 }],
        { duration: C.retreat + 800 - C.shadow, delay: C.shadow, easing: 'ease-in-out', fill: 'both' }));
        keep(chalk.animate([{ opacity: 1 }, { opacity: 1, offset: o(C.shadow + 200) }, { opacity: 0.32, offset: o(C.ships + 900) }, { opacity: 0.32, offset: o(C.push - 100) },
          { opacity: 1, offset: o(C.push + 150) }, { opacity: 1, offset: o(C.clear) }, { opacity: 0.28 }], { duration: E, easing: 'ease-in-out', fill: 'both' }));
        const fleet = svgEl('g', {}, fg), ships = [], shipD = 'M0 22 L-30 -6 L-13 -3 L-9 -17 L0 -10 L9 -17 L13 -3 L30 -6 Z';
        for (let k = 0; k < 7; k++) {
          const s = clamp(Math.min(vw, vh) * 0.0024, 0.85, 2.1) * (0.75 + rnd() * 0.5), x = vw * (0.08 + 0.84 * k / 6) + (rnd() - 0.5) * vw * 0.05, y = vh * (0.07 + rnd() * 0.17);
          const ship = pin(svgEl('g', {}, fleet));
          svgEl('path', { d: shipD, fill: FM_SHIP, stroke: FM_ALIEN, 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, ship);
          svgEl('path', { d: 'M-22 -4 L0 14 L22 -4', fill: 'none', stroke: FM_ALIEN, 'stroke-width': 0.8, opacity: 0.6 }, ship);
          [-16, 0, 16].forEach(dx => svgEl('circle', { cx: dx, cy: dx ? -2 : 6, r: 2.2, fill: '#ff4d5e' }, ship));
          const t = C.ships + k * 110 + rnd() * 200, hit = C.push + 260 + k * 60;
          keep(ship.animate([{ transform: TF(x + (rnd() - 0.5) * 60, -60 * s, s), opacity: 1 }, { transform: TF(x, y, s), offset: 0.5 }, { transform: TF(x + 8, y + 6, s), offset: 0.75 }, { transform: TF(x, y, s) }],
            { duration: 1500, delay: t, easing: 'ease-out', fill: 'both' }));
          keep(ship.animate([{ transform: TF(x, y, s), opacity: 1 }, { transform: TF(x, y + 10, s * 1.08, (rnd() - 0.5) * 20), opacity: 1, offset: 0.3 }, { transform: TF(x + (rnd() - 0.5) * 80, -90 * s, s * 0.6), opacity: 0 }],
            { duration: 750, delay: C.retreat + k * 50, easing: 'ease-in', fill: 'forwards' }));
          ships.push({ x, y, s, hit, node: ship });
        }
        // the push back: from the key to the five middle ships, one bolt in each member's colour
        [1, 2, 3, 4, 5].forEach((si, i) => {
          const sh = ships[si], a = { x: kx + (i - 2) * 10, y: ky - 20 }, b = { x: sh.x, y: sh.y + 10 * sh.s };
          let d = `M${px(a.x)} ${px(a.y)}`;
          for (let j = 1; j < 5; j++) { const u = j / 5, j2 = (j % 2 ? 1 : -1) * 18; d += ` L${px(a.x + (b.x - a.x) * u + j2)} ${px(a.y + (b.y - a.y) * u)}`; }
          d += ` L${px(b.x)} ${px(b.y)}`;
          const t = C.push + i * 55;
          const bolt = fmChalk(fg, d, FM_CHALK[i], 4, t, 260, keep, 0.95);
          keep(bolt.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 700, delay: t, fill: 'forwards' }));
          const burst = pin(svgEl('circle', { r: 30, fill: fmGlow(fdefs, FM_CHALK[i]), opacity: 0 }, fg));
          keep(burst.animate([{ transform: TF(b.x, b.y, 0.3), opacity: 1 }, { transform: TF(b.x, b.y, 2.2), opacity: 0 }], { duration: 600, delay: t + 260, easing: 'ease-out', fill: 'forwards' }));
        });
        const flare = svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: FM_WHITE, opacity: 0 }, fg);
        keep(flare.animate([{ opacity: 0 }, { opacity: 0.16, offset: 0.2 }, { opacity: 0 }], { duration: 500, delay: C.push, easing: 'ease-out', fill: 'both' }));

        // 6. the snap: the folio claps shut and a cloud of coloured chalk dust bursts out over the whole screen
        const dust = svgEl('g', {}, fg), puffFill = [FM_WHITE, ...FM_CHALK].map(c => fmGlow(fdefs, c, [[0, 0.75], [0.5, 0.4], [1, 0]]));
        for (let k = 0; k < 34; k++) {
          const a = rnd() * Math.PI * 2, d = reach * (0.15 + rnd() * 0.8), r0 = 26 * sc * (0.7 + rnd() * 0.8);
          const puff = pin(svgEl('ellipse', { rx: px(r0), ry: px(r0 * 0.78), fill: puffFill[k % puffFill.length], opacity: 0 }, dust));
          keep(puff.animate([{ transform: TF(kx, ky, 0.3, 0), opacity: 0.85 }, { transform: TF(kx + Math.cos(a) * d * 0.7, ky + Math.sin(a) * d * 0.7, 2.4 + rnd() * 2, rnd() * 90), opacity: 0.6, offset: 0.4 },
            { transform: TF(kx + Math.cos(a) * d, ky + Math.sin(a) * d + 30, 3.4 + rnd() * 2, rnd() * 140), opacity: 0 }], { duration: 1700 + rnd() * 700, delay: C.dust + rnd() * 120, easing: 'cubic-bezier(.15,.6,.3,1)', fill: 'forwards' }));
        }
        for (let k = 0; k < 60; k++) {
          const a = rnd() * Math.PI * 2, d = reach * (0.2 + rnd() * 0.85), c = [FM_WHITE, ...FM_CHALK][k % 6];
          const speck = pin(svgEl('circle', { r: px(1.4 + rnd() * 2.4), fill: c, opacity: 0 }, dust));
          keep(speck.animate([{ transform: TF(kx, ky), opacity: 1 }, { transform: TF(kx + Math.cos(a) * d, ky + Math.sin(a) * d + 20), opacity: 0 }], { duration: 900 + rnd() * 700, delay: C.dust, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards' }));
        }
        const clap = svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: FM_WHITE, opacity: 0 }, fg);
        keep(clap.animate([{ opacity: 0 }, { opacity: 0.3, offset: 0.15 }, { opacity: 0 }], { duration: 600, delay: C.snap + 120, easing: 'ease-out', fill: 'both' }));
        fmShake([pg.back, fg], C.snap + 120, 520, 8, keep);
        // 7. everything but the board and a faint ghost of the lesson clears for the flight
        [fleet, shadow, dust, fg].forEach(node => keep(node.animate([{ opacity: 1 }, { opacity: 0 }], { duration: C.clearMs, delay: C.clear, easing: 'ease-in', fill: 'forwards' })));
        held = { pg, chalk, vw, vh };
      }
      await Promise.all(anims.filter(a => a.playState !== 'idle').map(a => a.finished.catch(() => {})));
    } finally {
      [emblem, linesLayer, ...marks, ...keyLines].filter(Boolean).forEach(n => n.getAnimations && n.getAnimations().forEach(a => a.cancel()));
      keyLines.forEach(l => { l.style.strokeDashoffset = 0; });
      overlay.remove();
      if (front) front.remove();
      if (held && backPage && backPage.isConnected !== false) {
        fmHeld = { page: backPage, pg: held.pg, chalk: held.chalk, vw: held.vw, vh: held.vh, timer: setTimeout(fmDropHeld, 15000) };
      } else if (backPage) backPage.remove();
    }
  }
  // Fiveman flight: the route is drawn ahead in chalk like an arrow on the board; the two shells fly it as paper
  // planes folded from the lesson's pages, looping once on the way; angle marks, dotted lines and arrows work the
  // flight out like a problem as the planes reach them; loose pages flutter in the wake; near the bay the planes
  // unfold back into the shells.
  const FM_FLY = { duration: 9000 };
  // fmLand: the flight's board, handed to the landing at contact so the board never fades out and in again
  let fmPlan = null, fmFly = null, fmLand = null;
  // The space the part can fly in, in stage pixels: the window, cut down to every box round the stage that clips
  // what spills out of it (the app's console screen does)
  function fmFlySpace(stage, r) {
    const [vw, vh] = fmView();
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
  // The flight path in stage pixels: out to the left, a loop-the-loop in the upper middle, across to the right and in
  // to the bay, as a smooth curve sampled closely. Each point's pace (w) is slower where the planes fly leftwards,
  // over the top of the loop. Timed the way SentaiInstall times a route: each point costs its distance from the last
  // (plus a half) times its w.
  function fmLinePlan(stage, start, slot) {
    const r = stage.getBoundingClientRect(), box = fmFlySpace(stage, r), w = box.w, h = box.h;
    const R = clamp(Math.min(w, h) * 0.16, 46, 150);
    const lc = { x: box.x + w * 0.46, y: Math.max(box.y + h * 0.3, box.y + R + 24) };
    const loop = [90, 40, -10, -60, -110, -160, -210, -255].map(a => ({ x: lc.x + R * Math.cos(a * Math.PI / 180), y: lc.y + R * Math.sin(a * Math.PI / 180) }));
    const P = [start, { x: box.x + w * 0.16, y: box.y + h * 0.56 }, { x: lc.x - R * 1.25, y: lc.y + R * 1.05 }, ...loop,
      { x: lc.x + R * 1.7, y: lc.y + R * 0.8 }, { x: box.x + w * 0.86, y: box.y + h * 0.36 }, { x: box.x + w * 0.82, y: box.y + h * 0.8 }, slot];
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
    // the route leaves out the start (where the part already is) and the slot (SentaiInstall adds it)
    const route = [];
    for (let k = 1; k < all.length - 1; k++) route.push({ x: all[k].x, y: all[k].y, w: 1 + 0.9 * Math.max(0, -Math.cos(head[k])) });
    // when the part passes each point, as a share of the flight
    const cost = (p, q, wt) => (Math.hypot(q.x - p.x, q.y - p.y) + 0.5) * wt;
    let run = 0, prev = start;
    const times = [0];
    route.forEach(p => { run += cost(prev, p, p.w); prev = p; times.push(run); });
    run += cost(prev, slot, 1);
    times.push(run);
    const samples = all.map((p, k) => ({ x: p.x, y: p.y, h: head[k], turn: turn[k], t: (k < times.length ? times[k] : run) / (run || 1) }));
    let top = at[3];
    for (let k = at[3]; k <= at[10]; k++) if (samples[k] && samples[k].y < samples[top].y) top = k;
    return { stage, route, samples, w, h, lc, R, at, top };
  }
  // where the plan has the part at f (a share of the flight): place, heading and bend, between samples
  function fmPlanAt(plan, f) {
    const S = plan.samples;
    let lo = 0, hi = S.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (S[mid].t <= f) lo = mid; else hi = mid; }
    const a = S[lo], b = S[hi], u = clamp((f - a.t) / ((b.t - a.t) || 1), 0, 1);
    let dh = b.h - a.h; while (dh > Math.PI) dh -= Math.PI * 2; while (dh < -Math.PI) dh += Math.PI * 2;
    return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, h: a.h + dh * u, turn: a.turn + (b.turn - a.turn) * u };
  }
  function fmDropFly(fly) { if (!fly) return; clearTimeout(fly.timer); fly.page.remove(); }

  // Cue: the click's board is still up (laid again if it has gone), its lesson fades further; the bay opens through
  // the page and the route is drawn ahead in chalk, from a ring round the bench to an arrowhead at the bay.
  async function chalkCue({ robot, stage, start, slot }) {
    const held = fmHeld;
    if (held) { clearTimeout(held.timer); fmHeld = null; }
    fmDropFly(fmFly); fmFly = null;
    fmDropFly(fmLand); fmLand = null;
    fmPlan = stage && start && slot ? fmLinePlan(stage, start, slot) : null;
    const [vw, vh] = held ? [held.vw, held.vh] : fmView();
    const page = held ? held.page : fmLayer(4);
    if (!page || !fmPlan) { if (page) page.remove(); return; }
    const anims = [], keep = a => { anims.push(a); return a; };
    let pg = held ? held.pg : null;
    if (!pg) {
      pg = fmPage(page, vw, vh);
      keep(pg.board.animate([{ opacity: 0 }, { opacity: 0.97 }], { duration: 500, fill: 'forwards' }));
      fmFrame(pg.back, vw, vh);
    } else if (held.chalk) keep(held.chalk.animate([{ opacity: 0.28 }, { opacity: 0.16 }], { duration: 700, fill: 'forwards' }));
    const bay = robot ? bayBox(robot).bay : null;
    if (bay && bay.getBoundingClientRect) {
      const veilPage = fmLayer(5);
      fmLift(bay);
      const veil = fmHole(pg, bay.getBoundingClientRect(), keep, 0, 600, veilPage, 'bay');
      if (veilPage && veil) veil.finished.then(() => veilPage.remove(), () => veilPage.remove());
    }
    const r = stage.getBoundingClientRect(), plan = fmPlan, S = plan.samples, ox = r.left, oy = r.top;
    let d = '';
    S.forEach((s, k) => { d += (k ? ' L' : 'M') + px(s.x + ox) + ' ' + px(s.y + oy); });
    const end = S[S.length - 1], h = S[Math.max(0, S.length - 3)].h, hs = clamp(plan.R * 0.22, 12, 26), ex = end.x + ox, ey = end.y + oy;
    d += ` M${px(ex - Math.cos(h - 0.5) * hs)} ${px(ey - Math.sin(h - 0.5) * hs)} L${px(ex)} ${px(ey)} L${px(ex - Math.cos(h + 0.5) * hs)} ${px(ey - Math.sin(h + 0.5) * hs)}`;
    const route = svgEl('g', {}, pg.back);
    const sr = clamp(plan.R * 0.3, 16, 40);
    fmChalk(route, `M${px(start.x + ox + sr)} ${px(start.y + oy)} A${px(sr)} ${px(sr)} 0 1 1 ${px(start.x + ox + sr - 0.5)} ${px(start.y + oy - 3)}`, FM_CHALK[4], 3, 100, 350, keep, 0.8);
    fmChalk(route, d, FM_WHITE, clamp(plan.R * 0.035, 2.4, 4.2), 380, 1150, keep, 0.72);
    const fly = { page, pg, route, vw, vh };
    fly.timer = setTimeout(() => { if (fmFly === fly) fmFly = null; fmDropFly(fly); }, 30000);
    fmFly = fly;
    await Promise.all(anims.map(a => a.finished.catch(() => {})));
  }

  function chalkRoute({ stage, start, slot }) {
    if (!fmPlan || fmPlan.stage !== stage) fmPlan = fmLinePlan(stage, start, slot);
    return fmPlan.route;
  }

  // A paper plane seen from above, folded from a lined page, pointing along +x, about 58 long with its middle near
  // 0 0; a red edge on the wings (the shell inside it).
  function fmPlane(parent) {
    const g = svgEl('g', {}, parent), st = { stroke: '#b3a684', 'stroke-width': 1.2, 'stroke-linejoin': 'round' };
    svgEl('path', { d: 'M34 0 L-24 -22 L-13 -2 Z', fill: FM_PAPER, ...st }, g);
    svgEl('path', { d: 'M34 0 L-24 22 L-13 2 Z', fill: '#e8dec2', ...st }, g);
    [[14, -4, -6, -12], [2, -6, -12, -14], [14, 4, -6, 12], [2, 6, -12, 14]].forEach(([a, b, c, e]) => svgEl('path', { d: `M${a} ${b} L${c} ${e}`, stroke: FM_RULE, 'stroke-width': 0.8 }, g));
    svgEl('path', { d: 'M34 0 L-13 -2 L-18 0 L-13 2 Z', fill: '#d6cba9', ...st }, g);
    svgEl('path', { d: 'M-24 -22 L-13 -2 M-24 22 L-13 2', stroke: FM_TEAM[0], 'stroke-width': 2, opacity: 0.85 }, g);
    return g;
  }
  // a small loose page, its middle at 0 0
  function fmSheet(parent, s) {
    const g = svgEl('g', {}, parent);
    svgEl('rect', { x: -7 * s, y: -9 * s, width: 14 * s, height: 18 * s, fill: FM_PAPER, stroke: '#c2b693', 'stroke-width': 0.8 }, g);
    [-4, 0, 4].forEach(y => svgEl('path', { d: `M${px(-5 * s)} ${px(y * s)} H${px(5 * s)}`, stroke: FM_RULE, 'stroke-width': 0.7 }, g));
    return g;
  }
  // The worked problem along the flight, each piece written in chalk just before the planes reach it: an angle mark
  // where they climb away, the loop's circle with its radius, a velocity arrow over the top, a distance across the
  // run to the right, and a dotted drop to the bay with a tick.
  function fmProblem(group, plan, duration) {
    const keep = a => a, S = plan.samples, tAt = k => S[clamp(k, 0, S.length - 1)].t * duration, L = clamp(Math.min(plan.w, plan.h) * 0.2, 60, 170);
    const fs = clamp(L * 0.16, 13, 24), cw = clamp(L * 0.022, 2, 3.2);
    // 1. the climb: a dotted level line, a dotted line along the heading, the angle between them and θ
    let k1 = 0;
    while (k1 < S.length - 1 && S[k1].t < 0.06) k1++;
    const p = S[k1], dir = Math.cos(p.h) >= 0 ? 0 : Math.PI;
    fmDots(group, `M${px(p.x)} ${px(p.y)} L${px(p.x + Math.cos(dir) * L)} ${px(p.y)}`, FM_WHITE, cw, tAt(k1) - 700, keep);
    fmDots(group, `M${px(p.x)} ${px(p.y)} L${px(p.x + Math.cos(p.h) * L)} ${px(p.y + Math.sin(p.h) * L)}`, FM_WHITE, cw, tAt(k1) - 550, keep);
    const ar = L * 0.45, sweep = Math.sin(p.h - dir) > 0 ? 1 : 0;
    fmChalk(group, `M${px(p.x + Math.cos(dir) * ar)} ${px(p.y)} A${px(ar)} ${px(ar)} 0 0 ${sweep} ${px(p.x + Math.cos(p.h) * ar)} ${px(p.y + Math.sin(p.h) * ar)}`, FM_CHALK[0], cw, tAt(k1) - 400, 350, keep);
    const mid = (dir + p.h) / 2 + (Math.abs(p.h - dir) > Math.PI ? Math.PI : 0);
    fmLabel(group, p.x + Math.cos(mid) * ar * 1.35, p.y + Math.sin(mid) * ar * 1.35, 'θ', fs, FM_CHALK[0], tAt(k1) - 100, keep);
    // 2. the loop: a dotted circle round it, its centre and radius, and r
    const lc = plan.lc, R = plan.R, t2 = tAt(plan.at[3]) - 600;
    fmDots(group, `M${px(lc.x + R * 1.12)} ${px(lc.y)} A${px(R * 1.12)} ${px(R * 1.12)} 0 1 1 ${px(lc.x + R * 1.12 - 0.5)} ${px(lc.y - 2)}`, FM_WHITE, cw, t2, keep, 0.7);
    fmChalk(group, `M${px(lc.x - 2)} ${px(lc.y)} L${px(lc.x + 2)} ${px(lc.y)}`, FM_WHITE, cw * 2, t2 + 200, 60, keep);
    fmChalk(group, `M${px(lc.x)} ${px(lc.y)} L${px(lc.x - R * 0.79)} ${px(lc.y - R * 0.79)}`, FM_CHALK[4], cw, t2 + 300, 350, keep);
    fmLabel(group, lc.x - R * 0.32, lc.y - R * 0.5, 'r', fs, FM_CHALK[4], t2 + 650, keep);
    // 3. over the top of the loop: the velocity, an arrow ahead of the planes, and v
    const tp = S[plan.top], va = { x: tp.x, y: tp.y - R * 0.3 }, vb = { x: va.x + Math.cos(tp.h) * L * 0.75, y: va.y + Math.sin(tp.h) * L * 0.75 };
    fmChalk(group, fmArrow(va, vb, 0), FM_CHALK[1], cw * 1.2, tAt(plan.top) - 900, 380, keep);
    fmLabel(group, (va.x + vb.x) / 2, va.y - fs * 0.9, 'v', fs, FM_CHALK[1], tAt(plan.top) - 500, keep);
    // 4. the run to the right: a dimension line beside it with its ticks, and d
    const a4 = S[plan.at[11]], b4 = S[plan.at[12]], dx = b4.x - a4.x, dy = b4.y - a4.y, l4 = Math.hypot(dx, dy) || 1, nx = dy / l4 * 26, ny = -dx / l4 * 26;
    const A = { x: a4.x + nx, y: a4.y + ny }, B = { x: b4.x + nx, y: b4.y + ny }, tk = 8;
    fmChalk(group, `M${px(A.x)} ${px(A.y)} L${px(B.x)} ${px(B.y)} M${px(A.x - nx / 26 * tk)} ${px(A.y - ny / 26 * tk)} L${px(A.x + nx / 26 * tk)} ${px(A.y + ny / 26 * tk)} M${px(B.x - nx / 26 * tk)} ${px(B.y - ny / 26 * tk)} L${px(B.x + nx / 26 * tk)} ${px(B.y + ny / 26 * tk)}`,
      FM_CHALK[3], cw, tAt(plan.at[11]) - 300, 500, keep);
    fmLabel(group, (A.x + B.x) / 2 + nx * 0.8, (A.y + B.y) / 2 + ny * 0.8, 'd', fs, FM_CHALK[3], tAt(plan.at[11]) + 150, keep);
    // 5. in to the bay: a dotted drop to the slot and a tick beside it
    const c5 = S[plan.at[13]], e5 = S[S.length - 1];
    fmDots(group, `M${px(c5.x)} ${px(c5.y)} L${px(e5.x)} ${px(e5.y)}`, FM_WHITE, cw, tAt(plan.at[13]) - 400, keep, 0.6);
    const tx = e5.x + R * 0.6, ty = e5.y - R * 0.4, ts = clamp(R * 0.3, 14, 34);
    fmChalk(group, `M${px(tx - ts * 0.5)} ${px(ty)} L${px(tx - ts * 0.1)} ${px(ty + ts * 0.45)} L${px(tx + ts * 0.7)} ${px(ty - ts * 0.6)}`, FM_CHALK[4], cw * 1.4, duration * 0.9, 300, keep, 0.95);
  }

  function planeTrail({ overlay, pieces, stage, robot, bbox, duration }) {
    const plan = fmPlan, fly = fmFly;
    fmPlan = null; fmFly = null;
    if (fly) clearTimeout(fly.timer);
    const group = svgEl('g', { 'aria-hidden': 'true' });
    overlay.insertBefore(group, pieces[0] || null);
    const notes = svgEl('g', {}, group), wakeG = svgEl('g', {}, group), planesG = svgEl('g', {}, group), flashes = svgEl('g', {}, group);
    if (plan) fmProblem(notes, plan, duration);
    // the shells fly as the planes; they show again when the planes unfold near the bay
    pieces.forEach(pc => { pc.style.visibility = 'hidden'; });
    const sides = pieces.length > 1 ? [-1, 1] : [0];
    const planes = sides.map(() => pin(fmPlane(planesG)));
    const m = robot && robot.getScreenCTM ? robot.getScreenCTM() : null, us = m ? Math.hypot(m.a, m.b) || 1 : 1;
    const half = bbox && bbox.width ? bbox.width * 0.38 : 70;
    const rr = fmRandom(11);
    // a piece's middle in stage pixels and its scale: from its transform (translate and scale round its origin)
    function centre(pc, f) {
      const cs = typeof getComputedStyle === 'function' ? getComputedStyle(pc) : null, mt = cs && cs.transform;
      const mm = mt && /matrix\(([^)]+)\)/.exec(mt), org = (pc.style.transformOrigin || '').match(/-?\d*\.?\d+/g);
      if (mm && org && org.length >= 2) {
        const v = mm[1].split(',').map(Number);
        if (v.length === 6 && v.every(Number.isFinite)) return { x: +org[0] + v[4], y: +org[1] + v[5], s: Math.hypot(v[0], v[1]) };
      }
      const q = plan ? fmPlanAt(plan, f) : { x: 0, y: 0 };
      return { x: q.x, y: q.y, s: 0.55 + 0.45 * clamp((f - 0.8) / 0.2, 0, 1) };
    }
    const start = performance.now();
    let alive = true, raf = 0, lastSheet = -1e9, unfolded = false, live = 0;
    // the planes fold out of the shells as they lift off: a flash of paper at each
    const fold = (x, y, s) => {
      const sheet = pin(svgEl('rect', { x: -14, y: -18, width: 28, height: 36, fill: FM_PAPER, stroke: '#c2b693', 'stroke-width': 1, opacity: 0 }, flashes));
      sheet.animate([{ transform: TF(x, y, s * 0.2, 0, s * 1.2), opacity: 0.95 }, { transform: TF(x, y, s * 1.4, 20, s * 1.1), opacity: 0.9, offset: 0.45 }, { transform: TF(x, y, s * 1.8, 40, s * 0.1), opacity: 0 }],
        { duration: 380, easing: 'ease-out', fill: 'forwards' }).finished.then(() => sheet.remove(), () => sheet.remove());
    };
    (function frame() {
      if (!alive) return;
      const now = performance.now(), f = clamp((now - start) / duration, 0, 1), q = plan ? fmPlanAt(plan, f) : { h: 0, turn: 0 };
      const shrink = clamp((f - 0.8) / 0.06, 0, 1);
      if (!unfolded && f >= 0.82) {
        unfolded = true;
        pieces.forEach(pc => { pc.style.visibility = ''; });
      }
      planes.forEach((pl, k) => {
        const c = centre(pieces[k], f), side = sides[k], x = c.x + side * half * us * c.s, y = c.y;
        const ps = Math.max(0.75, 44 * us * c.s * 1.35 / 58) * (1 - shrink), bank = clamp(q.turn * 9, -1.1, 1.1);
        const flutter = 1 + 0.06 * Math.sin(now / 85 + k * 2);
        pl.setAttribute('transform', `translate(${px(x)} ${px(y)}) rotate(${px(deg(q.h) + side * 4)}) scale(${(ps * flutter).toFixed(3)} ${(ps * Math.max(0.18, Math.cos(bank))).toFixed(3)})`);
        pl.setAttribute('opacity', shrink >= 1 ? '0' : '1');
        if (f < 0.04 && !pl.dataset.folded) { pl.dataset.folded = '1'; fold(x, y, Math.max(0.8, ps)); }
        if (f >= 0.82 && !pl.dataset.open) { pl.dataset.open = '1'; fold(x, y, Math.max(1, 44 * us * c.s / 28)); }
        // loose pages flutter off the planes' tails and tumble away in the wake
        if (f > 0.03 && f < 0.8 && now - lastSheet > 120 && live < 26) {
          const tx = x - Math.cos(q.h) * 26 * ps, ty = y - Math.sin(q.h) * 26 * ps, s = clamp(ps, 0.8, 1.6), sh = pin(fmSheet(wakeG, s));
          const dx = -Math.cos(q.h) * 70 + (rr() - 0.5) * 60, dy = -Math.sin(q.h) * 70 + 40 + rr() * 50, spin = (rr() - 0.5) * 540, frames = [];
          for (let n = 0; n <= 8; n++) { const u = n / 8; frames.push({ transform: `${TF(tx + dx * u, ty + dy * u + Math.sin(u * 6) * 10, 1, spin * u)} scale(${Math.cos(u * Math.PI * 4).toFixed(3)}, 1)`, opacity: n === 8 ? 0 : 0.95 - u * 0.4, offset: u }); }
          live++;
          sh.animate(frames, { duration: 1400 + rr() * 500, easing: 'linear', fill: 'forwards' }).finished.then(() => { live--; sh.remove(); }, () => { live--; sh.remove(); });
          if (k === planes.length - 1) lastSheet = now;
        }
      });
      raf = requestAnimationFrame(frame);
    })();
    return () => {
      alive = false; cancelAnimationFrame(raf);
      pieces.forEach(pc => { pc.style.visibility = ''; });
      // the flight overlay hides at contact, so the chalk and the pages fade on a layer of their own
      const layer = svgEl('svg', { 'aria-hidden': 'true' });
      layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:6';
      stage.appendChild(layer); layer.appendChild(group);
      planesG.remove();
      group.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' }).finished.then(() => layer.remove(), () => layer.remove());
      // the board stays up for the landing, which takes it over at contact; if no landing does, it fades
      if (fly) {
        clearTimeout(fly.timer);
        fmLand = fly;
        fly.timer = setTimeout(() => {
          if (fmLand !== fly) return;
          fmLand = null;
          fly.page.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' }).finished.then(() => fly.page.remove(), () => fly.page.remove());
        }, 1500);
      }
    };
  }
  // Fiveman landing (robot units, the bay's 400 x 560 drawing, from contact): the shells pop loose and hover while the
  // bay turns into a classroom (a board with the lesson chalked on it, a clock, desks in the team's colours) and dotted
  // outlines with arrows show where they go; out on the page a giant globe spins and five rings in the team's colours
  // wrap round the Earth; the shells slide home, the folio closes over the bay with a thump and a puff of chalk dust,
  // and stays shut; last of all a giant gold-star stamp slams down, full marks, and everything fades out together.
  const FML = { pop: 0, popMs: 420, room: 200, roomMs: 1000, write: 900, guide: 1800, globe: 2300, globeMs: 1000, rings: 3400,
    ringGaps: [0, 260, 480, 760, 980], ringMs: 700, home: 5300, homeMs: 600, bookIn: 5500, close: 6000, closeMs: 650, swap: 6750,
    stamp: 9900, stampMs: 420, lift: 11300, fadeOut: 12400, end: 13400 };
  const FM_SHELL = [[110, 118], [146, 114], [150, 126], [146, 162], [114, 166], [106, 144]];
  const fmShellD = side => 'M' + FM_SHELL.map(([x, y]) => `${side < 0 ? x : 400 - x} ${y}`).join(' L') + ' Z';
  // the biggest clear stretch of the window beside a box (left, right, above or below it): its middle and its size
  function fmFree(r, vw, vh) {
    const zones = [{ x: 0, y: 0, w: r.left, h: vh }, { x: r.right, y: 0, w: vw - r.right, h: vh }, { x: 0, y: 0, w: vw, h: r.top }, { x: 0, y: r.bottom, w: vw, h: vh - r.bottom }];
    return zones.map(z => ({ cx: z.x + z.w / 2, cy: z.y + z.h / 2, s: Math.min(z.w, z.h) })).sort((a, b) => b.s - a.s)[0];
  }
  // continents for the globe: rough blobs on a strip two turns wide (x 0..4, y -1..1 in globe radii)
  const FM_LANDS = [[0.3, -0.45, 0.38, 0.3], [0.55, 0.25, 0.22, 0.45], [1.25, -0.4, 0.5, 0.28], [1.45, 0.2, 0.25, 0.35], [1.75, 0.55, 0.3, 0.16], [1.0, 0.75, 0.6, 0.12]];
  function fmGlobe(parent, defs, cx, cy, R, keep, L, o) {
    const g = svgEl('g', {}, parent), id = randomId('fm-globe-');
    svgEl('circle', { cx: 0, cy: 0, r: R, clipPathUnits: 'userSpaceOnUse' }, svgEl('clipPath', { id }, defs));
    // the stand: a base, a post and the half ring the Earth turns in
    const stand = svgEl('g', { fill: 'none', 'stroke-linecap': 'round' }, g);
    svgEl('path', { d: `M${px(-R * 0.55)} ${px(R * 1.42)} Q0 ${px(R * 1.22)} ${px(R * 0.55)} ${px(R * 1.42)} Z`, fill: FM_WOOD, stroke: '#3e2814', 'stroke-width': px(R * 0.03) }, stand);
    svgEl('path', { d: `M0 ${px(R * 1.3)} V${px(R * 1.12)}`, stroke: '#b08a4a', 'stroke-width': px(R * 0.08) }, stand);
    svgEl('path', { d: `M${px(-R * 0.62)} ${px(R * 0.92)} A${px(R * 1.12)} ${px(R * 1.12)} 0 1 1 ${px(R * 0.62)} ${px(R * 0.92)}`, stroke: '#c99a4b', 'stroke-width': px(R * 0.05), transform: 'rotate(-20)' }, stand);
    const earth = svgEl('g', { transform: 'rotate(-20)' }, g);
    svgEl('circle', { cx: 0, cy: 0, r: R, fill: '#2f6fb3', stroke: '#173a63', 'stroke-width': px(R * 0.03) }, earth);
    const lands = svgEl('g', { 'clip-path': `url(#${id})` }, earth), strip = pin(svgEl('g', {}, lands));
    for (let k = 0; k < 2; k++) FM_LANDS.forEach(([x, y, w, h], n) => {
      const bx = (x + k * 2) * R * 2 - R * 2, by = y * R, rx = w * R, ry = h * R;
      svgEl('path', { d: `M${px(bx - rx)} ${px(by)} Q${px(bx - rx * 0.6)} ${px(by - ry * 1.2)} ${px(bx + rx * 0.2)} ${px(by - ry)} Q${px(bx + rx * 1.1)} ${px(by - ry * 0.4)} ${px(bx + rx)} ${px(by + ry * 0.3)} Q${px(bx + rx * 0.3)} ${px(by + ry * (n % 2 ? 1.3 : 0.9))} ${px(bx - rx * 0.4)} ${px(by + ry)} Q${px(bx - rx * 1.1)} ${px(by + ry * 0.6)} ${px(bx - rx)} ${px(by)} Z`,
        fill: '#58a35a', stroke: '#2e6a33', 'stroke-width': px(R * 0.015) }, strip);
    });
    // turns fast as it arrives, then slowly on (one turn of the strip at a time, so it never runs out of land)
    const turn = R * 4, spin = [{ transform: TF(0, 0) }, { transform: TF(-turn, 0) }];
    keep(strip.animate(spin, { duration: 700, delay: L.globe, iterations: 2, easing: 'linear' }));
    keep(strip.animate(spin, { duration: (L.fadeOut - L.globe - 1400) / 2, delay: L.globe + 1400, iterations: 2, easing: 'linear' }));
    svgEl('ellipse', { cx: px(-R * 0.35), cy: px(-R * 0.4), rx: px(R * 0.5), ry: px(R * 0.32), fill: '#ffffff', opacity: 0.18 }, earth);
    svgEl('path', { d: `M${px(-R)} 0 H${px(R)} M0 ${px(-R)} A${px(R * 0.45)} ${px(R)} 0 0 1 0 ${px(R)} A${px(R * 0.45)} ${px(R)} 0 0 1 0 ${px(-R)}`, fill: 'none', stroke: '#cfe3ff', 'stroke-width': px(R * 0.01), opacity: 0.35 }, earth);
    // five rings in the team's colours, tilted every way, drawn round the Earth one after another
    const rings = svgEl('g', { fill: 'none', 'stroke-linecap': 'round' }, g);
    [-62, -24, 12, 48, 82].forEach((tilt, i) => {
      const ring = svgEl('ellipse', { cx: 0, cy: 0, rx: px(R * (1.22 + i * 0.05)), ry: px(R * 0.36), transform: `rotate(${tilt})`, stroke: FM_TEAM[i], 'stroke-width': px(R * 0.045), pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, rings);
      const t = L.rings + L.ringGaps[i];
      keep(ring.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: L.ringMs, delay: t, easing: 'cubic-bezier(.4,.1,.3,1)', fill: 'both' }));
      const edge = svgEl('ellipse', { cx: 0, cy: 0, rx: px(R * (1.22 + i * 0.05)), ry: px(R * 0.36), transform: `rotate(${tilt})`, stroke: FM_EDGE[i], 'stroke-width': px(R * 0.012), opacity: 0 }, rings);
      keep(edge.animate([{ opacity: 0 }, { opacity: 0.9 }], { duration: 200, delay: t + L.ringMs, fill: 'both' }));
    });
    const flash = svgEl('circle', { cx: 0, cy: 0, r: px(R * 1.5), fill: fmGlow(defs, FM_GOLD), opacity: 0 }, g);
    keep(flash.animate([{ opacity: 0 }, { opacity: 0.8, offset: 0.2 }, { opacity: 0 }], { duration: 700, delay: L.rings + L.ringGaps[4] + L.ringMs, easing: 'ease-out', fill: 'both' }));
    // in with a bounce from small, then out with the page
    const at = (ms, s, op = 1) => ({ transform: TF(cx, cy, s), opacity: op, offset: o(ms) });
    keep(pin(g).animate([at(0, 0.2, 0), at(L.globe, 0.2, 0), { ...at(L.globe + L.globeMs * 0.6, 1.08), easing: 'ease-in-out' }, at(L.globe + L.globeMs, 1), at(L.fadeOut, 1), at(L.end, 1, 0)],
      { duration: L.end, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' }));
    return g;
  }
  // A cover of the folio, drawn as the left half (x 0..W from the hinge to the middle, y 0..H): one side a lined page,
  // the other the blue cover with its half of the gold emblem at the middle; side is +1 for the left cover, -1 for the
  // right one (the emblem's other page)
  function fmCover(parent, W, H, side) {
    const g = svgEl('g', {}, parent), page = svgEl('g', {}, g), cover = svgEl('g', { opacity: 0 }, g);
    svgEl('rect', { x: 0, y: 0, width: px(W), height: px(H), fill: FM_PAPER, stroke: '#c2b693', 'stroke-width': 1.5 }, page);
    for (let y = H * 0.12; y < H * 0.95; y += Math.max(10, H / 22)) svgEl('path', { d: `M${px(W * 0.08)} ${px(y)} H${px(W * 0.94)}`, stroke: FM_RULE, 'stroke-width': 1 }, page);
    svgEl('path', { d: `M${px(W * 0.86)} 0 V${px(H)}`, stroke: '#e48a8a', 'stroke-width': 1.2 }, page);
    svgEl('rect', { x: 0, y: 0, width: px(W), height: px(H), fill: FM_COVER, stroke: '#2c4466', 'stroke-width': 3 }, cover);
    svgEl('rect', { x: px(W * 0.06), y: px(H * 0.04), width: px(W * 0.88), height: px(H * 0.92), fill: 'none', stroke: FM_GOLD, 'stroke-width': 1.6, opacity: 0.7 }, cover);
    const k = Math.min(W * 1.6, H * 0.8) / 136;
    const half = side > 0 ? 'M56 84 Q88 72 118 86 V156 Q88 142 56 154 Z' : 'M184 84 Q152 72 122 86 V156 Q152 142 184 154 Z';
    svgEl('path', { d: fmMapPath(half, (x, y) => [W - Math.abs(x - 120) * k, H / 2 + (y - 114) * k]), fill: FM_GOLD, stroke: '#a8822f', 'stroke-width': 1.4 }, cover);
    svgEl('rect', { x: px(W - 6), y: 0, width: 6, height: px(H), fill: '#000000', opacity: 0.18 }, cover);
    return { g, page, cover };
  }

  function fmLanding({ robot, part: flown }) {
    const L = FML, anims = [], keep = a => { anims.push(a); return a; };
    const o = ms => clamp(ms / L.end, 0, 1);
    const { vb, bay: owner } = bayBox(robot);
    fmLift(owner);
    const part = robot.querySelector('[data-part-number="11"]') || flown;
    // visibility, not opacity: the install job puts the part's opacity back when it ends, which in the app is at contact
    if (part) part.style.visibility = 'hidden';
    const layer = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, robot);
    const ldefs = svgEl('defs', {}, layer);
    const bayEl = robot.parentNode && robot.parentNode.namespaceURI === robot.namespaceURI ? robot.parentNode : null;
    const back = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    if (bayEl) bayEl.insertBefore(back, robot); else robot.insertBefore(back, robot.firstChild);
    const fade = (from, to, ms = 500) => [{ opacity: 0 }, { opacity: 0, offset: o(from) }, { opacity: 1, offset: o(from + ms) }, { opacity: 1, offset: o(to) }, { opacity: 0, offset: o(Math.min(L.end, to + 600)) }, { opacity: 0 }];
    const left = vb.x, right = vb.x + vb.width, top = vb.y, bottom = vb.y + vb.height, W = vb.width, rnd = fmRandom(1990);
    const U = x => left + W * x / 400;

    // the classroom: a cream wall with a wooden rail, the board along the top with the lesson chalked on, the clock,
    // a wooden floor and five desks with chairs in the team's colours, out of the robot's way
    const room = svgEl('g', {}, back);
    svgEl('rect', { x: left, y: top, width: W, height: vb.height, fill: '#d8c7a0' }, room);
    svgEl('rect', { x: left, y: bottom - 150, width: W, height: 80, fill: '#c3ad80' }, room);
    svgEl('path', { d: `M${left} ${bottom - 150} H${right}`, stroke: FM_WOOD, 'stroke-width': 5 }, room);
    const bx0 = left + 22, bx1 = right - 22, by0 = top + 26, by1 = top + 214;
    svgEl('rect', { x: bx0 - 7, y: by0 - 7, width: bx1 - bx0 + 14, height: by1 - by0 + 14, rx: 3, fill: FM_WOOD, stroke: '#4c3119', 'stroke-width': 2 }, room);
    svgEl('rect', { x: bx0, y: by0, width: bx1 - bx0, height: by1 - by0, fill: FM_BOARD }, room);
    svgEl('rect', { x: bx0 + 20, y: by1 + 7, width: bx1 - bx0 - 40, height: 7, fill: '#6b4627' }, room);
    const writing = svgEl('g', {}, room);
    fmLabel(writing, U(200), by0 + 20, 'Lesson 11', 17, FM_WHITE, L.write, keep);
    [[46, 54, 90], [46, 78, 70], [46, 102, 84], [264, 54, 92], [264, 78, 76], [264, 102, 60]].forEach(([x, y, len], k) =>
      fmChalk(writing, fmScrawl(U(x), by0 + y, len, 9, rnd), FM_CHALK[k % 5], 1.6, L.write + 150 + k * 160, 420, keep, 0.75));
    fmChalk(writing, fmArrow({ x: U(92), y: by0 + 150 }, { x: U(150), y: by0 + 128 }, 14), FM_CHALK[4], 2, L.write + 1200, 380, keep);
    fmChalk(writing, fmArrow({ x: U(308), y: by0 + 150 }, { x: U(250), y: by0 + 128 }, -14), FM_CHALK[4], 2, L.write + 1300, 380, keep);
    // the clock, its hands racing round while the lesson runs
    const cx = right - 36, cy = top + 258;
    svgEl('circle', { cx, cy, r: 22, fill: '#f6f1e2', stroke: '#3a3a3a', 'stroke-width': 3 }, room);
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; svgEl('path', { d: `M${px(cx + Math.cos(a) * 16)} ${px(cy + Math.sin(a) * 16)} L${px(cx + Math.cos(a) * 19)} ${px(cy + Math.sin(a) * 19)}`, stroke: '#3a3a3a', 'stroke-width': 1.5 }, room); }
    [[14, 1.4, 8000], [10, 2.6, 96000]].forEach(([len, w, per]) => {
      const hand = svgEl('path', { d: `M${cx} ${cy + 3} V${cy - len}`, stroke: '#222', 'stroke-width': w, 'stroke-linecap': 'round' }, room);
      hand.style.transformBox = 'view-box'; hand.style.transformOrigin = `${cx}px ${cy}px`;
      keep(hand.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${px(360 * L.end / per * 6)}deg)` }], { duration: L.end, easing: 'linear', fill: 'both' }));
    });
    svgEl('circle', { cx, cy, r: 2.5, fill: FM_INK }, room);
    svgEl('rect', { x: left, y: bottom - 70, width: W, height: 70, fill: '#a77a48' }, room);
    for (let y = bottom - 56; y < bottom; y += 14) svgEl('path', { d: `M${left} ${y} H${right}`, stroke: '#8a6236', 'stroke-width': 1.5 }, room);
    [8, 54, 100, 300, 346].forEach((x, i) => {
      const dx = U(x), dy = bottom - 46, desk = svgEl('g', {}, room);
      svgEl('rect', { x: dx + 6, y: dy - 12, width: 28, height: 6, rx: 2, fill: FM_TEAM[i], stroke: FM_EDGE[i], 'stroke-width': 1 }, desk);
      svgEl('path', { d: `M${dx + 8} ${dy - 6} V${dy + 18} M${dx + 32} ${dy - 6} V${dy + 18}`, stroke: '#4a4a4a', 'stroke-width': 2 }, desk);
      svgEl('rect', { x: dx, y: dy - 34, width: 40, height: 22, rx: 2, fill: '#c58d52', stroke: '#6b4627', 'stroke-width': 1.5 }, desk);
      svgEl('path', { d: `M${dx + 4} ${dy - 12} V${dy + 22} M${dx + 36} ${dy - 12} V${dy + 22}`, stroke: '#4a4a4a', 'stroke-width': 2.4 }, desk);
      svgEl('rect', { x: dx + 6, y: dy - 40, width: 12, height: 7, fill: FM_PAPER, stroke: '#c2b693', 'stroke-width': 0.8, transform: `rotate(-8 ${dx + 12} ${dy - 36})` }, desk);
    });
    keep(room.animate(fade(L.room, L.fadeOut, L.roomMs), { duration: L.end, easing: 'ease-in-out', fill: 'both' }));

    // the shells, as copies of the real part cut in half: they pop loose at contact, hover, then slide home
    const loose = svgEl('g', {}, layer), halves = [];
    if (part && part.cloneNode) {
      [-1, 1].forEach(side => {
        const id = randomId('fm-half-');
        svgEl('rect', { x: side < 0 ? -200 : 200, y: -200, width: 400, height: 960 }, svgEl('clipPath', { id, clipPathUnits: 'userSpaceOnUse' }, ldefs));
        const h = svgEl('g', {}, loose), copy = part.cloneNode(true);
        copy.removeAttribute('id'); copy.removeAttribute('data-part-number'); copy.style.visibility = ''; copy.style.opacity = '';
        copy.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
        const clip = svgEl('g', { 'clip-path': `url(#${id})` }, h);
        clip.appendChild(copy);
        const ox = side < 0 ? 128 : 272;
        h.style.transformBox = 'view-box'; h.style.transformOrigin = `${ox}px 140px`;
        const P = (dx, dy, r) => `translate(${px(dx)}px, ${px(dy)}px) rotate(${px(r)}deg)`, out = side * 24;
        const frames = [{ transform: P(0, 0, 0), offset: 0, easing: 'cubic-bezier(.1,.8,.3,1)' }, { transform: P(out, -12, -side * 14), offset: o(L.popMs) }];
        for (let t = L.popMs + 500, n = 0; t < L.home - 200; t += 500, n++) frames.push({ transform: P(out + side * (n % 2 ? 2 : -2), -12 + (n % 2 ? -5 : 5), -side * (14 + (n % 2 ? 3 : -3))), offset: o(t), easing: 'ease-in-out' });
        frames.push({ transform: P(out, -12, -side * 14), offset: o(L.home), easing: 'cubic-bezier(.6,0,.4,1)' }, { transform: P(0, 0, 0), offset: o(L.home + L.homeMs) }, { transform: P(0, 0, 0) });
        keep(h.animate(frames, { duration: L.end, fill: 'both' }));
        halves.push(h);
      });
      keep(loose.animate([{ opacity: 1 }, { opacity: 1, offset: o(L.swap) }, { opacity: 0, offset: o(L.swap + 1) }, { opacity: 0 }], { duration: L.end, fill: 'both' }));
    }
    // where they go: dotted chalk outlines of the two slots, and arrows from the loose shells to them
    const guide = svgEl('g', {}, layer);
    [-1, 1].forEach(side => {
      fmDots(guide, fmShellD(side), FM_WHITE, 2.4, L.guide, keep, 0.9);
      const x = side < 0 ? 128 : 272;
      fmChalk(guide, fmArrow({ x: x + side * 46, y: 92 }, { x: x + side * 10, y: 116 }, side * 10), FM_CHALK[4], 2.2, L.guide + 350, 400, keep);
    });
    keep(guide.animate([{ opacity: 1 }, { opacity: 1, offset: o(L.home + L.homeMs) }, { opacity: 0, offset: o(L.home + L.homeMs + 300) }, { opacity: 0 }], { duration: L.end, fill: 'both' }));
    let revealTimer = 0;
    if (part) revealTimer = setTimeout(() => { part.style.visibility = ''; }, L.swap);

    // the page: the board again round the bay, the giant globe beside it, the folio closing over the bay, and the stamp
    const m = robot.getScreenCTM ? robot.getScreenCTM() : null;
    const [vw, vh] = fmView();
    // the flight's board carries straight on (its bay hole already cut), so nothing fades out and back in at contact
    const fly = fmLand && fmLand.vw === vw && fmLand.vh === vh && fmLand.page.isConnected !== false ? fmLand : null;
    if (fmLand) { clearTimeout(fmLand.timer); if (!fly) fmDropFly(fmLand); fmLand = null; }
    const backPage = m ? (fly ? fly.page : fmLayer(4)) : (fly && fly.page.remove(), null), front = m ? fmLayer(null) : null;
    const br = owner && owner.getBoundingClientRect ? owner.getBoundingClientRect() : null;
    if (backPage && !(front && br)) backPage.remove();
    if (backPage && front && br) {
      const pg = fly ? fly.pg : fmPage(backPage, vw, vh), b0 = fly ? 0.97 : 0;
      if (fly) {
        // the flight's chalk (the route, the faded lesson, the old frame) wipes off as the new lesson goes up
        [...pg.back.children].filter(n => n !== pg.board).forEach(n => keep(n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease-in', fill: 'forwards' })));
        // the key's old hole in the board fills in with board, then only the bay's hole is left cut
        const rest = pg.others('bay');
        if (rest.length) {
          const fill = svgEl('path', { d: rest.join(' '), fill: FM_BOARD, opacity: 0 }, backPage);
          keep(fill.animate([{ opacity: 0 }, { opacity: 0.97 }], { duration: 600, easing: 'ease-in-out', fill: 'forwards' })).finished.then(() => {
            pg.keepOnly('bay');
            keep(fill.animate([{ opacity: 0.97 }, { opacity: 0 }], { duration: 1, fill: 'forwards' }));
          }, () => {});
        }
      } else fmHole(pg, br, keep);
      pg.board.getAnimations().forEach(a => a.cancel());
      keep(pg.board.animate([{ opacity: b0 }, { opacity: 0.97, offset: o(700) }, { opacity: 0.97, offset: o(L.fadeOut) }, { opacity: 0 }], { duration: L.end, easing: 'ease-in-out', fill: 'both' }));
      const frame = fmFrame(pg.back, vw, vh);
      keep(frame.animate([{ opacity: fly ? 1 : 0 }, { opacity: 1, offset: o(700) }, { opacity: 1, offset: o(L.fadeOut) }, { opacity: 0 }], { duration: L.end, fill: 'both' }));
      // the lesson's chalk round the bay: lines of writing where there is room
      const lesson = svgEl('g', {}, pg.back), lh = clamp(vh * 0.022, 9, 16), bay = { l: br.left - 20, r: br.right + 20, t: br.top - 20, b: br.bottom + 20 };
      const spot = fmFree(br, vw, vh), R = spot.s > 140 ? clamp(spot.s * 0.32, 50, 240) : clamp(Math.max(br.width, br.height) * 0.62, 80, 420);
      const gx = spot.s > 140 ? spot.cx : br.left + br.width / 2, gy = spot.s > 140 ? spot.cy - R * 0.2 : br.top + br.height / 2;
      const globeBox = { l: gx - R * 1.5, r: gx + R * 1.5, t: gy - R * 1.5, b: gy + R * 1.6 };
      let n = 0;
      for (let y = vh * 0.08; y < vh * 0.9 && n < 26; y += lh * 2.6) {
        for (let x = vw * 0.05; x < vw * 0.9; x += vw * 0.3) {
          const len = Math.min(vw * 0.24, vw * 0.95 - x), box = { l: x, r: x + len, t: y - lh, b: y + lh };
          if (len < 60 || overlaps(box, bay) || overlaps(box, globeBox)) continue;
          fmChalk(lesson, fmScrawl(x, y, len, lh, rnd), FM_CHALK[n % 5], clamp(lh * 0.15, 1.3, 2.4), L.write + n * 70, 450, keep, 0.55);
          n++;
        }
      }
      keep(lesson.animate([{ opacity: 1 }, { opacity: 1, offset: o(L.fadeOut) }, { opacity: 0 }], { duration: L.end, fill: 'both' }));
      fmGlobe(pg.back, pg.defs, gx, gy, R, keep, L, o);

      // the folio: two covers hinged at the bay's sides lie open as pages, swing shut over the bay meeting in the
      // middle (cover side up, the gold emblem whole), thump, and stay shut, fading out with the classroom
      const book = svgEl('g', {}, front), H = br.height + 16, Wc = br.width / 2 + 6, by = br.top - 8;
      const ease = u => u * u, cross = Math.SQRT1_2;
      [1, -1].forEach(side => {
        const hx = side > 0 ? br.left - 6 : br.right + 6, flap = pin(svgEl('g', {}, book)), cv = fmCover(flap, Wc, H, side);
        const at = (t, ang, op = 1) => ({ transform: `translate(${px(hx)}px, ${px(by)}px) scale(${(side * Math.cos(ang)).toFixed(3)}, 1)`, opacity: op, offset: o(t) });
        const frames = [at(0, Math.PI, 0), at(L.bookIn, Math.PI, 0), at(L.close - 50, Math.PI, 1)];
        for (let k = 0; k <= 8; k++) frames.push(at(L.close + L.closeMs * k / 8, Math.PI * (1 - ease(k / 8))));
        frames.push(at(L.fadeOut, 0), at(L.end, 0, 0));
        keep(flap.animate(frames, { duration: L.end, easing: 'linear', fill: 'both' }));
        // which side faces up turns over as the cover passes upright
        const cIn = L.close + L.closeMs * cross;
        keep(cv.cover.animate([{ opacity: 0 }, { opacity: 0, offset: o(cIn) }, { opacity: 1, offset: o(cIn + 1) }, { opacity: 1 }], { duration: L.end, fill: 'both' }));
        keep(cv.page.animate([{ opacity: 1 }, { opacity: 1, offset: o(cIn) }, { opacity: 0, offset: o(cIn + 1) }, { opacity: 0 }], { duration: L.end, fill: 'both' }));
      });
      // the thump: a flash along the seam, a shake, and a puff of chalk dust out from under the covers
      const shut = L.close + L.closeMs, seam = svgEl('rect', { x: px(br.left + br.width / 2 - 3), y: px(by), width: 6, height: px(H), fill: FM_GOLD, opacity: 0 }, book);
      keep(seam.animate([{ opacity: 0 }, { opacity: 0.9, offset: 0.15 }, { opacity: 0 }], { duration: 500, delay: shut, easing: 'ease-out', fill: 'both' }));
      fmShake([front, backPage], shut, 450, clamp(Math.min(vw, vh) * 0.012, 4, 10), keep);
      const fdefs = svgEl('defs', {}, front), dust = svgEl('g', {}, front), puff = fmGlow(fdefs, FM_WHITE, [[0, 0.7], [0.5, 0.35], [1, 0]]);
      for (let k = 0; k < 26; k++) {
        const edge = k % 3, u = rnd(), sx = edge === 2 ? br.left + br.width / 2 : edge ? br.right : br.left, sy = edge === 2 ? by + H * u : by + H * (0.3 + u * 0.7);
        const dir = edge === 2 ? (u < 0.5 ? -1 : 1) * 0.3 : edge ? 1 : -1, a = Math.atan2(-0.6 - rnd(), dir), d = 40 + rnd() * clamp(vw * 0.12, 40, 160), r = 10 + rnd() * 18;
        const c = pin(svgEl('circle', { r: px(r), fill: k % 4 ? puff : fmGlow(fdefs, FM_CHALK[k % 5]), opacity: 0 }, dust));
        keep(c.animate([{ transform: TF(sx, sy, 0.3), opacity: 0.9 }, { transform: TF(sx + Math.cos(a) * d, sy + Math.sin(a) * d * 0.6, 1.8), opacity: 0 }], { duration: 900 + rnd() * 500, delay: shut + rnd() * 80, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards' }));
      }

      // full marks: a round rubber stamp, seen from above, comes down out of the screen onto the middle of the page,
      // presses, and lifts away; the mark it leaves under it is the red ring, the gold star and FULL MARKS
      const S = clamp(Math.min(vw, vh) * 0.3, 110, 300), sx = vw / 2, sy = vh / 2, hit = L.stamp + L.stampMs;
      const print = pin(svgEl('g', { opacity: 0 }, front));
      svgEl('circle', { cx: 0, cy: 0, r: px(S * 0.5), fill: 'none', stroke: FM_INK, 'stroke-width': px(S * 0.045) }, print);
      svgEl('circle', { cx: 0, cy: 0, r: px(S * 0.43), fill: 'none', stroke: FM_INK, 'stroke-width': px(S * 0.015) }, print);
      svgEl('path', { d: fmStar(S * 0.3), fill: FM_GOLD, stroke: '#a8822f', 'stroke-width': px(S * 0.015), 'stroke-linejoin': 'round', transform: `translate(0 ${px(-S * 0.05)})` }, print);
      const word = svgEl('text', { x: 0, y: px(S * 0.33), 'font-family': FM_FONT, 'font-size': px(S * 0.105), 'font-weight': 700, fill: FM_INK, 'text-anchor': 'middle', 'dominant-baseline': 'middle', 'letter-spacing': px(S * 0.01) }, print);
      word.textContent = 'FULL MARKS';
      // the mark is inked at the hit, under the stamp, and shows as the stamp lifts off it
      keep(print.animate([{ transform: TF(sx, sy, 1, -8), opacity: 0 }, { transform: TF(sx, sy, 1, -8), opacity: 0, offset: o(hit) }, { transform: TF(sx, sy, 1, -8), opacity: 0.95, offset: o(hit + 1) },
        { transform: TF(sx, sy, 1, -8), opacity: 0.9, offset: o(L.fadeOut) }, { transform: TF(sx, sy, 1, -8), opacity: 0 }], { duration: L.end, fill: 'both' }));
      // the stamp's shadow on the page: wide and faint while it is high, tight and dark as it presses
      const shadow = pin(svgEl('circle', { r: px(S * 0.62), fill: fmGlow(fdefs, '#000000', [[0, 0.5], [0.7, 0.3], [1, 0]]), opacity: 0 }, front));
      keep(shadow.animate([{ transform: TF(sx + S * 0.25, sy + S * 0.3, 1.8), opacity: 0 }, { transform: TF(sx + S * 0.25, sy + S * 0.3, 1.8), opacity: 0, offset: o(L.stamp) },
        { transform: TF(sx + S * 0.05, sy + S * 0.06, 1.02), opacity: 0.85, offset: o(hit) }, { transform: TF(sx + S * 0.05, sy + S * 0.06, 1.02), opacity: 0.85, offset: o(L.lift) },
        { transform: TF(sx + S * 0.3, sy + S * 0.35, 1.9), opacity: 0, offset: o(L.lift + 650) }, { transform: TF(sx + S * 0.3, sy + S * 0.35, 1.9), opacity: 0 }], { duration: L.end, easing: 'ease-in', fill: 'both' }));
      // the stamp from above: a wooden disc a little wider than the mark, red ink round its rim, a turned knob on top
      const tool = pin(svgEl('g', { opacity: 0 }, front));
      svgEl('circle', { r: px(S * 0.57), fill: FM_INK, opacity: 0.9 }, tool);
      svgEl('circle', { r: px(S * 0.53), fill: '#8a5a32', stroke: '#4c3119', 'stroke-width': 2 }, tool);
      svgEl('circle', { r: px(S * 0.42), fill: 'none', stroke: '#6b4627', 'stroke-width': px(S * 0.02), opacity: 0.7 }, tool);
      svgEl('circle', { r: px(S * 0.3), fill: 'none', stroke: '#6b4627', 'stroke-width': px(S * 0.012), opacity: 0.5 }, tool);
      svgEl('circle', { r: px(S * 0.22), fill: '#b07a44', stroke: '#4c3119', 'stroke-width': 2 }, tool);
      svgEl('circle', { r: px(S * 0.14), fill: FM_TEAM[0], stroke: '#7a1d1d', 'stroke-width': 2 }, tool);
      svgEl('ellipse', { cx: px(-S * 0.05), cy: px(-S * 0.06), rx: px(S * 0.06), ry: px(S * 0.035), fill: '#ffffff', opacity: 0.45 }, tool);
      keep(tool.animate([{ transform: TF(sx + S * 0.2, sy - S * 0.3, 3.2, -30), opacity: 0 }, { transform: TF(sx + S * 0.2, sy - S * 0.3, 3.2, -30), opacity: 0, offset: o(L.stamp) },
        { transform: TF(sx + S * 0.08, sy - S * 0.1, 1.9, -16), opacity: 1, offset: o(L.stamp + L.stampMs * 0.45), easing: 'cubic-bezier(.6,0,1,1)' },
        { transform: TF(sx, sy, 1, -8), opacity: 1, offset: o(hit) }, { transform: TF(sx, sy, 0.95, -8), opacity: 1, offset: o(hit + 110) },
        { transform: TF(sx, sy, 0.97, -8), opacity: 1, offset: o(L.lift), easing: 'cubic-bezier(.4,0,.8,.6)' },
        { transform: TF(sx + S * 0.3, sy - S * 0.4, 3, 6), opacity: 0, offset: o(L.lift + 650) }, { transform: TF(sx + S * 0.3, sy - S * 0.4, 3, 6), opacity: 0 }], { duration: L.end, fill: 'both' }));
      const ring = pin(svgEl('circle', { r: px(S * 0.5), fill: 'none', stroke: FM_GOLD, 'stroke-width': 4, opacity: 0 }, front));
      keep(ring.animate([{ transform: TF(sx, sy, 0.9), opacity: 0.9 }, { transform: TF(sx, sy, 2.4), opacity: 0 }], { duration: 650, delay: hit, easing: 'ease-out', fill: 'forwards' }));
      const flash = svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: '#fff6d8', opacity: 0 }, front);
      keep(flash.animate([{ opacity: 0 }, { opacity: 0.3, offset: 0.2 }, { opacity: 0 }], { duration: 450, delay: hit, easing: 'ease-out', fill: 'both' }));
      fmShake([front, backPage], hit, 500, clamp(Math.min(vw, vh) * 0.016, 5, 14), keep);
    }
    return Promise.allSettled(anims.map(x => x.finished)).then(() => {
      clearTimeout(revealTimer);
      if (part) part.style.visibility = '';
      layer.remove(); back.remove();
      fmDrop();
      if (backPage) backPage.remove();
      if (front) front.remove();
    });
  }

  // click: the chalkboard and the lesson writing itself, the bell, the flipping pages, the invaders pushed back, the
  // chalk dust; flight: the chalk arrow route, the paper planes, the worked problem, the page trail; landing: the
  // classroom, the globe and its rings, the folio closing over the bay, full marks
  themes.fiveman = { charge: lessonClick, flight: { duration: FM_FLY.duration, cue: chalkCue, route: chalkRoute, easing: 'linear', wake: false, trail: planeTrail, land: fmLanding } };
})(typeof window !== 'undefined' ? window : globalThis);
