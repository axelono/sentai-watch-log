// Bioman (1984) — The Genesis Sequence. Five cells carry the key's helix
// from the scanner through the flight and into the new chest frame.
(function (root) {
  'use strict';
  const { themes, svgEl, clamp, lerp, randomId, pageLayer } = root.SentaiKeyTurnKit;
  const BIO_LIME = '#d0ef72', BIO_GLOW = '#a6ec53', BIO_LIGHT = '#f1ffd1';
  const BIO_MEMBERS = ['#e8473c', '#3dbb5b', '#3c7fe0', '#f2c230', '#ff7fb0'];
  let bioCirculation = null;

  function bioVeins(robot, part, cx, cy) {
    if (bioCirculation) bioCirculation.remove();
    const layer = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, robot);
    const lines = [];
    const add = (g, hidden) => {
      for (const shape of g.querySelectorAll(':scope > path')) {
        if (!hidden && shape.getAttribute('stroke-dasharray')) continue; // a ghost outline, not an installed part
        const d = shape.getAttribute('d');
        const bb = shape.getBBox();
        const dist = Math.hypot(bb.x + bb.width / 2 - cx, bb.y + bb.height / 2 - cy);
        const base = svgEl('path', { d, stroke: BIO_GLOW, 'stroke-width': 2.2, opacity: 0 }, layer);
        const flow = svgEl('path', { d, stroke: BIO_LIGHT, 'stroke-width': 2.6, pathLength: 1, 'stroke-dasharray': '0.18 0.82', opacity: 0 }, layer);
        flow.style.filter = `drop-shadow(0 0 3px ${BIO_LIME})`;
        lines.push({ base, flow, dist, y: bb.y + bb.height / 2, newcomer: hidden });
      }
    };
    for (const g of robot.querySelectorAll(':scope > g[data-part-number]')) if (g !== part) add(g, false);
    if (!lines.length) { layer.remove(); return null; }
    const far = Math.max(...lines.map(l => l.dist)) || 1;
    const api = {
      beat(delay, only) {
        for (const l of lines) {
          if (only && !l.newcomer) continue;
          const lag = delay + (only ? 0 : 260 * l.dist / far);
          l.flow.animate([{ opacity: 0, strokeDashoffset: 0.18 }, { opacity: 1, offset: 0.15 }, { opacity: 0, strokeDashoffset: -0.82 }],
            { duration: 520, delay: lag, easing: 'ease-out' });
          l.base.animate([{ opacity: 0 }, { opacity: 0.8, offset: 0.2 }, { opacity: 0.28 }], { duration: 520, delay: lag, fill: 'forwards' });
        }
      },
      join(g) { add(g, true); },
      // a wave of life from the feet up: every vein lights in turn, lowest first
      wave(delay, duration) {
        const ys = lines.map(l => l.y), lo = Math.min(...ys), hi = Math.max(...ys), span = (hi - lo) || 1;
        for (const l of lines) {
          const lag = delay + duration * (hi - l.y) / span;
          l.flow.animate([{ opacity: 0, strokeDashoffset: 0.18 }, { opacity: 1, offset: 0.2 }, { opacity: 0, strokeDashoffset: -0.82 }],
            { duration: 700, delay: lag, easing: 'ease-out' });
          l.base.animate([{ opacity: 0.28 }, { opacity: 1, offset: 0.2 }, { opacity: 0.5 }], { duration: 900, delay: lag, fill: 'forwards' });
        }
      },
      fade(delay, duration) {
        return Promise.allSettled(lines.map(l => l.base.animate([{ opacity: 0.28 }, { opacity: 0.6, offset: 0.15 }, { opacity: 0 }],
          { duration, delay, fill: 'forwards' }).finished)).then(api.remove);
      },
      remove() { layer.remove(); if (bioCirculation === api) bioCirculation = null; },
    };
    bioCirculation = api;
    return api;
  }

  // the heart monitor's trace, d ms after a beat: a small dip, the spike, a deeper dip, then the slow T wave
  function bioEcg(d) {
    if (!(d >= 0) || d >= 420) return 0;
    const seg = [[0, 0], [18, -0.18], [40, 1], [64, -0.4], [92, 0], [210, 0], [270, 0.24], [340, 0.24], [420, 0]];
    for (let i = 1; i < seg.length; i++) if (d <= seg[i][0]) {
      const [a, va] = seg[i - 1], [b, vb] = seg[i];
      return va + (vb - va) * (d - a) / (b - a);
    }
    return 0;
  }

  const tau = Math.PI * 2;
  const mint = '#58ffd0', gold = '#ffe18f', teal = '#15cbb9';
  const phase = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const smooth = u => u * u * (3 - 2 * u);
  const rise = (t, a, b) => smooth(phase(t, a, b));
  const noise = i => {
    const f = Math.sin(i * 84.19 + 1.33) * 37419.27;
    return f - Math.floor(f);
  };
  const move = (x, y) => 'translate(' + x + ' ' + y + ')';
  const group = (parent, transform = '') => svgEl('g', { transform }, parent);
  function panel(parent, x, y, width, height, rx, fill, stroke) {
    return svgEl('rect', { x, y, width, height, rx, fill, stroke }, parent);
  }
  function title(parent, x, y, text, size, fill = BIO_LIGHT) {
    const label = svgEl('text', { x, y, 'text-anchor': 'middle', fill, 'font-size': size,
      'font-family': 'monospace', 'font-weight': 'bold', 'letter-spacing': size * 0.14 }, parent);
    label.textContent = text;
  }

  // A canvas belongs to the SVG it illuminates, including its scroll offset.
  function surface(parent, w, h) {
    const host = svgEl('foreignObject', { width: w, height: h }, parent);
    const canvas = document.createElement('canvas');
    const ratio = Math.min(1.6, root.devicePixelRatio || 1, 1750 / Math.max(w, h));
    canvas.width = Math.ceil(w * ratio);
    canvas.height = Math.ceil(h * ratio);
    canvas.style.cssText = 'width:100%;height:100%;display:block';
    host.appendChild(canvas);
    const c = canvas.getContext('2d');
    if (c) c.scale(canvas.width / w, canvas.height / h);
    return c;
  }

  function drive(node, duration, render) {
    const clock = node.animate([{ opacity: 1 }, { opacity: 1 }], { duration, fill: 'both' });
    let raf, previous = -1;
    function frame() {
      if (!node.isConnected || clock.playState === 'idle') return;
      const t = clock.currentTime || 0;
      if (t !== previous) render(t);
      previous = t;
      if (clock.playState !== 'finished') raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return { finished: clock.finished.catch(() => {}), stop() {
      cancelAnimationFrame(raf);
      clock.cancel();
    } };
  }

  // Reuse tiny phosphor textures for the thousands of moving particles.
  const lights = new Map();
  function glow(c, x, y, r, colour, alpha = 1) {
    if (alpha <= 0 || r <= 0) return;
    if (!lights.has(colour)) {
      const sprite = document.createElement('canvas');
      sprite.width = sprite.height = 96;
      const ctx = sprite.getContext('2d');
      const gradient = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
      gradient.addColorStop(0, colour);
      gradient.addColorStop(0.22, colour + '9c');
      gradient.addColorStop(0.62, colour + '29');
      gradient.addColorStop(1, colour + '00');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 96, 96);
      lights.set(colour, sprite);
    }
    const old = c.globalAlpha;
    c.globalAlpha *= alpha;
    c.drawImage(lights.get(colour), x - r, y - r, r * 2, r * 2);
    c.globalAlpha = old;
  }
  function dot(c, x, y, r, colour) {
    c.fillStyle = colour;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  }
  function stroke(c, points, colour, width) {
    c.beginPath();
    for (const p of points) c.lineTo(p.x, p.y);
    c.strokeStyle = colour;
    c.lineWidth = width;
    c.stroke();
  }

  // The membrane breathes; on contact it stretches along the direction of travel.
  function cell(c, x, y, r, colour, time, strain = 0) {
    if (r < 0.5) return;
    c.save();
    c.translate(x, y);
    c.scale(1 + strain, 1 / (1 + strain));
    const skin = c.createRadialGradient(-r * 0.2, -r * 0.15, 0, 0, 0, r);
    skin.addColorStop(0, colour + '98');
    skin.addColorStop(0.56, colour + '18');
    skin.addColorStop(0.89, colour + '36');
    skin.addColorStop(1, colour + 'aa');
    c.beginPath();
    for (let i = 0; i < 72; i++) {
      const a = tau * i / 72;
      const rad = r * (1 + 0.054 * Math.sin(a * 3 + time) + 0.028 * Math.cos(a * 5 - time));
      c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    c.closePath();
    c.fillStyle = skin;
    c.fill();
    c.lineWidth = Math.max(1, r * 0.023);
    c.strokeStyle = colour;
    c.stroke();
    for (let k = 0; k < 22; k++) {
      const a = k * 2.4 + time * (0.15 + noise(k) * 0.23), d = r * (0.32 + noise(k + 17) * 0.53);
      dot(c, Math.cos(a) * d, Math.sin(a) * d, r * (0.012 + noise(-k) * 0.045), colour + 'ac');
    }
    glow(c, 0, 0, r * 0.7, colour);
    dot(c, 0, 0, r * 0.18, colour);
    glow(c, -r * 0.06, -r * 0.06, r * 0.23, '#ffffff');
    c.beginPath();
    c.arc(0, 0, r * 0.85, 3.62, 4.5);
    c.strokeStyle = '#effff4b0';
    c.lineWidth = r * 0.045;
    c.stroke();
    c.restore();
  }

  // Project a pair of complementary strands. Depth orders the backbone
  // segments on either side of the actual key, flying metal or robot.
  function helix(back, front, at, radius, turns, spin, zipper = -1) {
    const count = Math.round(turns * 28);
    const previous = [];
    for (let k = 0; k <= count; k++) {
      const u = k / count, centre = at(u), a = spin + u * turns * tau;
      const gap = 1 - rise(Math.abs(u - zipper), 0.025, 0.17);
      const ends = [];
      for (let side = 0; side < 2; side++) {
        const sign = side ? -1 : 1, z = Math.cos(a) * sign;
        const colour = side ? mint : BIO_LIME;
        const offset = sign * radius * lerp(Math.sin(a), 1.18, gap);
        const p = { x: centre.x + centre.nx * offset, y: centre.y + centre.ny * offset };
        const c = z > 0 ? front : back;
        const size = Math.max(1.2, radius * (0.062 + z * 0.026));
        if (previous[side]) {
          stroke(c, [previous[side], p], colour + '36', size * 2.3);
          stroke(c, [previous[side], p], colour + (z > 0 ? 'ed' : '80'), size * 0.77);
        }
        if (k % 2 === 0) {
          glow(c, p.x, p.y, size * 3.4, colour, 0.66);
          dot(c, p.x, p.y, size, z > 0 ? BIO_LIGHT : colour);
        }
        ends.push(p);
        previous[side] = p;
      }
      if (k % 2 === 0) {
        ends.forEach((p, side) => {
          const q = ends[1 - side], f = 0.495 * (1 - gap);
          const tip = { x: lerp(p.x, q.x, f), y: lerp(p.y, q.y, f) };
          const colour = BIO_MEMBERS[(k / 2 + side + 1) % 5];
          stroke(back, [p, tip], colour + 'c5', Math.max(1.5, radius * 0.049));
          if (gap > 0) glow(back, tip.x, tip.y, radius * 0.12, gold, gap);
        });
      }
    }
  }

  function neural(c, a, b, growth, colour, size, seed) {
    if (growth <= 0) return;
    let p = a;
    for (let j = 1; j <= 16; j++) {
      const u = j / 16;
      if (u > growth) break;
      const q = { x: lerp(a.x, b.x, u) + (noise(j + seed) - 0.5) * size * Math.sin(u * Math.PI),
        y: lerp(a.y, b.y, u) + (noise(seed - j) - 0.5) * size * Math.sin(u * Math.PI) };
      stroke(c, [p, q], colour + '85', 1.7);
      if (j % 3 === 1) {
        const branch = { x: q.x + size * (noise(j) - 0.5) * 2, y: q.y - size * 0.65 };
        stroke(c, [q, branch], colour + '72', 1);
        glow(c, branch.x, branch.y, 5, colour);
      }
      glow(c, q.x, q.y, j + 1 > growth * 16 ? 12 : 4, colour);
      p = q;
    }
  }

  // A sealed observation cabinet, with five glass culture tubes and a
  // graduated optical ring. The centre of the lens is the key's DNA emblem.
  function cabinet(page, w, h, r) {
    const lab = group(page);
    const defs = svgEl('defs', {}, lab);
    const id = randomId('bio-glass');
    const glass = svgEl('linearGradient', { id }, defs);
    ['#143135', '#8ce4dc', '#17494c', '#06191f', '#123e49', '#579290', '#08272d'].forEach((colour, i) =>
      svgEl('stop', { offset: i / 6, 'stop-color': colour }, glass));
    const cx = w / 2, cy = h * 0.43;
    const rack = Math.min(w / 5.55, h * 0.19);
    const y = h * 0.835;
    title(lab, cx, h * 0.075, 'BIO   /   GENESIS', clamp(w / 28, 13, 23), mint);
    for (const side of [-1, 1]) {
      const rail = group(lab, move(cx + side * Math.min(w * 0.44, r * 1.7), cy));
      for (let k = -14; k <= 14; k++) {
        const length = k % 5 ? r * 0.04 : r * 0.095;
        panel(rail, -length / 2, k * r / 16, length, 1.5, 0, '#6fd5c9', 'none');
      }
    }
    const dial = group(lab, move(cx, cy));
    for (const factor of [0.92, 1, 1.17]) svgEl('circle', {
      r: r * factor, fill: 'none', stroke: '#488587', 'stroke-width': factor === 1 ? 4 : 1
    }, dial);
    const ticks = group(dial);
    for (let k = 0; k < 96; k++) {
      const marker = group(ticks, 'rotate(' + k * 3.75 + ')');
      panel(marker, -1.5, -r * 1.13, 3, r * (k % 8 ? 0.043 : 0.115), 1, k % 8 ? '#508683' : BIO_LIME, 'none');
    }
    const tubes = BIO_MEMBERS.map((colour, i) => {
      const x = cx + (i - 2) * rack, tube = group(lab, move(x, y));
      const width = rack * 0.64, height = Math.min(h * 0.205, rack * 1.95);
      panel(tube, -width / 2, -height / 2, width, height, width * 0.42, 'url(#' + id + ')', '#aad5cb');
      panel(tube, -width * 0.44, -height * 0.45, width * 0.88, height * 0.9, width * 0.38, '#06192087', colour);
      for (const side of [-1, 1]) {
        const cap = side * height * 0.41;
        panel(tube, -width * 0.56, cap - 6, width * 1.12, 12, 3, '#1b343e', '#9bbfbe');
        panel(tube, -width * 0.43, cap - 2, width * 0.86, 4, 1, colour, 'none');
      }
      for (let j = -3; j <= 3; j++) panel(tube, width * 0.26, height * j / 11, width * 0.14, 1, 0, '#b5e5df', 'none');
      return { x, y, colour, width, height };
    });
    return { lab, tubes, ticks };
  }

  let stopLanding;
  async function charge({ rotor }) {
    if (stopLanding) stopLanding();
    const page = pageLayer(), w = innerWidth, h = innerHeight;
    const cx = w / 2, cy = h * 0.43, r = Math.min(w * 0.335, h * 0.244);
    const box = rotor.getBoundingClientRect();
    panel(page, 0, 0, w, h, 0, '#03141e', 'none');
    const { lab, tubes, ticks } = cabinet(page, w, h, r);
    const back = surface(page, w, h);
    const key = group(page);
    key.innerHTML = root.SentaiKeys.renderKey('bioman', 'after');
    const face = key.firstElementChild;
    for (const [name, value] of Object.entries({ x: -120, y: -112, width: 240, height: 258, viewBox: '0 0 240 258', overflow: 'hidden' }))
      face.setAttribute(name, value);
    const front = surface(page, w, h);
    page.animate([{ opacity: 0 }, { opacity: 1, offset: 0.04 }, { opacity: 1, offset: 0.95 }, { opacity: 0 }],
      { duration: 17000, fill: 'both' });
    const fx = drive(lab, 17000, t => {
      if (!back || !front) return;
      for (const c of [back, front]) c.clearRect(0, 0, w, h);
      const lens = rise(t, 0, 1100), dive = rise(t, 9800, 12300);
      const grow = rise(t, 6750, 10100);
      const zoom = lerp(box.width / 240, r / 202, lens) * (1 + 9 * dive);
      key.setAttribute('transform', move(lerp(box.left + box.width / 2, cx, lens),
        lerp(box.top + box.height * 112 / 545, cy, lens)) + ' scale(' + zoom + ')');
      key.setAttribute('opacity', 1 - rise(t, 9900, 11100));
      ticks.setAttribute('transform', 'rotate(' + t / 48 + ')');
      lab.style.visibility = dive >= 1 ? 'hidden' : '';
      glow(back, cx, cy, r * 1.8, '#0a9388', 0.47);
      const scan = phase(t, 1050, 6250);
      if (scan > 0 && scan < 1) {
        const sy = cy - r * 0.7 * Math.cos(scan * Math.PI * 3);
        const length = Math.sqrt(r * r - (sy - cy) ** 2);
        front.fillStyle = '#67ffd625';
        front.fillRect(cx - length, sy - 10, length * 2, 20);
        stroke(front, [{ x: cx - length, y: sy }, { x: cx + length, y: sy }], mint, 2);
        for (let i = 0; i < 7; i++) {
          const a = i * tau / 7;
          neural(front, { x: cx, y: cy }, { x: cx + Math.cos(a) * r * 0.48,
            y: cy + Math.sin(a) * r * 0.48 }, scan, mint, r / 10, i);
        }
      }
      tubes.forEach(({ x, y, colour, width, height }, i) => {
        // Each vacated chamber keeps its own electrophoresis pattern until the dive.
        const readout = rise(t, 3550 + i * 470, 5800 + i * 470);
        if (readout && !dive) {
          back.save();
          for (let band = 0; band < 24 * readout; band++) {
            const signal = noise(31 * i + band);
            if (signal < 0.34) continue;
            back.globalAlpha = signal * (1 - grow);
            back.fillStyle = signal > 0.86 ? BIO_LIGHT : colour;
            back.fillRect(x - width * 0.28, y + height * (band / 34 - 0.34),
              width * 0.48, Math.max(1, height * signal * 0.021));
          }
          back.restore();
        }
        const u = rise(t, 3200 + i * 470, 5300 + i * 470);
        const px = lerp(x, cx, u) + Math.sin(u * tau) * width * 0.42;
        const py = lerp(y + Math.sin(t / 420 + i) * width * 0.18, cy, u);
        if (u < 1) cell(front, px, py, width * 0.36 * (1 - u ** 6), colour, t / 460 + i);
        glow(front, px, py, width * 0.85, colour, 1 - rise(t, 7100, 8000));
        // A binary division wave spreads from each of the five original cells.
        if (t > 1200 && t < 9800) {
          const generations = phase(t - 90 * i, 1200, 7100) * 8;
          const n = 2 ** Math.ceil(generations);
          for (let k = 0; k < n; k++) {
            let dx = 0, dy = 0;
            for (let g = 0; g < generations; g++) {
              const a = noise((k % (1 << g)) + 123 * g + i) * tau;
              const d = (k & (1 << g) ? 1 : -1) * rise(generations, g, g + 1) * r * 0.27;
              dx += Math.cos(a) * d;
              dy += Math.sin(a) * d;
            }
            const scatter = 1 - rise(t, 7450, 9600);
            glow(back, px + dx * scatter, py + dy * scatter, 2.3 + 6 / Math.max(1, generations), colour, 0.65 * scatter);
          }
        }
      });
      if (grow > 0) {
        const extent = lerp(r * 0.42, Math.hypot(w, h) * 0.54, grow);
        const tilt = -0.62 * grow;
        const axis = u => ({ x: cx + (2 * u - 1) * extent * Math.cos(tilt),
          y: cy + (2 * u - 1) * extent * Math.sin(tilt), nx: -Math.sin(tilt), ny: Math.cos(tilt) });
        back.save(); front.save();
        back.globalAlpha = front.globalAlpha = grow * (1 - dive);
        helix(back, front, axis, r * (0.16 + grow * 0.46), 3, t / 770);
        back.restore(); front.restore();
      }
      // Pass through the emblem. Pairs near the lens recede beyond its edges.
      if (dive > 0) {
        front.save();
        front.globalAlpha = dive;
        front.fillStyle = '#020e1a';
        front.fillRect(0, 0, w, h);
        glow(front, cx, cy, r * 2.3, '#096c78');
        for (let k = 0; k < 98; k++) {
          const z = (k + (t / 47) % 3) / 100;
          const dist = r * 0.094 / (1.1 - z * 1.06);
          const a = z * 22 - t / 570;
          const p = { x: cx + dist * Math.cos(a), y: cy + dist * Math.sin(a) };
          const q = { x: 2 * cx - p.x, y: 2 * cy - p.y };
          if (k % 3 === 0) stroke(front, [p, q], '#88e8d83c', dist * 0.026);
          for (const end of [p, q]) {
            const colour = end === p ? mint : BIO_LIME;
            glow(front, end.x, end.y, dist * 0.32, colour);
            dot(front, end.x, end.y, dist * 0.058, BIO_LIGHT);
          }
        }
        for (let i = 0; i < 24; i++) {
          const z = (noise(i) + t / 2800) % 1, a = i * 2.4 + t / 2300;
          const d = z ** 2 * Math.hypot(w, h) * 0.66;
          cell(front, cx + Math.cos(a) * d, cy + Math.sin(a) * d, z * z * r * 0.31, BIO_MEMBERS[i % 5], t / 750 + i);
        }
        front.restore();
      }
    });
    try { await fx.finished; } finally { fx.stop(); page.remove(); }
  }

  const plans = new WeakMap();
  const flightMs = 14000;
  function route({ start, slot, stage }) {
    const { width: w, height: h } = stage.getBoundingClientRect();
    const radius = Math.min(w * 0.091, h * 0.115);
    // Keep a long, winding course even if the bench and bay stack vertically.
    const direction = slot.x < start.x ? -1 : 1;
    const mirrored = u => direction < 0 ? w * (1 - u) : w * u;
    const knots = [start, { x: mirrored(0.35), y: h * 0.26 },
      { x: mirrored(0.54), y: h * 0.66 }, { x: mirrored(0.655), y: h * 0.42 }, slot];
    function spine(f) {
      // On stacked layouts keep the strand travelling upwards, even at the bends.
      if (h > w && Math.abs(slot.y - start.y) > h * 0.3) {
        const u = clamp(f, 0, 1);
        const bend = w * 0.2 * Math.sin(tau * u) * Math.sin(Math.PI * u);
        return { x: lerp(start.x, slot.x, smooth(u)) + direction * bend, y: lerp(start.y, slot.y, u) };
      }
      const u = clamp(f, 0, 1) * 4, i = Math.min(3, Math.floor(u)), q = u - i;
      const a = knots[Math.max(i - 1, 0)], b = knots[i], d = knots[i + 1], e = knots[Math.min(i + 2, 4)];
      function coordinate(axis) {
        const m = (d[axis] - a[axis]) / 2, n = (e[axis] - b[axis]) / 2;
        return lerp(b[axis], d[axis], smooth(q)) + q * (1 - q) * ((1 - q) * m - q * n);
      }
      return { x: coordinate('x'), y: coordinate('y') };
    }
    function axis(u) {
      const p = spine(u), a = spine(u - 0.004), b = spine(u + 0.004);
      const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      return { ...p, nx: (a.y - b.y) / length, ny: (b.x - a.x) / length };
    }
    function position(u) {
      const p = axis(u);
      const d = radius * 0.44 * Math.sin(u * tau * 4) * Math.sin(u * Math.PI);
      return { x: p.x + p.nx * d, y: p.y + p.ny * d };
    }
    plans.set(stage, { axis, position, radius, w, h });
    const points = [];
    let previous = start;
    // Invert the install engine's distance weighting to lock the zipper and
    // membrane crossings to the same timeline as the physical part.
    for (let i = 1; i <= 280; i++) {
      const u = i / 280, p = position(u);
      const distance = Math.hypot(p.x - previous.x, p.y - previous.y);
      points.push({ ...p, w: (flightMs - 0.5) / 280 / (distance + 0.5),
        r: 28 * Math.sin(tau * u * 3) * Math.sin(Math.PI * u) });
      previous = p;
    }
    return points;
  }

  function trail({ stage, duration, overlay, pieces }) {
    const { axis, position, radius, w, h } = plans.get(stage);
    plans.delete(stage);
    const lower = group(overlay);
    overlay.insertBefore(lower, pieces[0]);
    const upper = group(overlay);
    const back = surface(lower, w, h), front = surface(upper, w, h);
    const gates = [0.22, 0.5, 0.73];
    const fx = drive(lower, duration, t => {
      if (!back || !front) return;
      const u = t / duration, p = position(u);
      const wrap = rise(u, 0.76, 0.95);
      for (const c of [back, front]) {
        c.clearRect(0, 0, w, h);
        c.globalAlpha = rise(u, 0, 0.04) * (1 - rise(u, 0.96, 1));
      }
      back.fillStyle = '#031421da';
      back.fillRect(0, 0, w, h);
      for (let j = 0; j < 15; j++) {
        const a = axis(j / 15), end = axis((j + 1) / 15);
        const progress = rise(u + 0.18, j / 15, (j + 1) / 15);
        neural(back, a, end, progress, mint, radius * 0.45, j * 16);
      }
      for (const gate of gates) {
        const g = position(gate), distance = Math.abs(u - gate);
        const strain = 0.48 * (1 - rise(distance, 0, 0.075));
        const colour = gate === 0.5 ? BIO_LIME : mint;
        const visibility = rise(u - gate, -0.22, -0.06) * (1 - rise(u - gate, 0, 0.08));
        if (!visibility) continue;
        back.save();
        back.globalAlpha *= visibility;
        cell(back, g.x, g.y, radius * (0.8 + visibility * 0.4 + strain), colour, t / 600 + gate, strain);
        back.restore();
        if (u > gate && u < gate + 0.08) {
          const q = (u - gate) / 0.08;
          front.save();
          front.globalAlpha *= 1 - q;
          front.strokeStyle = BIO_LIGHT;
          front.lineWidth = 2;
          front.beginPath();
          front.ellipse(g.x, g.y, radius * (1 + q), radius * (0.7 + q), 0, 0, tau);
          front.stroke();
          front.restore();
        }
      }
      back.save(); front.save();
      back.globalAlpha *= 1 - wrap;
      front.globalAlpha *= 1 - wrap;
      helix(back, front, axis, radius, 4, t / 900, u);
      back.restore(); front.restore();
      // A moving stream of bio-particles follows the centre line into the cocoon.
      for (let k = 0; k < 1100; k++) {
        const fraction = (noise(k) + t / (4500 + 2000 * noise(-k))) % 1;
        const f = lerp(fraction, u, wrap), a = axis(f);
        const d = radius * (noise(k + 61) - 0.5) * (2.3 - wrap) * Math.sin(k + t / 530);
        const scale = noise(k + 82);
        dot(back, a.x + a.nx * d, a.y + a.ny * d, 0.4 + scale * 1.3, k % 2 ? '#eaffb799' : '#67ffecaa');
      }
      glow(back, p.x, p.y, radius * 1.38, BIO_LIME);
      if (wrap > 0) {
        const cocoon = f => ({ x: p.x, y: p.y + (2 * f - 1) * radius, nx: 1, ny: 0 });
        back.globalAlpha *= wrap;
        front.globalAlpha *= wrap;
        helix(back, front, cocoon, radius * 0.78, 2.6, t / 200);
      }
      // Growing filaments catch the last stretch of the flight.
      if (u > 0.82) {
        const target = axis(1);
        for (const sign of [-1, 1]) {
          const hand = { x: target.x + sign * radius * 0.63, y: target.y + radius * 0.2 };
          neural(front, hand, p, rise(u, 0.82, 0.91), BIO_LIME, radius * (1 - u) * 2, sign * 7);
        }
      }
    });
    return () => { fx.stop(); lower.remove(); upper.remove(); };
  }

  // The bloom's five folded lobes unfurl behind the skeleton, then disperse
  // along the same veins that gave each petal its shape.
  function bloom(parent, cx, cy, radius) {
    const flower = group(parent, move(cx, cy));
    const defs = svgEl('defs', {}, flower);
    const petals = BIO_MEMBERS.map((colour, i) => {
      const id = randomId('bio-petal');
      const pigment = svgEl('linearGradient', { id, x2: 0, y2: 1 }, defs);
      for (const [offset, value, opacity] of [[0, colour, 0.92], [0.58, colour, 0.42], [1, mint, 0.08]])
        svgEl('stop', { offset, 'stop-color': value, 'stop-opacity': opacity }, pigment);
      const petal = group(flower);
      svgEl('path', { d: 'M0 0C-13 -23 -57 -52 -20 -82Q-10 -91 0 -100Q10 -91 20 -82C57 -52 13 -23 0 0Z',
        fill: 'url(#' + id + ')', stroke: colour, 'stroke-width': 1.2 }, petal);
      const veins = group(petal);
      for (let k = -6; k <= 6; k++) {
        const x = k * 4.3;
        svgEl('path', { d: 'M0 0Q' + x * 2 + ' -60 0 -97', fill: 'none', stroke: BIO_LIGHT,
          'stroke-width': 0.45, opacity: 0.57 }, veins);
      }
      for (let j = 0; j < 12; j++) {
        const x = 40 * (noise(j) - 0.5);
        svgEl('circle', { cx: x, cy: -52 - noise(j + 29) * 22, r: 0.8 + noise(j + 1), fill: BIO_LIGHT }, petal);
      }
      return petal;
    });
    return t => {
      petals.forEach((petal, i) => {
        const open = rise(t, 10300 + 110 * i, 12700 + 110 * i);
        const scale = radius / 100 * open;
        petal.setAttribute('transform', 'rotate(' + (72 * i + (1 - open) * 106) + ') scale(' + scale * open + ' ' + scale + ')');
      });
      flower.setAttribute('opacity', 1 - rise(t, 13400, 15600));
    };
  }

  async function land({ robot, part, bbox }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const page = pageLayer(), w = innerWidth, h = innerHeight;
    const ox = bbox.x + bbox.width / 2, oy = bbox.y + bbox.height / 2;
    const cx = m.e + m.a * ox, cy = m.f + m.d * oy;
    const r = bbox.width * m.a / 2;
    const veins = bioVeins(robot, part, ox, oy);
    veins?.join(part);
    const beats = [3900, 5650, 7250, 8750, 10100, 11200];
    beats.forEach((time, i) => {
      veins?.beat(time, i === 0);
      veins?.beat(time + 215, i === 0);
    });
    veins?.wave(9600, 1540);
    veins?.fade(13400, 2200);

    // Put the petals in the bay behind the actual frame. The second strand
    // and nerve impulses pass over the metal in the viewport layer.
    const bay = robot.ownerSVGElement;
    const under = group(bay);
    bay.insertBefore(under, robot);
    const toBay = bay.getScreenCTM().inverse();
    under.setAttribute('transform', 'matrix(' + [toBay.a, toBay.b, toBay.c, toBay.d, toBay.e, toBay.f].join(' ') + ')');
    const bounds = bay.getBoundingClientRect();
    const size = Math.max(1, Math.min(bounds.width * 0.46, cy - bounds.top - 3, bounds.bottom - cy - 3));
    const openFlower = bloom(under, cx, cy, size);
    const back = surface(under, w, h), front = surface(page, w, h);
    const chest = [...robot.querySelectorAll('[data-part-number="10"],[data-part-number="18"]')];
    const rails = [...part.querySelectorAll(':scope > path')].map(node => {
      const points = [], length = node.getTotalLength();
      for (let i = 0; i < length; i += 4) points.push(node.getPointAtLength(i).matrixTransform(m));
      return points;
    });
    const fx = drive(page, 16000, t => {
      if (!front || !back) return;
      openFlower(t);
      const alive = rise(t, 0, 250) * (1 - rise(t, 14000, 16000));
      for (const c of [back, front]) {
        c.clearRect(0, 0, w, h);
        c.globalAlpha = alive;
      }
      const grow = rise(t, 400, 3400);
      part.style.opacity = rise(t, 1900, 3520);
      chest.forEach(node => { node.style.opacity = rise(t, 4100, 6000); });
      if (t < 3900) {
        for (const rail of rails) {
          rail.forEach((point, i) => {
            const local = rise(grow, i / rail.length * 0.8, i / rail.length * 0.8 + 0.2);
            const x = lerp(cx, point.x, local), y = lerp(cy, point.y, local);
            glow(front, x, y, 2 + 5 * local, mint, 1 - rise(t, 3000, 3900));
          });
        }
        for (const sign of [-1, 1]) {
          const root = { x: cx + sign * r * 1.1, y: cy - r * 0.7 };
          neural(front, root, { x: cx, y: cy }, rise(t, 0, 1300), mint, r * 0.34, sign * 11);
        }
      }
      let pulse = 0;
      for (const beat of beats) {
        const age = t - beat;
        if (age < 0 || age > 1260) continue;
        pulse += Math.exp(-(((age - 85) / 88) ** 2)) + 0.68 * Math.exp(-(((age - 308) / 100) ** 2));
        const u = age / 1260;
        front.save();
        front.globalAlpha *= (1 - u) ** 2;
        front.lineWidth = 2.5;
        front.strokeStyle = BIO_LIGHT;
        front.beginPath();
        front.arc(cx, cy, r * (0.32 + u * 3.1), 0, tau);
        front.stroke();
        front.restore();
      }
      const core = r * (0.23 + pulse * 0.15) * rise(t, 2450, 3900);
      glow(front, cx, cy, core * 4, BIO_LIME, 0.6);
      glow(front, cx, cy, core * 1.6, '#ffffff');
      if (t > 3850 && t < 12000) {
        const path = [];
        for (let i = 0; i < 120; i++) {
          const delay = (119 - i) * 6;
          const amplitude = beats.reduce((a, time) => a + bioEcg(t - time - delay), 0);
          path.push({ x: cx + (i / 119 - 0.5) * size * 1.7, y: cy - amplitude * r * 0.54 });
        }
        stroke(front, path, '#eaffabbd', 1.5);
      }
      const spread = rise(t, 5450, 8500);
      if (spread > 0 && t < 11600) {
        front.save();
        front.globalAlpha *= 1 - rise(t, 9800, 11600);
        for (const sign of [-1, 1]) {
          const hip = { x: cx + sign * 35 * m.a, y: m.f + 292 * m.d };
          neural(front, { x: cx, y: cy }, hip, spread * 2, mint, r * 0.3, sign);
          neural(front, hip, { x: hip.x, y: m.f + 522 * m.d }, spread * 2 - 1, BIO_LIME, r * 0.39, sign * 8);
        }
        front.restore();
      }
      const embrace = rise(t, 7550, 10200) * (1 - rise(t, 11000, 12900));
      if (embrace > 0) {
        const bottom = m.f + 527 * m.d;
        const axis = u => ({ x: cx, y: lerp(bottom, m.f + 40 * m.d, u), nx: 1, ny: 0 });
        back.globalAlpha = front.globalAlpha = embrace;
        helix(back, front, axis, size * 0.84, 1.85, t / 540);
      }
      if (t >= 12600) {
        for (let i = 0; i < 540; i++) {
          const u = phase(t - noise(i) * 1150, 12600, 16000);
          const angle = i % 5 * tau / 5 - Math.PI / 2 + (noise(i + 9) - 0.5) * 0.64;
          const d = size * (0.35 + noise(5 - i) * 0.53 + u * 1.7);
          glow(front, cx + Math.cos(angle + 0.45 * u) * d, cy + Math.sin(angle + 0.45 * u) * d - u * size,
            2 + noise(i + 2) * 5, BIO_MEMBERS[i % 5], Math.sin(Math.PI * u));
        }
      }
    });
    stopLanding = fx.stop;
    try { await fx.finished; } finally {
      fx.stop();
      veins?.remove();
      under.remove();
      page.remove();
      part.style.opacity = '';
      chest.forEach(node => { node.style.opacity = ''; });
      if (stopLanding === fx.stop) stopLanding = null;
    }
  }

  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight = { route, trail, land, wake: false, easing: 'linear', duration: flightMs };
  themes.bioman = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
