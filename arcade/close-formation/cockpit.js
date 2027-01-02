// The strip of the cockpit at the bottom of the screen. It is the score, the health and the charge all at once: five LINK
// lamps, two needles and a counter. The panel is painted once; lamps, needles and figures are laid over it.
import { TEAM, NAMES } from './world.js';
const { sin, cos, PI, min, max, round, abs } = Math, tau = PI * 2, css = (c, a = 1, k = 1) => `rgba(${c.map(v => round(min(1, v * k) * 255)).join()},${a})`;
export const DECK = 108, KEY = [365, 58, 37];
const FORM = [47, 60, 35], KTS = [116, 66, 25], LAMPS = [0, 1, 2, 3, 4].map(i => [166 + i * 34, 33]);
// The birds' outlines from above, nose up: hawk, condor, owl, swan, swallow.
export const SIGN = [[[0, -10], [2, -3], [10, 3], [10, 5.5], [2.5, 4], [4, 9], [0, 7]], [[0, -9], [2, -4], [12, -1], [12, 2.5], [2.5, 4], [3.5, 9], [0, 8]], [[0, -7], [3, -6], [9, -4], [9.5, 2], [5, 6], [3, 9], [0, 8]], [[0, -12], [1, -4], [8, 1], [11, 7], [3, 4], [3, 9], [0, 7]], [[0, -9], [1.5, -3], [7, -2], [12, 5], [4, 2], [4, 11], [0, 5]]];
export function bird(c, i, x, y, k) { c.beginPath(); for (const s of [1, -1]) { const L = s > 0 ? SIGN[i] : [...SIGN[i]].reverse(); for (const [a, b] of L) c.lineTo(x + a * s * k, y + b * k); } c.closePath(); }
export function cockpit(canvas) {
  let back, K = 1, c, was = '';
  const plate = (c, x, y, w, h, r, ...k) => { const g = c.createLinearGradient(0, y, 0, y + h); k.forEach((q, i) => g.addColorStop(i / (k.length - 1), q)); c.fillStyle = g; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const screw = (c, x, y) => { c.fillStyle = '#11161c'; c.beginPath(); c.arc(x, y + 0.6, 3.4, 0, tau); c.fill(); c.fillStyle = '#a9b4bd'; c.beginPath(); c.arc(x, y, 2.7, 0, tau); c.fill(); c.strokeStyle = '#3d4750'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - 1.8, y - 1); c.lineTo(x + 1.8, y + 1); c.stroke(); };
  const word = (c, s, x, y, size, col, align = 'center') => { c.font = `${size}px Mono, monospace`; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); };
  const dial = (c, [x, y, r], name, marks) => {
    c.fillStyle = '#0c1116'; c.beginPath(); c.arc(x, y + 1.5, r + 4, 0, tau); c.fill(); const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, '#cbd5dd'); g.addColorStop(0.5, '#5c6872'); g.addColorStop(1, '#222a31'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r + 3, 0, tau); c.fill();
    const f = c.createRadialGradient(x, y - r * 0.4, 0, x, y, r); f.addColorStop(0, '#27313a'); f.addColorStop(1, '#0b0f13'); c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, tau); c.fill();
    for (let i = 0; i <= 10; i++) { const a = (-210 + i * 24) * PI / 180, big = i % 5 === 0; c.strokeStyle = marks && i >= 9 ? '#ffc23a' : '#e7ecef'; c.lineWidth = big ? 2 : 1; c.beginPath(); c.moveTo(x + cos(a) * r * 0.9, y + sin(a) * r * 0.9); c.lineTo(x + cos(a) * r * (big ? 0.66 : 0.76), y + sin(a) * r * (big ? 0.66 : 0.76)); c.stroke(); }
    word(c, name, x, y + r * 0.52, 8, '#9fb0bc'); };
  const needle = ([x, y, r], v, col) => { const a = (-210 + 240 * v) * PI / 180; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#00000080'; c.fillRect(-r * 0.2, 0.6, r * 1.04, 2.4); c.fillStyle = col; c.beginPath(); c.moveTo(-r * 0.22, -1.8); c.lineTo(r * 0.84, -0.5); c.lineTo(r * 0.84, 0.5); c.lineTo(-r * 0.22, 1.8); c.fill(); c.restore(); c.fillStyle = '#56626c'; c.beginPath(); c.arc(x, y, r * 0.14, 0, tau); c.fill(); c.fillStyle = '#ffffff16'; c.beginPath(); c.ellipse(x - r * 0.2, y - r * 0.44, r * 0.6, r * 0.34, -0.4, 0, tau); c.fill(); };
  function paintBack() {
    back = document.createElement('canvas'); back.width = canvas.width; back.height = canvas.height; const c = back.getContext('2d'); c.scale(K, K);
    plate(c, 0, 9, 412, DECK, 0, '#1b232a', '#1b232a'); c.fillStyle = '#10161b'; c.beginPath(); c.moveTo(0, 14); c.quadraticCurveTo(206, -6, 412, 14); c.lineTo(412, 24); c.lineTo(0, 24); c.fill(); c.strokeStyle = '#5a6771'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, 14); c.quadraticCurveTo(206, -6, 412, 14); c.stroke();
    c.save(); c.beginPath(); c.moveTo(0, 18); c.quadraticCurveTo(206, -2, 412, 18); c.lineTo(412, DECK); c.lineTo(0, DECK); c.clip(); const g = c.createLinearGradient(0, 4, 0, DECK); g.addColorStop(0, '#61717d'); g.addColorStop(0.2, '#4a5863'); g.addColorStop(1, '#2c3640'); c.fillStyle = g; c.fillRect(0, 0, 412, DECK);
    for (let i = 0; i < 260; i++) { const n = x => { const q = sin(x * 127.1) * 43758.5; return q - Math.floor(q); }; c.fillStyle = i % 2 ? '#ffffff07' : '#0000000d'; c.fillRect(n(i) * 412, n(i + 500) * DECK, 2 + n(i + 7) * 12, 1); } c.restore();
    c.strokeStyle = '#1d252c'; c.lineWidth = 1.6; for (const x of [147, 322]) { c.beginPath(); c.moveTo(x, 8); c.lineTo(x, DECK); c.stroke(); c.strokeStyle = '#7f8e9940'; c.beginPath(); c.moveTo(x + 1.6, 8); c.lineTo(x + 1.6, DECK); c.stroke(); c.strokeStyle = '#1d252c'; }
    for (const [x, y] of [[9, 25], [9, 99], [139, 99], [139, 22], [155, 99], [314, 99], [330, 99], [403, 99], [403, 25]]) screw(c, x, y);
    dial(c, FORM, 'FORM', true); dial(c, KTS, 'KTS'); word(c, 'CHARGE', 88, 30, 7.5, '#dfe7ec');
    plate(c, 153, 15, 163, 41, 6, '#1c242b', '#2b353e'); for (const [x, y] of LAMPS) { c.fillStyle = '#090d11'; c.beginPath(); c.roundRect(x - 14.5, y - 13.5, 29, 27, 5); c.fill(); } LAMPS.forEach(([x], i) => word(c, NAMES[i].slice(0, 7), x, 52, 6, '#b8c5ce'));
    plate(c, 155, 62, 159, 31, 4, '#0a0e11', '#141b20'); c.strokeStyle = '#7b8994'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(155, 62, 159, 31, 4); c.stroke();
    const [x, y, r] = KEY; c.save(); c.beginPath(); c.arc(x, y, r + 7, 0, tau); c.clip(); c.fillStyle = '#d9a520'; c.fillRect(x - 50, y - 50, 100, 100); c.fillStyle = '#1a1a1c'; for (let i = -6; i < 7; i++) { c.beginPath(); c.moveTo(x + i * 16, y - 50); c.lineTo(x + i * 16 + 8, y - 50); c.lineTo(x + i * 16 - 42, y + 50); c.lineTo(x + i * 16 - 50, y + 50); c.fill(); } c.restore(); c.strokeStyle = '#11161b'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r + 7, 0, tau); c.stroke(); c.fillStyle = '#0c1014'; c.beginPath(); c.arc(x, y, r + 1, 0, tau); c.fill();
  }
  function key(v, ready, press, t) {
    const [x, y, r] = KEY, dy = press ? 2 : -1, g = c.createRadialGradient(x - 10, y - 14 + dy, 2, x, y + dy, r); if (ready) { g.addColorStop(0, '#ff9c86'); g.addColorStop(0.5, '#e62b38'); g.addColorStop(1, '#8d1020'); } else { g.addColorStop(0, '#7c5157'); g.addColorStop(0.6, '#54282f'); g.addColorStop(1, '#2c1218'); }
    c.fillStyle = g; c.beginPath(); c.arc(x, y + dy, r - 3, 0, tau); c.fill();
    if (!ready) { c.strokeStyle = '#ffb36a'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r - 1, -PI / 2, -PI / 2 + tau * v); c.stroke(); } else { c.strokeStyle = `rgba(255,214,140,${0.65 + 0.3 * sin(t * 4)})`; c.lineWidth = 3.5; c.beginPath(); c.arc(x, y, r - 0.5, 0, tau); c.stroke(); }
    // all five as one bird
    const on = ready ? 1 : 0.42; [[0, 0, -7, 1.15], [1, -14, 1, 0.8], [4, 14, 1, 0.8], [2, -8, 11, 0.72], [3, 8, 11, 0.72]].forEach(([i, a, b, k]) => { c.fillStyle = ready ? '#fff6e6' : `rgba(255,235,220,${on})`; bird(c, i, x + a, y + b + dy, k); c.fill(); });
  }
  return {
    fit(w, dpr) { K = w / 412 * dpr; canvas.width = round(412 * K); canvas.height = round((DECK + 2) * K); c = canvas.getContext('2d'); was = ''; paintBack(); },
    // s: { charge, ready, press, kts, lamps: [0..1], blink: [bool], score, links, t }
    draw(s) {
      const id = [round(s.charge * 120), s.ready ? round(s.t * 8) : 0, s.press, round(s.kts * 90), ...s.lamps.map(v => round(v * 12)), s.blink.some(Boolean) ? round(s.t * 6) : 0, s.score, s.links].join(); if (id === was) return; was = id;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height); c.drawImage(back, 0, 0); c.scale(K, K);
      needle(FORM, s.charge, s.ready ? '#ffc23a' : '#ff6a4a'); needle(KTS, s.kts, '#f4f7f8');
      LAMPS.forEach(([x, y], i) => { let v = s.lamps[i]; if (s.blink[i]) v = 0.25 + 0.25 * sin(s.t * 7); const k = TEAM[i]; if (v > 0.05) { const g = c.createRadialGradient(x, y, 2, x, y, 26); g.addColorStop(0, css(k, 0.5 * v)); g.addColorStop(1, css(k, 0)); c.fillStyle = g; c.fillRect(x - 26, y - 22, 52, 44); } const q = c.createLinearGradient(0, y - 11, 0, y + 11); q.addColorStop(0, css(k, 1, 0.16 + 0.95 * v)); q.addColorStop(1, css(k, 1, 0.09 + 0.6 * v)); c.fillStyle = q; c.beginPath(); c.roundRect(x - 12, y - 11, 24, 22, 3.5); c.fill(); c.fillStyle = v > 0.5 ? '#141018' : css(k, 1, 0.3 + 0.4 * v); bird(c, i, x, y, 0.82); c.fill(); c.fillStyle = `rgba(255,255,255,${0.1 + 0.25 * v})`; c.fillRect(x - 10, y - 9.5, 20, 3); });
      const d = String(s.score).padStart(7, '0'); [...d].forEach((q, i) => { const x = 166 + i * 15.5; c.fillStyle = '#1d262c'; c.fillRect(x - 7, 66, 14, 23); word(c, q, x, 78.5, 19, '#ffcf7a'); c.fillStyle = '#00000055'; c.fillRect(x - 7, 66, 14, 4); c.fillRect(x - 7, 85, 14, 4); }); word(c, '×' + s.links, 292, 78.5, 20, s.links > 1 ? '#a8f0c8' : '#ff8d78');
      key(s.charge, s.ready, s.press, s.t);
    }
  };
}
