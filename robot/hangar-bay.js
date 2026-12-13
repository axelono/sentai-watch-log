// The Hangar bay behind the robot, lit by the active watch era (docs/DESIGN.md: the era upgrades change the
// surface finish, panel backlighting and Hangar lighting; the palette of the console stays the same).
// SentaiHangar.render(era, opts) returns an <svg> backdrop in the robot's 400 x 560 box.
// SentaiHangar.scene(era, installed, robotOpts, { width }) returns the backdrop with SentaiRobot drawn on top.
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
    return `<svg viewBox="${x0} 0 ${width} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" data-era="${era}">${title}<defs>${defs}</defs>
<rect x="${x0}" width="${width}" height="${H}" fill="url(#${p}wall)"/>${panels}${truss(false)}${truss(true)}${lights}${floor}</svg>`;
  }

  function scene(era, installed, robotOpts, bayOpts) {
    const e = ERAS[era] || ERAS.Showa;
    const robot = root.SentaiRobot ? root.SentaiRobot.render(installed, Object.assign({ accent: e.accent }, robotOpts || {})) : '';
    const bay = render(era, Object.assign({ label: (robotOpts && robotOpts.label) || `${era} Hangar` }, bayOpts || {}));
    // the robot svg shares the bay's 400 x 560 box, so it nests directly on top; the bay's title names the scene
    return bay.replace(/<\/svg>$/, robot.replace('<svg ', `<svg x="0" y="0" width="${W}" height="${H}" aria-hidden="true" `) + '</svg>');
  }

  root.SentaiHangar = { render, scene, ERAS };
})(typeof window !== 'undefined' ? window : globalThis);
