// Shinkenger (2009) — The Banner Camp. Premise only: a samurai household, the Shiba, has fought the Gedoushu for
// generations. The Gedoushu live on the Sanzu, the red river of the dead, and come into our world through cracks; their
// monsters, the Ayakashi, gather people's screams to make the river rise. The young lord fights alone until his old
// retainer looses arrows marked "gather" and four retainers answer; he gives them one last chance to turn back and none
// does. They change with the Shodophone, which writes each one's character: fire (red, the lord), water (blue), sky
// (pink), wood (green) and earth (yellow), and the character becomes the mask. A beaten Ayakashi rises giant in its
// second life, and the five answer with origami: a lion, a dragon, a turtle, a bear and a monkey.
// Axel picked thread A (a samurai war camp at dusk is the world: hundreds of banners in rows, field curtains with the
// household's crest, braziers) with B (the red river is the threat: it rises with every scream and drains at the end) and
// D (the five origami fold up out of their discs in 3D and carry the crest through Act 2); the characters of light (C)
// only write the change. All 26 act options. The part, the chest crest, is the household's crest: it goes into a suit of
// armour in Act 2 and onto the robot's chest in Act 3. Another member is only hinted, with no colour or identity: a bare
// sixth banner pole, a sixth disc that spins once and stops, and a sixth cushion that stays empty.
// Built for depth (Hurricaneger, GoGoFive and Magiranger are the templates): the kit's perspective camera through the
// camp, the hall and the river; shaded figures with rim light; faceted paper beasts shaded face by face; hundreds of
// banners, embers and sparks. The characters are hard-edged gold light, never ink or brush (Kakuranger owns ink).
// Kept clear of Kakuranger (no scroll, ink or brush), Gekiranger (no dojo, paper screens or claw tears), Hurricaneger
// (no ninja courtyard or cyclone), Dairanger (no temple gate), Gingaman (no forest) and Go-onger (no gaps between worlds).
(function (root) {
  'use strict';
  const { themes, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, mix, polar, line, poly, disc, fade, glow: lamp, theatre, box, ring, label, ease, frac,
    rgba, light, deep, curve, cloud, space } = root.SentaiKeyTurnKit.canvas;
  const { aim, face, seg, ringOn, vfade, paint, depthKey, farPoint } = space;
  const { sin, cos, PI, min, max, floor, round, hypot, abs, pow, atan2, sqrt } = Math;
  const white = '#ffffff';

  const red = '#e5322c', blue = '#2f6fe6', pink = '#ff70ae', green = '#38b04c', yellow = '#f3c431';
  const team = [green, blue, red, pink, yellow];          // the key's five marks, left to right; the lord takes the middle
  const kanji = ['木', '水', '火', '天', '土'];             // wood, water, fire, sky, earth
  const order = [2, 1, 0, 1, 2];                           // centre out
  const gold = '#f0c24b', crimson = '#b5272d', sanzu = '#d01e2e', cloth = '#efe6d4', iron = '#2a2422', ember = '#ffb04a';
  const FONT = '"Yu Mincho","YuMincho","Hiragino Mincho ProN","MS Mincho","Noto Serif CJK JP","Noto Serif JP",serif';
  const markAt = (x, y, z, i) => [x + z * (i - 2) * 22, y + z * 80];
  const hubOf = (x, y, z) => [x, y + z * 14];
  const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const full = (c, X, Y, col) => box(c, -X * 1.7, -Y * 1.7, X * 3.4, Y * 3.4, col);
  const rot = (p, a) => [p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)];
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  // A glow that skips a light the camera is inside (huge radius or far off screen): those cost a full-window raster.
  const glow = (c, x, y, r, col, a) => { if (r > 0 && r < 4200 && abs(x) < 6000 && abs(y) < 6000) lamp(c, x, y, r, col, a); };
  const P2 = d => (typeof Path2D !== 'undefined' ? new Path2D(d) : null);

  // A frame that throws is skipped, not the act (the Boukenger freeze). The stack is unwound to the plane's base state
  // (which keeps its pixel scale) and one save is put back for the clock's own restore.
  function safe(name, draw) {
    let told = false;
    return (b, c, t) => {
      try { draw(b, c, t); } catch (e) {
        for (const x of [b, c]) { for (let i = 0; i < 64; i++) x.restore(); x.save(); }
        if (!told) { told = true; root.console?.warn?.('shinkenger: skipped a frame in ' + name, e); }
      }
    };
  }
  // A camera track: segments [from, to, pos0, pos1, at0, at1, roll0, roll1]. Inside a segment the camera eases from its
  // first framing to its second and holds; the next segment starts from its own (a cut, unless it matches).
  function track(list, t) {
    let s = list[0];
    for (const q of list) if (t >= q[0]) s = q;
    const u = rise(t, s[0], s[1]), r0 = s[6] || 0, r1 = s[7] ?? r0;
    return { pos: mix3(s[2], s[3], u), at: mix3(s[4], s[5], u), roll: lerp(r0, r1, u) };
  }
  const shotAt = (list, t, shake = 0) => {
    const k = track(list, t), j = shake ? [(noise(floor(t * 40)) - 0.5) * shake, (noise(floor(t * 40) + 7) - 0.5) * shake, 0] : [0, 0, 0];
    return aim(add3(k.pos, j), k.at, k.roll, { f: 700 });
  };
  const bank = (ctxs, r) => { for (const x of ctxs) { x.save(); x.rotate(r); } };
  const unbank = ctxs => { for (const x of ctxs) x.restore(); };
  const sc = (P, q, w) => P.f / q[2] * w;                  // a world size seen at a projected point, in stage units

  // ---- The household's crest: five lobes round the key's own blade. sq squashes it sideways (a cloth seen edge on). ----
  const BLADE = P2('M50 160 Q64 82 150 50 Q184 40 192 62 Q130 78 98 152 Q88 174 70 174 Q52 172 50 160 Z');
  const lobes = Array.from({ length: 61 }, (_, i) => { const a = i * tau / 60; return polar(0, 0, a, 1 + 0.13 * cos(5 * (a + PI / 2))); });
  function mon(c, x, y, r, ink, a = 1, sq = 1, spin = 0) {
    if (a <= 0 || r < 0.6) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(spin); c.scale(r * sq, r);
    c.beginPath(); const st2 = r > 14 ? 1 : 3; for (let i = 0; i < lobes.length; i += st2) c.lineTo(lobes[i][0], lobes[i][1]); c.closePath();
    c.lineWidth = 0.13; c.strokeStyle = ink; c.stroke();
    if (r > 5) {
      c.beginPath(); c.arc(0, 0, 0.7, 0, tau); c.lineWidth = 0.06; c.stroke();
      if (BLADE) { c.save(); c.scale(1 / 105, 1 / 105); c.translate(-122, -112); c.fillStyle = ink; c.fill(BLADE); c.restore(); }
    } else disc(c, 0, 0, 0.4, ink);
    c.restore();
  }

  // ---- A character in hard-edged gold light (the Shodophone writes it): a wipe runs down it with a hot tip. ----
  function writeLight(c, ch, x, y, size, u, col, a = 1, flip = 1) {
    if (u <= 0 || a <= 0 || size < 2) return;
    const s = size * 0.62, w = clamp(u, 0, 1) * 4.6 * s;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(flip, 1);
    c.font = '900 ' + size + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.save();
    if (u < 1) { c.beginPath(); c.moveTo(-s * 1.3, -s * 1.3); c.lineTo(-s * 1.3 + w, -s * 1.3); c.lineTo(-s * 1.3, -s * 1.3 + w); c.closePath(); c.clip(); }
    c.globalCompositeOperation = 'lighter';
    glow(c, 0, 0, size * 0.95, col, 0.45);
    c.lineJoin = 'miter'; c.lineWidth = size * 0.11; c.strokeStyle = rgba(col, 0.55); c.strokeText(ch, 0, 0);
    c.lineWidth = size * 0.045; c.strokeStyle = rgba(light(col, 0.55), 0.9); c.strokeText(ch, 0, 0);
    c.fillStyle = fade(c, 0, -s, 0, s, '#fffbe8', '#ffe39a', gold); c.fillText(ch, 0, 0);
    c.restore();
    if (u < 1) {
      const d = w * 0.5 - s * 1.3, jx = sin(u * 47) * s * 0.5;
      const tip = [d + jx, d - jx];
      c.globalCompositeOperation = 'lighter';
      glow(c, ...tip, size * 0.42, '#fff2c0', 0.9); disc(c, ...tip, size * 0.04, white);
      for (let i = 0; i < 14; i++) { const an = noise(i + u * 90) * tau, r = size * 0.3 * noise(i + 3 + u * 70); disc(c, ...polar(...tip, an, r), size * 0.012, rgba(i % 2 ? gold : col, 0.9)); }
    }
    c.restore();
  }

  // ======================================================================================================================
  // ---- The world: the war camp. x east, y up, z north. The lord's enclosure (curtain walls, ±300) sits at the centre;
  // banners stand in rows round it with lanes between; braziers burn along the lanes; the old town wall runs to the
  // west; the red river crosses the north (z 3000 to 3500) with the far bank and the hills beyond.
  const RZ = [3000, 3500], ENC = 300, WALLX = -1350;
  const CAMP = (() => {
    const out = [];
    for (let gx = -11; gx <= 11; gx++) for (let gz = -9; gz <= 14; gz++) {
      if (gx % 4 === 0 || gz % 4 === 0) continue;                           // lanes
      const x = gx * 120 + (noise(gx * 7 + gz * 3) - 0.5) * 50, z = gz * 120 + (noise(gx * 11 + gz * 5) - 0.5) * 50;
      if (abs(x) < ENC + 80 && abs(z) < ENC + 80) continue;                  // the enclosure
      if (x < WALLX + 100 || z > RZ[0] - 300) continue;
      if (noise(gx * 13 + gz * 29 + 1) < 0.3) continue;
      const n = noise(gx * 31 + gz * 17);
      out.push({ x, z, h: 170 + 70 * noise(gx * 3 + gz * 41), w: 40 + 12 * noise(gx + gz * 9), seed: gx * 97 + gz * 13, ang: (noise(gx * 5 + gz * 23) - 0.5) * 0.9 + (noise(gx + gz * 71) < 0.3 ? PI : 0),
        col: n < 0.62 ? cloth : n < 0.86 ? crimson : '#24202a', ink: n < 0.62 ? crimson : n < 0.86 ? gold : gold });
    }
    return out;
  })();
  const FIRES = (() => {
    const out = [];
    for (let i = -2; i <= 3; i++) for (const s of [-1, 1]) { out.push([s * 470, i * 480 + 120]); out.push([i * 480 - 240, s * 470]); }
    return out.filter(([x, z]) => !(abs(x) < ENC + 60 && abs(z) < ENC + 60) && z < RZ[0] - 300);
  })();
  const HOMES = [[-3600, 2400], [-2200, -3200], [3400, -2800], [3800, 1900]];   // where the four arrows land: four lives

  // Dusk to night. st: dusk 1 sunset, 0 night; red: the river's glow on the sky.
  function sky(c, X, Y, P, t, st) {
    const hz = P.horizon, dk = st.dusk;
    full(c, X, Y, tint('#05040c', '#2a1424', dk));
    box(c, -X * 1.7, -Y * 1.7, X * 3.4, hz + Y * 1.7, fade(c, 0, hz - Y * 1.5, 0, hz,
      tint('#03040e', '#160c2a', dk), tint('#0a0a22', '#3e1a40', dk), tint('#1a0e24', '#a8382e', dk), tint('#2a1020', '#ffb468', dk)));
    if (dk < 0.85) {
      c.beginPath();
      for (let i = 0; i < 170; i++) {
        const p = farPoint(P, noise(i + 40) * tau, 0.06 + 0.7 * noise(i + 41));
        if (p && abs(p[0]) < X * 1.8 && p[1] < hz) { const r = 0.6 + 1.4 * noise(i + 42); c.moveTo(p[0] + r, p[1]); c.arc(p[0], p[1], r, 0, tau); }
      }
      c.fillStyle = rgba('#e8e4ff', 0.75 * (1 - dk / 0.85)); c.fill();
    }
    const sun = farPoint(P, -1.32, 0.02 + 0.09 * dk);
    if (sun && dk > 0.05) {
      glow(c, sun[0], sun[1], 900, '#ff8a50', 0.55 * dk); glow(c, sun[0], sun[1], 260, '#ffe0a0', 0.9 * dk);
      disc(c, sun[0], sun[1], 30, rgba('#fff0d0', dk));
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 12; i++) {
        const an = -PI * 0.15 + (i - 6) * 0.16 + 0.03 * sin(t * 0.3 + i), w = 0.025 + 0.03 * noise(i + 60), e = polar(...sun, an, 2200);
        poly(c, [[sun[0], sun[1]], polar(sun[0], sun[1], an - w, 2200), polar(sun[0], sun[1], an + w, 2200)], fade(c, sun[0], sun[1], e[0], e[1], rgba('#ffd8a0', 0.2 * dk), rgba('#ffb070', 0.05 * dk), rgba('#ffb070', 0)));
      }
      c.restore();
    }
    const moon = farPoint(P, 0.7, 0.42);
    if (moon && dk < 0.9) { const m = 1 - dk / 0.9; glow(c, moon[0], moon[1], 260, '#d8e0ff', 0.5 * m); disc(c, moon[0], moon[1], 26, rgba('#f6f2e4', m)); disc(c, moon[0] + 9, moon[1] - 5, 22, rgba(tint('#0a0a22', '#3e1a40', dk), m)); }
    if ((st.red || 0) > 0) { const r = farPoint(P, 0, 0.0); if (r) glow(c, r[0], hz, 1400, sanzu, 0.5 * st.red); }
    for (let i = 0; i < 9; i++) {
      const p = farPoint(P, -1.9 + i * 0.5 + 0.006 * t, 0.1 + 0.08 * noise(i + 70));
      if (p && abs(p[0]) < X * 2.2) cloud(c, p[0], p[1], 0.9 + 0.9 * noise(i + 71), tint('#3a2a5a', '#ffb088', dk * 0.9), tint('#0a0a1a', '#5a2a4a', dk), tint('#a0a0d0', '#ffe4c0', dk), 0.22);
    }
    // Hills in three bands, and the old castle on the far rise to the north-east.
    const bands = [[0.05, 0.022, tint('#0c0a18', '#4a2a44', dk), 3], [0.035, 0.016, tint('#090814', '#30182c', dk), 9], [0.02, 0.01, tint('#06060e', '#1e1018', dk), 17]];
    for (const [hh, var_, col, sd] of bands) {
      let run = [];
      const flush = () => { if (run.length > 1) poly(c, [...run, [run[run.length - 1][0], Y * 1.8], [run[0][0], Y * 1.8]], col); run = []; };
      for (let i = 0; i <= 96; i++) {
        const az = i * tau / 96, el = hh + var_ * (sin(az * 3 + sd) + 0.6 * sin(az * 7 + sd * 2) + 0.4 * noise(i + sd * 10)), p = farPoint(P, az, el);
        if (p && abs(p[0]) < X * 6) run.push([p[0], p[1]]); else flush();
      }
      flush();
      if (sd === 3) {
        const cp = farPoint(P, 0.45, 0.07);
        if (cp) castle(c, cp[0], cp[1], 1, dk, t);
      }
    }
  }
  function castle(c, x, y, s, dk, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    const col = tint('#07060e', '#2a1620', dk);
    poly(c, [[-70, 14], [70, 14], [56, -10], [-56, -10]], col);
    const tiers = [[52, -10, 16], [40, -26, 14], [28, -40, 12], [18, -52, 12]];
    for (const [w, yy, hh] of tiers) {
      poly(c, [[-w * 0.8, yy], [w * 0.8, yy], [w * 0.8, yy - hh * 0.6], [-w * 0.8, yy - hh * 0.6]], col);
      poly(c, [[-w * 1.1, yy - hh * 0.5], [w * 1.1, yy - hh * 0.5], [w * 0.5, yy - hh], [-w * 0.5, yy - hh]], col);
      for (let i = -2; i <= 2; i++) if (noise(i + yy) > 0.4) box(c, i * w * 0.28 - 2, yy - hh * 0.45, 3, 3, rgba('#ffc070', (0.5 + 0.4 * sin(t * 2 + i)) * (1 - dk * 0.6)));
    }
    c.restore();
  }

  // The field: dark earth that hazes toward the horizon, the lanes, and grass that catches the light.
  function field(c, P, X, Y, st) {
    const haze = tint('#140c14', '#6a3a2a', st.dusk);
    face(c, P, [[-12000, 0, -9000], [12000, 0, -9000], [12000, 0, RZ[0]], [-12000, 0, RZ[0]]], q => vfade(c, q, '#090708', '#1c130e', tint('#24161a', '#4a2a1e', st.dusk), haze));
    const lane = rgba(tint('#3a2c26', '#7a5a40', st.dusk), 0.55);
    for (let i = -2; i <= 3; i++) {
      face(c, P, [[i * 480 - 30, 1, -2400], [i * 480 + 30, 1, -2400], [i * 480 + 30, 1, RZ[0] - 200], [i * 480 - 30, 1, RZ[0] - 200]], lane);
      face(c, P, [[WALLX, 1, i * 480 - 30], [2600, 1, i * 480 - 30], [2600, 1, i * 480 + 30], [WALLX, 1, i * 480 + 30]], lane);
    }
    // grass, one batched path, only near the camera
    c.beginPath();
    const cx = P.pos[0], cz = P.pos[2];
    for (let i = 0; i < 260; i++) {
      const x = cx + (noise(i + 300) - 0.5) * 1600, z = cz + 60 + noise(i + 301) * 1100, a = P.proj([x, 0, z]), b = P.proj([x + 4, 14 + 10 * noise(i + 302), z]);
      if (a && b) { c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
    }
    c.strokeStyle = rgba(tint('#2a3018', '#c08a50', st.dusk), 0.45); c.lineWidth = 1.2; c.stroke();
  }

  // The red river of the dead, with the far bank and its mist. st.rise lifts the glow (screams feed it), st.ripple speed.
  function river(c, P, t, st) {
    const g = st.rise || 0;
    face(c, P, [[-12000, 0.5, RZ[0]], [12000, 0.5, RZ[0]], [12000, 0.5, RZ[1]], [-12000, 0.5, RZ[1]]], q => vfade(c, q, tint('#3a0408', '#8a0a16', g), tint('#6a0812', '#c8141e', g), tint('#2a0410', '#ff4a30', g * 0.8)));
    face(c, P, [[-12000, 0, RZ[1]], [12000, 0, RZ[1]], [12000, 40, 9000], [-12000, 40, 9000]], q => vfade(c, q, '#0a0408', '#140810', tint('#1a0a14', '#3a1018', g)));
    c.save(); c.globalCompositeOperation = 'lighter';
    c.beginPath();
    for (let i = 0; i < 90; i++) {
      const z = lerp(RZ[0] + 20, RZ[1] - 20, noise(i + 500)), x = -6000 + frac(noise(i + 501) + t * 0.012 * (0.6 + noise(i + 502))) * 12000, l = 40 + 120 * noise(i + 503);
      const a = P.proj([x, 1, z]), b = P.proj([x + l, 1, z]);
      if (a && b) { c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
    }
    c.strokeStyle = rgba('#ff7a5a', 0.25 + 0.35 * g); c.lineWidth = 2; c.stroke();
    for (let i = 0; i < 14; i++) {
      const p = P.proj([-4200 + i * 640 + 90 * sin(t * 0.2 + i), 30, lerp(RZ[0], RZ[1], noise(i + 520))]);
      if (p) glow(c, p[0], p[1], sc(P, p, 520), sanzu, 0.14 + 0.2 * g);
    }
    c.restore();
  }
  // Cracks in the ground that glow red; u opens them, seep spreads red water from them (the river coming up).
  function crack(c, P, x, z, len, ang, seed, u, seep, t) {
    if (u <= 0) return;
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const v = i / 10, w = (noise(seed + i) - 0.5) * 40;
      const q = P.proj([x + cos(ang) * len * v * u - sin(ang) * w, 1.2, z + sin(ang) * len * v * u + cos(ang) * w]);
      if (q) pts.push([q[0], q[1]]);
    }
    if (seep > 0) {
      const lobe = [];
      for (let i = 0; i < 18; i++) { const an = i * tau / 18, r = (60 + len * 0.6) * seep * (0.7 + 0.5 * noise(seed + i * 3)); const q = P.proj([x + cos(ang) * len * 0.5 + cos(an) * r, 0.8, z + sin(ang) * len * 0.5 + sin(an) * r * 0.8]); if (q) lobe.push([q[0], q[1]]); }
      if (lobe.length > 2) poly(c, lobe, rgba('#9a0c16', 0.75 * min(1, seep * 2)), rgba('#ff5a3a', 0.5), 1.5);
    }
    if (pts.length > 1) {
      c.save(); c.globalCompositeOperation = 'lighter';
      line(c, pts, rgba(sanzu, 0.9), 6); line(c, pts, rgba('#ffb08a', 0.9), 2);
      const m = pts[floor(pts.length / 2)];
      glow(c, m[0], m[1], 140 * u, sanzu, 0.4 + 0.2 * sin(t * 4 + seed));
      c.restore();
    }
  }

  // One banner (nobori): a pole with the cloth hanging from a short crossbar, rippling in the wind. Light from the west.
  function banner(c, P, bn, t, wind, o = {}) {
    const base = P.proj([bn.x, 0, bn.z]), top = P.proj([bn.x, bn.h, bn.z]);
    if (!base || !top) return;
    const k = P.f / base[2];
    if (k * bn.h < 4) return;
    const H = bn.h, ch = H * 0.66 * (o.unfurl ?? 1), cw = bn.w, ang = (o.ang ?? bn.ang ?? 0) + 0.12 * sin(t * 0.7 + bn.seed);
    line(c, [[base[0], base[1]], [top[0], top[1]]], '#1c120c', max(0.7, 3.2 * k));
    if (ch < 2) return;
    const ux = cos(ang), uz = sin(ang), nx = -uz, nz = ux, L = [], M = [], R = [];
    for (let i = 0; i <= 6; i++) {
      const v = i / 6, y = H - 10 - ch * v, rip = wind * (4 + 6 * v) * sin(t * 3.1 + bn.seed + v * 3.2);
      const p = P.proj([bn.x, y, bn.z]), m = P.proj([bn.x + ux * cw * 0.5 + nx * rip, y, bn.z + uz * cw * 0.5 + nz * rip]), q = P.proj([bn.x + ux * cw + nx * rip * 0.3, y, bn.z + uz * cw + nz * rip * 0.3]);
      if (!p || !m || !q) return;
      L.push([p[0], p[1]]); M.push([m[0], m[1]]); R.unshift([q[0], q[1]]);
    }
    const col = bn.col, lit = 0.55 + 0.45 * cos(ang + 0.6 + 0.4 * sin(t * 3.1 + bn.seed));
    const lm = L[3], rm = R[3], mm = M[3];
    poly(c, [...L, ...M.slice().reverse()], fade(c, lm[0], lm[1], mm[0], mm[1], tint(deep(col, 0.35), light(col, 0.25), lit), col));
    poly(c, [...M, ...R], fade(c, mm[0], mm[1], rm[0], rm[1], col, tint(deep(col, 0.5), light(col, 0.15), 1 - lit)));
    if (o.rim) line(c, R, rgba(o.rim, 0.6), max(1, 1.5 * k));
    line(c, [L[6], M[6], R[0]], rgba('#000000', 0.25), max(0.5, 1.2 * k));
    const bar = P.proj([bn.x + ux * cw * 1.05, H - 10, bn.z + uz * cw * 1.05]);
    if (bar) line(c, [[top[0], top[1]], [bar[0], bar[1]]], '#1c120c', max(0.6, 2.4 * k));
    const wpx = abs(rm[0] - lm[0]);
    if (wpx > 6) {
      const m = mix(L[1], R[5], 0.5), r = min(wpx * 0.36, cw * k * 0.36);
      if (o.ch) {
        disc(c, m[0], m[1], r * 1.05, rgba(white, 0.92));
        c.save(); c.font = '900 ' + r * 1.4 + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = deep(col, 0.2); c.fillText(o.ch, m[0], m[1] + r * 0.05); c.restore();
        const m2 = mix(L[4], R[2], 0.5); mon(c, m2[0], m2[1], r * 0.8, rgba(white, 0.8), 1, clamp(wpx / (cw * k), 0.2, 1));
      } else mon(c, m[0], m[1], r, bn.ink, 0.9, clamp(wpx / (cw * k), 0.2, 1));
    }
  }

  // The field curtain (jinmaku) wall from a to b ([x, z]), white cloth between crimson bands, billowing; the crest on
  // every panel. lift 0-1 raises it from the ground.
  function curtain(c, P, a, b, t, items, o = {}) {
    const len = hypot(b[0] - a[0], b[1] - a[1]), n = max(1, round(len / 110)), dx = (b[0] - a[0]) / len, dz = (b[1] - a[1]) / len;
    const nx = -dz, nz = dx, H = (o.h ?? 130) * (o.lift ?? 1), y0 = o.y0 ?? 12, wind = o.wind ?? 1;
    if (H < 2) return;
    for (let j = 0; j < n; j++) {
      const u0 = j / n * len, u1 = (j + 1) / n * len, pc = [a[0] + dx * (u0 + u1) / 2, a[1] + dz * (u0 + u1) / 2];
      items.push({ d: depthKey(P, [pc[0], 60, pc[1]]), draw: () => {
        for (let s = 0; s < 6; s++) {
          const v0 = lerp(u0, u1, s / 6), v1 = lerp(u0, u1, (s + 1) / 6);
          const bo = q => 9 * wind * sin(t * 2.2 + q * 0.03 + j) * sin(PI * (q - u0) / (u1 - u0));
          const p0 = [a[0] + dx * v0 + nx * bo(v0), a[1] + dz * v0 + nz * bo(v0)], p1 = [a[0] + dx * v1 + nx * bo(v1), a[1] + dz * v1 + nz * bo(v1)];
          const sl = (bo(v1) - bo(v0)) / max(1, v1 - v0), shade = clamp(0.75 + sl * 6, 0.45, 1.1);
          const q = [[p0[0], y0, p0[1]], [p1[0], y0, p1[1]], [p1[0], y0 + H, p1[1]], [p0[0], y0 + H, p0[1]]];
          face(c, P, q, pts => {
            let lo = Infinity, hi = -Infinity, mx = 0; for (const p of pts) { lo = min(lo, p[1]); hi = max(hi, p[1]); mx += p[0]; }
            const g = c.createLinearGradient(mx / pts.length, hi, mx / pts.length, lo), cl = tint(deep(cloth, 0.5), cloth, clamp(shade - 0.1, 0, 1)), band = tint('#3a0608', crimson, clamp(shade - 0.2, 0, 1));
            g.addColorStop(0, deep(band, 0.3)); g.addColorStop(0.13, band); g.addColorStop(0.131, deep(cl, 0.12)); g.addColorStop(0.5, cl); g.addColorStop(0.849, deep(cl, 0.08)); g.addColorStop(0.85, band); g.addColorStop(1, deep(band, 0.2));
            return g;
          });
        }
        const m = P.proj([pc[0], y0 + H * 0.5, pc[1]]);
        if (m) {
          const vv = P.view([pc[0], 0, pc[1]]), facing = abs((nx * (P.pos[0] - pc[0]) + nz * (P.pos[2] - pc[1])) / (hypot(P.pos[0] - pc[0], P.pos[2] - pc[1]) || 1));
          if (vv[2] > 0) mon(c, m[0], m[1], sc(P, m, H * 0.26), o.ink || '#1a0c0c', 0.85, max(0.15, facing));
        }
        if (o.glow) { const m2 = P.proj([pc[0], y0 + H * 0.5, pc[1]]); if (m2) glow(c, m2[0], m2[1], sc(P, m2, 200), o.glow, 0.25); }
      } });
    }
    for (let j = 0; j <= n; j++) {
      const p = [a[0] + dx * j / n * len, a[1] + dz * j / n * len];
      items.push({ d: depthKey(P, [p[0], 60, p[1]]) - 1, draw: () => { seg(c, P, [p[0], 0, p[1]], [p[0], y0 + H + 14, p[1]], '#20140e', 4); } });
    }
  }
  const ENCLOSURE = [[[-ENC, -ENC], [-60, -ENC]], [[60, -ENC], [ENC, -ENC]], [[ENC, -ENC], [ENC, ENC]], [[ENC, ENC], [-ENC, ENC]], [[-ENC, ENC], [-ENC, -ENC]]];

  // A brazier on a tripod: iron basket, a flame that licks, its glow and embers rising.
  function brazier(c, P, x, z, t, seed, s = 1) {
    const base = P.proj([x, 0, z]), top = P.proj([x, 70 * s, z]);
    if (!base || !top) return;
    const k = P.f / base[2];
    if (k < 0.02) return;
    for (const dx of [-14, 0, 14]) { const f = P.proj([x + dx * s, 0, z + (dx ? -8 : 12) * s]); if (f) line(c, [[f[0], f[1]], [top[0], top[1]]], iron, max(0.6, 2.4 * k)); }
    const w = 18 * k * s;
    poly(c, [[top[0] - w, top[1] - 10 * k], [top[0] + w, top[1] - 10 * k], [top[0] + w * 0.6, top[1] + 6 * k], [top[0] - w * 0.6, top[1] + 6 * k]], fade(c, top[0] - w, 0, top[0] + w, 0, '#5a4a40', iron, '#0a0806'));
    c.save(); c.globalCompositeOperation = 'lighter';
    glow(c, top[0], top[1] - 30 * k, 240 * k * s, '#ff7a30', 0.55);
    for (let i = 0; i < 4; i++) {
      const hh = (40 + 26 * noise(seed + i)) * k * s * (0.8 + 0.3 * sin(t * 9 + i * 2 + seed)), ww = w * (0.9 - i * 0.18), sway = 6 * k * sin(t * 6 + i + seed);
      poly(c, [[top[0] - ww, top[1] - 8 * k], [top[0] + sway - ww * 0.3, top[1] - hh * 0.6], [top[0] + sway * 1.6, top[1] - hh], [top[0] + sway + ww * 0.3, top[1] - hh * 0.55], [top[0] + ww, top[1] - 8 * k]],
        fade(c, 0, top[1], 0, top[1] - hh, rgba('#ffe8a0', 0.9), rgba(['#ff9a30', '#ff6a20', '#ffc050', '#ff4a20'][i], 0.7), rgba('#ff3a10', 0)));
    }
    c.restore();
  }
  // Embers drifting up over the whole camp, one batched pass in the front plane.
  function embers(c, P, t, n, a = 1, col = ember) {
    if (a <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgba(col, 0.85 * a); c.beginPath();
    for (let i = 0; i < n; i++) {
      const f = FIRES[i % FIRES.length], u = frac(noise(i + 900) + t * (0.08 + 0.1 * noise(i + 901)));
      const p = P.proj([f[0] + (noise(i + 902) - 0.5) * 140 + 40 * sin(t + i), 60 + u * 520, f[1] + (noise(i + 903) - 0.5) * 140]);
      if (p) { const r = clamp(sc(P, p, 2.6), 0.5, 4) * (1 - u); c.moveTo(p[0] + r, p[1]); c.arc(p[0], p[1], r, 0, tau); }
    }
    c.fill(); c.restore();
  }

  // ---- Figures: shaded, with a rim of light, built on a small skeleton. Screen space; feet at (x, y), H tall. ----
  // A pose: tilt (the torso leans; positive bows toward the camera), drop (kneel), arms [upper, lower] and legs
  // [thigh, shin] as angles from straight down (positive swings to screen right), and what the hands hold.
  const POSE = {
    stand: { tilt: 0, drop: 0, ra: [0.22, 0.1], la: [-0.22, -0.1], rl: [0.07, 0.02], ll: [-0.07, -0.02] },
    guard: { tilt: 0, drop: 0.06, ra: [0.5, -0.9], la: [-0.4, 0.8], rl: [0.32, 0.05], ll: [-0.3, -0.05], sword: 'guard' },
    high: { tilt: 0, drop: 0.04, ra: [2.6, 2.9], la: [-2.5, 2.9], rl: [0.3, 0.05], ll: [-0.25, -0.05], sword: 'high' },
    cut: { tilt: 0.1, drop: 0.12, ra: [1.4, 1.5], la: [-0.3, 0.4], rl: [0.6, -0.2], ll: [-0.5, 0.1], sword: 'cut' },
    point: { tilt: 0, drop: 0, ra: [1.45, 1.5], la: [-0.2, -0.05], rl: [0.1, 0.02], ll: [-0.1, -0.02] },
    bowdraw: { tilt: 0, drop: 0.02, ra: [-1.5, -1.6], la: [1.5, 1.55], rl: [0.2, 0.02], ll: [-0.18, -0.02] },
    kneel: { tilt: 0.08, drop: 0.3, ra: [0.35, -0.5], la: [-0.35, 0.5], rl: [0.9, -1.4], ll: [-0.9, 1.4] },
    hold: { tilt: 0, drop: 0.02, ra: [2.7, 2.9], la: [-2.7, -2.9], rl: [0.12, 0.02], ll: [-0.12, -0.02] },
    run: { tilt: -0.05, drop: 0.04, ra: [0.7, 1.2], la: [-0.6, -0.2], rl: [0.6, -0.4], ll: [-0.5, 0.6] },
    hunch: { tilt: 0.25, drop: 0.08, ra: [0.5, 0.9], la: [-0.6, -0.9], rl: [0.25, -0.1], ll: [-0.25, 0.1], sword: 'low' },
  };
  function blend(p, q, u) {
    if (u <= 0) return p; if (u >= 1) return q;
    const o = {}; for (const k of Object.keys(p)) o[k] = Array.isArray(p[k]) ? p[k].map((v, i) => lerp(v, q[k][i], u)) : typeof p[k] === 'number' ? lerp(p[k], q[k], u) : (u < 0.5 ? p[k] : q[k]);
    if (!('sword' in p) && q.sword) o.sword = u > 0.5 ? q.sword : undefined;
    return o;
  }
  const dir = a => [sin(a), cos(a)];
  function limb(c, a, b, w0, w1, cols, rim) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    poly(c, [[a[0] + nx * w0, a[1] + ny * w0], [b[0] + nx * w1, b[1] + ny * w1], [b[0] - nx * w1, b[1] - ny * w1], [a[0] - nx * w0, a[1] - ny * w0]],
      fade(c, a[0] + nx * w0, a[1] + ny * w0, a[0] - nx * w0, a[1] - ny * w0, cols[0], cols[1], cols[2]));
    disc(c, b[0], b[1], w1 * 0.98, cols[1]);
    if (rim) line(c, [[a[0] - nx * w0, a[1] - ny * w0], [b[0] - nx * w1, b[1] - ny * w1]], rim, max(0.6, w1 * 0.35));
  }
  function katana(c, h, ang, L, a = 1, glint = 0) {
    const d = dir(ang), n = [-d[1], d[0]], tip = [h[0] + d[0] * L, h[1] + d[1] * L], g = [h[0] + d[0] * L * 0.2, h[1] + d[1] * L * 0.2], back = [h[0] - d[0] * L * 0.1, h[1] - d[1] * L * 0.1];
    c.save(); c.globalAlpha *= a;
    line(c, [back, g], '#1a1010', L * 0.05);
    const bw = L * 0.022;
    poly(c, [[g[0] + n[0] * bw, g[1] + n[1] * bw], [tip[0] + n[0] * bw * 0.3, tip[1] + n[1] * bw * 0.3], [tip[0] + d[0] * bw * 2, tip[1] + d[1] * bw * 2], [g[0] - n[0] * bw, g[1] - n[1] * bw]],
      fade(c, g[0] + n[0] * bw, g[1] + n[1] * bw, g[0] - n[0] * bw, g[1] - n[1] * bw, white, '#c8d0dc', '#5a6270'));
    disc(c, g[0], g[1], L * 0.045, fade(c, g[0], g[1] - L * 0.045, g[0], g[1] + L * 0.045, light(gold, 0.4), gold, deep(gold, 0.5)));
    if (glint > 0) { c.globalCompositeOperation = 'lighter'; const p = mix(g, tip, frac(glint)); glow(c, p[0], p[1], L * 0.25, '#ffffff', 0.8 * sin(frac(glint) * PI)); }
    c.restore();
  }
  // kind: 'suit' (col, ch on the mask), 'plain' (unchanged: kimono and hakama), 'kuroko' (black, hooded), 'nanashi'
  // (grey foot soldier), 'elder' (the old retainer). turn squashes sideways for a three-quarter view.
  function figure(c, x, y, H, pose, o = {}) {
    if (H < 3 || (o.a ?? 1) <= 0) return;
    const kind = o.kind || 'suit', col = o.col || red, t = o.t || 0, turn = o.turn ?? 1;
    const p = typeof pose === 'string' ? POSE[pose] : pose;
    c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x, y); c.scale(turn, 1);
    const shadowA = o.shadow ?? 0.45;
    if (shadowA > 0) { c.beginPath(); c.ellipse(0, 0, H * 0.24, H * 0.05, 0, 0, tau); c.fillStyle = rgba('#000000', shadowA); c.fill(); }
    const drop = p.drop * H, hip = [0, -H * 0.5 + drop], tilt = p.tilt + (o.bow || 0);
    const up = dir(PI + tilt), sh = [hip[0] + up[0] * H * 0.3, hip[1] + up[1] * H * 0.3 * cos(tilt * 0.6)], nk = [sh[0] + up[0] * H * 0.05, sh[1] - H * 0.05 * cos(tilt)];
    const head = [nk[0] + up[0] * H * 0.07, nk[1] - H * 0.07 * cos(tilt * 1.3)];
    const SW = H * 0.13, HW = H * 0.085;
    const pal = (kind === 'suit' ? [light(col, 0.4), col, deep(col, 0.55)]
      : kind === 'kuroko' ? ['#3a3c48', '#121218', '#020204']
        : kind === 'nanashi' ? ['#c8c4b8', '#7a766c', '#2a2824']
          : kind === 'elder' ? ['#6a7a90', '#34404e', '#12161c'] : [light(o.dress || '#3a3046', 0.3), o.dress || '#3a3046', '#0e0a12']).slice();
    let legPal = kind === 'suit' ? ['#3a3a40', '#16161a', '#050506'] : kind === 'plain' || kind === 'elder' ? ['#4a4450', '#24202a', '#08060a'] : pal;
    if (o.sil) { pal.fill(o.sil); legPal = [o.sil, o.sil, o.sil]; }
    const rim = o.rim && !o.sil ? rgba(o.rim, 0.75) : null;
    const thick = kind === 'nanashi' ? 0.7 : kind === 'plain' || kind === 'elder' ? 1.15 : 1;
    // legs: far one first and darker
    const legs = [[p.ll, -1], [p.rl, 1]];
    for (const [ang, sd] of legs) {
      const hp = [hip[0] + sd * HW * 0.55, hip[1]], kn = [hp[0] + dir(ang[0])[0] * H * 0.25, hp[1] + dir(ang[0])[1] * H * 0.25], ft = [kn[0] + dir(ang[0] + ang[1])[0] * H * 0.24, kn[1] + dir(ang[0] + ang[1])[1] * H * 0.24];
      const lp = sd < 0 ? legPal.map(v => deep(v, 0.2)) : legPal;
      limb(c, hp, kn, H * 0.055 * thick * (kind === 'plain' || kind === 'elder' ? 1.5 : 1), H * 0.045 * thick * (kind === 'plain' || kind === 'elder' ? 1.4 : 1), lp, sd > 0 ? rim : null);
      limb(c, kn, ft, H * 0.045 * thick, H * 0.032 * thick, lp, sd > 0 ? rim : null);
      if (kind === 'suit') disc(c, ft[0], ft[1], H * 0.03, o.sil || '#0c0c0e');
    }
    if ((kind === 'plain' || kind === 'elder') && p.drop < 0.2 && !o.sil) {       // hakama: wide pleated trousers
      poly(c, [[hip[0] - HW * 1.2, hip[1] - H * 0.02], [hip[0] + HW * 1.2, hip[1] - H * 0.02], [hip[0] + HW * 1.9, hip[1] + H * 0.44 - drop * 0.6], [hip[0] - HW * 1.9, hip[1] + H * 0.44 - drop * 0.6]],
        fade(c, -HW * 2, 0, HW * 2, 0, legPal[0], legPal[1], legPal[2]));
      for (let i = -2; i <= 2; i++) line(c, [[hip[0] + i * HW * 0.4, hip[1]], [hip[0] + i * HW * 0.75, hip[1] + H * 0.42 - drop * 0.6]], rgba('#000000', 0.3), max(0.5, H * 0.006));
    }
    const arm = (ang, sd, dark) => {
      const s0 = [sh[0] + sd * SW, sh[1] + H * 0.015], el = [s0[0] + dir(ang[0])[0] * H * 0.17, s0[1] + dir(ang[0])[1] * H * 0.17], hd = [el[0] + dir(ang[0] + ang[1])[0] * H * 0.16, el[1] + dir(ang[0] + ang[1])[1] * H * 0.16];
      const ap = dark ? pal.map(v => deep(v, 0.25)) : pal;
      limb(c, s0, el, H * 0.045 * thick * (kind === 'plain' || kind === 'elder' ? 1.35 : 1), H * 0.038 * thick, ap, dark ? null : rim);
      limb(c, el, hd, H * 0.036 * thick, H * 0.03 * thick, ap, dark ? null : rim);
      disc(c, hd[0], hd[1], H * 0.03, o.sil ? o.sil : kind === 'suit' ? '#f0f0f0' : kind === 'nanashi' ? '#5a564e' : kind === 'kuroko' ? '#060608' : '#e0b090');
      return hd;
    };
    const hl = arm(p.la, -1, true);
    // torso
    const tq = [[sh[0] - SW, sh[1]], [sh[0] + SW, sh[1]], [hip[0] + HW, hip[1]], [hip[0] - HW, hip[1]]], midY = lerp(sh[1], hip[1], 0.5), ry = H * 0.025;
    c.beginPath(); c.moveTo(sh[0] - SW, sh[1] + ry);
    c.quadraticCurveTo(sh[0] - SW, sh[1] - ry * 0.6, sh[0] - SW * 0.55, sh[1] - ry * 0.8); c.lineTo(sh[0] + SW * 0.55, sh[1] - ry * 0.8);
    c.quadraticCurveTo(sh[0] + SW, sh[1] - ry * 0.6, sh[0] + SW, sh[1] + ry);
    c.quadraticCurveTo(lerp(sh[0], hip[0], 0.5) + SW * 0.78, midY, hip[0] + HW, hip[1]); c.lineTo(hip[0] - HW, hip[1]);
    c.quadraticCurveTo(lerp(sh[0], hip[0], 0.5) - SW * 0.78, midY, sh[0] - SW, sh[1] + ry); c.closePath();
    c.fillStyle = fade(c, sh[0] - SW, 0, sh[0] + SW, 0, pal[2], pal[1], pal[0]); c.fill();
    if (rim) { c.beginPath(); c.moveTo(sh[0] + SW * 0.55, sh[1] - ry * 0.8); c.quadraticCurveTo(sh[0] + SW, sh[1] - ry * 0.6, sh[0] + SW, sh[1] + ry); c.quadraticCurveTo(lerp(sh[0], hip[0], 0.5) + SW * 0.78, midY, hip[0] + HW, hip[1]); c.strokeStyle = rim; c.lineWidth = max(0.8, H * 0.012); c.stroke(); }
    limb(c, [sh[0], sh[1] + ry], nk, H * 0.03, H * 0.028, pal);
    if (o.sil) { /* a shadow: no details */ } else if (kind === 'suit' && !o.back) {
      poly(c, [[sh[0] - SW * 0.7, sh[1]], [sh[0], sh[1] + H * 0.16], [sh[0] + SW * 0.7, sh[1]], [sh[0] + SW * 0.45, sh[1]], [sh[0], sh[1] + H * 0.1], [sh[0] - SW * 0.45, sh[1]]], '#121214');
      line(c, [[sh[0] - SW * 0.72, sh[1] + H * 0.005], [sh[0], sh[1] + H * 0.165], [sh[0] + SW * 0.72, sh[1] + H * 0.005]], rgba(white, 0.75), max(0.6, H * 0.008));
      poly(c, [[hip[0] - HW * 1.05, hip[1] - H * 0.05], [hip[0] + HW * 1.05, hip[1] - H * 0.05], [hip[0] + HW * 1.05, hip[1] - H * 0.015], [hip[0] - HW * 1.05, hip[1] - H * 0.015]], '#141416');
    } else if (kind === 'plain' || kind === 'elder') {
      poly(c, [[sh[0] - SW * 0.4, sh[1]], [sh[0] + SW * 0.15, sh[1] + H * 0.17], [sh[0] + SW * 0.4, sh[1]]], rgba('#f0e8d8', 0.8));
      box(c, hip[0] - HW * 1.1, hip[1] - H * 0.04, HW * 2.2, H * 0.035, kind === 'elder' ? '#6a5a3a' : (o.sash || deep(o.dress || '#3a3046', 0.4)));
    } else if (kind === 'nanashi') {
      for (let i = 0; i < 3; i++) line(c, [[sh[0] - SW * 0.6, sh[1] + H * (0.05 + i * 0.07)], [sh[0] + SW * 0.6, sh[1] + H * (0.05 + i * 0.07)]], rgba('#1a1816', 0.7), max(0.5, H * 0.012));
    }
    // head
    const R = H * 0.068;
    if (kind === 'suit') {
      c.beginPath(); c.ellipse(head[0], head[1], R * 0.92, R * 1.08, tilt * 0.5, 0, tau); c.fillStyle = fade(c, head[0] - R, head[1] - R, head[0] + R, head[1] + R, pal[0], pal[1], pal[2]); c.fill();
      if (o.sil) { /* plain */ } else if (o.back) line(c, [[head[0], head[1] - R], [head[0], head[1] + R * 0.6]], rgba('#000000', 0.35), max(0.6, R * 0.12));
      else if (R > 3 && o.ch) { c.save(); c.translate(head[0], head[1] + R * 0.12); c.rotate(tilt * 0.5); c.font = '900 ' + R * 1.45 + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#0a0a0c'; c.fillText(o.ch, 0, 0); c.restore(); }
      else disc(c, head[0], head[1] + R * 0.1, R * 0.45, '#0a0a0c');
      if (!o.sil) { c.beginPath(); c.ellipse(head[0] - R * 0.35, head[1] - R * 0.5, R * 0.35, R * 0.16, -0.5, 0, tau); c.fillStyle = rgba(white, 0.35); c.fill(); }
    } else if (kind === 'kuroko') {
      const hood = fade(c, head[0] - R, 0, head[0] + R, 0, '#2a2a34', '#0c0c10', '#020203');
      c.beginPath(); c.ellipse(head[0], head[1] - R * 0.1, R * 1.0, R * 1.15, 0, 0, tau); c.fillStyle = hood; c.fill();
      poly(c, [[head[0] - R * 0.85, head[1] - R * 0.2], [head[0] + R * 0.85, head[1] - R * 0.2], [head[0] + R * 1.05, head[1] + R * 1.9], [head[0] - R * 1.05, head[1] + R * 1.9]], hood);
      if (rim) { c.beginPath(); c.ellipse(head[0], head[1] - R * 0.1, R * 1.0, R * 1.15, 0, -1.2, 0.6); c.strokeStyle = rim; c.lineWidth = max(0.6, R * 0.12); c.stroke(); }
    } else if (kind === 'nanashi') {
      c.beginPath(); c.ellipse(head[0], head[1], R * 0.8, R * 1.15, 0, 0, tau); c.fillStyle = fade(c, head[0] - R, head[1], head[0] + R, head[1], '#d8d2c4', '#8a8478', '#3a3630'); c.fill();
      poly(c, [[head[0] - R * 0.9, head[1] - R * 0.3], [head[0], head[1] - R * 1.9], [head[0] + R * 0.9, head[1] - R * 0.3]], '#5a564c');
      for (const s of [-1, 1]) { glow(c, head[0] + s * R * 0.35, head[1], R * 1.2, '#ff2a1a', 0.7); disc(c, head[0] + s * R * 0.35, head[1], R * 0.14, '#ffd0a0'); }
    } else {
      disc(c, head[0], head[1], R, o.back ? fade(c, head[0] - R, head[1], head[0] + R, head[1], '#3a3030', '#141010', '#040202') : fade(c, head[0] - R, head[1], head[0] + R, head[1], '#f4d0b0', '#d0a080', '#7a5038'));
      c.beginPath(); c.arc(head[0], head[1] - R * 0.15, R * 1.02, PI * 1.05, PI * 1.95); c.fillStyle = kind === 'elder' ? '#c8c4bc' : '#141010'; c.fill();
      disc(c, head[0], head[1] - R * 1.1, R * 0.32, kind === 'elder' ? '#d8d4cc' : '#141010');
    }
    // the near arm, and what the hands hold
    const hr = arm(p.ra, 1, false);
    const sw = o.sword ?? p.sword;
    if (sw && kind !== 'kuroko') {
      const L = H * (kind === 'nanashi' ? 0.42 : 0.55);
      const ang = sw === 'high' ? PI + 0.1 : sw === 'guard' ? PI * 0.82 : sw === 'cut' ? PI * 0.45 : sw === 'low' ? 0.5 : 0.6;
      katana(c, mix(hr, hl, sw === 'high' || sw === 'guard' ? 0.5 : 0), ang + (o.swing || 0), L, 1, o.glint || 0);
    }
    if (o.bowArc) {                                                     // the old retainer's longbow and arrow
      const g = hl, bl = H * 0.8;
      c.beginPath(); c.moveTo(g[0] - H * 0.02, g[1] - bl * 0.5); c.quadraticCurveTo(g[0] - H * 0.12, g[1], g[0] - H * 0.02, g[1] + bl * 0.5); c.strokeStyle = fade(c, 0, g[1] - bl * 0.5, 0, g[1] + bl * 0.5, '#2a1a10', '#8a5a30', '#2a1a10'); c.lineWidth = max(1, H * 0.018); c.stroke();
      const pull = o.bowArc;
      line(c, [[g[0] - H * 0.02, g[1] - bl * 0.5], [hr[0] - H * 0.02 * (1 - pull), hr[1]], [g[0] - H * 0.02, g[1] + bl * 0.5]], rgba('#e8e0d0', 0.8), max(0.5, H * 0.005));
      if (o.arrow) line(c, [[hr[0], hr[1]], [g[0] - H * 0.25, g[1]]], '#c8b090', max(0.6, H * 0.01));
    }
    c.restore();
  }

  // ---- The Ayakashi: a hunched monster of plates with red seams, long clawed arms and a horned mask. Its belly is a
  // lantern of gathered screams. Feet at (x, y), about 1.9 H tall. grow 0-1 swells it (the second life).
  function ayakashi(c, x, y, H, t, o = {}) {
    if (H < 3 || (o.a ?? 1) <= 0) return;
    c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x, y); c.scale(H / 100, H / 100);
    const br = sin(t * 2.4) * 2, lean = o.lean || 0, hot = o.hot ?? 0.5, rim = o.rim || sanzu;
    c.beginPath(); c.ellipse(0, 0, 70, 12, 0, 0, tau); c.fillStyle = rgba('#000000', 0.5); c.fill();
    c.rotate(lean);
    const P0 = '#4a1424', P1 = '#24080e', P2c = '#0a0204';
    for (const s of [-1, 1]) {                                          // legs
      limb(c, [s * 22, -86], [s * 38, -44], 16, 13, [P0, P1, P2c], s > 0 ? rgba(rim, 0.7) : null);
      limb(c, [s * 38, -44], [s * 30, 0], 13, 10, [P0, P1, P2c]);
      poly(c, [[s * 20, 0], [s * 48, 0], [s * 40, -8], [s * 24, -8]], '#160408');
    }
    // body: a bulk of plates leaning forward
    const body = [[-50, -90], [-62, -150], [-38, -192 + br], [0, -200 + br], [38, -192 + br], [62, -150], [50, -90], [0, -76]];
    poly(c, body, fade(c, -60, 0, 60, 0, P2c, P1, P0));
    for (let i = 0; i < 7; i++) {
      const a = -PI * 0.9 + i * 0.3, r0 = 30, r1 = 58, cx = 0, cy = -140;
      poly(c, [polar(cx, cy, a - 0.12, r0), polar(cx, cy, a - 0.14, r1), polar(cx, cy, a + 0.14, r1 + 6), polar(cx, cy, a + 0.12, r0)], fade(c, ...polar(cx, cy, a, r0), ...polar(cx, cy, a, r1), '#5a1a2a', '#2a0a12', '#0a0204'), rgba(rim, 0.25 + 0.3 * hot), 1.5);
    }
    // the lantern belly of screams
    c.save(); c.globalCompositeOperation = 'lighter';
    glow(c, 0, -120, 70, sanzu, 0.6 + 0.4 * hot); glow(c, 0, -120, 30, '#ffb080', 0.6 * hot);
    for (let i = 0; i < 5; i++) line(c, [[-26, -146 + i * 12], [26, -146 + i * 12]], rgba('#ff8060', 0.4 * hot), 2);
    c.restore();
    // shoulders, spines
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) poly(c, [[s * (30 + i * 9), -186 + i * 8], [s * (44 + i * 14), -222 + i * 10], [s * (40 + i * 9), -180 + i * 9]], fade(c, 0, -222, 0, -180, '#c84a3a', '#5a1420', '#1a0408'));
      const sh = [s * 52, -176], el = [s * (84 + 10 * sin(t * 1.3 + s)), -124 + (o.reach || 0) * s * 0], hd = [s * (88 + (o.reach || 0) * 40), -70 - (o.raise || 0) * 120];
      limb(c, sh, el, 15, 12, [P0, P1, P2c], s > 0 ? rgba(rim, 0.6) : null);
      limb(c, el, hd, 12, 10, [P0, P1, P2c]);
      for (let k = -1; k <= 1; k++) poly(c, [[hd[0] - 6, hd[1]], [hd[0] + 6, hd[1]], [hd[0] + k * 12 + s * 4, hd[1] + 28]], '#e8d8c0');
    }
    // the mask: horns, brow, glowing eyes and mouth
    const hy = -214 + br;
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 12, hy - 18); c.quadraticCurveTo(s * 56, hy - 30, s * 66, hy - 72); c.quadraticCurveTo(s * 44, hy - 40, s * 22, hy - 10); c.closePath(); c.fillStyle = fade(c, 0, hy - 72, 0, hy - 10, '#f4e8d0', '#b8a888', '#5a4a38'); c.fill(); }
    poly(c, [[-26, hy - 22], [26, hy - 22], [32, hy + 4], [18, hy + 26], [-18, hy + 26], [-32, hy + 4]], fade(c, -30, hy, 30, hy, '#5a3a2a', '#b88a5a', '#e8c890'));
    poly(c, [[-26, hy - 8], [-6, hy - 2], [-24, hy + 2]], '#200406'); poly(c, [[26, hy - 8], [6, hy - 2], [24, hy + 2]], '#200406');
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const s of [-1, 1]) { glow(c, s * 16, hy - 4, 16, '#ffd040', 0.9); disc(c, s * 16, hy - 4, 2.5, white); }
    poly(c, [[-14, hy + 12], [14, hy + 12], [8, hy + 20], [-8, hy + 20]], rgba('#ff5a30', 0.8));
    c.restore();
    c.restore();
  }

  // ---- The junk ship of the Gedoushu, rising out of the red river; (x, y) is its waterline at mid-hull. ----
  function junk(c, x, y, s, t, o = {}) {
    if (s <= 0 || (o.a ?? 1) <= 0) return;
    c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x, y); c.rotate(0.02 * sin(t * 0.8)); c.scale(s, s);
    const hull = [[-360, -20], [-300, 40], [260, 40], [330, -10], [380, -110], [300, -70], [-250, -60], [-360, -120]];
    poly(c, hull, fade(c, 0, -120, 0, 40, '#3a1014', '#180608', '#060102'));
    line(c, [[-360, -120], [-250, -60], [300, -70], [380, -110]], rgba('#ff6a4a', 0.6), 3);
    for (let i = 0; i < 7; i++) line(c, [[-250 + i * 80, -60], [-240 + i * 80, 36]], rgba('#000000', 0.4), 2);
    const masts = [[-170, 300, 150], [20, 380, 190], [200, 280, 140]];
    masts.forEach(([mx, mh, sw], j) => {
      line(c, [[mx, -62], [mx, -62 - mh - 20]], '#2a0c0c', 8); line(c, [[mx + 3, -62], [mx + 3, -62 - mh - 20]], rgba('#ff7a5a', 0.4), 2);
      const top = -62 - mh, bot = -100, sway = 8 * sin(t * 0.9 + j);
      const pts = [[mx, top], [mx + sw * 0.9 + sway, top + 30], [mx + sw + sway, bot], [mx - sw * 0.2, bot]];
      c.beginPath(); c.moveTo(...pts[0]); c.quadraticCurveTo(pts[0][0] + sw * 0.6, top - 20, pts[1][0], pts[1][1]); c.quadraticCurveTo(pts[2][0] + 26, (pts[1][1] + pts[2][1]) / 2, pts[2][0], pts[2][1]); c.lineTo(...pts[3]); c.closePath();
      c.fillStyle = fade(c, mx, top, mx + sw, bot, '#3a0c10', '#1c0508', '#080102'); c.fill();
      for (let r = 1; r < 8; r++) { const v = r / 8; line(c, [mix(pts[0], pts[3], v), mix(pts[1], pts[2], v)], rgba('#ff8a6a', 0.45), 2.5); }
      c.strokeStyle = rgba('#ff6a4a', 0.6); c.lineWidth = 2; c.stroke();
    });
    // lanterns
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) { const lx = -300 + i * 75, ly = -70 - 10 * sin(i), sw2 = 3 * sin(t * 2 + i); glow(c, lx + sw2, ly + 18, 40, '#ff4a2a', 0.8); disc(c, lx + sw2, ly + 18, 6, '#ffb08a'); }
    c.restore();
    // the three on deck, as silhouettes against the lantern light
    const deck = -64, sil = '#050102', rimC = rgba('#ff6a4a', 0.7);
    // the hulking swordsman, sitting, drinking
    poly(c, [[-120, deck], [-40, deck], [-36, deck - 60], [-56, deck - 100], [-104, deck - 100], [-126, deck - 60]], sil, rimC, 2);
    disc(c, -80, deck - 116, 22, sil); for (const sd of [-1, 1]) poly(c, [[-80 + sd * 12, deck - 128], [-80 + sd * 36, deck - 160], [-80 + sd * 18, deck - 122]], sil);
    const lift = o.drink ? 0.5 + 0.5 * sin(t * 0.9) : 0.3;
    line(c, [[-46, deck - 80], [-30, deck - 100 - 20 * lift]], sil, 12); c.beginPath(); c.ellipse(-28, deck - 108 - 22 * lift, 14, 5, 0.3, 0, tau); c.fillStyle = sil; c.fill();
    line(c, [[-128, deck - 40], [-180, deck - 160]], sil, 5);                // his long blade, propped
    // the squid-headed strategist
    poly(c, [[60, deck], [96, deck], [92, deck - 70], [64, deck - 70]], sil, rimC, 2);
    c.beginPath(); c.ellipse(78, deck - 96, 18, 28, 0, 0, tau); c.fillStyle = sil; c.fill();
    for (let i = 0; i < 5; i++) { const pts = []; for (let q = 0; q <= 6; q++) pts.push([66 + i * 6 + 4 * sin(t * 2 + q + i), deck - 74 + q * 6]); line(c, pts, sil, 3); }
    // the woman with the shamisen
    poly(c, [[180, deck], [216, deck], [208, deck - 64], [188, deck - 64]], sil, rimC, 2);
    disc(c, 198, deck - 76, 11, sil); poly(c, [[188, deck - 80], [208, deck - 80], [214, deck - 30], [184, deck - 30]], sil);
    line(c, [[176, deck - 30], [232, deck - 108]], sil, 4); poly(c, [[168, deck - 44], [190, deck - 44], [190, deck - 22], [168, deck - 22]], sil);
    if ((o.stream || 0) > 0) {                                           // red water streaming off as it rises
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 40; i++) { const sx = -340 + i * 18, l = 30 + 60 * noise(i + 60); line(c, [[sx, -40 + 60 * noise(i)], [sx + 2, -40 + 60 * noise(i) + l * o.stream]], rgba('#ff5a40', 0.5 * o.stream), 2); }
      c.restore();
    }
    c.restore();
  }

  // ---- A car, three-quarter view, shaded; half: -1 or 1 draws only that half (after the cut). ----
  function car(c, x, y, s, ang, half = 0, a = 1) {
    if (s <= 0 || a <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(ang); c.scale(s, s);
    if (half) { c.beginPath(); c.rect(half < 0 ? -200 : 0, -120, 200, 240); c.clip(); }
    const body = [[-110, 10], [-118, -14], [-100, -30], [-60, -34], [-34, -62], [40, -62], [70, -34], [112, -28], [118, 10]];
    poly(c, body, fade(c, 0, -62, 0, 10, '#e8ecf0', '#8a98a8', '#2a323c'));
    poly(c, [[-28, -56], [36, -56], [60, -34], [-52, -34]], fade(c, -50, -56, 60, -34, '#9ac8e8', '#3a5a78', '#122030'));
    line(c, [[-118, -10], [118, -8]], rgba(white, 0.5), 2);
    for (const wx of [-70, 72]) { disc(c, wx, 10, 20, '#0c0c0e'); disc(c, wx, 10, 9, '#8a8c90'); }
    box(c, 106, -22, 10, 8, '#ffe8a0'); box(c, -118, -22, 8, 8, '#ff4a3a');
    c.restore();
  }

  // ---- Origami: the five paper beasts, faceted and shaded face by face in the 3D camera. ----
  // A faceted ellipsoid as triangles in model space: n around, three bands; rotated by pitch then yaw.
  function gem(out, cx, cy, cz, rx, ry, rz, n, col, yaw = 0, pitch = 0) {
    const ring = (lat) => Array.from({ length: n }, (_, i) => { const a = i * tau / n + (lat > 0 ? PI / n : 0); return [cos(a) * rx * cos(lat), ry * sin(lat), sin(a) * rz * cos(lat)]; });
    const top = [0, ry, 0], bot = [0, -ry, 0], r1 = ring(-0.5), r2 = ring(0.5);
    const xf = v => { let [x, y, z] = v; const y1 = y * cos(pitch) - z * sin(pitch), z1 = y * sin(pitch) + z * cos(pitch); y = y1; z = z1; const x2 = x * cos(yaw) + z * sin(yaw), z2 = -x * sin(yaw) + z * cos(yaw); return [cx + x2, cy + y, cz + z2]; };
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      out.push({ v: [top, r2[j], r2[i]].map(xf), col });
      out.push({ v: [r2[i], r2[j], r1[j]].map(xf), col });
      out.push({ v: [r2[i], r1[j], r1[i]].map(xf), col });
      out.push({ v: [bot, r1[i], r1[j]].map(xf), col });
    }
  }
  function spike(out, b, tip, w, col) {
    const d = [tip[0] - b[0], tip[1] - b[1], tip[2] - b[2]], l = hypot(...d) || 1, u = abs(d[1] / l) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const n1 = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]], m1 = hypot(...n1) || 1;
    const a = [n1[0] / m1 * w, n1[1] / m1 * w, n1[2] / m1 * w], n2 = [d[1] * a[2] - d[2] * a[1], d[2] * a[0] - d[0] * a[2], d[0] * a[1] - d[1] * a[0]], m2 = hypot(...n2) || 1;
    const bb = [n2[0] / m2 * w, n2[1] / m2 * w, n2[2] / m2 * w];
    const ps = [add3(b, a), add3(b, bb), [b[0] - a[0], b[1] - a[1], b[2] - a[2]], [b[0] - bb[0], b[1] - bb[1], b[2] - bb[2]]];
    for (let i = 0; i < 4; i++) out.push({ v: [ps[i], ps[(i + 1) % 4], tip], col });
  }
  // Each beast is rebuilt per frame (cheap) so it can walk or swim; s is its stride phase. Model faces +z, about 100 long.
  const BEASTS = {
    lion(s) {
      const o = [], C = red, M = '#f08a2a';
      gem(o, 0, 46, 0, 26, 22, 44, 6, C);
      for (let i = 0; i < 12; i++) { const a = i * tau / 12; spike(o, [0, 66, 36], [cos(a) * 40, 66 + sin(a) * 40, 30], 9, M); }
      gem(o, 0, 66, 44, 20, 20, 18, 6, C); gem(o, 0, 58, 62, 9, 8, 10, 4, light(C, 0.2));
      for (const [lx, lz, ph] of [[-16, 28, 0], [16, 28, PI], [-16, -28, PI], [16, -28, 0]]) gem(o, lx, 18, lz + 8 * sin(s + ph), 7, 18, 7, 4, deep(C, 0.15));
      spike(o, [0, 52, -40], [0, 76, -76], 5, C); spike(o, [0, 76, -76], [0, 70, -92], 8, M);
      return o;
    },
    dragon(s) {
      const o = [], C = blue, F = '#9ad0ff';
      for (let i = 0; i < 10; i++) {
        const z = 40 - i * 26, x = 22 * sin(s + i * 0.7), y = 60 + 14 * cos(s * 0.8 + i * 0.6), r = 18 - i * 1.1;
        gem(o, x, y, z, r, r, 16, 5, i % 2 ? C : light(C, 0.08));
        spike(o, [x, y + r * 0.7, z], [x, y + r + 16, z - 10], 5, F);
      }
      const hx = 22 * sin(s - 0.7), hy = 60 + 14 * cos(s * 0.8 - 0.6);
      gem(o, hx, hy + 4, 66, 18, 14, 26, 5, C); gem(o, hx, hy - 8, 74, 12, 6, 18, 4, deep(C, 0.2));
      spike(o, [hx - 8, hy + 14, 58], [hx - 20, hy + 40, 40], 4, '#e8f0ff'); spike(o, [hx + 8, hy + 14, 58], [hx + 20, hy + 40, 40], 4, '#e8f0ff');
      return o;
    },
    turtle(s) {
      const o = [], C = pink, S = '#ffd0e4';
      gem(o, 0, 30, 0, 46, 22, 52, 6, C);
      gem(o, 0, 44, 0, 30, 10, 34, 6, light(C, 0.25));
      gem(o, 0, 26, 56, 13, 11, 14, 5, S);
      for (const [fx, fz, ph] of [[-40, 30, 0], [40, 30, PI], [-36, -34, PI], [36, -34, 0]]) spike(o, [fx * 0.6, 22, fz * 0.7], [fx * 1.3, 18 + 8 * sin(s + ph), fz + 10 * sin(s + ph)], 7, S);
      spike(o, [0, 24, -50], [0, 22, -70], 5, S);
      return o;
    },
    bear(s) {
      const o = [], C = green, D = deep(green, 0.3);
      gem(o, 0, 50, 0, 34, 32, 40, 6, C);
      gem(o, 0, 78, 34, 22, 21, 20, 6, C); gem(o, 0, 72, 52, 10, 9, 10, 4, light(C, 0.25));
      for (const sd of [-1, 1]) gem(o, sd * 15, 98, 30, 7, 7, 4, 4, D);
      for (const [lx, lz, ph] of [[-20, 24, 0], [20, 24, PI], [-20, -24, PI], [20, -24, 0]]) gem(o, lx, 18, lz + 7 * sin(s + ph), 11, 20, 11, 5, D);
      return o;
    },
    monkey(s) {
      const o = [], C = yellow, D = deep(yellow, 0.3), F = '#ffe8b0';
      gem(o, 0, 54, 0, 16, 24, 14, 5, C);
      gem(o, 0, 88, 4, 15, 15, 14, 5, C); gem(o, 0, 86, 16, 9, 8, 5, 4, F);
      for (const sd of [-1, 1]) { gem(o, sd * 16, 92, 2, 5, 6, 3, 4, F); spike(o, [sd * 14, 70, 0], [sd * 40, 40 + 16 * sin(s + sd), 14], 5, D); spike(o, [sd * 8, 34, 0], [sd * 18, 4, 8 * sin(s + sd)], 6, D); }
      spike(o, [0, 40, -12], [0, 70, -46], 4, D); spike(o, [0, 70, -46], [12, 90, -40], 4, D);
      return o;
    },
  };
  const BEAST_ORDER = ['lion', 'dragon', 'turtle', 'bear', 'monkey'];  // fire, water, sky, wood, earth
  const BEAST_COL = [red, blue, pink, green, yellow];
  const LIGHT = (() => { const l = [-0.45, 0.8, -0.35], m = hypot(...l); return l.map(v => v / m); })();
  // Put a beast into the paint list. pos is its world position (feet), yaw its heading, k its scale; fold 0 is the flat
  // disc it starts as (face up toward the camera, spinning), 1 the folded beast.
  function paper(c, P, name, pos, yaw, k, fold, s, items, o = {}) {
    const tris = BEASTS[name](s), N = tris.length, cy = cos(yaw), sy = sin(yaw), spin = o.spin || 0;
    const R = 60 * k, centre = [pos[0], pos[1] + 70 * k, pos[2]];
    const toW = v => [pos[0] + (v[0] * cy + v[2] * sy) * k, pos[1] + v[1] * k, pos[2] + (-v[0] * sy + v[2] * cy) * k];
    const toCam = [P.pos[0] - centre[0], P.pos[1] - centre[1], P.pos[2] - centre[2]], cm = hypot(...toCam) || 1;
    const fwd = toCam.map(v => v / cm), ax = abs(fwd[1]) > 0.95 ? [1, 0, 0] : [fwd[2], 0, -fwd[0]], am = hypot(...ax) || 1, ex = ax.map(v => v / am);
    const ey = [fwd[1] * ex[2] - fwd[2] * ex[1], fwd[2] * ex[0] - fwd[0] * ex[2], fwd[0] * ex[1] - fwd[1] * ex[0]];
    tris.forEach((tr, i) => {
      let vs = tr.v.map(toW);
      if (fold < 1) {
        const u = ease(clamp(fold * 1.7 - (i / N) * 0.7, 0, 1));
        if (u < 1) {
          const rr = R * sqrt((i + 0.5) / N), th = i * 2.399 + spin, fc = [cos(th) * rr, sin(th) * rr];
          const cen = [(vs[0][0] + vs[1][0] + vs[2][0]) / 3, (vs[0][1] + vs[1][1] + vs[2][1]) / 3, (vs[0][2] + vs[1][2] + vs[2][2]) / 3];
          vs = vs.map((v, q) => {
            const off = [(v[0] - cen[0]) * 0.35, (v[1] - cen[1]) * 0.35, (v[2] - cen[2]) * 0.35];
            const a2 = q * tau / 3 + th, lx = fc[0] + cos(a2) * R * 0.16 + (off[0] * ex[0] + off[2] * ex[2]) * 0.2, ly = fc[1] + sin(a2) * R * 0.16;
            const flat = [centre[0] + ex[0] * lx + ey[0] * ly, centre[1] + ex[1] * lx + ey[1] * ly, centre[2] + ex[2] * lx + ey[2] * ly];
            return mix3(flat, v, u);
          });
        }
      }
      const q = vs.map(P.proj);
      if (!q[0] || !q[1] || !q[2]) return;
      const e1 = [vs[1][0] - vs[0][0], vs[1][1] - vs[0][1], vs[1][2] - vs[0][2]], e2 = [vs[2][0] - vs[0][0], vs[2][1] - vs[0][1], vs[2][2] - vs[0][2]];
      const nn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], nm = hypot(...nn) || 1;
      const dl = (nn[0] * LIGHT[0] + nn[1] * LIGHT[1] + nn[2] * LIGHT[2]) / nm;
      const cen = [(vs[0][0] + vs[1][0] + vs[2][0]) / 3, (vs[0][1] + vs[1][1] + vs[2][1]) / 3, (vs[0][2] + vs[1][2] + vs[2][2]) / 3];
      const lit = clamp(0.5 + 0.5 * abs(dl), 0, 1) * (o.lit ?? 1) + (o.warm || 0) * 0.15;
      const colr = tint(deep(tr.col, 0.62), light(tr.col, 0.45), clamp(lit, 0, 1));
      items.push({ d: depthKey(P, cen) + (o.bias || 0), draw: () => {
        poly(c, [[q[0][0], q[0][1]], [q[1][0], q[1][1]], [q[2][0], q[2][1]]], colr, rgba(light(tr.col, 0.7), 0.5), max(0.5, sc(P, q[0], 0.9 * k)));
      } });
    });
  }

  // ---- The crest piece: the robot's part 30 cropped to the gold V with its red diamond. ----
  function crestPiece({ vector }) {
    const g = vector(root.SentaiRobot.render([30], { cradle: false }), -44, -23, 88, 46);
    const svg = g.firstElementChild;
    if (svg) { svg.setAttribute('viewBox', '156 126 88 46'); svg.setAttribute('overflow', 'hidden'); }
    return g;
  }
  function crestGlow(c, x, y, z, a = 1, hot = 0) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; c.globalCompositeOperation = 'lighter';
    glow(c, x, y, 130 * z, gold, 0.45 + 0.35 * hot); glow(c, x, y + 4 * z, 50 * z, '#ff6a50', 0.4 + 0.4 * hot);
    c.restore();
  }

  // A figure standing in the world with its feet at [x, y, z], h units tall, as a paint item on plane c.
  function figAt(c, P, items, x, z, h, pose, o = {}, y = 0) {
    const q = P.proj([x, y, z]);
    if (!q) return null;
    const H = sc(P, q, h);
    if (H < 2.5) return null;
    items.push({ d: depthKey(P, [x, y + h / 2, z]) - 2, draw: () => figure(c, q[0], q[1], H, pose, o) });
    return [q[0], q[1], H];
  }
  // The old town wall along x = WALLX, its stone face to the east, tiles along the top. crack: [z, open 0-1].
  function townWall(c, P, items, t, crackAt) {
    for (let s = -6; s < 6; s++) {
      const z0 = s * 400, z1 = z0 + 400;
      items.push({ d: depthKey(P, [WALLX, 75, z0 + 200]), draw: () => {
        face(c, P, [[WALLX, 0, z0], [WALLX, 0, z1], [WALLX, 150, z1], [WALLX, 150, z0]], q => vfade(c, q, '#140e0e', '#3a2e2a', '#6a5040'));
        c.beginPath();
        for (let r = 1; r < 6; r++) {
          const y = r * 25, a = P.proj([WALLX + 0.5, y, z0]), b2 = P.proj([WALLX + 0.5, y, z1]);
          if (a && b2) { c.moveTo(a[0], a[1]); c.lineTo(b2[0], b2[1]); }
          for (let j = 0; j < 9; j++) {
            const z = z0 + (j + (r % 2) * 0.5) * 45, p = P.proj([WALLX + 0.5, y, z]), q = P.proj([WALLX + 0.5, y - 25, z]);
            if (p && q && z < z1) { c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); }
          }
        }
        c.strokeStyle = rgba('#0a0606', 0.7); c.lineWidth = 1.5; c.stroke();
        face(c, P, [[WALLX - 24, 150, z0], [WALLX - 24, 150, z1], [WALLX + 34, 176, z1], [WALLX + 34, 176, z0]], q => vfade(c, q, '#0c0a0e', '#262430', '#4a4450'));
        seg(c, P, [WALLX + 34, 176, z0], [WALLX + 34, 176, z1], rgba('#ffb070', 0.35), 2);
      } });
    }
    if (crackAt && crackAt[1] > 0) {
      const [cz, u] = crackAt;
      items.push({ d: depthKey(P, [WALLX, 60, cz]) - 5, draw: () => {
        const pts = [];
        for (let i = 0; i <= 9; i++) { const y = i * 12, w = (noise(i + 77) - 0.5) * 30 * u; const q = P.proj([WALLX + 1, y, cz + w]); if (q) pts.push([q[0], q[1]]); }
        if (pts.length < 2) return;
        const back = pts.map(p => [p[0] + 14 * u * (P.f / max(50, P.view([WALLX, 0, cz])[2])), p[1]]);
        poly(c, [...pts, ...back.reverse()], fade(c, pts[0][0], 0, pts[0][0] + 20, 0, '#2a0204', '#a8101c', '#2a0204'));
        c.save(); c.globalCompositeOperation = 'lighter';
        line(c, pts, rgba(sanzu, 0.9), 5); line(c, pts, rgba('#ffc0a0', 0.8), 1.5);
        const m = pts[3]; glow(c, m[0], m[1], 180 * u, sanzu, 0.6);
        c.restore();
      } });
    }
  }
  // Everything in the camp, painted far to near onto plane b: field, river, banners, braziers, curtains and extras.
  function camp(b, P, X, Y, t, st, extra) {
    sky(b, X, Y, P, t, st);
    field(b, P, X, Y, st);
    river(b, P, t, st);
    if (st.under) st.under(b, P);
    const items = extra || [], wind = st.wind ?? 1, cull = X / P.f + 0.3;
    for (const bn of CAMP) {
      const v = P.view([bn.x, 100, bn.z]);
      if (v[2] < 15 || v[2] > 7000 || abs(v[0]) > v[2] * cull + 150) continue;
      items.push({ d: depthKey(P, [bn.x, 100, bn.z]), draw: () => banner(b, P, bn, t, wind, { rim: st.rim }) });
    }
    for (const f of FIRES) { const v = P.view([f[0], 40, f[1]]); if (v[2] > 10 && abs(v[0]) < v[2] * cull + 200) items.push({ d: depthKey(P, [f[0], 40, f[1]]), draw: () => brazier(b, P, f[0], f[1], t, f[0] + f[1]) }); }
    if (st.enclosure !== false) for (const [a, bb] of ENCLOSURE) curtain(b, P, a, bb, t, items, { wind });
    if (st.wall) townWall(b, P, items, t, st.wall);
    paint(items);
  }

  // ======================================================================================================================
  // ---- Act 1: The Gathering (52 s). A ball rolls into a crack in the old town wall and grey foot soldiers spill out;
  // the old retainer looses four arrows marked "gather" that arc over the camp to four lives; in the curtained
  // enclosure the lord offers the four a way out and they step forward instead; stagehands snap up a curtain with the
  // crest and the change is written in gold light, each character flipping onto its mask and lighting a mark; five
  // banners unfurl beside a bare sixth pole; the junk ship rises from the red river with its crew; a monster crawls out of
  // the camp floor and screams feed the river; it throws a car and the lord cuts it in two, then the monster; in its
  // second life it swells giant over the banners.
  const ROW = j => [(j - 2) * 92, 140];                    // where the five stand in the enclosure (wood to earth, left to right)
  const LORD = [0, 140], FOUR = [[-170, 40], [-66, 10], [66, 10], [170, 40]], FOUR_COL = [green, blue, pink, yellow];
  const FOUR_FROM = [[-620, 60], [-560, -120], [560, -120], [620, 60]];
  const SH1 = wide => {
    const d = wide ? 175 : 260;
    return [
      [0, 8, [-1196, 40, -1120], [-1214, 34, -1020], [-1345, 52, -800], [-1345, 44, -810], 0, -0.03],
      [8, 9.8, [80, 70, -270], [60, 66, -250], [0, 60, -130], [0, 62, -130]],
      [10.2, 15, [0, 560, -1700], [-160, 820, -1400], [0, 0, 400], [0, 0, 700], 0.02, -0.02],
      [15, 21.5, [0, 54, -210], [0, 50, -150], [0, 50, 140], [0, 52, 140]],
      [21.5, 25.5, [0, 52, -150], [0, 52, -145], [0, 52, 140], [0, 52, 140]],
      [25.5, 31.5, [0, 62, 110 - d], [0, 60, 140 - d], [0, 56, 140], [0, 56, 140]],
      [31.5, 35.5, [0, 60, 140 - d], [0, 82, 100 - d], [0, 56, 140], [0, 92, 180]],
      [35.5, 41.5, [-260, 110, 2520], [-60, 90, 2680], [200, 200, 3250], [200, 180, 3250], 0, 0.02],
      [41.5, 45.5, [560, 90, 1240], [600, 120, 1170], [700, 110, 1560], [700, 100, 1560]],
      [45.5, 48.5, [600, 110, 1180], [610, 100, 1200], [700, 100, 1560], [700, 100, 1560]],
      [48.5, 52, [610, 90, 1200], [420, 50, 640], [700, 140, 1560], [700, 820, 1700], 0, -0.04],
    ];
  };
  async function charge({ rotor }) {
    const { X, Y, k, place, vector, shoot } = theatre(), rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('shinkenger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, KZ = wide ? 0.4 : 0.36, home = [-X + (wide ? 130 : 96), -Y + (wide ? 110 : 96)];
    const markT = j => 29.3 + order[j] * 0.4, shots1 = SH1(wide), spread = wide ? 1 : 0.7;
    await shoot(52000, safe('act 1', (b, c, t) => {
      const enter = rise(t, 0, 2.6), kz = lerp(rect.width / 240 / k, KZ, enter);
      const kp = mix(start, [home[0], home[1] + 5 * sin(t * 1.2)], enter);
      const quake = 7 * gate(t, 42.2, 42.4, 43.6, 44.2) + 10 * gate(t, 48.6, 48.8, 50.4, 51.4) + 6 * gate(t, 46.6, 46.7, 46.9, 47.4);
      const P = shotAt(shots1, t, quake), roll = P.roll;
      const st = { dusk: lerp(1, 0.55, rise(t, 0, 35)) - 0.35 * rise(t, 35.5, 41), red: 0.4 * rise(t, 35.5, 39) + 0.5 * rise(t, 42, 50), rise: 0.25 + 0.4 * rise(t, 36, 40) + 0.35 * rise(t, 42.5, 49), wind: 1 + 0.8 * gate(t, 48.5, 49.5, 52, 53) };
      const items = [];
      bank([b, c], roll);

      // Scene 1 (0-8): the ball, the crack in the wall, the grey soldiers.
      if (t < 8) {
        st.wall = [-800, rise(t, 3.4, 4.6)];
        const bt = phase(t, 0.8, 3.4), bp = [lerp(-1236, -1338, bt), 6 + 22 * abs(sin(bt * PI * 3)) * (1 - bt), lerp(-1030, -806, bt)];
        if (t < 3.6) items.push({ d: depthKey(P, bp) - 3, draw: () => { const q = P.proj(bp); if (!q) return; const r = sc(P, q, 6); disc(b, q[0], q[1], r, fade(b, q[0] - r, q[1] - r, q[0] + r, q[1] + r, white, '#e8e4dc', '#8a8680')); b.beginPath(); b.arc(q[0], q[1], r * 0.75, t * 9, t * 9 + 1.6); b.strokeStyle = '#d0342c'; b.lineWidth = max(0.5, r * 0.15); b.stroke(); } });
        for (let i = 0; i < 6; i++) {
          const te = 5 + i * 0.38;
          if (t < te) continue;
          const u = phase(t, te, te + 3.2), x = WALLX + 12 + u * (110 + 30 * noise(i + 3)), z = -800 + (noise(i + 9) - 0.5) * 30 - u * (60 + 30 * i) * (0.4 + 0.6 * noise(i + 4));
          figAt(b, P, items, x, z, 60, blend(POSE.hunch, POSE.run, 0.4 + 0.3 * sin(t * 8 + i)), { kind: 'nanashi', a: rise(t, te, te + 0.4), rim: sanzu, sword: 'low' });
        }
      }
      // Scene 2 (8-15): the old retainer's bow, then the four arrows over the camp.
      const shots = [9.8, 10.3, 10.6, 10.9];
      if (t >= 8 && t < 15) {
        if (t < 10.2) figAt(b, P, items, 0, -130, 62, 'bowdraw', { kind: 'elder', bowArc: rise(t, 8.2, 9.6) * (t < 9.8 ? 1 : 0), arrow: t < 9.8, rim: '#ffb070', t });
        else {
          shots.forEach((t0, i) => {
            const u = phase(t, t0 + 0.2, t0 + 3.4);
            if (u <= 0 || u >= 1) return;
            const H = HOMES[i], A = [0, 90, -130], K = [H[0] * 0.5, 1100, H[1] * 0.5 - 65], at = v => { const w = ease(v) * 0.15 + v * 0.85; return [lerp(lerp(A[0], K[0], w), lerp(K[0], H[0], w), w), lerp(lerp(A[1], K[1], w), lerp(K[1], 0, w), w), lerp(lerp(A[2], K[2], w), lerp(K[2], H[1], w), w)]; };
            const pts = []; for (let q = 0; q <= 14; q++) { const s3 = P.proj(at(max(0, u - q * 0.02))); if (s3) pts.push([s3[0], s3[1]]); }
            if (pts.length < 2) return;
            c.save(); c.globalCompositeOperation = 'lighter';
            for (let q = 1; q < pts.length; q++) line(c, [pts[q - 1], pts[q]], rgba(gold, 0.8 * (1 - q / pts.length)), 5 * (1 - q / pts.length) + 1);
            c.restore();
            line(c, [pts[0], pts[1]], '#e8d8b0', 2.5);
            writeLight(c, '集', pts[0][0], pts[0][1] - 24, wide ? 34 : 30, 1, gold, 1);
          });
        }
        HOMES.forEach((h, i) => {
          const land = gate(t, shots[i] + 3.6, shots[i] + 3.8, 14.6, 15.4);
          if (land <= 0) return;
          const q = P.proj([h[0], 0, h[1]]), q2 = P.proj([h[0], 600, h[1]]);
          if (!q || !q2) return;
          c.save(); c.globalCompositeOperation = 'lighter';
          poly(c, [[q[0] - 6, q[1]], [q[0] + 6, q[1]], [q2[0] + 2, q2[1]], [q2[0] - 2, q2[1]]], fade(c, 0, q[1], 0, q2[1], rgba(FOUR_COL[i], 0.9 * land), rgba(gold, 0.5 * land), rgba(gold, 0)));
          glow(c, q[0], q[1], 90, FOUR_COL[i], land); c.restore();
          ringOn(b, P, h[0], h[1], 60 + 400 * phase(t, shots[i] + 3.6, shots[i] + 5), rgba(gold, 0.8 * (1 - phase(t, shots[i] + 3.6, shots[i] + 5))), 3);
        });
      }
      // Scene 3 (15-21.5): one last chance; the four arrive, the lord points them back out, and they step in.
      if (t >= 15 && t < 25.5) {
        const pointing = gate(t, 18.2, 18.9, 20.2, 21);
        figAt(b, P, items, LORD[0], LORD[1], 62, blend(POSE.stand, POSE.point, pointing), { kind: 'plain', dress: '#3a0e12', sash: crimson, rim: '#ffb070', turn: 1 });
        FOUR.forEach(([fx, fz], i) => {
          const u = rise(t, 15.4 + i * 0.25, 17.6 + i * 0.2), step = rise(t, 20, 20.8) * 34, x = lerp(FOUR_FROM[i][0], fx * spread, u), z = lerp(FOUR_FROM[i][1], fz, u) + step;
          const running = u > 0 && u < 1, pose = running ? blend(POSE.run, POSE.stand, 0.3 + 0.3 * sin(t * 10 + i)) : POSE.stand;
          figAt(b, P, items, x, z, 60, pose, { kind: 'plain', back: !running, dress: deep(FOUR_COL[i], 0.55), sash: FOUR_COL[i], rim: light(FOUR_COL[i], 0.4), turn: running ? (fx < 0 ? 0.55 : -0.55) : 1 });
        });
      }
      // Scenes 5 and 6 (25.5-35.5): the five in a row, the characters flip onto their masks; the banners unfurl.
      const suits = t >= 28.2 && t < 35.5;
      const heads = [];
      if (suits) {
        for (let j = 0; j < 5; j++) {
          const [x, z] = ROW(j), on = t > markT(j) + 0.4;
          const pose = t < 31.5 ? POSE.stand : blend(POSE.stand, POSE.guard, rise(t, 31.6 + order[j] * 0.15, 32.4 + order[j] * 0.15));
          const r = figAt(b, P, items, x, z, 62, pose, { kind: 'suit', col: team[j], ch: on ? kanji[j] : null, rim: light(team[j], 0.6), glint: t > 32 ? frac((t - 32 + j * 0.2) * 0.6) : 0 });
          heads.push(r ? [r[0], r[1] - r[2] * 0.91, r[2]] : null);
        }
        if (t > 31) {
          for (let j = 0; j <= 5; j++) {
            const bn = { x: (j - 2) * 92 + 30, z: 250, h: 250, w: 58, seed: j * 7, col: j < 5 ? team[j] : cloth, ink: gold };
            const un = j < 5 ? rise(t, 31.8 + order[j] * 0.35, 32.9 + order[j] * 0.35) : 0;
            items.push({ d: depthKey(P, [bn.x, 120, bn.z]), draw: () => banner(b, P, bn, t, 0.8, { unfurl: un, ch: j < 5 ? kanji[j] : null, ang: 0.15 }) });
          }
        }
      }
      // Scene 7 (35.5-41.5): the junk ship rises out of the red river.
      if (t >= 35.5 && t < 41.5) {
        const up = rise(t, 36, 38.8), wl = P.proj([200, 0, 3250]), shp = P.proj([200, lerp(-300, 0, up), 3250]);
        st.under = (bb, PP) => {
          for (let i = 0; i < 4; i++) { const u = frac(t * 0.3 + i / 4); ringOn(bb, PP, 200, 3250, 200 + u * 900, rgba('#ff6a4a', 0.5 * (1 - u) * up), 3, 1, 60); }
          if (wl && shp) {
            bb.save(); bb.beginPath(); bb.rect(-X * 2, -Y * 2, X * 4, wl[1] + Y * 2 + 2); bb.clip();
            junk(bb, shp[0], shp[1], sc(PP, shp, 1), t, { stream: gate(t, 36, 36.5, 39.6, 41), drink: t > 39.4 });
            bb.restore();
            bb.save(); bb.globalCompositeOperation = 'lighter'; glow(bb, wl[0], wl[1], sc(PP, wl, 900), sanzu, 0.35 + 0.3 * up); bb.restore();
          }
        };
      }
      // Scenes 8 to 10 (41.5-52): the monster, the screams, the car, the cut, the second life.
      const MZ = [700, 1560];
      if (t >= 41.5) {
        const open = rise(t, 41.8, 42.6), seep = rise(t, 43.4, 47.5);
        const cracks = [[MZ[0] - 60, MZ[1], 240, 0.3, 1], [MZ[0] + 40, MZ[1] + 60, 520, 1.5, 7], [MZ[0] - 100, MZ[1] + 80, 640, 1.9, 13], [MZ[0] + 100, MZ[1] - 20, 380, 0.9, 19]];
        const prevUnder = st.under;
        st.under = (bb, PP) => { prevUnder?.(bb, PP); cracks.forEach(([x, z, l, a, s], i) => crack(bb, PP, x, z, l, a, s, i ? rise(t, 43 + i * 0.4, 44.4 + i * 0.4) : open, i ? seep * 0.6 : seep * 0.4, t)); };
        const up = rise(t, 42.3, 44), beaten = rise(t, 47.6, 48.3), giant = rise(t, 48.6, 51.2), H = lerp(110, 900, giant);
        const reach = t > 45.5 && t < 46.4 ? rise(t, 45.5, 46) : 0, raise = gate(t, 45.4, 45.9, 46.1, 46.3);
        items.push({ d: depthKey(P, [MZ[0], 40, MZ[1]]) - 4, draw: () => {
          const q = P.proj([MZ[0], 0, MZ[1]]);
          if (!q) return;
          const hh = sc(P, q, H) * (1 - 0.35 * beaten * (1 - giant));
          b.save();
          if (up < 1) { b.beginPath(); b.rect(-X * 2, -Y * 2, X * 4, q[1] + Y * 2); b.clip(); }
          ayakashi(b, q[0], q[1] + (1 - up) * hh * 2.1, hh / 1.9, t, { hot: 0.4 + 0.6 * st.rise, reach, raise, lean: 0.25 * beaten * (1 - giant), a: 1 - 0.6 * gate(t, 47.7, 47.9, 48.4, 48.7) });
          b.restore();
        } });
        // Screams: pale wisps drawn out of the camp into its lantern belly, then pulses along the cracks to the river.
        const scream = gate(t, 43.4, 44, 46, 46.6) + gate(t, 49.5, 50, 52, 53);
        if (scream > 0) {
          const bq = P.proj([MZ[0], H * 1.15, MZ[1]]);
          if (bq) {
            c.save(); c.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 26; i++) {
              const u = frac(noise(i + 40) + t * 0.45), src = P.proj([MZ[0] + (noise(i + 41) - 0.5) * 1600, 30 + 80 * noise(i + 42), MZ[1] - 300 - 900 * noise(i + 43)]);
              if (!src) continue;
              const pts = []; for (let q = 0; q < 6; q++) { const v = clamp(u - q * 0.03, 0, 1); pts.push(curve([src[0], src[1]], [lerp(src[0], bq[0], 0.5), min(src[1], bq[1]) - 120], [bq[0], bq[1]], v)); }
              line(c, pts, rgba('#e8ecff', 0.5 * scream * sin(u * PI)), 2.5);
            }
            glow(c, bq[0], bq[1], sc(P, bq, 120), sanzu, 0.5 * scream);
            c.restore();
          }
        }
        // The car: lifted, thrown at the camera, cut in two by the lord's blade; then the cut through the monster.
        const thrown = phase(t, 46.2, 47.4);
        if (t > 45.4 && t < 47.4) {
          const lift = P.proj([MZ[0] + 80, 110 * 2.1, MZ[1] - 20]);
          if (lift) {
            let cx = lift[0], cy = lift[1], cs = sc(P, lift, 0.7), ang = 0.2 * sin(t * 3);
            if (thrown > 0) { cx = lerp(lift[0], -X * 0.05, ease(thrown)); cy = lerp(lift[1], -Y * 0.15, thrown) - 160 * sin(thrown * PI); cs = lerp(cs, 2.8, pow(thrown, 1.6)); ang = thrown * 2.4; }
            const cutU = phase(t, 46.7, 47.4);
            if (cutU <= 0) car(c, cx, cy, cs, ang, 0);
            else for (const sd of [-1, 1]) car(c, cx + sd * cutU * X * 0.9, cy + cutU * 120 - 60 * sin(cutU * PI), cs * (1 + cutU * 0.4), ang + sd * cutU * 1.2, sd, 1 - cutU);
          }
        }
        const lordIn = gate(t, 46.3, 46.6, 47.9, 48.5);
        if (lordIn > 0) {
          const lx = lerp(X * 1.1, X * 0.42, rise(t, 46.3, 46.6)) + 40 * rise(t, 47.5, 47.9), pose = t < 46.65 ? 'high' : t < 47.5 ? 'cut' : blend(POSE.cut, POSE.high, rise(t, 47.5, 47.6));
          figure(c, lx, Y * 0.98, wide ? 620 : 560, pose, { kind: 'suit', col: red, ch: '火', rim: gold, a: lordIn, shadow: 0, swing: t > 47.6 ? -0.6 * rise(t, 47.6, 47.75) : 0 });
        }
        const slash = (t0, a0, a1, r) => { const u = phase(t, t0, t0 + 0.3); if (u <= 0 || u >= 1) return; c.save(); c.globalCompositeOperation = 'lighter'; c.beginPath(); c.arc(0, 0, r, lerp(a0, a1, max(0, u - 0.4)), lerp(a0, a1, min(1, u * 1.6))); c.strokeStyle = rgba(gold, 1 - u); c.lineWidth = 26 * (1 - u); c.stroke(); c.lineWidth = 6; c.strokeStyle = rgba(white, 1 - u); c.stroke(); c.restore(); };
        slash(46.68, -2.4, -0.2, X * 0.5);
        const mq = P.proj([MZ[0], 60, MZ[1]]);
        if (mq) { const u = phase(t, 47.6, 47.95); if (u > 0 && u < 1) { c.save(); c.globalCompositeOperation = 'lighter'; line(c, [[mq[0] - 260 * min(1, u * 2), mq[1] - 160], [mq[0] + 260 * min(1, u * 2), mq[1] + 60]], rgba(gold, 1 - u), 18 * (1 - u) + 2); glow(c, mq[0], mq[1] - 60, 260, '#fff0c0', 1 - u); c.restore(); } }
        // The second life: red smoke bursts out of the crack and the monster swells over the banners.
        const burst = phase(t, 48.4, 50.6);
        if (burst > 0 && burst < 1) {
          const q = P.proj([MZ[0], 0, MZ[1]]);
          if (q) for (let i = 0; i < 4; i++) { const s = 1 + i * 0.7; b.save(); b.globalAlpha *= (1 - burst) * 0.8; cloud(b, q[0] + (i - 1.5) * 120 * s * burst, q[1] - 200 * burst * s, (1 + 3 * burst) * s, '#a01020', '#2a0408', '#ff7050', 0.3); b.restore(); }
        }
      }

      camp(b, P, X, Y, t, st, items);
      embers(c, P, t, 160, t < 21.5 ? 0.7 : 1);

      // Scene 4 and 5 (21.5-28.9): the stagehands' curtain, the silhouettes behind it, and the characters written on it.
      const cur = rise(t, 22.4, 23.0) * (1 - rise(t, 28.2, 28.9)), drop = rise(t, 28.2, 28.9);
      if (t >= 21.5 && t < 29) {
        const run = rise(t, 21.5, 22.4);
        const top = -Y * 0.95 + drop * Y * 2.2, bot = Y * 0.78 + drop * Y * 2.2, hgt = (bot - top) * cur;
        if (hgt > 2) {
          const L = -X * 1.05, R = X * 1.05, n = 18;
          for (let s = 0; s < n; s++) {
            const x0 = lerp(L, R, s / n), x1 = lerp(L, R, (s + 1) / n), bw = 8 * sin(t * 2.3 + s * 0.9), sh = clamp(0.8 + 0.25 * sin(t * 2.3 + s * 0.9 + 1), 0, 1);
            const g = c.createLinearGradient(0, bot, 0, bot - hgt), cl = tint(deep(cloth, 0.4), cloth, sh), band = tint('#3a0608', crimson, sh);
            g.addColorStop(0, band); g.addColorStop(0.1, band); g.addColorStop(0.101, cl); g.addColorStop(0.88, deep(cl, 0.06)); g.addColorStop(0.881, band); g.addColorStop(1, deep(band, 0.3));
            poly(c, [[x0, bot], [x1, bot], [x1 + bw * 0.3, bot - hgt], [x0 + bw * 0.3, bot - hgt]], g);
          }
          // the crest printed on the cloth, then the backlit five as shadows on it, their light growing as they change
          mon(c, 0, bot - hgt * 0.5, hgt * 0.3, rgba(crimson, 0.75), cur);
          c.save(); c.beginPath(); c.rect(L, bot - hgt, R - L, hgt); c.clip();
          for (let j = 0; j < 5; j++) {
            const sx = (j - 2) * (wide ? 250 : 170), sy = bot - hgt * 0.08, H = hgt * 0.78, light2 = rise(t, 23.2 + order[j] * 0.3, 25 + order[j] * 0.3);
            c.save(); c.globalCompositeOperation = 'lighter'; glow(c, sx, sy - H * 0.6, H * 0.9, team[j], 0.35 + 0.4 * light2); c.restore();
            figure(c, sx, sy, H, blend(POSE.stand, POSE.high, light2), { kind: 'suit', sil: tint(deep(cloth, 0.62), deep(team[j], 0.7), 0.25 * light2), shadow: 0, a: cur });
          }
          c.restore();
          // the characters of light, written across the cloth
          for (let j = 0; j < 5; j++) {
            const u = phase(t, 25.6 + order[j] * 0.55, 26.5 + order[j] * 0.55);
            if (u > 0) writeLight(c, kanji[j], (j - 2) * (wide ? 250 : 170), bot - hgt * 0.62, wide ? 150 : 110, u, team[j], cur);
          }
        }
        // the stagehands at the poles
        for (const sd of [-1, 1]) {
          const px = sd * lerp(X * 1.4, X * 0.97, run);
          figure(c, px, Y * 1.0 + drop * Y * 2, wide ? 520 : 440, t < 22.4 ? 'run' : 'hold', { kind: 'kuroko', turn: -sd, shadow: 0, a: 1 - drop });
          line(c, [[px - sd * 20, -Y * 0.98 + drop * Y * 2.2], [px - sd * 20, Y * 1.1]], '#1a100a', 9);
        }
      }
      // The characters fly off the falling cloth and flip onto each mask, lighting its mark on the key.
      for (let j = 0; j < 5; j++) {
        const t0 = markT(j) - 0.6, u = phase(t, t0, t0 + 0.6), hd = heads[j];
        if (u <= 0 || u >= 1 || !hd) continue;
        const from = [(j - 2) * (wide ? 250 : 170), -Y * 0.95 + Y * 1.73 * 0.38], to = [hd[0], hd[1]], p = mix(from, to, ease(u));
        writeLight(c, kanji[j], p[0], p[1], lerp(wide ? 150 : 110, hd[2] * 0.12, ease(u)), 1, team[j], 1, cos(u * PI * 2));
      }

      unbank([b, c]);
      // The key, its marks lighting one by one; the crest on its face glows when the characters land.
      place(key, ...kp, kz, 0, 1);
      for (let j = 0; j < 5; j++) {
        const lit = rise(t, markT(j), markT(j) + 0.3);
        if (lit > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, ...markAt(...kp, kz, j), 16 + 36 * gate(t, markT(j), markT(j) + 0.1, markT(j) + 0.4, markT(j) + 1.2), team[j], lit); c.restore(); }
      }
      const hub = hubOf(...kp, kz), hot = gate(t, 31.2, 31.6, 33, 34) + 0.6 * gate(t, 46.6, 46.7, 47, 47.8);
      if (hot > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, ...hub, 120 * kz * 2, gold, hot); c.restore(); }
      // flashes and wipes
      const flash = gate(t, 9.75, 9.85, 10.1, 10.4) + gate(t, 46.68, 46.72, 46.8, 47.0) + 0.8 * gate(t, 47.6, 47.65, 47.75, 48.0);
      if (flash > 0) box(c, -X, -Y, 2 * X, 2 * Y, rgba('#fff4e0', 0.35 * flash));
      if (t > 50.6) box(c, -X, -Y, 2 * X, 2 * Y, rgba('#0a0204', rise(t, 50.6, 52)));
    })).finished;
  }

  // ======================================================================================================================
  // ---- Act 2: Paper Beasts (42 s, no chase). The five hold up their discs; the discs fly over the camp, spin flat and
  // fold out into the lion, the dragon, the turtle, the bear and the monkey, while a sixth disc spins once in the dark
  // and stops. The beasts carry the crest north through the banners in a slow procession until the shamisen's notes come
  // rippling off the river and the five characters break them. Each beast then meets the giant from its own side: the
  // dragon from above, the lion from the front; the red river climbs through the lanes and the five plant their banners
  // to hold it; the turtle, the bear and the monkey strike; the swordsman's shadow watches from the far bank and doesn't
  // cross; the lion's last leap breaks the giant into ash. At night, in the enclosure, stagehands lace the crest into a
  // suit of armour, plate by plate, in the five colours.
  const MZ = [700, 1560], GH = 900;
  const ROW_BEAST = ['bear', 'dragon', 'lion', 'turtle', 'monkey'];
  const STATION = [[1120, 0, 1480], [700, 1150, 1560], [700, 0, 1180], [300, 0, 1480], [700, 0, 1960]];
  function beastAt(j, t) {
    const name = ROW_BEAST[j], fold = rise(t, 2.4 + order[j] * 0.3, 5.4 + order[j] * 0.3), s = t * (name === 'dragon' ? 2.2 : 5);
    const disc0 = [(j - 2) * 180, 220, 560], hold = [(j - 2) * 92, 96, 140];
    let pos = mix3(hold, disc0, rise(t, 1.4, 2.6)), yaw = 0, k = lerp(0.22, 2.2, rise(t, 1.4, 2.8));
    if (t > 5.4) {                                                       // the procession north through the banners
      const u = phase(t, 5.6, 13), lane = [480, -220, 0, -480, 240][j];
      const walk = [lane + (name === 'dragon' ? 260 * sin(t * 0.5) : 0), name === 'dragon' ? 360 + 40 * sin(t) : name === 'monkey' ? 110 * abs(sin(t * 2.3)) : 0, lerp(560, 1250, u) - (name === 'lion' ? 0 : 120)];
      pos = mix3(disc0, walk, rise(t, 5.4, 6.4)); pos[1] = name === 'dragon' ? walk[1] : lerp(disc0[1], walk[1], rise(t, 5.4, 6));
    }
    if (t > 13) {                                                        // to its station round the giant, then its strike
      pos = mix3(pos, STATION[j], rise(t, 13, 14.6));
      if (name === 'dragon') { const a = t * 0.6; pos = add3(pos, [sin(a) * 380 * rise(t, 13, 14.6), 0, cos(a) * 200 * rise(t, 13, 14.6)]); }
      const hit = (t0, t1, at) => { const go = rise(t, t0, t0 + (t1 - t0) * 0.55), back = rise(t, t0 + (t1 - t0) * 0.6, t1); pos = mix3(pos, at, go * (1 - back)); return go * (1 - back); };
      if (name === 'dragon') hit(14, 16, [700, 820, 1500]);
      if (name === 'lion') { hit(16, 18, [700, 260, 1450]); const fin = rise(t, 26.5, 27.6); pos = mix3(pos, [700, 560, 1480], fin); }
      if (name === 'turtle') { hit(22, 23.3, [560, 60, 1560]); yaw = 6 * rise(t, 22, 23.3); }
      if (name === 'bear') hit(22.6, 23.9, [860, 0, 1540]);
      if (name === 'monkey') hit(23.2, 24.5, [700, 860, 1620]);
      yaw += atan2(MZ[0] - pos[0], MZ[1] - pos[2]) * rise(t, 13, 14);
    }
    return { name, pos, yaw, k, s, fold, spin: t * 7 * (1 - fold) };
  }
  // The red flood through the lanes, from the river down to front (z); held is the gold line of planted banners.
  function flood(c, P, t, front, held) {
    if (front >= RZ[0]) return;
    const pts = [];
    for (let i = 0; i <= 40; i++) { const x = -1800 + i * 110, z = front + 30 * sin(x * 0.012 + t * 2) + 40 * noise(i + 70) * (1 - held); const q = P.proj([x, 1.5, z]); if (q) pts.push([q[0], q[1]]); }
    const far = []; for (let i = 40; i >= 0; i--) { const q = P.proj([-1800 + i * 110, 1.5, RZ[0]]); if (q) far.push([q[0], q[1]]); }
    if (pts.length > 1 && far.length > 1) {
      poly(c, [...pts, ...far], fade(c, 0, pts[0][1], 0, far[0][1], rgba('#b0101c', 0.85), rgba('#6a0610', 0.9), rgba('#a0101a', 0.85)));
      c.save(); c.globalCompositeOperation = 'lighter'; line(c, pts, rgba('#ff8060', 0.8), 3); c.restore();
    }
  }
  // The swordsman's shadow on the far bank: a hulking shape with a long blade over its shoulder, drinking.
  function shadowOnBank(c, x, y, s, t, a) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    const sil = '#040102';
    glow(c, 0, -120, 220, sanzu, 0.35);
    poly(c, [[-70, 0], [70, 0], [80, -120], [56, -190], [-56, -190], [-80, -120]], sil, rgba('#ff5a3a', 0.5), 2);
    disc(c, 0, -214, 30, sil); for (const sd of [-1, 1]) poly(c, [[sd * 14, -232], [sd * 50, -280], [sd * 24, -226]], sil);
    line(c, [[-60, -170], [140, -330]], sil, 8);
    const lift = 0.5 + 0.5 * sin(t * 0.8);
    line(c, [[50, -170], [30, -200 - 20 * lift]], sil, 16); c.beginPath(); c.ellipse(26, -212 - 22 * lift, 22, 7, 0.2, 0, tau); c.fillStyle = sil; c.fill();
    c.save(); c.globalCompositeOperation = 'lighter'; for (const sd of [-1, 1]) glow(c, sd * 11, -216, 18, '#ffcc40', 0.8); c.restore();
    c.restore();
  }
  // The armour on its stand: rows of lacquered plates laced in the five colours (lace 0-1 runs row by row), shoulder
  // guards, the skirt and the helmet with its gold horns. Returns the chest point where the crest sits.
  function armour(c, x, y, s, t, lace) {
    c.save(); c.translate(x, y); c.scale(s, s);
    line(c, [[0, 40], [0, 330]], '#3a2414', 12); line(c, [[-90, 330], [90, 330]], '#3a2414', 14);
    const plateRows = (x0, y0, w, rows, cols, base, curl = 0) => {
      for (let r = 0; r < rows; r++) {
        const yy = y0 + r * 22, u = clamp(lace * 9 - (rows - 1 - r) * 0.9 - (base || 0), 0, 1);
        poly(c, [[x0 - curl * r, yy], [x0 + w + curl * r, yy], [x0 + w + curl * r, yy + 20], [x0 - curl * r, yy + 20]], fade(c, x0, yy, x0, yy + 20, '#3a3036', '#120c10', '#020102'), rgba(gold, 0.7), 1.5);
        for (let q = 0; q < cols; q++) {
          const cx = x0 - curl * r + (q + 0.5) * (w + 2 * curl * r) / cols, col = team[floor(q * 5 / cols)];
          if (u > q / cols) { line(c, [[cx, yy - 2], [cx, yy + 22]], col, 3.4); line(c, [[cx - 1, yy - 2], [cx - 1, yy + 22]], rgba(white, 0.35), 1); }
        }
      }
    };
    plateRows(-80, -40, 160, 6, 14, 0);                                   // the body
    for (const sd of [-1, 1]) { c.save(); c.translate(sd * 120, -70); c.rotate(sd * 0.25); plateRows(-40, 0, 80, 5, 7, 2); c.restore(); }
    for (let i = 0; i < 4; i++) { c.save(); c.translate(-90 + i * 47, 96); c.rotate((i - 1.5) * 0.1); plateRows(0, 0, 42, 4, 4, 4); c.restore(); }
    // the helmet
    const hy = -130;
    c.beginPath(); c.ellipse(0, hy, 62, 52, 0, PI, tau); c.fillStyle = fade(c, -60, hy - 50, 60, hy, '#4a4048', '#16101a', '#020102'); c.fill();
    for (let i = -4; i <= 4; i++) line(c, [[i * 12, hy - 50 + abs(i) * 3], [i * 14, hy]], rgba(gold, 0.5), 1.5);
    for (const sd of [-1, 1]) poly(c, [[sd * 58, hy - 4], [sd * 92, hy - 26], [sd * 96, hy + 6], [sd * 60, hy + 12]], fade(c, 0, hy - 26, 0, hy + 12, '#3a3036', '#120c10', '#020102'), rgba(gold, 0.6), 1.5);
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 10, hy - 40); c.quadraticCurveTo(sd * 40, hy - 110, sd * 70, hy - 160); c.lineTo(sd * 62, hy - 160); c.quadraticCurveTo(sd * 30, hy - 104, sd * 2, hy - 46); c.closePath(); c.fillStyle = fade(c, 0, hy - 160, 0, hy - 40, '#fff4c0', gold, deep(gold, 0.5)); c.fill(); }
    mon(c, 0, hy - 40, 14, gold, 1);
    c.restore();
    return [x, y + s * 4];
  }

  const SH2 = [
    [0, 5.4, [0, 70, -170], [0, 120, -270], [0, 70, 140], [0, 240, 560]],
    [5.4, 13, [-230, 150, 420], [-250, 170, 920], [0, 120, 900], [200, 160, 1700], -0.05, 0.08],
    [13, 19, [700 + 1500 * sin(-0.9), 420, 1560 - 1500 * cos(-0.9)], [700 + 1500 * sin(-0.45), 440, 1560 - 1500 * cos(-0.45)], [700, 420, 1560], [700, 420, 1560]],
    [19, 22, [0, 50, 600], [0, 66, 650], [0, 50, 1400], [0, 60, 1400]],
    [22, 24.5, [700 + 1600 * sin(-0.2), 380, 1560 - 1600 * cos(-0.2)], [700 + 1600 * sin(0.15), 420, 1560 - 1600 * cos(0.15)], [700, 420, 1560], [700, 420, 1560]],
    [24.5, 26.5, [560, 120, 2500], [600, 130, 2560], [600, 160, 3700], [600, 160, 3700]],
    [26.5, 28.5, [700 + 1500 * sin(0.35), 300, 1560 - 1500 * cos(0.35)], [700 + 1300 * sin(0.5), 360, 1560 - 1300 * cos(0.5)], [700, 420, 1560], [700, 480, 1560]],
  ];
  function trail({ pieces, duration }) {
    const sc0 = theatre(), { X, Y, place, shoot } = sc0, crest = crestPiece(sc0), wide = X > 700;
    for (const p of pieces) p.style.visibility = 'hidden';
    const ash = Array.from({ length: 320 }, (_, i) => [noise(i + 1200), noise(i + 1201), noise(i + 1202), noise(i + 1203)]);
    const job = shoot(duration, safe('act 2', (b, c, ts) => {
      const t = ts * 42000 / duration;
      if (t >= 28.5) { armourScene(b, c, t); return; }
      const hitAt = [15.1, 17.1, 22.8, 23.3, 23.9, 27.6], shake = hitAt.reduce((s, h) => s + 14 * gate(t, h, h + 0.05, h + 0.15, h + 0.6), 0);
      const P = shotAt(SH2, t, shake), roll = P.roll + 0.06 * sin(t * 0.7) * gate(t, 5.4, 6.4, 12.4, 13);
      const notes = gate(t, 10.4, 11, 12.3, 12.6), broken = phase(t, 12.3, 13.2);
      const fullFlood = t < 20.4 ? lerp(RZ[0], 940, rise(t, 17, 20.4)) : 940;
      const st = { dusk: 0.12, red: 0.5 + 0.4 * gate(t, 13, 15, 27.6, 28.5), rise: 0.5 + 0.4 * rise(t, 17, 20) - 0.6 * rise(t, 27.6, 28.5), wind: 1 + 1.6 * notes + 0.6 * gate(t, 13, 14, 27.6, 28.4), rim: notes > 0 ? '#c060ff' : null };
      const items = [];
      bank([b, c], roll);
      // The ship far out on the river, the shamisen's notes rippling off it; the flood once it climbs.
      st.under = (bb, PP) => {
        const wl = PP.proj([600, 0, 3260]);
        if (wl) { bb.save(); bb.beginPath(); bb.rect(-X * 2, -Y * 2, X * 4, wl[1] + Y * 2 + 2); bb.clip(); junk(bb, wl[0], wl[1], sc(PP, wl, 1), t, { drink: true }); bb.restore(); }
        if (notes > 0) for (let i = 0; i < 6; i++) { const u = frac(t * 0.7 + i / 6); ringOn(bb, PP, 600, 3260, 200 + u * 3400, rgba('#c060ff', 0.55 * notes * (1 - u)), 4, 2, 90); }
        if (t > 16.5 && t < 28.5) flood(bb, PP, t, fullFlood, rise(t, 20.2, 20.8));
        if (t > 13) crack(bb, PP, MZ[0], MZ[1], 600, 1.6, 7, 1, 0.5 + 0.5 * rise(t, 17, 20), t);
      };
      // The five at the start, holding up their discs.
      if (t < 5.4) for (let j = 0; j < 5; j++) { const [x, z] = ROW(j); figAt(b, P, items, x, z, 62, 'high', { kind: 'suit', col: team[j], ch: kanji[j], rim: light(team[j], 0.5) }); }
      // The giant, from the start of the fight until the lion's last leap breaks it.
      const gone = rise(t, 27.6, 27.9);
      if (t > 12.5 && gone < 1) {
        const hitFlash = hitAt.slice(0, 5).reduce((s, h) => s + gate(t, h, h + 0.05, h + 0.1, h + 0.5), 0);
        items.push({ d: depthKey(P, [MZ[0], GH / 2, MZ[1]]), draw: () => {
          const q = P.proj([MZ[0], 0, MZ[1]]); if (!q) return;
          const hh = sc(P, q, GH);
          ayakashi(b, q[0], q[1], hh / 1.9, t, { hot: 0.7 + 0.3 * hitFlash, raise: 0.5 + 0.5 * sin(t * 1.4), lean: 0.08 * sin(t * 0.9) - 0.12 * hitFlash, a: 1 - gone, rim: hitFlash > 0.2 ? '#fff0c0' : sanzu });
        } });
      }
      // The five plant their banners at the flood line.
      if (t >= 19 && t < 22) for (let j = 0; j < 5; j++) {
        const x = (j - 2) * 120, plant = rise(t, 19.4 + order[j] * 0.2, 20 + order[j] * 0.2);
        figAt(b, P, items, x, 860, 62, blend(POSE.hold, POSE.kneel, plant), { kind: 'suit', col: team[j], ch: kanji[j], rim: light(team[j], 0.5) });
        const bn = { x: x + 20, z: 900, h: 260 - 40 * (1 - plant), w: 58, seed: j * 5, col: team[j], ink: gold };
        items.push({ d: depthKey(P, [bn.x, 100, bn.z]), draw: () => banner(b, P, bn, t, 1.4, { ch: kanji[j], ang: 0.2 }) });
      }
      // The paper beasts.
      const beasts = [0, 1, 2, 3, 4].map(j => beastAt(j, t));
      beasts.forEach((be, j) => {
        if (t >= 19 && t < 22 && be.name !== 'dragon') return;
        if (be.name === 'lion' && gone > 0 && t > 27.9) { /* the lion lands through the ash */ }
        const fire = be.name === 'lion' ? gate(t, 26.5, 27, 27.8, 28.5) : 0;
        paper(b, P, be.name, be.pos, be.yaw, be.k, be.fold, be.s, items, { spin: be.spin, lit: 1 - 0.35 * notes * (1 - broken), warm: fire * 3 });
        if (be.fold < 1 || fire > 0) {
          const q = P.proj(add3(be.pos, [0, 70 * be.k, 0]));
          if (q) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, q[0], q[1], sc(P, q, 140 * be.k), fire > 0 ? '#ff7a30' : team[j], 0.5 * (1 - be.fold) + 0.9 * fire); c.restore(); }
        }
      });
      // The sixth disc: a colourless one, far to the side, spins once in the dark and stops.
      const six = gate(t, 5.4, 5.8, 6.8, 7.6);
      if (six > 0) {
        const q = P.proj([3 * 180 + 60, 230, 600]);
        if (q) {
          const r = sc(P, q, 46), sp = 2.6 * tau * ease(phase(t, 5.6, 6.8));
          c.save(); c.globalAlpha *= six; c.globalCompositeOperation = 'lighter';
          glow(c, q[0], q[1], r * 3, '#e8e8f0', 0.5);
          c.beginPath(); c.ellipse(q[0], q[1], r * abs(cos(sp)) + 1, r, 0, 0, tau); c.strokeStyle = rgba('#f0f0f4', 0.9); c.lineWidth = 3; c.stroke();
          c.restore();
        }
      }

      camp(b, P, X, Y, t, st, items);
      embers(c, P, t, 200, 1, t > 13 ? '#ff7a50' : ember);
      // Gold light between the planted banners holds the flood.
      const wall = rise(t, 20.3, 20.8) * (1 - rise(t, 27.8, 28.5));
      if (wall > 0 && t > 19 && t < 28.5) {
        const a = P.proj([-280, 0, 920]), bq = P.proj([280, 0, 920]), a2 = P.proj([-280, 150, 920]), b2 = P.proj([280, 150, 920]);
        if (a && bq && a2 && b2) { c.save(); c.globalCompositeOperation = 'lighter'; poly(c, [[a[0], a[1]], [bq[0], bq[1]], [b2[0], b2[1]], [a2[0], a2[1]]], fade(c, 0, a[1], 0, a2[1], rgba(gold, 0.5 * wall), rgba(gold, 0.15 * wall), rgba(gold, 0))); line(c, [[a[0], a[1]], [bq[0], bq[1]]], rgba('#fff0c0', wall), 3); c.restore(); }
      }
      // Hit sparks where a beast meets the giant.
      hitAt.slice(0, 5).forEach((h, i) => {
        const u = phase(t, h, h + 0.8); if (u <= 0 || u >= 1) return;
        const at = [[700, 820, 1500], [700, 300, 1460], [580, 120, 1560], [840, 160, 1540], [700, 820, 1620]][i], q = P.proj(at);
        if (!q) return;
        c.save(); c.globalCompositeOperation = 'lighter';
        glow(c, q[0], q[1], 260 * (1 - u), BEAST_COL[[1, 0, 2, 3, 4][i]], 1 - u); ring(c, q[0], q[1], 40 + 300 * u, rgba(white, 1 - u), 6 * (1 - u));
        for (let k2 = 0; k2 < 30; k2++) { const an = noise(k2 + i * 40) * tau, rr = (60 + 260 * noise(k2 + i * 40 + 1)) * u; disc(c, ...polar(q[0], q[1], an, rr), 3 * (1 - u), rgba(k2 % 2 ? gold : white, 1 - u)); }
        c.restore();
      });
      // The shamisen's notes broken by the five characters, in a ring round the crest.
      const cq = P.proj(add3(beasts[2].pos, [0, 120, 0]));
      if (broken > 0 && broken < 1 && cq) {
        c.save(); c.globalCompositeOperation = 'lighter';
        for (let j = 0; j < 5; j++) { const p = polar(cq[0], cq[1], -PI / 2 + j * tau / 5 + broken, 120 + 260 * broken); writeLight(c, kanji[j], p[0], p[1], wide ? 80 : 64, 1, team[j], 1 - broken); }
        ring(c, cq[0], cq[1], 80 + 900 * broken, rgba(gold, 1 - broken), 10 * (1 - broken));
        c.restore();
      }
      // The swordsman's shadow on the far bank.
      const bankA = gate(t, 24.5, 25, 26, 26.5);
      if (bankA > 0) { const q = P.proj([600, 40, 3760]); if (q) shadowOnBank(b, q[0], q[1], sc(P, q, 1.2), t, bankA); }
      // The giant breaks into ash.
      const burst = phase(t, 27.6, 28.5);
      if (burst > 0) {
        const q = P.proj([MZ[0], GH * 0.55, MZ[1]]);
        if (q) {
          const R = sc(P, q, 900);
          c.save(); c.globalCompositeOperation = 'lighter'; glow(c, q[0], q[1], R * (0.5 + burst), '#ff6a30', 1 - burst);
          for (const [u0, v0, w0, z0] of ash) { const an = u0 * tau, rr = R * (0.1 + 0.9 * v0) * ease(burst); disc(c, q[0] + cos(an) * rr, q[1] + sin(an) * rr * 0.8 + burst * 120 * z0, 1.5 + 3 * w0 * (1 - burst), rgba(z0 > 0.5 ? ember : '#ff4a2a', 1 - burst)); }
          c.restore();
        }
      }
      unbank([b, c]);
      // The crest: rises off the lord's blade with the discs, then rides on the lion's back.
      const lion = beasts[2];
      const back = P.proj(add3(lion.pos, [0, 74 * lion.k + (t < 5.4 ? 50 : 0), -6 * lion.k]));
      if (back) {
        const sp = rot([back[0], back[1]], roll), z = clamp(sc(P, back, 62) / 88, 0.25, 3.2);
        crestGlow(c, sp[0], sp[1], z, 1, gate(t, 26.5, 27, 27.8, 28.5) + 0.5 * broken * (1 - broken) * 4);
        place(crest, sp[0], sp[1], z, roll + 0.06 * sin(t * 2), 1);
      } else place(crest, 0, 0, 1, 0, 0);
      const flash = hitAt.reduce((s, h) => s + 0.35 * gate(t, h, h + 0.04, h + 0.08, h + 0.3), 0) + 0.45 * gate(t, 27.6, 27.7, 27.8, 28.3);
      if (flash > 0) box(c, -X, -Y, 2 * X, 2 * Y, rgba('#fff0d8', min(0.6, flash)));
      if (t < 1.2) box(c, -X, -Y, 2 * X, 2 * Y, rgba('#0a0204', 1 - rise(t, 0, 1.2)));
    }), () => { for (const p of pieces) p.style.visibility = ''; });

    // The armour (28.5-42): in the lantern light of the enclosure, stagehands lace the crest into a suit of armour.
    function armourScene(b, c, t) {
      const u = phase(t, 28.5, 42), s = (wide ? 1.05 : 0.95) * lerp(1, 1.22, ease(u)), push = lerp(0, -40, ease(u));
      full(b, X, Y, '#060304');
      // the curtain behind, dim, with its crest
      for (let i = 0; i < 14; i++) {
        const x0 = -X * 1.1 + i * X * 2.2 / 14, x1 = x0 + X * 2.2 / 14, sh = 0.45 + 0.2 * sin(t * 1.6 + i);
        poly(b, [[x0, -Y * 0.8], [x1, -Y * 0.8], [x1, Y * 0.4], [x0, Y * 0.4]], fade(b, 0, -Y * 0.8, 0, Y * 0.4, deep(crimson, 0.6), tint('#1a1010', '#6a5a4a', sh), deep(crimson, 0.6)));
      }
      mon(b, 0, -Y * 0.25, Y * 0.32, rgba('#000000', 0.55), 1);
      poly(b, [[-X * 1.6, Y * 0.4], [X * 1.6, Y * 0.4], [X * 1.6, Y * 1.6], [-X * 1.6, Y * 1.6]], fade(b, 0, Y * 0.4, 0, Y, '#2a1a10', '#140c08', '#040202'));
      for (const sd of [-1, 1]) {                                        // lanterns
        const lx = sd * min(X * 0.78, 560), ly = -Y * 0.1, fl = 0.85 + 0.15 * sin(t * 7 + sd);
        b.save(); b.globalCompositeOperation = 'lighter'; glow(b, lx, ly, 520, '#ff9a40', 0.5 * fl); b.restore();
        poly(b, [[lx - 34, ly - 60], [lx + 34, ly - 60], [lx + 30, ly + 60], [lx - 30, ly + 60]], fade(b, lx - 34, 0, lx + 34, 0, '#ffb060', '#ffe0a0', '#c07030'));
        mon(b, lx, ly, 18, rgba(crimson, 0.8), 1);
      }
      const chest = armour(b, 0, push - 20 * s, s, t, clamp(phase(t, 30.4, 37), 0, 1));
      // two stagehands at the laces
      for (const sd of [-1, 1]) {
        const reach = 0.5 + 0.5 * sin(t * 3 + sd);
        figure(b, sd * 250 * s, Y * 0.5, 360 * s, blend(POSE.stand, POSE.point, 0.6 + 0.3 * reach), { kind: 'kuroko', turn: -sd, shadow: 0.3, rim: '#ff9a40', a: 1 - rise(t, 38.5, 39.5) });
      }
      embers(c, aim([0, 80, -600], [0, 80, 0]), t, 60, 0.5);
      // the crest comes in and is set at the chest
      const arrive = rise(t, 28.6, 30.4), set = rise(t, 37, 37.8);
      let cp = mix([X * 0.6, -Y * 0.8], [chest[0], chest[1] - 70 * s], arrive);
      cp = mix(cp, chest, set);
      const z = lerp(1.4, 1.05, set) * s;
      crestGlow(c, cp[0], cp[1], z, 1, gate(t, 37.6, 37.8, 38.2, 39.4));
      place(crest, cp[0], cp[1], z, (1 - set) * 0.15 * sin(t * 1.5), 1);
      const lock = phase(t, 37.7, 38.9);
      if (lock > 0 && lock < 1) { c.save(); c.globalCompositeOperation = 'lighter'; ring(c, chest[0], chest[1], 30 + 360 * lock, rgba(gold, 1 - lock), 10 * (1 - lock)); c.restore(); }
      if (t < 29.2) box(c, -X, -Y, 2 * X, 2 * Y, rgba('#fff0d8', 1 - rise(t, 28.5, 29.2)));
      if (t > 40.6) box(c, -X, -Y, 2 * X, 2 * Y, rgba('#fff4e0', rise(t, 40.6, 42) * 0.9));
    }
    return job.stop;
  }

  // ======================================================================================================================
  // ---- Act 3: The Great Hall (46 s). A lacquered hall at night, gold walls, crests on every beam; the robot stands on
  // the dais at its head and the bay is gone. Stagehands raise the crest curtains round it; the red river seeps up
  // through cracks in the floor; the five take their places and their characters fly into the crest, which seals onto
  // the chest like a lord's crest on armour; the red water drains back down every crack, which heals in gold; the four
  // kneel to the lord and the lord turns and bows to the robot; one clap rings through the hall and SETTLED is stamped
  // on the key; the camera rests on a sixth cushion at the end of the row that stays empty.
  const HALL = { x: 700, z0: -1900, z1: 820, h: 1150 }, DAIS = [0, 30, 470], RH = 900;
  const PILLARS = []; for (let z = -1600; z <= 500; z += 300) for (const sd of [-1, 1]) PILLARS.push([sd * 520, z]);
  const STAND = j => [(j - 2) * 150, 60], KNEEL = [[-300, -90], [-150, -90], [150, -90], [300, -90]], CUSHIONS = [...KNEEL, [450, -90]];
  const CRACKS3 = [[-120, 200, 520, 3.6, 3], [160, 220, 600, -0.5, 9], [-300, 120, 460, 2.6, 15], [320, 100, 480, 0.3, 21], [0, 160, 700, -1.6, 27]];
  function pillar(c, P, px, pz, w, h, items) {
    items.push({ d: depthKey(P, [px, h / 2, pz]), draw: () => {
      const fz = P.pos[2] < pz ? pz - w : pz + w, fx = P.pos[0] < px ? px - w : px + w;
      face(c, P, [[px - w, 0, fz], [px + w, 0, fz], [px + w, h, fz], [px - w, h, fz]], q => { const [lo, hi] = [min(...q.map(p => p[0])), max(...q.map(p => p[0]))]; return fade(c, lo, 0, hi, 0, '#2a0a08', '#120404', '#3a1410'); });
      face(c, P, [[fx, 0, pz - w], [fx, 0, pz + w], [fx, h, pz + w], [fx, h, pz - w]], q => { const [lo, hi] = [min(...q.map(p => p[0])), max(...q.map(p => p[0]))]; return fade(c, lo, 0, hi, 0, '#1a0606', '#060202', '#2a0c0a'); });
      for (const y of [0, 60]) { face(c, P, [[px - w - 3, y, fz - Math.sign(pz - P.pos[2]) * 3], [px + w + 3, y, fz - Math.sign(pz - P.pos[2]) * 3], [px + w + 3, y + 26, fz - Math.sign(pz - P.pos[2]) * 3], [px - w - 3, y + 26, fz - Math.sign(pz - P.pos[2]) * 3]], q => vfade(c, q, deep(gold, 0.5), gold, light(gold, 0.4))); }
      const lit = P.proj([px, h * 0.55, fz]); if (lit) seg(c, P, [px + w * 0.6, 90, fz], [px + w * 0.6, h, fz], rgba('#ff9a50', 0.35), max(1, sc(P, lit, 3)));
    } });
  }
  function hall(b, P, X, Y, t, st, items) {
    full(b, X, Y, '#040202');
    const { x: W, z0, z1, h: Hh } = HALL, warm = 0.7 + 0.3 * (st.light ?? 1);
    face(b, P, [[-W, Hh, z0], [W, Hh, z0], [W, Hh, z1], [-W, Hh, z1]], q => vfade(b, q, '#0a0504', '#1a0e08', '#2a160c'));
    b.beginPath();
    for (let x = -W; x <= W; x += 140) { const a = P.proj([x, Hh, z0]), q = P.proj([x, Hh, z1]); if (a && q) { b.moveTo(a[0], a[1]); b.lineTo(q[0], q[1]); } }
    for (let z = z0; z <= z1; z += 140) { const a = P.proj([-W, Hh, z]), q = P.proj([W, Hh, z]); if (a && q) { b.moveTo(a[0], a[1]); b.lineTo(q[0], q[1]); } }
    b.strokeStyle = rgba(gold, 0.18); b.lineWidth = 1.5; b.stroke();
    for (const sd of [-1, 1]) {
      face(b, P, [[sd * W, 0, z0], [sd * W, 0, z1], [sd * W, Hh, z1], [sd * W, Hh, z0]], q => vfade(b, q, tint('#2a1a08', '#6a4818', warm), tint('#6a4818', '#c8a048', warm), tint('#3a2810', '#e8c868', warm)));
      b.beginPath();
      for (let z = z0; z <= z1; z += 260) { const a = P.proj([sd * W, 0, z]), q = P.proj([sd * W, Hh, z]); if (a && q) { b.moveTo(a[0], a[1]); b.lineTo(q[0], q[1]); } }
      for (const y of [120, 760]) { const a = P.proj([sd * W, y, z0]), q = P.proj([sd * W, y, z1]); if (a && q) { b.moveTo(a[0], a[1]); b.lineTo(q[0], q[1]); } }
      b.strokeStyle = rgba('#1a0c04', 0.75); b.lineWidth = 3; b.stroke();
    }
    face(b, P, [[-W, 0, z1], [W, 0, z1], [W, Hh, z1], [-W, Hh, z1]], q => vfade(b, q, tint('#2a1a08', '#7a5418', warm), tint('#7a5418', '#d8b050', warm), tint('#4a3010', '#f0d478', warm)));
    const bm = P.proj([0, 760, z1 - 1]);
    if (bm) mon(b, bm[0], bm[1], sc(P, bm, 230), rgba('#2a0a06', 0.8), 1);
    // the floor: tatami with dark borders, and the dais
    face(b, P, [[-W, 0, z0], [W, 0, z0], [W, 0, z1], [-W, 0, z1]], q => vfade(b, q, '#2a2410', '#5a5028', '#8a7a40'));
    b.beginPath();
    for (let x = -W; x <= W; x += 180) { const a = P.proj([x, 0.5, z0]), q = P.proj([x, 0.5, 200]); if (a && q) { b.moveTo(a[0], a[1]); b.lineTo(q[0], q[1]); } }
    for (let z = z0; z <= 200; z += 90) { const a = P.proj([-W, 0.5, z]), q = P.proj([W, 0.5, z]); if (a && q) { b.moveTo(a[0], a[1]); b.lineTo(q[0], q[1]); } }
    b.strokeStyle = rgba('#140c04', 0.6); b.lineWidth = 2; b.stroke();
    face(b, P, [[-420, 30, 200], [420, 30, 200], [420, 30, z1], [-420, 30, z1]], q => vfade(b, q, '#1a0606', '#3a1410', '#5a2418'));
    face(b, P, [[-420, 0, 200], [420, 0, 200], [420, 30, 200], [-420, 30, 200]], q => vfade(b, q, deep(gold, 0.6), deep(gold, 0.3), gold));
    if (st.under) st.under(b, P);
    for (const [px, pz] of PILLARS) pillar(b, P, px, pz, 34, Hh, items);
    for (let z = -1600; z <= 500; z += 300) items.push({ d: depthKey(P, [0, 980, z]) + 50, draw: () => {
      face(b, P, [[-560, 940, z], [560, 940, z], [560, 1010, z], [-560, 1010, z]], q => vfade(b, q, '#0a0202', '#1a0606', '#3a100a'));
      const m = P.proj([0, 975, z - 1]); if (m) mon(b, m[0], m[1], sc(P, m, 28), rgba(gold, 0.85), 1);
    } });
    for (let z = -1450; z <= 350; z += 300) for (const sd of [-1, 1]) items.push({ d: depthKey(P, [sd * 360, 760, z]), draw: () => {
      const q = P.proj([sd * 360, 760 + 8 * sin(t * 1.2 + z), z]); if (!q) return; const r = sc(P, q, 26);
      b.save(); b.globalCompositeOperation = 'lighter'; glow(b, q[0], q[1], r * 9, '#ff9a40', 0.45 * (st.light ?? 1)); b.restore();
      poly(b, [[q[0] - r, q[1] - r * 1.4], [q[0] + r, q[1] - r * 1.4], [q[0] + r * 0.8, q[1] + r * 1.4], [q[0] - r * 0.8, q[1] + r * 1.4]], fade(b, q[0] - r, 0, q[0] + r, 0, '#ffb060', '#ffe4a8', '#c07030'));
    } });
    for (const [cx, cz] of CUSHIONS) items.push({ d: depthKey(P, [cx, 2, cz]) + 30, draw: () => face(b, P, [[cx - 40, 3, cz - 40], [cx + 40, 3, cz - 40], [cx + 40, 6, cz + 40], [cx - 40, 6, cz + 40]], q => vfade(b, q, '#2a0a24', '#5a1a4a', '#8a3a70'), rgba(gold, 0.6), 1.5) });
  }

  const SH3 = [
    [0, 7, [0, 300, -1750], [0, 220, -760], [0, 500, 450], [0, 520, 450]],
    [7, 13, [-560, 170, -560], [520, 210, -480], [0, 420, 400], [0, 440, 420]],
    [13, 19, [0, 240, -620], [0, 200, -520], [0, 200, 300], [0, 260, 400]],
    [19, 26, [0, 80, -300], [0, 150, -210], [0, 560, 450], [0, 600, 450]],
    [26, 31, [0, 760, -820], [0, 820, -700], [0, 0, 220], [0, 0, 240]],
    [31, 37, [0, 130, -560], [0, 150, -500], [0, 300, 450], [0, 320, 450]],
    [37, 41, [0, 150, -500], [0, 160, -560], [0, 320, 450], [0, 330, 450]],
    [41, 46, [260, 100, -360], [300, 80, -290], [450, 0, -90], [450, 0, -90]],
  ];
  async function land({ robot }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const sc0 = theatre(), { X, Y, k, place, vector, shoot } = sc0, wide = X > 700;
    const frame = vector(root.SentaiRobot.render(29), -200, -223, 400, 560), crest = crestPiece(sc0);
    const key = vector(root.SentaiKeys.renderKey('shinkenger', 'after'), -120, -106, 240, 545);
    const keyAt = [-X + (wide ? 150 : 110), -Y + (wide ? 120 : 104)], KZ = wide ? 0.42 : 0.38;
    await shoot(46000, safe('act 3', (b, c, t) => {
      const fadeOut = rise(t, 41.5, 46), show = 1 - fadeOut;
      b.globalAlpha = c.globalAlpha = show;
      const quake = 10 * gate(t, 24, 24.1, 24.4, 25.2) + 8 * gate(t, 37.6, 37.65, 37.8, 38.6);
      const P = shotAt(SH3, t, quake);
      const seepU = rise(t, 13.4, 16.5) * (1 - rise(t, 26.2, 30)), heal = rise(t, 26.2, 30);
      const st = { light: 1 - 0.45 * gate(t, 13, 15, 24, 26) };
      st.under = (bb, PP) => {
        CRACKS3.forEach(([x, z, l, a, s], i) => {
          const open = rise(t, 13.4 + i * 0.3, 15 + i * 0.3);
          if (heal < 0.05) crack(bb, PP, x, z, l, a, s, open, seepU, t);
          else {                                                         // healed in gold: the seams stay, lit
            const pts = []; for (let q = 0; q <= 10; q++) { const v = q / 10, w = (noise(s + q) - 0.5) * 40; const p = PP.proj([x + cos(a) * l * v - sin(a) * w, 1.2, z + sin(a) * l * v + cos(a) * w]); if (p) pts.push([p[0], p[1]]); }
            if (seepU > 0) crack(bb, PP, x, z, l, a, s, 1, seepU, t);
            if (pts.length > 1) { bb.save(); bb.globalCompositeOperation = 'lighter'; line(bb, pts, rgba(tint(sanzu, gold, heal), 0.9), 5); line(bb, pts, rgba('#fff4c8', heal), 1.6); const run = pts[floor(frac(t * 0.8 + i * 0.2) * (pts.length - 1))]; glow(bb, run[0], run[1], 60, gold, 0.8 * gate(t, 26.2, 27, 30, 31)); bb.restore(); }
          }
        });
      };
      const items = [];
      // Curtains round the dais, raised by the stagehands.
      const lift = j => rise(t, 7.6 + j * 0.5, 9.8 + j * 0.5);
      const sides = [[[-380, 220], [-380, 780]], [[-380, 780], [380, 780]], [[380, 780], [380, 220]]];
      sides.forEach(([a, bb], j) => curtain(b, P, a, bb, t, items, { lift: lift(j), wind: 1 + 2.5 * gate(t, 37.6, 37.8, 38.4, 40), h: 220, y0: 30 }));
      if (t > 7 && t < 13) sides.forEach(([a, bb], j) => { for (const p of [a, bb]) figAt(b, P, items, p[0] + Math.sign(p[0]) * 30, p[1] - 30, 62, 'hold', { kind: 'kuroko', a: gate(t, 7, 7.5, 11.8, 12.6) }, 30); });
      // The five: run in, stand and give their characters, then the bow.
      if (t > 14.6 && t < 31) for (let j = 0; j < 5; j++) {
        const [x, z] = STAND(j), u = rise(t, 14.6 + order[j] * 0.3, 16.8 + order[j] * 0.3), give = gate(t, 19.4 + order[j] * 0.5, 19.8 + order[j] * 0.5, 23.6, 24.4);
        const pose = u < 1 ? blend(POSE.run, POSE.stand, 0.4) : blend(POSE.guard, POSE.high, give);
        figAt(b, P, items, lerp(x * 2.4, x, u), lerp(-900, z, u), 62, pose, { kind: 'suit', col: team[j], ch: t < 19 ? kanji[j] : null, back: t > 18, rim: light(team[j], 0.5), a: rise(t, 14.6, 15.2) });
      }
      if (t >= 31) {
        const ord = [0, 1, 3, 4];
        KNEEL.forEach(([x, z], i) => { const j = ord[i]; figAt(b, P, items, x, z, 62, blend(POSE.stand, POSE.kneel, rise(t, 31.4 + i * 0.2, 32.4 + i * 0.2)), { kind: 'suit', col: team[j], back: true, rim: light(team[j], 0.4), bow: 0.35 * rise(t, 33, 34) }); });
        const turn = rise(t, 33.4, 34.4);
        figAt(b, P, items, 0, 60, 62, blend(POSE.stand, POSE.stand, 0), { kind: 'suit', col: red, ch: '火', back: turn > 0.5, turn: abs(cos(turn * PI)) * 0.9 + 0.1, rim: gold, bow: 0.55 * gate(t, 34.6, 35.4, 36.4, 37.2) });
      }
      hall(b, P, X, Y, t, st, items);
      paint(items);

      // The robot on the dais; at the end it eases into the real bay.
      const A = P.proj([DAIS[0], DAIS[1] + RH * (337 / 560), DAIS[2]]), z0 = A ? P.f * (RH / 560) / A[2] : 1;
      const z = lerp(z0, m.a / k, fadeOut), x = lerp(A ? A[0] : 0, (m.e + 200 * m.a) / k - X, fadeOut), y = lerp(A ? A[1] : 40, (m.f + 223 * m.d) / k - Y, fadeOut);
      place(frame, x, y, z, 0, A || fadeOut > 0 ? show : 0);
      const chest = [x, y - 74 * z];
      // The crest comes down the hall and waits before the chest; the characters fly into it and it seals on.
      const arrive = rise(t, 2.5, 6.5), fit = rise(t, 22.6, 24);
      const hover = [chest[0] + 150 * z, chest[1] - 110 * z + 10 * sin(t * 1.4)];
      let cp = mix([X * 0.3, -Y - 140], hover, arrive);
      cp = mix(cp, chest, fit);
      const cz = lerp(clamp(z * 2.2, 0.6, 3), z, fit);
      for (let j = 0; j < 5; j++) {
        const t0 = 19.6 + order[j] * 0.5, u = phase(t, t0, t0 + 1.4);
        if (u <= 0 || u >= 1) continue;
        const sp = P.proj([STAND(j)[0], 70, STAND(j)[1]]);
        if (!sp) continue;
        const p = curve([sp[0], sp[1]], [lerp(sp[0], cp[0], 0.4), min(sp[1], cp[1]) - 220], cp, ease(u));
        writeLight(c, kanji[j], p[0], p[1], lerp(70, 26, u) * (wide ? 1 : 0.85), 1, team[j], 1 - pow(u, 6));
      }
      crestGlow(c, cp[0], cp[1], cz, show, gate(t, 21, 22, 24, 25) + 0.5 * gate(t, 38, 38.2, 38.6, 40));
      place(crest, cp[0], cp[1], cz, (1 - fit) * 0.12 * sin(t * 1.3), show * (t < 2.5 ? 0 : 1));
      const lock = phase(t, 24, 25.6);
      if (lock > 0 && lock < 1) { c.save(); c.globalCompositeOperation = 'lighter'; ring(c, chest[0], chest[1], 40 + 900 * lock, rgba(gold, 1 - lock), 14 * (1 - lock)); ring(c, chest[0], chest[1], 20 + 600 * lock, rgba(white, 1 - lock), 4); glow(c, chest[0], chest[1], 500 * (1 - lock), '#fff0c0', 1 - lock); c.restore(); }
      // One clap: a ring of sound across the floor.
      const clap = phase(t, 37.6, 39.6);
      if (clap > 0 && clap < 1) { const q = P.proj([0, 2, 40]); if (q) { ringOn(c, P, 0, 40, 60 + 1600 * clap, rgba('#fff4d8', 0.8 * (1 - clap)), 6 * (1 - clap) + 1, 3, 80); } }
      // Dust in the lantern light.
      c.save(); c.globalCompositeOperation = 'lighter'; c.beginPath();
      for (let i = 0; i < 220; i++) { const p = [(noise(i + 1500) - 0.5) * 1300, frac(noise(i + 1501) + t * 0.015 * (0.5 + noise(i + 1502))) * 1100, -1500 + noise(i + 1503) * 2100], s = P.proj(p); if (s) { const r = clamp(sc(P, s, 2.4), 0.5, 3); c.moveTo(s[0] + r, s[1]); c.arc(s[0], s[1], r, 0, tau); } }
      c.fillStyle = rgba('#ffe0b0', 0.35); c.fill(); c.restore();
      // The key, and SETTLED stamped across it.
      const kOn = rise(t, 37.2, 38) * show;
      place(key, ...keyAt, KZ, 0, kOn);
      if (kOn > 0) {
        for (let j = 0; j < 5; j++) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, ...markAt(...keyAt, KZ, j), 20, team[j], kOn); c.restore(); }
        const sU = phase(t, 38.2, 38.6), sAlpha = rise(t, 38.2, 38.3) * show;
        if (sAlpha > 0) {
          const sz = lerp(2.6, 1, ease(sU)), hub = hubOf(...keyAt, KZ);
          c.save(); c.globalAlpha *= sAlpha; c.translate(hub[0] + 40, hub[1] + 40); c.rotate(-0.16); c.scale(sz, sz);
          poly(c, [[-118, -34], [118, -34], [118, 34], [-118, 34]], rgba('#c01a22', 0.12), rgba('#d0202a', 0.95), 6);
          line(c, [[-108, -25], [108, -25], [108, 25], [-108, 25], [-108, -25]], rgba('#d0202a', 0.8), 2);
          label(c, 0, 15, 'SETTLED', 42, '#d0202a', 900);
          c.restore();
          if (sU > 0.7 && sU < 1) { c.save(); c.globalCompositeOperation = 'lighter'; ring(c, hub[0] + 40, hub[1] + 40, 80 + 200 * (sU - 0.7) / 0.3, rgba('#ff6a5a', 1 - (sU - 0.7) / 0.3), 4); c.restore(); }
        }
      }
      // The sixth cushion: a small warm light settles on it, and nobody sits there.
      const six = gate(t, 42, 43, 45, 46);
      if (six > 0) { const q = P.proj([450, 20, -90]); if (q) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, q[0], q[1], sc(P, q, 160), '#ffd8a0', 0.4 * six); c.restore(); } }
      if (t < 2.4) box(c, -X, -Y, 2 * X, 2 * Y, rgba('#fff4e0', 0.9 * (1 - rise(t, 0, 2.4))));
    })).finished;
  }

  const flight = { duration: 42000, wake: false, trail, land };
  themes.shinkenger = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
