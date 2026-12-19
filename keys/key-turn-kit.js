// Shared helpers for the key animation: keys/key-turn.js and the season themes in keys/seasons/*.js.
// Load it before keys/key-turn.js. The season files are not script tags: load(id) fetches one when its key is about to
// play, and each file adds its theme to SentaiKeyTurnKit.themes.
(function (root) {
  'use strict';
  // Season themes, by season id: charge or afterFlood runs on the key, flight is handed to SentaiInstall for the
  // part's trip (cue, route or path, trail, land).
  const themes = {};

  const SVGNS = 'http://www.w3.org/2000/svg';
  // An SVG element with these attributes, appended to parent when one is given.
  const svgEl = (tag, attrs, parent) => {
    const e = document.createElementNS(SVGNS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };

  // A point on a quadratic curve from a through control point c to b, at t (0 to 1).
  const qPt = (a, c, b, t) => ({ x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * c.x + t * t * b.x, y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * c.y + t * t * b.y });

  // A colour between two #rrggbb colours, t of the way from a to b (t is clamped to 0 to 1).
  function mix(a, b, t) {
    const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16));
    return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join('');
  }

  // Bay geometry shared by the bay-wide effects.
  function bayBox(robot) {
    const bay = robot.ownerSVGElement || robot;
    const vb = bay.viewBox && bay.viewBox.baseVal && bay.viewBox.baseVal.width ? bay.viewBox.baseVal : { x: 0, y: 0, width: 400, height: 560 };
    return { bay, vb };
  }

  // A layer over the whole page in screen pixels, for effects that start beyond the key (or the window).
  function pageLayer() {
    if (typeof document === 'undefined') return null;
    const vw = innerWidth, vh = innerHeight;
    const page = svgEl('svg', { 'aria-hidden': 'true', width: vw, height: vh, viewBox: `0 0 ${vw} ${vh}` });
    page.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;overflow:visible;z-index:60';
    document.body.appendChild(page);
    return pinToPage(page);
  }

  // The layer is drawn in window pixels when the effect starts. If the page scrolls while it plays, shift the
  // layer by the same amount so the effect stays on the key instead of riding along with the window.
  function pinToPage(layer) {
    const x0 = scrollX, y0 = scrollY;
    const follow = () => {
      if (!layer.isConnected) { removeEventListener('scroll', follow); return; }
      layer.style.transform = `translate(${x0 - scrollX}px, ${y0 - scrollY}px)`;
    };
    addEventListener('scroll', follow, { passive: true });
    return layer;
  }

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  // a random suffix for SVG ids, so two runs of an effect on one page never share a gradient or clip path
  const randomId = (prefix = '') => prefix + Math.random().toString(36).slice(2, 8);

  // Season files, fetched on demand so a visit downloads only the seasons it shows. A season with a theme file is
  // listed here; any other season plays the generic key animation. A new season's file is added to this list.
  const SEASONS = ['denziman', 'sunvulcan', 'goggle-v', 'dynaman', 'bioman', 'changeman', 'flashman', 'maskman', 'liveman',
    'turboranger', 'fiveman', 'jetman', 'zyuranger', 'dairanger', 'kakuranger', 'ohranger', 'carranger', 'megaranger', 'gingaman', 'gogofive', 'timeranger', 'gaoranger', 'hurricaneger', 'abaranger', 'dekaranger', 'magiranger', 'boukenger', 'gekiranger', 'go-onger', 'shinkenger', 'goseiger', 'gokaiger', 'go-busters', 'kyoryuger', 'toqger', 'ninninger', 'zyuohger'];
  // keys/seasons/ beside this file, wherever the page that loads it sits.
  const here = typeof document !== 'undefined' && document.currentScript ? document.currentScript.src : '';
  const loading = {};
  // Resolves with the season's theme once its file has run, or with undefined (the generic animation) when the season
  // has no file, the file fails to load, or it takes longer than 15 s; a failed file is tried again next time.
  function load(id) {
    if (themes[id] || !SEASONS.includes(id) || !here) return Promise.resolve(themes[id]);
    if (!loading[id]) {
      loading[id] = new Promise(resolve => {
        const script = document.createElement('script');
        script.src = new URL('seasons/' + id + '.js', here).href;
        script.onload = () => resolve(themes[id]);
        script.onerror = () => { delete loading[id]; script.remove(); resolve(undefined); };
        document.head.appendChild(script);
      });
    }
    return Promise.race([loading[id], wait(15000).then(() => themes[id])]);
  }
  // Fetches the seasons likely to play next while the page is idle, so their keys start without a pause.
  function preload(ids) {
    const later = root.requestIdleCallback ? f => root.requestIdleCallback(f, { timeout: 2000 }) : f => setTimeout(f, 300);
    later(() => ids.forEach(id => load(id)));
  }


  // Canvas kit for the SVG + canvas keys (GoGoFive onward, and the rebuilt earlier keys). A season destructures what
  // it needs from SentaiKeyTurnKit.canvas instead of copying these helpers. stageLayers() gives two canvas planes
  // with the season's SVG between them, all on one Web Animation clock (pause, speed and cleanup come with it).
  const canvas = (() => {
    const tau = Math.PI * 2;
    const phase = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
    const ease = u => u * u * (3 - 2 * u);
    const rise = (t, a, b) => ease(phase(t, a, b));
    const gate = (t, a, b, c, d) => rise(t, a, b) * (1 - rise(t, c, d));
    const noise = i => {
      const n = Math.sin(i * 52.871 + 37) * 64783.91;
      return n - Math.floor(n);
    };
    const mix2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
    const shift = (x, y) => 'translate(' + x + ' ' + y + ')';
    const polar = (x, y, a, r) => [x + r * Math.cos(a), y + r * Math.sin(a)];

    // The SVG stage sits between the two canvas planes. A single Web Animation
    // clock controls both planes, including pause, speed changes and cleanup.
    let current;
    function stageLayers() {
      current?.stop();
      const page = pageLayer(), w = innerWidth, h = innerHeight, unit = Math.min(w, h);
      function plane() {
        const host = svgEl('foreignObject', { width: w, height: h }, page);
        const canvas = document.createElement('canvas');
        const dpr = Math.min(root.devicePixelRatio || 1, 1.6, 1850 / Math.max(w, h));
        canvas.width = Math.ceil(w * dpr); canvas.height = Math.ceil(h * dpr);
        canvas.style.cssText = 'width:100%;height:100%;display:block';
        host.appendChild(canvas);
        const c = canvas.getContext('2d');
        if (c) {
          c.scale(canvas.width / w, canvas.height / h);
          c.lineCap = c.lineJoin = 'round';
        }
        return { host, c };
      }
      const { host, c: back } = plane();
      function vector(content, x, y, width, height) {
        const g = svgEl('g', {}, page);
        if (!content) return g;
        g.innerHTML = content;
        for (const [name, value] of Object.entries({ x, y, width, height, overflow: 'visible' }))
          g.firstElementChild.setAttribute(name, value);
        return g;
      }
      function play(duration, draw, release) {
        const { c: front } = plane();
        const clock = host.animate([{ opacity: 1 }, { opacity: 1 }], { duration, fill: 'both' });
        let raf, last = -1, done = false;
        function frame() {
          if (!host.isConnected || clock.playState === 'idle') return stop();
          const t = clock.currentTime || 0;
          if (t !== last && back && front) {
            last = t;
            for (const c of [back, front]) { c.clearRect(0, 0, w, h); c.save(); }
            draw(back, front, t / 1000);
            back.restore(); front.restore();
          }
          if (clock.playState !== 'finished') raf = requestAnimationFrame(frame);
        }
        function stop() {
          if (done) return;
          done = true;
          cancelAnimationFrame(raf);
          clock.cancel();
          page.remove();
          release?.();
          if (current === job) current = null;
        }
        const job = { stop, finished: clock.finished.catch(() => {}).finally(stop) };
        current = job;
        frame();
        return job;
      }
      return { w, h, unit, vector, play };
    }

    function line(c, pts, colour, width = 1) {
      c.beginPath();
      for (const p of pts) c.lineTo(...p);
      c.strokeStyle = colour; c.lineWidth = width; c.stroke();
    }
    function poly(c, pts, fill, edge, width = 1) {
      c.beginPath();
      for (const p of pts) c.lineTo(...p);
      c.closePath(); c.fillStyle = fill; c.fill();
      if (edge) { c.lineWidth = width; c.strokeStyle = edge; c.stroke(); }
    }
    function disc(c, x, y, r, colour) {
      c.beginPath(); c.arc(x, y, r, 0, tau); c.fillStyle = colour; c.fill();
    }
    function fade(c, x, y, a, b, ...colours) {
      const g = c.createLinearGradient(x, y, a, b);
      colours.forEach((v, j) => g.addColorStop(j / (colours.length - 1), v));
      return g;
    }
    const lamps = new Map();
    function glow(c, x, y, r, colour, strength = 1) {
      if (r <= 0 || strength <= 0) return;
      if (!lamps.has(colour)) {
        const pic = document.createElement('canvas');
        pic.width = pic.height = 96;
        const ctx = pic.getContext('2d'), g = ctx.createRadialGradient(48,48,0,48,48,48);
        [colour, colour + '75', colour + '24', colour + '00'].forEach((v,i) => g.addColorStop([0,0.2,0.52,1][i],v));
        ctx.fillStyle = g; ctx.fillRect(0, 0, 96, 96); lamps.set(colour,pic);
      }
      const alpha = c.globalAlpha;
      c.globalAlpha *= strength;
      c.drawImage(lamps.get(colour), x-r, y-r, 2*r, 2*r);
      c.globalAlpha = alpha;
    }

    // Blocking for the three-act keys (2026-12-18, GoGoFive): the short side of the window is 1000 units and the origin
    // is its centre, so X and Y are the half extents. place() moves an SVG group there; shoot() plays a scene in units.
    function theatre() {
      const { w, h, unit, vector, play } = stageLayers(), k = unit / 1000;
      const X = w / 2 / k, Y = h / 2 / k;
      function place(el, x, y, z, a = 0, opacity = 1, ratio = 0) {
        el.setAttribute('opacity', opacity);
        el.setAttribute('transform', shift(w / 2 + k * x, h / 2 + k * y) + ' rotate(' + a * 180 / Math.PI + ') scale(' + z * k * (1 + ratio * 0.45) + ' ' + z * k * (1 - ratio) + ')');
      }
      function shoot(ms, draw, end) {
        return play(ms, (b, c, t) => {
          for (const ctx of [b, c]) { ctx.translate(w / 2, h / 2); ctx.scale(k, k); }
          draw(b, c, t);
        }, end);
      }
      return { X, Y, k, place, vector, shoot };
    }
    // Small drawing helpers the theatre keys share. pose() saves the context; restore it when done.
    function pose(c, x, y, s = 1, a = 0) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); }
    function box(c, x, y, bw, bh, colour) { c.fillStyle = colour; c.fillRect(x, y, bw, bh); }
    function ring(c, x, y, r, colour, width = 3) {
      if (r <= 0) return;
      c.beginPath(); c.arc(x, y, r, 0, tau); c.lineWidth = width; c.strokeStyle = colour; c.stroke();
    }
    function label(c, x, y, text, size, colour, weight = 900) {
      c.fillStyle = colour; c.font = weight + ' ' + size + 'px monospace'; c.textAlign = 'center'; c.fillText(text, x, y);
    }
    function path(c, d, fill, stroke, width = 2) {
      const p = new Path2D(d);
      if (fill) { c.fillStyle = fill; c.fill(p); }
      if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(p); }
    }

    // Depth helpers (2026-12-18, lifted from Hurricaneger's rebuild, the template for keys at the Flashman bar).
    // Colours are 7-character hex; rgba() appends an alpha byte. See DESIGN.md, "Building for depth".
    const white = '#ffffff';
    const frac = n => n - Math.floor(n);
    const rgba = (hex, a) => hex + Math.round(clamp(a, 0, 1) * 255).toString(16).padStart(2, '0');
    const light = (col, u = 0.5) => mix(col, white, u), deep = (col, u = 0.55) => mix(col, '#000000', u);
    const curve = (a, k, b, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * k[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * k[1] + u * u * b[1]];
    // How far a value that eases from 0 to 1 per second between a and b has carried by t (the integral of rise):
    // feed it to anything that should speed up smoothly, like a spin or a tunnel's travel.
    const ramp = (t, a, b) => { const u = phase(t, a, b); return (b - a) * (u * u * u - 0.5 * u * u * u * u) + Math.max(0, t - b); };
    // A billowing cloud of a dozen shaded lobes, about 300 by 170 units at r = 1.
    function cloud(c, x, y, r, top, bot, hi = white, hiA = 0.18) {
      if (r <= 0) return;
      pose(c, x, y, r); c.scale(1, 0.56);
      for (let j = 0; j < 12; j++) {
        const rr = (26 + noise(j + 5) * 80) * (0.5 + 0.5 * Math.sin((j + 0.5) * Math.PI / 12)), xx = -150 + j * 27, yy = -rr * 0.7 + 12 * Math.sin(j * 1.7);
        disc(c, xx, yy, rr, fade(c, xx, yy - rr, xx, yy + rr, top, bot));
        disc(c, xx + 10, yy - rr * 0.3, rr * 0.55, rgba(hi, hiA));
      }
      c.restore();
    }
    // A forked lightning bolt from (x, y) to (ex, ey) with a halo; seed picks its shape.
    function bolt(c, x, y, ex, ey, seed, a, halo = '#b9a8ff') {
      if (a <= 0) return;
      const pts = [[x, y]];
      for (let j = 1; j < 16; j++) { const [px, py] = mix2([x, y], [ex, ey], j / 16); pts.push([px + (noise(j + seed) - 0.5) * 70, py]); }
      pts.push([ex, ey]);
      c.save(); c.globalAlpha *= a;
      line(c, pts, rgba(halo, 0.4), 14); line(c, pts, white, 2.6);
      const k = 6 + Math.floor(noise(seed + 3) * 5), br = [pts[k]], dir = noise(seed + 9) > 0.5 ? 1 : -1;
      for (let j = 1; j < 7; j++) br.push([pts[k][0] + j * 18 * dir + (noise(j + seed + 20) - 0.5) * 30, pts[k][1] + j * 26]);
      line(c, br, rgba(halo, 0.35), 8); line(c, br, white, 1.6);
      glow(c, x, y + 30, 200, halo, 0.6);
      c.restore();
    }
    // n speed lines crossing the whole stage at v units a second (negative runs right to left).
    function streaks(c, X, Y, t, v, a, n, seed, col = white, y0 = -Y, y1 = Y) {
      if (a <= 0) return;
      const W = 2 * X + 600, dir = v < 0 ? -1 : 1;
      for (let i = 0; i < n; i++) {
        const sp = 0.6 + 0.8 * noise(i + seed + 1), y = lerp(y0, y1, noise(i + seed));
        const x = -X - 300 + frac(noise(i + seed + 2) + t * v * sp / W) * W, len = (60 + 170 * noise(i + seed + 3)) * dir;
        line(c, [[x, y], [x - len * 0.5, y + 3 * Math.sin(t * 3 + i)], [x - len, y]], rgba(col, a * (0.2 + 0.5 * noise(i + seed + 4))), 1 + 2.5 * noise(i + seed + 5));
      }
    }
    // A ring of shaded dust puffs spreading from (x, y) as u runs 0 to 1 (a landing, a stamp, a lift-off).
    function puffs(c, x, y, r, u, seed, col = '#e2d4b8') {
      if (u <= 0 || u >= 1) return;
      c.save(); c.globalAlpha *= 1 - u;
      for (let i = 0; i < 10; i++) {
        const an = i * tau / 10 + noise(i + seed), d = r * ease(u) * (0.5 + 0.6 * noise(i + seed + 1)), rr = r * (0.25 + 0.35 * u) * (0.7 + 0.5 * noise(i + seed + 2));
        const px = x + Math.cos(an) * d, py = y + Math.sin(an) * d * 0.35 - u * 20;
        disc(c, px, py, rr, fade(c, px, py - rr, px, py + rr, light(col, 0.5), col, deep(col, 0.25)));
      }
      c.restore();
    }
    // A tapered band along a curve, clear at its tail and white at its head (wind, a trail, a thrown light).
    function ribbon(c, pts, w, col, a) {
      if (a <= 0 || pts.length < 2) return;
      const top = [], bot = [];
      pts.forEach((p, i) => {
        const q = pts[Math.min(i + 1, pts.length - 1)], o = pts[Math.max(i - 1, 0)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, ww = w * Math.sin(Math.PI * (i + 0.5) / pts.length);
        top.push([p[0] - dy / l * ww, p[1] + dx / l * ww]); bot.push([p[0] + dy / l * ww, p[1] - dx / l * ww]);
      });
      poly(c, top.concat(bot.reverse()), fade(c, ...pts[0], ...pts[pts.length - 1], rgba(col, 0), rgba(col, 0.7 * a), rgba(white, 0.9 * a)));
    }
    // A funnel in depth. Call it twice: pass -1 draws the half behind its axis (and an inner glow), pass 1 the half in
    // front, so whatever is drawn between the two calls sits inside it. v: x, y0 (bottom), y1 (top), r0, r1, lean (the
    // top's shift), cols, spin (1 or -1), a (alpha), w (stroke scale), n (bands), seed, debris (how many things it
    // carries), ds (their size) and bit(c, x, y, size, rot, j), which draws one of them.
    function vortex(c, v, t, pass) {
      if (!v.a || v.a <= 0) return;
      const N = v.n || 18, cols = v.cols, seed = v.seed || 0, spin = v.spin || 1;
      const rad = u => lerp(v.r0, v.r1, Math.pow(u, 1.25));
      const axis = u => [v.x + (v.lean || 0) * u * u + Math.sin(t * 1.7 + u * 5 + seed) * rad(u) * 0.08, lerp(v.y0, v.y1, u)];
      c.save(); c.globalAlpha *= v.a;
      if (pass < 0) for (let i = 0; i < 7; i++) { const u = i / 6; glow(c, ...axis(u), rad(u) * 1.1, cols[i % cols.length], 0.16); }
      for (let i = 0; i < N; i++) {
        const u = i / (N - 1), [cx, cy] = axis(u), r = rad(u), ry = r * 0.2;
        for (let k = 0; k < 4; k++) {
          const a0 = spin * t * (3.4 - u * 1.8) + k * tau / 4 + noise(i * 7 + k + seed) * 2, len = 0.9 + 1.1 * noise(i * 3 + k + 40 + seed);
          const col = cols[(i + k) % cols.length], w = (2 + 7 * (1 - u * 0.5)) * (0.6 + 0.7 * noise(i + k * 11 + seed)) * (v.w || 1);
          let seg = [];
          const flush = () => {
            if (seg.length > 1) {
              if (pass > 0) { line(c, seg, rgba(col, 0.92), w); line(c, seg, rgba(white, 0.4), w * 0.25); }
              else line(c, seg, rgba(deep(col, 0.4), 0.7), w * 0.7);
            }
            seg = [];
          };
          for (let q = 0; q <= 12; q++) {
            const an = a0 + spin * len * q / 12, sn = Math.sin(an);
            if ((sn >= 0) === (pass > 0)) seg.push([cx + Math.cos(an) * r, cy + sn * ry]); else flush();
          }
          flush();
        }
      }
      if (v.bit) for (let j = 0; j < (v.debris || 0); j++) {
        const u = frac(noise(j + 300 + seed) + t * 0.06), an = noise(j + 301 + seed) * tau + spin * t * (2.4 + noise(j + 302) * 2.2), sn = Math.sin(an);
        if ((sn >= 0) !== (pass > 0)) continue;
        const [cx, cy] = axis(u), r = rad(u) * (1.05 + 0.3 * noise(j + 303)), sz = (3 + 6 * noise(j + 304)) * (1 + 0.5 * sn) * (v.ds || 1);
        v.bit(c, cx + Math.cos(an) * r, cy + sn * r * 0.2, sz, an * 2 + j, j);
      }
      c.restore();
    }
    // A tunnel racing at the camera: 16 rings from a vanishing point at centre out past the stage edges, broken into
    // spinning arcs in a four-colour palette, plus 70 streaks. sp is how far it has travelled (feed it ramp() for speed
    // changes), spinDir 1 or -1; move centre over time and rotate the context around it to bank the camera.
    function tunnel(c, X, Y, t, sp, centre, pal, alpha, spinDir = 1, haze = '#cfe6ff') {
      if (alpha <= 0) return;
      const reach = Math.hypot(X, Y) * 1.3, rad = q => 50 + q * q * reach;
      c.save(); c.globalAlpha *= alpha;
      glow(c, ...centre, reach * 0.5, haze, 0.35);
      glow(c, ...centre, 160, white, 0.6);
      for (let j = 0; j < 16; j++) {
        const q = (j + frac(sp)) / 16, r = rad(q), cen = mix2(centre, [0, 0], q), fadeA = Math.sin(Math.min(1, q * 1.3) * Math.PI * 0.5) * (1 - Math.pow(q, 8));
        ring(c, ...cen, r, rgba(pal[j % 4], 0.07 * fadeA), 6 + 60 * q * q);
        for (let i = 0; i < 12; i++) {
          const a0 = i * tau / 12 + spinDir * (t * 0.9 + q * 2.6) + noise(i + j * 9) * 0.5, len = 0.35 + 0.4 * noise(i + j * 13 + 7);
          c.beginPath(); c.arc(...cen, r, a0, a0 + len);
          c.strokeStyle = rgba(pal[(i + j) % 4], 0.85 * fadeA); c.lineWidth = (3 + 24 * q * q) * (0.5 + noise(i + j * 3)); c.stroke();
          if (q > 0.4) { c.beginPath(); c.arc(...cen, r, a0 + len * 0.2, a0 + len * 0.6); c.strokeStyle = rgba(white, 0.35 * fadeA); c.lineWidth = 2 + 4 * q; c.stroke(); }
        }
      }
      for (let i = 0; i < 70; i++) {
        const q = frac(noise(i + 900) + sp * (0.8 + 0.6 * noise(i + 901)) / 4), an = noise(i + 902) * tau + spinDir * (t * 0.9 + q * 2.6), q2 = Math.min(1, q + 0.08);
        const p0 = polar(...mix2(centre, [0, 0], q), an, rad(q)), p1 = polar(...mix2(centre, [0, 0], q2), an + spinDir * 0.2, rad(q2));
        line(c, [p0, p1], rgba(pal[i % 4], 0.8 * q), 1 + 5 * q * q);
      }
      c.restore();
    }

    // ---- space: a perspective camera and boxes in 3D (lifted from the GoGoFive rework, 2026-12-18). ----
    // World units: x east, y up, z north; the camera looks down +z at yaw 0. Screen units match theatre()/stageLayers()
    // (origin at the centre of the stage). Draw far to near: push { d, draw } items and hand them to paint().
    const space = (() => {
      const { sin, cos, atan2, hypot, min, max, floor } = Math;
      // camera(pos, yaw, pitch, roll, { f, near }): f is the focal length in stage units (700 suits the 1000-unit
      // short side), near the clip distance. roll is stored for the season to apply by rotating its contexts.
      function camera(pos, yaw, pitch = 0, roll = 0, { f = 700, near = 6 } = {}) {
        const cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch);
        const view = p => {
          const dx = p[0] - pos[0], dy = p[1] - pos[1], dz = p[2] - pos[2], x1 = dx * cy - dz * sy, z1 = dx * sy + dz * cy;
          return [x1, dy * cp - z1 * sp, dy * sp + z1 * cp];
        };
        const screen = v => [f * v[0] / v[2], -f * v[1] / v[2]];
        const proj = p => { const v = view(p); return v[2] > near ? [f * v[0] / v[2], -f * v[1] / v[2], v[2]] : null; };
        return { pos, yaw, pitch, roll, f, near, view, screen, proj, horizon: f * Math.tan(clamp(pitch, -1.45, 1.45)) };
      }
      // A camera at pos looking at the point at.
      function aim(pos, at, roll = 0, opts) {
        const dx = at[0] - pos[0], dy = at[1] - pos[1], dz = at[2] - pos[2];
        return camera(pos, atan2(dx, dz), atan2(dy, hypot(dx, dz)), roll, opts);
      }
      // Clip a polygon of view-space points to the near plane.
      const cut = (a, b, near) => { const u = (near + 0.01 - a[2]) / (b[2] - a[2]); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, near + 0.01]; };
      function clipNear(vs, near = 6) {
        const out = [];
        for (let i = 0; i < vs.length; i++) {
          const a = vs[i], b = vs[(i + 1) % vs.length], ia = a[2] > near, ib = b[2] > near;
          if (ia) out.push(a);
          if (ia !== ib) out.push(ia ? cut(b, a, near) : cut(a, b, near));
        }
        return out;
      }
      // A flat polygon in the world (roads, floors, walls). fill may be a function of its screen points, for a gradient.
      // Returns the screen points, or null when it is behind the camera.
      function face(c, P, pts, fill, edge, width) {
        const v = clipNear(pts.map(P.view), P.near);
        if (v.length < 3) return null;
        const q = v.map(P.screen);
        poly(c, q, typeof fill === 'function' ? fill(q) : fill, edge, width);
        return q;
      }
      // A line between two world points, clipped at the near plane.
      function seg(c, P, a, b, col, w) {
        let va = P.view(a), vb = P.view(b);
        if (va[2] <= P.near && vb[2] <= P.near) return;
        if (va[2] <= P.near) va = cut(va, vb, P.near); else if (vb[2] <= P.near) vb = cut(vb, va, P.near);
        line(c, [P.screen(va), P.screen(vb)], col, w);
      }
      // A circle lying flat at height y (a ripple, a searchlight's pool, a ring on the floor).
      function ringOn(c, P, x, z, r, col, width, y = 2, n = 40) {
        let run = [];
        const flush = () => { if (run.length > 1) line(c, run, col, width); run = []; };
        for (let j = 0; j <= n; j++) { const a = j / n * tau, s = P.proj([x + r * cos(a), y, z + r * sin(a)]); if (s) run.push(s); else flush(); }
        flush();
      }
      // Screen-space helpers: vertical extent and mean x, signed area (negative = facing the camera), and a
      // three-stop vertical gradient across a polygon.
      const span = q => { let a = Infinity, b = -Infinity, m = 0; for (const p of q) { a = min(a, p[1]); b = max(b, p[1]); m += p[0]; } return [a, b, m / q.length]; };
      const area = q => { let s = 0; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
      const vfade = (c, q, ...cols) => { const [a, b, m] = span(q); return fade(c, m, b, m, a, ...cols); };
      // Distance from the camera, -1 when well behind it; depthKey puts anything behind the camera first in the order.
      const dist = (P, p) => { const v = P.view(p); return v[2] > -400 ? hypot(v[0], v[1], v[2]) : -1; };
      const depthKey = (P, p) => { const d = dist(P, p); return d < 0 ? 1e5 : d; };
      // A point on the sky at azimuth az and elevation el, for stars, a moon or far clouds that never get closer.
      const farPoint = (P, az, el) => P.proj([P.pos[0] + 1e5 * sin(az) * cos(el), P.pos[1] + 1e5 * sin(el), P.pos[2] + 1e5 * cos(az) * cos(el)]);
      // Draw a list of { d, draw } items far to near.
      const paint = items => { items.sort((p, q) => q.d - p.d); for (const it of items) it.draw(); };

      // A box s = { x0, x1, z0, z1, y1, y0?, seed, plain?, xf? } (xf maps each corner, e.g. to tilt it). Its faces (south,
      // north, west, east, top) list corners bottom-left, bottom-right, top-right, top-left as seen from outside, so a
      // face turned away winds the other way and is skipped. Light comes from the east.
      const FACES = [[0, 1, 5, 4], [3, 2, 6, 7], [2, 0, 4, 6], [1, 3, 7, 5], [4, 5, 7, 6]], SHADE = [0.92, 0.6, 0.72, 1.08, 1.3];
      function corners(s) {
        const out = [];
        for (let i = 0; i < 8; i++) out.push([i & 1 ? s.x1 : s.x0, i & 4 ? s.y1 : (s.y0 || 0), i & 2 ? s.z1 : s.z0]);
        return s.xf ? out.map(s.xf) : out;
      }
      const shade = (col, k) => k > 1 ? light(col, k - 1) : deep(col, 1 - k);
      // The night-city palette (dark base, wall, rim) warmed toward fire by heat 0-1. Pass your own pal for day scenes.
      const nightPal = heat => [mix('#03060c', '#ff5a1f', heat * 0.8), mix('#101a2e', '#5e2618', heat * 0.65), mix('#2d4068', '#ffb07a', heat * 0.45)];
      // solid(c, P, s, look, depth): one shaded box with batched windows. look = { pal (three colours), heat 0-1, lit
      // (window light 0-1), t (seconds, for flicker), map 0-1 (blueprint: tops become plan blocks, walls fade), and the
      // optional colours lamp, hot (two, for burning windows), mapInk, mapTop }. depth is the box's distance; windows are
      // drawn only under 1500 units and on faces at least 40 units tall on screen. Faces under 6 square units are skipped.
      function solid(c, P, s, look, depth) {
        const V = corners(s).map(P.view), pal = look.pal || nightPal(look.heat || 0), map = look.map || 0;
        const lamp = look.lamp || '#ffd68c', hot = look.hot || ['#ff6a2a', '#ffb43a'], mapInk = look.mapInk || '#95e3ef', mapTop = look.mapTop || '#0a2a48';
        for (let f = 0; f < 5; f++) {
          const v = clipNear(FACES[f].map(j => V[j]), P.near);
          if (v.length < 3) continue;
          const q = v.map(P.screen), A = area(q);
          if (A >= 0 || -A < 6) continue;
          const k = SHADE[f];
          if (f === 4) {
            const top = shade(pal[1], 1.1), fill = map > 0.3 ? mix(top, mapTop, map) : -A > 80 ? vfade(c, q, top, shade(pal[1], k), pal[2]) : shade(pal[1], k);
            poly(c, q, fill, map > 0 ? rgba(mix(pal[2], mapInk, map), 0.6 + 0.3 * map) : -A > 40 ? rgba(pal[2], 0.6) : null, 1 + 0.4 * map);
          } else {
            if (map > 0) { c.save(); c.globalAlpha *= 1 - map * 0.9; }
            poly(c, q, -A > 60 ? vfade(c, q, pal[0], shade(pal[1], k), shade(pal[2], k)) : shade(pal[1], k));
            if (map > 0) c.restore();
          }
          if (f < 4 && q.length === 4 && look.lit > 0 && depth < 1500 && !s.plain) {
            const [ya, yb] = span(q);
            if (yb - ya < 40) continue;
            const wide = f < 2 ? s.x1 - s.x0 : s.z1 - s.z0, tall = s.y1 - (s.y0 || 0);
            const rows = min(14, floor(tall / 30), floor((yb - ya) / 9)), cols = min(5, floor(wide / 22)), heat = look.heat || 0;
            const at = (u, w) => mix2(mix2(q[0], q[1], u), mix2(q[3], q[2], u), w);
            // Four batches (three lamp brightnesses and the burning ones), one fill each.
            const bins = [[], [], [], []];
            for (let r = 0; r < rows; r++) for (let kk = 0; kk < cols; kk++) {
              const n = noise(s.seed + r * 7.3 + kk * 13.1 + f * 3.7);
              if (n < 0.52) continue;
              const u0 = (kk + 0.28) / cols, u1 = (kk + 0.72) / cols, w0 = (r + 0.3) / rows, w1 = (r + 0.68) / rows;
              bins[heat > 0.25 && n > 0.82 ? 3 : min(2, floor((n - 0.52) / 0.16))].push([at(u0, w0), at(u1, w0), at(u1, w1), at(u0, w1)]);
            }
            const tones = [rgba(lamp, look.lit * 0.34), rgba(lamp, look.lit * 0.5), rgba(lamp, look.lit * 0.66), rgba(mix(hot[0], hot[1], 0.5 + 0.5 * sin(s.seed + (look.t || 0) * 3)), look.lit * 0.9)];
            bins.forEach((bin, j) => {
              if (!bin.length) return;
              c.beginPath();
              for (const w of bin) { c.moveTo(...w[0]); c.lineTo(...w[1]); c.lineTo(...w[2]); c.lineTo(...w[3]); c.closePath(); }
              c.fillStyle = tones[j]; c.fill();
            });
          }
        }
      }
      // blocks({ x: [gx0, gx1], z: [gz0, gz1], cell, skip(gx, gz), height(gx, gz, cx, cz), inset, jitter }): a grid of
      // boxes for solid(), one per cell not skipped, each with a seed, a centre (cx, cz) and a bounding radius r for culling.
      function blocks({ x, z, cell = 160, skip = () => false, height = () => 120, inset = [40, 53], jitter = 10 }) {
        const out = [];
        for (let gx = x[0]; gx <= x[1]; gx++) for (let gz = z[0]; gz <= z[1]; gz++) {
          if (skip(gx, gz)) continue;
          const cx = gx * cell + (noise(gx * 31 + gz) - 0.5) * jitter, cz = gz * cell + (noise(gx * 17 + gz * 5) - 0.5) * jitter;
          const hw = lerp(inset[0], inset[1], noise(gx * 3 + gz * 11)), hd = lerp(inset[0], inset[1], noise(gx * 13 + gz * 3)), h = height(gx, gz, cx, cz);
          out.push({ x0: cx - hw, x1: cx + hw, z0: cz - hd, z1: cz + hd, y1: h, h, cx, cz, gx, gz, seed: gx * 97 + gz * 13, r: Math.hypot(hw, hd, h / 2) });
        }
        return out;
      }
      // Is a box (by centre and radius) worth drawing? Off screen, past far, or under a pixel counts as no. view is
      // P.view of its centre; X and Y are the stage half-sizes.
      const inView = (P, v, r, X, Y, far = 5800) => {
        const cull = Math.max(X, Y) / P.f + 0.35;
        if (v[2] < -r || v[2] > far || Math.abs(v[0]) > Math.max(0, v[2]) * cull + r || Math.abs(v[1]) > Math.max(0, v[2]) * cull + r) return false;
        return !(v[2] > 0 && r * P.f / v[2] < 1.2);
      };
      return { camera, aim, clipNear, face, seg, ringOn, span, area, vfade, dist, depthKey, farPoint, paint, corners, shade, nightPal, solid,
        blocks, inView };
    })();

    return { tau, phase, ease, rise, gate, noise, mix: mix2, shift, polar, stageLayers, line, poly, disc, fade, glow,
      theatre, pose, box, ring, label, path, frac, rgba, light, deep, curve, ramp, cloud, bolt, streaks, puffs, ribbon,
      vortex, tunnel, space };
  })();

  root.SentaiKeyTurnKit = { themes, load, preload, svgEl, clamp, lerp, wait, randomId, qPt, mix, bayBox, pageLayer, canvas };
})(typeof window !== 'undefined' ? window : globalThis);
