// Boukenger (2006) — The Sunken Temple. Premise only: a foundation's special team recovers Precious, relics beyond
// today's technology, before villain groups can turn them to evil. Their Accellular phones change them and read each
// relic's Hazard Level. In the first episode the prize is the heart of a demon god in a temple on the sea floor; the
// leader sends the two newest members through its traps as a test, while an ancient civilisation's high priest wants
// the heart to wake his people. The members go by their titles: Fiery (red, the leader), Fast (black), High-Up (blue),
// Strong (yellow) and Deep (pink). The key's part, the crown fins, is played as the Precious itself: the team dives to
// the temple, the fins run its traps, and in the sanctum they are lifted off the altar and crown the robot.
// Three ideas Axel picked run together: the sunken temple is the world (A); the key's survey needle and a Hazard Level
// readout lead every act and end on SECURED (B); and the priest's masked soldiers race the team to the same altar by
// another route, seen through window slits and doorways until both arrive (C). Another member is only hinted, with no
// colour or identity: a colourless glint pacing down a side passage, and a sixth unlit glint on the sea at the end.
// Built for depth (Hurricaneger and the GoGoFive rework are the templates): a 3D dawn sea, an underwater temple and
// torchlit halls in the kit's perspective camera, shaded figures with rim light, hundreds of particles.
// Kept apart from Goggle-V (no ruins on a horizon, no gems), Ohranger (no pyramid), Zyuranger (no dig or amber),
// Liveman (no open-water chase), GoGoFive (no night city or map pins), Timeranger (no tunnel of years) and
// Magiranger (no stacked worlds or spell circles): this is the first key to go inside a building in 3D.
(function (root) {
  'use strict';
  const { themes, svgEl, pageLayer, lerp, clamp, mix: tint } = root.SentaiKeyTurnKit;
  const { tau, phase, rise, gate, noise, mix, polar, line, poly, disc, fade, glow, theatre, box, ring, label, ease, frac,
    rgba, light, deep, curve, ramp, streaks, puffs, ribbon, cloud, space } = root.SentaiKeyTurnKit.canvas;
  const { camera, aim, face, seg, ringOn, vfade, paint, solid, depthKey } = space;
  const { sin, cos, PI, min, max, floor, ceil, hypot, abs, pow, atan2, sqrt } = Math;
  const white = '#ffffff', black0 = '#000000';

  const red = '#e8382f', black = '#30333c', blue = '#2b6fe8', yellow = '#f4c531', pink = '#ff6fb0';
  const team = [blue, black, red, yellow, pink];          // the key's five marks, left to right; red takes the middle
  const titles = ['HIGH-UP', 'FAST', 'FIERY', 'STRONG', 'DEEP'];
  const order = [2, 1, 0, 1, 2];                           // centre out
  const copper = '#9b5131', teal = '#75d7d3', gold = '#f2c14e', gordom = '#ff3a2a', ember = '#ffb04a', abyss = '#02080d';
  const sand = ['#120c08', '#6e5238', '#d4ac7c'], stoneSea = ['#061115', '#33504c', '#9fc2b6'], water = '#0a3440';
  const markAt = (x, y, z, i) => [x + z * (i - 2) * 22, y + z * 94];
  const hubOf = (x, y, z) => [x, y + z * 18];
  const turn = (p, a) => [p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)];
  const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const reduced = () => root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const full = (c, X, Y, col) => box(c, -X * 1.7, -Y * 1.7, X * 3.4, Y * 3.4, col);

  // ---- The survey needle and the Hazard Level: the motif of all three acts. ----
  // A compass at (x, y) of radius r; ang 0 points the needle north (up the screen).
  function compass(c, x, y, r, ang, t, a = 1, hot = 0) {
    if (a <= 0 || r <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y);
    glow(c, 0, 0, r * 2.2, hot > 0.3 ? gordom : teal, 0.22 + 0.2 * hot);
    disc(c, 0, 0, r * 1.1, fade(c, -r, -r, r, r, light(copper, 0.5), copper, deep(copper, 0.6)));
    disc(c, 0, 0, r * 0.93, fade(c, 0, -r, 0, r, '#123e44', '#06202a', '#020b10'));
    for (let i = 0; i < 32; i++) {
      const an = i * tau / 32, big = i % 8 === 0, l = big ? 0.2 : i % 2 ? 0.06 : 0.11;
      line(c, [polar(0, 0, an, r * 0.9), polar(0, 0, an, r * (0.9 - l))], rgba(teal, big ? 0.95 : 0.5), big ? r * 0.05 : r * 0.025);
    }
    const rose = Array.from({ length: 8 }, (_, i) => polar(0, 0, -PI / 2 + i * PI / 4, i % 2 ? r * 0.2 : r * 0.68));
    poly(c, rose, rgba(teal, 0.16), rgba(teal, 0.55), max(1, r * 0.02));
    ring(c, 0, 0, r * 0.46, rgba(teal, 0.3), max(1, r * 0.02));
    c.rotate(ang);
    poly(c, [[0, -r * 0.8], [r * 0.12, 0], [0, r * 0.1], [-r * 0.12, 0]], fade(c, -r * 0.12, 0, r * 0.12, 0, light(gordom, 0.35), gordom, deep(gordom, 0.45)));
    poly(c, [[0, r * 0.8], [r * 0.12, 0], [0, -r * 0.1], [-r * 0.12, 0]], fade(c, -r * 0.12, 0, r * 0.12, 0, white, '#d8e6e6', '#748c8c'));
    line(c, [[0, -r * 0.8], [0, r * 0.8]], rgba(white, 0.35), max(1, r * 0.015));
    c.rotate(-ang);
    disc(c, 0, 0, r * 0.1, fade(c, 0, -r * 0.1, 0, r * 0.1, light(gold, 0.5), gold, deep(gold, 0.5)));
    c.beginPath(); c.ellipse(-r * 0.25, -r * 0.38, r * 0.48, r * 0.17, -0.5, 0, tau); c.fillStyle = rgba(white, 0.09); c.fill();
    if (hot > 0) ring(c, 0, 0, r * 1.1, rgba(gordom, hot * (0.6 + 0.4 * sin(t * 16))), r * 0.07);
    c.restore();
  }
  // The Hazard Level readout; (x, y) is its left edge. secured swaps the number for SECURED.
  function readout(c, x, y, s, level, secured, t, a = 1) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    const hot = clamp((level - 100) / 800, 0, 1), col = secured ? teal : tint('#ffd36a', gordom, hot);
    poly(c, [[0, -36], [224, -36], [240, -20], [240, 36], [16, 36], [0, 20]], fade(c, 0, -36, 0, 36, rgba('#1c2c32', 0.94), rgba('#0a1418', 0.94), rgba('#04090b', 0.94)), rgba(light(copper, 0.2), 0.95), 3);
    line(c, [[8, -27], [228, -27]], rgba(light(copper, 0.5), 0.55), 1.5);
    label(c, 120, -12, secured ? 'PRECIOUS' : 'HAZARD LEVEL', 14, rgba(teal, 0.9), 700);
    const flash = secured ? 0.55 : hot * (0.5 + 0.5 * sin(t * 14));
    glow(c, 120, 12, 110, col, 0.25 + 0.4 * flash);
    label(c, 120, 26, secured ? 'SECURED' : String(floor(clamp(level, 0, 999))).padStart(3, '0'), secured ? 32 : 40, col, 900);
    c.restore();
  }
  // How dangerous the relic reads: climbs through all three acts, then the case closes on it.
  const levelAt = (act, t) => act === 1 ? 124 * ease(phase(t, 10.2, 12.8)) + 16 * rise(t, 40.4, 42)
    : act === 2 ? 140 + 160 * rise(t, 0, 10) + 160 * rise(t, 10, 24) + 140 * rise(t, 24, 36) + 280 * rise(t, 38.6, 42) + 40 * (frac(t * 1.1) < 0.2 && t > 38.6 ? 1 : 0)
      : 880 + 119 * rise(t, 8, 16);

  // ---- The Accellular: a slide phone; slide 0 to 1 opens it. ----
  function phone(c, x, y, s, slide, t, a = 1, o = {}) {
    if (a <= 0 || s <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); c.rotate(o.tilt ?? -0.12);
    const up = -56 * slide;
    poly(c, [[-46, -36], [46, -36], [42, 120], [-42, 120]], fade(c, -46, 0, 46, 0, '#5a636e', '#262c34', '#0c1014'), rgba(white, 0.4), 2);
    for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) {
      const kx = -24 + q * 24, ky = 18 + r * 22;
      poly(c, [[kx - 9, ky - 7], [kx + 9, ky - 7], [kx + 9, ky + 7], [kx - 9, ky + 7]], fade(c, 0, ky - 7, 0, ky + 7, '#9aa6b0', '#4a545e', '#22282e'));
    }
    c.translate(0, up);
    poly(c, [[-48, -80], [48, -80], [48, 30], [-48, 30]], fade(c, -48, -80, 48, 30, light(copper, 0.35), copper, deep(copper, 0.6)), rgba(white, 0.55), 2);
    poly(c, [[-38, -68], [38, -68], [38, 16], [-38, 16]], fade(c, 0, -68, 0, 16, '#0f4a52', '#072a32', '#03141a'));
    glow(c, 0, -26, 90, teal, 0.35 + 0.25 * (o.ringing ?? 0) * abs(sin(t * 18)));
    label(c, 0, -52, 'SGS', 13, rgba(teal, 0.95), 900);
    if ((o.wave ?? 0) > 0) {
      for (let i = 0; i < 15; i++) {
        const hh = (4 + 22 * abs(sin(t * 9 + i * 0.9) * noise(i + floor(t * 6) * 3))) * o.wave;
        box(c, -32 + i * 4.6, -24 - hh / 2, 2.6, hh, rgba(teal, 0.9));
      }
    }
    if (o.text) label(c, 0, 6, o.text, 9, rgba(gold, o.textA ?? 1), 800);
    c.beginPath(); c.ellipse(-16, -58, 26, 8, -0.4, 0, tau); c.fillStyle = rgba(white, 0.1); c.fill();
    c.restore();
  }

  // ---- The survey ship, rocking on the swell. (x, y) is the waterline at mid-hull. ----
  function ship(c, x, y, s, t, a = 1) {
    if (a <= 0 || s <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(0.025 * sin(t * 1.1)); c.scale(s, s);
    poly(c, [[-320, -6], [250, -6], [340, -86], [-330, -80]], fade(c, 0, -86, 0, 0, '#2d4a6a', '#142638', '#060d16'));
    line(c, [[-330, -80], [340, -86]], rgba(white, 0.7), 3);
    poly(c, [[-322, -14], [262, -14], [276, -26], [-324, -26]], rgba(copper, 0.9));
    poly(c, [[-150, -84], [110, -84], [96, -170], [-136, -170]], fade(c, 0, -170, 0, -84, '#f6f2ea', '#c8ccd0', '#7a8590'));
    for (let i = 0; i < 9; i++) box(c, -126 + i * 25, -146, 14, 10, rgba(teal, 0.55 + 0.3 * sin(t * 2 + i)));
    poly(c, [[-70, -170], [60, -170], [48, -222], [-58, -222]], fade(c, 0, -222, 0, -170, '#ffffff', '#d4d8dc', '#8a949e'));
    for (let i = 0; i < 4; i++) box(c, -46 + i * 24, -206, 16, 12, rgba('#1a2a36', 0.9));
    line(c, [[10, -222], [10, -320]], '#c8ccd0', 5);
    const sw = cos(t * 2.4);
    line(c, [[10 - 46 * sw, -300], [10 + 46 * sw, -300]], rgba(white, 0.9), 6);
    glow(c, 10, -322, 30, '#ff5a4a', 0.5 + 0.5 * (frac(t * 0.8) < 0.15 ? 1 : 0));
    line(c, [[-300, -82], [-270, -236], [-230, -82]], '#e8a040', 6); line(c, [[-270, -236], [-200, -120]], rgba('#e8a040', 0.8), 3);
    line(c, [[-200, -120], [-200, -60]], rgba(white, 0.5), 1.5);
    glow(c, 330, -86, 40, '#ff8a6a', 0.6); glow(c, -320, -80, 30, '#9affd0', 0.5);
    c.restore();
  }

  // ---- People. Feet at (x, y); about 230 units tall at s = 1. kind 'gear' (expedition jacket and pack) or 'suit'. ----
  function ranger(c, x, y, s, col, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0) return [x, y];
    const suit = o.kind === 'suit', f = o.face ?? 1, st = o.step ?? 0, raise = o.raise ?? 0, cr = o.crouch ?? 0, lift = o.lift ?? 0;
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * f, s); c.rotate(o.lean ?? 0);
    const dy = cr * 40, ls = sin(st) * 22 * (1 - cr);
    const body = suit ? col : '#2e3c48', legC = suit ? deep(col, col === black ? 0 : 0.2) : '#6e6450', boot = suit ? '#f2f2f0' : '#2a2018';
    const hip = -92 + dy, sh = -160 + dy, hd = -188 + dy;
    const kF = [-6 + ls * 0.4 - cr * 18, -46 + dy * 0.3], fF = [-10 + ls - cr * 10, 0], kN = [8 - ls * 0.4 + cr * 24, -46 + dy * 0.3], fN = [10 - ls + cr * 8, 0];
    line(c, [[-7, hip], kF, fF], deep(legC, 0.4), 18); line(c, [fF, [fF[0] + 12, 0]], deep(boot, 0.35), 10);
    if (!suit) poly(c, [[-34, sh + 4], [-14, sh - 2], [-12, hip + 2], [-36, hip - 6]], fade(c, -36, 0, -12, 0, '#3a2a1c', '#6a4c30', '#8a6a46'));
    const shF = [-20, sh + 8], shN = [21, sh + 8];
    const handF = lift > 0 ? [-26, sh - 70 * lift] : [-26 + sin(st) * 10, hip + 6];
    line(c, [shF, [shF[0] - 8, lift > 0 ? sh - 24 * lift : sh + 44], handF], deep(body, 0.45), 14);
    poly(c, [[-27, sh + 2], [27, sh + 2], [19, hip], [-19, hip]], fade(c, -27, 0, 27, 0, light(body, 0.42), body, deep(body, 0.6)));
    if (suit) {
      poly(c, [[-27, sh + 2], [-10, sh + 2], [-4, sh + 30], [-22, sh + 26]], rgba(black0, 0.35));
      line(c, [[-22, sh + 4], [16, hip - 6]], rgba(white, 0.92), 5); line(c, [[22, sh + 4], [-16, hip - 6]], rgba(white, 0.92), 5);
      disc(c, 0, sh + 30, 7, teal); disc(c, 0, sh + 30, 3, white);
      box(c, -20, hip - 8, 40, 9, '#1a1c22');
    } else {
      line(c, [[-24, sh + 4], [24, sh + 4]], col, 6); line(c, [[0, sh + 6], [0, hip - 4]], rgba(col, 0.85), 3);
      box(c, -20, hip - 8, 40, 9, '#4a3a28');
      poly(c, [[10, sh + 34], [22, sh + 34], [22, sh + 48], [10, sh + 48]], rgba(col, 0.9));
    }
    line(c, [[25, sh + 4], [18, hip]], rgba(white, 0.4), 2);
    line(c, [[7, hip], kN, fN], legC, 19); line(c, [[4, hip + 4], [kN[0] - 4, kN[1]]], rgba(white, 0.16), 4);
    line(c, [fN, [fN[0] + 13, 0]], boot, 10);
    const hand = lift > 0 ? [26, sh - 70 * lift] : raise > 0 ? mix([30 + sin(st) * 10, hip + 4], [40, sh - 60], raise) : [30 - sin(st) * 10, hip + 4];
    const elbow = lift > 0 ? [32, sh - 22 * lift] : mix([shN[0] + 8, sh + 46], [shN[0] + 30, sh - 6], raise);
    line(c, [shN, elbow, hand], body, 15); line(c, [shN, elbow], rgba(white, 0.2), 4);
    disc(c, ...hand, 7, suit ? '#f2f2f0' : '#e0a880');
    if (raise > 0.5 && o.phone) { c.save(); c.translate(...hand); c.rotate(0.2); poly(c, [[-6, -26], [6, -26], [6, 2], [-6, 2]], copper); glow(c, 0, -14, 30, teal, 0.8); c.restore(); }
    if (suit) {
      disc(c, 0, hd, 22, fade(c, -22, hd - 22, 22, hd + 22, light(col, 0.5), col, deep(col, 0.55)));
      poly(c, [[-4, hd - 10], [21, hd - 12], [20, hd + 8], [6, hd + 4]], fade(c, 0, hd - 12, 0, hd + 8, '#2a3440', '#0a0e14', '#000000'));
      line(c, [[6, hd - 13], [20, hd - 13]], rgba(white, 0.7), 2);
      c.beginPath(); c.arc(0, hd, 22, -PI * 0.85, -PI * 0.2); c.strokeStyle = rgba(white, 0.55); c.lineWidth = 3; c.stroke();
      if (o.lamp) { glow(c, 20, hd - 2, 40, '#eafcff', 0.9); disc(c, 20, hd - 2, 4, white); }
    } else {
      disc(c, 0, hd, 18, fade(c, -18, hd - 18, 18, hd + 18, '#ffe0c4', '#e0a880', '#9a6a4a'));
      poly(c, [[-19, hd - 2], [-16, hd - 18], [0, hd - 25], [17, hd - 17], [19, hd - 5], [8, hd - 12], [-8, hd - 10]], o.hair ?? '#1a1210');
      disc(c, 9, hd - 1, 2, '#1a1210');
    }
    c.restore();
    return [x + 22 * s * f, y - (188 - dy) * s];
  }
  // A suit coming on: a band of light runs down from the head; above it the suit, below it the expedition gear.
  function suitUp(c, x, y, s, col, u, o = {}) {
    if (u <= 0) return ranger(c, x, y, s, col, { ...o, kind: 'gear' });
    if (u >= 1) return ranger(c, x, y, s, col, { ...o, kind: 'suit' });
    const top = y - 240 * s, cut = lerp(top, y + 4, u);
    c.save(); c.beginPath(); c.rect(x - 220 * s, cut, 440 * s, y - cut + 12 * s); c.clip(); ranger(c, x, y, s, col, { ...o, kind: 'gear' }); c.restore();
    c.save(); c.beginPath(); c.rect(x - 220 * s, top - 90 * s, 440 * s, cut - top + 90 * s); c.clip(); const h = ranger(c, x, y, s, col, { ...o, kind: 'suit' }); c.restore();
    line(c, [[x - 70 * s, cut], [x + 70 * s, cut]], rgba(white, 0.95), 3 * s + 1); glow(c, x, cut, 110 * s, col, 0.85);
    return h;
  }
  // A masked soldier of the ancient civilisation: ragged robe, bone mask with red slit eyes, a stone club.
  function soldier(c, x, y, s, t, o = {}) {
    const a = o.a ?? 1;
    if (a <= 0 || s <= 0) return;
    const f = o.face ?? 1, st = o.step ?? 0, ls = sin(st) * 20, burst = o.burst ?? 0;
    c.save(); c.globalAlpha *= a * (1 - burst); c.translate(x, y); c.scale(s * f, s); c.rotate(o.lean ?? 0.08);
    line(c, [[-6, -84], [-10 + ls * 0.4, -44], [-12 + ls, 0]], '#1a120e', 16); line(c, [[6, -84], [8 - ls * 0.4, -44], [10 - ls, 0]], '#241812', 17);
    const hem = Array.from({ length: 9 }, (_, i) => [-34 + i * 8.5, -70 + (i % 2 ? 12 : 0)]);
    poly(c, [[-26, -168], [26, -168], [34, -70], ...hem.reverse(), [-34, -70]], fade(c, -30, 0, 30, 0, '#6a4030', '#3a2420', '#140c0a'));
    line(c, [[-20, -150], [24, -100]], rgba('#c08040', 0.6), 4);
    line(c, [[24, -160], [44, -120], [56 + 20 * (o.swing ?? 0), -160 - 30 * (o.swing ?? 0)]], '#2a1a14', 12);
    line(c, [[56 + 20 * (o.swing ?? 0), -160 - 30 * (o.swing ?? 0)], [70 + 40 * (o.swing ?? 0), -210 - 20 * (o.swing ?? 0)]], '#5a4a3a', 12);
    for (let i = -2; i <= 2; i++) poly(c, [[i * 9 - 5, -200], [i * 9 + 5, -200], [i * 11, -232 - 6 * (2 - abs(i))]], '#3a2a22');
    c.beginPath(); c.ellipse(4, -186, 19, 23, 0, 0, tau); c.fillStyle = fade(c, -16, -206, 22, -164, '#f6eedc', '#c8baa0', '#6e6250'); c.fill();
    line(c, [[-8, -190], [2, -186]], gordom, 4); line(c, [[8, -186], [18, -190]], gordom, 4);
    glow(c, 5, -188, 26, gordom, 0.7);
    line(c, [[-2, -172], [12, -172]], rgba('#2a1a14', 0.8), 3);
    c.restore();
    if (burst > 0) for (let i = 0; i < 22; i++) {
      const an = noise(i + 900) * tau, r = burst * (60 + 160 * noise(i + 901)) * s;
      disc(c, x + cos(an) * r, y - 120 * s + sin(an) * r - burst * 60 * s, (10 * (1 - burst) + 2) * s, rgba(i % 3 ? '#3a2420' : gordom, a * (1 - burst)));
    }
  }
  // The high priest: a tall robe, a crested headdress, a long mask and a staff with a red orb. form 0 to 1 is smoke
  // gathering into him; staff raises the orb.
  function priest(c, x, y, s, t, o = {}) {
    const a = o.a ?? 1, form = o.form ?? 1;
    if (a <= 0 || s <= 0 || form <= 0) return;
    for (let i = 0; i < 14; i++) {
      const u = frac(t * 0.3 + noise(i + 950)), px = x + (noise(i + 951) - 0.5) * 300 * s, py = y - (u * 520 + 40) * s, rr = (60 + 60 * noise(i + 952)) * s * (0.6 + u);
      disc(c, px, py, rr, rgba('#1a0a10', 0.25 * (1 - u) * a * (form < 1 ? 1 : 0.4)));
    }
    c.save(); c.globalAlpha *= a * form; c.translate(x, y); c.scale(s, s);
    const sw = 6 * sin(t * 0.9), up = o.staff ?? 0;
    poly(c, [[-40, -380], [40, -380], [140 + sw, 0], [-140 + sw, 0]], fade(c, -140, 0, 140, 0, '#3a1430', '#1a0a18', '#06030a'));
    poly(c, [[-40, -380], [-14, -380], [-70 + sw, 0], [-140 + sw, 0]], rgba(gordom, 0.12));
    line(c, [[40, -380], [140 + sw, 0]], rgba(gordom, 0.55), 3); line(c, [[-40, -380], [-140 + sw, 0]], rgba(gordom, 0.3), 2);
    for (let i = 0; i < 4; i++) poly(c, [[-74 + i * 6, -372 + i * 18], [74 - i * 6, -372 + i * 18], [64 - i * 6, -352 + i * 18], [-64 + i * 6, -352 + i * 18]], fade(c, -70, 0, 70, 0, '#5a3a22', '#9a6a3a', '#3a2412'));
    const fan = Array.from({ length: 9 }, (_, i) => polar(0, -440, -PI / 2 + (i - 4) * 0.2, 120 + 30 * (i % 2)));
    poly(c, [[-30, -420], ...fan, [30, -420]], fade(c, 0, -570, 0, -420, '#c04020', '#6a1a14', '#200608'), rgba(ember, 0.5), 2);
    c.beginPath(); c.ellipse(0, -420, 30, 52, 0, 0, tau); c.fillStyle = fade(c, -30, -470, 30, -370, '#e8dcc4', '#9a8c74', '#3a3226'); c.fill();
    line(c, [[-18, -432], [-4, -426]], gordom, 5); line(c, [[4, -426], [18, -432]], gordom, 5); glow(c, 0, -430, 60, gordom, 0.9);
    line(c, [[0, -404], [0, -380]], rgba('#3a2a1c', 0.9), 4);
    const hand = [150, -260 - 160 * up];
    line(c, [[40, -340], [110, -300 - 40 * up], hand], '#1a0a18', 22);
    line(c, [[hand[0], hand[1] + 260], [hand[0], hand[1] - 120]], '#5a3a22', 12);
    glow(c, hand[0], hand[1] - 130, 120 + 60 * up, gordom, 0.6 + 0.4 * up);
    disc(c, hand[0], hand[1] - 130, 24, fade(c, hand[0] - 24, hand[1] - 154, hand[0] + 24, hand[1] - 106, '#ffd0a0', gordom, '#5a0a06'));
    c.restore();
  }
  // The demon god's heart set in the wall: a dark core in stone ribs; beat 0 to 1 swells it.
  function heart(c, x, y, r, beat, t, a = 1, empty = 0) {
    if (a <= 0 || r <= 0) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y);
    const sw = 1 + 0.08 * beat, core = 1 - empty;
    disc(c, 0, 0, r * 1.32, fade(c, 0, -r, 0, r, '#020101', '#0a0404', '#1a0c08'));
    for (let i = 0; i < 18; i++) {
      const a0 = i * tau / 18, a1 = a0 + tau / 18 - 0.03;
      poly(c, [polar(0, 0, a0, r * 1.32), polar(0, 0, a1, r * 1.32), polar(0, 0, a1, r * 1.58), polar(0, 0, a0, r * 1.58)], fade(c, 0, -r * 1.5, 0, r * 1.5, '#c8ac84', '#6a5640', '#241a10'), rgba('#140c06', 0.8), 1.5);
      if (i % 3 === 0) { const m = polar(0, 0, a0 + 0.17, r * 1.45); disc(c, m[0], m[1], r * 0.05, tint('#3a2a1c', gordom, core * (0.3 + 0.7 * beat))); }
    }
    glow(c, 0, 0, r * (2 + 0.8 * beat), gordom, (0.3 + 0.5 * beat) * core);
    c.beginPath(); c.ellipse(0, r * 0.04, r * 0.74 * sw, r * 0.9 * sw, 0, 0, tau);
    c.fillStyle = fade(c, -r, -r, r, r, tint('#ff8a6a', '#3a1a14', empty), tint('#a01a14', '#1a0c0a', empty), '#1a0404'); c.fill();
    for (let i = 0; i < 7; i++) {
      const an = -PI / 2 + (i - 3) * 0.42, pts = [];
      for (let q = 0; q < 6; q++) pts.push(polar(0, 0, an + 0.15 * sin(q + i), r * (0.12 + 0.12 * q) * sw));
      line(c, pts, rgba(tint('#ffb08a', '#4a2a20', empty), 0.5 * core + 0.15), r * 0.025);
    }
    for (let i = 1; i <= 3; i++) for (const sd of [-1, 1]) {
      c.save(); c.scale(sd, 1); c.beginPath(); c.ellipse(0, 0, r * 0.28 * i, r * 0.96, 0, -PI / 2, PI / 2);
      c.strokeStyle = fade(c, 0, -r, 0, r, '#d8c4a0', '#7a6448', '#2a1e12'); c.lineWidth = r * 0.07; c.stroke(); c.restore();
    }
    c.beginPath(); c.ellipse(0, -r * 0.9, r * 0.3, r * 0.08, 0, 0, tau); c.fillStyle = '#8a7458'; c.fill();
    c.beginPath(); c.ellipse(0, r * 0.9, r * 0.3, r * 0.08, 0, 0, tau); c.fillStyle = '#4a3a28'; c.fill();
    c.restore();
  }

  // ---- The crown fins: the robot's part 27 cropped to its gold crest. ----
  function finsPiece({ vector }) {
    const g = vector(root.SentaiRobot.render([27], { cradle: false }), -54, -25, 108, 50);
    const svg = g.firstElementChild;
    if (svg) { svg.setAttribute('viewBox', '146 10 108 50'); svg.setAttribute('overflow', 'hidden'); }
    return g;
  }
  // Light behind and around the fins: a gold halo and a shimmer that sweeps across them.
  function finsGlow(c, x, y, z, t, a = 1, hot = 0) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; c.globalCompositeOperation = 'lighter';
    glow(c, x, y, 120 * z, gold, 0.45 + 0.3 * hot); glow(c, x, y - 10 * z, 60 * z, '#fff2c0', 0.5 + 0.4 * hot);
    c.restore();
  }

  // ---- The sea at dawn, in the 3D camera: strips of swell from the horizon to the camera, sun glitter on top. ----
  function dawnSky(c, X, Y, P, t, a = 1) {
    const hz = P.horizon;
    c.save(); c.globalAlpha *= a;
    full(c, X, Y, '#f0b890');
    box(c, -X * 1.7, -Y * 1.7, X * 3.4, hz + Y * 1.7, fade(c, 0, -Y * 1.2, 0, hz, '#13213e', '#5a4a6e', '#d98a72', '#ffd8a8'));
    const sun3 = space.farPoint(P, 0.34, 0.05), sun = sun3 && [sun3[0], sun3[1]];
    if (sun) {
      glow(c, sun[0], sun[1], 700, '#ffb070', 0.6); glow(c, sun[0], sun[1], 220, '#fff0c8', 0.9);
      disc(c, sun[0], sun[1], 34, '#fff6dc');
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 11; i++) {
        const an = -PI + 0.15 + i * 0.27 + 0.04 * sin(t * 0.4 + i), e = polar(...sun, an, 1800), w = 0.03 + 0.03 * noise(i + 30);
        poly(c, [sun, polar(...sun, an - w, 1800), polar(...sun, an + w, 1800)], fade(c, ...sun, ...e, rgba('#ffe8c0', 0.22), rgba('#ffc890', 0.06), rgba('#ffc890', 0)));
      }
      c.restore();
    }
    for (let i = 0; i < 7; i++) {
      const p = space.farPoint(P, -0.9 + i * 0.34 + 0.01 * t, 0.12 + 0.07 * noise(i + 40));
      if (p && abs(p[0]) < X * 2) cloud(c, p[0], p[1], 0.9 + 0.8 * noise(i + 41), '#ffd2b0', '#8a5a6e', '#fff0e0', 0.3);
    }
    c.restore();
    return sun;
  }
  const swell = (x, z, t, k = 1) => k * (14 * sin(0.0042 * x + 0.9 * t + 0.0021 * z) + 9 * sin(0.011 * z - 1.3 * t + 0.0031 * x) + 4 * sin(0.023 * x + 0.017 * z + 2.1 * t));
  function seaSurface(c, P, t, o = {}) {
    const rows = 30, cols = 24, far = 9000, z0 = P.pos[2] + 70, k = o.calm ?? 1;
    const near = o.near ?? '#0c4652', farC = o.far ?? '#e8b08c', hi = o.hi ?? '#ffe6c0';
    box(c, -6000, P.horizon - 2, 12000, 6000, fade(c, 0, P.horizon, 0, P.horizon + 900, farC, tint(near, farC, 0.3), near));
    let prev = null;
    for (let j = rows; j >= 0; j--) {
      const u = j / rows, z = z0 + far * u * u, span = 400 + (z - P.pos[2]) * 1.5, row = [];
      for (let i = 0; i <= cols; i++) { const x = P.pos[0] + (i / cols - 0.5) * 2 * span, p = P.proj([x, swell(x, z, t, k), z]); if (p) row.push(p); }
      if (prev && row.length > 1 && prev.length > 1) {
        const col = tint(near, farC, pow(u, 0.55));
        poly(c, prev.concat(row.slice().reverse()), col);
        line(c, row.map(p => [p[0], p[1] + 2]), rgba(deep(near, 0.5), 0.3 * (1 - u)), 2 + 3 * (1 - u));
        line(c, row, rgba(hi, 0.1 + 0.3 * (1 - u)), 1 + 2.5 * (1 - u));
      }
      prev = row;
    }
    if (o.glitter !== false) {
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 170; i++) {
        const z = z0 + 700 + pow(noise(i + 60), 1.6) * 7500, x = P.pos[0] + 0.36 * (z - P.pos[2]) + (noise(i + 61) - 0.5) * (z - P.pos[2]) * 0.16;
        const p = P.proj([x, swell(x, z, t, k) + 4, z]);
        if (!p) continue;
        const l = (12 + 40 * noise(i + 62)) * P.f / p[2] * 2.4, on = max(0, sin(t * (3 + 4 * noise(i + 63)) + i));
        line(c, [[p[0] - l * 0.6, p[1]], [p[0] + l * 0.6, p[1]]], rgba('#fff4d8', 0.45 * on), 1 + 1.2 * P.f / p[2]);
      }
      c.restore();
    }
  }

  // ---- Under the sea: depth 0 (just under the surface) to 1 (the dark floor). ----
  function underwater(c, X, Y, t, dp, a = 1) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a;
    full(c, X, Y, fade(c, 0, -Y, 0, Y, tint('#4ec4c8', '#05222c', dp), tint('#0e5a6a', '#03121a', dp), tint('#05252e', abyss, dp)));
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 10; i++) {
      const x0 = (noise(i + 600) - 0.5) * X * 2.4 + sin(t * 0.3 + i) * 70, w0 = 26 + 60 * noise(i + 601), sl = (noise(i + 602) - 0.5) * 0.7;
      const ra = (0.1 + 0.12 * noise(i + 603)) * (1 - 0.8 * dp) * (0.6 + 0.4 * sin(t * 0.7 + i * 2));
      poly(c, [[x0 - w0, -Y * 1.2], [x0 + w0, -Y * 1.2], [x0 + w0 * 3 + sl * Y * 2, Y * 1.1], [x0 - w0 * 3 + sl * Y * 2, Y * 1.1]], fade(c, 0, -Y, 0, Y, rgba('#c8fff6', ra), rgba('#7fd8d8', ra * 0.35), rgba('#7fd8d8', 0)));
    }
    if (dp < 0.6) for (let i = 0; i < 26; i++) {
      const yy = -Y * 0.98 + i * 9, pts = [];
      for (let q = 0; q <= 16; q++) pts.push([-X * 1.2 + q * X * 0.15, yy + 6 * sin(q * 1.3 + t * 2 + i)]);
      line(c, pts, rgba('#d8fff8', 0.06 * (1 - dp / 0.6) * (1 - i / 26)), 2);
    }
    c.restore();
    snow(c, X, Y, t, 0.8 * a, dp);
  }
  function snow(c, X, Y, t, a, dp = 0.5) {
    if (a <= 0) return;
    for (let i = 0; i < 230; i++) {
      const l = noise(i + 620), x = (frac(noise(i + 621) + t * 0.008 * (l - 0.4)) - 0.5) * X * 2.4, y = (frac(noise(i + 622) + t * 0.012 * (0.3 + l)) - 0.5) * Y * 2.4;
      disc(c, x, y, 0.8 + 2.4 * l, rgba(tint('#dff8f0', '#8ab8b0', dp), a * (0.2 + 0.5 * l)));
    }
  }
  function bubbles(c, x, y, spread, t, n, a, seed, rate = 1) {
    if (a <= 0) return;
    for (let i = 0; i < n; i++) {
      const u = frac(noise(i + seed) + t * rate * (0.3 + 0.4 * noise(i + seed + 1))), r = 2 + 9 * noise(i + seed + 2);
      const px = x + (noise(i + seed + 3) - 0.5) * spread + 14 * sin(t * 3 + i), py = y - u * spread * 1.6;
      ring(c, px, py, r, rgba('#e8fffc', a * (1 - u) * 0.7), 1.4); disc(c, px - r * 0.3, py - r * 0.3, r * 0.3, rgba(white, a * (1 - u) * 0.8));
    }
  }
  function fish(c, x, y, s, ang, col) {
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
    c.beginPath(); c.ellipse(0, 0, 14, 5, 0, 0, tau); c.fillStyle = col; c.fill();
    poly(c, [[-11, 0], [-21, -6], [-21, 6]], col);
    c.restore();
  }

  // ---- The temple on the sea floor, in the 3D camera. A stepped base, a tower with a carved face over the gate,
  // two statues and fallen columns. ----
  const TEMPLE = [
    { x0: -1000, x1: 1000, y1: 150, z0: 2300, z1: 3600 }, { x0: -760, x1: 760, y0: 150, y1: 300, z0: 2450, z1: 3400 },
    { x0: -520, x1: 520, y0: 300, y1: 450, z0: 2600, z1: 3200 },
    { x0: -380, x1: -120, y1: 820, z0: 2180, z1: 2700 }, { x0: 120, x1: 380, y1: 820, z0: 2180, z1: 2700 }, { x0: -120, x1: 120, y0: 330, y1: 820, z0: 2180, z1: 2700 },
    { x0: -780, x1: -630, y1: 340, z0: 2000, z1: 2150 }, { x0: -800, x1: -610, y0: 340, y1: 470, z0: 1985, z1: 2165 },
    { x0: 630, x1: 780, y1: 340, z0: 2000, z1: 2150 }, { x0: 610, x1: 800, y0: 340, y1: 470, z0: 1985, z1: 2165 },
    { x0: -1500, x1: -1380, y1: 120, z0: 1500, z1: 2100 }, { x0: 1100, x1: 1600, y1: 110, z0: 1200, z1: 1320 },
    { x0: -1700, x1: -1580, y1: 620, z0: 2600, z1: 2720 }, { x0: 1500, x1: 1620, y1: 520, z0: 2900, z1: 3020 }
  ].map((s, i) => ({ ...s, y0: s.y0 || 0, seed: i * 31, plain: true, cx: (s.x0 + s.x1) / 2, cy: ((s.y0 || 0) + s.y1) / 2, cz: (s.z0 + s.z1) / 2 }));
  const FZ = 2178;     // the tower's carved front
  const fogPal = d => { const f = clamp((d - 500) / 3400, 0, 0.88); return stoneSea.map(col => tint(col, water, f)); };
  function temple(items, c, P, t, o) {
    const eyes = o.eyes ?? 0;
    items.push({ d: 1e5 - 1, draw: () => face(c, P, [[-6000, 0, -400], [6000, 0, -400], [6000, 0, 7000], [-6000, 0, 7000]], q => vfade(c, q, '#02080c', '#0a2a30', '#1a4a48')) });
    for (let i = 0; i < 40; i++) {
      const z = 300 + i * 160;
      items.push({ d: depthKey(P, [0, 0, z]) + 300, draw: () => seg(c, P, [-3000, 1, z + 30 * sin(i)], [3000, 1, z - 30 * sin(i)], rgba('#5a9a90', 0.1), 2) });
    }
    for (const s of TEMPLE) {
      const d = depthKey(P, [s.cx, s.cy, s.cz]);
      items.push({ d, draw: () => solid(c, P, s, { pal: fogPal(d), lit: 0 }, d) });
    }
    const fd = depthKey(P, [0, 560, FZ]), fp = fogPal(fd), at = (pts, fill, edge, w) => face(c, P, pts.map(([x, y]) => [x, y, FZ - 2]), fill, edge, w);
    items.push({
      d: fd - 50, draw: () => {
        face(c, P, [[-120, 0, FZ + 40], [120, 0, FZ + 40], [120, 330, FZ + 40], [-120, 330, FZ + 40]], q => vfade(c, q, '#000000', '#02070a', tint('#0a1a1c', ember, o.gateGlow ?? 0)));
        at([[-300, 720], [300, 720], [262, 652], [-262, 652]], light(fp[1], 0.12), rgba(fp[2], 0.5), 2);
        for (const d2 of [-1, 1]) {
          at([[d2 * 70, 620], [d2 * 120, 650], [d2 * 230, 620], [d2 * 220, 570], [d2 * 150, 556], [d2 * 80, 580]], deep(fp[1], 0.45));
          const eyeCol = eyes > 0 ? tint(deep(fp[0], 0.2), gordom, eyes) : deep(fp[0], 0.3);
          const q = at([[d2 * 100, 604], [d2 * 150, 622], [d2 * 200, 604], [d2 * 150, 586]], eyeCol);
          if (q && eyes > 0) { const m = q.reduce((p, r) => [p[0] + r[0] / q.length, p[1] + r[1] / q.length], [0, 0]); glow(c, ...m, P.f * 260 / fd, gordom, eyes); }
          at([[d2 * 260, 760], [d2 * 360, 760], [d2 * 360, 340], [d2 * 260, 340]], light(fp[1], 0.06), rgba(fp[0], 0.6), 2);
          for (let k = 0; k < 5; k++) at([[d2 * 280, 700 - k * 76], [d2 * 340, 700 - k * 76], [d2 * 340, 660 - k * 76], [d2 * 280, 660 - k * 76]], deep(fp[1], 0.3));
        }
        at([[-42, 556], [42, 556], [66, 452], [-66, 452]], light(fp[1], 0.1), rgba(fp[0], 0.5), 2);
        at([[-156, 420], [156, 420], [124, 372], [-124, 372]], deep(fp[0], 0.2));
        for (let k = -2; k <= 2; k++) face(c, P, [[k * 150 - 50, 820, FZ + 40], [k * 150 + 50, 820, FZ + 40], [k * 150, 930 - 30 * abs(k), FZ + 40]], q => vfade(c, q, fp[0], fp[1], fp[2]));
      }
    });
  }

  // ---- Act 1: The Call and the Dive. Dawn on the swell, the survey ship, the mission on the phone, the needle's bearing
  // and the first Hazard reading, the five titles, the change on deck, the plunge, the fish, and the temple face waking
  // as the soldiers sink in behind; the leader holds the gate and sends two in. ----
  async function charge({ rotor }) {
    const { X, Y, k, place, vector, shoot } = theatre(), rect = rotor.getBoundingClientRect();
    const start = [(rect.left + rect.width / 2) / k - X, (rect.top + rect.height * 106 / 545) / k - Y];
    const key = vector(root.SentaiKeys.renderKey('boukenger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, kz = wide ? 0.42 : 0.5, kHome = [wide ? -X * 0.12 : -X * 0.2, -Y * 0.72], fs = wide ? 1 : 1.15;
    const target = [-260, 0, 3000];
    const lineX = j => (j - 2) * (wide ? 170 : 180), lineY = wide ? Y * 0.92 : Y * 0.84, ls = (wide ? 1.0 : 1.05) * fs;
    const markT = j => 25.9 + order[j] * 0.35;
    const cardT = j => 13.6 + [2, 1, 0, 3, 4].indexOf(j) * 1.72;
    const school = Array.from({ length: 150 }, (_, i) => [noise(i + 700), noise(i + 701), noise(i + 702)]);
    const sinkers = Array.from({ length: 8 }, (_, i) => [noise(i + 720), noise(i + 721), noise(i + 722)]);

    await shoot(49000, (b, c, t) => {
      const enter = rise(t, 0, 2.6), kzNow = lerp(rect.width / 240 / k, kz, enter);
      const kp = mix(start, kHome, enter), hub = hubOf(...kp, kzNow);
      const shake = gate(t, 29.5, 29.6, 29.9, 30.8) * 9 + gate(t, 40.4, 40.5, 40.9, 41.8) * 5;
      for (const ctx of [b, c]) ctx.translate(sin(t * 53) * shake, cos(t * 47) * shake);

      // The sea at dawn: the camera drifts toward the ship, then pitches down and plunges at 29.6 s.
      const seaA = 1 - rise(t, 29.5, 29.7);
      if (seaA > 0) {
        const dive = rise(t, 27.8, 29.6), cz = t * 40 + 160 * ramp(t, 27.8, 29.6);
        const P = camera([0, lerp(70, 8, dive), cz], 0.1 * (1 - dive), lerp(-0.07, -1.25, pow(dive, 1.4)), 0, { f: 700 });
        b.save(); b.rotate(0.02 * sin(t * 0.6) * (1 - dive));
        dawnSky(b, X, Y, P, t);
        seaSurface(b, P, t);
        const shp = P.proj([520, 0, 2100 + t * 10]);
        for (let i = 0; i < 4; i++) {
          const u = frac(t * 0.18 + i * 0.25), r = 60 + u * 1600;
          if (t > 2) ringOn(b, P, 520, 2100 + t * 10, r, rgba(teal, 0.5 * (1 - u) * rise(t, 2, 3)), 2 + 3 * (1 - u), 3, 60);
        }
        if (shp) ship(b, shp[0], shp[1] + 6, P.f / shp[2] * 1.2, t, 1 - dive);
        // The needle's bearing: a line from the key's hub to the patch of sea where the relic lies.
        const brg = gate(t, 9.6, 10.4, 13.2, 14);
        const tp3 = P.proj([target[0], 0, target[2]]), tp = tp3 && [tp3[0], tp3[1]];
        if (brg > 0 && tp) {
          c.save(); c.globalAlpha *= brg;
          line(c, [hub, tp], rgba(teal, 0.8), 3); line(c, [hub, tp], rgba(white, 0.5), 1);
          for (let q = 0; q < 8; q++) { const u = frac(t * 0.8 + q / 8); disc(c, ...mix(hub, tp, u), 4, rgba(white, 0.9 * sin(u * PI))); }
          b.save(); b.globalAlpha *= brg;
          for (let q = 0; q < 3; q++) { const u = frac(t * 0.6 + q / 3); ringOn(b, P, target[0], target[2], 40 + 500 * u, rgba(teal, 0.8 * (1 - u)), 3, 4, 50); }
          glow(b, ...tp, 160, gordom, 0.4 + 0.3 * sin(t * 5)); glow(b, ...tp, 90, teal, 0.7);
          b.restore(); c.restore();
        }
        b.restore();
        // The deck for the change: a steel deck in the front of the frame.
        const deckA = gate(t, 22.2, 23, 27.6, 28.4);
        if (deckA > 0) {
          c.save(); c.globalAlpha *= deckA;
          const dy0 = lineY - (wide ? 150 : 170), vp = [0, dy0 - 500];
          poly(c, [[-X * 1.6, dy0], [X * 1.6, dy0], [X * 1.6, Y * 1.6], [-X * 1.6, Y * 1.6]], fade(c, 0, dy0, 0, Y, '#3a4650', '#1c242a', '#0a0e12'));
          for (let i = -12; i <= 12; i++) line(c, [mix(vp, [i * 140, Y * 1.4], (dy0 - vp[1]) / (Y * 1.4 - vp[1])), [i * 140, Y * 1.4]], rgba(white, 0.07), 2);
          line(c, [[-X * 1.6, dy0], [X * 1.6, dy0]], rgba('#ffd0a0', 0.6), 3);
          for (let i = -10; i <= 10; i++) line(c, [[i * 120, dy0], [i * 120, dy0 - 70]], rgba('#c8ccd0', 0.6), 4);
          line(c, [[-X * 1.6, dy0 - 70], [X * 1.6, dy0 - 70]], rgba('#e0e4e8', 0.8), 5);
          c.restore();
          for (let j = 0; j < 5; j++) {
            const inU = rise(t, 22.4 + order[j] * 0.25, 23.6 + order[j] * 0.25), p = [lineX(j), lineY + (1 - inU) * 160];
            const raise = rise(t, 23.4, 24), su = phase(t, 24.2 + order[j] * 0.28, 25.4 + order[j] * 0.28);
            const head = suitUp(c, ...p, ls, team[j], su, { a: deckA * inU, raise, phone: true, face: j < 2 ? 1 : j > 2 ? -1 : 1 });
            const lt = markT(j), lu = phase(t, lt - 1.2, lt), to = markAt(...kp, kzNow, j), ctl = [(head[0] + to[0]) / 2, min(head[1], to[1]) - 260];
            if (lu > 0 && lu < 1) {
              ribbon(c, Array.from({ length: 10 }, (_, q) => curve(head, ctl, to, ease(max(0, lu - (9 - q) * 0.03)))), 9, team[j], 1);
              const pp = curve(head, ctl, to, ease(lu)); glow(c, ...pp, 46, team[j], 0.9); disc(c, ...pp, 9 * (1 - 0.5 * lu), white);
            }
          }
          const callA = gate(t, 25.0, 25.4, 27.2, 27.8);
          if (callA > 0) { c.save(); c.globalAlpha *= callA; const zz = lerp(1.4, 1, rise(t, 25, 25.4)); c.translate(0, wide ? -Y * 0.1 : -Y * 0.2); c.scale(zz, zz); label(c, 0, 0, 'BOUKENGER', wide ? 76 : 84, white); label(c, 0, wide ? 46 : 52, 'ADVENTURE STARTS HERE', wide ? 22 : 24, gold, 700); c.restore(); }
        }
      }
      for (let j = 0; j < 5; j++) {
        const lit = rise(t, markT(j), markT(j) + 0.3);
        if (lit > 0) glow(c, ...markAt(...kp, kzNow, j), 18 + 50 * gate(t, markT(j), markT(j) + 0.1, markT(j) + 0.3, markT(j) + 1), team[j], lit * (1 - rise(t, 47.4, 48.6)));
      }

      // The mission on the phone, close up.
      const phA = gate(t, 4.6, 5.2, 10.2, 10.9);
      if (phA > 0) {
        const pp = wide ? [-X * 0.55, Y * 0.42] : [-X * 0.3, Y * 0.5], ps = (wide ? 2.2 : 2.6) * (0.9 + 0.1 * rise(t, 4.6, 5.4));
        glow(c, ...pp, 300 * ps / 2, teal, 0.25 * phA);
        phone(c, ...pp, ps, rise(t, 5.4, 5.9), t, phA, { ringing: 1 - rise(t, 5.4, 5.6), wave: gate(t, 6, 6.3, 9.4, 9.8), text: t > 8.2 ? 'PRECIOUS SIGNAL' : 'NEW MISSION', textA: rise(t, 6.4, 6.8) });
        const wv = gate(t, 6, 6.3, 9.4, 9.8);
        if (wv > 0) for (let q = 0; q < 3; q++) { const u = frac(t * 0.9 + q / 3); ring(c, pp[0], pp[1] - 60 * ps, 40 + u * 220, rgba(teal, wv * 0.5 * (1 - u)), 2); }
      }

      // The five titles, one card each.
      const cardA = gate(t, 13.3, 13.6, 22.2, 22.6);
      if (cardA > 0) {
        full(c, X, Y, rgba('#05080c', 0.45 * cardA));
        [2, 1, 0, 3, 4].forEach(j => {
          const t0 = cardT(j), u = gate(t, t0, t0 + 0.35, t0 + 1.65, t0 + 2.05);
          if (u <= 0) return;
          const dir = j % 2 ? -1 : 1, off = (1 - rise(t, t0, t0 + 0.35)) * X * 2.2 * dir - rise(t, t0 + 1.65, t0 + 2.05) * X * 2.2 * dir;
          const cw = wide ? X * 0.95 : X * 1.6, ch = wide ? Y * 1.25 : Y * 0.9, sk = ch * 0.22;
          c.save(); c.translate(off, wide ? Y * 0.05 : Y * 0.12);
          const shape = [[-cw / 2 + sk, -ch / 2], [cw / 2 + sk, -ch / 2], [cw / 2 - sk, ch / 2], [-cw / 2 - sk, ch / 2]];
          poly(c, shape, fade(c, -cw / 2, -ch / 2, cw / 2, ch / 2, light(team[j], j === 1 ? 0.25 : 0.1), deep(team[j], 0.45), deep(team[j], 0.85)), rgba(white, 0.85), 4);
          c.save(); c.beginPath(); for (const p of shape) c.lineTo(...p); c.closePath(); c.clip();
          const tl = t - t0;
          if (j === 2) for (let i = 0; i < 60; i++) { const v = frac(noise(i + 800) + tl * 0.5); disc(c, (noise(i + 801) - 0.5) * cw, ch / 2 - v * ch, 3 + 4 * noise(i + 802), rgba(ember, 1 - v)); }
          if (j === 1) streaks(c, cw / 2, ch / 2, tl, -3000, 1, 40, 810, white);
          if (j === 0) for (let i = 0; i < 6; i++) cloud(c, -cw / 2 + frac(noise(i + 820) - tl * 0.2) * cw * 1.4, ch * (0.2 + 0.25 * noise(i + 821)), 0.8, '#ffffff', '#9ab8e0', white, 0.4);
          if (j === 3) { poly(c, [[-cw * 0.15, ch * 0.5], [cw * 0.35, ch * 0.5], [cw * 0.3, ch * 0.2], [-cw * 0.1, ch * 0.25]], fade(c, 0, ch * 0.2, 0, ch * 0.5, '#8a7a62', '#5a4a3a', '#2a2018')); }
          if (j === 4) { bubbles(c, cw * 0.1, ch * 0.5, cw * 0.6, tl, 50, 0.9, 830, 0.6); }
          const fx = -cw * 0.12, fy = ch * 0.42, fsz = (wide ? 1.7 : 1.5);
          if (j === 3) {
            const lf = rise(tl, 0.3, 1.0);
            ranger(c, fx, fy, fsz, team[j], { kind: 'gear', lift: lf, crouch: 0.3 * (1 - lf) });
            const by = fy - (230 + 70 * lf) * fsz;
            poly(c, [[fx - 90, by - 70], [fx + 90, by - 70], [fx + 90, by + 40], [fx - 90, by + 40]], fade(c, 0, by - 70, 0, by + 40, '#a07a4a', '#6a4a2a', '#2a1a0e'), rgba('#2a1a0e', 0.9), 3);
            line(c, [[fx - 90, by - 15], [fx + 90, by - 15]], rgba(copper, 0.9), 6);
          } else ranger(c, fx, fy, fsz, team[j], { kind: 'gear', step: j === 1 ? tl * 12 : 0, lean: j === 1 ? 0.18 : j === 4 ? -0.1 : 0, raise: j === 2 ? rise(tl, 0.4, 0.9) : 0 });
          c.restore();
          label(c, cw * 0.2, -ch * 0.1, titles[j], wide ? 64 : 70, white);
          label(c, cw * 0.2, -ch * 0.1 + (wide ? 40 : 44), 'ADVENTURER', wide ? 22 : 24, rgba(white, 0.75), 700);
          c.restore();
        });
      }

      const splash = gate(t, 29.3, 29.6, 29.8, 30.6);
      if (splash > 0) { full(c, X, Y, rgba('#eafcff', splash * 0.9)); bubbles(c, 0, Y * 1.1, X * 2.4, t, 80, splash, 770, 2.2); }
      // Under the sea: the plunge, the rays and the fish, five lamps going down.
      const undA = rise(t, 29.5, 29.7) * (1 - rise(t, 35.0, 36.4));
      if (undA > 0) {
        const dp = rise(t, 29.6, 36);
        underwater(b, X, Y, t, dp, undA);
        bubbles(b, 0, Y * 0.9, X * 1.8, t, 70, undA * (1 - rise(t, 30, 32)), 740, 1.6);
        const sc0 = rise(t, 30.2, 34.4), cen = [lerp(-X * 1.4, X * 1.4, sc0), -Y * 0.1 + 80 * sin(t * 0.8)], scat = rise(t, 31.9, 32.8);
        for (const [u0, v0, w0] of school) {
          const an = u0 * tau + t * 0.6, rr = (60 + 260 * v0) * (1 + 2.6 * scat * w0);
          const p = [cen[0] + cos(an) * rr * 1.4 + scat * (u0 - 0.5) * 600, cen[1] + sin(an) * rr * 0.45 - scat * (v0 - 0.3) * 500];
          fish(b, ...p, 0.8 + 0.8 * w0, scat > 0.2 ? atan2(p[1] - cen[1], p[0] - cen[0]) : 0.08 * sin(t * 3 + u0 * 9), rgba(tint('#c8f4f0', '#5aa0a8', v0), undA * (0.5 + 0.4 * w0)));
        }
        for (let j = 0; j < 5; j++) {
          const p = [lineX(j) * 1.1 + 30 * sin(t + j), lerp(-Y * 0.3, Y * 0.5, rise(t, 29.6, 35.6)) + order[j] * 60], s = 0.55 * fs;
          const head = ranger(c, ...p, s, team[j], { kind: 'suit', a: undA, lean: 2.6, step: t * 5 + j, lamp: true });
          c.save(); c.globalAlpha *= undA; c.globalCompositeOperation = 'lighter';
          poly(c, [head, [head[0] - 120, head[1] + 380], [head[0] + 120, head[1] + 380]], fade(c, ...head, head[0], head[1] + 380, rgba('#eafcff', 0.3), rgba('#bff0f0', 0.06), rgba('#bff0f0', 0)));
          c.restore();
          bubbles(c, head[0], head[1], 60, t, 6, undA * 0.8, 750 + j * 10, 0.9);
        }
      }

      // The temple face out of the dark: lamps sweep it, its eyes wake, the soldiers sink in behind, the test.
      const tmA = rise(t, 35.0, 36.4);
      if (tmA > 0) {
        const u = rise(t, 34.6, 45.6), P = aim(mix3([0, 1500, -300], [0, 250, 1250], u), [0, lerp(260, 430, u), FZ], 0, { f: wide ? 720 : 760 });
        b.save(); b.globalAlpha *= tmA;
        full(b, X, Y, fade(b, 0, -Y, 0, Y, '#06262e', '#031418', abyss));
        const items = [], eyes = gate(t, 40.4, 40.6, 47, 48) * (t < 42.2 ? (floor(t * 9) % 3 ? 1 : 0.25) : 1);
        temple(items, b, P, t, { eyes, gateGlow: rise(t, 44, 46.5) });
        paint(items);
        snow(b, X, Y, t, 0.7, 0.8);
        // The team's positions in front; the lamps start at their heads.
        const gp = P.proj([0, 120, FZ + 30]), heads = [];
        for (let j = 0; j < 5; j++) {
          const sent = j === 1 || j === 3, go = sent ? rise(t, 44.2, 46.4) : 0;
          const base = [lineX(j) * 0.95, lerp(Y * 0.6, Y * 0.72, rise(t, 35, 40)) - order[j] * 30 + 14 * sin(t * 1.4 + j)];
          heads.push({ j, sent, go, p: gp ? mix(base, gp, go) : base, hold: j === 2 ? rise(t, 43.2, 44) : 0 });
        }
        // Lamps on the carvings: five pools of light sweeping the face.
        const lampA = rise(t, 36, 37) * (1 - rise(t, 43.6, 44.6));
        b.globalCompositeOperation = 'lighter';
        for (let j = 0; j < 5; j++) {
          const tw = [lerp(-340, 340, 0.5 + 0.5 * sin(t * 0.7 + j * 1.3)), lerp(380, 760, 0.5 + 0.5 * sin(t * 0.5 + j * 2.1)), FZ - 4], q = P.proj(tw);
          if (!q || lampA <= 0) continue;
          glow(b, q[0], q[1], P.f * 260 / q[2], '#e8fff4', 0.5 * lampA);
          const hp = heads[j].p, from = [hp[0] + 20, hp[1] - 150 * 0.6 * fs];
          poly(b, [from, [q[0] - 40, q[1]], [q[0] + 40, q[1]]], fade(b, ...from, q[0], q[1], rgba('#eafcff', 0.25 * lampA), rgba('#bff0f0', 0.08 * lampA), rgba('#bff0f0', 0)));
        }
        b.globalCompositeOperation = 'source-over';
        // The soldiers sink in behind the team, red eyes first.
        for (const [u0, v0, w0] of sinkers) {
          const su = rise(t, 41 + u0 * 1.6, 45 + u0 * 1.6), p = [(u0 - 0.5) * X * 1.8, lerp(-Y * 1.3, -Y * 0.25 + v0 * Y * 0.3, su)];
          if (su > 0) soldier(b, ...p, 0.34 + 0.2 * w0, t, { a: su * 0.9, face: u0 > 0.5 ? -1 : 1, lean: 0.3 * sin(t + u0 * 9), step: 0 });
        }
        b.restore();
        // The team in front, the leader at the gate, two sent in.
        for (const { j, sent, go, p, hold } of heads) {
          const s = 0.6 * fs * (1 - 0.85 * go);
          const head = ranger(c, ...p, s, team[j], { kind: 'suit', a: tmA * (1 - rise(t, 46, 46.6) * (sent ? 1 : 0)), lean: lerp(0.75, 0, hold), step: t * 5 + j, lamp: true, raise: hold, face: j > 2 ? -1 : 1 });
          if (sent && go > 0 && go < 1) glow(c, ...head, 60, team[j], 0.6);
          bubbles(c, head[0], head[1], 50, t, 5, tmA * 0.7 * (1 - go), 760 + j * 10, 0.9);
        }
        const tst = gate(t, 43.4, 43.8, 45.8, 46.4);
        if (tst > 0) { c.save(); c.globalAlpha *= tst; label(c, 0, wide ? Y * 0.3 : Y * 0.28, 'THE TEST', wide ? 40 : 46, gold, 800); c.restore(); }
        if (gp) { const wg = rise(t, 46.2, 48.6); if (wg > 0) { glow(c, gp[0], gp[1], 200 + hypot(X, Y) * 2 * wg, '#ffcf8a', wg); full(c, X, Y, rgba('#ffe0b0', rise(t, 47.4, 48.8))); } }
      }

      // The Hazard Level beside the key from the first reading on.
      const roA = rise(t, 9.8, 10.4) * (1 - rise(t, 47, 48.4));
      readout(c, kp[0] + 72 * kzNow / 0.42, kp[1] - 20, wide ? 0.9 : 1, levelAt(1, t), false, t, roA);
      glow(c, ...hub, 90 * kzNow / 0.42, teal, gate(t, 9.4, 10, 13, 14) * 0.8);
      place(key, kp[0], kp[1], kzNow, 0, 1 - rise(t, 47.4, 48.6));
    }).finished;
    if (rotor.isConnected && !reduced()) {
      const veil = pageLayer();
      svgEl('rect', { width: '100%', height: '100%', fill: '#ffe0b0' }, veil);
      veil.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 900 }).finished.then(() => veil.remove(), () => veil.remove());
    }
  }

  // ---- The temple's halls in the 3D camera: a corridor along +z, drawn a segment at a time, far to near. ----
  // o: z0, z1, w (half width), h, seg, slope (the floor drops by slope per unit z), tone (three stone colours),
  // torches (bool), lit(z) (0 to 1, torch ignition), slits (window slits in the right wall showing the rival run),
  // pulse (0 to 1, red heartbeat in the glyphs), floor(i, za, zb) (false for no floor, or { drop, glow }),
  // low (how far the walls reach down when the floor is gone), reach (how far torchlight carries).
  function hall(items, c, P, o, s) {
    const n = ceil((o.z1 - o.z0) / o.seg), yOf = z => -(o.slope || 0) * z, tone = o.tone || sand, reach = o.reach || 1500;
    for (let i = 0; i < n; i++) {
      const za = o.z0 + i * o.seg, zb = za + o.seg, zm = (za + zb) / 2, vm = P.view([0, yOf(zm) + o.h / 2, zm]);
      if (vm[2] < -o.seg * 1.5 || vm[2] > 6200) continue;
      const d = max(1, hypot(...vm));
      items.push({ d, draw: () => hallSeg(c, P, o, i, za, zb, d, s, yOf, tone, reach) });
      if (o.torches !== false && i % 4 === 2) {
        const side = (i / 4 | 0) % 2 ? 1 : -1, tp = [side * (o.w - 14), yOf(zm) + o.h * 0.58, zm], lit = o.lit ? o.lit(zm) : 1;
        items.push({ d: d - 1, draw: () => torch(c, P, tp, s, lit, i) });
      }
    }
  }
  function torch(c, P, p, s, lit, seed) {
    const q = P.proj(p);
    if (!q) return;
    const z = P.f / q[2];
    line(c, [[q[0], q[1]], [q[0], q[1] + 60 * z]], '#2a1c10', 12 * z);
    poly(c, [[q[0] - 16 * z, q[1]], [q[0] + 16 * z, q[1]], [q[0] + 10 * z, q[1] + 14 * z], [q[0] - 10 * z, q[1] + 14 * z]], fade(c, q[0] - 16 * z, 0, q[0] + 16 * z, 0, '#9a6a3a', '#5a3a1a', '#1a0e06'));
    if (lit <= 0) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    glow(c, q[0], q[1] - 20 * z, min(260 * z, 1200), ember, 0.55 * lit);
    for (let k = 0; k < 4; k++) {
      const fl = 0.7 + 0.3 * sin(s * 13 + seed + k * 2), hh = (50 + 24 * k * 0.3) * z * fl * lit;
      poly(c, [[q[0] - (14 - k * 3) * z, q[1]], [q[0] + (14 - k * 3) * z, q[1]], [q[0] + 4 * sin(s * 9 + k) * z, q[1] - hh]], rgba(k > 1 ? '#fff0c0' : ember, 0.5 * lit));
    }
    for (let k = 0; k < 5; k++) { const u = frac(s * 1.4 + noise(seed * 7 + k)); disc(c, q[0] + (noise(seed + k) - 0.5) * 30 * z, q[1] - (40 + 120 * u) * z, 2.5 * z, rgba(ember, lit * (1 - u))); }
    c.restore();
  }
  function hallSeg(c, P, o, i, za, zb, d, s, yOf, tone, reach) {
    const w = o.w, h = o.h, ya = yOf(za), yb = yOf(zb), kk = 1 / (1 + pow(d / reach, 2)), pulse = o.pulse || 0;
    const lit = o.lit ? o.lit((za + zb) / 2) : 1, warm = kk * (0.45 + 0.55 * lit);
    const sh = (col, k2) => tint(black0, col, clamp(warm * k2, 0, 1));
    const far = d > 2600, wall = far ? sh(tone[1], 0.9) : q => vfade(c, q, sh(tone[0], 1), sh(tone[1], 1), sh(tone[2], 0.85));
    const fl = o.floor ? o.floor(i, za, zb) : {};
    const low = o.low || 0;
    // Floor tiles (three across), each able to drop or light up.
    if (fl !== false) for (let q = 0; q < 3; q++) {
      const x0 = -w + q * w * 2 / 3, x1 = x0 + w * 2 / 3, dr = fl.drop ? fl.drop[q] || 0 : 0, gl = fl.glow ? fl.glow[q] || 0 : 0;
      if (dr > 900) continue;
      face(c, P, [[x0 + 3, ya - dr, za + 3], [x1 - 3, ya - dr, za + 3], [x1 - 3, yb - dr, zb - 3], [x0 + 3, yb - dr, zb - 3]], far && !gl ? sh(tone[1], 0.85) : q2 => vfade(c, q2, sh(tone[0], 0.9), sh(tone[1], 0.9), tint(sh(tone[2], 0.8), teal, gl)), rgba(black0, 0.5), 1.5);
      if (gl > 0) { const m = P.proj([(x0 + x1) / 2, ya - dr + 2, (za + zb) / 2]); if (m) glow(c, m[0], m[1], P.f * 140 / m[2], teal, gl * 0.8); }
    }
    for (const sd of [-1, 1]) {
      const x = sd * w;
      if (sd > 0 && o.slits && i % 3 === 1) {
        face(c, P, [[x, ya - low, za], [x, yb - low, zb], [x, yb + 110, zb], [x, ya + 110, za]], wall);
        face(c, P, [[x, ya + 250, za], [x, yb + 250, zb], [x, yb + h, zb], [x, ya + h, za]], wall);
        const q = face(c, P, [[x, ya + 110, za + 10], [x, yb + 110, zb - 10], [x, yb + 250, zb - 10], [x, ya + 250, za + 10]], q2 => vfade(c, q2, '#1a0604', '#5a1a0c', '#2a0a06'));
        if (q) rivals(c, q, s, i, kk);
      } else face(c, P, [[x, ya - low, za], [x, yb - low, zb], [x, yb + h, zb], [x, ya + h, za]], wall);
      if (d > 260) {
        const xs = x * 0.996;
        seg(c, P, [xs, ya + h * 0.74, za], [xs, yb + h * 0.74, zb], rgba(sh(tone[2], 1.15), 0.75), 3);
        seg(c, P, [xs, ya + h * 0.8, za], [xs, yb + h * 0.8, zb], rgba(sh(tone[0], 1), 0.8), 2);
        if (d < 3000) for (let r = 0; r < 3; r++) {
          const cy = h * (0.12 + r * 0.2);
          seg(c, P, [xs, ya + cy, za], [xs, yb + cy, zb], rgba(sh(tone[0], 0.9), 0.55), 1.5);
          const jz = za + o.seg * (r % 2 ? 0.3 : 0.75), jy = yOf(jz);
          seg(c, P, [xs, jy + cy, jz], [xs, jy + cy + h * 0.2, jz], rgba(sh(tone[0], 0.9), 0.5), 1.5);
        }
      }
      if (i % 2 === 0 && d < 3600 && !(sd > 0 && o.slits && i % 3 === 1)) {
        const gy = ya + h * 0.42, gz = (za + zb) / 2, gw = o.seg * 0.32, xg = x * 0.994;
        face(c, P, [[xg, gy - 46, gz - gw], [xg, gy - 46, gz + gw], [xg, gy + 46, gz + gw], [xg, gy + 46, gz - gw]], q2 => vfade(c, q2, sh(tone[0], 1.3), sh(tone[1], 0.7), sh(tone[0], 1.1)), rgba(sh(tone[2], 1.1), 0.6), 2);
        const eye = Array.from({ length: 10 }, (_, e) => { const an = e * tau / 10; return [xg, gy + 22 * sin(an) * (abs(cos(an)) < 0.4 ? 1.2 : 0.8), gz + gw * 0.8 * cos(an)]; });
        const ink = pulse > 0 ? tint(sh(tone[2], 1), gordom, pulse) : sh(tone[2], 1);
        const gq = face(c, P, eye, ink, rgba(sh(tone[0], 0.8), 0.6), 1.5);
        face(c, P, [[xg, gy - 9, gz - 9], [xg, gy - 9, gz + 9], [xg, gy + 9, gz + 9], [xg, gy + 9, gz - 9]], pulse > 0.2 ? tint(sh(tone[0], 1), '#ffd0a0', pulse) : sh(tone[0], 1));
        for (const dz of [-1, 1]) seg(c, P, [xg, gy - 34, gz + dz * gw * 0.95], [xg, gy + 34, gz + dz * gw * 0.95], rgba(sh(tone[2], 0.9), 0.5), 2);
        if (gq && pulse > 0.2) { const m = P.proj([xg, gy, gz]); if (m) glow(c, m[0], m[1], P.f * 120 / m[2], gordom, pulse * 0.8); }
      }
    }
    face(c, P, [[-w, ya + h, za], [w, ya + h, za], [w, yb + h, zb], [-w, yb + h, zb]], far ? sh(tone[0], 0.8) : q => vfade(c, q, sh(tone[0], 0.6), sh(tone[0], 0.9), sh(tone[1], 0.6)));
    seg(c, P, [-w, ya + h, za], [w, ya + h, za], rgba(black0, 0.4), 2);
  }
  // The rival run, seen through a slit in the right wall: the priest's soldiers racing down a red-lit parallel hall.
  function rivals(c, q, s, i, kk) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const p of q) { x0 = min(x0, p[0]); x1 = max(x1, p[0]); y0 = min(y0, p[1]); y1 = max(y1, p[1]); }
    if (y1 - y0 < 8) return;
    c.save(); c.beginPath(); for (const p of q) c.lineTo(...p); c.closePath(); c.clip();
    glow(c, (x0 + x1) / 2, y0, (y1 - y0) * 1.6, ember, 0.4 * kk + 0.1);
    for (let k = 0; k < 2; k++) {
      const u = frac(s * 0.35 + noise(i * 3 + k) + k * 0.5), sc = (y1 - y0) / 260;
      soldier(c, lerp(x0 - 40, x1 + 40, u), y1 + 6, sc, s, { a: 0.9, step: s * 12 + k, lean: 0.25, face: -1 });
    }
    c.restore();
  }

  // ---- Act 2: The Trap Run. Written on a 44 s score and played in the flight's time. The crown fins race through the
  // temple's halls with five lights as escort: torches catching ahead, a stone ball, pressure plates and spikes, a
  // floor that drops into a flooded shaft, swinging blades, the ambush in the pillar hall, the fork where the needle
  // picks the way, the stairs with the sea behind them, and the last hall pulsing with the heart's beat. ----
  function trail({ pieces, duration }) {
    const sc = theatre(), { X, Y, place, shoot } = sc, fins = finsPiece(sc);
    for (const p of pieces) p.style.visibility = 'hidden';
    const wide = X > 700, bs = max(0.85, min(1.2, min(X, Y) / 480)), f = wide ? 720 : 780;
    const fz = (wide ? 1.9 : 2.1) * bs;
    const cuts = [0, 5.5, 10.5, 15, 19.5, 24, 29.5, 33.5, 38.5, 44];
    const foes = Array.from({ length: 9 }, (_, i) => ({ z: 900 + i * 460, side: i % 2 ? 1 : -1, t0: 0.5 + i * 0.52, j: i % 5 }));
    const spray = Array.from({ length: 90 }, (_, i) => [noise(i + 1000), noise(i + 1001), noise(i + 1002)]);
    const dust = Array.from({ length: 120 }, (_, i) => [noise(i + 1010), noise(i + 1011), noise(i + 1012)]);
    const heartbeat = s => { let v = 0; for (const b0 of [38.9, 39.8, 40.6, 41.3, 41.9, 42.4, 42.8, 43.2]) v = max(v, gate(s, b0, b0 + 0.06, b0 + 0.12, b0 + 0.5)); return v; };
    const slashes = [];

    let warned = false; const diag = { max: 0, at: '-', err: '' };
    const job = shoot(duration, (b, c, ts) => {
      const t0 = performance.now();
      try { draw(b, c, ts); } catch (e) { if (!warned) { warned = true; diag.err = (ts * 1.1).toFixed(2) + ' ' + e.name + ': ' + e.message; } }
      const ms = performance.now() - t0; if (ms > diag.max) { diag.max = ms; diag.at = (ts * 1.1).toFixed(1); }
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000000b0'; c.fillRect(0, innerHeight - 46, innerWidth, 46); c.fillStyle = '#ffff00'; c.font = '15px monospace'; c.textAlign = 'left';
      c.fillText('diag  scene ' + (ts * 1.1).toFixed(1) + 's  this frame ' + ms.toFixed(0) + ' ms  slowest ' + diag.max.toFixed(0) + ' ms at ' + diag.at + 's  ' + (diag.err || 'no errors'), 10, innerHeight - 18); c.restore();
    }, () => { for (const p of pieces) p.style.visibility = ''; });
    function draw(b, c, ts) {
      const s = ts * 44000 / duration;
      let k = 0;
      while (k < cuts.length - 2 && s >= cuts[k + 1]) k++;
      const u = s - cuts[k], len = cuts[k + 1] - cuts[k];
      let pos = [0, 150, 0], yaw = 0, pitch = 0, roll = 0, fp = [0, Y * 0.1], fRoll = 0, fScale = fz, escort = 1, finsDepth = 500;
      const items = [], near = [];
      let afterPaint = null;
      const beat = heartbeat(s);

      if (k === 0) {            // the entry hall: torches catch ahead of the fins, the rivals run beyond the slits
        const z = 200 + 680 * u + 300 * ramp(u, 0, 2);
        pos = [30 * sin(u * 0.7), 150, z]; yaw = 0.03 * sin(u * 0.5); pitch = -0.03; roll = 0.05 * sin(u * 0.8);
        fp = [X * 0.08 * sin(u * 1.3), wide ? Y * 0.12 : Y * 0.06];
        const P = camera(pos, yaw, pitch, 0, { f });
        hall(items, b, P, { z0: 0, z1: 9000, w: 220, h: 340, seg: 160, slits: true, lit: zz => rise(z + 2600 - zz, 0, 500) }, s);
        afterPaint = { P };
      } else if (k === 1) {     // the stone ball: the camera flies backwards down the slope, the ball rolling at the fins
        const z = 700 + 760 * u, slope = 0.17;
        pos = [0, -slope * z + 160, z]; yaw = PI + 0.04 * sin(u); pitch = 0.1; roll = 0.04 * sin(u * 1.4);
        const P = camera(pos, yaw, pitch, 0, { f });
        hall(items, b, P, { z0: -3000, z1: 6000, w: 220, h: 340, seg: 160, slope }, s);
        const gap = lerp(2000, 430, pow(rise(u, 0, 4.6), 1.3)), bz = z - gap, R = 160, bc = [0, -slope * bz + R, bz];
        items.push({ d: depthKey(P, bc), draw: () => stoneBall(b, P, bc, R, (z - gap) / R, s) });
        for (const [u0, v0, w0] of dust) {
          const du = frac(u0 + s * 0.9), q = P.proj([(v0 - 0.5) * 400, -slope * (bz - 60) + 20 + du * 120, bz + 60 + du * 80]);
          if (q) near.push(() => disc(c, q[0], q[1], (6 + 10 * w0) * P.f / q[2], rgba('#c8a070', 0.4 * (1 - du))));
        }
        fp = [X * 0.06 * sin(u * 2) - X * 0.25 * rise(u, 4.2, 4.9), (wide ? Y * 0.2 : Y * 0.14) - Y * 0.3 * rise(u, 4.2, 4.9)];
        fRoll = -0.3 * rise(u, 4.2, 4.9);
        roll += gate(u, 3.6, 3.8, 4.6, 5) * 0.06 * sin(s * 40);
        afterPaint = { P };
      } else if (k === 2) {     // pressure plates light under the fins, spikes punch up behind them
        const z = 200 + 780 * u, fzW = z + 560;
        pos = [0, 210, z]; pitch = -0.16; roll = 0.04 * sin(u * 1.2);
        const P = camera(pos, 0, pitch, 0, { f });
        const plate = (i, za) => za > 400 && noise(i * 3 + 7) > 0.3;
        hall(items, b, P, {
          z0: 0, z1: 8000, w: 240, h: 300, seg: 130, tone: ['#0c0806', '#5a4430', '#c09a6a'],
          floor: (i, za, zb) => plate(i, za) ? { glow: [0, 1, 2].map(q => noise(i * 5 + q) > 0.35 ? gate(fzW, za - 60, za + 20, za + 300, za + 700) : 0) } : {}
        }, s);
        for (let i = 0; i < 60; i++) {
          const za = i * 130;
          if (!plate(i, za)) continue;
          const hgt = 170 * rise(fzW, za + 160, za + 260);
          if (hgt <= 0) continue;
          for (let q = 0; q < 5; q++) {
            if (noise(i * 11 + q) < 0.35) continue;
            const x = -200 + q * 100, bz = za + 65, d = depthKey(P, [x, 0, bz]);
            const hh = hgt * (0.8 + 0.3 * noise(i + q));
            if (d < 700) near.push(() => spike(c, P, x, bz, hh)); else items.push({ d, draw: () => spike(b, P, x, bz, hh) });
          }
        }
        fp = [X * 0.12 * sin(u * 1.6), wide ? Y * 0.3 : Y * 0.24];
        afterPaint = { P };
      } else if (k === 3) {     // the floor drops away into a flooded shaft; the fins skim the water
        const dv = rise(u, 0.8, 2.4), z = 300 + 760 * u + 200 * ramp(u, 0.8, 2);
        pos = [0, lerp(210, -500, dv), z]; pitch = lerp(-0.1, -0.05, dv) - 0.45 * gate(u, 0.8, 1.3, 1.9, 2.5); roll = 0.06 * sin(u * 1.3);
        const P = camera(pos, 0, pitch, 0, { f });
        const wy = -620, fall0 = 300;
        items.push({ d: 9e4, draw: () => { face(b, P, [[-260, wy, 0], [260, wy, 0], [260, wy, 9000], [-260, wy, 9000]], q => vfade(b, q, '#010a0e', '#06303a', '#1e6a70')); for (let r = 0; r < 14; r++) { const rz = pos[2] + 100 + r * 260 + frac(s * 0.5) * 260; ringOn(b, P, 60 * sin(r * 2), rz, 60 + 30 * (r % 3), rgba('#bff0f0', 0.3), 2, wy + 2, 24); } } });
        hall(items, b, P, {
          z0: 0, z1: 9000, w: 260, h: 320, seg: 140, low: 700,
          floor: (i, za) => { if (za < fall0) return {}; const tt = s - (15 + (za - fall0) / 1800); if (tt <= 0) return {}; return { drop: [0, 1, 2].map(q => 0.5 * 2400 * pow(max(0, tt - 0.08 * q), 2)) }; }
        }, s);
        fp = [X * 0.1 * sin(u * 1.7), lerp(wide ? Y * 0.22 : Y * 0.16, wide ? Y * 0.32 : Y * 0.26, dv)];
        if (dv > 0.6) near.push(() => {
          const wq = [fp[0], fp[1] + 60 * fz];
          for (const sd of [-1, 1]) ribbon(c, Array.from({ length: 9 }, (_, q) => [wq[0] + sd * q * q * 7, wq[1] + q * q * 6]), 14, '#e8fffc', 0.8 * dv);
          for (const [u0, v0, w0] of spray) { const pu = frac(u0 + s * 1.6); disc(c, wq[0] + (v0 - 0.5) * 260 * pu, wq[1] - 120 * pu + 300 * pu * pu, 2 + 4 * w0, rgba('#e8fffc', 0.8 * (1 - pu) * dv)); }
        });
        afterPaint = { P };
      } else if (k === 4) {     // the blade hall: pendulums sweep across while the rivals run beyond the slits
        const z = 200 + 760 * u;
        pos = [0, 210, z]; pitch = 0.02; roll = 0.05 * sin(u * 0.9);
        const P = camera(pos, 0, pitch, 0, { f });
        hall(items, b, P, { z0: 0, z1: 9000, w: 270, h: 580, seg: 160, slits: true, tone: ['#0e0a08', '#5e4632', '#c8a272'] }, s);
        for (let j = 0; j < 8; j++) {
          const bz = 1100 + j * 560, th = 1.0 * sin(2.3 * s + j * 1.3), piv = [0, 570, bz];
          items.push({ d: depthKey(P, [0, 300, bz]) - 2, draw: () => blade(b, P, piv, th, 2.3 * cos(2.3 * s + j * 1.3)) });
        }
        fp = [X * 0.26 * sin(u * 2.4), wide ? Y * 0.12 : Y * 0.08];
        fRoll = -0.25 * cos(u * 2.4);
        afterPaint = { P };
      } else if (k === 5) {     // the pillar hall: soldiers leap out, five lights cut them down
        const z = 200 + 700 * u;
        pos = [0, 180, z]; pitch = -0.02; roll = 0.04 * sin(u);
        const P = camera(pos, 0, pitch, 0, { f });
        hall(items, b, P, { z0: 0, z1: 9000, w: 640, h: 560, seg: 240, torches: true, reach: 1800 }, s);
        for (let j = 0; j < 22; j++) for (const sd of [-1, 1]) {
          const pz = 500 + j * 420, pil = { x0: sd * 330 - 45, x1: sd * 330 + 45, y0: 0, y1: 560, z0: pz - 45, z1: pz + 45, seed: j * 7 + sd, plain: true };
          const d = depthKey(P, [sd * 330, 280, pz]);
          if (d > 5200 || pz < pos[2] - 60) continue;
          const kk = 1 / (1 + pow(d / 1800, 2));
          items.push({ d, draw: () => solid(b, P, pil, { pal: sand.map(col => tint(black0, col, kk)), lit: 0 }, d) });
        }
        for (const fo of foes) {
          const lp = rise(u, fo.t0, fo.t0 + 0.4), hit = rise(u, fo.t0 + 0.55, fo.t0 + 0.75), fx = fo.side * lerp(330, 120, lp), fpz = pos[2] + lerp(1700, 700, rise(u, fo.t0, fo.t0 + 0.8));
          const q = P.proj([fx, 0, fpz]);
          if (!q || lp <= 0 || hit >= 1) continue;
          const ss = P.f / q[2] * 1.15;
          items.push({ d: q[2] - 50, draw: () => soldier(b, q[0], q[1] - 90 * gate(u, fo.t0, fo.t0 + 0.2, fo.t0 + 0.3, fo.t0 + 0.5) * ss, ss, s, { face: -fo.side, step: s * 10, swing: rise(u, fo.t0 + 0.2, fo.t0 + 0.5), burst: hit, lean: 0.2 }) });
          const sl = gate(u, fo.t0 + 0.5, fo.t0 + 0.56, fo.t0 + 0.7, fo.t0 + 0.9);
          if (sl > 0) near.push(() => {
            const m = [q[0], q[1] - 120 * ss], dd = fo.side, pts = Array.from({ length: 10 }, (_, r) => [m[0] - dd * (220 - r * 50) * ss * 0.8, m[1] + (r - 5) * 30 * ss + 10 * sin(r)]);
            ribbon(c, pts, 26 * ss + 6, team[fo.j], sl); glow(c, ...m, 160 * ss + 40, team[fo.j], sl * 0.8);
          });
        }
        escort = 1 - gate(u, 0.4, 0.6, 4.8, 5.3) * 0.7;
        fp = [X * 0.05 * sin(u * 1.4), wide ? Y * 0.1 : Y * 0.06];
        afterPaint = { P };
      } else if (k === 6) {     // the fork: three doors, the needle picks the left; the rivals run past the right door
        const app = rise(u, 0, 2.6), into = rise(u, 2.7, 4), Zf = 2600;
        pos = mix3([0, 170, 200], [0, 170, Zf - 900], app); pos = mix3(pos, [-170, 150, Zf + 260], into);
        yaw = -0.32 * gate(u, 2.3, 2.8, 3.6, 4); pitch = -0.02;
        const P = camera(pos, yaw, pitch, 0, { f });
        hall(items, b, P, { z0: 0, z1: Zf, w: 260, h: 380, seg: 160 }, s);
        items.push({ d: depthKey(P, [0, 190, Zf]) + 1, draw: () => fork(b, P, Zf, s, u) });
        fp = mix([X * 0.08 * sin(u * 1.2), wide ? Y * 0.18 : Y * 0.12], [-X * 0.04, wide ? Y * 0.12 : Y * 0.1], into);
        afterPaint = { P, fork: u };
      } else if (k === 7) {     // the stairs: climbing out of the flood that surges up behind
        const z = 200 + 520 * u, rise0 = 60 / 90;
        pos = [0, z * rise0 + 230, z]; pitch = 0.42; roll = 0.04 * sin(u * 1.3);
        const P = camera(pos, 0, pitch, 0, { f });
        stairs(items, b, P, s);
        fp = [X * 0.08 * sin(u * 1.6), wide ? -Y * 0.02 : -Y * 0.06];
        afterPaint = { P, flood: u };
      } else {                  // the last hall: the walls pulse with the heart's beat, the doorway of light ahead
        const z = 200 + 640 * u + 400 * ramp(u, 3.6, 5.5);
        pos = [0, 160, z]; pitch = -0.02; roll = 0.03 * sin(u) + beat * 0.02 * sin(s * 30);
        const P = camera(pos, 0, pitch, 0, { f });
        hall(items, b, P, { z0: 0, z1: 4200, w: 240, h: 380, seg: 150, pulse: 0.3 + 0.7 * beat, tone: ['#140806', '#5a3426', '#c08060'] }, s);
        items.push({ d: depthKey(P, [0, 190, 4200]) + 1, draw: () => { face(b, P, [[-240, 0, 4200], [240, 0, 4200], [240, 380, 4200], [-240, 380, 4200]], q => vfade(b, q, '#ffd8a0', '#ffb070', '#ff5a3a')); const q = P.proj([0, 190, 4200]); if (q) glow(b, q[0], q[1], P.f * 900 / q[2], ember, 0.9); } });
        fp = [X * 0.05 * sin(u * 1.3), wide ? Y * 0.12 : Y * 0.08];
        afterPaint = { P };
      }

      full(b, X, Y, '#040302');
      for (const ctx of [b, c]) ctx.rotate(roll);
      paint(items);
      if (k === 7) floodFront(c, X, Y, s, afterPaint.flood);
      // The fins and their escort.
      const fR = fRoll + 0.1 * sin(s * 2.1);
      finsGlow(b, ...fp, fScale, s, 1, beat);
      const tr = Array.from({ length: 10 }, (_, q) => [fp[0] - (9 - q) * 0, fp[1] + (9 - q) * 9 * fScale]);
      ribbon(b, tr, 22 * fScale, gold, 0.5);
      for (let j = 0; j < 5; j++) {
        const an = s * 2.6 + j * tau / 5, p = [fp[0] + cos(an) * 150 * fScale, fp[1] + sin(an) * 50 * fScale - 10 * fScale], front = sin(an) > 0;
        const cc = front ? c : b;
        glow(cc, ...p, 40 * fScale, team[j], 0.85 * escort); disc(cc, ...p, 5 * fScale, rgba(white, 0.9 * escort));
        ribbon(cc, Array.from({ length: 8 }, (_, q) => { const a2 = an - (7 - q) * 0.09; return [fp[0] + cos(a2) * 150 * fScale, fp[1] + sin(a2) * 50 * fScale - 10 * fScale]; }), 8 * fScale, team[j], 0.6 * escort);
      }
      place(fins, ...turn(fp, roll), fScale, roll + fR, 1);
      for (const dn of near) dn();
      if (afterPaint && afterPaint.fork !== undefined) forkFront(c, X, Y, s, afterPaint.fork, wide);
      if (k === 8) { full(c, X, Y, rgba(gordom, 0.12 * beat)); }

      // The needle and the Hazard Level in the corner (drawn level, not banked).
      c.save(); c.rotate(-roll);
      const cr = (wide ? 52 : 58) * bs, cp = [-X + cr + 40, -Y + cr + 40], lvl = levelAt(2, s), hot = clamp((lvl - 500) / 400, 0, 1);
      const needle = k === 6 ? forkNeedle(u) : 0.12 * sin(s * 1.7) + 0.05 * sin(s * 5.3) + (k === 1 ? PI * 0.04 : 0);
      compass(c, ...cp, cr, needle, s, 1, hot * (k === 8 ? 1 : 0.5));
      readout(c, cp[0] + cr + 20, cp[1], (wide ? 0.7 : 0.8) * bs, lvl, false, s);
      c.restore();
      // Cuts between halls: a dark doorway rushing past.
      for (const ct of cuts.slice(1, -1)) { const dk = gate(s, ct - 0.22, ct - 0.04, ct + 0.04, ct + 0.3); if (dk > 0) full(c, X, Y, rgba('#050302', dk)); }
      if (s < 1.2) full(c, X, Y, rgba('#ffe0b0', 1 - rise(s, 0, 1.2)));
      const wipe = rise(s, 42.6, 44);
      if (wipe > 0) { glow(c, 0, 0, 300 + 2000 * wipe, '#ffd8a0', wipe); full(c, X, Y, rgba('#ffe8c8', rise(s, 43.2, 44))); }
    }
    return job.stop;
  }
  function stoneBall(c, P, ctr, R, rolled, t) {
    const q = P.proj(ctr);
    if (!q) return;
    const r = P.f * R / q[2];
    glow(c, q[0], q[1] + r * 0.9, r * 1.4, '#000000', 0.5);
    const g = c.createRadialGradient(q[0] - r * 0.35, q[1] - r * 0.4, r * 0.1, q[0], q[1], r);
    g.addColorStop(0, '#d8b88a'); g.addColorStop(0.55, '#7a5a3a'); g.addColorStop(1, '#1e140c');
    disc(c, q[0], q[1], r, g);
    c.save(); c.beginPath(); c.arc(q[0], q[1], r, 0, tau); c.clip();
    for (let i = 0; i < 4; i++) {
      const ph = rolled + i * PI / 2, yy = q[1] + r * cos(ph);
      if (sin(ph) < 0) continue;
      c.beginPath(); c.ellipse(q[0], yy, r * 0.98, r * 0.18 * abs(sin(ph)) + 1, 0, 0, tau); c.strokeStyle = rgba('#1a1008', 0.55); c.lineWidth = r * 0.03; c.stroke();
    }
    for (let i = 0; i < 9; i++) { const an = noise(i + 1100) * tau, rr = r * 0.7 * noise(i + 1101), yy = q[1] + rr * sin(an + rolled); disc(c, q[0] + rr * cos(an), yy, r * 0.05, rgba('#2a1a10', 0.4)); }
    c.restore();
    c.beginPath(); c.arc(q[0], q[1], r, -PI * 0.9, -PI * 0.3); c.strokeStyle = rgba('#ffe0b0', 0.4); c.lineWidth = r * 0.04; c.stroke();
  }
  function spike(c, P, x, z, hgt) {
    const pts = [[x - 16, 0, z], [x + 16, 0, z], [x, hgt, z]];
    const q = face(c, P, pts, q2 => vfade(c, q2, '#2a2420', '#8a8478', '#f0ece0'));
    if (q) line(c, [q[2], q[1]], rgba(white, 0.5), 1.5);
  }
  function blade(c, P, piv, th, vel) {
    const L = 400, dv = [sin(th), -cos(th)], nv = [cos(th), sin(th)], bob = [piv[0] + dv[0] * L, piv[1] + dv[1] * L];
    seg(c, P, piv, [bob[0], bob[1], piv[2]], '#2a1c10', 10);
    const pts = (thA, a2) => {
      const dA = [sin(thA), -cos(thA)], nA = [cos(thA), sin(thA)], bA = [piv[0] + dA[0] * L, piv[1] + dA[1] * L], out = [];
      for (let q = 0; q <= 12; q++) { const an = -1.25 + q * 2.5 / 12; out.push([bA[0] + dA[0] * (cos(an) * 210 - 80) + nA[0] * sin(an) * 210, bA[1] + dA[1] * (cos(an) * 210 - 80) + nA[1] * sin(an) * 210, piv[2]]); }
      for (let q = 12; q >= 0; q--) { const an = -1.1 + q * 2.2 / 12; out.push([bA[0] + dA[0] * (cos(an) * 160 - 120) + nA[0] * sin(an) * 160, bA[1] + dA[1] * (cos(an) * 160 - 120) + nA[1] * sin(an) * 160, piv[2]]); }
      return out;
    };
    for (let g = 2; g >= 1; g--) face(c, P, pts(th - vel * 0.04 * g), rgba('#c8ccd0', 0.12));
    const q = face(c, P, pts(th), q2 => vfade(c, q2, '#2a2e34', '#a8aeb6', '#ffffff'), rgba('#ffffff', 0.8), 2.5);
    if (q) { line(c, q.slice(0, 13), rgba('#fff8e0', 0.9), 3); const m = q[6]; glow(c, m[0], m[1], 60, '#fff2d0', 0.5 + 0.5 * min(1, abs(vel) / 2)); }
    void nv;
  }
  // The fork's end wall: three doorways; behind the right one the rivals' torches run past, down the middle one a
  // colourless glint keeps pace and is gone, and the left one lights up once the needle has chosen it.
  function fork(c, P, Zf, s, u) {
    const doors = [[-230, -110], [-60, 60], [110, 230]], H = 260;
    const wallC = q => vfade(c, q, '#140c08', '#4a3a28', '#8a6a4a');
    face(c, P, [[-260, H, Zf], [260, H, Zf], [260, 380, Zf], [-260, 380, Zf]], wallC);
    for (const [a, bb] of [[-260, -230], [-110, -60], [60, 110], [230, 260]]) face(c, P, [[a, 0, Zf], [bb, 0, Zf], [bb, H, Zf], [a, H, Zf]], wallC);
    doors.forEach(([a, bb], i) => {
      const chosen = i === 0 ? rise(u, 2.2, 2.6) : 0;
      const q = face(c, P, [[a, 0, Zf + 2], [bb, 0, Zf + 2], [bb, H, Zf + 2], [a, H, Zf + 2]], q2 => vfade(c, q2, '#020100', tint('#080402', '#0a5a5a', chosen), tint('#140a06', teal, chosen)));
      if (!q) return;
      const m = q.reduce((p, r) => [p[0] + r[0] / 4, p[1] + r[1] / 4], [0, 0]), hh = abs(q[2][1] - q[1][1]);
      if (chosen > 0) glow(c, ...m, hh * 1.4, teal, chosen);
      c.save(); c.beginPath(); for (const p of q) c.lineTo(...p); c.closePath(); c.clip();
      if (i === 2) {
        glow(c, m[0], m[1], hh, ember, 0.5);
        for (let r = 0; r < 3; r++) { const v = frac(s * 0.6 + r / 3); soldier(c, lerp(q[0][0] - hh, q[1][0] + hh, v), q[0][1] - hh * 0.15, hh / 420, s, { step: s * 12 + r, face: 1, lean: 0.25 }); }
      }
      if (i === 1) {
        const gl = gate(u, 0.9, 1.2, 2.2, 2.35), gx = lerp(q[0][0], q[1][0], 0.3 + 0.4 * rise(u, 0.9, 2.2)), gy = m[1] - hh * 0.05;
        if (gl > 0) { glow(c, gx, gy, hh * 0.5, '#e8ecf0', gl); line(c, [[gx - hh * 0.25 * gl, gy], [gx + hh * 0.25 * gl, gy]], rgba(white, gl), 2); line(c, [[gx, gy - hh * 0.15 * gl], [gx, gy + hh * 0.15 * gl]], rgba(white, gl), 2); }
      }
      c.restore();
    });
  }
  const forkNeedle = u => u < 0.6 ? 0.1 * sin(u * 8) : u < 1.4 ? lerp(0, -1.2, rise(u, 0.6, 1)) + lerp(0, 2.2, rise(u, 1, 1.4)) : lerp(1.0, -0.62, rise(u, 1.4, 2.2)) + 0.06 * sin(u * 20) * (1 - rise(u, 2.1, 2.6));
  function forkFront(c, X, Y, s, u, wide) {
    const a = gate(u, 0.5, 0.9, 2.6, 3.0);
    if (a <= 0) return;
    const r = (wide ? Y * 0.34 : X * 0.42), p = [0, wide ? -Y * 0.06 : -Y * 0.1];
    c.save(); c.globalAlpha *= 0.85;
    compass(c, ...p, r, forkNeedle(u), s, a);
    c.restore();
    const ch = rise(u, 2.2, 2.6);
    if (ch > 0) { c.save(); c.globalAlpha *= a * ch; label(c, p[0], p[1] + r * 1.45, 'THIS WAY', wide ? 40 : 46, teal, 900); c.restore(); }
  }
  // The flight of stairs out of the flood: treads and risers in the 3D camera.
  function stairs(items, c, P, s) {
    const rs = 60, rn = 90, w = 230;
    for (let i = 0; i < 60; i++) {
      const z0 = i * rn, y0 = i * rs, d = depthKey(P, [0, y0, z0 + rn / 2]);
      if (d > 6000) continue;
      const kk = 1 / (1 + pow(d / 1400, 2)), sh = (col, k2 = 1) => tint(black0, col, clamp(kk * k2, 0, 1));
      items.push({
        d, draw: () => {
          face(c, P, [[-w, y0 - rs, z0], [w, y0 - rs, z0], [w, y0, z0], [-w, y0, z0]], q => vfade(c, q, sh(sand[0]), sh(sand[1], 0.8), sh(sand[1], 0.95)));
          face(c, P, [[-w, y0, z0], [w, y0, z0], [w, y0, z0 + rn], [-w, y0, z0 + rn]], q => vfade(c, q, sh(sand[1]), sh(sand[2], 0.9), sh(sand[2], 1.05)));
          seg(c, P, [-w, y0, z0], [w, y0, z0], rgba(sh(sand[2], 1.2), 0.8), 2);
          for (const sd of [-1, 1]) face(c, P, [[sd * w, y0 - rs - 200, z0], [sd * w, y0 - 200, z0 + rn], [sd * w, y0 + rs + 400, z0 + rn], [sd * w, y0 + 400, z0]], q => vfade(c, q, sh(sand[0]), sh(sand[1], 0.85), sh(sand[2], 0.7)));
          if (i % 5 === 2) torch(c, P, [(i % 10 === 2 ? -1 : 1) * (w - 14), y0 + 260, z0 + rn / 2], s, 1, i);
        }
      });
    }
  }
  function floodFront(c, X, Y, s, u) {
    const lvl = lerp(Y * 1.15, Y * 0.42, rise(u, 0.3, 4.6)), pts = [];
    for (let i = 0; i <= 40; i++) { const x = -X * 1.3 + i * X * 2.6 / 40; pts.push([x, lvl + 22 * sin(x * 0.012 + s * 5) + 14 * sin(x * 0.03 - s * 7)]); }
    poly(c, [...pts, [X * 1.5, Y * 1.6], [-X * 1.5, Y * 1.6]], fade(c, 0, lvl - 40, 0, Y, rgba('#9ef0ea', 0.9), rgba('#127a80', 0.92), rgba('#032a30', 0.96)));
    line(c, pts, rgba(white, 0.9), 6); line(c, pts.map(p => [p[0], p[1] + 10]), rgba('#e8fffc', 0.4), 10);
    for (let i = 0; i < 120; i++) {
      const v = frac(noise(i + 1200) + s * (0.6 + noise(i + 1201))), x = (noise(i + 1202) - 0.5) * X * 2.6, y = lvl - 40 - v * 260 + v * v * 300;
      disc(c, x, y, 2 + 5 * noise(i + 1203), rgba('#e8fffc', 0.8 * (1 - v)));
    }
    bubbles(c, 0, Y * 1.2, X * 2.4, s, 40, 0.8, 1210, 1.4);
  }

  // ---- The sanctum, in the 3D camera: a round chamber with an opening in its dome, the heart in the north wall,
  // statues round the walls, glyph rings in the floor, the altar under a shaft of sea light. ----
  const ROOM = 1150, WALLS = 36;
  const STATUES = Array.from({ length: 8 }, (_, i) => { const an = PI / 8 + i * PI / 4; return { an, x: sin(an) * (ROOM - 170), z: cos(an) * (ROOM - 170) }; });
  function sanctum(items, c, P, t, o) {
    const redA = o.red || 0, shake = o.shake || 0, col = o.collapse || 0;
    const tone = ['#0c0a08', '#5a4a38', '#b49a78'];
    items.push({ d: 1e5, draw: () => {
      const pts = Array.from({ length: 48 }, (_, i) => [sin(i * tau / 48) * ROOM, 0, cos(i * tau / 48) * ROOM]);
      face(c, P, pts, q => vfade(c, q, '#0a0806', '#2a2218', '#4a3c2a'));
      for (const [r, w] of [[300, 5], [540, 4], [820, 6]]) { ringOn(c, P, 0, 0, r, rgba(tint(teal, gordom, redA), 0.35 + 0.4 * redA), w, 2, 64); }
      for (let i = 0; i < 24; i++) { const an = i * tau / 24; seg(c, P, [sin(an) * 300, 2, cos(an) * 300], [sin(an) * 820, 2, cos(an) * 820], rgba(tint(teal, gordom, redA), 0.12 + 0.2 * redA), 2); }
    } });
    for (let i = 0; i < WALLS; i++) {
      const a0 = i * tau / WALLS, a1 = (i + 1) * tau / WALLS, am = (a0 + a1) / 2, m = [sin(am) * ROOM, 450, cos(am) * ROOM], d = depthKey(P, m);
      const heartSide = max(0, cos(am)), torchy = i % 4 === 0;
      items.push({ d, draw: () => {
        const kk = 1 / (1 + pow(d / 1700, 2)) * (0.55 + 0.45 * (torchy ? 1 : 0.6)), sh = (cc, k2 = 1) => tint(black0, tint(cc, gordom, redA * heartSide * 0.5), clamp(kk * k2, 0, 1));
        face(c, P, [[sin(a0) * ROOM, 0, cos(a0) * ROOM], [sin(a1) * ROOM, 0, cos(a1) * ROOM], [sin(a1) * ROOM, 950, cos(a1) * ROOM], [sin(a0) * ROOM, 950, cos(a0) * ROOM]], q => vfade(c, q, sh(tone[0]), sh(tone[1]), sh(tone[2], 0.8)));
        const R2 = ROOM * 0.995;
        seg(c, P, [sin(a0) * R2, 640, cos(a0) * R2], [sin(a1) * R2, 640, cos(a1) * R2], rgba(sh(tone[2], 1.2), 0.8), 3);
        seg(c, P, [sin(a0) * R2, 700, cos(a0) * R2], [sin(a1) * R2, 700, cos(a1) * R2], rgba(sh(tone[0]), 0.8), 3);
        if (i % 2) for (let g = 0; g < 3; g++) {
          const gy = 220 + g * 130, ga = am, gq = face(c, P, [[sin(ga - 0.03) * R2, gy - 40, cos(ga - 0.03) * R2], [sin(ga) * R2, gy - 60, cos(ga) * R2], [sin(ga + 0.03) * R2, gy - 40, cos(ga + 0.03) * R2], [sin(ga) * R2, gy, cos(ga) * R2]], tint(sh(tone[2]), gordom, redA));
          if (gq && redA > 0.3) { const mm = P.proj([sin(ga) * R2, gy - 30, cos(ga) * R2]); if (mm) glow(c, mm[0], mm[1], P.f * 90 / mm[2], gordom, redA * 0.6); }
        }
        // the dome above this panel, leaning in to the opening
        face(c, P, [[sin(a0) * ROOM, 950, cos(a0) * ROOM], [sin(a1) * ROOM, 950, cos(a1) * ROOM], [sin(a1) * 330, 1500, cos(a1) * 330], [sin(a0) * 330, 1500, cos(a0) * 330]], q => vfade(c, q, sh(tone[0], 0.5), sh(tone[1], 0.6), sh(tone[0], 0.9)));
        if (col > 0) for (let r = 0; r < 2; r++) { const cr = noise(i * 3 + r); if (cr > col) continue; seg(c, P, [sin(am) * R2, 950 - cr * 900, cos(am) * R2], [sin(am + 0.05) * R2, 950 - cr * 900 - 200, cos(am + 0.05) * R2], rgba(gordom, 0.7), 3); }
        if (torchy) torch(c, P, [sin(am) * (ROOM - 20), 500, cos(am) * (ROOM - 20)], t, 1, i);
      } });
    }
    for (const st of STATUES) {
      const sx = st.x, sz = st.z, d = depthKey(P, [sx, 300, sz]), kk = 1 / (1 + pow(d / 1700, 2));
      const body = { x0: sx - 70, x1: sx + 70, y0: 0, y1: 380, z0: sz - 70, z1: sz + 70, seed: 5, plain: true };
      const head = { x0: sx - 56, x1: sx + 56, y0: 380, y1: 500, z0: sz - 56, z1: sz + 56, seed: 6, plain: true };
      items.push({ d, draw: () => {
        solid(c, P, body, { pal: tone.map(cc => tint(black0, cc, kk)), lit: 0 }, d); solid(c, P, head, { pal: tone.map(cc => tint(black0, cc, kk * 1.1)), lit: 0 }, d);
        if (redA > 0) for (const e of [-1, 1]) { const ep = P.proj([sx - sin(st.an) * 60 + cos(st.an) * 22 * e, 450, sz - cos(st.an) * 60 - sin(st.an) * 22 * e]); if (ep) { glow(c, ep[0], ep[1], P.f * 50 / ep[2], gordom, redA); disc(c, ep[0], ep[1], P.f * 7 / ep[2], rgba('#ffd0c0', redA)); } }
      } });
    }
    const hp = [0, 560, ROOM - 40], hd = depthKey(P, hp);
    items.push({ d: hd - 5, draw: () => { const q = P.proj(hp); if (q) heart(c, q[0], q[1], P.f * 230 / q[2], o.beat || 0, t, 1, o.empty || 0); } });
    const ALT = [{ x0: -170, x1: 170, y0: 0, y1: 60, z0: -170, z1: 170 }, { x0: -115, x1: 115, y0: 60, y1: 150, z0: -115, z1: 115 }, { x0: -70, x1: 70, y0: 150, y1: 190, z0: -70, z1: 70 }];
    const ad = depthKey(P, [0, 100, 0]);
    items.push({ d: ad, draw: () => ALT.forEach((s, i) => solid(c, P, { ...s, seed: i, plain: true }, { pal: ['#1a140c', '#7a6448', '#e0c49a'], lit: 0 }, ad)) });
    void shake;
  }
  function shaft(c, P, t, a) {
    if (a <= 0) return;
    const top = [P.proj([-330, 1500, 0]), P.proj([330, 1500, 0])], bot = [P.proj([-230, 190, 0]), P.proj([230, 190, 0])];
    if (top.some(p => !p) || bot.some(p => !p)) return;
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= a;
    poly(c, [top[0], top[1], bot[1], bot[0]], fade(c, 0, top[0][1], 0, bot[0][1], rgba('#c8fff8', 0.35), rgba('#9ae8e0', 0.18), rgba('#fff2c8', 0.1)));
    for (let i = 0; i < 110; i++) {
      const v = frac(noise(i + 1300) - t * 0.03 * (0.5 + noise(i + 1301))), an = noise(i + 1302) * tau, r = 240 * sqrt(noise(i + 1303));
      const q = P.proj([cos(an) * r, 190 + v * 1300, sin(an) * r]);
      if (q) disc(c, q[0], q[1], (1 + 2.5 * noise(i + 1304)) * P.f / q[2] * 1.4, rgba('#fff8e0', 0.6 * sin(v * PI)));
    }
    c.restore();
  }

  // ---- Act 3: The Sanctum. The altar in the sea light, the heart beating in the wall, the rivals arriving by the
  // other door as the high priest rises, the fins lifted as the temple starts to fall; the robot takes the crown, the
  // heart's core is sealed and reads SECURED, the flood carries everything up into the sunrise, the needle settles
  // north, and far off on the sea one more glint waits. ----
  async function land({ robot }) {
    const m = robot.getScreenCTM();
    if (!m) return;
    const sc = theatre(), { X, Y, k, place, vector, shoot } = sc;
    const frame = vector(root.SentaiRobot.render(26), -200, -223, 400, 560), fins = finsPiece(sc);
    const key = vector(root.SentaiKeys.renderKey('boukenger', 'after'), -120, -106, 240, 545);
    const wide = X > 700, side = X > 650, kz = 0.42, keyAt = [-min(X - 110, 380), -Y + 210];
    const crew = [[-560, 60], [-380, -200], [0, -250], [380, -200], [560, 60]];
    const rivals = Array.from({ length: 8 }, (_, i) => ({ d: 0.4 + i * 0.35, off: (noise(i + 1400) - 0.5) * 300 }));
    const rocks = Array.from({ length: 70 }, (_, i) => [noise(i + 1410), noise(i + 1411), noise(i + 1412)]);
    const drops = Array.from({ length: 200 }, (_, i) => [noise(i + 1420), noise(i + 1421), noise(i + 1422)]);
    const coreAt = side ? [-X * 0.56, Y * 0.2] : [-X * 0.5, Y * 0.62];
    const beats = [8.4, 9.3, 10.2, 11.0, 11.8, 12.5, 13.1, 13.7, 14.3, 15.0, 15.8, 16.6, 17.4];
    let lastHands = [0, 0], lastCore = [0, 0];

    await shoot(46000, (b, c, t) => {
      const fadeOut = rise(t, 41.5, 46), show = 1 - fadeOut;
      b.globalAlpha = c.globalAlpha = show;
      let beat = 0; for (const b0 of beats) beat = max(beat, gate(t, b0, b0 + 0.06, b0 + 0.14, b0 + 0.6));
      const collapse = rise(t, 18.4, 30), lockT = 26.2;
      const shake = beat * 6 + collapse * 5 * (1 - rise(t, 33, 34)) + gate(t, lockT, lockT + 0.1, lockT + 0.4, lockT + 1.2) * 8;
      const z = lerp(1, m.a / k, fadeOut), x = lerp(0, (m.e + 200 * m.a) / k - X, fadeOut) + sin(t * 60) * shake * 0.3, y0 = lerp(40, (m.f + 223 * m.d) / k - Y, fadeOut);
      const surf = rise(t, 35.0, 35.4), up = 1 - rise(t, 35.4, 37);
      const y = y0 + up * surf * Y * 1.3;
      for (const ctx of [b, c]) ctx.translate(sin(t * 53) * shake, cos(t * 47) * shake);
      const roomA = 1 - rise(t, 34.6, 35.2), redA = rise(t, 14.4, 16.6) * (1 - rise(t, 27, 30));

      // The sanctum.
      if (roomA > 0) {
        const orb = -0.3 + 0.35 * rise(t, 0, 18) + 0.05 * sin(t * 0.2), push = rise(t, 0, 7);
        const P = aim([sin(orb) * lerp(1080, 900, push), lerp(600, 440, push), -cos(orb) * lerp(1080, 900, push)], [0, lerp(380, 300, rise(t, 18, 22)), 220], 0, { f: wide ? 700 : 760 });
        full(b, X, Y, '#030202');
        const items = [], empty = rise(t, 19.2, 20.4);
        sanctum(items, b, P, t, { red: redA, beat: beat * (1 - empty), collapse, empty });
        // The rivals arrive by the east door.
        rivals.forEach((r, i) => {
          const u = rise(t, 13 + r.d, 15.4 + r.d), wp = [lerp(ROOM - 60, 420 + 40 * (i % 3), u), 0, lerp(r.off, r.off * 0.6 + 120, u)], q = P.proj(wp);
          if (!q || u <= 0) return;
          const ss = P.f / q[2] * 1.4, kb = rise(t, 19.6 + i * 0.12, 20.4 + i * 0.12);
          items.push({ d: q[2], draw: () => soldier(b, q[0], q[1], ss, t, { face: -1, step: u < 1 ? t * 10 + i : 0, a: 1 - kb, burst: kb, swing: gate(t, 16, 16.4, 18, 18.6) }) });
        });
        // The high priest forms behind the altar.
        const pf = rise(t, 13.6, 16.4), pp = [0, 0, ROOM - 380], pq = P.proj(pp);
        if (pq && pf > 0) items.push({ d: pq[2], draw: () => priest(b, pq[0], pq[1], P.f / pq[2] * 1.75, t, { form: pf, staff: rise(t, 16.2, 17), a: 1 - rise(t, 27, 29.4) }) });
        // The team round the altar; the leader lifts the fins.
        crew.forEach(([cx, cz], j) => {
          const jj = [1, 0, 2, 3, 4][j], inU = rise(t, 1.6 + j * 0.3, 5 + j * 0.3), wp = [cx, 0, lerp(cz - 500, cz, inU)], q = P.proj(wp);
          if (!q) return;
          const ss = P.f / q[2] * 0.95, lead = jj === 2, lf = lead ? rise(t, 18, 19.2) : 0;
          items.push({ d: q[2], draw: () => { const hd = ranger(b, q[0], q[1], ss, team[jj], { kind: 'suit', step: inU < 1 ? t * 9 : 0, lift: lf, face: cx > 0 ? -1 : 1, raise: lead ? 0 : gate(t, 16.6, 17, 21, 21.6) }); if (lead) lastHands = [q[0], q[1] - 290 * ss]; void hd; } });
        });
        paint(items);
        shaft(b, P, t, 0.8 + 0.2 * sin(t * 0.7));
        // Falling stone and water breaking in.
        if (collapse > 0) {
          for (const [u0, v0, w0] of rocks) {
            const fu = frac(u0 + t * (0.3 + 0.4 * w0)), q = P.proj([(v0 - 0.5) * 2000, 1400 - fu * 1500, (w0 - 0.3) * 1600]);
            if (q && noise(u0 * 99) < collapse) { const r = (10 + 30 * w0) * P.f / q[2]; poly(b, [[q[0] - r, q[1]], [q[0], q[1] - r], [q[0] + r, q[1] - r * 0.3], [q[0] + r * 0.4, q[1] + r]], fade(b, q[0] - r, 0, q[0] + r, 0, '#b49a78', '#5a4a38', '#1a140c')); }
          }
          for (let j = 0; j < 6; j++) {
            if (noise(j + 1430) > collapse * 1.4) continue;
            const an = -1.2 + j * 0.5, src = P.proj([sin(an) * ROOM, 700 - 80 * j, cos(an) * ROOM]);
            if (!src) continue;
            const tip = [src[0] * 0.8, src[1] + 260];
            ribbon(b, Array.from({ length: 10 }, (_, q) => curve(src, [src[0] * 0.9, src[1] - 40], tip, q / 9)), 22, '#cff8f4', 0.8);
          }
        }
        if (t < 2.2) full(c, X, Y, rgba('#ffe8c8', 1 - rise(t, 0, 2.2)));
        const heartQ = P.proj([0, 560, ROOM - 40]);
        if (heartQ) lastCore = [heartQ[0], heartQ[1]];
        // The fins on the altar until the leader lifts them.
        if (t < 22.6) {
          const aq = P.proj([0, 236, 0]), lf = rise(t, 18, 19.2);
          if (aq) {
            const p = mix([aq[0], aq[1]], lastHands, lf), zz = P.f * 200 / aq[2] / 108;
            finsGlow(b, ...p, zz, t, 1, gate(t, 2.5, 3.5, 6, 8));
            place(fins, ...p, zz, 0, show);
          }
        }
        const fl = gate(t, 21.2, 21.8, 22.6, 23.6);
        if (fl > 0) { streaks(c, X, Y, t, 2400, fl, 40, 1440, '#ffe8c8'); }
      }

      // The robot takes the crown.
      const robA = rise(t, 21.6, 22.8) * show;
      if (robA > 0) {
        place(frame, x, y, z, 0, robA);
        if (t >= 22.6) {
          const head = [x, y - 188 * z], fly = rise(t, 22.6, 25.6), slideIn = rise(t, 25.6, lockT), from = lastHands, ctl = [(from[0] + head[0]) / 2 - 200, min(from[1], head[1]) - 420];
          const above = [head[0], head[1] - 90 * z];
          const p = fly < 1 ? curve(from, ctl, above, ease(fly)) : mix(above, head, slideIn), zz = lerp(0.9, z, fly);
          if (fly > 0 && fly < 1) ribbon(c, Array.from({ length: 12 }, (_, q) => curve(from, ctl, above, ease(max(0, fly - (11 - q) * 0.03)))), 16, gold, 1);
          finsGlow(b, ...p, zz, t, 1, gate(t, lockT, lockT + 0.1, lockT + 0.6, lockT + 2));
          place(fins, ...p, zz, 0, show);
          const lk = phase(t, lockT, lockT + 1.6);
          if (lk > 0 && lk < 1) {
            for (let q = 0; q < 3; q++) { const u = clamp(lk - q * 0.08, 0, 1); ring(c, ...head, 30 + u * hypot(X, Y) * 0.8, rgba([gold, white, teal][q], 0.55 * (1 - u)), 14 * (1 - u) + 2); }
            for (let i = 0; i < 60; i++) { const an = noise(i + 1450) * tau, r = lk * (90 + 300 * noise(i + 1451)); disc(c, ...polar(...head, an, r), 3 * (1 - lk) + 1, rgba(i % 2 ? gold : white, 1 - lk)); }
          }
          const sweep = phase(t, lockT + 0.2, lockT + 1.2);
          if (sweep > 0 && sweep < 1) { c.save(); c.globalCompositeOperation = 'lighter'; const sx = head[0] + lerp(-70, 70, sweep) * z; poly(c, [[sx - 10 * z, head[1] - 30 * z], [sx + 6 * z, head[1] - 30 * z], [sx - 6 * z, head[1] + 30 * z], [sx - 22 * z, head[1] + 30 * z]], rgba(white, 0.7 * sin(sweep * PI))); c.restore(); }
          const cl = gate(t, lockT + 0.2, lockT + 0.5, lockT + 2.2, lockT + 3);
          if (cl > 0) { c.save(); c.globalAlpha *= cl; label(c, x, head[1] - 150 * z, 'CROWNED', side ? 48 : 52, gold); c.restore(); }
        }
      }

      // The heart's core is pulled out and sealed in a case; the reading drops to SECURED.
      const coreA = rise(t, 19.2, 19.8) * (1 - rise(t, 34.4, 35));
      if (coreA > 0) {
        const fly = rise(t, 19.4, 23), cp = curve(lastCore, [lastCore[0] * 0.5 + coreAt[0] * 0.5, -Y * 0.6], coreAt, ease(fly));
        const seal = rise(t, 29.6, 31.4), calm = rise(t, 31.6, 32.6);
        c.save(); c.globalAlpha *= coreA;
        const cr = 46 + 10 * beat;
        glow(c, ...cp, cr * 4, tint(gordom, teal, calm), 0.8); disc(c, ...cp, cr * (1 - 0.3 * calm), fade(c, cp[0] - cr, cp[1] - cr, cp[0] + cr, cp[1] + cr, tint('#ffc0a0', '#e8fffc', calm), tint(gordom, teal, calm), tint('#4a0806', '#0a3a40', calm)));
        if (seal > 0) {
          const cw = 90, chh = 150, drop = (1 - seal) * -260;
          poly(c, [[cp[0] - cw, cp[1] + 80], [cp[0] + cw, cp[1] + 80], [cp[0] + cw * 0.86, cp[1] + 110], [cp[0] - cw * 0.86, cp[1] + 110]], fade(c, cp[0] - cw, 0, cp[0] + cw, 0, light(copper, 0.4), copper, deep(copper, 0.6)));
          poly(c, [[cp[0] - cw * 0.8, cp[1] - chh + drop], [cp[0] + cw * 0.8, cp[1] - chh + drop], [cp[0] + cw * 0.8, cp[1] + 80], [cp[0] - cw * 0.8, cp[1] + 80]], rgba('#bff0f0', 0.16 * seal), rgba('#e8fffc', 0.6 * seal), 3);
          for (const yy of [-chh, -chh * 0.2, 60]) poly(c, [[cp[0] - cw * 0.86, cp[1] + yy + drop * (yy < 0 ? 1 : 0)], [cp[0] + cw * 0.86, cp[1] + yy + drop * (yy < 0 ? 1 : 0)], [cp[0] + cw * 0.86, cp[1] + yy + 18 + drop * (yy < 0 ? 1 : 0)], [cp[0] - cw * 0.86, cp[1] + yy + 18 + drop * (yy < 0 ? 1 : 0)]], fade(c, cp[0] - cw, 0, cp[0] + cw, 0, light(copper, 0.5), copper, deep(copper, 0.6)));
          line(c, [[cp[0] - cw * 0.5, cp[1] - chh + 8 + drop], [cp[0] - cw * 0.5, cp[1] + 70]], rgba(white, 0.35 * seal), 6);
          const clamp0 = gate(t, 31.4, 31.5, 31.8, 32.8);
          if (clamp0 > 0) for (let q = 0; q < 3; q++) ring(c, ...cp, 60 + q * 40 + 200 * phase(t, 31.4, 32.6), rgba(teal, clamp0 * (0.8 - q * 0.2)), 4);
          for (let j = 0; j < 5; j++) { const bu = gate(t, 29.6 + j * 0.15, 29.9 + j * 0.15, 31.2, 31.8); if (bu > 0) { const fr = polar(...cp, -PI / 2 + (j - 2) * 0.5, 520); line(c, [fr, cp], rgba(team[j], bu * 0.8), 8); glow(c, ...fr, 50, team[j], bu); } }
        }
        c.restore();
      }
      const secured = t > 32.2;
      readout(c, side ? coreAt[0] - 120 : -120, side ? coreAt[1] - 340 : -Y * 0.62, side ? 0.95 : 1.05, levelAt(3, t), secured, t, rise(t, 3, 4) * (1 - rise(t, 34.4, 35)));
      if (secured && t < 34.8) { const sg = gate(t, 32.2, 32.4, 33.2, 34); if (sg > 0) for (let q = 0; q < 2; q++) ring(c, ...coreAt, 80 + 400 * phase(t, 32.2, 33.6) + q * 40, rgba(teal, sg * 0.6), 4); }

      // The flood carries everything up.
      const flood = gate(t, 33.6, 34.8, 35.2, 36.2);
      if (flood > 0) {
        const lvl = lerp(Y * 1.3, -Y * 1.4, rise(t, 33.6, 35.0));
        poly(c, [[-X * 1.6, lvl], [X * 1.6, lvl], [X * 1.6, Y * 1.6], [-X * 1.6, Y * 1.6]], fade(c, 0, lvl, 0, lvl + Y, rgba('#bff6f0', flood), rgba('#1a8a90', flood), rgba('#042a30', flood)));
        line(c, [[-X * 1.6, lvl], [X * 1.6, lvl]], rgba(white, flood), 8);
        bubbles(c, 0, Y * 1.2, X * 2.6, t, 90, flood, 1460, 1.8);
      }

      // Up into the sunrise: the robot bursts out of the sea, the ship waits, the needle settles north.
      const seaA = rise(t, 35.0, 35.6);
      if (seaA > 0) {
        const P = camera([0, 120, t * 30], -0.05, -0.02, 0, { f: 700 });
        b.save(); b.globalAlpha *= seaA;
        dawnSky(b, X, Y, P, t, 1);
        seaSurface(b, P, t, { calm: 0.8 });
        const shp = P.proj([1500, 0, 3600 + t * 30]);
        if (shp) ship(b, shp[0], shp[1] + 4, P.f / shp[2] * 1.2, t, 1);
        b.restore();
        // the sea line round the robot's legs, with spray from the burst
        const wl = y + 210 * z, wa = seaA * (1 - rise(t, 39.4, 41.5));
        if (wa > 0) {
          c.save(); c.globalAlpha *= wa;
          const pts = []; for (let i = 0; i <= 30; i++) { const xx = -X * 1.3 + i * X * 2.6 / 30; pts.push([xx, wl + 10 * sin(xx * 0.02 + t * 3)]); }
          poly(c, [...pts, [X * 1.5, Y * 1.6], [-X * 1.5, Y * 1.6]], fade(c, 0, wl, 0, Y, '#3a8a94', '#0c4652', '#062a36'));
          line(c, pts, rgba('#ffe6c0', 0.8), 4);
          for (let i = 0; i < 5; i++) { const fu = frac(t * 0.5 + i / 5); c.beginPath(); c.ellipse(x, wl + 6, (130 + fu * 420) * z, (14 + fu * 40) * z, 0, 0, tau); c.strokeStyle = rgba(white, 0.6 * (1 - fu)); c.lineWidth = 3; c.stroke(); }
          c.restore();
          const burst = phase(t, 35.4, 38);
          if (burst > 0 && burst < 1) for (const [u0, v0, w0] of drops) {
            const an = -PI / 2 + (u0 - 0.5) * 2.2, sp = 500 + 1100 * v0, tt = burst * 2.4;
            const p = [x + cos(an) * sp * tt * 0.5 * z, wl - (sin(-an) * sp * tt - 900 * tt * tt) * z * 0.6];
            if (p[1] < wl + 20) disc(c, ...p, (2 + 5 * w0) * z, rgba('#e8fffc', 0.9 * (1 - burst)));
          }
        }
        // the sixth glint far out on the water
        const g6 = gate(t, 39.6, 40, 41.2, 42);
        if (g6 > 0) { const gp = [side ? X * 0.66 : X * 0.55, P.horizon + 14]; glow(c, ...gp, 40, '#e8ecf0', g6); line(c, [[gp[0] - 20 * g6, gp[1]], [gp[0] + 20 * g6, gp[1]]], rgba(white, g6), 2); line(c, [[gp[0], gp[1] - 12 * g6], [gp[0], gp[1] + 12 * g6]], rgba(white, g6), 2); }
      }

      // The key, its needle pointing north at last, the marks glowing in turn.
      place(key, ...keyAt, kz, 0, rise(t, 36.6, 37.6) * show);
      const hub = hubOf(...keyAt, kz), north = gate(t, 37.8, 38.4, 40.6, 41.6);
      if (north > 0) {
        c.save(); c.globalCompositeOperation = 'lighter';
        poly(c, [[hub[0] - 6, hub[1]], [hub[0] + 6, hub[1]], [hub[0] + 30, -Y * 1.4], [hub[0] - 30, -Y * 1.4]], fade(c, 0, hub[1], 0, -Y, rgba(teal, 0.8 * north), rgba(teal, 0.2 * north), rgba(teal, 0)));
        glow(c, ...hub, 140, teal, north); c.restore();
      }
      for (let j = 0; j < 5; j++) {
        const lt = 38.4 + order[j] * 0.3, lit = gate(t, lt, lt + 0.2, 41, 42);
        if (lit > 0) glow(c, ...markAt(...keyAt, kz, j), 18 + 40 * gate(t, lt, lt + 0.1, lt + 0.3, lt + 1), team[j], lit);
      }
      const call = gate(t, 38.6, 39, 40.8, 41.6);
      if (call > 0) { c.save(); c.globalAlpha *= call; label(c, side ? min(X * 0.5, 420) : 0, side ? -Y * 0.55 : -Y * 0.62, 'MISSION COMPLETE', wide ? 50 : 52, white); c.restore(); }
    }).finished;
  }

  const flight = { duration: 40000, wake: false, trail, land };
  themes.boukenger = {
    get charge() { return reduced() ? undefined : charge; },
    get flight() { return reduced() ? undefined : flight; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
