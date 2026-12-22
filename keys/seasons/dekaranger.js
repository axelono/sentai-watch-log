// Dekaranger (2004) — The Case File. Premise only: the Special Police keep a galaxy-wide watch, and their Earth branch
// guards a city where alien criminals live hidden among people; an officer's licence asks a far-off court for the
// verdict before an arrest. Told as one case, and the file is the lead: Act 1, a museum robbery plays on a security
// feed and the frozen frame prints as the file's first page. Act 2, the camera goes through the evidence, page by page;
// each page gives one clear overlay (a shadow, footprints, a handprint, an X-ray, an eye), and laid together they are
// the culprit's true portrait, while the cuffs wait on the desk. Act 3, the overlays are held up to the guard on his
// round and fit; the arrest becomes the file's last photo; the cuffs lock on the robot's wrists; the file falls shut and
// the star badge cut in its cover frames the robot.
// The five evidence colours are the five officers'. The culprit and the case are this key's own, not an episode's.
// The key's part is 25, the wrist cuffs (a mirrored pair), played as real handcuffs that never move until the arrest.
// Built with canvas.model (keys/key-models.js). Kept apart from the GoGoFive rework (no city), Goggle-V and Megaranger
// (a camera feed, not a console or pixels), Boukenger (a lit gallery, not a trap corridor) and Fiveman (a file, not a
// drawn paper world).
(function (root) {
  'use strict';
  const { themes, pageLayer, svgEl, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, line, poly, disc, fade, glow, theatre, box, ring, ease, frac, rgba, light, deep, curve, space, soft, rig, model } = root.SentaiKeyTurnKit.canvas;
  const { aim, vfade } = space, { bloom, lightUp } = soft, { track, idle, cycle } = rig;
  const { mat, mats, lamps, block, lathe, ball, tube, plate, star, join, move, over, texture, grain, details, faces, paint, draw, item, shadow, spill, pin, sheet, figure, vec } = model;
  const { sin, cos, PI, min, max, floor, hypot, abs, pow, round } = Math;
  const white = '#ffffff', black = '#000000';

  const team = ['#2b6fe8', '#27b85c', '#e8382f', '#f4c531', '#ff6fb0'];   // the key's five marks, left to right
  const CLUES = [[0, 'SHADOW'], [1, 'FOOTPRINTS'], [3, 'HANDPRINT'], [4, 'X-RAY'], [2, 'EYE']]; // whose colour each clue wears
  const police = '#1f5fb0', navy = '#174584', orange = '#ff865a', gold = '#e8b23a', ink = '#1b1d26', hide = '#7450a8', gemCol = '#ff865a';
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const full = (c, X, Y, col) => box(c, -X * 1.7, -Y * 1.7, X * 3.4, Y * 3.4, col);
  const text = (c, x, y, str, size, col, { align = 'left', weight = 700, font = 'monospace' } = {}) => { c.fillStyle = col; c.font = weight + ' ' + size + 'px ' + font; c.textAlign = align; c.fillText(str, x, y); };
  const between = (a, b, u) => vec.mix(a, b, u);
  // Move a camera from one framing to another: { at, to, f }.
  const shot = (a, b, u) => ({ at: between(a.at, b.at, u), to: between(a.to, b.to, u), f: lerp(a.f, b.f, u) });
  const lens = s => aim(s.at, s.to, 0, { f: s.f, near: 8 });
  // A track of framings: [[time, framing, seconds to get there], ...].
  function dolly(keys, t) {
    let s = keys[0][1];
    for (const [at, to, over1] of keys.slice(1)) if (t > at) s = shot(s, to, rise(t, at, at + over1));
    return s;
  }

  // A stage whose frame is skipped, not the scene, when something throws (the pixel scale under the first save stays).
  function play(sc, ms, frame, end) {
    let told = false;
    return sc.shoot(ms, (b, c, t) => {
      try { frame(b, c, t); } catch (e) {
        for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); }
        if (!told) { told = true; root.console?.warn?.('Dekaranger: skipped a frame', e); }
      }
    }, end);
  }
  // Keeps the last picture of an act on the page until the next act's stage is up.
  let kept = null;
  function keep(...planes) {
    const page = pageLayer();
    if (!page) return;
    const host = svgEl('foreignObject', { width: innerWidth, height: innerHeight }, page), pic = document.createElement('canvas');
    pic.width = planes[0].canvas.width; pic.height = planes[0].canvas.height; pic.style.cssText = 'width:100%;height:100%;display:block';
    for (const p of planes) pic.getContext('2d')?.drawImage(p.canvas, 0, 0);
    host.appendChild(pic);
    const drop = () => page.remove();
    kept = drop; setTimeout(drop, 4000);
  }
  const release = () => { kept?.(); kept = null; };

  // Draw a flat scene inside a rectangle of the world that faces the camera: tl, tr, bl are its corners on screen, w and h
  // the scene's size in its own units (its origin is its centre).
  function window2d(c, tl, tr, bl, w, h, paintIt) {
    c.save(); c.beginPath(); c.moveTo(...tl); c.lineTo(...tr); c.lineTo(tr[0] + bl[0] - tl[0], tr[1] + bl[1] - tl[1]); c.lineTo(...bl); c.closePath(); c.clip();
    c.transform((tr[0] - tl[0]) / w, (tr[1] - tl[1]) / w, (bl[0] - tl[0]) / h, (bl[1] - tl[1]) / h, (tr[0] + bl[0]) / 2, (tr[1] + bl[1]) / 2);
    paintIt(c); c.restore();
  }

  // ---- The cast. ----
  const guard = figure('person', { look: { jacket: '#2f4468', trousers: '#1f2a40', cap: '#24385c', tie: '#11141c', skin: '#d9a27c', hair: '#33241a' } });
  // The culprit: horned, four arms, three toes. Its second pair of arms is the same body's, posed again lower down.
  const brute = figure('brute', { look: { suit: hide, belly: '#c9b2e6', horn: '#f0dcae', eye: '#ffe14a', dark: '#2e1d48' }, drop: ['spikes'] });
  const isArm = b => /^(arm|fore|hand)/.test(b);
  const lower = (place, pose2) => fine => brute.parts({ ...place, y: (place.y || 0) - 25 * (place.scale || 1) }, pose2, fine).filter(p => isArm(p.b)).map(p => ({ ...p, b: 'low' + p.b }));
  const wide4 = rig.sym({ armL: [0.1, 0, 1.25], foreL: [0.5, 0, 0.35], legL: [0, 0, 0.16], shinL: [-0.05, 0, 0], footL: [0, 0, 0] }), low4 = rig.sym({ armL: [0.15, 0, 0.55], foreL: [0.55, 0, 0.1] });
  const culprit = (c, P, place, pose, pose2, t, o = {}) => brute.draw(c, P, place, pose, t, { ...o, also: fine => [...lower(place, pose2)(fine), ...(o.also2 || [])] });
  const castCulprit = (c, P, place, pose, pose2, L, o) => shadow(c, P, [...brute.parts(place, pose, 0), ...lower(place, pose2)(0)], null, L, o);
  // The officers: the kit's ranger with a badge on the shoulder, a dark side panel and the lamps on the helmet.
  const siren = join(...[-1, 1].map(s => move(join(block(7, 4.4, 6, 'dark', { bevel: 1 }), move(block(5.4, 3.4, 4.6, s < 0 ? mats.glow('#ff3b4e') : mats.glow('#3f8bff'), { bevel: 1.4 }), { at: [0, 3.4, 0] })), { at: [s * 7.4, 24, 2], turn: [0, 0, s * -0.5] })));
  const officers = team.map(suit => figure('ranger', { look: { suit, trim: '#eef1f6', dark: '#14161d', glove: '#eef1f6', boot: '#eef1f6', accent: gold }, add: { head: over(siren, 3), armL: over(move(plate(star(3.8, 1.7), 1, 'buckle', { fan: true, bevel: 0.3 }), { at: [7.8, -5, 0], turn: [0, -PI / 2, 0] }), 3) } }));

  // ---- The cuffs. Two gold bands, the shape of the robot's part: a fixed half with the lock, a half on a hinge with the
  // ratchet teeth, a few links between. open 0 shut to 1. ----
  const goldM = mats.metal(gold, { spec: 1.7 }), goldD = mats.metal('#b07d1c'), steel = mats.metal('#c3cad6'), dark = mats.plastic('#1c1f28');
  const R0 = 44, H0 = 12.5;
  const bandOf = (from, to, n) => { const b = 2.4, I = R0 - 9, O = R0, h = H0; return lathe([[I + b, -h], [O - b, -h], [O, -h + b], [O, h - b], [O - b, h], [I + b, h], [I, h - b], [I, -h + b], [I + b, -h]], n, goldM, { hard: true, from, to }); };
  const capAt = a => move(block(9, 2 * H0 - 1, 2, goldD, { bevel: 0.6, y: -H0 + 0.5 }), { at: [cos(a) * (R0 - 4.5), 0, sin(a) * (R0 - 4.5)], turn: [0, -a, 0] });
  const lockEnd = join(bandOf(PI, tau, 18), over(move(block(24, 32, 20, goldM, { bevel: 3.4, y: -16, sides: { right: { m: goldM, d: (c, at, o) => { const p = at(0.5, 0.56), r = o.px * 0.13; disc(c, ...p, r, '#1a1206'); poly(c, [at(0.44, 0.52), at(0.56, 0.52), at(0.6, 0.24), at(0.4, 0.24)], '#1a1206'); details.rivets([[0.14, 0.14], [0.86, 0.14], [0.86, 0.86], [0.14, 0.86]], 0.05)(c, at, o); } } } }), { at: [R0 - 2, 0, 0] }), 6),
    over(move(plate(star(7.4, 3.3), 2, mats.paint(orange), { fan: true, bevel: 0.6 }), { at: [0, 0, -R0 - 0.5] }), 6));
  const teeth = join(...Array.from({ length: 9 }, (_, i) => { const a = 0.1 + i * 0.105; return move(block(5, 9, 3.4, goldD, { bevel: 0.8, y: -4.5 }), { at: [cos(a) * (R0 + 1.6), 0, sin(a) * (R0 + 1.6)], turn: [0, -a + 0.4, 0] }); }));
  const swing = join(bandOf(0.02, PI, 18), over(teeth, 4), capAt(0.06)), hinge = over(move(lathe([[0, -16], [4.6, -16], [5.4, -14], [5.4, 14], [4.6, 16], [0, 16]], 12, steel), { at: [-R0 + 2, 0, 0] }), 8);
  const cuffCache = new Map();
  function cuff(open) {
    const k = round(clamp(open, 0, 1) * 60);
    if (!cuffCache.has(k)) { const h = [-R0 + 2, 0, 0], a = -k / 60 * 1.5, back = move(swing, { at: [-h[0], 0, 0] }); cuffCache.set(k, join(lockEnd, move(back, { at: h, turn: [0, a, 0] }), hinge)); }
    return cuffCache.get(k);
  }
  const link = tube(Array.from({ length: 12 }, (_, i) => { const a = i * tau / 12; return [cos(a) * 11, 0, sin(a) * 6]; }), 2.3, 6, goldM, { closed: true });
  // The pair at rest on the desk, chained: one mesh, since it never moves until the arrest.
  const pair = join(move(cuff(0), { at: [-68, H0, 0], turn: [0, 0.5, 0] }), move(cuff(0), { at: [68, H0, 6], turn: [0, PI - 0.4, 0] }), ...[-1, 0, 1].map(i => move(link, { at: [i * 15, 5 + (i ? 0 : 2), -34 - 8 * cos(i)], turn: [i ? 0 : PI / 2, i * 0.4, 0] })));

  // ---- The gallery at night: a hall in the world, columns down both sides, cases, a tall window at its end. ----
  const plaster = texture(256, 256, grain.stone('#8f96a8', 5, 2, 5, 0.006)), marble = texture(512, 512, grain.marble('#8d96aa', '#40485c', 7, 4, 4));
  const stoneM = mat('#a7aec0', { spec: 0.18, gloss: 14 }), brassM = mats.metal('#c89a4a'), woodM = mats.paint('#4a2c1c', { spec: 0.3 }), glassM = mats.glass('#bfe4ff', { alpha: 0.16 });
  const column = join(block(74, 14, 74, stoneM, { bevel: 3 }), move(lathe([[34, 0], [35, 5], [30, 10], [27, 14], [25, 26], [23.4, 150], [22.6, 300], [25, 312], [31, 320], [32, 326]], 16, stoneM), { at: [0, 14, 0] }), move(block(72, 16, 72, stoneM, { bevel: 3 }), { at: [0, 338, 0] }));
  const plinth = join(block(84, 10, 84, woodM, { bevel: 2 }), move(block(74, 74, 74, woodM, { bevel: 3, sides: { front: { m: woodM, d: details.all(details.panel({ inset: 0.13 }), details.inlay([[0.32, 0.4], [0.68, 0.4], [0.68, 0.6], [0.32, 0.6]], '#d9b25a')) } } }), { at: [0, 10, 0] }), move(block(82, 6, 82, brassM, { bevel: 1.6 }), { at: [0, 84, 0] }));
  const vitrine = block(68, 72, 68, glassM, { bevel: 1.2 }), gemM = mats.glass(gemCol, { alpha: 0.95, emit: 0.55, metal: 0.4 });
  const jewel = join(lathe([[0, 0], [15, 17], [17, 21], [11, 28], [0, 28.5]], 8, gemM, { hard: true }));
  const vase = lathe([[0, 0], [13, 0], [15, 3], [11, 7], [22, 26], [25, 40], [15, 55], [10, 60], [14, 66], [12, 66], [8, 60]], 16, mats.paint('#3f8f98')), globe = join(move(ball(20, mats.paint('#b86a4a'), 14, 8), { at: [0, 30, 0] }), move(tube(Array.from({ length: 24 }, (_, i) => [cos(i * tau / 24) * 31, 30 + sin(i * tau / 24) * 10, sin(i * tau / 24) * 29]), 1.6, 5, brassM, { closed: true }), {}), block(16, 8, 16, brassM, { bevel: 2 })), skull = move(lathe([[0, 0], [10, 0], [17, 10], [21, 26], [17, 42], [7, 50], [0, 51]], 14, mats.paint('#d8ccb0')), {});
  const HW = 340, HL = 2000, HH = 372, GEM = [0, 90, 975], G = GEM[2];
  const CASES = [[-165, 380, vase], [165, 560, globe], [-165, 1290, skull], [165, 1390, vase], [-165, 1640, globe]];
  // hall(c, P, t, { L, X, Y, gem (0-1 still there), extra (items to sort with the furniture), under (drawn on the floor) })
  function hall(c, P, t, { L, X, Y, gem = 1, extra = [], under, bare = false, cases = CASES, back = 40 }) {
    full(c, X, Y, '#05070f');
    const near = P.pos[2], seen = (x, z, r = 80) => { const v = P.view([x, 150, z]); return v[2] > -r && abs(v[0]) < max(0, v[2]) * (X / P.f + 0.2) + r + 60; };
    // the end wall with its window, then ceiling, side walls in bays, floor
    pin(c, P, [[-HW, 0, HL], [HW, 0, HL], [HW, HH, HL], [-HW, HH, HL]], plaster, { nu: 1, nv: 1, cols: [0, 1, 2, 3].map(() => [0.24, 0.3, 0.46]) });
    const sill = [[-120, 60], [120, 60], [120, 260], ...Array.from({ length: 9 }, (_, i) => [120 * cos(i * PI / 8), 260 + 80 * sin(i * PI / 8)]), [-120, 260]];
    space.face(c, P, sill.map(([x, y]) => [x, y, HL - 1]), q => vfade(c, q, '#6f8fd0', '#9fc0f4', '#d4e6ff'));
    for (const x of [-60, 0, 60]) space.seg(c, P, [x, 60, HL - 2], [x, 330, HL - 2], '#1c2438', 5);
    for (const y of [130, 200, 262]) space.seg(c, P, [-120, y, HL - 2], [120, y, HL - 2], '#1c2438', 5);
    const moon = P.proj([0, 200, HL - 2]);
    if (moon) glow(c, moon[0], moon[1], 260 * P.f / moon[2], '#8fb4ff', 0.6);
    const wallM = mat('#ffffff', { spec: 0, wrap: 0.3, rim: 0 }), lit = (p, n) => model.shadeAt(wallM, n, p, L, P.pos);
    for (let k = 9; k >= 0; k--) {
      const z0 = k * 200, z1 = z0 + 200;
      if (z1 < near - 60 - back) continue;
      space.face(c, P, [[-HW, HH, z0], [HW, HH, z0], [HW, HH, z1], [-HW, HH, z1]], k % 2 ? '#131a2c' : '#0e1424');
      // a skylight in every bay, with the night behind it, and a beam across the hall
      const sk = [[-150, HH - 1, z0 + 34], [150, HH - 1, z0 + 34], [150, HH - 1, z1 - 34], [-150, HH - 1, z1 - 34]];
      space.face(c, P, sk, q => vfade(c, q, '#5f7fc0', '#3c5690', '#243a6a'), '#1c2438', 4);
      for (const x of [-75, 0, 75]) space.seg(c, P, [x, HH - 2, z0 + 34], [x, HH - 2, z1 - 34], '#1c2438', 4);
      space.face(c, P, [[-HW, HH, z0 - 9], [HW, HH, z0 - 9], [HW, HH - 26, z0 - 9], [-HW, HH - 26, z0 - 9]], '#1a2238'); space.face(c, P, [[-HW, HH - 26, z0 - 9], [HW, HH - 26, z0 - 9], [HW, HH - 26, z0 + 9], [-HW, HH - 26, z0 + 9]], '#222c46');
      for (const s of [-1, 1]) {
        const x = s * HW, wc = s < 0 ? [[x, 0, z0], [x, 0, z1], [x, HH, z1], [x, HH, z0]] : [[x, 0, z1], [x, 0, z0], [x, HH, z0], [x, HH, z1]];
        if (!wc.some(p => P.view(p)[2] > P.near)) continue;
        const cols = wc.map(p => lit(p, [-s, 0, 0]));
        if (wc.every(p => P.view(p)[2] > P.near)) pin(c, P, wc, plaster, { nu: 5, nv: 3, cols });
        else space.face(c, P, wc, model.css(cols[0].map(v => v * 0.6)));
        // a framed picture in each bay
        const m = z0 + 100, w = 52 + 18 * noise(k + s), y0 = 120, y1 = 120 + 86 + 30 * noise(k * 3 + s), fr = [[x - s, y0, m - w], [x - s, y0, m + w], [x - s, y1, m + w], [x - s, y1, m - w]], inn = [[x - 2 * s, y0 + 10, m - w + 10], [x - 2 * s, y0 + 10, m + w - 10], [x - 2 * s, y1 - 10, m + w - 10], [x - 2 * s, y1 - 10, m - w + 10]], e = lit([x, 160, m], [-s, 0.2, 0]), hue = ['#4a6a8a', '#8a5a4a', '#5a7a5a', '#7a5a8a'][(k + (s > 0 ? 2 : 0)) % 4], dim = v => model.css(v.map((q, i) => min(1, q * (0.35 + e[i]))));
        const un = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
        space.face(c, P, fr, dim(un('#c89a4a')), rgba(black, 0.5), 1.5); space.face(c, P, inn, q => vfade(c, q, dim(un(deep(hue, 0.4))), dim(un(hue)), dim(un(light(hue, 0.35)))));
      }
    }
    const z0 = max(-60, near - back);
    sheet(c, P, (u, v) => [lerp(-HW, HW, u), 0, lerp(HL, z0, pow(v, 0.62))], floorPart(z0), { nu: 6, nv: 12, L });
    // the window's light on the polished floor
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const [x0, x1] of [[-118, -64], [-56, -4], [4, 56], [64, 118]]) space.face(c, P, [[x0 * 1.1, 0.5, HL - 60], [x1 * 1.1, 0.5, HL - 60], [x1 * 2.1, 0.5, 900], [x0 * 2.1, 0.5, 900]], q => vfade(c, q, rgba('#7fa4f0', 0), rgba('#7fa4f0', 0.2), rgba('#a9c6ff', 0.42)));
    c.restore();
    under?.();
    const items = [...extra];
    for (let k = 0; k < 6; k++) for (const s of [-1, 1]) { const z = 150 + k * 330, x = s * 262; if (seen(x, z)) items.push(item(c, P, column, { at: [x, 0, z] }, L, { from: [x, 100, z] })); }
    const show = (x, z, thing, y = 0, on = 1) => {
      if (!seen(x, z, 60)) return;
      items.push({ d: space.depthKey(P, [x, 80, z]), draw: () => {
        draw(c, P, plinth, { at: [x, 0, z] }, L);
        if (on > 0) draw(c, P, thing, { at: [x, 90 + y, z], turn: [0, y ? t * 0.5 : 0.4, 0] }, L, { alpha: on });
        draw(c, P, vitrine, { at: [x, 90, z] }, L, { seam: 0 });
      } });
    };
    for (const [x, z, thing] of cases) show(x, z, thing);
    if (!bare) show(GEM[0], GEM[2], jewel, 14 + 3 * sin(t * 1.3), gem);
    if (gem > 0 && !bare) { const g = P.proj([GEM[0], 118, GEM[2]]); if (g) items.push({ d: space.depthKey(P, [0, 110, GEM[2]]) - 60, draw: () => glow(c, g[0], g[1], 120 * P.f / g[2], gemCol, 0.55 * gem) }); }
    paint(items);
    // dust in the moonlight
    for (let i = 0; i < 70; i++) { const p = P.proj([(noise(i) - 0.5) * 560 + 12 * sin(t * 0.3 + i), 30 + 280 * frac(noise(i + 9) - t * 0.012), 300 + 1500 * noise(i + 5)]); if (p) disc(c, p[0], p[1], max(0.7, 1.5 * P.f / p[2]), rgba('#cfe0ff', 0.12 + 0.3 * noise(i + 3))); }
  }
  // The floor's picture repeats down the hall; one strip is painted once and reused.
  let strip;
  const floorPart = () => strip ||= texture(512, 1536, (c, w) => { for (let i = 0; i < 3; i++) c.drawImage(marble, 0, i * w, w, w); });
  const night = (o = {}) => lamps({ sky: '#8ba4dc', ground: '#4a4660', amb: 0.34, rim: '#a9c4ff', env: 0.9, sun: { dir: [0.1, 0.5, 1], col: '#9dbcff', power: 0.42 }, ...o, points: [{ at: [0, 330, GEM[2] - 40], col: '#ffd9a8', power: 0.9, reach: 230, aim: [0, -1, 0.1], cone: 0.75, edge: 0.35 }, ...(o.points || [])] });

  // ---- The five overlays. The culprit's own model, seen square on, is traced into line art once, so the drawings fit it
  // exactly when they are held up to it in Act 3. Points are in page units (290 by 390, y down). ----
  const PW = 290, PH = 390, FIT = 1.36, FOOT = 356;
  const onPage = p => [PW / 2 + p[0] * FIT, FOOT - p[1] * FIT];
  const square = { f: 4000, near: 6, pos: [0, 0, -4000], view: p => [p[0], p[1], p[2] + 4000], screen: v => { const q = onPage([v[0], v[1]]); return q; }, proj: p => [...onPage(p), 4000] };
  const flatLight = lamps({ sun: { dir: [-0.4, 0.6, -1], col: '#ffffff', power: 0.8 }, amb: 0.5 });
  // Closed outlines round the ink in a picture (marching squares), thinned to a point every few pixels.
  function outlines(pic, k) {
    const c = pic.getContext('2d'), w = pic.width, h = pic.height;
    if (!c?.getImageData) return [];
    const px = c.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && px[(y * w + x) * 4 + 3] > 110, next = new Map(), key = (x, y) => x + y * 4096;
    const go = (x0, y0, x1, y1) => { const a = key(x0, y0); if (!next.has(a)) next.set(a, []); next.get(a).push([x1, y1]); };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y)) { if (!on(x, y - 1)) go(x, y, x + 1, y); if (!on(x + 1, y)) go(x + 1, y, x + 1, y + 1); if (!on(x, y + 1)) go(x + 1, y + 1, x, y + 1); if (!on(x - 1, y)) go(x, y + 1, x, y); }
    const out = [];
    for (const [a] of next) while (next.get(a)?.length) {
      let p = [a % 4096, floor(a / 4096)]; const run = [p];
      for (let i = 0; i < 9000; i++) { const l = next.get(key(...p)); if (!l?.length) break; p = l.pop(); run.push(p); }
      if (run.length < 24) continue;
      const thin = run.filter((_, i) => i % 4 === 0), n = thin.length; // then smooth the stair steps away
      out.push(Array.from({ length: n + 1 }, (_, i) => { let s = [0, 0]; for (let j = -2; j <= 2; j++) { const q = thin[(i + j + n) % n]; s = [s[0] + q[0] / 5, s[1] + q[1] / 5]; } return [s[0] / k, s[1] / k]; }));
    }
    return out;
  }
  let art;
  function overlays() {
    if (art) return art;
    const k = 2, place = { x: 0, y: 0, z: 0, scale: 1 }, all = [...brute.parts(place, wide4, 1), ...lower(place, low4)(1)], inkM = mats.glow('#000000');
    const trace = keepPart => { const pic = texture(PW * k, PH * k, c => { c.scale(k, k); for (const p of all) if (keepPart(p.b)) for (const f of faces(c, square, p.M, p.place, flatLight, { look: new Proxy({}, { get: () => inkM }), detail: false })) f.draw(); }); return { pic, lines: outlines(pic, k) }; };
    const J = Object.fromEntries(all.map(p => [p.b, [onPage(p.j.a), onPage(p.j.z)]])), mask = trace(() => true).pic;
    const body = trace(b => /^(chest|head|hips)/.test(b)).lines, legs = trace(b => /^(leg|shin|foot)/.test(b)).lines, arms = trace(b => /^(low)?(arm|fore|hand)/.test(b)).lines;
    // the bones, from the same joints
    const bones = [], [c0, c1] = J.chest, spine = Array.from({ length: 9 }, (_, i) => [c0[0], lerp(J.hips[0][1], c1[1], i / 8)]);
    bones.push(spine);
    for (let i = 0; i < 6; i++) { const y = lerp(c0[1] - 8, c1[1] + 12, i / 5), w = 30 + 14 * sin((i + 1) * 0.5); for (const s of [-1, 1]) bones.push(Array.from({ length: 8 }, (_, j) => { const u = j / 7; return [c0[0] + s * w * sin(u * PI * 0.62), y + 12 * u * u - 4 * sin(u * PI)]; })); }
    for (const b in J) if (/(arm|fore|leg|shin)/.test(b)) { const [a, z] = J[b]; bones.push([a, z]); bones.push(Array.from({ length: 9 }, (_, i) => [z[0] + 4 * cos(i * PI / 4), z[1] + 4 * sin(i * PI / 4)])); }
    const [h0, h1] = J.head, hx = h0[0], hy = (h0[1] + h1[1]) / 2;
    bones.push(Array.from({ length: 21 }, (_, i) => [hx + 20 * cos(i * tau / 20), hy + 24 * sin(i * tau / 20)]));
    const eyes = [-1, 1].flatMap(s => [[[hx + s * 5, hy + 3], [hx + s * 18, hy - 5], [hx + s * 17, hy + 4], [hx + s * 7, hy + 7], [hx + s * 5, hy + 3]]]);
    const mouth = Array.from({ length: 13 }, (_, i) => [hx - 18 + i * 3, hy + 20 + (i % 2 ? 6 : 0)]);
    const portrait = texture(PW * k, PH * k, c => { c.scale(k, k); const it = []; for (const p of all) it.push(...faces(c, square, p.M, p.place, flatLight, { look: skinOf(), detail: false })); paint(it); });
    return art = { mask, portrait, head: [hx, hy], layers: [body, legs, arms, bones, [...eyes, mouth]] };
  }
  const skinOf = () => ({ suit: mats.paint(hide, { spec: 0.3, gloss: 14 }), belly: mats.plastic('#c9b2e6'), dark: mats.plastic('#2e1d48'), horn: mats.paint('#f0dcae'), tooth: mats.paint('#f6eed8'), eyes: mats.glow('#ffe14a'), trim: mats.plastic('#e0d6c2') });
  // Draw overlay i with its lines run out to u (0 to 1). at(x, y) turns a page point into [screen x, screen y, scale].
  function overlay(c, i, at, u = 1, a = 1, film = 0.5) {
    if (u <= 0 || a <= 0) return;
    const col = team[CLUES[i][0]], corners = [[4, 4], [PW - 4, 4], [PW - 4, PH - 4], [4, PH - 4]].map(p => at(...p));
    if (corners.some(p => !p)) return;
    c.save(); c.globalAlpha *= a;
    if (film > 0) {
      poly(c, corners, rgba(light(col, 0.75), 0.07 * film), rgba(white, 0.55 * film), 1.6);
      const g = [[PW * 0.08, 4], [PW * 0.3, 4], [PW * 0.02 + 4, PH * 0.4], [4, PH * 0.16]].map(p => at(...p)); if (g.every(Boolean)) poly(c, g, rgba(white, 0.1 * film));
      const tab = [[14 + i * 53, PH - 22], [62 + i * 53, PH - 22], [62 + i * 53, PH - 6], [14 + i * 53, PH - 6]].map(p => at(...p)); if (tab.every(Boolean)) poly(c, tab, rgba(col, 0.95), rgba(white, 0.6), 1);
    }
    const all = overlays().layers[i], n = all.reduce((s, l) => s + l.length, 0); let left = u * n;
    for (const [w, colour] of [[4.6, rgba(deep(col, 0.55), 0.5)], [2.5, light(col, 0.12)]]) {
      left = u * n;
      for (const l of all) {
        if (left <= 1) break;
        const q = l.slice(0, Math.ceil(min(l.length, left))).map(p => at(...p)); left -= l.length;
        if (q.length > 1 && q.every(Boolean)) line(c, q, colour, w * q[0][2]);
      }
    }
    c.restore();
  }

  // ---- The desk: the file, the cuffs, the monitor and its deck, a lamp. Desk units are about a millimetre. ----
  const oak = texture(1024, 1024, grain.wood(['#5a3722', '#6d452b', '#331d10'], 11, 6)), paper = texture(PW * 2, PH * 2, grain.paper('#eee5cf', 3, 0.7));
  const boardM = mats.paint(navy, { spec: 0.22, gloss: 16 }), board = block(316, 3, 424, boardM, { bevel: 1.2 }), tab = move(block(92, 3, 26, boardM, { bevel: 1 }), { at: [240, 0, 222] });
  const prongs = join(...[95, 215].map(x => join(move(block(10, 3, 30, steel, { bevel: 1 }), { at: [x, 4, 186] }), move(lathe([[0, 0], [5, 0], [5, 3], [3, 5], [0, 5]], 10, steel), { at: [x, 5, 192] }))));
  const lampM = mats.paint('#20563f', { spec: 0.9 }), lampObj = join(lathe([[0, 0], [62, 0], [64, 5], [58, 11], [14, 16], [0, 16]], 22, brassM), tube([[0, 14, 0], [0, 190, 0], [14, 250, -10], [50, 286, -34], [92, 290, -60]], 6, 9, brassM), move(lathe([[74, 0], [70, 22], [48, 48], [20, 60], [0, 62]], 22, lampM), { at: [104, 236, -66] }), move(lathe([[0, 8], [40, 6], [66, 2]], 16, mats.glow('#ffe7b8')), { at: [104, 236, -66] }));
  const mug = join(lathe([[0, 0], [30, 0], [33, 4], [33, 74], [31, 76], [28, 72], [28, 60], [0, 60]], 20, mats.paint('#e9edf4')), tube(Array.from({ length: 9 }, (_, i) => { const a = -1.4 + i * 0.35; return [32 + cos(a) * 18, 38 + sin(a) * 22, 0]; }), 4.4, 7, mats.paint('#e9edf4')), over(move(plate(star(17, 7.4), 1.4, mats.paint(police), { fan: true }), { at: [0, 38, -34] }), 4));
  const deskLamps = (power = 1, screen = 0) => lamps({ sky: '#7f94c8', ground: '#5a3c2a', amb: 0.3, rim: '#a9c4ff', env: 1, points: [{ at: [-190, 420, 40], col: '#ffdfae', power: 1.35 * power, reach: 430 }, { at: [90, 420, 520], col: '#8fd6ff', power: 0.55 * screen, reach: 330 }] });

  // How the desk is laid out for this window: a tall screen and cuffs in front of the page on a phone, side by side when wide.
  function layout(X, Y) {
    const wide = X > Y * 1.05, tall = clamp(Y / X, 1, 2.1), S = wide ? { w: 600, h: 400, y: 150 } : { w: 330, h: round(330 * lerp(0.95, 1.46, (tall - 1) / 1.1)), y: 244 };
    const f = 1300, seat = wide ? [372, 194, 575] : [92, 194, 575], full = (w, h) => f / min(2 * X / w, 2 * Y / h);
    const cuffs = wide ? [452, 0, -70] : [158, 0, -318];
    const D = { wide, S, f, seat, cuffs };
    D.key = { at: [seat[0] - (wide ? 90 : 34), 176, seat[2] - full(wide ? 620 : 270, wide ? 330 : 420)], to: [seat[0] - (wide ? 90 : 34), 176, 575], f };
    const cy = S.y + S.h / 2 - (wide ? 6 : 78); D.feed = { at: [0, cy, 640 - full(wide ? 780 : 356, wide ? 470 : S.h + 190)], to: [0, cy, 640], f };
    D.print = { at: [156, 330, 40], to: [156, 6, 500], f: 900 };
    D.open = wide ? { at: [70, 640, -560], to: [70, 0, -10], f: 1150 } : { at: [156, 560, -430], to: [156, 0, -64], f: 1230 };
    D.form = wide ? D.open : { at: [-150, 560, -340], to: [-150, 0, -12], f: 1300 };
    // straight above a photo so that it fills the window; scale is stage units per desk unit there
    D.fill = max(2 * X / 250, 2 * Y / 292) * 1.01;
    D.above = (x, z, s, ff = f) => ({ at: [x, ff / s, z - 0.01], to: [x, 0, z], f: ff });
    return D;
  }
  const PHOTO = { x: 20, y: 38, w: 250, h: 292 };              // on the page, from its top left
  const pageAt = (side, x, y, h = 4) => [(side > 0 ? 10 : -300) + x, h, PH / 2 - y];

  const deck = D => {
    const w = D.wide ? 1060 : 640, cx = D.wide ? 40 : 60, m = mats.paint('#39465c'), face = mats.paint('#2a3446');
    return { w, cx, body: join(move(block(w, 118, 150, m, { bevel: 7, sides: { front: { m: face, d: details.panel({ inset: 0.03, u: [0.5], a: 0.4 }) } } }), { at: [cx, 0, 635] }), move(block(46, 9, 40, steel, { bevel: 2.4 }), { at: [D.seat[0], 116, 580] })) };
  };
  // The deck's front, with the five channel lamps (lit 0-1 each), the key's slot and the printer's mouth.
  function deckFront(c, P, D, lit, t, print = 0) {
    const zF = 559.5, [sx] = D.seat;
    draw(c, P, move(block(64, 58, 4, steel, { bevel: 2, sides: { front: { m: steel, d: details.all(details.panel({ inset: 0.12 }), details.rivets([[0.1, 0.1], [0.9, 0.1], [0.9, 0.9], [0.1, 0.9]], 0.05)) } } }), { at: [sx, 60, 558] }), {}, deckL);
    const x0 = D.wide ? -300 : -176;
    for (let i = 0; i < 5; i++) {
      const x = x0 + i * (D.wide ? 62 : 38), a = P.proj([x, 92, zF]), k = P.f / a[2], on = lit[i] || 0, col = team[i];
      disc(c, a[0], a[1], 13 * k, '#0c1018'); ring(c, a[0], a[1], 13 * k, '#8d99ad', 2.4 * k);
      disc(c, a[0], a[1], 9.6 * k, fade(c, a[0], a[1] - 9 * k, a[0], a[1] + 9 * k, tint(deep(col, 0.55), light(col, 0.5), on), tint(deep(col, 0.7), col, on), deep(col, 0.75 - 0.4 * on)));
      disc(c, a[0] - 3 * k, a[1] - 3.4 * k, 2.6 * k, rgba(white, 0.35 + 0.4 * on)); if (on > 0) bloom(c, a[0], a[1], 26 * k, col, 0.6 * on);
      text(c, a[0], a[1] + 27 * k, 'CH' + (i + 1), 9 * k, '#aebad0', { align: 'center' });
    }
    const m0 = P.proj([4, 44, zF]), m1 = P.proj([308, 22, zF]); if (m0 && m1) { box(c, m0[0], m0[1], m1[0] - m0[0], m1[1] - m0[1], '#05070c'); line(c, [[m0[0], m1[1]], [m1[0], m1[1]]], rgba(white, 0.4), 2); if (print > 0) glow(c, (m0[0] + m1[0]) / 2, m1[1], 120 * P.f / m0[2], '#8fd6ff', 0.4 * print); }
  }
  const deckL = lamps({ sky: '#7f94c8', ground: '#5a3c2a', amb: 0.36, rim: '#a9c4ff', points: [{ at: [-260, 420, 380], col: '#ffdfae', power: 1.2, reach: 420 }] });
  // Wall behind the desk: night outside, through a blind.
  function backWall(c, P, X, Y) {
    full(c, X, Y, fade(c, 0, -Y, 0, Y, '#0b1020', '#141b30', '#0a0c16'));
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++) space.face(c, P, [[-700, 200 + i * 52, 900], [760, 420 + i * 52, 900], [760, 446 + i * 52, 900], [-700, 226 + i * 52, 900]], q => fade(c, q[0][0], 0, q[1][0], 0, rgba('#5f86d8', 0.03), rgba('#7fa4f0', 0.22), rgba('#5f86d8', 0.02)));
    c.restore();
  }
  function deskTop(c, P, L, z0 = -860, z1 = 900) { sheet(c, P, (u, v) => [lerp(-900, 900, u), 0, lerp(z1, z0, v)], oak, { nu: 12, nv: 12, L }); }
  function folder(c, P, L, left = true) {
    const from = L.points[0].at;
    for (const s of left ? [-1, 1] : [1]) shadow(c, P, board, { at: [s * 159, 0, 0] }, L, { from, size: 40, a: 0.55 });
    if (left) draw(c, P, board, { at: [-159, 0, 0] }, L);
    draw(c, P, tab, {}, L); draw(c, P, board, { at: [159, 0, 0] }, L);
    const lab = [[200, 3.2, 211], [280, 3.2, 211], [280, 3.2, 232], [200, 3.2, 232]]; space.face(c, P, lab, '#f3ead2', rgba(black, 0.3), 1);
    const a = P.proj([240, 3.2, 216]); if (a) text(c, a[0], a[1], 'CASE 25', 15 * P.f / a[2], ink, { align: 'center', weight: 900 });
  }
  function cuffsAtRest(c, P, D, L, a = 1) {
    if (a <= 0) return;
    shadow(c, P, pair, { at: D.cuffs }, L, { from: L.points[0].at, size: 34, a: 0.65 * a });
    draw(c, P, pair, { at: D.cuffs }, L, { alpha: a });
  }

  // ---- The robbery, as the cameras saw it: 22 s of feed. X and Y are the picture's half sizes. ----
  const camOf = tf => tf < 4.6 ? 0 : tf < 9 ? 1 : tf < 14 ? 2 : tf < 18.4 ? 3 : 4, FROZEN = 20.6;
  const toe = [[-7, -12], [-4, -16], [0, -4], [0, -20], [3.4, -5], [7, -13], [9, -10], [6, 4], [5, 14], [0, 18], [-5, 14], [-6, 4], [-9, -10]];
  function footprint(c, P, x, z, s, side, col, a, ang = 0) {
    if (a <= 0) return;
    const q = toe.map(([u, v]) => P.proj([x + side * (u * cos(ang) - v * sin(ang)) * s, 0.6, z + (u * sin(ang) + v * cos(ang)) * s]));
    if (q.some(p => !p)) return;
    glow(c, q[8][0], q[8][1], 44 * s * P.f / q[8][2], col, 0.35 * a); poly(c, q, rgba(col, a), rgba(light(col, 0.5), a), 1.5);
  }
  // The guard's shadow on the left wall is not a guard's.
  const wallShadow = (c, P, y, z, h, a) => { const m = overlays().mask, w = h * PW / PH; c.save(); c.globalAlpha *= a; for (const d of [-1.6, 0, 1.6]) { c.save(); c.globalAlpha *= 0.42; pin(c, P, [[-HW + 1.5, y - 8, z - w / 2 + d], [-HW + 1.5, y - 8, z + w / 2 + d], [-HW + 1.5, y + h, z + w / 2 + d], [-HW + 1.5, y + h, z - w / 2 + d]], m, { nu: 5, nv: 5, alpha: true }); c.restore(); } c.restore(); };
  function feed(c, X, Y, tf) {
    const t = min(tf, FROZEN), n = camOf(t), tallView = Y > X * 1.2, wd = tallView ? 1 : 0;
    let P, extra = [], under, gem = 1, at, pose;
    const walk = (z, x = 0) => ({ x, y: 0, z, yaw: PI }), stepping = cycle('walk', t * 1.05), carry = p => ({ ...p, armR: [0.75, 0, -0.1], foreR: [0.7, 0, 0] });
    if (n === 0) { P = aim([-190 - 40 * wd, 316, 60 + 60 * wd], [30 + 14 * sin(t * 0.4), 60, 700 + 60 * sin(t * 0.3)], 0, { f: X * (1.6 + 0.5 * wd) }); at = walk(330 + 92 * t, 46); pose = carry(stepping); }
    else if (n === 1) { const u = rise(t, 4.6, 7.2); P = aim([-206, 128, G - 210 - 40 * wd], [16, 104, G - 8], 0, { f: X * (1.35 + 0.35 * wd) }); at = { x: lerp(120, 66, u), y: 0, z: lerp(G - 230, G - 60, u), yaw: lerp(PI, PI + 0.75, u) }; pose = t < 7.2 ? carry(stepping) : { ...carry(rig.poses.stand), head: [0, 0.7 * sin((t - 7.2) * 1.9), 0] }; }
    else if (n === 2) { const r = rise(t, 10.2, 11.8) * (1 - rise(t, 13, 13.8)); gem = 1 - rise(t, 11.8, 12.6); P = aim([190, 170, G - 130 - 40 * wd], [-190, 146, G + 62], 0, { f: X * (1.1 + 0.5 * wd) }); at = { x: -74, y: 0, z: G, yaw: -PI / 2 }; pose = { ...rig.poses.stand, chest: [0.12 * r, 0, 0], armL: [0.1, 0, 0.12], armR: [1.45 * r + 0.1, 0, -0.1], foreR: [0.15, 0, 0] }; under = () => wallShadow(c, P, 6, G + 118, 318, 0.62 + 0.3 * rise(t, 9.2, 10.4)); }
    else if (n === 3) { gem = 0; const z = G - 70 - 104 * (t - 14); P = aim([-50, 62, 260], [10, 88, 660], 0, { f: X * (1.35 + 0.4 * wd) }); at = { x: 10, y: 0, z, yaw: 0 }; pose = carry(stepping); under = () => { for (let i = 0; i < 9; i++) { const pz = G - 30 - i * 56; if (pz > z + 14) footprint(c, P, 10 + (i % 2 ? 13 : -13), pz, 1, i % 2 ? 1 : -1, '#7dffb2', 0.85 * rise(t, 14 + i * 0.52, 15 + i * 0.52)); } }; }
    else { gem = 0; P = aim([12, 166, 268], [0, 171, 352], 0, { f: X * (2.1 + 0.4 * wd) }); at = { x: 0, y: 0, z: 350, yaw: 0.12 }; pose = { ...rig.poses.stand, head: [-0.12 * rise(t, 18.6, 19.6), 0, 0] }; }
    const fw = [-sin(at.yaw), -cos(at.yaw)], hand = [at.x + fw[0] * 34, 96, at.z + fw[1] * 34];
    const L = night({ amb: 0.46, points: n === 4 ? [{ at: [-60, 230, 250], col: '#cfe4ff', power: 0.8, reach: 170 }, { at: [50, 90, 280], col: '#ffc98f', power: 0.35, reach: 120 }] : [{ at: [...hand], col: '#ffe9bf', power: 0.75, reach: 170, aim: [fw[0], -0.25, fw[1]], cone: 0.5, edge: 0.3 }, ...(n === 2 ? [{ at: [120, 150, G - 90], col: '#ffd9a8', power: 1, reach: 290 }] : [])] });
    extra.push({ d: space.depthKey(P, [at.x, 90, at.z]), draw: () => { guard.shadow(c, P, at, pose, L, { a: 0.4 }); const o = guard.draw(c, P, at, idle(pose, t, 3, 0.4), t, { L }); if (n < 2 || n === 3) { const h = P.proj(hand); if (h) bloom(c, h[0], h[1], 16 * P.f / h[2], '#ffe9bf', 0.8); }
      const y = n === 3 ? rise(t, 16.8, 18.2) : n === 4 ? 1 : 0; if (o && y > 0 && o.joints.head) for (const s of [-1, 1]) { const e = P.proj([at.x + s * 3.4 * cos(at.yaw) - 10 * sin(at.yaw), 172.2, at.z - 11 * cos(at.yaw)]); if (e) { bloom(c, e[0], e[1], (n === 4 ? 3.4 : 4) * P.f / e[2], '#ffe14a', y); } } } });
    hall(c, P, t, { L, X, Y, gem, extra, back: n === 2 ? 560 : 40, under: () => { if (n !== 2 && n !== 4) spill(c, P, [at.x + fw[0] * 150, 0.4, at.z + fw[1] * 150], 80, '#ffe2b0', 0.4); under?.(); } });
    // the camera's own look: a cool grade, lines, darker corners, and its caption
    c.save(); c.globalCompositeOperation = 'multiply'; full(c, X, Y, '#b4dcd6'); c.restore();
    for (let y = -Y; y < Y; y += 9) box(c, -X, y, 2 * X, 2.6, 'rgba(0,10,20,.16)');
    const g = c.createRadialGradient(0, 0, min(X, Y) * 0.6, 0, 0, hypot(X, Y) * 1.02); g.addColorStop(0, 'rgba(0,4,12,0)'); g.addColorStop(1, 'rgba(0,4,12,.72)'); full(c, X, Y, g);
    const k = X / 500, sec = floor(t), m = 34 * k, cut = min(...[0, 4.6, 9, 14, 18.4].map(q => abs(t - q)));
    text(c, -X + m, -Y + m + 26 * k, 'CAM ' + (n + 1), 34 * k, white, { weight: 900 }); text(c, X - m, -Y + m + 26 * k, '21:0' + (4 + floor(sec / 60)) + ':' + String(sec + 12).padStart(2, '0'), 30 * k, white, { align: 'right' });
    if (tf < FROZEN) { disc(c, -X + m + 10 * k, Y - m - 10 * k, 9 * k, '#ff4b5c'); text(c, -X + m + 30 * k, Y - m, 'REC', 28 * k, white); } else { box(c, -X + m, Y - m - 26 * k, 9 * k, 28 * k, white); box(c, -X + m + 17 * k, Y - m - 26 * k, 9 * k, 28 * k, white); text(c, -X + m + 42 * k, Y - m, 'PAUSED', 28 * k, white); }
    if (cut < 0.16 && tf < FROZEN) box(c, -X, lerp(-Y, Y, frac(t * 5)), 2 * X, 60 * k, 'rgba(180,220,255,.22)');
  }

  // A page of the file: paper, a heading, a photo (a picture, or none) and handwriting under it.
  function pageOf(head, col, photo, notes, no) {
    return texture(PW * 2.4, PH * 2.4, c => {
      c.scale(2.4, 2.4); c.drawImage(paper, 0, 0, PW, PH);
      for (const x of [85, 205]) { disc(c, x, 9, 3.4, '#3a2a1a'); }
      box(c, 20, 17, 250, 15, col); text(c, 26, 28.5, head, 11, white, { weight: 900 }); if (no) text(c, 264, 28.5, no, 10, white, { align: 'right' });
      if (photo) { c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 8; c.shadowOffsetY = 4; box(c, PHOTO.x - 5, PHOTO.y - 3, PHOTO.w + 10, PHOTO.h + 8, '#fbfaf5'); c.restore(); c.drawImage(photo, PHOTO.x, PHOTO.y, PHOTO.w, PHOTO.h); line(c, [[PHOTO.x + 152, PHOTO.y - 10], [PHOTO.x + 152, PHOTO.y + 12], [PHOTO.x + 160, PHOTO.y + 12], [PHOTO.x + 160, PHOTO.y - 14], [PHOTO.x + 148, PHOTO.y - 14], [PHOTO.x + 148, PHOTO.y + 6]], '#9aa4b6', 1.8); }
      notes.forEach((s, i) => { c.save(); c.translate(26, 351 + i * 15); c.rotate(-0.012); text(c, 0, 0, s, 12.5, i ? '#2d3f8a' : '#22306e', { font: '"Segoe Print","Comic Sans MS",cursive', weight: 600 }); c.restore(); });
    });
  }
  // A still of a scene, for a photo: the picture is cut to the photo's shape from a window X by Y.
  const still = (X, Y, paintIt) => texture(560, round(560 * Y / X), (c, w) => { c.scale(w / (2 * X), w / (2 * X)); c.translate(X, Y); paintIt(c, X, Y); });
  const EVID = PHOTO.h / PHOTO.w;
  let firstPage;
  const pageOne = () => firstPage ||= pageOf('SECURITY FEED', police, still(500, 500 * EVID, (c, X, Y) => feed(c, X, Y, FROZEN + 1)), ['Museum guard. Or is he?', 'Look at everything again.'], '1');

  // ---- Act 1: The Feed (50 s). The key switches the recorder on; the robbery; the frame freezes and prints. ----
  async function charge({ rotor }) {
    const sc = theatre(), { X, Y, k, place, vector } = sc, D = layout(X, Y), rect = rotor.getBoundingClientRect(), S = D.S;
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y], key = vector(root.SentaiKeys.renderKey('dekaranger', 'after'), -120, -106, 240, 545);
    const box1 = deck(D), monitor = join(move(block(S.w + 44, S.h + 44, 60, mats.paint('#2c3648'), { bevel: 14 }), { at: [0, S.y - 22, 674] }), move(block(120, S.y - 110, 50, mats.paint('#222a3a'), { bevel: 5 }), { at: [0, 112, 690] }));
    const rim = join(...[-1, 1].map(s => move(block(9, S.h + 14, 8, steel, { bevel: 3 }), { at: [s * (S.w / 2 + 4), S.y - 7, 640] })), ...[0, S.h].map(y => move(block(S.w + 16, 9, 8, steel, { bevel: 3 }), { at: [0, S.y + y - 4.5, 640] })));
    const T0 = 8.6, printAt = 31.2, landed = 39.4;
    let last;
    await play(sc, 50000, (b, c, t) => {
      last = [b, c];
      const s = dolly([[0, { ...D.key, at: [D.key.at[0], D.key.at[1], D.key.at[2] - 120] }], [0.4, D.key, 3.6], [5.6, D.feed, 3.2], [printAt - 0.6, D.print, 2.6], [36.4, { ...D.print, at: [156, 420, -260], to: [156, 0, 120] }, 2.4], [38.6, D.open, 3.4]], t), P = lens(s), side = t > printAt - 0.6;
      const on = rise(t, 7.4, 8.8), lamp = rise(t, 0, 2.4), L = deskLamps(lamp, on), show = rise(t, 0, 1.2);
      b.globalAlpha = c.globalAlpha = show;
      backWall(b, P, X, Y); deskTop(b, P, L, side ? -860 : 300);
      if (side) { folder(b, P, L); formPage(b, P, L, 0); cuffsAtRest(b, P, D, L); }
      if (P.proj([0, 60, 640])) {
        draw(b, P, box1.body, {}, L); draw(b, P, monitor, {}, L);
        // the screen: dark glass, then the feed warming up from its middle
        const [tl, tr, bl, br] = [[-1, 1], [1, 1], [-1, 0], [1, 0]].map(([x, y]) => P.proj([x * S.w / 2, S.y + y * S.h, 641])?.slice(0, 2));
        if (tl && tr && bl && br) {
          poly(b, [tl, tr, br, bl], fade(b, ...tl, ...br, '#1a2436', '#0a0f1a', '#05070d'));
          if (on > 0 && !side) { window2d(b, tl, tr, bl, 1000, 1000 * S.h / S.w, x => { x.globalAlpha *= on; feed(x, 500, 500 * S.h / S.w, max(0, t - T0)); }); }
          else if (side) { shotOfFeed ||= still(500, 500 * S.h / S.w, (x, A, B) => feed(x, A, B, FROZEN + 1)); pin(b, P, [[-S.w / 2, S.y, 641], [S.w / 2, S.y, 641], [S.w / 2, S.y + S.h, 641], [-S.w / 2, S.y + S.h, 641]], shotOfFeed, { nu: 5, nv: 6 }); }
          poly(b, [mixP(tl, tr, 0.06), mixP(tl, tr, 0.3), mixP(bl, br, 0.02), mixP(mixP(tl, tr, 0), bl, 0.3)], rgba(white, 0.045));
          draw(b, P, rim, {}, L);
        }
        const lit = [0, 1, 2, 3, 4].map(i => rise(t, 6 + i * 0.32, 6.4 + i * 0.32));
        if (!side) { // the deck's front hides the blade once the key is down
          c.save();
          const a = P.proj([D.seat[0] - 70, 116, 559]), z = P.proj([D.seat[0] + 70, -40, 559]); c.beginPath(); c.rect(a[0], a[1], z[0] - a[0], z[1] - a[1]); c.clip(); draw(c, P, box1.body, {}, L); c.restore();
        }
        deckFront(side ? b : c, P, D, lit, t, gate(t, printAt - 0.4, printAt, landed - 3, landed - 2));
      }
      if (D.wide || side) { const lp = { at: [D.wide ? -560 : -330, 0, side ? 300 : 440] }; draw(b, P, lampObj, lp, L); if (D.wide) { shadow(b, P, mug, { at: [560, 0, 300] }, L, { from: L.points[0].at, size: 30, a: 0.5 }); draw(b, P, mug, { at: [560, 0, 300] }, L); } }
      // the page comes out of the deck, slides down the desk and lands in the file
      const out = PH * phase(t, printAt, printAt + 4.6) + (559 + PH / 2 - PH) * ease(phase(t, printAt + 4.9, landed));
      if (side && out > 0) {
        const near = 559 - out, fly = phase(t, printAt + 4.9, landed), top = min(559, near + PH), v0 = 1 - (top - near) / PH;
        const lift = z => 5 + 24 * clamp((z - 470) / 89, 0, 1) * (1 - fly) + 26 * sin(fly * PI) * (0.4 + 0.6 * clamp((z - near) / PH, 0, 1));
        const src = pageOne(), cut = v0 > 0 ? (pageCut ||= texture(src.width, src.height, () => {})) : src;
        const p = (u, v) => { const z = lerp(top, near, v); return [10 + PW * u, lift(z), z]; };
        // while it prints, only the part already out is on the sheet
        if (v0 > 0) { const cc = cut.getContext('2d'); cc.clearRect(0, 0, cut.width, cut.height); cc.drawImage(src, 0, v0 * src.height, src.width, (1 - v0) * src.height, 0, 0, cut.width, cut.height); }
        shade(b, P, 10, 10 + PW, near, top, 0.4); sheet(b, P, p, cut, { nu: 6, nv: 12, L });
      }
      // the key: from its place on the page into the recorder, a quarter turn, then it stays, lit
      const a = P.proj(D.seat), go = rise(t, 0.6, 3.0), press = rise(t, 3.3, 4.0), spin = rise(t, 4.4, 5.4), z = a ? 0.42 * P.f / a[2] : 0;
      if (a && !side) {
        const seat = [a[0], a[1] - (1 - press) * 62 * P.f / a[2]], away = rise(t, 29.2, 30.5), p0 = curve(start, [(start[0] + seat[0]) / 2, min(start[1], seat[1]) - 200], seat, go), p = [p0[0] + away * away * (X + 260 - p0[0]), p0[1] - 420 * away], kz = lerp(rect.width / 240 / k, z, go), turned = abs(cos((spin - rise(t, 28.6, 29.2)) * PI));
        place(key, ...p, kz, 0, 1); key.setAttribute('transform', key.getAttribute('transform') + ' scale(' + max(0.06, turned) + ' 1)');
        for (let i = 0; i < 5; i++) { const l = rise(t, 6 + i * 0.32, 6.4 + i * 0.32); if (l > 0) bloom(c, p[0] + kz * (i - 2) * 22, p[1] + kz * 80, 30 * kz, team[i], 0.8 * l); }
        const click = phase(t, 5.3, 6.1); if (click > 0 && click < 1) ring(c, p[0], p[1], 60 + 150 * click, rgba(orange, 0.7 * (1 - click)), 5 * (1 - click) + 1);
      } else place(key, 0, 0, 0.001, 0, 0);
      if (t > 49.94) b.globalAlpha = c.globalAlpha = 1;
    }).finished;
    if (last) keep(...last);
  }
  let shotOfFeed, pageCut;
  const mixP = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  // A sheet's soft shadow on whatever it lies over.
  function shade(c, P, x0, x1, z0, z1, a, h = 4.2, d = 8) { for (const e of [d, d * 0.6, d * 0.25]) space.face(c, P, [[x0 - e * 0.2, h, z0 - e], [x1 + e, h, z0 - e], [x1 + e, h, z1 + e * 0.2], [x0 - e * 0.2, h, z1 + e * 0.2]], rgba(black, a / 3)); }
  let formPic;
  // The suspect form on the file's left side, with the first n overlays laid on it.
  function formPage(c, P, L, n, o = {}) {
    formPic ||= texture(PW * 2.4, PH * 2.4, x => {
      x.scale(2.4, 2.4); x.drawImage(paper, 0, 0, PW, PH); box(x, 20, 17, 250, 15, ink); text(x, 26, 28.5, 'SUSPECT: UNKNOWN', 11, white, { weight: 900 });
      for (let i = 0; i <= 6; i++) { const y = 46 + i * 53; line(x, [[20, y], [270, y]], rgba('#22306e', i ? 0.28 : 0.6), i % 2 ? 0.7 : 1.2); text(x, 24, y - 3, (3 - i * 0.5).toFixed(1) + ' m', 8, rgba('#22306e', 0.7)); }
      for (let i = 0; i < 5; i++) { x.strokeStyle = rgba(team[CLUES[i][0]], 0.8); x.lineWidth = 1.4; x.strokeRect(14 + i * 53, PH - 22, 48, 16); }
    });
    shade(c, P, -300, -10, -PH / 2, PH / 2, 0.35);
    sheet(c, P, (u, v) => pageAt(-1, PW * u, PH * v, 4), formPic, { nu: 6, nv: 7, L });
    if (o.alive > 0) { c.save(); c.globalAlpha *= o.alive; sheet(c, P, (u, v) => pageAt(-1, PW * u, PH * v, 4.4), overlays().portrait, { nu: 5, nv: 6, alpha: true }); c.restore(); }
    const at = (x, y) => { const p = P.proj(pageAt(-1, x, y, 5)); return p && [p[0], p[1], P.f / p[2]]; };
    for (let i = 0; i < n; i++) overlay(c, i, at, 1, 1, 0.35);
  }

  // ---- The evidence: five photos that come alive when the camera is over them. Each draws in stage units; X and Y are the
  // photo's half sizes, sx and sy the part a phone or a wide window is sure to show. t runs 0 to about 4 s. ----
  const maskOf = (fig, pose) => { const pic = texture(PW * 2, PH * 2, c => { c.scale(2, 2); for (const p of fig.parts({}, pose, 1)) for (const f of faces(c, square, p.M, p.place, flatLight, { look: new Proxy({}, { get: () => blackM }), detail: false })) f.draw(); }); return pic; };
  const blackM = mats.glow('#000000');
  let guardMask;
  const shadeMat = mats.plastic('#f2c531'), numberOf = n => (c, at, o) => { const p = at(0.5, 0.24); text(c, p[0], p[1], String(n), o.px * 0.72, '#14161c', { align: 'center', weight: 900 }); };
  const tent = n => join(move(block(26, 32, 2.4, shadeMat, { bevel: 0.6, sides: { front: { m: shadeMat, d: numberOf(n) } } }), { at: [0, 0, -9], turn: [0.32, 0, 0] }), move(block(26, 32, 2.4, shadeMat, { bevel: 0.6 }), { at: [0, 0, 9], turn: [-0.32, 0, 0] }));
  const tents = [1, 2, 3, 4].map(tent);
  const scenes = [
    // 1. The shadow. He stands by the wall; as the lamp swings round, his shadow keeps its horns.
    (c, X, Y, t, sx, sy) => {
      const s = min(2 * sx / 262, 2 * sy / 372), P = aim([130, 158, G + 10], [-HW, 166, G + 25], 0, { f: s * 470 }), swing1 = rise(t, 0.4, 2.3), L = night({ amb: 0.5, points: [{ at: [60, 120 + 60 * swing1, lerp(G + 260, G - 150, swing1)], col: '#ffe2b0', power: 1.5, reach: 330 }] });
      guardMask ||= maskOf(guard, rig.poses.stand);
      hall(c, P, t, { L, X, Y, bare: true, back: 560, under: () => {
        const at = (z, y, h, sk) => [[-HW + 1.5, y, z - h * 0.372], [-HW + 1.5, y, z + h * 0.372], [-HW + 1.5, y + h, z + h * 0.372 + sk], [-HW + 1.5, y + h, z - h * 0.372 + sk]];
        for (const d of [-1.6, 0, 1.6]) for (const [m, a, q] of [[guardMask, 1 - rise(t, 1.0, 1.9), at(lerp(G - 100, G + 20, swing1) + d, 6, 300, -60 * (1 - swing1))], [overlays().mask, rise(t, 1.1, 2.2), at(lerp(G - 60, G + 46, swing1) + d, 6 - 60 * (1 - swing1), 330, -40 * (1 - swing1))]]) if (a > 0.01) { c.save(); c.globalAlpha *= a * 0.46; pin(c, P, q, m, { nu: 5, nv: 5, alpha: true }); c.restore(); }
      }, extra: [{ d: 400, draw: () => { const p = { x: -236, y: 0, z: G - 78, yaw: -PI / 2 + 0.3 }; guard.draw(c, P, p, idle('stand', t, 2, 0.6), t, { L }); } }] });
      const u = rise(t, 2.4, 3.9), h = 330; overlay(c, 0, (x, y) => { const p = P.proj([-HW + 3, 6 + h * (1 - y / PH), G + 46 + (x / PW - 0.5) * h * 0.744]); return p && [p[0], p[1], h / PH * P.f / p[2]]; }, u, 1, 0);
    },
    // 2. The footprints. A violet lamp passes along the floor: shoes, and then not shoes.
    (c, X, Y, t, sx) => {
      const go = 330 * ease(phase(t, 0, 3.8)), P = aim([-40, 210, 150 + go], [6, 0, 350 + go], 0, { f: sx * 1.5 }), lampZ = 250 + 560 * phase(t, 0.2, 3.7), L = lamps({ sky: '#6a74c0', ground: '#302050', amb: 0.24, rim: '#b9a0ff', points: [{ at: [10, 90, lampZ], col: '#8a5bff', power: 1.5, reach: 150 }, { at: [-60, 260, 200 + go], col: '#8fb0ff', power: 0.5, reach: 320 }] });
      full(c, X, Y, '#070612'); sheet(c, P, (u, v) => [lerp(-HW, HW, u), 0, lerp(1500, 60 + go, pow(v, 0.7))], floorPart(), { nu: 8, nv: 14, L });
      spill(c, P, [10, 0.5, lampZ], 120, '#7a4bff', 0.6);
      for (let i = 0; i < 12; i++) {
        const z = 230 + i * 58, a = rise(lampZ, z - 60, z + 10), s = i % 2 ? 1 : -1, x = 10 + s * 17, u = clamp((i - 3) / 2, 0, 1);
        if (i < 4) { const q = Array.from({ length: 18 }, (_, k) => { const an = k * tau / 18, sn = sin(an); return P.proj([x + cos(an) * (sn > 0 ? 8.4 : 6.4), 0.6, z + sn * 19 + (sn < 0 ? -1 : 0)]); }); if (q.every(Boolean) && a > 0) { glow(c, q[4][0], q[4][1], 40 * P.f / q[4][2], '#7dffb2', 0.3 * a); poly(c, q, rgba('#7dffb2', 0.75 * a)); space.seg(c, P, [x - 7, 0.8, z - 3], [x + 7, 0.8, z - 3], '#1c1a44', 3 * P.f / 300); } } else footprint(c, P, x, z, 1 + 0.5 * u, s, '#7dffb2', 0.95 * a);
      }
      const it = [[-46, 262, 0], [62, 410, 1], [-52, 560, 2], [66, 690, 3]].map(([x, z, i]) => { const p = { at: [x, 0, z], turn: [0, -x * 0.006, 0] }; shadow(c, P, tents[i], p, L, { from: [10, 90, lampZ], size: 8, a: 0.5 }); return item(c, P, tents[i], p, L); }); paint(it);
      const m = rise(t, 2.9, 3.6); if (m > 0) { const a = [36, 1, 626], z1 = 626 + 58 * m; space.seg(c, P, a, [36, 1, z1], white, 3.4); for (let i = 0; i <= 6 * m; i++) space.seg(c, P, [32, 1, 626 + i * 9.6], [i % 3 ? 38 : 42, 1, 626 + i * 9.6], white, 2.4); }
    },
    // 3. The handprint. Down among the ridges of one finger, where every turn is a mark to match.
    (c, X, Y, t, sx) => {
      const dn = rise(t, 0.1, 1.5) * (1 - rise(t, 2.9, 4)), an = 0.5 * t, P = aim([sin(an) * 150 * dn, lerp(820, 96, dn), -lerp(20, 250, dn) + 120 * dn * phase(t, 1, 3.4)], [0, 0, lerp(0, 30, dn)], 0, { f: sx * lerp(2.6, 1.5, dn) });
      full(c, X, Y, fade(c, 0, -Y, 0, Y, '#0a1322', '#101d33', '#0a101c')); const hz = P.horizon; if (dn > 0.2) glow(c, 0, hz, sx * 1.6, '#f4c531', 0.22 * dn);
      // One ridge winding outwards, laid as three strips (foot, side, lit crest) from the far end to the near.
      const dust = rise(t, 0, 0.5), bits = [];
      let was = null;
      for (let k = 14; k < 760; k++) {
        const th = k * 0.115, ang = th % tau, wob = 10 * sin(ang * 2 + 0.6) + 5 * sin(ang * 3 + th * 0.09), rr = th * 3.45 + wob * min(1, th / 20), x = cos(ang) * rr / 1.12, z = 20 + sin(ang) * rr / 0.82, e = hypot(x / 190, z / 262);
        const ok = e < 1 - 0.05 * noise(floor(k / 5)) && noise(floor(k / 7) + 300) > 0.045, now = ok ? [x, z] : null;
        if (was && now) { const v = P.view([x, 6, z]); if (v[2] > 12) bits.push([v[2], was, now, k]); }
        was = now;
      }
      bits.sort((p, q) => q[0] - p[0]);
      const sun = [cos(1.1 + t * 0.25), sin(1.1 + t * 0.25)];
      for (const [d, p, q, k] of bits) {
        const nx = q[1] - p[1], nz = p[0] - q[0], l = hypot(nx, nz) || 1, lit = 0.5 + 0.5 * (nx * sun[0] + nz * sun[1]) / l, g = P.f / d;
        for (const [h, w, col] of [[0, 15.5, '#2a1a08'], [5, 13, tint('#7a4a0c', '#c98a1c', lit)], [10, 9, tint('#c08018', '#ffd860', lit)], [12.5, 3.6, tint('#f2c040', '#fffbe0', lit)]]) {
          const a = P.proj([p[0], h, p[1]]), b = P.proj([q[0], h, q[1]]);
          if (a && b) line(c, [a.slice(0, 2), b.slice(0, 2)], col, w * g * (0.85 + 0.3 * noise(floor(k / 3))));
        }
      }
      for (let i = 0; i < 90; i++) { const p = P.proj([(noise(i + 40) - 0.5) * 420, 10 + 120 * noise(i + 41) + 14 * sin(t + i), (noise(i + 42) - 0.5) * 520]); if (p) disc(c, p[0], p[1], max(0.8, 1.5 * P.f / p[2]), rgba('#ffe9a0', 0.5 * noise(i + 43) * dust)); }
      const mk = [[0, 20], [-52, 70], [48, 92], [84, 10], [-88, -20], [-40, -86], [38, -70], [96, -96], [-98, 120], [10, 158], [-6, -160], [60, 170]]; let last;
      mk.forEach(([x, z], i) => { const u = rise(t, 1.5 + i * 0.15, 1.8 + i * 0.15), p = P.proj([x, 19, z]); if (u <= 0 || !p) { last = null; return; } const r = 13 * P.f / p[2] * (2 - u); if (last) line(c, [last, p.slice(0, 2)], rgba(white, 0.5 * u), 2); ring(c, p[0], p[1], r, rgba('#ff5a4a', u), max(2, r * 0.16)); last = p.slice(0, 2); });
    },
    // 4. The X-ray. One man on the plate, and somebody else folded up inside him.
    (c, X, Y, t, sx, sy) => {
      const on = rise(t, 0, 0.7), g = c.createRadialGradient(0, 0, 0, 0, 0, hypot(X, Y)); g.addColorStop(0, tint('#0a1826', '#3a78a8', on)); g.addColorStop(0.6, tint('#081320', '#1d4a74', on)); g.addColorStop(1, '#06101c'); full(c, X, Y, g);
      const s = min(2 * sx / 250, 2 * sy / 360), at = (x, y) => [(x - PW / 2) * s, (y - 212) * s], bar = lerp(-Y, Y, phase(t, 0.7, 3.2)); guardMask ||= maskOf(guard, rig.poses.stand);
      const stroke = (pts, w, col, a) => { if (pts.length < 2) return; for (const [k, b] of [[2.6, 0.16], [1.5, 0.3], [0.8, 0.9]]) line(c, pts, rgba(col, a * b), w * k * s); }, solidStroke = (pts, w, col) => { if (pts.length < 2) return; line(c, pts, rgba('#3a0a2a', 0.55), w * 1.9 * s); line(c, pts, rgba(col, 0.35), w * 2.8 * s); line(c, pts, col, w * s); line(c, pts, rgba(white, 0.65), w * 0.34 * s); };
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 3; k++) { c.save(); c.globalAlpha = 0.24 * on; c.filter = 'none'; ghost ||= texture(PW * 2, PH * 2, x => { x.drawImage(guardMask, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#5aa0d8'; x.fillRect(0, 0, PW * 2, PH * 2); }); const w = PW * s * (1 + k * 0.02), h = PH * s * (1 + k * 0.012); c.drawImage(ghost, -w / 2, -212 * s * h / (PH * s), w, h); c.restore(); }
      // his own bones
      const cx = PW / 2, bone = (pts, w) => stroke(pts.map(p => at(...p)), w, '#a8dcf8', 0.42 * on);
      bone(Array.from({ length: 9 }, (_, i) => [cx, 135 + i * 12]), 4.2); for (let i = 0; i < 6; i++) for (const q of [-1, 1]) bone(Array.from({ length: 7 }, (_, j) => [cx + q * (24 - abs(i - 2.4) * 1.6) * sin(j / 6 * 1.9), 142 + i * 9 + j * j * 0.28]), 1.7);
      for (const q of [-1, 1]) { bone([[cx + q * 32, 138], [cx + q * 37, 180]], 3.6); bone([[cx + q * 37, 184], [cx + q * 41, 222]], 3); bone([[cx + q * 14, 246], [cx + q * 16, 304]], 4.6); bone([[cx + q * 16, 310], [cx + q * 17, 362]], 3.8); bone([[cx, 236], [cx + q * 16, 242]], 5.4); } bone(Array.from({ length: 15 }, (_, i) => [cx + 14 * cos(i * tau / 14), 107 + 18 * sin(i * tau / 14)]), 2.6);
      // the other one, folded up inside; the bar brings it out
      c.save(); c.globalCompositeOperation = 'source-over'; c.beginPath(); c.rect(-X, -Y, 2 * X, bar + Y); c.clip();
      const inside = ([x, y]) => at(cx + (x - cx) * 0.36, 96 + (y - 40) * 0.72), pk = '#ff8fd0';
      for (const l of overlays().layers[3]) solidStroke(l.map(inside), 2.3, pk);
      for (const q of [-1, 1]) { solidStroke(Array.from({ length: 9 }, (_, i) => { const u = i / 8; return at(cx + q * (9 + 15 * sin(u * 2)), 100 - 34 * u); }), 3.4, pk); for (let j = 0; j < 2; j++) solidStroke([at(cx + q * 30, 146 + j * 24), at(cx + q * 8, 168 + j * 26), at(cx - q * 20, 150 + j * 25)], 2.6, pk); disc(c, ...at(cx + q * 6, 106), 3.4 * s, rgba('#ffe14a', 0.9)); glow(c, ...at(cx + q * 6, 106), 16 * s, '#ffe14a', 0.9); }
      c.restore();
      if (bar < Y) { box(c, -X, bar - 3, 2 * X, 6, rgba('#e8fbff', 0.8)); box(c, -X, bar - 90, 2 * X, 90, fade(c, 0, bar - 90, 0, bar, rgba('#bfe8ff', 0), rgba('#bfe8ff', 0.3))); }
      c.restore(); text(c, -sx + 40, -sy + 90, 'R', 60 * s / 4, rgba('#d6f0ff', 0.8), { weight: 900 });
    },
    // 5. The eye. Closer, sharper, closer, until it isn't a man's eye, and the gallery is still in it.
    (c, X, Y, t, sx, sy) => {
      face0 ||= still(240, 300, (x, A, B) => { const P = aim([4, 170, 262], [0, 171.6, 352], 0, { f: 900 }), L = night({ amb: 0.6, points: [{ at: [-60, 230, 240], col: '#cfe4ff', power: 1, reach: 170 }, { at: [60, 120, 270], col: '#ffc98f', power: 0.6, reach: 120 }] }); hall(x, P, 1, { L, X: A, Y: B, gem: 0, extra: [{ d: 90, draw: () => guard.draw(x, P, { x: 0, y: 0, z: 350, yaw: 0.1 }, 'stand', 0, { L }) }] }); });
      const step = t < 0.5 ? 0 : t < 1.0 ? 1 : t < 1.5 ? 2 : 3, res = [18, 36, 80, 560][step], zoom = lerp(1, 5.2, rise(t, 0.2, 2.3)), eye = rise(t, 1.7, 2.6), w = max(2 * X, 2 * Y * 0.8) * zoom, h = w * 1.25, ox = -w * 0.056 * rise(t, 0.2, 2.2), oy = h * 0.021 * rise(t, 0.2, 2.2);
      if (eye < 1) { const sm = (mosaics[step] ||= texture(res, round(res * 1.25), (x, a, b) => { x.imageSmoothingEnabled = true; x.drawImage(face0, 0, 0, a, b); })); c.save(); c.imageSmoothingEnabled = step === 3; c.drawImage(sm, -w / 2 + ox, -h / 2 + oy, w, h); c.restore(); }
      if (eye > 0) {
        c.save(); c.globalAlpha *= eye; const R = sx * 0.62, turnE = rise(t, 2.5, 3.2), col = tint('#6a4426', '#ffd21f', turnE);
        full(c, X, Y, fade(c, 0, -Y, 0, Y, '#7a5238', '#c08a68', '#6a4430'));
        for (let i = 0; i < 26; i++) { const y = -Y + i * 2 * Y / 25; line(c, Array.from({ length: 12 }, (_, j) => [-X + j * 2 * X / 11, y + 26 * sin(j * 0.9 + i) + (y < 0 ? -1 : 1) * 60 * sin(j / 11 * PI)]), rgba('#3a2014', 0.1), 3); }
        const lid = k => { c.beginPath(); c.moveTo(-sx * 1.02, sx * 0.1); c.bezierCurveTo(-sx * 0.55, -sx * 0.86 * k, sx * 0.5, -sx * 0.9 * k, sx * 1.02, sx * 0.02); c.bezierCurveTo(sx * 0.5, sx * 0.72 * k, -sx * 0.5, sx * 0.76 * k, -sx * 1.02, sx * 0.1); c.closePath(); };
        lid(1.08); c.fillStyle = '#3a1c12'; c.fill(); c.save(); lid(1); c.clip();
        full(c, X, Y, fade(c, 0, -sx * 0.7, 0, sx * 0.7, '#a89a90', '#f4eee4', '#c9bcae')); glow(c, 0, 0, R * 1.5, '#2a1408', 0.35); disc(c, 0, 0, R, deep(col, 0.7));
        for (let i = 0; i < 170; i++) { const a = i * tau / 170 + noise(i) * 0.03, r1 = R * (0.94 - 0.1 * noise(i + 5)), r0 = R * (0.3 + 0.16 * noise(i + 2)); line(c, [[cos(a) * r0, sin(a) * r0], [cos(a + 0.03) * (r0 + r1) / 2, sin(a + 0.03) * (r0 + r1) / 2], [cos(a) * r1, sin(a) * r1]], rgba(i % 3 ? light(col, 0.3 * noise(i + 8)) : deep(col, 0.35), 0.85), 3 + 5 * noise(i + 3)); }
        c.beginPath(); c.ellipse(0, 0, R * lerp(0.36, 0.09, turnE), R * lerp(0.36, 0.74, turnE), 0, 0, tau); c.fillStyle = '#050305'; c.fill();
        // what he is looking at: the hall's window, and the case that is empty
        c.save(); c.globalAlpha *= 0.75; c.beginPath(); c.arc(0, 0, R * 0.97, 0, tau); c.clip(); const rx = -R * 0.38, ry = -R * 0.36, rw = R * 0.44; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const f = q => q + 0.1 * q * q, x0 = rx + rw * f(i / 4), y0 = ry + rw * 1.1 * f(j / 4); poly(c, [[x0, y0], [x0 + rw * 0.21, y0 + 6], [x0 + rw * 0.21, y0 + rw * 0.25], [x0, y0 + rw * 0.24]], rgba('#dcebff', 0.8)); } for (const [x0, k] of [[R * 0.3, 1], [R * 0.52, 0.8]]) poly(c, [[x0, R * 0.28], [x0 + R * 0.14 * k, R * 0.26], [x0 + R * 0.15 * k, R * 0.44], [x0 + 4, R * 0.47]], rgba('#ffd9a8', 0.5)); c.restore();
        disc(c, R * 0.36, -R * 0.42, R * 0.07, rgba(white, 0.85)); if (turnE > 0) glow(c, 0, 0, R * 1.5, '#ffd21f', 0.35 * turnE); box(c, -X, -sx, 2 * X, sx * 0.62, fade(c, 0, -sx * 0.85, 0, -sx * 0.32, 'rgba(20,6,4,.75)', 'rgba(20,6,4,0)')); c.restore();
        for (let i = 0; i < 40; i++) { const u = i / 39, x = lerp(-sx * 0.95, sx * 0.95, u), y = -sx * 0.63 * sin(u * PI) * 1.04 + sx * 0.05, l = sx * (0.12 + 0.06 * noise(i)); line(c, [[x, y], [x + (u - 0.5) * l * 0.9, y - l * 0.8], [x + (u - 0.5) * l * 1.8, y - l]], rgba('#160a06', 0.9), 7 - 5 * abs(u - 0.5)); }
        c.restore();
      }
      const fr = gate(t, 0.1, 0.3, 1.8, 2.2); if (fr > 0) { const q = sx * lerp(0.86, 0.5, frac(min(t, 1.49) / 0.5)); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) line(c, [[a * q, b * (q - 70)], [a * q, b * q], [a * (q - 70), b * q]], rgba(white, 0.9 * fr), 6); text(c, 0, q + 62, 'ENHANCE x' + [1, 2, 4, 8][step], 44, rgba(white, fr), { align: 'center', weight: 900 }); }
    }
  ];
  let ghost, face0; const mosaics = [];
  const NOTES = [['That is not his shadow.', 'Two extra arms?'], ['Shoes to here. Then these.', 'Three toes. 31 cm.'], ['Four fingers. No match', 'with anyone on Earth.'], ['Somebody is folded up', 'inside the guard.'], ['He is looking at the hall.', 'He is on duty tonight!']];
  const HEADS = ['EVIDENCE 1: THE SHADOW', 'EVIDENCE 2: THE FLOOR', 'EVIDENCE 3: THE GLASS', 'EVIDENCE 4: THE X-RAY', 'EVIDENCE 5: THE FACE'], LONG = 4.1;
  let evid = [];
  // The page for clue i with its photo as the scene stands at the start (0) or the end (1).
  function evidence(i, end, D, X, Y) {
    const key = i * 2 + end;
    if (evid.size !== D.fill) { evid = []; evid.size = D.fill; }
    return evid[key] ||= pageOf(HEADS[i], deep(team[CLUES[i][0]], 0.12), still(125 * D.fill, 146 * D.fill, (c, A, B) => scenes[i](c, A, B, end ? LONG : 0, X, Y)), NOTES[i], String(i + 2));
  }
  // Work that is done ahead, one piece a frame, so no single frame carries it all.
  const prep = (jobs, i) => { if (i < jobs.length) try { jobs[i](); } catch (e) { root.console?.warn?.('Dekaranger: could not prepare a picture', e); } };

  // ---- Act 2: The Evidence (56 s). Through the file page by page; the overlays build the culprit's portrait. ----
  const S1 = 2.4, STEP = 7.9, FIN = S1 + 5 * STEP;
  const stampObj = (() => { const w = mats.paint('#6a3b20', { spec: 0.8 }); return join(lathe([[0, 0], [100, 0], [104, 4], [104, 12], [98, 18], [30, 24], [0, 24]], 30, mats.metal('#59626f')), lathe([[0, 22], [20, 24], [15, 44], [17, 78], [30, 100], [30, 116], [16, 128], [0, 130]], 20, w)); })();
  function verdict(c, P, u, a = 1) { // the court's circle, pressed into the paper
    if (u <= 0 || a <= 0) return;
    for (const [r, w] of [[98, 13], [82, 3]]) for (let k = 0; k < 64; k++) { if (noise(k * 3 + r) < 0.07) continue; const q = [[r - w / 2, k], [r - w / 2, k + 1.08], [r + w / 2, k + 1.08], [r + w / 2, k]].map(([R, j]) => P.proj(pageAt(-1, PW / 2 + R * cos(j * tau / 64), 196 + R * sin(j * tau / 64), 6))); if (q.every(Boolean)) poly(c, q, rgba('#ff5a2e', (0.72 + 0.25 * noise(k + r)) * a)); }
  }
  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y } = sc, D = layout(X, Y), PX = 125 * D.fill, PY = 146 * D.fill;
    for (const p of pieces) p.style.visibility = 'hidden';
    const over1 = D.above(155, 11, D.fill), formShot = D.above(-155, 0, min(2 * X / 326, 2 * Y / 430)), rest = D.wide ? { at: [170, 560, -640], to: [150, 0, -20], f: 1100 } : { at: [92, 470, -690], to: [88, 0, -205], f: 1230 };
    const keys = [[0, D.open]];
    for (let i = 0; i < 5; i++) { const s = S1 + i * STEP; keys.push([s + 0.1, over1, 1.4], [s + 5.1, D.open, 1.1], [s + 5.9, D.form, 0.95]); if (i < 4) keys.push([s + 7.0, D.open, 1.0]); }
    keys.push([FIN + 0.1, formShot, 1.5], [FIN + 7.6, rest, 2.8]);
    const jobs = [0, 1, 2, 3, 4].flatMap(i => [() => evidence(i, 0, D, X, Y), () => evidence(i, 1, D, X, Y)]); let done = 0, first = true;
    const flip = i => i < 0 ? [1.2, 2.5] : [S1 + i * STEP + 6.5, S1 + i * STEP + 7.8];
    const job = play(sc, duration, (b, c, ms) => {
      const t = ms * 56 / (duration / 1000); if (first) { first = false; release(); }
      if (done < jobs.length) prep(jobs, done++);
      const i = clamp(floor((t - S1) / STEP), 0, 4), s = S1 + i * STEP, u = t - s, live = t < FIN && t > S1 ? gate(u, 1.35, 1.6, 5.1, 5.25) : 0;
      if (live >= 1) { scenes[i](b, PX, PY, clamp(u - 1.3, 0, LONG), X, Y); caption(c, X, Y, i, gate(u, 1.6, 2.0, 4.7, 5.1)); return; }
      const P = lens(dolly(keys, t)), dim = 1 - 0.93 * rise(t, 53.4, 55.8), warm = 1 + 0.25 * rise(t, FIN + 1.5, FIN + 4), L = deskLamps(dim * warm, 0.4 * dim); L.amb = 0.3 * dim + 0.02;
      const thump = gate(t, FIN + 5.6, FIN + 5.64, FIN + 5.7, FIN + 6.3) * 7; if (thump) for (const x of [b, c]) x.translate(sin(t * 70) * thump, cos(t * 61) * thump);
      backWall(b, P, X, Y); if (dim < 1) full(b, X, Y, rgba('#05060c', 1 - dim)); deskTop(b, P, L); const far = P.proj([0, 60, 640]); if (far && far[1] > -Y * 1.5) { draw(b, P, deck2(D), {}, L); deckFront(b, P, D, [dim, dim, dim, dim, dim], t); }
      folder(b, P, L); cuffsAtRest(b, P, D, L);
      const landed = [0, 1, 2, 3, 4].filter(j => t > S1 + j * STEP + 6.95).length;
      formPage(b, P, L, landed, { alive: 0.96 * rise(t, FIN + 1.8, FIN + 4.2) });
      if (t > FIN + 2.4) { const e = overlays().head, op = rise(t, FIN + 2.6, FIN + 4.4) * dim; for (const q of [-1, 1]) { const p = P.proj(pageAt(-1, e[0] + q * 11.5, e[1] + 1, 6)); if (p) bloom(b, p[0], p[1], 15 * P.f / p[2], '#ffe14a', op); } }
      // the pages on the right: turned ones lie past the rings, the current one on top
      const n = [-1, 0, 1, 2, 3].filter(j => t > flip(j)[0]).length, cur = n - 1; // page being shown (-1 the feed page)
      const picOf = j => j < 0 ? pageOne() : evidence(j, t > S1 + j * STEP + 3 ? 1 : 0, D, X, Y), turning = cur >= 0 && t < flip(cur - 1)[1];
      if (n > (turning ? 1 : 0)) { shade(b, P, 10, 300, 200, 550, 0.4, 2); sheet(b, P, (x, v) => [10 + PW * x, 5 + 7 * sin(v * PI), 195 + 360 * v], paper, { nu: 4, nv: 5, L }); }
      shade(b, P, 10, 300, -PH / 2, PH / 2, 0.35); sheet(b, P, (x, v) => pageAt(1, PW * x, PH * v, 4), picOf(cur), { nu: 8, nv: 9, L });
      if (live > 0) { b.save(); b.globalAlpha *= live; scenes[i](b, PX, PY, clamp(u - 1.3, 0, LONG), X, Y); b.restore(); }
      if (turning) {
        const [f0, f1] = flip(cur - 1), p = phase(t, f0, f1), a0 = PI * ease(clamp(p * 1.25 - 0.25, 0, 1)), a1 = PI * ease(min(1, p * 1.25)), bend = (a1 - a0) || 1e-4;
        sheet(c, P, (x, v) => { const an = a0 + bend * v; return [10 + PW * x, 6 + PH * (cos(a0) - cos(an)) / bend, PH / 2 - PH * (sin(an) - sin(a0)) / bend]; }, picOf(cur - 1), { nu: 6, nv: 14, back: paper, L });
      }
      draw(b, P, prongs, {}, L);
      // the overlay lifts off the photo, drawing itself, and crosses to the suspect's page
      if (t > S1 && t < FIN && u > 5.15 && u < 6.96) {
        const g = ease(phase(u, 5.75, 6.95)), hgt = 6 + 95 * sin(PI * phase(u, 5.15, 6.95));
        overlay(c, i, (x, y) => { const q = P.proj([lerp(10, -300, g) + x, hgt + 0.12 * (x - PW / 2) * sin(PI * g), PH / 2 - y]); return q && [q[0], q[1], P.f / q[2]]; }, rise(u, 5.15, 6.2), 1, 1);
      }
      // the portrait is whole: the court answers with its circle
      const hit = FIN + 5.6; verdict(b, P, t > hit ? 1 : 0, 1);
      const st = t - (hit - 0.75);
      if (st > 0 && st < 2.6) {
        const dn = ease(phase(st, 0, 0.75)), up = ease(phase(st, 1.05, 2.4)), y = 6 + 230 * (1 - dn) + 260 * up, at = [-155 + 190 * (1 - dn) + 330 * up, y, -1 - 70 * (1 - dn)];
        shadow(b, P, stampObj, { at }, L, { from: L.points[0].at, size: 40, a: 0.5, level: 5 }); draw(c, P, stampObj, { at, turn: [0, 0, -0.25 * (1 - dn) - 0.3 * up] }, L);
        const pf = phase(t, hit, hit + 0.9); if (pf > 0 && pf < 1) for (let k = 0; k < 26; k++) { const a = k * tau / 26, r = 104 + 46 * ease(pf) * (0.6 + noise(k)), q = P.proj([-155 + cos(a) * r, 8 + 8 * pf, -1 + sin(a) * r]); if (q) disc(c, q[0], q[1], (5 + 6 * noise(k + 4)) * P.f / q[2] * (0.6 + pf), rgba('#e8d8b8', 0.35 * (1 - pf))); }
      }
      // last thing seen before the lamp goes: a slow glint on the cuffs
      const gl = gate(t, 51.6, 52.6, 54.4, 55.8); if (gl > 0) for (const q of [-68, 68]) { const p = P.proj([D.cuffs[0] + q + 26, 26, D.cuffs[2] - 34]); if (p) { bloom(c, p[0], p[1], 34 * gl, '#ffe9a8', 0.9 * gl); for (const a of [0.4, 1.97]) line(c, [[p[0] - cos(a) * 70 * gl, p[1] - sin(a) * 70 * gl], [p[0] + cos(a) * 70 * gl, p[1] + sin(a) * 70 * gl]], rgba('#fff4cf', 0.7 * gl), 2.4); } }
      const out = rise(t, 54.4, 56); if (out > 0) full(c, X, Y, rgba('#05060c', out));
    }, () => { for (const p of pieces) p.style.visibility = ''; });
    return job.stop;
  }
  let deckMade; const deck2 = D => { if (deckMade?.wide !== D.wide) deckMade = { ...deck(D).body, wide: D.wide }; return deckMade; };
  // A clue's name, low on the picture, in its officer's colour.
  function caption(c, X, Y, i, a) {
    if (a <= 0) return;
    const col = team[CLUES[i][0]], w = X * (X > Y ? 0.62 : 1.24), y = Y * (X > Y ? 0.8 : 0.78); c.save(); c.globalAlpha *= a;
    poly(c, [[-w / 2, y - 52], [w / 2, y - 52], [w / 2 - 26, y + 40], [-w / 2 - 26, y + 40]], 'rgba(6,9,18,.78)'); poly(c, [[-w / 2, y - 52], [-w / 2 + 20, y - 52], [-w / 2 - 6, y + 40], [-w / 2 - 26, y + 40]], col); text(c, 0, y + 14, CLUES[i][1], 54, white, { align: 'center', weight: 900 }); c.restore();
  }

  // ---- Act 3: The Arrest (54 s). The overlays are held up to the guard on his round, and they fit; five lamps close
  // the court's circle round him; the cuffs. The last look at him becomes the file's last photo. The cuffs leave it for
  // the robot on the facing page, and the file falls shut over it: through the badge cut in the cover, the robot. ----
  const STOP = 690, BIG = 1.62, SHOT = 33.2;
  const RING = [[-176, 128], [-218, -52], [148, -164], [214, 0], [168, 146]], ARC = [2.2, 3.4, 4.72, 5.95, 0.9];
  // both upper wrists brought up together in front of the chest
  const grip = rig.sym({ armL: [0.4, 0, -0.1], foreL: [1.6, 0.2, -0.3] });
  const held = { ...rig.poses.kneel, chest: [0.12, 0, 0], head: [0.1, 0, 0], ...grip }, low5 = rig.sym({ armL: [-0.1, 0, 0.75], foreL: [0.5, 0, 0.2] });
  const aimPose = { chest: [0.06, 0, 0], armL: [1.35, 0, -0.32], foreL: [0.22, 0, 0], armR: [1.35, 0, 0.32], foreR: [0.22, 0, 0], legL: [0.18, 0, 0.2], shinL: [-0.2, 0, 0], legR: [-0.16, 0, -0.18], shinR: [-0.12, 0, 0] };
  const clickAt = (side, i) => 26.6 + side * 1.5 + i * 0.27;
  function arrest(c, X, Y, sx, sy, t) {
    const tight = 430 * min(2 * sx / 330, 2 * sy / 372), walkT = phase(t, 0, 8.5), gz = lerp(1470, STOP, walkT), gx = -96 * (1 - rise(-gz, -960, -720)), S = (sX, sY) => min(2 * sx / sX, 2 * sy / sY);
    const near = { at: [gx * 0.6, 132, gz - 430], to: [gx, 112, gz], f: 430 * S(232, 262) }, whole = { at: [0, 150, STOP - 430], to: [0, 158, STOP], f: tight }, wideS = { at: [-70, 250, STOP - 860], to: [0, 138, STOP + 10], f: 860 * S(570, 470) }, hands = { at: [-26, 262, STOP - 330], to: [0, 158, STOP - 40], f: 300 * S(196, 220) }, photo = { at: [-46, 206, STOP - 720], to: [0, 124, STOP], f: 720 * S(440, 420) };
    const P = lens(dolly([[-1, near], [9.8, whole, 2.6], [15.6, wideS, 3.0], [23.9, hands, 2.2], [30.4, photo, 2.2]], t));
    const grow = rise(t, 10.8, 13.8), born = phase(t, 11, 14), Sc = lerp(0.98, BIG, grow), five = rise(t, 15.6, 18.8), close = lerp(1, 0.78, rise(t, 21.4, 23.4)), lampsOn = [0, 1, 2, 3, 4].map(i => rise(t, 18.2 + i * 0.28, 18.8 + i * 0.28));
    const place = { x: gx, y: 0, z: gz, yaw: 0 };
    const men = RING.map(([x, z], i) => { const from = [Math.sign(x || 1) * (i === 2 ? 210 : 300), z + (i === 2 ? -330 : -30)], p = [lerp(from[0], x * close, five), lerp(from[1], z * close, five)]; return { x: p[0], y: 0, z: STOP + p[1], yaw: rig.face([p[0], 0, p[1]], [0, 0, 0]), scale: 1 }; });
    const spots = men.map((m, i) => { const d = hypot(m.x, m.z - STOP), u = [-m.x / d, (STOP - m.z) / d]; return { at: [m.x + u[0] * 44, 128, m.z + u[1] * 44], col: '#fff0cc', power: 0.34 * lampsOn[i], reach: 230, aim: [u[0], 0.12, u[1]], cone: 0.42, edge: 0.3 }; });
    const fw = t < 9 ? 0.75 : 0.75 * (1 - rise(t, 9, 11)), L = night({ amb: lerp(0.42, 0.36, five), sun: { dir: [0.1, lerp(0.5, 1.25, five), 1], col: '#9dbcff', power: 0.42 }, points: [{ at: [gx, 98, gz - 34], col: '#ffe9bf', power: fw, reach: 170, aim: [0, -0.3, -1], cone: 0.5, edge: 0.3 }, { at: [120, 260, gz - 300], col: '#bcd0ff', power: 0.75, reach: 380 }, ...spots.filter(q => q.power > 0.01)] });
    const roar = track([[13.6, wide4], [14.6, rig.poses.roar, 1.2], [17, rig.poses.ready, 1], [19.5, rig.poses.roar, 0.6], [21.6, rig.poses.ready, 0.4], [24.2, held]], t), low = track([[13.6, low4], [15, rig.sym({ armL: [0.7, 0, 0.9], foreL: [0.9, 0, 0] }), 4], [22, low4], [24.4, low5]], t);
    const shake = gate(t, 14.2, 14.6, 15.4, 16.4) * 5; c.save(); if (shake) c.translate(sin(t * 47) * shake, cos(t * 39) * shake);
    const extra = [];
    if (born < 1) extra.push({ d: space.depthKey(P, [gx, 90, gz]), draw: () => {
      const stepping = walkT < 1 ? { ...cycle('walk', t * 1.1), armR: [0.75, 0, -0.1], foreR: [0.7, 0, 0] } : track([[8.5, { ...rig.poses.stand, armR: [0.75, 0, -0.1], foreR: [0.7, 0, 0] }], [10, { ...rig.poses.stand, head: [0.12, 0, 0] }]], t);
      c.save(); if (born > 0) { const y = P.proj([0, 208 * born, gz])[1]; c.beginPath(); c.rect(-X * 2, -Y * 2, X * 4, y + Y * 2); c.clip(); }
      guard.shadow(c, P, place, stepping, L, { a: 0.4 }); guard.draw(c, P, place, idle(stepping, t, 3, 0.4), t, { L }); c.restore();
      if (fw > 0.05) { const h = P.proj([gx + 14, 98, gz - 34]); if (h) bloom(c, h[0], h[1], 17 * P.f / h[2], '#ffe9bf', fw); }
      const ey = rise(t, 9.0, 10.2); if (ey > 0 && born < 0.84) for (const s of [-1, 1]) { const e = P.proj([gx + s * 3.4, 172.4, gz - 12]); if (e) bloom(c, e[0], e[1], 5 * P.f / e[2], '#ffe14a', ey); }
    } });
    if (born > 0) {
      const from = P.proj([0, 0, STOP]), top = P.proj([0, lerp(0, 222 * lerp(0.98, BIG, grow), born), STOP]), at = { x: 0, y: 0, z: STOP, yaw: 0, scale: Sc };
      extra.push({ d: space.depthKey(P, [0, 90, STOP]) - 4, draw: () => {
        const p1 = idle(roar, t, 5, 0.7), k = born >= 1 ? 1 : 0; if (k) castCulprit(c, P, at, p1, low, L, { a: 0.42, size: lerp(0.05, 0.025, five) }); c.save(); if (!k) { c.beginPath(); c.rect(-X * 2, top[1], X * 4, from[1] - top[1] + 200); c.clip(); }
        const put = cuffsOn(at, p1, t); culprit(c, P, at, p1, low, t, { L, also2: put }); c.restore();
        if (!k) { const w = 190 * P.f / top[2]; line(c, [[top[0] - w, top[1]], [top[0] + w, top[1]]], rgba(white, 0.9), 4); glow(c, top[0], top[1], w, '#c39aff', 0.8); }
      } });
    }
    // lamp beams through the dust, behind him, so he stands clear of them
    if (lampsOn[0] > 0) extra.push({ d: space.depthKey(P, [0, 90, STOP]) + 60, draw: () => {
      c.save(); c.globalCompositeOperation = 'lighter';
      spots.forEach((q, i) => { if (lampsOn[i] <= 0) return; const a = P.proj(q.at), z = P.proj([0, 130, STOP]); if (!a || !z) return; const dx = z[0] - a[0], dy = z[1] - a[1], l = hypot(dx, dy) || 1, w = 62 * P.f / z[2], n = [-dy / l * w, dx / l * w]; poly(c, [a.slice(0, 2), [z[0] + n[0], z[1] + n[1]], [z[0] - n[0], z[1] - n[1]]], fade(c, a[0], a[1], z[0], z[1], rgba('#fff0cc', 0.5 * lampsOn[i]), rgba('#fff0cc', 0.05))); });
      c.restore();
    } });
    if (five > 0) men.forEach((m, i) => { const walking = five < 1 || (close < 1 && close > 0.78), pose = rig.blend(walking ? cycle('walk', t * 1.3 + i * 0.2) : rig.poses.stand, aimPose, rise(t, 17.6, 18.6)); extra.push({ d: rig.depthOf(P, m), draw: () => { officers[i].shadow(c, P, m, pose, L, { a: 0.24, size: 0.025 }); officers[i].draw(c, P, m, idle(pose, t, i, 0.5), t, { L }); const q = spots[i], h = P.proj(q.at); if (h && lampsOn[i] > 0) { bloom(c, h[0], h[1], 15 * P.f / h[2], '#fff0cc', lampsOn[i]); } } }); });
    hall(c, P, t, { L, X, Y, gem: 0, cases: CASES.slice(2), extra, under: () => {
      if (fw > 0.05) spill(c, P, [gx, 0.4, gz - 150], 80, '#ffe2b0', 0.4 * fw);
      // the court's circle: five arcs, one from each officer, that close into one
      const one = rise(t, 20.2, 21.0), r = 168 * close; if (five > 0) for (let i = 0; i < 5; i++) { const u = rise(t, 18.3 + i * 0.28, 19.8 + i * 0.28); if (u <= 0) continue; const a0 = ARC[i], half = PI / 5 * u + 0.01; for (const [w, a, col] of [[16, 0.3, orange], [7, 1, tint(team[i], orange, one)], [2.4, 0.9, tint(light(team[i], 0.6), '#fff0dc', one)]]) { const pts = []; for (let k = 0; k <= 14; k++) { const an = a0 - half + 2 * half * k / 14, p = P.proj([cos(an) * r, 0.6, STOP + sin(an) * r]); if (p) pts.push(p.slice(0, 2)); } if (pts.length > 1) line(c, pts, rgba(col, a), w * P.f / 700); } }
      if (one > 0) spill(c, P, [0, 0.5, STOP], r * 1.05, orange, 0.34 * one);
    } });
    // the overlays, held up between us and him; each slides in and finds its line
    const lines = 1 - rise(t, 13.4, 14.8); if (lines > 0) for (let i = 0; i < 5; i++) {
      const s0 = 1.4 + i * 1.35, u = rise(t, s0, s0 + 1.15); if (u <= 0) continue;
      const off = (i % 2 ? -1 : 1) * (1 - u) * 330, tip = (1 - u) * 40, m = Sc / FIT;
      overlay(c, i, (x, y) => { const p = P.proj([gx + off + (x - PW / 2) * m, (FOOT - y) * m + tip * (x - PW / 2) / PW, gz - 18 - i * 3 * (1 - grow)]); return p && [p[0], p[1], m * P.f / p[2]]; }, 1, lines * u, lerp(1, 0.16, rise(t, s0 + 1.1, s0 + 1.7)) * (1 - rise(t, 10.6, 11.6)));
    }
    c.restore();
  }
  // The cuffs in this act: red throws them, open, and they shut round the culprit's upper wrists, click by click.
  function cuffsOn(place, pose, t) {
    if (t < 24.6) return null;
    const J = brute.solve(place, pose), out = [], ends = [], from = [96, 118, STOP - 166];
    ['foreL', 'foreR'].forEach((b, side) => {
      const j = J[b], go = phase(t, 24.6 + side * 0.14, 26.1 + side * 0.14), e = ease(go), n = [0, 1, 2, 3, 4, 5, 6, 7].reduce((q, i) => q + rise(t, clickAt(side, i), clickAt(side, i) + 0.09) / 8, 0), w = between(j.a, j.z, 0.86), at = between(from, w, e);
      at[1] += 44 * sin(go * PI);
      ends.push(at); out.push({ b: 'cuff' + side, j, M: cuff(1 - n), place: { at, R: vec.mul(j.WY, model.turn(0, PI + (side ? -0.4 : 0.4) + 5 * (1 - e), 0)), scale: 0.5 } });
    });
    const gap = vec.sub(ends[1], ends[0]), far = hypot(...gap) || 1, dir = gap.map(v => v / far);
    for (let i = 0; i < 4; i++) { const u = (i + 0.5) / 4, p = add3(between(ends[0], ends[1], lerp(0.24, 0.76, u)), [0, -7 * sin(u * PI), -8]); out.push({ b: 'link' + i, j: J.chest, M: link, place: { at: p, R: model.turn(i % 2 ? PI / 2 : 0.4, 0, Math.atan2(dir[1], abs(dir[0])) * Math.sign(dir[0] || 1)), scale: 0.46 } }); }
    return out;
  }
  const add3 = vec.add;

  // ---- The end of the case: the file seen from straight above. ----
  const RS = 0.457, ROBOT = [155, 41.6], WRIST = [39.8, 8.9], STAR = [158, 8], starAt = (r, q = 0.66) => Array.from({ length: 10 }, (_, i) => { const a = PI / 2 + i * PI / 5, d = i % 2 ? r * q : r; return [cos(a) * d, sin(a) * d]; });
  const jawCache = new Map(), jaw = open => { const k = round(clamp(open, 0, 1) * 60); if (!jawCache.has(k)) { const h = [-R0 + 2, 0, 0]; jawCache.set(k, move(move(swing, { at: [-h[0], 0, 0] }), { at: h, turn: [0, -k / 60 * 1.5, 0] })); } return jawCache.get(k); };
  const lockPart = join(lockEnd, hinge);
  // The page the robot stands on: an identity sheet, with a height chart for a wall.
  let idPic, coverPic;
  const idPage = () => idPic ||= pageOf('RETURNED TO DUTY', police, texture(560, 654, (c, w, h) => {
    box(c, 0, 0, w, h, fade(c, 0, 0, 0, h, '#7f93b4', '#a9bbd6', '#6d80a2')); glow(c, w / 2, h * 0.42, w * 0.6, '#e6f0ff', 0.7);
    for (let i = 0; i <= 12; i++) { const y = 24 + i * 50; line(c, [[0, y], [w, y]], rgba('#22304e', i % 2 ? 0.16 : 0.42), i % 2 ? 2 : 4); if (i % 2 === 0) text(c, 12, y - 8, (60 - i * 5) + ' m', 24, rgba('#22304e', 0.75)); }
  }), ['Item 25: wrist cuffs.', 'Two of them. Both wrists.'], '8');
  // The outside of the cover, with a star badge to cut out: a raised silver rim, stitching and lettering.
  const COVER = [318, 424], coverArt = () => coverPic ||= texture(COVER[0] * 2.4, COVER[1] * 2.4, c => {
    c.scale(2.4, 2.4); const [w, h] = COVER, cx = w - STAR[0], cy = h / 2 - STAR[1];
    box(c, 0, 0, w, h, fade(c, 0, 0, w, h, '#2a63b4', navy, '#0d2c5c'));
    for (let i = 0; i < 2600; i++) { c.fillStyle = rgba(i % 2 ? white : black, 0.05); c.fillRect(noise(i) * w, noise(i + 7) * h, 1.6, 1.6); }
    box(c, w - 16, 0, 16, h, fade(c, w - 16, 0, w, 0, '#0a2348', '#2a63b4', '#0a2348'));
    c.setLineDash([7, 5]); c.lineWidth = 1.4; c.strokeStyle = rgba('#bcd4ff', 0.55); c.strokeRect(9, 9, w - 34, h - 18); c.setLineDash([]);
    const rim = (r, col) => poly(c, starAt(r).map(([x, y]) => [cx + x, cy - y]), col);
    c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 16; c.shadowOffsetY = 6; rim(154, '#3c4658'); c.restore();
    rim(154, fade(c, cx, cy - 154, cx, cy + 130, '#ffffff', '#aeb9cc', '#5c677c')); rim(149, fade(c, cx, cy - 150, cx, cy + 130, '#76829a', '#dfe6f2', '#ffffff')); rim(145.5, '#2b3444');
    text(c, cx, 31, 'SPECIAL POLICE', 21, '#f3f7ff', { align: 'center', weight: 900, font: 'system-ui, sans-serif' });
    text(c, cx, h - 42, 'CASE 25', 30, '#f3f7ff', { align: 'center', weight: 900, font: 'system-ui, sans-serif' }); text(c, cx, h - 22, 'CLOSED', 16, orange, { align: 'center', weight: 900 });
  });

  async function land({ robot }) {
    const sc = theatre(), { X, Y, k, place, vector } = sc, D = layout(X, Y), PX = 125 * D.fill, PY = 146 * D.fill, up = (x, z, w, h) => D.above(x, z, min(2 * X / w, 2 * Y / h));
    const body = vector(root.SentaiRobot.render(24), -200, -223, 400, 560), part = vector(root.SentaiRobot.render([25], { cradle: false }), -200, -223, 400, 560);
    const bay = () => { const m = robot?.getScreenCTM?.(); return m ? [(m.e + 200 * m.a) / k - X, (m.f + 223 * m.d) / k - Y, m.a / k] : [0, 0, 1]; };
    const CU = D.cuffs, home = [-68, 68].map((x, i) => [CU[0] + x, H0, CU[2] + i * 6]), rest = [0.5, PI - 0.4], wrists = [-1, 1].map(q => [ROBOT[0] + q * WRIST[0], 5, WRIST[1]]);
    const tick = (side, i) => 8.2 + side * 2.1 + i * 0.16, lock = 12.8, SHUT = 16.7, END = 24.4;
    const over1 = D.above(-155, 11, D.fill), leftPage = up(-155, 0, 330, 440), both = D.wide ? up(240, -10, 760, 470) : up(156, -84, 336, 660), closeL = up(118, 9, 74, 84), closeR = up(192, 9, 74, 84), closeUp = up(155, 9, 128, 150), wholeR = up(155, 12, 280, 330), shut = D.wide ? up(158, 0, 380, 470) : up(158, 0, 344, 500);
    const jobs = [() => idPage(), () => coverArt(), () => cuff(0.5), () => evidence(4, 1, D, X, Y)]; let done = 0, arrestPic, photoPage, to;
    await play(sc, (SHOT + END) * 1000, (b, c, t) => {
      if (done < jobs.length && t > 2) prep(jobs, done++);
      if (t < SHOT) { place(body, 0, 0, 0.001, 0, 0); place(part, 0, 0, 0.001, 0, 0); arrest(b, PX, PY, X, Y, t); const dark = 1 - rise(t, 0, 1.2); if (dark > 0) full(b, X, Y, rgba('#05060c', dark)); return; }
      const u = t - SHOT; arrestPic ||= still(PX, PY, (x, A, B) => arrest(x, A, B, X, Y, SHOT)); photoPage ||= pageOf('THE ARREST', deep(orange, 0.25), arrestPic, ['Caught guarding the very', 'case he had robbed.'], '7');
      if (u > 21.2 || !to) { const [mx, my, mk] = bay(), s = mk / RS; to = D.above(ROBOT[0] - mx / s, ROBOT[1] + my / s, s); }
      const cam = dolly([[-1, over1], [0.35, leftPage, 2.0], [2.7, both, 2.2], [6.0, closeL, 2.1], [9.5, closeR, 0.9], [11.7, closeUp, 1.0], [13.7, wholeR, 1.5], [14.8, shut, 1.6], [21.4, to, 2.6]], u), P = lens(cam), L = deskLamps(1.15, 0.4), gone = 1 - rise(u, 22.0, 23.8);
      const jolt = max(gate(u, SHUT, SHUT + 0.03, SHUT + 0.08, SHUT + 0.6) * 8, gate(u, lock, lock + 0.03, lock + 0.06, lock + 0.4) * 5); if (jolt) for (const x of [b, c]) x.translate(sin(t * 71) * jolt, cos(t * 63) * jolt);
      b.globalAlpha = c.globalAlpha = gone;
      // the desk and the open file
      const a = PI * ease(phase(u, 14.8, SHUT)), closing = a > 0, half = a > PI / 2;
      deskTop(b, P, L); folder(b, P, L, !closing);
      const put = side => (x, v) => pageAt(side, PW * x, PH * v, 4);
      if (!closing) { shade(b, P, -300, -10, -PH / 2, PH / 2, 0.35); sheet(b, P, put(-1), photoPage, { nu: 6, nv: 7, L }); }
      shade(b, P, 10, 300, -PH / 2, PH / 2, 0.35); sheet(b, P, put(1), idPage(), { nu: 6, nv: 7, L }); draw(b, P, prongs, {}, L);
      // the robot, standing on its page
      const o = P.proj([ROBOT[0], 4, ROBOT[1]]), z = RS * P.f / o[2], fitted = rise(u, lock, lock + 0.3);
      place(body, o[0], o[1], z, 0, 1); place(part, o[0], o[1], z, 0, fitted);
      // the cuffs: off the desk, apart, open, and round the wrists
      const lift = phase(u, 5.0, 7.6);
      if (lift <= 0) { cuffsAtRest(b, P, D, L); const g = gate(u, 3.9, 4.5, 4.7, 5.2); if (g > 0) for (const h of home) { const q = P.proj([h[0] + 24, 26, h[2] - 30]); if (q) bloom(c, q[0], q[1], 60 * g, '#ffe9a8', 0.9 * g); } }
      else if (fitted < 1) {
        const ends = [];
        [0, 1].forEach(side => {
          const go = phase(u, 5.0 + side * 0.25, 7.3 + side * 0.25), e = ease(go), n = [0, 1, 2, 3, 4, 5, 6, 7].reduce((q, i) => q + rise(u, tick(side, i), tick(side, i) + 0.07) / 8, 0), open = rise(go, 0.35, 0.8) * (1 - n);
          const at = between(home[side], wrists[side], e); at[1] += 90 * sin(go * PI); ends.push(at);
          const pl = { at, turn: [PI / 2 * e, rest[side] * (1 - e), 0], scale: lerp(1, lerp(0.285, 0.25, n), e) };
          c.save(); c.globalAlpha *= 1 - fitted;
          if (go < 1) { const w = 50 * pl.scale; for (const q of [1.25, 1, 0.75]) space.face(b, P, Array.from({ length: 14 }, (_, i) => [at[0] + 6 + at[1] * 0.2 + cos(i * tau / 14) * w * q, 4.4, at[2] - 4 - at[1] * 0.2 + sin(i * tau / 14) * w * q * lerp(1, 0.4, e)]), rgba(black, 0.13)); }
          draw(go < 1 ? c : b, P, jaw(open), pl, L); draw(c, P, lockPart, pl, L); c.restore();
          for (let i = 0; i < 8; i++) { const q = phase(u, tick(side, i), tick(side, i) + 0.3); if (q > 0 && q < 1) { const p = P.proj([at[0] + 11, 8, at[2]]); for (let j = 0; j < 5; j++) { const an = noise(i * 9 + j) * 2 - 1, d = (20 + 90 * noise(j + i)) * ease(q); line(c, [[p[0] + cos(an) * d, p[1] - sin(an) * d], [p[0] + cos(an) * (d + 16 * (1 - q)), p[1] - sin(an) * (d + 16 * (1 - q))]], rgba('#ffe9a8', 1 - q), 4); } } }
        });
        const loose = 1 - rise(lift, 0.16, 0.36); if (loose > 0) paint([-1, 0, 1].map(i => item(c, P, link, { at: [...between(ends[0], ends[1], 0.5 + i * 0.11).slice(0, 1), 7 + between(ends[0], ends[1], 0.5)[1] - H0, lerp(CU[2] - 40, between(ends[0], ends[1], 0.5)[2] - 40, 1)], turn: [i ? 0 : PI / 2, i * 0.4, 0], scale: loose }, L)));
      }
      const pulse = phase(u, lock, lock + 1.3); if (pulse > 0 && pulse < 1) for (const w of wrists) { const p = P.proj(w), r = P.f / p[2]; ring(c, p[0], p[1], r * (12 + 44 * ease(pulse)), rgba(orange, 0.9 * (1 - pulse)), r * 2.6 * (1 - pulse) + 1); }
      const shine = max(gate(u, lock, lock + 0.3, lock + 0.5, lock + 1.5), gate(u, 19.4, 20.0, 20.2, 21.1)); if (shine > 0) for (const w of wrists) { const p = P.proj([w[0] - 5, 6, w[2] + 3]), r = P.f / p[2]; bloom(c, p[0], p[1], r * 13 * shine, '#ffe9a8', 0.85 * shine); for (const an of [0.5, 2.07]) line(c, [[p[0] - cos(an) * r * 17 * shine, p[1] - sin(an) * r * 17 * shine], [p[0] + cos(an) * r * 17 * shine, p[1] + sin(an) * r * 17 * shine]], rgba('#fff6d8', 0.8 * shine), 0.8 * r); }
      if (closing) {
        // the cover comes over from the left on the file's spine; from halfway its outside shows, with the badge cut out of it
        const [W, H] = COVER, at = (r, z, h = 4) => [-cos(a) * r, h + sin(a) * r, z], light1 = lerp(0.45, 1, abs(cos(a)));
        const near = 1 - abs(cos(a)); shade(c, P, 0, max(12, -cos(a) * W), -H / 2, H / 2, half ? 0.4 * (1 - near) : 0, 5, 10 + 30 * near);
        if (!half) { sheet(c, P, (x, v) => at(W * (1 - x), H / 2 - H * v), boardPic(), { nu: 6, nv: 5, L, dim: light1 }); sheet(c, P, (x, v) => at(300 - PW * x, PH / 2 - PH * v, 5), photoPage, { nu: 6, nv: 7, L, dim: light1 }); }
        else {
          sheet(c, P, (x, v) => at(W * x, H / 2 - H * v), coverArt(), { nu: 8, nv: 9, L, dim: light1 });
          const hole = starAt(143).map(([x, y]) => P.proj(at(STAR[0] + x, STAR[1] + y))?.slice(0, 2));
          if (hole.every(Boolean)) { c.save(); c.globalAlpha = 1; c.globalCompositeOperation = 'destination-out'; poly(c, hole, black); c.restore(); const s = P.f / P.view([158, 4, 0])[2]; c.save(); c.beginPath(); hole.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.clip(); for (const [w, q] of [[15, 0.16], [9, 0.2], [4, 0.3]]) line(c, [...hole, hole[0], hole[1]].map(p => [p[0] + 1.5 * s, p[1] + 2 * s]), rgba(black, q), w * s); c.restore(); }
        }
        const puff = phase(u, SHUT, SHUT + 1.1); if (puff > 0 && puff < 1) for (let i = 0; i < 44; i++) { const q = noise(i) * 2 * (W + H), e = q < W ? [q, -H / 2] : q < W + H ? [W, q - W - H / 2] : q < 2 * W + H ? [q - W - H, H / 2] : [0, q - 2 * W - H - H / 2 + H / 2 - H / 2], v = [e[0] - W / 2, e[1]], l = hypot(...v) || 1, d = 34 * ease(puff) * (0.4 + noise(i + 3)), p = P.proj([e[0] + v[0] / l * d, 6, e[1] + v[1] / l * d]); if (p) disc(c, p[0], p[1], (4 + 7 * noise(i + 5)) * (0.6 + puff) * P.f / p[2], rgba('#e8d8b8', 0.3 * (1 - puff))); }
        // the five officers sign it off, one lamp each
        for (let i = 0; i < 5; i++) { const on = rise(u, 17.5 + i * 0.24, 17.75 + i * 0.24); if (on <= 0) continue; const p = P.proj([158 + (i - 2) * 24, 6, -H / 2 + 84]), r = P.f / p[2]; disc(c, p[0], p[1], 8 * r, '#101a30'); disc(c, p[0], p[1], 6.4 * r, fade(c, p[0], p[1] - 6 * r, p[0], p[1] + 6 * r, light(team[i], 0.6), team[i], deep(team[i], 0.4))); disc(c, p[0] - 2 * r, p[1] - 2.4 * r, 1.8 * r, rgba(white, 0.8)); bloom(c, p[0], p[1], 17 * r, team[i], 0.6 * on); }
      }
    }).finished;
  }
  let boardMade; const boardPic = () => boardMade ||= texture(318, 424, (c, w, h) => { box(c, 0, 0, w, h, fade(c, 0, 0, w, h, '#1f55a0', navy, '#123a74')); });

  const flight = { duration: 56000, wake: false, trail, land };
  themes.dekaranger = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
