// The key's own animation in the season-complete moment (docs/DESIGN.md, "Part install").
// Generic for every key: it only uses the shared layers of keys/vector-keys.js
// (frame, lines, emblem, marks, socket, socket-core, glint), so new keys get it for free.
//
//   const turn = SentaiKeyTurn.mount(holder, seasonId, { label, accent });
//   await turn.play({ onSeal, seat })   // seat (unless seat: false), 3D turn with metal edge, seal lights, lines charge,
//                                 // enamel floods out from the seal, marks pop, glint sweeps the bow
//   turn.finish()                 // final state without motion
//   turn.sealPoint(stage)         // {x, y} of the seal in the stage's pixels (start of the part glint)
(function (root) {
  'use strict';
  const VB = { w: 240, h: 545 };

  const SVF_RIDE = 4800;   // Sun Vulcan's ride along the sunbeam, ms (used by the themes below)
  const DYF_RIDE = 11000;   // Dynaman's run: the roll-call blasts, the giant atom and the drill run, ms (Axel, 2026-12-12: "Faster all round", then "meet in the middle" at 10 s, then 11 s to fit the charges spread round the screen; was 12500)
  const DYL_SLOW = 1.7;     // Dynaman's landing plays this much slower (Axel, 2026-12-12: "goes too quick to appreciate the details")
  const BIF_RIDE = 11000;   // Bioman's ride down the helix and the artery, ms (Axel, 2026-12-12)
  const GVF_RIDE = 13000;   // Goggle-V's relay through the five apparatus, ms (used by the themes below)

  // Season themes: afterFlood runs on the key; flight is passed to SentaiInstall for the part's trip.
  const themes = {
    // click: machines creep over the page, the Bio Planet rises and its lineage burns them away, the key splits into
    // five cells and grows vines; flight: zips down a helix and rides an artery at the heart's pace; landing: flatline
    // to life, cell division bloom, a garden in the bay and the robot comes alive (Axel's picks, 2026-12-12)
    bioman: { charge: bioInfusion, flight: { cue: bioCue, route: bioRoute, duration: BIF_RIDE, wake: false, easing: 'linear', trail: bioTrail, land: bioLanding } },
    // click: a lab over the page, five flasks pour the team's colours into the key and the lab blows away; flight:
    // rides the roll-call blasts, pinballs between a giant atom's electrons, drills under the floor and bursts up
    // into the foot; landing: a bigger detonation and a fireworks finale (Axel's picks, 2026-12-12)
    dynaman: { charge: dyClick, flight: { cue: dyLaunchCue, route: dyRoute, duration: DYF_RIDE, wake: false, easing: 'linear', trail: dyTrail, land: atomBurst } },
    'goggle-v': { charge: gvClick, flight: { cue: gvLaunchCue, route: gvRelayRoute, duration: GVF_RIDE, wake: false, easing: 'linear', trail: gvRelayTrail, land: gvLanding } },
    // click: one sunrise over a horizon across the page, then an eclipse over the whole page; flight: slides down a
    // sunbeam while the hangar goes from sunset to night; landing: the sun rises behind the robot, its light finds sky,
    // sea and land on the back wall, and a bigger solar flare (Axel's picks, 2026-12-12)
    sunvulcan: { charge: sunriseClick, flight: { cue: svBeamCue, route: svRoutePts, duration: SVF_RIDE, wake: false, easing: 'cubic-bezier(.35,.2,.98,.35)', trail: sunApproach, land: svLanding } },
    // flight: rides a power line down a strip of board that unrolls from the bench, under a storm that follows it;
    // landing: a bolt drives it in, the hangar becomes a board, the emblem draws itself, the mecha's outline lights up
    denziman: { afterFlood: sparkDenziman, flight: { cue: dzTrackCue, route: dzRoutePts, duration: 3400, wake: false, trail: dzRideTrail, land: sparkBurst } },
    // rebuild in progress (Axel, 2026-12-11: "the Earth answers"): new key art, click and flight; the dragon landing is replaced next
    changeman: { charge: earthClick, flight: earthFlight() },
    // click: one long breath, the lotus blooms, the palm strike; flight: a petal on a brush stroke of aura, in a five-colour flame;
    // landing: the flame sinks in, a palm print of aura, the fist and palm salute (Axel's picks, 2026-12-11)
    maskman: { charge: lotusClick, flight: { duration: 2600, path: mmRecordEnds, trail: mmTrail, land: mmLanding } },
    // click: the habitats cross the page and the beasts wake up on the academy badge; flight: drawn as a blueprint, the
    // falcon carries the part along it and the lion and dolphin circle it (Axel's picks, 2026-12-11)
    liveman: { charge: beastClick, flight: { cue: lvBlueprintCue, duration: 5200, wake: false, trail: lvCarryTrail, land: lvLanding } },
    // flight: warp jumps (Axel's pick, 2026-12-11): three straight dashes, about 760 ms each with a hold between
    flashman: { charge: supernovaClick, flight: { cue: lightspeedCue, duration: 2280, dash: true, rest: 0.5, path: warpJumpPath, trail: warpJumpTrail,
      land: starConstellation } }
  };

  const SVGNS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs, parent) => {
    const e = document.createElementNS(SVGNS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };

  // Dynaman: three electron orbits whirl round the flying part (stage pixels), tilted 0, 60 and 120 degrees.
  const ATOM_TILTS = [0, Math.PI / 3, 2 * Math.PI / 3];
  function orbitPath(cx, cy, rx, ry, tilt) {
    let d = '';
    for (let k = 0; k <= 32; k++) {
      const a = k / 32 * Math.PI * 2, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
      d += (k ? ' L' : 'M') + (cx + x * Math.cos(tilt) - y * Math.sin(tilt)).toFixed(1) + ' ' + (cy + x * Math.sin(tilt) + y * Math.cos(tilt)).toFixed(1);
    }
    return d + ' Z';
  }
  function onOrbit(cx, cy, rx, ry, tilt, a) {
    const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
    return [cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)];
  }

  function atomTrail({ overlay, pieces, stage, hidden }) {
    const group = svgEl('g', { 'aria-hidden': 'true' }, overlay);
    // the smoke goes behind the part, so the part stays in sight while it hangs or turns in its own smoke
    const smoke = svgEl('g', { 'aria-hidden': 'true' });
    overlay.insertBefore(smoke, overlay.firstChild);
    const sets = pieces.map(piece => ({
      piece,
      rings: ATOM_TILTS.map(() => svgEl('path', { fill: 'none', stroke: '#ffa651', 'stroke-width': 2, opacity: 0.85 }, group)),
      electrons: ATOM_TILTS.map(() => svgEl('circle', { r: 4.5, fill: '#fff5d6', stroke: '#ff8b30', 'stroke-width': 2 }, group)),
    }));
    const start = performance.now();
    let raf = 0, alive = true;
    (function frame(now) {
      if (!alive) return;
      const o = stage.getBoundingClientRect(), t = ((now || start) - start) / 1000;
      // (a flight that hides the part, as Dynaman's drill run does under the floor, hides its orbits too)
      const off = !!(hidden && hidden());
      if (group.getAttribute('opacity') !== (off ? '0' : '1')) { group.setAttribute('opacity', off ? '0' : '1'); smoke.setAttribute('opacity', off ? '0' : '1'); }
      if (off) { raf = requestAnimationFrame(frame); return; }
      // launched by the blast: the part sheds smoke as it flies
      for (const set of sets) {
        if (Math.random() < 0.5) {
          const r0 = set.piece.getBoundingClientRect();
          const puff = svgEl('circle', { cx: r0.left - o.left + r0.width / 2, cy: r0.top - o.top + r0.height / 2, r: 6 + Math.random() * 6, fill: '#8b8580' }, smoke);
          puff.style.transformBox = 'fill-box'; puff.style.transformOrigin = 'center';
          puff.animate([{ opacity: 0.55, transform: 'scale(.6)' }, { opacity: 0, transform: `translate(${(Math.random() - 0.5) * 20}px, -16px) scale(2)` }],
            { duration: 600, fill: 'forwards' }).finished.then(() => puff.remove(), () => puff.remove());
        }
      }
      for (const set of sets) {
        const r = set.piece.getBoundingClientRect();
        const cx = r.left - o.left + r.width / 2, cy = r.top - o.top + r.height / 2;
        const rx = Math.max(24, Math.max(r.width, r.height) * 0.72), ry = rx * 0.32;
        ATOM_TILTS.forEach((tilt, i) => {
          const spin = tilt + t * 2.2; // the orbits themselves turn as the part flies
          set.rings[i].setAttribute('d', orbitPath(cx, cy, rx, ry, spin));
          const [ex, ey] = onOrbit(cx, cy, rx, ry, spin, t * 16 + i * 2.1);
          set.electrons[i].setAttribute('cx', ex.toFixed(1)); set.electrons[i].setAttribute('cy', ey.toFixed(1));
        });
      }
      raf = requestAnimationFrame(frame);
    })();
    return () => {
      alive = false; cancelAnimationFrame(raf);
      [group, smoke].forEach(g => g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' }).finished
        .then(() => g.remove(), () => g.remove()));
    };
  }

  // Dynaman: on contact the orbits blow out into giant atom rings sweeping the bay, the nucleus flashes in the
  // part, then the electrons settle into small orbits round it and fade. Upgrade (Axel's picks, 2026-12-12: "Bigger
  // detonation" and "Fireworks finale"): a bigger fireball with a second pulse, a harder and longer shake, a smoke
  // column up to the ceiling and a longer chain of atom bursts; then the smoke clears into a night sky and fireworks
  // in the five colours burst over the robot, some of them as atoms, ending in one burst of all five.
  function atomBurst({ robot, bbox }) {
    const bay = robot.ownerSVGElement || robot;
    const vb = bay.viewBox && bay.viewBox.baseVal && bay.viewBox.baseVal.width ? bay.viewBox.baseVal : { x: 0, y: 0, width: 400, height: 560 };
    const cx = bbox.x + bbox.width / 2, cy = bbox.y + bbox.height / 2;
    // every animation of the landing plays DYL_SLOW times slower (the times below stay in the landing's own clock)
    const anims = [], push0 = anims.push.bind(anims);
    anims.push = (...as) => { as.forEach(a => { if (a && typeof a.playbackRate === 'number') a.playbackRate = 1 / DYL_SLOW; }); return push0(...as); };
    // Critical mass (Axel, 2026-12-12): the five electrons spiral in onto the part (CM), everything holds still while
    // it glows white-hot (FREEZE), then it detonates (DET)
    const CM = 620, FREEZE = 260, DET = CM + FREEZE;
    const floorY = vb.y + vb.height - 72;

    // the lab from the click shows up on the bay walls as the part comes down
    const lab = dyBayLab(bay, robot, vb, floorY, a => (anims.push(a), a), DET);

    // 1. critical mass: the bay dims, three atom rings snap inward and the five electrons spiral in onto the part,
    // which strains white-hot, then holds dead still for a beat
    const dim = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: '#08070c', 'aria-hidden': 'true', 'pointer-events': 'none' });
    bay.appendChild(dim);
    anims.push(dim.animate([{ opacity: 0 }, { opacity: 0.5, offset: CM / DET * 0.8 }, { opacity: 0.62, offset: CM / DET }, { opacity: 0.68 }], { duration: DET, easing: 'ease-in', fill: 'forwards' }));
    const implode = svgEl('g', { fill: 'none', 'aria-hidden': 'true', 'pointer-events': 'none' });
    bay.appendChild(implode);
    const mid = Math.max(vb.width, vb.height) * 0.4;
    ATOM_TILTS.forEach((tilt, i) => {
      const ring = svgEl('g', {}, implode);
      svgEl('path', { d: orbitPath(cx, cy, mid, mid * 0.3, tilt), stroke: '#ffb35c', 'stroke-width': 7 }, ring);
      svgEl('path', { d: orbitPath(cx, cy, mid, mid * 0.3, tilt), stroke: '#fffaf0', 'stroke-width': 2.5 }, ring);
      ring.style.transformBox = 'view-box'; ring.style.transformOrigin = `${cx}px ${cy}px`;
      anims.push(ring.animate([
        { transform: 'scale(1) rotate(0deg)', opacity: 0 }, { transform: 'scale(.8) rotate(-30deg)', opacity: 1, offset: 0.25 },
        { transform: 'scale(.03) rotate(-120deg)', opacity: 1 },
      ], { duration: CM, delay: i * 15, easing: 'cubic-bezier(.6,0,.9,.4)', fill: 'forwards' }));
    });
    const strain = svgEl('circle', { cx, cy, r: Math.max(18, Math.max(bbox.width, bbox.height) * 0.35), fill: '#fff9e6' }, implode);
    strain.style.filter = 'drop-shadow(0 0 12px #ff9b42)';
    strain.style.transformBox = 'fill-box'; strain.style.transformOrigin = 'center';
    anims.push(strain.animate(Array.from({ length: 9 }, (_, i) => ({
      opacity: i / 8, offset: i / 8 * CM / DET, transform: `translate(${i % 2 ? 2 : -2}px,0) scale(${0.3 + i * 0.06})` }))
      .concat([{ opacity: 1, offset: (CM + 40) / DET, transform: 'translate(0px,0) scale(0.86)' }, { opacity: 1, transform: 'translate(0px,0) scale(0.86)' }]), { duration: DET, fill: 'forwards' }));
    const hush = svgEl('circle', { cx, cy, r: Math.max(18, Math.max(bbox.width, bbox.height) * 0.35) * 1.6, fill: 'none', stroke: '#fffaf0', 'stroke-width': 2, opacity: 0 }, implode);
    anims.push(hush.animate([{ opacity: 0 }, { opacity: 0, offset: CM / DET }, { opacity: 0.9, offset: (CM + 30) / DET }, { opacity: 0.9 }], { duration: DET, fill: 'forwards' }));
    const R0 = Math.max(vb.width, vb.height) * 0.34;
    DY_TEAM.forEach((m, i) => {
      const e = svgEl('circle', { cx, cy, r: 7, fill: '#fff5d6', stroke: m.glow, 'stroke-width': 3, opacity: 0 }, implode);
      e.style.filter = `drop-shadow(0 0 6px ${m.glow})`;
      const frames = [];
      for (let k = 0; k <= 12; k++) {
        const u = k / 12, a = i * Math.PI * 2 / 5 + u * Math.PI * 2.5, r = R0 * (1 - u) * (1 - u * 0.15);
        frames.push({ transform: `translate(${(Math.cos(a) * r).toFixed(1)}px, ${(Math.sin(a) * r * 0.55).toFixed(1)}px)`, opacity: k === 0 ? 0 : k === 12 ? 0 : 1 });
      }
      anims.push(e.animate(frames, { duration: CM, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' }));
    });
    setTimeout(() => { dim.remove(); implode.remove(); }, (DET + 20) * DYL_SLOW);

    // 2. detonation, whole bay: white-out into an orange wash, the atom rings blow out past the walls
    const room = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none', fill: 'none' });
    bay.insertBefore(room, robot);
    const wash = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: '#ff9b42' }, room);
    anims.push(wash.animate([{ opacity: 0 }, { opacity: 0.65, offset: 0.1 }, { opacity: 0 }], { duration: 820, delay: DET, easing: 'ease-out', fill: 'both' }));
    const big = Math.max(vb.width, vb.height) * 0.78;
    ATOM_TILTS.forEach((tilt, i) => {
      const ring = svgEl('g', {}, room);
      svgEl('path', { d: orbitPath(cx, cy, big, big * 0.3, tilt), stroke: '#ff8b30', 'stroke-width': 16, opacity: 0.45 }, ring);
      svgEl('path', { d: orbitPath(cx, cy, big, big * 0.3, tilt), stroke: '#ffd08a', 'stroke-width': 6 }, ring);
      svgEl('path', { d: orbitPath(cx, cy, big, big * 0.3, tilt), stroke: '#fffaf0', 'stroke-width': 2 }, ring);
      // an electron rides each ring out
      const [ex, ey] = onOrbit(cx, cy, big, big * 0.3, tilt, i * 2.1 + 0.6);
      const e = svgEl('circle', { cx: ex, cy: ey, r: 14, fill: '#fffaf0', stroke: '#ff8b30', 'stroke-width': 5 }, ring);
      e.style.filter = 'drop-shadow(0 0 8px #ff9b42)';
      ring.style.transformBox = 'view-box'; ring.style.transformOrigin = `${cx}px ${cy}px`;
      anims.push(ring.animate([
        { transform: 'scale(.04) rotate(0deg)', opacity: 0 },
        { transform: 'scale(.06) rotate(1deg)', opacity: 1, offset: 0.02 },
        { transform: 'scale(.7) rotate(25deg)', opacity: 1, offset: 0.55 },
        { transform: 'scale(1.15) rotate(40deg)', opacity: 0 },
      ], { duration: 780, delay: DET + i * 40, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' }));
    });

    // camera shake: the whole bay jolts hard on the detonation, again on the second pulse, and rattles down
    const jolt = [[0, 0], [-15, 9], [14, -8], [-12, -7], [10, 8], [-9, 5], [12, -7], [-10, 6], [8, -5], [-6, 4], [5, -3], [-3, 2], [2, -1], [0, 0]];
    anims.push(bay.animate(jolt.map(([x, y]) => ({ transform: `translate(${x}px,${y}px)` })), { duration: 900, delay: DET, easing: 'linear' }));

    // shockwave: a dust wave rolls along the floor both ways from under the part, the bay lights stutter as it passes
    const dust = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    bay.insertBefore(dust, robot);
    [-1, 1].forEach(dir => {
      const wave = svgEl('g', {}, dust);
      [[0, 0, 46, 20], [-18, -10, 30, 16], [14, -14, 26, 14]].forEach(([dx, dy, rx, ry]) =>
        svgEl('ellipse', { cx: cx + dir * dx, cy: floorY + 30 + dy, rx, ry, fill: '#c9b8a2' }, wave));
      wave.style.transformBox = 'view-box'; wave.style.transformOrigin = `${cx}px ${floorY + 30}px`;
      const reach = dir * vb.width * 0.95;
      anims.push(wave.animate([
        { opacity: 0, transform: 'translateX(0) scale(.4,.6)' }, { opacity: 0.8, transform: `translateX(${reach * 0.3}px) scale(1.2,1)`, offset: 0.25 },
        { opacity: 0, transform: `translateX(${reach}px) scale(2,1.6) translateY(-20px)` },
      ], { duration: 800, delay: DET + 40, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' }));
    });
    const flicker = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: '#08070c', 'aria-hidden': 'true', 'pointer-events': 'none' });
    bay.appendChild(flicker);
    anims.push(flicker.animate([0, 0.45, 0, 0.3, 0.05, 0.4, 0, 0].map((o, i, all) => ({ opacity: o, offset: i / (all.length - 1), easing: 'steps(1,end)' })),
      { duration: 520, delay: DET + 120, fill: 'both' }));

    // fireball, drawn over the robot: a white flash, then an orange ball that swallows the part and the robot's lower half,
    // and turns to the smoke that fills the bay
    const fire = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    bay.appendChild(fire);
    const R = Math.max(90, vb.width * 0.42);
    const lobes = [[0, 0, 1], [-0.55, -0.25, 0.7], [0.55, -0.3, 0.72], [0, -0.7, 0.75], [-0.35, 0.35, 0.6], [0.4, 0.35, 0.6]];
    const ball = svgEl('g', {}, fire);
    lobes.forEach(([dx, dy, k]) => svgEl('circle', { cx: cx + dx * R, cy: cy + dy * R, r: R * k, fill: '#f0642a' }, ball));
    lobes.forEach(([dx, dy, k]) => svgEl('circle', { cx: cx + dx * R * 0.8, cy: cy + dy * R * 0.8, r: R * k * 0.68, fill: '#ffb347' }, ball));
    svgEl('circle', { cx, cy: cy - R * 0.1, r: R * 0.45, fill: '#fff4d0' }, ball);
    ball.style.transformBox = 'view-box'; ball.style.transformOrigin = `${cx}px ${cy}px`;
    anims.push(ball.animate([
      { opacity: 0, transform: 'scale(.15)', filter: 'none' },
      { opacity: 1, transform: 'scale(1)', offset: 0.14, filter: 'none' },
      { opacity: 0.95, transform: 'translateY(-14px) scale(1.12)', offset: 0.4, filter: 'grayscale(.4) brightness(.85)' },
      { opacity: 0, transform: 'translateY(-70px) scale(1.4)', filter: 'grayscale(1) brightness(.6)' },
    ], { duration: 1500, delay: DET, easing: 'ease-out', fill: 'both' }));
    // a second pulse out of the heart of the fireball
    const pulse = svgEl('g', {}, fire);
    svgEl('circle', { cx, cy: cy - R * 0.15, r: R * 0.75, fill: '#ffb347' }, pulse);
    svgEl('circle', { cx, cy: cy - R * 0.2, r: R * 0.45, fill: '#fff4d0' }, pulse);
    pulse.style.transformBox = 'view-box'; pulse.style.transformOrigin = `${cx}px ${cy}px`;
    anims.push(pulse.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.1)', offset: 0.2 },
      { opacity: 0, transform: 'translateY(-40px) scale(1.5)', filter: 'grayscale(.8)' }], { duration: 900, delay: DET + 380, easing: 'ease-out', fill: 'both' }));
    // the smoke column: puffs stacking up from the fireball to the ceiling, spreading into a cap under it
    const column = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    bay.insertBefore(column, robot);
    const ceiling = vb.y + 20, steps = 10;
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1), y = cy - R * 0.4 - (cy - R * 0.4 - ceiling) * f, r = R * (0.42 + f * 0.25);
      const puff = svgEl('circle', { cx: cx + Math.sin(i * 1.7) * R * 0.12, cy: y, r, fill: i % 2 ? '#857e78' : '#756e69' }, column);
      puff.style.transformBox = 'fill-box'; puff.style.transformOrigin = 'center';
      anims.push(puff.animate([{ opacity: 0, transform: `translateY(${(R * 0.8).toFixed(0)}px) scale(.4)` }, { opacity: 0.7, transform: 'translateY(0px) scale(1)', offset: 0.25 },
        { opacity: 0.55, transform: 'translateY(-10px) scale(1.25)', offset: 0.65 }, { opacity: 0, transform: 'translateY(-30px) scale(1.5)' }],
        { duration: 2300, delay: DET + 250 + i * 110, easing: 'ease-out', fill: 'both' }));
    }
    [-1, 1].forEach(side => {
      const cap = svgEl('ellipse', { cx, cy: ceiling + R * 0.25, rx: R * 0.8, ry: R * 0.35, fill: '#7d7671' }, column);
      cap.style.transformBox = 'fill-box'; cap.style.transformOrigin = 'center';
      anims.push(cap.animate([{ opacity: 0, transform: 'translateX(0px) scale(.4)' }, { opacity: 0.6, transform: `translateX(${side * R * 0.4}px) scale(1)`, offset: 0.35 },
        { opacity: 0, transform: `translateX(${side * R * 1.4}px) scale(1.6, 1.2)` }], { duration: 1900, delay: DET + 1300, easing: 'ease-out', fill: 'both' }));
    });
    const white = svgEl('circle', { cx, cy, r: R * 1.4, fill: '#fffdf4' }, fire);
    white.style.transformBox = 'fill-box'; white.style.transformOrigin = 'center';
    anims.push(white.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)', offset: 0.3 }, { opacity: 0, transform: 'scale(1.3)' }],
      { duration: 260, delay: DET, easing: 'ease-out', fill: 'both' }));

    const front = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, robot);
    // afterwards: electrons settle into small orbits round the part, then fade
    const rx = Math.max(30, bbox.width * 0.75), ry = rx * 0.3;
    const settle = svgEl('g', { fill: 'none' }, front);
    const rings = ATOM_TILTS.map(tilt => svgEl('path', { d: orbitPath(cx, cy, rx, ry, tilt), stroke: '#ffa651', 'stroke-width': 1.6, opacity: 0.8 }, settle));
    const electrons = ATOM_TILTS.map(() => svgEl('circle', { r: 4, fill: '#fff5d6', stroke: '#ff8b30', 'stroke-width': 1.6 }, settle));
    anims.push(settle.animate([{ opacity: 0 }, { opacity: 0, offset: 0.2 }, { opacity: 1, offset: 0.35 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }],
      { duration: 1000, delay: DET, fill: 'both' }));
    const start = performance.now() + DET * DYL_SLOW;
    let finish;
    anims.push({ finished: new Promise(resolve => { finish = resolve; }) });
    (function frame(now) {
      const t = Math.max(0, (now - start) / 1000 / DYL_SLOW);
      if (t >= 1) { finish(); return; }
      ATOM_TILTS.forEach((tilt, i) => {
        const [ex, ey] = onOrbit(cx, cy, rx, ry, tilt, t * 11 * (1 - t * 0.5) + i * 2.1); // slowing down as they settle
        electrons[i].setAttribute('cx', ex.toFixed(1)); electrons[i].setAttribute('cy', ey.toFixed(1));
      });
      requestAnimationFrame(frame);
    })(start);

    // the roll-call pyro and the smoke (the fission chain in the fireworks finale replaced the ring of small atom bursts)
    const chain = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    bay.insertBefore(chain, robot);

    // roll-call finale: five explosions in the member colours, in sequence along the bay floor behind the robot
    const DYNA = ['#e33b32', '#3a3a44', '#2f6fe0', '#f2c230', '#ff6fae'];
    const finale = DET + 1150;
    DYNA.forEach((colour, i) => {
      const x = vb.x + vb.width * (0.14 + i * 0.18), boom = svgEl('g', {}, chain);
      const R = Math.min(90, vb.width * 0.09);
      [[0, 0, 1], [-0.45, -0.35, 0.7], [0.45, -0.3, 0.72], [0, -0.75, 0.6]].forEach(([dx, dy, k]) =>
        svgEl('circle', { cx: x + dx * R, cy: floorY + dy * R, r: R * k, fill: colour, opacity: 0.85 }, boom));
      svgEl('circle', { cx: x, cy: floorY - R * 0.2, r: R * 0.6, fill: '#ffb347' }, boom);
      svgEl('circle', { cx: x, cy: floorY - R * 0.15, r: R * 0.32, fill: '#fff4d0' }, boom);
      boom.style.transformBox = 'view-box'; boom.style.transformOrigin = `${x}px ${floorY}px`;
      anims.push(boom.animate([
        { opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.1)', offset: 0.18 },
        { opacity: 0.85, transform: 'translateY(-20px) scale(1.25)', offset: 0.5, filter: 'grayscale(.3)' },
        { opacity: 0, transform: 'translateY(-60px) scale(1.45)', filter: 'grayscale(1)' },
      ], { duration: 760, delay: finale + i * 140, easing: 'ease-out', fill: 'both' }));
    });

    // the smoke: born from the fireball, it billows out to fill the bay, holds through the roll-call, then drifts up and clears
    const haze = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    bay.insertBefore(haze, robot);
    bay.insertBefore(chain, robot); // the roll-call blasts burst through the smoke, not behind it
    const veil = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: '#6f6a66' }, haze);
    anims.push(veil.animate([{ opacity: 0 }, { opacity: 0.4, offset: 0.25 }, { opacity: 0.34, offset: 0.65 }, { opacity: 0 }],
      { duration: 2600, delay: DET + 350, fill: 'both' }));
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2 + Math.random() * 0.3, far = 0.35 + Math.random() * 0.4;
      const tx = Math.cos(ang) * vb.width * far, ty = Math.sin(ang) * vb.height * far * 0.6;
      const puff = svgEl('circle', { cx, cy, r: 26 + Math.random() * 24, fill: i % 2 ? '#8b8580' : '#7a736e' }, haze);
      puff.style.transformBox = 'fill-box'; puff.style.transformOrigin = 'center';
      anims.push(puff.animate([
        { opacity: 0, transform: 'translate(0,0) scale(.5)' },
        { opacity: 0.6, transform: `translate(${tx * 0.6}px,${ty * 0.6}px) scale(1.6)`, offset: 0.3 },
        { opacity: 0.45, transform: `translate(${tx}px,${ty - 30}px) scale(2.2)`, offset: 0.7 },
        { opacity: 0, transform: `translate(${tx}px,${ty - 120 - Math.random() * 60}px) scale(2.6)` },
      ], { duration: 2400, delay: DET + 380 + i * 25, easing: 'ease-out', fill: 'both' }));
    }
    for (let i = 0; i < 16; i++) {
      const x = vb.x + Math.random() * vb.width, y = vb.y + Math.random() * vb.height * 0.5;
      const ember = svgEl('circle', { cx: x, cy: y, r: 1.6 + Math.random() * 1.6, fill: '#ffb347' }, haze);
      anims.push(ember.animate([{ opacity: 0, transform: 'translateY(0)' }, { opacity: 1, offset: 0.2 }, { opacity: 0, transform: `translate(${(Math.random() - 0.5) * 30}px, ${60 + Math.random() * 80}px)` }],
        { duration: 1300, delay: finale + 900 + Math.random() * 300, fill: 'both' }));
    }

    // robot as the nucleus, then the fireworks finale: the fission chain out of the fireball, the night sky, and the
    // electrons flying off the robot into one giant atom
    const keep = a => (anims.push(a), a), volleyAt = DET + 1500;
    const nucleus = dyNucleus(bay, robot, vb, keep, DET + 40, volleyAt);
    const show = dyBayFireworks(bay, robot, vb, { x: cx, y: cy }, keep, DET + 80, nucleus, volleyAt);

    return Promise.allSettled(anims.map(a => a.finished)).then(() => { room.remove(); front.remove(); chain.remove(); haze.remove(); dust.remove(); fire.remove(); flicker.remove(); column.remove(); show.remove(); nucleus.remove(); lab.remove(); });
  }


  // Bioman: the key's lime pulse runs across the page along a vein into the empty chest slot, which answers with a
  // heartbeat (lub-dub); each beat pumps lime light out through the parts already installed, like blood through veins.
  const BIO_LIME = '#d0ef72', BIO_GLOW = '#a6ec53', BIO_LIGHT = '#f1ffd1';
  const BIO_MEMBERS = ['#e8473c', '#3dbb5b', '#3c7fe0', '#f2c230', '#ff7fb0'];
  let bioCirculation = null; // the veins, handed from the cue to the landing

  async function chestHeartbeat({ robot, part, bbox, screen }) {
    // 1. the pulse crosses the page from the key's seal to the slot
    const page = screen && screen.key ? pageLayer() : null;
    if (page) {
      const { key: k, slot: t } = screen;
      const mx = (k.x + t.x) / 2, my = Math.min(k.y, t.y) - Math.max(40, Math.abs(k.x - t.x) * 0.25);
      const d = `M${k.x.toFixed(1)} ${k.y.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${t.x.toFixed(1)} ${t.y.toFixed(1)}`;
      const vein = svgEl('path', { d, fill: 'none', stroke: BIO_GLOW, 'stroke-width': 3, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1', opacity: 0.55 }, page);
      vein.style.filter = `drop-shadow(0 0 4px ${BIO_GLOW})`;
      const bead = svgEl('path', { d, fill: 'none', stroke: BIO_LIGHT, 'stroke-width': 7, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '0.12 1.2' }, page);
      bead.style.filter = `drop-shadow(0 0 8px ${BIO_LIME})`;
      vein.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 420, easing: 'ease-in', fill: 'forwards' });
      await bead.animate([{ strokeDashoffset: 0.12 }, { strokeDashoffset: -1 }], { duration: 460, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
      vein.animate([{ opacity: 0.55 }, { opacity: 0 }], { duration: 500, fill: 'forwards' }).finished.then(() => page.remove(), () => page.remove());
    }
    // 2. the heartbeat, and the circulation it starts
    const g = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, robot);
    const cx = bbox.x + bbox.width / 2, cy = bbox.y + bbox.height / 2;
    const glow = svgEl('ellipse', { cx, cy, rx: bbox.width * 0.62, ry: bbox.height * 0.62, fill: BIO_LIME }, g);
    glow.style.filter = `drop-shadow(0 0 12px ${BIO_GLOW})`;
    glow.style.transformBox = 'fill-box'; glow.style.transformOrigin = 'center';
    const veins = bioVeins(robot, part, cx, cy);
    if (veins) { veins.beat(0); veins.beat(250); }
    return glow.animate([
      { opacity: 0, transform: 'scale(.8)' }, { opacity: 0.75, transform: 'scale(1.05)', offset: 0.18 },
      { opacity: 0.15, transform: 'scale(.92)', offset: 0.42 }, { opacity: 0.6, transform: 'scale(1.1)', offset: 0.58 },
      { opacity: 0, transform: 'scale(1.2)' },
    ], { duration: 420, easing: 'ease-out' }).finished.then(() => g.remove(), () => g.remove());
  }

  // The veins: every outline of the installed parts (never the one being installed, never ghosts) traced in lime.
  // beat() sends pulses of light out along them, nearest parts first; they hold a faint glow through the flight.
  function bioVeins(robot, part, cx, cy) {
    if (bioCirculation) bioCirculation.remove();
    const layer = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, robot);
    const lines = [];
    const add = (g, hidden) => {
      for (const shape of g.querySelectorAll(':scope > path')) {
        if (!hidden && shape.getAttribute('stroke-dasharray')) continue; // a ghost outline, not an installed part
        const d = shape.getAttribute('d');
        const bb = shape.getBBox();
        const dist = Math.hypot(bb.x + bb.width / 2 - cx, bb.y + bb.height / 2 - cy);
        const base = svgEl('path', { d, stroke: BIO_GLOW, 'stroke-width': 2.2, opacity: 0 }, layer);
        const flow = svgEl('path', { d, stroke: BIO_LIGHT, 'stroke-width': 2.6, pathLength: 1, 'stroke-dasharray': '0.18 0.82', opacity: 0 }, layer);
        flow.style.filter = `drop-shadow(0 0 3px ${BIO_LIME})`;
        lines.push({ base, flow, dist, y: bb.y + bb.height / 2, newcomer: hidden });
      }
    };
    for (const g of robot.querySelectorAll(':scope > g[data-part-number]')) if (g !== part) add(g, false);
    if (!lines.length) { layer.remove(); return null; }
    const far = Math.max(...lines.map(l => l.dist)) || 1;
    const api = {
      beat(delay, only) {
        for (const l of lines) {
          if (only && !l.newcomer) continue;
          const lag = delay + (only ? 0 : 260 * l.dist / far);
          l.flow.animate([{ opacity: 0, strokeDashoffset: 0.18 }, { opacity: 1, offset: 0.15 }, { opacity: 0, strokeDashoffset: -0.82 }],
            { duration: 520, delay: lag, easing: 'ease-out' });
          l.base.animate([{ opacity: 0 }, { opacity: 0.8, offset: 0.2 }, { opacity: 0.28 }], { duration: 520, delay: lag, fill: 'forwards' });
        }
      },
      join(g) { add(g, true); },
      // a wave of life from the feet up: every vein lights in turn, lowest first
      wave(delay, duration) {
        const ys = lines.map(l => l.y), lo = Math.min(...ys), hi = Math.max(...ys), span = (hi - lo) || 1;
        for (const l of lines) {
          const lag = delay + duration * (hi - l.y) / span;
          l.flow.animate([{ opacity: 0, strokeDashoffset: 0.18 }, { opacity: 1, offset: 0.2 }, { opacity: 0, strokeDashoffset: -0.82 }],
            { duration: 700, delay: lag, easing: 'ease-out' });
          l.base.animate([{ opacity: 0.28 }, { opacity: 1, offset: 0.2 }, { opacity: 0.5 }], { duration: 900, delay: lag, fill: 'forwards' });
        }
      },
      fade(delay, duration) {
        return Promise.allSettled(lines.map(l => l.base.animate([{ opacity: 0.28 }, { opacity: 0.6, offset: 0.15 }, { opacity: 0 }],
          { duration, delay, fill: 'forwards' }).finished)).then(api.remove);
      },
      remove() { layer.remove(); if (bioCirculation === api) bioCirculation = null; },
    };
    bioCirculation = api;
    return api;
  }

  // Bioman flight (Axel's picks, 2026-12-12: zip down the helix, bloodstream ride, heartbeat pace, then "helix of
  // blood vessels" so the two read as one line). The part climbs to the top of a double helix whose strands are blood
  // vessels and slides down it like a zipper, the strands closing behind it; at the foot they uncoil into one artery
  // and it rides on to the robot with the same blood flowing beside it. It surges on every heartbeat and drifts between them, the
  // heart beating faster as it nears the robot, and a heart-monitor line traces its path. Stage pixels.
  let bioRelay = null;
  const bioClamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const bioD = pts => pts.map((p, i) => (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join(' ');

  // the heart monitor's trace, d ms after a beat: a small dip, the spike, a deeper dip, then the slow T wave
  function bioEcg(d) {
    if (!(d >= 0) || d >= 420) return 0;
    const seg = [[0, 0], [18, -0.18], [40, 1], [64, -0.4], [92, 0], [210, 0], [270, 0.24], [340, 0.24], [420, 0]];
    for (let i = 1; i < seg.length; i++) if (d <= seg[i][0]) {
      const [a, va] = seg[i - 1], [b, vb] = seg[i];
      return va + (vb - va) * (d - a) / (b - a);
    }
    return 0;
  }

  function bioRunGeo(start, slot, W, H) {
    W = Math.max(W, 200); H = Math.max(H, 200);
    const P = (x, y) => ({ x: bioClamp(x, 16, W - 16), y: bioClamp(y, 16, H - 16) });
    const T = P(W * 0.16, H * 0.09), E = P(W * 0.58, H * 0.45);
    const A1 = P(W * 0.24, H * 0.67), A2 = P(W * 0.5, H * 0.89);
    const A3 = P(Math.max(slot.x, W * 0.5) + W * 0.1, Math.max(slot.y + H * 0.18, (A2.y + slot.y) / 2));
    const pts = [], mark = {};
    // the climb from the bench to the top of the helix
    const qc = { x: start.x, y: T.y + (start.y - T.y) * 0.25 };
    for (let k = 0; k <= 24; k++) {
      const u = k / 24, v = 1 - u;
      pts.push({ x: v * v * start.x + 2 * v * u * qc.x + u * u * T.x, y: v * v * start.y + 2 * v * u * qc.y + u * u * T.y });
    }
    mark.helix0 = pts.length - 1;
    // down the helix's axis
    for (let k = 1; k <= 40; k++) pts.push({ x: T.x + (E.x - T.x) * k / 40, y: T.y + (E.y - T.y) * k / 40 });
    mark.helix1 = pts.length - 1;
    // the artery: a Catmull-Rom curve through its points into the slot
    const ctl = [T, E, A1, A2, A3, slot, slot], artery = [E];
    for (let s = 1; s < ctl.length - 2; s++) {
      const p0 = ctl[s - 1], p1 = ctl[s], p2 = ctl[s + 1], p3 = ctl[s + 2];
      for (let k = 1; k <= 24; k++) {
        const t = k / 24, t2 = t * t, t3 = t2 * t;
        const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        const p = { x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y) };
        pts.push(p); artery.push(p);
      }
    }
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    const L = cum[cum.length - 1] || 1;
    const acum = [0];
    for (let i = 1; i < artery.length; i++) acum.push(acum[i - 1] + Math.hypot(artery[i].x - artery[i - 1].x, artery[i].y - artery[i - 1].y));
    // the heartbeat: about 62 beats a minute at the bench, about 105 at the robot; each beat (lub) and its echo (dub)
    // push the part forward, and it drifts between them
    const D = BIF_RIDE, beats = [];
    for (let t = 420; t < D - 300;) { const I = 970 - 400 * Math.pow(t / D, 1.2); beats.push({ t, I }); t += I; }
    const vel = t => {
      let v = 0.2;
      for (const b of beats) {
        const d = t - b.t;
        if (d < -60 || d > b.I) continue;
        v += 1.7 * Math.exp(-Math.pow((d - 80) / (0.15 * b.I), 2)) + 0.6 * Math.exp(-Math.pow((d - 0.34 * b.I - 60) / (0.11 * b.I), 2));
      }
      return v;
    };
    const dt = 40, n = Math.round(D / dt), acc = [0];
    for (let i = 1; i <= n; i++) acc.push(acc[i - 1] + vel((i - 0.5) * dt) * dt);
    const posAt = (s, list = pts, c = cum) => {
      let lo = 0, hi = c.length - 1;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] <= s) lo = m; else hi = m; }
      const u = Math.min(1, Math.max(0, (s - c[lo]) / ((c[hi] - c[lo]) || 1)));
      return { x: list[lo].x + (list[hi].x - list[lo].x) * u, y: list[lo].y + (list[hi].y - list[lo].y) * u };
    };
    const sAtTime = t => {
      const f = bioClamp(t / dt, 0, n), i = Math.min(n - 1, Math.floor(f));
      return (acc[i] + (acc[i + 1] - acc[i]) * (f - i)) / acc[n] * L;
    };
    // the route: one point every 40 ms of the ride, each weighted so the part reaches it on time
    const route = [];
    let prev = { x: start.x, y: start.y };
    for (let i = 1; i <= n; i++) {
      const p = posAt(acc[i] / acc[n] * L);
      route.push({ x: p.x, y: p.y, w: dt / (Math.hypot(p.x - prev.x, p.y - prev.y) + 0.5) });
      prev = p;
    }
    const amp = bioClamp(Math.min(W, H) * 0.045, 10, 20);
    return { pts, route, beats, vel, sAtTime, T, E, artery, acum, posAt, hs0: cum[mark.helix0], hs1: cum[mark.helix1], amp, turns: 4.5, W, H };
  }

  // the run's art, drawn in the stage before the lift (Axel, 2026-12-12: "helix of blood vessels", one line): the
  // helix's two strands are blood vessels with blood running down inside them; ahead of the part they hang open, and
  // behind it they zip shut, rung by rung. At the bottom the strands uncoil and run together into the one artery
  // that carries on to the slot, so the blood that came down the helix flows on into the artery.
  function bioRunArt(stage, geo) {
    const mk = z => {
      const l = svgEl('svg', { 'aria-hidden': 'true' });
      l.style.cssText = `position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:${z}`;
      stage.appendChild(l);
      return l;
    };
    const back = mk(4), front = mk(6);
    const anims = [];
    const WALL = '#7a1d2a', LUMEN = '#c63a48';
    // the artery: twice as wide as one strand, since it is where the two meet
    const ad = bioD(geo.artery);
    const vessel = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, back);
    const halo = svgEl('path', { d: ad, stroke: BIO_GLOW, 'stroke-width': 28, opacity: 0.22, pathLength: 1, 'stroke-dasharray': '1 1' }, vessel);
    const wall = svgEl('path', { d: ad, stroke: WALL, 'stroke-width': 18, opacity: 0.9, pathLength: 1, 'stroke-dasharray': '1 1' }, vessel);
    const lumen = svgEl('path', { d: ad, stroke: LUMEN, 'stroke-width': 11, opacity: 0.85, pathLength: 1, 'stroke-dasharray': '1 1' }, vessel);
    halo.style.filter = 'blur(4px)';
    // the artery fills on from the foot of the helix after the helix is in place
    for (const p of [halo, wall, lumen]) anims.push(p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 900, delay: 520, easing: 'ease-in-out', fill: 'both' }));
    // the helix: two vessels, each drawn as wall and lumen, bright and zipped behind the part, dim and open ahead
    const helix = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, back);
    const glow = svgEl('g', { opacity: 0.5 }, helix), open = svgEl('g', { opacity: 0.55 }, helix), shut = svgEl('g', {}, helix);
    const vesselPair = (parent, w) => ({
      halo: parent === shut ? svgEl('path', { stroke: BIO_GLOW, 'stroke-width': w + 8, opacity: 0.25 }, glow) : null,
      wall: svgEl('path', { stroke: WALL, 'stroke-width': w }, parent),
      lumen: svgEl('path', { stroke: LUMEN, 'stroke-width': w * 0.55 }, parent),
    });
    const aO = vesselPair(open, 8), bO = vesselPair(open, 8), aZ = vesselPair(shut, 9), bZ = vesselPair(shut, 9);
    glow.style.filter = 'blur(3px)';
    const rungs = svgEl('path', { stroke: BIO_LIME, 'stroke-width': 2.2 }, helix);
    rungs.style.filter = `drop-shadow(0 0 3px ${BIO_GLOW})`;
    anims.push(helix.animate([{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 560, easing: 'ease-out', fill: 'both' }));
    const { T, E } = geo, ax = E.x - T.x, ay = E.y - T.y, al = Math.hypot(ax, ay) || 1, nx = -ay / al, ny = ax / al;
    const smooth = v => { const c = Math.max(0, Math.min(1, v)); return c * c * (3 - 2 * c); };
    // a strand's offset from the axis at f (0 top, 1 foot of the helix), with the zipper at u, at time t
    let zu = 0, zt = 0;
    const strandOff = (f, u = zu, t = zt) => {
      const ph = f * geo.turns * Math.PI * 2 * (1 - 0.3 * f) - t * 0.0022;   // the coil loosens towards the foot
      const op = smooth((f - u) / 0.12);
      const taper = 1 - smooth((f - 0.8) / 0.2);                             // the strands run together at the foot
      return (Math.sin(ph) * geo.amp * (1 - 0.35 * op) + op * geo.amp * 1.6) * taper;
    };
    const strandAt = (f, side, u, t) => {
      const off = strandOff(f, u, t) * side;
      return { x: T.x + ax * f + nx * off, y: T.y + ay * f + ny * off };
    };
    const setPair = (pair, d) => { for (const k of ['halo', 'wall', 'lumen']) if (pair[k]) pair[k].setAttribute('d', d || 'M0 0'); };
    let locked = 0;
    const zip = (u, t) => {
      zu = u; zt = t;
      const N = 72;
      let a1 = '', b1 = '', a2 = '', b2 = '', r = '', count = 0;
      for (let k = 0; k <= N; k++) {
        const f = k / N, pa0 = strandAt(f, 1, u, t), pb0 = strandAt(f, -1, u, t);
        const pa = `${pa0.x.toFixed(1)} ${pa0.y.toFixed(1)}`, pb = `${pb0.x.toFixed(1)} ${pb0.y.toFixed(1)}`;
        if (f <= u + 1 / N) { a1 += (a1 ? ' L' : 'M') + pa; b1 += (b1 ? ' L' : 'M') + pb; }
        if (f >= u - 1 / N) { a2 += (a2 ? ' L' : 'M') + pa; b2 += (b2 ? ' L' : 'M') + pb; }
        if (k % 3 === 0 && f < u && f < 0.86) { r += `M${pa} L${pb} `; count++; }
      }
      setPair(aZ, a1); setPair(bZ, b1); setPair(aO, a2); setPair(bO, b2);
      rungs.setAttribute('d', r || 'M0 0');
      // each rung that locks behind the part gives a small flash
      if (count > locked) {
        const f = (count - 1) * 3 / N, px = T.x + ax * f, py = T.y + ay * f;
        const spark = svgEl('circle', { cx: px, cy: py, r: geo.amp * 0.9, fill: BIO_LIGHT, opacity: 0 }, front);
        spark.style.transformBox = 'fill-box'; spark.style.transformOrigin = 'center';
        spark.animate([{ opacity: 0.9, transform: 'scale(.3)' }, { opacity: 0, transform: 'scale(1.4)' }], { duration: 300, easing: 'ease-out' })
          .finished.then(() => spark.remove(), () => spark.remove());
        locked = count;
      }
    };
    zip(0, 0);
    // the blood: one stream down both strands of the helix and on along the artery; a cell in a strand keeps to
    // its strand, and where the strands meet they all run on into the artery
    const Lh = al, La = geo.acum[geo.acum.length - 1] || 1, Lt = Lh + La;
    const blood = svgEl('g', {}, back);
    const cells = Array.from({ length: 46 }, (_, i) => {
      const lime = i % 6 === 5;
      const el = svgEl('circle', { cx: -99, cy: -99, r: lime ? 2 : 2.6 + Math.random() * 1.4, fill: lime ? BIO_LIGHT : '#ff5d63', stroke: lime ? BIO_LIME : '#ffd0d0', 'stroke-width': lime ? 1.4 : 1 }, blood);
      return { el, q: i / 46 + Math.random() * 0.01, strand: i % 2 ? 1 : -1, side: (Math.random() - 0.5) * 9 };
    });
    anims.push(blood.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 700, fill: 'both' }));
    // the blood flows at the heart's pace: it surges on each beat like the part
    const flow = (t, step) => {
      const adv = 0.17 * geo.vel(t) * step / Lt;
      for (const c of cells) {
        c.q = (c.q + adv) % 1;
        const s = c.q * Lt;
        let x, y;
        if (s < Lh) {
          const p = strandAt(s / Lh, c.strand);
          x = p.x; y = p.y;
        } else {
          const sa = s - Lh, p = geo.posAt(sa, geo.artery, geo.acum), p2 = geo.posAt(Math.min(La, sa + 2), geo.artery, geo.acum);
          const dx = p2.x - p.x, dy = p2.y - p.y, l = Math.hypot(dx, dy) || 1;
          const side = c.side * Math.min(1, sa / 40);                            // they spread out once in the artery
          x = p.x - dy / l * side; y = p.y + dx / l * side;
        }
        c.el.setAttribute('cx', x.toFixed(1));
        c.el.setAttribute('cy', y.toFixed(1));
      }
    };
    flow(0, 0);
    // a beat: every vessel swells, the glow brightens and the rungs flash
    const beat = () => {
      wall.animate([{ strokeWidth: 18 }, { strokeWidth: 23, offset: 0.25 }, { strokeWidth: 18 }], { duration: 360, easing: 'ease-out' });
      lumen.animate([{ strokeWidth: 11 }, { strokeWidth: 16, offset: 0.25 }, { strokeWidth: 11 }], { duration: 360, easing: 'ease-out' });
      halo.animate([{ opacity: 0.22 }, { opacity: 0.55, offset: 0.25 }, { opacity: 0.22 }], { duration: 420 });
      for (const pair of [aZ, bZ, aO, bO]) {
        const w = Number(pair.wall.getAttribute('stroke-width'));
        pair.wall.animate([{ strokeWidth: w }, { strokeWidth: w * 1.35, offset: 0.25 }, { strokeWidth: w }], { duration: 360, easing: 'ease-out' });
      }
      glow.animate([{ opacity: 0.5 }, { opacity: 1, offset: 0.25 }, { opacity: 0.5 }], { duration: 420 });
      rungs.animate([{ opacity: 1 }, { opacity: 0.4, offset: 0.2 }, { opacity: 1 }], { duration: 360 });
    };
    return { back, front, zip, flow, beat, ready: Promise.allSettled(anims.map(a => a.finished)) };
  }

  async function bioCue(ctx) {
    bioRelay = null;
    const { stage, start, slot } = ctx;
    const heart = chestHeartbeat(ctx);   // the key's pulse crosses the page and the heart answers
    if (typeof document === 'undefined' || !stage || !start || !slot) return heart;
    const sr = stage.getBoundingClientRect();
    const geo = bioRunGeo(start, slot, sr.width, sr.height);
    const art = bioRunArt(stage, geo);
    bioRelay = { geo, art };
    await Promise.allSettled([heart, art.ready]);
  }

  function bioRoute({ start, slot, stage }) {
    if (!start || !slot) return [];
    if (!bioRelay) {
      const sr = stage ? stage.getBoundingClientRect() : { width: 0, height: 0 };
      bioRelay = { geo: bioRunGeo(start, slot, sr.width, sr.height) };
    }
    return bioRelay.geo.route;
  }

  function bioTrail({ overlay, pieces, stage }) {
    const relay = bioRelay; bioRelay = null;
    if (!relay || !relay.art) return () => {};
    const { geo, art } = relay;
    const trace = svgEl('path', { fill: 'none', stroke: BIO_LIGHT, 'stroke-width': 2.6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, art.front);
    trace.style.filter = `drop-shadow(0 0 4px ${BIO_LIME})`;
    const hist = [], t0 = performance.now(), AMP = bioClamp(geo.amp * 1.2, 12, 22);
    let raf = 0, alive = true, next = 0, last = t0;
    const lastBeat = t => { let b = -1; for (const x of geo.beats) if (x.t <= t) b = x.t; else break; return b; };
    (function frame(stamp) {
      if (!alive) return;
      const now = stamp || performance.now(), t = now - t0;
      while (next < geo.beats.length && geo.beats[next].t <= t) {
        art.beat();
        if (bioCirculation) bioCirculation.beat(0);
        next++;
      }
      const s = geo.sAtTime(t);
      art.zip(bioClamp((s - geo.hs0) / ((geo.hs1 - geo.hs0) || 1), 0, 1), t);
      art.flow(t, Math.min(60, now - last)); last = now;
      // the heart monitor's line, drawn along the path behind the part
      const o = stage.getBoundingClientRect(), r = pieces[0].getBoundingClientRect();
      hist.push({ x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2, t });
      while (hist.length > 2 && t - hist[0].t > 1800) hist.shift();
      if (hist.length > 2) {
        let d = '';
        for (let k = 0; k < hist.length; k++) {
          const p = hist[Math.max(0, k - 1)], q = hist[Math.min(hist.length - 1, k + 1)];
          const dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy);
          const lb = lastBeat(hist[k].t), v = lb < 0 || l < 0.01 ? 0 : bioEcg(hist[k].t - lb) * AMP;
          const x = hist[k].x + (l ? dy / l : 0) * v, y = hist[k].y - (l ? dx / l : 0) * v;
          d += (k ? ' L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
        }
        trace.setAttribute('d', d);
      }
      raf = requestAnimationFrame(frame);
    })();
    return () => {
      alive = false; cancelAnimationFrame(raf);
      for (const l of [art.back, art.front]) {
        l.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: 'forwards' }).finished.then(() => l.remove(), () => l.remove());
      }
    };
  }

  // Bioman landing (Axel's picks, 2026-12-12: flatline to life, cell division bloom, garden in the bay, robot comes
  // alive). On contact the bay dims to a heart monitor whose line runs flat while Bio Particles from all over the bay
  // spiral into the chest. The line spikes and the heart starts: the chest flares, and each beat sends a lime
  // shockwave out past the walls. Light from the chest splits into cells that keep dividing until they fill the bay,
  // then fold back into the giant helix while Bio Particles rain. Vines and flowers in the members' colours grow from
  // the floor and walls; a wave of life runs up the installed parts and two eyes open where the head will go; the
  // rhythm settles, the helix unwinds and the lights come back. Robot units.
  function bioLanding({ robot, part, bbox }) {
    const bay = robot.ownerSVGElement || robot;
    const vb = bay.viewBox && bay.viewBox.baseVal && bay.viewBox.baseVal.width ? bay.viewBox.baseVal : { x: 0, y: 0, width: 400, height: 560 };
    const cx = bbox.x + bbox.width / 2, cy = bbox.y + bbox.height / 2;
    const LIFE = 1800;
    // the cells hold the full bloom for a few beats, then gather onto the helix pair by pair, top first, each pair
    // flashing as it locks, and stay there as the helix's beads until it unwinds (Axel, 2026-12-12: "hold the full
    // bloom", "visible gathering", "cells stay on the helix", "lock flash")
    const GENS = 6, GEN = 380, CELLS = LIFE + 150, BLOOM = CELLS + GEN * GENS, GATHER = BLOOM + 2400;
    const PAIR_GAP = 70, TRAVEL = 1400, LOCKED = GATHER + PAIR_GAP * 31 + TRAVEL, HELIX = LOCKED + 150;
    const BEATS = [0, 640, 1420].map(t => LIFE + t);
    while (BEATS[BEATS.length - 1] < HELIX + 3700) BEATS.push(BEATS[BEATS.length - 1] + 750);
    const after = t => BEATS.find(b => b >= t);
    const GARDEN = HELIX + 200, ALIVE = after(HELIX + 1500), EYES = after(ALIVE + 1), END = BEATS[BEATS.length - 1] + 900;
    const UNWIND = END - 900;
    const anims = [], keep = a => (anims.push(a), a);
    const room = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none', fill: 'none', 'stroke-linecap': 'round' });
    bay.insertBefore(room, robot);
    const sky = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    bay.append(sky);
    const front = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, robot);
    const total = END + 700;
    const dimFrames = peak => [{ opacity: 0 }, { opacity: peak, offset: 300 / total }, { opacity: peak, offset: (END - 300) / total }, { opacity: 0 }];

    // the bay dims to a heart monitor: dark, a faint grid
    const dark = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: '#03100a' }, room);
    keep(dark.animate(dimFrames(0.78), { duration: total, easing: 'ease-in-out', fill: 'both' }));
    const grid = svgEl('g', { stroke: BIO_GLOW, 'stroke-width': 0.6 }, room);
    let gd = '';
    for (let x = vb.x + 20; x < vb.x + vb.width; x += 32) gd += `M${x} ${vb.y} V${vb.y + vb.height} `;
    for (let y = vb.y + 20; y < vb.y + vb.height; y += 32) gd += `M${vb.x} ${y} H${vb.x + vb.width} `;
    svgEl('path', { d: gd }, grid);
    keep(grid.animate(dimFrames(0.16), { duration: total, fill: 'both' }));

    // the monitor's line across the bay at the chest: flat, then the heart starts
    const monitor = svgEl('g', {}, room);
    const line = svgEl('path', { stroke: BIO_LIME, 'stroke-width': 3, 'stroke-linejoin': 'round' }, monitor);
    line.style.filter = `drop-shadow(0 0 4px ${BIO_GLOW})`;
    const head = svgEl('circle', { r: 4, fill: BIO_LIGHT }, monitor);
    head.style.filter = `drop-shadow(0 0 6px ${BIO_LIME})`;
    keep(monitor.animate(dimFrames(1), { duration: total, fill: 'both' }));
    const ly = bioClamp(cy, vb.y + 50, vb.y + vb.height - 50), lamp = Math.min(64, vb.height * 0.11);
    const x0 = vb.x + 4, x1 = vb.x + vb.width - 8, SPAN = 2600;
    const val = t => {
      let k = -1;
      for (let i = 0; i < BEATS.length; i++) if (BEATS[i] <= t) k = i;
      return k < 0 ? 0 : bioEcg(t - BEATS[k]) * (k === 0 ? 1.5 : k === 1 ? 1.2 : 1);
    };
    const tStart = performance.now();
    keep({ finished: new Promise(resolve => {
      (function frame(stamp) {
        const t = (stamp || performance.now()) - tStart;
        let d = '';
        for (let j = 0; j <= 120; j++) {
          const x = x0 + (x1 - x0) * j / 120, tt = t - (x1 - x) / (x1 - x0) * SPAN;
          if (tt < 0) continue;
          d += (d ? ' L' : 'M') + x.toFixed(1) + ' ' + (ly - val(tt) * lamp).toFixed(1);
        }
        line.setAttribute('d', d || `M${x1} ${ly}`);
        head.setAttribute('cx', x1.toFixed(1)); head.setAttribute('cy', (ly - val(t) * lamp).toFixed(1));
        if (t < total) requestAnimationFrame(frame); else resolve();
      })();
    }) });

    // during the flatline, Bio Particles from all over the bay spiral into the chest
    const ABSORB = LIFE - 120;
    for (let i = 0; i < 64; i++) {
      const xs = vb.x + Math.random() * vb.width, ys = vb.y + Math.random() * vb.height;
      const r0 = Math.hypot(xs - cx, ys - cy), a0 = Math.atan2(ys - cy, xs - cx), spin = (Math.random() < 0.5 ? 1 : -1) * Math.PI * (1.2 + Math.random() * 0.8);
      const dot = svgEl('circle', { cx: 0, cy: 0, r: 2.2 + Math.random() * 2.4, fill: i % 4 === 3 ? BIO_LIME : BIO_MEMBERS[i % 5] }, sky);
      dot.style.filter = `drop-shadow(0 0 4px ${BIO_GLOW})`;
      const frames = [];
      for (let k = 0; k <= 8; k++) {
        const t = k / 8, r = r0 * Math.pow(1 - t, 1.3), a = a0 + spin * t;
        frames.push({ transform: `translate(${(cx + Math.cos(a) * r).toFixed(1)}px, ${(cy + Math.sin(a) * r).toFixed(1)}px) scale(${(1 - 0.6 * t).toFixed(2)})`, opacity: k === 0 ? 0 : k === 8 ? 0.2 : 1 });
      }
      const delay = 200 + Math.random() * 420;
      keep(dot.animate(frames, { duration: ABSORB - delay, delay, easing: 'cubic-bezier(.5,0,.85,.6)', fill: 'both' }));
    }

    // the heart starts: the chest flares, and every beat sends a lime shockwave out past the walls
    const flare = svgEl('circle', { cx, cy, r: Math.max(bbox.width, bbox.height) * 0.7, fill: BIO_LIGHT }, sky);
    flare.style.transformBox = 'fill-box'; flare.style.transformOrigin = 'center';
    flare.style.filter = `drop-shadow(0 0 18px ${BIO_GLOW})`;
    keep(flare.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 0.95, transform: 'scale(1)', offset: 0.18 }, { opacity: 0, transform: 'scale(2.4)' }],
      { duration: 600, delay: LIFE, easing: 'ease-out', fill: 'both' }));
    const reach = Math.max(...[[vb.x, vb.y], [vb.x + vb.width, vb.y], [vb.x, vb.y + vb.height], [vb.x + vb.width, vb.y + vb.height]]
      .map(([x, y]) => Math.hypot(x - cx, y - cy))) + 20;
    const s0 = Math.max(bbox.width, bbox.height) / 2 / reach;
    BEATS.forEach((at, i) => {
      const k = i < 2 ? 1 - i * 0.15 : 0.55;   // the first beats catch hard, then the rhythm settles
      for (const [width, colour, opacity] of [[26, BIO_GLOW, 0.35], [6, BIO_LIME, 0.95]]) {
        const ring = svgEl('circle', { cx, cy, r: reach, stroke: colour, 'stroke-width': width * (0.6 + 0.4 * k) }, room);
        ring.style.transformBox = 'view-box'; ring.style.transformOrigin = `${cx}px ${cy}px`;
        keep(ring.animate([
          { transform: `scale(${s0})`, opacity: 0 }, { transform: `scale(${(s0 * 1.4).toFixed(4)})`, opacity: opacity * k, offset: 0.08 },
          { transform: `scale(${i < 2 ? 1 : 0.7})`, opacity: 0 },
        ], { duration: 900, delay: at, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' }));
      }
      const lift = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: BIO_GLOW }, room);
      keep(lift.animate([{ opacity: 0 }, { opacity: 0.16 * k, offset: 0.12 }, { opacity: 0 }], { duration: 380, delay: at, fill: 'both' }));
    });
    for (const at of [LIFE, BEATS[0] + 40, BEATS[2]]) {
      const soak = svgEl('ellipse', { cx, cy, rx: bbox.width * 0.6, ry: bbox.height * 0.6, fill: BIO_LIME }, front);
      soak.style.filter = `drop-shadow(0 0 14px ${BIO_GLOW})`;
      keep(soak.animate([{ opacity: 0 }, { opacity: 0.7, offset: 0.25 }, { opacity: 0 }], { duration: 520, delay: at, easing: 'ease-out', fill: 'both' }));
    }

    // the giant helix, where the cells fold back to (whole bay)
    const amp = Math.min(130, vb.width * 0.28), turns = 3.2, bottom = vb.y + vb.height - 10, top = vb.y + 10;
    const hx = (f, strand) => cx + (strand ? -1 : 1) * Math.sin(f * turns * Math.PI * 2) * amp;
    const hy = f => bottom + (top - bottom) * f;

    // cell division bloom: one cell of light from the chest divides, and divides again, until 64 cells fill the bay
    const N = 1 << GENS, homes = [];
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) homes.push({
      x: vb.x + vb.width * (0.07 + 0.86 * (c + 0.5 + (Math.random() - 0.5) * 0.6) / 8),
      y: vb.y + vb.height * (0.06 + 0.88 * (r + 0.5 + (Math.random() - 0.5) * 0.6) / 8),
    });
    const centroid = list => ({ x: list.reduce((s, p) => s + p.x, 0) / list.length, y: list.reduce((s, p) => s + p.y, 0) / list.length });
    const leaves = [];
    (function split(list, chain) {
      const node = centroid(list), ch = [...chain, node];
      if (list.length === 1) { leaves.push({ home: list[0], chain: ch }); return; }
      const key = ch.length % 2 ? 'x' : 'y';
      list.sort((a, b) => a[key] - b[key]);
      split(list.slice(0, list.length / 2), ch); split(list.slice(list.length / 2), ch);
    })(homes, []);
    // the fold: cells nearer the top go to the top of the helix, each pair to its two strands
    const byY = leaves.map((l, i) => i).sort((a, b) => leaves[a].home.y - leaves[b].home.y);
    for (let j = 0; j < N; j += 2) {
      const f = 1 - (j / 2 + 0.5) / (N / 2), [p, q] = [byY[j], byY[j + 1]].sort((a, b) => leaves[a].home.x - leaves[b].home.x);
      const left = hx(f, 0) < hx(f, 1) ? 0 : 1;
      leaves[p].fold = { x: hx(f, left), y: hy(f) }; leaves[q].fold = { x: hx(f, 1 - left), y: hy(f) };
    }
    // the helix group holds the strands, the rungs and the cells, so they all unwind together
    const helix = svgEl('g', {}, room);
    helix.style.transformBox = 'view-box'; helix.style.transformOrigin = `${cx}px ${(top + bottom) / 2}px`;
    const strandsG = svgEl('g', {}, helix), rungsG = svgEl('g', {}, helix);
    const cellsG = svgEl('g', {}, helix);
    cellsG.style.filter = `drop-shadow(0 0 5px ${BIO_GLOW})`;
    const SC = [2.4, 1.9, 1.55, 1.3, 1.12, 0.98, 0.86], BEAD = 0.72, dur = END - CELLS;
    const off = t => bioClamp((t - CELLS) / dur, 0, 1);
    const at = (p, sx, sy) => `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
    const ease = u => u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    // each pair's place on the helix, top first: pair j holds byY[2j] and byY[2j+1]
    const pairOf = new Array(N);
    for (let j = 0; j < N; j += 2) { pairOf[byY[j]] = j / 2; pairOf[byY[j + 1]] = j / 2; }
    const lockAt = j => GATHER + j * PAIR_GAP + TRAVEL;
    leaves.forEach((leaf, i) => {
      const pos = g => {
        const c = leaf.chain[g], k = Math.pow(g / GENS, 0.85);
        return { x: cx + (c.x - cx) * k, y: cy + (c.y - cy) * k };
      };
      const colour = BIO_MEMBERS[(i >> 3) % 5], lime = ((i >> 3) % 8) >= 5;
      const cell = svgEl('g', {}, cellsG), body = svgEl('g', {}, cell);
      svgEl('circle', { cx: 0, cy: 0, r: 10, fill: BIO_LIME, 'fill-opacity': 0.28, stroke: BIO_LIGHT, 'stroke-width': 1.4 }, body);
      const nucleus = svgEl('circle', { cx: 1.5, cy: -1, r: 3.6, fill: lime ? BIO_LIME : colour }, body);
      const io = 'ease-in-out';
      const f = [{ transform: at(pos(0), 0.2, 0.2), opacity: 0, offset: 0, easing: io }, { transform: at(pos(0), SC[0], SC[0]), opacity: 1, offset: off(CELLS + 220), easing: io }];
      for (let g = 1; g <= GENS; g++) {
        const tg = CELLS + g * GEN, a = pos(g - 1), b = pos(g), m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        const s0 = SC[g - 1], horiz = Math.abs(b.x - a.x) > Math.abs(b.y - a.y);
        f.push({ transform: at(a, s0, s0), opacity: 1, offset: off(tg), easing: io });
        f.push({ transform: at(m, horiz ? s0 * 1.25 : s0 * 0.8, horiz ? s0 * 0.8 : s0 * 1.25), opacity: 1, offset: off(tg + GEN * 0.4), easing: io });
        f.push({ transform: at(b, SC[g], SC[g]), opacity: 1, offset: off(tg + GEN * 0.8), easing: io });
      }
      // the full bloom holds, filling the bay
      const j = pairOf[i], go = GATHER + j * PAIR_GAP, lock = lockAt(j);
      f.push({ transform: at(leaf.home, SC[GENS], SC[GENS]), opacity: 1, offset: off(Math.max(BLOOM + 60, go - 1)) });
      // then it swims to its place on the helix on a swirling curve
      const h = leaf.home, d = leaf.fold, mx = (h.x + d.x) / 2, my = (h.y + d.y) / 2, len = Math.hypot(d.x - h.x, d.y - h.y) || 1;
      const side = d.x < cx ? 1 : -1, ctl = { x: mx - (d.y - h.y) / len * len * 0.45 * side, y: my + (d.x - h.x) / len * len * 0.45 * side };
      for (let k = 1; k <= 10; k++) {
        const u = ease(k / 10), v = 1 - u;
        const p = { x: v * v * h.x + 2 * v * u * ctl.x + u * u * d.x, y: v * v * h.y + 2 * v * u * ctl.y + u * u * d.y };
        const sc = SC[GENS] + (BEAD - SC[GENS]) * u;
        f.push({ transform: at(p, sc, sc), opacity: 1, offset: off(go + TRAVEL * k / 10) });
      }
      // and stays there as a bead of the helix until the helix unwinds
      f.push({ transform: at(d, BEAD, BEAD), opacity: 1, offset: 1 });
      keep(cell.animate(f, { duration: dur, delay: CELLS, fill: 'both' }));
      // the cells take the members' colours as they divide
      keep(nucleus.animate([{ opacity: 0 }, { opacity: 0, offset: 3 * GEN / dur }, { opacity: 1, offset: 4 * GEN / dur }, { opacity: 1 }],
        { duration: dur, delay: CELLS, fill: 'both' }));
      // they pulse with the heart while the bloom holds and while they sit on the helix
      const beatsHere = BEATS.filter(b => (b > BLOOM && b < go - 200) || (b > lock + 100 && b < UNWIND - 200));
      if (beatsHere.length) {
        body.style.transformBox = 'fill-box'; body.style.transformOrigin = 'center';
        const bf = [{ transform: 'scale(1)', offset: 0 }];
        for (const b of beatsHere) {
          bf.push({ transform: 'scale(1)', offset: off(b) }, { transform: 'scale(1.32)', offset: off(b + 90) }, { transform: 'scale(1)', offset: off(b + 380) });
        }
        bf.push({ transform: 'scale(1)', offset: 1 });
        keep(body.animate(bf, { duration: dur, delay: CELLS, fill: 'both' }));
      }
    });
    // lock flash: as each pair reaches its two strands, both cells flash and the rung between them lights
    for (let j = 0; j < N / 2; j++) {
      const p = leaves[byY[2 * j]].fold, q = leaves[byY[2 * j + 1]].fold, t = lockAt(j);
      const rung = svgEl('path', { d: `M${p.x.toFixed(1)} ${p.y.toFixed(1)} L${q.x.toFixed(1)} ${q.y.toFixed(1)}`, stroke: BIO_LIGHT, 'stroke-width': 3, pathLength: 1, 'stroke-dasharray': '1 1' }, rungsG);
      keep(rung.animate([{ strokeDashoffset: 1, opacity: 1, stroke: '#ffffff' }, { strokeDashoffset: 0, opacity: 1, stroke: '#ffffff', offset: 0.3 }, { strokeDashoffset: 0, opacity: 0.85, stroke: BIO_GLOW }],
        { duration: 600, delay: t - 60, easing: 'ease-out', fill: 'both' }));
      for (const c of [p, q]) {
        const ring = svgEl('circle', { cx: c.x, cy: c.y, r: 12, stroke: '#ffffff', 'stroke-width': 2.5 }, rungsG);
        ring.style.transformBox = 'fill-box'; ring.style.transformOrigin = 'center';
        keep(ring.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)', offset: 0.2 }, { opacity: 0, transform: 'scale(2.2)' }],
          { duration: 520, delay: t - 40, easing: 'ease-out', fill: 'both' }));
        const pop = svgEl('circle', { cx: c.x, cy: c.y, r: 7, fill: '#ffffff' }, cellsG);
        keep(pop.animate([{ opacity: 0 }, { opacity: 0.95, offset: 0.2 }, { opacity: 0 }], { duration: 360, delay: t - 40, fill: 'both' }));
      }
    }
    for (const b of BEATS) if (b > HELIX + 500 && b < UNWIND - 200) rungsG.animate([{ opacity: 1 }, { opacity: 0.45, offset: 0.25 }, { opacity: 1 }], { duration: 420, delay: b });

    // the helix forms from the folded cells, pulses with the beats, then unwinds as the lights come back
    let sa = '', sb = '', rungs = '';
    for (let k = 0; k <= 96; k++) {
      const f = k / 96, y = hy(f), xa = hx(f, 0), xb = hx(f, 1);
      sa += (k ? ' L' : 'M') + xa.toFixed(1) + ' ' + y.toFixed(1);
      sb += (k ? ' L' : 'M') + xb.toFixed(1) + ' ' + y.toFixed(1);
      if (k % 4 === 2) rungs += `M${xa.toFixed(1)} ${y.toFixed(1)} L${xb.toFixed(1)} ${y.toFixed(1)} `;
    }
    for (const [d, colour] of [[sa, BIO_LIGHT], [sb, BIO_LIME]]) {
      const glow = svgEl('path', { d, stroke: BIO_GLOW, 'stroke-width': 14, opacity: 0.35, pathLength: 100, 'stroke-dasharray': '100 100' }, strandsG);
      const core = svgEl('path', { d, stroke: colour, 'stroke-width': 5, pathLength: 100, 'stroke-dasharray': '100 100' }, strandsG);
      for (const p of [glow, core]) keep(p.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: 700, delay: HELIX - 300, easing: 'cubic-bezier(.3,.6,.3,1)', fill: 'both' }));
    }
    keep(helix.animate([
      { transform: 'scaleX(1)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 1, offset: (UNWIND - HELIX) / (END - HELIX) },
      { transform: 'scaleX(0)', opacity: 0 },
    ], { duration: END - HELIX, delay: HELIX, easing: 'ease-in', fill: 'forwards' }));
    // and Bio Particles rain across the bay as it forms
    for (let i = 0; i < 34; i++) {
      const x = vb.x + Math.random() * vb.width, y0 = vb.y - 20 - Math.random() * 120;
      const p = svgEl('circle', { cx: 0, cy: 0, r: 2 + Math.random() * 2.6, fill: i % 3 ? BIO_LIME : BIO_LIGHT }, room);
      p.style.filter = `drop-shadow(0 0 3px ${BIO_GLOW})`;
      keep(p.animate([
        { transform: `translate(${x.toFixed(1)}px, ${y0.toFixed(1)}px)`, opacity: 0 },
        { transform: `translate(${x.toFixed(1)}px, ${(y0 + 60).toFixed(1)}px)`, opacity: 1, offset: 0.15 },
        { transform: `translate(${(x + (Math.random() - 0.5) * 30).toFixed(1)}px, ${(vb.y + vb.height + 20).toFixed(1)}px)`, opacity: 0.2 },
      ], { duration: 900 + Math.random() * 400, delay: HELIX - 200 + Math.random() * 500, easing: 'ease-in', fill: 'both' }));
    }

    // the garden: vines grow from the floor and both walls, with leaves, and flowers in the members' colours
    const garden = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, room);
    const sprouts = [];
    for (let i = 0; i < 7; i++) sprouts.push({ x: vb.x + vb.width * (0.06 + 0.88 * i / 6) + (Math.random() - 0.5) * 14, y: vb.y + vb.height - 2, a: -Math.PI / 2 + (Math.random() - 0.5) * 0.4, len: vb.height * (0.22 + Math.random() * 0.2) });
    for (const side of [0, 1]) for (const f of [0.32, 0.56, 0.8]) sprouts.push({
      x: side ? vb.x + vb.width - 2 : vb.x + 2, y: vb.y + vb.height * f,
      a: side ? Math.PI + 0.45 : -0.45, len: vb.width * (0.2 + Math.random() * 0.12),
    });
    sprouts.forEach((sp, i) => {
      const steps = 24, step = sp.len / steps, curl = i % 2 ? 1 : -1, pts = [{ x: sp.x, y: sp.y }];
      let a = sp.a, x = sp.x, y = sp.y;
      const heads = [];
      for (let k = 1; k <= steps; k++) {
        a += Math.sin(k * 0.5 + i * 1.7) * 0.14 + (k > 17 ? curl * 0.3 : 0);
        x += Math.cos(a) * step; y += Math.sin(a) * step;
        pts.push({ x, y }); heads.push(a);
      }
      const d = bioD(pts), delay = GARDEN + i * 110, GROW = 1300;
      for (const [w, c] of [[3.6, '#2f9e52'], [1.2, BIO_LIME]]) {
        const stem = svgEl('path', { d, stroke: c, 'stroke-width': w, pathLength: 1, 'stroke-dasharray': '1 1' }, garden);
        keep(stem.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: GROW, delay, easing: 'ease-out', fill: 'both' }));
      }
      [7, 12, 16, 20].forEach((k, j) => {
        const p = pts[k], g = svgEl('g', { transform: `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(heads[k - 1] * 180 / Math.PI + (j % 2 ? 50 : -50)).toFixed(1)})` }, garden);
        const leaf = svgEl('ellipse', { cx: 6, cy: 0, rx: 6.5, ry: 2.6, fill: '#3dbb5b', stroke: '#2f9e52', 'stroke-width': 0.8 }, g);
        leaf.style.transformBox = 'fill-box'; leaf.style.transformOrigin = 'left center';
        keep(leaf.animate([{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 320, delay: delay + GROW * Math.pow(k / steps, 0.6), easing: 'ease-out', fill: 'both' }));
      });
      const flowerAt = [steps];
      if (i < 7) flowerAt.push(13);
      flowerAt.forEach((k, j) => {
        const p = pts[k], colour = BIO_MEMBERS[(i + j * 2) % 5];
        const g = svgEl('g', { transform: `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})` }, garden);
        const bloom = svgEl('g', {}, g);
        const size = k === steps ? 1 : 0.75;
        for (let q = 0; q < 5; q++) svgEl('ellipse', { cx: 0, cy: -5.5 * size, rx: 3.3 * size, ry: 5.5 * size, fill: colour, stroke: '#ffffff', 'stroke-width': 0.6, transform: `rotate(${q * 72})` }, bloom);
        svgEl('circle', { cx: 0, cy: 0, r: 2.6 * size, fill: BIO_LIGHT }, bloom);
        bloom.style.transformBox = 'fill-box'; bloom.style.transformOrigin = 'center';
        keep(bloom.animate([
          { opacity: 0, transform: 'scale(0) rotate(-90deg)' }, { opacity: 1, transform: 'scale(1.2) rotate(10deg)', offset: 0.7 }, { opacity: 1, transform: 'scale(1) rotate(0deg)' },
        ], { duration: 520, delay: delay + GROW * Math.pow(k / steps, 0.6), easing: 'ease-out', fill: 'both' }));
      });
    });
    keep(garden.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, delay: END, fill: 'forwards' }));

    // the robot comes alive: a wave of life runs up the installed parts, and two eyes open where the head will go
    const eyes = svgEl('g', {}, front);
    for (const ex of [194, 206]) {
      const e = svgEl('ellipse', { cx: ex, cy: 68, rx: 4.6, ry: 2.4, fill: BIO_LIGHT }, eyes);
      e.style.filter = `drop-shadow(0 0 4px ${BIO_LIME}) drop-shadow(0 0 10px ${BIO_GLOW})`;
      e.style.transformBox = 'fill-box'; e.style.transformOrigin = 'center';
      keep(e.animate([
        { opacity: 0, transform: 'scaleY(0)' }, { opacity: 1, transform: 'scaleY(1.5)', offset: 0.08 }, { opacity: 1, transform: 'scaleY(1)', offset: 0.14 },
        { opacity: 1, transform: 'scaleY(1)', offset: 0.8 }, { opacity: 0, transform: 'scaleY(.2)' },
      ], { duration: END + 700 - EYES, delay: EYES, easing: 'ease-out', fill: 'both' }));
      const glint = svgEl('circle', { cx: ex, cy: 68, r: 14, stroke: BIO_LIME, 'stroke-width': 2, fill: 'none' }, eyes);
      glint.style.transformBox = 'fill-box'; glint.style.transformOrigin = 'center';
      keep(glint.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 0.9, transform: 'scale(.6)', offset: 0.2 }, { opacity: 0, transform: 'scale(1.6)' }],
        { duration: 700, delay: EYES, easing: 'ease-out', fill: 'both' }));
    }
    // afterwards a few motes drift up from the chest
    for (let i = 0; i < 9; i++) {
      const x = bbox.x + Math.random() * bbox.width, y = bbox.y + Math.random() * bbox.height;
      const m = svgEl('circle', { cx: 0, cy: 0, r: 2 + Math.random() * 1.8, fill: BIO_LIGHT, stroke: BIO_GLOW, 'stroke-width': 1 }, front);
      keep(m.animate([
        { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`, opacity: 0 },
        { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`, opacity: 1, offset: 0.1 },
        { transform: `translate(${(x + (Math.random() - 0.5) * 24).toFixed(1)}px, ${(y - 50 - Math.random() * 40).toFixed(1)}px)`, opacity: 0 },
      ], { duration: 900 + Math.random() * 300, delay: END - 400 + Math.random() * 300, easing: 'ease-out', fill: 'both' }));
    }
    // the new part joins the circulation; every vein beats with the heart, the wave of life runs up them, then the
    // glow fades slowly
    const veins = bioCirculation;
    const partG = part && part.querySelectorAll ? part : null;
    if (veins && partG) {
      veins.join(partG);
      veins.beat(LIFE, true);
      for (const b of BEATS) veins.beat(b);
      veins.wave(ALIVE, 1100);
      keep({ finished: veins.fade(END - 200, 1400) });
    } else if (veins) veins.remove();
    return Promise.allSettled(anims.map(a => a.finished)).then(() => { room.remove(); sky.remove(); front.remove(); });
  }

  // Bioman: the lineage. A double helix of Bio Particles comes down from above the window onto the key, unzips
  // just above it, and its particles scatter as a rain down the page; only five, in the member colours, are chosen
  // and dive to the key, where the key's own motes take over (screen pixels).
  // the key's part of Bioman plays slower than the rest, so the lineage and the bloom can be seen (Axel)
  const BIO_SLOW = 1.5;
  function bioLineage(page, [kx, ky], box, chosen, from, onUnzip) {
    const vw = innerWidth, vh = innerHeight;
    const stopY = Math.max(40, box.top - Math.max(24, box.height * 0.25));
    // it comes down from the Bio Planet when there is one (Axel, 2026-12-12), otherwise from above the window
    const top = from ? Math.min(from.y, stopY - 120) : -40;
    const sx = from ? from.x : kx + (kx > vw / 2 ? -1 : 1) * Math.min(120, vw * 0.15);
    const descend = 720 * BIO_SLOW, unzip = 360 * BIO_SLOW, begin = performance.now();
    const g = svgEl('g', { fill: 'none', 'stroke-linecap': 'round' }, page);
    const a = svgEl('path', { stroke: BIO_LIGHT, 'stroke-width': 4 }, g);
    const b = svgEl('path', { stroke: BIO_LIME, 'stroke-width': 4 }, g);
    const rungs = svgEl('path', { stroke: BIO_GLOW, 'stroke-width': 2, opacity: 0.85 }, g);
    g.style.filter = `drop-shadow(0 0 6px ${BIO_GLOW})`;
    const amp = Math.max(10, Math.min(22, box.width * 0.5));
    const centre = f => [sx + (kx - sx) * f * f, top + (stopY - top) * f]; // bends in toward the key as it nears
    let unzipped = false;
    const done = new Promise(resolve => {
      (function frame(stamp) {
        const now = stamp || performance.now(), el = now - begin;
        const head = Math.min(1, el / descend);
        const open = Math.max(0, (el - descend) / unzip); // 0..1 while unzipping
        const tail = Math.max(0, head - 0.55);
        let da = '', db = '', dr = '';
        const N = 60;
        for (let k = 0; k <= N; k++) {
          const f = tail + (head - tail) * (k / N), [x, y] = centre(f);
          const ph = f * 9 * Math.PI - el / (90 * BIO_SLOW);
          const peel = open * (k / N) * (k / N) * 80; // the lowest part peels apart first
          const xa = x + Math.sin(ph) * amp - peel, xb = x - Math.sin(ph) * amp + peel;
          da += (k ? ' L' : 'M') + xa.toFixed(1) + ' ' + y.toFixed(1);
          db += (k ? ' L' : 'M') + xb.toFixed(1) + ' ' + y.toFixed(1);
          if (k % 4 === 2 && open < 0.3) dr += `M${xa.toFixed(1)} ${y.toFixed(1)} L${xb.toFixed(1)} ${y.toFixed(1)} `;
        }
        a.setAttribute('d', da); b.setAttribute('d', db); rungs.setAttribute('d', dr);
        g.style.opacity = String(1 - open);
        if (open > 0 && !unzipped) { unzipped = true; scatter(); }
        if (open < 1) requestAnimationFrame(frame); else { g.remove(); resolve(); }
      })();
    });
    const flights = [];
    function scatter() {
      const [hx, hy] = centre(1);
      if (onUnzip) onUnzip(hx, hy);
      // the rain: most particles drift past, down the page
      for (let i = 0; i < 34; i++) {
        const p = svgEl('circle', { r: 2.5 + Math.random() * 3, fill: i % 3 ? BIO_LIME : BIO_LIGHT }, page);
        p.style.filter = `drop-shadow(0 0 4px ${BIO_GLOW})`;
        const x0 = hx + (Math.random() - 0.5) * amp * 2, y0 = hy - Math.random() * 120;
        const x1 = x0 + (Math.random() - 0.5) * vw * 0.7, y1 = vh + 30;
        flights.push(p.animate([
          { transform: `translate(${x0}px,${y0}px)`, opacity: 0 },
          { transform: `translate(${x0 + (x1 - x0) * 0.2}px,${y0 + 40}px)`, opacity: 1, offset: 0.15 },
          { transform: `translate(${x1}px,${y1}px)`, opacity: 0.3 },
        ], { duration: (1100 + Math.random() * 600) * BIO_SLOW, delay: Math.random() * 180 * BIO_SLOW, easing: 'ease-in', fill: 'both' }).finished.then(() => p.remove(), () => p.remove()));
      }
      // the chosen five: each in its member's colour, diving to the point where the key's mote takes over
      const t0 = performance.now() - begin;
      chosen.forEach(({ to: [x1, y1], at }, i) => {
        const p = svgEl('circle', { r: 6, fill: BIO_MEMBERS[i], stroke: BIO_LIGHT, 'stroke-width': 2.5 }, page);
        p.style.filter = `drop-shadow(0 0 6px ${BIO_MEMBERS[i]})`;
        const x0 = hx + (i - 2) * amp * 0.6, y0 = hy;
        const mx = (x0 + x1) / 2 + (i - 2) * 30, my = Math.min(y0, y1) - 30;
        const frames = Array.from({ length: 11 }, (_, k) => {
          const t = k / 10, u = 1 - t;
          return { transform: `translate(${(u * u * x0 + 2 * u * t * mx + t * t * x1).toFixed(1)}px,${(u * u * y0 + 2 * u * t * my + t * t * y1).toFixed(1)}px)`, opacity: k === 10 ? 0 : 1 };
        });
        flights.push(p.animate(frames, { duration: Math.max(200, at - t0), easing: 'ease-in-out', fill: 'both' }).finished.then(() => p.remove(), () => p.remove()));
      });
    }
    return done.then(() => Promise.allSettled(flights));
  }

  // Bioman click helpers (Axel's picks, 2026-12-12: machines burned away, Bio Planet rises, cells split out, living
  // key). All drawn on the page layer, in window pixels.
  function bioGear(r, n) {
    const ri = r * 0.78, w = Math.PI / n, pts = [];
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2;
      for (const [b, rr] of [[a - w * 0.55, ri], [a - w * 0.32, r], [a + w * 0.32, r], [a + w * 0.55, ri]]) pts.push(`${(Math.cos(b) * rr).toFixed(1)} ${(Math.sin(b) * rr).toFixed(1)}`);
    }
    const h = r * 0.3;
    return `M${pts.join(' L')} Z M${-h} 0 a${h} ${h} 0 1 0 ${2 * h} 0 a${h} ${h} 0 1 0 ${-2 * h} 0 Z`;
  }

  // the machines: grey gears and static take their time creeping in from the edges of the page and grind round the
  // key (Axel, 2026-12-12: "machines take over first"); push(...) is the planet's light shoving them back a little
  // while they strain against it; burn(x, y) sends a slow green wave out from that point that sets the gears alight
  // one by one, with sparks and smoke, before they crumble ("slower burn").
  const BIO_CREEP = 3000;
  function bioMachines(page, vw, vh, [kx, ky]) {
    const uid = 'bm' + Math.random().toString(36).slice(2, 8);
    const defs = svgEl('defs', {}, page);
    const vg = svgEl('radialGradient', { id: uid, gradientUnits: 'userSpaceOnUse', cx: kx, cy: ky, r: Math.hypot(vw, vh) * 0.75 }, defs);
    [[0, 0], [0.32, 0], [1, 0.9]].forEach(([o, a]) => svgEl('stop', { offset: o, 'stop-color': '#1d2226', 'stop-opacity': a }, vg));
    const g = svgEl('g', {}, page);
    const veil = svgEl('rect', { x: -20, y: -20, width: vw + 40, height: vh + 40, fill: `url(#${uid})` }, g);
    veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: BIO_CREEP, easing: 'ease-in', fill: 'forwards' });
    const R = Math.min(vw, vh), gears = [], bars = [];
    for (let i = 0; i < 14; i++) {
      const side = i % 4, f = 0.1 + Math.floor(i / 4) * 0.26 + Math.random() * 0.1;
      const [x, y] = side === 0 ? [vw * f, 0] : side === 1 ? [vw, vh * f] : side === 2 ? [vw * (1 - f), vh] : [0, vh * (1 - f)];
      const r = R * (0.06 + Math.random() * 0.07), n = 8 + (i % 4) * 2, d = bioGear(r, n);
      const reach = 0.16 + Math.random() * 0.1, ex = x + (kx - x) * reach, ey = y + (ky - y) * reach;
      const outer = svgEl('g', {}, g), shove = svgEl('g', {}, outer), crumble = svgEl('g', {}, shove), spin = svgEl('g', {}, crumble);
      svgEl('path', { d, fill: '#5d646a', stroke: '#2d3236', 'stroke-width': 2, 'fill-rule': 'evenodd' }, spin);
      const hot = svgEl('path', { d, fill: BIO_LIME, stroke: BIO_LIGHT, 'stroke-width': 2, 'fill-rule': 'evenodd', opacity: 0 }, spin);
      for (const n2 of [crumble, spin]) { n2.style.transformBox = 'fill-box'; n2.style.transformOrigin = 'center'; }
      // each gear grinds in on its own, in fits and starts, not all together
      const wait = Math.random() * 700;
      const ol = Math.hypot(x - kx, y - ky) || 1, off = r * 1.2 + 14;   // starts fully off the page
      const from = `translate(${(x + (x - kx) / ol * off).toFixed(1)}px, ${(y + (y - ky) / ol * off).toFixed(1)}px)`;
      const mid = (k, j) => `translate(${(x + (ex - x) * k + j).toFixed(1)}px, ${(y + (ey - y) * k + j).toFixed(1)}px)`;
      outer.animate([{ transform: from }, { transform: mid(0.35, 2), offset: 0.3 }, { transform: mid(0.4, -1), offset: 0.45 }, { transform: mid(0.75, 1), offset: 0.7 },
        { transform: mid(0.8, 0), offset: 0.82 }, { transform: `translate(${ex.toFixed(1)}px, ${ey.toFixed(1)}px)` }],
        { duration: BIO_CREEP - wait, delay: wait, easing: 'ease-out', fill: 'both' });
      spin.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${i % 2 ? 360 : -360}deg)` }], { duration: 2600 + Math.random() * 2000, iterations: Infinity });
      gears.push({ x: ex, y: ey, r, shove, crumble, hot, spin });
    }
    // static: grey bars that flicker round the edges, away from the key, building as the machines close in
    for (let i = 0; i < 48; i++) {
      let x, y, tries = 0;
      do { x = Math.random() * vw; y = Math.random() * vh; } while (Math.hypot(x - kx, y - ky) < R * 0.34 && ++tries < 12);
      const bar = svgEl('rect', { x: x.toFixed(1), y: y.toFixed(1), width: (10 + Math.random() * 44).toFixed(1), height: (1.5 + Math.random() * 2).toFixed(1), fill: i % 3 ? '#9aa1a6' : '#d5d9dc', opacity: 0 }, g);
      bar.animate([{ opacity: 0 }, { opacity: 0.75 }, { opacity: 0.1 }, { opacity: 0.55 }, { opacity: 0 }],
        { duration: 260 + Math.random() * 280, delay: 300 + Math.random() * BIO_CREEP, iterations: Infinity });
      bars.push({ el: bar, x, y });
    }
    // the planet's light pushes the gears back from (ox, oy): they strain and shake, give ground, and hold there
    function push(ox, oy, at, dur) {
      const anims = [];
      for (const gr of gears) {
        const dx = gr.x - ox, dy = gr.y - oy, l = Math.hypot(dx, dy) || 1, k = bioClamp(320 / l, 0.35, 1.4);
        const px = dx / l * (gr.r * 0.6 + 22) * k, py = dy / l * (gr.r * 0.6 + 22) * k;
        const at2 = (f, j) => `translate(${(px * f + j).toFixed(1)}px, ${(py * f - j).toFixed(1)}px)`;
        anims.push(gr.shove.animate([{ transform: at2(0, 0) }, { transform: at2(0.15, 2) }, { transform: at2(0.12, -2), offset: 0.2 }, { transform: at2(0.4, 2), offset: 0.35 },
          { transform: at2(0.34, -2), offset: 0.45 }, { transform: at2(0.75, 1.5), offset: 0.62 }, { transform: at2(0.7, -1.5), offset: 0.72 }, { transform: at2(1, 0) }],
        { duration: dur, delay: at, easing: 'ease-in-out', fill: 'both' }));
        // they grind slower against the light
        anims.push(gr.spin.animate([{ opacity: 1 }, { opacity: 0.7, offset: 0.5 }, { opacity: 0.85 }], { duration: dur, delay: at, fill: 'both' }));
        gr.x += px; gr.y += py;
      }
      return anims;
    }
    function burn(ox, oy, at = 0) {
      const anims = [];
      const far = Math.max(...[[0, 0], [vw, 0], [0, vh], [vw, vh]].map(([x, y]) => Math.hypot(x - ox, y - oy))) + 40, W = 2600;
      const when = (x, y) => at + W * Math.hypot(x - ox, y - oy) / far;
      const wave = svgEl('g', {}, page);
      const fillDisc = svgEl('circle', { cx: ox, cy: oy, r: far, fill: BIO_GLOW, opacity: 0 }, wave);
      const ring = svgEl('circle', { cx: ox, cy: oy, r: far, fill: 'none', stroke: BIO_LIME, 'stroke-width': 30, opacity: 0 }, wave);
      ring.style.filter = `drop-shadow(0 0 12px ${BIO_GLOW})`;
      for (const c of [fillDisc, ring]) { c.style.transformBox = 'fill-box'; c.style.transformOrigin = 'center'; }
      anims.push(ring.animate([{ transform: 'scale(.01)', opacity: 0 }, { transform: 'scale(.05)', opacity: 0.95, offset: 0.04 }, { transform: 'scale(1)', opacity: 0.35 }],
        { duration: W, delay: at, easing: 'linear', fill: 'both' }));
      anims.push(fillDisc.animate([{ transform: 'scale(.01)', opacity: 0 }, { transform: 'scale(.9)', opacity: 0.16, offset: 0.85 }, { transform: 'scale(1)', opacity: 0 }],
        { duration: W + 400, delay: at, easing: 'linear', fill: 'both' }));
      // motes ride the wave out
      for (let i = 0; i < 40; i++) {
        const a = Math.random() * Math.PI * 2, d = far * (0.4 + Math.random() * 0.6);
        const m = svgEl('circle', { cx: ox, cy: oy, r: 2 + Math.random() * 2.5, fill: i % 3 ? BIO_LIME : BIO_LIGHT, opacity: 0 }, wave);
        anims.push(m.animate([{ transform: 'translate(0px, 0px)', opacity: 0 }, { transform: 'translate(0px, 0px)', opacity: 1, offset: 0.1 },
          { transform: `translate(${(Math.cos(a) * d).toFixed(1)}px, ${(Math.sin(a) * d).toFixed(1)}px)`, opacity: 0 }],
        { duration: W * d / far, delay: at, easing: 'linear', fill: 'both' }));
      }
      anims.push(veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: W, delay: at, easing: 'ease-out', fill: 'forwards' }));
      let last = 0;
      for (const gr of gears) {
        const tb = when(gr.x, gr.y);
        last = Math.max(last, tb);
        // it catches: the lime creeps over it and flickers, sparks fly, smoke rises, then it crumbles into embers
        anims.push(gr.hot.animate([{ opacity: 0 }, { opacity: 0.5, offset: 0.25 }, { opacity: 0.25, offset: 0.35 }, { opacity: 0.85, offset: 0.6 }, { opacity: 0.6, offset: 0.75 }, { opacity: 1 }],
          { duration: 800, delay: tb, fill: 'both' }));
        anims.push(gr.crumble.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.04)', opacity: 1, offset: 0.55 }, { transform: 'scale(1.12)', opacity: 1, offset: 0.7 },
          { transform: 'scale(.3)', opacity: 0 }], { duration: 1500, delay: tb, easing: 'ease-in', fill: 'both' }));
        for (let k = 0; k < 10; k++) {   // sparks while it burns
          const a = Math.random() * Math.PI * 2, d = gr.r * (1.2 + Math.random() * 1.5), when2 = tb + Math.random() * 800;
          const sp = svgEl('circle', { cx: gr.x, cy: gr.y, r: 1.3 + Math.random() * 1.2, fill: k % 2 ? BIO_LIGHT : '#fff3b0', opacity: 0 }, page);
          anims.push(sp.animate([{ transform: 'translate(0px, 0px)', opacity: 0 }, { transform: 'translate(0px, 0px)', opacity: 1, offset: 0.05 },
            { transform: `translate(${(Math.cos(a) * d).toFixed(1)}px, ${(Math.sin(a) * d).toFixed(1)}px)`, opacity: 0 }],
          { duration: 380 + Math.random() * 260, delay: when2, easing: 'ease-out', fill: 'both' }));
        }
        for (let k = 0; k < 3; k++) {    // smoke
          const sm = svgEl('circle', { cx: gr.x + (k - 1) * gr.r * 0.4, cy: gr.y, r: gr.r * 0.5, fill: '#6f767b', opacity: 0 }, page);
          sm.style.filter = 'blur(6px)'; sm.style.transformBox = 'fill-box'; sm.style.transformOrigin = 'center';
          anims.push(sm.animate([{ transform: 'translate(0px, 0px) scale(.4)', opacity: 0 }, { transform: 'translate(0px, -10px) scale(.8)', opacity: 0.5, offset: 0.25 },
            { transform: `translate(${((k - 1) * 14).toFixed(1)}px, ${(-gr.r * 2.2 - 30).toFixed(1)}px) scale(1.8)`, opacity: 0 }],
          { duration: 1800, delay: tb + 300 + k * 160, easing: 'ease-out', fill: 'both' }));
        }
        for (let k = 0; k < 14; k++) {   // embers and ash as it crumbles
          const a = Math.random() * Math.PI * 2, d = gr.r * (1 + Math.random() * 1.6);
          const e = svgEl('circle', { cx: gr.x, cy: gr.y, r: 1.5 + Math.random() * 2, fill: k % 3 === 0 ? '#8a8f93' : k % 3 === 1 ? '#ffb347' : BIO_LIME, opacity: 0 }, page);
          anims.push(e.animate([{ transform: 'translate(0px, 0px)', opacity: 0 }, { transform: 'translate(0px, 0px)', opacity: 1, offset: 0.05 },
            { transform: `translate(${(Math.cos(a) * d).toFixed(1)}px, ${(Math.sin(a) * d - 30).toFixed(1)}px)`, opacity: 0 }],
          { duration: 900 + Math.random() * 500, delay: tb + 1000, easing: 'ease-out', fill: 'both' }));
        }
      }
      for (const b of bars) anims.push(b.el.animate([{ opacity: 0.6 }, { opacity: 0 }], { duration: 200, delay: when(b.x, b.y), fill: 'forwards' }));
      anims.push(g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: last + 1500, fill: 'forwards' }));
      anims.push(wave.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, delay: at + W, fill: 'forwards' }));
      return anims;
    }
    return { push, burn };
  }

  // the Bio Planet: a green planet rises above the key and fights the machines back (push), then fires the wave that
  // burns them away (flare); the lineage comes down from it, it stays up through the rest of the click, and sets as
  // the key locks (Axel, 2026-12-12: "planet fights back", "burn from the planet", "planet stays")
  function bioPlanet(page, [kx, ky], box, at) {
    const vw = innerWidth, vh = innerHeight;
    const R = bioClamp(Math.min(vw, vh) * 0.17, 46, 100);
    const px = kx + (kx > vw / 2 ? -1 : 1) * Math.min(70, vw * 0.12), py = Math.max(R * 0.55, box.top - R - Math.min(150, box.top * 0.3)); // high enough that the lineage has a way to come down
    const uid = 'bp' + Math.random().toString(36).slice(2, 8);
    const defs = svgEl('defs', {}, page);
    const gr = svgEl('radialGradient', { id: uid + 'g', cx: 0.36, cy: 0.3, r: 0.78 }, defs);
    [[0, '#f1ffd1'], [0.22, '#a6ec53'], [0.6, '#3dbb5b'], [1, '#0f4a2a']].forEach(([o, c]) => svgEl('stop', { offset: o, 'stop-color': c }, gr));
    const lg = svgEl('radialGradient', { id: uid + 'l' }, defs);
    [[0, BIO_GLOW, 0.5], [0.5, BIO_GLOW, 0.18], [1, BIO_GLOW, 0]].forEach(([o, c, a]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, lg));
    const clip = svgEl('clipPath', { id: uid + 'c' }, defs);
    svgEl('circle', { cx: 0, cy: 0, r: R }, clip);
    const g = svgEl('g', { opacity: 0 }, page);
    // its light, which swells as it pushes the machines back
    const light = svgEl('circle', { cx: 0, cy: 0, r: R * 4, fill: `url(#${uid}l)`, opacity: 0 }, g);
    light.style.transformBox = 'fill-box'; light.style.transformOrigin = 'center';
    const halo = svgEl('circle', { cx: 0, cy: 0, r: R * 1.35, fill: BIO_GLOW, opacity: 0.3 }, g);
    halo.style.filter = 'blur(14px)';
    svgEl('circle', { cx: 0, cy: 0, r: R, fill: `url(#${uid}g)` }, g);
    // land, turning slowly
    const land = svgEl('g', { 'clip-path': `url(#${uid}c)` }, g);
    const lands = svgEl('g', {}, land);
    for (let i = 0; i < 6; i++) {
      const bx = (Math.random() - 0.5) * R * 2.4, by = (Math.random() - 0.5) * R * 1.4, br = R * (0.16 + Math.random() * 0.16);
      const pts = Array.from({ length: 9 }, (_, k) => {
        const a = k / 9 * Math.PI * 2, rr = br * (0.7 + Math.random() * 0.5);
        return `${(bx + Math.cos(a) * rr * 1.4).toFixed(1)} ${(by + Math.sin(a) * rr).toFixed(1)}`;
      });
      svgEl('path', { d: `M${pts.join(' L')} Z`, fill: '#1f7a3e', opacity: 0.55, 'stroke-linejoin': 'round', stroke: '#1f7a3e', 'stroke-width': R * 0.08 }, lands);
    }
    lands.animate([{ transform: 'translateX(0px)' }, { transform: `translateX(${(R * 1.2).toFixed(1)}px)` }], { duration: 18000, fill: 'forwards' });
    const rim = svgEl('circle', { cx: 0, cy: 0, r: R, fill: 'none', stroke: BIO_LIGHT, 'stroke-width': 2, opacity: 0.6 }, g);
    const flash = svgEl('circle', { cx: 0, cy: 0, r: R, fill: '#f6ffe0', opacity: 0 }, g);
    const placed = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) scale(1)`;
    const rise = g.animate([
      { transform: `translate(${px.toFixed(1)}px, ${(py + R * 1.4).toFixed(1)}px) scale(.85)`, opacity: 0 },
      { transform: placed, opacity: 1 },
    ], { duration: 1600, delay: at, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' });
    return {
      rise, x: px, y: py, R,
      mouth: { x: px, y: py + R * 0.7 },
      // one long push: its light swells out and holds the machines off
      push(t, dur) {
        return [
          light.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 0.6, transform: 'scale(.7)', offset: 0.3 }, { opacity: 0.9, transform: 'scale(1)', offset: 0.85 }, { opacity: 0.75, transform: 'scale(.95)' }],
            { duration: dur, delay: t, easing: 'ease-in-out', fill: 'both' }),
          halo.animate([{ opacity: 0.3 }, { opacity: 0.6, offset: 0.8 }, { opacity: 0.5 }], { duration: dur, delay: t, fill: 'both' }),
          rim.animate([{ opacity: 0.6 }, { opacity: 1, offset: 0.8 }, { opacity: 0.8 }], { duration: dur, delay: t, fill: 'both' }),
        ];
      },
      // it flares and the burn goes out from it
      flare(t) {
        return [
          flash.animate([{ opacity: 0 }, { opacity: 0.9, offset: 0.15 }, { opacity: 0 }], { duration: 900, delay: t, easing: 'ease-out', fill: 'both' }),
          light.animate([{ opacity: 0.75, transform: 'scale(.95)' }, { opacity: 1, transform: 'scale(1.25)', offset: 0.15 }, { opacity: 0.25, transform: 'scale(.8)' }],
            { duration: 1400, delay: t, easing: 'ease-out', fill: 'forwards' }),  // forwards only: its backward fill would undo the push
        ];
      },
      // it sinks away below the key as the key locks
      set(t, dur) {
        return [g.animate([{ transform: placed, opacity: 1 }, { transform: `translate(${px.toFixed(1)}px, ${(py + R * 1.2).toFixed(1)}px) scale(.9)`, opacity: 0.6, offset: 0.6 },
          { transform: `translate(${px.toFixed(1)}px, ${(py + R * 1.8).toFixed(1)}px) scale(.85)`, opacity: 0 }], { duration: dur, delay: t, easing: 'ease-in', fill: 'forwards' })];
      },
    };
  }

  // cells from offscreen: five cells in the members' colours drift in from beyond the edges of the page, hold in a
  // ring round the key, then dive in and fuse with it (Axel, 2026-12-12: "cells from offscreen")
  function bioCellsIn(page, [kx, ky], at, dur) {
    const vw = innerWidth, vh = innerHeight, anims = [];
    const R = bioClamp(Math.min(vw, vh) * 0.3, 90, 230), move = (x, y, sx, sy = sx) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${sx}, ${sy})`;
    BIO_MEMBERS.forEach((colour, i) => {
      const a = -Math.PI / 2 + i * Math.PI * 2 / 5 + 0.3;
      const cx = Math.cos(a), cy = Math.sin(a);
      const tx = bioClamp(kx + cx * R, 34, vw - 34), ty = bioClamp(ky + cy * R, 34, vh - 34);
      // where the ray from the key leaves the page, plus a margin
      const tEdge = Math.min(cx > 0 ? (vw - kx) / cx : cx < 0 ? -kx / cx : Infinity, cy > 0 ? (vh - ky) / cy : cy < 0 ? -ky / cy : Infinity) + 60;
      const sx = kx + cx * tEdge, sy = ky + cy * tEdge;
      // it comes in on a curve, not straight
      const bx = (sx + tx) / 2 - cy * 60 * (i % 2 ? 1 : -1), by = (sy + ty) / 2 + cx * 60 * (i % 2 ? 1 : -1);
      const cell = svgEl('g', {}, page);
      const mem = svgEl('circle', { cx: 0, cy: 0, r: 24, fill: colour, 'fill-opacity': 0.3, stroke: colour, 'stroke-width': 3 }, cell);
      mem.style.filter = `drop-shadow(0 0 7px ${colour})`;
      svgEl('circle', { cx: 4, cy: -3, r: 8, fill: colour }, cell);
      svgEl('circle', { cx: 5.5, cy: -5, r: 2.6, fill: BIO_LIGHT }, cell);
      for (const [ox, oy] of [[-10, 7], [-6, -12], [10, 10]]) svgEl('circle', { cx: ox, cy: oy, r: 2, fill: BIO_LIGHT, opacity: 0.8 }, cell);
      const frames = [];
      for (let k = 0; k <= 6; k++) {   // the drift in, 0 to 0.42
        const u = k / 6, v = 1 - u, e = 1 - Math.pow(1 - u, 2);
        const x = v * v * sx + 2 * v * u * bx + u * u * tx, y = v * v * sy + 2 * v * u * by + u * u * ty;
        frames.push({ transform: move(x, y, 1 + 0.08 * Math.sin(u * 6), 1 - 0.08 * Math.sin(u * 6)), opacity: 1, offset: 0.42 * e });
      }
      frames.push({ transform: move(tx, ty, 1.08, 0.93), opacity: 1, offset: 0.52 });
      frames.push({ transform: move(tx, ty, 0.94, 1.07), opacity: 1, offset: 0.62 });
      frames.push({ transform: move(tx, ty, 1), opacity: 1, offset: 0.7 });
      frames.push({ transform: move((tx + kx) / 2, (ty + ky) / 2, 0.85, 1.12), opacity: 1, offset: 0.86 });
      frames.push({ transform: move(kx, ky, 0.2), opacity: 0, offset: 1 });
      anims.push(cell.animate(frames, { duration: dur, delay: at + i * 110, easing: 'ease-in-out', fill: 'both' }));
    });
    const f = svgEl('circle', { cx: kx, cy: ky, r: 40, fill: 'none', stroke: BIO_LIME, 'stroke-width': 6 }, page);
    f.style.filter = `drop-shadow(0 0 8px ${BIO_GLOW})`; f.style.transformBox = 'fill-box'; f.style.transformOrigin = 'center';
    anims.push(f.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(.7)', offset: 0.2 }, { opacity: 0, transform: 'scale(2)' }],
      { duration: 620, delay: at + dur + 4 * 110 - 100, easing: 'ease-out', fill: 'both' }));
    return anims;
  }

  // the living key: vines creep in from beyond the edges of the page and reach the key, beads of light running along
  // them to it, then they wither, drop their leaves and fade (Axel, 2026-12-12: "vines from the edges")
  function bioEdgeVines(page, [kx, ky], at, dur) {
    const vw = innerWidth, vh = innerHeight, anims = [], diag = Math.hypot(vw, vh);
    const g = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, page);
    g.style.filter = `drop-shadow(0 0 4px ${BIO_GLOW})`;
    const grow = [{ strokeDashoffset: 1 }, { strokeDashoffset: 0, offset: 0.4 }, { strokeDashoffset: 0 }];
    const out = (x, y) => x < -30 || y < -30 || x > vw + 30 || y > vh + 30;
    for (let i = 0; i < 9; i++) {
      const step = diag * 0.016, curl = i % 2 ? 1 : -1;
      let a = i * Math.PI * 2 / 9 + 0.2 + (Math.random() - 0.5) * 0.3, x = kx, y = ky;
      // drawn from the key outwards until it is off the page, then turned round, so it grows in from the edge
      const pts = [{ x, y }], heads = [];
      for (let k = 1; k <= 90 && !out(x, y); k++) {
        a += Math.sin(k * 0.45 + i) * 0.12 + (k < 7 ? curl * 0.34 : 0);
        x += Math.cos(a) * step; y += Math.sin(a) * step;
        pts.push({ x, y }); heads.push(a);
      }
      pts.reverse(); heads.reverse();
      const steps = pts.length - 1, d = bioD(pts), delay = at + i * 70;
      const stems = [];
      for (const [w, c] of [[4.5, '#2f9e52'], [1.6, BIO_LIME]]) {
        const stem = svgEl('path', { d, stroke: c, 'stroke-width': w, pathLength: 1, 'stroke-dasharray': '1 1' }, g);
        anims.push(stem.animate(grow, { duration: dur, delay, easing: 'ease-in-out', fill: 'both' }));
        stems.push(stem);
      }
      // it withers: brown and limp, then gone
      const vine = svgEl('g', {}, g);
      for (const st of stems) vine.appendChild(st);
      anims.push(stems[0].animate([{ stroke: '#2f9e52' }, { stroke: '#2f9e52', offset: 0.7 }, { stroke: '#7a6233', offset: 0.85 }, { stroke: '#5a4826' }], { duration: dur, delay, fill: 'both' }));
      anims.push(stems[1].animate([{ stroke: BIO_LIME }, { stroke: BIO_LIME, offset: 0.7 }, { stroke: '#a68b4a', offset: 0.85 }, { stroke: '#7a6a3a' }], { duration: dur, delay, fill: 'both' }));
      anims.push(vine.animate([{ opacity: 1, transform: 'translateY(0px)' }, { opacity: 1, transform: 'translateY(0px)', offset: 0.78 }, { opacity: 0, transform: 'translateY(8px)' }],
        { duration: dur, delay, easing: 'ease-in', fill: 'both' }));
      // beads of light run along it to the key while it is grown
      const beads = svgEl('path', { d, stroke: BIO_LIGHT, 'stroke-width': 5, pathLength: 1, 'stroke-dasharray': '0.03 0.22' }, g);
      anims.push(beads.animate([{ opacity: 0 }, { opacity: 0, offset: 0.36 }, { opacity: 1, offset: 0.44 }, { opacity: 1, offset: 0.66 }, { opacity: 0, offset: 0.72 }, { opacity: 0 }],
        { duration: dur, delay, fill: 'both' }));
      anims.push(beads.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -1 }], { duration: dur, delay, easing: 'linear', fill: 'both' }));
      [0.3, 0.55, 0.78].forEach((fr, j) => {
        const k = Math.max(1, Math.min(steps - 1, Math.round(steps * fr))), p = pts[k];
        const holder = svgEl('g', { transform: `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(heads[k - 1] * 180 / Math.PI + (j % 2 ? 50 : -50)).toFixed(1)})` }, g);
        const leaf = svgEl('ellipse', { cx: 7, cy: 0, rx: 8, ry: 3.2, fill: '#3dbb5b', stroke: '#2f9e52', 'stroke-width': 1 }, holder);
        leaf.style.transformBox = 'fill-box'; leaf.style.transformOrigin = 'left center';
        const on = 0.4 * fr;
        anims.push(leaf.animate([{ opacity: 0, transform: 'scale(0)', fill: '#3dbb5b' }, { opacity: 0, transform: 'scale(0)', fill: '#3dbb5b', offset: on }, { opacity: 1, transform: 'scale(1)', fill: '#3dbb5b', offset: on + 0.06 },
          { opacity: 1, transform: 'scale(1)', fill: '#3dbb5b', offset: 0.7 }, { opacity: 1, transform: 'scale(1)', fill: '#9a7b3c', offset: 0.78 }, { opacity: 0, transform: 'translate(4px, 34px) rotate(70deg) scale(.8)', fill: '#7a6233' }],
        { duration: dur, delay, fill: 'both' }));
      });
    }
    return anims;
  }

  // Bioman click (Axel's picks, 2026-12-12, reworked the same night). Grey gears and static take over the page and
  // grind round the key before anything else; the Bio Planet rises above the key and its light pushes them back, then
  // it flares and its green wave burns them away slowly, gear by gear. The lineage comes down from the planet and
  // unzips; the chosen five dive into the key, whose own helix opens and blooms; five cells drift in from beyond the
  // page and fuse into the key, vines creep in from the edges and wither, and the planet sets as the key locks.
  async function bioInfusion({ rotor, face, layer }) {
    const overlay = svgEl('svg', { viewBox:'0 0 240 545', 'aria-hidden':'true' }, rotor);
    overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    const animations = [];
    const closedStrands = root.SentaiKeys.designs.bioman.emblem.strands;
    // the page comes first: the machines, the planet and the lineage; everything on the key waits for it (lead)
    const page = pageLayer();
    const S = BIO_SLOW, PLANET = BIO_CREEP - 600, PUSH = PLANET + 1600, PUSH_FOR = 1800, BURN = PUSH + PUSH_FOR, LINEAGE = BURN + 900;
    const lead = page ? LINEAGE + 1000 * S : 0;
    const CELLS = lead + 900 * S, CELLS_FOR = 2600, VINES = CELLS + CELLS_FOR - 150, VINES_FOR = 3000;
    const LOCK = page ? VINES + VINES_FOR - 300 : lead + 890 * S;
    // Each incoming mote touches its own member lamp before passing into the open helix.
    const starts = [[-56,60],[-32,-18],[132,-48],[274,-12],[295,120]];
    let lineage = Promise.resolve();
    try {
      if (page) {
        const box = rotor.getBoundingClientRect();
        const keyPx = ([x, y]) => [box.left + box.width * x / 240, box.top + box.height * y / 545];
        const key = keyPx([120, 112]);
        const machines = bioMachines(page, innerWidth, innerHeight, key);
        const planet = bioPlanet(page, key, box, PLANET);
        animations.push(planet.rise);
        animations.push(...planet.push(PUSH, PUSH_FOR), ...machines.push(planet.x, planet.y, PUSH, PUSH_FOR));
        animations.push(...planet.flare(BURN), ...machines.burn(planet.x, planet.y, BURN));
        lineage = new Promise(r => setTimeout(r, LINEAGE)).then(() => bioLineage(page, key, box,
          starts.map((st, i) => ({ to: keyPx(st), at: lead - LINEAGE + (115 + i * 32 + 30) * S })), planet.mouth, null));
        animations.push(...bioCellsIn(page, key, CELLS, CELLS_FOR));
        animations.push(...bioEdgeVines(page, key, VINES, VINES_FOR));
        animations.push(...planet.set(LOCK - 1000, 1400));
      }
      // Keep the two ends anchored. The middle of each sampled strand curls past the bow.
      closedStrands.forEach((closed, i) => {
        const points = closed.slice(1).split(' L');
        const open = points.map((pair, j) => {
          const [x, y] = pair.split(' ').map(Number);
          const t = j / (points.length - 1), bend = Math.sin(Math.PI * t);
          const side = i === 0 ? -1 : 1;
          const ox = x + side * bend * Math.sin(2 * Math.PI * t) * 120;
          const oy = y + side * bend * (140 + 24 * Math.cos(2 * Math.PI * t));
          return (j === 0 ? 'M' : 'L') + ox.toFixed(1) + ' ' + oy.toFixed(1);
        }).join(' ');
        const strand = svgEl('path', { d:closed, fill:'none', stroke:i ? '#d0ef72' : '#dbffe1',
          'stroke-width':10, 'stroke-linecap':'round', 'stroke-linejoin':'round' }, overlay);
        animations.push(strand.animate([
          {d:`path("${closed}")`}, {d:`path("${open}")`, offset:.32},
          {d:`path("${open}")`, offset:.72}, {d:`path("${closed}")`}
        ], {duration:815 * S, delay:lead, fill:'both'}));
      });
      // The five particles unfold a five-petal iris on the key itself. Stagger the
      // opening, then fold all the petals back into the seal together.
      const iris = svgEl('g', {transform:'translate(120 112)'}, overlay);
      Array.from(layer(face, 'marks').children).forEach((mark, i) => {
        const x = mark.cx.baseVal.value, y = mark.cy.baseVal.value;
        const socket = svgEl('g', {transform:`rotate(${i * 72})`}, iris);
        const petal = svgEl('g', {}, socket);
        svgEl('path', {d:'M0 4 Q-52 -39 -13 -103 L0 -149 Q46 -106 34 -57 Q25 -20 0 4Z',
          fill:'#287f71', stroke:'#d7ff83', 'stroke-width':6}, petal);
        svgEl('path', {d:'M0 -5 Q16 -62 0 -130', fill:'none', stroke:'#a7ffca', 'stroke-width':6}, petal);
        const arrival = 390 + i * 32;  // relative to the lead
        const lifetime = 830 - arrival;
        animations.push(petal.animate([
          {opacity:0, transform:'rotate(-65deg) scale(.08)'},
          {opacity:1, transform:'rotate(6deg) scale(1.06)', offset:110 / lifetime},
          {opacity:1, transform:'rotate(0) scale(1)', offset:(665 - arrival) / lifetime},
          {opacity:0, transform:'rotate(68deg) scale(.06)'}
        ], {delay:lead + arrival * S, duration:lifetime * S, fill:'both'}));
        const dot = svgEl('circle', {r:9, fill:BIO_MEMBERS[i], stroke:'#f1ffd1', 'stroke-width':4}, overlay);
        const move = (x, y) => `translate(${x}px,${y}px)`;
        animations.push(dot.animate([
          {transform:move(...starts[i]), opacity:0},
          {transform:move((starts[i][0] + x) / 2, (starts[i][1] + y) / 2 - 25), opacity:1, offset:.3},
          {transform:move(x,y), opacity:1, offset:.64},
          {transform:move(120,112), opacity:0}
        ], {duration:300 * S, delay:lead + (115 + i * 32) * S, fill:'both'}));
        animations.push(mark.animate([{fill:BIO_MEMBERS[i]}, {fill:'#f4ffd2', offset:.4}, {fill:'#d0ef72'}],
          {duration:320 * S, delay:lead + (307 + i * 32) * S}));
      });
      // the key glows as the cells fuse into it and the vines reach it, then locks with one lime pulse
      if (page) {
        const glow = svgEl('ellipse', {cx:120, cy:112, rx:80, ry:52, fill:'#d0ef72'}, overlay);
        glow.style.filter = 'blur(10px)';
        animations.push(glow.animate([{opacity:0}, {opacity:.55, offset:.08}, {opacity:.15, offset:.3}, {opacity:.15, offset:.7}, {opacity:.6, offset:.82}, {opacity:0}],
          {duration:LOCK - CELLS, delay:CELLS, fill:'both'}));
      }
      const pulse = svgEl('ellipse', {cx:120, cy:112, rx:87, ry:55, fill:'none', stroke:'#dcff92', 'stroke-width':10}, overlay);
      pulse.style.transformOrigin = '120px 112px';
      animations.push(pulse.animate([{opacity:0, transform:'scale(.45)'},
        {opacity:1, transform:'scale(1)', offset:.34}, {opacity:0, transform:'scale(1.55)'}],
        {duration:250 * S, delay:LOCK, fill:'both'}));
      await Promise.all(animations.map(a => a.finished));
      await Promise.allSettled([lineage]);
    } finally {
      animations.forEach(a => a.cancel());
      overlay.remove();
      if (page) page.remove();
    }
  }

  // Dynaman: three electrons with comet tails streak in from three edges of the window to the key (screen pixels).
  function incomingElectrons(page, [kx, ky]) {
    const vw = innerWidth, vh = innerHeight;
    const starts = [[-40, ky - vh * 0.35], [vw + 40, ky - vh * 0.5], [kx + vw * 0.2, vh + 40]];
    const duration = 760, begin = performance.now();
    const parts = starts.map(([sx, sy], i) => {
      const g = svgEl('g', {}, page);
      const tail = svgEl('path', { fill: 'none', stroke: '#ffb35c', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.7 }, g);
      const dot = svgEl('circle', { r: 7, fill: '#fff5d6', stroke: '#ff8b30', 'stroke-width': 3 }, g);
      dot.style.filter = 'drop-shadow(0 0 8px #ff9b42)';
      const bend = (i - 1) * 0.6;
      return { g, tail, dot, sx, sy, cx: (sx + kx) / 2 + (ky - sy) * bend * 0.3, cy: (sy + ky) / 2 - (kx - sx) * bend * 0.3, hist: [] };
    });
    return new Promise(resolve => {
      (function frame(stamp) {
        const t = Math.min(1, ((stamp || performance.now()) - begin) / duration), e = t * t;
        for (const p of parts) {
          const u = 1 - e, x = u * u * p.sx + 2 * u * e * p.cx + e * e * kx, y = u * u * p.sy + 2 * u * e * p.cy + e * e * ky;
          p.dot.setAttribute('cx', x.toFixed(1)); p.dot.setAttribute('cy', y.toFixed(1));
          p.hist.push([x, y]); if (p.hist.length > 10) p.hist.shift();
          p.tail.setAttribute('d', p.hist.map(([hx, hy], k) => (k ? 'L' : 'M') + hx.toFixed(1) + ' ' + hy.toFixed(1)).join(' '));
        }
        if (t < 1) requestAnimationFrame(frame);
        else {
          const flash = svgEl('circle', { cx: kx, cy: ky, r: 18, fill: '#fff5d6' }, page);
          flash.style.transformBox = 'fill-box'; flash.style.transformOrigin = 'center';
          flash.animate([{ opacity: 1, transform: 'scale(.4)' }, { opacity: 0, transform: 'scale(2)' }], { duration: 260, fill: 'forwards' }).finished.then(() => flash.remove(), () => flash.remove());
          parts.forEach(p => p.g.remove());
          resolve();
        }
      })();
    });
  }

  // Dynaman: the blast at page scale behind the workbench: a white core, two fireballs, a shock ring, rising smoke.
  function pageBlast(page, [kx, ky], box) {
    const R = Math.max(34, Math.min(innerWidth, innerHeight) * 0.11);
    const g = svgEl('g', {}, page);
    for (const side of [-1, 1]) {
      const ball = svgEl('g', {}, g);
      const x = kx + side * R * 0.9;
      [[0, 0, 1, '#f16a27'], [0.35, -0.4, 0.7, '#f16a27'], [-0.3, -0.55, 0.6, '#f16a27'], [0, -0.1, 0.72, '#ffca4e'], [-0.15, 0, 0.4, '#fff2b8']]
        .forEach(([dx, dy, k, fill]) => svgEl('circle', { cx: x + side * dx * R, cy: ky + dy * R, r: R * k, fill }, ball));
      ball.style.transformBox = 'view-box'; ball.style.transformOrigin = `${x}px ${ky}px`;
      ball.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.1)', offset: 0.22 },
        { opacity: 0.85, transform: 'translateY(-14px) scale(1.25)', offset: 0.55, filter: 'grayscale(.4)' },
        { opacity: 0, transform: 'translateY(-40px) scale(1.45)', filter: 'grayscale(1)' }], { duration: 720, easing: 'ease-out', fill: 'forwards' });
    }
    const core = svgEl('circle', { cx: kx, cy: ky, r: R * 0.55, fill: '#fff9d9' }, g);
    core.style.filter = 'drop-shadow(0 0 16px #ffb347)';
    core.animate([{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 0 }], { duration: 260, fill: 'forwards' });
    const ring = svgEl('circle', { cx: kx, cy: ky, r: R * 0.6, fill: 'none', stroke: '#ffcf61', 'stroke-width': 4 }, g);
    ring.style.transformBox = 'fill-box'; ring.style.transformOrigin = 'center';
    ring.animate([{ opacity: 1, transform: 'scale(.5)' }, { opacity: 0, transform: 'scale(3.2)' }], { duration: 520, easing: 'ease-out', fill: 'forwards' });
  }

  // ---------------------------------------------------------------------------------------------------------------
  // Dynaman upgrade (Axel's picks, 2026-12-12; final after this). The Science Squadron: a lab, five colours, and the
  // atom through all of it (Axel: "i really like the atom aspect of dynaman"). Click: "Lab over the page", "Five
  // flasks" and "Fireworks over the page". Flight: "Rides the roll-call blasts", "Pinball between electrons" and
  // "Drill run". Landing: "Bigger detonation" and "Fireworks finale".
  const DY_TEAM = [
    { colour: '#e33b32', glow: '#ff6b5e' },
    { colour: '#3a3a44', glow: '#c9cbd6' },
    { colour: '#2f6fe0', glow: '#64a4ff' },
    { colour: '#f2c230', glow: '#ffdc5a' },
    { colour: '#ff6fae', glow: '#ff9ccb' },
  ];
  const DYK = { fillAt: 1300, fill: 1500, boilAt: 2900, boil: 1100, pourAt: 4000, arrive: 800, punch: 640, sinkOut: 1100 };

  // a soft hole in a page-wide mask round the key, so the key stays clear of what covers the page
  function dyHole(defs, box, uid) {
    const vw = innerWidth, vh = innerHeight;
    const holeG = svgEl('radialGradient', { id: uid + '-hole' }, defs);
    [[0, 1], [0.62, 1], [1, 0]].forEach(([o, a]) => svgEl('stop', { offset: o, 'stop-color': '#000', 'stop-opacity': a }, holeG));
    const hole = svgEl('mask', { id: uid + '-mask', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: vw, height: vh }, defs);
    svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: '#fff' }, hole);
    svgEl('circle', { cx: box.left + box.width / 2, cy: box.top + box.height * 130 / 545, r: box.width * 0.66, fill: `url(#${uid}-hole)` }, hole);
    return `url(#${uid}-mask)`;
  }

  // an Erlenmeyer flask standing on base, h tall, centred on x (open at the neck)
  function dyFlask(x, base, h) {
    const f = v => v.toFixed(1), w = h * 0.42, nw = h * 0.11, top = base - h, sh = base - h * 0.56, c = h * 0.07;
    return `M${f(x - nw)} ${f(top)} L${f(x - nw)} ${f(sh)} L${f(x - w)} ${f(base - c)} Q${f(x - w)} ${f(base)} ${f(x - w + c)} ${f(base)}`
      + ` L${f(x + w - c)} ${f(base)} Q${f(x + w)} ${f(base)} ${f(x + w)} ${f(base - c)} L${f(x + nw)} ${f(sh)} L${f(x + nw)} ${f(top)}`;
  }

  // Dynaman's click (Axel's picks, 2026-12-12). The window becomes a lab: dark tiles, a chalkboard that fills with
  // formulas and an atom sketch, shelves of glassware and a bench that slides up from the foot of the window with
  // five flasks on it. Each member's colour fills a flask and starts to bubble; the bubbling turns to a boil, foam
  // runs over the necks and steam rises while the board and the bench rattle. Then the five flasks lift, tip
  // together and pour five streams into the key's core: its marks light in the five colours and the colours become
  // five electrons racing round the key's orbits. The three electrons streak in together, critical mass, and the
  // blast; the lab sinks away (the fireworks over the page came out, Axel 2026-12-12). Screen pixels, on a layer
  // over the page.
  async function dyClick({ rotor, face, layer }) {
    const back = svgEl('svg', { viewBox: '0 0 240 545', 'aria-hidden': 'true' }, rotor);
    back.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    const front = back.cloneNode(false);
    rotor.prepend(back);
    rotor.append(front);
    const page = pageLayer();
    const anims = [], keep = a => (anims.push(a), a);
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const box = rotor.getBoundingClientRect();
    const keyPx = (x, y) => [box.left + box.width * x / 240, box.top + box.height * y / 545];
    const core = keyPx(120, 116);
    const marksG = layer(face, 'marks');
    const marks = marksG ? [...marksG.children] : [];
    let electronsAlive = false;
    const cleanup = () => {
      electronsAlive = false;
      anims.forEach(a => a.cancel && a.cancel());
      back.remove(); front.remove();
      if (page) page.remove();
    };
    try {
      const T = DYK;
      const lab = page ? dyLab(page, box, core, keep) : null;
      // the marks' lamps, lit by the five streams
      const lamps = DY_TEAM.map((m, i) => {
        const mark = marks[i];
        if (!mark) return null;
        const lamp = mark.cloneNode(false);
        lamp.setAttribute('fill', m.glow); lamp.setAttribute('stroke', '#ffffff');
        lamp.removeAttribute('style'); lamp.setAttribute('opacity', '0');
        front.append(lamp);
        return lamp;
      });
      await wait(T.fillAt);
      if (lab) lab.fill();
      await wait(T.boilAt - T.fillAt);
      if (lab) lab.boil();
      // the key answers the boil: it starts to hum
      keep(rotor.animate(Array.from({ length: 13 }, (_, i) => ({ transform: `translate(${(i % 2 ? 0.8 : -0.8).toFixed(1)}px, 0px)` })).concat([{ transform: 'translate(0px, 0px)' }]),
        { duration: T.boil }));
      await wait(T.pourAt - T.boilAt);
      if (lab) lab.pour();
      await wait(T.arrive);
      // the five colours reach the core: the marks light and the colours become five electrons round the key's orbits
      const scatter = [0, 70, 25, 110, 45];
      lamps.forEach((lamp, i) => lamp && keep(lamp.animate([{ opacity: 0 }, { opacity: 1 }], { delay: scatter[i], duration: 160, fill: 'both' })));
      const fill = svgEl('circle', { cx: 120, cy: 116, r: 16, fill: '#fff6e0', opacity: 0 }, front);
      keep(fill.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 0.95, transform: 'scale(1.2)', offset: 0.3 }, { opacity: 0 }],
        { duration: 520, easing: 'ease-out' }));
      fill.style.transformBox = 'fill-box'; fill.style.transformOrigin = 'center';
      const electrons = DY_TEAM.map(m => svgEl('circle', { r: 6.5, fill: m.glow, stroke: '#ffffff', 'stroke-width': 2.2, opacity: 0 }, front));
      const eStart = performance.now();
      let eEnd = 0;   // when the electrons fall into the core (set once the click is timed)
      electronsAlive = true;
      (function orbit(now) {
        if (!electronsAlive) return;
        now = now || performance.now();
        const t = Math.max(0, (now - eStart) / 1000);
        const left = eEnd ? Math.max(0, Math.min(1, (eEnd - now) / T.punch)) : 1;   // the orbits shrink into the core
        electrons.forEach((e, i) => {
          const tilt = ATOM_TILTS[i % 3], a = i * 1.26 + t * 5.5 + (1 - left) * 9 * (1 - left);
          const [x, y] = onOrbit(120, 116, 50 * left, 16 * left, tilt, a);
          e.setAttribute('cx', x.toFixed(1)); e.setAttribute('cy', y.toFixed(1));
          e.setAttribute('opacity', eEnd && left <= 0 ? '0' : Math.min(1, t * 6).toFixed(2));
        });
        if (eEnd && left <= 0) { electrons.forEach(e => e.remove()); return; }
        requestAnimationFrame(orbit);
      })();
      await wait(500);
      // the three electrons streak in together from beyond the window's edges
      if (page) await incomingElectrons(page, core);
      const click = T.punch;
      eEnd = performance.now() + click;
      // critical mass: the key trembles harder and harder until the click
      keep(rotor.animate(Array.from({ length: 17 }, (_, i) => {
        const a = (i / 16) * 3.4, j = i % 2 ? 1 : -1;
        return { transform: `translate(${(j * a).toFixed(2)}px, ${(-j * a * 0.6).toFixed(2)}px)` };
      }), { duration: click }));
      keep(face.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.4) drop-shadow(0 0 7px #ff9b42)' }, { filter: 'none' }], { duration: click + 200 }));
      setTimeout(() => { if (page && page.parentNode) pageBlast(page, core, box); }, click);
      const star = svgEl('path', { d: layer(face, 'frame').getAttribute('d'), fill: 'none', stroke: '#ffcf61', 'stroke-width': 8, 'stroke-linejoin': 'round', pathLength: 120 }, front);
      star.style.transformOrigin = '120px 132px';
      keep(star.animate([
        { opacity: 0, transform: 'scale(1)', strokeDasharray: '10 0' },
        { opacity: 1, transform: 'scale(.8)', strokeDasharray: '10 0', offset: 0.25 },
        { opacity: 1, transform: 'scale(.8)', strokeDasharray: '10 0', offset: 0.39 },
        { opacity: 1, transform: 'scale(1.65)', strokeDasharray: '9 1', offset: 0.56 },
        { opacity: 0.9, transform: 'scale(1.95)', strokeDasharray: '4 6', offset: 0.76 },
        { opacity: 0, transform: 'scale(2.12)', strokeDasharray: '1 9' },
      ], { duration: 500, delay: click - 195, fill: 'both' }));
      for (const side of [-1, 1]) {
        const cloud = svgEl('g', {}, back);
        cloud.style.transformOrigin = '120px 142px';
        const x = 120 + side * 116;
        for (const [dx, dy, r] of [[0, 0, 53], [25, -21, 38], [-22, -32, 32], [8, -52, 24]]) svgEl('circle', { cx: x + side * dx, cy: 105 + dy, r, fill: '#f16a27' }, cloud);
        svgEl('ellipse', { cx: x, cy: 106, rx: 39, ry: 33, fill: '#ffca4e' }, cloud);
        svgEl('circle', { cx: x - side * 9, cy: 111, r: 20, fill: '#fff2b8' }, cloud);
        keep(cloud.animate([{ opacity: 0, transform: 'scale(.35)' }, { opacity: 1, transform: 'scale(1.1)', offset: 0.23 },
          { opacity: 0.85, transform: 'translateY(-12px) scale(1.25)', offset: 0.55 },
          { opacity: 0, transform: 'translateY(-35px) scale(1.4)', filter: 'grayscale(.9)' }], { duration: 340, delay: click + (side + 1) * 10, fill: 'both' }));
      }
      const flash = svgEl('circle', { cx: 120, cy: 116, r: 24, fill: '#fff9d9' }, front);
      keep(flash.animate([{ opacity: 0 }, { opacity: 1, offset: 0.16 }, { opacity: 0 }], { duration: 155, delay: click, fill: 'both' }));
      // (forwards only: a backwards fill would hold rotate(0) over the tremble during the windup)
      keep(rotor.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-5deg)', offset: 0.23 }, { transform: 'rotate(2deg)', offset: 0.64 }, { transform: 'rotate(0)' }],
        { duration: 210, delay: click, fill: 'forwards' }));
      await wait(click);
      // the blast blows the lab away and hands over to the flight (the fireworks over the page came out:
      // Axel, 2026-12-12, "the fireworks at the end of the key animation feels unnecesary")
      if (lab) lab.sink();
      await wait(T.sinkOut);
      Promise.all([Promise.allSettled(anims.map(a => a.finished)), wait(1600)]).then(cleanup);
    } catch (err) {
      cleanup();
      throw err;
    }
  }

  // The lab over the page: tiles, a chalkboard, shelves of glassware and a bench with the five flasks.
  function dyLab(page, box, core, keep) {
    const vw = innerWidth, vh = innerHeight, uid = gvId('dyl'), T = DYK;
    const defs = svgEl('defs', {}, page);
    const scene = svgEl('g', { mask: dyHole(defs, box, uid) }, page);
    const TL = Math.round(gvClamp(Math.min(vw, vh) * 0.07, 22, 48));
    const tile = svgEl('pattern', { id: uid + '-tile', width: TL, height: TL, patternUnits: 'userSpaceOnUse' }, defs);
    svgEl('rect', { x: 0, y: 0, width: TL, height: TL, fill: '#11151c' }, tile);
    svgEl('path', { d: `M0 0.75 H${TL} M0.75 0 V${TL}`, fill: 'none', stroke: '#222b38', 'stroke-width': 1.5 }, tile);
    const lampG = svgEl('radialGradient', { id: uid + '-lamp', cx: 0.5, cy: 0, r: 0.9 }, defs);
    [[0, '#fff1c9', 0.22], [1, '#fff1c9', 0]].forEach(([o, c, a]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, lampG));
    const wall = svgEl('g', { opacity: 0 }, scene);
    svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: `url(#${uid}-tile)` }, wall);
    svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: `url(#${uid}-lamp)` }, wall);
    keep(wall.animate([{ opacity: 0 }, { opacity: 0.95 }], { duration: 700, easing: 'ease-out', fill: 'both' }));

    // the chalkboard, written up as the lab appears
    const bx = vw * 0.06, bw = vw * 0.88, by = vh * 0.04, bh = gvClamp(vh * 0.2, 80, 210);
    const board = svgEl('g', { opacity: 0 }, scene);
    keep(board.animate([{ opacity: 0 }, { opacity: 1 }], { delay: 200, duration: 500, fill: 'both' }));
    const boardIn = svgEl('g', {}, board);
    svgEl('rect', { x: bx - 6, y: by - 6, width: bw + 12, height: bh + 12, rx: 4, fill: '#6b4a2c' }, boardIn);
    svgEl('rect', { x: bx, y: by, width: bw, height: bh, fill: '#1d3a2c' }, boardIn);
    svgEl('rect', { x: bx, y: by + bh * 0.55, width: bw, height: bh * 0.45, fill: '#ffffff', opacity: 0.035 }, boardIn);
    svgEl('rect', { x: bx - 2, y: by + bh + 2, width: bw + 4, height: 5, fill: '#8a6a48' }, boardIn);
    const fs = gvClamp(bh * 0.16, 11, 24), adv = fs * 0.6;
    const ar = Math.min(bh * 0.34, bw * 0.11), ax = bx + bw - ar * 1.35, ay = by + bh * 0.5;
    const right = ax - ar * 1.25;
    const formulas = ['E = mc²', 'F = ma', 'PV = nRT', 'H₂O', 'λ = h/p', 'a² + b² = c²', 'C₆H₁₂O₆', 'v = fλ', 'ΔG = ΔH − TΔS', 'NaCl', 'p⁺ n⁰ e⁻'];
    let k = 0;
    for (let row = 0; row < 3 && k < formulas.length; row++) {
      let x = bx + fs * (0.7 + (row % 2) * 1.4), n = 0, placed = 0;
      const y = by + bh * (0.3 + row * 0.27) + fs * 0.35;
      while (k < formulas.length) {
        const s = formulas[k];
        if (x + s.length * adv > right) { if (placed) break; k++; continue; }
        [...s].forEach((c, j) => {
          if (c === ' ') return;
          const t = svgEl('text', { x: (x + j * adv).toFixed(1), y: y.toFixed(1), 'font-family': "'Courier New', monospace", 'font-size': fs.toFixed(1), fill: '#eef2e4', opacity: 0 }, boardIn);
          t.textContent = c;
          keep(t.animate([{ opacity: 0 }, { opacity: 0.88 }], { delay: 420 + row * 260 + (n + j) * 55, duration: 90, fill: 'both' }));
        });
        n += s.length + 2; placed++;
        x += (s.length + 2.2) * adv;
        k++;
      }
    }
    // an atom sketched in chalk at the board's right end
    const sketch = svgEl('g', { fill: 'none', stroke: '#eef2e4', 'stroke-width': 1.6, opacity: 0.85 }, boardIn);
    ATOM_TILTS.forEach((tilt, i) => {
      const o = svgEl('path', { d: orbitPath(ax, ay, ar, ar * 0.34, tilt), pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, sketch);
      keep(o.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { delay: 900 + i * 210, duration: 520, easing: 'ease-in-out', fill: 'both' }));
    });
    const nuc = svgEl('circle', { cx: ax, cy: ay, r: Math.max(2.5, ar * 0.12), fill: '#eef2e4', stroke: 'none', opacity: 0 }, sketch);
    keep(nuc.animate([{ opacity: 0 }, { opacity: 1 }], { delay: 1600, duration: 150, fill: 'both' }));

    // the bench, sliding up from the foot of the window, and the shelves of glassware on the wall
    const cy = Math.round(vh * 0.86);
    const h = gvClamp(Math.min(vw * 0.15, vh * 0.17, (cy - by - bh) * 0.62), 40, 140);
    const gs = gvClamp(h * 0.42, 16, 56), shelfY = Math.round(by + bh + 12 + gs * 1.15);
    const shelves = svgEl('g', { opacity: 0 }, scene);
    keep(shelves.animate([{ opacity: 0 }, { opacity: 1 }], { delay: 350, duration: 500, fill: 'both' }));
    const glass = { fill: '#cfe8f5', 'fill-opacity': 0.08, stroke: '#a9c9dc', 'stroke-width': 1.5, 'stroke-opacity': 0.75 };
    const small = [];
    [[0.03, 0.3], [0.7, 0.97]].forEach(([a, b], side) => {
      const x0 = vw * a, x1 = vw * b;
      svgEl('rect', { x: x0, y: shelfY, width: x1 - x0, height: 4, fill: '#3d3428' }, shelves);
      const kinds = side ? ['round', 'tube', 'tube', 'beaker'] : ['beaker', 'tube', 'round', 'tube'];
      kinds.forEach((kind, i) => {
        const x = x0 + (x1 - x0) * (0.14 + i * 0.24), m = DY_TEAM[(i * 2 + side * 3) % 5], g = svgEl('g', {}, shelves);
        const f = v => v.toFixed(1);
        let d, liq, top;
        if (kind === 'beaker') {
          d = `M${f(x - gs * 0.34)} ${f(shelfY - gs * 0.9)} L${f(x - gs * 0.3)} ${f(shelfY)} H${f(x + gs * 0.3)} L${f(x + gs * 0.34)} ${f(shelfY - gs * 0.9)}`;
          liq = `M${f(x - gs * 0.31)} ${f(shelfY - gs * 0.4)} L${f(x - gs * 0.3)} ${f(shelfY)} H${f(x + gs * 0.3)} L${f(x + gs * 0.31)} ${f(shelfY - gs * 0.4)} Z`;
          top = shelfY - gs * 0.4;
        } else if (kind === 'tube') {
          const w = gs * 0.09;
          d = `M${f(x - w)} ${f(shelfY - gs * 1.05)} V${f(shelfY - w)} A${f(w)} ${f(w)} 0 0 0 ${f(x + w)} ${f(shelfY - w)} V${f(shelfY - gs * 1.05)}`;
          liq = `M${f(x - w)} ${f(shelfY - gs * 0.5)} V${f(shelfY - w)} A${f(w)} ${f(w)} 0 0 0 ${f(x + w)} ${f(shelfY - w)} V${f(shelfY - gs * 0.5)} Z`;
          top = shelfY - gs * 0.5;
        } else {
          const r = gs * 0.32, c = shelfY - r;
          d = `M${f(x - gs * 0.07)} ${f(shelfY - gs * 1.05)} V${f(c - r * 0.9)} A${f(r)} ${f(r)} 0 1 0 ${f(x + gs * 0.07)} ${f(c - r * 0.9)} V${f(shelfY - gs * 1.05)}`;
          liq = `M${f(x - r * 0.92)} ${f(c + r * 0.1)} A${f(r * 0.93)} ${f(r * 0.93)} 0 0 0 ${f(x + r * 0.92)} ${f(c + r * 0.1)} Z`;
          top = c;
        }
        svgEl('path', { d: liq, fill: m.colour, opacity: 0.75 }, g);
        svgEl('path', Object.assign({ d }, glass), g);
        small.push({ x, top, m });
      });
    });

    const bench = svgEl('g', {}, scene);
    keep(bench.animate([{ transform: `translateY(${(vh - cy + h * 1.4).toFixed(0)}px)` }, { transform: 'translateY(0px)' }], { duration: 900, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' }));
    svgEl('rect', { x: 0, y: cy, width: vw, height: vh - cy + 4, fill: '#191b20' }, bench);
    svgEl('rect', { x: 0, y: cy, width: vw, height: 7, fill: '#3a414d' }, bench);
    svgEl('line', { x1: 0, y1: cy + 0.5, x2: vw, y2: cy + 0.5, stroke: '#9fb0c4', 'stroke-width': 1.2, opacity: 0.7 }, bench);
    const flasks = DY_TEAM.map((m, i) => {
      const x = vw * (0.12 + i * 0.19), base = cy, path = dyFlask(x, base, h), w = h * 0.42, nw = h * 0.11;
      const pour = svgEl('g', {}, bench), pop = svgEl('g', {}, pour), shake = svgEl('g', {}, pop);
      keep(pop.animate([{ opacity: 0, transform: `translateY(${(h * 0.25).toFixed(1)}px)` }, { opacity: 1, transform: 'translateY(0px)' }],
        { delay: 600 + [0, 140, 60, 200, 100][i], duration: 380, easing: 'cubic-bezier(.3,1.5,.5,1)', fill: 'both' }));
      const clip = svgEl('clipPath', { id: `${uid}-f${i}`, clipPathUnits: 'userSpaceOnUse' }, defs);
      svgEl('path', { d: path + ' Z' }, clip);
      const inside = svgEl('g', { 'clip-path': `url(#${uid}-f${i})` }, shake);
      const liquid = svgEl('g', {}, inside);
      svgEl('rect', { x: x - w, y: base - h * 0.5, width: w * 2, height: h * 0.5 + 2, fill: m.colour, opacity: i === 1 ? 0.95 : 0.85 }, liquid);
      svgEl('rect', { x: x - w, y: base - h * 0.5, width: w * 2, height: Math.max(2, h * 0.035), fill: m.glow }, liquid);
      liquid.style.transform = `translateY(${(h * 0.53).toFixed(1)}px)`;
      svgEl('path', { d: path, fill: '#cfe8f5', 'fill-opacity': 0.1, stroke: '#cfe6f5', 'stroke-width': Math.max(1.5, h * 0.025), 'stroke-linejoin': 'round' }, shake);
      svgEl('rect', { x: x - nw * 1.35, y: base - h - h * 0.02, width: nw * 2.7, height: h * 0.05, rx: h * 0.02, fill: '#dbeaf2', opacity: 0.9 }, shake);
      svgEl('path', { d: `M${(x - w * 0.55).toFixed(1)} ${(base - h * 0.12).toFixed(1)} L${(x - nw * 0.6).toFixed(1)} ${(base - h * 0.5).toFixed(1)}`, stroke: '#ffffff', 'stroke-width': Math.max(1, h * 0.02), opacity: 0.45 }, shake);
      return { x, base, m, pour, shake, inside, liquid };
    });
    // bubbles rising through a flask's liquid
    const bubbles = (F, n, rise, speed, reps, spread) => {
      for (let b = 0; b < n; b++) {
        const r = gvClamp(h * (0.018 + Math.random() * 0.025), 1.2, 4.5);
        const c = svgEl('circle', { cx: F.x + (Math.random() - 0.5) * h * 0.55, cy: F.base - r - 2, r, fill: '#ffffff', opacity: 0 }, F.inside);
        keep(c.animate([{ opacity: 0, transform: 'translateY(0px)' }, { opacity: 0.85, offset: 0.15 }, { opacity: 0.7, offset: 0.8 },
          { opacity: 0, transform: `translateY(${(-rise).toFixed(1)}px)` }], { delay: Math.random() * spread, duration: speed * (0.7 + Math.random() * 0.6), iterations: reps, easing: 'ease-in', fill: 'both' }));
      }
    };
    return {
      fill() {
        flasks.forEach((F, i) => {
          const d = [0, 220, 90, 300, 160][i];
          keep(F.liquid.animate([{ transform: `translateY(${(h * 0.53).toFixed(1)}px)` }, { transform: 'translateY(0px)' }],
            { delay: d, duration: T.fill, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'forwards' }));
          bubbles(F, 5, h * 0.45, 700, 3, T.fill);
        });
      },
      boil() {
        flasks.forEach((F, i) => {
          keep(F.shake.animate(Array.from({ length: 15 }, (_, s) => {
            const a = Math.min(1, s / 6) * gvClamp(h * 0.025, 1, 3), j = (s + i) % 2 ? 1 : -1;
            return { transform: `translate(${(j * a).toFixed(2)}px, ${(-Math.abs(j * a) * 0.5).toFixed(2)}px)` };
          }).concat([{ transform: 'translate(0px, 0px)' }]), { duration: T.boil + 120 }));
          bubbles(F, 10, h * 0.48, 380, 3, 400);
          // foam over the neck, running down the outside
          const top = F.base - h;
          for (let s = 0; s < 6; s++) {
            const side = s % 2 ? 1 : -1, r = gvClamp(h * (0.05 + Math.random() * 0.04), 2.5, 9);
            const foam = svgEl('circle', { cx: F.x, cy: top, r, fill: s % 3 ? F.m.glow : '#ffffff', opacity: 0 }, F.shake);
            keep(foam.animate([{ opacity: 0, transform: 'translate(0px, 0px) scale(.3)' },
              { opacity: 1, transform: `translate(${(side * h * 0.12).toFixed(1)}px, ${(-h * 0.08).toFixed(1)}px) scale(1)`, offset: 0.3 },
              { opacity: 0.9, transform: `translate(${(side * h * 0.3).toFixed(1)}px, ${(h * 0.35).toFixed(1)}px) scale(.9)`, offset: 0.75 },
              { opacity: 0, transform: `translate(${(side * h * 0.42).toFixed(1)}px, ${(h * 0.85).toFixed(1)}px) scale(.6)` }],
              { delay: 150 + s * 90 + Math.random() * 80, duration: 900, easing: 'ease-in', fill: 'both' }));
          }
          for (let s = 0; s < 4; s++) {
            const steam = svgEl('circle', { cx: F.x, cy: top - h * 0.05, r: h * 0.09, fill: '#dfe6ee', opacity: 0 }, scene);
            steam.style.filter = 'blur(4px)';
            keep(steam.animate([{ opacity: 0, transform: 'translate(0px, 0px) scale(.5)' }, { opacity: 0.5, offset: 0.25 },
              { opacity: 0, transform: `translate(${((Math.random() - 0.5) * h * 0.5).toFixed(1)}px, ${(-h * (0.8 + Math.random() * 0.5)).toFixed(1)}px) scale(2.2)` }],
              { delay: 250 + s * 220 + Math.random() * 120, duration: 1000, easing: 'ease-out', fill: 'both' }));
          }
        });
        // the glassware on the shelves bubbles too, and the board rattles on its hooks
        small.forEach(s => {
          for (let b = 0; b < 3; b++) {
            const c = svgEl('circle', { cx: s.x + (Math.random() - 0.5) * gs * 0.2, cy: s.top, r: gvClamp(gs * 0.05, 1, 2.5), fill: s.m.glow, opacity: 0 }, shelves);
            keep(c.animate([{ opacity: 0, transform: 'translateY(0px)' }, { opacity: 0.9, offset: 0.2 }, { opacity: 0, transform: `translateY(${(-gs * 0.7).toFixed(1)}px)` }],
              { delay: b * 260 + Math.random() * 200, duration: 650, iterations: 2, easing: 'ease-out', fill: 'both' }));
          }
        });
        keep(boardIn.animate(Array.from({ length: 11 }, (_, s) => ({ transform: `rotate(${(s % 2 ? 0.35 : -0.35) * Math.min(1, s / 4)}deg)` }))
          .concat([{ transform: 'rotate(0deg)' }]), { duration: T.boil }));
        boardIn.style.transformBox = 'fill-box'; boardIn.style.transformOrigin = 'center top';
      },
      // the five flasks fly up into a fan round the key and tip their necks down at its core, pouring together;
      // the streams arrive after T.arrive ms
      pour() {
        const [kx, ky] = core;
        const er = box.width * 0.5, R = er + h * 0.55 + Math.max(14, box.width * 0.2);
        // the fan: five spots on an arc over the key, turned toward the side with room so they stay in the window
        const spot = (c, i) => (c - 76 + i * 38) * Math.PI / 180;
        const fits = c => [0, 1, 2, 3, 4].every(i => {
          const x = kx + R * Math.cos(spot(c, i)), y = ky + R * Math.sin(spot(c, i));
          return x > h * 0.5 && x < vw - h * 0.5 && y > h * 0.6;
        });
        const lean = kx < vw / 2 ? 1 : -1;
        let fanC = -90;
        for (let k = 0; k <= 14 && !fits(fanC); k++) fanC = -90 + lean * k * 4;
        flasks.forEach((F, i) => {
          const fa = spot(fanC, i);
          const tx = gvClamp(kx + R * Math.cos(fa), h * 0.5, vw - h * 0.5), ty = gvClamp(ky + R * Math.sin(fa), h * 0.6, vh - h * 0.6);
          const dx = kx - tx, dy = ky - ty, dl = Math.hypot(dx, dy) || 1;
          let ang = Math.atan2(dx / dl, -dy / dl) * 180 / Math.PI;   // the neck points at the core
          const ox = F.x, oy = F.base - h * 0.45, mx = tx - ox, my = ty - oy;
          const tf = (u, a) => `translate(${(mx * u).toFixed(1)}px, ${(my * u - Math.sin(u * Math.PI) * h * 0.4).toFixed(1)}px) translate(${ox.toFixed(1)}px, ${oy.toFixed(1)}px) rotate(${a.toFixed(1)}deg) translate(${(-ox).toFixed(1)}px, ${(-oy).toFixed(1)}px)`;
          keep(F.pour.animate([
            { transform: tf(0, 0), easing: 'cubic-bezier(.4,0,.3,1)' },
            { transform: tf(0.5, ang * 0.3), offset: 0.1 },
            { transform: tf(1, ang), offset: 0.2 },
            { transform: tf(1, ang), offset: 0.7, easing: 'cubic-bezier(.4,0,.3,1)' },
            { transform: tf(0.5, ang * 0.3), offset: 0.85 },
            { transform: tf(0, 0) }], { duration: 2000, fill: 'forwards' }));
          // the liquid runs out through the neck
          keep(F.liquid.animate([{ transform: 'translateY(0px)' }, { transform: `translateY(${(-h * 1.05).toFixed(1)}px)` }],
            { delay: 420, duration: 900, easing: 'ease-in', fill: 'forwards' }));
          const tip = { x: tx + dx / dl * h * 0.55, y: ty + dy / dl * h * 0.55 };
          const c = { x: (tip.x + kx) / 2, y: (tip.y + ky) / 2 + Math.abs(dx / dl) * Math.hypot(kx - tip.x, ky - tip.y) * 0.18 };
          const d = `M${tip.x.toFixed(1)} ${tip.y.toFixed(1)} Q${c.x.toFixed(1)} ${c.y.toFixed(1)} ${kx.toFixed(1)} ${ky.toFixed(1)}`;
          [[F.m.glow, h * 0.085, 0.95], ['#ffffff', h * 0.03, 0.8]].forEach(([stroke, width, op]) => {
            const s = svgEl('path', { d, fill: 'none', stroke, 'stroke-width': Math.max(1.5, width).toFixed(1), 'stroke-linecap': 'round', opacity: op,
              pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, page);
            keep(s.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0, offset: 0.33 }, { strokeDashoffset: 0, offset: 0.72 }, { strokeDashoffset: -1 }],
              { delay: 400, duration: 1300, easing: 'linear', fill: 'both' }));
          });
          // the splash where each stream meets the core
          const ring = svgEl('circle', { cx: kx, cy: ky, r: 8, fill: 'none', stroke: F.m.glow, 'stroke-width': 3, opacity: 0 }, page);
          ring.style.transformBox = 'fill-box'; ring.style.transformOrigin = 'center';
          keep(ring.animate([{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'scale(1)', offset: 0.1 }, { opacity: 0, transform: `scale(${(4 + i * 0.6).toFixed(1)})` }],
            { delay: T.arrive + i * 40, duration: 700, easing: 'ease-out', fill: 'both' }));
        });
      },
      sink() {
        keep(bench.animate([{ transform: 'translateY(0px)' }, { transform: `translateY(${(vh - cy + h * 1.6).toFixed(0)}px)` }], { duration: 800, easing: 'ease-in', fill: 'forwards' }));
        keep(scene.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, easing: 'ease-in-out', fill: 'forwards' }));
      },
    };
  }

  // One firework shell: it climbs from fromY to (x, y) and bursts, either as a peony of sparks drooping under gravity
  // or as an atom (three tilted rings of sparks with electrons, spinning out). Any svg units.
  function dyShell(parent, x, y, m, kind, R, t, keep, fromY, big, opt = {}) {
    const rise = opt.rise || 560, lean = (opt.still ? 0 : (Math.random() - 0.5) * R * 0.4) + (typeof opt.fromX === 'number' ? opt.fromX - x : 0);
    const shell = svgEl('g', { opacity: 0 }, parent);
    const back = Math.hypot(lean, fromY - y) || 1, tail = R * 0.28;   // the streak points back along the launch
    svgEl('line', { x1: x, y1: y, x2: x + lean / back * tail, y2: y + (fromY - y) / back * tail, stroke: m.glow, 'stroke-width': Math.max(1, R * 0.018), 'stroke-linecap': 'round', opacity: 0.7 }, shell);
    svgEl('circle', { cx: x, cy: y, r: Math.max(1.6, R * 0.025), fill: '#fff4d6' }, shell);
    keep(shell.animate([{ opacity: 0, transform: `translate(${lean.toFixed(1)}px, ${(fromY - y).toFixed(1)}px)` },
      { opacity: 1, offset: 0.1 }, { opacity: 1, transform: 'translate(0px, 0px)', offset: 0.94 }, { opacity: 0, transform: 'translate(0px, 0px)' }],
      { delay: t, duration: rise, easing: 'cubic-bezier(.25,.6,.45,1)', fill: 'both' }));
    const at = t + rise;
    const flash = svgEl('circle', { cx: x, cy: y, r: R * (big ? 0.34 : 0.22), fill: '#fffbea', opacity: 0 }, parent);
    flash.style.transformBox = 'fill-box'; flash.style.transformOrigin = 'center';
    keep(flash.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)', offset: 0.2 }, { opacity: 0, transform: 'scale(1.5)' }],
      { delay: at, duration: 300, easing: 'ease-out', fill: 'both' }));
    const sparks = (n, reach, size, white) => {
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2 + Math.random() * 0.2, d = reach * (0.85 + Math.random() * 0.25);
        const dx = Math.cos(a) * d, dy = Math.sin(a) * d;
        const sp = svgEl('circle', { cx: x, cy: y, r: size, fill: white && k % 4 === 0 ? '#ffffff' : m.glow, opacity: 0 }, parent);
        keep(sp.animate([{ opacity: 0, transform: 'translate(0px, 0px)' }, { opacity: 1, offset: 0.04 },
          { opacity: 1, transform: `translate(${(dx * 0.82).toFixed(1)}px, ${(dy * 0.82 + R * 0.05).toFixed(1)}px)`, offset: 0.45 },
          { opacity: 0, transform: `translate(${dx.toFixed(1)}px, ${(dy + R * 0.38).toFixed(1)}px)` }],
          { delay: at, duration: big ? 1600 : 1300, easing: 'cubic-bezier(.1,.6,.3,1)', fill: 'both' }));
      }
    };
    const s = Math.max(1.3, R * 0.022) * (big ? 1.25 : 1);
    if (kind === 'atom') {
      const atom = svgEl('g', { fill: 'none', opacity: 0 }, parent);
      ATOM_TILTS.forEach((tilt, i) => {
        svgEl('path', { d: orbitPath(x, y, R * 0.9, R * 0.3, tilt), stroke: m.glow, 'stroke-width': s * 1.2, 'stroke-dasharray': `${(s * 0.4).toFixed(1)} ${(s * 3.2).toFixed(1)}`, 'stroke-linecap': 'round' }, atom);
        const [ex, ey] = onOrbit(x, y, R * 0.9, R * 0.3, tilt, i * 2.1 + 0.7);
        svgEl('circle', { cx: ex, cy: ey, r: s * 2.6, fill: '#fff5d6', stroke: m.glow, 'stroke-width': s }, atom);
      });
      svgEl('circle', { cx: x, cy: y, r: s * 3, fill: '#fff5d6' }, atom);
      const tf = (k, a) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${a}deg) scale(${k}) translate(${(-x).toFixed(1)}px, ${(-y).toFixed(1)}px)`;
      const drop = (k, a, dy) => `translate(0px, ${dy.toFixed(1)}px) ` + tf(k, a);
      keep(atom.animate([{ opacity: 0, transform: drop(0.1, 0, 0) }, { opacity: 1, transform: drop(1, 25, 0), offset: 0.35 }, { opacity: 0.8, transform: drop(1.08, 45, R * 0.08), offset: 0.7 },
        { opacity: 0, transform: drop(1.15, 60, R * 0.25) }], { delay: at, duration: 1500, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'both' }));
      sparks(14, R * 0.55, s, true);
    } else {
      sparks(big ? 34 : 26, R, s, true);
      sparks(big ? 18 : 12, R * 0.55, s * 0.9, false);
    }
    if (big) {
      for (let k = 0; k < 10; k++) {
        const g = svgEl('circle', { cx: x + (Math.random() - 0.5) * R * 1.4, cy: y + (Math.random() - 0.3) * R, r: s * 0.8, fill: '#fffbea', opacity: 0 }, parent);
        keep(g.animate([{ opacity: 0, transform: 'translateY(0px)' }, { opacity: 1, offset: 0.2 }, { opacity: 0.2, offset: 0.4 }, { opacity: 1, offset: 0.6 },
          { opacity: 0, transform: `translateY(${(R * (0.6 + Math.random() * 0.5)).toFixed(1)}px)` }], { delay: at + 500 + Math.random() * 300, duration: 1200, fill: 'both' }));
      }
    }
    return at;
  }

  // Lab in the bay (Axel, 2026-12-12): the click's lab shows up on the bay walls as the part comes down, a
  // chalkboard on the upper back wall and two shelves of flasks at the sides; the detonation lights the board's
  // formulas, spins its chalk atom and shakes the flasks off the shelves to smash on the floor.
  function dyBayLab(bay, robot, vb, floorY, keep, det) {
    const lab = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    bay.insertBefore(lab, robot);
    const W = vb.width, H = vb.height, X = f => vb.x + W * f;
    const life = det + 2600;
    keep(lab.animate([{ opacity: 0 }, { opacity: 1, offset: 450 / life }, { opacity: 1, offset: (life - 600) / life }, { opacity: 0 }], { duration: life, fill: 'both' }));
    // the board
    const bx = X(0.07), bw = W * 0.86, by = vb.y + H * 0.075, bh = H * 0.15;
    svgEl('rect', { x: bx - 5, y: by - 5, width: bw + 10, height: bh + 10, rx: 3, fill: '#6b4a2c' }, lab);
    svgEl('rect', { x: bx, y: by, width: bw, height: bh, fill: '#1d3a2c' }, lab);
    svgEl('rect', { x: bx - 2, y: by + bh + 2, width: bw + 4, height: 4, fill: '#8a6a48' }, lab);
    const fs = gvClamp(bh * 0.2, 9, 20);
    const lines = [[0.04, 0.34, 'E = mc²'], [0.04, 0.7, 'p⁺ n⁰ e⁻'], [0.3, 0.52, 'ΔE = Δm·c²'], [0.62, 0.34, 'λ = h/p'], [0.62, 0.72, 'F = ma']];
    const chalk = svgEl('g', { 'font-family': "'Courier New', monospace", 'font-size': fs.toFixed(1) }, lab);
    const hot = svgEl('g', { 'font-family': "'Courier New', monospace", 'font-size': fs.toFixed(1), opacity: 0 }, lab);
    hot.style.filter = 'drop-shadow(0 0 4px #ff9b42)';
    lines.forEach(([fx, fy, s]) => {
      const at = { x: (bx + bw * fx).toFixed(1), y: (by + bh * fy + fs * 0.35).toFixed(1) };
      svgEl('text', Object.assign({ fill: '#eef2e4', opacity: 0.85 }, at), chalk).textContent = s;
      svgEl('text', Object.assign({ fill: '#ffd08a' }, at), hot).textContent = s;
    });
    keep(hot.animate([{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 0.85, offset: 0.6 }, { opacity: 0 }], { delay: det + 60, duration: 2200, fill: 'both' }));
    // the chalk atom at the board's right end, spinning up when the blast lights it
    const ar = bh * 0.34, ax = bx + bw - ar * 1.4, ay = by + bh * 0.5;
    const atom = svgEl('g', { fill: 'none', stroke: '#eef2e4', 'stroke-width': 1.4, opacity: 0.85 }, lab);
    ATOM_TILTS.forEach(tilt => svgEl('path', { d: orbitPath(ax, ay, ar, ar * 0.34, tilt) }, atom));
    svgEl('circle', { cx: ax, cy: ay, r: Math.max(2, ar * 0.13), fill: '#eef2e4', stroke: 'none' }, atom);
    atom.style.transformBox = 'view-box'; atom.style.transformOrigin = `${ax.toFixed(1)}px ${ay.toFixed(1)}px`;
    keep(atom.animate([{ transform: 'rotate(0deg)', stroke: '#eef2e4' }, { transform: 'rotate(240deg)', stroke: '#ffd08a', offset: 0.3 }, { transform: 'rotate(900deg)', stroke: '#eef2e4' }],
      { delay: det + 60, duration: 2200, easing: 'cubic-bezier(.2,.8,.4,1)', fill: 'forwards' }));
    // the shelves, one each side, with the five flasks; the blast throws them off and they smash on the floor
    const shelfY = vb.y + H * 0.5, sw = W * 0.2;
    [[X(0.03), 3], [X(0.97) - sw, 2]].forEach(([sx, n], side) => {
      svgEl('rect', { x: sx, y: shelfY, width: sw, height: 5, fill: '#8a6a48' }, lab);
      svgEl('rect', { x: sx + 4, y: shelfY + 5, width: 4, height: 10, fill: '#6b4a2c' }, lab);
      svgEl('rect', { x: sx + sw - 8, y: shelfY + 5, width: 4, height: 10, fill: '#6b4a2c' }, lab);
      for (let k = 0; k < n; k++) {
        const m = DY_TEAM[side ? 3 + k : k], fh = gvClamp(H * 0.05, 14, 34), fw = fh * 0.62;
        const fx = sx + sw * (n === 3 ? 0.2 + k * 0.3 : 0.3 + k * 0.4), base = shelfY;
        const flask = svgEl('g', {}, lab);
        svgEl('path', { d: `M${(fx - fw * 0.16).toFixed(1)} ${(base - fh).toFixed(1)} V${(base - fh * 0.62).toFixed(1)} L${(fx - fw / 2).toFixed(1)} ${base.toFixed(1)} H${(fx + fw / 2).toFixed(1)} L${(fx + fw * 0.16).toFixed(1)} ${(base - fh * 0.62).toFixed(1)} V${(base - fh).toFixed(1)} Z`, fill: '#d8eef2', 'fill-opacity': 0.25, stroke: '#d8eef2', 'stroke-width': 1.2 }, flask);
        svgEl('path', { d: `M${(fx - fw * 0.33).toFixed(1)} ${(base - fh * 0.3).toFixed(1)} L${(fx - fw / 2 + 1).toFixed(1)} ${(base - 1).toFixed(1)} H${(fx + fw / 2 - 1).toFixed(1)} L${(fx + fw * 0.33).toFixed(1)} ${(base - fh * 0.3).toFixed(1)} Z`, fill: m.colour }, flask);
        flask.style.transformBox = 'view-box'; flask.style.transformOrigin = `${fx.toFixed(1)}px ${base.toFixed(1)}px`;
        // a rattle through the critical mass, then off the shelf, tumbling, onto the floor
        const away = (side ? 1 : -1) * (8 + Math.random() * 14), spin = (side ? 1 : -1) * (160 + Math.random() * 200), drop = floorY - base, fall = 520 + k * 60;
        const rattle = Array.from({ length: 7 }, (_, j) => ({ transform: `translate(0px, 0px) rotate(${j % 2 ? 4 : -4}deg)`, offset: 0.1 + j * 0.05 }));
        const total = det + 40 + fall;
        keep(flask.animate([{ transform: 'translate(0px, 0px) rotate(0deg)', opacity: 1 }, ...rattle.map(f => Object.assign({}, f, { offset: f.offset * det / total })),
          { transform: 'translate(0px, 0px) rotate(0deg)', offset: (det + 40) / total },
          { transform: `translate(${away.toFixed(1)}px, ${(-fh * 0.6).toFixed(1)}px) rotate(${(spin * 0.25).toFixed(0)}deg)`, offset: (det + 40 + fall * 0.25) / total, easing: 'cubic-bezier(.5,0,.9,.5)' },
          { transform: `translate(${(away * 2).toFixed(1)}px, ${drop.toFixed(1)}px) rotate(${spin.toFixed(0)}deg)`, opacity: 1, offset: 0.995 },
          { transform: `translate(${(away * 2).toFixed(1)}px, ${drop.toFixed(1)}px) rotate(${spin.toFixed(0)}deg)`, opacity: 0 }], { duration: total, fill: 'both' }));
        // the smash: a splash in the member's colour and glass flying
        const hx = fx + away * 2, hit = total;
        const splash = svgEl('ellipse', { cx: hx, cy: floorY - 2, rx: fw * 1.4, ry: fw * 0.3, fill: m.colour, opacity: 0 }, lab);
        splash.style.transformBox = 'fill-box'; splash.style.transformOrigin = 'center';
        keep(splash.animate([{ opacity: 0, transform: 'scale(.2,.4)' }, { opacity: 0.85, transform: 'scale(1,1)', offset: 0.15 }, { opacity: 0, transform: 'scale(1.6,1.2)' }], { delay: hit, duration: 900, easing: 'ease-out', fill: 'both' }));
        for (let g = 0; g < 7; g++) {
          const a = -Math.PI * (0.1 + Math.random() * 0.8), d = fh * (0.8 + Math.random() * 1.2);
          const shard = svgEl('path', { d: `M${hx.toFixed(1)} ${(floorY - 3).toFixed(1)} l3 -1 l-1 3 Z`, fill: '#e8f6fa', opacity: 0 }, lab);
          keep(shard.animate([{ opacity: 0, transform: 'translate(0px, 0px)' }, { opacity: 1, offset: 0.05 },
            { opacity: 0, transform: `translate(${(Math.cos(a) * d).toFixed(1)}px, ${(Math.sin(a) * d * 0.6 + fh * 0.4).toFixed(1)}px)` }], { delay: hit, duration: 600, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' }));
        }
      }
    });
    return { remove() { lab.remove(); } };
  }

  // Robot as the nucleus (Axel, 2026-12-12): with the detonation three huge orbit rings snap round the whole robot
  // and five electrons in the member colours race round it, faster and faster, until they fly off (L).
  function dyNucleus(bay, robot, vb, keep, start, L) {
    let rb = null;
    try { rb = robot.getBBox ? robot.getBBox() : null; } catch (e) { rb = null; }
    if (!rb || !(rb.width > 40) || !(rb.height > 40)) rb = { x: vb.x + vb.width * 0.25, y: vb.y + 50, width: vb.width * 0.5, height: vb.height - 120 };
    const cx = rb.x + rb.width / 2, cy = rb.y + rb.height * 0.52;
    const rx = gvClamp(Math.max(rb.width * 0.62, rb.height * 0.5), 60, vb.width * 0.47), ry = rx * 0.3;
    const back = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none', fill: 'none' });
    bay.insertBefore(back, robot);
    const front = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none', fill: 'none' });
    bay.appendChild(front);
    const half = (tilt, from) => {
      let d = '';
      for (let k = 0; k <= 16; k++) { const [x, y] = onOrbit(cx, cy, rx, ry, tilt, from + k / 16 * Math.PI); d += (k ? ' L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
      return d;
    };
    const ringOpen = L + 260 - start;
    ATOM_TILTS.forEach((tilt, i) => [[back, Math.PI, 0.55], [front, 0, 0.9]].forEach(([g, from, op]) => {
      const ring = svgEl('g', {}, g);
      svgEl('path', { d: half(tilt, from), stroke: '#ff8b30', 'stroke-width': 7, opacity: op * 0.4 }, ring);
      svgEl('path', { d: half(tilt, from), stroke: '#ffe2b0', 'stroke-width': 2, opacity: op }, ring);
      ring.style.transformBox = 'view-box'; ring.style.transformOrigin = `${cx.toFixed(1)}px ${cy.toFixed(1)}px`;
      keep(ring.animate([{ opacity: 0, transform: 'scale(2.4)' }, { opacity: 1, transform: 'scale(.94)', offset: 420 / ringOpen, easing: 'ease-out' },
        { opacity: 1, transform: 'scale(1)', offset: 560 / ringOpen }, { opacity: 1, transform: 'scale(1)', offset: 0.85 }, { opacity: 0, transform: 'scale(1.08)' }],
        { delay: start + i * 30, duration: ringOpen, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'both' }));
    }));
    // the electrons: phase, ring, and an angle that winds up faster and faster
    const e0 = start + 300;
    const angle = (i, t) => { const s = Math.max(0, t - e0) / 1000; return i * 1.3 + Math.PI * 2 * s * (0.7 + 1.6 * s); };
    const posAt = (i, t) => onOrbit(cx, cy, rx, ry, ATOM_TILTS[i % 3], angle(i, t));
    const dots = DY_TEAM.map(m => {
      const e = svgEl('circle', { r: 6, fill: '#fff5d6', stroke: m.glow, 'stroke-width': 3, opacity: 0 }, front);
      e.style.filter = `drop-shadow(0 0 5px ${m.glow})`;
      return e;
    });
    const t00 = performance.now();
    (function frame(now) {
      const t = (now - t00) / DYL_SLOW;   // the landing's own clock (see DYL_SLOW)
      if (t > L + 40) { dots.forEach(d => d.remove()); return; }
      DY_TEAM.forEach((m, i) => {
        const [x, y] = posAt(i, t);
        dots[i].setAttribute('cx', x.toFixed(1)); dots[i].setAttribute('cy', y.toFixed(1));
        dots[i].setAttribute('opacity', t < e0 ? '0' : t > L ? '0' : '1');
      });
      requestAnimationFrame(frame);
    })(t00);
    return { posAt, centre: { x: cx, y: cy }, top: rb.y, remove() { back.remove(); front.remove(); } };
  }

  // Fireworks finale over the bay. Fission chain (Axel, 2026-12-12): a nucleus leaves the fireball (from) and
  // splits, each half splits again, and the third split is the shells that burst over the bay; one more goes up
  // straight. Atom-shaped volley: the five electrons fly off the robot's orbits and burst together as one giant
  // atom over it. "Fireworks out of the blast" and "Quicker show" still hold: it all starts in the fireball.
  function dyBayFireworks(bay, robot, vb, from, keep, t0, nucleus, volleyAt) {
    const uid = gvId('dyb');
    const sky = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    bay.insertBefore(sky, robot);
    const over = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    bay.appendChild(over);
    const defs = svgEl('defs', {}, sky);
    const grad = svgEl('linearGradient', { id: uid + '-night', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    [[0, '#02030a'], [1, '#121a3c']].forEach(([o, c]) => svgEl('stop', { offset: o, 'stop-color': c }, grad));
    const R = vb.width * 0.17;
    const shells = [[0.2, 0.18, 0, 'peony'], [0.76, 0.12, 2, 'atom'], [0.5, 0.06, 3, 'peony'], [0.12, 0.3, 4, 'peony'],
      [0.88, 0.24, 1, 'peony'], [0.36, 0.1, 2, 'atom'], [0.64, 0.2, 0, 'peony'], [0.92, 0.34, 4, 'atom']];
    // the fission tree: leaves sorted round the fireball, paired, and paired again
    const leaves = shells.map(([fx, fy], i) => ({ i, x: vb.x + vb.width * fx, y: vb.y + vb.height * fy }));
    leaves.forEach(l => { l.a = Math.atan2(l.y - from.y, l.x - from.x); });
    leaves.sort((a, b) => a.a - b.a);
    const mean = ps => ({ x: ps.reduce((s, p) => s + p.x, 0) / ps.length, y: ps.reduce((s, p) => s + p.y, 0) / ps.length });
    const mix = (p, q, u) => ({ x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u });
    const SPLIT = [250, 230], RISE = 340;
    const frag = (p, q, t, dur) => {
      const f = svgEl('g', { opacity: 0 }, over);
      svgEl('line', { x1: q.x, y1: q.y, x2: q.x + (p.x - q.x) * 0.18, y2: q.y + (p.y - q.y) * 0.18, stroke: '#ffb35c', 'stroke-width': 2, 'stroke-linecap': 'round' }, f);
      svgEl('circle', { cx: q.x, cy: q.y, r: 4.5, fill: '#fff4d0', stroke: '#ff8b30', 'stroke-width': 2 }, f);
      keep(f.animate([{ opacity: 0, transform: `translate(${(p.x - q.x).toFixed(1)}px, ${(p.y - q.y).toFixed(1)}px)` }, { opacity: 1, offset: 0.1 },
        { opacity: 1, transform: 'translate(0px, 0px)', offset: 0.97 }, { opacity: 0, transform: 'translate(0px, 0px)' }], { delay: t, duration: dur, easing: 'cubic-bezier(.3,.6,.5,1)', fill: 'both' }));
    };
    const split = (p, t) => {
      const s = svgEl('g', { fill: 'none', opacity: 0 }, over);
      ATOM_TILTS.forEach(tilt => svgEl('path', { d: orbitPath(p.x, p.y, 15, 5, tilt), stroke: '#ffd08a', 'stroke-width': 1.8 }, s));
      svgEl('circle', { cx: p.x, cy: p.y, r: 5, fill: '#ffffff', stroke: 'none' }, s);
      s.style.transformBox = 'view-box'; s.style.transformOrigin = `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`;
      keep(s.animate([{ opacity: 0, transform: 'scale(.3) rotate(0deg)' }, { opacity: 1, transform: 'scale(1.1) rotate(30deg)', offset: 0.25 }, { opacity: 0, transform: 'scale(1.8) rotate(70deg)' }],
        { delay: t, duration: 420, easing: 'ease-out', fill: 'both' }));
    };
    const root = { x: from.x, y: from.y };
    let last = t0;
    [0, 4].forEach(h => {
      const four = leaves.slice(h, h + 4), n1 = mix(root, mean(four), 0.32);
      frag(root, n1, t0, SPLIT[0]); split(n1, t0 + SPLIT[0]);
      [0, 2].forEach(q => {
        const two = four.slice(q, q + 2), n2 = mix(n1, mean(two), 0.45), t2 = t0 + SPLIT[0];
        frag(n1, n2, t2, SPLIT[1]); split(n2, t2 + SPLIT[1]);
        two.forEach(l => {
          const [, , ci, kind] = shells[l.i];
          last = Math.max(last, dyShell(over, l.x, l.y, DY_TEAM[ci], kind, R * (0.85 + (l.i % 3) * 0.12), t2 + SPLIT[1], keep, n2.y, false, { rise: RISE, fromX: n2.x, still: true }));
        });
      });
    });
    // one more straight up out of the fireball
    dyShell(over, vb.x + vb.width * 0.06, vb.y + vb.height * 0.14, DY_TEAM[3], 'peony', R * 0.9, t0 + 500, keep, from.y, false, { rise: 380, fromX: from.x });
    // the atom-shaped volley: each electron flies from where it is on the robot's orbit to its place on a giant atom
    const GR = Math.min(vb.width * 0.4, 190), GA = { x: nucleus.centre.x, y: Math.max(vb.y + GR * 0.45, Math.min(nucleus.top + 10, vb.y + vb.height * 0.22)) };
    const FLY = 440, burst = volleyAt + FLY;
    DY_TEAM.forEach((m, i) => {
      const [px, py] = nucleus.posAt(i, volleyAt);
      const [tx, ty] = onOrbit(GA.x, GA.y, GR, GR * 0.32, ATOM_TILTS[i % 3], 0.6 + i * 1.25);
      dyShell(over, tx, ty, m, 'peony', R * 0.85, volleyAt, keep, py, true, { rise: FLY, fromX: px, still: true });
    });
    const giant = svgEl('g', { fill: 'none', opacity: 0 }, over);
    ATOM_TILTS.forEach(tilt => {
      svgEl('path', { d: orbitPath(GA.x, GA.y, GR, GR * 0.32, tilt), stroke: '#ffb35c', 'stroke-width': 7, opacity: 0.35 }, giant);
      svgEl('path', { d: orbitPath(GA.x, GA.y, GR, GR * 0.32, tilt), stroke: '#fff4d6', 'stroke-width': 2.4, 'stroke-dasharray': '1.5 7', 'stroke-linecap': 'round' }, giant);
    });
    const core = svgEl('circle', { cx: GA.x, cy: GA.y, r: GR * 0.1, fill: '#fff8e8', stroke: '#ff8b30', 'stroke-width': 4 }, giant);
    core.style.filter = 'drop-shadow(0 0 10px #ff9b42)';
    giant.style.transformBox = 'view-box'; giant.style.transformOrigin = `${GA.x.toFixed(1)}px ${GA.y.toFixed(1)}px`;
    keep(giant.animate([{ opacity: 0, transform: 'scale(.15) rotate(0deg)' }, { opacity: 1, transform: 'scale(1.05) rotate(20deg)', offset: 0.18 },
      { opacity: 0.9, transform: 'scale(1.1) rotate(45deg)', offset: 0.65 }, { opacity: 0, transform: 'translate(0px, 16px) scale(1.18) rotate(60deg)' }],
      { delay: burst - 40, duration: 2100, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'both' }));
    const fin = Math.max(last, burst);
    const span = fin + 1900 - t0, at = ms => (ms - t0) / span;
    const night = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: `url(#${uid}-night)`, opacity: 0 }, sky);
    keep(night.animate([{ opacity: 0 }, { opacity: 0.93, offset: at(t0 + 900) }, { opacity: 0.93, offset: at(fin + 1000) }, { opacity: 0 }], { delay: t0, duration: span, fill: 'both' }));
    for (let i = 0; i < 26; i++) {
      const star = svgEl('circle', { cx: vb.x + Math.random() * vb.width, cy: vb.y + Math.random() * vb.height * 0.6, r: 0.8 + Math.random() * 1.1, fill: '#f4f1ff', opacity: 0 }, sky);
      keep(star.animate([{ opacity: 0 }, { opacity: 0.9, offset: 0.2 }, { opacity: 0.3, offset: 0.45 }, { opacity: 0.9, offset: 0.7 }, { opacity: 0 }],
        { delay: t0 + 300 + Math.random() * 500, duration: span - 900, fill: 'both' }));
    }
    // the robot dims a little so the bursts light it
    const dim = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: '#02030a', opacity: 0 }, over);
    over.insertBefore(dim, over.firstChild);
    keep(dim.animate([{ opacity: 0 }, { opacity: 0.3, offset: at(t0 + 900) }, { opacity: 0.3, offset: at(fin + 1000) }, { opacity: 0 }], { delay: t0, duration: span, fill: 'both' }));
    const white = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: '#fff8e8', opacity: 0 }, over);
    keep(white.animate([{ opacity: 0 }, { opacity: 0.35, offset: 0.12 }, { opacity: 0 }], { delay: burst, duration: 600, easing: 'ease-out', fill: 'both' }));
    return { remove() { sky.remove(); over.remove(); } };
  }

  // Dynaman's run (Axel's picks, 2026-12-12: "Rides the roll-call blasts", "Pinball between electrons" and "Drill
  // run"), worked out in stage pixels from the lifted workpiece (start) to the slot. Five explosions in the member
  // colours go off along the bay, the first under the bench, each kicking the foot frame on in a tumbling arc that
  // hangs at the top. On the last kick the orbits round the part blow up into one giant atom across the bay, and the
  // part ricochets between its electrons and off the nucleus like a pinball. It shoots out of the atom high on the
  // far side, hangs, turns nose down and drills into the floor, tunnels back under the robot, bursts up out of the
  // floor under its foot, spins, hangs and drops into the slot. Laid out with the bench on the left; F flips a point
  // to the real side. Each point carries w (pace) and r (the part's spin), as for Goggle-V's relay.
  function dyRunGeo(start, slot, stageW, stageH, ph = 14, pw = 34, frame = {}) {
    const dir = slot.x >= start.x ? 1 : -1;
    const SW = stageW || Math.max(start.x, slot.x) + 200, SH = stageH || slot.y + 160;
    const F = q => ({ x: dir > 0 ? q.x : SW - q.x, y: q.y });
    const S = F(start), L = F(slot);
    ph = gvClamp(ph, 5, SH * 0.12); pw = gvClamp(pw, ph, SW * 0.25);
    const ground = gvClamp(frame.ground || slot.y + ph, slot.y, SH - 2);
    const top = Math.min(ground - 90, Math.max(6, (frame.top || 0) + 8) + ph * 1.2);
    const H = ground - top;
    const near = S.x, far = Math.max(near + 180, SW - Math.max(22, pw * 0.9));
    const X = u => near + (far - near) * u;
    const lerp = (a, b, u) => a + (b - a) * u;
    const pts = [], mark = { kick: [], hits: [] };
    let spin = 0, at = S;
    const push = (q, w, r) => { if (typeof r === 'number') spin = r; at = q; const o = F(q); pts.push({ x: o.x, y: o.y, w, r: spin * dir }); };
    const hold = (q, units) => push(q, units / 0.5, spin);
    const line = (q, n, w, r1) => { const a = at, r0 = spin; for (let k = 1; k <= n; k++) push({ x: lerp(a.x, q.x, k / n), y: lerp(a.y, q.y, k / n) }, w, lerp(r0, r1, k / n)); };
    // 1. the roll-call blasts: each one kicks the part up in an arc that hangs at the top and falls onto the next.
    // The charges are spread round the screen (Axel, 2026-12-12: "have him bouncing around, like spread them around
    // the screen"): out over the middle, back across to the bench side, over to the far side, and down on the floor
    // for the last one, which fires it up into the atom. sit = how far the part rests above its charge's foot.
    const sit = ph * 1.6 + 6, low = ground - sit, at$ = f => top + H * f;
    const K = [S, { x: X(0.55), y: Math.min(low, at$(0.16)) }, { x: X(0.08), y: Math.min(low, at$(0.5)) },
      { x: X(0.86), y: Math.min(low, at$(0.22)) }, { x: X(0.3), y: low }];
    const ups = [0.3, 0.28, 0.32, 0.2], tumble = [520, -560, 600, -420];
    for (let i = 0; i < 4; i++) {
      const P = K[i], Q = K[i + 1], apex = Math.max(top, Math.min(P.y, Q.y) - H * ups[i]);
      const C = { x: (P.x + Q.x) / 2, y: 2 * apex - (P.y + Q.y) / 2 }, r0 = spin, n = 11;
      for (let k = 1; k <= n; k++) {
        const u = k / n, v = 1 - u;
        // fast off the blast, a hang over the top, falling faster onto the next charge
        push({ x: v * v * P.x + 2 * v * u * C.x + u * u * Q.x, y: v * v * P.y + 2 * v * u * C.y + u * u * Q.y },
          0.22 + 1.1 * Math.exp(-Math.pow((u - 0.5) / 0.17, 2)), r0 + tumble[i] * u);
      }
      mark.kick.push(pts.length - 1);
    }
    // 2. the giant atom: three tilted rings with two electrons on each, and the nucleus in the middle
    const Rx = Math.max(40, Math.min((far - near) * 0.4, H * 0.46, (H * 0.6 - ph * 2) / 0.89));
    const Ry = Rx * 0.34;
    const C = { x: gvClamp(X(0.58), near + Rx * 0.9, far - Rx * 0.8), y: top + Math.max(H * 0.38, Rx * 0.89) };
    const br = gvClamp(Rx * 0.075, 6, 16), nr = gvClamp(Rx * 0.11, 8, 22);
    const bumpers = [];
    ATOM_TILTS.forEach((tilt, i) => [0, Math.PI].forEach(o => {
      const [x, y] = onOrbit(C.x, C.y, Rx, Ry, tilt, 0.55 + i * 0.95 + o);
      bumpers.push({ x, y });
    }));
    // the order of hits (Axel, 2026-12-12: "Fewer pinball hits", four): the nearest electron, then the farthest one
    // left, off the nucleus, and out off the farthest one again
    const order = [];
    const left = bumpers.map((b, j) => j);
    let from = K[4];
    while (left.length && order.length < 4) {
      let pick = 0;
      for (let j = 1; j < left.length; j++) {
        const d = q => Math.hypot(bumpers[q].x - from.x, bumpers[q].y - from.y);
        if (order.length ? d(left[j]) > d(left[pick]) : d(left[j]) < d(left[pick])) pick = j;
      }
      order.push(left[pick]); from = bumpers[left[pick]]; left.splice(pick, 1);
      if (order.length === 2) order.push(-1);
    }
    const hits = [];
    order.forEach((j, h) => {
      const b = j < 0 ? C : bumpers[j], rr = (j < 0 ? nr : br) + ph * 0.8;
      const dx = b.x - at.x, dy = b.y - at.y, len = Math.hypot(dx, dy) || 1;
      const q = { x: b.x - dx / len * rr, y: b.y - dy / len * rr };
      // the first is the rocket up off the last blast; the rest are straight, fast ricochets
      line(q, h ? 3 : 5, h ? 0.3 : 0.26, spin + (h % 2 ? -1 : 1) * 260);
      hold(q, 22);
      mark.hits.push(pts.length - 1);
      hits.push({ b: j, x: b.x, y: b.y, r: j < 0 ? nr : br });
    });
    // 3. out of the atom, high on the far side; a hang while it turns nose down, then the dive into the floor
    let Dx = Math.min(far, Math.max(X(0.92), L.x + pw * 1.8 + 24));
    if (Dx - L.x < pw * 1.2 + 20) Dx = Math.max(near + pw, L.x - (pw * 1.8 + 24));
    const E = { x: Dx, y: top + H * 0.1 };
    const ex = at, s0 = spin;
    mark.out = pts.length;
    for (let k = 1; k <= 7; k++) {
      const u = k / 7;
      push({ x: lerp(ex.x, E.x, u), y: lerp(ex.y, E.y, u) - Math.sin(u * Math.PI) * H * 0.12 }, 0.4 + 0.5 * u, s0 + 240 * u);
    }
    const nose = 90 + 180 * Math.ceil((spin + 40 - 90) / 180);
    push({ x: E.x, y: E.y - ph * 1.2 }, 2.4, nose);
    mark.turn = pts.length - 1;
    hold(at, 70);
    const D = { x: Dx, y: ground };
    const a0 = at;
    for (let k = 1; k <= 6; k++) push({ x: D.x, y: lerp(a0.y, D.y, (k / 6) * (k / 6)) }, 0.75 - 0.08 * k, nose);
    mark.dive = pts.length - 1;
    // 4. the tunnel back under the robot, out of sight, and the burst up out of the floor under its foot
    const deep = ground + ph * 1.6;
    line({ x: D.x, y: deep }, 1, 0.6, nose);
    line({ x: L.x, y: deep }, 7, 0.7, nose);
    line({ x: L.x, y: ground }, 1, 0.5, nose);
    mark.emerge = pts.length - 1;
    const Up = { x: L.x, y: Math.max(top, ground - Math.max(ph * 7, H * 0.42)) };
    line(Up, 7, 0.28, nose + 720);
    mark.up = pts.length - 1;
    const upright = 360 * Math.ceil((spin + 60) / 360);
    push({ x: Up.x, y: Up.y - ph * 0.8 }, 1.8, upright);
    hold(at, 60);
    // when the part reaches each point, as a share of the flight (the same sums the flight makes)
    const full = [start, ...pts, slot], cost = [0];
    for (let i = 1; i < full.length; i++) {
      const w = typeof full[i].w === 'number' && full[i].w > 0 ? full[i].w : 1;
      cost.push(cost[i - 1] + (Math.hypot(full[i].x - full[i - 1].x, full[i].y - full[i - 1].y) + 0.5) * w);
    }
    const tm = cost.map(c => c / (cost[cost.length - 1] || 1));
    const tilts = ATOM_TILTS.map(t => dir > 0 ? t : -t);
    return {
      pts, mark, tm, dir, ph, pw, ground, top, H, start, slot,
      blasts: K.map((k, i) => i ? Object.assign(F({ x: k.x, y: k.y + sit }), { air: k.y + sit < ground - 4 }) : F({ x: S.x, y: S.y + ph * 1.1 })),
      atom: { c: F(C), rx: Rx, ry: Ry, tilts, bumpers: bumpers.map(F), br, nr, hits: hits.map(h => Object.assign({}, h, F(h))) },
      dive: F(D), emerge: F({ x: L.x, y: ground }), up: F(Up),
    };
  }

  let dyRelay = null;   // the run's geometry and layers, handed from the cue to the route and the trail
  // The cue: the five charges are set along the bay floor, the giant atom is laid out folded away, and the first
  // charge glows under the bench.
  async function dyLaunchCue({ robot, bbox, stage, start, slot }) {
    dyRelay = null;
    if (typeof document === 'undefined' || !stage || !start || !slot) return;
    const sr = stage.getBoundingClientRect();
    let sc = 1, top = 0;
    try { const m = robot.getScreenCTM(); sc = Math.hypot(m.a, m.b) || 1; } catch (e) { /* keep 1 */ }
    try {
      const bay = robot.ownerSVGElement || robot, bm = bay.getScreenCTM(), vb = bay.viewBox && bay.viewBox.baseVal;
      if (bm) top = bm.f + bm.d * (vb && vb.height ? vb.y : 0) - sr.top;
    } catch (e) { /* keep 0 */ }
    const ph = bbox ? bbox.height * sc / 2 : 14, pw = bbox ? bbox.width * sc / 2 : 34;
    const geo = dyRunGeo(start, slot, sr.width, sr.height, ph, pw, { top: Math.max(0, top), ground: slot.y + ph });
    const mk = z => {
      const l = svgEl('svg', { 'aria-hidden': 'true' });
      l.style.cssText = `position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:${z}`;
      stage.appendChild(l);
      return l;
    };
    const back = mk(4), front = mk(6), uid = gvId('dyr');
    const defs = svgEl('defs', {}, back);
    dyRelay = { geo, back, front };
    // colour flares, one per blast: the stage washes in that member's colour as it goes off
    const fl = svgEl('g', {}, front);
    fl.style.mixBlendMode = 'screen';
    const FR = Math.max(sr.width, sr.height) * 0.8;
    dyRelay.flares = geo.blasts.map((b, i) => {
      const m = DY_TEAM[i], id = `${uid}-fl${i}`;
      const gr = svgEl('radialGradient', { id, gradientUnits: 'userSpaceOnUse', cx: b.x, cy: b.y, r: FR }, defs);
      [[0, '#ffffff', 0.55], [0.07, m.glow, 0.6], [0.4, m.colour === '#3a3a44' ? '#8d90a0' : m.colour, 0.28], [1, m.colour, 0]]
        .forEach(([o, c, a]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, gr));
      return svgEl('rect', { x: -40, y: -40, width: sr.width + 80, height: sr.height + 80, fill: `url(#${id})`, opacity: 0 }, fl);
    });
    // the charges on the floor, each with a lamp in its member's colour
    const s = gvClamp(geo.pw * 0.32, 6, 14);
    dyRelay.charges = geo.blasts.map((b, i) => {
      const m = DY_TEAM[i], g = svgEl('g', { opacity: 0 }, back);
      if (i) {
        svgEl('rect', { x: b.x - s, y: b.y - s * 1.1, width: s * 2, height: s * 1.1, rx: s * 0.2, fill: '#2a2c31', stroke: '#585d66', 'stroke-width': 1 }, g);
        svgEl('rect', { x: b.x - s * 1.2, y: b.y - s * 1.3, width: s * 2.4, height: s * 0.3, fill: m.colour, stroke: m.glow, 'stroke-width': 1 }, g);
      }
      const lamp = svgEl('circle', { cx: b.x, cy: b.y - s * (i ? 1.55 : 0.2), r: i ? s * 0.28 : geo.pw * 0.9, fill: m.glow }, g);
      if (!i) { lamp.setAttribute('opacity', 0.5); lamp.style.filter = 'blur(6px)'; }
      lamp.animate([{ opacity: i ? 1 : 0.2 }, { opacity: i ? 0.25 : 0.75 }], { duration: i ? 320 + i * 37 : 260, direction: 'alternate', iterations: Infinity });
      g.animate([{ opacity: 0 }, { opacity: 1 }], { delay: [0, 120, 340, 180, 420][i], duration: 300, fill: 'both' });
      return g;
    });
    // the giant atom, folded away until the part's orbits blow up into it
    const A = geo.atom, atom = svgEl('g', { opacity: 0, fill: 'none' }, back);
    A.tilts.forEach((tilt, i) => {
      const d = orbitPath(A.c.x, A.c.y, A.rx, A.ry, tilt);
      svgEl('path', { d, stroke: '#ff8b30', 'stroke-width': Math.max(6, A.br * 1.1), opacity: 0.28 }, atom);
      svgEl('path', { d, stroke: '#ffd08a', 'stroke-width': 3 }, atom);
      const run = svgEl('path', { d, stroke: '#fffaf0', 'stroke-width': 2, 'stroke-dasharray': `${(A.rx * 0.3).toFixed(1)} ${(A.rx * 0.9).toFixed(1)}` }, atom);
      run.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -A.rx * 2.4 * (i % 2 ? -1 : 1) }], { duration: 900 + i * 170, iterations: Infinity, easing: 'linear' });
    });
    const knob = (x, y, r, kind) => {
      const g = svgEl('g', {}, atom);
      g.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      const halo = svgEl('circle', { r: r * 1.9, fill: '#ff9b42', opacity: 0.35 }, g);
      halo.style.filter = 'blur(4px)';
      if (kind === 'nucleus') {
        [[0, 0, '#e33b32'], [-0.5, -0.3, '#fff5d6'], [0.5, -0.25, '#e33b32'], [-0.3, 0.5, '#e33b32'], [0.35, 0.45, '#fff5d6'], [0, -0.6, '#fff5d6'], [-0.62, 0.15, '#fff5d6']]
          .forEach(([dx, dy, c]) => svgEl('circle', { cx: dx * r, cy: dy * r, r: r * 0.5, fill: c, stroke: '#8a2a1a', 'stroke-width': 1 }, g));
      } else {
        svgEl('circle', { r, fill: '#fff5d6', stroke: '#ff8b30', 'stroke-width': Math.max(2, r * 0.3) }, g);
        svgEl('circle', { cx: -r * 0.3, cy: -r * 0.3, r: r * 0.3, fill: '#ffffff' }, g);
      }
      return g;
    };
    dyRelay.atom = { g: atom, bumpers: A.bumpers.map(b => knob(b.x, b.y, A.br, 'electron')), nucleus: knob(A.c.x, A.c.y, A.nr, 'nucleus') };
    await new Promise(r => setTimeout(r, 900));
  }
  function dyRoute({ start, slot, stage }) {
    if (!start || !slot) return [];
    if (!dyRelay) { const sr = stage ? stage.getBoundingClientRect() : { height: 0, width: 0 }; dyRelay = { geo: dyRunGeo(start, slot, sr.width, sr.height) }; }
    return dyRelay.geo.pts;
  }

  // The run's trail: the orbits keep whirling round the part, the blasts go off as it reaches each charge, the giant
  // atom grows out of its orbits and the electrons it hits flash, the drill bit while it dives and comes back up,
  // and the floor cracks over the tunnel. Stage pixels.
  function dyTrail({ overlay, pieces, stage, robot, duration }) {
    const relay = dyRelay; dyRelay = null;
    const geo = relay ? relay.geo : null;
    let hidden = false;
    const stopOrbits = atomTrail({ overlay, pieces, stage, hidden: () => hidden });
    const fx = svgEl('g', { 'aria-hidden': 'true', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    overlay.insertBefore(fx, overlay.firstChild ? overlay.firstChild.nextSibling : null);
    const low = relay && relay.back ? svgEl('g', {}, relay.back) : fx;   // under the part: blasts and the floor
    const bay = robot ? robot.ownerSVGElement || robot : null;
    const drill = svgEl('g', { opacity: 0 }, fx);
    const cone = svgEl('path', { fill: '#c9cbd6', stroke: '#5d646b', 'stroke-width': 1.2 }, drill);
    const thread = svgEl('path', { stroke: '#ffffff', 'stroke-width': 1.6, opacity: 0.75 }, drill);
    const crack = svgEl('path', { stroke: '#2a1d12', 'stroke-width': 2.4, opacity: 0 }, low);
    const mound = svgEl('ellipse', { rx: 1, ry: 1, fill: '#6b4f36', opacity: 0 }, low);
    const fired = {};
    let idx = 0, raf = 0, alive = true, shake = null;
    const kill = n => n.remove();
    const burst = (parent, x, y, colour, n, spread, size = 2) => {
      for (let k = 0; k < n; k++) {
        const a = Math.random() * Math.PI * 2, d = spread * (0.5 + Math.random() * 0.8);
        const sp = svgEl('circle', { cx: x, cy: y, r: size * (0.7 + Math.random() * 0.8), fill: k % 3 ? colour : '#ffffff' }, parent);
        sp.animate([{ transform: 'translate(0px, 0px)', opacity: 1 }, { transform: `translate(${(Math.cos(a) * d).toFixed(1)}px, ${(Math.sin(a) * d).toFixed(1)}px)`, opacity: 0 }],
          { duration: 380 + Math.random() * 260, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' }).finished.then(() => kill(sp), () => kill(sp));
      }
    };
    const ringAt = (parent, x, y, colour, r0, r1, dur, sy = 1, width = 3) => {
      const c = svgEl('ellipse', { cx: x, cy: y, rx: r0, ry: r0 * sy, stroke: colour, 'stroke-width': width, fill: 'none', opacity: 0 }, parent);
      c.style.transformBox = 'fill-box'; c.style.transformOrigin = 'center';
      c.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: `scale(${(r1 / r0).toFixed(2)})`, opacity: 0 }], { duration: dur, easing: 'ease-out', fill: 'forwards' })
        .finished.then(() => kill(c), () => kill(c));
    };
    const puff = (parent, x, y, colour, r, dx, dy, dur) => {
      const c = svgEl('circle', { cx: x, cy: y, r, fill: colour, opacity: 0 }, parent);
      c.style.filter = 'blur(3px)';
      c.animate([{ opacity: 0.65, transform: 'translate(0px, 0px) scale(.6)' }, { opacity: 0, transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(2.2)` }],
        { duration: dur, easing: 'ease-out', fill: 'forwards' }).finished.then(() => kill(c), () => kill(c));
    };
    const jolt = (amp, dur) => {
      if (!bay || !bay.animate) return;
      const f = [];
      for (let k = 0; k <= 8; k++) { const a = amp * (1 - k / 8), j = k % 2 ? 1 : -1; f.push({ transform: `translate(${(j * a).toFixed(1)}px, ${(-j * a * 0.6).toFixed(1)}px)` }); }
      f[f.length - 1] = { transform: 'translate(0px, 0px)' };
      bay.animate(f, { duration: dur, easing: 'linear' });
    };
    // a roll-call blast at charge i: a fireball in the member's colour, sparks, a shock ring along the floor, smoke
    const blast = i => {
      if (!geo) return;
      const b = geo.blasts[i], m = DY_TEAM[i], R = gvClamp(geo.pw * 1.25, 20, 64);
      if (relay.charges && relay.charges[i]) relay.charges[i].animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' });
      const ball = svgEl('g', {}, low);
      [[0, 0, 1, m.colour], [0.42, -0.42, 0.7, m.colour], [-0.38, -0.5, 0.64, m.colour], [0, -0.85, 0.55, m.colour], [0, -0.25, 0.72, m.glow], [0, -0.2, 0.42, '#fff4d0']]
        .forEach(([dx, dy, k, fill]) => svgEl('circle', { cx: b.x + dx * R, cy: b.y - R * 0.5 + dy * R, r: R * k, fill }, ball));
      const tf = (k, dy) => `translate(${b.x.toFixed(1)}px, ${(b.y + dy).toFixed(1)}px) scale(${k}) translate(${(-b.x).toFixed(1)}px, ${(-b.y).toFixed(1)}px)`;
      ball.animate([{ opacity: 0, transform: tf(0.2, 0) }, { opacity: 1, transform: tf(1.1, 0), offset: 0.18 },
        { opacity: 0.85, transform: tf(1.3, -R * 0.4), offset: 0.5, filter: 'grayscale(.35)' }, { opacity: 0, transform: tf(1.6, -R * 1.3), filter: 'grayscale(1)' }],
        { duration: 950, easing: 'ease-out', fill: 'forwards' }).finished.then(() => kill(ball), () => kill(ball));
      burst(low, b.x, b.y - R * 0.5, m.glow, 18, R * 2.4, 2.2);
      ringAt(low, b.x, b.air ? b.y - R * 0.5 : b.y, m.glow, R * 0.6, R * (b.air ? 3.4 : 4.5), 650, b.air ? 1 : 0.25, 3);
      for (let k = 0; k < 5; k++) puff(low, b.x + (Math.random() - 0.5) * R, b.y - R * 0.6, k % 2 ? '#8b8580' : '#a39d97', R * 0.35, (Math.random() - 0.5) * R * 2, -R * (1.2 + Math.random()), 1200);
      const f = relay.flares && relay.flares[i];
      if (f) f.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 0.45, offset: 0.4 }, { opacity: 0 }], { duration: 1000, easing: 'ease-out', fill: 'forwards' });
      jolt(i ? 4 : 3, 300);
    };
    const knobAt = (h) => !relay || !relay.atom ? null : h.b < 0 ? relay.atom.nucleus : relay.atom.bumpers[h.b];
    // an electron (or the nucleus) the part bounces off: it flashes and kicks, a ring and a ping
    const hit = j => {
      const h = geo.atom.hits[j], k = knobAt(h);
      if (k) {
        const t = s => `translate(${h.x.toFixed(1)}px, ${h.y.toFixed(1)}px) scale(${s})`;
        k.animate([{ transform: t(1) }, { transform: t(1.7), offset: 0.25 }, { transform: t(0.9), offset: 0.6 }, { transform: t(1) }], { duration: 360, easing: 'ease-out' });
      }
      ringAt(fx, h.x, h.y, '#ffd08a', h.r, h.r * 4.2, 420, 1, 3);
      ringAt(fx, h.x, h.y, '#ffffff', h.r * 0.8, h.r * 2.6, 260, 1, 2);
      burst(fx, h.x, h.y, h.b < 0 ? '#ff6b5e' : '#fff5d6', 12, h.r * 3.4, 2);
    };
    const atomShow = (p, on) => {
      const g = relay && relay.atom && relay.atom.g, c = geo.atom.c;
      if (!g || !p) return;
      const tf = (x, y, s) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s}) translate(${(-c.x).toFixed(1)}px, ${(-c.y).toFixed(1)}px)`;
      const small = { opacity: 0, transform: tf(p.x, p.y, 0.06) }, big = { opacity: 1, transform: tf(c.x, c.y, 1) };
      g.animate(on ? [small, { opacity: 1, transform: tf(c.x, c.y, 1.08), offset: 0.7 }, big] : [big, { opacity: 1, transform: tf(c.x, c.y, 1.06), offset: 0.2 }, small],
        { duration: on ? 560 : 480, easing: on ? 'cubic-bezier(.2,.7,.3,1)' : 'cubic-bezier(.6,0,.8,.4)', fill: 'forwards' });
      if (on) { ringAt(fx, p.x, p.y, '#ffb35c', 12, Math.max(geo.atom.rx, 40), 520, 0.4, 4); burst(fx, p.x, p.y, '#ffd08a', 14, 60, 2); }
    };
    const act = (name, p) => {
      if (fired[name] || !geo) return;
      fired[name] = true;
      const M = geo.mark, s = geo.pw;
      if (name.startsWith('kick')) {
        const i = Number(name.slice(4));
        if (i < 4) blast(i + 1);
        if (i === 3) atomShow(p, true);
      } else if (name.startsWith('hit')) hit(Number(name.slice(3)));
      else if (name === 'out') atomShow(p, false);
      else if (name === 'dive') {
        // into the floor: a crater, dirt thrown up, and the part is gone
        const d = geo.dive;
        hidden = true;
        pieces.forEach(pc => { pc.style.opacity = '0'; });
        const crater = svgEl('ellipse', { cx: d.x, cy: d.y, rx: s * 0.75, ry: geo.ph * 0.45, fill: '#1c140d', opacity: 0 }, low);
        crater.animate([{ opacity: 0 }, { opacity: 0.9, offset: 0.1 }, { opacity: 0.9, offset: 0.7 }, { opacity: 0 }], { duration: 2600, fill: 'forwards' }).finished.then(() => kill(crater), () => kill(crater));
        burst(low, d.x, d.y, '#8a6a48', 22, s * 2.2, 2.6);
        ringAt(low, d.x, d.y, '#c9b8a2', s * 0.5, s * 3.2, 600, 0.3, 3);
        for (let k = 0; k < 4; k++) puff(low, d.x, d.y - 4, '#a08a72', s * 0.3, (Math.random() - 0.5) * s * 2, -s * (0.8 + Math.random()), 900);
        // the floor rumbles while it tunnels
        const span = Math.max(300, (geo.tm[M.emerge + 1] - geo.tm[M.dive + 1]) * (duration || DYF_RIDE));
        if (bay && bay.animate) {
          const f = [];
          for (let k = 0; k <= 24; k++) { const j = k % 2 ? 1 : -1; f.push({ transform: `translate(${(j * 1.6).toFixed(1)}px, ${(k % 3 ? 0.8 : -0.8).toFixed(1)}px)` }); }
          f[f.length - 1] = { transform: 'translate(0px, 0px)' };
          shake = bay.animate(f, { duration: span, easing: 'linear' });
        }
      } else if (name === 'emerge') {
        // up through the floor under the robot's foot: the floor bursts, chunks fly, sparks in the five colours
        const e = geo.emerge;
        hidden = false;
        pieces.forEach(pc => { pc.style.opacity = ''; });
        mound.setAttribute('opacity', '0');
        crack.animate([{ opacity: 0.9 }, { opacity: 0 }], { delay: 500, duration: 900, fill: 'forwards' });
        for (let k = 0; k < 12; k++) {
          const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, v = s * (1.6 + Math.random() * 1.8), cs = s * (0.12 + Math.random() * 0.12);
          const chunk = svgEl('path', { d: `M${(e.x - cs).toFixed(1)} ${e.y.toFixed(1)} l${(cs * 1.6).toFixed(1)} ${(-cs * 0.6).toFixed(1)} l${(cs * 0.6).toFixed(1)} ${(cs * 1.2).toFixed(1)} Z`, fill: k % 2 ? '#6b4f36' : '#4a3a2a' }, fx);
          const dx = Math.cos(a) * v, dy = Math.sin(a) * v;
          chunk.animate([{ transform: 'translate(0px, 0px) rotate(0deg)', opacity: 1, easing: 'cubic-bezier(.2,.7,.4,1)' },
            { transform: `translate(${(dx * 0.7).toFixed(1)}px, ${(dy * 0.9).toFixed(1)}px) rotate(${(Math.random() * 300).toFixed(0)}deg)`, opacity: 1, offset: 0.45, easing: 'cubic-bezier(.5,0,.9,.5)' },
            { transform: `translate(${dx.toFixed(1)}px, ${(dy * 0.4 + s * 0.6).toFixed(1)}px) rotate(${(Math.random() * 600).toFixed(0)}deg)`, opacity: 0 }],
            { duration: 1000 + Math.random() * 300, fill: 'forwards' }).finished.then(() => kill(chunk), () => kill(chunk));
        }
        for (let k = 0; k < 6; k++) {
          const a = Math.PI * (1 + k / 5), len = s * (1 + Math.random());
          const c = svgEl('path', { d: `M${e.x.toFixed(1)} ${e.y.toFixed(1)} l${(Math.cos(a) * len).toFixed(1)} ${(Math.sin(a) * len * 0.25).toFixed(1)}`, stroke: '#2a1d12', 'stroke-width': 2 }, low);
          c.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 1400, fill: 'forwards' }).finished.then(() => kill(c), () => kill(c));
        }
        DY_TEAM.forEach((m, k) => burst(fx, e.x, e.y - geo.ph, m.glow, 5, s * (1.8 + k * 0.2), 2.2));
        ringAt(low, e.x, e.y, '#ffd08a', s * 0.4, s * 3.8, 600, 0.3, 4);
        ringAt(fx, e.x, e.y - geo.ph, '#ffffff', s * 0.3, s * 1.8, 300, 1, 2);
        for (let k = 0; k < 6; k++) puff(low, e.x + (Math.random() - 0.5) * s, e.y - 4, '#a08a72', s * 0.35, (Math.random() - 0.5) * s * 3, -s * (0.6 + Math.random()), 1100);
        jolt(6, 420);
      } else if (name === 'up') {
        drill.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' });
        if (p) { burst(fx, p.x, p.y, '#fff5d6', 10, s * 1.6, 2); ringAt(fx, p.x, p.y, '#ffb35c', s * 0.4, s * 2.4, 380); }
      }
    };
    (function frame(now) {
      if (!alive) return;
      const o = stage.getBoundingClientRect(), r = pieces[0].getBoundingClientRect();
      const p = { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 };
      if (geo) {
        // where along the run the part is: by the flight's own clock where it can be read, otherwise the nearest
        // route point, searching forwards only
        let u = -1;
        if (geo.tm && pieces[0].getAnimations) {
          let an = null;
          for (const a of pieces[0].getAnimations()) {
            const d = a.effect && a.effect.getTiming ? Number(a.effect.getTiming().duration) : 0;
            if (d >= 5000 && a.playState !== 'finished' && (!an || d > an.d)) an = { a, d };
          }
          if (an && an.a.currentTime != null) u = Math.min(1, Math.max(0, an.a.currentTime / an.d));
        }
        if (u >= 0) {
          while (idx < geo.pts.length - 1 && geo.tm[idx + 2] <= u) idx++;
        } else {
          let best = Infinity;
          for (let k = idx; k < Math.min(geo.pts.length, idx + 10); k++) {
            const d = Math.hypot(geo.pts[k].x - p.x, geo.pts[k].y - p.y);
            if (d < best) { best = d; idx = k; }
          }
        }
        const M = geo.mark;
        if (!fired.blast0) { fired.blast0 = true; blast(0); }
        M.kick.forEach((k, i) => { if (idx >= k) act('kick' + i, p); });
        M.hits.forEach((k, i) => { if (idx >= k) act('hit' + i, p); });
        if (idx >= M.out) act('out', p);
        if (idx >= M.dive) act('dive', p);
        if (idx >= M.emerge) act('emerge', p);
        if (idx >= M.up) act('up', p);
        // the drill bit at the leading end: below the part as it turns and dives, above it as it comes back up
        const down = idx >= M.turn && idx < M.dive, upw = idx >= M.emerge && idx < M.up;
        if (down || upw) {
          const t = (now || performance.now()) / 1000, cw = gvClamp(Math.min(r.width, r.height) * 0.45, 5, 24), cl = cw * 2.3, sgn = down ? 1 : -1;
          const ey = p.y + sgn * r.height / 2, tip = ey + sgn * cl;
          cone.setAttribute('d', `M${(p.x - cw).toFixed(1)} ${ey.toFixed(1)} L${p.x.toFixed(1)} ${tip.toFixed(1)} L${(p.x + cw).toFixed(1)} ${ey.toFixed(1)} Z`);
          let d = '';
          for (let k = 0; k < 4; k++) {
            const f = ((k / 4) + t * 3.2) % 1, yy = ey + sgn * cl * f, hw = cw * (1 - f);
            d += `M${(p.x - hw).toFixed(1)} ${(yy - sgn * hw * 0.35).toFixed(1)} L${(p.x + hw).toFixed(1)} ${(yy + sgn * hw * 0.35).toFixed(1)} `;
          }
          thread.setAttribute('d', d);
          if (drill.getAttribute('opacity') !== '1') drill.setAttribute('opacity', '1');
          if (Math.random() < 0.35) burst(fx, p.x, tip, down ? '#ffcf8a' : '#a08a72', 2, 18, 1.6);
        } else if (drill.getAttribute('opacity') === '1' && !fired.up) drill.setAttribute('opacity', '0');
        // the tunnel: a crack runs along the floor over the part and a mound of earth travels with it
        if (hidden) {
          const g = geo.ground, d0 = geo.dive.x;
          let d = `M${d0.toFixed(1)} ${g.toFixed(1)}`;
          const n = Math.max(1, Math.round(Math.abs(p.x - d0) / 9));
          for (let k = 1; k <= n; k++) d += ` L${(d0 + (p.x - d0) * k / n).toFixed(1)} ${(g + Math.sin(k * 2.3) * 2.2 + (k % 3 ? 0.8 : -1)).toFixed(1)}`;
          crack.setAttribute('d', d); crack.setAttribute('opacity', '0.9');
          mound.setAttribute('cx', p.x.toFixed(1)); mound.setAttribute('cy', g.toFixed(1));
          mound.setAttribute('rx', (geo.pw * 0.7).toFixed(1)); mound.setAttribute('ry', (geo.ph * 0.45 + Math.sin((now || 0) / 40) * 1.2).toFixed(1));
          mound.setAttribute('opacity', '1');
          if (Math.random() < 0.4) puff(low, p.x + (Math.random() - 0.5) * geo.pw, g - 2, '#a08a72', geo.ph * 0.4, (Math.random() - 0.5) * 16, -10 - Math.random() * 14, 700);
          if (Math.random() < 0.3) burst(low, p.x, g - geo.ph * 0.3, '#8a6a48', 2, 16, 1.8);
        }
      }
      raf = requestAnimationFrame(frame);
    })();
    return () => {
      alive = false; cancelAnimationFrame(raf);
      stopOrbits();
      pieces.forEach(pc => { pc.style.opacity = ''; });
      if (shake) shake.cancel();
      fx.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).finished.then(() => fx.remove(), () => fx.remove());
      if (relay) for (const l of [relay.back, relay.front]) {
        if (!l) continue;
        l.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).finished.then(() => l.remove(), () => l.remove());
      }
    };
  }

  // Sun Vulcan's click (Axel's picks, 2026-12-12: "One sunrise", "Horizon across the page" and "Eclipse over the
  // whole page"; no counted beats). A horizon draws itself across the window, sky above, sea and land below, and one
  // sun rises out of the sea. As it climbs the three domains wake together in the members' colours: the sky turns
  // blue, glints of teal run over the sea and a gold rim lights along the hills, while the key's three marks light in
  // the same colours. At the top of its climb the moon slides over it: the page goes dark, the stars come back, the
  // corona fills the window with streamers and red prominences at the rim, then the diamond ring flashes. The moon
  // slides off, day comes back, and the sun sinks into the key's own sun, which lights all twelve rays in one sweep
  // and bursts them out past the rim. Screen pixels, on a layer over the page; a soft hole keeps the key clear.
  const SV_DOMAINS = [['#6ec6ff', 'sky'], ['#2bb5a8', 'sea'], ['#e0a63a', 'land']];
  const SVK = { scene: 900, riseAt: 700, rise: 2800, moon: 1500, total: 1400, diamond: 700, off: 700, sink: 1000, sweep: 360, burst: 650, out: 900 };
  async function sunriseClick({ rotor, face, layer }) {
    const overlay = svgEl('svg', { viewBox: '0 0 240 545', 'aria-hidden': 'true' }, rotor);
    overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    const page = pageLayer();
    const anims = [];
    const keep = a => (anims.push(a), a);
    const box = rotor.getBoundingClientRect();
    const keyPx = (x, y) => [box.left + box.width * x / 240, box.top + box.height * y / 545];
    const wait = ms => new Promise(r => setTimeout(r, ms));
    function ignite(source, attrs, delay, frames) {
      const light = source.cloneNode(false);
      for (const [k, v] of Object.entries(attrs)) light.setAttribute(k, v);
      light.removeAttribute('style');
      overlay.append(light);
      keep(light.animate(frames || [{ opacity: 0 }, { opacity: 1 }], { delay, duration: 90, fill: 'both' }));
      return light;
    }
    const T = SVK, tMoon = T.riseAt + T.rise, tTotal = tMoon + T.moon, tDiamond = tTotal + T.total, tOff = tDiamond + 300,
      tSink = tOff + T.off, tKey = tSink + T.sink;
    let sun = null;
    try {
      const [kx, ky] = keyPx(120, 146), keyR = box.width * 28 / 240;
      const scene = page ? svHorizonScene(page, box, kx, ky, keep) : null;
      if (scene) sun = svSun(page, scene);
      // the key's three marks wake with the domains, all at once
      const marks = Array.from(layer(face, 'marks').children);
      marks.forEach((mark, i) => {
        const [colour] = SV_DOMAINS[i % 3];
        const lit = ignite(mark, { fill: '#fff4ae', stroke: colour, 'stroke-width': 5 }, T.riseAt + T.rise * 0.35);
        keep(lit.animate([{ opacity: 0 }, { opacity: 1 }], { delay: T.riseAt + T.rise * 0.35, duration: T.rise * 0.5, easing: 'ease-out', fill: 'both' }));
      });
      // the key's own sun dims under the eclipse too, so it still reads on the small HQ key
      const keyDisc = svgEl('circle', { cx: 120, cy: 146, r: 29, fill: '#1a0f08', opacity: 0 }, overlay);
      keep(keyDisc.animate([{ opacity: 0 }, { opacity: 0.88 }], { delay: tMoon + T.moon * 0.5, duration: T.moon * 0.5, fill: 'both' }));
      keep(keyDisc.animate([{ opacity: 0.88 }, { opacity: 0 }], { delay: tOff, duration: T.off, fill: 'forwards' }));
      const keyCorona = svgEl('circle', { cx: 120, cy: 146, r: 33, fill: 'none', stroke: '#ffe28a', 'stroke-width': 7, opacity: 0 }, overlay);
      keyCorona.style.filter = 'drop-shadow(0 0 8px #ffb52e)';
      keep(keyCorona.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0.65, offset: 0.5 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }],
        { delay: tTotal, duration: T.total + 600, fill: 'both' }));

      if (scene) {
        await wait(T.riseAt);
        // 1. one sunrise: out of the sea, curving up towards the key
        await sun.move(scene.rise, T.rise, t => 1 - Math.pow(1 - t, 2.2));
        // 2. the eclipse at the top of the climb
        await scene.eclipse(sun);
        // 3. the sun sinks into the key's sun
        await sun.move([sun.at(), [kx + (scene.zx - kx) * 0.25, Math.min(scene.zy, ky) - (ky - scene.zy) * 0.15], [kx, ky]], T.sink,
          t => t * t * (3 - 2 * t), keyR);
        sun.fade(160);
        scene.fade();
      } else await wait(tKey);

      // 4. the key lights all twelve rays in one sweep, clockwise from noon, and bursts them past the rim
      const rays = Array.from(layer(face, 'lines').children), lit = [];
      for (let i = 0; i < 12; i++) {
        const ray = rays[(9 + i) % 12];
        if (!ray) continue;
        const r = ignite(ray, { stroke: '#ffdf67', 'stroke-width': 9, 'stroke-linecap': 'round' }, i * (T.sweep / 12));
        r.style.transformBox = 'view-box'; r.style.transformOrigin = '120px 146px';
        lit.push(r);
      }
      await wait(T.sweep + 80);
      if (page) svKeyBurstRing(page, kx, ky, keyR, keep);
      lit.forEach(r => keep(r.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(2.5)', opacity: 1, offset: 0.38 }, { transform: 'scale(4.8)', opacity: 0 }],
        { duration: T.burst, easing: 'ease-out', fill: 'forwards' })));
      keep(face.animate([{ filter: 'none' }, { filter: 'drop-shadow(0 0 9px #ffc93c) brightness(1.25)', offset: 0.4 }, { filter: 'none' }], { duration: T.burst + 200 }));
      await Promise.allSettled(anims.map(a => a.finished));
    } finally {
      if (sun) sun.stop();
      overlay.remove();
      if (page) page.remove();
    }
  }

  // The horizon scene over the page: night veil, sky, stars, sea and land, each domain with a lit layer in its member's
  // colour that wakes as the sun rises; and the eclipse, which it runs at the top of the sun's climb.
  function svHorizonScene(page, box, kx, ky, keep) {
    const vw = innerWidth, vh = innerHeight, T = SVK;
    const uid = 'svk-' + Math.random().toString(36).slice(2, 8);
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const hy = clamp(ky + box.height * 0.3, vh * 0.45, vh * 0.86);
    const R = clamp(Math.min(vw, vh) * 0.085, 30, 88);
    const x0 = clamp(kx + vw * 0.3, R * 1.6, vw - R * 1.6);
    const zx = x0 - (x0 - kx) * 0.3, zy = clamp(ky - vh * 0.26, R * 2.4, hy - R * 2.2);
    const coast = Math.min(vw - 40, Math.max(x0 + R * 2.2, vw * 0.62));
    const defs = svgEl('defs', {}, page);
    // the hole that keeps the key clear
    const holeG = svgEl('radialGradient', { id: uid + '-hole' }, defs);
    [[0, 1], [0.62, 1], [1, 0]].forEach(([o, a]) => svgEl('stop', { offset: o, 'stop-color': '#000', 'stop-opacity': a }, holeG));
    const hole = svgEl('mask', { id: uid + '-mask', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: vw, height: vh }, defs);
    svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: '#fff' }, hole);
    const [hx, hy2] = [box.left + box.width / 2, box.top + box.height * 150 / 545], hr = box.width * 0.66;
    svgEl('circle', { cx: hx, cy: hy2, r: hr, fill: `url(#${uid}-hole)` }, hole);
    const grad = (id, stops, attrs = { x1: 0, y1: 0, x2: 0, y2: 1 }) => {
      const g = svgEl('linearGradient', { id: uid + id, ...attrs }, defs);
      stops.forEach(([o, c, a = 1]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g));
      return `url(#${uid + id})`;
    };
    const sceneG = svgEl('g', { mask: `url(#${uid}-mask)` }, page);
    const fade = (node, t0, dur, to, from = 0, easing = 'ease-out') =>
      keep(node.animate([{ opacity: from }, { opacity: to }], { delay: t0, duration: dur, easing, fill: from === 0 ? 'both' : 'forwards' }));
    // night: a veil over the page and a dark sky down to the horizon
    const veil = svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: '#050817', opacity: 0 }, sceneG);
    fade(veil, 0, T.scene, 0.6);
    const night = svgEl('rect', { x: 0, y: 0, width: vw, height: hy, fill: grad('-night', [[0, '#050a24'], [1, '#13204f']]), opacity: 0 }, sceneG);
    fade(night, 0, T.scene, 0.55);
    // the sky domain: dawn blue, with streaks of cloud lit in the sky member's colour
    const dawn = svgEl('rect', { x: 0, y: 0, width: vw, height: hy, opacity: 0,
      fill: grad('-dawn', [[0, '#173d7a'], [0.55, '#3f8fd6'], [0.86, '#9fd8ff'], [1, '#ffd58a']]) }, sceneG);
    const stars = svgEl('g', { fill: '#ffffff', opacity: 0 }, sceneG);
    for (let i = 0; i < 46; i++) {
      const s = svgEl('circle', { cx: (Math.random() * vw).toFixed(1), cy: (Math.random() * hy * 0.92).toFixed(1), r: (0.6 + Math.random() * 1.3).toFixed(2) }, stars);
      s.animate([{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }], { duration: 700 + Math.random() * 900, delay: Math.random() * 600, iterations: Infinity });
    }
    fade(stars, 200, T.scene, 0.9);
    const clouds = svgEl('g', { fill: 'none', stroke: SV_DOMAINS[0][0], 'stroke-linecap': 'round', opacity: 0 }, sceneG);
    for (let i = 0; i < 6; i++) {
      const y = hy * (0.18 + i * 0.12), x = Math.random() * vw * 0.6, w = vw * (0.25 + Math.random() * 0.35);
      svgEl('path', { d: `M${x.toFixed(0)} ${y.toFixed(0)} Q${(x + w / 2).toFixed(0)} ${(y - 6).toFixed(0)} ${(x + w).toFixed(0)} ${y.toFixed(0)}`,
        'stroke-width': (2 + Math.random() * 3).toFixed(1), opacity: (0.35 + Math.random() * 0.4).toFixed(2) }, clouds);
    }
    clouds.style.filter = 'blur(1.5px)';
    // below the horizon: the sea, and the land from the coast to the right edge
    const ground = svgEl('g', {}, page);
    ground.setAttribute('mask', `url(#${uid}-mask)`);
    const sea = svgEl('rect', { x: 0, y: hy, width: vw, height: vh - hy, fill: grad('-sea', [[0, '#0d4a46'], [1, '#03100f']]), opacity: 0 }, ground);
    fade(sea, 0, T.scene, 0.88);
    const glints = svgEl('g', { stroke: '#9ff5ea', 'stroke-linecap': 'round', opacity: 0 }, ground);
    for (let i = 0; i < 34; i++) {
      // most glints gather in a path under the rising sun
      const near = i < 20, y = hy + 4 + Math.pow(Math.random(), 1.4) * (vh - hy) * 0.8;
      const spread = near ? R * (0.4 + (y - hy) / (vh - hy) * 2.2) : coast;
      const x = near ? x0 + (Math.random() - 0.5) * spread * 2 : Math.random() * coast;
      const w = 4 + Math.random() * (near ? 22 : 12);
      const g = svgEl('line', { x1: (x - w / 2).toFixed(1), y1: y.toFixed(1), x2: (x + w / 2).toFixed(1), y2: y.toFixed(1),
        'stroke-width': (1 + Math.random() * 1.6).toFixed(1), stroke: Math.random() < 0.5 ? SV_DOMAINS[1][0] : '#c9fff6' }, glints);
      g.animate([{ opacity: 0.2 }, { opacity: 1 }, { opacity: 0.2 }], { duration: 380 + Math.random() * 520, delay: Math.random() * 400, iterations: Infinity });
    }
    const hill = k => coast + (vw - coast) * k;
    const peaks = [[0, 0], [0.18, 0.06], [0.34, 0.035], [0.55, 0.1], [0.74, 0.06], [0.9, 0.12], [1, 0.08]];
    const ridge = peaks.map(([k, h]) => [hill(k), hy - h * vh * 0.6]);
    const ridgeD = 'M' + ridge.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
    const land = svgEl('path', { d: `${ridgeD} L${vw} ${vh} L${(coast - 40).toFixed(1)} ${vh} L${(coast - 10).toFixed(1)} ${hy} Z`,
      fill: grad('-land', [[0, '#2b1c0a'], [1, '#0e0904']]), opacity: 0 }, ground);
    fade(land, 0, T.scene, 0.94);
    const fields = svgEl('g', { fill: 'none', stroke: SV_DOMAINS[2][0], 'stroke-width': 1.2, opacity: 0 }, ground);
    for (let i = 1; i <= 4; i++) {
      const y = hy + (vh - hy) * i * 0.16;
      svgEl('path', { d: `M${(coast - 30 + i * 6).toFixed(0)} ${y.toFixed(0)} Q${((coast + vw) / 2).toFixed(0)} ${(y - 10 - i * 3).toFixed(0)} ${vw} ${(y - 4).toFixed(0)}`,
        opacity: (0.6 - i * 0.1).toFixed(2) }, fields);
    }
    const rimGlow = svgEl('path', { d: ridgeD, fill: 'none', stroke: SV_DOMAINS[2][0], 'stroke-width': 7, opacity: 0, 'stroke-linejoin': 'round' }, ground);
    rimGlow.style.filter = 'blur(4px)';
    const rim = svgEl('path', { d: ridgeD, fill: 'none', stroke: '#ffd98a', 'stroke-width': 2.2, 'stroke-linejoin': 'round',
      pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, ground);
    // the horizon line draws itself out from the sunrise point
    const hzG = svgEl('line', { x1: 0, y1: hy, x2: vw, y2: hy, stroke: '#ffcf8a', 'stroke-width': 6, opacity: 0 }, ground);
    hzG.style.filter = 'blur(3px)';
    const hz = svgEl('line', { x1: 0, y1: hy, x2: vw, y2: hy, stroke: '#ffe9c0', 'stroke-width': 1.6 }, ground);
    for (const l of [hz, hzG]) { l.style.transformBox = 'view-box'; l.style.transformOrigin = `${x0}px ${hy}px`; }
    keep(hz.animate([{ transform: 'scale(0, 1)', opacity: 0 }, { transform: 'scale(1, 1)', opacity: 0.9 }], { duration: T.scene, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'both' }));
    keep(hzG.animate([{ transform: 'scale(0, 1)', opacity: 0 }, { transform: 'scale(1, 1)', opacity: 0.55 }], { duration: T.scene, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'both' }));

    // the three domains wake together as the sun climbs
    const r0 = T.riseAt, rd = T.rise;
    fade(dawn, r0 + rd * 0.1, rd * 0.85, 0.72, 0, 'ease-in-out');
    fade(clouds, r0 + rd * 0.3, rd * 0.6, 1, 0, 'ease-in-out');
    keep(stars.animate([{ opacity: 0.9 }, { opacity: 0.12 }], { delay: r0 + rd * 0.2, duration: rd * 0.7, fill: 'forwards' }));
    fade(glints, r0 + rd * 0.15, rd * 0.6, 1, 0, 'ease-in-out');
    fade(fields, r0 + rd * 0.4, rd * 0.5, 1, 0, 'ease-in-out');
    fade(rimGlow, r0 + rd * 0.4, rd * 0.5, 0.85, 0, 'ease-in-out');
    keep(rim.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { delay: r0 + rd * 0.3, duration: rd * 0.6, easing: 'ease-out', fill: 'both' }));

    const tMoon = r0 + rd;
    const eclipse = async (sunObj) => {
      // the moon slides over the sun; the page goes dark and the stars come back
      const ecl = svgEl('g', {}, page);
      const glow = svgEl('circle', { cx: zx, cy: zy, r: Math.max(vw, vh) * 0.6, opacity: 0 }, ecl);
      const gg = svgEl('radialGradient', { id: uid + '-glow' }, defs);
      [[0, '#fff3c4', 0.55], [0.12, '#ffe7a8', 0.3], [0.45, '#ffd27a', 0.08], [1, '#ffd27a', 0]].forEach(([o, c, a]) =>
        svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, gg));
      glow.setAttribute('fill', `url(#${uid}-glow)`);
      // the corona: long tapering streamers out into the window, a bright inner ring and red prominences at the rim
      const streamers = svgEl('g', { fill: '#fff1c4', opacity: 0 }, ecl);
      streamers.style.filter = 'blur(2.5px)';
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2 + (Math.random() - 0.5) * 0.2, len = R * (2.6 + Math.random() * 3.6) * (i % 2 ? 0.75 : 1), w = R * (0.12 + Math.random() * 0.12);
        const p = (r, da) => `${(zx + Math.cos(a + da) * r).toFixed(1)} ${(zy + Math.sin(a + da) * r).toFixed(1)}`;
        const s = svgEl('path', { d: `M${p(R * 0.95, -w / R)} Q${p(len * 0.55, -w / R * 0.4)} ${p(len, 0)} Q${p(len * 0.55, w / R * 0.4)} ${p(R * 0.95, w / R)} Z`,
          opacity: (0.35 + Math.random() * 0.45).toFixed(2) }, streamers);
        keep(s.animate([{ opacity: 0.3 }, { opacity: 0.85 }, { opacity: 0.45 }], { duration: 500 + Math.random() * 600, iterations: 4, direction: 'alternate', delay: T.moon }));
      }
      const ring = svgEl('circle', { cx: zx, cy: zy, r: R * 1.08, fill: 'none', stroke: '#fff8e4', 'stroke-width': R * 0.2, opacity: 0 }, ecl);
      ring.style.filter = 'blur(3px)';
      const proms = svgEl('g', { fill: '#ff5f7e', opacity: 0 }, ecl);
      for (let i = 0; i < 5; i++) {
        const a = Math.random() * Math.PI * 2, h = R * (0.18 + Math.random() * 0.2);
        const p = (r, da) => `${(zx + Math.cos(a + da) * r).toFixed(1)} ${(zy + Math.sin(a + da) * r).toFixed(1)}`;
        svgEl('path', { d: `M${p(R, -0.12)} Q${p(R + h * 2, -0.05)} ${p(R + h, 0.04)} Q${p(R + h * 0.4, 0.1)} ${p(R, 0.14)} Z` }, proms);
      }
      proms.style.filter = 'blur(0.6px)';
      const moon = svgEl('circle', { cx: zx, cy: zy, r: R * 1.02, fill: '#03050c' }, ecl);
      keep(moon.animate([{ transform: `translate(${(R * 2.6).toFixed(1)}px, ${(-R * 1.1).toFixed(1)}px)` }, { transform: 'translate(0px, 0px)' }],
        { duration: T.moon, easing: 'cubic-bezier(.3,.2,.4,1)', fill: 'forwards' }));
      // darkness grows as the moon covers more of the sun
      const dark = { delay: T.moon * 0.4, duration: T.moon * 0.6, easing: 'ease-in', fill: 'forwards' };
      setTimeout(() => sunObj.shade(true, T.moon * 0.35), T.moon * 0.65);
      keep(dawn.animate([{ opacity: 0.72 }, { opacity: 0.05 }], dark));
      keep(clouds.animate([{ opacity: 1 }, { opacity: 0.15 }], dark));
      keep(veil.animate([{ opacity: 0.6 }, { opacity: 0.86 }], dark));
      keep(stars.animate([{ opacity: 0.12 }, { opacity: 1 }], dark));
      keep(ground.animate([{ opacity: 1 }, { opacity: 0.4 }], dark));
      await new Promise(r => setTimeout(r, T.moon));
      // totality
      keep(glow.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: 'forwards' }));
      keep(streamers.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: 'forwards' }));
      keep(ring.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, fill: 'forwards' }));
      keep(proms.animate([{ opacity: 0 }, { opacity: 0.95 }, { opacity: 0.7 }, { opacity: 0.95 }], { duration: T.total, fill: 'forwards' }));
      for (const n of [streamers, glow]) { n.style.transformBox = 'view-box'; n.style.transformOrigin = `${zx}px ${zy}px`; }
      keep(streamers.animate([{ transform: 'rotate(0deg) scale(.92)' }, { transform: 'rotate(6deg) scale(1.04)' }], { duration: T.total + 900, easing: 'ease-out', fill: 'forwards' }));
      await new Promise(r => setTimeout(r, T.total));
      // the diamond ring: the first bead of sunlight on the upper-right limb, a flare over the window and a flash
      const dx = zx + R * 0.74, dy = zy - R * 0.68, F = Math.min(vw, vh) * 0.38;
      const diamond = svgEl('g', {}, page);
      svgEl('circle', { cx: dx, cy: dy, r: F * 0.07, fill: '#ffffff' }, diamond).style.filter = 'drop-shadow(0 0 16px #fff3b0)';
      svgEl('path', { d: `M${dx} ${dy - F} L${dx + F * 0.05} ${dy - F * 0.05} L${dx + F} ${dy} L${dx + F * 0.05} ${dy + F * 0.05} L${dx} ${dy + F} L${dx - F * 0.05} ${dy + F * 0.05} L${dx - F} ${dy} L${dx - F * 0.05} ${dy - F * 0.05} Z`, fill: '#fffbe0' }, diamond);
      diamond.style.transformBox = 'view-box'; diamond.style.transformOrigin = `${dx}px ${dy}px`;
      keep(diamond.animate([{ opacity: 0, transform: 'scale(.2) rotate(-8deg)' }, { opacity: 1, transform: 'scale(1) rotate(0deg)', offset: 0.3 }, { opacity: 0.85, transform: 'scale(1.05)', offset: 0.55 }, { opacity: 0, transform: 'scale(1.45)' }],
        { duration: T.diamond, easing: 'ease-out', fill: 'forwards' }));
      const flash = svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: '#fffbe8' }, page);
      keep(flash.animate([{ opacity: 0 }, { opacity: 0.42, offset: 0.25 }, { opacity: 0 }], { duration: T.diamond, easing: 'ease-out', fill: 'forwards' }));
      await new Promise(r => setTimeout(r, 300));
      // the moon slides off, the corona goes and day comes back, brighter than before
      keep(moon.animate([{ transform: 'translate(0px, 0px)', opacity: 1 }, { transform: `translate(${(-R * 2).toFixed(1)}px, ${(R * 0.85).toFixed(1)}px)`, opacity: 1, offset: 0.75 },
        { transform: `translate(${(-R * 2.6).toFixed(1)}px, ${(R * 1.1).toFixed(1)}px)`, opacity: 0 }], { duration: T.off, easing: 'ease-in', fill: 'forwards' }));
      sunObj.shade(false, T.off);
      for (const n of [streamers, ring, proms, glow]) keep(n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: T.off, fill: 'forwards' }));
      const day = { duration: T.off + 300, easing: 'ease-out', fill: 'forwards' };
      keep(dawn.animate([{ opacity: 0.05 }, { opacity: 0.85 }], day));
      keep(clouds.animate([{ opacity: 0.15 }, { opacity: 1 }], day));
      keep(veil.animate([{ opacity: 0.86 }, { opacity: 0.5 }], day));
      keep(stars.animate([{ opacity: 1 }, { opacity: 0 }], day));
      keep(ground.animate([{ opacity: 0.4 }, { opacity: 1 }], day));
      await new Promise(r => setTimeout(r, T.off));
    };
    // the scene fades out after the key's burst
    const fadeOut = () => {
      for (const n of [sceneG, ground]) keep(n.animate([{ opacity: 1 }, { opacity: 0 }], { delay: T.sweep + T.burst * 0.6, duration: T.out, fill: 'forwards' }));
    };
    return { hy, R, x0, zx, zy, ground, eclipse, fade: fadeOut,
      rise: [[x0, hy + R * 1.3], [x0, zy + (hy - zy) * 0.1], [zx, zy]], clipY: hy };
  }

  // The sun on the page: a halo, a hot disc and twelve turning rays, moved along curves by one animation loop. It
  // stays behind the horizon until it has risen above it.
  function svSun(page, scene) {
    const uid = 'svs-' + Math.random().toString(36).slice(2, 8);
    const defs = svgEl('defs', {}, page);
    const clip = svgEl('clipPath', { id: uid + '-clip', clipPathUnits: 'userSpaceOnUse' }, defs);
    svgEl('rect', { x: -9999, y: -9999, width: 19998 + innerWidth, height: 9999 + scene.clipY }, clip);
    const bodyG = svgEl('radialGradient', { id: uid + '-body' }, defs);
    [[0, '#fffbe2'], [0.55, '#ffe07a'], [1, '#ffae2e']].forEach(([o, c]) => svgEl('stop', { offset: o, 'stop-color': c }, bodyG));
    const wrap = svgEl('g', { 'clip-path': `url(#${uid}-clip)` });
    // behind the sea and the land, in front of the sky
    page.insertBefore(wrap, scene.ground);
    const sun = svgEl('g', {}, wrap);
    const halo = svgEl('circle', { r: 1, fill: '#ffb52e', opacity: 0.38 }, sun);
    halo.style.filter = 'blur(12px)';
    const body = svgEl('circle', { r: 1, fill: `url(#${uid}-body)` }, sun);
    const rays = svgEl('g', { stroke: '#ffd45a', 'stroke-linecap': 'round' }, sun);
    const lines = Array.from({ length: 12 }, (_, i) => ({ el: svgEl('line', { x1: 0, y1: 0, x2: 0, y2: 0 }, rays), a: i * Math.PI / 6 }));
    let x = scene.rise[0][0], y = scene.rise[0][1], R = scene.R, alive = true, raf = 0, tween = null;
    const draw = now => {
      sun.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      halo.setAttribute('r', (R * 2.1).toFixed(1)); body.setAttribute('r', R.toFixed(1));
      rays.setAttribute('stroke-width', Math.max(1.5, R * 0.1).toFixed(1));
      const spin = now / 1400;
      lines.forEach(({ el, a: a0 }) => {
        const a = a0 + spin, r0 = R * 1.28, rr = R * (1.75 + 0.18 * Math.sin(now / 140 + a0 * 3));
        el.setAttribute('x1', (Math.cos(a) * r0).toFixed(1)); el.setAttribute('y1', (Math.sin(a) * r0).toFixed(1));
        el.setAttribute('x2', (Math.cos(a) * rr).toFixed(1)); el.setAttribute('y2', (Math.sin(a) * rr).toFixed(1));
      });
    };
    (function frame(stamp) {
      if (!alive) return;
      const now = stamp || performance.now();
      if (tween) tween(now);
      draw(now);
      raf = requestAnimationFrame(frame);
    })();
    return {
      at: () => [x, y],
      // along a quadratic curve [from, control, to], easing e, the radius going to r1 (default: unchanged)
      move(pts, ms, e, r1) {
        const [[ax, ay], [cx, cy], [bx, by]] = pts, rA = R, rB = r1 == null ? R : r1, t0 = performance.now();
        return new Promise(resolve => {
          tween = now => {
            const t = Math.min(1, (now - t0) / ms), k = e(t), u = 1 - k;
            x = u * u * ax + 2 * u * k * cx + k * k * bx; y = u * u * ay + 2 * u * k * cy + k * k * by;
            R = rA + (rB - rA) * Math.pow(k, 1.4);
            if (t >= 1) { tween = null; resolve(); }
          };
          setTimeout(() => { if (tween) { tween(t0 + ms); } }, ms + 400);
        });
      },
      fade(ms) { wrap.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: 'forwards' }); },
      // in totality the sun's own rays and halo go, so only the corona shows round the moon
      shade(on, ms) { for (const n of [rays, halo]) n.animate([{ opacity: on ? 1 : 0 }, { opacity: on ? 0 : 1 }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' }); },
      stop() { alive = false; cancelAnimationFrame(raf); wrap.remove(); },
    };
  }

  // A gold ring that runs out across the page from the key as its rays burst.
  function svKeyBurstRing(page, kx, ky, keyR, keep) {
    const ring = svgEl('circle', { cx: kx, cy: ky, r: Math.max(12, keyR * 1.4), fill: 'none', stroke: '#ffd45a', 'stroke-width': 5, 'vector-effect': 'non-scaling-stroke' }, page);
    ring.style.transformBox = 'view-box'; ring.style.transformOrigin = `${kx}px ${ky}px`;
    const far = Math.hypot(innerWidth, innerHeight) / Math.max(12, keyR * 1.4);
    keep(ring.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: `scale(${(far * 0.6).toFixed(2)})`, opacity: 0 }], { duration: 900, easing: 'ease-out', fill: 'forwards' }));
  }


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
    const lerp = (a, b, u) => a + (b - a) * u, ease = u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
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

  // ---------------------------------------------------------------------------------------------------------------
  // Goggle-V upgrade (Axel's picks, 2026-12-12; final after this). The old key was built on one ribbon, which is only
  // the pink's apparatus, so the whole team now runs through it: each member's apparatus (rope, clubs, hoop, ball,
  // ribbon), gem (ruby, emerald, sapphire, opal, diamond) and ancient civilisation (Atlantis, Angkor, Egypt, Mu, the
  // Maya and Inca). Click: "Five apparatus", "Ruins on the horizon" and "Visor over the page". Flight: "Launch bay",
  // "Team relay" and "Gem trail". Landing: "Monuments on the back wall" and "Routine finish".
  const GOGGLE_COLOURS = ['#e5383b', '#53535f', '#2f7fe0', '#f2c230', '#ff7ab8'];
  const GV_TEAM = [
    { colour: '#e5383b', glow: '#ff6a6c', app: 'rope', civ: 'atlantis', gem: '#e3134f' },
    { colour: '#53535f', glow: '#c6cad8', app: 'clubs', civ: 'angkor', gem: '#1fae63' },
    { colour: '#2f7fe0', glow: '#62adff', app: 'hoop', civ: 'egypt', gem: '#3b7bff' },
    { colour: '#f2c230', glow: '#ffd94f', app: 'ball', civ: 'mu', gem: '#f1e6ff' },
    { colour: '#ff7ab8', glow: '#ffa3cf', app: 'ribbon', civ: 'maya', gem: '#e9fbff' },
  ];
  const GV_AQUA = '#8fe2e0';
  const gvClamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const gvId = p => p + '-' + Math.random().toString(36).slice(2, 8);

  // One member's apparatus, centred on 0 0, about 2s across.
  function gvApparatus(kind, parent, s, m) {
    const g = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, parent);
    const n = v => (v * s).toFixed(1);
    if (kind === 'rope') {
      svgEl('path', { d: `M${n(-1)} 0 C${n(-0.5)} ${n(-0.95)} ${n(0.5)} ${n(0.95)} ${n(1)} 0`, stroke: m.glow, 'stroke-width': n(0.16) }, g);
      for (const x of [-1, 1]) svgEl('rect', { x: n(x - 0.08), y: n(-0.3), width: n(0.16), height: n(0.6), rx: n(0.06), fill: '#f4f4f4', stroke: m.colour, 'stroke-width': n(0.05) }, g);
    } else if (kind === 'clubs') {
      const club = `M${n(-0.1)} ${n(-1)} H${n(0.1)} L${n(0.07)} ${n(-0.2)} Q${n(0.32)} ${n(0.1)} ${n(0.27)} ${n(0.5)} Q${n(0.22)} ${n(0.95)} 0 ${n(0.95)}`
        + ` Q${n(-0.22)} ${n(0.95)} ${n(-0.27)} ${n(0.5)} Q${n(-0.32)} ${n(0.1)} ${n(-0.07)} ${n(-0.2)} Z`;
      for (const a of [-24, 24]) svgEl('path', { d: club, fill: m.colour, stroke: m.glow, 'stroke-width': n(0.07), transform: `rotate(${a})` }, g);
    } else if (kind === 'hoop') {
      svgEl('circle', { r: n(0.95), stroke: m.glow, 'stroke-width': n(0.17) }, g);
      svgEl('circle', { r: n(0.95), stroke: '#ffffff', 'stroke-width': n(0.05), 'stroke-dasharray': `${n(0.3)} ${n(0.5)}`, opacity: 0.8 }, g);
    } else if (kind === 'ball') {
      svgEl('circle', { r: n(0.72), fill: m.colour, stroke: m.glow, 'stroke-width': n(0.06) }, g);
      svgEl('circle', { cx: n(-0.24), cy: n(-0.26), r: n(0.22), fill: '#fff7cf', opacity: 0.75 }, g);
    } else {
      svgEl('path', { d: `M${n(-0.25)} ${n(0.95)} L${n(0.15)} ${n(-0.1)}`, stroke: '#f5f5f5', 'stroke-width': n(0.1) }, g);
      svgEl('path', { d: `M${n(0.15)} ${n(-0.1)} C${n(1)} ${n(-0.7)} ${n(1.05)} ${n(0.4)} ${n(0.2)} ${n(0.3)} S${n(-0.8)} ${n(-0.5)} ${n(-1)} ${n(0.15)}`,
        stroke: m.glow, 'stroke-width': n(0.16) }, g);
    }
    return g;
  }

  // One civilisation's monument as a silhouette standing on base, h tall, centred on x.
  function gvMonument(civ, x, base, h) {
    const f = v => v.toFixed(1);
    const rect = (x0, y0, w, hh) => `M${f(x0)} ${f(y0)} H${f(x0 + w)} V${f(y0 + hh)} H${f(x0)} Z `;
    let d = '';
    if (civ === 'atlantis') {
      // a temple: steps, four columns, a beam and a pediment
      const w = h * 0.95;
      d += rect(x - w / 2, base - h * 0.08, w, h * 0.08) + rect(x - w * 0.44, base - h * 0.15, w * 0.88, h * 0.07);
      for (let i = 0; i < 4; i++) d += rect(x - w * 0.36 + i * w * 0.24 - w * 0.045, base - h * 0.64, w * 0.09, h * 0.49);
      d += rect(x - w * 0.44, base - h * 0.74, w * 0.88, h * 0.1);
      d += `M${f(x - w * 0.47)} ${f(base - h * 0.74)} L${f(x)} ${f(base - h)} L${f(x + w * 0.47)} ${f(base - h * 0.74)} Z`;
    } else if (civ === 'angkor') {
      // three lotus-bud towers on a gallery
      const bud = (cx, top, w) => `M${f(cx - w)} ${f(base - h * 0.28)} Q${f(cx - w * 1.15)} ${f(top + (base - h * 0.28 - top) * 0.35)} ${f(cx)} ${f(top)}`
        + ` Q${f(cx + w * 1.15)} ${f(top + (base - h * 0.28 - top) * 0.35)} ${f(cx + w)} ${f(base - h * 0.28)} Z `;
      d += rect(x - h * 0.55, base - h * 0.28, h * 1.1, h * 0.28) + rect(x - h * 0.62, base - h * 0.08, h * 1.24, h * 0.08);
      d += bud(x, base - h, h * 0.15) + bud(x - h * 0.34, base - h * 0.72, h * 0.11) + bud(x + h * 0.34, base - h * 0.72, h * 0.11);
    } else if (civ === 'egypt') {
      // a great pyramid and a smaller one
      d += `M${f(x - h * 0.62)} ${f(base)} L${f(x - h * 0.05)} ${f(base - h)} L${f(x + h * 0.52)} ${f(base)} Z `;
      d += `M${f(x + h * 0.22)} ${f(base)} L${f(x + h * 0.5)} ${f(base - h * 0.48)} L${f(x + h * 0.78)} ${f(base)} Z`;
    } else if (civ === 'mu') {
      // standing stones: a trilithon between two leaning stones
      d += rect(x - h * 0.3, base - h * 0.78, h * 0.15, h * 0.78) + rect(x + h * 0.15, base - h * 0.78, h * 0.15, h * 0.78);
      d += rect(x - h * 0.38, base - h * 0.92, h * 0.76, h * 0.14);
      d += `M${f(x - h * 0.66)} ${f(base)} L${f(x - h * 0.6)} ${f(base - h * 0.5)} L${f(x - h * 0.48)} ${f(base - h * 0.52)} L${f(x - h * 0.47)} ${f(base)} Z `;
      d += `M${f(x + h * 0.47)} ${f(base)} L${f(x + h * 0.5)} ${f(base - h * 0.58)} L${f(x + h * 0.62)} ${f(base - h * 0.55)} L${f(x + h * 0.68)} ${f(base)} Z`;
    } else {
      // a stepped pyramid with a temple on top
      for (let i = 0; i < 5; i++) { const w = h * (1.1 - i * 0.17); d += rect(x - w / 2, base - h * 0.15 * (i + 1), w, h * 0.15); }
      d += rect(x - h * 0.14, base - h, h * 0.28, h * 0.25);
    }
    return d;
  }
  // a small faceted gem (a hexagon cut into facets), centred on 0 0
  function gvGem(parent, r, colour) {
    const g = svgEl('g', {}, parent);
    const pts = Array.from({ length: 6 }, (_, k) => [Math.cos(k * Math.PI / 3 + Math.PI / 6) * r, Math.sin(k * Math.PI / 3 + Math.PI / 6) * r * 1.2]);
    svgEl('path', { d: 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + ' Z', fill: colour, stroke: '#ffffff', 'stroke-width': Math.max(0.6, r * 0.12).toFixed(2) }, g);
    svgEl('path', { d: `M${pts[3][0].toFixed(1)} ${pts[3][1].toFixed(1)} L0 ${(-r * 0.2).toFixed(1)} L${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)} M0 ${(-r * 0.2).toFixed(1)} L0 ${(r * 1.2).toFixed(1)}`,
      fill: 'none', stroke: '#ffffff', 'stroke-width': Math.max(0.4, r * 0.08).toFixed(2), opacity: 0.7 }, g);
    return g;
  }

  // Goggle-V's click (Axel's picks, 2026-12-12: "Five apparatus", "Ruins on the horizon" and "Visor over the page").
  // The page dims and five monuments rise along a horizon at the foot of the window, one per member's civilisation,
  // each drawing a rim of light in its member's colour with its gem on top. Then each member's apparatus is tossed from
  // its monument onto the key in a flowing, overlapping routine (the rope whips, the clubs spin, the hoop turns, the
  // ball bounces once on the horizon, the ribbon spirals) and lights its mark. The whole window goes into the goggles:
  // an aqua visor with scanlines, two lens rims as big as the page, a scan line, and targeting brackets that close in
  // from the corners of the window onto the key and lock. The goggles latch onto the key, the visor lifts and the
  // ruins sink. Screen pixels on a layer over the page; a soft hole keeps the key clear.
  const GVK = { rise: 1300, tossAt: 1600, toss: 1350, gap: 360, visor: 1000, lock: 900, out: 1000 };
  async function gvClick({ rotor, face, layer }) {
    const overlay = svgEl('svg', { viewBox: '0 0 240 545', 'aria-hidden': 'true' }, rotor);
    overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    const page = pageLayer();
    const anims = [], keep = a => (anims.push(a), a);
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const box = rotor.getBoundingClientRect();
    const keyPx = (x, y) => [box.left + box.width * x / 240, box.top + box.height * y / 545];
    const marks = [...layer(face, 'marks').children];
    const T = GVK, tVisor = T.tossAt + 4 * T.gap + T.toss + 200;
    try {
      const ruins = page ? gvRuins(page, box, keep) : null;
      GV_TEAM.forEach((m, i) => gvToss(page, overlay, marks[i], m, i, ruins, box, keyPx, keep, T.tossAt + i * T.gap));
      await wait(tVisor);
      const visor = page ? gvPageVisor(page, box, keep) : null;
      await wait(T.visor + T.lock);
      await gvKeyGoggles(overlay, face, marks, keep);
      if (visor) visor.lift();
      if (ruins) ruins.sink();
      await wait(T.out);
      await Promise.allSettled(anims.map(a => a.finished));
    } finally {
      overlay.remove();
      if (page) page.remove();
    }
  }

  // The ruins: a dusk veil, a horizon at the foot of the window and five monuments rising out of it.
  function gvRuins(page, box, keep) {
    const vw = innerWidth, vh = innerHeight, uid = gvId('gvr'), T = GVK;
    const defs = svgEl('defs', {}, page);
    const holeG = svgEl('radialGradient', { id: uid + '-hole' }, defs);
    [[0, 1], [0.62, 1], [1, 0]].forEach(([o, a]) => svgEl('stop', { offset: o, 'stop-color': '#000', 'stop-opacity': a }, holeG));
    const hole = svgEl('mask', { id: uid + '-mask', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: vw, height: vh }, defs);
    svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: '#fff' }, hole);
    svgEl('circle', { cx: box.left + box.width / 2, cy: box.top + box.height * 130 / 545, r: box.width * 0.66, fill: `url(#${uid}-hole)` }, hole);
    const sky = svgEl('linearGradient', { id: uid + '-sky', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    [[0, '#04060f', 0.5], [0.7, '#0c1838', 0.75], [1, '#25406e', 0.9]].forEach(([o, c, a]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, sky));
    const clip = svgEl('clipPath', { id: uid + '-clip', clipPathUnits: 'userSpaceOnUse' }, defs);
    const hy = Math.round(vh * 0.9);
    svgEl('rect', { x: -50, y: -50, width: vw + 100, height: hy + 50 }, clip);
    const scene = svgEl('g', { mask: `url(#${uid}-mask)` }, page);
    const veil = svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: `url(#${uid}-sky)`, opacity: 0 }, scene);
    keep(veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-out', fill: 'both' }));
    const ground = svgEl('rect', { x: 0, y: hy, width: vw, height: vh - hy, fill: '#03040a', opacity: 0 }, scene);
    keep(ground.animate([{ opacity: 0 }, { opacity: 0.92 }], { duration: 700, easing: 'ease-out', fill: 'both' }));
    const line = svgEl('line', { x1: 0, y1: hy, x2: vw, y2: hy, stroke: GV_AQUA, 'stroke-width': 1.6 }, scene);
    line.style.transformBox = 'fill-box'; line.style.transformOrigin = 'center';
    keep(line.animate([{ opacity: 0, transform: 'scaleX(0)' }, { opacity: 1, transform: 'scaleX(1)' }], { delay: 150, duration: 700, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'both' }));
    const H = gvClamp(Math.min(vw * 0.15, vh * 0.2), 46, 150);
    const heights = [0.95, 1.05, 1.15, 0.9, 1.05], delays = [380, 120, 0, 250, 470];
    const mons = GV_TEAM.map((m, i) => {
      const x = vw * (0.1 + i * 0.2), h = H * heights[i], d = gvMonument(m.civ, x, hy, h);
      const g = svgEl('g', {}, svgEl('g', { 'clip-path': `url(#${uid}-clip)` }, scene));
      svgEl('path', { d, fill: '#0a0e1d' }, g);
      const halo = svgEl('path', { d, fill: 'none', stroke: m.glow, 'stroke-width': 6, opacity: 0, 'stroke-linejoin': 'round' }, g);
      halo.style.filter = 'blur(5px)';
      const rim = svgEl('path', { d, fill: 'none', stroke: m.glow, 'stroke-width': 1.8, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1, 'stroke-linejoin': 'round' }, g);
      const t = delays[i];
      keep(g.animate([{ transform: `translateY(${(h + 12).toFixed(0)}px)` }, { transform: 'translateY(0px)' }], { delay: t, duration: T.rise, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'both' }));
      keep(rim.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { delay: t + T.rise * 0.55, duration: 800, easing: 'ease-in-out', fill: 'both' }));
      keep(halo.animate([{ opacity: 0 }, { opacity: 0.55 }], { delay: t + T.rise * 0.7, duration: 600, fill: 'both' }));
      const gw = svgEl('g', { transform: `translate(${x.toFixed(1)} ${(hy - h - 9).toFixed(1)})` }, scene);
      const gem = gvGem(gw, gvClamp(H * 0.06, 3.5, 8), m.gem);
      gem.style.transformBox = 'fill-box'; gem.style.transformOrigin = 'center';
      keep(gem.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.5)', offset: 0.5 }, { opacity: 1, transform: 'scale(1)' }],
        { delay: t + T.rise, duration: 420, easing: 'ease-out', fill: 'both' }));
      return { x, top: hy - h, h, g, gw };
    });
    return {
      hy, mons,
      sink() {
        mons.forEach((mo, i) => {
          keep(mo.g.animate([{ transform: 'translateY(0px)' }, { transform: `translateY(${(mo.h + 12).toFixed(0)}px)` }], { delay: i * 60, duration: 800, easing: 'ease-in', fill: 'forwards' }));
          keep(mo.gw.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }));
        });
        keep(scene.animate([{ opacity: 1 }, { opacity: 0 }], { delay: 300, duration: 700, easing: 'ease-in-out', fill: 'forwards' }));
      },
    };
  }

  // One member's toss: the apparatus flies from its monument to its mark on the key and lights it.
  function gvToss(page, overlay, mark, m, i, ruins, box, keyPx, keep, t0) {
    const T = GVK;
    if (mark) {
      const lamp = mark.cloneNode(false);
      lamp.setAttribute('fill', m.glow); lamp.setAttribute('stroke', '#ffffff');
      lamp.removeAttribute('style');
      overlay.append(lamp);
      keep(lamp.animate([{ opacity: 0 }, { opacity: 1 }], { delay: t0 + T.toss * 0.97, duration: 120, fill: 'both' }));
    }
    if (!page) return;
    const vw = innerWidth, vh = innerHeight;
    const mx = mark && mark.cx ? mark.cx.baseVal.value : 76 + 22 * i;
    const [tx, ty] = keyPx(mx, 180);
    const from = ruins ? { x: ruins.mons[i].x, y: ruins.mons[i].top - 14 } : { x: vw * (0.1 + i * 0.2), y: vh + 30 };
    const s = gvClamp(Math.min(vw, vh) * 0.034, 11, 28);
    const peak = Math.max(s * 2 + 12, Math.min(from.y, ty) - gvClamp(vh * 0.24, 70, 240));
    const quad = (a, b, py) => { const cy = 2 * py - (a.y + b.y) / 2, cx = (a.x + b.x) / 2; return u => qPt(a, { x: cx, y: cy }, b, u); };
    let pos;
    if (m.app === 'ball' && ruins) {
      // the ball bounces once on the horizon on its way
      const bounce = { x: from.x + (tx - from.x) * 0.45, y: ruins.hy - s * 0.7 };
      const a = quad(from, bounce, Math.min(from.y, bounce.y) - vh * 0.08), b = quad(bounce, { x: tx, y: ty }, peak);
      pos = u => u < 0.42 ? a(u / 0.42) : b((u - 0.42) / 0.58);
    } else pos = quad(from, { x: tx, y: ty }, peak);
    const spin = { rope: 540, clubs: 900, hoop: 360, ball: 420, ribbon: 720 }[m.app];
    const N = 36, frames = [], trailPts = [];
    for (let k = 0; k <= N; k++) {
      const u = k / N, p = pos(u);
      trailPts.push(p);
      const shrink = u > 0.88 ? 1 - (u - 0.88) / 0.12 * 0.8 : 1;
      let sx = shrink, sy = shrink;
      if (m.app === 'rope') sy *= Math.cos(u * Math.PI * 7);
      if (m.app === 'hoop') sx *= 0.2 + 0.8 * Math.abs(Math.cos(u * Math.PI * 4));
      if (m.app === 'ball' && u > 0.39 && u < 0.45) { sx *= 1.25; sy *= 0.7; }
      frames.push({ transform: `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) rotate(${(u * spin).toFixed(0)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`,
        opacity: u < 0.05 ? u / 0.05 : u > 0.9 ? Math.max(0, 1 - (u - 0.9) / 0.1) : 1, offset: u });
    }
    frames[0].opacity = 0;
    const trail = svgEl('path', { d: 'M' + trailPts.map(p => p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join(' L'), fill: 'none', stroke: m.glow,
      'stroke-width': (s * 0.22).toFixed(1), 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '0.22 2', 'stroke-dashoffset': 0.22, opacity: 0 }, page);
    keep(trail.animate([{ strokeDashoffset: 0.22, opacity: 0 }, { strokeDashoffset: 0.17, opacity: 0.8, offset: 0.05 }, { strokeDashoffset: -0.6, opacity: 0.8, offset: 0.82 },
      { strokeDashoffset: -0.78, opacity: 0 }], { delay: t0, duration: T.toss, easing: 'linear', fill: 'both' }));
    const g = svgEl('g', {}, page);
    gvApparatus(m.app, g, s, m);
    keep(g.animate(frames, { delay: t0, duration: T.toss, easing: 'linear', fill: 'both' }));
    const ring = svgEl('circle', { cx: tx, cy: ty, r: s * 0.6, fill: 'none', stroke: m.glow, 'stroke-width': 2.5 }, page);
    ring.style.transformBox = 'fill-box'; ring.style.transformOrigin = 'center';
    keep(ring.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(.6)', offset: 0.1 }, { opacity: 0, transform: 'scale(2.8)' }],
      { delay: t0 + T.toss * 0.96, duration: 460, easing: 'ease-out', fill: 'both' }));
  }

  // The visor over the page: an aqua tint and scanlines, two lens rims as big as the window, a scan line down the
  // page, ruler ticks on the edges, and brackets that close in from the window's corners onto the key and lock.
  function gvPageVisor(page, box, keep) {
    const vw = innerWidth, vh = innerHeight, uid = gvId('gvv'), T = GVK;
    const defs = svgEl('defs', {}, page);
    const pat = svgEl('pattern', { id: uid + '-scan', width: 4, height: 4, patternUnits: 'userSpaceOnUse' }, defs);
    svgEl('rect', { x: 0, y: 0, width: 4, height: 1, fill: '#c9fbf8' }, pat);
    const sweepG = svgEl('linearGradient', { id: uid + '-sweep', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    [[0, 0], [0.75, 0.45], [0.95, 1], [1, 0]].forEach(([o, a]) => svgEl('stop', { offset: o, 'stop-color': GV_AQUA, 'stop-opacity': a }, sweepG));
    const hole = svgEl('radialGradient', { id: uid + '-hole' }, defs);
    [[0, 1], [0.6, 1], [1, 0]].forEach(([o, a]) => svgEl('stop', { offset: o, 'stop-color': '#000', 'stop-opacity': a }, hole));
    const mask = svgEl('mask', { id: uid + '-mask', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: vw, height: vh }, defs);
    svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: '#fff' }, mask);
    svgEl('circle', { cx: box.left + box.width / 2, cy: box.top + box.height * 120 / 545, r: box.width * 0.62, fill: `url(#${uid}-hole)` }, mask);
    const g = svgEl('g', {}, page), tinted = svgEl('g', { mask: `url(#${uid}-mask)` }, g);
    const fadeIn = (node, delay, dur, to) => keep(node.animate([{ opacity: 0 }, { opacity: to }], { delay, duration: dur, easing: 'ease-out', fill: 'both' }));
    fadeIn(svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: GV_AQUA, opacity: 0 }, tinted), 0, 400, 0.12);
    fadeIn(svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: `url(#${uid}-scan)`, opacity: 0 }, tinted), 100, 400, 0.22);
    let ticks = '';
    for (let y = 12; y < vh; y += 24) { const l = (y / 24) % 4 < 1 ? 14 : 7; ticks += `M0 ${y} H${l} M${vw} ${y} H${vw - l} `; }
    for (let x = 12; x < vw; x += 24) { const l = (x / 24) % 4 < 1 ? 14 : 7; ticks += `M${x} 0 V${l} M${x} ${vh} V${vh - l} `; }
    fadeIn(svgEl('path', { d: ticks, stroke: '#c9fbf8', 'stroke-width': 1.2, fill: 'none', opacity: 0 }, g), 250, 400, 0.75);
    // the two lens rims, stretched to the window
    const lenses = 'M50 66 L112 110 Q108 136 90 137 L57 129 Q43 125 40 110 L35 79 Z M190 66 L128 110 Q132 136 150 137 L183 129 Q197 125 200 110 L205 79 Z';
    const sx = vw * 0.98 / 170, sy = vh * 0.92 / 71;
    const lensWrap = svgEl('g', {}, g);
    lensWrap.style.transformBox = 'view-box'; lensWrap.style.transformOrigin = `${vw / 2}px ${vh / 2}px`;
    const lensG = svgEl('g', { transform: `translate(${(vw / 2 - 120 * sx).toFixed(1)} ${(vh / 2 - 101.5 * sy).toFixed(1)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)})` }, lensWrap);
    const glow = svgEl('path', { d: lenses, fill: 'none', stroke: GV_AQUA, 'stroke-width': 14, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, lensG);
    glow.style.filter = 'blur(6px)';
    const rim = svgEl('path', { d: lenses, fill: 'none', stroke: '#d6fffc', 'stroke-width': 4, 'vector-effect': 'non-scaling-stroke', pathLength: 1,
      'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, lensG);
    keep(rim.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { delay: 120, duration: 750, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'both' }));
    fadeIn(glow, 500, 400, 0.45);
    // the scan line runs down the page
    const band = svgEl('rect', { x: 0, y: -70, width: vw, height: 70, fill: `url(#${uid}-sweep)`, opacity: 0 }, g);
    keep(band.animate([{ opacity: 0, transform: 'translateY(0px)' }, { opacity: 1, transform: `translateY(${(vh * 0.1).toFixed(0)}px)`, offset: 0.1 },
      { opacity: 1, transform: `translateY(${(vh + 70).toFixed(0)}px)` }], { delay: 350, duration: 900, easing: 'ease-in-out', fill: 'both' }));
    // the brackets: from the window's corners onto the key's bow
    const k0 = { x: box.left - 8, y: box.top + box.height * 6 / 545 - 8 }, k1 = { x: box.left + box.width + 8, y: box.top + box.height * 258 / 545 + 8 };
    const L = gvClamp(box.width * 0.18, 10, 26);
    const lock = svgEl('g', {}, g);
    [[0, 0, k0.x, k0.y, 1, 1], [vw, 0, k1.x, k0.y, -1, 1], [vw, vh, k1.x, k1.y, -1, -1], [0, vh, k0.x, k1.y, 1, -1]].forEach(([fx, fy, tx2, ty2, dx, dy]) => {
      const b = svgEl('path', { d: `M0 ${dy * L} V0 H${dx * L}`, stroke: GV_AQUA, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'square' }, lock);
      keep(b.animate([{ opacity: 0, transform: `translate(${fx}px, ${fy}px)` }, { opacity: 1, transform: `translate(${fx}px, ${fy}px)`, offset: 0.12 },
        { opacity: 1, transform: `translate(${tx2.toFixed(1)}px, ${ty2.toFixed(1)}px)` }], { delay: 450, duration: 850, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' }));
    });
    const [cx, cy] = [box.left + box.width / 2, box.top + box.height * 120 / 545], cr = gvClamp(box.width * 0.2, 12, 34);
    const cross = svgEl('g', {}, lock);
    svgEl('circle', { cx, cy, r: cr, stroke: GV_AQUA, 'stroke-width': 2, fill: 'none' }, cross);
    svgEl('path', { d: `M${cx - cr * 1.6} ${cy} H${cx - cr * 0.5} M${cx + cr * 0.5} ${cy} H${cx + cr * 1.6} M${cx} ${cy - cr * 1.6} V${cy - cr * 0.5} M${cx} ${cy + cr * 0.5} V${cy + cr * 1.6}`,
      stroke: GV_AQUA, 'stroke-width': 2, fill: 'none' }, cross);
    cross.style.transformBox = 'fill-box'; cross.style.transformOrigin = 'center';
    keep(cross.animate([{ opacity: 0, transform: 'scale(2.4) rotate(-90deg)' }, { opacity: 1, transform: 'scale(1) rotate(0deg)' }], { delay: T.visor - 100, duration: 500, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' }));
    // lock: the brackets and the cross blink white
    keep(lock.animate([{ opacity: 1 }, { opacity: 0.2, offset: 0.2 }, { opacity: 1, offset: 0.4 }, { opacity: 0.2, offset: 0.6 }, { opacity: 1 }],
      { delay: T.visor + 350, duration: 500, fill: 'none' }));
    return {
      lift() {
        keep(lensWrap.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }], { duration: 700, easing: 'ease-in', fill: 'forwards' }));
        keep(g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease-in', fill: 'forwards' }));
      },
    };
  }

  // The goggles latch onto the key: a line rises from each lit mark, the five colours trace the lens rims and pull
  // together into the gold frame, the aqua lenses lock in with a click, a reflection sweeps across them, both lenses
  // throw long aqua beams past the rim and the visor shape echoes outward.
  function gvKeyGoggles(overlay, face, marks, keep) {
    const lenses = 'M50 66 L112 110 Q108 136 90 137 L57 129 Q43 125 40 110 L35 79 Z M190 66 L128 110 Q132 136 150 137 L183 129 Q197 125 200 110 L205 79 Z';
    const visor = 'M60 72 C74 82 81 88 90 95 C101 104 111 112 120 118 C127 113 135 107 143 101 C148 97 153 92 158 88 C163 84 168 80 171 78 C174 76 177 74 179 73';
    const local = [];
    const add = a => (local.push(a), keep(a));
    const RISE = 280, TRACE = 520, LATCH = RISE + TRACE, HOLD = 1000;
    GV_TEAM.forEach((m, i) => {
      const x = marks[i] && marks[i].cx ? marks[i].cx.baseVal.value : 76 + 22 * i;
      const up = svgEl('path', { d: `M${x} 174 L${x} 136`, stroke: m.glow, 'stroke-width': 3, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, overlay);
      add(up.animate([{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: 0.5 }, { strokeDashoffset: -1, opacity: 0 }], { duration: RISE * 1.6, easing: 'ease-in-out', fill: 'forwards' }));
      const tracer = svgEl('path', { d: lenses, fill: 'none', stroke: m.glow, 'stroke-width': 4, 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, overlay);
      const off = `translate(${(i - 2) * 2}px, ${(i - 2) * 3}px)`;
      tracer.style.transform = off;
      add(tracer.animate([{ strokeDashoffset: 1, transform: off, stroke: m.glow }, { strokeDashoffset: 0, transform: off, stroke: m.glow, offset: 0.78 },
        { strokeDashoffset: 0, transform: 'translate(0px, 0px)', stroke: '#ffe292' }], { delay: RISE, duration: TRACE, easing: 'cubic-bezier(.4,0,.4,1)', fill: 'both' }));
      add(tracer.animate([{ opacity: 1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { delay: LATCH, duration: HOLD, fill: 'forwards' }));
    });
    const brow = svgEl('path', { d: visor, fill: 'none', stroke: '#ffd05b', 'stroke-width': 9, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, overlay);
    add(brow.animate([{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: 0.25 }, { strokeDashoffset: 0, opacity: 1, offset: 0.85 }, { strokeDashoffset: 0, opacity: 0 }],
      { delay: LATCH - 200, duration: HOLD + 200, easing: 'ease-out', fill: 'both' }));
    const goggles = svgEl('g', {}, overlay);
    svgEl('path', { d: 'M35 86 L10 75 M205 86 L230 75 M106 112 Q120 101 134 112', fill: 'none', stroke: '#ffe292', 'stroke-width': 8 }, goggles);
    svgEl('path', { d: lenses, fill: '#41c6cd', stroke: '#ffe292', 'stroke-width': 5 }, goggles);
    const idEl = face.querySelector && face.querySelector('[id]');
    const clipId = (idEl ? idEl.id : gvId('gvk')) + '-goggle-glass';
    const glass = svgEl('clipPath', { id: clipId }, svgEl('defs', {}, goggles));
    svgEl('path', { d: lenses }, glass);
    const reflection = svgEl('path', { d: 'M12 62 L32 62 L2 143 H-18 Z', fill: '#ecffff' }, svgEl('g', { 'clip-path': `url(#${clipId})` }, goggles));
    add(reflection.animate([{ transform: 'translateX(0px)' }, { transform: 'translateX(225px)' }], { delay: LATCH + 170, duration: 380, easing: 'ease-in-out', fill: 'both' }));
    goggles.style.transformBox = 'view-box'; goggles.style.transformOrigin = '120px 100px';
    add(goggles.animate([{ opacity: 0, transform: 'scale(1.14)' }, { opacity: 1, transform: 'scale(1)', offset: 0.1 }, { opacity: 1, transform: 'scale(1)', offset: 0.85 },
      { opacity: 0, transform: 'scale(1)' }], { delay: LATCH, duration: HOLD, easing: 'ease-out', fill: 'both' }));
    const click = svgEl('circle', { cx: 120, cy: 104, r: 16, fill: 'none', stroke: '#ffffff', 'stroke-width': 4 }, overlay);
    click.style.transformBox = 'fill-box'; click.style.transformOrigin = 'center';
    add(click.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(.6)', offset: 0.2 }, { opacity: 0, transform: 'scale(2.4)' }],
      { delay: LATCH, duration: 300, easing: 'ease-out', fill: 'both' }));
    [[78, 112, -1], [162, 112, 1]].forEach(([x, y, side]) => {
      const beam = svgEl('g', {}, overlay);
      const far = x + side * 260;
      svgEl('path', { d: `M${x} ${y - 14} L${far} ${y - 70} L${far} ${y + 30} L${x} ${y + 14} Z`, fill: GV_AQUA, opacity: 0.55 }, beam);
      svgEl('path', { d: `M${x} ${y - 5} L${far} ${y - 26} L${far} ${y - 6} L${x} ${y + 5} Z`, fill: '#f3ffff' }, beam);
      svgEl('path', { d: `M${x - 16} ${y} L${x} ${y - 3} L${x + 16} ${y} L${x} ${y + 3} Z M${x} ${y - 16} L${x + 3} ${y} L${x} ${y + 16} L${x - 3} ${y} Z`, fill: '#ffffff' }, beam);
      beam.style.transformBox = 'view-box'; beam.style.transformOrigin = `${x}px ${y}px`;
      add(beam.animate([{ opacity: 0, transform: 'scaleX(.1)' }, { opacity: 1, transform: 'scaleX(1)', offset: 0.3 }, { opacity: 0, transform: 'scaleX(1.1)' }],
        { delay: LATCH + 100, duration: 520, easing: 'ease-out', fill: 'both' }));
    });
    ['#fff1af', GV_AQUA].forEach((stroke, index) => {
      const echo = svgEl('path', { d: visor, fill: 'none', stroke, 'stroke-width': 8, 'stroke-linejoin': 'round' }, overlay);
      echo.style.transformOrigin = '120px 98px';
      add(echo.animate([{ opacity: 0, transform: 'scale(.95)' }, { opacity: 1, transform: 'scale(1.12)', offset: 0.14 }, { opacity: 0, transform: 'scale(3.3,2.4)' }],
        { delay: LATCH + 60 + index * 90, duration: 380, easing: 'ease-out', fill: 'both' }));
    });
    return Promise.allSettled(local.map(a => a.finished));
  }

  // Goggle-V's flight (Axel's picks, 2026-12-12: "Launch bay", "Team relay" and "Gem trail"). The bench opens like a
  // launch pad: hazard stripes, the hatch slides open on a glowing pit, a row of lamps lights in the five colours and
  // steam vents, and the leg frame rockets straight up on a jet flame. Then the team passes it along: the rope catches
  // it and swings it over, the clubs bat it up and on, it flies through the hoop, bounces off the ball on the bay
  // floor, and the ribbon takes it through a loop and into the robot. All the way it leaves a trail of faceted gems
  // in the five gem colours and a thin band of their light. Stage pixels; the apparatus wait in place from the start.
  let gvRelay = null;   // the relay's stations, handed from the cue to the route and the trail
  function gvRelayGeo(start, slot, stageH, stageW, ph = 40) {
    const dir = slot.x >= start.x ? 1 : -1;
    const SW = stageW || Math.max(start.x, slot.x) + 220, SH = stageH || slot.y + 220;
    const W = Math.max(180, Math.abs(slot.x - start.x));
    ph = gvClamp(ph, 18, SH * 0.2);
    // the routine is laid out with the bench on the left; F flips a point to the real side
    const F = q => ({ x: dir > 0 ? q.x : SW - q.x, y: q.y });
    const S = F(start), L = F(slot), top = 20, hi = top + ph * 0.55;
    const floorY = Math.max(slot.y + 40, SH * 0.9);
    const pts = [], mark = {};
    let spin = 0;
    // each point carries w (pace: > 1 lingers, < 1 snaps) and r (the part's spin, already flipped for the side)
    const push = (q, w, r) => { if (typeof r === 'number') spin = r; const o = F(q); pts.push({ x: o.x, y: o.y, w, r: spin * dir }); };
    const lerp = (a, b, u) => a + (b - a) * u;
    const curve = (a, b, c, d, n, wf, r0, r1) => {   // cubic Bezier from a to d; wf(u) gives each point's pace
      for (let k = 1; k <= n; k++) {
        const u = k / n, v = 1 - u;
        push({ x: v * v * v * a.x + 3 * v * v * u * b.x + 3 * v * u * u * c.x + u * u * u * d.x,
          y: v * v * v * a.y + 3 * v * v * u * b.y + 3 * v * u * u * c.y + u * u * u * d.y }, wf(u), lerp(r0, r1, u));
      }
    };
    const hold = (q, units) => push(q, units / 0.5, spin);   // a pause where the part stands
    const last = () => { const q = pts[pts.length - 1]; return F({ x: q.x, y: q.y }); };
    // wider floor (Axel's pick): the stations spread over the whole stage, rope by the bench, clubs high in the
    // middle, the hoop up on the far side, the ball on the far floor, the ribbon over the slot
    // 1. launch: straight up off the pad, fast
    let R = gvClamp(Math.min(SH * 0.24, SW * 0.2), 46, Math.max(46, (SH - 2 * ph - 60) / 2));
    R = Math.max(40, Math.min(R, (floorY - ph * 0.8 - hi) / 2));
    const T0 = 50 * Math.PI / 180;
    const A = { x: Math.max(R + 30, S.x + R * Math.sin(T0)), y: hi + R };
    const onRope = th => ({ x: A.x + R * Math.sin(th), y: A.y + R * Math.cos(th) });
    const p1 = onRope(-T0);
    for (let k = 1; k <= 8; k++) push({ x: lerp(S.x, p1.x, k / 8), y: lerp(S.y, p1.y, k / 8) }, 0.5, 0);
    mark.launch = pts.length - 1;
    // 2. rope: a giant swing, one and a quarter turns round the hook, slow over the top and fast through the bottom;
    // the part turns with the rope, and over the last quarter the rope wraps round it
    mark.swing0 = pts.length;
    for (let deg = -40; deg <= 400; deg += 10) {
      const th = deg * Math.PI / 180, up = Math.pow((1 - Math.cos(th)) / 2, 1.5);
      push(onRope(th), 0.5 + 1.5 * up, deg + 50);
      if (deg === 300) mark.wrap0 = pts.length - 1;
    }
    mark.swing1 = pts.length - 1;
    const rel = last();
    // 3. clubs: let go, it spins out of the wrap up to the clubs; the first club bats it back to an upside-down hang,
    // it drops back, and the second club bats it on
    const C1 = { x: gvClamp(SW * 0.6, A.x + R * 0.8, SW - 140), y: Math.max(hi + 44, top + 60) };
    curve(rel, { x: lerp(rel.x, C1.x, 0.2), y: rel.y - 90 }, { x: C1.x - 40, y: C1.y - 30 }, C1, 12, u => 0.45 + 0.35 * u, 450, 1080);
    mark.clubs = pts.length - 1;
    const P1 = { x: C1.x - 52, y: Math.max(hi, C1.y - 42) };
    curve(C1, { x: C1.x - 12, y: C1.y - 34 }, { x: P1.x + 14, y: P1.y }, P1, 7, u => 0.6 + 3 * u * u, 1080, 900);
    hold(P1, 130);
    curve(P1, { x: P1.x + 14, y: P1.y }, { x: C1.x - 12, y: C1.y - 34 }, C1, 7, u => 3.2 - 2.7 * u, 900, 720);
    mark.clubs2 = pts.length - 1;
    // 4. hoop: batted high over the robot, it dives head first through the hoop; the hoop catches it and spins round
    // it while the part somersaults through a loop, then it shoots out through the hoop again
    const RL = gvClamp(ph * 0.9, 30, 64);
    const H = { x: gvClamp(SW - 30 - 2 * RL - ph * 0.4, C1.x + 70, SW - 2 * RL - 20), y: Math.max(hi + RL, SH * 0.36) };
    curve(C1, { x: C1.x + 50, y: C1.y - 70 }, { x: H.x, y: Math.max(top, H.y - 120) }, H, 13, u => u < 0.5 ? 0.6 + 2 * u : 1.6 - 2.2 * (u - 0.5), 720, 900);
    mark.hoop = pts.length - 1;
    for (let k = 1; k <= 24; k++) {
      const ph2 = Math.PI - 2 * Math.PI * k / 24;
      push({ x: H.x + RL + RL * Math.cos(ph2), y: H.y + RL * Math.sin(ph2) * 1.05 }, 0.6 + 1.6 * Math.pow((1 - Math.sin(ph2)) / 2, 2), 900 - 360 * k / 24);
    }
    mark.hoopOut = pts.length - 1;
    // 5. ball: down onto the ball on the far floor, the ball squashes, then carries it up on the bounce; a hang at
    // the top and the part springs off with a spin
    const s = gvClamp(Math.max(W * 0.06, ph * 0.35), 14, 30), ballR = s * 1.2 * 0.72, ballY = floorY - ballR;
    const bx = Math.min(SW - 30 - ballR * 1.6, H.x + RL * 1.5);
    const BC = { x: bx, y: ballY - ballR - ph * 0.9 };
    curve(H, { x: H.x, y: H.y + 70 }, { x: bx, y: BC.y - 70 }, BC, 10, () => 0.45, 540, 360);
    mark.ball = pts.length - 1;
    const dip = { x: bx, y: BC.y + ballR * 0.55 };
    for (let k = 1; k <= 3; k++) push({ x: bx, y: lerp(BC.y, dip.y, k / 3) }, 1.6, 360);
    for (let k = 1; k <= 3; k++) push({ x: bx, y: lerp(dip.y, BC.y, k / 3) }, 0.9, 360);
    const CA = { x: bx - 8, y: Math.max(hi + 10, BC.y - Math.max(110, (BC.y - hi) * 0.6)) };
    curve(BC, { x: bx, y: BC.y - 50 }, { x: CA.x, y: CA.y + 30 }, CA, 10, u => 0.6 + 2.6 * u * u, 360, 360);
    hold(CA, 150);
    mark.carry1 = pts.length - 1;
    // 6. ribbon: it springs off into the ribbon, which spirals it in, tightening and speeding up, and snaps it down
    // into the slot
    const So = gvClamp(ph * 1.0, 40, 80), Si = gvClamp(ph * 0.3, 14, 26);
    const Sc = { x: L.x, y: Math.max(hi + So, L.y - Si - ph * 0.6) };
    const S0 = { x: Sc.x + So, y: Sc.y };
    curve(CA, { x: CA.x + 10, y: CA.y - 60 }, { x: S0.x + 30, y: S0.y + 40 }, S0, 10, u => 0.5 + 0.6 * u, 360, -180);
    mark.ribbon = pts.length - 1;
    for (let k = 1; k <= 32; k++) {
      const u = k / 32, a = -u * 1.75 * 2 * Math.PI, rr = lerp(So, Si, u);
      push({ x: Sc.x + rr * Math.cos(a), y: Sc.y + rr * Math.sin(a) }, 1.25 - 0.85 * u, -180 - 630 * u);
    }
    mark.loop1 = pts.length - 1;
    const e = last();
    for (let k = 1; k <= 5; k++) push({ x: lerp(e.x, L.x, k / 5), y: lerp(e.y, L.y, k / 5) }, 0.4, -810 + 90 * k / 5);
    pts.pop(); // the flight adds the slot itself
    // when the part reaches each point, as a share of the flight (the same sums the flight makes)
    const full = [start, ...pts, slot], cost = [0];
    for (let i = 1; i < full.length; i++) {
      const w = typeof full[i].w === 'number' && full[i].w > 0 ? full[i].w : 1;
      cost.push(cost[i - 1] + (Math.hypot(full[i].x - full[i - 1].x, full[i].y - full[i - 1].y) + 0.5) * w);
    }
    const tm = cost.map(c => c / (cost[cost.length - 1] || 1));
    const hr = Math.max(s * 1.7, ph * 1.1);
    return { pts, mark, tm, start, slot, anchor: F(A), r: R, clubs: F(C1), hoop: F(H), hr, RL, ball: F({ x: bx, y: BC.y }), ballY, ballR,
      floor: floorY, lc: F(Sc), loopR: So, s, dir, W, ph };
  }
  async function gvLaunchCue({ robot, bbox, stage, start, slot }) {
    gvRelay = null;
    if (typeof document === 'undefined' || !stage || !start || !slot) return;
    const sr = stage.getBoundingClientRect();
    // the workpiece's half height on the bench, worked out the way the install fits it there
    let half = 0;
    try {
      const tray = document.getElementById && document.getElementById('tray'), m = robot && robot.getScreenCTM && robot.getScreenCTM();
      if (tray && m && bbox) {
        const tb = tray.getBoundingClientRect(), sc = Math.hypot(m.a, m.b) || 1;
        const fit = Math.min(1, 0.86 * tb.width / (bbox.width * sc), 0.8 * tb.height / (bbox.height * sc));
        if (fit > 0) half = bbox.height * sc * fit / 2;
      }
    } catch (e) { /* keep the default */ }
    const geo = gvRelayGeo(start, slot, sr.height, sr.width, half > 0 ? half : 40);
    const mk = z => {
      const l = svgEl('svg', { 'aria-hidden': 'true' });
      l.style.cssText = `position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:${z}`;
      stage.appendChild(l);
      return l;
    };
    const back = mk(4), front = mk(6), uid = gvId('gvf'), s = geo.s;
    gvRelay = { geo, back, front, stations: {} };
    const defs = svgEl('defs', {}, back);
    const pat = svgEl('pattern', { id: uid + '-hz', width: 10, height: 10, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
    svgEl('rect', { x: 0, y: 0, width: 10, height: 10, fill: '#1b1b1b' }, pat);
    svgEl('rect', { x: 0, y: 0, width: 5, height: 10, fill: '#f2c230' }, pat);
    const pitG = svgEl('radialGradient', { id: uid + '-pit' }, defs);
    [[0, '#fff3c4', 1], [0.4, '#ff9a3c', 0.9], [1, '#7a1d0b', 0]].forEach(([o, c, a]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, pitG));
    const anims = [], keep = a => (anims.push(a), a);
    const idle = gvRelay.idle = {};
    // colour flares (Axel's pick): a wash of light in each member's colour, centred on their station, lit as the
    // part passes; screen-blended over the whole stage so the bay and the robot pick up the colour
    const fl = svgEl('g', {}, front);
    fl.style.mixBlendMode = 'screen';
    const FR = Math.max(sr.width, sr.height) * 0.85;
    const flareAt = (name, x, y, m, core) => {
      const id = `${uid}-fl-${name}`;
      const gr = svgEl('radialGradient', { id, gradientUnits: 'userSpaceOnUse', cx: x, cy: y, r: FR }, defs);
      [[0, core || '#ffffff', 0.6], [0.07, m.glow, 0.62], [0.38, m.colour, 0.3], [1, m.colour, 0]]
        .forEach(([o, c, a]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, gr));
      return svgEl('rect', { x: -40, y: -40, width: sr.width + 80, height: sr.height + 80, fill: `url(#${id})`, opacity: 0 }, fl);
    };
    const clubsAt = { x: geo.clubs.x + geo.dir * s * 0.6, y: geo.clubs.y - s * 0.4 };
    gvRelay.clubsAt = clubsAt;
    gvRelay.flares = {
      rope: flareAt('rope', geo.anchor.x, geo.anchor.y + geo.r * 0.7, GV_TEAM[0]),
      clubs: flareAt('clubs', clubsAt.x, clubsAt.y, GV_TEAM[1]),
      hoop: flareAt('hoop', geo.hoop.x, geo.hoop.y, GV_TEAM[2]),
      ball: flareAt('ball', geo.ball.x, geo.ballY, GV_TEAM[3]),
      ribbon: flareAt('ribbon', geo.lc.x, geo.lc.y, GV_TEAM[4]),
    };
    // the launch pad, under the workpiece's feet
    const px = start.x, py = start.y + (half > 0 ? 14 + half + 4 : 30), pw = gvClamp(geo.W * 0.3, 70, 130);
    const CD = 700, STEP = 260, BLAST = 2150;   // the countdown starts, each lamp after the last, the blast
    const pad = svgEl('g', {}, back);
    gvRelay.pad = pad;
    const frame = svgEl('rect', { x: px - pw / 2 - 6, y: py - 8, width: pw + 12, height: 16, rx: 2, fill: `url(#${uid}-hz)`, opacity: 0 }, pad);
    keep(frame.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, fill: 'both' }));
    const pit = svgEl('ellipse', { cx: px, cy: py, rx: pw / 2, ry: 6, fill: `url(#${uid}-pit)`, opacity: 0 }, pad);
    keep(pit.animate([{ opacity: 0 }, { opacity: 0.6, offset: 0.25 }, { opacity: 0.4, offset: 0.5 }, { opacity: 0.8, offset: 0.8 }, { opacity: 1 }],
      { delay: 350, duration: BLAST - 350, fill: 'both' }));
    [-1, 1].forEach(side => {
      const door = svgEl('rect', { x: side < 0 ? px - pw / 2 : px, y: py - 5, width: pw / 2, height: 10, fill: '#5d646b', stroke: '#2b3035', 'stroke-width': 1 }, pad);
      keep(door.animate([{ transform: 'translateX(0px)' }, { transform: `translateX(${side * pw / 2}px)` }], { delay: 300, duration: 450, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' }));
    });
    // the countdown (Axel's pick, "Launch blast"): the five lamps light one after another in the member colours,
    // each with a ping, while the pad shakes harder and steam leaks out; then they all flash white
    GV_TEAM.forEach((m, i) => {
      const lx = px - pw * 0.36 + i * pw * 0.18, ly = py + 16, t = CD + i * STEP;
      const lamp = svgEl('circle', { cx: lx, cy: ly, r: 3.6, fill: m.glow, opacity: 0 }, pad);
      keep(lamp.animate([{ opacity: 0 }, { opacity: 1 }], { delay: t, duration: 80, fill: 'both' }));
      const ping = svgEl('circle', { cx: lx, cy: ly, r: 3.6, fill: 'none', stroke: m.glow, 'stroke-width': 1.6, opacity: 0 }, pad);
      ping.style.transformBox = 'fill-box'; ping.style.transformOrigin = 'center';
      keep(ping.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(3.4)' }], { delay: t, duration: 380, easing: 'ease-out', fill: 'forwards' }));
      const white = svgEl('circle', { cx: lx, cy: ly, r: 4.2, fill: '#ffffff', opacity: 0 }, pad);
      keep(white.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0.2, offset: 0.45 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }],
        { delay: BLAST - 230, duration: 420, fill: 'both' }));
    });
    const shake = [];
    for (let k = 0; k <= 30; k++) {
      const u = k / 30, amp = 0.4 + u * u * 3.2;
      shake.push({ transform: `translate(${((Math.random() - 0.5) * 2 * amp).toFixed(2)}px, ${((Math.random() - 0.5) * amp).toFixed(2)}px)`, offset: u });
    }
    shake[0].transform = shake[30].transform = 'translate(0px, 0px)';
    keep(pad.animate(shake, { delay: CD + 200, duration: BLAST - CD - 200, fill: 'none' }));
    const puff = (x, y, r0, dx, dy, delay, dur, colour, blur) => {
      const c = svgEl('circle', { cx: x, cy: y, r: r0, fill: colour || '#dfe6ea', opacity: 0 }, pad);
      c.style.filter = `blur(${blur || 3}px)`;
      keep(c.animate([{ opacity: 0, transform: 'translate(0px, 0px) scale(.6)' }, { opacity: 0.75, offset: 0.18 },
        { opacity: 0, transform: `translate(${dx.toFixed(0)}px, ${dy.toFixed(0)}px) scale(2)` }], { delay, duration: dur, easing: 'ease-out', fill: 'both' }));
    };
    for (let k = 0; k < 16; k++) {
      const side = k % 2 ? 1 : -1, u = k / 15;
      puff(px + side * (pw / 2 + 4), py - 2, 3 + u * 6 + Math.random() * 3, side * (8 + u * 26 + Math.random() * 14), -12 - u * 26 - Math.random() * 16,
        800 + k * 85, 620, '#dfe6ea', 2.5);
    }
    // the blast: an ignition flash, two shock rings along the bench, a column of fire, billows of steam and sparks,
    // and the stage lights orange for a moment
    const ign = svgEl('radialGradient', { id: uid + '-ign' }, defs);
    [[0, '#ffffff', 1], [0.3, '#fff0b0', 1], [0.65, '#ff9a3c', 0.8], [1, '#ff5a1f', 0]].forEach(([o, c, a]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, ign));
    const flash = svgEl('circle', { cx: px, cy: py - 6, r: pw * 0.45, fill: `url(#${uid}-ign)`, opacity: 0 }, front);
    flash.style.transformBox = 'fill-box'; flash.style.transformOrigin = 'center';
    keep(flash.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.3)', offset: 0.18 }, { opacity: 0, transform: 'scale(2.8)' }],
      { delay: BLAST, duration: 560, easing: 'ease-out', fill: 'both' }));
    ['#fff3c4', '#ff9a3c'].forEach((stroke, k) => {
      const ring = svgEl('ellipse', { cx: px, cy: py, rx: pw * 0.5, ry: 7, fill: 'none', stroke, 'stroke-width': 4 - k, opacity: 0 }, front);
      ring.style.transformBox = 'fill-box'; ring.style.transformOrigin = 'center';
      keep(ring.animate([{ opacity: 1, transform: 'scale(.6)' }, { opacity: 0, transform: 'scale(3.6, 2.4)' }], { delay: BLAST + k * 90, duration: 640, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'forwards' }));
    });
    const colH = gvClamp(start.y - 10, 60, 200);
    const column = svgEl('g', { opacity: 0 }, back);
    svgEl('path', { d: `M${px - pw * 0.24} ${py} Q${px - pw * 0.1} ${py - colH * 0.6} ${px} ${py - colH} Q${px + pw * 0.1} ${py - colH * 0.6} ${px + pw * 0.24} ${py} Z`, fill: '#ff9a3c' }, column);
    svgEl('path', { d: `M${px - pw * 0.1} ${py} Q${px} ${py - colH * 0.5} ${px} ${py - colH * 0.8} Q${px} ${py - colH * 0.5} ${px + pw * 0.1} ${py} Z`, fill: '#fff4cf' }, column);
    column.style.filter = 'blur(1.5px)';
    column.style.transformBox = 'view-box'; column.style.transformOrigin = `${px}px ${py}px`;
    keep(column.animate([{ opacity: 0, transform: 'scale(.6, 0)' }, { opacity: 1, transform: 'scale(1, 1)', offset: 0.2 }, { opacity: 0.8, transform: 'scale(.8, .9)', offset: 0.55 },
      { opacity: 0, transform: 'scale(.4, .7)' }], { delay: BLAST, duration: 600, easing: 'ease-out', fill: 'both' }));
    for (let k = 0; k < 18; k++) {
      const side = k % 2 ? 1 : -1;
      puff(px + side * (pw * 0.3 + Math.random() * pw * 0.2), py - 4, 7 + Math.random() * 9, side * (30 + Math.random() * 70), -8 - Math.random() * 46,
        BLAST + k * 14, 900 + Math.random() * 300, k % 3 ? '#e9eef1' : '#ffd9a8', 4);
    }
    for (let k = 0; k < 22; k++) {
      const a = -Math.PI * (0.08 + Math.random() * 0.84), d = 40 + Math.random() * 80;
      const sp = svgEl('circle', { cx: px, cy: py - 4, r: 1.4 + Math.random() * 1.8, fill: k % 3 ? '#ffcf6a' : '#ffffff', opacity: 0 }, front);
      keep(sp.animate([{ opacity: 1, transform: 'translate(0px, 0px)' }, { opacity: 0, transform: `translate(${(Math.cos(a) * d).toFixed(1)}px, ${(Math.sin(a) * d + 30).toFixed(1)}px)` }],
        { delay: BLAST + Math.random() * 60, duration: 520 + Math.random() * 260, easing: 'cubic-bezier(.2,.7,.5,1)', fill: 'forwards' }));
    }
    const glow = svgEl('rect', { x: -40, y: -40, width: sr.width + 80, height: sr.height + 80, fill: '#ff9a3c', opacity: 0 }, fl);
    keep(glow.animate([{ opacity: 0 }, { opacity: 0.32, offset: 0.12 }, { opacity: 0 }], { delay: BLAST, duration: 600, easing: 'ease-out', fill: 'both' }));

    // the apparatus wait at their stations, already performing (Axel: "have the routine as it passes a bit more
    // animated"). Each idle loop carries its station's position in its keyframes, so nothing depends on a parent's
    // transform; the trail pauses a loop where it stands and takes over when the part arrives.
    const st = gvRelay.stations, team = GV_TEAM;
    const appear = (node, delay) => keep(node.animate([{ opacity: 0 }, { opacity: 1 }], { delay, duration: 400, easing: 'ease-out', fill: 'both' }));
    const at = (x, y, rest = '') => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)${rest ? ' ' + rest : ''}`;
    // rope: a hook in the air and the rope hanging from it, swinging
    const ax = geo.anchor.x, ay = geo.anchor.y;
    st.rope = svgEl('g', { opacity: 0, fill: 'none' }, back);
    svgEl('circle', { cx: ax, cy: ay, r: 3.5, stroke: '#f4f4f4', 'stroke-width': 1.6 }, st.rope);
    st.ropeSwing = svgEl('g', {}, st.rope);
    st.ropeLine = svgEl('path', { d: `M${ax} ${ay} Q${ax + 6} ${ay + geo.r / 2} ${ax} ${ay + geo.r}`,
      stroke: team[0].glow, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, st.ropeSwing);
    st.ropeHandle = svgEl('rect', { x: ax - 2, y: ay + geo.r - 2, width: 4, height: 9, rx: 1.5, fill: '#f4f4f4' }, st.ropeSwing);
    const pivot = a => `translate(${ax.toFixed(1)}px, ${ay.toFixed(1)}px) rotate(${a}deg) translate(${(-ax).toFixed(1)}px, ${(-ay).toFixed(1)}px)`;
    idle.rope = st.ropeSwing.animate([{ transform: pivot(-18) }, { transform: pivot(18) }], { duration: 760, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' });
    appear(st.rope, 200);
    // clubs: juggled in place, tossed up and spun
    st.clubs = svgEl('g', { opacity: 0 }, back);
    st.clubsIdle = svgEl('g', {}, st.clubs);
    st.clubsInner = gvApparatus('clubs', st.clubsIdle, s, team[1]);
    idle.clubs = st.clubsIdle.animate([{ transform: at(clubsAt.x, clubsAt.y, 'rotate(0deg)'), easing: 'cubic-bezier(.2,.6,.4,1)' },
      { transform: at(clubsAt.x, clubsAt.y - s * 1.5, 'rotate(180deg)'), offset: 0.5, easing: 'cubic-bezier(.6,0,.8,.4)' },
      { transform: at(clubsAt.x, clubsAt.y, 'rotate(360deg)') }], { duration: 640, iterations: Infinity });
    appear(st.clubs, 350);
    // hoop: standing edge-on to the flight, its far half behind the part and its near half in front; it rocks and
    // a band of light runs round it as if it were spinning
    const hr = geo.hr, hx = geo.hoop.x, hy = geo.hoop.y;
    st.hoopBack = svgEl('g', { opacity: 0, fill: 'none' }, back);
    st.hoopFront = svgEl('g', { opacity: 0, fill: 'none' }, front);
    [[st.hoopBack, 0], [st.hoopFront, 1]].forEach(([g, sweep]) => {
      const d = `M0 ${-hr} A${hr * 0.45} ${hr} 0 0 ${sweep} 0 ${hr}`;
      svgEl('path', { d, stroke: team[2].glow, 'stroke-width': s * 0.28 }, g);
      const band = svgEl('path', { d, stroke: '#ffffff', 'stroke-width': s * 0.1, 'stroke-dasharray': `${(hr * 0.35).toFixed(1)} ${(hr * 0.55).toFixed(1)}` }, g);
      band.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -hr * 1.8 * (sweep ? 1 : -1) }], { duration: 520, iterations: Infinity, easing: 'linear' });
      idle['hoop' + sweep] = g.animate([{ transform: at(hx, hy, 'rotate(-9deg)') }, { transform: at(hx, hy, 'rotate(9deg)') }],
        { duration: 700, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' });
    });
    appear(st.hoopBack, 500); appear(st.hoopFront, 500);
    // ball: bouncing on the floor, squashing a little each time it lands
    const bs = s * 1.2, bR = geo.ballR, bx = geo.ball.x, by = geo.ballY;
    st.ball = svgEl('g', { opacity: 0 }, back);
    st.ballInner = gvApparatus('ball', st.ball, bs, team[3]);
    idle.ball = st.ball.animate([
      { transform: at(bx, by + bR * 0.18, 'scale(1.18, .82)'), easing: 'ease-out' },
      { transform: at(bx, by, 'scale(.94, 1.06)'), offset: 0.12, easing: 'cubic-bezier(.2,.6,.4,1)' },
      { transform: at(bx, by - s * 1.1, 'scale(1, 1)'), offset: 0.5, easing: 'cubic-bezier(.6,0,.8,.4)' },
      { transform: at(bx, by, 'scale(.96, 1.04)'), offset: 0.94 },
      { transform: at(bx, by + bR * 0.18, 'scale(1.18, .82)') }], { duration: 520, iterations: Infinity });
    appear(st.ball, 650);
    // ribbon: the stick sways by the loop and the ribbon ripples off it
    const rx0 = geo.lc.x + geo.dir * (geo.loopR + s), ry0 = geo.lc.y;
    st.ribbon = svgEl('g', { opacity: 0 }, back);
    const ribbonIdle = svgEl('g', {}, st.ribbon);
    gvApparatus('ribbon', ribbonIdle, s, team[4]);
    let wave = `M${(s * 0.15).toFixed(1)} ${(-s * 0.1).toFixed(1)}`;
    for (let k = 1; k <= 24; k++) wave += ` L${(s * 0.15 + Math.sin(k * 0.9) * s * 0.35).toFixed(1)} ${(-s * 0.1 - k * s * 0.15).toFixed(1)}`;
    const ripple = svgEl('path', { d: wave, fill: 'none', stroke: team[4].glow, 'stroke-width': s * 0.13, 'stroke-linecap': 'round', 'stroke-dasharray': `${(s * 0.9).toFixed(1)} ${(s * 0.35).toFixed(1)}` }, ribbonIdle);
    ripple.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -s * 2.5 }], { duration: 420, iterations: Infinity, easing: 'linear' });
    idle.ribbon = ribbonIdle.animate([{ transform: at(rx0, ry0, 'rotate(-22deg)') }, { transform: at(rx0, ry0, 'rotate(26deg)') }],
      { duration: 480, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' });
    appear(st.ribbon, 800);
    await new Promise(r => setTimeout(r, BLAST + 50));
  }
  function gvRelayRoute({ start, slot, stage }) {
    if (!start || !slot) return [];
    if (!gvRelay) { const sr = stage ? stage.getBoundingClientRect() : { height: 0, width: 0 }; gvRelay = { geo: gvRelayGeo(start, slot, sr.height, sr.width), stations: {} }; }
    return gvRelay.geo.pts;
  }
  function gvRelayTrail({ overlay, pieces, stage }) {
    const relay = gvRelay; gvRelay = null;
    const geo = relay ? relay.geo : null, st = relay ? relay.stations : {};
    const fx = svgEl('g', { 'aria-hidden': 'true', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    overlay.insertBefore(fx, overlay.firstChild ? overlay.firstChild.nextSibling : null);
    const band = GV_TEAM.map(m => svgEl('path', { stroke: m.gem, 'stroke-width': 2, opacity: 0.85 }, fx));
    const flame = svgEl('path', { fill: '#ffb347', opacity: 0 }, fx);
    const core = svgEl('path', { fill: '#fff4cf', opacity: 0 }, fx);
    const gems = svgEl('g', {}, fx);
    const ribbon = svgEl('path', { stroke: GV_TEAM[4].glow, 'stroke-width': 5, opacity: 0 }, fx);
    const fired = {}, history = [];
    let idx = 0, travelled = 0, gemNo = 0, raf = 0, alive = true, hoopRide = 0, ballRide = false;
    const ballAt = { x: geo ? geo.ball.x : 0, y: geo ? geo.ballY : 0 };
    const burst = (x, y, colour, n, spread) => {
      for (let k = 0; k < n; k++) {
        const a = Math.random() * Math.PI * 2, d = spread * (0.5 + Math.random() * 0.8);
        const sp = svgEl('circle', { cx: x, cy: y, r: 1.5 + Math.random() * 2, fill: k % 3 ? colour : '#ffffff' }, fx);
        sp.animate([{ transform: 'translate(0px, 0px)', opacity: 1 }, { transform: `translate(${(Math.cos(a) * d).toFixed(1)}px, ${(Math.sin(a) * d).toFixed(1)}px)`, opacity: 0 }],
          { duration: 380 + Math.random() * 240, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' }).finished.then(() => sp.remove(), () => sp.remove());
      }
    };
    const idle = relay && relay.idle ? relay.idle : {};
    const pauseIdle = name => { const a = idle[name]; if (a && a.playState === 'running') a.pause(); };
    const flareOn = name => {
      const f = relay && relay.flares && relay.flares[name];
      if (f) f.animate([{ opacity: 0 }, { opacity: 1, offset: 0.14 }, { opacity: 0.5, offset: 0.45 }, { opacity: 0 }], { duration: 1100, easing: 'ease-out', fill: 'forwards' });
    };
    const ringAt = (x, y, colour, r0, r1, dur, delay = 0, width = 3) => {
      const c = svgEl('circle', { cx: x, cy: y, r: r0, stroke: colour, 'stroke-width': width, opacity: 0 }, fx);
      c.style.transformBox = 'fill-box'; c.style.transformOrigin = 'center';
      c.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: `scale(${(r1 / r0).toFixed(2)})`, opacity: 0 }], { delay, duration: dur, easing: 'ease-out', fill: 'forwards' })
        .finished.then(() => c.remove(), () => c.remove());
    };
    const star = (x, y, size, colour, delay = 0) => {
      const k = size, q = size * 0.18;
      const c = svgEl('path', { d: `M${x} ${y - k} L${x + q} ${y - q} L${x + k} ${y} L${x + q} ${y + q} L${x} ${y + k} L${x - q} ${y + q} L${x - k} ${y} L${x - q} ${y - q} Z`, fill: colour, opacity: 0 }, fx);
      c.style.transformBox = 'fill-box'; c.style.transformOrigin = 'center';
      c.animate([{ transform: 'scale(.2) rotate(0deg)', opacity: 1 }, { transform: 'scale(1.5) rotate(20deg)', opacity: 1, offset: 0.3 }, { transform: 'scale(.4) rotate(45deg)', opacity: 0 }],
        { delay, duration: 360, easing: 'ease-out', fill: 'forwards' }).finished.then(() => c.remove(), () => c.remove());
    };
    // the apparatus go all out (Axel's pick) and each station flares in its member's colour as the part passes
    const act = (name, p) => {
      if (fired[name] || !geo) return;
      fired[name] = true;
      const s = geo.s, d = geo.dir;
      if (name === 'rope') {
        // the rope catches the part: it stops swinging on its own and grabs on with a flash
        if (idle.rope) idle.rope.cancel();
        flareOn('rope');
        if (p) { burst(p.x, p.y, GV_TEAM[0].glow, 10, s * 1.8); ringAt(p.x, p.y, GV_TEAM[0].glow, s * 0.4, s * 2.4, 420); }
      } else if (name === 'ropeOff' && st.rope) {
        // the rope lets go and cracks like a whip: it lashes out ahead in three quick shapes and snaps at the tip
        const a = geo.anchor, r = geo.r;
        if (st.ropeSwing) st.ropeSwing.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 60, fill: 'forwards' });
        if (p) {
          // the wrap unspools and spins the part out
          [0, 1].forEach(k => {
            const loop = svgEl('ellipse', { cx: p.x, cy: p.y, rx: geo.ph * 0.5, ry: geo.ph * 0.18, stroke: GV_TEAM[0].glow, 'stroke-width': 2.4, opacity: 0 }, fx);
            loop.style.transformBox = 'fill-box'; loop.style.transformOrigin = 'center';
            loop.animate([{ transform: 'scale(1) rotate(0deg)', opacity: 1 }, { transform: `scale(${2.6 + k}) rotate(${d * (90 + k * 60)}deg)`, opacity: 0 }],
              { delay: k * 70, duration: 520, easing: 'ease-out', fill: 'forwards' }).finished.then(() => loop.remove(), () => loop.remove());
          });
          burst(p.x, p.y, GV_TEAM[0].glow, 12, s * 2.2);
        }
        const shapes = [
          `M${a.x} ${a.y} Q${a.x + d * r * 0.3} ${a.y + r * 1.05} ${a.x + d * r * 0.95} ${a.y + r * 0.55}`,
          `M${a.x} ${a.y} C${a.x + d * r * 0.25} ${a.y + r * 0.7} ${a.x + d * r * 0.8} ${a.y - r * 0.2} ${a.x + d * r * 1.25} ${a.y + r * 0.3}`,
          `M${a.x} ${a.y} C${a.x + d * r * 0.5} ${a.y + r * 0.25} ${a.x + d * r * 1.0} ${a.y - r * 0.05} ${a.x + d * r * 1.45} ${a.y + r * 0.05}`];
        shapes.forEach((dd, k) => {
          const w = svgEl('path', { d: dd, fill: 'none', stroke: GV_TEAM[0].glow, 'stroke-width': 2.8, 'stroke-linecap': 'round', opacity: 0 }, st.rope);
          w.animate(k < 2 ? [{ opacity: 1 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }],
            { delay: k * 70, duration: k < 2 ? 70 : 520, fill: k < 2 ? 'none' : 'forwards' });
        });
        const tip = { x: a.x + d * r * 1.45, y: a.y + r * 0.05 };
        star(tip.x, tip.y, s * 1.3, '#ffffff', 150);
        ringAt(tip.x, tip.y, '#ffffff', s * 0.3, s * 2.6, 380, 150, 2.4);
        ringAt(tip.x, tip.y, GV_TEAM[0].glow, s * 0.3, s * 3.6, 520, 190, 2);
        setTimeout(() => { if (alive) burst(tip.x, tip.y, GV_TEAM[0].glow, 14, s * 2.6); }, 150);
        st.rope.animate([{ opacity: 1 }, { opacity: 0 }], { delay: 520, duration: 400, fill: 'forwards' });
      } else if (name === 'clubs' && st.clubsInner) {
        // the first club bats it back: a quick swing at the part, a crack of light, and the juggling goes on
        flareOn('clubs');
        const c = relay.clubsAt || geo.clubs;
        st.clubsInner.style.transformBox = 'fill-box'; st.clubsInner.style.transformOrigin = 'center';
        st.clubsInner.animate([{ transform: 'rotate(0deg) scale(1)' }, { transform: `rotate(${-d * 120}deg) scale(1.35)`, offset: 0.3 },
          { transform: 'rotate(0deg) scale(1)' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.35,1)' });
        burst(geo.clubs.x, geo.clubs.y, GV_TEAM[1].glow, 12, s * 2.2);
        star(geo.clubs.x, geo.clubs.y, s * 0.9, '#ffffff');
        ringAt(c.x, c.y, GV_TEAM[1].glow, s * 0.5, s * 2.6, 420);
      } else if (name === 'clubs2' && st.clubsInner) {
        // the second club bats it on, and the clubs spin like mad, throwing arcs of light round themselves
        pauseIdle('clubs');
        flareOn('clubs');
        const c = relay.clubsAt || geo.clubs;
        st.clubsInner.style.transformBox = 'fill-box'; st.clubsInner.style.transformOrigin = 'center';
        st.clubsInner.animate([{ transform: 'rotate(0deg) scale(1)' }, { transform: `rotate(${-d * 80}deg) scale(1.3)`, offset: 0.14 },
          { transform: `rotate(${d * 1500}deg) scale(1.1)` }], { duration: 1050, easing: 'cubic-bezier(.2,.8,.35,1)', fill: 'forwards' });
        [1.3, 1.75].forEach((k, i) => {
          const arc = svgEl('circle', { cx: c.x, cy: c.y, r: s * k, stroke: i ? '#ffffff' : GV_TEAM[1].glow, 'stroke-width': s * 0.16, 'stroke-dasharray': `${(s * 2.2).toFixed(1)} ${(s * 5).toFixed(1)}`, opacity: 0 }, fx);
          arc.style.transformBox = 'fill-box'; arc.style.transformOrigin = 'center';
          arc.animate([{ transform: 'rotate(0deg)', opacity: 1 }, { transform: `rotate(${d * (720 + i * 180)}deg)`, opacity: 0 }], { duration: 760, easing: 'cubic-bezier(.2,.6,.5,1)', fill: 'both' })
            .finished.then(() => arc.remove(), () => arc.remove());
        });
        burst(geo.clubs.x, geo.clubs.y, GV_TEAM[1].glow, 18, s * 2.8);
        star(geo.clubs.x, geo.clubs.y, s * 1.1, '#ffffff');
        if (st.clubs) st.clubs.animate([{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 1150, fill: 'forwards' });
      } else if (name === 'hoop' && st.hoopFront) {
        // the hoop catches the part as it dives through: a flash and rings, and from here it rides round the part
        if (idle.hoop0) idle.hoop0.cancel();
        if (idle.hoop1) idle.hoop1.cancel();
        flareOn('hoop');
        const hx = geo.hoop.x, hy = geo.hoop.y;
        for (const h of [st.hoopFront, st.hoopBack]) h.animate([{ filter: 'brightness(2.4)' }, { filter: 'brightness(1.2)' }], { duration: 600, fill: 'forwards' });
        ringAt(hx, hy, GV_TEAM[2].glow, geo.hr * 0.8, geo.hr * 3, 600);
        ringAt(hx, hy, '#ffffff', geo.hr * 0.6, geo.hr * 2.2, 460, 60, 2);
        burst(hx, hy, GV_TEAM[2].glow, 18, s * 3);
        hoopRide = performance.now();
      } else if (name === 'hoopOff' && st.hoopFront && p) {
        // the part shoots out through the hoop again and the hoop flips away over and over to nothing
        hoopRide = 0;
        const T = (x, y, sc) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) ${sc}`, ex = p.x + d * s * 4, ey = p.y - s * 3;
        for (const h of [st.hoopFront, st.hoopBack]) {
          h.animate([{ transform: T(p.x, p.y, 'scale(1, 1)') }, { transform: T(p.x + d * s, p.y - s, 'scale(1.35, 1.35)'), offset: 0.15 },
            { transform: T(p.x + d * s * 2, p.y - s * 2, 'scale(-1.3, 1.3)'), offset: 0.33 }, { transform: T(p.x + d * s * 3, p.y - s * 2.6, 'scale(1.2, 1.2)'), offset: 0.55 },
            { transform: T(ex, ey, 'scale(-.4, .4)') }], { duration: 900, easing: 'ease-out', fill: 'forwards' });
          h.animate([{ opacity: 1, filter: 'brightness(2.4)' }, { opacity: 1, filter: 'brightness(1.3)', offset: 0.35 }, { opacity: 1, offset: 0.75 }, { opacity: 0, filter: 'brightness(1)' }],
            { duration: 900, fill: 'forwards' });
        }
        ringAt(p.x, p.y, GV_TEAM[2].glow, geo.hr * 0.6, geo.hr * 2.6, 520);
        star(p.x, p.y, s * 1.1, '#ffffff');
        burst(p.x, p.y, GV_TEAM[2].glow, 14, s * 2.6);
      } else if (name === 'ball' && st.ball) {
        // the part lands on the ball and drives it into the floor: a big squash, a ring of dust and cracks of light;
        // from here the ball carries the part up on the bounce
        if (idle.ball) idle.ball.cancel();
        flareOn('ball');
        const bx = geo.ball.x, floor = geo.ballY + geo.ballR;
        const ring = svgEl('ellipse', { cx: bx, cy: floor, rx: geo.ballR * 1.2, ry: geo.ballR * 0.3, stroke: '#e9dcc0', 'stroke-width': 3, opacity: 0 }, fx);
        ring.style.transformBox = 'fill-box'; ring.style.transformOrigin = 'center';
        ring.animate([{ transform: 'scale(.6)', opacity: 0.95 }, { transform: 'scale(5, 3.6)', opacity: 0 }], { duration: 700, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'both' })
          .finished.then(() => ring.remove(), () => ring.remove());
        for (let k = 0; k < 12; k++) {
          const side = k % 2 ? 1 : -1, dust = svgEl('circle', { cx: bx + side * geo.ballR * 0.6, cy: floor - 2, r: 3 + Math.random() * 5, fill: '#d8ccb2', opacity: 0 }, fx);
          dust.style.filter = 'blur(2.5px)';
          dust.animate([{ opacity: 0.85, transform: 'translate(0px, 0px) scale(.6)' }, { opacity: 0, transform: `translate(${(side * (14 + Math.random() * 40)).toFixed(0)}px, ${(-4 - Math.random() * 16).toFixed(0)}px) scale(2.2)` }],
            { delay: Math.random() * 60, duration: 700 + Math.random() * 300, easing: 'ease-out', fill: 'forwards' }).finished.then(() => dust.remove(), () => dust.remove());
        }
        for (let k = 0; k < 5; k++) {
          const a = Math.PI * (0.1 + k * 0.2), len = s * (1.6 + Math.random() * 1.6);
          const crack = svgEl('path', { d: `M${bx} ${floor} l${(Math.cos(a) * len * 0.5).toFixed(1)} ${(Math.sin(a) * len * 0.08).toFixed(1)} l${(Math.cos(a) * len * 0.5).toFixed(1)} ${(Math.sin(a) * len * 0.1 + 2).toFixed(1)}`,
            stroke: GV_TEAM[3].glow, 'stroke-width': 2, opacity: 0 }, fx);
          crack.animate([{ opacity: 1 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], { duration: 600, fill: 'both' }).finished.then(() => crack.remove(), () => crack.remove());
        }
        burst(bx, floor - geo.ballR, GV_TEAM[3].glow, 14, s * 2.6);
        ballRide = true;
      } else if (name === 'ballOff' && st.ball && p) {
        // the part springs off the top of the ball with a spin; the ball drops, bounces and rolls away
        ballRide = false;
        const A = (x, y, r) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) ${r}`, bR = geo.ballR, by = geo.ballY;
        const x0 = ballAt.x, y0 = ballAt.y;
        st.ball.animate([{ transform: A(x0, y0, 'scale(1, 1) rotate(0deg)'), easing: 'cubic-bezier(.5,0,.9,.5)' },
          { transform: A(x0 - d * s, by + bR * 0.4, `scale(1.4, .6) rotate(${-d * 90}deg)`), offset: 0.42 },
          { transform: A(x0 - d * s * 1.6, by - s * 2.2, `scale(.95, 1.05) rotate(${-d * 200}deg)`), offset: 0.62, easing: 'cubic-bezier(.5,0,.9,.5)' },
          { transform: A(x0 - d * s * 2.4, by, `scale(1.15, .88) rotate(${-d * 300}deg)`), offset: 0.78 },
          { transform: A(x0 - d * s * 5, by, `scale(1, 1) rotate(${-d * 560}deg)`), opacity: 1, offset: 0.92 },
          { transform: A(x0 - d * s * 6, by, `scale(1, 1) rotate(${-d * 620}deg)`), opacity: 0 }], { duration: 1500, easing: 'linear', fill: 'forwards' });
        star(p.x, p.y + geo.ph * 0.9, s * 1.2, '#ffffff');
        ringAt(p.x, p.y + geo.ph * 0.9, GV_TEAM[3].glow, s * 0.4, s * 3, 460);
        burst(p.x, p.y + geo.ph * 0.9, GV_TEAM[3].glow, 12, s * 2.4);
      } else if (name === 'ribbon') {
        // the ribbon takes over: a wide streamer whipping round the part through the loop
        pauseIdle('ribbon');
        flareOn('ribbon');
        if (st.ribbon) st.ribbon.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' });
        ribbon.animate([{ opacity: 0 }, { opacity: 0.95 }], { duration: 200, fill: 'forwards' });
        ringAt(geo.lc.x, geo.lc.y, GV_TEAM[4].glow, geo.loopR * 0.6, geo.loopR * 2.4, 700);
      } else if (name === 'ribbonCrack' && p) {
        // and snaps it towards the slot with a crack
        star(p.x, p.y, s * 1.2, '#ffffff');
        ringAt(p.x, p.y, GV_TEAM[4].glow, s * 0.4, s * 3.2, 480);
        burst(p.x, p.y, GV_TEAM[4].glow, 12, s * 2.4);
      }
    };
    (function frame(now) {
      if (!alive) return;
      const o = stage.getBoundingClientRect(), r = pieces[0].getBoundingClientRect();
      const p = { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 };
      const prev = history[history.length - 1];
      const mv = prev ? Math.hypot(p.x - prev.x, p.y - prev.y) : 0;
      history.push(p); if (history.length > 26) history.shift();
      if (geo) {
        // where along the relay the part is: by the flight's own clock where it can be read (the route crosses
        // itself, so the nearest point can mislead), otherwise the nearest route point, searching forwards only
        let u = -1;
        if (geo.tm && pieces[0].getAnimations) {
          let an = null;
          for (const a of pieces[0].getAnimations()) {
            const d = a.effect && a.effect.getTiming ? Number(a.effect.getTiming().duration) : 0;
            // only the flight itself: the lift before it is short and already finished
            if (d >= 5000 && a.playState !== 'finished' && (!an || d > an.d)) an = { a, d };
          }
          if (an && an.a.currentTime != null) u = Math.min(1, Math.max(0, an.a.currentTime / an.d));
        }
        if (u >= 0) {
          while (idx < geo.pts.length - 1 && geo.tm[idx + 2] <= u) idx++;
        } else {
          let best = Infinity;
          for (let k = idx; k < Math.min(geo.pts.length, idx + 14); k++) {
            const d = Math.hypot(geo.pts[k].x - p.x, geo.pts[k].y - p.y);
            if (d < best) { best = d; idx = k; }
          }
        }
        const M = geo.mark;
        // the jet: a flame under the part while it climbs out of the bench
        const jet = idx <= M.launch + 1 && mv > 0.2;
        if (jet) {
          const w = r.width * 0.28, len = 46 + Math.random() * 34, by = p.y + r.height * 0.4;
          flame.setAttribute('d', `M${(p.x - w).toFixed(1)} ${by.toFixed(1)} Q${p.x.toFixed(1)} ${(by + len * 1.2).toFixed(1)} ${(p.x + w).toFixed(1)} ${by.toFixed(1)} Z`);
          core.setAttribute('d', `M${(p.x - w * 0.5).toFixed(1)} ${by.toFixed(1)} Q${p.x.toFixed(1)} ${(by + len * 0.6).toFixed(1)} ${(p.x + w * 0.5).toFixed(1)} ${by.toFixed(1)} Z`);
          flame.setAttribute('opacity', '0.95'); core.setAttribute('opacity', '1');
          if (Math.random() < 0.8) burst(p.x + (Math.random() - 0.5) * w, by + len, '#ffcf8a', 2, 20);
          if (Math.random() < 0.5) {
            const smoke = svgEl('circle', { cx: p.x + (Math.random() - 0.5) * w * 2, cy: by + len * 0.8, r: 5 + Math.random() * 6, fill: '#cfd6da', opacity: 0 }, fx);
            smoke.style.filter = 'blur(3px)';
            smoke.animate([{ opacity: 0.6, transform: 'scale(.6)' }, { opacity: 0, transform: `translate(${((Math.random() - 0.5) * 30).toFixed(0)}px, 18px) scale(2)` }],
              { duration: 700, easing: 'ease-out', fill: 'both' }).finished.then(() => smoke.remove(), () => smoke.remove());
          }
        } else { flame.setAttribute('opacity', '0'); core.setAttribute('opacity', '0'); }
        // the rope holds the part through the swing, then lets go
        if (st.ropeLine) {
          if (idx >= M.swing0 - 1 && idx <= M.swing1) {
            let d = `M${geo.anchor.x.toFixed(1)} ${geo.anchor.y.toFixed(1)} L${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
            if (idx >= M.wrap0) {
              // over the last quarter of the swing the rope wraps round the part, more turns as it goes
              const q = Math.min(1, (idx - M.wrap0 + 1) / Math.max(1, M.swing1 - M.wrap0)), turns = 1 + q * 2.5;
              const cr = geo.ph * 0.42, hh = geo.ph * 0.5, n = Math.ceil(turns * 14);
              for (let k = 0; k <= n; k++) {
                const a = k / 14 * Math.PI * 2, f = k / n;
                d += ` L${(p.x + Math.cos(a) * cr).toFixed(1)} ${(p.y - hh + f * hh * 2 + Math.sin(a) * cr * 0.35).toFixed(1)}`;
              }
            }
            st.ropeLine.setAttribute('d', d);
            act('rope', p);
            st.ropeHandle.setAttribute('x', (p.x - 2).toFixed(1)); st.ropeHandle.setAttribute('y', (p.y - 4).toFixed(1));
          } else if (idx > M.swing1) act('ropeOff', p);
        }
        if (idx >= M.clubs - 1) act('clubs', p);
        if (idx >= M.clubs2 - 1) act('clubs2', p);
        if (idx >= M.hoop) act('hoop', p);
        if (hoopRide && st.hoopFront) {
          // the hoop rides round the part through the loop, spinning about its upright axis
          const ph = (performance.now() - hoopRide) / 230 * Math.PI, sx = Math.cos(ph) * 1.1;
          const tf = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) rotate(${(Math.sin(ph * 0.5) * 14).toFixed(1)}deg) scale(${sx.toFixed(3)}, 1.1)`;
          st.hoopFront.style.transform = tf; st.hoopBack.style.transform = tf;
        }
        if (idx >= M.hoopOut) act('hoopOff', p);
        if (idx >= M.ball) act('ball', p);
        if (ballRide && st.ball) {
          // the ball sits under the part: squashed into the floor while the part presses down, carrying it up after
          const floor = geo.ballY + geo.ballR, bR = geo.ballR, topY = p.y + geo.ph * 0.9;
          let cy, sx = 1, sy = 1;
          if (topY > floor - bR * 2) { const h = Math.max(bR * 0.5, floor - topY); sy = h / (bR * 2); sx = 1 + (1 - sy) * 1.3; cy = floor - h / 2; }
          else cy = topY + bR;
          ballAt.x = p.x; ballAt.y = cy;
          st.ball.style.transform = `translate(${p.x.toFixed(1)}px, ${cy.toFixed(1)}px) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
        }
        if (idx > M.carry1) act('ballOff', p);
        if (idx >= M.ribbon) act('ribbon', p);
        if (idx >= M.loop1) act('ribbonCrack', p);
      }
      // the gem trail: a thin band of the five gem colours, and a faceted gem dropped every so often
      if (history.length > 2) {
        const h = history;
        band.forEach((path, i) => {
          let d = '';
          for (let k = 0; k < h.length; k++) {
            const a = h[Math.max(0, k - 1)], b = h[Math.min(h.length - 1, k + 1)];
            const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, age = 1 - k / (h.length - 1);
            const off = (i - 2) * 2.4 * (1 - age * 0.6);
            d += (k ? ' L' : 'M') + (h[k].x - dy / len * off).toFixed(1) + ' ' + (h[k].y + dx / len * off).toFixed(1);
          }
          path.setAttribute('d', d);
        });
        if (fired.ribbon) {
          const t = (now || performance.now()) / 1000;
          let d = '';
          for (let k = 0; k < h.length; k++) {
            const a = h[Math.max(0, k - 1)], b = h[Math.min(h.length - 1, k + 1)];
            const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, age = (h.length - 1 - k) / (h.length - 1);
            const off = Math.sin(t * 15 + k * 0.7) * (6 + age * 26);
            d += (k ? ' L' : 'M') + (h[k].x - dy / len * off).toFixed(1) + ' ' + (h[k].y + dx / len * off).toFixed(1);
          }
          ribbon.setAttribute('d', d);
        }
      }
      travelled += mv;
      if (travelled > 24) {
        travelled = 0;
        const m = GV_TEAM[gemNo++ % 5], wrap = svgEl('g', { transform: `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})` }, gems);
        const gem = gvGem(wrap, 3 + Math.random() * 2.5, m.gem);
        gem.animate([{ transform: 'scale(.3) rotate(0deg)', opacity: 1 }, { transform: 'scale(1.2) rotate(40deg)', opacity: 1, offset: 0.25 },
          { transform: `translate(${((Math.random() - 0.5) * 18).toFixed(0)}px, ${(10 + Math.random() * 16).toFixed(0)}px) scale(.6) rotate(120deg)`, opacity: 0 }],
          { duration: 900 + Math.random() * 300, easing: 'ease-out', fill: 'forwards' }).finished.then(() => wrap.remove(), () => wrap.remove());
      }
      raf = requestAnimationFrame(frame);
    })();
    return () => {
      alive = false; cancelAnimationFrame(raf);
      fx.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).finished.then(() => fx.remove(), () => fx.remove());
      if (relay) for (const l of [relay.back, relay.front]) {
        if (!l) continue;
        l.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).finished.then(() => l.remove(), () => l.remove());
      }
    };
  }

  // Goggle-V's landing (Axel's picks, 2026-12-12: "Monuments on the back wall" and "Routine finish"). The bay dims
  // and five monuments stand along the foot of the back wall, one per civilisation; their rims light in their
  // members' colours in a wave across the wall and each gem glows on top. Around the robot the five apparatus perform
  // one synchronised routine: the rope turns over and under the robot, the hoop spins down the legs and up again,
  // the ball bounces along the floor, the clubs are juggled, and the ribbon spirals up the body. Then everything
  // freezes on the final pose with a white flash, two spotlights swing in, a scoreboard drops from the ceiling and
  // flashes a perfect 10.0 with a lamp for each member, and confetti in the five colours falls. Bay units.
  const GVL = { dim: 400, mons: 250, wave: 190, routine: 1500, run: 2900, hold: 1700, out: 900 };
  function gvLanding({ robot, bbox }) {
    const { bay, vb } = bayBox(robot);
    const T = GVL, anims = [], keep = a => (anims.push(a), a);
    const tFreeze = T.routine + T.run, tEnd = tFreeze + T.hold;
    const room = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    bay.insertBefore(room, robot);
    const front = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none', fill: 'none' }, robot);
    const fade = (node, t0, dur, to, from = 0) => keep(node.animate([{ opacity: from }, { opacity: to }], { delay: t0, duration: dur, easing: 'ease-in-out', fill: 'both' }));
    fade(svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: '#050813' }, room), 0, T.dim, 0.62);
    // the monuments along the foot of the back wall
    const base = vb.y + vb.height * 0.9;
    const xs = [0.1, 0.28, 0.5, 0.72, 0.9], hs = [0.14, 0.16, 0.17, 0.14, 0.16];
    GV_TEAM.forEach((m, i) => {
      const x = vb.x + vb.width * xs[i], h = vb.height * hs[i], d = gvMonument(m.civ, x, base, h), t = T.mons + i * T.wave;
      const g = svgEl('g', {}, room);
      fade(svgEl('path', { d, fill: '#0d1324' }, g), t - 150, 400, 0.95);
      const halo = svgEl('path', { d, stroke: m.glow, 'stroke-width': 9, fill: 'none', 'stroke-linejoin': 'round' }, g);
      halo.style.filter = 'blur(6px)';
      fade(halo, t + 300, 600, 0.6);
      const rim = svgEl('path', { d, stroke: m.glow, 'stroke-width': 2.4, fill: 'none', 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, g);
      keep(rim.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { delay: t, duration: 800, easing: 'ease-in-out', fill: 'both' }));
      const glowFloor = svgEl('ellipse', { cx: x, cy: base + 4, rx: h * 0.55, ry: 6, fill: m.glow }, g);
      glowFloor.style.filter = 'blur(4px)';
      fade(glowFloor, t + 400, 500, 0.45);
      const gw = svgEl('g', { transform: `translate(${x.toFixed(1)} ${(base - h - 12).toFixed(1)})` }, g);
      const gem = gvGem(gw, 7, m.gem);
      gem.style.transformBox = 'fill-box'; gem.style.transformOrigin = 'center';
      keep(gem.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.6)', offset: 0.5 }, { opacity: 1, transform: 'scale(1)' }],
        { delay: t + 700, duration: 450, easing: 'ease-out', fill: 'both' }));
    });

    // the routine round the robot, in robot units (the robot shares the bay's box)
    const cx = 200, headY = 40, footY = Math.max(bbox.y + bbox.height, 470), legY = bbox.y + bbox.height * 0.5;
    const w = Math.max(bbox.width * 0.75, 70);
    const sz = 16, R0 = T.routine, D = T.run;
    const runOpts = extra => Object.assign({ delay: R0, duration: D, fill: 'both' }, extra || {});
    const placed = (kind, m, scale, parent) => { const g = svgEl('g', {}, parent || front); gvApparatus(kind, g, sz * (scale || 1), m); return g; };
    // rope: turns over and under the robot, held at both sides; ends held up over the head in a V
    const ropeG = svgEl('g', {}, front);
    const rL = cx - w - 26, rR = cx + w + 26, rY = (headY + footY) / 2, span = (footY - headY) / 2 + 30;
    const rope = svgEl('path', { d: `M${rL} ${rY} Q${cx} ${rY - span * 2} ${rR} ${rY}`, stroke: GV_TEAM[0].glow, 'stroke-width': 4, 'stroke-linecap': 'round' }, ropeG);
    for (const x of [rL, rR]) svgEl('rect', { x: x - 3, y: rY - 7, width: 6, height: 14, rx: 2, fill: '#f4f4f4' }, ropeG);
    ropeG.style.transformBox = 'view-box'; ropeG.style.transformOrigin = `${cx}px ${rY}px`;
    const ropeFrames = [];
    for (let k = 0; k <= 20; k++) {
      const u = k / 20, turns = 3;
      ropeFrames.push({ transform: `scale(1, ${Math.cos(u * turns * Math.PI * 2).toFixed(3)})`, opacity: u < 0.04 ? 0 : 1, offset: u });
    }
    // the rope ends held up in an arc over the head
    ropeFrames[ropeFrames.length - 1] = { transform: 'scale(1, 0.85)', opacity: 1, offset: 1 };
    ropeFrames[0].opacity = 0;
    keep(ropeG.animate(ropeFrames, runOpts({ easing: 'linear' })));
    // what the robot wears (the hoop round its hips, the ribbon round its body) jumps with it
    const jumper = svgEl('g', {}, front);
    // hoop: spins down the legs and back up to the hip
    const hoopG = svgEl('g', {}, jumper);
    svgEl('ellipse', { cx: 0, cy: 0, rx: w * 0.95, ry: 10, stroke: GV_TEAM[2].glow, 'stroke-width': 4.5 }, hoopG);
    svgEl('ellipse', { cx: 0, cy: 0, rx: w * 0.95, ry: 10, stroke: '#ffffff', 'stroke-width': 1.4, 'stroke-dasharray': '10 14' }, hoopG);
    const hoopFrames = [];
    for (let k = 0; k <= 16; k++) {
      const u = k / 16, y = legY - 40 + (footY - 30 - (legY - 40)) * Math.sin(u * Math.PI);
      hoopFrames.push({ transform: `translate(${cx}px, ${y.toFixed(1)}px) rotate(${(Math.sin(u * Math.PI * 4) * 8).toFixed(1)}deg)`, opacity: u < 0.05 ? 0 : 1, offset: u });
    }
    hoopFrames[0].opacity = 0;
    keep(hoopG.animate(hoopFrames, runOpts({ easing: 'ease-in-out' })));
    // ball: bounces along the floor from one side to the other, then rests at the right foot
    const ballG = placed('ball', GV_TEAM[3], 1.1);
    const ballFrames = [], bx0 = vb.x + vb.width * 0.08, bx1 = cx + w + 34, fy = Math.min(vb.y + vb.height * 0.97, footY + 14);
    for (let k = 0; k <= 30; k++) {
      const u = k / 30, x = bx0 + (bx1 - bx0) * (1 - Math.pow(1 - u, 1.4)), hop = Math.abs(Math.sin(u * Math.PI * 3.5)) * 70 * (1 - u);
      ballFrames.push({ transform: `translate(${x.toFixed(1)}px, ${(fy - hop).toFixed(1)}px) rotate(${(u * 540).toFixed(0)}deg)`, opacity: u < 0.04 ? 0 : 1, offset: u });
    }
    ballFrames[0].opacity = 0;
    keep(ballG.animate(ballFrames, runOpts({ easing: 'linear' })));
    // clubs: juggled up and down on the left, then crossed high
    const clubA = placed('clubs', GV_TEAM[1], 0.8), jx = cx - w - 40, jy = (headY + footY) * 0.5 - 30;
    const clubFrames = [];
    for (let k = 0; k <= 24; k++) {
      const u = k / 24, toss = Math.abs(Math.sin(u * Math.PI * 4)) * 90, sway = Math.sin(u * Math.PI * 8) * 12;
      clubFrames.push({ transform: `translate(${(jx + sway).toFixed(1)}px, ${(jy - toss).toFixed(1)}px) rotate(${(u * 1080).toFixed(0)}deg)`, opacity: u < 0.04 ? 0 : 1, offset: u });
    }
    clubFrames[0].opacity = 0;
    clubFrames[clubFrames.length - 1] = { transform: `translate(${jx}px, ${jy - 60}px) rotate(1080deg)`, opacity: 1, offset: 1 };
    keep(clubA.animate(clubFrames, runOpts({ easing: 'linear' })));
    // ribbon: spirals up the body, drawn from the feet to the head
    let spiral = '';
    for (let k = 0; k <= 80; k++) {
      const u = k / 80, y = footY - (footY - headY) * u, a = u * Math.PI * 9, rx = w * (1.15 - u * 0.4);
      spiral += (k ? ' L' : 'M') + (cx + Math.cos(a) * rx).toFixed(1) + ' ' + (y + Math.sin(a) * 9).toFixed(1);
    }
    const rib = svgEl('path', { d: spiral, stroke: GV_TEAM[4].glow, 'stroke-width': 4, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '0.35 1', 'stroke-dashoffset': 0.35 }, jumper);
    keep(rib.animate([{ strokeDashoffset: 0.35, opacity: 0 }, { strokeDashoffset: 0.3, opacity: 1, offset: 0.05 }, { strokeDashoffset: -0.62, opacity: 1 }], runOpts({ easing: 'ease-in-out' })));
    const stick = placed('ribbon', GV_TEAM[4], 0.9, jumper);
    keep(stick.animate([{ transform: `translate(${cx + w + 30}px, ${footY}px)`, opacity: 0 }, { transform: `translate(${cx + w + 30}px, ${footY - 20}px)`, opacity: 1, offset: 0.08 },
      { transform: `translate(${cx + w + 24}px, ${headY + 110}px) rotate(20deg)`, opacity: 1 }], runOpts({ easing: 'ease-in-out' })));

    // the stuck landing (Axel's pick): the robot crouches, jumps the rope on its last pass under its feet and comes
    // down planted, squashing on the landing, with a ring of dust and a flash on the floor; then the freeze
    const tJump = R0 + D * 5 / 6, J0 = tJump - 480, JD = 900;
    const jumpH = Math.min(84, (footY - headY) * 0.2), at = t => +((t - J0) / JD).toFixed(4);
    const jumpFrames = (withSquash) => [
      { transform: `translate(0px, 0px)${withSquash ? ' scale(1, 1)' : ''}`, offset: 0, easing: 'ease-in-out' },
      { transform: `translate(0px, 0px)${withSquash ? ' scale(1.05, .88)' : ''}`, offset: at(tJump - 290), easing: 'ease-out' },
      { transform: `translate(0px, ${(-jumpH * 0.3).toFixed(1)}px)${withSquash ? ' scale(.95, 1.08)' : ''}`, offset: at(tJump - 190), easing: 'cubic-bezier(.2,.7,.4,1)' },
      { transform: `translate(0px, ${(-jumpH).toFixed(1)}px)${withSquash ? ' scale(1, 1)' : ''}`, offset: at(tJump), easing: 'cubic-bezier(.6,0,.85,.45)' },
      { transform: `translate(0px, 0px)${withSquash ? ' scale(1.08, .86)' : ''}`, offset: at(tJump + 220), easing: 'ease-out' },
      { transform: `translate(0px, 0px)${withSquash ? ' scale(.98, 1.03)' : ''}`, offset: at(tJump + 330), easing: 'ease-in-out' },
      { transform: `translate(0px, 0px)${withSquash ? ' scale(1, 1)' : ''}`, offset: 1 }];
    const body = (robot.children ? Array.from(robot.children) : []).filter(n => n.getAttribute && n.getAttribute('data-part-number'));
    body.forEach(part => {
      part.style.transformBox = 'view-box'; part.style.transformOrigin = `${cx}px ${footY}px`;
      keep(part.animate(jumpFrames(true), { delay: J0, duration: JD, fill: 'none' }));
    });
    keep(jumper.animate(jumpFrames(false), { delay: J0, duration: JD, fill: 'none' }));
    const tLand = tJump + 220;
    const dustRing = svgEl('ellipse', { cx, cy: footY + 4, rx: w * 0.55, ry: 6, stroke: '#eadfc6', 'stroke-width': 3, opacity: 0 }, front);
    dustRing.style.transformBox = 'fill-box'; dustRing.style.transformOrigin = 'center';
    keep(dustRing.animate([{ opacity: 0.95, transform: 'scale(.7)' }, { opacity: 0, transform: 'scale(3, 2.2)' }], { delay: tLand, duration: 700, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'forwards' }));
    const thud = svgEl('ellipse', { cx, cy: footY + 4, rx: w * 0.8, ry: 9, fill: GV_AQUA, opacity: 0 }, front);
    thud.style.filter = 'blur(5px)';
    keep(thud.animate([{ opacity: 0 }, { opacity: 0.8, offset: 0.1 }, { opacity: 0 }], { delay: tLand, duration: 600, easing: 'ease-out', fill: 'both' }));
    for (let k = 0; k < 14; k++) {
      const side = k % 2 ? 1 : -1, dust = svgEl('circle', { cx: cx + side * w * (0.2 + Math.random() * 0.35), cy: footY, r: 4 + Math.random() * 6, fill: '#d8ccb2', opacity: 0 }, front);
      dust.style.filter = 'blur(3px)';
      keep(dust.animate([{ opacity: 0.85, transform: 'translate(0px, 0px) scale(.5)' }, { opacity: 0, transform: `translate(${(side * (24 + Math.random() * 60)).toFixed(0)}px, ${(-6 - Math.random() * 22).toFixed(0)}px) scale(2.2)` }],
        { delay: tLand + Math.random() * 60, duration: 750 + Math.random() * 300, easing: 'ease-out', fill: 'forwards' }));
    }

    // the freeze: a white flash, everything holds the pose, the spotlights swing in
    const flash = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: '#ffffff' }, room);
    keep(flash.animate([{ opacity: 0 }, { opacity: 0.55, offset: 0.12 }, { opacity: 0 }], { delay: tFreeze, duration: 500, easing: 'ease-out', fill: 'both' }));
    const aim = { x: cx, y: (headY + footY) / 2 };
    [vb.x + vb.width * 0.15, vb.x + vb.width * 0.85].forEach((sx, si) => {
      const len = Math.hypot(aim.x - sx, aim.y - vb.y) + 120;
      const cone = svgEl('path', { d: `M${sx - 10} ${vb.y} L${sx + 10} ${vb.y} L${sx + 80} ${vb.y + len} L${sx - 80} ${vb.y + len} Z`, fill: '#fff4d6' }, room);
      const toward = Math.atan2(aim.x - sx, aim.y - vb.y) * 180 / Math.PI;
      cone.style.transformBox = 'view-box'; cone.style.transformOrigin = `${sx}px ${vb.y}px`;
      keep(cone.animate([{ opacity: 0, transform: `rotate(${-toward + (si ? 30 : -30)}deg)` }, { opacity: 0.32, transform: `rotate(${-toward}deg)`, offset: 0.35 },
        { opacity: 0.32, transform: `rotate(${-toward}deg)`, offset: 0.85 }, { opacity: 0, transform: `rotate(${-toward}deg)` }],
        { delay: tFreeze - 200, duration: T.hold + 400, easing: 'ease-out', fill: 'both' }));
    });
    // a ring of light round the pose
    const pose = svgEl('ellipse', { cx, cy: aim.y, rx: w + 60, ry: (footY - headY) / 2 + 30, stroke: GV_AQUA, 'stroke-width': 3 }, front);
    pose.style.transformBox = 'fill-box'; pose.style.transformOrigin = 'center';
    keep(pose.animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 0.9, transform: 'scale(1)', offset: 0.2 }, { opacity: 0, transform: 'scale(1.3)' }],
      { delay: tFreeze, duration: 800, easing: 'ease-out', fill: 'both' }));

    // the scoreboard drops from the ceiling and flashes a perfect 10.0
    const bw = Math.min(170, vb.width * 0.46), bh = 58, bx = cx - bw / 2, byTop = vb.y + 10;
    const board = svgEl('g', {}, room);
    svgEl('rect', { x: bx, y: byTop, width: bw, height: bh, rx: 5, fill: '#090c14', stroke: GV_AQUA, 'stroke-width': 2.5 }, board);
    svgEl('line', { x1: bx + 22, y1: vb.y - 40, x2: bx + 22, y2: byTop, stroke: '#9aa3ad', 'stroke-width': 1.5 }, board);
    svgEl('line', { x1: bx + bw - 22, y1: vb.y - 40, x2: bx + bw - 22, y2: byTop, stroke: '#9aa3ad', 'stroke-width': 1.5 }, board);
    const digits = svgEl('text', { x: cx, y: byTop + 38, 'text-anchor': 'middle', 'font-family': "'Courier New', ui-monospace, monospace", 'font-weight': 700, 'font-size': 34, fill: '#ffe86a', 'letter-spacing': 3 }, board);
    digits.textContent = '10.0';
    const digitGlow = digits.cloneNode(true);
    digitGlow.setAttribute('fill', '#ffb020'); digitGlow.style.filter = 'blur(4px)';
    board.insertBefore(digitGlow, digits);
    GV_TEAM.forEach((m, i) => {
      const lamp = svgEl('circle', { cx: bx + bw * (0.18 + i * 0.16), cy: byTop + bh - 8, r: 3.2, fill: m.glow, opacity: 0 }, board);
      keep(lamp.animate([{ opacity: 0 }, { opacity: 1 }], { delay: tFreeze + 750 + i * 90, duration: 120, fill: 'both' }));
    });
    keep(board.animate([{ opacity: 0, transform: `translateY(${-bh - 20}px)` }, { opacity: 1, transform: 'translateY(6px)', offset: 0.7 }, { opacity: 1, transform: 'translateY(0px)' }],
      { delay: tFreeze + 100, duration: 500, easing: 'cubic-bezier(.3,.7,.3,1.2)', fill: 'both' }));
    keep(digits.animate([{ opacity: 1 }, { opacity: 0.15, offset: 0.2 }, { opacity: 1, offset: 0.4 }, { opacity: 0.15, offset: 0.6 }, { opacity: 1 }],
      { delay: tFreeze + 650, duration: 600, fill: 'none' }));

    // confetti in the five colours
    for (let i = 0; i < 56; i++) {
      const x = vb.x + vb.width * (0.15 + Math.random() * 0.7), y = vb.y + vb.height * (0.1 + Math.random() * 0.25);
      const bit = svgEl('rect', { x: -4, y: -2, width: 8, height: 4, fill: GOGGLE_COLOURS[i % 5] }, front);
      const drift = (Math.random() - 0.5) * 120, fall = 160 + Math.random() * 220, spin = (Math.random() - 0.5) * 900;
      keep(bit.animate([{ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(0deg)`, opacity: 0 },
        { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(0deg)`, opacity: 1, offset: 0.05 },
        { transform: `translate(${(x + drift).toFixed(1)}px, ${(y + fall).toFixed(1)}px) rotate(${spin.toFixed(0)}deg)`, opacity: 0 }],
        { delay: tFreeze + 300 + Math.random() * 300, duration: 1500 + Math.random() * 500, easing: 'cubic-bezier(.25,.6,.5,1)', fill: 'both' }));
    }

    // the routine ends: the apparatus and the board fade, the monuments dim and the bay comes back
    const out = { delay: tEnd, duration: T.out, easing: 'ease-in-out', fill: 'forwards' };
    keep(front.animate([{ opacity: 1 }, { opacity: 0 }], out));
    keep(room.animate([{ opacity: 1 }, { opacity: 0 }], out));
    return Promise.allSettled(anims.map(a => a.finished)).then(() => { room.remove(); front.remove(); });
  }

  // Sun Vulcan's flight (Axel's picks, 2026-12-12: "Rides a sunbeam" and "Sunset to night", then the rework: "Sun's
  // arc", "Broad sunbeam", "Visible sunset", "Whole page at dusk" and "Surge"). Before the lift a broad sunbeam arcs
  // from the workpiece over to the empty slot, the way the sun crosses the sky, and the hip frame rides it as a comet
  // of fire, slow at first and surging at the end. The beam turns from gold to orange to red, dims behind the part and
  // lights the robot and the floor as the part comes over. The hangar passes from sunset to night: a big sun sinks
  // through the floor's horizon while bands of sunset colour sweep down the bay, and the whole page goes orange, then
  // dark, except the hangar and the beam. The night is handed to the landing, where the sun rises again. Stage pixels
  // for the beam and the fire, bay units for the hangar, window pixels for the dusk.
  const SVF = { beam: 1100, ride: SVF_RIDE };
  let svBeam = null;     // the beam, handed from the cue to the trail
  let pendingNight = null; // the night room, handed from the trail to the landing
  // The sun's arc (Axel's pick, 2026-12-12): the beam rises out of the workpiece, peaks and comes down on the robot,
  // the way the sun crosses the sky. One control point for a quadratic curve; the cue draws it and the route rides it.
  function svArc(start, slot) {
    const L = Math.hypot(slot.x - start.x, slot.y - start.y) || 1;
    const H = Math.max(70, Math.min(240, L * 0.5));
    let cy = Math.min(start.y, slot.y) - H;
    cy = Math.max(cy, (64 - start.y - slot.y) / 2); // keep the peak inside the stage, 16 px from its top
    return { x: (start.x + slot.x) / 2, y: cy };
  }
  const qPt = (a, c, b, t) => ({ x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * c.x + t * t * b.x, y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * c.y + t * t * b.y });
  async function svBeamCue({ stage, start, slot, screen }) {
    svBeam = null;
    if (typeof document === 'undefined' || !stage || !start || !slot) return;
    const layer = z => {
      const l = svgEl('svg', { 'aria-hidden': 'true', fill: 'none', 'stroke-linecap': 'round' });
      l.style.cssText = `position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:${z}`;
      stage.appendChild(l);
      return l;
    };
    const under = layer(4);
    const uid = 'svb-' + Math.random().toString(36).slice(2, 8);
    const defs = svgEl('defs', {}, under);
    const anims = [], keep = a => (anims.push(a), a);
    const c = svArc(start, slot);
    const L = Math.hypot(slot.x - start.x, slot.y - start.y) || 1;
    // run a little past both ends along the curve's own direction, so it reads as light passing through
    const t0x = c.x - start.x, t0y = c.y - start.y, t0 = Math.hypot(t0x, t0y) || 1;
    const t1x = slot.x - c.x, t1y = slot.y - c.y, t1 = Math.hypot(t1x, t1y) || 1;
    const ax = start.x - t0x / t0 * 30, ay = start.y - t0y / t0 * 30, bx = slot.x + t1x / t1 * 22, by = slot.y + t1y / t1 * 22;
    // one gradient along the chord carries the beam's colour and how far the part has gone (its wake is dimmer)
    const grad = svgEl('linearGradient', { id: uid + '-g', gradientUnits: 'userSpaceOnUse', x1: ax, y1: ay, x2: bx, y2: by }, defs);
    const stops = [[0, 0.3], [0, 0.3], [0, 1], [1, 1]].map(([o, a]) => svgEl('stop', { offset: o, 'stop-color': '#ffd25a', 'stop-opacity': a }, grad));
    const f1 = v => v.toFixed(1);
    const d = `M${f1(ax)} ${f1(ay)} L${f1(start.x)} ${f1(start.y)} Q${f1(c.x)} ${f1(c.y)} ${f1(slot.x)} ${f1(slot.y)} L${f1(bx)} ${f1(by)}`;
    // a broad sunbeam (Axel's pick): a wide soft shaft, the beam's body and a bright core
    const w = Math.max(34, Math.min(84, L * 0.2));
    const shaft = svgEl('path', { d, stroke: `url(#${uid}-g)`, 'stroke-width': w * 3.4, opacity: 0.2 }, under);
    shaft.style.filter = 'blur(18px)';
    const glow = svgEl('path', { d, stroke: `url(#${uid}-g)`, 'stroke-width': w * 1.8, opacity: 0.35 }, under);
    glow.style.filter = 'blur(9px)';
    const body = svgEl('path', { d, stroke: `url(#${uid}-g)`, 'stroke-width': w, opacity: 0.55 }, under);
    body.style.filter = 'blur(3px)';
    const cgrad = svgEl('linearGradient', { id: uid + '-c', gradientUnits: 'userSpaceOnUse', x1: ax, y1: ay, x2: bx, y2: by }, defs);
    const coreStops = [[0, 0.25], [0, 0.25], [0, 1], [1, 1]].map(([o, a]) => svgEl('stop', { offset: o, 'stop-color': '#fff6d2', 'stop-opacity': a }, cgrad));
    const core = svgEl('path', { d, stroke: `url(#${uid}-c)`, 'stroke-width': Math.max(3, w * 0.14), opacity: 0.9 }, under);
    const beam = [shaft, glow, body, core];
    for (const n of beam) {
      n.setAttribute('pathLength', 1); n.setAttribute('stroke-dasharray', '1 1'); n.setAttribute('stroke-dashoffset', 1);
      keep(n.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: SVF.beam, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'forwards' }));
    }
    // motes of light drifting along the arc, spread across the beam's width
    const motes = svgEl('g', { fill: '#fff3c0' }, under);
    for (let i = 0; i < 26; i++) {
      const k0 = Math.random() * 0.85, run = 0.1 + Math.random() * 0.2, side = (Math.random() - 0.5) * w * 1.1;
      const at = k => { const q = qPt(start, c, slot, Math.min(1, k)), q2 = qPt(start, c, slot, Math.min(1, k + 0.01)), tx = q2.x - q.x, ty = q2.y - q.y, tl = Math.hypot(tx, ty) || 1;
        return { x: q.x - ty / tl * side, y: q.y + tx / tl * side }; };
      const p0 = at(k0);
      const m = svgEl('circle', { cx: f1(p0.x), cy: f1(p0.y), r: (1 + Math.random() * 2.2).toFixed(1) }, motes);
      const frames = [0, 0.25, 0.5, 0.75, 1].map(u => { const q = at(k0 + run * u); return { transform: `translate(${f1(q.x - p0.x)}px, ${f1(q.y - p0.y)}px)`, opacity: u === 0 || u === 1 ? 0 : 1 }; });
      keep(m.animate(frames, { duration: 1000 + Math.random() * 800, delay: SVF.beam * 0.4 + Math.random() * 700, iterations: 5, easing: 'linear' }));
    }
    // where the beam comes from: a shaft of light from the key on the page down to the workpiece
    let page = null;
    if (screen && screen.key) {
      page = pageLayer();
      if (page) {
        const sr = stage.getBoundingClientRect(), [px, py] = [sr.left + start.x, sr.top + start.y];
        const ks = svgEl('path', { d: `M${f1(screen.key.x)} ${f1(screen.key.y)} L${f1(px)} ${f1(py)}`,
          stroke: '#ffe08a', 'stroke-width': 12, 'stroke-linecap': 'round', fill: 'none', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, page);
        ks.style.filter = 'blur(4px)';
        keep(ks.animate([{ strokeDashoffset: 1, opacity: 0.9 }, { strokeDashoffset: 0, opacity: 0.9, offset: 0.5 }, { strokeDashoffset: 0, opacity: 0 }],
          { duration: SVF.beam * 1.6, easing: 'ease-out', fill: 'forwards' }));
      }
    }
    svBeam = { under, stops, coreStops, beam, motes, ax, ay, bx, by, L: Math.hypot(bx - ax, by - ay), c, start, slot, w, d };
    await new Promise(r => setTimeout(r, SVF.beam));
    if (page) Promise.allSettled(anims.map(a => a.finished)).then(() => page.remove());
    // a cue that never reaches the trail (the flight was cut short) cleans up after a while
    const mine = svBeam;
    setTimeout(() => { if (svBeam === mine) { svBeam = null; under.remove(); } }, SVF.ride + 4000);
  }
  // The part rides the beam's arc: points along the same curve (part-install.js travels them at an even pace, and the
  // theme's easing makes it start slow and surge towards the robot).
  function svRoutePts({ start, slot }) {
    if (!start || !slot) return [];
    const c = svBeam && svBeam.c ? svBeam.c : svArc(start, slot);
    return Array.from({ length: 23 }, (_, i) => qPt(start, c, slot, (i + 1) / 24));
  }

  function sunApproach({ overlay, pieces, stage, robot, bbox, duration }) {
    const { bay, vb } = bayBox(robot);
    const ride = svBeam; svBeam = null;
    const uid = 'svn-' + Math.random().toString(36).slice(2, 8);
    const Hy = vb.y + vb.height * 0.9, sunX = vb.x + vb.width * 0.68, R = vb.width * 0.3;
    // bay-wide, behind the robot: sunset, then night
    const room = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    bay.insertBefore(room, robot);
    const defs = svgEl('defs', {}, room);
    const grad = (id, stops) => {
      const g = svgEl('linearGradient', { id: uid + id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
      stops.forEach(([o, c, a = 1]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g));
      return `url(#${uid + id})`;
    };
    const sky = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: Hy - vb.y,
      fill: grad('-sunset', [[0, '#2a1650'], [0.5, '#8a2f6a'], [0.82, '#e0573a'], [1, '#ffa14a']]), opacity: 0 }, room);
    const floor = svgEl('rect', { x: vb.x, y: Hy, width: vb.width, height: vb.y + vb.height - Hy, fill: '#140a14', opacity: 0 }, room);
    // the setting sun, behind the floor's horizon
    const clip = svgEl('clipPath', { id: uid + '-clip' }, defs);
    svgEl('rect', { x: vb.x - 50, y: vb.y - 50, width: vb.width + 100, height: Hy - vb.y + 50 }, clip);
    const sunWrap = svgEl('g', { 'clip-path': `url(#${uid}-clip)` }, room);
    const sun = svgEl('g', {}, sunWrap);
    // a big sun (Axel's pick, "visible sunset"): most of it above the floor's horizon at first, gone below it by the end
    const sunY = Hy - R * 0.85;
    const sunHalo = svgEl('circle', { cx: sunX, cy: sunY, r: R * 1.75, fill: '#ff9a3a', opacity: 0.4 }, sun);
    sunHalo.style.filter = 'blur(22px)';
    const sunGold = svgEl('circle', { cx: sunX, cy: sunY, r: R, fill: '#ffd36a' }, sun);
    const sunRed = svgEl('circle', { cx: sunX, cy: sunY, r: R, fill: '#e2391f', opacity: 0 }, sun);
    // bands of thin cloud across its face, darkening as it sets
    const sunBands = svgEl('g', { fill: '#7a1d3a', opacity: 0 }, sun);
    [0.18, 0.42, 0.62].forEach((k, i) => svgEl('rect', { x: sunX - R * (1.3 - i * 0.2), y: sunY - R * 0.2 + R * k, width: R * (2.4 - i * 0.3), height: R * (0.07 + i * 0.02), rx: R * 0.04 }, sunBands));
    const night = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height,
      fill: grad('-night', [[0, '#04071a'], [0.85, '#0b1640'], [1, '#0a0f2a']]), opacity: 0 }, room);
    const stars = svgEl('g', { fill: '#ffffff', opacity: 0 }, room);
    for (let i = 0; i < 34; i++) {
      const s = svgEl('circle', { cx: (vb.x + Math.random() * vb.width).toFixed(1), cy: (vb.y + Math.random() * (Hy - vb.y) * 0.85).toFixed(1), r: (0.6 + Math.random() * 1.2).toFixed(2) }, stars);
      s.animate([{ opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }], { duration: 600 + Math.random() * 900, delay: Math.random() * 500, iterations: 8 });
    }
    // sunset colour sweeping down through the hangar: wide soft bands, gold first, then rose and violet
    const sweep = svgEl('g', { 'aria-hidden': 'true' }, room);
    const sweepCols = ['#ffd36a', '#ffae4a', '#ff7a3a', '#f0506a', '#c03a7a', '#7a3090', '#4a2a8a', '#2a1a6a'];
    sweepCols.forEach((col, i) => {
      const hh = vb.height * 0.16;
      const band = svgEl('rect', { x: vb.x - 20, y: vb.y - hh, width: vb.width + 40, height: hh, fill: col, opacity: 0 }, sweep);
      band.style.filter = 'blur(12px)';
      band.animate([{ transform: 'translateY(0px)', opacity: 0 }, { opacity: 0.38, offset: 0.25 }, { opacity: 0.3, offset: 0.75 },
        { transform: `translateY(${(Hy - vb.y + hh * 0.4).toFixed(0)}px)`, opacity: 0 }],
        { duration: duration * 0.55, delay: duration * (0.04 + i * 0.055), easing: 'ease-in-out', fill: 'both' });
    });
    // the sun's road on the floor: glints under it that fade as it goes down
    const road = svgEl('g', { fill: '#ffc46a', opacity: 0 }, room);
    for (let i = 0; i < 9; i++) {
      const yy = Hy + 4 + i * (vb.y + vb.height - Hy - 6) / 9, ww = R * (0.25 + i * 0.12) * (0.7 + Math.random() * 0.5);
      const g = svgEl('rect', { x: sunX - ww / 2 + (Math.random() - 0.5) * 8, y: yy, width: ww, height: 2.2, rx: 1.1 }, road);
      g.animate([{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }], { duration: 500 + Math.random() * 600, iterations: Infinity });
    }
    // a pool of the beam's light on the floor, under the part once it is over the bay
    const pool = svgEl('ellipse', { cx: vb.x + vb.width / 2, cy: Hy + (vb.y + vb.height - Hy) * 0.45, rx: vb.width * 0.16, ry: (vb.y + vb.height - Hy) * 0.35, fill: '#ffd88a', opacity: 0 }, room);
    pool.style.filter = 'blur(8px)';
    room.insertBefore(sweep, night); room.insertBefore(road, night);
    // the sun stays in sight over the coming night until it has gone down through the horizon
    room.insertBefore(sunWrap, stars);
    const horizon = svgEl('line', { x1: vb.x, y1: Hy, x2: vb.x + vb.width, y2: Hy, stroke: '#ffb060', 'stroke-width': 2.5, opacity: 0 }, room);
    const haze = svgEl('g', { stroke: '#ffd9a0', 'stroke-width': 2, 'stroke-linecap': 'round', fill: 'none' }, room);
    const bands = Array.from({ length: 7 }, (_, i) => ({ el: svgEl('path', { opacity: 0 }, haze), y: vb.y + vb.height * (0.3 + i * 0.09), ph: Math.random() * 6 }));
    const f = (p0, p1) => ({ delay: duration * p0, duration: duration * (p1 - p0), easing: 'ease-in-out', fill: 'both' });
    sky.animate([{ opacity: 0 }, { opacity: 0.9 }], f(0, 0.4));
    floor.animate([{ opacity: 0 }, { opacity: 0.85 }], f(0, 0.4));
    horizon.animate([{ opacity: 0 }, { opacity: 0.9, offset: 0.4 }, { opacity: 0.25 }], f(0, 1));
    // the sun sets: down through the horizon, flattening, gold to deep red
    sun.style.transformBox = 'view-box'; sun.style.transformOrigin = `${sunX}px ${Hy}px`;
    sun.animate([{ transform: 'translateY(0px) scale(1, 1)' }, { transform: `translateY(${(R * 0.8).toFixed(0)}px) scale(1.04, .93)`, offset: 0.6 },
      { transform: `translateY(${(R * 2.05).toFixed(0)}px) scale(1.1, .84)` }], { duration: duration, easing: 'linear', fill: 'both' });
    sunWrap.animate([{ opacity: 0 }, { opacity: 1 }], f(0, 0.22));
    sunRed.animate([{ opacity: 0 }, { opacity: 0.88 }], f(0.12, 0.75));
    sunBands.animate([{ opacity: 0 }, { opacity: 0.55, offset: 0.5 }, { opacity: 0.75 }], f(0.15, 0.9));
    sunHalo.animate([{ fill: '#ffb04a', opacity: 0.4 }, { fill: '#c8202a', opacity: 0.55 }], f(0.2, 0.9));
    road.animate([{ opacity: 0 }, { opacity: 0.7, offset: 0.3 }, { opacity: 0 }], f(0.05, 0.9));
    night.animate([{ opacity: 0 }, { opacity: 0.92 }], f(0.45, 1));
    stars.animate([{ opacity: 0 }, { opacity: 1 }], f(0.6, 1));

    // the beam's light on the robot as the part passes over it: a warm wash in front of the robot
    const wash = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    bay.insertBefore(wash, robot.nextSibling);
    const wg = svgEl('radialGradient', { id: uid + '-wash' }, defs);
    [[0, '#ffe2a0', 0.75], [0.5, '#ffb050', 0.3], [1, '#ff9030', 0]].forEach(([o, c, a]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, wg));
    const washDisc = svgEl('circle', { cx: 0, cy: 0, r: vb.width * 0.28, fill: `url(#${uid}-wash)`, opacity: 0 }, wash);
    // the whole page at dusk (Axel's pick): the window goes orange, then dark, except the hangar, which has its own
    // sunset, and the beam, which stays lit through the dusk
    const dusk = pageLayer();
    let duskG = null;
    if (dusk && ride) {
      const vw = innerWidth, vh = innerHeight, so = stage.getBoundingClientRect(), br = bay.getBoundingClientRect();
      const dd = svgEl('defs', {}, dusk);
      const dg = svgEl('linearGradient', { id: uid + '-dusk', x1: 0, y1: 1, x2: 0, y2: 0 }, dd);
      [[0, '#ff8a3a'], [0.45, '#d8506a'], [1, '#5a2a8a']].forEach(([o, c]) => svgEl('stop', { offset: o, 'stop-color': c }, dg));
      const mk = svgEl('mask', { id: uid + '-dmask', maskUnits: 'userSpaceOnUse', x: -50, y: -50, width: vw + 100, height: vh + 100 }, dd);
      svgEl('rect', { x: -50, y: -50, width: vw + 100, height: vh + 100, fill: '#fff' }, mk);
      const hole = svgEl('rect', { x: br.left + 6, y: br.top + 6, width: br.width - 12, height: br.height - 12, rx: 14, fill: '#000' }, mk);
      hole.style.filter = 'blur(10px)';
      const lane = svgEl('path', { d: ride.d, transform: `translate(${so.left.toFixed(1)} ${so.top.toFixed(1)})`, stroke: '#000', 'stroke-width': ride.w * 2.4, 'stroke-linecap': 'round', fill: 'none' }, mk);
      lane.style.filter = 'blur(14px)';
      duskG = svgEl('g', { mask: `url(#${uid}-dmask)` }, dusk);
      const orange = svgEl('rect', { x: -50, y: -50, width: vw + 100, height: vh + 100, fill: `url(#${uid}-dusk)`, opacity: 0 }, duskG);
      const dark = svgEl('rect', { x: -50, y: -50, width: vw + 100, height: vh + 100, fill: '#070a22', opacity: 0 }, duskG);
      orange.animate([{ opacity: 0 }, { opacity: 0.42, offset: 0.55 }, { opacity: 0.25 }], f(0, 0.85));
      dark.animate([{ opacity: 0 }, { opacity: 0.62 }], f(0.4, 1));
      const dstars = svgEl('g', { fill: '#fff', opacity: 0 }, duskG);
      for (let i = 0; i < 40; i++) svgEl('circle', { cx: (Math.random() * vw).toFixed(0), cy: (Math.random() * vh * 0.7).toFixed(0), r: (0.6 + Math.random() * 1.1).toFixed(1) }, dstars);
      dstars.animate([{ opacity: 0 }, { opacity: 0.85 }], f(0.7, 1));
    }
    const toBay = (o, p) => {
      const br = bay.getBoundingClientRect();
      return { x: vb.x + (o.left + p.x - br.left) / (br.width || 1) * vb.width, y: vb.y + (o.top + p.y - br.top) / (br.height || 1) * vb.height, inside: o.left + p.x > br.left };
    };

    // the fire trail in stage pixels, in front of everything
    const fire = svgEl('g', { 'aria-hidden': 'true', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    overlay.insertBefore(fire, overlay.firstChild ? overlay.firstChild.nextSibling : null);
    // A comet of fire (Axel: more prominent): a long tail drawn in segments that taper from the part back,
    // in three layers, a wide blurred glow, the flame and a white-hot core.
    const SEGS = 8, TAIL = 26, TAIL_MAX = 72;
    const layer = (width, opacity, blur) => Array.from({ length: SEGS }, (_, k) => {
      const el = svgEl('path', { 'stroke-width': width * (k + 1) / SEGS, opacity }, fire);
      if (blur) el.style.filter = `blur(${blur}px)`;
      return el;
    });
    const trails = pieces.map(piece => ({
      piece, history: [], width: piece.getBoundingClientRect().width,
      glow: layer(38, 0.4, 5), flame: layer(20, 0.95), core: layer(7, 1),
    }));
    const embers = svgEl('g', {}, fire);
    const heat = t => t < 0.5 ? mix('#8a1b0b', '#ff7a1a', t / 0.5) : mix('#ff7a1a', '#fff3c0', (t - 0.5) / 0.5);
    const beamColour = t => t < 0.5 ? mix('#ffd25a', '#ff8a2a', t / 0.5) : mix('#ff8a2a', '#d8282a', (t - 0.5) / 0.5);
    // the ride's average speed (px per 16 ms), so the comet can tell when the part is diving faster than it climbed
    let arcLen = 0;
    if (ride && ride.c) for (let i = 1, q0 = ride.start; i <= 40; i++) { const q1 = qPt(ride.start, ride.c, ride.slot, i / 40); arcLen += Math.hypot(q1.x - q0.x, q1.y - q0.y); q0 = q1; }
    const avgV = Math.max(0.5, (arcLen || 400) / duration * 16);
    const start = performance.now();
    let raf = 0, alive = true;
    (function frame(stamp) {
      if (!alive) return;
      const now = stamp || performance.now();
      const t = Math.min(1, (now - start) / duration), o = stage.getBoundingClientRect();
      let lead = null;
      const dt = Math.max(1, now - (frame.last || now - 16)); frame.last = now;
      for (const tr of trails) {
        const r = tr.piece.getBoundingClientRect();
        const p = { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 };
        lead = lead || p;
        // how fast the part is going (px per 16 ms): the comet stretches, widens and throws more sparks with speed
        const prev = tr.history[tr.history.length - 1];
        const mv = prev ? Math.hypot(p.x - prev.x, p.y - prev.y) : 0, v = mv / dt * 16;
        tr.v = (tr.v || 0) * 0.6 + v * 0.4;
        // 0 while it climbs, rising from the top of the arc, 1 once it is falling about three and a half times as fast as average
        const fast = Math.max(0, Math.min(1, (tr.v / avgV - 1) / 2.5));
        if (prev && mv > 0.5) { tr.dir = { x: (p.x - prev.x) / mv, y: (p.y - prev.y) / mv }; }
        tr.last = p;
        tr.history.push(p);
        while (tr.history.length > TAIL + (TAIL_MAX - TAIL) * fast) tr.history.shift();
        const h = tr.history, flicker = 0.85 + Math.random() * 0.3, boost = 1 + fast * 0.7;
        for (let k = 0; k < SEGS; k++) {
          // segment k covers its share of the tail; the last segment ends at the part and is the widest
          const a = Math.floor(h.length * k / SEGS), b = Math.min(h.length - 1, Math.ceil(h.length * (k + 1) / SEGS));
          const d = h.slice(a, b + 1).map((q, i) => (i ? 'L' : 'M') + q.x.toFixed(1) + ' ' + q.y.toFixed(1)).join(' ');
          const f = (k + 1) / SEGS; // 0 at the tail's end, 1 at the part
          for (const [paths, base, warm] of [[tr.glow, 38, -0.2], [tr.flame, 20, 0], [tr.core, 7, 0.35]]) {
            paths[k].setAttribute('d', d || 'M0 0');
            paths[k].setAttribute('stroke', heat(Math.max(0, Math.min(1, t * 0.8 + f * 0.35 + warm))));
            paths[k].setAttribute('stroke-width', (base * f * flicker * boost).toFixed(1));
          }
        }
        // the part itself glows red-hot, heating towards white as it nears the robot, until it locks in
        const glowA = heat(Math.min(1, 0.25 + t * 0.75)), glowB = heat(Math.max(0, t * 0.6));
        tr.piece.style.filter = `sepia(1) saturate(${(4 + t * 3).toFixed(1)}) hue-rotate(-28deg) brightness(${(1.05 + t * 0.35 + (flicker - 1) * 0.4).toFixed(2)})`
          + ` drop-shadow(0 0 ${(5 + t * 6).toFixed(0)}px ${glowA}) drop-shadow(0 0 ${(12 + t * 12).toFixed(0)}px ${glowB})`;
        // at speed, streaks of fire tear off behind the part, like a comet's
        if (fast > 0.2 && tr.dir) {
          for (let n = 0; n < 1 + Math.round(fast * 2); n++) {
            const side = (Math.random() - 0.5) * tr.width * 0.7, len = 40 + Math.random() * 70 * fast;
            const sx = p.x - tr.dir.y * side - tr.dir.x * 8, sy = p.y + tr.dir.x * side - tr.dir.y * 8;
            const st = svgEl('path', { d: `M${sx.toFixed(1)} ${sy.toFixed(1)} l${(-tr.dir.x * len).toFixed(1)} ${(-tr.dir.y * len).toFixed(1)}`,
              stroke: heat(0.55 + Math.random() * 0.45), 'stroke-width': (1.2 + Math.random() * 2.2 * fast).toFixed(1) }, fire);
            st.animate([{ opacity: 0.95, transform: 'translate(0px, 0px)' }, { opacity: 0, transform: `translate(${(-tr.dir.x * 34).toFixed(1)}px, ${(-tr.dir.y * 34).toFixed(1)}px)` }],
              { duration: 240 + Math.random() * 120, easing: 'ease-out', fill: 'forwards' }).finished.then(() => st.remove(), () => st.remove());
          }
        }
        for (let n = 0; n < 2 + Math.round(fast * 4); n++) {
          const e = svgEl('circle', { cx: p.x + (Math.random() - 0.5) * tr.width * 0.5, cy: p.y + (Math.random() - 0.5) * tr.width * 0.3, r: 1.8 + Math.random() * 3.2, fill: heat(Math.min(1, t + Math.random() * 0.3)) }, embers);
          e.style.filter = 'drop-shadow(0 0 3px #ff7a1a)';
          e.animate([{ opacity: 1, transform: 'translate(0,0)' }, { opacity: 0, transform: `translate(${(Math.random() - 0.5) * 44}px, ${14 + Math.random() * 46}px)` }],
            { duration: 550 + Math.random() * 300, fill: 'forwards' }).finished.then(() => e.remove(), () => e.remove());
        }
      }
      // the beam: gold to orange to red with the sunset, and dimmer behind the part
      if (ride && lead) {
        const k = Math.max(0, Math.min(1, ((lead.x - ride.ax) * (ride.bx - ride.ax) + (lead.y - ride.ay) * (ride.by - ride.ay)) / (ride.L * ride.L)));
        const c = beamColour(t);
        ride.stops.forEach(s => s.setAttribute('stop-color', c));
        ride.stops[1].setAttribute('offset', Math.max(0, k - 0.04).toFixed(3));
        ride.stops[2].setAttribute('offset', Math.min(1, k + 0.02).toFixed(3));
        ride.stops[0].setAttribute('stop-opacity', (0.3 - t * 0.2).toFixed(2));
        ride.stops[1].setAttribute('stop-opacity', (0.3 - t * 0.2).toFixed(2));
        const cc = mix('#fff6d2', '#ffb07a', t);
        ride.coreStops.forEach(s => s.setAttribute('stop-color', cc));
        ride.coreStops[1].setAttribute('offset', Math.max(0, k - 0.04).toFixed(3));
        ride.coreStops[2].setAttribute('offset', Math.min(1, k + 0.02).toFixed(3));
      }
      // the beam's light follows the part over the bay: on the robot and in a pool on the floor
      if (lead) {
        const q = toBay(o, lead), on = q.inside ? Math.min(1, t * 1.6) : 0;
        washDisc.setAttribute('cx', q.x.toFixed(1)); washDisc.setAttribute('cy', q.y.toFixed(1));
        washDisc.setAttribute('opacity', (0.5 * on).toFixed(2));
        pool.setAttribute('cx', q.x.toFixed(1)); pool.setAttribute('opacity', (0.35 * on).toFixed(2));
      }
      // a light haze over the bay as the heat comes down the beam
      bands.forEach(b => {
        let d = '';
        for (let k = 0; k <= 24; k++) {
          const x = vb.x + vb.width * k / 24;
          const y = b.y - t * 30 + Math.sin(k * 0.9 + b.ph + now / 90) * (2 + t * 5);
          d += (k ? ' L' : 'M') + x.toFixed(0) + ' ' + y.toFixed(1);
        }
        b.el.setAttribute('d', d); b.el.setAttribute('opacity', (0.14 * Math.sin(Math.PI * Math.min(1, t * 1.2))).toFixed(2));
      });
      raf = requestAnimationFrame(frame);
    })();
    const handoff = { room, night, stars, horizon, sky, floor, Hy, claimed: false };
    return () => {
      alive = false; cancelAnimationFrame(raf);
      // the comet hits: a hot shock ring and a spray of sparks thrown on in the direction it was going
      if (typeof document !== 'undefined') {
        // its own layer on the stage: the flight's overlay is hidden the moment the part lands
        const hitSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        hitSvg.setAttribute('aria-hidden', 'true');
        hitSvg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:6';
        stage.appendChild(hitSvg);
        const hit = svgEl('g', { fill: 'none' }, hitSvg);
        const hanims = [];
        for (const tr of trails) {
          if (!tr.last) continue;
          const { x, y } = tr.last, dir = tr.dir || { x: 1, y: 0 };
          const ring = svgEl('circle', { cx: x, cy: y, r: 10, stroke: '#fff1c0', 'stroke-width': 4 }, hit);
          ring.style.transformBox = 'fill-box'; ring.style.transformOrigin = 'center';
          hanims.push(ring.animate([{ transform: 'scale(.4)', opacity: 1, stroke: '#fff1c0' }, { transform: 'scale(5.5)', opacity: 0, stroke: '#ff5a1a' }],
            { duration: 460, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }));
          const flash = svgEl('circle', { cx: x, cy: y, r: tr.width * 0.7, fill: '#ffd27a' }, hit);
          flash.style.filter = 'blur(6px)';
          hanims.push(flash.animate([{ opacity: 0.9 }, { opacity: 0 }], { duration: 320, easing: 'ease-out', fill: 'forwards' }));
          for (let n = 0; n < 16; n++) {
            const a = Math.atan2(dir.y, dir.x) + (Math.random() - 0.5) * 2.4, dist = 30 + Math.random() * 70;
            const sp = svgEl('circle', { cx: x, cy: y, r: (1.5 + Math.random() * 2.5).toFixed(1), fill: heat(0.6 + Math.random() * 0.4) }, hit);
            hanims.push(sp.animate([{ transform: 'translate(0px, 0px)', opacity: 1 },
              { transform: `translate(${(Math.cos(a) * dist).toFixed(1)}px, ${(Math.sin(a) * dist + 18).toFixed(1)}px)`, opacity: 0 }],
              { duration: 420 + Math.random() * 300, easing: 'cubic-bezier(.15,.7,.4,1)', fill: 'forwards' }));
          }
        }
        Promise.allSettled(hanims.map(a => a.finished)).then(() => hitSvg.remove());
      }
      for (const tr of trails) tr.piece.style.filter = '';
      fire.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: 'forwards' }).finished.then(() => fire.remove(), () => fire.remove());
      haze.remove(); sunWrap.remove(); road.remove(); pool.remove(); sweep.remove();
      wash.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).finished.then(() => wash.remove(), () => wash.remove());
      if (dusk) dusk.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1100, easing: 'ease-in-out', fill: 'forwards' }).finished
        .then(() => dusk.remove(), () => dusk.remove());
      if (ride) ride.under.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, easing: 'ease-out', fill: 'forwards' }).finished
        .then(() => ride.under.remove(), () => ride.under.remove());
      pendingNight = handoff;
      setTimeout(() => {
        if (handoff.claimed) return;
        if (pendingNight === handoff) pendingNight = null;
        room.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).finished.then(() => room.remove(), () => room.remove());
      }, 120);
    };
  }
  function mix(a, b, t) {
    const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16));
    return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join('');
  }

  // Sun Vulcan's landing (Axel's picks, 2026-12-12: "Sunrise in the hangar", "Three domains on the back wall" and
  // "Bigger solar flare"). The part locks in at night. The floor becomes a horizon and a big sun rises behind the
  // robot, so the robot stands against it. Its light runs out over the back wall in one sweep and finds a panorama
  // there: sky in the sky member's blue, the sea in teal on the left, hills with a gold rim on the right. Then the
  // hip frame fires the solar flare, bigger and longer than before: three waves of rays, two rings and a long streak,
  // and the night burns away. Bay units, about 4.6 s from contact.
  const SVL = { glow: 0, line: 300, rise: [450, 2300], sweep: [1300, 1500], flare: 2650, out: 900 };
  function svLanding({ robot, bbox }) {
    const nightRoom = pendingNight; pendingNight = null;
    if (nightRoom) nightRoom.claimed = true;
    const { bay, vb } = bayBox(robot);
    const uid = 'svl-' + Math.random().toString(36).slice(2, 8);
    const cx = bbox.x + bbox.width / 2, cy = bbox.y + bbox.height / 2;
    const Hy = nightRoom ? nightRoom.Hy : vb.y + vb.height * 0.9;
    const anims = [], keep = a => (anims.push(a), a);
    const room = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    bay.insertBefore(room, robot);
    const defs = svgEl('defs', {}, room);
    const grad = (id, stops, attrs = { x1: 0, y1: 0, x2: 0, y2: 1 }) => {
      const g = svgEl('linearGradient', { id: uid + id, ...attrs }, defs);
      stops.forEach(([o, c, a = 1]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g));
      return `url(#${uid + id})`;
    };
    const fade = (node, t0, dur, to, from = 0) =>
      keep(node.animate([{ opacity: from }, { opacity: to }], { delay: t0, duration: dur, easing: 'ease-in-out', fill: 'both' }));
    // a dark room of its own, in case the flight's night didn't reach the landing (a done() without a flight)
    if (!nightRoom) fade(svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: '#060a20' }, room), 0, 250, 0.85);

    // the back-wall panorama, dark at first, lit in one sweep from the sun
    const R = Math.max(60, Math.min(90, vb.width * 0.2));
    const sunY = Math.min(cy, Hy - R * 0.6);
    const wall = svgEl('g', {}, room);
    const dawn = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: Hy - vb.y, opacity: 0,
      fill: grad('-dawn', [[0, '#1b3f7a'], [0.5, '#4a98d8'], [0.85, '#a6dcff'], [1, '#ffd690']]) }, wall);
    const lit = svgEl('g', {}, wall);
    // mask: a soft disc of light growing out from the sun
    const mg = svgEl('radialGradient', { id: uid + '-mg' }, defs);
    [[0, 1], [0.8, 1], [1, 0]].forEach(([o, a]) => svgEl('stop', { offset: o, 'stop-color': '#fff', 'stop-opacity': a }, mg));
    const mask = svgEl('mask', { id: uid + '-m', maskUnits: 'userSpaceOnUse', x: vb.x - 200, y: vb.y - 200, width: vb.width + 400, height: vb.height + 400 }, defs);
    const reach = Math.hypot(Math.max(cx - vb.x, vb.x + vb.width - cx), Math.max(sunY - vb.y, vb.y + vb.height - sunY)) * 1.15;
    const disc = svgEl('circle', { cx, cy: sunY, r: reach, fill: `url(#${uid}-mg)` }, mask);
    disc.style.transformBox = 'view-box'; disc.style.transformOrigin = `${cx}px ${sunY}px`;
    keep(disc.animate([{ transform: 'scale(0.02)' }, { transform: 'scale(1)' }], { delay: SVL.sweep[0], duration: SVL.sweep[1], easing: 'cubic-bezier(.3,.1,.4,1)', fill: 'both' }));
    lit.setAttribute('mask', `url(#${uid}-m)`);
    // sky: bands of cloud in the sky member's blue
    const clouds = svgEl('g', { fill: 'none', stroke: SV_DOMAINS[0][0], 'stroke-linecap': 'round' }, lit);
    for (let i = 0; i < 6; i++) {
      const y = vb.y + (Hy - vb.y) * (0.12 + i * 0.1), x = vb.x + Math.random() * vb.width * 0.4, w = vb.width * (0.35 + Math.random() * 0.35);
      svgEl('path', { d: `M${x.toFixed(0)} ${y.toFixed(0)} Q${(x + w / 2).toFixed(0)} ${(y - 5).toFixed(0)} ${(x + w).toFixed(0)} ${y.toFixed(0)}`,
        'stroke-width': (2.5 + Math.random() * 3).toFixed(1), opacity: (0.45 + Math.random() * 0.35).toFixed(2) }, clouds);
    }
    clouds.style.filter = 'blur(1.2px)';
    // sea on the left: rows of waves in teal, below a far horizon
    const farY = Hy - vb.height * 0.16, coast = vb.x + vb.width * 0.5;
    svgEl('rect', { x: vb.x, y: farY, width: coast - vb.x + 60, height: Hy - farY, fill: grad('-sea', [[0, '#1f8f86'], [1, '#0b3d3a']]), opacity: 0.85 }, lit);
    const waves = svgEl('g', { fill: 'none', stroke: '#9ff5ea', 'stroke-linecap': 'round' }, lit);
    for (let r = 0; r < 5; r++) {
      const y = farY + (Hy - farY) * (0.15 + r * 0.19);
      let d = '';
      for (let x = vb.x; x <= coast; x += 14) d += `${d ? ' Q' : 'M'}${d ? `${(x - 7).toFixed(0)} ${(y - 3).toFixed(1)} ` : ''}${x.toFixed(0)} ${y.toFixed(1)}`;
      const wv = svgEl('path', { d, 'stroke-width': 1.4 + r * 0.25, opacity: (0.45 + r * 0.1).toFixed(2) }, waves);
      wv.animate([{ transform: 'translateX(0px)' }, { transform: 'translateX(7px)' }], { duration: 900 + r * 120, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
    }
    // land on the right: hills with a gold rim
    // the first point is as high as the far sea, so the hills rise out of the water with no corner of sea showing
    const peaks = [[0, 0.165], [0.16, 0.12], [0.34, 0.15], [0.55, 0.2], [0.75, 0.13], [0.9, 0.17], [1, 0.11]];
    const ridge = peaks.map(([k, h]) => [coast - 14 + (vb.x + vb.width - coast + 14) * k, Hy - h * vb.height]);
    const ridgeD = 'M' + ridge.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
    svgEl('path', { d: `${ridgeD} L${vb.x + vb.width} ${Hy} L${coast - 44} ${Hy} Z`, fill: grad('-land', [[0, '#5a3a12'], [1, '#2a1a08']]), opacity: 0.92 }, lit);
    const rimGlow = svgEl('path', { d: ridgeD, fill: 'none', stroke: SV_DOMAINS[2][0], 'stroke-width': 6, opacity: 0.8, 'stroke-linejoin': 'round' }, lit);
    rimGlow.style.filter = 'blur(3px)';
    svgEl('path', { d: ridgeD, fill: 'none', stroke: '#ffd98a', 'stroke-width': 2, 'stroke-linejoin': 'round' }, lit);
    fade(dawn, SVL.sweep[0], SVL.sweep[1] * 0.9, 0.85);
    // the night and its stars fade as the sun comes up
    if (nightRoom) {
      keep(nightRoom.night.animate([{ opacity: 0.92 }, { opacity: 0.25 }], { delay: SVL.rise[0], duration: SVL.rise[1], easing: 'ease-in-out', fill: 'forwards' }));
      keep(nightRoom.stars.animate([{ opacity: 1 }, { opacity: 0 }], { delay: SVL.rise[0], duration: SVL.rise[1] * 0.8, fill: 'forwards' }));
      keep(nightRoom.sky.animate([{ opacity: 0.9 }, { opacity: 0 }], { delay: SVL.rise[0], duration: SVL.rise[1], fill: 'forwards' }));
    }

    // the floor becomes a horizon: a line of light across the bay, then the sun comes up through it
    const floorLine = svgEl('g', {}, room);
    const hl = svgEl('line', { x1: vb.x, y1: Hy, x2: vb.x + vb.width, y2: Hy, stroke: '#ffe4a6', 'stroke-width': 2.4 }, floorLine);
    const hg = svgEl('line', { x1: vb.x, y1: Hy, x2: vb.x + vb.width, y2: Hy, stroke: '#ffb04a', 'stroke-width': 9, opacity: 0.7 }, floorLine);
    hg.style.filter = 'blur(4px)';
    for (const l of [hl, hg]) { l.style.transformBox = 'view-box'; l.style.transformOrigin = `${cx}px ${Hy}px`; }
    keep(floorLine.animate([{ opacity: 0 }, { opacity: 1 }], { delay: SVL.line, duration: 300, fill: 'both' }));
    keep(hl.animate([{ transform: 'scale(0, 1)' }, { transform: 'scale(1, 1)' }], { delay: SVL.line, duration: 700, easing: 'ease-out', fill: 'both' }));
    keep(hg.animate([{ transform: 'scale(0, 1)' }, { transform: 'scale(1, 1)' }], { delay: SVL.line, duration: 700, easing: 'ease-out', fill: 'both' }));
    const clip = svgEl('clipPath', { id: uid + '-c' }, defs);
    svgEl('rect', { x: vb.x - 300, y: vb.y - 300, width: vb.width + 600, height: Hy - vb.y + 300 }, clip);
    const sunWrap = svgEl('g', { 'clip-path': `url(#${uid}-c)` });
    wall.insertBefore(sunWrap, lit);
    const sunG = svgEl('g', {}, sunWrap);
    const bodyG = svgEl('radialGradient', { id: uid + '-sun' }, defs);
    [[0, '#fffbe4'], [0.6, '#ffe07a'], [1, '#ffa82e']].forEach(([o, c]) => svgEl('stop', { offset: o, 'stop-color': c }, bodyG));
    const halo = svgEl('circle', { cx, cy: sunY, r: R * 2.2, fill: '#ffb84a', opacity: 0.4 }, sunG);
    halo.style.filter = 'blur(16px)';
    const rays = svgEl('g', { stroke: '#ffd45a', 'stroke-linecap': 'round', 'stroke-width': R * 0.09 }, sunG);
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, r0 = R * 1.25, r1 = R * (i % 2 ? 1.75 : 2.05);
      svgEl('line', { x1: (cx + Math.cos(a) * r0).toFixed(1), y1: (sunY + Math.sin(a) * r0).toFixed(1), x2: (cx + Math.cos(a) * r1).toFixed(1), y2: (sunY + Math.sin(a) * r1).toFixed(1) }, rays);
    }
    rays.style.transformBox = 'view-box'; rays.style.transformOrigin = `${cx}px ${sunY}px`;
    keep(rays.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(40deg)' }], { delay: SVL.rise[0], duration: SVL.rise[1] + SVL.flare, easing: 'linear', fill: 'both' }));
    svgEl('circle', { cx, cy: sunY, r: R, fill: `url(#${uid}-sun)` }, sunG);
    const drop = Hy + R * 2.3 - sunY;
    keep(sunG.animate([{ transform: `translateY(${drop.toFixed(1)}px)` }, { transform: 'translateY(0px)' }],
      { delay: SVL.rise[0], duration: SVL.rise[1], easing: 'cubic-bezier(.25,.1,.25,1)', fill: 'both' }));

    // a small warm glow at the part as it locks in at night
    const front = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, bay);
    const ember = svgEl('circle', { cx, cy, r: Math.max(14, Math.max(bbox.width, bbox.height) * 0.45), fill: '#ff9a3a' }, front);
    ember.style.filter = 'blur(8px)';
    keep(ember.animate([{ opacity: 0 }, { opacity: 0.75, offset: 0.2 }, { opacity: 0.4, offset: 0.6 }, { opacity: 0.9 }], { delay: SVL.glow, duration: SVL.flare, fill: 'both' }));
    keep(ember.animate([{ opacity: 0.9 }, { opacity: 0 }], { delay: SVL.flare, duration: 300, fill: 'forwards' }));

    // the bigger solar flare, then the night burns away and the hangar comes back
    const flare = new Promise(r => setTimeout(r, SVL.flare)).then(() => svFlare(bay, vb, bbox, front));
    const out = { delay: SVL.flare + 900, duration: SVL.out, easing: 'ease-in-out', fill: 'forwards' };
    keep(room.animate([{ opacity: 1 }, { opacity: 0 }], out));
    if (nightRoom) keep(nightRoom.room.animate([{ opacity: 1 }, { opacity: 0 }], out));
    return Promise.allSettled([...anims.map(a => a.finished), flare]).then(() => {
      room.remove(); front.remove(); if (nightRoom) nightRoom.room.remove();
    });
  }

  // Sun Vulcan's solar flare, bigger and longer (Axel's pick): a warm wash over the bay, a long lens streak with a
  // cross, two hot rings one after the other, a white core that pulses, and three waves of uneven white-hot rays that
  // reach past the robot.
  function svFlare(bay, vb, bbox, group) {
    const cx = bbox.x + bbox.width / 2, cy = bbox.y + bbox.height / 2;
    const reach = Math.max(130, Math.min(270, Math.max(bbox.width, bbox.height) * 2.4));
    const anims = [];
    const centred = node => { node.style.transformBox = 'view-box'; node.style.transformOrigin = `${cx}px ${cy}px`; return node; };
    const wash = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: '#ffd27a' }, group);
    anims.push(wash.animate([{ opacity: 0 }, { opacity: 0.5, offset: 0.12 }, { opacity: 0.2, offset: 0.5 }, { opacity: 0 }], { duration: 1100, easing: 'ease-out', fill: 'forwards' }));
    const defs = svgEl('defs', {}, group);
    const gid = 'svf-' + Math.random().toString(36).slice(2, 8);
    const grad = svgEl('linearGradient', { id: gid, x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
    [[0, 0], [0.4, 0.55], [0.5, 1], [0.6, 0.55], [1, 0]].forEach(([o, a]) => svgEl('stop', { offset: o, 'stop-color': '#fff7d6', 'stop-opacity': a }, grad));
    const streak = centred(svgEl('rect', { x: vb.x - vb.width * 0.3, y: cy - 7, width: vb.width * 1.6, height: 14, fill: `url(#${gid})` }, group));
    streak.style.filter = 'blur(1.5px)';
    anims.push(streak.animate([{ opacity: 0, transform: 'scale(.2,1)' }, { opacity: 1, transform: 'scale(1,1.2)', offset: 0.2 }, { opacity: 0.8, transform: 'scale(1.05,.8)', offset: 0.6 }, { opacity: 0, transform: 'scale(1.15,.3)' }],
      { duration: 1100, easing: 'ease-out', fill: 'forwards' }));
    const cross = centred(svgEl('rect', { x: cx - 4, y: cy - reach * 0.95, width: 8, height: reach * 1.9, fill: '#fff7d6' }, group));
    anims.push(cross.animate([{ opacity: 0, transform: 'scale(1,.2)' }, { opacity: 0.85, transform: 'scale(1,1)', offset: 0.2 }, { opacity: 0 }],
      { duration: 800, easing: 'ease-out', fill: 'forwards' }));
    for (const [delay, colour, width] of [[0, '#ff9f2e', 10], [260, '#ffd45a', 6]]) {
      const ring = centred(svgEl('circle', { cx, cy, r: reach * 0.3, fill: 'none', stroke: colour, 'stroke-width': width }, group));
      anims.push(ring.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(.4)', offset: 0.04 }, { opacity: 0, transform: 'scale(2.4)' }], { delay, duration: 900, easing: 'ease-out', fill: 'both' }));
    }
    const corona = centred(svgEl('circle', { cx, cy, r: reach * 0.32, fill: '#ffcf5a', opacity: 0 }, group));
    corona.style.filter = 'blur(10px)';
    anims.push(corona.animate([{ opacity: 0, transform: 'scale(.5)' }, { opacity: 0.8, transform: 'scale(1)', offset: 0.2 }, { opacity: 0.5, transform: 'scale(.9)', offset: 0.45 },
      { opacity: 0.8, transform: 'scale(1.05)', offset: 0.7 }, { opacity: 0, transform: 'scale(1.3)' }], { duration: 1600, easing: 'ease-in-out', fill: 'both' }));
    const core = centred(svgEl('circle', { cx, cy, r: reach * 0.2, fill: '#fffbe8' }, group));
    anims.push(core.animate([{ opacity: 1, transform: 'scale(.5)' }, { opacity: 1, transform: 'scale(1.25)', offset: 0.2 }, { opacity: 0.8, transform: 'scale(1)', offset: 0.45 },
      { opacity: 0.95, transform: 'scale(1.15)', offset: 0.7 }, { opacity: 0, transform: 'scale(1.4)' }], { duration: 1500, easing: 'ease-out', fill: 'forwards' }));
    // three waves of uneven rays, each turned half a step from the last and slower
    [[0, 0, 1, 700], [Math.PI / 12, 230, 0.85, 850], [0, 520, 1.15, 1100]].forEach(([turn, delay, size, duration]) => {
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6 - Math.PI / 2 + turn, long = i % 2 === 0;
        const r0 = reach * 0.16, r1 = reach * size * (long ? 1 : 0.72) * (0.75 + Math.random() * 0.55), w = long ? 0.1 : 0.075;
        const pt = (r, da) => `${(cx + Math.cos(a + da) * r).toFixed(1)} ${(cy + Math.sin(a + da) * r).toFixed(1)}`;
        const ray = centred(svgEl('g', {}, group));
        svgEl('path', { d: `M${pt(r0, -w)} L${pt(r1, 0)} L${pt(r0, w)} Z`, fill: long ? '#ffbf2e' : '#ff9a2b' }, ray);
        svgEl('path', { d: `M${pt(r0, -w * 0.4)} L${pt(r1 * 0.92, 0)} L${pt(r0, w * 0.4)} Z`, fill: '#fffbe8' }, ray);
        const fly = (travel, scale) => `translate(${Math.cos(a) * r1 * travel}px, ${Math.sin(a) * r1 * travel}px) scale(${scale})`;
        anims.push(ray.animate([
          { opacity: 0, transform: fly(0, .2) },
          { opacity: 1, transform: fly(.08, .95), offset: .18 },
          { opacity: .75, transform: fly(.42, 1), offset: .4 },
          { opacity: 1, transform: fly(.77, .75), offset: .58 },
          { opacity: 0, transform: fly(1.3, .22) },
        ], { duration, delay: delay + Math.random() * 50, easing: 'ease-out', fill: 'both' }));
      }
    });
    return Promise.allSettled(anims.map(x => x.finished));
  }

  // Denziman flight (Axel's pick "Brighter lightning flight"): the spine rides a crackling arc that glows, with
  // forks flickering off its sides and sparks falling away behind it, and the spine itself glows as it rides.
  // Stage pixels, redrawn every frame with new jitter.
  function electricTrail({ overlay, pieces, stage }) {
    const group = svgEl('g', { 'aria-hidden': 'true', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    overlay.insertBefore(group, overlay.firstChild ? overlay.firstChild.nextSibling : null);
    const sparks = svgEl('g', {}, group);
    // several strands per piece, each with its own jitter, so the arc forks and rejoins; plus side forks
    const trails = pieces.map(piece => {
      const halo = svgEl('path', { stroke: DZ_BLUE, 'stroke-width': 20, opacity: 0.5 }, group);
      halo.style.filter = 'blur(6px)';
      const forkGlow = svgEl('path', { stroke: DZ_BLUE, 'stroke-width': 5, opacity: 0.55 }, group);
      forkGlow.style.filter = 'blur(2px)';
      const t = {
        piece, history: [], halo, forkGlow,
        glow: svgEl('path', { stroke: DZ_BLUE, 'stroke-width': 9, opacity: 0.65 }, group),
        strands: [0, 1].map(() => svgEl('path', { stroke: '#bff1ff', 'stroke-width': 1.6, opacity: 0.85 }, group)),
        forks: svgEl('path', { stroke: '#cff4ff', 'stroke-width': 1.5, opacity: 0.9 }, group),
        core: svgEl('path', { stroke: '#ffffff', 'stroke-width': 3.2 }, group),
        filter: piece.style.filter || '',
      };
      piece.style.filter = 'drop-shadow(0 0 5px #4dcfff) brightness(1.35)';
      return t;
    });
    let raf = 0, alive = true, live = 0;
    const jag = (pts, amp = 1) => {
      if (pts.length < 2) return '';
      let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
        const j = (Math.random() - 0.5) * Math.min(20, 4 + len * 0.6) * amp;
        d += ` L${((a.x + b.x) / 2 - dy / len * j).toFixed(1)} ${((a.y + b.y) / 2 + dx / len * j).toFixed(1)} L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      }
      return d;
    };
    // a fork leaves the arc, kinks, and sometimes splits again
    const fork = p => {
      const a = Math.random() * Math.PI * 2, l = 14 + Math.random() * 24;
      const k = [p.x + Math.cos(a) * l * 0.5 + (Math.random() - 0.5) * 8, p.y + Math.sin(a) * l * 0.5 + (Math.random() - 0.5) * 8];
      const e = [p.x + Math.cos(a) * l, p.y + Math.sin(a) * l];
      let d = `M${p.x.toFixed(1)} ${p.y.toFixed(1)} L${k[0].toFixed(1)} ${k[1].toFixed(1)} L${e[0].toFixed(1)} ${e[1].toFixed(1)} `;
      if (Math.random() < 0.45) {
        const a2 = a + (Math.random() < 0.5 ? -0.8 : 0.8), l2 = l * 0.5;
        d += `M${k[0].toFixed(1)} ${k[1].toFixed(1)} L${(k[0] + Math.cos(a2) * l2).toFixed(1)} ${(k[1] + Math.sin(a2) * l2).toFixed(1)} `;
      }
      return d;
    };
    // a spark drops off the arc and falls away, fading
    const spark = p => {
      if (live > 70) return;
      live++;
      const s = svgEl('circle', { cx: p.x.toFixed(1), cy: p.y.toFixed(1), r: (1.2 + Math.random() * 1.6).toFixed(1), fill: Math.random() < 0.6 ? '#ffffff' : '#9fe8ff' }, sparks);
      const dx = (Math.random() - 0.5) * 50, fall = 30 + Math.random() * 50;
      s.animate([{ opacity: 1, transform: 'translate(0px, 0px)' }, { opacity: 0.9, transform: `translate(${(dx * 0.5).toFixed(1)}px, ${(fall * 0.2).toFixed(1)}px)`, offset: 0.35 },
        { opacity: 0, transform: `translate(${dx.toFixed(1)}px, ${fall.toFixed(1)}px)` }], { duration: 450 + Math.random() * 350, easing: 'ease-in', fill: 'forwards' })
        .finished.then(() => { s.remove(); live--; }, () => { s.remove(); live--; });
    };
    (function frame() {
      if (!alive) return;
      const origin = stage.getBoundingClientRect();
      for (const t of trails) {
        const r = t.piece.getBoundingClientRect();
        const here = { x: r.left - origin.left + r.width / 2, y: r.top - origin.top + r.height / 2 };
        t.history.push(here);
        if (t.history.length > 14) t.history.shift();
        const d = jag(t.history);
        t.halo.setAttribute('d', d); t.glow.setAttribute('d', d); t.core.setAttribute('d', d);
        for (const strand of t.strands) strand.setAttribute('d', jag(t.history, 1.4));
        let f = '';
        for (let i = 1; i < t.history.length - 1; i++) if (Math.random() < 0.4) f += fork(t.history[i]);
        t.forks.setAttribute('d', f); t.forkGlow.setAttribute('d', f);
        // the halo breathes a little, like a live arc
        t.halo.setAttribute('opacity', (0.35 + Math.random() * 0.3).toFixed(2));
        if (Math.random() < 0.8) spark(here);
        if (Math.random() < 0.4 && t.history.length > 3) spark(t.history[Math.floor(Math.random() * (t.history.length - 1))]);
      }
      raf = requestAnimationFrame(frame);
    })();
    return () => {
      alive = false; cancelAnimationFrame(raf);
      for (const t of trails) t.piece.style.filter = t.filter;
      group.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).finished
        .then(() => group.remove(), () => group.remove());
    };
  }

  // Denziman: on contact the last bolt from the storm has just hit; sparks burst from the landing points, the bay
  // blacks out and becomes a circuit board ("Hangar becomes the board"), the current draws the key's emblem on the
  // back wall in traces ("Emblem in traces"), then surges out of the joint and outlines the whole finished mecha in
  // electricity, every part still to come included ("Surge through the robot"), until the lights come back.
  function sparkBurst(ctx) {
    const ride = dzRide;
    dzRide = null;
    const layers = [residualCrackle(ctx), sparkRing(ctx), blackoutReboot(ctx), circuitBay(ctx), dzEmblemWall(ctx), dzSurge(ctx)];
    // with no storm overhead (the key shown without its click), the old bolt from the ceiling lights stands in
    if (ride && ride.hand) layers.push(dzRideOut(ride, 1000, DZL.start + DZE.at + 400));
    else { layers.push(lightningStrike(ctx)); if (ride) layers.push(dzRideOut(ride, 600)); }
    // Return when every layer has finished, so the HQ waits before redrawing the robot.
    return Promise.allSettled(layers);
  }

  // Bay geometry shared by the bay-wide effects.
  function bayBox(robot) {
    const bay = robot.ownerSVGElement || robot;
    const vb = bay.viewBox && bay.viewBox.baseVal && bay.viewBox.baseVal.width ? bay.viewBox.baseVal : { x: 0, y: 0, width: 400, height: 560 };
    return { bay, vb };
  }

  // Denziman landing timing: the bay goes dark almost at once and stays dark while the board spreads, the emblem
  // draws and the surge outlines the robot; then the light banks come back. Times in ms after contact.
  const DZL = { start: 120, dark: 4600, reboot: 760 };
  const DZE = { at: 1250, frame: 1000, bolt: 2500 };      // the emblem on the back wall
  const DZS = { at: 2350, spread: 1500 };                  // the surge round the mecha
  // the Denziman key's face (keys/vector-keys.js), in key units (240 x 260)
  const DZ_KEY = {
    frame: 'M64 10 H176 L230 64 V196 L176 250 H64 L10 196 V64 Z',
    emblem: 'M140 40 L82 122 L114 122 L92 176 L164 96 L130 96 L158 40 Z',
    lines: ['M44 70 H60 L72 82 V118', 'M46 140 H66 L78 152', 'M196 64 V96 L184 108', 'M200 128 V160 L188 172', 'M58 100 H70', 'M170 40 V60'],
    pads: [[44, 70], [46, 140], [196, 64], [200, 128], [58, 100], [170, 40]],
  };
  const DZ_KS = 1.15, DZ_KC = [200, 250];   // the emblem's size and centre on the back wall (bay units)
  const dzKeyToBay = ([x, y]) => [DZ_KC[0] + (x - 120) * DZ_KS, DZ_KC[1] + (y - 130) * DZ_KS];

  // Hangar becomes the board: in the dark, main buses run from the joint down to the floor and up to the ceiling and
  // out to both walls; traces branch off them at right angles all over the walls, each ending in a part on the board
  // (a chip, a light or a contact) that lights when the first pulse reaches it; four feed the emblem's corners. A
  // faint grid of pads shows on the walls and pulses keep running out along every trace until the lights come back.
  function circuitBay({ robot, bbox }) {
    const { bay, vb } = bayBox(robot);
    const room = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none', fill: 'none', 'stroke-linecap': 'square', 'stroke-linejoin': 'miter' });
    bay.insertBefore(room, robot);
    const anims = [];
    const lightsOn = DZL.start + DZL.dark;
    const pid = 'dz-pads-' + Math.random().toString(36).slice(2, 8);
    const pat = svgEl('pattern', { id: pid, width: 20, height: 20, patternUnits: 'userSpaceOnUse' }, svgEl('defs', {}, room));
    svgEl('circle', { cx: 10, cy: 10, r: 1.2, fill: '#2fbfff' }, pat);
    const pads = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: `url(#${pid})`, opacity: 0 }, room);
    anims.push(pads.animate([{ opacity: 0 }, { opacity: 0.22, offset: 0.2 }, { opacity: 0.22, offset: 0.88 }, { opacity: 0 }], { duration: lightsOn - 200, delay: 200, fill: 'forwards' }));
    const glowG = svgEl('g', {}, room), traceG = svgEl('g', {}, room), pulseG = svgEl('g', {}, room), partG = svgEl('g', {}, room);
    glowG.style.filter = 'blur(3px)';
    const cx = bbox.x + bbox.width / 2, cy = bbox.y + bbox.height / 2;
    const L = vb.x + 10, R = vb.x + vb.width - 10, T = vb.y + 34, B = vb.y + vb.height - 16;
    const clampX = x => Math.max(L, Math.min(R, x)), clampY = y => Math.max(T, Math.min(B, y));
    const lenOf = pts => pts.reduce((s, p, j) => j ? s + Math.hypot(p[0] - pts[j - 1][0], p[1] - pts[j - 1][1]) : 0, 0);
    // one trace: drawn from its start at delay, at speed px/ms; returns when it arrives and its geometry
    function trace(pts, delay, speed, bus, part) {
      const d = dzPath(pts), len = lenOf(pts), grow = Math.max(160, len / speed);
      const glow = svgEl('path', { d, stroke: '#2fbfff', 'stroke-width': bus ? 11 : 7, opacity: bus ? 0.65 : 0.5, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, glowG);
      const core = svgEl('path', { d, stroke: bus ? '#efffff' : '#bfeeff', 'stroke-width': bus ? 3 : 1.8, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, traceG);
      for (const p of [glow, core]) anims.push(p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: grow, delay, easing: bus ? 'linear' : 'cubic-bezier(.2,.6,.3,1)', fill: 'forwards' }));
      // pulses of current keep running out along it while the bay is dark, not in step with each other
      const travel = 420 + len * (bus ? 0.9 : 1.3), seg = bus ? 8 : 12;
      let first = 0;
      for (let at = delay + grow + Math.random() * 300; at + travel < lightsOn; at += travel * (0.45 + Math.random() * 0.7)) {
        if (!first) first = at + travel;
        const p = svgEl('path', { d, stroke: '#ffffff', 'stroke-width': bus ? 3.6 : 3, pathLength: 100, 'stroke-dasharray': `${seg} 300`, 'stroke-dashoffset': seg }, pulseG);
        anims.push(p.animate([{ strokeDashoffset: seg }, { strokeDashoffset: -100 }], { duration: travel, delay: at, easing: 'ease-in', fill: 'forwards' }));
      }
      if (part != null) endPart(pts[pts.length - 1], part, delay + grow, first || delay + grow);
      return { pts, len, arrive: delay + grow, speed: len / grow, delay };
    }
    // a part where a trace ends: it shows dark when the trace reaches it, and lights with the first pulse
    function endPart([ex, ey], kind, shown, first) {
      const part = svgEl('g', { opacity: 0 }, partG);
      part.style.transformBox = 'view-box'; part.style.transformOrigin = `${ex.toFixed(1)}px ${ey.toFixed(1)}px`;
      const lamps = [];
      if (kind === 0) {
        for (let p = 0; p < 3; p++) {
          const px = ex - 9 + p * 9;
          svgEl('path', { d: `M${px.toFixed(1)} ${(ey - 9).toFixed(1)} V${(ey - 6).toFixed(1)} M${px.toFixed(1)} ${(ey + 6).toFixed(1)} V${(ey + 9).toFixed(1)}`, stroke: '#8fd8f5', 'stroke-width': 1.6 }, part);
        }
        svgEl('rect', { x: ex - 13, y: ey - 6, width: 26, height: 12, rx: 2, fill: '#06101c', stroke: '#5fb8e0', 'stroke-width': 1.4 }, part);
        lamps.push(svgEl('rect', { x: ex - 8, y: ey - 1.5, width: 16, height: 3, rx: 1.5, fill: '#4dcfff', opacity: 0 }, part));
      } else if (kind === 1) {
        const halo = svgEl('circle', { cx: ex, cy: ey, r: 13, fill: '#4dcfff', opacity: 0 }, part);
        halo.style.filter = 'blur(5px)';
        svgEl('circle', { cx: ex, cy: ey, r: 5.5, fill: '#06101c', stroke: '#5fb8e0', 'stroke-width': 1.4 }, part);
        lamps.push(halo, svgEl('circle', { cx: ex, cy: ey, r: 3.6, fill: '#efffff', opacity: 0 }, part));
      } else {
        svgEl('circle', { cx: ex, cy: ey, r: 6, stroke: '#5fb8e0', 'stroke-width': 2 }, part);
        lamps.push(svgEl('circle', { cx: ex, cy: ey, r: 3, fill: '#efffff', opacity: 0 }, part));
      }
      anims.push(part.animate([{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1.4)', offset: 0.5 }, { opacity: 1, transform: 'scale(1)' }],
        { duration: 240, delay: shown - 40, fill: 'forwards' }));
      const litFor = Math.max(200, lightsOn - first);
      for (const l of lamps) anims.push(l.animate(kind === 1
        // the lights flicker on their own once lit
        ? [{ opacity: 0 }, { opacity: 1, offset: 0.06 }, ...Array.from({ length: 3 }, () => Math.random()).sort((a, b) => a - b).map(o => ({ opacity: 0.35 + Math.random() * 0.4, offset: 0.1 + o * 0.85 })), { opacity: 1 }]
        : [{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1 }], { duration: litFor, delay: first, fill: 'forwards' }));
    }
    // the buses: down to the floor and up to the ceiling, then out to both walls
    const c = 14, t0 = DZL.start + 80, busSpeed = 0.55;
    const buses = [];
    for (const yEnd of [B, T]) for (const xEnd of [L, R]) buses.push(trace(dzChamfer([[cx, cy], [cx, yEnd], [xEnd, yEnd]], c), t0, busSpeed, true));
    // a point on a bus a share of the way along, and when the current gets there
    const along = (bus, u) => {
      const p = dzPoly(bus.pts), q = p.at(p.L * u);
      return { x: q.x, y: q.y, tx: q.tx, ty: q.ty, at: bus.delay + (p.L * u) / bus.speed };
    };
    // branches off the buses, at right angles, out over the walls, with a part at the end of each
    let k = 0;
    for (const bus of buses) for (let n = 0; n < 7; n++) {
      const u = 0.12 + (n / 7) * 0.84 + Math.random() * 0.06, o = along(bus, Math.min(0.98, u));
      // leave the bus at right angles, toward the middle of the wall it runs along
      let dir = [-o.ty, o.tx];
      if ((dir[0] * (200 - o.x) + dir[1] * (vb.y + vb.height / 2 - o.y)) < 0) dir = [-dir[0], -dir[1]];
      let x = o.x, y = o.y, horizontal = Math.abs(dir[0]) > Math.abs(dir[1]);
      const sx = Math.sign(dir[0]) || (Math.random() < 0.5 ? -1 : 1), sy = Math.sign(dir[1]) || (Math.random() < 0.5 ? -1 : 1);
      const pts = [[x, y]];
      const steps = 2 + Math.floor(Math.random() * 3);
      for (let j = 0; j < steps; j++) {
        const reach = 24 + Math.random() * 60;
        if (horizontal) x = clampX(x + (j ? (Math.random() < 0.75 ? sx : -sx) : sx) * reach); else y = clampY(y + (j ? (Math.random() < 0.75 ? sy : -sy) : sy) * reach);
        pts.push([x, y]);
        horizontal = !horizontal;
      }
      trace(dzChamfer(pts, 7), o.at, 0.35, false, k++ % 3);
    }
    // four feed the emblem's corners from the nearest bus
    const corners = [[10, 64], [230, 64], [10, 196], [230, 196]].map(dzKeyToBay);
    corners.forEach(([ex, ey], i) => {
      const bus = buses[(ey > cy ? 0 : 2) + (ex > cx ? 1 : 0)];
      const o = along(bus, 0.3 + Math.random() * 0.15);
      trace(dzChamfer([[o.x, o.y], [o.x, ey], [ex, ey]], 8), o.at, 0.45, false);
    });
    // the board glows in the dark and fades as the lights come back on
    anims.push(room.animate([{ opacity: 1 }, { opacity: 1, offset: lightsOn / (lightsOn + 500) }, { opacity: 0 }], { duration: lightsOn + 500, fill: 'forwards' }));
    return Promise.allSettled(anims.map(a => a.finished)).then(() => room.remove());
  }

  // Emblem in traces: the key's face drawn large on the back wall as circuit traces: the frame as a double trace,
  // the key's six lines with their pads, then the bolt, which fills with gold light. It holds until the lights come
  // back.
  function dzEmblemWall({ robot }) {
    const { bay } = bayBox(robot);
    const wall = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none', fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
    bay.insertBefore(wall, robot);
    const em = svgEl('g', { transform: `translate(${(DZ_KC[0] - 120 * DZ_KS).toFixed(1)} ${(DZ_KC[1] - 130 * DZ_KS).toFixed(1)}) scale(${DZ_KS})` }, wall);
    const glowG = svgEl('g', {}, em), coreG = svgEl('g', {}, em);
    glowG.style.filter = 'blur(2.5px)';
    const anims = [], lightsOn = DZL.start + DZL.dark, t0 = DZL.start + DZE.at;
    const draw = (d, delay, dur, width = 1.8, extra = {}) => {
      const g = svgEl('path', { d, stroke: DZ_BLUE, 'stroke-width': width * 3.5, opacity: 0.55, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1, ...extra }, glowG);
      const c = svgEl('path', { d, stroke: '#dff8ff', 'stroke-width': width, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1, ...extra }, coreG);
      for (const p of [g, c]) anims.push(p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: dur, delay, easing: 'cubic-bezier(.3,.5,.3,1)', fill: 'forwards' }));
      return c;
    };
    // the frame, twice: the outer trace and an inner one a little inside it
    draw(DZ_KEY.frame, t0, DZE.frame, 2.2);
    draw(DZ_KEY.frame, t0 + 180, DZE.frame, 1.3, { transform: 'translate(120 130) scale(.9) translate(-120 -130)' });
    // the six lines, each at its own moment, and a pad that pops at the start of each
    DZ_KEY.lines.forEach((d, i) => {
      const at = t0 + 500 + Math.random() * 700;
      draw(d, at, 420, 1.6);
      const [px, py] = DZ_KEY.pads[i];
      const pad = svgEl('circle', { cx: px, cy: py, r: 4, fill: DZ_PALE, opacity: 0 }, coreG);
      pad.style.transformBox = 'fill-box'; pad.style.transformOrigin = 'center';
      anims.push(pad.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.5)', offset: 0.5 }, { opacity: 0.9, transform: 'scale(1)' }], { duration: 260, delay: at + 380, fill: 'both' }));
    });
    // the bolt: traced, then filled with gold light that flares once and settles
    const boltAt = DZL.start + DZE.bolt;
    draw(DZ_KEY.emblem, boltAt - 450, 450, 2);
    const fill = svgEl('path', { d: DZ_KEY.emblem, fill: '#ffcb57', opacity: 0 }, em);
    fill.style.filter = 'drop-shadow(0 0 6px #ffcb57)';
    anims.push(fill.animate([{ opacity: 0, fill: '#ffffff' }, { opacity: 1, fill: '#ffffff', offset: 0.12 }, { opacity: 0.85, fill: '#ffcb57', offset: 0.4 }, { opacity: 0.85, fill: '#ffcb57' }],
      { duration: lightsOn - boltAt, delay: boltAt, fill: 'both' }));
    const halo = svgEl('circle', { cx: 120, cy: 108, r: 70, fill: '#ffcb57', opacity: 0 }, em);
    halo.style.filter = 'blur(18px)';
    anims.push(halo.animate([{ opacity: 0 }, { opacity: 0.55, offset: 0.1 }, { opacity: 0.25 }], { duration: lightsOn - boltAt, delay: boltAt, fill: 'both' }));
    anims.push(wall.animate([{ opacity: 1 }, { opacity: 1, offset: lightsOn / (lightsOn + 700) }, { opacity: 0 }], { duration: lightsOn + 700, fill: 'forwards' }));
    return Promise.allSettled(anims.map(a => a.finished)).then(() => wall.remove());
  }

  // Surge through the robot: the current runs out of the joint along the outline of the whole finished mecha, every
  // part still to come included, so the first part shows what the robot will become. Each part lights when the surge
  // reaches it (nearest the joint first), then the outline hums, with current crawling along it, until the lights
  // come back, and fades as they do.
  function dzSurge({ robot, bbox }) {
    const list = (root.SentaiRobot && root.SentaiRobot.shapes) || [];
    if (!list.length) return Promise.resolve();
    const g = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none', fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, robot);
    const glowG = svgEl('g', {}, g), coreG = svgEl('g', {}, g), runG = svgEl('g', {}, g);
    glowG.style.filter = 'blur(2.5px)';
    const anims = [], lightsOn = DZL.start + DZL.dark, t0 = DZL.start + DZS.at;
    const jx = bbox.x + bbox.width / 2, jy = bbox.y + bbox.height / 2;
    const items = list.map(({ n, d }) => {
      const nodes = d.map(path => ({
        glow: svgEl('path', { d: path, stroke: DZ_BLUE, 'stroke-width': 4.5, opacity: 0.8, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, glowG),
        core: svgEl('path', { d: path, stroke: DZ_WHITE, 'stroke-width': 1.2, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, coreG),
      }));
      let bx = 0, by = 0, size = 0;
      for (const { core } of nodes) {
        const b = core.getBBox ? core.getBBox() : { x: jx, y: jy, width: 0, height: 0 };
        const a = b.width * b.height + 1;
        bx += (b.x + b.width / 2) * a; by += (b.y + b.height / 2) * a; size += a;
      }
      return { n, nodes, dist: Math.hypot(bx / size - jx, by / size - jy) };
    });
    const far = Math.max(1, ...items.map(i => i.dist));
    for (const it of items) {
      const at = t0 + (it.dist / far) * DZS.spread + Math.random() * 120;
      for (const { glow, core } of it.nodes) for (const p of [glow, core]) {
        anims.push(p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 380, delay: at, easing: 'ease-out', fill: 'forwards' }));
      }
      // a flash on the part as the surge reaches it
      anims.push(it.nodes[0].core.animate([{ strokeWidth: 1.2 }, { strokeWidth: 3 }, { strokeWidth: 1.2 }], { duration: 300, delay: at + 300 }));
      // current crawling along the part's biggest outline until the lights come back
      const run = svgEl('path', { d: it.nodes[0].core.getAttribute('d'), stroke: '#ffffff', 'stroke-width': 2.4, pathLength: 1, 'stroke-dasharray': '0.12 0.88', 'stroke-dashoffset': 0.12, opacity: 0 }, runG);
      const loop = 700 + Math.random() * 600, from = at + 380, turns = Math.max(1, Math.floor((lightsOn - from) / loop));
      anims.push(run.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: from, fill: 'both' }));
      anims.push(run.animate([{ strokeDashoffset: 0.12 }, { strokeDashoffset: -0.88 }], { duration: loop, delay: from, iterations: turns, easing: 'linear' }));
    }
    // the outline hums: bright, with uneven dips, then fades as the lights come back
    const hum = [{ opacity: 1, offset: 0 }];
    Array.from({ length: 6 }, () => Math.random()).sort((a, b) => a - b).forEach((o, i) => hum.push({ opacity: i % 2 ? 1 : 0.55 + Math.random() * 0.25, offset: 0.05 + o * 0.85 }));
    hum.push({ opacity: 1, offset: 1 });
    anims.push(g.animate(hum, { duration: lightsOn - t0 - DZS.spread, delay: t0 + DZS.spread }));
    anims.push(g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: DZL.reboot + 500, delay: lightsOn, easing: 'ease-in', fill: 'forwards' }));
    return Promise.allSettled(anims.map(a => a.finished)).then(() => g.remove());
  }

  // Denziman: the finale. The bay blacks out (the robot stays lit), then the ceiling lights come back on one bank
  // at a time, left to right, as the power is restored.
  function blackoutReboot({ robot }) {
    const { bay, vb } = bayBox(robot);
    const room = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    bay.insertBefore(room, robot);
    const dark = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: '#01040a', opacity: 0 }, room);
    const { start, dark: hold, reboot } = DZL, total = hold + reboot, o = ms => ms / total;
    const step = 'steps(1, end)';
    const anims = [dark.animate([
      { opacity: 0, easing: step }, { opacity: 0.92, offset: 0.004, easing: step }, { opacity: 0.92, offset: o(hold), easing: step },
      { opacity: 0.62, offset: o(hold + reboot * 0.18), easing: step }, { opacity: 0.8, offset: o(hold + reboot * 0.28), easing: step }, { opacity: 0.35, offset: o(hold + reboot * 0.52), easing: step },
      { opacity: 0.5, offset: o(hold + reboot * 0.6), easing: step }, { opacity: 0.12, offset: o(hold + reboot * 0.82), easing: step }, { opacity: 0, easing: step },
    ], { duration: total, delay: start, fill: 'both' })];
    // the ceiling light banks, in the same places as the bay's own lights
    const xs = [120, 280];
    for (let x = 120 - 220; x - 30 > vb.x; x -= 220) xs.push(x);
    for (let x = 280 + 220; x + 30 < vb.x + vb.width; x += 220) xs.push(x);
    xs.sort((a, b) => a - b).forEach((x, i) => {
      const bank = svgEl('g', { opacity: 0 }, room);
      svgEl('rect', { x: x - 36, y: 16, width: 72, height: 18, rx: 4, fill: '#bfeeff' }, bank).style.filter = 'blur(4px)';
      svgEl('rect', { x: x - 30, y: 21, width: 60, height: 9, rx: 3, fill: '#ffffff' }, bank);
      svgEl('path', { d: `M${x - 28} 30 L${x + 28} 30 L${x + 110} ${vb.y + vb.height} L${x - 110} ${vb.y + vb.height} Z`, fill: '#cfefff', opacity: 0.16 }, bank);
      anims.push(bank.animate([{ opacity: 0, easing: step }, { opacity: 1, offset: 0.1, easing: step }, { opacity: 0.3, offset: 0.2, easing: step }, { opacity: 1, offset: 0.3, easing: step }, { opacity: 0, easing: step }],
        { duration: 700, delay: start + hold + i * 90, fill: 'forwards' }));
    });
    return Promise.allSettled(anims.map(a => a.finished)).then(() => room.remove());
  }

  // Denziman: a jagged bolt drops from the ceiling lights onto the part as it locks in (drawn in the bay's units).
  function lightningStrike({ robot, bbox }) {
    const bay = robot.ownerSVGElement || robot;
    const cx = bbox.x + bbox.width / 2, top = bbox.y + Math.min(bbox.height * 0.3, 30);
    const group = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, bay);
    const startX = cx + (Math.random() < 0.5 ? -1 : 1) * (40 + Math.random() * 50), startY = 24;
    const pts = [[startX, startY]], steps = 9;
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      pts.push([startX + (cx - startX) * t + (Math.random() - 0.5) * 34, startY + (top - startY) * t]);
    }
    pts.push([cx, top]);
    const d = 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
    const k = 3 + Math.floor(Math.random() * 3), [bx, by] = pts[k];
    const branch = `M${bx.toFixed(1)} ${by.toFixed(1)} L${(bx + (Math.random() - 0.5) * 50).toFixed(1)} ${(by + 26).toFixed(1)} L${(bx + (Math.random() - 0.5) * 70).toFixed(1)} ${(by + 52).toFixed(1)}`;
    svgEl('path', { d: d + ' ' + branch, stroke: '#4dcfff', 'stroke-width': 14, opacity: 0.45 }, group);
    svgEl('path', { d, stroke: '#efffff', 'stroke-width': 4.5 }, group);
    svgEl('path', { d: branch, stroke: '#dff8ff', 'stroke-width': 2.2 }, group);
    const hit = svgEl('circle', { cx, cy: top, r: 18, fill: '#efffff' }, group);
    hit.style.filter = 'drop-shadow(0 0 10px #4dcfff)';
    return group.animate([{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 0.25, offset: 0.3 }, { opacity: 1, offset: 0.45 }, { opacity: 0 }],
      { duration: 340, easing: 'linear', fill: 'forwards' }).finished.then(() => group.remove(), () => group.remove());
  }

  // Denziman: small arcs crawl over the part for about a third of a second after it lands, then die out.
  function residualCrackle({ robot, bbox }) {
    const group = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, robot);
    const glow = svgEl('path', { stroke: '#4dcfff', 'stroke-width': 5, opacity: 0.6 }, group);
    const core = svgEl('path', { stroke: '#efffff', 'stroke-width': 1.6 }, group);
    const start = performance.now(), life = 340;
    let last = 0, finish;
    const done = new Promise(resolve => { finish = resolve; });
    (function frame(now) {
      const t = (now - start) / life;
      if (t >= 1) { group.remove(); finish(); return; }
      if (now - last > 45) {
        last = now;
        let d = '';
        for (let n = 0; n < 3; n++) {
          let x = bbox.x + Math.random() * bbox.width, y = bbox.y + Math.random() * bbox.height;
          d += `M${x.toFixed(1)} ${y.toFixed(1)}`;
          for (let s = 0; s < 4; s++) {
            x += (Math.random() - 0.5) * 12; y += (Math.random() < 0.5 ? -1 : 1) * (5 + Math.random() * 7);
            d += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
          }
        }
        glow.setAttribute('d', d); core.setAttribute('d', d);
        group.setAttribute('opacity', (1 - t * t).toFixed(2));
      }
      requestAnimationFrame(frame);
    })(start);
    return done;
  }

  function sparkRing({ robot, bbox, sides }) {
    const group = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none', fill: 'none', 'stroke-linecap': 'round' }, robot);
    const centers = sides.map(side => ({ x: bbox.x + bbox.width * (0.5 + side * 0.25), y: bbox.y + bbox.height / 2 }));
    const reach = Math.max(26, Math.min(60, Math.max(bbox.width, bbox.height) * 0.45));
    const parts = [];
    for (const c of centers) {
      const flash = svgEl('circle', { cx: c.x, cy: c.y, r: reach * 0.55, fill: '#efffff', stroke: 'none' }, group);
      flash.style.transformBox = 'fill-box'; flash.style.transformOrigin = 'center';
      parts.push(flash.animate([{ opacity: 0.9, transform: 'scale(.5)' }, { opacity: 0, transform: 'scale(1.3)' }],
        { duration: 240, easing: 'ease-out', fill: 'forwards' }));
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + Math.random() * 0.4, r0 = reach * 0.3, r1 = reach * (0.8 + Math.random() * 0.4);
        const mid = (r0 + r1) / 2, kink = (Math.random() - 0.5) * 0.5;
        const p = (r, k) => `${(c.x + Math.cos(a + k) * r).toFixed(1)} ${(c.y + Math.sin(a + k) * r).toFixed(1)}`;
        const d = `M${p(r0, 0)} L${p(mid, kink)} L${p(r1, 0)}`;
        const spark = svgEl('g', {}, group);
        svgEl('path', { d, stroke: '#4dcfff', 'stroke-width': 6, opacity: 0.6 }, spark);
        svgEl('path', { d, stroke: '#efffff', 'stroke-width': 2.2 }, spark);
        parts.push(spark.animate([{ opacity: 1, strokeDashoffset: 0 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }],
          { duration: 300 + Math.random() * 120, delay: Math.random() * 60, easing: 'ease-out', fill: 'forwards' }));
      }
    }
    return Promise.allSettled(parts.map(a => a.finished)).then(() => group.remove());
  }

  // Denziman upgrade (Axel, 2026-12-12; picks "One charge, no laps", "Storm over the page", "Circuit board comes
  // alive", "Brighter lightning flight", "Richer blackout"). One current still runs through the whole sequence.
  // Click: a storm rolls in over the page, a branching bolt comes down out of it onto the key, the current spreads
  // out from the key as a circuit board with parts on it, the board feeds the current back into the key in one long
  // charge (no counted laps), and the key discharges as the storm clears.
  const DZ_BLUE = '#4dcfff', DZ_WHITE = '#efffff', DZ_PALE = '#dff8ff', DZ_DEEP = '#2fbfff';
  const DZC = { storm: 1700, board: 1500, charge: 2700, out: 1100 };
  // The key's six etched lines (keys/vector-keys.js), each carried on across the enamel's gaps to the bolt.
  const DZ_FEEDS = [
    'M44 70 H60 L72 82 V118 L80 111 L79 119 L86 116',
    'M46 140 H66 L78 152 L85 146 L83 155 L100 153',
    'M196 64 V96 L184 108 L172 114 L173 103 L154 107',
    'M200 128 V160 L188 172 L176 164 L170 170 L160 150 L152 140 L140 126',
    'M58 100 H70 L76 94 L78 104 L98 104',
    'M170 40 V60 L162 66 L166 72 L144 74',
  ];
  // the old discharge, sparks fanning out across and past the rim from the bolt
  const DZ_FORKS = [
    'M184 108 L172 114 L173 103 L154 107 L192 80 L188 94 L220 68 L216 83 L266 45',
    'M220 68 L227 45 L236 52 L250 16',
    'M140 46 L116 29 L118 40 L87 17 L92 26 L54 -12',
    'M100 164 L70 151 L75 162 L40 144 L44 156 L-24 123',
    'M40 144 L18 166 L19 155 L-8 177',
  ];

  // A lightning channel from a to b: the line is split again and again and each new midpoint pushed sideways by
  // a shrinking amount, so it wanders the way real lightning does.
  function dzBolt(ax, ay, bx, by, rough, depth = 5) {
    let pts = [[ax, ay], [bx, by]], r = rough;
    for (let d = 0; d < depth; d++) {
      const next = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
        const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, off = (Math.random() - 0.5) * r;
        next.push([(x0 + x1) / 2 - dy / len * off, (y0 + y1) / 2 + dx / len * off], pts[i]);
      }
      pts = next; r *= 0.55;
    }
    return pts;
  }
  const dzPath = pts => 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
  // A main channel and its branches; some branches fork again.
  function dzTree(ax, ay, bx, by, rough, count) {
    const main = dzBolt(ax, ay, bx, by, rough), branches = [];
    const len = Math.hypot(bx - ax, by - ay), heading = Math.atan2(by - ay, bx - ax);
    for (let k = 0; k < count; k++) {
      const [sx, sy] = main[Math.floor(main.length * (0.12 + Math.random() * 0.6))];
      const a = heading + (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.6), l = len * (0.16 + Math.random() * 0.24);
      const b = dzBolt(sx, sy, sx + Math.cos(a) * l, sy + Math.sin(a) * l, l * 0.35, 4);
      branches.push(b);
      if (Math.random() < 0.6) {
        const [tx, ty] = b[Math.floor(b.length * (0.3 + Math.random() * 0.4))];
        const a2 = a + (Math.random() < 0.5 ? -1 : 1) * (0.4 + Math.random() * 0.5), l2 = l * (0.35 + Math.random() * 0.3);
        branches.push(dzBolt(tx, ty, tx + Math.cos(a2) * l2, ty + Math.sin(a2) * l2, l2 * 0.35, 3));
      }
    }
    return { main, branches };
  }
  // An irregular flicker: bright and dim at uneven moments, never on a count.
  function dzFlicker(n, lo = 0.15, hi = 1) {
    const f = [{ opacity: 0 }], cuts = Array.from({ length: n }, () => Math.random()).sort((a, b) => a - b);
    cuts.forEach((c, i) => f.push({ opacity: i % 2 ? lo + Math.random() * 0.2 : hi * (0.7 + Math.random() * 0.3), offset: 0.04 + c * 0.9 }));
    f.push({ opacity: 0 });
    return f;
  }

  // The storm: the page darkens round the key, two banks of cloud roll in across the top of the window and meet
  // over it, with sheet lightning glowing inside them.
  function dzStorm(page, kx, ky, box, vw, vh) {
    const anims = [], keep = a => (anims.push(a), a);
    const g = svgEl('g', {}, page);
    const hole = Math.max(46, box.width * 0.75);
    const veil = svgEl('path', {
      d: `M0 0 H${vw} V${vh} H0 Z M${(kx - hole).toFixed(1)} ${ky.toFixed(1)} a${hole.toFixed(1)} ${hole.toFixed(1)} 0 1 0 ${(2 * hole).toFixed(1)} 0 a${hole.toFixed(1)} ${hole.toFixed(1)} 0 1 0 ${(-2 * hole).toFixed(1)} 0 Z`,
      'fill-rule': 'evenodd', fill: '#03081a', opacity: 0 }, g);
    veil.style.filter = 'blur(10px)';
    keep(veil.animate([{ opacity: 0 }, { opacity: 0.6 }], { duration: DZC.storm, easing: 'ease-in-out', fill: 'forwards' }));
    const gid = 'dz-sky-' + Math.random().toString(36).slice(2, 8);
    const grad = svgEl('linearGradient', { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 }, svgEl('defs', {}, g));
    svgEl('stop', { offset: 0, 'stop-color': '#050b1c', 'stop-opacity': 0.9 }, grad);
    svgEl('stop', { offset: 1, 'stop-color': '#050b1c', 'stop-opacity': 0 }, grad);
    const sky = svgEl('rect', { x: 0, y: 0, width: vw, height: vh * 0.42, fill: `url(#${gid})`, opacity: 0 }, g);
    keep(sky.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DZC.storm, easing: 'ease-in', fill: 'forwards' }));
    // the cloud base sits a little above the key, but always in the top part of the window
    const base = Math.max(vh * 0.12, Math.min(vh * 0.3, ky - Math.max(90, box.height * 0.5)));
    const puff = Math.max(34, Math.min(vw, vh) * 0.09);
    const banks = [-1, 1].map(side => {
      const bank = svgEl('g', { opacity: 0 }, g);
      bank.style.transformBox = 'view-box'; bank.style.transformOrigin = '0px 0px';
      const from = side < 0 ? -20 : vw + 20, to = side < 0 ? kx + puff * 0.6 : kx - puff * 0.6;
      const span = Math.abs(to - from), n = Math.max(6, Math.round(span / (puff * 0.9)));
      for (let i = 0; i < n; i++) {
        const x = from + (to - from) * (i / (n - 1)) + (Math.random() - 0.5) * puff * 0.5;
        const rx = puff * (0.9 + Math.random() * 0.8), ry = rx * (0.5 + Math.random() * 0.2);
        const y = base - ry * 0.4 - Math.random() * puff * 0.9;
        const body = svgEl('ellipse', { cx: x, cy: y, rx, ry, fill: '#1b2640' }, bank);
        body.style.filter = `blur(${Math.round(puff * 0.1)}px)`;
        const top = svgEl('ellipse', { cx: x - rx * 0.15, cy: y - ry * 0.35, rx: rx * 0.7, ry: ry * 0.5, fill: '#3a4a6c', opacity: 0.7 }, bank);
        top.style.filter = `blur(${Math.round(puff * 0.14)}px)`;
      }
      // a dark underside, so the base reads as heavy
      const under = svgEl('ellipse', { cx: (from + to) / 2, cy: base, rx: span / 2 + puff, ry: puff * 0.5, fill: '#0b1226', opacity: 0.85 }, bank);
      under.style.filter = `blur(${Math.round(puff * 0.25)}px)`;
      const shift = side < 0 ? -span - puff : span + puff;
      keep(bank.animate([{ opacity: 0, transform: `translate(${shift.toFixed(1)}px, 0px)` }, { opacity: 1, transform: 'translate(0px, 0px)' }],
        { duration: DZC.storm, easing: 'cubic-bezier(.25,.6,.3,1)', fill: 'forwards' }));
      return { bank, shift };
    });
    // sheet lightning: soft glows inside the clouds, at uneven moments
    for (let i = 0; i < 5; i++) {
      const x = kx + (Math.random() - 0.5) * Math.min(vw * 0.8, puff * 10), y = base - puff * (0.3 + Math.random() * 0.8);
      const glow = svgEl('ellipse', { cx: x, cy: y, rx: puff * (1 + Math.random()), ry: puff * 0.6, fill: '#bfe6ff', opacity: 0 }, g);
      glow.style.filter = `blur(${Math.round(puff * 0.4)}px)`;
      keep(glow.animate(dzFlicker(2 + Math.floor(Math.random() * 3), 0.05, 0.55), { duration: 700 + Math.random() * 500, delay: 500 + Math.random() * (DZC.storm - 500), fill: 'forwards' }));
    }
    function strike() {
      const sx = kx + (Math.random() - 0.5) * Math.min(vw * 0.25, 160), len = Math.hypot(kx - sx, ky - base);
      const tree = dzTree(sx, base, kx, ky, len * 0.32, 4 + Math.floor(Math.random() * 2));
      const bolt = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0 }, page);
      const all = [tree.main, ...tree.branches];
      const halo = svgEl('path', { d: all.map(dzPath).join(' '), stroke: DZ_BLUE, 'stroke-width': 16, opacity: 0.6 }, bolt);
      halo.style.filter = 'blur(6px)';
      svgEl('path', { d: tree.branches.map(dzPath).join(' '), stroke: DZ_PALE, 'stroke-width': 2 }, bolt);
      svgEl('path', { d: dzPath(tree.main), stroke: '#ffffff', 'stroke-width': 4.5 }, bolt);
      // the leader: the bolt feels its way down in jumps before the flash
      const lead = svgEl('path', { d: dzPath(tree.main), stroke: '#9fe0ff', 'stroke-width': 2, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, page);
      lead.setAttribute('fill', 'none');
      const hit = svgEl('circle', { cx: kx, cy: ky, r: Math.max(14, box.width * 0.4), fill: DZ_WHITE, opacity: 0 }, page);
      hit.style.filter = 'blur(6px)';
      const ring = svgEl('circle', { cx: kx, cy: ky, r: Math.max(16, box.width * 0.4), fill: 'none', stroke: DZ_PALE, 'stroke-width': 3, opacity: 0 }, page);
      ring.style.transformBox = 'fill-box'; ring.style.transformOrigin = 'center';
      const flash = svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: '#e8f7ff', opacity: 0 }, page);
      const lit = svgEl('ellipse', { cx: sx, cy: base, rx: puff * 4, ry: puff * 1.2, fill: '#d6efff', opacity: 0 }, g);
      lit.style.filter = `blur(${Math.round(puff * 0.5)}px)`;
      const leadMs = 260, hold = 820;
      const steps = [lead.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: leadMs, easing: 'steps(7, end)', fill: 'forwards' }),
        lead.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, delay: leadMs, fill: 'forwards' }),
        bolt.animate(dzFlicker(5, 0.2, 1), { duration: hold, delay: leadMs, fill: 'forwards' }),
        flash.animate([{ opacity: 0 }, { opacity: 0.75, offset: 0.06 }, { opacity: 0.1, offset: 0.3 }, { opacity: 0.4, offset: 0.42 }, { opacity: 0 }], { duration: 560, delay: leadMs, fill: 'forwards' }),
        lit.animate(dzFlicker(4, 0.1, 0.9), { duration: hold, delay: leadMs, fill: 'forwards' }),
        hit.animate([{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 0.5, offset: 0.6 }, { opacity: 0 }], { duration: hold, delay: leadMs, fill: 'forwards' }),
        ring.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 0.9, transform: 'scale(.5)', offset: 0.05 }, { opacity: 0, transform: 'scale(3.2)' }], { duration: 700, delay: leadMs, easing: 'ease-out', fill: 'forwards' })];
      return Promise.allSettled(steps.map(a => a.finished)).then(() => { bolt.remove(); lead.remove(); hit.remove(); ring.remove(); flash.remove(); lit.remove(); });
    }
    // after the discharge the veil lifts and the sky thins, but the clouds stay for the flight
    let veilAt = 0.6, skyAt = 1;
    function lift() {
      const a = [veil.animate([{ opacity: veilAt }, { opacity: 0 }], { duration: DZC.out, easing: 'ease-in-out', fill: 'forwards' }),
        sky.animate([{ opacity: skyAt }, { opacity: 0.5 }], { duration: DZC.out, fill: 'forwards' })];
      veilAt = 0; skyAt = 0.5;
      return { finished: Promise.allSettled(a.map(x => x.finished)) };
    }
    function clear() {
      const out = [veil.animate([{ opacity: veilAt }, { opacity: 0 }], { duration: DZC.out, easing: 'ease-in-out', fill: 'forwards' }),
        sky.animate([{ opacity: skyAt }, { opacity: 0 }], { duration: DZC.out, fill: 'forwards' }),
        ...banks.map(({ bank, shift }) => bank.animate([{ opacity: 1, transform: 'translate(0px, 0px)' }, { opacity: 0, transform: `translate(${(shift * 0.8).toFixed(1)}px, ${(-puff).toFixed(1)}px)` }],
          { duration: DZC.out, easing: 'ease-in', fill: 'forwards' }))];
      return Promise.allSettled(out.map(a => a.finished));
    }
    return { strike, clear, lift, anims, base, puff };
  }

  // The circuit board: right-angled traces run out from the key's edge across the page, and wherever they end or
  // turn there's a part on the board (chips with their pins, resistors, capacitors, small lights). They come up
  // dark; during the charge the current runs back along the traces into the key and each part lights as it passes.
  function dzBoard(page, box, kx, ky, vw, vh) {
    const g = svgEl('g', { fill: 'none', 'stroke-linecap': 'square', 'stroke-linejoin': 'miter' }, page);
    const glowG = svgEl('g', {}, g), traceG = svgEl('g', {}, g), partG = svgEl('g', {}, g), pulseG = svgEl('g', {}, g);
    glowG.style.filter = 'blur(3px)';
    const unit = Math.max(7, Math.min(16, box.width * 0.16));
    const fx = Math.max(box.width * 3.2, 170), fy = Math.max(box.height * 0.55, 150);
    const pad = unit * 2;   // keeps the parts at the ends of the traces inside the window
    const area = { left: Math.max(pad, kx - fx), right: Math.min(vw - pad, kx + fx), top: Math.max(pad, ky - fy), bottom: Math.min(vh - pad, ky + fy * 0.9) };
    const clampX = x => Math.max(area.left, Math.min(area.right, x)), clampY = y => Math.max(area.top, Math.min(area.bottom, y));
    const fc = [box.left + box.width / 2, box.top + box.height * 130 / 545], frx = box.width * 0.48, fry = box.height * 0.23;
    const traces = [], parts = [];
    const n = 14;
    for (let i = 0; i < n; i++) {
      let a = (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
      // none run straight down, where they would cross the key's own blade
      if (Math.sin(a) > 0.75) a = Math.cos(a) >= 0 ? 0.5 : Math.PI - 0.5;
      let x = fc[0] + Math.cos(a) * frx, y = fc[1] + Math.sin(a) * fry;
      const pts = [[x, y]];
      let horizontal = Math.abs(Math.cos(a)) > 0.45;
      const dirX = Math.sign(Math.cos(a)) || 1, dirY = Math.sign(Math.sin(a)) || 1;
      const segs = 3 + Math.floor(Math.random() * 2);
      for (let k = 0; k < segs; k++) {
        const reach = unit * (2.5 + Math.random() * 4);
        if (horizontal) x = clampX(x + dirX * reach); else y = clampY(y + (k ? (Math.random() < 0.7 ? dirY : -dirY) : dirY) * reach * 0.8);
        // a 45-degree chamfer before the next turn, as on a real board
        const c = unit * 0.6;
        pts.push([x, y]);
        if (k < segs - 1) {
          if (horizontal) { y = clampY(y + dirY * c); x = clampX(x + dirX * c); } else { x = clampX(x + dirX * c); y = clampY(y + dirY * c); }
          pts.push([x, y]);
        }
        horizontal = !horizontal;
      }
      const d = dzPath(pts), len = pts.reduce((s, p, j) => j ? s + Math.hypot(p[0] - pts[j - 1][0], p[1] - pts[j - 1][1]) : 0, 0);
      const delay = Math.random() * 420, grow = 500 + len * 1.2;
      const glow = svgEl('path', { d, stroke: DZ_DEEP, 'stroke-width': 6, opacity: 0.35, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, glowG);
      const core = svgEl('path', { d, stroke: '#8fd8f5', 'stroke-width': 1.6, opacity: 0.55, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, traceG);
      for (const p of [glow, core]) p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: grow, delay, easing: 'cubic-bezier(.3,.5,.3,1)', fill: 'forwards' });
      const tr = { d, len, glow, core, end: pts[pts.length - 1], arrive: delay + grow };
      traces.push(tr);
      // a part at the end of every trace, and now and then a small one at a corner on the way
      parts.push(dzPart(partG, pts[pts.length - 1], unit, i, tr.arrive, Math.hypot(pts[pts.length - 1][0] - kx, pts[pts.length - 1][1] - ky)));
      if (pts.length > 3 && Math.random() < 0.6) {
        const m = pts[Math.floor(pts.length / 2)];
        parts.push(dzPart(partG, m, unit * 0.7, i + 3, delay + grow * 0.55, Math.hypot(m[0] - kx, m[1] - ky), true));
      }
    }
    const far = Math.max(1, ...parts.map(p => p.dist));
    // the charge: a stream of current runs back along every trace into the key, the traces brighten as it builds,
    // and each part lights as the current reaches it, the farthest first
    function charge(ms) {
      const anims = [];
      for (const t of traces) {
        anims.push(t.core.animate([{ opacity: 0.55, stroke: '#8fd8f5' }, { opacity: 1, stroke: DZ_WHITE }], { duration: ms, easing: 'ease-in', fill: 'forwards' }));
        anims.push(t.glow.animate([{ opacity: 0.35 }, { opacity: 0.9 }], { duration: ms, easing: 'ease-in', fill: 'forwards' }));
        const seg = Math.max(8, Math.min(30, 1400 / Math.max(60, t.len)));
        const travel = Math.max(380, t.len * 2.2);
        for (let start = Math.random() * 260; start < ms - travel * 0.5; start += travel * (0.45 + Math.random() * 0.4)) {
          const p = svgEl('path', { d: t.d, stroke: '#ffffff', 'stroke-width': 3, pathLength: 100, 'stroke-dasharray': `${seg.toFixed(1)} 300`, 'stroke-dashoffset': -100 }, pulseG);
          // later pulses run faster: the current builds rather than looping
          const left = 1 - start / ms, dur = travel * (0.55 + 0.45 * left);
          anims.push(p.animate([{ strokeDashoffset: -100 }, { strokeDashoffset: seg }], { duration: dur, delay: start, easing: 'ease-in', fill: 'forwards' }));
        }
      }
      parts.forEach(p => p.light(ms * 0.08 + (1 - p.dist / far) * ms * 0.45, anims));
      return anims;
    }
    // the discharge: the whole board flashes white once and the current drains down to a glow; it stays for the flight
    function settle() {
      const a = [traceG.animate([{ opacity: 1 }, { opacity: 1, offset: 0.1 }, { opacity: 0.45 }], { duration: DZC.out * 0.6, fill: 'forwards' }),
        glowG.animate([{ opacity: 1 }, { opacity: 0.4 }], { duration: DZC.out * 0.6, fill: 'forwards' })];
      return Promise.allSettled(a.map(x => x.finished));
    }
    // the board drains away as the track takes over
    function fade() {
      return g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: DZC.out, easing: 'ease-in', fill: 'forwards' }).finished.then(() => g.remove(), () => g.remove());
    }
    return { charge, settle, fade, g };
  }

  // One part on the board, drawn dark at first. light() switches it on at the given time.
  function dzPart(parent, [x, y], u, k, appear, dist, small) {
    const g = svgEl('g', { opacity: 0 }, parent);
    g.style.transformBox = 'view-box'; g.style.transformOrigin = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    const kind = small ? (k % 2 ? 'resistor' : 'cap') : ['chip', 'led', 'chip', 'resistor', 'led', 'cap'][k % 6];
    const lamps = [];
    if (kind === 'chip') {
      const w = u * 2.6, h = u * 1.6;
      for (let i = 0; i < 4; i++) {
        const px = x - w / 2 + w * (i + 0.5) / 4;
        svgEl('path', { d: `M${px.toFixed(1)} ${(y - h / 2 - u * 0.4).toFixed(1)} V${(y - h / 2).toFixed(1)} M${px.toFixed(1)} ${(y + h / 2).toFixed(1)} V${(y + h / 2 + u * 0.4).toFixed(1)}`, stroke: '#8fd8f5', 'stroke-width': 1.4 }, g);
      }
      svgEl('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 1.5, fill: '#0a1626', stroke: '#5fb8e0', 'stroke-width': 1.2 }, g);
      svgEl('circle', { cx: x - w / 2 + u * 0.35, cy: y - h / 2 + u * 0.35, r: u * 0.12, fill: '#5fb8e0' }, g);
      lamps.push(svgEl('rect', { x: x - w * 0.3, y: y - u * 0.12, width: w * 0.6, height: u * 0.24, rx: u * 0.1, fill: DZ_BLUE, opacity: 0 }, g));
    } else if (kind === 'led') {
      svgEl('circle', { cx: x, cy: y, r: u * 0.55, fill: '#0a1626', stroke: '#5fb8e0', 'stroke-width': 1.2 }, g);
      const halo = svgEl('circle', { cx: x, cy: y, r: u * 1.3, fill: DZ_BLUE, opacity: 0 }, g);
      halo.style.filter = `blur(${Math.max(2, Math.round(u * 0.5))}px)`;
      lamps.push(halo, svgEl('circle', { cx: x, cy: y, r: u * 0.4, fill: DZ_WHITE, opacity: 0 }, g));
    } else if (kind === 'resistor') {
      svgEl('rect', { x: x - u, y: y - u * 0.35, width: u * 2, height: u * 0.7, rx: u * 0.3, fill: '#0a1626', stroke: '#5fb8e0', 'stroke-width': 1.1 }, g);
      lamps.push(svgEl('path', { d: [-0.5, -0.1, 0.3].map(o => `M${(x + o * u).toFixed(1)} ${(y - u * 0.35).toFixed(1)} V${(y + u * 0.35).toFixed(1)}`).join(' '), stroke: DZ_PALE, 'stroke-width': 1.4, opacity: 0 }, g));
    } else {
      svgEl('path', { d: `M${(x - u * 0.25).toFixed(1)} ${(y - u * 0.6).toFixed(1)} V${(y + u * 0.6).toFixed(1)} M${(x + u * 0.25).toFixed(1)} ${(y - u * 0.6).toFixed(1)} V${(y + u * 0.6).toFixed(1)}`, stroke: '#5fb8e0', 'stroke-width': 2 }, g);
      lamps.push(svgEl('path', { d: `M${x.toFixed(1)} ${(y - u * 0.45).toFixed(1)} V${(y + u * 0.45).toFixed(1)}`, stroke: DZ_WHITE, 'stroke-width': 1.6, opacity: 0 }, g));
    }
    g.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.15)', offset: 0.6 }, { opacity: 1, transform: 'scale(1)' }],
      { duration: 260, delay: appear, easing: 'ease-out', fill: 'forwards' });
    return {
      dist,
      light(at, anims) {
        for (const l of lamps) anims.push(l.animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 0.7, offset: 0.4 }, { opacity: 1 }], { duration: 360, delay: at, fill: 'forwards' }));
        anims.push(g.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 1, transform: 'scale(1.18)', offset: 0.3 }, { opacity: 1, transform: 'scale(1)' }], { duration: 300, delay: at }));
      },
    };
  }

  // Denziman flight, second pass (Axel, 2026-12-12: "Storm carries it", "Rides a power line", "Board rolls out as
  // track"). The click's storm and board don't clear any more: they're handed to the flight. The board unrolls from
  // the bench to the slot as a strip of circuit board with a power line down its middle and parts along its sides; the
  // spine races along the line, lighting it behind it and sparking at every joint; a storm cell breaks off the clouds
  // and follows it overhead, striking the line ahead of it; a last bolt drives the spine into the joint ("Bolt drops it
  // in"). Track layers are in stage pixels; the storm stays on the click's page layer (screen pixels).
  const DZF = { lay: 1500, ride: 3400, wait: 3500 };
  let dzHand = null;   // the click's storm and board, waiting for the flight
  let dzRide = null;   // the flight's route, track and storm, handed from the cue to the trail and on to the landing

  function dzHandOff(hand) {
    dzHand = hand;
    // if no flight comes to take them (a key shown on its own), the storm clears and the board drains on their own
    hand.page.animate([{ opacity: 1 }, { opacity: 1 }], { duration: DZF.wait }).finished.then(() => {
      if (dzHand === hand) { dzHand = null; dzRelease(hand); }
    }, () => {});
  }
  function dzRelease(hand, cell, delay = 0) {
    const go = () => {
      const out = [hand.storm.clear()];
      if (hand.board && !hand.boardGone) { hand.boardGone = true; out.push(hand.board.fade()); }
      if (cell) out.push(cell.animate([{ opacity: 1, transform: cell.style.transform || 'translate(0px, 0px)' },
        { opacity: 0, transform: `${cell.style.transform || ''} translate(0px, ${(-hand.storm.puff).toFixed(1)}px)` }], { duration: DZC.out, easing: 'ease-in', fill: 'forwards' }).finished);
      return Promise.allSettled(out).then(() => hand.page.remove());
    };
    if (!delay) return go();
    return hand.page.animate([{ opacity: 1 }, { opacity: 1 }], { duration: delay }).finished.then(go, go);
  }

  // Right-angled runs with their corners cut at 45 degrees, as on a circuit board ([x, y] points).
  function dzChamfer(pts, c) {
    const clean = [];
    for (const p of pts) {
      const q = clean[clean.length - 1];
      if (q && Math.hypot(p[0] - q[0], p[1] - q[1]) < 2) continue;
      clean.push(p);
    }
    for (let i = clean.length - 2; i > 0; i--) {   // drop points in the middle of a straight run
      const [a, b, d] = [clean[i - 1], clean[i], clean[i + 1]];
      if (Math.abs((b[0] - a[0]) * (d[1] - b[1]) - (b[1] - a[1]) * (d[0] - b[0])) < 1) clean.splice(i, 1);
    }
    const out = [clean[0]];
    for (let i = 1; i < clean.length - 1; i++) {
      const [a, p, b] = [clean[i - 1], clean[i], clean[i + 1]];
      const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), k = Math.min(c, la / 2, lb / 2);
      out.push([p[0] + (a[0] - p[0]) / la * k, p[1] + (a[1] - p[1]) / la * k], [p[0] + (b[0] - p[0]) / lb * k, p[1] + (b[1] - p[1]) / lb * k]);
    }
    if (clean.length > 1) out.push(clean[clean.length - 1]);
    return out;
  }
  // A polyline measured along its length: the point at a distance, and the distance of the nearest point.
  function dzPoly(arr) {
    const pts = arr.map(([x, y]) => ({ x, y })), cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    const L = cum[cum.length - 1] || 1;
    const at = s => {
      s = Math.max(0, Math.min(L, s));
      let i = 1;
      while (i < pts.length - 1 && cum[i] < s) i++;
      const a = pts[i - 1], b = pts[i] || a, u = Math.min(1, Math.max(0, (s - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1)));
      const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, tx: (b.x - a.x) / len, ty: (b.y - a.y) / len };
    };
    const near = p => {
      let best = 0, bd = Infinity;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1;
        const u = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
        const d = Math.hypot(a.x + dx * u - p.x, a.y + dy * u - p.y);
        if (d < bd) { bd = d; best = cum[i - 1] + Math.sqrt(l2) * u; }
      }
      return best;
    };
    return { pts, cum, L, at, near, d: 'M' + pts.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L') };
  }
  // The track from the lifted spine to the slot: out of the bench, across, a jog, across again and into the slot.
  function dzRoute(a, b, w) {
    const dx = b.x - a.x, dy = b.y - a.y, flat = Math.abs(dy) < 110;
    const y1 = flat ? Math.min(a.y, b.y) - Math.max(60, Math.abs(dx) * 0.18) : a.y + dy * 0.38;
    const y2 = flat ? y1 + (b.y - y1) * 0.35 : b.y - dy * 0.2;
    const xm = a.x + dx * 0.55;
    return dzChamfer([[a.x, a.y], [a.x, y1], [xm, y1], [xm, y2], [b.x, y2], [b.x, b.y]], w * 1.6);
  }

  async function dzTrackCue({ stage, start, slot }) {
    dzRide = null;
    const hand = dzHand;
    dzHand = null;
    if (typeof document === 'undefined' || !stage || !start || !slot) { if (hand) dzRelease(hand); return; }
    const r = stage.getBoundingClientRect();
    const w = Math.max(14, Math.min(30, r.width * 0.045));
    const raw = dzRoute(start, slot, w), poly = dzPoly(raw);
    const layer = svgEl('svg', { 'aria-hidden': 'true', fill: 'none', 'stroke-linejoin': 'round' });
    layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:4';
    stage.appendChild(layer);
    const anims = [], keep = a => (anims.push(a), a);
    const when = s => DZF.lay * s / poly.L;   // the board unrolls at an even pace
    // the strip of board: a soft glow, its copper edge, the dark board and the power line down its middle
    const glow = svgEl('path', { d: poly.d, stroke: DZ_DEEP, 'stroke-width': w + 12, opacity: 0.35 }, layer);
    glow.style.filter = 'blur(6px)';
    const strip = [glow, svgEl('path', { d: poly.d, stroke: '#5fb8e0', 'stroke-width': w + 3, opacity: 0.85 }, layer),
      svgEl('path', { d: poly.d, stroke: '#07121f', 'stroke-width': w }, layer),
      svgEl('path', { d: poly.d, stroke: '#8fd8f5', 'stroke-width': Math.max(2, w * 0.16), opacity: 0.6 }, layer)];
    for (const n of strip) {
      n.setAttribute('pathLength', 1); n.setAttribute('stroke-dasharray', '1 1'); n.setAttribute('stroke-dashoffset', 1);
      keep(n.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: DZF.lay, easing: 'linear', fill: 'forwards' }));
    }
    const deco = svgEl('g', {}, layer), joints = [], parts = [];
    // a row of pads down both edges
    for (let s = w * 0.8; s < poly.L - w * 0.5; s += w * 0.9) {
      const p = poly.at(s);
      for (const side of [-1, 1]) {
        const pad = svgEl('circle', { cx: (p.x - p.ty * side * w * 0.32).toFixed(1), cy: (p.y + p.tx * side * w * 0.32).toFixed(1), r: (w * 0.07).toFixed(2), fill: '#5fb8e0', opacity: 0 }, deco);
        keep(pad.animate([{ opacity: 0 }, { opacity: 0.7 }], { duration: 120, delay: when(s), fill: 'both' }));
      }
    }
    // the joints, where the line turns
    for (let i = 1; i + 1 < poly.pts.length - 1; i += 2) {
      const a = poly.pts[i], b = poly.pts[i + 1], s = (poly.cum[i] + poly.cum[i + 1]) / 2, x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
      const node = svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: (w * 0.3).toFixed(1), fill: '#0a1626', stroke: '#8fd8f5', 'stroke-width': 1.5, opacity: 0 }, deco);
      keep(node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: when(s), fill: 'both' }));
      joints.push({ x, y, s, node, hit: false });
    }
    // short traces off the sides, each to a part on the board, which lights as the spine passes it
    let k = 0;
    for (let s = w * 3; s < poly.L - w * 3; s += w * (3.2 + Math.random() * 2.2)) {
      const p = poly.at(s), side = k % 2 ? 1 : -1, nx = -p.ty * side, ny = p.tx * side;
      if (joints.some(j => Math.abs(j.s - s) < w * 1.5)) continue;
      const out = w * (1.3 + Math.random() * 1.2), along = w * (Math.random() < 0.5 ? -0.8 : 0.8);
      const e0 = [p.x + nx * w * 0.55, p.y + ny * w * 0.55], e1 = [e0[0] + nx * out, e0[1] + ny * out];
      const e2 = [e1[0] + nx * w * 0.6 + p.tx * along, e1[1] + ny * w * 0.6 + p.ty * along];
      const t = svgEl('path', { d: dzPath([e0, e1, e2]), stroke: '#8fd8f5', 'stroke-width': 1.4, opacity: 0.7, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, deco);
      keep(t.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 240, delay: when(s), fill: 'forwards' }));
      parts.push({ s, lit: false, part: dzPart(deco, e2, w * 0.3, k, when(s) + 200, 0, k % 3 === 2) });
      k++;
    }
    // the bright edge where the board unrolls
    const seg = 0.012;
    const front = svgEl('path', { d: poly.d, stroke: DZ_WHITE, 'stroke-width': w + 6, pathLength: 1, 'stroke-dasharray': `${seg} 2`, 'stroke-dashoffset': seg }, layer);
    front.style.filter = 'blur(2px)';
    keep(front.animate([{ strokeDashoffset: seg, opacity: 1 }, { strokeDashoffset: seg - 1, opacity: 1, offset: 0.96 }, { strokeDashoffset: seg - 1, opacity: 0 }],
      { duration: DZF.lay + 100, easing: 'linear', fill: 'forwards' }));
    // the line the spine lights behind it (drawn by the trail)
    const litGlow = svgEl('path', { d: poly.d, stroke: DZ_BLUE, 'stroke-width': w * 0.55, opacity: 0.8, 'stroke-dasharray': `0 ${(poly.L + 50).toFixed(0)}` }, layer);
    litGlow.style.filter = 'blur(3px)';
    const lit = svgEl('path', { d: poly.d, stroke: DZ_WHITE, 'stroke-width': Math.max(2.2, w * 0.2), 'stroke-dasharray': `0 ${(poly.L + 50).toFixed(0)}` }, layer);
    const ride = { poly, layer, deco, joints, parts, w, lit, litGlow, anims, slot, start, stage, hand, cell: null };

    // the storm: a cell breaks off the clouds over the key and gathers above the start of the track
    if (hand) {
      if (hand.board && !hand.boardGone) { hand.boardGone = true; hand.board.fade(); }
      const { page, storm } = hand, pr = page.getBoundingClientRect();
      ride.toPage = (x, y) => ({ x: r.left + x - pr.left, y: r.top + y - pr.top });
      const s0 = ride.toPage(start.x, start.y), puff = storm.puff, base = storm.base;
      // the outer group follows the spine by its inline transform; the inner one carries the entrance,
      // so a filled entrance animation never pins the transform
      const cell = svgEl('g', {}, page), body = svgEl('g', { opacity: 0 }, cell);
      cell.style.transformBox = 'view-box'; cell.style.transformOrigin = '0px 0px';
      for (let i = 0; i < 9; i++) {
        const x = s0.x + (i / 8 - 0.5) * puff * 4.4 + (Math.random() - 0.5) * puff * 0.4;
        const rx = puff * (0.8 + Math.random() * 0.6), ry = rx * (0.55 + Math.random() * 0.2), y = base - ry * 0.2 - Math.random() * puff * 0.6;
        const b = svgEl('ellipse', { cx: x.toFixed(1), cy: y.toFixed(1), rx: rx.toFixed(1), ry: ry.toFixed(1), fill: '#16203a' }, body);
        b.style.filter = `blur(${Math.round(puff * 0.1)}px)`;
        const t = svgEl('ellipse', { cx: (x - rx * 0.15).toFixed(1), cy: (y - ry * 0.35).toFixed(1), rx: (rx * 0.7).toFixed(1), ry: (ry * 0.5).toFixed(1), fill: '#3a4a6c', opacity: 0.75 }, body);
        t.style.filter = `blur(${Math.round(puff * 0.14)}px)`;
      }
      const under = svgEl('ellipse', { cx: s0.x.toFixed(1), cy: base.toFixed(1), rx: (puff * 2.6).toFixed(1), ry: (puff * 0.45).toFixed(1), fill: '#0b1226', opacity: 0.9 }, body);
      under.style.filter = `blur(${Math.round(puff * 0.22)}px)`;
      ride.glows = [0, 1, 2].map(() => {
        const g = svgEl('ellipse', { cx: (s0.x + (Math.random() - 0.5) * puff * 2.5).toFixed(1), cy: (base - puff * 0.5).toFixed(1), rx: (puff * 1.3).toFixed(1), ry: (puff * 0.6).toFixed(1), fill: '#bfe6ff', opacity: 0 }, body);
        g.style.filter = `blur(${Math.round(puff * 0.4)}px)`;
        return g;
      });
      keep(body.animate([{ opacity: 0, transform: 'translate(0px, -20px)' }, { opacity: 1, transform: 'translate(0px, 0px)' }], { duration: 700, easing: 'ease-out', fill: 'forwards' }));
      ride.cell = cell; ride.cellX0 = s0.x;
    }
    dzRide = ride;
    await layer.animate([{ opacity: 1 }, { opacity: 1 }], { duration: DZF.lay + 120 }).finished;
  }

  // A bolt from the storm cell down to a point in the stage: a halo, branches and a bright core that flicker.
  // big: a stepped leader first, a page flash and a longer flicker (the last bolt).
  function dzRideBolt(ride, fromX, to, big) {
    const { page, storm } = ride.hand, hit = ride.toPage(to.x, to.y), base = storm.base + storm.puff * 0.1;
    const len = Math.hypot(hit.x - fromX, hit.y - base);
    const tree = dzTree(fromX, base, hit.x, hit.y, len * (big ? 0.3 : 0.25), big ? 4 : 2);
    const g = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0 }, page);
    const halo = svgEl('path', { d: [tree.main, ...tree.branches].map(dzPath).join(' '), stroke: DZ_BLUE, 'stroke-width': big ? 16 : 10, opacity: 0.6 }, g);
    halo.style.filter = 'blur(5px)';
    svgEl('path', { d: tree.branches.map(dzPath).join(' '), stroke: DZ_PALE, 'stroke-width': big ? 2 : 1.4 }, g);
    svgEl('path', { d: dzPath(tree.main), stroke: '#ffffff', 'stroke-width': big ? 4.5 : 2.6 }, g);
    const lead = big ? 220 : 0, hold = big ? 760 : 380, anims = [];
    if (big) {
      const leader = svgEl('path', { d: dzPath(tree.main), fill: 'none', stroke: '#9fe0ff', 'stroke-width': 2, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 }, page);
      anims.push(leader.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: lead, easing: 'steps(6, end)', fill: 'forwards' }));
      anims.push(leader.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 100, delay: lead, fill: 'forwards' }));
      const flash = svgEl('rect', { x: 0, y: 0, width: ride.hand.vw, height: ride.hand.vh, fill: '#e8f7ff', opacity: 0 }, page);
      anims.push(flash.animate([{ opacity: 0 }, { opacity: 0.6, offset: 0.06 }, { opacity: 0.08, offset: 0.3 }, { opacity: 0.35, offset: 0.42 }, { opacity: 0 }], { duration: 560, delay: lead, fill: 'forwards' }));
      Promise.allSettled(anims.map(a => a.finished)).then(() => { leader.remove(); flash.remove(); });
    }
    anims.push(g.animate(dzFlicker(big ? 5 : 3, 0.2, 1), { duration: hold, delay: lead, fill: 'forwards' }));
    for (const gl of ride.glows || []) if (Math.random() < 0.7) gl.animate(dzFlicker(2 + Math.floor(Math.random() * 2), 0.05, big ? 0.8 : 0.5), { duration: hold + 200, delay: lead, fill: 'forwards' });
    Promise.allSettled(anims.map(a => a.finished)).then(() => g.remove());
    return lead;
  }
  // Where current strikes or turns on the track: a flash and sparks thrown off (stage pixels).
  function dzRideSparks(ride, x, y, delay, n = 12) {
    const g = svgEl('g', { fill: 'none', 'stroke-linecap': 'round' }, ride.layer), w = ride.w;
    const flare = svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: (w * 0.5).toFixed(1), fill: DZ_WHITE, opacity: 0 }, g);
    flare.style.filter = 'blur(3px)'; flare.style.transformBox = 'fill-box'; flare.style.transformOrigin = 'center';
    const anims = [flare.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)', offset: 0.15 }, { opacity: 0, transform: 'scale(2.2)' }], { duration: 420, delay, easing: 'ease-out', fill: 'both' })];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, l = w * (0.8 + Math.random() * 1.6), r0 = w * 0.3;
      const d = `M${(x + Math.cos(a) * r0).toFixed(1)} ${(y + Math.sin(a) * r0).toFixed(1)} L${(x + Math.cos(a) * l).toFixed(1)} ${(y + Math.sin(a) * l + w * 0.3).toFixed(1)}`;
      const sp = svgEl('path', { d, stroke: Math.random() < 0.6 ? '#ffffff' : '#9fe8ff', 'stroke-width': 1.6, pathLength: 1, 'stroke-dasharray': '0.3 1', 'stroke-dashoffset': 0.3, opacity: 0 }, g);
      anims.push(sp.animate([{ strokeDashoffset: 0.3, opacity: 1 }, { strokeDashoffset: -0.7, opacity: 0 }], { duration: 300 + Math.random() * 250, delay: delay + Math.random() * 60, easing: 'ease-out', fill: 'both' }));
    }
    Promise.allSettled(anims.map(a => a.finished)).then(() => g.remove());
  }

  // The ride: the spine's own crackling arc (electricTrail), the line lighting behind it, sparks at every joint, parts
  // lighting as it passes, the storm cell following overhead with bolts striking the line ahead, and the last bolt.
  function dzRideTrail(ctx) {
    const stopArc = electricTrail(ctx), ride = dzRide;
    if (!ride) return stopArc;
    const { stage, pieces } = ctx, { poly } = ride;
    let alive = true, raf = 0, s = 0, cellX = ride.cellX0 || 0, nextBolt = 0, dropped = false;
    const t0 = performance.now();
    nextBolt = t0 + 350 + Math.random() * 300;
    (function frame(now) {
      if (!alive) return;
      const o = stage.getBoundingClientRect();
      let x = 0, y = 0;
      for (const p of pieces) { const b = p.getBoundingClientRect(); x += b.left - o.left + b.width / 2; y += b.top - o.top + b.height / 2; }
      x /= pieces.length || 1; y /= pieces.length || 1;
      s = Math.max(s, poly.near({ x, y }));
      const dash = `${s.toFixed(1)} ${(poly.L + 50).toFixed(0)}`;
      ride.lit.setAttribute('stroke-dasharray', dash); ride.litGlow.setAttribute('stroke-dasharray', dash);
      for (const j of ride.joints) if (!j.hit && s >= j.s - ride.w * 0.4) {
        j.hit = true;
        dzRideSparks(ride, j.x, j.y, 0, 14);
        j.node.animate([{ fill: '#ffffff' }, { fill: '#0a1626' }], { duration: 500, easing: 'ease-out' });
      }
      for (const p of ride.parts) if (!p.lit && s >= p.s) { p.lit = true; p.part.light(0, ride.anims); }
      if (ride.cell) {
        const target = ride.toPage(x, y).x;
        cellX += (target - cellX) * 0.06;
        ride.cell.style.transform = `translate(${(cellX - ride.cellX0).toFixed(1)}px, 0px)`;
        const k = s / poly.L;
        if (!dropped && k >= 0.84) {
          // the last bolt: it lands as the spine goes in
          dropped = true;
          dzRideBolt(ride, cellX + (Math.random() - 0.5) * ride.hand.storm.puff * 0.6, ride.slot, true);
        } else if (!dropped && now >= nextBolt && k < 0.7) {
          const at = poly.at(s + (poly.L - s) * (0.3 + Math.random() * 0.3));
          const lead = dzRideBolt(ride, cellX + (Math.random() - 0.5) * ride.hand.storm.puff * 1.5, at, false);
          dzRideSparks(ride, at.x, at.y, lead, 10);
          nextBolt = now + 420 + Math.random() * 620;
        }
      }
      raf = requestAnimationFrame(frame);
    })(t0);
    // if the landing never takes the ride over, tidy up after a while
    ride.layer.animate([{ opacity: 1 }, { opacity: 1 }], { duration: ctx.duration + 2500 }).finished.then(() => {
      if (dzRide === ride) { dzRide = null; dzRideOut(ride, 0); }
    }, () => {});
    return () => {
      alive = false; cancelAnimationFrame(raf); stopArc();
      const full = `${(poly.L + 1).toFixed(0)} ${(poly.L + 50).toFixed(0)}`;
      ride.lit.setAttribute('stroke-dasharray', full); ride.litGlow.setAttribute('stroke-dasharray', full);
    };
  }
  // The track fades away and the storm leaves.
  function dzRideOut(ride, trackAt, stormAt = trackAt) {
    const out = [ride.layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, delay: trackAt, easing: 'ease-in', fill: 'forwards' }).finished.then(() => ride.layer.remove(), () => ride.layer.remove())];
    if (ride.hand) out.push(dzRelease(ride.hand, ride.cell, stormAt));
    return Promise.allSettled(out);
  }
  function dzRoutePts() { return dzRide ? dzRide.poly.pts.slice(1, -1) : []; }

  async function sparkDenziman({ rotor, face, layer }) {
    const overlay = svgEl('svg', { viewBox: '0 0 240 545', 'aria-hidden': 'true', fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, rotor);
    overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    const wait = ms => overlay.animate([{ opacity: 1 }, { opacity: 1 }], { duration: ms }).finished;
    const emblem = layer(face, 'emblem');
    const bolt = emblem ? emblem.querySelector('path') : null;
    const page = pageLayer();
    const box = rotor.getBoundingClientRect();
    const kx = box.left + box.width * 120 / 240, ky = box.top + box.height * 108 / 545;
    const vw = typeof innerWidth === 'number' ? innerWidth : 800, vh = typeof innerHeight === 'number' ? innerHeight : 600;
    let crackle = 0, alive = true, handed = false;
    try {
      // 1. The storm rolls in, and a branching bolt comes down out of it onto the key.
      let storm = null, board = null;
      if (page) {
        storm = dzStorm(page, kx, ky, box, vw, vh);
        await wait(DZC.storm);
        // 2. The bolt charges the key, and the current spreads out from it across the page as a circuit board.
        const struck = storm.strike();
        await wait(300);
        board = dzBoard(page, box, kx, ky, vw, vh);
        await struck;
        await wait(DZC.board - 600);
      }
      // 3. One charge: the board feeds the current back in, and it creeps along all six of the key's lines at
      //    once, faster and brighter as it goes, while the key glows, trembles and crackles, until it reaches the bolt.
      const anims = board ? board.charge(DZC.charge) : [];
      const feeds = DZ_FEEDS.map((d, i) => {
        const lag = Math.random() * 300;
        const glow = svgEl('path', { d, pathLength: 100, stroke: DZ_BLUE, 'stroke-width': 9, opacity: 0.7, 'stroke-dasharray': '100 100', 'stroke-dashoffset': 100 }, overlay);
        glow.style.filter = 'blur(2px)';
        const core = svgEl('path', { d, pathLength: 100, stroke: '#ffffff', 'stroke-width': 3.2, 'stroke-dasharray': '100 100', 'stroke-dashoffset': 100 }, overlay);
        for (const p of [glow, core]) anims.push(p.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: DZC.charge - lag, delay: lag, easing: 'cubic-bezier(.55,0,.85,.5)', fill: 'forwards' }));
        return [glow, core];
      });
      // a ring of light closes on the key as it charges
      const ring = svgEl('circle', { cx: 120, cy: 108, r: 150, stroke: DZ_PALE, 'stroke-width': 2.5, opacity: 0 }, overlay);
      ring.style.transformBox = 'fill-box'; ring.style.transformOrigin = 'center'; ring.style.filter = 'blur(1px)';
      anims.push(ring.animate([{ opacity: 0, transform: 'scale(1)' }, { opacity: 0.85, transform: 'scale(.45)' }], { duration: DZC.charge, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' }));
      // the key's own glow builds the whole way
      anims.push(face.animate([{ filter: 'drop-shadow(0 0 0px #4dcfff) brightness(1)' }, { filter: 'drop-shadow(0 0 5px #4dcfff) brightness(1.25)' }],
        { duration: DZC.charge, easing: 'ease-in', fill: 'forwards' }));
      // the bolt warms from gold towards white
      if (bolt) anims.push(bolt.animate([{ fill: '#ffcb57' }, { fill: '#fff4cf' }], { duration: DZC.charge, easing: 'ease-in', fill: 'forwards' }));
      // the tremor: small random shakes that grow as the charge builds
      const amp = Math.max(0.8, box.width * 0.025), shake = [];
      for (let i = 0; i <= 60; i++) {
        const t = i / 60, a = amp * t * t;
        shake.push({ transform: `rotateY(0deg) translate(${((Math.random() - 0.5) * 2 * a).toFixed(2)}px, ${((Math.random() - 0.5) * 2 * a).toFixed(2)}px)`, offset: t });
      }
      shake[0].transform = shake[60].transform = 'rotateY(0deg) translate(0px, 0px)';
      anims.push(rotor.animate(shake, { duration: DZC.charge, easing: 'linear' }));
      // small arcs crawl over the key, more and more often
      const arcs = svgEl('g', {}, overlay);
      const arcGlow = svgEl('path', { stroke: DZ_BLUE, 'stroke-width': 5, opacity: 0.6 }, arcs);
      const arcCore = svgEl('path', { stroke: DZ_WHITE, 'stroke-width': 1.6 }, arcs);
      const t0 = performance.now();
      (function frame(now) {
        if (!alive) return;
        const t = Math.min(1, (now - t0) / DZC.charge);
        let d = '';
        if (Math.random() < 0.15 + t * 0.8) {
          for (let n = 0; n < 1 + Math.floor(t * 4); n++) {
            const a = Math.random() * Math.PI * 2, r = 40 + Math.random() * 70;
            let x = 120 + Math.cos(a) * r, y = 120 + Math.sin(a) * r * 0.95;
            d += `M${x.toFixed(1)} ${y.toFixed(1)}`;
            for (let s = 0; s < 4; s++) { x += (Math.random() - 0.5) * 16; y += (Math.random() - 0.5) * 16; d += ` L${x.toFixed(1)} ${y.toFixed(1)}`; }
          }
        }
        arcGlow.setAttribute('d', d); arcCore.setAttribute('d', d);
        crackle = requestAnimationFrame(frame);
      })(t0);
      await wait(DZC.charge);
      alive = false; cancelAnimationFrame(crackle); arcs.remove();

      // 4. The discharge: the bolt flashes white, sparks fan out across and past the rim, the board flashes and
      //    drains, a flash crosses the page and the storm clears.
      const out = [];
      const forks = DZ_FORKS.map(d => {
        const f = svgEl('g', { opacity: 0 }, overlay);
        const h = svgEl('path', { d, stroke: DZ_BLUE, 'stroke-width': 12 }, f);
        h.style.filter = 'blur(2px)';
        svgEl('path', { d, stroke: DZ_WHITE, 'stroke-width': 4 }, f);
        return f;
      });
      forks.forEach((f, i) => out.push(f.animate([{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 0.4, offset: 0.35 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }],
        { duration: 420 + Math.random() * 160, delay: Math.random() * 120, fill: 'forwards' })));
      for (const [glow, core] of feeds) {
        out.push(core.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 120, fill: 'forwards' }));
        out.push(glow.animate([{ opacity: 0.7 }, { opacity: 0 }], { duration: 600, delay: 120, fill: 'forwards' }));
      }
      out.push(ring.animate([{ opacity: 0.85, transform: 'scale(.45)' }, { opacity: 0, transform: 'scale(2.2)' }], { duration: 520, easing: 'ease-out', fill: 'forwards' }));
      if (bolt) out.push(bolt.animate([{ fill: '#ffffff' }, { fill: '#ffffff', offset: 0.4 }, { fill: '#ffcb57' }], { duration: 700, fill: 'forwards' }));
      out.push(face.animate([{ filter: 'drop-shadow(0 0 9px #74efff) brightness(1.6)' }, { filter: 'drop-shadow(0 0 0px #74efff) brightness(1)' }], { duration: 800, easing: 'ease-out', fill: 'forwards' }));
      if (page) {
        const flash = svgEl('rect', { x: 0, y: 0, width: vw, height: vh, fill: '#e8f7ff', opacity: 0 }, page);
        out.push(flash.animate([{ opacity: 0.6 }, { opacity: 0 }], { duration: 380, easing: 'ease-out', fill: 'forwards' }));
        const wave = svgEl('circle', { cx: kx, cy: ky, r: Math.max(20, box.width * 0.5), stroke: DZ_PALE, 'stroke-width': 3, fill: 'none', opacity: 0 }, page);
        wave.style.transformBox = 'fill-box'; wave.style.transformOrigin = 'center';
        out.push(wave.animate([{ opacity: 0.9, transform: 'scale(.6)' }, { opacity: 0, transform: `scale(${(Math.hypot(vw, vh) / Math.max(20, box.width * 0.5)).toFixed(2)})` }], { duration: 900, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'forwards' }));
      }
      // the storm and the board stay for the flight (Axel's picks "Storm carries it" + "Board rolls out as track"):
      // the board flashes and dims, the veil lifts, and both are handed over
      if (board) out.push({ finished: board.settle() });
      if (storm) out.push(storm.lift());
      await Promise.allSettled(out.map(a => a.finished));
      if (page && storm) { dzHandOff({ page, storm, board, vw, vh }); handed = true; }
    } finally {
      alive = false; cancelAnimationFrame(crackle);
      overlay.remove();
      if (page && !handed) page.remove();
      face.getAnimations().forEach(a => { if (a.effect && a.effect.getKeyframes && /drop-shadow/.test(JSON.stringify(a.effect.getKeyframes()))) a.cancel(); });
    }
  }

  // Flashman (Axel, 2026-12-11). Click, "star map, then supernova": the five members' home stars light one by one far
  // out across the page, joined by a faint constellation line, and each one calls to its own star on the key. They fly
  // home into the ring, the burst collapses to a point, then goes supernova: a ring of light sweeps the page with the
  // five colours riding behind it. The emblem's children follow the part order in keys/vector-keys.js: the ring
  // (two paths), the burst, the inner burst, the core, then the five team stars.
  const FM_TEAM = ['#ff3b2f', '#2fbf5a', '#2f86ff', '#ffd23a', '#ff5fa8'];
  const FM_NOVA = 5, FM_CORE = 4, FM_C = [120, 106], FM_R = 58;
  const FM = { lead: 300, beat: 420, close: 300, fly: 800, stagger: 70, collapse: 600, hold: 220, burst: 1100 };
  function fmStarPath(r, n = 5, inner = r * 0.42) {
    let d = '';
    for (let k = 0; k < n * 2; k++) {
      const a = (-90 + k * 180 / n) * Math.PI / 180, rr = k % 2 ? inner : r;
      d += (k ? ' L' : 'M') + (Math.cos(a) * rr).toFixed(1) + ' ' + (Math.sin(a) * rr).toFixed(1);
    }
    return d + ' Z';
  }
  async function supernovaClick({ rotor, face, layer }) {
    const emblem = layer(face, 'emblem');
    const kids = emblem ? Array.from(emblem.children) : [];
    if (kids.length < FM_NOVA + 5) return;
    const nova = svgEl('g', {});
    emblem.insertBefore(nova, kids[0]);
    kids.slice(0, FM_NOVA).forEach(k => nova.appendChild(k));
    const core = kids[FM_CORE], stars = kids.slice(FM_NOVA, FM_NOVA + 5);
    const at = (node, x, y) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = `${x}px ${y}px`; return node; };
    at(nova, ...FM_C);
    const homes = stars.map((s, i) => {
      const a = (-90 + i * 72) * Math.PI / 180;
      return [FM_C[0] + Math.cos(a) * FM_R, FM_C[1] + Math.sin(a) * FM_R];
    });
    stars.forEach((s, i) => at(s, ...homes[i]));
    // until its member comes home, each star keeps the bare metal of the unfinished key
    const bareStar = rotor.querySelector('.kt-before svg [id$="-emblem"]');
    const bare = (bareStar && bareStar.children[FM_NOVA] && bareStar.children[FM_NOVA].getAttribute('fill')) || '#9aa3a6';
    const coreFill = core.getAttribute('fill') || '#fff6dc';
    const anims = [];
    const keep = a => { anims.push(a); return a; };
    stars.forEach(s => keep(s.animate([{ fill: bare }, { fill: bare }], { duration: 1, fill: 'forwards' })));

    const overlay = svgEl('svg', { viewBox: '0 0 240 545', 'aria-hidden': 'true' }, rotor);
    overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    // waits run on an animation, so the preview's slow motion slows them too
    const wait = ms => overlay.animate([{ opacity: 1 }, { opacity: 1 }], { duration: ms }).finished;
    const page = pageLayer();
    const box = rotor.getBoundingClientRect();
    const toPage = (x, y) => [box.left + box.width * x / 240, box.top + box.height * y / 545];
    const [kx, ky] = toPage(...FM_C);
    const vw = typeof innerWidth === 'number' ? innerWidth : 800, vh = typeof innerHeight === 'number' ? innerHeight : 600;
    const S = Math.max(9, Math.min(vw, vh) * 0.026);              // a star's radius out on the page
    const homeScale = Math.max(0.05, box.width * 10 / 240 / S);   // the same star at the key's size
    const T = (x, y, s = 1, extra = '') => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)${extra} scale(${s})`;
    const pin = node => { node.style.transformBox = 'view-box'; node.style.transformOrigin = '0px 0px'; return node; };
    try {
      // 1. The star map: each member's home star lights far out on the page, in the same direction as its star on
      //    the key, and a faint line links it to the one before. Its star on the key answers with a ping.
      const spread = [1, 0.9, 1.08, 0.94, 1.04], nudge = [0, 7, -5, 6, -4], M = S * 2.6;
      const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
      const sky = homes.map((h, i) => {
        const a = (-90 + i * 72 + nudge[i]) * Math.PI / 180;
        return [clamp(kx + Math.cos(a) * vw * 0.38 * spread[i], M, vw - M), clamp(ky + Math.sin(a) * vh * 0.32 * spread[i], M, vh - M)];
      });
      let links = null, lights = [];
      if (page) {
        links = svgEl('g', { fill: 'none', stroke: '#fff6dc', 'stroke-width': 1.4, 'stroke-linecap': 'round', opacity: 0.55 }, page);
        lights = sky.map(([x, y], i) => {
          const g = pin(svgEl('g', { opacity: 0 }, page));
          g.style.transform = T(x, y, 0);
          const cross = svgEl('path', { d: `M${-S * 2.4} 0 H${S * 2.4} M0 ${-S * 2.4} V${S * 2.4}`, stroke: FM_TEAM[i], 'stroke-width': 1.2, opacity: 0.8 }, g);
          svgEl('circle', { r: S * 1.7, fill: 'none', stroke: FM_TEAM[i], 'stroke-width': 1, opacity: 0.45 }, g);
          svgEl('path', { d: fmStarPath(S), fill: FM_TEAM[i], stroke: '#fff6dc', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, g);
          svgEl('circle', { r: S * 0.28, fill: '#ffffff' }, g);
          return { g, cross, x, y };
        });
      }
      const link = (a, b, delay) => {
        const [x1, y1] = sky[a], [x2, y2] = sky[b], L = Math.hypot(x2 - x1, y2 - y1) || 1;
        const p = svgEl('path', { d: `M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}` }, links);
        p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
        keep(p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 380, delay, easing: 'ease-out', fill: 'both' }));
      };
      for (let i = 0; i < 5; i++) {
        const delay = FM.lead + i * FM.beat;
        if (page) {
          const { g, cross, x, y } = lights[i];
          keep(g.animate([{ opacity: 0, transform: T(x, y, 0) }, { opacity: 1, transform: T(x, y, 1.6), offset: 0.35 }, { opacity: 1, transform: T(x, y, 1) }],
            { duration: 520, delay, easing: 'ease-out', fill: 'both' }));
          keep(cross.animate([{ opacity: 0.8 }, { opacity: 0.25 }, { opacity: 0.8 }], { duration: 700, delay: delay + 520, iterations: 3 }));
          if (i) link(i - 1, i, delay);
        }
        const ping = at(svgEl('circle', { cx: homes[i][0], cy: homes[i][1], r: 12, fill: 'none', stroke: FM_TEAM[i], 'stroke-width': 2.4, opacity: 0 }, overlay), ...homes[i]);
        keep(ping.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(.8)', offset: 0.2 }, { opacity: 0, transform: 'scale(1.7)' }],
          { duration: 560, delay: delay + 120, easing: 'ease-out', fill: 'both' }));
      }
      if (page) link(4, 0, FM.lead + 5 * FM.beat);
      await wait(FM.lead + 5 * FM.beat + FM.close);

      // 2. Homecoming: the constellation lets go and the five stars fly into the ring, each lighting its own star.
      if (links) keep(links.animate([{ opacity: 0.55 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }));
      stars.forEach((s, i) => {
        const arrive = i * FM.stagger + FM.fly * 0.9;
        if (page) {
          const { g, x, y } = lights[i], [hx, hy] = toPage(...homes[i]);
          keep(g.animate([{ opacity: 1, transform: T(x, y, 1) }, { opacity: 1, transform: T(hx, hy, homeScale), offset: 0.9 }, { opacity: 0, transform: T(hx, hy, homeScale) }],
            { duration: FM.fly, delay: i * FM.stagger, easing: 'cubic-bezier(.55,0,.8,.6)', fill: 'forwards' }));
        }
        keep(s.animate([{ fill: bare, transform: 'scale(1)' }, { fill: '#ffffff', transform: 'scale(1.8)', offset: 0.3 }, { fill: FM_TEAM[i], transform: 'scale(1)' }],
          { duration: 420, delay: arrive, easing: 'ease-out', fill: 'forwards' }));
      });
      await wait(4 * FM.stagger + FM.fly + 120);

      // 3. Collapse: the burst falls in on itself and the five stars are pulled toward it; a ring of light closes in.
      const pull = homes.map(([hx, hy]) => [(FM_C[0] - hx) * 0.35, (FM_C[1] - hy) * 0.35]);
      keep(nova.animate([{ transform: 'scale(1) rotate(0deg)' }, { transform: 'scale(.22) rotate(40deg)' }],
        { duration: FM.collapse, easing: 'cubic-bezier(.6,0,.9,.6)', fill: 'forwards' }));
      keep(core.animate([{ fill: coreFill }, { fill: '#ffffff' }], { duration: FM.collapse, fill: 'forwards' }));
      stars.forEach((s, i) => keep(s.animate([{ transform: 'translate(0px, 0px) scale(1)' }, { transform: `translate(${pull[i][0].toFixed(1)}px, ${pull[i][1].toFixed(1)}px) scale(.75)` }],
        { duration: FM.collapse, easing: 'ease-in', fill: 'forwards' })));
      const R0 = Math.max(80, Math.min(vw, vh) * 0.45);
      if (page) [0, 140].forEach(delay => {
        const ring = pin(svgEl('circle', { r: R0, fill: 'none', stroke: '#FFE08A', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, page));
        keep(ring.animate([{ opacity: 0, transform: T(kx, ky, 1) }, { opacity: 0.8, transform: T(kx, ky, 0.7), offset: 0.3 }, { opacity: 1, transform: T(kx, ky, 0.03) }],
          { duration: FM.collapse - delay, delay, easing: 'ease-in', fill: 'both' }));
      });
      await wait(FM.collapse);
      // a held beat: the point trembles
      keep(nova.animate([{ transform: 'scale(.22) rotate(40deg)' }, { transform: 'scale(.27) rotate(40deg)' }, { transform: 'scale(.19) rotate(40deg)' }, { transform: 'scale(.22) rotate(40deg)' }],
        { duration: FM.hold, fill: 'forwards' }));
      await wait(FM.hold);

      // 4. Supernova: the burst blows back out past its own size and settles, the stars spring back to the ring,
      //    the marks flash the five colours, and a ring of light sweeps the whole page with the colours behind it.
      keep(nova.animate([{ transform: 'scale(.22) rotate(40deg)' }, { transform: 'scale(1.3) rotate(-8deg)', offset: 0.28 },
        { transform: 'scale(.95) rotate(2deg)', offset: 0.55 }, { transform: 'scale(1) rotate(0deg)' }], { duration: 900, easing: 'ease-out', fill: 'forwards' }));
      keep(core.animate([{ fill: '#ffffff' }, { fill: '#ffffff', offset: 0.3 }, { fill: coreFill }], { duration: 900, fill: 'forwards' }));
      stars.forEach((s, i) => keep(s.animate([{ transform: `translate(${pull[i][0].toFixed(1)}px, ${pull[i][1].toFixed(1)}px) scale(.75)` },
        { transform: `translate(${(-pull[i][0] * 0.3).toFixed(1)}px, ${(-pull[i][1] * 0.3).toFixed(1)}px) scale(1.25)`, offset: 0.3 },
        { transform: 'translate(0px, 0px) scale(1)' }], { duration: 900, easing: 'ease-out', fill: 'forwards' })));
      const flash = at(svgEl('circle', { cx: FM_C[0], cy: FM_C[1], r: 60, fill: '#fffbe6', opacity: 0 }, overlay), ...FM_C);
      keep(flash.animate([{ opacity: 0.95, transform: 'scale(.1)' }, { opacity: 0, transform: 'scale(1.5)' }], { duration: 480, easing: 'ease-out', fill: 'forwards' }));
      const marks = Array.from((layer(face, 'marks') || { children: [] }).children);
      marks.forEach((mark, m) => {
        at(mark, +mark.getAttribute('cx') || 120, +mark.getAttribute('cy') || 178);
        keep(mark.animate([{ fill: FM_TEAM[m % 5], transform: 'scale(1.4)' }, { fill: FM_TEAM[m % 5], transform: 'scale(1)', offset: 0.6 }],
          { duration: 900, delay: m * 60, easing: 'ease-out' }));
      });
      if (page) {
        const reach = Math.hypot(Math.max(kx, vw - kx), Math.max(ky, vh - ky)) + 24;
        const Rf = Math.max(30, Math.min(vw, vh) * 0.2);
        const disc = pin(svgEl('circle', { r: Rf, fill: '#fffbe6', opacity: 0 }, page));
        keep(disc.animate([{ opacity: 0.9, transform: T(kx, ky, 0.05) }, { opacity: 0, transform: T(kx, ky, 1) }], { duration: 520, easing: 'ease-out', fill: 'forwards' }));
        // eight rays, one for each point of the burst
        const len = Math.max(90, Math.min(vw, vh) * 0.42), w = Math.max(2, S * 0.35);
        for (let k = 0; k < 8; k++) {
          const ray = pin(svgEl('path', { d: `M0 ${-w} L${len} 0 L0 ${w} Z`, fill: '#fff6dc', opacity: 0 }, page));
          const spin = ` rotate(${-90 + k * 45}deg)`;
          keep(ray.animate([{ opacity: 1, transform: T(kx, ky, '0, 1', spin) }, { opacity: 1, transform: T(kx, ky, '1, 1', spin), offset: 0.35 },
            { opacity: 0, transform: T(kx, ky, '1.15, .5', spin) }], { duration: 700, easing: 'ease-out', fill: 'forwards' }));
        }
        const sweep = (node, delay) => keep(pin(node).animate([{ opacity: 0, transform: T(kx, ky, 0.02) }, { opacity: 1, transform: T(kx, ky, 0.06), offset: 0.04 },
          { opacity: 1, transform: T(kx, ky, 0.7), offset: 0.6 }, { opacity: 0, transform: T(kx, ky, 1) }],
          { duration: FM.burst, delay, easing: 'cubic-bezier(.15,.6,.3,1)', fill: 'both' }));
        sweep(svgEl('circle', { r: reach, fill: 'none', stroke: '#FFE08A', 'stroke-width': 6, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, page), 0);
        sweep(svgEl('circle', { r: reach, fill: 'none', stroke: '#ffffff', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, page), 50);
        // the five colours ride just behind the light, each on the side of its own star
        const arcs = svgEl('g', { fill: 'none', 'stroke-width': 7, 'stroke-linecap': 'round', opacity: 0 }, page);
        FM_TEAM.forEach((c, i) => {
          const r = reach * 0.94, a0 = (-90 + i * 72 - 32) * Math.PI / 180, a1 = (-90 + i * 72 + 32) * Math.PI / 180;
          svgEl('path', { d: `M${(Math.cos(a0) * r).toFixed(1)} ${(Math.sin(a0) * r).toFixed(1)} A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(Math.cos(a1) * r).toFixed(1)} ${(Math.sin(a1) * r).toFixed(1)}`,
            stroke: c, 'vector-effect': 'non-scaling-stroke' }, arcs);
        });
        sweep(arcs, 140);
      }
      await Promise.all(anims.filter(a => a.playState !== 'idle').map(a => a.finished.catch(() => {})));
    } finally {
      // leave the emblem and marks exactly as the key draws them
      [nova, core, ...stars, ...Array.from((layer(face, 'marks') || { children: [] }).children)].forEach(n => n.getAnimations && n.getAnimations().forEach(a => a.cancel()));
      overlay.remove();
      if (page) page.remove();
    }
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
    const wait = ms => overlay.animate([{ opacity: 1 }, { opacity: 1 }], { duration: ms }).finished;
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
        const gid = 'cm-well-' + Math.random().toString(36).slice(2, 8);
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

  // Maskman click (Axel, 2026-12-11: "One long breath" + "Lotus blooms" + "Palm strike"). A martial-arts team that
  // draws on its inner aura: the key takes one long breath (the glow of the page is drawn into the lotus, held, then
  // let go), the breath opens a giant lotus behind the key one petal at a time, one petal for each member in their
  // colour, and a palm of light strikes out of the key and sends one ring in the five colours across the page.
  // No counted beats: one breath, five petals, one strike.
  const MM_TEAM = ['#e5383b', '#2b2b35', '#2f7fe0', '#f2c230', '#ff7ab8'];   // red, black, blue, yellow, pink
  const MM_EDGE = ['#ffb3a8', '#c4c4d4', '#b8d8ff', '#fff0b0', '#ffd0e6'];   // a light rim, so the black petal shows on a dark page
  const MM_FAN = [0, -36, 36, -72, 72];                                      // degrees from straight up, in the order they open
  const MM_C = [120, 112];                                                   // the lotus flame's centre on the key
  const MM = { inhale: 2600, hold: 1100, release: 800, bloom: 4300, petalGap: 300, petalOpen: 600, strike: 6500, windup: 380, punch: 420, ring: 1300 };
  const MM_LOTUS = 'M120 64 Q142 108 120 156 Q98 108 120 64 Z M120 156 Q84 140 72 96 Q104 108 120 156 Z M120 156 Q156 140 168 96 Q136 108 120 156 Z';
  function mmPetal(L) {   // pointing up, base at 0 0
    const w = L * 0.3;
    return `M0 0 C${w} ${-L * 0.22} ${w * 0.8} ${-L * 0.72} 0 ${-L} C${-w * 0.8} ${-L * 0.72} ${-w} ${-L * 0.22} 0 0 Z`;
  }
  function mmPalm(parent, fill) {   // an open palm, fingers up, centred on the palm, about 100 tall
    const g = svgEl('g', { fill }, parent);
    svgEl('rect', { x: -24, y: -14, width: 48, height: 48, rx: 17 }, g);
    svgEl('rect', { x: -16, y: 24, width: 32, height: 22, rx: 8 }, g);
    [[-23.5, -44, 42], [-10.5, -54, 52], [2.5, -50, 48], [14, -38, 36]].forEach(([x, y, h]) => svgEl('rect', { x, y, width: 11, height: h, rx: 5.5 }, g));
    svgEl('rect', { x: -28, y: -4, width: 12, height: 30, rx: 6, transform: 'rotate(-30 -22 24)' }, g);   // the thumb, leaning out from the heel of the hand
    return g;
  }

  async function lotusClick({ rotor, face, layer }) {
    const emblem = layer(face, 'emblem');
    if (!emblem) return;
    const at = (node, x, y) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = `${x}px ${y}px`; return node; };
    at(emblem, ...MM_C);
    const anims = [];
    const keep = a => { anims.push(a); return a; };
    const overlay = svgEl('svg', { viewBox: '0 0 240 545', 'aria-hidden': 'true' }, rotor);
    overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    const page = pageLayer();
    const box = rotor.getBoundingClientRect();
    const toPage = (x, y) => [box.left + box.width * x / 240, box.top + box.height * y / 545];
    const [kx, ky] = toPage(...MM_C);
    const vw = typeof innerWidth === 'number' ? innerWidth : 800, vh = typeof innerHeight === 'number' ? innerHeight : 600;
    const T = (x, y, s = 1, rot = 0, sy = s) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scale(${s}, ${sy})`;
    const pin = node => { node.style.transformBox = 'view-box'; node.style.transformOrigin = '0px 0px'; return node; };
    const reach = Math.hypot(Math.max(kx, vw - kx), Math.max(ky, vh - ky)) + 24;
    const marks = Array.from((layer(face, 'marks') || { children: [] }).children);
    // the lotus glows by a light copy of itself laid over it
    const lotusPath = (emblem.children[0] && emblem.children[0].getAttribute('d')) || MM_LOTUS;
    const glow = at(svgEl('path', { d: lotusPath, fill: '#fff2cc', opacity: 0 }, overlay), ...MM_C);
    // Everything that waits for its turn starts hidden by its own attributes and only holds its last frame.
    try {
      // 1. One long breath. Breathing in: the lotus swells and fills with light while the glow of the page is drawn
      //    into it, a wide ring closing on the key and motes of light drifting in. Then held, still. Then let go.
      const out = MM.inhale + MM.hold;
      keep(emblem.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)', offset: MM.inhale / (out + MM.release) },
        { transform: 'scale(1.16)', offset: out / (out + MM.release) }, { transform: 'scale(1)' }],
        { duration: out + MM.release, easing: 'ease-in-out' }));
      keep(glow.animate([{ opacity: 0 }, { opacity: 0.9, offset: MM.inhale / (out + MM.release) }, { opacity: 0.9, offset: out / (out + MM.release) }, { opacity: 0.35 }],
        { duration: out + MM.release, easing: 'ease-in-out', fill: 'forwards' }));
      if (page) {
        [['#FFC885', 3], ['#fff6e0', 1.2]].forEach(([c, w], n) => {
          const ring = pin(svgEl('circle', { r: reach, fill: 'none', stroke: c, 'stroke-width': w, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, page));
          keep(ring.animate([{ opacity: 0, transform: T(kx, ky, 1) }, { opacity: 0.8, transform: T(kx, ky, 0.8), offset: 0.2 }, { opacity: 0.9, transform: T(kx, ky, 0.03), offset: 0.97 }, { opacity: 0, transform: T(kx, ky, 0.01) }],
            { duration: MM.inhale, delay: n * 90, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' }));
        });
        const far = Math.min(vw, vh) * 0.5;
        for (let m = 0; m < 26; m++) {
          const a = Math.random() * Math.PI * 2, d = far * (0.55 + Math.random() * 0.6);
          const sx = kx + Math.cos(a) * d, sy = ky + Math.sin(a) * d;
          const mote = pin(svgEl('circle', { r: 1.6 + Math.random() * 2, fill: m % 3 ? '#fff3d0' : '#FFC885', opacity: 0 }, page));
          const dur = 1300 + Math.random() * 600, delay = Math.random() * (MM.inhale - dur - 100);
          keep(mote.animate([{ opacity: 0, transform: T(sx, sy) }, { opacity: 1, transform: T(sx + (kx - sx) * 0.2, sy + (ky - sy) * 0.2), offset: 0.25 }, { opacity: 0, transform: T(kx, ky, 0.4) }],
            { duration: dur, delay, easing: 'ease-in', fill: 'forwards' }));
        }
        // letting go: one soft wave out of the lotus, which carries into the bloom
        const wave = pin(svgEl('circle', { r: Math.min(vw, vh) * 0.32, fill: 'none', stroke: '#fff2cc', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, page));
        keep(wave.animate([{ opacity: 0, transform: T(kx, ky, 0.05) }, { opacity: 0.6, transform: T(kx, ky, 0.2), offset: 0.15 }, { opacity: 0, transform: T(kx, ky, 1) }],
          { duration: 1200, delay: out, easing: 'ease-out', fill: 'forwards' }));
      }

      // 2. The lotus blooms: one huge petal for each member opens behind the key, one after another, and the
      //    member's mark on the key lights in the same colour as its petal opens.
      // about twice the bow's height: big enough to frame the key, not so big it fills the page (Axel: the first cut was way too big)
      const L = Math.min(box.height * 0.62, Math.min(vw, vh) * 0.4);
      const petals = [];
      if (page) {
        // behind the key: the petals are hidden where the bow is, so the key stands in front of its lotus
        const frame = layer(face, 'frame');
        const frameD = frame && frame.getAttribute && frame.getAttribute('d');
        const back = svgEl('g', {}, page);
        if (frameD) {
          const id = 'mm-behind-' + Math.random().toString(36).slice(2, 8);
          const mask = svgEl('mask', { id, maskUnits: 'userSpaceOnUse', x: -vw, y: -vh, width: vw * 3, height: vh * 3 }, svgEl('defs', {}, page));
          svgEl('rect', { x: -vw, y: -vh, width: vw * 3, height: vh * 3, fill: '#fff' }, mask);
          svgEl('path', { d: frameD, fill: '#000', transform: `translate(${box.left.toFixed(1)} ${box.top.toFixed(1)}) scale(${(box.width / 240).toFixed(4)} ${(box.height / 545).toFixed(4)})` }, mask);
          back.setAttribute('mask', `url(#${id})`);
        }
        MM_FAN.forEach((deg, i) => {
          const g = pin(svgEl('g', { opacity: 0 }, back));
          svgEl('path', { d: mmPetal(L), fill: MM_TEAM[i], 'fill-opacity': 0.62, stroke: MM_EDGE[i], 'stroke-width': 2.2, 'stroke-linejoin': 'round' }, g);
          svgEl('path', { d: `M0 ${-L * 0.1} Q${L * 0.03} ${-L * 0.5} 0 ${-L * 0.86}`, fill: 'none', stroke: MM_EDGE[i], 'stroke-width': 1.4, opacity: 0.8 }, g);
          petals.push(g);
          const t = MM.bloom + i * MM.petalGap;
          keep(g.animate([{ opacity: 0, transform: T(kx, ky, 0.08, deg, 0.05) }, { opacity: 1, transform: T(kx, ky, 0.55, deg, 0.7), offset: 0.45 }, { opacity: 1, transform: T(kx, ky, 1, deg, 1) }],
            { duration: MM.petalOpen, delay: t, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }));
        });
      }
      MM_FAN.forEach((_, i) => {
        const mark = marks[i];
        if (!mark) return;
        at(mark, +mark.getAttribute('cx') || 120, +mark.getAttribute('cy') || 186);
        keep(mark.animate([{ fill: MM_TEAM[i], stroke: MM_EDGE[i], transform: 'scale(1.6)' }, { fill: MM_TEAM[i], stroke: MM_EDGE[i], transform: 'scale(1)' }],
          { duration: 500, delay: MM.bloom + i * MM.petalGap + 150, easing: 'ease-out', fill: 'forwards' }));
      });

      // 3. The palm strike. A palm of light gathers on the lotus and draws back, the petals lean in, then it strikes
      //    out at the viewer and one ring in the five colours goes out across the page, taking the petals with it.
      const hit = MM.strike + MM.windup;
      keep(glow.animate([{ opacity: 0.35 }, { opacity: 1, offset: 0.7 }, { opacity: 1, fill: '#ffffff' }],
        { duration: MM.windup + 120, delay: MM.strike - 120, fill: 'forwards' }));
      keep(glow.animate([{ opacity: 1, fill: '#ffffff' }, { opacity: 0, fill: '#fff2cc' }], { duration: 900, delay: hit + 60, easing: 'ease-out', fill: 'forwards' }));
      keep(emblem.animate([{ transform: 'scale(1)' }, { transform: 'scale(0.92)', offset: 0.45 }, { transform: 'scale(1.2)', offset: 0.6 }, { transform: 'scale(1)' }],
        { duration: MM.windup + 500, delay: MM.strike, easing: 'ease-out' }));
      if (page) {
        const hand = box.width * 0.9 / 100;                          // the palm over the lotus, about the key's width
        const big = Math.max(vw, vh) * 1.3 / 100;                    // and out past the edges of the window
        const palm = pin(svgEl('g', { opacity: 0 }, page));
        mmPalm(palm, '#FFC885').setAttribute('transform', 'scale(1.16)');   // a gold aura round the white palm
        mmPalm(palm, '#fff8e6');
        keep(palm.animate([{ opacity: 0, transform: T(kx, ky, hand * 0.7) }, { opacity: 1, transform: T(kx, ky, hand * 0.6), offset: MM.windup / (MM.windup + MM.punch) },
          { opacity: 0.9, transform: T(kx, ky, big * 0.45), offset: (MM.windup + MM.punch * 0.5) / (MM.windup + MM.punch) }, { opacity: 0, transform: T(kx, ky, big) }],
          { duration: MM.windup + MM.punch, delay: MM.strike, easing: 'cubic-bezier(.5,0,.4,1)', fill: 'forwards' }));
        petals.forEach((g, i) => {
          const deg = MM_FAN[i];
          keep(g.animate([{ opacity: 1, transform: T(kx, ky, 1, deg, 1) }, { opacity: 1, transform: T(kx, ky, 0.92, deg * 0.9, 0.94), offset: 0.35 }, { opacity: 0, transform: T(kx, ky, 1.7, deg * 1.15, 1.5) }],
            { duration: MM.windup + 800, delay: MM.strike, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' }));
        });
        // the ring: five arcs, one in each colour, round a thin white line. Going round from the top: red, then the
        // right side of the fan (blue, pink), the left side coming back up (yellow, black).
        const ringG = pin(svgEl('g', { opacity: 0 }, page));
        const around = [0, 4, 1, 3, 2];                              // where each member's arc sits, in fifths of the ring
        MM_TEAM.forEach((c, i) => {
          const mid = -90 + around[i] * 72, a0 = (mid - 36) * Math.PI / 180, a1 = (mid + 36) * Math.PI / 180;
          svgEl('path', { d: `M${(Math.cos(a0) * 100).toFixed(2)} ${(Math.sin(a0) * 100).toFixed(2)} A100 100 0 0 1 ${(Math.cos(a1) * 100).toFixed(2)} ${(Math.sin(a1) * 100).toFixed(2)}`,
            fill: 'none', stroke: c, 'stroke-width': 8, 'vector-effect': 'non-scaling-stroke' }, ringG);
        });
        svgEl('circle', { r: 100, fill: 'none', stroke: '#ffffff', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke' }, ringG);
        const rs = reach / 100;
        keep(ringG.animate([{ opacity: 0, transform: T(kx, ky, rs * 0.02) }, { opacity: 1, transform: T(kx, ky, rs * 0.08), offset: 0.06 }, { opacity: 1, transform: T(kx, ky, rs * 0.7), offset: 0.7 }, { opacity: 0, transform: T(kx, ky, rs) }],
          { duration: MM.ring, delay: hit, easing: 'cubic-bezier(.15,.6,.3,1)', fill: 'forwards' }));
        const flash = at(svgEl('circle', { cx: MM_C[0], cy: MM_C[1], r: 60, fill: '#fffaf0', opacity: 0 }, overlay), ...MM_C);
        keep(flash.animate([{ opacity: 0.95, transform: 'scale(.15)' }, { opacity: 0, transform: 'scale(1.5)' }], { duration: 520, delay: hit, easing: 'ease-out', fill: 'forwards' }));
      }
      await Promise.all(anims.filter(a => a.playState !== 'idle').map(a => a.finished.catch(() => {})));
    } finally {
      [emblem, ...marks].forEach(n => n.getAnimations && n.getAnimations().forEach(a => a.cancel()));
      overlay.remove();
      if (page) page.remove();
    }
  }

  // Liveman click (Axel, 2026-12-11: "Habitats cross the page" + "Beasts wake up"). Three graduates of a science
  // academy, each with their own beast, so the whole team comes to the badge: the page splits into sky, grassland and
  // sea, each beast crosses its own band (the falcon swoops, the lion bounds, the dolphin leaps) and lands in its
  // medallion, which takes its colour, and there the beast wakes: the falcon beats its wings, the lion roars, the
  // dolphin leaps out of its medallion and splashes back. Starts, lengths and arrivals all differ, and they overlap,
  // so three beasts never become a counted one, two, three. Then the habitats draw back and the badge glows.
  const LV_EM = { falcon: [9, 10], lion: [11, 12, 13, 14, 15, 16], dolphin: [17, 18] };   // emblem children: medallion first
  const LV_C = { falcon: [120, 67], lion: [93.15, 113.5], dolphin: [146.85, 113.5] };    // medallion centres on the key
  const LV_COL = { falcon: '#ff3b2f', lion: '#ffd23a', dolphin: '#2f86ff' };
  const LV_MARK = { lion: 0, falcon: 1, dolphin: 2 };                                      // marks left to right, by where each medallion sits
  // when each beast sets off and how long its crossing takes (ms); the falcon is quickest, the lion bounds the longest way
  const LV = { band: 950, falcon: [520, 1950], dolphin: [820, 2550], lion: [1120, 2700], wake: 900, finale: 4950, out: 1100 };
  // the beasts on the page, drawn facing right, about 60 wide
  const LV_FALCON = 'M0 -17 Q7 -17 7 -10 L9 -5 L29 -14 L26 -5 L31 -3 L22 3 L26 7 L10 7 L7 20 L0 15 L-7 20 L-10 7 L-26 7 L-22 3 L-31 -3 L-26 -5 L-29 -14 L-9 -5 L-7 -10 Q-7 -17 0 -17 Z';
  const LV_LION = 'M30 -6 Q32 -16 22 -18 Q14 -22 8 -14 L-18 -12 Q-28 -12 -30 -4 L-34 -10 L-33 -2 Q-30 4 -26 4 L-28 16 L-22 16 L-20 6 L-2 6 L0 16 L6 16 L6 6 Q14 8 18 4 L20 16 L26 16 L24 2 Q32 2 30 -6 Z';
  // a scalloped mane drawn behind the lion's head, so it reads as a lion and not a big cat
  const LV_MANE = (() => {
    let d = '';
    for (let i = 0; i <= 72; i++) {
      const a = i / 72 * Math.PI * 2, r = 17.5 + 2.6 * Math.cos(a * 10);
      d += `${i ? 'L' : 'M'}${(18 + Math.cos(a) * r).toFixed(2)} ${(-8 + Math.sin(a) * r).toFixed(2)} `;
    }
    return d + 'Z';
  })();
  const LV_DOLPHIN = 'M-30 20 L-22 12 Q-22 -12 4 -20 Q18 -24 26 -16 L36 -16 L28 -10 Q30 0 24 6 Q12 -8 -4 -4 L6 6 L-10 2 Q-16 8 -16 18 L-20 14 Z';

  async function beastClick({ rotor, face, layer }) {
    const emblem = layer(face, 'emblem');
    const kids = emblem ? Array.from(emblem.children) : [];
    if (kids.length < 19) return;
    const at = (node, x, y) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = `${x}px ${y}px`; return node; };
    const anims = [];
    const keep = a => { anims.push(a); return a; };
    const overlay = svgEl('svg', { viewBox: '0 0 240 545', 'aria-hidden': 'true' }, rotor);
    overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
    const page = pageLayer();
    const box = rotor.getBoundingClientRect();
    const toPage = (x, y) => [box.left + box.width * x / 240, box.top + box.height * y / 545];
    const vw = typeof innerWidth === 'number' ? innerWidth : 800, vh = typeof innerHeight === 'number' ? innerHeight : 600;
    const T = (x, y, sx = 1, rot = 0, sy = Math.abs(sx)) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${sx.toFixed(3)}, ${sy.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;
    const pin = node => { node.style.transformBox = 'view-box'; node.style.transformOrigin = '0px 0px'; return node; };
    const marks = Array.from((layer(face, 'marks') || { children: [] }).children);
    const parts = name => LV_EM[name].map(i => kids[i]);
    const [bx] = toPage(120, 98);
    const far = bx < vw / 2 ? 1 : -1;                    // the beasts set off from the side of the window farthest from the key
    const startX = far > 0 ? vw + 70 : -70;
    const unit = box.width / 240;                         // one key unit in page pixels
    const S = Math.max(0.7, Math.min(vw, vh) * 0.0016);   // the size of a beast out on the page (60 wide at 1)
    // one landscape down the page: sky above the horizon, grassland down to the beach, then the sea
    const horizon = vh * 0.34, shore = vh * 0.655, surface = vh * 0.685;
    const bands = { falcon: [0, horizon], lion: [horizon, shore], dolphin: [shore, vh] };
    const lionGround = shore - (shore - horizon) * 0.22, swim = surface + (vh - surface) * 0.28;
    const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    try {
      // the medallions wait in bare silver until their beast comes home
      const arrive = { falcon: LV.falcon[0] + LV.falcon[1], dolphin: LV.dolphin[0] + LV.dolphin[1], lion: LV.lion[0] + LV.lion[1] };
      for (const name in LV_EM) {
        const [medal] = parts(name);
        at(medal, ...LV_C[name]);
        const t = arrive[name], total = t + 500;
        keep(medal.animate([{ fill: '#b4bcbf', transform: 'scale(1)' }, { fill: '#b4bcbf', transform: 'scale(1)', offset: t / total },
          { fill: '#ffffff', transform: 'scale(1.22)', offset: (t + 140) / total }, { fill: LV_COL[name], transform: 'scale(1)' }],
          { duration: total, easing: 'ease-out', fill: 'forwards' }));
        parts(name).slice(1).forEach(p => { at(p, ...LV_C[name]); keep(p.animate([{ opacity: 0.55 }, { opacity: 0.55, offset: t / total }, { opacity: 1 }], { duration: total, fill: 'forwards' })); });
      }

      // 1. The habitats cross the page and join into one landscape: the sky slides in from one side, the grassland
      // from the other, then the sea with its beach. Each is drawn as real scenery (Axel, 2026-12-11: "One landscape" +
      // "Real scenery" + "Habitats react"), and each answers its beast as it passes: clouds swirl behind the falcon, the
      // grass bends and parts round the lion, and the sea sprays up wherever the dolphin breaks the surface.
      const life = LV.finale + 200 + LV.out;               // how long the landscape is out
      const tracks = {
        falcon: (t, mx, my) => {
          const e = ease(t), [y0, y1] = bands.falcon;
          const x = startX + (mx - startX) * e, cruise = y0 + (y1 - y0) * 0.45;
          const y = t < 0.7 ? cruise + Math.sin(t / 0.7 * Math.PI) * (y1 - y0) * 0.35 : cruise + (my - cruise) * (t - 0.7) / 0.3;
          return [x, y];
        },
        lion: (t, mx, my) => {
          const [y0, y1] = bands.lion, run = 0.78;
          if (t < run) {
            const u = t / run, x = startX + (mx - startX) * 0.8 * u;
            return [x, lionGround - Math.abs(Math.sin(u * Math.PI * 5)) * (y1 - y0) * 0.16];
          }
          const u = (t - run) / (1 - run), x0 = startX + (mx - startX) * 0.8;
          return [x0 + (mx - x0) * u, lionGround + (my - lionGround) * u - Math.sin(u * Math.PI) * (y1 - y0) * 0.4];
        },
        dolphin: (t, mx, my) => {
          const [y0, y1] = bands.dolphin, last = 0.62;
          if (t < last) {
            const u = t / last, x = startX + (mx - startX) * 0.6 * u;
            return [x, swim - Math.abs(Math.sin(u * Math.PI * 2)) * (y1 - y0) * 0.45];
          }
          const u = (t - last) / (1 - last), x0 = startX + (mx - startX) * 0.6;
          return [x0 + (mx - x0) * u, swim + (my - swim) * u - Math.sin(u * Math.PI) * Math.min(vh * 0.18, 140)];
        },
      };
      // where a beast is at a moment of the click (ms), or null while it is not out
      const where = (name, ms) => {
        const [t0, dur] = LV[name], t = (ms - t0) / dur;
        return t < 0 || t > 1 ? null : tracks[name](t, ...toPage(...LV_C[name]));
      };
      // every moment (ms, 15 ms apart) with the beast's place, for finding when it passes something
      const path = name => {
        const [t0, dur] = LV[name], out = [];
        for (let ms = t0; ms <= t0 + dur; ms += 15) out.push([ms, ...where(name, ms)]);
        return out;
      };
      const passes = (pts, x) => {                         // first moment the beast is level with x across the page
        for (let i = 1; i < pts.length; i++) if ((pts[i - 1][1] - x) * (pts[i][1] - x) <= 0) return pts[i];
        return null;
      };

      if (page) {
        const uid = Math.random().toString(36).slice(2, 8);
        const defs = svgEl('defs', {}, page);
        const linear = (name, stops, x2 = 0, y2 = 1) => {
          const g = svgEl('linearGradient', { id: `lv-${name}-${uid}`, x1: 0, y1: 0, x2, y2 }, defs);
          stops.forEach(([o, c, a = 1]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g));
          return `url(#lv-${name}-${uid})`;
        };
        const radial = (name, stops) => {
          const g = svgEl('radialGradient', { id: `lv-${name}-${uid}` }, defs);
          stops.forEach(([o, c, a = 1]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g));
          return `url(#lv-${name}-${uid})`;
        };
        const hab = svgEl('g', {}, page);
        // the landscape passes behind the badge, so the medallions keep their own colours as the beasts wake them
        const frame = layer(face, 'frame');
        const frameD = frame && frame.getAttribute && frame.getAttribute('d');
        if (frameD) {
          const id = 'lv-behind-' + uid;
          const mask = svgEl('mask', { id, maskUnits: 'userSpaceOnUse', x: -vw, y: -vh, width: vw * 3, height: vh * 3 }, defs);
          svgEl('rect', { x: -vw, y: -vh, width: vw * 3, height: vh * 3, fill: '#fff' }, mask);
          svgEl('path', { d: frameD, fill: '#000', transform: `translate(${box.left.toFixed(1)} ${box.top.toFixed(1)}) scale(${unit.toFixed(4)} ${(box.height / 545).toFixed(4)})` }, mask);
          hab.setAttribute('mask', `url(#${id})`);
        }
        const piece = (from, delay) => {
          const g = pin(svgEl('g', { opacity: 0 }, hab));
          keep(g.animate([{ opacity: 0, transform: `translate(${(from * vw).toFixed(0)}px, 0px)` }, { opacity: 1, transform: 'translate(0px, 0px)' }],
            { duration: LV.band, delay, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }));
          keep(g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: LV.out, delay: LV.finale + 200, easing: 'ease-in', fill: 'forwards' }));
          return g;
        };
        // a soft rolling line across the page, for hills and the beach
        const rolling = (y, amp, waves, phase, bottom) => {
          const x0 = Math.round(-vw * 0.15), x1 = Math.round(vw * 1.15);
          let d = `M${x0} ${bottom} L${x0} ${y.toFixed(1)}`;
          for (let x = x0; x <= x1; x += 12) d += ` L${x} ${(y - amp * (0.5 + 0.5 * Math.sin(x / vw * Math.PI * waves + phase))).toFixed(1)}`;
          return d + ` L${x1} ${bottom} Z`;
        };
        const depth = parent => svgEl('g', {}, parent);
        // blur and drop shadows are welcome here (Axel, 2026-12-11)
        const shadow = (name, dy, sd, col, a) => {
          const f = svgEl('filter', { id: `lv-${name}-${uid}`, x: '-40%', y: '-40%', width: '180%', height: '180%' }, defs);
          svgEl('feDropShadow', { dx: 0, dy, stdDeviation: sd, 'flood-color': col, 'flood-opacity': a }, f);
          return `url(#lv-${name}-${uid})`;
        };
        const soft = (name, sd) => {
          const f = svgEl('filter', { id: `lv-${name}-${uid}`, x: '-20%', y: '-20%', width: '140%', height: '140%' }, defs);
          svgEl('feGaussianBlur', { stdDeviation: sd }, f);
          return `url(#lv-${name}-${uid})`;
        };
        const R = Math.min(vw, vh);

        // the sky: deep blue overhead to pale at the horizon, a sun with a warm halo, far mountains and drifting clouds
        const sky = piece(-far, 0);
        svgEl('rect', { x: -20, y: -20, width: vw + 40, height: horizon + 60, fill: linear('sky', [[0, '#2a74cc'], [0.55, '#7fc2f2'], [1, '#e4f5ff']]) }, sky);
        const sunX = vw * (far > 0 ? 0.8 : 0.2), sunY = horizon * 0.34, sunR = R * 0.055;
        const halo = pin(svgEl('circle', { cx: sunX, cy: sunY, r: sunR * 4, fill: radial('halo', [[0, '#fff6c8', 0.9], [0.35, '#ffe8a0', 0.4], [1, '#ffe8a0', 0]]) }, sky));
        halo.style.transformOrigin = `${sunX}px ${sunY}px`;
        keep(halo.animate([{ transform: 'scale(.92)' }, { transform: 'scale(1.06)' }, { transform: 'scale(.96)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }],
          { duration: life, easing: 'ease-in-out', fill: 'forwards' }));
        svgEl('circle', { cx: sunX, cy: sunY, r: sunR * 1.25, fill: '#fff1b0', opacity: 0.8, filter: soft('sunglow', Math.max(3, sunR * 0.25)) }, sky);
        svgEl('circle', { cx: sunX, cy: sunY, r: sunR, fill: radial('sun', [[0, '#fffbe6'], [0.7, '#ffe27a'], [1, '#ffc93d']]) }, sky);
        svgEl('path', { d: rolling(horizon - R * 0.02, R * 0.09, 5.3, 1.1, horizon + 40), fill: linear('far', [[0, '#a9c3dc'], [1, '#c9dceb']]), filter: soft('haze', 1.6) }, depth(sky, 0.01));
        svgEl('path', { d: rolling(horizon + R * 0.005, R * 0.06, 8.1, 2.6, horizon + 40), fill: linear('mid', [[0, '#8fb2cf'], [1, '#b6cfe2']]), filter: soft('haze2', 0.8) }, depth(sky, 0.02));
        const clouds = [], fluff = soft('cloud', Math.max(1.5, R * 0.004));
        const cloudSpots = [[0.08, 0.2, 1.1], [0.3, 0.5, 0.8], [0.52, 0.16, 1.3], [0.7, 0.62, 0.9], [0.9, 0.3, 1.15], [0.42, 0.82, 0.7]];
        cloudSpots.forEach(([fx, fy, sz], k) => {
          const cx = fx * vw, cy = fy * horizon, w = R * 0.16 * sz;
          const drift = pin(svgEl('g', {}, sky));
          const puff = svgEl('g', { filter: fluff }, drift);
          puff.style.transformBox = 'view-box'; puff.style.transformOrigin = `${cx.toFixed(1)}px ${cy.toFixed(1)}px`;
          svgEl('ellipse', { cx, cy: cy + w * 0.12, rx: w * 0.55, ry: w * 0.14, fill: '#cfe0ee' }, puff);
          [[-0.3, 0.02, 0.2], [-0.08, -0.08, 0.27], [0.18, -0.03, 0.22], [0.36, 0.06, 0.15], [-0.45, 0.08, 0.13]].forEach(([ox, oy, r]) =>
            svgEl('circle', { cx: cx + ox * w, cy: cy + oy * w, r: r * w, fill: '#ffffff' }, puff));
          svgEl('ellipse', { cx: cx - w * 0.05, cy: cy + w * 0.1, rx: w * 0.5, ry: w * 0.08, fill: '#ffffff' }, puff);
          keep(drift.animate([{ transform: 'translate(0px, 0px)' }, { transform: `translate(${(-far * vw * (0.04 + 0.02 * (k % 3))).toFixed(0)}px, 0px)` }],
            { duration: life, easing: 'linear', fill: 'forwards' }));
          clouds.push({ cx, cy, w, puff });
        });

        // the grassland: pale far hills with an acacia, greener near hills dotted with flowers, and tall grass along the
        // lion's run, each clump swaying on its own
        const land = piece(far, 260);
        const back = depth(land, 0.035);
        back.setAttribute('filter', shadow('tree', 2, 2, '#2f4a1a', 0.35));
        svgEl('path', { d: rolling(horizon + R * 0.01, R * 0.05, 3.2, 0.4, shore + 30), fill: linear('hill1', [[0, '#b9d36e'], [1, '#93bf52']]) }, back);
        const treeX = vw * (far > 0 ? 0.34 : 0.66), treeY = horizon + R * 0.035;
        svgEl('path', { d: `M${treeX - 2} ${treeY} L${treeX - 1} ${treeY - R * 0.05} L${treeX - R * 0.025} ${treeY - R * 0.075} M${treeX} ${treeY - R * 0.05} L${treeX + R * 0.03} ${treeY - R * 0.078}`,
          stroke: '#5b4a2e', 'stroke-width': Math.max(2, R * 0.006), fill: 'none', 'stroke-linecap': 'round' }, back);
        svgEl('ellipse', { cx: treeX, cy: treeY - R * 0.085, rx: R * 0.065, ry: R * 0.018, fill: '#5f8f33' }, back);
        svgEl('ellipse', { cx: treeX + R * 0.01, cy: treeY - R * 0.093, rx: R * 0.045, ry: R * 0.012, fill: '#77a640' }, back);
        const midTop = (horizon + shore) / 2 - (shore - horizon) * 0.12;
        const middle = depth(land, 0.06);
        svgEl('path', { d: rolling(midTop, R * 0.05, 2.4, 2.2, shore + 30), fill: linear('hill2', [[0, '#8cc152'], [1, '#62a03a']]), filter: shadow('hill2', -3, 5, '#2e5a1c', 0.35) }, middle);
        const frontTop = lionGround - (shore - horizon) * 0.2;
        svgEl('path', { d: rolling(frontTop, R * 0.035, 1.7, 4.1, shore + 30), fill: linear('hill3', [[0, '#6fb041'], [1, '#478a2b']]), filter: shadow('hill3', -3, 5, '#24481a', 0.4) }, depth(land, 0.09));
        const flowerCols = ['#ffffff', '#ffd94a', '#ff9cc0', '#ffb347'];
        for (let k = 0; k < Math.round(vw / 22); k++) {
          const x = (k * 0.618034 % 1) * vw, y = midTop + R * 0.04 + ((k * 0.381966) % 1) * (shore - midTop - R * 0.06), r = Math.max(1.6, R * 0.0035);
          const on = y < frontTop ? middle : land;
          svgEl('circle', { cx: x, cy: y, r: r * 1.4, fill: flowerCols[k % 4] }, on);
          svgEl('circle', { cx: x, cy: y, r: r * 0.55, fill: k % 4 === 1 ? '#e08a1e' : '#ffe680' }, on);
        }
        const lionPath = path('lion'), blade = Math.max(14, R * 0.034);
        const feet = lionGround + 16 * S;
        const step = Math.max(16, vw / 48), grassShade = shadow('grass', 2, 1.5, '#1d3a12', 0.45);
        const dust = svgEl('g', { filter: soft('dust', 1.4) }, page);
        for (let x = step / 2, k = 0; x < vw; x += step, k++) {
          const base = feet + 4 + (k % 3) * 2;
          const sway = pin(svgEl('g', {}, land));
          const bend = svgEl('g', {}, sway);
          sway.style.transformOrigin = bend.style.transformOrigin = `${x.toFixed(1)}px ${base.toFixed(1)}px`;
          bend.style.transformBox = 'view-box';
          let d = '';
          [-0.5, -0.2, 0.05, 0.3, 0.55].forEach((lean, j) => {
            const h = blade * (0.7 + ((k * 7 + j * 3) % 5) * 0.12), tip = x + lean * blade * 0.7;
            d += `M${(x + lean * 6 - 2.2).toFixed(1)} ${base} Q${(x + lean * 4).toFixed(1)} ${(base - h * 0.6).toFixed(1)} ${tip.toFixed(1)} ${(base - h).toFixed(1)} Q${(x + lean * 4 + 1.5).toFixed(1)} ${(base - h * 0.5).toFixed(1)} ${(x + lean * 6 + 2.2).toFixed(1)} ${base} Z `;
          });
          svgEl('path', { d, fill: k % 2 ? '#3d7f24' : '#55993a', filter: grassShade }, bend);
          // a breeze runs through the grass the whole time the land is out
          keep(sway.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(5deg)', offset: 0.25 }, { transform: 'rotate(-3deg)', offset: 0.5 }, { transform: 'rotate(4deg)', offset: 0.75 }, { transform: 'rotate(0deg)' }],
            { duration: 1600 + (k % 5) * 130, delay: (k % 7) * 90, iterations: Math.max(1, Math.floor((life - (k % 7) * 90) / (1600 + (k % 5) * 130))), easing: 'ease-in-out' }));
          // the lion runs through: the clump is thrown flat ahead of it, then springs back past upright and settles
          const hit = passes(lionPath, x);
          if (hit) {
            const low = Math.max(0, 1 - Math.max(0, lionGround - hit[2]) / ((shore - horizon) * 0.22));
            if (low > 0.15) {
              const dir = Math.sign(hit[1] - startX) || 1, a = 55 * low;
              keep(bend.animate([{ transform: 'rotate(0deg) scale(1, 1)' }, { transform: `rotate(${(dir * a).toFixed(1)}deg) scale(1, .75)`, offset: 0.18 },
                { transform: `rotate(${(-dir * a * 0.35).toFixed(1)}deg) scale(1, 1.05)`, offset: 0.5 }, { transform: `rotate(${(dir * a * 0.12).toFixed(1)}deg) scale(1, 1)`, offset: 0.75 },
                { transform: 'rotate(0deg) scale(1, 1)' }], { duration: 1100, delay: hit[0] - 60, easing: 'ease-out' }));
            }
          }
        }
        // where the lion's paws come down, a puff of grass seed and dust
        const [lt0, ldur] = LV.lion;
        for (let k = 1; k <= 5; k++) {
          const ms = lt0 + ldur * 0.78 * k / 5, p = where('lion', ms);
          if (!p) continue;
          [-1, -0.4, 0.4, 1].forEach((side, j) => {
            const seed = pin(svgEl('circle', { r: Math.max(2, R * 0.005) * (j % 2 ? 1 : 1.5), fill: j % 2 ? '#e9dc9a' : '#c9b27a', opacity: 0 }, dust));
            const x = p[0] + side * 10, y = feet;
            keep(seed.animate([{ opacity: 0, transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(.5)` },
              { opacity: 0.9, transform: `translate(${(x + side * 14).toFixed(1)}px, ${(y - 16 - j * 3).toFixed(1)}px) scale(1)`, offset: 0.3 },
              { opacity: 0, transform: `translate(${(x + side * 26).toFixed(1)}px, ${(y - 8).toFixed(1)}px) scale(1.6)` }], { duration: 650, delay: ms, easing: 'ease-out', fill: 'forwards' }));
          });
        }

        // the sea, with its beach: warm sand, a line of foam that laps the shore, water darkening with depth, rolling
        // crests and the sun glinting on the surface
        const sea = piece(-far, 480);
        svgEl('path', { d: rolling(shore, R * 0.015, 2.9, 0.7, surface + 20), fill: linear('sand', [[0, '#f4e1ae'], [1, '#dcc07e']]) }, sea);
        svgEl('rect', { x: -20, y: surface, width: vw + 40, height: vh - surface + 20, fill: linear('sea', [[0, '#5cc0f2'], [0.35, '#2a86cf'], [1, '#0c3a72']]) }, sea);
        svgEl('path', { d: rolling(shore, R * 0.015, 2.9, 0.7, shore + 8), fill: '#c9a764', opacity: 0.5, filter: soft('sandedge', 2) }, sea);
        const foam = pin(svgEl('path', { d: rolling(surface + 2, 5, 9, 0, surface + 8), fill: '#f2fbff', opacity: 0.85, filter: soft('foam', 1.2) }, sea));
        keep(foam.animate([{ transform: 'translate(0px, 0px)' }, { transform: 'translate(0px, -5px)' }, { transform: 'translate(0px, 1px)' }, { transform: 'translate(0px, -4px)' }, { transform: 'translate(0px, 0px)' }],
          { duration: life, easing: 'ease-in-out', fill: 'forwards' }));
        for (let r = 0; r < 4; r++) {
          const y = surface + (vh - surface) * (0.16 + r * 0.2), len = 34 + r * 10, amp = 6 + r * 2;
          const pad = Math.ceil(vw * 0.25 / (len * 2)) * len * 2 + len * 2;
          let d = `M${-pad} ${y}`;
          for (let x = -pad; x <= vw + pad; x += len * 2) d += ` Q${x + len * 0.55} ${y - amp} ${x + len} ${y} Q${x + len * 1.5} ${y + amp * 0.45} ${x + len * 2} ${y}`;
          const crest = pin(svgEl('path', { d, fill: 'none', stroke: '#e6f6ff', 'stroke-width': 2 + r * 0.5, 'stroke-linecap': 'round', opacity: 0.7 - r * 0.12 }, sea));
          keep(crest.animate([{ transform: 'translate(0px, 0px)' }, { transform: `translate(${(far * len * 2 * (1.5 + r * 0.4)).toFixed(0)}px, 0px)` }],
            { duration: life, easing: 'linear', fill: 'forwards' }));
        }
        const glints = svgEl('g', { filter: shadow('glint', 0, 3, '#ffffff', 1) }, sea);
        for (let k = 0; k < 14; k++) {
          const x = (k * 0.618034 % 1) * vw, y = surface + 10 + ((k * 0.414) % 1) * (vh - surface) * 0.4;
          const glint = svgEl('rect', { x: x - 7, y: y - 1.2, width: 14, height: 2.4, rx: 1.2, fill: '#ffffff', opacity: 0 }, glints);
          keep(glint.animate([{ opacity: 0 }, { opacity: 0.95, offset: 0.2 }, { opacity: 0, offset: 0.4 }, { opacity: 0 }],
            { duration: 1200, delay: 600 + (k * 370) % 1400, iterations: Math.max(1, Math.floor((life - 600 - (k * 370) % 1400) / 1200)), easing: 'ease-in-out' }));
        }

        // the falcon's wake: clouds it passes near are swept along and stretched, then settle; air curls behind it
        const falconPath = path('falcon');
        clouds.forEach(({ cx, cy, w, puff }) => {
          const hit = passes(falconPath, cx);
          if (!hit || Math.abs(hit[2] - cy) > w * 1.4) return;
          const dir = Math.sign(hit[1] - startX) || 1, push = dir * w * 0.35;
          keep(puff.animate([{ transform: 'translate(0px, 0px) scale(1, 1)' }, { transform: `translate(${(push).toFixed(1)}px, ${(hit[2] < cy ? 6 : -6)}px) scale(1.35, .78)`, offset: 0.25 },
            { transform: `translate(${(push * 0.4).toFixed(1)}px, 0px) scale(.92, 1.08)`, offset: 0.6 }, { transform: 'translate(0px, 0px) scale(1, 1)' }],
            { duration: 1300, delay: hit[0] - 80, easing: 'ease-out' }));
        });
        const air = svgEl('g', { filter: shadow('air', 0, 2.5, '#ffffff', 0.9) }, hab);
        for (let k = 0; k < 9; k++) {
          const ms = LV.falcon[0] + LV.falcon[1] * (0.08 + k * 0.08), p = where('falcon', ms);
          if (!p) continue;
          const dir = Math.sign(toPage(...LV_C.falcon)[0] - startX) || 1, s = R * 0.0012 * (0.8 + (k % 3) * 0.2);
          const curl = pin(svgEl('path', { d: 'M0 0 C-14 -2 -22 -14 -14 -22 C-6 -30 8 -22 2 -14 C-2 -9 -8 -12 -6 -16', fill: 'none', stroke: '#ffffff',
            'stroke-width': 2.4, 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke', pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1, opacity: 0.9 }, air));
          const y = p[1] + (k % 2 ? 10 : -6) * s;
          keep(curl.animate([{ strokeDashoffset: 1, opacity: 0.9, transform: T(p[0], y, -dir * s * 10, 0, s * 10) },
            { strokeDashoffset: 0, opacity: 0.8, transform: T(p[0] - dir * 10, y, -dir * s * 11, 0, s * 11), offset: 0.45 },
            { strokeDashoffset: 0, opacity: 0, transform: T(p[0] - dir * 24, y - 6, -dir * s * 13, 0, s * 13) }], { duration: 900, delay: ms + 60, easing: 'ease-out', fill: 'forwards' }));
        }

        // the dolphin breaks the surface: each time it leaves or enters the water a crown of spray goes up and a ring of
        // foam spreads on the sea
        const dolphinPath = path('dolphin'), spray = svgEl('g', { filter: shadow('spray', 0, 2.5, '#ffffff', 0.85) }, page);
        for (let i = 1; i < dolphinPath.length; i++) {
          const [ms, x, y] = dolphinPath[i], py = dolphinPath[i - 1][2];
          if ((py - surface) * (y - surface) > 0) continue;
          const up = y < py, big = up ? 1 : 1.25;
          const ring = pin(svgEl('ellipse', { rx: 20, ry: 5, fill: 'none', stroke: '#f2fbff', 'stroke-width': 2.5, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, spray));
          keep(ring.animate([{ opacity: 0.95, transform: T(x, surface, 0.4) }, { opacity: 0, transform: T(x, surface, 2.6 * big) }], { duration: 900, delay: ms, easing: 'ease-out', fill: 'forwards' }));
          for (let k = 0; k < 10; k++) {
            const spread = (k / 9 - 0.5) * 1.6, h = R * (0.06 + (k % 3) * 0.02) * big, dx = spread * R * 0.07;
            const drop = pin(svgEl('circle', { r: Math.max(2, R * 0.0045) * (1 + (k % 2) * 0.5), fill: k % 3 ? '#e8f6ff' : '#9fd6ff', opacity: 0 }, spray));
            const fr = [];
            for (let j = 0; j <= 6; j++) {
              const u = j / 6;
              fr.push({ opacity: u < 0.85 ? 1 : (1 - u) / 0.15, transform: `translate(${(x + dx * u).toFixed(1)}px, ${(surface - h * 4 * u * (1 - u) + h * 0.4 * u).toFixed(1)}px)`, offset: u });
            }
            keep(drop.animate(fr, { duration: 700 + (k % 3) * 90, delay: ms, easing: 'linear', fill: 'forwards' }));
          }
        }
      }

      // 2. Each beast crosses its own habitat to its medallion, shrinking into it as it lands, with a soft shadow under it.
      let beastShade = null;
      if (page) {
        const id = 'lv-beast-' + Math.random().toString(36).slice(2, 8);
        const f = svgEl('filter', { id, x: '-50%', y: '-50%', width: '200%', height: '200%' }, svgEl('defs', {}, page));
        svgEl('feDropShadow', { dx: 0, dy: 5, stdDeviation: 3.5, 'flood-color': '#0a1a2a', 'flood-opacity': 0.45 }, f);
        beastShade = `url(#${id})`;
      }
      const crossing = (name, shape, fill, edge) => {
        const [t0, dur] = LV[name];
        const [mx, my] = toPage(...LV_C[name]);
        const endS = 36 * unit / 60;                        // the size of the beast drawn in its medallion
        const g = pin(svgEl('g', { opacity: 0 }, page));
        if (beastShade) g.setAttribute('filter', beastShade);
        if (name === 'lion') svgEl('path', { d: LV_MANE, fill: '#d9820f', stroke: edge, 'stroke-width': 2.4, 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke' }, g);
        svgEl('path', { d: shape, fill, stroke: edge, 'stroke-width': 2.4, 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke' }, g);
        const n = 30, frames = [], track = tracks[name];
        let px = startX, py = track(0, mx, my)[1];
        for (let i = 0; i <= n; i++) {
          const t = i / n, [x, y] = track(t, mx, my);
          const dir = Math.sign(mx - startX) || 1;
          const ang = i ? Math.atan2(y - py, Math.max(0.5, Math.abs(x - px))) * 180 / Math.PI : 0;
          const s = t < 0.82 ? S : S + (endS - S) * (t - 0.82) / 0.18;
          frames.push({ transform: T(x, y, dir * s, name === 'lion' ? ang * 0.3 : ang, s), opacity: t < 0.03 ? t / 0.03 : t > 0.95 ? (1 - t) / 0.05 : 1, offset: t });
          px = x; py = y;
        }
        keep(g.animate(frames, { duration: dur, delay: t0, easing: 'linear', fill: 'forwards' }));
      };
      if (page) {
        crossing('falcon', LV_FALCON, LV_COL.falcon, '#ffd2cc');   // swoops through the sky, dips low and rises into its medallion
        crossing('lion', LV_LION, LV_COL.lion, '#7a5a10');         // bounds through the grass, then one long leap up to the badge
        crossing('dolphin', LV_DOLPHIN, LV_COL.dolphin, '#d6ebff'); // leaps out of the sea in long arcs, the last up into its medallion
      }

      // 3. The beasts wake in their medallions, each as it lands, and its mark on the key lights in its colour.
      const wakeAt = name => arrive[name] + 120;
      // the falcon beats its wings, twice, rising a little
      keep(kids[LV_EM.falcon[1]].animate([{ transform: 'translate(0px, 0px) scale(1, 1)' }, { transform: 'translate(0px, -3px) scale(1.35, .8)', offset: 0.18 },
        { transform: 'translate(0px, -5px) scale(.8, 1.12)', offset: 0.38 }, { transform: 'translate(0px, -6px) scale(1.38, .82)', offset: 0.58 },
        { transform: 'translate(0px, -3px) scale(.9, 1.08)', offset: 0.78 }, { transform: 'translate(0px, 0px) scale(1, 1)' }],
        { duration: LV.wake, delay: wakeAt('falcon'), easing: 'ease-in-out' }));
      // the lion roars: its head jolts forward and back, with a shake
      parts('lion').slice(1).forEach(p => keep(p.animate([{ transform: 'scale(1) rotate(0deg)' }, { transform: 'scale(.9) rotate(0deg)', offset: 0.15 },
        { transform: 'scale(1.32) rotate(-6deg)', offset: 0.35 }, { transform: 'scale(1.28) rotate(6deg)', offset: 0.5 }, { transform: 'scale(1.3) rotate(-4deg)', offset: 0.65 },
        { transform: 'scale(1) rotate(0deg)' }], { duration: LV.wake, delay: wakeAt('lion'), easing: 'ease-out' })));
      // the dolphin leaps up out of its medallion, turns over the top and dives back in
      keep(kids[LV_EM.dolphin[1]].animate([{ transform: 'translate(0px, 0px) rotate(0deg)' }, { transform: 'translate(-4px, -16px) rotate(-30deg)', offset: 0.3 },
        { transform: 'translate(2px, -30px) rotate(0deg)', offset: 0.5 }, { transform: 'translate(8px, -16px) rotate(35deg)', offset: 0.72 },
        { transform: 'translate(0px, 0px) rotate(0deg)' }], { duration: LV.wake + 200, delay: wakeAt('dolphin'), easing: 'ease-in-out' }));
      for (const name in LV_EM) {
        const mark = marks[LV_MARK[name]];
        if (!mark) continue;
        at(mark, +mark.getAttribute('cx') || 120, +mark.getAttribute('cy') || 198);
        keep(mark.animate([{ fill: '#ffffff', transform: 'scale(1.7)' }, { fill: LV_COL[name], transform: 'scale(1)' }],
          { duration: 600, delay: arrive[name] + 60, easing: 'ease-out', fill: 'forwards' }));
        // a burst of light on the key where the beast lands
        const [cx, cy] = LV_C[name];
        const flash = at(svgEl('circle', { cx, cy, r: 24, fill: '#ffffff', opacity: 0 }, overlay), cx, cy);
        keep(flash.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 0.85, transform: 'scale(.8)', offset: 0.2 }, { opacity: 0, transform: 'scale(1.8)' }],
          { duration: 520, delay: arrive[name], easing: 'ease-out', fill: 'forwards' }));
      }
      if (page) {
        // the falcon's wingbeats throw two gusts out to either side
        const [fx, fy] = toPage(...LV_C.falcon);
        [-1, 1].forEach((side, n) => {
          const gust = pin(svgEl('path', { d: 'M0 -14 Q10 0 0 14 M8 -20 Q22 0 8 20', fill: 'none', stroke: '#ffd2cc', 'stroke-width': 2.5, 'stroke-linecap': 'round', opacity: 0 }, page));
          keep(gust.animate([{ opacity: 0, transform: T(fx + side * 20 * unit, fy, side * S) }, { opacity: 0.9, transform: T(fx + side * 30 * unit, fy, side * S), offset: 0.3 },
            { opacity: 0, transform: T(fx + side * (30 * unit + 70), fy - 10, side * S * 1.3) }], { duration: 800, delay: wakeAt('falcon') + 100 + n * 40, easing: 'ease-out', fill: 'forwards' }));
        });
        // the roar: two ripples go out from the lion across the page
        const [lx, ly] = toPage(...LV_C.lion), roar = Math.min(vw, vh) * 0.5;
        [0, 1].forEach(n => {
          const ring = pin(svgEl('circle', { r: 100, fill: 'none', stroke: n ? '#fff3c4' : LV_COL.lion, 'stroke-width': n ? 1.5 : 3.5, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, page));
          keep(ring.animate([{ opacity: 0, transform: T(lx, ly, 0.1) }, { opacity: 0.9, transform: T(lx, ly, 0.25), offset: 0.15 }, { opacity: 0, transform: T(lx, ly, roar / 100) }],
            { duration: 1000, delay: wakeAt('lion') + 220 + n * 120, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' }));
        });
      }
      // the dolphin's splash as it dives back in: drops thrown up and out from the top of its medallion
      const [dx, dy] = LV_C.dolphin, splash = wakeAt('dolphin') + LV.wake + 20;
      [-50, -25, 0, 25, 50, -38, 38].forEach((deg, k) => {
        const a = (deg - 90) * Math.PI / 180, d = 16 + (k % 3) * 5;
        const drop = at(svgEl('circle', { cx: dx, cy: dy - 14, r: 2.2, fill: '#d6ebff', opacity: 0 }, overlay), dx, dy - 14);
        keep(drop.animate([{ opacity: 0, transform: 'translate(0px, 0px)' }, { opacity: 1, transform: `translate(${(Math.cos(a) * d * 0.5).toFixed(1)}px, ${(Math.sin(a) * d * 0.5).toFixed(1)}px)`, offset: 0.3 },
          { opacity: 0, transform: `translate(${(Math.cos(a) * d).toFixed(1)}px, ${(Math.sin(a) * d + 10).toFixed(1)}px)` }], { duration: 650, delay: splash, easing: 'ease-out', fill: 'forwards' }));
      });

      // 4. Together at last: the habitats draw back into the key while the badge glows once with all three beasts awake.
      at(emblem, 120, 98);
      keep(emblem.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)', offset: 0.35 }, { transform: 'scale(1)' }],
        { duration: 1000, delay: LV.finale, easing: 'ease-in-out' }));
      const glow = at(svgEl('circle', { cx: 120, cy: 98, r: 66, fill: '#fff6dc', opacity: 0 }, overlay), 120, 98);
      keep(glow.animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 0.55, transform: 'scale(1)', offset: 0.35 }, { opacity: 0, transform: 'scale(1.25)' }],
        { duration: 1100, delay: LV.finale, easing: 'ease-out', fill: 'forwards' }));
      if (page) {
        const [kx, ky] = toPage(120, 98);
        const ringG = pin(svgEl('g', { opacity: 0 }, page));
        ['falcon', 'lion', 'dolphin'].forEach((name, i) => {
          const a0 = (-90 + i * 120 - 60) * Math.PI / 180, a1 = (-90 + i * 120 + 60) * Math.PI / 180;
          svgEl('path', { d: `M${(Math.cos(a0) * 100).toFixed(2)} ${(Math.sin(a0) * 100).toFixed(2)} A100 100 0 0 1 ${(Math.cos(a1) * 100).toFixed(2)} ${(Math.sin(a1) * 100).toFixed(2)}`,
            fill: 'none', stroke: LV_COL[name], 'stroke-width': 8, 'vector-effect': 'non-scaling-stroke' }, ringG);
        });
        const reach = Math.hypot(Math.max(kx, vw - kx), Math.max(ky, vh - ky)) / 100;
        keep(ringG.animate([{ opacity: 0, transform: T(kx, ky, 0.6 * unit) }, { opacity: 1, transform: T(kx, ky, 0.8 * unit), offset: 0.12 },
          { opacity: 0.85, transform: T(kx, ky, 0.8 * unit + (reach - 0.8 * unit) * 0.6), offset: 0.6 }, { opacity: 0, transform: T(kx, ky, reach) }],
          { duration: 1300, delay: LV.finale + 150, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'forwards' }));
      }
      await Promise.all(anims.filter(a => a.playState !== 'idle').map(a => a.finished.catch(() => {})));
    } finally {
      [emblem, ...kids, ...marks].forEach(n => n.getAnimations && n.getAnimations().forEach(a => a.cancel()));
      overlay.remove();
      if (page) page.remove();
    }
  }

  // Liveman flight (Axel, 2026-12-11: "Falcon carries it" + "Beasts circle it" + "Drawn as a blueprint" together).
  // Before the part lifts, its route is drawn on the stage as an engineer's plan: a pale grid on blueprint blue, a
  // dashed arc from the bench to the slot with tick marks along it, dimension lines, a target ring on the slot and the
  // beasts' orbit sketched round the part. Then the red falcon swoops down, takes the part in its talons and flies it
  // along the planned arc, inking the plan in red as it goes; each tick it passes lights up. The yellow lion and the
  // blue dolphin circle the part the whole way, passing in front of it and behind it, each leaving a ribbon in its
  // colour. At contact the falcon lets go and climbs away, the two beasts spiral off and the plan fades.
  // Everything is drawn on two layers of its own in the stage (stage pixels): one under the flight overlay and one
  // over it, so the beasts can pass behind the part and everything outlives the overlay, which hides at contact.
  const LVF = { grid: [60, 1000], chord: [620, 600], arc: [900, 1100], ticks: [1300, 800], rise: [1450, 500], target: [1600, 700],
    orbit: [1850, 600], swoop: [1950, 1150], beasts: [2450, 650], cue: 3250, exit: 1500 };
  const LVF_BLUE = '#a9dcff', LVF_PAPER = '#0e4a8f';
  // the carrying falcon, seen from the front: body, head, tail and talons, and two wings that beat at the shoulders
  const LVF_BODY = 'M0 -12 Q7 -12 8 -4 L8 4 Q7 12 4 17 L0 20 L-4 17 Q-7 12 -8 4 L-8 -4 Q-7 -12 0 -12 Z';
  const LVF_TAIL = 'M-5 15 L-9 27 L-3 24 L0 28 L3 24 L9 27 L5 15 Z';
  const LVF_HEAD = 'M0 -24 Q7 -24 7 -17 Q7 -11 0 -9 Q-7 -11 -7 -17 Q-7 -24 0 -24 Z';
  const LVF_WING = 'M0 0 L14 -9 L30 -15 L40 -16 L36 -11 L44 -9 L36 -5 L41 -2 L31 0 L34 4 L22 3 L14 6 L2 6 Z';   // right wing, from the shoulder
  const LVF_FEATHERS = 'M14 -3 L30 -10 M16 1 L33 -4 M17 4 L28 2';
  const LVF_TALONS = 'M-4 15 L-6 25 L-10 29 M-6 25 L-6 30 M-6 25 L-2 29 M4 15 L6 25 L10 29 M6 25 L6 30 M6 25 L2 29';
  const LVF_GRIP = 28;          // how far below the falcon's centre its talons close, in its own units
  let lvPlan = null;            // handed from the cue to the trail

  async function lvBlueprintCue({ stage, start, slot }) {
    lvPlan = null;
    if (typeof document === 'undefined' || !stage || !start || !slot) return;
    const r = stage.getBoundingClientRect();
    const layer = z => {
      const l = svgEl('svg', { 'aria-hidden': 'true' });
      l.style.cssText = `position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:${z}`;
      stage.appendChild(l);
      return l;
    };
    const under = layer(4), over = layer(6);
    const uid = 'lvf-' + Math.random().toString(36).slice(2, 8);
    const defs = svgEl('defs', {}, under), defsOver = svgEl('defs', {}, over);
    const anims = [];
    const keep = a => (anims.push(a), a);
    const at = (node, x, y) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = `${x}px ${y}px`; return node; };
    const draw = (node, [t0, dur], extra = {}) => {
      node.setAttribute('pathLength', 1); node.setAttribute('stroke-dasharray', '1 1'); node.setAttribute('stroke-dashoffset', 1);
      return keep(node.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: dur, delay: t0, easing: 'cubic-bezier(.4,.1,.3,1)', fill: 'both', ...extra }));
    };
    const fadeIn = (node, t0, dur, to = 1) => keep(node.animate([{ opacity: 0 }, { opacity: to }], { duration: dur, delay: t0, easing: 'ease-out', fill: 'both' }));

    // the arc the part will fly (robot/part-install.js: control point above the middle, raised by a third of the distance)
    const x0 = start.x - slot.x, y0 = start.y + 14 - slot.y;
    const C = { x: slot.x + x0 / 2, y: slot.y + Math.min(y0 - 14, 0) - Math.max(50, Math.hypot(x0, y0) * 0.35) };
    const B = u => ({ x: (1 - u) * (1 - u) * start.x + 2 * (1 - u) * u * C.x + u * u * slot.x, y: (1 - u) * (1 - u) * start.y + 2 * (1 - u) * u * C.y + u * u * slot.y });
    const arcD = `M${start.x.toFixed(1)} ${start.y.toFixed(1)} Q${C.x.toFixed(1)} ${C.y.toFixed(1)} ${slot.x.toFixed(1)} ${slot.y.toFixed(1)}`;
    const pts = Array.from({ length: 21 }, (_, i) => B(i / 20));
    const pad = 56;
    const bx0 = Math.max(0, Math.min(...pts.map(p => p.x)) - pad), bx1 = Math.min(r.width, Math.max(...pts.map(p => p.x)) + pad);
    const by0 = Math.max(0, Math.min(...pts.map(p => p.y)) - pad), by1 = Math.min(r.height, Math.max(...pts.map(p => p.y)) + pad);
    const bw = Math.max(40, bx1 - bx0), bh = Math.max(40, by1 - by0);

    const plan = svgEl('g', {}, under);
    // the blueprint sheet: deep blue, fading out at its edges so it has no hard border
    const sheetG = svgEl('radialGradient', { id: uid + '-sheet', cx: 0.5, cy: 0.5, r: 0.62 }, defs);
    [[0, 0.62], [0.62, 0.42], [1, 0]].forEach(([o, a]) => svgEl('stop', { offset: o, 'stop-color': LVF_PAPER, 'stop-opacity': a }, sheetG));
    fadeIn(svgEl('rect', { x: bx0 - 30, y: by0 - 30, width: bw + 60, height: bh + 60, rx: 24, fill: `url(#${uid}-sheet)` }, plan), 0, 520);
    // the grid, minor and major lines, drawn from the bench's corner outward; a soft mask fades it at the sheet's edge
    const fadeM = svgEl('radialGradient', { id: uid + '-fade', cx: 0.5, cy: 0.5, r: 0.6 }, defs);
    [[0, 1], [0.7, 0.85], [1, 0]].forEach(([o, a]) => svgEl('stop', { offset: o, 'stop-color': '#fff', 'stop-opacity': a }, fadeM));
    const mask = svgEl('mask', { id: uid + '-mask', maskUnits: 'userSpaceOnUse', x: bx0 - 40, y: by0 - 40, width: bw + 80, height: bh + 80 }, defs);
    svgEl('rect', { x: bx0, y: by0, width: bw, height: bh, fill: `url(#${uid}-fade)` }, mask);
    const grid = svgEl('g', { mask: `url(#${uid}-mask)`, fill: 'none', stroke: LVF_BLUE }, plan);
    const step = 22, cols = Math.floor(bw / step), rows = Math.floor(bh / step);
    const fromLeft = start.x < slot.x, fromTop = start.y < slot.y;
    const lines = [];
    for (let i = 0; i <= cols; i++) {
      const x = bx0 + i * step, d = fromTop ? `M${x} ${by0} V${by1}` : `M${x} ${by1} V${by0}`;
      lines.push([d, i % 4 === 0, Math.abs((fromLeft ? x - bx0 : bx1 - x) / bw)]);
    }
    for (let j = 0; j <= rows; j++) {
      const y = by0 + j * step, d = fromLeft ? `M${bx0} ${y} H${bx1}` : `M${bx1} ${y} H${bx0}`;
      lines.push([d, j % 4 === 0, Math.abs((fromTop ? y - by0 : by1 - y) / bh)]);
    }
    lines.forEach(([d, major, k]) => {
      const p = svgEl('path', { d, 'stroke-width': major ? 1 : 0.6, opacity: major ? 0.42 : 0.2 }, grid);
      draw(p, [LVF.grid[0] + k * 420, LVF.grid[1] - 420]);
    });

    const ink = svgEl('g', { fill: 'none', stroke: LVF_BLUE, 'stroke-width': 1.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, plan);
    const arrow = (x, y, ang, parent) => svgEl('path', { d: 'M-7 -4 L0 0 L-7 4', transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(ang * 180 / Math.PI).toFixed(1)})` }, parent);
    // a dimension line straight from the bench to the slot, offset to the side and with arrows at both ends
    const cl = Math.hypot(slot.x - start.x, slot.y - start.y) || 1, nx = (slot.y - start.y) / cl, ny = -(slot.x - start.x) / cl;
    const side = (C.x - (start.x + slot.x) / 2) * nx + (C.y - (start.y + slot.y) / 2) * ny > 0 ? -1 : 1, off = 22 * side;
    const a1 = { x: start.x + nx * off, y: start.y + ny * off }, a2 = { x: slot.x + nx * off, y: slot.y + ny * off };
    const chord = svgEl('g', { opacity: 0.85 }, ink);
    draw(svgEl('path', { d: `M${a1.x.toFixed(1)} ${a1.y.toFixed(1)} L${a2.x.toFixed(1)} ${a2.y.toFixed(1)}` }, chord), LVF.chord);
    [[start, a1], [slot, a2]].forEach(([p, q]) => draw(svgEl('path', { d: `M${(p.x + nx * 6 * side).toFixed(1)} ${(p.y + ny * 6 * side).toFixed(1)} L${(q.x + nx * 6 * side).toFixed(1)} ${(q.y + ny * 6 * side).toFixed(1)}`, opacity: 0.6 }, chord), [LVF.chord[0] - 120, 260]));
    const ang = Math.atan2(a2.y - a1.y, a2.x - a1.x), heads = svgEl('g', { opacity: 0 }, chord);
    arrow(a2.x, a2.y, ang, heads); arrow(a1.x, a1.y, ang + Math.PI, heads);
    fadeIn(heads, LVF.chord[0] + LVF.chord[1] - 120, 200);
    // the planned arc, dashed, drawn from the bench to the slot (a mask draws it on so the dashes stay put)
    const arcMask = svgEl('mask', { id: uid + '-arc', maskUnits: 'userSpaceOnUse', x: bx0 - 60, y: by0 - 60, width: bw + 120, height: bh + 120 }, defs);
    draw(svgEl('path', { d: arcD, fill: 'none', stroke: '#fff', 'stroke-width': 14 }, arcMask), LVF.arc);
    svgEl('path', { d: arcD, mask: `url(#${uid}-arc)`, 'stroke-width': 1.8, 'stroke-dasharray': '7 5', stroke: '#e6f5ff' }, ink);
    // tick marks across the arc, one every tenth, popping in along it; the falcon lights each as it passes
    const ticks = [];
    for (let i = 1; i < 10; i++) {
      const u = i / 10, p = B(u), q = B(u + 0.01), tl = Math.hypot(q.x - p.x, q.y - p.y) || 1, tx = -(q.y - p.y) / tl * 6, ty = (q.x - p.x) / tl * 6;
      const t = svgEl('path', { d: `M${(p.x - tx).toFixed(1)} ${(p.y - ty).toFixed(1)} L${(p.x + tx).toFixed(1)} ${(p.y + ty).toFixed(1)}`, 'stroke-width': 1.6, opacity: 0 }, ink);
      fadeIn(t, LVF.ticks[0] + (i - 1) * LVF.ticks[1] / 9, 160);
      ticks.push({ x: p.x, y: p.y, node: t, lit: false });
    }
    // the rise of the arc: from the middle of the straight line up to the top of the curve
    const mid = { x: (start.x + slot.x) / 2, y: (start.y + slot.y) / 2 }, apex = B(0.5);
    const riseG = svgEl('g', { opacity: 0.75 }, ink);
    draw(svgEl('path', { d: `M${mid.x.toFixed(1)} ${mid.y.toFixed(1)} L${apex.x.toFixed(1)} ${apex.y.toFixed(1)}`, 'stroke-dasharray': '3 3' }, riseG), LVF.rise);
    const rAng = Math.atan2(apex.y - mid.y, apex.x - mid.x), riseHeads = svgEl('g', { opacity: 0 }, riseG);
    arrow(apex.x, apex.y, rAng, riseHeads);
    svgEl('path', { d: `M${(mid.x - Math.sin(rAng) * 6).toFixed(1)} ${(mid.y + Math.cos(rAng) * 6).toFixed(1)} L${(mid.x + Math.sin(rAng) * 6).toFixed(1)} ${(mid.y - Math.cos(rAng) * 6).toFixed(1)}` }, riseHeads);
    fadeIn(riseHeads, LVF.rise[0] + LVF.rise[1] - 100, 200);
    // the target on the slot: a ring drawn round, cross hairs, a small inner ring, turning a quarter as it settles
    const target = at(svgEl('g', {}, ink), 0, 0);
    target.style.transform = `translate(${slot.x}px, ${slot.y}px)`;
    const ring = svgEl('circle', { r: 26, 'stroke-width': 1.6 }, target);
    draw(ring, LVF.target);
    const hairs = svgEl('path', { d: 'M-36 0 H-18 M18 0 H36 M0 -36 V-18 M0 18 V36', 'stroke-width': 1.4, opacity: 0 }, target);
    fadeIn(hairs, LVF.target[0] + 200, 300);
    const dot = svgEl('circle', { r: 6, 'stroke-width': 1.2, opacity: 0 }, target);
    fadeIn(dot, LVF.target[0] + 360, 260);
    keep(target.animate([{ transform: `translate(${slot.x}px, ${slot.y}px) rotate(-90deg) scale(1.5)` }, { transform: `translate(${slot.x}px, ${slot.y}px) rotate(0deg) scale(1)` }],
      { duration: LVF.target[1], delay: LVF.target[0], easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' }));
    // the start: a ring round the workpiece and the beasts' orbit sketched round it as a dashed ellipse
    const startRing = svgEl('circle', { cx: start.x, cy: start.y, r: 20, 'stroke-width': 1.2, opacity: 0.8 }, ink);
    draw(startRing, [LVF.chord[0] - 200, 500]);
    const orbitMask = svgEl('mask', { id: uid + '-orbit', maskUnits: 'userSpaceOnUse', x: start.x - 120, y: start.y - 80, width: 240, height: 160 }, defs);
    const orbitD = `M${start.x + 62} ${start.y} A62 24 0 1 1 ${start.x - 62} ${start.y} A62 24 0 1 1 ${start.x + 62} ${start.y}`;
    draw(svgEl('path', { d: orbitD, fill: 'none', stroke: '#fff', 'stroke-width': 10 }, orbitMask), LVF.orbit);
    svgEl('path', { d: orbitD, mask: `url(#${uid}-orbit)`, 'stroke-dasharray': '4 4', opacity: 0.8, transform: `rotate(-10 ${start.x} ${start.y})` }, ink);

    // the plan's red ink and the beasts' ribbons sit above the plan, under the part
    const shadow = (parent, name, dy, sd, a) => {
      const f = svgEl('filter', { id: uid + name, x: '-50%', y: '-50%', width: '200%', height: '200%' }, parent);
      svgEl('feDropShadow', { dx: 0, dy, stdDeviation: sd, 'flood-color': '#06142a', 'flood-opacity': a }, f);
      return `url(#${uid + name})`;
    };
    const glowF = svgEl('filter', { id: uid + '-glow', x: '-20%', y: '-20%', width: '140%', height: '140%' }, defs);
    svgEl('feGaussianBlur', { stdDeviation: 3 }, glowF);
    const inkLine = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, under);
    const inkGlow = svgEl('path', { stroke: LV_COL.falcon, 'stroke-width': 9, opacity: 0.4, filter: `url(#${uid}-glow)` }, inkLine);
    const inkCore = svgEl('path', { stroke: '#ff5a46', 'stroke-width': 3.2 }, inkLine);
    const ribbons = svgEl('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, under);
    const behind = svgEl('g', {}, under), front = svgEl('g', {}, over);
    const beastShade = shadow(defs, '-beast', 4, 3, 0.45), beastShadeOver = shadow(defsOver, '-beast2', 4, 3, 0.45);

    // the falcon (over the part, so its talons close over it)
    const { g: falcon, wings } = lvFalconArt(over, defsOver, uid, shadow(defsOver, '-falcon', 6, 4, 0.5));
    falcon.setAttribute('opacity', 0);

    // the lion and the dolphin, drawn as in the click
    const beast = (name, shapes) => {
      const g = svgEl('g', { opacity: 0 }, behind);
      shapes.forEach(([d, fill, edge]) => svgEl('path', { d, fill, stroke: edge, 'stroke-width': 2.2, 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke' }, g));
      const glow = svgEl('path', { stroke: LV_COL[name], 'stroke-width': 12, opacity: 0.4, filter: `url(#${uid}-glow)` }, ribbons);
      const core = svgEl('path', { stroke: name === 'lion' ? '#fff0b0' : '#d6ebff', 'stroke-width': 3, opacity: 0.85 }, ribbons);
      return { name, g, glow, core, hist: [], front: false };
    };
    const beasts = [
      beast('lion', [[LV_MANE, '#d9820f', '#7a5a10'], [LV_LION, LV_COL.lion, '#7a5a10']]),
      beast('dolphin', [[LV_DOLPHIN, LV_COL.dolphin, '#d6ebff']]),
    ];

    // one clock for the whole flight: an animation, so it keeps pace when the page slows animations down
    const life = keep(under.animate([{ opacity: 1 }, { opacity: 1 }], { duration: 60000 }));
    const P0 = { x: start.x + (slot.x > start.x ? -1 : 1) * Math.min(220, r.width * 0.45), y: -80 };
    const st = { pieces: null, flight: null, duration: 1, exit: 0, last: 0, fx: P0.x, fy: P0.y, vx: 0, k: 1.3,
      cx: start.x, cy: start.y, R: 62, theta: 0, ink: [] };
    let raf = 0, alive = true;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const cleanUp = () => {
      alive = false; cancelAnimationFrame(raf);
      anims.forEach(a => a.cancel());
      under.remove(); over.remove();
    };
    function frame() {
      if (!alive) return;
      const now = Number(life.currentTime) || 0, dt = clamp(now - st.last, 0, 64); st.last = now;
      const o = stage.getBoundingClientRect(); st.ox = o.left; st.oy = o.top;
      const ft = st.flight ? clamp((Number(st.flight.currentTime) || 0) / st.duration, 0, 1) : 0;
      // where the part is: the union of its pieces' boxes, in stage pixels
      let pcx = start.x, pcy = start.y, ptop = start.y - 14, pw = 54;
      if (st.pieces && st.pieces.length) {
        let l = Infinity, t = Infinity, rr = -Infinity, b = -Infinity;
        // measure the part's own copy, not its wrap: the wrap's box also holds the bevel glint, parked left of the part
        st.pieces.forEach(p => { const c = p.firstElementChild && p.firstElementChild.firstElementChild && p.firstElementChild.firstElementChild.firstElementChild;
          const q = (c || p).getBoundingClientRect(); l = Math.min(l, q.left); t = Math.min(t, q.top); rr = Math.max(rr, q.left + q.width); b = Math.max(b, q.top + q.height); });
        if (isFinite(l)) { pcx = (l + rr) / 2 - o.left; pcy = (t + b) / 2 - o.top; ptop = t - o.top; pw = Math.max(rr - l, b - t, 20); }
      }
      const ease = 1 - Math.exp(-dt / 80);
      // the falcon: swoops in during the cue, hovers over the workpiece, then flies with it, talons on its top edge
      const kT = clamp(pw * 1.7 / 88, 0.9, 2.6);
      st.k += (kT - st.k) * ease;
      const k = st.k, beat = Math.sin(now / 95);
      let tx = pcx, ty = (st.pieces ? ptop + 5 : ptop - 6) - LVF_GRIP * k;
      if (st.exit) {
        const e = (now - st.exit) / LVF.exit;
        tx = st.ex + (slot.x > start.x ? 1 : -1) * 140 * e * e; ty = st.ey - 520 * e * e - 30 * e;
        st.fx = tx; st.fy = ty;
        falcon.setAttribute('opacity', clamp(1.4 - e * 1.4, 0, 1));
      } else if (!st.pieces && now < LVF.swoop[0] + LVF.swoop[1]) {
        const u = clamp((now - LVF.swoop[0]) / LVF.swoop[1], 0, 1), e = 1 - Math.pow(1 - u, 3);
        const m = { x: (P0.x + tx) / 2 + (tx - P0.x) * 0.3, y: Math.max(P0.y, ty) + 40 };
        st.fx = (1 - e) * (1 - e) * P0.x + 2 * (1 - e) * e * m.x + e * e * tx; st.fy = (1 - e) * (1 - e) * P0.y + 2 * (1 - e) * e * m.y + e * e * ty;
        falcon.setAttribute('opacity', clamp(u * 4, 0, 1));
      } else {
        const px = st.fx;
        st.fx += (tx - st.fx) * (st.pieces ? 1 : ease); st.fy += (ty - st.fy) * (st.pieces ? 1 : ease);
        st.vx = st.vx * 0.85 + (st.fx - px) * 0.15;
        falcon.setAttribute('opacity', 1);
      }
      const bob = st.pieces && !st.exit ? 0 : Math.sin(now / 95 + 1.2) * 2 * k;
      const bank = clamp(st.vx * 3, -16, 16);
      falcon.setAttribute('transform', `translate(${st.fx.toFixed(1)} ${(st.fy + bob).toFixed(1)}) rotate(${bank.toFixed(1)}) scale(${k.toFixed(3)})`);
      const flap = beat * (st.exit ? 38 : 30);
      wings.forEach(w => {
        w.sh.setAttribute('transform', `translate(${w.dir * 6} -5) scale(${w.dir} 1)`);
        w.w.setAttribute('transform', `rotate(${(-flap).toFixed(1)}) scale(1 ${(1 - Math.abs(beat) * 0.22).toFixed(3)})`);
      });

      // the beasts: an orbit round the part, tilted a little, in front of it on the near side and behind it on the far
      const Rt = st.pieces ? clamp(pw * 1.05, 62, 160) : 62;
      st.R += (Rt - st.R) * ease;
      st.cx += (pcx - st.cx) * (st.pieces ? 1 : ease); st.cy += (pcy - st.cy) * (st.pieces ? 1 : ease);
      const spin = st.flight && !st.exit ? Math.PI * 2 * 2.4 / st.duration : Math.PI * 2 * 0.45 / 1000;
      st.theta += spin * dt;
      const show = clamp((now - LVF.beasts[0]) / LVF.beasts[1], 0, 1), ex = st.exit ? clamp((now - st.exit) / LVF.exit, 0, 1) : 0;
      const R = st.R * (1 + ex * 2.2), ry = R * 0.38, tilt = -10 * Math.PI / 180;
      beasts.forEach((b, i) => {
        const th = st.theta + i * Math.PI, sx = Math.cos(th) * R, sy = Math.sin(th) * ry;
        const x = st.cx + sx * Math.cos(tilt) - sy * Math.sin(tilt), y = st.cy + sx * Math.sin(tilt) + sy * Math.cos(tilt);
        const near = Math.sin(th) > 0, depth = 0.8 + 0.2 * Math.sin(th);
        if (near !== b.front) { (near ? front : behind).appendChild(b.g); b.g.setAttribute('filter', near ? beastShadeOver : beastShade); b.front = near; }
        const face = clamp(-Math.sin(th) * 3, -1, 1), s = clamp(R / 82, 0.55, 1.35) * depth * (0.3 + 0.7 * (1 - Math.pow(1 - show, 3)));
        const sway = b.name === 'lion' ? Math.sin(now / 85 + i) * 8 : Math.sin(now / 150 + i) * 14;
        const lift = b.name === 'lion' ? -Math.abs(Math.sin(now / 85)) * 5 * s : 0;
        b.g.setAttribute('transform', `translate(${x.toFixed(1)} ${(y + lift).toFixed(1)}) rotate(${(sway * Math.sign(face || 1)).toFixed(1)}) scale(${(s * (Math.abs(face) < 0.2 ? Math.sign(face || 1) * 0.2 : face)).toFixed(3)} ${s.toFixed(3)})`);
        b.g.setAttribute('opacity', (show * (1 - ex) * (near ? 1 : 0.82)).toFixed(3));
        b.hand = { x: x + o.left, y: y + lift + o.top, s, face: Math.sign(face || 1) };
        if (show > 0 && !st.handed) b.hist.push([x, y + lift]);
        if (b.hist.length > 40) b.hist.shift();
        if (b.hist.length > 1) {
          const d = b.hist.map((p, j) => (j ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
          b.glow.setAttribute('d', d); b.core.setAttribute('d', d);
          b.glow.setAttribute('opacity', (0.4 * (1 - ex)).toFixed(3)); b.core.setAttribute('opacity', (0.85 * (1 - ex)).toFixed(3));
        }
      });

      // the red ink follows the part along the plan; each tick it passes lights up
      if (st.pieces && !st.exit) {
        st.ink.push([pcx, pcy]);
        const d = st.ink.map((p, j) => (j ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
        inkGlow.setAttribute('d', d); inkCore.setAttribute('d', d);
        ticks.forEach(t => {
          if (t.lit || Math.hypot(t.x - pcx, t.y - pcy) > Math.max(18, pw * 0.4)) return;
          t.lit = true;
          at(t.node, t.x, t.y);
          keep(t.node.animate([{ stroke: '#ffffff', strokeWidth: 3.5, transform: 'scale(2.2)' }, { stroke: '#ff5a46', strokeWidth: 2.2, transform: 'scale(1.3)' }],
            { duration: 420, easing: 'ease-out', fill: 'forwards' }));
        });
      }
      if (st.exit && now - st.exit > LVF.exit) { cleanUp(); return; }
      if (!st.pieces && !st.exit && now > LVF.cue + 8000) { cleanUp(); return; }   // the flight never came: tidy up
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    lvPlan = {
      under, over, plan, target, slot,
      fly(pieces, duration) {
        st.pieces = pieces; st.duration = duration;
        st.flight = keep(over.animate([{ opacity: 1 }, { opacity: 1 }], { duration }));
      },
      release() {
        st.exit = Number(life.currentTime) || st.last; st.ex = st.fx; st.ey = st.fy;
        // the landing takes the falcon and the beasts on from exactly where they are (screen pixels)
        lvHand = { falcon: { x: st.fx + (st.ox || 0), y: st.fy + (st.oy || 0), k: st.k } };
        beasts.forEach(b => { if (b.hand) lvHand[b.name] = b.hand; b.g.style.display = 'none'; });
        falcon.style.display = 'none'; st.handed = true;
        // the target answers the contact, then the plan and the ink fade
        keep(target.animate([{ transform: `translate(${slot.x}px, ${slot.y}px) scale(1)`, opacity: 1 }, { transform: `translate(${slot.x}px, ${slot.y}px) scale(2.2)`, opacity: 0 }],
          { duration: 600, easing: 'ease-out', fill: 'forwards' }));
        keep(plan.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, delay: 150, easing: 'ease-in', fill: 'forwards' }));
        keep(inkLine.animate([{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }], { duration: 1200, easing: 'ease-in', fill: 'forwards' }));
      },
      cleanUp,
    };
    await under.animate([{ opacity: 1 }, { opacity: 1 }], { duration: LVF.cue }).finished.catch(() => {});
  }

  function lvCarryTrail({ pieces, duration }) {
    const plan = lvPlan; lvPlan = null;
    if (!plan) return () => {};
    plan.fly(pieces, duration);
    return () => plan.release();
  }


  // The carrying falcon, seen from the front, centred on its body (talons LVF_GRIP below). Returns the group and the
  // two wings, each a group that turns at its shoulder (rotate it: positive folds the wing down, negative raises it).
  function lvFalconArt(parent, defs, uid, filter) {
    const grad = svgEl('linearGradient', { id: uid + '-falcon', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    [[0, '#ff6a52'], [1, '#c4180f']].forEach(([o, c]) => svgEl('stop', { offset: o, 'stop-color': c }, grad));
    const g = svgEl('g', filter ? { filter } : {}, parent);
    const wings = [1, -1].map(dir => {
      const sh = svgEl('g', { transform: `translate(${dir * 6} -5) scale(${dir} 1)` }, g);
      const w = svgEl('g', {}, sh);
      svgEl('path', { d: LVF_WING, fill: `url(#${uid}-falcon)`, stroke: '#ffe2dc', 'stroke-width': 1.3, 'stroke-linejoin': 'round' }, w);
      svgEl('path', { d: LVF_FEATHERS, fill: 'none', stroke: '#7a0c06', 'stroke-width': 1, opacity: 0.7 }, w);
      return { sh, w, dir };
    });
    svgEl('path', { d: LVF_TALONS, fill: 'none', stroke: '#ffcf3a', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    svgEl('path', { d: LVF_TAIL, fill: '#b5140c', stroke: '#ffe2dc', 'stroke-width': 1.1, 'stroke-linejoin': 'round' }, g);
    svgEl('path', { d: LVF_BODY, fill: `url(#${uid}-falcon)`, stroke: '#ffe2dc', 'stroke-width': 1.3, 'stroke-linejoin': 'round' }, g);
    svgEl('path', { d: 'M-4 -6 Q0 -2 4 -6 M-5 0 Q0 4 5 0 M-4 6 Q0 10 4 6', fill: 'none', stroke: '#ffd2c9', 'stroke-width': 1, opacity: 0.8 }, g);
    svgEl('path', { d: LVF_HEAD, fill: '#e3271b', stroke: '#ffe2dc', 'stroke-width': 1.3 }, g);
    svgEl('path', { d: 'M-5 -19 L-1 -17 M5 -19 L1 -17', stroke: '#ffffff', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, g);
    svgEl('path', { d: 'M-2.5 -15 L2.5 -15 L0 -10 Z', fill: '#ffcf3a' }, g);
    return { g, wings };
  }

  // Liveman landing (Axel, 2026-12-11: "Falcon perches" + "Plan becomes the robot" + "Crest on the back wall" +
  // "Habitats in the hangar"). The flight hands its falcon and beasts over at contact (lvHand, screen pixels), so they
  // carry on from where they were. The plan sweeps down the whole robot: a cyan scan line leads, the robot turns to
  // blueprint, grid and all, and a white shine follows that turns it back to metal. The falcon loops up and comes down to
  // perch on the head, folding its wings; the lion bounds in and sits by the left foot, the dolphin leaps into a ring of
  // light by the right foot. Behind the robot the habitats from the click glow on the back wall as a hologram (sky,
  // grassland, sea, each sliding in from its own side), and the academy crest draws itself large in front of them; its
  // medallions light in a run round the roundel and each beast answers as its own lights. All of it holds, then the
  // falcon takes off and the rest fades. Robot units throughout (the bay's 400 x 560 drawing).
  const LVL = { fly: 1500, scan: 2600, beasts: [250, 1700], ring: 1300, habitats: [1500, 1000], crest: [2300, 900], medal: 3150, run: 260,
    glow: 3950, hold: 6000, out: 1000, dive: 6100 };
  let lvHand = null;            // handed from the flight's release to the landing
  // the crest on the back wall: the key's frame, roundel and medallions (keys/vector-keys.js, liveman), in key units
  const LV_CREST = 'M14 34 Q66 34 92 12 Q120 28 148 12 Q174 34 226 34 V132 Q226 206 120 256 Q14 206 14 132 Z';
  const LV_ICON_FALCON = 'M0 -10 Q4 -10 4 -6 L5 -3 L17 -8 L15 -3 L18 -2 L13 2 L15 4 L6 4 L4 12 L0 9 L-4 12 L-6 4 L-15 4 L-13 2 L-18 -2 L-15 -3 L-17 -8 L-5 -3 L-4 -6 Q-4 -10 0 -10 Z';
  const LV_ICON_DOLPHIN = 'M-15 10 L-11 6 Q-11 -6 2 -10 Q9 -12 13 -8 L18 -8 L14 -5 Q15 0 12 3 Q6 -4 -2 -2 L3 3 L-5 1 Q-8 4 -8 9 L-10 7 Z';

  function lvLanding({ robot }) {
    const hand = lvHand; lvHand = null;
    const L = LVL, anims = [], keep = a => (anims.push(a), a);
    const uid = 'lvl-' + Math.random().toString(36).slice(2, 8);
    const T = (x, y, s = 1, r = 0, sy = s) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(1)}deg) scale(${s.toFixed(3)}, ${sy.toFixed(3)})`;
    const pin = node => { node.style.transformBox = 'view-box'; node.style.transformOrigin = '0px 0px'; return node; };
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const end = L.hold + L.out;
    const bay = robot.parentNode && robot.parentNode.namespaceURI === robot.namespaceURI ? robot.parentNode : null;
    const vb = bay && bay.viewBox && bay.viewBox.baseVal && bay.viewBox.baseVal.width ? bay.viewBox.baseVal : { x: 0, y: 0, width: 400, height: 560 };
    const back = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    if (bay) bay.insertBefore(back, robot); else robot.insertBefore(back, robot.firstChild);
    const front = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, robot);
    const defs = svgEl('defs', {}, front), backDefs = svgEl('defs', {}, back);
    const linear = (parent, name, stops, attrs = { x1: 0, y1: 0, x2: 0, y2: 1 }) => {
      const g = svgEl('linearGradient', { id: uid + name, ...attrs }, parent);
      stops.forEach(([o, c, a = 1]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g));
      return `url(#${uid + name})`;
    };
    const radial = (parent, name, stops) => {
      const g = svgEl('radialGradient', { id: uid + name, cx: 0.5, cy: 0.5, r: 0.5 }, parent);
      stops.forEach(([o, c, a = 1]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g));
      return `url(#${uid + name})`;
    };
    const shadow = (parent, name, dy, sd, a) => {
      const f = svgEl('filter', { id: uid + name, x: '-50%', y: '-50%', width: '200%', height: '200%' }, parent);
      svgEl('feDropShadow', { dx: 0, dy, stdDeviation: sd, 'flood-color': '#06142a', 'flood-opacity': a }, f);
      return `url(#${uid + name})`;
    };
    // the flight's screen pixels to robot units
    const m = robot.getScreenCTM ? robot.getScreenCTM() : null, unit = m ? Math.hypot(m.a, m.b) || 1 : 1;
    const toUnits = p => {
      if (!m || !p) return null;
      const det = m.a * m.d - m.b * m.c || 1, x = p.x - m.e, y = p.y - m.f;
      return { x: (m.d * x - m.c * y) / det, y: (-m.b * x + m.a * y) / det };
    };
    const bez = (a, c, b, u) => ({ x: (1 - u) * (1 - u) * a.x + 2 * (1 - u) * u * c.x + u * u * b.x, y: (1 - u) * (1 - u) * a.y + 2 * (1 - u) * u * c.y + u * u * b.y });
    const ease = u => u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;

    // 1. Habitats in the hangar: the click's sky, grassland and sea as a hologram on the back wall
    const hab = svgEl('g', { opacity: 0 }, back);
    keep(hab.animate([{ opacity: 0 }, { opacity: 0.62, offset: 0.12 }, { opacity: 0.62, offset: (L.glow - L.habitats[0]) / (L.hold + L.out - L.habitats[0]) },
      { opacity: 0.8, offset: (L.glow + 300 - L.habitats[0]) / (end - L.habitats[0]) }, { opacity: 0.62, offset: (L.glow + 900 - L.habitats[0]) / (end - L.habitats[0]) },
      { opacity: 0.62, offset: (L.hold - L.habitats[0]) / (end - L.habitats[0]) }, { opacity: 0 }], { duration: end - L.habitats[0], delay: L.habitats[0], easing: 'ease-in-out', fill: 'both' }));
    const X0 = vb.x, W = vb.width, piece = (k, from) => {
      const g = pin(svgEl('g', {}, hab));
      keep(g.animate([{ transform: T(from * W * 0.7, 0), opacity: 0 }, { transform: T(0, 0), opacity: 1 }],
        { duration: L.habitats[1], delay: L.habitats[0] + k * 200, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' }));
      return g;
    };
    const sky = piece(0, -1), land = piece(1, 1), sea = piece(2, -1);
    svgEl('rect', { x: X0, y: 0, width: W, height: 214, fill: linear(backDefs, '-sky', [[0, '#2a74cc'], [0.7, '#7fc2f2'], [1, '#d8f0ff']]) }, sky);
    const sx = X0 + W * 0.78;
    svgEl('circle', { cx: sx, cy: 70, r: 56, fill: radial(backDefs, '-halo', [[0, '#fff2b0', 0.8], [1, '#fff2b0', 0]]) }, sky);
    svgEl('circle', { cx: sx, cy: 70, r: 22, fill: '#ffe27a' }, sky);
    [[0.14, 56, 1], [0.42, 112, 0.8], [0.62, 44, 0.9]].forEach(([fx, y, s]) => {
      const c = svgEl('g', { transform: `translate(${(X0 + W * fx).toFixed(1)} ${y}) scale(${s})`, fill: '#ffffff', opacity: 0.92 }, sky);
      [[-22, 4, 14], [-6, -6, 18], [12, 0, 15], [26, 6, 10]].forEach(([x, cy, r]) => svgEl('circle', { cx: x, cy, r }, c));
      svgEl('rect', { x: -34, y: 4, width: 66, height: 12, rx: 6 }, c);
    });
    svgEl('path', { d: `M${X0} 214 Q${X0 + W * 0.25} 170 ${X0 + W * 0.5} 196 Q${X0 + W * 0.75} 160 ${X0 + W} 200 V372 H${X0} Z`, fill: '#a9cf72' }, land);
    svgEl('path', { d: `M${X0} 262 Q${X0 + W * 0.3} 224 ${X0 + W * 0.6} 254 Q${X0 + W * 0.82} 236 ${X0 + W} 250 V372 H${X0} Z`, fill: '#5f9e3c' }, land);
    const tree = svgEl('g', { transform: `translate(${(X0 + W * 0.2).toFixed(1)} 214)` }, land);
    svgEl('path', { d: 'M-2 0 L-1 -26 L-8 -36 M-1 -26 L7 -38', stroke: '#5a3d1e', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }, tree);
    svgEl('ellipse', { cx: 0, cy: -40, rx: 30, ry: 8, fill: '#3f7a2a' }, tree);
    let tufts = '';
    for (let x = X0 + 6; x < X0 + W; x += 14) tufts += `M${x} 372 L${x + 2} 356 L${x + 4} 372 M${x + 5} 372 L${x + 9} 360 L${x + 9} 372 `;
    svgEl('path', { d: tufts, fill: '#3d7a26' }, land);
    svgEl('rect', { x: X0, y: 372, width: W, height: 118, fill: linear(backDefs, '-sea', [[0, '#5cc0f2'], [0.5, '#2a86cf'], [1, '#0c3a72']]) }, sea);
    [384, 410, 440, 468].forEach((y, k) => {
      let d = `M${X0 - 20} ${y}`;
      for (let x = X0 - 20; x < X0 + W + 20; x += 28) d += ` Q${x + 7} ${y - 5} ${x + 14} ${y} Q${x + 21} ${y + 5} ${x + 28} ${y}`;
      const wave = pin(svgEl('path', { d, fill: 'none', stroke: '#d6f1ff', 'stroke-width': 1.6, opacity: 0.7 - k * 0.12 }, sea));
      keep(wave.animate([{ transform: T(0, 0) }, { transform: T(k % 2 ? -28 : 28, 0) }], { duration: 1800, delay: L.habitats[0], iterations: Math.floor((end - L.habitats[0]) / 1800), direction: 'alternate', easing: 'ease-in-out' }));
    });
    // hologram scan lines across all three, and a light edge where each band meets the next
    let scan = '';
    for (let y = 2; y < 490; y += 5) scan += `M${X0} ${y} H${X0 + W} `;
    svgEl('path', { d: scan, stroke: '#ffffff', 'stroke-width': 0.6, opacity: 0.12 }, hab);
    svgEl('path', { d: `M${X0} 214 H${X0 + W} M${X0} 372 H${X0 + W}`, stroke: '#cfeeff', 'stroke-width': 1.2, opacity: 0.5 }, hab);

    // 2. Crest on the back wall: the academy badge draws itself large, in front of the habitats
    const KS = 1.12, crest = svgEl('g', { transform: `translate(${(200 - 120 * KS).toFixed(1)} ${(250 - 134 * KS).toFixed(1)}) scale(${KS})` }, back);
    const fadeAt = (node, t0, dur, to = 1) => keep(node.animate([{ opacity: 0 }, { opacity: to, offset: dur / (end - t0) },
      { opacity: to, offset: (L.hold - t0) / (end - t0) }, { opacity: 0 }], { duration: end - t0, delay: t0, easing: 'ease-out', fill: 'both' }));
    const halo = pin(svgEl('circle', { cx: 0, cy: 0, r: 150, fill: radial(backDefs, '-crest', [[0, '#fff1c4', 0.7], [0.55, '#f3bc60', 0.25], [1, '#f3bc60', 0]]) }, crest));
    keep(halo.animate([{ transform: T(120, 130, 0.4), opacity: 0 }, { transform: T(120, 130, 1), opacity: 0.7, offset: 0.25 },
      { transform: T(120, 130, 1), opacity: 0.5, offset: (L.glow - L.crest[0]) / (end - L.crest[0]) }, { transform: T(120, 130, 1.15), opacity: 1, offset: (L.glow + 300 - L.crest[0]) / (end - L.crest[0]) },
      { transform: T(120, 130, 1), opacity: 0.55, offset: (L.glow + 1000 - L.crest[0]) / (end - L.crest[0]) }, { transform: T(120, 130, 1), opacity: 0.55, offset: (L.hold - L.crest[0]) / (end - L.crest[0]) },
      { transform: T(120, 130, 1), opacity: 0 }], { duration: end - L.crest[0], delay: L.crest[0], easing: 'ease-in-out', fill: 'both' }));
    fadeAt(svgEl('path', { d: LV_CREST, fill: '#246576', opacity: 0 }, crest), L.crest[0] + 300, 600, 0.72);
    const drawLine = (node, t0, dur) => {
      node.setAttribute('pathLength', 1); node.setAttribute('stroke-dasharray', '1 1');
      keep(node.animate([{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: dur / (end - t0) }, { strokeDashoffset: 0, opacity: 1, offset: (L.hold - t0) / (end - t0) },
        { strokeDashoffset: 0, opacity: 0 }], { duration: end - t0, delay: t0, easing: 'ease-in-out', fill: 'both' }));
    };
    const lines = svgEl('g', { fill: 'none', stroke: '#f3bc60', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, crest);
    drawLine(svgEl('path', { d: LV_CREST, 'stroke-width': 4 }, lines), L.crest[0], L.crest[1]);
    drawLine(svgEl('circle', { cx: 120, cy: 98, r: 60, 'stroke-width': 3, transform: 'rotate(-90 120 98)' }, lines), L.crest[0] + 300, L.crest[1] - 200);
    const atC = (deg, r) => [120 + Math.cos(deg * Math.PI / 180) * r, 98 + Math.sin(deg * Math.PI / 180) * r];
    [90, 210, 330].forEach(d => { const [a, b] = atC(d, 12), [c, e] = atC(d, 56); drawLine(svgEl('path', { d: `M${a.toFixed(1)} ${b.toFixed(1)} L${c.toFixed(1)} ${e.toFixed(1)}`, 'stroke-width': 2.4 }, lines), L.crest[0] + 600, 400); });
    // the medallions light in a run round the roundel: falcon at the top, then the dolphin, then the lion
    const order = { falcon: 0, dolphin: 1, lion: 2 }, lit = name => L.medal + order[name] * L.run;
    [['falcon', -90], ['lion', 150], ['dolphin', 30]].forEach(([name, deg]) => {
      const [x, y] = atC(deg, 31), g = pin(svgEl('g', { opacity: 0 }, crest));
      svgEl('circle', { cx: 0, cy: 0, r: 21, fill: LV_COL[name], stroke: '#fff6dc', 'stroke-width': 2 }, g);
      if (name === 'falcon') svgEl('path', { d: LV_ICON_FALCON, fill: '#fff6dc' }, g);
      else if (name === 'dolphin') svgEl('path', { d: LV_ICON_DOLPHIN, fill: '#fff6dc' }, g);
      else { svgEl('path', { d: LV_MANE, transform: 'translate(-18 8) scale(.78)', fill: '#fff6dc' }, g); svgEl('circle', { cx: 0, cy: 1, r: 8.5, fill: LV_COL.lion }, g); }
      const t0 = lit(name);
      keep(g.animate([{ transform: T(x, y, 0.2), opacity: 0 }, { transform: T(x, y, 1.35), opacity: 1, offset: 260 / (end - t0) }, { transform: T(x, y, 1), opacity: 1, offset: 520 / (end - t0) },
        { transform: T(x, y, 1), opacity: 1, offset: (L.hold - t0) / (end - t0) }, { transform: T(x, y, 1), opacity: 0 }], { duration: end - t0, delay: t0, easing: 'ease-out', fill: 'both' }));
      const flash = pin(svgEl('circle', { cx: 0, cy: 0, r: 21, fill: 'none', stroke: '#ffffff', 'stroke-width': 3, opacity: 0 }, crest));
      keep(flash.animate([{ transform: T(x, y, 1), opacity: 0.9 }, { transform: T(x, y, 2.2), opacity: 0 }], { duration: 600, delay: t0 + 60, easing: 'ease-out' }));
    });

    // 3. Plan becomes the robot: a band sweeps down the robot's own shape, scan line first, blueprint, then a shine
    const top = 36, bot = 524, BAND = 640;
    const sil = svgEl('mask', { id: uid + '-sil', maskUnits: 'userSpaceOnUse', x: vb.x, y: 0, width: vb.width, height: vb.height }, defs);
    const silG = svgEl('g', { fill: '#fff', stroke: '#fff' }, sil);
    (robot.querySelectorAll ? Array.from(robot.querySelectorAll('[data-part-number]')) : []).forEach(p => {
      if (p.closest && p.closest('mask')) return;
      const c = p.cloneNode(true);
      [c, ...Array.from(c.querySelectorAll ? c.querySelectorAll('*') : [])].forEach(n => {
        n.removeAttribute('id'); n.removeAttribute('filter'); n.removeAttribute('style');
        const f = n.getAttribute('fill'), s = n.getAttribute('stroke');
        if (f && f !== 'none') n.setAttribute('fill', '#fff');
        if (s && s !== 'none') n.setAttribute('stroke', '#fff');
      });
      silG.appendChild(c);
    });
    const plan = svgEl('g', { mask: `url(#${uid}-sil)` }, front);
    const bandFill = linear(defs, '-band', [[0, '#ffffff', 0], [0.15, '#ffffff', 0], [0.19, '#ffffff', 0.95], [0.23, '#bfe6ff', 0.55], [0.27, '#2f86ff', 0.6],
      [0.95, '#2f86ff', 0.5], [0.985, '#b8f0ff', 1], [1, '#b8f0ff', 0]]);
    const sweep = (node) => keep(pin(node).animate([{ transform: T(0, top - BAND) }, { transform: T(0, bot) }], { duration: L.scan, easing: 'cubic-bezier(.45,.05,.55,.95)', fill: 'both' }));
    sweep(svgEl('rect', { x: vb.x, y: 0, width: vb.width, height: BAND, fill: bandFill }, plan));
    // the grid shows only inside the blue part of the band (a second mask moving with it)
    const gridMask = svgEl('mask', { id: uid + '-grid', maskUnits: 'userSpaceOnUse', x: vb.x, y: -BAND, width: vb.width, height: vb.height + 2 * BAND }, defs);
    sweep(svgEl('rect', { x: vb.x, y: 0, width: vb.width, height: BAND, fill: linear(defs, '-gridband', [[0, '#fff', 0], [0.26, '#fff', 0], [0.3, '#fff', 1], [0.95, '#fff', 1], [0.98, '#fff', 0]]) }, gridMask));
    const pat = svgEl('pattern', { id: uid + '-pat', width: 10, height: 10, patternUnits: 'userSpaceOnUse' }, defs);
    svgEl('path', { d: 'M10 0 H0 V10', fill: 'none', stroke: '#d9f1ff', 'stroke-width': 0.6 }, pat);
    svgEl('rect', { x: vb.x, y: 0, width: vb.width, height: vb.height, fill: `url(#${uid}-pat)`, mask: `url(#${uid}-grid)`, opacity: 0.9 }, plan);

    // 4. The falcon perches on the head, the lion sits by the left foot, the dolphin leaps into a ring by the right foot
    const beastShade = shadow(defs, '-shade', 4, 3, 0.45);
    const perchK = 1, perch = { x: 200, y: 50 - LVF_GRIP * perchK + 1 };
    const hf = hand && hand.falcon, f0 = toUnits(hf) || { x: 300, y: -70 }, k0 = hf ? clamp(hf.k / unit, 0.5, 2) : 1;
    const outer = pin(svgEl('g', {}, front));
    const { g: falcon, wings } = lvFalconArt(pin(svgEl('g', {}, outer)), defs, uid, shadow(defs, '-falcon', 5, 3.5, 0.5));
    pin(falcon);
    const fc = { x: Math.max(f0.x, perch.x) + 70, y: Math.min(f0.y, perch.y) - 90 }, fFrames = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24, p = bez(f0, fc, perch, ease(u)), q = bez(f0, fc, perch, ease(Math.min(1, u + 0.04)));
      fFrames.push({ transform: T(p.x, p.y, k0 + (perchK - k0) * u, clamp((q.x - p.x) * 2.2, -18, 18) * (1 - u)), offset: u });
    }
    keep(falcon.animate(fFrames, { duration: L.fly, easing: 'linear', fill: 'both' }));
    const beats = Math.floor(L.fly / 190);
    wings.forEach(w => {
      pin(w.w);
      keep(w.w.animate([{ transform: T(0, 0, 1, -30, 0.95) }, { transform: T(0, 0, 1, 26, 0.8) }], { duration: 190, iterations: beats, direction: 'alternate', easing: 'ease-in-out' }));
      // folded at the side once it perches; it spreads its wings once when its medallion lights
      keep(w.w.animate([{ transform: T(0, 0, 1, -10, 0.95) }, { transform: T(0, 0, 0.5, 64, 0.9) }], { duration: 420, delay: beats * 190, easing: 'ease-out', fill: 'forwards' }));
      keep(w.w.animate([{ transform: T(0, 0, 0.5, 64, 0.9) }, { transform: T(0, 0, 1.05, -24, 1), offset: 0.3 }, { transform: T(0, 0, 1, 10, 0.9), offset: 0.55 },
        { transform: T(0, 0, 1.05, -18, 1), offset: 0.75 }, { transform: T(0, 0, 0.5, 64, 0.9) }], { duration: 900, delay: lit('falcon'), easing: 'ease-in-out' }));
      // and spreads them to take off at the end
      keep(w.w.animate([{ transform: T(0, 0, 0.5, 64, 0.9) }, { transform: T(0, 0, 1, -30, 0.95), offset: 0.2 }, { transform: T(0, 0, 1, 26, 0.8), offset: 0.4 },
        { transform: T(0, 0, 1, -30, 0.95), offset: 0.6 }, { transform: T(0, 0, 1, 26, 0.8), offset: 0.8 }, { transform: T(0, 0, 1, -30, 0.95) }],
        { duration: L.out, delay: L.hold, easing: 'linear', fill: 'forwards' }));
    });
    keep(outer.animate([{ transform: T(0, 0), opacity: 1 }, { transform: T(40, -180), opacity: 0 }], { duration: L.out, delay: L.hold, easing: 'ease-in', fill: 'forwards' }));

    const beast = (name, shapes, from, to, s1, face1, hops, t0, dur) => {
      const h = hand && hand[name], p0 = toUnits(h) || from, s0 = h ? clamp(h.s / unit, 0.3, 1.6) : s1, f0 = h ? h.face : -face1;
      const wrap = pin(svgEl('g', {}, front)), g = pin(svgEl('g', { filter: beastShade }, wrap));
      shapes.forEach(([d, fill, edge]) => svgEl('path', { d, fill, stroke: edge, 'stroke-width': 2.2, 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke' }, g));
      const fr = [], n = 30;
      for (let i = 0; i <= n; i++) {
        const u = i / n, e = ease(u), x = p0.x + (to.x - p0.x) * e;
        const arc = Math.abs(Math.sin(u * Math.PI * hops)) * (name === 'lion' ? 26 : 60) * (1 - u * 0.4);
        const y = p0.y + (to.y - p0.y) * e - arc, s = s0 + (s1 - s0) * u;
        const face = u < 0.85 ? (Math.sign(to.x - p0.x) || face1) : face1;
        const tilt = name === 'dolphin' ? (u < 0.9 ? -Math.cos(u * Math.PI * hops) * 30 * Math.sign(to.x - p0.x || 1) : -25 * face1) : Math.sin(u * Math.PI * hops * 2) * 6;
        fr.push({ transform: T(x, y, s * face, tilt, s), offset: u });
      }
      fr[0].transform = T(p0.x, p0.y, s0 * (f0 || face1), 0, s0);
      keep(g.animate(fr, { duration: dur, delay: t0, easing: 'linear', fill: 'both' }));
      return { wrap, g, to, s1, face1 };
    };
    const lion = beast('lion', [[LV_MANE, '#d9820f', '#7a5a10'], [LV_LION, LV_COL.lion, '#7a5a10']], { x: -60, y: 470 }, { x: 108, y: 490 - 16 * 0.85 }, 0.85, 1, 4, L.beasts[0], L.beasts[1]);
    const dolphin = beast('dolphin', [[LV_DOLPHIN, LV_COL.dolphin, '#d6ebff']], { x: 460, y: 460 }, { x: 296, y: 468 }, 0.8, -1, 2, L.beasts[0] + 150, L.beasts[1]);
    // the dolphin's ring of light on the floor, rippling
    const ring = svgEl('g', {}, front);
    front.insertBefore(ring, dolphin.wrap);
    [0, 1, 2].forEach(k => {
      const e = pin(svgEl('ellipse', { cx: 0, cy: 0, rx: 30, ry: 7, fill: k ? 'none' : '#5cc0f2', 'fill-opacity': 0.35, stroke: '#bff0ff', 'stroke-width': k ? 1.4 : 2, opacity: 0 }, ring));
      const ringEnd = L.dive + 1500;
      if (!k) keep(e.animate([{ transform: T(296, 490, 0.2), opacity: 0 }, { transform: T(296, 490, 1), opacity: 1, offset: 400 / (ringEnd - L.ring) },
        { transform: T(296, 490, 1), opacity: 1, offset: (L.dive + 820 - L.ring) / (ringEnd - L.ring) }, { transform: T(296, 490, 1.5, 0, 1.8), opacity: 1, offset: (L.dive + 950 - L.ring) / (ringEnd - L.ring) },
        { transform: T(296, 490, 0.1), opacity: 0 }], { duration: ringEnd - L.ring, delay: L.ring, easing: 'ease-in-out', fill: 'both' }));
      else keep(e.animate([{ transform: T(296, 490, 1), opacity: 0.9 }, { transform: T(296, 490, 2.2), opacity: 0 }], { duration: 1200, delay: L.ring + 400 + k * 500, iterations: 3, easing: 'ease-out' }));
    });
    // each beast answers as its medallion lights: the lion roars, the dolphin hops in its ring
    const { x: lx, y: ly } = lion.to, { x: dx, y: dy } = dolphin.to;
    keep(lion.g.animate([{ transform: T(lx, ly, 0.85, 0, 0.85) }, { transform: T(lx, ly, 0.78, 4, 0.92), offset: 0.2 }, { transform: T(lx, ly, 1.05, -8, 1.0), offset: 0.45 },
      { transform: T(lx, ly, 1.0, 5, 0.97), offset: 0.65 }, { transform: T(lx, ly, 0.85, 0, 0.85) }], { duration: 800, delay: lit('lion'), easing: 'ease-out' }));
    const roar = pin(svgEl('path', { d: 'M0 -14 Q10 0 0 14 M8 -22 Q22 0 8 22', fill: 'none', stroke: '#ffe58a', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, front));
    keep(roar.animate([{ transform: T(lx + 32, ly - 8, 0.6), opacity: 0 }, { transform: T(lx + 40, ly - 8, 1), opacity: 1, offset: 0.3 }, { transform: T(lx + 58, ly - 8, 1.5), opacity: 0 }],
      { duration: 700, delay: lit('lion') + 200, easing: 'ease-out', fill: 'both' }));
    keep(dolphin.g.animate([{ transform: T(dx, dy, -0.8, 25, 0.8) }, { transform: T(dx - 6, dy - 40, -0.8, -10, 0.8), offset: 0.45 }, { transform: T(dx - 10, dy - 30, -0.8, -40, 0.8), offset: 0.65 },
      { transform: T(dx, dy, -0.8, 25, 0.8) }], { duration: 900, delay: lit('dolphin'), easing: 'ease-in-out' }));

    // they leave on their own: the lion turns and bounds off past the left edge, the dolphin leaps once and dives
    // into its ring of light, which flares and closes behind it
    {
      const fr = [{ transform: T(lx, ly, 0.85, 0, 0.85), offset: 0 }, { transform: T(lx + 3, ly + 3, -0.85, 5, 0.74), offset: 0.16 }];
      const gone = vb.x - 90, hops = 3;
      for (let i = 1; i <= 24; i++) {
        const u = i / 24, x = lx + (gone - lx) * (u * u * 0.35 + u * 0.65), y = ly - Math.abs(Math.sin(u * Math.PI * hops)) * 30;
        fr.push({ transform: T(x, y, -0.85, -Math.cos(u * Math.PI * hops * 2) * 8, 0.85), offset: 0.16 + 0.84 * u });
      }
      keep(lion.g.animate(fr, { duration: 1500, delay: L.hold - 200, easing: 'linear', fill: 'forwards' }));
    }
    const clip = svgEl('clipPath', { id: uid + '-floor', clipPathUnits: 'userSpaceOnUse' }, defs);
    svgEl('rect', { x: vb.x - 200, y: -1000, width: vb.width + 400, height: 1000 + 492 }, clip);
    dolphin.wrap.setAttribute('clip-path', `url(#${uid}-floor)`);
    keep(dolphin.g.animate([{ transform: T(dx, dy, -0.8, 25, 0.8) }, { transform: T(dx + 4, dy + 4, -0.8, 30, 0.72), offset: 0.14 },
      { transform: T(dx - 14, dy - 70, -0.8, 5, 0.8), offset: 0.42 }, { transform: T(dx - 18, dy - 82, -0.8, -25, 0.8), offset: 0.52 },
      { transform: T(dx - 8, dy - 40, -0.8, -70, 0.8), offset: 0.7 }, { transform: T(296, 486, -0.8, -88, 0.8), offset: 0.84 },
      { transform: T(296, 540, -0.8, -90, 0.8) }], { duration: 1100, delay: L.dive, easing: 'ease-in-out', fill: 'forwards' }));
    // the splash as it goes in
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.32, drop = pin(svgEl('circle', { cx: 0, cy: 0, r: 2.6 - Math.abs(i - 3) * 0.3, fill: '#d6f1ff', opacity: 0 }, front));
      keep(drop.animate([{ transform: T(296, 488), opacity: 1 }, { transform: T(296 + Math.cos(a) * 26, 488 + Math.sin(a) * 34), opacity: 1, offset: 0.5 },
        { transform: T(296 + Math.cos(a) * 38, 494), opacity: 0 }], { duration: 650, delay: L.dive + 900, easing: 'ease-out' }));
    }

    return Promise.allSettled(anims.map(a => a.finished)).then(() => { back.remove(); front.remove(); });
  }

  // Maskman flight (Axel, 2026-12-11: "Rides a petal" + "Brush stroke of aura" + "Flame of five colours" together).
  // A stroke of aura is painted from the bench to the robot like one sweep of a brush, its colour running through
  // the five members' colours along its length; the part rides it on a lotus petal, wrapped in a flame of aura that
  // shifts through the same five colours as it goes. The part flies the shared arc; the stroke is drawn on that arc,
  // a little ahead of it. path() hands no hops back: it only records the two ends so the trail can draw the arc.
  let mmEnds = null;
  function mmRecordEnds({ start, slot }) { mmEnds = { start, slot }; return []; }
  function mmMix(a, b, t) {
    const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }
  const MM_FLAME = ['#e5383b', '#4a4a5c', '#2f7fe0', '#f2c230', '#ff7ab8'];   // the black member's flame a little lighter, to read on the dark page
  function mmFlameAt(t) {                                                    // t 0-1 along the flight: red, black, blue, yellow, pink
    const x = Math.max(0, Math.min(1, t)) * 4, i = Math.min(3, Math.floor(x));
    return mmMix(MM_FLAME[i], MM_FLAME[i + 1], x - i);
  }
  function mmTrail({ overlay, pieces, stage, duration }) {
    const ends = mmEnds; mmEnds = null;
    const group = svgEl('g', { 'aria-hidden': 'true' });
    overlay.insertBefore(group, pieces[0] || null);
    const anims = [];
    let brush = null;
    if (ends) {
      // the same arc the part flies (robot/part-install.js): control point above the middle, raised by a third of the distance
      const { start: s, slot: e } = ends, x0 = s.x - e.x, y0 = s.y + 14 - e.y;
      const cx = e.x + x0 / 2, cy = e.y + Math.min(s.y - e.y, 0) - Math.max(50, Math.hypot(x0, y0) * 0.35);
      const d = `M${s.x.toFixed(1)} ${s.y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${e.x.toFixed(1)} ${(e.y - 6).toFixed(1)}`;
      const id = 'mm-stroke-' + Math.random().toString(36).slice(2, 8);
      const grad = svgEl('linearGradient', { id, gradientUnits: 'userSpaceOnUse', x1: s.x, y1: s.y, x2: e.x, y2: e.y }, svgEl('defs', {}, group));
      MM_FLAME.forEach((c, i) => svgEl('stop', { offset: i / 4, 'stop-color': c }, grad));
      brush = svgEl('g', { fill: 'none', 'stroke-linecap': 'round' }, group);
      // a broad wash, the main stroke, and three bristle lines along it, each a little offset, like one sweep of a brush
      const lines = [[`url(#${id})`, 26, 0.28, 0, 0], [`url(#${id})`, 12, 0.85, 0, 0], ['#fff4dc', 2.5, 0.8, 0, 0], ['#fff4dc', 1.2, 0.55, 4, -3], [`url(#${id})`, 1.6, 0.9, -5, 4]];
      lines.forEach(([stroke, w, op, dx, dy], i) => {
        const p = svgEl('path', { d, stroke, 'stroke-width': w, opacity: op, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1,
          transform: `translate(${dx} ${dy})` }, brush);
        // painted ahead of the part: the whole stroke is down before the part is halfway
        anims.push(p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: duration * 0.42, delay: i * 40, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' }));
      });
    }
    // under each piece a lotus petal, cupped like a small boat; behind it the flame
    const riders = pieces.map(piece => {
      const g = svgEl('g', {}, group);
      const flame = svgEl('g', {}, g);
      const outer = svgEl('path', { 'stroke-width': 1.6, 'stroke-linejoin': 'round', 'fill-opacity': 0.55 }, flame);
      const core = svgEl('path', { fill: '#fff6e2', opacity: 0.5 }, flame);
      const petal = svgEl('path', { fill: '#f7cbd8', stroke: '#fff7f2', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, g);
      const vein = svgEl('path', { fill: 'none', stroke: '#c9708c', 'stroke-width': 1, opacity: 0.8 }, g);
      return { piece, g, outer, core, petal, vein, last: null };
    });
    // a still animation as the clock, so the colour keeps pace with the flight when the page slows animations down
    const clock = group.animate([{ opacity: 1 }, { opacity: 1 }], { duration });
    anims.push(clock);
    let raf = 0, alive = true;
    (function frame() {
      if (!alive) return;
      const ms = Number(clock.currentTime) || 0;
      const o = stage.getBoundingClientRect(), t = Math.min(1, ms / duration), col = mmFlameAt(t);
      riders.forEach((r, i) => {
        // a paired part flies as two copies of the whole part, each clipped to its own half (left, then right),
        // so the box is the whole pair's: the petal goes under the half that shows
        // (Axel, 2026-12-11: the right hand drifted off its flame) so the flame follows the hand's own centre,
        // mapped from the robot's units through the piece's current transform, not a share of the box
        const b = r.piece.getBoundingClientRect(), pair = riders.length === 2, units = r.piece.firstElementChild;
        const m = pair && units && units.getScreenCTM ? units.getScreenCTM() : null;
        let x, y, w;
        if (m) {
          const [hx, hy] = MM_HAND[i ? 1 : 0], sc = Math.hypot(m.a, m.b);
          x = m.a * hx + m.c * hy + m.e - o.left; y = m.b * hx + m.d * hy + m.f - o.top;
          w = Math.max(18, Math.min(64, 40 * sc));
        } else {
          const bw = pair ? b.width / 2 : b.width;
          x = b.left - o.left + (pair ? bw * (i ? 1.5 : 0.5) : bw / 2); y = b.top - o.top + b.height / 2;
          w = Math.max(18, Math.min(64, Math.max(bw, b.height)));
        }
        // the petal tilts with the way the part is going, and rocks a little like a leaf on the air
        let tilt = 0;
        if (r.last) tilt = Math.max(-25, Math.min(25, Math.atan2(y - r.last[1], x - r.last[0]) * 180 / Math.PI * (x < r.last[0] ? -1 : 1) * 0.35));
        r.last = [x, y];
        tilt += Math.sin(ms / 260) * 6;
        const pw = w * 0.75, ph = w * 0.32, py = w / 2 + 2;
        r.g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${tilt.toFixed(1)})`);
        r.petal.setAttribute('d', `M${-pw} ${py - ph * 0.6} Q${-pw * 0.55} ${py + ph} 0 ${py + ph} Q${pw * 0.55} ${py + ph} ${pw} ${py - ph * 0.6} Q${pw * 0.4} ${py + ph * 0.1} 0 ${py + ph * 0.25} Q${-pw * 0.4} ${py + ph * 0.1} ${-pw} ${py - ph * 0.6} Z`);
        r.vein.setAttribute('d', `M${-pw * 0.55} ${py + ph * 0.45} Q0 ${py + ph * 0.85} ${pw * 0.55} ${py + ph * 0.45}`);
        // the flame: one outline with three tongues, flickering, rising from the petal round the part
        // (Axel, 2026-12-11: the fire in the hands bigger) wide and tall enough to wrap the whole hand
        const f = 1 + Math.sin(ms / 90) * 0.08, fw = w * 0.8, top = -w * 1.35 * f;
        r.outer.setAttribute('d', `M${-fw} ${py} Q${-fw * 1.15} ${-w * 0.2} ${-fw * 0.6} ${top * 0.72} Q${-fw * 0.45} ${-w * 0.15} ${-fw * 0.15} ${top * 0.55} Q${-fw * 0.1} ${top * 0.8} 0 ${top} Q${fw * 0.1} ${top * 0.8} ${fw * 0.15} ${top * 0.55} Q${fw * 0.45} ${-w * 0.15} ${fw * 0.6} ${top * 0.72} Q${fw * 1.15} ${-w * 0.2} ${fw} ${py} Z`);
        r.outer.setAttribute('fill', col);
        r.outer.setAttribute('stroke', mmMix(col, '#ffffff', 0.55));
        r.core.setAttribute('d', `M${-fw * 0.45} ${py} Q${-fw * 0.5} ${-w * 0.1} 0 ${top * 0.6} Q${fw * 0.5} ${-w * 0.1} ${fw * 0.45} ${py} Z`);
      });
      raf = requestAnimationFrame(frame);
    })();
    return () => {
      alive = false; cancelAnimationFrame(raf); clock.cancel();
      // the part has landed: petal and flame go at once, the stroke fades from the bench end to the robot
      riders.forEach(r => r.g.remove());
      if (brush) brush.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease-out', fill: 'forwards' }).finished
        .then(() => group.remove(), () => group.remove());
      else group.remove();
    };
  }


  // Maskman landing (Axel, 2026-12-11: "Flame sinks in" + "Palm print of aura" + "Fist and palm salute", in that order).
  // The flame the hands flew in soaks into the metal one colour after another and leaves a faint aura edge that
  // breathes once; the hands push and press a palm print of light in the five colours into the air in front of them;
  // then the forearms come up and the hands meet in front of the chest, one closed in a fist and the other open over
  // it, held, before the arms go back down. Robot units throughout (the bay's 400 x 560 drawing).
  const MML = { sink: 0, sinkGap: 170, sinkMs: 700, edge: 900, push: 1800, print: 1950, raise: 3700, raiseMs: 1000, fold: 4200,
    meet: 4700, unfold: 6300, lower: 6500, lowerMs: 1000, end: 7700 };
  const MM_HAND = [[113, 318], [287, 318]];                 // centres of the two hands, screen-left then screen-right
  const MM_ELBOW = [[112, 230], [288, 230]];
  const MM_SALUTE = 112;                                     // degrees each forearm turns to bring the hands to the middle
  const MM_PALM = 'M-11 -2 Q-12 -14 -4 -16 L6 -16 Q12 -14 12 -4 L12 8 Q12 16 4 17 L-6 17 Q-12 15 -11 8 Z'
    + ' M-9 -14 L-9 -30 Q-7 -33 -5 -30 L-5 -15 M-3 -16 L-3 -35 Q-1 -38 1 -35 L1 -16 M3 -16 L3 -33 Q5 -36 7 -33 L7 -15 M8 -12 L9 -25 Q11 -28 13 -25 L12 -8'
    + ' M12 2 L19 -6 Q22 -8 23 -5 L14 9';                     // an open palm, fingers up, about 36 units high
  function mmPose(robot) {
    // copies of the arm frame and the hands, split at the elbow and down the middle, so the forearms can turn;
    // the real parts are hidden while the copies move and shown again at the end
    const arm = robot.querySelector('[data-part-number="7"]'), hand = robot.querySelector('[data-part-number="8"]');
    if (!arm || !hand || arm === hand) return null;
    const g = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, robot);
    const defs = svgEl('defs', {}, g), id = 'mm-pose-' + Math.random().toString(36).slice(2, 8);
    const clip = (name, d) => { svgEl('path', { d }, svgEl('clipPath', { id: id + name, clipPathUnits: 'userSpaceOnUse' }, defs)); return `url(#${id + name})`; };
    const copy = (node, clipUrl, parent) => {
      const c = node.cloneNode(true);
      c.removeAttribute('id'); c.removeAttribute('data-part-number'); c.removeAttribute('data-part'); c.removeAttribute('style');
      return svgEl('g', { 'clip-path': clipUrl }, parent).appendChild(c), c;
    };
    const turn = (node, [x, y]) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = `${x}px ${y}px`; return node; };
    const sides = [0, 1].map(i => {
      const x0 = i ? 200 : -999, x1 = i ? 1399 : 200;
      copy(arm, clip('u' + i, `M${x0} -999 H${x1} V226 H${x0} Z`), g);
      const fore = turn(svgEl('g', {}, g), MM_ELBOW[i]);
      copy(arm, clip('f' + i, `M${x0} 226 H${x1} V1599 H${x0} Z`), fore);
      const handG = turn(svgEl('g', {}, fore), MM_HAND[i]);
      copy(hand, clip('p' + i, `M${x0} -999 H${x1} V314 H${x0} Z`), handG);
      const fingers = turn(svgEl('g', {}, handG), [MM_HAND[i][0], 314]);
      copy(hand, clip('k' + i, `M${x0} 314 H${x1} V1599 H${x0} Z`), fingers);
      return { fore, hand: handG, fingers };
    });
    arm.style.opacity = '0'; hand.style.opacity = '0';
    return { g, sides, done() { arm.style.opacity = ''; hand.style.opacity = ''; g.remove(); } };
  }
  function mmLanding({ robot }) {
    const L = MML, anims = [];
    const pose = mmPose(robot);
    const layer = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, robot);
    const at = (node, x, y) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = '0px 0px'; return node; };
    const T = (x, y, s = 1, sy = s) => `translate(${x}px, ${y}px) scale(${s}, ${sy})`;
    // The hangar answers as the hands lock in (Axel, 2026-12-11: "Floor ring lights up" + "Lotus on the back wall"):
    // drawn in the bay behind the robot (the robot's svg sits in the bay's own 400 x 560 box, so the units match)
    const bay = robot.parentNode && robot.parentNode.namespaceURI === robot.namespaceURI ? robot.parentNode : null;
    const back = bay ? svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }) : svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' }, robot);
    if (bay) bay.insertBefore(back, robot); else if (robot.firstChild !== back) robot.insertBefore(back, robot.firstChild);
    // a giant lotus of light opens on the back wall, one petal per member as in the click (red straight up, black and
    // blue either side, yellow and pink lowest), glows behind the robot, flares when the hands meet, and fades as the arms go down
    // big enough to reach past the shoulders and out to the trusses, so it reads around the robot and not only between its legs
    const MM_LOTUS = [[0, 330, 92], [-27, 305, 88], [27, 305, 88], [-54, 245, 82], [54, 245, 82]], LB = 384;
    // a soft disc of light behind the lotus, so the wall itself seems to glow
    const halo = at(svgEl('circle', { cx: 0, cy: 0, r: 190, fill: '#fff2cc' }, back), 200, 250);
    anims.push(halo.animate([{ transform: T(200, 250, 0.3), opacity: 0 }, { transform: T(200, 250, 1), opacity: 0.16, offset: 0.12 },
      { transform: T(200, 250, 1), opacity: 0.1, offset: (L.meet - 60) / L.end }, { transform: T(200, 250, 1.08), opacity: 0.22, offset: (L.meet + 200) / L.end },
      { transform: T(200, 250, 1), opacity: 0.1, offset: L.lower / L.end }, { transform: T(200, 250, 1), opacity: 0 }], { duration: L.end, easing: 'ease-in-out', fill: 'both' }));
    MM_FLAME.forEach((colour, k) => {
      const [ang, h, w] = MM_LOTUS[k], t0 = 120 + k * 150;
      const g = at(svgEl('g', {}, back), 200, LB);
      svgEl('path', { d: `M0 0 Q${-w} ${-h * 0.42} 0 ${-h} Q${w} ${-h * 0.42} 0 0 Z`, transform: `rotate(${ang})`,
        fill: colour === '#4a4a5c' ? '#6a6a80' : colour, 'fill-opacity': 0.42, stroke: mmMix(colour, '#ffffff', 0.5), 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, g);
      svgEl('path', { d: `M0 -12 Q${w * 0.18} ${-h * 0.5} 0 ${-h * 0.88}`, transform: `rotate(${ang})`, fill: 'none', stroke: '#fff4dc', 'stroke-width': 1.6, opacity: 0.6 }, g);
      const o = x => x / L.end;
      anims.push(g.animate([{ transform: T(200, LB, 0.2, 0.05), opacity: 0 }, { transform: T(200, LB, 0.2, 0.05), opacity: 0, offset: o(t0) },
        { transform: T(200, LB, 1.08), opacity: 0.95, offset: o(t0 + 520) }, { transform: T(200, LB, 1), opacity: 0.6, offset: o(t0 + 1100) },
        { transform: T(200, LB, 1), opacity: 0.6, offset: o(L.meet - 60) }, { transform: T(200, LB, 1.06), opacity: 0.95, offset: o(L.meet + 200) },
        { transform: T(200, LB, 1), opacity: 0.55, offset: o(L.meet + 900) }, { transform: T(200, LB, 1), opacity: 0.55, offset: o(L.lower) },
        { transform: T(200, LB, 1.03), opacity: 0 }], { duration: L.end, easing: 'ease-in-out', fill: 'both' }));
    });
    // the floor ring lights up in the five colours, one ring inside the next, and a ring of aura flame runs out across the floor
    MM_FLAME.forEach((colour, k) => {
      const rx = 104 + k * 9, ring = svgEl('ellipse', { cx: 200, cy: 532, rx, ry: rx * 0.13, fill: 'none',
        stroke: colour === '#4a4a5c' ? '#8a8aa0' : colour, 'stroke-width': 3.2 }, back);
      anims.push(ring.animate([{ opacity: 0 }, { opacity: 0, offset: k * 0.05 }, { opacity: 1, offset: k * 0.05 + 0.1 }, { opacity: 0.7, offset: 0.55 }, { opacity: 0 }],
        { duration: 2600, easing: 'ease-out', fill: 'both' }));
    });
    const pool = svgEl('ellipse', { cx: 200, cy: 532, rx: 150, ry: 24, fill: '#fff4dc' }, back);
    anims.push(pool.animate([{ opacity: 0 }, { opacity: 0.3, offset: 0.15 }, { opacity: 0 }], { duration: 1800, easing: 'ease-out', fill: 'both' }));
    for (let wave = 0; wave < 2; wave++) {
      const fire = at(svgEl('g', {}, back), 200, 532);
      for (let j = 0; j < 24; j++) {
        const a = j / 24 * Math.PI * 2, x = Math.cos(a) * 118, y = Math.sin(a) * 15, c = MM_FLAME[j % 5], h = 16 + (j % 3) * 5;
        svgEl('path', { d: `M${(x - 6).toFixed(1)} ${y.toFixed(1)} Q${(x - 5).toFixed(1)} ${(y - h * 0.6).toFixed(1)} ${x.toFixed(1)} ${(y - h).toFixed(1)} Q${(x + 5).toFixed(1)} ${(y - h * 0.6).toFixed(1)} ${(x + 6).toFixed(1)} ${y.toFixed(1)} Z`,
          fill: c === '#4a4a5c' ? '#6a6a80' : c, 'fill-opacity': 0.8, stroke: mmMix(c, '#ffffff', 0.55), 'stroke-width': 1 }, fire);
      }
      const d0 = 150 + wave * 650;
      anims.push(fire.animate([{ transform: T(200, 532, 0.85), opacity: 0 }, { transform: T(200, 532, 0.85), opacity: 0, offset: d0 / (d0 + 1700) },
        { transform: T(200, 532, 1.1), opacity: 1, offset: (d0 + 250) / (d0 + 1700) }, { transform: T(200, 532, 2.6, 2.2), opacity: 0 }],
        { duration: d0 + 1700, easing: 'cubic-bezier(.25,.6,.4,1)', fill: 'both' }));
    }
    // the ceiling lamps flare (Axel, 2026-12-11): a surge with a flicker as the hands lock in, a beam of light down
    // over the robot that dims, and a second flare when the hands meet in the salute
    [-100, 120, 280, 500].forEach((lx, n) => {
      const beam = svgEl('path', { d: `M${lx - 26} 31 L${lx + 26} 31 L${lx + 96} 490 L${lx - 96} 490 Z`, fill: '#ffe7b0' }, back);
      const bulb = svgEl('rect', { x: lx - 36, y: 17, width: 72, height: 19, rx: 7, fill: '#fff8e6' }, back);
      const o = x => x / L.end;
      const surge = [{ opacity: 0 }, { opacity: 0, offset: o(60 + n * 40) }, { opacity: 1, offset: o(140 + n * 40) }, { opacity: 0.35, offset: o(240 + n * 40) },
        { opacity: 1, offset: o(330 + n * 40) }, { opacity: 0.5, offset: o(1400) }, { opacity: 0.3, offset: o(L.meet - 80) }, { opacity: 1, offset: o(L.meet + 120) },
        { opacity: 0.3, offset: o(L.meet + 1100) }, { opacity: 0.3, offset: o(L.lower) }, { opacity: 0 }];
      anims.push(bulb.animate(surge, { duration: L.end, easing: 'ease-out', fill: 'both' }));
      anims.push(beam.animate(surge.map(k => Object.assign({}, k, { opacity: k.opacity * 0.26 })), { duration: L.end, easing: 'ease-out', fill: 'both' }));
    });
    MM_HAND.forEach(([hx, hy], i) => {
      const side = pose ? pose.sides[i] : null;
      const home = side ? side.hand : layer;
      // the flame soaks in: five tongues, one per member, each sinking into the hand after the one before
      MM_FLAME.forEach((colour, k) => {
        // (Axel, 2026-12-11: bigger, and the pink one on top was too small) all five nearly the same size, red a little the biggest
        const w = 26 - k, h = 66 - k * 3;
        const tongue = at(svgEl('path', { d: `M${-w} 0 Q${-w * 1.1} ${-h * 0.45} ${-w * 0.35} ${-h * 0.7} Q0 ${-h * 1.05} ${w * 0.35} ${-h * 0.7} Q${w * 1.1} ${-h * 0.45} ${w} 0 Q0 ${h * 0.18} ${-w} 0 Z`,
          fill: colour, stroke: mmMix(colour, '#ffffff', 0.55), 'stroke-width': 1, 'fill-opacity': 0.75 }, home), hx, hy + 10);
        const t0 = L.sink + k * L.sinkGap;
        // every tongue is on the hand as it lands (the flame it flew in), and waits its turn to sink
        const span = t0 + L.sinkMs, from = t0 / span;
        anims.push(tongue.animate([{ transform: T(hx, hy + 10, 1, 1), opacity: 0.95 }, { transform: T(hx, hy + 10, 1, 1), opacity: 0.95, offset: from },
          { transform: T(hx, hy + 12, 0.9, 0.55), opacity: 0.9, offset: from + (1 - from) * 0.5 }, { transform: T(hx, hy + 14, 0.6, 0.02), opacity: 0 }],
          { duration: span, easing: 'cubic-bezier(.5,0,.7,1)', fill: 'both' }));
        // where it soaks in, the metal takes the colour for a moment
        const ink = at(svgEl('rect', { x: -15, y: -18, width: 30, height: 36, rx: 6, fill: colour }, home), hx, hy);
        anims.push(ink.animate([{ transform: T(hx, hy), opacity: 0 }, { transform: T(hx, hy), opacity: 0.42, offset: 0.3 }, { transform: T(hx, hy), opacity: 0 }],
          { duration: 600, delay: t0 + L.sinkMs * 0.6, easing: 'ease-out', fill: 'both' }));
      });
      // the flame comes back for the salute (Axel, 2026-12-11: "keep the flame as he salutes"): five tongues fanned
      // round each hand, lit as the arms come up, flickering, flaring as the hands meet, gone as the arms go down.
      // The holder turns against the forearm, so the tongues keep pointing up while the arm swings.
      if (side) {
        const a = i ? MM_SALUTE : -MM_SALUTE, from = L.raise - 250, life = L.lower + L.lowerMs - from;
        const R = r => `translate(${hx}px, ${hy}px) rotate(${r}deg)`;
        // behind the hand, so the fist and the open palm still read in front of the fire
        const holder = at(svgEl('g', {}, home), hx, hy);
        home.insertBefore(holder, home.firstChild);
        const turn = L.raise - from, up = turn + L.raiseMs, down = L.lower - from;
        anims.push(holder.animate([{ transform: R(0) }, { transform: R(0), offset: turn / life }, { transform: R(-a), offset: up / life },
          { transform: R(-a), offset: down / life }, { transform: R(0) }],
          { duration: life, delay: from, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'both' }));
        [[0, 0, 100], [1, -22, 86], [2, 22, 86], [3, -42, 70], [4, 42, 70]].forEach(([k, ang, h]) => {
          const colour = MM_FLAME[k], w = 19;
          const tongue = at(svgEl('path', { d: `M${-w} 0 Q${-w * 1.1} ${-h * 0.45} ${-w * 0.35} ${-h * 0.7} Q0 ${-h * 1.05} ${w * 0.35} ${-h * 0.7} Q${w * 1.1} ${-h * 0.45} ${w} 0 Q0 ${h * 0.18} ${-w} 0 Z`,
            fill: colour, stroke: mmMix(colour, '#ffffff', 0.55), 'stroke-width': 1, 'fill-opacity': 0.7 }, holder), 0, 0);
          const Tk = (sx, sy) => `translate(0px, 6px) rotate(${ang}deg) translate(0px, 8px) scale(${sx.toFixed(2)}, ${sy.toFixed(2)})`;
          const frames = [], steps = Math.round(life / 110);
          for (let n = 0; n <= steps; n++) {
            const t = n / steps, ms = t * life + from;
            const env = ms < from + 450 ? (ms - from) / 450 : ms > L.lower ? Math.max(0, 1 - (ms - L.lower) / 600) : 1;
            const flare = Math.max(0, 1 - Math.abs(ms - (L.meet + 100)) / 500) * 0.35;
            const flick = 1 + Math.sin(n * 1.9 + k * 1.3) * 0.12;
            frames.push({ transform: Tk(Math.max(0.05, env * (1 + flare)), Math.max(0.05, env * (flick + flare))), opacity: Math.min(1, env * 0.95), offset: t });
          }
          anims.push(tongue.animate(frames, { duration: life, delay: from, easing: 'linear', fill: 'both' }));
        });
      }
      // the aura edge that stays: one breath, in, out, and it rests faint until the salute is over
      const edge = at(svgEl('rect', { x: -17, y: -20, width: 34, height: 40, rx: 9, fill: 'none', stroke: '#fff1d6', 'stroke-width': 1.6 }, home), hx, hy);
      const life = L.end - L.edge;
      anims.push(edge.animate([{ transform: T(hx, hy, 0.9), opacity: 0 }, { transform: T(hx, hy, 1.12), opacity: 0.9, offset: 700 / life },
        { transform: T(hx, hy, 1), opacity: 0.35, offset: 1500 / life }, { transform: T(hx, hy, 1), opacity: 0.35, offset: (L.lower - L.edge) / life },
        { transform: T(hx, hy, 1), opacity: 0 }], { duration: life, delay: L.edge, easing: 'ease-in-out', fill: 'both' }));
      // the push: the hand thrusts forward (it grows a little, seen from the front) and presses the print into the air
      if (side) anims.push(side.hand.animate([{ transform: 'scale(1)' }, { transform: 'scale(.92)', offset: 0.3 }, { transform: 'scale(1.22)', offset: 0.45 },
        { transform: 'scale(1.22)', offset: 0.7 }, { transform: 'scale(1)' }], { duration: 900, delay: L.push, easing: 'ease-in-out', fill: 'both' }));
      // the print: a palm of light, and five outlines of it in the members' colours going out from it
      const flat = at(svgEl('path', { d: MM_PALM, fill: '#fff4dc', 'fill-rule': 'nonzero' }, layer), hx, hy);
      anims.push(flat.animate([{ transform: T(hx, hy, 0.8), opacity: 0 }, { transform: T(hx, hy, 1.3), opacity: 0.7, offset: 0.15 }, { transform: T(hx, hy, 2.2), opacity: 0 }],
        { duration: 1300, delay: L.print, easing: 'ease-out', fill: 'both' }));
      MM_FLAME.forEach((colour, k) => {
        const ring = at(svgEl('path', { d: MM_PALM, fill: 'none', stroke: colour, 'stroke-width': 2.2, 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke' }, layer), hx, hy);
        anims.push(ring.animate([{ transform: T(hx, hy, 1), opacity: 0 }, { transform: T(hx, hy, 1.4 + k * 0.25), opacity: 0.95, offset: 0.2 },
          { transform: T(hx, hy, 3 + k * 0.7), opacity: 0 }], { duration: 1600, delay: L.print + k * 90, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' }));
      });
    });
    if (pose) {
      // the salute: the forearms come up and the hands meet in front of the chest; the screen-left hand closes
      // into a fist and the other stays open, laid over it (drawn on top), held, then the arms go back down
      pose.sides.forEach(({ fore, fingers }, i) => {
        const a = i ? MM_SALUTE : -MM_SALUTE, life = L.lower + L.lowerMs - L.raise;
        anims.push(fore.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${a}deg)`, offset: L.raiseMs / life },
          { transform: `rotate(${a}deg)`, offset: (L.lower - L.raise) / life }, { transform: 'rotate(0deg)' }],
          { duration: life, delay: L.raise, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'both' }));
        if (!i) anims.push(fingers.animate([{ transform: 'scale(1, 1)' }, { transform: 'scale(1, .3)', offset: 500 / (L.unfold + 300 - L.fold) },
          { transform: 'scale(1, .3)', offset: (L.unfold - L.fold) / (L.unfold + 300 - L.fold) }, { transform: 'scale(1, 1)' }],
          { duration: L.unfold + 300 - L.fold, delay: L.fold, easing: 'ease-in-out', fill: 'both' }));
      });
      // where they meet, a ring in the five colours, one after another, and a small light
      const mx = 200, my = 197;
      const glow = at(svgEl('circle', { r: 16, fill: '#fff4dc' }, layer), mx, my);
      anims.push(glow.animate([{ transform: T(mx, my, 0.3), opacity: 0 }, { transform: T(mx, my, 1), opacity: 0.75, offset: 0.25 }, { transform: T(mx, my, 1.6), opacity: 0 }],
        { duration: 900, delay: L.meet, easing: 'ease-out', fill: 'both' }));
      MM_FLAME.forEach((colour, k) => {
        const ring = at(svgEl('circle', { r: 20, fill: 'none', stroke: colour, 'stroke-width': 2.4, 'vector-effect': 'non-scaling-stroke' }, layer), mx, my);
        anims.push(ring.animate([{ transform: T(mx, my, 0.4), opacity: 0 }, { transform: T(mx, my, 1.2), opacity: 0.95, offset: 0.15 }, { transform: T(mx, my, 5 + k), opacity: 0 }],
          { duration: 1500, delay: L.meet + 80 + k * 110, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' }));
      });
    }
    return Promise.allSettled(anims.map(x => x.finished)).then(() => { layer.remove(); back.remove(); if (pose) pose.done(); });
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
        [3, 6].forEach((b, bi) => {                               // two branches off it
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
    const baseY = 497, cid = 'cm-floor-' + Math.random().toString(36).slice(2, 8);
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
    const uid = Math.random().toString(36).slice(2, 8);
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
    const uid = Math.random().toString(36).slice(2, 8);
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

  // Flashman flight: warp jumps (Axel, 2026-12-11). He liked light speed's star field but said it felt like the
  // click going on, not like the flight, and liked how star hop moved the piece. So the stars now move with the part:
  // it makes three straight jumps (two waypoints, then the robot), and at every jump the whole field streaks away
  // from where the part is heading, the way stars stretch at a jump to light speed, then settles into dots again
  // while the part holds. The last jump throws the field off the page as the part docks.
  let fmWarp = null, fmJumps = null;

  // Cue: stars come out all over the page (the team colours among them), then brighten once together, the charge.
  async function lightspeedCue({ screen }) {
    const page = pageLayer();
    if (!page || !screen || !screen.slot) return;
    const vw = innerWidth, vh = innerHeight, stars = [], anims = [];
    for (let i = 0; i < 56; i++) {
      const team = i < 15, colour = team ? FM_TEAM[i % 5] : '#fff6dc';
      const x = Math.random() * vw, y = Math.random() * vh;
      const dot = svgEl('circle', { cx: 0, cy: 0, r: team ? 2.4 : 1.5, fill: colour, opacity: 0 }, page);
      dot.style.transformBox = 'view-box'; dot.style.transformOrigin = '0px 0px';
      dot.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      anims.push(dot.animate([{ opacity: 0 }, { opacity: 0.85 }], { duration: 300, delay: Math.random() * 420, fill: 'both' }));
      stars.push({ dot, x, y, colour, team });
    }
    fmWarp = { page, stars };
    await Promise.all(anims.map(a => a.finished.catch(() => {})));
    await Promise.all(stars.map(s => s.dot.animate([{ opacity: 0.85 }, { opacity: 1, offset: 0.45 }, { opacity: 0.85 }],
      { duration: 420, easing: 'ease-in-out' }).finished.catch(() => {})));
  }

  // Path: two waypoints between the bench and the slot, zigzagging (up and over, then across and down).
  function warpJumpPath({ stage, start, slot }) {
    const r = stage.getBoundingClientRect(), w = r.width, h = r.height;
    const dx = slot.x - start.x, dy = slot.y - start.y, len = Math.hypot(dx, dy) || 1;
    const clampP = p => ({ x: Math.max(24, Math.min(w - 24, p.x)), y: Math.max(24, Math.min(h - 24, p.y)) });
    const a = clampP({ x: start.x + dx * 0.28, y: start.y + dy * 0.28 - Math.max(90, len * 0.6) });
    const b = clampP({ x: start.x + dx * 0.68, y: start.y + dy * 0.68 + Math.max(30, len * 0.18) });
    fmJumps = { stage, points: [start, a, b, slot] };
    return [a, b];
  }

  // Trail: a white streak behind the part while it jumps, and the star field streaking away from each jump's target.
  // The dash windows match SentaiInstall's hop frames: jump 0 fills its third, the others start after the hold.
  function warpJumpTrail({ overlay, pieces, stage, duration }) {
    const warp = fmWarp, jumps = fmJumps;
    fmWarp = null; fmJumps = null;
    const rest = 0.5, seg = duration / 3;
    // a dash snaps, so the part covers nearly all its ground in the middle of its window: the streaks run there
    const win = [0, 1, 2].map(k => {
      const start = k ? (k + rest) * seg : 0, len = k ? (1 - rest) * seg : seg;
      return { start: start + len * 0.15, len: len * 0.7 };
    });
    if (warp && jumps) {
      const r = stage.getBoundingClientRect();
      const targets = jumps.points.slice(1).map(p => ({ x: r.left + p.x, y: r.top + p.y }));
      for (const s of warp.stars) {
        let { x, y } = s;
        const frames = [{ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`, opacity: 0.85, offset: 0 }];
        targets.forEach((t, k) => {
          const ux0 = x - t.x, uy0 = y - t.y, d = Math.hypot(ux0, uy0) || 1, ux = ux0 / d, uy = uy0 / d;
          // nearer stars rush past faster; the last jump throws every star off the page
          const push = k === 2 ? Math.max(innerWidth, innerHeight) * 0.9 : d * 0.22 + 14;
          const nx = x + ux * push, ny = y + uy * push, L = Math.hypot(nx - x, ny - y);
          const line = svgEl('path', { d: `M${x.toFixed(1)} ${y.toFixed(1)} L${nx.toFixed(1)} ${ny.toFixed(1)}`, stroke: s.colour,
            'stroke-width': s.team ? 2.2 : 1.3, 'stroke-linecap': 'round', fill: 'none', opacity: 0.9 }, warp.page);
          line.style.strokeDasharray = `${L.toFixed(1)} ${L.toFixed(1)}`; line.style.strokeDashoffset = L.toFixed(1);
          // the streak grows from the star's old place to its new one, then its tail catches up
          line.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0, offset: 0.55 }, { strokeDashoffset: -L }],
            { duration: win[k].len, delay: win[k].start, easing: 'cubic-bezier(.5,0,.5,1)', fill: 'both' });
          const tStart = win[k].start / duration, tEnd = (win[k].start + win[k].len) / duration;
          frames.push({ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`, opacity: 0.85, offset: tStart });
          frames.push({ transform: `translate(${nx.toFixed(1)}px, ${ny.toFixed(1)}px)`, opacity: k === 2 ? 0 : 0.85, offset: tEnd });
          x = nx; y = ny;
        });
        if (frames[1].offset === 0) frames.shift();
        s.dot.animate(frames, { duration, easing: 'linear', fill: 'forwards' });
      }
    }
    const group = svgEl('g', { 'aria-hidden': 'true', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    overlay.insertBefore(group, overlay.firstChild ? overlay.firstChild.nextSibling : null);
    const trails = pieces.map(piece => ({ piece, history: [],
      glow: svgEl('path', { stroke: '#fff6dc', 'stroke-width': 10, opacity: 0.3 }, group),
      core: svgEl('path', { stroke: '#ffffff', 'stroke-width': 3 }, group) }));
    let raf = 0, alive = true;
    (function frame() {
      if (!alive) return;
      const origin = stage.getBoundingClientRect();
      for (const t of trails) {
        const b = t.piece.getBoundingClientRect();
        t.history.push({ x: b.left - origin.left + b.width / 2, y: b.top - origin.top + b.height / 2 });
        // the trail is a few frames long: it stretches while the part jumps and shrinks to nothing while it holds
        if (t.history.length > 8) t.history.shift();
        if (t.history.length < 2) continue;
        const d = t.history.map((p, k) => (k ? ' L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join('');
        t.glow.setAttribute('d', d); t.core.setAttribute('d', d);
      }
      raf = requestAnimationFrame(frame);
    })();
    return () => {
      alive = false; cancelAnimationFrame(raf);
      // the flight overlay hides at contact, so the trail fades on a layer of its own
      const layer = svgEl('svg', { 'aria-hidden': 'true' });
      layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:6';
      stage.appendChild(layer); layer.appendChild(group);
      group.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, fill: 'forwards' }).finished.then(() => layer.remove(), () => layer.remove());
      if (warp) warp.page.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' })
        .finished.then(() => warp.page.remove(), () => warp.page.remove());
    };
  }

  // Flashman landing (Axel, 2026-12-11, "stars come home" + "robot constellation" together): the last jump threw the
  // stars off the page; at contact the bay goes dark, and fifteen of them streak back in from beyond the screen and
  // land on the robot's joints, three for each member (red the spine, green and blue the arms, yellow and pink the
  // legs). Each member's stars are joined into a line of their colour, so the robot becomes a constellation; the
  // arms flash white, every star answers, and the lights come back (robot units, about 6 s from contact).
  const FM_JOINTS = [
    [[200, 92], [200, 190], [200, 292]],
    [[128, 138], [112, 230], [112, 288]],
    [[272, 138], [288, 230], [288, 288]],
    [[164, 294], [165, 412], [161, 505]],
    [[236, 294], [235, 412], [239, 505]],
  ];
  // where each member's line leaves the body: the arms from the neck, the legs from the pelvis
  const FM_ROOT = [null, [200, 92], [200, 92], [200, 292], [200, 292]];
  const FM_LAND = { dark: 450, home: 650, travel: 900, stagger: 90, lines: 2400, line: 520, lineGap: 170, flash: 3700, lights: 5000, end: 6100 };
  function starConstellation({ robot, bbox }) {
    const { bay, vb } = bayBox(robot);
    const L = FM_LAND, anims = [];
    const back = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none' });
    bay.insertBefore(back, robot);
    const front = svgEl('g', { 'aria-hidden': 'true', 'pointer-events': 'none', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, bay);
    const pin = (node, x, y) => { node.style.transformBox = 'view-box'; node.style.transformOrigin = '0px 0px'; node.style.transform = `translate(${x}px, ${y}px)`; return node; };

    // night: the bay goes dark behind the robot (the robot stays lit, a touch dimmed), with faint stars of its own
    const dark = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: '#040716' }, back);
    anims.push(dark.animate([{ opacity: 0 }, { opacity: 0.86, offset: L.dark / L.end }, { opacity: 0.86, offset: L.lights / L.end }, { opacity: 0 }],
      { duration: L.end, easing: 'ease-in-out', fill: 'both' }));
    const dim = svgEl('rect', { x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: '#040716' }, front);
    anims.push(dim.animate([{ opacity: 0 }, { opacity: 0.32, offset: L.dark / L.end }, { opacity: 0.32, offset: L.flash / L.end },
      { opacity: 0, offset: (L.flash + 200) / L.end }, { opacity: 0 }], { duration: L.end, easing: 'ease-in-out', fill: 'both' }));
    for (let i = 0; i < 34; i++) {
      const sky = svgEl('circle', { cx: vb.x + Math.random() * vb.width, cy: vb.y + Math.random() * vb.height, r: 0.8 + Math.random() * 1.1, fill: '#fff6dc' }, back);
      const t0 = L.dark * 0.6 + Math.random() * 500, peak = 0.35 + Math.random() * 0.5;
      anims.push(sky.animate([{ opacity: 0 }, { opacity: peak, offset: 0.12 }, { opacity: peak * 0.4, offset: 0.4 }, { opacity: peak, offset: 0.7 }, { opacity: 0 }],
        { duration: L.lights + 600 - t0, delay: t0, easing: 'ease-in-out', fill: 'both' }));
    }

    // the robot's joints on the screen, for the streaks that come back from beyond it
    const m = robot.getScreenCTM ? robot.getScreenCTM() : null;
    const toScreen = ([x, y]) => m ? [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f] : null;
    const page = m ? pageLayer() : null;
    const S = 6.5, far = Math.max(innerWidth, innerHeight) * 1.15;

    // home: each star streaks in and lands on its joint, member by member
    FM_JOINTS.forEach((joints, member) => joints.forEach(([x, y], k) => {
      const colour = FM_TEAM[member], n = member * 3 + k, at = L.home + n * L.stagger + L.travel;
      if (page) {
        const [sx, sy] = toScreen([x, y]);
        const a = (n * 137.5 + 20) * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a);
        const g = svgEl('g', {}, page);
        g.style.transformBox = 'view-box'; g.style.transformOrigin = '0px 0px';
        const tail = 70;
        svgEl('path', { d: `M0 0 L${(ux * tail).toFixed(1)} ${(uy * tail).toFixed(1)}`, stroke: colour, 'stroke-width': 2.4, 'stroke-linecap': 'round', opacity: 0.85 }, g);
        svgEl('circle', { r: 3, fill: '#ffffff' }, g);
        const from = `translate(${(sx + ux * far).toFixed(1)}px, ${(sy + uy * far).toFixed(1)}px)`, to = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`;
        g.style.transform = from;
        anims.push(g.animate([{ transform: from, opacity: 0 }, { opacity: 1, offset: 0.05 }, { transform: to, opacity: 1, offset: 0.92 }, { transform: to, opacity: 0 }],
          { duration: L.travel + 80, delay: at - L.travel, easing: 'cubic-bezier(.25,.6,.3,1)', fill: 'both' }));
      }
      // the star itself, in the bay: a ping as it lands, then it stays lit
      const ping = pin(svgEl('circle', { r: S * 2.4, stroke: colour, 'stroke-width': 1.6 }, front), x, y);
      anims.push(ping.animate([{ transform: `translate(${x}px, ${y}px) scale(.2)`, opacity: 0 }, { transform: `translate(${x}px, ${y}px) scale(.5)`, opacity: 0.9, offset: 0.15 },
        { transform: `translate(${x}px, ${y}px) scale(1.4)`, opacity: 0 }], { duration: 560, delay: at, easing: 'ease-out', fill: 'both' }));
      const star = pin(svgEl('g', { opacity: 0 }, front), x, y);
      svgEl('circle', { r: S * 1.6, fill: colour, opacity: 0.22 }, star);
      svgEl('path', { d: fmStarPath(S), fill: colour, stroke: '#fff6dc', 'stroke-width': 1 }, star);
      svgEl('circle', { r: S * 0.3, fill: '#ffffff' }, star);
      const T = sc => `translate(${x}px, ${y}px) scale(${sc})`;
      const life = L.end - at;
      anims.push(star.animate([
        { opacity: 0, transform: T(0.2) }, { opacity: 1, transform: T(1.6), offset: 140 / life }, { opacity: 1, transform: T(1), offset: 380 / life },
        { opacity: 1, transform: T(1), offset: (L.flash - at) / life }, { opacity: 1, transform: T(1.7), offset: (L.flash + 160 - at) / life },
        { opacity: 1, transform: T(1), offset: (L.flash + 520 - at) / life }, { opacity: 1, transform: T(1), offset: (L.lights - at) / life },
        { opacity: 0, transform: T(0.6) },
      ], { duration: life, delay: at, easing: 'ease-out', fill: 'both' }));
    }));

    // the constellation: each member's stars joined in their colour, drawn out from the body, one member after another
    FM_JOINTS.forEach((joints, member) => {
      const pts = FM_ROOT[member] ? [FM_ROOT[member], ...joints] : joints;
      const d = 'M' + pts.map(([x, y]) => `${x} ${y}`).join(' L');
      const start = L.lines + member * L.lineGap, life = L.end - start;
      for (const [width, op] of [[9, 0.22], [2.4, 0.95]]) {
        const line = svgEl('path', { d, stroke: FM_TEAM[member], 'stroke-width': width, opacity: op, pathLength: 100, 'stroke-dasharray': '100 100' }, front);
        front.insertBefore(line, front.children[1] || null);
        anims.push(line.animate([
          { strokeDashoffset: 100, opacity: op }, { strokeDashoffset: 0, opacity: op, offset: L.line / life },
          { strokeDashoffset: 0, opacity: op, offset: (L.flash - start) / life }, { strokeDashoffset: 0, opacity: Math.min(1, op * 1.6), offset: (L.flash + 200 - start) / life },
          { strokeDashoffset: 0, opacity: op, offset: (L.lights - start) / life }, { strokeDashoffset: 0, opacity: 0 },
        ], { duration: life, delay: start, easing: 'ease-in-out', fill: 'both' }));
      }
    });

    // the flash: the new arms burst white and a ring of the five colours crosses the bay
    const cx = bbox.x + bbox.width / 2, cy = bbox.y + bbox.height / 2;
    const burst = pin(svgEl('circle', { r: Math.max(bbox.width, bbox.height) * 0.55, fill: '#ffffff' }, front), cx, cy);
    anims.push(burst.animate([{ transform: `translate(${cx}px, ${cy}px) scale(.2)`, opacity: 0 }, { transform: `translate(${cx}px, ${cy}px) scale(1)`, opacity: 0.85, offset: 0.2 },
      { transform: `translate(${cx}px, ${cy}px) scale(1.8)`, opacity: 0 }], { duration: 600, delay: L.flash, easing: 'ease-out', fill: 'both' }));
    const reach = Math.hypot(vb.width, vb.height);
    [...FM_TEAM, '#ffffff'].forEach((colour, k) => {
      const ring = pin(svgEl('circle', { r: reach, stroke: colour, 'stroke-width': k === 5 ? 3 : 2.2 }, back), cx, cy);
      ring.setAttribute('vector-effect', 'non-scaling-stroke');
      const s0 = 20 / reach;
      anims.push(ring.animate([{ transform: `translate(${cx}px, ${cy}px) scale(${s0})`, opacity: 0 }, { transform: `translate(${cx}px, ${cy}px) scale(${s0 * 3})`, opacity: 0.9, offset: 0.08 },
        { transform: `translate(${cx}px, ${cy}px) scale(1)`, opacity: 0 }], { duration: 1100, delay: L.flash + (k === 5 ? 0 : 70 + k * 60), easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' }));
    });

    return Promise.allSettled(anims.map(a => a.finished)).then(() => { back.remove(); front.remove(); if (page) page.remove(); });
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

  function mount(holder, id, opts) {
    opts = opts || {};
    const { charge, afterFlood } = themes[id] || {};
    const accent = opts.accent || '#ffd96b';
    holder.innerHTML = `<div class="kt-key" style="position:absolute;inset:0;transform-origin:50% 75%">
      <div class="kt-rotor" style="position:absolute;inset:0;transform-style:preserve-3d">
      <div class="kt-before" style="position:absolute;inset:0">${root.SentaiKeys.renderKey(id, 'before', { label: opts.label })}</div>
      <div class="kt-after" style="position:absolute;inset:0;clip-path:circle(0% at 50% 50%)">${root.SentaiKeys.renderKey(id, 'after', { label: opts.label })}</div>
      </div></div>`;
    holder.querySelectorAll('svg').forEach(s => { s.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; });
    const key = holder.querySelector('.kt-key');
    const rotor = holder.querySelector('.kt-rotor');
    const before = holder.querySelector('.kt-before svg');
    const afterBox = holder.querySelector('.kt-after');
    const after = afterBox.querySelector('svg');
    const layer = (svg, name) => svg.querySelector(`[id$="-${name}"]`);

    // where the seal sits, as a share of the key box (the enamel floods out from here)
    // The edge is a perpendicular plane through the blade axis. Rotating the
    // face reveals this profile at full thickness when the bow is edge-on.
    const frameBox = layer(before, 'frame').getBBox();
    const top = frameBox.y, bottom = frameBox.y + frameBox.height;
    const metal = before.querySelector('[id$="-silver"]').id;
    rotor.insertAdjacentHTML('beforeend', `<svg class="kt-edge" aria-hidden="true" viewBox="0 0 240 545"
      style="position:absolute;inset:0;width:100%;height:100%;transform:rotateY(90deg);pointer-events:none;opacity:0">
      <path d="M116 288h8v236l-4 11-4-11Z" fill="#c89938" stroke="#735622"/>
      <path d="M113 ${bottom-3}h14v${294-bottom}h-14Z" fill="#7d8385"/>
      <path d="M116 ${top}h8l5 7v${bottom-top-14}l-5 7h-8l-5-7V${top+7}Z"
        fill="url(#${metal})" stroke="#414748" stroke-width="2"/>
      <path d="M116 ${top+8}v${bottom-top-16}" stroke="#fff4d9" stroke-width="2"/>
    </svg>`);
    const sealEl = layer(after, 'socket');
    const sb = sealEl ? sealEl.getBBox() : { x: 100, y: 100, width: 40, height: 40 };
    const sx = (sb.x + sb.width / 2) / VB.w * 100, sy = (sb.y + sb.height / 2) / VB.h * 100;
    afterBox.style.clipPath = `circle(0% at ${sx}% ${sy}%)`;

    // lines draw on in the milestone colour; marks and glint wait their turn
    const lines = [...(layer(after, 'lines') || { querySelectorAll: () => [] }).querySelectorAll('path,line,polyline')];
    lines.forEach(l => { const L = l.getTotalLength(); l.style.strokeDasharray = L; l.style.strokeDashoffset = L; l.dataset.len = L; });
    const marks = [...((layer(after, 'marks') || {}).children || [])];
    const glint = layer(after, 'glint');
    const seal = layer(before, 'socket');

    // a light band across the bow, clipped to the frame
    const frame = layer(after, 'frame');
    let sheen = null;
    if (frame && frame.id) {
      const ns = 'http://www.w3.org/2000/svg';
      const defs = after.querySelector('defs');
      const cid = frame.id + '-sheenclip', gid = frame.id + '-sheen';
      defs.insertAdjacentHTML('beforeend', `<clipPath id="${cid}"><use href="#${frame.id}"/></clipPath>
        <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/>
        <stop offset=".5" stop-color="#fffbe6" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`);
      sheen = document.createElementNS(ns, 'path');
      sheen.setAttribute('d', 'M-60 270 L-10 0 H30 L-20 270 Z');
      sheen.setAttribute('fill', `url(#${gid})`);
      sheen.setAttribute('clip-path', `url(#${cid})`);
      sheen.setAttribute('opacity', '0');
      after.appendChild(sheen);
    }

    const wait = ms => new Promise(r => setTimeout(r, ms));
    async function play(cb) {
      cb = cb || {};

      // seat: a short push into the socket (skip when the page seats the key itself)
      const seated = cb.seat !== false;
      if (seated) await key.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(6%)' }, { transform: 'translateY(4%)' }],
        { duration: 160, easing: 'ease-out', fill: 'forwards' }).finished;
      // turn: 3D quarter turn and back, the metal edge shows mid-turn

      const turn = rotor.animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(90deg)' }, { transform: 'rotateY(0deg)' }],
        { duration: 620, easing: 'ease-in-out', fill: 'forwards' });
      // the profile runs through the blade axis, so near face-on it would cross the face as a thin line:
      // show it only around edge-on
      const edge = rotor.querySelector('.kt-edge');
      if (edge) edge.animate([{ opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 1, offset: 0.42 }, { opacity: 1, offset: 0.58 }, { opacity: 0, offset: 0.7 }, { opacity: 0 }],
        { duration: 620, easing: 'ease-in-out' });

      await turn.finished;
      // seal lights
      if (!charge && !afterFlood && cb.onSeal) cb.onSeal();
      if (seal) seal.animate([{ filter: 'none' }, { filter: `brightness(1.8) drop-shadow(0 0 7px ${accent})` }], { duration: 180, fill: 'forwards' });
      await wait(160);
      // lines charge out of the seal while the enamel floods outward from it
      const flood = afterBox.animate([{ clipPath: `circle(0% at ${sx}% ${sy}%)` }, { clipPath: `circle(150% at ${sx}% ${sy}%)` }],
        { duration: 420, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' });
      if (charge) {
        lines.forEach(line => { line.style.strokeDashoffset = 0; });
        await charge({rotor, face: after, layer});
      } else {
        lines.forEach((l, i) => l.animate([{ strokeDashoffset: l.dataset.len }, { strokeDashoffset: 0 }],
          { duration: 300, delay: i * 50, easing: 'ease-out', fill: 'forwards' }));
        marks.forEach((m, i) => {
          m.style.transformBox = 'fill-box'; m.style.transformOrigin = 'center';
          m.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)', filter: 'brightness(1.5)' }, { transform: 'scale(1)' }],
            { duration: 220, delay: 180 + i * 45 });
        });
      }
      await flood.finished;
      if (afterFlood) {
        await afterFlood({ rotor, face: after, layer, accent });
      }
      if ((charge || afterFlood) && cb.onSeal) cb.onSeal();
      if (glint) glint.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, fill: 'forwards' });
      if (sheen) sheen.animate([{ opacity: 1, transform: 'translateX(0)' }, { opacity: 1, transform: 'translateX(300px)' }], { duration: 360, easing: 'ease-in-out' });
    }

    function finish() {
      afterBox.style.clipPath = 'none';
      lines.forEach(l => { l.style.strokeDashoffset = 0; });
    }

    // the seal's centre in a stage's pixel space
    function sealPoint(stage) {
      const el = sealEl || after;
      const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
      return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 };
    }

    return { play, finish, sealPoint, key };
  }

  root.SentaiKeyTurn = { mount, themes };
})(typeof window !== 'undefined' ? window : globalThis);
