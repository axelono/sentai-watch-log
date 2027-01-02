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
    'turboranger', 'fiveman', 'jetman', 'zyuranger', 'dairanger', 'kakuranger', 'ohranger', 'carranger', 'megaranger', 'gingaman', 'gogofive', 'timeranger', 'gaoranger', 'hurricaneger', 'abaranger', 'dekaranger', 'magiranger', 'boukenger', 'gekiranger', 'go-onger', 'shinkenger', 'goseiger', 'gokaiger', 'go-busters', 'kyoryuger', 'toqger', 'ninninger', 'zyuohger', 'kyuranger', 'lupat', 'ryusoulger', 'kiramager', 'zenkaiger'];
  // Seasons that draw with the modelled objects in keys/key-models.js (canvas.model); load() fetches that file first.
  const MODELLED = ['ohranger', 'bioman', 'liveman', 'denziman', 'dekaranger', 'gogofive', 'goggle-v', 'sunvulcan', 'flashman', 'go-busters', 'changeman', 'jetman', 'turboranger', 'kyuranger', 'zyuranger', 'dairanger', 'zyuohger', 'gekiranger', 'toqger', 'boukenger', 'gingaman', 'megaranger', 'magiranger', 'gaoranger', 'dynaman', 'hurricaneger', 'carranger', 'timeranger', 'abaranger', 'go-onger', 'shinkenger', 'goseiger', 'kyoryuger', 'maskman', 'kakuranger', 'fiveman', 'ninninger', 'kiramager', 'lupat', 'ryusoulger'];
  // keys/seasons/ beside this file, wherever the page that loads it sits.
  const here = typeof document !== 'undefined' && document.currentScript ? document.currentScript.src : '';
  const loading = {};
  const fetchScript = file => new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = new URL(file, here).href;
    script.fetchPriority = 'high';
    script.onload = resolve;
    script.onerror = () => { script.remove(); reject(new Error(file + ' did not load')); };
    document.head.appendChild(script);
  });
  // A file that fails, or runs without leaving what it is for, is asked for again: five times in about half a minute, each
  // at an address of its own so no kept answer is handed back.
  async function getScript(file, there) {
    for (let n = 1; ; n++) {
      try { await fetchScript(n === 1 ? file : file + '?again=' + n); if (there()) return; } catch (e) { if (n === 5) throw e; }
      if (n === 5) throw new Error(file + ' ran, but left nothing');
      await wait(1000 * 2 ** (n - 1));
    }
  }
  let models;
  const loadModels = () => canvas.model ? Promise.resolve() : models ||= getScript('key-models.js', () => canvas.model).catch(e => { models = null; throw e; });
  // Whether the season has an animation of its own.
  const ownFile = id => SEASONS.includes(id) && !!here;
  // Resolves with the season's theme once its file has run, however long that takes, or with undefined when the season has
  // no file or it could not be fetched. Ask again to try again; whoever plays the key does (js/animations.js).
  function load(id) {
    if (themes[id] || !ownFile(id)) return Promise.resolve(themes[id]);
    return loading[id] ||= (MODELLED.includes(id) ? loadModels() : Promise.resolve()).then(() => getScript('seasons/' + id + '.js', () => themes[id]))
      .then(() => themes[id], () => { delete loading[id]; });
  }
  // Fetches the seasons likely to play next while the page is idle, so their keys start without a pause. now: they are
  // about to play, so their files go ahead of everything else the page still has to fetch.
  function preload(ids, now) {
    if (now) return ids.forEach(id => load(id));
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
        const dpr = Math.min(root.devicePixelRatio || 1, root.SentaiKeyRes || 1.6, 1850 / Math.max(w, h)) /* SentaiKeyRes: tests only, js/fps.js */;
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
          uncover();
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

    // While a key's picture hides the whole page, the page behind it need not be painted. It costs a phone a great deal: some of
    // its lamps and signs move, and every frame would paint them, unseen. A film that fills the screen calls cover(true) once
    // its picture is solid and cover(false) a moment before the page comes back through it. Any stage that ends uncovers it,
    // unless cover(true, ms) said near its end that another act follows within ms: painting the whole page between two dark
    // frames is a freeze on a phone. If none comes, the page comes back by itself.
    let covered = false, hand = 0, back1 = 0;
    function cover(on, next = 0) { hand = on ? next : 0; clearTimeout(back1); if (on !== covered) { covered = on; document.documentElement?.classList?.toggle('key-covers', on); } }
    function uncover() { if (!hand) return cover(false); clearTimeout(back1); back1 = setTimeout(() => cover(false), hand); hand = 0; }

    // Whether to use a key's light set of models: far fewer faces, for phones. Every key asks here, so there is one answer.
    // In order: ?models=light or ?models=full in the address, the page's saved phone mode ('sentai-phone-mode': 'on' or
    // 'off', see docs/DESIGN.md), then a small touch screen. On a real phone the faces and the code behind them are the
    // limit, not light, pictures or canvas size.
    function lightSet() {
      const asked = /[?&]models=(light|full)\b/.exec(root.location?.search || '');
      if (asked) return asked[1] === 'light';
      try { const saved = root.localStorage?.getItem('sentai-phone-mode'); if (saved === 'on' || saved === 'off') return saved === 'on'; } catch { /* no storage: go by the screen */ }
      return !!root.matchMedia?.('(pointer: coarse)').matches && Math.min(root.innerWidth, root.innerHeight) < 600;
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

    // ---- rig: jointed figures with named poses (2026-12-19, for the last keys; see DESIGN.md, "Figure and mecha rig"). ----
    // A body is 15 bones (hips, chest, head, arm/fore/hand and leg/shin/foot on each side) in a figure frame that stands
    // on y = 0, faces -z and is about 185 units tall at scale 1, with its L side at +x. A pose gives each bone a rotation
    // [rx, ry, rz] relative to its parent (rx swings forward, rz swings out for L, ry twists) plus root: [dx, dy, dz].
    // Poses are authored for L and mirrored with sym(). Figures draw through a projector: a space camera, or flat() for
    // a theatre stage. Three bodies ship: 'ranger' (rounded limbs, block torso, visor), 'mecha' (all boxes, shoulder
    // pads, visor and crest, emblem) and 'brute' (a monster: bulk, horns, spikes, claws, mottled hide, glowing eyes).
    const rig = (() => {
      const { sin, cos, atan2, hypot, max, min, abs, sqrt } = Math;
      const rotX = a => { const c = cos(a), s = sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
      const rotY = a => { const c = cos(a), s = sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
      const rotZ = a => { const c = cos(a), s = sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
      const mul = (A, B) => {
        const o = new Array(9);
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j];
        return o;
      };
      const app = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
      const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
      const euler = r => r ? mul(rotY(r[1] || 0), mul(rotX(r[0] || 0), rotZ(r[2] || 0))) : [1, 0, 0, 0, 1, 0, 0, 0, 1];
      const AXIS = { up: [0, 1, 0], down: [0, -1, 0], fwd: [0, 0, -1] };
      const norm = v => { const l = hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

      // Bone table: [name, parent, joint (in the parent's frame, from its start), axis, length, size [w0, d0, w1, d1],
      // material, hard (a box rather than a rounded limb)]. tall stretches lengths, build widens sizes.
      function bones(kind, tall = 1, build = 1) {
        const B = kind === 'brute', M = kind === 'mecha';
        const t = tall, b = build * (B ? 1.45 : M ? 1.25 : 1);
        const legLen = (B ? 38 : 46) * t, shinLen = (B ? 38 : 44) * t, hipY = legLen + shinLen + (B ? 8 : 5);
        const arm = (B ? 36 : M ? 32 : 30) * t, fore = (B ? 34 : M ? 30 : 28) * t, chest = (B ? 50 : M ? 46 : 42) * t;
        const sh = (B ? 30 : M ? 28 : 22) * b;
        const list = [
          ['hips', null, [0, hipY, 0], 'up', 18 * t, [30 * b, 18 * b, 32 * b, 19 * b], M ? 'dark' : 'suit', true],
          ['chest', 'hips', [0, 18 * t, 0], 'up', chest, B ? [34 * b, 28 * b, 44 * b, 30 * b] : [30 * b, 19 * b, 44 * b, 22 * b], 'suit', !B],
          ['head', 'chest', [0, chest + (M ? 3 : B ? 2 : 4) * t, B ? -14 : 0], 'up', (B ? 24 : M ? 28 : 26) * t, M ? [24, 23, 21, 21] : B ? [30, 30, 28, 28] : [26, 26, 26, 26], M ? 'suit' : B ? 'suit' : 'suit', M]
        ];
        for (const [s, x] of [['L', 1], ['R', -1]]) {
          list.push(['arm' + s, 'chest', [x * sh, chest - 6 * t, 0], 'down', arm, [12 * b, 12 * b, 10 * b, 10 * b], 'suit', M]);
          list.push(['fore' + s, 'arm' + s, [0, -arm, 0], 'down', fore, M ? [12 * b, 12 * b, 14 * b, 14 * b] : [10 * b, 10 * b, 8 * b, 8 * b], M ? 'suit' : 'suit', M]);
          list.push(['hand' + s, 'fore' + s, [0, -fore, 0], 'down', (B ? 13 : 9) * t, [9 * b, 6 * b, 8 * b, 5 * b], M ? 'dark' : B ? 'suit' : 'trim', M]);
          list.push(['leg' + s, 'hips', [x * 10 * b, 0, 0], 'down', legLen, B ? [19 * b, 19 * b, 16 * b, 16 * b] : [15 * b, 15 * b, 12 * b, 12 * b], M ? 'suit' : 'suit', M]);
          list.push(['shin' + s, 'leg' + s, [0, -legLen, 0], 'down', shinLen, M ? [14 * b, 15 * b, 16 * b, 18 * b] : B ? [16 * b, 16 * b, 12 * b, 12 * b] : [12 * b, 12 * b, 9 * b, 9 * b], 'suit', M]);
          list.push(['foot' + s, 'shin' + s, [0, -shinLen, -2], 'fwd', (B ? 20 : 17) * t, [10 * b, 7 * b, 9 * b, 5 * b], B ? 'dark' : M ? 'dark' : 'trim', true]);
          if (M) list.push(['pad' + s, 'arm' + s, [x * 7 * b, 2 * t, 0], 'down', 16 * t, [21 * b, 22 * b, 19 * b, 20 * b], 'trim', true]);
        }
        return list.map(([name, parent, joint, axis, len, size, mat, hard]) => ({ name, parent, joint, axis: AXIS[axis], len, size, mat, hard }));
      }

      // Mirror an L-authored pose onto R (rz and ry flip). Bones given for R explicitly are kept.
      function sym(p) {
        const o = { ...p };
        for (const k in p) if (k.endsWith('L') && !(k.slice(0, -1) + 'R' in p)) { const r = p[k]; o[k.slice(0, -1) + 'R'] = [r[0], -(r[1] || 0), -(r[2] || 0)]; }
        return o;
      }
      const poses = {
        stand: sym({ armL: [0.04, 0, 0.12], foreL: [0.14, 0, 0], legL: [0, 0, 0.04], shinL: [-0.03, 0, 0], footL: [0.03, 0, 0] }),
        ready: { root: [0, -7, 0], hips: [0, 0.35, 0], chest: [0.1, -0.22, 0], head: [0, -0.15, 0], armL: [0.95, 0, 0.32], foreL: [1.65, 0, 0], armR: [0.6, 0, -0.42],
          foreR: [1.9, 0, 0], legL: [0.38, 0, 0.26], shinL: [-0.5, 0, 0], footL: [0.12, 0, 0], legR: [-0.3, 0, -0.22], shinR: [-0.3, 0, 0], footR: [0.4, 0, 0] },
        point: { head: [0, 0.3, 0], armL: [1.55, 0, 0.55], foreL: [0.05, 0, 0], armR: [0.25, 0, -0.3], foreR: [1.3, 0, 0], legL: [0.05, 0, 0.3], shinL: [-0.05, 0, 0],
          legR: [0, 0, -0.32], shinR: [0, 0, 0], footL: [0, 0, 0], footR: [0, 0, 0] },
        henshin: { chest: [0, 0.2, 0], head: [0.1, -0.2, 0], armL: [1.3, 0, -0.55], foreL: [1.45, 0, 0], armR: [2.7, 0, -0.25], foreR: [0.35, 0, 0],
          legL: [0, 0, 0.18], shinL: [0, 0, 0], legR: [0, 0, -0.18], shinR: [0, 0, 0] },
        victory: sym({ chest: [-0.12, 0, 0], head: [-0.25, 0, 0], armL: [0.25, 0, 2.45], foreL: [0.5, 0, 0], legL: [0, 0, 0.2], shinL: [0, 0, 0] }),
        leap: { root: [0, 34, 0], hips: [-0.18, 0, 0], chest: [0.15, 0, 0], legL: [1.25, 0, 0.1], shinL: [-1.7, 0, 0], legR: [-0.45, 0, -0.1], shinR: [-1.25, 0, 0],
          armL: [2.25, 0, 0.42], foreL: [0.4, 0, 0], armR: [-0.65, 0, -0.32], foreR: [0.65, 0, 0], footL: [0.3, 0, 0], footR: [0.6, 0, 0] },
        kneel: { root: [0, -43, 0], chest: [0.22, 0, 0], head: [0.15, 0, 0], legL: [1.5, 0, 0.1], shinL: [-1.5, 0, 0], footL: [0, 0, 0], legR: [-0.05, 0, -0.06],
          shinR: [-1.62, 0, 0], footR: [1.3, 0, 0], armL: [0.75, 0, 0.18], foreL: [0.9, 0, 0], armR: [0.1, 0, -0.2], foreR: [0.3, 0, 0] },
        punch: { root: [0, -6, 0], hips: [0, -0.4, 0], chest: [0.08, -0.35, 0], head: [0, 0.4, 0], armR: [1.55, 0, -0.08], foreR: [0, 0, 0], armL: [0.6, 0, 0.3],
          foreL: [2.05, 0, 0], legL: [0.45, 0, 0.22], shinL: [-0.45, 0, 0], legR: [-0.38, 0, -0.18], shinR: [-0.2, 0, 0], footR: [0.4, 0, 0] },
        roar: sym({ root: [0, -4, 0], chest: [-0.3, 0, 0], head: [-0.45, 0, 0], armL: [0.6, 0, 1.15], foreL: [1.1, -0.4, 0], handL: [0.4, 0, 0],
          legL: [0.12, 0, 0.32], shinL: [-0.25, 0, 0], footL: [0.1, 0, 0] })
      };

      // Blend two poses, u from 0 to 1 (missing bones count as rest).
      function blend(a, b, u) {
        const o = {};
        for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
          const p = a[k] || [0, 0, 0], q = b[k] || [0, 0, 0];
          o[k] = [lerp(p[0] || 0, q[0] || 0, u), lerp(p[1] || 0, q[1] || 0, u), lerp(p[2] || 0, q[2] || 0, u)];
        }
        return o;
      }
      const get = p => typeof p === 'string' ? poses[p] || poses.stand : p;
      // A pose track: keys [[time, pose, hold?], ...] (pose by name or object). Between two keys the pose eases from one
      // to the next over (gap - hold) seconds, then holds; before the first key and after the last it holds.
      function track(keys, t) {
        if (t <= keys[0][0]) return get(keys[0][1]);
        for (let i = 0; i < keys.length - 1; i++) {
          const [t0, p0, hold = 0] = keys[i], [t1, p1] = keys[i + 1];
          if (t < t1) return blend(get(p0), get(p1), rise(t, t0 + hold, t1));
        }
        return get(keys[keys.length - 1][1]);
      }
      // Procedural cycles at phase (cycles per unit; feed it t * steps-per-second): 'run', 'walk', 'idle' (breathing).
      function cycle(kind, ph) {
        const s = sin(ph * tau), c2 = cos(ph * tau), k = kind === 'run' ? 1 : kind === 'walk' ? 0.45 : 0;
        if (!k) return blend(poses.stand, { chest: [0.03 * s, 0, 0], head: [-0.03 * s, 0, 0], root: [0, 1.2 * s, 0] }, 0.5);
        return {
          root: [0, (kind === 'run' ? 7 : 2) * abs(c2), 0], hips: [0.1 * k, 0.12 * s * k, 0], chest: [0.22 * k, -0.2 * s * k, 0],
          legL: [0.95 * s * k, 0, 0.03], shinL: [-(0.4 + 1.1 * max(0, -c2)) * k * 1.1, 0, 0], footL: [0.2 * k, 0, 0],
          legR: [-0.95 * s * k, 0, -0.03], shinR: [-(0.4 + 1.1 * max(0, c2)) * k * 1.1, 0, 0], footR: [0.2 * k, 0, 0],
          armL: [-0.9 * s * k, 0, 0.14], foreL: [1.3 * k + 0.2, 0, 0], armR: [0.9 * s * k, 0, -0.14], foreR: [1.3 * k + 0.2, 0, 0]
        };
      }
      // A little life on a held pose: slow breathing and a drift unique to seed (amount 0 to 1).
      function idle(p, t, seed = 0, amount = 1) {
        const o = { ...get(p) }, s = sin(t * 1.6 + seed), d = (noise(seed + 3) - 0.5) * 0.06;
        const bump = (k, v) => { const r = o[k] || [0, 0, 0]; o[k] = [r[0] + v[0] * amount, r[1] + v[1] * amount, r[2] + v[2] * amount]; };
        bump('chest', [0.025 * s, d * sin(t * 0.7 + seed), 0]); bump('head', [-0.02 * s, 0.05 * sin(t * 0.5 + seed * 2), 0]);
        bump('armL', [0, 0, 0.02 * s]); bump('armR', [0, 0, -0.02 * s]);
        return o;
      }

      // ---- Loose bodies (2026-12-26, for Carranger's street). Opt-in: a key that doesn't call loose() or stride() moves as before. ----
      // How much of a pose from i steps ago each part still shows. Every part hangs on a spring of its own: the hips lead, the
      // chest follows, the head, the forearms and the hands come last, swing a little too far and settle.
      const SPRING = { root: [4.2, 0.8], hips: [4, 0.75], chest: [2.7, 0.56], head: [2.1, 0.46], arm: [2.5, 0.52], fore: [2, 0.44], hand: [1.6, 0.36], leg: [5, 0.85], shin: [5, 0.85], foot: [5, 0.85], body: [3, 0.6], tilt: [3, 0.6] };
      const taps = {};
      function springs(n, dt) {
        const id = n + ':' + dt; if (taps[id]) return taps[id]; const out = taps[id] = {};
        for (const k in SPRING) { const [hz, z] = SPRING[k], w = hz * tau, wd = w * sqrt(1 - z * z), step = t => 1 - Math.exp(-z * w * t) * (cos(wd * t) + z * w / wd * sin(wd * t)), W = Array.from({ length: n }, (_, i) => step((i + 1) * dt) - step(i * dt)), all = W.reduce((a, b) => a + b, 0); out[k] = W.map(v => v / all); }
        return out;
      }
      // Legs that keep the feet where they belong: turns the legs of a pose so that each ankle is at its place with its sole
      // as it was. feet: { L: { at, R }, R: ... } in the figure's own frame, or taken from the pose `from` with grip().
      const grip = J => ({ L: { at: J.footL.local, R: J.footL.W }, R: { at: J.footR.local, R: J.footR.W } });
      const back = M => [M[0], M[3], M[6], M[1], M[4], M[7], M[2], M[5], M[8]];
      function plant(solve1, pose, feet) {
        const J = solve1({}, pose), o = { ...pose }, H = back(J.hips.W);
        for (const s of ['L', 'R']) {
          const f = feet[s], l1 = J['leg' + s].b.len, l2 = J['shin' + s].b.len, e = atan2(2, l2), m = hypot(l2, 2), d = app(H, add(f.at, J['leg' + s].local, -1)), D = clamp(hypot(...d), 12, (l1 + m) * 0.9995);
          const k = -Math.acos(clamp((D * D - l1 * l1 - m * m) / (2 * l1 * m), -1, 1)) - e, v = norm([0, -l1 - l2 * cos(k) + 2 * sin(k), -l2 * sin(k) - 2 * cos(k)]), t = norm(d);
          // the knee keeps the side it was turned to; only the line from hip to ankle is brought into place
          const x0 = app(euler(pose['leg' + s]), [1, 0, 0]), x1 = norm(add(x0, t, -(x0[0] * t[0] + x0[1] * t[1] + x0[2] * t[2]))), z1 = [x1[1] * t[2] - x1[2] * t[1], x1[2] * t[0] - x1[0] * t[2], x1[0] * t[1] - x1[1] * t[0]], w = [0, -v[2], v[1]]; // w = x × v
          const M = mul([x1[0], t[0], z1[0], x1[1], t[1], z1[1], x1[2], t[2], z1[2]], [1, 0, 0, 0, v[1], v[2], 0, w[1], w[2]]); o['leg' + s] = [Math.asin(clamp(-M[5], -1, 1)), atan2(M[2], M[8]), atan2(M[3], M[4])]; o['shin' + s] = [k, 0, 0];
          const W = mul(H, f.R), G = mul(back(mul(euler(o['leg' + s]), rotX(k))), W); o['foot' + s] = [Math.asin(clamp(-G[5], -1, 1)), atan2(G[2], G[8]), atan2(G[3], G[4])];
        }
        return o;
      }
      // Steps that don't slide: the pose after walking d units. step: how far one step reaches; lift, bounce, sway (the weight
      // over the foot that stands), arms, bend (elbows), width; run: both feet leave the ground. Give the pose to loose().
      function stride(d, { step = 58, lift = 9, bounce = 2.4, sway = 3.4, arms = 0.42, bend = 0.3, width = 0, twist = 0.14, run = 0, toe = 1 } = {}) {
        const st = lerp(0.6, 0.36, run), A = st * step, o = {}, ph = d / (2 * step), dip = 90 - sqrt(max(0, 8100 - A * A));
        for (const [s, x, q] of [['L', 1, 0], ['R', -1, 0.5]]) {
          const f = ((ph + q) % 1 + 1) % 1, w = (f - st) / (1 - st), e = w * w * (3 - 2 * w); let z, y = 0, a;
          if (f < st) { const u = f / st; z = lerp(-A, A, u); a = 0.32 * toe * (1 - rise(u, 0, 0.22)) - 0.62 * toe * rise(u, 0.62, 1); if (a < 0) y = -14 * sin(a); }
          else { z = lerp(A, -A, e) + run * 16 * sin(w * PI) * (1 - w); a = lerp(-0.62, 0.32, rise(w, 0.1, 0.9)) * toe - run * 0.5 * sin(w * PI); y = (lift + run * 26 * (1 - w)) * sin(w * PI) + 14 * sin(0.62 * toe) * (1 - rise(w, 0, 0.5)); }
          o['sole' + s] = [x * width, y, z]; o['toe' + s] = [a, 0, 0]; const c1 = cos(f * tau); o['arm' + s] = [-arms * c1, 0, x * 0.13]; o['fore' + s] = [bend + arms * 0.5 * max(0, -c1), 0, 0];
        }
        const c1 = cos(ph * tau), c2 = cos(2 * ph * tau), s1 = sin(ph * tau);
        o.root = [sway * s1, -dip * 0.72 - bounce * c2 + run * 6 * -c2, 0]; o.hips = [0, twist * c1, 0.045 * s1 * sway / 3.4]; o.chest = [0, -twist * 1.7 * c1, -0.07 * s1 * sway / 3.4]; o.head = [0.02 * c2, twist * 0.7 * c1, 0.03 * s1];
        return o;
      }
      const PI = Math.PI;
      // One loose moment: at(t) gives the stiff pose at any time (rig signs: hips, chest and head bend forward with a minus),
      // t is now and since the start of the shot, so nothing swings over a cut. The parts lag and settle, an arm that goes up
      // takes the shoulder and the weight with it, and whoever stands shifts from leg to leg (sway) while the feet stay put.
      // In a pose, body moves the hips and tilt turns them while the feet stay where they are: body [0, -20, 0] bends the knees.
      // sit: a figure on a seat; settle: how much of the shifting comes back as a walk ends (0 to 1); soles set by stride() are kept; ground: the lowest sole comes down to the floor.
      function loose(solve1, at, t, { since = -1e9, seed = 0, sway = 1, sit = false, ground = false, settle = 0, n = 16, dt = 0.05, english = 1 } = {}) {
        const W = springs(n, dt), P = []; for (let i = 0; i < n; i++) { const u = t - i * dt; if (u <= since && i) { P.push(P[i - 1] === P.end ? P.end : P.end = at(since)); } else P.push(at(u)); }
        const o = {}, names = new Set(P.flatMap(p => Object.keys(p)));
        for (const k of names) {
          if (/^(sole|toe)/.test(k)) { if (P[0][k]) o[k] = P[0][k]; continue; } const w = W[k.replace(/[LR]$/, '')] || W.chest; let x = 0, y = 0, z = 0;
          for (let i = 0; i < n; i++) { const r = P[i][k]; if (r) { x += w[i] * (r[0] || 0); y += w[i] * (r[1] || 0); z += w[i] * (r[2] || 0); } } o[k] = [x, y, z];
        }
        for (const s of ['L', 'R']) { let a = 0; for (let i = 0; i < n; i++) a += (W.hand[i] - W.fore[i]) * ((P[i]['arm' + s]?.[0] || 0) + (P[i]['fore' + s]?.[0] || 0)); const h = o['hand' + s] || [0, 0, 0]; o['hand' + s] = [h[0] + clamp(a * 1.3, -0.7, 0.7), h[1], h[2]]; }
        const walk = o.soleL && o.soleR, still = sit || walk; if (walk) sway *= settle; let feet;
        if (walk) { const J = solve1({}, {}); feet = {}; for (const s of ['L', 'R']) { const q = o['sole' + s], a = o['toe' + s] || [0, 0, 0]; feet[s] = { at: [J['leg' + s].local[0] + q[0], 5 + q[1], q[2] - 2], R: euler(a) }; } }
        else if (!sit) { let J = solve1({}, o); if (ground) { const low = min(...['L', 'R'].map(s => min(J['foot' + s].local[1] - 5, J['foot' + s].local[1] + app(J['foot' + s].W, [0, -5, -14])[1]))); o.root = [o.root?.[0] || 0, (o.root?.[1] || 0) - low, o.root?.[2] || 0]; J = solve1({}, o); } feet = grip(J); }
        const bump = (k, x, y, z) => { const r = o[k] || [0, 0, 0]; o[k] = [r[0] + x, r[1] + y, r[2] + z]; };
        for (const [k, to] of [['body', 'root'], ['tilt', 'hips']]) if (o[k]) { bump(to, ...o[k]); delete o[k]; }
        const dA = clamp((o.armR?.[0] || 0) - (o.armL?.[0] || 0), -2.4, 2.4) * english, up = max(0, (o.armR?.[0] || 0) - 1.2) + max(0, (o.armL?.[0] || 0) - 1.2);
        bump('chest', 0.05 * up * english, -0.09 * dA, 0.02 * dA); bump('head', 0, 0.05 * dA, 0); if (!still) bump('root', 1.6 * dA, 0, 0);
        const br = sin(t * 1.5 + seed * 2.3); bump('chest', 0.022 * br, 0.03 * sin(t * 0.61 + seed), 0); bump('head', -0.018 * br, 0.05 * sin(t * 0.47 + seed * 2), 0.025 * sin(t * 0.39 + seed * 3)); bump('armL', 0, 0, 0.022 * br); bump('armR', 0, 0, -0.022 * br);
        if (sway) { const per = 5.2 + 2.6 * noise(seed + 5), q = Math.tanh(2.4 * sin(t * tau / per + seed * 1.9)) * sway, k = sit ? 0.45 : 1; if (!sit) { bump('root', 4.4 * q, -0.9 * abs(q), 0); bump('hips', 0, 0, 0.062 * q); } bump('chest', 0, 0.03 * q * k, -0.09 * q * k); bump('head', 0, 0, 0.045 * q * k); bump('armL', 0, 0, 0.03 * q * k); bump('armR', 0, 0, 0.03 * q * k); }
        return feet ? plant(solve1, o, feet) : o;
      }

      // A projector for a flat theatre stage: a camera f units in front of z = 0, with the ground (y = 0) at screen y
      // ground (theatre units, y down) and x at screen x. Figures at z = 0 and scale 1 are their true size.
      function flat(f = 1400, ground = 300) {
        return { f, near: 6, pos: [0, 0, -f], view: p => [p[0], p[1], p[2] + f], screen: v => [f * v[0] / v[2], ground - f * v[1] / v[2]],
          proj(p) { const v = this.view(p); return v[2] > this.near ? [...this.screen(v), v[2]] : null; } };
      }
      // The yaw that turns a figure at from to face the point to (both [x, y, z]).
      const face = (from, to) => atan2(-(to[0] - from[0]), -(to[2] - from[2]));
      // Places for n figures: kind 'arc' (a bowl opening toward the camera), 'line', or 'v' (a wedge, the middle
      // member in front). spread is the width, depth how far the ends pull back, at the centre [x, y, z]; each place
      // faces look ([x, y, z], default the flat camera) and scale is passed through.
      function formation(n, { kind = 'arc', spread = 900, depth = 260, at = [0, 0, 0], scale = 1, look = [0, 0, -1400] } = {}) {
        const out = [];
        for (let i = 0; i < n; i++) {
          const u = n > 1 ? i / (n - 1) * 2 - 1 : 0;
          const z = kind === 'line' ? 0 : kind === 'v' ? abs(u) * depth : (1 - sqrt(max(0, 1 - u * u))) * depth;
          const p = [at[0] + u * spread / 2, at[1], at[2] + z];
          out.push({ x: p[0], y: p[1], z: p[2], yaw: face(p, look), scale, i });
        }
        return out;
      }

      // Forward kinematics: world start and end, rotation and size for every bone. place: { x, y, z, yaw, scale }.
      function solve(body, place, pose) {
        const P = get(pose), Y = rotY(place.yaw || 0), s = place.scale || 1, origin = [place.x || 0, place.y || 0, place.z || 0];
        const toWorld = v => add(origin, app(Y, v), s), out = {}, root = P.root || [0, 0, 0];
        for (const b of body) {
          const parent = b.parent ? out[b.parent] : null, R = euler(P[b.name]);
          const W = parent ? mul(parent.W, R) : R;
          const start = parent ? add(parent.local, app(parent.W, b.joint)) : add(b.joint, root);
          const end = add(start, app(W, b.axis), b.len);
          out[b.name] = { b, W, local: start, a: toWorld(start), z: toWorld(end), WY: mul(Y, W), s };
        }
        return out;
      }

      // Draw one bone. Rounded limbs are a tapered capsule shaded across its width toward the light; hard bones are
      // boxes shaded per face. Parts with an end behind the near plane are skipped (the camera-clip guard).
      function drawPart(c, P, j, look, info) {
        const { b, a: wa, z: wb, WY, s } = j;
        const va = P.view(wa), vb = P.view(wb);
        if (va[2] <= P.near * 2 || vb[2] <= P.near * 2) return null;
        const A = P.screen(va), Bp = P.screen(vb), mid = (va[2] + vb[2]) / 2, unit = P.f * s / mid;
        if (!isFinite(A[0] + A[1] + Bp[0] + Bp[1]) || unit > 400) return null;
        let col = look[b.mat] || look.suit;
        const back = info.root - mid;
        if (back < 0) col = mix(col, deep(col, 0.6), clamp(-back / (60 * s), 0, 0.35));
        if (look.haze) col = mix(col, look.haze[0], clamp((mid - look.haze[1]) / (look.haze[2] - look.haze[1]), 0, look.haze[3] ?? 0.75));
        const dx = Bp[0] - A[0], dy = Bp[1] - A[1], L = hypot(dx, dy) || 1e-6, n = [-dy / L, dx / L];
        const lit = n[0] * info.ls[0] + n[1] * info.ls[1] >= 0 ? 1 : -1;
        const part = { name: b.name, a: A, b: Bp, n, lit, unit, depth: mid, col, faces: null, W: WY, look };
        if (b.hard) {
          const [w0, d0, w1, d1] = b.size, X = app(WY, [1, 0, 0]), Z = app(WY, b.axis[2] ? [0, 1, 0] : [0, 0, 1]);
          const cs = [];
          for (const [p, w, d] of [[wa, w0, d0], [wb, w1, d1]]) for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) cs.push(add(add(p, X, sx * w * s / 2), Z, sz * d * s / 2));
          const V = cs.map(P.view);
          const centre = V.reduce((m, v) => add(m, v, 1 / 8), [0, 0, 0]), wcentre = cs.reduce((m, v) => add(m, v, 1 / 8), [0, 0, 0]);
          const F = { front: [0, 1, 5, 4], back: [3, 2, 6, 7], left: [1, 2, 6, 5], right: [3, 0, 4, 7], start: [0, 3, 2, 1], end: [4, 5, 6, 7] };
          part.faces = {};
          const order = [];
          for (const k in F) {
            const idx = F[k], fc = idx.reduce((m, i) => add(m, V[i], 0.25), [0, 0, 0]), out = add(fc, centre, -1);
            if (out[0] * fc[0] + out[1] * fc[1] + out[2] * fc[2] >= 0) continue;
            const wfc = idx.reduce((m, i) => add(m, cs[i], 0.25), [0, 0, 0]), nw = norm(add(wfc, wcentre, -1));
            const q = idx.map(i => P.screen(V[i])), lam = nw[0] * info.L[0] + nw[1] * info.L[1] + nw[2] * info.L[2];
            order.push({ k, q, k2: 0.62 + 0.55 * max(0, lam) + 0.12 * nw[1] });
          }
          for (const f of order) {
            const ar = abs(space.area(f.q)), fill = shadeTo(col, f.k2);
            poly(c, f.q, info.lod || ar < 160 ? fill : space.vfade(c, f.q, deep(fill, 0.25), fill, light(fill, 0.22)), info.lod ? null : rgba(deep(col, 0.7), 0.75), max(0.5, unit * 0.5));
            if (!info.lod && f.k2 > 1.05 && ar > 60) line(c, [f.q[3], f.q[2]], rgba(white, 0.35 * (f.k2 - 1)), max(0.6, unit * 0.7));
            part.faces[f.k] = f.q;
          }
        } else {
          const [w0, d0, w1, d1] = b.size, X = app(WY, [1, 0, 0]), Z = app(WY, [0, 0, 1]);
          const pv = v => { const p = P.view(add(wa, v, 10)); return [p[0] - va[0], -(p[1] - va[1])]; };
          const ex = pv(X), ez = pv(Z), lx = hypot(...ex) / 10 || 1, lz = hypot(...ez) / 10 || 1;
          const wx = abs(ex[0] * n[0] + ex[1] * n[1]) / 10 / lx, wz = abs(ez[0] * n[0] + ez[1] * n[1]) / 10 / lz;
          const width = (w, d) => 0.5 * hypot(w * wx, d * wz) * s * P.f;
          const r0 = max(0.4, width(w0, d0) / va[2]), r1 = max(0.4, width(w1, d1) / vb[2]), rm = max(r0, r1);
          part.r = rm;
          const g = info.lod ? col : fade(c, (A[0] + Bp[0]) / 2 + n[0] * lit * rm, (A[1] + Bp[1]) / 2 + n[1] * lit * rm, (A[0] + Bp[0]) / 2 - n[0] * lit * rm, (A[1] + Bp[1]) / 2 - n[1] * lit * rm,
            light(col, 0.42), col, deep(col, 0.52));
          const ang = atan2(dy, dx);
          c.beginPath();
          if (b.name === 'head') c.arc((A[0] + Bp[0]) / 2, (A[1] + Bp[1]) / 2, max(rm, L / 2), 0, tau);
          else {
            c.moveTo(A[0] + n[0] * r0, A[1] + n[1] * r0); c.lineTo(Bp[0] + n[0] * r1, Bp[1] + n[1] * r1);
            c.arc(Bp[0], Bp[1], r1, ang + Math.PI / 2, ang - Math.PI / 2, true);
            c.lineTo(A[0] - n[0] * r0, A[1] - n[1] * r0);
            c.arc(A[0], A[1], r0, ang - Math.PI / 2, ang + Math.PI / 2, true);
          }
          c.fillStyle = g; c.fill();
          if (!info.lod) {
            c.lineWidth = max(0.5, unit * 0.45); c.strokeStyle = rgba(deep(col, 0.75), 0.6); c.stroke();
            if (b.name !== 'head') line(c, [[A[0] + n[0] * lit * r0 * 0.78, A[1] + n[1] * lit * r0 * 0.78], [Bp[0] + n[0] * lit * r1 * 0.78, Bp[1] + n[1] * lit * r1 * 0.78]], rgba(white, 0.42), max(0.6, rm * 0.16));
          }
          if (b.name === 'head') part.r = max(rm, L / 2);
        }
        return part;
      }
      const shadeTo = (col, k) => k > 1 ? light(col, min(0.6, k - 1)) : deep(col, min(0.8, 1 - k));
      // The forward direction of a part on screen (where its -z points), from its rotation.
      // dir is the screen offset of a point k units (in figure units) in front of the part's start: foreshortened, so
      // it shrinks to nothing when the part faces the camera head on.
      function forward(P, j, k = 13) {
        const f = app(j.WY, [0, 0, -1]), v0 = P.view(j.a), v1 = P.view(add(j.a, f, k * j.s)), p0 = P.screen(v0), p1 = P.screen(v1);
        return { towards: v1[2] < v0[2], dir: [p1[0] - p0[0], p1[1] - p0[1]] };
      }

      // Built-in trim per body: visor, belt, chest V and emblem on rangers; visor, eyes, crest and emblem on mechas;
      // horns, eyes, spikes, claws and hide spots on brutes.
      function decorate(c, P, kind, part, j, look, t) {
        const { unit, a: A, b: Bp, n } = part;
        if (part.name === 'head') {
          const cx = (A[0] + Bp[0]) / 2, cy = (A[1] + Bp[1]) / 2, fw = forward(P, j), up = norm([Bp[0] - A[0], Bp[1] - A[1], 0]), r = part.r || 10 * unit;
          if (kind === 'ranger') {
            if (fw.towards) {
              const ox = cx + fw.dir[0] * 0.5, oy = cy + fw.dir[1] * 0.5, ang = atan2(up[1], up[0]) + Math.PI / 2;
              pose(c, ox, oy, 1, ang);
              c.beginPath(); c.ellipse(0, -r * 0.05, r * 0.62, r * 0.24, 0, 0, tau);
              c.fillStyle = fade(c, 0, -r * 0.3, 0, r * 0.2, light(look.visor, 0.25), look.visor, deep(look.visor, 0.5)); c.fill();
              c.beginPath(); c.ellipse(-r * 0.18, -r * 0.12, r * 0.22, r * 0.05, -0.15, 0, tau); c.fillStyle = rgba(white, 0.4); c.fill();
              c.restore();
            }
            line(c, [[cx + up[0] * r * 0.95, cy + up[1] * r * 0.95], [cx + up[0] * r * 0.2 + fw.dir[0] * 0.5, cy + up[1] * r * 0.2 + fw.dir[1] * 0.5]], rgba(white, 0.3), max(0.6, r * 0.1));
          } else if (kind === 'brute') {
            for (const sd of [-1, 1]) {
              const bx = cx + n[0] * sd * r * 0.55 + up[0] * r * 0.55, by = cy + n[1] * sd * r * 0.55 + up[1] * r * 0.55;
              const tip = [bx + n[0] * sd * r * 1.05 + up[0] * r * 1.35, by + n[1] * sd * r * 1.05 + up[1] * r * 1.35], kk = [bx + n[0] * sd * r * 1.2 + up[0] * r * 0.2, by + n[1] * sd * r * 1.2 + up[1] * r * 0.2];
              const pts = [];
              for (let i = 0; i <= 8; i++) pts.push(curve([bx, by], kk, tip, i / 8));
              const left = pts.map((p, i) => [p[0] + up[0] * r * 0.22 * (1 - i / 8), p[1] + up[1] * r * 0.22 * (1 - i / 8)]);
              const right = pts.map((p, i) => [p[0] - up[0] * r * 0.22 * (1 - i / 8), p[1] - up[1] * r * 0.22 * (1 - i / 8)]).reverse();
              poly(c, left.concat(right), fade(c, bx, by, ...tip, look.horn, light(look.horn, 0.3), white), rgba(deep(look.horn, 0.6), 0.8), max(0.5, unit * 0.5));
            }
            if (fw.towards) for (const sd of [-1, 1]) {
              const ex = cx + fw.dir[0] * 0.55 + n[0] * sd * r * 0.32, ey = cy + fw.dir[1] * 0.55 + n[1] * sd * r * 0.32;
              glow(c, ex, ey, r * 0.9, look.eye, 0.55);
              pose(c, ex, ey, 1, atan2(n[1], n[0]) + sd * 0.35); c.beginPath(); c.ellipse(0, 0, r * 0.2, r * 0.07, 0, 0, tau); c.fillStyle = light(look.eye, 0.5); c.fill(); c.restore();
            }
          }
          return;
        }
        if (part.faces) {
          const fq = part.faces.front;
          if (part.name === 'chest' && fq) {
            const at = (u, v) => mix2(mix2(fq[3], fq[2], u), mix2(fq[0], fq[1], u), v);
            if (kind === 'ranger') {
              poly(c, [at(0.02, 0.05), at(0.5, 0.55), at(0.98, 0.05), at(0.98, 0.22), at(0.5, 0.72), at(0.02, 0.22)], rgba(look.trim, 0.92), rgba(deep(look.trim, 0.5), 0.6), max(0.5, unit * 0.4));
              const e = at(0.5, 0.82); disc(c, e[0], e[1], max(1, unit * 3.2), look.accent); disc(c, e[0] - unit, e[1] - unit, max(0.5, unit * 1.1), rgba(white, 0.55));
            } else if (kind === 'mecha') {
              const e = at(0.5, 0.42), r = max(1.5, unit * 8);
              poly(c, [[e[0], e[1] - r], [e[0] + r, e[1]], [e[0], e[1] + r], [e[0] - r, e[1]]], fade(c, e[0], e[1] - r, e[0], e[1] + r, light(look.accent, 0.4), look.accent, deep(look.accent, 0.4)), rgba(white, 0.5), max(0.5, unit * 0.6));
              for (const u of [0.15, 0.85]) for (const v of [0.68, 0.78, 0.88]) line(c, [at(u - 0.08, v), at(u + 0.08, v)], rgba(deep(look.suit, 0.7), 0.85), max(0.6, unit * 1.1));
              glow(c, e[0], e[1], r * 3, look.accent, 0.3);
            }
          }
          if (part.name === 'hips' && fq && kind === 'ranger') {
            const at = (u, v) => mix2(mix2(fq[3], fq[2], u), mix2(fq[0], fq[1], u), v);
            poly(c, [at(0, 0.0), at(1, 0.0), at(1, 0.38), at(0, 0.38)], look.dark);
            const e = at(0.5, 0.19); disc(c, e[0], e[1], max(1, unit * 4), fade(c, e[0], e[1] - unit * 4, e[0], e[1] + unit * 4, '#fff4c4', '#e0b445', '#8a6416'));
          }
          if (kind === 'mecha' && fq) {
            const at = (u, v) => mix2(mix2(fq[3], fq[2], u), mix2(fq[0], fq[1], u), v), ink = rgba(deep(look.suit, 0.7), 0.8), w = max(0.6, unit);
            if (part.name.startsWith('shin')) {
              poly(c, [at(0.12, 0.02), at(0.88, 0.02), at(0.78, 0.24), at(0.22, 0.24)], fade(c, ...at(0.5, 0.02), ...at(0.5, 0.24), light(look.trim, 0.3), look.trim, deep(look.trim, 0.35)));
              line(c, [at(0.5, 0.34), at(0.5, 0.92)], ink, w);
            }
            if (part.name.startsWith('leg')) line(c, [at(0.3, 0.15), at(0.3, 0.85)], ink, w);
            if (part.name.startsWith('fore')) poly(c, [at(0, 0.78), at(1, 0.78), at(1, 0.9), at(0, 0.9)], look.trim);
          }
        }
        if (kind === 'brute') {
          if (part.name === 'chest') {
            const r = part.r || 20 * unit, mx = (A[0] + Bp[0]) / 2, my = (A[1] + Bp[1]) / 2;
            for (let i = 0; i < 9; i++) {
              const u = noise(i + 40), v = noise(i + 41) - 0.5;
              const p = [lerp(A[0], Bp[0], u) + n[0] * v * r * 1.4, lerp(A[1], Bp[1], u) + n[1] * v * r * 1.4];
              disc(c, p[0], p[1], r * (0.08 + 0.1 * noise(i + 42)), rgba(deep(part.col, 0.5), 0.5));
            }
            for (let i = 0; i < 5; i++) {
              const u = 0.35 + i * 0.15, sd = -part.lit, base = [lerp(A[0], Bp[0], u) + n[0] * sd * r * 0.9, lerp(A[1], Bp[1], u) + n[1] * sd * r * 0.9];
              const tip = [base[0] + n[0] * sd * r * 0.55, base[1] + n[1] * sd * r * 0.55], dd = [(Bp[0] - A[0]) * 0.05, (Bp[1] - A[1]) * 0.05];
              poly(c, [[base[0] - dd[0], base[1] - dd[1]], tip, [base[0] + dd[0], base[1] + dd[1]]], fade(c, ...base, ...tip, deep(look.horn, 0.3), look.horn, white));
            }
            glow(c, mx, my, r * 0.9, look.accent, 0.12);
          }
          if (part.name.startsWith('hand')) {
            const d = norm([Bp[0] - A[0], Bp[1] - A[1], 0]), r = part.r || 5 * unit;
            for (const k of [-1, 0, 1]) {
              const base = [Bp[0] + n[0] * k * r * 0.7, Bp[1] + n[1] * k * r * 0.7], tip = [base[0] + d[0] * r * 1.8 + n[0] * k * r * 0.4, base[1] + d[1] * r * 1.8 + n[1] * k * r * 0.4];
              poly(c, [[base[0] - n[0] * r * 0.25, base[1] - n[1] * r * 0.25], tip, [base[0] + n[0] * r * 0.25, base[1] + n[1] * r * 0.25]], fade(c, ...base, ...tip, look.horn, light(look.horn, 0.4), white));
            }
          }
        }
      }
      // The mecha's head is a box: a visor across its front face with two eyes, and a V crest above.
      function mechaHead(c, P, part, j, look) {
        const fq = part.faces && part.faces.front, u = part.unit;
        const up = norm([part.b[0] - part.a[0], part.b[1] - part.a[1], 0]), n = part.n;
        const top = [part.b[0], part.b[1]], w = 16 * u;
        poly(c, [[top[0] - up[0] * 2 * u, top[1] - up[1] * 2 * u], [top[0] + n[0] * w + up[0] * w * 0.9, top[1] + n[1] * w + up[1] * w * 0.9], [top[0] + up[0] * 5 * u, top[1] + up[1] * 5 * u],
          [top[0] - n[0] * w + up[0] * w * 0.9, top[1] - n[1] * w + up[1] * w * 0.9]], fade(c, top[0], top[1], top[0] + up[0] * w, top[1] + up[1] * w, deep(look.trim, 0.3), look.trim, light(look.trim, 0.5)), rgba(deep(look.trim, 0.6), 0.8), max(0.5, u * 0.5));
        if (!fq) return;
        const at = (a, b) => mix2(mix2(fq[3], fq[2], a), mix2(fq[0], fq[1], a), b);
        poly(c, [at(0.08, 0.3), at(0.92, 0.3), at(0.86, 0.55), at(0.14, 0.55)], fade(c, ...at(0.5, 0.3), ...at(0.5, 0.55), light(look.visor, 0.3), look.visor, deep(look.visor, 0.5)));
        for (const e of [at(0.3, 0.43), at(0.7, 0.43)]) { glow(c, e[0], e[1], 12 * u, look.eye, 0.7); disc(c, e[0], e[1], max(0.8, 2.4 * u), light(look.eye, 0.6)); }
        poly(c, [at(0.4, 0.7), at(0.6, 0.7), at(0.56, 0.95), at(0.44, 0.95)], look.trim);
      }

      const LOOKS = {
        ranger: { suit: '#d23a2e', trim: '#f4f1ea', dark: '#1c1d24', accent: '#f2c230', visor: '#121828' },
        mecha: { suit: '#e8e3d8', trim: '#d23a2e', dark: '#3a3f4c', accent: '#3a8fe0', visor: '#151b2a', eye: '#7ff4ff' },
        brute: { suit: '#5b3d7a', trim: '#e0d6c2', dark: '#2a1f33', accent: '#b23aff', horn: '#ead9b0', eye: '#ffd23a' }
      };
      // figure(kind, { look, tall, build }) returns { kind, body, look, solve(place, pose), draw(c, P, place, pose, t) }.
      // look overrides LOOKS[kind]: suit, trim, dark, accent, visor, eye, horn, light ([x, y, z] towards the light) and
      // haze ([colour, from, to, most]: fade toward colour with distance). draw returns { depth, joints } with each
      // joint's screen point (head, handL, footR…) for beams, glows and props, or null when the figure is off camera.
      function figure(kind = 'ranger', opts = {}) {
        const body = bones(kind, opts.tall, opts.build), look = { ...LOOKS[kind] || LOOKS.ranger, ...opts.look || {} };
        if (!look.eye) look.eye = look.accent;
        if (!look.horn) look.horn = look.trim;
        let told = false;
        function draw(c, P, place, pose, t = 0, more = {}) {
          const lk = more.look ? { ...look, ...more.look } : look;
          const J = solve(body, place, pose), rootV = P.view(J.chest.a);
          if (rootV[2] <= P.near * 2) return null;
          const L = norm(lk.light || [-0.5, 0.8, -0.4]), ls = norm([L[0], -L[1], 0]);
          const scaleOnScreen = P.f * (place.scale || 1) * 185 / rootV[2];
          const info = { L, ls, root: rootV[2], lod: scaleOnScreen < 34 };
          const list = body.map(b => ({ b, j: J[b.name], d: hypot(...P.view(add(J[b.name].a, J[b.name].z, 1).map(v => v / 2))) }));
          list.sort((p, q) => q.d - p.d);
          const joints = {};
          for (const { b, j } of list) {
            c.save();
            try {
              const part = drawPart(c, P, j, lk, info);
              if (part) {
                joints[b.name] = part.b; joints[b.name + 'Start'] = part.a;
                if (!info.lod) {
                  if (kind === 'mecha' && b.name === 'head') mechaHead(c, P, part, j, lk); else decorate(c, P, kind, part, j, lk, t);
                  if (lk.decorate) lk.decorate(c, part, t);
                }
              }
            } catch (e) { if (!told) { told = true; root.console?.warn?.('rig: skipped a part', b.name, e); } } // skip the part, never the frame
            c.restore();
          }
          return { depth: rootV[2], joints };
        }
        return { kind, body, look, solve: (place, pose) => solve(body, place, pose), draw };
      }
      // Distance of a placed figure from the camera, for paint() ordering in a space scene.
      const depthOf = (P, place) => { const v = P.view([place.x || 0, (place.y || 0) + 100 * (place.scale || 1), place.z || 0]); return v[2] > -400 ? hypot(...v) : 1e5; };

      return { figure, poses, sym, blend, track, cycle, idle, loose, stride, plant, grip, flat, face, formation, depthOf, solve: (body, place, pose) => solve(body, place, pose), bones };
    })();

    // ---- soft: calm light (2026-12-19; see DESIGN.md, "Soft light"). Bloom, glowing edges, light shafts, pools and
    // slow build-ups. There is no flash here on purpose (Axel: rapid full-screen flashes are "not great for my eyes"):
    // wash() caps its alpha, breathe() won't pulse faster than once every 2.5 s, and calm() slews any light value so
    // it can't jump. ----
    const soft = (() => {
      const { sin, cos, max, min, PI } = Math;
      const additive = (c, f) => { c.save(); c.globalCompositeOperation = 'lighter'; try { f(); } finally { c.restore(); } };
      // A light that blooms: a wide halo, a body and a white-hot core, all from glow()'s cached sprite.
      function bloom(c, x, y, r, col, a = 1) {
        if (r <= 0 || a <= 0) return;
        additive(c, () => { glow(c, x, y, r * 2.6, col, 0.28 * a); glow(c, x, y, r, col, 0.6 * a); glow(c, x, y, r * 0.32, white, 0.75 * a); });
      }
      // A soft glow round a shape's edge: shape is a Path2D, an array of points (closed), or a function that builds
      // the path on c. Five widening, fading strokes, then a crisp core line; width is the outer reach in stage units.
      function aura(c, shape, col, a = 1, width = 14, core = true) {
        if (a <= 0) return;
        const build = () => {
          if (typeof shape === 'function') { c.beginPath(); shape(c); return null; }
          if (Array.isArray(shape)) { c.beginPath(); shape.forEach(p => c.lineTo(...p)); c.closePath(); return null; }
          return shape;
        };
        additive(c, () => {
          for (let i = 4; i >= 0; i--) {
            const p = build(); c.lineWidth = width * (0.25 + i * 0.4); c.strokeStyle = rgba(col, a * 0.16 / (1 + i * 0.6));
            p ? c.stroke(p) : c.stroke();
          }
          if (core) { const p = build(); c.lineWidth = max(1, width * 0.12); c.strokeStyle = rgba(light(col, 0.5), a * 0.85); p ? c.stroke(p) : c.stroke(); }
        });
      }
      // Light shafts from a source at (x, y): o = { angle (centre direction, radians, 0 = right, PI/2 = down), spread
      // (radians), length, n (shafts), width (at the far end), col, a, t (seconds), seed, motes (dust count) }. Each shaft
      // drifts and breathes slowly on its own (periods of 7 s or more), so the light moves without ever pulsing.
      function shafts(c, x, y, o = {}) {
        const { angle = PI / 2, spread = 0.9, length = 900, n = 7, width = 120, col = '#fff1c8', a = 0.5, t = 0, seed = 0, motes = 60 } = o;
        if (a <= 0) return;
        additive(c, () => {
          for (let i = 0; i < n; i++) {
            const an = angle + (noise(i + seed) - 0.5) * spread + 0.04 * sin(t * 0.13 + i * 1.7 + seed);
            const len = length * (0.7 + 0.45 * noise(i + seed + 1)), w = width * (0.45 + 0.9 * noise(i + seed + 2));
            const k = a * (0.35 + 0.65 * noise(i + seed + 3)) * (0.75 + 0.25 * sin(t * tau / (7 + 6 * noise(i + seed + 4)) + i));
            const ex = x + cos(an) * len, ey = y + sin(an) * len, nx = -sin(an), ny = cos(an), w0 = w * 0.08;
            c.beginPath();
            c.moveTo(x + nx * w0, y + ny * w0); c.lineTo(ex + nx * w / 2, ey + ny * w / 2); c.lineTo(ex - nx * w / 2, ey - ny * w / 2); c.lineTo(x - nx * w0, y - ny * w0); c.closePath();
            c.fillStyle = fade(c, x, y, ex, ey, rgba(col, 0.55 * k), rgba(col, 0.22 * k), rgba(col, 0)); c.fill();
          }
          for (let i = 0; i < motes; i++) {
            const an = angle + (noise(i + seed + 50) - 0.5) * spread * 0.9, d = length * frac(noise(i + seed + 51) + t * 0.012 * (0.5 + noise(i + seed + 52)));
            const px = x + cos(an) * d + 14 * sin(t * 0.4 + i), py = y + sin(an) * d + 10 * cos(t * 0.31 + i * 2), tw = 0.5 + 0.5 * sin(t * (0.6 + noise(i + seed + 53)) + i);
            disc(c, px, py, 1 + 2.2 * noise(i + seed + 54), rgba(col, a * 0.7 * tw * (1 - d / length)));
          }
        });
      }
      // A pool of light on the ground: an ellipse of radii rx by ry, soft at its edge.
      function pool(c, x, y, rx, ry, col, a = 0.6) {
        if (a <= 0 || rx <= 0 || ry <= 0) return;
        additive(c, () => { pose(c, x, y); c.scale(1, ry / rx); glow(c, 0, 0, rx, col, a); glow(c, 0, 0, rx * 0.45, white, a * 0.25); c.restore(); });
      }
      // A tint over the whole stage (X, Y the half sizes), its alpha capped at 0.35 so it can never white out the frame.
      // Feed a changing alpha through calm() so it can't jump either.
      function wash(c, X, Y, col, a) {
        const k = clamp(a, 0, 0.35);
        if (k <= 0) return;
        c.save(); c.fillStyle = rgba(col, k); c.fillRect(-X, -Y, 2 * X, 2 * Y); c.restore();
      }
      // A softer ease for light (smootherstep): rises from a to b with no sudden start or end.
      const lightUp = (t, a, b) => { const u = phase(t, a, b); return u * u * u * (u * (u * 6 - 15) + 10); };
      // Light that comes up over a to b, holds, and dies away over c to d.
      const swell = (t, a, b, c, d) => lightUp(t, a, b) * (1 - lightUp(t, c, d));
      // A slow breathing multiplier between 1 - depth and 1. period is at least 2.5 s and depth at most 0.4.
      const breathe = (t, period = 4, depth = 0.25) => 1 - clamp(depth, 0, 0.4) * (0.5 - 0.5 * cos(t * tau / max(2.5, period)));
      // A slew limiter: const lim = calm(rate); lim(value, t) follows value but moves at most rate per second
      // (default 0.8, so a full swing takes over a second). Use one per light, per act.
      function calm(rate = 0.8) {
        let v = null, last = null;
        return (target, t) => {
          if (v === null || last === null || t < last) { v = target; last = t; return v; }
          const step = rate * min(0.25, t - last);
          v += clamp(target - v, -step, step); last = t;
          return v;
        };
      }
      return { bloom, aura, shafts, pool, wash, lightUp, swell, breathe, calm };
    })();

    // A ceramic rescue dog with sprung hocks and a hinged grabber in its jaw.
    // Foot coordinates are relative to the floor. The contacts returned here
    // drive the free end of the cable and the final spark at the antenna.
    function caretaker(vector) {
      const spin = (a,x=0,y=0) => ' rotate('+a+' '+x+' '+y+')';
      const set = (node,s) => node.setAttribute('transform',s);
      const gold='#ffce72', white='#f8ffff', aqua='#8fe2e0';
      const dog=vector(), group=p=>svgEl('g',{},p);
      const shell='#dce7df', alloy='#425673', graphite='#102337', trim='#e38535';
      const shape=(p,d,fill=shell,stroke=graphite,width=2)=>
        svgEl('path',{d,fill,stroke,'stroke-width':width,'stroke-linejoin':'round'},p);
      const pin=(p,x,y,r,fill)=>svgEl('circle',{cx:x,cy:y,r,fill},p);
      function joint(p,x,y,r) {
        pin(p,x,y,r,graphite); pin(p,x,y,r*0.73,alloy);
        pin(p,x,y,r*0.42,trim); pin(p,x-1,y-1,r*0.18,white);
      }
      const body=group(dog), tail=group(body);
      shape(tail,'M-43 -66 Q-84 -58 -91 -98 L-81 -101 Q-76 -74 -42 -80Z',trim);
      shape(tail,'M-87 -85 Q-99 -96 -88 -113 L-77 -102 -78 -91Z');
      const legs=[];
      function leg(front,far) {
        const thigh=group(dog), shin=group(thigh), paw=group(shin);
        const enamel=far?'#748398':shell;
        shape(thigh,'M-12 -4 Q0 -18 12 -4 L7 31 -7 31Z',enamel);
        shape(thigh,'M-7 2H7L3 20H-4Z',alloy);
        shape(shin,'M-7 29 L-5 58 H6 L7 29Z',graphite);
        shape(shin,'M-9 40 H9 L7 61 H-7Z',enamel);
        shape(paw,'M-8 55 L9 55 18 63 16 68 H-10Z',enamel);
        shape(paw,'M-10 64 H17 V69 H-10Z',graphite);
        joint(shin,0,30,8); joint(thigh,0,0,11);
        legs.push({front,far,thigh,shin,paw});
      }
      leg(true,true); leg(false,true);
      shape(body,'M-56 -78 Q-44 -102 -5 -87 L38 -95 54 -73 35 -48 -33 -47 -57 -62Z',alloy);
      shape(body,'M-57 -74 L-43 -94 -4 -92 20 -99 38 -82 25 -63 -36 -60Z');
      shape(body,'M-35 -84 H15 L9 -68 H-30Z',graphite);
      for(let i=0;i<5;i++) shape(body,'M'+(-29+i*8)+' -80 l-2 9 h5 l2 -9Z',i<3?aqua:trim,'none');
      shape(body,'M13 -89 L31 -112 56 -99 43 -67Z',graphite);
      shape(body,'M18 -98 L25 -108 53 -88 48 -77Z',trim);
      leg(false,false); leg(true,false);
      const head=group(body), ear=group(head), jaw=group(head), mast=group(head);
      shape(head,'M64 -119 L76 -148 87 -140 83 -113Z',alloy);
      shape(mast,'M38 -113 L23 -151', 'none',shell,3);
      pin(mast,23,-151,5,gold);
      shape(jaw,'M68 -88 L108 -87 101 -75 71 -76Z',trim);
      shape(head,'M27 -100 L33 -124 55 -135 80 -128 94 -110 87 -86 61 -80 39 -87Z');
      shape(head,'M46 -113 Q69 -128 89 -116 L97 -101 80 -92 54 -96Z',graphite);
      const eyes=group(head);
      for(const x of [63,83]) {
        pin(eyes,x,-106,6,'#16758b'); pin(eyes,x,-106,4,aqua); pin(eyes,x+1,-108,1.8,white);
      }
      shape(head,'M66 -96 L104 -99 111 -88 97 -82 75 -85Z');
      shape(head,'M96 -100 L112 -101 114 -92 102 -89Z',graphite);
      shape(ear,'M40 -110 L17 -134 10 -123 21 -86 34 -91Z',trim);
      shape(ear,'M30 -111 L17 -124 23 -98Z',graphite);
      joint(head,38,-105,12);
      return (x,y,size,t,{run=0,sit=0,sleep=0,look=0,bite=0,wag=0,alpha=1,shake=0}={})=>{
        const a=t*10, z=size/220;
        const bob=run*4*Math.sin(2*a)+shake*3*Math.cos(t*38)+sleep*31+sit*9;
        const tilt=look+shake*12*Math.sin(t*31);
        set(dog,shift(x,y)+' scale('+z+')');
        dog.setAttribute('opacity',clamp(alpha,0,1));
        set(body,shift(0,bob)+spin(-sit*18,31,-70));
        set(head,spin(tilt,44,-91));
        set(jaw,spin(bite*19,73,-85));
        set(ear,spin(12*Math.cos(t*3)-sleep*64+run*17*Math.sin(a),35,-104));
        set(mast,spin(7*Math.sin(t*3.5),38,-113));
        set(tail,spin(-sleep*33+Math.sin(t*(4+wag*9))*(5+wag*36),-47,-69));
        set(eyes,'translate(0 -106) scale(1 '+(0.18+0.82*Math.min(1,Math.abs(Math.cos(t*1.21))*14))+') translate(0 106)');
        eyes.setAttribute('opacity',1-sleep);
        for(const {front,far,thigh,shin,paw} of legs) {
          const q=a+(front?0:Math.PI)+(far?Math.PI:0);
          const fold=sleep*50+sit*(front?18:55);
          const bend=run*31*Math.cos(q)+fold*(front?1:-1);
          const hip=run*38*Math.sin(q)+bend;
          const knee=-1.86*bend;
          set(thigh,shift((front?32:-37)+(far?9:0),-68+bob+(front?0:sit*18))+spin(hip));
          set(shin,spin(knee,0,30));
          set(paw,spin(-hip-knee,0,59));
        }
        const rotate=(p,a,x,y)=>polar(x,y,Math.atan2(p[1]-y,p[0]-x)+a*tau/360,Math.hypot(p[0]-x,p[1]-y));
        const world=p=>{
          const q=rotate(rotate(p,tilt,44,-91),-sit*18,31,-70);
          return [x+q[0]*z,y+(q[1]+bob)*z];
        };
        return {jaw:world([106,-84]), antenna:world(rotate([23,-151],7*Math.sin(t*3.5),38,-113))};
      };
    }

    return { caretaker, tau, phase, ease, rise, gate, noise, mix: mix2, shift, polar, stageLayers, line, poly, disc, fade, glow,
      theatre, lightSet, cover, pose, box, ring, label, path, frac, rgba, light, deep, curve, ramp, cloud, bolt, streaks, puffs, ribbon,
      vortex, tunnel, space, rig, soft };
  })();

  root.SentaiKeyTurnKit = { themes, load, preload, ownFile, svgEl, clamp, lerp, wait, randomId, qPt, mix, bayBox, pageLayer, canvas };
})(typeof window !== 'undefined' ? window : globalThis);
