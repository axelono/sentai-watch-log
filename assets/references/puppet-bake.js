// Cuts the crew, the couple, two guests, two camels and a reindeer into the pieces their joints turn, for the small events
// (js/base/events.js, moved by js/base/puppet.js). Open puppet-bake.html and save the sheet as assets/base/puppets.webp.
import { CREWS } from '../../js/base/looks.js';
import { BIT, BITS, SCALE, PIVOT, CAST, BEASTS, BEAST, PEOPLE_H } from '../../js/base/puppet-cells.js';
import { person, pair } from './crew-bake.js';
import { guestFigure, beast } from './festive-bake.js';
import { quad } from './zodiac-bake.js';

const { canvas: K } = window.SentaiKeyTurnKit, M = K.model, B = Math.PI / 2, OVER = 3, S = 8, none = () => ({ V: [], F: [] });
const lens = k => { const P = { pos: [0, 100, -2600], f: 2600 * k, near: 60, view: p => [p[0], p[1] - 100, p[2] + 2600], screen: v => [2600 * k * v[0] / v[2], -2600 * k * v[1] / v[2]] }; P.proj = p => { const v = P.view(p); return [...P.screen(v), v[2]]; }; return P; };
const P = lens(S);
const figure = id => id === 'a' ? pair()[0] : id === 'b' ? pair()[1] : id[0] === 'g' ? guestFigure(+id[1]) : person(CREWS[id.slice(0, -1)], id.endsWith('o') ? 3 : +id.slice(-1), id.endsWith('o') ? 'o' : 'w');
export function bake() {
  const out = document.createElement('canvas'), big = document.createElement('canvas'), o = out.getContext('2d'), c = big.getContext('2d'), wide = BEAST.w * 2 + BEAST.leg.w * 8;
  out.width = Math.max(BIT * BITS.length, wide); out.height = PEOPLE_H + BEAST.h * BEASTS.length; o.imageSmoothingQuality = 'high';
  const clean = (w, h) => { big.width = w * OVER; big.height = h * OVER; c.lineJoin = c.lineCap = 'round'; };
  CAST.forEach((id, row) => {
    const f = figure(id), place = { x: 0, y: 0, z: 0, yaw: B * 0.84, scale: 1 }, all = f.parts(place, {}, 1), kept = all.map(p => p.M.F);
    BITS.forEach((bit, col) => {
      // only this piece (a forearm brings its hand), with its joint on the cell's mark
      all.forEach((p, i) => { p.M.F = p.b === bit || (bit.startsWith('fore') && p.b === 'hand' + bit.slice(-1)) ? kept[i] : []; });
      const j = all.find(p => p.b === bit)?.j; if (!j) return; const at = P.proj(j.a), [px, py] = /hips|chest|head/.test(bit) ? PIVOT.up : PIVOT.down, k = SCALE * OVER / S;
      clean(BIT, BIT); c.setTransform(k, 0, 0, k, px * OVER - at[0] * k, py * OVER - at[1] * k); f.draw(c, P, place, {}, 0);
      if (bit.endsWith('R')) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(14,12,30,.3)'; c.fillRect(0, 0, big.width, big.height); c.globalCompositeOperation = 'source-over'; } // the far side, a little in shadow
      o.drawImage(big, col * BIT, row * BIT, BIT, BIT);
    });
    all.forEach((p, i) => { p.M.F = kept[i]; });
  });
  const L = M.lamps({ sun: { dir: [-0.4, 0.85, -0.5], col: '#fff0d8', power: 0.95 }, sky: '#c9cce0', ground: '#4a3a3a', amb: 0.48, rim: '#ffe0b0' }), turn = [0, BEAST.yaw, 0];
  BEASTS.forEach((id, n) => {
    const s = beast(id), y0 = PEOPLE_H + n * BEAST.h, k = BEAST.w / BEAST.size[id] * OVER, q = k / S, piece = (mesh, w, h, x, cx, cy, from, far) => { const at = from ? P.proj(M.vec.app([Math.cos(turn[1]), 0, Math.sin(turn[1]), 0, 1, 0, -Math.sin(turn[1]), 0, Math.cos(turn[1])], from)) : [0, P.proj([0, 0, 0])[1]]; clean(w, h); c.setTransform(q, 0, 0, q, cx * OVER - at[0] * q, cy * OVER - at[1] * q); M.draw(c, P, mesh, { at: [0, 0, 0], turn }, L, { seam: 0.7 * S }); if (far) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(14,12,30,.26)'; c.fillRect(0, 0, big.width, big.height); c.globalCompositeOperation = 'source-over'; } o.drawImage(big, x, y0, w, h); };
    piece(quad({ ...s, neck: null, head: none, limb: none }, {}), BEAST.w, BEAST.h, 0, BEAST.w / 2, BEAST.h - BEAST.foot);
    piece(quad({ ...s, body: none, tail: null, limb: none }, {}), BEAST.w, BEAST.h, BEAST.w, BEAST.w / 2, BEAST.h - BEAST.foot);
    // each leg above and below the knee, the near pair first
    const { up, low, r, m, joint, foot } = s.leg, over = M.over, A = BEAST.leg;
    [[s.front, -s.wide], [s.back, -s.wide], [s.front, s.wide], [s.back, s.wide]].forEach(([x, z], i) => {
      const thigh = M.join(over(M.ball(r * 1.5, joint, 14, 8), 7), M.tube([[0, 0, 0], [0, -up, 0]], u => r * (1.35 - 0.4 * u), 8, m)), shin = M.join(M.tube([[0, 0, 0], [0, -low, 0]], u => r * (0.86 - 0.24 * u), 8, m), M.move(foot, { at: [0, -low, 0] }), over(M.ball(r * 1.02, joint, 12, 7), 7)), at = [x, s.hip, z];
      piece(M.move(thigh, { at }), A.w, A.h, BEAST.w * 2 + i * 2 * A.w, A.x, A.y, at, i > 1); piece(M.move(shin, { at }), A.w, A.h, BEAST.w * 2 + (i * 2 + 1) * A.w, A.x, A.y, at, i > 1);
    });
  });
  return out;
}
if (document.getElementById('puppets')) { const sheet = bake(), link = document.createElement('a'); link.download = 'puppets.webp'; link.textContent = 'Save puppets.webp'; link.href = sheet.toDataURL('image/webp', 0.9); document.getElementById('puppets').append(link, sheet); }
