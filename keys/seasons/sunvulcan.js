// Sun Vulcan (1981): the sunrise and eclipse over the page, the slide down a sunbeam from sunset to night, and the
// sunrise landing with sky, sea and land on the back wall and a solar flare.
// Registers its theme in SentaiKeyTurnKit.themes; keys/key-turn.js plays it (see docs/DESIGN.md, "Part install").
(function (root) {
  'use strict';
  const { themes, svgEl, clamp, wait, randomId, qPt, mix, bayBox, pageLayer } = root.SentaiKeyTurnKit;

  const SVF_RIDE = 4800;   // Sun Vulcan's ride along the sunbeam, ms (used by the themes below)

  // Sun Vulcan's click (Axel's picks, 2026-12-12: "One sunrise", "Horizon across the page" and "Eclipse over the
  // whole page"; no counted beats). A horizon draws itself across the window, sky above, sea and land below, and one
  // sun rises out of the sea. As it climbs the three domains wake together in the members' colours: the sky turns
  // blue, glints of teal run over the sea and a gold rim lights along the hills, while the key's three marks light in
  // the same colours. At the top of its climb the moon slides over it: the page goes dark, the stars come back, the
  // corona fills the window with streamers and red prominences at the rim, then the diamond ring flashes. The moon
  // slides off, day comes back, and the sun sinks into the key's own sun, which lights all twelve rays in one sweep
  // and bursts them out past the rim. Screen pixels, on a layer over the page; a soft hole keeps the key clear.
  const SV_DOMAINS = [['#6ec6ff', 'sky'], ['#2bb5a8', 'sea'], ['#e0a63a', 'land']];
  const SVK = { scene: 900, riseAt: 700, rise: 2800, moon: 1500, total: 1400, diamond: 700, off: 700, sink: 1000, sweep: 360, burst: 650, out: 900 };
  async function sunriseClick({ rotor, face, layer }) {
    const overlay = svgEl('svg', { viewBox: '0 0 240 545', 'aria-hidden': 'true' }, rotor);
    overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    const page = pageLayer();
    const anims = [];
    const keep = a => (anims.push(a), a);
    const box = rotor.getBoundingClientRect();
    const keyPx = (x, y) => [box.left + box.width * x / 240, box.top + box.height * y / 545];
    function ignite(source, attrs, delay, frames) {
      const light = source.cloneNode(false);
      for (const [k, v] of Object.entries(attrs)) light.setAttribute(k, v);
      light.removeAttribute('style');
      overlay.append(light);
      keep(light.animate(frames || [{ opacity: 0 }, { opacity: 1 }], { delay, duration: 90, fill: 'both' }));
      return light;
    }
    const T = SVK, tMoon = T.riseAt + T.rise, tTotal = tMoon + T.moon, tDiamond = tTotal + T.total, tOff = tDiamond + 300,
      tSink = tOff + T.off, tKey = tSink + T.sink;
    let sun = null;
    try {
      const [kx, ky] = keyPx(120, 146), keyR = box.width * 28 / 240;
      const scene = page ? svHorizonScene(page, box, kx, ky, keep) : null;
      if (scene) sun = svSun(page, scene);
      // the key's three marks wake with the domains, all at once
      const marks = Array.from(layer(face, 'marks').children);
      marks.forEach((mark, i) => {
        const [colour] = SV_DOMAINS[i % 3];
        const lit = ignite(mark, { fill: '#fff4ae', stroke: colour, 'stroke-width': 5 }, T.riseAt + T.rise * 0.35);
        keep(lit.animate([{ opacity: 0 }, { opacity: 1 }], { delay: T.riseAt + T.rise * 0.35, duration: T.rise * 0.5, easing: 'ease-out', fill: 'both' }));
      });
      // the key's own sun dims under the eclipse too, so it still reads on the small HQ key
      const keyDisc = svgEl('circle', { cx: 120, cy: 146, r: 29, fill: '#1a0f08', opacity: 0 }, overlay);
      keep(keyDisc.animate([{ opacity: 0 }, { opacity: 0.88 }], { delay: tMoon + T.moon * 0.5, duration: T.moon * 0.5, fill: 'both' }));
      keep(keyDisc.animate([{ opacity: 0.88 }, { opacity: 0 }], { delay: tOff, duration: T.off, fill: 'forwards' }));
      const keyCorona = svgEl('circle', { cx: 120, cy: 146, r: 33, fill: 'none', stroke: '#ffe28a', 'stroke-width': 7, opacity: 0 }, overlay);
      keyCorona.style.filter = 'drop-shadow(0 0 8px #ffb52e)';
      keep(keyCorona.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0.65, offset: 0.5 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }],
        { delay: tTotal, duration: T.total + 600, fill: 'both' }));

      if (scene) {
        await wait(T.riseAt);
        // 1. one sunrise: out of the sea, curving up towards the key
        await sun.move(scene.rise, T.rise, t => 1 - Math.pow(1 - t, 2.2));
        // 2. the eclipse at the top of the climb
        await scene.eclipse(sun);
        // 3. the sun sinks into the key's sun
        await sun.move([sun.at(), [kx + (scene.zx - kx) * 0.25, Math.min(scene.zy, ky) - (ky - scene.zy) * 0.15], [kx, ky]], T.sink,
          t => t * t * (3 - 2 * t), keyR);
        sun.fade(160);
        scene.fade();
      } else await wait(tKey);

      // 4. the key lights all twelve rays in one sweep, clockwise from noon, and bursts them past the rim
      const rays = Array.from(layer(face, 'lines').children), lit = [];
      for (let i = 0; i < 12; i++) {
        const ray = rays[(9 + i) % 12];
        if (!ray) continue;
        const r = ignite(ray, { stroke: '#ffdf67', 'stroke-width': 9, 'stroke-linecap': 'round' }, i * (T.sweep / 12));
        r.style.transformBox = 'view-box'; r.style.transformOrigin = '120px 146px';
        lit.push(r);
      }
      await wait(T.sweep + 80);
      if (page) svKeyBurstRing(page, kx, ky, keyR, keep);
      lit.forEach(r => keep(r.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(2.5)', opacity: 1, offset: 0.38 }, { transform: 'scale(4.8)', opacity: 0 }],
        { duration: T.burst, easing: 'ease-out', fill: 'forwards' })));
      keep(face.animate([{ filter: 'none' }, { filter: 'drop-shadow(0 0 9px #ffc93c) brightness(1.25)', offset: 0.4 }, { filter: 'none' }], { duration: T.burst + 200 }));
      await Promise.allSettled(anims.map(a => a.finished));
    } finally {
      if (sun) sun.stop();
      overlay.remove();
      if (page) page.remove();
    }
  }

  // The horizon scene over the page: night veil, sky, stars, sea and land, each domain with a lit layer in its member's
  // colour that wakes as the sun rises; and the eclipse, which it runs at the top of the sun's climb.
  function svHorizonScene(page, box, kx, ky, keep) {
    const vw = innerWidth, vh = innerHeight, T = SVK;
    const uid = randomId('svk-');
    const hy = clamp(ky + box.height * 0.3, vh * 0.45, vh * 0.86);
    const R = clamp(Math.min(vw, vh) * 0.085, 30, 88);
    const x0 = clamp(kx + vw * 0.3, R * 1.6, vw - R * 1.6);
    const zx = x0 - (x0 - kx) * 0.3, zy = clamp(ky - vh * 0.26, R * 2.4, hy - R * 2.2);
    const coast = Math.min(vw - 40, Math.max(x0 + R * 2.2, vw * 0.62));
    const defs = svgEl('defs', {}, page);
    // the hole that keeps the key clear
    const holeG = svgEl('radialGradient', { id: uid + '-hole' }, defs);
    [[0, 1], [0.62, 1], [1, 0]].forEach(([o, a]) => svgEl('stop', { offset: o, 'stop-color': '#000', 'stop-opacity': a }, holeG));
    const hole = svgEl('mask', { id: uid + '-mask', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: vw, height: vh }, defs);
    svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: '#fff' }, hole);
    const [hx, hy2] = [box.left + box.width / 2, box.top + box.height * 150 / 545], hr = box.width * 0.66;
    svgEl('circle', { cx: hx, cy: hy2, r: hr, fill: `url(#${uid}-hole)` }, hole);
    const grad = (id, stops, attrs = { x1: 0, y1: 0, x2: 0, y2: 1 }) => {
      const g = svgEl('linearGradient', { id: uid + id, ...attrs }, defs);
      stops.forEach(([o, c, a = 1]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g));
      return `url(#${uid + id})`;
    };
    const sceneG = svgEl('g', { mask: `url(#${uid}-mask)` }, page);
    const fade = (node, t0, dur, to, from = 0, easing = 'ease-out') =>
      keep(node.animate([{ opacity: from }, { opacity: to }], { delay: t0, duration: dur, easing, fill: from === 0 ? 'both' : 'forwards' }));
    // night: a veil over the page and a dark sky down to the horizon
    const veil = svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: '#050817', opacity: 0 }, sceneG);
    fade(veil, 0, T.scene, 0.6);
    const night = svgEl('rect', { x: 0, y: 0, width: vw, height: hy, fill: grad('-night', [[0, '#050a24'], [1, '#13204f']]), opacity: 0 }, sceneG);
    fade(night, 0, T.scene, 0.55);
    // the sky domain: dawn blue, with streaks of cloud lit in the sky member's colour
    const dawn = svgEl('rect', { x: 0, y: 0, width: vw, height: hy, opacity: 0,
      fill: grad('-dawn', [[0, '#173d7a'], [0.55, '#3f8fd6'], [0.86, '#9fd8ff'], [1, '#ffd58a']]) }, sceneG);
    const stars = svgEl('g', { fill: '#ffffff', opacity: 0 }, sceneG);
    for (let i = 0; i < 46; i++) {
      const s = svgEl('circle', { cx: (Math.random() * vw).toFixed(1), cy: (Math.random() * hy * 0.92).toFixed(1), r: (0.6 + Math.random() * 1.3).toFixed(2) }, stars);
      s.animate([{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }], { duration: 700 + Math.random() * 900, delay: Math.random() * 600, iterations: Infinity });
    }
    fade(stars, 200, T.scene, 0.9);
    const clouds = svgEl('g', { fill: 'none', stroke: SV_DOMAINS[0][0], 'stroke-linecap': 'round', opacity: 0 }, sceneG);
    for (let i = 0; i < 6; i++) {
      const y = hy * (0.18 + i * 0.12), x = Math.random() * vw * 0.6, w = vw * (0.25 + Math.random() * 0.35);
      svgEl('path', { d: `M${x.toFixed(0)} ${y.toFixed(0)} Q${(x + w / 2).toFixed(0)} ${(y - 6).toFixed(0)} ${(x + w).toFixed(0)} ${y.toFixed(0)}`,
        'stroke-width': (2 + Math.random() * 3).toFixed(1), opacity: (0.35 + Math.random() * 0.4).toFixed(2) }, clouds);
    }
    clouds.style.filter = 'blur(1.5px)';
    // below the horizon: the sea, and the land from the coast to the right edge
    const ground = svgEl('g', {}, page);
    ground.setAttribute('mask', `url(#${uid}-mask)`);
    const sea = svgEl('rect', { x: 0, y: hy, width: vw, height: vh - hy, fill: grad('-sea', [[0, '#0d4a46'], [1, '#03100f']]), opacity: 0 }, ground);
    fade(sea, 0, T.scene, 0.88);
    const glints = svgEl('g', { stroke: '#9ff5ea', 'stroke-linecap': 'round', opacity: 0 }, ground);
    for (let i = 0; i < 34; i++) {
      // most glints gather in a path under the rising sun
      const near = i < 20, y = hy + 4 + Math.pow(Math.random(), 1.4) * (vh - hy) * 0.8;
      const spread = near ? R * (0.4 + (y - hy) / (vh - hy) * 2.2) : coast;
      const x = near ? x0 + (Math.random() - 0.5) * spread * 2 : Math.random() * coast;
      const w = 4 + Math.random() * (near ? 22 : 12);
      const g = svgEl('line', { x1: (x - w / 2).toFixed(1), y1: y.toFixed(1), x2: (x + w / 2).toFixed(1), y2: y.toFixed(1),
        'stroke-width': (1 + Math.random() * 1.6).toFixed(1), stroke: Math.random() < 0.5 ? SV_DOMAINS[1][0] : '#c9fff6' }, glints);
      g.animate([{ opacity: 0.2 }, { opacity: 1 }, { opacity: 0.2 }], { duration: 380 + Math.random() * 520, delay: Math.random() * 400, iterations: Infinity });
    }
    const hill = k => coast + (vw - coast) * k;
    const peaks = [[0, 0], [0.18, 0.06], [0.34, 0.035], [0.55, 0.1], [0.74, 0.06], [0.9, 0.12], [1, 0.08]];
    const ridge = peaks.map(([k, h]) => [hill(k), hy - h * vh * 0.6]);
    const ridgeD = 'M' + ridge.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
    const land = svgEl('path', { d: `${ridgeD} L${vw} ${vh} L${(coast - 40).toFixed(1)} ${vh} L${(coast - 10).toFixed(1)} ${hy} Z`,
      fill: grad('-land', [[0, '#2b1c0a'], [1, '#0e0904']]), opacity: 0 }, ground);
    fade(land, 0, T.scene, 0.94);
    const fields = svgEl('g', { fill: 'none', stroke: SV_DOMAINS[2][0], 'stroke-width': 1.2, opacity: 0 }, ground);
    for (let i = 1; i <= 4; i++) {
      const y = hy + (vh - hy) * i * 0.16;
      svgEl('path', { d: `M${(coast - 30 + i * 6).toFixed(0)} ${y.toFixed(0)} Q${((coast + vw) / 2).toFixed(0)} ${(y - 10 - i * 3).toFixed(0)} ${vw} ${(y - 4).toFixed(0)}`,
        opacity: (0.6 - i * 0.1).toFixed(2) }, fields);
    }
    const rimGlow = svgEl('path', { d: ridgeD, fill: 'none', stroke: SV_DOMAINS[2][0], 'stroke-width': 7, opacity: 0, 'stroke-linejoin': 'round' }, ground);
    rimGlow.style.filter = 'blur(4px)';
    const rim = svgEl('path', { d: ridgeD, fill: 'none', stroke: '#ffd98a', 'stroke-width': 2.2, 'stroke-linejoin': 'round',
      pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, ground);
    // the horizon line draws itself out from the sunrise point
    const hzG = svgEl('line', { x1: 0, y1: hy, x2: vw, y2: hy, stroke: '#ffcf8a', 'stroke-width': 6, opacity: 0 }, ground);
    hzG.style.filter = 'blur(3px)';
    const hz = svgEl('line', { x1: 0, y1: hy, x2: vw, y2: hy, stroke: '#ffe9c0', 'stroke-width': 1.6 }, ground);
    for (const l of [hz, hzG]) { l.style.transformBox = 'view-box'; l.style.transformOrigin = `${x0}px ${hy}px`; }
    keep(hz.animate([{ transform: 'scale(0, 1)', opacity: 0 }, { transform: 'scale(1, 1)', opacity: 0.9 }], { duration: T.scene, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'both' }));
    keep(hzG.animate([{ transform: 'scale(0, 1)', opacity: 0 }, { transform: 'scale(1, 1)', opacity: 0.55 }], { duration: T.scene, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'both' }));

    // the three domains wake together as the sun climbs
    const r0 = T.riseAt, rd = T.rise;
    fade(dawn, r0 + rd * 0.1, rd * 0.85, 0.72, 0, 'ease-in-out');
    fade(clouds, r0 + rd * 0.3, rd * 0.6, 1, 0, 'ease-in-out');
    keep(stars.animate([{ opacity: 0.9 }, { opacity: 0.12 }], { delay: r0 + rd * 0.2, duration: rd * 0.7, fill: 'forwards' }));
    fade(glints, r0 + rd * 0.15, rd * 0.6, 1, 0, 'ease-in-out');
    fade(fields, r0 + rd * 0.4, rd * 0.5, 1, 0, 'ease-in-out');
    fade(rimGlow, r0 + rd * 0.4, rd * 0.5, 0.85, 0, 'ease-in-out');
    keep(rim.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { delay: r0 + rd * 0.3, duration: rd * 0.6, easing: 'ease-out', fill: 'both' }));

    const tMoon = r0 + rd;
    const eclipse = async (sunObj) => {
      // the moon slides over the sun; the page goes dark and the stars come back
      const ecl = svgEl('g', {}, page);
      const glow = svgEl('circle', { cx: zx, cy: zy, r: Math.max(vw, vh) * 0.6, opacity: 0 }, ecl);
      const gg = svgEl('radialGradient', { id: uid + '-glow' }, defs);
      [[0, '#fff3c4', 0.55], [0.12, '#ffe7a8', 0.3], [0.45, '#ffd27a', 0.08], [1, '#ffd27a', 0]].forEach(([o, c, a]) =>
        svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, gg));
      glow.setAttribute('fill', `url(#${uid}-glow)`);
      // the corona: long tapering streamers out into the window, a bright inner ring and red prominences at the rim
      const streamers = svgEl('g', { fill: '#fff1c4', opacity: 0 }, ecl);
      streamers.style.filter = 'blur(2.5px)';
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2 + (Math.random() - 0.5) * 0.2, len = R * (2.6 + Math.random() * 3.6) * (i % 2 ? 0.75 : 1), w = R * (0.12 + Math.random() * 0.12);
        const p = (r, da) => `${(zx + Math.cos(a + da) * r).toFixed(1)} ${(zy + Math.sin(a + da) * r).toFixed(1)}`;
        const s = svgEl('path', { d: `M${p(R * 0.95, -w / R)} Q${p(len * 0.55, -w / R * 0.4)} ${p(len, 0)} Q${p(len * 0.55, w / R * 0.4)} ${p(R * 0.95, w / R)} Z`,
          opacity: (0.35 + Math.random() * 0.45).toFixed(2) }, streamers);
        keep(s.animate([{ opacity: 0.3 }, { opacity: 0.85 }, { opacity: 0.45 }], { duration: 500 + Math.random() * 600, iterations: 4, direction: 'alternate', delay: T.moon }));
      }
      const ring = svgEl('circle', { cx: zx, cy: zy, r: R * 1.08, fill: 'none', stroke: '#fff8e4', 'stroke-width': R * 0.2, opacity: 0 }, ecl);
      ring.style.filter = 'blur(3px)';
      const proms = svgEl('g', { fill: '#ff5f7e', opacity: 0 }, ecl);
      for (let i = 0; i < 5; i++) {
        const a = Math.random() * Math.PI * 2, h = R * (0.18 + Math.random() * 0.2);
        const p = (r, da) => `${(zx + Math.cos(a + da) * r).toFixed(1)} ${(zy + Math.sin(a + da) * r).toFixed(1)}`;
        svgEl('path', { d: `M${p(R, -0.12)} Q${p(R + h * 2, -0.05)} ${p(R + h, 0.04)} Q${p(R + h * 0.4, 0.1)} ${p(R, 0.14)} Z` }, proms);
      }
      proms.style.filter = 'blur(0.6px)';
      const moon = svgEl('circle', { cx: zx, cy: zy, r: R * 1.02, fill: '#03050c' }, ecl);
      keep(moon.animate([{ transform: `translate(${(R * 2.6).toFixed(1)}px, ${(-R * 1.1).toFixed(1)}px)` }, { transform: 'translate(0px, 0px)' }],
        { duration: T.moon, easing: 'cubic-bezier(.3,.2,.4,1)', fill: 'forwards' }));
      // darkness grows as the moon covers more of the sun
      const dark = { delay: T.moon * 0.4, duration: T.moon * 0.6, easing: 'ease-in', fill: 'forwards' };
      setTimeout(() => sunObj.shade(true, T.moon * 0.35), T.moon * 0.65);
      keep(dawn.animate([{ opacity: 0.72 }, { opacity: 0.05 }], dark));
      keep(clouds.animate([{ opacity: 1 }, { opacity: 0.15 }], dark));
      keep(veil.animate([{ opacity: 0.6 }, { opacity: 0.86 }], dark));
      keep(stars.animate([{ opacity: 0.12 }, { opacity: 1 }], dark));
      keep(ground.animate([{ opacity: 1 }, { opacity: 0.4 }], dark));
      await new Promise(r => setTimeout(r, T.moon));
      // totality
      keep(glow.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: 'forwards' }));
      keep(streamers.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: 'forwards' }));
      keep(ring.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, fill: 'forwards' }));
      keep(proms.animate([{ opacity: 0 }, { opacity: 0.95 }, { opacity: 0.7 }, { opacity: 0.95 }], { duration: T.total, fill: 'forwards' }));
      for (const n of [streamers, glow]) { n.style.transformBox = 'view-box'; n.style.transformOrigin = `${zx}px ${zy}px`; }
      keep(streamers.animate([{ transform: 'rotate(0deg) scale(.92)' }, { transform: 'rotate(6deg) scale(1.04)' }], { duration: T.total + 900, easing: 'ease-out', fill: 'forwards' }));
      await new Promise(r => setTimeout(r, T.total));
      // the diamond ring: the first bead of sunlight on the upper-right limb, a flare over the window and a flash
      const dx = zx + R * 0.74, dy = zy - R * 0.68, F = Math.min(vw, vh) * 0.38;
      const diamond = svgEl('g', {}, page);
      svgEl('circle', { cx: dx, cy: dy, r: F * 0.07, fill: '#ffffff' }, diamond).style.filter = 'drop-shadow(0 0 16px #fff3b0)';
      svgEl('path', { d: `M${dx} ${dy - F} L${dx + F * 0.05} ${dy - F * 0.05} L${dx + F} ${dy} L${dx + F * 0.05} ${dy + F * 0.05} L${dx} ${dy + F} L${dx - F * 0.05} ${dy + F * 0.05} L${dx - F} ${dy} L${dx - F * 0.05} ${dy - F * 0.05} Z`, fill: '#fffbe0' }, diamond);
      diamond.style.transformBox = 'view-box'; diamond.style.transformOrigin = `${dx}px ${dy}px`;
      keep(diamond.animate([{ opacity: 0, transform: 'scale(.2) rotate(-8deg)' }, { opacity: 1, transform: 'scale(1) rotate(0deg)', offset: 0.3 }, { opacity: 0.85, transform: 'scale(1.05)', offset: 0.55 }, { opacity: 0, transform: 'scale(1.45)' }],
        { duration: T.diamond, easing: 'ease-out', fill: 'forwards' }));
      const flash = svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: '#fffbe8' }, page);
      keep(flash.animate([{ opacity: 0 }, { opacity: 0.42, offset: 0.25 }, { opacity: 0 }], { duration: T.diamond, easing: 'ease-out', fill: 'forwards' }));
      await new Promise(r => setTimeout(r, 300));
      // the moon slides off, the corona goes and day comes back, brighter than before
      keep(moon.animate([{ transform: 'translate(0px, 0px)', opacity: 1 }, { transform: `translate(${(-R * 2).toFixed(1)}px, ${(R * 0.85).toFixed(1)}px)`, opacity: 1, offset: 0.75 },
        { transform: `translate(${(-R * 2.6).toFixed(1)}px, ${(R * 1.1).toFixed(1)}px)`, opacity: 0 }], { duration: T.off, easing: 'ease-in', fill: 'forwards' }));
      sunObj.shade(false, T.off);
      for (const n of [streamers, ring, proms, glow]) keep(n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: T.off, fill: 'forwards' }));
      const day = { duration: T.off + 300, easing: 'ease-out', fill: 'forwards' };
      keep(dawn.animate([{ opacity: 0.05 }, { opacity: 0.85 }], day));
      keep(clouds.animate([{ opacity: 0.15 }, { opacity: 1 }], day));
      keep(veil.animate([{ opacity: 0.86 }, { opacity: 0.5 }], day));
      keep(stars.animate([{ opacity: 1 }, { opacity: 0 }], day));
      keep(ground.animate([{ opacity: 0.4 }, { opacity: 1 }], day));
      await new Promise(r => setTimeout(r, T.off));
    };
    // the scene fades out after the key's burst
    const fadeOut = () => {
      for (const n of [sceneG, ground]) keep(n.animate([{ opacity: 1 }, { opacity: 0 }], { delay: T.sweep + T.burst * 0.6, duration: T.out, fill: 'forwards' }));
    };
    return { hy, R, x0, zx, zy, ground, eclipse, fade: fadeOut,
      rise: [[x0, hy + R * 1.3], [x0, zy + (hy - zy) * 0.1], [zx, zy]], clipY: hy };
  }

  // The sun on the page: a halo, a hot disc and twelve turning rays, moved along curves by one animation loop. It
  // stays behind the horizon until it has risen above it.
  function svSun(page, scene) {
    const uid = randomId('svs-');
    const defs = svgEl('defs', {}, page);
    const clip = svgEl('clipPath', { id: uid + '-clip', clipPathUnits: 'userSpaceOnUse' }, defs);
    svgEl('rect', { x: -9999, y: -9999, width: 19998 + innerWidth, height: 9999 + scene.clipY }, clip);
    const bodyG = svgEl('radialGradient', { id: uid + '-body' }, defs);
    [[0, '#fffbe2'], [0.55, '#ffe07a'], [1, '#ffae2e']].forEach(([o, c]) => svgEl('stop', { offset: o, 'stop-color': c }, bodyG));
    const wrap = svgEl('g', { 'clip-path': `url(#${uid}-clip)` });
    // behind the sea and the land, in front of the sky
    page.insertBefore(wrap, scene.ground);
    const sun = svgEl('g', {}, wrap);
    const halo = svgEl('circle', { r: 1, fill: '#ffb52e', opacity: 0.38 }, sun);
    halo.style.filter = 'blur(12px)';
    const body = svgEl('circle', { r: 1, fill: `url(#${uid}-body)` }, sun);
    const rays = svgEl('g', { stroke: '#ffd45a', 'stroke-linecap': 'round' }, sun);
    const lines = Array.from({ length: 12 }, (_, i) => ({ el: svgEl('line', { x1: 0, y1: 0, x2: 0, y2: 0 }, rays), a: i * Math.PI / 6 }));
    let x = scene.rise[0][0], y = scene.rise[0][1], R = scene.R, alive = true, raf = 0, tween = null;
    const draw = now => {
      sun.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      halo.setAttribute('r', (R * 2.1).toFixed(1)); body.setAttribute('r', R.toFixed(1));
      rays.setAttribute('stroke-width', Math.max(1.5, R * 0.1).toFixed(1));
      const spin = now / 1400;
      lines.forEach(({ el, a: a0 }) => {
        const a = a0 + spin, r0 = R * 1.28, rr = R * (1.75 + 0.18 * Math.sin(now / 140 + a0 * 3));
        el.setAttribute('x1', (Math.cos(a) * r0).toFixed(1)); el.setAttribute('y1', (Math.sin(a) * r0).toFixed(1));
        el.setAttribute('x2', (Math.cos(a) * rr).toFixed(1)); el.setAttribute('y2', (Math.sin(a) * rr).toFixed(1));
      });
    };
    (function frame(stamp) {
      if (!alive) return;
      const now = stamp || performance.now();
      if (tween) tween(now);
      draw(now);
      raf = requestAnimationFrame(frame);
    })();
    return {
      at: () => [x, y],
      // along a quadratic curve [from, control, to], easing e, the radius going to r1 (default: unchanged)
      move(pts, ms, e, r1) {
        const [[ax, ay], [cx, cy], [bx, by]] = pts, rA = R, rB = r1 == null ? R : r1, t0 = performance.now();
        return new Promise(resolve => {
          tween = now => {
            const t = Math.min(1, (now - t0) / ms), k = e(t), u = 1 - k;
            x = u * u * ax + 2 * u * k * cx + k * k * bx; y = u * u * ay + 2 * u * k * cy + k * k * by;
            R = rA + (rB - rA) * Math.pow(k, 1.4);
            if (t >= 1) { tween = null; resolve(); }
          };
          setTimeout(() => { if (tween) { tween(t0 + ms); } }, ms + 400);
        });
      },
      fade(ms) { wrap.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: 'forwards' }); },
      // in totality the sun's own rays and halo go, so only the corona shows round the moon
      shade(on, ms) { for (const n of [rays, halo]) n.animate([{ opacity: on ? 1 : 0 }, { opacity: on ? 0 : 1 }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' }); },
      stop() { alive = false; cancelAnimationFrame(raf); wrap.remove(); },
    };
  }

  // A gold ring that runs out across the page from the key as its rays burst.
  function svKeyBurstRing(page, kx, ky, keyR, keep) {
    const ring = svgEl('circle', { cx: kx, cy: ky, r: Math.max(12, keyR * 1.4), fill: 'none', stroke: '#ffd45a', 'stroke-width': 5, 'vector-effect': 'non-scaling-stroke' }, page);
    ring.style.transformBox = 'view-box'; ring.style.transformOrigin = `${kx}px ${ky}px`;
    const far = Math.hypot(innerWidth, innerHeight) / Math.max(12, keyR * 1.4);
    keep(ring.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: `scale(${(far * 0.6).toFixed(2)})`, opacity: 0 }], { duration: 900, easing: 'ease-out', fill: 'forwards' }));
  }

  // Sun Vulcan's flight (Axel's picks, 2026-12-12: "Rides a sunbeam" and "Sunset to night", then the rework: "Sun's
  // arc", "Broad sunbeam", "Visible sunset", "Whole page at dusk" and "Surge"). Before the lift a broad sunbeam arcs
  // from the workpiece over to the empty slot, the way the sun crosses the sky, and the hip frame rides it as a comet
  // of fire, slow at first and surging at the end. The beam turns from gold to orange to red, dims behind the part and
  // lights the robot and the floor as the part comes over. The hangar passes from sunset to night: a big sun sinks
  // through the floor's horizon while bands of sunset colour sweep down the bay, and the whole page goes orange, then
  // dark, except the hangar and the beam. The night is handed to the landing, where the sun rises again. Stage pixels
  // for the beam and the fire, bay units for the hangar, window pixels for the dusk.
  const SVF = { beam: 1100, ride: SVF_RIDE };
  let svBeam = null;     // the beam, handed from the cue to the trail
  let pendingNight = null; // the night room, handed from the trail to the landing
  // The sun's arc (Axel's pick, 2026-12-12): the beam rises out of the workpiece, peaks and comes down on the robot,
  // the way the sun crosses the sky. One control point for a quadratic curve; the cue draws it and the route rides it.
  function svArc(start, slot) {
    const L = Math.hypot(slot.x - start.x, slot.y - start.y) || 1;
    const H = Math.max(70, Math.min(240, L * 0.5));
    let cy = Math.min(start.y, slot.y) - H;
    cy = Math.max(cy, (64 - start.y - slot.y) / 2); // keep the peak inside the stage, 16 px from its top
    return { x: (start.x + slot.x) / 2, y: cy };
  }
  async function svBeamCue({ stage, start, slot, screen }) {
    svBeam = null;
    if (typeof document === 'undefined' || !stage || !start || !slot) return;
    const layer = z => {
      const l = svgEl('svg', { 'aria-hidden': 'true', fill: 'none', 'stroke-linecap': 'round' });
      l.style.cssText = `position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:${z}`;
      stage.appendChild(l);
      return l;
    };
    const under = layer(4);
    const uid = randomId('svb-');
    const defs = svgEl('defs', {}, under);
    const anims = [], keep = a => (anims.push(a), a);
    const c = svArc(start, slot);
    const L = Math.hypot(slot.x - start.x, slot.y - start.y) || 1;
    // run a little past both ends along the curve's own direction, so it reads as light passing through
    const t0x = c.x - start.x, t0y = c.y - start.y, t0 = Math.hypot(t0x, t0y) || 1;
    const t1x = slot.x - c.x, t1y = slot.y - c.y, t1 = Math.hypot(t1x, t1y) || 1;
    const ax = start.x - t0x / t0 * 30, ay = start.y - t0y / t0 * 30, bx = slot.x + t1x / t1 * 22, by = slot.y + t1y / t1 * 22;
    // one gradient along the chord carries the beam's colour and how far the part has gone (its wake is dimmer)
    const grad = svgEl('linearGradient', { id: uid + '-g', gradientUnits: 'userSpaceOnUse', x1: ax, y1: ay, x2: bx, y2: by }, defs);
    const stops = [[0, 0.3], [0, 0.3], [0, 1], [1, 1]].map(([o, a]) => svgEl('stop', { offset: o, 'stop-color': '#ffd25a', 'stop-opacity': a }, grad));
    const f1 = v => v.toFixed(1);
    const d = `M${f1(ax)} ${f1(ay)} L${f1(start.x)} ${f1(start.y)} Q${f1(c.x)} ${f1(c.y)} ${f1(slot.x)} ${f1(slot.y)} L${f1(bx)} ${f1(by)}`;
    // a broad sunbeam (Axel's pick): a wide soft shaft, the beam's body and a bright core
    const w = Math.max(34, Math.min(84, L * 0.2));
    const shaft = svgEl('path', { d, stroke: `url(#${uid}-g)`, 'stroke-width': w * 3.4, opacity: 0.2 }, under);
    shaft.style.filter = 'blur(18px)';
    const glow = svgEl('path', { d, stroke: `url(#${uid}-g)`, 'stroke-width': w * 1.8, opacity: 0.35 }, under);
    glow.style.filter = 'blur(9px)';
    const body = svgEl('path', { d, stroke: `url(#${uid}-g)`, 'stroke-width': w, opacity: 0.55 }, under);
    body.style.filter = 'blur(3px)';
    const cgrad = svgEl('linearGradient', { id: uid + '-c', gradientUnits: 'userSpaceOnUse', x1: ax, y1: ay, x2: bx, y2: by }, defs);
    const coreStops = [[0, 0.25], [0, 0.25], [0, 1], [1, 1]].map(([o, a]) => svgEl('stop', { offset: o, 'stop-color': '#fff6d2', 'stop-opacity': a }, cgrad));
    const core = svgEl('path', { d, stroke: `url(#${uid}-c)`, 'stroke-width': Math.max(3, w * 0.14), opacity: 0.9 }, under);
    const beam = [shaft, glow, body, core];
    for (const n of beam) {
      n.setAttribute('pathLength', 1); n.setAttribute('stroke-dasharray', '1 1'); n.setAttribute('stroke-dashoffset', 1);
      keep(n.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: SVF.beam, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'forwards' }));
    }
    // motes of light drifting along the arc, spread across the beam's width
    const motes = svgEl('g', { fill: '#fff3c0' }, under);
    for (let i = 0; i < 26; i++) {
      const k0 = Math.random() * 0.85, run = 0.1 + Math.random() * 0.2, side = (Math.random() - 0.5) * w * 1.1;
      const at = k => { const q = qPt(start, c, slot, Math.min(1, k)), q2 = qPt(start, c, slot, Math.min(1, k + 0.01)), tx = q2.x - q.x, ty = q2.y - q.y, tl = Math.hypot(tx, ty) || 1;
        return { x: q.x - ty / tl * side, y: q.y + tx / tl * side }; };
      const p0 = at(k0);
      const m = svgEl('circle', { cx: f1(p0.x), cy: f1(p0.y), r: (1 + Math.random() * 2.2).toFixed(1) }, motes);
      const frames = [0, 0.25, 0.5, 0.75, 1].map(u => { const q = at(k0 + run * u); return { transform: `translate(${f1(q.x - p0.x)}px, ${f1(q.y - p0.y)}px)`, opacity: u === 0 || u === 1 ? 0 : 1 }; });
      keep(m.animate(frames, { duration: 1000 + Math.random() * 800, delay: SVF.beam * 0.4 + Math.random() * 700, iterations: 5, easing: 'linear' }));
    }
    // where the beam comes from: a shaft of light from the key on the page down to the workpiece
    let page = null;
    if (screen && screen.key) {
      page = pageLayer();
      if (page) {
        const sr = stage.getBoundingClientRect(), [px, py] = [sr.left + start.x, sr.top + start.y];
        const ks = svgEl('path', { d: `M${f1(screen.key.x)} ${f1(screen.key.y)} L${f1(px)} ${f1(py)}`,
          stroke: '#ffe08a', 'stroke-width': 12, 'stroke-linecap': 'round', fill: 'none', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, page);
        ks.style.filter = 'blur(4px)';
        keep(ks.animate([{ strokeDashoffset: 1, opacity: 0.9 }, { strokeDashoffset: 0, opacity: 0.9, offset: 0.5 }, { strokeDashoffset: 0, opacity: 0 }],
          { duration: SVF.beam * 1.6, easing: 'ease-out', fill: 'forwards' }));
      }
    }
    svBeam = { under, stops, coreStops, beam, motes, ax, ay, bx, by, L: Math.hypot(bx - ax, by - ay), c, start, slot, w, d };
    await new Promise(r => setTimeout(r, SVF.beam));
    if (page) Promise.allSettled(anims.map(a => a.finished)).then(() => page.remove());
    // a cue that never reaches the trail (the flight was cut short) cleans up after a while
    const mine = svBeam;
    setTimeout(() => { if (svBeam === mine) { svBeam = null; under.remove(); } }, SVF.ride + 4000);
  }
  // The part rides the beam's arc: points along the same curve (part-install.js travels them at an even pace, and the
  // theme's easing makes it start slow and surge towards the robot).
  function svRoutePts({ start, slot }) {
    if (!start || !slot) return [];
    const c = svBeam && svBeam.c ? svBeam.c : svArc(start, slot);
    return Array.from({ length: 23 }, (_, i) => qPt(start, c, slot, (i + 1) / 24));
  }

  function sunApproach({ overlay, pieces, stage, robot, bbox, duration }) {
    const { bay, vb } = bayBox(robot);
    const ride = svBeam; svBeam = null;
    const uid = randomId('svn-');
    const Hy = vb.y + vb.height * 0.9, sunX = vb.x + vb.width * 0.68, R = vb.width * 0.3;
    // bay-wide, behind the robot: sunset, then night
    const room = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    bay.insertBefore(room, robot);
    const defs = svgEl('defs', {}, room);
    const grad = (id, stops) => {
      const g = svgEl('linearGradient', { id: uid + id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
      stops.forEach(([o, c, a = 1]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g));
      return `url(#${uid + id})`;
    };
    const sky = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: Hy - vb.y,
      fill: grad('-sunset', [[0, '#2a1650'], [0.5, '#8a2f6a'], [0.82, '#e0573a'], [1, '#ffa14a']]), opacity: 0 }, room);
    const floor = svgEl('rect', { x: vb.x, y: Hy, width: vb.width, height: vb.y + vb.height - Hy, fill: '#140a14', opacity: 0 }, room);
    // the setting sun, behind the floor's horizon
    const clip = svgEl('clipPath', { id: uid + '-clip' }, defs);
    svgEl('rect', { x: vb.x - 50, y: vb.y - 50, width: vb.width + 100, height: Hy - vb.y + 50 }, clip);
    const sunWrap = svgEl('g', { 'clip-path': `url(#${uid}-clip)` }, room);
    const sun = svgEl('g', {}, sunWrap);
    // a big sun (Axel's pick, "visible sunset"): most of it above the floor's horizon at first, gone below it by the end
    const sunY = Hy - R * 0.85;
    const sunHalo = svgEl('circle', { cx: sunX, cy: sunY, r: R * 1.75, fill: '#ff9a3a', opacity: 0.4 }, sun);
    sunHalo.style.filter = 'blur(22px)';
    const sunGold = svgEl('circle', { cx: sunX, cy: sunY, r: R, fill: '#ffd36a' }, sun);
    const sunRed = svgEl('circle', { cx: sunX, cy: sunY, r: R, fill: '#e2391f', opacity: 0 }, sun);
    // bands of thin cloud across its face, darkening as it sets
    const sunBands = svgEl('g', { fill: '#7a1d3a', opacity: 0 }, sun);
    [0.18, 0.42, 0.62].forEach((k, i) => svgEl('rect', { x: sunX - R * (1.3 - i * 0.2), y: sunY - R * 0.2 + R * k, width: R * (2.4 - i * 0.3), height: R * (0.07 + i * 0.02), rx: R * 0.04 }, sunBands));
    const night = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height,
      fill: grad('-night', [[0, '#04071a'], [0.85, '#0b1640'], [1, '#0a0f2a']]), opacity: 0 }, room);
    const stars = svgEl('g', { fill: '#ffffff', opacity: 0 }, room);
    for (let i = 0; i < 34; i++) {
      const s = svgEl('circle', { cx: (vb.x + Math.random() * vb.width).toFixed(1), cy: (vb.y + Math.random() * (Hy - vb.y) * 0.85).toFixed(1), r: (0.6 + Math.random() * 1.2).toFixed(2) }, stars);
      s.animate([{ opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }], { duration: 600 + Math.random() * 900, delay: Math.random() * 500, iterations: 8 });
    }
    // sunset colour sweeping down through the hangar: wide soft bands, gold first, then rose and violet
    const sweep = svgEl('g', { 'aria-hidden': 'true' }, room);
    const sweepCols = ['#ffd36a', '#ffae4a', '#ff7a3a', '#f0506a', '#c03a7a', '#7a3090', '#4a2a8a', '#2a1a6a'];
    sweepCols.forEach((col, i) => {
      const hh = vb.height * 0.16;
      const band = svgEl('rect', { x: vb.x - 20, y: vb.y - hh, width: vb.width + 40, height: hh, fill: col, opacity: 0 }, sweep);
      band.style.filter = 'blur(12px)';
      band.animate([{ transform: 'translateY(0px)', opacity: 0 }, { opacity: 0.38, offset: 0.25 }, { opacity: 0.3, offset: 0.75 },
        { transform: `translateY(${(Hy - vb.y + hh * 0.4).toFixed(0)}px)`, opacity: 0 }],
        { duration: duration * 0.55, delay: duration * (0.04 + i * 0.055), easing: 'ease-in-out', fill: 'both' });
    });
    // the sun's road on the floor: glints under it that fade as it goes down
    const road = svgEl('g', { fill: '#ffc46a', opacity: 0 }, room);
    for (let i = 0; i < 9; i++) {
      const yy = Hy + 4 + i * (vb.y + vb.height - Hy - 6) / 9, ww = R * (0.25 + i * 0.12) * (0.7 + Math.random() * 0.5);
      const g = svgEl('rect', { x: sunX - ww / 2 + (Math.random() - 0.5) * 8, y: yy, width: ww, height: 2.2, rx: 1.1 }, road);
      g.animate([{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }], { duration: 500 + Math.random() * 600, iterations: Infinity });
    }
    // a pool of the beam's light on the floor, under the part once it is over the bay
    const pool = svgEl('ellipse', { cx: vb.x + vb.width / 2, cy: Hy + (vb.y + vb.height - Hy) * 0.45, rx: vb.width * 0.16, ry: (vb.y + vb.height - Hy) * 0.35, fill: '#ffd88a', opacity: 0 }, room);
    pool.style.filter = 'blur(8px)';
    room.insertBefore(sweep, night); room.insertBefore(road, night);
    // the sun stays in sight over the coming night until it has gone down through the horizon
    room.insertBefore(sunWrap, stars);
    const horizon = svgEl('line', { x1: vb.x, y1: Hy, x2: vb.x + vb.width, y2: Hy, stroke: '#ffb060', 'stroke-width': 2.5, opacity: 0 }, room);
    const haze = svgEl('g', { stroke: '#ffd9a0', 'stroke-width': 2, 'stroke-linecap': 'round', fill: 'none' }, room);
    const bands = Array.from({ length: 7 }, (_, i) => ({ el: svgEl('path', { opacity: 0 }, haze), y: vb.y + vb.height * (0.3 + i * 0.09), ph: Math.random() * 6 }));
    const f = (p0, p1) => ({ delay: duration * p0, duration: duration * (p1 - p0), easing: 'ease-in-out', fill: 'both' });
    sky.animate([{ opacity: 0 }, { opacity: 0.9 }], f(0, 0.4));
    floor.animate([{ opacity: 0 }, { opacity: 0.85 }], f(0, 0.4));
    horizon.animate([{ opacity: 0 }, { opacity: 0.9, offset: 0.4 }, { opacity: 0.25 }], f(0, 1));
    // the sun sets: down through the horizon, flattening, gold to deep red
    sun.style.transformBox = 'view-box'; sun.style.transformOrigin = `${sunX}px ${Hy}px`;
    sun.animate([{ transform: 'translateY(0px) scale(1, 1)' }, { transform: `translateY(${(R * 0.8).toFixed(0)}px) scale(1.04, .93)`, offset: 0.6 },
      { transform: `translateY(${(R * 2.05).toFixed(0)}px) scale(1.1, .84)` }], { duration: duration, easing: 'linear', fill: 'both' });
    sunWrap.animate([{ opacity: 0 }, { opacity: 1 }], f(0, 0.22));
    sunRed.animate([{ opacity: 0 }, { opacity: 0.88 }], f(0.12, 0.75));
    sunBands.animate([{ opacity: 0 }, { opacity: 0.55, offset: 0.5 }, { opacity: 0.75 }], f(0.15, 0.9));
    sunHalo.animate([{ fill: '#ffb04a', opacity: 0.4 }, { fill: '#c8202a', opacity: 0.55 }], f(0.2, 0.9));
    road.animate([{ opacity: 0 }, { opacity: 0.7, offset: 0.3 }, { opacity: 0 }], f(0.05, 0.9));
    night.animate([{ opacity: 0 }, { opacity: 0.92 }], f(0.45, 1));
    stars.animate([{ opacity: 0 }, { opacity: 1 }], f(0.6, 1));

    // the beam's light on the robot as the part passes over it: a warm wash in front of the robot
    const wash = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    bay.insertBefore(wash, robot.nextSibling);
    const wg = svgEl('radialGradient', { id: uid + '-wash' }, defs);
    [[0, '#ffe2a0', 0.75], [0.5, '#ffb050', 0.3], [1, '#ff9030', 0]].forEach(([o, c, a]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, wg));
    const washDisc = svgEl('circle', { cx: 0, cy: 0, r: vb.width * 0.28, fill: `url(#${uid}-wash)`, opacity: 0 }, wash);
    // the whole page at dusk (Axel's pick): the window goes orange, then dark, except the hangar, which has its own
    // sunset, and the beam, which stays lit through the dusk
    const dusk = pageLayer();
    let duskG = null;
    if (dusk && ride) {
      const vw = innerWidth, vh = innerHeight, so = stage.getBoundingClientRect(), br = bay.getBoundingClientRect();
      const dd = svgEl('defs', {}, dusk);
      const dg = svgEl('linearGradient', { id: uid + '-dusk', x1: 0, y1: 1, x2: 0, y2: 0 }, dd);
      [[0, '#ff8a3a'], [0.45, '#d8506a'], [1, '#5a2a8a']].forEach(([o, c]) => svgEl('stop', { offset: o, 'stop-color': c }, dg));
      const mk = svgEl('mask', { id: uid + '-dmask', maskUnits: 'userSpaceOnUse', x: -50, y: -50, width: vw + 100, height: vh + 100 }, dd);
      svgEl('rect', { x: -50, y: -50, width: vw + 100, height: vh + 100, fill: '#fff' }, mk);
      const hole = svgEl('rect', { x: br.left + 6, y: br.top + 6, width: br.width - 12, height: br.height - 12, rx: 14, fill: '#000' }, mk);
      hole.style.filter = 'blur(10px)';
      const lane = svgEl('path', { d: ride.d, transform: `translate(${so.left.toFixed(1)} ${so.top.toFixed(1)})`, stroke: '#000', 'stroke-width': ride.w * 2.4, 'stroke-linecap': 'round', fill: 'none' }, mk);
      lane.style.filter = 'blur(14px)';
      duskG = svgEl('g', { mask: `url(#${uid}-dmask)` }, dusk);
      const orange = svgEl('rect', { x: -50, y: -50, width: vw + 100, height: vh + 100, fill: `url(#${uid}-dusk)`, opacity: 0 }, duskG);
      const dark = svgEl('rect', { x: -50, y: -50, width: vw + 100, height: vh + 100, fill: '#070a22', opacity: 0 }, duskG);
      orange.animate([{ opacity: 0 }, { opacity: 0.42, offset: 0.55 }, { opacity: 0.25 }], f(0, 0.85));
      dark.animate([{ opacity: 0 }, { opacity: 0.62 }], f(0.4, 1));
      const dstars = svgEl('g', { fill: '#fff', opacity: 0 }, duskG);
      for (let i = 0; i < 40; i++) svgEl('circle', { cx: (Math.random() * vw).toFixed(0), cy: (Math.random() * vh * 0.7).toFixed(0), r: (0.6 + Math.random() * 1.1).toFixed(1) }, dstars);
      dstars.animate([{ opacity: 0 }, { opacity: 0.85 }], f(0.7, 1));
    }
    const toBay = (o, p) => {
      const br = bay.getBoundingClientRect();
      return { x: vb.x + (o.left + p.x - br.left) / (br.width || 1) * vb.width, y: vb.y + (o.top + p.y - br.top) / (br.height || 1) * vb.height, inside: o.left + p.x > br.left };
    };

    // the fire trail in stage pixels, in front of everything
    const fire = svgEl('g', { 'aria-hidden': 'true', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    overlay.insertBefore(fire, overlay.firstChild ? overlay.firstChild.nextSibling : null);
    // A comet of fire (Axel: more prominent): a long tail drawn in segments that taper from the part back,
    // in three layers, a wide blurred glow, the flame and a white-hot core.
    const SEGS = 8, TAIL = 26, TAIL_MAX = 72;
    const layer = (width, opacity, blur) => Array.from({ length: SEGS }, (_, k) => {
      const el = svgEl('path', { 'stroke-width': width * (k + 1) / SEGS, opacity }, fire);
      if (blur) el.style.filter = `blur(${blur}px)`;
      return el;
    });
    const trails = pieces.map(piece => ({
      piece, history: [], width: piece.getBoundingClientRect().width,
      glow: layer(38, 0.4, 5), flame: layer(20, 0.95), core: layer(7, 1),
    }));
    const embers = svgEl('g', {}, fire);
    const heat = t => t < 0.5 ? mix('#8a1b0b', '#ff7a1a', t / 0.5) : mix('#ff7a1a', '#fff3c0', (t - 0.5) / 0.5);
    const beamColour = t => t < 0.5 ? mix('#ffd25a', '#ff8a2a', t / 0.5) : mix('#ff8a2a', '#d8282a', (t - 0.5) / 0.5);
    // the ride's average speed (px per 16 ms), so the comet can tell when the part is diving faster than it climbed
    let arcLen = 0;
    if (ride && ride.c) for (let i = 1, q0 = ride.start; i <= 40; i++) { const q1 = qPt(ride.start, ride.c, ride.slot, i / 40); arcLen += Math.hypot(q1.x - q0.x, q1.y - q0.y); q0 = q1; }
    const avgV = Math.max(0.5, (arcLen || 400) / duration * 16);
    const start = performance.now();
    let raf = 0, alive = true;
    (function frame(stamp) {
      if (!alive) return;
      const now = stamp || performance.now();
      const t = Math.min(1, (now - start) / duration), o = stage.getBoundingClientRect();
      let lead = null;
      const dt = Math.max(1, now - (frame.last || now - 16)); frame.last = now;
      for (const tr of trails) {
        const r = tr.piece.getBoundingClientRect();
        const p = { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 };
        lead = lead || p;
        // how fast the part is going (px per 16 ms): the comet stretches, widens and throws more sparks with speed
        const prev = tr.history[tr.history.length - 1];
        const mv = prev ? Math.hypot(p.x - prev.x, p.y - prev.y) : 0, v = mv / dt * 16;
        tr.v = (tr.v || 0) * 0.6 + v * 0.4;
        // 0 while it climbs, rising from the top of the arc, 1 once it is falling about three and a half times as fast as average
        const fast = Math.max(0, Math.min(1, (tr.v / avgV - 1) / 2.5));
        if (prev && mv > 0.5) { tr.dir = { x: (p.x - prev.x) / mv, y: (p.y - prev.y) / mv }; }
        tr.last = p;
        tr.history.push(p);
        while (tr.history.length > TAIL + (TAIL_MAX - TAIL) * fast) tr.history.shift();
        const h = tr.history, flicker = 0.85 + Math.random() * 0.3, boost = 1 + fast * 0.7;
        for (let k = 0; k < SEGS; k++) {
          // segment k covers its share of the tail; the last segment ends at the part and is the widest
          const a = Math.floor(h.length * k / SEGS), b = Math.min(h.length - 1, Math.ceil(h.length * (k + 1) / SEGS));
          const d = h.slice(a, b + 1).map((q, i) => (i ? 'L' : 'M') + q.x.toFixed(1) + ' ' + q.y.toFixed(1)).join(' ');
          const f = (k + 1) / SEGS; // 0 at the tail's end, 1 at the part
          for (const [paths, base, warm] of [[tr.glow, 38, -0.2], [tr.flame, 20, 0], [tr.core, 7, 0.35]]) {
            paths[k].setAttribute('d', d || 'M0 0');
            paths[k].setAttribute('stroke', heat(Math.max(0, Math.min(1, t * 0.8 + f * 0.35 + warm))));
            paths[k].setAttribute('stroke-width', (base * f * flicker * boost).toFixed(1));
          }
        }
        // the part itself glows red-hot, heating towards white as it nears the robot, until it locks in
        const glowA = heat(Math.min(1, 0.25 + t * 0.75)), glowB = heat(Math.max(0, t * 0.6));
        tr.piece.style.filter = `sepia(1) saturate(${(4 + t * 3).toFixed(1)}) hue-rotate(-28deg) brightness(${(1.05 + t * 0.35 + (flicker - 1) * 0.4).toFixed(2)})`
          + ` drop-shadow(0 0 ${(5 + t * 6).toFixed(0)}px ${glowA}) drop-shadow(0 0 ${(12 + t * 12).toFixed(0)}px ${glowB})`;
        // at speed, streaks of fire tear off behind the part, like a comet's
        if (fast > 0.2 && tr.dir) {
          for (let n = 0; n < 1 + Math.round(fast * 2); n++) {
            const side = (Math.random() - 0.5) * tr.width * 0.7, len = 40 + Math.random() * 70 * fast;
            const sx = p.x - tr.dir.y * side - tr.dir.x * 8, sy = p.y + tr.dir.x * side - tr.dir.y * 8;
            const st = svgEl('path', { d: `M${sx.toFixed(1)} ${sy.toFixed(1)} l${(-tr.dir.x * len).toFixed(1)} ${(-tr.dir.y * len).toFixed(1)}`,
              stroke: heat(0.55 + Math.random() * 0.45), 'stroke-width': (1.2 + Math.random() * 2.2 * fast).toFixed(1) }, fire);
            st.animate([{ opacity: 0.95, transform: 'translate(0px, 0px)' }, { opacity: 0, transform: `translate(${(-tr.dir.x * 34).toFixed(1)}px, ${(-tr.dir.y * 34).toFixed(1)}px)` }],
              { duration: 240 + Math.random() * 120, easing: 'ease-out', fill: 'forwards' }).finished.then(() => st.remove(), () => st.remove());
          }
        }
        for (let n = 0; n < 2 + Math.round(fast * 4); n++) {
          const e = svgEl('circle', { cx: p.x + (Math.random() - 0.5) * tr.width * 0.5, cy: p.y + (Math.random() - 0.5) * tr.width * 0.3, r: 1.8 + Math.random() * 3.2, fill: heat(Math.min(1, t + Math.random() * 0.3)) }, embers);
          e.style.filter = 'drop-shadow(0 0 3px #ff7a1a)';
          e.animate([{ opacity: 1, transform: 'translate(0,0)' }, { opacity: 0, transform: `translate(${(Math.random() - 0.5) * 44}px, ${14 + Math.random() * 46}px)` }],
            { duration: 550 + Math.random() * 300, fill: 'forwards' }).finished.then(() => e.remove(), () => e.remove());
        }
      }
      // the beam: gold to orange to red with the sunset, and dimmer behind the part
      if (ride && lead) {
        const k = Math.max(0, Math.min(1, ((lead.x - ride.ax) * (ride.bx - ride.ax) + (lead.y - ride.ay) * (ride.by - ride.ay)) / (ride.L * ride.L)));
        const c = beamColour(t);
        ride.stops.forEach(s => s.setAttribute('stop-color', c));
        ride.stops[1].setAttribute('offset', Math.max(0, k - 0.04).toFixed(3));
        ride.stops[2].setAttribute('offset', Math.min(1, k + 0.02).toFixed(3));
        ride.stops[0].setAttribute('stop-opacity', (0.3 - t * 0.2).toFixed(2));
        ride.stops[1].setAttribute('stop-opacity', (0.3 - t * 0.2).toFixed(2));
        const cc = mix('#fff6d2', '#ffb07a', t);
        ride.coreStops.forEach(s => s.setAttribute('stop-color', cc));
        ride.coreStops[1].setAttribute('offset', Math.max(0, k - 0.04).toFixed(3));
        ride.coreStops[2].setAttribute('offset', Math.min(1, k + 0.02).toFixed(3));
      }
      // the beam's light follows the part over the bay: on the robot and in a pool on the floor
      if (lead) {
        const q = toBay(o, lead), on = q.inside ? Math.min(1, t * 1.6) : 0;
        washDisc.setAttribute('cx', q.x.toFixed(1)); washDisc.setAttribute('cy', q.y.toFixed(1));
        washDisc.setAttribute('opacity', (0.5 * on).toFixed(2));
        pool.setAttribute('cx', q.x.toFixed(1)); pool.setAttribute('opacity', (0.35 * on).toFixed(2));
      }
      // a light haze over the bay as the heat comes down the beam
      bands.forEach(b => {
        let d = '';
        for (let k = 0; k <= 24; k++) {
          const x = vb.x + vb.width * k / 24;
          const y = b.y - t * 30 + Math.sin(k * 0.9 + b.ph + now / 90) * (2 + t * 5);
          d += (k ? ' L' : 'M') + x.toFixed(0) + ' ' + y.toFixed(1);
        }
        b.el.setAttribute('d', d); b.el.setAttribute('opacity', (0.14 * Math.sin(Math.PI * Math.min(1, t * 1.2))).toFixed(2));
      });
      raf = requestAnimationFrame(frame);
    })();
    const handoff = { room, night, stars, horizon, sky, floor, Hy, claimed: false };
    return () => {
      alive = false; cancelAnimationFrame(raf);
      // the comet hits: a hot shock ring and a spray of sparks thrown on in the direction it was going
      if (typeof document !== 'undefined') {
        // its own layer on the stage: the flight's overlay is hidden the moment the part lands
        const hitSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        hitSvg.setAttribute('aria-hidden', 'true');
        hitSvg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:6';
        stage.appendChild(hitSvg);
        const hit = svgEl('g', { fill: 'none' }, hitSvg);
        const hanims = [];
        for (const tr of trails) {
          if (!tr.last) continue;
          const { x, y } = tr.last, dir = tr.dir || { x: 1, y: 0 };
          const ring = svgEl('circle', { cx: x, cy: y, r: 10, stroke: '#fff1c0', 'stroke-width': 4 }, hit);
          ring.style.transformBox = 'fill-box'; ring.style.transformOrigin = 'center';
          hanims.push(ring.animate([{ transform: 'scale(.4)', opacity: 1, stroke: '#fff1c0' }, { transform: 'scale(5.5)', opacity: 0, stroke: '#ff5a1a' }],
            { duration: 460, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }));
          const flash = svgEl('circle', { cx: x, cy: y, r: tr.width * 0.7, fill: '#ffd27a' }, hit);
          flash.style.filter = 'blur(6px)';
          hanims.push(flash.animate([{ opacity: 0.9 }, { opacity: 0 }], { duration: 320, easing: 'ease-out', fill: 'forwards' }));
          for (let n = 0; n < 16; n++) {
            const a = Math.atan2(dir.y, dir.x) + (Math.random() - 0.5) * 2.4, dist = 30 + Math.random() * 70;
            const sp = svgEl('circle', { cx: x, cy: y, r: (1.5 + Math.random() * 2.5).toFixed(1), fill: heat(0.6 + Math.random() * 0.4) }, hit);
            hanims.push(sp.animate([{ transform: 'translate(0px, 0px)', opacity: 1 },
              { transform: `translate(${(Math.cos(a) * dist).toFixed(1)}px, ${(Math.sin(a) * dist + 18).toFixed(1)}px)`, opacity: 0 }],
              { duration: 420 + Math.random() * 300, easing: 'cubic-bezier(.15,.7,.4,1)', fill: 'forwards' }));
          }
        }
        Promise.allSettled(hanims.map(a => a.finished)).then(() => hitSvg.remove());
      }
      for (const tr of trails) tr.piece.style.filter = '';
      fire.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: 'forwards' }).finished.then(() => fire.remove(), () => fire.remove());
      haze.remove(); sunWrap.remove(); road.remove(); pool.remove(); sweep.remove();
      wash.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).finished.then(() => wash.remove(), () => wash.remove());
      if (dusk) dusk.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1100, easing: 'ease-in-out', fill: 'forwards' }).finished
        .then(() => dusk.remove(), () => dusk.remove());
      if (ride) ride.under.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, easing: 'ease-out', fill: 'forwards' }).finished
        .then(() => ride.under.remove(), () => ride.under.remove());
      pendingNight = handoff;
      setTimeout(() => {
        if (handoff.claimed) return;
        if (pendingNight === handoff) pendingNight = null;
        room.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).finished.then(() => room.remove(), () => room.remove());
      }, 120);
    };
  }

  // Sun Vulcan's landing (Axel's picks, 2026-12-12: "Sunrise in the hangar", "Three domains on the back wall" and
  // "Bigger solar flare"). The part locks in at night. The floor becomes a horizon and a big sun rises behind the
  // robot, so the robot stands against it. Its light runs out over the back wall in one sweep and finds a panorama
  // there: sky in the sky member's blue, the sea in teal on the left, hills with a gold rim on the right. Then the
  // hip frame fires the solar flare, bigger and longer than before: three waves of rays, two rings and a long streak,
  // and the night burns away. Bay units, about 4.6 s from contact.
  const SVL = { glow: 0, line: 300, rise: [450, 2300], sweep: [1300, 1500], flare: 2650, out: 900 };
  function svLanding({ robot, bbox }) {
    const nightRoom = pendingNight; pendingNight = null;
    if (nightRoom) nightRoom.claimed = true;
    const { bay, vb } = bayBox(robot);
    const uid = randomId('svl-');
    const cx = bbox.x + bbox.width / 2, cy = bbox.y + bbox.height / 2;
    const Hy = nightRoom ? nightRoom.Hy : vb.y + vb.height * 0.9;
    const anims = [], keep = a => (anims.push(a), a);
    const room = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    bay.insertBefore(room, robot);
    const defs = svgEl('defs', {}, room);
    const grad = (id, stops, attrs = { x1: 0, y1: 0, x2: 0, y2: 1 }) => {
      const g = svgEl('linearGradient', { id: uid + id, ...attrs }, defs);
      stops.forEach(([o, c, a = 1]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g));
      return `url(#${uid + id})`;
    };
    const fade = (node, t0, dur, to, from = 0) =>
      keep(node.animate([{ opacity: from }, { opacity: to }], { delay: t0, duration: dur, easing: 'ease-in-out', fill: 'both' }));
    // a dark room of its own, in case the flight's night didn't reach the landing (a done() without a flight)
    if (!nightRoom) fade(svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: '#060a20' }, room), 0, 250, 0.85);

    // the back-wall panorama, dark at first, lit in one sweep from the sun
    const R = Math.max(60, Math.min(90, vb.width * 0.2));
    const sunY = Math.min(cy, Hy - R * 0.6);
    const wall = svgEl('g', {}, room);
    const dawn = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: Hy - vb.y, opacity: 0,
      fill: grad('-dawn', [[0, '#1b3f7a'], [0.5, '#4a98d8'], [0.85, '#a6dcff'], [1, '#ffd690']]) }, wall);
    const lit = svgEl('g', {}, wall);
    // mask: a soft disc of light growing out from the sun
    const mg = svgEl('radialGradient', { id: uid + '-mg' }, defs);
    [[0, 1], [0.8, 1], [1, 0]].forEach(([o, a]) => svgEl('stop', { offset: o, 'stop-color': '#fff', 'stop-opacity': a }, mg));
    const mask = svgEl('mask', { id: uid + '-m', maskUnits: 'userSpaceOnUse', x: vb.x - 200, y: vb.y - 200, width: vb.width + 400, height: vb.height + 400 }, defs);
    const reach = Math.hypot(Math.max(cx - vb.x, vb.x + vb.width - cx), Math.max(sunY - vb.y, vb.y + vb.height - sunY)) * 1.15;
    const disc = svgEl('circle', { cx, cy: sunY, r: reach, fill: `url(#${uid}-mg)` }, mask);
    disc.style.transformBox = 'view-box'; disc.style.transformOrigin = `${cx}px ${sunY}px`;
    keep(disc.animate([{ transform: 'scale(0.02)' }, { transform: 'scale(1)' }], { delay: SVL.sweep[0], duration: SVL.sweep[1], easing: 'cubic-bezier(.3,.1,.4,1)', fill: 'both' }));
    lit.setAttribute('mask', `url(#${uid}-m)`);
    // sky: bands of cloud in the sky member's blue
    const clouds = svgEl('g', { fill: 'none', stroke: SV_DOMAINS[0][0], 'stroke-linecap': 'round' }, lit);
    for (let i = 0; i < 6; i++) {
      const y = vb.y + (Hy - vb.y) * (0.12 + i * 0.1), x = vb.x + Math.random() * vb.width * 0.4, w = vb.width * (0.35 + Math.random() * 0.35);
      svgEl('path', { d: `M${x.toFixed(0)} ${y.toFixed(0)} Q${(x + w / 2).toFixed(0)} ${(y - 5).toFixed(0)} ${(x + w).toFixed(0)} ${y.toFixed(0)}`,
        'stroke-width': (2.5 + Math.random() * 3).toFixed(1), opacity: (0.45 + Math.random() * 0.35).toFixed(2) }, clouds);
    }
    clouds.style.filter = 'blur(1.2px)';
    // sea on the left: rows of waves in teal, below a far horizon
    const farY = Hy - vb.height * 0.16, coast = vb.x + vb.width * 0.5;
    svgEl('rect', { x: vb.x, y: farY, width: coast - vb.x + 60, height: Hy - farY, fill: grad('-sea', [[0, '#1f8f86'], [1, '#0b3d3a']]), opacity: 0.85 }, lit);
    const waves = svgEl('g', { fill: 'none', stroke: '#9ff5ea', 'stroke-linecap': 'round' }, lit);
    for (let r = 0; r < 5; r++) {
      const y = farY + (Hy - farY) * (0.15 + r * 0.19);
      let d = '';
      for (let x = vb.x; x <= coast; x += 14) d += `${d ? ' Q' : 'M'}${d ? `${(x - 7).toFixed(0)} ${(y - 3).toFixed(1)} ` : ''}${x.toFixed(0)} ${y.toFixed(1)}`;
      const wv = svgEl('path', { d, 'stroke-width': 1.4 + r * 0.25, opacity: (0.45 + r * 0.1).toFixed(2) }, waves);
      wv.animate([{ transform: 'translateX(0px)' }, { transform: 'translateX(7px)' }], { duration: 900 + r * 120, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
    }
    // land on the right: hills with a gold rim
    // the first point is as high as the far sea, so the hills rise out of the water with no corner of sea showing
    const peaks = [[0, 0.165], [0.16, 0.12], [0.34, 0.15], [0.55, 0.2], [0.75, 0.13], [0.9, 0.17], [1, 0.11]];
    const ridge = peaks.map(([k, h]) => [coast - 14 + (vb.x + vb.width - coast + 14) * k, Hy - h * vb.height]);
    const ridgeD = 'M' + ridge.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
    svgEl('path', { d: `${ridgeD} L${vb.x + vb.width} ${Hy} L${coast - 44} ${Hy} Z`, fill: grad('-land', [[0, '#5a3a12'], [1, '#2a1a08']]), opacity: 0.92 }, lit);
    const rimGlow = svgEl('path', { d: ridgeD, fill: 'none', stroke: SV_DOMAINS[2][0], 'stroke-width': 6, opacity: 0.8, 'stroke-linejoin': 'round' }, lit);
    rimGlow.style.filter = 'blur(3px)';
    svgEl('path', { d: ridgeD, fill: 'none', stroke: '#ffd98a', 'stroke-width': 2, 'stroke-linejoin': 'round' }, lit);
    fade(dawn, SVL.sweep[0], SVL.sweep[1] * 0.9, 0.85);
    // the night and its stars fade as the sun comes up
    if (nightRoom) {
      keep(nightRoom.night.animate([{ opacity: 0.92 }, { opacity: 0.25 }], { delay: SVL.rise[0], duration: SVL.rise[1], easing: 'ease-in-out', fill: 'forwards' }));
      keep(nightRoom.stars.animate([{ opacity: 1 }, { opacity: 0 }], { delay: SVL.rise[0], duration: SVL.rise[1] * 0.8, fill: 'forwards' }));
      keep(nightRoom.sky.animate([{ opacity: 0.9 }, { opacity: 0 }], { delay: SVL.rise[0], duration: SVL.rise[1], fill: 'forwards' }));
    }

    // the floor becomes a horizon: a line of light across the bay, then the sun comes up through it
    const floorLine = svgEl('g', {}, room);
    const hl = svgEl('line', { x1: vb.x, y1: Hy, x2: vb.x + vb.width, y2: Hy, stroke: '#ffe4a6', 'stroke-width': 2.4 }, floorLine);
    const hg = svgEl('line', { x1: vb.x, y1: Hy, x2: vb.x + vb.width, y2: Hy, stroke: '#ffb04a', 'stroke-width': 9, opacity: 0.7 }, floorLine);
    hg.style.filter = 'blur(4px)';
    for (const l of [hl, hg]) { l.style.transformBox = 'view-box'; l.style.transformOrigin = `${cx}px ${Hy}px`; }
    keep(floorLine.animate([{ opacity: 0 }, { opacity: 1 }], { delay: SVL.line, duration: 300, fill: 'both' }));
    keep(hl.animate([{ transform: 'scale(0, 1)' }, { transform: 'scale(1, 1)' }], { delay: SVL.line, duration: 700, easing: 'ease-out', fill: 'both' }));
    keep(hg.animate([{ transform: 'scale(0, 1)' }, { transform: 'scale(1, 1)' }], { delay: SVL.line, duration: 700, easing: 'ease-out', fill: 'both' }));
    const clip = svgEl('clipPath', { id: uid + '-c' }, defs);
    svgEl('rect', { x: vb.x - 300, y: vb.y - 300, width: vb.width + 600, height: Hy - vb.y + 300 }, clip);
    const sunWrap = svgEl('g', { 'clip-path': `url(#${uid}-c)` });
    wall.insertBefore(sunWrap, lit);
    const sunG = svgEl('g', {}, sunWrap);
    const bodyG = svgEl('radialGradient', { id: uid + '-sun' }, defs);
    [[0, '#fffbe4'], [0.6, '#ffe07a'], [1, '#ffa82e']].forEach(([o, c]) => svgEl('stop', { offset: o, 'stop-color': c }, bodyG));
    const halo = svgEl('circle', { cx, cy: sunY, r: R * 2.2, fill: '#ffb84a', opacity: 0.4 }, sunG);
    halo.style.filter = 'blur(16px)';
    const rays = svgEl('g', { stroke: '#ffd45a', 'stroke-linecap': 'round', 'stroke-width': R * 0.09 }, sunG);
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, r0 = R * 1.25, r1 = R * (i % 2 ? 1.75 : 2.05);
      svgEl('line', { x1: (cx + Math.cos(a) * r0).toFixed(1), y1: (sunY + Math.sin(a) * r0).toFixed(1), x2: (cx + Math.cos(a) * r1).toFixed(1), y2: (sunY + Math.sin(a) * r1).toFixed(1) }, rays);
    }
    rays.style.transformBox = 'view-box'; rays.style.transformOrigin = `${cx}px ${sunY}px`;
    keep(rays.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(40deg)' }], { delay: SVL.rise[0], duration: SVL.rise[1] + SVL.flare, easing: 'linear', fill: 'both' }));
    svgEl('circle', { cx, cy: sunY, r: R, fill: `url(#${uid}-sun)` }, sunG);
    const drop = Hy + R * 2.3 - sunY;
    keep(sunG.animate([{ transform: `translateY(${drop.toFixed(1)}px)` }, { transform: 'translateY(0px)' }],
      { delay: SVL.rise[0], duration: SVL.rise[1], easing: 'cubic-bezier(.25,.1,.25,1)', fill: 'both' }));

    // a small warm glow at the part as it locks in at night
    const front = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, bay);
    const ember = svgEl('circle', { cx, cy, r: Math.max(14, Math.max(bbox.width, bbox.height) * 0.45), fill: '#ff9a3a' }, front);
    ember.style.filter = 'blur(8px)';
    keep(ember.animate([{ opacity: 0 }, { opacity: 0.75, offset: 0.2 }, { opacity: 0.4, offset: 0.6 }, { opacity: 0.9 }], { delay: SVL.glow, duration: SVL.flare, fill: 'both' }));
    keep(ember.animate([{ opacity: 0.9 }, { opacity: 0 }], { delay: SVL.flare, duration: 300, fill: 'forwards' }));

    // the bigger solar flare, then the night burns away and the hangar comes back
    const flare = new Promise(r => setTimeout(r, SVL.flare)).then(() => svFlare(bay, vb, bbox, front));
    const out = { delay: SVL.flare + 900, duration: SVL.out, easing: 'ease-in-out', fill: 'forwards' };
    keep(room.animate([{ opacity: 1 }, { opacity: 0 }], out));
    if (nightRoom) keep(nightRoom.room.animate([{ opacity: 1 }, { opacity: 0 }], out));
    return Promise.allSettled([...anims.map(a => a.finished), flare]).then(() => {
      room.remove(); front.remove(); if (nightRoom) nightRoom.room.remove();
    });
  }

  // Sun Vulcan's solar flare, bigger and longer (Axel's pick): a warm wash over the bay, a long lens streak with a
  // cross, two hot rings one after the other, a white core that pulses, and three waves of uneven white-hot rays that
  // reach past the robot.
  function svFlare(bay, vb, bbox, group) {
    const cx = bbox.x + bbox.width / 2, cy = bbox.y + bbox.height / 2;
    const reach = Math.max(130, Math.min(270, Math.max(bbox.width, bbox.height) * 2.4));
    const anims = [];
    const centred = node => { node.style.transformBox = 'view-box'; node.style.transformOrigin = `${cx}px ${cy}px`; return node; };
    const wash = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: '#ffd27a' }, group);
    anims.push(wash.animate([{ opacity: 0 }, { opacity: 0.5, offset: 0.12 }, { opacity: 0.2, offset: 0.5 }, { opacity: 0 }], { duration: 1100, easing: 'ease-out', fill: 'forwards' }));
    const defs = svgEl('defs', {}, group);
    const gid = randomId('svf-');
    const grad = svgEl('linearGradient', { id: gid, x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
    [[0, 0], [0.4, 0.55], [0.5, 1], [0.6, 0.55], [1, 0]].forEach(([o, a]) => svgEl('stop', { offset: o, 'stop-color': '#fff7d6', 'stop-opacity': a }, grad));
    const streak = centred(svgEl('rect', { x: vb.x - vb.width * 0.3, y: cy - 7, width: vb.width * 1.6, height: 14, fill: `url(#${gid})` }, group));
    streak.style.filter = 'blur(1.5px)';
    anims.push(streak.animate([{ opacity: 0, transform: 'scale(.2,1)' }, { opacity: 1, transform: 'scale(1,1.2)', offset: 0.2 }, { opacity: 0.8, transform: 'scale(1.05,.8)', offset: 0.6 }, { opacity: 0, transform: 'scale(1.15,.3)' }],
      { duration: 1100, easing: 'ease-out', fill: 'forwards' }));
    const cross = centred(svgEl('rect', { x: cx - 4, y: cy - reach * 0.95, width: 8, height: reach * 1.9, fill: '#fff7d6' }, group));
    anims.push(cross.animate([{ opacity: 0, transform: 'scale(1,.2)' }, { opacity: 0.85, transform: 'scale(1,1)', offset: 0.2 }, { opacity: 0 }],
      { duration: 800, easing: 'ease-out', fill: 'forwards' }));
    for (const [delay, colour, width] of [[0, '#ff9f2e', 10], [260, '#ffd45a', 6]]) {
      const ring = centred(svgEl('circle', { cx, cy, r: reach * 0.3, fill: 'none', stroke: colour, 'stroke-width': width }, group));
      anims.push(ring.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(.4)', offset: 0.04 }, { opacity: 0, transform: 'scale(2.4)' }], { delay, duration: 900, easing: 'ease-out', fill: 'both' }));
    }
    const corona = centred(svgEl('circle', { cx, cy, r: reach * 0.32, fill: '#ffcf5a', opacity: 0 }, group));
    corona.style.filter = 'blur(10px)';
    anims.push(corona.animate([{ opacity: 0, transform: 'scale(.5)' }, { opacity: 0.8, transform: 'scale(1)', offset: 0.2 }, { opacity: 0.5, transform: 'scale(.9)', offset: 0.45 },
      { opacity: 0.8, transform: 'scale(1.05)', offset: 0.7 }, { opacity: 0, transform: 'scale(1.3)' }], { duration: 1600, easing: 'ease-in-out', fill: 'both' }));
    const core = centred(svgEl('circle', { cx, cy, r: reach * 0.2, fill: '#fffbe8' }, group));
    anims.push(core.animate([{ opacity: 1, transform: 'scale(.5)' }, { opacity: 1, transform: 'scale(1.25)', offset: 0.2 }, { opacity: 0.8, transform: 'scale(1)', offset: 0.45 },
      { opacity: 0.95, transform: 'scale(1.15)', offset: 0.7 }, { opacity: 0, transform: 'scale(1.4)' }], { duration: 1500, easing: 'ease-out', fill: 'forwards' }));
    // three waves of uneven rays, each turned half a step from the last and slower
    [[0, 0, 1, 700], [Math.PI / 12, 230, 0.85, 850], [0, 520, 1.15, 1100]].forEach(([turn, delay, size, duration]) => {
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6 - Math.PI / 2 + turn, long = i % 2 === 0;
        const r0 = reach * 0.16, r1 = reach * size * (long ? 1 : 0.72) * (0.75 + Math.random() * 0.55), w = long ? 0.1 : 0.075;
        const pt = (r, da) => `${(cx + Math.cos(a + da) * r).toFixed(1)} ${(cy + Math.sin(a + da) * r).toFixed(1)}`;
        const ray = centred(svgEl('g', {}, group));
        svgEl('path', { d: `M${pt(r0, -w)} L${pt(r1, 0)} L${pt(r0, w)} Z`, fill: long ? '#ffbf2e' : '#ff9a2b' }, ray);
        svgEl('path', { d: `M${pt(r0, -w * 0.4)} L${pt(r1 * 0.92, 0)} L${pt(r0, w * 0.4)} Z`, fill: '#fffbe8' }, ray);
        const fly = (travel, scale) => `translate(${Math.cos(a) * r1 * travel}px, ${Math.sin(a) * r1 * travel}px) scale(${scale})`;
        anims.push(ray.animate([
          { opacity: 0, transform: fly(0, .2) },
          { opacity: 1, transform: fly(.08, .95), offset: .18 },
          { opacity: .75, transform: fly(.42, 1), offset: .4 },
          { opacity: 1, transform: fly(.77, .75), offset: .58 },
          { opacity: 0, transform: fly(1.3, .22) },
        ], { duration, delay: delay + Math.random() * 50, easing: 'ease-out', fill: 'both' }));
      }
    });
    return Promise.allSettled(anims.map(x => x.finished));
  }

  // click: one sunrise over a horizon across the page, then an eclipse over the whole page; flight: slides down a
  // sunbeam while the hangar goes from sunset to night; landing: the sun rises behind the robot, its light finds sky,
  // sea and land on the back wall, and a bigger solar flare (Axel's picks, 2026-12-12)
  themes.sunvulcan = { charge: sunriseClick, flight: { cue: svBeamCue, route: svRoutePts, duration: SVF_RIDE, wake: false, easing: 'cubic-bezier(.35,.2,.98,.35)', trail: sunApproach, land: svLanding } };
})(typeof window !== 'undefined' ? window : globalThis);
