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
        sweep(svgEl('circle', { r: reach, fill: 'none', stroke: '#FFE08A', 'stroke-width': 6, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, page), 0);
        sweep(svgEl('circle', { r: reach, fill: 'none', stroke: '#ffffff', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, page), 50);
        // the five colours ride just behind the light, each on the side of its own star
        const arcs = svgEl('g', { fill: 'none', 'stroke-width': 7, 'stroke-linecap': 'round', opacity: 0 }, page);
        FM_TEAM.forEach((c, i) => {
          const r = reach * 0.94, a0 = (-90 + i * 72 - 32) * Math.PI / 180, a1 = (-90 + i * 72 + 32) * Math.PI / 180;
          svgEl('path', { d: `M${(Math.cos(a0) * r).toFixed(1)} ${(Math.sin(a0) * r).toFixed(1)} A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(Math.cos(a1) * r).toFixed(1)} ${(Math.sin(a1) * r).toFixed(1)}`,
            stroke: c, 'vector-effect': 'non-scaling-stroke' }, arcs);
        });
        sweep(arcs, 140);
        // embers: once the light has passed, sparks of the five colours are left behind, drift outward and burn out
        for (let k = 0; k < 40; k++) {
          const x = Math.random() * vw, y = Math.random() * vh, d = Math.hypot(x - kx, y - ky) || 1;
          const drift = 18 + Math.random() * 42, ex = x + (x - kx) / d * drift, ey = y + (y - ky) / d * drift + 24;
          const ember = pin(svgEl('g', { opacity: 0 }, page));
          svgEl('circle', { r: S * 0.6, fill: FM_TEAM[k % 5], opacity: 0.35 }, ember);
          svgEl('circle', { r: S * 0.22, fill: '#fffbe6' }, ember);
          keep(ember.animate([{ opacity: 0, transform: T(x, y, 1.4) }, { opacity: 1, transform: T(x, y, 1.2), offset: 0.08 },
            { opacity: 0.8, transform: T((x + ex) / 2, (y + ey) / 2, 0.9), offset: 0.5 }, { opacity: 0, transform: T(ex, ey, 0.35) }],
            { duration: 1500 + Math.random() * 700, delay: 80 + FM.burst * 0.35 * d / reach, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'both' }));
        }
      }
      await Promise.all(anims.filter(a => a.playState !== 'idle').map(a => a.finished.catch(() => {})));
    } finally {
      // leave the emblem and marks exactly as the key draws them
      [nova, core, ...stars, ...Array.from((layer(face, 'marks') || { children: [] }).children)].forEach(n => n.getAnimations && n.getAnimations().forEach(a => a.cancel()));
      overlay.remove();
      if (page) page.remove();
    }
  }

  // Flashman flight: warp jumps (Axel, 2026-12-11). He liked light speed's star field but said it felt like the
  // click going on, not like the flight, and liked how star hop moved the piece. So the stars now move with the part:
  // it makes three straight jumps (two waypoints, then the robot), and at every jump the whole field streaks away
  // from where the part is heading, the way stars stretch at a jump to light speed, then settles into dots again
  // while the part holds. The last jump throws the field off the page as the part docks.
  // Detail pass (Axel, 2026-12-12): the part holds longer on each waypoint and pulses in the five colours while the
  // stars settle and twinkle; near stars are bigger and streak further than far ones; a flash of light marks every
  // launch and every arrival.
  let fmWarp = null, fmJumps = null;
  const FM_FLY = { duration: 4200, rest: 0.66 };

  // Cue: stars come out all over the page (the team colours among them), then brighten once together, the charge.
  async function lightspeedCue({ screen }) {
    const page = pageLayer();
    if (!page || !screen || !screen.slot) return;
    const vw = innerWidth, vh = innerHeight, stars = [], anims = [];
    for (let i = 0; i < 70; i++) {
      // z is depth: far stars (near 0) are small and dim, near ones (near 1) big and bright; most are far
      const team = i < 15, colour = team ? FM_TEAM[i % 5] : '#fff6dc', z = Math.pow(Math.random(), 1.6);
      const x = Math.random() * vw, y = Math.random() * vh, op = 0.45 + z * 0.5;
      const dot = svgEl('circle', { cx: 0, cy: 0, r: (team ? 1.5 : 0.8) + z * (team ? 2.4 : 2), fill: colour, opacity: 0 }, page);
      dot.style.transformBox = 'view-box'; dot.style.transformOrigin = '0px 0px';
      dot.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      anims.push(dot.animate([{ opacity: 0 }, { opacity: op }], { duration: 300, delay: Math.random() * 420, fill: 'both' }));
      stars.push({ dot, x, y, colour, team, z, op });
    }
    fmWarp = { page, stars };
    await Promise.all(anims.map(a => a.finished.catch(() => {})));
    await Promise.all(stars.map(s => s.dot.animate([{ opacity: s.op }, { opacity: 1, offset: 0.45 }, { opacity: s.op }],
      { duration: 420, easing: 'ease-in-out' }).finished.catch(() => {})));
  }

  // Path: two waypoints between the bench and the slot, zigzagging (up and over, then across and down).
  function warpJumpPath({ stage, start, slot }) {
    const r = stage.getBoundingClientRect(), w = r.width, h = r.height;
    const dx = slot.x - start.x, dy = slot.y - start.y, len = Math.hypot(dx, dy) || 1;
    const clampP = p => ({ x: Math.max(24, Math.min(w - 24, p.x)), y: Math.max(24, Math.min(h - 24, p.y)) });
    const a = clampP({ x: start.x + dx * 0.28, y: start.y + dy * 0.28 - Math.max(90, len * 0.6) });
    const b = clampP({ x: start.x + dx * 0.68, y: start.y + dy * 0.68 + Math.max(30, len * 0.18) });
    fmJumps = { stage, points: [start, a, b, slot] };
    return [a, b];
  }

  // Trail: a white streak behind the part while it jumps, and the star field streaking away from each jump's target.
  // The dash windows match SentaiInstall's hop frames: jump 0 fills its third, the others start after the hold.
  function warpJumpTrail({ overlay, pieces, stage, duration }) {
    const warp = fmWarp, jumps = fmJumps;
    fmWarp = null; fmJumps = null;
    const rest = FM_FLY.rest, seg = duration / 3;
    // a dash snaps, so the part covers nearly all its ground in the middle of its window: the streaks run there
    const win = [0, 1, 2].map(k => {
      const start = k ? (k + rest) * seg : 0, len = k ? (1 - rest) * seg : seg;
      return { start: start + len * 0.15, len: len * 0.7 };
    });
    if (warp && jumps) {
      const r = stage.getBoundingClientRect();
      const targets = jumps.points.slice(1).map(p => ({ x: r.left + p.x, y: r.top + p.y }));
      for (const s of warp.stars) {
        let { x, y } = s;
        const frames = [{ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`, opacity: s.op, offset: 0 }];
        targets.forEach((t, k) => {
          const ux0 = x - t.x, uy0 = y - t.y, d = Math.hypot(ux0, uy0) || 1, ux = ux0 / d, uy = uy0 / d;
          // nearer stars rush past faster, near ones (high z) much further than far ones; the last jump throws every
          // star off the page
          const push = k === 2 ? Math.max(innerWidth, innerHeight) * (0.75 + s.z * 0.4) : (d * 0.22 + 14) * (0.45 + s.z * 1.3);
          const nx = x + ux * push, ny = y + uy * push, L = Math.hypot(nx - x, ny - y);
          const line = svgEl('path', { d: `M${x.toFixed(1)} ${y.toFixed(1)} L${nx.toFixed(1)} ${ny.toFixed(1)}`, stroke: s.colour,
            'stroke-width': (s.team ? 1.3 : 0.7) + s.z * 2.2, 'stroke-linecap': 'round', fill: 'none', opacity: 0.5 + s.z * 0.45 }, warp.page);
          line.style.strokeDasharray = `${L.toFixed(1)} ${L.toFixed(1)}`; line.style.strokeDashoffset = L.toFixed(1);
          // the streak grows from the star's old place to its new one, then its tail catches up
          line.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0, offset: 0.55 }, { strokeDashoffset: -L }],
            { duration: win[k].len, delay: win[k].start, easing: 'cubic-bezier(.5,0,.5,1)', fill: 'both' });
          const tStart = win[k].start / duration, tEnd = (win[k].start + win[k].len) / duration;
          frames.push({ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`, opacity: s.op, offset: tStart });
          frames.push({ transform: `translate(${nx.toFixed(1)}px, ${ny.toFixed(1)}px)`, opacity: k === 2 ? 0 : s.op, offset: tEnd });
          x = nx; y = ny;
        });
        if (frames[1].offset === 0) frames.shift();
        s.dot.animate(frames, { duration, easing: 'linear', fill: 'forwards' });
        // while the part holds on a waypoint, the field settles and twinkles (fill-opacity, so it leaves the fade alone)
        for (const k of [1, 2]) {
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
    if (jumps) {
      const pins = node => { node.style.transformBox = 'view-box'; node.style.transformOrigin = '0px 0px'; return node; };
      const at = (p, sc) => `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) scale(${sc})`;
      // a flash of light where the part leaves and where it lands: white at a launch, the jump's colour at an arrival
      const flash = (p, t, colour, big) => {
        const g = pins(svgEl('g', { opacity: 0 }, group));
        svgEl('circle', { r: big ? 30 : 22, stroke: colour, 'stroke-width': 2.4 }, g);
        svgEl('circle', { r: big ? 12 : 9, fill: '#ffffff', stroke: 'none', opacity: 0.9 }, g);
        svgEl('path', { d: 'M-26 0 H26 M0 -26 V26', stroke: '#ffffff', 'stroke-width': 1.6 }, g);
        g.animate([{ opacity: 1, transform: at(p, 0.25) }, { opacity: 1, transform: at(p, 1), offset: 0.3 }, { opacity: 0, transform: at(p, 1.7) }],
          { duration: 460, delay: Math.max(0, t), easing: 'ease-out', fill: 'both' });
      };
      const pts = jumps.points;
      win.forEach((w, k) => {
        flash(pts[k], w.start - 30, '#fff6dc', false);
        // the last arrival is the landing itself, which brings its own light
        if (k < 2) flash(pts[k + 1], w.start + w.len - 40, FM_TEAM[k * 2 + 1], true);
      });
      // on each waypoint the part pulses through the five colours while it holds
      for (const k of [1, 2]) {
        const p = pts[k], hold = rest * seg, start = k * seg + 40;
        const halo = pins(svgEl('circle', { r: 24, stroke: FM_TEAM[0], 'stroke-width': 3, opacity: 0 }, group));
        const frames = [{ opacity: 0, stroke: FM_TEAM[0], transform: at(p, 0.7) }];
        FM_TEAM.forEach((c, i) => frames.push({ opacity: 0.9, stroke: c, transform: at(p, i % 2 ? 0.85 : 1.15), offset: (i + 0.5) / 5.6 }));
        frames.push({ opacity: 0, stroke: FM_TEAM[4], transform: at(p, 1.3) });
        halo.animate(frames, { duration: hold - 80, delay: start, easing: 'ease-in-out', fill: 'both' });
      }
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
  // stars off the page; at contact the bay goes dark, and fifteen of them streak back in from beyond the screen and
  // land on the robot's joints, three for each member (red the spine, green and blue the arms, yellow and pink the
  // legs). Each member's stars are joined into a line of their colour, so the robot becomes a constellation; the
  // arms flash white, every star answers, and the lights come back (robot units, about 6.6 s from contact).
  // Detail pass (Axel, 2026-12-12): the night has a faint band of stars in the five colours behind the robot, each
  // streak home leaves a thin line of light on the page for a moment, and a spark runs out along every line once drawn.
  const FM_JOINTS = [
    [[200, 92], [200, 190], [200, 292]],
    [[128, 138], [112, 230], [112, 288]],
    [[272, 138], [288, 230], [288, 288]],
    [[164, 294], [165, 412], [161, 505]],
    [[236, 294], [235, 412], [239, 505]],
  ];
  // where each member's line leaves the body: the arms from the neck, the legs from the pelvis
  const FM_ROOT = [null, [200, 92], [200, 92], [200, 292], [200, 292]];
  const FM_LAND = { dark: 450, home: 650, travel: 900, stagger: 90, lines: 2400, line: 520, lineGap: 170, spark: 620, flash: 4200, lights: 5500, end: 6600 };
  function starConstellation({ robot, bbox }) {
    const { bay, vb } = bayBox(robot);
    const L = FM_LAND, anims = [];
    const back = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    bay.insertBefore(back, robot);
    const front = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, bay);
    const pin = (node, x, y) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = '0px 0px'; node.style.transform = `translate(${x}px, ${y}px)`; return node; };

    // night: the bay goes dark behind the robot (the robot stays lit, a touch dimmed), with faint stars of its own
    const dark = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: '#040716' }, back);
    anims.push(dark.animate([{ opacity: 0 }, { opacity: 0.86, offset: L.dark / L.end }, { opacity: 0.86, offset: L.lights / L.end }, { opacity: 0 }],
      { duration: L.end, easing: 'ease-in-out', fill: 'both' }));
    const dim = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: '#040716' }, front);
    anims.push(dim.animate([{ opacity: 0 }, { opacity: 0.32, offset: L.dark / L.end }, { opacity: 0.32, offset: L.flash / L.end },
      { opacity: 0, offset: (L.flash + 200) / L.end }, { opacity: 0 }], { duration: L.end, easing: 'ease-in-out', fill: 'both' }));
    // the band: a faint river of stars across the bay, tinted by the five colours, fading in and out with the night
    const band = svgEl('g', { transform: `rotate(-28 ${(vb.x + vb.width / 2).toFixed(1)} ${(vb.y + vb.height * 0.42).toFixed(1)})`, opacity: 0 });
    back.insertBefore(band, dark.nextSibling);
    const bx = vb.x + vb.width / 2, by = vb.y + vb.height * 0.42, blur = randomId('fm-band-');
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
    anims.push(band.animate([{ opacity: 0 }, { opacity: 1, offset: (L.dark + 300) / L.end }, { opacity: 1, offset: L.lights / L.end }, { opacity: 0 }],
      { duration: L.end, easing: 'ease-in-out', fill: 'both' }));
    for (let i = 0; i < 34; i++) {
      const sky = svgEl('circle', { cx: vb.x + Math.random() * vb.width, cy: vb.y + Math.random() * vb.height, r: 0.8 + Math.random() * 1.1, fill: '#fff6dc' }, back);
      const t0 = L.dark * 0.6 + Math.random() * 500, peak = 0.35 + Math.random() * 0.5;
      anims.push(sky.animate([{ opacity: 0 }, { opacity: peak, offset: 0.12 }, { opacity: peak * 0.4, offset: 0.4 }, { opacity: peak, offset: 0.7 }, { opacity: 0 }],
        { duration: L.lights + 600 - t0, delay: t0, easing: 'ease-in-out', fill: 'both' }));
    }

    // the robot's joints on the screen, for the streaks that come back from beyond it
    const m = robot.getScreenCTM ? robot.getScreenCTM() : null;
    const toScreen = ([x, y]) => m ? [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f] : null;
    const page = m ? pageLayer() : null;
    const S = 6.5, far = Math.max(innerWidth, innerHeight) * 1.15;

    // home: each star streaks in and lands on its joint, member by member
    FM_JOINTS.forEach((joints, member) => joints.forEach(([x, y], k) => {
      const colour = FM_TEAM[member], n = member * 3 + k, at = L.home + n * L.stagger + L.travel;
      if (page) {
        const [sx, sy] = toScreen([x, y]);
        const a = (n * 137.5 + 20) * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a);
        const g = svgEl('g', {}, page);
        g.style.transformBox = 'view-box'; g.style.transformOrigin = '0px 0px';
        const tail = 70;
        svgEl('path', { d: `M0 0 L${(ux * tail).toFixed(1)} ${(uy * tail).toFixed(1)}`, stroke: colour, 'stroke-width': 2.4, 'stroke-linecap': 'round', opacity: 0.85 }, g);
        svgEl('circle', { r: 3, fill: '#ffffff' }, g);
        const from = `translate(${(sx + ux * far).toFixed(1)}px, ${(sy + uy * far).toFixed(1)}px)`, to = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`;
        g.style.transform = from;
        anims.push(g.animate([{ transform: from, opacity: 0 }, { opacity: 1, offset: 0.05 }, { transform: to, opacity: 1, offset: 0.92 }, { transform: to, opacity: 0 }],
          { duration: L.travel + 80, delay: at - L.travel, easing: 'cubic-bezier(.25,.6,.3,1)', fill: 'both' }));
        // the streak leaves a thin line of light behind it, drawn as it travels, that lingers and fades
        const trace = svgEl('path', { d: `M${(sx + ux * far).toFixed(1)} ${(sy + uy * far).toFixed(1)} L${sx.toFixed(1)} ${sy.toFixed(1)}`, fill: 'none', stroke: colour,
          'stroke-width': 1.3, 'stroke-linecap': 'round', opacity: 0 });
        page.insertBefore(trace, page.firstChild);
        trace.style.strokeDasharray = `${far.toFixed(1)} ${far.toFixed(1)}`;
        anims.push(trace.animate([{ strokeDashoffset: far }, { strokeDashoffset: 0, offset: 0.92 }, { strokeDashoffset: 0 }],
          { duration: L.travel + 80, delay: at - L.travel, easing: 'cubic-bezier(.25,.6,.3,1)', fill: 'both' }));
        const linger = L.travel + 80 + 1500;
        anims.push(trace.animate([{ opacity: 0 }, { opacity: 0.45, offset: 0.05 }, { opacity: 0.45, offset: (L.travel + 80) / linger }, { opacity: 0 }],
          { duration: linger, delay: at - L.travel, easing: 'ease-in', fill: 'both' }));
      }
      // the star itself, in the bay: a ping as it lands, then it stays lit
      const ping = pin(svgEl('circle', { r: S * 2.4, stroke: colour, 'stroke-width': 1.6 }, front), x, y);
      anims.push(ping.animate([{ transform: `translate(${x}px, ${y}px) scale(.2)`, opacity: 0 }, { transform: `translate(${x}px, ${y}px) scale(.5)`, opacity: 0.9, offset: 0.15 },
        { transform: `translate(${x}px, ${y}px) scale(1.4)`, opacity: 0 }], { duration: 560, delay: at, easing: 'ease-out', fill: 'both' }));
      const star = pin(svgEl('g', { opacity: 0 }, front), x, y);
      svgEl('circle', { r: S * 1.6, fill: colour, opacity: 0.22 }, star);
      svgEl('path', { d: fmStarPath(S), fill: colour, stroke: '#fff6dc', 'stroke-width': 1 }, star);
      svgEl('circle', { r: S * 0.3, fill: '#ffffff' }, star);
      const T = sc => `translate(${x}px, ${y}px) scale(${sc})`;
      const life = L.end - at;
      anims.push(star.animate([
        { opacity: 0, transform: T(0.2) }, { opacity: 1, transform: T(1.6), offset: 140 / life }, { opacity: 1, transform: T(1), offset: 380 / life },
        { opacity: 1, transform: T(1), offset: (L.flash - at) / life }, { opacity: 1, transform: T(1.7), offset: (L.flash + 160 - at) / life },
        { opacity: 1, transform: T(1), offset: (L.flash + 520 - at) / life }, { opacity: 1, transform: T(1), offset: (L.lights - at) / life },
        { opacity: 0, transform: T(0.6) },
      ], { duration: life, delay: at, easing: 'ease-out', fill: 'both' }));
    }));

    // the constellation: each member's stars joined in their colour, drawn out from the body, one member after another
    FM_JOINTS.forEach((joints, member) => {
      const pts = FM_ROOT[member] ? [FM_ROOT[member], ...joints] : joints;
      const d = 'M' + pts.map(([x, y]) => `${x} ${y}`).join(' L');
      const start = L.lines + member * L.lineGap, life = L.end - start;
      for (const [width, op] of [[9, 0.22], [2.4, 0.95]]) {
        const line = svgEl('path', { d, stroke: FM_TEAM[member], 'stroke-width': width, opacity: op, pathLength: 100, 'stroke-dasharray': '100 100' }, front);
        front.insertBefore(line, front.children[1] || null);
        anims.push(line.animate([
          { strokeDashoffset: 100, opacity: op }, { strokeDashoffset: 0, opacity: op, offset: L.line / life },
          { strokeDashoffset: 0, opacity: op, offset: (L.flash - start) / life }, { strokeDashoffset: 0, opacity: Math.min(1, op * 1.6), offset: (L.flash + 200 - start) / life },
          { strokeDashoffset: 0, opacity: op, offset: (L.lights - start) / life }, { strokeDashoffset: 0, opacity: 0 },
        ], { duration: life, delay: start, easing: 'ease-in-out', fill: 'both' }));
      }
      // once the line is drawn, a spark runs along it from the body out to the last joint
      for (const [width, colour, op] of [[8, FM_TEAM[member], 0.5], [3, '#ffffff', 1]]) {
        const spark = svgEl('path', { d, stroke: colour, 'stroke-width': width, opacity: 0, pathLength: 100, 'stroke-dasharray': '6 106' }, front);
        anims.push(spark.animate([{ strokeDashoffset: 6, opacity: 0 }, { strokeDashoffset: 0, opacity: op, offset: 0.06 },
          { strokeDashoffset: -94, opacity: op, offset: 0.9 }, { strokeDashoffset: -100, opacity: 0 }], { duration: L.spark, delay: start + L.line, easing: 'ease-in-out', fill: 'both' }));
      }
    });

    // the flash: the new arms burst white and a ring of the five colours crosses the bay
    const cx = bbox.x + bbox.width / 2, cy = bbox.y + bbox.height / 2;
    const burst = pin(svgEl('circle', { r: Math.max(bbox.width, bbox.height) * 0.55, fill: '#ffffff' }, front), cx, cy);
    anims.push(burst.animate([{ transform: `translate(${cx}px, ${cy}px) scale(.2)`, opacity: 0 }, { transform: `translate(${cx}px, ${cy}px) scale(1)`, opacity: 0.85, offset: 0.2 },
      { transform: `translate(${cx}px, ${cy}px) scale(1.8)`, opacity: 0 }], { duration: 600, delay: L.flash, easing: 'ease-out', fill: 'both' }));
    const reach = Math.hypot(vb.width, vb.height);
    [...FM_TEAM, '#ffffff'].forEach((colour, k) => {
      const ring = pin(svgEl('circle', { r: reach, stroke: colour, 'stroke-width': k === 5 ? 3 : 2.2 }, back), cx, cy);
      ring.setAttribute('vector-effect', 'non-scaling-stroke');
      const s0 = 20 / reach;
      anims.push(ring.animate([{ transform: `translate(${cx}px, ${cy}px) scale(${s0})`, opacity: 0 }, { transform: `translate(${cx}px, ${cy}px) scale(${s0 * 3})`, opacity: 0.9, offset: 0.08 },
        { transform: `translate(${cx}px, ${cy}px) scale(1)`, opacity: 0 }], { duration: 1100, delay: L.flash + (k === 5 ? 0 : 70 + k * 60), easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' }));
    });

    return Promise.allSettled(anims.map(a => a.finished)).then(() => { back.remove(); front.remove(); if (page) page.remove(); });
  }

  // flight: warp jumps (Axel's pick, 2026-12-11): three straight dashes, 1.4 s each with a hold on the waypoints
  themes.flashman = { charge: supernovaClick, flight: { cue: lightspeedCue, duration: FM_FLY.duration, dash: true, rest: FM_FLY.rest, path: warpJumpPath, trail: warpJumpTrail,
    land: starConstellation } };
})(typeof window !== 'undefined' ? window : globalThis);
