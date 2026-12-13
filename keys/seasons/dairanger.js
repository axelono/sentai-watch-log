// Dairanger (1993), a new key (Axel, 2026-12-12: 15 of 18 picks). Premise only: five warriors who fight with ki and
// kung fu, each with a mythical beast (red dragon, green lion, blue pegasus, yellow kirin, pink phoenix). Click: golden
// ki swirls in from the edges of the screen and pours into the key; red temple doors with gold studs swing shut round
// it and open again on a sea of clouds with mountain peaks poking through, and the gate falls away as we pass through;
// a bronze gong is struck beside the key and its rings ripple across the page; the gem glows like a dragon's pearl and
// lifts out, and the dragon on the key uncoils and chases it round the whole page; the five silver stars fly out to
// become the points of a five-pointed star drawn across the screen, the pearl runs round the star with the dragon
// after it, and the dragon catches it and carries it home into the key. Flight: the shin plates ride the red dragon
// through the clouds while misty peaks scroll past like an ink painting; the flight traces the five-pointed star
// across the sky, coiling at each point, and leaves a ribbon of ki in the team's colours. Landing: the bay becomes a
// temple courtyard (red pillars, a tiled roof and flagstones that run on across the page), the five beasts stand at
// the points of a star round the robot, five silver stars spin in round the shins and lock the plates in, and the
// dragon wraps once round the robot and rises into the sky.
// Registers its theme in SentaiKeyTurnKit.themes; keys/key-turn.js plays it (see docs/DESIGN.md, "Part install").
(function (root) {
  'use strict';
  const { themes, svgEl, randomId, bayBox, pageLayer } = root.SentaiKeyTurnKit;

  const DR_TEAM = ['#d63a2f', '#2f9e4f', '#2f6fd6', '#f2c230', '#ef7fb4'];   // dragon, lion, pegasus, kirin, phoenix
  const DR_EDGE = ['#ffc2b0', '#c8f0c8', '#c4dcff', '#fff2b8', '#ffd6ea'];   // a pale rim for each
  const DR_GLOW = ['#ff9a80', '#8ee6a0', '#9cc4ff', '#ffe68a', '#ffbedc'];   // the colours as light
  const DR_DARK = ['#7a1410', '#17602e', '#173f8a', '#9a7410', '#9a3a68'];   // a shade darker, for far legs and folds
  const DR_JADE = '#277C70', DR_GOLD = '#F5C25A', DR_IVORY = '#fff6dc', DR_PEARL = '#fffaf0', DR_SILVER = '#e8edf4';
  const DR_RED = '#d02a1e', DR_RED_DARK = '#4a0a08', DR_FLAME = '#ff9a3c', DR_INK = '#26313b';
  const DR_SKY = [[0, '#1d2a5e'], [0.45, '#5466a8'], [0.8, '#e2ac86'], [1, '#f8dcaa']];   // dawn over the clouds
  const DR_SEAL = [120, 134];                                                                 // the gem's middle
  const DR_MARKS = [0, 1, 2, 3, 4].map(i => { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; return [120 + Math.cos(a) * 88, 134 + Math.sin(a) * 88]; });
  const DR_PLATE = [[146, 424], [186, 424], [188, 484], [144, 484]];                         // the left shin plate (robot units)

  const px = v => (+v).toFixed(1);
  // turn and scale round the layer's own 0 0, so every transform carries its own translate
  const pin = node => { node.style.transformBox = 'view-box'; node.style.transformOrigin = '0px 0px'; return node; };
  const TF = (x, y, s = 1, r = 0, sy = Math.abs(s)) => `translate(${px(x)}px, ${px(y)}px) rotate(${px(r)}deg) scale(${(+s).toFixed(3)}, ${(+sy).toFixed(3)})`;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const deg = r => r * 180 / Math.PI, deg2r = d => d * Math.PI / 180;
  const ease = u => { u = clamp(u, 0, 1); return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; };
  function drRandom(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  // a soft fill for glows, mist and ki: a radial fade to clear, in place of a blur filter
  function drGlow(defs, colour, stops) {
    const id = randomId('dr-glow-'), g = svgEl('radialGradient', { id }, defs);
    (stops || [[0, 1], [0.45, 0.7], [0.75, 0.25], [1, 0]]).forEach(([off, op]) => svgEl('stop', { offset: off, 'stop-color': colour, 'stop-opacity': op }, g));
    return `url(#${id})`;
  }
  function drLinear(defs, stops, x1, y1, x2, y2, user) {
    const id = randomId('dr-lin-'), g = svgEl('linearGradient', user ? { id, gradientUnits: 'userSpaceOnUse', x1, y1, x2, y2 } : { id, x1, y1, x2, y2 }, defs);
    stops.forEach(([off, c, op]) => svgEl('stop', { offset: off, 'stop-color': c, 'stop-opacity': op == null ? 1 : op }, g));
    return `url(#${id})`;
  }
  function drLayer(z) { const p = pageLayer(); if (p && z != null) p.style.zIndex = String(z); return p; }
  const drView = () => [typeof innerWidth === 'number' ? innerWidth : 800, typeof innerHeight === 'number' ? innerHeight : 600];
  const drMapPath = (d, f) => d.replace(/(-?\d*\.?\d+)[ ,]+(-?\d*\.?\d+)/g, (_, x, y) => f(+x, +y).map(px).join(' '));
  const drPoly = pts => 'M' + pts.map(([x, y]) => `${px(x)} ${px(y)}`).join(' L') + ' Z';
  const drLine = pts => 'M' + pts.map(([x, y]) => `${px(x)} ${px(y)}`).join(' L');
  // a five-pointed star round cx cy, its first point straight up
  function drStarPts(cx, cy, R, r, rx = 1, ry = 1) {
    const pts = [];
    for (let k = 0; k < 10; k++) { const a = deg2r(-90 + k * 36), rr = k % 2 ? r : R; pts.push([cx + Math.cos(a) * rr * rx, cy + Math.sin(a) * rr * ry]); }
    return pts;
  }
  // A spiral from its outer end at angle a0 inwards over turns, round cx cy: the scroll of a cloud, a mane's curl.
  function drCurl(cx, cy, r, turns, a0 = 0, dir = 1) {
    const pts = [], n = Math.max(10, Math.round(turns * 18));
    for (let k = 0; k <= n; k++) { const u = k / n, a = a0 + dir * u * turns * Math.PI * 2, rr = r * (1 - u * 0.82); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    return drLine(pts);
  }
  // the ring of a circle as a path, so many can share one path
  const drDot = (x, y, r) => `M${px(x - r)} ${px(y)} a${px(r)} ${px(r)} 0 1 0 ${px(2 * r)} 0 a${px(r)} ${px(r)} 0 1 0 ${px(-2 * r)} 0 Z`;

  // The page: a layer at z-index 4, above the bench and the bay but under the flying part (its overlay is at 5).
  // Everything on it sits in one group behind a clip path, an outline of the window with holes cut (even-odd) where
  // the key and the bay show through.
  function drPage(page, vw, vh) {
    const defs = svgEl('defs', {}, page), id = randomId('dr-page-'), m = 60;
    const outer = `M${-m} ${-m} H${px(vw + m)} V${px(vh + m)} H${-m} Z`, holes = [];
    const cut = svgEl('path', { d: outer, 'clip-rule': 'evenodd' }, svgEl('clipPath', { id, clipPathUnits: 'userSpaceOnUse' }, defs));
    const back = svgEl('g', { 'clip-path': `url(#${id})` }, page);
    return { page, defs, back, m, cut(d) { holes.push(d); cut.setAttribute('d', outer + ' ' + holes.join(' ')); } };
  }
  function drHole(pg, r) { pg.cut(`M${px(r.left)} ${px(r.top)} H${px(r.left + r.width)} V${px(r.top + r.height)} H${px(r.left)} Z`); }
  // While the click's world, the flight and the landing are up, the bay is lifted above the page (z-index 5 against
  // the page's 4), so the robot never shows only through a hole in the page, and the hangar drawn behind the robot is
  // hidden, so the page's world shows through the bay: the robot stands in the same world as the rest of the screen,
  // not in a box. Put back when the landing ends (the hangar fades in as everything else fades out), or after a minute.
  let drLifted = null;
  function drLift(bay, robot) {
    if (!bay || !bay.style) return;
    if (!drLifted || drLifted.bay !== bay) {
      drDrop();
      drLifted = { bay, position: bay.style.position, zIndex: bay.style.zIndex, art: [] };
      bay.style.position = 'relative'; bay.style.zIndex = '5';
    }
    // the hangar: everything in the bay's drawing before the robot's own
    let own = robot;
    while (own && own.parentNode && own.parentNode !== bay) own = own.parentNode;
    if (own && own.parentNode === bay && !drLifted.art.length) {
      for (let n = bay.firstElementChild; n && n !== own; n = n.nextElementSibling) {
        if (!n.style || n.tagName === 'defs' || n.tagName === 'title') continue;
        drLifted.art.push({ n, v: n.style.visibility });
        n.style.visibility = 'hidden';
      }
    }
    clearTimeout(drLifted.timer);
    drLifted.timer = setTimeout(drDrop, 240000);
  }
  // the hangar back, fading in over ms
  function drShowArt(ms) {
    const l = drLifted;
    if (!l) return;
    l.art.forEach(({ n, v }) => {
      n.style.visibility = v;
      if (ms && n.animate) n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, easing: 'ease-in-out' });
    });
    l.art = [];
  }
  function drDrop() {
    const l = drLifted;
    if (!l) return;
    drShowArt(0);
    drLifted = null; clearTimeout(l.timer);
    l.bay.style.position = l.position; l.bay.style.zIndex = l.zIndex;
  }
  // the bay and its robot, found on the page (the click is handed only the key)
  function drFindBay() {
    const doc = root.document, robot = doc && doc.querySelector ? doc.querySelector('svg[data-era] svg[data-robot]') : null;
    const bay = robot && robot.ownerSVGElement;
    return bay && bay.style ? { bay, robot } : null;
  }
  function drShake(nodes, t, ms, amp, keep, seed) {
    const rnd = drRandom(seed || 61), frames = [];
    for (let n = 0; n <= 14; n++) {
      const a = amp * (1 - n / 14);
      frames.push({ transform: n === 14 ? 'translate(0px, 0px)' : `translate(${px((rnd() * 2 - 1) * a)}px, ${px((rnd() * 2 - 1) * a)}px)` });
    }
    nodes.filter(Boolean).forEach(node => keep(node.animate(frames, { duration: ms, delay: t, easing: 'linear' })));
  }
  // The dragon's body: NB + 1 points spaced seg apart along where the head has been, walking back in time from t
  // (so the dragon keeps its length however fast it goes); when the head has been still, the rest of the points wait
  // where it was a few seconds ago, bunched up
  function drBodyPts(headAt, t, NB, seg, back = 4000, dt0 = 6) {
    const pts = [headAt(t)];
    let prev = pts[0], dt = dt0, tt = t, acc = 0;
    while (pts.length <= NB && t - tt < back) {
      tt -= dt;
      const q = headAt(tt), d = Math.hypot(q[0] - prev[0], q[1] - prev[1]);
      if (acc + d >= seg) {
        const f = (seg - acc) / (d || 1), c = [prev[0] + (q[0] - prev[0]) * f, prev[1] + (q[1] - prev[1]) * f];
        pts.push(c); prev = c; acc = 0; tt += dt * (1 - f);
      } else { acc += d; prev = q; }
    }
    while (pts.length <= NB) pts.push(prev);
    return pts;
  }
  // the point d pixels along a polyline from its first point (its last point beyond its end)
  function drAlong(poly, d) {
    for (let i = 1; i < poly.length; i++) {
      const a = poly[i - 1], b = poly[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (d <= l) { const u = l ? d / l : 0; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
      d -= l;
    }
    return poly[poly.length - 1];
  }
  // The dragon between phases: it never leaves the screen, so its last pose (window pixels) is held on a page layer of
  // its own, breathing gently, until the next phase takes it up and draws on from it (or, if none does, it fades)
  let drBaton = null;
  function drDropBaton(fade) {
    const b = drBaton;
    if (!b) return;
    drBaton = null; clearTimeout(b.timer);
    if (fade && b.page.animate) b.page.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: 'forwards' }).finished.then(() => b.page.remove(), () => b.page.remove());
    else b.page.remove();
  }
  function drHold(pts, W, extra, ms) {
    drDropBaton();
    if (!pts || pts.length < 2 || !pts.every(q => Number.isFinite(q[0]) && Number.isFinite(q[1]))) return;
    const page = drLayer(null);
    if (!page) return;
    const g = pin(svgEl('g', {}, page)), dragon = drDragon(g);
    dragon.update(pts, W);
    if (g.animate) g.animate([{ transform: 'translate(0px, 0px)' }, { transform: `translate(0px, ${px(-W * 0.1)}px)` }], { duration: 650, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' });
    drBaton = Object.assign({ page, pts, W }, extra || {});
    drBaton.timer = setTimeout(() => drDropBaton(true), ms);
  }
  function drTakeBaton() { const b = drBaton; if (!b) return null; drBaton = null; clearTimeout(b.timer); b.page.remove(); return b; }
  // run fn after ms of animation time (an animation, not a timer, so it keeps step when the preview slows things down)
  function drAfter(parent, ms, fn) {
    const tick = svgEl('g', {}, parent);
    const a = tick.animate([{ opacity: 1 }, { opacity: 1 }], { duration: Math.max(1, ms) });
    a.finished.then(() => { tick.remove(); fn(); }, () => tick.remove());
    return a;
  }

  // ---------- drawings ----------

  // The red dragon, drawn fresh every frame from a line of points (screen units, head first): a body that tapers to
  // the tail, with a dark outline; a gold belly of plates along one side and dark scales along the other; orange fins
  // down its back; four legs with ivory claws; a flame of a tail; and the head, with an open jaw, ivory fangs, golden
  // horns and brow, a flaming mane, a beard and long whiskers. W is its width; the head flips over (by its heading,
  // with some slack) so it is never upside down for long.
  function drDragonHead(parent) {
    const h = svgEl('g', {}, parent);
    const S = { 'vector-effect': 'non-scaling-stroke', 'stroke-linejoin': 'round' };
    const P = (d, a) => svgEl('path', Object.assign({ d }, S, a), h);
    P('M-0.5 -0.2 L-1.5 -0.95 L-0.75 -0.6 L-1.35 -1.4 L-0.35 -0.8 L-0.6 -1.6 L0.25 -0.9 L0.45 -1.2 L0.7 -0.62 Z', { fill: DR_FLAME, stroke: '#8a2a08', 'stroke-width': 1 });
    P('M-0.5 0.2 L-1.4 0.85 L-0.55 0.5 L-0.9 1.1 L0.05 0.55 Z', { fill: DR_FLAME, stroke: '#8a2a08', 'stroke-width': 1 });
    P('M0.62 -0.72 Q0.1 -1.55 -0.75 -1.85 Q0 -1.42 0.24 -1.08 Q-0.1 -1.3 -0.38 -1.3 Q0.1 -1.02 0.42 -0.62 Z', { fill: DR_GOLD, stroke: '#7a4c0c', 'stroke-width': 1.2 });
    P('M1.25 0.05 L2.55 -0.12 L2.55 0.46 L1.25 0.3 Z', { fill: '#5a0d0a' });
    P('M-0.42 -0.55 Q0.2 -0.98 1.0 -0.88 L1.5 -0.72 Q2.3 -0.88 2.92 -0.62 Q3.28 -0.46 3.22 -0.18 L2.52 -0.1 L1.3 0.05 L0.2 0.16 Q-0.42 0.1 -0.42 -0.55 Z', { fill: DR_RED, stroke: DR_RED_DARK, 'stroke-width': 1.6 });
    P('M0.2 0.16 L1.3 0.3 L2.52 0.46 L2.84 0.64 L2.3 0.8 L1.0 0.72 Q0.2 0.62 0.2 0.16 Z', { fill: DR_RED, stroke: DR_RED_DARK, 'stroke-width': 1.6 });
    P('M2.32 -0.09 l0.08 0.3 l0.09 -0.32 Z M1.92 -0.05 l0.06 0.21 l0.07 -0.22 Z M1.52 0 l0.06 0.18 l0.06 -0.19 Z M2.38 0.48 l0.08 -0.27 l0.09 0.29 Z M1.96 0.43 l0.06 -0.2 l0.07 0.21 Z', { fill: DR_IVORY });
    P('M0.9 -0.86 Q1.5 -1.08 1.95 -0.72 Q1.4 -0.78 0.9 -0.7 Z M0.3 -0.2 Q0.9 -0.35 1.2 -0.1 Q0.8 0 0.3 -0.05 Z', { fill: DR_GOLD, stroke: '#7a4c0c', 'stroke-width': 0.8 });
    P('M0.92 0.72 L1.1 1.22 L1.3 0.76 L1.5 1.12 L1.62 0.74 Z', { fill: DR_GOLD, stroke: '#7a4c0c', 'stroke-width': 0.8 });
    svgEl('ellipse', Object.assign({ cx: 1.55, cy: -0.55, rx: 0.23, ry: 0.15, fill: '#ffe58a', stroke: DR_RED_DARK, 'stroke-width': 1.2 }, S), h);
    svgEl('circle', { cx: 1.62, cy: -0.55, r: 0.075, fill: '#140404' }, h);
    svgEl('circle', { cx: 3.02, cy: -0.46, r: 0.07, fill: DR_RED_DARK }, h);
    P('M2.9 -0.36 Q3.6 -0.1 4.0 -0.62 Q4.3 -1.02 4.75 -0.8 M2.86 -0.24 Q3.5 0.32 4.12 0.2 Q4.52 0.14 4.85 0.46', { fill: 'none', stroke: DR_GOLD, 'stroke-width': 1.6, 'stroke-linecap': 'round' });
    return h;
  }
  function drDragon(parent) {
    const g = svgEl('g', { 'pointer-events': 'none' }, parent);
    const P = a => svgEl('path', Object.assign({ 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, a), g);
    const legsOut = P({ fill: 'none', stroke: DR_RED_DARK }), legs = P({ fill: 'none', stroke: DR_RED });
    const claws = P({ fill: 'none', stroke: DR_IVORY, 'stroke-width': 1.6 });
    const tail = P({ fill: DR_FLAME, stroke: '#8a2a08', 'stroke-width': 1 });
    const fins = P({ fill: DR_FLAME, stroke: '#8a2a08', 'stroke-width': 1 });
    const body = P({ fill: DR_RED, stroke: DR_RED_DARK, 'stroke-width': 2 });
    const scales = P({ fill: 'none', stroke: '#8e1712' });
    const belly = P({ fill: DR_GOLD, stroke: '#a8661e', 'stroke-width': 1 });
    const plates = P({ fill: 'none', stroke: '#b0702a', 'stroke-width': 1 });
    const head = drDragonHead(g);
    let flip = 1, lastH = 0, lastW = 0;
    return {
      g,
      // the jaw, in screen units, for the pearl
      jaw: { x: 0, y: 0 },
      update(pts, W) {
        const n = pts.length - 1;
        if (n < 4 || !(W > 0.5)) { g.setAttribute('opacity', '0'); return; }
        g.removeAttribute('opacity');
        const T = [], N = [], hw = [];
        for (let i = 0; i <= n; i++) {
          const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)];
          let tx = a[0] - b[0], ty = a[1] - b[1];
          const l = Math.hypot(tx, ty);
          if (l > 0.01) { tx /= l; ty /= l; } else if (i) { tx = T[i - 1][0]; ty = T[i - 1][1]; } else { tx = Math.cos(lastH); ty = Math.sin(lastH); }
          T.push([tx, ty]); N.push([-ty, tx]);
          const u = i / n, wf = u < 0.08 ? 0.78 + u / 0.08 * 0.22 : Math.max(0.12, 1 - Math.pow((u - 0.08) / 0.92, 1.3) * 0.9);
          hw.push(W * wf / 2);
        }
        const at = (i, k) => [pts[i][0] + N[i][0] * k, pts[i][1] + N[i][1] * k];
        const left = [], right = [];
        for (let i = 0; i <= n; i++) { left.push(at(i, hw[i])); right.push(at(i, -hw[i])); }
        const tip = [pts[n][0] - T[n][0] * W * 0.25, pts[n][1] - T[n][1] * W * 0.25];
        body.setAttribute('d', drPoly(left.concat([tip], right.reverse())));
        // the belly: a band of gold plates along the +normal side
        const b0 = 2, b1 = n - 4, bo = [], bi = [];
        let pl = '';
        for (let i = b0; i <= b1; i++) {
          const o1 = at(i, hw[i] * 0.86), o2 = at(i, hw[i] * 0.2);
          bo.push(o1); bi.push(o2);
          if (i > b0 && i < b1) pl += `M${px(o1[0])} ${px(o1[1])} L${px(o2[0])} ${px(o2[1])} `;
        }
        belly.setAttribute('d', drPoly(bo.concat(bi.reverse())));
        plates.setAttribute('d', pl || 'M0 0');
        // scales down the back, a dashed line of dark dots
        const sc = [];
        for (let i = 1; i <= n - 3; i++) sc.push(at(i, -hw[i] * 0.4));
        if (Math.abs(W - lastW) > W * 0.02) {
          scales.setAttribute('stroke-width', px(W * 0.16));
          scales.setAttribute('stroke-dasharray', `${px(W * 0.1)} ${px(W * 0.24)}`);
          legsOut.setAttribute('stroke-width', px(W * 0.3 + 3)); legs.setAttribute('stroke-width', px(W * 0.3));
          lastW = W;
        }
        scales.setAttribute('d', drLine(sc));
        // fins down the back
        let fd = '';
        // sized from the body's width, not the spacing of the points, so a fast stretch of body doesn't grow sails
        for (let i = 3; i <= n - 5; i += 3) {
          const base = at(i, -hw[i] * 0.9), tx = T[i][0], ty = T[i][1], fl = W * 0.3 * (0.4 + hw[i] / (W / 2) * 0.6), nx = -N[i][0], ny = -N[i][1];
          const a = [base[0] + tx * fl, base[1] + ty * fl], b = [base[0] - tx * fl, base[1] - ty * fl];
          const q = [base[0] + nx * fl * 1.3 - tx * fl * 0.9, base[1] + ny * fl * 1.3 - ty * fl * 0.9];
          fd += drPoly([a, q, b]) + ' ';
        }
        fins.setAttribute('d', fd || 'M0 0');
        // four legs on the belly side, bent back, three claws each
        let ld = '', cd = '';
        [0.16, 0.23, 0.55, 0.62].forEach(f => {
          const i = Math.round(n * f), hip = at(i, hw[i] * 0.55), nx = N[i][0], ny = N[i][1], tx = T[i][0], ty = T[i][1];
          const knee = [hip[0] + nx * W * 0.55 - tx * W * 0.3, hip[1] + ny * W * 0.55 - ty * W * 0.3];
          const foot = [knee[0] + nx * W * 0.25 + tx * W * 0.25, knee[1] + ny * W * 0.25 + ty * W * 0.25];
          ld += `M${px(hip[0])} ${px(hip[1])} L${px(knee[0])} ${px(knee[1])} L${px(foot[0])} ${px(foot[1])} `;
          [-0.5, 0, 0.5].forEach(s => { cd += `M${px(foot[0])} ${px(foot[1])} l${px((tx + nx * s) * W * 0.24)} ${px((ty + ny * s) * W * 0.24)} `; });
        });
        legsOut.setAttribute('d', ld); legs.setAttribute('d', ld); claws.setAttribute('d', cd);
        // the tail's flame
        const m1 = Math.max(0, n - 2), tw = Math.max(hw[m1], W * 0.12);
        const f1 = [tip[0] - T[n][0] * W * 0.9 + N[n][0] * W * 0.45, tip[1] - T[n][1] * W * 0.9 + N[n][1] * W * 0.45];
        const f2 = [tip[0] - T[n][0] * W * 1.25, tip[1] - T[n][1] * W * 1.25];
        const f3 = [tip[0] - T[n][0] * W * 0.9 - N[n][0] * W * 0.45, tip[1] - T[n][1] * W * 0.9 - N[n][1] * W * 0.45];
        tail.setAttribute('d', drPoly([at(m1, tw * 1.2), f1, [tip[0] - T[n][0] * W * 0.5, tip[1] - T[n][1] * W * 0.5], f2, [tip[0] - T[n][0] * W * 0.5 - N[n][0] * W * 0.1, tip[1] - T[n][1] * W * 0.5 - N[n][1] * W * 0.1], f3, at(m1, -tw * 1.2)]));
        // the head: on the first point, turned to the heading
        const hx = pts[0][0] - pts[1][0], hy = pts[0][1] - pts[1][1];
        if (Math.hypot(hx, hy) > 0.05) lastH = Math.atan2(hy, hx);
        const c = Math.cos(lastH);
        if (flip > 0 && c < -0.25) flip = -1; else if (flip < 0 && c > 0.25) flip = 1;
        head.setAttribute('transform', `translate(${px(pts[0][0])} ${px(pts[0][1])}) rotate(${px(deg(lastH))}) scale(${px(W)} ${px(W * flip)})`);
        const jx = 3.3 * W, jy = 0.25 * W * flip, ch = Math.cos(lastH), sh = Math.sin(lastH);
        this.jaw.x = pts[0][0] + jx * ch - jy * sh; this.jaw.y = pts[0][1] + jx * sh + jy * ch;
      },
    };
  }
  // The flaming pearl, round 0 0, r across: a glowing pearl with a ring of flame tongues round it (they turn).
  function drPearl(parent, defs, r) {
    const g = pin(svgEl('g', {}, parent));
    svgEl('circle', { r: px(r * 3), fill: drGlow(defs, '#ffe6a0', [[0, 0.8], [0.35, 0.45], [1, 0]]) }, g);
    const flames = pin(svgEl('g', {}, g));
    for (let k = 0; k < 6; k++) {
      const a = k * 60;
      svgEl('path', { d: `M${px(-r * 0.5)} ${px(-r * 0.8)} Q${px(-r * 0.2)} ${px(-r * 1.9)} ${px(r * 0.4)} ${px(-r * 2.1)} Q${px(r * 0.1)} ${px(-r * 1.5)} ${px(r * 0.55)} ${px(-r * 0.8)} Z`, fill: k % 2 ? DR_FLAME : DR_GOLD, opacity: 0.9, transform: `rotate(${a})` }, flames);
    }
    svgEl('circle', { r: px(r), fill: drGlow(defs, DR_PEARL, [[0, 1], [0.55, 1], [0.8, 0.95], [1, 0.9]]), stroke: '#f2d9a0', 'stroke-width': 1.5 }, g);
    svgEl('circle', { cx: px(-r * 0.3), cy: px(-r * 0.35), r: px(r * 0.28), fill: '#ffffff', opacity: 0.9 }, g);
    return { g, flames };
  }
  // An auspicious cloud, the scroll-cloud of temple carvings, round 0 0 and w wide: lobes with one outline round them
  // all (a darker copy drawn first, a little larger), a flat underside, two scrolls curling in and a trailing wisp.
  function drCloud(parent, w, opt = {}) {
    const g = svgEl('g', {}, parent), fill = opt.fill || '#fbf5ea', edge = opt.edge || '#c9a46a', curl = opt.curl || '#d6b27a';
    const lobes = [[-0.36, 0.02, 0.15], [-0.18, -0.12, 0.2], [0.04, -0.17, 0.23], [0.24, -0.08, 0.19], [0.4, 0.04, 0.13], [0.12, 0.05, 0.17], [-0.12, 0.05, 0.17]];
    const outline = lobes.map(([x, y, r]) => drDot(x * w, y * w, r * w + 2.2)).join(' ') + ` M${px(-0.46 * w)} ${px(0.06 * w)} Q${px(-0.6 * w)} ${px(0.1 * w)} ${px(-0.66 * w)} ${px(-0.02 * w)}`;
    svgEl('path', { d: outline, fill: edge, stroke: edge, 'stroke-width': 2.5 }, g);
    svgEl('path', { d: lobes.map(([x, y, r]) => drDot(x * w, y * w, r * w)).join(' ') + ` M${px(-0.5 * w)} ${px(0.04 * w)} H${px(0.53 * w)} V${px(0.13 * w)} H${px(-0.5 * w)} Z`, fill }, g);
    svgEl('path', { d: `${drCurl(-0.18 * w, -0.1 * w, 0.12 * w, 1.4, Math.PI * 0.9, 1)} ${drCurl(0.24 * w, -0.06 * w, 0.11 * w, 1.3, Math.PI * 0.1, -1)} ${drCurl(0.04 * w, -0.16 * w, 0.09 * w, 1.1, Math.PI, 1)}`, fill: 'none', stroke: curl, 'stroke-width': px(clamp(w * 0.018, 1.2, 4)), 'stroke-linecap': 'round' }, g);
    return g;
  }
  // A karst peak, the tall rounded pillar of a Chinese ink painting: from x on the base line, w wide at its foot and h
  // tall, leaning by lean.
  function drPeak(x, base, w, h, lean = 0) {
    const t = x + lean * w;
    return `M${px(x - w / 2)} ${px(base)} C${px(x - w * 0.42)} ${px(base - h * 0.55)} ${px(t - w * 0.36)} ${px(base - h)} ${px(t)} ${px(base - h)} C${px(t + w * 0.34)} ${px(base - h)} ${px(x + w * 0.44)} ${px(base - h * 0.5)} ${px(x + w / 2)} ${px(base)} Z`;
  }
  // A range of peaks from x0 to x1 on a base line, in ink that fades into the mist at the foot; ridges and a few
  // pines brushed in darker on the nearer ranges.
  function drRange(parent, defs, x0, x1, base, hMin, hMax, rnd, ink, opt = {}) {
    const g = svgEl('g', {}, parent), fill = drLinear(defs, [[0, ink, opt.top || 0.95], [0.55, ink, opt.mid || 0.55], [1, ink, 0]], 0, 0, 0, 1);
    let d = '', ridge = '', pines = '';
    for (let x = x0; x < x1;) {
      const w = (hMin + rnd() * (hMax - hMin)) * (0.42 + rnd() * 0.3), h = hMin + rnd() * (hMax - hMin), lean = (rnd() - 0.5) * 0.3;
      d += drPeak(x + w / 2, base, w, h, lean) + ' ';
      if (opt.brush) {
        const tx = x + w / 2 + lean * w;
        ridge += `M${px(tx - w * 0.1)} ${px(base - h * 0.92)} Q${px(tx - w * 0.3)} ${px(base - h * 0.6)} ${px(tx - w * 0.2)} ${px(base - h * 0.3)} `;
        for (let k = 0; k < 2; k++) {
          const sx = tx + (k ? 1 : -1) * w * 0.12, sy = base - h * (0.97 - k * 0.04), s = clamp(h * 0.05, 4, 14);
          pines += `M${px(sx)} ${px(sy - s * 1.6)} L${px(sx - s * 0.7)} ${px(sy)} L${px(sx + s * 0.7)} ${px(sy)} Z M${px(sx)} ${px(sy - s * 2.4)} L${px(sx - s * 0.5)} ${px(sy - s * 1.1)} L${px(sx + s * 0.5)} ${px(sy - s * 1.1)} Z `;
        }
      }
      x += w * (0.5 + rnd() * 0.45);
    }
    svgEl('path', { d, fill }, g);
    if (ridge) svgEl('path', { d: ridge, fill: 'none', stroke: ink, 'stroke-width': 2.4, 'stroke-linecap': 'round', opacity: 0.6 }, g);
    if (pines) svgEl('path', { d: pines, fill: ink, opacity: 0.85 }, g);
    return g;
  }
  // a sky from top to bottom of a rectangle, in stops
  function drSkyRect(parent, defs, x, y, w, h, stops) {
    return svgEl('rect', { x: px(x), y: px(y), width: px(w), height: px(h), fill: drLinear(defs, stops.map(([o, c]) => [o, c]), 0, 0, 0, 1) }, parent);
  }
  // The sea of clouds in screen units: a dawn sky with a low sun, far peaks, a sea of cloud at the line G with peaks
  // poking through it, and rows of scroll clouds in front. Rows (for drifting) and scroll curls (for turning) are
  // handed back with it.
  function drWorld(pg, parent, vw, vh, seed = 1993) {
    const world = svgEl('g', {}, parent), m = pg.m, defs = pg.defs, rnd = drRandom(seed), G = vh * 0.6, sc = clamp(Math.min(vw, vh) / 480, 0.75, 1.8);
    drSkyRect(world, defs, -m, -m, vw + 2 * m, vh + 2 * m, DR_SKY);
    svgEl('circle', { cx: px(vw * 0.76), cy: px(G - vh * 0.05), r: px(Math.max(vw, vh) * 0.32), fill: drGlow(defs, '#fff0c8', [[0, 0.85], [0.18, 0.5], [0.5, 0.15], [1, 0]]) }, world);
    svgEl('circle', { cx: px(vw * 0.76), cy: px(G - vh * 0.05), r: px(Math.min(vw, vh) * 0.06), fill: '#fff4d8', opacity: 0.9 }, world);
    drRange(world, defs, -m, vw + m, G + vh * 0.04, vh * 0.12, vh * 0.3, rnd, '#7d8fb8', { top: 0.75, mid: 0.4 });
    // the sea of cloud: a soft bank from G down, its top a row of lobes
    const sea = svgEl('g', {}, world);
    svgEl('rect', { x: -m, y: px(G + vh * 0.03), width: px(vw + 2 * m), height: px(vh), fill: drLinear(defs, [[0, '#f4ece0'], [1, '#e6dccd']], 0, 0, 0, 1) }, sea);
    let top = '';
    for (let x = -m; x < vw + m; x += 40 * sc) top += drDot(x + rnd() * 20 * sc, G + vh * 0.04 + rnd() * 6 * sc, (22 + rnd() * 18) * sc) + ' ';
    svgEl('path', { d: top, fill: '#f4ece0' }, sea);
    // peaks poking through the clouds, nearer and darker at the sides
    const near = svgEl('g', {}, world);
    drRange(near, defs, -m, vw * 0.3, G + vh * 0.14, vh * 0.28, vh * 0.48, rnd, '#4b5c78', { brush: true, top: 0.92, mid: 0.6 });
    drRange(near, defs, vw * 0.72, vw + m, G + vh * 0.14, vh * 0.26, vh * 0.44, rnd, '#4b5c78', { brush: true, top: 0.92, mid: 0.6 });
    // rows of scroll clouds over the sea and drifting across the sky
    const rows = [], curls = [];
    [[G + vh * 0.08, 0.2, 0.9], [G + vh * 0.2, 0.26, 1], [G + vh * 0.34, 0.32, 1], [vh * 0.18, 0.15, 0.85]].forEach(([y, cw, op], r) => {
      const row = pin(svgEl('g', { opacity: op }, world)), w = clamp(vw * cw, 110, 360);
      for (let x = -w * 0.3 + rnd() * w * 0.5; x < vw + w; x += w * (r === 3 ? 1.8 : 0.85)) {
        const cl = svgEl('g', { transform: `translate(${px(x)} ${px(y + (rnd() - 0.5) * vh * 0.04)}) scale(${rnd() < 0.5 ? -1 : 1} 1)` }, row);
        drCloud(cl, w * (0.8 + rnd() * 0.4));
        curls.push(cl);
      }
      rows.push(row);
    });
    return { world, G, rows, curls, sea, near };
  }

  // The four other beasts, side on, facing right, feet on 0 0, about 110 long (the phoenix stands with its wings up).
  // Each is the body in the member's colour with a pale rim; behind it the far legs or far wing a shade darker; over
  // it the mane, wing or plumes, the face and the ivory claws, hooves or beak.
  function drBeast(parent, i, s) {
    const g = svgEl('g', {}, parent), sw = { 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke' };
    const inner = svgEl('g', { transform: `scale(${s.toFixed(3)})` }, g);
    const P = (d, a) => svgEl('path', Object.assign({ d }, sw, a), inner);
    const body = { fill: DR_TEAM[i], stroke: DR_EDGE[i], 'stroke-width': 2 }, dark = { fill: DR_DARK[i], stroke: DR_EDGE[i], 'stroke-width': 1.5 };
    if (i === 1) { // the lion: a guardian lion with a curly mane, a collar and bell, a curly tail
      P('M26 -18 L27 -1 L36 -1 L35 -18 Z M-30 -18 L-29 -1 L-20 -1 L-19 -18 Z', dark);
      P('M-46 -30 Q-60 -36 -58 -52', { fill: 'none', stroke: DR_TEAM[1], 'stroke-width': 4 });
      P('M-46 -26 Q-50 -42 -34 -44 L4 -44 Q12 -46 18 -50 L40 -52 Q52 -50 54 -40 Q56 -32 50 -28 L46 -22 L38 -22 L34 -16 L34 0 L24 0 L23 -16 L-22 -18 L-24 0 L-34 0 L-35 -18 Q-44 -20 -46 -26 Z', body);
      P('M14 -44 Q8 -58 18 -66 Q24 -76 36 -72 Q48 -76 52 -64 Q60 -58 56 -48 L50 -50 Q44 -58 34 -56 Q24 -54 22 -42 Q18 -34 22 -26 Q12 -30 14 -44 Z', { fill: '#8fd89a', stroke: DR_DARK[1], 'stroke-width': 1.5 });
      P(drDot(-58, -55, 7), { fill: '#8fd89a', stroke: DR_DARK[1], 'stroke-width': 1.5 });
      P([drCurl(20, -60, 5, 1.2, 0, 1), drCurl(32, -66, 5, 1.2, 1, 1), drCurl(46, -64, 5, 1.2, 2, 1), drCurl(16, -46, 4, 1.1, 3, 1), drCurl(-58, -55, 5, 1.2, 0, 1), drCurl(-36, -36, 5, 1, 1, -1), drCurl(28, -12, 4, 1, 2, -1)].join(' '), { fill: 'none', stroke: DR_DARK[1], 'stroke-width': 1.2 });
      P('M20 -44 Q27 -32 22 -22', { fill: 'none', stroke: DR_GOLD, 'stroke-width': 2.5 });
      P(drDot(25, -27, 3.2), { fill: DR_GOLD, stroke: '#7a4c0c', 'stroke-width': 1 });
      P('M46 -32 Q50 -29 54 -32 M44 -50 Q47 -53 51 -50', { fill: 'none', stroke: DR_DARK[1], 'stroke-width': 1.4 });
      P('M52 -41 l3 0 l-1.5 3 Z M47 -31 l1 2 l1 -2 Z M51 -31 l1 2 l1 -2 Z M24 0 l3 0 l-1.5 -2.5 Z M28.5 0 l3 0 l-1.5 -2.5 Z M-34 0 l3 0 l-1.5 -2.5 Z M-29.5 0 l3 0 l-1.5 -2.5 Z', { fill: DR_IVORY });
      svgEl('ellipse', { cx: 46, cy: -46, rx: 2.6, ry: 2, fill: '#ffe58a', stroke: '#12240f', 'stroke-width': 1 }, inner);
    } else if (i === 2) { // the pegasus: a horse with a great feathered wing, a flowing mane and tail
      P('M-30 -48 Q-36 -84 -14 -104 Q-18 -90 -12 -86 Q-20 -76 -10 -72 Q-16 -62 -6 -58 Z', { fill: '#b9cdf2', stroke: DR_DARK[2], 'stroke-width': 1.5 });
      P('M14 -26 L16 -1 L24 -1 L22 -26 Z M-28 -24 L-30 -1 L-22 -1 L-20 -24 Z', dark);
      P('M-42 -40 Q-58 -36 -62 -18 Q-54 -28 -48 -26 Q-58 -14 -56 -4 Q-48 -22 -40 -30', { fill: '#dfe9ff', stroke: DR_DARK[2], 'stroke-width': 1.2 });
      P('M-44 -36 Q-40 -48 -20 -48 L14 -48 Q22 -58 30 -70 Q36 -78 46 -74 L54 -62 L50 -58 L42 -60 Q38 -50 34 -42 Q30 -30 22 -28 L22 0 L14 0 L12 -24 L-22 -24 L-26 0 L-34 0 L-34 -26 Q-44 -28 -44 -36 Z', body);
      P('M26 -66 Q16 -54 18 -46 Q24 -58 30 -62 Q22 -50 26 -42 Q30 -56 36 -70 Z', { fill: '#dfe9ff', stroke: DR_DARK[2], 'stroke-width': 1.2 });
      P('M-12 -48 Q-20 -96 12 -116 Q6 -102 14 -98 Q6 -86 18 -82 Q10 -72 20 -66 Q8 -60 4 -50 Z', { fill: '#eef4ff', stroke: DR_DARK[2], 'stroke-width': 1.5 });
      P('M-6 -56 Q-4 -80 10 -104 M0 -54 Q4 -74 16 -88 M4 -52 Q10 -64 18 -72', { fill: 'none', stroke: '#8fb0e6', 'stroke-width': 1.2 });
      P('M14 0 l8 0 l0 -3 l-8 0 Z M-34 0 l8 0 l0 -3 l-8 0 Z M48 -66 l3 1', { fill: DR_IVORY, stroke: DR_DARK[2], 'stroke-width': 1 });
      svgEl('ellipse', { cx: 43, cy: -68, rx: 2.4, ry: 1.8, fill: '#ffffff', stroke: '#0c1a3a', 'stroke-width': 1 }, inner);
    } else if (i === 3) { // the kirin: a slender hooved beast with one horn, a flame mane, scales and a flame tail
      P('M16 -26 L18 -1 L25 -1 L23 -26 Z M-26 -24 L-28 -1 L-21 -1 L-19 -24 Z', dark);
      P('M-40 -36 Q-52 -44 -54 -58 Q-48 -50 -44 -52 Q-50 -60 -46 -68 Q-40 -54 -36 -42 Z', { fill: DR_FLAME, stroke: '#8a2a08', 'stroke-width': 1.2 });
      P('M-42 -32 Q-38 -46 -20 -46 L12 -46 Q20 -56 28 -68 Q34 -76 44 -72 L52 -62 L48 -58 L40 -60 Q36 -50 32 -42 Q28 -30 20 -28 L21 0 L14 0 L12 -24 L-22 -24 L-24 0 L-31 0 L-32 -26 Q-42 -26 -42 -32 Z', body);
      P('M24 -64 L14 -70 L22 -58 L10 -60 L20 -50 L8 -50 L18 -44 L8 -38 L22 -36 Q30 -52 34 -66 Z', { fill: DR_FLAME, stroke: '#8a2a08', 'stroke-width': 1.2 });
      P('M40 -72 Q40 -88 48 -96 Q46 -84 44 -72 Z', { fill: DR_IVORY, stroke: '#7a4c0c', 'stroke-width': 1.2 });
      P(['M-16 -40', 'M-4 -40', 'M8 -40', 'M-10 -32', 'M2 -32', 'M-22 -32'].map(m => `${m} a4 3 0 0 1 8 0`).join(' '), { fill: 'none', stroke: DR_DARK[3], 'stroke-width': 1.2 });
      P('M14 0 l8 0 l0 -3 l-8 0 Z M-31 0 l8 0 l0 -3 l-8 0 Z', { fill: '#3a2a10', stroke: DR_DARK[3], 'stroke-width': 1 });
      P('M50 -64 Q56 -60 60 -54', { fill: 'none', stroke: DR_GOLD, 'stroke-width': 1.4 });
      svgEl('ellipse', { cx: 42, cy: -66, rx: 2.4, ry: 1.8, fill: '#ffffff', stroke: '#2a1a04', 'stroke-width': 1 }, inner);
    } else { // the phoenix: a long-legged bird with its wings up, a crest and long tail plumes with eyes
      P('M-2 -46 Q-40 -70 -48 -104 Q-30 -94 -20 -96 Q-26 -84 -10 -80 Q-16 -70 0 -66 Z', { fill: DR_DARK[4], stroke: DR_EDGE[4], 'stroke-width': 1.5 });
      P('M-14 -34 Q-50 -30 -80 -50 Q-60 -26 -34 -24 M-12 -30 Q-46 -14 -82 -22 Q-56 -6 -30 -18 M-10 -28 Q-36 0 -70 4 Q-40 10 -22 -14', { fill: '#f6a8cc', stroke: DR_DARK[4], 'stroke-width': 1.2 });
      P(`${drDot(-78, -48, 5)} ${drDot(-80, -21, 5)} ${drDot(-68, 4, 5)}`, { fill: DR_GOLD, stroke: DR_DARK[4], 'stroke-width': 1 });
      P(`${drDot(-78, -48, 2.2)} ${drDot(-80, -21, 2.2)} ${drDot(-68, 4, 2.2)}`, { fill: DR_JADE });
      P('M4 -24 L2 0 M10 -24 L12 0 M-2 0 l8 0 M8 0 l8 0', { fill: 'none', stroke: '#e0a030', 'stroke-width': 2.2 });
      P('M-14 -34 Q-6 -50 10 -48 Q20 -58 28 -56 L36 -52 L28 -48 Q24 -42 20 -38 Q16 -24 2 -22 Q-12 -22 -14 -34 Z', body);
      P('M20 -56 Q14 -70 22 -76 Q22 -66 26 -60 Q26 -74 34 -76 Q30 -66 28 -57 Z', { fill: DR_GOLD, stroke: '#7a4c0c', 'stroke-width': 1.2 });
      P('M8 -46 Q-20 -76 -18 -110 Q-4 -96 6 -98 Q2 -84 14 -80 Q8 -68 20 -62 Z', { fill: DR_TEAM[4], stroke: DR_EDGE[4], 'stroke-width': 1.5 });
      P('M6 -52 Q-6 -76 -10 -100 M10 -54 Q4 -72 4 -90 M14 -56 Q12 -66 14 -78', { fill: 'none', stroke: DR_DARK[4], 'stroke-width': 1.1 });
      P('M36 -52 L42 -50 L35 -48 Z', { fill: DR_GOLD, stroke: '#7a4c0c', 'stroke-width': 1 });
      svgEl('ellipse', { cx: 27, cy: -52, rx: 2.2, ry: 1.7, fill: '#ffffff', stroke: '#2a0a18', 'stroke-width': 1 }, inner);
    }
    return g;
  }
  // The temple roof along the top of the page, roofH deep: a red beam with a gold band under a roof of jade glazed tiles
  // (ridges and a row of round tile ends), its eaves sweeping up at both ends.
  function drRoof(parent, defs, vw, roofH, m) {
    const g = svgEl('g', {}, parent), beamY = roofH * 0.66;
    svgEl('rect', { x: -m, y: px(beamY), width: px(vw + 2 * m), height: px(roofH - beamY), fill: '#b8262a', stroke: '#3a0606', 'stroke-width': 2 }, g);
    let band = '';
    for (let x = -m + 10; x < vw + m; x += 22) band += `M${px(x)} ${px((beamY + roofH) / 2)} l6 -5 l6 5 l-6 5 Z `;
    svgEl('path', { d: band, fill: '#e8b24a' }, g);
    const roofFill = drLinear(defs, [[0, '#164a42'], [1, DR_JADE]], 0, 0, 0, 1);
    svgEl('rect', { x: -m, y: -m * 3, width: px(vw + 2 * m), height: px(beamY + m * 3), fill: roofFill }, g);
    let ridges = '', ends = '';
    for (let x = -m; x < vw + m; x += 18) { ridges += `M${px(x)} ${-m * 3} L${px(x)} ${px(beamY - 4)} `; ends += drDot(x + 9, beamY - 3, 6) + ' '; }
    svgEl('path', { d: ridges, stroke: '#0e3a34', 'stroke-width': 3 }, g);
    svgEl('path', { d: ends, fill: '#4fae9e', stroke: '#0c2a26', 'stroke-width': 1 }, g);
    // the eaves: a sweep up at each end of the roof
    [[-1, roofH * 0.45], [1, vw - roofH * 0.45]].forEach(([dir, x]) => {
      svgEl('path', { d: `M${px(x - dir * roofH * 2.2)} ${px(beamY)} Q${px(x - dir * roofH * 0.5)} ${px(beamY + 2)} ${px(x + dir * roofH * 0.15)} ${px(beamY - roofH * 0.55)} L${px(x + dir * roofH * 0.35)} ${px(beamY - roofH * 0.62)} L${px(x + dir * roofH * 0.1)} ${px(beamY - roofH * 0.3)} Q${px(x - dir * roofH * 0.4)} ${px(beamY - roofH * 0.12)} ${px(x - dir * roofH * 2.2)} ${px(beamY - roofH * 0.14)} Z`, fill: '#1d5a50', stroke: '#0c2a26', 'stroke-width': 2, 'stroke-linejoin': 'round' }, g);
      svgEl('path', { d: drDot(x + dir * roofH * 0.33, beamY - roofH * 0.62, roofH * 0.07), fill: DR_GOLD, stroke: '#7a4c0c', 'stroke-width': 1 }, g);
    });
    return g;
  }
  // The temple gate over the whole page: a red pillar at each edge, a beam with a gold band and a roof of jade tiles
  // with upturned eaves along the top, and two red doors studded with gold, hinged on the pillars and meeting at the
  // key (sx), each with a gold ring. The doors are handed back to swing.
  function drGate(parent, defs, vw, vh, m) {
    const g = pin(svgEl('g', {}, parent)), mn = Math.min(vw, vh);
    const pw = clamp(vw * 0.05, 22, 60), roofH = clamp(vh * 0.12, 48, 130), sp = clamp(mn * 0.085, 26, 70);
    // two even doors that meet in the middle of the page
    const seam = vw / 2;
    const doorFill = drLinear(defs, [[0, '#8e1216'], [0.5, '#c8302a'], [1, '#8e1216']], 0, 0, 1, 0);
    const door = (dir, dw) => {
      const d = pin(svgEl('g', {}, g)), x0 = dir > 0 ? 0 : -dw, top = roofH, h = vh + m - top;
      svgEl('rect', { x: px(x0), y: px(top), width: px(dw), height: px(h), fill: doorFill, stroke: '#4a0808', 'stroke-width': 3 }, d);
      svgEl('rect', { x: px(x0 + sp * 0.35), y: px(top + sp * 0.35), width: px(Math.max(4, dw - sp * 0.7)), height: px(Math.max(4, h - sp * 0.7)), fill: 'none', stroke: '#e8b24a', 'stroke-width': 3 }, d);
      const cols = Math.max(1, Math.floor((dw - sp * 0.6) / sp)), rows = Math.max(3, Math.floor((vh - top - sp * 0.6) / sp)), r = clamp(sp * 0.16, 4, 11);
      let st = '', hl = '';
      for (let c = 0; c < cols; c++) {
        for (let k = 0; k < rows; k++) {
          const x = x0 + (dw - (cols - 1) * sp) / 2 + c * sp, y = top + sp * 0.8 + k * sp;
          st += drDot(x, y, r) + ' '; hl += drDot(x - r * 0.3, y - r * 0.3, r * 0.35) + ' ';
        }
      }
      svgEl('path', { d: st, fill: '#e8b24a', stroke: '#7a4c0c', 'stroke-width': 1 }, d);
      svgEl('path', { d: hl, fill: '#fff2c0' }, d);
      // the ring on its plate, by the seam
      const kx = dir > 0 ? dw - sp * 0.55 : -dw + sp * 0.55, ky = top + (vh - top) * 0.52, R = clamp(sp * 0.42, 10, 30);
      svgEl('circle', { cx: px(kx), cy: px(ky - R * 0.7), r: px(R * 0.55), fill: '#e8b24a', stroke: '#7a4c0c', 'stroke-width': 1.5 }, d);
      svgEl('circle', { cx: px(kx), cy: px(ky + R * 0.25), r: px(R * 0.8), fill: 'none', stroke: '#e8b24a', 'stroke-width': px(R * 0.22) }, d);
      return d;
    };
    const left = door(1, seam - pw), right = door(-1, vw - pw - seam);
    // pillars, the beam and the roof
    const frame = svgEl('g', {}, g);
    const pf = drLinear(defs, [[0, '#7a1010'], [0.35, '#d23a2c'], [1, '#6a0c0c']], 0, 0, 1, 0);
    [[-m, pw + m], [vw - pw, pw + m]].forEach(([x, w]) => {
      svgEl('rect', { x: px(x), y: px(-m), width: px(w), height: px(vh + 2 * m), fill: pf, stroke: '#3a0606', 'stroke-width': 2 }, frame);
      svgEl('rect', { x: px(x - 4), y: px(vh - sp * 0.9), width: px(w + 8), height: px(sp * 0.9 + m), fill: '#e8b24a', stroke: '#7a4c0c', 'stroke-width': 1.5 }, frame);
    });
    drRoof(frame, defs, vw, roofH, m);
    return { g, left, right, frame, pw, seam, roofH };
  }
  // A bronze gong on a lacquered frame, the disc round 0 0 of radius R; a padded mallet pivots from the side (+x).
  function drGong(parent, defs, R) {
    const g = pin(svgEl('g', {}, parent));
    const wood = { fill: '#a4231e', stroke: '#3a0606', 'stroke-width': 2, 'stroke-linejoin': 'round' };
    svgEl('path', Object.assign({ d: `M${px(-1.42 * R)} ${px(-1.6 * R)} h${px(0.16 * R)} V${px(1.55 * R)} h${px(-0.16 * R)} Z M${px(1.26 * R)} ${px(-1.6 * R)} h${px(0.16 * R)} V${px(1.55 * R)} h${px(-0.16 * R)} Z` }, wood), g);
    svgEl('path', Object.assign({ d: `M${px(-1.85 * R)} ${px(-1.9 * R)} Q${px(-1.6 * R)} ${px(-1.62 * R)} ${px(-1.3 * R)} ${px(-1.66 * R)} H${px(1.3 * R)} Q${px(1.6 * R)} ${px(-1.62 * R)} ${px(1.85 * R)} ${px(-1.9 * R)} L${px(1.8 * R)} ${px(-1.5 * R)} H${px(-1.8 * R)} Z` }, wood), g);
    svgEl('path', { d: `M${px(-1.5 * R)} ${px(1.4 * R)} h${px(0.32 * R)} v${px(0.2 * R)} h${px(-0.32 * R)} Z M${px(1.18 * R)} ${px(1.4 * R)} h${px(0.32 * R)} v${px(0.2 * R)} h${px(-0.32 * R)} Z M${px(-1.88 * R)} ${px(-1.98 * R)} h${px(0.18 * R)} v${px(0.16 * R)} h${px(-0.18 * R)} Z M${px(1.7 * R)} ${px(-1.98 * R)} h${px(0.18 * R)} v${px(0.16 * R)} h${px(-0.18 * R)} Z`, fill: DR_GOLD, stroke: '#7a4c0c', 'stroke-width': 1 }, g);
    // the disc swings from the beam
    const disc = pin(svgEl('g', {}, g));
    svgEl('path', { d: `M${px(-0.45 * R)} ${px(-1.5 * R)} L${px(-0.32 * R)} ${px(-0.95 * R)} M${px(0.45 * R)} ${px(-1.5 * R)} L${px(0.32 * R)} ${px(-0.95 * R)}`, stroke: '#3a2a18', 'stroke-width': px(Math.max(2, R * 0.04)) }, disc);
    svgEl('circle', { r: px(R), fill: drGlow(defs, '#f2c46a', [[0, 1], [0.5, 1], [0.85, 0.95], [1, 1]]), stroke: '#5a3a10', 'stroke-width': px(Math.max(2, R * 0.05)) }, disc);
    svgEl('circle', { r: px(R * 0.97), fill: 'none', stroke: '#8a5a18', 'stroke-width': px(R * 0.08), opacity: 0.6 }, disc);
    svgEl('circle', { r: px(R * 0.66), fill: 'none', stroke: '#a8742a', 'stroke-width': px(Math.max(1.5, R * 0.025)) }, disc);
    svgEl('circle', { r: px(R * 0.5), fill: 'none', stroke: '#a8742a', 'stroke-width': px(Math.max(1, R * 0.015)) }, disc);
    svgEl('circle', { r: px(R * 0.24), fill: drGlow(defs, '#ffe1a0', [[0, 1], [0.6, 0.9], [1, 0.85]]), stroke: '#7a4c10', 'stroke-width': 1.5 }, disc);
    svgEl('path', { d: `M${px(-0.6 * R)} ${px(-0.55 * R)} Q${px(-0.2 * R)} ${px(-0.85 * R)} ${px(0.3 * R)} ${px(-0.75 * R)}`, fill: 'none', stroke: '#fff2c8', 'stroke-width': px(Math.max(2, R * 0.05)), 'stroke-linecap': 'round', opacity: 0.7 }, disc);
    // the mallet: a handle from the pivot out at the side to a padded head that meets the boss
    const mallet = pin(svgEl('g', {}, g));
    svgEl('path', { d: `M${px(0.3 * R)} 0 L${px(2.3 * R)} ${px(0.25 * R)}`, stroke: '#6a3a18', 'stroke-width': px(Math.max(3, R * 0.07)), 'stroke-linecap': 'round' }, mallet);
    svgEl('ellipse', { cx: px(0.3 * R), cy: 0, rx: px(R * 0.2), ry: px(R * 0.24), fill: '#c8302a', stroke: '#3a0606', 'stroke-width': 1.5 }, mallet);
    svgEl('path', { d: `M${px(0.3 * R)} ${px(-0.24 * R)} L${px(0.3 * R)} ${px(0.24 * R)}`, stroke: DR_GOLD, 'stroke-width': 2 }, mallet);
    return { g, disc, mallet, pivot: [2.3 * R, 0.25 * R], hang: -1.55 * R };
  }

  // ---------- click ----------

  // Dairanger click (from the moment the seal lights): golden ki swirls in from the edges of the screen into the key;
  // the temple gate drops round the page and its doors swing shut on the key, then swing open on a sea of clouds, and
  // the gate falls away past us; a gong drops in beside the key and is struck, its rings rippling across the page; the
  // gem glows as a pearl and lifts out, and the dragon uncoils off the key and chases it round the whole page; the
  // five silver stars fly out to the points of a giant star whose outline draws itself in gold, the pearl runs round
  // the star with the dragon after it; the dragon catches the pearl and carries it home into the key.
  const DRC = { kiMs: 2200, gate: 1000, gateMs: 420, shut: 1350, shutMs: 480, open: 2500, openMs: 1000, push: 3050, pushMs: 1050,
    gongIn: 3800, gongInMs: 560, strike: 4600, gongOut: 6400, gongOutMs: 620, pearl: 5000, rise: 5600, dragon: 6000, loopEnd: 9800,
    star: 9000, starGap: 130, starFly: 800, outline: 9850, outlineMs: 950, chase: 10000, chaseEnd: 12000, catch: 12450, home: 13450,
    clear: 13850, clearMs: 900 };
  // the world the click leaves up for the flight
  let drHeld = null;
  function drDropHeld() { if (!drHeld) return; clearTimeout(drHeld.timer); drHeld.page.remove(); drHeld = null; drDrop(); }

  async function dragonClick({ rotor, face, layer }) {
    drDropHeld();
    drDropBaton();
    const emblem = layer(face, 'emblem');
    if (!emblem) return;
    const C = DRC, E = C.clear + C.clearMs, anims = [];
    const keep = a => { anims.push(a); return a; };
    const o = ms => clamp(ms / E, 0, 1);
    const at = (node, x, y) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = `${x}px ${y}px`; return node; };
    const overlay = svgEl('svg', { viewBox: '0 0 240 545', 'aria-hidden': 'true' }, rotor);
    overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    const odefs = svgEl('defs', {}, overlay);
    const marks = Array.from((layer(face, 'marks') || { children: [] }).children);
    const box = rotor.getBoundingClientRect();
    const toScreen = (x, y) => [box.left + box.width * x / 240, box.top + box.height * y / 545];
    const [kx, ky] = toScreen(...DR_SEAL);
    const [vw, vh] = drView();
    const reach = Math.hypot(Math.max(kx, vw - kx), Math.max(ky, vh - ky)) + 24;
    const mn = Math.min(vw, vh), sc = clamp(mn / 480, 0.75, 1.8), ku = box.width / 240;
    const backPage = drLayer(4), front = drLayer(null);
    const rnd = drRandom(1993);
    // the giant star across the middle of the screen
    const SX = vw / 2, SY = vh / 2, SR = mn * 0.42, star = drStarPts(SX, SY, SR, SR * 0.46);
    const arrive = i => C.star + i * C.starGap + C.starFly;
    let held = null, raf = 0, lastPts = null, lastW = 0, lastT = 0;
    try {
      // On the key: each silver star lights in its member's colour when it reaches its point of the giant star (a copy
      // over the mark, gone by the end, so nothing snaps as it locks in).
      marks.forEach((mark, i) => {
        const lit = arrive(i % 5), [mx, my] = DR_MARKS[i % 5];
        const dot = at(svgEl('path', { d: mark.getAttribute('d') || '', fill: DR_TEAM[i % 5], stroke: DR_EDGE[i % 5], 'stroke-width': 1.6, opacity: 0 }, overlay), mx, my);
        keep(dot.animate([{ opacity: 0 }, { opacity: 0, offset: o(lit) }, { opacity: 1, offset: o(lit + 120) }, { opacity: 1, offset: o(C.clear) }, { opacity: 0 }], { duration: E, easing: 'linear', fill: 'both' }));
        [mark, dot].forEach(n => { at(n, mx, my); keep(n.animate([{ transform: 'scale(1) rotate(0deg)' }, { transform: 'scale(0.4) rotate(-200deg)', offset: 0.35 }, { transform: 'scale(1.6) rotate(-360deg)', offset: 0.7 }, { transform: 'scale(1) rotate(-360deg)' }], { duration: 900, delay: C.star + i * C.starGap, easing: 'ease-out' })); });
      });
      // the dragon leaves the key (its emblem fades to a ghost); it stays out for the flight and the landing, so the
      // emblem only comes back as the click clears
      keep(emblem.animate([{ opacity: 1 }, { opacity: 1, offset: o(C.dragon - 150) }, { opacity: 0.18, offset: o(C.dragon + 400) }, { opacity: 0.18, offset: o(C.clear) }, { opacity: 1 }],
        { duration: E, easing: 'linear', fill: 'both' }));
      // 1. the key fills with ki: a gold glow swells round the seal and the star's outline burns gold
      const frame = layer(face, 'frame'), frameD = frame && frame.getAttribute && frame.getAttribute('d');
      if (frameD) {
        const aura = svgEl('path', { d: frameD, fill: 'none', stroke: '#ffd77a', 'stroke-width': 6, 'stroke-linejoin': 'round', opacity: 0 }, overlay);
        keep(aura.animate([{ opacity: 0 }, { opacity: 0.2, offset: o(400) }, { opacity: 1, offset: o(C.kiMs) }, { opacity: 0.4, offset: o(C.kiMs + 500) }, { opacity: 0.4, offset: o(C.clear) }, { opacity: 0 }], { duration: E, easing: 'linear', fill: 'both' }));
      }
      const kiGlow = at(svgEl('circle', { cx: DR_SEAL[0], cy: DR_SEAL[1], r: 150, fill: drGlow(odefs, '#ffd77a'), opacity: 0 }, overlay), DR_SEAL[0], DR_SEAL[1]);
      keep(kiGlow.animate([{ opacity: 0, transform: 'scale(0.4)' }, { opacity: 0.9, transform: 'scale(1)', offset: o(C.kiMs) }, { opacity: 0, transform: 'scale(1.5)', offset: o(C.kiMs + 600) }, { opacity: 0 }], { duration: E, easing: 'linear', fill: 'both' }));
      // 5. the gem becomes the pearl: it glows, swells and lifts out (the page's pearl takes over), and comes back home
      const gemPearl = at(svgEl('g', {}, overlay), DR_SEAL[0], DR_SEAL[1]);
      svgEl('circle', { cx: DR_SEAL[0], cy: DR_SEAL[1], r: 46, fill: drGlow(odefs, '#fff0c0') }, gemPearl);
      svgEl('circle', { cx: DR_SEAL[0], cy: DR_SEAL[1], r: 17, fill: drGlow(odefs, DR_PEARL, [[0, 1], [0.6, 1], [1, 0.9]]), stroke: '#f2d9a0', 'stroke-width': 2 }, gemPearl);
      svgEl('circle', { cx: DR_SEAL[0] - 5, cy: DR_SEAL[1] - 6, r: 5, fill: '#ffffff' }, gemPearl);
      keep(gemPearl.animate([{ opacity: 0, transform: 'scale(0.6)' }, { opacity: 0, transform: 'scale(0.6)', offset: o(C.pearl) }, { opacity: 1, transform: 'scale(1)', offset: o(C.pearl + 300) }, { opacity: 1, transform: 'scale(1.25)', offset: o(C.rise - 100) },
        { opacity: 0, transform: 'scale(1.25)', offset: o(C.rise) }, { opacity: 0, transform: 'scale(1)', offset: o(C.home) }, { opacity: 1, transform: 'scale(1.3)', offset: o(C.home + 120) }, { opacity: 1, transform: 'scale(1)', offset: o(C.home + 350) }, { opacity: 1, offset: o(C.clear) }, { opacity: 0 }],
      { duration: E, easing: 'linear', fill: 'both' }));

      if (backPage && front) {
        const pg = drPage(backPage, vw, vh);
        if (frameD) pg.cut(drMapPath(frameD, (x, y) => toScreen(x, y)));
        const W = drWorld(pg, pg.back, vw, vh);
        // the world shows only once the doors are shut, so it is there when they open
        keep(W.world.animate([{ opacity: 0 }, { opacity: 0, offset: o(C.shut + C.shutMs) }, { opacity: 1, offset: o(C.shut + C.shutMs + 1) }, { opacity: 1 }], { duration: E, easing: 'linear', fill: 'both' }));
        // the clouds drift and their scrolls turn
        W.rows.forEach((row, r) => keep(row.animate([{ transform: 'translate(0px, 0px)' }, { transform: `translate(${px((r % 2 ? -1 : 1) * vw * 0.06)}px, 0px)` }], { duration: E, easing: 'linear', fill: 'both' })));
        const gate = drGate(pg.back, pg.defs, vw, vh, pg.m);
        // the robot: behind the doors until they open, then standing in the clouds (the bay lifted over the page with
        // its hangar hidden), and there through the flight; timed by an animation, so it keeps step with the preview
        const found = drFindBay();
        if (found) drAfter(overlay, C.open + 250, () => {
          if (!overlay.isConnected) return;
          drLift(found.bay, found.robot);
          if (found.bay.animate) found.bay.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-out' });
        });
        // the dragon on a group of its own between the rest, as everything else clears for the flight and it stays
        const fdefs = svgEl('defs', {}, front), fg = svgEl('g', {}, front), dragonG = svgEl('g', {}, front), fgTop = svgEl('g', {}, front);
        const lowFx = svgEl('g', {}, fg), gongG = svgEl('g', {}, fg), starG = svgEl('g', {}, fg), pearlG = svgEl('g', {}, fgTop), topFx = svgEl('g', {}, fgTop);

        // 1. ki: motes of golden light spiral in from beyond the edges of the screen and pour into the key, with
        //    streams of ki drawn along the same spirals
        for (let k = 0; k < 46; k++) {
          const a0 = rnd() * Math.PI * 2, dir = k % 2 ? 1 : -1, turn = (0.9 + rnd() * 0.6) * Math.PI, ms = 1200 + rnd() * 700, t = rnd() * (C.kiMs - ms - 100);
          const mote = pin(svgEl('g', { opacity: 0 }, topFx)), r = (2 + rnd() * 3) * sc;
          svgEl('circle', { r: px(r * 4), fill: drGlow(fdefs, '#ffd77a') }, mote);
          svgEl('circle', { r: px(r), fill: '#fff6d0' }, mote);
          const frames = [];
          for (let n = 0; n <= 12; n++) {
            const u = n / 12, a = a0 + dir * turn * u, d = reach * Math.pow(1 - u, 1.25);
            frames.push({ transform: TF(kx + Math.cos(a) * d, ky + Math.sin(a) * d, 0.6 + u * 0.6), opacity: n === 0 ? 0 : n === 12 ? 0 : 1, offset: u });
          }
          keep(mote.animate(frames, { duration: ms, delay: t, easing: 'cubic-bezier(.4,0,.8,.6)', fill: 'both' }));
        }
        for (let k = 0; k < 7; k++) {
          const a0 = k / 7 * Math.PI * 2 + rnd() * 0.5, dir = k % 2 ? 1 : -1, pts = [];
          for (let n = 0; n <= 30; n++) { const u = n / 30, a = a0 + dir * 1.2 * Math.PI * u, d = reach * Math.pow(1 - u, 1.25); pts.push([kx + Math.cos(a) * d, ky + Math.sin(a) * d]); }
          const st = svgEl('path', { d: drLine(pts), fill: 'none', stroke: '#ffd77a', 'stroke-width': px(3 * sc), 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '0.18 1.2', 'stroke-dashoffset': 0.18, opacity: 0.85 }, topFx);
          keep(st.animate([{ strokeDashoffset: 0.18, opacity: 0 }, { strokeDashoffset: -0.2, opacity: 0.9, offset: 0.2 }, { strokeDashoffset: -1, opacity: 0.6 }], { duration: 1300, delay: 300 + k * 170, easing: 'ease-in', fill: 'both' }));
        }
        const burst = pin(svgEl('circle', { r: 100, fill: 'none', stroke: '#ffe8a0', 'stroke-width': 5, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, topFx));
        keep(burst.animate([{ transform: TF(kx, ky, 0.1), opacity: 1 }, { transform: TF(kx, ky, 1.8 * sc), opacity: 0 }], { duration: 600, delay: C.kiMs, easing: 'ease-out', fill: 'forwards' }));

        // 2. the temple gate: it drops round the page with the doors standing open, the doors swing shut across the page
        //    with a thud, then swing open on the sea of clouds; the gate rushes past us and is gone
        const swing = (s, a) => `skewY(${px(a)}deg) scale(${s.toFixed(3)}, 1)`;
        const L0 = `translate(${px(gate.pw)}px, 0px) `, R0 = `translate(${px(vw - gate.pw)}px, 0px) `;
        keep(gate.g.animate([{ opacity: 0, transform: TF(kx, ky, 1.25) + ` translate(${px(-kx)}px, ${px(-ky)}px)` }, { opacity: 0, offset: o(C.gate) }, { opacity: 1, transform: TF(kx, ky, 1) + ` translate(${px(-kx)}px, ${px(-ky)}px)`, offset: o(C.gate + C.gateMs) },
          { opacity: 1, transform: TF(kx, ky, 1) + ` translate(${px(-kx)}px, ${px(-ky)}px)`, offset: o(C.push), easing: 'cubic-bezier(.5,0,.8,.4)' }, { opacity: 0, transform: TF(kx, ky, 2.8) + ` translate(${px(-kx)}px, ${px(-ky)}px)`, offset: o(C.push + C.pushMs) }, { opacity: 0, transform: TF(kx, ky, 2.8) + ` translate(${px(-kx)}px, ${px(-ky)}px)` }],
        { duration: E, easing: 'linear', fill: 'both' }));
        [[gate.left, L0, 1], [gate.right, R0, -1]].forEach(([d, base, s]) => {
          keep(d.animate([{ transform: base + swing(0.1, -12 * s) }, { transform: base + swing(0.1, -12 * s), offset: o(C.shut), easing: 'cubic-bezier(.6,0,1,.7)' }, { transform: base + swing(1, 0), offset: o(C.shut + C.shutMs) }, { transform: base + swing(1, 0), offset: o(C.open), easing: 'cubic-bezier(.3,0,.3,1)' },
            { transform: base + swing(0.08, -14 * s), offset: o(C.open + C.openMs) }, { transform: base + swing(0.08, -14 * s) }], { duration: E, easing: 'linear', fill: 'both' }));
        });
        drShake([pg.back, fg, fgTop], C.shut + C.shutMs, 420, 7 * sc, keep, 8);
        // light floods through the gap as the doors open
        const gap = svgEl('rect', { x: px(gate.seam - 4), y: 0, width: 8, height: vh, fill: '#fff2c8', opacity: 0 }, lowFx);
        pin(gap); gap.style.transformOrigin = `${px(gate.seam)}px ${px(vh / 2)}px`; gap.style.transformBox = 'view-box';
        keep(gap.animate([{ opacity: 0, transform: 'scale(1, 1)' }, { opacity: 0.95, transform: 'scale(1, 1)', offset: 0.1 }, { opacity: 0.6, transform: `scale(${px(vw / 16)}, 1)`, offset: 0.6 }, { opacity: 0, transform: `scale(${px(vw / 8)}, 1)` }], { duration: 900, delay: C.open, easing: 'ease-out', fill: 'both' }));

        // 3. the gong: it drops in on its frame beside the key, on the side with the most room; the mallet winds up
        //    and strikes; the disc swings, its rings ripple out across the whole page and the page jolts
        const kw = box.width * 0.5, kh = box.height * 256 / 545 / 2;
        const room = [[kx - kw, -1, 0], [vw - kx - kw, 1, 0], [ky - kh, 0, -1], [vh - ky - kh, 0, 1]].sort((a, b) => b[0] - a[0])[0];
        const GR = clamp(room[0] * (room[1] ? 0.2 : 0.17), 26, mn * 0.16);
        const gx = room[1] ? kx + room[1] * (kw + GR * 2.2) : clamp(kx, GR * 2.2, vw - GR * 2.2), gy = room[2] ? ky + room[2] * (kh + GR * 2.2) : clamp(ky, GR * 2.2, vh - GR * 2.2);
        const mir = gx < kx ? -1 : 1, gong = drGong(gongG, fdefs, GR);
        keep(gong.g.animate([{ transform: TF(gx, -GR * 3, mir, 0, 1), opacity: 0 }, { transform: TF(gx, -GR * 3, mir, 0, 1), opacity: 1, offset: o(C.gongIn) }, { transform: TF(gx, gy + GR * 0.12, mir, 0, 1), opacity: 1, offset: o(C.gongIn + C.gongInMs * 0.75) },
          { transform: TF(gx, gy, mir, 0, 1), opacity: 1, offset: o(C.gongIn + C.gongInMs) }, { transform: TF(gx, gy, mir, 0, 1), opacity: 1, offset: o(C.gongOut), easing: 'cubic-bezier(.5,0,.9,.5)' }, { transform: TF(gx, -GR * 3, mir, 0, 1), opacity: 1, offset: o(C.gongOut + C.gongOutMs) }, { transform: TF(gx, -GR * 3, mir, 0, 1), opacity: 0 }],
        { duration: E, easing: 'linear', fill: 'both' }));
        const [pvx, pvy] = gong.pivot, MR = (a) => `translate(${px(pvx)}px, ${px(pvy)}px) rotate(${a}deg) translate(${px(-pvx)}px, ${px(-pvy)}px)`;
        keep(gong.mallet.animate([{ transform: MR(70), opacity: 0 }, { transform: MR(70), opacity: 0, offset: o(C.gongIn + 300) }, { transform: MR(60), opacity: 1, offset: o(C.gongIn + 500) }, { transform: MR(85), opacity: 1, offset: o(C.strike - 160), easing: 'cubic-bezier(.7,0,1,.6)' },
          { transform: MR(0), opacity: 1, offset: o(C.strike) }, { transform: MR(28), opacity: 1, offset: o(C.strike + 260) }, { transform: MR(40), opacity: 0, offset: o(C.strike + 800) }, { transform: MR(40), opacity: 0 }],
        { duration: E, easing: 'linear', fill: 'both' }));
        const HR = gong.hang, DS = (a) => `translate(0px, ${px(HR)}px) rotate(${a}deg) translate(0px, ${px(-HR)}px)`, sway = [];
        for (let n = 0; n <= 10; n++) sway.push({ transform: DS(n === 10 ? 0 : 6 * Math.pow(0.7, n) * (n % 2 ? -1 : 1)) });
        keep(gong.disc.animate(sway, { duration: 1400, delay: C.strike, easing: 'ease-out' }));
        [0, 1, 2, 3, 4, 5, 6].forEach(k => {
          const ring = pin(svgEl('circle', { r: 100, fill: 'none', stroke: k % 2 ? '#ffd77a' : '#e0a64a', 'stroke-width': px((6 - k * 0.6) * sc), 'vector-effect': 'non-scaling-stroke', opacity: 0 }, lowFx));
          const R1 = Math.hypot(Math.max(gx, vw - gx), Math.max(gy, vh - gy)) * 1.05;
          keep(ring.animate([{ transform: TF(gx, gy, GR / 100), opacity: 0.95 }, { transform: TF(gx, gy, R1 / 100), opacity: 0 }], { duration: 1500, delay: C.strike + k * 170, easing: 'cubic-bezier(.2,.5,.4,1)', fill: 'forwards' }));
        });
        const gflash = pin(svgEl('circle', { r: 100, fill: drGlow(fdefs, '#fff0c0'), opacity: 0 }, gongG));
        keep(gflash.animate([{ transform: TF(gx, gy, GR / 60), opacity: 1 }, { transform: TF(gx, gy, GR / 25), opacity: 0 }], { duration: 700, delay: C.strike, easing: 'ease-out', fill: 'forwards' }));
        drShake([pg.back, lowFx, starG], C.strike, 800, 9 * sc, keep, 21);

        // 4. the giant star: each silver star flies from its mark out to a point of a star across the screen, spinning,
        //    and lights in its member's colour; the outline then draws itself in gold through all five
        const rs = clamp(SR * 0.14, 14, 50);
        DR_MARKS.forEach(([mx, my], i) => {
          const [sx0, sy0] = toScreen(mx, my), [vx, vy] = star[i * 2], t = C.star + i * C.starGap;
          const glow = pin(svgEl('circle', { r: rs * 2.4, fill: drGlow(fdefs, DR_GLOW[i]), opacity: 0 }, starG));
          keep(glow.animate([{ transform: TF(vx, vy, 0.3), opacity: 0 }, { transform: TF(vx, vy, 0.3), opacity: 0, offset: o(t + C.starFly) }, { transform: TF(vx, vy, 1.3), opacity: 1, offset: o(t + C.starFly + 200) }, { transform: TF(vx, vy, 1), opacity: 0.8, offset: o(t + C.starFly + 700) },
            { transform: TF(vx, vy, 1), opacity: 0.8, offset: o(C.clear) }, { transform: TF(vx, vy, 1), opacity: 0 }], { duration: E, easing: 'linear', fill: 'both' }));
          const st = pin(svgEl('path', { d: drPoly(drStarPts(0, 0, 1, 0.42)), fill: DR_SILVER, stroke: DR_TEAM[i], 'stroke-width': 3, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, starG));
          const s0 = 11 * ku, frames = [];
          for (let n = 0; n <= 10; n++) { const u = n / 10, e = ease(u), arc = Math.sin(u * Math.PI) * mn * 0.08; frames.push({ transform: TF(sx0 + (vx - sx0) * e + (sy0 - vy) / (Math.hypot(vx - sx0, vy - sy0) || 1) * arc, sy0 + (vy - sy0) * e + (vx - sx0) / (Math.hypot(vx - sx0, vy - sy0) || 1) * arc, s0 + (rs - s0) * e, u * 720), opacity: 1, offset: u }); }
          keep(st.animate(frames, { duration: C.starFly, delay: t, easing: 'linear', fill: 'backwards' }));
          keep(st.animate([{ transform: TF(vx, vy, rs, 720), opacity: 1 }, { transform: TF(vx, vy, rs * 1.25, 720), opacity: 1, offset: 0.1 }, { transform: TF(vx, vy, rs, 760), opacity: 1, offset: 0.25 }, { transform: TF(vx, vy, rs, 900), opacity: 1, offset: 0.9 }, { transform: TF(vx, vy, rs, 900), opacity: 0 }],
            { duration: E - t - C.starFly, delay: t + C.starFly, easing: 'linear', fill: 'forwards' }));
          for (let k = 0; k < 8; k++) {
            const a = k / 8 * Math.PI * 2, sp = pin(svgEl('circle', { r: px(2.6 * sc), fill: DR_GLOW[i], opacity: 0 }, starG)), d = rs * (1.6 + rnd());
            keep(sp.animate([{ transform: TF(vx, vy, 1), opacity: 1 }, { transform: TF(vx + Math.cos(a) * d, vy + Math.sin(a) * d, 0.4), opacity: 0 }], { duration: 600, delay: t + C.starFly, easing: 'ease-out', fill: 'forwards' }));
          }
        });
        const outlineD = drPoly(star), fillStar = svgEl('path', { d: outlineD, fill: drGlow(fdefs, '#ffe8a0', [[0, 0.35], [0.7, 0.18], [1, 0.05]]), opacity: 0 }, starG);
        starG.insertBefore(fillStar, starG.firstChild);
        keep(fillStar.animate([{ opacity: 0 }, { opacity: 0, offset: o(C.outline + 300) }, { opacity: 1, offset: o(C.outline + C.outlineMs) }, { opacity: 1, offset: o(C.clear) }, { opacity: 0 }], { duration: E, easing: 'linear', fill: 'both' }));
        [['#b0702a', 9], [DR_GOLD, 4.5]].forEach(([col, w]) => {
          const line = svgEl('path', { d: outlineD, fill: 'none', stroke: col, 'stroke-width': px(w * sc), 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, starG);
          starG.insertBefore(line, fillStar.nextSibling);
          keep(line.animate([{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 1, opacity: 1, offset: o(C.outline) }, { strokeDashoffset: 0, opacity: 1, offset: o(C.outline + C.outlineMs) }, { strokeDashoffset: 0, opacity: 1, offset: o(C.clear) }, { strokeDashoffset: 0, opacity: 0 }], { duration: E, easing: 'linear', fill: 'both' }));
        });

        // 5-6. the pearl and the dragon, moved every frame from the click's own clock: the pearl lifts out of the key
        //      and loops round the page with the dragon uncoiling off the key after it; it runs round the star's
        //      outline; the dragon catches it in the middle and carries it home in a spiral into the key
        const pr = clamp(mn * 0.028, 9, 24), pearl = drPearl(pearlG, fdefs, pr);
        pearl.g.setAttribute('opacity', '0');
        keep(pearl.flames.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(720deg)' }], { duration: E, easing: 'linear' }));
        const dragon = drDragon(dragonG), DW = clamp(mn * 0.05, 14, 44), NB = 44, LAG = 700;
        const ex = vw * 0.4, ey = vh * 0.38, loopA0 = -Math.PI / 2 - 2.5 * Math.PI;
        const perim = [], plen = [0];
        star.concat([star[0]]).forEach((p, k, all) => { if (k) plen.push(plen[k - 1] + Math.hypot(p[0] - all[k - 1][0], p[1] - all[k - 1][1])); perim.push(p); });
        const onStar = u => {
          const d = clamp(u, 0, 1) * plen[plen.length - 1];
          let k = 1; while (k < plen.length - 1 && plen[k] < d) k++;
          const v = (d - plen[k - 1]) / ((plen[k] - plen[k - 1]) || 1);
          return [perim[k - 1][0] + (perim[k][0] - perim[k - 1][0]) * v, perim[k - 1][1] + (perim[k][1] - perim[k - 1][1]) * v];
        };
        const loopAt = t => { const a = loopA0 + (clamp(t, C.dragon, C.loopEnd) - C.dragon) / (C.loopEnd - C.dragon) * 2.5 * Math.PI; return [SX + Math.cos(a) * ex, SY + Math.sin(a) * ey]; };
        const rise = [kx, ky - mn * 0.2];
        const pearlAt = t => {
          if (t < C.rise) return [kx, ky];
          if (t < C.dragon) { const u = ease((t - C.rise) / (C.dragon - C.rise)), v = 1 - u, end = loopAt(C.dragon); return [v * v * kx + 2 * v * u * rise[0] + u * u * end[0], v * v * ky + 2 * v * u * rise[1] + u * u * end[1]]; }
          if (t < C.loopEnd) return loopAt(t);
          if (t < C.chase) { const u = (t - C.loopEnd) / (C.chase - C.loopEnd), a = loopAt(C.loopEnd); return [a[0] + (star[0][0] - a[0]) * u, a[1] + (star[0][1] - a[1]) * u]; }
          if (t < C.chaseEnd) return onStar((t - C.chase) / (C.chaseEnd - C.chase));
          const u = 1 - Math.pow(1 - clamp((t - C.chaseEnd) / (C.catch - C.chaseEnd), 0, 1), 2);
          return [star[0][0] + (SX - star[0][0]) * u, star[0][1] + (SY - star[0][1]) * u];
        };
        const KV = [SX - kx, SY - ky], KL = Math.hypot(KV[0], KV[1]) || 1, KA = 1.6 * Math.PI, KW = Math.PI * 2 / 2600;
        const KR = Math.min(clamp(mn * 0.13, 40, 120), KL * 0.8) / KL;
        const orbitKey = (a, r) => [kx + (KV[0] * Math.cos(a) - KV[1] * Math.sin(a)) * r, ky + (KV[0] * Math.sin(a) + KV[1] * Math.cos(a)) * r];
        const headAt = t => {
          if (t <= C.dragon) return [kx, ky];
          if (t < C.dragon + 800) { const u = ease((t - C.dragon) / 800), p = pearlAt(t - LAG); return [kx + (p[0] - kx) * u, ky + (p[1] - ky) * u]; }
          if (t < C.catch - 650) return pearlAt(t - LAG);
          if (t < C.catch) { const lag = LAG * (1 - ease((t - C.catch + 650) / 650)); return pearlAt(t - lag); }
          // it spirals in to the key with the pearl, drops it into the socket and circles the key, waiting
          if (t < C.home) { const u = ease((t - C.catch) / (C.home - C.catch)); return orbitKey(u * KA, 1 - u * (1 - KR)); }
          const s = t - C.home;
          return orbitKey(KA + KW * (s - 300 * (1 - Math.exp(-s / 300))), KR);
        };
        const sizeAt = t => t < C.dragon + 800 ? 0.3 + 0.7 * ease((t - C.dragon) / 800) : t < C.catch ? 1 : 1 - 0.15 * ease((t - C.catch) / (C.home - C.catch));
        // the catch: a flash, rings and a jolt when the jaws close on the pearl; a flash at the key when it is home
        [[C.catch, SX, SY, 1.6], [C.home, kx, ky, 1]].forEach(([t, x, y, s], k) => {
          const fl = pin(svgEl('circle', { r: 100, fill: drGlow(fdefs, '#fff0c0'), opacity: 0 }, topFx));
          keep(fl.animate([{ transform: TF(x, y, 0.2 * s), opacity: 1 }, { transform: TF(x, y, 2.2 * s * sc), opacity: 0 }], { duration: 800, delay: t, easing: 'ease-out', fill: 'forwards' }));
          const rg = pin(svgEl('circle', { r: 100, fill: 'none', stroke: DR_GOLD, 'stroke-width': 4, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, topFx));
          keep(rg.animate([{ transform: TF(x, y, 0.1), opacity: 1 }, { transform: TF(x, y, (k ? 1.2 : 3.2) * sc), opacity: 0 }], { duration: 700, delay: t, easing: 'ease-out', fill: 'forwards' }));
        });
        drShake([pg.back, lowFx, starG], C.catch, 500, 8 * sc, keep, 33);
        // the clock: an animation the length of the click, read every frame
        const clock = keep(svgEl('g', {}, overlay).animate([{ opacity: 1 }, { opacity: 1 }], { duration: E }));
        const frame1 = () => {
          if (!overlay.isConnected) return;
          const t = +clock.currentTime || 0;
          if (t >= C.dragon - 1) {
            const k = sizeAt(t);
            lastPts = drBodyPts(headAt, t, NB, DW * k * 0.42); lastW = DW * k; lastT = t;
            dragon.update(lastPts, lastW);
          } else dragon.update([], 0);
          let p;
          if (t < C.rise || t > C.home + 50) p = null;
          else if (t >= C.home - 300) { const u = ease((t - C.home + 300) / 350); p = [dragon.jaw.x + (kx - dragon.jaw.x) * u, dragon.jaw.y + (ky - dragon.jaw.y) * u]; }
          else if (t >= C.catch) p = [dragon.jaw.x, dragon.jaw.y];
          else p = pearlAt(t);
          if (p) { pearl.g.removeAttribute('opacity'); pearl.g.setAttribute('transform', `translate(${px(p[0])} ${px(p[1])}) scale(${(t >= C.catch ? sizeAt(t) : 1).toFixed(3)})`); } else pearl.g.setAttribute('opacity', '0');
          if (clock.playState !== 'finished') raf = requestAnimationFrame(frame1);
        };
        raf = requestAnimationFrame(frame1);

        // 7. everything but the sea of clouds and the dragon clears for the flight
        [fg, fgTop].forEach(n => keep(n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: C.clearMs, delay: C.clear, easing: 'ease-in', fill: 'forwards' })));
        held = { pg, vw, vh, W, gate };
      }
      await Promise.all(anims.filter(a => a.playState !== 'idle').map(a => a.finished.catch(() => {})));
    } finally {
      cancelAnimationFrame(raf);
      // the dragon stays on the screen, circling the key, until the flight takes it up
      if (held && lastPts && lastT >= C.clear) drHold(lastPts, lastW, {}, 15000);
      [emblem, ...marks].filter(Boolean).forEach(n => n.getAnimations && n.getAnimations().forEach(a => a.cancel()));
      overlay.remove();
      if (front) front.remove();
      if (held && backPage && backPage.isConnected !== false) {
        held.gate.g.remove();
        drHeld = { page: backPage, pg: held.pg, W: held.W, vw: held.vw, vh: held.vh, timer: setTimeout(drDropHeld, 15000) };
      } else {
        if (backPage) backPage.remove();
        drDrop();
      }
    }
  }

  // ---------- flight ----------

  // Dairanger flight: the shin plates ride on the red dragon's back through the sea of clouds while ranges of misty
  // peaks scroll past like an ink painting, near ones faster than far; the flight runs up to the top of a star across
  // the sky and traces it point to point (the pentagram), coiling round each point, and the star is left drawn in
  // gold behind it; a ribbon of ki in the team's five colours streams off the plates; at the end the dragon lets the
  // plates go down into the bay and climbs away into the sky.
  const DR_FLY = { duration: 11500 };
  // drLand: the flight's page, kept up at contact so the landing can fade it off its own sky
  let drPlan = null, drFly = null, drLand = null;
  // The space the part can fly in, in stage pixels: the window, cut down to every box round the stage that clips
  // what spills out of it (the app's console screen does)
  function drFlySpace(stage, r) {
    const [vw, vh] = drView();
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
  // The flight path in stage pixels: a curve up from the bench to the top point of a star in the middle of the fly
  // space; then the pentagram, point to point (top, lower right, upper left, upper right, lower left, top), with a coil
  // round each point; then a curve down into the bay. Sampled every few pixels and smoothed, each point timed by its
  // distance from the last (plus a half) times its pace w (slower along the star, slower still in the coils).
  function drLinePlan(stage, start, slot) {
    const r = stage.getBoundingClientRect(), box = drFlySpace(stage, r);
    const cx = box.x + box.w / 2, cy = box.y + box.h * 0.46;
    // Each coil reaches two loop radii past its star point. Keep room beyond
    // that outer turn for the dragon's head and both shin plates.
    const margin = clamp(Math.min(box.w, box.h) * 0.09, 28, 64);
    const R = Math.max(1, (Math.min(box.w / 2, cy - box.y) - margin) / 1.24), rl = R * 0.12;
    const V = k => { const a = deg2r(-90 + 72 * k); return { x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R }; };
    const raw = [];
    const bez = (a, c, b, n, w) => { for (let j = 1; j <= n; j++) { const u = j / n, v = 1 - u; raw.push({ x: v * v * a.x + 2 * v * u * c.x + u * u * b.x, y: v * v * a.y + 2 * v * u * c.y + u * u * b.y, w }); } };
    raw.push({ x: start.x, y: start.y, w: 1 });
    const top = V(0), side = start.x < cx ? -1 : 1;
    bez(start, { x: (start.x + top.x) / 2 + side * R * 0.7, y: (start.y + top.y) / 2 }, top, 24, 1);
    const s0 = raw.length - 1, order = [0, 2, 4, 1, 3, 0];
    order.forEach((k, j) => {
      const v = V(k);
      if (j) { const a = V(order[j - 1]); for (let n = 1; n <= 24; n++) { const u = n / 24; raw.push({ x: a.x + (v.x - a.x) * u, y: a.y + (v.y - a.y) * u, w: 1.15 }); } }
      if (j < order.length - 1) {
        const ox = (v.x - cx) / R, oy = (v.y - cy) / R, qx = v.x + ox * rl, qy = v.y + oy * rl, f0 = Math.atan2(v.y - qy, v.x - qx);
        for (let n = 1; n <= 20; n++) { const a = f0 + n / 20 * Math.PI * 2; raw.push({ x: qx + Math.cos(a) * rl, y: qy + Math.sin(a) * rl, w: 1.35 }); }
      }
    });
    const s1 = raw.length - 1;
    bez(top, { x: (top.x + slot.x) / 2 - side * R * 0.6, y: Math.min(top.y, slot.y) - R * 0.1 }, slot, 24, 1);
    // dense samples, about 12 px apart
    const pts = [{ x: raw[0].x, y: raw[0].y, w: 1 }], map = [0];
    for (let i = 1; i < raw.length; i++) {
      const a = raw[i - 1], b = raw[i], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 12));
      for (let j = 1; j <= n; j++) pts.push({ x: a.x + (b.x - a.x) * j / n, y: a.y + (b.y - a.y) * j / n, w: b.w });
      map.push(pts.length - 1);
    }
    for (let pass = 0; pass < 2; pass++) {
      const prev = pts.map(p => ({ x: p.x, y: p.y }));
      for (let i = 1; i < pts.length - 1; i++) { pts[i].x = (prev[i - 1].x + 2 * prev[i].x + prev[i + 1].x) / 4; pts[i].y = (prev[i - 1].y + 2 * prev[i].y + prev[i + 1].y) / 4; }
    }
    const cost = (p, q, w) => (Math.hypot(q.x - p.x, q.y - p.y) + 0.5) * w;
    const cum = [0];
    let L = 0;
    for (let i = 1; i < pts.length; i++) { cum.push(cum[i - 1] + cost(pts[i - 1], pts[i], pts[i].w)); L += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); }
    const T = cum[cum.length - 1] || 1;
    const samples = pts.map((p, i) => ({ x: p.x, y: p.y, t: cum[i] / T }));
    const route = pts.slice(1, -1).map(p => ({ x: p.x, y: p.y, w: p.w }));
    const i0 = map[s0], i1 = map[s1];
    return { stage, r, route, samples, L, R, slot: { x: slot.x, y: slot.y }, star: [samples[i0].t, samples[i1].t], starD: drLine(pts.slice(i0, i1 + 1).map(p => [p.x, p.y])) };
  }
  function drPlanAt(plan, f) {
    const S = plan.samples;
    let lo = 0, hi = S.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (S[mid].t <= f) lo = mid; else hi = mid; }
    const a = S[lo], b = S[hi], u = clamp((f - a.t) / ((b.t - a.t) || 1), 0, 1);
    return [a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u];
  }
  // where the dragon is at u along the plan: before the start it comes from where the click left it (plan.pre: the
  // path's start, then the held dragon from its head back), or else up from below; past the let-go it leaves the path
  // and circles above the bay (plan.orb), so the plates go on down into the bay alone and the dragon waits there
  const DR_LET_GO = 0.9;
  function drOrbit(plan) {
    if (plan.orb) return plan.orb;
    const p = drPlanAt(plan, DR_LET_GO), q = drPlanAt(plan, DR_LET_GO - 0.01), l = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1;
    const hx = (p[0] - q[0]) / l, hy = (p[1] - q[1]) / l, R = plan.R || 120, x = plan.slot.x, y = plan.slot.y - R * 0.85, r = R * 0.32;
    const a0 = Math.atan2(p[1] - y, p[0] - x), dir = hx * -Math.sin(a0) + hy * Math.cos(a0) < 0 ? -1 : 1;
    plan.orb = { p, hx, hy, x, y, r, a0, dir };
    return plan.orb;
  }
  function drRide(plan, u) {
    if (u < 0) {
      if (plan.pre) return drAlong(plan.pre, -u * plan.L);
      const p = drPlanAt(plan, 0); return [p[0], p[1] - u * plan.L];
    }
    if (u <= DR_LET_GO || !plan.slot) return drPlanAt(plan, u);
    const o = drOrbit(plan), s = (u - DR_LET_GO) * plan.L, a = o.a0 + o.dir * s / o.r, b = ease(clamp(s / (plan.L * 0.05), 0, 1));
    const lx = o.p[0] + o.hx * s, ly = o.p[1] + o.hy * s, cx = o.x + Math.cos(a) * o.r, cy = o.y + Math.sin(a) * o.r;
    return [lx + (cx - lx) * b, ly + (cy - ly) * b];
  }
  function drDropFly(fly) { if (!fly) return; clearTimeout(fly.timer); fly.page.remove(); }

  // Cue: the click's sea of clouds is still up (laid again if it has gone); the ink ranges are laid over it, ready to
  // scroll; the bay opens through the page.
  async function dragonCue({ robot, stage, start, slot }) {
    const held = drHeld;
    if (held) { clearTimeout(held.timer); drHeld = null; }
    drDropFly(drFly); drFly = null;
    drDropFly(drLand); drLand = null;
    drPlan = stage && start && slot ? drLinePlan(stage, start, slot) : null;
    const [vw, vh] = held ? [held.vw, held.vh] : drView();
    const page = held ? held.page : drLayer(4);
    if (!page || !drPlan) { if (page) page.remove(); return; }
    const anims = [], keep = a => { anims.push(a); return a; };
    let pg = held ? held.pg : null, W = held ? held.W : null;
    if (!pg) {
      pg = drPage(page, vw, vh);
      W = drWorld(pg, pg.back, vw, vh);
      keep(W.world.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'forwards' }));
    }
    // the ink painting: three ranges of peaks, far and pale to near and dark, each twice the window wide, and a bank
    // of mist in front; they fade in and scroll by at their own speeds
    const rnd = drRandom(14), m = pg.m, ink = pin(svgEl('g', { opacity: 0 }, W.world)), layers = [];
    [[vh * 0.8, 0.16, 0.32, '#6a7a96', false, 0.35], [vh * 0.96, 0.26, 0.46, '#3e4b5e', true, 0.7], [vh * 1.1, 0.36, 0.6, DR_INK, true, 1.2]].forEach(([base, h0, h1, col, brush, shift]) => {
      const g = pin(svgEl('g', {}, ink));
      drRange(g, pg.defs, -m, vw * (1 + shift) + m, base, vh * h0, vh * h1, rnd, col, { brush, top: 0.95, mid: 0.65 });
      layers.push({ g, shift: vw * shift });
    });
    const mist = pin(svgEl('g', {}, ink)), cw = clamp(vw * 0.3, 120, 380);
    for (let x = -cw * 0.3; x < vw * 2.5 + cw; x += cw * 0.8) { const c = svgEl('g', { transform: `translate(${px(x)} ${px(vh * (0.9 + rnd() * 0.08))})` }, mist); drCloud(c, cw * (0.8 + rnd() * 0.4)); }
    layers.push({ g: mist, shift: vw * 1.5 });
    keep(ink.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, fill: 'forwards' }));
    const bay = robot ? bayBox(robot).bay : null;
    if (bay && bay.getBoundingClientRect) {
      // lifted, with its hangar hidden, so the clouds run on behind the robot; a hole only where it can't be lifted
      if (bay.style) drLift(bay, robot);
      else drHole(pg, bay.getBoundingClientRect());
    }
    const fly = { page, pg, vw, vh, W, layers };
    fly.timer = setTimeout(() => { if (drFly === fly) drFly = null; drDropFly(fly); }, 30000);
    drFly = fly;
    await Promise.all(anims.map(a => a.finished.catch(() => {})));
  }

  function dragonRoute({ stage, start, slot }) {
    if (!drPlan || drPlan.stage !== stage) drPlan = drLinePlan(stage, start, slot);
    return drPlan.route;
  }

  function dragonTrail({ overlay, pieces, stage, duration }) {
    const plan = drPlan, fly = drFly;
    drPlan = null; drFly = null;
    if (fly) clearTimeout(fly.timer);
    const group = svgEl('g', { 'aria-hidden': 'true' });
    overlay.insertBefore(group, pieces[0] || null);
    const [vw, vh] = drView(), sc = clamp(Math.min(vw, vh) / 480, 0.75, 1.8);
    const rnd = drRandom(93);
    // the ink ranges and the clouds scroll by
    const scroll = [];
    if (fly) {
      fly.layers.forEach(({ g, shift }) => scroll.push(g.animate([{ transform: 'translate(0px, 0px)' }, { transform: `translate(${px(-shift)}px, 0px)` }], { duration, easing: 'linear', fill: 'forwards' })));
      fly.W.rows.forEach((row, r) => scroll.push(row.animate([{ transform: 'translate(0px, 0px)' }, { transform: `translate(${px(-vw * (0.1 + r * 0.06))}px, 0px)` }], { duration, easing: 'linear', fill: 'forwards' })));
    }
    // the star left in the sky: a gold line drawn along the flight's own path from the top point round and back
    const starLine = [];
    if (plan) {
      [['#b0702a', 8, 0.45], [DR_GOLD, 3.2, 1]].forEach(([col, w, op]) => starLine.push(svgEl('path', { d: plan.starD, fill: 'none', stroke: col, 'stroke-width': px(w * sc), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: op, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, group)));
    }
    const dragonG = svgEl('g', {}, group), ribbonG = svgEl('g', { opacity: 0.88 }, group), sparkG = svgEl('g', {}, group);
    const dragon = drDragon(dragonG), DW = clamp(Math.min(vw, vh) * 0.045, 13, 38), NB = 44;
    // the dragon the click left circling the key: it swoops from there to the plates and takes them up
    const baton = drTakeBaton(), sr = stage && stage.getBoundingClientRect ? stage.getBoundingClientRect() : { left: 0, top: 0 };
    let c0 = 0, W0 = DW, lastPts = null, lastW = DW, handed = false;
    if (plan && baton) {
      const bp = baton.pts.map(([x, y]) => [x - sr.left, y - sr.top]), s0 = drPlanAt(plan, 0);
      plan.pre = [s0].concat(bp);
      c0 = Math.hypot(bp[0][0] - s0[0], bp[0][1] - s0[1]) / (plan.L || 1);
      W0 = baton.W;
    }
    const ribbons = DR_TEAM.map(c => svgEl('path', { fill: c, stroke: 'none' }, ribbonG)), hist = [], RW = 4.6 * sc;
    function centre(pc) {
      const cs = typeof getComputedStyle === 'function' ? getComputedStyle(pc) : null, mt = cs && cs.transform;
      const mm = mt && /matrix\(([^)]+)\)/.exec(mt), org = (pc.style.transformOrigin || '').match(/-?\d*\.?\d+/g);
      if (mm && org && org.length >= 2) {
        const v = mm[1].split(',').map(Number);
        if (v.length === 6 && v.every(Number.isFinite)) return [+org[0] + v[4], +org[1] + v[5]];
      }
      return null;
    }
    // the flight's clock: an animation the length of the flight, so it keeps step with the plates when animations slow
    const clock = svgEl('g', {}, group).animate([{ opacity: 1 }, { opacity: 1 }], { duration: duration * 1.3, fill: 'forwards' });
    let alive = true, raf = 0, ending = 0, lastSpark = 0;
    function drawRibbons(fade) {
      const n = hist.length;
      if (n < 3) { ribbons.forEach(rb => rb.setAttribute('d', 'M0 0')); return; }
      ribbons.forEach((rb, i) => {
        const off = (i - 2) * RW * 1.05, l = [], r = [];
        for (let j = 0; j < n; j++) {
          const a = hist[Math.max(0, j - 1)], b = hist[Math.min(n - 1, j + 1)];
          let nx = -(a[1] - b[1]), ny = a[0] - b[0];
          const ln = Math.hypot(nx, ny) || 1; nx /= ln; ny /= ln;
          const hw = RW * 0.55 * (1 - j / n) * fade, p = hist[j];
          l.push([p[0] + nx * (off + hw), p[1] + ny * (off + hw)]); r.push([p[0] + nx * (off - hw), p[1] + ny * (off - hw)]);
        }
        rb.setAttribute('d', drPoly(l.concat(r.reverse())));
      });
    }
    (function frame() {
      if (!alive) return;
      const now = performance.now(), f = (+clock.currentTime || 0) / duration;
      // the dragon: its head a little ahead of the plates on the path, its body back along it under them
      if (plan && !handed) {
        const lead = DW * 4 / plan.L, k = baton ? ease(clamp(f / 0.08, 0, 1)) : 1, w = W0 + (DW - W0) * k;
        lastPts = drBodyPts(u => drRide(plan, u), f + (baton ? -c0 + (c0 + lead) * k : lead), NB, w * 0.42, 0.5, 0.0003); lastW = w;
        dragon.update(lastPts, w);
        dragonG.setAttribute('opacity', baton ? '1' : px(clamp(f / 0.04, 0, 1)));
        const prog = clamp((f - plan.star[0]) / (plan.star[1] - plan.star[0]), 0, 1);
        starLine.forEach(l => l.setAttribute('stroke-dashoffset', (1 - prog).toFixed(4)));
      }
      if (!ending) {
        let cx = 0, cy = 0, k = 0;
        pieces.forEach(pc => { const c = centre(pc); if (c) { cx += c[0]; cy += c[1]; k++; } });
        if (!k && plan) { const p = drPlanAt(plan, clamp(f, 0, 1)); cx = p[0]; cy = p[1]; k = 1; }
        if (k) {
          cx /= k; cy /= k;
          hist.unshift([cx, cy]); if (hist.length > 34) hist.pop();
          // sparks of gold ki off the plates
          if (now - lastSpark > 110 && f > 0.02) {
            lastSpark = now;
            const sp = pin(svgEl('circle', { r: px((1.6 + rnd() * 2) * sc), fill: rnd() < 0.5 ? '#fff2c0' : DR_GOLD }, sparkG)), a = rnd() * Math.PI * 2, d = (10 + rnd() * 26) * sc;
            sp.animate([{ transform: TF(cx, cy, 1), opacity: 1 }, { transform: TF(cx + Math.cos(a) * d, cy + Math.sin(a) * d + 12 * sc, 0.3), opacity: 0 }], { duration: 700, easing: 'ease-out', fill: 'forwards' }).finished.then(() => sp.remove(), () => sp.remove());
          }
        }
        drawRibbons(clamp(f / 0.03, 0, 1));
      } else {
        const u = clamp((now - ending) / 900, 0, 1);
        drawRibbons(1 - u);
        if (u >= 1) { alive = false; return; }
      }
      raf = requestAnimationFrame(frame);
    })();
    return () => {
      ending = performance.now();
      // the dragon, circling above the bay, is held on the page for the landing to take up
      if (plan && lastPts && plan.slot) {
        handed = true; dragonG.remove();
        const o = drOrbit(plan), s2 = stage && stage.getBoundingClientRect ? stage.getBoundingClientRect() : { left: 0, top: 0 };
        drHold(lastPts.map(([x, y]) => [x + s2.left, y + s2.top]), lastW, { orbit: { x: o.x + s2.left, y: o.y + s2.top, r: o.r, dir: o.dir }, speed: plan.L / duration }, 2500);
      }
      scroll.forEach(a => { try { a.finish(); } catch (e) { /* gone */ } });
      // the flight overlay hides at contact, so the star, the ribbons and the climbing dragon fade on a layer of their own
      const layer = svgEl('svg', { 'aria-hidden': 'true' });
      layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:6';
      stage.appendChild(layer); layer.appendChild(group);
      group.animate([{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }], { duration: 1200, fill: 'forwards' }).finished.then(() => { alive = false; cancelAnimationFrame(raf); layer.remove(); }, () => { alive = false; layer.remove(); });
      // the sea of clouds stays up for the landing, which takes it over at contact; if no landing does, it fades
      if (fly) {
        clearTimeout(fly.timer);
        drLand = fly;
        fly.timer = setTimeout(() => {
          if (drLand !== fly) return;
          drLand = null;
          drShowArt(900);
          fly.page.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' }).finished.then(() => fly.page.remove(), () => fly.page.remove());
        }, 1500);
      }
    };
  }

  // ---------- landing ----------

  // Dairanger landing (robot units, the bay's 400 x 560 drawing, from contact; the page in screen pixels): the bay
  // becomes a temple courtyard, its tiled roof sliding down along the top of the page, red pillars rising across the
  // page and flagstones under the robot's feet, with the sea of clouds still behind; the shin plates hover where they
  // landed; the lion, the pegasus, the kirin and the phoenix ride in on clouds to the points of a star round the robot,
  // the dragon flies in and coils at the top point, and a gold star draws itself through all five; each beast sends a
  // silver star spinning in round the shins, the stars circle them and lock the plates in with a flash and a jolt;
  // the dragon wraps once round the robot and rises out of the top of the sky.
  const DRL = { court: 100, courtMs: 900, beasts: [1100, 1400, 1700, 2000], beastMs: 1300, dragonIn: 2200, coil: 3800, outline: 4500, outlineMs: 1000,
    starsOut: 5700, orbit: 6400, lock: 7300, farewell: 7900, circleEnd: 10100, riseEnd: 11000, fadeOut: 11200, end: 12300 };

  function dragonLanding({ robot, part: flown }) {
    const L = DRL, anims = [], keep = a => { anims.push(a); return a; };
    const o = ms => clamp(ms / L.end, 0, 1);
    const { bay: owner } = bayBox(robot);
    drLift(owner, robot);
    const part = robot.querySelector('[data-part-number="14"]') || flown;
    // visibility, not opacity: the install job puts the part's opacity back when it ends, which in the app is at contact
    if (part) part.style.visibility = 'hidden';
    const layer = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, robot);
    const ldefs = svgEl('defs', {}, layer);
    const bayEl = robot.parentNode && robot.parentNode.namespaceURI === robot.namespaceURI ? robot.parentNode : null;
    const back = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    if (bayEl) bayEl.insertBefore(back, robot); else robot.insertBefore(back, robot.firstChild);
    const rnd = drRandom(1993);
    const m = robot.getScreenCTM ? robot.getScreenCTM() : null;
    const [vw, vh] = drView(), mn = Math.min(vw, vh), sc = clamp(mn / 480, 0.75, 1.8);
    const S2 = (x, y) => m ? [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f] : [x, y];

    // the courtyard: the sea of clouds behind, the roof along the top of the page, pillars and flagstones; drawn on the
    // page round the bay (the bay is see-through, its hangar hidden), or in the bay itself where there is no page
    const Gf = clamp(S2(200, 548)[1], vh * 0.35, vh - 12), roofH = clamp(vh * 0.13, 50, 140);
    const rb0 = robot.getBoundingClientRect ? robot.getBoundingClientRect() : { width: 300, height: 420 };
    const [rcx, rcy] = S2(200, 290), rw = rb0.width || 300, rh = rb0.height || 420;
    const drawCourt = (parent, defs, animate) => {
      const W = drWorld({ defs, m: 60 }, parent, vw, vh, 77);
      const court = svgEl('g', {}, parent);
      // flagstones: a floor from the robot's feet down, its joints in perspective, and a stone ledge along its edge
      const floor = svgEl('g', {}, court);
      svgEl('rect', { x: -60, y: px(Gf), width: px(vw + 120), height: px(vh - Gf + 60), fill: drLinear(defs, [[0, '#c9bea8'], [1, '#8f8470']], 0, 0, 0, 1) }, floor);
      let joints = '';
      for (let k = 1; k < 7; k++) { const y = Gf + (vh + 60 - Gf) * Math.pow(k / 7, 1.6); joints += `M-60 ${px(y)} H${px(vw + 60)} `; }
      const vpy = Gf - vh * 0.9, step = clamp(vw * 0.09, 40, 120);
      for (let xb = rcx - step * 20; xb < rcx + step * 20; xb += step) {
        const x1 = rcx + (xb - rcx) * (Gf - vpy) / (vh + 60 - vpy);
        joints += `M${px(x1)} ${px(Gf)} L${px(xb)} ${px(vh + 60)} `;
      }
      svgEl('path', { d: joints, fill: 'none', stroke: '#6e6454', 'stroke-width': 1.5, opacity: 0.7 }, floor);
      svgEl('rect', { x: -60, y: px(Gf - 3), width: px(vw + 120), height: 7, fill: '#e2d8c2', stroke: '#6e6454', 'stroke-width': 1 }, floor);
      // pillars, each side of the robot and on across the page
      const pw = clamp(vw * 0.034, 16, 44), sp = clamp(vw * 0.17, 100, 280), pf = drLinear(defs, [[0, '#7a1010'], [0.35, '#d23a2c'], [1, '#6a0c0c']], 0, 0, 1, 0);
      const pillars = [];
      [-1, 1].forEach(dir => {
        for (let x = rcx + dir * Math.max(rw * 0.85, pw * 2); x > -pw * 2 && x < vw + pw * 2; x += dir * sp) {
          const p = svgEl('g', {}, court);
          svgEl('rect', { x: px(x - pw / 2), y: px(roofH - 4), width: px(pw), height: px(Gf - roofH + 4), fill: pf, stroke: '#3a0606', 'stroke-width': 1.5 }, p);
          svgEl('rect', { x: px(x - pw * 0.8), y: px(Gf - pw * 0.5), width: px(pw * 1.6), height: px(pw * 0.5), fill: '#e8b24a', stroke: '#7a4c0c', 'stroke-width': 1 }, p);
          svgEl('path', { d: `M${px(x - pw * 1.1)} ${px(roofH)} h${px(pw * 2.2)} l${px(-pw * 0.3)} ${px(pw * 0.45)} h${px(-pw * 1.6)} Z`, fill: '#e8b24a', stroke: '#7a4c0c', 'stroke-width': 1 }, p);
          svgEl('rect', { x: px(x - pw * 0.25), y: px(roofH + pw), width: px(pw * 0.14), height: px(Math.max(0, Gf - roofH - pw * 2)), fill: '#ff8a70', opacity: 0.35 }, p);
          pillars.push({ p, x });
        }
      });
      const roof = pin(svgEl('g', {}, court));
      drRoof(roof, defs, vw, roofH, 60);
      if (animate) {
        keep(floor.animate([{ opacity: 0 }, { opacity: 0, offset: o(L.court) }, { opacity: 1, offset: o(L.court + 500) }, { opacity: 1 }], { duration: L.end, easing: 'linear', fill: 'both' }));
        keep(roof.animate([{ transform: `translate(0px, ${px(-roofH * 1.8)}px)` }, { transform: `translate(0px, ${px(-roofH * 1.8)}px)`, offset: o(L.court) }, { transform: 'translate(0px, 6px)', offset: o(L.court + L.courtMs * 0.8) }, { transform: 'translate(0px, 0px)', offset: o(L.court + L.courtMs) }, { transform: 'translate(0px, 0px)' }],
          { duration: L.end, easing: 'cubic-bezier(.3,0,.4,1)', fill: 'both' }));
        pillars.sort((a, b) => Math.abs(a.x - rcx) - Math.abs(b.x - rcx)).forEach(({ p, x }, k) => {
          p.style.transformBox = 'view-box'; p.style.transformOrigin = `${px(x)}px ${px(Gf)}px`;
          const t = L.court + 150 + k * 60;
          keep(p.animate([{ transform: 'scale(1, 0)' }, { transform: 'scale(1, 0)', offset: o(t) }, { transform: 'scale(1, 1.04)', offset: o(t + 450) }, { transform: 'scale(1, 1)', offset: o(t + 560) }, { transform: 'scale(1, 1)' }], { duration: L.end, easing: 'linear', fill: 'both' }));
        });
      }
      return { W, court };
    };

    // the stand-in plates: hovering where they landed, coming down hard when the stars lock them in
    const plates = svgEl('g', {}, layer), plateFill = drLinear(ldefs, [[0, '#4a6ae0'], [0.5, '#2846b8'], [1, '#1a2f80']], 0, 0, 1, 1);
    const plateC = [];
    [-1, 1].forEach(side => {
      const pts = side < 0 ? DR_PLATE : DR_PLATE.map(([x, y]) => [400 - x, y]), cx = side < 0 ? 166 : 234, cy = 454, g = svgEl('g', {}, plates);
      svgEl('path', { d: drPoly(pts), fill: plateFill, stroke: '#16285e', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
      svgEl('path', { d: `M${cx - 12} 432 L${cx + 12} 432 M${cx - 13} 444 L${cx + 13} 444`, stroke: '#8fa6ff', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.7 }, g);
      g.style.transformBox = 'view-box'; g.style.transformOrigin = `${cx}px ${cy + 30}px`;
      const T = (dy, sx = 1, sy = 1) => `translate(0px, ${px(dy)}px) scale(${sx}, ${sy})`, frames = [{ transform: T(0), offset: 0 }, { transform: T(-24), offset: o(500) }];
      for (let t = 900; t < L.lock - 300; t += 450) frames.push({ transform: T(-24 + ((t / 450) % 2 ? 5 : -5)), offset: o(t) });
      frames.push({ transform: T(-30), offset: o(L.lock - 240) }, { transform: T(3, 1.08, 0.9), offset: o(L.lock) }, { transform: T(0), offset: o(L.lock + 180) }, { transform: T(0), opacity: 1, offset: o(L.lock + 400) }, { transform: T(0), opacity: 0, offset: o(L.lock + 401) }, { transform: T(0), opacity: 0 });
      keep(g.animate(frames, { duration: L.end, easing: 'ease-in-out', fill: 'both' }));
      plateC.push([cx, cy]);
    });
    if (part) drAfter(layer, L.lock + 380, () => { part.style.visibility = ''; });

    // the page: the courtyard, the star through the points, the beasts, the silver stars and the dragon (circling
    // above the bay since the flight)
    const baton = drTakeBaton();
    const fly = drLand;
    if (fly) { clearTimeout(fly.timer); drLand = null; }
    const backPage = m ? drLayer(4) : null, front = m ? drLayer(null) : null;
    const br = owner && owner.getBoundingClientRect ? owner.getBoundingClientRect() : null;
    if (!(backPage && front && br)) {
      const scene = svgEl('g', {}, back);
      if (m) {
        const det = m.a * m.d - m.b * m.c || 1, ia = m.d / det, ib = -m.b / det, ic = -m.c / det, id = m.a / det;
        const ie = -(ia * m.e + ic * m.f), iff = -(ib * m.e + id * m.f);
        drawCourt(svgEl('g', { transform: `matrix(${[ia, ib, ic, id, ie, iff].map(v => +v.toFixed(6)).join(' ')})` }, scene), ldefs, false);
      } else drawCourt(scene, ldefs, false);
      keep(scene.animate([{ opacity: 0 }, { opacity: 1, offset: o(600) }, { opacity: 1, offset: o(L.fadeOut) }, { opacity: 0 }], { duration: L.end, easing: 'linear', fill: 'both' }));
    }
    // the hangar comes back into the bay as everything else fades out
    drAfter(layer, L.fadeOut, () => drShowArt(L.end - L.fadeOut));
    if (fly) {
      if (backPage) fly.page.parentNode.appendChild(fly.page);
      fly.page.animate([{ opacity: 1 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], { duration: 1000, easing: 'ease-in', fill: 'forwards' }).finished.then(() => fly.page.remove(), () => fly.page.remove());
    }
    let raf = 0;
    if (backPage && front && br) {
      const pg = drPage(backPage, vw, vh);
      const scene = svgEl('g', {}, pg.back);
      const court = drawCourt(scene, pg.defs, true);
      keep(court.W.world.animate([{ opacity: fly ? 1 : 0 }, { opacity: 1, offset: o(600) }, { opacity: 1 }], { duration: L.end, easing: 'linear', fill: 'both' }));
      court.W.rows.forEach((row, r) => keep(row.animate([{ transform: 'translate(0px, 0px)' }, { transform: `translate(${px((r % 2 ? -1 : 1) * vw * 0.05)}px, 0px)` }], { duration: L.end, easing: 'linear', fill: 'both' })));
      keep(scene.animate([{ opacity: 1 }, { opacity: 1, offset: o(L.fadeOut) }, { opacity: 0 }], { duration: L.end, easing: 'linear', fill: 'both' }));
      const fdefs = svgEl('defs', {}, front), fg = svgEl('g', {}, front);
      const dragonG = svgEl('g', {}, fg), beastG = svgEl('g', {}, fg), fx = svgEl('g', {}, fg);

      // the points of the star round the robot: the dragon at the top, then the lion, the pegasus, the kirin and the
      // phoenix clockwise; kept on the screen
      const bs = clamp(mn / 520, 0.6, 1.4), Rx = Math.max(60, Math.min(vw * 0.44 - 40 * bs, Math.max(rw * 1.05, 130))), Ry = clamp(rh * 0.62, 100, vh * 0.42);
      // the star's centre: the robot's, moved in from the edge of the screen just enough for the beasts to fit
      const stx = clamp(rcx, Rx + 50 * bs, vw - Rx - 50 * bs), sty = rcy;
      const P = [0, 1, 2, 3, 4].map(k => { const a = deg2r(-90 + 72 * k); return [clamp(stx + Math.cos(a) * Rx, 55 * bs + 10, vw - 55 * bs - 10), clamp(rcy + Math.sin(a) * Ry, 70 * bs + 20, vh - 24)]; });
      // the gold star through the points, on the page behind the robot
      const inner = [0, 1, 2, 3, 4].map(k => { const a = deg2r(-54 + 72 * k); return [stx + Math.cos(a) * Rx * 0.42, sty + Math.sin(a) * Ry * 0.42]; });
      const starPts = [];
      P.forEach((p, k) => { starPts.push([p[0], p[1] - 10 * bs], inner[k]); });
      const starD = drPoly(starPts);
      const sfill = svgEl('path', { d: starD, fill: drGlow(pg.defs, '#ffe8a0', [[0, 0.4], [0.7, 0.2], [1, 0.06]]), opacity: 0 }, scene);
      keep(sfill.animate([{ opacity: 0 }, { opacity: 0, offset: o(L.outline + 400) }, { opacity: 1, offset: o(L.outline + L.outlineMs) }, { opacity: 1, offset: o(L.fadeOut) }, { opacity: 0 }], { duration: L.end, easing: 'linear', fill: 'both' }));
      [['#b0702a', 9], [DR_GOLD, 4]].forEach(([col, w]) => {
        const line = svgEl('path', { d: starD, fill: 'none', stroke: col, 'stroke-width': px(w * sc), 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, scene);
        keep(line.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 1, offset: o(L.outline) }, { strokeDashoffset: 0, offset: o(L.outline + L.outlineMs) }, { strokeDashoffset: 0 }], { duration: L.end, easing: 'linear', fill: 'both' }));
      });

      // the beasts ride in on their clouds from the nearer side, settle on their points facing the robot and bob there;
      // each lights up in its colour as the star reaches it
      [1, 2, 3, 4].forEach((i, k) => {
        const [x, y] = P[i], face = x < rcx ? 1 : -1, t = L.beasts[k], node = pin(svgEl('g', {}, beastG));
        const glow = svgEl('circle', { cx: 0, cy: px(-40 * bs), r: px(90 * bs), fill: drGlow(fdefs, DR_GLOW[i]), opacity: 0 }, node);
        const bob = pin(svgEl('g', {}, node));
        drCloud(svgEl('g', { transform: `translate(0 ${px(6 * bs)})` }, bob), 120 * bs);
        drBeast(svgEl('g', { transform: `scale(${face} 1)` }, bob), i, bs);
        const x0 = face > 0 ? -160 * bs : vw + 160 * bs, y0 = y - vh * 0.25, frames = [];
        for (let n = 0; n <= 10; n++) { const u = n / 10, e = 1 - Math.pow(1 - u, 3); frames.push({ transform: TF(x0 + (x - x0) * e, y0 + (y - y0) * e - Math.sin(u * Math.PI) * vh * 0.05, 1, (1 - e) * face * 8), opacity: n ? 1 : 0, offset: u }); }
        keep(node.animate(frames, { duration: L.beastMs, delay: t, easing: 'linear', fill: 'backwards' }));
        keep(node.animate([{ transform: TF(x, y, 1) }, { transform: TF(x, y, 1) }], { duration: L.end - t - L.beastMs, delay: t + L.beastMs, fill: 'forwards' }));
        const bobF = [];
        for (let n = 0; n <= 8; n++) bobF.push({ transform: `translate(0px, ${px(n % 2 ? -4 * bs : 0)}px)` });
        keep(bob.animate(bobF, { duration: L.end - t - L.beastMs, delay: t + L.beastMs, easing: 'ease-in-out', fill: 'none' }));
        const lit = L.outline + L.outlineMs * (k + 1) / 5;
        keep(glow.animate([{ opacity: 0 }, { opacity: 0, offset: o(lit) }, { opacity: 0.9, offset: o(lit + 250) }, { opacity: 0.45, offset: o(lit + 900) }, { opacity: 0.45, offset: o(L.fadeOut) }, { opacity: 0 }], { duration: L.end, easing: 'linear', fill: 'both' }));
      });

      // the silver stars: one from each point (the dragon's too), spinning in to circle the shins, then each dives into
      // a plate as they lock: a flash on each plate, rings, sparks in the five colours, and a jolt
      const sh = [S2(166, 454), S2(234, 454)], scx = (sh[0][0] + sh[1][0]) / 2, scy = sh[0][1], ox = Math.max(30, Math.abs(sh[1][0] - sh[0][0]) * 1.05), oy = ox * 0.3;
      const rs = clamp(ox * 0.16, 9, 24), starShape = drPoly(drStarPts(0, 0, 1, 0.42));
      P.forEach(([px0, py0], k) => {
        const st = pin(svgEl('path', { d: starShape, fill: DR_SILVER, stroke: DR_TEAM[k], 'stroke-width': 2.5, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, fx));
        const t0 = L.starsOut + k * 90, [tx, ty] = sh[k % 2 ? 1 : 0], frames = [], T0 = t0, T1 = L.lock + 60;
        const a0 = deg2r(k * 72 - 90);
        for (let n = 0; n <= 36; n++) {
          const t = T0 + (T1 - T0) * n / 36;
          let x, y, s = rs;
          if (t < L.orbit) { const u = ease((t - T0) / (L.orbit - T0)), a = a0 + u * Math.PI, ex = scx + Math.cos(a) * ox, ey = scy + Math.sin(a) * oy; x = px0 + (ex - px0) * u; y = py0 + (ey - py0) * u; s = rs * (0.8 + 0.4 * Math.sin(u * Math.PI)); }
          else if (t < L.lock - 250) { const a = a0 + Math.PI + (t - L.orbit) / 650 * Math.PI * 2; x = scx + Math.cos(a) * ox; y = scy + Math.sin(a) * oy; }
          else { const u = ease((t - L.lock + 250) / 310), a = a0 + Math.PI + (L.lock - 250 - L.orbit) / 650 * Math.PI * 2, ex = scx + Math.cos(a) * ox, ey = scy + Math.sin(a) * oy; x = ex + (tx - ex) * u; y = ey + (ty - ey) * u; s = rs * (1 - 0.6 * u); }
          frames.push({ transform: TF(x, y, s, n * 40), opacity: n === 0 ? 0 : 1, offset: n / 36 });
        }
        frames[frames.length - 1].opacity = 0;
        keep(st.animate(frames, { duration: T1 - T0, delay: T0, easing: 'linear', fill: 'both' }));
      });
      sh.forEach(([x, y], k) => {
        const fl = pin(svgEl('circle', { r: 100, fill: drGlow(fdefs, '#fff6d0'), opacity: 0 }, fx));
        keep(fl.animate([{ transform: TF(x, y, 0.2), opacity: 1 }, { transform: TF(x, y, ox / 60), opacity: 0 }], { duration: 800, delay: L.lock + k * 40, easing: 'ease-out', fill: 'forwards' }));
        const rg = pin(svgEl('circle', { r: 100, fill: 'none', stroke: '#dfe6f2', 'stroke-width': 4, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, fx));
        keep(rg.animate([{ transform: TF(x, y, 0.1), opacity: 1 }, { transform: TF(x, y, ox / 40), opacity: 0 }], { duration: 650, delay: L.lock, easing: 'ease-out', fill: 'forwards' }));
        for (let n = 0; n < 10; n++) {
          const a = n / 10 * Math.PI * 2 + rnd() * 0.4, sp = pin(svgEl('circle', { r: px(2.6 * sc), fill: DR_GLOW[n % 5], opacity: 0 }, fx)), d = ox * (0.5 + rnd() * 0.5);
          keep(sp.animate([{ transform: TF(x, y, 1), opacity: 1 }, { transform: TF(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, 0.4), opacity: 0 }], { duration: 650, delay: L.lock + 30, easing: 'ease-out', fill: 'forwards' }));
        }
      });
      drShake([pg.back, owner && owner.style ? owner : null, fx], L.lock, 520, 9 * sc, keep, 71);

      // the dragon: in from beyond the top of the screen to coil round the top point; then once round the robot, and
      // up and out of the sky. Moved every frame from the landing's own clock.
      const dragon = drDragon(dragonG), DW = clamp(mn * 0.036, 11, 30), NB = 44;
      const [p0x, p0y] = P[0], rc = clamp(mn * 0.07, 24, 70), from = [p0x - vw * 0.55, -vh * 0.35], ctl = [p0x + vw * 0.25, p0y - vh * 0.05];
      const ERx = clamp(rw * 0.62, 60, vw * 0.5 - 16), ERy = clamp(rh * 0.5, 60, vh * 0.5 - 16), coilAt = t => { const th = (t - L.coil) / 1300 * Math.PI * 2; return [p0x + Math.cos(th) * rc, p0y - 14 * bs + Math.sin(th) * rc * 0.55]; };
      const ringAt = t => { const a = -Math.PI / 2 + clamp((t - L.farewell) / (L.circleEnd - L.farewell), 0, 1) * Math.PI * 2; return [rcx + Math.cos(a) * ERx, rcy + Math.sin(a) * ERy]; };
      // from the flight: it goes on circling above the robot as the courtyard builds, then settles into its coil
      const bt = baton && baton.orbit && baton.pts && baton.pts.length > 1 ? baton : null, bo = bt ? bt.orbit : null;
      const aH = bt ? Math.atan2(bt.pts[0][1] - bo.y, bt.pts[0][0] - bo.x) : 0, om = bt ? bo.dir * bt.speed / bo.r : 0, T0 = L.coil - 1200;
      const orbitAt = t => [bo.x + Math.cos(aH + om * t) * bo.r, bo.y + Math.sin(aH + om * t) * bo.r];
      const headAt = t => {
        if (bt && t < 0) return drAlong(bt.pts, -t * bt.speed);
        if (bt && t < T0) return orbitAt(t);
        if (bt && t < L.coil) { const b = ease((t - T0) / 1200), q = orbitAt(t), c = coilAt(t); return [q[0] + (c[0] - q[0]) * b, q[1] + (c[1] - q[1]) * b]; }
        if (t < L.dragonIn) { const d = L.dragonIn - t; return [from[0] - d * 0.25, from[1] - d * 0.15]; }
        if (t < L.coil) { const u = ease((t - L.dragonIn) / (L.coil - L.dragonIn)), v = 1 - u, e = coilAt(L.coil); return [v * v * from[0] + 2 * v * u * ctl[0] + u * u * e[0], v * v * from[1] + 2 * v * u * ctl[1] + u * u * e[1]]; }
        if (t < L.farewell) return coilAt(t);
        if (t < L.circleEnd) { const r = ringAt(t), b = ease((t - L.farewell) / 600); if (b >= 1) return r; const c = coilAt(t); return [c[0] + (r[0] - c[0]) * b, c[1] + (r[1] - c[1]) * b]; }
        const u = (t - L.circleEnd) / (L.riseEnd - L.circleEnd), top = ringAt(L.circleEnd);
        return [top[0] + Math.sin(u * Math.PI * 1.5) * rw * 0.12, top[1] - u * (top[1] + vh * 0.45)];
      };
      const widthAt = t => t < L.farewell || t > L.circleEnd ? 1 : 0.8 + 0.25 * Math.sin(-Math.PI / 2 + (t - L.farewell) / (L.circleEnd - L.farewell) * Math.PI * 2);
      const clock = keep(svgEl('g', {}, layer).animate([{ opacity: 1 }, { opacity: 1 }], { duration: L.end }));
      const frame = () => {
        if (!layer.isConnected) return;
        const t = +clock.currentTime || 0;
        if (bt ? t >= 0 : t > L.dragonIn - 100) {
          const w = (bt ? bt.W + (DW - bt.W) * ease(t / 800) : DW) * widthAt(t);
          dragon.update(drBodyPts(headAt, t, NB, w * 0.42), w);
        } else dragon.update([], 0);
        if (clock.playState !== 'finished') raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
      // a gust of cloud as the dragon leaves
      for (let k = 0; k < 6; k++) {
        const c = pin(svgEl('g', { opacity: 0 }, fx)), x = rcx + (rnd() - 0.5) * rw * 0.8;
        drCloud(c, clamp(mn * 0.16, 60, 160));
        keep(c.animate([{ transform: TF(x, rcy - ERy, 0.6), opacity: 0 }, { transform: TF(x, rcy - ERy - vh * 0.05, 0.9), opacity: 0.9, offset: 0.3 }, { transform: TF(x + (rnd() - 0.5) * 80, rcy - ERy - vh * 0.25, 1.2), opacity: 0 }], { duration: 1400, delay: L.circleEnd + k * 90, easing: 'ease-out', fill: 'both' }));
      }
      keep(fg.animate([{ opacity: 1 }, { opacity: 1, offset: o(L.fadeOut) }, { opacity: 0 }], { duration: L.end, fill: 'both' }));
    }
    return Promise.allSettled(anims.map(x => x.finished)).then(() => {
      cancelAnimationFrame(raf);
      if (part) part.style.visibility = '';
      layer.remove(); back.remove();
      drDrop();
      if (backPage) backPage.remove();
      if (front) front.remove();
    });
  }

  // click: the ki, the temple gate onto the sea of clouds, the gong, the pearl and the dragon, the giant star; flight:
  // the dragon ride through the ink-painted peaks along the star with a ribbon of ki; landing: the temple courtyard,
  // the beasts at the points of the star, the silver stars' lock, the dragon's farewell
  themes.dairanger = { charge: dragonClick, flight: { duration: DR_FLY.duration, cue: dragonCue, route: dragonRoute, easing: 'linear', wake: false, trail: dragonTrail, land: dragonLanding } };
})(typeof window !== 'undefined' ? window : globalThis);
