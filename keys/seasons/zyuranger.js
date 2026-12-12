// Zyuranger (1992), a new key (Axel, 2026-12-12: 16 of 18 picks). Premise only: five warriors from the age of the
// dinosaurs wake after sleeping for ages, each with a guardian beast (red Tyrannosaurus, black Mastodon, blue
// Triceratops, yellow sabre-toothed tiger, pink Pteranodon). Click: the page turns into layers of rock round the key,
// which sits sealed in a block of amber under a crust of dust; brushes sweep the dust away, the amber cracks and
// shatters, the rock sinks to become the ground of a prehistoric dusk with a volcano on the horizon, and ferns unfurl
// from the edges of the screen. Five giant footprints stomp across the page in the team's colours, each lighting its
// footprint mark on the key; the volcano erupts, ash falls, the five guardian beasts parade along the ground, and the
// key's three fossil ridges rake across the whole screen as giant claw marks. Flight: the guards skim the plain with
// the five beasts stampeding below them under a sky of meteors, then rise through the layers of rock, from the age of
// the dinosaurs up through every age to today's blue sky, leaving a trail of glowing footprints, and come down into
// the bay. Landing: the bay becomes a dig pit whose rock layers run on across the page, the guards land as stone
// fossils, each with a stomp that cracks the ground, the five beasts circle the robot and bow, the stone cracks open
// on the coloured armour, and the jungle grows back over the page, then withers as everything fades.
// Registers its theme in SentaiKeyTurnKit.themes; keys/key-turn.js plays it (see docs/DESIGN.md, "Part install").
(function (root) {
  'use strict';
  const { themes, svgEl, randomId, mix, bayBox, pageLayer } = root.SentaiKeyTurnKit;

  const ZY_TEAM = ['#d63a2f', '#2b2b30', '#2f6fd6', '#f2c230', '#ef7fb4'];   // Tyrannosaurus, Mastodon, Triceratops, sabre-tooth, Pteranodon
  const ZY_EDGE = ['#ffb3a0', '#c9c2b4', '#b8d4ff', '#fff0b0', '#ffd0e6'];   // a rim, so the black shows on the dusk and on the rock
  const ZY_GLOW = ['#ff8a70', '#d8cfbf', '#8fbaff', '#ffe58a', '#ffb8d8'];   // the colours as light (the black member's is bone white)
  const ZY_GREEN = '#68B583', ZY_IVORY = '#fff6dc', ZY_AMBER = '#f0a028', ZY_LAVA = '#ff6a1a';
  const ZY_STRATA = ['#6d8a3a', '#8a5a3c', '#b07a4c', '#c9a26e', '#7a5236', '#a8845c', '#5f4030', '#c2946a', '#8e6846', '#6a4a36'];
  const ZY_DUSK = [[0, '#2a1838'], [0.45, '#7a3346'], [0.8, '#d4673c'], [1, '#f2a25a']];
  const ZY_TODAY = [[0, '#2d62b3'], [0.6, '#6aaee6'], [1, '#cde8f6']];
  const ZY_SEAL = [120, 124];                                                          // the medallion's middle
  const ZY_MARKS = [[96, 52], [60, 94], [52, 144], [88, 190], [194, 128]];            // the five footprint marks
  const ZY_GUARD = [[150, 306], [186, 306], [184, 396], [152, 396], [146, 340]];      // the left thigh guard (robot units)

  const px = v => (+v).toFixed(1);
  // turn and scale round the layer's own 0 0, so every transform carries its own translate
  const pin = node => { node.style.transformBox = 'view-box'; node.style.transformOrigin = '0px 0px'; return node; };
  const TF = (x, y, s = 1, r = 0, sy = Math.abs(s)) => `translate(${px(x)}px, ${px(y)}px) rotate(${px(r)}deg) scale(${(+s).toFixed(3)}, ${(+sy).toFixed(3)})`;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const deg = r => r * 180 / Math.PI, deg2r = d => d * Math.PI / 180;
  function zyRandom(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  // a soft fill for glows, smoke and dust: a radial fade to clear, in place of a blur filter
  function zyGlow(defs, colour, stops) {
    const id = randomId('zy-glow-'), g = svgEl('radialGradient', { id }, defs);
    (stops || [[0, 1], [0.45, 0.7], [0.75, 0.25], [1, 0]]).forEach(([off, op]) => svgEl('stop', { offset: off, 'stop-color': colour, 'stop-opacity': op }, g));
    return `url(#${id})`;
  }
  function zyLinear(defs, stops, x1, y1, x2, y2, user) {
    const id = randomId('zy-lin-'), g = svgEl('linearGradient', user ? { id, gradientUnits: 'userSpaceOnUse', x1, y1, x2, y2 } : { id, x1, y1, x2, y2 }, defs);
    stops.forEach(([off, c, op]) => svgEl('stop', { offset: off, 'stop-color': c, 'stop-opacity': op == null ? 1 : op }, g));
    return `url(#${id})`;
  }
  function zyLayer(z) { const p = pageLayer(); if (p && z != null) p.style.zIndex = String(z); return p; }
  const zyView = () => [typeof innerWidth === 'number' ? innerWidth : 800, typeof innerHeight === 'number' ? innerHeight : 600];
  const zyMapPath = (d, f) => d.replace(/(-?\d*\.?\d+)[ ,]+(-?\d*\.?\d+)/g, (_, x, y) => f(+x, +y).map(px).join(' '));
  const zyPoly = pts => 'M' + pts.map(([x, y]) => `${px(x)} ${px(y)}`).join(' L') + ' Z';

  // The page: a layer at z-index 4, above the bench and the bay but under the flying part (its overlay is at 5).
  // Everything on it sits in one group behind a clip path, an outline of the window with holes cut (even-odd) where
  // the key and the bay show through.
  function zyPage(page, vw, vh) {
    const defs = svgEl('defs', {}, page), id = randomId('zy-page-'), m = 60;
    const outer = `M${-m} ${-m} H${px(vw + m)} V${px(vh + m)} H${-m} Z`, holes = [];
    const cut = svgEl('path', { d: outer, 'clip-rule': 'evenodd' }, svgEl('clipPath', { id, clipPathUnits: 'userSpaceOnUse' }, defs));
    const back = svgEl('g', { 'clip-path': `url(#${id})` }, page);
    return { page, defs, back, m, cut(d) { holes.push(d); cut.setAttribute('d', outer + ' ' + holes.join(' ')); } };
  }
  function zyHole(pg, r) { pg.cut(`M${px(r.left)} ${px(r.top)} H${px(r.left + r.width)} V${px(r.top + r.height)} H${px(r.left)} Z`); }
  // While the flight and the landing run, the bay is lifted above the page (z-index 5 against the page's 4), so the
  // robot never shows only through a hole in the page, and the hangar drawn behind the robot is hidden, so the page's
  // world shows through the bay from the flight's first frame: the robot stands in the same world as the rest of the
  // screen, not in a box. Put back when the landing ends (the hangar fades in as everything else fades out), or after
  // a minute.
  let zyLifted = null;
  function zyLift(bay, robot) {
    if (!bay || !bay.style) return;
    if (!zyLifted || zyLifted.bay !== bay) {
      zyDrop();
      zyLifted = { bay, position: bay.style.position, zIndex: bay.style.zIndex, art: [] };
      bay.style.position = 'relative'; bay.style.zIndex = '5';
    }
    // the hangar: everything in the bay's drawing before the robot's own
    let own = robot;
    while (own && own.parentNode && own.parentNode !== bay) own = own.parentNode;
    if (own && own.parentNode === bay && !zyLifted.art.length) {
      for (let n = bay.firstElementChild; n && n !== own; n = n.nextElementSibling) {
        if (!n.style || n.tagName === 'defs' || n.tagName === 'title') continue;
        zyLifted.art.push({ n, v: n.style.visibility });
        n.style.visibility = 'hidden';
      }
    }
    clearTimeout(zyLifted.timer);
    zyLifted.timer = setTimeout(zyDrop, 240000);
  }
  // the hangar back, fading in over ms
  function zyShowArt(ms) {
    const l = zyLifted;
    if (!l) return;
    l.art.forEach(({ n, v }) => {
      n.style.visibility = v;
      if (ms && n.animate) n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, easing: 'ease-in-out' });
    });
    l.art = [];
  }
  function zyDrop() {
    const l = zyLifted;
    if (!l) return;
    zyShowArt(0);
    zyLifted = null; clearTimeout(l.timer);
    l.bay.style.position = l.position; l.bay.style.zIndex = l.zIndex;
  }
  // the bay and its robot, found on the page (the click is handed only the key)
  function zyFindBay() {
    const doc = root.document, robot = doc && doc.querySelector ? doc.querySelector('svg[data-era] svg[data-robot]') : null;
    const bay = robot && robot.ownerSVGElement;
    return bay && bay.style ? { bay, robot } : null;
  }
  function zyShake(nodes, t, ms, amp, keep, seed) {
    const rnd = zyRandom(seed || 61), frames = [];
    for (let n = 0; n <= 14; n++) {
      const a = amp * (1 - n / 14);
      frames.push({ transform: n === 14 ? 'translate(0px, 0px)' : `translate(${px((rnd() * 2 - 1) * a)}px, ${px((rnd() * 2 - 1) * a)}px)` });
    }
    nodes.filter(Boolean).forEach(node => keep(node.animate(frames, { duration: ms, delay: t, easing: 'linear' })));
  }

  // ---------- drawings ----------

  // A three-toed footprint round 0 0, toes pointing up (-y), about 2s long: a pad and three plump toes.
  // A claw gash along +x from 0 to L, W across at its widest (just past where the claw bit in), bowed by bend: a torn,
  // lit rim; the dark gash, pointed at both ends; a deeper cut along its upper side; a hot lower lip.
  function zyGash(parent, L, W, bend, rnd) {
    const N = 30, prof = u => Math.pow(Math.sin(Math.PI * Math.pow(u, 0.75)), 0.85);
    const edge = (k, sh, jag) => {
      const up = [], dn = [];
      for (let n = 0; n <= N; n++) {
        const u = n / N, x = u * L, c = bend * Math.sin(Math.PI * u) + sh * W * prof(u), h = W * k * prof(u);
        up.push([x, c - h - (h > 0.5 ? rnd() * jag * W : 0)]);
        dn.push([x, c + h + (h > 0.5 ? rnd() * jag * W : 0)]);
      }
      return zyPoly(up.concat(dn.reverse()));
    };
    svgEl('path', { d: edge(1.5, 0, 0.35), fill: '#ffe6b8', opacity: 0.8 }, parent);
    svgEl('path', { d: edge(1, 0, 0.12), fill: '#2a120c' }, parent);
    svgEl('path', { d: edge(0.42, -0.3, 0.05), fill: '#0b0503' }, parent);
    // the lower lip, lit hot from inside the cut
    const lip = [];
    for (let n = 0; n <= N; n++) { const u = n / N; lip.push(`${n ? 'L' : 'M'}${px(u * L)} ${px(bend * Math.sin(Math.PI * u) + W * 0.72 * prof(u))}`); }
    svgEl('path', { d: lip.join(' '), fill: 'none', stroke: '#ff8a4a', 'stroke-width': px(Math.max(1.5, W * 0.14)), 'stroke-linecap': 'round', opacity: 0.85 }, parent);
  }
  function zyPrint(parent, s, attrs) {
    const g = svgEl('g', attrs || {}, parent);
    svgEl('ellipse', { cx: 0, cy: px(0.18 * s), rx: px(0.34 * s), ry: px(0.3 * s) }, g);
    [-38, 0, 38].forEach(dg => {
      const a = (dg - 90) * Math.PI / 180, d = 0.55 * s;
      svgEl('ellipse', { cx: px(Math.cos(a) * d), cy: px(Math.sin(a) * d), rx: px(0.16 * s), ry: px(0.36 * s), transform: `rotate(${dg} ${px(Math.cos(a) * d)} ${px(Math.sin(a) * d)})` }, g);
    });
    return g;
  }

  // The five guardian beasts, side on, facing right, feet on 0 0, about 120 long (the Pteranodon is drawn flying,
  // its middle on 0 0). Each is the body in the member's colour with a pale rim; behind it the far legs (and the
  // spines, plates or ear that stick out) a shade darker; inside it, clipped to the body, a darker back, a lighter
  // belly, stripes and patches, and lines for muscles, folds and fur; over it the ivory teeth, horns, fangs and claws,
  // an eye with a brow and a glint.
  const ZY_BEASTS = [
    { // Tyrannosaurus
      body: 'M-70 -36 Q-40 -50 -16 -50 Q4 -58 18 -66 L46 -68 Q60 -66 60 -56 L42 -52 L54 -48 Q38 -38 24 -40 Q18 -30 14 -26 L22 -24 L20 -20 L12 -21 Q8 -14 8 -8 L13 0 L2 0 L-2 -10 L-8 0 L-19 0 Q-16 -16 -24 -26 Q-44 -32 -70 -36 Z',
      far: 'M-58 -40 l4 -5 l3 4 Z M-44 -44 l4 -6 l3 5 Z M-30 -47 l4 -6 l3 5 Z M-16 -50 l4 -6 l3 5 Z M-2 -54 l4 -6 l3 5 Z M10 -60 l4 -6 l3 5 Z',
      back: 'M-70 -37 Q-40 -51 -16 -51 Q4 -59 18 -67 L46 -69 Q60 -67 61 -57',
      belly: 'M24 -40 Q16 -30 10 -14 M8 -10 Q-4 -16 -22 -24 Q-44 -31 -70 -35',
      spots: 'M-48 -45 l3 -2 l2 9 l-3 1 Z M-36 -48 l3 -2 l2 10 l-3 1 Z M-24 -50 l3 -2 l2 10 l-3 1 Z M-12 -51 l3 -2 l2 10 l-3 1 Z M0 -55 l3 -2 l2 9 l-3 1 Z M55.5 -62.5 l2.2 0 l0 1.2 l-2.2 0 Z',
      lines: 'M-22 -24 Q-14 -14 -4 -12 M42 -52.4 L59 -56 M20 -48 q3 4 2 9 M27 -50 q3 4 2 9 M2 -10 l5 -1 M-58 -36 l2 -3 M-48 -33 l2 -3',
      ivory: 'M45 -52.7 l1.2 2.8 l1.2 -3.1 Z M49 -53.6 l1.2 2.8 l1.2 -3.1 Z M53 -54.4 l1.2 2.8 l1.2 -3.1 Z M57 -55.3 l1.1 2.6 l1.1 -2.9 Z M46 -50.6 l1 -2.4 l1 2.7 Z M50 -49.3 l1 -2.4 l1 2.7 Z M22 -24 l2.8 1.4 l-2.9 0.8 Z M13 0 l3.2 -0.3 l-3.2 -2.4 Z M-8 0 l3.2 -0.3 l-3.2 -2.4 Z',
      brow: 'M35 -64 Q40 -68 45 -64', eye: [40, -61], head: [30, -58], len: 130 },
    { // Mastodon
      body: 'M-52 -4 L-52 -30 Q-54 -54 -30 -62 Q-6 -68 14 -60 Q30 -58 36 -46 Q46 -36 44 -20 Q42 -8 48 -2 L42 0 Q35 -8 34 -22 L30 -24 L30 0 L18 0 L17 -20 L-30 -20 L-30 0 L-41 0 L-41 -18 Q-46 -12 -52 -4 Z',
      far: 'M24 -22 L25 -1 L35 -1 L34 -22 Z M-36 -22 L-35 -1 L-25 -1 L-24 -22 Z M-52 -12 q-5 6 -3 12 l3 -1 q-1 -5 2 -8 Z',
      back: 'M-53 -30 Q-54 -55 -30 -63 Q-6 -69 14 -61 Q30 -59 37 -46',
      belly: 'M-41 -19 L17 -20 M-52 -6 L-52 -26',
      spots: 'M6 -56 Q-6 -50 -2 -34 Q8 -28 16 -40 Q15 -51 6 -56 Z',
      lines: 'M-48 -36 l-3 6 M-44 -46 l-3 6 M-36 -54 l-2 7 M-26 -58 l-1 7 M-14 -60 l0 7 M-2 -61 l1 7 M-40 -30 l-2 6 M-30 -38 l-2 7 M-18 -44 l-1 7 M-6 -46 l0 7 M-34 -26 l-1 5 M-22 -30 l-1 6 M-10 -32 l0 6 M2 -26 l1 5 M24 -30 l1 6 M-26 -10 l0 5 M22 -12 l0 5 M37 -30 l6 -1 M38 -22 l6 0 M40 -14 l6 1 M43 -7 l5 1 M4 -50 q3 6 1 12',
      ivory: 'M19 0 q2 -2.6 4 0 Z M24 0 q2 -2.6 4 0 Z M-40 0 q2 -2.6 4 0 Z M-35 0 q2 -2.6 4 0 Z',
      brow: 'M22 -51 Q26 -53.5 30 -50', eye: [26, -48], tusk: 'M34 -30 Q52 -26 58 -42', head: [30, -44], len: 115 },
    { // Triceratops
      body: 'M-64 -22 Q-42 -38 -14 -40 Q6 -42 18 -34 L22 -50 Q26 -64 36 -58 L40 -46 L58 -52 L46 -42 L50 -38 L62 -34 Q54 -24 40 -22 L31 -18 L31 0 L20 0 L18 -16 L-20 -16 L-22 0 L-33 0 L-33 -18 Q-48 -20 -64 -22 Z',
      far: 'M24 -20 L25 -1 L35 -1 L34 -20 Z M-28 -18 L-27 -1 L-17 -1 L-16 -18 Z M-46 -30 l5 -7 l5 4 Z M-34 -35 l5 -7 l5 4 Z M-22 -38 l5 -7 l5 4 Z M-10 -40 l5 -7 l5 4 Z M2 -40 l5 -6 l5 4 Z',
      back: 'M-64 -23 Q-42 -39 -14 -41 Q6 -43 18 -35',
      belly: 'M-33 -17 L18 -15 M31 -19 L40 -22',
      spots: 'M21 -46 Q24 -60 34 -56 Q31 -48 27 -40 Z M-40 -30 a3 2 0 1 0 6 0 a3 2 0 1 0 -6 0 Z M-24 -34 a3 2 0 1 0 6 0 a3 2 0 1 0 -6 0 Z M-8 -35 a3 2 0 1 0 6 0 a3 2 0 1 0 -6 0 Z',
      lines: 'M-10 -30 q4 4 0 8 M0 -31 q4 4 0 8 M-26 -24 Q-27 -19 -25 -16 M26 -24 Q29 -20 27 -17 M51 -33 L43 -29 M18 -34 L28 -40',
      ivory: 'M40 -46 L58 -52 L46 -42 Z M52 -37.5 L55 -45 L57.5 -36.5 Z M21 -48 l-4 -2 l4 -2 Z M23 -55 l-3 -4 l4 0 Z M28 -60 l0 -5 l4 3 Z M33 -60 l3 -4 l1 5 Z M21 0 q2 -2.4 4 0 Z M26 0 q2 -2.4 4 0 Z M-32 0 q2 -2.4 4 0 Z M-27 0 q2 -2.4 4 0 Z',
      brow: 'M34 -40 Q38 -42.5 42 -39', eye: [38, -36], marks: 'M24 -48 Q30 -54 34 -46', head: [38, -36], len: 130 },
    { // sabre-toothed tiger
      body: 'M-56 -28 Q-50 -42 -38 -34 Q-20 -38 10 -36 Q22 -46 36 -42 L48 -35 Q50 -28 43 -26 L41 -12 L37 -24 L29 -22 Q24 -16 20 -14 L22 0 L13 0 L12 -12 L-20 -12 L-24 0 L-33 0 L-31 -16 Q-40 -22 -40 -30 Q-46 -34 -56 -28 Z',
      far: 'M16 -16 L18 -1 L26 -1 L24 -16 Z M-28 -14 L-29 -1 L-21 -1 L-20 -14 Z M24 -43 L26 -51 L31 -44 Z',
      back: 'M-38 -35 Q-20 -39 10 -37 Q22 -47 36 -43 L48 -36',
      belly: 'M-31 -13 L12 -13 M20 -15 Q26 -18 30 -22',
      spots: 'M-26 -37 l4 -1 l-1 10 l-2 0 Z M-14 -37.5 l4 -1 l-1 11 l-2 0 Z M-2 -37.5 l4 -1 l-1 11 l-2 0 Z M8 -37 l4 -2 l-1 10 l-2 0 Z M-48 -34 l3 -2 l1 6 l-2 1 Z M-56 -28 Q-54 -33 -50 -34 L-49 -30 Z M46 -36.5 l2 0 l0 1.6 l-2 0 Z',
      lines: 'M43 -31 Q46 -30 48 -33 M37 -24 L43 -26 M14 -30 Q20 -24 18 -16 M-30 -26 Q-26 -20 -28 -14 M30 -40 q2 4 0 8',
      ivory: 'M43 -26 L41 -12 L38.5 -24.5 Z M22 0 l2.6 -0.3 l-2.6 -2.2 Z M-24 0 l2.6 -0.3 l-2.6 -2.2 Z',
      whisk: 'M46 -31 l7 -2 M46 -30 l7 1 M45 -29 l6 3',
      brow: 'M32 -38.5 Q36 -41 40 -38', eye: [36, -35], head: [36, -32], len: 110 },
    { // Pteranodon, flying
      body: 'M-74 6 Q-44 -24 -8 -4 L2 -9 L0 -22 L12 -9 L40 -6 L12 -1 Q44 -24 74 6 Q34 -4 4 7 Q-34 -4 -74 6 Z',
      far: 'M-5 4 l-4 6 l1.6 0.6 l4 -6 Z M-1 5 l-3 6 l1.6 0.6 l3 -6 Z',
      back: 'M-74 5 Q-44 -25 -8 -5 M12 -2 Q44 -25 74 5',
      belly: 'M-74 7 Q-34 -3 4 8 Q34 -3 74 7',
      spots: 'M0 -22 L2 -9 L7 -12 Z M-6 -3 Q2 -8 10 -3 Q2 3 -6 -3 Z',
      lines: 'M-8 -4 Q-30 -12 -60 0 M-10 -2 Q-30 -4 -46 2 M-10 0 Q-24 2 -32 3 M12 -1 Q34 -12 60 0 M12 0 Q30 -4 46 2 M12 2 Q22 2 32 3 M14 -6 L38 -6',
      ivory: 'M-42.5 -11.5 l-2 -3.6 l3.6 1.4 Z M42.5 -11.5 l2 -3.6 l-3.6 1.4 Z',
      eye: [8, -6], head: [10, -6], len: 150, fly: true },
  ];
  function zyBeast(parent, i, s) {
    const B = ZY_BEASTS[i], c = ZY_TEAM[i], g = svgEl('g', { 'stroke-linejoin': 'round' }, parent);
    const dark = mix(c, '#000000', 0.42), ink = i === 1 ? '#77716a' : mix(c, '#000000', 0.55), light = mix(c, '#ffffff', i === 1 ? 0.22 : 0.4);
    const rim = px(2.6 / Math.max(0.4, s));
    if (B.far) svgEl('path', { d: B.far, fill: i === 1 ? '#1a1a1e' : dark, stroke: ZY_EDGE[i], 'stroke-width': rim, opacity: 0.95 }, g);
    svgEl('path', { d: B.body, fill: c }, g);
    // the shading and the patterns, clipped to the body
    const cid = randomId('zy-b-');
    svgEl('path', { d: B.body }, svgEl('clipPath', { id: cid }, svgEl('defs', {}, g)));
    const sh = svgEl('g', { 'clip-path': `url(#${cid})`, fill: 'none', 'stroke-linecap': 'round' }, g);
    if (B.back) svgEl('path', { d: B.back, stroke: i === 1 ? '#121216' : dark, 'stroke-width': 10, opacity: 0.6 }, sh);
    if (B.belly) svgEl('path', { d: B.belly, stroke: light, 'stroke-width': 8, opacity: 0.7 }, sh);
    if (B.spots) svgEl('path', { d: B.spots, fill: i === 1 ? '#4a4644' : ink, opacity: 0.75 }, sh);
    if (B.lines) svgEl('path', { d: B.lines, stroke: ink, 'stroke-width': 1.5, opacity: 0.9 }, sh);
    svgEl('path', { d: B.body, fill: 'none', stroke: ZY_EDGE[i], 'stroke-width': rim }, g);
    if (B.tusk) {
      svgEl('path', { d: B.tusk, fill: 'none', stroke: '#6b5a3c', 'stroke-width': 6.4, 'stroke-linecap': 'round' }, g);
      svgEl('path', { d: B.tusk, fill: 'none', stroke: ZY_IVORY, 'stroke-width': 4.6, 'stroke-linecap': 'round' }, g);
    }
    if (B.ivory) svgEl('path', { d: B.ivory, fill: ZY_IVORY, stroke: '#6b5a3c', 'stroke-width': 0.7 }, g);
    if (B.whisk) svgEl('path', { d: B.whisk, fill: 'none', stroke: ZY_IVORY, 'stroke-width': 0.8, 'stroke-linecap': 'round', opacity: 0.85 }, g);
    if (B.marks) svgEl('path', { d: B.marks, fill: 'none', stroke: ZY_EDGE[i], 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.8 }, g);
    svgEl('circle', { cx: B.eye[0], cy: B.eye[1], r: 2.8, fill: ZY_IVORY }, g);
    svgEl('circle', { cx: B.eye[0] + 0.6, cy: B.eye[1], r: 1.4, fill: '#1d1a12' }, g);
    svgEl('circle', { cx: B.eye[0] + 1.1, cy: B.eye[1] - 0.6, r: 0.5, fill: '#ffffff' }, g);
    if (B.brow) svgEl('path', { d: B.brow, fill: 'none', stroke: i === 1 ? ZY_EDGE[1] : ink, 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
    return g;
  }

  // A fern frond from its foot at 0 0, curling up (-y) and over to +x, len long: a stem and leaflets in pairs.
  function zyFern(parent, len, shade) {
    const g = svgEl('g', {}, parent), n = 9, pts = [];
    for (let k = 0; k <= n; k++) { const u = k / n, a = -Math.PI / 2 + u * u * 1.5; pts.push([Math.cos(a) * len * u * 0.35 + u * len * 0.1, Math.sin(a) * len * u]); }
    svgEl('path', { d: 'M' + pts.map(([x, y]) => `${px(x)} ${px(y)}`).join(' L'), fill: 'none', stroke: shade, 'stroke-width': px(Math.max(1.5, len * 0.025)), 'stroke-linecap': 'round' }, g);
    for (let k = 1; k < n; k++) {
      const [x, y] = pts[k], [x2, y2] = pts[k + 1], a = Math.atan2(y2 - y, x2 - x), l = len * 0.2 * (1 - k / (n + 2));
      [-1, 1].forEach(sd => {
        const b = a + sd * 1.1, tx = x + Math.cos(b) * l, ty = y + Math.sin(b) * l, nx = -Math.sin(b) * l * 0.22, ny = Math.cos(b) * l * 0.22;
        svgEl('path', { d: `M${px(x)} ${px(y)} Q${px((x + tx) / 2 + nx)} ${px((y + ty) / 2 + ny)} ${px(tx)} ${px(ty)} Q${px((x + tx) / 2 - nx)} ${px((y + ty) / 2 - ny)} ${px(x)} ${px(y)} Z`, fill: shade }, g);
      });
    }
    return g;
  }
  // A cycad from its foot at 0 0: a short scaly trunk and a fan of long stiff leaves, h tall.
  function zyCycad(parent, h, shade, trunk) {
    const g = svgEl('g', {}, parent), tw = h * 0.12, th = h * 0.35;
    svgEl('path', { d: `M${px(-tw)} 0 L${px(-tw * 0.8)} ${px(-th)} L${px(tw * 0.8)} ${px(-th)} L${px(tw)} 0 Z`, fill: trunk }, g);
    for (let k = 1; k < 5; k++) svgEl('path', { d: `M${px(-tw * 0.9)} ${px(-th * k / 5)} L${px(tw * 0.9)} ${px(-th * k / 5 - 4)}`, stroke: '#2d2418', 'stroke-width': 1.4, opacity: 0.6 }, g);
    for (let k = 0; k < 9; k++) {
      const a = -Math.PI / 2 + (k - 4) * 0.36, l = h * (0.55 + (4 - Math.abs(k - 4)) * 0.05), tx = Math.cos(a) * l, ty = -th + Math.sin(a) * l * 0.9 + Math.abs(k - 4) * h * 0.05;
      svgEl('path', { d: `M0 ${px(-th)} Q${px(tx * 0.5 - Math.sin(a) * 6)} ${px(-th + (ty + th) * 0.5 - 8)} ${px(tx)} ${px(ty)} Q${px(tx * 0.5 + Math.sin(a) * 6)} ${px(-th + (ty + th) * 0.5 + 4)} 0 ${px(-th)} Z`, fill: shade }, g);
    }
    return g;
  }
  // An ammonite (a coiled shell) or a bone, round 0 0, about 2s across, in bone white: the fossils in the rock.
  function zyFossil(parent, s, kind, rot) {
    const g = svgEl('g', { transform: `rotate(${px(rot || 0)})`, fill: 'none', stroke: '#efe4c8', 'stroke-width': px(Math.max(1, s * 0.12)), 'stroke-linecap': 'round', opacity: 0.75 }, parent);
    if (kind) {
      let d = '';
      for (let k = 0; k <= 40; k++) { const a = k * 0.42, r = s * (0.12 + k / 40 * 0.88); d += `${k ? 'L' : 'M'}${px(Math.cos(a) * r)} ${px(Math.sin(a) * r)}`; }
      svgEl('path', { d }, g);
      for (let k = 0; k < 7; k++) { const a = k * 0.9, r0 = s * 0.45, r1 = s; svgEl('path', { d: `M${px(Math.cos(a) * r0)} ${px(Math.sin(a) * r0)} L${px(Math.cos(a) * r1)} ${px(Math.sin(a) * r1)}`, 'stroke-width': px(Math.max(0.6, s * 0.06)) }, g); }
    } else {
      svgEl('path', { d: `M${px(-s * 0.8)} 0 L${px(s * 0.8)} 0` }, g);
      [-1, 1].forEach(e => [-1, 1].forEach(v => svgEl('circle', { cx: px(e * s * 0.85), cy: px(v * s * 0.18), r: px(s * 0.2), fill: '#efe4c8', stroke: 'none' }, g)));
    }
    return g;
  }
  // Rock layers from x0 to x1 and from y0 down to y1, each band with a wavy top and, here and there, a fossil; the
  // top band is green topsoil when grass is set. The same seed draws the same rock, so a band in the bay can carry
  // on from the same band on the page.
  function zyBands(parent, x0, x1, y0, y1, seed, opt) {
    const rnd = zyRandom(seed), g = svgEl('g', {}, parent), o = opt || {}, n = o.n || 8, H = y1 - y0, step = clamp((x1 - x0) / 24, 18, 60);
    const tops = [];
    for (let k = 0; k < n; k++) tops.push(y0 + H * (k === 0 ? 0 : Math.pow(k / n, 0.92)));
    tops.push(y1 + 40);
    const wave = [];
    for (let k = 0; k <= n; k++) { const ph = rnd() * 6, amp = k ? 3 + rnd() * 7 : 2; wave.push(x => amp * Math.sin(x / (40 + 30 * (k % 3)) + ph) + amp * 0.5 * Math.sin(x / 13 + ph * 2)); }
    for (let k = 0; k < n; k++) {
      const t = tops[k], b = tops[k + 1];
      let d = `M${px(x0)} ${px(b + 16)}`;
      for (let x = x0; x <= x1 + step; x += step) d += ` L${px(Math.min(x, x1))} ${px(t + wave[k](x))}`;
      d += ` L${px(x1)} ${px(b + 16)} Z`;
      const col = o.grass && k === 0 ? ZY_STRATA[0] : ZY_STRATA[1 + (k + (o.shift || 0)) % (ZY_STRATA.length - 1)];
      svgEl('path', { d, fill: col }, g);
      // a darker seam along the band's top
      let seam = '';
      for (let x = x0; x <= x1 + step; x += step) seam += `${x === x0 ? 'M' : 'L'}${px(Math.min(x, x1))} ${px(t + wave[k](x))}`;
      svgEl('path', { d: seam, fill: 'none', stroke: '#2d2016', 'stroke-width': 2, opacity: 0.35 }, g);
      if (o.fossils !== false && k > 0) {
        const nf = Math.floor((x1 - x0) / 260) + 1;
        for (let f = 0; f < nf; f++) if (rnd() < 0.55) zyFossil(svgEl('g', { transform: `translate(${px(x0 + rnd() * (x1 - x0))} ${px(t + (b - t) * (0.35 + rnd() * 0.35))})` }, g), clamp((b - t) * 0.22, 5, 18), rnd() < 0.5 ? 1 : 0, rnd() * 360);
        else rnd();
      }
      // grit
      for (let p = 0; p < (x1 - x0) / 90; p++) svgEl('circle', { cx: px(x0 + rnd() * (x1 - x0)), cy: px(t + 6 + rnd() * Math.max(2, b - t - 10)), r: px(1 + rnd() * 2), fill: '#2d2016', opacity: 0.25 }, g);
    }
    if (o.grass) for (let x = x0; x <= x1; x += 9) svgEl('path', { d: `M${px(x)} ${px(y0 + wave[0](x) + 2)} l${px(rnd() * 4 - 2)} ${px(-4 - rnd() * 6)}`, stroke: '#4f6e2a', 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
    return g;
  }
  // a sky from top to bottom of a rectangle, in stops
  function zySkyRect(parent, defs, x, y, w, h, stops) {
    return svgEl('rect', { x: px(x), y: px(y), width: px(w), height: px(h), fill: zyLinear(defs, stops, 0, px(y), 0, px(y + h), true) }, parent);
  }
  // the volcano on the horizon: a dark cone whose foot is on the ground line g, its crater at the returned point
  function zyVolcano(parent, defs, x, g, s) {
    const v = svgEl('g', {}, parent), w = s, h = s * 0.55;
    svgEl('path', { d: `M${px(x - w)} ${px(g + 4)} Q${px(x - w * 0.45)} ${px(g - h * 0.45)} ${px(x - w * 0.16)} ${px(g - h)} L${px(x + w * 0.14)} ${px(g - h)} Q${px(x + w * 0.5)} ${px(g - h * 0.4)} ${px(x + w)} ${px(g + 4)} Z`, fill: '#3a2230' }, v);
    svgEl('path', { d: `M${px(x - w * 0.16)} ${px(g - h)} Q${px(x - w * 0.1)} ${px(g - h * 0.7)} ${px(x - w * 0.24)} ${px(g - h * 0.35)} M${px(x + w * 0.14)} ${px(g - h)} Q${px(x + w * 0.22)} ${px(g - h * 0.6)} ${px(x + w * 0.1)} ${px(g - h * 0.3)}`, fill: 'none', stroke: '#e0632a', 'stroke-width': px(Math.max(1.5, s * 0.02)), opacity: 0.55 }, v);
    const glow = svgEl('ellipse', { cx: px(x), cy: px(g - h), rx: px(w * 0.35), ry: px(h * 0.3), fill: zyGlow(defs, '#ff7a2a', [[0, 0.7], [0.5, 0.3], [1, 0]]) }, v);
    return { g: v, glow, crater: [x, g - h], w, h };
  }

  // The prehistoric world in screen units: the dusk sky with a low sun, the volcano on the horizon, the rock under the
  // ground line G (drawn from G down a whole window's height, so it can also cover the window when lifted by G), and a
  // group for the jungle. Returned in parts so the click can play them.
  function zyWorld(pg, parent, vw, vh) {
    const world = svgEl('g', {}, parent), m = pg.m, G = vh * 0.72;
    const sky = svgEl('g', {}, world);
    zySkyRect(sky, pg.defs, -m, -m, vw + 2 * m, G + m + 10, ZY_DUSK);
    svgEl('circle', { cx: px(vw * 0.24), cy: px(G * 0.86), r: px(Math.max(vw, vh) * 0.32), fill: zyGlow(pg.defs, '#ffcf7a', [[0, 0.6], [0.25, 0.3], [1, 0]]) }, sky);
    svgEl('circle', { cx: px(vw * 0.24), cy: px(G * 0.86), r: px(Math.min(vw, vh) * 0.06), fill: '#ffe0a0', opacity: 0.85 }, sky);
    // far hills along the horizon
    let hills = `M${-m} ${px(G + 4)}`;
    for (let x = -m; x <= vw + m; x += 40) hills += ` L${px(x)} ${px(G - 14 - 10 * Math.sin(x / 70) - 6 * Math.sin(x / 23))}`;
    svgEl('path', { d: hills + ` L${px(vw + m)} ${px(G + 4)} Z`, fill: '#4a2a3a', opacity: 0.7 }, sky);
    const volcano = zyVolcano(sky, pg.defs, vw * 0.74, G - 6, clamp(Math.min(vw, vh) * 0.36, 120, 380));
    const fx = svgEl('g', {}, world);                         // the eruption, behind the rock
    const rock = pin(svgEl('g', {}, world));
    zyBands(rock, -m, vw + m, G, G + vh + m, 1992, { n: 9, grass: true });
    const jungle = svgEl('g', {}, world);
    return { world, sky, volcano, fx, rock, jungle, G };
  }
  // The jungle along the edges of the screen, each plant unfurling from its foot at t (from ms) over ms.
  function zyJungle(parent, vw, vh, G, t, ms, keep, rnd, scale, tint) {
    const sc = scale || clamp(Math.min(vw, vh) / 480, 0.75, 1.8), plants = [];
    const spots = [];
    for (let k = 0; k < 5; k++) spots.push([vw * (0.01 + k * 0.045 + rnd() * 0.02), G + 6 + rnd() * 10, -1]);
    for (let k = 0; k < 5; k++) spots.push([vw * (0.99 - k * 0.045 - rnd() * 0.02), G + 6 + rnd() * 10, 1]);
    for (let k = 0; k < 4; k++) spots.push([k < 2 ? vw * 0.02 * k : vw * (1 - 0.02 * (k - 2)), vh + 8, k < 2 ? -1 : 1]);
    spots.forEach(([x, y, side], k) => {
      const g = pin(svgEl('g', {}, parent)), cyc = k % 4 === 2, shade = tint ? 'inherit' : ['#2f6b34', '#3f7d3a', '#255a2e', '#4c8a3c'][k % 4];
      if (cyc) zyCycad(g, 90 * sc * (0.8 + rnd() * 0.5), shade, '#5a4128');
      else for (let f = 0; f < 4; f++) { const fr = svgEl('g', { transform: `rotate(${px((f - 1.5) * 22 - side * 18)})` }, g); zyFern(fr, 110 * sc * (0.7 + rnd() * 0.5), shade).setAttribute('transform', `scale(${-side}, 1)`); }
      const tt = t + rnd() * ms * 0.5, mm = ms * (0.6 + rnd() * 0.4), s = 0.85 + rnd() * 0.4;
      keep(g.animate([{ transform: TF(x, y, 0.05, side * 50), opacity: 0 }, { transform: TF(x, y, 0.05, side * 50), opacity: 1, offset: 0.05 }, { transform: TF(x, y, s * 1.06, -side * 4), offset: 0.8 }, { transform: TF(x, y, s, 0), opacity: 1 }],
        { duration: mm, delay: tt, easing: 'cubic-bezier(.25,.7,.35,1)', fill: 'both' }));
      plants.push({ g, x, y, s, side });
    });
    return plants;
  }

  // ---------- click ----------

  // Zyuranger click (from the moment the seal lights): the rock rises over the page and the key turns to amber under
  // dust; brushes sweep the dust off; the amber cracks and shatters; the rock sinks to the ground of a dusk with a
  // volcano and the jungle grows in from the edges; the five footprints stomp across the page, each lighting its mark;
  // the volcano erupts; the five beasts parade along the ground; the three fossil ridges rake the screen as claw marks;
  // everything but the world clears for the flight.
  const ZYC = { rock: 0, rockMs: 700, amber: 250, amberMs: 450, brush: [900, 1380, 1880, 2260], brushMs: [520, 470, 560, 430],
    crack: 2750, crackMs: 420, shatter: 3450, sink: 3800, sinkMs: 1250, jungle: 4500, jungleMs: 1700,
    steps: [5700, 6150, 6520, 7020, 7360], erupt: 8000, parade: [8700, 9150, 9700, 10100, 10450], paradeMs: 3600,
    claws: 12700, clawGap: 110, clear: 14000, clearMs: 900 };
  // the world the click leaves up for the flight
  let zyHeld = null;
  function zyDropHeld() { if (!zyHeld) return; clearTimeout(zyHeld.timer); zyHeld.page.remove(); zyHeld = null; zyDrop(); }

  async function dinoClick({ rotor, face, layer }) {
    zyDropHeld();
    const emblem = layer(face, 'emblem');
    if (!emblem) return;
    const C = ZYC, E = C.clear + C.clearMs, anims = [];
    const keep = a => { anims.push(a); return a; };
    const o = ms => clamp(ms / E, 0, 1);
    const at = (node, x, y) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = `${x}px ${y}px`; return node; };
    const overlay = svgEl('svg', { viewBox: '0 0 240 545', 'aria-hidden': 'true' }, rotor);
    overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    const odefs = svgEl('defs', {}, overlay);
    const marks = Array.from((layer(face, 'marks') || { children: [] }).children);
    const box = rotor.getBoundingClientRect();
    const toScreen = (x, y) => [box.left + box.width * x / 240, box.top + box.height * y / 545];
    const [kx, ky] = toScreen(...ZY_SEAL);
    const [vw, vh] = zyView();
    const reach = Math.hypot(Math.max(kx, vw - kx), Math.max(ky, vh - ky)) + 24;
    const sc = clamp(Math.min(vw, vh) / 480, 0.75, 1.8), ku = box.width / 240;
    const backPage = zyLayer(4), front = zyLayer(null);
    const rnd = zyRandom(1992);
    let held = null;
    try {
      // On the key: each footprint mark takes its member's colour as that member's footprint lands (a copy over the
      // mark, gone by the end, so nothing snaps as it locks in).
      marks.forEach((mark, i) => {
        const lit = C.steps[i % 5] + 60, [mx, my] = ZY_MARKS[i % 5];
        const dot = at(svgEl('path', { d: mark.getAttribute('d') || '', fill: ZY_TEAM[i % 5], stroke: ZY_EDGE[i % 5], 'stroke-width': 1.6, opacity: 0 }, overlay), mx, my);
        keep(dot.animate([{ opacity: 0 }, { opacity: 0, offset: o(lit) }, { opacity: 1, offset: o(lit + 120) }, { opacity: 1, offset: o(C.clear) }, { opacity: 0 }], { duration: E, easing: 'linear', fill: 'both' }));
        [mark, dot].forEach(n => { at(n, mx, my); keep(n.animate([{ transform: 'scale(1.8)' }, { transform: 'scale(0.9)', offset: 0.6 }, { transform: 'scale(1)' }], { duration: 520, delay: lit, easing: 'ease-out' })); });
      });
      // the medallion jolts when the amber shatters and swells as the claws rake
      at(emblem, ZY_SEAL[0], ZY_SEAL[1]);
      keep(emblem.animate([{ transform: 'scale(1)' }, { transform: 'scale(1)', offset: o(C.shatter) }, { transform: 'scale(1.1)', offset: o(C.shatter + 120) }, { transform: 'scale(1)', offset: o(C.shatter + 500) },
        { transform: 'scale(1)', offset: o(C.claws - 150) }, { transform: 'scale(1.22) rotate(-4deg)', offset: o(C.claws + 120) }, { transform: 'scale(1)', offset: o(C.claws + 700) }, { transform: 'scale(1)' }],
      { duration: E, easing: 'linear', fill: 'both' }));

      // 1. the amber block over the medallion, under a crust of dust; the brushes sweep the dust off, the amber cracks
      const amber = svgEl('g', {}, overlay);
      svgEl('rect', { x: 2, y: 4, width: 236, height: 242, rx: 30, fill: zyLinear(odefs, [[0, '#ffd27a', 0.86], [0.5, ZY_AMBER, 0.8], [1, '#b85a10', 0.88]], 0, 0, 0.4, 1), stroke: '#7a3d08', 'stroke-width': 3 }, amber);
      svgEl('path', { d: 'M24 30 Q60 14 120 16', fill: 'none', stroke: '#fff3c8', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.7 }, amber);
      svgEl('path', { d: 'M222 60 Q230 120 214 200', fill: 'none', stroke: '#fff3c8', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.45 }, amber);
      for (let k = 0; k < 14; k++) svgEl('circle', { cx: px(20 + rnd() * 200), cy: px(20 + rnd() * 210), r: px(1.5 + rnd() * 3.5), fill: 'none', stroke: '#fff0c0', 'stroke-width': 1, opacity: 0.6 }, amber);
      keep(amber.animate([{ opacity: 0 }, { opacity: 0, offset: o(C.amber) }, { opacity: 1, offset: o(C.amber + C.amberMs) }, { opacity: 1, offset: o(C.shatter) }, { opacity: 0, offset: o(C.shatter + 1) }, { opacity: 0 }], { duration: E, easing: 'linear', fill: 'both' }));
      // the dust: a crust of brown patches, each wiped off when a brush passes over it
      const dust = svgEl('g', {}, overlay), rows = [40, 95, 150, 210];
      rows.forEach((y, r) => {
        const pass = C.brush[r], pm = C.brushMs[r], ltr = r % 2 === 0;
        for (let k = 0; k < 7; k++) {
          const x = 18 + k * 34 + rnd() * 10, u = (ltr ? x : 240 - x) / 240;
          const blob = svgEl('ellipse', { cx: px(x), cy: px(y + rnd() * 18 - 9), rx: px(24 + rnd() * 12), ry: px(20 + rnd() * 10), fill: ['#8a6a48', '#9c7b58', '#7a5c3e'][k % 3], opacity: 0 }, dust);
          const off = pass + pm * u;
          keep(blob.animate([{ opacity: 0 }, { opacity: 0, offset: o(C.amber) }, { opacity: 0.92, offset: o(C.amber + C.amberMs) }, { opacity: 0.92, offset: o(off) }, { opacity: 0, offset: o(off + 140) }, { opacity: 0 }], { duration: E, easing: 'linear', fill: 'both' }));
        }
      });
      // the brushes: a wooden handle and a fan of bristles, sweeping across one band of the key at a time
      const brushG = svgEl('g', {}, overlay);
      rows.forEach((y, r) => {
        const b = pin(svgEl('g', {}, brushG)), ltr = r % 2 === 0, dir = ltr ? 1 : -1;
        svgEl('rect', { x: -6, y: -78, width: 12, height: 56, rx: 5, fill: '#9a6a3a', stroke: '#4a3018', 'stroke-width': 2 }, b);
        svgEl('rect', { x: -12, y: -26, width: 24, height: 10, fill: '#c9ced6', stroke: '#5a5f66', 'stroke-width': 1.5 }, b);
        svgEl('path', { d: 'M-12 -16 L-16 6 L16 6 L12 -16 Z', fill: '#e8d6a8', stroke: '#8a7448', 'stroke-width': 1.5 }, b);
        for (let k = -3; k <= 3; k++) svgEl('path', { d: `M${k * 3.6} -14 L${k * 4.6} 5`, stroke: '#8a7448', 'stroke-width': 1 }, b);
        const x0 = ltr ? -20 : 260, x1 = ltr ? 260 : -20, t = C.brush[r], ms = C.brushMs[r], frames = [];
        for (let n = 0; n <= 8; n++) { const u = n / 8; frames.push({ transform: TF(x0 + (x1 - x0) * u, y + 18 + Math.sin(u * Math.PI * 3) * 6, 1, dir * (18 + Math.sin(u * Math.PI * 4) * 12)), opacity: n === 0 || n === 8 ? 0 : 1, offset: u }); }
        keep(b.animate(frames, { duration: ms, delay: t, easing: 'ease-in-out', fill: 'both' }));
      });
      // cracks run out from the seal across the amber
      const cracks = svgEl('g', { fill: 'none', stroke: '#fff6d0', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, overlay);
      for (let k = 0; k < 9; k++) {
        const a = k / 9 * Math.PI * 2 + rnd() * 0.4;
        let x = ZY_SEAL[0], y = ZY_SEAL[1], d = `M${x} ${y}`;
        for (let s = 0; s < 5; s++) { const aa = a + (rnd() - 0.5) * 0.8, l = 16 + rnd() * 14; x += Math.cos(aa) * l; y += Math.sin(aa) * l; d += ` L${px(clamp(x, 4, 236))} ${px(clamp(y, 6, 244))}`; }
        const c = svgEl('path', { d, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, cracks);
        keep(c.animate([{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 1, opacity: 1, offset: o(C.crack + k * 20) }, { strokeDashoffset: 0, opacity: 1, offset: o(C.crack + k * 20 + C.crackMs) }, { strokeDashoffset: 0, opacity: 1, offset: o(C.shatter) }, { strokeDashoffset: 0, opacity: 0, offset: o(C.shatter + 1) }, { strokeDashoffset: 0, opacity: 0 }],
          { duration: E, easing: 'linear', fill: 'both' }));
      }
      // the amber glows from inside as it cracks
      const inner = at(svgEl('circle', { cx: ZY_SEAL[0], cy: ZY_SEAL[1], r: 130, fill: zyGlow(odefs, '#fff0a0'), opacity: 0 }, overlay), ZY_SEAL[0], ZY_SEAL[1]);
      keep(inner.animate([{ opacity: 0, transform: 'scale(0.3)' }, { opacity: 0, transform: 'scale(0.3)', offset: o(C.crack) }, { opacity: 0.8, transform: 'scale(1)', offset: o(C.shatter) }, { opacity: 0, transform: 'scale(1.4)', offset: o(C.shatter + 400) }, { opacity: 0 }], { duration: E, easing: 'linear', fill: 'both' }));

      if (backPage && front) {
        const pg = zyPage(backPage, vw, vh);
        const frame = layer(face, 'frame'), frameD = frame && frame.getAttribute && frame.getAttribute('d');
        if (frameD) pg.cut(zyMapPath(frameD, (x, y) => toScreen(x, y)));
        const W = zyWorld(pg, pg.back, vw, vh), G = W.G;
        // the robot: buried under the rock until the rock sinks, then it fades in standing in the dusk (the bay lifted
        // over the page with its hangar hidden) and stays there through the flight
        const found = zyFindBay();
        if (found) {
          // timed by an animation, not a timer, so it keeps step when the preview slows everything down
          overlay.animate([{ opacity: 1 }, { opacity: 1 }], { duration: C.sink }).finished.then(() => {
            if (!overlay.isConnected) return;
            zyLift(found.bay, found.robot);
            if (found.bay.animate) found.bay.animate([{ opacity: 0 }, { opacity: 1 }], { duration: C.sinkMs * 0.8, easing: 'ease-out' });
          }, () => {});
        }
        const fdefs = svgEl('defs', {}, front), fg = svgEl('g', {}, front);
        const lowFx = svgEl('g', {}, fg), paradeG = svgEl('g', {}, fg), topFx = svgEl('g', {}, fg);

        // 2. the dig site: the rock rises up over the whole page (it is lifted by G, so its layers fill the window), and
        //    dust drifts off the key as the brushes sweep; when the amber shatters the rock sinks to the ground line
        keep(W.rock.animate([{ transform: `translate(0px, ${px(vh + G)}px)`, easing: 'cubic-bezier(.2,.7,.3,1)' }, { transform: `translate(0px, ${px(-G - 8)}px)`, offset: o(C.rock + C.rockMs * 0.85) },
          { transform: `translate(0px, ${px(-G)}px)`, offset: o(C.rock + C.rockMs) }, { transform: `translate(0px, ${px(-G)}px)`, offset: o(C.sink), easing: 'cubic-bezier(.5,0,.3,1)' }, { transform: 'translate(0px, 0px)', offset: o(C.sink + C.sinkMs) }, { transform: 'translate(0px, 0px)' }],
        { duration: E, easing: 'linear', fill: 'both' }));
        C.brush.forEach((t, r) => {
          for (let k = 0; k < 6; k++) {
            const [sx, sy] = toScreen(r % 2 === 0 ? 30 + k * 36 : 210 - k * 36, [40, 95, 150, 210][r]);
            const puff = pin(svgEl('circle', { r: 14, fill: zyGlow(fdefs, '#b08a62', [[0, 0.75], [0.6, 0.35], [1, 0]]), opacity: 0 }, lowFx));
            const dx = (rnd() - 0.5) * 120 * sc, dy = -40 * sc - rnd() * 60 * sc, tt = t + C.brushMs[r] * k / 6;
            keep(puff.animate([{ transform: TF(sx, sy, 0.5 * sc), opacity: 0.85 }, { transform: TF(sx + dx, sy + dy, 2.6 * sc), opacity: 0 }], { duration: 900, delay: tt, easing: 'ease-out', fill: 'forwards' }));
          }
        });

        // 3. the amber shatters: shards fly out from the key over the page, with a flash and a shake
        for (let k = 0; k < 30; k++) {
          const [sx, sy] = toScreen(20 + rnd() * 200, 20 + rnd() * 210), r = (8 + rnd() * 16) * ku * 1.6, pts = [];
          for (let p = 0; p < 3 + (k % 2); p++) { const a = p / (3 + (k % 2)) * Math.PI * 2 + rnd() * 0.8; pts.push([Math.cos(a) * r * (0.6 + rnd() * 0.5), Math.sin(a) * r * (0.6 + rnd() * 0.5)]); }
          const shard = pin(svgEl('path', { d: zyPoly(pts), fill: ['#ffc65a', ZY_AMBER, '#d9801c', '#ffe1a0'][k % 4], stroke: '#7a3d08', 'stroke-width': 1.2, opacity: 0 }, topFx));
          const a = Math.atan2(sy - ky, sx - kx) + (rnd() - 0.5) * 0.6, d = reach * (0.35 + rnd() * 0.5), frames = [];
          for (let n = 0; n <= 8; n++) { const u = n / 8, e = 1 - Math.pow(1 - u, 2); frames.push({ transform: TF(sx + Math.cos(a) * d * e, sy + Math.sin(a) * d * e + vh * 0.3 * u * u, 1, (rnd() - 0.5) * 40 + u * 400 * (k % 2 ? 1 : -1)), opacity: u > 0.75 ? (1 - u) * 4 : 1, offset: u }); }
          keep(shard.animate(frames, { duration: 1100 + rnd() * 500, delay: C.shatter, easing: 'linear', fill: 'none' }));
        }
        const flash = svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: '#ffe9b0', opacity: 0 }, topFx);
        keep(flash.animate([{ opacity: 0 }, { opacity: 0.55, offset: 0.12 }, { opacity: 0 }], { duration: 600, delay: C.shatter, easing: 'ease-out', fill: 'both' }));
        const ring = pin(svgEl('circle', { r: 100, fill: 'none', stroke: '#ffd27a', 'stroke-width': 5, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, topFx));
        keep(ring.animate([{ transform: TF(kx, ky, 0.2), opacity: 0.9 }, { transform: TF(kx, ky, reach / 100), opacity: 0 }], { duration: 900, delay: C.shatter, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' }));
        zyShake([pg.back, fg], C.shatter, 520, 9 * sc, keep, 7);

        // 4. the jungle unfurls from the edges of the screen along the ground
        zyJungle(W.jungle, vw, vh, G, C.jungle, C.jungleMs, keep, rnd, sc);

        // 5. the five footprints stomp across the page, one stride each, in the team's colours; each lands with a
        //    puff of dust and a jolt, and lights its mark on the key
        const ps = clamp(Math.min(vw * 0.09, (vh - G) * 0.2), 30, 120);
        C.steps.forEach((t, i) => {
          const u = (i + 0.5) / 5, x = vw * (0.1 + u * 0.8), y = G + (vh - G) * (i % 2 ? 0.66 : 0.36), rot = 82 + (i % 2 ? 8 : -8);
          const glow = pin(svgEl('circle', { r: ps * 1.3, fill: zyGlow(fdefs, ZY_GLOW[i]), opacity: 0 }, lowFx));
          keep(glow.animate([{ transform: TF(x, y, 0.5), opacity: 0 }, { transform: TF(x, y, 1.1), opacity: 0.8, offset: 0.15 }, { transform: TF(x, y, 1.4), opacity: 0 }], { duration: 900, delay: t, easing: 'ease-out', fill: 'both' }));
          const fp = pin(zyPrint(lowFx, ps, { fill: ZY_TEAM[i], stroke: ZY_EDGE[i], 'stroke-width': 3, opacity: 0 }));
          keep(fp.animate([{ transform: TF(x, y - ps * 0.4, 1.6, rot), opacity: 0 }, { transform: TF(x, y, 0.94, rot), opacity: 1, offset: 0.12, easing: 'ease-out' }, { transform: TF(x, y, 1, rot), opacity: 1, offset: 0.2 }, { transform: TF(x, y, 1, rot), opacity: 1, offset: 0.75 }, { transform: TF(x, y, 1, rot), opacity: 0 }],
            { duration: 2400, delay: t - 80, easing: 'linear', fill: 'both' }));
          for (let k = 0; k < 6; k++) {
            const a = k / 6 * Math.PI * 2 + rnd(), puff = pin(svgEl('circle', { r: 12, fill: zyGlow(fdefs, '#c8a678', [[0, 0.7], [0.6, 0.3], [1, 0]]), opacity: 0 }, lowFx));
            keep(puff.animate([{ transform: TF(x, y, 0.6 * sc), opacity: 0.8 }, { transform: TF(x + Math.cos(a) * ps * 1.3, y + Math.sin(a) * ps * 0.8, 2.2 * sc), opacity: 0 }], { duration: 700, delay: t + 20, easing: 'ease-out', fill: 'forwards' }));
          }
          zyShake([pg.back], t, 260, 4 * sc, keep, 20 + i);
        });

        // 6. the volcano erupts: its glow swells, lava bursts from the crater in arcs, a plume of smoke climbs and ash
        //    drifts down over the whole screen
        const [cx, cy] = W.volcano.crater, vs = W.volcano.w;
        keep(W.volcano.glow.animate([{ opacity: 0.4 }, { opacity: 0.4, offset: o(C.erupt - 300) }, { opacity: 1, offset: o(C.erupt + 200) }, { opacity: 0.7, offset: o(C.clear) }, { opacity: 0.55 }], { duration: E, easing: 'linear', fill: 'both' }));
        const vflash = pin(svgEl('circle', { r: 100, fill: zyGlow(pg.defs, '#ffb060'), opacity: 0 }, W.fx));
        keep(vflash.animate([{ transform: TF(cx, cy, 0.2), opacity: 1 }, { transform: TF(cx, cy, vs / 50), opacity: 0 }], { duration: 1200, delay: C.erupt, easing: 'ease-out', fill: 'forwards' }));
        for (let k = 0; k < 7; k++) {
          const puff = pin(svgEl('circle', { r: vs * 0.2, fill: zyGlow(pg.defs, k % 2 ? '#4a3a40' : '#5e4a4a', [[0, 0.85], [0.6, 0.5], [1, 0]]), opacity: 0 }, W.fx));
          const dx = (rnd() - 0.3) * vs * 0.4, top = cy - vh * (0.35 + rnd() * 0.15);
          keep(puff.animate([{ transform: TF(cx, cy, 0.3), opacity: 0 }, { transform: TF(cx + dx * 0.3, cy - vs * 0.1, 0.6), opacity: 0.9, offset: 0.1 }, { transform: TF(cx + dx, top, 2.2), opacity: 0.6, offset: 0.7 }, { transform: TF(cx + dx * 1.4, top - vh * 0.05, 2.8), opacity: 0 }],
            { duration: 3600, delay: C.erupt + k * 380, easing: 'ease-out', fill: 'both' }));
        }
        for (let k = 0; k < 24; k++) {
          const blob = pin(svgEl('circle', { r: px(clamp(vs * 0.022, 3, 9) * (0.7 + rnd() * 0.6)), fill: k % 3 ? ZY_LAVA : '#ffd27a', opacity: 0 }, W.fx));
          const vx = (rnd() - 0.5) * vs * 1.1, up = vs * (0.4 + rnd() * 0.5), ms = 1100 + rnd() * 700, frames = [];
          for (let n = 0; n <= 10; n++) { const u = n / 10; frames.push({ transform: TF(cx + vx * u, cy - up * 4 * u * (1 - u) + vs * 0.3 * u * u, 1), opacity: u > 0.8 ? (1 - u) * 5 : 1, offset: u }); }
          keep(blob.animate(frames, { duration: ms, delay: C.erupt + 100 + (k % 12) * 160 + rnd() * 200, easing: 'linear', fill: 'none' }));
        }
        // lava runs down the flanks
        [-1, 1].forEach(side => {
          const run = svgEl('path', { d: `M${px(cx + side * vs * 0.05)} ${px(cy + 4)} Q${px(cx + side * vs * 0.25)} ${px(cy + W.volcano.h * 0.4)} ${px(cx + side * vs * 0.4)} ${px(cy + W.volcano.h * 0.9)}`, fill: 'none', stroke: ZY_LAVA, 'stroke-width': px(clamp(vs * 0.03, 3, 10)), 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, W.fx);
          keep(run.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1800, delay: C.erupt + 400, easing: 'ease-out', fill: 'forwards' }));
          keep(run.animate([{ opacity: 1 }, { opacity: 0.45 }], { duration: 1500, delay: C.erupt + 2500, fill: 'forwards' }));
        });
        zyShake([pg.back, fg], C.erupt, 900, 6 * sc, keep, 33);
        const ash = svgEl('g', {}, topFx);
        for (let k = 0; k < 40; k++) {
          const flake = pin(svgEl('circle', { r: px((1.6 + rnd() * 2.4) * sc), fill: k % 4 ? '#6a5e5a' : '#ffb070', opacity: 0 }, ash));
          const x0 = rnd() * vw, x1 = x0 - vw * (0.05 + rnd() * 0.15), t = C.erupt + 600 + rnd() * 4800, ms = 2600 + rnd() * 2200;
          keep(flake.animate([{ transform: TF(x0, -20, 1), opacity: 0 }, { transform: TF(x0 + (x1 - x0) * 0.1, vh * 0.05, 1), opacity: 0.8, offset: 0.1 }, { transform: TF(x1, vh + 20, 1), opacity: 0.6 }], { duration: ms, delay: t, easing: 'linear', fill: 'none' }));
        }

        // 7. the guardian parade: the five beasts cross the page along the ground, in their colours; the Pteranodon
        //    glides above the others
        const bs = clamp(Math.min(vw, vh) / 420, 0.85, 2.4);
        C.parade.forEach((t, i) => {
          const B = ZY_BEASTS[i], fromLeft = i % 2 === 0, dir = fromLeft ? 1 : -1, s = bs * (i === 0 ? 1.25 : i === 1 ? 1.15 : 1), node = pin(zyBeast(paradeG, i, s));
          const x0 = fromLeft ? -B.len * s : vw + B.len * s, x1 = fromLeft ? vw + B.len * s : -B.len * s, y = B.fly ? G * (0.3 + 0.1 * Math.sin(i)) : G + 8 + i * 3 * sc, frames = [];
          const steps = 14;
          for (let n = 0; n <= steps; n++) {
            const u = n / steps, bob = B.fly ? Math.sin(u * Math.PI * 4) * 14 * s : (n % 2 ? -4 * s : 0);
            frames.push({ transform: TF(x0 + (x1 - x0) * u, y + bob, dir * s, B.fly ? -dir * 4 * Math.sin(u * Math.PI * 4) : dir * (n % 2 ? -2 : 2), B.fly ? s * (0.75 + 0.25 * Math.abs(Math.cos(u * Math.PI * 7))) : s), offset: u });
          }
          keep(node.animate(frames, { duration: C.paradeMs * (B.fly ? 0.9 : 1), delay: t, easing: 'linear', fill: 'both' }));
          // a soft glow under each walker, and dust kicked up behind it
          if (!B.fly) for (let k = 0; k < 7; k++) {
            const u = (k + 0.5) / 7, puff = pin(svgEl('circle', { r: 10, fill: zyGlow(fdefs, '#c8a678', [[0, 0.6], [0.6, 0.25], [1, 0]]), opacity: 0 }, lowFx));
            const xx = x0 + (x1 - x0) * u - dir * B.len * s * 0.35;
            keep(puff.animate([{ transform: TF(xx, G + 6, 0.6 * s), opacity: 0.8 }, { transform: TF(xx - dir * 30 * s, G - 18 * s, 2.4 * s), opacity: 0 }], { duration: 800, delay: t + C.paradeMs * u, easing: 'ease-out', fill: 'forwards' }));
          }
        });

        // 8. the claw marks: three claws rake down across the whole screen, from high on the right to low on the left,
        //    one just after the other and fanned a little; each leaves a gash that is pointed at both ends and widest
        //    just past where the claw bit in, dark and deep, with a torn, lit rim and a hot lower lip, and flicks
        //    chips of rock off its tail. The page jolts, the gashes hold, then close.
        const claws = svgEl('g', {}, topFx);
        const cs = Math.min(vw, vh), gw = clamp(cs * 0.034, 11, 34), sp = clamp(cs * 0.13, 40, 130);
        const S0 = { x: vw * 0.94, y: vh * 0.03 }, E0 = { x: vw * 0.08, y: vh * 0.95 };
        const base = Math.atan2(E0.y - S0.y, E0.x - S0.x), full = Math.hypot(E0.x - S0.x, E0.y - S0.y);
        const nx = -Math.sin(base), ny = Math.cos(base);
        [-1, 0, 1].forEach((side, k) => {
          const ang = deg(base) + side * 2.5, L = full * (k === 1 ? 1 : 0.9), lead = k === 1 ? 0 : full * 0.04;
          const sx = S0.x + nx * side * sp + Math.cos(base) * lead, sy = S0.y + ny * side * sp + Math.sin(base) * lead;
          const t = C.claws + k * C.clawGap, W = gw * (k === 1 ? 1.1 : 0.95);
          const g = pin(svgEl('g', { opacity: 0 }, claws));
          zyGash(g, L, W, W * 0.5 * (k % 2 ? -1 : 1), zyRandom(70 + k));
          keep(g.animate([{ transform: TF(sx, sy, 0.02, ang, 1), opacity: 1 }, { transform: TF(sx, sy, 1, ang, 1), opacity: 1 }],
            { duration: 260, delay: t, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'forwards' }));
          // chips of rock flicked off the tail of the gash
          const ex = sx + Math.cos(deg2r(ang)) * L, ey = sy + Math.sin(deg2r(ang)) * L;
          for (let n = 0; n < 6; n++) {
            const a = deg2r(ang) + (rnd() - 0.5) * 1.4, d = cs * (0.06 + rnd() * 0.1), r = W * (0.18 + rnd() * 0.2);
            const chip = pin(svgEl('path', { d: zyPoly([[-r, -r * 0.6], [r * 0.9, -r * 0.3], [r * 0.5, r * 0.8], [-r * 0.7, r * 0.5]]), fill: n % 2 ? '#8a6a48' : '#3a2618', stroke: '#ffe6b8', 'stroke-width': 0.8, opacity: 0 }, claws));
            keep(chip.animate([{ transform: TF(ex, ey, 1, 0), opacity: 1 }, { transform: TF(ex + Math.cos(a) * d, ey + Math.sin(a) * d + cs * 0.05, 0.7, (rnd() - 0.5) * 300), opacity: 0 }],
              { duration: 600, delay: t + 240, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' }));
          }
        });
        keep(claws.animate([{ opacity: 1 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }], { duration: 1800, delay: C.claws + 300, easing: 'ease-in', fill: 'forwards' }));
        zyShake([pg.back, fg], C.claws + 80, 640, 12 * sc, keep, 44);

        // 9. everything but the world clears for the flight; the eruption settles to a glow and a wisp of smoke
        [fg].forEach(node => keep(node.animate([{ opacity: 1 }, { opacity: 0 }], { duration: C.clearMs, delay: C.clear, easing: 'ease-in', fill: 'forwards' })));
        held = { pg, vw, vh, W };
      }
      await Promise.all(anims.filter(a => a.playState !== 'idle').map(a => a.finished.catch(() => {})));
    } finally {
      [emblem, ...marks].filter(Boolean).forEach(n => n.getAnimations && n.getAnimations().forEach(a => a.cancel()));
      overlay.remove();
      if (front) front.remove();
      if (held && backPage && backPage.isConnected !== false) {
        zyHeld = { page: backPage, pg: held.pg, W: held.W, vw: held.vw, vh: held.vh, timer: setTimeout(zyDropHeld, 15000) };
      } else {
        if (backPage) backPage.remove();
        zyDrop();
      }
    }
  }

  // ---------- flight ----------

  // Zyuranger flight: the guards skim the prehistoric plain with the five beasts stampeding below them and meteors
  // streaking over the dusk; then the whole world sinks away as they rise through the layers of rock, from the age of
  // the dinosaurs up through every younger layer, and burst out into today's blue sky over green grass, and come down
  // into the bay. Each beat of the flight leaves a glowing footprint behind it.
  const ZY_FLY = { duration: 11000 };
  // zyLand: the flight's page, kept up at contact so the landing can fade it off its own sky
  let zyPlan = null, zyFly = null, zyLand = null;
  // The space the part can fly in, in stage pixels: the window, cut down to every box round the stage that clips
  // what spills out of it (the app's console screen does)
  function zyFlySpace(stage, r) {
    const [vw, vh] = zyView();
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
  // The flight path in stage pixels: out low over the plain from left to right (just above the ground line), a climb
  // back across the page while the world sinks (the rise through the rock), an arc across the top of today's sky and
  // down into the bay, as a smooth curve sampled closely, each point timed by its distance from the last (plus a half)
  // times its pace w (slower on the climb, so the rock has time to pass).
  function zyLinePlan(stage, start, slot) {
    const r = stage.getBoundingClientRect(), box = zyFlySpace(stage, r), w = box.w, h = box.h, [, vh] = zyView();
    const gy = clamp(vh * 0.72 - r.top, box.y + h * 0.3, box.y + h * 0.9);
    const P = [start, { x: box.x + w * 0.1, y: gy - h * 0.12 }, { x: box.x + w * 0.36, y: gy - h * 0.08 }, { x: box.x + w * 0.62, y: gy - h * 0.13 }, { x: box.x + w * 0.86, y: gy - h * 0.2 },
      { x: box.x + w * 0.72, y: box.y + h * 0.5 }, { x: box.x + w * 0.34, y: box.y + h * 0.4 }, { x: box.x + w * 0.16, y: box.y + h * 0.2 },
      { x: box.x + w * 0.5, y: box.y + h * 0.1 }, slot];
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
    const climb = [at[4], at[7]];
    const route = [];
    for (let k = 1; k < all.length - 1; k++) route.push({ x: all[k].x, y: all[k].y, w: k <= climb[0] ? 1.5 : k <= climb[1] ? 1.3 : 1 });
    const cost = (p, q2, wt) => (Math.hypot(q2.x - p.x, q2.y - p.y) + 0.5) * wt;
    let run = 0, prev = start;
    const times = [0];
    route.forEach(p => { run += cost(prev, p, p.w); prev = p; times.push(run); });
    run += cost(prev, slot, 1);
    times.push(run);
    const samples = all.map((p, k) => ({ x: p.x, y: p.y, h: head[k], t: (k < times.length ? times[k] : run) / (run || 1) }));
    return { stage, r, route, samples, rise: [samples[at[4]].t, samples[at[7]].t] };
  }
  function zyPlanAt(plan, f) {
    const S = plan.samples;
    let lo = 0, hi = S.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (S[mid].t <= f) lo = mid; else hi = mid; }
    const a = S[lo], b = S[hi], u = clamp((f - a.t) / ((b.t - a.t) || 1), 0, 1);
    let dh = b.h - a.h; while (dh > Math.PI) dh -= Math.PI * 2; while (dh < -Math.PI) dh += Math.PI * 2;
    return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, h: a.h + dh * u };
  }
  function zyDropFly(fly) { if (!fly) return; clearTimeout(fly.timer); fly.page.remove(); }

  // The ages above the prehistoric world, in screen units: from today's sky (top) down through the grass and the rock
  // layers, younger at the top, to the bottom edge of the rock, which sits on top of the world's dusk (y 0). The
  // whole stack is lifted by H when the flight has risen all the way.
  function zyAges(pg, parent, vw, vh, Gs) {
    const g = svgEl('g', {}, parent), m = pg.m, rockTop = -vh * 1.7, H = clamp(Gs, vh * 0.25, vh * 0.85) - rockTop;
    zySkyRect(g, pg.defs, -m, -H - m, vw + 2 * m, H + rockTop + m + 4, ZY_TODAY);
    svgEl('circle', { cx: px(vw * 0.82), cy: px(-H + vh * 0.14), r: px(Math.max(vw, vh) * 0.28), fill: zyGlow(pg.defs, '#fff6d6', [[0, 0.55], [0.3, 0.25], [1, 0]]) }, g);
    zyBands(g, -m, vw + m, rockTop, -56, 2026, { n: 12, grass: true, shift: 3 });
    // the dark underside of the rock over the dusk, with roots and drips
    svgEl('path', { d: `M${-m} -18 H${px(vw + m)} V0 Q${px(vw * 0.7)} -8 ${px(vw * 0.5)} 0 Q${px(vw * 0.3)} -8 ${-m} 0 Z`, fill: '#3a2618' }, g);
    return { g, H };
  }

  // Cue: the click's world is still up (laid again if it has gone); the ages are stacked above it, out of sight; the
  // bay opens through the page.
  async function dinoCue({ robot, stage, start, slot }) {
    const held = zyHeld;
    if (held) { clearTimeout(held.timer); zyHeld = null; }
    zyDropFly(zyFly); zyFly = null;
    zyDropFly(zyLand); zyLand = null;
    zyPlan = stage && start && slot ? zyLinePlan(stage, start, slot) : null;
    const [vw, vh] = held ? [held.vw, held.vh] : zyView();
    const page = held ? held.page : zyLayer(4);
    if (!page || !zyPlan) { if (page) page.remove(); return; }
    const anims = [], keep = a => { anims.push(a); return a; };
    let pg = held ? held.pg : null, W = held ? held.W : null;
    if (!pg) {
      pg = zyPage(page, vw, vh);
      W = zyWorld(pg, pg.back, vw, vh);
      zyJungle(W.jungle, vw, vh, W.G, 0, 600, keep, zyRandom(4));
      keep(W.world.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'forwards' }));
    }
    // one group that holds the world and the ages above it, so the rise moves them together
    const stack = pin(svgEl('g', {}, pg.back));
    stack.appendChild(W.world);
    const cm = robot && robot.getScreenCTM ? robot.getScreenCTM() : null;
    const ages = zyAges(pg, stack, vw, vh, cm ? cm.b * 200 + cm.d * 200 + cm.f : vh * 0.6);
    const bay = robot ? bayBox(robot).bay : null;
    if (bay && bay.getBoundingClientRect) {
      // lifted, with its hangar hidden, so the world runs on behind the robot; a hole only where the bay can't be lifted
      if (bay.style) zyLift(bay, robot);
      else zyHole(pg, bay.getBoundingClientRect());
    }
    const fly = { page, pg, vw, vh, W, stack, H: ages.H };
    fly.timer = setTimeout(() => { if (zyFly === fly) zyFly = null; zyDropFly(fly); }, 30000);
    zyFly = fly;
    await Promise.all(anims.map(a => a.finished.catch(() => {})));
  }

  function dinoRoute({ stage, start, slot }) {
    if (!zyPlan || zyPlan.stage !== stage) zyPlan = zyLinePlan(stage, start, slot);
    return zyPlan.route;
  }

  // where each beast runs, against the guards: ahead or behind (in its own length), and how far down the ground
  const ZY_HERD = [[-0.2, 10], [-1.5, 4], [0.9, 14], [1.9, 6], [0.4, -0.55]];

  function dinoTrail({ overlay, pieces, stage, duration }) {
    const plan = zyPlan, fly = zyFly;
    zyPlan = null; zyFly = null;
    if (fly) clearTimeout(fly.timer);
    const group = svgEl('g', { 'aria-hidden': 'true' });
    overlay.insertBefore(group, pieces[0] || null);
    const defs = svgEl('defs', {}, group), prints = svgEl('g', {}, group);
    const [vw, vh] = zyView(), sc = clamp(Math.min(vw, vh) / 480, 0.75, 1.8), ps = 15 * sc;
    const rnd = zyRandom(65);
    const sr = plan ? plan.r : stage.getBoundingClientRect();
    // the rise: the stack sinks by H between the plan's two marks, eased in and out
    let riseAnim = null;
    if (fly && plan) {
      const [a, b] = plan.rise;
      riseAnim = fly.stack.animate([{ transform: 'translate(0px, 0px)' }, { transform: 'translate(0px, 0px)', offset: a, easing: 'cubic-bezier(.45,0,.55,1)' }, { transform: `translate(0px, ${px(fly.H)}px)`, offset: b }, { transform: `translate(0px, ${px(fly.H)}px)` }],
        { duration, easing: 'linear', fill: 'forwards' });
    }
    // the stampede: the five beasts run along the ground of the world below the guards (on the page, in the world's
    // group, so they sink away with it), kicking up dust
    const herdG = fly ? svgEl('g', {}, fly.W.world) : null, dustG = fly ? svgEl('g', {}, fly.W.world) : null, skyFx = fly ? svgEl('g', {}, fly.W.world) : null;
    const pdefs = fly ? fly.pg.defs : defs;
    const bs = clamp(Math.min(vw, vh) / 460, 0.8, 2.2);
    const herd = herdG ? ZY_BEASTS.map((B, i) => ({ i, B, s: bs * (i === 0 ? 1.2 : i === 1 ? 1.1 : 0.95), node: zyBeast(herdG, i, bs * (i === 0 ? 1.2 : i === 1 ? 1.1 : 0.95)), x: null, dust: 0 })) : [];
    herd.forEach(h => h.node.setAttribute('opacity', '0'));
    function centre(pc, f) {
      const cs = typeof getComputedStyle === 'function' ? getComputedStyle(pc) : null, mt = cs && cs.transform;
      const mm = mt && /matrix\(([^)]+)\)/.exec(mt), org = (pc.style.transformOrigin || '').match(/-?\d*\.?\d+/g);
      if (mm && org && org.length >= 2) {
        const v = mm[1].split(',').map(Number);
        if (v.length === 6 && v.every(Number.isFinite)) return { x: +org[0] + v[4], y: +org[1] + v[5] };
      }
      const q = plan ? zyPlanAt(plan, f) : { x: 0, y: 0 };
      return { x: q.x, y: q.y };
    }
    const start = performance.now();
    let alive = true, raf = 0, lastPrint = 0, side = 1, nPrint = 0, lastMeteor = 0, tailFill = '';
    function stamp(x, y, h, now) {
      const i = nPrint++ % 5, nx = -Math.sin(h), ny = Math.cos(h), off = side * ps * 0.7;
      side = -side;
      const g = svgEl('g', {}, prints), xx = x - Math.cos(h) * ps * 1.4 + nx * off, yy = y - Math.sin(h) * ps * 1.4 + ny * off;
      svgEl('circle', { cx: px(xx), cy: px(yy), r: px(ps * 1.5), fill: zyGlow(defs, ZY_GLOW[i]) }, g);
      zyPrint(g, ps, { fill: ZY_GLOW[i], stroke: ZY_IVORY, 'stroke-width': 1.5, transform: `translate(${px(xx)} ${px(yy)}) rotate(${px(deg(h) + 90)})` });
      g.animate([{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 0.85, offset: 0.4 }, { opacity: 0 }], { duration: 1900, easing: 'ease-out', fill: 'forwards' }).finished.then(() => g.remove(), () => g.remove());
      lastPrint = now;
    }
    function meteor(now) {
      if (!skyFx) return;
      const x0 = vw * (0.2 + rnd() * 0.9), y0 = -20 + rnd() * vh * 0.15, len = vh * (0.3 + rnd() * 0.25), a = Math.PI * (0.62 + rnd() * 0.1);
      const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len, g = pin(svgEl('g', {}, skyFx));
      const tail = 70 * sc;
      svgEl('path', { d: `M0 0 L${px(-tail)} 0`, stroke: tailFill || (tailFill = zyLinear(pdefs, [[0, '#ffe8b0', 1], [1, '#ff8a4a', 0]], 0, 0, 1, 0)), 'stroke-width': px(3 * sc), 'stroke-linecap': 'round' }, g);
      svgEl('circle', { r: px(4 * sc), fill: '#fff6d6' }, g);
      svgEl('circle', { r: px(12 * sc), fill: zyGlow(pdefs, '#ffcf8a') }, g);
      const r = deg(a);
      g.animate([{ transform: TF(x0, y0, 1, r), opacity: 0 }, { transform: TF(x0 + (x1 - x0) * 0.1, y0 + (y1 - y0) * 0.1, 1, r), opacity: 1, offset: 0.1 }, { transform: TF(x1, y1, 1, r), opacity: 0 }], { duration: 900 + rnd() * 400, easing: 'ease-in', fill: 'forwards' })
        .finished.then(() => g.remove(), () => g.remove());
      lastMeteor = now;
    }
    (function frame() {
      if (!alive) return;
      const now = performance.now(), f = clamp((now - start) / duration, 0, 1), q = plan ? zyPlanAt(plan, f) : { h: 0 };
      let cx = 0, cy = 0;
      pieces.forEach(pc => { const c = centre(pc, f); cx += c.x; cy += c.y; });
      cx /= pieces.length || 1; cy /= pieces.length || 1;
      // a glowing footprint every beat, while the part is out of the bench and not yet at the bay
      if (f > 0.03 && f < 0.93 && now - lastPrint > 360) stamp(cx, cy, q.h, now);
      const rise0 = plan ? plan.rise[0] : 0.4;
      if (f < rise0 + 0.05 && now - lastMeteor > 300) meteor(now);
      // the herd, under the guards on the plain: in from the left, running at the guards' pace, falling behind at
      // the climb (they sink with the world from there)
      if (fly) {
        const gx = sr.left + cx, G = fly.W.G, into = clamp(f / 0.06, 0, 1), lag = clamp((f - rise0 + 0.04) / 0.1, 0, 1);
        herd.forEach(h => {
          const [ax, dy] = ZY_HERD[h.i], target = gx + ax * h.B.len * h.s * 0.7 - lag * vw * 0.4;
          h.x = h.x == null ? -h.B.len * h.s : h.x + (target - h.x) * 0.08;
          const step = Math.sin(now / (90 + h.i * 12)), y = h.B.fly ? G * (1 + dy) + step * 10 * h.s : G + dy * sc - Math.abs(step) * 6 * h.s;
          h.node.setAttribute('transform', `translate(${px(h.x)} ${px(y)}) rotate(${px(h.B.fly ? step * 4 : step * 3)}) scale(${h.s.toFixed(3)} ${(h.B.fly ? h.s * (0.72 + 0.28 * Math.abs(step)) : h.s).toFixed(3)})`);
          h.node.setAttribute('opacity', px(into));
          if (!h.B.fly && dustG && now - h.dust > 240 && into > 0.5 && lag < 1) {
            h.dust = now;
            const puff = pin(svgEl('circle', { r: 10, fill: zyGlow(pdefs, '#c8a678', [[0, 0.65], [0.6, 0.25], [1, 0]]) }, dustG)), xx = h.x - h.B.len * h.s * 0.4;
            puff.animate([{ transform: TF(xx, G + 4, 0.6 * h.s), opacity: 0.8 }, { transform: TF(xx - 50 * h.s, G - 20 * h.s, 2.6 * h.s), opacity: 0 }], { duration: 750, easing: 'ease-out', fill: 'forwards' })
              .finished.then(() => puff.remove(), () => puff.remove());
          }
        });
      }
      raf = requestAnimationFrame(frame);
    })();
    return () => {
      alive = false; cancelAnimationFrame(raf);
      if (riseAnim) { try { riseAnim.finish(); } catch (e) { /* gone */ } }
      if (herdG) herdG.remove();
      // the flight overlay hides at contact, so the last footprints fade on a layer of their own
      const layer = svgEl('svg', { 'aria-hidden': 'true' });
      layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:6';
      stage.appendChild(layer); layer.appendChild(group);
      group.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' }).finished.then(() => layer.remove(), () => layer.remove());
      // today's sky stays up for the landing, which takes it over at contact; if no landing does, it fades
      if (fly) {
        clearTimeout(fly.timer);
        zyLand = fly;
        fly.timer = setTimeout(() => {
          if (zyLand !== fly) return;
          zyLand = null;
          zyShowArt(900);
          fly.page.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' }).finished.then(() => fly.page.remove(), () => fly.page.remove());
        }, 1500);
      }
    };
  }

  // ---------- landing ----------

  // Zyuranger landing (robot units, the bay's 400 x 560 drawing, from contact): the bay turns into a dig pit (today's
  // sky above a ground line, rock layers below it with fossils, an excavation grid of strings and pegs), and the same
  // layers run on across the page round it; the thigh guards are stone fossils, they rise and come down one after the
  // other, each with a stomp that cracks the ground and jolts the page; the five beasts walk in and circle round the
  // robot to their places and bow; the stone cracks and falls away from the coloured armour; the jungle grows back over
  // the page, vines and ferns, then withers as everything fades out together.
  const ZYL = { pit: 100, pitMs: 900, rise: 0, riseMs: 500, stomp: [1100, 1750], walk: [2500, 2800, 3150, 3400, 3700], walkMs: 2600, bow: 6500, bowMs: 900,
    crack: 7300, crackMs: 560, split: 8000, jungle: 8600, jungleMs: 2000, wither: 11000, witherMs: 1400, fadeOut: 11900, end: 13000 };
  const ZY_STATIONS = [62, 118, 34, 146, null];                            // where each beast ends, on the ellipse round the robot (degrees, front half)

  function dinoLanding({ robot, part: flown }) {
    const L = ZYL, anims = [], keep = a => { anims.push(a); return a; };
    const o = ms => clamp(ms / L.end, 0, 1);
    const { vb, bay: owner } = bayBox(robot);
    zyLift(owner, robot);
    const part = robot.querySelector('[data-part-number="13"]') || flown;
    // visibility, not opacity: the install job puts the part's opacity back when it ends, which in the app is at contact
    if (part) part.style.visibility = 'hidden';
    const layer = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, robot);
    const ldefs = svgEl('defs', {}, layer);
    const bayEl = robot.parentNode && robot.parentNode.namespaceURI === robot.namespaceURI ? robot.parentNode : null;
    const back = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    if (bayEl) bayEl.insertBefore(back, robot); else robot.insertBefore(back, robot.firstChild);
    const left = vb.x, top = vb.y, bottom = vb.y + vb.height, W = vb.width, rnd = zyRandom(1992);
    const m = robot.getScreenCTM ? robot.getScreenCTM() : null;
    const [vw, vh] = zyView();
    // the ground line, in screen pixels: level with the robot's chest
    const S2 = (x, y) => m ? [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f] : [x, y];
    const Gs = m ? S2(200, 200)[1] : vh * 0.4, ds = m ? Math.abs(m.d) || 1 : 1;

    // the dig pit: the bay is see-through (its hangar hidden), so the page's sky and rock behind it are the pit's;
    // only where there is no page are they drawn in the bay itself
    const pit = svgEl('g', {}, back), pitScene = svgEl('g', {}, pit);
    const drawScene = (parent, defs) => {
      zySkyRect(parent, defs, -60, -60, vw + 120, Gs + 64, ZY_TODAY);
      zyBands(parent, -60, vw + 60, Gs, vh + 60, 3013, { n: 8, grass: true, shift: 1 });
    };
    // the excavation grid: strings between pegs over the pit floor, a sieve and a trowel by the robot's feet
    const grid = svgEl('g', { stroke: '#f2e6c8', 'stroke-width': 1.4, opacity: 0.8 }, pit);
    const gTop = Math.max(top, (Gs - (m ? m.f : 0)) / ds) + 30;
    for (let x = left + 20; x < left + W; x += 60) { svgEl('path', { d: `M${px(x)} ${px(gTop)} L${px(x)} ${px(bottom)}` }, grid); svgEl('rect', { x: px(x - 3), y: px(gTop - 8), width: 6, height: 12, fill: '#b2763a', stroke: 'none' }, grid); }
    for (let y = gTop; y < bottom; y += 56) svgEl('path', { d: `M${px(left)} ${px(y)} L${px(left + W)} ${px(y)}` }, grid);
    svgEl('path', { d: `M${px(left + 40)} ${px(bottom - 26)} l26 -8 l6 6 l-26 10 Z M${px(left + 66)} ${px(bottom - 34)} l14 -5`, fill: '#c9ced6', stroke: '#5a5f66', 'stroke-width': 1.4 }, pit);
    keep(pit.animate([{ opacity: 0 }, { opacity: 0, offset: o(L.pit) }, { opacity: 1, offset: o(L.pit + L.pitMs) }, { opacity: 1, offset: o(L.fadeOut) }, { opacity: 0 }], { duration: L.end, easing: 'linear', fill: 'both' }));

    // the stone guards: the guards' own outline in stone, with fossil ridges and speckles, each in four pieces that
    // break away; they rise from where they landed, then come down one after the other with a stomp
    const guards = svgEl('g', {}, layer), stones = [];
    const stoneFill = zyLinear(ldefs, [[0, '#cfc6b2'], [0.5, '#a99f8a'], [1, '#857b68']], 0, 0, 0.4, 1);
    [-1, 1].forEach((side, gi) => {
      const pts = side < 0 ? ZY_GUARD : ZY_GUARD.map(([x, y]) => [400 - x, y]).reverse(), d = zyPoly(pts);
      const cx = side < 0 ? 167 : 233, cy = 350, hg = pin(svgEl('g', {}, guards)), pieces = [];
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([qx, qy]) => {
        const cid = randomId('zy-q-');
        svgEl('rect', { x: qx < 0 ? cx - 60 : cx, y: qy < 0 ? cy - 80 : cy, width: 60, height: 80 }, svgEl('clipPath', { id: cid, clipPathUnits: 'userSpaceOnUse' }, ldefs));
        const pc = svgEl('g', {}, hg), piece = svgEl('g', { 'clip-path': `url(#${cid})` }, pc);
        svgEl('path', { d, fill: stoneFill, stroke: '#4d463a', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, pc);
        const sid = randomId('zy-sc-');
        svgEl('path', { d }, svgEl('clipPath', { id: sid, clipPathUnits: 'userSpaceOnUse' }, ldefs));
        const tex = svgEl('g', { 'clip-path': `url(#${sid})` }, piece);
        for (let s = 0; s < 3; s++) svgEl('path', { d: `M${cx - 22 + s * 6} ${cy + 30 - s * 4} Q${cx - 4 + s * 4} ${cy - 20 - s * 6} ${cx + 22} ${cy - 40 + s * 10}`, fill: 'none', stroke: '#6e6554', 'stroke-width': 3, opacity: 0.55 }, tex);
        for (let s = 0; s < 10; s++) svgEl('circle', { cx: px(cx - 20 + rnd() * 40), cy: px(cy - 40 + rnd() * 80), r: px(0.8 + rnd() * 1.6), fill: '#5d5648', opacity: 0.5 }, tex);
        pin(pc);
        pieces.push({ pc, qx, qy });
      });
      // the cracks that run over the stone before it breaks
      const crack = svgEl('path', { d: `M${cx} ${cy - 44} L${cx - 4} ${cy - 16} L${cx + 5} ${cy + 2} L${cx - 3} ${cy + 22} L${cx + 2} ${cy + 46} M${cx - 18} ${cy} L${cx + 18} ${cy + 4}`, fill: 'none', stroke: '#fff3c8', 'stroke-width': 2.2, 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, hg);
      keep(crack.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 1, offset: o(L.crack + gi * 100) }, { strokeDashoffset: 0, offset: o(L.crack + gi * 100 + L.crackMs) }, { strokeDashoffset: 0, offset: o(L.split) }, { strokeDashoffset: 0, opacity: 0, offset: o(L.split + 1) }, { strokeDashoffset: 0, opacity: 0 }],
        { duration: L.end, easing: 'linear', fill: 'both' }));
      // the rise and the stomp: up and hover, then down hard with a squash
      const P = (dy, s = 1, sy = s) => `translate(${px(cx)}px, ${px(cy + dy)}px) scale(${s.toFixed(3)}, ${sy.toFixed(3)}) translate(${px(-cx)}px, ${px(-cy)}px)`, st = L.stomp[gi];
      keep(hg.animate([{ transform: P(0), offset: 0, easing: 'cubic-bezier(.1,.8,.3,1)' }, { transform: P(-34), offset: o(L.riseMs) }, { transform: P(-40), offset: o((L.riseMs + st) / 2), easing: 'ease-in-out' },
        { transform: P(-46), offset: o(st - 140), easing: 'cubic-bezier(.7,0,1,.6)' }, { transform: P(6, 1.08, 0.9), offset: o(st) }, { transform: P(0), offset: o(st + 180) }, { transform: P(0) }],
      { duration: L.end, easing: 'linear', fill: 'both' }));
      // the break: the pieces fall away, each spinning off to its own side
      pieces.forEach(({ pc, qx, qy }, k) => {
        const dx = qx * (20 + rnd() * 30), dy = 90 + rnd() * 60, r = qx * (30 + rnd() * 60);
        pc.style.transformOrigin = `${cx + qx * 10}px ${cy + qy * 20}px`;
        keep(pc.animate([{ transform: 'translate(0px, 0px) rotate(0deg)', opacity: 1 }, { transform: 'translate(0px, 0px) rotate(0deg)', opacity: 1, offset: o(L.split) },
          { transform: `translate(${px(dx * 0.4)}px, -10px) rotate(${px(r * 0.2)}deg)`, opacity: 1, offset: o(L.split + 160) }, { transform: `translate(${px(dx)}px, ${px(dy)}px) rotate(${px(r)}deg)`, opacity: 0, offset: o(L.split + 900 + k * 40) },
          { transform: `translate(${px(dx)}px, ${px(dy)}px) rotate(${px(r)}deg)`, opacity: 0 }], { duration: L.end, easing: 'linear', fill: 'both' }));
      });
      stones.push({ cx, cy, side });
    });
    let revealTimer = 0;
    if (part) revealTimer = setTimeout(() => { part.style.visibility = ''; }, L.split);
    // the armour shows: a glint and sparks in the five colours off each guard
    stones.forEach(({ cx, cy }, gi) => {
      const g = pin(svgEl('circle', { r: 40, fill: zyGlow(ldefs, ZY_GREEN), opacity: 0 }, layer));
      keep(g.animate([{ transform: TF(cx, cy, 0.4), opacity: 1 }, { transform: TF(cx, cy, 1.9), opacity: 0 }], { duration: 800, delay: L.split + gi * 60, easing: 'ease-out', fill: 'forwards' }));
      for (let k = 0; k < 10; k++) {
        const a = k / 10 * Math.PI * 2 + rnd() * 0.4, sp = pin(svgEl('circle', { r: 2.6, fill: ZY_GLOW[k % 5], opacity: 0 }, layer)), d = 40 + rnd() * 30;
        keep(sp.animate([{ transform: TF(cx, cy, 1), opacity: 1 }, { transform: TF(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 0.4), opacity: 0 }], { duration: 650, delay: L.split + 60 + gi * 60, easing: 'ease-out', fill: 'forwards' }));
      }
    });

    // the page: today's sky and the rock round the bay, the cracks of each stomp, the beasts and the jungle
    const fly = zyLand;
    if (fly) { clearTimeout(fly.timer); zyLand = null; }
    const backPage = m ? zyLayer(4) : null, front = m ? zyLayer(null) : null;
    const br = owner && owner.getBoundingClientRect ? owner.getBoundingClientRect() : null;
    // the flight's page stays up over the landing's own (both under the lifted bay, which shows them through it), and
    // fades off it; the landing's is there at full strength from contact
    if (!(backPage && front && br)) {
      if (m) {
        const det = m.a * m.d - m.b * m.c || 1, ia = m.d / det, ib = -m.b / det, ic = -m.c / det, id = m.a / det;
        const ie = -(ia * m.e + ic * m.f), iff = -(ib * m.e + id * m.f);
        drawScene(svgEl('g', { transform: `matrix(${[ia, ib, ic, id, ie, iff].map(v => +v.toFixed(6)).join(' ')})` }, pitScene), ldefs);
      } else drawScene(pitScene, ldefs);
    }
    // the hangar comes back into the bay as everything else fades out
    const artTimer = setTimeout(() => zyShowArt(L.end - L.fadeOut), L.fadeOut);
    if (fly) {
      if (backPage) fly.page.parentNode.appendChild(fly.page);
      fly.page.animate([{ opacity: 1 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], { duration: 1000, easing: 'ease-in', fill: 'forwards' }).finished.then(() => fly.page.remove(), () => fly.page.remove());
    }
    if (backPage && front && br) {
      const pg = zyPage(backPage, vw, vh);
      const scene = svgEl('g', {}, pg.back);
      drawScene(scene, pg.defs);
      keep(scene.animate([{ opacity: fly ? 1 : 0 }, { opacity: 1, offset: o(700) }, { opacity: 1, offset: o(L.fadeOut) }, { opacity: 0 }], { duration: L.end, easing: 'linear', fill: 'both' }));
      const fdefs = svgEl('defs', {}, front), fg = svgEl('g', {}, front), crackG = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, fg);
      const beastG = svgEl('g', {}, fg), jungleG = svgEl('g', {}, fg);
      const sc = clamp(Math.min(vw, vh) / 480, 0.75, 1.8);
      const rb = robot.getBoundingClientRect ? robot.getBoundingClientRect() : br, rh = rb.height || br.height, rw = rb.width || br.width;
      const fy = S2(200, 548)[1], [rcx] = S2(200, 280);

      // the stomps: each guard comes down with a jolt of the page and the bay, dust off the robot's feet, and cracks
      // that split out across the rock on both sides
      L.stomp.forEach((t, gi) => {
        const [gx] = S2(stones[gi].cx, 350);
        zyShake([pg.back, owner && owner.style ? owner : null, fg], t, 520, 9 * sc, keep, 70 + gi);
        for (let k = 0; k < 8; k++) {
          const a = Math.PI + k / 7 * Math.PI, puff = pin(svgEl('circle', { r: 14, fill: zyGlow(fdefs, '#c8a678', [[0, 0.7], [0.6, 0.3], [1, 0]]), opacity: 0 }, crackG));
          keep(puff.animate([{ transform: TF(gx, fy, 0.6 * sc), opacity: 0.85 }, { transform: TF(gx + Math.cos(a) * rw * 0.5, fy + Math.sin(a) * 30 * sc, 2.4 * sc), opacity: 0 }], { duration: 750, delay: t, easing: 'ease-out', fill: 'forwards' }));
        }
        [-1, 1].forEach(dir => {
          let x = gx, y = fy, d = `M${px(x)} ${px(y)}`;
          const branch = [];
          for (let s = 0; s < 9; s++) { x += dir * (vw * 0.05 + rnd() * vw * 0.03); y += (rnd() - 0.35) * 28 * sc; d += ` L${px(x)} ${px(y)}`; if (s % 3 === 1) branch.push([x, y]); }
          branch.forEach(([bx, by]) => { d += ` M${px(bx)} ${px(by)} l${px(dir * 30 * sc)} ${px(24 * sc * (rnd() < 0.5 ? 1 : -1))} l${px(dir * 20 * sc)} ${px(10 * sc)}`; });
          [['#1e0e0a', 5 * sc, 1], ['#ffb070', 1.6 * sc, 0.9]].forEach(([col, w, op]) => {
            const c = svgEl('path', { d, stroke: col, 'stroke-width': px(w), pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1, opacity: op }, crackG);
            keep(c.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 420, delay: t + 20, easing: 'ease-out', fill: 'forwards' }));
          });
        });
      });
      keep(crackG.animate([{ opacity: 1 }, { opacity: 1, offset: o(L.jungle) }, { opacity: 0, offset: o(L.jungle + 900) }, { opacity: 0 }], { duration: L.end, easing: 'linear', fill: 'both' }));

      // the beasts gather: each walks in from the nearer screen edge along the ground in front of the bay, round the
      // front of the robot on an ellipse to its place, turns to face the robot and bows; the Pteranodon circles over
      // the robot's head and hovers there to bow
      const bs = clamp(rh / 600, 0.55, 1.5), erx = Math.max(rw * 0.5, Math.min(vw * 0.42, rw * 0.95)), ery = Math.max(10, rh * 0.06);
      ZY_BEASTS.forEach((B, i) => {
        const s = bs * (i === 0 ? 1.2 : i === 1 ? 1.1 : 0.95), node = pin(zyBeast(beastG, i, s)), t = L.walk[i], frames = [];
        node.style.opacity = '0';
        if (B.fly) {
          const hx = rcx, hy = S2(200, 40)[1] - 40 * s, R = rw * 0.55, n = 16;
          for (let k = 0; k <= n; k++) { const u = k / n, a = Math.PI + u * Math.PI * 2.5, x = hx + Math.cos(a) * R * (1 - u * 0.7), y = hy + Math.sin(a) * R * 0.3 * (1 - u * 0.7) - (1 - u) * vh * 0.2; frames.push({ transform: TF(x, y, (Math.sin(a) > 0 ? -1 : 1) * s, 0, s * (0.75 + 0.25 * Math.abs(Math.cos(u * 30)))), opacity: 1, offset: u * 0.8 }); }
          frames.unshift({ transform: frames[0].transform, opacity: 0, offset: 0 });
          frames.push({ transform: TF(hx, hy, s, 0, s), opacity: 1, offset: 1 });
          keep(node.animate(frames, { duration: L.walkMs + 600, delay: t, easing: 'linear', fill: 'both' }));
          keep(node.animate([{ transform: TF(hx, hy, s, 0, s) }, { transform: TF(hx, hy + 16 * s, s, 14, s * 0.85), offset: 0.45 }, { transform: TF(hx, hy + 16 * s, s, 14, s * 0.85), offset: 0.7 }, { transform: TF(hx, hy, s, 0, s) }],
            { duration: L.bowMs * 1.6, delay: L.bow, easing: 'ease-in-out', fill: 'none' }));
          keep(node.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, delay: L.wither, fill: 'forwards' }));
          return;
        }
        const ang = ZY_STATIONS[i] * Math.PI / 180, fromLeft = Math.cos(ang) < 0, edge = B.len * s * 0.55, ex = clamp(rcx + Math.cos(ang) * erx, edge, vw - edge), ey = fy + Math.sin(ang) * ery;
        const sideA = fromLeft ? Math.PI : 0, x0 = fromLeft ? -B.len * s : vw + B.len * s, n = 12;
        const pts = [];
        const side0 = clamp(rcx + Math.cos(sideA) * erx, edge, vw - edge);
        for (let k = 0; k <= n; k++) pts.push([x0 + (side0 - x0) * k / n, fy]);
        // round the front of the ellipse from the side to the station (sin > 0 is the front, below the robot's middle)
        for (let k = 1; k <= n; k++) { const a = sideA + (ang - sideA) * k / n; pts.push([clamp(rcx + Math.cos(a) * erx, edge, vw - edge), fy + Math.sin(a) * ery]); }
        pts[pts.length - 1] = [ex, ey];
        const face = ex < rcx ? 1 : -1;
        pts.forEach(([x, y], k) => {
          const u = k / (pts.length - 1), nx = k < pts.length - 1 ? pts[k + 1][0] : x, dir = k < pts.length - 1 ? (nx >= x ? 1 : -1) : face;
          frames.push({ transform: TF(x, y - (k % 2 ? 4 * s : 0), dir * s, 0, s), opacity: k ? 1 : 0, offset: u });
        });
        keep(node.animate(frames, { duration: L.walkMs, delay: t, easing: 'linear', fill: 'both' }));
        // the bow: the beast dips its head towards the robot and comes back up
        keep(node.animate([{ transform: TF(ex, ey, face * s, 0, s) }, { transform: TF(ex, ey, face * s, face * 16, s * 0.94), offset: 0.4 }, { transform: TF(ex, ey, face * s, face * 16, s * 0.94), offset: 0.7 }, { transform: TF(ex, ey, face * s, 0, s) }],
          { duration: L.bowMs * 1.6, delay: L.bow + i * 70, easing: 'ease-in-out', fill: 'none' }));
        keep(node.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, delay: L.wither + i * 60, fill: 'forwards' }));
      });

      // the jungle reclaims the page: vines creep in from the edges with leaves along them, ferns unfurl in the
      // corners; then everything browns, droops and fades
      jungleG.style.fill = '#3f7d3a'; jungleG.style.stroke = '#2f6b34';
      for (let k = 0; k < 8; k++) {
        const fromLeft = k % 2 === 0, y0 = vh * (0.08 + (k >> 1) * 0.24 + rnd() * 0.06), x0 = fromLeft ? -10 : vw + 10, dir = fromLeft ? 1 : -1, len = vw * (0.22 + rnd() * 0.14);
        const pts = [];
        for (let n = 0; n <= 10; n++) { const u = n / 10; pts.push([x0 + dir * len * u, y0 + Math.sin(u * Math.PI * 2 + k) * 26 * sc + u * u * 40 * sc]); }
        const d = 'M' + pts.map(([x, y]) => `${px(x)} ${px(y)}`).join(' L'), t = L.jungle + k * 160;
        const vine = svgEl('path', { d, fill: 'none', 'stroke-width': px(3.4 * sc), pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, jungleG);
        keep(vine.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: L.jungleMs, delay: t, easing: 'ease-out', fill: 'forwards' }));
        pts.forEach(([x, y], n) => {
          if (!n) return;
          const leaf = pin(svgEl('path', { d: 'M0 0 Q6 -10 0 -20 Q-6 -10 0 0 Z', stroke: 'none' }, jungleG)), r = (n % 2 ? 50 : -50) + dir * 20;
          keep(leaf.animate([{ transform: TF(x, y, 0, r), opacity: 0 }, { transform: TF(x, y, 1.4 * sc, r), opacity: 1 }], { duration: 380, delay: t + L.jungleMs * n / 10 * 0.8, easing: 'cubic-bezier(.3,1.6,.5,1)', fill: 'both' }));
        });
      }
      const plants = zyJungle(jungleG, vw, vh, vh + 8, L.jungle + 300, L.jungleMs, keep, rnd, sc, true);
      keep(jungleG.animate([{ fill: '#3f7d3a', stroke: '#2f6b34' }, { fill: '#3f7d3a', stroke: '#2f6b34', offset: o(L.wither) }, { fill: '#8a6a30', stroke: '#6a4a26', offset: o(L.wither + L.witherMs) }, { fill: '#8a6a30', stroke: '#6a4a26' }],
        { duration: L.end, easing: 'linear', fill: 'both' }));
      plants.forEach(p => keep(p.g.animate([{ transform: TF(p.x, p.y, p.s, 0) }, { transform: TF(p.x, p.y, p.s * 0.95, p.side * 26, p.s * 0.6) }], { duration: L.witherMs, delay: L.wither, easing: 'ease-in', fill: 'forwards' })));
      keep(fg.animate([{ opacity: 1 }, { opacity: 1, offset: o(L.fadeOut) }, { opacity: 0 }], { duration: L.end, fill: 'both' }));
    }
    return Promise.allSettled(anims.map(x => x.finished)).then(() => {
      clearTimeout(revealTimer); clearTimeout(artTimer);
      if (part) part.style.visibility = '';
      layer.remove(); back.remove();
      zyDrop();
      if (backPage) backPage.remove();
      if (front) front.remove();
    });
  }

  // click: the dig site, the amber cracked open, the jungle and the volcano, the five footprints, the guardian parade,
  // the claw marks; flight: the stampede under meteors, the rise through the ages, the glowing footprints; landing:
  // the dig pit, the stone guards' stomps, the beasts' bow, the stone breaking off the armour, the jungle's return
  themes.zyuranger = { charge: dinoClick, flight: { duration: ZY_FLY.duration, cue: dinoCue, route: dinoRoute, easing: 'linear', wake: false, trail: dinoTrail, land: dinoLanding } };
})(typeof window !== 'undefined' ? window : globalThis);
