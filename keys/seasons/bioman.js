// Bioman — The Inheritance. Each act follows the same five family lines.
(function (root) {
  'use strict';
  const { themes, svgEl, clamp, lerp, pageLayer } = root.SentaiKeyTurnKit;
  const BIO_LIME = '#d0ef72', BIO_LIGHT = '#f1ffd1';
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

  function helix(back, front, at, radius, turns, spin) {
    const count = Math.round(turns * 28);
    const previous = [];
    for (let k = 0; k <= count; k++) {
      const u = k / count, centre = at(u), a = spin + u * turns * tau;
      const ends = [];
      for (let side = 0; side < 2; side++) {
        const sign = side ? -1 : 1, z = Math.cos(a) * sign;
        const colour = side ? mint : BIO_LIME;
        const offset = sign * radius * Math.sin(a);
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
          const q = ends[1 - side], f = 0.495;
          const tip = { x: lerp(p.x, q.x, f), y: lerp(p.y, q.y, f) };
          const colour = colours[(k / 2 + side + 1) % 5];
          stroke(back, [p, tip], colour + 'c5', Math.max(1.5, radius * 0.049));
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

  const colours = ['#ff5452', '#58ed91', '#55abff', '#ffdc45', '#ff85c6'];
  const point = (x, y) => ({ x, y });
  const between = (a, b, u) => point(lerp(a.x, b.x, u), lerp(a.y, b.y, u));
  const windowed = (t, a, b, c, d) => rise(t, a, b) * (1 - rise(t, c, d));
  const dark = '#020915';
  let active;

  // All drawing is a function of the shared animation clock. Seeking, pausing
  // and replaying must never advance a separate particle simulation.
  function scene() {
    active?.stop();
    const w = innerWidth, h = innerHeight, page = pageLayer();
    const back = surface(page, w, h), art = group(page), front = surface(page, w, h);
    function play(seconds, render, cleanup) {
      let stopped = false;
      const clock = drive(page, seconds * 1000, ms => {
        if (!back || !front) return;
        for (const c of [back, front]) {
          c.clearRect(0, 0, w, h);
          c.save();
          c.lineCap = c.lineJoin = 'round';
        }
        render(ms / 1000);
        back.restore();
        front.restore();
      });
      function stop() {
        if (stopped) return;
        stopped = true;
        clock.stop();
        cleanup?.();
        page.remove();
        if (active === job) active = null;
      }
      const job = { stop, finished: clock.finished.finally(stop) };
      active = job;
      return job;
    }
    return { w, h, art, back, front, play };
  }

  function sky(c, w, h, t, speed = 0) {
    c.fillStyle = dark;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 7; i++)
      glow(c, w * i / 6, h * (0.65 - i / 20 + 0.09 * Math.cos(t / 4 + i)), h * 0.58,
        i % 2 ? '#234b91' : '#08485e', 0.58);
    for (let i = 0; i < 460; i++) {
      const z = noise(i * 7), y = noise(i + 120) * h;
      const x = w * ((noise(i) + 40 - (t / 54 + speed) * z) % 1);
      c.fillStyle = i % 3 ? '#9fefff' : '#fff8d5';
      c.globalAlpha = 0.5 + 0.36 * Math.sin(i + t * 1.7);
      c.fillRect(x, y, 0.65 + z * z * 1.5, 0.6 + z);
    }
    c.globalAlpha = 1;
  }

  // Generate a map once and project its latitude strips onto the moving globe.
  function world(earth) {
    const map = document.createElement('canvas');
    map.width = 1024; map.height = 512;
    const c = map.getContext('2d');
    c.fillStyle = earth ? '#15599a' : '#145467';
    c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 68; i++) {
      let x = noise(i) * 1024, y = noise(i + 788) * 512;
      for (let k = 0; k < 68; k++) {
        const n = i * 89 + k;
        const end = point(x + 38 * (noise(n) - 0.5), y + 23 * (noise(n + 788) - 0.5));
        if (earth) dot(c, x, y, noise(n) * 17, i % 2 ? '#68ac87' : '#a8b67f');
        else {
          stroke(c, [point(x, y), end], k % 3 ? '#65ffc779' : '#95eaff85', 1.5);
          dot(c, x, y, noise(n) * 2, '#deffff');
          if (!(k % 11)) glow(c, x, y, 15, mint);
        }
        x = end.x; y = end.y;
      }
    }
    for (let j = 0; j < 1700; j++) {
      const x = noise(j) * 1024, y = noise(j + 53) * 512;
      c.fillStyle = earth ? '#efffffa0' : '#91d4ff32';
      c.fillRect(x, y + 21 * Math.sin(x / 70), noise(j + 7) * 40, 2);
    }
    return map;
  }

  function globe(c, map, x, y, r, t, decay) {
    c.save();
    c.translate(x, y);
    c.rotate(-0.34);
    glow(c, 0, 0, r * 1.58, '#4cf5fe');
    c.beginPath(); c.arc(0, 0, r, 0, tau); c.clip();
    for (let j = 0; j < 300; j++) {
      const v = j / 150 - 1, span = Math.sqrt(1 - v * v);
      c.drawImage(map, 512 + t * 16 - span * 250, 252 + 160 * Math.asin(v), 500 * span + 1, 3,
        -r * span, v * r, 2 * r * span + 1, r / 150 + 1);
    }
    const shade = c.createRadialGradient(-r * 0.59, -r * 0.53, 0, 0, 0, r);
    ['#ecffff60', '#02123838', '#01051deb', '#103953', '#9ffcff'].forEach((s, i) =>
      shade.addColorStop([0, 0.38, 0.89, 0.98, 1][i], s));
    c.fillStyle = shade;
    c.fillRect(-r, -r, 2 * r, 2 * r);
    if (decay) {
      c.fillStyle = 'rgba(2,3,19,' + decay * 0.85 + ')';
      c.fillRect(-r, -r, 2 * r, 2 * r);
      for (let i = 0; i < 13; i++) {
        c.rotate(2.4);
        let p = point(0, 0);
        for (let k = 1; k < 29 * decay; k++) {
          const q = point(k * r / 24, (noise(i * 29 + k) - 0.5) * r * 0.12);
          stroke(c, [p, q], '#ff563660', r / 28);
          stroke(c, [p, q], '#ffefbe', r / 140);
          glow(c, q.x, q.y, r / 9, '#ff8547', 0.42);
          p = q;
        }
      }
    }
    c.restore();
  }

  function figure(c, x, y, size, colour) {
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    dot(c, 0, -0.89, 0.099, colour);
    c.fillStyle = colour;
    c.beginPath();
    for (const [u, v] of [[-0.08,-0.8],[-0.18,-0.74],[-0.22,-0.4],[-0.16,-0.4],[-0.1,-0.62],
      [-0.14,0],[-0.06,0],[0,-0.36],[0.07,0],[0.15,0],[0.1,-0.62],[0.16,-0.4],[0.22,-0.4],
      [0.18,-0.74],[0.08,-0.8]]) c.lineTo(u, v);
    c.fill();
    c.restore();
  }

  // Repeat the same asymmetric branches in the final memory, down to each fork.
  function forest(w, h) {
    const span = Math.min(w * 0.19, h * 0.26);
    return colours.map((colour, i) => {
      const base = point(w / 2 + (i - 2) * span, h * 0.79), branches = [];
      function fork(a, depth, direction, seed, lineage) {
        const length = h * 0.106 * 0.88 ** depth;
        const b = point(a.x + (direction + noise(seed) - 0.5) * span * 0.25 * 0.9 ** depth,
          a.y - length * (1.05 - 0.19 * Math.abs(direction)));
        branches.push({ a, b, depth, lineage, seed });
        if (depth === 9) return lineage ? b : null;
        const side = noise(seed + 14) > 0.5 ? 1 : -1;
        fork(b, depth + 1, direction * 0.65 + side, seed * 2, false);
        return fork(b, depth + 1, direction * 0.48 - side * 0.44, seed * 2 + 1, lineage);
      }
      const tip = fork(base, 0, 0, i + 17, true);
      return { base, tip, colour, branches };
    });
  }

  function memories(c, trees, h, t, age, select, pull, target, ancestors) {
    trees.forEach(({ base, tip, colour, branches }, i) => {
      const q = smooth(clamp(pull * 1.32 - 0.08 * i, 0, 1));
      c.save();
      c.translate(target.x * q, target.y * q);
      c.scale(1 - q, 1 - q);
      c.globalAlpha *= 1 - q;
      const opacity = c.globalAlpha;
      for (const { a, b, depth, lineage, seed } of branches) {
        const u = phase(age * 10, depth, depth + 1);
        if (u === 0) continue;
        c.globalAlpha = opacity * (lineage ? 1 : (1 - select) * (0.35 + 0.4 * noise(seed)));
        if (!c.globalAlpha) continue;
        const end = u === 1 ? b : between(a, b, u);
        c.beginPath(); c.moveTo(a.x, a.y);
        c.quadraticCurveTo(a.x, lerp(a.y, b.y, 0.74), end.x, end.y);
        c.strokeStyle = lineage ? BIO_LIGHT : colour;
        c.lineWidth = Math.max(0.65, (10 - depth) ** 1.65 * h / 6400);
        c.stroke();
        if (lineage || !(seed % 21)) {
          glow(c, end.x, end.y, 4 + 4 * Math.sin(t * 2 + seed) ** 2, colour);
          if (ancestors && !lineage) figure(c, end.x, end.y, h * 0.022, BIO_LIGHT);
        }
      }
      c.globalAlpha = opacity;
      glow(c, base.x, base.y, h * 0.096, colour);
      figure(c, base.x, base.y + h * 0.065, h * 0.102, dark);
      if (select > 0 || ancestors) {
        glow(c, tip.x, tip.y, h * 0.08, colour, ancestors ? 1 : select);
        figure(c, tip.x, tip.y + h * 0.024, h * 0.064 * (ancestors ? 1 : select), colour);
      }
      c.restore();
    });
  }


  function thread(c, a, b, colour, t, strength, curl, pulse) {
    const path = [];
    for (let k = 0; k <= 48; k++) {
      const f = k / 48;
      const p = between(a, b, f);
      const bend = curl * Math.sin(Math.PI * f);
      p.x += bend * Math.cos(t + f * 6);
      p.y += bend * Math.sin(t + f * 9);
      path.push(p);
    }
    stroke(c, path, colour + '38', strength * 4);
    stroke(c, path, colour, strength);
    if (pulse >= 0 && pulse <= 1) {
      const p = path[Math.round(48 * pulse)];
      glow(c, p.x, p.y, strength * 11, colour);
      dot(c, p.x, p.y, strength * 1.5, BIO_LIGHT);
    }
  }

  function valley(c, w, h, t, age) {
    const sunset = c.createLinearGradient(0, 0, 0, h);
    sunset.addColorStop(0, '#050f28');
    const seasons = [[186,104,143],[57,119,121],[189,105,66],[98,140,166]];
    const k = Math.min(2, Math.floor(3 * age));
    const band = seasons[k].map((v, i) => Math.round(lerp(v, seasons[k + 1][i], smooth(3 * age - k))));
    sunset.addColorStop(0.68, 'rgb(' + band.join(',') + ')');
    sunset.addColorStop(1, dark);
    c.fillStyle = sunset;
    c.fillRect(0, 0, w, h);
    const r = Math.min(w, h);
    glow(c, w * 0.72, h * 0.38, r / 4, gold, 0.55);
    dot(c, w * 0.72, h * 0.38, r / 18, '#fff3cd');
    for (let j = 0; j < 4; j++) {
      c.beginPath(); c.moveTo(0, h);
      for (let k = 0; k <= 140; k++) {
        const x = k / 140;
        const y = 0.55 + 0.095 * j + 0.047 * Math.sin(x * 13 + 4 * j) + 0.02 * noise(k + j * 81);
        c.lineTo(w * x, h * y);
      }
      c.lineTo(w, h);
      c.fillStyle = ['#27395777','#182842cc','#0c1c34',dark][j]; c.fill();
    }
    // The eaves and crossbars sit in silhouette against the valley.
    c.save(); c.translate(w * 0.14, h * 0.67); c.scale(r / 400, r / 400);
    for (let j = 0; j < 4; j++) {
      const s = 28 - 4 * j, y = -13 * j;
      c.fillStyle = '#10162b';
      c.fillRect(-s * 0.53, y - 10, s * 1.06, 23);
      c.beginPath();
      c.moveTo(-s, y - 7); c.quadraticCurveTo(-6, y - 9, 0, y - 22);
      c.quadraticCurveTo(6, y - 9, s, y - 7); c.fill();
      c.fillStyle = gold;
      for (let x = -1; x <= 1; x++) c.fillRect(x * 5, y - 5, 2, 4);
    }
    c.restore();
    for (let k = 0; k < 105; k++) {
      const x = w * ((noise(k) + t / 23) % 1), y = h * ((noise(k + 40) + t / 12) % 1);
      dot(c, x + Math.sin(t + k) * 17, y, 0.7 + noise(k) * 1.8, age < 0.4 ? '#ffbfdbac' : '#fff1c4ad');
    }
  }

  function vector(parent, content, x, y, width, height) {
    const wrap = group(parent);
    wrap.innerHTML = content;
    const svg = wrap.firstElementChild;
    for (const [name, value] of Object.entries({ x, y, width, height, overflow: 'visible' }))
      svg.setAttribute(name, value);
    return wrap;
  }

  async function charge({ rotor }) {
    const { w, h, back, front, art, play } = scene();
    const r = Math.min(w, h), cx = w / 2, cy = h * 0.43;
    const bio = world(false), earth = world(true), trees = forest(w, h);
    const key = vector(art, root.SentaiKeys.renderKey('bioman', 'after'), -120, -112, 240, 545);
    const box = rotor.getBoundingClientRect();
    const origin = point(box.left + box.width / 2, box.top + box.height * 112 / 545);
    const emblem = point(cx, cy);
    const scale = Math.min(w / 380, h / 798);
    await play(35, t => {
      const leave = rise(t, 33.6, 35);
      back.globalAlpha = front.globalAlpha = windowed(t, 0, 0.42, 34, 35);
      const alpha = back.globalAlpha;
      if (t < 13) {
        sky(back, w, h, t, rise(t, 6, 11) * 2.5);
        back.globalAlpha = alpha;
        if (t < 7.7) {
          const collapse = rise(t, 5.4, 7.7);
          globe(back, bio, cx, cy, r * (0.29 + 0.058 * rise(t, 0, 5)) * (1 - collapse * 0.97),
            t, rise(t, 1.3, 5.9));
          glow(back, cx, cy, r * 0.57, '#ffac6f', windowed(t, 4, 6, 6.2, 7.7));
          for (let k = 0; k < 230; k++) {
            const a = noise(k) * tau, d = r * (0.25 + noise(19 + k) * 0.37) * rise(t, 4, 7.7);
            glow(back, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 6, gold, collapse * (1 - collapse) * 3);
          }
        }
        if (t > 7) {
          const approach = rise(t, 7, 11.8);
          globe(back, earth, cx, h * (1.18 - approach * 0.22), r * (0.1 + approach * 0.59), t, 0);
        }
      }
      const age = rise(t, 13.4, 21.5), select = rise(t, 20.4, 23);
      if (t > 10.5) {
        back.globalAlpha = alpha * rise(t, 10.5, 12.5);
        valley(back, w, h, t, age);
        back.globalAlpha *= rise(t, 11.4, 12.7);
        memories(back, trees, h, t, age, select, rise(t, 23.2, 27.5), emblem, false);
        back.globalAlpha *= 1 - rise(t, 22.8, 24);
        back.font = 'bold ' + r * 0.06 + 'px monospace';
        back.textAlign = 'center'; back.fillStyle = BIO_LIGHT;
        back.fillText(String(1484 + Math.round(500 * age)), cx, h * 0.105);
        back.globalAlpha = alpha * rise(t, 23, 28) * 0.92;
        back.fillStyle = dark; back.fillRect(0, 0, w, h);
        back.globalAlpha = alpha;
      }
      trees.forEach(({ base, tip, colour }, i) => {
        if (t > 4 && t < 13.5) {
          const path = time => {
            const u = rise(time, 4 + i * 0.16, 12.6);
            const p = between(emblem, base, u);
            p.y -= h * 0.33 * Math.sin(Math.PI * u);
            p.x += Math.sin(Math.PI * u) * (Math.cos(time * 1.3 + i) * 0.14 + (i - 2) * 0.09) * w;
            return p;
          };
          const p = path(t);
          for (let k = 1; k <= 36; k++)
            stroke(front, [path(t - k / 40), path(t - (k - 1) / 40)], colour, (37 - k) * r / 6000);
          glow(front, p.x, p.y, r * 0.065, colour, 1 - rise(t, 12.6, 13.5));
          dot(front, p.x, p.y, 3, BIO_LIGHT);
        }
        if (t > 22.5 && t < 29) {
          const u = rise(t, 22.5 + i / 5, 27 + i / 5);
          const target = point(cx + (i - 2) * 22 * scale, cy + 68 * scale);
          const a = between(tip, emblem, rise(t, 24 + i / 5, 28));
          thread(front, a, between(a, target, u), colour, t + i, 2.4 * (1 - rise(t, 27, 29)), r * 0.13 * u, u);
        }
      });
      const appear = rise(t, 23.8, 26.6);
      const seat = rise(t, 29, 31.8);
      const centre = between(point(cx, cy - seat * h * 0.126), origin, leave);
      const z = lerp(scale * (0.65 + 0.35 * appear), box.width / 240, leave);
      const twist = 1 - Math.sin(Math.PI * rise(t, 31, 33.3)) * 0.89;
      key.setAttribute('opacity', appear * (1 - leave));
      key.setAttribute('transform', move(centre.x, centre.y) + ' scale(' + z * twist + ' ' + z + ')');
      if (appear) {
        front.save(); front.translate(centre.x, centre.y); front.scale(z * twist, z);
        front.globalAlpha *= appear;
        for (let j = 0; j < 12; j++) {
          const a = j * tau / 12;
          neural(front, point(0, 0), point(82 * Math.cos(a), 76 * Math.sin(a)),
            rise(t, 25 + j / 10, 29.2), mint, 12, j * 7);
        }
        helix(front, front, u => ({ x: 148 * u - 74, y: 0, nx: 0, ny: 1 }),
          22 * appear, 1.5, (1 - seat) * (t - 23) * 1.4);
        colours.forEach((colour, i) => {
          glow(front, (i - 2) * 22, 68, 21, colour, rise(t, 27.2 + i * 0.39, 27.8 + i * 0.39));
          dot(front, (i - 2) * 22, 68, 6 * rise(t, 27.2 + i * 0.39, 27.8 + i * 0.39), colour);
        });
        front.restore();
        if (seat) {
          const socket = centre.y + z * (446 - 116 * seat);
          front.globalAlpha *= seat;
          const housing = front.createLinearGradient(centre.x - z * 90, 0, centre.x + z * 90, 0);
          ['#07202a','#617f8e','#0b2533','#133946','#516678','#031c2a'].forEach((v, j) =>
            housing.addColorStop(j / 5, v));
          front.fillStyle = housing;
          front.beginPath();
          front.roundRect(centre.x - z * 91, socket, z * 182, z * 111, [0, 0, 25 * z, 25 * z]);
          front.fill();
          for (let j = 0; j < 5; j++) {
            const x = centre.x + (j - 2) * 24 * z;
            front.fillStyle = colours[j];
            front.fillRect(x - 5 * z, socket + 40 * z, 10 * z, 26 * z);
            glow(front, x, socket + 53 * z, 28 * z, colours[j], 1 - twist);
          }
          front.fillStyle = '#031523'; front.strokeStyle = mint; front.lineWidth = z * 4;
          front.beginPath(); front.ellipse(centre.x, socket, z * 91, z * 18, 0, 0, tau);
          front.fill(); front.stroke();

          for (let j = 0; j < 14; j++) {
            const side = j % 2 ? 1 : -1;
            const a = point(centre.x + z * 78 * side, socket);
            const b = point(centre.x + z * twist * 23 * side, socket - z * (38 + j * 8));
            thread(front, a, between(a, b, seat), j % 3 ? mint : BIO_LIME, t + j, 2 * z, 17 * z, (t + j / 14) % 1);
          }
        }
      }
    }).finished;
  }


  const plans = new WeakMap();
  function route({ stage, start, slot }) {
    plans.set(stage, { start, slot });
    return [slot];
  }

  // Sample the actual SVG contours once. Sprouting veins stay on the metal,
  // including when the two chest bars pull apart in the rejection.
  function outlines(svg) {
    return Array.from(svg.querySelectorAll('[data-part-number] > path'), node => {
      const length = node.getTotalLength(), count = Math.ceil(length / 2);
      return { node, points: Array.from({ length: count }, (_, i) => node.getPointAtLength(2 * i)) };
    });
  }

  function tissue(c, w, h, t, tension) {
    c.fillStyle = dark; c.fillRect(0, 0, w, h);
    const size = Math.min(w, h);
    glow(c, w / 2, h / 2, Math.max(w, h) * 0.68, '#075458', 0.85);
    glow(c, w / 2, h / 2, size * 0.87, '#922b46', tension);
    for (let j = 0; j < 52; j++) {
      const speed = 0.03 + 0.03 * noise(j);
      const y = ((noise(j + 90) + 6 - t * speed) % 1) * h;
      const x = w * noise(13 + j) + Math.sin(t + j) * 16;
      const r = size * (0.01 + 0.09 * noise(j + 28) ** 4);
      c.save(); c.globalAlpha *= 0.17 + noise(j + 94) * 0.19;
      if (r > 0.04 * size) cell(c, x, y, r, teal, t + j, Math.sin(t + j) * 0.2);
      else glow(c, x, y, r, mint);
      c.restore();
    }
  }

  function trail({ stage, pieces, robot, duration }) {
    const { start, slot } = plans.get(stage);
    plans.delete(stage);
    const { w, h, back, front, art, play } = scene();
    const rect = stage.getBoundingClientRect(), size = Math.min(w, h);
    const screen = p => point(p.x + rect.left, p.y + rect.top);
    const from = screen(start), to = screen(slot), unit = robot.getScreenCTM().a;
    // A second render of part 5 allows a macro shot outside the stage clip.
    const frame = vector(art, root.SentaiRobot.render([5], { cradle: false }), -200, -165, 400, 560);
    const paths = outlines(frame);
    const source = point(w * 0.5, h * 0.865);
    const key = vector(art, root.SentaiKeys.renderKey('bioman', 'after'), -120, -112, 240, 545);
    key.firstElementChild.setAttribute('viewBox', '0 0 240 258');
    key.firstElementChild.setAttribute('height', 258);
    key.firstElementChild.setAttribute('overflow', 'hidden');
    key.setAttribute('transform', move(source.x, source.y) + ' scale(' + size / 1450 + ')');
    pieces[0].style.visibility = 'hidden';
    const job = play(duration / 1000, t => {
      const enter = rise(t, 0, 2.6), approach = rise(t, 23, 28.5);
      const reject = windowed(t, 10.8, 13, 16.8, 21);
      const repair = rise(t, 17, 23), pull = phase(t, 27, 30) ** 3;
      const focus = point(w / 2 + size * (0.05 * Math.sin(t) + reject * 0.079 * Math.sin(t * 1.7)),
        h * 0.45 + size * 0.075 * Math.cos(t * 0.83));
      const wait = point(lerp(w / 2, to.x, 0.48), to.y + (to.y < h / 2 ? 1 : -1) * size * 0.22);
      const p = between(between(between(from, focus, enter), wait, approach), to, pull);
      const s = lerp(unit, size / 225 * (1 + 0.23 * windowed(t, 5, 8, 10, 12)),
        enter * (1 - approach * 0.68) * (1 - pull));
      const angle = tau * rise(t, 11.4, 17.5) + (0.15 * Math.sin(t) + reject * 0.36 * Math.sin(t * 4)) * enter * (1 - approach);
      frame.setAttribute('transform', move(p.x, p.y) + ' rotate(' + angle * 360 / tau + ') scale(' + s + ')');
      key.setAttribute('opacity', windowed(t, 0, 2, 21, 24));
      back.globalAlpha = windowed(t, 0, 1.6, 23.5, 28.5);
      tissue(back, w, h, t, reject);
      back.globalAlpha = 1;
      const intact = 1 - reject;
      colours.forEach((colour, i) => {
        const signal = phase(t, 17 + i * 0.56, 18.4 + i * 0.56);
        const connection = i === 2 ? 1 : 1 - windowed(t, 11 + i * 0.34, 12 + i * 0.34, 17 + i * 0.56, 18.4 + i * 0.56);
        const a = point(source.x + (i - 2) * size * 22 / 1450, source.y + size * 68 / 1450);
        const b = point(p.x + (i - 2) * s * 18, p.y);
        back.save(); back.globalAlpha = windowed(t, 0, 1.2, 21.7, 24);
        thread(back, a, between(a, b, 0.19 + 0.81 * connection), colour, i + t, 1.8, size * 0.065, signal);
        if (connection < 1) thread(back, b, between(b, a, 0.25 * (1 - connection)), colour, t + i, 1.3, 18);
        back.restore();
        glow(front, a.x, a.y, size * 0.06, colour, Math.sin(signal * Math.PI));
      });
      for (const c of [back, front]) {
        c.save(); c.translate(p.x, p.y); c.rotate(angle); c.scale(s, s); c.translate(-200, -165);
      }
      const growth = rise(t, 5.7, 10.4);
      back.save();
      back.globalAlpha = windowed(t, 0.1, 1.1, 3.8, 5.5);
      for (let k = -8; k <= 8; k++) {
        stroke(back, [point(115, 165 + k * 8), point(285, 165 + k * 8)], '#69f7e62d', 0.4);
        stroke(back, [point(200 + k * 10, 105), point(200 + k * 10, 225)], '#69f7e62d', 0.4);
      }
      paths.forEach(({ points }) => stroke(back, points, mint, 0.52));
      back.restore();
      paths.forEach(({ node, points }, j) => {
        const assemble = rise(t, 1 + j % 6 * 0.32, 3.25 + j % 6 * 0.32);
        const offset = (1 - assemble) * 36 + reject * 13 * Math.sin(t * 3 + j);
        const x = offset * Math.cos(j * 2.4), y = offset * Math.sin(j * 2.4);
        node.setAttribute('transform', move(x, y));
        node.style.opacity = (1 - rise(t, 0, 0.9) + assemble) * (1 - repair * (1 - approach) * 0.34);
        if (!growth) return;
        front.save(); front.translate(x, y);
        const count = Math.floor(points.length * growth * (1 - reject * 0.7));
        const vein = points.slice(0, count);
        stroke(front, vein, '#22f8cb64', 2.2);
        stroke(front, vein, mint, 0.35);
        for (let k = 0; k < count; k += 7) {
          const b = points[k], a = point(200 + 0.74 * (b.x - 200), 165 + 0.74 * (b.y - 165));
          stroke(front, [b, between(b, a, growth * intact)], '#6affcf82', 0.4);
          glow(front, b.x, b.y, 3, mint, 0.43 + 0.35 * Math.sin(k - t * 6));
        }
        front.restore();
      });
      if (t > 4 && t < 6.6) {
        const y = lerp(40, 126, phase(t, 4, 5.8) ** 2);
        cell(front, 200, y, 6 * (1 - rise(t, 5.8, 6.6)), mint, t, -0.35 + rise(t, 5.6, 6.5));
      }
      colours.forEach((colour, i) => {
        const u = rise(t, 7 + i * 0.48, 8.6 + i * 0.48);
        const a = point(160 + i * 20, 166 + reject * 16 * Math.cos(t * 3 + i));
        const pulse = Math.sin(t * 4 + (1 - repair) * i);
        glow(front, a.x, a.y, 19 * u, colour, 1 - reject * (0.5 + pulse * 0.45));
        cell(front, a.x, a.y, (5.5 + pulse) * u, colour, t + i);
        if (repair) neural(front, a, point(a.x, 126), repair, colour, 4, i * 29);
      });
      for (const c of [back, front]) c.restore();
      if (approach) for (let j = 0; j < 18; j++) {
        const a = point(to.x + Math.sin(j * 7) * unit * 53, to.y);
        const b = point(p.x + Math.sin(j * 7) * s * 51, p.y);
        const meet = rise(t, 23.6 + noise(j) * 2.5, 26.6 + noise(j) * 2.5);
        for (const [start, end] of [[a, b], [b, a]])
          thread(front, start, between(start, end, meet * 0.52), j % 3 ? mint : colours[j % 5],
            t + j, meet * 1.4, meet * (1 - pull) * 13, (t + j / 18) % 1);
      }
    }, () => { pieces[0].style.visibility = ''; });
    return job.stop;
  }


  // Trace the future silhouette with nerves, never install any of its plates.
  function anatomy() {
    return root.SentaiRobot.shapes.flatMap(({ n, d }) => d.map(data => {
      const path = svgEl('path', { d: data }), length = path.getTotalLength();
      const samples = [];
      for (let j = 0; j < length; j += 4) samples.push(path.getPointAtLength(j));
      return { n, samples, path: new Path2D(data) };
    }));
  }

  function vitals(c, w, h, t, beats) {
    const trace = [];
    for (let x = 0; x <= w; x += 1.5) {
      const time = t - (0.82 - x / w) * 3;
      let signal = 0;
      for (const beat of beats) signal += bioEcg((time - beat) * 1000);
      trace.push(point(x, h * 0.91 - signal * h * 0.065));
    }
    stroke(c, trace, '#29ff9352', 5);
    stroke(c, trace, mint, 1.4);
  }

  async function land({ robot, bbox }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const { w, h, back, front, art, play } = scene();
    const start = point(m.e + m.a * (bbox.x + bbox.width / 2), m.f + m.d * (bbox.y + bbox.height / 2));
    const size = Math.min(w / 404, h / 647);
    const centre = point(w / 2, h * 0.48 - 115 * size);
    const body = vector(art, root.SentaiRobot.render(5), -200, -165, 400, 560);
    const trees = forest(w, h), nerves = anatomy();
    const bones = [...body.querySelectorAll('[data-part-number]')];
    const beats = [6.4, 8.8, 10.7, 12.4, 14, 15.5, 16.9, 18.2, 19.4, 20.6, 21.8, 23, 24.2,
      25.4, 26.6, 27.8, 28.9, 29.9, 30.8, 31.6, 32.3, 33, 34.3, 36.5, 38.7];
    await play(40, t => {
      const focus = windowed(t, 0.1, 5.8, 35, 39.5);
      const pos = between(start, centre, focus), s = lerp(m.a, size, focus);
      const last = beats.filter(time => time <= t).pop();
      const elapsed = last == null ? 9 : t - last;
      const beat = (Math.exp(-elapsed * 8) + 0.53 * Math.exp(-Math.abs(elapsed - 0.24) * 23)) * rise(t, 6, 12);
      const climax = windowed(t, 33.9, 34.32, 34.48, 35.6);
      const memory = windowed(t, 19, 21, 27, 28.3);
      const projection = windowed(t, 32.6, 34.3, 35.7, 37.3);
      const tissueAlpha = windowed(t, 0, 1, 36, 39.8);
      back.globalAlpha = focus;
      back.fillStyle = dark; back.fillRect(0, 0, w, h);
      glow(back, pos.x, pos.y, h * 0.86, '#074658', 0.56 + beat * 0.34);
      if (memory) {
        back.globalAlpha = memory;
        valley(back, w, h, t, 1);
        back.fillStyle = '#03081989'; back.fillRect(0, 0, w, h);
        memories(back, trees, h, t, rise(t, 19.4, 22.3), 0, rise(t, 24.2, 28), pos, true);
        trees.forEach(({ tip, colour }, i) => {
          thread(back, tip, between(tip, pos, rise(t, 22.4 + i / 4, 25.4)), colour,
            t / 2 + i, 1.3, w * 0.052, (t * 1.2 + i / 5) % 1);
        });
      }
      body.setAttribute('transform', move(pos.x, pos.y) + ' scale(' + s + ')');
      const straighten = windowed(t, 11, 16, 32, 34.3);
      for (const bone of bones) {
        const n = Number(bone.getAttribute('data-part-number'));
        const y = n === 5 ? 0 : (n === 1 ? 4 : 9) * straighten;
        bone.setAttribute('transform', move(0, y) + ' rotate(' + (n === 5 ? -4 : 1.6) * straighten + ' 200 165)');
      }
      body.setAttribute('opacity', focus * (1 - 0.66 * windowed(t, 11, 14, 34, 36)));
      front.globalAlpha = windowed(t, 5, 6.4, 38.5, 39.9);
      vitals(front, w, h, t, beats);
      for (const c of [back, front]) {
        c.globalAlpha = tissueAlpha;
        c.save(); c.translate(pos.x, pos.y); c.scale(s, s); c.translate(-200, -165);
      }
      const heart = point(200, 165);
      if (t < 6) for (let i = 0; i < 4; i++) {
        const x = 200 + (i % 2 ? 1 : -1) * (i < 2 ? 51 : 43), y = i < 2 ? 127 : 203;
        const lock = rise(t, i * 0.84, 0.77 + i * 0.84);
        const a = point(x + (x - 200) * 0.38 * (1 - lock), y);
        front.save(); front.globalAlpha *= 1 - rise(t, 3.9, 5.6);
        dot(front, a.x, a.y, 7, '#41546b'); dot(front, a.x, a.y, 4, gold);
        glow(front, a.x, a.y, 23, mint, Math.sin(lock * Math.PI));
        neural(front, a, heart, lock, mint, 7, i * 20);
        front.restore();
      }
      const fuse = rise(t, 27.6, 30.6);
      colours.forEach((colour, i) => {
        const a = point(160 + 20 * i, 166);
        const theta = i * tau / 5 + t * 0.35;
        const nest = point(200 + 18 * Math.cos(theta), 165 + 18 * Math.sin(theta));
        const p = between(between(a, nest, rise(t, 1, 5)), heart, fuse);
        thread(front, p, heart, colour, t + i, 1.3, 5);
        glow(front, p.x, p.y, 22 + beat * 13, colour);
        cell(front, p.x, p.y, 6 - beat, colour, t + i);
      });
      const pulse = 1 - 0.19 * beat;
      glow(front, 200, 165, (40 + beat * 76) * rise(t, 5, 11), mint, 0.79);
      if (fuse) {
        front.save(); front.translate(200, 165); front.scale(pulse * fuse, pulse * fuse);
        for (let i = 0; i < 5; i++) {
          front.rotate(tau / 5);
          stroke(front, [point(-9, -20), point(0, -23), point(11, -17)], colours[i], 5);
          stroke(front, [point(-7, -17), point(0, -10)], BIO_LIGHT, 2);
        }
        cell(front, 0, 0, 12, BIO_LIGHT, t); front.restore();
      }
      // Traverse each contour in order. The first five are present metal,
      // the remaining paths are a transient view of the machine's potential.
      for (const { n, path, samples } of nerves) {
        if (!samples.length) continue;
        const start = samples[0], colour = colours[(n - 1) % 5];
        const distance = Math.hypot(start.x - 200, start.y - 165);
        const delay = distance / 62 + noise(n) * 0.8;
        const grow = rise(t, 11.4 + delay, 14.3 + delay);
        const strength = n <= 5 ? rise(t, 6 + distance / 77, 9 + distance / 77)
          : grow * projection;
        if (!strength) continue;
        back.save(); back.globalAlpha *= strength;
        if (projection) {
          back.fillStyle = '#55edd333'; back.fill(path, 'evenodd');
        }
        back.strokeStyle = projection > 0.7 ? BIO_LIGHT : colour;
        back.lineWidth = 0.85 + 0.85 * beat;
        back.stroke(path);
        back.restore();
        front.save(); front.globalAlpha *= strength;
        const count = Math.floor(samples.length * (n <= 5 ? 1 : grow));
        const index = Math.floor(((t / 1.5 + noise(n)) % 1) * count);
        for (let j = 0; j < count; j += 6) {
          const p = samples[j], q = samples[Math.min(j + 5, count - 1)];
          const branch = point(p.x + (noise(j + n) - 0.5) * 17, p.y + (noise(j - n) - 0.5) * 17);
          stroke(front, [p, branch, q], colour + 'bd', 0.6);
        }
        if (count) {
          const p = samples[index];
          glow(front, p.x, p.y, 5 + beat * 6, colour);
          dot(front, p.x, p.y, 1, BIO_LIGHT);
        }
        front.restore();
      }
      if (t > 9) for (let i = 0; i < 84; i++) {
        const a = nerves[(i * 17) % nerves.length].samples[0];
        if (!a) continue;
        const colour = colours[i % 5], u = rise(t, 9 + i * 0.09, 14 + i * 0.09);
        front.save(); front.globalAlpha *= (0.29 + beat * 0.35) * (1 - 0.8 * memory);
        const tip = between(heart, a, u);
        thread(front, heart, tip, colour, t * 0.3 + i, 0.92, 19, (t * 0.65 + i / 84) % 1);
        for (let j = 0; j < 8; j++) {
          const b = point(tip.x + Math.cos(i + j) * 15 * u, tip.y + Math.sin(i + j) * 20 * u);
          stroke(front, [tip, b], colour, 0.7);
          dot(front, b.x, b.y, 1.1, BIO_LIGHT);
        }
        front.restore();
      }
      if (t > 27 && t < 35) {
        const height = rise(t, 27, 31.1) * 530, open = rise(t, 31.3, 33.9);
        const axis = u => ({ x: 200, y: 542 - u * height, nx: 1, ny: 0 });
        back.save(); front.save();
        back.globalAlpha = front.globalAlpha = 1 - open;
        helix(back, front, axis, 154 * rise(t, 27, 28.7), 2.3, t * 1.7);
        back.restore(); front.restore();
        colours.forEach((colour, i) => {
          const points = [];
          for (let j = 0; j <= 130; j++) {
            const u = j / 130, a = t * 1.65 + u * tau * 2.3 + i * tau / 5;
            points.push(point(200 + Math.sin(a) * (158 - 48 * open), 542 - u * height));
          }
          front.save(); front.globalAlpha *= open * (1 - rise(t, 33.5, 34.6));
          stroke(front, points, colour + '53', 10);
          stroke(front, points, colour, 2.6);
          front.restore();
        });
      }
      glow(front, 200, 165, 305, mint, climax * 0.64);
      for (const c of [back, front]) c.restore();
      if (t > 34) for (let k = 0; k < 380; k++) {
        const u = phase(t, 34.4 + noise(k) * 1.7, 38 + noise(k + 1) * 2);
        const a = nerves[k % nerves.length].samples[0];
        if (!a || !u) continue;
        const x = pos.x + (a.x - 200) * s + Math.sin(k + u * 3.5) * u * w * 0.22;
        const y = pos.y + (a.y - 165) * s - u * h * 0.23;
        glow(front, x, y, 3 + noise(k) * 9, colours[k % 5], Math.sin(u * Math.PI));
      }
    }).finished;
  }

  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const flight = { route, trail, land, wake: false, easing: 'linear', duration: 30000 };
  themes.bioman = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
