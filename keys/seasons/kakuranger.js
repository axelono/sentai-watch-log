// Kakuranger (1994), a new key (Axel, 2026-12-12: all 18 picks). Premise only: five young ninja (red, white, yellow,
// blue, black) who fight yokai with ninja arts. The whole moment happens on one giant handscroll painted in ink, which
// unrolls out of the key's folded corner, stays up as the world through the flight and rolls shut at the very end.
// Click: the scroll unrolls across the page from the folded corner, a moonlit town painted on it; a smoke bomb lands
// on the key and the page fills with smoke, the key vanishing and coming back as it clears; the smoke leaves us
// behind paper sliding screens, lit warm, with ninja shadows dashing past and the shadows of yokai creeping in from
// the edges; the screens slide open and the yokai themselves creep into the margins of the painting; each brush cut
// flies off the key and paints one ninja in their own colour on the rooftops; the shuriken on the key spins loose,
// slices round the page past every yokai and comes home; a huge red seal stamps the scroll and its ink runs to the
// key's socket; the ninja leap off the top of the page. Flight: the boot shells run along the painted rooftops under
// the moon, vanish in smoke and reappear further on, ride a giant spinning shuriken round the outline of a huge
// four-point star framing the seal, painting it in ink on the scroll (it fills and glints when it closes), and then
// glide on a huge ninja kite across the sky. Landing: a
// castle roof rises under the robot's feet, the five ninja drop back in and crouch round it, the yokai creep close,
// the boots arrive in a puff of smoke and two red seals stamp them, the yokai scatter, and the scroll rolls shut
// across the page, taking the painting with it.
// Registers its theme in SentaiKeyTurnKit.themes; keys/key-turn.js plays it (see docs/DESIGN.md, "Part install").
(function (root) {
  'use strict';
  const { themes, svgEl, randomId, bayBox, pageLayer } = root.SentaiKeyTurnKit;

  const KK_TEAM = ['#d8322a', '#f3f0e8', '#f0c02c', '#2f6fd6', '#2b2933'];   // red, white, yellow, blue, black
  const KK_RIM = ['#ffd0c4', '#3a3446', '#7a5a08', '#cfe0ff', '#b9a8e6'];    // an edge for each, to read on paper and on ink
  const KK_GLOW = ['#ff8a70', '#ffffff', '#ffe27a', '#8fb8ff', '#b49cff'];   // the colours as light
  const KK_INK = '#1d1a26', KK_PAPER = '#efe4cb', KK_SEAL = '#c42a22', KK_SEAL_DK = '#7a1410', KK_ACCENT = '#69BAFF';
  const KK_MOON = '#fff6dc', KK_SMOKE = '#e8e4ee', KK_NIGHT = '#2c2752', KK_LINE = '#5b4a7e';
  const KK_SOCKET = [120, 124], KK_FOLD = [204, 36], KK_FOLD_D = 'M184 16 V56 H224 Z';
  const KK_MARKS = [52, 82, 112, 142, 172].map(y => [45, y]);                    // the brush cuts' middles
  const KK_BOOT = [[132, 482], [186, 482], [192, 493], [192, 502], [198, 513], [198, 531], [193, 535], [122, 535], [118, 530], [121, 515], [126, 508]];
  // where each member stands in the row, left to right: blue, white, red, yellow, black (red in the middle)
  const KK_ROW = [3, 1, 0, 2, 4];

  const px = v => (+v).toFixed(1);
  const pin = node => { node.style.transformBox = 'view-box'; node.style.transformOrigin = '0px 0px'; return node; };
  const TF = (x, y, s = 1, r = 0, sy = Math.abs(s)) => `translate(${px(x)}px, ${px(y)}px) rotate(${px(r)}deg) scale(${(+s).toFixed(3)}, ${(+sy).toFixed(3)})`;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = u => { u = clamp(u, 0, 1); return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; };
  function kkRandom(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  // a soft fill for glows and smoke: a radial fade to clear, in place of a blur filter
  function kkGlow(defs, colour, stops) {
    const id = randomId('kk-glow-'), g = svgEl('radialGradient', { id }, defs);
    (stops || [[0, 1], [0.45, 0.7], [0.75, 0.25], [1, 0]]).forEach(([off, op]) => svgEl('stop', { offset: off, 'stop-color': colour, 'stop-opacity': op }, g));
    return `url(#${id})`;
  }
  function kkLinear(defs, stops, x1, y1, x2, y2) {
    const id = randomId('kk-lin-'), g = svgEl('linearGradient', { id, x1, y1, x2, y2 }, defs);
    stops.forEach(([off, c, op]) => svgEl('stop', { offset: off, 'stop-color': c, 'stop-opacity': op == null ? 1 : op }, g));
    return `url(#${id})`;
  }
  function kkLayer(z) { const p = pageLayer(); if (p && z != null) p.style.zIndex = String(z); return p; }
  const kkView = () => [typeof innerWidth === 'number' ? innerWidth : 800, typeof innerHeight === 'number' ? innerHeight : 600];
  // a path's points mapped through f: every command (absolute or relative M L H V Q C S T Z) is tracked from the
  // current point and written back absolute, H and V as L, so no coordinate is left in the path's own units
  function kkMapPath(d, f) {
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
  const kkPoly = pts => 'M' + pts.map(([x, y]) => `${px(x)} ${px(y)}`).join(' L') + ' Z';
  const kkLine = pts => 'M' + pts.map(([x, y]) => `${px(x)} ${px(y)}`).join(' L');
  const kkDot = (x, y, r) => `M${px(x - r)} ${px(y)} a${px(r)} ${px(r)} 0 1 0 ${px(2 * r)} 0 a${px(r)} ${px(r)} 0 1 0 ${px(-2 * r)} 0 Z`;
  // a four-pointed star round cx cy, its first point straight up (the key's shuriken has r = 0.29 R)
  function kkStar4(cx, cy, R, r) {
    const pts = [];
    for (let k = 0; k < 8; k++) { const a = (-90 + k * 45) * Math.PI / 180, rr = k % 2 ? r : R; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    return pts;
  }

  // The page: a layer at z-index 4, above the bench and the bay but under the flying part (its overlay is at 5).
  // Everything on it sits in one group behind a clip path, an outline of the window with holes cut (even-odd) where
  // the key shows through.
  function kkPage(page, vw, vh) {
    const defs = svgEl('defs', {}, page), id = randomId('kk-page-'), m = 60;
    const outer = `M${-m} ${-m} H${px(vw + m)} V${px(vh + m)} H${-m} Z`, holes = [];
    const cut = svgEl('path', { d: outer, 'clip-rule': 'evenodd' }, svgEl('clipPath', { id, clipPathUnits: 'userSpaceOnUse' }, defs));
    const back = svgEl('g', { 'clip-path': `url(#${id})` }, page);
    return { page, defs, back, m, cut(d) { holes.push(d); cut.setAttribute('d', outer + ' ' + holes.join(' ')); }, uncut() { holes.length = 0; cut.setAttribute('d', outer); } };
  }
  // While the scroll is up, the bay is lifted above the page (z-index 5 against the page's 4) and the hangar drawn
  // behind the robot is hidden, so the robot stands in the painting, not in a box. Put back as the scroll rolls shut
  // (the hangar fades in), or after four minutes.
  let kkLifted = null;
  function kkLift(bay, robot) {
    if (!bay || !bay.style) return;
    if (!kkLifted || kkLifted.bay !== bay) {
      kkDrop();
      kkLifted = { bay, position: bay.style.position, zIndex: bay.style.zIndex, art: [] };
      bay.style.position = 'relative'; bay.style.zIndex = '5';
    }
    let own = robot;
    while (own && own.parentNode && own.parentNode !== bay) own = own.parentNode;
    if (own && own.parentNode === bay && !kkLifted.art.length) {
      for (let n = bay.firstElementChild; n && n !== own; n = n.nextElementSibling) {
        if (!n.style || n.tagName === 'defs' || n.tagName === 'title') continue;
        kkLifted.art.push({ n, v: n.style.visibility });
        n.style.visibility = 'hidden';
      }
    }
    clearTimeout(kkLifted.timer);
    kkLifted.timer = setTimeout(kkDrop, 240000);
  }
  function kkShowArt(ms) {
    const l = kkLifted;
    if (!l) return;
    l.art.forEach(({ n, v }) => {
      n.style.visibility = v;
      if (ms && n.animate) n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, easing: 'ease-in-out' });
    });
    l.art = [];
  }
  function kkDrop() {
    const l = kkLifted;
    if (!l) return;
    kkShowArt(0);
    kkLifted = null; clearTimeout(l.timer);
    l.bay.style.position = l.position; l.bay.style.zIndex = l.zIndex;
  }
  function kkFindBay() {
    const doc = root.document, robot = doc && doc.querySelector ? doc.querySelector('svg[data-era] svg[data-robot]') : null;
    const bay = robot && robot.ownerSVGElement;
    return bay && bay.style ? { bay, robot } : null;
  }
  function kkShake(nodes, t, ms, amp, keep, seed) {
    const rnd = kkRandom(seed || 61), frames = [];
    for (let n = 0; n <= 14; n++) {
      const a = amp * (1 - n / 14);
      frames.push({ transform: n === 14 ? 'translate(0px, 0px)' : `translate(${px((rnd() * 2 - 1) * a)}px, ${px((rnd() * 2 - 1) * a)}px)` });
    }
    nodes.filter(Boolean).forEach(node => keep(node.animate(frames, { duration: ms, delay: t, easing: 'linear' })));
  }
  // run fn after ms of animation time (an animation, not a timer, so it keeps step when the preview slows things down)
  function kkAfter(parent, ms, fn) {
    const tick = svgEl('g', {}, parent);
    const a = tick.animate([{ opacity: 1 }, { opacity: 1 }], { duration: Math.max(1, ms) });
    a.finished.then(() => { tick.remove(); fn(); }, () => tick.remove());
    return a;
  }
  // fn(t) every frame, t read from an animation clock (so it keeps step with the preview's speed), until the clock
  // ends or node leaves the page; hands back a stop
  function kkDrive(node, clock, fn) {
    let raf = 0, on = true;
    const frame = () => {
      if (!on || !node.isConnected) return;
      fn(+clock.currentTime || 0);
      if (clock.playState !== 'finished') raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { on = false; cancelAnimationFrame(raf); };
  }
  // a puff of smoke at x y, about r across: soft balls that swell out, drift up and thin away
  function kkPuff(parent, defs, x, y, r, t, keep, rnd, opt = {}) {
    const g = svgEl('g', {}, parent), fill = kkGlow(defs, opt.colour || KK_SMOKE, [[0, 0.95], [0.55, 0.8], [1, 0]]), n = opt.n || 7, ms = opt.ms || 1100;
    for (let k = 0; k < n; k++) {
      const a = rnd() * Math.PI * 2, d = r * (0.12 + rnd() * 0.32), b = pin(svgEl('circle', { r: px(r * (0.32 + rnd() * 0.22)), fill, opacity: 0 }, g));
      const x1 = x + Math.cos(a) * d, y1 = y + Math.sin(a) * d * 0.7;
      keep(b.animate([{ transform: TF(x, y, 0.2), opacity: 0.95 }, { transform: TF(x1, y1, 1), opacity: 0.92, offset: 0.35 }, { transform: TF(x1 + (rnd() - 0.5) * r * 0.3, y1 - r * 0.4, 1.3), opacity: 0 }],
        { duration: ms * (0.8 + rnd() * 0.4), delay: t + rnd() * 80, easing: 'ease-out', fill: 'forwards' }));
    }
    return g;
  }

  // ---------- drawings ----------

  // A row of tiled roofs from x0 to x1, ridges about y, walls down to base: each roof sweeps up from upturned eaves
  // to a flat ridge, with tile lines and a few lit windows under the eaves.
  function kkRoofs(parent, x0, x1, y, h, base, rnd, ink, opt = {}) {
    const g = svgEl('g', {}, parent);
    let d = '', tiles = '', lit = '';
    for (let x = x0; x < x1;) {
      const w = h * (1.7 + rnd() * 1.5), ry = y + (rnd() - 0.5) * h * 0.22, eave = ry + h * 0.5, o = w * 0.12, up = h * 0.08;
      d += `M${px(x - o)} ${px(eave - up)} Q${px(x + w * 0.1)} ${px(eave)} ${px(x + w * 0.2)} ${px(ry)} H${px(x + w * 0.8)} Q${px(x + w * 0.9)} ${px(eave)} ${px(x + w + o)} ${px(eave - up)} `
        + `L${px(x + w + o * 0.4)} ${px(eave + h * 0.06)} H${px(x + w * 0.97)} V${px(base)} H${px(x + w * 0.03)} V${px(eave + h * 0.06)} H${px(x - o * 0.4)} Z `;
      if (opt.tiles) for (let k = 1; k < 9; k++) { const tx = x + w * (0.2 + k * 0.6 / 9), lean = (tx - (x + w / 2)) / w * h * 0.5; tiles += `M${px(tx)} ${px(ry + 2)} L${px(tx + lean)} ${px(eave - up * 0.5)} `; }
      if (opt.windows && rnd() < 0.55) { const ww = w * 0.16, wy = eave + h * 0.28; lit += `M${px(x + w * 0.3)} ${px(wy)} h${px(ww)} v${px(h * 0.24)} h${px(-ww)} Z `; if (rnd() < 0.5) lit += `M${px(x + w * 0.58)} ${px(wy)} h${px(ww)} v${px(h * 0.24)} h${px(-ww)} Z `; }
      x += w * (0.92 + rnd() * 0.35);
    }
    svgEl('path', { d, fill: ink }, g);
    if (tiles) svgEl('path', { d: tiles, fill: 'none', stroke: opt.tiles, 'stroke-width': 1.4, opacity: 0.7 }, g);
    if (lit) svgEl('path', { d: lit, fill: '#ffcf7a', opacity: 0.85 }, g);
    return g;
  }
  // soft rolling hills from x0 to x1 on base, ink fading into the mist below
  function kkHills(parent, defs, x0, x1, base, h0, h1, rnd, ink, op, foot) {
    let d = `M${px(x0)} ${px(foot)} L${px(x0)} ${px(base)} `, x = x0;
    while (x < x1) { const w = (h0 + rnd() * (h1 - h0)) * (2.2 + rnd() * 1.6), h = h0 + rnd() * (h1 - h0); d += `Q${px(x + w / 2)} ${px(base - h * 2)} ${px(x + w)} ${px(base)} `; x += w; }
    d += `L${px(x)} ${px(foot)} Z`;
    return svgEl('path', { d, fill: kkLinear(defs, [[0, ink, op], [0.6, ink, op * 0.5], [1, ink, 0]], 0, 0, 0, 1) }, parent);
  }
  // A yokai, facing us, feet (or its lowest point) on 0 0, about 130 tall at s = 1: a horned oni, a one-eyed paper
  // umbrella on one leg, a fox with its tails fanned, or a paper lantern with a split mouth. As ink, or as a shadow
  // on a paper screen (one flat dark fill, dim eyes). Its eyes are a group of their own, to brighten.
  function kkYokai(parent, defs, kind, s, shadow) {
    const g = svgEl('g', {}, parent), inner = svgEl('g', { transform: `scale(${s.toFixed(3)})` }, g);
    const line = { 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke' };
    const body = shadow ? { fill: '#3a2a30' } : Object.assign({ fill: KK_INK, stroke: KK_LINE, 'stroke-width': 2.5 }, line);
    const P = (d, a) => svgEl('path', Object.assign({ d }, a), inner);
    let eyes = [];
    if (kind === 'oni') {
      P('M-56 0 Q-68 -46 -46 -78 L-60 -126 L-30 -92 Q0 -104 30 -92 L60 -126 L46 -78 Q68 -46 56 0 Z', body);
      if (!shadow) {
        P('M-36 -78 L-8 -68 M36 -78 L8 -68', Object.assign({ fill: 'none', stroke: KK_LINE, 'stroke-width': 3 }, line));
        P('M-30 -32 Q0 -18 30 -32 Q0 -40 -30 -32 Z', { fill: KK_SEAL_DK });
        P('M-26 -33 L-20 -16 L-14 -32 Z M14 -32 L20 -16 L26 -33 Z', { fill: KK_PAPER });
      }
      eyes = [[-20, -60, 8], [20, -60, 8]];
    } else if (kind === 'umbrella') {
      P('M-5 -40 V-4 H5 V-40 Z M-16 -4 H16 V4 H-16 Z', body);
      P('M0 -142 Q-42 -84 -46 -42 Q0 -32 46 -42 Q42 -84 0 -142 Z', body);
      if (!shadow) {
        P('M0 -142 L-24 -40 M0 -142 L0 -36 M0 -142 L24 -40', Object.assign({ fill: 'none', stroke: KK_LINE, 'stroke-width': 2 }, line));
        P('M-7 -62 Q-4 -20 16 -28 Q8 -46 9 -62 Z', { fill: KK_SEAL });
      }
      eyes = [[0, -92, 13]];
    } else if (kind === 'fox') {
      P('M22 -16 Q76 -54 66 -132 Q94 -70 32 -6 Z M14 -22 Q44 -92 14 -156 Q62 -96 30 -14 Z M-22 -16 Q-76 -54 -66 -132 Q-94 -70 -32 -6 Z M-14 -22 Q-44 -92 -14 -156 Q-62 -96 -30 -14 Z', body);
      P('M-32 0 Q-42 -44 -26 -64 L-38 -110 L-12 -78 Q0 -82 12 -78 L38 -110 L26 -64 Q42 -44 32 0 Z', body);
      if (!shadow) P('M-14 -40 L0 -22 L14 -40 Q0 -34 -14 -40 Z', { fill: KK_LINE });
      eyes = [[-13, -56, 6], [13, -56, 6]];
    } else {
      P('M0 -200 V-120', Object.assign({ fill: 'none', stroke: shadow ? '#3a2a30' : KK_LINE, 'stroke-width': 2 }, line));
      P('M0 -118 C50 -118 54 -12 0 -10 C-54 -12 -50 -118 0 -118 Z', shadow ? body : Object.assign({ fill: '#c79a5c', stroke: KK_INK, 'stroke-width': 2.5 }, line));
      if (!shadow) {
        let ribs = '';
        for (let y = -100; y < -20; y += 14) { const w = 44 * Math.sqrt(1 - Math.pow((y + 64) / 58, 2)); ribs += `M${px(-w)} ${y} Q0 ${y + 6} ${px(w)} ${y} `; }
        P(ribs, Object.assign({ fill: 'none', stroke: '#7a5428', 'stroke-width': 1.4 }, line));
        P('M-28 -46 Q0 -16 26 -48 Q0 -34 -28 -46 Z', { fill: KK_SEAL });
      }
      P('M-26 -124 H26 V-112 H-26 Z M-26 -16 H26 V-4 H-26 Z', body);
      eyes = [[-10, -76, 11]];
    }
    const eyeG = svgEl('g', { opacity: shadow ? 0.7 : 1 }, inner);
    eyes.forEach(([x, y, r]) => {
      if (!shadow) svgEl('circle', { cx: x, cy: y, r: r * 2.8, fill: kkGlow(defs, '#ffd84a', [[0, 0.7], [0.5, 0.25], [1, 0]]) }, eyeG);
      svgEl('circle', { cx: x, cy: y, r, fill: shadow ? '#f2c45a' : '#ffe27a' }, eyeG);
      svgEl('circle', { cx: x, cy: y, r: r * 0.36, fill: KK_INK }, eyeG);
    });
    return { g, eyes: eyeG };
  }
  // The yokai's places round the margins of the page, each with the way out (to creep in from and flee along)
  function kkYokaiSpots(vw, vh) {
    const ys = clamp(Math.min(vw, vh) / 520, 0.55, 1.3);
    return [['lantern', 0.09, 0.34, -1, -0.35], ['umbrella', 0.91, 0.56, 1, 0], ['oni', 0.1, 1.02, -0.5, 1], ['fox', 0.9, 0.98, 0.6, 1]]
      .map(([kind, fx, fy, ox, oy]) => { const l = Math.hypot(ox, oy); return { kind, x: vw * fx, y: vh * fy, ox: ox / l, oy: oy / l, ys, size: 150 * ys }; });
  }
  // A ninja, facing right, feet on 0 0: standing (about 100 tall) or crouched on one knee (about 70): the suit in
  // the member's colour with an edge that reads on paper and on ink, a hood with the eye slit, the headband's tails
  // flying back and the sword on the back. As a shadow it is one flat dark shape.
  function kkNinja(parent, i, s, pose, shadow) {
    const g = svgEl('g', {}, parent), inner = svgEl('g', { transform: `scale(${s.toFixed(3)})` }, g);
    const line = { 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke' };
    const suit = shadow ? { fill: '#3a2a26' } : Object.assign({ fill: KK_TEAM[i], stroke: KK_RIM[i], 'stroke-width': 2 }, line);
    const P = (d, a) => svgEl('path', Object.assign({ d }, a), inner);
    const sword = shadow ? suit : Object.assign({ fill: 'none', stroke: KK_INK, 'stroke-width': 3.5 }, line);
    if (pose === 'crouch') {
      P(shadow ? 'M-16 -28 L4 -74 L7 -73 L-13 -27 Z' : 'M-15 -28 L5 -74', sword);
      P('M4 -62 Q-12 -74 -26 -66 Q-12 -63 2 -56 Z M3 -59 Q-14 -54 -22 -45 Q-10 -53 2 -53 Z', suit);
      P('M-16 -44 C-8 -54 6 -52 10 -44 L14 -26 L22 -12 L24 0 H14 L10 -12 L0 -18 L-10 -2 L-22 -2 L-14 -20 Z', suit);
      P('M8 -42 L22 -22 L25 0 H19 L16 -18 L2 -34 Z M-10 -42 L-22 -30 L-18 -26 L-6 -36 Z', suit);
      P(kkDot(12, -56, 11), suit);
      if (!shadow) { P('M8 -60 H23 V-53 H8 Z', { fill: KK_PAPER }); P(kkDot(17, -56.5, 1.8), { fill: KK_INK }); P('M-14 -28 H12 V-23 H-14 Z', { fill: KK_INK, opacity: 0.55 }); }
    } else {
      P(shadow ? 'M-12 -49 L10 -93 L13 -91 L-9 -47 Z' : 'M-10 -50 L12 -92 M3 -79 L11 -75', sword);
      P('M-8 -78 Q-22 -88 -34 -80 Q-22 -79 -10 -73 Z M-9 -75 Q-22 -70 -30 -61 Q-19 -70 -10 -70 Z', suit);
      P('M-11 -60 C-14 -46 -12 -36 -11 -30 L-15 0 H-5 L0 -24 L5 0 H15 L11 -30 C12 -38 14 -48 11 -60 Z', suit);
      P('M-11 -58 L-20 -36 L-15 -33 L-7 -50 Z M11 -58 L21 -40 L16 -36 L7 -50 Z', suit);
      P(kkDot(0, -72, 12), suit);
      if (!shadow) { P('M-3 -77 H12 V-70 H-3 Z', { fill: KK_PAPER }); P(kkDot(6, -73.5, 1.8), { fill: KK_INK }); P('M-12 -35 H12 V-30 H-12 Z', { fill: KK_INK, opacity: 0.55 }); }
    }
    return g;
  }
  // the key's shuriken, radius 1: four blades in violet with the darker half of each, a blue edge and the ring
  function kkShuriken(parent) {
    const g = svgEl('g', {}, parent), pts = kkStar4(0, 0, 1, 0.29);
    svgEl('path', { d: kkPoly(pts), fill: '#7d68a6', stroke: KK_ACCENT, 'stroke-width': 2, 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke' }, g);
    let d = '';
    for (let k = 0; k < 4; k++) d += kkPoly([[0, 0], pts[k * 2], pts[k * 2 + 1]]) + ' ';
    svgEl('path', { d, fill: '#4a3a68' }, g);
    svgEl('circle', { r: 0.13, fill: KK_INK, stroke: '#cfe6ff', 'stroke-width': 1.5, 'vector-effect': 'non-scaling-stroke' }, g);
    return g;
  }
  // The seal block seen from above as it comes down on the page: a square of dark wood with a bevel, a rim of red ink
  // round its foot and a round handle; S across, centred on 0 0.
  function kkHanko(parent, defs, S) {
    const g = svgEl('g', {}, parent), h = S / 2;
    svgEl('rect', { x: px(-h - S * 0.03), y: px(-h - S * 0.03), width: px(S * 1.06), height: px(S * 1.06), rx: px(S * 0.06), fill: KK_SEAL }, g);
    svgEl('rect', { x: px(-h), y: px(-h), width: px(S), height: px(S), rx: px(S * 0.05), fill: kkLinear(defs, [[0, '#9a6236'], [0.5, '#6e4224'], [1, '#43260f']], 0, 0, 1, 1), stroke: '#2a160a', 'stroke-width': 2 }, g);
    svgEl('rect', { x: px(-h * 0.8), y: px(-h * 0.8), width: px(S * 0.8), height: px(S * 0.8), rx: px(S * 0.04), fill: 'none', stroke: '#b07a48', 'stroke-width': 1.5, opacity: 0.6 }, g);
    svgEl('circle', { r: px(S * 0.27), fill: kkLinear(defs, [[0, '#b8804c'], [1, '#4e2c12']], 0, 0, 1, 1), stroke: '#2a160a', 'stroke-width': 2 }, g);
    svgEl('circle', { cx: px(-S * 0.08), cy: px(-S * 0.08), r: px(S * 0.09), fill: '#e0b07a', opacity: 0.55 }, g);
    return g;
  }
  // the seal's print, S across, centred on 0 0: a red square with a heavy border, the shuriken inside and a hook in
  // each corner, worn by a few flecks where the ink missed
  function kkSealMark(parent, S, rnd) {
    const g = svgEl('g', {}, parent), h = S / 2, b = S * 0.08;
    svgEl('path', { d: `M${px(-h)} ${px(-h)} H${px(h)} V${px(h)} H${px(-h)} Z M${px(-h + b)} ${px(-h + b)} V${px(h - b)} H${px(h - b)} V${px(-h + b)} Z`, fill: KK_SEAL, 'fill-rule': 'evenodd' }, g);
    svgEl('path', { d: kkPoly(kkStar4(0, 0, S * 0.3, S * 0.09)), fill: KK_SEAL }, g);
    let hooks = '';
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => { const x = sx * h * 0.62, y = sy * h * 0.62, l = S * 0.13; hooks += `M${px(x)} ${px(y - sy * l)} V${px(y)} H${px(x - sx * l)} `; });
    svgEl('path', { d: hooks, fill: 'none', stroke: KK_SEAL, 'stroke-width': px(S * 0.055), 'stroke-linecap': 'square' }, g);
    let fl = '';
    for (let k = 0; k < 9; k++) fl += kkDot((rnd() - 0.5) * S * 0.95, (rnd() - 0.5) * S * 0.95, S * (0.01 + rnd() * 0.02)) + ' ';
    svgEl('path', { d: fl, fill: KK_PAPER, opacity: 0.8 }, g);
    return g;
  }
  // A big ninja kite, W wide, centred on 0 0: paper on a bamboo cross, a red sun and a band of ink across it with
  // the two eyes of a ninja's hood, an ink border
  function kkKite(parent, defs, W) {
    const g = svgEl('g', {}, parent), H = W * 1.3, w = W / 2, h = H / 2;
    svgEl('rect', { x: px(-w), y: px(-h), width: px(W), height: px(H), fill: kkLinear(defs, [[0, '#f6ecd4'], [1, '#e2d1ac']], 0, 0, 1, 1), stroke: KK_INK, 'stroke-width': 2.5 }, g);
    svgEl('circle', { cx: 0, cy: px(-H * 0.06), r: px(W * 0.34), fill: KK_SEAL }, g);
    svgEl('path', { d: `M${px(-w)} ${px(-H * 0.12)} Q0 ${px(-H * 0.2)} ${px(w)} ${px(-H * 0.12)} V${px(H * 0.06)} Q0 ${px(-H * 0.02)} ${px(-w)} ${px(H * 0.06)} Z`, fill: KK_INK }, g);
    svgEl('path', { d: `M${px(-W * 0.3)} ${px(-H * 0.06)} Q${px(-W * 0.17)} ${px(-H * 0.12)} ${px(-W * 0.06)} ${px(-H * 0.05)} Q${px(-W * 0.18)} ${px(-H * 0.02)} ${px(-W * 0.3)} ${px(-H * 0.06)} Z M${px(W * 0.3)} ${px(-H * 0.06)} Q${px(W * 0.17)} ${px(-H * 0.12)} ${px(W * 0.06)} ${px(-H * 0.05)} Q${px(W * 0.18)} ${px(-H * 0.02)} ${px(W * 0.3)} ${px(-H * 0.06)} Z`, fill: '#fff6dc' }, g);
    svgEl('path', { d: `M${px(-w)} ${px(h * 0.55)} Q0 ${px(h * 0.4)} ${px(w)} ${px(h * 0.55)}`, fill: 'none', stroke: KK_INK, 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
    svgEl('path', { d: `M${px(-w)} ${px(-h)} L${px(w)} ${px(h)} M${px(w)} ${px(-h)} L${px(-w)} ${px(h)} M0 ${px(-h)} V${px(h)}`, fill: 'none', stroke: '#8a6a3a', 'stroke-width': 1.6, opacity: 0.5 }, g);
    return { g, H };
  }
  // the smoke bomb: a black ball with a sheen, a short fuse and a spark on its end, r across
  function kkBomb(parent, defs, r) {
    const g = svgEl('g', {}, parent);
    svgEl('path', { d: `M${px(r * 0.45)} ${px(-r * 0.8)} q${px(r * 0.3)} ${px(-r * 0.55)} ${px(r * 0.75)} ${px(-r * 0.45)}`, fill: 'none', stroke: '#c9a46a', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, g);
    svgEl('circle', { r: px(r), fill: '#24212c', stroke: '#6a5a8e', 'stroke-width': 2 }, g);
    svgEl('circle', { cx: px(-r * 0.35), cy: px(-r * 0.35), r: px(r * 0.26), fill: '#8a7ab0', opacity: 0.6 }, g);
    svgEl('circle', { cx: px(r * 1.2), cy: px(-r * 1.25), r: px(r * 0.7), fill: kkGlow(defs, '#ffb040') }, g);
    svgEl('circle', { cx: px(r * 1.2), cy: px(-r * 1.25), r: px(r * 0.16), fill: '#fff4c0' }, g);
    return g;
  }
  // Four paper sliding screens across the whole page: dark wooden frames, warm lit paper, a lattice of thin bars and
  // a wooden panel at the foot. Each screen's paper and its wood are groups of their own (to slide together), so
  // shadows can fall on the paper under the lattice.
  function kkShoji(parent, defs, vw, vh, m) {
    const g = svgEl('g', {}, parent), papers = svgEl('g', {}, g), shadows = svgEl('g', {}, g), woods = svgEl('g', {}, g);
    const pw = vw / 4, fw = clamp(vw * 0.012, 4, 11), kick = clamp(vh * 0.14, 40, 130), bar = Math.max(1.6, fw * 0.32);
    const paperFill = kkLinear(defs, [[0, '#e2be82'], [0.5, '#fbeccb'], [1, '#e2be82']], 0, 0, 1, 0);
    const panels = [];
    for (let i = 0; i < 4; i++) {
      const x = i * pw, p = pin(svgEl('g', {}, papers)), w = pin(svgEl('g', {}, woods));
      svgEl('rect', { x: px(x), y: -m, width: px(pw), height: px(vh + 2 * m), fill: paperFill }, p);
      const ix = x + fw, iw = pw - 2 * fw, iy = -m, ih = vh - kick + m;
      let lat = '';
      for (let k = 1; k < 3; k++) { const bx = ix + iw * k / 3; lat += `M${px(bx - bar / 2)} ${px(iy)} h${px(bar)} v${px(ih)} h${px(-bar)} Z `; }
      for (let k = 1; k < 8; k++) { const by = iy + m + (ih - m) * k / 8; lat += `M${px(ix)} ${px(by - bar / 2)} h${px(iw)} v${px(bar)} h${px(-iw)} Z `; }
      svgEl('path', { d: lat, fill: '#5a3a22' }, w);
      svgEl('path', { d: `M${px(x)} ${-m} h${px(pw)} V${px(vh + m)} h${px(-pw)} Z M${px(ix)} ${px(iy)} V${px(iy + ih)} h${px(iw)} V${px(iy)} Z`, fill: '#4a2c16', 'fill-rule': 'evenodd' }, w);
      svgEl('rect', { x: px(ix), y: px(vh - kick), width: px(iw), height: px(kick + m), fill: kkLinear(defs, [[0, '#6e4526'], [1, '#3a2210']], 0, 0, 0, 1) }, w);
      svgEl('circle', { cx: px(i < 2 ? x + pw - fw * 2.6 : x + fw * 2.6), cy: px(vh * 0.5), r: px(fw * 0.9), fill: '#2a160a' }, w);
      panels.push({ p, w, side: i < 2 ? -1 : 1, inner: i === 1 || i === 2 });
    }
    return { g, shadows, panels };
  }
  // The castle roof under the robot's feet, right across the page: a ridge beam on the line Gf (where the feet are),
  // the tiled slope down to eaves that sweep up at both edges of the page, a row of round tile ends, and the white
  // wall below with dark windows; gold ridge ornaments curl up at both ends of the ridge.
  function kkCastle(parent, defs, vw, vh, m, Gf, rcx, half, sc) {
    const g = svgEl('g', {}, parent), H = clamp((vh + m - Gf) * 0.5, 40, 300), eave = Gf + H, rt = clamp(9 * sc, 6, 16), ux = clamp(vw * 0.07, 24, 90);
    svgEl('rect', { x: -m, y: px(eave), width: px(vw + 2 * m), height: px(Math.max(0, vh + m - eave) + m), fill: kkLinear(defs, [[0, '#d8d0c2'], [1, '#8e877e']], 0, 0, 0, 1) }, g);
    let win = '';
    const wy = eave + Math.max(10, (vh - eave) * 0.35), ws = clamp(vw * 0.1, 40, 120);
    for (let x = ws * 0.5; x < vw; x += ws) win += `M${px(x)} ${px(wy)} h${px(ws * 0.3)} v${px(ws * 0.24)} h${px(-ws * 0.3)} Z `;
    svgEl('path', { d: win, fill: '#2a2638' }, g);
    svgEl('path', { d: `M${-m} ${px(eave - H * 0.3)} Q${px(ux)} ${px(eave)} ${px(ux * 3)} ${px(eave)} H${px(vw - ux * 3)} Q${px(vw - ux)} ${px(eave)} ${px(vw + m)} ${px(eave - H * 0.3)} V${px(Gf)} H${-m} Z`,
      fill: kkLinear(defs, [[0, '#5a5480'], [0.25, '#3a3656'], [1, '#24212e']], 0, 0, 0, 1), stroke: KK_INK, 'stroke-width': 2 }, g);
    let ribs = '', ends = '';
    const step = clamp(16 * sc, 12, 26);
    for (let x = -m; x < vw + m; x += step) { const lean = (x - rcx) / vw * H * 0.25; ribs += `M${px(x)} ${px(Gf + rt)} L${px(x + lean)} ${px(eave - 2)} `; ends += kkDot(x + lean + step / 2, eave, step * 0.32) + ' '; }
    svgEl('path', { d: ribs, fill: 'none', stroke: '#17141f', 'stroke-width': 2, opacity: 0.75 }, g);
    svgEl('path', { d: ends, fill: '#6a6490', stroke: KK_INK, 'stroke-width': 1 }, g);
    svgEl('rect', { x: -m, y: px(Gf), width: px(vw + 2 * m), height: px(rt), fill: '#1a1724' }, g);
    svgEl('rect', { x: -m, y: px(Gf), width: px(vw + 2 * m), height: 2, fill: '#a49ad0', opacity: 0.8 }, g);
    [-1, 1].forEach(dir => {
      const x = clamp(rcx + dir * half, 30, vw - 30), s = clamp(sc * 0.9, 0.7, 1.6), o = svgEl('g', { transform: `translate(${px(x)} ${px(Gf)}) scale(${px(-dir * s)} ${px(s)})` }, g);
      svgEl('path', { d: 'M0 0 C-10 -18 -6 -40 10 -48 C4 -36 6 -24 14 -16 C20 -26 28 -28 32 -24 C26 -16 18 -4 8 0 Z', fill: '#e8b24a', stroke: '#7a4c0c', 'stroke-width': 1.5 }, o);
      svgEl('circle', { cx: 6, cy: -30, r: 2, fill: '#7a4c0c' }, o);
    });
    return { g, eave };
  }
  // The painting on the scroll, in screen units: the paper washed with a night sky in indigo ink, stars, a big moon
  // left bare with a halo, a wisp of cloud across it, misty far hills, a row of town roofs with lit windows and a
  // nearer row in solid ink (all three run on past the window, to scroll by in the flight); the flight's ink trail,
  // the landing's castle and ninja and the yokai are drawn on it too, so they roll up with it. It is shown through a
  // clip between the two wooden rollers at its ends (with their silk mounts), set by reveal(x0, x1, s, fy): the
  // rollers at x0 and x1, their height s of the page's, scaled about the height fy.
  function kkWorld(pg, parent, vw, vh, seed = 1994) {
    const m = pg.m, defs = pg.defs, rnd = kkRandom(seed), mn = Math.min(vw, vh), sc = clamp(mn / 480, 0.75, 1.8);
    const world = svgEl('g', {}, parent), cid = randomId('kk-reveal-');
    const clip = svgEl('rect', { x: 0, y: 0, width: 0, height: 0 }, svgEl('clipPath', { id: cid, clipPathUnits: 'userSpaceOnUse' }, defs));
    const art = svgEl('g', { 'clip-path': `url(#${cid})` }, world);
    const wide = vw * 2.8 + m;
    svgEl('rect', { x: -m, y: -m, width: px(vw + 2 * m), height: px(vh + 2 * m), fill: kkLinear(defs, [[0, '#e6d8b8'], [0.5, KK_PAPER], [1, '#e2d2b0']], 0, 0, 1, 0) }, art);
    svgEl('rect', { x: -m, y: -m, width: px(vw + 2 * m), height: px(vh * 0.92 + m), fill: kkLinear(defs, [[0, '#15132c', 0.97], [0.45, KK_NIGHT, 0.92], [0.8, '#4a4274', 0.6], [1, '#5a5080', 0]], 0, 0, 0, 1) }, art);
    let fib = '', stars = '';
    for (let k = 0; k < 40; k++) { const x = rnd() * vw, y = rnd() * vh, l = (20 + rnd() * 60) * sc; fib += `M${px(x)} ${px(y)} q${px(l * 0.5)} ${px((rnd() - 0.5) * 6)} ${px(l)} ${px((rnd() - 0.5) * 4)} `; }
    for (let k = 0; k < 30; k++) stars += kkDot(rnd() * vw, rnd() * vh * 0.55, (0.8 + rnd() * 1.3) * sc) + ' ';
    svgEl('path', { d: fib, fill: 'none', stroke: '#b8a47a', 'stroke-width': 1, opacity: 0.25 }, art);
    svgEl('path', { d: stars, fill: KK_MOON, opacity: 0.8 }, art);
    const MX = vw * 0.74, MY = vh * 0.2, MR = clamp(mn * 0.12, 34, 120);
    const halo = svgEl('circle', { cx: px(MX), cy: px(MY), r: px(MR * 3.2), fill: kkGlow(defs, '#fff0c8', [[0, 0.6], [0.3, 0.28], [1, 0]]) }, art);
    svgEl('circle', { cx: px(MX), cy: px(MY), r: px(MR), fill: KK_MOON }, art);
    svgEl('circle', { cx: px(MX + MR * 0.3), cy: px(MY + MR * 0.15), r: px(MR * 0.22), fill: '#efe0bc', opacity: 0.6 }, art);
    svgEl('path', { d: `M${px(MX - MR * 2.2)} ${px(MY + MR * 0.35)} q${px(MR * 1.4)} ${px(-MR * 0.3)} ${px(MR * 2.6)} ${px(-MR * 0.05)} q${px(MR * 0.9)} ${px(MR * 0.1)} ${px(MR * 1.8)} ${px(-MR * 0.15)} M${px(MX - MR * 1.4)} ${px(MY + MR * 0.62)} q${px(MR * 1.2)} ${px(-MR * 0.18)} ${px(MR * 2.4)} ${px(0)}`,
      fill: 'none', stroke: KK_NIGHT, 'stroke-width': px(MR * 0.16), 'stroke-linecap': 'round', opacity: 0.85 }, art);
    // the far hills, the town and the near roofs, each a layer that scrolls by at its own speed in the flight
    const layers = [], roofY = clamp(vh * 0.82, vh * 0.55, vh - 30), rh = clamp(vh * 0.1, 30, 90);
    const hillG = pin(svgEl('g', {}, art));
    kkHills(hillG, defs, -m, wide, vh * 0.7, vh * 0.04, vh * 0.1, rnd, '#4a4070', 0.75, vh + m);
    layers.push({ g: hillG, shift: vw * 0.4 });
    const townG = pin(svgEl('g', {}, art));
    kkRoofs(townG, -m, wide, roofY - rh * 0.9, rh * 0.62, vh + m, rnd, '#2b2640', { windows: true });
    layers.push({ g: townG, shift: vw * 0.9 });
    const nearG = pin(svgEl('g', {}, art));
    kkRoofs(nearG, -m, wide, roofY, rh, vh + m, rnd, KK_INK, { tiles: '#3e3858' });
    layers.push({ g: nearG, shift: vw * 1.7 });
    const inkG = svgEl('g', {}, art), extra = svgEl('g', {}, art), yokG = svgEl('g', {}, art);
    // the yokai, at their places (the click and the landing move them)
    const yokai = kkYokaiSpots(vw, vh).map(sp => {
      const g = pin(svgEl('g', { transform: `translate(${px(sp.x)} ${px(sp.y)})` }, yokG)), jolt = pin(svgEl('g', {}, g));
      const y = kkYokai(jolt, defs, sp.kind, sp.ys, false);
      return Object.assign({ g, jolt, eyes: y.eyes, rx: sp.x, ry: sp.y }, sp);
    });
    // the rollers: a wooden rod down each end with a cap top and bottom, and a strip of silk on the paper's side
    const RW = clamp(vw * 0.028, 10, 24);
    const wood = kkLinear(defs, [[0, '#3a2412'], [0.45, '#9a6a3c'], [0.6, '#b8854c'], [1, '#3a2412']], 0, 0, 1, 0);
    const silk = kkLinear(defs, [[0, '#3c2e5c'], [0.5, '#5c4a86'], [1, '#3c2e5c']], 0, 0, 1, 0);
    const rollers = [-1, 1].map(side => {
      const g = svgEl('g', { opacity: 0 }, world), sx = side < 0 ? RW * 0.5 : -RW * 1.4;
      svgEl('rect', { x: px(sx), y: -m, width: px(RW * 0.9), height: px(vh + 2 * m), fill: silk }, g);
      let dia = '';
      for (let y = -m; y < vh + m; y += RW * 1.2) dia += `M${px(sx + RW * 0.45)} ${px(y)} l${px(RW * 0.25)} ${px(RW * 0.3)} l${px(-RW * 0.25)} ${px(RW * 0.3)} l${px(-RW * 0.25)} ${px(-RW * 0.3)} Z `;
      svgEl('path', { d: dia, fill: '#e8b24a', opacity: 0.7 }, g);
      svgEl('rect', { x: px(-RW / 2), y: -m, width: px(RW), height: px(vh + 2 * m), fill: wood }, g);
      svgEl('rect', { x: px(-RW * 0.8), y: px(-m - RW * 0.9), width: px(RW * 1.6), height: px(RW), rx: px(RW * 0.3), fill: '#2a160a', stroke: '#e8b24a', 'stroke-width': 1.5 }, g);
      svgEl('rect', { x: px(-RW * 0.8), y: px(vh + m - RW * 0.1), width: px(RW * 1.6), height: px(RW), rx: px(RW * 0.3), fill: '#2a160a', stroke: '#e8b24a', 'stroke-width': 1.5 }, g);
      return g;
    });
    const open = [RW * 0.5, vw - RW * 0.5];
    const reveal = (x0, x1, s = 1, fy = vh / 2) => {
      s = clamp(s, 0, 1);
      const y0 = fy + (-m - RW - fy) * s, h = (vh + 2 * m + 2 * RW) * s;
      clip.setAttribute('x', px(Math.min(x0, x1))); clip.setAttribute('y', px(y0)); clip.setAttribute('width', px(Math.abs(x1 - x0))); clip.setAttribute('height', px(h));
      const tf = x => `translate(${px(x)} ${px(fy)}) scale(1 ${s.toFixed(4)}) translate(0 ${px(-fy)})`;
      rollers[0].setAttribute('transform', tf(x0)); rollers[1].setAttribute('transform', tf(x1));
      rollers.forEach(r => r.setAttribute('opacity', s > 0.002 ? '1' : '0'));
    };
    return { world, art, layers, roofY, rh, MX, MY, MR, halo, inkG, extra, yokG, yokai, open, RW, reveal, full: () => reveal(open[0], open[1], 1) };
  }

  // ---------- click ----------

  // Kakuranger click: the folded corner flashes and the scroll unrolls across the page from it; a smoke bomb lands on
  // the key and the page fills with smoke, the key gone until it clears; the smoke clears on paper sliding screens
  // with the five ninja's shadows dashing past and the yokai's shadows growing at the edges; the screens slide away
  // and the yokai creep into the margins of the painting; each brush cut flies off the key and paints one ninja on the
  // rooftops; the shuriken spins loose, slices round the page past every yokai and comes home; the seal stamps the
  // scroll and its ink runs to the socket; the ninja leap off the top of the page.
  const KKC = { unroll: 200, unrollMs: 2200, lift: 2300, throwIn: 2600, hit: 3100, hide: 3250, shoji: 3700, smokeOut: 4000, smokeOutMs: 1100, show: 4700,
    shadows: 5000, shadowGap: 380, shadowMs: 1400, yShadow: 5200, open: 7600, openMs: 900, creep: 7900, creepMs: 1800, brush: 8700, brushGap: 430,
    brushFly: 520, paint: 420, spin: 11500, spinMs: 2200, seal: 13800, sealHit: 14300, rise: 14500, streak: 14700, clear: 15400, clearMs: 1000 };
  // the scroll the click leaves up for the flight
  let kkHeld = null;
  function kkDropHeld() { if (!kkHeld) return; clearTimeout(kkHeld.timer); kkHeld.page.remove(); kkHeld = null; kkDrop(); }
  // Catmull-Rom through pts, n samples a segment
  function kkSpline(pts, n) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let j = 0; j < n; j++) {
        const u = j / n, u2 = u * u, u3 = u2 * u;
        out.push([0, 1].map(k => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u3)));
      }
    }
    out.push(pts[pts.length - 1].slice());
    return out;
  }

  async function kakuClick({ rotor, face, layer }) {
    kkDropHeld();
    const emblem = layer(face, 'emblem');
    if (!emblem) return;
    const C = KKC, E = C.clear + C.clearMs, anims = [];
    const keep = a => { anims.push(a); return a; };
    const o = ms => clamp(ms / E, 0, 1);
    const at = (node, x, y) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = `${x}px ${y}px`; return node; };
    const overlay = svgEl('svg', { viewBox: '0 0 240 545', 'aria-hidden': 'true' }, rotor);
    overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    const odefs = svgEl('defs', {}, overlay);
    const marks = Array.from((layer(face, 'marks') || { children: [] }).children);
    const box = rotor.getBoundingClientRect();
    const toScreen = (x, y) => [box.left + box.width * x / 240, box.top + box.height * y / 545];
    const [kx, ky] = toScreen(...KK_SOCKET), [fx0, fy0] = toScreen(...KK_FOLD);
    const [vw, vh] = kkView();
    const mn = Math.min(vw, vh), sc = clamp(mn / 480, 0.75, 1.8), ku = box.width / 240;
    const backPage = kkLayer(4), front = kkLayer(null);
    const rnd = kkRandom(1994);
    let held = null, stopDrive = null, vanish = null;
    try {
      // On the key: the folded corner flashes as the scroll comes out of it
      const fold = svgEl('path', { d: KK_FOLD_D, fill: KK_ACCENT, opacity: 0 }, overlay);
      keep(fold.animate([{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0.5, offset: 0.6 }, { opacity: 0 }], { duration: 900, easing: 'ease-out', fill: 'forwards' }));
      // each brush cut lights in its member's colour as it flies off, and stays dim until the ninja leap away
      const tBrush = i => C.brush + i * C.brushGap;
      marks.forEach((mark, j) => {
        const i = j % 5, t = tBrush(i), [mx, my] = KK_MARKS[i];
        const lit = at(svgEl('path', { d: mark.getAttribute('d') || '', fill: KK_GLOW[i], opacity: 0 }, overlay), mx, my);
        keep(lit.animate([{ opacity: 0, transform: 'scale(1)' }, { opacity: 0, offset: o(t) }, { opacity: 1, transform: 'scale(1.4)', offset: o(t + 140) }, { opacity: 0, transform: 'scale(1)', offset: o(t + 420) }, { opacity: 0 }], { duration: E, easing: 'linear', fill: 'both' }));
        keep(mark.animate([{ opacity: 1 }, { opacity: 1, offset: o(t + 150) }, { opacity: 0.25, offset: o(t + 400) }, { opacity: 0.25, offset: o(C.clear) }, { opacity: 1, offset: o(C.clear + 500) }, { opacity: 1 }], { duration: E, easing: 'linear', fill: 'both' }));
      });
      // the shuriken leaves the key (its emblem goes dim) and comes home
      keep(emblem.animate([{ opacity: 1 }, { opacity: 1, offset: o(C.spin) }, { opacity: 0.15, offset: o(C.spin + 200) }, { opacity: 0.15, offset: o(C.spin + C.spinMs - 100) }, { opacity: 1, offset: o(C.spin + C.spinMs) }, { opacity: 1 }], { duration: E, easing: 'linear', fill: 'both' }));
      // the key is gone in the smoke and back as it clears (its opacity only, never its transform)
      vanish = face.animate([{ opacity: 0 }, { opacity: 0 }], { duration: C.show - C.hide, delay: C.hide, fill: 'none' });
      // the socket lights red as the seal's ink reaches it
      const [sx, sy] = KK_SOCKET, sockLit = at(svgEl('g', { opacity: 0 }, overlay), sx, sy);
      svgEl('circle', { cx: sx, cy: sy, r: 46, fill: kkGlow(odefs, '#ff5a40') }, sockLit);
      svgEl('rect', { x: sx - 17, y: sy - 17, width: 34, height: 34, rx: 3, fill: KK_SEAL, stroke: '#ffd0c4', 'stroke-width': 2 }, sockLit);
      svgEl('path', { d: kkPoly(kkStar4(sx, sy, 12, 3.5)), fill: KK_PAPER }, sockLit);
      const lit0 = C.streak + 550;
      keep(sockLit.animate([{ opacity: 0, transform: 'scale(1)' }, { opacity: 0, offset: o(lit0) }, { opacity: 1, transform: 'scale(1.3)', offset: o(lit0 + 150) }, { opacity: 1, transform: 'scale(1)', offset: o(lit0 + 400) }, { opacity: 1, offset: o(C.clear + 300) }, { opacity: 0 }], { duration: E, easing: 'linear', fill: 'both' }));

      if (backPage && front) {
        const pg = kkPage(backPage, vw, vh);
        const frame = layer(face, 'frame'), frameD = frame && frame.getAttribute && frame.getAttribute('d');
        if (frameD) pg.cut(kkMapPath(frameD, (x, y) => toScreen(x, y)));
        const W = kkWorld(pg, pg.back, vw, vh);
        const clickBack = svgEl('g', {}, pg.back);
        const fdefs = svgEl('defs', {}, front), fg = svgEl('g', {}, front), fx = svgEl('g', {}, front), smokeG = svgEl('g', {}, front);
        // the clock: an animation the length of the click, read every frame (the scroll's rollers, the shuriken)
        const clock = keep(svgEl('g', {}, overlay).animate([{ opacity: 1 }, { opacity: 1 }], { duration: E }));
        const [ox0, ox1] = W.open;
        W.reveal(fx0, fx0, 0, fy0);
        const unrollAt = t => {
          const u = clamp((t - C.unroll) / C.unrollMs, 0, 1), s = ease(clamp(u / 0.35, 0, 1)), w = ease(clamp((u - 0.1) / 0.9, 0, 1));
          W.reveal(fx0 + (ox0 - fx0) * w, fx0 + (ox1 - fx0) * w, Math.max(0.02, s), fy0);
        };
        // the parallax rows drift a little as the scroll settles. While it unrolls, the drift is set by hand in the
        // same frame as the clip: a running animation would put each wide row on a layer of its own, and every
        // change of the clip repaints all of them (about two thirds of the opening's drawing on a phone). Once the
        // scroll is open, the animation takes over from the same point.
        const drift = ({ shift }, t) => `translate(${px(-shift * 0.04 * clamp(t / E, 0, 1))}px, 0px)`;
        let drifting = false;
        stopDrive = kkDrive(overlay, clock, t => {
          if (t <= C.unroll + C.unrollMs + 50) {
            unrollAt(t);
            W.layers.forEach(l => { l.g.style.transform = drift(l, t); });
          } else if (!drifting) {
            drifting = true;
            W.layers.forEach(({ g, shift }) => {
              const a = keep(g.animate([{ transform: 'translate(0px, 0px)' }, { transform: `translate(${px(-shift * 0.04)}px, 0px)` }], { duration: E, easing: 'linear', fill: 'both' }));
              a.currentTime = t;
              g.style.transform = '';
            });
          }
        });
        // a flash of the key's blue where the scroll comes out of the corner
        const fl0 = pin(svgEl('circle', { r: 100, fill: kkGlow(fdefs, KK_ACCENT), opacity: 0 }, fx));
        keep(fl0.animate([{ transform: TF(fx0, fy0, 0.2), opacity: 1 }, { transform: TF(fx0, fy0, 1.4 * sc), opacity: 0 }], { duration: 700, delay: C.unroll, easing: 'ease-out', fill: 'forwards' }));
        // the robot: on the painting from early on (the bay lifted over the page with its hangar hidden), hidden while
        // the paper screens are up; timed by an animation, so it keeps step with the preview
        const found = kkFindBay();
        if (found) kkAfter(overlay, C.lift, () => {
          if (!overlay.isConnected) return;
          kkLift(found.bay, found.robot);
          if (found.bay.animate) {
            const T = C.open + C.openMs - C.lift, q = ms => clamp((ms - C.lift) / T, 0, 1);
            found.bay.animate([{ opacity: 0 }, { opacity: 1, offset: q(C.lift + 700) }, { opacity: 1, offset: q(C.shoji) }, { opacity: 0, offset: q(C.shoji + 1) }, { opacity: 0, offset: q(C.open + 200) }, { opacity: 1 }], { duration: T, easing: 'linear' });
          }
        });

        // 2. the smoke bomb: thrown in from beyond a corner of the screen, it lands on the key and bursts; smoke fills the
        //    whole page, and the key is gone until it clears
        const bomb = pin(svgEl('g', { opacity: 0 }, fx)), br = clamp(14 * sc, 10, 26);
        kkBomb(bomb, fdefs, br);
        const bx0 = kx < vw / 2 ? vw + 60 : -60, by0 = vh * 0.15, bf = [];
        for (let n = 0; n <= 12; n++) { const u = n / 12; bf.push({ transform: TF(bx0 + (kx - bx0) * u, by0 + (ky - by0) * u - Math.sin(u * Math.PI) * vh * 0.25, 1, u * 540), opacity: n === 12 ? 0 : 1, offset: u }); }
        keep(bomb.animate(bf, { duration: C.hit - C.throwIn, delay: C.throwIn, easing: 'linear', fill: 'forwards' }));
        const reach = Math.hypot(Math.max(kx, vw - kx), Math.max(ky, vh - ky));
        for (let k = 0; k < 34; k++) {
          const a = rnd() * Math.PI * 2, d = reach * (0.1 + rnd() * 0.9), r = clamp(mn * (0.2 + rnd() * 0.18), 70, 320);
          const b = pin(svgEl('circle', { r: px(r), fill: kkGlow(fdefs, KK_SMOKE, [[0, 1], [0.6, 0.9], [1, 0]]), opacity: 0 }, smokeG));
          const t = C.hit + rnd() * 250, x1 = kx + Math.cos(a) * d, y1 = ky + Math.sin(a) * d;
          keep(b.animate([{ transform: TF(kx, ky, 0.1), opacity: 1 }, { transform: TF(x1, y1, 1), opacity: 1, offset: 0.4 }, { transform: TF(x1 + (rnd() - 0.5) * 80, y1 - vh * 0.08, 1.25), opacity: 0 }],
            { duration: C.smokeOut + C.smokeOutMs - t, delay: t, easing: 'ease-out', fill: 'forwards' }));
        }
        const smokeAll = svgEl('rect', { x: -60, y: -60, width: px(vw + 120), height: px(vh + 120), fill: KK_SMOKE, opacity: 0 }, smokeG);
        keep(smokeAll.animate([{ opacity: 0 }, { opacity: 0, offset: o(C.hit + 150) }, { opacity: 0.94, offset: o(C.hit + 500) }, { opacity: 0.94, offset: o(C.smokeOut) }, { opacity: 0, offset: o(C.smokeOut + C.smokeOutMs) }, { opacity: 0 }], { duration: E, easing: 'linear', fill: 'both' }));
        const fl1 = pin(svgEl('circle', { r: 100, fill: kkGlow(fdefs, '#ffffff'), opacity: 0 }, fx));
        keep(fl1.animate([{ transform: TF(kx, ky, 0.3), opacity: 1 }, { transform: TF(kx, ky, 2 * sc), opacity: 0 }], { duration: 500, delay: C.hit, easing: 'ease-out', fill: 'forwards' }));
        kkShake([pg.back], C.hit, 380, 6 * sc, keep, 11);
        // the key comes back in a little puff of its own
        kkPuff(fx, fdefs, kx, ky, box.width * 0.9, C.show - 120, keep, rnd, { n: 9, ms: 900 });

        // 3. the paper screens: up under the smoke, lit warm; the ninja's shadows dash and leap across them, the shadows
        //    of yokai grow at the edges; then the screens slide apart and off the page
        const sj = kkShoji(clickBack, pg.defs, vw, vh, pg.m), kick = clamp(vh * 0.14, 40, 130);
        keep(sj.g.animate([{ opacity: 0 }, { opacity: 0, offset: o(C.shoji) }, { opacity: 1, offset: o(C.shoji + 200) }, { opacity: 1 }], { duration: E, easing: 'linear', fill: 'both' }));
        const hS = clamp(vh * 0.24, 80, 220), sy0 = vh - kick;
        KK_ROW.forEach((i, k) => {
          const dir = k % 2 ? -1 : 1, x0 = dir > 0 ? -hS : vw + hS, x1 = vw - x0, t = C.shadows + k * C.shadowGap;
          const sh = pin(svgEl('g', { opacity: 0 }, sj.shadows));
          kkNinja(svgEl('g', { transform: `scale(${dir} 1)` }, sh), i, hS / 100, 'stand', true);
          const fr = [], hops = 2 + (k % 2);
          for (let n = 0; n <= 16; n++) { const u = n / 16; fr.push({ transform: TF(x0 + (x1 - x0) * u, sy0 - Math.abs(Math.sin(u * Math.PI * hops)) * hS * 0.45, 1, dir * Math.sin(u * Math.PI * hops * 2) * 8), opacity: 0.85, offset: u }); }
          keep(sh.animate(fr, { duration: C.shadowMs, delay: t, easing: 'linear', fill: 'forwards' }));
        });
        kkYokaiSpots(vw, vh).forEach((sp, k) => {
          const g = pin(svgEl('g', { opacity: 0 }, sj.shadows)), x = clamp(sp.x, 30, vw - 30), y = Math.min(sp.y + sp.size * 0.2, sy0 + 20);
          kkYokai(g, pg.defs, sp.kind, sp.ys * 1.5, true);
          const t = C.yShadow + k * 300, T = C.open + 300 - t, fr = [];
          for (let n = 0; n <= 8; n++) { const u = n / 8, s = 0.4 + 0.9 * ease(u); fr.push({ transform: TF(x + sp.ox * sp.size * (1 - u) * 0.8, y + sp.oy * sp.size * (1 - u) * 0.5, s), opacity: n ? (n % 2 ? 0.6 : 0.75) : 0, offset: u }); }
          keep(g.animate(fr, { duration: T, delay: t, easing: 'linear', fill: 'forwards' }));
        });
        keep(sj.shadows.animate([{ opacity: 1 }, { opacity: 0 }], { duration: C.openMs * 0.6, delay: C.open, easing: 'ease-in', fill: 'forwards' }));
        sj.panels.forEach(({ p, w, side, inner }) => {
          const d = side * (vw / 2 + 40), t = C.open + (inner ? 0 : 120);
          [p, w].forEach(n => keep(n.animate([{ transform: 'translate(0px, 0px)' }, { transform: `translate(${px(d)}px, 0px)` }], { duration: C.openMs, delay: t, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' })));
        });

        // 4. the yokai creep into the margins of the painting from beyond the edges of the page, a few steps at a time
        W.yokai.forEach((y, k) => {
          const D = y.size * 1.6 + mn * 0.15, t = C.creep + k * 180, fr = [];
          for (let n = 0; n <= 10; n++) { const u = n / 10, e = 1 - ease(u), wob = Math.sin(u * Math.PI * 4) * 4 * (1 - u); fr.push({ transform: TF(y.x + y.ox * D * e, y.y + y.oy * D * e, 1, wob), offset: u }); }
          keep(y.g.animate(fr, { duration: C.creepMs, delay: t, easing: 'linear', fill: 'backwards' }));
        });

        // 5. the brush cuts become the ninja: each flies off the key as a drop of ink in its member's colour, sweeps a
        //    stroke of colour on the rooftops and becomes that ninja, the red one in the middle
        const hN = clamp(vh * 0.16, 60, 150), feet = vh - Math.max(8, vh * 0.02), spc = Math.min(clamp(hN * 0.75, 40, 160), (vw - hN * 0.8) / 4);
        const ninjaAt = {};
        KK_ROW.forEach((i, k) => { ninjaAt[i] = [vw / 2 + (k - 2) * spc, feet - (k === 2 ? 0 : hN * 0.06)]; });
        // in front of the lifted robot, along the foot of the page (the strokes behind them)
        const strokeG = svgEl('g', {}, front), ninjaG = svgEl('g', {}, front);
        front.insertBefore(strokeG, fx); front.insertBefore(ninjaG, fx);
        for (let i = 0; i < 5; i++) {
          const t = tBrush(i), [mx, my] = toScreen(...KK_MARKS[i]), [nx, ny] = ninjaAt[i], cy = ny - hN * 0.5;
          const blob = pin(svgEl('g', { opacity: 0 }, fx));
          svgEl('circle', { r: px(10 * sc), fill: kkGlow(fdefs, KK_GLOW[i]) }, blob);
          svgEl('path', { d: `M0 ${px(-6 * sc)} Q${px(5 * sc)} 0 0 ${px(5 * sc)} Q${px(-5 * sc)} 0 0 ${px(-6 * sc)} Z`, fill: KK_TEAM[i], stroke: KK_RIM[i], 'stroke-width': 1.5 }, blob);
          const fr = [];
          for (let n = 0; n <= 10; n++) { const u = n / 10, e = ease(u); fr.push({ transform: TF(mx + (nx - mx) * e, my + (cy - my) * e - Math.sin(u * Math.PI) * vh * 0.12, 1 + Math.sin(u * Math.PI) * 0.6, u * 400), opacity: n === 10 ? 0 : 1, offset: u }); }
          keep(blob.animate(fr, { duration: C.brushFly, delay: t, easing: 'linear', fill: 'forwards' }));
          // the stroke: a pale sweep of paper first, so even the black ninja's colour reads on the night
          const tp = t + C.brushFly - 60, dir = i % 2 ? 1 : -1;
          const sweep = `M${px(nx - hN * 0.55 * dir)} ${px(ny - hN * 0.05)} Q${px(nx - hN * 0.1 * dir)} ${px(ny - hN * 1.1)} ${px(nx + hN * 0.6 * dir)} ${px(ny - hN * 0.85)}`;
          [[KK_PAPER, 0.5, 0.6], [KK_TEAM[i], 0.36, 0.95]].forEach(([col, w, op]) => {
            const st = svgEl('path', { d: sweep, fill: 'none', stroke: col, 'stroke-width': px(hN * w), 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1, opacity: op }, strokeG);
            keep(st.animate([{ strokeDashoffset: 1, opacity: op }, { strokeDashoffset: 1, opacity: op, offset: o(tp) }, { strokeDashoffset: 0, opacity: op, offset: o(tp + C.paint) }, { strokeDashoffset: 0, opacity: op * 0.35, offset: o(tp + C.paint + 900) },
              { strokeDashoffset: 0, opacity: op * 0.35, offset: o(C.clear) }, { strokeDashoffset: 0, opacity: 0, offset: o(C.clear + 500) }, { strokeDashoffset: 0, opacity: 0 }], { duration: E, easing: 'linear', fill: 'both' }));
          });
          const nj = pin(svgEl('g', { opacity: 0 }, ninjaG)), glow = svgEl('circle', { cx: 0, cy: px(-hN * 0.5), r: px(hN * 0.75), fill: kkGlow(fdefs, KK_GLOW[i], [[0, 0.55], [0.5, 0.2], [1, 0]]) }, nj);
          glow.setAttribute('opacity', '0.8');
          kkNinja(svgEl('g', { transform: `scale(${nx > vw / 2 + 1 ? -1 : 1} 1)` }, nj), i, hN / 100, 'stand', false);
          const tn = tp + C.paint * 0.6, tl = C.clear + Math.abs(KK_ROW.indexOf(i) - 2) * 90, side = nx < vw / 2 ? -1 : nx > vw / 2 + 1 ? 1 : 0;
          keep(nj.animate([{ transform: TF(nx, ny, 0.4), opacity: 0 }, { transform: TF(nx, ny, 0.4), opacity: 0, offset: o(tn) }, { transform: TF(nx, ny - hN * 0.08, 1.15), opacity: 1, offset: o(tn + 160) }, { transform: TF(nx, ny, 1), opacity: 1, offset: o(tn + 300) },
            { transform: TF(nx, ny, 1), opacity: 1, offset: o(tl) }, { transform: TF(nx, ny + hN * 0.06, 1.05, 0, 0.85), opacity: 1, offset: o(tl + 120) }, { transform: TF(nx + side * hN * 0.6, -hN * 1.4, 1, side * 30), opacity: 1, offset: o(tl + 720) }, { transform: TF(nx + side * hN * 0.6, -hN * 1.4, 1), opacity: 0 }],
          { duration: E, easing: 'linear', fill: 'both' }));
        }

        // 6. the shuriken: it spins loose from the key, grows and slices round the page past every yokai (each one
        //    flinches as it goes by), with a streak of blue behind it, and comes home
        const Sk = 76 * ku, Sf = clamp(mn * 0.075, 28, 70), cxS = vw / 2, cyS = vh / 2, a0 = Math.atan2(ky - cyS, kx - cxS);
        const ys = W.yokai.map(y => {
          const p = [y.x - y.ox * y.size * 0.6, y.y - y.oy * y.size * 0.6 - y.size * 0.35];
          return { y, p: [clamp(p[0], Sf, vw - Sf), clamp(p[1], Sf, vh - Sf)], a: ((Math.atan2(p[1] - cyS, p[0] - cxS) - a0) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) };
        }).sort((a, b) => a.a - b.a);
        const way = [[kx, ky]].concat(ys.map(s => s.p), [[kx, ky]]), NS = 14, path = kkSpline(way, NS), sf = [];
        path.forEach(([x, y], n) => {
          const u = n / (path.length - 1), grow = ease(clamp(u / 0.1, 0, 1)) * ease(clamp((1 - u) / 0.1, 0, 1));
          sf.push({ transform: TF(x, y, Sk + (Sf - Sk) * grow, u * 2160), opacity: n === path.length - 1 ? 0 : 1, offset: u });
        });
        const shG = pin(svgEl('g', { opacity: 0 }, fx));
        svgEl('circle', { r: 2.2, fill: kkGlow(fdefs, KK_ACCENT, [[0, 0.5], [0.6, 0.2], [1, 0]]) }, shG);
        kkShuriken(shG);
        keep(shG.animate(sf, { duration: C.spinMs, delay: C.spin, easing: 'linear', fill: 'forwards' }));
        const streak = svgEl('path', { d: kkLine(path), fill: 'none', stroke: '#cfe6ff', 'stroke-width': px(3 * sc), 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '0.12 1.2', 'stroke-dashoffset': 0.12, opacity: 0 }, fg);
        keep(streak.animate([{ strokeDashoffset: 0.12, opacity: 0.9 }, { strokeDashoffset: -1, opacity: 0.9 }], { duration: C.spinMs, delay: C.spin, easing: 'linear', fill: 'forwards' }));
        ys.forEach((s, k) => {
          const t = C.spin + C.spinMs * (k + 1) / (way.length - 1);
          s.y.jolt.style.transformOrigin = `0px ${px(-s.y.size * 0.3)}px`;
          keep(s.y.jolt.animate([{ transform: 'rotate(0deg) scale(1)' }, { transform: `rotate(${s.y.x < vw / 2 ? -14 : 14}deg) scale(0.88, 1.06)`, offset: 0.25 }, { transform: 'rotate(4deg) scale(1)', offset: 0.6 }, { transform: 'rotate(0deg) scale(1)' }], { duration: 650, delay: t - 80, easing: 'ease-out' }));
          const sl = svgEl('path', { d: `M${px(s.p[0] - Sf)} ${px(s.p[1] - Sf * 0.4)} L${px(s.p[0] + Sf)} ${px(s.p[1] + Sf * 0.4)}`, stroke: '#ffffff', 'stroke-width': px(4 * sc), 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1, opacity: 0 }, fx);
          keep(sl.animate([{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: 0.4 }, { strokeDashoffset: 0, opacity: 0 }], { duration: 450, delay: t - 60, easing: 'ease-out', fill: 'forwards' }));
        });

        // 7. the seal: a huge seal block comes down out of the air onto the scroll; a jolt, the moon flares, the block
        //    lifts off and leaves its red print on the painting; the ink runs from the print to the key's socket
        const HX = vw / 2, HY = vh * 0.42, HS = clamp(mn * 0.3, 110, 280);
        const hanko = pin(svgEl('g', { opacity: 0 }, fx)), HT = C.rise + 600 - C.seal;
        kkHanko(hanko, fdefs, HS);
        keep(hanko.animate([{ transform: TF(HX, HY - vh * 0.1, 4), opacity: 0 }, { transform: TF(HX, HY - vh * 0.06, 3), opacity: 0.6, offset: 0.25 }, { transform: TF(HX, HY, 1), opacity: 1, offset: (C.sealHit - C.seal) / HT },
          { transform: TF(HX, HY, 1), opacity: 1, offset: (C.rise - C.seal) / HT }, { transform: TF(HX + 20, HY - vh * 0.08, 1.8, 6), opacity: 0 }],
        { duration: HT, delay: C.seal, easing: 'cubic-bezier(.6,0,.9,.6)', fill: 'forwards' }));
        const print = pin(svgEl('g', { opacity: 0, transform: `translate(${px(HX)} ${px(HY)})` }, W.extra));
        kkSealMark(print, HS * 0.96, rnd);
        keep(print.animate([{ opacity: 0 }, { opacity: 0, offset: o(C.sealHit) }, { opacity: 1, offset: o(C.sealHit + 1) }, { opacity: 1 }], { duration: E, easing: 'linear', fill: 'both' }));
        const fl2 = pin(svgEl('circle', { r: 100, fill: kkGlow(fdefs, '#ff7a5a'), opacity: 0 }, fg));
        keep(fl2.animate([{ transform: TF(HX, HY, 0.4), opacity: 0.9 }, { transform: TF(HX, HY, HS / 50), opacity: 0 }], { duration: 700, delay: C.sealHit, easing: 'ease-out', fill: 'forwards' }));
        const moonF = pin(svgEl('circle', { r: 100, fill: kkGlow(fdefs, KK_MOON), opacity: 0 }, fg));
        keep(moonF.animate([{ transform: TF(W.MX, W.MY, W.MR / 60), opacity: 0.9 }, { transform: TF(W.MX, W.MY, W.MR / 25), opacity: 0 }], { duration: 900, delay: C.sealHit + 60, easing: 'ease-out', fill: 'forwards' }));
        kkShake([pg.back], C.sealHit, 450, 8 * sc, keep, 21);
        for (let n = 0; n < 14; n++) {
          const a = n / 14 * Math.PI * 2 + rnd() * 0.3, d = HS * (0.6 + rnd() * 0.4), sp = pin(svgEl('circle', { r: px((2 + rnd() * 3) * sc), fill: KK_SEAL, opacity: 0 }, fx));
          keep(sp.animate([{ transform: TF(HX + Math.cos(a) * HS * 0.5, HY + Math.sin(a) * HS * 0.5, 1), opacity: 1 }, { transform: TF(HX + Math.cos(a) * d, HY + Math.sin(a) * d, 0.4), opacity: 0 }], { duration: 600, delay: C.sealHit, easing: 'ease-out', fill: 'forwards' }));
        }
        const ink = svgEl('path', { d: `M${px(HX)} ${px(HY)} Q${px((HX + kx) / 2 + (ky - HY) * 0.25)} ${px((HY + ky) / 2 - (kx - HX) * 0.25)} ${px(kx)} ${px(ky)}`, fill: 'none', stroke: KK_SEAL, 'stroke-width': px(7 * sc), 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '0.3 1.3', 'stroke-dashoffset': 0.3, opacity: 0 }, fg);
        keep(ink.animate([{ strokeDashoffset: 0.3, opacity: 1 }, { strokeDashoffset: -0.7, opacity: 1, offset: 0.8 }, { strokeDashoffset: -1, opacity: 0 }], { duration: 700, delay: C.streak, easing: 'ease-in', fill: 'forwards' }));

        // 8. everything but the scroll, its yokai and the seal clears for the flight
        keep(fg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: C.clearMs, delay: C.clear, easing: 'ease-in', fill: 'forwards' }));
        held = { pg, vw, vh, W, sj, clickBack };
      }
      await Promise.all(anims.filter(a => a.playState !== 'idle').map(a => a.finished.catch(() => {})));
    } finally {
      if (stopDrive) stopDrive();
      if (vanish) vanish.cancel();
      [emblem, ...marks].filter(Boolean).forEach(n => n.getAnimations && n.getAnimations().forEach(a => a.cancel()));
      overlay.remove();
      if (front) front.remove();
      if (held && backPage && backPage.isConnected !== false) {
        held.sj.g.remove(); held.clickBack.remove();
        held.W.full();
        // the yokai stay at their places (their transforms, so the flight and the landing start from them)
        held.W.yokai.forEach(y => { y.g.getAnimations().forEach(a => a.cancel()); y.jolt.getAnimations().forEach(a => a.cancel()); });
        held.W.layers.forEach(({ g }) => { g.getAnimations().forEach(a => a.cancel()); g.style.transform = ''; });
        kkHeld = { page: backPage, pg: held.pg, W: held.W, vw: held.vw, vh: held.vh, timer: setTimeout(kkDropHeld, 15000) };
      } else {
        if (backPage) backPage.remove();
        kkDrop();
      }
    }
  }

  // ---------- flight ----------

  // Kakuranger flight: the scroll stays up; the boot shells run along the painted rooftops in long leaps, the far
  // hills, the town and the near roofs scrolling by at their own speeds; they vanish in a puff of smoke and reappear
  // further on, three times across the page; a giant shuriken spins in under them and they ride it round the outline
  // of the key's four-point star, huge, round the seal printed in the click, a brush stroke of ink painting the star
  // on the scroll as they go (when it closes it fills with ink and its edge glints blue); a huge ninja kite swoops in
  // under them and they glide across the sky on it; then down into the bay. Only the star is painted.
  const KK_FLY = { duration: 13000 };
  // kkLand: the flight's page, kept up at contact so the landing can go on with the same scroll
  let kkPlan = null, kkFly = null, kkLand = null;
  function kkHole(pg, r) { pg.cut(`M${px(r.left)} ${px(r.top)} H${px(r.left + r.width)} V${px(r.top + r.height)} H${px(r.left)} Z`); }
  // The space the part can fly in, in stage pixels: the window, cut down to every box round the stage that clips
  // what spills out of it (the app's console screen does)
  function kkFlySpace(stage, r) {
    const [vw, vh] = kkView();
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
  // The flight path in stage pixels: up onto the near roofs at the left; four leaps along them; a pause, then three
  // dashes in smoke across the page (hidden while they dash), each with a pause after it; round the outline of a
  // four-point star in the middle, its corners kept sharp (the shuriken ride), and a pause as it fills; up to the top left and a long swaying glide to the top right (the kite); down into the bay.
  // Sampled every few pixels and smoothed, each point timed by its distance from the last (plus a half) times its
  // pace w, as the install job times it. h marks the points where the boots are hidden in the smoke.
  function kkLinePlan(stage, start, slot, roofY) {
    const r = stage.getBoundingClientRect(), box = kkFlySpace(stage, r), [vw, vh] = kkView(), sc = clamp(Math.min(vw, vh) / 480, 0.75, 1.8);
    const X = f => box.x + box.w * f, Y = f => box.y + box.h * f;
    const yg = clamp((roofY == null ? vh * 0.82 : roofY) - r.top - 18 * sc, box.y + box.h * 0.35, box.y + box.h - 30);
    const raw = [{ x: start.x, y: start.y, w: 1, h: 0 }], last = () => raw[raw.length - 1];
    const add = (x, y, w, h = 0) => raw.push({ x, y, w, h });
    const bez = (c, b, n, w) => { const a = last(); for (let j = 1; j <= n; j++) { const u = j / n, v = 1 - u; add(v * v * a.x + 2 * v * u * c.x + u * u * b.x, v * v * a.y + 2 * v * u * c.y + u * u * b.y, w); } };
    const hover = () => { const a = last(); for (let j = 1; j <= 6; j++) { const g = j / 6 * Math.PI * 2; add(a.x + Math.sin(g) * 5 * sc, a.y - (1 - Math.cos(g)) * 4 * sc, 5); } };
    // 1. up onto the roofs; 2. the rooftop run, four leaps
    bez({ x: (start.x + X(0.1)) / 2, y: Math.min(start.y, yg) - box.h * 0.18 }, { x: X(0.1), y: yg }, 18, 1);
    for (let k = 1; k <= 4; k++) bez({ x: X(0.1 + 0.13 * (k - 0.5)), y: yg - box.h * 0.13 }, { x: X(0.1 + 0.13 * k), y: yg }, 12, 0.8);
    // 3. the smoke hops
    const dashes = [];
    hover();
    [[0.84, 0.5], [0.22, 0.36], [0.66, 0.22]].forEach(([fx, fy]) => {
      const a = last(), b = { x: X(fx), y: Y(fy) }, i0 = raw.length - 1;
      for (let j = 1; j <= 6; j++) add(a.x + (b.x - a.x) * j / 6, a.y + (b.y - a.y) * j / 6, 0.05, 1);
      dashes.push([i0, raw.length - 1]);
      hover();
    });
    // 4. the shuriken ride: round the outline of a huge four-point star centred on the seal's print, from its top
    //    point clockwise, every edge straight and every corner sharp (the points are kept out of the smoothing)
    const lc = { x: X(0.5), y: Y(0.42) }, Rs = Math.max(1, Math.min(box.w * 0.46, box.w / 2 - 44, box.h * 0.36, Y(0.42) - box.y - 24 * sc)), star = kkStar4(lc.x, lc.y, Rs, Rs * 0.29);
    bez({ x: (last().x + star[0][0]) / 2, y: Math.min(last().y, star[0][1]) - box.h * 0.06 }, { x: star[0][0], y: star[0][1] }, 10, 1);
    const ride0 = raw.length - 1;
    raw[ride0].k = 1;
    for (let e = 1; e <= 8; e++) {
      const [ax, ay] = star[e - 1], [bx, by] = star[e % 8];
      for (let j = 1; j <= 8; j++) { add(ax + (bx - ax) * j / 8, ay + (by - ay) * j / 8, 0.75); last().k = 1; }
    }
    const ride1 = raw.length - 1;
    // a pause on the top point as the star fills and glints
    for (let j = 1; j <= 6; j++) { add(star[0][0] + Math.sin(j / 6 * Math.PI * 2) * 4 * sc, star[0][1] - (1 - Math.cos(j / 6 * Math.PI * 2)) * 3 * sc, 6); last().k = 1; }
    // 5. the kite: up to the top left, then a long glide across the sky, swaying
    bez({ x: X(0.3), y: Y(0.05) }, { x: X(0.12), y: Y(0.15) }, 14, 1);
    const kite0 = raw.length - 1;
    for (let n = 1; n <= 50; n++) { const u = n / 50; add(X(0.12 + 0.74 * u), Y(0.15 - 0.02 * u) + Math.sin(u * Math.PI * 3) * box.h * 0.04, 1.3); }
    const kite1 = raw.length - 1;
    // 6. down into the bay
    const a6 = last();
    bez({ x: (a6.x + slot.x) / 2 + box.w * 0.08, y: Math.min(a6.y, slot.y) - box.h * 0.04 }, slot, 24, 1);
    // dense samples, about 12 px apart, smoothed
    const pts = [{ x: raw[0].x, y: raw[0].y, w: 1, h: 0 }], map = [0];
    for (let i = 1; i < raw.length; i++) {
      const a = raw[i - 1], b = raw[i], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 12));
      for (let j = 1; j <= n; j++) pts.push({ x: a.x + (b.x - a.x) * j / n, y: a.y + (b.y - a.y) * j / n, w: b.w, h: b.h, k: b.k && (a.k || j === n) });
      map.push(pts.length - 1);
    }
    for (let pass = 0; pass < 2; pass++) {
      const prev = pts.map(p => ({ x: p.x, y: p.y }));
      for (let i = 1; i < pts.length - 1; i++) { if (pts[i].k) continue; pts[i].x = (prev[i - 1].x + 2 * prev[i].x + prev[i + 1].x) / 4; pts[i].y = (prev[i - 1].y + 2 * prev[i].y + prev[i + 1].y) / 4; }
    }
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + (Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y) + 0.5) * pts[i].w);
    const T = cum[cum.length - 1] || 1;
    const samples = pts.map((p, i) => ({ x: p.x, y: p.y, h: p.h, t: cum[i] / T }));
    const ft = i => samples[map[i]].t, at = i => [samples[map[i]].x, samples[map[i]].y];
    return {
      stage, r, samples, route: pts.slice(1, -1).map(p => ({ x: p.x, y: p.y, w: p.w })), slot: { x: slot.x, y: slot.y },
      ride: [ft(ride0), ft(ride1)], star: { pts: star, c: [lc.x, lc.y], R: Rs }, kite: [ft(kite0), ft(kite1)], dashes: dashes.map(([i0, i1]) => ({ f0: ft(i0), f1: ft(i1), a: at(i0), b: at(i1) }))
    };
  }
  function kkSampleAt(plan, f) {
    const S = plan.samples;
    let lo = 0, hi = S.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (S[mid].t <= f) lo = mid; else hi = mid; }
    const a = S[lo], b = S[hi], u = clamp((f - a.t) / ((b.t - a.t) || 1), 0, 1);
    return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, h: b.h && u > 0 ? 1 : a.h && b.h ? 1 : 0 };
  }
  function kkDropFly(fly) { if (!fly) return; clearTimeout(fly.timer); fly.page.remove(); }

  // Cue: the click's scroll is still up (unrolled again if it has gone); the bay is lifted over it.
  async function kakuCue({ robot, stage, start, slot }) {
    const held = kkHeld;
    if (held) { clearTimeout(held.timer); kkHeld = null; }
    kkDropFly(kkFly); kkFly = null;
    kkDropFly(kkLand); kkLand = null;
    const [vw, vh] = held ? [held.vw, held.vh] : kkView();
    const page = held ? held.page : kkLayer(4);
    if (!page) { kkPlan = null; return; }
    const anims = [];
    let pg = held ? held.pg : null, W = held ? held.W : null;
    if (!pg) {
      pg = kkPage(page, vw, vh);
      W = kkWorld(pg, pg.back, vw, vh);
      W.full();
      anims.push(W.world.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'forwards' }));
    }
    kkPlan = stage && start && slot ? kkLinePlan(stage, start, slot, W.roofY) : null;
    if (!kkPlan) { page.remove(); kkDrop(); return; }
    const bay = robot ? bayBox(robot).bay : null;
    if (bay && bay.getBoundingClientRect) {
      if (bay.style) kkLift(bay, robot);
      else kkHole(pg, bay.getBoundingClientRect());
    }
    const fly = { page, pg, vw, vh, W };
    fly.timer = setTimeout(() => { if (kkFly === fly) kkFly = null; kkDropFly(fly); kkDrop(); }, 30000);
    kkFly = fly;
    await Promise.all(anims.map(a => a.finished.catch(() => {})));
  }

  function kakuRoute({ stage, start, slot }) {
    if (!kkPlan || kkPlan.stage !== stage) kkPlan = kkLinePlan(stage, start, slot, kkFly ? kkFly.W.roofY : null);
    return kkPlan.route;
  }

  // the outline of a brush stroke along pts ({x, y, w}): each side offset by half its width, the ends tapered
  function kkStrokePath(pts) {
    const n = pts.length;
    if (n < 2) return 'M0 0';
    const l = [], r = [];
    for (let j = 0; j < n; j++) {
      const a = pts[Math.max(0, j - 1)], b = pts[Math.min(n - 1, j + 1)];
      let nx = -(b.y - a.y), ny = b.x - a.x;
      const ln = Math.hypot(nx, ny) || 1; nx /= ln; ny /= ln;
      const hw = pts[j].w / 2, p = pts[j];
      l.push([p.x + nx * hw, p.y + ny * hw]); r.push([p.x - nx * hw, p.y - ny * hw]);
    }
    return kkPoly(l.concat(r.reverse()));
  }

  function kakuTrail({ overlay, pieces, stage, duration }) {
    const plan = kkPlan, fly = kkFly;
    kkPlan = null; kkFly = null;
    if (fly) clearTimeout(fly.timer);
    const group = svgEl('g', { 'aria-hidden': 'true' });
    overlay.insertBefore(group, pieces[0] || null);
    const defs = svgEl('defs', {}, group);
    const [vw, vh] = kkView(), mn = Math.min(vw, vh), sc = clamp(mn / 480, 0.75, 1.8);
    const rnd = kkRandom(15), keepNone = a => a;
    const sr = stage && stage.getBoundingClientRect ? stage.getBoundingClientRect() : { left: 0, top: 0 };
    // the hills, the town and the near roofs scroll by
    const scroll = [];
    if (fly) fly.W.layers.forEach(({ g, shift }) => scroll.push(g.animate([{ transform: 'translate(0px, 0px)' }, { transform: `translate(${px(-shift)}px, 0px)` }], { duration, easing: 'linear', fill: 'forwards' })));
    // the ink: painted on the scroll itself (window pixels), or in the flight's own layer where there is no scroll
    const inkPar = fly ? svgEl('g', {}, fly.W.inkG) : svgEl('g', {}, group), ox = fly ? sr.left : 0, oy = fly ? sr.top : 0;
    const IW = clamp(10 * sc, 6, 18), starFill = svgEl('g', {}, inkPar);
    let ink = [], inkPath = null;
    const inkBreak = () => { ink = []; inkPath = null; };
    const inkAdd = (x, y, w) => {
      if (!inkPath) inkPath = svgEl('path', { fill: KK_INK, opacity: 0.88, stroke: '#a99bd0', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, inkPar);
      ink.push({ x: x + ox, y: y + oy, w });
      inkPath.setAttribute('d', kkStrokePath(ink));
      // freeze the stroke in pieces, so the frame never redraws more than a short tail
      if (ink.length >= 60) { const lastP = ink[ink.length - 1]; inkPath = svgEl('path', { fill: KK_INK, opacity: 0.88, stroke: '#a99bd0', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, inkPar); ink = [lastP]; }
    };
    // the giant shuriken (ridden round the loop) and the kite (glided on), under the boots
    const kiteTails = svgEl('g', {}, group), kiteG = svgEl('g', { opacity: 0 }, group), rideG = svgEl('g', { opacity: 0 }, group), puffG = svgEl('g', {}, group);
    const KW = clamp(mn * 0.2, 70, 180), kite = kkKite(kiteG, defs, KW), SR = clamp(mn * 0.1, 34, 80);
    const rideGlow = svgEl('circle', { r: px(SR * 1.8), fill: kkGlow(defs, KK_ACCENT, [[0, 0.45], [0.6, 0.15], [1, 0]]) }, rideG);
    rideGlow.setAttribute('opacity', '0.9');
    const rideStar = svgEl('g', {}, rideG);
    kkShuriken(rideStar);
    const tails = [0, 1].map(k => svgEl('path', { fill: 'none', stroke: k ? KK_SEAL : KK_INK, 'stroke-width': px((k ? 4 : 3) * sc), 'stroke-linecap': 'round', opacity: 0.9 }, kiteTails));
    function centre(pc) {
      const cs = typeof getComputedStyle === 'function' ? getComputedStyle(pc) : null, mt = cs && cs.transform;
      const mm = mt && /matrix\(([^)]+)\)/.exec(mt), org = (pc.style.transformOrigin || '').match(/-?\d*\.?\d+/g);
      if (mm && org && org.length >= 2) {
        const v = mm[1].split(',').map(Number);
        if (v.length === 6 && v.every(Number.isFinite)) return [+org[0] + v[4], +org[1] + v[5]];
      }
      return null;
    }
    const clock = svgEl('g', {}, group).animate([{ opacity: 1 }, { opacity: 1 }], { duration: duration * 1.3, fill: 'forwards' });
    const done = new Set(), khist = [];
    let alive = true, raf = 0, lastC = null, hidden = false, rideEnd = null, kiteEnd = null;
    const puff = (x, y, r) => kkPuff(puffG, defs, x, y, r, 0, keepNone, rnd, { n: 9, ms: 900 });
    const setHidden = h => { if (h === hidden) return; hidden = h; pieces.forEach(pc => { pc.style.opacity = h ? '0' : ''; }); };
    (function frame() {
      if (!alive) return;
      const t = +clock.currentTime || 0, f = t / duration;
      let cx = 0, cy = 0, k = 0;
      pieces.forEach(pc => { const c = centre(pc); if (c) { cx += c[0]; cy += c[1]; k++; } });
      if (!k && plan) { const s = kkSampleAt(plan, clamp(f, 0, 1)); cx = s.x; cy = s.y; k = 1; }
      if (k && plan) {
        cx /= k; cy /= k;
        const s = kkSampleAt(plan, clamp(f, 0, 1));
        // the smoke hops: a puff where they vanish and one where they come back
        plan.dashes.forEach((d, j) => {
          if (f >= d.f0 && !done.has('a' + j)) { done.add('a' + j); puff(d.a[0], d.a[1], clamp(mn * 0.12, 40, 110)); }
          if (f >= d.f1 && !done.has('b' + j)) { done.add('b' + j); puff(d.b[0], d.b[1], clamp(mn * 0.12, 40, 110)); }
        });
        setHidden(!!s.h && f < 1);
        // the ink: the star alone, painted along the planned outline (so its corners stay sharp) as they ride it,
        // the brush pressing a little harder at each point; when it closes it fills with ink and its edge glints
        const [i0, i1] = plan.ride;
        if (f >= i0 && f <= i1 + 0.002) {
          const g = kkSampleAt(plan, clamp(f, i0, i1)), d = lastC ? Math.hypot(g.x - lastC[0], g.y - lastC[1]) : 99;
          if (d > 3) {
            const dc = Math.hypot(g.x - plan.star.c[0], g.y - plan.star.c[1]) / plan.star.R;
            inkAdd(g.x, g.y, IW * (0.85 + 0.45 * clamp(dc, 0, 1)));
            lastC = [g.x, g.y];
          }
        } else if (f > i1 + 0.002 && !done.has('fill')) {
          done.add('fill'); inkBreak();
          const poly = kkPoly(plan.star.pts.map(([x, y]) => [x + ox, y + oy]));
          const fill = svgEl('path', { d: poly, fill: KK_INK, opacity: 0 }, starFill);
          fill.animate([{ opacity: 0 }, { opacity: 0.62 }], { duration: 700, easing: 'ease-out', fill: 'forwards' });
          const edge = svgEl('path', { d: poly, fill: 'none', stroke: KK_ACCENT, 'stroke-width': px(3 * sc), 'stroke-linejoin': 'miter', opacity: 0 }, inkPar);
          edge.animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 0.55 }], { duration: 1100, easing: 'ease-out', fill: 'forwards' });
          plan.star.pts.forEach(([x, y], n) => {
            if (n % 2) return;
            const gl = svgEl('path', { d: kkPoly(kkStar4(x + ox, y + oy, 16 * sc, 3.5 * sc)), fill: '#ffffff', opacity: 0 }, inkPar);
            gl.style.transformOrigin = `${px(x + ox)}px ${px(y + oy)}px`;
            gl.animate([{ opacity: 0, transform: 'scale(0.3) rotate(0deg)' }, { opacity: 1, transform: 'scale(1.3) rotate(45deg)', offset: 0.35 }, { opacity: 0, transform: 'scale(0.6) rotate(90deg)' }],
              { duration: 900, delay: 150 + n * 60, easing: 'ease-out', fill: 'both' });
          });
        }
        // the shuriken ride
        const [r0, r1] = plan.ride;
        if (f >= r0 - 0.004 && !done.has('ride')) { done.add('ride'); puff(cx, cy + SR * 0.5, SR * 2.2); }
        if (f >= r0 - 0.004 && f <= r1) {
          rideG.setAttribute('opacity', '1');
          rideG.setAttribute('transform', `translate(${px(cx)} ${px(cy + SR * 0.55)})`);
          rideStar.setAttribute('transform', `rotate(${px(t * 0.9)}) scale(${SR.toFixed(2)})`);
          rideEnd = { x: cx, y: cy + SR * 0.55, t };
        } else if (rideEnd && f > r1) {
          const u = clamp((t - rideEnd.t) / 700, 0, 1);
          rideG.setAttribute('opacity', px(1 - u));
          rideG.setAttribute('transform', `translate(${px(rideEnd.x + u * vw * 0.4 * (rideEnd.x < vw / 2 ? -1 : 1))} ${px(rideEnd.y + u * vh * 0.2)})`);
          rideStar.setAttribute('transform', `rotate(${px(t * 0.9)}) scale(${(SR * (1 - 0.4 * u)).toFixed(2)})`);
          if (u >= 1) rideEnd = null;
        }
        // the kite: it swoops in from below at the left, the boots glide on it, it drifts off to the right
        const [k0, k1] = plan.kite, KH = kite.H, target = [cx, cy + KH * 0.32], sway = Math.sin(t / 260) * 5;
        let kp = null, kop = 0, tilt = 0;
        if (f >= k0 - 0.035 && f < k0) { const u = ease((f - k0 + 0.035) / 0.035); kp = [-KW + (target[0] + KW) * u, vh + KH + (target[1] - vh - KH) * u]; kop = 1; tilt = -30 * (1 - u); }
        else if (f >= k0 && f <= k1) { kp = target; kop = 1; tilt = sway + (khist.length > 2 ? clamp((khist[0][1] - khist[2][1]) * 1.5, -14, 14) : 0); kiteEnd = { x: target[0], y: target[1], t }; }
        else if (kiteEnd && f > k1) { const u = clamp((t - kiteEnd.t) / 900, 0, 1); kp = [kiteEnd.x + u * vw * 0.3, kiteEnd.y - u * vh * 0.25]; kop = 1 - u; tilt = 10 * u; if (u >= 1) kiteEnd = null; }
        if (kp) {
          kiteG.setAttribute('opacity', px(kop)); kiteTails.setAttribute('opacity', px(kop));
          kiteG.setAttribute('transform', `translate(${px(kp[0])} ${px(kp[1])}) rotate(${px(tilt)})`);
          khist.unshift([kp[0], kp[1] + KH * 0.5]); if (khist.length > 22) khist.pop();
          tails.forEach((tl, j) => tl.setAttribute('d', kkLine(khist.map(([x, y], n) => [x + (j ? 8 : -8) * sc + Math.sin(n * 0.7 + t / 150 + j) * 4 * sc, y + n * 2 * sc]))));
        } else { kiteG.setAttribute('opacity', '0'); kiteTails.setAttribute('opacity', '0'); khist.length = 0; }
      }
      raf = requestAnimationFrame(frame);
    })();
    return () => {
      alive = false; cancelAnimationFrame(raf);
      setHidden(false);
      scroll.forEach(a => { try { a.finish(); } catch (e) { /* gone */ } });
      // the flight overlay hides at contact, so the shuriken, the kite and the smoke fade on a layer of their own
      const layer = svgEl('svg', { 'aria-hidden': 'true' });
      layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:6';
      stage.appendChild(layer); layer.appendChild(group);
      group.animate([{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }], { duration: 1200, fill: 'forwards' }).finished.then(() => layer.remove(), () => layer.remove());
      // the scroll, with the ink on it, stays up for the landing, which takes it over at contact; if no landing does,
      // it fades
      if (fly) {
        kkLand = fly;
        fly.timer = setTimeout(() => {
          if (kkLand !== fly) return;
          kkLand = null;
          kkShowArt(900);
          fly.page.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' }).finished.then(() => { fly.page.remove(); kkDrop(); }, () => { fly.page.remove(); kkDrop(); });
        }, 1500);
      }
    };
  }

  // ---------- landing ----------

  // Kakuranger landing (robot units, the bay's 400 x 560 drawing, from contact; the page in screen pixels): a castle
  // roof rises up the scroll under the robot's feet, its ridge on the line of the feet; the boot shells hover in red
  // where they landed; the five ninja drop in from above the page one by one, flipping, and land crouched round the
  // robot, the red one in the middle on the slope below; the yokai creep in closer, their eyes blinking; the boots
  // vanish in a puff of smoke and are on the legs as it clears; two seal blocks come down on the boots at once and
  // leave the red seal on each, with a jolt and the moon flaring; the yokai flee off the page and the ninja leap for
  // joy; the scroll rolls shut across the page from the right, taking the painting with it, and the hangar comes back.
  const KKL = { roof: 100, roofMs: 1000, ninja: [1300, 1650, 2000, 2350, 2700], fall: 650, creep: 3300, creepMs: 2300, puff: 5800, show: 5950, seal: 6300, hit: 6800,
    lift: 7000, flee: 7000, fleeMs: 1300, hop: 7700, fadeFx: 9000, roll: 9500, rollMs: 2100, close: 11600, closeMs: 600, art: 10200, end: 12500 };

  function kakuLanding({ robot, part: flown }) {
    const L = KKL, anims = [], keep = a => { anims.push(a); return a; };
    const o = ms => clamp(ms / L.end, 0, 1);
    const { bay: owner } = bayBox(robot);
    kkLift(owner, robot);
    const part = robot.querySelector('[data-part-number="15"]') || flown;
    // visibility, not opacity: the install job puts the part's opacity back when it ends, which in the app is at contact
    if (part) part.style.visibility = 'hidden';
    const layer = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, robot);
    const ldefs = svgEl('defs', {}, layer);
    const rnd = kkRandom(1994);
    const m = robot.getScreenCTM ? robot.getScreenCTM() : null;
    const [vw, vh] = kkView(), mn = Math.min(vw, vh), sc = clamp(mn / 480, 0.75, 1.8);
    const S2 = (x, y) => m ? [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f] : [x, y];
    const fly = kkLand;
    if (fly) { clearTimeout(fly.timer); kkLand = null; }
    if (part) kkAfter(layer, L.show, () => { part.style.visibility = ''; });
    const clock = keep(svgEl('g', {}, layer).animate([{ opacity: 1 }, { opacity: 1 }], { duration: L.end }));

    // the stand-in boots: hovering in red where they landed, gone in the puff of smoke
    const bootFill = kkLinear(ldefs, [[0, '#ff6a52'], [0.5, KK_TEAM[0]], [1, '#7a1410']], 0, 0, 1, 1);
    [-1, 1].forEach(side => {
      const pts = side < 0 ? KK_BOOT : KK_BOOT.map(([x, y]) => [400 - x, y]), cx = side < 0 ? 158 : 242, g = svgEl('g', {}, layer);
      svgEl('path', { d: kkPoly(pts), fill: bootFill, stroke: '#4a0a08', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
      svgEl('path', { d: `M${cx - 30} 523 H${cx + 30}`, stroke: '#e8b24a', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
      g.style.transformBox = 'view-box'; g.style.transformOrigin = `${cx}px 535px`;
      const T = dy => `translate(0px, ${px(dy)}px)`, frames = [{ transform: T(0), opacity: 1, offset: 0 }, { transform: T(-18), opacity: 1, offset: o(500) }];
      for (let t = 950; t < L.puff - 100; t += 450) frames.push({ transform: T(-18 + ((t / 450) % 2 ? 4 : -4)), opacity: 1, offset: o(t) });
      frames.push({ transform: T(-18), opacity: 1, offset: o(L.puff + 60) }, { transform: T(-18), opacity: 0, offset: o(L.puff + 61) }, { transform: T(-18), opacity: 0 });
      keep(g.animate(frames, { duration: L.end, easing: 'ease-in-out', fill: 'both' }));
    });
    // the seals on the boots, in the robot's own units, so they sit on the armour
    const bootW = 80;
    [158, 242].forEach(cx => {
      const g = svgEl('g', { transform: `translate(${cx} 510)`, opacity: 0 }, layer);
      kkSealMark(g, bootW * 0.42, rnd);
      keep(g.animate([{ opacity: 0 }, { opacity: 0, offset: o(L.hit) }, { opacity: 1, offset: o(L.hit + 1) }, { opacity: 1, offset: o(L.fadeFx) }, { opacity: 0, offset: o(L.fadeFx + 700) }, { opacity: 0 }], { duration: L.end, easing: 'linear', fill: 'both' }));
    });

    // the page: the scroll from the flight (unrolled afresh if it has gone) and the effects over the robot
    let page = fly ? fly.page : null, pg = fly ? fly.pg : null, W = fly ? fly.W : null;
    // the key has left its socket for the rack: close the hole the scroll kept round it
    if (pg) pg.uncut();
    const front = m ? kkLayer(null) : null;
    if (m && !page) {
      page = kkLayer(4);
      if (page) {
        pg = kkPage(page, vw, vh);
        W = kkWorld(pg, pg.back, vw, vh);
        W.full();
        keep(W.world.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, fill: 'forwards' }));
      }
    }
    let stop = null;
    if (W && front) {
      const fdefs = svgEl('defs', {}, front), fx = svgEl('g', {}, front), endFx = svgEl('g', {}, front);
      const rb0 = robot.getBoundingClientRect ? robot.getBoundingClientRect() : { width: 300, height: 420 };
      const [rcx] = S2(200, 290), rw = rb0.width || 300, rh = rb0.height || 420;
      const Gf = clamp(S2(200, 535)[1], vh * 0.35, vh - 12);
      // the castle roof rises under the robot's feet
      const cg = pin(svgEl('g', {}, W.extra)), half = clamp(rw * 0.6, 50, vw * 0.45);
      const castle = kkCastle(cg, pg.defs, vw, vh, pg.m, Gf, rcx, half, sc), drop = vh + pg.m - Gf + 30;
      keep(cg.animate([{ transform: `translate(0px, ${px(drop)}px)` }, { transform: `translate(0px, ${px(drop)}px)`, offset: o(L.roof) }, { transform: 'translate(0px, -6px)', offset: o(L.roof + L.roofMs * 0.8) }, { transform: 'translate(0px, 0px)', offset: o(L.roof + L.roofMs) }, { transform: 'translate(0px, 0px)' }],
        { duration: L.end, easing: 'cubic-bezier(.3,0,.4,1)', fill: 'both' }));

      // the five ninja drop in, flipping, and land crouched round the robot; the red one last, in the middle
      const H = castle.eave - Gf, ns = clamp(rh / 420 * 1.1, 0.55, 1.6), hx = Math.max(40, Math.min(rw * 1.15, vw / 2 - 30 * ns));
      // the four round the robot keep inside the page (on a phone the robot stands right of the middle), the red one
      // under its feet, low on the slope below the seals
      const mg = 26 * ns + 8, cx0 = clamp(rcx, Math.min(vw / 2, hx + mg), Math.max(vw / 2, vw - hx - mg)) - rcx;
      const spot = { 1: [cx0 - hx, Gf], 2: [cx0 - hx * 0.6, Gf], 0: [0, Gf + H * 0.9], 3: [cx0 + hx * 0.6, Gf], 4: [cx0 + hx, Gf] };
      [1, 2, 3, 4, 0].forEach((i, k) => {
        const t = L.ninja[k], x = clamp(rcx + spot[i][0], 26 * ns + 8, vw - 26 * ns - 8), y = Math.min(spot[i][1], vh - 4), face = i === 0 ? 1 : x < rcx ? 1 : -1;
        const nj = pin(svgEl('g', {}, W.extra)), hop = pin(svgEl('g', {}, nj));
        svgEl('circle', { cx: 0, cy: px(-35 * ns), r: px(60 * ns), fill: kkGlow(pg.defs, KK_GLOW[i], [[0, 0.5], [0.5, 0.18], [1, 0]]) }, hop);
        kkNinja(svgEl('g', { transform: `scale(${face} 1)` }, hop), i, ns, 'crouch', false);
        keep(nj.animate([{ transform: TF(x, -vh * 0.15, 1, 0) }, { transform: TF(x, -vh * 0.15, 1, 0), offset: o(t), easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: TF(x, y, 1, face * 360), offset: o(t + L.fall) },
          { transform: TF(x, y + 3, 1.08, face * 360, 0.88), offset: o(t + L.fall + 90) }, { transform: TF(x, y, 1, face * 360), offset: o(t + L.fall + 220) }, { transform: TF(x, y, 1, face * 360) }], { duration: L.end, easing: 'linear', fill: 'both' }));
        kkPuff(fx, fdefs, x, y - 6 * ns, 50 * ns, t + L.fall - 20, keep, rnd, { n: 6, ms: 700 });
        hop.style.transformOrigin = '0px 0px';
        keep(hop.animate([{ transform: 'translate(0px, 0px)' }, { transform: `translate(0px, ${px(-34 * ns)}px)`, offset: 0.45 }, { transform: 'translate(0px, 0px)', offset: 0.8 }, { transform: 'translate(0px, 0px)' }], { duration: 560, delay: L.hop + k * 90, easing: 'ease-out' }));
      });

      // the yokai creep closer, blinking, flinch at the seals and flee off the page
      W.yokai.forEach((y, k) => {
        const D = y.size * 0.5, tx = y.x - y.ox * D, ty = y.y - y.oy * D, far = vw + vh, t0 = L.creep + k * 150, t1 = L.flee + k * 70;
        const fr = [{ transform: TF(y.x, y.y), offset: 0 }, { transform: TF(y.x, y.y), offset: o(t0) }];
        for (let n = 1; n <= 6; n++) { const u = n / 6; fr.push({ transform: TF(y.x + (tx - y.x) * ease(u), y.y + (ty - y.y) * ease(u), 1, Math.sin(u * Math.PI * 3) * 5), offset: o(t0 + L.creepMs * u) }); }
        fr.push({ transform: TF(tx, ty), offset: o(t1) }, { transform: TF(tx + y.ox * far, ty + y.oy * far, 0.8, y.ox * 40), offset: o(t1 + L.fleeMs) }, { transform: TF(tx + y.ox * far, ty + y.oy * far, 0.8) });
        keep(y.g.animate(fr, { duration: L.end, easing: 'linear', fill: 'both' }));
        keep(y.eyes.animate([{ opacity: 1 }, { opacity: 1, offset: 0.3 }, { opacity: 0.1, offset: 0.36 }, { opacity: 1, offset: 0.42 }, { opacity: 1, offset: 0.7 }, { opacity: 0.1, offset: 0.76 }, { opacity: 1 }], { duration: L.creepMs, delay: t0, easing: 'linear' }));
        y.jolt.style.transformOrigin = `0px ${px(-y.size * 0.3)}px`;
        keep(y.jolt.animate([{ transform: 'rotate(0deg) scale(1)' }, { transform: `rotate(${y.x < vw / 2 ? -16 : 16}deg) scale(0.86, 1.08)`, offset: 0.3 }, { transform: 'rotate(0deg) scale(1)' }], { duration: 420, delay: L.hit, easing: 'ease-out' }));
      });

      // the boots: gone in a puff of smoke, on the legs as it clears
      const bc = [S2(158, 510), S2(242, 510)], bs = bootW * Math.hypot(m.a, m.b);
      bc.forEach(([x, y]) => kkPuff(fx, fdefs, x, y - 10, bs * 1.3, L.puff, keep, rnd, { n: 9, ms: 1000 }));
      // the seals: two blocks come down on the boots at once, a jolt, the moon flares, they lift off
      const HT = L.lift + 500 - L.seal, HS = bs * 0.62;
      bc.forEach(([x, y], k) => {
        const h = pin(svgEl('g', { opacity: 0 }, fx));
        kkHanko(h, fdefs, HS);
        keep(h.animate([{ transform: TF(x, y - vh * 0.08, 3.5, k ? 8 : -8), opacity: 0 }, { transform: TF(x, y - vh * 0.04, 2.5, k ? 4 : -4), opacity: 0.7, offset: 0.25 }, { transform: TF(x, y, 1), opacity: 1, offset: (L.hit - L.seal) / HT },
          { transform: TF(x, y, 1), opacity: 1, offset: (L.lift - L.seal) / HT }, { transform: TF(x + (k ? 20 : -20), y - vh * 0.08, 1.7), opacity: 0 }], { duration: HT, delay: L.seal, easing: 'cubic-bezier(.6,0,.9,.6)', fill: 'forwards' }));
        const fl = pin(svgEl('circle', { r: 100, fill: kkGlow(fdefs, '#ff7a5a'), opacity: 0 }, fx));
        keep(fl.animate([{ transform: TF(x, y, 0.3), opacity: 1 }, { transform: TF(x, y, bs / 40), opacity: 0 }], { duration: 700, delay: L.hit, easing: 'ease-out', fill: 'forwards' }));
        for (let n = 0; n < 10; n++) {
          const a = n / 10 * Math.PI * 2 + rnd() * 0.4, d = bs * (0.6 + rnd() * 0.5), sp = pin(svgEl('circle', { r: px(2.6 * sc), fill: n % 2 ? KK_SEAL : KK_GLOW[n % 5], opacity: 0 }, fx));
          keep(sp.animate([{ transform: TF(x, y, 1), opacity: 1 }, { transform: TF(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, 0.4), opacity: 0 }], { duration: 650, delay: L.hit + 30, easing: 'ease-out', fill: 'forwards' }));
        }
      });
      const moonF = pin(svgEl('circle', { r: 100, fill: kkGlow(fdefs, KK_MOON), opacity: 0 }, fx));
      keep(moonF.animate([{ transform: TF(W.MX, W.MY, W.MR / 60), opacity: 0.9 }, { transform: TF(W.MX, W.MY, W.MR / 25), opacity: 0 }], { duration: 900, delay: L.hit + 60, easing: 'ease-out', fill: 'forwards' }));
      kkShake([pg.back, owner && owner.style ? owner : null], L.hit, 500, 9 * sc, keep, 71);
      keep(fx.animate([{ opacity: 1 }, { opacity: 1, offset: o(L.fadeFx) }, { opacity: 0, offset: o(L.fadeFx + 600) }, { opacity: 0 }], { duration: L.end, fill: 'both' }));

      // the scroll rolls shut: the right roller sweeps across the page to the left one, then the closed scroll folds
      // away into a last puff of smoke; the hangar comes back into the bay as it goes
      const [ox0, ox1] = W.open, shut = ox0 + W.RW * 0.9;
      stop = kkDrive(layer, clock, t => {
        if (t < L.roll) return;
        if (t < L.close) W.reveal(ox0, ox1 + (shut - ox1) * ease((t - L.roll) / L.rollMs), 1);
        else W.reveal(ox0, shut, 1 - ease(clamp((t - L.close) / L.closeMs, 0, 1)), vh / 2);
      });
      kkPuff(endFx, fdefs, ox0 + W.RW / 2, vh / 2, clamp(mn * 0.25, 80, 220), L.close + L.closeMs - 150, keep, rnd, { n: 10, ms: 900 });
      kkAfter(layer, L.art, () => kkShowArt(L.end - L.art));
    } else {
      if (page) page.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' });
      kkAfter(layer, L.art, () => kkShowArt(L.end - L.art));
    }
    return Promise.allSettled(anims.map(x => x.finished)).then(() => {
      if (stop) stop();
      if (part) part.style.visibility = '';
      layer.remove();
      kkDrop();
      if (page) page.remove();
      if (front) front.remove();
    });
  }

  // click: the scroll unrolls, the smoke bomb, the paper screens and their shadows, the yokai in the margins, the brush
  // strokes become the ninja, the shuriken, the seal; flight: the rooftop run, the smoke hops, the shuriken ride and the
  // kite, painted on the scroll in ink; landing: the castle roof, the ninja drop in, the smoke-puff arrival, the seals
  // on the boots, the yokai scatter and the scroll rolls shut
  themes.kakuranger = { charge: kakuClick, flight: { duration: KK_FLY.duration, cue: kakuCue, route: kakuRoute, easing: 'linear', wake: false, trail: kakuTrail, land: kakuLanding } };
})(typeof window !== 'undefined' ? window : globalThis);
