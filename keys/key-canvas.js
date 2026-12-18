// Canvas energy for the key animations (docs/DESIGN.md, "SVG + canvas from GoGoFive on").
// The SVG keeps the drawn shapes (key, clouds, pylons, outlines); a canvas over the page draws what should come out
// different every run: lightning grown step by step, sparks with gravity, current streaming along a path, rain,
// flashes. Load it after keys/key-turn-kit.js. A theme asks for a layer, adds effects to it and removes it when done.
//
//   const fx = SentaiKeyCanvas.layer({ z: 6 });       // a canvas over the whole window, pinned to the page
//   fx.add({ draw(g, t, dt) { ...; return keep; } });  // runs every frame until draw returns false
//   await fx.wait(800);                                // waits on the animation clock (?speed= slows it evenly)
//   fx.destroy();
//
// Time is the animation clock: a Web Animation on the canvas, so a page that slows every animation (?speed=) slows
// the canvas with it, and a hidden tab doesn't make it jump. Reduced motion never reaches here: the page skips the
// whole moment and shows the end state.
(function (root) {
  'use strict';
  const tau = Math.PI * 2;
  const R = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = p => 1 - (1 - clamp(p)) ** 3;

  function layer(opts = {}) {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = `position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:${opts.z == null ? 60 : opts.z}`;
    document.body.appendChild(canvas);
    const g = canvas.getContext('2d');
    const dpr = Math.min(root.devicePixelRatio || 1, 2);
    const w = root.innerWidth, h = root.innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    if (g) g.setTransform(dpr, 0, 0, dpr, 0, 0);
    // pinned to the page like the SVG page layer: drawn in window pixels when it starts, shifted if the page scrolls
    const x0 = root.scrollX || 0, y0 = root.scrollY || 0;
    const follow = () => { canvas.style.transform = `translate(${x0 - (root.scrollX || 0)}px, ${y0 - (root.scrollY || 0)}px)`; };
    root.addEventListener('scroll', follow, { passive: true });
    const clock = canvas.animate([{ opacity: 1 }, { opacity: 1 }], { duration: 3.6e6 });
    const effects = [];
    let raf = 0, last = null, alive = true;
    const now = () => clock.currentTime || 0;
    function frame() {
      if (!alive) return;
      const t = now(), dt = last == null ? 16 : Math.min(50, Math.max(0, t - last));
      last = t;
      if (g) {
        g.clearRect(0, 0, w, h);
        for (let i = 0; i < effects.length; i++) {
          const e = effects[i];
          let keep = true;
          try { keep = e.draw(g, t, dt) !== false; } catch (err) { keep = false; if (root.console) console.error(err); }
          if (!keep) { effects.splice(i, 1); i--; }
        }
      }
      raf = root.requestAnimationFrame(frame);
    }
    raf = root.requestAnimationFrame(frame);
    const api = {
      canvas, g, w, h, now,
      add(e) { effects.push(e); return e; },
      remove(e) { const i = effects.indexOf(e); if (i >= 0) effects.splice(i, 1); },
      wait: ms => canvas.animate([{ opacity: 1 }, { opacity: 1 }], { duration: Math.max(0, ms) }).finished.catch(() => {}),
      // a function that runs once the clock passes ms from now
      after(ms, fn) { const at = now() + ms; api.add({ draw() { if (now() < at) return true; fn(); return false; } }); },
      destroy() {
        alive = false; root.cancelAnimationFrame(raf); clock.cancel(); effects.length = 0;
        root.removeEventListener('scroll', follow); canvas.remove();
      },
      // how far the page has scrolled since the layer started: add it to a window point to draw it on this canvas
      shift: () => [(root.scrollX || 0) - x0, (root.scrollY || 0) - y0],
      get alive() { return alive; },
    };
    return api;
  }

  // ---- drawing helpers (window pixels) ----

  // a polyline with a soft glow round a bright core; pts are [x, y]
  function channel(g, pts, width, alpha, core = '#ffffff', glow = '#4fc3ff') {
    if (pts.length < 2 || alpha <= 0) return;
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.lineCap = g.lineJoin = 'round';
    g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
    g.globalAlpha = alpha * 0.35; g.strokeStyle = glow; g.shadowColor = glow; g.shadowBlur = width * 7; g.lineWidth = width * 3.5; g.stroke();
    g.globalAlpha = alpha; g.shadowBlur = width * 2.5; g.strokeStyle = core; g.lineWidth = width; g.stroke();
    g.restore();
  }

  // a soft round glow
  function orb(g, x, y, r, alpha, colour = '79,195,255') {
    if (alpha <= 0 || r <= 0) return;
    g.save(); g.globalCompositeOperation = 'lighter';
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(255,255,255,${alpha})`); gr.addColorStop(0.25, `rgba(${colour},${alpha * 0.7})`); gr.addColorStop(1, `rgba(${colour},0)`);
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    g.restore();
  }

  // A lightning leader grown from a towards b in short jagged steps, the way a real stepped leader feels its way down:
  // the main channel heads for b, and branches split off it, wander and die out. Every point knows the step it was
  // laid on, so drawing up to a step shows the leader mid-growth. New shape every call.
  function leader(a, b, opts = {}) {
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const step = opts.step || Math.max(6, dist / 22), rough = opts.rough == null ? 0.55 : opts.rough;
    const forkChance = opts.forks == null ? 0.22 : opts.forks;
    const main = [[a[0], a[1], 0]], branches = [];
    let [x, y] = a, n = 0;
    while (Math.hypot(b[0] - x, b[1] - y) > step * 1.2 && n < 200) {
      n++;
      const aim = Math.atan2(b[1] - y, b[0] - x) + R(-rough, rough);
      x += Math.cos(aim) * step * R(0.6, 1.25); y += Math.sin(aim) * step * R(0.6, 1.25);
      main.push([x, y, n]);
      if (Math.random() < forkChance && n > 1) {
        // a branch leaves at an angle off the heading and wanders for a while, sometimes splitting again
        const grow = (sx, sy, heading, born, life, depth) => {
          const br = [[sx, sy, born]];
          let bx = sx, by = sy, h = heading;
          for (let k = 1; k <= life; k++) {
            h += R(-0.6, 0.6);
            bx += Math.cos(h) * step * R(0.5, 1); by += Math.sin(h) * step * R(0.5, 1);
            br.push([bx, by, born + k]);
            if (depth < 1 && Math.random() < 0.18) grow(bx, by, h + R(-1, 1), born + k, Math.floor(life * 0.5), depth + 1);
          }
          branches.push(br);
        };
        const side = Math.random() < 0.5 ? -1 : 1;
        grow(x, y, Math.atan2(b[1] - y, b[0] - x) + side * R(0.45, 1.1), n, Math.floor(R(3, 9)), 0);
      }
    }
    n++;
    main.push([b[0], b[1], n]);
    return { main, branches, steps: n };
  }
  // the part of a grown path laid by step s
  const upTo = (pts, s) => { const out = []; for (const p of pts) { if (p[2] > s) break; out.push(p); } return out; };
  // the leader while it grows: faint, flickering, every tip slightly brighter
  function drawLeader(g, tree, s, alpha = 1, glow = '#4fc3ff') {
    const flick = R(0.55, 1) * alpha;
    channel(g, upTo(tree.main, s), 1.4, flick * 0.8, '#dff4ff', glow);
    for (const br of tree.branches) channel(g, upTo(br, s), 0.9, flick * 0.55, '#cdeeff', glow);
    const tip = upTo(tree.main, s).pop();
    if (tip) orb(g, tip[0], tip[1], 10, flick * 0.6);
  }
  // the return stroke: the whole channel at once, white hot, branches thinner and dimmer
  function drawStroke(g, tree, alpha, width = 3.2, glow = '#4fc3ff') {
    channel(g, tree.main, width, alpha, '#ffffff', glow);
    for (const br of tree.branches) channel(g, br, width * 0.45, alpha * 0.7, '#e8f7ff', glow);
  }

  // A shower of sparks with gravity that bounce once or twice off a floor and cool from white to orange to nothing.
  function sparks(opts = {}) {
    const list = [];
    const floor = opts.floor == null ? Infinity : opts.floor;
    const cool = ['255,255,255', '214,246,255', '255,226,140', '255,150,60', '170,60,20'];
    return {
      list,
      emit(x, y, n, o = {}) {
        for (let i = 0; i < n; i++) {
          const a = o.dir == null ? R(0, tau) : o.dir + R(-(o.spread || tau) / 2, (o.spread || tau) / 2), v = R(0.35, 1) * (o.speed || 4);
          list.push({ x, y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, decay: R(0.6, 1.2) * (o.decay || 0.012), g: o.gravity == null ? 0.16 : o.gravity, hot: o.hot == null ? 1 : o.hot });
        }
        if (list.length > 600) list.splice(0, list.length - 600);
      },
      draw(g, t, dt) {
        const k = dt / 16.7;
        g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
        for (let i = list.length - 1; i >= 0; i--) {
          const s = list[i];
          s.px = s.x; s.py = s.y;
          s.vy += s.g * k; s.vx *= 0.992; s.x += s.vx * k; s.y += s.vy * k;
          if (s.y > floor && s.vy > 0) { s.y = floor; s.vy *= -0.38; s.vx *= 0.7; }
          s.life -= s.decay * k;
          if (s.life <= 0) { list.splice(i, 1); continue; }
          const c = cool[Math.min(cool.length - 1, Math.floor((1 - s.life) * cool.length * s.hot))];
          g.strokeStyle = `rgba(${c},${Math.min(1, s.life * 1.4)})`; g.lineWidth = 1.2 + s.life * 1.2;
          g.beginPath(); g.moveTo(s.px, s.py); g.lineTo(s.x + (s.x - s.px) * 0.6, s.y + (s.y - s.py) * 0.6); g.stroke();
        }
        g.restore();
        return true;
      },
    };
  }

  // A polyline measured along its length ([x, y] points): the point at a distance s.
  function measure(pts) {
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = cum[cum.length - 1] || 1;
    const at = s => {
      s = clamp(s, 0, L);
      let i = 1;
      while (i < pts.length - 1 && cum[i] < s) i++;
      const a = pts[i - 1], b = pts[i] || a, u = clamp((s - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1));
      return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    };
    return { pts, cum, L, at };
  }

  // Current streaming along paths: bright beads with short tails run from each path's start to its end, more of them
  // as density rises. colours: 'r,g,b' strings, one picked per bead.
  function flow(paths, opts = {}) {
    const lines = paths.map(p => measure(p));
    const beads = [];
    const state = {
      density: opts.density == null ? 1 : opts.density, alpha: 1, speed: opts.speed || 0.25,
      colours: opts.colours || ['207,238,255'],
      draw(g, t, dt) {
        for (const line of lines) {
          if (Math.random() < state.density * dt / 90) beads.push({ line, s: 0, v: state.speed * R(0.7, 1.4), c: state.colours[Math.floor(Math.random() * state.colours.length)] });
        }
        g.save(); g.lineCap = 'round'; g.globalAlpha = state.alpha;
        const live = [];
        for (let i = beads.length - 1; i >= 0; i--) {
          const b = beads[i];
          b.s += b.v * dt;
          if (b.s >= b.line.L) { beads.splice(i, 1); if (opts.onArrive) opts.onArrive(b); continue; }
          live.push([b, b.line.at(b.s), b.line.at(b.s - 18)]);
        }
        // the halo adds up as the current thickens; the cores are painted over it plainly, so a crowded line keeps
        // its colours instead of burning out to white
        g.globalCompositeOperation = 'lighter'; g.lineWidth = 6;
        for (const [b, [x, y], [tx, ty]] of live) { g.strokeStyle = `rgba(${b.c},.2)`; g.beginPath(); g.moveTo(tx, ty); g.lineTo(x, y); g.stroke(); }
        g.globalCompositeOperation = 'source-over'; g.lineWidth = 2;
        for (const [b, [x, y], [tx, ty]] of live) { g.strokeStyle = `rgb(${b.c})`; g.beginPath(); g.moveTo(tx, ty); g.lineTo(x, y); g.stroke(); }
        g.fillStyle = '#fff';
        for (const [, [x, y]] of live) { g.beginPath(); g.arc(x, y, 1.4, 0, tau); g.fill(); }
        g.restore();
        return state.alpha > 0 || beads.length > 0;
      },
      beads,
    };
    return state;
  }

  // slanting rain over the window; set amount (0 to 1) to bring it in or let it stop
  function rain(w, h, opts = {}) {
    const slant = opts.slant == null ? 0.28 : opts.slant;
    const drops = Array.from({ length: Math.round((opts.count || 120) * Math.max(0.5, Math.min(2, w * h / 600000))) },
      () => ({ x: R(-0.2, 1.2) * w, y: R(0, 1) * h, v: R(9, 15), l: R(8, 16) }));
    const state = {
      amount: 0, target: 0, colour: opts.colour || '170,215,235',
      draw(g, t, dt) {
        state.amount += (state.target - state.amount) * Math.min(1, dt / 600);
        if (state.amount < 0.01 && state.target === 0) return true;
        const k = dt / 16.7, shown = Math.floor(drops.length * state.amount);
        g.save(); g.strokeStyle = `rgba(${state.colour},.42)`; g.lineWidth = 1; g.beginPath();
        for (let i = 0; i < drops.length; i++) {
          const d = drops[i];
          d.y += d.v * k; d.x -= d.v * slant * k;
          if (d.y > h + 20) { d.y = -20; d.x = R(-0.1, 1.3) * w; }
          if (i < shown) { g.moveTo(d.x, d.y); g.lineTo(d.x + d.l * slant, d.y - d.l); }
        }
        g.stroke(); g.restore();
        return true;
      },
    };
    return state;
  }

  // a flash over the whole window that fades out
  function flash(fx, strength = 0.6, ms = 360, colour = '225,242,255') {
    const t0 = fx.now();
    fx.add({ draw(g, t) {
      const p = (t - t0) / ms;
      if (p >= 1) return false;
      g.fillStyle = `rgba(${colour},${strength * (1 - p) * (1 - p)})`; g.fillRect(0, 0, fx.w, fx.h);
      return true;
    } });
  }

  root.SentaiKeyCanvas = { layer, channel, orb, leader, drawLeader, drawStroke, sparks, flow, rain, flash, measure, R, clamp, ease, tau };
})(typeof window !== 'undefined' ? window : globalThis);
