// Goggle-V (1982): the five apparatus, the ruins and the visor over the page, the relay through the apparatus, and
// the routine-finish landing with the monuments and the 10.0 board.
// Registers its theme in SentaiKeyTurnKit.themes; keys/key-turn.js plays it (see docs/DESIGN.md, "Part install").
(function (root) {
  'use strict';
  const { themes, svgEl, clamp, lerp, wait, randomId, qPt, bayBox, pageLayer } = root.SentaiKeyTurnKit;

  const GVF_RIDE = 13000;   // Goggle-V's relay through the five apparatus, ms (used by the theme at the end of this file)

  // ---------------------------------------------------------------------------------------------------------------
  // Goggle-V upgrade (Axel's picks, 2026-12-12; final after this). The old key was built on one ribbon, which is only
  // the pink's apparatus, so the whole team now runs through it: each member's apparatus (rope, clubs, hoop, ball,
  // ribbon), gem (ruby, emerald, sapphire, opal, diamond) and ancient civilisation (Atlantis, Angkor, Egypt, Mu, the
  // Maya and Inca). Click: "Five apparatus", "Ruins on the horizon" and "Visor over the page". Flight: "Launch bay",
  // "Team relay" and "Gem trail". Landing: "Monuments on the back wall" and "Routine finish".
  const GOGGLE_COLOURS = ['#e5383b', '#53535f', '#2f7fe0', '#f2c230', '#ff7ab8'];
  const GV_TEAM = [
    { colour: '#e5383b', glow: '#ff6a6c', app: 'rope', civ: 'atlantis', gem: '#e3134f' },
    { colour: '#53535f', glow: '#c6cad8', app: 'clubs', civ: 'angkor', gem: '#1fae63' },
    { colour: '#2f7fe0', glow: '#62adff', app: 'hoop', civ: 'egypt', gem: '#3b7bff' },
    { colour: '#f2c230', glow: '#ffd94f', app: 'ball', civ: 'mu', gem: '#f1e6ff' },
    { colour: '#ff7ab8', glow: '#ffa3cf', app: 'ribbon', civ: 'maya', gem: '#e9fbff' },
  ];
  const GV_AQUA = '#8fe2e0';

  // One member's apparatus, centred on 0 0, about 2s across.
  function gvApparatus(kind, parent, s, m) {
    const g = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, parent);
    const n = v => (v * s).toFixed(1);
    if (kind === 'rope') {
      svgEl('path', { d: `M${n(-1)} 0 C${n(-0.5)} ${n(-0.95)} ${n(0.5)} ${n(0.95)} ${n(1)} 0`, stroke: m.glow, 'stroke-width': n(0.16) }, g);
      for (const x of [-1, 1]) svgEl('rect', { x: n(x - 0.08), y: n(-0.3), width: n(0.16), height: n(0.6), rx: n(0.06), fill: '#f4f4f4', stroke: m.colour, 'stroke-width': n(0.05) }, g);
    } else if (kind === 'clubs') {
      const club = `M${n(-0.1)} ${n(-1)} H${n(0.1)} L${n(0.07)} ${n(-0.2)} Q${n(0.32)} ${n(0.1)} ${n(0.27)} ${n(0.5)} Q${n(0.22)} ${n(0.95)} 0 ${n(0.95)}`
        + ` Q${n(-0.22)} ${n(0.95)} ${n(-0.27)} ${n(0.5)} Q${n(-0.32)} ${n(0.1)} ${n(-0.07)} ${n(-0.2)} Z`;
      for (const a of [-24, 24]) svgEl('path', { d: club, fill: m.colour, stroke: m.glow, 'stroke-width': n(0.07), transform: `rotate(${a})` }, g);
    } else if (kind === 'hoop') {
      svgEl('circle', { r: n(0.95), stroke: m.glow, 'stroke-width': n(0.17) }, g);
      svgEl('circle', { r: n(0.95), stroke: '#ffffff', 'stroke-width': n(0.05), 'stroke-dasharray': `${n(0.3)} ${n(0.5)}`, opacity: 0.8 }, g);
    } else if (kind === 'ball') {
      svgEl('circle', { r: n(0.72), fill: m.colour, stroke: m.glow, 'stroke-width': n(0.06) }, g);
      svgEl('circle', { cx: n(-0.24), cy: n(-0.26), r: n(0.22), fill: '#fff7cf', opacity: 0.75 }, g);
    } else {
      svgEl('path', { d: `M${n(-0.25)} ${n(0.95)} L${n(0.15)} ${n(-0.1)}`, stroke: '#f5f5f5', 'stroke-width': n(0.1) }, g);
      svgEl('path', { d: `M${n(0.15)} ${n(-0.1)} C${n(1)} ${n(-0.7)} ${n(1.05)} ${n(0.4)} ${n(0.2)} ${n(0.3)} S${n(-0.8)} ${n(-0.5)} ${n(-1)} ${n(0.15)}`,
        stroke: m.glow, 'stroke-width': n(0.16) }, g);
    }
    return g;
  }

  // One civilisation's monument as a silhouette standing on base, h tall, centred on x.
  function gvMonument(civ, x, base, h) {
    const f = v => v.toFixed(1);
    const rect = (x0, y0, w, hh) => `M${f(x0)} ${f(y0)} H${f(x0 + w)} V${f(y0 + hh)} H${f(x0)} Z `;
    let d = '';
    if (civ === 'atlantis') {
      // a temple: steps, four columns, a beam and a pediment
      const w = h * 0.95;
      d += rect(x - w / 2, base - h * 0.08, w, h * 0.08) + rect(x - w * 0.44, base - h * 0.15, w * 0.88, h * 0.07);
      for (let i = 0; i < 4; i++) d += rect(x - w * 0.36 + i * w * 0.24 - w * 0.045, base - h * 0.64, w * 0.09, h * 0.49);
      d += rect(x - w * 0.44, base - h * 0.74, w * 0.88, h * 0.1);
      d += `M${f(x - w * 0.47)} ${f(base - h * 0.74)} L${f(x)} ${f(base - h)} L${f(x + w * 0.47)} ${f(base - h * 0.74)} Z`;
    } else if (civ === 'angkor') {
      // three lotus-bud towers on a gallery
      const bud = (cx, top, w) => `M${f(cx - w)} ${f(base - h * 0.28)} Q${f(cx - w * 1.15)} ${f(top + (base - h * 0.28 - top) * 0.35)} ${f(cx)} ${f(top)}`
        + ` Q${f(cx + w * 1.15)} ${f(top + (base - h * 0.28 - top) * 0.35)} ${f(cx + w)} ${f(base - h * 0.28)} Z `;
      d += rect(x - h * 0.55, base - h * 0.28, h * 1.1, h * 0.28) + rect(x - h * 0.62, base - h * 0.08, h * 1.24, h * 0.08);
      d += bud(x, base - h, h * 0.15) + bud(x - h * 0.34, base - h * 0.72, h * 0.11) + bud(x + h * 0.34, base - h * 0.72, h * 0.11);
    } else if (civ === 'egypt') {
      // a great pyramid and a smaller one
      d += `M${f(x - h * 0.62)} ${f(base)} L${f(x - h * 0.05)} ${f(base - h)} L${f(x + h * 0.52)} ${f(base)} Z `;
      d += `M${f(x + h * 0.22)} ${f(base)} L${f(x + h * 0.5)} ${f(base - h * 0.48)} L${f(x + h * 0.78)} ${f(base)} Z`;
    } else if (civ === 'mu') {
      // standing stones: a trilithon between two leaning stones
      d += rect(x - h * 0.3, base - h * 0.78, h * 0.15, h * 0.78) + rect(x + h * 0.15, base - h * 0.78, h * 0.15, h * 0.78);
      d += rect(x - h * 0.38, base - h * 0.92, h * 0.76, h * 0.14);
      d += `M${f(x - h * 0.66)} ${f(base)} L${f(x - h * 0.6)} ${f(base - h * 0.5)} L${f(x - h * 0.48)} ${f(base - h * 0.52)} L${f(x - h * 0.47)} ${f(base)} Z `;
      d += `M${f(x + h * 0.47)} ${f(base)} L${f(x + h * 0.5)} ${f(base - h * 0.58)} L${f(x + h * 0.62)} ${f(base - h * 0.55)} L${f(x + h * 0.68)} ${f(base)} Z`;
    } else {
      // a stepped pyramid with a temple on top
      for (let i = 0; i < 5; i++) { const w = h * (1.1 - i * 0.17); d += rect(x - w / 2, base - h * 0.15 * (i + 1), w, h * 0.15); }
      d += rect(x - h * 0.14, base - h, h * 0.28, h * 0.25);
    }
    return d;
  }
  // a small faceted gem (a hexagon cut into facets), centred on 0 0
  function gvGem(parent, r, colour) {
    const g = svgEl('g', {}, parent);
    const pts = Array.from({ length: 6 }, (_, k) => [Math.cos(k * Math.PI / 3 + Math.PI / 6) * r, Math.sin(k * Math.PI / 3 + Math.PI / 6) * r * 1.2]);
    svgEl('path', { d: 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + ' Z', fill: colour, stroke: '#ffffff', 'stroke-width': Math.max(0.6, r * 0.12).toFixed(2) }, g);
    svgEl('path', { d: `M${pts[3][0].toFixed(1)} ${pts[3][1].toFixed(1)} L0 ${(-r * 0.2).toFixed(1)} L${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)} M0 ${(-r * 0.2).toFixed(1)} L0 ${(r * 1.2).toFixed(1)}`,
      fill: 'none', stroke: '#ffffff', 'stroke-width': Math.max(0.4, r * 0.08).toFixed(2), opacity: 0.7 }, g);
    return g;
  }

  // Goggle-V's click (Axel's picks, 2026-12-12: "Five apparatus", "Ruins on the horizon" and "Visor over the page").
  // The page dims and five monuments rise along a horizon at the foot of the window, one per member's civilisation,
  // each drawing a rim of light in its member's colour with its gem on top. Then each member's apparatus is tossed from
  // its monument onto the key in a flowing, overlapping routine (the rope whips, the clubs spin, the hoop turns, the
  // ball bounces once on the horizon, the ribbon spirals) and lights its mark. The whole window goes into the goggles:
  // an aqua visor with scanlines, two lens rims as big as the page, a scan line, and targeting brackets that close in
  // from the corners of the window onto the key and lock. The goggles latch onto the key, the visor lifts and the
  // ruins sink. Screen pixels on a layer over the page; a soft hole keeps the key clear.
  const GVK = { rise: 1300, tossAt: 1600, toss: 1350, gap: 360, visor: 1000, lock: 900, out: 1000 };
  async function gvClick({ rotor, face, layer }) {
    const overlay = svgEl('svg', { viewBox: '0 0 240 545', 'aria-hidden': 'true' }, rotor);
    overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    const page = pageLayer();
    const anims = [], keep = a => (anims.push(a), a);
    const box = rotor.getBoundingClientRect();
    const keyPx = (x, y) => [box.left + box.width * x / 240, box.top + box.height * y / 545];
    const marks = [...layer(face, 'marks').children];
    const T = GVK, tVisor = T.tossAt + 4 * T.gap + T.toss + 200;
    try {
      const ruins = page ? gvRuins(page, box, keep) : null;
      GV_TEAM.forEach((m, i) => gvToss(page, overlay, marks[i], m, i, ruins, box, keyPx, keep, T.tossAt + i * T.gap));
      await wait(tVisor);
      const visor = page ? gvPageVisor(page, box, keep) : null;
      await wait(T.visor + T.lock);
      await gvKeyGoggles(overlay, face, marks, keep);
      if (visor) visor.lift();
      if (ruins) ruins.sink();
      await wait(T.out);
      await Promise.allSettled(anims.map(a => a.finished));
    } finally {
      overlay.remove();
      if (page) page.remove();
    }
  }

  // The ruins: a dusk veil, a horizon at the foot of the window and five monuments rising out of it.
  function gvRuins(page, box, keep) {
    const vw = innerWidth, vh = innerHeight, uid = randomId('gvr-'), T = GVK;
    const defs = svgEl('defs', {}, page);
    const holeG = svgEl('radialGradient', { id: uid + '-hole' }, defs);
    [[0, 1], [0.62, 1], [1, 0]].forEach(([o, a]) => svgEl('stop', { offset: o, 'stop-color': '#000', 'stop-opacity': a }, holeG));
    const hole = svgEl('mask', { id: uid + '-mask', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: vw, height: vh }, defs);
    svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: '#fff' }, hole);
    svgEl('circle', { cx: box.left + box.width / 2, cy: box.top + box.height * 130 / 545, r: box.width * 0.66, fill: `url(#${uid}-hole)` }, hole);
    const sky = svgEl('linearGradient', { id: uid + '-sky', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    [[0, '#04060f', 0.5], [0.7, '#0c1838', 0.75], [1, '#25406e', 0.9]].forEach(([o, c, a]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, sky));
    const clip = svgEl('clipPath', { id: uid + '-clip', clipPathUnits: 'userSpaceOnUse' }, defs);
    const hy = Math.round(vh * 0.9);
    svgEl('rect', { x: -50, y: -50, width: vw + 100, height: hy + 50 }, clip);
    const scene = svgEl('g', { mask: `url(#${uid}-mask)` }, page);
    const veil = svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: `url(#${uid}-sky)`, opacity: 0 }, scene);
    keep(veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-out', fill: 'both' }));
    const ground = svgEl('rect', { x: 0, y: hy, width: vw, height: vh - hy, fill: '#03040a', opacity: 0 }, scene);
    keep(ground.animate([{ opacity: 0 }, { opacity: 0.92 }], { duration: 700, easing: 'ease-out', fill: 'both' }));
    const line = svgEl('line', { x1: 0, y1: hy, x2: vw, y2: hy, stroke: GV_AQUA, 'stroke-width': 1.6 }, scene);
    line.style.transformBox = 'fill-box'; line.style.transformOrigin = 'center';
    keep(line.animate([{ opacity: 0, transform: 'scaleX(0)' }, { opacity: 1, transform: 'scaleX(1)' }], { delay: 150, duration: 700, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'both' }));
    const H = clamp(Math.min(vw * 0.15, vh * 0.2), 46, 150);
    const heights = [0.95, 1.05, 1.15, 0.9, 1.05], delays = [380, 120, 0, 250, 470];
    const mons = GV_TEAM.map((m, i) => {
      const x = vw * (0.1 + i * 0.2), h = H * heights[i], d = gvMonument(m.civ, x, hy, h);
      const g = svgEl('g', {}, svgEl('g', { 'clip-path': `url(#${uid}-clip)` }, scene));
      svgEl('path', { d, fill: '#0a0e1d' }, g);
      const halo = svgEl('path', { d, fill: 'none', stroke: m.glow, 'stroke-width': 6, opacity: 0, 'stroke-linejoin': 'round' }, g);
      halo.style.filter = 'blur(5px)';
      const rim = svgEl('path', { d, fill: 'none', stroke: m.glow, 'stroke-width': 1.8, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1, 'stroke-linejoin': 'round' }, g);
      const t = delays[i];
      keep(g.animate([{ transform: `translateY(${(h + 12).toFixed(0)}px)` }, { transform: 'translateY(0px)' }], { delay: t, duration: T.rise, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'both' }));
      keep(rim.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { delay: t + T.rise * 0.55, duration: 800, easing: 'ease-in-out', fill: 'both' }));
      keep(halo.animate([{ opacity: 0 }, { opacity: 0.55 }], { delay: t + T.rise * 0.7, duration: 600, fill: 'both' }));
      const gw = svgEl('g', { transform: `translate(${x.toFixed(1)} ${(hy - h - 9).toFixed(1)})` }, scene);
      const gem = gvGem(gw, clamp(H * 0.06, 3.5, 8), m.gem);
      gem.style.transformBox = 'fill-box'; gem.style.transformOrigin = 'center';
      keep(gem.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.5)', offset: 0.5 }, { opacity: 1, transform: 'scale(1)' }],
        { delay: t + T.rise, duration: 420, easing: 'ease-out', fill: 'both' }));
      return { x, top: hy - h, h, g, gw };
    });
    return {
      hy, mons,
      sink() {
        mons.forEach((mo, i) => {
          keep(mo.g.animate([{ transform: 'translateY(0px)' }, { transform: `translateY(${(mo.h + 12).toFixed(0)}px)` }], { delay: i * 60, duration: 800, easing: 'ease-in', fill: 'forwards' }));
          keep(mo.gw.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }));
        });
        keep(scene.animate([{ opacity: 1 }, { opacity: 0 }], { delay: 300, duration: 700, easing: 'ease-in-out', fill: 'forwards' }));
      },
    };
  }

  // One member's toss: the apparatus flies from its monument to its mark on the key and lights it.
  function gvToss(page, overlay, mark, m, i, ruins, box, keyPx, keep, t0) {
    const T = GVK;
    if (mark) {
      const lamp = mark.cloneNode(false);
      lamp.setAttribute('fill', m.glow); lamp.setAttribute('stroke', '#ffffff');
      lamp.removeAttribute('style');
      overlay.append(lamp);
      keep(lamp.animate([{ opacity: 0 }, { opacity: 1 }], { delay: t0 + T.toss * 0.97, duration: 120, fill: 'both' }));
    }
    if (!page) return;
    const vw = innerWidth, vh = innerHeight;
    const mx = mark && mark.cx ? mark.cx.baseVal.value : 76 + 22 * i;
    const [tx, ty] = keyPx(mx, 180);
    const from = ruins ? { x: ruins.mons[i].x, y: ruins.mons[i].top - 14 } : { x: vw * (0.1 + i * 0.2), y: vh + 30 };
    const s = clamp(Math.min(vw, vh) * 0.034, 11, 28);
    const peak = Math.max(s * 2 + 12, Math.min(from.y, ty) - clamp(vh * 0.24, 70, 240));
    const quad = (a, b, py) => { const cy = 2 * py - (a.y + b.y) / 2, cx = (a.x + b.x) / 2; return u => qPt(a, { x: cx, y: cy }, b, u); };
    let pos;
    if (m.app === 'ball' && ruins) {
      // the ball bounces once on the horizon on its way
      const bounce = { x: from.x + (tx - from.x) * 0.45, y: ruins.hy - s * 0.7 };
      const a = quad(from, bounce, Math.min(from.y, bounce.y) - vh * 0.08), b = quad(bounce, { x: tx, y: ty }, peak);
      pos = u => u < 0.42 ? a(u / 0.42) : b((u - 0.42) / 0.58);
    } else pos = quad(from, { x: tx, y: ty }, peak);
    const spin = { rope: 540, clubs: 900, hoop: 360, ball: 420, ribbon: 720 }[m.app];
    const N = 36, frames = [], trailPts = [];
    for (let k = 0; k <= N; k++) {
      const u = k / N, p = pos(u);
      trailPts.push(p);
      const shrink = u > 0.88 ? 1 - (u - 0.88) / 0.12 * 0.8 : 1;
      let sx = shrink, sy = shrink;
      if (m.app === 'rope') sy *= Math.cos(u * Math.PI * 7);
      if (m.app === 'hoop') sx *= 0.2 + 0.8 * Math.abs(Math.cos(u * Math.PI * 4));
      if (m.app === 'ball' && u > 0.39 && u < 0.45) { sx *= 1.25; sy *= 0.7; }
      frames.push({ transform: `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) rotate(${(u * spin).toFixed(0)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`,
        opacity: u < 0.05 ? u / 0.05 : u > 0.9 ? Math.max(0, 1 - (u - 0.9) / 0.1) : 1, offset: u });
    }
    frames[0].opacity = 0;
    const trail = svgEl('path', { d: 'M' + trailPts.map(p => p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join(' L'), fill: 'none', stroke: m.glow,
      'stroke-width': (s * 0.22).toFixed(1), 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '0.22 2', 'stroke-dashoffset': 0.22, opacity: 0 }, page);
    keep(trail.animate([{ strokeDashoffset: 0.22, opacity: 0 }, { strokeDashoffset: 0.17, opacity: 0.8, offset: 0.05 }, { strokeDashoffset: -0.6, opacity: 0.8, offset: 0.82 },
      { strokeDashoffset: -0.78, opacity: 0 }], { delay: t0, duration: T.toss, easing: 'linear', fill: 'both' }));
    const g = svgEl('g', {}, page);
    gvApparatus(m.app, g, s, m);
    keep(g.animate(frames, { delay: t0, duration: T.toss, easing: 'linear', fill: 'both' }));
    const ring = svgEl('circle', { cx: tx, cy: ty, r: s * 0.6, fill: 'none', stroke: m.glow, 'stroke-width': 2.5 }, page);
    ring.style.transformBox = 'fill-box'; ring.style.transformOrigin = 'center';
    keep(ring.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(.6)', offset: 0.1 }, { opacity: 0, transform: 'scale(2.8)' }],
      { delay: t0 + T.toss * 0.96, duration: 460, easing: 'ease-out', fill: 'both' }));
  }

  // The visor over the page: an aqua tint and scanlines, two lens rims as big as the window, a scan line down the
  // page, ruler ticks on the edges, and brackets that close in from the window's corners onto the key and lock.
  function gvPageVisor(page, box, keep) {
    const vw = innerWidth, vh = innerHeight, uid = randomId('gvv-'), T = GVK;
    const defs = svgEl('defs', {}, page);
    const pat = svgEl('pattern', { id: uid + '-scan', width: 4, height: 4, patternUnits: 'userSpaceOnUse' }, defs);
    svgEl('rect', { x: 0, y: 0, width: 4, height: 1, fill: '#c9fbf8' }, pat);
    const sweepG = svgEl('linearGradient', { id: uid + '-sweep', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    [[0, 0], [0.75, 0.45], [0.95, 1], [1, 0]].forEach(([o, a]) => svgEl('stop', { offset: o, 'stop-color': GV_AQUA, 'stop-opacity': a }, sweepG));
    const hole = svgEl('radialGradient', { id: uid + '-hole' }, defs);
    [[0, 1], [0.6, 1], [1, 0]].forEach(([o, a]) => svgEl('stop', { offset: o, 'stop-color': '#000', 'stop-opacity': a }, hole));
    const mask = svgEl('mask', { id: uid + '-mask', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: vw, height: vh }, defs);
    svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: '#fff' }, mask);
    svgEl('circle', { cx: box.left + box.width / 2, cy: box.top + box.height * 120 / 545, r: box.width * 0.62, fill: `url(#${uid}-hole)` }, mask);
    const g = svgEl('g', {}, page), tinted = svgEl('g', { mask: `url(#${uid}-mask)` }, g);
    const fadeIn = (node, delay, dur, to) => keep(node.animate([{ opacity: 0 }, { opacity: to }], { delay, duration: dur, easing: 'ease-out', fill: 'both' }));
    fadeIn(svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: GV_AQUA, opacity: 0 }, tinted), 0, 400, 0.12);
    fadeIn(svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: `url(#${uid}-scan)`, opacity: 0 }, tinted), 100, 400, 0.22);
    let ticks = '';
    for (let y = 12; y < vh; y += 24) { const l = (y / 24) % 4 < 1 ? 14 : 7; ticks += `M0 ${y} H${l} M${vw} ${y} H${vw - l} `; }
    for (let x = 12; x < vw; x += 24) { const l = (x / 24) % 4 < 1 ? 14 : 7; ticks += `M${x} 0 V${l} M${x} ${vh} V${vh - l} `; }
    fadeIn(svgEl('path', { d: ticks, stroke: '#c9fbf8', 'stroke-width': 1.2, fill: 'none', opacity: 0 }, g), 250, 400, 0.75);
    // the two lens rims, stretched to the window
    const lenses = 'M50 66 L112 110 Q108 136 90 137 L57 129 Q43 125 40 110 L35 79 Z M190 66 L128 110 Q132 136 150 137 L183 129 Q197 125 200 110 L205 79 Z';
    const sx = vw * 0.98 / 170, sy = vh * 0.92 / 71;
    const lensWrap = svgEl('g', {}, g);
    lensWrap.style.transformBox = 'view-box'; lensWrap.style.transformOrigin = `${vw / 2}px ${vh / 2}px`;
    const lensG = svgEl('g', { transform: `translate(${(vw / 2 - 120 * sx).toFixed(1)} ${(vh / 2 - 101.5 * sy).toFixed(1)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)})` }, lensWrap);
    const glow = svgEl('path', { d: lenses, fill: 'none', stroke: GV_AQUA, 'stroke-width': 14, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, lensG);
    glow.style.filter = 'blur(6px)';
    const rim = svgEl('path', { d: lenses, fill: 'none', stroke: '#d6fffc', 'stroke-width': 4, 'vector-effect': 'non-scaling-stroke', pathLength: 1,
      'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, lensG);
    keep(rim.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { delay: 120, duration: 750, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'both' }));
    fadeIn(glow, 500, 400, 0.45);
    // the scan line runs down the page
    const band = svgEl('rect', { x: 0, y: -70, width: vw, height: 70, fill: `url(#${uid}-sweep)`, opacity: 0 }, g);
    keep(band.animate([{ opacity: 0, transform: 'translateY(0px)' }, { opacity: 1, transform: `translateY(${(vh * 0.1).toFixed(0)}px)`, offset: 0.1 },
      { opacity: 1, transform: `translateY(${(vh + 70).toFixed(0)}px)` }], { delay: 350, duration: 900, easing: 'ease-in-out', fill: 'both' }));
    // the brackets: from the window's corners onto the key's bow
    const k0 = { x: box.left - 8, y: box.top + box.height * 6 / 545 - 8 }, k1 = { x: box.left + box.width + 8, y: box.top + box.height * 258 / 545 + 8 };
    const L = clamp(box.width * 0.18, 10, 26);
    const lock = svgEl('g', {}, g);
    [[0, 0, k0.x, k0.y, 1, 1], [vw, 0, k1.x, k0.y, -1, 1], [vw, vh, k1.x, k1.y, -1, -1], [0, vh, k0.x, k1.y, 1, -1]].forEach(([fx, fy, tx2, ty2, dx, dy]) => {
      const b = svgEl('path', { d: `M0 ${dy * L} V0 H${dx * L}`, stroke: GV_AQUA, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'square' }, lock);
      keep(b.animate([{ opacity: 0, transform: `translate(${fx}px, ${fy}px)` }, { opacity: 1, transform: `translate(${fx}px, ${fy}px)`, offset: 0.12 },
        { opacity: 1, transform: `translate(${tx2.toFixed(1)}px, ${ty2.toFixed(1)}px)` }], { delay: 450, duration: 850, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' }));
    });
    const [cx, cy] = [box.left + box.width / 2, box.top + box.height * 120 / 545], cr = clamp(box.width * 0.2, 12, 34);
    const cross = svgEl('g', {}, lock);
    svgEl('circle', { cx, cy, r: cr, stroke: GV_AQUA, 'stroke-width': 2, fill: 'none' }, cross);
    svgEl('path', { d: `M${cx - cr * 1.6} ${cy} H${cx - cr * 0.5} M${cx + cr * 0.5} ${cy} H${cx + cr * 1.6} M${cx} ${cy - cr * 1.6} V${cy - cr * 0.5} M${cx} ${cy + cr * 0.5} V${cy + cr * 1.6}`,
      stroke: GV_AQUA, 'stroke-width': 2, fill: 'none' }, cross);
    cross.style.transformBox = 'fill-box'; cross.style.transformOrigin = 'center';
    keep(cross.animate([{ opacity: 0, transform: 'scale(2.4) rotate(-90deg)' }, { opacity: 1, transform: 'scale(1) rotate(0deg)' }], { delay: T.visor - 100, duration: 500, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' }));
    // lock: the brackets and the cross blink white
    keep(lock.animate([{ opacity: 1 }, { opacity: 0.2, offset: 0.2 }, { opacity: 1, offset: 0.4 }, { opacity: 0.2, offset: 0.6 }, { opacity: 1 }],
      { delay: T.visor + 350, duration: 500, fill: 'none' }));
    return {
      lift() {
        keep(lensWrap.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }], { duration: 700, easing: 'ease-in', fill: 'forwards' }));
        keep(g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease-in', fill: 'forwards' }));
      },
    };
  }

  // The goggles latch onto the key: a line rises from each lit mark, the five colours trace the lens rims and pull
  // together into the gold frame, the aqua lenses lock in with a click, a reflection sweeps across them, both lenses
  // throw long aqua beams past the rim and the visor shape echoes outward.
  function gvKeyGoggles(overlay, face, marks, keep) {
    const lenses = 'M50 66 L112 110 Q108 136 90 137 L57 129 Q43 125 40 110 L35 79 Z M190 66 L128 110 Q132 136 150 137 L183 129 Q197 125 200 110 L205 79 Z';
    const visor = 'M60 72 C74 82 81 88 90 95 C101 104 111 112 120 118 C127 113 135 107 143 101 C148 97 153 92 158 88 C163 84 168 80 171 78 C174 76 177 74 179 73';
    const local = [];
    const add = a => (local.push(a), keep(a));
    const RISE = 280, TRACE = 520, LATCH = RISE + TRACE, HOLD = 1000;
    GV_TEAM.forEach((m, i) => {
      const x = marks[i] && marks[i].cx ? marks[i].cx.baseVal.value : 76 + 22 * i;
      const up = svgEl('path', { d: `M${x} 174 L${x} 136`, stroke: m.glow, 'stroke-width': 3, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, overlay);
      add(up.animate([{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: 0.5 }, { strokeDashoffset: -1, opacity: 0 }], { duration: RISE * 1.6, easing: 'ease-in-out', fill: 'forwards' }));
      const tracer = svgEl('path', { d: lenses, fill: 'none', stroke: m.glow, 'stroke-width': 4, 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, overlay);
      const off = `translate(${(i - 2) * 2}px, ${(i - 2) * 3}px)`;
      tracer.style.transform = off;
      add(tracer.animate([{ strokeDashoffset: 1, transform: off, stroke: m.glow }, { strokeDashoffset: 0, transform: off, stroke: m.glow, offset: 0.78 },
        { strokeDashoffset: 0, transform: 'translate(0px, 0px)', stroke: '#ffe292' }], { delay: RISE, duration: TRACE, easing: 'cubic-bezier(.4,0,.4,1)', fill: 'both' }));
      add(tracer.animate([{ opacity: 1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { delay: LATCH, duration: HOLD, fill: 'forwards' }));
    });
    const brow = svgEl('path', { d: visor, fill: 'none', stroke: '#ffd05b', 'stroke-width': 9, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, overlay);
    add(brow.animate([{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: 0.25 }, { strokeDashoffset: 0, opacity: 1, offset: 0.85 }, { strokeDashoffset: 0, opacity: 0 }],
      { delay: LATCH - 200, duration: HOLD + 200, easing: 'ease-out', fill: 'both' }));
    const goggles = svgEl('g', {}, overlay);
    svgEl('path', { d: 'M35 86 L10 75 M205 86 L230 75 M106 112 Q120 101 134 112', fill: 'none', stroke: '#ffe292', 'stroke-width': 8 }, goggles);
    svgEl('path', { d: lenses, fill: '#41c6cd', stroke: '#ffe292', 'stroke-width': 5 }, goggles);
    const idEl = face.querySelector && face.querySelector('[id]');
    const clipId = (idEl ? idEl.id : randomId('gvk-')) + '-goggle-glass';
    const glass = svgEl('clipPath', { id: clipId }, svgEl('defs', {}, goggles));
    svgEl('path', { d: lenses }, glass);
    const reflection = svgEl('path', { d: 'M12 62 L32 62 L2 143 H-18 Z', fill: '#ecffff' }, svgEl('g', { 'clip-path': `url(#${clipId})` }, goggles));
    add(reflection.animate([{ transform: 'translateX(0px)' }, { transform: 'translateX(225px)' }], { delay: LATCH + 170, duration: 380, easing: 'ease-in-out', fill: 'both' }));
    goggles.style.transformBox = 'view-box'; goggles.style.transformOrigin = '120px 100px';
    add(goggles.animate([{ opacity: 0, transform: 'scale(1.14)' }, { opacity: 1, transform: 'scale(1)', offset: 0.1 }, { opacity: 1, transform: 'scale(1)', offset: 0.85 },
      { opacity: 0, transform: 'scale(1)' }], { delay: LATCH, duration: HOLD, easing: 'ease-out', fill: 'both' }));
    const click = svgEl('circle', { cx: 120, cy: 104, r: 16, fill: 'none', stroke: '#ffffff', 'stroke-width': 4 }, overlay);
    click.style.transformBox = 'fill-box'; click.style.transformOrigin = 'center';
    add(click.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(.6)', offset: 0.2 }, { opacity: 0, transform: 'scale(2.4)' }],
      { delay: LATCH, duration: 300, easing: 'ease-out', fill: 'both' }));
    [[78, 112, -1], [162, 112, 1]].forEach(([x, y, side]) => {
      const beam = svgEl('g', {}, overlay);
      const far = x + side * 260;
      svgEl('path', { d: `M${x} ${y - 14} L${far} ${y - 70} L${far} ${y + 30} L${x} ${y + 14} Z`, fill: GV_AQUA, opacity: 0.55 }, beam);
      svgEl('path', { d: `M${x} ${y - 5} L${far} ${y - 26} L${far} ${y - 6} L${x} ${y + 5} Z`, fill: '#f3ffff' }, beam);
      svgEl('path', { d: `M${x - 16} ${y} L${x} ${y - 3} L${x + 16} ${y} L${x} ${y + 3} Z M${x} ${y - 16} L${x + 3} ${y} L${x} ${y + 16} L${x - 3} ${y} Z`, fill: '#ffffff' }, beam);
      beam.style.transformBox = 'view-box'; beam.style.transformOrigin = `${x}px ${y}px`;
      add(beam.animate([{ opacity: 0, transform: 'scaleX(.1)' }, { opacity: 1, transform: 'scaleX(1)', offset: 0.3 }, { opacity: 0, transform: 'scaleX(1.1)' }],
        { delay: LATCH + 100, duration: 520, easing: 'ease-out', fill: 'both' }));
    });
    ['#fff1af', GV_AQUA].forEach((stroke, index) => {
      const echo = svgEl('path', { d: visor, fill: 'none', stroke, 'stroke-width': 8, 'stroke-linejoin': 'round' }, overlay);
      echo.style.transformOrigin = '120px 98px';
      add(echo.animate([{ opacity: 0, transform: 'scale(.95)' }, { opacity: 1, transform: 'scale(1.12)', offset: 0.14 }, { opacity: 0, transform: 'scale(3.3,2.4)' }],
        { delay: LATCH + 60 + index * 90, duration: 380, easing: 'ease-out', fill: 'both' }));
    });
    return Promise.allSettled(local.map(a => a.finished));
  }

  // Goggle-V's flight (Axel's picks, 2026-12-12: "Launch bay", "Team relay" and "Gem trail"). The bench opens like a
  // launch pad: hazard stripes, the hatch slides open on a glowing pit, a row of lamps lights in the five colours and
  // steam vents, and the leg frame rockets straight up on a jet flame. Then the team passes it along: the rope catches
  // it and swings it over, the clubs bat it up and on, it flies through the hoop, bounces off the ball on the bay
  // floor, and the ribbon takes it through a loop and into the robot. All the way it leaves a trail of faceted gems
  // in the five gem colours and a thin band of their light. Stage pixels; the apparatus wait in place from the start.
  let gvRelay = null;   // the relay's stations, handed from the cue to the route and the trail
  function gvRelayGeo(start, slot, stageH, stageW, ph = 40) {
    const dir = slot.x >= start.x ? 1 : -1;
    const SW = stageW || Math.max(start.x, slot.x) + 220, SH = stageH || slot.y + 220;
    const W = Math.max(180, Math.abs(slot.x - start.x));
    ph = clamp(ph, 18, SH * 0.2);
    // the routine is laid out with the bench on the left; F flips a point to the real side
    const F = q => ({ x: dir > 0 ? q.x : SW - q.x, y: q.y });
    const S = F(start), L = F(slot), top = 20, hi = top + ph * 0.55;
    const floorY = Math.max(slot.y + 40, SH * 0.9);
    const pts = [], mark = {};
    let spin = 0;
    // each point carries w (pace: > 1 lingers, < 1 snaps) and r (the part's spin, already flipped for the side)
    const push = (q, w, r) => { if (typeof r === 'number') spin = r; const o = F(q); pts.push({ x: o.x, y: o.y, w, r: spin * dir }); };
    const curve = (a, b, c, d, n, wf, r0, r1) => {   // cubic Bezier from a to d; wf(u) gives each point's pace
      for (let k = 1; k <= n; k++) {
        const u = k / n, v = 1 - u;
        push({ x: v * v * v * a.x + 3 * v * v * u * b.x + 3 * v * u * u * c.x + u * u * u * d.x,
          y: v * v * v * a.y + 3 * v * v * u * b.y + 3 * v * u * u * c.y + u * u * u * d.y }, wf(u), lerp(r0, r1, u));
      }
    };
    const hold = (q, units) => push(q, units / 0.5, spin);   // a pause where the part stands
    const last = () => { const q = pts[pts.length - 1]; return F({ x: q.x, y: q.y }); };
    // wider floor (Axel's pick): the stations spread over the whole stage, rope by the bench, clubs high in the
    // middle, the hoop up on the far side, the ball on the far floor, the ribbon over the slot
    // 1. launch: straight up off the pad, fast
    let R = clamp(Math.min(SH * 0.24, SW * 0.2), 46, Math.max(46, (SH - 2 * ph - 60) / 2));
    R = Math.max(40, Math.min(R, (floorY - ph * 0.8 - hi) / 2));
    const T0 = 50 * Math.PI / 180;
    const A = { x: Math.max(R + 30, S.x + R * Math.sin(T0)), y: hi + R };
    const onRope = th => ({ x: A.x + R * Math.sin(th), y: A.y + R * Math.cos(th) });
    const p1 = onRope(-T0);
    for (let k = 1; k <= 8; k++) push({ x: lerp(S.x, p1.x, k / 8), y: lerp(S.y, p1.y, k / 8) }, 0.5, 0);
    mark.launch = pts.length - 1;
    // 2. rope: a giant swing, one and a quarter turns round the hook, slow over the top and fast through the bottom;
    // the part turns with the rope, and over the last quarter the rope wraps round it
    mark.swing0 = pts.length;
    for (let deg = -40; deg <= 400; deg += 10) {
      const th = deg * Math.PI / 180, up = Math.pow((1 - Math.cos(th)) / 2, 1.5);
      push(onRope(th), 0.5 + 1.5 * up, deg + 50);
      if (deg === 300) mark.wrap0 = pts.length - 1;
    }
    mark.swing1 = pts.length - 1;
    const rel = last();
    // 3. clubs: let go, it spins out of the wrap up to the clubs; the first club bats it back to an upside-down hang,
    // it drops back, and the second club bats it on
    const C1 = { x: clamp(SW * 0.6, A.x + R * 0.8, SW - 140), y: Math.max(hi + 44, top + 60) };
    curve(rel, { x: lerp(rel.x, C1.x, 0.2), y: rel.y - 90 }, { x: C1.x - 40, y: C1.y - 30 }, C1, 12, u => 0.45 + 0.35 * u, 450, 1080);
    mark.clubs = pts.length - 1;
    const P1 = { x: C1.x - 52, y: Math.max(hi, C1.y - 42) };
    curve(C1, { x: C1.x - 12, y: C1.y - 34 }, { x: P1.x + 14, y: P1.y }, P1, 7, u => 0.6 + 3 * u * u, 1080, 900);
    hold(P1, 130);
    curve(P1, { x: P1.x + 14, y: P1.y }, { x: C1.x - 12, y: C1.y - 34 }, C1, 7, u => 3.2 - 2.7 * u, 900, 720);
    mark.clubs2 = pts.length - 1;
    // 4. hoop: batted high over the robot, it dives head first through the hoop; the hoop catches it and spins round
    // it while the part somersaults through a loop, then it shoots out through the hoop again
    const RL = clamp(ph * 0.9, 30, 64);
    const H = { x: clamp(SW - 30 - 2 * RL - ph * 0.4, C1.x + 70, SW - 2 * RL - 20), y: Math.max(hi + RL, SH * 0.36) };
    curve(C1, { x: C1.x + 50, y: C1.y - 70 }, { x: H.x, y: Math.max(top, H.y - 120) }, H, 13, u => u < 0.5 ? 0.6 + 2 * u : 1.6 - 2.2 * (u - 0.5), 720, 900);
    mark.hoop = pts.length - 1;
    for (let k = 1; k <= 24; k++) {
      const ph2 = Math.PI - 2 * Math.PI * k / 24;
      push({ x: H.x + RL + RL * Math.cos(ph2), y: H.y + RL * Math.sin(ph2) * 1.05 }, 0.6 + 1.6 * Math.pow((1 - Math.sin(ph2)) / 2, 2), 900 - 360 * k / 24);
    }
    mark.hoopOut = pts.length - 1;
    // 5. ball: down onto the ball on the far floor, the ball squashes, then carries it up on the bounce; a hang at
    // the top and the part springs off with a spin
    const s = clamp(Math.max(W * 0.06, ph * 0.35), 14, 30), ballR = s * 1.2 * 0.72, ballY = floorY - ballR;
    const bx = Math.min(SW - 30 - ballR * 1.6, H.x + RL * 1.5);
    const BC = { x: bx, y: ballY - ballR - ph * 0.9 };
    curve(H, { x: H.x, y: H.y + 70 }, { x: bx, y: BC.y - 70 }, BC, 10, () => 0.45, 540, 360);
    mark.ball = pts.length - 1;
    const dip = { x: bx, y: BC.y + ballR * 0.55 };
    for (let k = 1; k <= 3; k++) push({ x: bx, y: lerp(BC.y, dip.y, k / 3) }, 1.6, 360);
    for (let k = 1; k <= 3; k++) push({ x: bx, y: lerp(dip.y, BC.y, k / 3) }, 0.9, 360);
    const CA = { x: bx - 8, y: Math.max(hi + 10, BC.y - Math.max(110, (BC.y - hi) * 0.6)) };
    curve(BC, { x: bx, y: BC.y - 50 }, { x: CA.x, y: CA.y + 30 }, CA, 10, u => 0.6 + 2.6 * u * u, 360, 360);
    hold(CA, 150);
    mark.carry1 = pts.length - 1;
    // 6. ribbon: it springs off into the ribbon, which spirals it in, tightening and speeding up, and snaps it down
    // into the slot
    const So = clamp(ph * 1.0, 40, 80), Si = clamp(ph * 0.3, 14, 26);
    const Sc = { x: L.x, y: Math.max(hi + So, L.y - Si - ph * 0.6) };
    const S0 = { x: Sc.x + So, y: Sc.y };
    curve(CA, { x: CA.x + 10, y: CA.y - 60 }, { x: S0.x + 30, y: S0.y + 40 }, S0, 10, u => 0.5 + 0.6 * u, 360, -180);
    mark.ribbon = pts.length - 1;
    for (let k = 1; k <= 32; k++) {
      const u = k / 32, a = -u * 1.75 * 2 * Math.PI, rr = lerp(So, Si, u);
      push({ x: Sc.x + rr * Math.cos(a), y: Sc.y + rr * Math.sin(a) }, 1.25 - 0.85 * u, -180 - 630 * u);
    }
    mark.loop1 = pts.length - 1;
    const e = last();
    for (let k = 1; k <= 5; k++) push({ x: lerp(e.x, L.x, k / 5), y: lerp(e.y, L.y, k / 5) }, 0.4, -810 + 90 * k / 5);
    pts.pop(); // the flight adds the slot itself
    // when the part reaches each point, as a share of the flight (the same sums the flight makes)
    const full = [start, ...pts, slot], cost = [0];
    for (let i = 1; i < full.length; i++) {
      const w = typeof full[i].w === 'number' && full[i].w > 0 ? full[i].w : 1;
      cost.push(cost[i - 1] + (Math.hypot(full[i].x - full[i - 1].x, full[i].y - full[i - 1].y) + 0.5) * w);
    }
    const tm = cost.map(c => c / (cost[cost.length - 1] || 1));
    const hr = Math.max(s * 1.7, ph * 1.1);
    return { pts, mark, tm, start, slot, anchor: F(A), r: R, clubs: F(C1), hoop: F(H), hr, RL, ball: F({ x: bx, y: BC.y }), ballY, ballR,
      floor: floorY, lc: F(Sc), loopR: So, s, dir, W, ph };
  }
  async function gvLaunchCue({ robot, bbox, stage, start, slot }) {
    gvRelay = null;
    if (typeof document === 'undefined' || !stage || !start || !slot) return;
    const sr = stage.getBoundingClientRect();
    // the workpiece's half height on the bench, worked out the way the install fits it there
    let half = 0;
    try {
      const tray = document.getElementById && document.getElementById('tray'), m = robot && robot.getScreenCTM && robot.getScreenCTM();
      if (tray && m && bbox) {
        const tb = tray.getBoundingClientRect(), sc = Math.hypot(m.a, m.b) || 1;
        const fit = Math.min(1, 0.86 * tb.width / (bbox.width * sc), 0.8 * tb.height / (bbox.height * sc));
        if (fit > 0) half = bbox.height * sc * fit / 2;
      }
    } catch (e) { /* keep the default */ }
    const geo = gvRelayGeo(start, slot, sr.height, sr.width, half > 0 ? half : 40);
    const mk = z => {
      const l = svgEl('svg', { 'aria-hidden': 'true' });
      l.style.cssText = `position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:${z}`;
      stage.appendChild(l);
      return l;
    };
    const back = mk(4), front = mk(6), uid = randomId('gvf-'), s = geo.s;
    gvRelay = { geo, back, front, stations: {} };
    const defs = svgEl('defs', {}, back);
    const pat = svgEl('pattern', { id: uid + '-hz', width: 10, height: 10, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
    svgEl('rect', { x: 0, y: 0, width: 10, height: 10, fill: '#1b1b1b' }, pat);
    svgEl('rect', { x: 0, y: 0, width: 5, height: 10, fill: '#f2c230' }, pat);
    const pitG = svgEl('radialGradient', { id: uid + '-pit' }, defs);
    [[0, '#fff3c4', 1], [0.4, '#ff9a3c', 0.9], [1, '#7a1d0b', 0]].forEach(([o, c, a]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, pitG));
    const anims = [], keep = a => (anims.push(a), a);
    const idle = gvRelay.idle = {};
    // colour flares (Axel's pick): a wash of light in each member's colour, centred on their station, lit as the
    // part passes; screen-blended over the whole stage so the bay and the robot pick up the colour
    const fl = svgEl('g', {}, front);
    fl.style.mixBlendMode = 'screen';
    const FR = Math.max(sr.width, sr.height) * 0.85;
    const flareAt = (name, x, y, m, core) => {
      const id = `${uid}-fl-${name}`;
      const gr = svgEl('radialGradient', { id, gradientUnits: 'userSpaceOnUse', cx: x, cy: y, r: FR }, defs);
      [[0, core || '#ffffff', 0.6], [0.07, m.glow, 0.62], [0.38, m.colour, 0.3], [1, m.colour, 0]]
        .forEach(([o, c, a]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, gr));
      return svgEl('rect', { x: -40, y: -40, width: sr.width + 80, height: sr.height + 80, fill: `url(#${id})`, opacity: 0 }, fl);
    };
    const clubsAt = { x: geo.clubs.x + geo.dir * s * 0.6, y: geo.clubs.y - s * 0.4 };
    gvRelay.clubsAt = clubsAt;
    gvRelay.flares = {
      rope: flareAt('rope', geo.anchor.x, geo.anchor.y + geo.r * 0.7, GV_TEAM[0]),
      clubs: flareAt('clubs', clubsAt.x, clubsAt.y, GV_TEAM[1]),
      hoop: flareAt('hoop', geo.hoop.x, geo.hoop.y, GV_TEAM[2]),
      ball: flareAt('ball', geo.ball.x, geo.ballY, GV_TEAM[3]),
      ribbon: flareAt('ribbon', geo.lc.x, geo.lc.y, GV_TEAM[4]),
    };
    // the launch pad, under the workpiece's feet
    const px = start.x, py = start.y + (half > 0 ? 14 + half + 4 : 30), pw = clamp(geo.W * 0.3, 70, 130);
    const CD = 700, STEP = 260, BLAST = 2150;   // the countdown starts, each lamp after the last, the blast
    const pad = svgEl('g', {}, back);
    gvRelay.pad = pad;
    const frame = svgEl('rect', { x: px - pw / 2 - 6, y: py - 8, width: pw + 12, height: 16, rx: 2, fill: `url(#${uid}-hz)`, opacity: 0 }, pad);
    keep(frame.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, fill: 'both' }));
    const pit = svgEl('ellipse', { cx: px, cy: py, rx: pw / 2, ry: 6, fill: `url(#${uid}-pit)`, opacity: 0 }, pad);
    keep(pit.animate([{ opacity: 0 }, { opacity: 0.6, offset: 0.25 }, { opacity: 0.4, offset: 0.5 }, { opacity: 0.8, offset: 0.8 }, { opacity: 1 }],
      { delay: 350, duration: BLAST - 350, fill: 'both' }));
    [-1, 1].forEach(side => {
      const door = svgEl('rect', { x: side < 0 ? px - pw / 2 : px, y: py - 5, width: pw / 2, height: 10, fill: '#5d646b', stroke: '#2b3035', 'stroke-width': 1 }, pad);
      keep(door.animate([{ transform: 'translateX(0px)' }, { transform: `translateX(${side * pw / 2}px)` }], { delay: 300, duration: 450, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' }));
    });
    // the countdown (Axel's pick, "Launch blast"): the five lamps light one after another in the member colours,
    // each with a ping, while the pad shakes harder and steam leaks out; then they all flash white
    GV_TEAM.forEach((m, i) => {
      const lx = px - pw * 0.36 + i * pw * 0.18, ly = py + 16, t = CD + i * STEP;
      const lamp = svgEl('circle', { cx: lx, cy: ly, r: 3.6, fill: m.glow, opacity: 0 }, pad);
      keep(lamp.animate([{ opacity: 0 }, { opacity: 1 }], { delay: t, duration: 80, fill: 'both' }));
      const ping = svgEl('circle', { cx: lx, cy: ly, r: 3.6, fill: 'none', stroke: m.glow, 'stroke-width': 1.6, opacity: 0 }, pad);
      ping.style.transformBox = 'fill-box'; ping.style.transformOrigin = 'center';
      keep(ping.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(3.4)' }], { delay: t, duration: 380, easing: 'ease-out', fill: 'forwards' }));
      const white = svgEl('circle', { cx: lx, cy: ly, r: 4.2, fill: '#ffffff', opacity: 0 }, pad);
      keep(white.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0.2, offset: 0.45 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }],
        { delay: BLAST - 230, duration: 420, fill: 'both' }));
    });
    const shake = [];
    for (let k = 0; k <= 30; k++) {
      const u = k / 30, amp = 0.4 + u * u * 3.2;
      shake.push({ transform: `translate(${((Math.random() - 0.5) * 2 * amp).toFixed(2)}px, ${((Math.random() - 0.5) * amp).toFixed(2)}px)`, offset: u });
    }
    shake[0].transform = shake[30].transform = 'translate(0px, 0px)';
    keep(pad.animate(shake, { delay: CD + 200, duration: BLAST - CD - 200, fill: 'none' }));
    const puff = (x, y, r0, dx, dy, delay, dur, colour, blur) => {
      const c = svgEl('circle', { cx: x, cy: y, r: r0, fill: colour || '#dfe6ea', opacity: 0 }, pad);
      c.style.filter = `blur(${blur || 3}px)`;
      keep(c.animate([{ opacity: 0, transform: 'translate(0px, 0px) scale(.6)' }, { opacity: 0.75, offset: 0.18 },
        { opacity: 0, transform: `translate(${dx.toFixed(0)}px, ${dy.toFixed(0)}px) scale(2)` }], { delay, duration: dur, easing: 'ease-out', fill: 'both' }));
    };
    for (let k = 0; k < 16; k++) {
      const side = k % 2 ? 1 : -1, u = k / 15;
      puff(px + side * (pw / 2 + 4), py - 2, 3 + u * 6 + Math.random() * 3, side * (8 + u * 26 + Math.random() * 14), -12 - u * 26 - Math.random() * 16,
        800 + k * 85, 620, '#dfe6ea', 2.5);
    }
    // the blast: an ignition flash, two shock rings along the bench, a column of fire, billows of steam and sparks,
    // and the stage lights orange for a moment
    const ign = svgEl('radialGradient', { id: uid + '-ign' }, defs);
    [[0, '#ffffff', 1], [0.3, '#fff0b0', 1], [0.65, '#ff9a3c', 0.8], [1, '#ff5a1f', 0]].forEach(([o, c, a]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, ign));
    const flash = svgEl('circle', { cx: px, cy: py - 6, r: pw * 0.45, fill: `url(#${uid}-ign)`, opacity: 0 }, front);
    flash.style.transformBox = 'fill-box'; flash.style.transformOrigin = 'center';
    keep(flash.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.3)', offset: 0.18 }, { opacity: 0, transform: 'scale(2.8)' }],
      { delay: BLAST, duration: 560, easing: 'ease-out', fill: 'both' }));
    ['#fff3c4', '#ff9a3c'].forEach((stroke, k) => {
      const ring = svgEl('ellipse', { cx: px, cy: py, rx: pw * 0.5, ry: 7, fill: 'none', stroke, 'stroke-width': 4 - k, opacity: 0 }, front);
      ring.style.transformBox = 'fill-box'; ring.style.transformOrigin = 'center';
      keep(ring.animate([{ opacity: 1, transform: 'scale(.6)' }, { opacity: 0, transform: 'scale(3.6, 2.4)' }], { delay: BLAST + k * 90, duration: 640, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'forwards' }));
    });
    const colH = clamp(start.y - 10, 60, 200);
    const column = svgEl('g', { opacity: 0 }, back);
    svgEl('path', { d: `M${px - pw * 0.24} ${py} Q${px - pw * 0.1} ${py - colH * 0.6} ${px} ${py - colH} Q${px + pw * 0.1} ${py - colH * 0.6} ${px + pw * 0.24} ${py} Z`, fill: '#ff9a3c' }, column);
    svgEl('path', { d: `M${px - pw * 0.1} ${py} Q${px} ${py - colH * 0.5} ${px} ${py - colH * 0.8} Q${px} ${py - colH * 0.5} ${px + pw * 0.1} ${py} Z`, fill: '#fff4cf' }, column);
    column.style.filter = 'blur(1.5px)';
    column.style.transformBox = 'view-box'; column.style.transformOrigin = `${px}px ${py}px`;
    keep(column.animate([{ opacity: 0, transform: 'scale(.6, 0)' }, { opacity: 1, transform: 'scale(1, 1)', offset: 0.2 }, { opacity: 0.8, transform: 'scale(.8, .9)', offset: 0.55 },
      { opacity: 0, transform: 'scale(.4, .7)' }], { delay: BLAST, duration: 600, easing: 'ease-out', fill: 'both' }));
    for (let k = 0; k < 18; k++) {
      const side = k % 2 ? 1 : -1;
      puff(px + side * (pw * 0.3 + Math.random() * pw * 0.2), py - 4, 7 + Math.random() * 9, side * (30 + Math.random() * 70), -8 - Math.random() * 46,
        BLAST + k * 14, 900 + Math.random() * 300, k % 3 ? '#e9eef1' : '#ffd9a8', 4);
    }
    for (let k = 0; k < 22; k++) {
      const a = -Math.PI * (0.08 + Math.random() * 0.84), d = 40 + Math.random() * 80;
      const sp = svgEl('circle', { cx: px, cy: py - 4, r: 1.4 + Math.random() * 1.8, fill: k % 3 ? '#ffcf6a' : '#ffffff', opacity: 0 }, front);
      keep(sp.animate([{ opacity: 1, transform: 'translate(0px, 0px)' }, { opacity: 0, transform: `translate(${(Math.cos(a) * d).toFixed(1)}px, ${(Math.sin(a) * d + 30).toFixed(1)}px)` }],
        { delay: BLAST + Math.random() * 60, duration: 520 + Math.random() * 260, easing: 'cubic-bezier(.2,.7,.5,1)', fill: 'forwards' }));
    }
    const glow = svgEl('rect', { x: -40, y: -40, width: sr.width + 80, height: sr.height + 80, fill: '#ff9a3c', opacity: 0 }, fl);
    keep(glow.animate([{ opacity: 0 }, { opacity: 0.32, offset: 0.12 }, { opacity: 0 }], { delay: BLAST, duration: 600, easing: 'ease-out', fill: 'both' }));

    // the apparatus wait at their stations, already performing (Axel: "have the routine as it passes a bit more
    // animated"). Each idle loop carries its station's position in its keyframes, so nothing depends on a parent's
    // transform; the trail pauses a loop where it stands and takes over when the part arrives.
    const st = gvRelay.stations, team = GV_TEAM;
    const appear = (node, delay) => keep(node.animate([{ opacity: 0 }, { opacity: 1 }], { delay, duration: 400, easing: 'ease-out', fill: 'both' }));
    const at = (x, y, rest = '') => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)${rest ? ' ' + rest : ''}`;
    // rope: a hook in the air and the rope hanging from it, swinging
    const ax = geo.anchor.x, ay = geo.anchor.y;
    st.rope = svgEl('g', { opacity: 0, fill: 'none' }, back);
    svgEl('circle', { cx: ax, cy: ay, r: 3.5, stroke: '#f4f4f4', 'stroke-width': 1.6 }, st.rope);
    st.ropeSwing = svgEl('g', {}, st.rope);
    st.ropeLine = svgEl('path', { d: `M${ax} ${ay} Q${ax + 6} ${ay + geo.r / 2} ${ax} ${ay + geo.r}`,
      stroke: team[0].glow, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, st.ropeSwing);
    st.ropeHandle = svgEl('rect', { x: ax - 2, y: ay + geo.r - 2, width: 4, height: 9, rx: 1.5, fill: '#f4f4f4' }, st.ropeSwing);
    const pivot = a => `translate(${ax.toFixed(1)}px, ${ay.toFixed(1)}px) rotate(${a}deg) translate(${(-ax).toFixed(1)}px, ${(-ay).toFixed(1)}px)`;
    idle.rope = st.ropeSwing.animate([{ transform: pivot(-18) }, { transform: pivot(18) }], { duration: 760, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' });
    appear(st.rope, 200);
    // clubs: juggled in place, tossed up and spun
    st.clubs = svgEl('g', { opacity: 0 }, back);
    st.clubsIdle = svgEl('g', {}, st.clubs);
    st.clubsInner = gvApparatus('clubs', st.clubsIdle, s, team[1]);
    idle.clubs = st.clubsIdle.animate([{ transform: at(clubsAt.x, clubsAt.y, 'rotate(0deg)'), easing: 'cubic-bezier(.2,.6,.4,1)' },
      { transform: at(clubsAt.x, clubsAt.y - s * 1.5, 'rotate(180deg)'), offset: 0.5, easing: 'cubic-bezier(.6,0,.8,.4)' },
      { transform: at(clubsAt.x, clubsAt.y, 'rotate(360deg)') }], { duration: 640, iterations: Infinity });
    appear(st.clubs, 350);
    // hoop: standing edge-on to the flight, its far half behind the part and its near half in front; it rocks and
    // a band of light runs round it as if it were spinning
    const hr = geo.hr, hx = geo.hoop.x, hy = geo.hoop.y;
    st.hoopBack = svgEl('g', { opacity: 0, fill: 'none' }, back);
    st.hoopFront = svgEl('g', { opacity: 0, fill: 'none' }, front);
    [[st.hoopBack, 0], [st.hoopFront, 1]].forEach(([g, sweep]) => {
      const d = `M0 ${-hr} A${hr * 0.45} ${hr} 0 0 ${sweep} 0 ${hr}`;
      svgEl('path', { d, stroke: team[2].glow, 'stroke-width': s * 0.28 }, g);
      const band = svgEl('path', { d, stroke: '#ffffff', 'stroke-width': s * 0.1, 'stroke-dasharray': `${(hr * 0.35).toFixed(1)} ${(hr * 0.55).toFixed(1)}` }, g);
      band.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -hr * 1.8 * (sweep ? 1 : -1) }], { duration: 520, iterations: Infinity, easing: 'linear' });
      idle['hoop' + sweep] = g.animate([{ transform: at(hx, hy, 'rotate(-9deg)') }, { transform: at(hx, hy, 'rotate(9deg)') }],
        { duration: 700, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' });
    });
    appear(st.hoopBack, 500); appear(st.hoopFront, 500);
    // ball: bouncing on the floor, squashing a little each time it lands
    const bs = s * 1.2, bR = geo.ballR, bx = geo.ball.x, by = geo.ballY;
    st.ball = svgEl('g', { opacity: 0 }, back);
    st.ballInner = gvApparatus('ball', st.ball, bs, team[3]);
    idle.ball = st.ball.animate([
      { transform: at(bx, by + bR * 0.18, 'scale(1.18, .82)'), easing: 'ease-out' },
      { transform: at(bx, by, 'scale(.94, 1.06)'), offset: 0.12, easing: 'cubic-bezier(.2,.6,.4,1)' },
      { transform: at(bx, by - s * 1.1, 'scale(1, 1)'), offset: 0.5, easing: 'cubic-bezier(.6,0,.8,.4)' },
      { transform: at(bx, by, 'scale(.96, 1.04)'), offset: 0.94 },
      { transform: at(bx, by + bR * 0.18, 'scale(1.18, .82)') }], { duration: 520, iterations: Infinity });
    appear(st.ball, 650);
    // ribbon: the stick sways by the loop and the ribbon ripples off it
    const rx0 = geo.lc.x + geo.dir * (geo.loopR + s), ry0 = geo.lc.y;
    st.ribbon = svgEl('g', { opacity: 0 }, back);
    const ribbonIdle = svgEl('g', {}, st.ribbon);
    gvApparatus('ribbon', ribbonIdle, s, team[4]);
    let wave = `M${(s * 0.15).toFixed(1)} ${(-s * 0.1).toFixed(1)}`;
    for (let k = 1; k <= 24; k++) wave += ` L${(s * 0.15 + Math.sin(k * 0.9) * s * 0.35).toFixed(1)} ${(-s * 0.1 - k * s * 0.15).toFixed(1)}`;
    const ripple = svgEl('path', { d: wave, fill: 'none', stroke: team[4].glow, 'stroke-width': s * 0.13, 'stroke-linecap': 'round', 'stroke-dasharray': `${(s * 0.9).toFixed(1)} ${(s * 0.35).toFixed(1)}` }, ribbonIdle);
    ripple.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -s * 2.5 }], { duration: 420, iterations: Infinity, easing: 'linear' });
    idle.ribbon = ribbonIdle.animate([{ transform: at(rx0, ry0, 'rotate(-22deg)') }, { transform: at(rx0, ry0, 'rotate(26deg)') }],
      { duration: 480, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' });
    appear(st.ribbon, 800);
    await new Promise(r => setTimeout(r, BLAST + 50));
  }
  function gvRelayRoute({ start, slot, stage }) {
    if (!start || !slot) return [];
    if (!gvRelay) { const sr = stage ? stage.getBoundingClientRect() : { height: 0, width: 0 }; gvRelay = { geo: gvRelayGeo(start, slot, sr.height, sr.width), stations: {} }; }
    return gvRelay.geo.pts;
  }
  function gvRelayTrail({ overlay, pieces, stage }) {
    const relay = gvRelay; gvRelay = null;
    const geo = relay ? relay.geo : null, st = relay ? relay.stations : {};
    const fx = svgEl('g', { 'aria-hidden': 'true', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    overlay.insertBefore(fx, overlay.firstChild ? overlay.firstChild.nextSibling : null);
    const band = GV_TEAM.map(m => svgEl('path', { stroke: m.gem, 'stroke-width': 2, opacity: 0.85 }, fx));
    const flame = svgEl('path', { fill: '#ffb347', opacity: 0 }, fx);
    const core = svgEl('path', { fill: '#fff4cf', opacity: 0 }, fx);
    const gems = svgEl('g', {}, fx);
    const ribbon = svgEl('path', { stroke: GV_TEAM[4].glow, 'stroke-width': 5, opacity: 0 }, fx);
    const fired = {}, history = [];
    let idx = 0, travelled = 0, gemNo = 0, raf = 0, alive = true, hoopRide = 0, ballRide = false;
    const ballAt = { x: geo ? geo.ball.x : 0, y: geo ? geo.ballY : 0 };
    const burst = (x, y, colour, n, spread) => {
      for (let k = 0; k < n; k++) {
        const a = Math.random() * Math.PI * 2, d = spread * (0.5 + Math.random() * 0.8);
        const sp = svgEl('circle', { cx: x, cy: y, r: 1.5 + Math.random() * 2, fill: k % 3 ? colour : '#ffffff' }, fx);
        sp.animate([{ transform: 'translate(0px, 0px)', opacity: 1 }, { transform: `translate(${(Math.cos(a) * d).toFixed(1)}px, ${(Math.sin(a) * d).toFixed(1)}px)`, opacity: 0 }],
          { duration: 380 + Math.random() * 240, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' }).finished.then(() => sp.remove(), () => sp.remove());
      }
    };
    const idle = relay && relay.idle ? relay.idle : {};
    const pauseIdle = name => { const a = idle[name]; if (a && a.playState === 'running') a.pause(); };
    const flareOn = name => {
      const f = relay && relay.flares && relay.flares[name];
      if (f) f.animate([{ opacity: 0 }, { opacity: 1, offset: 0.14 }, { opacity: 0.5, offset: 0.45 }, { opacity: 0 }], { duration: 1100, easing: 'ease-out', fill: 'forwards' });
    };
    const ringAt = (x, y, colour, r0, r1, dur, delay = 0, width = 3) => {
      const c = svgEl('circle', { cx: x, cy: y, r: r0, stroke: colour, 'stroke-width': width, opacity: 0 }, fx);
      c.style.transformBox = 'fill-box'; c.style.transformOrigin = 'center';
      c.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: `scale(${(r1 / r0).toFixed(2)})`, opacity: 0 }], { delay, duration: dur, easing: 'ease-out', fill: 'forwards' })
        .finished.then(() => c.remove(), () => c.remove());
    };
    const star = (x, y, size, colour, delay = 0) => {
      const k = size, q = size * 0.18;
      const c = svgEl('path', { d: `M${x} ${y - k} L${x + q} ${y - q} L${x + k} ${y} L${x + q} ${y + q} L${x} ${y + k} L${x - q} ${y + q} L${x - k} ${y} L${x - q} ${y - q} Z`, fill: colour, opacity: 0 }, fx);
      c.style.transformBox = 'fill-box'; c.style.transformOrigin = 'center';
      c.animate([{ transform: 'scale(.2) rotate(0deg)', opacity: 1 }, { transform: 'scale(1.5) rotate(20deg)', opacity: 1, offset: 0.3 }, { transform: 'scale(.4) rotate(45deg)', opacity: 0 }],
        { delay, duration: 360, easing: 'ease-out', fill: 'forwards' }).finished.then(() => c.remove(), () => c.remove());
    };
    // the apparatus go all out (Axel's pick) and each station flares in its member's colour as the part passes
    const act = (name, p) => {
      if (fired[name] || !geo) return;
      fired[name] = true;
      const s = geo.s, d = geo.dir;
      if (name === 'rope') {
        // the rope catches the part: it stops swinging on its own and grabs on with a flash
        if (idle.rope) idle.rope.cancel();
        flareOn('rope');
        if (p) { burst(p.x, p.y, GV_TEAM[0].glow, 10, s * 1.8); ringAt(p.x, p.y, GV_TEAM[0].glow, s * 0.4, s * 2.4, 420); }
      } else if (name === 'ropeOff' && st.rope) {
        // the rope lets go and cracks like a whip: it lashes out ahead in three quick shapes and snaps at the tip
        const a = geo.anchor, r = geo.r;
        if (st.ropeSwing) st.ropeSwing.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 60, fill: 'forwards' });
        if (p) {
          // the wrap unspools and spins the part out
          [0, 1].forEach(k => {
            const loop = svgEl('ellipse', { cx: p.x, cy: p.y, rx: geo.ph * 0.5, ry: geo.ph * 0.18, stroke: GV_TEAM[0].glow, 'stroke-width': 2.4, opacity: 0 }, fx);
            loop.style.transformBox = 'fill-box'; loop.style.transformOrigin = 'center';
            loop.animate([{ transform: 'scale(1) rotate(0deg)', opacity: 1 }, { transform: `scale(${2.6 + k}) rotate(${d * (90 + k * 60)}deg)`, opacity: 0 }],
              { delay: k * 70, duration: 520, easing: 'ease-out', fill: 'forwards' }).finished.then(() => loop.remove(), () => loop.remove());
          });
          burst(p.x, p.y, GV_TEAM[0].glow, 12, s * 2.2);
        }
        const shapes = [
          `M${a.x} ${a.y} Q${a.x + d * r * 0.3} ${a.y + r * 1.05} ${a.x + d * r * 0.95} ${a.y + r * 0.55}`,
          `M${a.x} ${a.y} C${a.x + d * r * 0.25} ${a.y + r * 0.7} ${a.x + d * r * 0.8} ${a.y - r * 0.2} ${a.x + d * r * 1.25} ${a.y + r * 0.3}`,
          `M${a.x} ${a.y} C${a.x + d * r * 0.5} ${a.y + r * 0.25} ${a.x + d * r * 1.0} ${a.y - r * 0.05} ${a.x + d * r * 1.45} ${a.y + r * 0.05}`];
        shapes.forEach((dd, k) => {
          const w = svgEl('path', { d: dd, fill: 'none', stroke: GV_TEAM[0].glow, 'stroke-width': 2.8, 'stroke-linecap': 'round', opacity: 0 }, st.rope);
          w.animate(k < 2 ? [{ opacity: 1 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }],
            { delay: k * 70, duration: k < 2 ? 70 : 520, fill: k < 2 ? 'none' : 'forwards' });
        });
        const tip = { x: a.x + d * r * 1.45, y: a.y + r * 0.05 };
        star(tip.x, tip.y, s * 1.3, '#ffffff', 150);
        ringAt(tip.x, tip.y, '#ffffff', s * 0.3, s * 2.6, 380, 150, 2.4);
        ringAt(tip.x, tip.y, GV_TEAM[0].glow, s * 0.3, s * 3.6, 520, 190, 2);
        setTimeout(() => { if (alive) burst(tip.x, tip.y, GV_TEAM[0].glow, 14, s * 2.6); }, 150);
        st.rope.animate([{ opacity: 1 }, { opacity: 0 }], { delay: 520, duration: 400, fill: 'forwards' });
      } else if (name === 'clubs' && st.clubsInner) {
        // the first club bats it back: a quick swing at the part, a crack of light, and the juggling goes on
        flareOn('clubs');
        const c = relay.clubsAt || geo.clubs;
        st.clubsInner.style.transformBox = 'fill-box'; st.clubsInner.style.transformOrigin = 'center';
        st.clubsInner.animate([{ transform: 'rotate(0deg) scale(1)' }, { transform: `rotate(${-d * 120}deg) scale(1.35)`, offset: 0.3 },
          { transform: 'rotate(0deg) scale(1)' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.35,1)' });
        burst(geo.clubs.x, geo.clubs.y, GV_TEAM[1].glow, 12, s * 2.2);
        star(geo.clubs.x, geo.clubs.y, s * 0.9, '#ffffff');
        ringAt(c.x, c.y, GV_TEAM[1].glow, s * 0.5, s * 2.6, 420);
      } else if (name === 'clubs2' && st.clubsInner) {
        // the second club bats it on, and the clubs spin like mad, throwing arcs of light round themselves
        pauseIdle('clubs');
        flareOn('clubs');
        const c = relay.clubsAt || geo.clubs;
        st.clubsInner.style.transformBox = 'fill-box'; st.clubsInner.style.transformOrigin = 'center';
        st.clubsInner.animate([{ transform: 'rotate(0deg) scale(1)' }, { transform: `rotate(${-d * 80}deg) scale(1.3)`, offset: 0.14 },
          { transform: `rotate(${d * 1500}deg) scale(1.1)` }], { duration: 1050, easing: 'cubic-bezier(.2,.8,.35,1)', fill: 'forwards' });
        [1.3, 1.75].forEach((k, i) => {
          const arc = svgEl('circle', { cx: c.x, cy: c.y, r: s * k, stroke: i ? '#ffffff' : GV_TEAM[1].glow, 'stroke-width': s * 0.16, 'stroke-dasharray': `${(s * 2.2).toFixed(1)} ${(s * 5).toFixed(1)}`, opacity: 0 }, fx);
          arc.style.transformBox = 'fill-box'; arc.style.transformOrigin = 'center';
          arc.animate([{ transform: 'rotate(0deg)', opacity: 1 }, { transform: `rotate(${d * (720 + i * 180)}deg)`, opacity: 0 }], { duration: 760, easing: 'cubic-bezier(.2,.6,.5,1)', fill: 'both' })
            .finished.then(() => arc.remove(), () => arc.remove());
        });
        burst(geo.clubs.x, geo.clubs.y, GV_TEAM[1].glow, 18, s * 2.8);
        star(geo.clubs.x, geo.clubs.y, s * 1.1, '#ffffff');
        if (st.clubs) st.clubs.animate([{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 1150, fill: 'forwards' });
      } else if (name === 'hoop' && st.hoopFront) {
        // the hoop catches the part as it dives through: a flash and rings, and from here it rides round the part
        if (idle.hoop0) idle.hoop0.cancel();
        if (idle.hoop1) idle.hoop1.cancel();
        flareOn('hoop');
        const hx = geo.hoop.x, hy = geo.hoop.y;
        for (const h of [st.hoopFront, st.hoopBack]) h.animate([{ filter: 'brightness(2.4)' }, { filter: 'brightness(1.2)' }], { duration: 600, fill: 'forwards' });
        ringAt(hx, hy, GV_TEAM[2].glow, geo.hr * 0.8, geo.hr * 3, 600);
        ringAt(hx, hy, '#ffffff', geo.hr * 0.6, geo.hr * 2.2, 460, 60, 2);
        burst(hx, hy, GV_TEAM[2].glow, 18, s * 3);
        hoopRide = performance.now();
      } else if (name === 'hoopOff' && st.hoopFront && p) {
        // the part shoots out through the hoop again and the hoop flips away over and over to nothing
        hoopRide = 0;
        const T = (x, y, sc) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) ${sc}`, ex = p.x + d * s * 4, ey = p.y - s * 3;
        for (const h of [st.hoopFront, st.hoopBack]) {
          h.animate([{ transform: T(p.x, p.y, 'scale(1, 1)') }, { transform: T(p.x + d * s, p.y - s, 'scale(1.35, 1.35)'), offset: 0.15 },
            { transform: T(p.x + d * s * 2, p.y - s * 2, 'scale(-1.3, 1.3)'), offset: 0.33 }, { transform: T(p.x + d * s * 3, p.y - s * 2.6, 'scale(1.2, 1.2)'), offset: 0.55 },
            { transform: T(ex, ey, 'scale(-.4, .4)') }], { duration: 900, easing: 'ease-out', fill: 'forwards' });
          h.animate([{ opacity: 1, filter: 'brightness(2.4)' }, { opacity: 1, filter: 'brightness(1.3)', offset: 0.35 }, { opacity: 1, offset: 0.75 }, { opacity: 0, filter: 'brightness(1)' }],
            { duration: 900, fill: 'forwards' });
        }
        ringAt(p.x, p.y, GV_TEAM[2].glow, geo.hr * 0.6, geo.hr * 2.6, 520);
        star(p.x, p.y, s * 1.1, '#ffffff');
        burst(p.x, p.y, GV_TEAM[2].glow, 14, s * 2.6);
      } else if (name === 'ball' && st.ball) {
        // the part lands on the ball and drives it into the floor: a big squash, a ring of dust and cracks of light;
        // from here the ball carries the part up on the bounce
        if (idle.ball) idle.ball.cancel();
        flareOn('ball');
        const bx = geo.ball.x, floor = geo.ballY + geo.ballR;
        const ring = svgEl('ellipse', { cx: bx, cy: floor, rx: geo.ballR * 1.2, ry: geo.ballR * 0.3, stroke: '#e9dcc0', 'stroke-width': 3, opacity: 0 }, fx);
        ring.style.transformBox = 'fill-box'; ring.style.transformOrigin = 'center';
        ring.animate([{ transform: 'scale(.6)', opacity: 0.95 }, { transform: 'scale(5, 3.6)', opacity: 0 }], { duration: 700, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'both' })
          .finished.then(() => ring.remove(), () => ring.remove());
        for (let k = 0; k < 12; k++) {
          const side = k % 2 ? 1 : -1, dust = svgEl('circle', { cx: bx + side * geo.ballR * 0.6, cy: floor - 2, r: 3 + Math.random() * 5, fill: '#d8ccb2', opacity: 0 }, fx);
          dust.style.filter = 'blur(2.5px)';
          dust.animate([{ opacity: 0.85, transform: 'translate(0px, 0px) scale(.6)' }, { opacity: 0, transform: `translate(${(side * (14 + Math.random() * 40)).toFixed(0)}px, ${(-4 - Math.random() * 16).toFixed(0)}px) scale(2.2)` }],
            { delay: Math.random() * 60, duration: 700 + Math.random() * 300, easing: 'ease-out', fill: 'forwards' }).finished.then(() => dust.remove(), () => dust.remove());
        }
        for (let k = 0; k < 5; k++) {
          const a = Math.PI * (0.1 + k * 0.2), len = s * (1.6 + Math.random() * 1.6);
          const crack = svgEl('path', { d: `M${bx} ${floor} l${(Math.cos(a) * len * 0.5).toFixed(1)} ${(Math.sin(a) * len * 0.08).toFixed(1)} l${(Math.cos(a) * len * 0.5).toFixed(1)} ${(Math.sin(a) * len * 0.1 + 2).toFixed(1)}`,
            stroke: GV_TEAM[3].glow, 'stroke-width': 2, opacity: 0 }, fx);
          crack.animate([{ opacity: 1 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], { duration: 600, fill: 'both' }).finished.then(() => crack.remove(), () => crack.remove());
        }
        burst(bx, floor - geo.ballR, GV_TEAM[3].glow, 14, s * 2.6);
        ballRide = true;
      } else if (name === 'ballOff' && st.ball && p) {
        // the part springs off the top of the ball with a spin; the ball drops, bounces and rolls away
        ballRide = false;
        const A = (x, y, r) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) ${r}`, bR = geo.ballR, by = geo.ballY;
        const x0 = ballAt.x, y0 = ballAt.y;
        st.ball.animate([{ transform: A(x0, y0, 'scale(1, 1) rotate(0deg)'), easing: 'cubic-bezier(.5,0,.9,.5)' },
          { transform: A(x0 - d * s, by + bR * 0.4, `scale(1.4, .6) rotate(${-d * 90}deg)`), offset: 0.42 },
          { transform: A(x0 - d * s * 1.6, by - s * 2.2, `scale(.95, 1.05) rotate(${-d * 200}deg)`), offset: 0.62, easing: 'cubic-bezier(.5,0,.9,.5)' },
          { transform: A(x0 - d * s * 2.4, by, `scale(1.15, .88) rotate(${-d * 300}deg)`), offset: 0.78 },
          { transform: A(x0 - d * s * 5, by, `scale(1, 1) rotate(${-d * 560}deg)`), opacity: 1, offset: 0.92 },
          { transform: A(x0 - d * s * 6, by, `scale(1, 1) rotate(${-d * 620}deg)`), opacity: 0 }], { duration: 1500, easing: 'linear', fill: 'forwards' });
        star(p.x, p.y + geo.ph * 0.9, s * 1.2, '#ffffff');
        ringAt(p.x, p.y + geo.ph * 0.9, GV_TEAM[3].glow, s * 0.4, s * 3, 460);
        burst(p.x, p.y + geo.ph * 0.9, GV_TEAM[3].glow, 12, s * 2.4);
      } else if (name === 'ribbon') {
        // the ribbon takes over: a wide streamer whipping round the part through the loop
        pauseIdle('ribbon');
        flareOn('ribbon');
        if (st.ribbon) st.ribbon.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' });
        ribbon.animate([{ opacity: 0 }, { opacity: 0.95 }], { duration: 200, fill: 'forwards' });
        ringAt(geo.lc.x, geo.lc.y, GV_TEAM[4].glow, geo.loopR * 0.6, geo.loopR * 2.4, 700);
      } else if (name === 'ribbonCrack' && p) {
        // and snaps it towards the slot with a crack
        star(p.x, p.y, s * 1.2, '#ffffff');
        ringAt(p.x, p.y, GV_TEAM[4].glow, s * 0.4, s * 3.2, 480);
        burst(p.x, p.y, GV_TEAM[4].glow, 12, s * 2.4);
      }
    };
    (function frame(now) {
      if (!alive) return;
      const o = stage.getBoundingClientRect(), r = pieces[0].getBoundingClientRect();
      const p = { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 };
      const prev = history[history.length - 1];
      const mv = prev ? Math.hypot(p.x - prev.x, p.y - prev.y) : 0;
      history.push(p); if (history.length > 26) history.shift();
      if (geo) {
        // where along the relay the part is: by the flight's own clock where it can be read (the route crosses
        // itself, so the nearest point can mislead), otherwise the nearest route point, searching forwards only
        let u = -1;
        if (geo.tm && pieces[0].getAnimations) {
          let an = null;
          for (const a of pieces[0].getAnimations()) {
            const d = a.effect && a.effect.getTiming ? Number(a.effect.getTiming().duration) : 0;
            // only the flight itself: the lift before it is short and already finished
            if (d >= 5000 && a.playState !== 'finished' && (!an || d > an.d)) an = { a, d };
          }
          if (an && an.a.currentTime != null) u = Math.min(1, Math.max(0, an.a.currentTime / an.d));
        }
        if (u >= 0) {
          while (idx < geo.pts.length - 1 && geo.tm[idx + 2] <= u) idx++;
        } else {
          let best = Infinity;
          for (let k = idx; k < Math.min(geo.pts.length, idx + 14); k++) {
            const d = Math.hypot(geo.pts[k].x - p.x, geo.pts[k].y - p.y);
            if (d < best) { best = d; idx = k; }
          }
        }
        const M = geo.mark;
        // the jet: a flame under the part while it climbs out of the bench
        const jet = idx <= M.launch + 1 && mv > 0.2;
        if (jet) {
          const w = r.width * 0.28, len = 46 + Math.random() * 34, by = p.y + r.height * 0.4;
          flame.setAttribute('d', `M${(p.x - w).toFixed(1)} ${by.toFixed(1)} Q${p.x.toFixed(1)} ${(by + len * 1.2).toFixed(1)} ${(p.x + w).toFixed(1)} ${by.toFixed(1)} Z`);
          core.setAttribute('d', `M${(p.x - w * 0.5).toFixed(1)} ${by.toFixed(1)} Q${p.x.toFixed(1)} ${(by + len * 0.6).toFixed(1)} ${(p.x + w * 0.5).toFixed(1)} ${by.toFixed(1)} Z`);
          flame.setAttribute('opacity', '0.95'); core.setAttribute('opacity', '1');
          if (Math.random() < 0.8) burst(p.x + (Math.random() - 0.5) * w, by + len, '#ffcf8a', 2, 20);
          if (Math.random() < 0.5) {
            const smoke = svgEl('circle', { cx: p.x + (Math.random() - 0.5) * w * 2, cy: by + len * 0.8, r: 5 + Math.random() * 6, fill: '#cfd6da', opacity: 0 }, fx);
            smoke.style.filter = 'blur(3px)';
            smoke.animate([{ opacity: 0.6, transform: 'scale(.6)' }, { opacity: 0, transform: `translate(${((Math.random() - 0.5) * 30).toFixed(0)}px, 18px) scale(2)` }],
              { duration: 700, easing: 'ease-out', fill: 'both' }).finished.then(() => smoke.remove(), () => smoke.remove());
          }
        } else { flame.setAttribute('opacity', '0'); core.setAttribute('opacity', '0'); }
        // the rope holds the part through the swing, then lets go
        if (st.ropeLine) {
          if (idx >= M.swing0 - 1 && idx <= M.swing1) {
            let d = `M${geo.anchor.x.toFixed(1)} ${geo.anchor.y.toFixed(1)} L${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
            if (idx >= M.wrap0) {
              // over the last quarter of the swing the rope wraps round the part, more turns as it goes
              const q = Math.min(1, (idx - M.wrap0 + 1) / Math.max(1, M.swing1 - M.wrap0)), turns = 1 + q * 2.5;
              const cr = geo.ph * 0.42, hh = geo.ph * 0.5, n = Math.ceil(turns * 14);
              for (let k = 0; k <= n; k++) {
                const a = k / 14 * Math.PI * 2, f = k / n;
                d += ` L${(p.x + Math.cos(a) * cr).toFixed(1)} ${(p.y - hh + f * hh * 2 + Math.sin(a) * cr * 0.35).toFixed(1)}`;
              }
            }
            st.ropeLine.setAttribute('d', d);
            act('rope', p);
            st.ropeHandle.setAttribute('x', (p.x - 2).toFixed(1)); st.ropeHandle.setAttribute('y', (p.y - 4).toFixed(1));
          } else if (idx > M.swing1) act('ropeOff', p);
        }
        if (idx >= M.clubs - 1) act('clubs', p);
        if (idx >= M.clubs2 - 1) act('clubs2', p);
        if (idx >= M.hoop) act('hoop', p);
        if (hoopRide && st.hoopFront) {
          // the hoop rides round the part through the loop, spinning about its upright axis
          const ph = (performance.now() - hoopRide) / 230 * Math.PI, sx = Math.cos(ph) * 1.1;
          const tf = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) rotate(${(Math.sin(ph * 0.5) * 14).toFixed(1)}deg) scale(${sx.toFixed(3)}, 1.1)`;
          st.hoopFront.style.transform = tf; st.hoopBack.style.transform = tf;
        }
        if (idx >= M.hoopOut) act('hoopOff', p);
        if (idx >= M.ball) act('ball', p);
        if (ballRide && st.ball) {
          // the ball sits under the part: squashed into the floor while the part presses down, carrying it up after
          const floor = geo.ballY + geo.ballR, bR = geo.ballR, topY = p.y + geo.ph * 0.9;
          let cy, sx = 1, sy = 1;
          if (topY > floor - bR * 2) { const h = Math.max(bR * 0.5, floor - topY); sy = h / (bR * 2); sx = 1 + (1 - sy) * 1.3; cy = floor - h / 2; }
          else cy = topY + bR;
          ballAt.x = p.x; ballAt.y = cy;
          st.ball.style.transform = `translate(${p.x.toFixed(1)}px, ${cy.toFixed(1)}px) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
        }
        if (idx > M.carry1) act('ballOff', p);
        if (idx >= M.ribbon) act('ribbon', p);
        if (idx >= M.loop1) act('ribbonCrack', p);
      }
      // the gem trail: a thin band of the five gem colours, and a faceted gem dropped every so often
      if (history.length > 2) {
        const h = history;
        band.forEach((path, i) => {
          let d = '';
          for (let k = 0; k < h.length; k++) {
            const a = h[Math.max(0, k - 1)], b = h[Math.min(h.length - 1, k + 1)];
            const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, age = 1 - k / (h.length - 1);
            const off = (i - 2) * 2.4 * (1 - age * 0.6);
            d += (k ? ' L' : 'M') + (h[k].x - dy / len * off).toFixed(1) + ' ' + (h[k].y + dx / len * off).toFixed(1);
          }
          path.setAttribute('d', d);
        });
        if (fired.ribbon) {
          const t = (now || performance.now()) / 1000;
          let d = '';
          for (let k = 0; k < h.length; k++) {
            const a = h[Math.max(0, k - 1)], b = h[Math.min(h.length - 1, k + 1)];
            const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, age = (h.length - 1 - k) / (h.length - 1);
            const off = Math.sin(t * 15 + k * 0.7) * (6 + age * 26);
            d += (k ? ' L' : 'M') + (h[k].x - dy / len * off).toFixed(1) + ' ' + (h[k].y + dx / len * off).toFixed(1);
          }
          ribbon.setAttribute('d', d);
        }
      }
      travelled += mv;
      if (travelled > 24) {
        travelled = 0;
        const m = GV_TEAM[gemNo++ % 5], wrap = svgEl('g', { transform: `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})` }, gems);
        const gem = gvGem(wrap, 3 + Math.random() * 2.5, m.gem);
        gem.animate([{ transform: 'scale(.3) rotate(0deg)', opacity: 1 }, { transform: 'scale(1.2) rotate(40deg)', opacity: 1, offset: 0.25 },
          { transform: `translate(${((Math.random() - 0.5) * 18).toFixed(0)}px, ${(10 + Math.random() * 16).toFixed(0)}px) scale(.6) rotate(120deg)`, opacity: 0 }],
          { duration: 900 + Math.random() * 300, easing: 'ease-out', fill: 'forwards' }).finished.then(() => wrap.remove(), () => wrap.remove());
      }
      raf = requestAnimationFrame(frame);
    })();
    return () => {
      alive = false; cancelAnimationFrame(raf);
      fx.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).finished.then(() => fx.remove(), () => fx.remove());
      if (relay) for (const l of [relay.back, relay.front]) {
        if (!l) continue;
        l.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).finished.then(() => l.remove(), () => l.remove());
      }
    };
  }

  // Goggle-V's landing (Axel's picks, 2026-12-12: "Monuments on the back wall" and "Routine finish"). The bay dims
  // and five monuments stand along the foot of the back wall, one per civilisation; their rims light in their
  // members' colours in a wave across the wall and each gem glows on top. Around the robot the five apparatus perform
  // one synchronised routine: the rope turns over and under the robot, the hoop spins down the legs and up again,
  // the ball bounces along the floor, the clubs are juggled, and the ribbon spirals up the body. Then everything
  // freezes on the final pose with a white flash, two spotlights swing in, a scoreboard drops from the ceiling and
  // flashes a perfect 10.0 with a lamp for each member, and confetti in the five colours falls. Bay units.
  const GVL = { dim: 400, mons: 250, wave: 190, routine: 1500, run: 2900, hold: 1700, out: 900 };
  function gvLanding({ robot, bbox }) {
    const { bay, vb } = bayBox(robot);
    const T = GVL, anims = [], keep = a => (anims.push(a), a);
    const tFreeze = T.routine + T.run, tEnd = tFreeze + T.hold;
    const room = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    bay.insertBefore(room, robot);
    const front = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none', fill: 'none' }, robot);
    const fade = (node, t0, dur, to, from = 0) => keep(node.animate([{ opacity: from }, { opacity: to }], { delay: t0, duration: dur, easing: 'ease-in-out', fill: 'both' }));
    fade(svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: '#050813' }, room), 0, T.dim, 0.62);
    // the monuments along the foot of the back wall
    const base = vb.y + vb.height * 0.9;
    const xs = [0.1, 0.28, 0.5, 0.72, 0.9], hs = [0.14, 0.16, 0.17, 0.14, 0.16];
    GV_TEAM.forEach((m, i) => {
      const x = vb.x + vb.width * xs[i], h = vb.height * hs[i], d = gvMonument(m.civ, x, base, h), t = T.mons + i * T.wave;
      const g = svgEl('g', {}, room);
      fade(svgEl('path', { d, fill: '#0d1324' }, g), t - 150, 400, 0.95);
      const halo = svgEl('path', { d, stroke: m.glow, 'stroke-width': 9, fill: 'none', 'stroke-linejoin': 'round' }, g);
      halo.style.filter = 'blur(6px)';
      fade(halo, t + 300, 600, 0.6);
      const rim = svgEl('path', { d, stroke: m.glow, 'stroke-width': 2.4, fill: 'none', 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, g);
      keep(rim.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { delay: t, duration: 800, easing: 'ease-in-out', fill: 'both' }));
      const glowFloor = svgEl('ellipse', { cx: x, cy: base + 4, rx: h * 0.55, ry: 6, fill: m.glow }, g);
      glowFloor.style.filter = 'blur(4px)';
      fade(glowFloor, t + 400, 500, 0.45);
      const gw = svgEl('g', { transform: `translate(${x.toFixed(1)} ${(base - h - 12).toFixed(1)})` }, g);
      const gem = gvGem(gw, 7, m.gem);
      gem.style.transformBox = 'fill-box'; gem.style.transformOrigin = 'center';
      keep(gem.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.6)', offset: 0.5 }, { opacity: 1, transform: 'scale(1)' }],
        { delay: t + 700, duration: 450, easing: 'ease-out', fill: 'both' }));
    });

    // the routine round the robot, in robot units (the robot shares the bay's box)
    const cx = 200, headY = 40, footY = Math.max(bbox.y + bbox.height, 470), legY = bbox.y + bbox.height * 0.5;
    const w = Math.max(bbox.width * 0.75, 70);
    const sz = 16, R0 = T.routine, D = T.run;
    const runOpts = extra => Object.assign({ delay: R0, duration: D, fill: 'both' }, extra || {});
    const placed = (kind, m, scale, parent) => { const g = svgEl('g', {}, parent || front); gvApparatus(kind, g, sz * (scale || 1), m); return g; };
    // rope: turns over and under the robot, held at both sides; ends held up over the head in a V
    const ropeG = svgEl('g', {}, front);
    const rL = cx - w - 26, rR = cx + w + 26, rY = (headY + footY) / 2, span = (footY - headY) / 2 + 30;
    svgEl('path', { d: `M${rL} ${rY} Q${cx} ${rY - span * 2} ${rR} ${rY}`, stroke: GV_TEAM[0].glow, 'stroke-width': 4, 'stroke-linecap': 'round' }, ropeG);
    for (const x of [rL, rR]) svgEl('rect', { x: x - 3, y: rY - 7, width: 6, height: 14, rx: 2, fill: '#f4f4f4' }, ropeG);
    ropeG.style.transformBox = 'view-box'; ropeG.style.transformOrigin = `${cx}px ${rY}px`;
    const ropeFrames = [];
    for (let k = 0; k <= 20; k++) {
      const u = k / 20, turns = 3;
      ropeFrames.push({ transform: `scale(1, ${Math.cos(u * turns * Math.PI * 2).toFixed(3)})`, opacity: u < 0.04 ? 0 : 1, offset: u });
    }
    // the rope ends held up in an arc over the head
    ropeFrames[ropeFrames.length - 1] = { transform: 'scale(1, 0.85)', opacity: 1, offset: 1 };
    ropeFrames[0].opacity = 0;
    keep(ropeG.animate(ropeFrames, runOpts({ easing: 'linear' })));
    // what the robot wears (the hoop round its hips, the ribbon round its body) jumps with it
    const jumper = svgEl('g', {}, front);
    // hoop: spins down the legs and back up to the hip
    const hoopG = svgEl('g', {}, jumper);
    svgEl('ellipse', { cx: 0, cy: 0, rx: w * 0.95, ry: 10, stroke: GV_TEAM[2].glow, 'stroke-width': 4.5 }, hoopG);
    svgEl('ellipse', { cx: 0, cy: 0, rx: w * 0.95, ry: 10, stroke: '#ffffff', 'stroke-width': 1.4, 'stroke-dasharray': '10 14' }, hoopG);
    const hoopFrames = [];
    for (let k = 0; k <= 16; k++) {
      const u = k / 16, y = legY - 40 + (footY - 30 - (legY - 40)) * Math.sin(u * Math.PI);
      hoopFrames.push({ transform: `translate(${cx}px, ${y.toFixed(1)}px) rotate(${(Math.sin(u * Math.PI * 4) * 8).toFixed(1)}deg)`, opacity: u < 0.05 ? 0 : 1, offset: u });
    }
    hoopFrames[0].opacity = 0;
    keep(hoopG.animate(hoopFrames, runOpts({ easing: 'ease-in-out' })));
    // ball: bounces along the floor from one side to the other, then rests at the right foot
    const ballG = placed('ball', GV_TEAM[3], 1.1);
    const ballFrames = [], bx0 = vb.x + vb.width * 0.08, bx1 = cx + w + 34, fy = Math.min(vb.y + vb.height * 0.97, footY + 14);
    for (let k = 0; k <= 30; k++) {
      const u = k / 30, x = bx0 + (bx1 - bx0) * (1 - Math.pow(1 - u, 1.4)), hop = Math.abs(Math.sin(u * Math.PI * 3.5)) * 70 * (1 - u);
      ballFrames.push({ transform: `translate(${x.toFixed(1)}px, ${(fy - hop).toFixed(1)}px) rotate(${(u * 540).toFixed(0)}deg)`, opacity: u < 0.04 ? 0 : 1, offset: u });
    }
    ballFrames[0].opacity = 0;
    keep(ballG.animate(ballFrames, runOpts({ easing: 'linear' })));
    // clubs: juggled up and down on the left, then crossed high
    const clubA = placed('clubs', GV_TEAM[1], 0.8), jx = cx - w - 40, jy = (headY + footY) * 0.5 - 30;
    const clubFrames = [];
    for (let k = 0; k <= 24; k++) {
      const u = k / 24, toss = Math.abs(Math.sin(u * Math.PI * 4)) * 90, sway = Math.sin(u * Math.PI * 8) * 12;
      clubFrames.push({ transform: `translate(${(jx + sway).toFixed(1)}px, ${(jy - toss).toFixed(1)}px) rotate(${(u * 1080).toFixed(0)}deg)`, opacity: u < 0.04 ? 0 : 1, offset: u });
    }
    clubFrames[0].opacity = 0;
    clubFrames[clubFrames.length - 1] = { transform: `translate(${jx}px, ${jy - 60}px) rotate(1080deg)`, opacity: 1, offset: 1 };
    keep(clubA.animate(clubFrames, runOpts({ easing: 'linear' })));
    // ribbon: spirals up the body, drawn from the feet to the head
    let spiral = '';
    for (let k = 0; k <= 80; k++) {
      const u = k / 80, y = footY - (footY - headY) * u, a = u * Math.PI * 9, rx = w * (1.15 - u * 0.4);
      spiral += (k ? ' L' : 'M') + (cx + Math.cos(a) * rx).toFixed(1) + ' ' + (y + Math.sin(a) * 9).toFixed(1);
    }
    const rib = svgEl('path', { d: spiral, stroke: GV_TEAM[4].glow, 'stroke-width': 4, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '0.35 1', 'stroke-dashoffset': 0.35 }, jumper);
    keep(rib.animate([{ strokeDashoffset: 0.35, opacity: 0 }, { strokeDashoffset: 0.3, opacity: 1, offset: 0.05 }, { strokeDashoffset: -0.62, opacity: 1 }], runOpts({ easing: 'ease-in-out' })));
    const stick = placed('ribbon', GV_TEAM[4], 0.9, jumper);
    keep(stick.animate([{ transform: `translate(${cx + w + 30}px, ${footY}px)`, opacity: 0 }, { transform: `translate(${cx + w + 30}px, ${footY - 20}px)`, opacity: 1, offset: 0.08 },
      { transform: `translate(${cx + w + 24}px, ${headY + 110}px) rotate(20deg)`, opacity: 1 }], runOpts({ easing: 'ease-in-out' })));

    // the stuck landing (Axel's pick): the robot crouches, jumps the rope on its last pass under its feet and comes
    // down planted, squashing on the landing, with a ring of dust and a flash on the floor; then the freeze
    const tJump = R0 + D * 5 / 6, J0 = tJump - 480, JD = 900;
    const jumpH = Math.min(84, (footY - headY) * 0.2), at = t => +((t - J0) / JD).toFixed(4);
    const jumpFrames = (withSquash) => [
      { transform: `translate(0px, 0px)${withSquash ? ' scale(1, 1)' : ''}`, offset: 0, easing: 'ease-in-out' },
      { transform: `translate(0px, 0px)${withSquash ? ' scale(1.05, .88)' : ''}`, offset: at(tJump - 290), easing: 'ease-out' },
      { transform: `translate(0px, ${(-jumpH * 0.3).toFixed(1)}px)${withSquash ? ' scale(.95, 1.08)' : ''}`, offset: at(tJump - 190), easing: 'cubic-bezier(.2,.7,.4,1)' },
      { transform: `translate(0px, ${(-jumpH).toFixed(1)}px)${withSquash ? ' scale(1, 1)' : ''}`, offset: at(tJump), easing: 'cubic-bezier(.6,0,.85,.45)' },
      { transform: `translate(0px, 0px)${withSquash ? ' scale(1.08, .86)' : ''}`, offset: at(tJump + 220), easing: 'ease-out' },
      { transform: `translate(0px, 0px)${withSquash ? ' scale(.98, 1.03)' : ''}`, offset: at(tJump + 330), easing: 'ease-in-out' },
      { transform: `translate(0px, 0px)${withSquash ? ' scale(1, 1)' : ''}`, offset: 1 }];
    const body = (robot.children ? Array.from(robot.children) : []).filter(n => n.getAttribute && n.getAttribute('data-part-number'));
    body.forEach(part => {
      part.style.transformBox = 'view-box'; part.style.transformOrigin = `${cx}px ${footY}px`;
      keep(part.animate(jumpFrames(true), { delay: J0, duration: JD, fill: 'none' }));
    });
    keep(jumper.animate(jumpFrames(false), { delay: J0, duration: JD, fill: 'none' }));
    const tLand = tJump + 220;
    const dustRing = svgEl('ellipse', { cx, cy: footY + 4, rx: w * 0.55, ry: 6, stroke: '#eadfc6', 'stroke-width': 3, opacity: 0 }, front);
    dustRing.style.transformBox = 'fill-box'; dustRing.style.transformOrigin = 'center';
    keep(dustRing.animate([{ opacity: 0.95, transform: 'scale(.7)' }, { opacity: 0, transform: 'scale(3, 2.2)' }], { delay: tLand, duration: 700, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'forwards' }));
    const thud = svgEl('ellipse', { cx, cy: footY + 4, rx: w * 0.8, ry: 9, fill: GV_AQUA, opacity: 0 }, front);
    thud.style.filter = 'blur(5px)';
    keep(thud.animate([{ opacity: 0 }, { opacity: 0.8, offset: 0.1 }, { opacity: 0 }], { delay: tLand, duration: 600, easing: 'ease-out', fill: 'both' }));
    for (let k = 0; k < 14; k++) {
      const side = k % 2 ? 1 : -1, dust = svgEl('circle', { cx: cx + side * w * (0.2 + Math.random() * 0.35), cy: footY, r: 4 + Math.random() * 6, fill: '#d8ccb2', opacity: 0 }, front);
      dust.style.filter = 'blur(3px)';
      keep(dust.animate([{ opacity: 0.85, transform: 'translate(0px, 0px) scale(.5)' }, { opacity: 0, transform: `translate(${(side * (24 + Math.random() * 60)).toFixed(0)}px, ${(-6 - Math.random() * 22).toFixed(0)}px) scale(2.2)` }],
        { delay: tLand + Math.random() * 60, duration: 750 + Math.random() * 300, easing: 'ease-out', fill: 'forwards' }));
    }

    // the freeze: a white flash, everything holds the pose, the spotlights swing in
    const flash = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: '#ffffff' }, room);
    keep(flash.animate([{ opacity: 0 }, { opacity: 0.55, offset: 0.12 }, { opacity: 0 }], { delay: tFreeze, duration: 500, easing: 'ease-out', fill: 'both' }));
    const aim = { x: cx, y: (headY + footY) / 2 };
    [vb.x + vb.width * 0.15, vb.x + vb.width * 0.85].forEach((sx, si) => {
      const len = Math.hypot(aim.x - sx, aim.y - vb.y) + 120;
      const cone = svgEl('path', { d: `M${sx - 10} ${vb.y} L${sx + 10} ${vb.y} L${sx + 80} ${vb.y + len} L${sx - 80} ${vb.y + len} Z`, fill: '#fff4d6' }, room);
      const toward = Math.atan2(aim.x - sx, aim.y - vb.y) * 180 / Math.PI;
      cone.style.transformBox = 'view-box'; cone.style.transformOrigin = `${sx}px ${vb.y}px`;
      keep(cone.animate([{ opacity: 0, transform: `rotate(${-toward + (si ? 30 : -30)}deg)` }, { opacity: 0.32, transform: `rotate(${-toward}deg)`, offset: 0.35 },
        { opacity: 0.32, transform: `rotate(${-toward}deg)`, offset: 0.85 }, { opacity: 0, transform: `rotate(${-toward}deg)` }],
        { delay: tFreeze - 200, duration: T.hold + 400, easing: 'ease-out', fill: 'both' }));
    });
    // a ring of light round the pose
    const pose = svgEl('ellipse', { cx, cy: aim.y, rx: w + 60, ry: (footY - headY) / 2 + 30, stroke: GV_AQUA, 'stroke-width': 3 }, front);
    pose.style.transformBox = 'fill-box'; pose.style.transformOrigin = 'center';
    keep(pose.animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 0.9, transform: 'scale(1)', offset: 0.2 }, { opacity: 0, transform: 'scale(1.3)' }],
      { delay: tFreeze, duration: 800, easing: 'ease-out', fill: 'both' }));

    // the scoreboard drops from the ceiling and flashes a perfect 10.0
    const bw = Math.min(170, vb.width * 0.46), bh = 58, bx = cx - bw / 2, byTop = vb.y + 10;
    const board = svgEl('g', {}, room);
    svgEl('rect', { x: bx, y: byTop, width: bw, height: bh, rx: 5, fill: '#090c14', stroke: GV_AQUA, 'stroke-width': 2.5 }, board);
    svgEl('line', { x1: bx + 22, y1: vb.y - 40, x2: bx + 22, y2: byTop, stroke: '#9aa3ad', 'stroke-width': 1.5 }, board);
    svgEl('line', { x1: bx + bw - 22, y1: vb.y - 40, x2: bx + bw - 22, y2: byTop, stroke: '#9aa3ad', 'stroke-width': 1.5 }, board);
    const digits = svgEl('text', { x: cx, y: byTop + 38, 'text-anchor': 'middle', 'font-family': "'Courier New', ui-monospace, monospace", 'font-weight': 700, 'font-size': 34, fill: '#ffe86a', 'letter-spacing': 3 }, board);
    digits.textContent = '10.0';
    const digitGlow = digits.cloneNode(true);
    digitGlow.setAttribute('fill', '#ffb020'); digitGlow.style.filter = 'blur(4px)';
    board.insertBefore(digitGlow, digits);
    GV_TEAM.forEach((m, i) => {
      const lamp = svgEl('circle', { cx: bx + bw * (0.18 + i * 0.16), cy: byTop + bh - 8, r: 3.2, fill: m.glow, opacity: 0 }, board);
      keep(lamp.animate([{ opacity: 0 }, { opacity: 1 }], { delay: tFreeze + 750 + i * 90, duration: 120, fill: 'both' }));
    });
    keep(board.animate([{ opacity: 0, transform: `translateY(${-bh - 20}px)` }, { opacity: 1, transform: 'translateY(6px)', offset: 0.7 }, { opacity: 1, transform: 'translateY(0px)' }],
      { delay: tFreeze + 100, duration: 500, easing: 'cubic-bezier(.3,.7,.3,1.2)', fill: 'both' }));
    keep(digits.animate([{ opacity: 1 }, { opacity: 0.15, offset: 0.2 }, { opacity: 1, offset: 0.4 }, { opacity: 0.15, offset: 0.6 }, { opacity: 1 }],
      { delay: tFreeze + 650, duration: 600, fill: 'none' }));

    // confetti in the five colours
    for (let i = 0; i < 56; i++) {
      const x = vb.x + vb.width * (0.15 + Math.random() * 0.7), y = vb.y + vb.height * (0.1 + Math.random() * 0.25);
      const bit = svgEl('rect', { x: -4, y: -2, width: 8, height: 4, fill: GOGGLE_COLOURS[i % 5] }, front);
      const drift = (Math.random() - 0.5) * 120, fall = 160 + Math.random() * 220, spin = (Math.random() - 0.5) * 900;
      keep(bit.animate([{ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(0deg)`, opacity: 0 },
        { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(0deg)`, opacity: 1, offset: 0.05 },
        { transform: `translate(${(x + drift).toFixed(1)}px, ${(y + fall).toFixed(1)}px) rotate(${spin.toFixed(0)}deg)`, opacity: 0 }],
        { delay: tFreeze + 300 + Math.random() * 300, duration: 1500 + Math.random() * 500, easing: 'cubic-bezier(.25,.6,.5,1)', fill: 'both' }));
    }

    // the routine ends: the apparatus and the board fade, the monuments dim and the bay comes back
    const out = { delay: tEnd, duration: T.out, easing: 'ease-in-out', fill: 'forwards' };
    keep(front.animate([{ opacity: 1 }, { opacity: 0 }], out));
    keep(room.animate([{ opacity: 1 }, { opacity: 0 }], out));
    return Promise.allSettled(anims.map(a => a.finished)).then(() => { room.remove(); front.remove(); });
  }

  // click: the five apparatus, the ruins and the visor over the page; flight: the launch pad and the team relay through
  // the apparatus with a gem trail; landing: the monuments and the routine finish with a 10.0 board (Axel's picks, 2026-12-12)
  themes['goggle-v'] = { charge: gvClick, flight: { cue: gvLaunchCue, route: gvRelayRoute, duration: GVF_RIDE, wake: false, easing: 'linear', trail: gvRelayTrail, land: gvLanding } };
})(typeof window !== 'undefined' ? window : globalThis);
