// Flashman (1986): the supernova click, the warp jumps of the flight and the star constellation landing.
// Registers its theme in SentaiKeyTurnKit.themes; keys/key-turn.js plays it (see docs/DESIGN.md, "Part install").
(function (root) {
  'use strict';
  const { themes, svgEl, bayBox, pageLayer, randomId } = root.SentaiKeyTurnKit;

  // Flashman (Axel, 2026-12-11). Click, "star map, then supernova": the five members' home stars light one by one far
  // out across the page, joined by a faint constellation line, and each one calls to its own star on the key. They fly
  // home into the ring, the burst collapses to a point, then goes supernova: a ring of light sweeps the page with the
  // five colours riding behind it. The emblem's children follow the part order in keys/vector-keys.js: the ring
  // (two paths), the burst, the inner burst, the core, then the five team stars.
  const FM_TEAM = ['#ff3b2f', '#2fbf5a', '#2f86ff', '#ffd23a', '#ff5fa8'];
  const FM_NOVA = 5, FM_CORE = 4, FM_C = [120, 106], FM_R = 58;
  const FM = { lead: 300, beat: 420, close: 300, fly: 800, stagger: 70, collapse: 900, hold: 220, burst: 1100 };
  function fmStarPath(r, n = 5, inner = r * 0.42) {
    let d = '';
    for (let k = 0; k < n * 2; k++) {
      const a = (-90 + k * 180 / n) * Math.PI / 180, rr = k % 2 ? inner : r;
      d += (k ? ' L' : 'M') + (Math.cos(a) * rr).toFixed(1) + ' ' + (Math.sin(a) * rr).toFixed(1);
    }
    return d + ' Z';
  }
  async function supernovaClick({ rotor, face, layer }) {
    fmDropChart();
    const emblem = layer(face, 'emblem');
    const kids = emblem ? Array.from(emblem.children) : [];
    if (kids.length < FM_NOVA + 5) return;
    const nova = svgEl('g', {});
    emblem.insertBefore(nova, kids[0]);
    kids.slice(0, FM_NOVA).forEach(k => nova.appendChild(k));
    const core = kids[FM_CORE], stars = kids.slice(FM_NOVA, FM_NOVA + 5);
    const at = (node, x, y) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = `${x}px ${y}px`; return node; };
    at(nova, ...FM_C);
    const homes = stars.map((s, i) => {
      const a = (-90 + i * 72) * Math.PI / 180;
      return [FM_C[0] + Math.cos(a) * FM_R, FM_C[1] + Math.sin(a) * FM_R];
    });
    stars.forEach((s, i) => at(s, ...homes[i]));
    // until its member comes home, each star keeps the bare metal of the unfinished key
    const bareStar = rotor.querySelector('.kt-before svg [id$="-emblem"]');
    const bare = (bareStar && bareStar.children[FM_NOVA] && bareStar.children[FM_NOVA].getAttribute('fill')) || '#9aa3a6';
    const coreFill = core.getAttribute('fill') || '#fff6dc';
    const anims = [];
    const keep = a => { anims.push(a); return a; };
    stars.forEach(s => keep(s.animate([{ fill: bare }, { fill: bare }], { duration: 1, fill: 'forwards' })));

    const overlay = svgEl('svg', { viewBox: '0 0 240 545', 'aria-hidden': 'true' }, rotor);
    overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    // waits run on an animation, so the preview's slow motion slows them too
    const wait = ms => overlay.animate([{ opacity: 1 }, { opacity: 1 }], { duration: ms }).finished;
    const page = pageLayer();
    const box = rotor.getBoundingClientRect();
    const toPage = (x, y) => [box.left + box.width * x / 240, box.top + box.height * y / 545];
    const [kx, ky] = toPage(...FM_C);
    const vw = typeof innerWidth === 'number' ? innerWidth : 800, vh = typeof innerHeight === 'number' ? innerHeight : 600;
    const S = Math.max(9, Math.min(vw, vh) * 0.026);              // a star's radius out on the page
    const homeScale = Math.max(0.05, box.width * 10 / 240 / S);   // the same star at the key's size
    const T = (x, y, s = 1, extra = '') => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)${extra} scale(${s})`;
    const pin = node => { node.style.transformBox = 'view-box'; node.style.transformOrigin = '0px 0px'; return node; };
    let chart = null, chartAt = null;  // the star chart, kept after the click for the flight
    try {
      // 1. The star map: each member's home star lights far out on the page, in the same direction as its star on
      //    the key, and a faint line links it to the one before. Its star on the key answers with a ping.
      const spread = [1, 0.9, 1.08, 0.94, 1.04], nudge = [0, 7, -5, 6, -4], M = S * 2.6;
      const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
      const sky = homes.map((h, i) => {
        const a = (-90 + i * 72 + nudge[i]) * Math.PI / 180;
        return [clamp(kx + Math.cos(a) * vw * 0.38 * spread[i], M, vw - M), clamp(ky + Math.sin(a) * vh * 0.32 * spread[i], M, vh - M)];
      });
      let links = null, lights = [];
      if (page) {
        // the star chart: the page becomes a sky map around the key, rings and hour lines drawing in with dim stars,
        // so the five home stars light in a real sky; it stays up after the click and the flight takes it over
        const far = Math.hypot(Math.max(kx, vw - kx), Math.max(ky, vh - ky)), step = Math.max(40, Math.min(vw, vh) * 0.14);
        chart = svgEl('g', { fill: 'none', stroke: '#a9bcff', 'stroke-width': 1 }, page);
        chartAt = { kx, ky, step, far };
        for (let k = 1; k * step < far + step; k++) {
          const ring = svgEl('circle', { cx: kx, cy: ky, r: k * step, opacity: k % 2 ? 0.22 : 0.14, pathLength: 100, 'stroke-dasharray': k % 2 ? '100 100' : '0.6 1.4' }, chart);
          if (k % 2) keep(ring.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: 900, delay: 60 * k, easing: 'ease-out', fill: 'both' }));
          else keep(ring.animate([{ opacity: 0 }, { opacity: 0.14 }], { duration: 600, delay: 60 * k, fill: 'both' }));
        }
        for (let k = 0; k < 12; k++) {
          const a = k * 30 * Math.PI / 180, r0 = step * 0.6;
          const hour = svgEl('path', { d: `M${(kx + Math.cos(a) * r0).toFixed(1)} ${(ky + Math.sin(a) * r0).toFixed(1)} L${(kx + Math.cos(a) * far).toFixed(1)} ${(ky + Math.sin(a) * far).toFixed(1)}`,
            opacity: 0.13, pathLength: 100, 'stroke-dasharray': '100 100' }, chart);
          keep(hour.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: 800, delay: 120 + k * 35, easing: 'ease-out', fill: 'both' }));
        }
        for (let k = 0; k < 70; k++) {
          const op = 0.25 + Math.random() * 0.55, dim = svgEl('circle', { cx: Math.random() * vw, cy: Math.random() * vh, r: 0.6 + Math.random() * 1.1, fill: '#fff6dc', stroke: 'none', opacity: 0 }, chart);
          keep(dim.animate([{ opacity: 0 }, { opacity: op, offset: 0.3 }, { opacity: op * 0.4, offset: 0.6 }, { opacity: op }], { duration: 1600 + Math.random() * 900, delay: Math.random() * 700, fill: 'forwards' }));
        }

        links = svgEl('g', { fill: 'none', stroke: '#fff6dc', 'stroke-width': 1.4, 'stroke-linecap': 'round', opacity: 0.55 }, page);
        lights = sky.map(([x, y], i) => {
          const g = pin(svgEl('g', { opacity: 0 }, page));
          g.style.transform = T(x, y, 0);
          const cross = svgEl('path', { d: `M${-S * 2.4} 0 H${S * 2.4} M0 ${-S * 2.4} V${S * 2.4}`, stroke: FM_TEAM[i], 'stroke-width': 1.2, opacity: 0.8 }, g);
          svgEl('circle', { r: S * 1.7, fill: 'none', stroke: FM_TEAM[i], 'stroke-width': 1, opacity: 0.45 }, g);
          svgEl('path', { d: fmStarPath(S), fill: FM_TEAM[i], stroke: '#fff6dc', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, g);
          const eye = svgEl('circle', { r: S * 0.28, fill: '#ffffff' }, g);
          return { g, cross, eye, x, y };
        });
      }
      const link = (a, b, delay) => {
        const [x1, y1] = sky[a], [x2, y2] = sky[b], L = Math.hypot(x2 - x1, y2 - y1) || 1;
        const p = svgEl('path', { d: `M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}` }, links);
        p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
        keep(p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 380, delay, easing: 'ease-out', fill: 'both' }));
        // a glint rides the head of the line as it draws, and burns out as it reaches the next star
        const glint = pin(svgEl('g', { opacity: 0 }, page));
        svgEl('circle', { r: S * 0.9, fill: '#fff6dc', opacity: 0.35 }, glint);
        svgEl('path', { d: `M${-S * 1.3} 0 H${S * 1.3} M0 ${-S * 1.3} V${S * 1.3}`, stroke: '#ffffff', 'stroke-width': 1, opacity: 0.9 }, glint);
        svgEl('circle', { r: S * 0.3, fill: '#ffffff' }, glint);
        keep(glint.animate([{ opacity: 0, transform: T(x1, y1, 0.6) }, { opacity: 1, transform: T(x1, y1, 1), offset: 0.04 },
          { opacity: 1, transform: T(x2, y2, 1), offset: 0.9 }, { opacity: 0, transform: T(x2, y2, 1.5) }], { duration: 420, delay, easing: 'ease-out', fill: 'both' }));
      };
      for (let i = 0; i < 5; i++) {
        const delay = FM.lead + i * FM.beat;
        if (page) {
          const { g, cross, eye, x, y } = lights[i];
          keep(g.animate([{ opacity: 0, transform: T(x, y, 0) }, { opacity: 1, transform: T(x, y, 1.6), offset: 0.35 }, { opacity: 1, transform: T(x, y, 1) }],
            { duration: 520, delay, easing: 'ease-out', fill: 'both' }));
          keep(cross.animate([{ opacity: 0.8 }, { opacity: 0.25 }, { opacity: 0.8 }], { duration: 700, delay: delay + 520, iterations: 3 }));
          // while it waits for the others, the star twinkles, each at its own pace
          keep(eye.animate([{ opacity: 1 }, { opacity: 0.25, offset: 0.4 }, { opacity: 1 }], { duration: 430 + i * 47, delay: delay + 520, iterations: 5, easing: 'ease-in-out' }));
          if (i) link(i - 1, i, delay);
        }
        const ping = at(svgEl('circle', { cx: homes[i][0], cy: homes[i][1], r: 12, fill: 'none', stroke: FM_TEAM[i], 'stroke-width': 2.4, opacity: 0 }, overlay), ...homes[i]);
        keep(ping.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(.8)', offset: 0.2 }, { opacity: 0, transform: 'scale(1.7)' }],
          { duration: 560, delay: delay + 120, easing: 'ease-out', fill: 'both' }));
      }
      if (page) link(4, 0, FM.lead + 5 * FM.beat);
      await wait(FM.lead + 5 * FM.beat + FM.close);

      // 2. Homecoming: the constellation lets go and the five stars fly into the ring, each lighting its own star.
      if (links) keep(links.animate([{ opacity: 0.55 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }));
      stars.forEach((s, i) => {
        const arrive = i * FM.stagger + FM.fly * 0.9;
        if (page) {
          const { g, x, y } = lights[i], [hx, hy] = toPage(...homes[i]);
          // a comet tail in the member's colour follows the star in; its head rides the star the whole way
          const D = Math.hypot(hx - x, hy - y) || 1, tl = Math.min(D * 0.55, S * 18);
          for (const [w, op] of [[S * 1.1, 0.22], [S * 0.36, 0.9]]) {
            const tail = svgEl('path', { d: `M${x.toFixed(1)} ${y.toFixed(1)} L${hx.toFixed(1)} ${hy.toFixed(1)}`, fill: 'none', stroke: FM_TEAM[i], 'stroke-width': w, opacity: 0 });
            page.insertBefore(tail, lights[0].g);
            tail.style.strokeDasharray = `${tl.toFixed(1)} ${(D + tl).toFixed(1)}`;
            keep(tail.animate([{ strokeDashoffset: tl }, { strokeDashoffset: tl - D, offset: 0.9 }, { strokeDashoffset: -D }],
              { duration: FM.fly, delay: i * FM.stagger, easing: 'cubic-bezier(.55,0,.8,.6)', fill: 'both' }));
            keep(tail.animate([{ opacity: 0 }, { opacity: op, offset: 0.06 }, { opacity: op, offset: 0.75 }, { opacity: 0, offset: 0.95 }, { opacity: 0 }],
              { duration: FM.fly, delay: i * FM.stagger, fill: 'both' }));
          }
          keep(g.animate([{ opacity: 1, transform: T(x, y, 1) }, { opacity: 1, transform: T(hx, hy, homeScale), offset: 0.9 }, { opacity: 0, transform: T(hx, hy, homeScale) }],
            { duration: FM.fly, delay: i * FM.stagger, easing: 'cubic-bezier(.55,0,.8,.6)', fill: 'forwards' }));
        }
        keep(s.animate([{ fill: bare, transform: 'scale(1)' }, { fill: '#ffffff', transform: 'scale(1.8)', offset: 0.3 }, { fill: FM_TEAM[i], transform: 'scale(1)' }],
          { duration: 420, delay: arrive, easing: 'ease-out', fill: 'forwards' }));
      });
      await wait(4 * FM.stagger + FM.fly + 120);

      // 3. Collapse: the burst falls in on itself and the five stars are pulled toward it; a ring of light closes in.
      //    The page dims, and specks of light from all over the screen are dragged into the key.
      let dimmer = null;
      if (page) {
        dimmer = svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: '#040716', opacity: 0 });
        page.insertBefore(dimmer, page.firstChild);
        keep(dimmer.animate([{ opacity: 0 }, { opacity: 0.5 }], { duration: FM.collapse, easing: 'ease-in', fill: 'forwards' }));
        if (chart) keep(chart.animate([{ opacity: 1 }, { opacity: 0.55 }], { duration: FM.collapse, fill: 'forwards' }));
        for (let k = 0; k < 48; k++) {
          const x = Math.random() * vw, y = Math.random() * vh, d0 = Math.random() * FM.collapse * 0.35;
          const speck = pin(svgEl('circle', { r: 1.1 + Math.random() * 1.7, fill: k % 4 ? '#fff6dc' : FM_TEAM[k % 5], opacity: 0 }, page));
          keep(speck.animate([{ opacity: 0, transform: T(x, y, 1) }, { opacity: 1, transform: T(x, y, 1.2), offset: 0.15 },
            { opacity: 1, transform: T(kx, ky, 0.5), offset: 0.94 }, { opacity: 0, transform: T(kx, ky, 0.2) }],
            { duration: FM.collapse - d0, delay: d0, easing: 'cubic-bezier(.6,0,.95,.5)', fill: 'both' }));
        }
      }
      const pull = homes.map(([hx, hy]) => [(FM_C[0] - hx) * 0.35, (FM_C[1] - hy) * 0.35]);
      keep(nova.animate([{ transform: 'scale(1) rotate(0deg)' }, { transform: 'scale(.22) rotate(40deg)' }],
        { duration: FM.collapse, easing: 'cubic-bezier(.6,0,.9,.6)', fill: 'forwards' }));
      keep(core.animate([{ fill: coreFill }, { fill: '#ffffff' }], { duration: FM.collapse, fill: 'forwards' }));
      stars.forEach((s, i) => keep(s.animate([{ transform: 'translate(0px, 0px) scale(1)' }, { transform: `translate(${pull[i][0].toFixed(1)}px, ${pull[i][1].toFixed(1)}px) scale(.75)` }],
        { duration: FM.collapse, easing: 'ease-in', fill: 'forwards' })));
      const R0 = Math.max(80, Math.min(vw, vh) * 0.45);
      if (page) [0, 140].forEach(delay => {
        const ring = pin(svgEl('circle', { r: R0, fill: 'none', stroke: '#FFE08A', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, page));
        keep(ring.animate([{ opacity: 0, transform: T(kx, ky, 1) }, { opacity: 0.8, transform: T(kx, ky, 0.7), offset: 0.3 }, { opacity: 1, transform: T(kx, ky, 0.03) }],
          { duration: FM.collapse - delay, delay, easing: 'ease-in', fill: 'both' }));
      });
      await wait(FM.collapse);
      // a held beat: the point trembles
      keep(nova.animate([{ transform: 'scale(.22) rotate(40deg)' }, { transform: 'scale(.27) rotate(40deg)' }, { transform: 'scale(.19) rotate(40deg)' }, { transform: 'scale(.22) rotate(40deg)' }],
        { duration: FM.hold, fill: 'forwards' }));
      await wait(FM.hold);

      // 4. Supernova: the burst blows back out past its own size and settles, the stars spring back to the ring,
      //    the marks flash the five colours, and a ring of light sweeps the whole page with the colours behind it.
      keep(nova.animate([{ transform: 'scale(.22) rotate(40deg)' }, { transform: 'scale(1.3) rotate(-8deg)', offset: 0.28 },
        { transform: 'scale(.95) rotate(2deg)', offset: 0.55 }, { transform: 'scale(1) rotate(0deg)' }], { duration: 900, easing: 'ease-out', fill: 'forwards' }));
      keep(core.animate([{ fill: '#ffffff' }, { fill: '#ffffff', offset: 0.3 }, { fill: coreFill }], { duration: 900, fill: 'forwards' }));
      stars.forEach((s, i) => keep(s.animate([{ transform: `translate(${pull[i][0].toFixed(1)}px, ${pull[i][1].toFixed(1)}px) scale(.75)` },
        { transform: `translate(${(-pull[i][0] * 0.3).toFixed(1)}px, ${(-pull[i][1] * 0.3).toFixed(1)}px) scale(1.25)`, offset: 0.3 },
        { transform: 'translate(0px, 0px) scale(1)' }], { duration: 900, easing: 'ease-out', fill: 'forwards' })));
      const flash = at(svgEl('circle', { cx: FM_C[0], cy: FM_C[1], r: 60, fill: '#fffbe6', opacity: 0 }, overlay), ...FM_C);
      keep(flash.animate([{ opacity: 0.95, transform: 'scale(.1)' }, { opacity: 0, transform: 'scale(1.5)' }], { duration: 480, easing: 'ease-out', fill: 'forwards' }));
      const marks = Array.from((layer(face, 'marks') || { children: [] }).children);
      marks.forEach((mark, m) => {
        at(mark, +mark.getAttribute('cx') || 120, +mark.getAttribute('cy') || 178);
        keep(mark.animate([{ fill: FM_TEAM[m % 5], transform: 'scale(1.4)' }, { fill: FM_TEAM[m % 5], transform: 'scale(1)', offset: 0.6 }],
          { duration: 900, delay: m * 60, easing: 'ease-out' }));
      });
      if (page) {
        if (dimmer) keep(dimmer.animate([{ opacity: 0.5 }, { opacity: 0 }], { duration: 700, easing: 'ease-out', fill: 'forwards' }));
        if (chart) keep(chart.animate([{ opacity: 0.55 }, { opacity: 0.9 }], { duration: 700, delay: 80, easing: 'ease-out', fill: 'forwards' }));
        const reach = Math.hypot(Math.max(kx, vw - kx), Math.max(ky, vh - ky)) + 24;
        const Rf = Math.max(30, Math.min(vw, vh) * 0.2);
        const disc = pin(svgEl('circle', { r: Rf, fill: '#fffbe6', opacity: 0 }, page));
        keep(disc.animate([{ opacity: 0.9, transform: T(kx, ky, 0.05) }, { opacity: 0, transform: T(kx, ky, 1) }], { duration: 520, easing: 'ease-out', fill: 'forwards' }));
        // eight rays, one for each point of the burst
        const len = Math.max(90, Math.min(vw, vh) * 0.42), w = Math.max(2, S * 0.35);
        for (let k = 0; k < 8; k++) {
          const ray = pin(svgEl('path', { d: `M0 ${-w} L${len} 0 L0 ${w} Z`, fill: '#fff6dc', opacity: 0 }, page));
          const spin = ` rotate(${-90 + k * 45}deg)`;
          keep(ray.animate([{ opacity: 1, transform: T(kx, ky, '0, 1', spin) }, { opacity: 1, transform: T(kx, ky, '1, 1', spin), offset: 0.35 },
            { opacity: 0, transform: T(kx, ky, '1.15, .5', spin) }], { duration: 700, easing: 'ease-out', fill: 'forwards' }));
        }
        const sweep = (node, delay) => keep(pin(node).animate([{ opacity: 0, transform: T(kx, ky, 0.02) }, { opacity: 1, transform: T(kx, ky, 0.06), offset: 0.04 },
          { opacity: 1, transform: T(kx, ky, 0.7), offset: 0.6 }, { opacity: 0, transform: T(kx, ky, 1) }],
          { duration: FM.burst, delay, easing: 'cubic-bezier(.15,.6,.3,1)', fill: 'both' }));
        // the light sweeps out as a five-point star, its points on the five members' sides
        const R = reach * 1.3, Ri = R * 0.52;
        const shell = { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none', 'vector-effect': 'non-scaling-stroke', opacity: 0 };
        sweep(svgEl('path', { ...shell, d: fmStarPath(R, 5, Ri), stroke: '#FFE08A', 'stroke-width': 6 }, page), 0);
        sweep(svgEl('path', { ...shell, d: fmStarPath(R, 5, Ri), stroke: '#ffffff', 'stroke-width': 2 }, page), 50);
        // the five colours ride just behind the light, each on its own point of the star
        const arcs = svgEl('g', { fill: 'none', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0 }, page);
        const vx = (r, deg) => `${(Math.cos(deg * Math.PI / 180) * r).toFixed(1)} ${(Math.sin(deg * Math.PI / 180) * r).toFixed(1)}`;
        FM_TEAM.forEach((c, i) => {
          const a = -90 + i * 72, r = 0.94;
          svgEl('path', { d: `M${vx(Ri * r, a - 36)} L${vx(R * r, a)} L${vx(Ri * r, a + 36)}`, stroke: c, 'vector-effect': 'non-scaling-stroke' }, arcs);
        });
        sweep(arcs, 140);
        // embers become stars: once the light has passed, sparks of the five colours are left behind, drift out a little,
        // then stop and hang round the key as a field of small stars that twinkle before they fade
        for (let k = 0; k < 46; k++) {
          const x = Math.random() * vw, y = Math.random() * vh, d = Math.hypot(x - kx, y - ky) || 1;
          const drift = 14 + Math.random() * 30, ex = x + (x - kx) / d * drift, ey = y + (y - ky) / d * drift;
          const ember = pin(svgEl('g', { opacity: 0 }, page)), sz = 0.7 + Math.random() * 0.6;
          svgEl('circle', { r: S * 0.7 * sz, fill: FM_TEAM[k % 5], opacity: 0.3 }, ember);
          svgEl('path', { d: fmStarPath(S * 0.5 * sz), fill: FM_TEAM[k % 5], stroke: '#fffbe6', 'stroke-width': 0.8, 'stroke-linejoin': 'round' }, ember);
          svgEl('circle', { r: S * 0.14 * sz, fill: '#ffffff' }, ember);
          const tw = Math.random() * 0.06, spin = Math.round(Math.random() * 60 - 30);
          const E = (sc, deg = spin) => T(ex, ey, sc, ` rotate(${deg}deg)`);
          keep(ember.animate([{ opacity: 0, transform: T(x, y, 1.6, ' rotate(0deg)') }, { opacity: 1, transform: T(x, y, 1.3, ' rotate(0deg)'), offset: 0.05 },
            { opacity: 1, transform: E(1), offset: 0.3 }, { opacity: 0.55, transform: E(0.7), offset: 0.42 + tw }, { opacity: 1, transform: E(1.15), offset: 0.55 + tw },
            { opacity: 0.6, transform: E(0.8), offset: 0.68 + tw }, { opacity: 1, transform: E(1), offset: 0.8 }, { opacity: 0, transform: E(0.3, spin + 40) }],
            { duration: 2600 + Math.random() * 800, delay: 80 + FM.burst * 0.35 * d / reach, easing: 'ease-out', fill: 'both' }));
        }
      }
      await Promise.all(anims.filter(a => a.playState !== 'idle').map(a => a.finished.catch(() => {})));
    } finally {
      // leave the emblem and marks exactly as the key draws them
      [nova, core, ...stars, ...Array.from((layer(face, 'marks') || { children: [] }).children)].forEach(n => n.getAnimations && n.getAnimations().forEach(a => a.cancel()));
      overlay.remove();
      if (page && chart && chartAt) {
        // the star chart stays on the page after the click (Axel: "the star chart doesn't stay after the key click
        // animation"); everything else goes, and the flight's cue takes the chart over
        Array.from(page.childNodes).forEach(c => { if (c !== chart) c.remove(); });
        fmKeepChart(page, chart, chartAt);
      } else if (page) page.remove();
    }
  }

  // The click's star chart, waiting for the flight. If no flight comes for it, it goes after a while.
  let fmChart = null;
  function fmDropChart() {
    if (!fmChart) return;
    clearTimeout(fmChart.timer); fmChart.page.remove(); fmChart = null;
  }
  function fmKeepChart(page, chart, at) {
    fmDropChart();
    fmChart = { page, chart, ...at, timer: setTimeout(fmDropChart, 15000) };
  }

  // Flashman flight: warp jumps (Axel, 2026-12-11). He liked light speed's star field but said it felt like the
  // click going on, not like the flight, and liked how star hop moved the piece. So the stars now move with the part:
  // it jumps straight from stop to stop, and at every jump the whole field streaks away from where the part is
  // heading, the way stars stretch at a jump to light speed, then settles into dots again while the part holds. The
  // last jump throws the field off the page as the part docks.
  // Detail pass (Axel, 2026-12-12): the part holds longer on each stop and pulses in the five colours while the stars
  // settle and twinkle; near stars are bigger and streak further than far ones; a flash of light marks every launch
  // and every arrival.
  // Then "the flight can make a bigger constellation, keep the star chart and build something": the click's star chart
  // comes back behind the flight and the course is plotted on it first; the part's stops are the shoulder, elbow
  // and forearm end of a giant copy of the robot's arm frame (the part being installed), each jump draws a bone of it, at every stop lines branch
  // out to the stars of its outline, and once the fist is in, the whole arm blazes and settles into the chart before
  // the last jump onto the robot. Its stars are kept for the landing, where they come down into the bay.
  let fmWarp = null, fmPlan = null, fmFig = null;
  const FM_FLY = { duration: 8000, rest: 0.72, course: 1300 };

  // The arm, in stage pixels: the robot's own arm frame (part 7 in vector-robot.js, its left arm, in the robot's
  // units) drawn huge in the same pose, so it reads as the robot arm (Axel: "the constellation doesn't look like the
  // arm ... as the robot arm at least"). The stops are the shoulder joint, the elbow joint and the end of the
  // forearm. Its stars are those three joints first, then the corners of the frame: the shoulder joint's ring, the
  // upper arm strut and its steel edge, the elbow joint's ring, the forearm strut and its inner rod. Each outline star
  // belongs to the stop nearest it, which lights it, and the edges are the frame's own outlines, joined star to star.
  function fmArmPlan(stage, start, slot) {
    const r = stage.getBoundingClientRect(), w = r.width || 400, h = r.height || 400;
    // the frame is tall and thin, so it is drawn wider than true (kx) to keep its struts and joints apart
    const k = Math.max(1.2, Math.min(h * 0.86 / 172, w * 0.5 / 40)), kx = Math.min(k * 1.7, w * 0.42 / 40), cx = w * 0.45, cy = h * 0.5;
    const F = (x, y, joint) => ({ x: cx + (x - 120) * kx, y: cy + (y - 212) * k, joint });
    const ring = (x, y, rad, n, joint, a0) => Array.from({ length: n }, (_, m) => {
      const a = (a0 + m * 360 / n) * Math.PI / 180;
      return F(x + Math.cos(a) * rad, y + Math.sin(a) * rad, joint);
    });
    const joints = [F(128, 138, 0), F(112, 230, 1), F(114, 298, 2)];
    const stars = [...joints], edges = [];
    const add = (pts, closed) => { const ids = pts.map(p => stars.push(p) - 1); edges.push({ ids, closed }); return ids; };
    add(ring(128, 138, 12, 6, 0, -90), true);                                                      // shoulder joint
    const arm = add([F(121, 148, 1), F(131, 150, 1), F(117, 228, 1), F(107, 226, 1)], true);       // upper arm strut
    const edge = [F(137, 154, 1), F(122, 213, 1)].map(p => stars.push(p) - 1);                       // its steel edge
    edges.push({ ids: [arm[1], ...edge, arm[2]], closed: false });
    add(ring(112, 230, 8, 5, 1, -54), true);                                                       // elbow joint
    const fore = add([F(108, 239, 2), F(117, 239, 2), F(119, 298, 2), F(109, 298, 2)], true);      // forearm strut
    const rod = [F(103, 244, 2), F(105, 290, 2)].map(p => stars.push(p) - 1);                        // inner rod
    edges.push({ ids: [fore[0], ...rod, fore[3]], closed: false });
    // each corner lights at the stop nearest to it, so the lines that branch out to it stay short
    stars.forEach((p, i) => {
      if (i < joints.length) return;
      p.joint = joints.reduce((b, q, j) => Math.hypot(q.x - p.x, q.y - p.y) < Math.hypot(joints[b].x - p.x, joints[b].y - p.y) ? j : b, 0);
    });
    return { stage, points: [start, ...joints, slot], joints: joints.length, stars, edges };
  }

  // Cue: the click's star chart stays up round the key (drawn again only if it has gone), the course is plotted across it stop by stop, then stars
  // come out all over the page (the team colours among them) and brighten once together, the charge.
  async function lightspeedCue({ screen, stage, start, slot }) {
    // the click's chart is still up: the cue carries on on its layer (a fresh one only if it has gone)
    const held = fmChart;
    if (held) { clearTimeout(held.timer); fmChart = null; }
    const page = held ? held.page : pageLayer();
    fmPlan = stage && start && slot ? fmArmPlan(stage, start, slot) : null;
    if (!page || !screen || !screen.slot) { if (page) page.remove(); return; }
    const vw = innerWidth, vh = innerHeight, stars = [], anims = [], keep = a => { anims.push(a); return a; };
    const kx = held ? held.kx : screen.key ? screen.key.x : vw * 0.3, ky = held ? held.ky : screen.key ? screen.key.y : vh * 0.5;
    const far = held ? held.far : Math.hypot(Math.max(kx, vw - kx), Math.max(ky, vh - ky)), step = held ? held.step : Math.max(40, Math.min(vw, vh) * 0.14);
    if (held) keep(held.chart.animate([{ opacity: 0.9 }, { opacity: 1 }], { duration: 400, fill: 'forwards' }));
    else {
      // the chart drawn again: rings and hour lines round the key, as in the click, faint enough to sit behind everything
      const chart = svgEl('g', { fill: 'none', stroke: '#a9bcff', 'stroke-width': 1 }, page);
      for (let k = 1; k * step < far + step; k++) {
        const ring = svgEl('circle', { cx: kx, cy: ky, r: k * step, opacity: 0, 'stroke-dasharray': k % 2 ? 'none' : '0.6 1.4', pathLength: 100 }, chart);
        keep(ring.animate([{ opacity: 0 }, { opacity: k % 2 ? 0.2 : 0.13 }], { duration: 500, delay: 40 * k, fill: 'both' }));
      }
      for (let k = 0; k < 12; k++) {
        const a = k * 30 * Math.PI / 180, r0 = step * 0.6;
        const hour = svgEl('path', { d: `M${(kx + Math.cos(a) * r0).toFixed(1)} ${(ky + Math.sin(a) * r0).toFixed(1)} L${(kx + Math.cos(a) * far).toFixed(1)} ${(ky + Math.sin(a) * far).toFixed(1)}`,
          opacity: 0 }, chart);
        keep(hour.animate([{ opacity: 0 }, { opacity: 0.12 }], { duration: 500, delay: 80 + k * 25, fill: 'both' }));
      }
    }
    // the plotted course: a dotted line runs from the bench through every stop to the robot, and each stop gets a
    // crosshair and its bearing ticked on the nearest ring as the line reaches it
    if (fmPlan) {
      const r = stage.getBoundingClientRect(), pts = fmPlan.points.map(p => [r.left + p.x, r.top + p.y]);
      const lens = pts.slice(1).map((p, k) => Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1]));
      const total = lens.reduce((a, b) => a + b, 0) || 1, t0 = 500;
      const course = svgEl('path', { d: 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L'), fill: 'none', stroke: '#fff6dc',
        'stroke-width': 1.3, 'stroke-dasharray': '2 5', 'stroke-linecap': 'round', opacity: 0.7 }, page);
      // a dotted line can't be drawn on with a dash, so a mask line uncovers it
      const id = randomId('fm-course-'), mask = svgEl('mask', { id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: vw, height: vh }, page);
      const reveal = svgEl('path', { d: course.getAttribute('d'), fill: 'none', stroke: '#ffffff', 'stroke-width': 8, 'stroke-linecap': 'round', pathLength: 100, 'stroke-dasharray': '100 100' }, mask);
      course.setAttribute('mask', `url(#${id})`);
      keep(reveal.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: FM_FLY.course, delay: t0, easing: 'linear', fill: 'both' }));
      let run = 0;
      pts.forEach(([x, y], k) => {
        if (k) run += lens[k - 1];
        if (k === 0 || k === pts.length - 1) return;
        const t = t0 + FM_FLY.course * run / total;
        const mark = svgEl('g', { fill: 'none', stroke: '#fff6dc', 'stroke-width': 1.1, opacity: 0 }, page);
        mark.style.transformBox = 'view-box'; mark.style.transformOrigin = '0px 0px';
        svgEl('circle', { r: 9 }, mark);
        svgEl('path', { d: 'M-16 0 H-5 M5 0 H16 M0 -16 V-5 M0 5 V16' }, mark);
        const at = sc => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${sc})`;
        keep(mark.animate([{ opacity: 0, transform: at(1.8) }, { opacity: 0.9, transform: at(1), offset: 0.5 }, { opacity: 0.6, transform: at(1) }], { duration: 360, delay: t, easing: 'ease-out', fill: 'both' }));
        // the bearing: a short tick where the stop's direction crosses the ring nearest to it
        const d = Math.hypot(x - kx, y - ky) || 1, ring = Math.max(1, Math.round(d / step)) * step, ux = (x - kx) / d, uy = (y - ky) / d;
        const tick = svgEl('path', { d: `M${(kx + ux * (ring - 7)).toFixed(1)} ${(ky + uy * (ring - 7)).toFixed(1)} L${(kx + ux * (ring + 7)).toFixed(1)} ${(ky + uy * (ring + 7)).toFixed(1)}`,
          stroke: FM_TEAM[(k - 1) % 5], 'stroke-width': 2.2, 'stroke-linecap': 'round', opacity: 0 }, page);
        keep(tick.animate([{ opacity: 0 }, { opacity: 0.9 }], { duration: 240, delay: t + 80, fill: 'both' }));
        const spoke = svgEl('path', { d: `M${kx.toFixed(1)} ${ky.toFixed(1)} L${x.toFixed(1)} ${y.toFixed(1)}`, stroke: '#a9bcff', 'stroke-width': 0.8, 'stroke-dasharray': '1 4', opacity: 0 }, page);
        keep(spoke.animate([{ opacity: 0 }, { opacity: 0.35, offset: 0.3 }, { opacity: 0.12 }], { duration: 700, delay: t, fill: 'both' }));
      });
    }
    const starsAt = fmPlan ? 500 + FM_FLY.course - 200 : 0;
    for (let i = 0; i < 70; i++) {
      // z is depth: far stars (near 0) are small and dim, near ones (near 1) big and bright; most are far
      const team = i < 15, colour = team ? FM_TEAM[i % 5] : '#fff6dc', z = Math.pow(Math.random(), 1.6);
      const x = Math.random() * vw, y = Math.random() * vh, op = 0.45 + z * 0.5;
      const dot = svgEl('circle', { cx: 0, cy: 0, r: (team ? 1.5 : 0.8) + z * (team ? 2.4 : 2), fill: colour, opacity: 0 }, page);
      dot.style.transformBox = 'view-box'; dot.style.transformOrigin = '0px 0px';
      dot.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      keep(dot.animate([{ opacity: 0 }, { opacity: op }], { duration: 300, delay: starsAt + Math.random() * 420, fill: 'both' }));
      stars.push({ dot, x, y, colour, team, z, op });
    }
    fmWarp = { page, stars };
    await Promise.all(anims.map(a => a.finished.catch(() => {})));
    await Promise.all(stars.map(s => s.dot.animate([{ opacity: s.op }, { opacity: 1, offset: 0.45 }, { opacity: s.op }],
      { duration: 420, easing: 'ease-in-out' }).finished.catch(() => {})));
  }

  // Path: the three stops on the arm, plotted in the cue (or now, if the cue had no page to draw on).
  function warpJumpPath({ stage, start, slot }) {
    if (!fmPlan || fmPlan.stage !== stage) fmPlan = fmArmPlan(stage, start, slot);
    fmPlan.points[0] = start; fmPlan.points[fmPlan.points.length - 1] = slot;
    return fmPlan.points.slice(1, -1);
  }

  // Trail: a white streak behind the part while it jumps, the star field streaking away from each jump's target, and
  // the arm drawing itself stop by stop. The dash windows match SentaiInstall's hop frames: jump 0 fills its share,
  // the others start after the hold.
  function warpJumpTrail({ overlay, pieces, stage, duration }) {
    const warp = fmWarp, plan = fmPlan;
    fmWarp = null; fmPlan = null; fmFig = null;
    const pts = plan ? plan.points : null, n = pts ? pts.length - 1 : 3;
    const rest = FM_FLY.rest, seg = duration / n;
    // a dash snaps, so the part covers nearly all its ground in the middle of its window: the streaks run there
    const win = Array.from({ length: n }, (_, k) => {
      const start = k ? (k + rest) * seg : 0, len = k ? (1 - rest) * seg : seg;
      return { start: start + len * 0.15, len: len * 0.7 };
    });
    const arrive = k => win[k].start + win[k].len;
    if (warp && pts) {
      const r = stage.getBoundingClientRect();
      const targets = pts.slice(1).map(p => ({ x: r.left + p.x, y: r.top + p.y }));
      for (const s of warp.stars) {
        let { x, y } = s;
        const frames = [{ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`, opacity: s.op, offset: 0 }];
        targets.forEach((t, k) => {
          const ux0 = x - t.x, uy0 = y - t.y, d = Math.hypot(ux0, uy0) || 1, ux = ux0 / d, uy = uy0 / d, last = k === n - 1;
          // nearer stars rush past faster, near ones (high z) much further than far ones; the last jump throws every
          // star off the page
          const push = last ? Math.max(innerWidth, innerHeight) * (0.75 + s.z * 0.4) : (d * 0.2 + 12) * (0.45 + s.z * 1.3);
          const nx = x + ux * push, ny = y + uy * push, L = Math.hypot(nx - x, ny - y);
          const line = svgEl('path', { d: `M${x.toFixed(1)} ${y.toFixed(1)} L${nx.toFixed(1)} ${ny.toFixed(1)}`, stroke: s.colour,
            'stroke-width': (s.team ? 1.3 : 0.7) + s.z * 2.2, 'stroke-linecap': 'round', fill: 'none', opacity: 0.5 + s.z * 0.45 }, warp.page);
          line.style.strokeDasharray = `${L.toFixed(1)} ${L.toFixed(1)}`; line.style.strokeDashoffset = L.toFixed(1);
          // the streak grows from the star's old place to its new one, then its tail catches up
          line.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0, offset: 0.55 }, { strokeDashoffset: -L }],
            { duration: win[k].len, delay: win[k].start, easing: 'cubic-bezier(.5,0,.5,1)', fill: 'both' });
          frames.push({ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`, opacity: s.op, offset: win[k].start / duration });
          frames.push({ transform: `translate(${nx.toFixed(1)}px, ${ny.toFixed(1)}px)`, opacity: last ? 0 : s.op, offset: arrive(k) / duration });
          x = nx; y = ny;
        });
        if (frames[1].offset === 0) frames.shift();
        s.dot.animate(frames, { duration, easing: 'linear', fill: 'forwards' });
        // while the part holds on a stop, the field settles and twinkles (fill-opacity, so it leaves the fade alone)
        for (let k = 1; k < n; k++) {
          const hold = rest * seg, lo = 0.25 + Math.random() * 0.35;
          s.dot.animate([{ fillOpacity: 1 }, { fillOpacity: lo, offset: 0.3 }, { fillOpacity: 1, offset: 0.55 }, { fillOpacity: lo + 0.2, offset: 0.8 }, { fillOpacity: 1 }],
            { duration: hold * (0.6 + Math.random() * 0.3), delay: k * seg + Math.random() * hold * 0.3, easing: 'ease-in-out' });
        }
      }
    }
    const group = svgEl('g', { 'aria-hidden': 'true', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    overlay.insertBefore(group, overlay.firstChild ? overlay.firstChild.nextSibling : null);
    const trails = pieces.map(piece => ({ piece, history: [],
      glow: svgEl('path', { stroke: '#fff6dc', 'stroke-width': 10, opacity: 0.3 }, group),
      core: svgEl('path', { stroke: '#ffffff', 'stroke-width': 3 }, group) }));
    if (pts) {
      const pins = node => { node.style.transformBox = 'view-box'; node.style.transformOrigin = '0px 0px'; return node; };
      const at = (p, sc) => `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) scale(${sc})`;
      const seg2 = (a, b) => `M${a.x.toFixed(1)} ${a.y.toFixed(1)} L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      // a flash of light where the part leaves and where it lands: white at a launch, the jump's colour at an arrival
      const flash = (p, t, colour, big) => {
        const g = pins(svgEl('g', { opacity: 0 }, group));
        svgEl('circle', { r: big ? 30 : 22, stroke: colour, 'stroke-width': 2.4 }, g);
        svgEl('circle', { r: big ? 12 : 9, fill: '#ffffff', stroke: 'none', opacity: 0.9 }, g);
        svgEl('path', { d: 'M-26 0 H26 M0 -26 V26', stroke: '#ffffff', 'stroke-width': 1.6 }, g);
        g.animate([{ opacity: 1, transform: at(p, 0.25) }, { opacity: 1, transform: at(p, 1), offset: 0.3 }, { opacity: 0, transform: at(p, 1.7) }],
          { duration: 460, delay: Math.max(0, t), easing: 'ease-out', fill: 'both' });
      };
      // the figure: every line is a glow in a team colour under a cream core, revealed from one end; the whole
      // figure stays on the screen until the part docks
      const figure = svgEl('g', {}, group), lines = [];
      const line = (d, t, len, colour, width = 1) => {
        for (const [wd, c, op] of [[6 * width, colour, 0.25], [1.5 * width, '#fff6dc', 0.85]]) {
          const p = svgEl('path', { d, stroke: c, 'stroke-width': wd, opacity: 0, pathLength: 100, 'stroke-dasharray': '100 100' }, figure);
          p.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: len, delay: t, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'both' });
          p.animate([{ opacity: 0 }, { opacity: op }], { duration: 60, delay: t, fill: 'both' });
        }
        lines.push(d);
      };
      const nodes = [];
      const node = (p, t, colour, big) => {
        const g = pins(svgEl('g', { opacity: 0 }, figure));
        const glow = svgEl('circle', { r: big ? 13 : 9, fill: colour, stroke: 'none', opacity: 0.22 }, g);
        svgEl('path', { d: fmStarPath(big ? 7 : 5), fill: '#fff6dc', stroke: colour, 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, g);
        g.animate([{ opacity: 0, transform: at(p, 0.2) }, { opacity: 1, transform: at(p, 1.5), offset: 0.4 }, { opacity: 1, transform: at(p, 1) }],
          { duration: 360, delay: t, easing: 'ease-out', fill: 'both' });
        glow.animate([{ opacity: 0.22 }, { opacity: 0.5 }, { opacity: 0.22 }], { duration: 700, delay: t + 360, iterations: Math.max(1, Math.ceil((duration - t) / 700)) });
        nodes.push({ g, p, t });
      };
      // the bones: each jump draws a line behind the part (the last one, onto the robot, too)
      win.forEach((w, k) => line(seg2(pts[k], pts[k + 1]), w.start, w.len, FM_TEAM[k % 5], k && k < n - 1 ? 1.2 : 1));
      node(pts[0], win[0].start, FM_TEAM[0], true);
      const figStars = plan.stars, J = plan.joints, lit = [];
      figStars.slice(0, J).forEach((st, j) => { lit[j] = arrive(j); node(st, lit[j], FM_TEAM[(j + 1) % 5], true); });
      // at each stop, once the part is in, faint lines branch out from the joint to the frame's corners round it, and
      // each corner lights as a star
      const branchAt = j => arrive(j) + 180, count = [];
      figStars.forEach((st, i) => {
        if (i < J) return;
        const c = count[st.joint] = (count[st.joint] || 0) + 1, t = branchAt(st.joint) + (c - 1) * 55;
        line(seg2(figStars[st.joint], st), t, 240, FM_TEAM[(st.joint + 1) % 5], 0.45);
        node(st, t + 200, FM_TEAM[(st.joint + 1) % 5], false);
        lit[i] = t + 200;
      });
      // then the frame's outlines join its stars, the joints' rings and the struts' edges, in gold
      let built = 0;
      plan.edges.forEach(e => {
        const ids = e.closed ? [...e.ids, e.ids[0]] : e.ids, t0 = Math.max(...e.ids.map(i => lit[i])) + 60;
        ids.slice(1).forEach((id, m) => {
          const t = t0 + m * 80;
          line(seg2(figStars[ids[m]], figStars[id]), t, 220, '#FFE08A', 1.1);
          built = Math.max(built, t + 220);
        });
      });
      // the figure blazes: with the fist in, the whole arm flares white and gold, every star swells, then it all
      // settles back to a quieter glow in the chart
      const blaze = built + 220, dAll = lines.filter((_, i) => i !== n - 1).join(' ');
      {
        for (const [wd, c, op] of [[14, '#FFE08A', 0.55], [4, '#ffffff', 1]]) {
          const p = svgEl('path', { d: dAll, stroke: c, 'stroke-width': wd, opacity: 0 }, figure);
          p.animate([{ opacity: 0 }, { opacity: op, offset: 0.2 }, { opacity: op * 0.5, offset: 0.5 }, { opacity: 0 }], { duration: 1000, delay: blaze, easing: 'ease-out', fill: 'both' });
        }
        nodes.forEach(({ g, p }, k) => g.animate([{ transform: at(p, 1) }, { transform: at(p, 2), offset: 0.25 }, { transform: at(p, 1) }],
          { duration: 700, delay: blaze + (k % 5) * 20, easing: 'ease-out', composite: 'replace' }));
        figure.animate([{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0.62 }], { duration: 1600, delay: blaze, fill: 'forwards' });
        const centre = figStars.slice(0, J).reduce((m, p) => ({ x: m.x + p.x / J, y: m.y + p.y / J }), { x: 0, y: 0 });
        const halo = pins(svgEl('circle', { r: 60, fill: '#fffbe6', stroke: 'none', opacity: 0 }, group));
        halo.animate([{ opacity: 0, transform: at(centre, 0.4) }, { opacity: 0.35, transform: at(centre, 1.6), offset: 0.2 }, { opacity: 0, transform: at(centre, 3) }],
          { duration: 900, delay: blaze, easing: 'ease-out', fill: 'both' });
      }
      win.forEach((w, k) => {
        flash(pts[k], w.start - 30, '#fff6dc', false);
        // the last arrival is the landing itself, which brings its own light
        if (k < n - 1) flash(pts[k + 1], arrive(k) - 40, FM_TEAM[(k * 2 + 1) % 5], true);
      });
      // on each stop the part pulses through the five colours while it holds
      for (let k = 1; k < n; k++) {
        const p = pts[k], hold = rest * seg, start = k * seg + 40;
        const halo = pins(svgEl('circle', { r: 24, stroke: FM_TEAM[0], 'stroke-width': 3, opacity: 0 }, group));
        const frames = [{ opacity: 0, stroke: FM_TEAM[0], transform: at(p, 0.7) }];
        FM_TEAM.forEach((c, i) => frames.push({ opacity: 0.9, stroke: c, transform: at(p, i % 2 ? 0.85 : 1.15), offset: (i + 0.5) / 5.6 }));
        frames.push({ opacity: 0, stroke: FM_TEAM[4], transform: at(p, 1.3) });
        halo.animate(frames, { duration: hold - 80, delay: start, easing: 'ease-in-out', fill: 'both' });
      }
      // the landing takes the figure's stars down into the bay, from where they are on the screen
      const r = stage.getBoundingClientRect();
      fmFig = figStars.map(p => ({ x: r.left + p.x, y: r.top + p.y }));
    }
    let raf = 0, alive = true;
    (function frame() {
      if (!alive) return;
      const origin = stage.getBoundingClientRect();
      for (const t of trails) {
        const b = t.piece.getBoundingClientRect();
        t.history.push({ x: b.left - origin.left + b.width / 2, y: b.top - origin.top + b.height / 2 });
        // the trail is a few frames long: it stretches while the part jumps and shrinks to nothing while it holds
        if (t.history.length > 8) t.history.shift();
        if (t.history.length < 2) continue;
        const d = t.history.map((p, k) => (k ? ' L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join('');
        t.glow.setAttribute('d', d); t.core.setAttribute('d', d);
      }
      raf = requestAnimationFrame(frame);
    })();
    return () => {
      alive = false; cancelAnimationFrame(raf);
      // the flight overlay hides at contact, so the trail fades on a layer of its own
      const layer = svgEl('svg', { 'aria-hidden': 'true' });
      layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:6';
      stage.appendChild(layer); layer.appendChild(group);
      group.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, fill: 'forwards' }).finished.then(() => layer.remove(), () => layer.remove());
      if (warp) warp.page.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' })
        .finished.then(() => warp.page.remove(), () => warp.page.remove());
    };
  }

  // Flashman landing (Axel, 2026-12-11, "stars come home" + "robot constellation" together): the last jump threw the
  // stars off the page; at contact the bay goes dark, the stars come back from beyond the screen and land on the
  // robot's joints, three for each member (red the spine, green and blue the arms, yellow and pink the legs). Each
  // member's stars are joined into a line of their colour, so the robot becomes a constellation; the arms flash
  // white, every star answers, and the lights come back (robot units, from contact).
  // Detail pass (Axel, 2026-12-12): a faint band of stars in the five colours behind the robot, and a spark that runs
  // out along every line once drawn. Then "go harder on the star and constellation motif": an astronomer's chart
  // (rings, dashed guide lines, target rings on the joints) for the stars to fill in; the sky turns slowly like a
  // planetarium; the stars glare with light spikes and shoot a ray to the next at the flash; and when the lights come
  // back the stars lift off the joints and fly up into the band.
  // Then "the landing can go harder": the whole page goes night, not just the bay; the flight's arm comes down, its
  // stars sinking into the bay to become the target rings; a meteor shower crosses the page and falls into
  // the bay; each member comes in as one comet from beyond the screen that runs down its line, leaving its stars
  // and drawing the line as it goes, and locks in at the end; at the flash the stars' spikes stretch across the whole
  // screen; and the turning sky winds up into a spiral galaxy round the robot before the stars join the band.
  const FM_JOINTS = [
    [[200, 92], [200, 190], [200, 292]],
    [[128, 138], [112, 230], [112, 288]],
    [[272, 138], [288, 230], [288, 288]],
    [[164, 294], [165, 412], [161, 505]],
    [[236, 294], [235, 412], [239, 505]],
  ];
  // where each member's line leaves the body: the arms from the neck, the legs from the pelvis
  const FM_ROOT = [null, [200, 92], [200, 92], [200, 292], [200, 292]];
  const FM_LAND = { dark: 450, sink: 150, sinkTravel: 1150, sinkGap: 45, map: 250, meteors: 1000, meteorSpan: 1700, home: 2300, travel: 950, gap: 420,
    run: 600, spark: 620, flash: 6300, galaxy: 6650, form: 1500, lights: 9000, rise: 1300, end: 10700, turn: 20 };
  function starConstellation({ robot, bbox }) {
    const { bay, vb } = bayBox(robot);
    const L = FM_LAND, anims = [], fig = fmFig;
    fmFig = null;
    const back = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    bay.insertBefore(back, robot);
    const front = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, bay);
    const pin = (node, x, y) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = '0px 0px'; node.style.transform = `translate(${x}px, ${y}px)`; return node; };
    const TS = (x, y, sc) => `translate(${(+x).toFixed(1)}px, ${(+y).toFixed(1)}px) scale(${sc})`;

    // the robot's joints on the screen, for everything that comes in from beyond the bay
    const m = robot.getScreenCTM ? robot.getScreenCTM() : null;
    const toScreen = ([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
    const page = m ? pageLayer() : null;
    const vw = innerWidth, vh = innerHeight;
    const S = 6.5;

    // the timetable: each member's comet comes in to the start of its line, then runs down it, leaving a star on
    // each joint and drawing the line behind it, and locks in on the last joint
    const plan = FM_JOINTS.map((joints, member) => {
      const pts = FM_ROOT[member] ? [FM_ROOT[member], ...joints] : joints;
      const lens = pts.slice(1).map(([x, y], k) => Math.hypot(x - pts[k][0], y - pts[k][1]));
      const total = lens.reduce((a, b) => a + b, 0) || 1;
      const launch = L.home + member * L.gap, reach = launch + L.travel;
      let run = 0;
      const cum = [0, ...lens.map(l => (run += l) / total)];
      const off = FM_ROOT[member] ? 1 : 0;
      return { pts, cum, launch, reach, locked: reach + L.run, lands: joints.map((_, k) => reach + L.run * cum[k + off]) };
    });
    const landAt = (member, k) => plan[member].lands[k];

    // night: the bay goes dark behind the robot (the robot stays lit, a touch dimmed), with faint stars of its own
    const dark = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: '#040716' }, back);
    anims.push(dark.animate([{ opacity: 0 }, { opacity: 0.86, offset: L.dark / L.end }, { opacity: 0.86, offset: L.lights / L.end }, { opacity: 0 }],
      { duration: L.end, easing: 'ease-in-out', fill: 'both' }));
    const dim = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: '#040716' }, front);
    anims.push(dim.animate([{ opacity: 0 }, { opacity: 0.32, offset: L.dark / L.end }, { opacity: 0.32, offset: L.flash / L.end },
      { opacity: 0, offset: (L.flash + 200) / L.end }, { opacity: 0 }], { duration: L.end, easing: 'ease-in-out', fill: 'both' }));
    // the sky (band and stars) turns slowly round the band's centre, like a planetarium dome
    const bx = vb.x + vb.width / 2, by = vb.y + vb.height * 0.42, blur = randomId('fm-band-');
    const heavens = svgEl('g', {});
    back.insertBefore(heavens, dark.nextSibling);
    heavens.style.transformBox = 'view-box'; heavens.style.transformOrigin = `${bx.toFixed(1)}px ${by.toFixed(1)}px`;
    anims.push(heavens.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${L.turn}deg)` }], { duration: L.end, easing: 'linear', fill: 'both' }));
    // the band: a faint river of stars across the bay, tinted by the five colours, fading in and out with the night
    const band = svgEl('g', { transform: `rotate(-28 ${bx.toFixed(1)} ${by.toFixed(1)})`, opacity: 0 }, heavens);
    const soft = svgEl('filter', { id: blur, x: '-20%', y: '-60%', width: '140%', height: '220%' }, band);
    svgEl('feGaussianBlur', { stdDeviation: 10 }, soft);
    const haze = svgEl('g', { filter: `url(#${blur})` }, band);
    FM_TEAM.forEach((c, i) => svgEl('ellipse', { cx: bx + (i - 2) * vb.width * 0.07, cy: by + (i - 2) * 4, rx: vb.width * 0.7, ry: vb.height * (0.045 + 0.01 * (i % 3)),
      fill: c, opacity: 0.1 }, haze));
    for (let i = 0; i < 80; i++) {
      const spread = (Math.random() + Math.random() + Math.random() - 1.5) * vb.height * 0.07;
      svgEl('circle', { cx: bx + (Math.random() - 0.5) * vb.width * 1.5, cy: by + spread, r: 0.4 + Math.random() * 0.9,
        fill: i % 4 ? '#fff6dc' : FM_TEAM[i % 5], opacity: 0.3 + Math.random() * 0.5 }, band);
    }
    // the band steps back while the galaxy turns, and holds again until the stars have flown up into it
    anims.push(band.animate([{ opacity: 0 }, { opacity: 1, offset: (L.dark + 300) / L.end }, { opacity: 1, offset: L.galaxy / L.end },
      { opacity: 0.3, offset: (L.galaxy + L.form) / L.end }, { opacity: 0.3, offset: (L.lights - 200) / L.end }, { opacity: 1, offset: L.lights / L.end },
      { opacity: 1, offset: (L.lights + L.rise) / L.end }, { opacity: 0 }], { duration: L.end, easing: 'ease-in-out', fill: 'both' }));
    for (let i = 0; i < 34; i++) {
      const sky = svgEl('circle', { cx: vb.x + Math.random() * vb.width, cy: vb.y + Math.random() * vb.height, r: 0.8 + Math.random() * 1.1, fill: '#fff6dc' }, heavens);
      const t0 = L.dark * 0.6 + Math.random() * 500, peak = 0.35 + Math.random() * 0.5;
      anims.push(sky.animate([{ opacity: 0 }, { opacity: peak, offset: 0.12 }, { opacity: peak * 0.4, offset: 0.4 }, { opacity: peak, offset: 0.7 }, { opacity: 0 }],
        { duration: L.galaxy + 600 - t0, delay: t0, easing: 'ease-in-out', fill: 'both' }));
    }

    // the whole page goes night: outside the bay the window darkens too, with a band of its own that lines up with
    // the bay's and turns with it, and stars of its own (the page layer sits above everything, so the night keeps a
    // hole where the bay is, and the bay's own night shows through)
    let sky = null;
    if (page) {
      const r = bay.getBoundingClientRect();
      const hole = `M0 0 H${vw} V${vh} H0 Z M${r.left.toFixed(1)} ${r.top.toFixed(1)} V${r.bottom.toFixed(1)} H${r.right.toFixed(1)} V${r.top.toFixed(1)} Z`;
      const night = svgEl('path', { d: hole, 'fill-rule': 'evenodd', fill: '#040716', opacity: 0 }, page);
      anims.push(night.animate([{ opacity: 0 }, { opacity: 0.84, offset: 700 / L.end }, { opacity: 0.84, offset: L.lights / L.end }, { opacity: 0, offset: (L.lights + 700) / L.end }, { opacity: 0 }],
        { duration: L.end, easing: 'ease-in-out', fill: 'both' }));
      const clip = randomId('fm-night-'), cp = svgEl('clipPath', { id: clip }, page);
      svgEl('path', { d: hole, 'clip-rule': 'evenodd' }, cp);
      sky = svgEl('g', { 'clip-path': `url(#${clip})` }, page);
      const [sx, sy] = toScreen([bx, by]), k = Math.hypot(m.a, m.b);
      const turn = svgEl('g', {}, sky);
      turn.style.transformBox = 'view-box'; turn.style.transformOrigin = `${sx.toFixed(1)}px ${sy.toFixed(1)}px`;
      anims.push(turn.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${L.turn}deg)` }], { duration: L.end, easing: 'linear', fill: 'both' }));
      const wide = Math.hypot(vw, vh);
      const pband = svgEl('g', { transform: `rotate(-28 ${sx.toFixed(1)} ${sy.toFixed(1)})`, opacity: 0 }, turn);
      const pblur = randomId('fm-pband-'), pf = svgEl('filter', { id: pblur, x: '-20%', y: '-80%', width: '140%', height: '260%' }, pband);
      svgEl('feGaussianBlur', { stdDeviation: 10 * k }, pf);
      const phaze = svgEl('g', { filter: `url(#${pblur})` }, pband);
      FM_TEAM.forEach((c, i) => svgEl('ellipse', { cx: sx + (i - 2) * vb.width * 0.07 * k, cy: sy + (i - 2) * 4 * k, rx: wide, ry: vb.height * (0.045 + 0.01 * (i % 3)) * k,
        fill: c, opacity: 0.1 }, phaze));
      for (let i = 0; i < 140; i++) {
        const spread = (Math.random() + Math.random() + Math.random() - 1.5) * vb.height * 0.07 * k;
        svgEl('circle', { cx: sx + (Math.random() - 0.5) * wide * 1.6, cy: sy + spread, r: 0.5 + Math.random() * 1,
          fill: i % 4 ? '#fff6dc' : FM_TEAM[i % 5], opacity: 0.3 + Math.random() * 0.5 }, pband);
      }
      anims.push(pband.animate([{ opacity: 0 }, { opacity: 1, offset: 800 / L.end }, { opacity: 1, offset: (L.lights + L.rise) / L.end }, { opacity: 0 }],
        { duration: L.end, easing: 'ease-in-out', fill: 'both' }));
      for (let i = 0; i < 90; i++) {
        const dot = svgEl('circle', { cx: Math.random() * vw, cy: Math.random() * vh, r: 0.6 + Math.random() * 1.2, fill: i % 6 ? '#fff6dc' : FM_TEAM[i % 5], opacity: 0 }, turn);
        const t0 = 300 + Math.random() * 700, peak = 0.35 + Math.random() * 0.55;
        anims.push(dot.animate([{ opacity: 0 }, { opacity: peak, offset: 0.1 }, { opacity: peak * 0.35, offset: 0.4 }, { opacity: peak, offset: 0.65 }, { opacity: peak * 0.5, offset: 0.85 }, { opacity: 0 }],
          { duration: L.lights + 500 - t0, delay: t0, easing: 'ease-in-out', fill: 'both' }));
      }
    }

    // the map: an astronomer's chart, rings round the robot behind it and a dashed guide along each member's line
    const rings = svgEl('g', { fill: 'none', stroke: '#a9bcff', 'stroke-width': 1, 'stroke-dasharray': '3 5' }, back);
    back.insertBefore(rings, heavens.nextSibling);
    [70, 130, 190, 250].forEach((r, k) => {
      const ring = svgEl('circle', { cx: 200, cy: 290, r, opacity: 0 }, rings);
      anims.push(ring.animate([{ opacity: 0 }, { opacity: 0.26, offset: 0.1 }, { opacity: 0.26, offset: 0.85 }, { opacity: 0 }],
        { duration: L.lights + 300 - L.map - k * 90, delay: L.map + k * 90, easing: 'ease-in-out', fill: 'both' }));
    });
    plan.forEach(({ pts, reach }, member) => {
      const guide = svgEl('path', { d: 'M' + pts.map(([x, y]) => `${x} ${y}`).join(' L'), stroke: '#fff6dc', 'stroke-width': 1.2, 'stroke-dasharray': '4 6', opacity: 0 }, front);
      const t0 = L.map + 300 + member * 80, life = L.lights - t0;
      anims.push(guide.animate([{ opacity: 0 }, { opacity: 0.5, offset: 500 / life }, { opacity: 0.5, offset: (reach + L.run - t0) / life },
        { opacity: 0.14, offset: (reach + L.run + 300 - t0) / life }, { opacity: 0 }], { duration: life, delay: t0, easing: 'ease-in-out', fill: 'both' }));
    });

    // the arm comes down: the flight's arm stars sink from where they hang on the screen into the bay, each to the
    // nearest joint still free, and become the target ring the member's star will land in
    const joints = [];
    FM_JOINTS.forEach((js, member) => js.forEach(([x, y], k) => joints.push({ x, y, member, k })));
    const sinkAt = new Array(joints.length).fill(L.map + 300);
    if (page && fig && fig.length) {
      const free = joints.map((j, i) => ({ i, s: toScreen([j.x, j.y]) }));
      fig.slice(0, joints.length).forEach((p, f) => {
        let best = 0;
        free.forEach((c, n) => { if (Math.hypot(c.s[0] - p.x, c.s[1] - p.y) < Math.hypot(free[best].s[0] - p.x, free[best].s[1] - p.y)) best = n; });
        const { i, s: [tx, ty] } = free.splice(best, 1)[0];
        const t0 = L.sink + f * L.sinkGap, arrive = t0 + L.sinkTravel;
        sinkAt[i] = arrive;
        const g = svgEl('g', { opacity: 0 }, page);
        g.style.transformBox = 'view-box'; g.style.transformOrigin = '0px 0px';
        svgEl('circle', { r: 8, fill: FM_TEAM[(f % 4) + 1], opacity: 0.25 }, g);
        svgEl('path', { d: fmStarPath(5), fill: '#fff6dc', stroke: FM_TEAM[(f % 4) + 1], 'stroke-width': 1.1, 'stroke-linejoin': 'round' }, g);
        // they hang for a moment, then fall with a slight drift, as if the sky lets them go one by one
        const mx = p.x + (tx - p.x) * 0.3 + (f % 2 ? 18 : -18), my = p.y + (ty - p.y) * 0.25 - 10;
        anims.push(g.animate([{ opacity: 0, transform: TS(p.x, p.y, 1) }, { opacity: 1, transform: TS(p.x, p.y, 1), offset: 0.06 }, { opacity: 1, transform: TS(mx, my, 0.95), offset: 0.4 },
          { opacity: 1, transform: TS(tx, ty, 0.7), offset: 0.94 }, { opacity: 0, transform: TS(tx, ty, 0.4) }],
          { duration: L.sinkTravel + 60, delay: t0, easing: 'cubic-bezier(.45,0,.4,1)', fill: 'both' }));
        // a thin falling trail behind each one
        const trail = svgEl('path', { d: `M${p.x.toFixed(1)} ${p.y.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`, fill: 'none',
          stroke: '#fff6dc', 'stroke-width': 1, 'stroke-linecap': 'round', opacity: 0, pathLength: 100, 'stroke-dasharray': '18 118' }, page);
        anims.push(trail.animate([{ strokeDashoffset: 18, opacity: 0 }, { strokeDashoffset: 0, opacity: 0.6, offset: 0.1 }, { strokeDashoffset: -82, opacity: 0.6, offset: 0.92 }, { strokeDashoffset: -100, opacity: 0 }],
          { duration: L.sinkTravel, delay: t0, easing: 'cubic-bezier(.45,0,.4,1)', fill: 'both' }));
      });
    }
    // the target rings: dashed, on every joint, waiting for their member's star
    joints.forEach(({ x, y, member, k }, i) => {
      const t0 = sinkAt[i] - 60, land = landAt(member, k), tl = land + 300 - t0;
      const target = pin(svgEl('circle', { r: S * 2.2, stroke: '#fff6dc', 'stroke-width': 1, 'stroke-dasharray': '2 3', opacity: 0 }, front), x, y);
      anims.push(target.animate([{ opacity: 0, transform: TS(x, y, 0.4) }, { opacity: 0.9, transform: TS(x, y, 1.3), offset: 200 / tl }, { opacity: 0.6, transform: TS(x, y, 1), offset: 450 / tl },
        { opacity: 0.6, transform: TS(x, y, 1), offset: (tl - 300) / tl }, { opacity: 0, transform: TS(x, y, 0.4) }], { duration: tl, delay: t0, easing: 'ease-out', fill: 'both' }));
    });

    // a meteor shower: shooting stars cross the whole page on one slant; some fall into the bay and splash on landing
    if (page) {
      const r = bay.getBoundingClientRect(), ux = -0.52, uy = 0.854, diag = Math.hypot(vw, vh);
      for (let i = 0; i < 42; i++) {
        const into = i % 3 === 0, D = into ? diag * (0.35 + Math.random() * 0.25) : diag * (0.5 + Math.random() * 0.4);
        const ex = into ? r.left + Math.random() * r.width : Math.random() * vw * 1.3, ey = into ? r.top + Math.random() * r.height * 0.9 : Math.random() * vh * 1.1;
        const x0 = ex - ux * D, y0 = ey - uy * D, tail = 60 + Math.random() * 90, dur = 520 + Math.random() * 380;
        const t = L.meteors + (i / 42) * L.meteorSpan + Math.random() * 120, colour = i % 4 ? '#fff6dc' : FM_TEAM[i % 5];
        for (const [w, c, op] of [[3.2, colour, 0.35], [1.2, '#ffffff', 0.95]]) {
          const p = svgEl('path', { d: `M${x0.toFixed(1)} ${y0.toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)}`, fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', opacity: 0 }, page);
          p.style.strokeDasharray = `${tail.toFixed(1)} ${(D + tail).toFixed(1)}`;
          anims.push(p.animate([{ strokeDashoffset: tail, opacity: 0 }, { strokeDashoffset: tail - D * 0.08, opacity: op, offset: 0.08 },
            { strokeDashoffset: tail - D, opacity: op, offset: into ? 0.92 : 0.85 }, { strokeDashoffset: -D, opacity: 0 }], { duration: dur, delay: t, easing: 'cubic-bezier(.3,0,.8,1)', fill: 'both' }));
        }
        if (into) {
          const splash = svgEl('g', { opacity: 0 }, page);
          splash.style.transformBox = 'view-box'; splash.style.transformOrigin = '0px 0px';
          svgEl('circle', { r: 10, fill: 'none', stroke: colour, 'stroke-width': 1.4 }, splash);
          svgEl('circle', { r: 2.4, fill: '#ffffff' }, splash);
          anims.push(splash.animate([{ opacity: 0, transform: TS(ex, ey, 0.2) }, { opacity: 1, transform: TS(ex, ey, 0.6), offset: 0.2 }, { opacity: 0, transform: TS(ex, ey, 1.8) }],
            { duration: 520, delay: t + dur * 0.9, easing: 'ease-out', fill: 'both' }));
        }
      }
    }

    // the members come in: one comet each from beyond the screen, in its colour, to the start of its line; it runs
    // down the line leaving a star on each joint while the line draws behind it, and locks in at the end
    plan.forEach(({ pts, cum, launch, reach, locked }, member) => {
      const colour = FM_TEAM[member];
      if (page) {
        const scr = pts.map(toScreen);
        const a = (-110 + member * 72 + 15) * Math.PI / 180, far = Math.max(vw, vh) * 1.15;
        const from = [scr[0][0] + Math.cos(a) * far, scr[0][1] + Math.sin(a) * far];
        const route = [from, ...scr], seg = route.slice(1).map(([x, y], k) => Math.hypot(x - route[k][0], y - route[k][1]));
        const total = seg.reduce((p, q) => p + q, 0) || 1, D0 = seg[0], dur = reach - launch + L.run;
        const tA = (reach - launch) / dur, offs = [0, tA, ...cum.slice(1).map(c => tA + (1 - tA) * c)];
        const ease = 'cubic-bezier(.25,.6,.3,1)';
        const d = 'M' + route.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
        const dist = [0, D0, ...cum.slice(1).map(c => D0 + (total - D0) * c)];
        for (const [w, c, op, tl] of [[9, colour, 0.35, 150], [3, colour, 0.95, 110], [1.2, '#ffffff', 1, 60]]) {
          const tail = svgEl('path', { d, fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0 }, page);
          tail.style.strokeDasharray = `${tl} ${(total + tl).toFixed(1)}`;
          anims.push(tail.animate(dist.map((s, k) => ({ strokeDashoffset: tl - s, offset: offs[k], easing: k === 0 ? ease : 'linear' })),
            { duration: dur, delay: launch, fill: 'both' }));
          anims.push(tail.animate([{ opacity: 0 }, { opacity: op, offset: 0.04 }, { opacity: op, offset: 0.97 }, { opacity: 0 }], { duration: dur + 120, delay: launch, fill: 'both' }));
        }
        const head = svgEl('g', { opacity: 0 }, page);
        head.style.transformBox = 'view-box'; head.style.transformOrigin = '0px 0px';
        svgEl('circle', { r: 14, fill: colour, opacity: 0.3 }, head);
        svgEl('path', { d: fmStarPath(8), fill: colour, stroke: '#ffffff', 'stroke-width': 1.3, 'stroke-linejoin': 'round' }, head);
        svgEl('circle', { r: 3, fill: '#ffffff' }, head);
        anims.push(head.animate(route.map(([x, y], k) => ({ transform: TS(x, y, k === route.length - 1 ? 0.7 : 1), offset: offs[k], easing: k === 0 ? ease : 'linear' })),
          { duration: dur, delay: launch, fill: 'both' }));
        anims.push(head.animate([{ opacity: 0 }, { opacity: 1, offset: 0.04 }, { opacity: 1, offset: 0.98 }, { opacity: 0 }], { duration: dur + 80, delay: launch, fill: 'both' }));
        // the way in stays on the page a moment as a thin line of light
        const trace = svgEl('path', { d: `M${from[0].toFixed(1)} ${from[1].toFixed(1)} L${scr[0][0].toFixed(1)} ${scr[0][1].toFixed(1)}`, fill: 'none', stroke: colour,
          'stroke-width': 1.3, 'stroke-linecap': 'round', opacity: 0 });
        page.insertBefore(trace, sky ? sky.nextSibling : page.firstChild);
        trace.style.strokeDasharray = `${D0.toFixed(1)} ${D0.toFixed(1)}`;
        anims.push(trace.animate([{ strokeDashoffset: D0, easing: ease }, { strokeDashoffset: 0, offset: tA }, { strokeDashoffset: 0 }], { duration: dur, delay: launch, fill: 'both' }));
        anims.push(trace.animate([{ opacity: 0 }, { opacity: 0.45, offset: 0.05 }, { opacity: 0.45, offset: 0.6 }, { opacity: 0 }], { duration: dur + 1500, delay: launch, easing: 'ease-in', fill: 'both' }));
      }
      // the lock: when the comet reaches the last joint, a ring snaps shut on it and a cross of light flares
      const [lx, ly] = pts[pts.length - 1];
      const lock = pin(svgEl('g', { opacity: 0 }, front), lx, ly);
      svgEl('circle', { r: S * 3.4, stroke: colour, 'stroke-width': 2 }, lock);
      svgEl('path', { d: `M${-S * 5} 0 H${S * 5} M0 ${-S * 5} V${S * 5}`, stroke: '#ffffff', 'stroke-width': 1.4 }, lock);
      anims.push(lock.animate([{ opacity: 0, transform: TS(lx, ly, 2.2) }, { opacity: 1, transform: TS(lx, ly, 0.55), offset: 0.35 }, { opacity: 1, transform: TS(lx, ly, 0.7), offset: 0.5 },
        { opacity: 0, transform: TS(lx, ly, 1.3) }], { duration: 640, delay: locked - 140, easing: 'ease-out', fill: 'both' }));
    });

    // the stars, in the bay: a ping as each lands, then it stays lit and glares until the lights come back
    joints.forEach(({ x, y, member, k }) => {
      const colour = FM_TEAM[member], n = member * 3 + k, at = landAt(member, k);
      const ping = pin(svgEl('circle', { r: S * 2.4, stroke: colour, 'stroke-width': 1.6 }, front), x, y);
      anims.push(ping.animate([{ transform: TS(x, y, 0.2), opacity: 0 }, { transform: TS(x, y, 0.5), opacity: 0.9, offset: 0.15 },
        { transform: TS(x, y, 1.4), opacity: 0 }], { duration: 560, delay: at, easing: 'ease-out', fill: 'both' }));
      const star = pin(svgEl('g', { opacity: 0 }, front), x, y);
      svgEl('circle', { r: S * 1.6, fill: colour, opacity: 0.22 }, star);
      // the glare: long light spikes, and shorter ones on the diagonals, that breathe while the star waits
      const spikes = svgEl('g', { stroke: '#ffffff' }, star);
      svgEl('path', { d: `M${-S * 4.2} 0 H${S * 4.2} M0 ${-S * 4.2} V${S * 4.2}`, 'stroke-width': 0.9, opacity: 0.8 }, spikes);
      svgEl('path', { d: `M${-S * 2.1} ${-S * 2.1} L${S * 2.1} ${S * 2.1} M${S * 2.1} ${-S * 2.1} L${-S * 2.1} ${S * 2.1}`, 'stroke-width': 0.6, opacity: 0.5 }, spikes);
      svgEl('path', { d: fmStarPath(S), fill: colour, stroke: '#fff6dc', 'stroke-width': 1 }, star);
      svgEl('circle', { r: S * 0.3, fill: '#ffffff' }, star);
      const beat = 760 + n * 23;
      anims.push(spikes.animate([{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }], { duration: beat, delay: at + 380, iterations: Math.max(1, Math.floor((L.lights - at - 380) / beat)), easing: 'ease-in-out' }));
      const T = sc => TS(x, y, sc);
      // joining the sky: when the lights come back the star lifts off its joint and flies up into the band
      const ang = (-28 + L.turn * (L.lights + L.rise) / L.end) * Math.PI / 180, u = (n / 14 - 0.5) * vb.width * 0.9 + (Math.random() - 0.5) * 24;
      const tx = bx + Math.cos(ang) * u, ty = by + Math.sin(ang) * u;
      const life = L.end - at, up = L.lights + 120 * (n % 5) / 4;
      anims.push(star.animate([
        { opacity: 0, transform: T(0.2) }, { opacity: 1, transform: T(1.6), offset: 140 / life }, { opacity: 1, transform: T(1), offset: 380 / life },
        { opacity: 1, transform: T(1), offset: (L.flash - at) / life }, { opacity: 1, transform: T(1.7), offset: (L.flash + 160 - at) / life },
        { opacity: 1, transform: T(1), offset: (L.flash + 520 - at) / life }, { opacity: 1, transform: T(1), offset: (up - at) / life, easing: 'cubic-bezier(.5,0,.3,1)' },
        { opacity: 0.95, transform: TS(tx, ty, 0.38), offset: (L.lights + L.rise - at) / life },
        { opacity: 0, transform: TS(tx, ty, 0.3) },
      ], { duration: life, delay: at, easing: 'ease-out', fill: 'both' }));
      // glare across the screen: at the flash the star's spikes shoot out to the edges of the window and fade
      if (page) {
        const [sx, sy] = toScreen([x, y]), span = Math.hypot(vw, vh), t = L.flash - 60 + member * 40 + k * 25;
        for (const [rot, w, op] of [[0, 1.2, 0.85], [90, 1.2, 0.85], [45, 0.7, 0.45], [-45, 0.7, 0.45]]) {
          if (rot % 90 && k !== 1) continue;
          const ray = svgEl('g', {}, page);
          ray.style.transformBox = 'view-box'; ray.style.transformOrigin = '0px 0px';
          svgEl('path', { d: `M${-span} 0 H${span}`, stroke: colour, 'stroke-width': w * 4, opacity: op * 0.35 }, ray);
          svgEl('path', { d: `M${-span} 0 H${span}`, stroke: '#ffffff', 'stroke-width': w, opacity: op }, ray);
          const R = sc => `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) rotate(${rot}deg) scale(${sc}, 1)`;
          anims.push(ray.animate([{ transform: R(0.01), opacity: 0 }, { transform: R(0.25), opacity: 1, offset: 0.12 }, { transform: R(1), opacity: 0.8, offset: 0.5 }, { transform: R(1), opacity: 0 }],
            { duration: 1000, delay: t, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' }));
        }
      }
    });

    // the constellation: each member's line draws behind its comet, in time with it
    plan.forEach(({ pts, cum, reach }, member) => {
      const d = 'M' + pts.map(([x, y]) => `${x} ${y}`).join(' L');
      const start = reach, life = L.end - start, f = o => o * L.run / life;
      for (const [width, op] of [[9, 0.22], [2.4, 0.95]]) {
        const line = svgEl('path', { d, stroke: FM_TEAM[member], 'stroke-width': width, opacity: op, pathLength: 100, 'stroke-dasharray': '100 100' }, front);
        front.insertBefore(line, front.children[1] || null);
        anims.push(line.animate([
          ...cum.map(c => ({ strokeDashoffset: 100 - c * 100, opacity: op, offset: f(c) })),
          { strokeDashoffset: 0, opacity: op, offset: (L.flash - start) / life, easing: 'ease-in-out' }, { strokeDashoffset: 0, opacity: Math.min(1, op * 1.6), offset: (L.flash + 200 - start) / life, easing: 'ease-in-out' },
          { strokeDashoffset: 0, opacity: op, offset: (L.lights - start) / life, easing: 'ease-in-out' }, { strokeDashoffset: 0, opacity: 0 },
        ], { duration: life, delay: start, fill: 'both' }));
      }
      // at the flash, each star shoots a ray of light to the next one along the line
      const js = FM_JOINTS[member];
      js.slice(0, -1).forEach(([x1, y1], j) => {
        const [x2, y2] = js[j + 1];
        for (const [width, colour, op] of [[7, FM_TEAM[member], 0.45], [2.4, '#ffffff', 1]]) {
          const ray = svgEl('path', { d: `M${x1} ${y1} L${x2} ${y2}`, stroke: colour, 'stroke-width': width, opacity: 0, pathLength: 100, 'stroke-dasharray': '100 100' }, front);
          anims.push(ray.animate([{ strokeDashoffset: 100, opacity: 0 }, { strokeDashoffset: 95, opacity: op, offset: 0.02 }, { strokeDashoffset: 0, opacity: op, offset: 0.35 }, { strokeDashoffset: 0, opacity: 0 }],
            { duration: 560, delay: L.flash - 200 + j * 90 + member * 25, easing: 'ease-out', fill: 'both' }));
        }
      });
      // once the line is drawn, a spark runs along it from the body out to the last joint
      for (const [width, colour, op] of [[8, FM_TEAM[member], 0.5], [3, '#ffffff', 1]]) {
        const spark = svgEl('path', { d, stroke: colour, 'stroke-width': width, opacity: 0, pathLength: 100, 'stroke-dasharray': '6 106' }, front);
        anims.push(spark.animate([{ strokeDashoffset: 6, opacity: 0 }, { strokeDashoffset: 0, opacity: op, offset: 0.06 },
          { strokeDashoffset: -94, opacity: op, offset: 0.9 }, { strokeDashoffset: -100, opacity: 0 }], { duration: L.spark, delay: start + L.run + 200, easing: 'ease-in-out', fill: 'both' }));
      }
    });

    // the flash: the new arms burst white and a ring of the five colours crosses the bay
    const cx = bbox.x + bbox.width / 2, cy = bbox.y + bbox.height / 2;
    const burst = pin(svgEl('circle', { r: Math.max(bbox.width, bbox.height) * 0.55, fill: '#ffffff' }, front), cx, cy);
    anims.push(burst.animate([{ transform: TS(cx, cy, 0.2), opacity: 0 }, { transform: TS(cx, cy, 1), opacity: 0.85, offset: 0.2 },
      { transform: TS(cx, cy, 1.8), opacity: 0 }], { duration: 600, delay: L.flash, easing: 'ease-out', fill: 'both' }));
    const reachR = Math.hypot(vb.width, vb.height);
    [...FM_TEAM, '#ffffff'].forEach((colour, k) => {
      const ring = pin(svgEl('circle', { r: reachR, stroke: colour, 'stroke-width': k === 5 ? 3 : 2.2 }, back), cx, cy);
      ring.setAttribute('vector-effect', 'non-scaling-stroke');
      const s0 = 20 / reachR;
      anims.push(ring.animate([{ transform: TS(cx, cy, s0), opacity: 0 }, { transform: TS(cx, cy, s0 * 3), opacity: 0.9, offset: 0.08 },
        { transform: TS(cx, cy, 1), opacity: 0 }], { duration: 1100, delay: L.flash + (k === 5 ? 0 : 70 + k * 60), easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' }));
    });

    // the galaxy: after the flash the turning sky winds up round the robot, its stars gathering into five spiral arms
    // in the five colours round a bright core, spinning faster as it forms; it unwinds again as the lights come back
    const gx = 200, gy = 290, galaxy = svgEl('g', {});
    back.insertBefore(galaxy, rings.nextSibling);
    galaxy.style.transformBox = 'view-box'; galaxy.style.transformOrigin = `${gx}px ${gy}px`;
    const gLife = L.lights + L.rise - L.galaxy;
    anims.push(galaxy.animate([{ transform: 'rotate(0deg)', opacity: 0 }, { transform: 'rotate(40deg)', opacity: 1, offset: 0.12 },
      { transform: 'rotate(260deg)', opacity: 1, offset: (L.lights - L.galaxy) / gLife }, { transform: 'rotate(330deg)', opacity: 0 }],
      { duration: gLife, delay: L.galaxy, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'both' }));
    const core = svgEl('g', {}, galaxy);
    svgEl('circle', { cx: gx, cy: gy, r: 46, fill: '#fffbe6', opacity: 0.12 }, core);
    svgEl('circle', { cx: gx, cy: gy, r: 20, fill: '#fffbe6', opacity: 0.25 }, core);
    const gR = Math.max(vb.width, vb.height) * 0.62;
    FM_TEAM.forEach((colour, arm) => {
      for (let j = 0; j < 28; j++) {
        const t = j / 27, r = 22 + t * gR, th = (arm * 72 + t * 250 + (Math.random() - 0.5) * 10) * Math.PI / 180;
        const fx = gx + Math.cos(th) * r + (Math.random() - 0.5) * 10, fy = gy + Math.sin(th) * r + (Math.random() - 0.5) * 10;
        const sx = vb.x + Math.random() * vb.width, sy = vb.y + Math.random() * vb.height;
        const dot = svgEl('circle', { cx: 0, cy: 0, r: (1.6 - t) * 1.2 + 0.6, fill: j % 3 ? colour : '#fff6dc', opacity: 0 }, galaxy);
        dot.style.transformBox = 'view-box'; dot.style.transformOrigin = '0px 0px';
        const op = 0.5 + (1 - t) * 0.45, dly = Math.random() * 300;
        anims.push(dot.animate([{ opacity: 0, transform: TS(sx, sy, 1) }, { opacity: op * 0.6, transform: TS(sx, sy, 1), offset: 0.08 },
          { opacity: op, transform: TS(fx, fy, 1), offset: L.form / (gLife - dly) }, { opacity: op, transform: TS(fx, fy, 1), offset: (L.lights - L.galaxy - dly) / (gLife - dly) },
          { opacity: 0, transform: TS(fx + (fx - gx) * 0.4, fy + (fy - gy) * 0.4, 0.5) }], { duration: gLife - dly, delay: L.galaxy + dly, easing: 'ease-in-out', fill: 'both' }));
      }
    });

    return Promise.allSettled(anims.map(a => a.finished)).then(() => { back.remove(); front.remove(); if (page) page.remove(); });
  }

  // flight: warp jumps (Axel's pick, 2026-12-11), now through the joints of a giant copy of the robot's arm frame
  themes.flashman = { charge: supernovaClick, flight: { cue: lightspeedCue, duration: FM_FLY.duration, dash: true, rest: FM_FLY.rest, path: warpJumpPath, trail: warpJumpTrail,
    land: starConstellation } };
})(typeof window !== 'undefined' ? window : globalThis);
