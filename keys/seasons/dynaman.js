// Dynaman (1983) — The Runaway Experiment. All three acts use the install's
// Web Animation time so the slow preview and the moving part stay together.
(function (root) {
  'use strict';
  const { themes, svgEl, randomId, pageLayer, lerp, clamp } = root.SentaiKeyTurnKit;
  const team = ['#ff4138', '#a4b1cb', '#388eff', '#ffdc29', '#ff69ab'];
  const tau = Math.PI * 2;
  const phase = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const ease = u => u * u * (3 - 2 * u);
  const ramp = (t, a, b) => ease(phase(t, a, b));
  const noise = i => {
    const n = Math.sin(i * 37.217 + 17) * 43758.545;
    return n - Math.floor(n);
  };
  const shift = (x, y) => 'translate(' + x + ' ' + y + ')';
  const group = (parent, transform = '') => svgEl('g', { transform }, parent);
  const rect = (parent, x, y, width, height, fill, stroke = 'none', rx = 0) =>
    svgEl('rect', { x, y, width, height, fill, stroke, rx }, parent);
  const path = (parent, d, stroke, width = 1, fill = 'none') =>
    svgEl('path', { d, stroke, 'stroke-width': width, fill }, parent);
  function label(parent, x, y, text, size, fill = '#ffebb7') {
    const el = svgEl('text', { x, y, 'text-anchor': 'middle', fill, 'font-size': size,
      'font-family': 'monospace', 'font-weight': 'bold', 'letter-spacing': size * 0.09 }, parent);
    el.textContent = text;
    return el;
  }

  // Put the canvas in its scene's coordinate system, including the stage's
  // scroll compensation. Only allocate a backing store for the current act.
  function scene(parent, w, h, duration, draw) {
    const holder = svgEl('foreignObject', { width: w, height: h }, parent);
    const canvas = document.createElement('canvas');
    const ratio = Math.min(root.devicePixelRatio || 1, 1.6, 1850 / Math.max(w, h));
    canvas.width = Math.ceil(w * ratio);
    canvas.height = Math.ceil(h * ratio);
    canvas.style.cssText = 'display:block;width:100%;height:100%';
    holder.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const clock = holder.animate([{ opacity: 1 }, { opacity: 1 }], { duration, fill: 'both' });
    let request, last = -1;
    function frame() {
      if (!holder.isConnected || clock.playState === 'idle') return;
      const t = clock.currentTime || 0;
      if (last !== t && ctx) {
        last = t;
        ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.save();
        draw(ctx, t);
        ctx.restore();
      }
      if (clock.playState !== 'finished') request = requestAnimationFrame(frame);
    }
    frame();
    return { finished: clock.finished.catch(() => {}), stop() {
      cancelAnimationFrame(request);
      clock.cancel();
      holder.remove();
    } };
  }

  function glow(c, x, y, radius, colour, alpha = 1) {
    if (radius <= 0 || alpha <= 0) return;
    const light = c.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, colour);
    light.addColorStop(0.34, colour + '89');
    light.addColorStop(1, colour + '00');
    c.save();
    c.globalAlpha *= alpha;
    c.fillStyle = light;
    c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    c.restore();
  }
  function line(c, points, colour, width) {
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    c.strokeStyle = colour;
    c.lineWidth = width;
    c.stroke();
  }
  function arc(c, start, end, t, width) {
    const points = [start];
    for (let k = 1; k < 16; k++) {
      const seed = Math.floor(t / 42) * 16 + k;
      points.push([lerp(start[0], end[0], k / 16) + (noise(seed) - 0.5) * width,
        lerp(start[1], end[1], k / 16) + (noise(-seed) - 0.5) * width]);
    }
    points.push(end);
    line(c, points, '#699eff88', 5);
    line(c, points, '#e5ffff', 1.5);
  }

  // Each plume has a fast incandescent front and a slower rising smoke cap.
  function blast(c, x, y, age, size, colour, floor = false) {
    if (age < 0 || age > 2300) return;
    const u = age / 1000;
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    for (let k = 0; k < 26; k++) {
      const a = noise(k) * tau, speed = 0.32 + noise(k + 88);
      const d = (1 - Math.exp(-u * 4)) * speed;
      const dx = Math.cos(a) * d;
      const dy = (floor ? -Math.abs(Math.sin(a)) : Math.sin(a)) * d - u * 0.42;
      const radius = (0.15 + noise(74 + k) * 0.42) * (0.4 + d + u * 0.45);
      glow(c, dx, dy, radius, k % 2 ? '#374152' : '#857971', ramp(u, 0, 0.28) * (1 - phase(u, 0.55, 2.3)));
      glow(c, dx, dy, radius * 0.92, k % 3 ? colour : '#ffcb58', 1 - phase(u, 0.12, 0.65 + noise(k) * 0.5));
    }
    // The flame rolls over itself in scalloped lobes before the smoke wins.
    if (u < 0.84) {
      c.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 36; k++) {
        const angle = k * 2.4 + u * (k % 2 ? 1 : -1);
        const distance = (0.12 + noise(k + 4)) * (1 - Math.exp(-6 * u));
        const dx = Math.cos(angle) * distance;
        const dy = (floor ? -Math.abs(Math.sin(angle)) : Math.sin(angle)) * distance - u * 0.48;
        const fade = (1 - phase(u, 0.14, 0.53 + noise(k) * 0.31)) * 0.73;
        glow(c, dx, dy, 0.12 + noise(k + 7) * 0.21, colour, fade);
        glow(c, dx, dy - 0.04, 0.11, '#ffdd69', fade);
      }
      c.globalCompositeOperation = 'source-over';
    }
    glow(c, 0, 0, 1.8, '#fff2b3', 1 - phase(u, 0, 0.46));
    c.globalAlpha = 1 - phase(u, 0.3, 1.4);
    for (let k = 0; k < 55; k++) {
      const a = noise(k + 41) * tau, speed = 0.9 + 3 * noise(k + 22);
      const dx = Math.cos(a) * speed, dy = (floor ? -Math.abs(Math.sin(a)) : Math.sin(a)) * speed;
      const at = f => [dx * f, dy * f + 1.8 * f * f];
      line(c, [at(u), at(Math.max(0, u - 0.045))], k % 3 ? '#ffdf87' : colour, 0.012);
    }
    c.restore();
  }

  // Tilt each orbit in depth and draw its back half before the central mass.
  function atom(c, x, y, r, angle, count, nucleus) {
    c.save();
    c.translate(x, y);
    for (const front of [false, true]) {
      for (let i = 0; i < count; i++) {
        c.save();
        c.rotate(Math.PI * i / count + angle * 0.036);
        const colour = team[i], a = angle * (1 + i * 0.08) + i * 2.1;
        const ry = r * (0.29 + 0.10 * Math.sin(angle * 0.22 + i));
        c.beginPath();
        c.ellipse(0, 0, r, ry, 0, front ? 0 : Math.PI, front ? Math.PI : tau);
        c.strokeStyle = colour + (front ? 'c0' : '65');
        c.lineWidth = Math.max(1, r * 0.008);
        c.stroke();
        if (front === (Math.sin(a) >= 0)) {
          for (let j = 18; j >= 0; j--) {
            const q = a - j * 0.042;
            glow(c, Math.cos(q) * r, Math.sin(q) * ry, r * (0.105 - 0.004 * j), colour, 1 - j / 19);
          }
          glow(c, Math.cos(a) * r, Math.sin(a) * ry, r * 0.058, '#ffffff');
        }
        c.restore();
      }
      if (!front && nucleus) {
        glow(c, 0, 0, r * 0.64, '#ff7626');
        for (let k = 0; k < 17; k++) {
          const a = k * 2.4 + angle * 0.14, radius = 0.043 * r * Math.sqrt(16 - k);
          const dx = Math.cos(a) * radius, dy = Math.sin(a) * radius;
          const g = c.createRadialGradient(dx - r * 0.03, dy - r * 0.04, 0, dx, dy, r * 0.085);
          g.addColorStop(0, '#fffcd4');
          g.addColorStop(0.55, k % 2 ? '#ff8938' : '#b6e5fa');
          g.addColorStop(1, k % 2 ? '#8b1614' : '#264479');
          c.fillStyle = g;
          c.beginPath();
          c.arc(dx, dy, r * 0.085, 0, tau);
          c.fill();
        }
      }
    }
    c.restore();
  }

  function instruments(parent, width, height) {
    const scale = Math.min(width / 500, height / 430, 1.6);
    const panel = group(parent, shift(width / 2, height * 0.035) + ' scale(' + scale + ')');
    rect(panel, -242, 0, 484, 100, '#adb3ad', '#e0d9bd', 6);
    rect(panel, -238, 4, 476, 92, '#313d46', '#111823', 4);
    rect(panel, -97, 10, 194, 80, '#051e20', '#899c92', 9);
    for (let x = -80; x <= 80; x += 16) path(panel, 'M' + x + ' 14v72', '#18423e');
    for (let y = 18; y <= 82; y += 16) path(panel, 'M-92 ' + y + 'h184', '#18423e');
    const wave = path(panel, '', '#84ffad', 2);
    const gauges = [-170, 170].map((x, i) => {
      const dial = group(panel, shift(x, 66));
      rect(dial, -57, -54, 114, 60, '#f1dcaa', '#0b1217', 4);
      for (let k = -6; k <= 6; k++) {
        const tick = group(dial, 'rotate(' + k * 8 + ')');
        path(tick, 'M0 -49v' + (k % 2 ? 5 : 10), k > 3 ? '#d53324' : '#31323a', 2);
      }
      const needle = path(dial, 'M0 0V-44', '#d6271a', 2.5);
      svgEl('circle', { r: 5, fill: '#263242' }, dial);
      label(dial, 1, 21, i ? 'FLUX' : 'VOLT', 11);
      const glass = path(dial, 'M0 -8L-16 -28L-45 -32M-16 -28L-20 -50M0 -8L9 -34L36 -51M9 -34L51 -17', '#313545', 1.5);
      return { needle, glass };
    });
    return t => {
      const heat = ramp(t, 2400, 10300) + ramp(t, 14400, 16100);
      let d = '';
      for (let x = -90; x <= 90; x += 2) {
        const y = 50 + (6 + 12 * heat) * Math.sin(x * (0.065 + heat * 0.12) + t / 95) * Math.cos(x / 40);
        d += (x === -90 ? 'M' : 'L') + x + ' ' + y.toFixed(1);
      }
      wave.setAttribute('d', d);
      gauges.forEach(({ needle, glass }, i) => {
        const angle = -45 + 53 * heat + Math.sin(t / 105 + i) * (2 + 5 * heat);
        needle.setAttribute('transform', 'rotate(' + Math.min(60, angle) + ')');
        glass.setAttribute('opacity', t >= 15400 + 420 * i ? 1 : 0);
      });
    };
  }

  async function charge({ rotor }) {
    if (stopLanding) stopLanding();
    const page = pageLayer();
    const w = innerWidth, h = innerHeight, cx = w / 2, cy = h * 0.47;
    const r = Math.min(w * 0.35, h * 0.215), spacing = Math.min(w / 5.6, h * 0.196);
    const base = h * 0.947, height = Math.min(h * 0.20, spacing * 2);
    const box = rotor.getBoundingClientRect();
    const start = [box.left + box.width / 2, box.top + box.height * 116 / 545];
    const lab = group(page);
    rect(lab, 0, 0, w, h, '#101925');
    const defs = svgEl('defs', {}, page), steel = randomId('dy-steel');
    const metal = svgEl('linearGradient', { id: steel, x2: 0, y2: 1 }, defs);
    ['#fcf1ce', '#768899', '#354050', '#141e2d', '#778b96'].forEach((colour, i) =>
      svgEl('stop', { offset: i / 4, 'stop-color': colour }, metal));
    const alloy = 'url(#' + steel + ')';
    for (let x = cx % 64; x < w; x += 64) path(lab, 'M' + x + ' 0V' + h, '#233346');
    for (let y = 0; y < h; y += 64) path(lab, 'M0 ' + y + 'H' + w, '#233346');
    // Rack-mounted power supplies flank the accelerator on a wide bench.
    const margin = cx - r * 1.19;
    if (margin > 120) {
      for (const side of [-1, 1]) {
        const rack = group(lab, shift(cx + side * (r * 1.19 + margin / 2), cy) +
          ' scale(' + Math.min(margin / 174, h / 660) + ')');
        rect(rack, -76, -118, 152, 236, alloy, '#091621', 7);
        for (const row of [-1, 0, 1]) {
          const module = group(rack, shift(0, row * 74));
          rect(module, -69, -35, 138, 70, '#2c3741', '#101622', 2);
          rect(module, -61, -27, 79, 31, '#071d20', '#859ca8', 3);
          label(module, -21, -7, (side > 0 ? 'CH ' : 'DC ') + '0' + (row + 2), 14, '#78ffc2');
          for (let k = 0; k < 7; k++) rect(module, -60 + k * 11, 12, 7, 9, k > 4 ? '#ff9d31' : '#758b91');
          svgEl('circle', { cx: 42, cy: -5, r: 19, fill: alloy, stroke: '#101729', 'stroke-width': 3 }, module);
          path(module, 'M42 -5l' + row * 10 + ' -13', '#f7dfae', 3);
          for (let k = 0; k < 3; k++) path(module, 'M25 ' + (20 + k * 4) + 'h36', '#09121a', 2);
        }
      }
    }
    const meters = instruments(lab, w, h);
    const bench = group(lab);
    rect(bench, 0, base, w, h - base, alloy);
    const cells = team.map((colour, i) => {
      const x = cx + (i - 2) * spacing, radius = spacing * 0.29, top = base - height;
      const tube = 'M' + x + ' ' + top + ' V' + (top - 15) + ' Q' + x + ' ' + (top - 27) + ' ' + cx + ' ' + cy;
      path(bench, tube, '#030910', 10);
      path(bench, tube, '#8097a1', 7);
      path(bench, tube, '#182738', 5);
      const stream = path(bench, tube, colour, 4);
      stream.setAttribute('pathLength', 1);
      stream.setAttribute('stroke-dasharray', '1 1');
      const tank = group(bench, shift(x, top));
      rect(tank, -radius, 0, 2 * radius, height, '#172431', '#b7ced7', 7);
      const liquid = rect(tank, -radius + 3, 0, radius * 2 - 6, height, colour, 'none', 4);
      rect(tank, -radius * 0.78, 5, radius * 0.19, height - 9, '#ffffff40');
      for (let j = 1; j < 9; j++) path(tank, 'M' + (radius - 3) + ' ' + j * height / 10 + 'h-6', '#fff8e6');
      for (const y of [-5, height - 10]) rect(tank, -radius - 4, y, radius * 2 + 8, 14, alloy, '#141d29', 2);
      label(tank, 0, height + Math.min(19, h * 0.04), '0' + (i + 1), 11);
      return { x, radius, liquid, stream };
    });
    const housing = group(lab, shift(cx, cy));
    svgEl('circle', { r: r * 0.75, fill: '#060e1d', stroke: '#96aab5', 'stroke-width': 4 }, housing);
    const wheel = group(housing);
    const segments = Array.from({ length: 24 }, (_, i) => {
      const segment = group(wheel);
      rect(segment, -0.111, -1.04, 0.222, 0.25, alloy, '#030913', 0.025).setAttribute('stroke-width', 0.014);
      rect(segment, -0.087, -0.965, 0.174, 0.083, i % 3 ? '#37c9e3' : '#ffae36');
      path(segment, 'M-.07 -.83h.14', '#ccd2cb', 0.013);
      return segment;
    });
    // Enlarge the same key art into the experiment's socket, masking the blade.
    const key = group(page);
    key.innerHTML = root.SentaiKeys.renderKey('dynaman', 'after');
    const face = key.firstElementChild;
    for (const [name, value] of Object.entries({ x: -120, y: -116, width: 240, height: 243, viewBox: '0 0 240 243', overflow: 'hidden' }))
      face.setAttribute(name, value);
    lab.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, fill: 'both' });
    const fx = scene(page, w, h, 18000, (c, t) => {
      const approach = ramp(t, 0, 1100);
      const dive = ramp(t, 9300, 11000) * (1 - ramp(t, 13800, 15100));
      const heat = ramp(t, 6900, 15800);
      const angle = t / 730 + heat * heat * 48;
      const jitter = Math.sin(t / 14) * ramp(t, 14800, 16600) * 4;
      key.setAttribute('transform', shift(lerp(start[0], cx, approach) + jitter, lerp(start[1], cy, approach)) +
        ' scale(' + lerp(box.width / 240, r / 204, approach) * (1 + 7 * dive) + ')');
      meters(t);
      cells.forEach(({ x, radius, liquid, stream }, i) => {
        const fill = ramp(t, 600 + i * 180, 2400 + i * 160);
        const flow = phase(t, 3600 + i * 400, 5150 + i * 400);
        const level = (height - 16) * fill * (1 - flow);
        liquid.setAttribute('height', level);
        liquid.setAttribute('y', height - 9 - level);
        stream.setAttribute('stroke-dashoffset', 1 - flow * 2);
        if (level < 9) return;
        glow(c, x, base - level / 2, radius * 2.2, team[i], 0.3);
        for (let j = 0; j < 20; j++) {
          const u = (noise(j) + t / (1550 - i * 190) * (0.55 + noise(j + 9))) % 1;
          const dx = Math.sin(j * 433 + u * (2 + i)) * radius * 0.65;
          glow(c, x + dx, base - 10 - u * level, 1.5 + 3 * noise(j + 30), '#ffffff', 0.85);
        }
      });
      wheel.setAttribute('transform', 'rotate(' + (angle * 10) + ') scale(' + r + ')');
      segments.forEach((segment, i) => {
        const lock = ramp(t, 5400 + i * 72, 6100 + i * 72);
        segment.setAttribute('transform', 'rotate(' + i * 15 + ') translate(0 ' + (lock - 1) * 1.2 + ')');
        segment.setAttribute('opacity', lock);
      });
      if (t > 4800) {
        glow(c, cx, cy, r * 0.62, '#ff981c', ramp(t, 4800, 8400));
        for (const sign of [-1, 1]) {
          for (let k = 0; k < 25; k++) {
            const a = sign * (angle * 2 - k * 0.036);
            glow(c, cx + Math.cos(a) * r * 0.735, cy + Math.sin(a) * r * 0.735,
              r * (0.11 - k * 0.003), sign < 0 ? '#81faff' : '#ffae45', ramp(t, 6600, 8000));
          }
        }
      }
      if (dive > 0) {
        c.save();
        c.globalAlpha = dive;
        c.fillStyle = '#040819';
        c.fillRect(0, 0, w, h);
        glow(c, cx, cy, Math.min(w, h) * 0.8, '#173668');
        for (let j = 0; j < 165; j++) {
          const d = noise(j) * Math.hypot(w, h) * (0.17 + dive * 0.65);
          const a = j * 2.4 + t * 0.00009;
          const point = f => [cx + Math.cos(a) * d * f, cy + Math.sin(a) * d * f];
          line(c, [point(1), point(1.01 + (1 - dive) * 0.5)], '#95dbff94', 0.6 + noise(-j));
        }
        atom(c, cx, cy, Math.min(w, h) * (0.06 + 0.35 * dive), angle, 5, true);
        c.restore();
      }
      if (t > 14900) {
        const unit = Math.min(w / 500, h / 430, 1.6);
        for (const side of [-1, 1]) {
          const age = (t - (side < 0 ? 15400 : 15820)) / 1000;
          if (age < 0 || age > 1.2) continue;
          c.save();
          c.translate(cx + side * 170 * unit, h * 0.035 + 43 * unit);
          c.scale(unit, unit);
          c.fillStyle = '#bdfbffab';
          for (let j = 0; j < 19; j++) {
            c.save();
            c.translate((noise(j) - 0.5) * (60 + age * 250), age * (460 * age - noise(41 + j) * 140));
            c.rotate(j + age * (7 + j));
            c.beginPath();
            c.moveTo(-3, 0); c.lineTo(4, -2); c.lineTo(1, 9);
            c.fill();
            c.restore();
          }
          c.restore();
        }
        c.fillStyle = 'rgba(255,35,10,' + (0.1 + 0.08 * Math.sin(t / 130)) + ')';
        c.fillRect(0, 0, w, h);
        for (const side of [-1, 1]) arc(c, [cx + side * r, cy], [cx, cy], t + side * 90, r * 0.4);
      }
      blast(c, cx, cy, t - 16600, r * 1.2, '#ff6323');
    });
    page.animate([{ opacity: 1 }, { opacity: 0 }], { delay: 17350, duration: 650, fill: 'forwards' });
    try { await fx.finished; } finally { fx.stop(); page.remove(); }
  }

  // Give each segment its own duration. The install engine multiplies w by
  // distance + 0.5, so the impacts line up even when the bay changes sides.
  const flightMs = 13000;
  const plans = new WeakMap();
  function route({ stage, start, slot }) {
    const { width, height } = stage.getBoundingClientRect();
    const dir = slot.x > start.x ? 1 : -1;
    const margin = Math.min(85, width * 0.21);
    const x = f => lerp(margin, width - margin, dir > 0 ? f : 1 - f);
    const y = f => lerp(height * 0.16, Math.min(height * 0.84, slot.y), f);
    const centre = { x: x(0.5), y: y(0.45) };
    const radius = Math.min((width - margin * 2) / 2, height * 0.29);
    const points = [], events = [];
    let last = start, time = 0;
    function add(p, t, spin) {
      const distance = Math.hypot(p.x - last.x, p.y - last.y);
      points.push({ x: p.x, y: p.y, w: (t - time) / (distance + 0.5), r: spin * dir });
      last = p;
      time = t;
    }
    const orbit = u => {
      const a = u * tau * 1.65 + 2.7;
      return { x: centre.x + dir * radius * Math.cos(a),
        y: centre.y + radius * Math.sin(a) * Math.cos(u * Math.PI * 1.3) };
    };
    const first = orbit(0);
    for (let k = 1; k <= 24; k++) {
      const u = k / 24;
      add({ x: lerp(start.x, first.x, u), y: lerp(start.y, first.y, u) - radius * 0.4 * Math.sin(Math.PI * u) }, 1100 * u, 360 * u);
    }
    for (let k = 1; k <= 144; k++) {
      const u = k / 144;
      add(orbit(u), 1100 + 5000 * u, 360 + 1080 * u);
      if ([22, 58, 99, 136].includes(k)) events.push({ ...last, time, split: true });
    }
    // The five charges send the frame on successively shorter ballistic arcs.
    const charges = [[0.16, 0.79], [0.65, 0.44], [0.32, 0.88], [0.88, 0.56], [0.49, 0.82]];
    charges.forEach(([a, b], i) => {
      const from = last, t0 = time, end = 7150 + 1000 * i - 40 * i * i;
      for (let k = 1; k <= 25; k++) {
        const u = k / 25;
        add({ x: lerp(from.x, x(a), u), y: lerp(from.y, y(b), u) - height * 0.21 * 4 * u * (1 - u) },
          lerp(t0, end, u), 1440 + 360 * (i + u));
      }
      events.push({ ...last, time, colour: team[i] });
    });
    const from = last, t0 = time;
    const crest = Math.min(y(0.03), slot.y * 0.45);
    for (let k = 1; k <= 40; k++) {
      const u = k / 40;
      add({ x: lerp(from.x, slot.x, ease(u)), y: lerp(from.y, crest, 1 - (1 - u) ** 3) },
        lerp(t0, 11900, u), 3240 + 450 * ease(u));
    }
    for (let k = 1; k <= 36; k++) {
      const u = k / 36;
      add({ x: slot.x, y: lerp(crest, slot.y, u * u) }, lerp(11900, flightMs - 0.5, u),
        3690 - 90 * ramp(u, 0.64, 1));
    }
    plans.set(stage, { events, width, height });
    return points;
  }

  function trail({ stage, pieces, duration }) {
    const { events, width, height } = plans.get(stage);
    plans.delete(stage);
    const layer = svgEl('svg', { width, height, 'aria-hidden': 'true' }, stage);
    layer.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:visible;z-index:4';
    const scale = Math.min(width, height);
    const fx = scene(layer, width, height, duration, (c, t) => {
      const bounds = stage.getBoundingClientRect();
      const boxes = pieces.map(p => p.getBoundingClientRect());
      const x = boxes.reduce((sum, b) => sum + b.left + b.width / 2, 0) / boxes.length - bounds.left;
      const y = boxes.reduce((sum, b) => sum + b.top + b.height / 2, 0) / boxes.length - bounds.top;
      c.fillStyle = 'rgba(5,12,32,' + (0.82 * ramp(t, 0, 400) * (1 - ramp(t, 11600, 13000))) + ')';
      c.fillRect(0, 0, width, height);
      for (const event of events) {
        const age = t - event.time;
        if (age < -1200 || age > 2650) continue;
        if (age < 0) {
          c.save();
          c.globalAlpha = ramp(age, -1200, -600);
          if (event.split) atom(c, event.x, event.y, scale * 0.096, t / 280, 3, true);
          else {
            glow(c, event.x, event.y, scale * 0.14, event.colour);
            c.strokeStyle = event.colour;
            c.lineWidth = 3;
            c.beginPath();
            c.arc(event.x, event.y, scale * (0.028 - age / 20000), 0, tau);
            c.stroke();
          }
          c.restore();
        } else if (event.split) {
          for (let i = 0; i < 5; i++) {
            const a = i * tau / 5 + event.time;
            const d = scale * 0.28 * Math.min(1, age / 460);
            const px = event.x + d * Math.cos(a), py = event.y + d * Math.sin(a);
            if (age < 460) {
              line(c, [[event.x, event.y], [px, py]], '#ffac5c', 1.5);
              glow(c, px, py, 13, '#fff5be');
            }
            blast(c, px, py, age - 460 - 40 * i, scale * 0.058, '#ff7522');
          }
        } else blast(c, event.x, event.y, age, scale * 0.24, event.colour, true);
      }
      const drill = ramp(t, 10600, 11800), radius = scale * 0.21;
      glow(c, x, y, radius * 0.86, '#ff7c28');
      if (drill < 1) atom(c, x, y, radius * (1 - drill), t / 285, 3, false);
      if (drill > 0) {
        const length = radius * 1.15 * drill * (1 - ramp(t, 12500, 13000));
        for (let k = 0; k < 2; k++) {
          const coil = [];
          for (let j = 0; j <= 120; j++) {
            const u = j / 120, a = u * tau * 5 + t / 42 + k * Math.PI;
            coil.push([x + length * (1 - u) * Math.cos(a) * 0.55, y + length * (u + Math.sin(a) * 0.05)]);
          }
          line(c, coil, '#ff8516aa', 8);
          line(c, coil, '#fffac9', 2);
        }
      }
    });
    return () => { fx.stop(); layer.remove(); };
  }

  // Sample both rails of each foot directly from its compound SVG path.
  function frameParticles(part, m) {
    const particles = [];
    for (const rail of part.querySelectorAll(':scope > path[fill-rule="evenodd"]')) {
      const length = rail.getTotalLength();
      for (let i = 0; i < length; i += 1.7) {
        const p = rail.getPointAtLength(i).matrixTransform(m);
        const seed = particles.length;
        particles.push({ x: p.x, y: p.y, angle: noise(seed) * tau, speed: 0.45 + noise(seed + 41),
          delay: noise(seed * 7) * 580 });
      }
    }
    return particles;
  }

  // Compress the shin about the hip, keeping the other leg planted.
  // Mirrored finish groups already carry their own right-side transform.
  function stompRig(robot) {
    const moving = [];
    for (const number of [3, 4, 14, 15, 24, 34]) {
      const part = robot.querySelector('[data-part-number="' + number + '"]');
      if (!part) continue;
      for (const node of part.children) {
        if (node.hasAttribute('transform') || node.getBBox().x >= 200) continue;
        moving.push({ node, leg: number === 3 || number === 14 });
      }
    }
    return lift => {
      for (const { node, leg } of moving) {
        if (!lift) node.removeAttribute('transform');
        else node.setAttribute('transform', leg
          ? 'translate(0 300) scale(1 ' + (1 - lift / 208) + ') translate(0 -300)'
          : shift(0, -lift));
      }
    };
  }

  let stopLanding;
  async function land({ robot, part, bbox }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const page = pageLayer(), w = innerWidth, h = innerHeight;
    const cx = m.e + (bbox.x + bbox.width / 2) * m.a, cy = m.f + (bbox.y + bbox.height / 2) * m.d;
    const floor = cy + bbox.height * m.d / 2, half = bbox.width * m.a / 2;
    const radius = Math.max(half, Math.min(w, h) * 0.14);
    const particles = frameParticles(part, m);
    const liftFoot = stompRig(robot);
    const boots = [15, 24, 34].map(n => robot.querySelector('[data-part-number="' + n + '"]')).filter(Boolean);
    const dim = path(page, 'M0 0H' + w + 'V' + h + 'H0Z M' + (m.e + m.a * 80) + ' ' + (m.f + m.d * 42) +
      'h' + 240 * m.a + 'v' + 508 * m.d + 'h' + -240 * m.a + 'Z', 'none', 0, '#050b17');
    dim.setAttribute('fill-rule', 'evenodd');
    const readouts = group(page);
    const meters = instruments(readouts, w, h);
    readouts.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'both' });
    const jaws = [-1, 1].map(side => {
      const jaw = group(page);
      rect(jaw, 0, -5, 170, 10, '#9dabb9', '#0b1728');
      rect(jaw, 34, -11, 134, 22, '#374658', '#98a6b3');
      rect(jaw, 36, -9, 130, 4, '#8498a9');
      for (let k = 0; k < 8; k++) path(jaw, 'M' + (42 + 10 * k) + ' -7l-6 14', '#ffba26', 4);
      path(jaw, 'M-6 -19H10L24 -9V9L10 19H-6V11H4V-11H-6Z', '#0b111d', 2, '#92a1a8');
      rect(jaw, 7, -10, 5, 20, '#70edff');
      return { side, jaw };
    });
    const lit = [1, 2, 3, 4].map(n => robot.querySelector('[data-part-number="' + n + '"]')).filter(Boolean);
    const fx = scene(page, w, h, 15000, (c, t) => {
      meters(15200 * (1 - ramp(t, 12200, 14500)));
      const closing = ramp(t, 0, 980) * (1 - ramp(t, 7510, 8550));
      const charge = ramp(t, 4500, 6980);
      const freeze = Math.min(t, 7000);
      dim.setAttribute('opacity', 0.74 * ramp(t, 0, 700) * (1 - ramp(t, 11900, 15000)));
      for (const { side, jaw } of jaws) {
        const x = cx + side * (half + 6 + (1 - closing) * w);
        jaw.setAttribute('transform', shift(x, cy) + ' scale(' + side + ' 1)');
        if (t > 600 && t < 7500) arc(c, [x, cy], [cx + side * half * 0.73, cy - 8], freeze, radius * 0.28);
      }
      const dissolve = ramp(t, 1250, 1850) * (1 - ramp(t, 4000, 4720));
      part.style.opacity = 1 - dissolve;
      for (const panel of boots) panel.style.opacity = 1 - ramp(t, 0, 980) + ramp(t, 7500, 8280);
      if (dissolve > 0) {
        c.save();
        c.globalAlpha = dissolve;
        for (const p of particles) {
          const spread = ramp(t, 1350 + p.delay, 2640) * (1 - ramp(t, 2800 + p.delay, 3930 + p.delay));
          const a = p.angle + spread * t * 0.002;
          const x = p.x + Math.cos(a) * radius * spread * p.speed;
          const y = p.y - (1.3 + Math.sin(a)) * radius * spread * p.speed;
          c.fillStyle = p.speed > 1 ? '#ffb641' : '#c6f6ff';
          c.fillRect(x - 1, y - 1, 2.4, 2.4);
        }
        c.restore();
      }
      if (t > 4500 && t < 7500) {
        const r = radius * charge;
        glow(c, cx, cy, r * 2.4, '#ff5d16');
        atom(c, cx, cy, r * 1.1, freeze / 160, 3, true);
        glow(c, cx, cy, r * 0.95, '#ffb224');
        glow(c, cx, cy, r * 0.54, '#fffdea');
        for (let k = 0; k < 90; k++) {
          const a = tau * k / 90 + freeze / 700;
          const d = r * (0.6 + noise(k + Math.floor(freeze / 85)) * 0.35);
          line(c, [[cx, cy], [cx + Math.cos(a) * d, cy + Math.sin(a) * d]], '#ffea8544', 1.6);
        }
      }
      blast(c, cx, cy, t - 7500, radius * 2.3, '#ff5624', true);
      const stompX = cx - 40 * m.a;
      const lift = ramp(t, 9840, 10900) * (1 - phase(t, 11050, 11240) ** 2);
      liftFoot(lift * 46);
      const impact = t - 11240;
      if (impact >= 0 && impact < 2300) {
        blast(c, stompX, floor, impact, radius * 0.65, '#ff8518', true);
        const wave = phase(impact, 0, 1070);
        c.save();
        c.globalAlpha = 1 - wave;
        c.strokeStyle = '#ffdc90';
        c.lineWidth = 4;
        c.beginPath();
        c.ellipse(stompX, floor, w * wave, radius * wave * 0.42, 0, 0, tau);
        c.stroke();
        for (const side of [-1, 1]) {
          const end = stompX + side * wave * radius * 2.5;
          blast(c, end, floor, impact * 1.4, radius * 0.28, '#c89860', true);
        }
        c.restore();
      }
      const surge = phase(t, 11300, 13800);
      if (surge > 0 && surge < 1) {
        const y = lerp(floor, m.f + 88 * m.d, surge);
        glow(c, cx, y, radius * 0.82, '#ffd467', Math.sin(Math.PI * surge));
        for (const side of [-1, 1]) {
          const x = cx + side * 35 * m.a * (1 - ramp(surge, 0.44, 0.58));
          arc(c, [x, y], [x, y + 45 * m.d], t, 12);
        }
      }
      lit.forEach(node => {
        const n = Number(node.dataset.partNumber);
        const peak = [0, 13200, 12600, 11900, 11240][n];
        const light = ramp(t, peak - 330, peak) * (1 - ramp(t, peak, 14600));
        const hot = n === 4 ? ramp(t, 7500, 8200) * (1 - ramp(t, 9600, 11000)) : 0;
        node.style.filter = light + hot > 0 ? 'brightness(' + (1 + 3 * (light + hot)) + ') drop-shadow(0 0 4px #ff9418)' : '';
      });
    });
    page.animate([{ opacity: 1 }, { opacity: 0 }], { delay: 14000, duration: 1000, fill: 'forwards' });
    stopLanding = fx.stop;
    try { await fx.finished; } finally {
      fx.stop();
      page.remove();
      liftFoot(0);
      for (const panel of boots) panel.style.opacity = '';
      part.style.opacity = '';
      lit.forEach(node => { node.style.filter = ''; });
      if (stopLanding === fx.stop) stopLanding = null;
    }
  }

  // Explicit HQ previews bypass the automatic install queue's motion check.
  // Read the preference when the key is mounted, including after a replay.
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight = { duration: flightMs, wake: false, easing: 'linear', route, trail, land };
  themes.dynaman = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
