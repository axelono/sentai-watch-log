// Dekaranger (2004) — Cuffs for a Crook. Premise only: the Special Police keep a galaxy-wide patrol, and their Earth
// branch guards Megalopolis, a city that alien criminals have made their haven, armed by a dealer in weapons. A rookie
// chases a jewel thief across a far planet in his patrol car, the court rules on his licence, and he is posted to
// Earth, where he drops in on four officers pinned down by a bat-winged alien and its android grunts; a dog-headed
// chief runs the base. The team changes with the SP License ("Emergency! Dekaranger!"), and the licence shows the
// court's judgement as a circle or a cross. The key's part, the wrist cuffs, is played as a pair of real handcuffs:
// they chase one crook from the far planet to Earth, click shut on him, hold him through the judgement, then let go
// and lock onto the robot. Red and blue siren light runs through all three acts and the key ends on a giant circle.
// Others are only hinted, with no colour or identity: a far patrol light that blinks once, an unmarked cruiser that
// paces the chase and peels away, and a sixth badge-shaped glint on a far star.
// Built for depth (Hurricaneger is the template): a perspective city of shaded glass towers, a banking chase through
// sky lanes, a top-down drop between skyscrapers, three-stop gradients with rim light, hundreds of particles.
// Kept apart from the GoGoFive rework's night city (this city is day and sunset), Timeranger (no freezing, cases or
// clocks) and Flashman (no star tunnel: space is a galaxy map and a fall to Earth).
(function (root) {
  'use strict';
  const { themes, svgEl, pageLayer, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, mix, polar, line, poly, disc, fade, glow,
    theatre, box, ring, label, ease, frac, rgba, light, deep, curve, ramp, cloud, streaks, puffs, ribbon } = root.SentaiKeyTurnKit.canvas;
  const { sin, cos, PI, min, max, floor, hypot, abs, pow, atan2 } = Math;
  const sides = [-1, 1], white = '#ffffff';

  const red = '#e8382f', blue = '#2b6fe8', green = '#27b85c', yellow = '#f4c531', pink = '#ff6fb0';
  const team = [blue, green, red, yellow, pink];          // the key's five marks, left to right; red takes the middle
  const order = [2, 1, 0, 1, 2];                           // centre out
  const police = '#1f5fb0', amber = '#ff865a', sirR = '#ff2f4a', sirB = '#2f7bff', ice = '#cfe6ff', ink = '#081226';
  const gem = '#b45cff', gemHi = '#7ff0ff', gemDeep = '#3a1260', gold = '#f2c14e';
  const markAt = (x, y, z, i) => [x + z * (i - 2) * 22, y + z * 80];
  const hubOf = (x, y, z) => [x, y + z * 10];
  const turn = (p, a) => [p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)];
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  // ---- The siren: red and blue light, the motif of all three acts. ----
  const flick = (t, rate = 1.6) => sin(t * rate * tau);
  function wash(c, X, Y, t, a, rate = 1.6) {
    if (a <= 0) return;
    const s = flick(t, rate);
    box(c, -X * 1.6, -Y * 1.6, X * 3.2, Y * 3.2, rgba(s > 0 ? sirR : sirB, clamp(a * 0.2 * abs(s), 0, 1)));
  }
  function beacon(c, x, y, t, a, reach, rate = 1.6, w = 0.2) {
    if (a <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= min(1, a);
    const ph = t * rate * tau;
    for (const [col, off] of [[sirR, 0], [sirB, PI]]) {
      const an = ph * 0.5 + off, e = polar(x, y, an, reach), on = max(0, sin(ph + off));
      poly(c, [[x, y], polar(x, y, an - w, reach), polar(x, y, an + w, reach)], fade(c, x, y, ...e, rgba(col, 0.5), rgba(col, 0.14), rgba(col, 0)));
      poly(c, [[x, y], polar(x, y, an - w * 0.4, reach), polar(x, y, an + w * 0.4, reach)], fade(c, x, y, ...e, rgba(white, 0.3), rgba(col, 0.1), rgba(col, 0)));
      glow(c, x, y, 70 + 50 * on, col, 0.5 + 0.5 * on);
    }
    c.restore();
  }
  function lightbar(c, x, y, w, t, rate = 2.2) {
    const s = flick(t, rate);
    box(c, x - w / 2, y - w * 0.09, w, w * 0.18, fade(c, 0, y - w * 0.09, 0, y + w * 0.09, '#e6ebf2', '#9aa4b2', '#4a5260'));
    for (const [d, col, on] of [[-1, sirR, max(0, s)], [1, sirB, max(0, -s)]]) {
      const lx = x + d * w * 0.26;
      box(c, lx - w * 0.2, y - w * 0.07, w * 0.4, w * 0.14, fade(c, lx, y - w * 0.07, lx, y + w * 0.07, light(col, 0.4 + 0.5 * on), col, deep(col, 0.4)));
      glow(c, lx, y, w * (0.5 + 1.5 * on), col, 0.3 + 0.7 * on);
    }
  }

  // ---- Badges, the licence and the court's verdict. ----
  const starPts = (x, y, R, r, rot = -PI / 2, n = 5) => Array.from({ length: n * 2 }, (_, i) => polar(x, y, rot + i * PI / n, i % 2 ? r : R));
  function badge(c, x, y, R, col, a = 1, rot = 0) {
    if (a <= 0 || R <= 0) return;
    c.save(); c.globalAlpha *= a;
    poly(c, starPts(x, y, R, R * 0.42, -PI / 2 + rot), fade(c, x - R, y - R, x + R, y + R, light(col, 0.6), col, deep(col, 0.5)), rgba(white, 0.8), max(0.8, R * 0.06));
    for (let i = 0; i < 5; i++) { const a0 = -PI / 2 + rot + i * tau / 5; poly(c, [[x, y], polar(x, y, a0, R), polar(x, y, a0 + PI / 5, R * 0.42)], rgba(white, 0.2)); }
    c.restore();
  }
  function verdict(c, x, y, r, u, t, a) {
    if (a <= 0 || u <= 0) return;
    c.save(); c.globalAlpha *= a;
    const lock = rise(u, 0.62, 0.7), pop = 1 + 0.35 * gate(u, 0.62, 0.66, 0.7, 0.85), fr = r * 1.5;
    poly(c, [[x - fr, y - fr], [x + fr, y - fr], [x + fr, y + fr], [x - fr, y + fr]], fade(c, x, y - fr, x, y + fr, rgba(ink, 0.7), rgba('#10264a', 0.55), rgba(ink, 0.7)), rgba(ice, 0.6), 3);
    for (let i = 1; i < 12; i++) line(c, [[x - fr, y - fr + i * fr / 6], [x + fr, y - fr + i * fr / 6]], rgba(ice, 0.07), 2);
    for (const [cx, cy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) line(c, [[x + cx * fr, y + cy * (fr - 22)], [x + cx * fr, y + cy * fr], [x + cx * (fr - 22), y + cy * fr]], rgba(white, 0.9), 4);
    if (lock < 1) {
      c.save(); c.globalAlpha *= 1 - lock;
      if (floor(t * 8) % 2 === 0) {
        glow(c, x, y, r * 1.8, sirR, 0.5);
        line(c, [[x - r * 0.7, y - r * 0.7], [x + r * 0.7, y + r * 0.7]], sirR, r * 0.24); line(c, [[x + r * 0.7, y - r * 0.7], [x - r * 0.7, y + r * 0.7]], sirR, r * 0.24);
      } else { glow(c, x, y, r * 1.8, sirB, 0.5); ring(c, x, y, r, rgba(sirB, 0.9), r * 0.22); }
      c.restore();
    }
    if (lock > 0) {
      c.save(); c.globalAlpha *= lock;
      glow(c, x, y, r * 3.2 * pop, amber, 0.75);
      ring(c, x, y, r * pop, rgba(amber, 0.95), r * 0.32); ring(c, x, y, r * pop, white, r * 0.12);
      for (let i = 0; i < 18; i++) { const an = i * tau / 18 + t * 0.2; line(c, [polar(x, y, an, r * 1.4 * pop), polar(x, y, an, r * (1.7 + 0.5 * noise(i + 5)) * pop)], rgba(white, 0.55), 3); }
      c.restore();
    }
    c.restore();
  }
  // The SP License: a hinged badge case. (x, y) is the hinge; open runs 0 to 1 as the badge cover flips up.
  function licence(c, x, y, s, open, mark, t, a = 1) {
    if (a <= 0 || s <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    poly(c, [[-30, 0], [30, 0], [27, 64], [-27, 64]], fade(c, -30, 0, 30, 64, '#7a8696', '#343c4a', '#10141c'), rgba(white, 0.55), 2);
    poly(c, [[-21, 8], [21, 8], [21, 48], [-21, 48]], fade(c, 0, 8, 0, 48, '#1c3458', '#0a1426'));
    if (mark === 'O') { glow(c, 0, 28, 40, amber, 0.7 + 0.3 * sin(t * 12)); ring(c, 0, 28, 12, rgba(amber, 0.95), 5); ring(c, 0, 28, 12, white, 1.6); }
    else if (mark === 'X') { glow(c, 0, 28, 40, sirR, 0.8); line(c, [[-11, 17], [11, 39]], sirR, 5); line(c, [[11, 17], [-11, 39]], sirR, 5); }
    else for (let i = 0; i < 4; i++) line(c, [[-16, 14 + i * 9], [16 - 12 * noise(i + 4), 14 + i * 9]], rgba(ice, 0.35), 2);
    for (let i = 0; i < 3; i++) disc(c, -12 + i * 12, 56, 3, i === 1 ? rgba(amber, 0.9) : rgba(ice, 0.6));
    const k = cos(clamp(open, 0, 1) * PI), hh = 62 * k;
    poly(c, [[-30, 0], [30, 0], [30 - 3 * abs(k), hh], [-30 + 3 * abs(k), hh]], fade(c, 0, 0, 0, hh || 1, '#2a5ab8', police, deep(police, 0.5)), rgba(white, 0.6), 1.6);
    if (abs(k) > 0.08) { c.save(); c.translate(0, hh / 2); c.scale(1, abs(k)); badge(c, 0, 0, 18, gold); c.restore(); }
    c.restore();
  }

  // ---- People. Feet at (x, y); about 230 units tall at s = 1. kind: 'suit', 'civ' (an officer's jacket) or 'grunt'. ----
  function officer(c, x, y, s, col, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0) return [x, y];
    const kind = o.kind || 'suit', civ = kind === 'civ', grunt = kind === 'grunt';
    const f = o.face ?? 1, st = o.step ?? 0, raise = o.raise ?? 0, sal = o.salute ?? 0, cr = o.crouch ?? 0, aim = o.aim ?? 0;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * f, s); c.rotate(o.lean ?? 0);
    const dy = cr * 42, ls = sin(st) * 20 * (1 - cr);
    const body = grunt ? '#4a525e' : civ ? '#1c2a44' : col, legC = grunt ? '#2a3038' : civ ? '#141c2c' : '#1a1d24';
    const hip = -92 + dy, sh = -160 + dy, hd = -186 + dy;
    const kF = [-6 + ls * 0.4 - cr * 18, -46 + dy * 0.3], fF = [-10 + ls - cr * 10, 0], kN = [8 - ls * 0.4 + cr * 24, -46 + dy * 0.3], fN = [10 - ls + cr * 8, 0];
    line(c, [[-7, hip], kF, fF], deep(legC, 0.35), 18); line(c, [fF, [fF[0] + 12, 0]], '#0a0c10', 9);
    const shF = [-20, sh + 8], shN = [21, sh + 8];
    line(c, [shF, [shF[0] - 6, sh + 44], grunt ? [-34, hip + 4] : [-26 + sin(st) * 10, hip + 6]], deep(body, 0.45), 14);
    poly(c, [[-27, sh + 2], [27, sh + 2], [19, hip], [-19, hip]], fade(c, -27, 0, 27, 0, light(body, 0.4), body, deep(body, 0.55)));
    if (civ) { line(c, [[-3, sh + 4], [-6, hip]], rgba(col, 0.9), 4); line(c, [[-22, sh + 6], [22, sh + 6]], rgba(col, 0.8), 3); badge(c, -12, sh + 28, 5, gold); }
    else if (grunt) for (let i = 0; i < 4; i++) line(c, [[-20, sh + 16 + i * 14], [20, sh + 16 + i * 14]], rgba('#8a94a4', 0.35), 2);
    else {
      poly(c, [[15, sh + 14], [27, sh + 2], [19, hip], [11, hip]], rgba('#0c0f16', 0.85));
      line(c, [[-25, sh + 6], [0, sh + 16], [25, sh + 6]], rgba(white, 0.92), 4); line(c, [[-17, hip - 12], [17, hip - 12]], rgba(white, 0.5), 2);
      badge(c, -11, sh + 30, 7, gold);
    }
    box(c, -20, hip - 6, 40, 8, grunt ? '#2a2f38' : '#d4dae4');
    line(c, [[25, sh + 4], [18, hip]], rgba(white, 0.45), 2);
    line(c, [[7, hip], kN, fN], legC, 19); line(c, [[4, hip + 4], [kN[0] - 4, kN[1]]], rgba(white, 0.14), 4);
    if (kind === 'suit') line(c, [[11, hip + 6], [kN[0] + 5, kN[1]], [fN[0] + 4, -10]], rgba(col, 0.9), 4);
    line(c, [fN, [fN[0] + 13, 0]], '#0a0c10', 10);
    if (civ) {
      disc(c, 0, hd, 18, fade(c, -18, hd - 18, 18, hd + 18, '#ffe0c4', '#e0a880', '#9a6a4a'));
      poly(c, [[-19, hd - 2], [-16, hd - 18], [0, hd - 24], [17, hd - 16], [19, hd - 4], [8, hd - 12], [-8, hd - 10]], '#1a1210');
    } else if (grunt) {
      disc(c, 0, hd, 19, fade(c, -19, hd - 19, 19, hd + 19, '#9aa4b2', '#4a525e', '#1a1e24'));
      box(c, -14, hd - 4, 28, 7, '#1a0a0e'); glow(c, 4, hd, 24, sirR, 0.8); box(c, -10, hd - 2, 22, 3, '#ff7a7a');
      for (const d of sides) poly(c, [[d * 19, hd - 6], [d * 27, hd - 26], [d * 12, hd - 16]], '#2a3038');
    } else {
      disc(c, 0, hd, 21, fade(c, -21, hd - 21, 21, hd + 21, light(col, 0.5), col, deep(col, 0.5)));
      poly(c, [[-15, hd - 8], [16, hd - 8], [13, hd + 7], [-12, hd + 7]], fade(c, 0, hd - 8, 0, hd + 7, '#3a4a66', '#06080e'));
      line(c, [[-12, hd - 5], [12, hd - 5]], rgba(white, 0.35), 2);
      poly(c, [[-8, hd + 9], [8, hd + 9], [5, hd + 18], [-5, hd + 18]], fade(c, 0, hd + 9, 0, hd + 18, '#eef2f8', '#8a94a4'));
      c.beginPath(); c.arc(0, hd, 21, -1.3, 0.4); c.lineWidth = 2.5; c.strokeStyle = rgba(white, 0.7); c.stroke();
    }
    let hand, el;
    if (sal > 0) { el = mix([30, sh + 46], [36, sh - 4], sal); hand = mix([24, hip + 4], [8, hd - 10], sal); }
    else if (raise > 0) { el = mix([30, sh + 46], [34, sh - 30], raise); hand = mix([24 - sin(st) * 10, hip + 4], [26, hd - 72], raise); }
    else if (aim > 0) { el = mix([30, sh + 46], [50, sh + 12], aim); hand = mix([24, hip + 4], [74, sh + 12], aim); }
    else { el = [30, sh + 46]; hand = [24 - sin(st) * 10, hip + 4]; }
    line(c, [shN, el, hand], body, 15); line(c, [shN, el], rgba(white, 0.14), 4);
    disc(c, ...hand, 7, civ ? '#e0a880' : grunt ? '#2a3038' : white);
    if (raise > 0 && o.licence !== undefined) licence(c, hand[0], hand[1] - 46, 0.72, o.licence, o.mark, o.t ?? 0);
    if (aim > 0 && !grunt) { box(c, hand[0] - 2, hand[1] - 9, 30, 10, '#2a2f38'); box(c, hand[0] + 4, hand[1] - 1, 8, 12, '#2a2f38'); }
    if (grunt && o.shield) {
      const sx = 22, sy = sh + 6;
      poly(c, [[sx, sy - 22], [sx + 28, sy - 12], [sx + 28, hip + 34], [sx, hip + 44]], fade(c, sx, sy, sx + 28, hip, '#d8e0ea', '#6a7686', '#2a323c'), rgba(white, 0.6), 2);
      line(c, [[sx + 6, sy - 10], [sx + 6, hip + 30]], rgba(white, 0.4), 2); disc(c, sx + 14, (sy + hip) / 2 + 6, 5, rgba(sirR, 0.8));
    }
    c.restore();
    return [x + hand[0] * s * f, y + hand[1] * s];
  }
  // Suit-up: the jacket turns into the suit under a light grid that scans down the figure.
  function suitUp(c, x, y, s, col, u, o = {}) {
    if (u <= 0) return officer(c, x, y, s, col, { ...o, kind: 'civ' });
    if (u >= 1) return officer(c, x, y, s, col, o);
    const top = y - 240 * s, cut = lerp(top, y + 4, u);
    c.save(); c.beginPath(); c.rect(x - 220 * s, cut, 440 * s, y - cut + 12 * s); c.clip(); officer(c, x, y, s, col, { ...o, kind: 'civ' }); c.restore();
    c.save(); c.beginPath(); c.rect(x - 220 * s, top - 90 * s, 440 * s, cut - top + 90 * s); c.clip();
    const h = officer(c, x, y, s, col, o);
    for (let i = 0; i < 9; i++) line(c, [[x - 60 * s + i * 15 * s, top], [x - 60 * s + i * 15 * s, cut]], rgba(light(col, 0.4), 0.35), 1.2);
    for (let yy = top; yy < cut; yy += 14 * s) line(c, [[x - 60 * s, yy], [x + 60 * s, yy]], rgba(light(col, 0.5), 0.3), 1);
    c.restore();
    line(c, [[x - 70 * s, cut], [x + 70 * s, cut]], rgba(white, 0.9), 3 * s + 1); glow(c, x, cut, 100 * s, col, 0.8);
    return h;
  }

  // ---- The crook: a jewel thief with a cracked crystal shell and a sack of loot. Returns both wrists. ----
  function crook(c, x, y, s, t, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0) return { near: [x, y], far: [x, y] };
    const f = o.face ?? 1, st = o.step ?? 0, cuffed = o.cuffed ?? 0, power = o.power ?? 0, rot = o.rot ?? 0;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * f, s); c.rotate(rot);
    const ls = sin(st) * 22, hip = -96, sh = -176, hd = -206;
    disc(c, -36, sh + 30, 38, fade(c, -72, sh - 8, 0, sh + 68, '#6a5a48', '#3a2e22', '#1a140e'));
    for (let i = 0; i < 9; i++) {
      const p = [-36 + (noise(i + 60) - 0.5) * 50, sh + 2 + noise(i + 61) * 20];
      poly(c, starPts(p[0], p[1], 7, 3, t + i, 4), i % 2 ? gemHi : gem); glow(c, ...p, 16, i % 2 ? gemHi : gem, 0.4 + 0.4 * sin(t * 5 + i));
    }
    line(c, [[-10, hip], [-8 + ls * 0.4, -48], [-12 + ls, 0]], '#1c1028', 24);
    line(c, [[10, hip], [10 - ls * 0.4, -48], [12 - ls, 0]], '#2a1a3a', 25);
    line(c, [[-12 + ls, 0], [4 + ls, 0]], '#0c0612', 12); line(c, [[12 - ls, 0], [28 - ls, 0]], '#0c0612', 12);
    const wF = mix([-30 + sin(st) * 14, hip + 4], [8, hip - 6], cuffed);
    line(c, [[-30, sh + 10], mix([-40, sh + 50], [-20, sh + 54], cuffed), wF], '#24143a', 19);
    poly(c, [[-40, sh - 2], [0, sh - 14], [40, sh - 2], [34, hip + 4], [-30, hip + 4]], fade(c, -40, sh, 40, hip, '#6a3aa0', '#3a1a66', '#14082a'));
    for (let i = 0; i < 6; i++) {
      const cx = -26 + (i % 3) * 26, cy = sh + 16 + floor(i / 3) * 34, col = i % 2 ? gemHi : gem;
      poly(c, [[cx, cy - 16], [cx + 12, cy], [cx, cy + 16], [cx - 12, cy]], fade(c, cx - 12, cy - 16, cx + 12, cy + 16, light(col, 0.5), col, deep(gem, 0.5)), rgba(white, 0.5), 1.4);
    }
    for (const d of sides) poly(c, [[d * 24, sh - 8], [d * 46, sh - 54], [d * 40, sh - 4]], fade(c, 0, sh - 54, 0, sh, '#e8fbff', gemHi, deep(gem, 0.3)));
    line(c, [[38, sh], [32, hip]], rgba(white, 0.4), 2);
    glow(c, 0, sh + 40, 80, gem, 0.25 + 0.6 * power);
    disc(c, 0, hd, 20, fade(c, -20, hd - 20, 20, hd + 20, '#7a5ab0', '#3a1a66', '#14082a'));
    for (let i = 0; i < 4; i++) poly(c, [[-14 + i * 9, hd - 14], [-10 + i * 9, hd - 34 - 6 * (i % 2)], [-6 + i * 9, hd - 14]], i % 2 ? gemHi : gem);
    glow(c, 6, hd - 2, 22, '#ff4ad8', 0.9); disc(c, 7, hd - 2, 4, '#ffd0f4'); disc(c, -4, hd - 2, 3, '#ffd0f4');
    const wN = mix([30 - sin(st) * 14, hip + 4], [42, hip - 8], cuffed);
    line(c, [[30, sh + 10], mix([42, sh + 50], [40, sh + 54], cuffed), wN], '#3a1a66', 20);
    if (power > 0) glow(c, ...wN, 50, gem, power);
    disc(c, ...wN, 9, '#2a1a3a');
    c.restore();
    const at = p => { const q = turn([p[0] * s * f, p[1] * s], rot * f); return [x + q[0], y + q[1]]; };
    return { near: at(wN), far: at(wF) };
  }
  function jets(c, x, y, s, t, a) {
    if (a <= 0) return;
    for (const d of sides) {
      const fx = x + d * 14 * s, fl = (60 + 20 * sin(t * 40 + d)) * s;
      poly(c, [[fx - 8 * s, y], [fx + 8 * s, y], [fx, y + fl]], fade(c, fx, y, fx, y + fl, rgba(white, a), rgba(gemHi, 0.7 * a), rgba(gemHi, 0)));
      glow(c, fx, y + 8 * s, 30 * s, gemHi, a);
    }
  }

  // ---- The bat-winged alien and its swarm. ----
  function bat(c, x, y, s, ph, col = '#2a1438') {
    if (s <= 0) return;
    const fl = sin(ph) * 0.8;
    c.save(); c.translate(x, y); c.scale(s, s);
    for (const d of sides) poly(c, [[0, 0], [d * 14, -6 - fl * 14], [d * 26, -2 - fl * 18], [d * 22, 6], [d * 14, 3], [d * 8, 8]], col);
    disc(c, 0, 1, 5, col); disc(c, -2, -1, 1.3, '#ffd84a'); disc(c, 2, -1, 1.3, '#ffd84a');
    c.restore();
  }
  function batAlien(c, x, y, s, t, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); c.rotate(o.rot ?? 0);
    const fl = sin(t * (o.flap ?? 5));
    for (const d of sides) {
      const tip = [d * 170, -70 - fl * 60], mid = [d * 120, -110 - fl * 40];
      const pts = [[d * 18, -40], mid, tip, [d * 150, fl * 20], [d * 118, 24 + fl * 10], [d * 92, 6 + fl * 12], [d * 66, 34 + fl * 6], [d * 44, 10], [d * 22, 20]];
      poly(c, pts, fade(c, 0, -100, d * 170, 30, '#7a3a8e', '#4a1c5e', '#1c0828'));
      for (const p of [tip, [d * 150, fl * 20], [d * 92, 6 + fl * 12], [d * 44, 10]]) line(c, [[d * 18, -40], p], rgba('#c9a0e0', 0.45), 3);
      line(c, [[d * 18, -40], mid, tip], rgba('#e8c8ff', 0.6), 4);
    }
    c.beginPath(); c.ellipse(0, 0, 34, 56, 0, 0, tau); c.fillStyle = fade(c, -34, -56, 34, 56, '#8a4a9a', '#4a1c5e', '#1c0828'); c.fill();
    for (let i = 0; i < 4; i++) line(c, [[-16, -20 + i * 14], [16, -20 + i * 14]], rgba('#c9a0e0', 0.25), 2);
    disc(c, 0, -64, 26, fade(c, -26, -90, 26, -38, '#9a5aaa', '#4a1c5e', '#1c0828'));
    for (const d of sides) poly(c, [[d * 8, -84], [d * 30, -126], [d * 24, -76]], fade(c, 0, -126, 0, -76, '#c9a0e0', '#4a1c5e'));
    for (const d of sides) { glow(c, d * 10, -68, 24, '#ffd84a', 0.8); disc(c, d * 10, -68, 5, '#fff2a0'); }
    for (const d of sides) poly(c, [[d * 7, -52], [d * 2, -52], [d * 4, -41]], white);
    c.restore();
  }

  // ---- The dealer: a hooded figure with a long pale hand. Returns where its hand is. ----
  function dealer(c, x, y, s, t, a, reach = 0) {
    if (a <= 0) return [x, y];
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    poly(c, [[-60, 0], [-36, -170], [0, -200], [40, -168], [64, 0]], fade(c, -60, -200, 64, 0, '#5a1a40', '#2a0a1e', '#0a0208'));
    for (let i = 0; i < 5; i++) line(c, [[-30 + i * 15, -150], [-44 + i * 24, 0]], rgba('#8a3a6a', 0.25), 2);
    poly(c, [[-30, -170], [0, -232], [32, -170], [18, -150], [-16, -150]], fade(c, 0, -232, 0, -150, '#6a2a50', '#1a0610'));
    poly(c, [[-14, -186], [14, -186], [10, -160], [-10, -160]], '#05010a');
    for (const d of sides) { glow(c, d * 6, -176, 16, '#c06aff', 0.6 + 0.3 * sin(t * 3)); disc(c, d * 6, -176, 2.4, '#f0d0ff'); }
    const hx = 40 + 80 * reach, hy = -100;
    line(c, [[30, -130], [hx, hy]], '#3a0e2a', 14);
    poly(c, [[hx, hy - 8], [hx + 26, hy - 10], [hx + 32, hy - 2], [hx + 26, hy + 4], [hx, hy + 6]], fade(c, hx, hy - 10, hx + 30, hy + 6, '#c8b8d8', '#8a7a9a'));
    c.restore();
    return [x + (hx + 30) * s, y + hy * s];
  }
  function crate(c, x, y, s, open, col, t, a = 1) {
    if (a <= 0 || s <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    poly(c, [[-30, 0], [30, 0], [30, -40], [-30, -40]], fade(c, -30, -40, 30, 0, '#5a6272', '#2a303a', '#14181e'), rgba(white, 0.4), 1.5);
    poly(c, [[30, 0], [44, -10], [44, -50], [30, -40]], '#1a1e26');
    line(c, [[-30, -20], [30, -20]], rgba(col, 0.9), 2.5); glow(c, 0, -20, 40, col, 0.5 + 0.3 * sin(t * 6));
    c.save(); c.translate(-30, -40); c.rotate(-open * 1.2);
    poly(c, [[0, 0], [60, 0], [74, -10], [14, -10]], fade(c, 0, -10, 74, 0, '#6a7282', '#2a303a'), rgba(white, 0.4), 1.5);
    c.restore();
    if (open > 0) { poly(c, [[-26, -40], [34, -40], [64, -220], [-54, -220]], fade(c, 0, -40, 0, -220, rgba(col, 0.6 * open), rgba(col, 0))); glow(c, 4, -44, 80, col, open); }
    c.restore();
  }
  // The chief at the base window: a tall dog-headed silhouette. y is the bottom of the window.
  function chief(c, x, y, s, nod, a) {
    if (a <= 0 || s <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    poly(c, [[-40, 0], [-34, -60], [-16, -74], [16, -74], [34, -60], [40, 0]], '#0a0e18');
    c.translate(0, -80); c.rotate(0.2 * nod);
    poly(c, [[-14, 6], [-16, -16], [-12, -48], [-5, -22], [5, -22], [12, -48], [16, -16], [14, 6]], '#0a0e18');
    poly(c, [[8, -6], [32, 0], [28, 8], [8, 10]], '#0a0e18');
    glow(c, 6, -10, 10, amber, 0.8);
    c.restore();
  }

  // ---- Vehicles: the patrol cruiser from behind, the thief's digger from behind, the crystal escape pod. ----
  function cruiser(c, x, y, s, t, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0) return;
    const mark = !o.unmarked, b0 = mark ? '#f2f5fa' : '#a4aab4', b1 = mark ? '#b9c2d0' : '#646a74', b2 = mark ? '#5a6478' : '#2a2e36';
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); c.rotate(o.rot ?? 0);
    c.beginPath(); c.ellipse(0, 4, 120, 16, 0, 0, tau); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fill();
    for (const d of sides) { box(c, d * 74 - 16, -30, 32, 30, '#0c0e12'); line(c, [[d * 74 - 12, -24], [d * 74 + 12, -24]], rgba(white, 0.15), 2); }
    poly(c, [[-100, -22], [100, -22], [94, -70], [-94, -70]], fade(c, 0, -70, 0, -22, b0, b1, b2), rgba(white, 0.5), 1.5);
    if (mark) { box(c, -99, -48, 198, 10, police); box(c, -99, -38, 198, 3, amber); }
    poly(c, [[-74, -70], [74, -70], [56, -112], [-56, -112]], fade(c, 0, -112, 0, -70, b1, b0));
    poly(c, [[-62, -74], [62, -74], [48, -106], [-48, -106]], fade(c, -60, -106, 60, -74, '#2a3a54', '#0a1020', '#1a2a44'));
    line(c, [[-28, -106], [-48, -74]], rgba(white, 0.22), 6);
    for (const d of sides) { box(c, d * 84 - 12, -62, 24, 12, '#c8102a'); glow(c, d * 84, -56, 40, '#ff3048', 0.6); }
    box(c, -24, -40, 48, 14, '#e8ecf2');
    if (mark) lightbar(c, 0, -118, 110, t, o.rate ?? 2.2);
    c.restore();
  }
  function digger(c, x, y, s, t, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.ellipse(0, 6, 190, 22, 0, 0, tau); c.fillStyle = 'rgba(40,10,0,0.35)'; c.fill();
    for (const d of sides) {
      poly(c, [[d * 70, 0], [d * 170, 0], [d * 176, -60], [d * 64, -60]], fade(c, d * 64, -60, d * 176, 0, '#4a4440', '#2a2420', '#0e0c0a'));
      for (let i = 0; i < 6; i++) { const yy = -56 + frac(i / 6 + t * 1.4) * 54; line(c, [[d * 68, yy], [d * 172, yy]], rgba('#8a7a6a', 0.5), 3); }
    }
    poly(c, [[-120, -60], [120, -60], [110, -140], [-110, -140]], fade(c, 0, -140, 0, -60, '#ffd27a', '#e09a2a', '#8a4a10'), rgba(white, 0.4), 2);
    for (let i = 0; i < 5; i++) line(c, [[-100 + i * 50, -64], [-96 + i * 50, -136]], rgba('#5a2a08', 0.35), 3);
    poly(c, [[-70, -140], [70, -140], [56, -200], [-56, -200]], fade(c, 0, -200, 0, -140, '#ffe2a0', '#d08a2a'));
    poly(c, [[-48, -146], [48, -146], [40, -192], [-40, -192]], fade(c, -40, -192, 40, -146, '#2a3a4a', '#0a1018'));
    const sw = o.swing ?? 0, ax = 60, ay = -150, el = [ax + 60, ay - 160 + 40 * sw], cl = [el[0] - 40 + 80 * sw, el[1] - 90];
    line(c, [[ax, ay], el, cl], '#c07a1a', 26); line(c, [[ax, ay], el, cl], rgba('#ffe2a0', 0.4), 6);
    for (const d of [-1, 0, 1]) line(c, [cl, [cl[0] + d * 26, cl[1] - 40], [cl[0] + d * 34, cl[1] - 64]], '#3a3430', 9);
    if (o.loot) for (let i = 0; i < 7; i++) {
      const p = [cl[0] + (noise(i + 90) - 0.5) * 50, cl[1] - 34 - noise(i + 91) * 30];
      poly(c, starPts(...p, 10, 4, t * 2 + i, 4), i % 2 ? gemHi : gem); glow(c, ...p, 28, i % 2 ? gemHi : gem, 0.7);
    }
    for (const d of sides) { box(c, d * 100 - 10, -100, 20, 12, '#c8102a'); glow(c, d * 100, -94, 30, '#ff4a3a', 0.5); }
    c.restore();
  }
  function pod(c, x, y, s, t, a, an = -PI / 2) {
    if (a <= 0 || s <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(an + PI / 2); c.scale(s, s);
    poly(c, [[0, -80], [30, -10], [22, 50], [-22, 50], [-30, -10]], fade(c, -30, -80, 30, 50, light(gem, 0.5), gem, gemDeep), rgba(white, 0.6), 2);
    poly(c, [[0, -80], [12, -10], [0, 40], [-12, -10]], rgba(white, 0.2));
    glow(c, 0, 60, 70, gemHi, 0.9);
    poly(c, [[-14, 50], [14, 50], [0, 130 + 30 * sin(t * 30)]], fade(c, 0, 50, 0, 150, rgba(white, 0.9), rgba(gemHi, 0.5), rgba(gemHi, 0)));
    c.restore();
  }
  function vault(c, x, y, s, crack, t) {
    if (s <= 0) return;
    c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.arc(0, 0, 160, PI, tau); c.closePath(); c.fillStyle = fade(c, -160, -160, 160, 0, '#eef2f8', '#9aa6b8', '#3a4458'); c.fill();
    for (let j = 1; j < 6; j++) { const yy = -160 * sin(j * PI / 12), hw = 160 * cos(j * PI / 12); line(c, [[-hw, yy], [hw, yy]], rgba('#3a4458', 0.35), 2); }
    for (let j = 1; j < 6; j++) { c.beginPath(); c.ellipse(0, 0, 160 * abs(cos(j * PI / 6)), 160, 0, PI, tau); c.lineWidth = 1.5; c.strokeStyle = rgba('#3a4458', 0.25); c.stroke(); }
    box(c, -172, -8, 344, 14, fade(c, 0, -8, 0, 6, '#8a96a8', '#3a4458'));
    poly(c, [[-40, -6], [40, -6], [34, -74], [-34, -74]], fade(c, 0, -74, 0, 0, '#3a4458', '#1a2030'));
    badge(c, 0, -110, 18, gold);
    if (crack > 0) {
      const o = [48, -96];
      for (let i = 0; i < 9; i++) {
        const an = i * tau / 9 + noise(i + 140), pts = [o];
        for (let q = 1; q < 5; q++) pts.push(polar(o[0] + (noise(i * 5 + q + 141) - 0.5) * 18, o[1] + (noise(i * 5 + q + 142) - 0.5) * 18, an, q * 26 * crack));
        line(c, pts, rgba(white, 0.9), 3); line(c, pts, rgba(gemHi, 0.5), 7);
      }
      glow(c, ...o, 160 * crack, gemHi, crack * (0.7 + 0.3 * sin(t * 9)));
    }
    c.restore();
  }

  // ---- The patrol network: a spiral galaxy with patrol lanes between beacons. ----
  const NODES = Array.from({ length: 13 }, (_, i) => ({ arm: i % 4, d: 0.22 + 0.7 * noise(i + 130), j: (noise(i + 131) - 0.5) * 0.3 }));
  NODES[0] = { arm: 0, d: 0.1, j: 0 };
  const LANES = [[0, 1], [0, 2], [0, 3], [1, 4], [2, 5], [3, 6], [4, 7], [5, 8], [6, 9], [7, 10], [8, 11], [9, 12], [1, 5], [2, 6], [10, 11]];
  const FAR = 5, EARTH = 13, SIXTH = 11;
  function gpos(cx, cy, R, arm, d, j, t) { const an = arm * tau / 4 + d * 4.4 + j + t * 0.025; return [cx + cos(an) * d * R, cy + sin(an) * d * R * 0.42]; }
  function galaxy(c, cx, cy, R, t, a, o = {}) {
    if (a <= 0) return null;
    c.save(); c.globalAlpha *= a;
    glow(c, cx, cy, R * 1.3, '#4a5ad8', 0.3); glow(c, cx, cy, R * 0.6, '#9a7aff', 0.25); glow(c, cx, cy, R * 0.28, '#fff2d8', 0.95);
    for (let i = 0; i < 640; i++) {
      const arm = i % 4, d = pow(noise(i + 11), 0.75), j = (noise(i + 12) - 0.5) * (0.6 - 0.3 * d), p = gpos(cx, cy, R, arm, d, j, t), n = noise(i + 14);
      disc(c, ...p, (0.5 + 1.8 * noise(i + 13)) * (1.2 - d * 0.6) * min(3, R / 800 + 0.4), rgba(n > 0.75 ? '#ffd9a8' : n > 0.4 ? '#cfe0ff' : white, 0.3 + 0.55 * noise(i + 15)));
    }
    const P = NODES.map(nd => gpos(cx, cy, R, nd.arm, nd.d, nd.j, t));
    P.push(gpos(cx, cy, R, 2, 0.58, 0.08, t));
    const earth = o.earth ?? 0, lanes = LANES.concat([[EARTH, 5], [EARTH, 8], [EARTH, 2]]);
    for (const [i, j] of lanes) {
      const on = i === EARTH || j === EARTH ? earth : 1;
      if (on <= 0) continue;
      const to = i === EARTH ? mix(P[i], P[j], min(1, on * 1.4)) : P[j];
      line(c, [P[i], to], rgba(ice, 0.2 * on), 1.6);
      for (let q = 0; q < 3; q++) { const u = frac(t * 0.18 + q / 3 + noise(i * 9 + j)), p = mix(P[i], P[j], u); glow(c, ...p, 9, q % 2 ? sirR : sirB, on * 0.9); disc(c, ...p, 1.6, white); }
    }
    P.forEach((p, i) => {
      if (i === EARTH) return;
      const pul = 0.5 + 0.5 * sin(t * 2.4 + i), u = frac(t * 0.5 + noise(i));
      glow(c, ...p, 18 + 10 * pul, i ? ice : amber, 0.7); disc(c, ...p, i ? 2.6 : 4, white); ring(c, ...p, 10 + 30 * u, rgba(ice, 0.4 * (1 - u)), 1.5);
    });
    if (earth > 0) {
      const p = P[EARTH], u = frac(t * 0.6);
      glow(c, ...p, 40 + 120 * gate(earth, 0, 0.15, 0.3, 1), '#7ad0ff', earth); disc(c, ...p, 6, fade(c, p[0] - 6, p[1] - 6, p[0] + 6, p[1] + 6, '#bfe8ff', '#2a7ac8', '#0a2a5a'));
      ring(c, ...p, 12 + 50 * u, rgba('#7ad0ff', earth * (1 - u)), 2);
    }
    if ((o.hq ?? 1) > 0) badge(c, P[0][0], P[0][1] - 24, 14 * (o.hq ?? 1), gold);
    c.restore();
    return P;
  }

  // ---- The far planet under twin suns, seen from a patrol car's chase camera. ----
  function planet(c, X, Y, t, v) {
    const { hz, travel, vx = 0 } = v;
    box(c, -X * 1.6, -Y * 1.6, X * 3.2, hz + Y * 1.6 + 2, fade(c, 0, -Y, 0, hz, '#0e1a36', '#4a3a72', '#e8784a', '#ffd394'));
    for (let i = 0; i < 80; i++) disc(c, (noise(i + 150) - 0.5) * X * 2.4, -Y + noise(i + 151) * (hz + Y) * 0.5, 0.8 + noise(i + 152), rgba(white, 0.4 * (1 - noise(i + 151))));
    const sA = [-X * 0.42, hz - 90], sB = [-X * 0.16, hz - 190];
    glow(c, ...sA, 420, '#ffb46a', 0.8); disc(c, ...sA, 70, fade(c, sA[0], sA[1] - 70, sA[0], sA[1] + 70, '#fffbe8', '#ffd08a', '#ff9a4a'));
    glow(c, ...sB, 220, '#bfe8ff', 0.7); disc(c, ...sB, 30, fade(c, sB[0], sB[1] - 30, sB[0], sB[1] + 30, white, '#d8f2ff', '#8ac8f0'));
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 12; i++) { const an = PI * 0.12 + i * 0.11 + 0.03 * sin(t * 0.4 + i); poly(c, [sA, polar(...sA, an - 0.02, X * 2.5), polar(...sA, an + 0.02, X * 2.5)], rgba('#ffd8a0', 0.05)); }
    c.restore();
    for (let L = 0; L < 2; L++) {
      const cols = L ? ['#6a4a8a', '#3a2450'] : ['#a684c4', '#5a4278'], W = 2.8 * X;
      for (let i = 0; i < 18; i++) {
        const raw = (noise(i + 160 + L * 40) - 0.5) * W - travel * (L ? 0.5 : 0.18) - vx * (L ? 0.3 : 0.1), px = ((raw % W) + W * 1.5) % W - W / 2;
        const h = (L ? 90 : 50) + noise(i + 161 + L * 40) * (L ? 170 : 110), w = 16 + noise(i + 162 + L * 40) * 26;
        poly(c, [[px - w, hz + 2], [px - w * 0.3, hz - h * 0.8], [px, hz - h], [px + w * 0.4, hz - h * 0.7], [px + w, hz + 2]], fade(c, px, hz - h, px, hz, ...cols));
        line(c, [[px, hz - h], [px + w * 0.4, hz - h * 0.7]], rgba('#ffe0c0', 0.5), 1.5);
      }
    }
    box(c, -X * 1.6, hz, X * 3.2, Y * 2.2, fade(c, 0, hz, 0, Y * 1.2, '#f0a066', '#b45a2c', '#4a1a0c'));
    for (let i = 0; i < 22; i++) {
      const u = frac(i / 22 + travel * 0.0024), y = hz + (Y * 1.3 - hz) * pow(u, 2.2), pts = [];
      for (let q = 0; q <= 12; q++) pts.push([-X * 1.5 + q * X * 0.25, y + sin(q * 1.3 + i) * 6 * u]);
      line(c, pts, rgba(u > 0.5 ? '#6a2410' : '#ffd0a0', 0.25 * u + 0.05), 1 + 4 * u);
    }
    for (let i = 0; i < 80; i++) {
      const u = frac(noise(i + 170) + travel * 0.0032 * (0.8 + 0.4 * noise(i + 171))), d = noise(i + 172) > 0.5 ? 1 : -1, sp = 0.25 + noise(i + 173);
      const x = vx + d * (40 + 1500 * u * u) * sp, y = hz + (Y * 1.3 - hz) * u * u, r = 3 + 70 * u * u * (0.4 + noise(i + 174));
      if (i % 5 === 0) { poly(c, starPts(x, y - r * 0.5, r * 0.6, r * 0.25, -PI / 2, 3), rgba(i % 2 ? gemHi : '#e8b0ff', 0.8)); glow(c, x, y - r * 0.5, r * 1.5, gemHi, 0.3); }
      else poly(c, [[x - r, y], [x - r * 0.5, y - r * 0.7], [x + r * 0.3, y - r * 0.8], [x + r, y]], fade(c, x, y - r, x, y, '#d88a56', '#7a3418', '#3a140a'));
    }
  }
  // Falling from orbit to Earth: stars streak up past the key, the planet rises, clouds rush by.
  function fall(c, X, Y, t, u, a) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a;
    box(c, -X * 1.6, -Y * 1.6, X * 3.2, Y * 3.2, fade(c, 0, -Y, 0, Y, '#02040c', '#061230', '#0a2a5a'));
    for (let i = 0; i < 180; i++) {
      const x = (noise(i + 190) - 0.5) * X * 2.6, sp = 0.4 + noise(i + 191), y = Y * 1.3 - frac(noise(i + 192) + t * 0.9 * sp) * Y * 2.8, len = 20 + 220 * sp * (0.3 + u);
      line(c, [[x, y], [x, y + len]], rgba(noise(i + 193) > 0.8 ? amber : white, 0.25 + 0.5 * noise(i + 194)), 0.8 + 1.6 * sp);
    }
    const R = 2600, top = lerp(Y * 1.3, -Y * 0.9, pow(u, 1.6)), cy = top + R;
    glow(c, 0, top, X * 1.6, '#6ab8ff', 0.6);
    disc(c, 0, cy, R + 40, rgba('#8ad0ff', 0.35));
    disc(c, 0, cy, R, fade(c, 0, top, 0, top + 900, '#bfe8ff', '#2a7ac8', '#0a2a5a'));
    c.save(); c.beginPath(); c.arc(0, cy, R, 0, tau); c.clip();
    for (let i = 0; i < 26; i++) {
      const lx = (noise(i + 200) - 0.5) * X * 2.6, ly = top + 60 + noise(i + 201) * 700, rx = 40 + 110 * noise(i + 202);
      c.beginPath(); c.ellipse(lx, ly, rx, rx * (0.3 + 0.3 * noise(i + 203)), noise(i + 204) * 3, 0, tau);
      c.fillStyle = fade(c, lx, ly - rx * 0.3, lx, ly + rx * 0.3, rgba(i % 3 ? '#6aba6a' : '#d8b07a', 0.6), rgba(i % 3 ? '#2a6a3a' : '#8a6a3a', 0.5)); c.fill();
    }
    c.restore();
    for (let i = 0; i < 10; i++) cloud(c, (noise(i + 210) - 0.5) * X * 2.6, top + 60 + noise(i + 211) * 700, 0.6 + noise(i + 212), rgba(white, 0.85), rgba('#cfe6ff', 0.4));
    c.beginPath(); c.arc(0, cy, R + 8, -PI / 2 - 0.7, -PI / 2 + 0.7); c.lineWidth = 8; c.strokeStyle = rgba('#e8f6ff', 0.7); c.stroke();
    const rush = rise(u, 0.72, 1);
    if (rush > 0) for (let i = 0; i < 14; i++) {
      const cy3 = Y * 1.6 - frac(noise(i + 220) + t * 1.6) * Y * 3.4;
      cloud(c, (noise(i + 221) - 0.5) * X * 2.4, cy3, 1.4 + noise(i + 222) * 1.6, rgba(white, 0.9 * rush), rgba('#dceeff', 0.7 * rush));
    }
    c.restore();
  }

  // ---- Megalopolis in depth: glass towers either side of a street, seen through one camera. ----
  // World: x across, y down (the ground at y = G below the eye), z into the screen; screen = vp + (x, y) * f / z.
  const GLASS = [['#d8ecff', '#6e9fd6', '#20406e'], ['#e6f2ff', '#8fb3d9', '#2d4a6a'], ['#cfe8f0', '#5f9aa8', '#1b3c48']];
  const DUSK = ['#ffd2a0', '#c06a7a', '#3a2448'];
  function makeCity(n, seed, o) {
    return Array.from({ length: n }, (_, i) => {
      const r = q => noise(i * 13 + seed + q);
      return { side: i % 2 ? 1 : -1, x0: o.street + r(1) * o.xs, w: 180 + r(2) * 260, d: 200 + r(3) * 300, h: o.h0 + r(4) * o.hv, z: (i + 0.6 * r(5)) / n * o.span, pal: floor(r(6) * 3), sign: r(7), alley: r(8) > 0.55 };
    });
  }
  function citySky(c, X, Y, t, hz, dusk) {
    box(c, -X * 1.6, -Y * 1.6, X * 3.2, hz + Y * 1.6 + 2, fade(c, 0, -Y, 0, hz, tint('#2a62c8', '#2a2a6a', dusk), tint('#7ab4f0', '#e86a6a', dusk), tint('#eaf5ff', '#ffc98a', dusk)));
    const sun = [X * 0.45, lerp(-Y * 0.7, hz - 120, dusk)];
    glow(c, ...sun, X * 0.9, tint('#fff4d8', '#ff9a5a', dusk), 0.7); disc(c, ...sun, 46, tint('#fffdf2', '#ffd9a0', dusk));
    for (let i = 0; i < 7; i++) cloud(c, (noise(i + 230) - 0.5) * X * 2.4 + frac(t * 0.006 + noise(i + 231)) * 120, lerp(-Y * 0.85, hz - 220, noise(i + 232)), 0.5 + 0.7 * noise(i + 233), tint('#ffffff', '#ffd2b8', dusk), tint('#c8dcf2', '#c87a8a', dusk), white, 0.25);
  }
  function street(c, X, Y, t, v) {
    const { vp, f, G, travel, dusk = 0 } = v, hz = vp[1];
    const P = (x, z) => [vp[0] + x * f / z, vp[1] + G * f / z];
    box(c, -X * 1.6, hz, X * 3.2, Y * 2.4, fade(c, 0, hz, 0, Y * 1.2, tint('#a8b4c4', '#b8909a', dusk), tint('#5a6474', '#5a4458', dusk), '#20242c'));
    for (const sx of [-260, 260]) { poly(c, [P(sx, 6000), P(sx * 4, 6000), P(sx * 4, 40), P(sx, 40)], rgba(tint('#c8ccd4', '#c8a8a8', dusk), 0.5)); line(c, [P(sx, 6000), P(sx, 40)], rgba(white, 0.5), 2); }
    for (let i = 0; i < 26; i++) { const z = frac(i / 26 - travel / 2600) * 2600 + 50; poly(c, [P(-6, z), P(6, z), P(6, z + 50), P(-6, z + 50)], rgba(white, 0.7 * min(1, (2650 - z) / 800))); }
    for (const lx of [-130, 130]) for (let i = 0; i < 20; i++) { const z = frac(i / 20 - travel / 2600 + 0.3) * 2600 + 50; poly(c, [P(lx - 3, z), P(lx + 3, z), P(lx + 3, z + 30), P(lx - 3, z + 30)], rgba(white, 0.35)); }
  }
  function drawCity(c, X, Y, t, v) {
    const { vp, f, G, travel, span, dusk = 0, towers, zNear = 60, fogCol } = v;
    const P = (x, y, z) => [vp[0] + x * f / z, vp[1] + y * f / z];
    const list = towers.map(T => ({ T, z: T.fixed ?? frac((T.z - travel) / span) * span + zNear })).sort((p, q) => q.z - p.z);
    for (const { T, z } of list) {
      const xa = T.side < 0 ? -T.x0 - T.w : T.x0, xb = xa + T.w, top = G - T.h, z1 = z + T.d;
      const fog = clamp((z - span * 0.3) / (span * 0.7), 0, 1) * 0.85, pal = GLASS[T.pal].map((col, j) => tint(col, DUSK[j], dusk));
      const sx = T.side < 0 ? xb : xa, s0 = P(sx, top, z), s1 = P(sx, top, z1), s2 = P(sx, G, z1), s3 = P(sx, G, z);
      if (!T.centre) {
        poly(c, [s0, s1, s2, s3], fade(c, s3[0], 0, s2[0], 0, deep(pal[1], 0.2), deep(pal[2], 0.4)));
        for (let yy = G - 90; yy > top; yy -= 90) line(c, [P(sx, yy, z), P(sx, yy, z1)], rgba(white, 0.07), 1);
        for (let q = 1; q < 5; q++) line(c, [P(sx, top, z + T.d * q / 5), P(sx, G, z + T.d * q / 5)], rgba(deep(pal[2], 0.5), 0.5), 1.5);
      }
      if (v.eyes > 0 && T.alley) {
        const d0 = P(sx, G - 80, z + T.d * 0.3), d1 = P(sx, G, z + T.d * 0.5), d2 = P(sx, G - 80, z + T.d * 0.5), d3 = P(sx, G, z + T.d * 0.3);
        poly(c, [d0, d2, d1, d3], rgba('#04060a', 0.85 * v.eyes));
        const e = P(sx, G - 48, z + T.d * 0.4), on = v.eyes * (sin(t * 1.3 + T.sign * 9) > -0.6 ? 1 : 0), r = max(1, 4 * f / z);
        for (const d of sides) { glow(c, e[0] + d * r * 1.6, e[1], r * 4, T.sign > 0.5 ? '#ffd84a' : '#ff4a6a', on); disc(c, e[0] + d * r * 1.6, e[1], r * 0.7, white); }
      }
      if (top > 0) poly(c, [P(xa, top, z), P(xb, top, z), P(xb, top, z1), P(xa, top, z1)], deep(pal[2], 0.1));
      const f0 = P(xa, top, z), f2 = P(xb, G, z), fw = f2[0] - f0[0], fh = f2[1] - f0[1];
      box(c, f0[0], f0[1], fw, fh, fade(c, 0, f0[1], 0, f2[1], pal[0], pal[1], pal[2]));
      const cols = 4 + floor(T.sign * 4), rows = min(60, floor(T.h / 90));
      for (let i = 1; i < cols; i++) line(c, [[f0[0] + fw * i / cols, f0[1]], [f0[0] + fw * i / cols, f2[1]]], rgba(deep(pal[2], 0.3), 0.5), max(0.6, fw / cols * 0.07));
      for (let j = 1; j < rows; j++) { const yy = f0[1] + fh * j / rows; line(c, [[f0[0], yy], [f2[0], yy]], rgba(deep(pal[2], 0.2), 0.35), 1); }
      if (fw > 20) for (let q = 0; q < 16; q++) {
        const cx = floor(noise(q + T.sign * 97) * cols), ry = floor(noise(q + T.sign * 53 + 7) * rows), lit = sin(t * 0.7 + q + T.sign * 20) > 0.4;
        box(c, f0[0] + fw * cx / cols + 1, f0[1] + fh * ry / rows + 1, fw / cols - 2, fh / rows - 2, rgba(lit ? tint('#fff4d0', '#ffb070', dusk) : white, lit ? 0.38 : 0.14));
      }
      c.save(); c.beginPath(); c.rect(f0[0], f0[1], fw, fh); c.clip();
      const sh = frac(t * 0.04 + T.sign) * 1.8 - 0.4;
      poly(c, [[f0[0] + fw * sh, f0[1]], [f0[0] + fw * (sh + 0.14), f0[1]], [f0[0] + fw * (sh - 0.26), f2[1]], [f0[0] + fw * (sh - 0.4), f2[1]]], rgba(white, 0.16));
      c.restore();
      line(c, [f0, [f2[0], f0[1]]], rgba(white, 0.7), 1.5); line(c, [T.side < 0 ? [f2[0], f0[1]] : f0, T.side < 0 ? f2 : [f0[0], f2[1]]], rgba(white, 0.45), 1.5);
      if (T.base) {
        const w0 = P(xa + T.w * 0.3, G - 700, z), w1 = P(xb - T.w * 0.3, G - 440, z);
        box(c, w0[0], w0[1], w1[0] - w0[0], w1[1] - w0[1], fade(c, 0, w0[1], 0, w1[1], '#ffe6b0', '#ffb070', '#e07a40'));
        glow(c, (w0[0] + w1[0]) / 2, (w0[1] + w1[1]) / 2, (w1[0] - w0[0]) * 0.8, amber, 0.5);
        chief(c, (w0[0] + w1[0]) / 2, w1[1], (w1[1] - w0[1]) / 130, v.nod ?? 0, v.chiefA ?? 0);
        const sg = P((xa + xb) / 2, G - 1200, z);
        glow(c, ...sg, 260 * f / z, amber, 0.6); badge(c, ...sg, 150 * f / z, gold);
        for (const d of sides) { const lp = P((xa + xb) / 2 + d * 260, G - 1200, z); glow(c, ...lp, 90 * f / z, d < 0 ? sirR : sirB, 0.5 + 0.5 * max(0, d * flick(t))); }
      }
      if (fog > 0) { poly(c, [s0, s1, s2, s3], rgba(fogCol, fog)); box(c, f0[0], f0[1], fw, fh, rgba(fogCol, fog)); }
    }
  }
  function skyLanes(c, t, v, a) {
    if (a <= 0) return;
    const { vp, f, travel, laneY = -60, span = 3600 } = v;
    c.save(); c.globalAlpha *= a;
    const hoops = Array.from({ length: 7 }, (_, i) => frac(i / 7 - travel / span) * span + 80).sort((p, q) => q - p);
    for (const z of hoops) {
      const cx = vp[0], cy = vp[1] + laneY * f / z, r = 150 * f / z, fa = min(1, (span - z) / 1200) * clamp((z - 300) / 600, 0, 1);
      if (fa <= 0) continue;
      ring(c, cx, cy, r, rgba(ice, 0.35 * fa), max(1, 8 * f / z)); ring(c, cx, cy, r, rgba(white, 0.5 * fa), max(0.6, 2.5 * f / z));
      for (let q = 0; q < 6; q++) glow(c, ...polar(cx, cy, q * tau / 6 + t * 0.6, r), 18 * f / z + 4, q % 2 ? sirB : sirR, fa * (0.5 + 0.5 * sin(t * 6 + q)));
    }
    for (let j = 0; j < 16; j++) {
      const lx = (j % 2 ? 1 : -1) * (170 + 60 * noise(j + 240)), ly = laneY + (noise(j + 241) - 0.5) * 140, dir = j % 3 ? 1 : -1;
      const z = frac(noise(j + 242) - dir * t * 0.12 - travel / span) * span + 80, sc = f / z, px = vp[0] + lx * sc, py = vp[1] + ly * sc;
      c.beginPath(); c.ellipse(px, py, 34 * sc, 14 * sc, 0, 0, tau); c.fillStyle = fade(c, px, py - 14 * sc, px, py + 14 * sc, white, j % 4 ? '#9ab0c8' : police, '#2a3448'); c.fill();
      glow(c, px + (dir > 0 ? -30 : 30) * sc, py, 30 * sc, dir > 0 ? '#ff5a4a' : '#ffe8c0', 0.8);
    }
    c.restore();
  }
  // Looking straight down between skyscrapers while falling: roofs rush outward past the camera.
  function makeDrop() {
    const out = [];
    for (let gx = -4; gx <= 4; gx++) for (let gy = -5; gy <= 5; gy++) {
      if (gx === 0) continue;
      const i = out.length, r = q => noise(i * 7 + 600 + q), cx = gx * 560 + (r(1) - 0.5) * 120, cy = gy * 560 + (r(2) - 0.5) * 120, w = 200 + r(3) * 160, d = 200 + r(4) * 160;
      out.push({ x0: cx - w / 2, x1: cx + w / 2, y0: cy - d / 2, y1: cy + d / 2, h: 600 + r(5) * 2600, pal: floor(r(6) * 3), sign: r(7) });
    }
    return out;
  }
  function dropView(c, X, Y, t, H, a, list, dusk) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; c.rotate(t * 0.06);
    const f = 800, Pg = (x, y) => [x * f / H, y * f / H];
    box(c, -X * 2, -Y * 2, X * 4, Y * 4, '#3a4250');
    poly(c, [Pg(-300, -9000), Pg(300, -9000), Pg(300, 9000), Pg(-300, 9000)], '#5a606c');
    for (let i = -24; i < 24; i++) poly(c, [Pg(-8, i * 200), Pg(8, i * 200), Pg(8, i * 200 + 90), Pg(-8, i * 200 + 90)], rgba(white, 0.7));
    for (const T of list.filter(T => H - T.h > 30).sort((p, q) => p.h - q.h)) {
      const zr = H - T.h, R = (x, y) => [x * f / zr, y * f / zr], pal = GLASS[T.pal].map((col, j) => tint(col, DUSK[j], dusk));
      const walls = [];
      if (T.x0 > 0) walls.push([[T.x0, T.y0], [T.x0, T.y1]]); else if (T.x1 < 0) walls.push([[T.x1, T.y0], [T.x1, T.y1]]);
      if (T.y0 > 0) walls.push([[T.x0, T.y0], [T.x1, T.y0]]); else if (T.y1 < 0) walls.push([[T.x0, T.y1], [T.x1, T.y1]]);
      for (const [p, q] of walls) {
        const g0 = Pg(...p), g1 = Pg(...q), r0 = R(...p), r1 = R(...q);
        poly(c, [g0, g1, r1, r0], fade(c, ...mix(g0, g1, 0.5), ...mix(r0, r1, 0.5), deep(pal[2], 0.4), pal[1], light(pal[0], 0.2)));
        for (let j = 1; j < 10; j++) { const u = j / 10; line(c, [mix(g0, r0, u), mix(g1, r1, u)], rgba(white, 0.1), 1); }
      }
      const rf = [R(T.x0, T.y0), R(T.x1, T.y0), R(T.x1, T.y1), R(T.x0, T.y1)];
      poly(c, rf, fade(c, ...rf[0], ...rf[2], light(pal[1], 0.3), deep(pal[1], 0.3)), rgba(white, 0.6), 1.5);
      if (T.sign > 0.6) { const cc = mix(rf[0], rf[2], 0.5); ring(c, ...cc, 50 * f / zr, rgba(white, 0.6), 3 * f / zr); }
      else box(c, ...R(T.x0 + 30, T.y0 + 30), 50 * f / zr, 40 * f / zr, rgba('#2a303a', 0.6));
    }
    c.restore();
  }
  function poster(c, x, y, s, seed, t, a, mark) {
    if (a <= 0 || s <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    const col = mark ? amber : '#7fe0ff';
    poly(c, [[-60, -80], [60, -80], [60, 80], [-60, 80]], fade(c, 0, -80, 0, 80, rgba(col, 0.32), rgba(col, 0.12), rgba(col, 0.26)), rgba(col, 0.9), 2.5);
    for (let i = 0; i < 16; i++) { const yy = -78 + i * 10 + (t * 30) % 10; line(c, [[-58, yy], [58, yy]], rgba(col, 0.08), 2); }
    label(c, 0, -58, 'WANTED', 18, rgba(white, 0.95));
    if (mark) {
      disc(c, 0, -6, 24, rgba(gem, 0.8));
      for (let i = 0; i < 4; i++) poly(c, [[-16 + i * 10, -22], [-12 + i * 10, -48 - 6 * (i % 2)], [-8 + i * 10, -22]], rgba(gemHi, 0.85));
      glow(c, 7, -8, 18, '#ff4ad8', 0.9);
    } else {
      const hw = 22 + 14 * noise(seed + 1), hh = 26 + 10 * noise(seed + 2), eyes = 1 + floor(noise(seed + 3) * 3);
      c.beginPath(); c.ellipse(0, -6, hw, hh, 0, 0, tau); c.fillStyle = rgba(col, 0.55); c.fill();
      if (noise(seed + 4) > 0.5) for (const d of sides) poly(c, [[d * hw * 0.5, -6 - hh * 0.7], [d * hw * 1.1, -6 - hh * 1.5], [d * hw * 0.8, -6 - hh * 0.4]], rgba(col, 0.55));
      for (let e = 0; e < eyes; e++) disc(c, (e - (eyes - 1) / 2) * 12, -10, 4, rgba(white, 0.95));
      line(c, [[-hw * 0.4, 8], [hw * 0.4, 8]], rgba(white, 0.7), 2);
    }
    c.beginPath(); c.ellipse(0, 44, 44, 18, 0, PI, tau); c.fillStyle = rgba(col, 0.45); c.fill();
    for (let i = 0; i < 3; i++) line(c, [[-44, 54 + i * 8], [44 - 30 * noise(seed + 10 + i), 54 + i * 8]], rgba(white, 0.5), 2);
    c.restore();
  }

  // ---- The cuffs. The robot's part 25 cropped into its left and right cuff, a canvas ring around each and a chain. ----
  function cuffPair({ vector }) {
    return sides.map(s => {
      const g = vector(root.SentaiRobot.render([25], { cradle: false }), -60, -27, 120, 54);
      const svg = g.firstElementChild;
      svg.setAttribute('viewBox', (s < 0 ? 87 : 261) + ' 283 52 23');
      svg.setAttribute('overflow', 'hidden');
      return g;
    });
  }
  // pass -1 draws the half behind the cuff, 1 the half in front with its ratchet teeth; open widens the gap.
  function cuffRing(c, x, y, z, rot, open, pass, hot = 0) {
    if (z <= 0) return;
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(z, z);
    const rx = 66, ry = 40;
    if (pass < 0) {
      c.beginPath(); c.ellipse(0, 0, rx, ry, 0, PI, tau - open * 1.7); c.lineWidth = 12; c.strokeStyle = '#8a6a1a'; c.stroke();
      c.lineWidth = 3; c.strokeStyle = rgba(white, 0.25); c.stroke();
    } else {
      c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, PI); c.lineWidth = 12; c.strokeStyle = gold; c.stroke();
      c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0.2, PI - 0.2); c.lineWidth = 3; c.strokeStyle = rgba(white, 0.75); c.stroke();
      for (let i = 0; i < 7; i++) { const an = 0.5 + i * 0.32, p = [cos(an) * rx, sin(an) * ry]; poly(c, [p, polar(...p, an + 2.2, 9), polar(...p, an + 1.4, 12)], '#b8860b'); }
      box(c, rx - 10, -14, 18, 28, fade(c, rx - 10, -14, rx + 8, 14, '#fff0a8', gold, '#8a6a1a'));
    }
    if (hot > 0) glow(c, 0, 0, 120, amber, hot);
    c.restore();
  }
  function chain(c, p, q, sag, z, a = 1) {
    if (a <= 0 || z <= 0) return;
    c.save(); c.globalAlpha *= a;
    const k = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + sag], n = max(3, floor(hypot(q[0] - p[0], q[1] - p[1]) / (20 * z)));
    for (let i = 0; i <= n; i++) {
      const u = i / n, pt = curve(p, k, q, u), p2 = curve(p, k, q, min(1, u + 0.02)), an = atan2(p2[1] - pt[1], p2[0] - pt[0]);
      c.save(); c.translate(...pt); c.rotate(an); c.beginPath(); c.ellipse(0, 0, 13 * z, (i % 2 ? 3 : 7) * z, 0, 0, tau);
      c.lineWidth = 4.5 * z; c.strokeStyle = i % 2 ? '#b8860b' : gold; c.stroke(); c.lineWidth = 1.2 * z; c.strokeStyle = rgba(white, 0.7); c.stroke();
      c.restore();
    }
    c.restore();
  }

  // ---- Act 1: The Call. Galaxy, far planet, the court, the fall to Earth, Megalopolis, the team. ----
  async function charge({ rotor }) {
    const { X, Y, k, place, vector, shoot } = theatre(), rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('dekaranger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, kz = wide ? 0.42 : 0.5, kHome = [0, wide ? -Y * 0.68 : -Y * 0.68], fs = wide ? 1 : 1.15;
    const towers = makeCity(26, 400, { street: 420, xs: 300, h0: 600, hv: 1500, span: 5200 });
    towers.push({ side: 1, x0: -360, w: 720, d: 600, h: 3000, z: 0, fixed: 2000, pal: 1, sign: 0.3, base: true, centre: true });
    const gR = min(X, Y) * 0.92, gC = [0, Y * 0.06];
    const grunts = Array.from({ length: 7 }, (_, i) => ({ x: (i - 3) * X * (wide ? 0.17 : 0.22) + (noise(i + 260) - 0.5) * 40, d: noise(i + 261), ph: noise(i + 262) * tau }));
    const swarm = Array.from({ length: 70 }, (_, i) => [noise(i + 270), noise(i + 271), noise(i + 272)]);
    const loot = Array.from({ length: 70 }, (_, i) => [noise(i + 280), noise(i + 281), noise(i + 282)]);
    const coverX = [-X * 0.66, -X * 0.46, X * 0.3, X * 0.52];       // blue, green, yellow, pink behind the cars
    const lineX = j => (j - 2) * (wide ? 170 : 185), lineY = wide ? Y * 0.9 : Y * 0.86, ls = (wide ? 0.95 : 1) * fs;
    const markT = j => 39.2 + order[j] * 0.35;
    const imp = [X * 0.02, wide ? Y * 0.56 : Y * 0.6];

    await shoot(49000, (b, c, t) => {
      const enter = rise(t, 0, 2.6), kzNow = lerp(rect.width / 240 / k, kz, enter);
      const dip = gate(t, 20.8, 21.6, 23.2, 24.2), kp = mix(start, [kHome[0], kHome[1] + dip * Y * 0.1], enter), hub = hubOf(...kp, kzNow);
      const shake = gate(t, 33.1, 33.2, 33.6, 34.6) * 10 + gate(t, 11.1, 11.2, 11.6, 12.4) * 5 + gate(t, 23.4, 23.6, 24, 24.8) * 4;
      for (const ctx of [b, c]) ctx.translate(sin(t * 53) * shake, cos(t * 47) * shake);

      // The patrol network across the galaxy; the camera dives into the far planet's beacon.
      const galA = 1 - rise(t, 9.8, 10.6);
      if (galA > 0) {
        box(b, -X * 1.6, -Y * 1.6, X * 3.2, Y * 3.2, fade(b, 0, -Y, 0, Y, '#02030a', '#060a22', '#0a0618'));
        for (let i = 0; i < 160; i++) disc(b, (noise(i + 100) - 0.5) * X * 2.4, (noise(i + 101) - 0.5) * Y * 2.4, 0.6 + noise(i + 102) * 1.4, rgba(white, 0.3 + 0.4 * sin(t * 2 + i)));
        const n5 = NODES[FAR], u0 = gpos(0, 0, 1, n5.arm, n5.d, n5.j, t), zoom = 1 + 11 * pow(phase(t, 7.0, 10.4), 3), pan = rise(t, 5.6, 9.2);
        const want = mix([gC[0] + u0[0] * gR, gC[1] + u0[1] * gR], [0, Y * 0.1], pan), R = gR * zoom;
        const P = galaxy(b, want[0] - u0[0] * R, want[1] - u0[1] * R, R, t, galA * rise(t, 0.2, 2.2), { hq: rise(t, 1.6, 2.6) });
        if (P) {
          const tp = P[FAR], hi = rise(t, 4.6, 5.6), fl = flick(t);
          ring(b, ...tp, 26 + 4 * sin(t * 6), rgba(sirR, hi * (fl > 0 ? 0.9 : 0.25)), 3); ring(b, ...tp, 36 + 4 * sin(t * 6), rgba(sirB, hi * (fl < 0 ? 0.9 : 0.25)), 3);
          const pr = 4 + 900 * pow(phase(t, 7.6, 10.6), 3);
          glow(b, ...tp, pr * 2.2, '#ffb46a', hi * 0.6); disc(b, ...tp, pr, fade(b, tp[0] - pr, tp[1] - pr, tp[0] + pr, tp[1] + pr, '#ffe0b0', '#e8784a', '#4a1a0c'));
        }
        const cap = gate(t, 2.8, 3.6, 6.2, 7.2);
        if (cap > 0) { c.save(); c.globalAlpha *= cap; label(c, 0, wide ? Y * 0.86 : Y * 0.82, 'SPECIAL POLICE · GALACTIC PATROL', wide ? 24 : 26, rgba(ice, 0.9), 700); c.restore(); }
        glow(c, ...hub, 80 * kzNow / 0.42, flick(t) > 0 ? sirR : sirB, gate(t, 1, 2, 8.6, 9.6) * abs(flick(t)) * 0.7);
      }

      // The far planet: the heist, the chase, the court's signal, the thief's escape.
      const plA = rise(t, 9.8, 10.6) * (1 - rise(t, 19.6, 20.8));
      if (plA > 0) {
        const hzP = wide ? Y * 0.1 : Y * 0.0, run = rise(t, 12.4, 14.4), travelP = 900 * ramp(t, 12.4, 14.6) + (t - 10) * 60;
        const vx = sin(t * 0.7) * X * 0.06, bank = 0.035 * sin(t * 0.9) * run;
        b.save(); b.globalAlpha *= plA; b.rotate(bank);
        planet(b, X, Y, t, { hz: hzP, travel: travelP, vx });
        const vs = (wide ? 0.62 : 0.55) * (1 - 0.75 * run), vaultP = [X * 0.22 - run * X * 0.5, hzP + 20 - 10 * run], crack = rise(t, 11.1, 11.5);
        vault(b, ...vaultP, vs, crack, t);
        for (const [u0, v0, w0] of loot) {
          const u = phase(t, 11.3 + w0 * 0.5, 13 + w0 * 0.8);
          if (u <= 0 || u >= 1) continue;
          const p = [vaultP[0] + 48 * vs + (u0 - 0.5) * 600 * u * vs, vaultP[1] - 96 * vs - (300 * u - 420 * u * u) * vs * (0.5 + v0)];
          poly(b, starPts(...p, 8 * (1 - u * 0.5), 3, t * 4 + u0 * 9, 4), w0 > 0.5 ? gemHi : gem); glow(b, ...p, 18, w0 > 0.5 ? gemHi : gem, 1 - u);
        }
        const digP = mix([vaultP[0] - 170 * vs, hzP + 110], [vx * 0.4, hzP + 46], run), ds = lerp(0.62, 0.3, run) * fs, digA = 1 - rise(t, 18.2, 18.6);
        for (let q = 0; q < 4; q++) puffs(b, digP[0] + (q - 1.5) * 90 * ds, digP[1], 180 * ds, frac(t * 1.2 + q * 0.25), 300 + q * 3, '#e8b088');
        digger(b, ...digP, ds, t, { swing: gate(t, 10.2, 10.8, 11, 11.4), loot: t > 11.4, a: digA });
        const fb = gate(t, 16.4, 16.5, 16.7, 17.4);
        if (fb > 0) { const p = [-X * 0.86, hzP - 5]; glow(b, ...p, 70, '#e8ecf2', fb); line(b, [[p[0] - 46 * fb, p[1]], [p[0] + 46 * fb, p[1]]], rgba(white, fb), 2.5); }
        glow(b, ...digP, 360 * ds, gemHi, gate(t, 17.9, 18.0, 18.2, 19));
        const pu = phase(t, 17.9, 19.6);
        if (pu > 0 && pu < 1) {
          const ctl = [digP[0] + X * 0.1, -Y * 0.2], pp = curve(digP, ctl, [X * 0.34, -Y * 1.4], ease(pu)), pn = curve(digP, ctl, [X * 0.34, -Y * 1.4], min(1, ease(pu) + 0.02));
          ribbon(b, Array.from({ length: 12 }, (_, q) => curve(digP, ctl, [X * 0.34, -Y * 1.4], max(0, ease(pu) - (11 - q) * 0.03))), 16, gemHi, 1);
          pod(b, ...pp, 0.5 * fs * (1 - 0.4 * pu), t, 1, atan2(pn[1] - pp[1], pn[0] - pp[0]));
        }
        const cin = rise(t, 12.4, 13.8), cs = (wide ? 1.45 : 1.7) * fs, cp = [vx * 0.2, lerp(Y * 1.6, wide ? Y * 0.78 : Y * 0.72, cin) + 5 * sin(t * 9)];
        if (cin > 0) {
          for (let q = 0; q < 3; q++) puffs(b, cp[0] + (q - 1) * 120 * cs, cp[1] + 6, 90 * cs, frac(t * 2 + q * 0.33), 320 + q * 5, '#f0b88a');
          cruiser(b, ...cp, cs, t, { rot: bank * 0.5 });
          beacon(b, cp[0], cp[1] - 118 * cs, t, cin * 0.75, hypot(X, Y) * 1.3, 2.2, 0.16);
        }
        b.restore();
        wash(c, X, Y, t, 0.55 * rise(t, 13, 14) * plA, 2.2);
        const lu = rise(t, 15.0, 15.7) * (1 - rise(t, 18.8, 19.6));
        if (lu > 0) {
          const lp = [wide ? X * 0.58 : X * 0.46, lerp(Y * 1.5, wide ? Y * 0.34 : Y * 0.44, lu)], lz = wide ? 2.4 : 2.7, vp2 = [wide ? -X * 0.34 : -X * 0.2, wide ? -Y * 0.3 : -Y * 0.22];
          c.save(); c.globalAlpha *= lu;
          line(c, [[lp[0] + 240, lp[1] + 520], [lp[0] + 30, lp[1] + 140]], '#1c2a44', 64); line(c, [[lp[0] + 210, lp[1] + 520], [lp[0] + 10, lp[1] + 150]], rgba(white, 0.15), 10);
          disc(c, lp[0] + 20, lp[1] + 130, 40, '#e0a880');
          const beam = rise(t, 16.0, 16.4) * (1 - rise(t, 18.0, 18.8)), top = [lp[0], lp[1] - 10];
          if (beam > 0) {
            line(c, [top, vp2], rgba(amber, 0.25 * beam), 34); line(c, [top, vp2], rgba(white, 0.85 * beam), 3);
            for (let q = 0; q < 5; q++) { const u = frac(t * 1.8 + q / 5); ring(c, ...mix(top, vp2, u), 16 + 30 * u, rgba(ice, beam * (1 - u)), 3); }
          }
          licence(c, ...lp, lz, rise(t, 15.6, 16.1), t > 17.3 ? 'O' : null, t);
          c.restore();
          verdict(c, ...vp2, wide ? 86 : 100, phase(t, 16.2, 18.0), t, gate(t, 16.2, 16.5, 18.6, 19.4));
          const ok = gate(t, 17.3, 17.5, 18.6, 19.2);
          if (ok > 0) { c.save(); c.globalAlpha *= ok; label(c, vp2[0], vp2[1] + (wide ? 186 : 214), 'JUDGEMENT · APPROVED', wide ? 26 : 30, white); c.restore(); }
        }
      }

      // Transfer orders, then the fall from orbit to Earth with a fireball trail over the key.
      const fA = rise(t, 19.4, 20.4) * (1 - rise(t, 23.6, 24.2));
      fall(b, X, Y, t, phase(t, 21.0, 23.8), fA);
      const ord = gate(t, 19.3, 19.8, 20.9, 21.5);
      if (ord > 0) {
        const W2 = wide ? 520 : 640, H2 = W2 * 0.56, sc2 = lerp(0.6, 1, rise(t, 19.3, 19.8)) * (1 - 0.85 * rise(t, 20.9, 21.5));
        const o = mix([0, wide ? Y * 0.05 : -Y * 0.05], hub, rise(t, 20.9, 21.5));
        c.save(); c.globalAlpha *= ord; c.translate(...o); c.scale(sc2, sc2);
        poly(c, [[-W2 / 2, -H2 / 2], [W2 / 2, -H2 / 2], [W2 / 2, H2 / 2], [-W2 / 2, H2 / 2]], fade(c, 0, -H2 / 2, 0, H2 / 2, rgba('#7fe0ff', 0.32), rgba('#2a6ab8', 0.25), rgba('#7fe0ff', 0.3)), rgba(ice, 0.9), 3);
        for (let i = 0; i < 20; i++) { const yy = -H2 / 2 + i * H2 / 20 + (t * 40) % (H2 / 20); line(c, [[-W2 / 2, yy], [W2 / 2, yy]], rgba(ice, 0.07), 2); }
        badge(c, -W2 * 0.33, -H2 * 0.05, W2 * 0.11, gold);
        label(c, W2 * 0.08, -H2 * 0.28, 'TRANSFER ORDER', W2 * 0.07, white);
        label(c, W2 * 0.08, -H2 * 0.06, 'OFFICER · ROOKIE', W2 * 0.045, rgba(ice, 0.95), 700);
        label(c, W2 * 0.08, H2 * 0.08, 'TO · EARTH BRANCH', W2 * 0.045, rgba(ice, 0.95), 700);
        label(c, W2 * 0.08, H2 * 0.22, 'MEGALOPOLIS', W2 * 0.045, rgba(ice, 0.95), 700);
        const stp = rise(t, 20.2, 20.36), sz = lerp(2.4, 1, stp);
        if (stp > 0) {
          c.save(); c.translate(W2 * 0.28, H2 * 0.28); c.rotate(-0.22); c.scale(sz, sz); c.globalAlpha *= stp;
          ring(c, 0, 0, 52, rgba(amber, 0.9), 6); badge(c, 0, -6, 24, amber); label(c, 0, 36, 'APPROVED', 16, amber);
          c.restore();
          ring(c, W2 * 0.28, H2 * 0.28, 60 + 160 * phase(t, 20.36, 21), rgba(amber, 1 - phase(t, 20.36, 21)), 4);
        }
        c.restore();
      }
      const fire = gate(t, 21.0, 21.6, 23.2, 24.2);
      if (fire > 0) {
        const tr = Array.from({ length: 14 }, (_, q) => [hub[0] + sin(t * 9 + q) * 6 * q / 14, hub[1] - 30 - (13 - q) * Y * 0.07]);
        ribbon(c, tr, 50 * kzNow / 0.42, amber, fire); ribbon(c, tr, 22 * kzNow / 0.42, '#ffd27a', fire);
        glow(b, ...hub, 220, amber, fire * 0.8);
        for (let i = 0; i < 40; i++) { const u = frac(noise(i + 290) + t * 1.4); disc(c, hub[0] + (noise(i + 291) - 0.5) * 80 * u, hub[1] - 40 - u * Y * 0.8, 3 * (1 - u), rgba(i % 2 ? amber : '#ffe2a0', fire * (1 - u))); }
      }
      if (t > 23.2 && t < 25) box(c, -X * 1.6, -Y * 1.6, X * 3.2, Y * 3.2, rgba('#f4f8ff', gate(t, 23.3, 23.7, 23.9, 24.8)));

      // Megalopolis at noon.
      const cityA = rise(t, 23.6, 24.2);
      if (cityA > 0) {
        const hzC = wide ? Y * 0.04 : -Y * 0.04, vpC = [(wide ? X * 0.24 : X * 0.16) + sin(t * 0.13) * X * 0.03, hzC], f = wide ? 900 : 1000, G = 240, travelC = (t - 23.6) * 14;
        const cv = { vp: vpC, f, G, travel: travelC, span: 5200, towers, zNear: 160, fogCol: '#dcecff', eyes: gate(t, 24.4, 25.4, 33, 34), chiefA: rise(t, 40.2, 41), nod: gate(t, 41.4, 41.8, 42.2, 42.8) };
        b.save(); b.globalAlpha *= cityA;
        citySky(b, X, Y, t, hzC, 0);
        street(b, X, Y, t, cv);
        drawCity(b, X, Y, t, cv);
        skyLanes(b, t, { ...cv, laneY: -560, span: 4200 }, 0.55);
        // The thief's pod comes down at the far end of the street and smokes there.
        const pd = phase(t, 24.2, 25.4), crash = [vpC[0] + X * 0.05, hzC + 8];
        if (pd > 0 && pd < 1) { const pp = mix([-X * 0.9, -Y * 1.3], crash, pd * pd); ribbon(b, Array.from({ length: 10 }, (_, q) => mix([-X * 0.9, -Y * 1.3], crash, max(0, pd * pd - (9 - q) * 0.03))), 10, gemHi, 1); pod(b, ...pp, 0.2, t, 1, atan2(crash[1] + Y * 1.3, crash[0] + X * 0.9)); }
        const fl2 = gate(t, 25.3, 25.4, 25.6, 26.6);
        if (fl2 > 0) glow(b, ...crash, 260, gemHi, fl2);
        if (t > 25.4) for (let i = 0; i < 26; i++) { const u = frac(noise(i + 300) + (t - 25.4) * 0.09); disc(b, crash[0] + sin(u * 6 + i) * 30 * u, crash[1] - u * 360, 8 + 40 * u, rgba('#8a8496', 0.45 * (1 - u) * (1 - rise(t, 44, 47)))); }
        b.restore();

        // The dealer's back lot: crates pass to the thief.
        const dl = gate(t, 25.6, 26.4, 29.8, 30.6);
        if (dl > 0) {
          c.save(); c.globalAlpha *= dl;
          const dc = [-X * 0.55, Y * 0.78], g = c.createRadialGradient(...dc, 0, ...dc, X * 0.75);
          g.addColorStop(0, 'rgba(4,2,10,0.9)'); g.addColorStop(0.6, 'rgba(4,2,10,0.75)'); g.addColorStop(1, 'rgba(4,2,10,0)');
          c.fillStyle = g; c.fillRect(-X * 1.6, -Y * 0.4, X * 2.4, Y * 2);
          for (let q = 0; q < 6; q++) line(c, [[-X * 1.2, Y * (0.4 + q * 0.07)], [-X * 0.7, Y * (0.42 + q * 0.07)]], rgba('#3a2a30', 0.6), 3);
          const ds2 = (wide ? 1 : 1.1) * fs, hand = dealer(c, -X * 0.8, Y * 0.96, ds2, t, 1, gate(t, 26.6, 27.4, 28.6, 29.4));
          const cr = crook(c, -X * 0.26, Y * 0.96, 0.95 * fs, t, { face: -1, power: rise(t, 28.6, 29.2) });
          for (let q = 0; q < 2; q++) {
            const u = rise(t, 27.2 + q * 0.5, 28.2 + q * 0.5), p = mix(hand, [-X * 0.4 + q * 60, Y * 0.97], u);
            crate(c, p[0], p[1], 1.1 * fs, rise(t, 28.4, 28.9), gem, t);
          }
          glow(c, ...cr.near, 60, gem, rise(t, 28.6, 29.2));
          c.restore();
        }

        // Four officers pinned down by grunts and the bat alien, then the newcomer lands like a fireball.
        const fight = rise(t, 30.0, 30.8) * (1 - rise(t, 34.6, 35.2)), blow = rise(t, 33.2, 34.4), adv = phase(t, 30, 33.2);
        if (fight > 0) {
          const ba = [X * 0.42 + sin(t * 1.3) * 40, -Y * 0.2 + sin(t * 2.1) * 30 - blow * Y * 0.6], bs = 0.62 * fs * (1 - 0.6 * blow);
          for (const [u0, v0, w0] of swarm) {
            const an = u0 * tau + t * (0.8 + v0), r = (90 + 160 * w0) * fs;
            bat(b, ba[0] + cos(an) * r, ba[1] + sin(an) * r * 0.5, (0.8 + w0) * fs, t * 20 + u0 * 9);
          }
          batAlien(b, ...ba, bs, t, { a: fight * (1 - blow * 0.8) });
          const gy = lerp(hzC + 170, hzC + (wide ? 360 : 420), adv), gs = lerp(0.55, 0.85, adv) * fs;
          for (const g of grunts) {
            const dir = g.x < imp[0] ? -1 : 1, gx = g.x + dir * blow * X * (0.6 + g.d * 0.5), gy2 = gy - blow * (200 + 200 * g.d);
            officer(b, gx, gy2, gs, '#4a525e', { kind: 'grunt', shield: true, step: blow > 0 ? 0 : t * 5 + g.ph, a: fight * (1 - blow), lean: dir * blow * 2 });
            const sh = frac(t * 0.9 + g.d);
            if (blow <= 0 && sh < 0.4) { const p0 = [gx, gy - 140 * gs], p1 = mix(p0, [gx * 1.4, Y * 1.1], sh / 0.4); line(c, [p0, mix(p0, p1, 0.9)], rgba(sirR, 0.8), 6); glow(c, ...p1, 30, sirR, 0.8); }
          }
          cruiser(c, -X * 0.12, Y * 0.97, 1.25 * fs, t, { a: fight });
          cruiser(c, X * 0.5, Y * 1.0, 1.05 * fs, t, { a: fight, rate: 1.8 });
          [0, 1, 3, 4].forEach((j, i) => {
            officer(c, coverX[i], Y * 1.02, 0.95 * fs, team[j], { kind: 'civ', crouch: 1, face: coverX[i] < 0 ? 1 : -1, aim: gate(t, 30.8 + i * 0.5, 31.1 + i * 0.5, 31.7 + i * 0.5, 32.1 + i * 0.5), a: fight * (1 - rise(t, 34.3, 34.5)) });
          });
          const fd = phase(t, 32.4, 33.2);
          if (fd > 0 && fd < 1) {
            const from = [X * 0.15, -Y * 1.4], p = mix(from, imp, fd * fd);
            ribbon(c, Array.from({ length: 12 }, (_, q) => mix(from, imp, max(0, fd * fd - (11 - q) * 0.04))), 60, amber, 1);
            glow(c, ...p, 120, '#ffd27a', 1); disc(c, ...p, 24, white);
          }
          const hit = phase(t, 33.2, 34.6);
          if (hit > 0 && hit < 1) {
            c.beginPath(); c.ellipse(...imp, 60 + hit * X * 1.4, (60 + hit * X * 1.4) * 0.2, 0, 0, tau); c.lineWidth = 18 * (1 - hit) + 2; c.strokeStyle = rgba(amber, 1 - hit); c.stroke();
            puffs(c, ...imp, 300 * fs, hit, 330, '#d8c8b8');
            glow(c, ...imp, 400 * (1 - hit), '#ffe2a0', 1 - hit);
          }
        }
        // Emergency! The five line up, the licences open, the suits build, the lights fly to the marks.
        const ln = rise(t, 33.2, 33.6);
        if (ln > 0) {
          const raise = rise(t, 35.4, 35.9) * (1 - rise(t, 39.6, 40.4)), open = rise(t, 35.8, 36.3);
          for (let j = 0; j < 5; j++) {
            const from = j === 2 ? imp : [coverX[[0, 1, 0, 2, 3][j]] ?? 0, Y * 1.02], u = rise(t, 34.6 + 0.1 * j, 35.6 + 0.1 * j);
            const p = j === 2 ? mix(imp, [lineX(2), lineY], u) : mix(from, [lineX(j), lineY], u), sc = j === 2 ? lerp(1.05 * fs, ls, u) : lerp(0.95 * fs, ls, u);
            const a = j === 2 ? 1 : rise(t, 34.4, 34.8), cr2 = j === 2 ? 1 - rise(t, 33.4, 34.4) : 1 - u;
            const su = phase(t, 36.6 + order[j] * 0.3, 38.0 + order[j] * 0.3);
            suitUp(c, ...p, sc, team[j], su, { a, crouch: cr2, step: u > 0 && u < 1 ? t * 9 : 0, raise, licence: open, t });
            const lt = markT(j), lu2 = phase(t, lt - 1.3, lt), from2 = [p[0], p[1] - 220 * sc], to = markAt(...kp, kzNow, j), ctl = [(from2[0] + to[0]) / 2, min(from2[1], to[1]) - 300];
            if (lu2 > 0 && lu2 < 1) {
              ribbon(c, Array.from({ length: 10 }, (_, q) => curve(from2, ctl, to, ease(max(0, lu2 - (9 - q) * 0.03)))), 9, team[j], 1);
              const pp = curve(from2, ctl, to, ease(lu2)); glow(c, ...pp, 46, team[j], 0.9); disc(c, ...pp, 9 * (1 - 0.5 * lu2), white);
            }
            const lit = rise(t, lt, lt + 0.3);
            if (lit > 0) glow(c, ...markAt(...kp, kzNow, j), 18 + 50 * gate(t, lt, lt + 0.1, lt + 0.3, lt + 1), team[j], lit);
          }
          const em = gate(t, 35.9, 36.2, 38.4, 39), dk = gate(t, 36.7, 37, 38.6, 39.2), ty = wide ? -Y * 0.18 : -Y * 0.3;
          if (em > 0) { c.save(); c.globalAlpha *= em; c.translate(0, ty); c.scale(lerp(1.4, 1, rise(t, 35.9, 36.2)), lerp(1.4, 1, rise(t, 35.9, 36.2))); label(c, 0, 0, 'EMERGENCY!', wide ? 70 : 78, white); c.restore(); }
          if (dk > 0) { c.save(); c.globalAlpha *= dk; label(c, 0, ty + (wide ? 74 : 84), 'DEKARANGER!', wide ? 58 : 64, amber); c.restore(); }
        }
        const fin = gate(t, 43.4, 44.2, 46, 47.4);
        if (fin > 0) {
          beacon(c, ...hub, t, fin, hypot(X, Y) * 1.6, 1.6, 0.22);
          wash(c, X, Y, t, fin * 0.8);
          glow(c, ...hub, 160, amber, fin * (0.6 + 0.4 * abs(flick(t))));
        }
      }
      place(key, kp[0], kp[1], kzNow, 0.04 * dip * sin(t * 18), 1 - rise(t, 47.4, 48.6));
      const wipe = rise(t, 46.4, 48.6);
      if (wipe > 0) { streaks(c, X, Y, t, 2600, wipe, 60, 380, ice); box(c, -X * 1.6, -Y * 1.6, X * 3.2, Y * 3.2, rgba('#eaf2ff', rise(t, 47, 48.8))); }
    }).finished;
    if (rotor.isConnected && !reduced()) {
      const veil = pageLayer();
      svgEl('rect', { width: '100%', height: '100%', fill: '#eaf2ff' }, veil);
      veil.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 900 }).finished.then(() => veil.remove(), () => veil.remove());
    }
  }

  // ---- Act 2: The Pursuit. Written on a 46 s score and played faster. The cuffs chase the thief through the sky
  // lanes of Megalopolis from noon to sunset: wanted posters, a grunt wall, the evidence trail, the bat swarm, crates,
  // an unmarked cruiser, a drop between skyscrapers, and the cuffs clicking shut on the thief's wrists. ----
  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y, place, shoot } = sc, cuffs = cuffPair(sc);
    for (const p of pieces) p.style.visibility = 'hidden';
    const wide = X > 700, bs = max(0.85, min(1.2, min(X, Y) / 480)), f = wide ? 900 : 1000;
    const towers = makeCity(34, 500, { street: 380, xs: 300, h0: 1700, hv: 2400, span: 6400 });
    const drops = makeDrop();
    const posters = Array.from({ length: 9 }, (_, i) => ({ t0: 4.6 + i * 0.62, side: i % 2 ? 1 : -1, y: noise(i + 400) - 0.5, seed: i }));
    const bats = Array.from({ length: 170 }, (_, i) => [noise(i + 410), noise(i + 411), noise(i + 412)]);
    const shards = Array.from({ length: 140 }, (_, i) => [noise(i + 420), noise(i + 421), noise(i + 422)]);
    const travelAt = s => 300 + s * 520 + 400 * ramp(s, 1, 3) - 380 * ramp(s, 14.2, 15.6) + 380 * ramp(s, 19.2, 20.6) - 880 * ramp(s, 36.4, 38.2);
    const scan0 = travelAt(14.6) + 420, crateZ = travelAt(24.8) + 2200;
    const slashAt = j => 22.6 + j * 0.24;

    const job = shoot(duration, (b, c, ts) => {
      const s = ts * 46000 / duration, travel = travelAt(s);
      const low = max(rise(s, 9.4, 10.8) * (1 - rise(s, 19.2, 20.8)), rise(s, 36.4, 37.2)), G = lerp(1100, 230, low), dusk = rise(s, 16, 40) * 0.85;
      const bank = (0.08 * sin(s * 0.5) + 0.07 * gate(s, 5, 6, 8.6, 9.4) * sin(s * 2.2) + 0.05 * gate(s, 26, 27, 30, 31) * sin(s * 1.6)) * (1 - rise(s, 36, 37.4));
      const vp = [sin(s * 0.31) * X * 0.1 * (1 - rise(s, 36, 37.4)), (wide ? -Y * 0.04 : -Y * 0.08) + cos(s * 0.23) * Y * 0.03];
      const cv = { vp, f, G, travel, span: 6400, towers, zNear: 90, fogCol: tint('#dcecff', '#ffc8a0', dusk), dusk };
      const P = (x, y, z) => [vp[0] + x * f / z, vp[1] + y * f / z];
      const dropA = gate(s, 31.6, 32.2, 36.4, 37.0);
      for (const ctx of [b, c]) ctx.rotate(bank);

      if (dropA < 1) {
        citySky(b, X, Y, s, vp[1], dusk);
        street(b, X, Y, s, cv);
        drawCity(b, X, Y, s, cv);
        skyLanes(b, s, { ...cv, laneY: lerp(-40, -900, low), span: 4200 }, 1 - low * 0.5);
      }
      // The thief ahead: jet boots up in the lanes, running on the street when low.
      const cuffed = rise(s, 38.6, 39.0), landed = s > 37.2;
      const cP = landed ? [0, wide ? Y * 0.6 : Y * 0.52] : [vp[0] + sin(s * 0.9) * X * 0.22, vp[1] + lerp(40, G * f / 1500, low) + 30 * sin(s * 1.7) * (1 - low)];
      const cS = landed ? (wide ? 1.3 : 1.45) * bs : lerp(0.3, 0.4, low) * bs;
      let wr = null;
      if (dropA < 1 && s < 31.8 || landed) {
        const hop = landed ? 0 : gate(s, 30.6, 31.0, 31.4, 31.8);
        const p = [cP[0], cP[1] - hop * Y * 0.3];
        if (!landed && low < 0.5) jets(b, p[0], p[1], cS * 2.4, s, 1);
        wr = crook(b, ...p, cS, s, { face: landed ? 1 : -1, step: landed ? 0 : s * 9, cuffed, a: landed ? rise(s, 37, 37.3) : 1 });
        if (landed) puffs(b, cP[0], cP[1], 260 * bs, phase(s, 37.2, 38.6), 450, '#c8b8b0');
      }

      // Wanted posters flick past the camera.
      for (const pst of posters) {
        const u = phase(s, pst.t0, pst.t0 + 2.4);
        if (u <= 0 || u >= 1) continue;
        const z = pow(u, 2.6), p = [vp[0] + pst.side * (60 + X * 1.15 * z), vp[1] + pst.y * Y * 0.7 * z - 60 * z];
        poster(c, ...p, 0.12 + 2.4 * z, pst.seed, s, rise(u, 0, 0.1) * (1 - rise(u, 0.85, 1)), pst.seed === 8);
      }

      // The grunt wall across the street, broken by twin blaster shots.
      const wallZ = lerp(2600, 60, phase(s, 10.2, 13.8)), wallA = gate(s, 9.8, 10.6, 13.4, 13.8), boom = rise(s, 12.9, 13.6);
      if (wallA > 0 && wallZ > 100) {
        for (let i = 0; i < 8; i++) {
          const wx = -300 + i * 86, d = wx < 0 ? -1 : 1, mid = abs(wx + 43) < 180;
          const g = P(wx + (mid ? d * boom * 600 : 0), G - (mid ? boom * 400 : 0), wallZ), gsc = f / wallZ;
          officer(b, ...g, gsc * 0.95, '#4a525e', { kind: 'grunt', shield: true, a: wallA * (mid ? 1 - boom : 1), lean: mid ? d * boom * 2 : 0 });
        }
        if (boom > 0 && boom < 1) glow(b, ...P(0, G - 120, wallZ), 500 * f / wallZ, '#ffe2a0', 1 - boom);
      }
      const gun = gate(s, 11.6, 12.0, 13.6, 14.2);
      if (gun > 0) {
        const tgt = P(0, G - 120, max(wallZ, 200));
        [[-1, blue], [1, red]].forEach(([d, col]) => {
          const muzzle = officer(c, d * X * 0.78, Y * 1.08, 1.4 * bs, col, { face: -d, aim: 1, a: gun });
          for (let q = 0; q < 4; q++) {
            const u = frac(s * 3 + q * 0.25 + (d > 0 ? 0.12 : 0));
            if (s < 12.4 || s > 13.4) continue;
            const p0 = mix(muzzle, tgt, u), p1 = mix(muzzle, tgt, min(1, u + 0.12));
            line(c, [p0, p1], rgba(col, 0.9), 10 * (1 - u) + 3); line(c, [p0, p1], rgba(white, 0.9), 3 * (1 - u) + 1);
          }
          glow(c, ...muzzle, 60, col, gun * (s > 12.4 && s < 13.4 ? 1 : 0));
        });
      }
      if (boom > 0 && boom < 1) for (const [u0, v0, w0] of shards.slice(0, 60)) {
        const r = 40 + boom * boom * hypot(X, Y) * (0.6 + w0), p = polar(0, Y * 0.1, u0 * tau, r), sz = 4 + 30 * boom * w0;
        poly(c, [polar(...p, v0 * 9, sz), polar(...p, v0 * 9 + 2.1, sz * 0.6), polar(...p, v0 * 9 + 4, sz * 0.8)], fade(c, p[0] - sz, p[1] - sz, p[0] + sz, p[1] + sz, '#e8eef6', '#8a96a8', '#3a4250'));
      }

      // The evidence trail: a scan sweeps the street and lights footprints and numbered markers.
      const scanA = gate(s, 14.8, 15.4, 19.0, 19.8);
      if (scanA > 0 && dropA < 1) {
        b.save(); b.globalAlpha *= scanA;
        const zS = lerp(150, 2600, frac((s - 15) / 2.4)), sa = P(-500, G, zS), sb = P(500, G, zS);
        line(b, [sa, sb], rgba(gemHi, 0.3), 30); line(b, [sa, sb], rgba(white, 0.9), 3);
        const prints = [];
        for (let i = 0; i < 16; i++) {
          const z = scan0 + i * 150 - travel;
          if (z < 100) continue;
          const x = sin(i * 0.7) * 120 + (i % 2 ? 30 : -30), p = P(x, G, z), r = 24 * f / z, seen = max(rise(s, 15.2 + i * 0.12, 15.5 + i * 0.12), z < zS ? 1 : 0);
          prints.push(p);
          if (seen <= 0) continue;
          b.save(); b.globalAlpha *= seen; b.translate(...p); b.scale(1, 0.3);
          glow(b, 0, 0, r * 2, '#ff4ad8', 0.7); poly(b, starPts(0, 0, r, r * 0.45, -PI / 2, 4), rgba('#ffb0f0', 0.9));
          b.restore();
          if (i % 2 === 0) {
            const m = P(x + 70, G, z), ms = f / z;
            poly(b, [[m[0] - 14 * ms, m[1]], [m[0] + 14 * ms, m[1]], [m[0], m[1] - 34 * ms]], fade(b, m[0], m[1] - 34 * ms, m[0], m[1], '#ffe27a', '#e0a020'), rgba(white, seen * 0.6), 1);
            label(b, m[0], m[1] - 6 * ms, String(i / 2 + 1), max(6, 16 * ms), '#2a1a00');
          }
        }
        if (prints.length > 1) { b.setLineDash?.([10, 12]); line(b, prints, rgba('#ffb0f0', 0.5), 2); b.setLineDash?.([]); }
        b.restore();
        const cap = gate(s, 15.4, 15.8, 18.4, 19);
        if (cap > 0) { c.save(); c.globalAlpha *= cap; label(c, 0, wide ? -Y * 0.78 : -Y * 0.72, 'EVIDENCE TRAIL', wide ? 26 : 30, rgba('#ffd0f4', 0.95), 800); c.restore(); }
      }

      // The bat alien dives with its swarm; five slashes cut through.
      const batA = gate(s, 19.8, 20.6, 24.4, 25.4);
      if (batA > 0) {
        const dive = rise(s, 20.2, 22.2), back = rise(s, 23.2, 25);
        const ap = mix(mix([X * 1.2, -Y * 1.0], [X * 0.12, -Y * 0.1], dive), vp, back), as = lerp(0.35, 0.8, dive) * (1 - 0.85 * back) * bs;
        for (const [u0, v0, w0] of bats) {
          const t0 = 20.4 + 2.4 * u0, u = phase(s, t0, t0 + 1.8);
          if (u <= 0 || u >= 1) continue;
          const cut = slashAt(floor(v0 * 5));
          if (s > cut + 0.1) { const k = phase(s, cut + 0.1, cut + 0.6); if (k < 1) for (let q = 0; q < 3; q++) disc(c, ...polar(...mix(ap, polar(0, Y * 0.1, v0 * tau, X * 1.4), pow(u, 1.3)), q * 2.1 + w0, 40 * k), 3, rgba(q ? '#c9a0e0' : white, 1 - k)); continue; }
          const p = mix(ap, polar(0, Y * 0.1, v0 * tau, X * 1.4), pow(u, 1.3));
          bat(c, p[0] + sin(s * 9 + w0 * 20) * 20, p[1], (0.8 + 3.2 * u * u) * bs, s * 22 + w0 * 9);
        }
        batAlien(b, ...ap, as, s, { a: batA, rot: -0.3 * dive * (1 - back) });
        for (let j = 0; j < 5; j++) {
          const u = phase(s, slashAt(j), slashAt(j) + 0.5);
          if (u <= 0 || u >= 1) continue;
          const an = -0.6 + j * 0.3, R = hypot(X, Y) * 0.9, cen = [0, Y * 0.1];
          c.beginPath(); c.arc(...cen, R * (0.6 + 0.1 * j), PI + an + u * 2 - 0.6, PI + an + u * 2); c.lineWidth = 26 * (1 - u) + 4; c.strokeStyle = rgba(team[j], 1 - u * 0.5); c.stroke();
          c.lineWidth = 6 * (1 - u) + 1; c.strokeStyle = rgba(white, 1 - u); c.stroke();
        }
      }

      // Crates on floating lane platforms open and arm crooks; colour shots bust each one.
      if (s > 24.6 && s < 30.4) for (let i = 0; i < 4; i++) {
        const z = crateZ + i * 520 - travel;
        if (z < 240) continue;
        const side = i % 2 ? 1 : -1, wx = side * 300, wy = -120, sc2 = f / z, p = P(wx, wy, z);
        const open = clamp((1500 - z) / 400, 0, 1), hit = clamp((900 - z) / 250, 0, 1), col = team[(i * 2 + 1) % 5];
        poly(b, [P(wx - 120, wy, z - 60), P(wx + 120, wy, z - 60), P(wx + 120, wy, z + 160), P(wx - 120, wy, z + 160)], fade(b, 0, p[1] - 10, 0, p[1] + 10, '#9aa8bc', '#3a4458'), rgba(ice, 0.6), 1.5);
        line(b, [P(wx - 120, wy, z - 60), P(wx + 120, wy, z - 60)], rgba(sirB, 0.7), 3);
        crate(b, ...p, sc2 * 1.6, open, gem, s, 1 - hit);
        if (open > 0 && hit < 1) crook(b, p[0] - 10 * sc2, p[1] - 40 * sc2 * open, sc2 * 0.6, s, { a: open * (1 - hit), power: 1 });
        if (hit > 0 && hit < 1) { line(c, [[side * X * 0.3, Y * 1.1], p], rgba(col, 1 - hit), 8); glow(c, ...p, 200 * sc2 + 60, col, 1 - hit); puffs(c, ...p, 140 * sc2, hit, 470 + i, '#c8b8d8'); }
      }
      // The unmarked cruiser paces the chase on the next lane, then peels away.
      const um = rise(s, 27, 28.2), peel = rise(s, 30, 31.2);
      if (um > 0 && peel < 1) {
        const p = mix(mix(vp, [X * 0.66, -Y * 0.05], um), [X * 1.6, -Y * 0.7], peel);
        glow(b, p[0], p[1] + 10, 160 * bs, '#e8ecf2', 0.25);
        cruiser(b, p[0], p[1] + 6 * sin(s * 3), lerp(0.1, 0.62, um) * bs, s, { unmarked: true, rot: 0.04 * sin(s * 2) + 0.4 * peel, a: 1 - peel });
      }

      // Over the rooftop edge and down between the skyscrapers.
      if (dropA > 0) {
        const H = lerp(4400, 520, ease(phase(s, 31.8, 36.4)));
        dropView(b, X, Y, s, H, dropA, drops, dusk);
        const fu = phase(s, 31.8, 36.4), cp = [sin(s * 1.3) * 40, 30 + 20 * sin(s * 2)];
        crook(b, ...cp, lerp(0.12, 0.5, fu * fu) * bs, s, { rot: s * 1.4, step: s * 14, a: dropA });
        c.save(); c.globalAlpha *= dropA;
        for (const [u0, v0, w0] of shards) {
          const u = frac(u0 + s * (0.5 + 0.6 * w0)), r = 30 + u * u * u * hypot(X, Y) * 1.2, p = polar(0, 0, v0 * tau + s * 0.06, r), sz = 2 + 34 * u * u;
          poly(c, [polar(...p, w0 * 9 + s * 3, sz), polar(...p, w0 * 9 + s * 3 + 2.2, sz * 0.5), polar(...p, w0 * 9 + s * 3 + 4.1, sz * 0.8)], fade(c, p[0] - sz, p[1] - sz, p[0] + sz, p[1] + sz, rgba(white, 0.9), rgba('#bfe0ff', 0.6), rgba('#5a8ac8', 0.5)));
        }
        c.restore();
      }
      const pitch = gate(s, 31.4, 31.8, 31.9, 32.4) + gate(s, 36.0, 36.4, 36.6, 37.2);
      if (pitch > 0) box(c, -X * 1.6, -Y * 1.6, X * 3.2, Y * 3.2, rgba('#f4f8ff', pitch));

      // The five ride alongside as light; at the click they land in a ring with blasters raised.
      const fly5 = 1 - rise(s, 36.4, 37.2) - gate(s, 31.6, 32, 36, 36.4) * 0.6;
      for (let j = 0; j < 5; j++) {
        const p = [(j - 2) * X * (wide ? 0.34 : 0.4) + sin(s * 1.4 + j) * 20, (wide ? Y * 0.74 : Y * 0.7) + 20 * sin(s * 2 + j)];
        if (fly5 > 0) {
          ribbon(c, Array.from({ length: 10 }, (_, q) => mix(p, vp, (9 - q) * 0.045)), 18 * bs, team[j], fly5 * 0.9);
          glow(c, ...p, 60 * bs, team[j], fly5); officer(c, p[0], p[1] + 70 * bs, 0.4 * bs, team[j], { a: fly5, lean: -0.5, step: 1 });
        }
        const ring5 = rise(s, 39.2 + order[j] * 0.15, 39.8 + order[j] * 0.15) * (1 - rise(s, 43.6, 45));
        if (ring5 > 0) officer(b, (j - 2) * X * (wide ? 0.3 : 0.36), vp[1] + G * f / 1100, (wide ? 0.62 : 0.66) * bs, team[j], { a: ring5, aim: 1, face: j < 2 ? 1 : j > 2 ? -1 : 1 });
      }

      // The cuffs: chained, flying as a pair, then snapping shut on the thief's wrists.
      const home = [sin(s * 0.7) * X * 0.16 + (s > 32 && s < 36.4 ? 0 : 0), (wide ? Y * 0.4 : Y * 0.34) + 14 * sin(s * 1.9)];
      const dropHome = [0, -Y * 0.25 + 20 * sin(s * 3)], hm = dropA > 0.5 ? dropHome : home;
      const gap = 190 * bs, cz = 1.1 * bs, swoop = rise(s, 37.6, 38.8);
      const hL = [hm[0] - gap / 2, hm[1] + 10 * sin(s * 2.3)], hR = [hm[0] + gap / 2, hm[1] + 10 * sin(s * 2.3 + 1)];
      const tz = cS * 0.36, pts = wr && landed ? [wr.far, wr.near] : [hL, hR];
      const pL = mix(hL, pts[0], swoop), pR = mix(hR, pts[1], swoop), zz = lerp(cz, tz, swoop), shut = 1 - rise(s, 38.6, 38.9);
      const out = rise(s, 43, 45.6);
      [pL, pR].forEach((p, h) => {
        const tilt = (1 - swoop) * 0.12 * sin(s * 1.3 + h * 2);
        cuffRing(b, ...p, zz, tilt, shut * 0.9 + 0.1, -1);
        place(cuffs[h], ...turn(p, bank), zz, bank + tilt, 1 - out);
        cuffRing(c, ...p, zz, tilt, shut, 1, gate(s, 38.8, 38.9, 39.2, 40.2));
      });
      chain(c, [pL[0] + 50 * zz, pL[1]], [pR[0] - 50 * zz, pR[1]], lerp(60 * bs, 10 * zz, swoop), lerp(cz * 0.8, zz * 0.9, swoop), 1 - out);
      if (swoop < 1) for (const p of [pL, pR]) { ribbon(c, Array.from({ length: 8 }, (_, q) => [p[0] - (7 - q) * (p[0] - vp[0]) * 0.03, p[1] + (7 - q) * 14]), 12 * bs, gold, 0.4 * (1 - swoop)); }
      const click = gate(s, 38.8, 38.9, 39.1, 40.4);
      if (click > 0) {
        const m = mix(pL, pR, 0.5);
        for (let q = 0; q < 3; q++) { const u = clamp(phase(s, 38.85, 40.2) - q * 0.08, 0, 1); ring(c, ...m, 40 + u * hypot(X, Y), rgba([amber, white, sirB][q], 0.7 * (1 - u)), 16 * (1 - u) + 2); }
      }
      const got = gate(s, 39.1, 39.4, 41.6, 42.4);
      if (got > 0) { c.save(); c.globalAlpha *= got; const zz2 = lerp(1.5, 1, rise(s, 39.1, 39.4)); c.translate(0, wide ? -Y * 0.55 : -Y * 0.6); c.scale(zz2, zz2); label(c, 0, 0, 'GOT YOU.', wide ? 84 : 96, white); c.restore(); }
      const sir = 0.35 + 0.25 * abs(bank) * 8 + 0.6 * gate(s, 38.8, 39.2, 41.6, 43);
      wash(c, X, Y, s, sir * (1 - dropA * 0.7), 1.6);
      beacon(b, landed ? 0 : vp[0], landed ? -Y * 0.9 : vp[1] - Y * 0.6, s, 0.35 + 0.5 * gate(s, 38.8, 39.2, 41.6, 43), hypot(X, Y) * 1.5);
      const wipe = rise(s, 43.6, 46);
      if (wipe > 0) { streaks(c, X, Y, s, 2600, wipe, 50, 760, ice); box(c, -X * 1.6, -Y * 1.6, X * 3.2, Y * 3.2, rgba('#eaf2ff', rise(s, 44.4, 46))); }
      if (s < 1.3) box(c, -X * 1.6, -Y * 1.6, X * 3.2, Y * 3.2, rgba('#eaf2ff', 1 - rise(s, 0, 1.3)));
    }, () => { for (const p of pieces) p.style.visibility = ''; });
    return job.stop;
  }

  // ---- Act 3: Judgement and Base. The command floor; the court's circle over the bay; the thief taken into custody;
  // the cuffs let go and ratchet shut on the robot's wrists; the line-up, the case closed, the dealer slipping away;
  // then the camera pulls back out to the galaxy, where the Earth branch joins the patrol network. ----
  function room(c, X, Y, t, floorY, a) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a;
    box(c, -X * 1.6, -Y * 1.6, X * 3.2, Y * 3.2, fade(c, 0, -Y, 0, floorY, '#0a1430', '#13264a', '#0c1a36'));
    const wy0 = -Y * 0.62, wy1 = floorY - 300;
    box(c, -X * 1.6, wy0, X * 3.2, wy1 - wy0, fade(c, 0, wy0, 0, wy1, '#3a3a8a', '#e86a6a', '#ffc98a'));
    glow(c, X * 0.3, wy1 - 20, X * 0.6, '#ffb070', 0.6);
    for (let i = 0; i < 30; i++) { const x = -X * 1.5 + i * X * 0.105, h = 40 + noise(i + 700) * (wy1 - wy0) * 0.6; box(c, x, wy1 - h, X * 0.09, h, fade(c, 0, wy1 - h, 0, wy1, '#3a2448', '#1a0e28')); }
    for (let i = 0; i <= 14; i++) { const u = i / 14 - 0.5, x = X * 1.5 * sin(u * 2.2) / sin(1.1); line(c, [[x, wy0], [x, wy1]], rgba('#0a1430', 0.9), 10 + 8 * (1 - abs(u) * 2)); }
    box(c, -X * 1.6, wy1, X * 3.2, 16, '#1a2a4a'); line(c, [[-X * 1.6, wy1 + 2], [X * 1.6, wy1 + 2]], rgba(amber, 0.6), 3);
    c.beginPath(); c.ellipse(0, -Y * 0.86, X * 1.3, 90, 0, 0, tau); c.lineWidth = 12; c.strokeStyle = '#1a2a4a'; c.stroke();
    for (let i = 0; i < 24; i++) { const an = i * tau / 24 + t * 0.1, p = [cos(an) * X * 1.3, -Y * 0.86 + sin(an) * 90], s2 = sin(an) > 0 ? 1 : 0.5; glow(c, ...p, 24 * s2, i % 6 === 0 ? (flick(t) > 0 ? sirR : sirB) : ice, 0.7 * s2); }
    box(c, -X * 1.6, floorY - 10, X * 3.2, Y * 2, fade(c, 0, floorY - 10, 0, Y, '#1a2c52', '#0e1a36', '#060c1c'));
    for (let r = 1; r <= 9; r++) { const rx = r * 170; c.beginPath(); c.ellipse(0, floorY + 60, rx, rx * 0.2, 0, 0, tau); c.lineWidth = r % 3 ? 1.5 : 3; c.strokeStyle = rgba(r % 3 ? ice : amber, r % 3 ? 0.18 : 0.35); c.stroke(); }
    for (let i = 0; i < 24; i++) { const an = i * tau / 24 + t * 0.05; line(c, [[0, floorY + 60], [cos(an) * 1600, floorY + 60 + sin(an) * 320]], rgba(ice, 0.06), 1.5); }
    for (let i = 0; i < 4; i++) { const an = t * 0.4 + i * PI / 2; c.beginPath(); c.ellipse(0, floorY + 60, 680, 136, 0, an, an + 0.5); c.lineWidth = 5; c.strokeStyle = rgba(amber, 0.6); c.stroke(); }
    for (const d of sides) {
      const x0 = d * X * 0.95, y0 = floorY + 120;
      poly(c, [[x0 - d * 260, y0], [x0 + d * 200, y0 - 30], [x0 + d * 220, y0 + 60], [x0 - d * 240, y0 + 90]], fade(c, 0, y0 - 30, 0, y0 + 90, '#3a4a6a', '#1a2440', '#0a1020'), rgba(ice, 0.5), 2);
      for (let q = 0; q < 3; q++) { const sx = x0 - d * (200 - q * 120); poly(c, [[sx - 46, y0 - 8 - q * 10], [sx + 46, y0 - 14 - q * 10], [sx + 44, y0 - 70 - q * 10], [sx - 44, y0 - 64 - q * 10]], fade(c, sx, y0 - 70, sx, y0, rgba('#7fe0ff', 0.6), rgba('#2a6ab8', 0.4)), rgba(ice, 0.6), 1.5); glow(c, sx, y0 - 40 - q * 10, 70, '#7fe0ff', 0.25); }
    }
    c.restore();
  }
  function globe(c, x, y, r, t, a) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a;
    glow(c, x, y, r * 1.8, '#7fe0ff', 0.35);
    disc(c, x, y, r, rgba('#1a4a8a', 0.35));
    for (let j = -3; j <= 3; j++) { const yy = y + r * sin(j * PI / 8), rx = r * cos(j * PI / 8); c.beginPath(); c.ellipse(x, yy, rx, rx * 0.18, 0, 0, tau); c.lineWidth = 1.5; c.strokeStyle = rgba('#7fe0ff', 0.45); c.stroke(); }
    for (let j = 0; j < 6; j++) { const ph = j * PI / 6 + t * 0.4; c.beginPath(); c.ellipse(x, y, r * abs(sin(ph)), r, 0, 0, tau); c.lineWidth = 1.5; c.strokeStyle = rgba('#7fe0ff', 0.35); c.stroke(); }
    for (let i = 0; i < 120; i++) {
      const la = (noise(i + 720) - 0.5) * PI * 0.9, lo = noise(i + 721) * tau + t * 0.4, z = cos(la) * cos(lo);
      if (z < 0) continue;
      disc(c, x + r * cos(la) * sin(lo), y - r * sin(la), 1.5 + z * 1.5, rgba(i % 5 ? amber : sirR, 0.4 + 0.5 * z));
    }
    c.beginPath(); c.ellipse(x, y, r * 1.35, r * 0.3, -0.3, 0, tau); c.lineWidth = 2; c.strokeStyle = rgba(amber, 0.5); c.stroke();
    const sp = polar(0, 0, t * 0.8, 1), q = turn([sp[0] * r * 1.35, sp[1] * r * 0.3], -0.3);
    glow(c, x + q[0], y + q[1], 16, white, 0.9);
    c.restore();
  }
  function caseBoard(c, x, y, w, t, a, seed, mark) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y + 8 * sin(t * 0.8 + seed));
    const h = w * 0.66;
    poly(c, [[-w / 2, -h / 2], [w / 2, -h / 2 + 10], [w / 2, h / 2 - 10], [-w / 2, h / 2]], fade(c, 0, -h / 2, 0, h / 2, rgba('#7fe0ff', 0.28), rgba('#2a6ab8', 0.18)), rgba(ice, 0.7), 2);
    poster(c, -w * 0.25, 0, w / 260, seed, t, 1, mark);
    for (let i = 0; i < 5; i++) line(c, [[w * 0.05, -h * 0.3 + i * h * 0.14], [w * (0.42 - 0.2 * noise(seed + i + 30)), -h * 0.3 + i * h * 0.14]], rgba(white, 0.5), 3);
    c.restore();
  }
  async function land({ robot }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc;
    const frame = vector(root.SentaiRobot.render(24), -200, -223, 400, 560), cuffs = cuffPair(sc);
    const key = vector(root.SentaiKeys.renderKey('dekaranger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, side = X > 650, s3 = side ? 1 : 1.15, kz = 0.42, keyAt = [-min(X - 110, 380), -Y + 210];
    const floorY = 377, cS = (side ? 0.78 : 0.8), crookAt = side ? [-min(X * 0.62, 500), floorY + 70] : [X * 0.56, floorY + 190];
    const offX = j => side ? X * lerp(0.3, 0.84, j / 4) : (j - 2) * 185, offY = side ? floorY + 84 : Y * 0.94, oS = side ? 0.6 : 0.72;
    const gl = side ? [min(X * 0.6, 470), -Y * 0.42] : [-X * 0.5, -Y * 0.4], glR = 120;
    const verdictAt = side ? [crookAt[0], -Y * 0.36] : [0, -Y * 0.66], vR = side ? 90 : 120;
    const fileAt = side ? [-min(X * 0.45, 360), floorY - 130] : [0, floorY + 260], warpAt = side ? [min(X * 0.7, 560), -Y * 0.1] : [X * 0.45, -Y * 0.25];
    const sparks = Array.from({ length: 120 }, (_, i) => [noise(i + 730), noise(i + 731), noise(i + 732)]);
    const tick = (h, i) => 20.6 + i * 0.42 + h * 0.21;
    let pad = null;

    await shoot(46000, (b, c, t) => {
      const fadeOut = rise(t, 41.5, 46), show = 1 - fadeOut;
      b.globalAlpha = c.globalAlpha = show;
      const lockT = 23.8, shake = gate(t, lockT, lockT + 0.1, lockT + 0.4, lockT + 1.2) * 6;
      const z = lerp(1, m.a / k, fadeOut), x = lerp(0, (m.e + 200 * m.a) / k - X, fadeOut) + sin(t * 60) * shake, y = lerp(40, (m.f + 223 * m.d) / k - Y, fadeOut);
      const roomA = 1 - rise(t, 33.6, 36.4), galA = rise(t, 33.8, 36.4);

      // The galaxy behind it all once the camera pulls back.
      if (galA > 0) {
        box(b, -X * 1.6, -Y * 1.6, X * 3.2, Y * 3.2, rgba('#02030a', galA));
        const R = min(X, Y) * lerp(3.4, 1.0, ease(phase(t, 33.8, 38.6)));
        const P = galaxy(b, 0, -Y * 0.12, R, t, galA, { earth: rise(t, 36.4, 38.2) });
        if (P) {
          const sx = gate(t, 37.4, 37.6, 37.9, 38.8);
          if (sx > 0) { glow(b, ...P[SIXTH], 60, '#e8ecf2', sx); poly(b, starPts(...P[SIXTH], 20 * sx, 7 * sx), rgba('#eef0f4', sx)); }
          for (let j = 0; j < 5; j++) {
            const lt = 38.8 + order[j] * 0.35, u = phase(t, lt - 1.3, lt), from = P[EARTH], to = markAt(...keyAt, kz, j), ctl = [(from[0] + to[0]) / 2, min(from[1], to[1]) - 240];
            if (u > 0 && u < 1) { ribbon(c, Array.from({ length: 10 }, (_, q) => curve(from, ctl, to, ease(max(0, u - (9 - q) * 0.03)))), 8, team[j], 1); const p = curve(from, ctl, to, ease(u)); glow(c, ...p, 44, team[j], 0.9); disc(c, ...p, 9 * (1 - 0.5 * u), white); }
            const lit = rise(t, lt, lt + 0.3);
            if (lit > 0) glow(c, ...markAt(...keyAt, kz, j), 18 + 50 * gate(t, lt, lt + 0.1, lt + 0.3, lt + 1), team[j], lit);
          }
        }
      }
      room(b, X, Y, t, floorY, roomA);
      globe(b, ...gl, glR, t, roomA);
      caseBoard(b, side ? min(X * 0.88, 700) : X * 0.5, side ? -Y * 0.72 : -Y * 0.5, side ? 190 : 230, t, roomA * (1 - gate(t, 27.6, 28, 32, 32.4)), 3, true);

      // The thief on the custody pad, cuffed; the beam takes him up; the cuffs stay behind, open.
      const beam = gate(t, 12.8, 13.4, 15.6, 16.6), lift = rise(t, 13.6, 16.2), open = rise(t, 13.6, 13.9);
      b.save(); b.globalAlpha *= roomA;
      if (beam > 0) {
        poly(b, [[crookAt[0] - 90, -Y * 1.2], [crookAt[0] + 90, -Y * 1.2], [crookAt[0] + 130, crookAt[1] + 10], [crookAt[0] - 130, crookAt[1] + 10]], fade(b, crookAt[0] - 130, 0, crookAt[0] + 130, 0, rgba(ice, 0), rgba(white, 0.5 * beam), rgba(ice, 0)));
        for (let i = 0; i < 40; i++) { const u = frac(noise(i + 740) + t * 0.6); disc(b, crookAt[0] + (noise(i + 741) - 0.5) * 200, crookAt[1] - u * (crookAt[1] + Y), 2.5, rgba(white, beam * (1 - u))); }
      }
      b.restore();
      b.beginPath(); b.ellipse(crookAt[0], crookAt[1] + 6, 120, 26, 0, 0, tau); b.lineWidth = 6; b.strokeStyle = rgba(amber, 0.6 * roomA * (1 - rise(t, 16, 17))); b.stroke();
      const wr = crook(b, crookAt[0], crookAt[1] - lift * (crookAt[1] + Y * 1.1), cS * s3, t, { face: -1, cuffed: 1 - open * 0.6, a: roomA * (1 - rise(t, 15.6, 16.4)) });
      if (lift <= 0 || !pad) pad = [wr.far, wr.near];
      const lastWr = pad;

      // The court's circle over the bay.
      verdict(c, verdictAt[0], verdictAt[1], vR, phase(t, 8.6, 12.6), t, gate(t, 8.6, 9.0, 14.0, 15.0) * roomA);
      const jt = gate(t, 8.6, 9.0, 10.6, 11.2);
      if (jt > 0) { c.save(); c.globalAlpha *= jt; label(c, verdictAt[0], verdictAt[1] - vR * 1.5 - 30, 'JUDGEMENT TIME', side ? 38 : 46, white); c.restore(); }
      wash(c, X, Y, t, 0.5 * gate(t, 8.6, 9.2, 11, 12) + 0.6 * gate(t, 11.0, 11.2, 12.4, 13.6), 2);

      // The five: in from the sides, licences up for the judgement, a line-up and a salute.
      const raise = rise(t, 7.6, 8.2) * (1 - rise(t, 14, 14.8)), lic = rise(t, 8.2, 8.6), sal = gate(t, 25.0, 25.6, 27.4, 28.2);
      for (let j = 0; j < 5; j++) {
        const inU = rise(t, 1 + order[j] * 0.5, 4.6 + order[j] * 0.5), from = [(side || j > 2 ? 1 : -1) * (X + 200), offY + 40];
        const lineUp = rise(t, 24, 25), arc = [offX(j), offY - 30 * (2 - abs(j - 2)) * (1 - lineUp)];
        const p = j === 2 && !side ? mix([offX(2), Y + 300], arc, inU) : mix(from, arc, inU);
        officer(c, ...p, oS * s3, team[j], { a: roomA, step: inU > 0 && inU < 1 ? t * 9 : 0, face: side ? -1 : p[0] > 0 ? -1 : 1, raise, licence: lic, mark: t > 11.0 ? 'O' : t > 9 && floor(t * 8) % 2 ? 'X' : null, salute: sal, t });
      }

      // The robot; the cuffs fly from the thief's wrists and ratchet shut on its wrists.
      place(frame, x, y, z, 0, show);
      const fly = rise(t, 16.4, 20.2), zr = z * 0.433, cz0 = cS * s3 * 0.36;
      sides.forEach((d, h) => {
        const into = [x + d * 87 * z, y + 71.5 * z], from = lastWr[h], ctl = [(from[0] + into[0]) / 2 + d * 120, min(from[1], into[1]) - 300];
        const p = fly > 0 ? curve(from, ctl, into, fly) : from, zz = lerp(cz0, zr, fly), hover = fly > 0 && fly < 1;
        if (hover) ribbon(c, Array.from({ length: 12 }, (_, q) => curve(from, ctl, into, max(0, fly - (11 - q) * 0.03))), 14, gold, 1);
        let shut = 0;
        for (let i = 0; i < 7; i++) shut += rise(t, tick(h, i), tick(h, i) + 0.08) / 7;
        const opened = t < 13.6 ? 0 : 1 - shut;
        cuffRing(b, ...p, zz, 0, opened * 0.9 + 0.1, -1);
        place(cuffs[h], ...p, zz, 0, show * (t < 0.2 ? 0 : 1));
        cuffRing(c, ...p, zz, 0, opened, 1, gate(t, lockT, lockT + 0.1, lockT + 0.4, lockT + 1.6) + 0.3 * gate(t, 13.6, 13.7, 14, 14.8));
        for (let i = 0; i < 7; i++) {
          const u = phase(t, tick(h, i), tick(h, i) + 0.5);
          if (u > 0 && u < 1) { ring(c, ...p, 20 + u * 90, rgba(gold, 1 - u), 4 * (1 - u) + 1); for (let q = 0; q < 6; q++) disc(c, ...polar(...p, q * 1.05 + i, 10 + 60 * u), 3 * (1 - u), rgba(q % 2 ? amber : white, 1 - u)); }
        }
      });
      if (t < 16.6) chain(c, [lastWr[0][0] + 30 * cz0, lastWr[0][1]], [lastWr[1][0] - 30 * cz0, lastWr[1][1]], 14, cz0 * 0.9, 1 - open);
      const lk = phase(t, lockT, lockT + 1.6);
      if (lk > 0 && lk < 1) {
        for (const d of sides) for (let q = 0; q < 3; q++) { const u = clamp(lk - q * 0.08, 0, 1); ring(c, x + d * 87 * z, y + 71.5 * z, 30 + u * hypot(X, Y) * 0.8, rgba([amber, white, sirB][q], 0.55 * (1 - u)), 14 * (1 - u) + 2); }
        streaks(c, X, Y, t, 2200, 1 - lk, 40, 800, ice);
        for (const [u0, v0, w0] of sparks) { const p = [x + (v0 > 0.5 ? 1 : -1) * 87 * z, y + 71.5 * z], r = lk * (80 + 240 * w0); disc(c, ...polar(...p, u0 * tau, r), 3 * (1 - lk), rgba(w0 > 0.5 ? amber : white, 1 - lk)); }
      }
      const callT = gate(t, 24.2, 24.5, 26, 26.8);
      if (callT > 0) { c.save(); c.globalAlpha *= callT; label(c, x, y + 71.5 * z + 120, 'CLICK.', side ? 48 : 52, gold); c.restore(); }

      // The key, a glint across its badge, then the case closed and the dealer slipping away.
      place(key, ...keyAt, kz, 0, rise(t, 24.4, 25.4) * show);
      const hub = hubOf(...keyAt, kz), gli = phase(t, 26.2, 27.2);
      if (gli > 0 && gli < 1) { const gx = hub[0] - 120 + gli * 240; poly(c, [[gx - 14, hub[1] - 70], [gx + 6, hub[1] - 70], [gx - 14, hub[1] + 70], [gx - 34, hub[1] + 70]], rgba(white, 0.7 * sin(gli * PI))); glow(c, gx - 10, hub[1], 40, white, 0.6 * sin(gli * PI)); }
      const cf = gate(t, 27.6, 28.2, 31.8, 32.6) * roomA;
      if (cf > 0) {
        const cw = side ? 400 : 540, ch = cw * 0.6, cc = fileAt;
        c.save(); c.globalAlpha *= cf; c.translate(cc[0] + (1 - rise(t, 27.6, 28.2)) * X, cc[1]);
        poly(c, [[-cw / 2, -ch / 2], [cw / 2, -ch / 2], [cw / 2, ch / 2], [-cw / 2, ch / 2]], fade(c, 0, -ch / 2, 0, ch / 2, rgba('#7fe0ff', 0.3), rgba('#2a6ab8', 0.25), rgba('#7fe0ff', 0.3)), rgba(ice, 0.9), 3);
        poster(c, -cw * 0.28, 0, cw / 300, 8, t, 1, true);
        label(c, cw * 0.14, -ch * 0.28, 'CASE FILE', cw * 0.06, white);
        for (let i = 0; i < 4; i++) line(c, [[cw * 0.0, -ch * 0.12 + i * ch * 0.12], [cw * (0.38 - 0.15 * noise(i + 750)), -ch * 0.12 + i * ch * 0.12]], rgba(white, 0.5), 3);
        const st = rise(t, 29.0, 29.16), sz = lerp(2.6, 1, st);
        if (st > 0) { c.save(); c.translate(cw * 0.12, ch * 0.1); c.rotate(-0.18); c.scale(sz, sz); c.globalAlpha *= st; poly(c, [[-150, -34], [150, -34], [150, 34], [-150, 34]], rgba(amber, 0.15), rgba(amber, 0.95), 6); label(c, 0, 14, 'CASE CLOSED', 40, amber); c.restore(); ring(c, cw * 0.12, ch * 0.1, 80 + 220 * phase(t, 29.16, 30), rgba(amber, 1 - phase(t, 29.16, 30)), 4); }
        c.restore();
      }
      const wp = warpAt, wo = rise(t, 30.4, 31.2) * (1 - rise(t, 33.0, 33.8));
      if (wo > 0 && roomA > 0) {
        b.save(); b.globalAlpha *= roomA;
        for (let q = 0; q < 6; q++) { b.beginPath(); b.ellipse(...wp, (40 + q * 20) * wo, (90 + q * 24) * wo, 0, t * 2 + q, t * 2 + q + 4); b.lineWidth = 6; b.strokeStyle = rgba(q % 2 ? '#c06aff' : '#5a1a40', 0.8); b.stroke(); }
        glow(b, ...wp, 160 * wo, '#c06aff', 0.6 * wo);
        const step = rise(t, 31.2, 32.8);
        dealer(b, wp[0] + 160 - 160 * step, wp[1] + 110, 0.62 * s3, t, (1 - rise(t, 32.4, 33)) * 0.95, 0);
        b.restore();
      }

      // The final circle around the key's badge, and the call.
      const endC = gate(t, 40.4, 40.8, 44, 45.6);
      if (endC > 0) {
        const pop = 1 + 0.4 * gate(t, 40.4, 40.6, 40.8, 41.4), r = 70 * pop;
        c.save(); c.globalAlpha *= endC;
        glow(c, ...hub, r * 3, amber, 0.75); ring(c, ...hub, r, rgba(amber, 0.95), 18); ring(c, ...hub, r, white, 6);
        for (let i = 0; i < 18; i++) { const an = i * tau / 18 + t * 0.2; line(c, [polar(...hub, an, r * 1.35), polar(...hub, an, r * (1.6 + 0.5 * noise(i + 5)))], rgba(white, 0.55), 3); }
        c.restore();
        beacon(c, ...hub, t, endC * 0.8, hypot(X, Y) * 1.4);
      }
      const callout = gate(t, 40.8, 41.2, 43, 43.8);
      if (callout > 0) { c.save(); c.globalAlpha *= callout; label(c, side ? min(X * 0.5, 420) : 0, side ? floorY - 320 : floorY + 520, 'DEKARANGER!', wide ? 56 : 58, white); c.restore(); }
      if (t < 2.2) box(c, -X * 1.6, -Y * 1.6, X * 3.2, Y * 3.2, rgba('#eaf2ff', 1 - rise(t, 0, 2.2)));
    }).finished;
  }

  const flight = { duration: 40000, wake: false, trail, land };
  themes.dekaranger = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
