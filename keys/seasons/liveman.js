// Liveman (1988): the habitats across the page and the beasts waking on the academy badge, the blueprint flight
// carried by the falcon, and the landing where the falcon perches, the plan becomes the robot and the crest
// draws itself over the habitats on the back wall.
// Registers its theme in SentaiKeyTurnKit.themes; keys/key-turn.js plays it (see docs/DESIGN.md, "Part install").
(function (root) {
  'use strict';
  const { themes, svgEl, clamp, randomId, pageLayer } = root.SentaiKeyTurnKit;

  // Liveman click (Axel, 2026-12-11: "Habitats cross the page" + "Beasts wake up"). Three graduates of a science
  // academy, each with their own beast, so the whole team comes to the badge: the page splits into sky, grassland and
  // sea, each beast crosses its own band (the falcon swoops, the lion bounds, the dolphin leaps) and lands in its
  // medallion, which takes its colour, and there the beast wakes: the falcon beats its wings, the lion roars, the
  // dolphin leaps out of its medallion and splashes back. Starts, lengths and arrivals all differ, and they overlap,
  // so three beasts never become a counted one, two, three. Then the habitats draw back and the badge glows.
  const LV_EM = { falcon: [9, 10], lion: [11, 12, 13, 14, 15, 16], dolphin: [17, 18] };   // emblem children: medallion first
  const LV_C = { falcon: [120, 67], lion: [93.15, 113.5], dolphin: [146.85, 113.5] };    // medallion centres on the key
  const LV_COL = { falcon: '#ff3b2f', lion: '#ffd23a', dolphin: '#2f86ff' };
  const LV_MARK = { lion: 0, falcon: 1, dolphin: 2 };                                      // marks left to right, by where each medallion sits
  // when each beast sets off and how long its crossing takes (ms); the falcon is quickest, the lion bounds the longest way
  const LV = { band: 950, falcon: [520, 1950], dolphin: [820, 2550], lion: [1120, 2700], wake: 900, finale: 4950, out: 1100 };
  // the beasts on the page, drawn facing right, about 60 wide
  const LV_FALCON = 'M0 -17 Q7 -17 7 -10 L9 -5 L29 -14 L26 -5 L31 -3 L22 3 L26 7 L10 7 L7 20 L0 15 L-7 20 L-10 7 L-26 7 L-22 3 L-31 -3 L-26 -5 L-29 -14 L-9 -5 L-7 -10 Q-7 -17 0 -17 Z';
  const LV_LION = 'M30 -6 Q32 -16 22 -18 Q14 -22 8 -14 L-18 -12 Q-28 -12 -30 -4 L-34 -10 L-33 -2 Q-30 4 -26 4 L-28 16 L-22 16 L-20 6 L-2 6 L0 16 L6 16 L6 6 Q14 8 18 4 L20 16 L26 16 L24 2 Q32 2 30 -6 Z';
  // a scalloped mane drawn behind the lion's head, so it reads as a lion and not a big cat
  const LV_MANE = (() => {
    let d = '';
    for (let i = 0; i <= 72; i++) {
      const a = i / 72 * Math.PI * 2, r = 17.5 + 2.6 * Math.cos(a * 10);
      d += `${i ? 'L' : 'M'}${(18 + Math.cos(a) * r).toFixed(2)} ${(-8 + Math.sin(a) * r).toFixed(2)} `;
    }
    return d + 'Z';
  })();
  const LV_DOLPHIN = 'M-30 20 L-22 12 Q-22 -12 4 -20 Q18 -24 26 -16 L36 -16 L28 -10 Q30 0 24 6 Q12 -8 -4 -4 L6 6 L-10 2 Q-16 8 -16 18 L-20 14 Z';

  async function beastClick({ rotor, face, layer }) {
    const emblem = layer(face, 'emblem');
    const kids = emblem ? Array.from(emblem.children) : [];
    if (kids.length < 19) return;
    const at = (node, x, y) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = `${x}px ${y}px`; return node; };
    const anims = [];
    const keep = a => { anims.push(a); return a; };
    const overlay = svgEl('svg', { viewBox: '0 0 240 545', 'aria-hidden': 'true' }, rotor);
    overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    const page = pageLayer();
    const box = rotor.getBoundingClientRect();
    const toPage = (x, y) => [box.left + box.width * x / 240, box.top + box.height * y / 545];
    const vw = typeof innerWidth === 'number' ? innerWidth : 800, vh = typeof innerHeight === 'number' ? innerHeight : 600;
    const T = (x, y, sx = 1, rot = 0, sy = Math.abs(sx)) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${sx.toFixed(3)}, ${sy.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;
    const pin = node => { node.style.transformBox = 'view-box'; node.style.transformOrigin = '0px 0px'; return node; };
    const marks = Array.from((layer(face, 'marks') || { children: [] }).children);
    const parts = name => LV_EM[name].map(i => kids[i]);
    const [bx] = toPage(120, 98);
    const far = bx < vw / 2 ? 1 : -1;                    // the beasts set off from the side of the window farthest from the key
    const startX = far > 0 ? vw + 70 : -70;
    const unit = box.width / 240;                         // one key unit in page pixels
    const S = Math.max(0.7, Math.min(vw, vh) * 0.0016);   // the size of a beast out on the page (60 wide at 1)
    // one landscape down the page: sky above the horizon, grassland down to the beach, then the sea
    const horizon = vh * 0.34, shore = vh * 0.655, surface = vh * 0.685;
    const bands = { falcon: [0, horizon], lion: [horizon, shore], dolphin: [shore, vh] };
    const lionGround = shore - (shore - horizon) * 0.22, swim = surface + (vh - surface) * 0.28;
    const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    try {
      // the medallions wait in bare silver until their beast comes home
      const arrive = { falcon: LV.falcon[0] + LV.falcon[1], dolphin: LV.dolphin[0] + LV.dolphin[1], lion: LV.lion[0] + LV.lion[1] };
      for (const name in LV_EM) {
        const [medal] = parts(name);
        at(medal, ...LV_C[name]);
        const t = arrive[name], total = t + 500;
        keep(medal.animate([{ fill: '#b4bcbf', transform: 'scale(1)' }, { fill: '#b4bcbf', transform: 'scale(1)', offset: t / total },
          { fill: '#ffffff', transform: 'scale(1.22)', offset: (t + 140) / total }, { fill: LV_COL[name], transform: 'scale(1)' }],
          { duration: total, easing: 'ease-out', fill: 'forwards' }));
        parts(name).slice(1).forEach(p => { at(p, ...LV_C[name]); keep(p.animate([{ opacity: 0.55 }, { opacity: 0.55, offset: t / total }, { opacity: 1 }], { duration: total, fill: 'forwards' })); });
      }

      // 1. The habitats cross the page and join into one landscape: the sky slides in from one side, the grassland
      // from the other, then the sea with its beach. Each is drawn as real scenery (Axel, 2026-12-11: "One landscape" +
      // "Real scenery" + "Habitats react"), and each answers its beast as it passes: clouds swirl behind the falcon, the
      // grass bends and parts round the lion, and the sea sprays up wherever the dolphin breaks the surface.
      const life = LV.finale + 200 + LV.out;               // how long the landscape is out
      const tracks = {
        falcon: (t, mx, my) => {
          const e = ease(t), [y0, y1] = bands.falcon;
          const x = startX + (mx - startX) * e, cruise = y0 + (y1 - y0) * 0.45;
          const y = t < 0.7 ? cruise + Math.sin(t / 0.7 * Math.PI) * (y1 - y0) * 0.35 : cruise + (my - cruise) * (t - 0.7) / 0.3;
          return [x, y];
        },
        lion: (t, mx, my) => {
          const [y0, y1] = bands.lion, run = 0.78;
          if (t < run) {
            const u = t / run, x = startX + (mx - startX) * 0.8 * u;
            return [x, lionGround - Math.abs(Math.sin(u * Math.PI * 5)) * (y1 - y0) * 0.16];
          }
          const u = (t - run) / (1 - run), x0 = startX + (mx - startX) * 0.8;
          return [x0 + (mx - x0) * u, lionGround + (my - lionGround) * u - Math.sin(u * Math.PI) * (y1 - y0) * 0.4];
        },
        dolphin: (t, mx, my) => {
          const [y0, y1] = bands.dolphin, last = 0.62;
          if (t < last) {
            const u = t / last, x = startX + (mx - startX) * 0.6 * u;
            return [x, swim - Math.abs(Math.sin(u * Math.PI * 2)) * (y1 - y0) * 0.45];
          }
          const u = (t - last) / (1 - last), x0 = startX + (mx - startX) * 0.6;
          return [x0 + (mx - x0) * u, swim + (my - swim) * u - Math.sin(u * Math.PI) * Math.min(vh * 0.18, 140)];
        },
      };
      // where a beast is at a moment of the click (ms), or null while it is not out
      const where = (name, ms) => {
        const [t0, dur] = LV[name], t = (ms - t0) / dur;
        return t < 0 || t > 1 ? null : tracks[name](t, ...toPage(...LV_C[name]));
      };
      // every moment (ms, 15 ms apart) with the beast's place, for finding when it passes something
      const path = name => {
        const [t0, dur] = LV[name], out = [];
        for (let ms = t0; ms <= t0 + dur; ms += 15) out.push([ms, ...where(name, ms)]);
        return out;
      };
      const passes = (pts, x) => {                         // first moment the beast is level with x across the page
        for (let i = 1; i < pts.length; i++) if ((pts[i - 1][1] - x) * (pts[i][1] - x) <= 0) return pts[i];
        return null;
      };

      if (page) {
        const uid = randomId();
        const defs = svgEl('defs', {}, page);
        const linear = (name, stops, x2 = 0, y2 = 1) => {
          const g = svgEl('linearGradient', { id: `lv-${name}-${uid}`, x1: 0, y1: 0, x2, y2 }, defs);
          stops.forEach(([o, c, a = 1]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g));
          return `url(#lv-${name}-${uid})`;
        };
        const radial = (name, stops) => {
          const g = svgEl('radialGradient', { id: `lv-${name}-${uid}` }, defs);
          stops.forEach(([o, c, a = 1]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g));
          return `url(#lv-${name}-${uid})`;
        };
        const hab = svgEl('g', {}, page);
        // the landscape passes behind the badge, so the medallions keep their own colours as the beasts wake them
        const frame = layer(face, 'frame');
        const frameD = frame && frame.getAttribute && frame.getAttribute('d');
        if (frameD) {
          const id = 'lv-behind-' + uid;
          const mask = svgEl('mask', { id, maskUnits: 'userSpaceOnUse', x: -vw, y: -vh, width: vw * 3, height: vh * 3 }, defs);
          svgEl('rect', { x: -vw, y: -vh, width: vw * 3, height: vh * 3, fill: '#fff' }, mask);
          svgEl('path', { d: frameD, fill: '#000', transform: `translate(${box.left.toFixed(1)} ${box.top.toFixed(1)}) scale(${unit.toFixed(4)} ${(box.height / 545).toFixed(4)})` }, mask);
          hab.setAttribute('mask', `url(#${id})`);
        }
        const piece = (from, delay) => {
          const g = pin(svgEl('g', { opacity: 0 }, hab));
          keep(g.animate([{ opacity: 0, transform: `translate(${(from * vw).toFixed(0)}px, 0px)` }, { opacity: 1, transform: 'translate(0px, 0px)' }],
            { duration: LV.band, delay, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }));
          keep(g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: LV.out, delay: LV.finale + 200, easing: 'ease-in', fill: 'forwards' }));
          return g;
        };
        // a soft rolling line across the page, for hills and the beach
        const rolling = (y, amp, waves, phase, bottom) => {
          const x0 = Math.round(-vw * 0.15), x1 = Math.round(vw * 1.15);
          let d = `M${x0} ${bottom} L${x0} ${y.toFixed(1)}`;
          for (let x = x0; x <= x1; x += 12) d += ` L${x} ${(y - amp * (0.5 + 0.5 * Math.sin(x / vw * Math.PI * waves + phase))).toFixed(1)}`;
          return d + ` L${x1} ${bottom} Z`;
        };
        const depth = parent => svgEl('g', {}, parent);
        // blur and drop shadows are welcome here (Axel, 2026-12-11)
        const shadow = (name, dy, sd, col, a) => {
          const f = svgEl('filter', { id: `lv-${name}-${uid}`, x: '-40%', y: '-40%', width: '180%', height: '180%' }, defs);
          svgEl('feDropShadow', { dx: 0, dy, stdDeviation: sd, 'flood-color': col, 'flood-opacity': a }, f);
          return `url(#lv-${name}-${uid})`;
        };
        const soft = (name, sd) => {
          const f = svgEl('filter', { id: `lv-${name}-${uid}`, x: '-20%', y: '-20%', width: '140%', height: '140%' }, defs);
          svgEl('feGaussianBlur', { stdDeviation: sd }, f);
          return `url(#lv-${name}-${uid})`;
        };
        const R = Math.min(vw, vh);

        // the sky: deep blue overhead to pale at the horizon, a sun with a warm halo, far mountains and drifting clouds
        const sky = piece(-far, 0);
        svgEl('rect', { x: -20, y: -20, width: vw + 40, height: horizon + 60, fill: linear('sky', [[0, '#2a74cc'], [0.55, '#7fc2f2'], [1, '#e4f5ff']]) }, sky);
        const sunX = vw * (far > 0 ? 0.8 : 0.2), sunY = horizon * 0.34, sunR = R * 0.055;
        const halo = pin(svgEl('circle', { cx: sunX, cy: sunY, r: sunR * 4, fill: radial('halo', [[0, '#fff6c8', 0.9], [0.35, '#ffe8a0', 0.4], [1, '#ffe8a0', 0]]) }, sky));
        halo.style.transformOrigin = `${sunX}px ${sunY}px`;
        keep(halo.animate([{ transform: 'scale(.92)' }, { transform: 'scale(1.06)' }, { transform: 'scale(.96)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }],
          { duration: life, easing: 'ease-in-out', fill: 'forwards' }));
        svgEl('circle', { cx: sunX, cy: sunY, r: sunR * 1.25, fill: '#fff1b0', opacity: 0.8, filter: soft('sunglow', Math.max(3, sunR * 0.25)) }, sky);
        svgEl('circle', { cx: sunX, cy: sunY, r: sunR, fill: radial('sun', [[0, '#fffbe6'], [0.7, '#ffe27a'], [1, '#ffc93d']]) }, sky);
        svgEl('path', { d: rolling(horizon - R * 0.02, R * 0.09, 5.3, 1.1, horizon + 40), fill: linear('far', [[0, '#a9c3dc'], [1, '#c9dceb']]), filter: soft('haze', 1.6) }, depth(sky, 0.01));
        svgEl('path', { d: rolling(horizon + R * 0.005, R * 0.06, 8.1, 2.6, horizon + 40), fill: linear('mid', [[0, '#8fb2cf'], [1, '#b6cfe2']]), filter: soft('haze2', 0.8) }, depth(sky, 0.02));
        const clouds = [], fluff = soft('cloud', Math.max(1.5, R * 0.004));
        const cloudSpots = [[0.08, 0.2, 1.1], [0.3, 0.5, 0.8], [0.52, 0.16, 1.3], [0.7, 0.62, 0.9], [0.9, 0.3, 1.15], [0.42, 0.82, 0.7]];
        cloudSpots.forEach(([fx, fy, sz], k) => {
          const cx = fx * vw, cy = fy * horizon, w = R * 0.16 * sz;
          const drift = pin(svgEl('g', {}, sky));
          const puff = svgEl('g', { filter: fluff }, drift);
          puff.style.transformBox = 'view-box'; puff.style.transformOrigin = `${cx.toFixed(1)}px ${cy.toFixed(1)}px`;
          svgEl('ellipse', { cx, cy: cy + w * 0.12, rx: w * 0.55, ry: w * 0.14, fill: '#cfe0ee' }, puff);
          [[-0.3, 0.02, 0.2], [-0.08, -0.08, 0.27], [0.18, -0.03, 0.22], [0.36, 0.06, 0.15], [-0.45, 0.08, 0.13]].forEach(([ox, oy, r]) =>
            svgEl('circle', { cx: cx + ox * w, cy: cy + oy * w, r: r * w, fill: '#ffffff' }, puff));
          svgEl('ellipse', { cx: cx - w * 0.05, cy: cy + w * 0.1, rx: w * 0.5, ry: w * 0.08, fill: '#ffffff' }, puff);
          keep(drift.animate([{ transform: 'translate(0px, 0px)' }, { transform: `translate(${(-far * vw * (0.04 + 0.02 * (k % 3))).toFixed(0)}px, 0px)` }],
            { duration: life, easing: 'linear', fill: 'forwards' }));
          clouds.push({ cx, cy, w, puff });
        });

        // the grassland: pale far hills with an acacia, greener near hills dotted with flowers, and tall grass along the
        // lion's run, each clump swaying on its own
        const land = piece(far, 260);
        const back = depth(land, 0.035);
        back.setAttribute('filter', shadow('tree', 2, 2, '#2f4a1a', 0.35));
        svgEl('path', { d: rolling(horizon + R * 0.01, R * 0.05, 3.2, 0.4, shore + 30), fill: linear('hill1', [[0, '#b9d36e'], [1, '#93bf52']]) }, back);
        const treeX = vw * (far > 0 ? 0.34 : 0.66), treeY = horizon + R * 0.035;
        svgEl('path', { d: `M${treeX - 2} ${treeY} L${treeX - 1} ${treeY - R * 0.05} L${treeX - R * 0.025} ${treeY - R * 0.075} M${treeX} ${treeY - R * 0.05} L${treeX + R * 0.03} ${treeY - R * 0.078}`,
          stroke: '#5b4a2e', 'stroke-width': Math.max(2, R * 0.006), fill: 'none', 'stroke-linecap': 'round' }, back);
        svgEl('ellipse', { cx: treeX, cy: treeY - R * 0.085, rx: R * 0.065, ry: R * 0.018, fill: '#5f8f33' }, back);
        svgEl('ellipse', { cx: treeX + R * 0.01, cy: treeY - R * 0.093, rx: R * 0.045, ry: R * 0.012, fill: '#77a640' }, back);
        const midTop = (horizon + shore) / 2 - (shore - horizon) * 0.12;
        const middle = depth(land, 0.06);
        svgEl('path', { d: rolling(midTop, R * 0.05, 2.4, 2.2, shore + 30), fill: linear('hill2', [[0, '#8cc152'], [1, '#62a03a']]), filter: shadow('hill2', -3, 5, '#2e5a1c', 0.35) }, middle);
        const frontTop = lionGround - (shore - horizon) * 0.2;
        svgEl('path', { d: rolling(frontTop, R * 0.035, 1.7, 4.1, shore + 30), fill: linear('hill3', [[0, '#6fb041'], [1, '#478a2b']]), filter: shadow('hill3', -3, 5, '#24481a', 0.4) }, depth(land, 0.09));
        const flowerCols = ['#ffffff', '#ffd94a', '#ff9cc0', '#ffb347'];
        for (let k = 0; k < Math.round(vw / 22); k++) {
          const x = (k * 0.618034 % 1) * vw, y = midTop + R * 0.04 + ((k * 0.381966) % 1) * (shore - midTop - R * 0.06), r = Math.max(1.6, R * 0.0035);
          const on = y < frontTop ? middle : land;
          svgEl('circle', { cx: x, cy: y, r: r * 1.4, fill: flowerCols[k % 4] }, on);
          svgEl('circle', { cx: x, cy: y, r: r * 0.55, fill: k % 4 === 1 ? '#e08a1e' : '#ffe680' }, on);
        }
        const lionPath = path('lion'), blade = Math.max(14, R * 0.034);
        const feet = lionGround + 16 * S;
        const step = Math.max(16, vw / 48), grassShade = shadow('grass', 2, 1.5, '#1d3a12', 0.45);
        const dust = svgEl('g', { filter: soft('dust', 1.4) }, page);
        for (let x = step / 2, k = 0; x < vw; x += step, k++) {
          const base = feet + 4 + (k % 3) * 2;
          const sway = pin(svgEl('g', {}, land));
          const bend = svgEl('g', {}, sway);
          sway.style.transformOrigin = bend.style.transformOrigin = `${x.toFixed(1)}px ${base.toFixed(1)}px`;
          bend.style.transformBox = 'view-box';
          let d = '';
          [-0.5, -0.2, 0.05, 0.3, 0.55].forEach((lean, j) => {
            const h = blade * (0.7 + ((k * 7 + j * 3) % 5) * 0.12), tip = x + lean * blade * 0.7;
            d += `M${(x + lean * 6 - 2.2).toFixed(1)} ${base} Q${(x + lean * 4).toFixed(1)} ${(base - h * 0.6).toFixed(1)} ${tip.toFixed(1)} ${(base - h).toFixed(1)} Q${(x + lean * 4 + 1.5).toFixed(1)} ${(base - h * 0.5).toFixed(1)} ${(x + lean * 6 + 2.2).toFixed(1)} ${base} Z `;
          });
          svgEl('path', { d, fill: k % 2 ? '#3d7f24' : '#55993a', filter: grassShade }, bend);
          // a breeze runs through the grass the whole time the land is out
          keep(sway.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(5deg)', offset: 0.25 }, { transform: 'rotate(-3deg)', offset: 0.5 }, { transform: 'rotate(4deg)', offset: 0.75 }, { transform: 'rotate(0deg)' }],
            { duration: 1600 + (k % 5) * 130, delay: (k % 7) * 90, iterations: Math.max(1, Math.floor((life - (k % 7) * 90) / (1600 + (k % 5) * 130))), easing: 'ease-in-out' }));
          // the lion runs through: the clump is thrown flat ahead of it, then springs back past upright and settles
          const hit = passes(lionPath, x);
          if (hit) {
            const low = Math.max(0, 1 - Math.max(0, lionGround - hit[2]) / ((shore - horizon) * 0.22));
            if (low > 0.15) {
              const dir = Math.sign(hit[1] - startX) || 1, a = 55 * low;
              keep(bend.animate([{ transform: 'rotate(0deg) scale(1, 1)' }, { transform: `rotate(${(dir * a).toFixed(1)}deg) scale(1, .75)`, offset: 0.18 },
                { transform: `rotate(${(-dir * a * 0.35).toFixed(1)}deg) scale(1, 1.05)`, offset: 0.5 }, { transform: `rotate(${(dir * a * 0.12).toFixed(1)}deg) scale(1, 1)`, offset: 0.75 },
                { transform: 'rotate(0deg) scale(1, 1)' }], { duration: 1100, delay: hit[0] - 60, easing: 'ease-out' }));
            }
          }
        }
        // where the lion's paws come down, a puff of grass seed and dust
        const [lt0, ldur] = LV.lion;
        for (let k = 1; k <= 5; k++) {
          const ms = lt0 + ldur * 0.78 * k / 5, p = where('lion', ms);
          if (!p) continue;
          [-1, -0.4, 0.4, 1].forEach((side, j) => {
            const seed = pin(svgEl('circle', { r: Math.max(2, R * 0.005) * (j % 2 ? 1 : 1.5), fill: j % 2 ? '#e9dc9a' : '#c9b27a', opacity: 0 }, dust));
            const x = p[0] + side * 10, y = feet;
            keep(seed.animate([{ opacity: 0, transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(.5)` },
              { opacity: 0.9, transform: `translate(${(x + side * 14).toFixed(1)}px, ${(y - 16 - j * 3).toFixed(1)}px) scale(1)`, offset: 0.3 },
              { opacity: 0, transform: `translate(${(x + side * 26).toFixed(1)}px, ${(y - 8).toFixed(1)}px) scale(1.6)` }], { duration: 650, delay: ms, easing: 'ease-out', fill: 'forwards' }));
          });
        }

        // the sea, with its beach: warm sand, a line of foam that laps the shore, water darkening with depth, rolling
        // crests and the sun glinting on the surface
        const sea = piece(-far, 480);
        svgEl('path', { d: rolling(shore, R * 0.015, 2.9, 0.7, surface + 20), fill: linear('sand', [[0, '#f4e1ae'], [1, '#dcc07e']]) }, sea);
        svgEl('rect', { x: -20, y: surface, width: vw + 40, height: vh - surface + 20, fill: linear('sea', [[0, '#5cc0f2'], [0.35, '#2a86cf'], [1, '#0c3a72']]) }, sea);
        svgEl('path', { d: rolling(shore, R * 0.015, 2.9, 0.7, shore + 8), fill: '#c9a764', opacity: 0.5, filter: soft('sandedge', 2) }, sea);
        const foam = pin(svgEl('path', { d: rolling(surface + 2, 5, 9, 0, surface + 8), fill: '#f2fbff', opacity: 0.85, filter: soft('foam', 1.2) }, sea));
        keep(foam.animate([{ transform: 'translate(0px, 0px)' }, { transform: 'translate(0px, -5px)' }, { transform: 'translate(0px, 1px)' }, { transform: 'translate(0px, -4px)' }, { transform: 'translate(0px, 0px)' }],
          { duration: life, easing: 'ease-in-out', fill: 'forwards' }));
        for (let r = 0; r < 4; r++) {
          const y = surface + (vh - surface) * (0.16 + r * 0.2), len = 34 + r * 10, amp = 6 + r * 2;
          const pad = Math.ceil(vw * 0.25 / (len * 2)) * len * 2 + len * 2;
          let d = `M${-pad} ${y}`;
          for (let x = -pad; x <= vw + pad; x += len * 2) d += ` Q${x + len * 0.55} ${y - amp} ${x + len} ${y} Q${x + len * 1.5} ${y + amp * 0.45} ${x + len * 2} ${y}`;
          const crest = pin(svgEl('path', { d, fill: 'none', stroke: '#e6f6ff', 'stroke-width': 2 + r * 0.5, 'stroke-linecap': 'round', opacity: 0.7 - r * 0.12 }, sea));
          keep(crest.animate([{ transform: 'translate(0px, 0px)' }, { transform: `translate(${(far * len * 2 * (1.5 + r * 0.4)).toFixed(0)}px, 0px)` }],
            { duration: life, easing: 'linear', fill: 'forwards' }));
        }
        const glints = svgEl('g', { filter: shadow('glint', 0, 3, '#ffffff', 1) }, sea);
        for (let k = 0; k < 14; k++) {
          const x = (k * 0.618034 % 1) * vw, y = surface + 10 + ((k * 0.414) % 1) * (vh - surface) * 0.4;
          const glint = svgEl('rect', { x: x - 7, y: y - 1.2, width: 14, height: 2.4, rx: 1.2, fill: '#ffffff', opacity: 0 }, glints);
          keep(glint.animate([{ opacity: 0 }, { opacity: 0.95, offset: 0.2 }, { opacity: 0, offset: 0.4 }, { opacity: 0 }],
            { duration: 1200, delay: 600 + (k * 370) % 1400, iterations: Math.max(1, Math.floor((life - 600 - (k * 370) % 1400) / 1200)), easing: 'ease-in-out' }));
        }

        // the falcon's wake: clouds it passes near are swept along and stretched, then settle; air curls behind it
        const falconPath = path('falcon');
        clouds.forEach(({ cx, cy, w, puff }) => {
          const hit = passes(falconPath, cx);
          if (!hit || Math.abs(hit[2] - cy) > w * 1.4) return;
          const dir = Math.sign(hit[1] - startX) || 1, push = dir * w * 0.35;
          keep(puff.animate([{ transform: 'translate(0px, 0px) scale(1, 1)' }, { transform: `translate(${(push).toFixed(1)}px, ${(hit[2] < cy ? 6 : -6)}px) scale(1.35, .78)`, offset: 0.25 },
            { transform: `translate(${(push * 0.4).toFixed(1)}px, 0px) scale(.92, 1.08)`, offset: 0.6 }, { transform: 'translate(0px, 0px) scale(1, 1)' }],
            { duration: 1300, delay: hit[0] - 80, easing: 'ease-out' }));
        });
        const air = svgEl('g', { filter: shadow('air', 0, 2.5, '#ffffff', 0.9) }, hab);
        for (let k = 0; k < 9; k++) {
          const ms = LV.falcon[0] + LV.falcon[1] * (0.08 + k * 0.08), p = where('falcon', ms);
          if (!p) continue;
          const dir = Math.sign(toPage(...LV_C.falcon)[0] - startX) || 1, s = R * 0.0012 * (0.8 + (k % 3) * 0.2);
          const curl = pin(svgEl('path', { d: 'M0 0 C-14 -2 -22 -14 -14 -22 C-6 -30 8 -22 2 -14 C-2 -9 -8 -12 -6 -16', fill: 'none', stroke: '#ffffff',
            'stroke-width': 2.4, 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke', pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1, opacity: 0.9 }, air));
          const y = p[1] + (k % 2 ? 10 : -6) * s;
          keep(curl.animate([{ strokeDashoffset: 1, opacity: 0.9, transform: T(p[0], y, -dir * s * 10, 0, s * 10) },
            { strokeDashoffset: 0, opacity: 0.8, transform: T(p[0] - dir * 10, y, -dir * s * 11, 0, s * 11), offset: 0.45 },
            { strokeDashoffset: 0, opacity: 0, transform: T(p[0] - dir * 24, y - 6, -dir * s * 13, 0, s * 13) }], { duration: 900, delay: ms + 60, easing: 'ease-out', fill: 'forwards' }));
        }

        // the dolphin breaks the surface: each time it leaves or enters the water a crown of spray goes up and a ring of
        // foam spreads on the sea
        const dolphinPath = path('dolphin'), spray = svgEl('g', { filter: shadow('spray', 0, 2.5, '#ffffff', 0.85) }, page);
        for (let i = 1; i < dolphinPath.length; i++) {
          const [ms, x, y] = dolphinPath[i], py = dolphinPath[i - 1][2];
          if ((py - surface) * (y - surface) > 0) continue;
          const up = y < py, big = up ? 1 : 1.25;
          const ring = pin(svgEl('ellipse', { rx: 20, ry: 5, fill: 'none', stroke: '#f2fbff', 'stroke-width': 2.5, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, spray));
          keep(ring.animate([{ opacity: 0.95, transform: T(x, surface, 0.4) }, { opacity: 0, transform: T(x, surface, 2.6 * big) }], { duration: 900, delay: ms, easing: 'ease-out', fill: 'forwards' }));
          for (let k = 0; k < 10; k++) {
            const spread = (k / 9 - 0.5) * 1.6, h = R * (0.06 + (k % 3) * 0.02) * big, dx = spread * R * 0.07;
            const drop = pin(svgEl('circle', { r: Math.max(2, R * 0.0045) * (1 + (k % 2) * 0.5), fill: k % 3 ? '#e8f6ff' : '#9fd6ff', opacity: 0 }, spray));
            const fr = [];
            for (let j = 0; j <= 6; j++) {
              const u = j / 6;
              fr.push({ opacity: u < 0.85 ? 1 : (1 - u) / 0.15, transform: `translate(${(x + dx * u).toFixed(1)}px, ${(surface - h * 4 * u * (1 - u) + h * 0.4 * u).toFixed(1)}px)`, offset: u });
            }
            keep(drop.animate(fr, { duration: 700 + (k % 3) * 90, delay: ms, easing: 'linear', fill: 'forwards' }));
          }
        }
      }

      // 2. Each beast crosses its own habitat to its medallion, shrinking into it as it lands, with a soft shadow under it.
      let beastShade = null;
      if (page) {
        const id = randomId('lv-beast-');
        const f = svgEl('filter', { id, x: '-50%', y: '-50%', width: '200%', height: '200%' }, svgEl('defs', {}, page));
        svgEl('feDropShadow', { dx: 0, dy: 5, stdDeviation: 3.5, 'flood-color': '#0a1a2a', 'flood-opacity': 0.45 }, f);
        beastShade = `url(#${id})`;
      }
      const crossing = (name, shape, fill, edge) => {
        const [t0, dur] = LV[name];
        const [mx, my] = toPage(...LV_C[name]);
        const endS = 36 * unit / 60;                        // the size of the beast drawn in its medallion
        const g = pin(svgEl('g', { opacity: 0 }, page));
        if (beastShade) g.setAttribute('filter', beastShade);
        if (name === 'lion') svgEl('path', { d: LV_MANE, fill: '#d9820f', stroke: edge, 'stroke-width': 2.4, 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke' }, g);
        svgEl('path', { d: shape, fill, stroke: edge, 'stroke-width': 2.4, 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke' }, g);
        const n = 30, frames = [], track = tracks[name];
        let px = startX, py = track(0, mx, my)[1];
        for (let i = 0; i <= n; i++) {
          const t = i / n, [x, y] = track(t, mx, my);
          const dir = Math.sign(mx - startX) || 1;
          const ang = i ? Math.atan2(y - py, Math.max(0.5, Math.abs(x - px))) * 180 / Math.PI : 0;
          const s = t < 0.82 ? S : S + (endS - S) * (t - 0.82) / 0.18;
          frames.push({ transform: T(x, y, dir * s, name === 'lion' ? ang * 0.3 : ang, s), opacity: t < 0.03 ? t / 0.03 : t > 0.95 ? (1 - t) / 0.05 : 1, offset: t });
          px = x; py = y;
        }
        keep(g.animate(frames, { duration: dur, delay: t0, easing: 'linear', fill: 'forwards' }));
      };
      if (page) {
        crossing('falcon', LV_FALCON, LV_COL.falcon, '#ffd2cc');   // swoops through the sky, dips low and rises into its medallion
        crossing('lion', LV_LION, LV_COL.lion, '#7a5a10');         // bounds through the grass, then one long leap up to the badge
        crossing('dolphin', LV_DOLPHIN, LV_COL.dolphin, '#d6ebff'); // leaps out of the sea in long arcs, the last up into its medallion
      }

      // 3. The beasts wake in their medallions, each as it lands, and its mark on the key lights in its colour.
      const wakeAt = name => arrive[name] + 120;
      // the falcon beats its wings, twice, rising a little
      keep(kids[LV_EM.falcon[1]].animate([{ transform: 'translate(0px, 0px) scale(1, 1)' }, { transform: 'translate(0px, -3px) scale(1.35, .8)', offset: 0.18 },
        { transform: 'translate(0px, -5px) scale(.8, 1.12)', offset: 0.38 }, { transform: 'translate(0px, -6px) scale(1.38, .82)', offset: 0.58 },
        { transform: 'translate(0px, -3px) scale(.9, 1.08)', offset: 0.78 }, { transform: 'translate(0px, 0px) scale(1, 1)' }],
        { duration: LV.wake, delay: wakeAt('falcon'), easing: 'ease-in-out' }));
      // the lion roars: its head jolts forward and back, with a shake
      parts('lion').slice(1).forEach(p => keep(p.animate([{ transform: 'scale(1) rotate(0deg)' }, { transform: 'scale(.9) rotate(0deg)', offset: 0.15 },
        { transform: 'scale(1.32) rotate(-6deg)', offset: 0.35 }, { transform: 'scale(1.28) rotate(6deg)', offset: 0.5 }, { transform: 'scale(1.3) rotate(-4deg)', offset: 0.65 },
        { transform: 'scale(1) rotate(0deg)' }], { duration: LV.wake, delay: wakeAt('lion'), easing: 'ease-out' })));
      // the dolphin leaps up out of its medallion, turns over the top and dives back in
      keep(kids[LV_EM.dolphin[1]].animate([{ transform: 'translate(0px, 0px) rotate(0deg)' }, { transform: 'translate(-4px, -16px) rotate(-30deg)', offset: 0.3 },
        { transform: 'translate(2px, -30px) rotate(0deg)', offset: 0.5 }, { transform: 'translate(8px, -16px) rotate(35deg)', offset: 0.72 },
        { transform: 'translate(0px, 0px) rotate(0deg)' }], { duration: LV.wake + 200, delay: wakeAt('dolphin'), easing: 'ease-in-out' }));
      for (const name in LV_EM) {
        const mark = marks[LV_MARK[name]];
        if (!mark) continue;
        at(mark, +mark.getAttribute('cx') || 120, +mark.getAttribute('cy') || 198);
        keep(mark.animate([{ fill: '#ffffff', transform: 'scale(1.7)' }, { fill: LV_COL[name], transform: 'scale(1)' }],
          { duration: 600, delay: arrive[name] + 60, easing: 'ease-out', fill: 'forwards' }));
        // a burst of light on the key where the beast lands
        const [cx, cy] = LV_C[name];
        const flash = at(svgEl('circle', { cx, cy, r: 24, fill: '#ffffff', opacity: 0 }, overlay), cx, cy);
        keep(flash.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 0.85, transform: 'scale(.8)', offset: 0.2 }, { opacity: 0, transform: 'scale(1.8)' }],
          { duration: 520, delay: arrive[name], easing: 'ease-out', fill: 'forwards' }));
      }
      if (page) {
        // the falcon's wingbeats throw two gusts out to either side
        const [fx, fy] = toPage(...LV_C.falcon);
        [-1, 1].forEach((side, n) => {
          const gust = pin(svgEl('path', { d: 'M0 -14 Q10 0 0 14 M8 -20 Q22 0 8 20', fill: 'none', stroke: '#ffd2cc', 'stroke-width': 2.5, 'stroke-linecap': 'round', opacity: 0 }, page));
          keep(gust.animate([{ opacity: 0, transform: T(fx + side * 20 * unit, fy, side * S) }, { opacity: 0.9, transform: T(fx + side * 30 * unit, fy, side * S), offset: 0.3 },
            { opacity: 0, transform: T(fx + side * (30 * unit + 70), fy - 10, side * S * 1.3) }], { duration: 800, delay: wakeAt('falcon') + 100 + n * 40, easing: 'ease-out', fill: 'forwards' }));
        });
        // the roar: two ripples go out from the lion across the page
        const [lx, ly] = toPage(...LV_C.lion), roar = Math.min(vw, vh) * 0.5;
        [0, 1].forEach(n => {
          const ring = pin(svgEl('circle', { r: 100, fill: 'none', stroke: n ? '#fff3c4' : LV_COL.lion, 'stroke-width': n ? 1.5 : 3.5, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, page));
          keep(ring.animate([{ opacity: 0, transform: T(lx, ly, 0.1) }, { opacity: 0.9, transform: T(lx, ly, 0.25), offset: 0.15 }, { opacity: 0, transform: T(lx, ly, roar / 100) }],
            { duration: 1000, delay: wakeAt('lion') + 220 + n * 120, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' }));
        });
      }
      // the dolphin's splash as it dives back in: drops thrown up and out from the top of its medallion
      const [dx, dy] = LV_C.dolphin, splash = wakeAt('dolphin') + LV.wake + 20;
      [-50, -25, 0, 25, 50, -38, 38].forEach((deg, k) => {
        const a = (deg - 90) * Math.PI / 180, d = 16 + (k % 3) * 5;
        const drop = at(svgEl('circle', { cx: dx, cy: dy - 14, r: 2.2, fill: '#d6ebff', opacity: 0 }, overlay), dx, dy - 14);
        keep(drop.animate([{ opacity: 0, transform: 'translate(0px, 0px)' }, { opacity: 1, transform: `translate(${(Math.cos(a) * d * 0.5).toFixed(1)}px, ${(Math.sin(a) * d * 0.5).toFixed(1)}px)`, offset: 0.3 },
          { opacity: 0, transform: `translate(${(Math.cos(a) * d).toFixed(1)}px, ${(Math.sin(a) * d + 10).toFixed(1)}px)` }], { duration: 650, delay: splash, easing: 'ease-out', fill: 'forwards' }));
      });

      // 4. Together at last: the habitats draw back into the key while the badge glows once with all three beasts awake.
      at(emblem, 120, 98);
      keep(emblem.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)', offset: 0.35 }, { transform: 'scale(1)' }],
        { duration: 1000, delay: LV.finale, easing: 'ease-in-out' }));
      const glow = at(svgEl('circle', { cx: 120, cy: 98, r: 66, fill: '#fff6dc', opacity: 0 }, overlay), 120, 98);
      keep(glow.animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 0.55, transform: 'scale(1)', offset: 0.35 }, { opacity: 0, transform: 'scale(1.25)' }],
        { duration: 1100, delay: LV.finale, easing: 'ease-out', fill: 'forwards' }));
      if (page) {
        const [kx, ky] = toPage(120, 98);
        const ringG = pin(svgEl('g', { opacity: 0 }, page));
        ['falcon', 'lion', 'dolphin'].forEach((name, i) => {
          const a0 = (-90 + i * 120 - 60) * Math.PI / 180, a1 = (-90 + i * 120 + 60) * Math.PI / 180;
          svgEl('path', { d: `M${(Math.cos(a0) * 100).toFixed(2)} ${(Math.sin(a0) * 100).toFixed(2)} A100 100 0 0 1 ${(Math.cos(a1) * 100).toFixed(2)} ${(Math.sin(a1) * 100).toFixed(2)}`,
            fill: 'none', stroke: LV_COL[name], 'stroke-width': 8, 'vector-effect': 'non-scaling-stroke' }, ringG);
        });
        const reach = Math.hypot(Math.max(kx, vw - kx), Math.max(ky, vh - ky)) / 100;
        keep(ringG.animate([{ opacity: 0, transform: T(kx, ky, 0.6 * unit) }, { opacity: 1, transform: T(kx, ky, 0.8 * unit), offset: 0.12 },
          { opacity: 0.85, transform: T(kx, ky, 0.8 * unit + (reach - 0.8 * unit) * 0.6), offset: 0.6 }, { opacity: 0, transform: T(kx, ky, reach) }],
          { duration: 1300, delay: LV.finale + 150, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'forwards' }));
      }
      await Promise.all(anims.filter(a => a.playState !== 'idle').map(a => a.finished.catch(() => {})));
    } finally {
      [emblem, ...kids, ...marks].forEach(n => n.getAnimations && n.getAnimations().forEach(a => a.cancel()));
      overlay.remove();
      if (page) page.remove();
    }
  }

  // Liveman flight (Axel, 2026-12-11: "Falcon carries it" + "Beasts circle it" + "Drawn as a blueprint" together).
  // Before the part lifts, its route is drawn on the stage as an engineer's plan: a pale grid on blueprint blue, a
  // dashed arc from the bench to the slot with tick marks along it, dimension lines, a target ring on the slot and the
  // beasts' orbit sketched round the part. Then the red falcon swoops down, takes the part in its talons and flies it
  // along the planned arc, inking the plan in red as it goes; each tick it passes lights up. The yellow lion and the
  // blue dolphin circle the part the whole way, passing in front of it and behind it, each leaving a ribbon in its
  // colour. At contact the falcon lets go and climbs away, the two beasts spiral off and the plan fades.
  // Everything is drawn on two layers of its own in the stage (stage pixels): one under the flight overlay and one
  // over it, so the beasts can pass behind the part and everything outlives the overlay, which hides at contact.
  const LVF = { grid: [60, 1000], chord: [620, 600], arc: [900, 1100], ticks: [1300, 800], rise: [1450, 500], target: [1600, 700],
    orbit: [1850, 600], swoop: [1950, 1150], beasts: [2450, 650], cue: 3250, exit: 1500 };
  const LVF_BLUE = '#a9dcff', LVF_PAPER = '#0e4a8f';
  // the carrying falcon, seen from the front: body, head, tail and talons, and two wings that beat at the shoulders
  const LVF_BODY = 'M0 -12 Q7 -12 8 -4 L8 4 Q7 12 4 17 L0 20 L-4 17 Q-7 12 -8 4 L-8 -4 Q-7 -12 0 -12 Z';
  const LVF_TAIL = 'M-5 15 L-9 27 L-3 24 L0 28 L3 24 L9 27 L5 15 Z';
  const LVF_HEAD = 'M0 -24 Q7 -24 7 -17 Q7 -11 0 -9 Q-7 -11 -7 -17 Q-7 -24 0 -24 Z';
  const LVF_WING = 'M0 0 L14 -9 L30 -15 L40 -16 L36 -11 L44 -9 L36 -5 L41 -2 L31 0 L34 4 L22 3 L14 6 L2 6 Z';   // right wing, from the shoulder
  const LVF_FEATHERS = 'M14 -3 L30 -10 M16 1 L33 -4 M17 4 L28 2';
  const LVF_TALONS = 'M-4 15 L-6 25 L-10 29 M-6 25 L-6 30 M-6 25 L-2 29 M4 15 L6 25 L10 29 M6 25 L6 30 M6 25 L2 29';
  const LVF_GRIP = 28;          // how far below the falcon's centre its talons close, in its own units
  let lvPlan = null;            // handed from the cue to the trail

  async function lvBlueprintCue({ stage, start, slot }) {
    lvPlan = null;
    if (typeof document === 'undefined' || !stage || !start || !slot) return;
    const r = stage.getBoundingClientRect();
    const layer = z => {
      const l = svgEl('svg', { 'aria-hidden': 'true' });
      l.style.cssText = `position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:${z}`;
      stage.appendChild(l);
      return l;
    };
    const under = layer(4), over = layer(6);
    const uid = randomId('lvf-');
    const defs = svgEl('defs', {}, under), defsOver = svgEl('defs', {}, over);
    const anims = [];
    const keep = a => (anims.push(a), a);
    const at = (node, x, y) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = `${x}px ${y}px`; return node; };
    const draw = (node, [t0, dur], extra = {}) => {
      node.setAttribute('pathLength', 1); node.setAttribute('stroke-dasharray', '1 1'); node.setAttribute('stroke-dashoffset', 1);
      return keep(node.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: dur, delay: t0, easing: 'cubic-bezier(.4,.1,.3,1)', fill: 'both', ...extra }));
    };
    const fadeIn = (node, t0, dur, to = 1) => keep(node.animate([{ opacity: 0 }, { opacity: to }], { duration: dur, delay: t0, easing: 'ease-out', fill: 'both' }));

    // the arc the part will fly (robot/part-install.js: control point above the middle, raised by a third of the distance)
    const x0 = start.x - slot.x, y0 = start.y + 14 - slot.y;
    const C = { x: slot.x + x0 / 2, y: slot.y + Math.min(y0 - 14, 0) - Math.max(50, Math.hypot(x0, y0) * 0.35) };
    const B = u => ({ x: (1 - u) * (1 - u) * start.x + 2 * (1 - u) * u * C.x + u * u * slot.x, y: (1 - u) * (1 - u) * start.y + 2 * (1 - u) * u * C.y + u * u * slot.y });
    const arcD = `M${start.x.toFixed(1)} ${start.y.toFixed(1)} Q${C.x.toFixed(1)} ${C.y.toFixed(1)} ${slot.x.toFixed(1)} ${slot.y.toFixed(1)}`;
    const pts = Array.from({ length: 21 }, (_, i) => B(i / 20));
    const pad = 56;
    const bx0 = Math.max(0, Math.min(...pts.map(p => p.x)) - pad), bx1 = Math.min(r.width, Math.max(...pts.map(p => p.x)) + pad);
    const by0 = Math.max(0, Math.min(...pts.map(p => p.y)) - pad), by1 = Math.min(r.height, Math.max(...pts.map(p => p.y)) + pad);
    const bw = Math.max(40, bx1 - bx0), bh = Math.max(40, by1 - by0);

    const plan = svgEl('g', {}, under);
    // the blueprint sheet: deep blue, fading out at its edges so it has no hard border
    const sheetG = svgEl('radialGradient', { id: uid + '-sheet', cx: 0.5, cy: 0.5, r: 0.62 }, defs);
    [[0, 0.62], [0.62, 0.42], [1, 0]].forEach(([o, a]) => svgEl('stop', { offset: o, 'stop-color': LVF_PAPER, 'stop-opacity': a }, sheetG));
    fadeIn(svgEl('rect', { x: bx0 - 30, y: by0 - 30, width: bw + 60, height: bh + 60, rx: 24, fill: `url(#${uid}-sheet)` }, plan), 0, 520);
    // the grid, minor and major lines, drawn from the bench's corner outward; a soft mask fades it at the sheet's edge
    const fadeM = svgEl('radialGradient', { id: uid + '-fade', cx: 0.5, cy: 0.5, r: 0.6 }, defs);
    [[0, 1], [0.7, 0.85], [1, 0]].forEach(([o, a]) => svgEl('stop', { offset: o, 'stop-color': '#fff', 'stop-opacity': a }, fadeM));
    const mask = svgEl('mask', { id: uid + '-mask', maskUnits: 'userSpaceOnUse', x: bx0 - 40, y: by0 - 40, width: bw + 80, height: bh + 80 }, defs);
    svgEl('rect', { x: bx0, y: by0, width: bw, height: bh, fill: `url(#${uid}-fade)` }, mask);
    const grid = svgEl('g', { mask: `url(#${uid}-mask)`, fill: 'none', stroke: LVF_BLUE }, plan);
    const step = 22, cols = Math.floor(bw / step), rows = Math.floor(bh / step);
    const fromLeft = start.x < slot.x, fromTop = start.y < slot.y;
    const lines = [];
    for (let i = 0; i <= cols; i++) {
      const x = bx0 + i * step, d = fromTop ? `M${x} ${by0} V${by1}` : `M${x} ${by1} V${by0}`;
      lines.push([d, i % 4 === 0, Math.abs((fromLeft ? x - bx0 : bx1 - x) / bw)]);
    }
    for (let j = 0; j <= rows; j++) {
      const y = by0 + j * step, d = fromLeft ? `M${bx0} ${y} H${bx1}` : `M${bx1} ${y} H${bx0}`;
      lines.push([d, j % 4 === 0, Math.abs((fromTop ? y - by0 : by1 - y) / bh)]);
    }
    lines.forEach(([d, major, k]) => {
      const p = svgEl('path', { d, 'stroke-width': major ? 1 : 0.6, opacity: major ? 0.42 : 0.2 }, grid);
      draw(p, [LVF.grid[0] + k * 420, LVF.grid[1] - 420]);
    });

    const ink = svgEl('g', { fill: 'none', stroke: LVF_BLUE, 'stroke-width': 1.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, plan);
    const arrow = (x, y, ang, parent) => svgEl('path', { d: 'M-7 -4 L0 0 L-7 4', transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(ang * 180 / Math.PI).toFixed(1)})` }, parent);
    // a dimension line straight from the bench to the slot, offset to the side and with arrows at both ends
    const cl = Math.hypot(slot.x - start.x, slot.y - start.y) || 1, nx = (slot.y - start.y) / cl, ny = -(slot.x - start.x) / cl;
    const side = (C.x - (start.x + slot.x) / 2) * nx + (C.y - (start.y + slot.y) / 2) * ny > 0 ? -1 : 1, off = 22 * side;
    const a1 = { x: start.x + nx * off, y: start.y + ny * off }, a2 = { x: slot.x + nx * off, y: slot.y + ny * off };
    const chord = svgEl('g', { opacity: 0.85 }, ink);
    draw(svgEl('path', { d: `M${a1.x.toFixed(1)} ${a1.y.toFixed(1)} L${a2.x.toFixed(1)} ${a2.y.toFixed(1)}` }, chord), LVF.chord);
    [[start, a1], [slot, a2]].forEach(([p, q]) => draw(svgEl('path', { d: `M${(p.x + nx * 6 * side).toFixed(1)} ${(p.y + ny * 6 * side).toFixed(1)} L${(q.x + nx * 6 * side).toFixed(1)} ${(q.y + ny * 6 * side).toFixed(1)}`, opacity: 0.6 }, chord), [LVF.chord[0] - 120, 260]));
    const ang = Math.atan2(a2.y - a1.y, a2.x - a1.x), heads = svgEl('g', { opacity: 0 }, chord);
    arrow(a2.x, a2.y, ang, heads); arrow(a1.x, a1.y, ang + Math.PI, heads);
    fadeIn(heads, LVF.chord[0] + LVF.chord[1] - 120, 200);
    // the planned arc, dashed, drawn from the bench to the slot (a mask draws it on so the dashes stay put)
    const arcMask = svgEl('mask', { id: uid + '-arc', maskUnits: 'userSpaceOnUse', x: bx0 - 60, y: by0 - 60, width: bw + 120, height: bh + 120 }, defs);
    draw(svgEl('path', { d: arcD, fill: 'none', stroke: '#fff', 'stroke-width': 14 }, arcMask), LVF.arc);
    svgEl('path', { d: arcD, mask: `url(#${uid}-arc)`, 'stroke-width': 1.8, 'stroke-dasharray': '7 5', stroke: '#e6f5ff' }, ink);
    // tick marks across the arc, one every tenth, popping in along it; the falcon lights each as it passes
    const ticks = [];
    for (let i = 1; i < 10; i++) {
      const u = i / 10, p = B(u), q = B(u + 0.01), tl = Math.hypot(q.x - p.x, q.y - p.y) || 1, tx = -(q.y - p.y) / tl * 6, ty = (q.x - p.x) / tl * 6;
      const t = svgEl('path', { d: `M${(p.x - tx).toFixed(1)} ${(p.y - ty).toFixed(1)} L${(p.x + tx).toFixed(1)} ${(p.y + ty).toFixed(1)}`, 'stroke-width': 1.6, opacity: 0 }, ink);
      fadeIn(t, LVF.ticks[0] + (i - 1) * LVF.ticks[1] / 9, 160);
      ticks.push({ x: p.x, y: p.y, node: t, lit: false });
    }
    // the rise of the arc: from the middle of the straight line up to the top of the curve
    const mid = { x: (start.x + slot.x) / 2, y: (start.y + slot.y) / 2 }, apex = B(0.5);
    const riseG = svgEl('g', { opacity: 0.75 }, ink);
    draw(svgEl('path', { d: `M${mid.x.toFixed(1)} ${mid.y.toFixed(1)} L${apex.x.toFixed(1)} ${apex.y.toFixed(1)}`, 'stroke-dasharray': '3 3' }, riseG), LVF.rise);
    const rAng = Math.atan2(apex.y - mid.y, apex.x - mid.x), riseHeads = svgEl('g', { opacity: 0 }, riseG);
    arrow(apex.x, apex.y, rAng, riseHeads);
    svgEl('path', { d: `M${(mid.x - Math.sin(rAng) * 6).toFixed(1)} ${(mid.y + Math.cos(rAng) * 6).toFixed(1)} L${(mid.x + Math.sin(rAng) * 6).toFixed(1)} ${(mid.y - Math.cos(rAng) * 6).toFixed(1)}` }, riseHeads);
    fadeIn(riseHeads, LVF.rise[0] + LVF.rise[1] - 100, 200);
    // the target on the slot: a ring drawn round, cross hairs, a small inner ring, turning a quarter as it settles
    const target = at(svgEl('g', {}, ink), 0, 0);
    target.style.transform = `translate(${slot.x}px, ${slot.y}px)`;
    const ring = svgEl('circle', { r: 26, 'stroke-width': 1.6 }, target);
    draw(ring, LVF.target);
    const hairs = svgEl('path', { d: 'M-36 0 H-18 M18 0 H36 M0 -36 V-18 M0 18 V36', 'stroke-width': 1.4, opacity: 0 }, target);
    fadeIn(hairs, LVF.target[0] + 200, 300);
    const dot = svgEl('circle', { r: 6, 'stroke-width': 1.2, opacity: 0 }, target);
    fadeIn(dot, LVF.target[0] + 360, 260);
    keep(target.animate([{ transform: `translate(${slot.x}px, ${slot.y}px) rotate(-90deg) scale(1.5)` }, { transform: `translate(${slot.x}px, ${slot.y}px) rotate(0deg) scale(1)` }],
      { duration: LVF.target[1], delay: LVF.target[0], easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' }));
    // the start: a ring round the workpiece and the beasts' orbit sketched round it as a dashed ellipse
    const startRing = svgEl('circle', { cx: start.x, cy: start.y, r: 20, 'stroke-width': 1.2, opacity: 0.8 }, ink);
    draw(startRing, [LVF.chord[0] - 200, 500]);
    const orbitMask = svgEl('mask', { id: uid + '-orbit', maskUnits: 'userSpaceOnUse', x: start.x - 120, y: start.y - 80, width: 240, height: 160 }, defs);
    const orbitD = `M${start.x + 62} ${start.y} A62 24 0 1 1 ${start.x - 62} ${start.y} A62 24 0 1 1 ${start.x + 62} ${start.y}`;
    draw(svgEl('path', { d: orbitD, fill: 'none', stroke: '#fff', 'stroke-width': 10 }, orbitMask), LVF.orbit);
    svgEl('path', { d: orbitD, mask: `url(#${uid}-orbit)`, 'stroke-dasharray': '4 4', opacity: 0.8, transform: `rotate(-10 ${start.x} ${start.y})` }, ink);

    // the plan's red ink and the beasts' ribbons sit above the plan, under the part
    const shadow = (parent, name, dy, sd, a) => {
      const f = svgEl('filter', { id: uid + name, x: '-50%', y: '-50%', width: '200%', height: '200%' }, parent);
      svgEl('feDropShadow', { dx: 0, dy, stdDeviation: sd, 'flood-color': '#06142a', 'flood-opacity': a }, f);
      return `url(#${uid + name})`;
    };
    const glowF = svgEl('filter', { id: uid + '-glow', x: '-20%', y: '-20%', width: '140%', height: '140%' }, defs);
    svgEl('feGaussianBlur', { stdDeviation: 3 }, glowF);
    const inkLine = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, under);
    const inkGlow = svgEl('path', { stroke: LV_COL.falcon, 'stroke-width': 9, opacity: 0.4, filter: `url(#${uid}-glow)` }, inkLine);
    const inkCore = svgEl('path', { stroke: '#ff5a46', 'stroke-width': 3.2 }, inkLine);
    const ribbons = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, under);
    const behind = svgEl('g', {}, under), front = svgEl('g', {}, over);
    const beastShade = shadow(defs, '-beast', 4, 3, 0.45), beastShadeOver = shadow(defsOver, '-beast2', 4, 3, 0.45);

    // the falcon (over the part, so its talons close over it)
    const { g: falcon, wings } = lvFalconArt(over, defsOver, uid, shadow(defsOver, '-falcon', 6, 4, 0.5));
    falcon.setAttribute('opacity', 0);

    // the lion and the dolphin, drawn as in the click
    const beast = (name, shapes) => {
      const g = svgEl('g', { opacity: 0 }, behind);
      shapes.forEach(([d, fill, edge]) => svgEl('path', { d, fill, stroke: edge, 'stroke-width': 2.2, 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke' }, g));
      const glow = svgEl('path', { stroke: LV_COL[name], 'stroke-width': 12, opacity: 0.4, filter: `url(#${uid}-glow)` }, ribbons);
      const core = svgEl('path', { stroke: name === 'lion' ? '#fff0b0' : '#d6ebff', 'stroke-width': 3, opacity: 0.85 }, ribbons);
      return { name, g, glow, core, hist: [], front: false };
    };
    const beasts = [
      beast('lion', [[LV_MANE, '#d9820f', '#7a5a10'], [LV_LION, LV_COL.lion, '#7a5a10']]),
      beast('dolphin', [[LV_DOLPHIN, LV_COL.dolphin, '#d6ebff']]),
    ];

    // one clock for the whole flight: an animation, so it keeps pace when the page slows animations down
    const life = keep(under.animate([{ opacity: 1 }, { opacity: 1 }], { duration: 60000 }));
    const P0 = { x: start.x + (slot.x > start.x ? -1 : 1) * Math.min(220, r.width * 0.45), y: -80 };
    const st = { pieces: null, flight: null, duration: 1, exit: 0, last: 0, fx: P0.x, fy: P0.y, vx: 0, k: 1.3,
      cx: start.x, cy: start.y, R: 62, theta: 0, ink: [] };
    let raf = 0, alive = true;
    const cleanUp = () => {
      alive = false; cancelAnimationFrame(raf);
      anims.forEach(a => a.cancel());
      under.remove(); over.remove();
    };
    function frame() {
      if (!alive) return;
      const now = Number(life.currentTime) || 0, dt = clamp(now - st.last, 0, 64); st.last = now;
      const o = stage.getBoundingClientRect(); st.ox = o.left; st.oy = o.top;
      // where the part is: the union of its pieces' boxes, in stage pixels
      let pcx = start.x, pcy = start.y, ptop = start.y - 14, pw = 54;
      if (st.pieces && st.pieces.length) {
        let l = Infinity, t = Infinity, rr = -Infinity, b = -Infinity;
        // measure the part's own copy, not its wrap: the wrap's box also holds the bevel glint, parked left of the part
        st.pieces.forEach(p => { const c = p.firstElementChild && p.firstElementChild.firstElementChild && p.firstElementChild.firstElementChild.firstElementChild;
          const q = (c || p).getBoundingClientRect(); l = Math.min(l, q.left); t = Math.min(t, q.top); rr = Math.max(rr, q.left + q.width); b = Math.max(b, q.top + q.height); });
        if (isFinite(l)) { pcx = (l + rr) / 2 - o.left; pcy = (t + b) / 2 - o.top; ptop = t - o.top; pw = Math.max(rr - l, b - t, 20); }
      }
      const ease = 1 - Math.exp(-dt / 80);
      // the falcon: swoops in during the cue, hovers over the workpiece, then flies with it, talons on its top edge
      const kT = clamp(pw * 1.7 / 88, 0.9, 2.6);
      st.k += (kT - st.k) * ease;
      const k = st.k, beat = Math.sin(now / 95);
      let tx = pcx, ty = (st.pieces ? ptop + 5 : ptop - 6) - LVF_GRIP * k;
      if (st.exit) {
        const e = (now - st.exit) / LVF.exit;
        tx = st.ex + (slot.x > start.x ? 1 : -1) * 140 * e * e; ty = st.ey - 520 * e * e - 30 * e;
        st.fx = tx; st.fy = ty;
        falcon.setAttribute('opacity', clamp(1.4 - e * 1.4, 0, 1));
      } else if (!st.pieces && now < LVF.swoop[0] + LVF.swoop[1]) {
        const u = clamp((now - LVF.swoop[0]) / LVF.swoop[1], 0, 1), e = 1 - Math.pow(1 - u, 3);
        const m = { x: (P0.x + tx) / 2 + (tx - P0.x) * 0.3, y: Math.max(P0.y, ty) + 40 };
        st.fx = (1 - e) * (1 - e) * P0.x + 2 * (1 - e) * e * m.x + e * e * tx; st.fy = (1 - e) * (1 - e) * P0.y + 2 * (1 - e) * e * m.y + e * e * ty;
        falcon.setAttribute('opacity', clamp(u * 4, 0, 1));
      } else {
        const px = st.fx;
        st.fx += (tx - st.fx) * (st.pieces ? 1 : ease); st.fy += (ty - st.fy) * (st.pieces ? 1 : ease);
        st.vx = st.vx * 0.85 + (st.fx - px) * 0.15;
        falcon.setAttribute('opacity', 1);
      }
      const bob = st.pieces && !st.exit ? 0 : Math.sin(now / 95 + 1.2) * 2 * k;
      const bank = clamp(st.vx * 3, -16, 16);
      falcon.setAttribute('transform', `translate(${st.fx.toFixed(1)} ${(st.fy + bob).toFixed(1)}) rotate(${bank.toFixed(1)}) scale(${k.toFixed(3)})`);
      const flap = beat * (st.exit ? 38 : 30);
      wings.forEach(w => {
        w.sh.setAttribute('transform', `translate(${w.dir * 6} -5) scale(${w.dir} 1)`);
        w.w.setAttribute('transform', `rotate(${(-flap).toFixed(1)}) scale(1 ${(1 - Math.abs(beat) * 0.22).toFixed(3)})`);
      });

      // the beasts: an orbit round the part, tilted a little, in front of it on the near side and behind it on the far
      const Rt = st.pieces ? clamp(pw * 1.05, 62, 160) : 62;
      st.R += (Rt - st.R) * ease;
      st.cx += (pcx - st.cx) * (st.pieces ? 1 : ease); st.cy += (pcy - st.cy) * (st.pieces ? 1 : ease);
      const spin = st.flight && !st.exit ? Math.PI * 2 * 2.4 / st.duration : Math.PI * 2 * 0.45 / 1000;
      st.theta += spin * dt;
      const show = clamp((now - LVF.beasts[0]) / LVF.beasts[1], 0, 1), ex = st.exit ? clamp((now - st.exit) / LVF.exit, 0, 1) : 0;
      const R = st.R * (1 + ex * 2.2), ry = R * 0.38, tilt = -10 * Math.PI / 180;
      beasts.forEach((b, i) => {
        const th = st.theta + i * Math.PI, sx = Math.cos(th) * R, sy = Math.sin(th) * ry;
        const x = st.cx + sx * Math.cos(tilt) - sy * Math.sin(tilt), y = st.cy + sx * Math.sin(tilt) + sy * Math.cos(tilt);
        const near = Math.sin(th) > 0, depth = 0.8 + 0.2 * Math.sin(th);
        if (near !== b.front) { (near ? front : behind).appendChild(b.g); b.g.setAttribute('filter', near ? beastShadeOver : beastShade); b.front = near; }
        const face = clamp(-Math.sin(th) * 3, -1, 1), s = clamp(R / 82, 0.55, 1.35) * depth * (0.3 + 0.7 * (1 - Math.pow(1 - show, 3)));
        const sway = b.name === 'lion' ? Math.sin(now / 85 + i) * 8 : Math.sin(now / 150 + i) * 14;
        const lift = b.name === 'lion' ? -Math.abs(Math.sin(now / 85)) * 5 * s : 0;
        b.g.setAttribute('transform', `translate(${x.toFixed(1)} ${(y + lift).toFixed(1)}) rotate(${(sway * Math.sign(face || 1)).toFixed(1)}) scale(${(s * (Math.abs(face) < 0.2 ? Math.sign(face || 1) * 0.2 : face)).toFixed(3)} ${s.toFixed(3)})`);
        b.g.setAttribute('opacity', (show * (1 - ex) * (near ? 1 : 0.82)).toFixed(3));
        b.hand = { x: x + o.left, y: y + lift + o.top, s, face: Math.sign(face || 1) };
        if (show > 0 && !st.handed) b.hist.push([x, y + lift]);
        if (b.hist.length > 40) b.hist.shift();
        if (b.hist.length > 1) {
          const d = b.hist.map((p, j) => (j ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
          b.glow.setAttribute('d', d); b.core.setAttribute('d', d);
          b.glow.setAttribute('opacity', (0.4 * (1 - ex)).toFixed(3)); b.core.setAttribute('opacity', (0.85 * (1 - ex)).toFixed(3));
        }
      });

      // the red ink follows the part along the plan; each tick it passes lights up
      if (st.pieces && !st.exit) {
        st.ink.push([pcx, pcy]);
        const d = st.ink.map((p, j) => (j ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
        inkGlow.setAttribute('d', d); inkCore.setAttribute('d', d);
        ticks.forEach(t => {
          if (t.lit || Math.hypot(t.x - pcx, t.y - pcy) > Math.max(18, pw * 0.4)) return;
          t.lit = true;
          at(t.node, t.x, t.y);
          keep(t.node.animate([{ stroke: '#ffffff', strokeWidth: 3.5, transform: 'scale(2.2)' }, { stroke: '#ff5a46', strokeWidth: 2.2, transform: 'scale(1.3)' }],
            { duration: 420, easing: 'ease-out', fill: 'forwards' }));
        });
      }
      if (st.exit && now - st.exit > LVF.exit) { cleanUp(); return; }
      if (!st.pieces && !st.exit && now > LVF.cue + 8000) { cleanUp(); return; }   // the flight never came: tidy up
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    lvPlan = {
      under, over, plan, target, slot,
      fly(pieces, duration) {
        st.pieces = pieces; st.duration = duration;
        st.flight = keep(over.animate([{ opacity: 1 }, { opacity: 1 }], { duration }));
      },
      release() {
        st.exit = Number(life.currentTime) || st.last; st.ex = st.fx; st.ey = st.fy;
        // the landing takes the falcon and the beasts on from exactly where they are (screen pixels)
        lvHand = { falcon: { x: st.fx + (st.ox || 0), y: st.fy + (st.oy || 0), k: st.k } };
        beasts.forEach(b => { if (b.hand) lvHand[b.name] = b.hand; b.g.style.display = 'none'; });
        falcon.style.display = 'none'; st.handed = true;
        // the target answers the contact, then the plan and the ink fade
        keep(target.animate([{ transform: `translate(${slot.x}px, ${slot.y}px) scale(1)`, opacity: 1 }, { transform: `translate(${slot.x}px, ${slot.y}px) scale(2.2)`, opacity: 0 }],
          { duration: 600, easing: 'ease-out', fill: 'forwards' }));
        keep(plan.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, delay: 150, easing: 'ease-in', fill: 'forwards' }));
        keep(inkLine.animate([{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }], { duration: 1200, easing: 'ease-in', fill: 'forwards' }));
      },
      cleanUp,
    };
    await under.animate([{ opacity: 1 }, { opacity: 1 }], { duration: LVF.cue }).finished.catch(() => {});
  }

  function lvCarryTrail({ pieces, duration }) {
    const plan = lvPlan; lvPlan = null;
    if (!plan) return () => {};
    plan.fly(pieces, duration);
    return () => plan.release();
  }

  // The carrying falcon, seen from the front, centred on its body (talons LVF_GRIP below). Returns the group and the
  // two wings, each a group that turns at its shoulder (rotate it: positive folds the wing down, negative raises it).
  function lvFalconArt(parent, defs, uid, filter) {
    const grad = svgEl('linearGradient', { id: uid + '-falcon', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    [[0, '#ff6a52'], [1, '#c4180f']].forEach(([o, c]) => svgEl('stop', { offset: o, 'stop-color': c }, grad));
    const g = svgEl('g', filter ? { filter } : {}, parent);
    const wings = [1, -1].map(dir => {
      const sh = svgEl('g', { transform: `translate(${dir * 6} -5) scale(${dir} 1)` }, g);
      const w = svgEl('g', {}, sh);
      svgEl('path', { d: LVF_WING, fill: `url(#${uid}-falcon)`, stroke: '#ffe2dc', 'stroke-width': 1.3, 'stroke-linejoin': 'round' }, w);
      svgEl('path', { d: LVF_FEATHERS, fill: 'none', stroke: '#7a0c06', 'stroke-width': 1, opacity: 0.7 }, w);
      return { sh, w, dir };
    });
    svgEl('path', { d: LVF_TALONS, fill: 'none', stroke: '#ffcf3a', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    svgEl('path', { d: LVF_TAIL, fill: '#b5140c', stroke: '#ffe2dc', 'stroke-width': 1.1, 'stroke-linejoin': 'round' }, g);
    svgEl('path', { d: LVF_BODY, fill: `url(#${uid}-falcon)`, stroke: '#ffe2dc', 'stroke-width': 1.3, 'stroke-linejoin': 'round' }, g);
    svgEl('path', { d: 'M-4 -6 Q0 -2 4 -6 M-5 0 Q0 4 5 0 M-4 6 Q0 10 4 6', fill: 'none', stroke: '#ffd2c9', 'stroke-width': 1, opacity: 0.8 }, g);
    svgEl('path', { d: LVF_HEAD, fill: '#e3271b', stroke: '#ffe2dc', 'stroke-width': 1.3 }, g);
    svgEl('path', { d: 'M-5 -19 L-1 -17 M5 -19 L1 -17', stroke: '#ffffff', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, g);
    svgEl('path', { d: 'M-2.5 -15 L2.5 -15 L0 -10 Z', fill: '#ffcf3a' }, g);
    return { g, wings };
  }

  // Liveman landing (Axel, 2026-12-11: "Falcon perches" + "Plan becomes the robot" + "Crest on the back wall" +
  // "Habitats in the hangar"). The flight hands its falcon and beasts over at contact (lvHand, screen pixels), so they
  // carry on from where they were. The plan sweeps down the whole robot: a cyan scan line leads, the robot turns to
  // blueprint, grid and all, and a white shine follows that turns it back to metal. The falcon loops up and comes down to
  // perch on the head, folding its wings; the lion bounds in and sits by the left foot, the dolphin leaps into a ring of
  // light by the right foot. Behind the robot the habitats from the click glow on the back wall as a hologram (sky,
  // grassland, sea, each sliding in from its own side), and the academy crest draws itself large in front of them; its
  // medallions light in a run round the roundel and each beast answers as its own lights. All of it holds, then the
  // falcon takes off and the rest fades. Robot units throughout (the bay's 400 x 560 drawing).
  const LVL = { fly: 1500, scan: 2600, beasts: [250, 1700], ring: 1300, habitats: [1500, 1000], crest: [2300, 900], medal: 3150, run: 260,
    glow: 3950, hold: 6000, out: 1000, dive: 6100 };
  let lvHand = null;            // handed from the flight's release to the landing
  // the crest on the back wall: the key's frame, roundel and medallions (keys/vector-keys.js, liveman), in key units
  const LV_CREST = 'M14 34 Q66 34 92 12 Q120 28 148 12 Q174 34 226 34 V132 Q226 206 120 256 Q14 206 14 132 Z';
  const LV_ICON_FALCON = 'M0 -10 Q4 -10 4 -6 L5 -3 L17 -8 L15 -3 L18 -2 L13 2 L15 4 L6 4 L4 12 L0 9 L-4 12 L-6 4 L-15 4 L-13 2 L-18 -2 L-15 -3 L-17 -8 L-5 -3 L-4 -6 Q-4 -10 0 -10 Z';
  const LV_ICON_DOLPHIN = 'M-15 10 L-11 6 Q-11 -6 2 -10 Q9 -12 13 -8 L18 -8 L14 -5 Q15 0 12 3 Q6 -4 -2 -2 L3 3 L-5 1 Q-8 4 -8 9 L-10 7 Z';

  function lvLanding({ robot }) {
    const hand = lvHand; lvHand = null;
    const L = LVL, anims = [], keep = a => (anims.push(a), a);
    const uid = randomId('lvl-');
    const T = (x, y, s = 1, r = 0, sy = s) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(1)}deg) scale(${s.toFixed(3)}, ${sy.toFixed(3)})`;
    const pin = node => { node.style.transformBox = 'view-box'; node.style.transformOrigin = '0px 0px'; return node; };
    const end = L.hold + L.out;
    const bay = robot.parentNode && robot.parentNode.namespaceURI === robot.namespaceURI ? robot.parentNode : null;
    const vb = bay && bay.viewBox && bay.viewBox.baseVal && bay.viewBox.baseVal.width ? bay.viewBox.baseVal : { x: 0, y: 0, width: 400, height: 560 };
    const back = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    if (bay) bay.insertBefore(back, robot); else robot.insertBefore(back, robot.firstChild);
    const front = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, robot);
    const defs = svgEl('defs', {}, front), backDefs = svgEl('defs', {}, back);
    const linear = (parent, name, stops, attrs = { x1: 0, y1: 0, x2: 0, y2: 1 }) => {
      const g = svgEl('linearGradient', { id: uid + name, ...attrs }, parent);
      stops.forEach(([o, c, a = 1]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g));
      return `url(#${uid + name})`;
    };
    const radial = (parent, name, stops) => {
      const g = svgEl('radialGradient', { id: uid + name, cx: 0.5, cy: 0.5, r: 0.5 }, parent);
      stops.forEach(([o, c, a = 1]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g));
      return `url(#${uid + name})`;
    };
    const shadow = (parent, name, dy, sd, a) => {
      const f = svgEl('filter', { id: uid + name, x: '-50%', y: '-50%', width: '200%', height: '200%' }, parent);
      svgEl('feDropShadow', { dx: 0, dy, stdDeviation: sd, 'flood-color': '#06142a', 'flood-opacity': a }, f);
      return `url(#${uid + name})`;
    };
    // the flight's screen pixels to robot units
    const m = robot.getScreenCTM ? robot.getScreenCTM() : null, unit = m ? Math.hypot(m.a, m.b) || 1 : 1;
    const toUnits = p => {
      if (!m || !p) return null;
      const det = m.a * m.d - m.b * m.c || 1, x = p.x - m.e, y = p.y - m.f;
      return { x: (m.d * x - m.c * y) / det, y: (-m.b * x + m.a * y) / det };
    };
    const bez = (a, c, b, u) => ({ x: (1 - u) * (1 - u) * a.x + 2 * (1 - u) * u * c.x + u * u * b.x, y: (1 - u) * (1 - u) * a.y + 2 * (1 - u) * u * c.y + u * u * b.y });
    const ease = u => u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;

    // 1. Habitats in the hangar: the click's sky, grassland and sea as a hologram on the back wall
    const hab = svgEl('g', { opacity: 0 }, back);
    keep(hab.animate([{ opacity: 0 }, { opacity: 0.62, offset: 0.12 }, { opacity: 0.62, offset: (L.glow - L.habitats[0]) / (L.hold + L.out - L.habitats[0]) },
      { opacity: 0.8, offset: (L.glow + 300 - L.habitats[0]) / (end - L.habitats[0]) }, { opacity: 0.62, offset: (L.glow + 900 - L.habitats[0]) / (end - L.habitats[0]) },
      { opacity: 0.62, offset: (L.hold - L.habitats[0]) / (end - L.habitats[0]) }, { opacity: 0 }], { duration: end - L.habitats[0], delay: L.habitats[0], easing: 'ease-in-out', fill: 'both' }));
    const X0 = vb.x, W = vb.width, piece = (k, from) => {
      const g = pin(svgEl('g', {}, hab));
      keep(g.animate([{ transform: T(from * W * 0.7, 0), opacity: 0 }, { transform: T(0, 0), opacity: 1 }],
        { duration: L.habitats[1], delay: L.habitats[0] + k * 200, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' }));
      return g;
    };
    const sky = piece(0, -1), land = piece(1, 1), sea = piece(2, -1);
    svgEl('rect', { x: X0, y: 0, width: W, height: 214, fill: linear(backDefs, '-sky', [[0, '#2a74cc'], [0.7, '#7fc2f2'], [1, '#d8f0ff']]) }, sky);
    const sx = X0 + W * 0.78;
    svgEl('circle', { cx: sx, cy: 70, r: 56, fill: radial(backDefs, '-halo', [[0, '#fff2b0', 0.8], [1, '#fff2b0', 0]]) }, sky);
    svgEl('circle', { cx: sx, cy: 70, r: 22, fill: '#ffe27a' }, sky);
    [[0.14, 56, 1], [0.42, 112, 0.8], [0.62, 44, 0.9]].forEach(([fx, y, s]) => {
      const c = svgEl('g', { transform: `translate(${(X0 + W * fx).toFixed(1)} ${y}) scale(${s})`, fill: '#ffffff', opacity: 0.92 }, sky);
      [[-22, 4, 14], [-6, -6, 18], [12, 0, 15], [26, 6, 10]].forEach(([x, cy, r]) => svgEl('circle', { cx: x, cy, r }, c));
      svgEl('rect', { x: -34, y: 4, width: 66, height: 12, rx: 6 }, c);
    });
    svgEl('path', { d: `M${X0} 214 Q${X0 + W * 0.25} 170 ${X0 + W * 0.5} 196 Q${X0 + W * 0.75} 160 ${X0 + W} 200 V372 H${X0} Z`, fill: '#a9cf72' }, land);
    svgEl('path', { d: `M${X0} 262 Q${X0 + W * 0.3} 224 ${X0 + W * 0.6} 254 Q${X0 + W * 0.82} 236 ${X0 + W} 250 V372 H${X0} Z`, fill: '#5f9e3c' }, land);
    const tree = svgEl('g', { transform: `translate(${(X0 + W * 0.2).toFixed(1)} 214)` }, land);
    svgEl('path', { d: 'M-2 0 L-1 -26 L-8 -36 M-1 -26 L7 -38', stroke: '#5a3d1e', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }, tree);
    svgEl('ellipse', { cx: 0, cy: -40, rx: 30, ry: 8, fill: '#3f7a2a' }, tree);
    let tufts = '';
    for (let x = X0 + 6; x < X0 + W; x += 14) tufts += `M${x} 372 L${x + 2} 356 L${x + 4} 372 M${x + 5} 372 L${x + 9} 360 L${x + 9} 372 `;
    svgEl('path', { d: tufts, fill: '#3d7a26' }, land);
    svgEl('rect', { x: X0, y: 372, width: W, height: 118, fill: linear(backDefs, '-sea', [[0, '#5cc0f2'], [0.5, '#2a86cf'], [1, '#0c3a72']]) }, sea);
    [384, 410, 440, 468].forEach((y, k) => {
      let d = `M${X0 - 20} ${y}`;
      for (let x = X0 - 20; x < X0 + W + 20; x += 28) d += ` Q${x + 7} ${y - 5} ${x + 14} ${y} Q${x + 21} ${y + 5} ${x + 28} ${y}`;
      const wave = pin(svgEl('path', { d, fill: 'none', stroke: '#d6f1ff', 'stroke-width': 1.6, opacity: 0.7 - k * 0.12 }, sea));
      keep(wave.animate([{ transform: T(0, 0) }, { transform: T(k % 2 ? -28 : 28, 0) }], { duration: 1800, delay: L.habitats[0], iterations: Math.floor((end - L.habitats[0]) / 1800), direction: 'alternate', easing: 'ease-in-out' }));
    });
    // hologram scan lines across all three, and a light edge where each band meets the next
    let scan = '';
    for (let y = 2; y < 490; y += 5) scan += `M${X0} ${y} H${X0 + W} `;
    svgEl('path', { d: scan, stroke: '#ffffff', 'stroke-width': 0.6, opacity: 0.12 }, hab);
    svgEl('path', { d: `M${X0} 214 H${X0 + W} M${X0} 372 H${X0 + W}`, stroke: '#cfeeff', 'stroke-width': 1.2, opacity: 0.5 }, hab);

    // 2. Crest on the back wall: the academy badge draws itself large, in front of the habitats
    const KS = 1.12, crest = svgEl('g', { transform: `translate(${(200 - 120 * KS).toFixed(1)} ${(250 - 134 * KS).toFixed(1)}) scale(${KS})` }, back);
    const fadeAt = (node, t0, dur, to = 1) => keep(node.animate([{ opacity: 0 }, { opacity: to, offset: dur / (end - t0) },
      { opacity: to, offset: (L.hold - t0) / (end - t0) }, { opacity: 0 }], { duration: end - t0, delay: t0, easing: 'ease-out', fill: 'both' }));
    const halo = pin(svgEl('circle', { cx: 0, cy: 0, r: 150, fill: radial(backDefs, '-crest', [[0, '#fff1c4', 0.7], [0.55, '#f3bc60', 0.25], [1, '#f3bc60', 0]]) }, crest));
    keep(halo.animate([{ transform: T(120, 130, 0.4), opacity: 0 }, { transform: T(120, 130, 1), opacity: 0.7, offset: 0.25 },
      { transform: T(120, 130, 1), opacity: 0.5, offset: (L.glow - L.crest[0]) / (end - L.crest[0]) }, { transform: T(120, 130, 1.15), opacity: 1, offset: (L.glow + 300 - L.crest[0]) / (end - L.crest[0]) },
      { transform: T(120, 130, 1), opacity: 0.55, offset: (L.glow + 1000 - L.crest[0]) / (end - L.crest[0]) }, { transform: T(120, 130, 1), opacity: 0.55, offset: (L.hold - L.crest[0]) / (end - L.crest[0]) },
      { transform: T(120, 130, 1), opacity: 0 }], { duration: end - L.crest[0], delay: L.crest[0], easing: 'ease-in-out', fill: 'both' }));
    fadeAt(svgEl('path', { d: LV_CREST, fill: '#246576', opacity: 0 }, crest), L.crest[0] + 300, 600, 0.72);
    const drawLine = (node, t0, dur) => {
      node.setAttribute('pathLength', 1); node.setAttribute('stroke-dasharray', '1 1');
      keep(node.animate([{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: dur / (end - t0) }, { strokeDashoffset: 0, opacity: 1, offset: (L.hold - t0) / (end - t0) },
        { strokeDashoffset: 0, opacity: 0 }], { duration: end - t0, delay: t0, easing: 'ease-in-out', fill: 'both' }));
    };
    const lines = svgEl('g', { fill: 'none', stroke: '#f3bc60', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, crest);
    drawLine(svgEl('path', { d: LV_CREST, 'stroke-width': 4 }, lines), L.crest[0], L.crest[1]);
    drawLine(svgEl('circle', { cx: 120, cy: 98, r: 60, 'stroke-width': 3, transform: 'rotate(-90 120 98)' }, lines), L.crest[0] + 300, L.crest[1] - 200);
    const atC = (deg, r) => [120 + Math.cos(deg * Math.PI / 180) * r, 98 + Math.sin(deg * Math.PI / 180) * r];
    [90, 210, 330].forEach(d => { const [a, b] = atC(d, 12), [c, e] = atC(d, 56); drawLine(svgEl('path', { d: `M${a.toFixed(1)} ${b.toFixed(1)} L${c.toFixed(1)} ${e.toFixed(1)}`, 'stroke-width': 2.4 }, lines), L.crest[0] + 600, 400); });
    // the medallions light in a run round the roundel: falcon at the top, then the dolphin, then the lion
    const order = { falcon: 0, dolphin: 1, lion: 2 }, lit = name => L.medal + order[name] * L.run;
    [['falcon', -90], ['lion', 150], ['dolphin', 30]].forEach(([name, deg]) => {
      const [x, y] = atC(deg, 31), g = pin(svgEl('g', { opacity: 0 }, crest));
      svgEl('circle', { cx: 0, cy: 0, r: 21, fill: LV_COL[name], stroke: '#fff6dc', 'stroke-width': 2 }, g);
      if (name === 'falcon') svgEl('path', { d: LV_ICON_FALCON, fill: '#fff6dc' }, g);
      else if (name === 'dolphin') svgEl('path', { d: LV_ICON_DOLPHIN, fill: '#fff6dc' }, g);
      else { svgEl('path', { d: LV_MANE, transform: 'translate(-18 8) scale(.78)', fill: '#fff6dc' }, g); svgEl('circle', { cx: 0, cy: 1, r: 8.5, fill: LV_COL.lion }, g); }
      const t0 = lit(name);
      keep(g.animate([{ transform: T(x, y, 0.2), opacity: 0 }, { transform: T(x, y, 1.35), opacity: 1, offset: 260 / (end - t0) }, { transform: T(x, y, 1), opacity: 1, offset: 520 / (end - t0) },
        { transform: T(x, y, 1), opacity: 1, offset: (L.hold - t0) / (end - t0) }, { transform: T(x, y, 1), opacity: 0 }], { duration: end - t0, delay: t0, easing: 'ease-out', fill: 'both' }));
      const flash = pin(svgEl('circle', { cx: 0, cy: 0, r: 21, fill: 'none', stroke: '#ffffff', 'stroke-width': 3, opacity: 0 }, crest));
      keep(flash.animate([{ transform: T(x, y, 1), opacity: 0.9 }, { transform: T(x, y, 2.2), opacity: 0 }], { duration: 600, delay: t0 + 60, easing: 'ease-out' }));
    });

    // 3. Plan becomes the robot: a band sweeps down the robot's own shape, scan line first, blueprint, then a shine
    const top = 36, bot = 524, BAND = 640;
    const sil = svgEl('mask', { id: uid + '-sil', maskUnits: 'userSpaceOnUse', x: vb.x, y: 0, width: vb.width, height: vb.height }, defs);
    const silG = svgEl('g', { fill: '#fff', stroke: '#fff' }, sil);
    (robot.querySelectorAll ? Array.from(robot.querySelectorAll('[data-part-number]')) : []).forEach(p => {
      if (p.closest && p.closest('mask')) return;
      const c = p.cloneNode(true);
      [c, ...Array.from(c.querySelectorAll ? c.querySelectorAll('*') : [])].forEach(n => {
        n.removeAttribute('id'); n.removeAttribute('filter'); n.removeAttribute('style');
        const f = n.getAttribute('fill'), s = n.getAttribute('stroke');
        if (f && f !== 'none') n.setAttribute('fill', '#fff');
        if (s && s !== 'none') n.setAttribute('stroke', '#fff');
      });
      silG.appendChild(c);
    });
    const plan = svgEl('g', { mask: `url(#${uid}-sil)` }, front);
    const bandFill = linear(defs, '-band', [[0, '#ffffff', 0], [0.15, '#ffffff', 0], [0.19, '#ffffff', 0.95], [0.23, '#bfe6ff', 0.55], [0.27, '#2f86ff', 0.6],
      [0.95, '#2f86ff', 0.5], [0.985, '#b8f0ff', 1], [1, '#b8f0ff', 0]]);
    const sweep = (node) => keep(pin(node).animate([{ transform: T(0, top - BAND) }, { transform: T(0, bot) }], { duration: L.scan, easing: 'cubic-bezier(.45,.05,.55,.95)', fill: 'both' }));
    sweep(svgEl('rect', { x: vb.x, y: 0, width: vb.width, height: BAND, fill: bandFill }, plan));
    // the grid shows only inside the blue part of the band (a second mask moving with it)
    const gridMask = svgEl('mask', { id: uid + '-grid', maskUnits: 'userSpaceOnUse', x: vb.x, y: -BAND, width: vb.width, height: vb.height + 2 * BAND }, defs);
    sweep(svgEl('rect', { x: vb.x, y: 0, width: vb.width, height: BAND, fill: linear(defs, '-gridband', [[0, '#fff', 0], [0.26, '#fff', 0], [0.3, '#fff', 1], [0.95, '#fff', 1], [0.98, '#fff', 0]]) }, gridMask));
    const pat = svgEl('pattern', { id: uid + '-pat', width: 10, height: 10, patternUnits: 'userSpaceOnUse' }, defs);
    svgEl('path', { d: 'M10 0 H0 V10', fill: 'none', stroke: '#d9f1ff', 'stroke-width': 0.6 }, pat);
    svgEl('rect', { x: vb.x, y: 0, width: vb.width, height: vb.height, fill: `url(#${uid}-pat)`, mask: `url(#${uid}-grid)`, opacity: 0.9 }, plan);

    // 4. The falcon perches on the head, the lion sits by the left foot, the dolphin leaps into a ring by the right foot
    const beastShade = shadow(defs, '-shade', 4, 3, 0.45);
    const perchK = 1, perch = { x: 200, y: 50 - LVF_GRIP * perchK + 1 };
    const hf = hand && hand.falcon, f0 = toUnits(hf) || { x: 300, y: -70 }, k0 = hf ? clamp(hf.k / unit, 0.5, 2) : 1;
    const outer = pin(svgEl('g', {}, front));
    const { g: falcon, wings } = lvFalconArt(pin(svgEl('g', {}, outer)), defs, uid, shadow(defs, '-falcon', 5, 3.5, 0.5));
    pin(falcon);
    const fc = { x: Math.max(f0.x, perch.x) + 70, y: Math.min(f0.y, perch.y) - 90 }, fFrames = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24, p = bez(f0, fc, perch, ease(u)), q = bez(f0, fc, perch, ease(Math.min(1, u + 0.04)));
      fFrames.push({ transform: T(p.x, p.y, k0 + (perchK - k0) * u, clamp((q.x - p.x) * 2.2, -18, 18) * (1 - u)), offset: u });
    }
    keep(falcon.animate(fFrames, { duration: L.fly, easing: 'linear', fill: 'both' }));
    const beats = Math.floor(L.fly / 190);
    wings.forEach(w => {
      pin(w.w);
      keep(w.w.animate([{ transform: T(0, 0, 1, -30, 0.95) }, { transform: T(0, 0, 1, 26, 0.8) }], { duration: 190, iterations: beats, direction: 'alternate', easing: 'ease-in-out' }));
      // folded at the side once it perches; it spreads its wings once when its medallion lights
      keep(w.w.animate([{ transform: T(0, 0, 1, -10, 0.95) }, { transform: T(0, 0, 0.5, 64, 0.9) }], { duration: 420, delay: beats * 190, easing: 'ease-out', fill: 'forwards' }));
      keep(w.w.animate([{ transform: T(0, 0, 0.5, 64, 0.9) }, { transform: T(0, 0, 1.05, -24, 1), offset: 0.3 }, { transform: T(0, 0, 1, 10, 0.9), offset: 0.55 },
        { transform: T(0, 0, 1.05, -18, 1), offset: 0.75 }, { transform: T(0, 0, 0.5, 64, 0.9) }], { duration: 900, delay: lit('falcon'), easing: 'ease-in-out' }));
      // and spreads them to take off at the end
      keep(w.w.animate([{ transform: T(0, 0, 0.5, 64, 0.9) }, { transform: T(0, 0, 1, -30, 0.95), offset: 0.2 }, { transform: T(0, 0, 1, 26, 0.8), offset: 0.4 },
        { transform: T(0, 0, 1, -30, 0.95), offset: 0.6 }, { transform: T(0, 0, 1, 26, 0.8), offset: 0.8 }, { transform: T(0, 0, 1, -30, 0.95) }],
        { duration: L.out, delay: L.hold, easing: 'linear', fill: 'forwards' }));
    });
    keep(outer.animate([{ transform: T(0, 0), opacity: 1 }, { transform: T(40, -180), opacity: 0 }], { duration: L.out, delay: L.hold, easing: 'ease-in', fill: 'forwards' }));

    const beast = (name, shapes, from, to, s1, face1, hops, t0, dur) => {
      const h = hand && hand[name], p0 = toUnits(h) || from, s0 = h ? clamp(h.s / unit, 0.3, 1.6) : s1, f0 = h ? h.face : -face1;
      const wrap = pin(svgEl('g', {}, front)), g = pin(svgEl('g', { filter: beastShade }, wrap));
      shapes.forEach(([d, fill, edge]) => svgEl('path', { d, fill, stroke: edge, 'stroke-width': 2.2, 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke' }, g));
      const fr = [], n = 30;
      for (let i = 0; i <= n; i++) {
        const u = i / n, e = ease(u), x = p0.x + (to.x - p0.x) * e;
        const arc = Math.abs(Math.sin(u * Math.PI * hops)) * (name === 'lion' ? 26 : 60) * (1 - u * 0.4);
        const y = p0.y + (to.y - p0.y) * e - arc, s = s0 + (s1 - s0) * u;
        const face = u < 0.85 ? (Math.sign(to.x - p0.x) || face1) : face1;
        const tilt = name === 'dolphin' ? (u < 0.9 ? -Math.cos(u * Math.PI * hops) * 30 * Math.sign(to.x - p0.x || 1) : -25 * face1) : Math.sin(u * Math.PI * hops * 2) * 6;
        fr.push({ transform: T(x, y, s * face, tilt, s), offset: u });
      }
      fr[0].transform = T(p0.x, p0.y, s0 * (f0 || face1), 0, s0);
      keep(g.animate(fr, { duration: dur, delay: t0, easing: 'linear', fill: 'both' }));
      return { wrap, g, to, s1, face1 };
    };
    const lion = beast('lion', [[LV_MANE, '#d9820f', '#7a5a10'], [LV_LION, LV_COL.lion, '#7a5a10']], { x: -60, y: 470 }, { x: 108, y: 490 - 16 * 0.85 }, 0.85, 1, 4, L.beasts[0], L.beasts[1]);
    const dolphin = beast('dolphin', [[LV_DOLPHIN, LV_COL.dolphin, '#d6ebff']], { x: 460, y: 460 }, { x: 296, y: 468 }, 0.8, -1, 2, L.beasts[0] + 150, L.beasts[1]);
    // the dolphin's ring of light on the floor, rippling
    const ring = svgEl('g', {}, front);
    front.insertBefore(ring, dolphin.wrap);
    [0, 1, 2].forEach(k => {
      const e = pin(svgEl('ellipse', { cx: 0, cy: 0, rx: 30, ry: 7, fill: k ? 'none' : '#5cc0f2', 'fill-opacity': 0.35, stroke: '#bff0ff', 'stroke-width': k ? 1.4 : 2, opacity: 0 }, ring));
      const ringEnd = L.dive + 1500;
      if (!k) keep(e.animate([{ transform: T(296, 490, 0.2), opacity: 0 }, { transform: T(296, 490, 1), opacity: 1, offset: 400 / (ringEnd - L.ring) },
        { transform: T(296, 490, 1), opacity: 1, offset: (L.dive + 820 - L.ring) / (ringEnd - L.ring) }, { transform: T(296, 490, 1.5, 0, 1.8), opacity: 1, offset: (L.dive + 950 - L.ring) / (ringEnd - L.ring) },
        { transform: T(296, 490, 0.1), opacity: 0 }], { duration: ringEnd - L.ring, delay: L.ring, easing: 'ease-in-out', fill: 'both' }));
      else keep(e.animate([{ transform: T(296, 490, 1), opacity: 0.9 }, { transform: T(296, 490, 2.2), opacity: 0 }], { duration: 1200, delay: L.ring + 400 + k * 500, iterations: 3, easing: 'ease-out' }));
    });
    // each beast answers as its medallion lights: the lion roars, the dolphin hops in its ring
    const { x: lx, y: ly } = lion.to, { x: dx, y: dy } = dolphin.to;
    keep(lion.g.animate([{ transform: T(lx, ly, 0.85, 0, 0.85) }, { transform: T(lx, ly, 0.78, 4, 0.92), offset: 0.2 }, { transform: T(lx, ly, 1.05, -8, 1.0), offset: 0.45 },
      { transform: T(lx, ly, 1.0, 5, 0.97), offset: 0.65 }, { transform: T(lx, ly, 0.85, 0, 0.85) }], { duration: 800, delay: lit('lion'), easing: 'ease-out' }));
    const roar = pin(svgEl('path', { d: 'M0 -14 Q10 0 0 14 M8 -22 Q22 0 8 22', fill: 'none', stroke: '#ffe58a', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, front));
    keep(roar.animate([{ transform: T(lx + 32, ly - 8, 0.6), opacity: 0 }, { transform: T(lx + 40, ly - 8, 1), opacity: 1, offset: 0.3 }, { transform: T(lx + 58, ly - 8, 1.5), opacity: 0 }],
      { duration: 700, delay: lit('lion') + 200, easing: 'ease-out', fill: 'both' }));
    keep(dolphin.g.animate([{ transform: T(dx, dy, -0.8, 25, 0.8) }, { transform: T(dx - 6, dy - 40, -0.8, -10, 0.8), offset: 0.45 }, { transform: T(dx - 10, dy - 30, -0.8, -40, 0.8), offset: 0.65 },
      { transform: T(dx, dy, -0.8, 25, 0.8) }], { duration: 900, delay: lit('dolphin'), easing: 'ease-in-out' }));

    // they leave on their own: the lion turns and bounds off past the left edge, the dolphin leaps once and dives
    // into its ring of light, which flares and closes behind it
    {
      const fr = [{ transform: T(lx, ly, 0.85, 0, 0.85), offset: 0 }, { transform: T(lx + 3, ly + 3, -0.85, 5, 0.74), offset: 0.16 }];
      const gone = vb.x - 90, hops = 3;
      for (let i = 1; i <= 24; i++) {
        const u = i / 24, x = lx + (gone - lx) * (u * u * 0.35 + u * 0.65), y = ly - Math.abs(Math.sin(u * Math.PI * hops)) * 30;
        fr.push({ transform: T(x, y, -0.85, -Math.cos(u * Math.PI * hops * 2) * 8, 0.85), offset: 0.16 + 0.84 * u });
      }
      keep(lion.g.animate(fr, { duration: 1500, delay: L.hold - 200, easing: 'linear', fill: 'forwards' }));
    }
    const clip = svgEl('clipPath', { id: uid + '-floor', clipPathUnits: 'userSpaceOnUse' }, defs);
    svgEl('rect', { x: vb.x - 200, y: -1000, width: vb.width + 400, height: 1000 + 492 }, clip);
    dolphin.wrap.setAttribute('clip-path', `url(#${uid}-floor)`);
    keep(dolphin.g.animate([{ transform: T(dx, dy, -0.8, 25, 0.8) }, { transform: T(dx + 4, dy + 4, -0.8, 30, 0.72), offset: 0.14 },
      { transform: T(dx - 14, dy - 70, -0.8, 5, 0.8), offset: 0.42 }, { transform: T(dx - 18, dy - 82, -0.8, -25, 0.8), offset: 0.52 },
      { transform: T(dx - 8, dy - 40, -0.8, -70, 0.8), offset: 0.7 }, { transform: T(296, 486, -0.8, -88, 0.8), offset: 0.84 },
      { transform: T(296, 540, -0.8, -90, 0.8) }], { duration: 1100, delay: L.dive, easing: 'ease-in-out', fill: 'forwards' }));
    // the splash as it goes in
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.32, drop = pin(svgEl('circle', { cx: 0, cy: 0, r: 2.6 - Math.abs(i - 3) * 0.3, fill: '#d6f1ff', opacity: 0 }, front));
      keep(drop.animate([{ transform: T(296, 488), opacity: 1 }, { transform: T(296 + Math.cos(a) * 26, 488 + Math.sin(a) * 34), opacity: 1, offset: 0.5 },
        { transform: T(296 + Math.cos(a) * 38, 494), opacity: 0 }], { duration: 650, delay: L.dive + 900, easing: 'ease-out' }));
    }

    return Promise.allSettled(anims.map(a => a.finished)).then(() => { back.remove(); front.remove(); });
  }

  // click: the habitats cross the page and the beasts wake up on the academy badge; flight: drawn as a blueprint, the
  // falcon carries the part along it and the lion and dolphin circle it (Axel's picks, 2026-12-11)
  themes.liveman = { charge: beastClick, flight: { cue: lvBlueprintCue, duration: 5200, wake: false, trail: lvCarryTrail, land: lvLanding } };
})(typeof window !== 'undefined' ? window : globalThis);
