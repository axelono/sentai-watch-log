// Dynaman (1983): the lab over the page and the five flasks pouring into the key, the run through the roll-call
// blasts, the giant atom and the drill dive, and the critical-mass landing with its fireworks.
// Registers its theme in SentaiKeyTurnKit.themes; keys/key-turn.js plays it (see docs/DESIGN.md, "Part install").
(function (root) {
  'use strict';
  const { themes, svgEl, clamp, lerp, wait, randomId, pageLayer } = root.SentaiKeyTurnKit;

  const DYF_RIDE = 11000;   // Dynaman's run: the roll-call blasts, the giant atom and the drill run, ms (Axel, 2026-12-12: "Faster all round", then "meet in the middle" at 10 s, then 11 s to fit the charges spread round the screen; was 12500)
  const DYL_SLOW = 1.7;     // Dynaman's landing plays this much slower (Axel, 2026-12-12: "goes too quick to appreciate the details")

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
    ATOM_TILTS.forEach(tilt => svgEl('path', { d: orbitPath(cx, cy, rx, ry, tilt), stroke: '#ffa651', 'stroke-width': 1.6, opacity: 0.8 }, settle));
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
  function pageBlast(page, [kx, ky]) {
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
      setTimeout(() => { if (page && page.parentNode) pageBlast(page, core); }, click);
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
    const vw = innerWidth, vh = innerHeight, uid = randomId('dyl-'), T = DYK;
    const defs = svgEl('defs', {}, page);
    const scene = svgEl('g', { mask: dyHole(defs, box, uid) }, page);
    const TL = Math.round(clamp(Math.min(vw, vh) * 0.07, 22, 48));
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
    const bx = vw * 0.06, bw = vw * 0.88, by = vh * 0.04, bh = clamp(vh * 0.2, 80, 210);
    const board = svgEl('g', { opacity: 0 }, scene);
    keep(board.animate([{ opacity: 0 }, { opacity: 1 }], { delay: 200, duration: 500, fill: 'both' }));
    const boardIn = svgEl('g', {}, board);
    svgEl('rect', { x: bx - 6, y: by - 6, width: bw + 12, height: bh + 12, rx: 4, fill: '#6b4a2c' }, boardIn);
    svgEl('rect', { x: bx, y: by, width: bw, height: bh, fill: '#1d3a2c' }, boardIn);
    svgEl('rect', { x: bx, y: by + bh * 0.55, width: bw, height: bh * 0.45, fill: '#ffffff', opacity: 0.035 }, boardIn);
    svgEl('rect', { x: bx - 2, y: by + bh + 2, width: bw + 4, height: 5, fill: '#8a6a48' }, boardIn);
    const fs = clamp(bh * 0.16, 11, 24), adv = fs * 0.6;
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
    const h = clamp(Math.min(vw * 0.15, vh * 0.17, (cy - by - bh) * 0.62), 40, 140);
    const gs = clamp(h * 0.42, 16, 56), shelfY = Math.round(by + bh + 12 + gs * 1.15);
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
        const r = clamp(h * (0.018 + Math.random() * 0.025), 1.2, 4.5);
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
            const a = Math.min(1, s / 6) * clamp(h * 0.025, 1, 3), j = (s + i) % 2 ? 1 : -1;
            return { transform: `translate(${(j * a).toFixed(2)}px, ${(-Math.abs(j * a) * 0.5).toFixed(2)}px)` };
          }).concat([{ transform: 'translate(0px, 0px)' }]), { duration: T.boil + 120 }));
          bubbles(F, 10, h * 0.48, 380, 3, 400);
          // foam over the neck, running down the outside
          const top = F.base - h;
          for (let s = 0; s < 6; s++) {
            const side = s % 2 ? 1 : -1, r = clamp(h * (0.05 + Math.random() * 0.04), 2.5, 9);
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
            const c = svgEl('circle', { cx: s.x + (Math.random() - 0.5) * gs * 0.2, cy: s.top, r: clamp(gs * 0.05, 1, 2.5), fill: s.m.glow, opacity: 0 }, shelves);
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
          const tx = clamp(kx + R * Math.cos(fa), h * 0.5, vw - h * 0.5), ty = clamp(ky + R * Math.sin(fa), h * 0.6, vh - h * 0.6);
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
    const fs = clamp(bh * 0.2, 9, 20);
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
        const m = DY_TEAM[side ? 3 + k : k], fh = clamp(H * 0.05, 14, 34), fw = fh * 0.62;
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
    const rx = clamp(Math.max(rb.width * 0.62, rb.height * 0.5), 60, vb.width * 0.47), ry = rx * 0.3;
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
    const uid = randomId('dyb-');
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
    ph = clamp(ph, 5, SH * 0.12); pw = clamp(pw, ph, SW * 0.25);
    const ground = clamp(frame.ground || slot.y + ph, slot.y, SH - 2);
    const top = Math.min(ground - 90, Math.max(6, (frame.top || 0) + 8) + ph * 1.2);
    const H = ground - top;
    const near = S.x, far = Math.max(near + 180, SW - Math.max(22, pw * 0.9));
    const X = u => near + (far - near) * u;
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
      // Unequal launch and landing heights put the apex away from halfway.
      const C = { x: (P.x + Q.x) / 2, y: apex - Math.sqrt(Math.max(0, P.y - apex) * Math.max(0, Q.y - apex)) }, r0 = spin, n = 11;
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
    const C = { x: clamp(X(0.58), near + Rx * 0.9, far - Rx * 0.8), y: top + Math.max(H * 0.38, Rx * 0.89) };
    const br = clamp(Rx * 0.075, 6, 16), nr = clamp(Rx * 0.11, 8, 22);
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
    const back = mk(4), front = mk(6), uid = randomId('dyr-');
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
    const s = clamp(geo.pw * 0.32, 6, 14);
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
      const b = geo.blasts[i], m = DY_TEAM[i], R = clamp(geo.pw * 1.25, 20, 64);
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
          const t = (now || performance.now()) / 1000, cw = clamp(Math.min(r.width, r.height) * 0.45, 5, 24), cl = cw * 2.3, sgn = down ? 1 : -1;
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

  // click: a lab over the page, five flasks pour the team's colours into the key and the lab blows away; flight:
  // rides the roll-call blasts, pinballs between a giant atom's electrons, drills under the floor and bursts up
  // into the foot; landing: a bigger detonation and a fireworks finale (Axel's picks, 2026-12-12)
  themes.dynaman = { charge: dyClick, flight: { cue: dyLaunchCue, route: dyRoute, duration: DYF_RIDE, wake: false, easing: 'linear', trail: dyTrail, land: atomBurst } };
})(typeof window !== 'undefined' ? window : globalThis);
