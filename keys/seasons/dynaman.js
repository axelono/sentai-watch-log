// Dynaman (1983) — The Dream Engine. All three acts use the install's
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
    c.globalAlpha *= 1 - phase(u, 0.3, 1.4);
    for (let k = 0; k < 55; k++) {
      const a = noise(k + 41) * tau, speed = 0.9 + 3 * noise(k + 22);
      const dx = Math.cos(a) * speed, dy = (floor ? -Math.abs(Math.sin(a)) : Math.sin(a)) * speed;
      const at = f => [dx * f, dy * f + 1.8 * f * f];
      line(c, [at(u), at(Math.max(0, u - 0.045))], k % 3 ? '#ffdf87' : colour, 0.012);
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


  const navy = '#061021', brass = '#ffb431', ice = '#9deaff';
  const gate = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));
  const between = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  const polar = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
  const sides = [-1, 1];
  const projects = ['HYDROGEN ENGINE', 'DEEP SPACE RADIO', 'ARTIFICIAL GILLS', 'HARVEST ROBOT', 'ANIMAL TRANSLATOR'];
  const systems = ['THRUST', 'SIGNAL', 'COOLING', 'SERVOS', 'VOICE'];
  function disc(c, x, y, r, colour) {
    c.beginPath(); c.arc(x, y, r, 0, tau); c.fillStyle = colour; c.fill();
  }
  function text(c, x, y, value, size, colour = ice) {
    c.font = 'bold ' + size + 'px monospace';
    c.fillStyle = colour; c.textAlign = 'center'; c.fillText(value, x, y);
  }
  function plate(c, x, y, w, h, colour = '#546277') {
    c.fillStyle = '#090f1e'; c.fillRect(x - 1, y - 1, w + 2, h + 2);
    c.fillStyle = colour; c.fillRect(x, y, w, h);
    c.fillStyle = '#ffffff59'; c.fillRect(x, y, w, 0.1 * h);
    c.fillStyle = '#00000066'; c.fillRect(x, y + 0.76 * h, w, h * 0.24);
  }
  function vector(parent, content, x, y, width, height) {
    const g = group(parent);
    g.innerHTML = content;
    for (const [attr, value] of Object.entries({ x, y, width, height, overflow: 'visible' }))
      g.firstElementChild.setAttribute(attr, value);
    return g;
  }

  // One clock paints both sides of the SVG, so an electron crossing behind
  // a piece cannot drift out of phase with the same electron in front.
  let current;
  function stageLayers() {
    current?.stop();
    const page = pageLayer(), w = innerWidth, h = innerHeight, unit = Math.min(w, h);
    const art = group(page);
    const holder = svgEl('foreignObject', { width: w, height: h }, page);
    const surface = document.createElement('canvas');
    const ratio = Math.min(root.devicePixelRatio || 1, 1.6, 1850 / Math.max(w, h));
    surface.width = Math.ceil(w * ratio); surface.height = Math.ceil(h * ratio);
    surface.style.cssText = 'width:100%;height:100%;display:block';
    holder.appendChild(surface);
    const front = surface.getContext('2d');
    function play(duration, draw, release) {
      const fx = scene(page, w, h, duration, (back, ms) => {
        if (!front) return;
        front.setTransform(surface.width / w, 0, 0, surface.height / h, 0, 0);
        front.clearRect(0, 0, w, h);
        front.save();
        back.lineCap = front.lineCap = 'round';
        draw(back, front, ms / 1000);
        front.restore();
      });
      page.insertBefore(page.lastElementChild, art);
      let done = false;
      function stop() {
        if (done) return;
        done = true;
        fx.stop(); page.remove(); release?.();
        if (current === job) current = null;
      }
      const job = { stop, finished: fx.finished.finally(stop) };
      current = job;
      return job;
    }
    return { w, h, unit, art, play };
  }

  // Project inclined circles. At lock, the five tracks coincide in pairs
  // on the three 50:16 ellipses engraved on the key, at 0, 60 and 120 degrees.
  function atom(back, front, x, y, r, time, { lock = 0, chaos = 0, collapse = 0,
    count = 5, core = true, escaped = -1, opacity = 1 } = {}) {
    if (r < 1 || opacity <= 0) return;
    for (const c of new Set([back, front])) {
      c.save(); c.translate(x, y); c.globalAlpha *= opacity;
    }
    for (let i = 0; i < count; i++) {
      const tilt = lerp(0.15 + 0.43 * (0.5 + 0.5 * Math.sin(time * 0.44 + i)), 0.32, lock);
      const rot = lerp(i * Math.PI / 5 + 0.72 * Math.sin(time * 0.3 + i) + chaos * Math.sin(time * 3 + i),
        [0, 1, 1, 2, 2][i] * Math.PI / 3, lock);
      const phaseAngle = time * (1.83 + 0.16 * i) + 2.4 * i;
      const target = [0, Math.PI, Math.PI, 0, 0][i];
      const angle = lerp(phaseAngle, target + tau * Math.round((phaseAngle - target) / tau), lock);
      const xy = a => {
        const d = r * (1 + chaos * 0.1 * Math.sin(a * 3 + time));
        const u = Math.cos(a) * d, v = Math.sin(a) * tilt * d;
        return [u * Math.cos(rot) - v * Math.sin(rot), u * Math.sin(rot) + v * Math.cos(rot)];
      };
      const colour = lock > 0.91 ? '#ffa651' : team[i];
      for (const side of sides) {
        const c = side < 0 ? back : front;
        const pts = Array.from({ length: 55 }, (_, j) => xy(side * Math.PI * j / 54));
        line(c, pts, colour + '30', r * 0.044);
        line(c, pts, colour + (side > 0 ? 'ef' : '99'), Math.max(1.1, r * (0.009 + lock * 0.055)));
      }
      if (i === escaped) continue;
      for (let j = 16; j >= 0; j--) {
        const a = angle - 0.048 * j * (1 - lock);
        const c = Math.sin(a) >= 0 ? front : back;
        const [u, v] = xy(a);
        const size = r * (0.085 + 0.028 * Math.sin(a));
        glow(c, u, v, size * 1.8, team[i], (1 - j / 17) * (1 - lock * 0.84));
        if (!j) {
          disc(c, u, v, size * 0.51, colour);
          disc(c, u, v, size * 0.26, '#ffffff');
        }
      }
      if (collapse) {
        const p = xy(angle);
        line(front, [p, [0, 0]], team[i], 1 + collapse * 4);
      }
    }
    if (core) {
      glow(back, 0, 0, r * 0.65, '#ff6517');
      for (let i = 0; i < 17; i++) {
        const [u, v] = polar(i * 2.4 + time * 0.47, r * 0.042 * Math.sqrt(16 - i));
        disc(front, u, v, r * 0.077, i % 2 ? '#f76a32' : '#8acfff');
        glow(front, u - r * 0.028, v - r * 0.03, r * 0.081, '#fffeda');
      }
      glow(front, 0, 0, r * 0.44, '#ffba41', lock);
    }
    back.restore();
    if (front !== back) front.restore();
  }

  // Five working bench models, reused as the fault-correction readouts.
  function model(c, i, t) {
    const colour = team[i], wave = Math.sin(t * 6);
    c.save();
    if (i === 0) {
      for (let k = -1; k <= 1; k++) {
        const x = k * 43, y = 17 * Math.sin(t * 8 + k * 2);
        plate(c, x - 19, -49, 38, 85);
        plate(c, x - 15, -44, 30, 72, navy);
        glow(c, x, -32, 26, '#fe6924', (1 - y / 17) / 2);
        line(c, [[x, y], [x + Math.cos(t * 8) * 12, 42]], ice, 5);
        plate(c, x - 14, y - 11, 28, 16, '#acb9ba');
        disc(c, x, 42, 9, brass);
      }
    } else if (i === 1) {
      for (let j = 0; j < 45; j++) disc(c, noise(j) * 170 - 85, noise(j + 41) * 85 - 60, 0.8, ice);
      line(c, [[-24, 50], [0, 6], [24, 50]], colour, 6);
      c.rotate(0.46 + 0.28 * Math.sin(t * 2));
      c.fillStyle = '#768faa'; c.beginPath(); c.arc(0, -33, 51, 0, Math.PI); c.fill();
      line(c, [[-50, -33], [0, -55], [50, -33]], ice, 2);
      for (let j = 0; j < 6; j++) line(c, [[-49 + 19 * j, -33], [0, 17]], navy, 1);
      glow(c, 0, -55, 14 + 6 * wave, brass);
    } else if (i === 2) {
      for (let j = 0; j < 46; j++) {
        const y = ((noise(j) + 40 - t * 0.42) % 1) * 112 - 56;
        disc(c, 158 * noise(j + 41) - 79, y, 1 + noise(j) * 3, '#73caff92');
      }
      for (const side of sides) for (let j = 0; j < 9; j++) {
        const y = j * 10 - 43;
        line(c, [[0, y + 10], [side * 33, y], [side * (54 + wave * 8), y - 9]], j % 2 ? ice : colour, 4);
      }
      plate(c, -7, -49, 14, 107, '#a3aaba');
    } else if (i === 3) {
      for (let k = -4; k <= 4; k++) {
        const x = k * 19;
        line(c, [[x, 55], [x, 26], [x - 7, 19]], '#83cd76', 2);
        disc(c, x, 23, 5, '#ed6345');
      }
      const x = 55 * Math.sin(t * 2), y = -4 + wave * 19;
      line(c, [[-65, 10], [-27, -47], [x, y]], '#70899c', 13);
      disc(c, -27, -47, 9, colour);
      for (const side of sides) line(c, [[x, y], [x + side * 9, y + 12], [x + side * 5, y + 21]], colour, 3);
    } else {
      // Birdsong into an audio transducer.
      c.fillStyle = colour; c.beginPath();
      c.moveTo(-82, 9); c.quadraticCurveTo(-25, 28, -29, -20); c.lineTo(-43, -14); c.fill();
      disc(c, -31, -14, 13, colour); disc(c, -26, -17, 3, navy);
      line(c, [[-19, -14], [-9, -12 + wave * 3]], brass, 4);
      line(c, [[-80, 26], [-7, 26]], ice, 2);
      for (let j = 0; j < 21; j++) {
        const a = 4 + 26 * Math.sin(j * 0.43 + t * 7) ** 2;
        line(c, [[3 + j * 4, -a], [3 + j * 4, a]], j % 2 ? ice : colour, 2);
      }
    }
    c.restore();
  }


  async function charge({ rotor }) {
    const { w, h, unit, art: page, play } = stageLayers();
    const cx = w / 2, cy = h * 0.475, r = Math.min(w * 0.36, h * 0.218);
    const spacing = Math.min(w / 5.6, h * 0.18), base = h * 0.87;
    const box = rotor.getBoundingClientRect();
    const start = [box.left + box.width / 2, box.top + box.height * 116 / 545];
    const lab = group(page);
    rect(lab, 0, 0, w, h, "#101925");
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

    const key = vector(page, root.SentaiKeys.renderKey('dynaman', 'after'), -120, -116, 240, 545);
    await play(33000, (_, c, t) => {
      const on = gate(t, 0, 0.75, 31.3, 33), lift = ramp(t, 20.5, 23.5);
      const seal = ramp(t, 28.2, 30.5), exit = ramp(t, 31, 33);
      const focus = between([cx, cy - h * 0.074 * seal], start, exit);
      const z = lerp(Math.min(unit / 370, h / 870), box.width / 240, exit);
      key.setAttribute('opacity', (1 - gate(t, 0, 1, 27.6, 29.2)) * (1 - exit));
      const entry = ramp(t, 0, 1);
      key.setAttribute('transform', shift(...between(start, focus, entry)) + ' scale(' + lerp(box.width / 240, z, entry) + ')');
      lab.setAttribute('opacity', on);
      meters(t * 449);
      c.globalAlpha = on;
      const elapsed = Math.max(0, t - 1);
      const i = Math.min(4, Math.floor(elapsed / 3.6)), local = elapsed - 3.6 * i;
      const done = Math.min(5, i + (local >= 2.9 ? 1 : 0));
      const size = Math.min(spacing / 205, h / 875);
      for (let j = 0; j < 5; j++) {
        if (j === 2 && t > 27.6) continue;
        const x = cx + spacing * (j - 2);
        c.save(); c.translate(x, base); c.scale(size, size);
        plate(c, -96, -83, 192, 172, j < done ? team[j] : '#64778a');
        c.fillStyle = navy; c.fillRect(-90, -76, 180, 151);
        model(c, j, t);
        c.restore();
      }
      if (t < 22.5) {
        c.save(); c.translate(cx, cy); c.scale(r / 130, r / 130);
        c.globalAlpha *= 1 - lift;
        plate(c, -156, -117, 312, 234, '#87969f');
        c.fillStyle = '#0b3655'; c.fillRect(-150, -111, 300, 222);
        for (let k = -14; k <= 14; k++) {
          line(c, [[10 * k, -110],[10 * k, 110]], '#58c6fc41', 0.65);
          if (Math.abs(k) < 12) line(c, [[-150, k * 10],[150, k * 10]], '#58c6fc41', 0.65);
        }
        if (t < 19) {
          const progress = gate(local, 0, 0.38, 2.92, 3.6);
          c.save(); c.globalAlpha *= progress; c.scale(0.72 + 0.55 * progress, 0.72 + 0.55 * progress);
          model(c, i, t); c.restore();
          text(c, 0, -88, '0' + (i + 1) + '  /  ' + projects[i], 13, '#fff4c9');
          text(c, 0, 97, local > 2.7 ? 'TRANSFER OK' : 'TEST  ' + Math.floor(local * 37) + '%', 11, team[i]);
          const u = ramp(local, 2.35, 3.55);
          glow(c, u * (i - 2) * 51, 100 * u, 24, team[i], Math.sin(Math.PI * u));
        } else {
          for (let j = 0; j < 3; j++) {
            const u = ramp(t, 19 + j * 0.78, 20.3 + j * 0.78);
            c.save(); c.rotate(j * Math.PI / 3);
            c.beginPath(); c.ellipse(0, 0, 100, 32, 0, 0, tau * u);
            c.strokeStyle = ice; c.lineWidth = 2; c.stroke();
            if (u > 0 && u < 1) {
              const tip = [100 * Math.cos(tau * u), 32 * Math.sin(tau * u)];
              line(c, [[0,0], [tip[0] / 2, -66], tip], '#bcc5c3', 5);
              disc(c, tip[0] / 2, -66, 6, brass); glow(c, ...tip, 9, brass);
            }
            c.restore();
          }
        }
        c.restore();
      }
      team.forEach((colour, j) => {
        const u = ramp(t, 20 + j * 0.53, 22.8 + j * 0.53);
        const p = between([cx + (j - 2) * spacing, base], [cx, cy], u);
        if (j < done) glow(c, ...p, 0.32 * spacing, colour, 1 - u);
      });
      const lock = ramp(t, 26.5, 29.1);
      const radius = lerp(r * (1 + 0.2 * lift), 50 * z, seal);
      atom(c, c, ...focus, radius, Math.min(26.5, t) * 2.18, { lock, opacity: lift * (1 - ramp(t, 30.45, 31.5)) });
      if (t > 28) {
        glow(c, ...focus, 265 * z, '#ff841b', gate(t, 29.8, 30.46, 30.51, 31.6));
        for (let k = 0; k < 12; k++) {
          const p = polar(tau * k / 12, 114 * z * seal);
          glow(c, focus[0] + p[0], focus[1] + p[1], 30 * z, brass, gate(t, 29.6, 30.5, 30.6, 31.7));
        }
      }
    }).finished;
  }

  const plans = new WeakMap(), flightMs = 32000;
  function route({ stage, start, slot }) {
    plans.set(stage, { start, slot });
    return [slot];
  }

  // Three parallax layers under the lab, with distant illuminated vaults.
  function caverns(c, w, h, time) {
    const u = Math.min(w, h);
    c.fillStyle = '#190f24'; c.fillRect(0, 0, w, h);
    glow(c, w / 2, h * 0.65, w * 0.75, '#c64620', 0.84);
    for (let k = 0; k < 3; k++) {
      const span = u * (0.14 + k * 0.09);
      const scroll = time * (0.42 + k * k * 0.53);
      const offset = Math.floor(scroll);
      for (let j = -1; j <= w / span + 1; j++) {
        const x = span * (j - (scroll - offset)), n = j + offset + 31 * k;
        const height = h * (0.12 + 0.32 * noise(n) - 0.045 * k);
        if (k === 0) {
          plate(c, x, h - height, span, height, '#432643');
          for (let l = 0; l < 7; l++) {
            c.fillStyle = '#f1874e'; c.fillRect(x + span * 0.2, h - height + 11 + l * 9, span * 0.58, 2);
          }
        }
        for (const side of sides) {
          c.save(); c.translate(x, side > 0 ? 0 : h); c.scale(1, side);
          const y = height * (side > 0 ? 0.7 : 1);
          c.fillStyle = ['#52233a','#28192b','#100d1c'][k]; c.beginPath();
          c.moveTo(-1, 0); c.lineTo(span * 0.24, y * 0.52); c.lineTo(span * 0.43, y);
          c.lineTo(span * 0.81, y * 0.36); c.lineTo(span + 1, 0); c.fill();
          line(c, [[span * 0.43,y],[span * 0.48,y * 0.65],[span * 0.81,y * 0.36]], '#fa97516e', 2);
          c.restore();
        }
      }
    }
  }

  function sparks(c, x, y, size, t, side) {
    for (let k = 0; k < 70; k++) {
      const u = (noise(k) + t * (0.91 + noise(k + 41))) % 1;
      const at = q => [x + side * q * size * (noise(12 + k) + 0.22),
        y + size * (q * q * 1.8 - q * (0.2 + 1.8 * noise(35 + k)))];
      line(c, [at(u), at(u + 0.04)], k % 3 ? '#ff962e' : '#fff6c8', 1 + noise(k));
    }
  }

  function trail({ stage, pieces, robot, duration }) {
    const { slot, start } = plans.get(stage);
    plans.delete(stage);
    const { art, w, h, unit, play } = stageLayers();
    const box = stage.getBoundingClientRect(), scale = robot.getScreenCTM().a;
    const screen = p => [box.left + p.x, box.top + p.y];
    const from = screen(start), to = screen(slot);
    const frame = vector(art, root.SentaiRobot.render([4], { cradle: false }), -200, -521, 400, 560);
    const rails = Array.from(frame.querySelectorAll('[data-part-number="4"] > path'), node =>
      ({ node, side: node.getBBox().x < 200 ? -1 : 1 }));
    for (const piece of pieces) piece.style.visibility = 'hidden';
    const chase = play(duration, (b, c, t) => {
      const quake = gate(t, 0, 2, 4, 6);
      const launch = ramp(t, 9.8, 12.3), exit = ramp(t, 27.5, 32);
      const run = t + 2.3 * launch * (t - 11);
      const focus = [w * 0.5 + Math.sin(t * 1.8) * unit * 0.11 * launch,
        h * 0.5 + Math.sin(t * 1.37) * unit * 0.14 * launch + quake * Math.cos(t * 47) * 5];
      const p = between(between(from, focus, ramp(t, 0, 2)), to, exit);
      const z = lerp(scale, unit * (0.0034 - launch * 0.00125), gate(t, 0, 2, 27.5, 32));
      const spin = 360 * ramp(t, 13.1, 16.7) - 360 * ramp(t, 20, 23.6) + launch * 15 * Math.sin(t * 3) * (1 - exit);
      const light = gate(t, 0, 1.2, 26.8, 31.7);
      b.globalAlpha = light;
      caverns(b, w, h, run);
      if (t < 12) {
        b.save(); b.globalAlpha *= 1 - ramp(t, 9.9, 11.95);
        const open = ramp(t, 1.7, 4.7);
        for (const side of sides) {
          const y = h / 2 + side * (open * h * 0.32 + 5 * quake * Math.sin(47 * t));
          plate(b, 0, side < 0 ? y - h : y, w, h, '#1b3045');
          for (let j = 0; j < 40; j++) {
            const x = j * w / 40;
            line(b, [[x, y], [x + 12, y + side * 24]], j % 2 ? brass : '#171d26', w / 40);
          }
          const jaw = p[1] + side * unit * (0.28 - 0.22 * gate(t, 4.4, 7.6, 8.6, 10.4) + launch);
          plate(b, p[0] - unit * 0.08, side < 0 ? jaw - h : jaw, unit * 0.16, h, '#586c7b');
          plate(b, p[0] - unit * 0.32, jaw - 13, unit * 0.64, 26, '#a3a398');
          for (const sign of sides) {
            const axis = p[0] + sign * unit * 0.061;
            line(b, [[axis, jaw + side * 14], [axis, jaw + side * h]], '#cfd2ce', 3);
            for (let j = 0; j < 4; j++) {
              disc(b, p[0] + sign * (j + 1) * unit * 0.066, jaw, 5, navy);
              disc(b, p[0] + sign * (j + 1) * unit * 0.066, jaw - 1, 2.4, brass);
            }
          }
        }
        if (t < 4.8) {
          const trace = Array.from({ length: 181 }, (_, i) =>
            [w * (0.14 + 0.004 * i), h * 0.21 + unit * 0.06 * quake * Math.sin(i * 1.7 + t * 22) * noise(i + Math.floor(t * 9))]);
          line(c, trace, '#69ffa4', 2);
          text(c, w / 2, h * 0.12, 'SUBSURFACE ALERT', unit * 0.036, '#ff9965');
          for (let i = 0; i < 12; i++) {
            const pts = [[w * (i / 12), h / 2]];
            for (let j = 1; j < 14 * quake; j++)
              pts.push([w * i / 12 + 38 * (noise(i * 17 + j) - 0.5), h / 2 + (i % 2 ? 1 : -1) * j * h / 31]);
            line(c, pts, '#ffbc5b', 1.7);
          }
        }
        b.restore();
      }
      frame.setAttribute('transform', shift(...p) + ' rotate(' + spin + ') scale(' + z + ')');
      const assemble = ramp(t, 4, 7.75);
      frame.setAttribute('opacity', 1 - gate(t, 0.3, 1.5, 3.6, 5.2));
      for (const { node, side } of rails) node.setAttribute('transform', shift(side * 103 * (1 - assemble), 0));
      if (t > 6 && t < 10) for (const side of sides) {
        const x = p[0] + side * z * (76 - 69 * ramp(t, 6, 9.6));
        glow(c, x, p[1], unit / 10, brass);
        sparks(c, x, p[1], unit / 5, t, side);
      }
      const radius = (0.31 + 0.03 * Math.sin(t * 3)) * unit * (1 - exit * 0.72);
      const events = [12.9, 15.7, 18.5, 21.3, 24.1];
      let escaped = -1;
      for (const [i, when] of events.entries()) {
        const dt = t - when;
        if (dt < -0.92 || dt > 2.3) continue;
        const side = i % 2 ? 1 : -1;
        const hit = [w * (side < 0 ? 0.16 : 0.84), h * (i % 3 ? 0.28 : 0.72)];
        if (dt < 0) {
          const x = hit[0] + side * unit * (-dt);
          b.beginPath(); b.moveTo(x, hit[1]); b.lineTo(x + side * unit * 0.14, 0);
          b.lineTo(x - side * unit * 0.14, 0); b.fillStyle = '#8c486d'; b.fill();
          line(b, [[x, hit[1]], [x, 0]], '#ffb680', 3);
        }
        if (dt < 0.9) {
          escaped = i;
          const q = between(hit, p, Math.abs(dt) / 0.92);
          q[1] += Math.sin(dt * 3.41) * unit * 0.19;
          line(c, [p, q], team[i] + '87', 2);
          glow(c, ...q, unit * 0.085, team[i]); disc(c, ...q, unit * 0.012, '#ffffff');
        }
        blast(b, ...hit, dt * 1000, unit * 0.18, team[i]);
      }
      if (launch && !exit) {
        for (let k = 0; k < 50; k++) {
          const x = w * ((noise(k) + t * (1 + noise(k + 17))) % 1);
          const y = h * noise(k + 38);
          line(b, [[x, y], [x - unit * 0.24, y]], '#ffdf944c', 1.4);
        }
      }
      b.globalAlpha = 1;
      atom(b, c, ...p, radius, t * 2.3, { core: false, escaped, chaos: gate(t, 12, 14, 24, 27),
        opacity: gate(t, 7.8, 10.2, 29.7, 32) });
      if (t > 27) for (const side of sides) {
        const a = [p[0] + 40 * z * side, p[1]], b = [to[0] + 40 * scale * side, to[1]];
        line(c, [a, b], '#ffbd537a', 1.5);
        glow(c, ...b, unit * 0.054, brass, exit);
      }
    }, () => { for (const piece of pieces) piece.style.visibility = ''; });
    return chase.stop;
  }

  function frameParticles(part) {
    const particles = [];
    for (const rail of part.querySelectorAll(':scope > path[fill-rule="evenodd"]')) {
      const length = rail.getTotalLength();
      for (let i = 0; i < length; i += 1.7) {
        const p = rail.getPointAtLength(i);
        const seed = particles.length;
        particles.push({ x: p.x - 200, y: p.y - 521, angle: noise(seed) * tau, speed: 0.45 + noise(seed + 41),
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


  const delays = [0, 0.48, 0.96, 0.72, 0.24];

  // Fresh soil travels ballistically. The smoke stays aloft after the sparks fall.
  function mortar(c, x, y, size, age, colour, seed) {
    if (age < 0 || age > 6) return;
    blast(c, x, y, age * 1000, size, colour, true);
    c.save();
    c.translate(x, y); c.scale(size, size);
    for (let k = 0; k < 75; k++) {
      const n = k + seed * 103;
      const u = age - noise(n) * 0.43;
      if (u < 0) continue;
      const dx = noise(n + 3) - 0.5, speed = 1.5 + 4 * noise(n + 700);
      const py = 3.25 * u * u - speed * u;
      if (py < 0) {
        c.fillStyle = k % 3 ? '#392526' : '#ff982e';
        c.fillRect(dx * u * 2, py, 0.04, 0.03 + noise(n) * 0.09);
      }
      if (k % 3 === 0) {
        const height = (1 - Math.exp(-3 * u)) * speed * 0.25 + u * 0.3;
        const radius = 0.16 + noise(n + 28) * 0.42 + u * 0.15;
        glow(c, dx * (1.1 + u) + u * 0.14, -height, radius, k % 2 ? '#aba39c' : '#534950',
          gate(u, 0.12, 0.66, 1.45, 5.5) * 0.32);
      }
    }
    c.restore();
  }

  function works(c, w, h, y, t, heat) {
    c.fillStyle = '#0c1323'; c.fillRect(0, 0, w, h);
    const width = Math.min(w, h);
    glow(c, w / 2, y, width, '#983817', 0.27 + 0.68 * heat);
    for (let j = -6; j <= 6; j++) {
      const x = w * 0.5 + j * width * 0.19;
      plate(c, x, 0, width * 0.016, y, '#30384a');
      for (let k = 0; k < 6; k++) {
        const top = y * k / 6;
        line(c, [[x, top], [x + width * 0.19, top + y / 6]], '#3d3f4b', 3);
        line(c, [[x + width * 0.19, top], [x, top + y / 6]], '#252936', 3);
      }
      const light = Math.sin(t * 5 + j) ** 4;
      glow(c, x, y * 0.31, width * 0.067, '#ff3217', heat * light);
      disc(c, x, y * 0.31, 3, heat > 0.5 ? '#ff5435' : ice);
      line(c, [[w / 2 + j * width * 0.043, y], [x, h]], '#766965', 1.5);
    }
    plate(c, 0, y, w, 12);
    for (let j = 0; j < w; j += 32) line(c, [[j, y + 2], [j + 8, y + 9]], brass, 5);
  }

  // Paint the sustained coloured jets after all five smoke caps. The hot
  // centres cool first, leaving long tongues of colour as the embers lift.
  function jet(c, x, y, size, age, colour, i) {
    if (age <= 0 || age >= 2.5) return;
    const strength = gate(age, 0, 0.18, 0.93, 2.5);
    c.save();
    c.translate(x, y); c.scale(size, size);
    c.globalAlpha *= strength;
    const height = (1 - Math.exp(-5 * age)) * (i === 2 ? 0.74 : 0.51 + 0.09 * (i % 2));
    for (let k = 0; k < 42; k++) {
      const u = (noise(k * 31 + i) + age * (0.82 + noise(k))) % 1;
      const dx = (noise(k + 17) - 0.5) * 0.15 * u + 0.026 * (i - 2) * u;
      const dy = -height * u * (0.68 + noise(k + 45) * 0.32);
      glow(c, dx, dy, 0.105 - u * 0.042, colour, 0.92 * (1 - u * 0.55));
      if (u < 0.55) glow(c, dx, dy, 0.053, '#fff0a6', (0.55 - u) * 1.45);
    }
    for (let k = 0; k < 54; k++) {
      const u = (age * 0.83 + noise(k + 74)) % 1;
      const dx = u * (noise(k + 15) - 0.5) * 0.31;
      const dy = -height * u * (1.62 - u * 0.55) * (0.64 + noise(k + 27) * 0.52);
      line(c, [[dx, dy],[dx * 0.96, dy * 0.96]], k % 3 ? colour : '#fff6cc', 0.0027);
    }
    c.restore();
  }

  async function land({ robot, bbox, rack }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const { w, h, art, unit, play } = stageLayers();
    const slot = [m.e + m.a * (bbox.x + bbox.width / 2), m.f + m.d * (bbox.y + bbox.height / 2)];
    const scale = Math.min(w / 382, h / 705);
    const body = vector(art, root.SentaiRobot.render(4), -200, -521, 400, 560);
    const foot = body.querySelector('[data-part-number="4"]');
    const lift = stompRig(body);
    const dust = frameParticles(foot);
    const board = group(art), read = instruments(board, w, h * 0.8);
    const key = vector(art, root.SentaiKeys.renderKey('dynaman', 'after'), -120, -116, 240, 545);
    const dock = rack?.getBoundingClientRect?.();
    const home = dock && dock.bottom > 0 && dock.top < h ? [dock.left + dock.width / 2, dock.top + dock.height * 0.22] : slot;
    const jaws = sides.map(side => {
      const jaw = group(art);
      rect(jaw, 0, -6, 310, 12, '#9dabb9', '#0b1728');
      rect(jaw, 35, -13, 245, 26, '#374658', '#98a6b3');
      rect(jaw, 36, -10, 238, 5, '#8498a9');
      for (let k = 0; k < 17; k++) path(jaw, 'M' + (42 + 13 * k) + ' -8l-7 16', brass, 5);
      path(jaw, 'M-6 -19H10L24 -9V9L10 19H-6V11H4V-11H-6Z', '#0b111d', 2, '#92a1a8');
      rect(jaw, 7, -10, 5, 20, '#70edff');
      return { side, jaw };
    });
    await play(39000, (b, c, t) => {
      const close = gate(t, 0, 2, 36, 39);
      const pressure = gate(t, 2.4, 7, 8.6, 19.3);
      const shock = gate(t, 26.94, 27.04, 27.12, 27.9) + gate(t, 29.3, 29.4, 29.51, 30.1);
      const tremor = (pressure * 2.3 + shock * 8) * Math.sin(t * 45);
      const [x, y] = between(slot, [w / 2 + tremor, h * 0.845 + tremor / 2], close);
      const s = lerp(m.a, scale, close), floor = y + 13 * s;
      b.globalAlpha = close;
      works(b, w, h, floor, t, pressure);
      body.setAttribute('transform', shift(x, y) + ' scale(' + s + ')');
      body.setAttribute('opacity', close);
      lift(53 * gate(t, 28.1, 29.15, 29.19, 29.4));
      board.setAttribute('opacity', gate(t, 0, 1, 19.5, 21));
      read(2000 + pressure * 12800 + Math.sin(t * 5) * 490);
      const closing = gate(t, 0.45, 2.35, 18, 20);
      for (const { side, jaw } of jaws) {
        const jx = x + side * (s * 81 + w * (1 - closing));
        jaw.setAttribute('transform', shift(jx, y) + ' scale(' + side * s + ' ' + s + ')');
        if (t > 2.1 && t < 17.4) arc(c, [jx, y], [x + side * 37 * s, y - 20 * s], t * 1000, 38 * s);
        if (t > 4 && t < 12.5) {
          for (let j = 0; j < 32; j++) {
            const u = (noise(j) + t * 0.8) % 1;
            glow(c, jx + side * (unit * 0.21 * u + Math.cos(j) * u * 38), y - unit * 0.4 * u,
              unit * 0.088 * u, '#aaddff', (1 - u) * gate(t, 4, 5.5, 10, 12.5));
          }
        }
      }
      const disassemble = gate(t, 2.6, 3.8, 5.7, 7.5);
      foot.style.opacity = 1 - disassemble;
      if (disassemble) for (const p of dust) {
        const spread = gate(t, 2.6 + p.delay / 1000, 4.6, 5, 6.7 + p.delay / 1000);
        const a = p.angle + t * spread;
        const dx = p.x + Math.cos(a) * 107 * spread * p.speed;
        const dy = p.y - (1.6 + Math.sin(a)) * 136 * spread * p.speed;
        disc(c, x + dx * s, y + dy * s, 1.9 * s, p.speed > 1 ? '#ffab43' : ice);
      }
      const mid = y - 206 * s;
      const radius = unit * 0.416;
      if (t > 6 && t < 20.5) {
        const order = [0, 2, 3, 4, 1];
        const index = Math.min(4, Math.floor((t - 6) / 2.7)), i = order[index];
        const u = phase(t, 6 + index * 2.7, 8.7 + index * 2.7);
        const left = w > h ? x - unit * 0.43 : x;
        const top = w > h ? h * 0.48 : h * 0.34;
        c.save(); c.translate(left, top);
        const z = Math.min(w / 425, h / 855);
        c.scale(z, z); c.globalAlpha = gate(t, 6, 6.3, 19.5, 20.5);
        plate(c, -116, -103, 232, 206, '#627082');
        c.fillStyle = '#071427'; c.fillRect(-110, -96, 220, 192);
        model(c, i, t);
        text(c, 0, -72, systems[i] + (u < 0.7 ? '  FAULT' : '  LOCK'), 15, u < 0.7 ? '#ff8664' : '#81ffac');
        for (let j = 0; j < 5; j++) plate(c, j * 39 - 94, 73, 33, 9,
          j < index || (j === index && u >= 0.7) ? team[order[j]] : '#37425a');
        c.restore();
        const q = between([left, top], [x, mid], ramp(u, 0.62, 1));
        glow(c, ...q, unit * 0.1, team[i], ramp(u, 0.56, 0.68));
      }
      const lock = ramp(t, 22.3, 24.8), collapse = phase(t, 25.6, 27) ** 2;
      const mass = ramp(t, 4.2, 6.9);
      const cy = lerp(y, mid, mass);
      const r = radius * mass * (0.46 + 0.54 * ramp(t, 18, 22)) * (1 - collapse);
      const clock = Math.min(t, 22.3) * 1.95;
      atom(b, c, x, cy, r, clock, { lock, collapse, chaos: pressure * 0.68 });
      glow(c, x, cy, radius * 0.82, '#ffcd52', gate(t, 25.6, 26.96, 27, 27.6));
      if (t > 26.9) {
        mortar(b, x, mid, radius * 0.83, t - 27, '#ff741e', 103);
        for (let i = 0; i < 5; i++) {
          const side = i % 2 ? 1 : -1;
          mortar(b, x + side * unit * (0.11 + i * 0.075), floor, unit * 0.29,
            t - 27.44 - i * 0.35, '#fc6e15', i * 10);
        }
        mortar(c, x - s * 40, floor, unit * 0.123, t - 29.4, brass, 77);
        for (const side of sides) {
          if (t > 29.4 && t < 31.3) sparks(c, x - s * 40, floor, unit * 0.34, t, side);
        }
        team.forEach((colour, i) => {
          const age = t - 30.65 - delays[i];
          mortar(b, x + (i - 2) * unit * 0.19, floor, unit * (i === 2 ? 0.46 : 0.35), age, colour, 61 + i * 25);
        });
      }
      team.forEach((colour, i) => {
        const age = t - 30.65 - delays[i];
        jet(b, x + (i - 2) * unit * 0.19, floor, unit, age, colour, i);
      });
      const dockAt = between([w / 2, h * 0.39], home, ramp(t, 36.5, 39));
      key.setAttribute('opacity', gate(t, 33, 34.5, 38, 39));
      key.setAttribute('transform', shift(...dockAt) + ' scale(' + lerp(Math.min(unit / 585, h / 785), 0.15, ramp(t, 36.5, 39)) + ')');
      if (t > 32.5 && t < 37) team.forEach((colour, i) => {
        const u = ramp(t, 32.5 + i * 0.26, 35.2 + i * 0.29);
        const fly = f => {
          const pos = between([x + (i - 2) * unit * 0.19, y], dockAt, f);
          pos[0] += unit * 0.13 * Math.sin(f * tau + i) * Math.sin(Math.PI * f);
          pos[1] -= unit * 0.44 * Math.sin(f * Math.PI);
          return pos;
        };
        for (let j = 0; j < 20; j++) glow(c, ...fly(Math.max(0, u - j * 0.009)), unit * (0.04 - j * 0.0016),
          colour, (1 - j / 20) * gate(t, 32.5, 33, 36.3, 37));
        glow(c, ...fly(u), 8, '#ffffff');
      });
    }).finished;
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
