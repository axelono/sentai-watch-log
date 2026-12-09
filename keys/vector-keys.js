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

  // ---------- shared parts ----------
  const NECK = 'M92 254 H148 V292 H92 Z';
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
      base: '#284F80', accent: '#F18D70', marks: 5,
      frame: 'M14 22 Q120 2 226 22 V140 Q226 212 120 256 Q14 212 14 140 Z',
      // Eastern dragon head in profile: swept horn, mane spikes, open jaw.
      parts: [
        ['M72 170 Q62 134 84 112 L64 100 L92 98 L80 76 L106 90 L104 64 L124 84 L134 82 L104 46 L146 80 Q164 80 176 86 L204 92 L198 108 L166 112 L196 128 L188 140 L152 136 Q138 150 136 172 Z', 0],
        ['M104 46 L146 80 L134 82 Z', -0.32],
        ['M64 100 L92 98 L84 112 Z M80 76 L106 90 L96 100 Z M104 64 L124 84 L112 90 Z', -0.32],
        ['M166 112 L172 122 L176 112 Z M180 112 L184 120 L188 112 Z M160 134 L164 126 L170 136 Z', 'ivory'],
      ],
      eye: [154, 98],
      lines: ['M200 100 Q216 118 206 142', 'M52 158 Q40 134 52 112'],
      marksY: 192, socketY: 224,
    },
    flashman: {
      base: '#554693', accent: '#86E9DB', marks: 5,
      frame: 'M120 6 Q126 6 130 12 L230 122 Q236 130 230 138 L130 248 Q120 258 110 248 L10 138 Q4 130 10 122 L110 12 Q114 6 120 6 Z',
      emblem: 'M120 58 L152 86 L146 138 L120 158 L94 138 L88 86 Z',
      facets: ['M88 86 H152', 'M120 58 L106 86 L120 158 L134 86 Z'],
      lines: ['M120 40 V50', 'M66 110 H80', 'M160 110 H174', 'M76 72 L86 80', 'M164 72 L154 80', 'M76 148 L86 140', 'M164 148 L154 140'],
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
      base: '#246576', accent: '#F3BC60', marks: 3,
      frame: 'M8 30 L60 18 L90 34 L120 16 L150 34 L180 18 L232 30 L204 150 Q174 212 120 256 Q66 212 36 150 Z',
      // Falcon head facing left: strong hooked beak, eye stripe.
      parts: [
        ['M178 60 Q150 44 118 54 Q96 62 88 80 L100 112 Q94 126 104 132 L98 154 Q132 164 158 148 Q186 130 190 98 Q190 72 178 60 Z', 0],
        ['M90 78 L72 88 Q54 98 58 120 Q64 110 76 110 L96 112 Q100 94 90 78 Z', -0.36],
        ['M106 90 Q116 108 108 128 Q122 114 124 94 Z', -0.36],
        ['M140 62 Q166 64 176 84', 'line'],
      ],
      eye: [112, 82],
      lines: ['M40 118 L88 140', 'M46 134 L90 152', 'M200 118 L170 134', 'M194 134 L166 148'],
      marksY: 186, socketY: 218,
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
  };

  const BARE = ['#eef0ec', '#a9adab', '#6c706f'];
  let uid = 0;

  function renderKey(id, state, opts) {
    const d = designs[id];
    if (!d) return null;
    const p = 'k' + (++uid) + '-';
    const after = state === 'after';
    const empty = state === 'empty';
    const acc = after ? d.accent : null;
    const cx = 120, cy = 132;
    const marksY = d.marksY ?? 196, socketY = d.socketY ?? 226;
    const label = opts && opts.label ? `<title>${opts.label}</title>` : '';

    const defs = `<defs>
<linearGradient id="${p}silver" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6f6f1"/><stop offset=".45" stop-color="#a9adb0"/><stop offset=".72" stop-color="#dcdfdf"/><stop offset="1" stop-color="#6b7073"/></linearGradient>
<linearGradient id="${p}neck" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9ccca"/><stop offset="1" stop-color="#5d6265"/></linearGradient>
<linearGradient id="${p}blade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b98a22"/><stop offset=".35" stop-color="#f6d26a"/><stop offset=".55" stop-color="#e4b23a"/><stop offset="1" stop-color="#a87418"/></linearGradient>
<radialGradient id="${p}enamel" cx=".42" cy=".32" r=".8"><stop offset="0" stop-color="${shade(d.base, .28)}"/><stop offset=".6" stop-color="${d.base}"/><stop offset="1" stop-color="${shade(d.base, -.38)}"/></radialGradient>
<linearGradient id="${p}detail" x1="0" y1="0" x2="1" y2="1">${after
      ? `<stop offset="0" stop-color="${shade(d.accent, .55)}"/><stop offset=".45" stop-color="${d.accent}"/><stop offset="1" stop-color="${shade(d.accent, -.35)}"/>`
      : `<stop offset="0" stop-color="${BARE[0]}"/><stop offset=".5" stop-color="${BARE[1]}"/><stop offset="1" stop-color="${BARE[2]}"/>`}</linearGradient>
<radialGradient id="${p}ivory" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fffbe9"/><stop offset=".7" stop-color="#eadfbe"/><stop offset="1" stop-color="#b9a983"/></radialGradient>
<radialGradient id="${p}core" cx=".4" cy=".35" r=".7">${after
      ? `<stop offset="0" stop-color="${shade(d.accent, .6)}"/><stop offset=".6" stop-color="${d.accent}"/><stop offset="1" stop-color="${shade(d.accent, -.5)}"/>`
      : `<stop offset="0" stop-color="#2a2f30"/><stop offset="1" stop-color="#0d1011"/>`}</radialGradient>
</defs>`;

    const blade = `<g id="${p}blade"><path d="${NECK}" fill="url(#${p}neck)" stroke="#2b2f30" stroke-width="3"/>
<path d="${BLADE}" fill="${empty ? '#2c3433' : `url(#${p}blade)`}" stroke="${empty ? '#69716e' : '#5a3d08'}" stroke-width="3" stroke-linejoin="round"/>
${empty ? '' : `<path d="M130 300 V518 M142 300 V510" stroke="#8a5f10" stroke-width="3" fill="none"/><path d="M126 300 V518" stroke="#fff3b8" stroke-width="2" opacity=".7"/>`}</g>`;

    if (empty) {
      return `<svg viewBox="0 0 240 545" xmlns="http://www.w3.org/2000/svg" role="img">${label}${defs}${blade}
<path id="${p}frame" d="${d.frame}" fill="#2a3231" stroke="#69716e" stroke-width="4" stroke-linejoin="round"/></svg>`;
    }

    const inset = `transform="translate(${cx} ${cy}) scale(${ENAMEL_SCALE}) translate(${-cx} ${-cy})"`;
    const frame = `<path id="${p}frame" d="${d.frame}" fill="url(#${p}silver)" stroke="#2b2f30" stroke-width="4" stroke-linejoin="round"/>
<path id="${p}enamel" d="${d.frame}" ${inset} fill="url(#${p}enamel)" stroke="#1d2224" stroke-width="2.4" stroke-linejoin="round"/>`;

    const lineColor = after ? d.accent : BARE[1];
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
        if (tone === 'line') return `<path d="${path}" fill="none" stroke="${after ? shade(d.accent, -0.36) : BARE[2]}" stroke-width="3" stroke-linecap="round"/>`;
        const fill = tone === 'ivory' ? '#fff6dc' : tone === 0 ? `url(#${p}detail)` : (after ? shade(d.accent, tone) : shade(BARE[1], tone));
        return `<path d="${path}" fill="${fill}" fill-rule="evenodd" ${edge}/>`;
      }).join('');
      if (d.eye) emblem += `<circle cx="${d.eye[0]}" cy="${d.eye[1]}" r="5" fill="#1d1a12"/><circle cx="${d.eye[0] - 1.5}" cy="${d.eye[1] - 1.5}" r="1.5" fill="#fffbe9"/>`;
    } else {
      emblem = `<path d="${d.emblem}" fill="url(#${p}detail)" fill-rule="evenodd" ${edge}/>`;
      if (d.facets) emblem += `<g fill="none" stroke="#2b2412" stroke-width="1.6" opacity=".55">${d.facets.map(f => `<path d="${f}"/>`).join('')}</g>`;
      if (d.eye) emblem += `<circle cx="${d.eye[0]}" cy="${d.eye[1]}" r="4" fill="#1d1a12"/>`;
    }
    emblem = `<g id="${p}emblem">${emblem}</g>`;

    const n = d.marks, gap = 22, x0 = cx - (n - 1) * gap / 2;
    const marks = `<g id="${p}marks" fill="url(#${p}ivory)" stroke="#5b4f37" stroke-width="1.6">${Array.from({ length: n }, (_, i) => `<circle cx="${x0 + i * gap}" cy="${marksY}" r="8"/>`).join('')}</g>`;

    const socket = `<g id="${p}socket"><circle cx="${cx}" cy="${socketY}" r="17" fill="url(#${p}silver)" stroke="#2b2f30" stroke-width="3"/>
<circle id="${p}socket-core" cx="${cx}" cy="${socketY}" r="10.5" fill="url(#${p}core)" stroke="#2a1e08" stroke-width="2"/>
<path id="${p}glint" d="M${cx - 5} ${socketY - 4} Q${cx - 2} ${socketY - 9} ${cx + 4} ${socketY - 8}" stroke="#fffbe6" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="${after ? 1 : 0}"/></g>`;

    return `<svg viewBox="0 0 240 545" xmlns="http://www.w3.org/2000/svg" role="img">${label}${defs}${blade}${frame}${lines}${emblem}${marks}${socket}</svg>`;
  }

  root.SentaiKeys = { designs, renderKey, ids: Object.keys(designs) };
})(typeof window !== 'undefined' ? window : globalThis);
