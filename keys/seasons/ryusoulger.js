// Ryusoulger (2019) — The Knighting. Premise only (checked against the first episode): the Ryusoul tribe, knights who
// have guarded the Earth for 65 million years with the Kishiryu (giant knight dragons shaped like dinosaurs), hand their
// title to three young knights (red, blue, pink) as the Druidon, monsters who ruled the Earth before they fled into
// space, come back; the Druidon send a Minosaur to wreck the temple where the Kishiryu sleep, and the three change by
// clicking a soul stone (a Ryusoul) into the Ryusoul Ken and pumping its hilt ("Ryusoul Change! Kenzen!").
// Axel picked all three main images and all 21 act options: the knighting (the whole key passes the title on, and the
// helmet finish is the last piece of the new knight's armour), the soul stones (they run through all three acts, and
// the last one lights the key's visor) and the sleeping temple (it wakes in Act 1, is attacked in Act 2 and holds the
// robot in its great hall in Act 3).
// Part 40 in the log, the helmet finish (one piece: finishPiece() crops part 40 out of the robot render). The key is a
// knight's helmet with three marks for the three who change in the first episode (blue, red in the middle, pink).
// Normal key size. Built with the kit's figure rig (the knights, the elder, the Minosaur, the soldiers, the two on the
// ridge) and soft light (no flashes: shots change through a visor slit that opens, big moments build light and hold it).
// Extra rangers are only hinted, with no colour or identity: two cloaked figures on a far ridge (Act 1), two dark soul
// stones in the grass (Act 2), a sword rack with five places and two still empty (Act 3). Act 2 is set pieces, not a
// chase. Kept apart from the other dinosaur keys (no forge, dig, amber, eggs, meteor, split world or revolver spin),
// from Shinkenger (no katana, banners or ink) and from Magiranger (the villain is a horned monster on foot, not a knight
// on horseback).
(function (root) {
  'use strict';
  const { themes, svgEl, pageLayer, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const K = root.SentaiKeyTurnKit.canvas;
  const { tau, phase, rise, gate, noise, mix, line, poly, disc, fade, glow, theatre, ring, label, ease, frac,
    rgba, light, deep, curve, puffs, space, rig, soft, ramp, cloud } = K;
  const { aim, face: sface, seg, vfade, paint, depthKey } = space;
  const { figure, track, idle, cycle, blend, poses, face: faceTo, depthOf, flat } = rig;
  const { bloom, aura, shafts, pool, wash, lightUp, swell, breathe, calm } = soft;
  const { sin, cos, PI, min, max, hypot, abs, floor, sqrt, atan2 } = Math;

  // ---- Colours ----
  const white = '#ffffff', olive = '#5E8B2A', oliveH = '#a8d060', gold = '#D8B04A', goldH = '#ffe7a0', ink = '#070806';
  const stoneH = '#e6dcc6', stone = '#b0a48c', stoneD = '#5e564a', statue = '#8f887a';
  const druH = '#9a5ac8', ember = '#ff7a3a', sulphur = '#ffd040';
  const silver = '#ccd2dc', ROBE = '#d9cfb8';
  // The three: red (tyrannosaur), blue (triceratops), pink (ankylosaur). g is the colour their light shows in.
  const TEAM = [{ c: '#d23a2e', g: '#ff6a4a' }, { c: '#2f63d0', g: '#5a9aff' }, { c: '#e05a98', g: '#ff8ac0' }];
  const MARKS = [1, 0, 2];   // the key's marks, left to right: blue, red (middle), pink

  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const full = (c, X, Y, col) => { c.fillStyle = col; c.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6); };
  const add = (c, fn) => { c.save(); c.globalCompositeOperation = 'lighter'; fn(); c.restore(); };
  const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const rot = (p, a) => [p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)];

  // Every act's draw runs inside this: a frame that throws is skipped (and reported once) instead of stopping the act.
  // The extra restores only unwind the broken frame's saves; the canvas's pixel scale sits under the first save.
  function safe(name, draw) {
    let told = false;
    return (b, c, t) => {
      try { draw(b, c, t); } catch (e) {
        for (let i = 0; i < 48; i++) { b.restore(); c.restore(); }
        if (!told) { told = true; root.console?.warn?.('Ryusoulger: skipped a frame in ' + name, e); }
      }
    };
  }

  // ---- Shots, joined by a visor slit: the new shot opens out of a thin gold line, like a visor lifting. ----
  // list: [[start, fn(b, c, t, S) -> result, line y or null]]. During the opening both shots draw; the old one draws its
  // front plane into the back so the new one, clipped to the widening band, covers it.
  function shots(b, c, t, S, list, W = 1.3) {
    let i = 0;
    while (i + 1 < list.length && t >= list[i + 1][0]) i++;
    const [t0, fn, oy] = list[i], lt = t - t0;
    if (i > 0 && lt < W) {
      const prev = list[i - 1][1];
      b.save(); c.save(); prev(b, b, t, S); b.restore(); c.restore();
      const u = ease(phase(lt, 0, W)), y0 = oy == null ? 0 : oy, hh = 2 + u * (S.Y + abs(y0)) * 2.1;
      for (const ctx of [b, c]) { ctx.save(); ctx.beginPath(); ctx.rect(-S.X * 1.8, y0 - hh / 2, S.X * 3.6, hh); ctx.clip(); }
      const res = fn(b, c, t, S);
      b.restore(); c.restore();
      add(c, () => {
        for (const sd of [-1, 1]) line(c, [[-S.X * 1.8, y0 + sd * hh / 2], [S.X * 1.8, y0 + sd * hh / 2]], rgba(goldH, 0.55 * (1 - u)), 1.5 + 3 * (1 - u));
        glow(c, 0, y0, S.X * 0.5 * (1 - u) + 30, goldH, 0.25 * (1 - u));
      });
      return res;
    }
    return fn(b, c, t, S);
  }

  // ---- A soul stone (Ryusoul): a cut gem in a gold cap with a small jaw mark; dark 1 is an unlit stone. ----
  function soul(c, x, y, r, col, t, a = 1, o = {}) {
    if (a <= 0.01 || r <= 0.4) return;
    const dk = o.dark || 0, body = tint(col, '#26262c', dk * 0.88);
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(o.rot || 0);
    if (dk < 1) add(c, () => { glow(c, 0, 0, r * (3.2 + 2.5 * (o.halo || 0)), col, (0.5 + 0.18 * sin(t * 2.2 + (o.seed || 0))) * (1 - dk)); });
    const pts = [[0, -r * 1.1], [r * 0.72, -r * 0.5], [r * 0.72, r * 0.55], [0, r * 1.15], [-r * 0.72, r * 0.55], [-r * 0.72, -r * 0.5]];
    poly(c, pts, fade(c, -r * 0.6, -r, r * 0.6, r, light(body, 0.45), body, deep(body, 0.6)), rgba(deep(body, 0.7), 0.9), max(0.5, r * 0.08));
    line(c, [[0, -r * 1.1], [0, r * 1.15]], rgba(white, 0.16), max(0.5, r * 0.06));
    line(c, [[-r * 0.72, -r * 0.5], [0, -r * 0.12], [r * 0.72, -r * 0.5]], rgba(white, 0.22), max(0.5, r * 0.06));
    line(c, [[-r * 0.34, r * 0.12], [0, r * 0.48], [r * 0.34, r * 0.12]], rgba(light(body, 0.7), 0.75), max(0.6, r * 0.13));
    poly(c, [[-r * 0.62, -r * 0.6], [r * 0.62, -r * 0.6], [r * 0.46, -r * 1.18], [-r * 0.46, -r * 1.18]], fade(c, 0, -r * 1.2, 0, -r * 0.6, goldH, gold, deep(gold, 0.45)));
    line(c, [[-r * 0.46, -r * 1.18], [r * 0.46, -r * 1.18]], rgba(white, 0.6), max(0.5, r * 0.07));
    poly(c, [[-r * 0.5, -r * 0.38], [-r * 0.2, -r * 0.52], [-r * 0.3, r * 0.2], [-r * 0.55, r * 0.34]], rgba(white, 0.34 * (1 - dk * 0.75)));
    c.restore();
  }

  // ---- The Ryusoul Ken: a broadsword with a pump grip, gold guard wings and a soul slot. Blade along ang. ----
  function sword(c, x, y, ang, len, col, t, o = {}) {
    const s = len / 100, pump = o.pump || 0;
    c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x, y); c.rotate(ang);
    const gx = -26 * s - pump * 9 * s;
    poly(c, [[gx, -3.4 * s], [-4 * s, -3.2 * s], [-4 * s, 3.2 * s], [gx, 3.4 * s]], fade(c, 0, -4 * s, 0, 4 * s, '#7a6a52', '#3a2c20', '#120c08'));
    for (let i = 1; i < 4; i++) line(c, [[gx + i * (gx > -30 * s ? 5 : 6) * s, -3.2 * s], [gx + i * 5 * s, 3.2 * s]], rgba(gold, 0.6), max(0.5, 0.7 * s));
    disc(c, gx - 2 * s, 0, 4.6 * s, fade(c, gx - 6 * s, -4 * s, gx + 2 * s, 4 * s, goldH, gold, deep(gold, 0.5)));
    poly(c, [[-5 * s, -4.5 * s], [1 * s, -14 * s], [7 * s, -13 * s], [4 * s, -4 * s], [4 * s, 4 * s], [7 * s, 13 * s], [1 * s, 14 * s], [-5 * s, 4.5 * s]],
      fade(c, 0, -14 * s, 0, 14 * s, goldH, gold, deep(gold, 0.5)), rgba(deep(gold, 0.6), 0.9), max(0.5, 0.6 * s));
    if (!o.empty) { disc(c, 0, 0, 3.4 * s, fade(c, -3 * s, -3 * s, 3 * s, 3 * s, light(col, 0.5), col, deep(col, 0.5))); if (o.lit) add(c, () => glow(c, 0, 0, 16 * s, col, 0.6 * o.lit)); }
    else disc(c, 0, 0, 3.4 * s, '#1a1814');
    poly(c, [[5 * s, -6 * s], [86 * s, -4.4 * s], [100 * s, 0], [86 * s, 4.4 * s], [5 * s, 6 * s]], fade(c, 0, -6 * s, 0, 6 * s, '#f6f8fc', '#b8bec8', '#5e6474'), rgba('#3a3e48', 0.8), max(0.5, 0.5 * s));
    line(c, [[9 * s, 0], [84 * s, 0]], rgba(col, 0.9), max(0.8, 1.8 * s));
    line(c, [[5 * s, -6 * s], [86 * s, -4.4 * s], [100 * s, 0]], rgba(white, 0.75), max(0.5, 0.6 * s));
    if (o.glow) add(c, () => { for (let i = 0; i <= 6; i++) glow(c, (10 + i * 15) * s, 0, 18 * s, col, 0.22 * o.glow); disc(c, 100 * s, 0, 2.5 * s, rgba(white, 0.8 * o.glow)); });
    if (o.shine != null && o.shine > 0 && o.shine < 1) add(c, () => { const sx = lerp(8, 98, o.shine) * s; glow(c, sx, 0, 22 * s, white, 0.5); });
    c.restore();
  }

  // ---- Bodies (from the kit's rig). Look per knight, by how far the change has gone (ch 0 robe, 1 armour). ----
  function knightDeco(j, ch, vis) {
    return (c, part) => {
      const u = part.unit, A = part.a, B = part.b, n = part.n;
      if (part.name === 'head') {
        const dx = B[0] - A[0], dy = B[1] - A[1], L = hypot(dx, dy) || 1, up = [dx / L, dy / L], r = part.r || 12 * u, cx = (A[0] + B[0]) / 2, cy = (A[1] + B[1]) / 2;
        if (ch < 0.98) {
          // the young knights' hoods: a cloth shell round the head, open at the face
          c.save(); c.globalAlpha *= 1 - ch;
          c.beginPath(); c.arc(cx + up[0] * r * 0.12, cy + up[1] * r * 0.12, r * 1.22, 0, tau); c.arc(cx - up[0] * r * 0.18, cy - up[1] * r * 0.18, r * 0.82, 0, tau, true);
          c.fillStyle = fade(c, cx - n[0] * r, cy - n[1] * r, cx + n[0] * r, cy + n[1] * r, light(ROBE, 0.25), ROBE, deep(ROBE, 0.5)); c.fill('evenodd');
          c.restore();
        }
        if (ch > 0.02) {
          c.save(); c.globalAlpha *= ch;
          const top = [cx + up[0] * r, cy + up[1] * r];
          poly(c, [[top[0] - n[0] * r * 0.28, top[1] - n[1] * r * 0.28], [top[0] + up[0] * r * 0.75 + n[0] * r * 0.05, top[1] + up[1] * r * 0.75 + n[1] * r * 0.05], [top[0] + n[0] * r * 0.28, top[1] + n[1] * r * 0.28]],
            fade(c, top[0], top[1], top[0] + up[0] * r * 0.75, top[1] + up[1] * r * 0.75, deep(gold, 0.3), gold, goldH));
          for (const sd of [-1, 1]) poly(c, [[cx + n[0] * sd * r * 0.95, cy + n[1] * sd * r * 0.95], [cx + n[0] * sd * r * 1.2 + up[0] * r * 0.5, cy + n[1] * sd * r * 1.2 + up[1] * r * 0.5], [cx + n[0] * sd * r * 0.8 + up[0] * r * 0.3, cy + n[1] * sd * r * 0.8 + up[1] * r * 0.3]], silver);
          if (vis > 0) add(c, () => glow(c, cx, cy, r * 1.6, TEAM[j].g, 0.35 * vis));
          c.restore();
        }
        return;
      }
      if (ch <= 0.02) return;
      c.save(); c.globalAlpha *= ch;
      if (part.name === 'chest' && part.faces && part.faces.front) {
        const fq = part.faces.front, at = (p, q) => mix(mix(fq[3], fq[2], p), mix(fq[0], fq[1], p), q);
        const e = at(0.5, 0.35), r = max(1, u * 4.2);
        poly(c, [[e[0] - r, e[1] - r * 0.4], [e[0], e[1] + r * 0.9], [e[0] + r, e[1] - r * 0.4], [e[0], e[1] - r * 1.1]], fade(c, e[0], e[1] - r, e[0], e[1] + r, goldH, gold, deep(gold, 0.5)));
        disc(c, e[0], e[1] - r * 0.1, r * 0.42, TEAM[j].g);
      }
      if (part.name === 'armL' || part.name === 'armR') {
        const r = max(1.2, u * 9.5);
        c.beginPath(); c.ellipse(A[0], A[1], r * 1.1, r * 0.8, atan2(n[1], n[0]), 0, tau);
        c.fillStyle = fade(c, A[0] - r, A[1] - r, A[0] + r, A[1] + r, white, silver, '#6a7080'); c.fill();
        c.lineWidth = max(0.5, u * 1.1); c.strokeStyle = gold; c.stroke();
      }
      if (part.name.startsWith('shin')) { const m = mix(A, B, 0.15); disc(c, m[0], m[1], max(1, u * 5), fade(c, m[0], m[1] - u * 5, m[0], m[1] + u * 5, white, silver, '#6a7080')); }
      c.restore();
    };
  }
  const knightLook = (j, ch = 1, vis = 0) => ({
    suit: tint(ROBE, TEAM[j].c, ch), trim: tint('#9a8a68', '#eef0f4', ch), dark: tint('#5a4a38', '#1c1d24', ch), accent: gold,
    visor: tint('#3a2c22', '#161b26', ch), light: [-0.5, 0.8, -0.5], decorate: knightDeco(j, ch, vis)
  });
  // The elder: a grey robe with a mantle across the shoulders.
  const elderDeco = (c, part) => {
    if (part.name === 'chest' && part.faces && part.faces.front) {
      const fq = part.faces.front;
      poly(c, [mix(fq[3], fq[2], -0.15), mix(fq[3], fq[2], 1.15), mix(fq[0], fq[1], 0.85), mix(fq[0], fq[1], 0.15)], fade(c, ...fq[3], ...fq[1], light('#6a6458', 0.2), '#4a463e', '#24221e'));
      const e = mix(mix(fq[3], fq[2], 0.5), mix(fq[0], fq[1], 0.5), 0.3); disc(c, e[0], e[1], max(1, part.unit * 3), gold);
    }
    if (part.name === 'head') {
      const A = part.a, B = part.b, r = part.r || 12, cx = (A[0] + B[0]) / 2, cy = (A[1] + B[1]) / 2, n = part.n, up = [(B[0] - A[0]) / (hypot(B[0] - A[0], B[1] - A[1]) || 1), (B[1] - A[1]) / (hypot(B[0] - A[0], B[1] - A[1]) || 1)];
      c.beginPath(); c.arc(cx + up[0] * r * 0.12, cy + up[1] * r * 0.12, r * 1.25, 0, tau); c.arc(cx - up[0] * r * 0.2, cy - up[1] * r * 0.2, r * 0.8, 0, tau, true);
      c.fillStyle = fade(c, cx - n[0] * r, cy - n[1] * r, cx + n[0] * r, cy + n[1] * r, '#8a8478', '#5a564e', '#2a2824'); c.fill('evenodd');
    }
  };
  // The two on the ridge: hooded, with no colour at all.
  const hoodDeco = (c, part) => {
    if (part.name === 'head') {
      const A = part.a, B = part.b, r = part.r || 12, cx = (A[0] + B[0]) / 2, cy = (A[1] + B[1]) / 2;
      disc(c, cx, cy, r * 1.25, '#24262c');
    }
    if (part.name === 'chest') { const A = part.a, B = part.b, n = part.n, w = (part.r || 14) * 1.6; poly(c, [[B[0] - n[0] * w, B[1] - n[1] * w], [B[0] + n[0] * w, B[1] + n[1] * w], [A[0] + n[0] * w * 1.5, A[1] + n[1] * w * 1.5 + 30 * part.unit], [A[0] - n[0] * w * 1.5, A[1] - n[1] * w * 1.5 + 30 * part.unit]], '#2a2c32'); }
  };
  // The Minosaur: a hulking horned Druidon with bone plates and a smouldering core.
  const minoDeco = (c, part, t) => {
    if (part.name === 'chest') {
      const A = part.a, B = part.b, m = mix(A, B, 0.55), r = (part.r || 20) * 0.35;
      add(c, () => { glow(c, m[0], m[1], r * 4, ember, 0.35 + 0.1 * sin(t * 2.6)); disc(c, m[0], m[1], r * 0.5, rgba('#ffd0a0', 0.8)); });
    }
    if (part.name === 'armL' || part.name === 'armR') {
      const A = part.a, n = part.n, r = (part.r || 10) * 1.4;
      poly(c, [[A[0] - n[0] * r, A[1] - n[1] * r - r * 0.3], [A[0], A[1] - r * 1.3], [A[0] + n[0] * r, A[1] + n[1] * r - r * 0.3], [A[0], A[1] + r * 0.4]], fade(c, A[0], A[1] - r, A[0], A[1] + r, '#f0e6cc', '#c8bc9c', '#6a5e48'));
    }
  };
  const F = {
    knight: TEAM.map((_, j) => figure('ranger', { look: knightLook(j, 1) })),
    elder: figure('ranger', { tall: 1.04, look: { suit: '#8a8478', trim: '#c8c0ac', dark: '#3a362e', accent: gold, visor: '#2a2420', light: [-0.5, 0.8, -0.5], decorate: elderDeco } }),
    hood: figure('ranger', { look: { suit: '#34363c', trim: '#2a2c30', dark: '#1a1c20', accent: '#34363c', visor: '#101114', light: [-0.5, 0.8, -0.5], decorate: hoodDeco } }),
    soldier: figure('ranger', { build: 0.95, look: { suit: '#4a4652', trim: '#a89a7a', dark: '#24222a', accent: '#6a5a3a', visor: '#c89a20', light: [-0.5, 0.8, -0.5] } }),
    mino: figure('brute', { tall: 1.15, build: 1.08, look: { suit: '#43304f', trim: '#d8cdb0', dark: '#1a1020', accent: ember, horn: '#eadfc4', eye: sulphur, light: [-0.5, 0.8, -0.5], decorate: minoDeco } })
  };
  const fig = (items, Fg, c, P, place, pose, t, more) => items.push({ d: depthOf(P, place), draw: () => { const o = Fg.draw(c, P, place, pose, t, more || {}); if (o && place.out) place.out(o); } });
  const swordPose = { root: [0, 0, 0], armR: [1.2, 0, -0.25], foreR: [0.5, 0, 0], armL: [0.3, 0, 0.25], foreL: [0.9, 0, 0], legL: [0.12, 0, 0.12], legR: [-0.1, 0, -0.12], shinL: [-0.1, 0, 0] };
  const raisePose = { chest: [-0.08, 0, 0], head: [-0.15, 0, 0], armR: [2.75, 0, -0.18], foreR: [0.15, 0, 0], armL: [0.2, 0, 0.3], foreL: [0.6, 0, 0], legL: [0, 0, 0.15], legR: [0, 0, -0.15] };
  const plantPose = { root: [0, -30, 0], chest: [0.35, 0, 0], head: [0.1, 0, 0], armR: [0.9, 0, -0.1], foreR: [0.3, 0, 0], armL: [0.9, 0, 0.1], foreL: [0.3, 0, 0], legL: [1.3, 0, 0.1], shinL: [-1.4, 0, 0], legR: [-0.1, 0, -0.05], shinR: [-1.55, 0, 0], footR: [1.2, 0, 0] };
  // the sword in a figure's right hand, pointing along the forearm
  function heldSword(c, o, j, t, extra = {}) {
    if (!o || !o.joints.handR || !o.joints.handRStart) return null;
    const h = o.joints.handR, h0 = o.joints.handRStart, ang = atan2(h[1] - h0[1], h[0] - h0[0]), L = hypot(h[0] - h0[0], h[1] - h0[1]);
    const len = clamp(L * 9, 8, 600) * (extra.k || 1);
    sword(c, h[0], h[1], ang + (extra.turn || 0), len, j == null ? '#9a8a6a' : TEAM[j].g, t, extra);
    return { at: h, ang: ang + (extra.turn || 0), len, tip: [h[0] + cos(ang + (extra.turn || 0)) * len, h[1] + sin(ang + (extra.turn || 0)) * len] };
  }

  // ---- The helmet finish: part 40, the cobalt band across the robot's brow, cropped from the render. ----
  function finishPiece({ vector }) {
    const g = vector(root.SentaiRobot.render([40], { cradle: false }), -30, -10, 60, 20);
    const svg = g.firstElementChild;
    if (svg) { svg.setAttribute('viewBox', '170 44 60 20'); svg.setAttribute('overflow', 'hidden'); }
    return g;
  }
  function finishGlow(c, p, z, a = 1, tail = null) {
    if (a <= 0) return;
    add(c, () => {
      if (tail) for (let i = 1; i < tail.length; i++) { const q = tail[i]; glow(c, q[0], q[1], (30 - i * 2.4) * z, goldH, 0.2 * a * (1 - i / tail.length)); }
      glow(c, p[0], p[1], 56 * z, gold, 0.45 * a); glow(c, p[0], p[1], 26 * z, '#7aa8ff', 0.35 * a);
    });
  }

  // ---- The key: a knight's helmet, placed by its point (120, 106). Marks, visor and crest light. ----
  const markAt = (kp, z, m) => [kp[0] + z * (m - 1) * 22, kp[1] + z * 82];
  const visorAt = (kp, z) => [kp[0], kp[1] - 4 * z];
  const crestAt = (kp, z) => [kp[0], kp[1] - 70 * z];
  function keyLight(c, kp, z, t, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0) return;
    add(c, () => {
      (o.marks || []).forEach((v, m) => { if (v > 0) { const p = markAt(kp, z, m), col = TEAM[MARKS[m]].g; glow(c, p[0], p[1], 46 * z, col, 0.7 * v * a); disc(c, p[0], p[1], 6 * z * v, rgba(light(col, 0.6), 0.9 * a)); } });
      if (o.visor > 0) { const p = visorAt(kp, z); for (let i = -3; i <= 3; i++) glow(c, p[0] + i * 12 * z, p[1], 30 * z, goldH, 0.28 * o.visor * a); line(c, [[p[0] - 40 * z, p[1]], [p[0] + 40 * z, p[1]]], rgba(goldH, 0.8 * o.visor * a), 3 * z); }
      if (o.crest > 0) { const p = crestAt(kp, z); bloom(c, p[0], p[1], 120 * z, gold, 0.55 * o.crest * a); }
      if (o.tint) glow(c, kp[0], kp[1], 200 * z, o.tint[0], o.tint[1] * a);
    });
  }

  // ---- Shading helpers for drawn bodies: smooth outlines with a three-stop fill and a lit rim. ----
  function smooth(c, pts) {
    const n = pts.length; let m = mix(pts[n - 1], pts[0], 0.5);
    c.beginPath(); c.moveTo(m[0], m[1]);
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; m = mix(p, q, 0.5); c.quadraticCurveTo(p[0], p[1], m[0], m[1]); }
    c.closePath();
  }
  function sshp(c, pts, col, o = {}) {
    let y0 = 1e9, y1 = -1e9; for (const p of pts) { y0 = min(y0, p[1]); y1 = max(y1, p[1]); }
    smooth(c, pts);
    c.fillStyle = fade(c, 0, y0, 0, y1, light(col, o.hi ?? 0.36), col, deep(col, o.lo ?? 0.58)); c.fill();
    c.lineWidth = o.w || 1.5; c.strokeStyle = rgba(deep(col, 0.78), 0.85); c.stroke();
    if (o.rim) { c.save(); c.clip(); line(c, o.rim, rgba(white, o.rimA ?? 0.42), o.rimW || 3); c.restore(); }
  }
  function cap(c, a, b, r0, r1, col) {
    const dx = b[0] - a[0], dy = b[1] - a[1], len = hypot(dx, dy) || 1, n = [-dy / len, dx / len], ang = atan2(dy, dx);
    c.beginPath(); c.moveTo(a[0] + n[0] * r0, a[1] + n[1] * r0); c.lineTo(b[0] + n[0] * r1, b[1] + n[1] * r1);
    c.arc(b[0], b[1], r1, ang + PI / 2, ang - PI / 2, true); c.lineTo(a[0] - n[0] * r0, a[1] - n[1] * r0); c.arc(a[0], a[1], r0, ang - PI / 2, ang + PI / 2, true);
    const m = mix(a, b, 0.5), rm = max(r0, r1);
    c.fillStyle = fade(c, m[0] - n[0] * rm, m[1] - n[1] * rm, m[0] + n[0] * rm, m[1] + n[1] * rm, light(col, 0.4), col, deep(col, 0.55)); c.fill();
    c.lineWidth = 1.1; c.strokeStyle = rgba(deep(col, 0.78), 0.7); c.stroke();
  }
  // two-bone leg from hip h to foot f; bend 1 puts the knee forward (+x), -1 back
  function ik(h, f, l1, l2, bend) {
    const dx = f[0] - h[0], dy = f[1] - h[1], d = clamp(hypot(dx, dy), 1, l1 + l2 - 0.01), a = atan2(dy, dx);
    const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = a - bend * A;
    return [h[0] + cos(k) * l1, h[1] + sin(k) * l1];
  }
  function limb(c, h, f, l1, l2, bend, r, col, pal, claws = 3) {
    const kn = ik(h, f, l1, l2, bend);
    cap(c, h, kn, r[0], r[1], col); cap(c, kn, f, r[1], r[2], col);
    disc(c, kn[0], kn[1], r[1] * 0.9, fade(c, kn[0], kn[1] - r[1], kn[0], kn[1] + r[1], white, pal.arm, deep(pal.arm, 0.5)));
    cap(c, f, [f[0] + r[2] * 2.6, f[1] + 1], r[2], r[2] * 0.55, deep(col, 0.2));
    for (let i = 0; i < claws; i++) poly(c, [[f[0] + r[2] * (1.6 + i * 0.5), f[1] - 2], [f[0] + r[2] * (2.6 + i * 0.5), f[1] + 2], [f[0] + r[2] * (1.8 + i * 0.5), f[1] + 3]], '#efe8d4');
  }
  function eye(c, x, y, e, g, r = 6) {
    disc(c, x, y, r, '#120e10');
    if (e > 0) add(c, () => { glow(c, x, y, r * 7, g, 0.6 * e); disc(c, x, y, r * 0.7, rgba(light(g, 0.6), e)); });
  }
  // glowing cracks over a waking statue
  function cracks(c, cx, cy, w, h, g, a, seed) {
    if (a <= 0) return;
    add(c, () => {
      for (let k = 0; k < 7; k++) {
        let p = [cx + (noise(seed + k) - 0.5) * w, cy + (noise(seed + k + 9) - 0.5) * h]; const pts = [p];
        for (let s = 0; s < 5; s++) { p = [p[0] + (noise(seed + k * 7 + s) - 0.5) * w * 0.22, p[1] + (noise(seed + k * 7 + s + 3) - 0.4) * h * 0.25]; pts.push(p); }
        line(c, pts, rgba(light(g, 0.4), a * 0.9), 2.2); line(c, pts, rgba(g, a * 0.35), 7);
      }
    });
  }

  // ---- The Kishiryu: knight dragons in silver plate. Drawn facing +x in local units, ground at y = 0, about 340
  // long at s 1. o: face (1 or -1), walk (phase, or null to stand), stone (0 to 1), eye, crack, kneel, head, jaw,
  // brace (triceratops rears against a load), swing (ankylosaur's tail), a. Returns screen anchors. ----
  function dragon(c, kind, x, y, s, t, o = {}) {
    const j = kind === 'rex' ? 0 : kind === 'tri' ? 1 : 2, st = o.stone || 0, face = o.face || 1;
    const pal = { col: tint(TEAM[j].c, statue, st), arm: tint(silver, '#a49c8e', st), gld: tint(gold, '#9a927e', st), g: TEAM[j].g };
    const loc = [];
    c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x, y); c.scale(s * face, s);
    if (kind === 'rex') loc.push(...rexBody(c, t, pal, o));
    else if (kind === 'tri') loc.push(...triBody(c, t, pal, o));
    else loc.push(...ankBody(c, t, pal, o));
    c.restore();
    if (o.crack && st > 0.02 && st < 0.99) { const L = kind === 'ank' ? [x - 20 * s * face, y - 90 * s, 300 * s, 80 * s] : kind === 'tri' ? [x, y - 120 * s, 260 * s, 110 * s] : [x, y - 170 * s, 260 * s, 150 * s]; cracks(c, L[0], L[1], L[2], L[3], pal.g, o.crack, j * 31); }
    const S = p => [x + p[0] * s * face, y + p[1] * s];
    return { crown: S(loc[0]), head: S(loc[1]), tail: S(loc[2]), back: S(loc[3]) };
  }
  const walkFoot = (hx, ph, w, stride, lift) => [hx + sin(ph * tau) * stride * w, -max(0, cos(ph * tau)) * lift * w];
  function rexBody(c, t, P, o) {
    const w = o.walk != null ? 1 : 0, ph = o.walk || 0, bob = abs(cos(ph * tau)) * 5 * w, kn = o.kneel || 0, dy = bob + kn * 50;
    const hd = (o.head || 0) + kn * 0.4, jaw = o.jaw || 0, sway = sin(t * 1.1) * 7 + (o.tailSwing || 0), col = P.col;
    const far = deep(col, 0.3);
    const hF = [-14, -150 + dy], hN = [12, -148 + dy];
    const fF = kn ? [-30 + 10 * kn, 0] : [0, 0], fN = kn ? [70 * kn - 10, 0] : [0, 0];
    const footF = kn ? fF : walkFoot(-4, ph + 0.5, w, 40, 16), footN = kn ? fN : walkFoot(22, ph, w, 40, 16);
    limb(c, hF, footF, 70, 76, 1, [24, 13, 9], far, P);
    sshp(c, [[-40, -190 + dy], [-150, -176 + dy + sway * 0.3], [-262, -144 + dy + sway], [-318, -132 + dy + sway * 1.25], [-262, -122 + dy + sway], [-140, -138 + dy], [-40, -120 + dy]], col,
      { rim: [[-40, -192 + dy], [-150, -178 + dy + sway * 0.3], [-262, -146 + dy + sway]] });
    sshp(c, [[-72, -178 + dy], [-12, -210 + dy], [55, -224 + dy], [90, -196 + dy], [80, -150 + dy], [30, -116 + dy], [-40, -112 + dy], [-80, -140 + dy]], col,
      { rim: [[-72, -180 + dy], [-12, -212 + dy], [55, -226 + dy]] });
    sshp(c, [[38, -216 + dy], [88, -196 + dy], [80, -150 + dy], [44, -126 + dy], [28, -172 + dy]], P.arm, { w: 1.2, hi: 0.6 });
    line(c, [[38, -216 + dy], [88, -196 + dy], [80, -150 + dy]], P.gld, 2.6);
    for (let i = 0; i < 7; i++) { const u = i / 6, bx = lerp(-150, 50, u), by = lerp(-176, -222, u) + dy + (u < 0.4 ? sway * 0.3 * (1 - u) : 0); poly(c, [[bx - 10, by + 5], [bx + 1, by - 18], [bx + 11, by + 4]], fade(c, bx, by - 18, bx, by + 5, light(P.gld, 0.5), P.gld, deep(P.gld, 0.5))); }
    limb(c, hN, footN, 70, 76, 1, [26, 14, 10], col, P);
    cap(c, [70, -172 + dy], [94, -150 + dy], 8, 6, col); cap(c, [94, -150 + dy], [108, -160 + dy], 6, 3.5, col);
    c.save(); c.translate(62, -214 + dy); c.rotate(hd);
    sshp(c, [[-12, 10], [16, -32], [42, -36], [46, -6], [20, 18]], col);
    c.save(); c.translate(42, -14); c.rotate(jaw * 0.45);
    sshp(c, [[0, 0], [88, -6], [86, 10], [16, 17]], deep(col, 0.12));
    for (let i = 0; i < 6; i++) { const tx = 24 + i * 11; poly(c, [[tx, -3], [tx + 4, -11], [tx + 8, -3]], '#f4efe0'); }
    c.restore();
    sshp(c, [[22, -32], [52, -52], [102, -48], [132, -30], [130, -16], [80, -14], [40, -10], [20, -16]], col, { rim: [[30, -40], [52, -54], [102, -50]] });
    for (let i = 0; i < 6; i++) { const tx = 60 + i * 11; poly(c, [[tx, -15], [tx + 4, -6], [tx + 8, -15]], '#f4efe0'); }
    sshp(c, [[32, -38], [56, -55], [100, -50], [98, -38], [60, -34]], P.arm, { w: 1, hi: 0.6 });
    poly(c, [[60, -52], [70, -82], [80, -52]], fade(c, 70, -82, 70, -52, light(P.gld, 0.5), P.gld, deep(P.gld, 0.5)));
    eye(c, 88, -38, o.eye || 0, P.g, 5);
    c.restore();
    const hp = (q) => { const r = rot(q, hd); return [62 + r[0], -214 + dy + r[1]]; };
    return [hp([70, -88]), hp([90, -30]), [-318, -132 + dy + sway * 1.25], [0, -212 + dy]];
  }
  function triBody(c, t, P, o) {
    const w = o.walk != null ? 1 : 0, ph = o.walk || 0, bob = abs(cos(ph * tau)) * 4 * w, kn = o.kneel || 0, br = o.brace || 0, dy = bob + kn * 34;
    const col = P.col, far = deep(col, 0.3);
    c.save(); c.translate(-90, 0); c.rotate(-br * 0.22); c.translate(90, 0);
    const legs = [[70, 1, ph], [-84, -1, ph + 0.5]];
    for (const [lx, bend, lp] of legs) limb(c, [lx - 12, -108 + dy], kn ? [lx - 12 + 24 * kn, 0] : walkFoot(lx - 6, lp + 0.25, w, 26, 12), 52, 52, bend, [24, 15, 12], far, P, 2);
    sshp(c, [[-120, -132 + dy], [-196, -96 + dy + sin(t * 1.2) * 4], [-212, -88 + dy + sin(t * 1.2) * 5], [-118, -98 + dy]], col);
    const body = []; for (let i = 0; i < 18; i++) { const a = i / 18 * tau; body.push([-10 + 130 * cos(a), -122 + dy + (sin(a) < 0 ? 72 : 52) * sin(a) - (sin(a) < 0 ? 8 * cos(a * 2) : 0)]); }
    sshp(c, body, col, { rim: [[-110, -170 + dy], [-10, -196 + dy], [90, -176 + dy]] });
    sshp(c, [[-80, -180 + dy], [-10, -196 + dy], [70, -182 + dy], [60, -148 + dy], [-10, -160 + dy], [-74, -150 + dy]], P.arm, { w: 1.1, hi: 0.6 });
    line(c, [[-80, -180 + dy], [-10, -196 + dy], [70, -182 + dy]], P.gld, 2.4);
    for (const [lx, bend, lp] of legs) limb(c, [lx, -104 + dy], kn ? [lx + 20 * kn, 0] : walkFoot(lx + 6, lp, w, 26, 12), 52, 52, bend, [26, 16, 13], col, P, 2);
    c.save(); c.translate(104, -132 + dy); c.rotate((o.head || 0) - br * 0.25 + kn * 0.3);
    const fr = []; for (let i = 0; i <= 14; i++) { const a = lerp(-2.7, 0.35, i / 14); fr.push([8 + 70 * cos(a), -22 + 70 * sin(a)]); }
    fr.push([24, 18], [-6, 12]);
    sshp(c, fr, P.arm, { w: 1.2, hi: 0.55, rim: fr.slice(2, 9).map(p => [p[0], p[1] + 2]) });
    for (let i = 1; i < 14; i += 2) { const a = lerp(-2.7, 0.35, i / 14), p = [8 + 70 * cos(a), -22 + 70 * sin(a)], q = [8 + 86 * cos(a), -22 + 86 * sin(a)]; poly(c, [[p[0] + sin(a) * 7, p[1] - cos(a) * 7], q, [p[0] - sin(a) * 7, p[1] + cos(a) * 7]], P.gld); }
    const fr2 = []; for (let i = 0; i <= 10; i++) { const a = lerp(-2.6, 0.3, i / 10); fr2.push([8 + 50 * cos(a), -22 + 50 * sin(a)]); }
    line(c, fr2, rgba(col, 0.9), 5);
    cap(c, [52, -10], [112, -58], 7, 2, '#efe6cc'); cap(c, [36, -14], [92, -62], 6, 2, deep('#efe6cc', 0.3));
    sshp(c, [[0, -12], [52, -6], [94, 16], [104, 34], [74, 44], [30, 36], [0, 16]], col, { rim: [[0, -14], [52, -8], [94, 14]] });
    cap(c, [86, 20], [104, 0], 6, 1.5, '#efe6cc');
    eye(c, 48, 6, o.eye || 0, P.g, 5);
    c.restore();
    c.restore();
    const R = q => { const p0 = [104 + rot(q, (o.head || 0) - br * 0.25 + kn * 0.3)[0], -132 + dy + rot(q, (o.head || 0) - br * 0.25 + kn * 0.3)[1]]; const r = rot([p0[0] + 90, p0[1]], -br * 0.22); return [r[0] - 90, r[1]]; };
    return [R([8, -100]), R([90, 20]), [-212, -88 + dy], R([-110, -70])];
  }
  function ankBody(c, t, P, o) {
    const w = o.walk != null ? 1 : 0, ph = o.walk || 0, kn = o.kneel || 0, dy = kn * 18 + abs(cos(ph * tau)) * 3 * w, sw = o.swing || 0;
    const col = P.col, far = deep(col, 0.3);
    for (const [lx, lp] of [[90, ph], [-90, ph + 0.5]]) limb(c, [lx - 12, -62 + dy], kn ? [lx + 4, 0] : walkFoot(lx - 8, lp + 0.25, w, 20, 9), 32, 30, 1, [20, 14, 12], far, P, 2);
    // tail with its club, swung round its root
    c.save(); c.translate(-128, -86 + dy); c.rotate(sw);
    cap(c, [0, 0], [-150, 6], 24, 11, col);
    for (let i = 0; i < 5; i++) { const tx = -20 - i * 28; poly(c, [[tx - 8, -14 + i * 2], [tx, -28 + i * 3], [tx + 8, -14 + i * 2]], P.arm); }
    c.save(); c.translate(-172, 6);
    sshp(c, [[-30, 0], [-18, -22], [16, -24], [30, -4], [18, 20], [-16, 22]], P.gld, { hi: 0.55, w: 1.2 });
    for (const [a, l] of [[-2.5, 26], [-1.2, 30], [0.2, 28], [1.6, 26], [2.9, 28]]) poly(c, [[cos(a - 0.3) * 18, sin(a - 0.3) * 18], [cos(a) * (18 + l), sin(a) * (18 + l)], [cos(a + 0.3) * 18, sin(a + 0.3) * 18]], fade(c, 0, 0, cos(a) * 40, sin(a) * 40, P.gld, light(P.gld, 0.4), white));
    c.restore(); c.restore();
    const shell = [[-150, -72 + dy], [-118, -120 + dy], [-40, -144 + dy], [40, -146 + dy], [112, -124 + dy], [150, -84 + dy], [124, -58 + dy], [-124, -56 + dy]];
    sshp(c, shell, col, { rim: [[-118, -122 + dy], [-40, -146 + dy], [40, -148 + dy], [112, -126 + dy]] });
    for (let r = 0; r < 3; r++) for (let i = 0; i < 7 - r; i++) {
      const px = -100 + r * 18 + i * (200 - r * 36) / (6 - r), py = -82 - r * 20 + dy - (1 - abs((i / (6 - r)) * 2 - 1)) * (14 + r * 6);
      c.beginPath(); c.ellipse(px, py, 13 - r, 9 - r, 0, 0, tau); c.fillStyle = fade(c, px, py - 9, px, py + 9, light(P.arm, 0.4), P.arm, deep(P.arm, 0.4)); c.fill();
      c.lineWidth = 1; c.strokeStyle = rgba(P.gld, 0.8); c.stroke();
    }
    for (let i = 0; i < 9; i++) { const u = i / 8, bx = lerp(-130, 130, u), by = lerp(-64, -66, u) + dy - sin(u * PI) * 6; poly(c, [[bx - 9, by - 2], [bx, by + 22], [bx + 9, by - 2]], fade(c, bx, by, bx, by + 22, P.gld, light(P.gld, 0.4), white)); }
    for (const [lx, lp] of [[90, ph], [-90, ph + 0.5]]) limb(c, [lx, -58 + dy], kn ? [lx + 18, 0] : walkFoot(lx, lp, w, 20, 9), 32, 30, 1, [22, 15, 13], col, P, 2);
    c.save(); c.translate(140, -80 + dy); c.rotate((o.head || 0) + kn * 0.35);
    sshp(c, [[0, -16], [40, -14], [56, 2], [36, 16], [0, 12]], col, { rim: [[2, -18], [40, -16]] });
    for (const sd of [-1, 1]) poly(c, [[14, -14 + sd * 2], [4, -28 * (sd > 0 ? 0.6 : 1)], [24, -14]], P.arm);
    eye(c, 32, -4, o.eye || 0, P.g, 4.5);
    c.restore();
    const club = rot([-172, 6], sw);
    return [[0, -150 + dy], [176, -84 + dy], [-128 + club[0], -86 + dy + club[1]], [0, -146 + dy]];
  }

  // ---- The stained-glass window: a pointed arch in window units (u -1 to 1, v 0 up to the apex), mapped to the
  // screen by map(u, v). Background panes plus a picture: the old war, or the three new knights at dawn. ----
  const ARCH = 1.8, AR = 1.6, AC = 0.6, VTOP = ARCH + sqrt(AR * AR - AC * AC);
  const inArch = (u, v) => v >= -1e-6 && abs(u) <= 1 + 1e-6 && (v <= ARCH || hypot(abs(u) + AC, v - ARCH) <= AR + 1e-6);
  function toArch(p, ctr) { if (inArch(p[0], p[1])) return p; let a = 0, b = 1; for (let i = 0; i < 12; i++) { const m = (a + b) / 2, q = mix(ctr, p, m); if (inArch(q[0], q[1])) a = m; else b = m; } return mix(ctr, p, a); }
  const ARCH_EDGE = (() => {
    const e = [[-1, 0], [1, 0], [1, ARCH]];
    for (let i = 1; i <= 16; i++) { const a = lerp(0, Math.acos(AC / AR), i / 16); e.push([-AC + AR * cos(a), ARCH + AR * sin(a)]); }
    for (let i = 16; i >= 0; i--) { const a = lerp(0, Math.acos(AC / AR), i / 16); e.push([AC - AR * cos(a), ARCH + AR * sin(a)]); }
    return e;
  })();
  const PANES = (() => {
    const out = [], nu = 9, dv = 0.19, nv = Math.ceil(VTOP / dv);
    const vert = (i, k) => { const edge = i === 0 || i === nu || k === 0; return [-1 + 2 * i / nu + (edge ? 0 : (noise(i * 13 + k * 7) - 0.5) * 0.09), k * dv + (k === 0 ? 0 : (noise(i * 5 + k * 11 + 3) - 0.5) * 0.07)]; };
    for (let k = 0; k < nv; k++) for (let i = 0; i < nu; i++) {
      const q = [vert(i, k), vert(i + 1, k), vert(i + 1, k + 1), vert(i, k + 1)], ctr = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2];
      if (!inArch(ctr[0], ctr[1])) continue;
      const qq = q.map(p => toArch(p, ctr)), v = ctr[1], r = noise(i * 3 + k * 17);
      let col = v < 0.42 ? ['#3f5a20', '#56702c', '#2e4418', '#4a6a22'][floor(r * 4)] : v < 0.6 ? ['#6a7a3a', '#5a6a8a'][floor(r * 2)] : ['#1b2f6a', '#243a80', '#2a2060', '#1e2a58', '#30286a'][floor(r * 5)];
      if (v > 0.6 && noise(i * 9 + k * 4 + 1) > 0.88) col = '#d8b04a';
      out.push({ q: qq, col, ctr });
    }
    return out;
  })();
  const circ = (u, v, r, n = 12, sy = 1) => Array.from({ length: n }, (_, i) => [u + r * cos(i / n * tau), v + r * sy * sin(i / n * tau)]);
  function rose(u, v, r) {
    const out = [];
    for (let i = 0; i < 9; i++) { const a = i / 9 * tau + PI / 2, b = a + tau / 18; out.push({ col: TEAM[i % 3].c, p: [[u + cos(a - 0.3) * r * 0.42, v + sin(a - 0.3) * r * 0.42], [u + cos(a) * r, v + sin(a) * r], [u + cos(b + 0.1) * r * 0.72, v + sin(b + 0.1) * r * 0.72], [u + cos(a + 0.3) * r * 0.42, v + sin(a + 0.3) * r * 0.42]] }); }
    out.push({ col: '#f2c94c', p: circ(u, v, r * 0.4, 12), sun: 1 });
    return out;
  }
  const knightGlass = (u, v, sc, col, up = 0) => [
    { col: '#c8ccd6', p: [[u - 0.16 * sc, v], [u + 0.16 * sc, v], [u + 0.12 * sc, v + 0.62 * sc], [u - 0.12 * sc, v + 0.62 * sc]] },
    { col, p: [[u - 0.15 * sc, v + 0.3 * sc], [u + 0.15 * sc, v + 0.3 * sc], [u + 0.12 * sc, v + 0.62 * sc], [u - 0.12 * sc, v + 0.62 * sc]] },
    { col: '#c8ccd6', p: circ(u, v + 0.74 * sc, 0.1 * sc, 10) },
    { col: '#f2c94c', p: [[u - 0.03 * sc, v + 0.82 * sc], [u, v + 0.95 * sc], [u + 0.03 * sc, v + 0.82 * sc]] },
    { col: '#eef0f6', p: up ? [[u + 0.12 * sc, v + 0.55 * sc], [u + 0.2 * sc, v + 1.35 * sc], [u + 0.24 * sc, v + 1.34 * sc], [u + 0.16 * sc, v + 0.54 * sc]] : [[u + 0.12 * sc, v + 0.5 * sc], [u + 0.5 * sc, v + 1.05 * sc], [u + 0.53 * sc, v + 1.02 * sc], [u + 0.15 * sc, v + 0.47 * sc]] }
  ];
  const GLASS = {
    war: [
      ...rose(0, 2.75, 0.38),
      ...knightGlass(-0.6, 0.42, 1, '#d23a2e'),
      { col: '#4a2a5a', p: [[0.38, 0.42], [0.84, 0.42], [0.78, 1.16], [0.44, 1.16]] }, { col: '#5a3470', p: circ(0.61, 1.3, 0.14, 10) },
      { col: '#e8dcc0', p: [[0.5, 1.38], [0.34, 1.66], [0.54, 1.44]] }, { col: '#e8dcc0', p: [[0.72, 1.38], [0.88, 1.66], [0.68, 1.44]] }, { col: '#ffd040', p: circ(0.61, 1.3, 0.04, 6) },
      { col: '#d23a2e', p: [[-0.96, 1.86], [-0.74, 2.16], [-0.34, 2.14], [-0.16, 2.0], [-0.42, 1.94], [-0.62, 1.78]] }, { col: '#f2c94c', p: circ(-0.42, 2.06, 0.035, 6) },
      { col: '#2f63d0', p: [[-0.2, 0.08], [0.18, 0.08], [0.22, 0.3], [-0.16, 0.32]] }, { col: '#c8ccd6', p: circ(0.24, 0.32, 0.12, 10) },
      { col: '#e05a98', p: [[0.46, 1.86], [0.92, 1.86], [0.88, 2.02], [0.5, 2.04]] }, { col: '#c8ccd6', p: [[0.5, 2.04], [0.88, 2.02], [0.8, 2.12], [0.56, 2.12]] },
      { col: '#2a1838', lift: 1, p: [[0.08, 2.24], [0.62, 2.12], [0.48, 2.34], [0.86, 2.48], [0.4, 2.44], [0.3, 2.66], [0.18, 2.42]] }, { col: '#9a5ac8', lift: 1, p: circ(0.36, 2.36, 0.05, 8) }
    ],
    dawn: [
      ...rose(0, 2.75, 0.42),
      ...knightGlass(-0.55, 0.42, 0.95, '#2f63d0', 1), ...knightGlass(0, 0.42, 1.05, '#d23a2e', 1), ...knightGlass(0.55, 0.42, 0.95, '#e05a98', 1),
      { col: '#d23a2e', p: [[-0.9, 1.95], [-0.7, 2.18], [-0.36, 2.14], [-0.26, 2.0], [-0.5, 1.94]] },
      { col: '#2f63d0', p: [[0.28, 1.92], [0.62, 1.9], [0.78, 2.04], [0.5, 2.18], [0.32, 2.08]] },
      { col: '#e05a98', p: [[-0.36, 1.5], [0.36, 1.5], [0.3, 1.64], [-0.3, 1.64]] }
    ]
  };
  // map: (u, v) -> screen point or null. o: lit (0 to 1), scene, lift (the Druidon ship rising out of the picture),
  // lead (line width), light (a tint for the light behind the glass), frame (stone tracery width).
  function glass(c, map, t, o = {}) {
    const lit = o.lit ?? 1, lw = o.lead ?? 2, lt = o.light || '#fff0d0';
    const edge = ARCH_EDGE.map(([u, v]) => map(u, v));
    if (edge.some(p => !p)) return;
    c.save(); c.beginPath(); edge.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.clip();
    c.fillStyle = '#0c0a10'; c.fill();
    for (const p of PANES) {
      const q = p.q.map(([u, v]) => map(u, v)); if (q.some(x => !x)) continue;
      const sh = 0.5 + 0.5 * sin(t * 0.7 + p.ctr[0] * 3 + p.ctr[1] * 2), col = lit > 0.5 ? tint(p.col, lt, 0.12 * lit * sh) : deep(p.col, (1 - lit) * 0.7);
      poly(c, q, fade(c, q[0][0], q[0][1], q[2][0], q[2][1], light(col, 0.22 * lit), col, deep(col, 0.25)), rgba('#141210', 0.95), lw);
    }
    for (const s of GLASS[o.scene || 'war']) {
      if (s.lift && (o.lift || 0) >= 1.6) continue;
      const q = s.p.map(([u, v]) => map(u, v + (s.lift ? (o.lift || 0) : 0))); if (q.some(x => !x)) continue;
      const col = lit > 0.5 ? tint(s.col, lt, 0.1 * lit) : deep(s.col, (1 - lit) * 0.7);
      poly(c, q, fade(c, q[0][0], q[0][1], q[floor(q.length / 2)][0], q[floor(q.length / 2)][1], light(col, 0.3 * lit), col, deep(col, 0.3)), rgba('#141210', 0.95), lw * 1.2);
      if (s.sun && lit > 0) { const cc = map(0, 2.75), ce = map(0.4, 2.75); if (cc && ce) add(c, () => glow(c, cc[0], cc[1], abs(ce[0] - cc[0]) * 2.6, gold, 0.4 * lit)); }
    }
    // the light behind the glass: a soft bloom through the middle
    if (lit > 0) { const m = map(0, 1.4), r = abs(map(1, 1.4)[0] - m[0]); add(c, () => { glow(c, m[0], m[1], r * 2.2, lt, 0.18 * lit); }); }
    c.restore();
    // stone tracery round the arch and the mullions
    const fw = o.frame ?? lw * 4;
    line(c, edge.concat([edge[0]]), stoneD, fw * 1.6); line(c, edge.concat([edge[0]]), stone, fw); line(c, edge.slice(2, edge.length).map(p => [p[0] - fw * 0.2, p[1] - fw * 0.2]), rgba(stoneH, 0.5), fw * 0.3);
    for (const u of [-0.34, 0.34]) { const a = map(u, 0), b = map(u, ARCH + 0.2); if (a && b) { line(c, [a, b], stoneD, fw * 0.9); line(c, [a, b], stone, fw * 0.55); } }
  }

  // ---- The great hall of the temple (world units: x east, y up, z toward the window). ----
  const HW = 760, CX = 470, CR = 46, CH = 1150, WALLH = 1750, VAULT = 2050;
  const COLZ = [200, 600, 1000, 1400, 1800, 2200, 2600];
  const WZ = 3200, WW = 290, WY0 = 560, DOORZ = -260;
  const RB = [0, 0, 2300], RH = 700;
  const wmap = P => (u, v) => { const q = P.proj([u * WW, WY0 + v * WW, WZ]); return q ? [q[0], q[1]] : null; };
  const colourOf = (night, dawn, d) => tint(night, dawn, d);
  // o: dawn 0 (moonlit) to 1 (sunrise), lit (window), candles (0 to 1), scene (the window's picture), lift.
  function hall(b, c, P, X, Y, t, o = {}) {
    const d = o.dawn || 0, lt = colourOf('#9ab4ff', '#ffd8a0', d), items = [];
    // the vault: a dark gradient behind everything
    b.fillStyle = fade(b, 0, -Y, 0, Y, colourOf('#060812', '#1a1410', d), colourOf('#10142a', '#2a2018', d), colourOf('#1a1e30', '#3a2c20', d)); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    // far wall, with the window in it
    const wallCol = colourOf('#2a3048', '#6a5a44', d);
    sface(b, P, [[-HW, 0, WZ], [HW, 0, WZ], [HW, VAULT, WZ], [-HW, VAULT, WZ]], q => vfade(b, q, deep(wallCol, 0.2), wallCol, deep(wallCol, 0.5)));
    const sv = P.proj([0, WY0 + 1.4 * WW, WZ]);
    if (sv) add(b, () => glow(b, sv[0], sv[1], WW * 2.4 * P.f / sv[2], lt, 0.22 * (o.lit ?? 1)));
    glass(b, wmap(P), t, { lit: o.lit ?? 1, scene: o.scene, lift: o.lift, light: lt, lead: max(0.8, 2.2 * P.f / (WZ - P.pos[2])), frame: max(2, 22 * P.f / (WZ - P.pos[2])) });
    // side walls with tall lancets
    for (const sd of [-1, 1]) {
      sface(b, P, [[sd * HW, 0, DOORZ], [sd * HW, 0, WZ], [sd * HW, WALLH, WZ], [sd * HW, WALLH, DOORZ]], q => vfade(b, q, deep(wallCol, 0.35), deep(wallCol, 0.1), deep(wallCol, 0.55)));
      for (let z = 400; z <= 2400; z += 800) {
        const pts = [[sd * (HW - 2), 700, z - 70], [sd * (HW - 2), 700, z + 70], [sd * (HW - 2), 1250, z + 70], [sd * (HW - 2), 1350, z], [sd * (HW - 2), 1250, z - 70]];
        sface(b, P, pts, q => vfade(b, q, deep(lt, 0.2), lt, light(lt, 0.4)), rgba('#141210', 0.9), 2);
      }
    }
    // the floor: stone tiles, a runner down the middle, light pools
    for (let i = 0; i < 8; i++) for (let k = 0; k < 18; k++) {
      const x0 = -HW + i * 190, z0 = DOORZ + k * 192, tone = (i + k) % 2 ? 0.0 : 0.12;
      const cl = deep(colourOf('#3a4058', '#8a7a62', d), 0.15 + tone + 0.25 * noise(i * 7 + k * 3));
      sface(b, P, [[x0, 0, z0], [x0 + 190, 0, z0], [x0 + 190, 0, z0 + 192], [x0, 0, z0 + 192]], cl, rgba('#0a0a0c', 0.6), 1);
    }
    sface(b, P, [[-120, 1, DOORZ], [120, 1, DOORZ], [120, 1, 2620], [-120, 1, 2620]], q => vfade(b, q, olive, deep(olive, 0.3), deep(olive, 0.65)));
    for (const sx of [-110, 110]) seg(b, P, [sx, 2, DOORZ], [sx, 2, 2620], rgba(gold, 0.7), 2);
    // coloured light from the window across the floor
    if ((o.lit ?? 1) > 0.05) TEAM.forEach((m, j) => { const q = P.proj([(j - 1) * 220, 0, WZ - 900 + j * 80]); if (q) add(b, () => pool(b, q[0], q[1], 300 * P.f / q[2], 70 * P.f / q[2], m.g, 0.28 * (o.lit ?? 1))); });
    // ribs of the vault: transverse arches over each pair of columns, side arches between them
    for (const z of COLZ.concat([3000])) {
      const pts = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * PI; pts.push(P.proj([CX * cos(a), CH + 560 * sin(a), z])); }
      const run = pts.filter(Boolean).map(q => [q[0], q[1]]); if (run.length > 1) { line(b, run, rgba(deep(stone, 0.5), 0.9), max(1, 26 * P.f / (z - P.pos[2] + 1))); line(b, run, rgba(colourOf('#7a7c88', stoneH, d), 0.35), max(0.6, 8 * P.f / (z - P.pos[2] + 1))); }
    }
    // columns, the altar and candles go into the painter's list
    for (const z of COLZ) for (const sd of [-1, 1]) items.push({ d: depthKey(P, [sd * CX, 400, z]), draw: () => column(b, c, P, sd * CX, z, t, d, o) });
    items.push({ d: depthKey(P, [0, 80, 2750]), draw: () => altar(b, P, d) });
    // dust hanging in the air, catching the light
    motes(c, X, Y, t, 90, colourOf('#b8c8ff', '#ffe0b0', d), 0.35, 11, { dir: -0.3 });
    return items;
  }
  function column(b, c, P, x, z, t, d, o) {
    const B = P.proj([x, 0, z]), T = P.proj([x, CH, z]); if (!B || !T) return;
    const rb = CR * P.f / B[2], rt = CR * P.f / T[2], litSide = x < 0 ? 1 : -1, base = colourOf('#5a6078', '#b4a48a', d);
    poly(b, [[B[0] - rb, B[1]], [B[0] + rb, B[1]], [T[0] + rt, T[1]], [T[0] - rt, T[1]]], fade(b, B[0] - rb * litSide, B[1], B[0] + rb * litSide, B[1], deep(base, 0.6), base, light(base, 0.3)));
    for (let k = 1; k < 4; k++) { const u = k / 4 - 0.5; line(b, [[lerp(B[0], B[0], 0) + u * rb * 2, B[1]], [T[0] + u * rt * 2, T[1]]], rgba(deep(base, 0.5), 0.35), max(0.5, rb * 0.06)); }
    for (const [yy, w, h] of [[CH, 1.5, 50], [0, 1.4, 40]]) {
      const q0 = P.proj([x, yy + (yy ? 0 : h), z]), q1 = P.proj([x, yy + (yy ? h : 0), z]); if (!q0 || !q1) continue;
      const r0 = CR * w * P.f / q0[2]; poly(b, [[q0[0] - r0, q0[1]], [q0[0] + r0, q0[1]], [q1[0] + r0, q1[1]], [q1[0] - r0, q1[1]]], fade(b, q0[0] - r0, q0[1], q0[0] + r0, q0[1], deep(base, 0.5), light(base, 0.15), deep(base, 0.3)));
    }
    // a candle on the column's inner face
    const cn = o.candles ?? 1, idx = COLZ.indexOf(z) + (x > 0 ? 7 : 0), on = clamp(cn * 14 - idx * 0.7, 0, 1);
    const cq = P.proj([x - Math.sign(x) * (CR + 10), 170, z]);
    if (cq) {
      const s = P.f / cq[2];
      line(b, [[cq[0], cq[1]], [cq[0], cq[1] + 40 * s]], '#2a2420', max(1, 4 * s));
      if (on > 0) { const fl = 0.85 + 0.15 * noise(floor(t * 8) + idx) * 0 + 0.12 * sin(t * 5.3 + idx * 1.7); add(c, () => { glow(c, cq[0], cq[1] - 8 * s, 90 * s, '#ffb860', 0.45 * on * fl); bloom(c, cq[0], cq[1] - 6 * s, 8 * s, '#ffd890', 0.8 * on); }); }
    }
  }
  function altar(b, P, d) {
    const z0 = 2650, z1 = 2850, h = 170, w = 230, col = colourOf('#4a4c56', '#b8a88c', d);
    for (const sd of [-1, 1]) if (P.pos[0] * sd > w) sface(b, P, [[sd * w, 0, z0], [sd * w, 0, z1], [sd * w, h, z1], [sd * w, h, z0]], deep(col, 0.35));
    if (P.pos[1] > h) sface(b, P, [[-w, h, z0], [w, h, z0], [w, h, z1], [-w, h, z1]], light(col, 0.2));
    if (P.pos[2] < z0) sface(b, P, [[-w, 0, z0], [w, 0, z0], [w, h, z0], [-w, h, z0]], q => vfade(b, q, deep(col, 0.4), col, light(col, 0.1)));
    seg(b, P, [-w, h, z0], [w, h, z0], rgba(gold, 0.8), 2);
  }
  // The entrance wall seen from inside, with the great door open on the sky (reverse shots). Draws the opening's
  // outside first (outside(b, rect)), then the wall around it.
  function doorWall(b, c, P, X, Y, t, d, outside) {
    const dz = DOORZ;
    const op = [[-300, 0, dz], [300, 0, dz], [300, 820, dz]]; for (let i = 1; i <= 12; i++) { const a = lerp(0, 1.15, i / 12); op.push([-180 + 480 * cos(a), 820 + 480 * sin(a) * 0.75, dz]); }
    for (let i = 12; i >= 0; i--) { const a = lerp(0, 1.15, i / 12); op.push([180 - 480 * cos(a), 820 + 480 * sin(a) * 0.75, dz]); }
    const holeQ = op.map(p => P.proj(p)); if (holeQ.some(q => !q)) return null;
    const hole = holeQ.map(q => [q[0], q[1]]);
    b.save(); b.beginPath(); hole.forEach((p, i) => i ? b.lineTo(p[0], p[1]) : b.moveTo(p[0], p[1])); b.closePath(); b.clip();
    outside(b, hole);
    b.restore();
    const wallCol = colourOf('#2a2c34', '#6a5a44', d), W = [[-HW, 0, dz], [HW, 0, dz], [HW, VAULT, dz], [-HW, VAULT, dz]].map(p => P.proj(p));
    if (W.every(Boolean)) {
      b.save(); b.beginPath(); W.forEach((q, i) => i ? b.lineTo(q[0], q[1]) : b.moveTo(q[0], q[1])); b.closePath();
      hole.slice().reverse().forEach((p, i) => i ? b.lineTo(p[0], p[1]) : b.moveTo(p[0], p[1])); b.closePath();
      b.fillStyle = fade(b, 0, -Y, 0, Y, deep(wallCol, 0.4), wallCol, deep(wallCol, 0.6)); b.fill('evenodd'); b.restore();
    }
    line(b, hole, stoneD, 14 * P.f / (abs(dz - P.pos[2]) + 1)); line(b, hole, rgba(stone, 0.8), 6 * P.f / (abs(dz - P.pos[2]) + 1));
    return hole;
  }

  // ---- Outdoors: a sky that warms with the dawn, ranges of hills in parallax, mist, the temple on its crag. ----
  function sky(b, X, Y, hz, d, o = {}) {
    b.fillStyle = fade(b, 0, -Y * 1.2, 0, hz + 40, colourOf('#0a0e22', '#3a5a9a', d), colourOf('#1a1a40', '#d88a5a', d), colourOf('#3a2a4a', '#ffd8a0', d)); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, hz + Y * 1.8 + 60);
    if (o.sun != null) { const sx = o.sun, sy = hz - 40 - 220 * d; add(b, () => { bloom(b, sx, sy, 90, '#fff0c0', 0.5 * d + 0.1); glow(b, sx, sy, X * 1.4, '#ffb070', 0.3 * d); }); }
    if (o.stars) { b.fillStyle = rgba(white, 0.7 * o.stars); for (let i = 0; i < 160; i++) { const x = (noise(i * 3.1) - 0.5) * X * 3.4, y = -Y * 1.2 + noise(i * 7.7) * (hz + Y); b.fillRect(x, y, 1.4 + noise(i) * 1.2, 1.4 + noise(i) * 1.2); } }
  }
  const RIDGE = Array.from({ length: 6 }, (_, k) => Array.from({ length: 64 }, (_, i) => 0.35 * noise(i * 0.9 + k * 50) + 0.25 * noise(i * 0.31 + k * 13) + 0.4 * (0.5 + 0.5 * sin(i * 0.23 + k))));
  // layers far to near: off (scroll in screen units at layer 0), hz the horizon
  function ridges(b, X, Y, hz, d, off, layers = [0, 1, 2], hgt = 1, o = {}) {
    for (const k of layers) {
      const sp = 0.25 + k * 0.4, hh = (90 + k * 60) * hgt, base = hz + k * 34 * hgt, col = tint(colourOf('#2a2c4a', '#9a8aa0', d), colourOf('#0c1210', '#2a3020', d), k / 3);
      const R = RIDGE[k % 6], pts = [], step = X * 3.6 / 40;
      for (let i = 0; i <= 41; i++) { const x = -X * 1.8 + i * step, f = (x + off * sp) / step, ii = floor(f), u = frac(f); const v = lerp(R[((ii % 64) + 64) % 64], R[(((ii + 1) % 64) + 64) % 64], ease(u)); pts.push([x, base - v * hh]); }
      poly(b, [[-X * 1.8, Y * 1.8], ...pts, [X * 1.8, Y * 1.8]], fade(b, 0, base - hh, 0, base + 60, light(col, 0.12), col, deep(col, 0.4)));
      if (o.mist !== false) { b.fillStyle = fade(b, 0, base - 30, 0, base + 40, rgba(colourOf('#8a9ac8', '#ffe0c0', d), 0), rgba(colourOf('#8a9ac8', '#ffe0c0', d), 0.22), rgba(colourOf('#8a9ac8', '#ffe0c0', d), 0)); b.fillRect(-X * 1.8, base - 30, X * 3.6, 70); }
    }
  }
  function mist(c, X, y, t, a, col, seed = 0, h = 120) {
    for (let i = 0; i < 9; i++) { const x = ((noise(i + seed) * 3.6 - 1.8) * X + t * (14 + noise(i + seed + 4) * 20)) % (X * 3.6); const xx = (x < -X * 1.8 ? x + X * 3.6 : x); glow(c, xx, y + (noise(i + seed + 2) - 0.5) * h, X * 0.5 + noise(i + seed + 5) * X * 0.3, col, a * (0.5 + 0.5 * noise(i + seed + 9))); }
  }
  // The temple: a stone hall on its crag with two towers and a pointed window that glows.
  function temple(b, x, y, s, d, lit, t) {
    const col = colourOf('#2a2c38', '#8a7458', d), rock = colourOf('#14161c', '#3a3024', d);
    poly(b, [[x - 380 * s, y + 400 * s], [x - 300 * s, y + 40 * s], [x - 180 * s, y + 10 * s], [x + 200 * s, y + 6 * s], [x + 330 * s, y + 60 * s], [x + 420 * s, y + 420 * s]], fade(b, x, y, x, y + 400 * s, light(rock, 0.15), rock, deep(rock, 0.5)));
    const wall = (pts) => poly(b, pts.map(([u, v]) => [x + u * s, y + v * s]), fade(b, x - 200 * s, y, x + 200 * s, y, light(col, 0.25), col, deep(col, 0.45)), rgba(deep(col, 0.7), 0.8), max(1, 2 * s));
    wall([[-170, 10], [170, 10], [170, -160], [0, -300], [-170, -160]]);
    for (const sd of [-1, 1]) { wall([[sd * 150, 10], [sd * 250, 10], [sd * 250, -330], [sd * 200, -420], [sd * 150, -330]]); poly(b, [[x + sd * 200 * s, y - 420 * s], [x + sd * 196 * s, y - 470 * s], [x + sd * 204 * s, y - 470 * s]], gold); }
    const win = [[-46, -10], [46, -10], [46, -150], [0, -215], [-46, -150]].map(([u, v]) => [x + u * s, y + v * s]);
    poly(b, win, fade(b, x, y - 215 * s, x, y, light(colourOf('#9ab4ff', '#ffd8a0', d), 0.3 * lit), deep(colourOf('#6a7ab0', '#ffb070', d), 1 - lit), deep(colourOf('#3a4a80', '#c87040', d), 0.6)));
    if (lit > 0) add(b, () => glow(b, x, y - 100 * s, 260 * s, colourOf('#9ab4ff', '#ffc080', d), 0.35 * lit));
    for (const sd of [-1, 1]) poly(b, [[x + sd * 190 * s, y - 200 * s], [x + sd * 210 * s, y - 200 * s], [x + sd * 210 * s, y - 260 * s], [x + sd * 200 * s, y - 276 * s], [x + sd * 190 * s, y - 260 * s]], rgba(colourOf('#9ab4ff', '#ffc080', d), 0.6 * lit + 0.1));
  }
  // dust motes in a beam, drifting
  function motes(c, X, Y, t, n, col, a, seed = 0, o = {}) {
    c.fillStyle = rgba(col, a);
    for (let i = 0; i < n; i++) {
      const u = noise(i * 1.7 + seed), v = noise(i * 2.3 + seed + 1), sp = 6 + noise(i + seed + 2) * 18;
      const x = (u * 3.6 - 1.8) * X * (o.w || 1) + sin(t * 0.3 + i) * 20 + (o.dx || 0) * t, y = ((v * 3.6 - 1.8) * Y + t * sp * (o.dir || 1)) % (Y * 3.6);
      const yy = y < -Y * 1.8 ? y + Y * 3.6 : y > Y * 1.8 ? y - Y * 3.6 : y;
      const r = 0.8 + noise(i + seed + 3) * 1.8; c.fillRect(x, yy, r, r);
    }
  }

  // ---- Drawn bits shared by the acts ----
  function darkStar(c, x, y, s, dir, t, a = 1) {
    if (a <= 0) return;
    const bx = -cos(dir), by = -sin(dir);
    add(c, () => {
      for (let i = 0; i < 46; i++) { const u = i / 46, j = (noise(i + 70) - 0.5) * 26 * s * u; glow(c, x + bx * u * 420 * s - by * j, y + by * u * 420 * s + bx * j, (34 - 24 * u) * s, i % 3 ? druH : '#5a2a80', 0.34 * a * (1 - u)); }
      for (let i = 0; i < 24; i++) { const u = frac(noise(i + 90) + t * 0.9), j = (noise(i + 91) - 0.5) * 60 * s; disc(c, x + bx * u * 300 * s - by * j, y + by * u * 300 * s + bx * j, 1.6 * s * (1 - u) + 0.5, rgba(ember, 0.7 * a * (1 - u))); }
      glow(c, x, y, 90 * s, druH, 0.4 * a);
    });
    disc(c, x, y, 13 * s, fade(c, x - 10 * s, y - 10 * s, x + 10 * s, y + 10 * s, '#4a3060', '#160a20', '#050208'));
    ring(c, x, y, 13 * s, rgba(druH, 0.8 * a), 1.5 * s);
  }
  function crackGlow(c, P, cx, cz, r, a, t, col = ember) {
    if (a <= 0) return;
    for (let k = 0; k < 9; k++) {
      const an = k / 9 * tau + noise(k + 5) * 0.4; let p = [cx, 1, cz]; const run = [];
      for (let s = 0; s <= 5; s++) { const q = P.proj(p); if (q) run.push([q[0], q[1]]); const d = r * (0.25 + 0.2 * noise(k * 5 + s)); p = [p[0] + cos(an + (noise(k * 3 + s) - 0.5) * 0.8) * d, 1, p[2] + sin(an + (noise(k * 3 + s) - 0.5) * 0.8) * d]; }
      if (run.length > 1) add(c, () => { line(c, run, rgba(col, 0.35 * a), 9); line(c, run, rgba(light(col, 0.5), 0.85 * a), 2.5); });
    }
    const q = P.proj([cx, 0, cz]); if (q) add(c, () => pool(c, q[0], q[1], r * 1.6 * P.f / q[2], r * 0.5 * P.f / q[2], col, 0.4 * a));
  }
  // the courtyard in front of the temple: stone paving, the facade with its glowing door, hills beyond
  function courtyard(b, P, X, Y, t, d, o = {}) {
    sky(b, X, Y, P.horizon, d, { sun: o.sun ?? X * 0.5 });
    ridges(b, X, Y, P.horizon, d, P.pos[0] * 0.2, [0, 1], 1.2);
    sface(b, P, [[-6000, 0, -800], [6000, 0, -800], [6000, 0, 9000], [-6000, 0, 9000]], q => vfade(b, q, colourOf('#4a4a54', '#a08a6e', d), colourOf('#34343c', '#7a6852', d), colourOf('#22222a', '#4a3e32', d)));
    for (let i = -6; i <= 6; i++) seg(b, P, [i * 220, 1, -400], [i * 220, 1, 2400], rgba('#000000', 0.25), 1.2);
    for (let k = -1; k < 12; k++) seg(b, P, [-1400, 1, k * 220], [1400, 1, k * 220], rgba('#000000', 0.22), 1.2);
    const col = colourOf('#3a3c48', '#a89070', d), F0 = 2500;
    sface(b, P, [[-1300, 0, F0], [1300, 0, F0], [1300, 1100, F0], [0, 1600, F0], [-1300, 1100, F0]], q => vfade(b, q, deep(col, 0.3), col, light(col, 0.15)), rgba(deep(col, 0.7), 0.8), 2);
    for (let s = 0; s < 4; s++) sface(b, P, [[-520 + s * 30, 0, F0 - 240 + s * 60], [520 - s * 30, 0, F0 - 240 + s * 60], [520 - s * 30, 40 + s * 40, F0 - 240 + s * 60], [-520 + s * 30, 40 + s * 40, F0 - 240 + s * 60]], q => vfade(b, q, deep(col, 0.45), deep(col, 0.2), light(col, 0.1)));
    const dr = [[-170, 160, F0 - 2], [170, 160, F0 - 2], [170, 560, F0 - 2], [0, 760, F0 - 2], [-170, 560, F0 - 2]];
    sface(b, P, dr, q => vfade(b, q, colourOf('#ffb860', '#ffd890', d), colourOf('#8a5a30', '#c88a50', d), '#2a1a10'));
    const dq = P.proj([0, 460, F0]); if (dq) add(b, () => glow(b, dq[0], dq[1], 700 * P.f / dq[2], '#ffb060', 0.25));
    for (const sd of [-1, 1]) { const w = [[sd * 700, 600, F0 - 2], [sd * 860, 600, F0 - 2], [sd * 860, 1000, F0 - 2], [sd * 780, 1100, F0 - 2], [sd * 700, 1000, F0 - 2]]; sface(b, P, w, colourOf('#6a7ab0', '#ffc070', d)); }
  }

  // ================================= ACT 1: The Knighting (53 s) =================================
  // A tall stained-glass window shows the old war of knights and dragons against the Druidon, and its coloured light
  // falls across the key; in the glass the Druidon ship climbs away to the stars, and today a dark star falls; in the
  // great hall three young knights kneel and an old blade touches each shoulder; two cloaked figures watch from a far
  // ridge and turn away; three stone dragons in their alcoves open glowing eyes as the dust slides off; close on the
  // Ryusoul Ken, a soul stone clicks into the guard and the hilt pumps ("KENZEN!"); the three change, plate by plate,
  // visors last; in the courtyard a Minosaur climbs out of the ground with soldiers behind it, the key's crest glows in
  // answer and three soul stones fly from the swords into the key's marks.
  function a1Window(b, c, t, S) {
    const { X, Y, wide } = S, u = ease(phase(t, 0, 9.6)), sc = (wide ? Y * 0.66 : X * 0.98) * lerp(1, 1.1, u);
    const ox = lerp(-0.08, 0.06, u) * sc, oy = Y * 1.02 + u * sc * 0.55;
    const map = (uu, vv) => [ox + uu * sc, oy - vv * sc];
    b.fillStyle = fade(b, 0, -Y, 0, Y, '#14120e', '#0c0a08', '#050404'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    for (let i = 0; i < 26; i++) { const yy = -Y + i * Y / 13; line(b, [[-X * 1.8, yy], [X * 1.8, yy]], rgba('#2a2418', 0.5), 1.2); for (let k = 0; k < 14; k++) { const xx = -X * 1.8 + (k + (i % 2) * 0.5) * X * 3.6 / 14; line(b, [[xx, yy], [xx, yy + Y / 13]], rgba('#2a2418', 0.4), 1); } }
    const lit = lightUp(t, 0.4, 3.6);
    glass(b, map, t, { lit, scene: 'war', light: '#ffe8c8', lead: 2.6, frame: 18 });
    // its light, coloured by the glass, falls across the room and the key
    if (lit > 0) TEAM.forEach((m, j) => { const p = map((j - 1) * 0.55, 1.0); shafts(c, p[0], p[1], { angle: PI * 0.75 + (j - 1) * 0.08, spread: 0.25, length: hypot(X, Y) * 1.6, n: 3, width: 260, col: m.g, a: 0.2 * lit, t, seed: j * 11, motes: 30 }); });
    if (lit > 0) { const p = map(0, 2.75); shafts(c, p[0], p[1], { angle: PI * 0.72, spread: 0.4, length: hypot(X, Y) * 1.8, n: 5, width: 320, col: '#ffe0a0', a: 0.16 * lit, t, seed: 4, motes: 50 }); }
    return { tint: lit };
  }
  function a1Exile(b, c, t, S) {
    const { X, Y, wide } = S, sc = (wide ? Y * 0.9 : X * 1.25), oy = Y * 0.15 + 2.45 * sc - (t - 9.6) * 12, ox = -0.25 * sc;
    const map = (uu, vv) => [ox + uu * sc, oy - vv * sc], lift = rise(t, 9.9, 12.3) * 1.7, gone = lightUp(t, 12.2, 13.6);
    // today: the dawn sky over the hills, where the dark star falls
    const hz = Y * 0.45;
    sky(b, X, Y, hz, 0.25, { sun: -X * 0.4, stars: 0.6 });
    ridges(b, X, Y, hz, 0.25, (t - 9.6) * 30, [0, 1, 2], 1.1);
    const fu = phase(t, 12.8, 15.4);
    if (fu > 0) {
      const p0 = [X * 1.2, -Y * 0.95], p1 = [-X * 0.25, hz - 20], p = curve(p0, [X * 0.4, -Y * 0.6], p1, ease(fu)), pn = curve(p0, [X * 0.4, -Y * 0.6], p1, ease(min(1, fu + 0.02)));
      darkStar(c, p[0], p[1], lerp(1.4, 0.7, fu), atan2(pn[1] - p[1], pn[0] - p[0]), t, 1 - rise(t, 14.8, 15.4));
      const land = lightUp(t, 14.9, 16); if (land > 0) add(c, () => glow(c, p1[0], p1[1], X * 0.8, druH, 0.3 * land));
    }
    // then: the window, fading into today
    if (gone < 1) {
      b.save(); b.globalAlpha *= 1 - gone;
      b.fillStyle = '#0c0a08'; b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
      glass(b, map, t, { lit: 1, scene: 'war', light: '#ffe8c8', lead: 3.2, frame: 24, lift });
      b.restore();
      // the ship's light as it climbs out of the picture
      const sp = map(0.36, 2.36 + lift); if (lift > 0 && lift < 1.6) add(c, () => glow(c, sp[0], sp[1], sc * 0.4, druH, 0.4 * (1 - gone)));
    }
    return {};
  }
  // the rite: three knights kneel before the elder at the altar, and his blade touches each shoulder in turn
  const KNEEL = [[-190, 0, 2380], [0, 0, 2360], [190, 0, 2380]];   // left, middle, right
  const KN_OF = [1, 0, 2];                                            // which knight kneels where: blue, red, pink
  const TAP = [16.6, 18.4, 20.4];
  function a1Rite(b, c, t, S) {
    const { X, Y, wide } = S, u = rise(t, 15, 22.8);
    const P = aim(mix3([-300, 280, 1880], [-150, 230, 2040], u), mix3([20, 170, 2480], [50, 160, 2520], u), 0, { f: wide ? 640 : 720 });
    const items = hall(b, c, P, X, Y, t, { dawn: 0.38, lit: 0.85, candles: 1, scene: 'war' });
    const kOut = [null, null, null]; let eOut = null;
    KNEEL.forEach((pos, k) => {
      const j = KN_OF[k], tapped = rise(t, TAP[k], TAP[k] + 0.6);
      fig(items, F.knight[j], c, P, { x: pos[0], y: 0, z: pos[2], yaw: PI, out: o => { kOut[k] = o; } }, idle(blend(poses.kneel, { ...poses.kneel, head: [0.45, 0, 0] }, tapped), t, k, 0.5), t, { look: knightLook(j, 0) });
    });
    const elderPose = blend(poses.stand, { ...swordPose, armR: [1.45, 0, -0.1], foreR: [0.15, 0, 0] }, rise(t, 15.6, 16.4));
    fig(items, F.elder, c, P, { x: 0, y: 0, z: 2580, yaw: faceTo([0, 0, 2580], [0, 0, 2370]), out: o => { eOut = o; } }, idle(elderPose, t, 9, 0.6), t);
    paint(items);
    // the elder's blade travels between the three shoulders
    if (eOut && eOut.joints.handR) {
      const h = eOut.joints.handR, shoulder = k => kOut[k] && kOut[k].joints.armRStart ? [kOut[k].joints.armRStart[0], kOut[k].joints.armRStart[1] - 6] : null;
      let tip = [h[0] + 120, h[1] - 140];
      const seq = TAP.map((tt, k) => [tt, shoulder(k)]).filter(q => q[1]);
      for (let i = 0; i < seq.length; i++) {
        const [tt, sh] = seq[i], prev = i ? seq[i - 1][1] : [h[0] + 60, h[1] - 200];
        const go = rise(t, tt - 1.2, tt), lifted = curve(prev, [lerp(prev[0], sh[0], 0.5), min(prev[1], sh[1]) - 120], sh, go);
        if (t >= tt - 1.2) tip = lifted;
      }
      if (t > TAP[2] + 0.8) tip = mix(tip, [h[0] + 30, h[1] - 220], rise(t, TAP[2] + 0.8, TAP[2] + 2));
      const ang = atan2(tip[1] - h[1], tip[0] - h[0]), len = hypot(tip[0] - h[0], tip[1] - h[1]);
      sword(c, h[0], h[1], ang, max(30, len), '#c8b890', t, { glow: 0.3 });
      // the title passes: a soft glow at each shoulder the blade touches
      TAP.forEach((tt, k) => { const g = gate(t, tt - 0.1, tt + 0.3, tt + 1.4, tt + 2.6), sh = shoulder(k); if (g > 0 && sh) add(c, () => { bloom(c, sh[0], sh[1], 34, TEAM[KN_OF[k]].g, 0.6 * g); }); });
    }
    const w = P.proj([-HW + 4, 1100, 1200]); if (w) shafts(c, w[0], w[1], { angle: PI * 0.35, spread: 0.3, length: Y * 1.6, n: 5, width: 260, col: '#cfdcff', a: 0.14, t, seed: 3, motes: 60 });
    return {};
  }
  function a1Ridge(b, c, t, S) {
    const { X, Y, wide } = S, hz = Y * 0.18, u = rise(t, 22.6, 27.4), d = 0.38;
    sky(b, X, Y, hz, d, { sun: X * 0.15 });
    ridges(b, X, Y, hz, d, u * 60, [0, 1], 1.3);
    temple(b, wide ? -X * 0.42 : -X * 0.28, hz + 80, wide ? 0.85 : 0.7, d, 0.8, t);
    mist(c, X, hz + 140, t, 0.12, '#ffe0c0', 7, 160);
    // the far ridge on the right, with the two on it
    const gy = hz + 120 + Y * 0.08, ridge = [];
    for (let i = 0; i <= 20; i++) { const x = lerp(X * 0.05, X * 1.8, i / 20); ridge.push([x, gy + 30 * noise(i * 0.7 + 3) + (i < 3 ? (3 - i) * 50 : 0)]); }
    poly(b, [[X * 0.05, Y * 1.8], ...ridge, [X * 1.8, Y * 1.8]], fade(b, 0, gy, 0, Y, '#2a2430', '#16121a', '#08060a'));
    line(b, ridge, rgba('#ffc890', 0.35), 2);
    const P = flat(1400, gy + 8), turn = rise(t, 24.4, 25.4), walk = phase(t, 25.4, 27.4);
    [0, 1].forEach(k => {
      const yaw = lerp(0.25 - k * 0.5, PI + 0.2 - k * 0.4, turn), z = 700 + walk * 1100, x = (wide ? 640 : 330) + k * 110 + walk * 60;
      const pose = walk > 0 ? cycle('walk', (t - 25.4) * 0.9 + k * 0.5) : idle(poses.stand, t, k * 3, 0.8);
      c.save(); c.globalAlpha *= 1 - rise(t, 26.4, 27.4);
      F.hood.draw(b, P, { x, y: 0, z, yaw }, pose, t);
      c.restore();
    });
    // the dawn behind them, so they read as shapes
    add(b, () => glow(b, (wide ? 640 : 330) * 1400 / 2100 + 50, gy - 60, 300, '#ffd8a8', 0.22));
    return {};
  }
  function a1Statues(b, c, t, S) {
    const { X, Y, wide } = S, u = rise(t, 27, 33.4), drift = lerp(-30, 30, u);
    b.fillStyle = fade(b, 0, -Y, 0, Y, '#1a1814', '#24201a', '#0c0a08'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    for (let i = 0; i < 30; i++) { const yy = -Y * 1.2 + i * 90; line(b, [[-X * 1.8, yy], [X * 1.8, yy]], rgba('#0a0806', 0.6), 2); for (let k = 0; k < 18; k++) { const xx = -X * 1.8 + (k + (i % 2) * 0.5) * 220 + drift * 0.6; line(b, [[xx, yy], [xx, yy + 90]], rgba('#0a0806', 0.45), 1.6); } }
    const KIND = ['tri', 'rex', 'ank'], at = wide ? [[-X * 0.62, Y * 0.42], [0, Y * 0.42], [X * 0.62, Y * 0.42]] : [[0, -Y * 0.5], [0, Y * 0.05], [0, Y * 0.6]];
    const aw = wide ? min(X * 0.58, 520) : X * 1.5, ah = wide ? Y * 1.1 : Y * 0.5, s = wide ? min(aw / 400, ah / 300) : min(aw / 420, ah / 300);
    KIND.forEach((kind, i) => {
      const [x0, y0] = at[i], x = x0 + drift, j = kind === 'rex' ? 0 : kind === 'tri' ? 1 : 2;
      const op = [[x - aw / 2, y0 + 20], [x + aw / 2, y0 + 20], [x + aw / 2, y0 - ah * 0.62]]; for (let k = 1; k <= 10; k++) { const a = k / 10; op.push([x + aw / 2 * cos(a * PI / 2), y0 - ah * 0.62 - ah * 0.38 * sin(a * PI / 2)]); } for (let k = 9; k >= 0; k--) { const a = k / 10; op.push([x - aw / 2 * cos(a * PI / 2), y0 - ah * 0.62 - ah * 0.38 * sin(a * PI / 2)]); }
      poly(b, op, fade(b, x, y0 - ah, x, y0, '#0a0908', '#15120e', '#1e1a14'));
      line(b, op.concat([op[0]]), '#3a342a', 14); line(b, op.concat([op[0]]), rgba(stone, 0.6), 5);
      add(b, () => glow(b, x, y0 - ah * 0.9, aw * 0.6, '#ffd8a0', 0.12));
      const wake = lightUp(t, 28.2 + i * 0.8, 31.2 + i * 0.6), eyeOn = lightUp(t, 29.0 + i * 0.9, 30.2 + i * 0.9);
      const sz = s * (kind === 'ank' ? 0.84 : kind === 'tri' ? 0.88 : 0.84), fx = kind === 'ank' ? -10 : kind === 'tri' ? -20 : 40;
      dragon(b, kind, x + fx * sz, y0, sz, t, { face: i === 2 ? -1 : 1, stone: 1 - 0.55 * wake, eye: eyeOn, crack: wake * (1 - 0.6 * rise(t, 31.8, 33)), head: -0.06 * wake, jaw: kind === 'rex' ? 0.3 * gate(t, 30.4, 31, 31.8, 32.6) : 0 });
      // dust slides off as they wake
      for (let q = 0; q < 70; q++) {
        const fu = frac(noise(q + i * 100) + (t - 28 - i * 0.8) * 0.35), dx = (noise(q + i * 100 + 1) - 0.5) * aw * 0.8, dy = -ah * 0.55 * noise(q + i * 100 + 2);
        if (t < 28 + i * 0.8) continue;
        const pa = (1 - fu) * min(1, (t - 28 - i * 0.8)) * (1 - rise(t, 32.4, 33.4));
        disc(c, x + dx + sin(fu * 6 + q) * 6, y0 + dy + fu * ah * 0.6, 1 + 2 * noise(q + 3), rgba('#d8cbb0', 0.5 * pa));
      }
      puffs(c, x, y0 - 4, aw * 0.12, phase(t, 28.4 + i * 0.8, 31.5 + i * 0.8), 20 + i * 7, '#8a806e');
    });
    return {};
  }
  // close on the Ryusoul Ken: the soul stone clicks in, the hilt pumps
  function a1Sword(b, c, t, S) {
    const { X, Y, wide } = S, u = rise(t, 33, 37.2), len = wide ? X * 1.25 : X * 1.55;
    b.fillStyle = fade(b, -X, -Y, X, Y, '#1a2410', '#0a0e08', '#030402'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    shafts(c, X * 0.6, -Y * 1.1, { angle: PI * 0.62, spread: 0.5, length: hypot(X, Y) * 2, n: 6, width: 280, col: '#fff0c8', a: 0.12, t, seed: 8, motes: 80 });
    const hx = -len * 0.35, hy = Y * 0.1 + lerp(16, -6, u), ang = lerp(-0.12, -0.06, u);
    const click = 34.7, pump = gate(t, 35.1, 35.35, 35.55, 35.9), lit = lightUp(t, click, click + 0.8);
    sword(c, hx, hy, ang, len, TEAM[0].g, t, { pump, lit, empty: t < click, glow: 0.5 * lightUp(t, 35.5, 36.6), shine: phase(t, 35.6, 36.8) });
    // the soul stone flies in and clicks into the guard
    const slot = [hx, hy], from = [-X * 1.3, -Y * 0.7], fu = phase(t, 33.4, click);
    if (t < click) { const p = curve(from, [slot[0] - 80, slot[1] - Y * 0.6], slot, ease(fu)); soul(c, p[0], p[1], lerp(46, len * 0.03, ease(fu)), TEAM[0].g, t, 1, { halo: 1, rot: (1 - fu) * 2 }); }
    const ck = phase(t, click, click + 1.1); if (ck > 0 && ck < 1) add(c, () => { ring(c, slot[0], slot[1], 10 + 120 * ease(ck), rgba(goldH, 0.7 * (1 - ck)), 3); for (let q = 0; q < 10; q++) { const a = q / 10 * tau + 0.2, r0 = 30 + 60 * ck; line(c, [[slot[0] + cos(a) * r0, slot[1] + sin(a) * r0], [slot[0] + cos(a) * (r0 + 18), slot[1] + sin(a) * (r0 + 18)]], rgba(goldH, 0.8 * (1 - ck)), 2.5); } });
    const lv = gate(t, 35.4, 35.8, 36.9, 37.4);
    if (lv > 0) { c.save(); c.globalAlpha *= lv; label(c, wide ? X * 0.15 : 0, -Y * 0.32, 'KENZEN!', wide ? 96 : 74, goldH); c.restore(); }
    const lc = gate(t, 33.2, 33.6, 34.4, 34.8); if (lc > 0) { c.save(); c.globalAlpha *= lc * 0.85; label(c, wide ? X * 0.15 : 0, -Y * 0.32, 'RYUSOUL CHANGE!', wide ? 54 : 40, white); c.restore(); }
    return {};
  }
  const CY = [[0, 0, 560], [-250, 0, 620], [250, 0, 620]];   // the three in the courtyard, by team (red, blue, pink)
  const J1 = [null, null, null];
  function a1Armour(b, c, t, S) {
    const { X, Y, wide } = S, u = rise(t, 36.8, 41.6);
    const P = aim(mix3([60, 150, 150], [-50, 165, 250], u), [0, 140, 620], 0, { f: wide ? 600 : 680 });
    courtyard(b, P, X, Y, t, 0.45);
    const items = [];
    TEAM.forEach((m, j) => {
      const ch = lightUp(t, 37.6 + j * 0.45, 39.8 + j * 0.45), vis = lightUp(t, 40.1 + j * 0.25, 40.9 + j * 0.25);
      const pose = track([[36.8, 'stand'], [37.3, { ...poses.henshin }, 1.6], [39.6, swordPose]], t);
      fig(items, F.knight[j], c, P, { x: CY[j][0], y: 0, z: CY[j][2], yaw: faceTo(CY[j], [P.pos[0], 0, P.pos[2]]), out: o => { J1[j] = o; } }, idle(pose, t, j * 2, 0.6), t, { look: knightLook(j, ch, vis) });
    });
    paint(items);
    TEAM.forEach((m, j) => {
      const o = J1[j]; if (!o) return;
      if (t > 39.4) heldSword(c, o, j, t, { a: rise(t, 39.4, 39.9), glow: 0.4 });
      // armour plates fly in to the body, one after another
      const parts = ['chest', 'armL', 'armR', 'legL', 'legR', 'shinL', 'shinR', 'hips', 'head'];
      parts.forEach((pn, q) => {
        const tgt = o.joints[pn + 'Start'] || o.joints[pn]; if (!tgt) return;
        const t0 = 37.4 + j * 0.45 + q * 0.26, fu = phase(t, t0, t0 + 0.9); if (fu <= 0 || fu >= 1) return;
        const an = noise(q * 7 + j) * tau, from = [tgt[0] + cos(an) * 420, tgt[1] + sin(an) * 420 - 100], p = curve(from, [lerp(from[0], tgt[0], 0.5), from[1] - 160], tgt, ease(fu)), r = 16 * (1 - 0.6 * fu);
        c.save(); c.translate(p[0], p[1]); c.rotate((1 - fu) * 4 + q);
        poly(c, [[-r, -r * 0.5], [0, -r * 0.8], [r, -r * 0.5], [r * 0.8, r * 0.6], [-r * 0.8, r * 0.6]], fade(c, 0, -r, 0, r, white, silver, '#5a6070'), gold, 1.4);
        c.restore();
        add(c, () => glow(c, p[0], p[1], 40, m.g, 0.4 * (1 - fu)));
      });
      const vis = gate(t, 40.0 + j * 0.25, 40.4 + j * 0.25, 40.9 + j * 0.25, 41.6 + j * 0.25), hd = o.joints.head;
      if (vis > 0 && hd) add(c, () => { bloom(c, hd[0], hd[1] + 6, 30, m.g, 0.6 * vis); });
    });
    return {};
  }
  // the courtyard from behind the three: the Minosaur climbs out of the ground with soldiers behind it
  const SOLD = Array.from({ length: 12 }, (_, i) => ({ x: (i % 6 - 2.5) * 260 + (noise(i) - 0.5) * 80, z: 2000 + floor(i / 6) * 260 + noise(i + 4) * 80, side: i % 2 ? 1 : -1, t0: 43 + noise(i + 9) * 2.4 }));
  function a1Mino(b, c, t, S) {
    const { X, Y, wide } = S, u = rise(t, 41.6, 50);
    const P = aim(mix3([240, 190, 120], [150, 240, 20], u), mix3([0, 380, 1500], [0, 440, 1500], u), 0, { f: wide ? 600 : 660 });
    courtyard(b, P, X, Y, t, 0.5);
    const rose = lightUp(t, 42, 45.2), items = [];
    crackGlow(b, P, 0, 1500, 360, gate(t, 41.8, 42.6, 46, 48), t);
    SOLD.forEach((s, i) => {
      const go = phase(t, s.t0, s.t0 + 3.4); if (go <= 0) return;
      const pos = { x: s.x + s.side * (1 - ease(go)) * 1400, y: 0, z: s.z - ease(go) * 300, yaw: faceTo([s.x, 0, s.z], [0, 0, 600]) };
      fig(items, F.soldier, c, P, pos, go < 1 ? cycle('walk', t * 1.1 + i * 0.37) : idle(poses.ready, t, i, 0.7), t);
    });
    const mPose = track([[42, 'stand'], [45.2, 'roar', 1.2], [47.4, 'ready']], t);
    fig(items, F.mino, c, P, { x: 0, y: -640 * (1 - rose), z: 1550, yaw: 0, scale: 3.2 }, idle(mPose, t, 7, 0.8), t);
    TEAM.forEach((m, j) => fig(items, F.knight[j], c, P, { x: CY[j][0], y: 0, z: CY[j][2], yaw: PI, out: o => { J1[j] = o; } }, idle(swordPose, t, j * 2, 0.6), t, { look: knightLook(j, 1, 0.6) }));
    paint(items);
    { const q = P.proj([0, 0, 1500]); if (q) puffs(c, q[0], q[1], 260 * P.f / q[2], phase(t, 42, 45.5), 40, '#6a5a50'); }
    const guards = TEAM.map((m, j) => { const o = J1[j]; return o ? heldSword(c, o, j, t, { glow: 0.3 + 0.4 * lightUp(t, 46.8, 47.6) }) : null; });
    return { guards };
  }

  async function charge({ rotor }) {
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc, rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('ryusoulger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, kz = wide ? 0.44 : 0.5, kHome = wide ? [-X + 170, -Y + 160] : [-X + 120, -Y + 150];
    const S = { X, Y, wide };
    const list = [[0, a1Window], [9.6, a1Exile, -Y * 0.2], [15, a1Rite], [22.6, a1Ridge], [27.2, a1Statues], [33, a1Sword, Y * 0.1], [36.8, a1Armour], [41.6, a1Mino]];
    const crestCalm = calm(0.7);

    await shoot(53000, safe('Act 1', (b, c, t) => {
      const enter = rise(t, 0, 2.4), kzNow = lerp(rect.width / 240 / k, kz, enter), kp = mix(start, kHome, enter);
      const res = shots(b, c, t, S, list) || {};
      // three soul stones fly from the guards of the three swords into the key's marks
      const marks = [0, 0, 0];
      if (res.guards) res.guards.forEach((gd, j) => {
        if (!gd) return;
        const m = MARKS.indexOf(j), fu = phase(t, 47.6 + m * 0.3, 48.9 + m * 0.3), to = markAt(kp, kzNow, m);
        if (fu > 0 && fu < 1) { const p = curve(gd.at, [lerp(gd.at[0], to[0], 0.3), min(gd.at[1], to[1]) - Y * 0.4], to, ease(fu)); soul(c, p[0], p[1], lerp(16, 8 * kzNow + 3, fu), TEAM[j].g, t, 1, { halo: 0.6, rot: fu * 3 }); }
      });
      MARKS.forEach((j, m) => { marks[m] = rise(t, 48.9 + m * 0.3, 49.3 + m * 0.3); });
      const keyA = 1 - rise(t, 52.2, 53), crest = crestCalm(t > 46.4 ? 1 : 0, t) * (t > 46 ? 1 : 0);
      keyLight(c, kp, kzNow, t, { marks, crest, tint: res.tint ? ['#ffd8a0', 0.35 * res.tint] : null, a: keyA });
      place(key, kp[0], kp[1], kzNow, 0, keyA);
      if (t > 52.2) full(c, X, Y, rgba(ink, 0.92 * rise(t, 52.2, 53)));
      // the reveal: the first shot opens out of the key's visor
      if (t < 2.2) {
        const rv = rise(t, 0.3, 2.2), hh = lerp(4, Y * 2.4, rv), ep = visorAt(kp, kzNow);
        c.save(); c.beginPath(); c.rect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6); c.rect(-X * 1.8, ep[1] - hh / 2, X * 3.6, hh); c.fillStyle = ink; c.fill('evenodd'); c.restore();
        add(c, () => { for (const sd of [-1, 1]) line(c, [[-X * 1.8, ep[1] + sd * hh / 2], [X * 1.8, ep[1] + sd * hh / 2]], rgba(goldH, 0.6 * (1 - rv)), 3); });
      }
    })).finished;
    if (rotor.isConnected && !reduced()) {
      const veil = pageLayer();
      svgEl('rect', { width: '100%', height: '100%', fill: ink }, veil);
      veil.animate([{ opacity: 0.92 }, { opacity: 0.92, offset: 0.5 }, { opacity: 0 }], { duration: 900 }).finished.then(() => veil.remove(), () => veil.remove());
    }
  }

  // ================================= ACT 2: The Road to the Temple (44 s) =================================
  // Set pieces, not a chase. The helmet finish rides on the tyrannosaur dragon's crown through a misty valley at dawn;
  // the three plant their blades and raise a dome of soul light, and the Minosaur's horns hit it while the finish
  // passes behind; a stone bridge over a gorge cracks and the triceratops dragon braces it from below as the finish
  // crosses; Druidon spears rain down and the ankylosaur dragon's tail knocks them away as sparks while the finish
  // shelters by its shell; in a ruined arena the red knight and the Minosaur pass in one slow joust and the finish flies
  // through the gap between them; two dark soul stones in the grass flicker as it passes and go dark; it climbs through
  // the clouds toward a moonlit sky where the Druidon ship hangs.
  function a2Crown(b, c, t, S) {
    const { X, Y, wide } = S, hz = -Y * 0.12, gY = Y * 0.62, u = phase(t, 0, 7.4), d = 0.6;
    sky(b, X, Y, hz, d, { sun: -X * 0.55 });
    ridges(b, X, Y, hz, d, t * 90, [0, 1, 2], 1.3);
    b.fillStyle = fade(b, 0, hz + 100, 0, Y, '#4a5a34', '#2a3a1c', '#14200e'); b.fillRect(-X * 1.8, hz + 110, X * 3.6, Y * 2);
    mist(b, X, hz + 150, t, 0.2, '#ffe8d0', 3, 120);
    const s = wide ? Y * 0.0031 : X * 0.0026, wx = lerp(-X * 0.3, X * 0.02, ease(u)), ph = t * 0.85;
    // the near ground scrolls fast under the camera: rocks and tufts
    for (let i = 0; i < 46; i++) {
      const sp = 0.6 + noise(i + 7), x = ((noise(i) * 3.6 - 1.8) * X - t * 320 * sp) % (X * 3.6), xx = x < -X * 1.8 ? x + X * 3.6 : x, y = gY + 20 + noise(i + 3) * (Y - gY) * 1.2;
      if (i % 3) { for (let q = 0; q < 5; q++) line(b, [[xx + q * 4, y], [xx + q * 4 + sin(t * 2 + i + q) * 6 + 6, y - 30 - noise(i + q) * 30]], rgba(q % 2 ? '#6a8a3a' : '#3a5a20', 0.9), 2.2); }
      else { c.beginPath(); c.ellipse(xx, y, 40 * sp, 18 * sp, 0, PI, tau); c.fillStyle = fade(c, xx, y - 18 * sp, xx, y, '#8a8070', '#5a5246', '#2a2620'); c.fill(); }
    }
    const A = dragon(b, 'rex', wx, gY, s, t, { walk: ph, eye: 1, head: -0.05 + 0.05 * sin(t * 0.9) });
    // dust where the feet land
    for (const k of [0, 0.5]) { const pu = frac(ph + k + 0.25); if (pu < 0.4) puffs(c, wx + (k ? -20 : 20) * s + sin((ph + k) * tau) * 40 * s, gY, 70 * s, pu / 0.4, 10 + k * 20, '#a89a80'); }
    mist(c, X, gY - 40, t * 1.6, 0.14, '#fff0e0', 11, 80);
    const cr = A.crown;
    return { pc: [cr[0], cr[1] + 2 * s, 1.1 * s, -0.05 + 0.05 * sin(t * 0.9), 1] };
  }
  // the dome of souls: back half, then what's inside, then the front half, all from one sphere
  function domeLines(c, P, C, R, cam, front, a, hit, t) {
    const pt = (th, ph) => [C[0] + R * cos(ph) * sin(th), C[1] + R * sin(ph), C[2] + R * cos(ph) * cos(th)];
    const isFront = p => (p[0] - C[0]) * (cam[0] - p[0]) + (p[1] - C[1]) * (cam[1] - p[1]) + (p[2] - C[2]) * (cam[2] - p[2]) > 0;
    const draw = (pts) => { let run = []; const flush = () => { if (run.length > 1) line(c, run, rgba(goldH, a), 1.6); run = []; };
      for (const p of pts) { if (isFront(p) !== front) { flush(); continue; } const q = P.proj(p); if (!q) { flush(); continue; } run.push([q[0], q[1]]); } flush(); };
    for (let k = 1; k < 6; k++) { const ph = k / 6 * PI / 2, pts = []; for (let i = 0; i <= 40; i++) pts.push(pt(i / 40 * tau, ph)); draw(pts); }
    for (let m = 0; m < 16; m++) { const th = m / 16 * tau, pts = []; for (let i = 0; i <= 12; i++) pts.push(pt(th, i / 12 * PI / 2)); draw(pts); }
  }
  const TRI = [0, 1, 2].map(j => { const an = -PI / 2 + (j - 1) * 2.1; return [cos(an) * 150, 0, 980 + sin(an) * 150]; });
  function a2Shield(b, c, t, S) {
    const { X, Y, wide } = S, u = rise(t, 7, 13.4), C = [0, 0, 980], R = 380;
    const P = aim(mix3([-460, 190, 330], [-360, 170, 420], u), [90, 210, 980], 0, { f: wide ? 560 : 620 });
    courtyard(b, P, X, Y, t, 0.75, { sun: -X * 0.2 });
    const run = phase(t, 7.6, 9.6), hit = 9.6, push = gate(t, hit, hit + 0.3, 11.4, 12.4), back = rise(t, 11.4, 12.6);
    const mx = hit > t ? lerp(1700, R + 120, ease(run)) : lerp(R + 120 - 30 * push, R + 420, back);
    const items = [];
    TEAM.forEach((m, j) => fig(items, F.knight[j], c, P, { x: TRI[j][0], y: 0, z: TRI[j][2], yaw: faceTo(TRI[j], [mx, 0, 980]) , out: o => { J1[j] = o; } }, idle(plantPose, t, j, 0.5), t, { look: knightLook(j, 1, 0.8) }));
    const mPose = t < hit ? cycle('run', t * 1.3) : t < 11.4 ? blend(poses.punch, { ...poses.roar }, 0.4) : blend(poses.ready, cycle('walk', t), 0.5);
    fig(items, F.mino, c, P, { x: mx, y: 0, z: 980, yaw: -PI / 2, scale: 2.2 }, mPose, t);
    const dome = lightUp(t, 7.4, 8.6), cam = P.pos;
    // the back of the dome and the knights go behind the finish (back plane), the front of the dome over it
    domeLines(b, P, C, R, cam, false, 0.45 * dome, 0, t);
    paint(items.map(it => ({ d: it.d, draw: () => { const save = it.draw; save(); } })));
    TEAM.forEach((m, j) => { const o = J1[j]; if (o && o.joints.handR) { const h = o.joints.handR; sword(c, h[0], h[1], PI / 2 + 0.1, 70, m.g, t, { glow: 0.6 * dome }); add(c, () => glow(c, h[0], h[1] + 50, 60, m.g, 0.5 * dome)); } });
    const q = P.proj(C);
    if (q) {
      const r = R * P.f / q[2];
      add(c, () => { c.save(); c.beginPath(); c.ellipse(q[0], q[1], r, r, 0, PI, tau); c.fillStyle = fade(c, q[0], q[1] - r, q[0], q[1], rgba(goldH, 0.05 * dome), rgba(gold, 0.1 * dome), rgba(oliveH, 0.18 * dome)); c.fill(); c.restore(); });
      domeLines(c, P, C, R, cam, true, 0.7 * dome, 0, t);
      aura(c, cc => { cc.ellipse(q[0], q[1], r, r, 0, PI, tau); }, gold, 0.5 * dome, 16, true);
      // ripples where the horns strike
      const ip = P.proj([R * 0.92, 160, 980]);
      for (let k = 0; k < 4; k++) { const rp = phase(t, hit + k * 0.45, hit + k * 0.45 + 1.4); if (ip && rp > 0 && rp < 1) add(c, () => { c.save(); c.beginPath(); c.ellipse(q[0], q[1], r, r, 0, 0, tau); c.clip(); ring(c, ip[0], ip[1], rp * r * 1.3, rgba(goldH, 0.6 * (1 - rp)), 4); c.restore(); }); }
      if (ip) add(c, () => glow(c, ip[0], ip[1], 160, goldH, 0.45 * gate(t, hit - 0.05, hit + 0.25, hit + 0.8, hit + 2)));
    }
    // the finish passes behind the dome
    const fu = phase(t, 9.4, 13.2), fp = P.proj([lerp(-1300, 1300, fu), 430 + 60 * sin(fu * PI), 1500]);
    return { pc: fp && fu > 0 && fu < 1 ? [fp[0], fp[1], 1.3 * P.f / fp[2] * 2.4, 0.1 * sin(t * 2), 1] : null };
  }
  function a2Bridge(b, c, t, S) {
    const { X, Y, wide } = S, u = rise(t, 13.2, 19.4), vy = -Y * 0.18 + u * 30, d = 0.7;
    sky(b, X, Y, vy, d, { sun: X * 0.3 });
    // the gorge: rock walls in layers, converging on the far end, with a river of mist below
    for (let k = 4; k >= 0; k--) {
      const w = X * (0.25 + k * 0.32), dep = k / 4, col = tint('#c8a888', '#2a221c', 0.35 + dep * 0.55);
      for (const sd of [-1, 1]) poly(b, [[sd * w * 0.25 + u * 20 * k, vy - Y * 0.2 - k * 30], [sd * (w + X * 0.2), vy - Y * 0.5 - k * 40], [sd * X * 1.9, vy - Y * 0.6], [sd * X * 1.9, Y * 1.8], [sd * w * 0.5, Y * 1.8]], fade(b, sd * w, 0, sd * w * 0.3, 0, deep(col, 0.3), col, light(col, 0.2)));
    }
    b.fillStyle = fade(b, 0, vy, 0, Y, rgba('#fff0e0', 0.5), rgba('#c8b8b0', 0.3), rgba('#4a4a5a', 0.6)); b.fillRect(-X * 1.8, vy, X * 3.6, Y * 2);
    mist(b, X, Y * 0.5, t, 0.3, '#ffffff', 21, 200);
    // the bridge: a deck across the gorge on one wide arch
    const dY = -Y * 0.02, th = 60, archY = dY + th, span = X * 0.95, crack = lightUp(t, 14.2, 15.2), sag = 26 * crack * (1 - lightUp(t, 15.8, 16.8));
    const deckCol = '#a89478', top = y => y + sag;
    const arch = []; for (let i = 0; i <= 24; i++) { const a = i / 24; arch.push([-span + a * span * 2, archY + sag * sin(a * PI) - sin(a * PI) * Y * 0.0 + (1 - sin(a * PI)) * Y * 0.45]); }
    poly(b, [[-X * 1.9, top(dY)], [X * 1.9, top(dY)], [X * 1.9, Y * 0.6], ...arch.slice().reverse().map(p => [p[0], p[1]]), [-X * 1.9, Y * 0.6]], fade(b, 0, dY, 0, Y * 0.5, light(deckCol, 0.2), deckCol, deep(deckCol, 0.5)), rgba('#2a2218', 0.8), 2);
    for (let i = -9; i <= 9; i++) { const x = i * X * 0.2; line(b, [[x, top(dY) + 4], [x, top(dY) + th]], rgba('#3a3024', 0.5), 1.6); }
    line(b, [[-X * 1.9, top(dY) + th * 0.5], [X * 1.9, top(dY) + th * 0.5]], rgba('#3a3024', 0.5), 1.6);
    poly(b, [[-X * 1.9, top(dY)], [X * 1.9, top(dY)], [X * 1.9, top(dY) - 30], [-X * 1.9, top(dY) - 30]], fade(b, 0, dY - 30, 0, dY, light(deckCol, 0.3), deckCol, deep(deckCol, 0.3)));
    for (let i = -18; i <= 18; i += 2) { const x = i * X * 0.1; poly(b, [[x, top(dY) - 30], [x + X * 0.1, top(dY) - 30], [x + X * 0.1, top(dY) - 52], [x, top(dY) - 52]], fade(b, 0, dY - 52, 0, dY - 30, light(deckCol, 0.35), deckCol, deep(deckCol, 0.3))); }
    if (crack > 0) add(c, () => { cracks(c, 0, top(dY) + th * 0.5, X * 0.5, th * 1.6, '#ffd8a0', crack * (1 - rise(t, 17, 18.5)) * 0.6, 77); });
    // falling stones
    for (let i = 0; i < 26; i++) { const fu = phase(t, 14.6 + noise(i) * 1.4, 16.6 + noise(i) * 2); if (fu <= 0 || fu >= 1) continue; const x = (noise(i + 2) - 0.5) * X * 0.6, y = archY + 20 + fu * fu * Y * 0.9, r = 6 + noise(i + 4) * 14; c.save(); c.translate(x, y); c.rotate(fu * 6 + i); poly(c, [[-r, -r * 0.6], [r * 0.7, -r], [r, r * 0.5], [-r * 0.4, r]], fade(c, 0, -r, 0, r, '#c8b49a', '#8a7a62', '#3a3024')); c.restore(); }
    // the triceratops climbs up out of the mist and braces the arch with its frill and back
    const up = lightUp(t, 14.8, 16.4), s = wide ? Y * 0.0015 : X * 0.0019;
    const by = lerp(Y * 1.5, archY + 214 * s + 6, up), brace = lightUp(t, 15.8, 16.6);
    // its rock spire
    poly(b, [[-X * 0.28, Y * 1.8], [-X * 0.14, by + 10], [X * 0.16, by + 6], [X * 0.3, Y * 1.8]], fade(b, -X * 0.2, 0, X * 0.2, 0, '#4a3e32', '#8a7660', '#3a3028'));
    dragon(c, 'tri', -40 * s, by, s, t, { brace, eye: 1, head: -0.15 * brace });
    if (brace > 0) add(c, () => glow(c, 0, archY + 20, 200 * s, TEAM[1].g, 0.3 * brace));
    // the finish crosses on the deck
    const fu = phase(t, 15.6, 19), x = lerp(-X * 1.3, X * 1.3, ease(fu));
    return { pc: fu > 0 && fu < 1 ? [x, top(dY) - 70 - 10 * sin(fu * PI * 2), wide ? 1.8 : 1.6, 0, 1] : null };
  }
  const SPEARS = Array.from({ length: 150 }, (_, i) => ({ x: (noise(i * 1.3) - 0.2) * 2.6, t0: 19.2 + noise(i * 2.7) * 4.6, sp: 0.8 + noise(i + 5) * 0.5, z: noise(i + 9) }));
  function a2Spears(b, c, t, S) {
    const { X, Y, wide } = S, hz = Y * 0.05, gY = Y * 0.62, u = rise(t, 19, 24.6);
    b.fillStyle = fade(b, 0, -Y, 0, hz, '#120a1a', '#2a1630', '#5a2a3a'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, hz + Y * 1.8 + 80);
    for (let i = 0; i < 6; i++) { const cx = (noise(i + 30) - 0.5) * X * 3, cy = -Y * 0.8 + noise(i + 31) * Y * 0.5; add(b, () => glow(b, cx + t * 10, cy, X * 0.6, druH, 0.08)); }
    ridges(b, X, Y, hz, 0.15, t * 20 + u * 40, [0, 1, 2], 1.1, { mist: false });
    b.fillStyle = fade(b, 0, hz + 80, 0, Y, '#3a3a2a', '#24241a', '#0e0e0a'); b.fillRect(-X * 1.8, hz + 90, X * 3.6, Y * 2);
    const s = wide ? Y * 0.0026 : X * 0.003, ax = wide ? -X * 0.12 : -X * 0.02;
    const swing = sin(t * 2.2) * 0.75 - 0.15, A = dragon(c, 'ank', ax, gY, s, t, { eye: 1, swing, head: 0.05 * sin(t * 1.3) });
    const club = A.tail, reach = 90 * s;
    // spears: dark shafts with ember tips, falling from the upper right; those the club reaches break into sparks
    for (const sp of SPEARS) {
      const fu = (t - sp.t0) * 0.55 * sp.sp; if (fu <= 0 || fu > 1.1) continue;
      const sx = sp.x * X, sy = -Y * 1.3, ex = sx - X * 0.9, ey = gY + sp.z * (Y - gY) * 0.6;
      const p = [lerp(sx, ex, fu), lerp(sy, ey, fu)], dir = atan2(ey - sy, ex - sx), L = 50 + 30 * sp.z;
      let hitT = null; for (let q = 0; q <= 1; q += 0.05) { const pp = [lerp(sx, ex, q), lerp(sy, ey, q)]; if (hypot(pp[0] - club[0], pp[1] - club[1]) < reach * 1.4) { hitT = q; break; } }
      if (hitT != null && fu > hitT) {
        const k = (fu - hitT) / 0.3; if (k > 1) continue;
        const hp = [lerp(sx, ex, hitT), lerp(sy, ey, hitT)];
        add(c, () => { for (let q = 0; q < 8; q++) { const a = q / 8 * tau + sp.x * 9, r = 10 + k * 70; disc(c, hp[0] + cos(a) * r, hp[1] + sin(a) * r * 0.7 - k * 20, 2.2 * (1 - k) + 0.6, rgba(q % 2 ? goldH : ember, 0.9 * (1 - k))); } glow(c, hp[0], hp[1], 50, ember, 0.4 * (1 - k)); });
        continue;
      }
      if (fu > 1) continue;
      const tl = [p[0] - cos(dir) * L, p[1] - sin(dir) * L];
      line(c, [tl, p], rgba('#1a1018', 0.95), 3 + sp.z * 2); line(c, [mix(tl, p, 0.75), p], ember, 2 + sp.z);
      add(c, () => glow(c, p[0], p[1], 14 + 10 * sp.z, ember, 0.45));
    }
    add(c, () => glow(c, club[0], club[1], reach * 1.5, TEAM[2].g, 0.22));
    // the finish shelters low beside the shell
    const fu = phase(t, 19.2, 24.8), B = A.back, fx = lerp(B[0] + 260 * s, B[0] + 120 * s, ease(phase(t, 19.2, 20.4))) + (fu > 0.85 ? (fu - 0.85) * X * 6 : 0);
    return { pc: [fx, gY - 40 * s + 8 * sin(t * 2), 1.4 * s * 1.5, 0, 1] };
  }
  // the joust: time slows as the two pass
  const slowT = t => t - 0.82 * (ramp(t, 26.5, 27.0) - ramp(t, 28.3, 28.8));
  function a2Joust(b, c, t, S) {
    const { X, Y, wide } = S, tau2 = slowT(t), u = rise(t, 24.4, 31.2), sw = lightUp(t, 26.6, 28.8);
    const P = aim([lerp(-200, 200, sw), 80, -160], [0, 170, 420], 0, { f: wide ? 560 : 620 });
    sky(b, X, Y, P.horizon, 0.85, { sun: X * 0.4 });
    ridges(b, X, Y, P.horizon, 0.85, 0, [0], 1);
    sface(b, P, [[-3000, 0, -600], [3000, 0, -600], [3000, 0, 4000], [-3000, 0, 4000]], q => vfade(b, q, '#c8a878', '#a08458', '#6a5638'));
    space.ringOn(b, P, 0, 700, 1000, rgba('#5a4a32', 0.6), 3, 1, 64);
    // broken walls round the arena
    const items = [];
    for (let i = 0; i < 26; i++) {
      const a0 = i / 26 * tau, a1 = (i + 1) / 26 * tau, R = 1500, h = 160 + 260 * noise(i + 50) * (i % 4 ? 1 : 0.3);
      const p0 = [R * sin(a0), 0, 700 + R * cos(a0)], p1 = [R * sin(a1), 0, 700 + R * cos(a1)];
      items.push({ d: depthKey(P, mix3(p0, p1, 0.5)), draw: () => sface(b, P, [p0, p1, [p1[0], h * (0.7 + 0.3 * noise(i + 51)), p1[2]], [p0[0], h, p0[2]]], q => vfade(b, q, '#6a5640', '#a08868', '#d8c098'), rgba('#3a2e20', 0.7), 1.5) });
    }
    paint(items);
    const v = 525, kx = -1300 + v * (tau2 - 24.6), mxx = 1300 - v * (tau2 - 24.6);
    const it2 = [];
    fig(it2, F.knight[0], c, P, { x: kx, y: 0, z: 300, yaw: -PI / 2, out: o => { J1[0] = o; } }, blend(cycle('run', tau2 * 1.4), { ...swordPose, armR: [1.5, 0, -0.1], foreR: [0.1, 0, 0] }, 0.5), t, { look: knightLook(0, 1, 1) });
    fig(it2, F.mino, c, P, { x: mxx, y: 0, z: 520, yaw: PI / 2, scale: 1.8 }, blend(cycle('run', tau2 * 1.2), { ...poses.punch }, 0.3), t);
    paint(it2);
    const o = J1[0]; if (o) heldSword(c, o, 0, t, { glow: 0.5 + 0.5 * sw, turn: 0 });
    for (const [x0, z0] of [[kx, 300], [mxx, 520]]) { const q = P.proj([x0, 0, z0]); if (q) puffs(c, q[0] - Math.sign(x0 - 0) * 0, q[1], 90 * P.f / q[2], frac(tau2 * 1.3), floor(tau2 * 1.3), '#c8b090'); }
    if (sw > 0) add(c, () => wash(c, X, Y, '#ffd8a0', 0.12 * sw * (1 - lightUp(t, 28.6, 29.6))));
    // the finish comes through the gap toward the camera
    const fu = phase(tau2, 26.2, 27.6), fp = P.proj([0, 220 + 40 * sin(fu * PI), lerp(2600, 120, ease(fu))]);
    return { pc: fp && fu > 0 && fu < 1 ? [fp[0], fp[1], clamp(2.6 * P.f / fp[2], 0.2, 8), 0, min(1, fu * 6)] : null };
  }
  function a2Stones(b, c, t, S) {
    const { X, Y, wide } = S, hz = -Y * 0.5, u = rise(t, 31, 35.6);
    sky(b, X, Y, hz, 0.95, { sun: X * 0.55 });
    b.fillStyle = fade(b, 0, hz, 0, Y, '#9aa860', '#4a5a24', '#1a2410'); b.fillRect(-X * 1.8, hz, X * 3.6, Y * 3);
    for (let i = 0; i < 18; i++) add(b, () => glow(b, (noise(i + 60) - 0.5) * X * 3.4 - u * 60, hz + noise(i + 61) * Y * 0.6, 30 + noise(i + 62) * 50, '#fff0b0', 0.2));
    // grass in three depths
    const layer = (n, y0, y1, h, col, w, seed, sp) => {
      for (let i = 0; i < n; i++) {
        const x = (noise(i + seed) * 3.6 - 1.8) * X - u * sp, y = lerp(y0, y1, noise(i + seed + 1)), hh = h * (0.6 + 0.6 * noise(i + seed + 2)), sw = sin(t * 1.4 + i * 0.7) * hh * 0.12;
        c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x + sw * 0.4, y - hh * 0.6, x + sw, y - hh); c.quadraticCurveTo(x + sw * 0.4 + w * 0.3, y - hh * 0.6, x + w, y); c.closePath();
        c.fillStyle = fade(c, x, y - hh, x, y, light(col, 0.4), col, deep(col, 0.5)); c.fill();
      }
    };
    layer(160, hz + 40, Y * 0.3, 60, '#7a9040', 3, 100, 40);
    // the two dark stones, half hidden
    const sx = wide ? X * 0.12 : X * 0.05, sy = Y * 0.3, flick = gate(t, 32.6, 33.0, 33.6, 34.4) * (0.7 + 0.3 * sin(t * 9));
    for (const k of [0, 1]) {
      const x = sx + (k ? 120 : -50), y = sy + (k ? -24 : 10);
      soul(c, x, y, wide ? 44 : 38, '#c8ccd8', t, 1, { dark: 1 - 0.8 * flick, rot: k ? 0.5 : -0.3, seed: k });
      if (flick > 0) add(c, () => glow(c, x, y, 70, '#d8dce8', 0.3 * flick));
    }
    layer(90, Y * 0.35, Y * 1.0, 220, '#4a6a24', 7, 300, 140);
    // the finish passes overhead
    const fu = phase(t, 31.6, 35.2), x = lerp(-X * 1.3, X * 1.3, ease(fu)), y = lerp(-Y * 0.1, -Y * 0.35, fu) + 20 * sin(fu * 5);
    return { pc: fu > 0 && fu < 1 ? [x, y, wide ? 2.6 : 2.2, -0.08, 1] : null };
  }
  function druShip(c, x, y, s, t, a = 1) {
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); c.rotate(0.06 * sin(t * 0.4));
    add(c, () => { glow(c, 0, 0, 340, druH, 0.3); glow(c, 0, 30, 160, '#5a2a80', 0.4); });
    const hull = [[-260, 0], [-120, -40], [-30, -110], [20, -60], [140, -90], [120, -30], [280, 10], [110, 40], [20, 110], [-40, 50], [-160, 60]];
    sshp(c, hull, '#2a1a34', { hi: 0.25, rim: [[-260, -2], [-120, -42], [-30, -112], [20, -62], [140, -92]], rimA: 0.25 });
    for (let i = 0; i < 9; i++) { const a = i / 9 * tau, r = 70 + 30 * noise(i); poly(c, [[cos(a - 0.12) * r * 0.6, sin(a - 0.12) * r * 0.5], [cos(a) * (r + 60), sin(a) * (r + 40)], [cos(a + 0.12) * r * 0.6, sin(a + 0.12) * r * 0.5]], '#1a0e22'); }
    for (let i = 0; i < 6; i++) add(c, () => glow(c, -150 + i * 60, 10 + (i % 2) * 14, 16, ember, 0.6 + 0.2 * sin(t * 1.5 + i)));
    c.restore();
  }
  function a2Clouds(b, c, t, S) {
    const { X, Y, wide } = S, u = phase(t, 35.4, 44), night = 0.25 + 0.75 * lightUp(t, 37.6, 41);
    b.fillStyle = fade(b, 0, -Y, 0, Y, tint('#5a7ab0', '#04060e', night), tint('#a8b8d8', '#0c1028', night), tint('#e8d8c8', '#1a1a3a', night)); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    if (night > 0) { b.fillStyle = rgba(white, 0.75 * night); for (let i = 0; i < 220; i++) { const r = 0.8 + noise(i + 3) * 1.6; b.fillRect((noise(i * 2.1) - 0.5) * X * 3.4, (noise(i * 3.7) - 0.7) * Y * 2.6, r, r); } }
    const moon = [-X * 0.45, -Y * 0.55]; if (night > 0) { add(b, () => bloom(b, moon[0], moon[1], 60, '#dfe8ff', 0.7 * night)); disc(b, moon[0], moon[1], 46, fade(b, moon[0] - 40, moon[1] - 40, moon[0] + 40, moon[1] + 40, '#ffffff', '#dde4f0', '#9aa4b8')); }
    druShip(b, wide ? X * 0.35 : X * 0.2, -Y * 0.5 + 20 * sin(t * 0.5), wide ? 0.9 : 0.6, t, lightUp(t, 37.4, 39.6));
    // cloud banks stream down past the climb
    for (let k = 0; k < 4; k++) {
      const yb = ((k * 0.55 + (t - 35.4) * (0.22 + k * 0.05)) % 2.2) - 0.6, yy = yb * Y * 1.4, col = tint('#ffffff', '#2a3050', night * 0.85), a = 0.55 * (1 - abs(yb - 0.5) / 1.6);
      const cv = k % 2 ? c : b;
      cv.save(); cv.globalAlpha *= clamp(a * 1.6, 0, 0.95);
      for (let i = 0; i < 6; i++) { const x = (noise(i + k * 20) * 3.6 - 1.8) * X, r = 1.1 + noise(i + k * 20 + 1) * 1.3; cloud(cv, x, yy + noise(i + k * 20 + 2) * 90, r, light(col, 0.15), deep(col, 0.35), tint('#ffe8d0', '#9ab0ff', night), 0.3); }
      cv.restore();
    }
    const fu = ease(phase(t, 35.8, 43.4)), p = curve([0, Y * 1.1], [-X * 0.1, Y * 0.1], [X * 0.6, -Y * 1.1], fu);
    return { pc: [p[0], p[1], lerp(2.4, 1.2, fu), lerp(0, 0.5, fu), 1 - rise(t, 42.6, 43.4)] };
  }

  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y, place, shoot } = sc, fp = finishPiece(sc);
    for (const p of pieces) p.style.visibility = 'hidden';
    const wide = X > 700, S = { X, Y, wide };
    const list = [[0, a2Crown], [7, a2Shield], [13.2, a2Bridge, -Y * 0.05], [19, a2Spears], [24.4, a2Joust, Y * 0.05], [31, a2Stones, Y * 0.2], [35.4, a2Clouds]];
    const tail = [];
    const job = shoot(duration, safe('Act 2', (b, c, ts) => {
      const t = ts * 44000 / duration;
      const res = shots(b, c, t, S, list) || {}, pc = res.pc;
      if (!pc || pc[4] <= 0) { place(fp, 0, 0, 0.01, 0, 0); tail.length = 0; }
      else {
        const a = pc[4] * (1 - rise(t, 43.2, 44));
        place(fp, pc[0], pc[1], max(0.01, pc[2]), pc[3], a);
        if (tail[0] && hypot(tail[0][0] - pc[0], tail[0][1] - pc[1]) > 120) tail.length = 0;
        tail.unshift([pc[0], pc[1]]); tail.length = min(tail.length, 9);
        finishGlow(c, [pc[0], pc[1]], max(0.4, pc[2] * 0.5), a, tail);
      }
      if (t < 1.0) full(c, X, Y, rgba(ink, 0.92 * (1 - rise(t, 0, 1.0))));
      if (t > 42.8) full(c, X, Y, rgba(ink, rise(t, 42.8, 44)));
    }), () => { for (const p of pieces) p.style.visibility = ''; });
    return job.stop;
  }

  // ================================= ACT 3: The Great Hall (46 s) =================================
  // The robot stands in the temple's nave by moonlight while the candles light one by one; the Minosaur's shape fills
  // the doorway and it walks in, the three step between, and one stroke of light splits it into dust that drifts out
  // of the doors; the helmet finish comes down through the window's light, settles on the robot's brow, and a slow
  // polish shine crosses it; the three cross their swords above the robot and three soul stones rise into the key's
  // marks; at the doorway the three dragons kneel as the dawn comes in; a sword rack holds three swords and two empty
  // places; the window now shows the three new knights, its last soul stone lights the key's visor and the crest goes
  // gold.
  const frameAt = P => { const q = P.proj(RB); if (!q) return null; const z = (RH / 540) * P.f / q[2]; return [q[0], q[1] - 312 * z, z]; };
  const headOf = fr => [fr[0], fr[1] + (54 - 223) * fr[2]];
  const J3 = { mino: null, k: [null, null, null] };
  function a3Nave(b, c, t, S) {
    const { X, Y, wide } = S, u = rise(t, 0, 6.6);
    const P = aim(mix3([0, 240, -140], [0, 290, 520], u), [0, 470, 2300], 0, { f: wide ? 600 : 680 });
    const items = hall(b, c, P, X, Y, t, { dawn: 0, lit: 0.55, candles: rise(t, 0.6, 5.4), scene: 'war' });
    paint(items);
    const w = P.proj([0, WY0 + 1.2 * WW, WZ]); if (w) shafts(c, w[0], w[1], { angle: PI / 2 + 0.1, spread: 0.5, length: Y * 1.6, n: 6, width: 300, col: '#b8c8ff', a: 0.14, t, seed: 31, motes: 80 });
    return { fr: frameAt(P), P };
  }
  const K3 = [[0, 0, 1100], [-230, 0, 1150], [230, 0, 1150]];
  const slashPose = { root: [0, -8, 0], hips: [0, -0.5, 0], chest: [0.3, -0.55, 0], head: [0, 0.4, 0], armR: [0.5, 0, -0.95], foreR: [0.2, 0, 0], armL: [0.5, 0, 0.5], foreL: [1, 0, 0], legL: [0.5, 0, 0.2], shinL: [-0.5, 0, 0], legR: [-0.4, 0, -0.2], shinR: [-0.2, 0, 0] };
  function a3Doors(b, c, t, S) {
    const { X, Y, wide } = S, u = rise(t, 6, 15.4);
    const P = aim(mix3([60, 230, 2050], [-40, 260, 1950], u), mix3([0, 420, DOORZ], [0, 380, DOORZ], u), 0, { f: wide ? 580 : 640 });
    const items = hall(b, c, P, X, Y, t, { dawn: 0.05, lit: 0.6, candles: 1, scene: 'war' });
    paint(items);
    const hole = doorWall(b, c, P, X, Y, t, 0.05, (bb) => { sky(bb, X, Y, (P.proj([0, 0, DOORZ - 4000]) || [0, 0])[1], 0.1, { stars: 0.8 }); });
    if (hole) { const top = hole[floor(hole.length / 2)], m = [(hole[0][0] + hole[1][0]) / 2, hole[0][1]]; add(b, () => glow(b, m[0], (m[1] + top[1]) / 2, abs(hole[1][0] - hole[0][0]), '#9ab4ff', 0.12)); }
    // the Minosaur: its shape fills the door, it walks in, and one stroke of light splits it into dust
    const walkIn = phase(t, 6.6, 9.6), mz = lerp(DOORZ - 400, 420, ease(walkIn)), slash = 10.8, split = rise(t, slash + 0.4, slash + 2.2), gone = lightUp(t, slash + 0.8, slash + 3);
    const mPose = t < 9.6 ? cycle('walk', t * 0.8) : t < slash ? idle(poses.roar, t, 3, 1) : blend(poses.roar, poses.stand, 0.5);
    const mPlace = { x: 0, y: 0, z: mz, yaw: PI, scale: 2.6, out: o => { J3.mino = o; } };
    const items2 = [];
    TEAM.forEach((m, j) => {
      const go = phase(t, 7.2 + j * 0.3, 9.2 + j * 0.3), side = j === 1 ? -1 : j === 2 ? 1 : 0, from = [side * 700 || -650, 0, 1500];
      const pos = { x: lerp(from[0], K3[j][0], ease(go)), y: 0, z: lerp(from[2], K3[j][2], ease(go)), yaw: 0, out: o => { J3.k[j] = o; } };
      const pose = go < 1 ? cycle('run', t * 1.3 + j) : j === 0 ? track([[9.4, swordPose], [10.2, raisePose, 0.4], [slash, slashPose]], t) : idle(swordPose, t, j, 0.6);
      fig(items2, F.knight[j], c, P, pos, pose, t, { look: knightLook(j, 1, 0.6) });
    });
    // the Minosaur draws first (it's farther), split into two halves along the stroke once it lands
    const mq = P.proj([0, 260 * 2.6, mz]);
    if (gone < 1 && mq) {
      const ang = -0.45, nx = -sin(ang), ny = cos(ang), off = 60 * split;
      for (const sd of (t < slash + 0.4 ? [0] : [-1, 1])) {
        c.save(); c.globalAlpha *= 1 - gone;
        if (sd) { c.beginPath(); const R = X * 4; c.moveTo(mq[0] - cos(ang) * R, mq[1] - sin(ang) * R); c.lineTo(mq[0] + cos(ang) * R, mq[1] + sin(ang) * R); c.lineTo(mq[0] + cos(ang) * R + nx * sd * R, mq[1] + sin(ang) * R + ny * sd * R); c.lineTo(mq[0] - cos(ang) * R + nx * sd * R, mq[1] - sin(ang) * R + ny * sd * R); c.closePath(); c.clip(); c.translate(nx * sd * off, ny * sd * off - (sd < 0 ? 0 : -10 * split)); }
        F.mino.draw(c, P, mPlace, mPose, t);
        c.restore();
      }
    }
    paint(items2);
    J3.k.forEach((o, j) => { if (o) heldSword(c, o, j, t, { glow: 0.4 + (j === 0 ? 0.6 * gate(t, slash - 0.6, slash, slash + 1, slash + 2) : 0) }); });
    // the stroke: an arc of light that builds and holds, then fades
    if (mq) {
      const sl = gate(t, slash - 0.1, slash + 0.4, slash + 1.6, slash + 2.8), ang = -0.45, L = 520 * P.f / max(200, P.view([0, 0, mz])[2]);
      if (sl > 0) { const a0 = [mq[0] - cos(ang) * L, mq[1] - sin(ang) * L], a1 = [mq[0] + cos(ang) * L, mq[1] + sin(ang) * L], k = [mq[0] - 40, mq[1] - 60]; aura(c, cc => { cc.moveTo(...a0); cc.quadraticCurveTo(k[0], k[1], a1[0], a1[1]); }, TEAM[0].g, sl, 34, true); }
      // the dust: it drifts out through the doors
      if (t > slash + 0.5 && hole) {
        const dc = [(hole[0][0] + hole[1][0]) / 2, (hole[0][1] + hole[floor(hole.length / 2)][1]) / 2];
        for (let i = 0; i < 260; i++) {
          const fu = phase(t, slash + 0.5 + noise(i) * 1.6, slash + 3.4 + noise(i) * 2), from = [mq[0] + (noise(i + 1) - 0.5) * L * 0.9, mq[1] + (noise(i + 2) - 0.3) * L * 1.4];
          if (fu <= 0 || fu >= 1) continue;
          const to = [dc[0] + (noise(i + 3) - 0.5) * 300, dc[1] + (noise(i + 4) - 0.5) * 300], p = curve(from, [lerp(from[0], to[0], 0.3) + sin(i) * 60, from[1] - 80], to, ease(fu));
          disc(c, p[0], p[1], 1 + 2.4 * noise(i + 5), rgba(i % 4 ? '#8a7a9a' : ember, 0.8 * (1 - fu)));
        }
      }
    }
    return { fr: null, P };
  }
  function a3Finish(b, c, t, S) {
    const { X, Y, wide } = S, u = rise(t, 15, 22.4);
    const P = aim(mix3([0, 470, 1420], [80, 520, 1600], u), mix3([0, 560, 2300], [0, 590, 2300], u), 0, { f: wide ? 620 : 700 });
    const items = hall(b, c, P, X, Y, t, { dawn: 0.25, lit: 0.8, candles: 1, scene: 'war' });
    paint(items);
    const fr = frameAt(P), w = P.proj([0, WY0 + 2.6 * WW, WZ]);
    if (w) shafts(c, w[0], w[1], { angle: PI / 2 + 0.05, spread: 0.4, length: Y * 1.8, n: 7, width: 320, col: '#ffe8c0', a: 0.18 * lightUp(t, 15.2, 16.6), t, seed: 41, motes: 90 });
    let pc = null;
    const lock = 18.6;
    if (fr) {
      const hd = headOf(fr), fu = phase(t, 15.6, lock), from = w ? [w[0], w[1]] : [hd[0], -Y * 1.2];
      if (t < lock) { const p = curve(from, [hd[0] - 200 * fr[2] * 3, lerp(from[1], hd[1], 0.4)], hd, ease(fu)); pc = [p[0], p[1], lerp(fr[2] * 2.2, fr[2], ease(fu)), (1 - fu) * 1.4, rise(t, 15.6, 16.2)]; }
      const ck = phase(t, lock, lock + 1.2); if (ck > 0 && ck < 1) add(c, () => { ring(c, hd[0], hd[1], (20 + 160 * ease(ck)) * fr[2] + 4, rgba(goldH, 0.75 * (1 - ck)), 3); });
      // the polish: a slow shine glides across the brow, then a glint
      const sh = phase(t, lock + 0.8, lock + 2.8);
      if (sh > 0 && sh < 1) add(c, () => { const x = hd[0] + lerp(-40, 40, ease(sh)) * fr[2]; glow(c, x, hd[1], 40 * fr[2], white, 0.6 * sin(sh * PI)); line(c, [[x - 6 * fr[2], hd[1] - 8 * fr[2]], [x + 6 * fr[2], hd[1] + 8 * fr[2]]], rgba(white, 0.7 * sin(sh * PI)), 2); });
      const gl = gate(t, lock + 2.6, lock + 2.9, lock + 3.2, lock + 3.8); if (gl > 0) add(c, () => { bloom(c, hd[0] + 36 * fr[2], hd[1] - 4 * fr[2], 14 * fr[2] + 6, white, 0.8 * gl); });
    }
    return { fr, pc, P };
  }
  const K4 = [[0, 0, 1820], [-220, 0, 1860], [220, 0, 1860]];
  function a3Oath(b, c, t, S) {
    const { X, Y, wide } = S, u = rise(t, 22, 28.8);
    const P = aim(mix3([-60, 230, 1180], [60, 260, 1260], u), mix3([0, 480, 2300], [0, 520, 2300], u), 0, { f: wide ? 600 : 660 });
    const items = hall(b, c, P, X, Y, t, { dawn: 0.4, lit: 0.85, candles: 1, scene: 'war' });
    paint(items);
    const fr = frameAt(P), items2 = [];
    TEAM.forEach((m, j) => fig(items2, F.knight[j], c, P, { x: K4[j][0], y: 0, z: K4[j][2], yaw: PI, out: o => { J3.k[j] = o; } }, idle(track([[22.2, swordPose], [23.2, raisePose]], t), t, j, 0.5), t, { look: knightLook(j, 1, 0.5) }));
    paint(items2);
    // the three blades cross above the robot's chest
    const meet = fr ? [fr[0], fr[1] - 60 * fr[2]] : [0, -Y * 0.2], cross = lightUp(t, 23.2, 24.6);
    J3.k.forEach((o, j) => {
      if (!o || !o.joints.handR) return;
      const h = o.joints.handR, up = [h[0], h[1] - 300], tip = mix(up, meet, cross), ang = atan2(tip[1] - h[1], tip[0] - h[0]), len = hypot(tip[0] - h[0], tip[1] - h[1]);
      sword(c, h[0], h[1], ang, max(40, len), TEAM[j].g, t, { glow: 0.5 + 0.5 * cross });
    });
    if (cross > 0) add(c, () => bloom(c, meet[0], meet[1], 70, goldH, 0.6 * cross * breathe(t, 3.2, 0.2)));
    return { fr, meet, P };
  }
  function a3Kneel(b, c, t, S) {
    const { X, Y, wide } = S, u = rise(t, 28.5, 33);
    const P = aim(mix3([0, 230, 1000], [0, 210, 760], u), [0, 470, DOORZ], 0, { f: wide ? 560 : 620 });
    const items = hall(b, c, P, X, Y, t, { dawn: 0.75, lit: 0.9, candles: 1, scene: 'war' });
    paint(items);
    const hole = doorWall(b, c, P, X, Y, t, 0.75, (bb) => {
      const g = P.proj([0, 0, DOORZ - 6000]), hz = g ? g[1] : 0;
      sky(bb, X, Y, hz, 0.85, { sun: 40 });
      ridges(bb, X, Y, hz, 0.85, 0, [0, 1], 1);
      bb.fillStyle = fade(bb, 0, hz, 0, Y, '#8a7a5a', '#5a4a34', '#2a2216'); bb.fillRect(-X * 1.8, hz + 60, X * 3.6, Y * 2);
      const kn = k => lightUp(t, 29.2 + k * 0.5, 30.8 + k * 0.5);
      for (const [kind, x, z, face, k] of [['tri', -620, DOORZ - 1300, 1, 1], ['ank', 640, DOORZ - 1300, -1, 2], ['rex', -80, DOORZ - 900, 1, 0]]) {
        const q = P.proj([x, 0, z]); if (!q) continue;
        dragon(bb, kind, q[0], q[1], 3.4 * P.f / q[2], t, { face, kneel: kn(k), eye: 1, head: 0.1 * kn(k) });
      }
    });
    // the dawn pours in through the door
    if (hole) { const m = [(hole[0][0] + hole[1][0]) / 2, hole[floor(hole.length / 2)][1] * 0.4 + hole[0][1] * 0.6]; shafts(c, m[0], m[1], { angle: PI / 2, spread: 1.3, length: Y * 1.5, n: 8, width: 360, col: '#ffd8a0', a: 0.22 * lightUp(t, 28.8, 31), t, seed: 51, motes: 100 }); const fl = P.proj([0, 0, 600]); if (fl) pool(c, fl[0], fl[1], 600 * P.f / fl[2], 160 * P.f / fl[2], '#ffd8a0', 0.3 * lightUp(t, 29, 31)); }
    return { fr: null, P };
  }
  function a3Rack(b, c, t, S) {
    const { X, Y, wide } = S, u = rise(t, 32.5, 36.6), pan = lerp(-40, 40, u), gap = wide ? 190 : 170, rY = Y * 0.3;
    b.fillStyle = fade(b, 0, -Y, 0, Y, '#3a3226', '#2a241c', '#120e0a'); b.fillRect(-X * 1.8, -Y * 1.8, X * 3.6, Y * 3.6);
    for (let i = 0; i < 26; i++) { const yy = -Y * 1.2 + i * 100; line(b, [[-X * 1.8, yy], [X * 1.8, yy]], rgba('#120e0a', 0.6), 2); for (let k = 0; k < 16; k++) { const xx = -X * 1.8 + (k + (i % 2) * 0.5) * 240 + pan * 0.5; line(b, [[xx, yy], [xx, yy + 100]], rgba('#120e0a', 0.45), 1.6); } }
    add(b, () => { glow(b, -X * 0.7 + pan, -Y * 0.2, X * 0.7, '#ffb860', 0.18); glow(b, X * 0.8 + pan, -Y * 0.5, X * 0.6, '#ffd8a0', 0.12); });
    // the rack: a stone shelf with five arched places
    const x0 = pan - gap * 2;
    poly(b, [[x0 - gap * 0.7, rY], [x0 + gap * 4.7, rY], [x0 + gap * 4.6, rY + 60], [x0 - gap * 0.6, rY + 60]], fade(b, 0, rY, 0, rY + 60, stoneH, stone, stoneD), rgba('#2a2418', 0.8), 2);
    for (let i = 0; i < 5; i++) {
      const x = x0 + i * gap, top = rY - Y * 0.85, sl = [[x - gap * 0.32, rY], [x + gap * 0.32, rY], [x + gap * 0.32, top + gap * 0.3]];
      for (let k = 1; k <= 8; k++) { const a = k / 8 * PI; sl.push([x + gap * 0.32 * cos(a), top + gap * 0.3 - gap * 0.32 * sin(a)]); }
      poly(b, sl, fade(b, x, top, x, rY, '#0e0c0a', '#1a1612', '#24201a'));
      line(b, sl.concat([sl[0]]), rgba(stone, 0.7), 4); line(b, sl.concat([sl[0]]), rgba(gold, 0.3), 1.2);
      if (i < 3) {
        const j = [1, 0, 2][i], go = lightUp(t, 33 + i * 0.55, 34.2 + i * 0.55), y = lerp(-Y * 1.4, rY - 6, go);
        sword(c, x, y, -PI / 2, min(Y * 0.78, gap * 3.6), TEAM[j].g, t, { lit: go, glow: 0.25 * go });
        if (go > 0.98) add(c, () => bloom(c, x, rY - 6, 24, TEAM[j].g, 0.4 * breathe(t, 4 + i, 0.2)));
      } else {
        // the two places still empty: only a cold draft of dust
        motes(c, gap * 0.25, Y * 0.4, t, 14, '#c8ccd8', 0.35, 70 + i, { w: 0.1, dir: -1, dx: 0 });
      }
    }
    return { fr: null, P: null };
  }
  function a3Dawn(b, c, t, S) {
    const { X, Y, wide } = S, u = rise(t, 36.4, 42.8);
    const P = aim(mix3([0, 380, 1500], [0, 300, 1050], u), mix3([0, 1150, 3200], [0, 620, 2600], u), 0, { f: wide ? 620 : 700 });
    const dawn = lightUp(t, 36.4, 39);
    const items = hall(b, c, P, X, Y, t, { dawn: 0.5 + 0.5 * dawn, lit: 1, candles: 1, scene: dawn > 0.5 ? 'dawn' : 'war' });
    paint(items);
    const map = wmap(P), r = map(0, 2.75), w = map(0, 1.5);
    if (w) shafts(c, w[0], w[1], { angle: PI / 2, spread: 0.9, length: Y * 2, n: 9, width: 360, col: '#ffd8a0', a: 0.2 * dawn, t, seed: 61, motes: 120 });
    if (dawn > 0) wash(c, X, Y, '#ffd8a0', 0.1 * dawn);
    return { fr: frameAt(P), rose: r, P };
  }

  async function land({ robot }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc;
    const frame = vector(root.SentaiRobot.render(39), -200, -223, 400, 560), fp = finishPiece(sc);
    const key = vector(root.SentaiKeys.renderKey('ryusoulger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, kz = wide ? 0.42 : 0.46, keyAt = [wide ? -min(X - 160, 420) : -X * 0.55, wide ? -Y + 220 : -Y * 0.62];
    const S = { X, Y, wide }, lock = 18.6, crestCalm = calm(0.6);
    const list = [[0, a3Nave], [6, a3Doors], [15, a3Finish], [22, a3Oath], [28.5, a3Kneel], [32.5, a3Rack, Y * 0.1], [36.4, a3Dawn]];

    await shoot(46000, safe('Act 3', (b, c, t) => {
      const fadeOut = rise(t, 43.6, 46), show = 1 - fadeOut;
      b.globalAlpha = c.globalAlpha = show;
      const res = shots(b, c, t, S, list) || {};
      // the robot and, once it's on, the finish on its brow
      let fr = res.fr;
      if (fadeOut > 0 && fr) { const fx = (m.e + 200 * m.a) / k - X, fy = (m.f + 223 * m.d) / k - Y, fz = m.a / k; fr = [lerp(fr[0], fx, fadeOut), lerp(fr[1], fy, fadeOut), lerp(fr[2], fz, fadeOut)]; }
      if (fr) place(frame, fr[0], fr[1], fr[2], 0, rise(t, 0, 0.8) * show + fadeOut); else place(frame, 0, 0, 0.01, 0, 0);
      if (res.pc && t < lock) { place(fp, res.pc[0], res.pc[1], max(0.01, res.pc[2]), res.pc[3], res.pc[4] * show); finishGlow(c, [res.pc[0], res.pc[1]], max(0.3, res.pc[2] * 0.8), res.pc[4]); }
      else if (t >= lock && fr) { const hd = headOf(fr); place(fp, hd[0], hd[1], fr[2], 0, show + fadeOut); if (t < 22 && res.fr) add(c, () => bloom(c, hd[0], hd[1], 40 * fr[2] + 10, gold, 0.4 * swell(t, lock, lock + 0.8, 20.5, 22))); }
      else place(fp, 0, 0, 0.01, 0, 0);
      // the key: three soul stones rise from the crossed swords into its marks; the window's last stone lights its visor
      const keyA = rise(t, 22.6, 23.6) * show;
      const marks = MARKS.map((j, mm) => rise(t, 26.4 + mm * 0.3, 26.8 + mm * 0.3)), visor = lightUp(t, 41.2, 42.2), crest = crestCalm(t > 41.6 ? 1 : 0, t);
      if (res.meet) MARKS.forEach((j, mm) => { const fu = phase(t, 24.9 + mm * 0.3, 26.4 + mm * 0.3); if (fu > 0 && fu < 1) { const to = markAt(keyAt, kz, mm), p = curve(res.meet, [lerp(res.meet[0], to[0], 0.4), min(res.meet[1], to[1]) - Y * 0.3], to, ease(fu)); soul(c, p[0], p[1], lerp(20, 8 * kz + 3, fu), TEAM[j].g, t, 1, { halo: 0.6, rot: fu * 3 }); } });
      if (res.rose) { const fu = phase(t, 39.4, 41.2); if (fu > 0 && fu < 1) { const to = visorAt(keyAt, kz), p = curve(res.rose, [lerp(res.rose[0], to[0], 0.5), min(res.rose[1], to[1]) - 120], to, ease(fu)); soul(c, p[0], p[1], lerp(30, 10, fu), gold, t, 1, { halo: 1, rot: fu * 4 }); } }
      place(key, keyAt[0], keyAt[1], kz, 0, keyA);
      if (keyA > 0) keyLight(c, keyAt, kz, t, { marks, visor, crest, a: keyA });
      const call = gate(t, 42, 42.6, 44.4, 45.2);
      if (call > 0) { c.save(); c.globalAlpha *= call; label(c, wide ? min(X * 0.42, 440) : 0, wide ? -Y * 0.62 : Y * 0.72, 'RYUSOULGER!', wide ? 60 : 46, goldH); c.restore(); }
      if (t < 1.2) full(c, X, Y, rgba(ink, 1 - rise(t, 0, 1.2)));
    })).finished;
  }

  const flight = { duration: 44000, wake: false, trail, land };
  themes.ryusoulger = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
