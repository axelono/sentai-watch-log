// The Hangar bay behind the robot, lit by the active watch era (docs/DESIGN.md: the era upgrades change the
// surface finish, panel backlighting and Hangar lighting; the palette of the console stays the same).
// SentaiHangar.render(era, opts) returns an <svg> backdrop in the robot's 400 x 560 box.
// SentaiHangar.scene(era, installed, robotOpts, { width }) returns the backdrop with SentaiRobot drawn on top.
// bayOpts.outside draws the robot standing outside at dusk instead (after the launch).
// bayOpts.bare leaves the bay's picture out and keeps its box, for a page that draws a room of its own behind it.
// width (default 400) widens the bay symmetrically so it can fill a wide panel; the robot stays centred.
// SentaiHangar.ERAS[era].accent is the era accent, which the HQ also passes to the inspection overlay.
(function (root) {
  'use strict';

  const W = 400, H = 560;
  const ERAS = {
    Showa: {
      // painted, riveted metal under warm sodium lamps
      wall: ['#2b241e', '#3b3027'], floor: ['#2a2420', '#161210'],
      panel: '#3a3129', panelEdge: '#54473a', truss: '#4a3f33',
      light: '#ffb85a', accent: '#f3b04a', backlight: 0, rivets: true, lines: false,
    },
    Heisei: {
      // backlit panels and cool blue strip lights
      wall: ['#16222e', '#233648'], floor: ['#1d2d3b', '#0d151d'],
      panel: '#1f3142', panelEdge: '#36516a', truss: '#2a4054',
      light: '#7cc4ff', accent: '#6fb8ff', backlight: 0.28, rivets: false, lines: false,
    },
    Reiwa: {
      // clean seamless surfaces with bright teal light lines
      wall: ['#112a2c', '#1d4446'], floor: ['#16393b', '#0a1d1e'],
      panel: '#18393b', panelEdge: '#2c6064', truss: '#24504f',
      light: '#5ff0d4', accent: '#4fe0c8', backlight: 0.16, rivets: false, lines: true,
    },
  };

  let uid = 0;
  function render(era, opts) {
    opts = opts || {};
    const e = ERAS[era] || ERAS.Showa;
    const p = 'h' + (++uid) + '-';
    const width = Math.max(W, Math.round(opts.width || W));
    const ext = (width - W) / 2, x0 = -ext, x1 = W + ext;
    const defs = `
<linearGradient id="${p}wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${e.wall[0]}"/><stop offset="1" stop-color="${e.wall[1]}"/></linearGradient>
<linearGradient id="${p}floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${e.floor[0]}"/><stop offset="1" stop-color="${e.floor[1]}"/></linearGradient>
<linearGradient id="${p}beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${e.light}" stop-opacity=".30"/><stop offset="1" stop-color="${e.light}" stop-opacity="0"/></linearGradient>
<radialGradient id="${p}pool" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${e.light}" stop-opacity=".28"/><stop offset="1" stop-color="${e.light}" stop-opacity="0"/></radialGradient>
<filter id="${p}soft" x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation="4"/></filter>`;

    // back wall: three columns of panels, styled by era
    let panels = '';
    const firstCol = -Math.ceil((74 - x0) / 86), lastCol = Math.floor((x1 - 74 - 78) / 86);
    for (let col = firstCol; col <= lastCol; col++) for (let row = 0; row < 4; row++) {
      if (col < 0 && 74 + col * 86 + 78 > 6 || col > 2 && 74 + col * 86 < W - 6) continue; // keep the trusses clear
      const x = 74 + col * 86, y = 64 + row * 92, w = 78, h = 84;
      panels += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${e.lines ? 6 : 2}" fill="${e.panel}" stroke="${e.panelEdge}" stroke-width="1.4"/>`;
      if (e.backlight) panels += `<rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" rx="3" fill="${e.light}" opacity="${e.backlight * (row === 0 ? 1 : 0.55)}"/>`;
      if (e.rivets) for (const [rx, ry] of [[x + 5, y + 5], [x + w - 5, y + 5], [x + 5, y + h - 5], [x + w - 5, y + h - 5]])
        panels += `<circle cx="${rx}" cy="${ry}" r="1.6" fill="${e.panelEdge}"/>`;
      if (e.lines) panels += `<path d="M${x + 8} ${y + h - 10} H${x + w - 8}" stroke="${e.light}" stroke-opacity=".45" stroke-width="1.4"/>`;
    }

    // side trusses: calm silhouettes with a hazard-striped catwalk rail
    const truss = side => {
      const x0 = side ? W - 58 : 6, x1 = x0 + 52;
      let t = `<rect x="${x0}" y="40" width="6" height="440" fill="${e.truss}"/><rect x="${x1 - 6}" y="40" width="6" height="440" fill="${e.truss}"/>`;
      for (let y = 60; y < 460; y += 52) t += `<path d="M${x0 + 6} ${y} L${x1 - 6} ${y + 52} M${x1 - 6} ${y} L${x0 + 6} ${y + 52}" stroke="${e.truss}" stroke-width="2.4"/>`;
      t += `<rect x="${x0}" y="236" width="52" height="7" fill="#e3b23c"/>`;
      for (let x = x0 + 2; x < x1 - 4; x += 10) t += `<path d="M${x} 243 L${x + 5} 236 H${x + 8} L${x + 3} 243 Z" fill="#1a1a1a"/>`;
      return t;
    };

    // ceiling light bars, soft beams, and the floor platform
    const lightXs = [120, 280];
    for (let cx = 120 - 220; cx - 30 > x0; cx -= 220) lightXs.push(cx);
    for (let cx = 280 + 220; cx + 30 < x1; cx += 220) lightXs.push(cx);
    const lights = lightXs.map(cx => `
<path d="M${cx - 26} 30 L${cx + 26} 30 L${cx + 90} 540 L${cx - 90} 540 Z" fill="url(#${p}beam)"/>
<rect x="${cx - 30}" y="22" width="60" height="9" rx="3" fill="${e.light}" filter="url(#${p}soft)" opacity=".9"/>
<rect x="${cx - 28}" y="23" width="56" height="7" rx="3" fill="${e.light}"/>`).join('');

    const floor = `<rect x="${x0}" y="490" width="${width}" height="${H - 490}" fill="url(#${p}floor)"/>
<path d="M${x0} 490 H${x1}" stroke="${e.panelEdge}" stroke-width="2"/>
<ellipse cx="200" cy="532" rx="150" ry="22" fill="url(#${p}pool)"/>
<ellipse cx="200" cy="532" rx="118" ry="15" fill="none" stroke="${e.accent}" stroke-opacity=".55" stroke-width="2"/>
<ellipse cx="200" cy="532" rx="104" ry="11" fill="#000" fill-opacity=".28"/>`;

    const title = opts.label ? `<title>${opts.label}</title>` : '';
    if (opts.bare) return `<svg viewBox="${x0} 0 ${width} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" data-era="${era}">${title}</svg>`;
    return `<svg viewBox="${x0} 0 ${width} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" data-era="${era}">${title}<defs>${defs}</defs>
<rect x="${x0}" width="${width}" height="${H}" fill="url(#${p}wall)"/>${panels}${truss(false)}${truss(true)}${lights}${floor}</svg>`;
  }

  // Outside (after Zenkaiger's launch, Axel's pick 2026-12-19): the finished robot stands on the launch pad outside
  // the Hangar at dusk, with the city behind it, part ordinary town and part machine towers with gears (Kikaitopia's
  // half of the fused city). Same 400 x 560 box and width rule as the bay, so the robot nests on top the same way.
  function outside(era, opts) {
    opts = opts || {};
    const e = ERAS[era] || ERAS.Showa;
    const p = 'o' + (++uid) + '-';
    const width = Math.max(W, Math.round(opts.width || W));
    const ext = (width - W) / 2, x0 = -ext, x1 = W + ext;
    // a seeded random, so the skyline is the same on every draw
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const defs = `
<linearGradient id="${p}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1030"/><stop offset=".45" stop-color="#2a2a64"/>
<stop offset=".72" stop-color="#a24f6e"/><stop offset=".86" stop-color="#ffa45c"/><stop offset="1" stop-color="#ffd9a0"/></linearGradient>
<linearGradient id="${p}far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2f5e"/><stop offset="1" stop-color="#6a4a72"/></linearGradient>
<linearGradient id="${p}near" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1836"/><stop offset="1" stop-color="#2c2244"/></linearGradient>
<linearGradient id="${p}ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3350"/><stop offset=".3" stop-color="#252036"/><stop offset="1" stop-color="#110e1a"/></linearGradient>
<radialGradient id="${p}sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff4d6"/><stop offset=".25" stop-color="#ffd08a" stop-opacity=".9"/><stop offset="1" stop-color="#ff9a5a" stop-opacity="0"/></radialGradient>
<radialGradient id="${p}pool" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${e.light}" stop-opacity=".45"/><stop offset="1" stop-color="${e.light}" stop-opacity="0"/></radialGradient>
<linearGradient id="${p}beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffe6b0" stop-opacity=".22"/><stop offset="1" stop-color="#ffe6b0" stop-opacity="0"/></linearGradient>
<filter id="${p}soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>`;
    let stars = '';
    for (let i = 0; i < Math.round(width / 6); i++) {
      const x = x0 + rnd() * width, y = rnd() * 220, r = 0.4 + rnd() * 1.1;
      stars += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#fff" opacity="${(0.25 + 0.6 * rnd() * (1 - y / 260)).toFixed(2)}"/>`;
    }
    const gearPath = (cx, cy, ro, ri, n) => {
      let d = '';
      for (let i = 0; i < n; i++) {
        const st = Math.PI * 2 / n, a = i * st;
        for (const [k, r] of [[-.28, ri], [-.17, ro], [.17, ro], [.28, ri]]) d += (d ? 'L' : 'M') + (cx + Math.cos(a + st * k) * r).toFixed(1) + ' ' + (cy + Math.sin(a + st * k) * r).toFixed(1);
      }
      return d + 'Z' + `M${cx - ri * .45} ${cy}a${ri * .45} ${ri * .45} 0 1 0 ${ri * .9} 0a${ri * .45} ${ri * .45} 0 1 0 ${-ri * .9} 0Z`;
    };
    // far skyline: ordinary blocks with a few machine towers crowned with gears
    let far = '', lights = '';
    for (let x = x0 - 10; x < x1 + 10;) {
      const w = 14 + rnd() * 26, h = 40 + rnd() * 70, top = 430 - h, tower = rnd() < 0.16;
      if (tower) {
        const th = h + 60 + rnd() * 50, tt = 430 - th, cx = x + w / 2;
        far += `<path d="M${(x + 3).toFixed(1)} 432 L${(cx - 3).toFixed(1)} ${tt.toFixed(1)} H${(cx + 3).toFixed(1)} L${(x + w - 3).toFixed(1)} 432Z" fill="url(#${p}far)"/>`;
        far += `<path d="${gearPath(cx, tt - 4, 13, 10, 10)}" fill="#4d3f70" fill-rule="evenodd"/>`;
        lights += `<circle cx="${cx.toFixed(1)}" cy="${(tt - 4).toFixed(1)}" r="2.2" fill="#ffd27a"/>`;
      } else far += `<rect x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${w.toFixed(1)}" height="${(h + 2).toFixed(1)}" fill="url(#${p}far)"/>`;
      for (let wy = top + 8; wy < 424; wy += 9) for (let wx = x + 4; wx < x + w - 4; wx += 7) if (rnd() < 0.18)
        lights += `<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="2.4" height="3" fill="#ffd9a0" opacity="${(0.4 + rnd() * 0.5).toFixed(2)}"/>`;
      x += w + rnd() * 6;
    }
    // near blocks low at both sides, leaving the pad clear
    let near = '';
    for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
      const w = 26 + rnd() * 30, h = 26 + rnd() * 46, x = side < 0 ? x0 + i * 46 - 10 : x1 - i * 46 - w + 10;
      if (side < 0 ? x + w > 60 : x < 340) continue;
      near += `<rect x="${x.toFixed(1)}" y="${(470 - h).toFixed(1)}" width="${w.toFixed(1)}" height="${(h + 2).toFixed(1)}" fill="url(#${p}near)"/>`;
      near += `<path d="M${x.toFixed(1)} ${(470 - h).toFixed(1)} H${(x + w).toFixed(1)}" stroke="#ff9a6a" stroke-opacity=".45" stroke-width="1.2"/>`;
    }
    // the Hangar behind the robot, its roof doors folded open
    const hangar = `<path d="M70 470 V352 L110 330 H290 L330 352 V470Z" fill="#231d38" stroke="#3b3156" stroke-width="2"/>
<path d="M110 330 L150 286 L158 292 L124 330Z M290 330 L250 286 L242 292 L276 330Z" fill="#3a3156" stroke="#55497a" stroke-width="1.5"/>
<path d="M124 330 H276" stroke="${e.light}" stroke-opacity=".7" stroke-width="2"/>
<rect x="150" y="300" width="100" height="30" fill="url(#${p}beam)"/>
<path d="M90 360 H310" stroke="#3b3156" stroke-width="1.5"/>`;
    const pad = `<rect x="${x0}" y="468" width="${width}" height="${H - 468}" fill="url(#${p}ground)"/>
<path d="M${x0} 468 H${x1}" stroke="#ff9a6a" stroke-opacity=".35" stroke-width="1.5"/>
<path d="M200 470 L${x0} 560 M200 470 L${x1} 560" stroke="#4a3f66" stroke-opacity=".5" stroke-width="1.2"/>
<ellipse cx="200" cy="532" rx="190" ry="30" fill="url(#${p}pool)"/>
<ellipse cx="200" cy="532" rx="150" ry="22" fill="none" stroke="${e.accent}" stroke-opacity=".5" stroke-width="2"/>
<ellipse cx="200" cy="532" rx="122" ry="16" fill="none" stroke="#ffd27a" stroke-opacity=".45" stroke-width="1.5" stroke-dasharray="6 5"/>
<ellipse cx="200" cy="532" rx="104" ry="11" fill="#000" fill-opacity=".32"/>
<path d="M120 532 L60 268 L80 268 L140 532Z M280 532 L340 268 L320 268 L260 532Z" fill="url(#${p}beam)"/>`;
    const title = opts.label ? `<title>${opts.label}</title>` : '';
    return `<svg viewBox="${x0} 0 ${width} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" data-era="${era}" data-outside="true">${title}<defs>${defs}</defs>
<rect x="${x0}" width="${width}" height="${H}" fill="url(#${p}sky)"/>${stars}
<circle cx="${(x1 - width * 0.22).toFixed(1)}" cy="420" r="120" fill="url(#${p}sun)"/>
<g filter="url(#${p}soft)" opacity=".5">${far}</g>${far}${lights}${hangar}${near}${pad}</svg>`;
  }

  function scene(era, installed, robotOpts, bayOpts) {
    const e = ERAS[era] || ERAS.Showa;
    const robot = root.SentaiRobot ? root.SentaiRobot.render(installed, Object.assign({ accent: e.accent }, robotOpts || {})) : '';
    const out = bayOpts && bayOpts.outside;
    const bay = (out ? outside : render)(era, Object.assign({ label: (robotOpts && robotOpts.label) || (out ? 'The robot outside the Hangar' : `${era} Hangar`) }, bayOpts || {}));
    // the robot svg shares the bay's 400 x 560 box, so it nests directly on top; the bay's title names the scene
    return bay.replace(/<\/svg>$/, robot.replace('<svg ', `<svg x="0" y="0" width="${W}" height="${H}" aria-hidden="true" `) + '</svg>');
  }

  root.SentaiHangar = { render, outside, scene, ERAS };
})(typeof window !== 'undefined' ? window : globalThis);
