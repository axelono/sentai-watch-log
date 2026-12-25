// The season's send-off (Axel, 2026-12-20: "Both, chained"). It plays after the key animation has ended, never over it:
// the key lifts out of the bench into a glass capsule, a shutter seals the empty socket, the capsule drops through the
// floors to the vault with the page riding along, the great door swings open, and the key's case closes and locks behind
// its brass nameplate. The launch key's send-off ends with the whole collection lighting up, first case to last.
// One Web Animation is its clock, like the keys' own scenes, so pausing or speeding up the page's timeline works on it.
import { K, clamp, lerp, tau, noise, rgba, light, deep, fade, line, poly, disc, glow, frac, ease, floorOf, wake } from './engine.js';
import { keyPicture, plateFont } from './props.js';
import { setDoor } from './vault.js';
import { socketSeal, labels } from '../view.js';
import { rideColours, bow } from './festive.js';

const at = (t, a, b) => clamp((t - a) / (b - a), 0, 1), up = (t, a, b) => ease(at(t, a, b));
const GOLD = ['#fff0b0', '#e3ae3c', '#8f5f12'];
const BEAT = { lift: 0.5, glass: 1.5, seal: 2.0, go: 3.5, arrive: 6.7, door: 6.6, open: 8.5, fly: 8.5, home: 9.8, pane: 10.0, lock: 11.0, plate: 11.4, end: 13.4 };

// key: the key's element in the socket; slot: its case in the rack; hold: what keeps the page still (js/animations.js).
export async function play({ key, slot, season, launch = false, hold, state }) {
  const rail = document.querySelector('.rack-rail'), rack = slot.parentElement;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:60;pointer-events:none';
  const c = canvas.getContext('2d'), W = innerWidth, H = innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 1.6);
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.lineCap = c.lineJoin = 'round';
  document.body.append(canvas);
  const wide = W > 740, era = state.era, design = SentaiKeys.designs[season.id] || { base: '#3a6fb0', accent: '#ffcb42' };
  for (let i = 0; i < 30 && !keyPicture(season.id, 'after', 545); i++) await new Promise(r => setTimeout(r, 50));
  const pic = keyPicture(season.id, 'after', 545);
  // everything below is in page pixels; the window only decides what is seen of it
  const boxOf = n => { const b = n.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + scrollY + b.height / 2, w: b.width, h: b.height, top: b.top + scrollY, left: b.left }; };
  const from = boxOf(key), y0 = scrollY, home = () => boxOf(slot.firstElementChild), kase = () => boxOf(slot);
  const big = wide ? 176 : 150, tubeX = wide ? from.x : W / 2, vault = floorOf('vault'), rb = boxOf(rail);
  const y1 = clamp(rb.y - H * 0.5, 0, document.documentElement.scrollHeight - H), ride0 = Math.max(from.y - 40, y0 + H * 0.36), ride1 = vault.top + (wide ? 84 : 70) + big * 0.62;
  const seal = sealFor(launch), bulbs = rideColours(); // on a holiday the tube's collars light in five colours and the capsule has a bow
  const end = BEAT.end + (launch ? 5.2 : 0), clock = canvas.animate([{ opacity: 1 }, { opacity: 1 }], { duration: end * 1000, fill: 'both' });
  key.style.visibility = 'hidden';
  slot.dataset.case = 'open';
  setDoor(0);
  let raf = 0, plated = false;
  const rackEnd = rack.scrollLeft;

  function frame() {
    const t = (clock.currentTime || 0) / 1000;
    c.clearRect(0, 0, W, H);
    // the page rides down with the capsule: a slow start, a fall, a soft stop
    const go = at(t, BEAT.go, BEAT.arrive), sink = go * go * go * (go * (go * 6 - 15) + 10);
    hold.to(lerp(y0, y1, sink));
    const sy = lerp(y0, y1, sink); // drawn against where the page was put, so the two never drift apart
    seal(up(t, BEAT.seal, BEAT.seal + 0.75), up(t, BEAT.seal + 0.7, BEAT.seal + 1.15));
    const doorU = at(t, BEAT.door, BEAT.open + 0.35); setDoor(t < BEAT.door ? 0 : doorU);

    const rise = up(t, 0, BEAT.lift + 0.7), h = home(), fly = up(t, BEAT.fly, BEAT.home);
    let x = lerp(from.x, tubeX, up(t, BEAT.lift, BEAT.glass + 0.3)), y = lerp(from.y, ride0, rise), size = lerp(from.h, big, rise), tilt = 0.05 * Math.sin(t * 2.1) * rise;
    y = lerp(y, ride1, sink); tilt += 0.1 * Math.sin(t * 9) * Math.sin(go * Math.PI) * 0.35;
    if (fly > 0) { const mx = lerp(x, h.x, 0.5), my = Math.min(y, h.y) - (wide ? 90 : 60), a = lerp(x, mx, fly), b = lerp(y, my, fly); x = lerp(a, lerp(mx, h.x, fly), fly); y = lerp(b, lerp(my, h.y, fly), fly); size = lerp(big, h.h, fly); tilt *= 1 - fly; }
    const glass = up(t, BEAT.glass - 0.55, BEAT.glass) * (1 - up(t, BEAT.fly + 0.1, BEAT.home - 0.3)), Y = y - sy;

    tube(t, sink, sy, y);
    // light from the season's own colour, following the key
    c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, Y, size * 1.25, design.base, 0.5 * rise * (1 - up(t, BEAT.home, BEAT.pane))); glow(c, x, Y, size * 0.8, light(design.accent, 0.3), 0.35 * rise * (1 - up(t, BEAT.home, BEAT.pane))); c.restore();
    if (glass > 0) capsule(x, Y, size, tilt, glass, false);
    if (pic && t < BEAT.pane + 0.05) { c.save(); c.translate(x, Y); c.rotate(tilt); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 10; c.shadowOffsetY = 6; const w = size * 240 / 545; c.drawImage(pic, -w / 2, -size / 2, w, size); c.restore(); }
    if (glass > 0) capsule(x, Y, size, tilt, glass, true);
    if (go > 0 && go < 1) wind(x, Y, size, t, Math.sin(go * Math.PI));
    if (fly > 0 && fly < 1) for (let i = 0; i < 26; i++) { const u = frac(noise(i) + t * 0.9), a = noise(i + 9) * tau; glow(c, x + Math.cos(a) * size * 0.5 * u, Y + Math.sin(a) * size * 0.5 * u + 30 * u, 7 * (1 - u), i % 2 ? '#fff3c8' : design.accent, 1 - u); }

    if (t > BEAT.home) lockUp(t, sy, h);
    if (t > BEAT.plate && !plated) { plated = true; nameplate(); }
    if (launch) finale(t - BEAT.end + 0.6, sy);
    wake();
    if (clock.playState === 'finished' || clock.playState === 'idle' || !canvas.isConnected) return;
    raf = requestAnimationFrame(frame);
  }

  // ---- the pieces ----
  // The glass tube from the bench to the vault, its collars lighting as the capsule goes through them.
  function tube(t, sink, sy, y) {
    const a = up(t, BEAT.glass - 0.2, BEAT.go) * (1 - up(t, BEAT.arrive + 0.5, BEAT.open)); if (a <= 0) return;
    const r = big * 0.36, X = tubeX, top = lerp(ride0 + big * 0.2, ride0 - big * 1.1, up(t, BEAT.glass, BEAT.go)) - sy, bottom = ride1 + big * 0.25 - sy;
    const T = Math.max(-40, top), Bm = Math.min(H + 40, bottom); if (Bm <= T) return;
    c.save(); c.globalAlpha = a;
    c.fillStyle = fade(c, X - r, 0, X + r, 0, 'rgba(255,255,255,.34)', rgba(era.glass, 0.12), rgba(era.glass, 0.05), rgba(era.glass, 0.16), 'rgba(255,255,255,.26)'); c.fillRect(X - r, T, 2 * r, Bm - T);
    for (const k of [-1, 1]) line(c, [[X + k * r, T], [X + k * r, Bm]], rgba(light(era.glass, 0.4), 0.85), 2);
    line(c, [[X - r * 0.62, T], [X - r * 0.62, Bm]], 'rgba(255,255,255,.4)', 3);
    for (let i = 0, step = 104; ride0 - big + i * step < ride1 + big * 0.3; i++) {
      const cy = ride0 - big + i * step, q = cy - sy; if (q < T - 20 || q > Bm + 20) continue;
      const near = clamp(1 - Math.abs(cy - y) / 190, 0, 1);
      c.fillStyle = fade(c, X - r, 0, X + r, 0, '#dfe6ec', '#77828d', '#c6ced6', '#4a535d'); c.fillRect(X - r - 6, q - 7, 2 * r + 12, 14); c.fillStyle = mixTo(design.accent, near); c.fillRect(X - r - 6, q - 2, 2 * r + 12, 4);
      if (bulbs) for (const k of [-1, 0, 1]) { const col = bulbs[(i * 3 + k + 5) % 5], px = X + k * (r + 5), py = q + (k ? 0 : 9); glow(c, px, py, 15 + 9 * near, col, 0.6 + 0.4 * near); disc(c, px, py, 3.8, light(col, 0.3)); }
      if (near > 0) glow(c, X, q, r * 1.7, design.accent, near * 0.5);
    }
    c.restore();
  }
  const mixTo = (col, u) => window.SentaiKeyTurnKit.mix('#3a424b', light(col, 0.3), u);
  function capsule(x, y, s, tilt, a, front) {
    const w = s * 0.62, h = s * 1.2, close = (1 - a) * s * 0.7;
    c.save(); c.translate(x, y); c.rotate(tilt);
    if (!front) { c.globalAlpha = a; c.fillStyle = fade(c, -w / 2, 0, w / 2, 0, rgba(design.base, 0.5), rgba(design.base, 0.16), rgba(design.base, 0.42)); c.fillRect(-w / 2, -h / 2, w, h); c.restore(); return; }
    c.globalAlpha = a;
    c.fillStyle = fade(c, -w / 2, 0, w / 2, 0, 'rgba(255,255,255,.62)', 'rgba(255,255,255,.05)', 'rgba(255,255,255,.02)', 'rgba(255,255,255,.4)'); c.fillRect(-w / 2, -h / 2, w, h);
    poly(c, [[-w * 0.36, -h / 2], [-w * 0.2, -h / 2], [-w * 0.32, h / 2], [-w * 0.46, h / 2]], 'rgba(255,255,255,.26)');
    for (const k of [-1, 1]) {
      const yy = k * (h / 2 + close), hh = s * 0.13;
      c.fillStyle = fade(c, -w * 0.58, 0, w * 0.58, 0, '#5a636d', '#eef2f5', '#8d97a2', '#3a424b'); c.beginPath(); c.roundRect(-w * 0.58, yy - hh / 2, w * 1.16, hh, 5); c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#1a1f25'; c.stroke();
      c.fillStyle = fade(c, -w * 0.58, 0, w * 0.58, 0, ...GOLD, GOLD[1]); c.fillRect(-w * 0.58, yy - 2, w * 1.16, 5);
      c.fillStyle = fade(c, -w * 0.3, 0, w * 0.3, 0, light(era.trim, 0.3), era.trim, deep(era.trim, 0.4)); c.beginPath(); c.roundRect(-w * 0.3, yy + (k > 0 ? hh / 2 : -hh * 1.3), w * 0.6, hh * 0.8, 4); c.fill();
    }
    if (bulbs) { c.globalAlpha = a; bow(c, 0, -h / 2 - close - s * 0.02, s * 0.2, '#e2303a'); for (let i = 0; i < 7; i++) { const u = i / 6, px = lerp(-w * 0.46, w * 0.46, u), py = h * 0.3 + Math.sin(u * Math.PI) * s * 0.1; glow(c, px, py, s * 0.07, bulbs[i % 5], 0.8); disc(c, px, py, s * 0.018, light(bulbs[i % 5], 0.3)); } }
    c.restore();
  }
  function wind(x, y, s, t, a) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 34; i++) { const u = frac(noise(i) - t * (1.5 + noise(i + 3))), X = x + (noise(i + 5) - 0.5) * s * (i % 3 ? 0.72 : 2.4), yy = y - s * 1.6 + u * s * 3.4, l = 40 + 90 * noise(i + 8); line(c, [[X, yy], [X, yy - l * a]], rgba(i % 4 ? '#ffffff' : light(design.accent, 0.3), 0.34 * a * Math.sin(u * Math.PI)), 1 + 2 * noise(i)); }
    c.restore();
  }
  // The case: the pane comes down (css/rack.css does that part), four bolts turn home, and warm light fills it once.
  function lockUp(t, sy, h) {
    if (t > BEAT.pane && slot.dataset.case === 'open') { slot.firstElementChild.innerHTML = SentaiKeys.renderKey(season.id, 'after'); slot.querySelector('small').textContent = labels.done; slot.dataset.status = 'done'; slot.dataset.case = 'closing'; }
    const k = kase(), x0 = k.left, y0k = k.top - sy, w = k.w, hh = k.h, warm = up(t, BEAT.pane + 0.7, BEAT.lock + 0.5) * (1 - up(t, BEAT.plate + 0.8, BEAT.end));
    c.save(); c.globalCompositeOperation = 'lighter'; c.beginPath();
    for (let i = 0; i < 14; i++) { const a = i * tau / 14 + t * 0.1, d = 0.09, R = hh * (1.05 + 0.3 * noise(i)); c.moveTo(h.x, h.y - sy); c.lineTo(h.x + Math.cos(a - d) * R, h.y - sy + Math.sin(a - d) * R); c.lineTo(h.x + Math.cos(a + d) * R, h.y - sy + Math.sin(a + d) * R); c.closePath(); }
    const g = c.createRadialGradient(h.x, h.y - sy, 10, h.x, h.y - sy, hh * 1.2); g.addColorStop(0, rgba('#ffe9b0', 0)); g.addColorStop(0.42, rgba('#ffe9b0', 0.4 * warm)); g.addColorStop(1, rgba('#ffe9b0', 0)); c.fillStyle = g; c.fill(); glow(c, h.x, h.y - sy, hh * 0.9, '#ffe2a0', 0.16 * warm); c.restore();
    for (let i = 0; i < 4; i++) {
      const b0 = BEAT.lock - 0.35 + i * 0.13, u = up(t, b0, b0 + 0.45), out = up(t, BEAT.end - 0.5, BEAT.end); if (u <= 0) continue;
      const X = x0 + (i % 2 ? w - 9 : 9), Yy = y0k + (i > 1 ? hh - 9 : 9), r = (wide ? 11 : 9) * lerp(2.1, 1, u);
      c.save(); c.globalAlpha = Math.min(1, u * 2) * (1 - out); c.translate(X, Yy); c.rotate((1 - u) * 4.2);
      disc(c, 1, 2, r * 1.08, 'rgba(0,0,0,.55)'); disc(c, 0, 0, r, fade(c, -r, -r, r, r, ...GOLD)); c.beginPath(); for (let q = 0; q < 6; q++) { const a = q * tau / 6; c.lineTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62); } c.closePath(); c.fillStyle = '#5a3a08'; c.fill(); line(c, [[-r * 0.4, 0], [r * 0.4, 0]], '#ffe9a8', 2); c.restore();
    }
  }
  function nameplate() {
    const plate = slot.querySelector('span');
    plate.animate([{ transform: 'rotateX(0)' }, { transform: 'rotateX(90deg)', offset: 0.45 }, { transform: 'rotateX(-14deg)', offset: 0.8 }, { transform: 'rotateX(0)' }], { duration: 900, easing: 'ease-in-out' });
    slot.dataset.case = 'locked';
  }
  // The launch key's ending: the shelf runs back from the last case to the first, every key alight.
  function finale(t, sy) {
    if (t <= 0) return;
    const u = up(t, 0.2, 4.4), a = up(t, 0, 0.8) * (1 - up(t, 4.6, 5.6)); rack.scrollLeft = lerp(rackEnd, 0, u);
    const r = rail.getBoundingClientRect(); c.save(); c.globalCompositeOperation = 'lighter';
    for (const q of rack.children) { const b = q.getBoundingClientRect(); if (b.right < r.left || b.left > r.right) continue; const mid = b.left + b.width / 2, near = clamp(1 - Math.abs(mid - W / 2) / (W * 0.42), 0, 1); glow(c, mid, b.top + b.height * 0.4, b.height * 0.75, '#ffe2a0', a * (0.2 + 0.5 * near)); }
    c.restore();
    c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.font = plateFont(wide ? 76 : 46); const y = r.bottom + (wide ? 96 : 76); c.lineWidth = wide ? 12 : 8; c.strokeStyle = '#1b0a0e'; c.strokeText('ALL KEYS HOME', W / 2, y); c.fillStyle = fade(c, 0, y - 40, 0, y, ...GOLD.slice(0, 2)); c.fillText('ALL KEYS HOME', W / 2, y); c.restore();
  }

  try {
    frame();
    await clock.finished;
  } catch { /* cancelled: tidy up below */ } finally {
    cancelAnimationFrame(raf);
    hold.to(y1);
    setDoor(1); setDoor(null); // left open, also when the ride was skipped before the door had moved
    if (launch) rack.scrollLeft = rackEnd;
    canvas.remove(); clock.cancel(); key.style.visibility = '';
    delete slot.dataset.case;
    wake();
  }
}

// Drives the shutter over the socket: a function of (leaves, stamp), 0 to 1 each.
function sealFor(launch) {
  const box = socketSeal(launch ? 'Closed' : 'Sealed'), [a, b] = box.querySelectorAll('i'), stamp = box.querySelector('b');
  return (u, s) => { a.style.transform = `translateX(${(u - 1) * 101}%)`; b.style.transform = `translateX(${(1 - u) * 101}%)`; stamp.style.opacity = s; stamp.style.transform = `rotate(-9deg) scale(${1 + (1 - s) * 0.9})`; };
}
