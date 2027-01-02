// A new season takes over the lamp on the log button, each in its own way, over the same steel plate (Axel, 2027-01-02: "the icon
// next to the log button having thematic animations as it passes the season"; for Sun Vulcan his own "have it go red hot").
// js/log-lamp.js says when; only then is this file asked for. The plate is 100 wide, its middle at 0, and about 50 px on a
// phone: so one big change each, no fine detail. Nothing flashes: light only swells and sinks, and a blow is force and dust.
// A new one is a function in ACTS, (g, t, k) => paints the moment t (seconds) from nothing, with its length in LONG.
import { clamp, tau, noise, lerp, poly, disc, line, ease } from './base/engine.js';

const INK = '#07090d', AMBER = ['#ffe68a', '#ffc93c', '#ff9d1e'], N = 128, SIDE = 104, HALF = SIDE / 2, VIEW = 112; // the field: N by N over SIDE; the sheet reaches VIEW each way
const part = (t, a, b) => clamp((t - a) / (b - a), 0, 1), soft = (t, a, b) => ease(part(t, a, b)), sheet = n => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
const at = i => ((i % N) + 0.5) / N * SIDE - HALF, down = i => (Math.floor(i / N) + 0.5) / N * SIDE - HALF;

// How far every point is inside a shape (above 0) or outside it, so that one shape can shrink, grow or turn into another.
function field(inside) {
  const far = want => { // the distance to the nearest point where inside is as wanted, one pass along the rows and one along the columns
    const row = new Float32Array(N * N), out = new Float32Array(N * N);
    for (let y = 0; y < N; y++) { let d = 999; for (let x = 0; x < N; x++) row[y * N + x] = d = inside[y * N + x] === want ? 0 : d + 1; d = 999; for (let x = N - 1; x >= 0; x--) { d = inside[y * N + x] === want ? 0 : d + 1; if (d < row[y * N + x]) row[y * N + x] = d; } }
    for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) { let best = 1e9; for (let q = 0; q < N; q++) { const r = row[q * N + x], d = r * r + (q - y) * (q - y); if (d < best) best = d; } out[y * N + x] = Math.sqrt(best); }
    return out;
  };
  const a = far(0), b = far(1); return a.map((v, i) => (v - b[i]) * SIDE / N);
}
async function cutOf(url) {
  const pic = new Image(); pic.src = url.slice(5, -2); await pic.decode(); const c = sheet(N), g = c.getContext('2d', { willReadFrequently: true }), s = 70 / SIDE * N; g.drawImage(pic, (N - s) / 2, (N - s) / 2, s, s);
  const d = g.getImageData(0, 0, N, N).data; return { pic, field: field(Uint8Array.from({ length: N * N }, (_, i) => d[i * 4 + 3] > 127 ? 1 : 0)) };
}

// What the acts work with: the old sign and the new one, and ways to cut, light and dent the plate.
function kit(old, next, px) {
  const shape = sheet(N), sg = shape.getContext('2d'), sd = sg.createImageData(N, N), big = sheet(Math.ceil(SIDE * px)), bg = big.getContext('2d'), rel = sheet(N), rg = rel.getContext('2d'), rd = rg.createImageData(N, N), h = new Float32Array(N * N);
  const K = { old, next,
    // f(i) above 0 is open; paint(c) fills what is open, on a sheet of its own
    open(g, f, paint, { glow = 0, edge = 1, alpha = 1, rim = 'rgba(255,255,255,.5)' } = {}) {
      if (alpha <= 0) return; for (let i = 0; i < N * N; i++) sd.data[i * 4 + 3] = clamp(f(i) * 1.25 + 0.5, 0, 1) * 255; sg.putImageData(sd, 0, 0);
      const cut = fill => { bg.setTransform(1, 0, 0, 1, 0, 0); bg.globalCompositeOperation = 'source-over'; bg.clearRect(0, 0, big.width, big.height); bg.drawImage(shape, 0, 0, big.width, big.height); bg.globalCompositeOperation = 'source-atop'; bg.setTransform(px, 0, 0, px, big.width / 2, big.height / 2); fill(bg); }, put = (x, y) => g.drawImage(big, x - HALF, y - HALF, SIDE, SIDE), flat = col => c => { c.fillStyle = col; c.fillRect(-60, -60, 120, 120); };
      g.save(); g.globalAlpha = alpha; if (edge) { cut(flat(rim)); put(0, edge * 1.9); cut(flat(INK)); put(0, -edge * 1.9); } cut(paint);
      if (glow > 0) { g.globalAlpha = alpha * glow; g.shadowColor = AMBER[2]; for (const r of [6, 13]) { g.shadowBlur = r * px; put(0, 0); } g.shadowBlur = 0; g.globalAlpha = alpha; } put(0, 0); g.restore();
    },
    lamp: (v = 1) => c => { const a = c.createRadialGradient(0, -3, 0, 0, -3, 49); a.addColorStop(0, AMBER[0]); a.addColorStop(0.46, AMBER[1]); a.addColorStop(1, AMBER[2]); c.fillStyle = a; c.fillRect(-60, -60, 120, 120); if (v < 1) { c.fillStyle = `rgba(10,11,14,${0.94 * (1 - v)})`; c.fillRect(-60, -60, 120, 120); } },
    // the sign that was there, going out as it is left alone; shrink: how far its edges have closed
    before(g, v, shrink = 0) { K.open(g, i => old.field[i] - shrink, K.lamp(v), { glow: v, edge: 1 }); },
    // the steel pushed up or down: high(i) is its height, lit from above
    press(g, high, strength = 1) {
      for (let i = 0; i < N * N; i++) h[i] = high(i); const s = N / SIDE;
      for (let i = 0; i < N * N; i++) { const x = i % N, y = (i - x) / N, r = Math.hypot(at(i), down(i)); let v = 0; if (x && y && x < N - 1 && y < N - 1 && r < 47) v = ((h[i + N] - h[i - N]) * 0.62 + (h[i + 1] - h[i - 1]) * 0.3) * s * strength; rd.data.fill(v > 0 ? 255 : 0, i * 4, i * 4 + 3); rd.data[i * 4 + 3] = clamp(Math.abs(v) * (v > 0 ? 105 : 190), 0, 215); }
      rg.putImageData(rd, 0, 0); g.drawImage(rel, -HALF, -HALF, SIDE, SIDE);
    } };
  return K;
}
const steel = (g, v = 1) => { const a = g.createLinearGradient(-17, -47, 17, 47); a.addColorStop(0, '#7f8d9c'); a.addColorStop(0.48, '#4a5765'); a.addColorStop(1, '#2b3440'); g.globalAlpha *= v; g.fillStyle = a; };
const puff = (g, x, y, r, col, a) => { if (a <= 0 || r <= 0) return; const s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, col); s.addColorStop(0.3, col); s.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.save(); g.globalAlpha = a; disc(g, x, y, r, s); g.restore(); };

const ACTS = {
  // Sunlight falls on it, the steel goes red hot from the middle out, the old sign melts shut, the sun melts through, and it cools.
  sunvulcan(g, t, k) {
    const heat = soft(t, 0.25, 1.7) * (1 - soft(t, 2.9, 4.1)), beam = soft(t, 0, 0.6) * (1 - soft(t, 2.3, 3)), shut = soft(t, 0.9, 1.75), thru = soft(t, 1.75, 2.8), cold = soft(t, 2.7, 3.9);
    if (heat > 0) { const r = lerp(14, 74, soft(t, 0.25, 1.9)) * lerp(1, 0.72, cold), a = g.createRadialGradient(0, 0, 0, 0, 0, r); a.addColorStop(0, '#ffd257'); a.addColorStop(0.3, '#ff8a1c'); a.addColorStop(0.62, '#e8300c'); a.addColorStop(0.86, 'rgba(140,16,6,.75)'); a.addColorStop(1, 'rgba(90,8,4,0)'); g.save(); g.globalAlpha = heat; disc(g, 0, 0, 49.5, a); g.restore(); puff(g, 0, 0, 84, 'rgba(255,90,20,.3)', heat * 0.8); }
    if (shut < 1) k.open(g, i => k.old.field[i] - 14 * shut - 0.9 * shut * Math.sin(at(i) * 0.5 + t * 5), k.lamp(), { glow: 1 - shut, rim: heat > 0.5 ? '#ffe08a' : undefined });
    if (thru > 0) { const wob = i => 2.2 * (1 - thru) * Math.sin(Math.atan2(down(i), at(i)) * 5 + t * 3); k.open(g, i => Math.min(k.next.field[i], thru * 41 - Math.hypot(at(i), down(i)) + wob(i)), c => { k.lamp()(c); const w = 1 - cold; if (w > 0) { c.globalAlpha = w * 0.75; c.fillStyle = '#fff3a6'; c.fillRect(-60, -60, 120, 120); c.globalAlpha = 1; } }, { glow: thru, rim: cold < 0.5 ? '#ffb35c' : undefined }); }
    for (let n = 0; n < 2; n++) { const d = part(t, 2 + n * 0.25, 2.9 + n * 0.25); if (d > 0 && d < 1) { const x = n ? 13 : -9, y = 24 + 62 * d * d; line(g, [[x, y - 9 * (1 - d) - 3], [x, y]], '#ff7a18', 4.5); disc(g, x, y, 3.6, '#ffc24a'); } } // two drops of it run off
    if (beam > 0) { g.save(); g.globalCompositeOperation = 'lighter'; const a = g.createLinearGradient(74, -100, -16, 26); a.addColorStop(0, 'rgba(255,222,140,0)'); a.addColorStop(0.35, 'rgba(255,222,140,.085)'); a.addColorStop(0.7, 'rgba(255,214,120,.055)'); a.addColorStop(1, 'rgba(255,214,120,0)'); g.globalAlpha = beam; for (let w = 1; w > 0.15; w -= 0.09) poly(g, [[78 - 25 * w, -96 - 17 * w], [78 + 25 * w, -96 + 17 * w], [-14 + 34 * w, 20 + 24 * w], [-14 - 34 * w, 20 - 24 * w]], a); g.restore(); }
    for (let n = 0; n < 5; n++) { const s = part(t, 2.85 + n * 0.16, 4.15 + n * 0.1); puff(g, (n - 2) * 15 + 5 * Math.sin(t * 2 + n), -18 - 62 * s - 8 * noise(n), 15 + 22 * s, 'rgba(226,232,238,.9)', 0.7 * Math.sin(Math.PI * s)); }
  },
  // The steel cracks like a rough stone and falls away in chips; the gem under it sinks back into the plate and stays as the sign.
  'goggle-v'(g, t, k) {
    const crack = soft(t, 0.35, 1.25), sink = soft(t, 2.75, 3.75), lit = soft(t, 3.1, 4), R = 39;
    if (t < 1.3) k.before(g, 1 - soft(t, 0, 0.9) * 0.85);
    if (t > 1.2) { // the gem, seen from above: a table, and the facets round it
      const cut = i => lerp(R - Math.hypot(at(i), down(i)), k.next.field[i], sink), turn = t * 0.5;
      k.open(g, cut, c => { const RED = ['#5e0620', '#8f0b2e', '#c4143d', '#ef3355', '#ff7f8d', '#ffd3d3']; c.fillStyle = RED[1]; c.fillRect(-60, -60, 120, 120);
        for (let n = 0; n < 8; n++) { const a = n * tau / 8 + 0.39, b = a + tau / 8, m = (a + b) / 2, p = (q, r) => [Math.cos(q) * r, Math.sin(q) * r], shine = v => RED[clamp(Math.floor(2.6 + 2.9 * Math.sin(v - 2.2 + turn * 2)), 0, 5)]; poly(c, [p(a, 21), p(b, 21), p(m, 33)], shine(m)); poly(c, [p(a, 21), p(m, 33), p(a, 46)], shine(m - 1.1)); poly(c, [p(b, 21), p(m, 33), p(b, 46)], shine(m + 1.1)); poly(c, [p(m, 33), p(a, 46), p(b, 46)], shine(m + 2.6)); }
        poly(c, Array.from({ length: 8 }, (_, n) => [Math.cos(n * tau / 8 + 0.39) * 21, Math.sin(n * tau / 8 + 0.39) * 21]), '#e0274b'); const s = lerp(-60, 60, part(t, 1.6, 3)); poly(c, [[s - 9, -60], [s + 9, -60], [s - 11, 60], [s - 29, 60]], 'rgba(255,226,226,.42)');
        if (lit > 0) { c.globalAlpha = lit; k.lamp()(c); c.globalAlpha = 1; } }, { glow: lit });
    }
    // the shell: eleven chips, from the middle out
    const chips = [[0, 0, 15]]; for (let n = 0; n < 4; n++) chips.push([n * tau / 4 + 0.5, 15, 28, tau / 4]); for (let n = 0; n < 7; n++) chips.push([n * tau / 7 + 0.1, 28, R + 1, tau / 7]);
    const rough = (a, r) => r + (r > R ? 0 : 3.4 * Math.sin(a * 5 + r) + 2 * Math.sin(a * 9)), spot = (a, r) => { const q = r < 1 ? 0 : rough(a, r); return [Math.cos(a) * q, Math.sin(a) * q]; }, arc = (a, b, r) => Array.from({ length: 4 }, (_, n) => spot(lerp(a, b, n / 3), r));
    chips.forEach(([a, r0, r1, wide], n) => {
      const pts = n ? [...arc(a, a + wide, r1), ...arc(a, a + wide, r0).reverse()] : arc(0, tau, 15), go = Math.max(0, t - (1.3 + n * 0.085)); if (go > 1.3) return;
      const m = a + (wide ?? 0) / 2, mid = n ? [Math.cos(m) * (r0 + r1) / 2, Math.sin(m) * (r0 + r1) / 2] : [0, 0], dir = n ? Math.cos(m) : 0.15;
      g.save(); g.translate(mid[0] + dir * 46 * go, mid[1] - 34 * go + 165 * go * go); g.rotate(go * 4 * (n % 2 ? 1 : -1)); const s = 1 + 0.16 * Math.sin(Math.PI * part(go, 0, 0.5)); g.scale(s, s); g.translate(-mid[0], -mid[1]); g.globalAlpha = 1 - part(go, 0.85, 1.2);
      if (go > 0) { poly(g, pts.map(([x, y]) => [x + 1.5, y + 3]), '#141a21'); g.save(); steel(g); g.beginPath(); pts.forEach(([x, y], q) => q ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); g.restore(); line(g, [...pts, pts[0]], 'rgba(200,212,222,.55)', 1); }
      else if (t > 1.2) { g.save(); steel(g); g.beginPath(); pts.forEach(([x, y], q) => q ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); g.restore(); }
      if (go === 0 && crack > 0) { const show = clamp(crack * 1.7 - (r0 ?? 0) / R, 0, 1); if (show > 0) { const q = [...pts, pts[0]], e = Math.max(2, Math.ceil(q.length * show)); line(g, q.slice(0, e).map(([x, y]) => [x, y + 1.4]), 'rgba(225,235,242,.6)', 1.5); line(g, q.slice(0, e), INK, 3); } }
      g.restore();
    });
    for (let n = 0; n < 6; n++) { const s = part(t, 1.3 + n * 0.1, 2.2 + n * 0.1); puff(g, (n - 2.5) * 16, 18 + 34 * s, 9 + 13 * s, 'rgba(150,146,140,.7)', 0.5 * Math.sin(Math.PI * s)); }
  },
  // Something goes off behind it: it jumps, bulges, and the dent that is left is the sign. MOVES throws the whole lamp about.
  dynaman(g, t, k) {
    const bang = t - 1.1, out = soft(t, 1.1, 1.28), sag = soft(t, 1.45, 2.3), cut = soft(t, 2.75, 3.75);
    if (bang < 0) { k.before(g, 1 - 0.8 * soft(t, 0.1, 0.9)); return void rumble(g, t); }
    if (out < 1) k.open(g, i => k.old.field[i], k.lamp(0.2), { alpha: (1 - out) ** 2 });
    const ripple = Math.exp(-bang * 3) * 1.5; k.press(g, i => { const r = Math.hypot(at(i), down(i)), dome = 34 * Math.max(0, 1 - (r / 44) ** 2) + ripple * Math.sin(r * 0.5 - bang * 22), dent = clamp(k.next.field[i] + 1.6, 0, 4) * 2.1; return out * lerp(dome, dent, sag); }, lerp(1, 0.9, sag));
    if (cut < 1) { g.save(); g.globalAlpha = (1 - cut) * out * 0.3; puff(g, 0, 0, 46, 'rgba(20,14,10,.9)', (1 - cut) * out * 0.42); g.restore(); } // soot
    if (cut > 0) k.open(g, i => Math.min(k.next.field[i], cut * 42 - Math.hypot(at(i), down(i))), k.lamp(), { glow: cut });
    for (let n = 0; n < 24; n++) { const a = n * tau / 24 + noise(n) * 0.4, s = part(bang, 0, 1.1 + 0.5 * noise(n * 3)), r = lerp(46, 88 + 14 * noise(n * 7), 1 - (1 - s) ** 3); puff(g, Math.cos(a) * r, Math.sin(a) * r - 10 * s, (19 + 26 * s) * (0.7 + 0.6 * noise(n * 11)), n % 2 ? 'rgba(168,150,126,.85)' : 'rgba(120,110,100,.85)', 0.8 * (1 - s) ** 0.8); }
    for (let n = 0; n < 7; n++) { const s = part(bang, 0, 0.95), a = n * tau / 7 + 0.3; if (s < 1) { const x = Math.cos(a) * (50 + 62 * s), y = Math.sin(a) * (50 + 50 * s) + 60 * s * s; g.save(); g.globalAlpha = 1 - s * s; g.translate(x, y); g.rotate(s * 9 + n); poly(g, [[-4, -3], [4, -2], [2, 4]], '#2b333d'); g.restore(); } }
  },
  // One green cell lands on it and divides, and divides, until the cells make the sign.
  bioman(g, t, k) {
    const turn = soft(t, 3, 3.5), lit = soft(t, 3.45, 4.2); if (t < 2.5) k.before(g, 1 - 0.75 * soft(t, 0, 0.8), 9 * soft(t, 1.3, 2.3));
    if (turn > 0) k.open(g, i => k.next.field[i] + 2 * (1 - turn), c => { c.globalAlpha = 1; k.lamp()(c); if (lit < 1) { c.globalAlpha = 1 - lit; c.fillStyle = '#63d94c'; c.fillRect(-60, -60, 120, 120); c.globalAlpha = 1; } }, { glow: lit, alpha: turn });
    if (turn >= 1) return; const fade = 1 - turn, fall = part(t, 0.15, 0.75), land = t - 0.75, squash = land > 0 ? 0.42 * Math.exp(-land * 7) * Math.cos(land * 20) : -0.12 * fall; k.seeds ??= spread(k.next.field, 64);
    const gen = [0.95, 1.3, 1.62, 1.9, 2.15, 2.38], home = soft(t, 2.2, 3); g.save(); g.globalAlpha = fade;
    const cells = []; let count = 1; gen.forEach(b => { if (t >= b) count *= 2; });
    for (let n = 0; n < count; n++) { // each is found by following its halves apart, one division after another
      let x = 0, y = fall < 1 ? -92 * (1 - fall * fall) : 0, r = 19; gen.forEach((b, q) => { if (t < b) return; const s = 1 - (1 - part(t, b, b + 0.3)) ** 3, a = 0.5 + q * 1.35 + 0.35 * noise(q * 5 + (n % (1 << q))), side = (n >> q) & 1 ? 1 : -1, d = [14, 13, 10, 8.5, 6, 4.5][q]; x += Math.cos(a) * side * d * s; y += Math.sin(a) * side * d * s; r *= lerp(1, [0.82, 0.8, 0.79, 0.8, 0.82, 0.84][q], s); });
      const to = k.seeds[n % k.seeds.length]; cells.push([lerp(x, to[0], home) + 0.7 * Math.sin(t * 4 + n * 2), lerp(y, to[1], home) + 0.7 * Math.cos(t * 3.4 + n), lerp(r, 4.1, home)]);
    }
    const sx = 1 + squash, sy = 1 - squash; if (fall < 1 || land < 0.3) g.scale(1, 1);
    for (const [x, y, r] of cells) { g.save(); g.translate(x, y); g.scale(count === 1 ? sx : 1, count === 1 ? sy : 1); disc(g, 0, 0, r + 1.7, '#0c2a10'); g.restore(); }
    for (const [x, y, r] of cells) { g.save(); g.translate(x, y); g.scale(count === 1 ? sx : 1, count === 1 ? sy : 1); const a = g.createRadialGradient(-r * 0.3, -r * 0.4, 0, 0, 0, r); a.addColorStop(0, '#c9ff9a'); a.addColorStop(0.45, '#6fe052'); a.addColorStop(1, '#2b9a35'); disc(g, 0, 0, r, a); if (r > 6) { g.beginPath(); g.ellipse(r * 0.2, r * 0.16, r * 0.48, r * 0.38, 0.6, 0, tau); g.fillStyle = 'rgba(30,140,54,.38)'; g.fill(); } g.restore(); }
    g.restore();
  }
};
const rumble = (g, t) => { for (let n = 0; n < 6; n++) { const s = (t * 2.2 + n / 6) % 1; puff(g, Math.cos(n * 2.4) * 52, Math.sin(n * 2.4) * 52, 4 + 8 * s, 'rgba(150,138,120,.8)', 0.5 * part(t, 0.3, 1) * (1 - s)); } };
const LONG = { sunvulcan: 4.5, 'goggle-v': 4.2, dynaman: 4, bioman: 4.3 };
// What the lamp itself does meanwhile: [x, y] in hundredths of its width, and its size.
const MOVES = { 'goggle-v': t => { const hit = [0.35, 0.8, 1.28].reduce((v, b) => v + (t > b ? Math.exp(-(t - b) * 13) * Math.sin((t - b) * 48) : 0), 0); return [3.2 * hit, 1.6 * hit, 1]; },
  dynaman: t => { if (t < 1.1) { const v = 2.2 * part(t, 0.2, 1.1); return [v * Math.sin(t * 61), v * Math.cos(t * 47), 1]; } const b = t - 1.1, e = Math.exp(-b * 4.2); return [3 * e * Math.sin(b * 40), -9 * e * Math.cos(b * 15), 1 + 0.3 * e * Math.abs(Math.cos(b * 9))]; } };

// Places inside a shape for so many cells, each as far from the others as it can be.
function spread(f, count) {
  const ins = []; for (let i = 0; i < N * N; i += 3) if (f[i] > 0.8) ins.push([at(i), down(i)]); const got = [ins[0]], near = ins.map(() => 1e9);
  while (got.length < count) { const [x, y] = got.at(-1); let best = 0; ins.forEach(([a, b], i) => { near[i] = Math.min(near[i], (a - x) ** 2 + (b - y) ** 2); if (near[i] > near[best]) best = i; }); got.push(ins[best]); } return got;
}

// Plays it on one lamp. from, to: the pictures of both signs (sign() in log-lamp.js). swap() puts the new sign in the lamp; it is
// called at the end, or at once when the button has something to say. Returns how to paint any moment, for a look at it.
export async function play(lamp, id, from, to, swap, hold) {
  let over = false; const end = () => { if (over) return; over = true; swap(); sheetOn?.remove(); lamp.classList.remove('changing'); lamp.style.transform = ''; }; let sheetOn = null;
  try {
    const [old, next] = await Promise.all([cutOf(from), cutOf(to)]), wide = lamp.offsetWidth, dpr = Math.min(3, Math.max(2, devicePixelRatio || 1)), px = wide / 100 * dpr, k = kit(old, next, px); if (!lamp.isConnected || !wide) return end();
    sheetOn = sheet(Math.round(VIEW * 2 * px)); const g = sheetOn.getContext('2d'); g.lineCap = g.lineJoin = 'round';
    const draw = t => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, sheetOn.width, sheetOn.height); g.setTransform(px, 0, 0, px, sheetOn.width / 2, sheetOn.height / 2); ACTS[id](g, t, k); const [x, y, s] = MOVES[id]?.(t) ?? [0, 0, 1]; lamp.style.transform = `translate(${(x * wide / 100).toFixed(2)}px,${(y * wide / 100).toFixed(2)}px) scale(${s.toFixed(3)})`; };
    draw(hold ?? 0); lamp.append(sheetOn); lamp.classList.add('changing'); if (hold !== undefined) return { draw, end };
    const button = lamp.parentElement, t0 = performance.now(); let last = 0;
    await new Promise(done => (function frame(now) { const t = (now - t0) / 1000; if (!lamp.isConnected || t >= LONG[id] || button.dataset.state || document.hidden) return done(); if (now - last > 15) { last = now; draw(Math.max(0, t)); } requestAnimationFrame(frame); })(t0));
  } catch (error) { console.warn('The lamp changed without its animation.', error); }
  end();
}
