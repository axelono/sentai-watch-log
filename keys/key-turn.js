// The key's own animation in the season-complete moment (docs/DESIGN.md, "Part install").
// Generic for every key: it only uses the shared layers of keys/vector-keys.js
// (frame, lines, emblem, marks, socket, socket-core, glint), so new keys get it for free.
//
//   const turn = SentaiKeyTurn.mount(holder, seasonId, { label, accent });
//   await turn.play({ onSeal, seat })   // seat (unless seat: false), 3D turn with metal edge, seal lights, lines charge,
//                                 // enamel floods out from the seal, marks pop, glint sweeps the bow
//   turn.finish()                 // final state without motion
//   turn.sealPoint(stage)         // {x, y} of the seal in the stage's pixels (start of the part glint)
//
// The season themes live in keys/seasons/*.js and the helpers they share in keys/key-turn-kit.js; load the kit, then
// the seasons, then this file.
(function (root) {
  'use strict';
  const { themes, load, preload, ownFile, wait } = root.SentaiKeyTurnKit;
  const VB = { w: 240, h: 545 };

  function mount(holder, id, opts) {
    opts = opts || {};
    const { charge, afterFlood } = themes[id] || {};
    const accent = opts.accent || '#ffd96b';
    holder.innerHTML = `<div class="kt-key" style="position:absolute;inset:0;transform-origin:50% 75%">
      <div class="kt-rotor" style="position:absolute;inset:0;transform-style:preserve-3d">
      <div class="kt-before" style="position:absolute;inset:0">${root.SentaiKeys.renderKey(id, 'before')}</div>
      <div class="kt-after" style="position:absolute;inset:0;clip-path:circle(0% at 50% 50%)">${root.SentaiKeys.renderKey(id, 'after')}</div>
      </div></div>`;
    holder.querySelectorAll('svg').forEach(s => { s.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; });
    const key = holder.querySelector('.kt-key');
    // One image for assistive technology: the key box carries the name and both drawn faces are hidden.
    holder.querySelectorAll('svg').forEach(s => s.setAttribute('aria-hidden', 'true'));
    if (opts.label) { key.setAttribute('role', 'img'); key.setAttribute('aria-label', opts.label); }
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

    // Once seated, only the physical key disappears behind the lip. The rotor also
    // hosts effects that intentionally cross the sides of the well and the bench.
    function maskSeatedKey(lipTop) {
      const insertionMask = holder.style.clipPath;
      const faces = [before, after, rotor.querySelector('.kt-edge')];
      const bottom = Math.max(0, before.getBoundingClientRect().bottom - lipTop);
      for (const svg of faces) svg.style.clipPath = `inset(-100vmax -100vmax ${bottom}px)`;
      holder.style.clipPath = '';
      return () => {
        holder.style.clipPath = insertionMask;
        for (const svg of faces) svg.style.clipPath = '';
      };
    }

    return { play, finish, sealPoint, maskSeatedKey, key };
  }

  root.SentaiKeyTurn = { mount, themes, load, preload, ownFile };
})(typeof window !== 'undefined' ? window : globalThis);
