// Feeding the television: the next episode stands under the main screen as a thing you can pick up, and dropping it in the slot logs
// it (Axel, 2026-12-26: "the one thing i'll do a lot is log episodes, and there should be something other than just pressing the
// button", and of the ideas "i think feeding the tv wins"). What it is changes with the base: a reel, a cassette, a disc, a data
// card, a crystal. It is an extra hand on the log button and nothing more: it presses that button (js/log-button.js) and watches
// what the button says, so LOG works as it always has, and then the television helps itself. A swipe up or down over it scrolls the
// page as anywhere else; only a pull sideways picks it up, and the slot is at the other end, so nothing is logged by accident.
// On the sample page and a preview it can be fed too, and nothing is logged.
import { clamp, lerp, tau, noise, light, deep, fade, line, poly, disc, glow, ease, moving } from './engine.js';
import { hazard, rivet, plateFont } from './props.js';

const INK = '#0b0d11', BEAM = [31, 39]; // the beam under the floor, on a phone and on a wide page
const box = (g, x, y, w, h, r, fill, edge, lw = 1.5) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (edge) { g.strokeStyle = edge; g.lineWidth = lw; g.stroke(); } };
const write = (g, text, x, y, size, fill, edge, lw = 4) => { g.font = plateFont(size); g.textAlign = 'center'; g.textBaseline = 'middle'; if (edge) { g.strokeStyle = edge; g.lineWidth = lw; g.lineJoin = 'round'; g.strokeText(text, x, y); } g.fillStyle = fill; g.fillText(text, x, y); };

// ---------- the episode, 100 wide, its foot at 50 ----------
const THINGS = [
  (g, n, c) => { // a film reel, its loose end hanging out
    g.beginPath(); g.moveTo(34, 26); g.bezierCurveTo(56, 30, 46, 46, 60, 49); g.strokeStyle = INK; g.lineWidth = 15; g.stroke(); g.strokeStyle = '#4a3326'; g.lineWidth = 11; g.stroke(); g.setLineDash([3, 4]); g.strokeStyle = '#e9d7b0'; g.lineWidth = 7.4; g.stroke(); g.setLineDash([]); g.strokeStyle = '#4a3326'; g.lineWidth = 5; g.stroke();
    disc(g, 0, 0, 50, INK); disc(g, 0, 0, 47, fade(g, -30, -44, 30, 44, '#f2f5f7', '#a9b4bd', '#5d6873')); disc(g, 0, 0, 41, fade(g, -20, -40, 20, 40, '#c9d2d9', '#7f8b96'));
    for (let i = 0; i < 5; i++) { const a = i * tau / 5 - tau / 4, x = Math.cos(a) * 32, y = Math.sin(a) * 32; disc(g, x, y, 10.5, INK); disc(g, x, y, 8.6, '#2c1c14'); g.beginPath(); g.arc(0, 0, 32, a - 0.24, a + 0.24); g.strokeStyle = 'rgba(190,140,96,.6)'; g.lineWidth = 1.6; g.stroke(); }
    disc(g, 0, 0, 22.5, INK); disc(g, 0, 0, 20, '#f6ecd0'); g.beginPath(); g.arc(0, 0, 17.6, 0, tau); g.strokeStyle = c.base; g.lineWidth = 3.4; g.stroke(); write(g, n, 0, 1, 25, '#1c1410');
  },
  (g, n, c) => { // a video cassette
    box(g, -50, -18, 100, 68, 6, INK); box(g, -47, -15, 94, 62, 4, fade(g, 0, -15, 0, 47, '#4b525b', '#2a2f36', '#1a1d22')); box(g, -41, -10, 82, 27, 3, '#f6ecd0', INK, 1.5); box(g, -41, -10, 82, 7, [3, 3, 0, 0], c.base); write(g, 'EP ' + n, 0, 8, 19, '#1c1410');
    box(g, -33, 22, 66, 19, 3, '#0d0f12', '#5b636d', 1.6); for (const x of [-19, 19]) { disc(g, x, 31.5, 8, x < 0 ? '#3b2519' : '#22160f'); disc(g, x, 31.5, 5, '#e9edf0'); for (let i = 0; i < 6; i++) { const a = i * tau / 6; line(g, [[x + Math.cos(a) * 2, 31.5 + Math.sin(a) * 2], [x + Math.cos(a) * 4.6, 31.5 + Math.sin(a) * 4.6]], '#2a2f36', 1.6); } } line(g, [[-46, -13.5], [46, -13.5]], 'rgba(255,255,255,.35)', 1.6);
  },
  (g, n, c) => { // a big disc, half out of its sleeve
    disc(g, 0, -4, 46, INK); const a = g.createConicGradient(0.5, 0, -4); ['#f4f7ff', '#9fd8ff', '#c7a8ff', '#ffc4dc', '#fff3b0', '#b4f5d0', '#f4f7ff', '#8fc4ff', '#d9b8ff', '#ffe2b8', '#f4f7ff'].forEach((q, i) => a.addColorStop(i / 10, q)); disc(g, 0, -4, 43.5, a); for (const r of [38, 32, 26]) { g.beginPath(); g.arc(0, -4, r, 0, tau); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 0.9; g.stroke(); }
    box(g, -47, -6, 94, 56, 4, INK); box(g, -44.5, -3.5, 89, 51, 3, fade(g, -40, 0, 40, 47, light(c.base, 0.3), c.base, deep(c.base, 0.35))); poly(g, [[-44, 47], [-10, -3], [6, -3], [-28, 47]], 'rgba(255,255,255,.16)'); g.beginPath(); g.arc(0, -4, 12, 0, Math.PI); g.fillStyle = INK; g.fill(); write(g, n, 0, 28, 35, '#fff8e2', INK, 6);
  },
  (g, n, c) => { // a data card
    poly(g, [[-36, -40], [20, -40], [38, -22], [38, 50], [-36, 50]], INK, INK, 5); poly(g, [[-34, -38], [19, -38], [36, -21], [36, 48], [-34, 48]], fade(g, -30, -38, 30, 48, '#5670c8', '#27357a', '#141c48'), '#9fe6ff', 2);
    for (let i = 0; i < 6; i++) box(g, -27 + i * 7.6, -35, 5, 13, 1.5, fade(g, 0, -35, 0, -22, '#ffe9a0', '#c98f2a')); for (const [x, y, w] of [[-27, -14, 20], [6, -14, 23], [-27, 37, 34], [16, 37, 13]]) { line(g, [[x, y], [x + w, y]], '#58d8ff', 2.2); disc(g, x + w, y, 2.6, '#bff2ff'); } box(g, -28, -7, 58, 37, 4, '#0a1030', '#58d8ff', 1.6); write(g, n, 1, 12.5, 35, '#d6f7ff'); box(g, -33, 42, 68, 5, 1, c.base);
  },
  (g, n, c) => { // a crystal with the episode in it
    const P = [[0, -50], [30, -28], [30, 26], [0, 50], [-30, 26], [-30, -28]]; glow(g, 0, 0, 62, '#8fe8ff', 0.55); poly(g, P, INK, INK, 5); poly(g, [P[0], P[1], [9, -18], [-9, -18], P[5]], '#f6feff'); poly(g, [P[5], [-9, -18], [-9, 18], P[4]], fade(g, -30, 0, -9, 0, '#8ed9f4', '#d4f6ff')); poly(g, [[-9, -18], [9, -18], [9, 18], [-9, 18]], '#c8f3ff'); poly(g, [[9, -18], P[1], P[2], [9, 18]], fade(g, 9, 0, 30, 0, '#a6e4fb', '#4fa6d6')); poly(g, [P[4], [-9, 18], [9, 18], P[2], P[3]], '#5fb4dd');
    poly(g, [[0, -34], [17, -20], [17, 20], [0, 34], [-17, 20], [-17, -20]], light(c.base, 0.1), 'rgba(255,255,255,.8)', 1.6); write(g, n, 0, 1, 27, '#ffffff', INK, 5);
  }
];
// What it stands on, 100 wide, 26 high, its top at 0.
const STANDS = [
  g => { box(g, -46, 0, 92, 27, 2, INK); for (const y of [2, 14.5]) { box(g, -44, y, 88, 11, 1, fade(g, 0, y, 0, y + 11, '#c08a50', '#8a5a2c')); line(g, [[-38, y + 5], [30, y + 6.5]], 'rgba(60,30,8,.4)', 1.2); } for (const x of [-37, 37]) { box(g, x - 5, 1, 10, 25, 1, '#a06c38', INK, 1); rivet(g, x, 7, 1.8, '#d6dde2'); rivet(g, x, 20, 1.8, '#d6dde2'); } },
  g => { for (const x of [-30, 30]) { disc(g, x, 20, 8, INK); disc(g, x, 20, 4.5, '#9aa6ae'); } box(g, -48, 0, 96, 14, 3, INK); box(g, -46, 2, 92, 10, 2, fade(g, 0, 2, 0, 12, '#aab8ad', '#56645b')); g.save(); g.beginPath(); g.rect(-46, 8, 92, 4); g.clip(); hazard(g, -46, 4, 92, 10); g.restore(); },
  g => { box(g, -48, 0, 96, 15, 7, INK); box(g, -46, 2, 92, 11, 6, '#3c3f4c'); for (let i = 0; i < 6; i++) disc(g, -37 + i * 14.8, 7.5, 4.6, fade(g, 0, 3, 0, 12, '#f2f4f8', '#8b8fa0')); for (const x of [-34, 34]) box(g, x - 4, 14, 8, 13, 1, '#b9bbc8', INK, 1.6); },
  g => { poly(g, [[-44, 0], [44, 0], [30, 9], [-30, 9]], '#2b3770', INK, 2.4); box(g, -7, 9, 14, 13, 0, '#1b2347', INK, 2); box(g, -28, 21, 56, 6, 3, '#39457a', INK, 2); line(g, [[-40, 1.5], [40, 1.5]], '#58d8ff', 2.4); },
  g => { glow(g, 0, 3, 46, '#8fe8ff', 0.7); box(g, -36, 8, 72, 12, 6, fade(g, 0, 8, 0, 20, '#ffffff', '#8795a1'), INK, 2.2); box(g, -18, 5, 36, 5, 2.5, '#bff4ff', INK, 1.2); }
];
// The slot in the strip under the screen: w by h about its middle. open: how far its flap is pushed in. inside(g): what is in its mouth.
const PLATES = [['#7c5029', '#3c220e', '#a8733c', '#6b431f', '#f4e0b0', 'FEED ME'], ['#66726a', '#39433d', '#8f9c92', '#55615a', '#f2f6f2', 'EPISODES'], ['#c9cad4', '#8b8c9b', '#e4e5ec', '#a3a4b2', '#23242c', 'EPISODES'], ['#2b3770', '#151c3c', '#45559c', '#222c5c', '#bff2ff', 'EPISODES'], ['#e6edf2', '#93a2ae', '#ffffff', '#b2c0ca', '#17303c', 'EPISODES']];
function slot(g, stage, w, h, open, hungry, inside) {
  const [a, b, c, d, ink, word] = PLATES[stage], W = w / 2, H = h / 2; if (stage > 2) { g.save(); g.scale(1, 0.5); glow(g, 0, 0, w * 0.64, '#58d8ff', 0.5 + 0.4 * hungry); g.restore(); } box(g, -W - 5, -H - 5, w + 10, h + 10, 6, fade(g, 0, -H - 5, 0, H + 5, a, b), INK, 2.2); line(g, [[-W - 2, -H - 3.4], [W + 2, -H - 3.4]], 'rgba(255,255,255,.35)', 1.2);
  g.save(); g.beginPath(); g.roundRect(-W, -H, w, h, 3); g.clip(); g.fillStyle = '#05060a'; g.fillRect(-W, -H, w, h); const warm = g.createLinearGradient(0, H, 0, -H); warm.addColorStop(0, `rgba(255,178,70,${0.28 + 0.4 * hungry})`); warm.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = warm; g.globalAlpha = open; g.fillRect(-W, -H, w, h); g.globalAlpha = 1; inside?.(g);
  const e = h * (1 - 0.84 * open); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(-W, -H + e, w, 4 * open + 0.01); g.save(); g.translate(0, -H); g.scale(1, e / h); g.fillStyle = fade(g, 0, 0, 0, h, d, c, d); g.fillRect(-W, 0, w, h); line(g, [[-W, h - 1.5], [W, h - 1.5]], 'rgba(255,255,255,.4)', 2); write(g, word, 0, h / 2 + 0.5, h * 0.62, ink); g.restore(); g.fillStyle = `rgba(0,0,0,${0.45 * open})`; g.fillRect(-W, -H, w, e);
  g.restore(); g.beginPath(); g.roundRect(-W, -H, w, h, 3); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
}

// ---------- on the page ----------
const FED = 'sentai-hq:fed', layer = name => { const c = document.createElement('canvas'); c.className = name; c.setAttribute('aria-hidden', 'true'); return c; };
let set = null;
export function dressFeed(stage) {
  const frame = document.querySelector('.console.frame'), button = document.getElementById('log-next'); if (!frame || !button) return;
  if (!set) { set = feeder(frame, button); } set.dress(stage);
}
function feeder(frame, button) {
  const mouth = layer('feed-slot'), stand = layer('feed-stand'), item = layer('feed-item'), dpr = Math.min(3, Math.max(2, devicePixelRatio || 1)), m = mouth.getContext('2d'), s = stand.getContext('2d'), g = item.getContext('2d'); frame.append(mouth, stand, item);
  let stage = -1, L = null, text = '', col = null, mode = 'gone', open = 0, want = 0, hungry = 0, inside = null, job = 0, pull = null, hinted = 0, fed = false; const at = { x: 0, y: 0, turn: 0, sx: 1, sy: 1 };
  try { fed = !!localStorage.getItem(FED); } catch { /* it asks again next time */ }
  const number = () => button.querySelector('.log-ep')?.textContent.match(/\d+/)?.[0] ?? '', able = () => !button.hidden && !button.inert && !['sending', 'logged'].includes(button.dataset.state) && !!number(), pretend = () => button.getAttribute('aria-disabled') === 'true';
  const colours = () => { const d = window.SentaiKeys?.designs?.[button.querySelector('.log-lamp')?.dataset.season]; return { base: d?.base ?? '#376ea7' }; };
  // Where everything is, in the frame's own pixels; the strip under the screen is the set's (--foot, css/screen-sets.css).
  function lay() {
    const W = frame.clientWidth, H = frame.clientHeight, big = W > 620, floor = H + frame.closest('[data-floor]').getBoundingClientRect().bottom - frame.getBoundingClientRect().bottom - BEAM[+big]; if (!W || stage < 0) return false; const foot = parseFloat(getComputedStyle(frame).getPropertyValue('--foot')) || 44, size = Math.min(big ? 92 : 62, (floor - H - 4) / 1.24), w = big ? 176 : 112, h = stage > 2 ? 20 : 24;
    L = { W, H, size, w, h, mx: stage === 4 ? W * 0.24 : 20 + w / 2, my: H - foot / 2 - (stage === 4 ? -2 : stage === 0 ? 5 : 3), rx: W * (big ? 0.67 : 0.79), ry: floor - 4 - size * 0.26 - size / 2 }; return true;
  }
  const fit = (c, w, h, x, y) => { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.cssText = `width:${w}px;height:${h}px;left:${x}px;top:${y}px`; };
  function paint() { if (!lay()) return; const { w, h, size } = L, e = 26; fit(mouth, w + e * 2, h + e * 2, L.mx - w / 2 - e, L.my - h / 2 - e); fit(stand, size * 1.4, size * 0.5, L.rx - size * 0.7, L.ry + size / 2 - size * 0.1); s.setTransform(size / 100 * dpr, 0, 0, size / 100 * dpr, size * 0.7 * dpr, size * 0.1 * dpr); s.save(); s.globalAlpha = 0.4; s.beginPath(); s.ellipse(0, 27, 52, 5, 0, 0, tau); s.fillStyle = '#000'; s.fill(); s.restore(); STANDS[stage](s); fit(item, size * 1.7, size * 1.7, -size * 0.85, -size * 0.85); col = colours(); thing(); gap(); if (mode === 'rest') Object.assign(at, { x: L.rx, y: L.ry }); put(); }
  const draw = c => { c.lineCap = c.lineJoin = 'round'; THINGS[stage](c, text, col); };
  function thing() { text = number() || text; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, item.width, item.height); g.setTransform(L.size / 100 * dpr, 0, 0, L.size / 100 * dpr, item.width / 2, item.height / 2); draw(g); }
  function gap() { m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, mouth.width, mouth.height); m.setTransform(dpr, 0, 0, dpr, mouth.width / 2, mouth.height / 2); m.lineCap = m.lineJoin = 'round'; slot(m, stage, L.w, L.h, open, hungry, inside); }
  function put() { item.style.transform = `translate(${at.x.toFixed(1)}px,${at.y.toFixed(1)}px) rotate(${at.turn.toFixed(3)}rad) scale(${at.sx.toFixed(3)},${at.sy.toFixed(3)})`; item.hidden = mode === 'gone' || mode === 'in'; item.classList.toggle('held', mode === 'drag'); }
  // The flap follows what it wants, a little late; it only runs while it has somewhere to go.
  let running = false; function flap() { if (running) return; running = true; let last = 0; (function step(now) { const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; open += (want - open) * (1 - Math.exp(-dt * 16)); if (Math.abs(want - open) < 0.01) open = want; gap(); if (open !== want || mode === 'in') requestAnimationFrame(step); else running = false; })(performance.now()); }
  const gape = v => { if (want === v && open === v) return; want = v; if (!moving()) open = v; flap(); };
  // Plays f(u) from 0 to 1 over so many seconds; anything newer ends it. Without motion it is simply over.
  const run = (sec, f) => { const mine = ++job; return new Promise(done => { if (!moving()) { f(1); put(); done(mine === job); return; } const t0 = performance.now(); (function step(now) { if (mine !== job) { done(false); return; } const u = clamp((now - t0) / 1000 / sec, 0, 1); f(u); put(); if (u < 1 && frame.isConnected) requestAnimationFrame(step); else done(true); })(t0); }); };
  const hop = (x0, y0, x1, y1, up) => u => { at.x = lerp(x0, x1, u); at.y = lerp(y0, y1, u) - 4 * up * u * (1 - u); };
  const land = () => run(0.34, u => { const q = Math.exp(-u * 4) * Math.cos(u * 15); at.sx = 1 + 0.13 * q; at.sy = 1 - 0.13 * q; at.y = L.ry + L.size * 0.065 * q; at.x = L.rx; at.turn = 0; }).then(ok => { if (ok) { Object.assign(at, { x: L.rx, y: L.ry, sx: 1, sy: 1, turn: 0 }); put(); } });
  async function home(from = at) { mode = 'rest'; gape(0); const { x, y, turn } = from, go = hop(x, y, L.rx, L.ry, 12); if (await run(0.3, u => { go(u * u); at.turn = turn * (1 - u); at.sx = at.sy = lerp(1.14, 1, u); })) await land(); }
  // The next one is thrown in from the side.
  async function next() { inside = null; want = 0; open = Math.min(open, 0.4); if (!able()) { mode = 'gone'; put(); flap(); return; } mode = 'rest'; col = colours(); text = number(); thing(); flap(); const go = hop(L.W + L.size, L.ry - 20, L.rx, L.ry, L.size * 0.9); at.sx = at.sy = 1; if (await run(0.62, u => { go(u); at.turn = 2.4 * (1 - u); })) await land(); }
  // It did not get logged: back it comes.
  async function spit() { inside = null; mode = 'rest'; gape(1); nudge(3); const go = hop(L.mx, L.my, L.rx, L.ry, L.size * 1.1); if (await run(0.6, u => { go(u); const k = ease(clamp(u * 3, 0, 1)); at.sx = lerp(1.2, 1, k); at.sy = lerp(0.2, 1, k); at.turn = Math.sin(u * tau) * 0.5; if (u > 0.3) gape(0); })) await land(); }
  const nudge = a => { if (moving()) frame.animate([0, -a, a * 0.8, -a * 0.5, a * 0.3, 0].map((x, i) => ({ translate: `${x}px ${i % 2 ? a * 0.3 : 0}px` })), { duration: 380, easing: 'ease-out' }); };
  // In it goes: flat, into the mouth, the flap shuts, and the set gives two gulps. byHand: then the button is pressed.
  async function swallow(byHand) {
    mode = 'fly'; gape(1); hungry = 1; const { x, y, turn, sx } = at, far = Math.hypot(x - L.mx, y - L.my), flat = Math.min(1.25, L.w * 0.86 / L.size);
    const there = run(byHand ? 0.2 : clamp(far / 700, 0.35, 0.55), u => { const k = ease(u), f = ease(clamp(u * 2 - 1, 0, 1)); at.x = lerp(x, L.mx, k); at.y = lerp(y, L.my, k) - (byHand ? 0 : 4 * 46 * u * (1 - u)); at.turn = turn * (1 - k); at.sx = lerp(sx, flat, f); at.sy = lerp(sx, 0.2, f); });
    if (!await there) return; mode = 'in'; put(); const t0 = performance.now(); let deep = 0; inside = c => { deep = moving() ? clamp((performance.now() - t0) / 260, 0, 1) : 1; c.save(); const z = L.size / 100 * lerp(1, 0.8, deep); c.translate(0, lerp(0, -3, deep)); c.scale(z * flat, z * 0.2); draw(c); c.restore(); c.fillStyle = `rgba(5,6,10,${deep})`; c.fillRect(-L.w, -L.h, L.w * 2, L.h * 2); }; want = 1; flap();
    setTimeout(() => { want = 0; }, 150); setTimeout(() => nudge(4), 250); setTimeout(() => nudge(2), 640); hungry = 0; if (!byHand) return;
    fed = true; try { localStorage.setItem(FED, '1'); } catch { /* no storage */ }
    setTimeout(() => { if (pretend()) { setTimeout(next, 1500); return; } if (able()) button.click(); if (button.dataset.state !== 'sending') spit(); }, 300); // no token, or a page that can't log: nothing was sent
  }

  // ---------- picking it up ----------
  const point = e => { const r = frame.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, off = () => { const dx = Math.max(0, Math.abs(at.x - L.mx) - L.w / 2), dy = Math.max(0, Math.abs(at.y - L.my) - L.h / 2); return Math.hypot(dx, dy); };
  item.onpointerdown = e => { if (e.button || mode !== 'rest' || !able()) return; const [x, y] = point(e); pull = { id: e.pointerId, x, y, dx: at.x - x, dy: at.y - y, far: 0 }; item.setPointerCapture(e.pointerId); };
  item.onpointermove = e => { if (!pull || e.pointerId !== pull.id) return; const [x, y] = point(e); pull.far = Math.max(pull.far, Math.hypot(x - pull.x, y - pull.y)); if (mode !== 'drag') { if (pull.far < 6) return; job++; mode = 'drag'; } const was = at.x; at.x = x + pull.dx; at.y = y + pull.dy - Math.min(14, pull.far * 0.3); at.turn = lerp(at.turn, clamp((at.x - was) * 0.05, -0.5, 0.5), 0.3); at.sx = at.sy = 1.14; const d = off(); hungry = clamp(1 - d / 150, 0, 1); gape(clamp(1.25 - d / 130, 0, 1)); put(); if (d < 8) { pull = null; swallow(true); } };
  const drop = e => { if (!pull || e.pointerId !== pull.id) return; const held = mode === 'drag'; pull = null; if (!held) { if (e.type === 'pointerup') beg(); return; } hungry = 0; if (e.type === 'pointerup' && off() < 46 && able()) swallow(true); else home({ ...at }); }; item.onpointerup = item.onpointercancel = drop; item.onclick = e => e.stopPropagation(); item.ondragstart = () => false;
  // It hops and the flap opens, to say what goes where: on a tap, and now and then until it has been fed once.
  async function beg() { if (mode !== 'rest' || !moving()) return; gape(0.8); const up = L.size * 0.24; if (await run(0.42, u => { at.y = L.ry - 4 * up * u * (1 - u); at.x = L.rx - 10 * Math.sin(Math.PI * u); at.turn = -0.25 * Math.sin(Math.PI * u); })) await land(); if (mode === 'rest') gape(0); }
  new IntersectionObserver(([e]) => { clearInterval(hinted); if (e.isIntersecting && !fed) { setTimeout(() => { if (!fed) beg(); }, 1600); hinted = setInterval(() => { if (fed) clearInterval(hinted); else if (!document.hidden && able()) beg(); }, 14000); } }, { threshold: 0.9 }).observe(stand);

  // ---------- what the button says ----------
  let said = '', shown = ''; const hear = () => {
    const now = button.dataset.state ?? ''; if (now !== said) { const was = said; said = now; if (now === 'sending' && mode === 'rest') swallow(false); else if (now === 'failed' && was !== 'failed' && (mode === 'in' || mode === 'fly')) setTimeout(() => { if (said === 'failed' && (mode === 'in' || mode === 'fly')) spit(); }, 500); else if (!now && (mode === 'in' || mode === 'fly')) { shown = number(); next(); return; } }
    const key = button.hidden ? '' : number() + button.querySelector('.log-lamp')?.dataset.season; if (L && key !== shown && !now) { const first = mode === 'gone'; shown = key; if (!key) { mode = 'gone'; put(); } else if (first) { mode = 'rest'; Object.assign(at, { x: L.rx, y: L.ry, turn: 0, sx: 1, sy: 1 }); col = colours(); thing(); put(); } else if (mode === 'rest') { col = colours(); thing(); } }
    stand.hidden = mouth.hidden = button.hidden;
  };
  new MutationObserver(hear).observe(button, { attributes: true, childList: true, attributeFilter: ['data-state', 'hidden'] }); new ResizeObserver(() => { if (mode !== 'drag') paint(); }).observe(frame); document.fonts?.ready.then(() => paint());
  return { dress(now) { if (stage === now) return; stage = now; paint(); hear(); } };
}
