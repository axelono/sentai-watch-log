// The Hangar robot as layered vector, front view (see docs/DESIGN.md and assets/references/hangar-growth-1-41.webp).
// SentaiRobot.render(installed, opts) returns an <svg> string.
//   installed: a number (the first N parts in install order) or an array of part numbers (1–41).
//   opts.highlight: part number to spotlight (others dim); opts.ghost: faint outline of parts still to come;
//   opts.label: accessible title.
// Every part is a <g data-part-number="N" data-part="Name"> with an id unique to that render (prefix in the svg's data-robot),
// so the install animation can find it with svg.querySelector('[data-part-number="N"]') inside the target SVG.
// opts.accent: colour of the inspection overlay (defaults to gold; the HQ passes the era accent).
// Install order follows the approved 41-part list; draw order is separate so armour always sits over the frame.
(function (root) {
  'use strict';

  const W = 400, H = 560, MID = 200;

  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255]
      .map(v => Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)));
    return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
  }
  const P = pts => 'M' + pts.map(([x, y]) => x + ' ' + y).join(' L') + ' Z';
  const R = (x, y, w, h) => P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
  const C = (cx, cy, r) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
  const mirrorPts = pts => pts.map(([x, y]) => [2 * MID - x, y]).reverse();
  // shape helpers: s(material, points, mirrored?) ; r(material, x, y, w, h, mirrored?) ; c(material, cx, cy, r, mirrored?)
  const s = (m, pts, mir) => mir ? [{ m, d: P(pts) }, { m, d: P(mirrorPts(pts)) }] : [{ m, d: P(pts) }];
  const r = (m, x, y, w, h, mir) => s(m, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], mir);
  const c = (m, cx, cy, rad, mir) => mir ? [{ m, d: C(cx, cy, rad) }, { m, d: C(2 * MID - cx, cy, rad) }] : [{ m, d: C(cx, cy, rad) }];
  const cage = (m, outer, inner, mir) => {
    const one = (o, i) => ({ m, d: P(o) + ' ' + P(i), evenodd: true });
    return mir ? [one(outer, inner), one(mirrorPts(outer), mirrorPts(inner))] : [one(outer, inner)];
  };

  // Materials share the keys' language: metal gradients and shaded enamel.
  const MATS = {
    frame: ['#f2f3ef', '#a7acae', '#5f6568'],
    steel: ['#b9bfc3', '#7c8489', '#4a5054'],
    dark: ['#4a5157', '#2c3135', '#181b1e'],
    red: [shade('#c8312e', .35), '#c8312e', shade('#c8312e', -.4)],
    cobalt: [shade('#2846b8', .35), '#2846b8', shade('#2846b8', -.45)],
    ivory: ['#fbf6e6', '#e6dcc0', '#b9ab86'],
    gold: ['#fff0a8', '#e8b33a', '#9c6a0e'],
    white: ['#ffffff', '#e4e7ea', '#a9b0b6'],
    green: ['#d7ffd9', '#4fe07a', '#1f8a42'],
    lens: ['#fff3c4', '#ffa53a', '#c0510e'],
  };

  // ---------- the 41 parts, in install order ----------
  const PARTS = [
    { n: 1, name: 'Spine', z: 10, shapes: [...r('dark', 198, 88, 4, 200), ...Array.from({ length: 12 }, (_, i) => r('frame', 191, 90 + i * 16.5, 18, 12)).flat()] },
    { n: 2, name: 'Hip frame', z: 11, shapes: [...r('frame', 150, 288, 100, 12), ...r('frame', 184, 282, 32, 26)] },
    { n: 3, name: 'Leg frame', z: 11, shapes: [...s('frame', [[164, 300], [174, 300], [170, 410], [160, 410]], true), ...s('frame', [[159, 414], [169, 414], [167, 504], [157, 504]], true), ...c('steel', 165, 412, 9, true), ...c('steel', 162, 506, 7, true)] },
    { n: 4, name: 'Foot frame', z: 11, shapes: cage('frame', [[130, 508], [190, 508], [198, 534], [122, 534]], [[138, 514], [184, 514], [189, 528], [131, 528]], true) },
    { n: 5, name: 'Chest frame', z: 11, shapes: [...cage('frame', [[146, 122], [254, 122], [262, 150], [246, 208], [154, 208], [138, 150]], [[154, 130], [246, 130], [252, 150], [238, 200], [162, 200], [148, 150]]), ...r('frame', 150, 152, 100, 5), ...r('frame', 156, 176, 88, 5)] },
    { n: 6, name: 'Shoulder joint', z: 11, shapes: [...c('steel', 128, 138, 12, true), ...r('frame', 138, 134, 14, 8, true)] },
    { n: 7, name: 'Arm frame', z: 11, shapes: [...s('frame', [[121, 148], [131, 150], [117, 228], [107, 226]], true), ...s('frame', [[107, 232], [117, 232], [119, 298], [109, 298]], true), ...c('steel', 112, 230, 8, true)] },
    { n: 8, name: 'Hand frame', z: 11, shapes: [...s('frame', [[102, 300], [126, 300], [128, 314], [100, 314]], true), ...[[101, 314, 4, 18], [108, 314, 4, 21], [115, 314, 4, 21], [122, 313, 4, 15]].flatMap(([x, y, w, h]) => r('frame', x, y, w, h, true))] },
    { n: 9, name: 'Head frame', z: 11, shapes: [...r('frame', 196, 82, 8, 20), ...cage('frame', [[184, 50], [216, 50], [218, 86], [182, 86]], [[190, 56], [210, 56], [211, 80], [189, 80]]), ...r('frame', 176, 60, 48, 6)] },
    { n: 10, name: 'Chest plating', z: 40, shapes: s('cobalt', [[172, 124], [228, 124], [236, 150], [226, 204], [174, 204], [164, 150]]) },
    { n: 11, name: 'Shoulder shells', z: 60, shapes: s('red', [[110, 118], [146, 114], [150, 126], [146, 162], [114, 166], [106, 144]], true) },
    { n: 12, name: 'Hip guards', z: 32, shapes: s('steel', [[146, 290], [178, 292], [176, 334], [150, 330], [142, 306]], true) },
    { n: 13, name: 'Thigh guards', z: 20, shapes: s('ivory', [[150, 306], [186, 306], [184, 396], [152, 396], [146, 340]], true) },
    { n: 14, name: 'Shin plates', z: 21, shapes: s('cobalt', [[146, 424], [186, 424], [188, 484], [144, 484]], true) },
    { n: 15, name: 'Boot shells', z: 24, shapes: s('red', [[132, 482], [190, 482], [198, 508], [206, 534], [118, 534], [126, 508]], true) },
    { n: 16, name: 'Forearm guards', z: 62, shapes: s('cobalt', [[94, 236], [132, 236], [136, 296], [90, 296]], true) },
    { n: 17, name: 'Helmet shell', z: 50, shapes: s('steel', [[178, 46], [222, 46], [230, 72], [224, 98], [176, 98], [170, 72]]) },
    { n: 18, name: 'Core casing', z: 30, shapes: [...s('steel', [[158, 204], [242, 204], [238, 284], [162, 284]]), ...[212, 226, 262].flatMap(y => r('dark', 170, y, 60, 6))] },
    { n: 19, name: 'Collar', z: 45, shapes: s('steel', [[168, 100], [232, 100], [240, 124], [160, 124]]) },
    { n: 20, name: 'Knee caps', z: 23, shapes: s('red', [[150, 398], [186, 398], [190, 420], [182, 432], [154, 432], [146, 420]], true) },
    { n: 21, name: 'Waist belt', z: 33, shapes: [...s('steel', [[152, 280], [248, 280], [250, 302], [150, 302]]), ...s('red', [[184, 280], [216, 280], [220, 302], [180, 302]])] },
    { n: 22, name: 'Chest vents', z: 41, shapes: [...s('dark', [[158, 150], [192, 150], [190, 178], [162, 178]], true), ...[155, 162, 169].flatMap(y => r('frame', 164, y, 24, 3, true))] },
    { n: 23, name: 'Thruster pack', z: 0, shapes: [...s('white', [[146, 118], [40, 56], [54, 100], [68, 238], [140, 198]], true), ...s('red', [[124, 122], [60, 82], [72, 152], [126, 162]], true)] },
    { n: 24, name: 'Heel jets', z: 22, shapes: [...s('steel', [[110, 498], [126, 498], [126, 532], [108, 532]], true), ...r('dark', 112, 524, 12, 8, true)] },
    { n: 25, name: 'Wrist cuffs', z: 64, shapes: r('gold', 90, 288, 46, 13, true) },
    { n: 26, name: 'Face guard', z: 52, shapes: [...s('ivory', [[184, 64], [216, 64], [214, 92], [200, 98], [186, 92]]), ...s('dark', [[188, 71], [212, 71], [210, 78], [190, 78]])] },
    { n: 27, name: 'Crown fins', z: 55, shapes: [...s('gold', [[194, 58], [148, 12], [168, 16], [200, 48], [232, 16], [252, 12], [206, 58]]), ...s('gold', [[196, 52], [200, 22], [204, 52]]), ...s('red', [[194, 44], [206, 44], [200, 56]])] },
    { n: 28, name: 'Sensors', z: 51, shapes: [...r('steel', 162, 60, 10, 22, true), ...r('green', 164, 64, 6, 6, true), ...r('green', 164, 73, 6, 6, true)] },
    { n: 29, name: 'Shoulder trim', z: 61, shapes: [...s('gold', [[110, 118], [146, 114], [148, 122], [111, 126]], true), ...s('gold', [[113, 158], [146, 154], [146, 162], [114, 166]], true)] },
    { n: 30, name: 'Chest crest', z: 43, shapes: [...s('gold', [[158, 128], [200, 170], [242, 128], [226, 128], [200, 152], [174, 128]]), ...s('red', [[200, 138], [211, 154], [200, 170], [189, 154]])] },
    { n: 31, name: 'Elbow caps', z: 63, shapes: s('steel', [[100, 220], [126, 222], [125, 240], [99, 238]], true) },
    { n: 32, name: 'Hip trim', z: 34, shapes: [...s('gold', [[144, 298], [178, 300], [177, 307], [144, 305]], true), ...s('gold', [[150, 326], [176, 329], [176, 334], [150, 330]], true)] },
    { n: 33, name: 'Shin rails', z: 25, shapes: [...r('frame', 150, 426, 6, 58, true), ...r('frame', 176, 426, 6, 58, true)] },
    { n: 34, name: 'Boot trim', z: 26, shapes: [...s('gold', [[131, 485], [191, 485], [192, 492], [130, 492]], true), ...s('gold', [[119, 524], [205, 524], [206, 534], [118, 534]], true)] },
    { n: 35, name: 'Knuckle plates', z: 65, shapes: r('steel', 100, 304, 28, 12, true) },
    { n: 36, name: 'Aerials', z: 49, shapes: [...r('frame', 175, 18, 4, 36, true), ...c('green', 177, 16, 3.5, true)] },
    { n: 37, name: 'Core lens', z: 35, shapes: [...c('gold', 200, 244, 17), ...c('lens', 200, 244, 11)] },
    { n: 38, name: 'Gauntlet stripes', z: 66, shapes: [...s('red', [[94, 250], [132, 250], [133, 258], [93, 258]], true), ...s('red', [[93, 266], [133, 266], [134, 274], [92, 274]], true)] },
    { n: 39, name: 'Chest markings', z: 42, shapes: [...s('gold', [[176, 190], [196, 190], [195, 196], [177, 196]], true), ...s('gold', [[168, 146], [176, 146], [175, 166], [170, 160]], true)] },
    { n: 40, name: 'Helmet finish', z: 53, shapes: s('cobalt', [[178, 46], [222, 46], [228, 62], [172, 62]]) },
    { n: 41, name: 'Ignition lights', z: 70, glow: true, shapes: [...s('green', [[188, 71], [212, 71], [210, 78], [190, 78]]), ...r('lens', 164, 438, 8, 34, true), ...r('lens', 152, 508, 22, 7, true), ...r('lens', 176, 210, 10, 6, true), ...c('lens', 200, 244, 6)] },
  ];

  let uid = 0;
  function render(installed, opts) {
    opts = opts || {};
    const p = 'r' + (++uid) + '-';
    const have = new Set(typeof installed === 'number'
      ? PARTS.filter(x => x.n <= installed).map(x => x.n)
      : (installed || []));
    const hl = opts.highlight;
    const defs = Object.entries(MATS).map(([k, [a, b, d]]) =>
      `<linearGradient id="${p}${k}" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${d}"/></linearGradient>`).join('')
      + `<filter id="${p}glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

    const drawShapes = (part, ghost) => part.shapes.map(sh => ghost
      ? `<path d="${sh.d}" fill="none" stroke="#9fd3c8" stroke-opacity=".28" stroke-width="1.2" stroke-dasharray="4 3"${sh.evenodd ? ' fill-rule="evenodd"' : ''}/>`
      : `<path d="${sh.d}" fill="url(#${p}${sh.m})"${sh.evenodd ? ' fill-rule="evenodd"' : ''} stroke="#15181b" stroke-width="2.2" stroke-linejoin="round"/>`).join('');

    const ordered = [...PARTS].sort((a, b) => a.z - b.z || a.n - b.n);
    const body = ordered.map(part => {
      const on = have.has(part.n);
      if (!on && !opts.ghost) return '';
      const dim = hl && on && part.n !== hl ? ' opacity=".32"' : '';
      const glow = on && part.glow ? ` filter="url(#${p}glow)"` : '';
      return `<g id="${p}part-${part.n}" data-part-number="${part.n}" data-part="${part.name}"${dim}${glow}>${drawShapes(part, !on)}</g>`;
    }).join('');

    // Inspection: the selected installed part is redrawn on top as a solid accent overlay, so armour never hides it.
    const sel = hl && have.has(hl) ? PARTS.find(x => x.n === hl) : null;
    const accent = opts.accent || '#f3c560';
    const spotlight = sel ? `<g id="${p}highlight" data-highlight="${sel.n}" filter="url(#${p}glow)">${sel.shapes.map(sh =>
      `<path d="${sh.d}"${sh.evenodd ? ' fill-rule="evenodd"' : ''} fill="${accent}" fill-opacity=".92" stroke="#fffbe6" stroke-width="2.4" stroke-linejoin="round"/>`).join('')}</g>` : '';

    // Service cradle (a Hangar prop, not a part): holds the spine until the leg frame can stand.
    const CRADLE = [...s('steel', [[150, 152], [162, 152], [162, 520], [150, 520]], true), ...r('steel', 162, 146, 30, 10, true),
      ...s('steel', [[140, 518], [260, 518], [266, 536], [134, 536]]), ...[150, 178, 206, 234].map(x => ({ m: 'gold', d: P([[x, 522], [x + 14, 522], [x + 6, 532], [x - 8, 532]]) }))];
    const cradle = opts.cradle !== false && !have.has(3)
      ? `<g id="${p}cradle" data-cradle="true"${hl ? ' opacity=".5"' : ''}>${drawShapes({ shapes: CRADLE }, false)}</g>` : '';
    const title = opts.label ? `<title>${opts.label}</title>` : '';
    return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" data-robot="${p}">${title}<defs>${defs}</defs>${cradle}${body}${spotlight}</svg>`;
  }

  root.SentaiRobot = { render, parts: PARTS.map(({ n, name }) => ({ n, name })), size: [W, H] };
})(typeof window !== 'undefined' ? window : globalThis);
