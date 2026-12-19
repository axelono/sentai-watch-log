// Vertical vector season keys, built in layers (see docs/DESIGN.md, "Key art style (current)").
// renderKey(design, state) returns an <svg> string. state: 'after' | 'before' | 'empty'.
// Layer ids for animation (prefixed per key): blade, frame, enamel, lines, emblem, marks, socket, socket-core, glint.
// Geometry lives in a 240 x 545 box: bow above y≈258, neck 256–292, shared blade below.
(function (root) {
  'use strict';

  // ---------- small geometry helpers ----------
  function poly(points) { return 'M' + points.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + ' Z'; }
  function star(cx, cy, outer, inner, n, rot) {
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 ? inner : outer, a = (rot || -Math.PI / 2) + i * Math.PI / n;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return poly(pts);
  }
  function gear(cx, cy, outer, inner, teeth) {
    const pts = [], step = Math.PI * 2 / teeth;
    for (let i = 0; i < teeth; i++) {
      const a = -Math.PI / 2 + i * step;
      pts.push([cx + Math.cos(a - step * .28) * inner, cy + Math.sin(a - step * .28) * inner]);
      pts.push([cx + Math.cos(a - step * .17) * outer, cy + Math.sin(a - step * .17) * outer]);
      pts.push([cx + Math.cos(a + step * .17) * outer, cy + Math.sin(a + step * .17) * outer]);
      pts.push([cx + Math.cos(a + step * .28) * inner, cy + Math.sin(a + step * .28) * inner]);
    }
    return poly(pts);
  }
  function circle(cx, cy, r) { return `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`; }
  function ring(cx, cy, r1, r2) { return circle(cx, cy, r1) + ' ' + circle(cx, cy, r2); }
  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255]
      .map(v => Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)));
    return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
  }

  function rotatePts(pts, cx, cy, deg) {
    const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  }
  function polar(cx, cy, n, rf) {
    return poly(Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 - Math.PI / 2, r = rf(a); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }));
  }
  function checker(c00, c10, c11, c01, cols, rows) {
    // dark squares of a checkered quad (corners: top-left, top-right, bottom-right, bottom-left)
    const at = (u, v) => [0, 1].map(k => (1 - v) * ((1 - u) * c00[k] + u * c10[k]) + v * ((1 - u) * c01[k] + u * c11[k]));
    const out = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if ((r + c) % 2 === 0)
      out.push(poly([at(c / cols, r / rows), at((c + 1) / cols, r / rows), at((c + 1) / cols, (r + 1) / rows), at(c / cols, (r + 1) / rows)]));
    return out.join(' ');
  }

  // Changeman's Earth crest: a crack that splits from a centre point into jagged arms reaching the rim (angles in
  // degrees, 0 = right), each arm tapering from about 7 px wide at the heart to a point at the rim.
  function crack(cx, cy, angles, r) {
    return angles.map((deg, k) => {
      const a = deg * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
      const jag = [0, 4, -3.5, 3, 0], left = [], right = [];
      for (let i = 0; i <= 4; i++) {
        const t = i / 4, d = 8 + t * (r - 8), j = (k % 2 ? -1 : 1) * jag[i], w = 3.2 * (1 - t) + 0.5;
        const x = cx + ux * d + nx * j, y = cy + uy * d + ny * j;
        left.push([x + nx * w, y + ny * w]); right.push([x - nx * w, y - ny * w]);
      }
      return poly([[cx + nx * 4, cy + ny * 4], ...left, ...right.reverse(), [cx - nx * 4, cy - ny * 4]]);
    }).join(' ');
  }
  // a shard of light breaking out past the rim at that angle: a thin diamond, its long point outward
  function shard(cx, cy, deg, r) {
    const a = deg * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
    const at = (d, w) => [cx + ux * d + nx * w, cy + uy * d + ny * w];
    return poly([at(r - 8, 0), at(r + 2, 6.5), at(r + 24, 0), at(r + 2, -6.5)]);
  }

  function ellipsePath(cx, cy, rx, ry, rot) {
    return poly(rotatePts(Array.from({ length: 20 }, (_, i) => { const a = i / 20 * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; }), cx, cy, rot || 0));
  }
  function footprint(x, y, s, rot) {
    // three-toed dinosaur track: an oval pad and three plump toes, pointing up before rotation
    const parts = [ellipsePath(x, y + 0.18 * s, 0.34 * s, 0.3 * s)];
    for (const deg of [-38, 0, 38]) {
      const a = (deg - 90) * Math.PI / 180, d = 0.55 * s;
      parts.push(ellipsePath(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.16 * s, 0.36 * s, deg));
    }
    return parts.map(q => rot ? poly(rotatePts(q.slice(1, -2).split(' L').map(v => v.split(' ').map(Number)), x, y, rot)) : q).join(' ');
  }
  // symmetric outline from its right half, listed from the top centre down to the bottom tip
  function sym(right) { return poly(right.concat(right.slice(1, -1).reverse().map(([x, y]) => [240 - x, y]))); }
  function brushCut(x, y) { return `M${x} ${y} Q${x + 16} ${y - 7} ${x + 34} ${y - 3} L${x + 31} ${y + 4} Q${x + 16} ${y + 1} ${x + 2} ${y + 6} Z`; }

  // ---------- shared parts ----------
  const NECK = 'M92 254 H148 V292 H92 Z';
  const TAB = 'M100 184 H140 V262 H100 Z'; // mounting tab: joins any bow to the shared collar
  const BLADE = 'M96 290 H158 V512 L140 536 H114 V516 H98 V500 H114 V478 H90 V462 H114 V440 H98 V424 H114 V402 H90 V386 H114 V364 H98 V348 H114 V326 H96 Z';
  const ENAMEL_SCALE = 0.86;

  // ---------- season designs (approved motifs and palettes, PR #13) ----------
  const designs = {
    denziman: {
      base: '#376EA7', accent: '#FFCB57', marks: 5,
      frame: 'M64 10 H176 L230 64 V196 L176 250 H64 L10 196 V64 Z',
      emblem: 'M140 40 L82 122 L114 122 L92 176 L164 96 L130 96 L158 40 Z',
      lines: ['M44 70 H60 L72 82 V118', 'M46 140 H66 L78 152', 'M196 64 V96 L184 108', 'M200 128 V160 L188 172', 'M58 100 H70', 'M170 40 V60'],
      pads: [[44, 70], [46, 140], [196, 64], [200, 128], [58, 100], [170, 40]],
    },
    sunvulcan: {
      base: '#AF5033', accent: '#FFD04F', marks: 3,
      frame: 'M112 14 Q120 6 128 14 L232 236 Q236 252 220 252 H20 Q4 252 8 236 Z',
      emblem: circle(120, 146, 28),
      lines: Array.from({ length: 12 }, (_, i) => {
        const a = i * Math.PI / 6, r1 = 35, r2 = i % 2 ? 46 : 54;
        return `M${(120 + Math.cos(a) * r1).toFixed(1)} ${(146 + Math.sin(a) * r1).toFixed(1)} L${(120 + Math.cos(a) * r2).toFixed(1)} ${(146 + Math.sin(a) * r2).toFixed(1)}`;
      }),
      marksY: 208, socketY: 230,
    },
    'goggle-v': {
      base: '#963D60', accent: '#8FE2E0', marks: 5,
      frame: 'M12 58 Q120 18 228 58 V150 Q228 196 184 206 L150 210 Q134 234 120 252 Q106 234 90 210 L56 206 Q12 196 12 150 Z',
      emblem: 'M50 70 L120 130 L190 70 L160 70 L120 104 L80 70 Z',
      lines: ['M34 112 H86', 'M34 126 H76', 'M154 112 H206', 'M164 126 H206', 'M40 160 Q120 140 200 160'],
      marksY: 180, socketY: 214,
    },
    dynaman: {
      base: '#AD3734', accent: '#FFA651', marks: 5,
      frame: star(120, 132, 118, 84, 12),
      emblem: circle(120, 116, 10),
      orbits: [0, 60, 120],
      lines: [],
      marksY: 186, socketY: 216,
    },
    bioman: {
      base: '#267768', accent: '#D0EF72', marks: 5,
      frame: 'M60 18 Q120 0 180 18 Q232 40 226 104 Q222 128 230 150 Q236 206 180 236 Q120 258 60 236 Q4 206 10 150 Q18 128 14 104 Q8 40 60 18 Z',
      emblem: (function () {
        const a = [], b = [];
        for (let x = 46; x <= 194; x += 4) {
          const t = (x - 46) / 148 * Math.PI * 3;
          a.push([x, 112 + Math.sin(t) * 22]);
          b.push([x, 112 - Math.sin(t) * 22]);
        }
        const strand = pts => 'M' + pts.map(p => p[0] + ' ' + p[1].toFixed(1)).join(' L');
        return { strands: [strand(a), strand(b)] };
      })(),
      lines: Array.from({ length: 9 }, (_, i) => {
        const x = 54 + i * 16.5, t = (x - 46) / 148 * Math.PI * 3, h = Math.abs(Math.sin(t) * 22);
        return `M${x.toFixed(1)} ${(112 - h + 3).toFixed(1)} V${(112 + h - 3).toFixed(1)}`;
      }),
      marksY: 180, socketY: 214,
    },
    changeman: {
      // Earth crest (Axel, 2026-12-11, rebuild "the Earth answers"): in the team's first battle the Earth itself
      // trembles and gives them their power, so the bow is a globe split by a glowing crack, its five arms breaking
      // out past the rim as shards of light in the members' colours (red, black, blue, white, pink).
      base: '#284F80', accent: '#F18D70', marks: 5,
      frame: 'M14 22 Q120 2 226 22 V140 Q226 212 120 256 Q14 212 14 140 Z',
      parts: [
        // the globe: blue ocean and green land, so it reads as the Earth at rack size
        [circle(120, 104, 54), '#2f7fd0'],
        ['M84 66 Q100 58 112 68 Q120 80 108 90 Q116 104 106 118 Q98 130 92 144 Q78 130 74 110 Q70 88 84 66 Z', '#46a861'],
        ['M138 62 Q156 58 168 74 Q174 92 162 100 Q152 104 154 120 Q148 134 136 124 Q128 108 136 94 Q128 78 138 62 Z', '#46a861'],
        // the crack, glowing hot from inside in the second enamel, with a white light at its heart
        [crack(120, 104, [-95, -30, 35, 145, 210], 52), 0.18],
        [star(120, 104, 13, 5, 4), 'ivory'],
        // the five shards of light breaking out past the rim
        ...[[-95, '#ff3b2f'], [-30, '#4b4f5a'], [35, '#2f86ff'], [145, '#f4f6ff'], [210, '#ff5fa8']].map(([deg, c]) => [shard(120, 104, deg, 54), c]),
      ],
      // tremor rings either side: the Earth shaking as it answers
      lines: ['M44 70 Q34 104 44 138', 'M30 80 Q24 104 30 128', 'M196 70 Q206 104 196 138', 'M210 80 Q216 104 210 128'],
      marksY: 192, socketY: 224,
    },
    flashman: {
      // Supernova (Axel, 2026-12-11): an eight-point burst for the title, in a ring carrying five small stars in the
      // team colours, one for each member's home star in the Flash star system.
      base: '#554693', accent: '#FFE08A', marks: 5,
      frame: 'M120 6 Q126 6 130 12 L230 122 Q236 130 230 138 L130 248 Q120 258 110 248 L10 138 Q4 130 10 122 L110 12 Q114 6 120 6 Z',
      parts: [
        [circle(120, 106, 58), 'w4'],
        [star(120, 106, 48, 15, 8), 0],
        [star(120, 106, 27, 11, 8), -0.3],
        [circle(120, 106, 9), 'ivory'],
        ...['#ff3b2f', '#2fbf5a', '#2f86ff', '#ffd23a', '#ff5fa8'].map((c, i) => {
          const a = (-90 + i * 72) * Math.PI / 180;
          return [star(120 + Math.cos(a) * 58, 106 + Math.sin(a) * 58, 10, 4.2, 5), c];
        }),
      ],
      lines: ['M120 26 V36', 'M60 168 L70 160', 'M180 168 L170 160'],
      marksY: 178, socketY: 206,
    },
    maskman: {
      base: '#A84766', accent: '#FFC885', marks: 5,
      frame: 'M120 6 Q148 44 150 84 Q176 46 218 36 Q216 92 192 126 Q234 120 236 148 Q206 226 120 252 Q34 226 4 148 Q6 120 48 126 Q24 92 22 36 Q64 46 90 84 Q92 44 120 6 Z',
      emblem: 'M120 64 Q142 108 120 156 Q98 108 120 64 Z M120 156 Q84 140 72 96 Q104 108 120 156 Z M120 156 Q156 140 168 96 Q136 108 120 156 Z',
      lines: ['M120 156 Q70 160 46 134', 'M120 156 Q170 160 194 134'],
      marksY: 186, socketY: 220,
    },
    liveman: {
      // Academy badge (Axel, 2026-12-11): the three are graduates of a science academy, so the bow is a school crest,
      // a laurel round a roundel split three ways, one medallion per member's beast (falcon red, lion yellow,
      // dolphin blue), above a scroll ribbon.
      base: '#246576', accent: '#F3BC60', marks: 3,
      frame: 'M14 34 Q66 34 92 12 Q120 28 148 12 Q174 34 226 34 V132 Q226 206 120 256 Q14 206 14 132 Z',
      parts: (function () {
        const cx = 120, cy = 98, at = (deg, r) => [cx + Math.cos(deg * Math.PI / 180) * r, cy + Math.sin(deg * Math.PI / 180) * r];
        const parts = [];
        // laurel: a stem either side with leaves along it, outside the roundel
        for (const side of [1, -1]) {
          const stem = [], leaves = [];
          for (let deg = 120; deg <= 208; deg += 4) { const [x, y] = at(deg, 77); stem.push([side > 0 ? x : 240 - x, y]); }
          for (let deg = 124; deg <= 202; deg += 13) {
            for (const off of [-1, 1]) {
              const [x, y] = at(deg + 3, 77 + off * 6.5), tilt = deg - 90 + off * 28;
              leaves.push(side > 0 ? ellipsePath(x, y, 7, 3.4, tilt) : ellipsePath(240 - x, y, 7, 3.4, 180 - tilt));
            }
          }
          parts.push(['M' + stem.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' L'), 'w2']);
          parts.push([leaves.join(' '), -0.12]);
        }
        // the roundel, split three ways
        parts.push([circle(cx, cy, 60), 'w4']);
        parts.push([[90, 210, 330].map(d => { const [a, b] = at(d, 12), [c, e] = at(d, 56); return `M${a.toFixed(1)} ${b.toFixed(1)} L${c.toFixed(1)} ${e.toFixed(1)}`; }).join(' '), 'line']);
        // three medallions, one per member, in their colours once the season is complete, each with its beast in ivory
        const move = (d, dx, dy) => { let i = 0; return d.replace(/-?\d+(\.\d+)?/g, v => (Number(v) + (i++ % 2 ? dy : dx)).toFixed(1)); };
        const beasts = [
          [-90, '#ff3b2f', // falcon, wings spread, seen from the front
            'M0 -10 Q4 -10 4 -6 L5 -3 L17 -8 L15 -3 L18 -2 L13 2 L15 4 L6 4 L4 12 L0 9 L-4 12 L-6 4 L-15 4 L-13 2 L-18 -2 L-15 -3 L-17 -8 L-5 -3 L-4 -6 Q-4 -10 0 -10 Z'],
          [150, '#ffd23a', null], // lion, drawn below as a mane and a face
          [30, '#2f86ff', // dolphin leaping
            'M-15 10 L-11 6 Q-11 -6 2 -10 Q9 -12 13 -8 L18 -8 L14 -5 Q15 0 12 3 Q6 -4 -2 -2 L3 3 L-5 1 Q-8 4 -8 9 L-10 7 Z'],
        ];
        for (const [deg, colour, beast] of beasts) {
          const [x, y] = at(deg, 31);
          parts.push([circle(x, y, 21), colour]);
          if (beast) parts.push([move(beast, x, y), 'ivory']);
          else {
            // a soft scalloped mane (a spiky one read as a sun), round ears, and a face with eyes and a muzzle
            parts.push([polar(x, y, 60, a => 14.5 + 1.8 * Math.cos(10 * a)), 'ivory']);
            parts.push([circle(x - 7, y - 7, 3.6) + ' ' + circle(x + 7, y - 7, 3.6), colour]);
            parts.push([`M${x} ${y - 8} Q${x + 9} ${y - 8} ${x + 9} ${y + 1} Q${x + 8} ${y + 9} ${x} ${y + 10} Q${x - 8} ${y + 9} ${x - 9} ${y + 1} Q${x - 9} ${y - 8} ${x} ${y - 8} Z`, colour]);
            parts.push([circle(x - 3.6, y - 1, 1.5) + ' ' + circle(x + 3.6, y - 1, 1.5), -0.75]);
            parts.push([`M${x - 2.5} ${y + 3} L${x + 2.5} ${y + 3} L${x} ${y + 5.5} Z`, -0.75]);
          }
        }
        parts.push([circle(cx, cy, 7), 'ivory']);
        // the scroll ribbon across the foot of the crest
        parts.push(['M56 158 L74 162 Q120 172 166 162 L184 158 L177 169 L184 180 L166 176 Q120 186 74 176 L56 180 L63 169 Z', 0]);
        parts.push(['M74 162 L74 176 M166 162 L166 176 M90 172 Q120 178 150 172', 'line']);
        return parts;
      })(),
      lines: ['M36 50 Q60 48 78 36', 'M204 50 Q180 48 162 36'],
      marksY: 198, socketY: 228,
    },
    turboranger: {
      base: '#394F62', accent: '#FA785A', marks: 5,
      frame: gear(120, 132, 120, 98, 11),
      emblem: 'wheel',
      lines: [],
      marksY: 186, socketY: 216,
    },
    fiveman: {
      base: '#476A99', accent: '#F3CA72', marks: 5,
      frame: 'M16 26 Q120 6 224 26 Q230 28 230 36 V214 Q230 222 222 222 Q120 206 18 222 Q10 222 10 214 V36 Q10 28 16 26 Z',
      emblem: 'M56 84 Q88 72 118 86 V156 Q88 142 56 154 Z M184 84 Q152 72 122 86 V156 Q152 142 184 154 Z',
      lines: ['M66 100 Q90 92 110 102', 'M66 114 Q90 106 110 116', 'M66 128 Q90 120 110 130', 'M130 102 Q150 92 174 100', 'M130 116 Q150 106 174 114', 'M130 130 Q150 120 174 128'],
      marksY: 180, socketY: 206,
    },
    jetman: {
      base: '#973E45', accent: '#8ED8F2', marks: 5,
      frame: 'M120 18 L234 56 L204 72 L180 170 Q154 222 120 256 Q86 222 60 170 L36 72 L6 56 Z',
      emblem: 'M120 66 L134 106 L196 116 L136 126 L128 160 L120 148 L112 160 L104 126 L44 116 L106 106 Z',
      lines: ['M60 96 L100 102', 'M180 96 L140 102', 'M70 140 L104 132', 'M170 140 L136 132'],
      marksY: 184, socketY: 218,
    },


    // ---------- 1992–1994: the original hybrid keys (approved; illustrated reference PR #23) ----------
    // Their member marks are part of the motif (tracks, silver stars, brush cuts) and each socket has its own shape.
    zyuranger: {
      base: '#AF4937', accent: '#68B583', marks: 5,
      frame: polar(120, 124, 180, a => { let r = 112; for (const c of [-2.0, -1.45, -1.05]) { const d = a - c; r -= 7 * Math.exp(-(d * d) / 0.004); } return r; }),
      parts: [0, 1, 2].map(k => [`M${56 + 12 * k} ${156 + 2 * k} Q${84 + 10 * k} ${66 + 26 * k} ${196 - 4 * k} ${58 + 30 * k} Q${96 + 10 * k} ${86 + 26 * k} ${68 + 12 * k} ${160 + 2 * k} Z`, 0]),
      markShapes: { fill: 'ivory', paths: [footprint(96, 52, 21, -10), footprint(60, 94, 21, -20), footprint(52, 144, 21, -25), footprint(88, 190, 21, -15), footprint(194, 128, 21, 15)] },
      socket: { kind: 'foot', x: 162, y: 176, s: 30 },
      lines: [],
    },
    dairanger: {
      base: '#277C70', accent: '#F5C25A', marks: 5,
      frame: star(120, 134, 122, 60, 5),
      parts: [
        [(function () { const pts = []; for (let i = 0; i <= 40; i++) { const a = (-150 + i * 8) * Math.PI / 180, r = 46 - i * 0.18; pts.push([120 + Math.cos(a) * r, 134 + Math.sin(a) * r]); } return 'M' + pts.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' L'); })(), 'w12'],
        ['M84 112 L86 96 L94 102 L98 84 L104 98 Q116 94 126 102 L142 102 L132 110 L140 118 L122 118 Q110 124 96 120 L88 124 Z', 0],
        ['M86 96 L94 102 L88 105 Z M98 84 L104 98 L98 100 Z', -0.32],
        ['M126 112 L132 116 L134 110 Z', 'ivory'],
        ['M150 176 L176 178 L162 186 L178 196 L150 190 Z', 0],
      ],
      eye: [110, 106],
      markShapes: { fill: 'silver', paths: [0, 1, 2, 3, 4].map(i => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return star(120 + Math.cos(a) * 88, 134 + Math.sin(a) * 88, 11, 4.6, 5); }) },
      socket: { kind: 'gem', x: 120, y: 134, r: 20 },
      lines: [],
    },
    kakuranger: {
      base: '#624C79', accent: '#69BAFF', marks: 5,
      frame: 'M24 16 H184 L224 56 V224 Q224 236 212 236 H28 Q16 236 16 224 V28 Q16 16 24 16 Z',
      foldCorner: 'M184 16 V56 H224 Z',
      parts: [
        [star(120, 124, 76, 22, 4), 0],
        [poly([[120, 124], [120, 48], [135.6, 108.4]]) + ' ' + poly([[120, 124], [196, 124], [135.6, 139.6]]) + ' ' + poly([[120, 124], [120, 200], [104.4, 139.6]]) + ' ' + poly([[120, 124], [44, 124], [104.4, 108.4]]), -0.25],
      ],
      markShapes: { fill: 'ivory', paths: [52, 82, 112, 142, 172].map(y => brushCut(28, y)) },
      socket: { kind: 'square', x: 120, y: 124, r: 17 },
      lines: [],
    },
    // ---------- 1995–2007 (approved PR #21) ----------
    ohranger: {
      base: '#325697', accent: '#EEB747', marks: 5,
      frame: 'M112 12 Q120 4 128 12 L234 228 L222 250 H18 L6 228 Z',
      parts: [
        ['M120 92 L140 112 H100 Z', 0], ['M96 118 H144 L152 132 H88 Z', 0],
        ['M84 138 H156 L164 152 H76 Z', 0], ['M72 158 H168 L176 172 H64 Z', 0],
        ['M120 92 L140 112 H120 Z M120 118 H144 L152 132 H120 Z M120 138 H156 L164 152 H120 Z M120 158 H168 L176 172 H120 Z', -0.25],
      ],
      lines: ['M120 80 V58', 'M104 84 L92 66', 'M136 84 L148 66', 'M92 94 L74 84', 'M148 94 L166 84'],
      marksY: 198, socketY: 228,
    },
    carranger: {
      base: '#AC3837', accent: '#66D8CE', marks: 5,
      frame: 'M30 40 Q120 20 210 40 Q234 44 234 70 V96 L222 104 L234 112 V170 Q234 200 200 208 L150 214 Q132 236 120 252 Q108 236 90 214 L40 208 Q6 200 6 170 V112 L18 104 L6 96 V70 Q6 44 30 40 Z',
      parts: [
        ['M70 156 L98 74', 'w6'],
        ['M96 76 Q122 64 146 78 Q168 90 192 78 L178 136 Q156 148 132 134 Q110 122 82 134 Z', 0],
        [checker([96, 76], [192, 78], [178, 136], [82, 134], 5, 3), -0.55],
      ],
      lines: ['M28 160 H66', 'M28 174 H56', 'M212 160 H174', 'M212 174 H184'],
      marksY: 186, socketY: 220,
    },
    megaranger: {
      base: '#484A87', accent: '#63E5AB', marks: 5,
      frame: poly([[88, 8], [152, 8], [152, 24], [184, 24], [184, 40], [216, 40], [216, 72], [232, 72], [232, 168], [216, 168], [216, 200], [184, 200], [184, 216], [152, 216], [152, 244], [88, 244], [88, 216], [56, 216], [56, 200], [24, 200], [24, 168], [8, 168], [8, 72], [24, 72], [24, 40], [56, 40], [56, 24], [88, 24]]),
      parts: [
        ['M94 58 V152 L116 132 L130 164 L148 156 L134 126 L162 126 Z', 0],
        ['M58 70 h10 v10 h-10 Z M46 92 h10 v10 h-10 Z M172 64 h10 v10 h-10 Z M184 100 h10 v10 h-10 Z M170 148 h10 v10 h-10 Z M60 140 h10 v10 h-10 Z', -0.2],
      ],
      lines: ['M64 172 H92', 'M148 172 H176'],
      marksY: 192, socketY: 224,
    },
    gingaman: {
      base: '#286A4E', accent: '#EDBC74', marks: 5,
      frame: 'M120 6 Q140 30 150 40 L176 30 L176 58 L208 56 L196 84 L230 96 L204 118 L224 140 L194 150 Q196 180 170 196 L150 204 Q134 228 120 254 Q106 228 90 204 L70 196 Q44 180 46 150 L16 140 L36 118 L10 96 L44 84 L32 56 L64 58 L64 30 L90 40 Q100 30 120 6 Z',
      parts: [
        ['M114 168 Q100 140 84 120 Q70 100 74 76 M88 126 Q70 122 58 106 M80 104 Q66 96 64 80 M76 90 L90 70', 'w8'],
        ['M126 168 Q140 140 156 120 Q170 100 166 76 M152 126 Q170 122 182 106 M160 104 Q174 96 176 80 M164 90 L150 70', 'w8'],
        ['M120 60 Q140 88 120 124 Q100 88 120 60 Z', 0.25],
        ['M120 66 V118', 'line'],
      ],
      lines: [],
      marksY: 186, socketY: 218,
    },
    gogofive: {
      base: '#BB532E', accent: '#95E3EF', marks: 5,
      frame: 'M70 30 Q72 16 86 16 H154 Q168 16 170 30 L176 44 H206 Q226 44 228 64 V172 Q228 204 196 208 L150 212 Q132 234 120 252 Q108 234 90 212 L44 208 Q12 204 12 172 V64 Q14 44 34 44 H64 Z',
      parts: [
        ['M86 132 V108 Q86 72 120 72 Q154 72 154 108 V132 Z', 0],
        ['M74 132 H166 V150 H74 Z', -0.4],
        ['M102 84 Q96 100 98 126', 'line'],
      ],
      lines: ['M120 44 V58', 'M84 54 L92 66', 'M156 54 L148 66', 'M60 80 L74 86', 'M180 80 L166 86', 'M28 104 H60', 'M28 118 H60', 'M180 104 H212', 'M180 118 H212'],
      marksY: 180, socketY: 212,
    },
    timeranger: {
      base: '#256576', accent: '#A7E571', marks: 5,
      frame: 'M24 14 H216 Q226 14 224 26 Q206 70 206 120 Q206 170 224 214 Q226 226 214 230 L150 232 Q134 244 120 256 Q106 244 90 232 L26 230 Q14 226 16 214 Q34 170 34 120 Q34 70 16 26 Q14 14 24 14 Z',
      parts: [
        ['M76 50 H164 V64 H76 Z M76 158 H164 V172 H76 Z', -0.4],
        ['M86 64 H154 L124 110 H116 Z', 0],
        ['M116 112 H124 L154 158 H86 Z', 0],
        ['M120 110 V140', 'line'],
      ],
      lines: ['M44 96 H70', 'M44 110 H64', 'M196 96 H170', 'M196 110 H176'],
      marksY: 192, socketY: 220,
    },
    gaoranger: {
      base: '#A54437', accent: '#EDC655', marks: 5,
      frame: star(120, 124, 118, 96, 18),
      parts: [
        ['M82 76 L72 50 L100 64 Z M158 76 L168 50 L140 64 Z', -0.32],
        ['M120 62 Q162 62 168 100 Q172 134 150 156 Q136 172 120 174 Q104 172 90 156 Q68 134 72 100 Q78 62 120 62 Z', 0],
        ['M100 128 Q120 118 140 128 Q146 152 120 162 Q94 152 100 128 Z', 0.4],
        ['M110 122 H130 L120 136 Z', -0.7],
        ['M88 96 L110 104 M152 96 L130 104 M120 136 V146 M110 150 Q120 156 130 150', 'line'],
      ],
      eyes: [[104, 110], [136, 110]],
      lines: [],
      marksY: 186, socketY: 210,
    },
    hurricaneger: {
      base: '#27696A', accent: '#FFAD58', marks: 3,
      frame: polar(120, 124, 160, a => { const f = ((a + Math.PI / 2) / (Math.PI / 2)) % 1; return 84 + 36 * Math.pow(f, 1.4); }),
      parts: [0, 90, 180, 270].map(r => [poly(rotatePts([[120, 124], [132, 100], [154, 88], [178, 92], [152, 106], [136, 130]], 120, 124, r)), 0])
        .concat([[circle(120, 124, 11), -0.35]]),
      lines: [],
      marksY: 190, socketY: 216,
    },
    abaranger: {
      base: '#88523F', accent: '#88D992', marks: 3,
      frame: star(120, 126, 118, 100, 14),
      parts: [
        ['M150 150 Q190 130 186 92 Q176 62 146 64 Q162 84 160 96 Q170 120 150 150 Z', 0.3],
        ['M150 150 Q170 120 160 96 Q148 74 118 82 Q96 88 84 106 L68 116 Q74 126 88 126 Q96 146 120 154 Q138 158 150 150 Z', 0],
        ['M110 84 L92 52 L122 80 Z M136 78 L132 44 L148 74 Z M80 110 L62 98 L78 116 Z', 'ivory'],
        ['M88 126 Q100 132 112 128', 'line'],
      ],
      eye: [116, 102],
      lines: [],
      marksY: 188, socketY: 216,
    },
    dekaranger: {
      base: '#1F5FB0', accent: '#FF865A', marks: 5,
      frame: 'M10 34 L50 22 Q120 4 190 22 L230 34 L214 140 Q204 206 120 254 Q36 206 26 140 Z',
      parts: [
        [star(120, 116, 48, 20, 5), 0],
        [poly([[120, 116], [120, 68], [131.8, 99.8]]) + ' ' + poly([[120, 116], [165.6, 101.2], [139.1, 122.2]]) + ' ' + poly([[120, 116], [148.2, 154.8], [120, 136]]) + ' ' + poly([[120, 116], [91.8, 154.8], [100.9, 122.2]]) + ' ' + poly([[120, 116], [74.4, 101.2], [108.2, 99.8]]), -0.22],
      ],
      lines: ['M58 46 H182', 'M72 58 H168', 'M66 152 Q56 124 70 94', 'M174 152 Q184 124 170 94', 'M62 132 L52 126', 'M62 114 L52 108', 'M178 132 L188 126', 'M178 114 L188 108'],
      marksY: 186, socketY: 220,
    },
    magiranger: {
      base: '#A3316F', accent: '#F1BF68', marks: 5,
      frame: star(120, 128, 118, 82, 8),
      parts: [
        ['M120 58 Q150 92 142 120 Q160 112 158 92 Q182 124 160 152 Q142 168 120 168 Q98 168 80 152 Q58 124 82 92 Q80 112 98 120 Q90 92 120 58 Z', 0],
        ['M120 100 Q136 122 130 142 Q126 156 120 158 Q114 156 110 142 Q104 122 120 100 Z', 0.4],
      ],
      lines: [],
      marksY: 186, socketY: 216,
    },
    boukenger: {
      base: '#9B5131', accent: '#75D7D3', marks: 5,
      frame: polar(120, 128, 200, a => { let b = 0; for (const c of [-Math.PI / 2, 0, Math.PI / 2, Math.PI]) { const d = Math.atan2(Math.sin(a - c), Math.cos(a - c)); b += Math.exp(-(d * d) / 0.012); } return 104 + 14 * b; }),
      parts: [
        [poly(rotatePts([[120, 70], [132, 124], [108, 124]], 120, 124, 38)), 0],
        [poly(rotatePts([[108, 124], [132, 124], [120, 178]], 120, 124, 38)), -0.45],
        [circle(120, 124, 8), -0.3],
      ],
      lines: [circle(120, 124, 62), 'M120 58 V68', 'M120 180 V190', 'M54 124 H64', 'M176 124 H186', 'M74 78 L80 84', 'M166 78 L160 84', 'M74 170 L80 164', 'M166 170 L160 164'],
      marksY: 200, socketY: 226,
    },
    gekiranger: {
      base: '#AD4735', accent: '#FFC559', marks: 3,
      frame: 'M16 18 L60 44 Q120 30 180 44 L224 18 L228 120 Q220 196 120 254 Q20 196 12 120 Z',
      parts: [0, 1, 2].map(i => [`M${52 + 26 * i} ${168 + 4 * i} Q${84 + 26 * i} ${118 + 4 * i} ${150 + 26 * i} ${64 + 4 * i} Q${112 + 26 * i} ${128 + 4 * i} ${72 + 26 * i} ${176 + 4 * i} Z`, 0])
        .concat([[[0, 1, 2].map(i => `M${70 + 26 * i} ${164 + 4 * i} Q${100 + 26 * i} ${122 + 4 * i} ${142 + 26 * i} ${78 + 4 * i}`).join(' '), 'line']]),
      lines: [],
      marksY: 196, socketY: 222,
    },
    'go-onger': {
      base: '#1F4E9A', accent: '#F2A33A', marks: 3,
      frame: sym([[120, 8], [164, 8], [176, 32], [212, 44], [230, 94], [226, 150], [206, 196], [154, 212], [132, 236], [120, 252]]),
      parts: [
        ['M90 64 Q90 50 104 50 H136 Q150 50 150 64 V96 H90 Z', 0],
        ['M110 96 H130 L126 132 H114 Z', -0.15],
        [ring(120, 148, 20, 9), 0],
        ['M90 66 H150 M90 78 H150', 'line'],
      ],
      lines: ['M32 86 H80', 'M28 102 H80', 'M32 118 H80', 'M208 86 H160', 'M212 102 H160', 'M208 118 H160'],
      marksY: 188, socketY: 218,
    },
    shinkenger: {
      base: '#B5272D', accent: '#F0C24B', marks: 5,
      frame: polar(120, 120, 200, a => 100 + 13 * Math.cos(5 * (a + Math.PI / 2))),
      parts: [
        ['M50 160 Q64 82 150 50 Q184 40 192 62 Q130 78 98 152 Q88 174 70 174 Q52 172 50 160 Z', 0],
        ['M96 156 Q140 108 198 104 Q184 128 116 160 Z', -0.22],
        ['M168 52 Q180 50 186 58', 'line'],
      ],
      lines: [],
      marksY: 186, socketY: 216,
    },
    goseiger: {
      base: '#3BA7CF', accent: '#F3D27A', marks: 5,
      frame: sym([[120, 8], [198, 8], [222, 32], [226, 150], [212, 196], [152, 212], [132, 236], [120, 252]]),
      parts: [
        ['M126 150 Q130 96 186 62 Q180 86 170 98 Q190 90 198 82 Q186 112 166 120 Q182 118 190 116 Q172 142 140 150 Z', 0],
        ['M114 150 Q110 96 54 62 Q60 86 70 98 Q50 90 42 82 Q54 112 74 120 Q58 118 50 116 Q68 142 100 150 Z', 0],
        ['M132 140 Q150 112 180 76 M138 144 Q160 128 180 120 M108 140 Q90 112 60 76 M102 144 Q80 128 60 120', 'line'],
      ],
      lines: ['M30 32 V140', 'M210 32 V140'],
      marksY: 184, socketY: 214,
    },
    gokaiger: {
      base: '#1E3570', accent: '#E9B949', marks: 5,
      frame: 'M8 86 Q40 94 60 70 Q84 20 120 20 Q156 20 180 70 Q200 94 232 86 Q222 122 196 130 L206 180 Q200 204 150 212 Q132 236 120 252 Q108 236 90 212 Q40 204 34 180 L44 130 Q18 122 8 86 Z',
      parts: [
        [ring(120, 50, 10, 5), 0],
        ['M116 60 H124 V140 H116 Z', 0],
        ['M98 70 H142 V78 H98 Z', -0.15],
        ['M84 110 Q90 140 120 146 Q150 140 156 110 L166 116 L162 96 L146 106 L152 110 Q146 130 120 136 Q94 130 88 110 L94 106 L78 96 L74 116 Z', 0],
      ],
      lines: ['M44 130 Q120 150 196 130'],
      marksY: 180, socketY: 212,
    },
    'go-busters': {
      base: '#3A4146', accent: '#9BE15D', marks: 3,
      frame: 'M40 40 H92 L100 24 H140 L148 40 H200 Q226 40 226 66 V170 Q226 198 196 204 L150 212 Q132 236 120 252 Q108 236 90 212 L44 204 Q14 198 14 170 V66 Q14 40 40 40 Z',
      parts: [
        [ring(120, 116, 34, 26), 0],
        [circle(120, 116, 8), 0],
        ['M72 66 H94 V72 H78 V88 H72 Z M168 66 H146 V72 H162 V88 H168 Z M72 166 H94 V160 H78 V144 H72 Z M168 166 H146 V160 H162 V144 H168 Z', -0.2],
        ['M120 72 V94 M120 138 V160 M76 116 H98 M142 116 H164', 'w4'],
      ],
      lines: ['M100 32 H140'],
      marksY: 186, socketY: 216,
    },
    kyoryuger: {
      base: '#E0A823', accent: '#D9433A', marks: 5,
      frame: polar(120, 124, 160, a => { const k = (((a + Math.PI / 2) / (2 * Math.PI)) * 16 % 1 + 1) % 1; return 90 + 28 * (1 - k); }),
      parts: [
        ['M62 104 Q76 70 120 64 Q152 62 178 74 L186 92 L172 90 L166 100 L158 92 L150 102 L142 94 L134 104 L126 96 L118 106 Q88 108 70 120 Z', 0],
        ['M78 132 Q108 122 132 124 L140 134 L148 126 L156 136 L164 128 L172 142 Q142 160 96 154 Z', -0.18],
      ],
      eye: [108, 80],
      lines: [],
      marksY: 188, socketY: 218,
    },
    toqger: {
      base: '#1F7A44', accent: '#F4D35E', marks: 5,
      frame: 'M120 8 Q228 10 228 118 V178 Q226 206 190 210 L150 214 Q132 236 120 252 Q108 236 90 214 L50 210 Q14 206 12 178 V118 Q12 10 120 8 Z',
      parts: [
        ['M84 58 Q84 42 100 42 H140 Q156 42 156 58 V128 Q156 138 146 138 H94 Q84 138 84 128 Z', 0],
        ['M94 56 H146 V86 H94 Z', -0.55],
        [circle(100, 116, 7) + ' ' + circle(140, 116, 7), 'ivory'],
        ['M108 140 L66 176 M132 140 L174 176', 'w5'],
        ['M94 152 H146 M82 166 H158', 'line'],
      ],
      lines: [],
      marksY: 190, socketY: 218,
    },
    ninninger: {
      base: '#B8262E', accent: '#F7C548', marks: 5,
      frame: polar(120, 116, 250, a => { const f = (((a + Math.PI / 2 + 0.35) / (2 * Math.PI / 5)) % 1 + 1) % 1; return 88 + 32 * Math.pow(f, 1.8); }),
      parts: [0, 72, 144, 216, 288].map(r => [poly(rotatePts([[120, 112], [128, 84], [148, 64], [140, 94]], 120, 112, r)), 0])
        .concat([[ring(120, 112, 16, 7), -0.3]]),
      lines: [],
      marksY: 166, socketY: 194,
    },
    zyuohger: {
      base: '#1E7A3A', accent: '#F2C230', marks: 5,
      frame: poly([[120, 6], [226, 60], [226, 178], [150, 214], [132, 238], [120, 252], [108, 238], [90, 214], [14, 178], [14, 60]]),
      parts: [
        ['M152 58 Q122 46 98 62 Q84 72 80 90 L100 84 Q96 98 104 110 L120 98 Q140 106 158 96 Q172 78 152 58 Z', 0],
        ['M98 62 L74 72 L86 84 Z', -0.3],
        [[[62, 118], [78, 118], [62, 134], [78, 134], [94, 134], [62, 150], [78, 150], [146, 118], [162, 118], [162, 134], [178, 118], [178, 134], [146, 150], [178, 150]]
          .map(([x, y]) => `M${x} ${y} h13 v13 h-13 Z`).join(' '), -0.12],
      ],
      eye: [118, 72],
      lines: ['M14 60 L52 82', 'M226 60 L188 82'],
      marksY: 188, socketY: 218,
    },
    kyuranger: {
      base: '#1D2770', accent: '#F2C94C', marks: 5,
      frame: polar(120, 120, 240, a => { let b = 0; for (const c of [-Math.PI / 2, 0, Math.PI / 2, Math.PI]) { const d = Math.atan2(Math.sin(a - c), Math.cos(a - c)); b += Math.exp(-(d * d) / 0.01); } return 102 + 12 * b; }),
      parts: [
        ['M62 132 L92 112 L118 124 L142 104 L168 116 L178 142', 'w3'],
        [[[62, 132], [92, 112], [118, 124], [142, 104], [168, 116], [178, 142]].map(([x, y]) => circle(x, y, 5)).join(' '), 0],
        [[[74, 66], [120, 44], [166, 66], [52, 100], [188, 92]].map(([x, y]) => star(x, y, 9, 3.8, 5)).join(' '), 0.3],
      ],
      lines: [circle(120, 120, 88)],
      marksY: 180, socketY: 212,
    },
    lupat: {
      base: '#8E1E3E', split: '#1E4AA0', accent: '#E2E6EA', marks: 6,
      bare: ['#a3aaae', '#5f676d', '#2f353a'], // brushed gunmetal emblems until the milestone, polished silver after
      frame: sym([[120, 24], [140, 8], [212, 16], [230, 40], [222, 150], [196, 198], [150, 214], [132, 236], [120, 252]]),
      parts: [
        ['M56 74 Q58 62 68 62 H96 Q106 62 106 74 L102 126 H60 Z', 0],
        ['M60 112 H102 L101 124 H61 Z', -0.45],
        ['M36 128 Q80 120 120 128 Q112 144 80 142 Q50 142 36 128 Z', -0.2],
        ['M150 68 Q168 62 180 52 Q192 62 210 68 Q210 112 180 134 Q150 112 150 68 Z', 0],
        [star(180, 94, 14, 6, 5), -0.45],
        ['M142 82 Q136 112 160 138 M218 82 Q224 112 200 138', 'w3'],
      ],
      markShapes: { fill: 'ivory', paths: [46, 68, 90, 150, 172, 194].map(x => circle(x, 186, 8)) },
      lines: ['M120 24 V176'],
      socketY: 218,
    },
    ryusoulger: {
      base: '#5E8B2A', accent: '#D8B04A', marks: 3,
      frame: 'M24 20 Q120 2 216 20 L222 40 Q224 150 196 196 L150 214 Q132 236 120 252 Q108 236 90 214 L44 196 Q16 150 18 40 Z',
      parts: [
        ['M114 48 Q120 22 126 48 Z', 0.2],
        ['M120 46 Q164 46 168 96 V140 Q160 160 140 166 L130 150 H110 L100 166 Q80 160 72 140 V96 Q76 46 120 46 Z', 0],
        ['M80 96 H160 V108 H80 Z', -0.7],
        ['M116 108 H124 V148 H116 Z', -0.25],
        ['M72 120 L96 126 L100 162 Q82 156 72 140 Z M168 120 L144 126 L140 162 Q158 156 168 140 Z', -0.2],
      ],
      pads: [[34, 34], [206, 34], [30, 140], [210, 140]],
      lines: [],
      marksY: 188, socketY: 218,
    },
    kiramager: {
      base: '#C2357F', accent: '#5FD9F2', marks: 5,
      frame: star(120, 126, 118, 86, 10),
      parts: [
        ['M120 52 L154 96 L120 164 L86 96 Z', 0],
        ['M120 52 L154 96 L120 164 Z', -0.25],
        ['M86 96 H154 M120 52 L106 96 L120 164 L134 96 Z', 'line'],
      ],
      lines: ['M76 150 L52 120', 'M164 150 L188 120', 'M90 60 L70 40', 'M150 60 L170 40'],
      marksY: 188, socketY: 218,
      socket: { kind: 'gem', x: 120, y: 218, r: 17 },
    },
    // The launch key (docs/DESIGN.md, "The ending"): the Geartlinger's gear cylinder seen face-on, a fluted drum with
    // five chambers round a gold pin, a Sentai Gear loaded in each in the team's colours (Zenkaizer's white at the top,
    // then red, yellow, pink and blue). It installs no part: it launches the finished robot.
    zenkaiger: (() => {
      const cx = 120, cy = 124, R0 = 104, flute = 14, step = Math.PI * 2 / 5;
      const pts = [];
      for (let i = 0; i <= 240; i++) {
        const a = i / 240 * Math.PI * 2 - Math.PI / 2;
        const off = ((a + Math.PI / 2 - step / 2) % step + step) % step, d = Math.min(off, step - off);
        const r = R0 - flute * Math.exp(-((d / .2) ** 2));
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      const at = i => { const a = -Math.PI / 2 + i * step; return [cx + Math.cos(a) * 57, cy + Math.sin(a) * 57]; };
      const TEAM = ['#FFFFFF', '#E23B3B', '#F2C230', '#F27AB3', '#2F6FE0'];
      return {
        base: '#E9EDF2', accent: '#E9B949', marks: 5,
        frame: poly(pts),
        parts: [
          ...TEAM.map((c, i) => [ring(...at(i), 25, 21), 0]),
          ...TEAM.map((c, i) => [circle(...at(i), 20), -0.55]),
          ...TEAM.map((c, i) => [gear(...at(i), 18, 13.5, 8), c]),
          ...TEAM.map((c, i) => [circle(...at(i), 4.5), -0.3]),
          [ring(cx, cy, 18, 12), 0],
          [circle(cx, cy, 7), -0.3],
        ],
        lines: Array.from({ length: 5 }, (_, i) => { const a = -Math.PI / 2 + (i + .5) * step;
          return `M${(cx + Math.cos(a) * 22).toFixed(1)} ${(cy + Math.sin(a) * 22).toFixed(1)} L${(cx + Math.cos(a) * 40).toFixed(1)} ${(cy + Math.sin(a) * 40).toFixed(1)}`; }),
        marksY: 208, socketY: 238,
      };
    })(),
  };

  const BARE = ['#eef0ec', '#a9adab', '#6c706f'];
  let uid = 0;
  // labels come from the watch log, so they go into the markup as text
  const escapeText = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  function renderKey(id, state, opts) {
    const d = designs[id];
    if (!d) return null;
    const p = 'k' + (++uid) + '-';
    const after = state === 'after';
    const empty = state === 'empty';
    const bare = d.bare || BARE;
    const cx = 120, cy = 132;
    const marksY = d.marksY ?? 196, socketY = d.socketY ?? 226;
    const label = opts && opts.label ? `<title>${escapeText(opts.label)}</title>` : '';

    const defs = `<defs>
<linearGradient id="${p}silver" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6f6f1"/><stop offset=".45" stop-color="#a9adb0"/><stop offset=".72" stop-color="#dcdfdf"/><stop offset="1" stop-color="#6b7073"/></linearGradient>
<linearGradient id="${p}neck" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9ccca"/><stop offset="1" stop-color="#5d6265"/></linearGradient>
<linearGradient id="${p}blade-fill" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b98a22"/><stop offset=".35" stop-color="#f6d26a"/><stop offset=".55" stop-color="#e4b23a"/><stop offset="1" stop-color="#a87418"/></linearGradient>
<radialGradient id="${p}enamel-fill" cx=".42" cy=".32" r=".8"><stop offset="0" stop-color="${shade(d.base, .28)}"/><stop offset=".6" stop-color="${d.base}"/><stop offset="1" stop-color="${shade(d.base, -.38)}"/></radialGradient>
${d.split ? `<radialGradient id="${p}enamel2-fill" cx=".58" cy=".32" r=".8"><stop offset="0" stop-color="${shade(d.split, .28)}"/><stop offset=".6" stop-color="${d.split}"/><stop offset="1" stop-color="${shade(d.split, -.38)}"/></radialGradient>
<clipPath id="${p}half"><rect x="120" y="0" width="120" height="545"/></clipPath>` : ''}
<linearGradient id="${p}detail" x1="0" y1="0" x2="1" y2="1">${after
      ? `<stop offset="0" stop-color="${shade(d.accent, .55)}"/><stop offset=".45" stop-color="${d.accent}"/><stop offset="1" stop-color="${shade(d.accent, -.35)}"/>`
      : `<stop offset="0" stop-color="${bare[0]}"/><stop offset=".5" stop-color="${bare[1]}"/><stop offset="1" stop-color="${bare[2]}"/>`}</linearGradient>
<radialGradient id="${p}ivory" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fffbe9"/><stop offset=".7" stop-color="#eadfbe"/><stop offset="1" stop-color="#b9a983"/></radialGradient>
<radialGradient id="${p}core" cx=".4" cy=".35" r=".7">${after
      ? `<stop offset="0" stop-color="${shade(d.accent, .6)}"/><stop offset=".6" stop-color="${d.accent}"/><stop offset="1" stop-color="${shade(d.accent, -.5)}"/>`
      : `<stop offset="0" stop-color="#2a2f30"/><stop offset="1" stop-color="#0d1011"/>`}</radialGradient>
</defs>`;

    const blade = `<g id="${p}blade"><path d="${NECK}" fill="url(#${p}neck)" stroke="#2b2f30" stroke-width="3"/>
<path d="${BLADE}" fill="${empty ? '#2c3433' : `url(#${p}blade-fill)`}" stroke="${empty ? '#69716e' : '#5a3d08'}" stroke-width="3" stroke-linejoin="round"/>
${empty ? '' : `<path d="M130 300 V518 M142 300 V510" stroke="#8a5f10" stroke-width="3" fill="none"/><path d="M126 300 V518" stroke="#fff3b8" stroke-width="2" opacity=".7"/>`}</g>`;

    if (empty) {
      return `<svg viewBox="0 0 240 545" xmlns="http://www.w3.org/2000/svg" role="img">${label}${defs}${blade}
<path d="${TAB}" fill="#2a3231" stroke="#69716e" stroke-width="3"/>
<path id="${p}frame" d="${d.frame}" fill="#2a3231" stroke="#69716e" stroke-width="4" stroke-linejoin="round"/></svg>`;
    }

    const inset = `transform="translate(${cx} ${cy}) scale(${ENAMEL_SCALE}) translate(${-cx} ${-cy})"`;
    const frame = `<path id="${p}tab" d="${TAB}" fill="url(#${p}neck)" stroke="#2b2f30" stroke-width="3"/>
<path id="${p}frame" d="${d.frame}" fill="url(#${p}silver)" stroke="#2b2f30" stroke-width="4" stroke-linejoin="round"/>
${d.split
        ? `<g id="${p}enamel"><path d="${d.frame}" ${inset} fill="url(#${p}enamel-fill)" stroke="#1d2224" stroke-width="2.4" stroke-linejoin="round"/>
<path d="${d.frame}" ${inset} fill="url(#${p}enamel2-fill)" clip-path="url(#${p}half)"/><path d="${d.frame}" ${inset} fill="none" stroke="#1d2224" stroke-width="2.4" stroke-linejoin="round"/></g>`
        : `<path id="${p}enamel" d="${d.frame}" ${inset} fill="url(#${p}enamel-fill)" stroke="#1d2224" stroke-width="2.4" stroke-linejoin="round"/>`}`
      + (d.foldCorner ? `<path d="${d.foldCorner}" fill="url(#${p}silver)" stroke="#2b2f30" stroke-width="3" stroke-linejoin="round"/>` : '');

    const lineColor = after ? d.accent : bare[1];
    const lines = `<g id="${p}lines" fill="none" stroke="${lineColor}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">${(d.lines || []).map(l => `<path d="${l}"/>`).join('')}</g>`
      + (d.pads ? `<g fill="${lineColor}">${d.pads.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`).join('')}</g>` : '');

    let emblem;
    const edge = 'stroke="#2b2412" stroke-width="2.6" stroke-linejoin="round"';
    if (id === 'dynaman') {
      emblem = d.orbits.map(a => `<ellipse cx="120" cy="116" rx="50" ry="16" transform="rotate(${a} 120 116)" fill="none" stroke="url(#${p}detail)" stroke-width="5"/>`).join('')
        + `<path d="${d.emblem}" fill="url(#${p}detail)" ${edge}/>`
        + [[170, 116], [95, 73], [95, 159]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="url(#${p}detail)" ${edge}/>`).join('');
    } else if (id === 'bioman') {
      emblem = d.emblem.strands.map(s => `<path d="${s}" fill="none" stroke="#1f2a1a" stroke-width="10" stroke-linecap="round"/><path d="${s}" fill="none" stroke="url(#${p}detail)" stroke-width="6.5" stroke-linecap="round"/>`).join('');
    } else if (id === 'turboranger') {
      emblem = `<path d="${ring(120, 118, 48, 36)}" fill="url(#${p}detail)" fill-rule="evenodd" ${edge}/>
<path d="M120 118 L84 104 L86 96 L120 108 L154 96 L156 104 Z M115 118 H125 L124 162 H116 Z" fill="url(#${p}detail)" ${edge}/>
<circle cx="120" cy="118" r="11" fill="url(#${p}detail)" ${edge}/>`;
    } else if (d.parts) {
      emblem = d.parts.map(([path, tone]) => {
        if (tone === 'line') return `<path d="${path}" fill="none" stroke="${after ? shade(d.accent, -0.36) : bare[2]}" stroke-width="3" stroke-linecap="round"/>`;
        if (typeof tone === 'string' && tone[0] === 'w') {
          const w = Number(tone.slice(1));
          return `<path d="${path}" fill="none" stroke="#2b2412" stroke-width="${w + 4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${path}" fill="none" stroke="url(#${p}detail)" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
        }
        // a literal colour (e.g. a member's colour) shows only once the season is complete
        const fill = typeof tone === 'string' && tone[0] === '#' ? (after ? tone : shade(bare[1], 0)) : tone === 'ivory' ? '#fff6dc' : tone === 0 ? `url(#${p}detail)` : (after ? shade(d.accent, tone) : shade(bare[1], tone));
        return `<path d="${path}" fill="${fill}" fill-rule="evenodd" ${edge}/>`;
      }).join('');
      for (const e of (d.eyes || (d.eye ? [d.eye] : []))) emblem += `<circle cx="${e[0]}" cy="${e[1]}" r="5" fill="#1d1a12"/><circle cx="${e[0] - 1.5}" cy="${e[1] - 1.5}" r="1.5" fill="#fffbe9"/>`;
    } else {
      emblem = `<path d="${d.emblem}" fill="url(#${p}detail)" fill-rule="evenodd" ${edge}/>`;
      if (d.facets) emblem += `<g fill="none" stroke="#2b2412" stroke-width="1.6" opacity=".55">${d.facets.map(f => `<path d="${f}"/>`).join('')}</g>`;
      if (d.eye) emblem += `<circle cx="${d.eye[0]}" cy="${d.eye[1]}" r="4" fill="#1d1a12"/>`;
    }
    emblem = `<g id="${p}emblem">${emblem}</g>`;

    let marks;
    if (d.markShapes) {
      const mfill = d.markShapes.fill === 'silver' ? `url(#${p}silver)` : `url(#${p}ivory)`;
      marks = `<g id="${p}marks" fill="${mfill}" stroke="#4a4236" stroke-width="1.4" stroke-linejoin="round">${d.markShapes.paths.map(m => `<path d="${m}"/>`).join('')}</g>`;
    } else {
      const n = d.marks, gap = 22, x0 = cx - (n - 1) * gap / 2;
      marks = `<g id="${p}marks" fill="url(#${p}ivory)" stroke="#5b4f37" stroke-width="1.6">${Array.from({ length: n }, (_, i) => `<circle cx="${x0 + i * gap}" cy="${marksY}" r="8"/>`).join('')}</g>`;
    }

    const so = d.socket || { kind: 'circle', x: cx, y: socketY };
    const gl = (x, y) => `<path id="${p}glint" d="M${x - 5} ${y - 4} Q${x - 2} ${y - 9} ${x + 4} ${y - 8}" stroke="#fffbe6" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="${after ? 1 : 0}"/>`;
    let socket;
    if (so.kind === 'foot') {
      socket = `<g id="${p}socket"><path d="${footprint(so.x, so.y, so.s * 1.22)}" fill="url(#${p}silver)" stroke="#2b2f30" stroke-width="3" stroke-linejoin="round"/>
<path id="${p}socket-core" d="${footprint(so.x, so.y, so.s)}" fill="url(#${p}core)" stroke="#2a1e08" stroke-width="2" stroke-linejoin="round"/>${gl(so.x - 2, so.y + 2)}</g>`;
    } else if (so.kind === 'square') {
      const r = so.r;
      socket = `<g id="${p}socket"><rect x="${so.x - r}" y="${so.y - r}" width="${2 * r}" height="${2 * r}" fill="url(#${p}silver)" stroke="#2b2f30" stroke-width="3"/>
<rect id="${p}socket-core" x="${so.x - r + 6}" y="${so.y - r + 6}" width="${2 * r - 12}" height="${2 * r - 12}" fill="url(#${p}core)" stroke="#2a1e08" stroke-width="2"/>
${after ? `<path d="M${so.x - r + 6} ${so.y - r + 6} L${so.x} ${so.y} L${so.x + r - 6} ${so.y - r + 6} M${so.x - r + 6} ${so.y + r - 6} L${so.x} ${so.y} L${so.x + r - 6} ${so.y + r - 6}" stroke="#ffffff" stroke-width="1" opacity=".45" fill="none"/>` : ''}${gl(so.x + 2, so.y - 1)}</g>`;
    } else {
      const r = so.r || 17, x = so.x, y = so.y;
      const facets = so.kind === 'gem' && after ? `<path d="${star(x, y, r - 7, (r - 7) * 0.55, 8)}" fill="none" stroke="#ffffff" stroke-width="1.2" opacity=".5"/>` : '';
      socket = `<g id="${p}socket"><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${p}silver)" stroke="#2b2f30" stroke-width="3"/>
<circle id="${p}socket-core" cx="${x}" cy="${y}" r="${(r * 0.62).toFixed(1)}" fill="url(#${p}core)" stroke="#2a1e08" stroke-width="2"/>${facets}${gl(x, y)}</g>`;
    }

    return `<svg viewBox="0 0 240 545" xmlns="http://www.w3.org/2000/svg" role="img">${label}${defs}${blade}${frame}${lines}${emblem}${marks}${socket}</svg>`;
  }

  root.SentaiKeys = { designs, renderKey, ids: Object.keys(designs) };
})(typeof window !== 'undefined' ? window : globalThis);
