// Denziman (1980): the key's storm and circuit board after the flood, the power-line ride down a strip of board, and the
// landing where a bolt drives the part in, the hangar becomes a board and the outline of the whole mecha lights up.
// Registers its theme in SentaiKeyTurnKit.themes; keys/key-turn.js plays it (see docs/DESIGN.md, "Part install").
(function (root) {
  'use strict';
  const { themes, svgEl, wait, randomId, bayBox, pageLayer } = root.SentaiKeyTurnKit;

  // Denziman flight (Axel's pick "Brighter lightning flight"): the spine rides a crackling arc that glows, with
  // forks flickering off its sides and sparks falling away behind it, and the spine itself glows as it rides.
  // Stage pixels, redrawn every frame with new jitter.
  function electricTrail({ overlay, pieces, stage }) {
    const group = svgEl('g', { 'aria-hidden': 'true', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    overlay.insertBefore(group, overlay.firstChild ? overlay.firstChild.nextSibling : null);
    const sparks = svgEl('g', {}, group);
    // several strands per piece, each with its own jitter, so the arc forks and rejoins; plus side forks
    const trails = pieces.map(piece => {
      const halo = svgEl('path', { stroke: DZ_BLUE, 'stroke-width': 20, opacity: 0.5 }, group);
      halo.style.filter = 'blur(6px)';
      const forkGlow = svgEl('path', { stroke: DZ_BLUE, 'stroke-width': 5, opacity: 0.55 }, group);
      forkGlow.style.filter = 'blur(2px)';
      const t = {
        piece, history: [], halo, forkGlow,
        glow: svgEl('path', { stroke: DZ_BLUE, 'stroke-width': 9, opacity: 0.65 }, group),
        strands: [0, 1].map(() => svgEl('path', { stroke: '#bff1ff', 'stroke-width': 1.6, opacity: 0.85 }, group)),
        forks: svgEl('path', { stroke: '#cff4ff', 'stroke-width': 1.5, opacity: 0.9 }, group),
        core: svgEl('path', { stroke: '#ffffff', 'stroke-width': 3.2 }, group),
        filter: piece.style.filter || '',
      };
      piece.style.filter = 'drop-shadow(0 0 5px #4dcfff) brightness(1.35)';
      return t;
    });
    let raf = 0, alive = true, live = 0;
    const jag = (pts, amp = 1) => {
      if (pts.length < 2) return '';
      let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
        const j = (Math.random() - 0.5) * Math.min(20, 4 + len * 0.6) * amp;
        d += ` L${((a.x + b.x) / 2 - dy / len * j).toFixed(1)} ${((a.y + b.y) / 2 + dx / len * j).toFixed(1)} L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      }
      return d;
    };
    // a fork leaves the arc, kinks, and sometimes splits again
    const fork = p => {
      const a = Math.random() * Math.PI * 2, l = 14 + Math.random() * 24;
      const k = [p.x + Math.cos(a) * l * 0.5 + (Math.random() - 0.5) * 8, p.y + Math.sin(a) * l * 0.5 + (Math.random() - 0.5) * 8];
      const e = [p.x + Math.cos(a) * l, p.y + Math.sin(a) * l];
      let d = `M${p.x.toFixed(1)} ${p.y.toFixed(1)} L${k[0].toFixed(1)} ${k[1].toFixed(1)} L${e[0].toFixed(1)} ${e[1].toFixed(1)} `;
      if (Math.random() < 0.45) {
        const a2 = a + (Math.random() < 0.5 ? -0.8 : 0.8), l2 = l * 0.5;
        d += `M${k[0].toFixed(1)} ${k[1].toFixed(1)} L${(k[0] + Math.cos(a2) * l2).toFixed(1)} ${(k[1] + Math.sin(a2) * l2).toFixed(1)} `;
      }
      return d;
    };
    // a spark drops off the arc and falls away, fading
    const spark = p => {
      if (live > 70) return;
      live++;
      const s = svgEl('circle', { cx: p.x.toFixed(1), cy: p.y.toFixed(1), r: (1.2 + Math.random() * 1.6).toFixed(1), fill: Math.random() < 0.6 ? '#ffffff' : '#9fe8ff' }, sparks);
      const dx = (Math.random() - 0.5) * 50, fall = 30 + Math.random() * 50;
      s.animate([{ opacity: 1, transform: 'translate(0px, 0px)' }, { opacity: 0.9, transform: `translate(${(dx * 0.5).toFixed(1)}px, ${(fall * 0.2).toFixed(1)}px)`, offset: 0.35 },
        { opacity: 0, transform: `translate(${dx.toFixed(1)}px, ${fall.toFixed(1)}px)` }], { duration: 450 + Math.random() * 350, easing: 'ease-in', fill: 'forwards' })
        .finished.then(() => { s.remove(); live--; }, () => { s.remove(); live--; });
    };
    (function frame() {
      if (!alive) return;
      const origin = stage.getBoundingClientRect();
      for (const t of trails) {
        const r = t.piece.getBoundingClientRect();
        const here = { x: r.left - origin.left + r.width / 2, y: r.top - origin.top + r.height / 2 };
        t.history.push(here);
        if (t.history.length > 14) t.history.shift();
        const d = jag(t.history);
        t.halo.setAttribute('d', d); t.glow.setAttribute('d', d); t.core.setAttribute('d', d);
        for (const strand of t.strands) strand.setAttribute('d', jag(t.history, 1.4));
        let f = '';
        for (let i = 1; i < t.history.length - 1; i++) if (Math.random() < 0.4) f += fork(t.history[i]);
        t.forks.setAttribute('d', f); t.forkGlow.setAttribute('d', f);
        // the halo breathes a little, like a live arc
        t.halo.setAttribute('opacity', (0.35 + Math.random() * 0.3).toFixed(2));
        if (Math.random() < 0.8) spark(here);
        if (Math.random() < 0.4 && t.history.length > 3) spark(t.history[Math.floor(Math.random() * (t.history.length - 1))]);
      }
      raf = requestAnimationFrame(frame);
    })();
    return () => {
      alive = false; cancelAnimationFrame(raf);
      for (const t of trails) t.piece.style.filter = t.filter;
      group.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).finished
        .then(() => group.remove(), () => group.remove());
    };
  }

  // Denziman: on contact the last bolt from the storm has just hit; sparks burst from the landing points, the bay
  // blacks out and becomes a circuit board ("Hangar becomes the board"), the current draws the key's emblem on the
  // back wall in traces ("Emblem in traces"), then surges out of the joint and outlines the whole finished mecha in
  // electricity, every part still to come included ("Surge through the robot"), until the lights come back.
  function sparkBurst(ctx) {
    const ride = dzRide;
    dzRide = null;
    const layers = [residualCrackle(ctx), sparkRing(ctx), blackoutReboot(ctx), circuitBay(ctx), dzEmblemWall(ctx), dzSurge(ctx)];
    // with no storm overhead (the key shown without its click), the old bolt from the ceiling lights stands in
    if (ride && ride.hand) layers.push(dzRideOut(ride, 1000, DZL.start + DZE.at + 400));
    else { layers.push(lightningStrike(ctx)); if (ride) layers.push(dzRideOut(ride, 600)); }
    // Return when every layer has finished, so the HQ waits before redrawing the robot.
    return Promise.allSettled(layers);
  }

  // Denziman landing timing: the bay goes dark almost at once and stays dark while the board spreads, the emblem
  // draws and the surge outlines the robot; then the light banks come back. Times in ms after contact.
  const DZL = { start: 120, dark: 4600, reboot: 760 };
  const DZE = { at: 1250, frame: 1000, bolt: 2500 };      // the emblem on the back wall
  const DZS = { at: 2350, spread: 1500 };                  // the surge round the mecha
  // the Denziman key's face (keys/vector-keys.js), in key units (240 x 260)
  const DZ_KEY = {
    frame: 'M64 10 H176 L230 64 V196 L176 250 H64 L10 196 V64 Z',
    emblem: 'M140 40 L82 122 L114 122 L92 176 L164 96 L130 96 L158 40 Z',
    lines: ['M44 70 H60 L72 82 V118', 'M46 140 H66 L78 152', 'M196 64 V96 L184 108', 'M200 128 V160 L188 172', 'M58 100 H70', 'M170 40 V60'],
    pads: [[44, 70], [46, 140], [196, 64], [200, 128], [58, 100], [170, 40]],
  };
  const DZ_KS = 1.15, DZ_KC = [200, 250];   // the emblem's size and centre on the back wall (bay units)
  const dzKeyToBay = ([x, y]) => [DZ_KC[0] + (x - 120) * DZ_KS, DZ_KC[1] + (y - 130) * DZ_KS];

  // Hangar becomes the board: in the dark, main buses run from the joint down to the floor and up to the ceiling and
  // out to both walls; traces branch off them at right angles all over the walls, each ending in a part on the board
  // (a chip, a light or a contact) that lights when the first pulse reaches it; four feed the emblem's corners. A
  // faint grid of pads shows on the walls and pulses keep running out along every trace until the lights come back.
  function circuitBay({ robot, bbox }) {
    const { bay, vb } = bayBox(robot);
    const room = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none', fill: 'none', 'stroke-linecap': 'square', 'stroke-linejoin': 'miter' });
    bay.insertBefore(room, robot);
    const anims = [];
    const lightsOn = DZL.start + DZL.dark;
    const pid = randomId('dz-pads-');
    const pat = svgEl('pattern', { id: pid, width: 20, height: 20, patternUnits: 'userSpaceOnUse' }, svgEl('defs', {}, room));
    svgEl('circle', { cx: 10, cy: 10, r: 1.2, fill: '#2fbfff' }, pat);
    const pads = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: `url(#${pid})`, opacity: 0 }, room);
    anims.push(pads.animate([{ opacity: 0 }, { opacity: 0.22, offset: 0.2 }, { opacity: 0.22, offset: 0.88 }, { opacity: 0 }], { duration: lightsOn - 200, delay: 200, fill: 'forwards' }));
    const glowG = svgEl('g', {}, room), traceG = svgEl('g', {}, room), pulseG = svgEl('g', {}, room), partG = svgEl('g', {}, room);
    glowG.style.filter = 'blur(3px)';
    const cx = bbox.x + bbox.width / 2, cy = bbox.y + bbox.height / 2;
    const L = vb.x + 10, R = vb.x + vb.width - 10, T = vb.y + 34, B = vb.y + vb.height - 16;
    const clampX = x => Math.max(L, Math.min(R, x)), clampY = y => Math.max(T, Math.min(B, y));
    const lenOf = pts => pts.reduce((s, p, j) => j ? s + Math.hypot(p[0] - pts[j - 1][0], p[1] - pts[j - 1][1]) : 0, 0);
    // one trace: drawn from its start at delay, at speed px/ms; returns when it arrives and its geometry
    function trace(pts, delay, speed, bus, part) {
      const d = dzPath(pts), len = lenOf(pts), grow = Math.max(160, len / speed);
      const glow = svgEl('path', { d, stroke: '#2fbfff', 'stroke-width': bus ? 11 : 7, opacity: bus ? 0.65 : 0.5, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, glowG);
      const core = svgEl('path', { d, stroke: bus ? '#efffff' : '#bfeeff', 'stroke-width': bus ? 3 : 1.8, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, traceG);
      for (const p of [glow, core]) anims.push(p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: grow, delay, easing: bus ? 'linear' : 'cubic-bezier(.2,.6,.3,1)', fill: 'forwards' }));
      // pulses of current keep running out along it while the bay is dark, not in step with each other
      const travel = 420 + len * (bus ? 0.9 : 1.3), seg = bus ? 8 : 12;
      let first = 0;
      for (let at = delay + grow + Math.random() * 300; at + travel < lightsOn; at += travel * (0.45 + Math.random() * 0.7)) {
        if (!first) first = at + travel;
        const p = svgEl('path', { d, stroke: '#ffffff', 'stroke-width': bus ? 3.6 : 3, pathLength: 100, 'stroke-dasharray': `${seg} 300`, 'stroke-dashoffset': seg }, pulseG);
        anims.push(p.animate([{ strokeDashoffset: seg }, { strokeDashoffset: -100 }], { duration: travel, delay: at, easing: 'ease-in', fill: 'forwards' }));
      }
      if (part != null) endPart(pts[pts.length - 1], part, delay + grow, first || delay + grow);
      return { pts, len, arrive: delay + grow, speed: len / grow, delay };
    }
    // a part where a trace ends: it shows dark when the trace reaches it, and lights with the first pulse
    function endPart([ex, ey], kind, shown, first) {
      const part = svgEl('g', { opacity: 0 }, partG);
      part.style.transformBox = 'view-box'; part.style.transformOrigin = `${ex.toFixed(1)}px ${ey.toFixed(1)}px`;
      const lamps = [];
      if (kind === 0) {
        for (let p = 0; p < 3; p++) {
          const px = ex - 9 + p * 9;
          svgEl('path', { d: `M${px.toFixed(1)} ${(ey - 9).toFixed(1)} V${(ey - 6).toFixed(1)} M${px.toFixed(1)} ${(ey + 6).toFixed(1)} V${(ey + 9).toFixed(1)}`, stroke: '#8fd8f5', 'stroke-width': 1.6 }, part);
        }
        svgEl('rect', { x: ex - 13, y: ey - 6, width: 26, height: 12, rx: 2, fill: '#06101c', stroke: '#5fb8e0', 'stroke-width': 1.4 }, part);
        lamps.push(svgEl('rect', { x: ex - 8, y: ey - 1.5, width: 16, height: 3, rx: 1.5, fill: '#4dcfff', opacity: 0 }, part));
      } else if (kind === 1) {
        const halo = svgEl('circle', { cx: ex, cy: ey, r: 13, fill: '#4dcfff', opacity: 0 }, part);
        halo.style.filter = 'blur(5px)';
        svgEl('circle', { cx: ex, cy: ey, r: 5.5, fill: '#06101c', stroke: '#5fb8e0', 'stroke-width': 1.4 }, part);
        lamps.push(halo, svgEl('circle', { cx: ex, cy: ey, r: 3.6, fill: '#efffff', opacity: 0 }, part));
      } else {
        svgEl('circle', { cx: ex, cy: ey, r: 6, stroke: '#5fb8e0', 'stroke-width': 2 }, part);
        lamps.push(svgEl('circle', { cx: ex, cy: ey, r: 3, fill: '#efffff', opacity: 0 }, part));
      }
      anims.push(part.animate([{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1.4)', offset: 0.5 }, { opacity: 1, transform: 'scale(1)' }],
        { duration: 240, delay: shown - 40, fill: 'forwards' }));
      const litFor = Math.max(200, lightsOn - first);
      for (const l of lamps) anims.push(l.animate(kind === 1
        // the lights flicker on their own once lit
        ? [{ opacity: 0 }, { opacity: 1, offset: 0.06 }, ...Array.from({ length: 3 }, () => Math.random()).sort((a, b) => a - b).map(o => ({ opacity: 0.35 + Math.random() * 0.4, offset: 0.1 + o * 0.85 })), { opacity: 1 }]
        : [{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1 }], { duration: litFor, delay: first, fill: 'forwards' }));
    }
    // the buses: down to the floor and up to the ceiling, then out to both walls
    const c = 14, t0 = DZL.start + 80, busSpeed = 0.55;
    const buses = [];
    for (const yEnd of [B, T]) for (const xEnd of [L, R]) buses.push(trace(dzChamfer([[cx, cy], [cx, yEnd], [xEnd, yEnd]], c), t0, busSpeed, true));
    // a point on a bus a share of the way along, and when the current gets there
    const along = (bus, u) => {
      const p = dzPoly(bus.pts), q = p.at(p.L * u);
      return { x: q.x, y: q.y, tx: q.tx, ty: q.ty, at: bus.delay + (p.L * u) / bus.speed };
    };
    // branches off the buses, at right angles, out over the walls, with a part at the end of each
    let k = 0;
    for (const bus of buses) for (let n = 0; n < 7; n++) {
      const u = 0.12 + (n / 7) * 0.84 + Math.random() * 0.06, o = along(bus, Math.min(0.98, u));
      // leave the bus at right angles, toward the middle of the wall it runs along
      let dir = [-o.ty, o.tx];
      if ((dir[0] * (200 - o.x) + dir[1] * (vb.y + vb.height / 2 - o.y)) < 0) dir = [-dir[0], -dir[1]];
      let x = o.x, y = o.y, horizontal = Math.abs(dir[0]) > Math.abs(dir[1]);
      const sx = Math.sign(dir[0]) || (Math.random() < 0.5 ? -1 : 1), sy = Math.sign(dir[1]) || (Math.random() < 0.5 ? -1 : 1);
      const pts = [[x, y]];
      const steps = 2 + Math.floor(Math.random() * 3);
      for (let j = 0; j < steps; j++) {
        const reach = 24 + Math.random() * 60;
        if (horizontal) x = clampX(x + (j ? (Math.random() < 0.75 ? sx : -sx) : sx) * reach); else y = clampY(y + (j ? (Math.random() < 0.75 ? sy : -sy) : sy) * reach);
        pts.push([x, y]);
        horizontal = !horizontal;
      }
      trace(dzChamfer(pts, 7), o.at, 0.35, false, k++ % 3);
    }
    // four feed the emblem's corners from the nearest bus
    const corners = [[10, 64], [230, 64], [10, 196], [230, 196]].map(dzKeyToBay);
    corners.forEach(([ex, ey], i) => {
      const bus = buses[(ey > cy ? 0 : 2) + (ex > cx ? 1 : 0)];
      const o = along(bus, 0.3 + Math.random() * 0.15);
      trace(dzChamfer([[o.x, o.y], [o.x, ey], [ex, ey]], 8), o.at, 0.45, false);
    });
    // the board glows in the dark and fades as the lights come back on
    anims.push(room.animate([{ opacity: 1 }, { opacity: 1, offset: lightsOn / (lightsOn + 500) }, { opacity: 0 }], { duration: lightsOn + 500, fill: 'forwards' }));
    return Promise.allSettled(anims.map(a => a.finished)).then(() => room.remove());
  }

  // Emblem in traces: the key's face drawn large on the back wall as circuit traces: the frame as a double trace,
  // the key's six lines with their pads, then the bolt, which fills with gold light. It holds until the lights come
  // back.
  function dzEmblemWall({ robot }) {
    const { bay } = bayBox(robot);
    const wall = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none', fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
    bay.insertBefore(wall, robot);
    const em = svgEl('g', { transform: `translate(${(DZ_KC[0] - 120 * DZ_KS).toFixed(1)} ${(DZ_KC[1] - 130 * DZ_KS).toFixed(1)}) scale(${DZ_KS})` }, wall);
    const glowG = svgEl('g', {}, em), coreG = svgEl('g', {}, em);
    glowG.style.filter = 'blur(2.5px)';
    const anims = [], lightsOn = DZL.start + DZL.dark, t0 = DZL.start + DZE.at;
    const draw = (d, delay, dur, width = 1.8, extra = {}) => {
      const g = svgEl('path', { d, stroke: DZ_BLUE, 'stroke-width': width * 3.5, opacity: 0.55, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1, ...extra }, glowG);
      const c = svgEl('path', { d, stroke: '#dff8ff', 'stroke-width': width, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1, ...extra }, coreG);
      for (const p of [g, c]) anims.push(p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: dur, delay, easing: 'cubic-bezier(.3,.5,.3,1)', fill: 'forwards' }));
      return c;
    };
    // the frame, twice: the outer trace and an inner one a little inside it
    draw(DZ_KEY.frame, t0, DZE.frame, 2.2);
    draw(DZ_KEY.frame, t0 + 180, DZE.frame, 1.3, { transform: 'translate(120 130) scale(.9) translate(-120 -130)' });
    // the six lines, each at its own moment, and a pad that pops at the start of each
    DZ_KEY.lines.forEach((d, i) => {
      const at = t0 + 500 + Math.random() * 700;
      draw(d, at, 420, 1.6);
      const [px, py] = DZ_KEY.pads[i];
      const pad = svgEl('circle', { cx: px, cy: py, r: 4, fill: DZ_PALE, opacity: 0 }, coreG);
      pad.style.transformBox = 'fill-box'; pad.style.transformOrigin = 'center';
      anims.push(pad.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.5)', offset: 0.5 }, { opacity: 0.9, transform: 'scale(1)' }], { duration: 260, delay: at + 380, fill: 'both' }));
    });
    // the bolt: traced, then filled with gold light that flares once and settles
    const boltAt = DZL.start + DZE.bolt;
    draw(DZ_KEY.emblem, boltAt - 450, 450, 2);
    const fill = svgEl('path', { d: DZ_KEY.emblem, fill: '#ffcb57', opacity: 0 }, em);
    fill.style.filter = 'drop-shadow(0 0 6px #ffcb57)';
    anims.push(fill.animate([{ opacity: 0, fill: '#ffffff' }, { opacity: 1, fill: '#ffffff', offset: 0.12 }, { opacity: 0.85, fill: '#ffcb57', offset: 0.4 }, { opacity: 0.85, fill: '#ffcb57' }],
      { duration: lightsOn - boltAt, delay: boltAt, fill: 'both' }));
    const halo = svgEl('circle', { cx: 120, cy: 108, r: 70, fill: '#ffcb57', opacity: 0 }, em);
    halo.style.filter = 'blur(18px)';
    anims.push(halo.animate([{ opacity: 0 }, { opacity: 0.55, offset: 0.1 }, { opacity: 0.25 }], { duration: lightsOn - boltAt, delay: boltAt, fill: 'both' }));
    anims.push(wall.animate([{ opacity: 1 }, { opacity: 1, offset: lightsOn / (lightsOn + 700) }, { opacity: 0 }], { duration: lightsOn + 700, fill: 'forwards' }));
    return Promise.allSettled(anims.map(a => a.finished)).then(() => wall.remove());
  }

  // Surge through the robot: the current runs out of the joint along the outline of the whole finished mecha, every
  // part still to come included, so the first part shows what the robot will become. Each part lights when the surge
  // reaches it (nearest the joint first), then the outline hums, with current crawling along it, until the lights
  // come back, and fades as they do.
  function dzSurge({ robot, bbox }) {
    const list = (root.SentaiRobot && root.SentaiRobot.shapes) || [];
    if (!list.length) return Promise.resolve();
    const g = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none', fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, robot);
    const glowG = svgEl('g', {}, g), coreG = svgEl('g', {}, g), runG = svgEl('g', {}, g);
    glowG.style.filter = 'blur(2.5px)';
    const anims = [], lightsOn = DZL.start + DZL.dark, t0 = DZL.start + DZS.at;
    const jx = bbox.x + bbox.width / 2, jy = bbox.y + bbox.height / 2;
    const items = list.map(({ n, d }) => {
      const nodes = d.map(path => ({
        glow: svgEl('path', { d: path, stroke: DZ_BLUE, 'stroke-width': 4.5, opacity: 0.8, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, glowG),
        core: svgEl('path', { d: path, stroke: DZ_WHITE, 'stroke-width': 1.2, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, coreG),
      }));
      let bx = 0, by = 0, size = 0;
      for (const { core } of nodes) {
        const b = core.getBBox ? core.getBBox() : { x: jx, y: jy, width: 0, height: 0 };
        const a = b.width * b.height + 1;
        bx += (b.x + b.width / 2) * a; by += (b.y + b.height / 2) * a; size += a;
      }
      return { n, nodes, dist: Math.hypot(bx / size - jx, by / size - jy) };
    });
    const far = Math.max(1, ...items.map(i => i.dist));
    for (const it of items) {
      const at = t0 + (it.dist / far) * DZS.spread + Math.random() * 120;
      for (const { glow, core } of it.nodes) for (const p of [glow, core]) {
        anims.push(p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 380, delay: at, easing: 'ease-out', fill: 'forwards' }));
      }
      // a flash on the part as the surge reaches it
      anims.push(it.nodes[0].core.animate([{ strokeWidth: 1.2 }, { strokeWidth: 3 }, { strokeWidth: 1.2 }], { duration: 300, delay: at + 300 }));
      // current crawling along the part's biggest outline until the lights come back
      const run = svgEl('path', { d: it.nodes[0].core.getAttribute('d'), stroke: '#ffffff', 'stroke-width': 2.4, pathLength: 1, 'stroke-dasharray': '0.12 0.88', 'stroke-dashoffset': 0.12, opacity: 0 }, runG);
      const loop = 700 + Math.random() * 600, from = at + 380, turns = Math.max(1, Math.floor((lightsOn - from) / loop));
      anims.push(run.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: from, fill: 'both' }));
      anims.push(run.animate([{ strokeDashoffset: 0.12 }, { strokeDashoffset: -0.88 }], { duration: loop, delay: from, iterations: turns, easing: 'linear' }));
    }
    // the outline hums: bright, with uneven dips, then fades as the lights come back
    const hum = [{ opacity: 1, offset: 0 }];
    Array.from({ length: 6 }, () => Math.random()).sort((a, b) => a - b).forEach((o, i) => hum.push({ opacity: i % 2 ? 1 : 0.55 + Math.random() * 0.25, offset: 0.05 + o * 0.85 }));
    hum.push({ opacity: 1, offset: 1 });
    anims.push(g.animate(hum, { duration: lightsOn - t0 - DZS.spread, delay: t0 + DZS.spread }));
    anims.push(g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: DZL.reboot + 500, delay: lightsOn, easing: 'ease-in', fill: 'forwards' }));
    return Promise.allSettled(anims.map(a => a.finished)).then(() => g.remove());
  }

  // Denziman: the finale. The bay blacks out (the robot stays lit), then the ceiling lights come back on one bank
  // at a time, left to right, as the power is restored.
  function blackoutReboot({ robot }) {
    const { bay, vb } = bayBox(robot);
    const room = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    bay.insertBefore(room, robot);
    const dark = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: '#01040a', opacity: 0 }, room);
    const { start, dark: hold, reboot } = DZL, total = hold + reboot, o = ms => ms / total;
    const step = 'steps(1, end)';
    const anims = [dark.animate([
      { opacity: 0, easing: step }, { opacity: 0.92, offset: 0.004, easing: step }, { opacity: 0.92, offset: o(hold), easing: step },
      { opacity: 0.62, offset: o(hold + reboot * 0.18), easing: step }, { opacity: 0.8, offset: o(hold + reboot * 0.28), easing: step }, { opacity: 0.35, offset: o(hold + reboot * 0.52), easing: step },
      { opacity: 0.5, offset: o(hold + reboot * 0.6), easing: step }, { opacity: 0.12, offset: o(hold + reboot * 0.82), easing: step }, { opacity: 0, easing: step },
    ], { duration: total, delay: start, fill: 'both' })];
    // the ceiling light banks, in the same places as the bay's own lights
    const xs = [120, 280];
    for (let x = 120 - 220; x - 30 > vb.x; x -= 220) xs.push(x);
    for (let x = 280 + 220; x + 30 < vb.x + vb.width; x += 220) xs.push(x);
    xs.sort((a, b) => a - b).forEach((x, i) => {
      const bank = svgEl('g', { opacity: 0 }, room);
      svgEl('rect', { x: x - 36, y: 16, width: 72, height: 18, rx: 4, fill: '#bfeeff' }, bank).style.filter = 'blur(4px)';
      svgEl('rect', { x: x - 30, y: 21, width: 60, height: 9, rx: 3, fill: '#ffffff' }, bank);
      svgEl('path', { d: `M${x - 28} 30 L${x + 28} 30 L${x + 110} ${vb.y + vb.height} L${x - 110} ${vb.y + vb.height} Z`, fill: '#cfefff', opacity: 0.16 }, bank);
      anims.push(bank.animate([{ opacity: 0, easing: step }, { opacity: 1, offset: 0.1, easing: step }, { opacity: 0.3, offset: 0.2, easing: step }, { opacity: 1, offset: 0.3, easing: step }, { opacity: 0, easing: step }],
        { duration: 700, delay: start + hold + i * 90, fill: 'forwards' }));
    });
    return Promise.allSettled(anims.map(a => a.finished)).then(() => room.remove());
  }

  // Denziman: a jagged bolt drops from the ceiling lights onto the part as it locks in (drawn in the bay's units).
  function lightningStrike({ robot, bbox }) {
    const bay = robot.ownerSVGElement || robot;
    const cx = bbox.x + bbox.width / 2, top = bbox.y + Math.min(bbox.height * 0.3, 30);
    const group = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, bay);
    const startX = cx + (Math.random() < 0.5 ? -1 : 1) * (40 + Math.random() * 50), startY = 24;
    const pts = [[startX, startY]], steps = 9;
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      pts.push([startX + (cx - startX) * t + (Math.random() - 0.5) * 34, startY + (top - startY) * t]);
    }
    pts.push([cx, top]);
    const d = 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
    const k = 3 + Math.floor(Math.random() * 3), [bx, by] = pts[k];
    const branch = `M${bx.toFixed(1)} ${by.toFixed(1)} L${(bx + (Math.random() - 0.5) * 50).toFixed(1)} ${(by + 26).toFixed(1)} L${(bx + (Math.random() - 0.5) * 70).toFixed(1)} ${(by + 52).toFixed(1)}`;
    svgEl('path', { d: d + ' ' + branch, stroke: '#4dcfff', 'stroke-width': 14, opacity: 0.45 }, group);
    svgEl('path', { d, stroke: '#efffff', 'stroke-width': 4.5 }, group);
    svgEl('path', { d: branch, stroke: '#dff8ff', 'stroke-width': 2.2 }, group);
    const hit = svgEl('circle', { cx, cy: top, r: 18, fill: '#efffff' }, group);
    hit.style.filter = 'drop-shadow(0 0 10px #4dcfff)';
    return group.animate([{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 0.25, offset: 0.3 }, { opacity: 1, offset: 0.45 }, { opacity: 0 }],
      { duration: 340, easing: 'linear', fill: 'forwards' }).finished.then(() => group.remove(), () => group.remove());
  }

  // Denziman: small arcs crawl over the part for about a third of a second after it lands, then die out.
  function residualCrackle({ robot, bbox }) {
    const group = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, robot);
    const glow = svgEl('path', { stroke: '#4dcfff', 'stroke-width': 5, opacity: 0.6 }, group);
    const core = svgEl('path', { stroke: '#efffff', 'stroke-width': 1.6 }, group);
    const start = performance.now(), life = 340;
    let last = 0, finish;
    const done = new Promise(resolve => { finish = resolve; });
    (function frame(now) {
      const t = (now - start) / life;
      if (t >= 1) { group.remove(); finish(); return; }
      if (now - last > 45) {
        last = now;
        let d = '';
        for (let n = 0; n < 3; n++) {
          let x = bbox.x + Math.random() * bbox.width, y = bbox.y + Math.random() * bbox.height;
          d += `M${x.toFixed(1)} ${y.toFixed(1)}`;
          for (let s = 0; s < 4; s++) {
            x += (Math.random() - 0.5) * 12; y += (Math.random() < 0.5 ? -1 : 1) * (5 + Math.random() * 7);
            d += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
          }
        }
        glow.setAttribute('d', d); core.setAttribute('d', d);
        group.setAttribute('opacity', (1 - t * t).toFixed(2));
      }
      requestAnimationFrame(frame);
    })(start);
    return done;
  }

  function sparkRing({ robot, bbox, sides }) {
    const group = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none', fill: 'none', 'stroke-linecap': 'round' }, robot);
    const centers = sides.map(side => ({ x: bbox.x + bbox.width * (0.5 + side * 0.25), y: bbox.y + bbox.height / 2 }));
    const reach = Math.max(26, Math.min(60, Math.max(bbox.width, bbox.height) * 0.45));
    const parts = [];
    for (const c of centers) {
      const flash = svgEl('circle', { cx: c.x, cy: c.y, r: reach * 0.55, fill: '#efffff', stroke: 'none' }, group);
      flash.style.transformBox = 'fill-box'; flash.style.transformOrigin = 'center';
      parts.push(flash.animate([{ opacity: 0.9, transform: 'scale(.5)' }, { opacity: 0, transform: 'scale(1.3)' }],
        { duration: 240, easing: 'ease-out', fill: 'forwards' }));
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + Math.random() * 0.4, r0 = reach * 0.3, r1 = reach * (0.8 + Math.random() * 0.4);
        const mid = (r0 + r1) / 2, kink = (Math.random() - 0.5) * 0.5;
        const p = (r, k) => `${(c.x + Math.cos(a + k) * r).toFixed(1)} ${(c.y + Math.sin(a + k) * r).toFixed(1)}`;
        const d = `M${p(r0, 0)} L${p(mid, kink)} L${p(r1, 0)}`;
        const spark = svgEl('g', {}, group);
        svgEl('path', { d, stroke: '#4dcfff', 'stroke-width': 6, opacity: 0.6 }, spark);
        svgEl('path', { d, stroke: '#efffff', 'stroke-width': 2.2 }, spark);
        parts.push(spark.animate([{ opacity: 1, strokeDashoffset: 0 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }],
          { duration: 300 + Math.random() * 120, delay: Math.random() * 60, easing: 'ease-out', fill: 'forwards' }));
      }
    }
    return Promise.allSettled(parts.map(a => a.finished)).then(() => group.remove());
  }

  // Denziman upgrade (Axel, 2026-12-12; picks "One charge, no laps", "Storm over the page", "Circuit board comes
  // alive", "Brighter lightning flight", "Richer blackout"). One current still runs through the whole sequence.
  // Click: a storm rolls in over the page, a branching bolt comes down out of it onto the key, the current spreads
  // out from the key as a circuit board with parts on it, the board feeds the current back into the key in one long
  // charge (no counted laps), and the key discharges as the storm clears.
  const DZ_BLUE = '#4dcfff', DZ_WHITE = '#efffff', DZ_PALE = '#dff8ff', DZ_DEEP = '#2fbfff';
  const DZC = { storm: 1700, board: 1500, charge: 2700, out: 1100 };
  // The key's six etched lines (keys/vector-keys.js), each carried on across the enamel's gaps to the bolt.
  const DZ_FEEDS = [
    'M44 70 H60 L72 82 V118 L80 111 L79 119 L86 116',
    'M46 140 H66 L78 152 L85 146 L83 155 L100 153',
    'M196 64 V96 L184 108 L172 114 L173 103 L154 107',
    'M200 128 V160 L188 172 L176 164 L170 170 L160 150 L152 140 L140 126',
    'M58 100 H70 L76 94 L78 104 L98 104',
    'M170 40 V60 L162 66 L166 72 L144 74',
  ];
  // the old discharge, sparks fanning out across and past the rim from the bolt
  const DZ_FORKS = [
    'M184 108 L172 114 L173 103 L154 107 L192 80 L188 94 L220 68 L216 83 L266 45',
    'M220 68 L227 45 L236 52 L250 16',
    'M140 46 L116 29 L118 40 L87 17 L92 26 L54 -12',
    'M100 164 L70 151 L75 162 L40 144 L44 156 L-24 123',
    'M40 144 L18 166 L19 155 L-8 177',
  ];

  // A lightning channel from a to b: the line is split again and again and each new midpoint pushed sideways by
  // a shrinking amount, so it wanders the way real lightning does.
  function dzBolt(ax, ay, bx, by, rough, depth = 5) {
    let pts = [[ax, ay], [bx, by]], r = rough;
    for (let d = 0; d < depth; d++) {
      const next = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
        const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, off = (Math.random() - 0.5) * r;
        next.push([(x0 + x1) / 2 - dy / len * off, (y0 + y1) / 2 + dx / len * off], pts[i]);
      }
      pts = next; r *= 0.55;
    }
    return pts;
  }
  const dzPath = pts => 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
  // A main channel and its branches; some branches fork again.
  function dzTree(ax, ay, bx, by, rough, count) {
    const main = dzBolt(ax, ay, bx, by, rough), branches = [];
    const len = Math.hypot(bx - ax, by - ay), heading = Math.atan2(by - ay, bx - ax);
    for (let k = 0; k < count; k++) {
      const [sx, sy] = main[Math.floor(main.length * (0.12 + Math.random() * 0.6))];
      const a = heading + (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.6), l = len * (0.16 + Math.random() * 0.24);
      const b = dzBolt(sx, sy, sx + Math.cos(a) * l, sy + Math.sin(a) * l, l * 0.35, 4);
      branches.push(b);
      if (Math.random() < 0.6) {
        const [tx, ty] = b[Math.floor(b.length * (0.3 + Math.random() * 0.4))];
        const a2 = a + (Math.random() < 0.5 ? -1 : 1) * (0.4 + Math.random() * 0.5), l2 = l * (0.35 + Math.random() * 0.3);
        branches.push(dzBolt(tx, ty, tx + Math.cos(a2) * l2, ty + Math.sin(a2) * l2, l2 * 0.35, 3));
      }
    }
    return { main, branches };
  }
  // An irregular flicker: bright and dim at uneven moments, never on a count.
  function dzFlicker(n, lo = 0.15, hi = 1) {
    const f = [{ opacity: 0 }], cuts = Array.from({ length: n }, () => Math.random()).sort((a, b) => a - b);
    cuts.forEach((c, i) => f.push({ opacity: i % 2 ? lo + Math.random() * 0.2 : hi * (0.7 + Math.random() * 0.3), offset: 0.04 + c * 0.9 }));
    f.push({ opacity: 0 });
    return f;
  }

  // The storm: the page darkens round the key, two banks of cloud roll in across the top of the window and meet
  // over it, with sheet lightning glowing inside them.
  function dzStorm(page, kx, ky, box, vw, vh) {
    const anims = [], keep = a => (anims.push(a), a);
    const g = svgEl('g', {}, page);
    const hole = Math.max(46, box.width * 0.75);
    const veil = svgEl('path', {
      d: `M0 0 H${vw} V${vh} H0 Z M${(kx - hole).toFixed(1)} ${ky.toFixed(1)} a${hole.toFixed(1)} ${hole.toFixed(1)} 0 1 0 ${(2 * hole).toFixed(1)} 0 a${hole.toFixed(1)} ${hole.toFixed(1)} 0 1 0 ${(-2 * hole).toFixed(1)} 0 Z`,
      'fill-rule': 'evenodd', fill: '#03081a', opacity: 0 }, g);
    veil.style.filter = 'blur(10px)';
    keep(veil.animate([{ opacity: 0 }, { opacity: 0.6 }], { duration: DZC.storm, easing: 'ease-in-out', fill: 'forwards' }));
    const gid = randomId('dz-sky-');
    const grad = svgEl('linearGradient', { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 }, svgEl('defs', {}, g));
    svgEl('stop', { offset: 0, 'stop-color': '#050b1c', 'stop-opacity': 0.9 }, grad);
    svgEl('stop', { offset: 1, 'stop-color': '#050b1c', 'stop-opacity': 0 }, grad);
    const sky = svgEl('rect', { x: 0, y: 0, width: vw, height: vh * 0.42, fill: `url(#${gid})`, opacity: 0 }, g);
    keep(sky.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DZC.storm, easing: 'ease-in', fill: 'forwards' }));
    // the cloud base sits a little above the key, but always in the top part of the window
    const base = Math.max(vh * 0.12, Math.min(vh * 0.3, ky - Math.max(90, box.height * 0.5)));
    const puff = Math.max(34, Math.min(vw, vh) * 0.09);
    const banks = [-1, 1].map(side => {
      const bank = svgEl('g', { opacity: 0 }, g);
      bank.style.transformBox = 'view-box'; bank.style.transformOrigin = '0px 0px';
      const from = side < 0 ? -20 : vw + 20, to = side < 0 ? kx + puff * 0.6 : kx - puff * 0.6;
      const span = Math.abs(to - from), n = Math.max(6, Math.round(span / (puff * 0.9)));
      for (let i = 0; i < n; i++) {
        const x = from + (to - from) * (i / (n - 1)) + (Math.random() - 0.5) * puff * 0.5;
        const rx = puff * (0.9 + Math.random() * 0.8), ry = rx * (0.5 + Math.random() * 0.2);
        const y = base - ry * 0.4 - Math.random() * puff * 0.9;
        const body = svgEl('ellipse', { cx: x, cy: y, rx, ry, fill: '#1b2640' }, bank);
        body.style.filter = `blur(${Math.round(puff * 0.1)}px)`;
        const top = svgEl('ellipse', { cx: x - rx * 0.15, cy: y - ry * 0.35, rx: rx * 0.7, ry: ry * 0.5, fill: '#3a4a6c', opacity: 0.7 }, bank);
        top.style.filter = `blur(${Math.round(puff * 0.14)}px)`;
      }
      // a dark underside, so the base reads as heavy
      const under = svgEl('ellipse', { cx: (from + to) / 2, cy: base, rx: span / 2 + puff, ry: puff * 0.5, fill: '#0b1226', opacity: 0.85 }, bank);
      under.style.filter = `blur(${Math.round(puff * 0.25)}px)`;
      const shift = side < 0 ? -span - puff : span + puff;
      keep(bank.animate([{ opacity: 0, transform: `translate(${shift.toFixed(1)}px, 0px)` }, { opacity: 1, transform: 'translate(0px, 0px)' }],
        { duration: DZC.storm, easing: 'cubic-bezier(.25,.6,.3,1)', fill: 'forwards' }));
      return { bank, shift };
    });
    // sheet lightning: soft glows inside the clouds, at uneven moments
    for (let i = 0; i < 5; i++) {
      const x = kx + (Math.random() - 0.5) * Math.min(vw * 0.8, puff * 10), y = base - puff * (0.3 + Math.random() * 0.8);
      const glow = svgEl('ellipse', { cx: x, cy: y, rx: puff * (1 + Math.random()), ry: puff * 0.6, fill: '#bfe6ff', opacity: 0 }, g);
      glow.style.filter = `blur(${Math.round(puff * 0.4)}px)`;
      keep(glow.animate(dzFlicker(2 + Math.floor(Math.random() * 3), 0.05, 0.55), { duration: 700 + Math.random() * 500, delay: 500 + Math.random() * (DZC.storm - 500), fill: 'forwards' }));
    }
    function strike() {
      const sx = kx + (Math.random() - 0.5) * Math.min(vw * 0.25, 160), len = Math.hypot(kx - sx, ky - base);
      const tree = dzTree(sx, base, kx, ky, len * 0.32, 4 + Math.floor(Math.random() * 2));
      const bolt = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0 }, page);
      const all = [tree.main, ...tree.branches];
      const halo = svgEl('path', { d: all.map(dzPath).join(' '), stroke: DZ_BLUE, 'stroke-width': 16, opacity: 0.6 }, bolt);
      halo.style.filter = 'blur(6px)';
      svgEl('path', { d: tree.branches.map(dzPath).join(' '), stroke: DZ_PALE, 'stroke-width': 2 }, bolt);
      svgEl('path', { d: dzPath(tree.main), stroke: '#ffffff', 'stroke-width': 4.5 }, bolt);
      // the leader: the bolt feels its way down in jumps before the flash
      const lead = svgEl('path', { d: dzPath(tree.main), stroke: '#9fe0ff', 'stroke-width': 2, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, page);
      lead.setAttribute('fill', 'none');
      const hit = svgEl('circle', { cx: kx, cy: ky, r: Math.max(14, box.width * 0.4), fill: DZ_WHITE, opacity: 0 }, page);
      hit.style.filter = 'blur(6px)';
      const ring = svgEl('circle', { cx: kx, cy: ky, r: Math.max(16, box.width * 0.4), fill: 'none', stroke: DZ_PALE, 'stroke-width': 3, opacity: 0 }, page);
      ring.style.transformBox = 'fill-box'; ring.style.transformOrigin = 'center';
      const flash = svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: '#e8f7ff', opacity: 0 }, page);
      const lit = svgEl('ellipse', { cx: sx, cy: base, rx: puff * 4, ry: puff * 1.2, fill: '#d6efff', opacity: 0 }, g);
      lit.style.filter = `blur(${Math.round(puff * 0.5)}px)`;
      const leadMs = 260, hold = 820;
      const steps = [lead.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: leadMs, easing: 'steps(7, end)', fill: 'forwards' }),
        lead.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, delay: leadMs, fill: 'forwards' }),
        bolt.animate(dzFlicker(5, 0.2, 1), { duration: hold, delay: leadMs, fill: 'forwards' }),
        flash.animate([{ opacity: 0 }, { opacity: 0.75, offset: 0.06 }, { opacity: 0.1, offset: 0.3 }, { opacity: 0.4, offset: 0.42 }, { opacity: 0 }], { duration: 560, delay: leadMs, fill: 'forwards' }),
        lit.animate(dzFlicker(4, 0.1, 0.9), { duration: hold, delay: leadMs, fill: 'forwards' }),
        hit.animate([{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 0.5, offset: 0.6 }, { opacity: 0 }], { duration: hold, delay: leadMs, fill: 'forwards' }),
        ring.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 0.9, transform: 'scale(.5)', offset: 0.05 }, { opacity: 0, transform: 'scale(3.2)' }], { duration: 700, delay: leadMs, easing: 'ease-out', fill: 'forwards' })];
      return Promise.allSettled(steps.map(a => a.finished)).then(() => { bolt.remove(); lead.remove(); hit.remove(); ring.remove(); flash.remove(); lit.remove(); });
    }
    // after the discharge the veil lifts and the sky thins, but the clouds stay for the flight
    let veilAt = 0.6, skyAt = 1;
    function lift() {
      const a = [veil.animate([{ opacity: veilAt }, { opacity: 0 }], { duration: DZC.out, easing: 'ease-in-out', fill: 'forwards' }),
        sky.animate([{ opacity: skyAt }, { opacity: 0.5 }], { duration: DZC.out, fill: 'forwards' })];
      veilAt = 0; skyAt = 0.5;
      return { finished: Promise.allSettled(a.map(x => x.finished)) };
    }
    function clear() {
      const out = [veil.animate([{ opacity: veilAt }, { opacity: 0 }], { duration: DZC.out, easing: 'ease-in-out', fill: 'forwards' }),
        sky.animate([{ opacity: skyAt }, { opacity: 0 }], { duration: DZC.out, fill: 'forwards' }),
        ...banks.map(({ bank, shift }) => bank.animate([{ opacity: 1, transform: 'translate(0px, 0px)' }, { opacity: 0, transform: `translate(${(shift * 0.8).toFixed(1)}px, ${(-puff).toFixed(1)}px)` }],
          { duration: DZC.out, easing: 'ease-in', fill: 'forwards' }))];
      return Promise.allSettled(out.map(a => a.finished));
    }
    return { strike, clear, lift, anims, base, puff };
  }

  // The circuit board: right-angled traces run out from the key's edge across the page, and wherever they end or
  // turn there's a part on the board (chips with their pins, resistors, capacitors, small lights). They come up
  // dark; during the charge the current runs back along the traces into the key and each part lights as it passes.
  function dzBoard(page, box, kx, ky, vw, vh) {
    const g = svgEl('g', { fill: 'none', 'stroke-linecap': 'square', 'stroke-linejoin': 'miter' }, page);
    const glowG = svgEl('g', {}, g), traceG = svgEl('g', {}, g), partG = svgEl('g', {}, g), pulseG = svgEl('g', {}, g);
    glowG.style.filter = 'blur(3px)';
    const unit = Math.max(7, Math.min(16, box.width * 0.16));
    const fx = Math.max(box.width * 3.2, 170), fy = Math.max(box.height * 0.55, 150);
    const pad = unit * 2;   // keeps the parts at the ends of the traces inside the window
    const area = { left: Math.max(pad, kx - fx), right: Math.min(vw - pad, kx + fx), top: Math.max(pad, ky - fy), bottom: Math.min(vh - pad, ky + fy * 0.9) };
    const clampX = x => Math.max(area.left, Math.min(area.right, x)), clampY = y => Math.max(area.top, Math.min(area.bottom, y));
    const fc = [box.left + box.width / 2, box.top + box.height * 130 / 545], frx = box.width * 0.48, fry = box.height * 0.23;
    const traces = [], parts = [];
    const n = 14;
    for (let i = 0; i < n; i++) {
      let a = (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
      // none run straight down, where they would cross the key's own blade
      if (Math.sin(a) > 0.75) a = Math.cos(a) >= 0 ? 0.5 : Math.PI - 0.5;
      let x = fc[0] + Math.cos(a) * frx, y = fc[1] + Math.sin(a) * fry;
      const pts = [[x, y]];
      let horizontal = Math.abs(Math.cos(a)) > 0.45;
      const dirX = Math.sign(Math.cos(a)) || 1, dirY = Math.sign(Math.sin(a)) || 1;
      const segs = 3 + Math.floor(Math.random() * 2);
      for (let k = 0; k < segs; k++) {
        const reach = unit * (2.5 + Math.random() * 4);
        if (horizontal) x = clampX(x + dirX * reach); else y = clampY(y + (k ? (Math.random() < 0.7 ? dirY : -dirY) : dirY) * reach * 0.8);
        // a 45-degree chamfer before the next turn, as on a real board
        const c = unit * 0.6;
        pts.push([x, y]);
        if (k < segs - 1) {
          if (horizontal) { y = clampY(y + dirY * c); x = clampX(x + dirX * c); } else { x = clampX(x + dirX * c); y = clampY(y + dirY * c); }
          pts.push([x, y]);
        }
        horizontal = !horizontal;
      }
      const d = dzPath(pts), len = pts.reduce((s, p, j) => j ? s + Math.hypot(p[0] - pts[j - 1][0], p[1] - pts[j - 1][1]) : 0, 0);
      const delay = Math.random() * 420, grow = 500 + len * 1.2;
      const glow = svgEl('path', { d, stroke: DZ_DEEP, 'stroke-width': 6, opacity: 0.35, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, glowG);
      const core = svgEl('path', { d, stroke: '#8fd8f5', 'stroke-width': 1.6, opacity: 0.55, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, traceG);
      for (const p of [glow, core]) p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: grow, delay, easing: 'cubic-bezier(.3,.5,.3,1)', fill: 'forwards' });
      const tr = { d, len, glow, core, end: pts[pts.length - 1], arrive: delay + grow };
      traces.push(tr);
      // a part at the end of every trace, and now and then a small one at a corner on the way
      parts.push(dzPart(partG, pts[pts.length - 1], unit, i, tr.arrive, Math.hypot(pts[pts.length - 1][0] - kx, pts[pts.length - 1][1] - ky)));
      if (pts.length > 3 && Math.random() < 0.6) {
        const m = pts[Math.floor(pts.length / 2)];
        parts.push(dzPart(partG, m, unit * 0.7, i + 3, delay + grow * 0.55, Math.hypot(m[0] - kx, m[1] - ky), true));
      }
    }
    const far = Math.max(1, ...parts.map(p => p.dist));
    // the charge: a stream of current runs back along every trace into the key, the traces brighten as it builds,
    // and each part lights as the current reaches it, the farthest first
    function charge(ms) {
      const anims = [];
      for (const t of traces) {
        anims.push(t.core.animate([{ opacity: 0.55, stroke: '#8fd8f5' }, { opacity: 1, stroke: DZ_WHITE }], { duration: ms, easing: 'ease-in', fill: 'forwards' }));
        anims.push(t.glow.animate([{ opacity: 0.35 }, { opacity: 0.9 }], { duration: ms, easing: 'ease-in', fill: 'forwards' }));
        const seg = Math.max(8, Math.min(30, 1400 / Math.max(60, t.len)));
        const travel = Math.max(380, t.len * 2.2);
        for (let start = Math.random() * 260; start < ms - travel * 0.5; start += travel * (0.45 + Math.random() * 0.4)) {
          const p = svgEl('path', { d: t.d, stroke: '#ffffff', 'stroke-width': 3, pathLength: 100, 'stroke-dasharray': `${seg.toFixed(1)} 300`, 'stroke-dashoffset': -100 }, pulseG);
          // later pulses run faster: the current builds rather than looping
          const left = 1 - start / ms, dur = travel * (0.55 + 0.45 * left);
          anims.push(p.animate([{ strokeDashoffset: -100 }, { strokeDashoffset: seg }], { duration: dur, delay: start, easing: 'ease-in', fill: 'forwards' }));
        }
      }
      parts.forEach(p => p.light(ms * 0.08 + (1 - p.dist / far) * ms * 0.45, anims));
      return anims;
    }
    // the discharge: the whole board flashes white once and the current drains down to a glow; it stays for the flight
    function settle() {
      const a = [traceG.animate([{ opacity: 1 }, { opacity: 1, offset: 0.1 }, { opacity: 0.45 }], { duration: DZC.out * 0.6, fill: 'forwards' }),
        glowG.animate([{ opacity: 1 }, { opacity: 0.4 }], { duration: DZC.out * 0.6, fill: 'forwards' })];
      return Promise.allSettled(a.map(x => x.finished));
    }
    // the board drains away as the track takes over
    function fade() {
      return g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: DZC.out, easing: 'ease-in', fill: 'forwards' }).finished.then(() => g.remove(), () => g.remove());
    }
    return { charge, settle, fade, g };
  }

  // One part on the board, drawn dark at first. light() switches it on at the given time.
  function dzPart(parent, [x, y], u, k, appear, dist, small) {
    const g = svgEl('g', { opacity: 0 }, parent);
    g.style.transformBox = 'view-box'; g.style.transformOrigin = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    const kind = small ? (k % 2 ? 'resistor' : 'cap') : ['chip', 'led', 'chip', 'resistor', 'led', 'cap'][k % 6];
    const lamps = [];
    if (kind === 'chip') {
      const w = u * 2.6, h = u * 1.6;
      for (let i = 0; i < 4; i++) {
        const px = x - w / 2 + w * (i + 0.5) / 4;
        svgEl('path', { d: `M${px.toFixed(1)} ${(y - h / 2 - u * 0.4).toFixed(1)} V${(y - h / 2).toFixed(1)} M${px.toFixed(1)} ${(y + h / 2).toFixed(1)} V${(y + h / 2 + u * 0.4).toFixed(1)}`, stroke: '#8fd8f5', 'stroke-width': 1.4 }, g);
      }
      svgEl('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 1.5, fill: '#0a1626', stroke: '#5fb8e0', 'stroke-width': 1.2 }, g);
      svgEl('circle', { cx: x - w / 2 + u * 0.35, cy: y - h / 2 + u * 0.35, r: u * 0.12, fill: '#5fb8e0' }, g);
      lamps.push(svgEl('rect', { x: x - w * 0.3, y: y - u * 0.12, width: w * 0.6, height: u * 0.24, rx: u * 0.1, fill: DZ_BLUE, opacity: 0 }, g));
    } else if (kind === 'led') {
      svgEl('circle', { cx: x, cy: y, r: u * 0.55, fill: '#0a1626', stroke: '#5fb8e0', 'stroke-width': 1.2 }, g);
      const halo = svgEl('circle', { cx: x, cy: y, r: u * 1.3, fill: DZ_BLUE, opacity: 0 }, g);
      halo.style.filter = `blur(${Math.max(2, Math.round(u * 0.5))}px)`;
      lamps.push(halo, svgEl('circle', { cx: x, cy: y, r: u * 0.4, fill: DZ_WHITE, opacity: 0 }, g));
    } else if (kind === 'resistor') {
      svgEl('rect', { x: x - u, y: y - u * 0.35, width: u * 2, height: u * 0.7, rx: u * 0.3, fill: '#0a1626', stroke: '#5fb8e0', 'stroke-width': 1.1 }, g);
      lamps.push(svgEl('path', { d: [-0.5, -0.1, 0.3].map(o => `M${(x + o * u).toFixed(1)} ${(y - u * 0.35).toFixed(1)} V${(y + u * 0.35).toFixed(1)}`).join(' '), stroke: DZ_PALE, 'stroke-width': 1.4, opacity: 0 }, g));
    } else {
      svgEl('path', { d: `M${(x - u * 0.25).toFixed(1)} ${(y - u * 0.6).toFixed(1)} V${(y + u * 0.6).toFixed(1)} M${(x + u * 0.25).toFixed(1)} ${(y - u * 0.6).toFixed(1)} V${(y + u * 0.6).toFixed(1)}`, stroke: '#5fb8e0', 'stroke-width': 2 }, g);
      lamps.push(svgEl('path', { d: `M${x.toFixed(1)} ${(y - u * 0.45).toFixed(1)} V${(y + u * 0.45).toFixed(1)}`, stroke: DZ_WHITE, 'stroke-width': 1.6, opacity: 0 }, g));
    }
    g.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.15)', offset: 0.6 }, { opacity: 1, transform: 'scale(1)' }],
      { duration: 260, delay: appear, easing: 'ease-out', fill: 'forwards' });
    return {
      dist,
      light(at, anims) {
        for (const l of lamps) anims.push(l.animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 0.7, offset: 0.4 }, { opacity: 1 }], { duration: 360, delay: at, fill: 'forwards' }));
        anims.push(g.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 1, transform: 'scale(1.18)', offset: 0.3 }, { opacity: 1, transform: 'scale(1)' }], { duration: 300, delay: at }));
      },
    };
  }

  // Denziman flight, second pass (Axel, 2026-12-12: "Storm carries it", "Rides a power line", "Board rolls out as
  // track"). The click's storm and board don't clear any more: they're handed to the flight. The board unrolls from
  // the bench to the slot as a strip of circuit board with a power line down its middle and parts along its sides; the
  // spine races along the line, lighting it behind it and sparking at every joint; a storm cell breaks off the clouds
  // and follows it overhead, striking the line ahead of it; a last bolt drives the spine into the joint ("Bolt drops it
  // in"). Track layers are in stage pixels; the storm stays on the click's page layer (screen pixels).
  const DZF = { lay: 1500, ride: 3400, wait: 3500 };
  let dzHand = null;   // the click's storm and board, waiting for the flight
  let dzRide = null;   // the flight's route, track and storm, handed from the cue to the trail and on to the landing

  function dzHandOff(hand) {
    dzHand = hand;
    // if no flight comes to take them (a key shown on its own), the storm clears and the board drains on their own
    hand.page.animate([{ opacity: 1 }, { opacity: 1 }], { duration: DZF.wait }).finished.then(() => {
      if (dzHand === hand) { dzHand = null; dzRelease(hand); }
    }, () => {});
  }
  function dzRelease(hand, cell, delay = 0) {
    const go = () => {
      const out = [hand.storm.clear()];
      if (hand.board && !hand.boardGone) { hand.boardGone = true; out.push(hand.board.fade()); }
      if (cell) out.push(cell.animate([{ opacity: 1, transform: cell.style.transform || 'translate(0px, 0px)' },
        { opacity: 0, transform: `${cell.style.transform || ''} translate(0px, ${(-hand.storm.puff).toFixed(1)}px)` }], { duration: DZC.out, easing: 'ease-in', fill: 'forwards' }).finished);
      return Promise.allSettled(out).then(() => hand.page.remove());
    };
    if (!delay) return go();
    return hand.page.animate([{ opacity: 1 }, { opacity: 1 }], { duration: delay }).finished.then(go, go);
  }

  // Right-angled runs with their corners cut at 45 degrees, as on a circuit board ([x, y] points).
  function dzChamfer(pts, c) {
    const clean = [];
    for (const p of pts) {
      const q = clean[clean.length - 1];
      if (q && Math.hypot(p[0] - q[0], p[1] - q[1]) < 2) continue;
      clean.push(p);
    }
    for (let i = clean.length - 2; i > 0; i--) {   // drop points in the middle of a straight run
      const [a, b, d] = [clean[i - 1], clean[i], clean[i + 1]];
      if (Math.abs((b[0] - a[0]) * (d[1] - b[1]) - (b[1] - a[1]) * (d[0] - b[0])) < 1) clean.splice(i, 1);
    }
    const out = [clean[0]];
    for (let i = 1; i < clean.length - 1; i++) {
      const [a, p, b] = [clean[i - 1], clean[i], clean[i + 1]];
      const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), k = Math.min(c, la / 2, lb / 2);
      out.push([p[0] + (a[0] - p[0]) / la * k, p[1] + (a[1] - p[1]) / la * k], [p[0] + (b[0] - p[0]) / lb * k, p[1] + (b[1] - p[1]) / lb * k]);
    }
    if (clean.length > 1) out.push(clean[clean.length - 1]);
    return out;
  }
  // A polyline measured along its length: the point at a distance, and the distance of the nearest point.
  function dzPoly(arr) {
    const pts = arr.map(([x, y]) => ({ x, y })), cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    const L = cum[cum.length - 1] || 1;
    const at = s => {
      s = Math.max(0, Math.min(L, s));
      let i = 1;
      while (i < pts.length - 1 && cum[i] < s) i++;
      const a = pts[i - 1], b = pts[i] || a, u = Math.min(1, Math.max(0, (s - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1)));
      const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, tx: (b.x - a.x) / len, ty: (b.y - a.y) / len };
    };
    const near = p => {
      let best = 0, bd = Infinity;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1;
        const u = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
        const d = Math.hypot(a.x + dx * u - p.x, a.y + dy * u - p.y);
        if (d < bd) { bd = d; best = cum[i - 1] + Math.sqrt(l2) * u; }
      }
      return best;
    };
    return { pts, cum, L, at, near, d: 'M' + pts.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L') };
  }
  // The track from the lifted spine to the slot: out of the bench, across, a jog, across again and into the slot.
  function dzRoute(a, b, w) {
    const dx = b.x - a.x, dy = b.y - a.y, flat = Math.abs(dy) < 110;
    const y1 = flat ? Math.min(a.y, b.y) - Math.max(60, Math.abs(dx) * 0.18) : a.y + dy * 0.38;
    const y2 = flat ? y1 + (b.y - y1) * 0.35 : b.y - dy * 0.2;
    const xm = a.x + dx * 0.55;
    return dzChamfer([[a.x, a.y], [a.x, y1], [xm, y1], [xm, y2], [b.x, y2], [b.x, b.y]], w * 1.6);
  }

  async function dzTrackCue({ stage, start, slot }) {
    dzRide = null;
    const hand = dzHand;
    dzHand = null;
    if (typeof document === 'undefined' || !stage || !start || !slot) { if (hand) dzRelease(hand); return; }
    const r = stage.getBoundingClientRect();
    const w = Math.max(14, Math.min(30, r.width * 0.045));
    const raw = dzRoute(start, slot, w), poly = dzPoly(raw);
    const layer = svgEl('svg', { 'aria-hidden': 'true', fill: 'none', 'stroke-linejoin': 'round' });
    layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:4';
    stage.appendChild(layer);
    const anims = [], keep = a => (anims.push(a), a);
    const when = s => DZF.lay * s / poly.L;   // the board unrolls at an even pace
    // the strip of board: a soft glow, its copper edge, the dark board and the power line down its middle
    const glow = svgEl('path', { d: poly.d, stroke: DZ_DEEP, 'stroke-width': w + 12, opacity: 0.35 }, layer);
    glow.style.filter = 'blur(6px)';
    const strip = [glow, svgEl('path', { d: poly.d, stroke: '#5fb8e0', 'stroke-width': w + 3, opacity: 0.85 }, layer),
      svgEl('path', { d: poly.d, stroke: '#07121f', 'stroke-width': w }, layer),
      svgEl('path', { d: poly.d, stroke: '#8fd8f5', 'stroke-width': Math.max(2, w * 0.16), opacity: 0.6 }, layer)];
    for (const n of strip) {
      n.setAttribute('pathLength', 1); n.setAttribute('stroke-dasharray', '1 1'); n.setAttribute('stroke-dashoffset', 1);
      keep(n.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: DZF.lay, easing: 'linear', fill: 'forwards' }));
    }
    const deco = svgEl('g', {}, layer), joints = [], parts = [];
    // a row of pads down both edges
    for (let s = w * 0.8; s < poly.L - w * 0.5; s += w * 0.9) {
      const p = poly.at(s);
      for (const side of [-1, 1]) {
        const pad = svgEl('circle', { cx: (p.x - p.ty * side * w * 0.32).toFixed(1), cy: (p.y + p.tx * side * w * 0.32).toFixed(1), r: (w * 0.07).toFixed(2), fill: '#5fb8e0', opacity: 0 }, deco);
        keep(pad.animate([{ opacity: 0 }, { opacity: 0.7 }], { duration: 120, delay: when(s), fill: 'both' }));
      }
    }
    // the joints, where the line turns
    for (let i = 1; i + 1 < poly.pts.length - 1; i += 2) {
      const a = poly.pts[i], b = poly.pts[i + 1], s = (poly.cum[i] + poly.cum[i + 1]) / 2, x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
      const node = svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: (w * 0.3).toFixed(1), fill: '#0a1626', stroke: '#8fd8f5', 'stroke-width': 1.5, opacity: 0 }, deco);
      keep(node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: when(s), fill: 'both' }));
      joints.push({ x, y, s, node, hit: false });
    }
    // short traces off the sides, each to a part on the board, which lights as the spine passes it
    let k = 0;
    for (let s = w * 3; s < poly.L - w * 3; s += w * (3.2 + Math.random() * 2.2)) {
      const p = poly.at(s), side = k % 2 ? 1 : -1, nx = -p.ty * side, ny = p.tx * side;
      if (joints.some(j => Math.abs(j.s - s) < w * 1.5)) continue;
      const out = w * (1.3 + Math.random() * 1.2), along = w * (Math.random() < 0.5 ? -0.8 : 0.8);
      const e0 = [p.x + nx * w * 0.55, p.y + ny * w * 0.55], e1 = [e0[0] + nx * out, e0[1] + ny * out];
      const e2 = [e1[0] + nx * w * 0.6 + p.tx * along, e1[1] + ny * w * 0.6 + p.ty * along];
      const t = svgEl('path', { d: dzPath([e0, e1, e2]), stroke: '#8fd8f5', 'stroke-width': 1.4, opacity: 0.7, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, deco);
      keep(t.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 240, delay: when(s), fill: 'forwards' }));
      parts.push({ s, lit: false, part: dzPart(deco, e2, w * 0.3, k, when(s) + 200, 0, k % 3 === 2) });
      k++;
    }
    // the bright edge where the board unrolls
    const seg = 0.012;
    const front = svgEl('path', { d: poly.d, stroke: DZ_WHITE, 'stroke-width': w + 6, pathLength: 1, 'stroke-dasharray': `${seg} 2`, 'stroke-dashoffset': seg }, layer);
    front.style.filter = 'blur(2px)';
    keep(front.animate([{ strokeDashoffset: seg, opacity: 1 }, { strokeDashoffset: seg - 1, opacity: 1, offset: 0.96 }, { strokeDashoffset: seg - 1, opacity: 0 }],
      { duration: DZF.lay + 100, easing: 'linear', fill: 'forwards' }));
    // the line the spine lights behind it (drawn by the trail)
    const litGlow = svgEl('path', { d: poly.d, stroke: DZ_BLUE, 'stroke-width': w * 0.55, opacity: 0.8, 'stroke-dasharray': `0 ${(poly.L + 50).toFixed(0)}` }, layer);
    litGlow.style.filter = 'blur(3px)';
    const lit = svgEl('path', { d: poly.d, stroke: DZ_WHITE, 'stroke-width': Math.max(2.2, w * 0.2), 'stroke-dasharray': `0 ${(poly.L + 50).toFixed(0)}` }, layer);
    const ride = { poly, layer, deco, joints, parts, w, lit, litGlow, anims, slot, start, stage, hand, cell: null };

    // the storm: a cell breaks off the clouds over the key and gathers above the start of the track
    if (hand) {
      if (hand.board && !hand.boardGone) { hand.boardGone = true; hand.board.fade(); }
      const { page, storm } = hand, pr = page.getBoundingClientRect();
      ride.toPage = (x, y) => ({ x: r.left + x - pr.left, y: r.top + y - pr.top });
      const s0 = ride.toPage(start.x, start.y), puff = storm.puff, base = storm.base;
      // the outer group follows the spine by its inline transform; the inner one carries the entrance,
      // so a filled entrance animation never pins the transform
      const cell = svgEl('g', {}, page), body = svgEl('g', { opacity: 0 }, cell);
      cell.style.transformBox = 'view-box'; cell.style.transformOrigin = '0px 0px';
      for (let i = 0; i < 9; i++) {
        const x = s0.x + (i / 8 - 0.5) * puff * 4.4 + (Math.random() - 0.5) * puff * 0.4;
        const rx = puff * (0.8 + Math.random() * 0.6), ry = rx * (0.55 + Math.random() * 0.2), y = base - ry * 0.2 - Math.random() * puff * 0.6;
        const b = svgEl('ellipse', { cx: x.toFixed(1), cy: y.toFixed(1), rx: rx.toFixed(1), ry: ry.toFixed(1), fill: '#16203a' }, body);
        b.style.filter = `blur(${Math.round(puff * 0.1)}px)`;
        const t = svgEl('ellipse', { cx: (x - rx * 0.15).toFixed(1), cy: (y - ry * 0.35).toFixed(1), rx: (rx * 0.7).toFixed(1), ry: (ry * 0.5).toFixed(1), fill: '#3a4a6c', opacity: 0.75 }, body);
        t.style.filter = `blur(${Math.round(puff * 0.14)}px)`;
      }
      const under = svgEl('ellipse', { cx: s0.x.toFixed(1), cy: base.toFixed(1), rx: (puff * 2.6).toFixed(1), ry: (puff * 0.45).toFixed(1), fill: '#0b1226', opacity: 0.9 }, body);
      under.style.filter = `blur(${Math.round(puff * 0.22)}px)`;
      ride.glows = [0, 1, 2].map(() => {
        const g = svgEl('ellipse', { cx: (s0.x + (Math.random() - 0.5) * puff * 2.5).toFixed(1), cy: (base - puff * 0.5).toFixed(1), rx: (puff * 1.3).toFixed(1), ry: (puff * 0.6).toFixed(1), fill: '#bfe6ff', opacity: 0 }, body);
        g.style.filter = `blur(${Math.round(puff * 0.4)}px)`;
        return g;
      });
      keep(body.animate([{ opacity: 0, transform: 'translate(0px, -20px)' }, { opacity: 1, transform: 'translate(0px, 0px)' }], { duration: 700, easing: 'ease-out', fill: 'forwards' }));
      ride.cell = cell; ride.cellX0 = s0.x;
    }
    dzRide = ride;
    await layer.animate([{ opacity: 1 }, { opacity: 1 }], { duration: DZF.lay + 120 }).finished;
  }

  // A bolt from the storm cell down to a point in the stage: a halo, branches and a bright core that flicker.
  // big: a stepped leader first, a page flash and a longer flicker (the last bolt).
  function dzRideBolt(ride, fromX, to, big) {
    const { page, storm } = ride.hand, hit = ride.toPage(to.x, to.y), base = storm.base + storm.puff * 0.1;
    const len = Math.hypot(hit.x - fromX, hit.y - base);
    const tree = dzTree(fromX, base, hit.x, hit.y, len * (big ? 0.3 : 0.25), big ? 4 : 2);
    const g = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0 }, page);
    const halo = svgEl('path', { d: [tree.main, ...tree.branches].map(dzPath).join(' '), stroke: DZ_BLUE, 'stroke-width': big ? 16 : 10, opacity: 0.6 }, g);
    halo.style.filter = 'blur(5px)';
    svgEl('path', { d: tree.branches.map(dzPath).join(' '), stroke: DZ_PALE, 'stroke-width': big ? 2 : 1.4 }, g);
    svgEl('path', { d: dzPath(tree.main), stroke: '#ffffff', 'stroke-width': big ? 4.5 : 2.6 }, g);
    const lead = big ? 220 : 0, hold = big ? 760 : 380, anims = [];
    if (big) {
      const leader = svgEl('path', { d: dzPath(tree.main), fill: 'none', stroke: '#9fe0ff', 'stroke-width': 2, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, page);
      anims.push(leader.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: lead, easing: 'steps(6, end)', fill: 'forwards' }));
      anims.push(leader.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 100, delay: lead, fill: 'forwards' }));
      const flash = svgEl('rect', { x: 0, y: 0, width: ride.hand.vw, height: ride.hand.vh, fill: '#e8f7ff', opacity: 0 }, page);
      anims.push(flash.animate([{ opacity: 0 }, { opacity: 0.6, offset: 0.06 }, { opacity: 0.08, offset: 0.3 }, { opacity: 0.35, offset: 0.42 }, { opacity: 0 }], { duration: 560, delay: lead, fill: 'forwards' }));
      Promise.allSettled(anims.map(a => a.finished)).then(() => { leader.remove(); flash.remove(); });
    }
    anims.push(g.animate(dzFlicker(big ? 5 : 3, 0.2, 1), { duration: hold, delay: lead, fill: 'forwards' }));
    for (const gl of ride.glows || []) if (Math.random() < 0.7) gl.animate(dzFlicker(2 + Math.floor(Math.random() * 2), 0.05, big ? 0.8 : 0.5), { duration: hold + 200, delay: lead, fill: 'forwards' });
    Promise.allSettled(anims.map(a => a.finished)).then(() => g.remove());
    return lead;
  }
  // Where current strikes or turns on the track: a flash and sparks thrown off (stage pixels).
  function dzRideSparks(ride, x, y, delay, n = 12) {
    const g = svgEl('g', { fill: 'none', 'stroke-linecap': 'round' }, ride.layer), w = ride.w;
    const flare = svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: (w * 0.5).toFixed(1), fill: DZ_WHITE, opacity: 0 }, g);
    flare.style.filter = 'blur(3px)'; flare.style.transformBox = 'fill-box'; flare.style.transformOrigin = 'center';
    const anims = [flare.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)', offset: 0.15 }, { opacity: 0, transform: 'scale(2.2)' }], { duration: 420, delay, easing: 'ease-out', fill: 'both' })];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, l = w * (0.8 + Math.random() * 1.6), r0 = w * 0.3;
      const d = `M${(x + Math.cos(a) * r0).toFixed(1)} ${(y + Math.sin(a) * r0).toFixed(1)} L${(x + Math.cos(a) * l).toFixed(1)} ${(y + Math.sin(a) * l + w * 0.3).toFixed(1)}`;
      const sp = svgEl('path', { d, stroke: Math.random() < 0.6 ? '#ffffff' : '#9fe8ff', 'stroke-width': 1.6, pathLength: 1, 'stroke-dasharray': '0.3 1', 'stroke-dashoffset': 0.3, opacity: 0 }, g);
      anims.push(sp.animate([{ strokeDashoffset: 0.3, opacity: 1 }, { strokeDashoffset: -0.7, opacity: 0 }], { duration: 300 + Math.random() * 250, delay: delay + Math.random() * 60, easing: 'ease-out', fill: 'both' }));
    }
    Promise.allSettled(anims.map(a => a.finished)).then(() => g.remove());
  }

  // The ride: the spine's own crackling arc (electricTrail), the line lighting behind it, sparks at every joint, parts
  // lighting as it passes, the storm cell following overhead with bolts striking the line ahead, and the last bolt.
  function dzRideTrail(ctx) {
    const stopArc = electricTrail(ctx), ride = dzRide;
    if (!ride) return stopArc;
    const { stage, pieces } = ctx, { poly } = ride;
    let alive = true, raf = 0, s = 0, cellX = ride.cellX0 || 0, nextBolt = 0, dropped = false;
    const t0 = performance.now();
    nextBolt = t0 + 350 + Math.random() * 300;
    (function frame(now) {
      if (!alive) return;
      const o = stage.getBoundingClientRect();
      let x = 0, y = 0;
      for (const p of pieces) { const b = p.getBoundingClientRect(); x += b.left - o.left + b.width / 2; y += b.top - o.top + b.height / 2; }
      x /= pieces.length || 1; y /= pieces.length || 1;
      s = Math.max(s, poly.near({ x, y }));
      const dash = `${s.toFixed(1)} ${(poly.L + 50).toFixed(0)}`;
      ride.lit.setAttribute('stroke-dasharray', dash); ride.litGlow.setAttribute('stroke-dasharray', dash);
      for (const j of ride.joints) if (!j.hit && s >= j.s - ride.w * 0.4) {
        j.hit = true;
        dzRideSparks(ride, j.x, j.y, 0, 14);
        j.node.animate([{ fill: '#ffffff' }, { fill: '#0a1626' }], { duration: 500, easing: 'ease-out' });
      }
      for (const p of ride.parts) if (!p.lit && s >= p.s) { p.lit = true; p.part.light(0, ride.anims); }
      if (ride.cell) {
        const target = ride.toPage(x, y).x;
        cellX += (target - cellX) * 0.06;
        ride.cell.style.transform = `translate(${(cellX - ride.cellX0).toFixed(1)}px, 0px)`;
        const k = s / poly.L;
        if (!dropped && k >= 0.84) {
          // the last bolt: it lands as the spine goes in
          dropped = true;
          dzRideBolt(ride, cellX + (Math.random() - 0.5) * ride.hand.storm.puff * 0.6, ride.slot, true);
        } else if (!dropped && now >= nextBolt && k < 0.7) {
          const at = poly.at(s + (poly.L - s) * (0.3 + Math.random() * 0.3));
          const lead = dzRideBolt(ride, cellX + (Math.random() - 0.5) * ride.hand.storm.puff * 1.5, at, false);
          dzRideSparks(ride, at.x, at.y, lead, 10);
          nextBolt = now + 420 + Math.random() * 620;
        }
      }
      raf = requestAnimationFrame(frame);
    })(t0);
    // if the landing never takes the ride over, tidy up after a while
    ride.layer.animate([{ opacity: 1 }, { opacity: 1 }], { duration: ctx.duration + 2500 }).finished.then(() => {
      if (dzRide === ride) { dzRide = null; dzRideOut(ride, 0); }
    }, () => {});
    return () => {
      alive = false; cancelAnimationFrame(raf); stopArc();
      const full = `${(poly.L + 1).toFixed(0)} ${(poly.L + 50).toFixed(0)}`;
      ride.lit.setAttribute('stroke-dasharray', full); ride.litGlow.setAttribute('stroke-dasharray', full);
    };
  }
  // The track fades away and the storm leaves.
  function dzRideOut(ride, trackAt, stormAt = trackAt) {
    const out = [ride.layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, delay: trackAt, easing: 'ease-in', fill: 'forwards' }).finished.then(() => ride.layer.remove(), () => ride.layer.remove())];
    if (ride.hand) out.push(dzRelease(ride.hand, ride.cell, stormAt));
    return Promise.allSettled(out);
  }
  function dzRoutePts() { return dzRide ? dzRide.poly.pts.slice(1, -1) : []; }

  async function sparkDenziman({ rotor, face, layer }) {
    const overlay = svgEl('svg', { viewBox: '0 0 240 545', 'aria-hidden': 'true', fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, rotor);
    overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    const wait = ms => overlay.animate([{ opacity: 1 }, { opacity: 1 }], { duration: ms }).finished;
    const emblem = layer(face, 'emblem');
    const bolt = emblem ? emblem.querySelector('path') : null;
    const page = pageLayer();
    const box = rotor.getBoundingClientRect();
    const kx = box.left + box.width * 120 / 240, ky = box.top + box.height * 108 / 545;
    const vw = typeof innerWidth === 'number' ? innerWidth : 800, vh = typeof innerHeight === 'number' ? innerHeight : 600;
    let crackle = 0, alive = true, handed = false;
    try {
      // 1. The storm rolls in, and a branching bolt comes down out of it onto the key.
      let storm = null, board = null;
      if (page) {
        storm = dzStorm(page, kx, ky, box, vw, vh);
        await wait(DZC.storm);
        // 2. The bolt charges the key, and the current spreads out from it across the page as a circuit board.
        const struck = storm.strike();
        await wait(300);
        board = dzBoard(page, box, kx, ky, vw, vh);
        await struck;
        await wait(DZC.board - 600);
      }
      // 3. One charge: the board feeds the current back in, and it creeps along all six of the key's lines at
      //    once, faster and brighter as it goes, while the key glows, trembles and crackles, until it reaches the bolt.
      const anims = board ? board.charge(DZC.charge) : [];
      const feeds = DZ_FEEDS.map((d, i) => {
        const lag = Math.random() * 300;
        const glow = svgEl('path', { d, pathLength: 100, stroke: DZ_BLUE, 'stroke-width': 9, opacity: 0.7, 'stroke-dasharray': '100 100', 'stroke-dashoffset': 100 }, overlay);
        glow.style.filter = 'blur(2px)';
        const core = svgEl('path', { d, pathLength: 100, stroke: '#ffffff', 'stroke-width': 3.2, 'stroke-dasharray': '100 100', 'stroke-dashoffset': 100 }, overlay);
        for (const p of [glow, core]) anims.push(p.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: DZC.charge - lag, delay: lag, easing: 'cubic-bezier(.55,0,.85,.5)', fill: 'forwards' }));
        return [glow, core];
      });
      // a ring of light closes on the key as it charges
      const ring = svgEl('circle', { cx: 120, cy: 108, r: 150, stroke: DZ_PALE, 'stroke-width': 2.5, opacity: 0 }, overlay);
      ring.style.transformBox = 'fill-box'; ring.style.transformOrigin = 'center'; ring.style.filter = 'blur(1px)';
      anims.push(ring.animate([{ opacity: 0, transform: 'scale(1)' }, { opacity: 0.85, transform: 'scale(.45)' }], { duration: DZC.charge, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' }));
      // the key's own glow builds the whole way
      anims.push(face.animate([{ filter: 'drop-shadow(0 0 0px #4dcfff) brightness(1)' }, { filter: 'drop-shadow(0 0 5px #4dcfff) brightness(1.25)' }],
        { duration: DZC.charge, easing: 'ease-in', fill: 'forwards' }));
      // the bolt warms from gold towards white
      if (bolt) anims.push(bolt.animate([{ fill: '#ffcb57' }, { fill: '#fff4cf' }], { duration: DZC.charge, easing: 'ease-in', fill: 'forwards' }));
      // the tremor: small random shakes that grow as the charge builds
      const amp = Math.max(0.8, box.width * 0.025), shake = [];
      for (let i = 0; i <= 60; i++) {
        const t = i / 60, a = amp * t * t;
        shake.push({ transform: `rotateY(0deg) translate(${((Math.random() - 0.5) * 2 * a).toFixed(2)}px, ${((Math.random() - 0.5) * 2 * a).toFixed(2)}px)`, offset: t });
      }
      shake[0].transform = shake[60].transform = 'rotateY(0deg) translate(0px, 0px)';
      anims.push(rotor.animate(shake, { duration: DZC.charge, easing: 'linear' }));
      // small arcs crawl over the key, more and more often
      const arcs = svgEl('g', {}, overlay);
      const arcGlow = svgEl('path', { stroke: DZ_BLUE, 'stroke-width': 5, opacity: 0.6 }, arcs);
      const arcCore = svgEl('path', { stroke: DZ_WHITE, 'stroke-width': 1.6 }, arcs);
      const t0 = performance.now();
      (function frame(now) {
        if (!alive) return;
        const t = Math.min(1, (now - t0) / DZC.charge);
        let d = '';
        if (Math.random() < 0.15 + t * 0.8) {
          for (let n = 0; n < 1 + Math.floor(t * 4); n++) {
            const a = Math.random() * Math.PI * 2, r = 40 + Math.random() * 70;
            let x = 120 + Math.cos(a) * r, y = 120 + Math.sin(a) * r * 0.95;
            d += `M${x.toFixed(1)} ${y.toFixed(1)}`;
            for (let s = 0; s < 4; s++) { x += (Math.random() - 0.5) * 16; y += (Math.random() - 0.5) * 16; d += ` L${x.toFixed(1)} ${y.toFixed(1)}`; }
          }
        }
        arcGlow.setAttribute('d', d); arcCore.setAttribute('d', d);
        crackle = requestAnimationFrame(frame);
      })(t0);
      await wait(DZC.charge);
      alive = false; cancelAnimationFrame(crackle); arcs.remove();

      // 4. The discharge: the bolt flashes white, sparks fan out across and past the rim, the board flashes and
      //    drains, a flash crosses the page and the storm clears.
      const out = [];
      const forks = DZ_FORKS.map(d => {
        const f = svgEl('g', { opacity: 0 }, overlay);
        const h = svgEl('path', { d, stroke: DZ_BLUE, 'stroke-width': 12 }, f);
        h.style.filter = 'blur(2px)';
        svgEl('path', { d, stroke: DZ_WHITE, 'stroke-width': 4 }, f);
        return f;
      });
      forks.forEach((f, i) => out.push(f.animate([{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 0.4, offset: 0.35 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }],
        { duration: 420 + Math.random() * 160, delay: Math.random() * 120, fill: 'forwards' })));
      for (const [glow, core] of feeds) {
        out.push(core.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 120, fill: 'forwards' }));
        out.push(glow.animate([{ opacity: 0.7 }, { opacity: 0 }], { duration: 600, delay: 120, fill: 'forwards' }));
      }
      out.push(ring.animate([{ opacity: 0.85, transform: 'scale(.45)' }, { opacity: 0, transform: 'scale(2.2)' }], { duration: 520, easing: 'ease-out', fill: 'forwards' }));
      if (bolt) out.push(bolt.animate([{ fill: '#ffffff' }, { fill: '#ffffff', offset: 0.4 }, { fill: '#ffcb57' }], { duration: 700, fill: 'forwards' }));
      out.push(face.animate([{ filter: 'drop-shadow(0 0 9px #74efff) brightness(1.6)' }, { filter: 'drop-shadow(0 0 0px #74efff) brightness(1)' }], { duration: 800, easing: 'ease-out', fill: 'forwards' }));
      if (page) {
        const flash = svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: '#e8f7ff', opacity: 0 }, page);
        out.push(flash.animate([{ opacity: 0.6 }, { opacity: 0 }], { duration: 380, easing: 'ease-out', fill: 'forwards' }));
        const wave = svgEl('circle', { cx: kx, cy: ky, r: Math.max(20, box.width * 0.5), stroke: DZ_PALE, 'stroke-width': 3, fill: 'none', opacity: 0 }, page);
        wave.style.transformBox = 'fill-box'; wave.style.transformOrigin = 'center';
        out.push(wave.animate([{ opacity: 0.9, transform: 'scale(.6)' }, { opacity: 0, transform: `scale(${(Math.hypot(vw, vh) / Math.max(20, box.width * 0.5)).toFixed(2)})` }], { duration: 900, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'forwards' }));
      }
      // the storm and the board stay for the flight (Axel's picks "Storm carries it" + "Board rolls out as track"):
      // the board flashes and dims, the veil lifts, and both are handed over
      if (board) out.push({ finished: board.settle() });
      if (storm) out.push(storm.lift());
      await Promise.allSettled(out.map(a => a.finished));
      if (page && storm) { dzHandOff({ page, storm, board, vw, vh }); handed = true; }
    } finally {
      alive = false; cancelAnimationFrame(crackle);
      overlay.remove();
      if (page && !handed) page.remove();
      face.getAnimations().forEach(a => { if (a.effect && a.effect.getKeyframes && /drop-shadow/.test(JSON.stringify(a.effect.getKeyframes()))) a.cancel(); });
    }
  }

  // flight: rides a power line down a strip of board that unrolls from the bench, under a storm that follows it;
  // landing: a bolt drives it in, the hangar becomes a board, the emblem draws itself, the mecha's outline lights up
  themes.denziman = { afterFlood: sparkDenziman, flight: { cue: dzTrackCue, route: dzRoutePts, duration: 3400, wake: false, trail: dzRideTrail, land: sparkBurst } };
})(typeof window !== 'undefined' ? window : globalThis);
