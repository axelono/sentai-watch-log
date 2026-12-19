// Gokaiger (2011) — The Scattered Keys. Premise only (checked against the first episode): when the Zangyack empire first
// invaded, every Super Sentai team that had ever fought stood together in the Legend War, destroyed the whole armada and
// lost their powers doing it. Years later the Gokai Galleon, a ship of space pirates with a robot parrot called Navi,
// comes to Earth for the greatest treasure in the universe. They fight through Zangyack's advance fleet, the ship joins
// with its four machines into a giant, and in town the five only want lunch; the flagship comes down, its soldiers wreck
// the restaurant, and when they go for two women and some children the pirates stand. They change by turning a key in a
// Mobirate, shift into an earlier team's suits, and finish the commander with the Final Wave.
// Axel picked main images A (the keys: the Legend War breaks every team's power into keys that scatter like stars, the
// pirates gather them, and they all come home in Act 3; the keys are this log's own keys, Denziman to Goseiger), B (the
// Galleon is the world: one ship in 3D carries all three acts, through space, the sky and as the stage for the landing)
// and C (Navi's map: it unrolls in Act 1, its dotted route runs over the clouds in Act 2 and its X burns where the robot
// stands in Act 3), with the legend shifts (E) for the change only, and all 33 act options. Act 2 is set pieces, not a
// chase (Axel, 2026-12-18). The anniversary key: built at the GoGoFive rework's size or bigger.
// The extra ranger is only hinted, with no colour or identity: one key drifts off alone and unlit when the keys scatter
// and stays at the edge when they come home, a shape with a faint glint watches from a far mast in Act 2, and a sixth
// hook on the cabin wall stays empty.
// Kept apart from Boukenger (no compass, sea-floor temple or SECURED; the treasure is the keys), Goseiger (no tower,
// promenade or feathers), Shinkenger (no banners or junk ship), Flashman (no crystals or tunnel), Hurricaneger (no
// funnel), GoGoFive (no night city; the city here is never at night) and Go-onger (no sheets between worlds).
(function (root) {
  'use strict';
  const { themes, svgEl, pageLayer, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, mix, polar, line, poly, disc, fade, glow, theatre, box, ring, label, ease, frac,
    rgba, light, deep, curve, cloud, puffs, ribbon, streaks, space } = root.SentaiKeyTurnKit.canvas;
  const { aim, face, vfade, paint, depthKey, farPoint, clipNear, area, blocks, inView, solid } = space;
  const { sin, cos, PI, min, max, floor, hypot, abs, atan2, sqrt } = Math;
  const white = '#ffffff';

  // The five, on the key's marks left to right; red, the captain, takes the middle mark.
  const TEAM = [
    { c: '#1f5fd6', g: '#5aa0ff', coat: '#24314a', hair: '#2a1c14' },
    { c: '#f0bc12', g: '#ffd84a', coat: '#c8a020', hair: '#c88a4a' },
    { c: '#d4202a', g: '#ff5a4a', coat: '#b01a22', hair: '#1a1210' },
    { c: '#1f9a46', g: '#5ae07a', coat: '#3a6a3a', hair: '#3a2a1a' },
    { c: '#ff5ca6', g: '#ff8cc4', coat: '#e8a0c0', hair: '#4a2a1a' }
  ];
  const navy = '#1E3570', gold = '#E9B949', goldD = '#9a6f1c', hullR = '#a3222a', wood = '#7a4a28', sailC = '#f2e6c8';
  const zRed = '#9a1c1c', zGrey = '#505660', zDark = '#22252c', fire = '#ff7a2a';
  const markAt = (x, y, z, i) => [x + z * (i - 2) * 22, y + z * 74];
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const full = (c, X, Y, col) => box(c, -X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6, col);
  const turn = (p, a) => [p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)];
  const xy = q => [q[0], q[1]];
  const rrect = (c, x, y, w, h, r) => { if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); };
  // Every act's draw runs inside this: a frame that throws is skipped (and reported once) instead of stopping the act.
  // Restoring past the bottom of the stack is a no-op, so the canvas keeps its pixel scale.
  function safe(name, draw) {
    let warned = false;
    return (b, c, t) => {
      try { draw(b, c, t); } catch (e) {
        if (!warned) { warned = true; root.console?.error?.('Gokaiger ' + name + ' frame', e); }
        for (let i = 0; i < 40; i++) { b.restore(); c.restore(); }
        b.globalAlpha = c.globalAlpha = 1; b.globalCompositeOperation = c.globalCompositeOperation = 'source-over';
      }
    };
  }
  const projAll = (P, pts, need = 2) => { const out = []; for (const p of pts) { const q = P.proj(p); if (q) out.push(q); } return out.length >= need ? out : null; };

  // ---- The log's keys, as sprites. Each key's own art is drawn once into a small canvas when this file loads; until
  // it is ready (or outside a browser) a drawn key stands in. ----
  const LOG = ['denziman', 'sunvulcan', 'goggle-v', 'dynaman', 'bioman', 'changeman', 'flashman', 'maskman', 'liveman',
    'turboranger', 'fiveman', 'jetman', 'zyuranger', 'dairanger', 'kakuranger', 'ohranger', 'carranger', 'megaranger',
    'gingaman', 'gogofive', 'timeranger', 'gaoranger', 'hurricaneger', 'abaranger', 'dekaranger', 'magiranger',
    'boukenger', 'gekiranger', 'go-onger', 'shinkenger', 'goseiger'];
  // the 34 teams of the Legend War: the three before this log's first season have no key here, so theirs are drawn
  const LEGEND = ['first', 'second', 'third', ...LOG];
  const LONE = 'lone';
  const KEYIMG = {};
  const designOf = id => root.SentaiKeys?.designs?.[id];
  const keyCol = id => { const d = designOf(id); return d ? [d.base || '#8a3a3a', d.accent || gold] : id === 'first' ? ['#c8202a', '#f4d04a'] : id === 'second' ? ['#2a3a8a', '#e0e4ea'] : id === 'third' ? ['#1a6a3a', '#f0c040'] : ['#3a3e44', '#9aa0a8']; };
  (function loadKeys() {
    if (!root.Image || !root.document || !root.SentaiKeys) return;
    for (const id of [...LOG, 'gokaiger']) {
      const svg = root.SentaiKeys.renderKey(id, 'after');
      if (!svg) continue;
      const im = new root.Image();
      im.onload = () => {
        try { const cv = root.document.createElement('canvas'); cv.width = 110; cv.height = 250; cv.getContext('2d').drawImage(im, 0, 0, 110, 250); KEYIMG[id] = cv; } catch { /* keep the drawn key */ }
      };
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }
  })();
  // A key standing up at (x, y), h units tall, turning about its long axis by spin, with a halo in its own colour.
  function keySprite(c, x, y, h, id, spin = 0, a = 1, halo = 0.6) {
    if (a <= 0 || h < 1.5) return;
    const [base, acc] = keyCol(id), sx = cos(spin), w = h * 0.44;
    c.save(); c.globalAlpha *= a;
    if (halo > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y - h * 0.22, h * 0.95, id === LONE ? '#8a9098' : acc, halo * (id === LONE ? 0.25 : 1)); c.restore(); }
    c.translate(x, y); c.scale(abs(sx) < 0.06 ? 0.06 : sx, 1);
    const im = KEYIMG[id];
    if (id==="first"||id==="second"||id==="third") heirloom(c,id,h,base,acc);
    else if (im) c.drawImage(im, -w / 2, -h / 2, w, h);
    else {
      const lone = id === LONE, bow = h * 0.21;
      c.fillStyle = fade(c, -w / 2, -h / 2, w / 2, 0, lone ? '#5a5e66' : '#f4f2ea', lone ? '#2a2e34' : '#a8acae', lone ? '#14161a' : '#6a6e70');
      c.beginPath(); c.ellipse(0, -h * 0.29, bow * 1.05, bow, 0, 0, tau); c.fill();
      disc(c, 0, -h * 0.29, bow * 0.78, lone ? '#202228' : fade(c, 0, -h * 0.5, 0, -h * 0.1, light(base, 0.3), base, deep(base, 0.4)));
      disc(c, 0, -h * 0.31, bow * 0.34, lone ? '#33363c' : fade(c, 0, -h * 0.4, 0, -h * 0.22, light(acc, 0.5), acc, deep(acc, 0.3)));
      c.fillStyle = lone ? '#2a2c32' : fade(c, -w * 0.08, 0, w * 0.08, 0, '#b98a22', '#f6d26a', '#a8741c');
      c.fillRect(-w * 0.07, -h * 0.1, w * 0.14, h * 0.58);
      c.fillRect(0, h * 0.28, w * 0.16, h * 0.05); c.fillRect(0, h * 0.38, w * 0.12, h * 0.05);
      if (lone) { c.globalCompositeOperation = 'lighter'; disc(c, -bow * 0.4, -h * 0.36, max(1, bow * 0.12), rgba(white, 0.6)); }
    }
    c.restore();
  }

  // ---- 3D: a transform and a small face painter (sorted, with optional two-sided faces) for the ships. ----
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cen3 = ps => { let x = 0, y = 0, z = 0; for (const p of ps) { x += p[0]; y += p[1]; z += p[2]; } return [x / ps.length, y / ps.length, z / ps.length]; };
  const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const tone = (col, k) => k > 1 ? light(col, min(0.85, k - 1)) : deep(col, clamp((1 - k) * 0.85, 0, 0.95));
  let SUN = unit([-0.5, 0.7, -0.4]);
  // local [x, y, z] (z forward, y up) to world: scale, roll about z, pitch about x, yaw about y, then move to o.c
  function xform(o) {
    const s = o.s || 1, cr = cos(o.roll || 0), sr = sin(o.roll || 0), cp = cos(o.pitch || 0), sp = sin(o.pitch || 0), cy = cos(o.yaw || 0), sy = sin(o.yaw || 0), C = o.c;
    return p => {
      let x = p[0] * s, y = p[1] * s, z = p[2] * s;
      const x1 = x * cr - y * sr, y1 = x * sr + y * cr; x = x1; y = y1;
      const y2 = y * cp - z * sp, z2 = y * sp + z * cp; y = y2; z = z2;
      const x3 = x * cy + z * sy, z3 = -x * sy + z * cy;
      return [C[0] + x3, C[1] + y, C[2] + z3];
    };
  }
  // f: { p, col, ctr (a point inside, to orient the normal), two (two-sided), em (glow), emc, a, lit (light on top of
  // the shading, 0-1, for starlit sails) }. o: { L, k, fog: [colour, near, far], rim, sort }
  function drawFaces(c, P, faces, o = {}) {
    const L = o.L || SUN, list = [];
    for (const f of faces) {
      const cen = cen3(f.p);
      let n = unit(cross(sub(f.p[1], f.p[0]), sub(f.p[2], f.p[0])));
      if (f.ctr && dot3(n, sub(cen, f.ctr)) < 0) n = [-n[0], -n[1], -n[2]];
      const toward = dot3(n, sub(cen, P.pos));
      if (toward >= 0) { if (!f.two) continue; n = [-n[0], -n[1], -n[2]]; }
      const v = clipNear(f.p.map(P.view), P.near);
      if (v.length < 3) continue;
      const q = v.map(P.screen), A = abs(area(q));
      if (A < 0.6) continue;
      let d = 0; for (const w of v) d += w[2];
      list.push({ f, n, q, A, d: d / v.length, cen });
    }
    if (o.sort !== false) list.sort((p, q) => q.d - p.d);
    for (const { f, n, q, A, d, cen } of list) {
      // split around a depth, so faces in front of an SVG layer can go on the front canvas (dmax) and the rest behind
      if (o.dmin != null && d < o.dmin && !f.back) continue;
      if (o.dmax != null && (d >= o.dmax || f.back)) continue;
      const k = (0.4 + 0.62 * max(0, dot3(n, L)) + 0.12 * n[1]) * (o.k ?? 1) + (f.lit || 0);
      let c1 = tone(f.col, k + 0.17), c2 = tone(f.col, k), c3 = tone(f.col, k - 0.16);
      if (o.fog) { const u = clamp((d - o.fog[1]) / (o.fog[2] - o.fog[1]), 0, 0.92); c1 = tint(c1, o.fog[0], u); c2 = tint(c2, o.fog[0], u); c3 = tint(c3, o.fog[0], u); }
      if (f.a != null) { c.save(); c.globalAlpha *= f.a; }
      poly(c, q, A > 160 ? vfade(c, q, c1, c2, c3) : c2, rgba(c2, 0.68), 0.84);
      if (f.a != null) c.restore();
      if (f.em > 0) { const m = P.proj(cen); if (m) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, m[0], m[1], min(500, P.f * (f.er || 60) / m[2]), f.emc || f.col, f.em); c.restore(); } }
    }
    return list.length;
  }
  const quad = (a, b, cc, d, col, extra) => Object.assign({ p: [a, b, cc, d], col }, extra);

  // ---- The Gokai Galleon: a red hull with a gold wale, a raised stern, three masts with billowing sails, cannon ports
  // and a stern full of lit windows. Local units: about 1000 long, bow at +z. ----
  const HULL_Z = [-470, -400, -300, -180, -60, 60, 180, 290, 370, 430, 470];
  const hw = z => z < -400 ? 108 : z > 300 ? lerp(118, 14, phase(z, 300, 470) ** 1.3) : 108 + 44 * sin(PI * phase(z, -420, 320));
  const rail = z => z < -260 ? 205 - 40 * phase(z, -470, -260) : z > 330 ? 132 + 60 * phase(z, 330, 470) : 128;
  const keel = z => z > 330 ? lerp(-118, -20, phase(z, 330, 470)) : z < -380 ? lerp(-118, -60, phase(z, -380, -470)) : -118;
  function hullSection(z, side) {
    const w = hw(z), r = rail(z), k = keel(z);
    return [[0, k, z], [side * w * 0.62, k * 0.72, z], [side * w, k * 0.18, z], [side * w * 1.02, r * 0.46, z], [side * w * 0.96, r * 0.64, z], [side * w * 0.9, r, z]];
  }
  const HULL_COLS = ['#2a1210', '#3a1612', hullR, gold, hullR];
  // o: { c, s, yaw, pitch, roll, sail (billow 0-1), lit (starlight on the sails), ports (glow 0-1, or a function of the
  // port index), noMain (leave out the main mast for the landing), flagT }
  function galleonFaces(o, out = []) {
    const T = xform(o), ctrL = z => T([0, 40, z]);
    for (const side of [-1, 1]) {
      for (let i = 0; i < HULL_Z.length - 1; i++) {
        const a = hullSection(HULL_Z[i], side), b = hullSection(HULL_Z[i + 1], side), zc = (HULL_Z[i] + HULL_Z[i + 1]) / 2;
        for (let j = 0; j < 5; j++) out.push(quad(T(a[j]), T(b[j]), T(b[j + 1]), T(a[j + 1]), HULL_COLS[j], { ctr: ctrL(zc) }));
      }
    }
    // the deck, the forecastle and the raised stern deck
    for (let i = 0; i < HULL_Z.length - 1; i++) {
      const z0 = HULL_Z[i], z1 = HULL_Z[i + 1], y0 = (z0 < -260 ? rail(z0) : z0 > 330 ? rail(z0) : 104), y1 = (z1 < -260 ? rail(z1) : z1 > 330 ? rail(z1) : 104);
      out.push(quad(T([-hw(z0) * 0.88, y0 - 14, z0]), T([hw(z0) * 0.88, y0 - 14, z0]), T([hw(z1) * 0.88, y1 - 14, z1]), T([-hw(z1) * 0.88, y1 - 14, z1]), wood, { ctr: T([0, -200, (z0 + z1) / 2]), back: true }));
    }
    // the stern: a transom with a gallery of lit windows
    const sz = HULL_Z[0], sw = hw(sz), sr = rail(sz);
    out.push(quad(T([-sw * 0.9, sr, sz]), T([sw * 0.9, sr, sz]), T([sw * 1.0, -20, sz]), T([-sw * 1.0, -20, sz]), deep(hullR, 0.2), { ctr: T([0, 60, 0]) }));
    for (let j = 0; j < 4; j++) {
      const x0 = -sw * 0.7 + j * sw * 0.38, y0 = sr * 0.42, y1 = sr * 0.72;
      out.push(quad(T([x0, y0, sz - 2]), T([x0 + sw * 0.26, y0, sz - 2]), T([x0 + sw * 0.26, y1, sz - 2]), T([x0, y1, sz - 2]), '#ffcf6a', { ctr: T([0, 60, 0]), em: 0.5, emc: '#ffb040', er: 50, lit: 0.4 }));
    }
    // the bowsprit
    const bs = [[0, 150, 440], [0, 230, 640]];
    for (const [dx, dy] of [[-7, 0], [7, 0], [0, 9]]) out.push(quad(T([bs[0][0] + dx, bs[0][1] + dy, bs[0][2]]), T([bs[1][0] + dx * 0.5, bs[1][1] + dy * 0.5, bs[1][2]]), T([bs[1][0], bs[1][1] - 6, bs[1][2]]), T([bs[0][0], bs[0][1] - 9, bs[0][2]]), wood, { two: true }));
    // cannon ports along both sides
    for (const side of [-1, 1]) for (let j = 0; j < 7; j++) {
      const z = -300 + j * 90, w = hw(z) * 1.03 * side, y = rail(z) * 0.5, g = typeof o.ports === 'function' ? o.ports(j, side) : (o.ports || 0);
      out.push(quad(T([w, y - 14, z - 16]), T([w, y - 14, z + 16]), T([w, y + 14, z + 16]), T([w, y + 14, z - 16]), g > 0.05 ? '#ffd27a' : '#141014', { ctr: ctrL(z), em: g, emc: '#ffb040', er: 70, lit: g * 0.6 }));
    }
    fittings(T,out,o);
    // masts, yards and sails
    const masts = [[250, 720, 0.82], [10, 860, 1], [-250, 660, 0.74]];
    masts.forEach(([mz, mh, sc], mi) => {
      // Looking forward from the quarterdeck puts the rear cloth between
      // the lens and the fighters. Frame that shot from inside both yards.
      if ((o.noMain && mi === 1) || (o.onDeck && mz < 200)) return;
      const r = 12 * sc, y0 = 100;
      for (let q = 0; q < 4; q++) {
        const a0 = q * PI / 2 + PI / 4, a1 = a0 + PI / 2;
        out.push(quad(T([r * cos(a0), y0, mz + r * sin(a0)]), T([r * cos(a1), y0, mz + r * sin(a1)]), T([r * 0.6 * cos(a1), y0 + mh, mz + r * 0.6 * sin(a1)]), T([r * 0.6 * cos(a0), y0 + mh, mz + r * 0.6 * sin(a0)]), '#5a3418', { ctr: T([0, y0 + mh / 2, mz]) }));
      }
      // two sails per mast, stacked, billowing forward
      for (let s2 = 0; s2 < 2; s2++) {
        const yb = y0 + mh * (0.22 + s2 * 0.38), yt = yb + mh * 0.34 * (1 - s2 * 0.15), wb = 190 * sc * (1 - s2 * 0.18), wt = 170 * sc * (1 - s2 * 0.24);
        const bul = (40 + 70 * (o.sail ?? 0.6)) * sc, N = 6, M = 4;
        const S = (u, v) => cloth(mz,wb,wt,yb,yt,bul,u,v);
        for (let a = 0; a < N; a++) for (let bb = 0; bb < M; bb++) {
          out.push(quad(T(S(a / N, bb / M)), T(S((a + 1) / N, bb / M)), T(S((a + 1) / N, (bb + 1) / M)), T(S(a / N, (bb + 1) / M)), (a===0||a===N-1)?hullR:bb===0?brass:a%2?sailC:ivory, { two: true, lit: 0.18+(o.lit || 0) * (0.3 + 0.2 * sin(a + bb)) }));
        }
        // the yard above each sail
        out.push(quad(...[[-1,4],[1,4],[1,14],[-1,14]].map(([d,dy])=>T([d*wt*1.06,yt+dy,mz+14+d*wt*0.5724])), '#4a2a14', {two:true}));
      }
    });
    return out;
  }
  // The Gokaiger mark on the main sail and the flag at the masthead: drawn after the ship's faces.
  function galleonMarks(c, P, o, a = 1) {
    const T = xform(o);
    if (!o.noMain) {
      const mz = 10, mh = 860, yb = 100 + mh * 0.22, yt = yb + mh * 0.34, bul = 40 + 70 * (o.sail ?? 0.6);
      const S = (u, v) => cloth(mz,190,170,yb,yt,bul,u,v);
      emblemOn(c, P, (u, v) => T(S(0.5 + u * 0.22, 0.5 + v * 0.3)), a);
    }
    if (o.noMain) return;
    ports(c,P,o);
    // the flag: a black pennant rippling from the main masthead
    const top = [0, 100 + 860 + 10, 10], flagT = o.flagT || 0, pts = [];
    for (let j = 0; j <= 6; j++) pts.push([0, 0, -j * 26, 18 * sin(flagT * 6 - j * 0.9) * (j / 6)]);
    const fa = [], fb = [];
    for (const [, , dz, wv] of pts) { fa.push(P.proj(T([wv, top[1], top[2] + dz]))); fb.push(P.proj(T([wv, top[1] - 70, top[2] + dz]))); }
    if (fa.every(Boolean) && fb.every(Boolean)) {
      c.save(); c.globalAlpha *= a;
      poly(c, [...fa.map(xy), ...fb.reverse().map(xy)], fade(c, fa[0][0], fa[0][1], fa[6][0], fa[6][1], '#2a2a30', '#101014', '#2a2a30'));
      const m = mix(xy(fa[2]), xy(fb[fb.length - 1 - 2]), 0.5), s = hypot(fa[0][0] - fb[fb.length - 1][0], fa[0][1] - fb[fb.length - 1][1]) / 70;
      skull(c, m[0], m[1], s * 22, white, 0.9);
      c.restore();
    }
  }
  // the Gokaiger mark: a skull in a pirate hat over crossed sabres, mapped onto a surface by S(u, v), u and v in -1..1
  function emblemOn(c, P, S, a = 1) {
    const ring2 = (cx, cy, rx, ry, n = 14) => Array.from({ length: n }, (_, i) => [cx + rx * cos(i * tau / n), cy + ry * sin(i * tau / n)]);
    const shapes = [
      [ring2(0, 0.05, 0.42, 0.42), '#141418'],
      [[[-0.62, 0.42], [0.62, 0.42], [0.36, 0.7], [-0.36, 0.7]], '#141418'],
      [[[-0.9, -0.62], [-0.78, -0.74], [0.9, 0.62], [0.78, 0.74]], gold],
      [[[0.9, -0.62], [0.78, -0.74], [-0.9, 0.62], [-0.78, 0.74]], gold],
      [ring2(-0.15, 0.08, 0.1, 0.1, 8), sailC],
      [ring2(0.15, 0.08, 0.1, 0.1, 8), sailC]
    ];
    c.save(); c.globalAlpha *= a;
    for (const [pts, col] of shapes) {
      const q = projAll(P, pts.map(([u, v]) => S(u, v)), 3);
      if (q) poly(c, q.map(xy), col);
    }
    c.restore();
  }
  // the same mark flat on the screen (the flag, the map's seal, the stamp)
  function skull(c, x, y, r, col, a = 1) {
    c.save(); c.globalAlpha *= a; c.translate(x, y);
    c.lineWidth = r * 0.18; c.strokeStyle = col; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-r, -r * 0.8); c.lineTo(r, r * 0.8); c.moveTo(r, -r * 0.8); c.lineTo(-r, r * 0.8); c.stroke();
    disc(c, 0, -r * 0.05, r * 0.5, col);
    poly(c, [[-r * 0.3, r * 0.3], [r * 0.3, r * 0.3], [r * 0.22, r * 0.58], [-r * 0.22, r * 0.58]], col);
    poly(c, [[-r * 0.75, -r * 0.42], [r * 0.75, -r * 0.42], [r * 0.4, -r * 0.62], [0, -r * 0.95], [-r * 0.4, -r * 0.62]], col);
    disc(c, -r * 0.18, -r * 0.05, r * 0.12, '#101014'); disc(c, r * 0.18, -r * 0.05, r * 0.12, '#101014');
    c.restore();
  }

  // ---- Zangyack ships: grey wedges with red armour and a red engine glow; and the flagship, a fortress with a long
  // armoured prow, red lights down its flanks and towers on its back. ----
  function warshipFaces(o, out = []) {
    const T = xform(o), ctr = T([0, 0, 0]);
    const ring1 = (z, w, h) => [[-w, 0, z], [-w * 0.5, h, z], [w * 0.5, h, z], [w, 0, z], [w * 0.5, -h * 0.7, z], [-w * 0.5, -h * 0.7, z]];
    const R = [ring1(-120, 46, 34), ring1(10, 62, 46), ring1(110, 40, 30), ring1(200, 6, 6)];
    const cols = [zGrey, zRed, zGrey, zDark, zDark, zGrey];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) { const jj = (j + 1) % 6; out.push(quad(T(R[i][j]), T(R[i + 1][j]), T(R[i + 1][jj]), T(R[i][jj]), cols[j], { ctr })); }
    out.push({ p: R[0].map(T), col: '#ff3a2a', ctr, em: o.eng ?? 0.9, emc: '#ff4a2a', er: 70, lit: 0.6 });
    for (const sd of [-1, 1]) out.push({ p: [T([sd * 50, 0, -90]), T([sd * 170, -10, -150]), T([sd * 150, -4, -40]), T([sd * 56, 0, 40])], col: zRed, two: true });
    return out;
  }
  function flagshipFaces(o, out = []) {
    const T = xform(o), ctr = T([0, 0, 0]);
    const ring1 = (z, w, h) => [[-w, 0, z], [-w * 0.8, h, z], [w * 0.8, h, z], [w, 0, z], [w * 0.7, -h, z], [-w * 0.7, -h, z]];
    const R = [ring1(-900, 260, 200), ring1(-300, 340, 260), ring1(400, 300, 220), ring1(900, 150, 120), ring1(1180, 30, 40)];
    const cols = ['#3a2a2a', '#5a2420', '#5a2420', '#3a2a2a', '#1a1414', '#2a1e1e'];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) { const jj = (j + 1) % 6; out.push(quad(T(R[i][j]), T(R[i + 1][j]), T(R[i + 1][jj]), T(R[i][jj]), cols[j], { ctr })); }
    out.push({ p: R[0].map(T), col: '#ff4a2a', ctr, em: 1, emc: '#ff5a2a', er: 300, lit: 0.5 });
    // the armoured prow: a tall crest like a horse's head, and two tusks below it
    out.push({ p: [T([0, 120, 700]), T([0, 620, 980]), T([0, 520, 1120]), T([0, 60, 1180])], col: '#6a2a24', two: true });
    out.push({ p: [T([-20, 560, 990]), T([20, 560, 990]), T([0, 520, 1110])], col: '#ff3a2a', two: true, em: o.lamps ?? 0.6, emc: '#ff3a2a', er: 80 });
    for (const sd of [-1, 1]) out.push({ p: [T([sd * 120, -40, 850]), T([sd * 180, -120, 1250]), T([sd * 90, -80, 880])], col: '#c8b8a0', two: true });
    // towers on its back
    for (let j = 0; j < 4; j++) {
      const z = -600 + j * 340, w = 70 + 30 * (j % 2), h = 260 + 140 * ((j + 1) % 2), y0 = 230;
      const b = [[-w, y0, z - w], [w, y0, z - w], [w, y0, z + w], [-w, y0, z + w]], tp = b.map(p => [p[0] * 0.6, y0 + h, z + (p[2] - z) * 0.6]), tc = T([0, y0 + h / 2, z]);
      for (let q = 0; q < 4; q++) out.push(quad(T(b[q]), T(b[(q + 1) % 4]), T(tp[(q + 1) % 4]), T(tp[q]), q % 2 ? '#4a2222' : '#3a2626', { ctr: tc }));
      out.push({ p: tp.map(T), col: '#6a3030', ctr: tc });
    }
    // red lights down both flanks
    for (const sd of [-1, 1]) for (let j = 0; j < 9; j++) {
      const z = -700 + j * 170, w = sd * (lerp(320, 260, j / 9) + 6);
      out.push(quad(T([w, 30, z]), T([w, 30, z + 40]), T([w, 60, z + 40]), T([w, 60, z]), '#ff3a2a', { ctr, em: o.lamps ?? 0.6, emc: '#ff3a2a', er: 90, lit: 0.5 }));
    }
    return out;
  }

  // ---- Sky, space and clouds. ----
  const SKIES = {   // top, middle, horizon
    war: ['#1a0608', '#7a1a10', '#ff8a3a'],
    day: ['#1a62b0', '#4aa0e0', '#dff2ff'],
    noon: ['#2a70c0', '#7ab8e8', '#f4f0e0'],
    gold: ['#3a2a5a', '#e07a4a', '#ffd890'],
    dusk: ['#1a1a40', '#c0506a', '#ffb070'],
    eve: ['#080a20', '#2a2a5a', '#8a5a7a']
  };
  const skyMix = (A, B, u) => [0, 1, 2].map(j => tint(SKIES[A][j], SKIES[B][j], u));
  function skyBack(c, X, Y, P, cols, o = {}) {
    const hz = P ? P.horizon : 0;
    c.fillStyle = fade(c, 0, -Y * 1.8, 0, max(-Y * 1.2, min(Y * 1.6, hz + 60)), cols[0], cols[1], cols[2]);
    c.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    skySea(c,X,Y,hz,cols[2],13);
    if (o.sun && P) {
      const sp = farPoint(P, o.sun[0], o.sun[1]);
      if (sp) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, sp[0], sp[1], o.sunR || 900, o.sunC || '#ffd8a0', 0.6); glow(c, sp[0], sp[1], 240, o.sunC || '#fff0c8', 0.8); disc(c, sp[0], sp[1], o.disc || 38, rgba('#fff8e8', 0.95)); c.restore(); }
    }
  }
  // Stars on the sphere around the camera; spin turns the whole sky about the view axis (the years passing).
  const STARS = Array.from({ length: 700 }, (_, i) => { const u = noise(i + 40) * 2 - 1, an = noise(i + 41) * tau, r = sqrt(1 - u * u); return [r * cos(an), u, r * sin(an), 0.5 + 1.8 * noise(i + 42) ** 3, noise(i + 43)]; });
  function starfield(c, P, a = 1, spin = 0, t = 0) {
    if (a <= 0) return;
    c.save(); c.rotate(spin);
    const cols = [white, '#cfe0ff', '#ffe0c0'];
    for (let k = 0; k < 3; k++) {
      c.fillStyle = rgba(cols[k], a * 0.85); c.beginPath();
      for (let i = k; i < STARS.length; i += 3) {
        const s = STARS[i], q = P.proj([P.pos[0] + s[0] * 1e5, P.pos[1] + s[1] * 1e5, P.pos[2] + s[2] * 1e5]);
        if (!q || abs(q[0]) > 3000 || abs(q[1]) > 3000) continue;
        const r = s[3] * (0.7 + 0.3 * sin(t * 2 + i));
        c.moveTo(q[0] + r, q[1]); c.arc(q[0], q[1], r, 0, tau);
      }
      c.fill();
    }
    c.restore();
  }
  function nebula(c, P, a = 1) {
    if (a <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    const N = [[0.4, 0.15, '#7a3aff', 1600], [0.9, -0.1, '#2ab8d8', 1300], [-0.5, 0.3, '#ff4a8a', 1200], [1.6, 0.25, '#3a5aff', 1500], [-1.4, -0.2, '#8a2aa0', 1400], [2.6, 0.1, '#2a9ab0', 1400]];
    for (const [az, el, col, r] of N) { const q = farPoint(P, az, el); if (q) { glow(c, q[0], q[1], r, col, 0.22 * a); glow(c, q[0] + 300, q[1] - 120, r * 0.6, col, 0.16 * a); } }
    c.restore();
  }
  // Earth: a blue planet with cloud bands and a thin bright rim of atmosphere.
  function planet(c, x, y, r, t, a = 1) {
    if (a <= 0 || r < 1) return;
    c.save(); c.globalAlpha *= a;
    c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y, r * 1.35, '#4ab8ff', 0.5); c.restore();
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
    g.addColorStop(0, '#8ad8ff'); g.addColorStop(0.45, '#2a78c8'); g.addColorStop(0.85, '#0a2a6a'); g.addColorStop(1, '#040c24');
    disc(c, x, y, r, g);
    c.save(); c.beginPath(); c.arc(x, y, r, 0, tau); c.clip();
    world(c,x,y,r,t);
    const night = c.createRadialGradient(x + r * 0.5, y + r * 0.5, r * 0.2, x + r * 0.3, y + r * 0.3, r * 1.3);
    night.addColorStop(0, rgba('#000010', 0.7)); night.addColorStop(1, rgba('#000010', 0));
    c.fillStyle = night; c.fillRect(x - r, y - r, r * 2, r * 2);
    c.restore();
    ring(c, x, y, r, rgba('#bfefff', 0.6), max(1, r * 0.006));
    c.restore();
  }
  // A deck of clouds at height y, drawn as depth items so the ships can pass in front and behind.
  const DECK = Array.from({ length: 170 }, (_, i) => [(noise(i + 900) - 0.5) * 18000, (noise(i + 901) - 0.5) * 18000, 320 + 460 * noise(i + 902), noise(i + 903) * 240]);
  function cloudDeck(items, c, P, y, cols, o = {}) {
    const lim = o.far || 13000;
    for (const [cx, cz, r, dy] of DECK) {
      const p = [cx + (o.drift || 0), y + dy, cz + (o.driftZ || 0)];
      const v = P.view(p);
      if (v[2] < 40 || v[2] > lim) continue;
      const q = P.proj(p);
      if (!q || abs(q[0]) > 4000 || abs(q[1]) > 4000) continue;
      const rr = r * 2.2 * P.f / q[2] / 330;
      if (rr < 0.02) continue;
      items.push({ d: v[2] + (o.bias || 0), draw: () => {
        const fogU = clamp(v[2] / lim, 0, 1);
        c.save(); c.globalAlpha *= (o.a ?? 1) * (1 - fogU * 0.6) * clamp((v[2] - 40) / 300, 0, 1);
        cloud(c, q[0], q[1], rr, tint(cols[0], cols[2], fogU * 0.5), cols[1], cols[0], 0.35);
        c.restore();
      } });
    }
  }
  function motes(c, X, Y, t, n, col, a, seed = 0, v = 1) {
    if (a <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgba(col, a); c.beginPath();
    for (let i = 0; i < n; i++) {
      const x = -X * 1.2 + frac(noise(i + seed) + t * 0.01 * v * (0.3 + noise(i + seed + 1))) * X * 2.4;
      const y = -Y * 1.2 + frac(noise(i + seed + 2) - t * 0.012 * v * (0.4 + noise(i + seed + 3))) * Y * 2.4, r = 0.6 + 2.2 * noise(i + seed + 4);
      c.moveTo(x + r, y); c.arc(x, y, r, 0, tau);
    }
    c.fill(); c.restore();
  }
  function rays(c, x, y, n, len, w, col, a, spin = 0) {
    if (a <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let r = 0; r < n; r++) { const an = r * tau / n + spin; poly(c, [[x, y], polar(x, y, an - w, len), polar(x, y, an + w, len)], rgba(col, a * (0.5 + 0.5 * noise(r + 60)))); }
    c.restore();
  }

  // ---- Fire and smoke: an explosion (fireball, smoke, sparks and debris) and the cannons' muzzle flash and smoke. ----
  function burst(c, x, y, r, u, seed = 0, hot = fire) {
    if (u <= 0 || u >= 1) return;
    c.save();
    const sm = ease(u);
    for (let i = 0; i < 9; i++) {
      const an = noise(i + seed) * tau, d = r * sm * (0.3 + 0.8 * noise(i + seed + 1)), rr = r * (0.3 + 0.5 * u) * (0.6 + 0.5 * noise(i + seed + 2));
      const px = x + cos(an) * d, py = y + sin(an) * d - u * r * 0.4;
      c.globalAlpha = (1 - u) * 0.85;
      disc(c, px, py, rr, fade(c, px, py - rr, px, py + rr, '#6a5a5a', '#2a2228', '#100c10'));
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'lighter';
    const core = 1 - phase(u, 0.05, 0.6);
    glow(c, x, y, r * (1.2 + 1.5 * u), hot, core);
    glow(c, x, y, r * 0.7 * (0.5 + u), '#fff0c0', core);
    for (let i = 0; i < 22; i++) {
      const an = noise(i + seed + 30) * tau, sp = 0.5 + noise(i + seed + 31), d = r * 2.2 * sm * sp, p0 = polar(x, y, an, d), p1 = polar(x, y, an, d * 0.82);
      line(c, [p1, [p0[0], p0[1] + u * u * r * 0.6]], rgba(i % 3 ? '#ffc060' : white, (1 - u)), 1.5 + 2 * noise(i + seed + 32));
    }
    c.restore();
  }
  function muzzle(c, x, y, ang, s, u, seed = 0) {
    if (u <= 0 || u >= 1) return;
    c.save();
    for (let i = 0; i < 8; i++) {
      const d = s * (0.4 + 1.6 * ease(u) * (0.4 + noise(i + seed))), sp = (noise(i + seed + 1) - 0.5) * 0.9, p = polar(x, y, ang + sp, d), rr = s * (0.25 + 0.5 * u) * (0.6 + 0.6 * noise(i + seed + 2));
      c.globalAlpha = (1 - u) * 0.7;
      disc(c, p[0], p[1] - u * s * 0.3, rr, fade(c, p[0], p[1] - rr, p[0], p[1] + rr, '#f4eee4', '#a8a4a0', '#5a5658'));
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'lighter';
    const fl = 1 - phase(u, 0, 0.22);
    if (fl > 0) { glow(c, ...polar(x, y, ang, s * 0.4), s * 1.6, '#ffb040', fl); poly(c, [polar(x, y, ang + 0.5, s * 0.15), polar(x, y, ang, s * 1.3 * fl), polar(x, y, ang - 0.5, s * 0.15)], rgba('#fff4c0', fl)); }
    c.restore();
  }
  // a cannonball with a gold streak behind it
  function shot(c, p0, p1, w, col = '#ffd27a', a = 1) {
    if (a <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    line(c, [p0, p1], rgba(col, 0.25 * a), w * 3); line(c, [mix(p0, p1, 0.4), p1], rgba(col, 0.7 * a), w); glow(c, p1[0], p1[1], w * 6, col, a); disc(c, p1[0], p1[1], w * 0.6, rgba(white, a));
    c.restore();
  }
  // a gold coin seen spinning about its vertical axis
  function coin(c, x, y, r, spin, a = 1) {
    const w = abs(cos(spin)) * r;
    if (a <= 0 || r < 0.5) return;
    c.save(); c.globalAlpha *= a;
    c.fillStyle = '#7a5410'; c.beginPath(); c.ellipse(x + (cos(spin) > 0 ? 1.4 : -1.4) * r * 0.12, y, max(0.5, w), r, 0, 0, tau); c.fill();
    c.fillStyle = fade(c, x - w, y - r, x + w, y + r, '#fff2b0', gold, '#a8741c'); c.beginPath(); c.ellipse(x, y, max(0.4, w * 0.92), r * 0.92, 0, 0, tau); c.fill();
    if (w > r * 0.5) { c.strokeStyle = rgba('#8a5a10', 0.7); c.lineWidth = max(0.6, r * 0.12); c.beginPath(); c.ellipse(x, y, w * 0.6, r * 0.6, 0, 0, tau); c.stroke(); }
    c.restore();
  }

  // ---- People, as shaded figures: the five in their coats or suits, Zangyack's soldiers, the commander, and the
  // townspeople. Feet at (x, y), about 300 units tall at s = 1. ----
  function limb(c, a, b, w0, w1, cols, rim = null) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    poly(c, [[a[0] + nx * w0, a[1] + ny * w0], [b[0] + nx * w1, b[1] + ny * w1], [b[0] - nx * w1, b[1] - ny * w1], [a[0] - nx * w0, a[1] - ny * w0]], fade(c, a[0] + nx * w0, a[1] + ny * w0, a[0] - nx * w0, a[1] - ny * w0, cols[0], cols[1], cols[2]));
    disc(c, b[0], b[1], w1, cols[1]);
    if (rim) line(c, [[a[0] + nx * w0, a[1] + ny * w0], [b[0] + nx * w1, b[1] + ny * w1]], rim, 1.6);
  }
  const shades = col => [light(col, 0.35), col, deep(col, 0.45)];
  // o: { suit 0-1 (blend from coat to suit), pose: 'stand' | 'sit' | 'sabre' | 'raise' | 'spin', face (1 right, -1
  // left), t, col (override, for the legend shifts), a, sabre (glow), stand (0-1, sitting to standing) }
  function pirate(c, x, y, s, j, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0) return;
    const m = TEAM[j], suit = o.suit || 0, col = o.col || m.c, dir = o.face || 1, t = o.t || 0;
    const sitU = o.pose === 'sit' ? 1 - (o.stand || 0) : 0;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * dir, s);
    const hip = [0, -150 + 60 * sitU], sh = [0, -240 + 60 * sitU], head = [0, -282 + 60 * sitU];
    const coat = suit > 0.5 ? col : m.coat, body = suit > 0.5 ? col : '#2a2430';
    const legC = suit > 0.5 ? shades('#1a1a1e') : shades('#2a2a34'), skin = ['#ffe0c4', '#f0c0a0', '#b88870'];
    // legs
    const kneeL = sitU > 0.5 ? [-40, -90] : [-22, -76], kneeR = sitU > 0.5 ? [44, -92] : [24, -76];
    const footL = sitU > 0.5 ? [-46, 0] : [-30, 0], footR = sitU > 0.5 ? [50, 0] : [32, 0];
    limb(c, [hip[0] - 16, hip[1]], kneeL, 17, 14, legC); limb(c, kneeL, footL, 14, 12, legC);
    limb(c, [hip[0] + 16, hip[1]], kneeR, 17, 14, legC); limb(c, kneeR, footR, 14, 12, legC);
    for (const f of [footL, footR]) poly(c, [[f[0] - 14, f[1] - 14], [f[0] + 20, f[1] - 12], [f[0] + 24, f[1]], [f[0] - 16, f[1]]], '#141418');
    // coat tails, flaring with the wind
    const flare = o.flare || 0;
    poly(c, [[-36, sh[1] + 20], [36, sh[1] + 20], [44 + 30 * flare, hip[1] + 70 - 20 * flare], [8, hip[1] + 40], [-8, hip[1] + 40], [-44 - 40 * flare, hip[1] + 74 - 26 * flare]], fade(c, -40, sh[1], 40, hip[1] + 70, light(coat, 0.25), coat, deep(coat, 0.5)));
    // torso
    poly(c, [[-34, sh[1]], [34, sh[1]], [26, hip[1] + 6], [-26, hip[1] + 6]], fade(c, -34, sh[1], 34, hip[1], light(body, 0.35), body, deep(body, 0.45)));
    if (suit > 0.5) {
      poly(c, [[-14, sh[1] + 4], [14, sh[1] + 4], [6, hip[1] - 10], [-6, hip[1] - 10]], rgba(white, 0.85));
      box(c, -28, hip[1] - 4, 56, 12, '#141418'); disc(c, 0, hip[1] + 2, 7, gold);
    } else {
      poly(c, [[-20, sh[1] + 2], [20, sh[1] + 2], [0, sh[1] + 46]], j === 4 ? '#fff0f6' : '#e8e0d4');
    }
    // lapels of the coat
    poly(c, [[-34, sh[1]], [-12, sh[1]], [-20, hip[1] + 10], [-30, hip[1] + 8]], fade(c, -34, sh[1], -12, hip[1], light(coat, 0.4), coat, deep(coat, 0.3)));
    poly(c, [[34, sh[1]], [12, sh[1]], [20, hip[1] + 10], [30, hip[1] + 8]], fade(c, 34, sh[1], 12, hip[1], deep(coat, 0.2), coat, deep(coat, 0.5)));
    // arms
    const armC = shades(coat), handC = suit > 0.5 ? shades('#f4f4f4') : skin;
    let elL = [-46, sh[1] + 50], hdL = [-44, sh[1] + 100], elR = [46, sh[1] + 50], hdR = [48, sh[1] + 100];
    if (o.pose === 'sabre') { elR = [70, sh[1] + 10]; hdR = [96, sh[1] - 34]; elL = [-50, sh[1] + 46]; hdL = [-30, sh[1] + 84]; }
    if (o.pose === 'raise') { elR = [56, sh[1] - 40]; hdR = [62, sh[1] - 96]; }
    if (o.pose === 'spin') { elR = [64, sh[1] + 20]; hdR = [92, sh[1] + 4]; }
    if (sitU > 0.5) { elL = [-44, sh[1] + 54]; hdL = [-10, sh[1] + 72]; elR = [44, sh[1] + 54]; hdR = [20, sh[1] + 66 + 8 * sin(t * 6)]; }
    limb(c, [-30, sh[1] + 8], elL, 12, 10, armC); limb(c, elL, hdL, 10, 9, handC);
    limb(c, [30, sh[1] + 8], elR, 12, 10, armC, rgba(white, 0.25)); limb(c, elR, hdR, 10, 9, handC);
    if (o.pose === 'sabre' || o.sabre > 0) {
      const tip = polar(hdR[0], hdR[1], -1.1, 150);
      line(c, [hdR, tip], '#d8dde4', 7); line(c, [hdR, tip], white, 2);
      poly(c, [polar(hdR[0], hdR[1], 0.5, 14), polar(hdR[0], hdR[1], -2.6, 14), polar(hdR[0], hdR[1], -1.1, 4)], gold);
      if (o.sabre > 0) { c.save(); c.globalCompositeOperation = 'lighter'; line(c, [hdR, tip], rgba(m.g, 0.6 * o.sabre), 16); glow(c, tip[0], tip[1], 60, m.g, o.sabre); c.restore(); }
    }
    // head
    if (suit > 0.5) {
      disc(c, head[0], head[1], 30, fade(c, -30, head[1] - 30, 30, head[1] + 30, light(col, 0.45), col, deep(col, 0.5)));
      // the visor: a dark band with a downward point, and a crest
      poly(c, [[-24, head[1] - 6], [24, head[1] - 6], [18, head[1] + 6], [4, head[1] + 8], [0, head[1] + 20], [-4, head[1] + 8], [-18, head[1] + 6]], '#0c0c10');
      line(c, [[-20, head[1] - 4], [10, head[1] - 4]], rgba(white, 0.5), 2);
      poly(c, [[-14, head[1] - 26], [14, head[1] - 26], [0, head[1] - 40]], deep(col, 0.2));
      c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba(white, 0.4); c.lineWidth = 2; c.beginPath(); c.arc(head[0], head[1], 28, -PI * 0.85, -PI * 0.35); c.stroke(); c.restore();
    } else {
      disc(c, head[0], head[1], 26, fade(c, -26, head[1] - 26, 26, head[1] + 26, skin[0], skin[1], skin[2]));
      poly(c, [[-28, head[1] - 4], [-24, head[1] - 26], [0, head[1] - 34], [24, head[1] - 26], [28, head[1] - 4], [16, head[1] - 16], [-10, head[1] - 18]], fade(c, -28, head[1] - 34, 28, head[1], light(m.hair, 0.3), m.hair, deep(m.hair, 0.4)));
      if (j === 1 || j === 4) poly(c, [[-26, head[1] - 10], [-34, head[1] + 30], [-18, head[1] + 24]], m.hair);
      disc(c, 10, head[1] - 2, 3, '#1a1210');
    }
    c.restore();
  }
  // Zangyack's foot soldiers: black and grey with a silver face plate and one red eye.
  function soldier(c, x, y, s, t, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * (o.face || 1), s); c.rotate(o.tilt || 0);
    const bob = 4 * sin(t * 7 + (o.seed || 0)), C = shades('#2a2c34');
    limb(c, [-14, -140], [-26, -70 + bob], 15, 12, C); limb(c, [-26, -70 + bob], [-30, 0], 12, 10, C);
    limb(c, [14, -140], [26, -70 - bob], 15, 12, C); limb(c, [26, -70 - bob], [30, 0], 12, 10, C);
    poly(c, [[-38, -236], [38, -236], [30, -138], [-30, -138]], fade(c, -38, -236, 38, -138, '#5a5e6a', '#2a2c34', '#0e0f14'));
    poly(c, [[-26, -226], [26, -226], [16, -170], [-16, -170]], fade(c, -26, -226, 26, -170, '#8a8e9a', '#5a5e6a', '#2a2c34'));
    limb(c, [-34, -226], [-52, -170 - bob], 11, 9, C); limb(c, [-52, -170 - bob], [-50, -120], 9, 8, C);
    limb(c, [34, -226], [56, -176 + bob], 11, 9, C); limb(c, [56, -176 + bob], [74, -210], 9, 8, C);
    line(c, [[74, -210], [100, -290]], '#7a7e88', 6);
    disc(c, 0, -268, 28, fade(c, -28, -296, 28, -240, '#4a4e5a', '#1e2028', '#08090c'));
    poly(c, [[-18, -282], [18, -282], [14, -254], [-14, -254]], fade(c, -18, -282, 18, -254, '#e0e4ea', '#9aa0aa', '#5a5e68'));
    c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 6, -270, 16, '#ff2a1a', 1); disc(c, 6, -270, 3.2, '#ffd0c0'); c.restore();
    c.restore();
  }
  // The commander who leads the first attack: a tall armoured figure with bone plates, horns and a long blade.
  function commander(c, x, y, s, t, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * (o.face || -1), s);
    const C = shades('#3a1e3a');
    limb(c, [-20, -170], [-36, -86], 22, 18, C); limb(c, [-36, -86], [-44, 0], 18, 16, C);
    limb(c, [20, -170], [36, -86], 22, 18, C); limb(c, [36, -86], [46, 0], 18, 16, C);
    poly(c, [[-62, -320], [62, -320], [44, -160], [-44, -160]], fade(c, -62, -320, 62, -160, '#6a3a6a', '#3a1e3a', '#12081a'));
    for (let r = 0; r < 4; r++) line(c, [[-40 + r * 3, -300 + r * 34], [40 - r * 3, -300 + r * 34]], '#d8ccb8', 7);
    limb(c, [-56, -306], [-90, -230], 16, 13, C); limb(c, [-90, -230], [-80, -160], 13, 11, C);
    limb(c, [56, -306], [96, -250], 16, 13, C); limb(c, [96, -250], [130, -300], 13, 11, C);
    line(c, [[130, -300], [200, -460]], '#b8a8c8', 9); line(c, [[130, -300], [200, -460]], white, 2);
    disc(c, 0, -360, 40, fade(c, -40, -400, 40, -320, '#e8dcc8', '#a8987a', '#4a3a2a'));
    poly(c, [[-30, -380], [-70, -450], [-20, -396]], '#e8dcc8'); poly(c, [[30, -380], [70, -450], [20, -396]], '#e8dcc8');
    disc(c, -14, -362, 9, '#120810'); disc(c, 14, -362, 9, '#120810');
    c.save(); c.globalCompositeOperation = 'lighter'; glow(c, -14, -362, 22, '#ff3a6a', 0.9); glow(c, 14, -362, 22, '#ff3a6a', 0.9); c.restore();
    c.restore();
  }
  // Townspeople: a woman or a child, in plain clothes, shrinking back.
  function person(c, x, y, s, kind, col, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0) return;
    const k = kind === 'child' ? 0.62 : 0.92;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * k * (o.face || 1), s * k);
    const C = shades(col), cower = o.cower || 0;
    limb(c, [-12, -140], [-20, 0], 13, 10, shades('#3a3a4a')); limb(c, [12, -140], [22, 0], 13, 10, shades('#3a3a4a'));
    poly(c, [[-30, -240 + 30 * cower], [30, -240 + 30 * cower], [38, -110], [-38, -110]], fade(c, -30, -240, 30, -110, C[0], C[1], C[2]));
    limb(c, [-26, -230 + 30 * cower], [-30, -186 + 20 * cower], 10, 9, C); limb(c, [26, -230 + 30 * cower], [12, -200 + 20 * cower], 10, 9, C);
    disc(c, 0, -272 + 32 * cower, 24, fade(c, -24, -296, 24, -248, '#ffe0c4', '#f0c0a0', '#b88870'));
    poly(c, [[-26, -270 + 32 * cower], [-22, -294 + 32 * cower], [0, -300 + 32 * cower], [22, -294 + 32 * cower], [26, -270 + 32 * cower], [10, -284 + 32 * cower]], '#3a2a1a');
    c.restore();
  }

  // ---- Navi: a round robot parrot with a gold body, a red crest and blue wings. ----
  function navi(c, x, y, s, t, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(o.spin || 0); c.scale(s * (o.face || 1), s);
    const flap = sin(t * (o.fast ? 30 : 16)) * (o.flap ?? 1);
    for (const sd of [-1, 1]) {
      c.save(); c.scale(1, 1); c.rotate(sd * (0.4 + 0.8 * flap) * (sd < 0 ? 1 : -1));
      poly(c, [[0, -10], [-110 * sd, -60 - 30 * flap], [-130 * sd, -10], [-100 * sd, 20], [-60 * sd, 24]], fade(c, 0, -60, -130 * sd, 20, '#8ad0ff', '#2a7ad8', '#0a2a6a'));
      for (let f = 0; f < 3; f++) line(c, [[-40 * sd, 4], [(-100 - f * 10) * sd, -30 + f * 18]], rgba('#bfe6ff', 0.6), 2);
      c.restore();
    }
    poly(c, [[-14, 40], [14, 40], [30, 92], [0, 80], [-30, 92]], fade(c, 0, 40, 0, 92, '#ff6a4a', '#c82a2a', '#6a1010'));
    disc(c, 0, 0, 52, fade(c, -40, -50, 40, 50, '#fff2a0', '#f0b820', '#8a5a08'));
    disc(c, 18, -30, 34, fade(c, 0, -60, 40, 0, '#fff6c0', '#f8c830', '#a87010'));
    poly(c, [[6, -60], [-14, -96], [10, -78], [6, -104], [26, -76], [34, -92], [36, -60]], fade(c, 0, -104, 0, -60, '#ff8a6a', '#e02a2a', '#8a1010'));
    poly(c, [[44, -36], [74, -26], [48, -14]], fade(c, 44, -36, 74, -14, '#ffe8a0', '#f08a20', '#8a4a10'));
    disc(c, 26, -36, 12, white); disc(c, 30, -36, 6, '#10141a');
    if (o.dizzy > 0) { c.save(); c.globalCompositeOperation = 'lighter'; for (let q = 0; q < 5; q++) { const p = polar(10, -130, t * 5 + q * tau / 5, 60); poly(c, Array.from({ length: 10 }, (_, i) => polar(p[0], p[1], i * PI / 5 - PI / 2, i % 2 ? 6 : 15)), rgba('#fff2a0', o.dizzy)); } c.restore(); }
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba(white, 0.5); c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 49, -PI * 0.9, -PI * 0.5); c.stroke(); c.restore();
    c.restore();
  }

  // ---- Navi's map: a sheet of parchment with burnt edges, inked coasts and isles, a seal with the Gokaiger mark, a
  // dotted route and the X. It unrolls from a roller at its left edge; route and burn run 0-1. ----
  const MAP_EDGE = Array.from({ length: 48 }, (_, i) => 0.03 + 0.05 * noise(i + 700));
  const ISLES = Array.from({ length: 9 }, (_, i) => [0.12 + 0.76 * noise(i + 720), 0.15 + 0.7 * noise(i + 721), 0.04 + 0.07 * noise(i + 722)]);
  const ROUTE = Array.from({ length: 40 }, (_, i) => { const u = i / 39; return [0.1 + 0.74 * u, 0.72 - 0.42 * u + 0.12 * sin(u * 7)]; });
  function treasureMap(c, x, y, W, H, o = {}) {
    const a = o.a ?? 1, open = o.open ?? 1, route = o.route || 0, burn = o.burn || 0, t = o.t || 0;
    if (a <= 0 || open <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x - W / 2, y - H / 2); c.rotate(o.ang || 0);
    const w = W * open;
    c.save(); c.globalAlpha *= 0.4; poly(c, [[8, 14], [w + 8, 14], [w + 8, H + 14], [8, H + 14]], '#000000'); c.restore();
    // the sheet, with ragged edges
    const pts = [];
    for (let i = 0; i < 12; i++) pts.push([w * i / 11, H * MAP_EDGE[i]]);
    for (let i = 0; i < 12; i++) pts.push([w - W * MAP_EDGE[12 + i], H * i / 11]);
    for (let i = 0; i < 12; i++) pts.push([w * (1 - i / 11), H - H * MAP_EDGE[24 + i]]);
    for (let i = 0; i < 12; i++) pts.push([W * MAP_EDGE[36 + i], H * (1 - i / 11)]);
    c.save(); c.beginPath(); for (const p of pts) c.lineTo(...p); c.closePath(); c.clip();
    c.fillStyle = fade(c, 0, 0, W, H, '#f8e8b8', '#e0c48a', '#b8945a'); c.fillRect(0, 0, w, H);
    const g = c.createRadialGradient(w / 2, H / 2, H * 0.2, w / 2, H / 2, max(w, H) * 0.8); g.addColorStop(0, rgba('#fff6d8', 0)); g.addColorStop(1, rgba('#5a3a12', 0.55)); c.fillStyle = g; c.fillRect(0, 0, w, H);
    chart(c,W,H);
    // ink: isles, wave marks and the route
    c.strokeStyle = rgba('#5a3a1a', 0.85); c.lineWidth = max(1, W * 0.0035);
    for (const [ix, iy, ir] of ISLES) {
      if (ix * W > w) continue;
      c.beginPath();
      for (let k = 0; k <= 16; k++) { const an = k * tau / 16, rr = ir * W * (0.7 + 0.3 * noise(ix * 90 + k)); c.lineTo(ix * W + cos(an) * rr, iy * H + sin(an) * rr * 0.6); }
      c.closePath(); c.fillStyle = rgba('#a88a4a', 0.5); c.fill(); c.stroke();
    }
    for (let k = 0; k < 14; k++) { const wx = noise(k + 740) * W, wy = noise(k + 741) * H; if (wx > w) continue; c.beginPath(); c.arc(wx, wy, W * 0.012, PI, 0); c.arc(wx + W * 0.024, wy, W * 0.012, PI, 0); c.stroke(); }
    // the planet in the upper right, where the X is
    const xp = [0.84 * W, 0.3 * H];
    if (xp[0] < w) { c.beginPath(); c.arc(xp[0], xp[1], W * 0.07, 0, tau); c.fillStyle = rgba('#3a6a8a', 0.45); c.fill(); c.stroke(); c.beginPath(); c.ellipse(xp[0], xp[1], W * 0.07, W * 0.02, -0.2, 0, tau); c.stroke(); }
    // the route: red dashes, drawn up to route
    const n = floor(route * (ROUTE.length - 1));
    c.strokeStyle = rgba('#b01a1a', 0.9); c.lineWidth = max(1.4, W * 0.006); c.setLineDash([W * 0.016, W * 0.012]);
    c.beginPath(); for (let i = 0; i <= n; i++) { const p = ROUTE[i]; if (p[0] * W <= w) c.lineTo(p[0] * W, p[1] * H); } c.stroke(); c.setLineDash([]);
    if (route > 0 && route < 1) { const p = ROUTE[n]; c.save(); c.globalCompositeOperation = 'lighter'; glow(c, p[0] * W, p[1] * H, W * 0.04, '#ffb040', 0.8); c.restore(); }
    // the ship at the start of the route
    if (ROUTE[0][0] * W < w) { const s0 = [ROUTE[0][0] * W, ROUTE[0][1] * H]; poly(c, [[s0[0] - W * 0.03, s0[1]], [s0[0] + W * 0.03, s0[1]], [s0[0] + W * 0.02, s0[1] + W * 0.015], [s0[0] - W * 0.02, s0[1] + W * 0.015]], '#6a2a1a'); line(c, [s0, [s0[0], s0[1] - W * 0.04]], '#5a3a1a', 2); poly(c, [[s0[0], s0[1] - W * 0.04], [s0[0] + W * 0.025, s0[1] - W * 0.02], [s0[0], s0[1] - W * 0.01]], '#f4e8c8'); }
    // the X, and its burn
    const xe = ROUTE[ROUTE.length - 1], xq = [xe[0] * W, xe[1] * H];
    if (route > 0.97 && xq[0] < w) {
      const r = W * 0.035;
      if (burn > 0) {
        c.save(); c.globalCompositeOperation = 'lighter'; glow(c, xq[0], xq[1], r * (3 + 2 * burn), fire, burn); glow(c, xq[0], xq[1], r * 1.6, '#fff0a0', burn);
        for (let k = 0; k < 24; k++) { const an = noise(k + 760) * tau, d = r * (1 + 3 * frac(noise(k + 761) + t * 0.8)); disc(c, xq[0] + cos(an) * d * 0.6, xq[1] - d, 1.5 + 2 * noise(k + 762), rgba(k % 2 ? '#ffd060' : fire, burn * (1 - frac(noise(k + 761) + t * 0.8)))); }
        c.restore();
      }
      c.lineWidth = r * 0.45; c.strokeStyle = burn > 0.5 ? tint('#b01a1a', '#2a0a04', burn) : '#b01a1a';
      c.beginPath(); c.moveTo(xq[0] - r, xq[1] - r); c.lineTo(xq[0] + r, xq[1] + r); c.moveTo(xq[0] + r, xq[1] - r); c.lineTo(xq[0] - r, xq[1] + r); c.stroke();
    }
    // the seal in the lower left
    if (0.14 * W < w) { disc(c, 0.14 * W, 0.84 * H, W * 0.05, rgba('#8a1a1a', 0.85)); skull(c, 0.14 * W, 0.84 * H, W * 0.03, rgba('#f4d8a8', 0.9)); }
    c.restore();
    // the roller at the unrolling edge
    if (open < 1) {
      c.fillStyle = fade(c, w - 14, 0, w + 14, 0, '#f4dca0', '#c8a060', '#7a5a2a'); c.fillRect(w - 14, -6, 28, H + 12);
      disc(c, w, -6, 16, '#6a3a1a'); disc(c, w, H + 6, 16, '#6a3a1a');
    }
    c.restore();
  }

  // ---- The Mobirate: a gold and black phone with a key slot; the key turns in it. ----
  function mobirate(c, x, y, s, keyIn, keyTurn, t, a = 1) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    // the hand under it
    poly(c, [[-120, 160], [-90, 40], [90, 40], [130, 160], [150, 400], [-150, 400]], fade(c, -150, 40, 150, 400, '#ffe0c4', '#e8b090', '#8a5a40'));
    // body: a flip phone, lower half black, upper half gold
    c.fillStyle = fade(c, -80, -40, 80, 160, '#4a4a54', '#16161c', '#050508'); c.beginPath(); rrect(c, -78, -30, 156, 190, 26); c.fill();
    c.fillStyle = fade(c, -80, -230, 80, -30, '#fff0a0', gold, goldD); c.beginPath(); rrect(c, -74, -230, 148, 196, 26); c.fill();
    c.fillStyle = fade(c, 0, -210, 0, -80, '#2a3a5a', '#0a1428', '#000000'); c.fillRect(-52, -206, 104, 120);
    skull(c, 0, -146, 30, rgba(gold, 0.6 + 0.4 * keyTurn));
    for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) disc(c, -40 + q * 40, 20 + r * 40, 12, fade(c, 0, 8 + r * 40, 0, 32 + r * 40, '#5a5a66', '#2a2a32', '#101014'));
    // the slot and the key going in
    box(c, -14, 150, 28, 14, '#000000');
    if (keyIn > 0) {
      c.save(); c.translate(0, lerp(560, 260, ease(keyIn))); c.scale(cos(keyTurn * PI / 2) || 0.05, 1);
      keySprite(c, 0, 0, 260, 'gokaiger', 0, 1, 0.3);
      c.restore();
    }
    if (keyTurn > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 0, -146, 160, gold, keyTurn); glow(c, 0, 158, 90, '#ff5a4a', keyTurn); c.restore(); }
    c.restore();
  }

  function sabre(c, x, y, ang, len, a = 1, hot = 0) {
    const tip = polar(x, y, ang, len), n = [-sin(ang) * 12, cos(ang) * 12];
    poly(c, [[x + n[0], y + n[1]], [tip[0] + n[0] * 0.3, tip[1] + n[1] * 0.3], tip, [x - n[0] * 0.4, y - n[1] * 0.4]], fade(c, x, y, tip[0], tip[1], '#f4f8ff', '#b8c4d4', '#6a7484'), rgba('#10141a', 0.8), 2);
    line(c, [[x + n[0] * 0.6, y + n[1] * 0.6], mix([x, y], tip, 0.92)], rgba(white, 0.8), 2);
    poly(c, [polar(x, y, ang + PI / 2, 34), polar(x, y, ang - PI / 2, 34), polar(x, y, ang + PI, 14)], fade(c, x - 30, y - 30, x + 30, y + 30, '#fff0a0', gold, goldD), rgba('#2a1a04', 0.8), 2);
    if (hot > 0) { c.save(); c.globalCompositeOperation = 'lighter'; line(c, [[x, y], tip], rgba('#ffe8a0', 0.5 * hot), 34); glow(c, tip[0], tip[1], 140, gold, hot); c.restore(); }
    return tip;
  }
  const { rig, pose, path } = root.SentaiKeyTurnKit.canvas;
  const series = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
  const ink = '#070f27', ivory = '#fff4cb', brass = '#f2b84e';
  const metal = (c, y, h) => fade(c, 0, y, 0, y + h, '#9d551c', '#fff3b1', '#e5a339', '#934213');
  // A shot can take longer without slowing the motions authored on either side.
  function score(clock, beats) {
    let prev = [0, 0];
    for (const end of beats) {
      if (clock <= end[0]) return lerp(prev[1], end[1], phase(clock, prev[0], end[0]));
      prev = end;
    }
    return prev[1];
  }
  function heading(c, x, y, words, size, a = 1) {
    if (a <= 0) return;
    c.save(); c.translate(x, y); c.globalAlpha *= a;
    c.font = 'italic 1000 ' + size + 'px sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineJoin = 'round'; c.strokeStyle = ink; c.lineWidth = size * 0.15;
    c.strokeText(words, 0, 2); c.fillStyle = metal(c, -size * 0.48, size);
    c.fillText(words, 0, 0);
    c.restore();
  }
  function finish(c, X, Y) {
    const v = c.createRadialGradient(0, 0, 330, 0, 0, hypot(X, Y));
    v.addColorStop(0, '#05031a00'); v.addColorStop(0.72, '#05031a1a'); v.addColorStop(1, '#03061d96');
    full(c, X, Y, v);
  }
  function gleam(c, x, y, r, a, color = ivory) {
    if (r <= 0 || a <= 0) return;
    pose(c, x, y, r); c.globalAlpha *= a;
    glow(c, 0, 0, 1.6, color, 0.63);
    path(c, 'M0 -1Q.04 -.04 1.55 0Q.04 .04 0 1Q-.04 .04 -1.55 0Q-.04 -.04 0 -1', color);
    c.restore();
  }
  function wheel(c, x, y, r, spin, a) {
    pose(c, x, y, r / 400, spin); c.globalAlpha *= a;
    for (const radius of [322, 334, 369, 392]) ring(c, 0, 0, radius, brass, radius === 334 ? 7 : 2);
    for (let i = 0; i < 96; i++) {
      c.rotate(tau / 96);
      box(c, -1.7, -368, 3.4, i % 4 ? 11 : 27, ivory);
      if (i % 12) continue;
      poly(c, [[0,-403],[38,-292],[0,-230],[-38,-292]], ink, gold, 4);
      poly(c, [[0,-390],[25,-292],[0,-244]], metal(c, -390, 146));
      ring(c, 0, -293, 9, gold, 4);
    }
    c.restore();
  }
  // Moving light on cloud banks below the flight path. Keep the horizon continuous
  // even when the camera points below it and the projected clouds run out.
  function skySea(c, X, Y, hz, color, seed) {
    const y = clamp(hz, -Y, Y);
    const shade = tint(color, '#542861', 0.66);
    box(c, -2*X, y, 4*X, 2*Y-y, fade(c, 0, y, 0, 1.65*Y, color, shade, ink));
    for (let k = 0; k < 6; k++) {
      const h = y + (Y-y+130) * (k/6) ** 1.74;
      const crest=light(color,0.19-0.023*k);
      const bank=fade(c,0,h-72,0,h+138,crest,tint(color,shade,0.31+0.084*k),shade);
      c.beginPath(); c.moveTo(-2*X,2*Y);
      for(let i=0;i<52;i++){
        const x=(i/13-2)*X,n=i+seed+123*k;
        const top=h-(k+1)*(11*noise(n)+8*sin(i*0.44));
        c.lineTo(x,top);
        c.bezierCurveTo(x,top-10-k*3,x+X/13,top-9-k*2,x+X/13,top);
      }
      c.lineTo(2*X,2*Y); c.fillStyle=bank;c.save();c.globalAlpha*=0.33;c.fill();c.restore();
      c.save();c.globalAlpha*=0.46;
      for(let j=0;j<8;j++)cloud(c,(j/3.5-1)*X,h,0.43+0.67*noise(j+12*k),crest,shade,ivory,0.06);
      c.restore();
    }
  }
  // Screen-anchored scatter on the night side, broken coasts and spiral clouds
  // on the day side. All clipped to the limb of the planet.
  function world(c, x, y, r, t) {
    pose(c, x, y, r);
    for (let j = 0; j < 15; j++) {
      const dx = 2.8*frac(noise(j+80)+t*0.006)-1.4, dy = 1.7*noise(j+90)-0.95;
      const land = series(46, i => {
        const a = i*tau/46, m = 0.056+0.119*noise(j*50+i)+0.083*sin(2*a+j)+0.031*cos(7*a+j);
        return [dx+m*cos(a),dy+(0.51+0.6*noise(j))*m*sin(a)];
      });
      poly(c, land, fade(c,dx,dy-0.12,dx,dy+0.13,'#679d87','#266769','#184b58'), '#a4d4be', 0.002);
      for (const p of land) if (p[1] > -0.42) disc(c,...p,0.0019,ivory);
    }
    for (let j=0;j<18;j++) {
      const dx = 2.9*frac(noise(j+23)+t*0.009)-1.45, dy = noise(j+44)*1.88-0.94;
      for(let k=0;k<6;k++) {
        const pts=series(27,i=>{
          const a=i*0.32+t*0.054, m=i*0.013;
          return [dx+cos(a)*m,dy+0.31*m*sin(a)+k*0.005+noise(i+k*31)*0.012];
        });
        ribbon(c,pts,0.004+k*0.001,white,0.23);
      }
    }
    c.restore();
  }
  // The sails are braced across the ship rather than fixed perpendicular to
  // the keel. Use this surface for both the insignia and the cloth.
  function cloth(mz, wb, wt, yb, yt, bul, u, v) {
    const w = lerp(wb, wt, v), x = (2*u-1)*w;
    return [x, lerp(yb,yt,v)-19*sin(PI*u)*(1-v),
      mz+14+0.54*x+bul*sin(PI*u)*sin(PI*(0.15+0.85*v))];
  }
  function fittings(T, out, o) {
    const strip = (p,q,w,color,dir=[0,1,0])=>{
      const shift = (a,k)=>a.map((v,i)=>v+dir[i]*w*k);
      out.push(quad(T(shift(p,-1)),T(shift(q,-1)),T(shift(q,1)),T(shift(p,1)),color,{two:true,lit:0.22}));
    };
    for(const d of [-1,1]){
      for(let i=1;i<HULL_Z.length;i++){
        const a=HULL_Z[i-1], b=HULL_Z[i];
        for(const [idx,w,color] of [[1,3,brass],[2,4,gold],[4,4,ink],[5,6,brass]]){
          const edge=z=>{
            const p=hullSection(z,d)[idx]; p[0]+=d*2; return p;
          };
          strip(edge(a),edge(b),w,color);
        }
      }
      for(let i=0;i<13;i++){
        const z=-399+i*61, x=hw(z)*0.91*d;
        strip([x,rail(z),z],[x,rail(z)+30,z],3,brass,[0,0,1]);
        strip([x,rail(z)+30,z],[hw(z+61)*0.91*d,rail(z+61)+30,z+61],3,brass);
      }
      for(const [z,h] of [[-250,660],[10,860],[250,720]]){
        if((o.noMain&&z===10)||(o.onDeck&&z<200))continue;
        const top=[0,100+h,z];
        for(const off of [-95,0,95]){
          strip([d*hw(z+off)*0.88,rail(z+off),z+off],top,1.8,'#30202a',[1,0,0.75]);
        }
        strip([0,h+91,z],[0,h+71,z+221],2,ink);
        strip([0,h+52,z-38],[0,h+52,z+38],10,brass);
      }
    }
    for(let z=-240;z<=299;z+=36)strip([-120,91,z],[120,91,z],1,'#351620',[0,0,1]);
    // Triangular foresail and gilded figurehead.
    out.push({p:[[0,764,250],[0,243,620],[0,306,371]].map(T),col:'#ca2737',two:true,lit:0.22});
    strip([0,764,250],[0,243,620],4,brass);
    for(const d of [-1,1]){
      out.push({p:[[0,79,456],[0,205,542],[d*81,218,407],[d*44,134,435]].map(T),col:gold,two:true,lit:0.29});
    }
  }
  // A brass prow over a midnight breastplate. The same riveted V joins the
  // crew's armour and their giant, even at the wide end of the camera move.
  function insignia(c, part) {
    if (part.name !== 'chest') return;
    const mid = mix(part.a,part.b,0.57);
    pose(c,...mid,part.unit,atan2(part.b[0]-part.a[0],part.a[1]-part.b[1]));
    path(c,'M-23 -16L0 -8L23 -16L15 9L0 19L-15 9Z',ink,gold,2);
    skull(c,0,0,9,ivory);
    c.restore();
  }
  const crew = TEAM.map(o=>rig.figure('ranger',{look:{suit:o.c,trim:gold,dark:ink,accent:ivory,visor:'#040c26',decorate:insignia}}));
  const admiral = rig.figure('brute',{look:{suit:'#642959',dark:'#19142d',trim:'#e89462',horn:'#f8c494',eye:'#ff343a'}});
  const titan = rig.figure('mecha',{build:1.12,look:{
    suit:'#c82633',trim:gold,dark:'#172243',accent:'#ffda6d',visor:ink,eye:'#40edff',
    decorate(c,p){
      insignia(c,p);
      if (p.name==='head'){
        pose(c,...p.b,p.unit);
        path(c,'M-29 -5L-13 -3L0 -15L13 -3L29 -5L20 6L-20 6Z',ink,gold,2);
        skull(c,0,-4,6,ivory); c.restore();
      }
      if(!/^(fore|shin)/.test(p.name))return;
      const i={foreL:0,foreR:1,shinL:3,shinR:4}[p.name];
      if(i==null)return;
      pose(c,...mix(p.a,p.b,0.5),p.unit,atan2(p.a[0]-p.b[0],p.b[1]-p.a[1]));
      path(c,'M-11 -15H11L9 12L0 16L-9 12Z',fade(c,-10,0,11,0,navy,TEAM[i].g,TEAM[i].c),gold,1);
      box(c,-8,-11,16,2,ivory); c.restore();
    }
  }});
  function giant(c, x, y, s, a, t, slash){
    const lock=rise(a,0.15,0.91),wind=rise(a,0.6,1),cut=rise(slash,0.12,0.56);
    if(!lock)return;
    const {poses,blend,flat}=rig;
    const action=blend(blend(poses.kneel,poses.victory,wind),poses.punch,cut);
    const size=s*(1.04+1.32*lock+0.28*cut);
    const cx=x+112*cut;
    c.save(); c.globalAlpha*=lock;
    // Folding fins converge on the shoulders as the hull rolls upright.
    for(const d of [-1,1]){
      pose(c,cx+d*size*(28+140*(1-lock)),y-149*size,size,d*(0.33+0.42*cut));
      c.scale(d,1);
      path(c,'M0 22L8 -89L48 -75L38 -69L66 -54L22 28Z',ink,gold,2);
      for(let i=0;i<3;i++)path(c,'M10 '+(-74+i*26)+'l29 14l-4 13l-25 -7Z',i===1?brass:ivory);
      c.restore();
    }
    const body=titan.draw(c,flat(2180,y),{x:cx,y:0,z:0,scale:size,yaw:0.55-1.13*cut},action,t);
    let tip;
    for(const d of [-1,1]){
      const hand=body?.joints[d<0?'handR':'handL'];
      if(!hand)continue;
      const angle=d>0?-1.38+1.78*cut:PI+1.17+0.94*cut;
      const end=sabre(c,...xy(hand),angle,88*size,1,wind*0.85);
      if(d>0)tip=end;
      if(cut>0&&cut<1)ribbon(c,series(22,i=>polar(...xy(hand),angle-d*i*0.047,87*size)),18,ivory,sin(PI*cut));
    }
    c.restore();return tip;
  }
  function stage(c,X,Y,t){
    full(c,X,Y,fade(c,0,-Y,0,Y,ink,'#242153','#9e3248','#23122a',ink));
    const floorY=160;
    for(let i=-12;i<=12;i++){
      const h=noise(i+89)*211+55, x=i*117;
      box(c,x,floorY-h,115,h,'#1b1530');
      for(let j=0;j<18;j++)if(noise(j*43+i)>0.42)box(c,x+8+j%6*17,floorY-h+15+floor(j/6)*16,10,6,'#ec8750');
      line(c,[[0,floorY],[x*3,Y]],'#eaa06d49',2);
    }
    for(let j=0;j<12;j++)box(c,-X,floorY+j*j*6,2*X,2,'#fbb27645');
    motes(c,X,Y,t,98,brass,0.75,716);
  }
  function change(b,c,X,Y,t,lit){
    const shifts=t>=47, end=t>=50;
    const {poses,blend,flat}=rig;
    stage(b,X,Y,t);
    const boom=phase(t,52.15,53.1);
    const target=[min(0.56*X,387),32];
    if(end&&boom<0.49){
      c.save();c.globalAlpha*=1-rise(boom,0,0.49);
      admiral.draw(c,flat(1690,249),{x:target[0]+293*boom,y:0,z:0,scale:2.29,yaw:0.8-boom*3},blend(poses.roar,poses.kneel,boom),t);
      c.restore();
    }
    for(const j of [0,4,1,3,2]){
      const delta=j-2, team=TEAM[j];
      const sweep=rise(t,45.61+j*0.18,46.14+j*0.18);
      const lunge=rise(t,50.35+j*0.084,51.39+j*0.056);
      const x=end?-min(X*0.41,333)+delta*min(X*0.167,135)+68*lunge:delta*min(0.365*X,255);
      const y=289-44*abs(delta)+11*sin(3*t+j);
      const h=(end?1.36:2.14)-0.18*abs(delta);
      const step=phase(t-j*0.05,47,49.76)*4, i=floor(step);
      const id=i===0?LEGEND[0]:LOG[(i*7+j*4)%LOG.length];
      const flare=shifts&&!end?sin(frac(step)*PI):0;
      const color=tint(team.c,keyCol(id)[0],0.79*flare);
      if(!end){
        const half=min(X*0.16,112);
        const lightY=y-322*sweep;
        poly(b,[[x-half,y],[x+half,y],[x+half*1.5,-Y],[x-half*1.5,-Y]],fade(b,0,-Y,0,y,rgba(color,0.04),rgba(color,0.89),ink));
        glow(b,x,lightY,216,team.g,0.52);
        if(flare>0)keySprite(b,x,-205,369,id,frac(step)*PI,flare,0.45);
        if(sweep<0.5)pirate(c,x,y,h*0.64,j,{pose:'stand',face:delta<0?1:-1,t});
        gleam(c,x,lightY,137,sin(PI*sweep),team.g);
      }
      if(sweep<0.5)continue;
      lit[j]=1;
      const wind=blend(poses.henshin,poses.ready,sweep);
      const action=end?blend(poses.victory,poses.punch,lunge):blend(wind,[poses.point,poses.leap,poses.henshin,poses.ready,poses.victory][j],flare);
      const actor=crew[j].draw(c,flat(1770,y),{x,y:0,z:0,scale:h,yaw:end?-0.75:0.22*delta+0.26*sin(4*t+j)},action,t,{look:{suit:color}});
      const hand=actor?.joints.handL;
      if(!hand)continue;
      if(!end){
        keySprite(c,...xy(hand),76,flare?id:'gokaiger',t*4+j,1,0.34);
        continue;
      }
      const tip=sabre(c,...xy(hand),-1.76+1.52*lunge,125,1,lunge);
      const u=phase(t,51.26+j*0.07,52.15);
      if(u>0&&u<1){
        const arc=q=>curve(tip,[0,-388+j*113],target,q);
        ribbon(c,series(24,k=>arc(u*k/23)),23,team.g,0.83);
        const p=arc(u);gleam(c,...p,59,0.93);
        ribbon(c,series(25,k=>polar(p[0]-66,p[1],-1.19+k*0.1,91)),10,ivory,1);
      }
    }
    if(boom>0)burst(c,...target,422,boom,2900,fire);
    if(end)heading(c,0,-343,'FINAL WAVE',76,gate(t,50.22,50.62,52.48,53));
  }
  // One continuous move down the ship's gallery. Each of the 34 lights
  // becomes its own key. The empty centre in the final array belongs to 35.
  const names = ['Gorenger','JAKQ','Battle Fever J','Denziman','Sun Vulcan','Goggle-V',
    'Dynaman','Bioman','Changeman','Flashman','Maskman','Liveman','Turboranger','Fiveman',
    'Jetman','Zyuranger','Dairanger','Kakuranger','Ohranger','Carranger','Megaranger',
    'Gingaman','GoGoFive','Timeranger','Gaoranger','Hurricaneger','Abaranger','Dekaranger',
    'Magiranger','Boukenger','Gekiranger','Go-onger','Shinkenger','Goseiger'];
  function gallery(c,X,Y,u){
    const span=min(X*0.63,512), gather=rise(u,15.55,18.9), open=gate(u,0,0.75,20,21);
    if(!open)return;
    // Draw above the SVG so no deck geometry bisects the key art.
    c.save();c.globalAlpha*=open;
    full(c,X,Y,fade(c,0,-Y,0,Y,'#010617','#1c3867','#13112c','#04051c'));
    const P=aim([0,0,0],[0,0,1]);
    starfield(c,P,1,0.038*u,u);nebula(c,P,0.57);
    wheel(c,0,0,407+29*sin(u*0.63),u*0.105,0.19+0.35*gather);
    const scroll=(u-1.6)*2.32;
    for(let j=0;j<13;j++){
      const v=frac(j/13+u*0.14),r=60+v*v*hypot(X,Y);
      ring(c,0,0,r,rgba('#91d4ff',0.18*sin(PI*v)*(1-gather)),1+v*3);
    }
    for(const d of [-1,1]){
      const pts=series(100,i=>{
        const a=i*0.088-u*0.87;
        return [d*(span+53*sin(a)),(i/99-0.5)*2.3*Y];
      });
      ribbon(c,pts,6,brass,0.56*(1-gather));
    }
    const order=series(34,i=>i).sort((a,b)=>abs(b-scroll)-abs(a-scroll));
    for(const i of order){
      const dist=i-scroll, h=1/(1+0.28*dist*dist),id=LEGEND[i];
      const angle=tau*i/34-PI/2+0.47*(1-gather)+0.11*(u-19);
      const dest=[cos(angle)*min(X*0.83,604),sin(angle)*min(Y*0.81,595)];
      const q=rise(u,15.36+0.038*i,18.12+0.028*i);
      const v=gate(dist,-4.5,-3.4,3.4,4.5);
      if(v+q<=0)continue;
      const from=[span*0.83*Math.tanh(dist*0.79),184*sin(0.99*dist)*min(1,abs(dist)*0.78)];
      const p=mix(from,dest,q);
      p[1]+=sin(q*PI)*209*cos(i);
      const size=lerp(112+h*366,113,q);
      if(q<0.01&&v<0.03)continue;
      const alpha=lerp(v*(0.32+0.68*h),1,q);
      keySprite(c,...p,size,id,0.58*Math.tanh(dist)*(1-q)+tau*q,alpha,0.41);
      if(h>0.88&&q===0)gleam(c,p[0]+size*0.13,p[1]-size*0.37,48,(h-0.88)*6);
    }
    const id=clamp(Math.round(scroll),0,33);
    const cap=gate(u,0.64,1.31,15.95,16.6);
    heading(c,0,331,names[id].toUpperCase(),51,cap);
    if(cap>0){
      c.save(); c.globalAlpha*=cap;
      label(c,0,-325,'LEGEND   '+String(id+1).padStart(2,'0')+'   /   34',29,ivory); c.restore();
    }
    const crown=rise(u,17.2,18.76);
    if(crown){
      keySprite(c,0,-38,439*crown,'gokaiger',tau*(1-crown),crown,0.86);
      heading(c,0,204,'35',121,crown);
      gleam(c,47,-226,83,crown*(0.54+0.42*cos(6*u)));
    }
    motes(c,X,Y,u,90,gold,0.55,7001);
    c.restore();
  }
  const {soft}=root.SentaiKeyTurnKit.canvas;
  // The rear guard runs past the lens before lifting off to join the other
  // companies. Each light has a path from a specific place in the formation.
  function rearGuard(c,X,Y,t){
    if(t>=7.78)return;
    const launch=rise(t,5.4,7.68);
    const near=rise(t,1.37,4.98);
    c.save(); c.globalAlpha*=gate(t,1.45,2.41,6.54,7.62);
    for(let row=0;row<3;row++){
      for(let i=-8;i<=8;i++){
        const scale=(0.48+row*0.44)*(1.1-0.48*near);
        const x=i*123*scale+sin(2*i+row)*43;
        if(abs(x)>X+115)continue;
        const u=rise(t,5.2+row*0.39+abs(i)*0.05,7.2+row*0.15);
        const beat=9*t+3*i+row;
        const y=lerp(115+row*182,87+row*46,near)-u*u*780;
        const team=TEAM[(i+10+row*3)%5];
        const p=[x*(1-u*0.53),y];
        soft.pool(c,x,y,83*scale,20*scale,team.g,0.44*(1-u));
        pose(c,...p,scale);
        for(const d of [-1,1]){
          const stride=sin(beat)*d*23*(1-launch);
          line(c,[[d*13,-78],[d*22+stride,-41],[d*24-stride,-6-13*max(0,d*cos(beat))]],ink,22);
          line(c,[[d*28,-116],[d*43-stride,-85-launch*67],[d*49,-72+stride-launch*116]],team.c,17);
        }
        path(c,'M-34 -126L0 -139L34 -126L19 -67H-19Z',fade(c,0,-137,0,-69,team.g,team.c,ink));
        path(c,'M-31 -124L0 -100L31 -124L0 -112Z',ivory);
        disc(c,0,-151,22,team.c);ring(c,0,-151,22,team.g,3);
        box(c,-21,-82,42,7,gold);
        if(u>0){
          ribbon(c,[[0,-105],[0,25],[0,120+410*u]],23,team.g,u);
          glow(c,0,-105,160,team.g,u);
        }
        c.restore();
      }
    }
    c.restore();
  }
  // Move inside the rail at the start of the installation. The back plane
  // opens onto the sunset and the gold strips move on the same clock as the SVG.
  function dais(b,X,Y,t,k){
    if(k<=0)return;
    b.save(); b.globalAlpha*=k;
    full(b,X,Y,fade(b,0,-Y,0,Y,'#0c1336','#5c2e57','#f88d53','#fdd091','#563034','#171123'));
    glow(b,0,-129,616,brass,0.52);
    wheel(b,0,0,407,0.14*t,0.64);
    for(const d of [-1,1]){
      b.save();b.scale(d,1);
      for(let i=0;i<7;i++){
        const x=432+i*126;
        line(b,[[x,355],[x+53,-Y]],'#1c162a',46);
        line(b,[[x-12,355],[x+41,-Y]],brass,5);
        line(b,[[x,119],[x+118,-173]],ink,5);
      }
      for(let j=0;j<4;j++)box(b,0,289+j*49,X,44,fade(b,0,289+j*49,0,333+j*49,'#622737','#29111a'));
      b.restore();
    }
    box(b,-X,270,2*X,21,metal(b,270,21));
    soft.shafts(b,0,-Y,{spread:1.6,length:2.5*Y,width:246,col:ivory,a:0.29,t});
    motes(b,X,Y,t,112,ivory,0.7);
    b.restore();
  }
  function salute(c,X,Y,t){
    if(t<23||t>33)return;
    for(const i of [0,4,1,3,2]){
      const delay=[0,1.34,3,2,0.59][i];
      const u=t-23.68-delay;
      if(u<=0||u>=4.36)continue;
      const x=(i-2)*min(X*0.354,263),y=-min(Y*0.65,483)+98*abs(i-2);
      const m=rise(u,0,1.48),color=TEAM[i].g;
      const pos=v=>curve([0,151],[x,61],[x,y],v);
      ribbon(c,series(24,j=>pos(max(0,m-0.023*(23-j)))),5,color,1-rise(u,1.36,1.96));
      gleam(c,...pos(m),31,1-rise(u,1.28,1.87),color);
      const q=phase(u,1.38,4.36);
      if(q<=0)continue;
      const radius=(i===2?298:196)*(1-(1-q)**4);
      for(let j=0;j<54;j++){
        const a=j*tau/54, r=radius*(0.53+noise(j+i*67)*0.58);
        const p=polar(x,y+q*q*205,a,r);
        line(c,[polar(x,y+q*q*177,a,r*(0.81+q*0.17)),p],rgba(color,0.84*(1-q)),5-4*q);
        disc(c,...p,3.7*(1-q),ivory);
      }
      glow(c,x,y,198,color,0.62*(1-q)**3);
    }
  }
  function coffer(c,x,y,s,open,t){
    pose(c,x,y,s);
    box(c,-163,-119,326,138,fade(c,0,-119,0,19,'#bd6237','#692733','#271323'));
    for(let i=0;i<4;i++)box(c,-162,-93+i*29,324,3,'#3d1522');
    for(const d of [-1,1]){
      box(c,d*128-15,-119,30,137,metal(c,-119,137));
      for(let i=0;i<4;i++)disc(c,d*128,-97+i*31,4,ink);
    }
    box(c,-172,-123,344,17,metal(c,-123,17));
    box(c,-172,6,344,17,metal(c,6,17));
    pose(c,0,-123,1);
    c.scale(1,1-open*0.76);
    path(c,'M-172 0V-40Q-172 -94 -112 -94H112Q172 -94 172 -40V0Z',fade(c,0,-94,0,0,'#462536','#b85b34','#592033'),brass,8);
    for(const d of [-1,1])box(c,d*128-15,-94,30,94,metal(c,-94,94));
    c.restore();
    if(open>0){
      box(c,-155,-121,310,15,ivory);
      soft.shafts(c,0,-109,{angle:-PI/2,spread:1.94,length:567,width:122,a:0.64*open,t,col:'#ffcc66'});
    }
    ring(c,0,-69,43,brass,10);disc(c,0,-69,39,ink);
    skull(c,0,-69,32,ivory);
    c.restore();
  }
  function chart(c,W,H){
    c.save();
    c.strokeStyle='#783a2059'; c.lineWidth=2;
    for(const d of [0.043,0.056])c.strokeRect(d*W,d*H,W*(1-2*d),H*(1-2*d));
    for(let i=0;i<13;i++){
      box(c,W*i/12,0,1,H,'#763a201f');
      box(c,0,H*i/12,W,1,'#763a201f');
    }
    for(let i=0;i<215;i++){
      const x=W*noise(i+21),y=H*noise(i+873);
      disc(c,x,y,0.4+noise(i)*2,'#7c38122d');
      if(i%6===0)line(c,[[x-16,y],[x-8,y-5],[x,y],[x+8,y-5],[x+16,y]],'#80412269',2);
    }
    c.restore();
  }

  // Three original medals stand for the seasons before the first logged key.
  function heirloom(c,id,h,base,acc){
    pose(c,0,-0.28*h,h/245);
    const n=id==='first'?5:id==='second'?4:8;
    const rim=series(n*2,k=>polar(0,0,k*PI/n-PI/2,k%2?39:52));
    box(c,-10,38,20,149,fade(c,-10,0,10,0,goldD,ivory,brass,goldD));
    for(let j=0;j<5;j++)box(c,8,96+17*j,j%2?9:15,9,brass);
    poly(c,rim,metal(c,-52,104),ink,2.5);
    c.scale(0.84,0.84);poly(c,rim,fade(c,-25,-42,25,42,light(base,0.5),base,deep(base,0.48)),ink,3);
    ring(c,0,0,29,ivory,2);
    if(n===5)for(let j=0;j<5;j++)disc(c,...polar(0,0,j*tau/5-PI/2,16),7,TEAM[j].g);
    if(n===4)path(c,'M0 -21L14 0L0 21L-14 0Z',acc,ivory,2);
    if(n===8){
      ring(c,0,0,21,acc,3);
      for(let j=-1;j<=1;j++)line(c,[[-17,j*9],[17,j*9]],acc,2);
      c.beginPath(); c.ellipse(0,0,10,21,0,0,tau); c.strokeStyle=acc;c.lineWidth=2;c.stroke();
    }
    c.restore();
  }
  function wake(c,P,o,t,opacity){
    const T=xform(o);
    c.save(); c.globalAlpha*=opacity;
    for(let j=0;j<5;j++){
      const at=u=>P.proj(T([(j-2)*(31+49*u)+u*79*sin(7*u+t*2+j),93+u*134*sin(t*1.57+j+8*u),-462-1890*u]));
      const pts=series(52,i=>at(i/51)).filter(p=>p&&p[2]>123).map(xy);
      if(pts.length<2)continue;
      ribbon(c,pts,15,TEAM[j].g,0.38);
      ribbon(c,pts,3,ivory,0.62);
      for(let k=0;k<10;k++){
        const u=frac(noise(j*10+k)+t*0.58),p=at(u);
        if(p&&p[2]>123)gleam(c,...xy(p),7+9*noise(k),1-u);
      }
    }
    c.restore();
  }
  // Project fittings on the visible side only. This avoids the shallow
  // intersections that can hide the gun ports under a painted hull panel.
  function ports(c,P,o){
    const T=xform(o);
    for(const d of [-1,1]){
      const facing=dot3(unit(sub(T([d,0,0]),o.c)),unit(sub(P.pos,o.c)));
      if(facing<0.41)continue;
      c.save();c.globalAlpha*=rise(facing,0.41,0.7);
      for(let j=0;j<7;j++){
        const z=-300+j*90;
        const p=P.proj(T([hw(z)*d*1.04,rail(z)*0.27,z]));
        if(!p||p[2]<360)continue;
        const k=P.f*(o.s||1)/p[2];
        pose(c,...xy(p),k);c.scale(facing,1);
        box(c,-23,-18,46,36,metal(c,-18,36));
        box(c,-18,-14,36,28,ink);
        ring(c,0,0,10,'#98583a',4);
        const fireU=typeof o.ports==='function'?o.ports(j,d):o.ports;
        if(fireU)glow(c,0,0,66,'#ffac33',fireU);
        for(let m=0;m<3;m++)box(c,-14+12*m,-62,8,14,'#ffcf72');
        c.restore();
      }
      c.restore();
    }
  }
  // The chest fills the lower third during its opening. Its screen position
  // then becomes the origin of the two physical SVG pieces.
  function prize(c,X,Y,t,open,a){
    if(!a)return;
    c.save();c.globalAlpha*=a;
    full(c,X,Y,fade(c,0,-Y,0,Y,ink,'#ac405f','#ffb35d','#542239',ink));
    glow(c,0,-157,566,gold,0.74);
    wheel(c,0,-90,377,t*0.089,0.39);
    box(c,-X,38,2*X,Y,fade(c,0,38,0,Y,'#9e4428','#271126',ink));
    for(let i=-13;i<=13;i++)line(c,[[i*51,38],[i*238,Y]],ink,5);
    for(const d of [-1,1]){
      line(c,[[d*451,-Y],[d*258,32]],ink,17);
      for(let j=0;j<13;j++)box(c,d*(425+j*69),-64,18,114,ink);
    }
    box(c,-X,-74,2*X,22,metal(c,-74,22));
    for(const j of [0,4,1,3,2]){
      const x=(j-2)*min(X*0.36,211),h=rise(t,11.3+0.18*j,13+0.17*j);
      const pos=rig.blend(rig.poses.kneel,j===2?rig.poses.victory:rig.poses.ready,h);
      crew[j].draw(c,rig.flat(1960,139-27*abs(j-2)),{x,y:0,z:0,yaw:(j-2)*0.21,scale:j===2?2.01:1.69},pos,t);
    }
    coffer(c,0,324,1.46,open,t);
    motes(c,X,Y,t,143,brass,0.73);
    c.restore();
  }

  function inn(c,X,Y,t){
    // Timber arches, bottle glass and a chalk menu behind the crew.
    for(let x=-X;x<X;x+=89){
      box(c,x,-Y,3,Y*1.12,'#562d243f');
      for(let j=0;j<4;j++)box(c,x+13+j*14,-Y,2,Y*noise(j+x),'#ffebbc44');
    }
    for(let j=0;j<4;j++){
      const x=-X+2*X*j/3;
      box(c,x-21,-Y,42,Y*1.21,fade(c,x-21,0,x+21,0,'#371529','#976034','#341824'));
      for(let y=-Y;y<Y*0.13;y+=120)disc(c,x,y+29,5,gold);
    }
    for(let j=0;j<3;j++){
      const y=-98-j*128;
      box(c,-X,y,X*0.64,19,'#572629');
      box(c,-X,y,X*0.64,4,brass);
      for(let i=0;i<floor(X/67);i++){
        const x=-X+28+i*42, h=37+30*noise(j*20+i);
        const color=['#184846','#902834','#205070'][i%3];
        box(c,x-4,y-h-21,8,24,color);
        box(c,x-12,y-h,24,h,fade(c,x-12,0,x+12,0,ink,color,ivory,color,ink));
        box(c,x-11,y-h+16,22,18,ivory);
      }
    }
    pose(c,-112,-211,1,-0.05);
    box(c,-103,-140,206,280,'#633220');box(c,-94,-131,188,262,'#112e33');
    heading(c,0,-87,'MENU',32);
    for(let i=0;i<6;i++){
      box(c,-66,-48+i*25,55+noise(i)*35,3,'#ffebc997');
      box(c,42,-48+i*25,22,3,ivory);
    }
    c.restore();
    for(let i=0;i<8;i++)box(c,-X,Y*0.12+28+i*71,2*X,4,'#32142264');
    motes(c,X,Y,t,54,gold,0.33);
  }
  function hold(c,P,z){
    for(let j=0;j<=8;j++){
      const a=z+j*50;
      face(c,P,[[-360,0,a],[360,0,a],[360,3,a],[-360,3,a]],'#221125');
      for(const d of [-1,1]){
        face(c,P,[[d*355,j*50,z],[d*355,j*50,z+400],[d*355,j*50+4,z+400],[d*355,j*50+4,z]],'#2c171d');
      }
    }
    for(const d of [-1,1]){
      face(c,P,[[d*358,0,z],[d*308,0,z],[d*308,418,z],[d*358,418,z]],'#261421','#bf743c',2);
      face(c,P,[[d*306,260,z],[d*306,323,z],[d*172,415,z],[d*116,415,z]],'#783b28',brass,2);
      const p=P.proj([d*276,289,z]);
      if(!p||p[2]<109)continue;
      pose(c,...xy(p),P.f/p[2]);
      line(c,[[0,-153],[0,-30]],ink,5);
      glow(c,0,0,167,'#ff8d2f',0.74);
      path(c,'M-19 -18L0 -41L19 -18L14 23L0 32L-14 23Z',ink,brass,4);
      box(c,-10,-14,20,32,ivory); c.restore();
    }
  }

  // A town at noon: low blocks with warm walls and tiled roofs, for the Galleon to cross over and the street fights.
  const TOWN = blocks({ x: [-14, 14], z: [-4, 30], cell: 240, skip: (gx, gz) => gx === 0 || gx === 1 || gz % 7 === 0 || noise(gx * 7 + gz * 3 + 500) < 0.1, height: (gx, gz) => 60 + 130 * noise(gx * 5 + gz * 9 + 501) + (abs(gx) > 6 ? 80 * noise(gx + gz) : 0), inset: [60, 90] });
  const WALLS = [['#5a4a44', '#efd8b8', '#fff4e0'], ['#4a5060', '#e0e4ea', '#fafcff'], ['#5a4038', '#e8c0a0', '#fff0e0'], ['#4a4a40', '#e8e0c8', '#fffaf0']];
  function townItems(items, c, P, X, Y, far = 7000, warm = 0) {
    for (let i = 0; i < TOWN.length; i++) {
      const bx = TOWN[i], v = P.view([bx.cx, bx.h / 2, bx.cz]);
      if (!inView(P, v, bx.r, X, Y, far)) continue;
      const d = hypot(v[0], v[1], v[2]);
      const pal = WALLS[i % WALLS.length].map(col => tint(col, '#ffb070', warm));
      items.push({ d, draw: () => solid(c, P, bx, { pal:[pal[0],deep(pal[1],0.29),tint(pal[2],navy,0.44)], lit: 0.96, lamp: ink, t: 0 }, d) });
    }
  }

  // ======================================= ACT 1: The Legend War to the key (74 s, 56 s score) =======================================
  // The Legend War on a rocky plain under a burning sky; the keys scatter and drift while the stars wheel (one goes off
  // alone, unlit); the Galleon sails in among them; Navi points at Earth and the map unrolls; the blockade and the
  // broadside; the giant's crescent; down through the sky over the town; lunch, the flagship at the window, the soldiers
  // through the wall; the people outside; the five stand; the key turns in the Mobirate; the legend shifts; the Final
  // Wave; the key comes to the middle and its marks light.
  const ARMADA = Array.from({ length: 42 }, (_, i) => ({ p: [(noise(i + 1000) - 0.5) * 11000, 1700 + 2600 * noise(i + 1001), 3500 + 9000 * noise(i + 1002)], s: 3 + 3 * noise(i + 1003), yaw: PI + (noise(i + 1004) - 0.5) * 0.5, te: 7.1 + 2.2 * noise(i + 1005), fire: noise(i + 1006) }));
  const SPIRES = Array.from({ length: 22 }, (_, i) => ({ x: (noise(i + 1100) - 0.5) * 16000, z: 2500 + noise(i + 1101) * 14000, r: 120 + 260 * noise(i + 1102), h: 500 + 1600 * noise(i + 1103) }));
  const HERO_COLS = ['#ff4a3a', '#4a8aff', '#ffd23a', '#4ad86a', '#ff7ab8', '#e8ecf4', '#b8c0d0'];
  const HEROES = Array.from({ length: 170 }, (_, i) => { const g = floor(i / 5), m = i % 5; return { g, m, x: (g - 16.5) * 230 + (m - 2) * 38 + (noise(i + 1200) - 0.5) * 30, z0: -600 + 900 * noise(i + 1201), col: HERO_COLS[(m + (g % 3 === 0 && m === 4 ? 1 : 0) + (g % 4 === 1 && m > 2 ? 2 : 0)) % 7], tgt: floor(noise(i + 1202) * 42) }; });
  const DRIFT = LEGEND.map((id, i) => ({ id, p: [(noise(i + 1300) - 0.5) * 5200, (noise(i + 1301) - 0.5) * 3200, 1200 + 9000 * noise(i + 1302)], sp: (noise(i + 1303) - 0.5) * 3, ph: noise(i + 1304) * tau }));
  const BLOCKADE = Array.from({ length: 12 }, (_, i) => ({ p: [(i - 5.5) * 520 + 200 * noise(i + 1400), 100 + 600 * (noise(i + 1401) - 0.4), 3600 + 1400 * noise(i + 1402)], s: 2.4 + noise(i + 1403), hit: 29.4 + i * 0.09 + 0.1 * noise(i + 1404) }));

  async function charge({ rotor }) {
    const { X, Y, k, place, vector, shoot } = theatre(), rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('gokaiger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, kz = wide ? 0.4 : 0.46, kHome = wide ? [-X + 160, -Y + 150] : [-X + 110, -Y + 140];
    const f0 = wide ? 640 : 700;
    const debris = Array.from({ length: 40 }, (_, i) => [noise(i + 1600), noise(i + 1601), noise(i + 1602), noise(i + 1603)]);
    const cuts = [11, 16.5, 22, 26.5, 31.5, 34.5, 35.7, 37.5, 41.6, 42.8, 44, 45.6, 47, 50, 53];

    await shoot(74000, safe('Act 1', (b, c, clock) => {
      const t=score(clock,[[11,11],[16.5,16.5],[24,22],[28.5,26.5],[34,31.5],[41,34.5],[44,37.5],
        [51,44],[54,45.6],[56,47],[64,50],[70,53],[74,56]]);
      const enter = rise(t, 0, 2.4), kzNow = lerp(rect.width / 240 / k, kz, enter), kp = mix(start, kHome, enter);
      const shake = gate(t, 7.2, 7.3, 9.2, 10.2) * 8 + gate(t, 40.2, 40.3, 40.6, 41.4) * 10 + gate(t, 52.2, 52.3, 52.7, 53.3) * 9;
      for (const ctx of [b, c]) ctx.translate(sin(t * 53) * shake, cos(t * 47) * shake);
      const lit = [0, 0, 0, 0, 0];

      // 1. The Legend War (0 to 11 s): a rocky plain under a burning sky, the armada overhead firing down; the teams'
      // lights charge out across the plain and leap into the ships, which burst one after another; a white flash; the
      // 34 lights hang in the sky as keys and scatter.
      if (t < 11) {
        const look = rise(t, 4.6, 8.4);
        const P = aim([0, 170 + 300 * look, -2200 + 500 * phase(t, 0, 11)], [0, lerp(380, 3200, look), 5000], 0.03 * sin(t * 0.7), { f: f0 });
        const sk = skyMix('war', 'war', 0);
        b.save(); b.rotate(P.roll);
        skyBack(b, X, Y, P, sk, { sun: [0.5, 0.08], sunC: '#ff6a2a', sunR: 1400, disc: 0 });
        // smoke banks along the horizon
        b.save(); b.globalAlpha *= 0.55;
        for (let q = 0; q < 14; q++) { const fp = farPoint(P, -1.2 + q * 0.18, 0.005 + 0.012 * noise(q + 1700)); if (fp) cloud(b, fp[0], fp[1], 0.9 + 0.6 * noise(q + 1701), '#7a3a2a', '#2a0e0a', '#ff8a4a', 0.2); }
        b.restore();
        const items = [];
        face(b, P, [[-30000, 0, -4000], [30000, 0, -4000], [30000, 0, 30000], [-30000, 0, 30000]], q => vfade(b, q, '#4a2018', '#2a120e', '#120806'));
        for (const sp of SPIRES) {
          const cen = [sp.x, sp.h / 2, sp.z], pts = Array.from({ length: 5 }, (_, j) => j * tau / 5 + sp.x);
          const fcs = pts.map((an, j) => { const a1 = pts[(j + 1) % 5]; return quad([sp.x + sp.r * cos(an), 0, sp.z + sp.r * sin(an)], [sp.x + sp.r * cos(a1), 0, sp.z + sp.r * sin(a1)], [sp.x + sp.r * 0.3 * cos(a1), sp.h, sp.z + sp.r * 0.3 * sin(a1)], [sp.x + sp.r * 0.3 * cos(an), sp.h, sp.z + sp.r * 0.3 * sin(an)], '#5a3226', { ctr: cen }); });
          items.push({ d: depthKey(P, cen), draw: () => drawFaces(b, P, fcs, { fog: ['#7a2a18', 3000, 17000], L: unit([0.6, 0.4, 0.7]) }) });
        }
        ARMADA.forEach((s, i) => {
          const gone = rise(t, s.te, s.te + 0.25);
          if (gone >= 1) return;
          const c0 = [s.p[0], s.p[1] + 30 * sin(t + i), s.p[2] - 120 * t];
          items.push({ d: depthKey(P, c0), draw: () => drawFaces(b, P, warshipFaces({ c: c0, s: s.s, yaw: s.yaw, eng: 0.8 }), { fog: ['#8a3a20', 4000, 16000], L: unit([0.3, -0.4, -0.8]), a: 1 - gone }) });
        });
        paint(items);
        // their bolts raking the plain, and the impacts
        b.save(); b.globalCompositeOperation = 'lighter';
        ARMADA.forEach((s, i) => {
          if (t > s.te) return;
          const per = 1.3 + s.fire, u = frac((t + s.fire * 5) / per);
          if (u > 0.35 || t > 6.8) return;
          const c0 = [s.p[0], s.p[1], s.p[2] - 120 * t], g0 = [s.p[0] + (noise(i + floor(t / per) * 7) - 0.5) * 1600, 0, s.p[2] - 2600 - 1500 * noise(i + 9 + floor(t / per))];
          const q0 = P.proj(c0), q1 = P.proj(mix3(c0, g0, min(1, u * 4)));
          if (q0 && q1) { line(b, [xy(q0), xy(q1)], rgba('#ff3a2a', 0.5), 6); line(b, [xy(q0), xy(q1)], rgba('#ffd0c0', 0.8), 1.6); }
          if (u > 0.25) { const qg = P.proj(g0); if (qg) glow(b, qg[0], qg[1], P.f * 400 / qg[2], fire, 1 - (u - 0.25) / 0.1); }
        });
        b.restore();
        // the charge: 170 lights running out across the plain, then leaping into the armada
        c.save(); c.rotate(P.roll); c.globalCompositeOperation = 'lighter';
        for (const h of HEROES) {
          const run = rise(t, 1.0 + h.g * 0.02, 6.6), leap = phase(t, 6.4 + h.g * 0.015 + h.m * 0.02, 7.4 + h.g * 0.04);
          const ground = [h.x * (1 + run * 0.4), 0, h.z0 + 4200 * run];
          const tg = ARMADA[h.tgt], tp = [tg.p[0], tg.p[1], tg.p[2] - 120 * t];
          const pos = leap > 0 ? mix3(ground, tp, ease(leap)) : ground, hy = 60 + 90 * (leap > 0 ? 0 : abs(sin(t * 9 + h.x)));
          if (leap >= 1) continue;
          const q = P.proj([pos[0], pos[1] + hy, pos[2]]);
          if (!q || q[2] < 50) continue;
          const sz = P.f * 70 / q[2], a = rise(t, 0.8 + h.g * 0.02, 1.6 + h.g * 0.02);
          if (leap > 0) { const qb = P.proj(mix3(ground, tp, max(0, ease(leap) - 0.18))); if (qb) line(c, [xy(qb), xy(q)], rgba(h.col, 0.6 * a), max(1.5, sz * 0.5)); }
          glow(c, q[0], q[1], sz * 3.2, h.col, 0.8 * a);
          poly(c, [[q[0] - sz * 0.22, q[1] + sz * 0.6], [q[0] + sz * 0.22, q[1] + sz * 0.6], [q[0] + sz * 0.16, q[1] - sz * 0.5], [q[0] - sz * 0.16, q[1] - sz * 0.5]], rgba(white, 0.7 * a));
          if (leap <= 0 && run > 0 && run < 1 && h.m === 2) { const qd = P.proj([pos[0], 10, pos[2] - 120]); if (qd) disc(c, qd[0], qd[1], sz * 0.6, rgba('#ffb080', 0.15)); }
        }
        c.restore();
        // the ships bursting
        c.save(); c.rotate(P.roll);
        ARMADA.forEach((s, i) => { const u = phase(t, s.te, s.te + 1.4); if (u <= 0 || u >= 1) return; const q = P.proj([s.p[0], s.p[1], s.p[2] - 120 * s.te]); if (q) burst(c, q[0], q[1], P.f * s.s * 160 / q[2], u, i * 13); });
        c.restore();
        // dust kicked up by the charge
        motes(b, X, Y, t, 120, '#ff9a6a', 0.35 * gate(t, 1, 2, 7, 8), 1800, 3);
        b.restore();
        rearGuard(c,X,Y,t);
        soft.wash(c,X,Y,'#e38e71',gate(t,8.9,9.7,9.9,10.9)*0.22);
        // the 34 lights hang as keys and scatter outward
        const sc = phase(t, 9.8, 11.2);
        if (sc > 0) {
          LEGEND.forEach((id, i) => {
            const an = i * tau / 34 + 0.3, r0 = Y * (0.12 + 0.3 * noise(i + 1900)), r = r0 + ease(sc) * hypot(X, Y) * (0.6 + 0.6 * noise(i + 1901));
            const p = polar(0, -Y * 0.15, an, r);
            keySprite(c, p[0], p[1], lerp(70, 140, sc) * (0.7 + 0.5 * noise(i + 1902)), id, t * 4 + i, 1 - rise(sc, 0.7, 1), 0.9);
          });
          const lp = polar(0, -Y * 0.15, 2.2, Y * 0.1 + ease(sc) * X * 0.4);
          keySprite(c, lp[0], lp[1], 80, LONE, t * 1.5, 1 - rise(sc, 0.8, 1), 0.4);
        }
      }

      // 2. The keys adrift (11 to 16.5 s): deep space, the stars wheeling to show the years going by, the keys tumbling
      // past; one drifts off alone, unlit.
      else if (t < 16.5) {
        const u = phase(t, 11, 16.5), cz = 1400 * (t - 11);
        const P = aim([0, 0, cz], [200 * sin(u * 2), 120 * u, cz + 4000], 0.2 * u, { f: f0 });
        b.fillStyle = fade(b, 0, -Y, 0, Y, '#020410', '#060a1e', '#0a0618'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
        b.save(); b.rotate(P.roll);
        nebula(b, P, rise(t, 11, 12.5));
        starfield(b, P, 1, (t - 11) * 0.55, t);
        // the star trails of the wheeling sky
        b.save(); b.globalCompositeOperation = 'lighter'; b.strokeStyle = rgba('#bfd0ff', 0.12 * rise(t, 12, 14)); b.lineWidth = 1.2;
        for (let i = 0; i < 90; i++) { const r = hypot(X, Y) * (0.1 + 0.9 * noise(i + 2000)), a0 = noise(i + 2001) * tau + (t - 11) * 0.55; b.beginPath(); b.arc(0, 0, r, a0 - 0.35, a0); b.stroke(); }
        b.restore();
        b.restore();
        c.save(); c.rotate(P.roll);
        const list = DRIFT.map((d, i) => { const p = [d.p[0] + 120 * sin(t * 0.4 + d.ph), d.p[1] + 90 * cos(t * 0.3 + d.ph), d.p[2] + (d.p[2] < cz + 400 ? 9000 : 0)]; return { d, q: P.proj(p), i }; }).filter(o => o.q).sort((a, b2) => b2.q[2] - a.q[2]);
        for (const { d, q, i } of list) keySprite(c, q[0], q[1], P.f * 340 / q[2], d.id, t * d.sp + d.ph, clamp((q[2] - 150) / 600, 0, 1) * clamp((11000 - q[2]) / 3000, 0, 1) * rise(t, 11, 11.8), 0.7);
        const lq = P.proj([lerp(300, 3600, u), lerp(-200, 900, u), cz + lerp(2600, 5200, u)]);
        if (lq) keySprite(c, lq[0], lq[1], P.f * 360 / lq[2], LONE, t * 0.7, 0.9, 0.3);
        c.restore();
      }

      // 3. The Galleon arrives (16.5 to 22 s): out of the starfield under full sail, its sails holding starlight, the flag
      // snapping; keys still adrift are drawn in through its stern windows; a wake of stardust.
      else if (t < 22) {
        const u = phase(t, 16.5, 22), cu = ease(u);
        const at = [lerp(-1600, 900, cu), lerp(-300, 60, cu), lerp(5900, 1300, cu)];
        const P = aim([0, 260 - 80 * u, -700], [at[0] * 0.8, at[1] + 603, at[2]], -0.05 + 0.08 * u, { f: f0 });
        const o = { c: at, s: 1.7, yaw: PI + 0.44 - 1.95 * cu, roll: 0.05 * sin(t * 1.2), pitch: 0.03 * sin(t), sail: 0.8, lit: 0.45 * rise(t, 17, 19), ports: 0.15, flagT: t };
        b.fillStyle = fade(b, 0, -Y, 0, Y, '#03040e', '#08102a', '#120a22'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
        b.save(); b.rotate(P.roll);
        nebula(b, P, 1); starfield(b, P, 1, 0, t);
        wake(b,P,o,t,rise(t,16.6,18.4));
        // the wake: stardust left along the path behind the stern
        b.save(); b.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 120; i++) {
          const back = noise(i + 2100) * 1.6, uu = max(0, cu - back * 0.25), wp = [lerp(-1600, 900, uu) + (noise(i + 2101) - 0.5) * 240, lerp(-300, 60, uu) + 100 + (noise(i + 2102) - 0.5) * 240, lerp(5900, 1300, uu) + 600 * 1.7];
          const q = P.proj(wp); if (!q) continue;
          const sz = P.f * (8 + 14 * noise(i + 2103)) / q[2];
          disc(b, q[0], q[1], max(0.7, sz), rgba(i % 4 ? '#ffe8a0' : '#a8d8ff', 0.7 * (1 - back / 1.6)));
          if (i % 6 === 0) glow(b, q[0], q[1], sz * 8, gold, 0.4 * (1 - back / 1.6));
        }
        b.restore();
        b.restore();
        c.save(); c.rotate(P.roll);
        drawFaces(c, P, galleonFaces(o), { L: unit([0.6, 0.5, -0.6]), k: 0.95, rim: '#ffe8b0' });
        galleonMarks(c, P, o);
        // keys drawn in through the stern
        const stern = xform(o)([0, 150, -480]);
        DRIFT.slice(0, 12).forEach((d, i) => {
          const uu = phase(t, 17.4 + i * 0.25, 19.4 + i * 0.25);
          if (uu <= 0 || uu >= 1) return;
          const from = [d.p[0] * 0.6 + at[0], d.p[1] * 0.5 + at[1] + 300, at[2] + 1200 + d.p[2] * 0.2], q = P.proj(mix3(from, stern, ease(uu)));
          if (q) keySprite(c, q[0], q[1], P.f * 200 * (1 - 0.6 * uu) / q[2], d.id, t * 3 + i, 1 - rise(uu, 0.85, 1), 0.8);
        });
        const sq = P.proj(stern);
        if (sq) { c.globalCompositeOperation = 'lighter'; glow(c, sq[0], sq[1], P.f * 260 / sq[2], gold, 0.4 * gate(t, 17.4, 18, 21.5, 22)); }
        c.restore();
      }

      // 4. Navi and the map (22 to 26.5 s): on deck, looking over the bow at a blue planet; Navi flies in, spins and points;
      // the map unrolls over the deck and its route runs to the X.
      else if (t < 26.5) {
        const u = phase(t, 22, 26.5);
        const o = { c: [0, 0, 0], s: 1, yaw: 0, roll: 0.03 * sin(t * 0.9), pitch: 0.012 * sin(t * 1.3), sail: 0.85, lit: 0.3, ports: 0.1, flagT: t };
        const P = aim([53, 337, 589 + 22 * u], [0, 298, 3000], 0, { f: f0 * 0.9 });
        b.fillStyle = fade(b, 0, -Y, 0, Y, '#03040e', '#0a1430', '#121a3a'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
        nebula(b, P, 0.7); starfield(b, P, 1, 0, t);
        const ep = farPoint(P, 0.02, 0.02);
        if (ep) planet(b, ep[0], ep[1], lerp(102, 149, u) * (wide ? 1.2 : 1), t, 1);
        drawFaces(b, P, galleonFaces(o), { L: unit([0.5, 0.6, -0.4]), k: 0.9 });
        galleonMarks(b, P, o);
        // Navi: flies in, hovers, spins, points at the planet
        const nIn = rise(t, 22.1, 23.1), spin = rise(t, 23.3, 24.0) * tau;
        const np = [lerp(X * 1.2, X * 0.42, nIn) + 20 * sin(t * 3), lerp(-Y * 0.9, -Y * 0.28, nIn) + 16 * sin(t * 4)];
        navi(c, np[0], np[1], wide ? 1.15 : 1.0, t, { spin, face: -1, fast: t > 23.3 && t < 24 });
        const pt = gate(t, 24.0, 24.2, 26, 26.5);
        if (pt > 0 && ep) { c.save(); c.globalCompositeOperation = 'lighter'; c.setLineDash([12, 14]); line(c, [[np[0] - 70, np[1] - 30], [ep[0], ep[1]]], rgba(gold, 0.6 * pt), 3); c.setLineDash([]); glow(c, ep[0], ep[1], 160, gold, 0.6 * pt); c.restore(); }
        // the map
        const W = min(X * 1.5, 980), H = W * 0.58;
        treasureMap(c, -X * 0.08, min(233,Y * 0.35), W, H, { open: rise(t, 24.2, 25.2), route: phase(t, 25.0, 26.3), t, a: rise(t, 24.1, 24.4), ang: -0.04 });
      }

      // 5. The blockade (26.5 to 31.5 s): Zangyack's advance fleet across the way to Earth, their bolts flashing past;
      // the Galleon turns broadside and its port guns fire in a ripple; the ships burst.
      else if (t < 31.5) {
        const u = phase(t, 26.5, 31.5), turnU = rise(t, 27.4, 29.0);
        const o = { c: [0, 0, 200 * u], s: 1.4, yaw: turnU * PI / 2, roll: -0.12 * turnU + 0.04 * sin(t), sail: 0.9, lit: 0.25, flagT: t, ports: (j, sd) => sd < 0 ? gate(t, 29.0 + j * 0.08, 29.05 + j * 0.08, 29.2 + j * 0.08, 29.8 + j * 0.08) : 0 };
        const P = aim([-1500 + 300 * u, 520 - 100 * u, -1900 + 200 * u], [200, 150, 1600], 0.05 + 0.04 * sin(t * 0.8), { f: f0 });
        b.fillStyle = fade(b, 0, -Y, 0, Y, '#02040c', '#081028', '#0a1838'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
        b.save(); b.rotate(P.roll);
        starfield(b, P, 1, 0, t); nebula(b, P, 0.5);
        planet(b, X * 0.1, Y * 1.9, Y * 1.6, t, 1);
        const items = [];
        BLOCKADE.forEach((s, i) => {
          const gone = rise(t, s.hit, s.hit + 0.25); if (gone >= 1) return;
          const c0 = [s.p[0], s.p[1] + 40 * sin(t + i), s.p[2]];
          items.push({ d: depthKey(P, c0), draw: () => drawFaces(b, P, warshipFaces({ c: c0, s: s.s, yaw: PI + 0.1 * sin(i), eng: 0.9 }), { L: unit([0.4, 0.5, -0.7]), fog: ['#0a1838', 3000, 9000] }) });
        });
        items.push({ d: depthKey(P, o.c), draw: () => { drawFaces(b, P, galleonFaces(o), { L: unit([0.4, 0.6, -0.6]), rim: '#ffe8b0' }); galleonMarks(b, P, o); } });
        paint(items);
        // enemy bolts flashing past the hull
        b.save(); b.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 16; i++) {
          const s = BLOCKADE[i % 12], tt = 26.8 + i * 0.16; if (t > s.hit) continue;
          const uu = phase(t, tt, tt + 0.6); if (uu <= 0 || uu >= 1) continue;
          const a0 = [s.p[0], s.p[1], s.p[2] - 200], a1 = [(noise(i + 2200) - 0.5) * 600, 100 + 300 * noise(i + 2201), -400], q0 = P.proj(mix3(a0, a1, max(0, uu - 0.2))), q1 = P.proj(mix3(a0, a1, uu));
          if (q0 && q1) { line(b, [xy(q0), xy(q1)], rgba('#ff3a2a', 0.6), 8); line(b, [xy(q0), xy(q1)], rgba('#ffe0d0', 0.9), 2); }
        }
        b.restore();
        b.restore();
        c.save(); c.rotate(P.roll);
        // the broadside: muzzle flashes at the ports, shots to the ships, bursts
        const T = xform(o);
        for (let j = 0; j < 7; j++) {
          const z = -300 + j * 90, pp = T([-hw(z) * 1.05, rail(z) * 0.5, z]), q = P.proj(pp);
          const fu = phase(t, 29.0 + j * 0.08, 30.4 + j * 0.08);
          if (q) muzzle(c, q[0], q[1], -0.6, P.f * 120 / q[2], fu, j * 7);
          for (const s of BLOCKADE.filter((_, i) => i % 7 === j)) {
            const su = phase(t, 29.05 + j * 0.08, s.hit);
            if (su > 0 && su < 1) { const q0 = P.proj(mix3(pp, s.p, max(0, su - 0.15))), q1 = P.proj(mix3(pp, s.p, su)); if (q0 && q1) shot(c, xy(q0), xy(q1), max(2, P.f * 20 / q1[2])); }
          }
        }
        BLOCKADE.forEach((s, i) => { const bu = phase(t, s.hit, s.hit + 1.3); if (bu <= 0 || bu >= 1) return; const q = P.proj(s.p); if (q) burst(c, q[0], q[1], P.f * s.s * 150 / q[2], bu, i * 17); });
        c.restore();
      }

      // 6. The giant (31.5 to 34.5 s): against Earth's glow the Galleon and its machines stand up as one figure; one
      // crescent from its sabre and the rest of the fleet goes up.
      else if (t < 34.5) {
        const u = phase(t, 31.5, 34.5);
        b.fillStyle = fade(b, 0, -Y, 0, Y, '#02030a', '#061028', '#0a2a5a'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
        const P = aim([0, 0, 0], [0, 0.1, 1], 0, { f: f0 });
        starfield(b, P, 1, 0.02 * u, t);
        planet(b, -X * 0.1, Y * 2.25, Y * 1.9, t, 1);
        b.save(); b.globalCompositeOperation = 'lighter'; glow(b, -X * 0.1, Y * 0.6, Y * 1.2, '#4ab8ff', 0.4); b.restore();
        // the last ships, to the right
        const P2 = aim([0, 0, -2000], [0, 0, 0], 0, { f: f0 });
        for (let i = 0; i < 6; i++) {
          const te = 33.45 + i * 0.07, gone = rise(t, te, te + 0.2), c0 = [400 + i * 260, 300 - i * 90 + 30 * sin(t + i), 2400 + 300 * noise(i + 2300)];
          if (gone < 1) drawFaces(b, P2, warshipFaces({ c: c0, s: 2.4, yaw: PI + 1.2, eng: 1 }), { L: unit([-0.6, -0.3, -0.6]) });
          const q = P2.proj(c0), bu = phase(t, te, te + 1.2);
          if (q && bu > 0 && bu < 1) burst(c, q[0], q[1], 110, bu, i * 19);
        }
        // the ship becoming the giant: a light, then its parts flying in and locking
        const asm = phase(t, 31.95, 33.0), gx = -min(X*0.33,240), gy = 277, gs = 0.96;
        if (t < 32.4) {
          const o = { c: [-700, -100, 1200], s: 1, yaw: 0.6, pitch: -0.4 * rise(t, 31.6, 32.3), sail: 0.9, lit: 0.3, flagT: t };
          c.save(); c.globalAlpha *= 1 - rise(t, 32.0, 32.4); drawFaces(c, P2, galleonFaces(o), { L: unit([0.2, -0.5, 0.8]), k: 0.6, rim: '#bfefff' }); c.restore();
        }
        c.save(); c.globalCompositeOperation = 'lighter'; glow(c, gx, gy - 200 * gs, 900 * gs, '#ffe8a0', gate(t, 31.9, 32.2, 32.5, 33.1)); c.restore();
        for (let q = 0; q < 5; q++) { const lu = phase(t, 32.1 + q * 0.14, 32.6 + q * 0.14); if (lu > 0 && lu < 1) ring(c, gx, gy - [0, 150, 180, 180, 350][q] * gs, 40 + lu * 500 * gs, rgba(TEAM[[3, 2, 1, 0, 2][q]].g, 0.8 * (1 - lu)), 6 * (1 - lu) + 1.5); }
        const sl = phase(t, 33.0, 33.9);
        const tipP = giant(c, gx, gy, gs, asm, t, sl) || [gx + 300 * gs, gy - 500 * gs];
        // the crescent: a blade of gold light thrown from the sabre across the fleet
        if (sl > 0.3 && sl < 1) {
          const cu = ease(phase(sl, 0.3, 1)), cxp = lerp(tipP[0], X * 1.4, cu), cyp = lerp(tipP[1], -Y * 0.05, cu), R = Y * 0.55;
          c.save(); c.globalCompositeOperation = 'lighter';
          c.beginPath(); c.arc(cxp, cyp, R, -1.2, 1.2); c.arc(cxp - R * 0.35, cyp, R * 0.82, 1.05, -1.05, true); c.closePath();
          c.fillStyle = fade(c, cxp - R, cyp, cxp + R, cyp, rgba(gold, 0), rgba('#ffe8a0', 0.85), rgba(white, 0.95)); c.fill();
          glow(c, cxp + R * 0.6, cyp, R * 1.2, gold, 0.6 * (1 - cu * 0.5));
          for (let q = 0; q < 40; q++) { const an = -1.1 + 2.2 * noise(q + 2350), p = polar(cxp, cyp, an, R * (0.9 + 0.1 * noise(q + 2351))); line(c, [p, [p[0] - 120 - 200 * noise(q + 2352), p[1]]], rgba('#ffe8a0', 0.5), 2); }
          c.restore();
        }
        // five lights joining it
        for (let j = 0; j < 5; j++) { const ju = phase(t, 31.6 + j * 0.06, 32.2 + j * 0.06); if (ju > 0 && ju < 1) { const p = mix(polar(gx, gy - 200 * gs, j * 1.25, Y), [gx, gy - 220 * gs], ease(ju)); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, p[0], p[1], 50, TEAM[j].g, 1); c.restore(); } }
      }

      // 7. Down to Earth (34.5 to 37.5 s): entry fire around the bow, then the Galleon passing over the town at noon,
      // seen from the street, its shadow running down the road.
      else if (t < 37.5) {
        if (t < 35.7) {
          const u = phase(t, 34.5, 35.7);
          b.fillStyle = fade(b, 0, -Y, 0, Y, '#1a0a2a', '#6a2a3a', '#ff8a4a'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
          const P = aim([0, 380, 1400], [0, 120, 0], 0.08 * sin(t * 6), { f: f0 });
          const o = { c: [0, 0, 0], s: 1, yaw: 0, pitch: -0.25, sail: 1, flagT: t * 2 };
          b.save(); b.globalCompositeOperation = 'lighter';
          for (let i = 0; i < 160; i++) { const an = noise(i + 2400) * tau, r0 = (0.25 + noise(i + 2401) * 1.2) * hypot(X, Y), sp = frac(noise(i + 2402) + t * (1.5 + noise(i + 2403))), p0 = polar(0, 0, an, r0 * sp * 0.3), p1 = polar(0, 0, an, r0 * sp); line(b, [p0, p1], rgba(i % 3 ? fire : '#ffe0a0', 0.5 * sp), 2 + 4 * noise(i + 2404)); }
          glow(b, 0, 0, hypot(X, Y) * 0.6, fire, 0.6);
          b.restore();
          drawFaces(c, P, galleonFaces(o), { L: unit([0, 0.3, 1]), k: 0.8, rim: '#ffd0a0' });
          c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 0, Y * 0.1, Y * 0.9, '#ff6a2a', 0.5 * (1 - u)); c.restore();
        } else {
          const u = phase(t, 35.7, 37.5);
          const P = aim([90, 105, -400+330*u], [0, 709, 2200], 0.02, { f: f0 * 0.85 });
          skyBack(b, X, Y, P, SKIES.noon, { sun: [0.4, 0.9], sunC: '#fff4d8' });
          const items = [];
          face(b, P, [[-8000, 0, -2000], [8000, 0, -2000], [8000, 0, 12000], [-8000, 0, 12000]], q => vfade(b, q, '#b8b0a0', '#8a8478', '#5a564e'));
          for(let i=0;i<31;i++){
            const z=i*210;
            face(b,P,[[82,1,z],[98,1,z],[98,1,z+93],[82,1,z+93]],ivory);
          }
          townItems(items, b, P, X, Y, 6000);
          const sh = [lerp(-1900, 1700, u), 0, 2300];
          items.push({ d: 1e5 - 1, draw: () => { face(b, P, [[sh[0] - 300, 1, sh[2] - 700], [sh[0] + 300, 1, sh[2] - 700], [sh[0] + 200, 1, sh[2] + 700], [sh[0] - 200, 1, sh[2] + 700]], rgba('#000000', 0.25)); } });
          paint(items);
          const o = { c: [lerp(-2200, 1400, u), 530, 1820], s: 1.72, yaw: PI / 2 + 0.25, roll: 0.04 * sin(t), sail: 0.9, flagT: t, ports: 0.1 };
          drawFaces(c, P, galleonFaces(o), { L: unit([-0.4, 0.6, -0.6]), k: 1.05, rim: '#fff4d8' });
          galleonMarks(c, P, o);
          motes(c, X, Y, t, 60, white, 0.2, 2500);
        }
      }

      // 8-9. Lunch (37.5 to 44 s): the five at a table in a small restaurant; the flagship darkens the window; the wall
      // bursts and soldiers come in, and the five stay seated; outside, two women and three children shrink back as the
      // soldiers close in; back inside, the five stand.
      else if (t < 44) {
        const inside = t < 41.6 || t >= 42.8;
        if (inside) {
          const dark = gate(t, 39.0, 39.8, 44, 45), hole = rise(t, 40.2, 40.4), push = 1 + 0.06 * phase(t, 37.5, 44);
          c.save(); b.save(); b.scale(push, push); c.scale(push, push);
          // the room: a warm wall, wood below, a big window at the right
          b.fillStyle = fade(b, 0, -Y, 0, Y * 0.3, '#f4dcb0', '#e0b884', '#a87a4a'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
          b.fillStyle = fade(b, 0, Y * 0.1, 0, Y, '#8a5a32', '#6a4024', '#3a2010'); b.fillRect(-X * 1.8, Y * 0.12, X * 3.6, Y * 2);
          inn(b,X,Y,t);
          const wx = X * 0.15, wy = -min(469,Y * 0.78), ww = min(X * 0.75, 700), wh = min(483,Y * 0.75);
          b.save(); b.beginPath(); b.rect(wx, wy, ww, wh); b.clip();
          b.fillStyle = fade(b, 0, wy, 0, wy + wh, '#3a80d0', '#8ac0ec', '#e8f4ff'); b.fillRect(wx, wy, ww, wh);
          for (let q = 0; q < 10; q++) { const rx = wx + q * ww / 9, rh = wh * (0.18 + 0.2 * noise(q + 2600)); poly(b, [[rx - 30, wy + wh], [rx - 30, wy + wh - rh], [rx + 20, wy + wh - rh - 30], [rx + 70, wy + wh - rh], [rx + 70, wy + wh]], fade(b, 0, wy + wh - rh - 30, 0, wy + wh, '#c86a4a', '#a84a32', '#6a2a1a')); }
          // the flagship sliding across the window
          if (dark > 0) {
            const fx = lerp(wx + ww * 1.4, wx - ww * 1.6, phase(t, 38.8, 44.5));
            poly(b, [[fx - ww * 1.2, wy - 20], [fx + ww * 1.4, wy - 20], [fx + ww * 1.0, wy + wh * 0.6], [fx + ww * 0.2, wy + wh * 0.72], [fx - ww * 1.2, wy + wh * 0.66]], fade(b, 0, wy, 0, wy + wh * 0.7, '#5a2a2a', '#2a1414', '#0a0606'));
            b.save(); b.globalCompositeOperation = 'lighter'; for (let q = 0; q < 10; q++) glow(b, fx - ww + q * ww * 0.22, wy + wh * 0.5, 18, '#ff3a2a', 0.9); b.restore();
            full(b, X, Y, rgba('#2a0a10', 0.35 * dark));
          }
          b.restore();
          b.lineWidth = 18; b.strokeStyle = fade(b, wx, 0, wx + ww, 0, '#6a4024', '#8a5a32', '#4a2a14'); b.strokeRect(wx, wy, ww, wh); line(b, [[wx + ww / 2, wy], [wx + ww / 2, wy + wh]], '#6a4024', 10);
          // a lamp
          b.save(); b.globalCompositeOperation = 'lighter'; glow(b, -X * 0.35, -Y * 0.6, 400, '#ffc070', 0.5 * (1 - dark * 0.7)); b.restore();
          disc(b, -X * 0.35, -Y * 0.6, 30, fade(b, 0, -Y * 0.6 - 30, 0, -Y * 0.6 + 30, '#fff6d0', '#ffd080', '#c88a30'));
          // the hole in the left wall: light, dust and debris
          if (hole > 0) {
            const hx = -X * 0.82, hy = -Y * 0.1, hr = Y * 0.5 * hole;
            b.save(); b.beginPath(); for (let q = 0; q < 14; q++) { const an = q * tau / 14, rr = hr * (0.75 + 0.35 * noise(q + 2700)); b.lineTo(hx + cos(an) * rr * 0.8, hy + sin(an) * rr); } b.closePath(); b.fillStyle = fade(b, 0, hy - hr, 0, hy + hr, '#e8f4ff', '#bcd8f0', '#8a9aa8'); b.fill(); b.restore();
            const du = phase(t, 40.2, 42);
            if (du < 1) { debris.forEach(([d0, d1, d2, d3], q) => { const an = -0.6 + d0 * 1.2, dd = du * (300 + 900 * d1), p = [hx + cos(an) * dd, hy + sin(an) * dd + du * du * 700 * d2]; c.save(); c.translate(...p); c.rotate(du * 8 * (d3 - 0.5)); poly(c, [[-14 - 20 * d2, -10], [16, -14 - 10 * d1], [12 + 10 * d3, 12], [-10, 14]], fade(c, -20, -14, 20, 14, '#e8d0b0', '#a88a6a', '#5a4434')); c.restore(); }); puffs(c, hx + 120, hy + Y * 0.3, Y * 0.5, du, 2750, '#d8c8b0'); }
          }
          // the table and the five
          const tableY = min(Y*0.44,257), stand = rise(t, 42.9, 43.5);
          const fs = wide ? 1.48 : 1.01, spread = min(X * 0.39, 265);
          for (let j = 0; j < 5; j++) {
            const px = (j - 2) * spread * 0.8 + (j === 2 ? 0 : 0), py = tableY + 104 + (j % 2 ? -18 : 0);
            pirate(c, px, py - 61 * stand, fs * (j === 2 ? 1.05 : 1), j, { pose: 'sit', stand, t: t + j, face: j < 2 ? 1 : j > 2 ? -1 : 1, flare: stand * gate(t, 43.2, 43.4, 44, 44.5) });
          }
          poly(c, [[-X * 1.1, tableY], [X * 1.1, tableY], [X * 1.2, tableY + 70], [-X * 1.2, tableY + 70]], fade(c, 0, tableY, 0, tableY + 70, '#e8d8c0', '#c8b498', '#8a7458'));
          box(c,-X,tableY+69,X*2,Y,fade(c,0,tableY+69,0,Y,'#683626','#301c25',ink));
          box(c,-X,tableY+69,X*2,7,brass);
          for (let j = 0; j < 5; j++) {
            const px = (j - 2) * spread * 0.8, py = tableY + 10;
            c.fillStyle = fade(c, px - 50, py - 10, px + 50, py + 10, white, '#e8e8ea', '#b8b8c0'); c.beginPath(); c.ellipse(px, py, 56, 14, 0, 0, tau); c.fill();
            c.fillStyle = j % 2 ? '#c8783a' : '#e8b048'; c.beginPath(); c.ellipse(px, py - 4, 34, 8, 0, 0, tau); c.fill();
            if (t < 40.2) { c.save(); c.globalAlpha *= 0.35; for (let q = 0; q < 3; q++) line(c, Array.from({ length: 8 }, (_, i) => [px - 12 + q * 12 + 8 * sin(t * 2 + i * 0.8 + q), py - 14 - i * 10]), white, 3); c.restore(); }
          }
          // the soldiers coming in through the hole
          if (hole > 0) for (let q = 0; q < 4; q++) { const su = rise(t, 40.4 + q * 0.2, 41.4 + q * 0.2); soldier(c, lerp(-X * 1.1, -X * 0.66 + q * 70, su), Y * 0.36 + q * 14, (wide ? 0.82 : 0.7) * (1 - q * 0.05), t, { a: su, seed: q }); }
          if (dark > 0) full(c, X, Y, rgba('#3a0a10', 0.12 * dark));
          b.restore(); c.restore();
          const call = gate(t, 43.3, 43.5, 44, 44.2);
          if (call > 0) { c.save(); c.globalAlpha *= call; heading(c,0,-322,"LET'S MAKE IT SHOWY!",wide?64:43); c.restore(); }
        } else {
          // outside: two women and three children shrinking back against a wall; soldiers coming in from the left
          const u = phase(t, 41.6, 42.8);
          b.fillStyle = fade(b, 0, -Y, 0, Y, '#7ab8e8', '#e0ecf4', '#f4e8d8'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
          b.fillStyle = fade(b, 0, -Y * 0.6, 0, Y * 0.3, '#e8d0b0', '#c8a888', '#8a6a52'); b.fillRect(-X * 1.8, -Y * 0.6, X * 3.6, Y * 0.95);
          for (let q = 0; q < 8; q++) { const wx = -X + q * X * 0.3; b.fillStyle = fade(b, wx, -Y * 0.45, wx + 90, -Y * 0.1, '#5a7a9a', '#2a3a4a', '#1a2028'); b.fillRect(wx, -Y * 0.45, 90, 120); }
          b.fillStyle = fade(b, 0, Y * 0.35, 0, Y, '#8a8478', '#6a6458', '#3a362e'); b.fillRect(-X * 1.8, Y * 0.35, X * 3.6, Y * 1.5);
          puffs(c, -X * 0.2, Y * 0.5, 199, 0.3 + 0.5 * u, 2800, '#c8b8a0');
          const ps = wide ? 1.24 : 0.92;
          [['woman', '#6a8ac8', X * 0.36], ['child', '#e8a040', X * 0.5], ['woman', '#c86a8a', X * 0.64], ['child', '#5ab87a', X * 0.44], ['child', '#d85a5a', X * 0.58]].forEach(([kd, col, px], q) => person(c, px, Y * 0.62 + (kd === 'child' ? 20 : 0) + q * 6, ps, kd, col, { face: -1, cower: 0.6 + 0.3 * sin(t * 8 + q) * 0.2 }));
          for (let q = 0; q < 4; q++) soldier(c, lerp(-X * 1.1, -X * 0.1 + q * 80, rise(t, 41.6 + q * 0.1, 42.8)), Y * 0.6 + q * 10, ps, t, { seed: q });
        }
      }

      // 10. The change (44 to 47 s): a key turns in the Mobirate; GOKAI CHANGE!; a light runs along the five and they
      // are in their suits; the key's marks light as each one changes.
      else if (t < 47) {
        if (t < 45.6) {
          const kin = rise(t, 44.1, 44.8), kt = rise(t, 44.9, 45.25);
          b.fillStyle = fade(b, 0, -Y, 0, Y, '#1a0a10', '#3a1020', '#0a0408'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
          rays(b, 0, -Y * 0.1, 28, hypot(X, Y) * 1.4, 0.05, gold, 0.25 + 0.5 * kt, t * 0.3);
          mobirate(c, 0, Y * 0.1, wide ? 1.2 : 1.05, kin, kt, t);
          for (let q = 0; q < 3; q++) { const ru = phase(t, 45.1 + q * 0.12, 45.6 + q * 0.12); if (ru > 0 && ru < 1) ring(c, 0, -Y * 0.05, 60 + ru * hypot(X, Y), rgba(q === 1 ? '#ff5a4a' : gold, 0.7 * (1 - ru)), 10 * (1 - ru) + 2); }
          const call = gate(t, 45.0, 45.15, 45.5, 45.65);
          if (call > 0) { c.save(); c.globalAlpha *= call; heading(c,0,-Y*0.68,'GOKAI CHANGE!',wide?70:56); c.restore(); }
        } else change(b,c,X,Y,t,lit);
      }
      // The coloured columns carry the five through the legend shifts into one strike.
      else if(t<53) change(b,c,X,Y,t,lit);

      // 13. The key (53 to 56 s): on navy with gold rays, the keys circling far off, the key comes to the middle, the
      // anchor shines and the marks light.
      else {
        b.fillStyle = fade(b, 0, -Y, 0, Y, '#0a1230', navy, '#0a0a1a'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
        rays(b, 0, -Y * 0.08, 30, hypot(X, Y) * 1.5, 0.045, gold, 0.3, t * 0.2);
        for (let i = 0; i < 34; i++) { const an = i * tau / 34 + t * 0.25, p = [cos(an) * X * 0.82, -Y * 0.08 + sin(an) * Y * 0.5]; keySprite(b, p[0], p[1], 64, LEGEND[i], t * 2 + i, 0.7 * rise(t, 53, 53.8), 0.6); }
        for (let j = 0; j < 5; j++) lit[j] = 1 + gate(t, 54.2 + j * 0.16, 54.3 + j * 0.16, 54.8 + j * 0.16, 55.6);
      }

      finish(c,X,Y);
      // the cuts: a soft dip to dark between scenes (no bright flashes; Axel, 2026-12-18: frequent flashing is hard on
      // his eyes)
      for (const ct of cuts) { const fl = gate(t, ct - 0.35, ct - 0.02, ct + 0.02, ct + 0.4); if (fl > 0) full(c, X, Y, rgba('#06070c', fl * 0.6)); }

      // the key: in its corner through the act, the marks lighting at the change; at the end it comes to the middle
      const mid = rise(t, 53.3, 54.1), kc = mix(kp, [0, -Y * 0.08], mid), kzc = lerp(kzNow, wide ? 0.95 : 1.05, mid);
      if (mid > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, kc[0], kc[1] - 56 * kzc, 300 * kzc, gold, mid * (0.6 + 0.4 * sin(t * 4))); c.restore(); }
      keyLight(c, kc, kzc, t, lit, enter * (1 - rise(t, 55.4, 56)));
      place(key, kc[0], kc[1], kzc, 0, 1 - rise(t, 55.6, 56));
      const fin = rise(t, 54.6, 56);
      if (fin > 0) { glow(c, kc[0], kc[1], 200 + 1600 * fin, '#ffe0a8', fin * 0.6); full(c, X, Y, rgba(ink, fin)); }
      // the reveal: the first scene opens out of the key's anchor ring
      if (t < 2.2) { const rv = rise(t, 0.3, 2.2), r = lerp(20, hypot(X, Y) * 1.5, rv), ap = [kp[0], kp[1] - 56 * kzNow]; c.save(); c.beginPath(); c.rect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6); c.arc(ap[0], ap[1], r, 0, tau, true); c.fillStyle = '#0a0a1a'; c.fill('evenodd'); c.restore(); ring(c, ap[0], ap[1], r, rgba(gold, 0.9 * (1 - rv)), 5); }
    })).finished;
    if (rotor.isConnected && !reduced()) {
      const veil = pageLayer();
      svgEl('rect', { width: '100%', height: '100%', fill: ink }, veil);
      veil.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 900 }).finished.then(() => veil.remove(), () => veil.remove());
    }
  }

  // ---- The key in its corner: the anchor glows and the marks light. ----
  function keyLight(c, kp, kz, t, lit, a = 1) {
    if (a <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    glow(c, kp[0], kp[1] - 20 * kz, 150 * kz * (1 + 0.1 * sin(t * 2)), gold, 0.25 * a);
    for (let j = 0; j < 5; j++) if (lit[j] > 0) { const mp = markAt(...kp, kz, j); glow(c, ...mp, 30 + 20 * lit[j], TEAM[j].g, min(1, lit[j]) * a); disc(c, ...mp, 3.5, rgba(white, min(1, lit[j]) * a)); }
    c.restore();
  }

  // ---- The hip trim: the robot's part 32, two gold strips on each side, cropped from the render. ----
  function trimPiece({ vector }, side) {
    const g = vector(root.SentaiRobot.render([32], { cradle: false }), -21, -22, 42, 44);
    const svg = g.firstElementChild;
    if (svg) { svg.setAttribute('viewBox', side < 0 ? '140 294 42 44' : '218 294 42 44'); svg.setAttribute('overflow', 'hidden'); }
    return g;
  }
  // a gold shimmer around each piece, with a short sparkling tail
  function trimGlow(c, p, z, t, a = 1, tail = null) {
    if (a <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    glow(c, p[0], p[1], 70 * z, gold, 0.55 * a);
    if (tail) { ribbon(c, tail, 9 * z, gold, 0.6 * a); for (let q = 0; q < 8; q++) { const tp = tail[floor(q / 8 * (tail.length - 1))]; disc(c, tp[0] + 8 * sin(t * 9 + q), tp[1] + 8 * cos(t * 7 + q), 1.5 + z * 0.6, rgba(q % 2 ? white : '#ffe08a', 0.8 * a)); } }
    c.restore();
  }

  // ======================================= ACT 2: The Trim's Voyage (54 s, 46 s score) =======================================
  // Set pieces, not a chase: fired from the Galleon's cannon over the town; swinging rope to rope through the rigging
  // as the sails fill; across the gap between the Galleon and the flagship between their volleys; through the hold,
  // where chests of collected keys glow; bouncing blade to blade as soldiers board and one is walked off the plank; a
  // burst chest of gold; Navi bonks the mast for a fortune while a shape watches from a far mast; the map's route laid
  // over the clouds; into the sunset.
  const HOLD = Array.from({ length: 28 }, (_, i) => ({ side: i % 2 ? 1 : -1, z: 200 + floor(i / 2) * 280, id: LEGEND[i + 3] || LEGEND[i % 34], lid: 0.5 + 0.5 * noise(i + 3300) }));
  const COINS = Array.from({ length: 320 }, (_, i) => [noise(i + 3400), noise(i + 3401), noise(i + 3402), noise(i + 3403)]);
  const PATH = Array.from({ length: 60 }, (_, i) => { const u = i / 59; return [-1200 + 900 * sin(u * 4) + 2200 * u, 1250 + 90 * sin(u * 9), 200 + u * 13000]; });
  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y, place, shoot } = sc, trims = [trimPiece(sc, -1), trimPiece(sc, 1)];
    for (const p of pieces) p.style.visibility = 'hidden';
    const wide = X > 700, f = wide ? 660 : 720;
    const cuts = [0, 5, 11, 17, 22, 27, 31, 35, 41, 46];
    const hist = [[], []];
    let previous = -1;

    const job = shoot(duration, safe('Act 2', (b, c, ts) => {
      const s = score(ts,[[5,5],[11,11],[18,17],[25,22],[33,27],[37,31],[41,35],[48,41],[54,46]]);
      let k = 0;
      while (k < cuts.length - 2 && s >= cuts[k + 1]) k++;
      const u = s - cuts[k], len = cuts[k + 1] - cuts[k], U = clamp(u / len, 0, 1);
      if(k!==previous) hist[0].length=hist[1].length=0;
      previous=k;
      let at = null, z = 3, roll = 0;

      if (k === 0) {            // the cannon: the fuse, the boom, the trim flying out over the town
        const P = aim([-440, 1170, -950], [1010, 749, 3800], 0.02 * sin(s), { f });
        skyBack(b, X, Y, P, SKIES.day, { sun: [0.2, 0.7], sunC: '#fff4d8' });
        const items = [];
        face(b, P, [[-9000, 0, -3000], [12000, 0, -3000], [12000, 0, 16000], [-9000, 0, 16000]], q => vfade(b, q, '#b8b0a0', '#8a8a7a', '#6a7a6a'));
        townItems(items, b, P, X, Y, 9000);
        cloudDeck(items, b, P, 1150, [white, '#bcd0e4', white], { drift: s * 50, far: 9000, a: 0.8 });
        paint(items);
        // the rail and the cannon in the foreground
        const fl = phase(u, 2.1, 4.2), kick = gate(u, 2.1, 2.15, 2.4, 3.2) * 40;
        poly(c, [[-X * 1.2, Y * 0.62], [X * 1.2, Y * 0.5], [X * 1.2, Y * 1.2], [-X * 1.2, Y * 1.2]], fade(c, 0, Y * 0.5, 0, Y, '#8a5a32', '#5a3418', '#2a1408'));
        line(c, [[-X * 1.2, Y * 0.62], [X * 1.2, Y * 0.5]], '#c8964a', 6);
        const base = [-X * 0.55 - kick, min(392,Y * 0.55) + kick * 0.3], ang = -0.42, mouth = polar(base[0], base[1], ang, 520);
        c.save(); c.translate(...base); c.rotate(ang);
        c.fillStyle = fade(c, 0, -60, 0, 60, '#e0b060', '#a8741c', '#4a2e08'); c.beginPath(); c.moveTo(-60, -66); c.lineTo(520, -42); c.lineTo(520, 42); c.lineTo(-60, 66); c.closePath(); c.fill();
        for (const bx of [40, 260, 470]) { c.fillStyle = fade(c, 0, -60, 0, 60, '#fff0a0', gold, '#6a4a10'); c.fillRect(bx, -58 + bx * 0.04, 26, 116 - bx * 0.08); }
        skull(c,151,0,42,ink,0.9);
        for(let j=0;j<9;j++)disc(c,309+j*16,-18,4,ivory);
        disc(c, -70, 0, 44, fade(c, -110, -40, -30, 40, '#e0b060', '#a8741c', '#4a2e08'));
        c.fillStyle = '#100806'; c.beginPath(); c.ellipse(522, 0, 12, 40, 0, 0, tau); c.fill();
        c.restore();
        poly(c, [[base[0] - 160, base[1] + 20], [base[0] + 140, base[1] - 10], [base[0] + 160, base[1] + 160], [base[0] - 190, base[1] + 180]], fade(c, base[0], base[1], base[0], base[1] + 170, '#7a4a28', '#5a3418', '#2a1408'));
        for (const wx of [-120, 100]) { disc(c, base[0] + wx, base[1] + 160, 58, fade(c, 0, base[1] + 100, 0, base[1] + 220, '#8a5a32', '#4a2a14', '#1a0a04')); disc(c, base[0] + wx, base[1] + 160, 14, '#c8964a'); }
        // the fuse
        if (u < 2.15) { const fp = polar(base[0], base[1], ang + PI - 0.35, 90); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, fp[0], fp[1], 50, '#ffb040', 0.9); for (let q = 0; q < 14; q++) { const an = noise(q + floor(s * 20)) * tau, d = 10 + 40 * noise(q + 7 + floor(s * 20)); line(c, [fp, polar(fp[0], fp[1], an, d)], rgba('#ffe0a0', 0.8), 2); } c.restore(); }
        muzzle(c, mouth[0], mouth[1], ang, 260, fl, 3100);
        if (u > 2.1) {
          const fu = ease(phase(u, 2.1, 5)), far = [X * 0.35, -Y * 0.25];
          const p0 = curve(mouth, [mix(mouth, far, 0.5)[0], -Y * 0.55], far, fu);
          z = lerp(3.4, 1.4, fu);
          at = [[p0[0] - 36 * z, p0[1]], [p0[0] + 36 * z, p0[1] + 6]];
        }
      } else if (k === 1) {     // the rigging: rope to rope, the sails filling
        const o = { c: [0, 0, 0], s: 1, yaw: 0, roll: 0.05 * sin(s * 0.8), pitch: 0.02 * sin(s * 1.1), sail: 0.4 + 0.6 * rise(u, 0, 4), flagT: s, lit: 0.1 };
        const an = -2.3 + 0.5 * U;
        const P = aim([520 * cos(an), 540 + 80 * U, 520 * sin(an) + 40], [0, 600, 120], 0.06 * sin(s * 0.7), { f: f * 0.8 });
        roll = P.roll;
        b.save(); b.rotate(roll);
        skyBack(b, X, Y, P, SKIES.day, { sun: [-1.0, 0.8], sunC: '#fff4d8' });
        const items = [];
        cloudDeck(items, b, P, -700, [white, '#bcd0e4', white], { drift: -s * 120, far: 12000 });
        paint(items);
        b.restore();
        c.save(); c.rotate(roll);
        drawFaces(c, P, galleonFaces(o), { L: unit([-0.5, 0.7, -0.3]), k: 1.02 });
        galleonMarks(c, P, o);
        // ropes: shrouds from the rails to the mastheads, and the hops along them
        const T = xform(o), ropes = [];
        for (const [mz, mh] of [[250, 720], [10, 860], [-250, 660]]) for (const sd of [-1, 1]) for (let q = 0; q < 3; q++) { const zz = mz - 40 + q * 40; ropes.push([T([sd * hw(zz) * 0.92, rail(zz), zz]), T([0, 100 + mh * 0.92, mz])]); }
        for (const [a0, a1] of ropes) { const q0 = P.proj(a0), q1 = P.proj(a1); if (q0 && q1) line(c, [xy(q0), xy(q1)], rgba('#3a2a1a', 0.85), max(1, P.f * 3 / q1[2])); }
        const hops = [[-80, 420, 260], [70, 560, 160], [-60, 700, 10], [90, 760, -100], [-30, 620, -250], [40, 500, -120], [0, 700, 40]];
        const h = min(5.99, u / len * 6), j = floor(h), hu = ease(frac(h)), p0 = hops[j], p1 = hops[j + 1];
        const w = mix3(T(p0), T(p1), hu); w[1] += 110 * sin(hu * PI);
        const q = P.proj(w);
        if (q) { z = clamp(P.f * 60 / q[2] / 40 * 2.3, 0.6, 4); at = [[q[0] - 30 * z, q[1] + 4 * sin(s * 6)], [q[0] + 30 * z, q[1] - 4 * sin(s * 6)]]; at = at.map(p => turn(p, roll)); }
        c.restore();
        streaks(c, X, Y, s, -1400, 0.4, 40, 3200, white);
      } else if (k === 2) {     // the broadside: across the gap between the Galleon and the flagship, between volleys
        const P = aim([300, 420 + 40 * sin(s * 0.5), -2800 + 300 * U], [400, 250, 2200], 0.03 * sin(s * 0.6), { f });
        roll = P.roll;
        const g = { c: [-1000, 0, 200], s: 1.3, yaw: 0, roll: 0.06 * sin(s * 0.9), sail: 0.9, flagT: s, ports: (j2, sd) => sd > 0 ? gate(u, 1.2 + j2 * 0.07, 1.25 + j2 * 0.07, 1.4 + j2 * 0.07, 2 + j2 * 0.07) + gate(u, 3.6 + j2 * 0.07, 3.65 + j2 * 0.07, 3.8 + j2 * 0.07, 4.4 + j2 * 0.07) : 0 };
        const fh = { c: [1900, 160, 1300], s: 1.2, yaw: PI - 0.12, roll: -0.03 * sin(s * 0.5), lamps: 0.6 + 0.4 * (gate(u, 2.4, 2.5, 2.7, 3.2) + gate(u, 4.8, 4.9, 5.1, 5.6)) };
        b.save(); b.rotate(roll);
        skyBack(b, X, Y, P, skyMix('day', 'gold', 0.3), { sun: [-0.5, 0.45], sunC: '#fff0d0', sunR: 380, disc: 26 });
        const items = [];
        cloudDeck(items, b, P, -1100, [white, '#c0cce0', white], { drift: -s * 160 });
        items.push({ d: depthKey(P, fh.c), draw: () => drawFaces(b, P, flagshipFaces(fh), { L: unit([-0.4, 0.6, -0.5]), fog: ['#d8e4f0', 4000, 14000] }) });
        items.push({ d: depthKey(P, g.c), draw: () => { drawFaces(b, P, galleonFaces(g), { L: unit([0.5, 0.6, -0.5]) }); galleonMarks(b, P, g); } });
        paint(items);
        b.restore();
        c.save(); c.rotate(roll);
        const TG = xform(g);
        for (const v0 of [1.2, 3.6]) for (let j2 = 0; j2 < 7; j2++) {
          const zz = -300 + j2 * 90, pp = TG([hw(zz) * 1.05, rail(zz) * 0.5, zz]), q = P.proj(pp), fu = phase(u, v0 + j2 * 0.07, v0 + 1.4 + j2 * 0.07);
          if (q) muzzle(c, q[0], q[1], -0.15, P.f * 140 / q[2], fu, j2 * 11 + v0);
          const su = phase(u, v0 + j2 * 0.07, v0 + 0.7 + j2 * 0.07), tgt = [fh.c[0] - 330, fh.c[1] + 40, fh.c[2] - 1000 + j2 * 300];
          if (su > 0 && su < 1) { const q0 = P.proj(mix3(pp, tgt, max(0, su - 0.2))), q1 = P.proj(mix3(pp, tgt, su)); if (q0 && q1) shot(c, xy(q0), xy(q1), max(2, P.f * 22 / q1[2])); }
          if (su >= 1) { const qb = P.proj(tgt), bu = phase(u, v0 + 0.7 + j2 * 0.07, v0 + 1.8 + j2 * 0.07); if (qb) burst(c, qb[0], qb[1], P.f * 140 / qb[2], bu, j2 * 23 + v0 * 3); }
        }
        for (const v0 of [2.4, 4.8]) for (let j2 = 0; j2 < 6; j2++) {
          const su = phase(u, v0 + j2 * 0.06, v0 + 0.6 + j2 * 0.06); if (su <= 0 || su >= 1) continue;
          const a0 = [fh.c[0] - 320, fh.c[1] + 60, fh.c[2] - 900 + j2 * 260], a1 = [g.c[0] + 300, 120 + 100 * noise(j2 + 3500), g.c[2] - 300 + j2 * 140 + 400 * noise(j2 + 3501)];
          const q0 = P.proj(mix3(a0, a1, max(0, su - 0.25))), q1 = P.proj(mix3(a0, a1, su));
          if (q0 && q1) { c.save(); c.globalCompositeOperation = 'lighter'; line(c, [xy(q0), xy(q1)], rgba('#ff3a2a', 0.6), 9); line(c, [xy(q0), xy(q1)], rgba('#ffe0d0', 0.9), 2.4); c.restore(); }
        }
        // the trim's crossings: out to the flagship's flank in the lull, back to the Galleon's rail in the next one
        const railP = TG([hw(0) * 1.0, rail(0) + 40, 0]), flank = [fh.c[0] - 400, fh.c[1] + 160, fh.c[2] - 800];
        const cu1 = ease(phase(u, 1.9, 3.1)), cu2 = ease(phase(u, 4.3, 5.6));
        let w = mix3(railP, flank, cu1); w = mix3(w, mix3(railP, [railP[0], railP[1], railP[2] + 400], 1), cu2); w[1] += 260 * sin(cu1 * PI) + 260 * sin(cu2 * PI);
        const q = P.proj(w);
        if (q) { z = clamp(P.f * 60 / q[2] / 40 * 2.6, 0.6, 3.6); at = [[q[0] - 30 * z, q[1]], [q[0] + 30 * z, q[1] + 4]].map(p => turn(p, roll)); }
        c.restore();
      } else if (k === 3) {     // the hold: chests of collected keys glowing along both walls
        const cz = -600 + 2400 * ease(U);
        const P = aim([0, 210 + 10 * sin(s), cz], [30 * sin(s * 0.4), 200, cz + 1500], 0.02 * sin(s * 0.7), { f: f * 0.85 });
        roll = P.roll;
        b.fillStyle = '#0a0604'; b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
        b.save(); b.rotate(roll);
        const fogC = '#1a0e06', items = [];
        for (let zz = -800; zz < 5000; zz += 400) {
          const L0 = zz, L1 = zz + 400;
          items.push({ d: depthKey(P, [0, 0, zz + 200]) + 500, draw: () => {
            face(b, P, [[-360, 0, L0], [360, 0, L0], [360, 0, L1], [-360, 0, L1]], q => vfade(b, q, '#6a4424', '#4a2c14', '#2a1808'));
            face(b, P, [[-360, 420, L0], [360, 420, L0], [360, 420, L1], [-360, 420, L1]], '#2a1808');
            face(b, P, [[-360, 0, L0], [-360, 420, L0], [-360, 420, L1], [-360, 0, L1]], q => vfade(b, q, '#5a3418', '#3a2010', '#1a0c04'));
            face(b, P, [[360, 0, L0], [360, 420, L0], [360, 420, L1], [360, 0, L1]], q => vfade(b, q, '#5a3418', '#3a2010', '#1a0c04'));
          } });
          items.push({d:depthKey(P,[0,210,zz]),draw:()=>hold(b,P,L0)});
          items.push({ d: depthKey(P, [0, 410, zz]) - 1, draw: () => drawFaces(b, P, [quad([-360, 392, zz - 20], [360, 392, zz - 20], [360, 392, zz + 20], [-360, 392, zz + 20], '#3a2010', { two: true }), quad([-360, 392, zz + 20], [360, 392, zz + 20], [360, 420, zz + 20], [-360, 420, zz + 20], '#4a2a14', { two: true })], { fog: [fogC, 600, 4600], sort: false }) });
        }
        for (const ch of HOLD) {
          const x0 = ch.side * 330, cen = [x0 - ch.side * 50, 50, ch.z];
          items.push({ d: depthKey(P, cen), draw: () => {
            const bx = (xa, xb, ya, yb, za, zb, col) => [quad([xa, ya, za], [xb, ya, za], [xb, yb, za], [xa, yb, za], col, { ctr: cen }), quad([xa, ya, zb], [xb, ya, zb], [xb, yb, zb], [xa, yb, zb], col, { ctr: cen }), quad([xa, ya, za], [xa, ya, zb], [xa, yb, zb], [xa, yb, za], col, { ctr: cen }), quad([xb, ya, za], [xb, ya, zb], [xb, yb, zb], [xb, yb, za], col, { ctr: cen }), quad([xa, yb, za], [xb, yb, za], [xb, yb, zb], [xa, yb, zb], '#f0c060', { ctr: cen, em: 0.6, emc: '#ffb040', er: 90, lit: 0.6 })];
            const xa = min(x0, x0 - ch.side * 100), xb = max(x0, x0 - ch.side * 100);
            const n = drawFaces(b, P, bx(xa, xb, 0, 90, ch.z - 70, ch.z + 70, '#6a3a18'), { fog: [fogC, 600, 4600] });
            const kq = P.proj([cen[0], 170 + 10 * sin(s * 2 + ch.z), ch.z]);
            if (kq && n) keySprite(b, kq[0], kq[1], P.f * 140 / kq[2], ch.id, s * 1.5 + ch.z, clamp((4400 - kq[2]) / 1200, 0, 1), 0.9);
          } });
        }
        paint(items);
        // lanterns hanging from the beams
        b.globalCompositeOperation = 'lighter';
        for (let zz = -400; zz < 5000; zz += 800) { const q = P.proj([0, 360, zz]); if (q) { glow(b, q[0], q[1], P.f * 500 / q[2], '#ffb050', 0.55); disc(b, q[0], q[1], max(1, P.f * 10 / q[2]), rgba('#fff0c0', 0.9)); } }
        b.globalCompositeOperation = 'source-over';
        b.restore();
        motes(c, X, Y, s, 140, '#ffd08a', 0.35, 3600, 0.6);
        const w = [0, 220 + 30 * sin(s * 1.4), cz + 700];
        const q = P.proj(w);
        if (q) { z = 2.6; at = [[q[0] - 50 * z * 0.6, q[1] + 6 * sin(s * 2)], [q[0] + 50 * z * 0.6, q[1] - 6 * sin(s * 2)]].map(p => turn(p, roll)); }
      } else if (k === 4) {     // boarders: soldiers swing in, the five cross sabres, the trim bounces blade to blade; the plank
        const o = { c: [0, 0, 0], s: 1, yaw: 0, roll: 0.03 * sin(s * 0.9), sail: 0.8, flagT: s, ports: 0, noMain:true, onDeck:true };
        const P = aim([-104+149*U, 278+45*sin(U*PI), -222+47*sin(U*PI)], [48*rise(U,0.42,0.82), 182, 117], 0.02 * sin(s), { f: f * 0.9 });
        skyBack(b, X, Y, P, skyMix('day', 'gold', 0.4), { sun: [-0.4, 0.4], sunC: '#ffe8b8' });
        const items = [];
        cloudDeck(items, b, P, -800, [white, '#c8d0e0', '#fff4e0'], { drift: -s * 120 });
        paint(items);
        drawFaces(b, P, galleonFaces(o), { L: unit([-0.4, 0.7, -0.5]) });
        galleonMarks(b, P, o);
        const figAt = (w2, hgt = 175) => { const q = P.proj(w2); return q ? { x: q[0], y: q[1], s: P.f * hgt / q[2] / 300 } : null; };
        // the plank on the starboard side, and the soldier walked off it
        const pk = [xform(o)([hw(60) * 0.9, rail(60) - 20, 60]), xform(o)([hw(60) * 0.9 + 260, rail(60) - 20, 60])];
        const pq = projAll(P, [pk[0], pk[1], [pk[1][0], pk[1][1] - 12, pk[1][2] + 50], [pk[0][0], pk[0][1] - 12, pk[0][2] + 50]], 4);
        if (pq) poly(c, pq.map(xy), fade(c, pq[0][0], pq[0][1], pq[1][0], pq[1][1], '#a8743a', '#7a4a20', '#4a2a10'));
        const pw = rise(u, 2.6, 3.8), fall = phase(u, 3.8, 5);
        const pf = figAt([lerp(pk[0][0] + 30, pk[1][0], pw), pk[0][1] - 700 * fall * fall, 70]);
        if (pf && fall < 1) soldier(c, pf.x, pf.y, pf.s, s, { tilt: fall * 2.4, face: 1, a: 1 - rise(fall, 0.7, 1) });
        // the soldiers swinging in on ropes from the left
        for (let q = 0; q < 3; q++) {
          const su = phase(u, 0.1 + q * 0.3, 1.2 + q * 0.3), land = [-90 + q * 40, 104, 150 + q * 60];
          const from = [-700, 520, 100 + q * 80], w2 = su < 1 ? [lerp(from[0], land[0], ease(su)), lerp(from[1], land[1], ease(su)) + 200 * sin(su * PI), lerp(from[2], land[2], su)] : land;
          const top = [-300, 900, 120 + q * 60], tq = P.proj(top), wq = P.proj([w2[0], w2[1] + 170, w2[2]]);
          if (su < 1 && tq && wq) line(c, [xy(tq), xy(wq)], '#3a2a1a', 2);
          const ff = figAt(w2);
          if (ff) soldier(c, ff.x, ff.y, ff.s, s, { seed: q, face: 1, tilt: su < 1 ? -0.3 : 0.12 * sin(s * 5 + q) });
        }
        // the five with sabres; the trim bouncing from blade to blade, sparks at each touch
        const tips = [];
        for (let j = 0; j < 5; j++) {
          const w2 = [118 - j * 58, 90, 92 + (j % 2) * 46 + j * 8], ff = figAt(w2);
          if (!ff) continue;
          const swing = 0.3 * sin(s * 3 + j);
          const contact=cos(tau*(U*1.6-j/5));
          const arm = rig.blend(rig.poses.ready,rig.poses.victory,0.5+0.48*contact);
          soft.pool(c,ff.x,ff.y,72*ff.s,21*ff.s,TEAM[j].g,0.38);
          const fighter=crew[j].draw(c,rig.flat(1900,ff.y),{x:ff.x,y:0,z:0,scale:ff.s*1.42,yaw:0.42},arm,s);
          if(!fighter?.joints.handR)continue;
          const tip=sabre(c,...xy(fighter.joints.handR),PI+1.1-swing,150*ff.s,1,0.4);
          tips.push([...tip,ff.s]);
        }
        if (tips.length > 1) {
          const h = (u / len) * (tips.length * 1.6), j = floor(h) % tips.length, hu = frac(h), a0 = tips[j], a1 = tips[(j + 1) % tips.length];
          const p = [lerp(a0[0], a1[0], hu), lerp(a0[1], a1[1], hu) - 81 * a0[2] * 1.49 * sin(hu * PI)];
          z = clamp(a0[2] * 6, 0.6, 3.2);
          at = [[p[0] - 28 * z, p[1]], [p[0] + 28 * z, p[1] + 4]];
          const sp = gate(hu, 0, 0.02, 0.08, 0.2);
          if (sp > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, a0[0], a0[1], 70, '#fff0a0', sp); for (let q = 0; q < 10; q++) line(c, [[a0[0], a0[1]], polar(a0[0], a0[1], q * tau / 10, 40 * sp + 10)], rgba('#ffe0a0', sp), 2); c.restore(); }
        }
      } else if (k === 5) {     // gold rain: a chest bursts and the two strips split through the coins
        b.fillStyle = fade(b, 0, -Y, 0, Y, '#3a1a08', '#8a4a18', '#2a1004'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
        rays(b, 0, Y * 0.4, 30, hypot(X, Y) * 1.4, 0.05, '#ffd070', 0.35 * rise(u, 0.4, 1.2), s * 0.2);
        const cy = min(331,Y * 0.55), open = rise(u, 0.3, 0.7);
        coffer(c,0,cy+37,1.1,open,s);
        // the coins: a slow-motion fountain, spinning
        for (const [c0, c1, c2, c3] of COINS) {
          const tt = (u - 0.5 - c3 * 0.9) * 0.55; if (tt <= 0) continue;
          const vx = (c0 - 0.5) * 2.4 * X, vy = -(1.4 + c1) * Y, px = vx * tt, py = cy - 120 + vy * tt + 2.4 * Y * tt * tt;
          if (py > Y * 1.3) continue;
          coin(c, px, py, 8 + 16 * c2, s * (3 + 4 * c2) + c0 * 9, 1);
        }
        const ru = ease(phase(u, 0.7, 3.6)), spl = ease(phase(u, 1.6, 3.8));
        const p0 = [lerp(0, 0, ru), lerp(cy - 140, -Y * 0.2, ru)];
        z = lerp(1.8, 3.6, ru);
        at = [[p0[0] - (20 + X * 0.5 * spl) * 1, p0[1] - 60 * spl], [p0[0] + (20 + X * 0.5 * spl), p0[1] - 60 * spl + 6]];
      } else if (k === 6) {     // Navi bonks the mast for a fortune; a shape watches from a far mast
        const o = { c: [0, 0, 0], s: 1, yaw: 0, roll: 0.03 * sin(s * 0.8), sail: 0.8, flagT: s };
        const P = aim([-300, 330, -260], [300, 500, 600], 0.02 * sin(s), { f: f * 0.85 });
        skyBack(b, X, Y, P, skyMix('gold', 'gold', 0), { sun: [0.9, 0.12], sunC: '#ffd890' });
        const items = [];
        cloudDeck(items, b, P, -600, ['#fff0d8', '#d8b8a8', '#ffe8c8'], { drift: -s * 100 });
        // the far ship on the horizon with the watching shape at its masthead
        const far = { c: [5200, -100, 9000], s: 1.2, yaw: -1.2, sail: 0.5, flagT: s };
        items.push({ d: depthKey(P, far.c), draw: () => drawFaces(b, P, galleonFaces(far).map(f2 => Object.assign(f2, { col: '#5a4a5a', em: 0 })), { k: 0.5, fog: ['#ffe0b8', 2000, 9000] }) });
        paint(items);
        const mh = P.proj(xform(far)([0, 100 + 860 + 20, 10]));
        if (mh) { const sz = P.f * 1.2 * 120 / mh[2]; poly(b, [[mh[0] - sz * 0.2, mh[1]], [mh[0] + sz * 0.2, mh[1]], [mh[0] + sz * 0.12, mh[1] - sz * 0.8], [mh[0] - sz * 0.12, mh[1] - sz * 0.8]], '#3a2a3a'); disc(b, mh[0], mh[1] - sz * 0.95, sz * 0.2, '#3a2a3a'); const gl = gate(u, 1.2, 1.4, 1.7, 2.2) + gate(u, 3.0, 3.2, 3.4, 3.9); if (gl > 0) { b.save(); b.globalCompositeOperation = 'lighter'; glow(b, mh[0] + sz * 0.1, mh[1] - sz * 0.95, 40, white, gl); poly(b, [[mh[0] - 26, mh[1] - sz * 0.95], [mh[0] + 26, mh[1] - sz * 0.95], [mh[0], mh[1] - sz * 0.95 - 2]], rgba(white, gl)); b.restore(); } }
        drawFaces(b, P, galleonFaces(o), { L: unit([0.7, 0.4, 0.5]), k: 0.95, rim: '#ffd8a0' });
        galleonMarks(b, P, o);
        // Navi: in, the bonk on the main mast, dizzy, the fortune
        const mast = P.proj(xform(o)([0, 520, 10]));
        if (mast) {
          const inU = rise(u, 0, 1.4), bonk = gate(u, 1.4, 1.45, 1.6, 2.4);
          const np = [lerp(-X * 1.1, mast[0] - 70, inU) - 60 * bonk, lerp(-Y * 0.6, mast[1], inU) + 30 * sin(s * 3) * (1 - inU)];
          navi(c, np[0], np[1], wide ? 0.9 : 0.8, s, { face: 1, dizzy: rise(u, 1.45, 1.6) * (1 - rise(u, 3.2, 3.6)), spin: -0.4 * bonk, flap: 1 - 0.6 * gate(u, 1.45, 1.5, 2.6, 3) });
          if (bonk > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, mast[0], mast[1], 120, white, bonk); c.restore(); }
          // the fortune: a little scroll with a drawn arrow and an X
          const fu = rise(u, 2.0, 2.8);
          if (fu > 0) {
            const sp = [np[0] + 60, np[1] - 240 * fu], W = 300 * fu, H = 120;
            c.save(); c.translate(...sp); c.rotate(0.06 * sin(s * 2));
            poly(c, [[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]], fade(c, -W / 2, -H / 2, W / 2, H / 2, '#fff4d0', '#ecd49a', '#b8945a'));
            if (fu > 0.9) { c.globalAlpha *= rise(u, 2.7, 3.1); line(c, [[-110, 20], [-40, -10], [30, 14], [80, -6]], '#7a2a1a', 5); poly(c, [[80, -22], [112, -4], [78, 10]], '#7a2a1a'); c.lineWidth = 6; c.strokeStyle = '#b01a1a'; c.beginPath(); c.moveTo(96, -36); c.lineTo(120, -12); c.moveTo(120, -36); c.lineTo(96, -12); c.stroke(); }
            for (const ex of [-W / 2, W / 2]) { c.fillStyle = fade(c, ex - 10, 0, ex + 10, 0, '#e8c888', '#a8783a', '#5a3a14'); c.fillRect(ex - 10, -H / 2 - 10, 20, H + 20); }
            c.restore();
          }
          const p = [np[0] + 140, np[1] + 30 + 20 * sin(s * 2)];
          z = 2.2;
          at = [[p[0] - 46 + 300 * rise(u, 3.2, 4), p[1] - 160 * rise(u, 3.2, 4)], [p[0] + 46 + 300 * rise(u, 3.2, 4), p[1] + 6 - 160 * rise(u, 3.2, 4)]];
        }
      } else if (k === 7) {     // the map's route laid over the clouds; the trim follows the dashes toward the sun
        const P = aim([-2000, 2100, -1700 + 500 * U], [400, 1200, 5000], -0.03, { f });
        roll = P.roll;
        b.save(); b.rotate(roll);
        skyBack(b, X, Y, P, skyMix('gold', 'dusk', U * 0.4), { sun: [0.15, 0.08], sunC: '#ffc070', sunR: 1200 });
        const items = [];
        cloudDeck(items, b, P, 1000, ['#ffe0c0', '#c89090', '#fff0d8'], { drift: -s * 40, far: 16000 });
        const g = { c: [-900 + 300 * U, 1300, -200 + 900 * U], s: 1.2, yaw: 0.1, roll: 0.05 * sin(s * 0.8), sail: 0.95, flagT: s, ports: 0.1 };
        items.push({ d: depthKey(P, g.c), draw: () => { drawFaces(b, P, galleonFaces(g), { L: unit([0.2, 0.4, 0.9]), k: 0.9, rim: '#ffd8a0' }); galleonMarks(b, P, g); } });
        paint(items);
        b.restore();
        // the dotted route, drawn ahead of the trim
        const head = phase(u, 0, len - 0.6), n = floor(head * (PATH.length - 1));
        c.save(); c.rotate(roll); c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < PATH.length - 1; i++) {
          const a = i < n + 8 ? clamp((n + 8 - i) / 6, 0, 1) : 0; if (a <= 0) continue;
          if (i % 2) continue;
          const q0 = P.proj(PATH[i]), q1 = P.proj(mix3(PATH[i], PATH[i + 1], 0.6));
          if (q0 && q1) { line(c, [xy(q0), xy(q1)], rgba('#ff4a2a', 0.9 * a), max(4, P.f * 90 / q0[2])); line(c, [xy(q0), xy(q1)], rgba('#fff0c0', 0.9 * a), max(1.5, P.f * 30 / q0[2])); glow(c, q0[0], q0[1], P.f * 360 / q0[2], '#ff8a3a', 0.5 * a); }
        }
        const xe = P.proj(PATH[PATH.length - 1]);
        if (xe) { const r = max(6, P.f * 300 / xe[2]), gl = 0.5 + 0.5 * sin(s * 4); c.lineWidth = r * 0.4; c.strokeStyle = rgba('#ff4a2a', 0.8 * gl); c.beginPath(); c.moveTo(xe[0] - r, xe[1] - r); c.lineTo(xe[0] + r, xe[1] + r); c.moveTo(xe[0] + r, xe[1] - r); c.lineTo(xe[0] - r, xe[1] + r); c.stroke(); glow(c, xe[0], xe[1], r * 4, '#ff6a2a', 0.6 * gl); }
        const hp = mix3(PATH[n],PATH[min(n+1,PATH.length-1)],frac(head*(PATH.length-1))), w = [hp[0], hp[1] + 120, hp[2]], q = P.proj(w);
        if (q) { z = clamp(P.f * 60 / q[2] / 40 * 3.2, 0.5, 3.6); at = [[q[0] - 32 * z, q[1]], [q[0] + 32 * z, q[1] + 4]].map(p => turn(p, roll)); }
        c.restore();
      } else {                  // into the sunset: the Galleon against a huge sun, the trim ahead
        const P = aim([0, 1500, -1600], [300, 1500, 3000], 0, { f });
        skyBack(b, X, Y, P, SKIES.dusk, { sun: [0.06, 0.03], sunC: '#ffb060', sunR: 1800, disc: 160 });
        const items = [];
        cloudDeck(items, b, P, 1000, ['#ffc0a0', '#8a4a6a', '#ffe0c0'], { drift: -s * 30, far: 16000 });
        const g = { c: [lerp(-700, 400, U), 1070, lerp(-160, 1700, U)], s: 1.6, yaw: 0.05+U*0.97, roll: 0.04 * sin(s), sail: 0.9, flagT: s };
        items.push({ d: depthKey(P, g.c), draw: () => { drawFaces(b, P, galleonFaces(g).map(f2 => Object.assign(f2, { col: f2.em ? f2.col : deep(f2.col, 0.55) })), { L: unit([0, 0.3, 1]), k: 0.7, rim: '#ffb070' }); galleonMarks(b, P, g, 0.6); } });
        paint(items);
        motes(c, X, Y, s, 90, '#ffd0a0', 0.3, 3700);
        const p = [lerp(-X * 0.3, X * 0.1, ease(U)), lerp(-Y * 0.05, -Y * 0.2, ease(U))];
        z = lerp(2.4, 1.4, U);
        at = [[p[0] - 40 * z, p[1]], [p[0] + 40 * z, p[1] + 6]];
        if (u > len - 1.4) full(c, X, Y, rgba('#3c1f3b', rise(u, len - 1.4, len)));
      }

      finish(c,X,Y);
      // Keep the paired strips legible at the ends of the projected ropes.
      if(at){
        const pad=min(214,33*max(1,z));
        for(const [i,limit] of [X,Y].entries()){
          const low=min(at[0][i],at[1][i]),high=max(at[0][i],at[1][i]);
          const shift=max(0,pad-limit-low)-max(0,high+pad-limit);
          for(const pt of at)pt[i]+=shift;
        }
      }
      // the trim: a gold shimmer and a short tail, then the pieces themselves
      if (at) {
        for (let j = 0; j < 2; j++) { hist[j].push(at[j]); if (hist[j].length > 9) hist[j].shift(); }
        for (let j = 0; j < 2; j++) trimGlow(c, at[j], z, s, 1, hist[j].length > 2 ? hist[j] : null);
        place(trims[0], ...at[0], z, roll, 1); place(trims[1], ...at[1], z, roll, 1);
      } else { hist[0].length = hist[1].length = 0; place(trims[0], 0, 0, 0.01, 0, 0); place(trims[1], 0, 0, 0.01, 0, 0); }
      for (const ct of cuts.slice(1, -1)) { const fl = gate(s, ct - 0.35, ct - 0.02, ct + 0.02, ct + 0.4); if (fl > 0) { full(c, X, Y, rgba('#06070c', fl * 0.6)); if (fl > 0.5) { hist[0].length = hist[1].length = 0; } } }
      if (s < 1.2) full(c, X, Y, rgba(ink, 1 - rise(s, 0, 1.2)));
    }), () => { for (const p of pieces) p.style.visibility = ''; });
    return job.stop;
  }

  // ======================================= ACT 3: On Deck at Sunset (75 s, 50 s score) =======================================
  // The bay is gone: the robot stands on the Galleon's deck above the clouds at sunset. The keys come home from every
  // side and circle it, the lone one staying out at the edge; the five open a chest and the trim rises out of its gold
  // light; the strips lock on, one side and then the other; the guns fire a salute in five colours of smoke; the flag
  // goes up and the anchor drops; the flagship sinks below the horizon; on the map the X burns and the stamp comes down;
  // in the cabin a sixth hook stays empty; the Galleon lifts toward the stars with the keys trailing; the key, its marks
  // and the call.
  const GS = 2.5, DECK_Y = 90 * GS, RB = [0, DECK_Y, 40], RH = 1050;
  const CHEST = [135, DECK_Y, -280];
  const CREW = [[110,-85],[-12,-150],[-37,-275],[-15,-399],[100,-475]].map(([x, z2]) => [x, DECK_Y, z2]);
  async function land({ robot }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc;
    const frame = vector(root.SentaiRobot.render(31), -200, -223, 400, 560), trims = [trimPiece(sc, -1), trimPiece(sc, 1)];
    const key = vector(root.SentaiKeys.renderKey('gokaiger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, kz = 0.42, keyAt = [-min(X - 110, 540), -Y + 105], lockL = 20.1, lockT = 21.5, f = wide ? 620 : 680;
    const homeFrom = LEGEND.map((id, i) => ({ id, from: [(noise(i + 4000) - 0.5) * 14000, 2400 + 4000 * noise(i + 4001), (noise(i + 4002) - 0.5) * 14000], t0: 4 + 3.4 * noise(i + 4003), an: i * tau / 34, h: (noise(i + 4004) - 0.5) * 260 }));

    await shoot(75000, safe('Act 3', (b, c, clock) => {
      const t=score(clock,[[7,7],[28,10],[37,19],[43,22],[54,33],[60,39],[64,41.5],[68,45],[75,50]]);
      const fadeOut = rise(t, 47.6, 49.95), show = 1 - fadeOut;
      const close=gate(t,14.3,18.67,22.1,23.83);
      b.globalAlpha = c.globalAlpha = show;
      const shake = gate(t, lockL, lockL + 0.1, lockL + 0.4, lockL + 1) * 5 + gate(t, lockT, lockT + 0.1, lockT + 0.5, lockT + 1.4) * 8;
      for (const ctx of [b, c]) ctx.translate(sin(t * 53) * shake, cos(t * 47) * shake);
      SUN = unit([0.8, 0.35, 0.5]);

      // the ship: still through the landing, then lifting toward the stars (set sail)
      const lift = rise(t, 41.5, 46.5);
      const o = { c: [0, 900 * lift * lift, 600 * lift], s: GS, yaw: 0, pitch: -0.12 * lift, roll: 0.012 * sin(t * 0.7), sail: 0.85, lit: 0.2, flagT: t, noMain: true, ports: 0 };
      const T = xform(o), W = p => T([p[0] / GS, p[1] / GS, p[2] / GS]);
      // the camera: craning down from high above to the deck, round to the robot, wide for the salute, back for the sail
      const crane = rise(t, 0, 6), round = rise(t, 6, 16), push = rise(t, 16, 21), wideU = rise(t, 22.5, 25) * (1 - rise(t, 41, 43)), back = rise(t, 41, 46);
      const an = -0.75 + 0.5 * round - 0.15 * push + 0.25 * wideU, rr = lerp(3450, 1630, crane) - 420 * push + 1360 * wideU + 2100 * back;
      const camH = lerp(2290, DECK_Y + 760, crane) - 325 * push + 450 * wideU + 1200 * back;
      const look = W([RB[0], RB[1] + RH * 0.52 - 145 * push, RB[2]]);
      const P = aim([look[0] + rr * cos(an), camH + o.c[1], look[2] + rr * sin(an)], look, 0.02 * sin(t * 0.5), { f });
      const sk = skyMix('gold', 'dusk', rise(t, 8, 36)).map((col, j) => tint(col, SKIES.eve[j], rise(t, 36, 46)));
      b.save(); b.rotate(P.roll);
      skyBack(b, X, Y, P, sk, { sun: [-2.6, 0.05 - 0.04 * rise(t, 20, 46)], sunC: '#ffb060', sunR: 1500, disc: 70 });
      starfield(b, P, rise(t, 34, 46), 0, t);
      // the flagship sinking below the far horizon
      const sink = rise(t, 30.5, 34.5);
      const fh = { c: [-5200, 900 - 3000 * sink, 6500], s: 3.2, yaw: 2.6, lamps: 0.8 * (1 - sink) };
      const items = [];
      if (t > 24 && sink < 1) items.push({ d: depthKey(P, fh.c), draw: () => drawFaces(b, P, flagshipFaces(fh), { fog: [sk[2], 3000, 14000], k: 0.6 }) });
      cloudDeck(items, b, P, -1300, [tint('#ffd0a0', sk[1], 0.3), tint('#8a5a7a', sk[0], 0.4), '#ffe0b8'], { drift: t * 30, a: 0.95, far: 16000 });
      paint(items);
      // where the robot stands in the order: in front of it on the front canvas, behind it on the back
      if(clock>7.75 && clock<27){
        // The full-screen gallery covers both canvases and the SVG deck.
        // Hide those layers while they are out of shot.
        place(frame,0,0,1,0,0);
        for(const part of [...trims,key]) place(part,0,0,1,0,0);
        gallery(c,X,Y,clock-7);finish(c,X,Y);
        b.restore();return;
      }
      if(lift)wake(b,P,o,t,lift);
      const feetW = W(RB), feet = P.proj(feetW), rD = feet ? depthKey(P, W([RB[0], RB[1] + RH * 0.4, RB[2]])) : 1e9;
      const faces = galleonFaces(o);
      drawFaces(b, P, faces, { L: SUN, dmin: rD, rim: '#ffd8a0' });
      galleonMarks(b, P, o, 1);
      b.restore();
      c.save(); c.rotate(P.roll);
      c.globalAlpha*=1-close;
      drawFaces(c, P, faces, { L: SUN, dmax: rD, rim: '#ffd8a0' });
      c.restore();

      dais(b,X,Y,t,close);
      // the robot, rolled with the camera, lerping to its place in the bay as the scene fades
      const robA = rise(t, 1.6, 2.6);
      let robot2 = null, hips = null;
      if (feet) {
        const sz = (RH / 540) * P.f / feet[2], rp = turn([feet[0], feet[1] - 312 * sz], P.roll);
        const fx = (m.e + 200 * m.a) / k - X, fy = (m.f + 223 * m.d) / k - Y, fz = m.a / k;
        const zz = lerp(lerp(sz,2.75,close),fz,fadeOut);
        const x = lerp(lerp(rp[0],0,close),fx,fadeOut);
        const y = lerp(lerp(rp[1],-93*zz,close),fy,fadeOut);
        const angle=P.roll*(1-fadeOut)*(1-close);
        robot2 = {x,y,z:zz,sz};
        place(frame,x,y,zz,angle,robA*show);
        hips=[-1,1].map(d=>{
          const offset=turn([d*39*zz,93*zz],angle);
          return [x+offset[0],y+offset[1]];
        });
      } else place(frame, 0, 0, 0.01, 0, 0);

      // the keys coming home: from every side into a ring round the robot; the lone one waits at the edge
      const ringU = (t2) => rise(t2, 0, 1);
      const rise2 = rise(t, 30, 36);
      const orbit=1-rise(t,8,10);
      if(orbit>0||back>0)homeFrom.forEach((h, i) => {
        const u = phase(t, h.t0-2, h.t0 + 1.2);
        if (u <= 0) return;
        const an2 = h.an + t * 0.35, r0 = 820 + 120 * sin(i * 1.7), ringP = W([RB[0] + r0 * cos(an2), RB[1] + RH * 0.62 + h.h * 0.6 + 500 * rise2, RB[2] + r0 * sin(an2)]);
        let w = mix3(h.from, ringP, ease(u));
        if (back > 0) { const tailP = W([RB[0] - 2000 - i * 260, RB[1] + RH * 0.5 + 300 * sin(i), RB[2] - 1500 - i * 200]); w = mix3(w, tailP, back * (0.3 + 0.7 * (i / 34))); }
        const q = P.proj(w); if (!q) return;
        const ctx = depthKey(P, w) < rD ? c : b;
        ctx.save(); ctx.rotate(P.roll);
        keySprite(ctx, q[0], q[1], P.f * 230 / q[2], h.id, t * 2 + i, ringU(u * 3)*orbit + rise(t, 41.4, 42) * (1 - rise(t, 44, 46)), 0.8);
        if (u < 1 && orbit>0) { const qa = P.proj(mix3(h.from, ringP, max(0, ease(u) - 0.08))); if (qa) { ctx.globalCompositeOperation = 'lighter'; line(ctx, [xy(qa), xy(q)], rgba(keyCol(h.id)[1], 0.4), max(1, P.f * 40 / q[2])); } }
        ctx.restore();
      });
      { const lq = P.proj(W([RB[0] - 3600, RB[1] + RH * 0.9, RB[2] + 2600])); if (lq) { b.save(); b.rotate(P.roll); keySprite(b, lq[0], lq[1], P.f * 300 / lq[2], LONE, t * 0.6, rise(t, 7, 9) * (1 - rise(t, 40, 41)), 0.3); b.restore(); } }

      // the chest at the robot's feet, the five round it; its lid opens on gold light
      const chestQ = P.proj(W(CHEST)), open = rise(t, 12.4, 13.6);
      const insert=gate(t,10.1,10.86,13.4,14.77);
      if(chestQ&&t>9&&t<18.7){
        const cs=P.f*133/chestQ[2];
        c.save(); c.globalAlpha*=gate(t,9,10.5,14.3,18.65);c.rotate(P.roll);
        for(const [j,cw] of CREW.entries()){
          const q=P.proj(W(cw));if(!q)continue;
          const salute=rise(t,11.9+0.19*j,13.37+0.19*j);
          crew[j].draw(c,rig.flat(1600,q[1]),{x:q[0],y:0,z:0,scale:P.f*1.03/q[2],yaw:0.29*(j-2)},
            rig.blend(rig.poses.kneel,rig.poses.victory,salute),t);
        }
        coffer(c,chestQ[0],chestQ[1],cs/161,open,t);
        c.restore();
      }

      prize(c,X,Y,t,open,insert);
      // the trim: out of the chest, hovering before the robot, then onto the hips, left and then right
      if (hips && chestQ && t > 13.4) {
        const rz = robot2.z, cq = mix(turn(xy(chestQ),P.roll),[0,177],insert), up = ease(phase(t, 13.4, 16.6)), sp = ease(phase(t, 16, 18.4));
        const hover = [mix(cq, [robot2.x, robot2.y + 40 * rz], up)[0], lerp(cq[1] - 40, robot2.y + 40 * rz, up) - 120 * rz * sin(up * PI)];
        const gap=min(X-195,144*rz);
        const side0=[hips[0][0]-gap, hips[0][1]-59*rz], side1=[hips[1][0]+gap,hips[1][1]-59*rz];
        let p0 = mix([hover[0] - 30 * rz, hover[1]], side0, sp), p1 = mix([hover[0] + 30 * rz, hover[1]], side1, sp);
        p0 = mix(p0, hips[0], rise(t, lockL - 1.6, lockL)); p1 = mix(p1, hips[1], rise(t, lockT - 1.6, lockT));
        const ga=1-rise(t,lockT,lockT+0.66);
        for(const [j,pt] of [p0,p1].entries()){
          const lt=j?lockT:lockL;
          const locked=rise(t,lt-1.6,lt);
          const size=rz*lerp(1.45,1,locked);
          const angle=(j?1:-1)*(1-locked)*(1-sp)*tau+P.roll*(1-fadeOut)*(1-close)*locked;
          const point=hips[j];
          if(close&&locked<1){
            c.save();c.globalAlpha*=close*(1-locked);
            c.setLineDash([7,9]);line(c,[pt,point],brass,2);c.restore();
            ring(c,...point,63,rgba(gold,0.6*close*(1-locked)),2);
          }
          trimGlow(c,pt,size,t,ga*(1-rise(t,lt,lt+0.56))*0.41);
          place(trims[j],...pt,size,angle,show);
          gleam(c,...point,85,gate(t,lt-0.19,lt,lt+0.12,lt+0.54));
        }
        for (const [lt, e] of [[lockL, p0], [lockT, p1]]) {
          const lk = phase(t, lt, lt + 1.6);
          if (lk > 0 && lk < 1) { c.save(); c.globalCompositeOperation = 'lighter'; for (let q = 0; q < 3; q++) { const uu = clamp(lk - q * 0.1, 0, 1); ring(c, ...e, 14 + uu * hypot(X, Y) * 0.35, rgba([gold, white, '#ff8a4a'][q], 0.6 * (1 - uu)), 10 * (1 - uu) + 2); } glow(c, ...e, 200, '#fff0c0', 1 - lk); c.restore(); }
        }
      } else { place(trims[0], 0, 0, 0.01, 0, 0); place(trims[1], 0, 0, 0.01, 0, 0); }

      // the salute: the guns along the near rail fire in turn, in five colours of smoke
      c.save(); c.rotate(P.roll);
      for (let j = 0; j < 7; j++) {
        const fu = phase(t, 23.4 + j * 0.45, 26.4 + j * 0.45); if (fu <= 0 || fu >= 1) continue;
        for (const sd of [-1, 1]) {
          const z2 = -300 + j * 90, pp = T([sd * hw(z2) * 1.05, rail(z2) * 0.5, z2]), q = P.proj(pp); if (!q) continue;
          if (depthKey(P, pp) > rD + 600) continue;
          const col = TEAM[(j + (sd > 0 ? 0 : 2)) % 5].g, s2 = P.f * 380 / q[2];
          muzzle(c, q[0], q[1], sd > 0 ? -0.2 : PI + 0.2, s2, fu, j * 13 + sd);
          puffs(c, q[0] + sd * s2 * 0.8, q[1] - s2 * 0.3, s2 * 0.45, fu, j * 7 + 4200, col);
        }
      }
      salute(c,X,Y,t);
      // the anchor dropping from the bow on its chain
      const drop = gate(t,29.2,31.6,34.4,39.2), bow = P.proj(T([0, 150, 450]));
      if (bow && drop > 0) {
        const len = P.f * 900 / bow[2] * drop, ax = bow[0], ay = bow[1] + len, as = P.f * 120 / bow[2];
        for (let q = 0; q < 16; q++) { const yy = bow[1] + len * q / 16; c.strokeStyle = '#5a5e66'; c.lineWidth = max(1, as * 0.08); c.beginPath(); c.ellipse(ax, yy, as * 0.08, as * 0.12, 0, 0, tau); c.stroke(); }
        c.save(); c.translate(ax, ay); c.scale(as / 100, as / 100);
        line(c, [[0, -60], [0, 70]], '#3a3e46', 14); line(c, [[-40, -40], [40, -40]], '#3a3e46', 12);
        c.lineWidth = 14; c.strokeStyle = '#3a3e46'; c.beginPath(); c.arc(0, 20, 60, 0.2, PI - 0.2); c.stroke();
        poly(c, [[-66, 40], [-80, 20], [-50, 26]], '#3a3e46'); poly(c, [[66, 40], [80, 20], [50, 26]], '#3a3e46');
        c.lineWidth = 4; c.strokeStyle = rgba('#ffd8a0', 0.5); c.beginPath(); c.arc(0, 20, 60, 0.3, 1.2); c.stroke();
        c.restore();
      }
      c.restore();
      // the flag going up on the mizzen mast behind the robot: a big black flag with the mark
      const fl = rise(t, 27.6, 30.2) * (1 - rise(t, 41, 42));
      if (fl > 0) {
        b.save(); b.rotate(P.roll);
        const base = [0, 100 + 660 * lerp(0.4, 0.95, fl), -250], pts = [];
        for (let j = 0; j <= 6; j++) pts.push([30 * sin(t * 5 - j * 0.8) * (j / 6), -j * 40]);
        const fa = pts.map(([wv, dz]) => P.proj(T([wv, base[1], base[2] + dz]))), fb = pts.map(([wv, dz]) => P.proj(T([wv, base[1] - 150, base[2] + dz])));
        if (fa.every(Boolean) && fb.every(Boolean)) {
          poly(b, [...fa.map(xy), ...fb.slice().reverse().map(xy)], fade(b, fa[0][0], fa[0][1], fa[6][0], fb[6][1], '#2a2a30', '#0c0c10', '#2a2a30'));
          const mm = mix(xy(fa[3]), xy(fb[3]), 0.5), ss = hypot(fa[0][0] - fb[0][0], fa[0][1] - fb[0][1]) / 150;
          skull(b, mm[0], mm[1], 44 * ss, white, 0.95 * fl);
        }
        b.restore();
      }
      // the keys and the flagship's lamps leave a warm haze
      motes(c, X, Y, t, 100, '#ffd8a0', 0.25 * show, 4300);
      if (t < 1.2) full(c, X, Y, rgba('#3c1f3b', 1 - phase(t, 0, 1.2)));

      // the map (34 to 39 s): the route complete; the X burns where the robot stands; the stamp comes down
      const mp = gate(t, 34, 34.6, 38.6, 39.2);
      if (mp > 0) {
        c.save(); c.globalAlpha *= mp;
        full(c, X, Y, rgba('#1a0e08', 0.55));
        const Wm = min(X * 1.7, 1100), Hm = Wm * 0.6;
        treasureMap(c, 0, 0, Wm, Hm, { open: 1, route: 1, burn: rise(t, 35, 36.8), t, ang: 0.02 });
        const st = rise(t, 37.0, 37.25), sa = gate(t, 36.9, 37.0, 38.6, 39.2);
        if (sa > 0) {
          c.save(); c.translate(-Wm * 0.1, Hm * 0.1); c.rotate(-0.18); const zs = lerp(2.2, 1, st); c.scale(zs, zs); c.globalAlpha *= sa;
          c.strokeStyle = rgba('#b01a1a', 0.9); c.lineWidth = 8; c.strokeRect(-230, -60, 460, 120); c.strokeRect(-218, -48, 436, 96);
          label(c, 20, 22, 'PLUNDERED!', 58, rgba('#b01a1a', 0.9)); skull(c, -180, 0, 26, rgba('#b01a1a', 0.9));
          c.restore();
          if (st > 0 && st < 1) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, -Wm * 0.1, Hm * 0.1, 300, '#ff6a4a', 1 - st); c.restore(); }
        }
        c.restore();
      }
      // the cabin (39 to 41.5 s): a plank wall with six hooks; the five keys hang, the sixth hook swings empty
      const cab = gate(t, 39.0, 39.4, 41.1, 41.5);
      if (cab > 0) {
        c.save(); c.globalAlpha *= cab;
        full(c, X, Y, fade(c, 0, -Y, 0, Y, '#4a2a14', '#3a2010', '#1a0c04'));
        for (let q = 0; q < 9; q++) { const py = -Y + q * Y * 0.25; c.fillStyle = fade(c, 0, py, 0, py + Y * 0.25, '#6a4022', '#4a2c14', '#2a1608'); c.fillRect(-X * 1.8, py, X * 3.6, Y * 0.24); }
        c.save(); c.globalCompositeOperation = 'lighter'; glow(c, -X * 0.6, -Y * 0.5, 700, '#ffb050', 0.6); c.restore();
        const span = min(X * 0.28, 230);
        wheel(c,0,0,399,t*0.03,0.15);
        soft.shafts(c,-X*0.62,-Y,{angle:1.12,t,length:Y*2.7,a:0.28});
        motes(c,X,Y,t,78,brass,0.57);
        line(c, [[-span * 3, -Y * 0.25], [span * 3, -Y * 0.25]], '#2a1608', 26); line(c, [[-span * 3, -Y * 0.27], [span * 3, -Y * 0.27]], '#8a5a30', 4);
        for (let q = 0; q < 6; q++) {
          const hx = (q - 2.5) * span, sw = q === 5 ? 0.3 * sin(t * 2.4) : 0;
          c.save(); c.translate(hx, -Y * 0.25); c.rotate(sw);
          ring(c,0,0,19,gold,6);
          if(q===5)gleam(c,12,54,36,gate(t,39.68,40.28,40.62,41.24));
          c.lineWidth = 9; c.strokeStyle = fade(c, -10, 0, 10, 60, '#fff0a0', gold, '#6a4a10'); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 40); c.arc(-14, 40, 14, 0, PI * 0.9); c.stroke();
          if (q < 5) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 0, 150, 120, TEAM[q].g, 0.5); c.restore(); keySprite(c, 0, 160, 230, 'gokaiger', 0.15 * sin(t + q), 1, 0); c.fillStyle = rgba(TEAM[q].c, 0.55); c.beginPath(); c.arc(0, 160 - 230 * 0.29, 230 * 0.21 * 0.78, 0, tau); c.fill(); }
          c.restore();
        }
        c.restore();
      }

      if(clock>7&&clock<28)gallery(c,X,Y,clock-7);
      if(t>41.5){
        const launch=rise(t,41.5,46.5);
        const stern=P.proj(T([0,121,-476]));
        if(stern){
          for(let i=0;i<34;i++){
            const u=frac(i/34+0.24*t),q=curve(xy(stern),[-X*0.42,219+87*sin(i)],[-X*1.2,Y*0.39+132*cos(i)],u);
            keySprite(c,...q,33+102*u,LEGEND[i],u*3+i,0.92*launch*sin(PI*u),0.42);
          }
        }
      }
      finish(c,X,Y);
      // the key, its marks and the call
      const keyA = gate(t,44,45,47.4,48.4);
      c.save(); c.globalAlpha = 1;
      place(key, ...keyAt, kz, 0, keyA * (1 - rise(t, 49.2, 50)));
      if (keyA > 0) {
        keyLight(c, keyAt, kz, t, TEAM.map((_, j) => gate(t, 45.4 + j * 0.15, 45.6 + j * 0.15, 48, 49.4) * 1.4), keyA * (1 - rise(t, 49.2, 50)));
        const ap = [keyAt[0], keyAt[1] - 56 * kz], an2 = gate(t, 45, 45.3, 47.5, 49);
        if (an2 > 0) { c.globalCompositeOperation = 'lighter'; glow(c, ...ap, 120, gold, an2); c.globalCompositeOperation = 'source-over'; }
      }
      const call = gate(t,45.12,46.17,47.9,48.78);
      if(call>0){
        const y0=-min(391,Y*0.68);
        heading(c,0,y0,'GOKAIGER!',min(95,X*0.14),call);
        gleam(c,lerp(-274,274,rise(t,46,47.68)),y0+28,44,call);
      }
      c.restore();
    })).finished;
    SUN = unit([-0.5, 0.7, -0.4]);
  }

  const flight = { duration: 54000, wake: false, trail, land };
  themes.gokaiger = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
