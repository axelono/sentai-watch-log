// Changeman (1985): the Earth answers with a heartbeat, the beasts and the shards on the click, the carry round the
// hangar, and the landing where the floor cracks, the jaws of fangs bite and the camera pans up to the dragon's eye.
// Registers its theme in SentaiKeyTurnKit.themes; keys/key-turn.js plays it (see docs/DESIGN.md, "Part install").
(function (root) {
  'use strict';
  const { themes, svgEl, lerp, randomId, bayBox, pageLayer } = root.SentaiKeyTurnKit;

  // Changeman: the five members' colours (Dragon red, Griffon black, Pegasus blue, Mermaid white, Phoenix pink); the
  // black one is drawn as a dark core with a pale halo so it reads on the dark page.
  const CM_TEAM = [
    { core: '#ff3b2f', glow: '#ff7a5a' }, { core: '#24242b', glow: '#d9dae2' }, { core: '#2f86ff', glow: '#7fb8ff' },
    { core: '#ffffff', glow: '#dff3ff' }, { core: '#ff5fa8', glow: '#ff9fcb' },
  ];

  // Changeman's five beasts as simple outlines of light in a 64-unit box centred on 0,0, in team order:
  // dragon, griffin, pegasus, mermaid, phoenix. CM_BEASTS is each body; CM_LIMBS are the parts that move on their own.
  const CM_BEASTS = [
    "M-30 16 Q-22 0 -12 8 Q-2 16 6 6 Q12 -4 16 -10 M16 -10 Q20 -16 26 -14 L32 -10 L26 -8 L30 -4 L22 -4 Q18 -4 16 -10 M22 -14 Q20 -22 14 -24 M25 -13 Q26 -22 22 -27 M-12 8 L-14 0 L-8 4 M2 12 L2 4 L7 8",
    "M-20 14 Q-22 2 -10 0 L8 -2 Q14 -2 14 6 L13 14 M-16 14 L-16 24 M-9 13 L-9 24 M7 14 L8 24 M12 12 L15 23 M8 -2 Q8 -12 14 -16 Q22 -20 26 -14 Q30 -10 26 -6 L24 -9 Q22 -6 18 -6 Q14 -4 14 0 M20 -14 L21 -14 M-20 6 Q-30 4 -28 -6 Q-27 -10 -24 -9",
    "M-18 6 Q-18 -4 -8 -4 L8 -4 Q16 -4 16 4 Q14 10 6 10 L-10 10 Q-18 10 -18 6 M10 -4 Q12 -16 18 -22 L28 -16 L26 -12 L18 -14 Q16 -6 16 0 M18 -22 L16 -28 M-18 4 Q-28 6 -28 16",
    "M0 -28 Q6 -28 6 -22 Q6 -16 0 -16 Q-6 -16 -6 -22 Q-6 -28 0 -28 Z M-6 -24 Q-12 -14 -8 -6 M6 -24 Q12 -16 9 -10 M-5 -14 Q-7 -2 -3 6 M5 -14 Q7 -2 3 6 M-3 6 Q-6 16 4 21 Q12 24 18 18 M3 6 Q2 13 8 16 Q13 17 18 18",
    "M0 -12 Q5 -2 0 8 Q-5 -2 0 -12 Z M0 -12 Q2 -20 6 -20 L11 -18 L5 -16 M2 -20 Q-2 -26 -6 -26 M4 -20 Q2 -28 -2 -31 M0 8 Q-10 14 -12 24 Q-14 30 -8 30 M0 8 Q-1 20 2 32 M0 8 Q10 14 12 24 Q14 30 8 30"
  ];

  // Changeman finish (Axel, 2026-12-11: a bay-sized ring + the pillar; in the rebuild each beast grows out of one of
  // the flight's shards, see earthLand). The beasts glide onto a ring round the whole robot and the ring turns a
  // quarter. Then all five
  // dive into the part, it fires a pillar of light in the five colours from floor to ceiling, a shockwave crosses the
  // bay and runs along the floor, and the bay jolts (robot units, about 5.9 s from contact).
  // Moving parts, in the same 64-unit box: d, the pivot it moves round, and how (flap folds a wing down, swish turns a
  // tail, gallop swings legs, sway rocks the whole dragon). ms is one beat; they alternate there and back.
  // Detail pass (Axel, 2026-12-12, "beasts in full detail"): fuller wingbeats (the wings now beat down past level),
  // a wider gallop and swish, feathers drawn into the wings, and the extra lines in CM_DETAIL drawn finer on each body.
  const CM_LIMBS = [
    [{ sway: 9, at: [0, 4], ms: 300 }],
    [{ d: "M-2 -1 Q-14 -14 -8 -30 Q-2 -22 4 -26 Q2 -18 8 -18 Q4 -10 6 -2 M-7 -24 L-1 -14 M-1 -24 L2 -12 M4 -19 L4 -9", at: [2, -1], flap: -.45, ms: 190 }],
    [{ d: "M-6 -4 Q-14 -26 4 -30 Q0 -20 10 -22 Q4 -12 2 -4 M-8 -20 L-2 -11 M-3 -27 L2 -15 M3 -26 L5 -15", at: [-2, -4], flap: -.45, ms: 210 },
     { d: "M-14 10 L-16 24 M-8 10 L-6 24 M6 10 L3 24 M12 8 L17 22 M-18 24 L-14 24 M-8 24 L-4 24 M1 24 L5 24 M15 22 L19 22", at: [0, 10], gallop: 24, ms: 140 }],
    [{ d: "M18 18 Q22 10 30 10 Q24 16 24 20 Q26 26 32 28 Q22 28 18 18 M22 15 L28 12 M23 21 L30 24", at: [18, 18], swish: 32, ms: 230 }],
    [{ d: "M-3 -6 Q-12 -22 -28 -26 Q-22 -20 -24 -16 Q-18 -16 -20 -10 Q-12 -10 -2 0 M3 -6 Q12 -22 28 -26 Q22 -20 24 -16 Q18 -16 20 -10 Q12 -10 2 0 M-9 -12 L-18 -20 M-7 -8 L-15 -12 M9 -12 L18 -20 M7 -8 L15 -12", at: [0, -4], flap: -.5, ms: 180 }],
  ];
  // The finer lines on each body: the dragon's scales, spines and whiskers, the griffin's chest feathers and claws, the
  // pegasus's mane and tail, the mermaid's hair and tail scales, the phoenix's crest and the eyes on its tail plumes.
  const CM_DETAIL = [
    "M-24 9 q2 3 4 1 M-19 6 q2 3 4 1 M-6 12 q2 3 4 1 M-1 12 q2 3 4 1 M8 2 q2 3 4 0 M-23 3 l1 -5 l2 4 M-15 4 l1 -5 l2 5 M-5 9 l1 -5 l2 5 M3 7 l2 -5 l1 5 M11 -4 l2 -5 l1 5 M31 -6 q6 2 8 7 M28 -12 q5 -4 10 -3",
    "M12 -2 l3 3 M10 2 l3 3 M-4 0 q2 3 4 0 M2 -1 q2 3 4 0 M-18 24 l-2 1 M-11 24 l-2 1 M6 24 l-2 1 M14 23 l-1 2 M-28 -6 q-4 -2 -3 -6",
    "M15 -18 q-5 1 -7 6 M16 -14 q-5 1 -7 6 M17 -10 q-5 1 -6 5 M-18 4 Q-31 9 -31 20 M-18 4 Q-26 12 -23 22 M-8 0 q3 2 6 0 M2 0 q3 2 6 0",
    "M-6 -26 Q-15 -20 -14 -10 M6 -26 Q15 -20 13 -12 M-2 -22 L-2 -21 M2 -22 L2 -21 M-3 9 q2 2 4 0 M-1 13 q2 2 4 0 M3 16 q2 2 4 0 M8 17 q2 2 3 0",
    "M-2 -20 Q-4 -26 0 -30 Q2 -26 1 -22 M-12 26 q-2 -3 1 -4 q3 1 1 4 M0 29 q-2 -3 1 -4 q3 1 1 4 M10 26 q-2 -3 1 -4 q3 1 1 4 M-2 -2 q2 2 4 0 M-2 2 q2 2 4 0",
  ];
  // Timing in ms from contact. Entrances start at `corners`; the beasts glide onto their lap at `orbit`, fly one lap of
  // the whole hangar (`lap`), rear back and roar together (`roar`), then leave one by one as comets and the last one
  // (the dragon) lands at `hit`. Upgrade (Axel, 2026-12-12, "beasts fly the hangar" + "roar together", no shockwave).
  const CM_FIN = { corners: 380, glide: 2100, orbit: 2700, lap: 3400, roar: 800, hit: 8300, gap: 190, comet: 560, fold: 180, end: 9500 };
  // where each beast's head is (64-unit box), for its roar
  const CM_HEAD = [[30, -12], [26, -12], [24, -20], [0, -24], [6, -21]];
  // the ceiling lamps of the bay (robot/hangar-bay.js draws each as a soft bar, a bar and a beam, top level in the bay)
  function bayLamps(bay) {
    const out = new Map();
    const kids = bay && bay.children ? Array.from(bay.children) : [];
    for (const n of kids) {
      const tag = (n.tagName || '').toLowerCase();
      let cx = null;
      if (tag === 'rect' && (n.getAttribute('height') === '7' || n.getAttribute('height') === '9') && +n.getAttribute('y') < 30) cx = +n.getAttribute('x') + +n.getAttribute('width') / 2;
      else if (tag === 'path' && /beam\)$/.test(n.getAttribute('fill') || '')) { const m = /^M(-?[\d.]+)/.exec(n.getAttribute('d') || ''); if (m) cx = +m[1] + 26; }
      if (cx == null || !isFinite(cx)) continue;
      const key = Math.round(cx);
      if (!out.has(key)) out.set(key, { cx: key, nodes: [] });
      out.get(key).nodes.push(n);
    }
    return [...out.values()];
  }
  // Draws one beast (body plus moving parts) as a line of light with a wide faint glow; returns the moving groups.
  function drawBeast(parent, k, ink, haze, width) {
    const out = [];
    // a real soft glow under each line (Axel, 2026-12-12, "real glows": blur is allowed now)
    const ln = (d, g, w = width) => {
      const halo = svgEl('path', { d, stroke: haze, 'stroke-width': w * 2.6, opacity: .7 }, g);
      halo.style.filter = `blur(${(w * 1.1).toFixed(1)}px)`;
      svgEl('path', { d, stroke: ink, 'stroke-width': w }, g);
    };
    ln(CM_BEASTS[k], parent);
    ln(CM_DETAIL[k], parent, width * .5);
    for (const limb of CM_LIMBS[k]) {
      if (limb.sway) { out.push({ limb, g: parent }); continue; }
      const g = svgEl('g', {}, parent);
      g.style.transformOrigin = `${limb.at[0]}px ${limb.at[1]}px`;
      ln(limb.d, g);
      out.push({ limb, g });
    }
    return out;
  }
  // opts.from (Changeman rebuild): five points in bay units where the flight's shards were at contact. Each beast then
  // grows out of its own shard there (dragon included). Without it they enter from the bay's corners (no caller does that now).
  // opts.quiet: stop after the dive (no pillar, shockwave, white flash or jolt) and keep the hit flashes small.
  function beastsFinish(back, front, bay, vb, bbox, anims, opts = {}) {
    const seeds = opts.from || null, quiet = !!opts.quiet;
    const T = CM_FIN, team = CM_TEAM;
    const ink = k => k === 1 ? '#d9dae2' : team[k].core;        // black reads as silver light on the dark bay
    const haze = k => k === 1 ? '#8a8aa6' : team[k].glow;
    // where the beasts dive: one point per shoulder when the part is a left-right pair
    const pair = bbox.width > bbox.height * 2;
    const targets = pair
      ? [[bbox.x + bbox.height / 2, bbox.y + bbox.height / 2], [bbox.x + bbox.width - bbox.height / 2, bbox.y + bbox.height / 2]]
      : [[bbox.x + bbox.width / 2, bbox.y + bbox.height / 2]];
    const cx = bbox.x + bbox.width / 2, cy = bbox.y + bbox.height / 2;
    // the ring circles the whole robot, not the part
    // the lap (upgrade): round the whole hangar, up past the ceiling lamps and out across the side trusses
    const rcx = vb.x + vb.width / 2, rcy = vb.y + vb.height * 0.45, R = Math.min(vb.width / 2 - 42, 172), RY = vb.height * 0.45 - 52;
    const corner = [null, [.17, .13], [.83, .13], [.17, .86], [.83, .86]];
    const big = vb.width * 0.23 / 64, mid = Math.min(big * 0.8, R * 0.5 / 64);
    const lapU = t => { const u = Math.max(0, Math.min(1, (t - T.orbit) / T.lap)); return u - Math.sin(u * Math.PI * 2) / (Math.PI * 2) * 0.6; };
    const angle = (k, t) => -Math.PI / 2 + k * Math.PI * 2 / 5 + lapU(t) * Math.PI * 2;   // one full lap, back to its place
    const roarAt = T.orbit + T.lap;
    const roarEnv = t => { const u = (t - roarAt) / T.roar; return u <= 0 || u >= 1 ? 0 : u < .22 ? Math.sin(u / .22 * Math.PI / 2) : u > .78 ? Math.sin((1 - u) / .22 * Math.PI / 2) : 1; };
    // which way a beast faces on the lap: the way it is flying (it turns edge-on at the sides); the phoenix faces front
    const facing = (k, a) => k === 4 ? 1 : Math.max(-1, Math.min(1, -Math.sin(a) * 2.4));
    const onRing = (k, t) => { const a = angle(k, t); return [rcx + Math.cos(a) * R, rcy + Math.sin(a) * RY]; };
    const arrive = k => T.hit - k * T.gap;                      // phoenix first, dragon last
    const depart = k => arrive(k) - T.comet;
    const floorY = vb.y + vb.height * 0.955;
    const ease = u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    const bez = (p0, p1, p2, u) => [lerp(lerp(p0[0], p1[0], u), lerp(p1[0], p2[0], u), u), lerp(lerp(p0[1], p1[1], u), lerp(p1[1], p2[1], u), u)];

    // the ring itself: a faint line of light that the beasts ride, gone once the last one has left it
    const ringLine = svgEl('ellipse', { cx: rcx, cy: rcy, rx: R, ry: RY, stroke: '#fff0e0', 'stroke-width': 2.5, fill: 'none', 'stroke-dasharray': '3 9' }, front);
    anims.push(ringLine.animate([{ opacity: 0, strokeDashoffset: 0 }, { opacity: 0, offset: .01 }, { opacity: .55, strokeDashoffset: -60, offset: .35 },
      { opacity: .55, strokeDashoffset: -170, offset: .85 }, { opacity: 0, strokeDashoffset: -200 }],
      { duration: depart(0) + 120 - T.glide, delay: T.glide, easing: 'linear', fill: 'both' }));

    const span = T.end - T.corners, STEP = 40;
    team.forEach((c, k) => {
      // beasts on the right-hand side face left, towards the robot (the phoenix is drawn facing front)
      const flip = k === 0 || k === 4 ? 1 : (corner[k][0] > .5 ? -1 : 1);
      const home = seeds ? seeds[k] : corner[k] ? [vb.x + vb.width * corner[k][0], vb.y + vb.height * corner[k][1]] : onRing(0, T.orbit);
      const size = k ? mid : mid * 1.35;                        // the dragon leads, so it rides bigger
      const dive = targets[k % targets.length];
      const enter = seeds ? ecEnter(k) : T.corners + Math.max(0, k - 1) * 260, ENTER = 900;
      const glides = k || seeds;                                 // every beast that starts off the ring glides onto it
      // each beast's own way in
      const entrance = u => {
        // out of its shard: it rises a little and grows past full size, turning upright as it does
        if (seeds) return { p: [home[0], home[1] + 16 * (1 - ease(u))], s: big * (u < .6 ? lerp(.12, 1.15, u / .6) : lerp(1.15, 1, (u - .6) / .4)), r: lerp(k % 2 ? 70 : -70, 0, ease(u)) };
        if (k === 1) return { p: bez([home[0] - 40, vb.y - 70], [home[0] - 80, home[1] + 40], home, ease(u)), s: big, r: lerp(-30, 0, u) };   // griffin swoops down
        if (k === 2) return { p: [lerp(vb.x + vb.width + 60, home[0], 1 - Math.pow(1 - u, 2)), home[1] - Math.abs(Math.sin(u * Math.PI * 3)) * 8], s: big, r: 0 };  // pegasus gallops in
        if (k === 3) return { p: bez([home[0] + 30, floorY + 60], [home[0] + 10, home[1] - 110], home, u), s: big, r: lerp(-40, 0, u) };  // mermaid leaps up
        if (k === 4) return { p: home, s: big * (u < .5 ? lerp(.15, 1.25, u / .5) : lerp(1.25, 1, (u - .5) / .5)), r: 0 };           // phoenix bursts out
        return { p: bez([cx, cy], [cx, home[1] - 30], home, ease(u)), s: lerp(size * .3, size, u), r: 0 };                          // dragon rises off the part
      };
      const state = t => {
        const t0 = glides ? enter : T.glide, t1 = glides ? enter + ENTER : T.orbit;
        if (t < t0) return { ...entrance(0), o: 0 };
        if (t < t1) { const u = (t - t0) / (t1 - t0); return { ...entrance(u), o: Math.min(1, u * 4) }; }
        if (t >= depart(k) + T.fold) return { p: dive, s: .01, r: 0, o: 0 };
        const bob = Math.sin((t - T.corners) / 700 * Math.PI * 2 + k) * 3;
        if (glides && t < T.glide) return { p: [home[0], home[1] + bob], s: big, r: 0, o: 1 };
        if (glides && t < T.orbit) {                                  // glide from the corner onto the lap
          const u = ease((t - T.glide) / (T.orbit - T.glide)), a0 = angle(k, T.orbit), q = onRing(k, T.orbit);
          return { p: [lerp(home[0], q[0], u), lerp(home[1], q[1], u) + bob], s: lerp(big, size * (0.82 + 0.3 * (Math.sin(a0) + 1) / 2), u), r: 0, o: 1, fx: lerp(flip, facing(k, a0), u) };
        }
        const a = angle(k, t), q = onRing(k, t), fx = facing(k, a);
        const depth = 0.82 + 0.3 * (Math.sin(a) + 1) / 2;             // bigger on the near (lower) side of the lap
        const env = roarEnv(t);                                        // rears back for the roar
        const ride = { p: [q[0], q[1] + bob * (1 - env) - 6 * env], s: size * depth * (1 + 0.18 * env), r: Math.cos(a) * 12 - 18 * env * Math.sign(fx || 1), o: 1, fx };
        if (t < depart(k)) return ride;
        const u = (t - depart(k)) / T.fold;                            // folds into its comet
        return { p: [lerp(ride.p[0], dive[0], u * .2), lerp(ride.p[1], dive[1], u * .2)], s: ride.s * lerp(1.1, .25, u), r: ride.r, o: 1 - u, fx };
      };
      const frames = [];
      const times = [];
      for (let t = T.corners; t < T.end; t += STEP) times.push(t);
      for (const t of [enter, enter + ENTER, T.glide, T.orbit, roarAt, roarAt + T.roar, depart(k), depart(k) + T.fold, T.end]) times.push(t);
      [...new Set(times.map(t => Math.round(t)))].filter(t => t >= T.corners && t <= T.end).sort((a, b) => a - b).forEach(t => {
        const { p, s, r, o, fx } = state(t);
        const sx = s * (fx == null ? flip : (Math.abs(fx) < 0.02 ? 0.02 * Math.sign(fx || 1) : fx));
        frames.push({ offset: (t - T.corners) / span, opacity: +o.toFixed(3),
          transform: `translate(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px) rotate(${r.toFixed(1)}deg) scale(${sx.toFixed(3)}, ${s.toFixed(3)})` });
      });
      const beast = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, front);
      beast.style.transformBox = 'view-box'; beast.style.transformOrigin = '0px 0px'; beast.style.opacity = 0;
      const body = svgEl('g', {}, beast);
      anims.push(beast.animate(frames, { duration: span, delay: T.corners, easing: 'linear', fill: 'both' }));
      // wings beat, legs gallop, the tail swishes and the dragon sways, for as long as the beast is out
      const live = depart(k) + T.fold - T.corners;
      // and each one breathes, so it never holds perfectly still (detail pass)
      const breath = svgEl('g', {}, beast);
      beast.insertBefore(breath, body); breath.appendChild(body);
      anims.push(breath.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.05, 1.07)' }],
        { duration: 620 + k * 40, delay: T.corners, iterations: Math.max(2, Math.ceil(live / (620 + k * 40))), direction: 'alternate', easing: 'ease-in-out' }));
      for (const { limb, g } of drawBeast(body, k, ink(k), haze(k), 3.6)) {
        const target = limb.sway ? body : g;
        if (limb.sway) target.style.transformOrigin = `${limb.at[0]}px ${limb.at[1]}px`;
        const pose = limb.flap ? [`scale(1, 1)`, `scale(1, ${limb.flap})`]
          : limb.gallop ? [`skewX(${limb.gallop}deg)`, `skewX(${-limb.gallop}deg)`]
          : [`rotate(${-(limb.swish || limb.sway)}deg)`, `rotate(${limb.swish || limb.sway}deg)`];
        anims.push(target.animate(pose.map(transform => ({ transform })),
          { duration: limb.ms, delay: T.corners, iterations: Math.max(2, Math.ceil(live / limb.ms)), direction: 'alternate', easing: 'ease-in-out' }));
      }
      // the roar (upgrade): all five rear back and roar at once; lines of sound pulse out of each head, twice
      if (seeds) {
        const [hx, hy] = CM_HEAD[k];
        for (let n = 0; n < 3; n++) {
          const arc = svgEl('path', { d: `M${hx + 6 + n * 5} ${hy - 7 - n * 2} q${4 + n * 2} ${7 + n * 2} 0 ${14 + n * 4}`, stroke: ink(k), 'stroke-width': 2.4, opacity: 0 }, beast);
          arc.style.transformOrigin = `${hx}px ${hy}px`;
          for (let m = 0; m < 2; m++)
            anims.push(arc.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 0.95, transform: 'scale(1)', offset: .3 }, { opacity: 0, transform: 'scale(1.5)' }],
              { duration: 340, delay: roarAt + 140 + m * 300 + n * 50, easing: 'ease-out', fill: 'forwards' }));
        }
        // as it flies past a ceiling lamp the lamp flares in its light; as it crosses a side truss the truss catches it
        const lampXs = (opts.lamps && opts.lamps.length ? opts.lamps.map(l => l.cx) : [120, 280]).filter(x => x > vb.x + 10 && x < vb.x + vb.width - 10);
        const passes = [];
        let prev = null;
        for (let t = T.orbit; t <= roarAt; t += 20) {
          const [x, y] = onRing(k, t);
          if (prev) {
            for (const lx of lampXs) if ((prev[0] - lx) * (x - lx) <= 0 && y < rcy) passes.push({ t, x: lx, lamp: true });
            for (const tx of [rcx - 168, rcx + 168]) if ((prev[0] - tx) * (x - tx) <= 0 || (Math.abs(x - tx) < 14 && Math.abs(prev[0] - tx) >= 14)) passes.push({ t, x: tx, y, lamp: false });
          }
          prev = [x, y];
        }
        passes.forEach(({ t, x, y, lamp }) => {
          if (lamp) {
            const beam = svgEl('path', { d: `M${x - 26} 31 L${x + 26} 31 L${x + 90} 490 L${x - 90} 490 Z`, fill: haze(k), opacity: 0 }, back);
            const bulb = svgEl('rect', { x: x - 34, y: 18, width: 68, height: 16, rx: 6, fill: '#fff8e6', opacity: 0 }, back);
            bulb.style.filter = `drop-shadow(0 0 6px ${haze(k)})`;
            anims.push(bulb.animate([{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: .4, offset: .5 }, { opacity: 0 }], { duration: 620, delay: t - 60, easing: 'ease-out', fill: 'forwards' }));
            anims.push(beam.animate([{ opacity: 0 }, { opacity: .3, offset: .2 }, { opacity: .1, offset: .5 }, { opacity: 0 }], { duration: 620, delay: t - 60, easing: 'ease-out', fill: 'forwards' }));
          } else {
            const glowT = svgEl('ellipse', { cx: x, cy: y, rx: 34, ry: 70, fill: haze(k), opacity: 0 }, back);
            glowT.style.filter = 'blur(10px)';
            anims.push(glowT.animate([{ opacity: 0 }, { opacity: .55, offset: .3 }, { opacity: 0 }], { duration: 560, delay: t - 120, easing: 'ease-out', fill: 'forwards' }));
          }
        });
      }
      // the phoenix bursts out of a flame; the mermaid's leap splashes the floor
      if (k === 4) {
        const flame = svgEl('g', {}, back);
        flame.style.transformBox = 'view-box'; flame.style.transformOrigin = `${home[0]}px ${home[1] + 12}px`;
        for (const r of [-38, 0, 38]) svgEl('path', { d: `M${home[0]} ${home[1] + 12} q-12 -22 0 -52 q12 30 0 52 Z`, fill: r ? haze(4) : '#ffb060', opacity: .85, transform: `rotate(${r} ${home[0]} ${home[1] + 12})` }, flame);
        anims.push(flame.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.1)', opacity: .9, offset: .3 }, { transform: 'scale(1.5)', opacity: 0 }],
          { duration: 900, delay: enter - 80, easing: 'ease-out', fill: 'both' }));
      }
      if (k === 3 && !seeds) {
        const splash = svgEl('ellipse', { cx: home[0] + 30, cy: floorY, rx: 14, ry: 3, stroke: ink(3), 'stroke-width': 2.5, fill: 'none', 'vector-effect': 'non-scaling-stroke' }, back);
        splash.style.transformBox = 'view-box'; splash.style.transformOrigin = `${home[0] + 30}px ${floorY}px`;
        anims.push(splash.animate([{ transform: 'scale(1, 1)', opacity: 0 }, { transform: 'scale(1.3, 1.2)', opacity: .9, offset: .05 }, { transform: 'scale(4, 2)', opacity: 0 }],
          { duration: 900, delay: enter, easing: 'ease-out', fill: 'both' }));
      }
      // the comet: a bright head with a streak of the beast's colour, from where it left the ring to the part
      const from = state(depart(k)).p, A = arrive(k);
      const streak = svgEl('path', { d: `M${from[0].toFixed(1)} ${from[1].toFixed(1)} L${dive[0].toFixed(1)} ${dive[1].toFixed(1)}`, stroke: ink(k), 'stroke-width': 5, opacity: 0 }, front);
      const SL = Math.hypot(dive[0] - from[0], dive[1] - from[1]) + 1;
      streak.style.strokeDasharray = `${SL} ${SL}`;
      // the streak is drawn exactly as far as the comet has got (same keyframes as the comet below), then pulls in after it
      anims.push(streak.animate([{ strokeDashoffset: SL, opacity: 0 }, { strokeDashoffset: SL * .92, opacity: .95, offset: .2 },
        { strokeDashoffset: SL * .4, opacity: .9, offset: .7 }, { strokeDashoffset: 0, opacity: .9 }],
        { duration: T.comet, delay: depart(k) + 100, easing: 'ease-in', fill: 'backwards' }));
      anims.push(streak.animate([{ strokeDashoffset: 0, opacity: .9 }, { strokeDashoffset: -SL, opacity: .2 }],
        { duration: 320, delay: A + 100, easing: 'ease-out', fill: 'forwards' }));
      const comet = svgEl('g', {}, front);
      comet.style.transformBox = 'view-box'; comet.style.transformOrigin = '0px 0px';
      // heavier comets (Axel, 2026-12-12): a bigger head in a real glow
      const halo = svgEl('circle', { r: 17, fill: haze(k), opacity: .75 }, comet);
      halo.style.filter = 'blur(6px)';
      svgEl('circle', { r: 8, fill: ink(k) }, comet);
      svgEl('circle', { r: 3, fill: '#ffffff' }, comet);
      // sparks shed along the way: each one breaks off where the comet is and falls away from its line
      const cdx = dive[0] - from[0], cdy = dive[1] - from[1], cl = Math.hypot(cdx, cdy) || 1, nx = -cdy / cl, ny = cdx / cl;
      for (let n = 0; n < 9; n++) {
        const f = .12 + n * .09, u = f < .2 ? f / .2 * .08 : f < .7 ? .08 + (f - .2) / .5 * .52 : .6 + (f - .7) / .3 * .4;
        const sx = lerp(from[0], dive[0], u), sy = lerp(from[1], dive[1], u), side = n % 2 ? 1 : -1, far = 10 + (n * 7) % 12;
        const spark = svgEl('circle', { cx: 0, cy: 0, r: n % 3 ? 1.6 : 2.4, fill: n % 3 ? ink(k) : '#ffffff', opacity: 0 }, front);
        spark.style.transformBox = 'view-box'; spark.style.transformOrigin = '0px 0px';
        anims.push(spark.animate([{ transform: `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`, opacity: 1 },
          { transform: `translate(${(sx + nx * side * far).toFixed(1)}px, ${(sy + ny * side * far + 14).toFixed(1)}px) scale(.3)`, opacity: 0 }],
          { duration: 460, delay: depart(k) + 100 + f * T.comet, easing: 'ease-out', fill: 'forwards' }));
      }
      // and a flash on impact: a burst of light in its colour with a white core, a ring and a spray of sparks
      const flash = svgEl('circle', { cx: dive[0], cy: dive[1], r: 16, fill: haze(k), opacity: 0 }, front);
      flash.style.transformBox = 'fill-box'; flash.style.transformOrigin = 'center'; flash.style.filter = 'blur(5px)';
      anims.push(flash.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.3)', opacity: .95, offset: .2 }, { transform: 'scale(1.8)', opacity: 0 }],
        { duration: 420, delay: A + 90, easing: 'ease-out', fill: 'forwards' }));
      const flashCore = svgEl('circle', { cx: dive[0], cy: dive[1], r: 6, fill: '#ffffff', opacity: 0 }, front);
      anims.push(flashCore.animate([{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 0 }], { duration: 240, delay: A + 90, fill: 'forwards' }));
      const hitRing = svgEl('circle', { cx: dive[0], cy: dive[1], r: 10, stroke: ink(k), 'stroke-width': 2.5, fill: 'none', opacity: 0 }, front);
      hitRing.style.transformBox = 'fill-box'; hitRing.style.transformOrigin = 'center';
      anims.push(hitRing.animate([{ transform: 'scale(.4)', opacity: 1 }, { transform: 'scale(3)', opacity: 0 }], { duration: 520, delay: A + 100, easing: 'ease-out', fill: 'forwards' }));
      for (let n = 0; n < 10; n++) {
        const a = n / 10 * Math.PI * 2 + k, far = 16 + (n * 5) % 14;
        const bit = svgEl('circle', { cx: 0, cy: 0, r: n % 2 ? 1.5 : 2.2, fill: n % 3 ? ink(k) : '#ffffff', opacity: 0 }, front);
        bit.style.transformBox = 'view-box'; bit.style.transformOrigin = '0px 0px';
        anims.push(bit.animate([{ transform: `translate(${dive[0].toFixed(1)}px, ${dive[1].toFixed(1)}px)`, opacity: 1 },
          { transform: `translate(${(dive[0] + Math.cos(a) * far).toFixed(1)}px, ${(dive[1] + Math.sin(a) * far + 6).toFixed(1)}px) scale(.3)`, opacity: 0 }],
          { duration: 500, delay: A + 100, easing: 'ease-out', fill: 'forwards' }));
      }
      const cp = u => `translate(${lerp(from[0], dive[0], u).toFixed(1)}px, ${lerp(from[1], dive[1], u).toFixed(1)}px)`;
      anims.push(comet.animate([{ transform: cp(0) + ' scale(.6)', opacity: 0 }, { transform: cp(.08) + ' scale(1.2)', opacity: 1, offset: .2 },
        { transform: cp(.6) + ' scale(1)', opacity: 1, offset: .7 }, { transform: cp(1) + ' scale(.7)', opacity: 1 }],
        { duration: T.comet, delay: depart(k) + 100, easing: 'ease-in', fill: 'forwards' }));
      anims.push(comet.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 80, delay: A + 100, fill: 'forwards' }));
      // ...and it flashes into its beast as it hits
      const ghost = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, front);
      ghost.style.transformBox = 'view-box'; ghost.style.transformOrigin = '0px 0px'; ghost.style.opacity = 0;
      drawBeast(ghost, k, ink(k), haze(k), 3);
      const gp = (s, o) => ({ transform: `translate(${dive[0].toFixed(1)}px, ${(dive[1] - 6).toFixed(1)}px) scale(${(s * flip).toFixed(3)}, ${s.toFixed(3)})`, opacity: o });
      anims.push(ghost.animate(quiet ? [gp(size * .4, 0), { ...gp(size * .9, .7), offset: .25 }, gp(size * 1.1, 0)]
        : [gp(size * .5, 0), { ...gp(size * 1.45, 1), offset: .2 }, gp(size * 1.9, 0)],
        { duration: 700, delay: A + 50, easing: 'ease-out', fill: 'both' }));
    });
    // opts.quiet (Changeman rebuild): the caller draws its own ending at the joint, so no pillar, shockwave or flash
    if (quiet) return;

    // the pillar: five colour bands side by side with a white core, from floor to ceiling, behind the robot
    const pw = Math.max(60, Math.min(vb.width * 0.26, 130));
    const pillar = svgEl('g', {}, back);
    pillar.style.transformBox = 'view-box'; pillar.style.transformOrigin = `${cx}px ${floorY}px`;
    team.forEach((c, k) => svgEl('rect', { x: cx - pw / 2 + k * pw / 5, y: vb.y, width: pw / 5 + .5, height: vb.height, fill: haze(k), opacity: [.45, .75, 1, .75, .45][k] }, pillar));
    // soft white edges so the beam reads as light, not stripes
    for (const side of [-1, 1]) svgEl('rect', { x: cx + side * pw / 2 - (side < 0 ? 0 : pw * .06), y: vb.y, width: pw * .06, height: vb.height, fill: '#fffaf2', opacity: .35 }, pillar);
    svgEl('rect', { x: cx - pw * .12, y: vb.y, width: pw * .24, height: vb.height, fill: '#fffaf2' }, pillar);
    anims.push(pillar.animate([
      { transform: 'scale(.5, 0)', opacity: 0 }, { transform: 'scale(.7, 1)', opacity: .9, offset: .1 }, { transform: 'scale(1.15, 1)', opacity: .9, offset: .2 },
      { transform: 'scale(1, 1)', opacity: .75, offset: .55 }, { transform: 'scale(.2, 1)', opacity: 0 }
    ], { duration: 1100, delay: T.hit, easing: 'ease-out', fill: 'both' }));
    // a thin bright core in front, so the beam also reads through the robot
    const core = svgEl('rect', { x: cx - 3, y: vb.y, width: 6, height: vb.height, fill: '#ffffff' }, front);
    core.style.transformBox = 'view-box'; core.style.transformOrigin = `${cx}px ${cy}px`;
    anims.push(core.animate([{ transform: 'scaleX(0)', opacity: 0 }, { transform: 'scaleX(1)', opacity: .8, offset: .15 }, { transform: 'scaleX(.3)', opacity: 0 }],
      { duration: 800, delay: T.hit, easing: 'ease-out', fill: 'both' }));
    // white flash at each shoulder as the beasts hit
    targets.forEach(([x, y]) => {
      const flash = svgEl('circle', { cx: x, cy: y, r: Math.max(14, bbox.height * 1.4), fill: '#fffaf2' }, front);
      flash.style.transformBox = 'view-box'; flash.style.transformOrigin = `${x}px ${y}px`;
      anims.push(flash.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1)', opacity: .95, offset: .2 }, { transform: 'scale(1.5)', opacity: 0 }],
        { duration: 500, delay: T.hit - 40, easing: 'ease-out', fill: 'both' }));
    });
    // the shockwave: a five-colour ring from the part out past the bay's walls, and a wave along the floor both ways
    const reachOut = Math.hypot(vb.width, vb.height);
    team.forEach((c, k) => {
      const ring = svgEl('circle', { cx, cy, r: 20, stroke: ink(k), 'stroke-width': 5, fill: 'none', 'vector-effect': 'non-scaling-stroke' }, back);
      ring.style.transformBox = 'view-box'; ring.style.transformOrigin = `${cx}px ${cy}px`;
      anims.push(ring.animate([{ transform: 'scale(1)', opacity: 0 }, { transform: 'scale(1.2)', opacity: .95, offset: .03 }, { transform: `scale(${(reachOut / 20).toFixed(1)})`, opacity: 0 }],
        { duration: 1000, delay: T.hit + k * 45, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'both' }));
    });
    const floor = svgEl('ellipse', { cx, cy: floorY, rx: 20, ry: 4, stroke: '#fff0e0', 'stroke-width': 4, fill: 'none', 'vector-effect': 'non-scaling-stroke' }, back);
    floor.style.transformBox = 'view-box'; floor.style.transformOrigin = `${cx}px ${floorY}px`;
    anims.push(floor.animate([{ transform: 'scale(1, 1)', opacity: 0 }, { transform: 'scale(1.3, 1.1)', opacity: .9, offset: .03 }, { transform: `scale(${(vb.width / 30).toFixed(1)}, 2.2)`, opacity: 0 }],
      { duration: 900, delay: T.hit + 60, easing: 'ease-out', fill: 'both' }));
    // the bay lights up white for a beat, then jolts harder than the beasts' landing
    const white = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: '#fff6ec' }, back);
    anims.push(white.animate([{ opacity: 0 }, { opacity: .4, offset: .15 }, { opacity: 0 }], { duration: 700, delay: T.hit, easing: 'ease-out', fill: 'both' }));
    const jolt = [[0, 0], [-6, 3], [6, -3], [-4, 2], [4, -1], [-2, 1], [0, 0]];
    anims.push(bay.animate(jolt.map(([x, y]) => ({ transform: `translate(${x}px,${y}px)` })), { duration: 520, delay: T.hit, easing: 'linear' }));
  }

  // Changeman rebuild (Axel, 2026-12-11): the whole key is about the Earth answering, since in the team's first
  // battle the Earth itself trembles and gives them their power. Click, "heartbeat of the Earth, then light wells
  // up" (Axel picked both, in that order): three deep beats from below the bench, each one a ring of light rising
  // up the page and the crack on the globe flickering; on the third the crack bursts and the five shards of light
  // fly out of the key and sink into the ground at the bottom of the page. The page darkens, light wells up from
  // below, and from where each shard sank a column of light in its member's colour rises to the key and sets the
  // shard circling it. When all five are circling the crack blazes, the heart flashes, the marks take the team
  // colours and the dark lifts (about 6.5 s). The shards do not go back into the rim (Axel, 2026-12-11: one journey
  // from beginning to end): they keep circling the key until the flight picks them up as the part's escort, and the
  // key's rim stays empty until they come home to it at the end of the landing.
  const EC_TEAM = ['#ff3b2f', '#3b3e48', '#2f86ff', '#f4f6ff', '#ff5fa8'];   // red, black, blue, white, pink
  const EC_ANGLE = [-95, -30, 35, 145, 210];                                  // where each shard sits on the rim
  const EC_CRACK = 3, EC_HEART = 4, EC_SHARD = 5, EC_C = [120, 104], EC_R = 54;
  // Upgrade (Axel, 2026-12-12, "heartbeat without the count"): the beats come unevenly and faster and faster, not three
  // counted ones; the crack bursts on the last one. Everything after it moved 900 ms later.
  const EC = { beats: [150, 950, 1420, 1900, 2180, 2470, 2620, 2790, 2900], ripple: 1500, burstOut: 1100, dark: 3800, well: 4000, rise: 4400, stagger: 160, travel: 1150, home: 6400, end: 7500 };
  const EC_NB = EC.beats.length, ecBeatW = b => 2 * b / (EC_NB - 1);   // how strong a beat is, 0 (first) to 2 (last)
  const ecEmber = '#5a2a20';
  const ECS_SIZE = 9, ECS_TURN = 2600;   // the escort's shard size (flight), and one turn round the key in ms
  const ecOrbitAngle = (i, t) => (-90 + i * 72) * Math.PI / 180 + t / ECS_TURN * Math.PI * 2;
  let ecHover = null;                   // the five shards circling the key, handed from the click to the flight
  function ecShardPath(s) { return `M0 ${-s} L${s * 0.32} ${s * 0.1} L0 ${s * 0.45} L${-s * 0.32} ${s * 0.1} Z`; }

  async function earthClick({ rotor, face, layer }) {
    const emblem = layer(face, 'emblem');
    const kids = emblem ? Array.from(emblem.children) : [];
    if (kids.length < EC_SHARD + 5) return;
    const crack = kids[EC_CRACK], heart = kids[EC_HEART], shards = kids.slice(EC_SHARD, EC_SHARD + 5);
    // the silver face under the enamel draws the same shards in grey; hide them too, or their shapes show through
    // the empty rim while the enamel floods in (the rim stays empty until the shards come home)
    const bareEmblem = rotor.querySelector('.kt-before svg [id$="-emblem"]');
    const bareShards = bareEmblem ? Array.from(bareEmblem.children).slice(EC_SHARD, EC_SHARD + 5) : [];
    bareShards.forEach(n => { n.style.opacity = '0'; });
    const at = (node, x, y) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = `${x}px ${y}px`; return node; };
    const rim = EC_ANGLE.map(d => { const a = d * Math.PI / 180; return [EC_C[0] + Math.cos(a) * EC_R, EC_C[1] + Math.sin(a) * EC_R]; });
    at(emblem, ...EC_C); at(heart, ...EC_C);
    shards.forEach((s, i) => at(s, ...rim[i]));
    const crackFill = crack.getAttribute('fill') || '#f5a58e';
    const anims = [];
    const keep = a => { anims.push(a); return a; };
    // the crack starts closed and dim, the heart small, the shards not there yet
    keep(crack.animate([{ fill: ecEmber }, { fill: ecEmber }], { duration: 1, fill: 'forwards' }));
    keep(heart.animate([{ transform: 'scale(.35)', opacity: 0.5 }, { transform: 'scale(.35)', opacity: 0.5 }], { duration: 1, fill: 'forwards' }));
    shards.forEach(s => keep(s.animate([{ transform: 'scale(0)' }, { transform: 'scale(0)' }], { duration: 1, fill: 'forwards' })));

    const overlay = svgEl('svg', { viewBox: '0 0 240 545', 'aria-hidden': 'true' }, rotor);
    overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    const page = pageLayer();
    // the shards fly on a layer of their own, which outlives the click: the flight takes them over from it
    const hover = page ? pageLayer() : null;
    const orbits = [], ghosts = [];
    const box = rotor.getBoundingClientRect();
    const toPage = (x, y) => [box.left + box.width * x / 240, box.top + box.height * y / 545];
    const [kx, ky] = toPage(...EC_C);
    const vw = typeof innerWidth === 'number' ? innerWidth : 800, vh = typeof innerHeight === 'number' ? innerHeight : 600;
    const S = Math.max(12, Math.min(vw, vh) * 0.035);                 // a shard's length out on the page
    const keyScale = Math.max(0.05, box.width * 24 / 240 / S);        // the same shard at the key's size
    const T = (x, y, s = 1, rot = 0) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scale(${s})`;
    const pin = node => { node.style.transformBox = 'view-box'; node.style.transformOrigin = '0px 0px'; return node; };
    const blur = (node, px) => { node.style.filter = `blur(${px}px)`; return node; };
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    // a pebble, a few px across, centred on 0 0
    const pebble = (sz, fill, parent) => pin(svgEl('path', { d: `M${-sz} 0 L${-sz * .3} ${-sz * .8} L${sz * .7} ${-sz * .5} L${sz} ${sz * .3} L0 ${sz * .8} Z`, fill, opacity: 0 }, parent));
    // thrown from x, y: up h and across dx, falling back past where it started
    const toss = (node, x, y, dx, h, ms, delay, fall = 30) => {
      const f = [];
      for (let n = 0; n <= 8; n++) {
        const u = n / 8, yy = y - (4 * h * u * (1 - u)) + fall * u * u;
        f.push({ offset: u, opacity: u > .85 ? (1 - u) / .15 : 1, transform: T(x + dx * u, yy, 1, dx * u * 4) });
      }
      return keep(node.animate(f, { duration: ms, delay, easing: 'linear', fill: 'forwards' }));
    };
    // Everything that waits for its turn starts hidden by its own attributes and only holds its last frame
    // (fill forwards), so a later animation on the same node never takes over before it starts.
    try {
      // Detail pass (Axel, 2026-12-12, "deeper heartbeat"): the crack grows a little with every beat, a set of finer
      // cracks branching off its arms each time; they blaze with it at the end.
      const branchG = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, overlay);
      EC.beats.forEach((t, b) => {
        if (b % 2) return;                                           // it grows on every other beat
        const gi = b / 2, gn = Math.floor((EC_NB - 1) / 2);
        EC_ANGLE.forEach((deg, i) => {
          const a = deg * Math.PI / 180, side = (i + b) % 2 ? 1 : -1, f = 0.32 + 0.48 * gi / Math.max(1, gn);
          const bx = EC_C[0] + Math.cos(a) * 52 * f, by = EC_C[1] + Math.sin(a) * 52 * f;
          const a1 = a + side * (0.65 + 0.05 * gi), L = 7 + gi * 2 + (i % 2) * 2, a2 = a1 + side * 0.35;
          const mx = bx + Math.cos(a1) * L * 0.55, my = by + Math.sin(a1) * L * 0.55;
          const d = `M${bx.toFixed(1)} ${by.toFixed(1)} L${mx.toFixed(1)} ${my.toFixed(1)} L${(mx + Math.cos(a2) * L * 0.5).toFixed(1)} ${(my + Math.sin(a2) * L * 0.5).toFixed(1)}`;
          [[3.6, 1.4], [1.5, 0]].forEach(([w, bl]) => {
            const br = svgEl('path', { d, stroke: bl ? crackFill : ecEmber, 'stroke-width': w, opacity: bl ? 0.7 : 1, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, branchG);
            if (bl) blur(br, bl);
            keep(br.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 260, delay: t + 30, easing: 'ease-out', fill: 'forwards' }));
            if (!bl) EC.beats.slice(b).forEach(tb => keep(br.animate([{ stroke: ecEmber }, { stroke: crackFill, offset: .2 }, { stroke: ecEmber }], { duration: 520, delay: tb, easing: 'ease-out' })));
            keep(br.animate([{ stroke: bl ? crackFill : ecEmber }, { stroke: '#ffffff', offset: .25 }, { stroke: crackFill }], { duration: 900, delay: EC.home, easing: 'ease-out', fill: 'forwards' }));
            keep(br.animate([{ opacity: bl ? 0.7 : 1 }, { opacity: 0 }], { duration: 500, delay: EC.end - 520, fill: 'forwards' }));
          });
        });
      });
      // 1. The Earth's heartbeat, uneven and quickening, each beat stronger than the last.
      EC.beats.forEach((t, b) => {
        const w = ecBeatW(b), k = 1 + w * 0.5, last = b === EC_NB - 1;
        keep(emblem.animate([{ transform: 'scale(1)' }, { transform: `scale(${1 + 0.05 * k})`, offset: 0.25 }, { transform: 'scale(1)' }],
          { duration: 360, delay: t, easing: 'ease-out' }));
        keep(crack.animate([{ fill: ecEmber }, { fill: last ? '#ffffff' : crackFill, offset: 0.2 }, { fill: ecEmber }],
          { duration: 520, delay: t, easing: 'ease-out' }));
        if (page) {
          // a ring of light rising up the page from below the bench
          const cy = vh + 40, reach = Math.hypot(Math.max(kx, vw - kx), cy) + 30;
          // each beat throws up dust and pebbles from under the bench, more with every beat (detail pass)
          for (let n = 0, many = Math.round(3 + 4 * w); n < many; n++) {
            const peb = pebble(2 + rnd() * 2.5 + w, n % 3 ? '#6b4a3a' : (n % 2 ? '#F18D70' : '#a8705a'), page);
            toss(peb, kx + (rnd() - 0.5) * (90 + 70 * w), vh + 6, (rnd() - 0.5) * (60 + 40 * w), (70 + 80 * w) * (0.5 + rnd() * 0.7), 900 + 150 * w, t + 30 + rnd() * 90, 40);
          }
          for (let n = 0, puffs = b % 2 ? 0 : 1 + Math.round(w * 0.6); n < puffs; n++) {
            const puff = blur(pin(svgEl('ellipse', { rx: 44 + 18 * w, ry: 16 + 4 * w, fill: n % 2 ? '#8a6250' : '#b07a62', opacity: 0 }, page)), 8);
            const px = kx + (n - (puffs - 1) / 2) * (50 + 10 * w);
            keep(puff.animate([{ opacity: 0, transform: T(px, vh, 0.3) }, { opacity: 0.3 + 0.12 * w, transform: T(px, vh - 10, 1), offset: 0.3 }, { opacity: 0, transform: T(px, vh - 40 - 20 * w, 1.6) }],
              { duration: 1300, delay: t + 20 + n * 60, easing: 'ease-out', fill: 'forwards' }));
          }
          [['#F18D70', 3 + 2.5 * w, 0.9], ['#fff3e6', 1.2 + w, 0.7]].forEach(([c, sw, o], n) => {
            const ring = pin(svgEl('circle', { r: reach, fill: 'none', stroke: c, 'stroke-width': sw, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, page));
            if (!n) ring.style.filter = 'drop-shadow(0 0 6px #F18D70)';   // a real glow
            const seen = (o * (0.4 + 0.3 * w)).toFixed(2);   // the first beats are faint, the last full strength
            keep(ring.animate([{ opacity: 0, transform: T(kx, cy, 0.02) }, { opacity: seen, transform: T(kx, cy, 0.12), offset: 0.08 }, { opacity: seen, transform: T(kx, cy, 0.55), offset: 0.55 }, { opacity: 0, transform: T(kx, cy, 1) }],
              { duration: EC.ripple, delay: t + n * 60, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' }));
          });
        }
      });

      // 2. On the last beat the crack bursts and the five shards fly out of the key and sink into the ground.
      const out = EC.beats[EC_NB - 1] + 120;
      // each shard sinks in its own fifth of the ground, ordered left to right by which side of the globe it sits on,
      // so no two columns rise in the same place and none rises straight up through the key
      const order = EC_ANGLE.map((d, i) => [Math.cos(d * Math.PI / 180), i]).sort((a, b) => a[0] - b[0]).map(([, i]) => i);
      const ground = [];
      order.forEach((i, slot) => { ground[i] = vw * (0.1 + 0.2 * slot); });
      if (hover) EC_ANGLE.forEach((d, i) => {
        const a = d * Math.PI / 180, [rx, ry] = toPage(...rim[i]);
        const ox = rx + Math.cos(a) * Math.min(vw, vh) * 0.16, oy = ry + Math.sin(a) * Math.min(vw, vh) * 0.16;
        const gx = ground[i], gy = vh - 6;
        const g = pin(svgEl('g', { opacity: 0 }, hover));
        const tint = i === 1 ? '#d7dbe4' : EC_TEAM[i];
        const body = svgEl('path', { d: ecShardPath(S), fill: EC_TEAM[i], stroke: i === 1 ? '#e8ecf4' : '#fff6dc', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, g);
        body.style.filter = `drop-shadow(0 0 ${(S * 0.35).toFixed(1)}px ${tint})`;   // a real glow
        // the glint it catches each time it swings round the near side of its ring (living orbit)
        const glintSz = S * 0.9;
        const glint = svgEl('path', { d: `M0 ${-glintSz} L${glintSz * .18} ${-glintSz * .18} L${glintSz} 0 L${glintSz * .18} ${glintSz * .18} L0 ${glintSz} L${-glintSz * .18} ${glintSz * .18} L${-glintSz} 0 L${-glintSz * .18} ${-glintSz * .18} Z`, fill: '#ffffff', opacity: 0 }, g);
        ghosts.push({ g, gx, gy, glint, tint });
        // shards crash in (detail pass): each tumbles out trailing its colour and shedding sparks
        const route = [[rx, ry], [ox, oy], [gx, gy - S * 0.6]];
        const l1 = Math.hypot(ox - rx, oy - ry), l2 = Math.hypot(gx - ox, gy - S * 0.6 - oy), tl = l1 + l2 || 1;
        const tr = svgEl('path', { d: `M${route.map(q => q.map(v => v.toFixed(1)).join(' ')).join(' L')}`, fill: 'none', stroke: tint, 'stroke-width': S * 0.35, 'stroke-linecap': 'round',
          opacity: 0, pathLength: 100, 'stroke-dasharray': '26 200', 'stroke-dashoffset': 26 }, page);
        tr.style.filter = `drop-shadow(0 0 4px ${tint})`;
        const sh = 100 * l1 / tl;
        keep(tr.animate([{ strokeDashoffset: 26, opacity: 0.9 }, { strokeDashoffset: 26 - sh, opacity: 0.9, offset: 0.3 }, { strokeDashoffset: -74, opacity: 0.7, offset: 0.85 }, { strokeDashoffset: -100, opacity: 0 }],
          { duration: EC.burstOut, delay: out + i * 40, easing: 'cubic-bezier(.3,.1,.5,1)', fill: 'forwards' }));
        for (let n = 0; n < 8; n++) {
          const u = 0.08 + n * 0.1, [ax, ay] = u < 0.3 ? [rx + (ox - rx) * u / 0.3, ry + (oy - ry) * u / 0.3] : [ox + (gx - ox) * (u - 0.3) / 0.55, oy + (gy - S * 0.6 - oy) * Math.min(1, (u - 0.3) / 0.55)];
          const sp = pin(svgEl('circle', { r: n % 3 ? 1.6 : 2.4, fill: n % 3 ? tint : '#fff6dc', opacity: 0 }, page));
          const dx = (rnd() - 0.5) * 50, dy = (rnd() - 0.2) * 40;
          keep(sp.animate([{ opacity: 1, transform: T(ax, ay) }, { opacity: 0, transform: T(ax + dx, ay + dy + 20, 0.3) }], { duration: 520, delay: out + i * 40 + EC.burstOut * u, easing: 'ease-out', fill: 'forwards' }));
        }
        // and where it sinks, dirt sprays up and a glow stays in the ground until its column comes for it
        const hit = out + i * 40 + EC.burstOut * 0.88;
        for (let n = 0; n < 10; n++) {
          const clod = pebble(1.8 + rnd() * 2.6, n % 4 ? '#5c3a2c' : tint, page);
          toss(clod, gx + (rnd() - 0.5) * 8, gy, (rnd() - 0.5) * 90, 30 + rnd() * 50, 700 + rnd() * 250, hit + rnd() * 60, 10);
        }
        const crater = blur(pin(svgEl('ellipse', { rx: S * 1.6, ry: S * 0.45, fill: tint, opacity: 0 }, page)), 4);
        const lift = EC.rise + i * EC.stagger;
        keep(crater.animate([{ opacity: 0, transform: T(gx, gy, 0.3) }, { opacity: 0.9, transform: T(gx, gy, 1.2), offset: 0.08 }, { opacity: 0.45, transform: T(gx, gy, 1), offset: 0.3 },
          { opacity: 0.6, transform: T(gx, gy, 1.05), offset: 0.95 }, { opacity: 0, transform: T(gx, gy, 1.4) }],
          { duration: Math.max(400, lift + 200 - hit), delay: hit, easing: 'ease-out', fill: 'forwards' }));
        const r1 = d + 90, r2 = 180;   // tip outward, then tip down into the ground
        keep(g.animate([{ opacity: 1, transform: T(rx, ry, keyScale, r1) }, { opacity: 1, transform: T(ox, oy, 1.2, r1), offset: 0.3 },
          { opacity: 1, transform: T(gx, gy - S * 0.6, 1, r2), offset: 0.85 }, { opacity: 0, transform: T(gx, gy + S * 0.4, 0.6, r2) }],
          { duration: EC.burstOut, delay: out + i * 40, easing: 'cubic-bezier(.3,.1,.5,1)', fill: 'forwards' }));
        // where it sinks, a small ring in its colour spreads along the ground
        const dust = pin(svgEl('ellipse', { rx: S * 2.4, ry: S * 0.5, fill: 'none', stroke: i === 1 ? '#c9ced8' : EC_TEAM[i], 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, page));
        keep(dust.animate([{ opacity: 0.9, transform: T(gx, gy, 0.1) }, { opacity: 0, transform: T(gx, gy, 1) }],
          { duration: 600, delay: out + i * 40 + EC.burstOut * 0.9, easing: 'ease-out', fill: 'forwards' }));
      });
      const flare = at(svgEl('circle', { cx: EC_C[0], cy: EC_C[1], r: 50, fill: '#fff3e6', opacity: 0 }, overlay), ...EC_C);
      keep(flare.animate([{ opacity: 0.9, transform: 'scale(.2)' }, { opacity: 0, transform: 'scale(1.3)' }], { duration: 420, delay: out, easing: 'ease-out', fill: 'forwards' }));

      // 3. The dark, and light welling up from below: a warm glow rises from the bottom of the page and, from where
      //    each shard sank, a column of light in its member's colour rises into the key and carries the shard home.
      if (page) {
        const hole = Math.max(40, box.width * 0.62);
        const dark = svgEl('path', { d: `M0 0 H${vw} V${vh} H0 Z M${(kx - hole).toFixed(1)} ${ky.toFixed(1)} a${hole.toFixed(1)} ${hole.toFixed(1)} 0 1 0 ${(2 * hole).toFixed(1)} 0 a${hole.toFixed(1)} ${hole.toFixed(1)} 0 1 0 ${(-2 * hole).toFixed(1)} 0 Z`,
          'fill-rule': 'evenodd', fill: '#05070f', opacity: 0 }, page);
        keep(dark.animate([{ opacity: 0 }, { opacity: 0.62, offset: 500 / (EC.end - EC.dark) }, { opacity: 0.62, offset: (EC.home + 200 - EC.dark) / (EC.end - EC.dark) }, { opacity: 0 }],
          { duration: EC.end - EC.dark, delay: EC.dark, easing: 'ease-in-out', fill: 'forwards' }));
        const gid = randomId('cm-well-');
        const defs = svgEl('defs', {}, page);
        const grad = svgEl('linearGradient', { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
        svgEl('stop', { offset: 0, 'stop-color': '#F18D70', 'stop-opacity': 0 }, grad);
        svgEl('stop', { offset: 0.6, 'stop-color': '#F18D70', 'stop-opacity': 0.28 }, grad);
        svgEl('stop', { offset: 1, 'stop-color': '#ffd9b8', 'stop-opacity': 0.55 }, grad);
        const well = pin(svgEl('rect', { x: 0, y: 0, width: vw, height: vh * 0.55, fill: `url(#${gid})`, opacity: 0 }, page));
        keep(well.animate([{ opacity: 0, transform: `translate(0px, ${vh.toFixed(1)}px)` }, { opacity: 1, transform: `translate(0px, ${(vh * 0.62).toFixed(1)}px)`, offset: 0.45 },
          { opacity: 1, transform: `translate(0px, ${(vh * 0.5).toFixed(1)}px)`, offset: 0.8 }, { opacity: 0, transform: `translate(0px, ${(vh * 0.5).toFixed(1)}px)` }],
          { duration: EC.home + 600 - EC.well, delay: EC.well, easing: 'ease-out', fill: 'forwards' }));

        // Upgrade (Axel, 2026-12-12, "beasts behind the key"): as each shard starts circling, the faint giant outline of
        // its beast looms out of the dark round the key, alive (it breathes, beats its wings, gallops, swishes), flares
        // when the crack blazes and fades with the dark. Out past the clear circle round the key, facing it.
        const loomS = Math.max(0.9, Math.min(vw, vh) * 0.21 / 64), loomR = hole + 64 * loomS * 0.62 + 6;
        CM_TEAM.forEach((c, i) => {
          const a = EC_ANGLE[i] * Math.PI / 180, pad = 34 * loomS;
          const lx = Math.max(pad, Math.min(vw - pad, kx + Math.cos(a) * loomR)), ly = Math.max(pad, Math.min(vh - pad, ky + Math.sin(a) * loomR * 0.85));
          const flip = i === 4 ? 1 : (lx < kx ? 1 : -1);
          const show = EC.rise + i * EC.stagger + EC.travel * 0.55, life = EC.end - 60 - show;
          const g = pin(svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0 }, page));
          const breath = svgEl('g', {}, g), body = svgEl('g', {}, breath);
          const ink = i === 1 ? '#d9dae2' : c.core, haze = i === 1 ? '#8a8aa6' : c.glow;
          const at0 = (s, o) => ({ opacity: o, transform: `translate(${lx.toFixed(1)}px, ${ly.toFixed(1)}px) scale(${(s * flip).toFixed(3)}, ${s.toFixed(3)})` });
          const lf = ms => ms / life;
          keep(g.animate([at0(loomS * 0.82, 0), { ...at0(loomS, 0.3), offset: lf(700) }, { ...at0(loomS, 0.3), offset: lf(EC.home - show) },
            { ...at0(loomS * 1.06, 0.62), offset: lf(EC.home + 180 - show) }, { ...at0(loomS * 1.04, 0.4), offset: lf(EC.home + 700 - show) }, at0(loomS * 1.1, 0)],
            { duration: life, delay: show, easing: 'ease-in-out', fill: 'forwards' }));
          keep(breath.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.04, 1.06)' }],
            { duration: 760 + i * 50, delay: show, iterations: Math.max(2, Math.ceil(life / (760 + i * 50))), direction: 'alternate', easing: 'ease-in-out' }));
          for (const { limb, g: lg } of drawBeast(body, i, ink, haze, 2.6)) {
            const target = limb.sway ? body : lg;
            if (limb.sway) target.style.transformOrigin = `${limb.at[0]}px ${limb.at[1]}px`;
            const ms = limb.ms * 1.6;   // slower: they are huge
            const pose = limb.flap ? ['scale(1, 1)', `scale(1, ${limb.flap})`]
              : limb.gallop ? [`skewX(${limb.gallop}deg)`, `skewX(${-limb.gallop}deg)`]
              : [`rotate(${-(limb.swish || limb.sway)}deg)`, `rotate(${limb.swish || limb.sway}deg)`];
            keep(target.animate(pose.map(transform => ({ transform })), { duration: ms, delay: show, iterations: Math.max(2, Math.ceil(life / ms)), direction: 'alternate', easing: 'ease-in-out' }));
          }
        });

        const columns = svgEl('g', { fill: 'none', 'stroke-linecap': 'round' }, page);
        // where they circle: an oval round the whole shield, just clear of its edge, the five evenly spaced and
        // turning together (each one joins it at the angle its place on it has reached when it arrives)
        const sc = box.width / 240, [ocx, ocy] = toPage(120, 128), orx = 106 * sc + 14, ory = 128 * sc + 14, small = ECS_SIZE / S;
        // living orbit (detail pass): the oval leans, its lower side is the near side, where a shard passes bigger and
        // bright with a glint; on the far side it shrinks and dims as if behind the key
        const TILT = -14 * Math.PI / 180, ct = Math.cos(TILT), st = Math.sin(TILT);
        const onOval = a => { const ux = Math.cos(a) * orx, uy = Math.sin(a) * ory; return [ocx + ux * ct - uy * st, ocy + ux * st + uy * ct]; };
        const heading = a => Math.atan2(Math.cos(a) * ory, -Math.sin(a) * orx) + TILT;   // the way round, at angle a
        const near = a => (Math.sin(a) + 1) / 2;                                          // 1 at the front, 0 at the back
        const depthScale = a => 0.74 + 0.4 * near(a), depthOpacity = a => 0.42 + 0.58 * near(a);
        ghosts.forEach(({ g, gx }, i) => {
          const start = EC.rise + i * EC.stagger, arrive = start + EC.travel;
          const th = ecOrbitAngle(i, arrive - EC.rise), [ex, ey] = onOval(th), hd = heading(th);
          // it comes up out of the ground and swings onto the oval along it, already moving the way the oval turns
          const hook = Math.max(60, Math.min(vw, vh) * 0.22), tx = Math.cos(hd), ty = Math.sin(hd);
          const p0 = [gx, vh + 20], p1 = [gx, (vh + ey) * 0.5], p2 = [ex - tx * hook, ey - ty * hook], p3 = [ex, ey];
          const d = `M${p0.map(v => v.toFixed(1)).join(' ')} C${[...p1, ...p2, ...p3].map(v => v.toFixed(1)).join(' ')}`;
          const draw = (attrs) => {
            const c = svgEl('path', Object.assign({ d, pathLength: 100, 'stroke-dasharray': '100 100', 'stroke-dashoffset': 100 }, attrs), columns);
            keep(c.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: EC.travel, delay: start, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }));
            keep(c.animate([{ opacity: attrs.opacity }, { opacity: 0 }], { duration: 700, delay: EC.home + 100, fill: 'forwards' }));
          };
          // columns from the ground (detail pass): a glowing split opens along the ground first, flickering at its base,
          // and motes of light rise out of it with the column
          const tint = ghosts[i].tint;
          for (const dir of [-1, 1]) {
            let sd = `M${gx.toFixed(1)} ${(vh - 3).toFixed(1)}`;
            for (let n = 1; n <= 4; n++) sd += ` L${(gx + dir * n * 9).toFixed(1)} ${(vh - 3 + (n % 2 ? -3 : 1)).toFixed(1)}`;
            [[6, 0.8, 3], [2, 1, 0]].forEach(([w, o, bl]) => {
              const split = svgEl('path', { d: sd, fill: 'none', stroke: bl ? tint : '#fff6dc', 'stroke-width': w, 'stroke-linecap': 'round', opacity: 0, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, columns);
              if (bl) blur(split, bl);
              keep(split.animate([{ strokeDashoffset: 1, opacity: o }, { strokeDashoffset: 0, opacity: o }], { duration: 300, delay: start - 320, easing: 'ease-out', fill: 'forwards' }));
              keep(split.animate([{ opacity: o }, { opacity: 0 }], { duration: 700, delay: EC.home + 100, fill: 'forwards' }));
            });
          }
          const base = blur(pin(svgEl('ellipse', { rx: 26, ry: 9, fill: tint, opacity: 0 }, columns)), 5);
          const flick = [];
          for (let n = 0; n <= 14; n++) flick.push({ offset: n / 14, opacity: n === 0 || n === 14 ? 0 : (0.45 + ((n * 37) % 10) / 22).toFixed(2), transform: T(gx, vh - 3, 0.9 + ((n * 53) % 10) / 40) });
          keep(base.animate(flick, { duration: EC.home + 800 - (start - 320), delay: start - 320, easing: 'linear', fill: 'forwards' }));
          for (let n = 0; n < 10; n++) {
            const mote = pin(svgEl('circle', { r: 1.2 + rnd() * 1.6, fill: n % 3 ? tint : '#fff6dc', opacity: 0 }, columns));
            const mx = gx + (rnd() - 0.5) * 34, rise = 110 + rnd() * 160;
            keep(mote.animate([{ opacity: 0, transform: T(mx, vh - 4) }, { opacity: 1, transform: T(mx + (rnd() - 0.5) * 10, vh - 4 - rise * 0.3), offset: 0.3 }, { opacity: 0, transform: T(mx + (rnd() - 0.5) * 24, vh - 4 - rise) }],
              { duration: 1300 + rnd() * 500, delay: start - 200 + n * 90, easing: 'ease-out', fill: 'forwards' }));
          }
          const wide = svgEl('path', { d, stroke: i === 1 ? '#d7dbe4' : EC_TEAM[i], 'stroke-width': 20, opacity: 0.7, pathLength: 100, 'stroke-dasharray': '100 100', 'stroke-dashoffset': 100 }, columns);
          blur(wide, 7);   // a real glow round the column
          keep(wide.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: EC.travel, delay: start, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }));
          keep(wide.animate([{ opacity: 0.7 }, { opacity: 0 }], { duration: 700, delay: EC.home + 100, fill: 'forwards' }));
          draw({ stroke: EC_TEAM[i], 'stroke-width': 4.5, opacity: 0.95 });
          if (i === 1) draw({ stroke: '#e8ecf4', 'stroke-width': 1.2, opacity: 0.8 });
          // the shard rides the head of its column, tip first, shrinking to the escort's size; it eases out of the
          // ground and is still moving when it reaches the ring, so it carries straight on round it
          const B = t => { const u = 1 - t; return [0, 1].map(k => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]); };
          const frames = [];
          for (let n = 0; n <= 16; n++) {
            const t = n / 16, ease = 1.5 * t * t - 0.5 * t * t * t;
            const [x, y] = B(ease), [x2, y2] = B(Math.min(1, ease + 0.02)), [x0, y0] = B(Math.max(0, ease - 0.02));
            const rot = (n === 16 ? hd : Math.atan2(y2 - y0, x2 - x0)) * 180 / Math.PI + 90;
            frames.push({ offset: t, opacity: +(1 + (depthOpacity(th) - 1) * t).toFixed(3), transform: T(x, y, 1 + (small * depthScale(th) - 1) * Math.pow(t, 1.5), rot) });
          }
          keep(g.animate(frames, { duration: EC.travel, delay: start, easing: 'linear', fill: 'forwards' }));
          // then it circles the key (made after the ride, so it takes over from the ride's last frame)
          const turn = [];
          for (let n = 0; n <= 24; n++) {
            const a = th + n / 24 * Math.PI * 2, [x, y] = onOval(a);
            let r = heading(a) * 180 / Math.PI + 90;
            while (turn.length && r < turn[turn.length - 1].rot - 180) r += 360;   // keep turning the same way
            turn.push({ offset: n / 24, opacity: +depthOpacity(a).toFixed(3), rot: r, transform: T(x, y, small * depthScale(a), r) });
          }
          turn.forEach(f => { delete f.rot; });
          orbits.push(g.animate(turn, { duration: ECS_TURN, delay: arrive, iterations: Infinity, easing: 'linear' }));
          // the glint flares as it passes the very front of the ring
          let f0 = (((Math.PI / 2 - th) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) / (Math.PI * 2);
          f0 = Math.min(0.92, Math.max(0.08, f0));
          const gl = ghosts[i].glint;
          gl.style.transformBox = 'fill-box'; gl.style.transformOrigin = 'center';
          orbits.push(gl.animate([{ opacity: 0, transform: 'scale(.2) rotate(0deg)' }, { opacity: 0, transform: 'scale(.2) rotate(0deg)', offset: f0 - 0.07 },
            { opacity: 1, transform: 'scale(1) rotate(45deg)', offset: f0 }, { opacity: 0, transform: 'scale(.2) rotate(90deg)', offset: f0 + 0.07 }, { opacity: 0, transform: 'scale(.2) rotate(90deg)' }],
            { duration: ECS_TURN, delay: arrive, iterations: Infinity, easing: 'linear' }));
          // the crack answers each one as it arrives
          keep(crack.animate([{ fill: ecEmber }, { fill: crackFill, offset: 0.3 }, { fill: ecEmber }], { duration: 500, delay: arrive }));
        });
      } else {
        shards.forEach((s, i) => keep(s.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.7)', offset: 0.35 }, { transform: 'scale(1)' }],
          { duration: 460, delay: EC.rise + i * EC.stagger + EC.travel, easing: 'ease-out', fill: 'forwards' })));
      }

      // 4. All five circling: the crack blazes white and settles hot, the heart flashes, the marks take the team colours.
      keep(crack.animate([{ fill: ecEmber }, { fill: '#ffffff', offset: 0.25 }, { fill: crackFill }], { duration: 900, delay: EC.home, easing: 'ease-out', fill: 'forwards' }));
      keep(heart.animate([{ transform: 'scale(.35)', opacity: 0.5 }, { transform: 'scale(2.2)', opacity: 1, offset: 0.3 }, { transform: 'scale(1)', opacity: 1 }],
        { duration: 900, delay: EC.home, easing: 'ease-out', fill: 'forwards' }));
      keep(emblem.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.1)', offset: 0.25 }, { transform: 'scale(1)' }], { duration: 500, delay: EC.home, easing: 'ease-out' }));
      // crack blazes hot (detail pass): sparks pour out along its arms, it glows hot, and heat shimmers up off the key
      const hot = blur(at(svgEl('circle', { cx: EC_C[0], cy: EC_C[1], r: 46, fill: crackFill, opacity: 0 }, overlay), ...EC_C), 10);
      keep(hot.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 0.75, transform: 'scale(1.1)', offset: 0.15 }, { opacity: 0.4, transform: 'scale(1)', offset: 0.6 }, { opacity: 0 }],
        { duration: EC.end - EC.home, delay: EC.home, easing: 'ease-out', fill: 'forwards' }));
      for (let n = 0; n < 30; n++) {
        const arm = EC_ANGLE[n % 5] * Math.PI / 180 + (rnd() - 0.5) * 0.5, r0 = 52 * (0.2 + rnd() * 0.7), far = 30 + rnd() * 50;
        const x0 = EC_C[0] + Math.cos(arm) * r0, y0 = EC_C[1] + Math.sin(arm) * r0;
        const sp = pin(svgEl('circle', { r: n % 4 ? 1.5 : 2.4, fill: ['#ffffff', '#ffe8a8', crackFill][n % 3], opacity: 0 }, overlay));
        keep(sp.animate([{ opacity: 1, transform: T(x0, y0) }, { opacity: 1, transform: T(x0 + Math.cos(arm) * far * 0.6, y0 + Math.sin(arm) * far * 0.6 - 6), offset: 0.5 },
          { opacity: 0, transform: T(x0 + Math.cos(arm) * far, y0 + Math.sin(arm) * far + 18, 0.4) }], { duration: 650 + rnd() * 400, delay: EC.home + rnd() * 260, easing: 'ease-out', fill: 'forwards' }));
      }
      for (let n = 0; n < 5; n++) {
        const wx = EC_C[0] + (n - 2) * 14, wisp = blur(pin(svgEl('ellipse', { rx: 9, ry: 22, fill: n % 2 ? '#ffd9b8' : '#fff3e6', opacity: 0 }, overlay)), 4);
        const wf = [];
        for (let m = 0; m <= 6; m++) wf.push({ offset: m / 6, opacity: m === 0 || m === 6 ? 0 : 0.28, transform: T(wx + Math.sin(m * 1.9 + n) * 6, EC_C[1] - 20 - m * 14, 1 + m * 0.08) });
        keep(wisp.animate(wf, { duration: 1300, delay: EC.home + 150 + n * 120, easing: 'linear', fill: 'forwards' }));
      }
      const blaze = at(svgEl('circle', { cx: EC_C[0], cy: EC_C[1], r: 70, fill: '#fff6dc', opacity: 0 }, overlay), ...EC_C);
      keep(blaze.animate([{ opacity: 0.95, transform: 'scale(.1)' }, { opacity: 0, transform: 'scale(1.6)' }], { duration: 560, delay: EC.home, easing: 'ease-out', fill: 'forwards' }));
      const marks = Array.from((layer(face, 'marks') || { children: [] }).children);
      marks.forEach((mark, m) => {
        at(mark, +mark.getAttribute('cx') || 120, +mark.getAttribute('cy') || 192);
        keep(mark.animate([{ fill: EC_TEAM[m % 5], transform: 'scale(1.4)' }, { fill: EC_TEAM[m % 5], transform: 'scale(1)', offset: 0.6 }],
          { duration: 1000, delay: EC.home + 100 + m * 60, easing: 'ease-out' }));
      });
      if (page) {
        // the light that rose through the ground leaves the key as one ring across the page
        const reach = Math.hypot(Math.max(kx, vw - kx), Math.max(ky, vh - ky)) + 24;
        [['#F18D70', 6, 0], ['#ffffff', 2, 50]].forEach(([c, w, delay]) => {
          const ring = pin(svgEl('circle', { r: reach, fill: 'none', stroke: c, 'stroke-width': w, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, page));
          keep(ring.animate([{ opacity: 0, transform: T(kx, ky, 0.02) }, { opacity: 1, transform: T(kx, ky, 0.06), offset: 0.05 }, { opacity: 0, transform: T(kx, ky, 1) }],
            { duration: 1000, delay: EC.home + 80 + delay, easing: 'cubic-bezier(.15,.6,.3,1)', fill: 'forwards' }));
        });
      }
      await Promise.all(anims.filter(a => a.playState !== 'idle').map(a => a.finished.catch(() => {})));
    } finally {
      // leave the emblem and marks as the key draws them, except the rim: its shards are out circling the key
      [emblem, crack, heart, ...shards, ...Array.from((layer(face, 'marks') || { children: [] }).children)].forEach(n => n.getAnimations && n.getAnimations().forEach(a => a.cancel()));
      overlay.remove();
      if (page) page.remove();
      if (!hover) bareShards.forEach(n => { n.style.opacity = ''; });
      if (hover) {
        shards.forEach(s => { s.style.opacity = '0'; });
        const mine = { layer: hover, shards: ghosts.map(h => h.g), orbits };
        ecHover = mine;
        // if no flight comes to take them (a key shown on its own), they fade after a while and the rim fills again
        mine.fade = hover.animate([{ opacity: 1 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], { duration: 12000, fill: 'forwards' });
        mine.fade.finished.then(() => {
          if (ecHover !== mine) return;
          ecHover = null; orbits.forEach(a => a.cancel()); hover.remove();
          shards.forEach(s => { s.style.opacity = ''; });
          bareShards.forEach(n => { n.style.opacity = ''; });
        }, () => {});
      }
    }
  }

  // Changeman flight (Axel, 2026-12-11, "Earth carries it" + "shard escort" together): the part sinks through the
  // bench floor and the Earth carries it underground, a coral seam opening along the ground behind it, while the
  // five shards skim the surface above it. Under the robot the ground glows and a column of coral light rises to the
  // slot; the part comes up on it with the five shards spiralling round it, each leaving a trail in its member's
  // colour. Three hops of SentaiInstall (dash, with a hold before the second and third): sink, travel, rise. The five
  // shards are the ones the click left circling the key: they peel off it and join the part as it lifts.
  // (a function, so the themes table at the top of the file can use it before this point)
  function earthFlight() { return { duration: 6000, dash: true, rest: 0.32, path: earthPath, trail: earthCarry, land: earthLand }; }
  let ecJourney = null, ecHandoff = null;
  function earthPath({ stage, start, slot }) {
    const h = stage.getBoundingClientRect().height;
    const ground = Math.max(start.y, slot.y) + Math.max(24, (h - Math.max(start.y, slot.y)) * 0.75);
    ecJourney = { start, slot, ground };
    return [{ x: start.x, y: ground }, { x: slot.x, y: ground }];
  }
  function earthCarry({ overlay, pieces, stage, duration }) {
    const j = ecJourney;
    ecJourney = null;
    if (!j) return null;
    const seg = duration / 3, rest = earthFlight().rest;
    const riseAt = (2 + rest) / 3;                                   // share of the flight when the part starts to rise
    // the part fades as it goes into the ground and comes back as it rises out of it
    const fades = pieces.map(p => p.animate([{ opacity: 1 }, { opacity: 1, offset: 0.15 }, { opacity: 0, offset: 0.28 },
      { opacity: 0, offset: riseAt + 0.012 }, { opacity: 1, offset: riseAt + 0.035 }, { opacity: 1 }], { duration, easing: 'linear' }));
    const group = svgEl('g', { 'aria-hidden': 'true', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    overlay.insertBefore(group, overlay.firstChild ? overlay.firstChild.nextSibling : null);
    const anims = [];
    const keep = a => { anims.push(a); return a; };
    // the clock runs on an animation, so slow-motion previews slow the shards too
    const clock = keep(group.animate([{ opacity: 1 }, { opacity: 1 }], { duration }));
    const gy = j.ground, x0 = j.start.x, x1 = j.slot.x, dir = Math.sign(x1 - x0) || 1;
    // where the part goes in: a small burst of coral grit
    const mouth = svgEl('ellipse', { cx: x0, cy: gy, rx: 34, ry: 7, stroke: '#F18D70', 'stroke-width': 3, opacity: 0 }, group);
    mouth.style.transformBox = 'fill-box'; mouth.style.transformOrigin = 'center';
    keep(mouth.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 0.95, transform: 'scale(.6)', offset: 0.3 }, { opacity: 0, transform: 'scale(1.5)' }],
      { duration: seg * 0.5, delay: seg * 0.55, easing: 'ease-out', fill: 'forwards' }));
    // the seam along the ground: it opens behind the part, glowing, and stays until the part is home
    const seamD = `M${x0.toFixed(1)} ${gy.toFixed(1)} L${x1.toFixed(1)} ${gy.toFixed(1)}`;
    // underground for real (Axel, 2026-12-12): the seam cuts through layers of rock that show in its light as it opens
    const strataD = [10, 19, 30, 43].map((dy, n) => {
      let d = `M${x0.toFixed(1)} ${(gy + dy).toFixed(1)}`;
      const steps = Math.max(4, Math.round(Math.abs(x1 - x0) / 26));
      for (let i = 1; i <= steps; i++) d += ` L${(x0 + (x1 - x0) * i / steps).toFixed(1)} ${(gy + dy + Math.sin(i * 1.7 + n * 2.1) * (2 + n)).toFixed(1)}`;
      return d;
    });
    const strata = strataD.map((d, n) => svgEl('path', { d, stroke: ['#b06a4e', '#8a5240', '#6e4033', '#57342a'][n], 'stroke-width': 3 - n * 0.4,
      opacity: 0.85 - n * 0.15, pathLength: 100, 'stroke-dasharray': '100 100', 'stroke-dashoffset': 100 }, group));
    // a band of earth under the seam, lit from it
    const band = svgEl('path', { d: `${strataD[3]} L${x1.toFixed(1)} ${gy.toFixed(1)} L${x0.toFixed(1)} ${gy.toFixed(1)} Z`, fill: '#3a2119', opacity: 0, stroke: 'none' }, group);
    group.insertBefore(band, group.firstChild);
    const seams = [['#F18D70', 14, 0.75], ['#ffb59e', 4, 0.95], ['#fff3e6', 1.4, 0.9]].map(([c, w, o]) => {
      const sp = svgEl('path', { d: seamD, stroke: c, 'stroke-width': w, opacity: o, pathLength: 100, 'stroke-dasharray': '100 100', 'stroke-dashoffset': 100 }, group);
      if (w > 10) sp.style.filter = 'blur(5px)';   // a real glow
      return sp;
    });
    // pebbles torn loose as the part passes underneath, burst by burst along the seam
    let nextBurst = 6;
    const burst = (x) => {
      for (let n = 0; n < 6; n++) {
        const side = n % 2 ? 1 : -1, far = 6 + (n * 7 + Math.round(x)) % 18, up = 14 + (n * 11 + Math.round(x)) % 22, sz = 1.6 + (n % 3) * 0.9;
        const peb = svgEl('path', { d: `M${-sz} 0 L${-sz * .3} ${-sz} L${sz} ${-sz * .4} L${sz * .6} ${sz * .7} Z`, fill: n % 3 ? '#6b4535' : '#F18D70', stroke: 'none' }, group);
        peb.style.transformBox = 'view-box'; peb.style.transformOrigin = '0px 0px';
        const pf = (u, h) => `translate(${(x + side * far * u).toFixed(1)}px, ${(gy - h).toFixed(1)}px) rotate(${(side * u * 300).toFixed(0)}deg)`;
        keep(peb.animate([{ transform: pf(0, 0), opacity: 1 }, { transform: pf(.55, up), opacity: 1, offset: .4 }, { transform: pf(1, -6), opacity: 0 }],
          { duration: 650, easing: 'linear', fill: 'forwards' }));
      }
      const puff = svgEl('ellipse', { cx: x, cy: gy - 3, rx: 12, ry: 5, fill: '#8a6250', opacity: 0, stroke: 'none' }, group);
      puff.style.transformBox = 'fill-box'; puff.style.transformOrigin = 'center'; puff.style.filter = 'blur(3px)';
      keep(puff.animate([{ transform: 'scale(.4)', opacity: .6 }, { transform: 'scale(2, 1.6) translateY(-5px)', opacity: 0 }], { duration: 700, easing: 'ease-out', fill: 'forwards' }));
    };
    // the glow on the ground under the robot, and the column the part rises on
    const pool = svgEl('ellipse', { cx: x1, cy: gy, rx: 46, ry: 10, fill: '#F18D70', opacity: 0 }, group);
    pool.style.transformBox = 'fill-box'; pool.style.transformOrigin = 'center'; pool.style.filter = 'blur(4px)';
    // the rising column (Axel, 2026-12-12): cracks run out across the floor from where it starts
    for (let n = 0; n < 8; n++) {
      const a = (n / 8) * Math.PI * 2 + 0.3, L = 34 + (n * 13) % 26;
      let d = `M${x1.toFixed(1)} ${gy.toFixed(1)}`;
      for (let i = 1; i <= 3; i++) {
        const f = i / 3, j = (i % 2 ? 1 : -1) * 4 * (1 - f * 0.5);
        d += ` L${(x1 + Math.cos(a) * L * f - Math.sin(a) * j).toFixed(1)} ${(gy + (Math.sin(a) * L * f + Math.cos(a) * j) * 0.28).toFixed(1)}`;
      }
      for (const [c, w, o, b] of [['#F18D70', 5, 0.8, 2.5], ['#fff3e6', 1.4, 0.95, 0]]) {
        const cr = svgEl('path', { d, stroke: c, 'stroke-width': w, opacity: 0, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, group);
        if (b) cr.style.filter = `blur(${b}px)`;
        keep(cr.animate([{ strokeDashoffset: 1, opacity: o }, { strokeDashoffset: 0, opacity: o, offset: .45 }, { strokeDashoffset: 0, opacity: o * 0.6 }],
          { duration: seg * rest + 600, delay: 2 * seg - 150 + n * 30, easing: 'ease-out', fill: 'forwards' }));
      }
    }
    keep(pool.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 0.55, transform: 'scale(1)', offset: 0.5 }, { opacity: 0.35, transform: 'scale(1.15)' }],
      { duration: seg * rest + 200, delay: 2 * seg, easing: 'ease-out', fill: 'forwards' }));
    // Upgrade (Axel, 2026-12-12, "the part bursts out"): the ground under the robot strains while the part waits below,
    // then it blows open: a white flash, rays of light, a ring along the ground, rocks flung up and out, a cloud of
    // dust, and the part shoots out of it on the column.
    const blastAt = duration * riseAt, strain = 2 * seg + 120;
    for (let n = 0; n < 4; n++) {                     // the ground strains: little jumps of grit, closer and closer
      const at = strain + (blastAt - strain) * (1 - Math.pow(0.62, n + 1)) / (1 - Math.pow(0.62, 4)) - 160;
      for (let m = 0; m < 4 + n; m++) {
        const side = m % 2 ? 1 : -1, far = 4 + (m * 9 + n * 5) % 22, up = 6 + n * 4 + (m * 7) % 9, sz = 1.4 + (m % 3) * 0.7;
        const peb = svgEl('path', { d: `M${-sz} 0 L${-sz * .3} ${-sz} L${sz} ${-sz * .4} L${sz * .6} ${sz * .7} Z`, fill: m % 3 ? '#6b4535' : '#F18D70', stroke: 'none', opacity: 0 }, group);
        peb.style.transformBox = 'view-box'; peb.style.transformOrigin = '0px 0px';
        const pf = (u, h) => `translate(${(x1 + side * (far * 0.4 + far * 0.6 * u)).toFixed(1)}px, ${(gy - h).toFixed(1)}px)`;
        keep(peb.animate([{ transform: pf(0, 0), opacity: 1 }, { transform: pf(.5, up), opacity: 1, offset: .45 }, { transform: pf(1, 0), opacity: 0 }],
          { duration: 420, delay: at + m * 18, easing: 'linear', fill: 'forwards' }));
      }
    }
    const flashB = svgEl('circle', { cx: x1, cy: gy, r: 46, fill: '#fff3e6', opacity: 0, stroke: 'none' }, group);
    flashB.style.transformBox = 'fill-box'; flashB.style.transformOrigin = 'center'; flashB.style.filter = 'blur(10px)';
    keep(flashB.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.2)', offset: .15 }, { opacity: 0, transform: 'scale(2.2)' }],
      { duration: 620, delay: blastAt, easing: 'ease-out', fill: 'forwards' }));
    for (let n = 0; n < 9; n++) {                      // rays fanning up out of the hole
      const a = -Math.PI * (0.12 + 0.76 * n / 8), L = 70 + (n * 37) % 50, wd = 0.07;
      const d = `M${x1.toFixed(1)} ${gy.toFixed(1)} L${(x1 + Math.cos(a - wd) * L).toFixed(1)} ${(gy + Math.sin(a - wd) * L).toFixed(1)} L${(x1 + Math.cos(a + wd) * L).toFixed(1)} ${(gy + Math.sin(a + wd) * L).toFixed(1)} Z`;
      const ray = svgEl('path', { d, fill: n % 2 ? '#ffd2bf' : '#fff3e6', stroke: 'none', opacity: 0 }, group);
      ray.style.transformBox = 'view-box'; ray.style.transformOrigin = `${x1}px ${gy}px`;
      keep(ray.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 0.85, transform: 'scale(1)', offset: .25 }, { opacity: 0, transform: 'scale(1.5)' }],
        { duration: 560, delay: blastAt + 20 + (n % 3) * 25, easing: 'ease-out', fill: 'forwards' }));
    }
    const groundRing = svgEl('ellipse', { cx: x1, cy: gy, rx: 26, ry: 6, stroke: '#ffd2bf', 'stroke-width': 3, opacity: 0 }, group);
    groundRing.style.transformBox = 'fill-box'; groundRing.style.transformOrigin = 'center';
    keep(groundRing.animate([{ opacity: 1, transform: 'scale(.3)' }, { opacity: 0, transform: 'scale(4.5, 3)' }], { duration: 700, delay: blastAt + 30, easing: 'ease-out', fill: 'forwards' }));
    for (let n = 0; n < 18; n++) {                     // rocks flung up and out, falling back past the ground
      const side = n % 2 ? 1 : -1, across = side * (20 + (n * 23) % 110), up = 70 + (n * 41) % 110, sz = 2.5 + (n % 4) * 1.6, ms = 900 + (n * 53) % 400;
      const rock = svgEl('path', { d: `M${-sz} ${sz * .2} L${-sz * .5} ${-sz} L${sz * .6} ${-sz * .8} L${sz} ${sz * .1} L${sz * .3} ${sz} L${-sz * .6} ${sz * .8} Z`,
        fill: n % 5 ? (n % 2 ? '#6b4535' : '#57342a') : '#F18D70', stroke: n % 5 ? '#8a5a46' : '#ffd2bf', 'stroke-width': .8, opacity: 0 }, group);
      rock.style.transformBox = 'view-box'; rock.style.transformOrigin = '0px 0px';
      const f = [];
      for (let m = 0; m <= 10; m++) {
        const u = m / 10, yy = gy - 4 * up * u * (1 - u) + 40 * u * u;
        f.push({ offset: u, opacity: u > .85 ? (1 - u) / .15 : 1, transform: `translate(${(x1 + across * u).toFixed(1)}px, ${yy.toFixed(1)}px) rotate(${(side * u * (300 + n * 20)).toFixed(0)}deg)` });
      }
      keep(rock.animate(f, { duration: ms, delay: blastAt + 10 + (n % 4) * 15, easing: 'linear', fill: 'forwards' }));
    }
    for (let n = 0; n < 4; n++) {                      // the dust cloud billows out of the hole and drifts away
      const side = n - 1.5, cloud = svgEl('ellipse', { cx: x1 + side * 14, cy: gy - 6, rx: 22, ry: 11, fill: n % 2 ? '#8a6250' : '#a8775f', opacity: 0, stroke: 'none' }, group);
      cloud.style.transformBox = 'fill-box'; cloud.style.transformOrigin = 'center'; cloud.style.filter = 'blur(6px)';
      keep(cloud.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 0.6, transform: `scale(1.3) translate(${side * 8}px, -8px)`, offset: .25 },
        { opacity: 0, transform: `scale(2.6, 2) translate(${side * 14}px, -22px)` }], { duration: 1500, delay: blastAt + 40, easing: 'ease-out', fill: 'forwards' }));
    }
    const colD = `M${x1.toFixed(1)} ${gy.toFixed(1)} L${x1.toFixed(1)} ${(j.slot.y - 30).toFixed(1)}`;
    const column = [['#F18D70', 28, 0.6], ['#ffb59e', 7, 0.7], ['#fff3e6', 2, 0.9]].map(([c, w, o]) => {
      const p = svgEl('path', { d: colD, stroke: c, 'stroke-width': w, opacity: o, pathLength: 100, 'stroke-dasharray': '100 100', 'stroke-dashoffset': 100 }, group);
      if (w > 20) p.style.filter = 'blur(8px)';   // a real glow
      // (upgrade, "the part bursts out") it fires up all at once with the blast
      keep(p.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: 260, delay: blastAt, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }));
      return p;
    });
    // light swirls up the column: two strands winding round it, climbing for the rest of the flight
    const topY = j.slot.y - 30, colH = Math.max(1, gy - topY);
    [0, Math.PI].forEach((ph, n) => {
      let d = '';
      for (let i = 0; i <= 40; i++) {
        const f = i / 40, y = gy - colH * f, x = x1 + Math.sin(f * Math.PI * 5 + ph) * (15 - 6 * f);
        d += (i ? ' L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
      }
      const sw = svgEl('path', { d, stroke: n ? '#fff3e6' : '#ffd2bf', 'stroke-width': 2, opacity: 0, pathLength: 100, 'stroke-dasharray': '14 10' }, group);
      sw.style.filter = 'drop-shadow(0 0 3px #F18D70)';
      keep(sw.animate([{ opacity: 0 }, { opacity: 0.9, offset: 0.3 }, { opacity: 0.9 }], { duration: 500, delay: blastAt + 120, fill: 'forwards' }));
      keep(sw.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: 48 }], { duration: 700, delay: blastAt + 120, iterations: Math.max(1, Math.ceil((duration - blastAt) / 700)), easing: 'linear' }));
    });
    // the five shards, each with a short trail in its colour
    const shards = EC_TEAM.map((c, i) => {
      const trail = svgEl('path', { stroke: i === 1 ? '#c9ced8' : c, 'stroke-width': 3, opacity: 0.75 }, group);
      trail.style.filter = `drop-shadow(0 0 3px ${i === 1 ? '#c9ced8' : c})`;
      const g = svgEl('g', {}, group);
      g.style.filter = `drop-shadow(0 0 4px ${i === 1 ? '#d7dbe4' : c})`;
      svgEl('path', { d: ecShardPath(ECS_SIZE), fill: c, stroke: i === 1 ? '#e8ecf4' : '#fff6dc', 'stroke-width': 1.2 }, g);
      return { g, trail, history: [], phase: i * Math.PI * 2 / 5 };
    });
    // the shards the click left circling the key: they keep circling (hidden) while these ones, drawn where they
    // are, peel away from that ring and slide over to their places round the part
    const hover = ecHover;
    ecHover = null;
    if (hover) { if (hover.fade) hover.fade.cancel(); hover.layer.style.opacity = '0'; }
    const join = Math.min(1400, duration * 0.22);
    const dropHover = () => { if (!hover || hover.gone) return; hover.gone = true; hover.orbits.forEach(a => a.cancel()); hover.layer.remove(); };
    const hoverAt = i => {
      const node = hover && hover.shards[i];
      if (!node || !node.isConnected) return null;
      const m = getComputedStyle(node).transform;
      const v = m && m !== 'none' ? m.replace(/^matrix\(|\)$/g, '').split(',').map(Number) : null;
      if (!v || v.length !== 6 || v.some(n => !isFinite(n))) return null;
      const L = hover.layer.getBoundingClientRect(), o = stage.getBoundingClientRect();
      return [L.left + v[4] - o.left, L.top + v[5] - o.top, Math.atan2(v[1], v[0]) * 180 / Math.PI];
    };
    let raf = 0, alive = true, seamOpen = 0;
    (function frame() {
      if (!alive) return;
      const t = Math.max(0, Math.min(1, (clock.currentTime || 0) / duration));
      const origin = stage.getBoundingClientRect(), b = pieces[0].getBoundingClientRect();
      let px = b.left - origin.left + b.width / 2, py = b.top - origin.top + b.height / 2;
      if (pieces.length > 1) {
        const b2 = pieces[pieces.length - 1].getBoundingClientRect();
        px = (px + b2.left - origin.left + b2.width / 2) / 2;
      }
      // the seam follows the hidden part along the ground
      if (py > gy - 6) {
        seamOpen = Math.max(seamOpen, Math.max(0, Math.min(100, (px - x0) / ((x1 - x0) || 1) * 100)));
        seams.forEach(s => s.setAttribute('stroke-dashoffset', (100 - seamOpen).toFixed(1)));
        strata.forEach(s => s.setAttribute('stroke-dashoffset', (100 - seamOpen).toFixed(1)));
        band.setAttribute('opacity', (Math.min(1, seamOpen / 8) * 0.55).toFixed(2));
        while (seamOpen >= nextBurst && nextBurst < 98) { burst(x0 + (x1 - x0) * nextBurst / 100); nextBurst += 9; }
      }
      const R = Math.max(22, Math.min(60, Math.max(b.width, b.height) * 0.75));
      const under = Math.max(0, Math.min(1, (py - (gy - 50)) / 50));   // 0 in the air, 1 at ground level
      const spin = t * Math.PI * 2 * 3.2;
      const u = hover ? Math.min(1, (clock.currentTime || 0) / join) : 1, blend = u * u * (3 - 2 * u);
      if (blend >= 1) dropHover();
      shards.forEach((s, i) => {
        const a = s.phase + spin;
        // in the air they circle the part; at the ground they skim the surface above it, in a loose braid
        const ox = px + Math.cos(a) * R, oy = py + Math.sin(a) * R * 0.55;
        const gx = px - dir * (i - 2) * 14 + Math.cos(a * 1.5) * 6, gyy = gy - 6 - Math.abs(Math.sin(a + i)) * 9;
        let x = ox + (gx - ox) * under, y = oy + (gyy - oy) * under;
        const was = blend < 1 ? hoverAt(i) : null;
        if (was) { x = was[0] + (x - was[0]) * blend; y = was[1] + (y - was[1]) * blend; }
        const prev = s.history[s.history.length - 1];
        const rot = prev && Math.hypot(x - prev.x, y - prev.y) > 0.3 ? Math.atan2(y - prev.y, x - prev.x) * 180 / Math.PI + 90 : (was ? was[2] : 0);
        s.g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})`);
        s.history.push({ x, y });
        if (s.history.length > 9) s.history.shift();
        if (s.history.length > 1) s.trail.setAttribute('d', s.history.map((p, k) => (k ? ' L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join(''));
      });
      raf = requestAnimationFrame(frame);
    })();
    return () => {
      alive = false; cancelAnimationFrame(raf);
      dropHover();
      fades.forEach(a => a.cancel());
      // the landing takes the shards over where they are (window pixels), so these ones go at once
      const o = stage.getBoundingClientRect();
      ecHandoff = shards.map(s => { const p = s.history[s.history.length - 1]; return p ? [o.left + p.x, o.top + p.y] : null; });
      if (ecHandoff.some(p => !p)) ecHandoff = null;
      shards.forEach(s => { s.g.remove(); s.trail.remove(); });
      // the flight overlay hides at contact, so the seam, column and shards fade on a layer of their own
      const layer = svgEl('svg', { 'aria-hidden': 'true' });
      layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:6';
      stage.appendChild(layer); layer.appendChild(group);
      group.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, fill: 'forwards' }).finished.then(() => layer.remove(), () => layer.remove());
      void column;
    };
  }

  // Changeman landing (Axel, 2026-12-11, picks "shards wake the beasts" + "shards go home"). The five shards that
  // escorted the part each grow into their beast where they are, the beasts ride the ring round the robot and dive into
  // the joint (pillar, shockwave, jolt: the old finish he called perfect). Then the five shards slip back out of the
  // joint, run down to the floor, along it and up to the key on the rack, and light its five shards as they arrive.
  function ecEnter(k) { return CM_FIN.corners + k * 200; }
  // Changeman landing, the joint (Axel, 2026-12-11, picks "crest seals the joint" + "roots into the ground", in place of
  // the old pillar): as each beast dives in, one arm of the Earth crest's crack lights over the joint in its colour, so
  // the crest builds up arm by arm; after the dragon, the arms turn a fifth and close into the joint while a coral ring
  // tightens round it like a lock. From the locked joint five seams of light run down the robot into the floor as
  // roots, the ground under the robot glows and a seam spreads along the floor. Returns the roots (bay units), which
  // the shards follow on their way home.
  const EC_LOCK = CM_FIN.hit + 650;                       // ms from contact when the joint has locked
  // The dragon's jaws on the page (Axel, 2026-12-12): ms from the moment the cracks spill out of the bay. The fangs
  // close in from the edges, bite once, the view pans down to the dragon's eye, it opens, narrows and shuts, and only
  // then do the shards leave their crowns.
  const EC_JAW = { rise: 1300, bite: 3300, pan: 4500, panFor: 1100, open: 5700, shut: 8000, gone: 8800 };
  function ecArm(r, deg) {
    const a = deg * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux, s = r / 30, sw = Math.min(s, 1.15);
    const jag = [0, 3, -2.6, 2.2, 0], L = [], R = [];
    jag.forEach((j, i) => {
      const t = i / 4, w = 3.2 * sw * (1 - t) + .2, bx = ux * r * t + nx * j * s, by = uy * r * t + ny * j * s;
      L.push(`${(bx + nx * w).toFixed(2)} ${(by + ny * w).toFixed(2)}`); R.unshift(`${(bx - nx * w).toFixed(2)} ${(by - ny * w).toFixed(2)}`);
    });
    return `M${L.join(' L')} L${R.join(' L')} Z`;
  }
  function ecSealAndRoots(back, front, bay, vb, bbox, anims, unit, lamps = []) {
    const T = CM_FIN;
    const pair = bbox.width > bbox.height * 2, cy = bbox.y + bbox.height / 2;
    const joints = pair ? [[bbox.x + bbox.height / 2, cy], [bbox.x + bbox.width - bbox.height / 2, cy]] : [[bbox.x + bbox.width / 2, cy]];
    // long arms (Axel, 2026-12-11: "make the cracks longer"), reaching well past the joint; thickness stays as it was
    const arm = Math.max(30, Math.min(58, bbox.height * 2.6));
    const close = T.hit + 260, floorY = vb.y + vb.height * 0.955;
    const glow = k => k === 1 ? '#c9ced8' : EC_TEAM[k];
    joints.forEach(([jx, jy]) => {
      // the crest's arms, each lit as its beast's comet lands (comets land at hit - k*gap, +100 for the comet's lag)
      const crest = svgEl('g', {}, front);
      crest.style.transformBox = 'view-box'; crest.style.transformOrigin = `${jx}px ${jy}px`;
      EC_TEAM.forEach((c, k) => {
        const g = svgEl('g', { transform: `translate(${jx.toFixed(1)} ${jy.toFixed(1)})` }, crest);
        const d = ecArm(arm, EC_ANGLE[k]);
        const halo = svgEl('path', { d, fill: 'none', stroke: glow(k), 'stroke-width': 6 * unit, opacity: .75, 'stroke-linejoin': 'round' }, g);
        halo.style.filter = `blur(${(3 * unit).toFixed(1)}px)`;
        svgEl('path', { d, fill: c, stroke: k === 1 ? '#e8ecf4' : '#fff6dc', 'stroke-width': .9 * unit }, g);
        g.style.opacity = 0;
        const lit = T.hit - k * T.gap + 100;
        anims.push(g.animate([{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: .85 }], { duration: 320, delay: lit, easing: 'ease-out', fill: 'forwards' }));
      });
      // a white heart at the crossing
      const heart = svgEl('circle', { cx: jx, cy: jy, r: 3.2 * unit, fill: '#fffaf2', opacity: 0 }, front);
      anims.push(heart.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: T.hit + 100, fill: 'forwards' }));
      anims.push(heart.animate([{ opacity: 1 }, { opacity: 1, offset: .7 }, { opacity: 0 }], { duration: EC_LOCK - close + 260, delay: close, fill: 'forwards' }));
      // the arms turn a fifth and close into the joint
      anims.push(crest.animate([{ transform: 'rotate(0deg) scale(1)', opacity: 1 }, { transform: 'rotate(10deg) scale(1.12)', opacity: 1, offset: .25 },
        { transform: 'rotate(72deg) scale(0)', opacity: .6 }], { duration: EC_LOCK - close, delay: close, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' }));
      // the coral ring tightens round the joint like a lock, then a small pulse as it clicks shut
      const lock = svgEl('circle', { cx: jx, cy: jy, r: arm * 1.15, stroke: '#F18D70', 'stroke-width': 3 * unit, opacity: 0 }, front);
      lock.style.transformBox = 'view-box'; lock.style.transformOrigin = `${jx}px ${jy}px`;
      anims.push(lock.animate([{ transform: 'scale(1.2)', opacity: 0 }, { transform: 'scale(1)', opacity: .9, offset: .25 }, { transform: 'scale(.22)', opacity: 1 }],
        { duration: EC_LOCK - close, delay: close, easing: 'ease-in', fill: 'forwards' }));
      anims.push(lock.animate([{ transform: 'scale(.22)', opacity: 1 }, { transform: 'scale(.9)', opacity: 0 }], { duration: 420, delay: EC_LOCK, easing: 'ease-out', fill: 'forwards' }));
    });
    // Upgrade (Axel, 2026-12-12, "bay quake"): as the lock clicks the whole hangar shakes, dust pours down off the side
    // trusses and the ceiling, and the lamps swing on their mounts and flicker.
    const quake = [];
    for (let n = 0; n <= 22; n++) {
      const u = n / 22, amp = 6 * Math.pow(1 - u, 1.4);
      quake.push({ offset: u, transform: n === 0 || n === 22 ? 'translate(0px,0px)' : `translate(${(Math.sin(n * 2.3) * amp).toFixed(1)}px,${(Math.cos(n * 3.1) * amp * 0.7).toFixed(1)}px)` });
    }
    anims.push(bay.animate(quake, { duration: 1150, delay: EC_LOCK, easing: 'linear' }));
    lamps.forEach(({ cx: lx, nodes }, n) => {
      const sgn = n % 2 ? -1 : 1;
      nodes.forEach(node => {
        node.style.transformBox = 'view-box'; node.style.transformOrigin = `${lx}px -24px`;
        anims.push(node.animate([0, 7, -6, 4.6, -3.4, 2.2, -1.2, 0.5, 0].map((d, m, all) => ({ offset: m / (all.length - 1), transform: `rotate(${(d * sgn).toFixed(1)}deg)` })),
          { duration: 2800, delay: EC_LOCK + n * 40, easing: 'ease-in-out' }));
        anims.push(node.animate([{ opacity: 1 }, { opacity: .25, offset: .15 }, { opacity: 1, offset: .3 }, { opacity: .45, offset: .5 }, { opacity: 1, offset: .62 }, { opacity: 1 }],
          { duration: 700, delay: EC_LOCK + 60 + n * 70, easing: 'linear', composite: 'replace' }));
      });
    });
    let dseed = 7;
    const drnd = () => (dseed = (dseed * 16807) % 2147483647) / 2147483647;
    const falls = [[rcxOf(vb) - 194, 52], [rcxOf(vb) + 142, 52]];
    lamps.forEach(({ cx: lx }) => falls.push([lx - 30, 60]));
    falls.forEach(([fx0, fw], f) => {
      for (let n = 0; n < (f < 2 ? 14 : 6); n++) {
        const x = fx0 + drnd() * fw, y0 = f < 2 ? 40 + drnd() * 200 : 34, y1 = 486 + drnd() * 10, sz = 0.8 + drnd() * 1.4;
        const speck = svgEl('circle', { cx: 0, cy: 0, r: sz, fill: n % 3 ? '#a08066' : '#d8b89a', opacity: 0 }, back);
        speck.style.transformBox = 'view-box'; speck.style.transformOrigin = '0px 0px';
        const drift = (drnd() - 0.5) * 14;
        anims.push(speck.animate([{ opacity: 0, transform: `translate(${x.toFixed(1)}px, ${y0.toFixed(1)}px)` }, { opacity: .9, transform: `translate(${(x + drift * .2).toFixed(1)}px, ${(y0 + 20).toFixed(1)}px)`, offset: .1 },
          { opacity: .7, transform: `translate(${(x + drift).toFixed(1)}px, ${y1.toFixed(1)}px)`, offset: .95 }, { opacity: 0, transform: `translate(${(x + drift).toFixed(1)}px, ${y1.toFixed(1)}px)` }],
          { duration: 900 + drnd() * 700, delay: EC_LOCK + 80 + drnd() * 700, easing: 'cubic-bezier(.4,0,.9,.6)', fill: 'forwards' }));
      }
      for (let n = 0; n < (f < 2 ? 3 : 1); n++) {          // and a soft stream of dust with them
        const x = fx0 + fw * (0.25 + 0.25 * n), stream = svgEl('ellipse', { cx: x, cy: f < 2 ? 160 + n * 60 : 90, rx: 6, ry: 46, fill: '#b8977c', opacity: 0 }, back);
        stream.style.transformBox = 'fill-box'; stream.style.transformOrigin = 'center top'; stream.style.filter = 'blur(5px)';
        anims.push(stream.animate([{ opacity: 0, transform: 'translateY(-20px) scaleY(.4)' }, { opacity: .38, transform: 'translateY(30px) scaleY(1.4)', offset: .35 }, { opacity: 0, transform: 'translateY(140px) scaleY(2)' }],
          { duration: 1500, delay: EC_LOCK + 120 + n * 160 + f * 50, easing: 'ease-in', fill: 'forwards' }));
      }
    });
    // the roots: from each joint, down the robot to the floor, each a jagged seam in its member's colour
    const colX = bbox.x + bbox.width / 2, ROOT = 700, roots = [];
    EC_TEAM.forEach((c, k) => {
      const [jx, jy] = joints[k % joints.length];
      const a = EC_ANGLE[k] * Math.PI / 180;
      const spread = pair ? (k % 2 ? [-1, 1][(k - 1) / 2] * 9 : [-1, 0, 1][k / 2] * 12) : (k - 2) * 10;
      const endX = jx + (colX - jx) * 0.25 + spread, endY = floorY - 3;
      const start = [jx + Math.cos(a) * 6, jy + Math.max(2, Math.sin(a) * 6)];
      const pts = [[jx, jy], start];
      const n = 6;
      for (let i = 1; i <= n; i++) {
        const t = i / n, side = (i % 2 ? 1 : -1) * (k % 2 ? -1 : 1);
        pts.push([start[0] + (endX - start[0]) * t + (i < n ? side * (4 + (k * 7 + i * 3) % 5) : 0), start[1] + (endY - start[1]) * t]);
      }
      roots.push(pts);
      const d = 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
      const len = pts.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0) + 1;
      const delay = EC_LOCK + k * 60;
      for (const [w, o] of [[7, .7], [2.2, .95]]) {
        const seam = svgEl('path', { d, stroke: w > 3 ? glow(k) : (k === 1 ? '#e8ecf4' : c), 'stroke-width': w * unit, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: 0 }, front);
        if (w > 3) seam.style.filter = `blur(${(3.5 * unit).toFixed(1)}px)`;   // a real glow (detail pass)
        seam.style.strokeDasharray = `${len} ${len}`;
        anims.push(seam.animate([{ strokeDashoffset: len, opacity: o }, { strokeDashoffset: 0, opacity: o }], { duration: ROOT, delay, easing: 'ease-in', fill: 'forwards' }));
        anims.push(seam.animate([{ strokeDashoffset: 0, opacity: o }, { strokeDashoffset: 0, opacity: 0 }], { duration: 900, delay: delay + ROOT + 900, easing: 'ease-in', fill: 'forwards' }));
      }
      // branching roots (Axel, 2026-12-12): smaller roots split off the main one as it passes, drawn finer, and fade with it
      let run = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]);
      for (let i = 2; i < pts.length - 1; i++) {
        run += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        if ((i + k) % 2 && i !== 3) continue;
        const [bx, by] = pts[i], side = (pts[i][0] < pts[i + 1][0] ? -1 : 1) * ((i + k) % 3 ? 1 : -1);
        const bl = 9 + (k * 5 + i * 3) % 8;
        const twig = `M${bx.toFixed(1)} ${by.toFixed(1)} l${(side * bl * .55).toFixed(1)} ${(bl * .45).toFixed(1)} l${(side * bl * .35).toFixed(1)} ${(bl * .5).toFixed(1)}`
          + ` M${(bx + side * bl * .55).toFixed(1)} ${(by + bl * .45).toFixed(1)} l${(-side * bl * .2).toFixed(1)} ${(bl * .55).toFixed(1)}`;
        const at = delay + ROOT * Math.pow(run / len, .7);
        for (const [w, o, col] of [[4, .6, glow(k)], [1.3, .95, k === 1 ? '#e8ecf4' : c]]) {
          const tw = svgEl('path', { d: twig, stroke: col, 'stroke-width': w * unit, 'stroke-linejoin': 'round', opacity: 0, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, front);
          if (w > 3) tw.style.filter = `blur(${(2 * unit).toFixed(1)}px)`;
          anims.push(tw.animate([{ strokeDashoffset: 1, opacity: o }, { strokeDashoffset: 0, opacity: o }], { duration: 380, delay: at, easing: 'ease-out', fill: 'forwards' }));
          anims.push(tw.animate([{ opacity: o }, { opacity: 0 }], { duration: 900, delay: delay + ROOT + 900, easing: 'ease-in', fill: 'forwards' }));
        }
      }
      // where it reaches the floor the earth crumbles: clods break loose and tumble, and a little dust rises
      for (let n = 0; n < 7; n++) {
        const side = n % 2 ? 1 : -1, far = 4 + (n * 5 + k * 3) % 13, up = 6 + (n * 7) % 10, sz = (1.4 + (n % 3) * .7) * unit;
        const clod = svgEl('path', { d: `M${-sz} 0 L${-sz * .3} ${-sz} L${sz} ${-sz * .4} L${sz * .6} ${sz * .7} Z`, fill: n % 3 ? '#5c3a2c' : glow(k), opacity: 0 }, front);
        clod.style.transformBox = 'view-box'; clod.style.transformOrigin = '0px 0px';
        const fx = (u, h) => `translate(${(endX + side * far * u).toFixed(1)}px, ${(endY - h).toFixed(1)}px) rotate(${(side * u * 220).toFixed(0)}deg)`;
        anims.push(clod.animate([{ transform: fx(0, 0), opacity: 1 }, { transform: fx(.5, up), opacity: 1, offset: .35 }, { transform: fx(.85, up * .4), opacity: 1, offset: .7 }, { transform: fx(1, -2), opacity: 0 }],
          { duration: 700, delay: delay + ROOT - 20 + n * 25, easing: 'linear', fill: 'forwards' }));
      }
      const dust = svgEl('ellipse', { cx: endX, cy: endY - 2, rx: 12 * unit, ry: 4 * unit, fill: '#8a6250', opacity: 0 }, back);
      dust.style.transformBox = 'fill-box'; dust.style.transformOrigin = 'center'; dust.style.filter = `blur(${(3 * unit).toFixed(1)}px)`;
      anims.push(dust.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.2)', opacity: .55, offset: .3 }, { transform: 'scale(2, 1.6) translateY(-4px)', opacity: 0 }],
        { duration: 1000, delay: delay + ROOT - 20, easing: 'ease-out', fill: 'forwards' }));
      // where the root reaches the floor, two short tendrils spread into the ground
      for (const dir of [-1, 1]) {
        const tl = 16 + (k % 3) * 5;
        const tend = svgEl('path', { d: `M${endX.toFixed(1)} ${endY.toFixed(1)} q${(dir * tl / 2).toFixed(1)} 3 ${(dir * tl).toFixed(1)} 2`, stroke: glow(k), 'stroke-width': 1.8 * unit, opacity: 0 }, back);
        tend.style.strokeDasharray = `${tl + 4} ${tl + 4}`;
        anims.push(tend.animate([{ strokeDashoffset: tl + 4, opacity: .9 }, { strokeDashoffset: 0, opacity: .9, offset: .4 }, { strokeDashoffset: 0, opacity: 0 }],
          { duration: 1500, delay: delay + ROOT - 40, easing: 'ease-out', fill: 'forwards' }));
      }
    });
    // the ground answers: it glows under the robot and a coral seam spreads along the floor both ways
    const ground = svgEl('ellipse', { cx: colX, cy: floorY, rx: vb.width * 0.3, ry: 9, fill: '#F18D70', opacity: 0 }, back);
    ground.style.transformBox = 'view-box'; ground.style.transformOrigin = `${colX}px ${floorY}px`; ground.style.filter = 'blur(5px)';
    anims.push(ground.animate([{ transform: 'scale(.3, .6)', opacity: 0 }, { transform: 'scale(1, 1)', opacity: .42, offset: .35 }, { transform: 'scale(1.2, 1)', opacity: 0 }],
      { duration: 1600, delay: EC_LOCK + ROOT - 100, easing: 'ease-out', fill: 'forwards' }));
    const seam = svgEl('line', { x1: vb.x, y1: floorY, x2: vb.x + vb.width, y2: floorY, stroke: '#ffd2bf', 'stroke-width': 2.5 * unit, opacity: 0 }, back);
    seam.style.transformBox = 'view-box'; seam.style.transformOrigin = `${colX}px ${floorY}px`;
    anims.push(seam.animate([{ transform: 'scaleX(0)', opacity: .9 }, { transform: 'scaleX(1)', opacity: .7, offset: .55 }, { transform: 'scaleX(1)', opacity: 0 }],
      { duration: 1400, delay: EC_LOCK + ROOT, easing: 'ease-out', fill: 'forwards' }));
    roots.crowns = ecFloorAndPillars(back, bay, vb, roots, anims, unit, colX, ROOT);
    return roots;
  }
  function rcxOf(vb) { return vb.x + vb.width / 2; }
  // Upgrade (Axel, 2026-12-12, "floor splits open" + "rock pillars rise"): where the roots reach the floor, cracks in
  // the five colours run out across the whole hangar floor to the walls with light pouring up out of them; then out of
  // the floor five pillars of rock heave up round the robot, one per beast, each crowned with its shard of light.
  // Then each shard leaves from its crown for home (Axel, 2026-12-12, "shards leave from the crowns"), the dragon's
  // last, and each pillar sinks back behind its shard; the cracks close after the last one. Axel, same night:
  // "make the pillars bigger and have the cracks take over more of the screen", so the pillars are taller and wider
  // and the cracks also climb the back wall, branching, nearly to the ceiling.
  function ecFloorAndPillars(back, bay, vb, roots, anims, unit, colX, ROOT) {
    const glow = k => k === 1 ? '#c9ced8' : EC_TEAM[k];
    const core = k => k === 1 ? '#e8ecf4' : EC_TEAM[k];
    const reach = EC_LOCK + ROOT;
    const depOrder = [4, 2, 3, 0, 1], DEPART = reach + 700 + EC_JAW.gone + 200, DGAP = 260;     // outer pillars first, the dragon's last
    const departOf = k => DEPART + depOrder[k] * DGAP, close = DEPART + 4 * DGAP + 1300;
    const crowns = [], edges = [];
    const dirs = [-1, 1, -1, 1, 1], depth = [498, 501, 549, 553, 526];
    let fseed = 23;
    const frnd = () => (fseed = (fseed * 16807) % 2147483647) / 2147483647;
    EC_TEAM.forEach((c, k) => {
      const end = roots[k] ? roots[k][roots[k].length - 1] : [colX, vb.y + vb.height * 0.955];
      const sx = end[0], sy = end[1] + 2, tx = dirs[k] > 0 ? vb.x + vb.width - 6 : vb.x + 6, ty = depth[k];
      const pts = [[sx, sy]];
      const n = 11;
      for (let i = 1; i <= n; i++) {
        const u = i / n, j = i < n ? (i % 2 ? 1 : -1) * (2 + frnd() * 4) : 0;
        pts.push([sx + (tx - sx) * u, sy + (ty - sy) * u + j * 0.6]);
      }
      const d = 'M' + pts.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' L');
      const at = reach + k * 60 + 80;
      [[7, .8, 3], [2.2, 1, 0]].forEach(([w, o, bl]) => {
        const cr = svgEl('path', { d, stroke: bl ? glow(k) : core(k), 'stroke-width': w * unit, 'stroke-linejoin': 'round', opacity: 0, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, back);
        if (bl) cr.style.filter = `blur(${(bl * unit).toFixed(1)}px)`;
        anims.push(cr.animate([{ strokeDashoffset: 1, opacity: o }, { strokeDashoffset: 0, opacity: o }], { duration: 650, delay: at, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' }));
        anims.push(cr.animate([{ opacity: o }, { opacity: 0 }], { duration: 800, delay: close, easing: 'ease-in', fill: 'forwards' }));
      });
      // light pours up out of it, in shafts along its length as the crack reaches them
      [.18, .42, .66, .9].forEach((f, m) => {
        const q = pts[Math.round(f * n)], h = 70 + frnd() * 70, w = 9 + frnd() * 7;
        const shaft = svgEl('rect', { x: q[0] - w / 2, y: q[1] - h, width: w, height: h, rx: w / 2, fill: glow(k), opacity: 0 }, back);
        shaft.style.transformBox = 'fill-box'; shaft.style.transformOrigin = 'center bottom'; shaft.style.filter = `blur(${(5 * unit).toFixed(1)}px)`;
        const t0 = at + 650 * Math.pow(f, .6);
        const fl = [];
        for (let z = 0; z <= 10; z++) fl.push({ offset: z / 10, opacity: z === 0 || z === 10 ? 0 : +(0.4 + ((z * 37 + m * 11) % 10) / 40).toFixed(2), transform: `scaleY(${z === 0 ? 0.05 : z < 2 ? 1.1 : 1 - ((z * 17) % 10) / 60})` });
        anims.push(shaft.animate(fl, { duration: close + 500 - t0, delay: t0, easing: 'ease-out', fill: 'forwards' }));
      });
      edges.push({ k, x: tx, y: ty, side: dirs[k], t: at + 650 });
      // and the cracks climb the back wall, branching; the second runs right up to the ceiling and out of the bay
      [.3, .72].forEach((f, m) => {
        const q = pts[Math.round(f * n)], topY = m ? vb.y + 2 : vb.y + 90 + frnd() * 90, steps = 10;
        const wall = [[q[0], q[1] - 4]];
        for (let i = 1; i <= steps; i++) {
          const u = i / steps, prev = wall[i - 1];
          wall.push([prev[0] + (i % 2 ? 1 : -1) * (5 + frnd() * 9) + dirs[k] * 3, q[1] - 4 + (topY - q[1] + 4) * u]);
        }
        const t0 = at + 650 * Math.pow(f, .6) + 60, dur = 900;
        const lines = [wall];
        [3, 6].forEach(b => {                               // two branches off it
          const o = wall[b], side = (b + k + m) % 2 ? 1 : -1, br = [o];
          for (let i = 1; i <= 4; i++) br.push([o[0] + side * i * (9 + frnd() * 5), o[1] - i * (7 + frnd() * 6)]);
          lines.push(br);
        });
        lines.forEach((ln, li) => {
          const dd = 'M' + ln.map(v => v[0].toFixed(1) + ' ' + v[1].toFixed(1)).join(' L');
          const t = li ? t0 + dur * ([3, 6][li - 1] / steps) : t0, du = li ? 380 : dur;
          [[li ? 5 : 7, .75, 3], [li ? 1.4 : 2, 1, 0]].forEach(([w, o, bl]) => {
            const cr = svgEl('path', { d: dd, stroke: bl ? glow(k) : core(k), 'stroke-width': w * unit, 'stroke-linejoin': 'round', opacity: 0, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, back);
            if (bl) cr.style.filter = `blur(${(bl * unit).toFixed(1)}px)`;
            anims.push(cr.animate([{ strokeDashoffset: 1, opacity: o }, { strokeDashoffset: 0, opacity: o }], { duration: du, delay: t, easing: 'ease-out', fill: 'forwards' }));
            anims.push(cr.animate([{ opacity: o }, { opacity: 0 }], { duration: 800, delay: close, easing: 'ease-in', fill: 'forwards' }));
          });
        });
        if (m) edges.push({ k, x: wall[steps][0], y: vb.y, up: true, t: t0 + dur });
      });
    });
    // the pillars, behind the robot at the back of the floor, clipped so they come up out of it
    const baseY = 497, cid = randomId('cm-floor-');
    const clip = svgEl('clipPath', { id: cid }, back);
    svgEl('rect', { x: vb.x - 20, y: vb.y - 200, width: vb.width + 40, height: baseY - vb.y + 200 }, clip);
    const holder = svgEl('g', { 'clip-path': `url(#${cid})` }, back);
    const slots = [0, -104, 104, -160, 160], tall = [262, 182, 198, 156, 170], order = [2, 0, 3, 1, 4];   // the dragon's in the middle, tallest
    EC_TEAM.forEach((c, k) => {
      const px = colX + slots[k], H = tall[k], w = 24 + (k ? 0 : 5), rise = reach + 520 + order[k] * 230, depart = departOf(k), sink = depart + 300;
      const left = [], right = [];
      for (let i = 0; i <= 6; i++) {
        const y = baseY + 6 - (H + 6) * i / 6, taper = 1 - 0.18 * i / 6;
        left.push([px - w * taper + ((i * 5 + k) % 3 - 1) * 2, y]); right.unshift([px + w * taper + ((i * 7 + k) % 3 - 1) * 2, y]);
      }
      const top = baseY - H;
      const peak = [[px - w * .55, top - 6], [px - w * .1, top - 2], [px + w * .3, top - 9], [px + w * .7, top - 3]];
      const outline = [...left, ...peak, ...right];
      const g = svgEl('g', {}, holder);
      g.style.transformBox = 'view-box'; g.style.transformOrigin = `${px}px ${baseY}px`;
      svgEl('path', { d: 'M' + outline.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' L') + ' Z', fill: '#5e4033', stroke: '#2e1d17', 'stroke-width': 1.2 }, g);
      svgEl('path', { d: `M${px + w * .25} ${baseY + 6} L${px + w * .2} ${top - 4} L${px + w * .78} ${top - 2} L${(right[right.length - 1][0]).toFixed(1)} ${baseY + 6} Z`, fill: '#46302a', opacity: .9 }, g);
      svgEl('path', { d: `M${(left[0][0] + 2).toFixed(1)} ${baseY} L${(left[left.length - 1][0] + 2).toFixed(1)} ${top}`, stroke: '#8a6250', 'stroke-width': 1.4 }, g);
      for (let i = 1; i < 4; i++) {
        const y = baseY - H * i / 4.2;
        svgEl('path', { d: `M${(px - w * .6).toFixed(1)} ${y.toFixed(1)} l${(w * .4).toFixed(1)} ${(3 + i).toFixed(1)} l${(w * .5).toFixed(1)} -2`, stroke: '#2e1d17', 'stroke-width': 1 }, g);
      }
      // a seam of its colour running up the rock, and the crown: its shard of light
      const vein = svgEl('path', { d: `M${px - 2} ${baseY} L${px + 3} ${baseY - H * .35} L${px - 1} ${baseY - H * .65} L${px + 2} ${top + 4}`, stroke: glow(k), 'stroke-width': 1.6, opacity: 0 }, g);
      vein.style.filter = `drop-shadow(0 0 3px ${glow(k)})`;
      const halo = svgEl('circle', { cx: px, cy: top - 20, r: 24, fill: glow(k), opacity: 0 }, g);
      halo.style.filter = 'blur(6px)';
      const crown = svgEl('path', { d: ecShardPath(19), transform: `translate(${px} ${top - 20})`, fill: c, stroke: k === 1 ? '#e8ecf4' : '#fff6dc', 'stroke-width': 1.2, opacity: 0 }, g);
      crown.style.filter = `drop-shadow(0 0 5px ${glow(k)})`;
      const up = H + 14, life = sink + 900 - rise;
      const of = ms => Math.min(1, ms / life);
      anims.push(g.animate([{ transform: `translateY(${up}px)`, opacity: 0 }, { transform: `translateY(${up - 1}px)`, opacity: 1, offset: 0.001 }, { transform: 'translateY(-7px)', opacity: 1, offset: of(520) }, { transform: 'translateY(2px)', opacity: 1, offset: of(640) },
        { transform: 'translateY(0px)', opacity: 1, offset: of(760) }, { transform: 'translateY(0px)', opacity: 1, offset: of(sink - rise) }, { transform: `translateY(${up}px)`, opacity: 1, offset: 0.999 }, { transform: `translateY(${up}px)`, opacity: 0 }],
        { duration: life, delay: rise, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'both' }));
      // the vein dims as the pillar sinks; the crown and its halo go out the moment its shard leaves (the shard
      // itself carries on from there, drawn on the page so it can fly out of the bay)
      for (const [node, o, out] of [[vein, .9, sink], [halo, .7, depart], [crown, 1, depart]])
        anims.push(node.animate([{ opacity: 0 }, { opacity: 0, offset: of(560) }, { opacity: o, offset: of(700) }, { opacity: o, offset: of(out - rise) }, { opacity: 0, offset: of(out + (out === sink ? 300 : 90) - rise) }, { opacity: 0 }],
          { duration: life, delay: rise, easing: 'linear', fill: 'both' }));
      crowns[k] = { x: px, y: top - 20, size: 19, delay: depart - DEPART };
      // as it leaves, the crown gives a white burst and a ring in its colour
      const launch = svgEl('circle', { cx: px, cy: top - 20, r: 12, fill: '#ffffff', opacity: 0 }, back);
      launch.style.transformBox = 'fill-box'; launch.style.transformOrigin = 'center'; launch.style.filter = 'blur(3px)';
      anims.push(launch.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.3)', offset: .2 }, { opacity: 0, transform: 'scale(2.4)' }],
        { duration: 480, delay: depart - 40, easing: 'ease-out', fill: 'forwards' }));
      const lring = svgEl('circle', { cx: px, cy: top - 20, r: 10, stroke: glow(k), 'stroke-width': 2.5, opacity: 0 }, back);
      lring.style.transformBox = 'fill-box'; lring.style.transformOrigin = 'center';
      anims.push(lring.animate([{ opacity: .95, transform: 'scale(.5)' }, { opacity: 0, transform: 'scale(3.2)' }], { duration: 600, delay: depart, easing: 'ease-out', fill: 'forwards' }));
      // the crown flashes as it lights
      const flash = svgEl('circle', { cx: px, cy: top - 20, r: 10, fill: '#ffffff', opacity: 0 }, back);
      flash.style.transformBox = 'fill-box'; flash.style.transformOrigin = 'center'; flash.style.filter = 'blur(3px)';
      anims.push(flash.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: .95, transform: 'scale(1.4)', offset: .25 }, { opacity: 0, transform: 'scale(2.6)' }],
        { duration: 520, delay: rise + 600, easing: 'ease-out', fill: 'forwards' }));
      // the floor bursts where it comes up: rocks tumble off and dust rises; the bay gives a short jolt
      for (let n = 0; n < 7; n++) {
        const side = n % 2 ? 1 : -1, far = 8 + (n * 7 + k * 3) % 18, h = 14 + (n * 9) % 22, sz = 1.8 + (n % 3) * 1.1;
        const rock = svgEl('path', { d: `M${-sz} 0 L${-sz * .3} ${-sz} L${sz} ${-sz * .4} L${sz * .6} ${sz * .7} Z`, fill: n % 3 ? '#5c3a2c' : glow(k), opacity: 0 }, back);
        rock.style.transformBox = 'view-box'; rock.style.transformOrigin = '0px 0px';
        const rf = (u, hh) => `translate(${(px + side * (w + far * u)).toFixed(1)}px, ${(baseY - hh).toFixed(1)}px) rotate(${(side * u * 260).toFixed(0)}deg)`;
        anims.push(rock.animate([{ transform: rf(0, 0), opacity: 1 }, { transform: rf(.5, h), opacity: 1, offset: .4 }, { transform: rf(1, -8), opacity: 0 }],
          { duration: 760, delay: rise + 40 + n * 25, easing: 'linear', fill: 'forwards' }));
      }
      const dust = svgEl('ellipse', { cx: px, cy: baseY, rx: 26, ry: 7, fill: '#8a6250', opacity: 0 }, back);
      dust.style.transformBox = 'fill-box'; dust.style.transformOrigin = 'center'; dust.style.filter = 'blur(4px)';
      anims.push(dust.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: .6, transform: 'scale(1.3)', offset: .3 }, { opacity: 0, transform: 'scale(2.2, 1.8) translateY(-6px)' }],
        { duration: 1100, delay: rise + 20, easing: 'ease-out', fill: 'forwards' }));
      anims.push(bay.animate([[0, 0], [1.5, 2.5], [-1.5, -1], [1, 1], [0, 0]].map(([x, y]) => ({ transform: `translate(${x}px,${y}px)` })), { duration: 300, delay: rise + 380, easing: 'linear' }));
    });
    return { at: DEPART, list: crowns, edges, cracksAt: reach + 700, close };
  }
  // The key on the rack waits with an empty rim until its shards come home: a class per shard on the rack's holder
  // hides that shard (the holder stays while the page redraws the key inside it, so the class outlives the redraw).
  function ecRackWait(rack, k, on) {
    if (!rack || !rack.classList || typeof document === 'undefined') return;
    if (on && !document.getElementById('ec-wait-style')) {
      const st = document.createElement('style');
      st.id = 'ec-wait-style';
      st.textContent = EC_TEAM.map((_, n) => `.ec-wait-${n} [id$="-emblem"] > :nth-child(${EC_SHARD + 1 + n}){opacity:0}`).join('\n');
      document.head.appendChild(st);
    }
    rack.classList.toggle('ec-wait-' + k, !!on);
  }
  function earthLand({ robot, bbox, rack }) {
    const { bay, vb } = bayBox(robot);
    EC_TEAM.forEach((_, k) => ecRackWait(rack, k, true));
    const anims = [];
    const back = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none', fill: 'none' });
    bay.insertBefore(back, robot);
    const front = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none', fill: 'none', 'stroke-linecap': 'round' }, bay);
    // where the flight left the shards, in bay units (or a ring round the part if there is no hand-off)
    const hand = ecHandoff; ecHandoff = null;
    const cx = bbox.x + bbox.width / 2, cy = bbox.y + bbox.height / 2;
    let from = null, unit = 1;
    try {
      const m = hand && bay.getScreenCTM && bay.createSVGPoint && bay.getScreenCTM();
      if (m) {
        const inv = m.inverse();
        unit = 1 / (Math.hypot(m.a, m.b) || 1);
        from = hand.map(([x, y]) => { const q = bay.createSVGPoint(); q.x = x; q.y = y; const r = q.matrixTransform(inv); return [r.x, r.y]; });
      }
    } catch (e) { from = null; }
    if (!from) {
      const R = Math.max(30, bbox.width * 0.6);
      from = EC_ANGLE.map(a => [cx + Math.cos(a * Math.PI / 180) * R, cy + Math.sin(a * Math.PI / 180) * R * 0.7]);
    }
    const pad = 24;
    from = from.map(([x, y]) => [Math.max(vb.x + pad, Math.min(vb.x + vb.width - pad, x)), Math.max(vb.y + pad, Math.min(vb.y + vb.height - pad, y))]);
    // the shards themselves: they hang where they stopped, then each one bursts open into its beast
    from.forEach(([x, y], k) => {
      const at = svgEl('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` }, front);
      const g = svgEl('g', {}, at);
      g.style.transformBox = 'fill-box'; g.style.transformOrigin = 'center';
      svgEl('path', { d: ecShardPath(9 * unit), fill: EC_TEAM[k], stroke: k === 1 ? '#e8ecf4' : '#fff6dc', 'stroke-width': 1.2 * unit }, g);
      const go = ecEnter(k) - 40;
      anims.push(g.animate([{ transform: 'rotate(0deg) scale(1)' }, { transform: 'rotate(40deg) scale(1.15)' }], { duration: go, easing: 'ease-in-out', fill: 'forwards' }));
      anims.push(g.animate([{ transform: 'rotate(40deg) scale(1.15)', opacity: 1 }, { transform: 'rotate(90deg) scale(2.6)', opacity: 0 }],
        { duration: 320, delay: go, easing: 'ease-out', fill: 'forwards' }));
      const pop = svgEl('circle', { r: 14 * unit, stroke: k === 1 ? '#d9dae2' : EC_TEAM[k], 'stroke-width': 3 * unit, opacity: 0 }, at);
      pop.style.transformBox = 'fill-box'; pop.style.transformOrigin = 'center';
      anims.push(pop.animate([{ transform: 'scale(.3)', opacity: 0.95 }, { transform: 'scale(2.4)', opacity: 0 }], { duration: 520, delay: go, easing: 'ease-out', fill: 'forwards' }));
    });
    const lamps = bayLamps(bay);
    beastsFinish(back, front, bay, vb, bbox, anims, { from, quiet: true, lamps });
    // the crest seals the joint, then its arms run down the robot as roots into the ground
    const roots = ecSealAndRoots(back, front, bay, vb, bbox, anims, unit, lamps);
    // the shards go home from the crowns of the pillars (or, with no pillars, down the roots once the joint locks)
    const crowns = roots && roots.crowns;
    const gate = back.animate([{ opacity: 1 }, { opacity: 1 }], { duration: crowns ? crowns.at : EC_LOCK + 60 });
    const home = gate.finished.then(() => ecShardsHome({ bay, vb, bbox, rack, roots, crowns: crowns && crowns.list }), () => null);
    // the screen takeover: the cracks run on out of the bay and across the whole page
    const gate2 = crowns && back.animate([{ opacity: 1 }, { opacity: 1 }], { duration: crowns.cracksAt });
    const spill = gate2 ? gate2.finished.then(() => ecPageCracks({ bay, vb, edges: crowns.edges, from: crowns.cracksAt, close: crowns.cracksAt + EC_JAW.pan + EC_JAW.panFor }), () => null) : null;
    return Promise.allSettled([...anims.map(a => a.finished), home, spill]).then(() => {
      back.remove(); front.remove();
      EC_TEAM.forEach((_, k) => ecRackWait(rack, k, false));
    });
  }

  // The pillars that fill the screen are the dragon's teeth (Axel, 2026-12-12: "more pillars that fill out the screen",
  // then "they look like teeth, make that intentional", picking fangs, the bite, bone tips and keeping the seams):
  // a row of curved fangs bursts up from the bottom of the window and another breaks down from the top, set half a
  // tooth apart so they interlock, closing in from the edges towards the hangar. Each is rock at the root, turning
  // to bone at the point, with a seam in one of the five colours. Then the jaws bite once.
  // Then (Axel, 2026-12-12, "the teeth don't seem attached to the dragon", picking jaw ridges, jaws moving as one and the
  // snout to the eye): each row grows out of a scaled ridge of the dragon's hide along the edge of the window. The ridge
  // and the hide behind it are one solid jaw with its fangs, so the whole jaw bites. The upper jaw carries on up into
  // the snout, nostrils and the face round the eye, so the pan down to the eye travels along one head.
  function ecJaw(g, anims, { scr, vb, vw, vh, drop }) {
    const J = EC_JAW, glow = k => k === 1 ? '#c9ced8' : EC_TEAM[k];
    const HIDE = '#360c0a', SCALE = '#5c1a13', LIP = '#4a120e', LINE = '#1a0504';
    const ridgeH = Math.max(26, vh * .085);
    const scales = (y0, y1) => {                                   // rows of overlapping scale arcs, like the hide round the eye
      let d = '';
      for (let y = y0, r = 0; y < y1; y += 30, r++)
        for (let x = (r % 2) * 22 - 44; x < vw + 44; x += 44) d += `M${x.toFixed(0)} ${y.toFixed(0)} q22 26 44 0 `;
      return d;
    };
    const [b0, b1] = [scr(vb.x, vb.y), scr(vb.x + vb.width, vb.y + vb.height)];
    const midX = (b0[0] + b1[0]) / 2, far = Math.max(midX, vw - midX) || 1;
    let seed = 59;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const uid = randomId();
    const defs = svgEl('defs', {}, g);
    // rock at the root, bone at the point (one gradient per jaw, running root to tip)
    [['lo', 1, 0], ['hi', 0, 1]].forEach(([id, y1, y2]) => {
      const lg = svgEl('linearGradient', { id: `ec-fang-${id}-${uid}`, x1: 0, y1, x2: 0, y2 }, defs);
      [[0, '#4e3429'], [.42, '#6a4a3a'], [.62, '#b9a68a'], [.8, '#eadfc6'], [1, '#fffaee']].forEach(([o, c]) => svgEl('stop', { offset: o, 'stop-color': c }, lg));
    });
    const gap = Math.max(54, vw / (vw < 700 ? 7 : 15)), bite = vh * 0.2;
    const rows = [
      { top: false, h: [.3, .4], off: 0, grad: `url(#ec-fang-lo-${uid})` },
      { top: true, h: [.26, .36], off: .5, grad: `url(#ec-fang-hi-${uid})` }
    ];
    let n = 0;
    rows.forEach(row => {
      const jaw = svgEl('g', {}, g), dir = row.top ? 1 : -1;
      // behind the fangs: the hide of the head above the upper jaw, the chin below the lower one
      const body = svgEl('g', {}, jaw);
      const edge = row.top ? ridgeH : vh - ridgeH;                // where the fangs come out of the ridge
      if (row.top) {
        const yTop = -drop - vh * .6;
        svgEl('rect', { x: -20, y: yTop, width: vw + 40, height: ridgeH * .6 - yTop, fill: HIDE }, body);
        svgEl('path', { d: scales(yTop, ridgeH * .4), stroke: SCALE, 'stroke-width': 2, fill: 'none', opacity: .8 }, body);
        ecSnout(body, { vw, vh, drop, LINE, LIP, SCALE });
      } else {
        svgEl('rect', { x: -20, y: vh - ridgeH * .6, width: vw + 40, height: ridgeH * .6 + vh * .45, fill: HIDE }, body);
        svgEl('path', { d: scales(vh - ridgeH * .4, vh * 1.45), stroke: SCALE, 'stroke-width': 2, fill: 'none', opacity: .8 }, body);
      }
      const teeth = svgEl('g', {}, jaw);
      for (let x0 = gap * row.off; x0 < vw + gap * .6; x0 += gap) {
        const px = x0 + (rnd() - .5) * gap * .12, canine = n % 4 === 2;
        const w = gap * (canine ? .4 : .33) * (.9 + rnd() * .2);
        const H = vh * (row.h[0] + rnd() * (row.h[1] - row.h[0])) * (canine ? 1.18 : 1) + ridgeH;   // the root sits in the ridge
        const k = n++ % 5, base = row.top ? -8 : vh + 8, tip = base + dir * H;
        const lean = (px < midX ? 1 : -1) * w * .55;              // they lean in towards the middle of the mouth
        const fang = svgEl('g', {}, teeth);
        const outline = `M${(px - w).toFixed(1)} ${base} C${(px - w).toFixed(1)} ${(base + dir * H * .5).toFixed(1)} ${(px - w * .3 + lean).toFixed(1)} ${(tip - dir * H * .25).toFixed(1)} ${(px + lean).toFixed(1)} ${tip.toFixed(1)}`
          + ` C${(px + w * .3 + lean).toFixed(1)} ${(tip - dir * H * .3).toFixed(1)} ${(px + w).toFixed(1)} ${(base + dir * H * .45).toFixed(1)} ${(px + w).toFixed(1)} ${base} Z`;
        svgEl('path', { d: outline, fill: row.grad, stroke: '#21140f', 'stroke-width': 1.5 }, fang);
        // shade down one side, and a glint of light down the other
        svgEl('path', { d: `M${(px + w * .15).toFixed(1)} ${base} C${(px + w * .15).toFixed(1)} ${(base + dir * H * .5).toFixed(1)} ${(px + w * .1 + lean).toFixed(1)} ${(tip - dir * H * .2).toFixed(1)} ${(px + lean).toFixed(1)} ${tip.toFixed(1)}`
          + ` C${(px + w * .3 + lean).toFixed(1)} ${(tip - dir * H * .3).toFixed(1)} ${(px + w).toFixed(1)} ${(base + dir * H * .45).toFixed(1)} ${(px + w).toFixed(1)} ${base} Z`, fill: '#1c0f0b', opacity: .3 }, fang);
        svgEl('path', { d: `M${(px - w * .62).toFixed(1)} ${base} C${(px - w * .62).toFixed(1)} ${(base + dir * H * .5).toFixed(1)} ${(px - w * .25 + lean * .8).toFixed(1)} ${(tip - dir * H * .3).toFixed(1)} ${(px - w * .05 + lean).toFixed(1)} ${(tip - dir * H * .1).toFixed(1)}`,
          stroke: '#fff4dc', 'stroke-width': 1.6, opacity: .35, fill: 'none', 'stroke-linecap': 'round' }, fang);
        // the seam of its colour runs up the rock and fades where the bone begins
        const seam = `M${(px - 2).toFixed(1)} ${base} L${(px + 3 + lean * .1).toFixed(1)} ${(base + dir * H * .22).toFixed(1)} L${(px - 1 + lean * .25).toFixed(1)} ${(base + dir * H * .42).toFixed(1)} L${(px + 2 + lean * .4).toFixed(1)} ${(base + dir * H * .58).toFixed(1)}`;
        const sg = svgEl('path', { d: seam, stroke: glow(k), 'stroke-width': 6, opacity: 0, fill: 'none', 'stroke-linejoin': 'round' }, fang);
        sg.style.filter = 'blur(3px)';
        const sc = svgEl('path', { d: seam, stroke: k === 1 ? '#e8ecf4' : EC_TEAM[k], 'stroke-width': 1.8, opacity: 0, fill: 'none', 'stroke-linejoin': 'round' }, fang);
        // in from the edges of the window towards the hangar
        const inward = 1 - Math.min(1, Math.abs(px - midX) / far);
        const rise = J.rise + inward * 900 + rnd() * 110 + (row.top ? 120 : 0), off = -dir * (H + 20);
        anims.push(fang.animate([{ transform: `translateY(${off.toFixed(1)}px)`, opacity: 0 }, { transform: `translateY(${off.toFixed(1)}px)`, opacity: 1, offset: .001 },
          { transform: `translateY(${dir * 10}px)`, opacity: 1, offset: .6 }, { transform: `translateY(${-dir * 3}px)`, opacity: 1, offset: .8 }, { transform: 'translateY(0px)', opacity: 1 }],
          { duration: 560, delay: rise, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'both' }));
        for (const [node, o] of [[sg, .75], [sc, 1]])
          anims.push(node.animate([{ opacity: 0 }, { opacity: o }], { duration: 260, delay: rise + 420, easing: 'ease-out', fill: 'forwards' }));
        // dust and chips where it breaks out of the ridge
        const dust = svgEl('ellipse', { cx: px, cy: edge, rx: w * 1.4, ry: 9, fill: '#8a6250', opacity: 0 }, g);
        dust.style.transformBox = 'fill-box'; dust.style.transformOrigin = 'center'; dust.style.filter = 'blur(5px)';
        anims.push(dust.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: .55, transform: 'scale(1.3)', offset: .3 }, { opacity: 0, transform: `scale(2.2, 1.8) translateY(${dir * 8}px)` }],
          { duration: 1000, delay: rise, easing: 'ease-out', fill: 'forwards' }));
        for (let c = 0; c < 3; c++) {
          const side = c % 2 ? 1 : -1, sz = 2.4 + (c % 3) * 1.2, hh = 18 + rnd() * 26, dx = w + 8 + rnd() * 22;
          const chip = svgEl('path', { d: `M${-sz} 0 L${-sz * .3} ${-sz} L${sz} ${-sz * .4} L${sz * .6} ${sz * .7} Z`, fill: c === 0 ? glow(k) : '#5c3a2c', opacity: 0 }, g);
          chip.style.transformBox = 'view-box'; chip.style.transformOrigin = '0px 0px';
          const cf = (u, h) => `translate(${(px + side * dx * u).toFixed(1)}px, ${(edge + dir * h).toFixed(1)}px) rotate(${(side * u * 280).toFixed(0)}deg)`;
          anims.push(chip.animate([{ transform: cf(0, 0), opacity: 1 }, { transform: cf(.5, hh), opacity: 1, offset: .4 }, { transform: cf(1, -10), opacity: 0 }],
            { duration: 720, delay: rise + 30 + c * 30, easing: 'linear', fill: 'forwards' }));
        }
      }
      // the ridge in front of the roots: scaled lip with its edge arching up between the fangs
      const b = ridgeH * .28, outer = row.top ? -30 : vh + 30;
      let rim = `M-30 ${(edge - dir * b).toFixed(1)}`;
      for (let fx = gap * row.off - gap; fx < vw + gap; fx += gap)
        rim += ` Q${fx.toFixed(1)} ${(edge + dir * b * .7).toFixed(1)} ${(fx + gap / 2).toFixed(1)} ${(edge - dir * b).toFixed(1)}`;
      const lip = `M-30 ${outer} L` + rim.slice(1) + ` L${(vw + 30).toFixed(0)} ${outer} Z`;
      const ridge = svgEl('g', {}, jaw), cid = `ec-ridge-${row.top ? 't' : 'b'}-${uid}`;
      svgEl('path', { d: lip }, svgEl('clipPath', { id: cid }, defs));
      svgEl('path', { d: lip, fill: LIP }, ridge);
      svgEl('path', { d: scales(row.top ? -30 : edge - ridgeH, row.top ? edge + ridgeH : vh + 30), stroke: SCALE, 'stroke-width': 2, fill: 'none', 'clip-path': `url(#${cid})` }, ridge);
      svgEl('path', { d: rim, fill: 'none', stroke: LINE, 'stroke-width': 3, 'stroke-linejoin': 'round' }, ridge);   // only the edge the fangs come out of
      const sheen = svgEl('path', { d: rim, fill: 'none', stroke: '#7a2a1c', 'stroke-width': 2, opacity: .7 }, ridge);
      sheen.setAttribute('transform', `translate(0 ${(-dir * 5).toFixed(0)})`);
      // the jaw arrives first, its hide with it, and the fangs then grow out of it from the edges inwards
      const inOff = -dir * (ridgeH + b + 40);
      for (const part of [body, ridge])
        anims.push(part.animate([{ transform: `translateY(${inOff.toFixed(1)}px)`, opacity: 0 }, { transform: `translateY(${inOff.toFixed(1)}px)`, opacity: 1, offset: .001 },
          { transform: `translateY(${dir * 6}px)`, opacity: 1, offset: .7 }, { transform: 'translateY(0px)', opacity: 1 }],
          { duration: 520, delay: J.rise - 480 + (row.top ? 120 : 0), easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'both' }));
      // once the eye has shut, the head fades off the hangar with it
      if (row.top) anims.push(body.animate([{ opacity: 1 }, { opacity: 0 }], { duration: J.gone - J.shut - 380, delay: J.shut + 380, easing: 'ease-in', fill: 'forwards' }));
      // the bite: both jaws snap together, the points sliding past each other, hold, and part again
      anims.push(jaw.animate([{ transform: 'translateY(0px)' }, { transform: 'translateY(0px)', offset: .05 }, { transform: `translateY(${(dir * bite).toFixed(1)}px)`, offset: .3 },
        { transform: `translateY(${(dir * bite * .96).toFixed(1)}px)`, offset: .62 }, { transform: 'translateY(0px)' }],
        { duration: 900, delay: J.bite - 45, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'forwards' }));
    });
    // a crack of light where the teeth meet
    const snap = svgEl('ellipse', { cx: vw / 2, cy: vh * .48, rx: vw * .55, ry: 10, fill: '#fff6dc', opacity: 0 }, g);
    snap.style.filter = 'blur(6px)';
    anims.push(snap.animate([{ opacity: 0 }, { opacity: .85, offset: .2 }, { opacity: 0 }], { duration: 500, delay: J.bite + 180, easing: 'ease-out', fill: 'forwards' }));
  }

  // The face between the upper jaw and the eye, which the pan travels up: a lighter bridge up the middle of the snout,
  // the two nostrils near the lip, folds in the hide beside them and a line of bony plates up to the eye.
  function ecSnout(g, { vw, vh, drop, LINE, LIP, SCALE }) {
    const cx = vw / 2, W = Math.min(vw * .9, vh * 1.45), Hh = W * .2;   // the eye's size, as ecDragonEye draws it
    const eyeLow = vh * .47 - drop + Hh * 1.1 + 10;                  // the lower rim of the eye, in the jaw's own pixels
    const bw = Math.min(vw * .34, 300);
    svgEl('path', { d: `M${(cx - bw).toFixed(1)} ${(-vh * .02).toFixed(1)} C${(cx - bw * .9).toFixed(1)} ${(eyeLow * .5).toFixed(1)} ${(cx - bw * .5).toFixed(1)} ${eyeLow.toFixed(1)} ${cx.toFixed(1)} ${(eyeLow - 20).toFixed(1)}`
      + ` C${(cx + bw * .5).toFixed(1)} ${eyeLow.toFixed(1)} ${(cx + bw * .9).toFixed(1)} ${(eyeLow * .5).toFixed(1)} ${(cx + bw).toFixed(1)} ${(-vh * .02).toFixed(1)} Z`, fill: LIP, opacity: .85 }, g);
    const rx = Math.min(vw * .055, 42), ry = rx * .55, nx = Math.max(rx * 2.3, vw * .1), ny = -vh * .12;
    [-1, 1].forEach(s => {
      const nos = svgEl('g', { transform: `translate(${(cx + s * nx).toFixed(1)} ${ny.toFixed(1)}) rotate(${s * -22})` }, g);
      svgEl('ellipse', { cx: 0, cy: 0, rx: rx * 1.35, ry: ry * 1.6, fill: SCALE, stroke: LINE, 'stroke-width': 2.5 }, nos);
      svgEl('ellipse', { cx: s * rx * .1, cy: ry * .15, rx, ry, fill: '#120302' }, nos);
      for (let f = 0; f < 3; f++) {                                  // folds in the hide beside the nostril
        const fy = ny + ry * 2 + f * 11, fx = cx + s * (nx + rx * 1.6 + f * 6);
        svgEl('path', { d: `M${fx.toFixed(1)} ${fy.toFixed(1)} q${(s * rx * .9).toFixed(1)} -8 ${(s * rx * 1.7).toFixed(1)} 4`, stroke: LINE, 'stroke-width': 2, fill: 'none', opacity: .7, 'stroke-linecap': 'round' }, g);
      }
    });
    const n = Math.max(2, Math.min(7, Math.floor((ny - eyeLow) / 46)));   // bony plates up the bridge
    for (let i = 0; i < n; i++) {
      const y = ny - 30 - (ny - 30 - eyeLow - 10) * i / Math.max(1, n - 1) * .9, s = 15 - i * .8;
      svgEl('path', { d: `M${(cx - s).toFixed(1)} ${(y + s * .5).toFixed(1)} L${cx.toFixed(1)} ${(y - s).toFixed(1)} L${(cx + s).toFixed(1)} ${(y + s * .5).toFixed(1)} Q${cx.toFixed(1)} ${(y + s * .2).toFixed(1)} ${(cx - s).toFixed(1)} ${(y + s * .5).toFixed(1)} Z`,
        fill: '#7a3a26', stroke: LINE, 'stroke-width': 2, 'stroke-linejoin': 'round' }, g);
    }
  }

  // After the bite the view pans down to the dragon's eye (Axel, 2026-12-12, "have it bite, then have it pan down to the
  // dragon's eye"): its scaled red hide slides down over the window from above, the eye opens on a burning gold iris,
  // the slit pupil narrows as it looks out at you, then the lids close and the hide fades away off the hangar.
  function ecDragonEye(g, anims, { vw, vh, drop }) {
    const J = EC_JAW, cx = vw / 2, cy = vh * .47;
    const W = Math.min(vw * .9, vh * 1.45), Hh = W * .2, R = Hh * .98;
    const uid = randomId();
    const pan = svgEl('g', {}, g);
    pan.style.transformBox = 'view-box';
    // the scaled hide round the eye is the upper jaw's head, drawn by ecJaw, which slides down with the same pan
    // the brow ridge over the eye, with its row of spikes
    let brow = `M${(cx - W * .62).toFixed(1)} ${(cy - Hh * .2).toFixed(1)}`;
    for (let i = 0; i <= 8; i++) {
      const u = i / 8, x = cx - W * .62 + W * 1.24 * u, y = cy - Hh * 1.55 - Math.sin(u * Math.PI) * Hh * .5 + (u - .5) * Hh * .4;
      brow += ` L${x.toFixed(1)} ${y.toFixed(1)}` + (i < 8 ? ` L${(x + W * .155 * .5).toFixed(1)} ${(y - Hh * (.55 + (i % 2) * .25)).toFixed(1)}` : '');
    }
    brow += ` L${(cx + W * .62).toFixed(1)} ${(cy - Hh * .1).toFixed(1)} Q${cx.toFixed(1)} ${(cy - Hh * 1.7).toFixed(1)} ${(cx - W * .62).toFixed(1)} ${(cy - Hh * .2).toFixed(1)} Z`;
    svgEl('path', { d: brow, fill: '#4c130e', stroke: '#1a0504', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, pan);
    // a glow round the socket, the socket itself, and the eye clipped to its almond shape
    const almond = `M${(cx - W / 2).toFixed(1)} ${cy.toFixed(1)} Q${cx.toFixed(1)} ${(cy - Hh * 2.2).toFixed(1)} ${(cx + W / 2).toFixed(1)} ${cy.toFixed(1)} Q${cx.toFixed(1)} ${(cy + Hh * 2.2).toFixed(1)} ${(cx - W / 2).toFixed(1)} ${cy.toFixed(1)} Z`;
    const halo = svgEl('ellipse', { cx, cy, rx: W * .5, ry: Hh * 1.3, fill: '#ff8a1e', opacity: 0 }, pan);
    halo.style.filter = 'blur(22px)';
    const defs = svgEl('defs', {}, pan);
    const clip = svgEl('clipPath', { id: `ec-eye-${uid}` }, defs);
    svgEl('path', { d: almond }, clip);
    const rg = svgEl('radialGradient', { id: `ec-iris-${uid}` }, defs);
    [[0, '#fff3a6'], [.35, '#ffc433'], [.72, '#e2620e'], [1, '#6a1d04']].forEach(([o, c]) => svgEl('stop', { offset: o, 'stop-color': c }, rg));
    const eye = svgEl('g', { 'clip-path': `url(#ec-eye-${uid})` }, pan);
    svgEl('rect', { x: cx - W / 2, y: cy - Hh * 1.2, width: W, height: Hh * 2.4, fill: '#2a0805' }, eye);
    svgEl('circle', { cx, cy, r: R, fill: `url(#ec-iris-${uid})` }, eye);
    let rays = '';
    for (let i = 0; i < 56; i++) {
      const a = i / 56 * Math.PI * 2, r0 = R * (.3 + (i % 3) * .04), r1 = R * (.86 + (i % 2) * .1);
      rays += `M${(cx + Math.cos(a) * r0).toFixed(1)} ${(cy + Math.sin(a) * r0).toFixed(1)} L${(cx + Math.cos(a) * r1).toFixed(1)} ${(cy + Math.sin(a) * r1).toFixed(1)} `;
    }
    svgEl('path', { d: rays, stroke: '#fff0a0', 'stroke-width': 1.4, opacity: .35, fill: 'none' }, eye);
    const pupil = svgEl('ellipse', { cx, cy, rx: R * .24, ry: R * .92, fill: '#090201' }, eye);
    pupil.style.transformBox = 'fill-box'; pupil.style.transformOrigin = 'center';
    const glint = svgEl('ellipse', { cx: cx - R * .38, cy: cy - R * .4, rx: R * .14, ry: R * .09, fill: '#ffffff', opacity: 0 }, eye);
    glint.style.filter = 'blur(2px)';
    // the lids, meeting in the middle while the eye is shut
    const lids = [-1, 1].map(s => {
      const lid = svgEl('g', {}, eye);
      svgEl('rect', { x: cx - W / 2 - 4, y: s < 0 ? cy - Hh * 1.3 : cy, width: W + 8, height: Hh * 1.3, fill: s < 0 ? '#5a1711' : '#4a120e' }, lid);
      svgEl('path', { d: `M${(cx - W / 2).toFixed(1)} ${cy.toFixed(1)} L${(cx + W / 2).toFixed(1)} ${cy.toFixed(1)}`, stroke: '#1a0504', 'stroke-width': 3 }, lid);
      return [lid, s];
    });
    svgEl('path', { d: almond, stroke: '#1a0504', 'stroke-width': 6, fill: 'none' }, pan);
    // timing: slides down with the pan, opens, the pupil narrows, it closes, the whole hide fades
    const life = J.gone - J.pan, of = ms => Math.min(.999, Math.max(.001, ms / life));
    anims.push(pan.animate([{ transform: `translateY(${(-drop).toFixed(0)}px)`, opacity: 0 }, { transform: `translateY(${(-drop).toFixed(0)}px)`, opacity: 1, offset: .001 },
      { transform: 'translateY(0px)', opacity: 1, offset: of(J.panFor) }, { transform: 'translateY(0px)', opacity: 1, offset: of(J.shut + 380 - J.pan) }, { transform: 'translateY(0px)', opacity: 0 }],
      { duration: life, delay: J.pan, easing: 'cubic-bezier(.55,0,.35,1)', fill: 'both' }));
    lids.forEach(([lid, s]) => anims.push(lid.animate([{ transform: 'translateY(0px)' }, { transform: 'translateY(0px)', offset: of(J.open - J.pan) },
      { transform: `translateY(${(s * Hh * 1.25).toFixed(1)}px)`, offset: of(J.open + 520 - J.pan) }, { transform: `translateY(${(s * Hh * 1.25).toFixed(1)}px)`, offset: of(J.shut - J.pan) },
      { transform: 'translateY(0px)', offset: of(J.shut + 300 - J.pan) }, { transform: 'translateY(0px)' }], { duration: life, delay: J.pan, easing: 'ease-in-out', fill: 'forwards' })));
    anims.push(pupil.animate([{ transform: 'scaleX(1.5)' }, { transform: 'scaleX(1.5)', offset: of(J.open + 700 - J.pan) }, { transform: 'scaleX(.38)', offset: of(J.open + 1050 - J.pan) },
      { transform: 'scaleX(.38)', offset: of(J.shut - 300 - J.pan) }, { transform: 'scaleX(.5)' }], { duration: life, delay: J.pan, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' }));
    for (const [node, o] of [[halo, .55], [glint, .9]])
      anims.push(node.animate([{ opacity: 0 }, { opacity: 0, offset: of(J.open + 200 - J.pan) }, { opacity: o, offset: of(J.open + 700 - J.pan) },
        { opacity: o, offset: of(J.shut - J.pan) }, { opacity: 0, offset: of(J.shut + 260 - J.pan) }, { opacity: 0 }], { duration: life, delay: J.pan, easing: 'linear', fill: 'both' }));
  }

  // The screen takeover for Changeman's hangar beat (Axel, 2026-12-12, "have the cracks take over more of the screen,
  // keeping the screen takeover theme"): where each crack reaches the edge of the bay it carries on across the page
  // in its colour, out to the edge of the window, splitting into branches as it goes, and they all close together.
  function ecPageCracks({ bay, vb, edges, from, close }) {
    if (typeof document === 'undefined' || !bay.getScreenCTM || !bay.createSVGPoint || !edges || !edges.length) return null;
    const ctm = bay.getScreenCTM();
    if (!ctm) return null;
    const scr = (x, y) => { const q = bay.createSVGPoint(); q.x = x; q.y = y; const r = q.matrixTransform(ctm); return [r.x, r.y]; };
    const page = pageLayer();
    if (!page) return null;
    const vw = innerWidth, vh = innerHeight, anims = [];
    // everything here is one picture that the view pans down from: the fangs go in first so the cracks run over them
    const world = svgEl('g', {}, page);
    world.style.transformBox = 'view-box';
    const J = EC_JAW, drop = vh * 1.1;
    if (vb) ecJaw(svgEl('g', {}, world), anims, { scr, vb, vw, vh, drop });
    const g = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, world);
    if (vb) {
      anims.push(world.animate([{ transform: 'translateY(0px)' }, { transform: `translateY(${drop.toFixed(0)}px)` }], { duration: J.panFor, delay: J.pan, easing: 'cubic-bezier(.55,0,.35,1)', fill: 'forwards' }));
      ecDragonEye(svgEl('g', {}, page), anims, { vw, vh, drop });
    }
    const glow = k => k === 1 ? '#c9ced8' : EC_TEAM[k], core = k => k === 1 ? '#e8ecf4' : EC_TEAM[k];
    let seed = 41;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const out = p => p[0] < -20 || p[0] > vw + 20 || p[1] < -20 || p[1] > vh + 20;
    // a jagged run from p heading `ang` (radians) until it leaves the window or runs `max` steps
    const run = (p, ang, max) => {
      const line = [p];
      for (let i = 0; i < max && !out(line[line.length - 1]); i++) {
        const q = line[line.length - 1], step = 34 + rnd() * 30, a = ang + (rnd() - .5) * 0.7;
        line.push([q[0] + Math.cos(a) * step, q[1] + Math.sin(a) * step]);
      }
      return line;
    };
    const draw = (line, k, t, main) => {
      if (line.length < 2) return;
      const d = 'M' + line.map(v => v[0].toFixed(1) + ' ' + v[1].toFixed(1)).join(' L');
      let L = 0;
      for (let i = 1; i < line.length; i++) L += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
      const du = Math.max(300, L * 0.9);
      [[main ? 10 : 6, .7, main ? 4 : 3], [main ? 3 : 1.6, 1, 0]].forEach(([w, o, bl]) => {
        const cr = svgEl('path', { d, stroke: bl ? glow(k) : core(k), 'stroke-width': w, opacity: 0, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, g);
        if (bl) cr.style.filter = `blur(${bl}px)`;
        anims.push(cr.animate([{ strokeDashoffset: 1, opacity: o }, { strokeDashoffset: 0, opacity: o }], { duration: du, delay: t, easing: 'cubic-bezier(.3,.6,.5,1)', fill: 'forwards' }));
        anims.push(cr.animate([{ opacity: o }, { opacity: 0 }], { duration: 800, delay: Math.max(t + du + 200, close - from), easing: 'ease-in', fill: 'forwards' }));
      });
      return du;
    };
    edges.forEach(e => {
      const p = scr(e.x, e.y), t = Math.max(0, e.t - from);
      const ang = e.up ? -Math.PI / 2 + (rnd() - .5) * 0.5 : (e.side > 0 ? 0 : Math.PI) + (rnd() - .5) * 0.5;
      const main = run(p, ang, 40), du = draw(main, e.k, t, true) || 0;
      // it splits as it goes: branches peel off up and down (left and right on the climbing ones)
      for (let b = 2; b < main.length - 1; b += 2 + Math.floor(rnd() * 2)) {
        const side = (b + e.k) % 2 ? 1 : -1, ba = ang + side * (0.6 + rnd() * 0.5);
        const br = run(main[b], ba, 3 + Math.floor(rnd() * 5));
        draw(br, e.k, t + du * b / (main.length - 1), false);
        if (br.length > 3 && rnd() < .5) draw(run(br[2], ba + side * 0.5, 3), e.k, t + du * b / (main.length - 1) + 200, false);
      }
      // a flash where it breaks out of the bay
      const burst = svgEl('circle', { cx: p[0], cy: p[1], r: 14, fill: glow(e.k), opacity: 0 }, g);
      burst.style.transformBox = 'fill-box'; burst.style.transformOrigin = 'center'; burst.style.filter = 'blur(5px)';
      anims.push(burst.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: .9, transform: 'scale(1.4)', offset: .25 }, { opacity: 0, transform: 'scale(2.4)' }], { duration: 600, delay: t, easing: 'ease-out', fill: 'forwards' }));
    });
    return Promise.allSettled(anims.map(a => a.finished)).then(() => page.remove());
  }

  // The way home, drawn in window pixels so it can leave the bay: down its root (or out of the joint) to the floor, along it and up
  // to the key's own shards on the rack. With no rack to go to, the shards sink back into the floor under the robot.
  function ecShardsHome({ bay, vb, bbox, rack, roots, crowns }) {
    if (typeof document === 'undefined' || !bay.getScreenCTM || !bay.createSVGPoint) return null;
    const ctm = bay.getScreenCTM();
    if (!ctm) return null;
    const scr = (x, y) => { const q = bay.createSVGPoint(); q.x = x; q.y = y; const r = q.matrixTransform(ctm); return [r.x, r.y]; };
    const pair = bbox.width > bbox.height * 2, cy = bbox.y + bbox.height / 2;
    const joints = pair ? [[bbox.x + bbox.height / 2, cy], [bbox.x + bbox.width - bbox.height / 2, cy]] : [[bbox.x + bbox.width / 2, cy]];
    const [colX, floor] = scr(bbox.x + bbox.width / 2, vb.y + vb.height * 0.955);
    // the five shards of the key on the rack (the key art draws them past the globe's rim at these angles)
    const keySvg = rack && (String(rack.tagName).toLowerCase() === 'svg' ? rack : rack.querySelector && rack.querySelector('svg'));
    const km = keySvg && keySvg.getScreenCTM && keySvg.getScreenCTM();
    const kp = (x, y) => { const q = keySvg.createSVGPoint(); q.x = x; q.y = y; const r = q.matrixTransform(km); return [r.x, r.y]; };
    const dest = km ? EC_ANGLE.map(a => kp(EC_C[0] + Math.cos(a * Math.PI / 180) * (EC_R + 8), EC_C[1] + Math.sin(a * Math.PI / 180) * (EC_R + 8))) : null;
    const crest = km ? { c: kp(EC_C[0], EC_C[1]), r: Math.max(6, Math.hypot(...[0, 1].map(i => kp(EC_C[0] + EC_R, EC_C[1])[i] - kp(EC_C[0], EC_C[1])[i]))) } : null;
    const page = pageLayer();
    if (!page) return null;
    const anims = [];
    const g = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, page);
    const ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    let last = 0;
    EC_TEAM.forEach((c, k) => {
      const ink = k === 1 ? '#c9ced8' : c, a = EC_ANGLE[k] * Math.PI / 180, off = (k - 2) * 6;
      const j = scr(...joints[k % joints.length]);
      const cr = crowns && crowns[k];
      let pts;
      if (cr) {                                                   // from its crown: up and over in one arc, home
        const s0 = scr(cr.x, cr.y), end = dest ? dest[k] : [colX + off, floor + 4];
        const lift = dest ? Math.max(90, Math.hypot(end[0] - s0[0], end[1] - s0[1]) * 0.38) : 40;
        const c1 = [s0[0] + (end[0] - s0[0]) * 0.25, Math.min(s0[1], end[1]) - lift];
        pts = [];
        for (let i = 0; i <= 18; i++) {
          const u = i / 18, v = 1 - u;
          pts.push([v * v * s0[0] + 2 * v * u * c1[0] + u * u * end[0], v * v * s0[1] + 2 * v * u * c1[1] + u * u * end[1]]);
        }
      } else {
        pts = roots && roots[k] ? roots[k].map(p => scr(p[0], p[1]))
          : [j, [j[0] + Math.cos(a) * 30, j[1] + Math.sin(a) * 22], [colX + off, floor - 5 - Math.abs(off) * 0.4]];
        if (dest) pts.push([dest[k][0], pts[pts.length - 1][1]], dest[k]);
      }
      const big = cr ? cr.size * Math.hypot(ctm.a, ctm.b) / 8 : 1;   // it leaves the crown at the crown's size
      const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
      const L = segs.reduce((x, y) => x + y, 0) || 1;
      const at = d => {                                          // point and heading a distance d along the way
        for (let i = 0; i < segs.length; i++) {
          if (d <= segs[i] || i === segs.length - 1) {
            const u = segs[i] ? Math.min(1, d / segs[i]) : 1, p = pts[i], q = pts[i + 1];
            return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI + 90];
          }
          d -= segs[i];
        }
        return [...pts[pts.length - 1], 0];
      };
      const dur = Math.max(1800, Math.min(3200, L * 2.4)), delay = cr ? cr.delay : k * 130, tail = 70;
      last = Math.max(last, delay + dur);
      const trail = svgEl('path', { d: 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L'), stroke: ink, 'stroke-width': 3, opacity: 0.85, style: `filter: drop-shadow(0 0 3px ${ink})`,
        'stroke-dasharray': `${tail} ${(L + tail + 10).toFixed(0)}`, 'stroke-dashoffset': tail }, g);
      const shard = svgEl('g', { opacity: 0 }, g);
      svgEl('path', { d: ecShardPath(8), fill: c, stroke: k === 1 ? '#e8ecf4' : '#fff6dc', 'stroke-width': 1.2 }, shard);
      const N = 40, moves = [], dashes = [];
      for (let i = 0; i <= N; i++) {
        const d = ease(i / N) * L, [x, y, r] = at(d), sc = big + (1 - big) * Math.min(1, i / N / 0.3);
        moves.push({ offset: i / N, opacity: 1, transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(0)}deg) scale(${sc.toFixed(3)})` });
        dashes.push({ offset: i / N, strokeDashoffset: (tail - d).toFixed(1) });
      }
      anims.push(shard.animate(moves, { duration: dur, delay, easing: 'linear', fill: 'forwards' }));
      anims.push(trail.animate(dashes, { duration: dur, delay, easing: 'linear', fill: 'forwards' }));
      shard.style.filter = `drop-shadow(0 0 3px ${ink})`;
      // the trail sparkles (Axel, 2026-12-12): little stars twinkle where the shard has just passed
      const when = u => { let lo = 0, hi = 1; for (let n = 0; n < 18; n++) { const m = (lo + hi) / 2; if (ease(m) < u) lo = m; else hi = m; } return lo; };
      for (let n = 1; n <= 14; n++) {
        const u = n / 15, [x, y] = at(u * L), side = n % 2 ? 1 : -1, sz = n % 3 ? 2.6 : 3.8;
        const star = svgEl('path', { d: `M0 ${-sz} L${sz * .25} ${-sz * .25} L${sz} 0 L${sz * .25} ${sz * .25} L0 ${sz} L${-sz * .25} ${sz * .25} L${-sz} 0 L${-sz * .25} ${-sz * .25} Z`,
          fill: n % 3 ? '#ffffff' : ink, opacity: 0 }, g);
        star.style.transformBox = 'view-box'; star.style.transformOrigin = '0px 0px';
        const sx = x + side * (3 + n % 4), sy = y + (n % 5) - 2, tf = (sc, r) => `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) rotate(${r}deg) scale(${sc})`;
        anims.push(star.animate([{ transform: tf(0, 0), opacity: 0 }, { transform: tf(1.1, 30), opacity: 1, offset: .3 }, { transform: tf(0, 90), opacity: 0 }],
          { duration: 620, delay: delay + dur * when(u) + 60, easing: 'ease-out', fill: 'forwards' }));
      }
      // arrival: the trail pulls in, the shard sets into the key with a ring in its colour
      anims.push(trail.animate([{ strokeDashoffset: tail - L }, { strokeDashoffset: -L }], { duration: 320, delay: delay + dur, easing: 'ease-out', fill: 'forwards' }));
      anims.push(shard.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, delay: delay + dur, fill: 'forwards' }));
      const [ex, ey] = pts[pts.length - 1];
      const ring = svgEl('circle', { cx: ex, cy: ey, r: 5, stroke: ink, 'stroke-width': 2.5, opacity: 0 }, g);
      ring.style.transformBox = 'fill-box'; ring.style.transformOrigin = 'center';
      anims.push(ring.animate([{ transform: 'scale(.4)', opacity: 1 }, { transform: 'scale(3.4)', opacity: 0 }], { duration: 560, delay: delay + dur, easing: 'ease-out', fill: 'forwards' }));
      const spark = svgEl('circle', { cx: ex, cy: ey, r: 3.5, fill: '#ffffff', opacity: 0 }, g);
      anims.push(spark.animate([{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 0 }], { duration: 320, delay: delay + dur, fill: 'forwards' }));
      // the click as it seats: a glow in its colour and a white star glint across it
      const seatGlow = svgEl('circle', { cx: ex, cy: ey, r: 9, fill: ink, opacity: 0 }, g);
      seatGlow.style.transformBox = 'fill-box'; seatGlow.style.transformOrigin = 'center'; seatGlow.style.filter = 'blur(4px)';
      anims.push(seatGlow.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.3)', opacity: .9, offset: .2 }, { transform: 'scale(1.6)', opacity: 0 }],
        { duration: 520, delay: delay + dur, easing: 'ease-out', fill: 'forwards' }));
      const glint = svgEl('path', { d: 'M0 -14 L2 -2 L14 0 L2 2 L0 14 L-2 2 L-14 0 L-2 -2 Z', fill: '#ffffff', opacity: 0 }, g);
      glint.style.transformBox = 'view-box'; glint.style.transformOrigin = '0px 0px';
      const gt = (sc, r) => `translate(${ex.toFixed(1)}px, ${ey.toFixed(1)}px) rotate(${r}deg) scale(${sc})`;
      anims.push(glint.animate([{ transform: gt(0, 0), opacity: 0 }, { transform: gt(1, 20), opacity: 1, offset: .3 }, { transform: gt(0, 60), opacity: 0 }],
        { duration: 460, delay: delay + dur + 20, easing: 'ease-out', fill: 'forwards' }));
      // and the key's own shard appears in its place on the rim with a small pop
      anims.push(g.animate([{ opacity: 1 }, { opacity: 1 }], { duration: delay + dur }));
      anims[anims.length - 1].finished.then(() => {
        ecRackWait(rack, k, false);
        const svg = rack && (String(rack.tagName).toLowerCase() === 'svg' ? rack : rack.querySelector && rack.querySelector('svg'));
        const em = svg && svg.querySelector('[id$="-emblem"]'), node = em && em.children[EC_SHARD + k];
        if (!node) return;
        node.style.transformBox = 'fill-box'; node.style.transformOrigin = 'center';
        node.animate([{ transform: 'scale(.2)' }, { transform: 'scale(1.8)', offset: 0.4 }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
      }, () => {});
    });
    // when the last one is home the key's crest glows once, coral then white
    if (crest) {
      const glow = svgEl('circle', { cx: crest.c[0], cy: crest.c[1], r: crest.r * 1.2, fill: '#fff3e6', opacity: 0 }, g);
      anims.push(glow.animate([{ opacity: 0 }, { opacity: .55, offset: .25 }, { opacity: 0 }], { duration: 700, delay: last + 80, easing: 'ease-out', fill: 'forwards' }));
      const wave = svgEl('circle', { cx: crest.c[0], cy: crest.c[1], r: crest.r, stroke: '#F18D70', 'stroke-width': 3, opacity: 0 }, g);
      wave.style.transformBox = 'fill-box'; wave.style.transformOrigin = 'center';
      anims.push(wave.animate([{ transform: 'scale(.6)', opacity: .95 }, { transform: 'scale(2.6)', opacity: 0 }], { duration: 800, delay: last + 80, easing: 'ease-out', fill: 'forwards' }));
    }
    return Promise.allSettled(anims.map(a => a.finished)).then(() => page.remove());
  }

  // click: the Earth answers with an uneven heartbeat, the beasts loom behind the key and the shards leave; flight: the
  // carry round the hangar; landing: the roar, the quake and the floor cracks, the jaws of fangs bite, the camera pans up
  // the snout to the dragon's eye, then the shards go home (Axel's picks, 2026-12-11 and 2026-12-12)
  themes.changeman = { charge: earthClick, flight: earthFlight() };
})(typeof window !== 'undefined' ? window : globalThis);
