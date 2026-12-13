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
    'turboranger', 'fiveman', 'jetman', 'zyuranger', 'dairanger', 'kakuranger', 'ohranger', 'carranger', 'megaranger', 'gingaman'];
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

  root.SentaiKeyTurnKit = { themes, load, preload, svgEl, clamp, lerp, wait, randomId, qPt, mix, bayBox, pageLayer };
})(typeof window !== 'undefined' ? window : globalThis);
