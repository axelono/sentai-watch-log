// How a finished key gets from the bench down to the vault, one way for each stage of the base (Axel, 2026-12-22: "the
// travel of the keys to the vault could also be reanimated ... i love thematics and flavor way too much"): a basket on a
// rope, a mine cart on a spiral rail, a conveyor with robot arms, the glass capsule in its tube, magnetic rings.
// Each is a function of what sendoff.js gives it, r: { c, W, H, wide, big (the key's height), X (the middle of the shaft),
// y0, y1 (where the ride starts and ends, page pixels), design (the season's colours), bulbs (a holiday's five, or null),
// era }. It returns:
//   late              seconds longer than the capsule's ride
//   way(u, t)         where the key is at u of the way: { x, y, tilt, size }, page pixels
//   back(k), front(k) the shaft behind and in front of the key; k: { t, u, sy (the page's scroll), a (0-1, there), x, y, go }
//   holder(x, y, s, tilt, a, front)   what the key travels in, behind it and then in front of it
import { K, clamp, lerp, tau, noise, rgba, light, deep, fade, line, poly, disc, glow, frac, ease } from './engine.js';
import { bow, rideBow } from './festive.js';
import { person } from './puppet.js';
import { sheet } from './props.js';

const GOLD = ['#fff0b0', '#e3ae3c', '#8f5f12'], WOOD = ['#a9784a', '#7c5230', '#4c2f1a'], STEEL = ['#dfe6ec', '#77828d', '#c6ced6', '#4a535d'], IRON = ['#7f8890', '#4b535b', '#23282e'];
const bar = (c, a, b, w, cols, edge = 'rgba(0,0,0,.6)') => { line(c, [a, b], edge, w + 2); line(c, [a, b], cols[1], w); const n = [a[1] - b[1], b[0] - a[0]], l = Math.hypot(...n) || 1, o = [n[0] / l * w * 0.24, n[1] / l * w * 0.24], s = o[0] > 0 || (o[0] === 0 && o[1] > 0) ? -1 : 1; line(c, [[a[0] + o[0] * s, a[1] + o[1] * s], [b[0] + o[0] * s, b[1] + o[1] * s]], cols[0], w * 0.28); };
const box = (c, x, y, w, h, r, fill, edge = '#15181c', lw = 1.5) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); if (edge) { c.strokeStyle = edge; c.lineWidth = lw; c.stroke(); } };
// Every place down the shaft that is on the screen: f(page y, screen y, number).
const down = (r, k, from, step, f) => { for (let i = Math.max(0, Math.floor((k.sy - 80 - from) / step)); from + i * step < Math.min(r.y1 + r.big * 0.5, k.sy + r.H + 80); i++) f(from + i * step, from + i * step - k.sy, i); };
const wheel = (c, x, y, r, a, cols, spokes = 6) => { disc(c, x, y, r + 1.5, '#14171b'); disc(c, x, y, r, fade(c, x - r, y - r, x + r, y + r, ...cols)); disc(c, x, y, r * 0.72, deep(cols[1], 0.45)); for (let i = 0; i < spokes; i++) { const q = a + i * tau / spokes; line(c, [[x, y], [x + Math.cos(q) * r * 0.74, y + Math.sin(q) * r * 0.74]], cols[0], r * 0.13); } disc(c, x, y, r * 0.22, cols[0]); };
const string = (r, pts, size, near = 0, from = 0) => { if (r.bulbs) pts.forEach(([x, y], i) => { if (r.bulbs.lamp) { r.bulbs.lamp(r.c, x, y, size * 2.3, i + from, r.make); return; } const col = r.bulbs[i % 5]; glow(r.c, x, y, size * (3.4 + 1.6 * near), col, 0.65 + 0.35 * near); disc(r.c, x, y, size, light(col, 0.3)); }); };

// ---------- the cave: a basket on a rope, somebody at the crank, and a lantern under it ----------
function basket(r) {
  const { c, big: B, X } = r, top = r.y0 - B * 1.28, crew = [X - B * 1.02, r.y0 + B * 0.34]; sheet('puppets');
  const swing = (u, t) => Math.sin(t * 2.3) * (0.035 + 0.075 * Math.sin(clamp(u, 0, 1) * Math.PI)) + 0.03 * Math.sin(t * 5.1) * Math.sin(u * Math.PI);
  const turns = u => u * 34; // how far the crank has gone round
  return {
    late: 1.5,
    way: (u, t) => { const a = swing(u, t), bumps = Math.sin(turns(u) * 2) * 3 * Math.sin(u * Math.PI); return { x: X + Math.sin(a) * B * 1.15, y: lerp(r.y0, r.y1, u) + bumps, tilt: -a * 0.8, size: B }; },
    back(k) {
      const { sy, a, t, u } = k; c.save(); c.globalAlpha *= a;
      // the shaft's own timbers and ropes, a lamp on every third
      const w = B * 0.86; down(r, k, r.y0 + B * 0.9, 190, (y, q, i) => {
        for (const s of [-1, 1]) { bar(c, [X + s * w, q - 40], [X + s * w, q + 62], 11, WOOD); line(c, [[X + s * (w - 7), q - 26], [X + s * (w + 7), q - 20]], '#d8c08c', 3); line(c, [[X + s * (w - 7), q + 46], [X + s * (w + 7), q + 40]], '#d8c08c', 3); }
        if (i % 3 === 1) bar(c, [X - w - 8, q - 34], [X + w + 8, q - 34], 9, WOOD);
        const s = i % 2 ? 1 : -1, lx = X + s * w, near = clamp(1 - Math.abs(y - k.y) / 260, 0, 1); glow(c, lx, q + 10, 40 + 34 * near, '#ffb84d', 0.35 + 0.45 * near); box(c, lx - 5, q + 2, 10, 15, 3, fade(c, 0, q, 0, q + 16, '#fff3c0', '#ffb02e')); line(c, [[lx - 6, q + 1], [lx + 6, q + 1]], '#3a2a16', 3); string(r, [[lx - s * 12, q - 22], [lx - s * 12, q + 34]], 3.6, near);
      });
      // two ropes down to the basket
      const p = [k.x + Math.sin(k.tilt) * B * 0.92, k.y - Math.cos(k.tilt) * B * 0.92 - sy], y = top - sy; for (const [d, col] of [[2.2, 'rgba(0,0,0,.45)'], [0, '#cfa766']]) line(c, [[X + 9 + d, y], [p[0] + d, p[1] + d]], col, 4); for (let i = 0, L = Math.hypot(p[0] - X - 9, p[1] - y), n = Math.min(160, Math.floor(L / 9)); i < n; i++) { const q = (i + frac(u * 60)) / n, x = lerp(X + 9, p[0], q), Y = lerp(y, p[1], q); if (Y > -20 && Y < r.H + 20) line(c, [[x - 2, Y + 2], [x + 2, Y - 2]], '#8a6532', 1.4); }
      if (y > -B * 3.4) this.gallows(k);
      c.restore();
    },
    gallows({ sy, t, u, go }) { // the pulley over the shaft, and the one who lets it down
      const y = top - sy, [px, py0] = crew, py = py0 - sy, drum = [X - B * 0.62, py - B * 0.36], a = turns(u) + 0.25 * Math.sin(t * 1.5) * (go > 0 ? 0 : 1);
      bar(c, [px - B * 0.36, py + 6], [X - B * 0.42, py + 6], 13, WOOD); bar(c, [px - B * 0.3, py + 2], [px - B * 0.3, y - 6], 12, WOOD); bar(c, [px - B * 0.42, y - 8], [X + B * 0.5, y - 8], 15, WOOD); bar(c, [px - B * 0.3, y + B * 0.34], [px + B * 0.06, y - 2], 9, WOOD); bar(c, [drum[0], py], [drum[0], drum[1]], 9, WOOD);
      line(c, [[drum[0] + 9, drum[1]], [X - 9, y + 10]], '#cfa766', 4); wheel(c, X, y + 10, 19, a, WOOD); wheel(c, ...drum, B * 0.13, a, WOOD, 4);
      const h = [drum[0] + Math.cos(a) * B * 0.13, drum[1] + Math.sin(a) * B * 0.13]; bar(c, drum, h, 5, IRON); disc(c, ...h, 5, '#caa27a');
      // hands on the handle: the shoulder and the elbow follow it round
      const U = B * 0.9 / 185, sx = px, feet = py - 1, shoulder = [sx + 4 * U, feet - 142 * U], d = Math.hypot(h[0] - shoulder[0], h[1] - shoulder[1]) / U, D = clamp(d, 12, 62), bend = Math.PI - Math.acos(clamp((30 * 30 + 33 * 33 - D * D) / (2 * 30 * 33), -1, 1)), aim = Math.atan2(h[0] - shoulder[0], h[1] - shoulder[1]), arm = aim - Math.asin(clamp(33 * Math.sin(bend) / D, -1, 1)), push = Math.sin(a - 0.4);
      person(c, (r.era.sheet || 'showa') + '1', sx, feet, U, { chest: -0.16 - 0.1 * push, head: 0.1, armL: arm + 0.16 + 0.1 * push, foreL: bend, armR: arm + 0.1, foreR: bend * 0.9, legL: 0.42 + 0.05 * push, shinL: -0.32, footL: -0.1, legR: -0.4, shinR: -0.12 - 0.1 * push, footR: 0.45 }, { side: -1 });
      string(r, [0, 1, 2, 3, 4].map(i => [lerp(px - B * 0.2, X + B * 0.4, i / 4), y + 4 + 8 * Math.sin(i / 4 * Math.PI)]), 4);
    },
    front() {},
    holder(x, y, s, tilt, a, front) {
      const w = s * 0.74, h = s * 0.5, y1 = s * 0.62, y0 = y1 - h, drop = (1 - a) * s * -0.8; c.save(); c.translate(x, y + drop); c.rotate(tilt); c.globalAlpha *= a;
      const lip = (d, f) => { c.beginPath(); c.ellipse(0, y0, w / 2 + d, s * 0.075 + d * 0.3, 0, f ? 0 : Math.PI, f ? Math.PI : tau); };
      if (!front) { for (const q of [-1, 1]) for (const [d, col] of [[1.6, 'rgba(0,0,0,.4)'], [0, '#cfa766']]) line(c, [[q * w * 0.47 + d, y0 + d], [d, -s * 0.92 + d]], col, 3.4); box(c, -8, -s * 0.96, 16, 13, 4, fade(c, -8, 0, 8, 0, ...IRON)); c.beginPath(); c.ellipse(0, y0, w / 2, s * 0.075, 0, 0, tau); c.fillStyle = '#2c1b0d'; c.fill(); lip(0, false); c.strokeStyle = '#8a6032'; c.lineWidth = 8; c.stroke(); c.restore(); return; }
      c.beginPath(); c.moveTo(-w / 2, y0); c.bezierCurveTo(-w * 0.47, y0 + h * 0.6, -w * 0.4, y1, -w * 0.3, y1); c.lineTo(w * 0.3, y1); c.bezierCurveTo(w * 0.4, y1, w * 0.47, y0 + h * 0.6, w / 2, y0); c.ellipse(0, y0, w / 2, s * 0.075, 0, 0, Math.PI); c.closePath(); c.fillStyle = fade(c, -w / 2, 0, w / 2, 0, '#8a5c2c', '#d3a25c', '#b3803f', '#5a3a18'); c.fill(); c.strokeStyle = '#2e1b0a'; c.lineWidth = 1.6; c.stroke(); c.save(); c.clip();
      for (let j = 0; j < 7; j++) for (let i = 0; i < 12; i++) { const X0 = -w / 2 + (i + (j % 2) * 0.5) * w / 11.5, Y0 = y0 + s * 0.06 + j * h / 7.4; c.beginPath(); c.ellipse(X0, Y0, w / 25, h / 19, 0, 0, tau); c.fillStyle = (i + j) % 2 ? 'rgba(255,224,160,.32)' : 'rgba(60,32,8,.34)'; c.fill(); } c.restore();
      lip(0, true); c.strokeStyle = '#3a220c'; c.lineWidth = 11; c.stroke(); lip(0, true); c.strokeStyle = '#d9ad68'; c.lineWidth = 7.5; c.stroke(); c.setLineDash([5, 7]); lip(0, true); c.strokeStyle = '#8a5c2c'; c.lineWidth = 7.5; c.stroke(); c.setLineDash([]);
      // the lantern underneath swings a little later than the basket
      c.translate(0, y1); c.rotate(-tilt * 1.7); glow(c, 0, s * 0.2, s * 0.62, '#ffb84d', 0.75); line(c, [[0, 0], [0, s * 0.08]], '#2a2f35', 2.5); box(c, -s * 0.055, s * 0.1, s * 0.11, s * 0.17, 4, fade(c, 0, s * 0.1, 0, s * 0.27, '#fff6cf', '#ffd46a', '#ff9d2e')); for (const q of [-1, 0, 1]) line(c, [[q * s * 0.052, s * 0.1], [q * s * 0.052, s * 0.27]], '#23282e', 2.4); poly(c, [[-s * 0.075, s * 0.1], [s * 0.075, s * 0.1], [0, s * 0.045]], '#3a424b', '#14171b', 1); box(c, -s * 0.07, s * 0.265, s * 0.14, s * 0.028, 2, '#3a424b');
      if (r.bulbs) { c.restore(); c.save(); c.translate(x, y + drop); c.rotate(tilt); c.globalAlpha *= a; bow(c, 0, y0 + s * 0.12, s * 0.2, rideBow()); string(r, Array.from({ length: 6 }, (_, i) => { const q = i / 5 * 2 - 1; return [q * w * 0.44, y0 + s * 0.09 + (1 - q * q) * s * 0.13]; }).filter((_, i) => i !== 9), s * 0.02); }
      c.restore();
    },
    air(k) { for (let i = 0; i < 16; i++) { const u = frac(noise(i) - k.t * 0.22 * (1 + noise(i + 3))), x = k.x + (noise(i + 5) - 0.5) * B * 2, y = k.y - k.sy + (u - 0.5) * B * 2.6; disc(c, x, y, 1 + 1.6 * noise(i + 8), rgba('#ffe2a8', 0.4 * k.go * Math.sin(u * Math.PI))); } },
  };
}

// ---------- the steel workshop: a mine cart on a rail that winds down round a pillar ----------
function cart(r) {
  const { c, big: B, X } = r, R = r.wide ? B * 0.95 : Math.min(B * 0.76, r.W / 2 - B * 0.44), drop = r.y1 - r.y0, n = Math.max(2, Math.round(drop / 560)), foot = B * 0.6, rail = u => { const a = u * n * tau; return [X + Math.sin(a) * R, r.y0 + foot + drop * u, Math.cos(a)]; };
  const wide = z => 1 + 0.12 * z; // nearer is bigger
  const strip = (k, near, part) => { // the rails and their sleepers, only the turns on this side of the pillar
    const N = n * 44, y = q => q - k.sy; c.save(); c.globalAlpha *= k.a;
    for (let i = 0; i < N; i++) { const p = rail(i / N), q = rail((i + 1) / N); if ((p[2] > 0) !== near || y(p[1]) < -40 || y(p[1]) > r.H + 40 || (part !== undefined && (Math.abs(i / N - k.u) * n < 0.3) !== part)) continue; const dim = near ? 0 : 0.32, g = 7.5 * wide(p[2]);
      if (i % 2 === 0) { const w = 17 * wide(p[2]); line(c, [[p[0] - w * 0.25, y(p[1]) - g * 1.1], [p[0] + w * 0.25, y(p[1]) + g * 1.5]], deep('#7a5636', dim), 6); }
      for (const s of [-1, 1]) { const o = s * g; line(c, [[p[0], y(p[1]) + o + 1.5], [q[0], y(q[1]) + o + 1.5]], '#14181c', 7 * wide(p[2])); line(c, [[p[0], y(p[1]) + o], [q[0], y(q[1]) + o]], deep(i % 2 ? '#c3ccd4' : '#aab4bd', dim), 4.6 * wide(p[2])); }
      if (i % 11 === 5 && Math.abs(p[2]) > 0.2) { const near2 = clamp(1 - Math.abs(p[1] - k.y - foot) / 240, 0, 1); if (r.bulbs) string({ ...r, bulbs: Object.assign([r.bulbs[(i / 11 | 0) % 5]], { lamp: r.bulbs.lamp }) }, [[p[0], y(p[1]) + g + 9]], 3.8 * wide(p[2]), near2, i / 11 | 0); else { glow(c, p[0], y(p[1]) + g + 8, 16 + 14 * near2, r.design.accent, 0.4 + 0.5 * near2); disc(c, p[0], y(p[1]) + g + 8, 3, light(r.design.accent, 0.4)); } }
    }
    c.restore();
  };
  return {
    late: 1.9, // it sets off slowly: somebody has to catch up with it (book-drop.js)
    way: (u, t) => { const [x, y, z] = rail(u), a = u * n * tau, slope = Math.atan2(drop / (n * tau), R * Math.abs(Math.cos(a)) + 60) * (Math.cos(a) > 0 ? 1 : -1) * Math.min(1, u * 14, (1 - u) * 14); return { x, y: y - foot + Math.sin(t * 31) * 1.1 * Math.sin(u * Math.PI), tilt: slope * 0.34 + 0.09 * Math.sin(a) * Math.sin(u * Math.PI), size: B * wide(z) * 0.94, z }; },
    back(k) {
      const top = Math.max(-40, r.y0 + foot * 0.2 - k.sy), end = Math.min(r.H + 40, r.y1 + B * 0.5 - k.sy); strip(k, false);
      c.save(); c.globalAlpha *= k.a; const w = B * 0.13; c.fillStyle = fade(c, X - w, 0, X + w, 0, '#8d98a3', '#cfd7de', '#6b7580', '#363d45'); c.fillRect(X - w, top, w * 2, end - top); down(r, k, r.y0 + foot, 92, (y, q, i) => { box(c, X - w - 5, q - 6, w * 2 + 10, 12, 2, fade(c, X - w, 0, X + w, 0, ...STEEL)); for (const s of [-0.7, 0.7]) disc(c, X + s * w, q, 2.4, '#2a3036'); if (i % 2) for (let j = 0; j < 4; j++) poly(c, [[X - w + j * w * 0.5, q + 58], [X - w + (j + 0.5) * w * 0.5, q + 58], [X - w + (j + 0.9) * w * 0.5, q + 38], [X - w + (j + 0.4) * w * 0.5, q + 38]], '#e8b92c'); }); c.restore();
      strip(k, true, k.z >= 0 ? undefined : true); this.last = k;
    },
    front(k) { if (k.z < 0) strip(k, true, false); },
    holder(x, y, s, tilt, a, front) {
      const k = this.last, turn = k ? Math.abs(k.z) : 1, w = s * (0.6 + 0.24 * turn), h = s * 0.46, y1 = s * 0.5, y0 = y1 - h; c.save(); c.translate(x + (1 - a) * -s * 1.4, y); c.rotate(tilt); c.globalAlpha *= Math.min(1, a * 1.6);
      if (!front) { poly(c, [[-w * 0.56, y0], [w * 0.56, y0], [w * 0.5, y0 - s * 0.06], [-w * 0.5, y0 - s * 0.06]], '#23282e', '#0e1114', 1.5); c.restore(); return; }
      const roll = (k ? k.y : 0) / 13; for (const q of [-1, 1]) wheel(c, q * w * 0.32, y1 + s * 0.05, s * 0.095, roll, STEEL, 5);
      poly(c, [[-w * 0.58, y0], [w * 0.58, y0], [w * 0.46, y1], [-w * 0.46, y1]], fade(c, -w / 2, y0, w / 2, y1, '#9aa5af', '#6d7883', '#3e464e'), '#14171b', 2); poly(c, [[-w * 0.55, y0 + h * 0.36], [w * 0.55, y0 + h * 0.36], [w * 0.53, y0 + h * 0.56], [-w * 0.53, y0 + h * 0.56]], r.design.base); line(c, [[-w * 0.54, y0 + h * 0.37], [w * 0.54, y0 + h * 0.37]], 'rgba(255,255,255,.5)', 1.6);
      box(c, -w * 0.61, y0 - s * 0.035, w * 1.22, s * 0.075, 3, fade(c, 0, y0 - s * 0.03, 0, y0 + s * 0.04, '#e8eef3', '#8d98a3', '#4a535d')); for (const q of [-1, 1]) { line(c, [[q * w * 0.4, y0 + s * 0.05], [q * w * 0.34, y1 - 3]], 'rgba(20,24,28,.55)', 4); for (const v of [0.18, 0.8]) disc(c, q * w * (0.5 - 0.09 * v), y0 + h * v, s * 0.016, '#dfe6ec'); }
      // its lamp looks where it is going
      const d = k && Math.cos(k.u * n * tau) < 0 ? -1 : 1, lx = d * w * 0.56, ly = y0 + h * 0.2; c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(lx, 0, lx + d * s * 1.1, 0); g.addColorStop(0, 'rgba(255,232,170,.5)'); g.addColorStop(1, 'rgba(255,232,170,0)'); c.globalAlpha *= 0.4 + 0.6 * turn; poly(c, [[lx, ly - 6], [lx + d * s * 1.1, ly - s * 0.3], [lx + d * s * 1.1, ly + s * 0.36], [lx, ly + 6]], g); c.restore(); disc(c, lx, ly, s * 0.06, '#2a3036'); disc(c, lx + d * 2, ly, s * 0.044, '#fff3c4');
      if (r.bulbs) { bow(c, 0, y0 + s * 0.06, s * 0.19, rideBow()); string(r, Array.from({ length: 6 }, (_, i) => { const q = i / 5 * 2 - 1; return [q * w * 0.52, y0 + s * 0.05 + (1 - q * q) * s * 0.09]; }), s * 0.02); }
      c.restore();
    },
    air(k) { // sparks where it leans into a bend
      const bend = 1 - Math.abs(k.z), s = Math.sign(Math.sin(k.u * n * tau)) || 1; c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 22; i++) { const u = frac(noise(i) + k.t * (1.6 + noise(i + 2))), x = k.x + s * B * 0.2 + s * u * B * (0.2 + 0.5 * noise(i + 4)), y = k.y - k.sy + foot * 0.95 - u * B * 0.4 * noise(i + 6) + u * u * B * 0.5; line(c, [[x, y], [x - s * 9 * (1 - u), y - 5 * (1 - u)]], rgba(i % 3 ? '#ffd27a' : '#fff6d8', (1 - u) * bend * k.go), 2.2 * (1 - u) + 0.6); } c.restore();
    },
  };
}

// An arm like those of the line, from its foot at a to its jaws at b (screen pixels): L how long each half of it is, side which
// way its elbow points, jaw how far each claw is from the middle, drop how far down they reach.
export function robotArm(c, a, b, { L, side = 1, jaw, drop, accent }) {
  const Y = ['#ffd75a', '#f2ab1d', '#a86a08'], d = clamp(Math.hypot(b[0] - a[0], b[1] - a[1]), 12, L * 2 - 2), to = Math.atan2(b[1] - a[1], b[0] - a[0]), q = to + side * Math.acos(clamp(d / (2 * L), -1, 1)), el = [a[0] + Math.cos(q) * L, a[1] + Math.sin(q) * L];
  const limb = (p, r, w0, w1) => { const v = [r[0] - p[0], r[1] - p[1]], l = Math.hypot(...v) || 1, m = [-v[1] / l, v[0] / l]; poly(c, [[p[0] + m[0] * w0, p[1] + m[1] * w0], [r[0] + m[0] * w1, r[1] + m[1] * w1], [r[0] - m[0] * w1, r[1] - m[1] * w1], [p[0] - m[0] * w0, p[1] - m[1] * w0]], fade(c, p[0] - m[0] * w0, p[1] - m[1] * w0, p[0] + m[0] * w0, p[1] + m[1] * w0, ...Y), '#231a08', 2); };
  box(c, a[0] - 20, a[1] - 7, 40, 22, 5, fade(c, a[0] - 20, 0, a[0] + 20, 0, ...STEEL)); disc(c, ...a, 16, '#14171b'); disc(c, ...a, 13.5, fade(c, a[0] - 14, a[1] - 14, a[0] + 14, a[1] + 14, ...Y)); limb(a, el, 10, 8); limb(el, b, 8, 5.5); disc(c, ...el, 11.5, '#14171b'); disc(c, ...el, 9.5, fade(c, el[0] - 9, el[1] - 9, el[0] + 9, el[1] + 9, ...STEEL)); disc(c, ...el, 3.4, accent); disc(c, ...a, 4.5, '#3a2a08');
  bar(c, [b[0] - jaw, b[1]], [b[0] + jaw, b[1]], 8, IRON); disc(c, ...b, 7, fade(c, b[0] - 7, 0, b[0] + 7, 0, ...STEEL)); for (const e of [-1, 1]) { bar(c, [b[0] + e * jaw, b[1]], [b[0] + e * jaw * 0.96, b[1] + drop], 5.5, IRON); disc(c, b[0] + e * jaw * 0.96, b[1] + drop, 3.2, accent); }
}

// ---------- the assembly line: belts that run back and forth, and an arm that hands it down from each to the next ----------
function conveyor(r) {
  const { c, big: B, X, H } = r, A = r.wide ? B * 1.15 : Math.min(B * 0.66, r.W / 2 - B * 0.42), drop = r.y1 - r.y0, n = Math.max(3, Math.round(drop / (r.wide ? 430 : 390))), step = drop / n, BELT = 0.56, foot = B * 0.6;
  // belts 0 to n: the first starts in the middle, the last ends there; between two of them an arm at the side
  const at = u => { const p = clamp(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(p)), f = p - i, s = i % 2 ? -1 : 1, from = i ? -s * A : 0, y = r.y0 + i * step; // ends each step on the next belt's start
    if (f < BELT) { const v = f / BELT; return { x: lerp(from, s * A, v < 0.5 ? 2 * v * v : 1 - 2 * (1 - v) ** 2), y, i, s, arm: 0 }; }
    const v = (f - BELT) / (1 - BELT), last = i === n - 1, e = ease(v), out = Math.sin(v * Math.PI) * B * (r.wide ? 0.34 : 0.1); return { x: last ? lerp(s * A, 0, ease(clamp((v - 0.25) / 0.75, 0, 1))) : s * (A + out), y: y - Math.sin(Math.min(1, v * 3.2) * Math.PI / 2) * 20 * (1 - v) + step * e, i, s, arm: v }; };
  const X2 = x => X + x;
  const belt = (k, i, from, to) => { const y = r.y0 + i * step + foot, q = y - k.sy; if (q < -60 || q > H + 60) return; const [a, b] = [Math.min(from, to) - B * 0.36, Math.max(from, to) + B * 0.36], s = i % 2 ? -1 : 1, h = 26, near = clamp(1 - Math.abs(k.y + foot - y) / (step * 0.7), 0, 1), run = k.t * 60 * s * (0.3 + 0.7 * near);
    for (const x of [a + 30, b - 30]) { bar(c, [X2(x), q + h], [X2(x), q + h + 34], 9, IRON); box(c, X2(x) - 14, q + h + 30, 28, 7, 2, '#3a424b'); }
    box(c, X2(a), q, b - a, h, h / 2, fade(c, 0, q, 0, q + h, '#4d565f', '#2a3037', '#14181c')); c.save(); c.beginPath(); c.roundRect(X2(a), q, b - a, h, h / 2); c.clip(); for (let x = a - 40 + ((run % 22) + 22) % 22; x < b + 20; x += 22) line(c, [[X2(x), q], [X2(x + s * 5), q + 6]], '#8a949d', 3); for (let x = a + 13; x <= b - 12; x += (b - a - 26) / Math.round((b - a) / 34)) wheel(c, X2(x), q + h / 2 + 1, 7.5, run / 9, STEEL, 3); c.restore();
    c.save(); c.beginPath(); c.rect(X2(a) + 12, q + h, b - a - 24, 7); c.clip(); c.fillStyle = '#f0c02a'; c.fillRect(X2(a), q + h, b - a, 7); for (let x = a; x < b; x += 16) poly(c, [[X2(x), q + h + 7], [X2(x + 8), q + h + 7], [X2(x + 14), q + h], [X2(x + 6), q + h]], '#1b1e22'); c.restore();
    const lx = X2(s > 0 ? b : a) , col = near > 0.02 ? r.design.accent : '#5b6670'; if (r.bulbs) string(r, Array.from({ length: 7 }, (_, j) => [lerp(X2(a) + 16, X2(b) - 16, j / 6), q + h + 13 + (j % 2) * 4]), 3.4, near); else { glow(c, lx, q + h / 2, 26, col, 0.6 * near); disc(c, lx, q + h / 2, 4.5, light(col, 0.3 * near)); } };
  // the arm at the side between belt i and the next: it waits half folded, comes for the key, sets it down, goes back
  const arm = (k, i) => { const s = i % 2 ? -1 : 1, by = r.y0 + (i + 0.5) * step + foot, q = by - k.sy; if (q < -step || q > H + step) return; const p = clamp(k.u, 0, 1) * n, f = p - i, bx = X2(s * (A + B * (r.wide ? 0.95 : 0.5))), hold = f >= BELT && f <= 1, come = clamp((f - BELT + 0.3) / 0.3, 0, 1), leave = clamp((f - 1) / 0.3, 0, 1), here = at((i + BELT) / n), there = at((i + 0.999) / n), rest = [bx - s * B * 0.5, q - B * 0.5], grab = v => [X2(v.x), v.y - B * 0.5 - k.sy], g = hold ? grab(at(k.u)) : f < BELT ? [lerp(rest[0], grab(here)[0], ease(come)), lerp(rest[1], grab(here)[1] - 14 * Math.sin(come * Math.PI), ease(come))] : [lerp(grab(there)[0], rest[0], ease(leave)), lerp(grab(there)[1], rest[1], ease(leave))];
    const L1 = step * (r.wide ? 0.44 : 0.36), L2 = L1, base = [bx, q], d = clamp(Math.hypot(g[0] - base[0], g[1] - base[1]), 20, L1 + L2 - 2), to = Math.atan2(g[1] - base[1], g[0] - base[0]), bend = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), fold = s * bend * lerp(1, -1, ease(clamp((g[1] - base[1]) / (B * 0.5) + 0.5, 0, 1))) * (r.wide ? 1 : -1), el = [base[0] + Math.cos(to + fold) * L1, base[1] + Math.sin(to + fold) * L1], end = [base[0] + Math.cos(to) * d, base[1] + Math.sin(to) * d], Y = ['#ffd75a', '#f2ab1d', '#a86a08'];
    box(c, bx - 26, q - 8, 52, 30, 6, fade(c, bx - 26, 0, bx + 26, 0, ...STEEL)); disc(c, bx, q, 21, '#14171b'); disc(c, bx, q, 18, fade(c, bx - 18, q - 18, bx + 18, q + 18, ...Y));
    const limb = (a, b, w0, w1) => { const v = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...v) || 1, m = [-v[1] / l, v[0] / l]; poly(c, [[a[0] + m[0] * w0, a[1] + m[1] * w0], [b[0] + m[0] * w1, b[1] + m[1] * w1], [b[0] - m[0] * w1, b[1] - m[1] * w1], [a[0] - m[0] * w0, a[1] - m[1] * w0]], fade(c, a[0] - m[0] * w0, a[1] - m[1] * w0, a[0] + m[0] * w0, a[1] + m[1] * w0, ...Y), '#231a08', 2); };
    limb(base, el, 14, 11); limb(el, end, 11, 7); disc(c, ...el, 15, '#14171b'); disc(c, ...el, 12.5, fade(c, el[0] - 12, el[1] - 12, el[0] + 12, el[1] + 12, ...STEEL)); disc(c, ...el, 4.5, r.design.accent); disc(c, bx, q, 6, '#3a2a08');
    const shut = hold ? 1 : f < BELT ? clamp((come - 0.7) / 0.3, 0, 1) : 1 - clamp(leave / 0.2, 0, 1), jaw = lerp(B * 0.31, B * 0.21, shut); bar(c, [end[0] - jaw, end[1]], [end[0] + jaw, end[1]], 11, IRON); disc(c, ...end, 9, fade(c, end[0] - 9, 0, end[0] + 9, 0, ...STEEL)); for (const e of [-1, 1]) { bar(c, [end[0] + e * jaw, end[1]], [end[0] + e * jaw * 0.94, end[1] + B * 0.2], 7, IRON); disc(c, end[0] + e * jaw * 0.94, end[1] + B * 0.2, 4, r.design.accent); } if (r.bulbs) string(r, [[lerp(base[0], el[0], 0.5), lerp(base[1], el[1], 0.5)], [lerp(el[0], end[0], 0.5), lerp(el[1], end[1], 0.5)]], 4.4); };
  return {
    late: 2.4,
    way: (u, t) => { const p = at(u), v = at(u + 0.004), sway = (v.x - p.x) * 0.012; return { x: X2(p.x), y: p.y, tilt: clamp(p.arm ? 0.1 * Math.sin(p.arm * tau) * p.s : -sway, -0.14, 0.14), size: B }; },
    back(k) { c.save(); c.globalAlpha *= k.a; for (let i = 0; i < n; i++) { const s = i % 2 ? -1 : 1; belt(k, i, i ? -s * A : 0, s * A); } c.restore(); },
    front(k) { c.save(); c.globalAlpha *= k.a; for (let i = 0; i < n; i++) arm(k, i); c.restore(); },
    holder(x, y, s, tilt, a, front) { // a cradle that keeps the key standing
      const w = s * 0.66, y1 = foot, h = s * 0.2; c.save(); c.translate(x, y + (1 - a) * s * 0.5); c.rotate(tilt); c.globalAlpha *= a;
      if (!front) { for (const q of [-1, 1]) { bar(c, [q * w * 0.4, y1 - h], [q * w * 0.4, -s * 0.28], 6, STEEL); } bar(c, [-w * 0.4, -s * 0.28], [w * 0.4, -s * 0.28], 6, STEEL); c.restore(); return; }
      box(c, -w / 2, y1 - h, w, h - 3, 6, fade(c, 0, y1 - h, 0, y1, light(r.design.base, 0.35), r.design.base, deep(r.design.base, 0.4)), '#14171b', 2); box(c, -w / 2, y1 - h, w, 8, 4, fade(c, 0, y1 - h, 0, y1 - h + 8, '#fff', '#b9c3cc')); for (const q of [-1, 1]) box(c, q * w * 0.36 - 7, y1 - h - 8, 14, 18, 3, fade(c, q * w * 0.36 - 7, 0, q * w * 0.36 + 7, 0, ...STEEL)); for (let i = 0; i < 5; i++) disc(c, (i - 2) * w * 0.12, y1 - h * 0.34, 3.4, SCAN[i]);
      if (r.bulbs) { bow(c, 0, y1 - h * 0.7, s * 0.17, rideBow()); string(r, [-0.42, -0.25, 0.25, 0.42].map((q, i) => [q * w, y1 - h * 0.62 + (i % 3 ? 5 : 0)]), s * 0.021); }
      c.restore();
    },
    air() {},
  };
}
const SCAN = ['#ff5148', '#4f9dff', '#ffd23f', '#58d86a', '#ff86c8'];

// ---------- the control room: a glass capsule in a glass tube, its collars lighting as it goes through them ----------
function capsule(r) {
  const { c, big, X, design, era, bulbs } = r, mix = (col, u) => window.SentaiKeyTurnKit.mix('#3a424b', light(col, 0.3), u);
  return {
    late: 0.4,
    way: (u, t) => ({ x: X, y: lerp(r.y0, r.y1, u), tilt: 0.1 * Math.sin(t * 9) * Math.sin(u * Math.PI) * 0.35, size: big }),
    back({ a, grow, sy, y }) {
      const w = big * 0.36, top = lerp(r.y0 + big * 0.2, r.y0 - big * 1.1, grow) - sy, bottom = r.y1 + big * 0.25 - sy, T = Math.max(-40, top), Bm = Math.min(r.H + 40, bottom); if (Bm <= T) return;
      c.save(); c.globalAlpha *= a; c.fillStyle = fade(c, X - w, 0, X + w, 0, 'rgba(255,255,255,.34)', rgba(era.glass, 0.12), rgba(era.glass, 0.05), rgba(era.glass, 0.16), 'rgba(255,255,255,.26)'); c.fillRect(X - w, T, 2 * w, Bm - T); for (const k of [-1, 1]) line(c, [[X + k * w, T], [X + k * w, Bm]], rgba(light(era.glass, 0.4), 0.85), 2); line(c, [[X - w * 0.62, T], [X - w * 0.62, Bm]], 'rgba(255,255,255,.4)', 3);
      for (let i = 0, step = 104; r.y0 - big + i * step < r.y1 + big * 0.3; i++) { const cy = r.y0 - big + i * step, q = cy - sy; if (q < T - 20 || q > Bm + 20) continue; const near = clamp(1 - Math.abs(cy - y) / 190, 0, 1);
        c.fillStyle = fade(c, X - w, 0, X + w, 0, ...STEEL); c.fillRect(X - w - 6, q - 7, 2 * w + 12, 14); c.fillStyle = mix(design.accent, near); c.fillRect(X - w - 6, q - 2, 2 * w + 12, 4);
        if (bulbs) for (const k of [-1, 0, 1]) { const col = bulbs[(i * 3 + k + 5) % 5], px = X + k * (w + 5), py = q + (k ? 0 : 9); glow(c, px, py, 15 + 9 * near, col, 0.6 + 0.4 * near); disc(c, px, py, 3.8, light(col, 0.3)); } if (near > 0) glow(c, X, q, w * 1.7, design.accent, near * 0.5); }
      c.restore();
    },
    front() {},
    holder(x, y, s, tilt, a, front) {
      const w = s * 0.62, h = s * 1.2, close = (1 - a) * s * 0.7; c.save(); c.translate(x, y); c.rotate(tilt); c.globalAlpha *= a;
      if (!front) { c.fillStyle = fade(c, -w / 2, 0, w / 2, 0, rgba(design.base, 0.5), rgba(design.base, 0.16), rgba(design.base, 0.42)); c.fillRect(-w / 2, -h / 2, w, h); c.restore(); return; }
      c.fillStyle = fade(c, -w / 2, 0, w / 2, 0, 'rgba(255,255,255,.62)', 'rgba(255,255,255,.05)', 'rgba(255,255,255,.02)', 'rgba(255,255,255,.4)'); c.fillRect(-w / 2, -h / 2, w, h); poly(c, [[-w * 0.36, -h / 2], [-w * 0.2, -h / 2], [-w * 0.32, h / 2], [-w * 0.46, h / 2]], 'rgba(255,255,255,.26)');
      for (const k of [-1, 1]) { const yy = k * (h / 2 + close), hh = s * 0.13; box(c, -w * 0.58, yy - hh / 2, w * 1.16, hh, 5, fade(c, -w * 0.58, 0, w * 0.58, 0, '#5a636d', '#eef2f5', '#8d97a2', '#3a424b'), '#1a1f25'); c.fillStyle = fade(c, -w * 0.58, 0, w * 0.58, 0, ...GOLD, GOLD[1]); c.fillRect(-w * 0.58, yy - 2, w * 1.16, 5); box(c, -w * 0.3, yy + (k > 0 ? hh / 2 : -hh * 1.3), w * 0.6, hh * 0.8, 4, fade(c, -w * 0.3, 0, w * 0.3, 0, light(era.trim, 0.3), era.trim, deep(era.trim, 0.4)), null); }
      if (bulbs) { bow(c, 0, -h / 2 - close - s * 0.02, s * 0.2, rideBow()); string(r, Array.from({ length: 7 }, (_, i) => { const u = i / 6; return [lerp(-w * 0.46, w * 0.46, u), h * 0.3 + Math.sin(u * Math.PI) * s * 0.1]; }), s * 0.018); }
      c.restore();
    },
    air(k) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 34; i++) { const u = frac(noise(i) - k.t * (1.5 + noise(i + 3))), x = k.x + (noise(i + 5) - 0.5) * big * (i % 3 ? 0.72 : 2.4), y = k.y - k.sy - big * 1.6 + u * big * 3.4, l = 40 + 90 * noise(i + 8); line(c, [[x, y], [x, y - l * k.go]], rgba(i % 4 ? '#ffffff' : light(design.accent, 0.3), 0.34 * k.go * Math.sin(u * Math.PI)), 1 + 2 * noise(i)); } c.restore(); },
  };
}

// ---------- the launch silo: nothing holds it but a row of magnetic rings ----------
function rings(r) {
  const { c, big: B, X, design } = r, STEP = 158, RX = B * 0.62, RY = B * 0.17, float = (u, t) => 7 * Math.sin(t * 1.7) + 4 * Math.sin(t * 2.9);
  const ring = (k, near2) => down(r, k, r.y0 - B * 0.2, STEP, (y, q, i) => { // the half behind the key, then the half in front of it
    const d = Math.abs(y - k.y), near = clamp(1 - d / 300, 0, 1) ** 1.6 * (0.35 + 0.65 * k.a), w = RX * (1 + 0.1 * near), h = RY * (1 + 0.16 * near), tip = 0.05 * Math.sin(k.t * 1.1 + i * 1.3) * (1 - near), col = r.bulbs ? r.bulbs[i % 5] : design.accent, arc = v => { c.beginPath(); c.ellipse(X, q, w, h, tip, near2 ? 0 : Math.PI, near2 ? Math.PI : tau); c.lineWidth = v; };
    c.lineCap = 'butt'; if (!near2) { glow(c, X, q, RX * 1.25, col, 0.12 + 0.36 * near); } arc(21); c.strokeStyle = '#10151b'; c.stroke(); arc(17); c.strokeStyle = near2 ? fade(c, X - w, 0, X + w, 0, '#8f9ca8', '#f6fafc', '#ffffff', '#cfd9e1', '#7c8994') : fade(c, X - w, 0, X + w, 0, '#5a6671', '#93a0ab', '#5a6671'); c.stroke(); arc(6); c.strokeStyle = rgba(light(col, 0.25 + 0.3 * near), 0.55 + 0.45 * near); c.stroke(); c.lineCap = 'round';
    if (near2) for (const a of [0.18, 0.5, 0.82]) { const g = a * Math.PI, x = X + Math.cos(g) * w, Y = q + Math.sin(g) * h; box(c, x - 6, Y - 11, 12, 22, 4, fade(c, x - 6, 0, x + 6, 0, '#fff', '#b4c0ca', '#66727d'), '#1b2229', 1.2); disc(c, x, Y, 2.6, light(col, 0.4)); }
  });
  return {
    late: 1.2,
    way: (u, t) => ({ x: X + 5 * Math.sin(t * 1.3) * (1 - 0.6 * Math.sin(u * Math.PI)), y: lerp(r.y0, r.y1, u) + float(u, t), tilt: 0.07 * Math.sin(t * 1.5) + 0.05 * Math.sin(u * tau * 2), size: B }),
    back(k) { c.save(); c.globalAlpha *= k.a; const T = Math.max(-20, r.y0 - B * 0.6 - k.sy), E = Math.min(r.H + 20, r.y1 + B * 0.4 - k.sy); if (E > T) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = fade(c, X - RX, 0, X + RX, 0, rgba(design.accent, 0), rgba(design.accent, 0.13), rgba(design.accent, 0)); c.fillRect(X - RX, T, RX * 2, E - T); c.restore(); } ring(k, false); c.restore(); },
    front(k) { c.save(); c.globalAlpha *= k.a; ring(k, true);
      // field lines from the two nearest rings lean in to the key
      c.globalCompositeOperation = 'lighter'; const i0 = Math.floor((k.y - r.y0 + B * 0.2) / STEP); for (const i of [i0, i0 + 1]) { const y = r.y0 - B * 0.2 + i * STEP; if (y < r.y0 - B * 0.3 || y > r.y1 + B * 0.3) continue; const near = 1 - Math.abs(y - k.y) / STEP; if (near <= 0) continue; for (const s of [-1, 1]) for (const o of [0, 1]) { c.beginPath(); c.moveTo(X + s * RX * 0.94, y - k.sy); c.quadraticCurveTo(X + s * B * (0.46 + 0.05 * Math.sin(k.t * 5 + o * 2)), lerp(y, k.y, 0.35) - k.sy, k.x + s * B * 0.15, k.y - k.sy + (o - 0.5) * B * 0.5); c.strokeStyle = rgba(light(design.accent, 0.35), 0.5 * near); c.lineWidth = 1.6; c.stroke(); } }
      c.restore(); },
    holder(x, y, s, tilt, a, front) { // two thin hoops turn slowly round it
      const t = performance.now() / 1000; c.save(); c.translate(x, y); c.rotate(tilt); c.globalAlpha *= a; for (const [q, sp] of [[0.5, 0.9], [-0.5, -0.7]]) { const w = Math.abs(Math.cos(t * sp + q)), b = s * 0.64 * (1.5 - 0.5 * a); c.save(); c.rotate(q); c.beginPath(); c.ellipse(0, 0, b * (0.2 + 0.8 * w), b, 0, front ? -Math.PI / 2 : Math.PI / 2, front ? Math.PI / 2 : Math.PI * 1.5); c.strokeStyle = '#1b2229'; c.lineWidth = 5.5; c.stroke(); c.strokeStyle = front ? '#eef4f8' : '#8b99a5'; c.lineWidth = 3.4; c.stroke(); c.restore(); }
      if (front && r.bulbs) { bow(c, 0, -s * 0.6, s * 0.18, rideBow()); string(r, [0, 1, 2, 3, 4].map(i => { const g = Math.PI * (0.2 + 0.15 * i); return [Math.cos(g) * s * 0.6, Math.sin(g) * s * 0.6]; }), s * 0.02); } c.restore(); },
    air(k) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 20; i++) { const u = frac(noise(i) + k.t * 0.35 * (1 + noise(i + 3))), g = noise(i + 7) * tau + k.t, x = k.x + Math.cos(g) * B * 0.46, y = k.y - k.sy + (0.5 - u) * B * 2.4; glow(c, x, y, 7, light(design.accent, 0.3), 0.8 * k.go * Math.sin(u * Math.PI)); } c.restore(); },
  };
}

export const RIDES = [basket, cart, conveyor, capsule, rings];
