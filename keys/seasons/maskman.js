// Maskman (1987): the long breath, the lotus and the palm strike on the click, the petal on a brush stroke of aura,
// and the landing with the palm print and the fist and palm salute.
// Registers its theme in SentaiKeyTurnKit.themes; keys/key-turn.js plays it (see docs/DESIGN.md, "Part install").
(function (root) {
  'use strict';
  const { themes, svgEl, randomId, pageLayer } = root.SentaiKeyTurnKit;

  // Maskman click (Axel, 2026-12-11: "One long breath" + "Lotus blooms" + "Palm strike"). A martial-arts team that
  // draws on its inner aura: the key takes one long breath (the glow of the page is drawn into the lotus, held, then
  // let go), the breath opens a giant lotus behind the key one petal at a time, one petal for each member in their
  // colour, and a palm of light strikes out of the key and sends one ring in the five colours across the page.
  // No counted beats: one breath, five petals, one strike.
  const MM_TEAM = ['#e5383b', '#2b2b35', '#2f7fe0', '#f2c230', '#ff7ab8'];   // red, black, blue, yellow, pink
  const MM_EDGE = ['#ffb3a8', '#c4c4d4', '#b8d8ff', '#fff0b0', '#ffd0e6'];   // a light rim, so the black petal shows on a dark page
  const MM_FAN = [0, -36, 36, -72, 72];                                      // degrees from straight up, in the order they open
  const MM_C = [120, 112];                                                   // the lotus flame's centre on the key
  const MM = { inhale: 2600, hold: 1100, release: 800, bloom: 4300, petalGap: 300, petalOpen: 600, strike: 6500, windup: 380, punch: 420, ring: 1300 };
  const MM_LOTUS = 'M120 64 Q142 108 120 156 Q98 108 120 64 Z M120 156 Q84 140 72 96 Q104 108 120 156 Z M120 156 Q156 140 168 96 Q136 108 120 156 Z';
  function mmPetal(L) {   // pointing up, base at 0 0
    const w = L * 0.3;
    return `M0 0 C${w} ${-L * 0.22} ${w * 0.8} ${-L * 0.72} 0 ${-L} C${-w * 0.8} ${-L * 0.72} ${-w} ${-L * 0.22} 0 0 Z`;
  }
  function mmPalm(parent, fill) {   // an open palm, fingers up, centred on the palm, about 100 tall
    const g = svgEl('g', { fill }, parent);
    svgEl('rect', { x: -24, y: -14, width: 48, height: 48, rx: 17 }, g);
    svgEl('rect', { x: -16, y: 24, width: 32, height: 22, rx: 8 }, g);
    [[-23.5, -44, 42], [-10.5, -54, 52], [2.5, -50, 48], [14, -38, 36]].forEach(([x, y, h]) => svgEl('rect', { x, y, width: 11, height: h, rx: 5.5 }, g));
    svgEl('rect', { x: -28, y: -4, width: 12, height: 30, rx: 6, transform: 'rotate(-30 -22 24)' }, g);   // the thumb, leaning out from the heel of the hand
    return g;
  }

  async function lotusClick({ rotor, face, layer }) {
    const emblem = layer(face, 'emblem');
    if (!emblem) return;
    const at = (node, x, y) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = `${x}px ${y}px`; return node; };
    at(emblem, ...MM_C);
    const anims = [];
    const keep = a => { anims.push(a); return a; };
    const overlay = svgEl('svg', { viewBox: '0 0 240 545', 'aria-hidden': 'true' }, rotor);
    overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    const page = pageLayer();
    const box = rotor.getBoundingClientRect();
    const toPage = (x, y) => [box.left + box.width * x / 240, box.top + box.height * y / 545];
    const [kx, ky] = toPage(...MM_C);
    const vw = typeof innerWidth === 'number' ? innerWidth : 800, vh = typeof innerHeight === 'number' ? innerHeight : 600;
    const T = (x, y, s = 1, rot = 0, sy = s) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scale(${s}, ${sy})`;
    const pin = node => { node.style.transformBox = 'view-box'; node.style.transformOrigin = '0px 0px'; return node; };
    const reach = Math.hypot(Math.max(kx, vw - kx), Math.max(ky, vh - ky)) + 24;
    const marks = Array.from((layer(face, 'marks') || { children: [] }).children);
    // the lotus glows by a light copy of itself laid over it
    const lotusPath = (emblem.children[0] && emblem.children[0].getAttribute('d')) || MM_LOTUS;
    const glow = at(svgEl('path', { d: lotusPath, fill: '#fff2cc', opacity: 0 }, overlay), ...MM_C);
    // Everything that waits for its turn starts hidden by its own attributes and only holds its last frame.
    try {
      // 1. One long breath. Breathing in: the lotus swells and fills with light while the glow of the page is drawn
      //    into it, a wide ring closing on the key and motes of light drifting in. Then held, still. Then let go.
      const out = MM.inhale + MM.hold;
      keep(emblem.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)', offset: MM.inhale / (out + MM.release) },
        { transform: 'scale(1.16)', offset: out / (out + MM.release) }, { transform: 'scale(1)' }],
        { duration: out + MM.release, easing: 'ease-in-out' }));
      keep(glow.animate([{ opacity: 0 }, { opacity: 0.9, offset: MM.inhale / (out + MM.release) }, { opacity: 0.9, offset: out / (out + MM.release) }, { opacity: 0.35 }],
        { duration: out + MM.release, easing: 'ease-in-out', fill: 'forwards' }));
      if (page) {
        [['#FFC885', 3], ['#fff6e0', 1.2]].forEach(([c, w], n) => {
          const ring = pin(svgEl('circle', { r: reach, fill: 'none', stroke: c, 'stroke-width': w, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, page));
          keep(ring.animate([{ opacity: 0, transform: T(kx, ky, 1) }, { opacity: 0.8, transform: T(kx, ky, 0.8), offset: 0.2 }, { opacity: 0.9, transform: T(kx, ky, 0.03), offset: 0.97 }, { opacity: 0, transform: T(kx, ky, 0.01) }],
            { duration: MM.inhale, delay: n * 90, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' }));
        });
        const far = Math.min(vw, vh) * 0.5;
        for (let m = 0; m < 26; m++) {
          const a = Math.random() * Math.PI * 2, d = far * (0.55 + Math.random() * 0.6);
          const sx = kx + Math.cos(a) * d, sy = ky + Math.sin(a) * d;
          const mote = pin(svgEl('circle', { r: 1.6 + Math.random() * 2, fill: m % 3 ? '#fff3d0' : '#FFC885', opacity: 0 }, page));
          const dur = 1300 + Math.random() * 600, delay = Math.random() * (MM.inhale - dur - 100);
          keep(mote.animate([{ opacity: 0, transform: T(sx, sy) }, { opacity: 1, transform: T(sx + (kx - sx) * 0.2, sy + (ky - sy) * 0.2), offset: 0.25 }, { opacity: 0, transform: T(kx, ky, 0.4) }],
            { duration: dur, delay, easing: 'ease-in', fill: 'forwards' }));
        }
        // letting go: one soft wave out of the lotus, which carries into the bloom
        const wave = pin(svgEl('circle', { r: Math.min(vw, vh) * 0.32, fill: 'none', stroke: '#fff2cc', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, page));
        keep(wave.animate([{ opacity: 0, transform: T(kx, ky, 0.05) }, { opacity: 0.6, transform: T(kx, ky, 0.2), offset: 0.15 }, { opacity: 0, transform: T(kx, ky, 1) }],
          { duration: 1200, delay: out, easing: 'ease-out', fill: 'forwards' }));
      }

      // 2. The lotus blooms: one huge petal for each member opens behind the key, one after another, and the
      //    member's mark on the key lights in the same colour as its petal opens.
      // about twice the bow's height: big enough to frame the key, not so big it fills the page (Axel: the first cut was way too big)
      const L = Math.min(box.height * 0.62, Math.min(vw, vh) * 0.4);
      const petals = [];
      if (page) {
        // behind the key: the petals are hidden where the bow is, so the key stands in front of its lotus
        const frame = layer(face, 'frame');
        const frameD = frame && frame.getAttribute && frame.getAttribute('d');
        const back = svgEl('g', {}, page);
        if (frameD) {
          const id = randomId('mm-behind-');
          const mask = svgEl('mask', { id, maskUnits: 'userSpaceOnUse', x: -vw, y: -vh, width: vw * 3, height: vh * 3 }, svgEl('defs', {}, page));
          svgEl('rect', { x: -vw, y: -vh, width: vw * 3, height: vh * 3, fill: '#fff' }, mask);
          svgEl('path', { d: frameD, fill: '#000', transform: `translate(${box.left.toFixed(1)} ${box.top.toFixed(1)}) scale(${(box.width / 240).toFixed(4)} ${(box.height / 545).toFixed(4)})` }, mask);
          back.setAttribute('mask', `url(#${id})`);
        }
        MM_FAN.forEach((deg, i) => {
          const g = pin(svgEl('g', { opacity: 0 }, back));
          svgEl('path', { d: mmPetal(L), fill: MM_TEAM[i], 'fill-opacity': 0.62, stroke: MM_EDGE[i], 'stroke-width': 2.2, 'stroke-linejoin': 'round' }, g);
          svgEl('path', { d: `M0 ${-L * 0.1} Q${L * 0.03} ${-L * 0.5} 0 ${-L * 0.86}`, fill: 'none', stroke: MM_EDGE[i], 'stroke-width': 1.4, opacity: 0.8 }, g);
          petals.push(g);
          const t = MM.bloom + i * MM.petalGap;
          keep(g.animate([{ opacity: 0, transform: T(kx, ky, 0.08, deg, 0.05) }, { opacity: 1, transform: T(kx, ky, 0.55, deg, 0.7), offset: 0.45 }, { opacity: 1, transform: T(kx, ky, 1, deg, 1) }],
            { duration: MM.petalOpen, delay: t, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }));
        });
      }
      MM_FAN.forEach((_, i) => {
        const mark = marks[i];
        if (!mark) return;
        at(mark, +mark.getAttribute('cx') || 120, +mark.getAttribute('cy') || 186);
        keep(mark.animate([{ fill: MM_TEAM[i], stroke: MM_EDGE[i], transform: 'scale(1.6)' }, { fill: MM_TEAM[i], stroke: MM_EDGE[i], transform: 'scale(1)' }],
          { duration: 500, delay: MM.bloom + i * MM.petalGap + 150, easing: 'ease-out', fill: 'forwards' }));
      });

      // 3. The palm strike. A palm of light gathers on the lotus and draws back, the petals lean in, then it strikes
      //    out at the viewer and one ring in the five colours goes out across the page, taking the petals with it.
      const hit = MM.strike + MM.windup;
      keep(glow.animate([{ opacity: 0.35 }, { opacity: 1, offset: 0.7 }, { opacity: 1, fill: '#ffffff' }],
        { duration: MM.windup + 120, delay: MM.strike - 120, fill: 'forwards' }));
      keep(glow.animate([{ opacity: 1, fill: '#ffffff' }, { opacity: 0, fill: '#fff2cc' }], { duration: 900, delay: hit + 60, easing: 'ease-out', fill: 'forwards' }));
      keep(emblem.animate([{ transform: 'scale(1)' }, { transform: 'scale(0.92)', offset: 0.45 }, { transform: 'scale(1.2)', offset: 0.6 }, { transform: 'scale(1)' }],
        { duration: MM.windup + 500, delay: MM.strike, easing: 'ease-out' }));
      if (page) {
        const hand = box.width * 0.9 / 100;                          // the palm over the lotus, about the key's width
        const big = Math.max(vw, vh) * 1.3 / 100;                    // and out past the edges of the window
        const palm = pin(svgEl('g', { opacity: 0 }, page));
        mmPalm(palm, '#FFC885').setAttribute('transform', 'scale(1.16)');   // a gold aura round the white palm
        mmPalm(palm, '#fff8e6');
        keep(palm.animate([{ opacity: 0, transform: T(kx, ky, hand * 0.7) }, { opacity: 1, transform: T(kx, ky, hand * 0.6), offset: MM.windup / (MM.windup + MM.punch) },
          { opacity: 0.9, transform: T(kx, ky, big * 0.45), offset: (MM.windup + MM.punch * 0.5) / (MM.windup + MM.punch) }, { opacity: 0, transform: T(kx, ky, big) }],
          { duration: MM.windup + MM.punch, delay: MM.strike, easing: 'cubic-bezier(.5,0,.4,1)', fill: 'forwards' }));
        petals.forEach((g, i) => {
          const deg = MM_FAN[i];
          keep(g.animate([{ opacity: 1, transform: T(kx, ky, 1, deg, 1) }, { opacity: 1, transform: T(kx, ky, 0.92, deg * 0.9, 0.94), offset: 0.35 }, { opacity: 0, transform: T(kx, ky, 1.7, deg * 1.15, 1.5) }],
            { duration: MM.windup + 800, delay: MM.strike, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' }));
        });
        // the ring: five arcs, one in each colour, round a thin white line. Going round from the top: red, then the
        // right side of the fan (blue, pink), the left side coming back up (yellow, black).
        const ringG = pin(svgEl('g', { opacity: 0 }, page));
        const around = [0, 4, 1, 3, 2];                              // where each member's arc sits, in fifths of the ring
        MM_TEAM.forEach((c, i) => {
          const mid = -90 + around[i] * 72, a0 = (mid - 36) * Math.PI / 180, a1 = (mid + 36) * Math.PI / 180;
          svgEl('path', { d: `M${(Math.cos(a0) * 100).toFixed(2)} ${(Math.sin(a0) * 100).toFixed(2)} A100 100 0 0 1 ${(Math.cos(a1) * 100).toFixed(2)} ${(Math.sin(a1) * 100).toFixed(2)}`,
            fill: 'none', stroke: c, 'stroke-width': 8, 'vector-effect': 'non-scaling-stroke' }, ringG);
        });
        svgEl('circle', { r: 100, fill: 'none', stroke: '#ffffff', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke' }, ringG);
        const rs = reach / 100;
        keep(ringG.animate([{ opacity: 0, transform: T(kx, ky, rs * 0.02) }, { opacity: 1, transform: T(kx, ky, rs * 0.08), offset: 0.06 }, { opacity: 1, transform: T(kx, ky, rs * 0.7), offset: 0.7 }, { opacity: 0, transform: T(kx, ky, rs) }],
          { duration: MM.ring, delay: hit, easing: 'cubic-bezier(.15,.6,.3,1)', fill: 'forwards' }));
        const flash = at(svgEl('circle', { cx: MM_C[0], cy: MM_C[1], r: 60, fill: '#fffaf0', opacity: 0 }, overlay), ...MM_C);
        keep(flash.animate([{ opacity: 0.95, transform: 'scale(.15)' }, { opacity: 0, transform: 'scale(1.5)' }], { duration: 520, delay: hit, easing: 'ease-out', fill: 'forwards' }));
      }
      await Promise.all(anims.filter(a => a.playState !== 'idle').map(a => a.finished.catch(() => {})));
    } finally {
      [emblem, ...marks].forEach(n => n.getAnimations && n.getAnimations().forEach(a => a.cancel()));
      overlay.remove();
      if (page) page.remove();
    }
  }

  // Maskman flight (Axel, 2026-12-11: "Rides a petal" + "Brush stroke of aura" + "Flame of five colours" together).
  // A stroke of aura is painted from the bench to the robot like one sweep of a brush, its colour running through
  // the five members' colours along its length; the part rides it on a lotus petal, wrapped in a flame of aura that
  // shifts through the same five colours as it goes. The part flies the shared arc; the stroke is drawn on that arc,
  // a little ahead of it. path() hands no hops back: it only records the two ends so the trail can draw the arc.
  let mmEnds = null;
  function mmRecordEnds({ start, slot }) { mmEnds = { start, slot }; return []; }
  function mmMix(a, b, t) {
    const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }
  const MM_FLAME = ['#e5383b', '#4a4a5c', '#2f7fe0', '#f2c230', '#ff7ab8'];   // the black member's flame a little lighter, to read on the dark page
  function mmFlameAt(t) {                                                    // t 0-1 along the flight: red, black, blue, yellow, pink
    const x = Math.max(0, Math.min(1, t)) * 4, i = Math.min(3, Math.floor(x));
    return mmMix(MM_FLAME[i], MM_FLAME[i + 1], x - i);
  }
  function mmTrail({ overlay, pieces, stage, duration }) {
    const ends = mmEnds; mmEnds = null;
    const group = svgEl('g', { 'aria-hidden': 'true' });
    overlay.insertBefore(group, pieces[0] || null);
    const anims = [];
    let brush = null;
    if (ends) {
      // the same arc the part flies (robot/part-install.js): control point above the middle, raised by a third of the distance
      const { start: s, slot: e } = ends, x0 = s.x - e.x, y0 = s.y + 14 - e.y;
      const cx = e.x + x0 / 2, cy = e.y + Math.min(s.y - e.y, 0) - Math.max(50, Math.hypot(x0, y0) * 0.35);
      const d = `M${s.x.toFixed(1)} ${s.y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${e.x.toFixed(1)} ${(e.y - 6).toFixed(1)}`;
      const id = randomId('mm-stroke-');
      const grad = svgEl('linearGradient', { id, gradientUnits: 'userSpaceOnUse', x1: s.x, y1: s.y, x2: e.x, y2: e.y }, svgEl('defs', {}, group));
      MM_FLAME.forEach((c, i) => svgEl('stop', { offset: i / 4, 'stop-color': c }, grad));
      brush = svgEl('g', { fill: 'none', 'stroke-linecap': 'round' }, group);
      // a broad wash, the main stroke, and three bristle lines along it, each a little offset, like one sweep of a brush
      const lines = [[`url(#${id})`, 26, 0.28, 0, 0], [`url(#${id})`, 12, 0.85, 0, 0], ['#fff4dc', 2.5, 0.8, 0, 0], ['#fff4dc', 1.2, 0.55, 4, -3], [`url(#${id})`, 1.6, 0.9, -5, 4]];
      lines.forEach(([stroke, w, op, dx, dy], i) => {
        const p = svgEl('path', { d, stroke, 'stroke-width': w, opacity: op, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1,
          transform: `translate(${dx} ${dy})` }, brush);
        // painted ahead of the part: the whole stroke is down before the part is halfway
        anims.push(p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: duration * 0.42, delay: i * 40, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' }));
      });
    }
    // under each piece a lotus petal, cupped like a small boat; behind it the flame
    const riders = pieces.map(piece => {
      const g = svgEl('g', {}, group);
      const flame = svgEl('g', {}, g);
      const outer = svgEl('path', { 'stroke-width': 1.6, 'stroke-linejoin': 'round', 'fill-opacity': 0.55 }, flame);
      const core = svgEl('path', { fill: '#fff6e2', opacity: 0.5 }, flame);
      const petal = svgEl('path', { fill: '#f7cbd8', stroke: '#fff7f2', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, g);
      const vein = svgEl('path', { fill: 'none', stroke: '#c9708c', 'stroke-width': 1, opacity: 0.8 }, g);
      return { piece, g, outer, core, petal, vein, last: null };
    });
    // a still animation as the clock, so the colour keeps pace with the flight when the page slows animations down
    const clock = group.animate([{ opacity: 1 }, { opacity: 1 }], { duration });
    anims.push(clock);
    let raf = 0, alive = true;
    (function frame() {
      if (!alive) return;
      const ms = Number(clock.currentTime) || 0;
      const o = stage.getBoundingClientRect(), t = Math.min(1, ms / duration), col = mmFlameAt(t);
      riders.forEach((r, i) => {
        // a paired part flies as two copies of the whole part, each clipped to its own half (left, then right),
        // so the box is the whole pair's: the petal goes under the half that shows
        // (Axel, 2026-12-11: the right hand drifted off its flame) so the flame follows the hand's own centre,
        // mapped from the robot's units through the piece's current transform, not a share of the box
        const b = r.piece.getBoundingClientRect(), pair = riders.length === 2, units = r.piece.firstElementChild;
        const m = pair && units && units.getScreenCTM ? units.getScreenCTM() : null;
        let x, y, w;
        if (m) {
          const [hx, hy] = MM_HAND[i ? 1 : 0], sc = Math.hypot(m.a, m.b);
          x = m.a * hx + m.c * hy + m.e - o.left; y = m.b * hx + m.d * hy + m.f - o.top;
          w = Math.max(18, Math.min(64, 40 * sc));
        } else {
          const bw = pair ? b.width / 2 : b.width;
          x = b.left - o.left + (pair ? bw * (i ? 1.5 : 0.5) : bw / 2); y = b.top - o.top + b.height / 2;
          w = Math.max(18, Math.min(64, Math.max(bw, b.height)));
        }
        // the petal tilts with the way the part is going, and rocks a little like a leaf on the air
        let tilt = 0;
        if (r.last) tilt = Math.max(-25, Math.min(25, Math.atan2(y - r.last[1], x - r.last[0]) * 180 / Math.PI * (x < r.last[0] ? -1 : 1) * 0.35));
        r.last = [x, y];
        tilt += Math.sin(ms / 260) * 6;
        const pw = w * 0.75, ph = w * 0.32, py = w / 2 + 2;
        r.g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${tilt.toFixed(1)})`);
        r.petal.setAttribute('d', `M${-pw} ${py - ph * 0.6} Q${-pw * 0.55} ${py + ph} 0 ${py + ph} Q${pw * 0.55} ${py + ph} ${pw} ${py - ph * 0.6} Q${pw * 0.4} ${py + ph * 0.1} 0 ${py + ph * 0.25} Q${-pw * 0.4} ${py + ph * 0.1} ${-pw} ${py - ph * 0.6} Z`);
        r.vein.setAttribute('d', `M${-pw * 0.55} ${py + ph * 0.45} Q0 ${py + ph * 0.85} ${pw * 0.55} ${py + ph * 0.45}`);
        // the flame: one outline with three tongues, flickering, rising from the petal round the part
        // (Axel, 2026-12-11: the fire in the hands bigger) wide and tall enough to wrap the whole hand
        const f = 1 + Math.sin(ms / 90) * 0.08, fw = w * 0.8, top = -w * 1.35 * f;
        r.outer.setAttribute('d', `M${-fw} ${py} Q${-fw * 1.15} ${-w * 0.2} ${-fw * 0.6} ${top * 0.72} Q${-fw * 0.45} ${-w * 0.15} ${-fw * 0.15} ${top * 0.55} Q${-fw * 0.1} ${top * 0.8} 0 ${top} Q${fw * 0.1} ${top * 0.8} ${fw * 0.15} ${top * 0.55} Q${fw * 0.45} ${-w * 0.15} ${fw * 0.6} ${top * 0.72} Q${fw * 1.15} ${-w * 0.2} ${fw} ${py} Z`);
        r.outer.setAttribute('fill', col);
        r.outer.setAttribute('stroke', mmMix(col, '#ffffff', 0.55));
        r.core.setAttribute('d', `M${-fw * 0.45} ${py} Q${-fw * 0.5} ${-w * 0.1} 0 ${top * 0.6} Q${fw * 0.5} ${-w * 0.1} ${fw * 0.45} ${py} Z`);
      });
      raf = requestAnimationFrame(frame);
    })();
    return () => {
      alive = false; cancelAnimationFrame(raf); clock.cancel();
      // the part has landed: petal and flame go at once, the stroke fades from the bench end to the robot
      riders.forEach(r => r.g.remove());
      if (brush) brush.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease-out', fill: 'forwards' }).finished
        .then(() => group.remove(), () => group.remove());
      else group.remove();
    };
  }

  // Maskman landing (Axel, 2026-12-11: "Flame sinks in" + "Palm print of aura" + "Fist and palm salute", in that order).
  // The flame the hands flew in soaks into the metal one colour after another and leaves a faint aura edge that
  // breathes once; the hands push and press a palm print of light in the five colours into the air in front of them;
  // then the forearms come up and the hands meet in front of the chest, one closed in a fist and the other open over
  // it, held, before the arms go back down. Robot units throughout (the bay's 400 x 560 drawing).
  const MML = { sink: 0, sinkGap: 170, sinkMs: 700, edge: 900, push: 1800, print: 1950, raise: 3700, raiseMs: 1000, fold: 4200,
    meet: 4700, unfold: 6300, lower: 6500, lowerMs: 1000, end: 7700 };
  const MM_HAND = [[113, 318], [287, 318]];                 // centres of the two hands, screen-left then screen-right
  const MM_ELBOW = [[112, 230], [288, 230]];
  const MM_SALUTE = 112;                                     // degrees each forearm turns to bring the hands to the middle
  const MM_PALM = 'M-11 -2 Q-12 -14 -4 -16 L6 -16 Q12 -14 12 -4 L12 8 Q12 16 4 17 L-6 17 Q-12 15 -11 8 Z'
    + ' M-9 -14 L-9 -30 Q-7 -33 -5 -30 L-5 -15 M-3 -16 L-3 -35 Q-1 -38 1 -35 L1 -16 M3 -16 L3 -33 Q5 -36 7 -33 L7 -15 M8 -12 L9 -25 Q11 -28 13 -25 L12 -8'
    + ' M12 2 L19 -6 Q22 -8 23 -5 L14 9';                     // an open palm, fingers up, about 36 units high
  function mmPose(robot) {
    // copies of the arm frame and the hands, split at the elbow and down the middle, so the forearms can turn;
    // the real parts are hidden while the copies move and shown again at the end
    const arm = robot.querySelector('[data-part-number="7"]'), hand = robot.querySelector('[data-part-number="8"]');
    if (!arm || !hand || arm === hand) return null;
    const g = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, robot);
    const defs = svgEl('defs', {}, g), id = randomId('mm-pose-');
    const clip = (name, d) => { svgEl('path', { d }, svgEl('clipPath', { id: id + name, clipPathUnits: 'userSpaceOnUse' }, defs)); return `url(#${id + name})`; };
    const copy = (node, clipUrl, parent) => {
      const c = node.cloneNode(true);
      c.removeAttribute('id'); c.removeAttribute('data-part-number'); c.removeAttribute('data-part'); c.removeAttribute('style');
      return svgEl('g', { 'clip-path': clipUrl }, parent).appendChild(c), c;
    };
    const turn = (node, [x, y]) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = `${x}px ${y}px`; return node; };
    const sides = [0, 1].map(i => {
      const x0 = i ? 200 : -999, x1 = i ? 1399 : 200;
      copy(arm, clip('u' + i, `M${x0} -999 H${x1} V226 H${x0} Z`), g);
      const fore = turn(svgEl('g', {}, g), MM_ELBOW[i]);
      copy(arm, clip('f' + i, `M${x0} 226 H${x1} V1599 H${x0} Z`), fore);
      const handG = turn(svgEl('g', {}, fore), MM_HAND[i]);
      copy(hand, clip('p' + i, `M${x0} -999 H${x1} V314 H${x0} Z`), handG);
      const fingers = turn(svgEl('g', {}, handG), [MM_HAND[i][0], 314]);
      copy(hand, clip('k' + i, `M${x0} 314 H${x1} V1599 H${x0} Z`), fingers);
      return { fore, hand: handG, fingers };
    });
    arm.style.opacity = '0'; hand.style.opacity = '0';
    return { g, sides, done() { arm.style.opacity = ''; hand.style.opacity = ''; g.remove(); } };
  }
  function mmLanding({ robot }) {
    const L = MML, anims = [];
    const pose = mmPose(robot);
    const layer = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, robot);
    const at = (node, x, y) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = '0px 0px'; return node; };
    const T = (x, y, s = 1, sy = s) => `translate(${x}px, ${y}px) scale(${s}, ${sy})`;
    // The hangar answers as the hands lock in (Axel, 2026-12-11: "Floor ring lights up" + "Lotus on the back wall"):
    // drawn in the bay behind the robot (the robot's svg sits in the bay's own 400 x 560 box, so the units match)
    const bay = robot.parentNode && robot.parentNode.namespaceURI === robot.namespaceURI ? robot.parentNode : null;
    const back = bay ? svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }) : svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, robot);
    if (bay) bay.insertBefore(back, robot); else if (robot.firstChild !== back) robot.insertBefore(back, robot.firstChild);
    // a giant lotus of light opens on the back wall, one petal per member as in the click (red straight up, black and
    // blue either side, yellow and pink lowest), glows behind the robot, flares when the hands meet, and fades as the arms go down
    // big enough to reach past the shoulders and out to the trusses, so it reads around the robot and not only between its legs
    const MM_LOTUS = [[0, 330, 92], [-27, 305, 88], [27, 305, 88], [-54, 245, 82], [54, 245, 82]], LB = 384;
    // a soft disc of light behind the lotus, so the wall itself seems to glow
    const halo = at(svgEl('circle', { cx: 0, cy: 0, r: 190, fill: '#fff2cc' }, back), 200, 250);
    anims.push(halo.animate([{ transform: T(200, 250, 0.3), opacity: 0 }, { transform: T(200, 250, 1), opacity: 0.16, offset: 0.12 },
      { transform: T(200, 250, 1), opacity: 0.1, offset: (L.meet - 60) / L.end }, { transform: T(200, 250, 1.08), opacity: 0.22, offset: (L.meet + 200) / L.end },
      { transform: T(200, 250, 1), opacity: 0.1, offset: L.lower / L.end }, { transform: T(200, 250, 1), opacity: 0 }], { duration: L.end, easing: 'ease-in-out', fill: 'both' }));
    MM_FLAME.forEach((colour, k) => {
      const [ang, h, w] = MM_LOTUS[k], t0 = 120 + k * 150;
      const g = at(svgEl('g', {}, back), 200, LB);
      svgEl('path', { d: `M0 0 Q${-w} ${-h * 0.42} 0 ${-h} Q${w} ${-h * 0.42} 0 0 Z`, transform: `rotate(${ang})`,
        fill: colour === '#4a4a5c' ? '#6a6a80' : colour, 'fill-opacity': 0.42, stroke: mmMix(colour, '#ffffff', 0.5), 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, g);
      svgEl('path', { d: `M0 -12 Q${w * 0.18} ${-h * 0.5} 0 ${-h * 0.88}`, transform: `rotate(${ang})`, fill: 'none', stroke: '#fff4dc', 'stroke-width': 1.6, opacity: 0.6 }, g);
      const o = x => x / L.end;
      anims.push(g.animate([{ transform: T(200, LB, 0.2, 0.05), opacity: 0 }, { transform: T(200, LB, 0.2, 0.05), opacity: 0, offset: o(t0) },
        { transform: T(200, LB, 1.08), opacity: 0.95, offset: o(t0 + 520) }, { transform: T(200, LB, 1), opacity: 0.6, offset: o(t0 + 1100) },
        { transform: T(200, LB, 1), opacity: 0.6, offset: o(L.meet - 60) }, { transform: T(200, LB, 1.06), opacity: 0.95, offset: o(L.meet + 200) },
        { transform: T(200, LB, 1), opacity: 0.55, offset: o(L.meet + 900) }, { transform: T(200, LB, 1), opacity: 0.55, offset: o(L.lower) },
        { transform: T(200, LB, 1.03), opacity: 0 }], { duration: L.end, easing: 'ease-in-out', fill: 'both' }));
    });
    // the floor ring lights up in the five colours, one ring inside the next, and a ring of aura flame runs out across the floor
    MM_FLAME.forEach((colour, k) => {
      const rx = 104 + k * 9, ring = svgEl('ellipse', { cx: 200, cy: 532, rx, ry: rx * 0.13, fill: 'none',
        stroke: colour === '#4a4a5c' ? '#8a8aa0' : colour, 'stroke-width': 3.2 }, back);
      anims.push(ring.animate([{ opacity: 0 }, { opacity: 0, offset: k * 0.05 }, { opacity: 1, offset: k * 0.05 + 0.1 }, { opacity: 0.7, offset: 0.55 }, { opacity: 0 }],
        { duration: 2600, easing: 'ease-out', fill: 'both' }));
    });
    const pool = svgEl('ellipse', { cx: 200, cy: 532, rx: 150, ry: 24, fill: '#fff4dc' }, back);
    anims.push(pool.animate([{ opacity: 0 }, { opacity: 0.3, offset: 0.15 }, { opacity: 0 }], { duration: 1800, easing: 'ease-out', fill: 'both' }));
    for (let wave = 0; wave < 2; wave++) {
      const fire = at(svgEl('g', {}, back), 200, 532);
      for (let j = 0; j < 24; j++) {
        const a = j / 24 * Math.PI * 2, x = Math.cos(a) * 118, y = Math.sin(a) * 15, c = MM_FLAME[j % 5], h = 16 + (j % 3) * 5;
        svgEl('path', { d: `M${(x - 6).toFixed(1)} ${y.toFixed(1)} Q${(x - 5).toFixed(1)} ${(y - h * 0.6).toFixed(1)} ${x.toFixed(1)} ${(y - h).toFixed(1)} Q${(x + 5).toFixed(1)} ${(y - h * 0.6).toFixed(1)} ${(x + 6).toFixed(1)} ${y.toFixed(1)} Z`,
          fill: c === '#4a4a5c' ? '#6a6a80' : c, 'fill-opacity': 0.8, stroke: mmMix(c, '#ffffff', 0.55), 'stroke-width': 1 }, fire);
      }
      const d0 = 150 + wave * 650;
      anims.push(fire.animate([{ transform: T(200, 532, 0.85), opacity: 0 }, { transform: T(200, 532, 0.85), opacity: 0, offset: d0 / (d0 + 1700) },
        { transform: T(200, 532, 1.1), opacity: 1, offset: (d0 + 250) / (d0 + 1700) }, { transform: T(200, 532, 2.6, 2.2), opacity: 0 }],
        { duration: d0 + 1700, easing: 'cubic-bezier(.25,.6,.4,1)', fill: 'both' }));
    }
    // the ceiling lamps flare (Axel, 2026-12-11): a surge with a flicker as the hands lock in, a beam of light down
    // over the robot that dims, and a second flare when the hands meet in the salute
    [-100, 120, 280, 500].forEach((lx, n) => {
      const beam = svgEl('path', { d: `M${lx - 26} 31 L${lx + 26} 31 L${lx + 96} 490 L${lx - 96} 490 Z`, fill: '#ffe7b0' }, back);
      const bulb = svgEl('rect', { x: lx - 36, y: 17, width: 72, height: 19, rx: 7, fill: '#fff8e6' }, back);
      const o = x => x / L.end;
      const surge = [{ opacity: 0 }, { opacity: 0, offset: o(60 + n * 40) }, { opacity: 1, offset: o(140 + n * 40) }, { opacity: 0.35, offset: o(240 + n * 40) },
        { opacity: 1, offset: o(330 + n * 40) }, { opacity: 0.5, offset: o(1400) }, { opacity: 0.3, offset: o(L.meet - 80) }, { opacity: 1, offset: o(L.meet + 120) },
        { opacity: 0.3, offset: o(L.meet + 1100) }, { opacity: 0.3, offset: o(L.lower) }, { opacity: 0 }];
      anims.push(bulb.animate(surge, { duration: L.end, easing: 'ease-out', fill: 'both' }));
      anims.push(beam.animate(surge.map(k => Object.assign({}, k, { opacity: k.opacity * 0.26 })), { duration: L.end, easing: 'ease-out', fill: 'both' }));
    });
    MM_HAND.forEach(([hx, hy], i) => {
      const side = pose ? pose.sides[i] : null;
      const home = side ? side.hand : layer;
      // the flame soaks in: five tongues, one per member, each sinking into the hand after the one before
      MM_FLAME.forEach((colour, k) => {
        // (Axel, 2026-12-11: bigger, and the pink one on top was too small) all five nearly the same size, red a little the biggest
        const w = 26 - k, h = 66 - k * 3;
        const tongue = at(svgEl('path', { d: `M${-w} 0 Q${-w * 1.1} ${-h * 0.45} ${-w * 0.35} ${-h * 0.7} Q0 ${-h * 1.05} ${w * 0.35} ${-h * 0.7} Q${w * 1.1} ${-h * 0.45} ${w} 0 Q0 ${h * 0.18} ${-w} 0 Z`,
          fill: colour, stroke: mmMix(colour, '#ffffff', 0.55), 'stroke-width': 1, 'fill-opacity': 0.75 }, home), hx, hy + 10);
        const t0 = L.sink + k * L.sinkGap;
        // every tongue is on the hand as it lands (the flame it flew in), and waits its turn to sink
        const span = t0 + L.sinkMs, from = t0 / span;
        anims.push(tongue.animate([{ transform: T(hx, hy + 10, 1, 1), opacity: 0.95 }, { transform: T(hx, hy + 10, 1, 1), opacity: 0.95, offset: from },
          { transform: T(hx, hy + 12, 0.9, 0.55), opacity: 0.9, offset: from + (1 - from) * 0.5 }, { transform: T(hx, hy + 14, 0.6, 0.02), opacity: 0 }],
          { duration: span, easing: 'cubic-bezier(.5,0,.7,1)', fill: 'both' }));
        // where it soaks in, the metal takes the colour for a moment
        const ink = at(svgEl('rect', { x: -15, y: -18, width: 30, height: 36, rx: 6, fill: colour }, home), hx, hy);
        anims.push(ink.animate([{ transform: T(hx, hy), opacity: 0 }, { transform: T(hx, hy), opacity: 0.42, offset: 0.3 }, { transform: T(hx, hy), opacity: 0 }],
          { duration: 600, delay: t0 + L.sinkMs * 0.6, easing: 'ease-out', fill: 'both' }));
      });
      // the flame comes back for the salute (Axel, 2026-12-11: "keep the flame as he salutes"): five tongues fanned
      // round each hand, lit as the arms come up, flickering, flaring as the hands meet, gone as the arms go down.
      // The holder turns against the forearm, so the tongues keep pointing up while the arm swings.
      if (side) {
        const a = i ? MM_SALUTE : -MM_SALUTE, from = L.raise - 250, life = L.lower + L.lowerMs - from;
        const R = r => `translate(${hx}px, ${hy}px) rotate(${r}deg)`;
        // behind the hand, so the fist and the open palm still read in front of the fire
        const holder = at(svgEl('g', {}, home), hx, hy);
        home.insertBefore(holder, home.firstChild);
        const turn = L.raise - from, up = turn + L.raiseMs, down = L.lower - from;
        anims.push(holder.animate([{ transform: R(0) }, { transform: R(0), offset: turn / life }, { transform: R(-a), offset: up / life },
          { transform: R(-a), offset: down / life }, { transform: R(0) }],
          { duration: life, delay: from, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'both' }));
        [[0, 0, 100], [1, -22, 86], [2, 22, 86], [3, -42, 70], [4, 42, 70]].forEach(([k, ang, h]) => {
          const colour = MM_FLAME[k], w = 19;
          const tongue = at(svgEl('path', { d: `M${-w} 0 Q${-w * 1.1} ${-h * 0.45} ${-w * 0.35} ${-h * 0.7} Q0 ${-h * 1.05} ${w * 0.35} ${-h * 0.7} Q${w * 1.1} ${-h * 0.45} ${w} 0 Q0 ${h * 0.18} ${-w} 0 Z`,
            fill: colour, stroke: mmMix(colour, '#ffffff', 0.55), 'stroke-width': 1, 'fill-opacity': 0.7 }, holder), 0, 0);
          const Tk = (sx, sy) => `translate(0px, 6px) rotate(${ang}deg) translate(0px, 8px) scale(${sx.toFixed(2)}, ${sy.toFixed(2)})`;
          const frames = [], steps = Math.round(life / 110);
          for (let n = 0; n <= steps; n++) {
            const t = n / steps, ms = t * life + from;
            const env = ms < from + 450 ? (ms - from) / 450 : ms > L.lower ? Math.max(0, 1 - (ms - L.lower) / 600) : 1;
            const flare = Math.max(0, 1 - Math.abs(ms - (L.meet + 100)) / 500) * 0.35;
            const flick = 1 + Math.sin(n * 1.9 + k * 1.3) * 0.12;
            frames.push({ transform: Tk(Math.max(0.05, env * (1 + flare)), Math.max(0.05, env * (flick + flare))), opacity: Math.min(1, env * 0.95), offset: t });
          }
          anims.push(tongue.animate(frames, { duration: life, delay: from, easing: 'linear', fill: 'both' }));
        });
      }
      // the aura edge that stays: one breath, in, out, and it rests faint until the salute is over
      const edge = at(svgEl('rect', { x: -17, y: -20, width: 34, height: 40, rx: 9, fill: 'none', stroke: '#fff1d6', 'stroke-width': 1.6 }, home), hx, hy);
      const life = L.end - L.edge;
      anims.push(edge.animate([{ transform: T(hx, hy, 0.9), opacity: 0 }, { transform: T(hx, hy, 1.12), opacity: 0.9, offset: 700 / life },
        { transform: T(hx, hy, 1), opacity: 0.35, offset: 1500 / life }, { transform: T(hx, hy, 1), opacity: 0.35, offset: (L.lower - L.edge) / life },
        { transform: T(hx, hy, 1), opacity: 0 }], { duration: life, delay: L.edge, easing: 'ease-in-out', fill: 'both' }));
      // the push: the hand thrusts forward (it grows a little, seen from the front) and presses the print into the air
      if (side) anims.push(side.hand.animate([{ transform: 'scale(1)' }, { transform: 'scale(.92)', offset: 0.3 }, { transform: 'scale(1.22)', offset: 0.45 },
        { transform: 'scale(1.22)', offset: 0.7 }, { transform: 'scale(1)' }], { duration: 900, delay: L.push, easing: 'ease-in-out', fill: 'both' }));
      // the print: a palm of light, and five outlines of it in the members' colours going out from it
      const flat = at(svgEl('path', { d: MM_PALM, fill: '#fff4dc', 'fill-rule': 'nonzero' }, layer), hx, hy);
      anims.push(flat.animate([{ transform: T(hx, hy, 0.8), opacity: 0 }, { transform: T(hx, hy, 1.3), opacity: 0.7, offset: 0.15 }, { transform: T(hx, hy, 2.2), opacity: 0 }],
        { duration: 1300, delay: L.print, easing: 'ease-out', fill: 'both' }));
      MM_FLAME.forEach((colour, k) => {
        const ring = at(svgEl('path', { d: MM_PALM, fill: 'none', stroke: colour, 'stroke-width': 2.2, 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke' }, layer), hx, hy);
        anims.push(ring.animate([{ transform: T(hx, hy, 1), opacity: 0 }, { transform: T(hx, hy, 1.4 + k * 0.25), opacity: 0.95, offset: 0.2 },
          { transform: T(hx, hy, 3 + k * 0.7), opacity: 0 }], { duration: 1600, delay: L.print + k * 90, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' }));
      });
    });
    if (pose) {
      // the salute: the forearms come up and the hands meet in front of the chest; the screen-left hand closes
      // into a fist and the other stays open, laid over it (drawn on top), held, then the arms go back down
      pose.sides.forEach(({ fore, fingers }, i) => {
        const a = i ? MM_SALUTE : -MM_SALUTE, life = L.lower + L.lowerMs - L.raise;
        anims.push(fore.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${a}deg)`, offset: L.raiseMs / life },
          { transform: `rotate(${a}deg)`, offset: (L.lower - L.raise) / life }, { transform: 'rotate(0deg)' }],
          { duration: life, delay: L.raise, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'both' }));
        if (!i) anims.push(fingers.animate([{ transform: 'scale(1, 1)' }, { transform: 'scale(1, .3)', offset: 500 / (L.unfold + 300 - L.fold) },
          { transform: 'scale(1, .3)', offset: (L.unfold - L.fold) / (L.unfold + 300 - L.fold) }, { transform: 'scale(1, 1)' }],
          { duration: L.unfold + 300 - L.fold, delay: L.fold, easing: 'ease-in-out', fill: 'both' }));
      });
      // where they meet, a ring in the five colours, one after another, and a small light
      const mx = 200, my = 197;
      const glow = at(svgEl('circle', { r: 16, fill: '#fff4dc' }, layer), mx, my);
      anims.push(glow.animate([{ transform: T(mx, my, 0.3), opacity: 0 }, { transform: T(mx, my, 1), opacity: 0.75, offset: 0.25 }, { transform: T(mx, my, 1.6), opacity: 0 }],
        { duration: 900, delay: L.meet, easing: 'ease-out', fill: 'both' }));
      MM_FLAME.forEach((colour, k) => {
        const ring = at(svgEl('circle', { r: 20, fill: 'none', stroke: colour, 'stroke-width': 2.4, 'vector-effect': 'non-scaling-stroke' }, layer), mx, my);
        anims.push(ring.animate([{ transform: T(mx, my, 0.4), opacity: 0 }, { transform: T(mx, my, 1.2), opacity: 0.95, offset: 0.15 }, { transform: T(mx, my, 5 + k), opacity: 0 }],
          { duration: 1500, delay: L.meet + 80 + k * 110, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' }));
      });
    }
    return Promise.allSettled(anims.map(x => x.finished)).then(() => { layer.remove(); back.remove(); if (pose) pose.done(); });
  }

  // click: one long breath, the lotus blooms, the palm strike; flight: a petal on a brush stroke of aura, in a five-colour flame;
  // landing: the flame sinks in, a palm print of aura, the fist and palm salute (Axel's picks, 2026-12-11)
  themes.maskman = { charge: lotusClick, flight: { duration: 2600, path: mmRecordEnds, trail: mmTrail, land: mmLanding } };
})(typeof window !== 'undefined' ? window : globalThis);
