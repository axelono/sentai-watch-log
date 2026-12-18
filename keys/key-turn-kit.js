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
    'turboranger', 'fiveman', 'jetman', 'zyuranger', 'dairanger', 'kakuranger', 'ohranger', 'carranger', 'megaranger', 'gingaman', 'gogofive', 'timeranger', 'gaoranger', 'hurricaneger'];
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

    return { tau, phase, ease, rise, gate, noise, mix: mix2, shift, polar, stageLayers, line, poly, disc, fade, glow,
      theatre, pose, box, ring, label, path };
  })();

  root.SentaiKeyTurnKit = { themes, load, preload, svgEl, clamp, lerp, wait, randomId, qPt, mix, bayBox, pageLayer, canvas };
})(typeof window !== 'undefined' ? window : globalThis);
