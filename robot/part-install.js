// The part flight of the season-complete moment (docs/DESIGN.md, "Part install").
// The workpiece on the workbench is a copy of the robot's own part layer, so the piece on the bench is the
// piece that lands. The real part stays hidden until the copy lands exactly on top of it.
//
//   const job = SentaiInstall.create({ stage, robot, part, bench, accent, flight, rack });
//   rack (optional): the element the key goes home to, handed to flight.land for landings that reach it.
//   flight (optional, a season theme): { cue(ctx), trail(ctx) -> stop(), land(ctx) }. cue runs before the
//   part lifts, with the landing ctx below plus { screen, stage, start, slot }, and the lift waits for it. wake: false
//   leaves out the enamel wake along the arc. zigzag (pixels) makes the part travel a
//   jagged lightning path, snapping from point to point, instead of a smooth arc. duration (ms) slows the flight. path(ctx) -> [{x, y}, …] (stage pixels) makes the part hop from
//   point to point on its way, with ctx { stage, key, start, slot } (key: the seal, start: the lifted workpiece, slot: the
//   landing point, all in stage pixels); with dash: true the hops are straight jumps that snap from rest to rest instead
//   of arcs, and rest (0-1, default 0.18) is the share of each hop spent holding on its point. route(ctx) -> [{x, y}, …]
//   (same ctx, stage pixels) instead sends the part along a polyline at an even pace along its length, eased as a whole
//   by easing (CSS easing); points may carry w (pace weight, > 1 slower) and r (the part's spin, degrees), and then
//   the part reaches each point at a time set by length times w and turns with r, landing on a whole turn. trail runs during the arc with
//   ctx { overlay, pieces, stage, accent, robot, bbox, duration } (overlay is in stage pixels; pieces are the flying groups;
//   robot and bbox give the landing point in robot units, for bay-wide build-ups);
//   land runs at contact with ctx { robot, part, bbox, sides, accent, rack } in robot units.
//   job.outline()            // thin era-colour outline at the landing point
//   await job.fly(fromPt)    // glint from the key's seal, lift, arc, split left/right, snap (about 1 s)
//   job.done()               // final state without motion (reduced motion, or skip)
//   job.destroy()            // remove the overlay and outline, show the real part
//
// stage: positioned element containing both the bench and the robot; robot: the SentaiRobot <svg>
// (with data-robot); part: part number 1-41; bench: element whose box holds the workpiece;
// fromPt: {x, y} in stage pixels where the glint starts (the key's seal).
(function (root) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const MID = 200; // the robot's centre line, in robot units
  let uid = 0;

  const el = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const stripIds = node => { node.removeAttribute('id'); node.querySelectorAll('[id]').forEach(n => n.removeAttribute('id')); return node; };

  function create(o) {
    const p = 'pi' + (++uid) + '-';
    const partG = o.robot.querySelector(`[data-part-number="${o.part}"]`);
    if (!partG) throw new Error('part ' + o.part + ' is not installed in this robot');
    partG.style.opacity = '0';

    // Landing outline, drawn inside the robot so it scales with it
    const outlineG = stripIds(partG.cloneNode(true));
    outlineG.removeAttribute('style');
    outlineG.setAttribute('opacity', '0');
    outlineG.setAttribute('pointer-events', 'none');
    outlineG.querySelectorAll('*').forEach(n => {
      n.setAttribute('fill', 'none'); n.setAttribute('stroke', o.accent);
      n.setAttribute('stroke-width', '1.6'); n.removeAttribute('opacity');
    });
    // only the outer shapes: finish details would clutter the outline
    [...outlineG.children].forEach(n => { if (n.tagName === 'g') n.remove(); });
    o.robot.appendChild(outlineG);

    const bbox = partG.getBBox();
    const shapes = [...partG.children].filter(n => n.tagName !== 'g');
    const boxes = shapes.map(s => s.getBBox());
    const split = boxes.some(b => b.x + b.width < MID) && boxes.some(b => b.x > MID) &&
      !boxes.some(b => b.x < MID - 1 && b.x + b.width > MID + 1);

    const overlay = el('svg', { 'aria-hidden': 'true' });
    overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:5';
    o.stage.appendChild(overlay);
    const defs = el('defs', {}, overlay);
    const glintGrad = el('linearGradient', { id: p + 'glint', x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
    el('stop', { offset: 0, 'stop-color': '#fff', 'stop-opacity': 0 }, glintGrad);
    el('stop', { offset: 0.5, 'stop-color': '#fffbe6', 'stop-opacity': 0.9 }, glintGrad);
    el('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': 0 }, glintGrad);
    // the shells (gradient-filled outer shapes) bound the glint
    const shellClip = el('clipPath', { id: p + 'shell', clipPathUnits: 'userSpaceOnUse' }, defs);
    const shells = shapes.filter(s => (s.getAttribute('fill') || '').startsWith('url('));
    (shells.length ? shells : shapes).forEach(s => shellClip.appendChild(stripIds(s.cloneNode(true))));
    const halves = split ? [['L', -1, `M-999 -999 H${MID} V1999 H-999 Z`], ['R', 1, `M${MID} -999 H1999 V1999 H${MID} Z`]] : [['C', 0, null]];
    for (const [k, , d] of halves) if (d) el('path', { d }, el('clipPath', { id: p + k, clipPathUnits: 'userSpaceOnUse' }, defs));

    // each piece: an animated wrapper (stage pixels) around the robot-units copy
    const pieces = halves.map(([k, side]) => {
      const wrap = el('g', {}, overlay);
      wrap.style.transformBox = 'view-box';
      const units = el('g', {}, wrap);
      const clip = el('g', side ? { 'clip-path': `url(#${p}${k})` } : {}, units);
      const copy = stripIds(partG.cloneNode(true));
      copy.removeAttribute('style');
      clip.appendChild(copy);
      const glint = el('path', {
        d: `M${bbox.x - 34} ${bbox.y + bbox.height} L${bbox.x - 12} ${bbox.y} H${bbox.x + 4} L${bbox.x - 18} ${bbox.y + bbox.height} Z`,
        fill: `url(#${p}glint)`, opacity: 0,
      }, el('g', { 'clip-path': `url(#${p}shell)` }, clip));
      return { wrap, units, glint, side };
    });

    // geometry, recomputed whenever the layout may have changed
    let g;
    function measure() {
      const s = o.stage.getBoundingClientRect();
      const m = o.robot.getScreenCTM();
      const scale = Math.hypot(m.a, m.b);
      const matrix = `matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e - s.left} ${m.f - s.top})`;
      const cx = m.a * (bbox.x + bbox.width / 2) + m.e - s.left;
      const cy = m.d * (bbox.y + bbox.height / 2) + m.f - s.top;
      const b = o.bench.getBoundingClientRect();
      const bx = b.left - s.left + b.width / 2, by = b.top - s.top + b.height / 2;
      const fit = Math.min(1, 0.86 * b.width / (bbox.width * scale), 0.8 * b.height / (bbox.height * scale));
      g = { matrix, scale, cx, cy, bx, by, fit, pinch: split ? 9 * scale : 0 };
      for (const pc of pieces) { pc.units.setAttribute('transform', matrix); pc.wrap.style.transformOrigin = `${cx}px ${cy}px`; }
    }
    // transform for a point along the flight: t = 0 on the bench, 1 landed
    const at = (x, y, s, spread, side) => `translate(${x + side * spread}px, ${y}px) scale(${s})`;
    function rest() {
      measure();
      for (const pc of pieces) pc.wrap.style.transform = at(g.bx - g.cx, g.by - g.cy, g.fit, -g.pinch * g.fit, pc.side);
    }
    rest();
    const onResize = () => { if (!flying) rest(); };
    let flying = false;
    root.addEventListener('resize', onResize);

    function outline() {
      outlineG.animate([{ opacity: 0 }, { opacity: 0.95 }], { duration: 260, fill: 'forwards' });
    }

    async function fly(from) {
      flying = true;
      measure();
      if (o.flight && o.flight.cue) {
        // screen points for cues that cross the page: the key's seal and the empty slot on the robot
        const s = o.stage.getBoundingClientRect();
        const screen = { key: from ? { x: s.left + from.x, y: s.top + from.y } : null, slot: { x: s.left + g.cx, y: s.top + g.cy } };
        // stage, start and slot (stage pixels) for cues drawn in the stage: the lifted workpiece and the landing point
        await o.flight.cue({ robot: o.robot, part: partG, bbox, accent: o.accent, screen,
          stage: o.stage, start: { x: g.bx, y: g.by - 14 }, slot: { x: g.cx, y: g.cy } });
      }
      const x0 = g.bx - g.cx, y0 = g.by - g.cy;
      // 1. glint from the key's seal to the workpiece, then across its bevels while it lifts
      if (from) {
        const spark = el('circle', { r: 5, fill: '#fffbe6' }, overlay);
        spark.style.filter = `drop-shadow(0 0 6px ${o.accent})`;
        await spark.animate([
          { transform: `translate(${from.x}px, ${from.y}px)`, opacity: 1 },
          { transform: `translate(${g.bx}px, ${g.by}px)`, opacity: 0.2 },
        ], { duration: 160, easing: 'ease-in' }).finished;
        spark.remove();
      }
      const lift = 14;
      await Promise.all(pieces.flatMap(pc => [
        pc.wrap.animate([
          { transform: at(x0, y0, g.fit, -g.pinch * g.fit, pc.side) },
          { transform: at(x0, y0 - lift, g.fit, -g.pinch * g.fit, pc.side) },
        ], { duration: 260, easing: 'ease-out', fill: 'forwards' }).finished,
        pc.glint.animate([{ opacity: 1, transform: 'translateX(0)' }, { opacity: 1, transform: `translateX(${bbox.width + 50}px)` }],
          { duration: 260, easing: 'ease-in-out' }).finished,
      ]));
      // 2. arc to the robot; together until 80 %, then split, overshoot outward a touch and snap in
      const ctrl = { x: (x0) / 2, y: Math.min(y0 - lift, 0) - Math.max(50, Math.hypot(x0, y0) * 0.35) };
      // Draw an enamel-coloured wake along the same quadratic used by the workpiece.
      const wake = el('path', {
        d: `M${g.bx} ${g.by - lift} Q${g.cx + ctrl.x} ${g.cy + ctrl.y} ${g.cx} ${g.cy - 6}`,
        fill: 'none', stroke: o.accent, 'stroke-width': 2.5, 'stroke-linecap': 'round',
        pathLength: 1, 'stroke-dasharray': '0.22 1.3',
      });
      overlay.insertBefore(wake, pieces[0].wrap);
      // a theme may send the part hopping through points of its own (flight.path, stage pixels)
      const hops = o.flight && o.flight.path
        ? (o.flight.path({ stage: o.stage, key: from || null, start: { x: g.bx, y: g.by - lift }, slot: { x: g.cx, y: g.cy } }) || []) : [];
      // or along a route of its own (flight.route, stage pixels): a polyline it travels at an even pace along its
      // length, like current down a wire, growing to size and splitting over the last stretch
      const route = !hops.length && o.flight && o.flight.route
        ? (o.flight.route({ stage: o.stage, key: from || null, start: { x: g.bx, y: g.by - lift }, slot: { x: g.cx, y: g.cy } }) || []) : [];
      // a theme that draws its own route turns the enamel wake off (flight.wake: false)
      if (hops.length || route.length || (o.flight && o.flight.wake === false)) wake.remove();
      else wake.animate([
        {strokeDashoffset: '.22', opacity: 0},
        {strokeDashoffset: '0', opacity: .85, offset: .18},
        {strokeDashoffset: '-1', opacity: 0},
      ], {duration: 700, easing: 'cubic-bezier(.35,.1,.25,1)', fill: 'forwards'});
      const zig = o.flight && o.flight.zigzag ? o.flight.zigzag : 0;
      // a theme may slow its flight down (flight.duration, in ms) to let its art be seen
      const flightMs = (o.flight && o.flight.duration) || (zig ? 760 : 700);
      // Hopping: one arc per hop, a short rest on each point, the last hop grows the part to size and splits it.
      const hopFrames = side => {
        const pts = [[x0, y0 - lift], ...hops.map(h => [h.x - g.cx, h.y - g.cy]), [0, 0]];
        const n = pts.length - 1, f = [];
        for (let k = 0; k < n; k++) {
          const [ax, ay] = pts[k], [bx, by] = pts[k + 1], last = k === n - 1;
          const dash = !!o.flight.dash, hop = dash ? 0 : Math.max(24, Math.hypot(bx - ax, by - ay) * 0.35);
          const cx = (ax + bx) / 2, cy = dash ? (ay + by) / 2 : Math.min(ay, by) - hop;
          const rest = k ? (o.flight.rest != null ? o.flight.rest : 0.18) : 0;
          if (rest) f.push({ transform: at(ax, ay, g.fit, -g.pinch, side), offset: k / n + rest / n });
          const steps = dash ? 12 : 8;
          for (let j = 1; j <= steps; j++) {
            // a dash snaps (quintic in-out), an arc eases (quadratic in-out)
            const u = j / steps, e = dash ? (u < 0.5 ? 16 * Math.pow(u, 5) : 1 - Math.pow(-2 * u + 2, 5) / 2)
              : (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2), v = 1 - e;
            const x = v * v * ax + 2 * v * e * cx + e * e * bx, y = v * v * ay + 2 * v * e * cy + e * e * by;
            const s = last ? g.fit + (1 - g.fit) * e : g.fit;
            const w = last ? Math.max(0, (e - 0.7) / 0.3) : 0, spread = -g.pinch * (1 - w) + 2 * g.scale * Math.sin(w * Math.PI);
            f.push({ transform: at(x, y, s, spread, side), offset: Math.min(1, (k + rest + (1 - rest) * u) / n) });
          }
        }
        f[f.length - 1] = { transform: at(0, 0, 1, 0, side), offset: 1 };
        if (f[0].offset !== 0) f.unshift({ transform: at(x0, y0 - lift, g.fit, -g.pinch, side), offset: 0 });
        return f;
      };
      // a route whose points carry w (pace: a segment takes its length times the w of the point it reaches, so
      // w > 1 lingers and w < 1 snaps) or r (the part's spin in degrees at that point) gets one keyframe per point,
      // timed by those weights; the last spin is rounded to a whole turn so the part lands upright
      const timedFrames = side => {
        const pts = [{ x: x0, y: y0 - lift, r: 0 }, ...route.map(h => ({ x: h.x - g.cx, y: h.y - g.cy, w: h.w, r: h.r })), { x: 0, y: 0 }];
        let spin = 0;
        for (const q of pts) { if (typeof q.r === 'number') spin = q.r; else q.r = spin; }
        const end = Math.round(spin / 360) * 360;
        pts[pts.length - 1].r = end;
        const cost = [0];
        for (let i = 1; i < pts.length; i++) {
          const w = typeof pts[i].w === 'number' && pts[i].w > 0 ? pts[i].w : 1;
          cost.push(cost[i - 1] + (Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y) + 0.5) * w);
        }
        const C = cost[cost.length - 1] || 1;
        const f = pts.map((q, i) => {
          const t = cost[i] / C, e = Math.max(0, (t - 0.8) / 0.2), w = Math.max(0, (t - 0.86) / 0.14);
          return { transform: `${at(q.x, q.y, g.fit + (1 - g.fit) * e, -g.pinch * (1 - w) + 2 * g.scale * Math.sin(w * Math.PI), side)} rotate(${q.r.toFixed(1)}deg)`, offset: t };
        });
        f[0].offset = 0;
        f[f.length - 1] = { transform: `${at(0, 0, 1, 0, side)} rotate(${end}deg)`, offset: 1 };
        return f;
      };
      const timed = route.some(h => typeof h.w === 'number' || typeof h.r === 'number');
      const routeFrames = side => {
        if (timed) return timedFrames(side);
        const pts = [[x0, y0 - lift], ...route.map(h => [h.x - g.cx, h.y - g.cy]), [0, 0]];
        const cum = [0];
        for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
        const L = cum[cum.length - 1] || 1, N = 72, f = [];
        for (let i = 0, j = 0; i <= N; i++) {
          const t = i / N, d = L * t;
          while (j < pts.length - 2 && cum[j + 1] < d) j++;
          const u = Math.min(1, (d - cum[j]) / ((cum[j + 1] - cum[j]) || 1));
          const x = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * u, y = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * u;
          const e = Math.max(0, (t - 0.8) / 0.2), w = Math.max(0, (t - 0.86) / 0.14);
          f.push({ transform: at(x, y, g.fit + (1 - g.fit) * e, -g.pinch * (1 - w) + 2 * g.scale * Math.sin(w * Math.PI), side), offset: t });
        }
        f[N] = { transform: at(0, 0, 1, 0, side), offset: 1 };
        return f;
      };
      const frames = side => {
        if (hops.length) return hopFrames(side);
        if (route.length) return routeFrames(side);
        const f = [];
        for (let i = 0; i <= 10; i++) {
          const t = i / 10 * 0.9, u = 1 - t;
          const x = u * u * x0 + 2 * u * t * ctrl.x;
          const y = u * u * (y0 - lift) + 2 * u * t * ctrl.y + t * t * -6;
          const s = g.fit + (1 - g.fit) * Math.min(1, t / 0.8);
          const spread = t < 0.8 ? -g.pinch : -g.pinch + (g.pinch + 2 * g.scale) * (t - 0.8) / 0.1;
          let zx = 0, zy = 0;
          if (zig && i > 0 && i < 10) {
            // alternate either side of the path, shrinking as it nears the robot
            const len = Math.hypot(x0, y0) || 1, amp = zig * (i % 2 ? 1 : -1) * (1 - i / 10);
            zx = -y0 / len * amp; zy = x0 / len * amp;
          }
          f.push({ transform: at(x + zx, y + zy, s, spread, side), offset: i / 10 * 0.9 });
        }
        f.push({ transform: at(0, 0, 1, 0, side), offset: 1 });
        return f;
      };
      const stopTrail = o.flight && o.flight.trail
        ? o.flight.trail({ overlay, pieces: pieces.map(pc => pc.wrap), stage: o.stage, accent: o.accent, robot: o.robot, bbox, duration: flightMs }) : null;
      try {
        // A zigzag flight moves smoothly along its jagged path: the sharp corners carry the lightning look.
        // (It used steps() before, which read as the page freezing rather than as current jumping.)
        await Promise.all(pieces.map(pc => pc.wrap.animate(frames(pc.side),
          { duration: flightMs, easing: zig || hops.length ? 'linear' : route.length ? (o.flight.easing || 'cubic-bezier(.45,.05,.4,1)') : 'cubic-bezier(.35,.1,.25,1)', fill: 'forwards' }).finished));
      } finally {
        if (stopTrail) stopTrail();
      }
      // 3. contact: the real part takes over, the outline goes, one flash
      land(true);
      flying = false;
    }

    // A theme can keep drawing after contact while the key returns to the rack.
    let landingFinished;
    function land(animated) {
      partG.style.opacity = '';
      overlay.style.display = 'none';
      outlineG.getAnimations().forEach(a => a.cancel());
      outlineG.setAttribute('opacity', '0');
      if (animated) {
        // A single expanding ring at each actual contact point, behind the enamel.
        const impacts = el('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
        partG.parentNode.insertBefore(impacts, partG);
        for (const pc of pieces) {
          const cx = bbox.x + bbox.width * (0.5 + pc.side * 0.25);
          const cy = bbox.y + bbox.height / 2;
          const ring = el('circle', {cx, cy, r: 16, fill: 'none', stroke: o.accent, 'stroke-width': 3}, impacts);
          ring.style.transformOrigin = `${cx}px ${cy}px`;
          ring.animate([{transform:'scale(.4)', opacity:.95}, {transform:'scale(2.1)', opacity:0}],
            {duration:360, easing:'ease-out', fill:'forwards'}).finished.then(() => ring.remove(), () => ring.remove())
            .finally(() => { if (!impacts.childElementCount) impacts.remove(); });
        }
        partG.animate([{ filter: 'brightness(1.9)' }, { filter: 'brightness(1)' }], { duration: 260, easing: 'ease-out' });
        if (o.flight && o.flight.land) landingFinished = o.flight.land({ robot: o.robot, part: partG, bbox, sides: pieces.map(pc => pc.side), accent: o.accent, rack: o.rack || null });
      }
    }

    function destroy() {
      root.removeEventListener('resize', onResize);
      overlay.remove(); outlineG.remove(); partG.style.opacity = '';
    }

    return { outline, fly, done: () => land(false), destroy, split, get landingFinished() { return landingFinished; } };
  }

  // The launch (Zenkaiger, DESIGN.md "The ending"): no part flies. The season's flight.trail runs for flight.duration
  // with no pieces (a stop() is called when it ends), then flight.land plays the launch and the robot left outside.
  // onLaunched runs as the landing starts, so the page can put the robot outside under the theme's full-page canvas.
  //   const job = SentaiInstall.launch({ stage, robot, accent, flight, rack, onLaunched });
  // Same job shape as create(): outline() does nothing, fly() plays both acts, done() and destroy() clean up.
  function launch(o) {
    let landingFinished, ended = false;
    const flight = o.flight || {};
    const finish = () => { if (!ended) { ended = true; if (o.onLaunched) o.onLaunched(); } };
    async function fly() {
      if (flight.trail) {
        const ms = flight.duration || 1000;
        let stop = null;
        try { stop = flight.trail({ overlay: null, pieces: [], stage: o.stage, accent: o.accent, robot: o.robot, bbox: null, duration: ms }); }
        catch (e) { root.console && console.warn('Launch: the second act failed to start.', e); }
        // an animation clock, not a timer, so the page can speed the act up or skip it like the others
        if (stop) await (o.stage || o.robot).animate([{}, {}], { duration: ms }).finished.catch(() => {});
        if (typeof stop === 'function') stop();
      }
      if (flight.land) {
        landingFinished = Promise.resolve().then(() => flight.land({ robot: o.robot, accent: o.accent, rack: o.rack || null, launched: finish }))
          .catch(e => { root.console && console.warn('Launch: the last act failed.', e); }).then(finish);
      } else finish();
    }
    return { outline() {}, fly, done: finish, destroy() {}, split: false, get landingFinished() { return landingFinished; } };
  }

  root.SentaiInstall = { create, launch };
})(typeof window !== 'undefined' ? window : globalThis);
