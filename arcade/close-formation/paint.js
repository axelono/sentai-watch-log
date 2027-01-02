// Everything the game paints for itself when it starts: light, smoke, shots and the city's walls and roofs.
// The jets, the clouds and what comes through the sky are the film's own models, in sheet.webp.
const { sin, cos, PI, hypot, min, max, floor } = Math, tau = PI * 2;
export const noise = n => { const x = sin(n * 127.1 + 311.7) * 43758.5453; return x - floor(x); };
const make = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

function packer(size, trim = 0) { // trim: what a tile keeps to itself, so that its neighbours on the sheet never show
  const [cv, c] = make(size, size), cells = {}; let x = 2, y = 2, row = 0;
  return { cv, cells, add(name, w, h, f) {
    if (x + w + 4 > size) { x = 2; y += row + 4; row = 0; } if (y + h > size) throw new Error('no room for ' + name);
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); f(c, w, h); c.restore();
    const q = { x: x + trim, y: y + trim, w: w - 2 * trim, h: h - 2 * trim }; if (name in cells) (Array.isArray(cells[name]) ? cells[name] : cells[name] = [cells[name]]).push(q); else cells[name] = q; x += w + 4; row = max(row, h);
  } };
}
const radial = (c, x, y, r, stops) => { const g = c.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([u, k]) => g.addColorStop(u, k)); return g; };
const linear = (c, x0, y0, x1, y1, ...k) => { const g = c.createLinearGradient(x0, y0, x1, y1); k.forEach((q, i) => g.addColorStop(i / (k.length - 1), q)); return g; };

export function effects() {
  const P = packer(1024), add = P.add;
  add('glow', 128, 128, (c, w) => { c.fillStyle = radial(c, 64, 64, 64, [[0, '#ffffff'], [0.12, '#ffffffd0'], [0.34, '#ffffff58'], [0.66, '#ffffff14'], [1, '#ffffff00']]); c.fillRect(0, 0, w, w); });
  add('flare', 128, 128, c => { c.translate(64, 64); for (let i = 0; i < 8; i++) { c.save(); c.rotate(i / 8 * tau); const l = i % 2 ? 34 : 62; c.fillStyle = linear(c, 0, 0, l, 0, '#ffffffe0', '#ffffff00'); c.beginPath(); c.moveTo(0, -4); c.lineTo(l, 0); c.lineTo(0, 4); c.fill(); c.restore(); } c.fillStyle = radial(c, 0, 0, 30, [[0, '#ffffff'], [0.4, '#ffffffa0'], [1, '#ffffff00']]); c.fillRect(-40, -40, 80, 80); });
  // A round that must be dodged: white heart, hot pink, and a dark rim that holds it on any background.
  add('orb', 64, 64, c => { c.fillStyle = radial(c, 32, 32, 31, [[0, '#1c0524'], [0.74, '#1c0524'], [0.9, '#1c052488'], [1, '#1c052400']]); c.fillRect(0, 0, 64, 64); c.fillStyle = radial(c, 32, 32, 22, [[0, '#ffffff'], [0.42, '#ffffff'], [0.58, '#ff9ad8'], [0.8, '#ff1f9c'], [1, '#d4006e']]); c.beginPath(); c.arc(32, 32, 21, 0, tau); c.fill(); });
  add('spine', 40, 96, c => { const p = k => { c.beginPath(); c.moveTo(20, 48 + 46 * k); c.quadraticCurveTo(20 + 17 * k, 48 + 10 * k, 20, 48 - 46 * k); c.quadraticCurveTo(20 - 17 * k, 48 + 10 * k, 20, 48 + 46 * k); }; c.shadowColor = '#1c0524'; c.shadowBlur = 5; c.fillStyle = '#1c0524'; p(1); c.fill(); c.shadowBlur = 0; c.fillStyle = '#ff1f9c'; p(0.82); c.fill(); c.fillStyle = '#ffffff'; p(0.52); c.fill(); });
  add('bolt', 24, 96, c => { c.fillStyle = linear(c, 0, 0, 0, 96, '#ffffff', '#ffffffc0', '#ffffff00'); c.beginPath(); c.moveTo(12, 0); c.quadraticCurveTo(22, 20, 14, 96); c.lineTo(10, 96); c.quadraticCurveTo(2, 20, 12, 0); c.fill(); });
  add('crescent', 160, 64, c => { c.fillStyle = linear(c, 0, 0, 0, 64, '#ffffff', '#ffffff70', '#ffffff00'); c.beginPath(); c.moveTo(2, 58); c.quadraticCurveTo(80, -54, 158, 58); c.quadraticCurveTo(80, 2, 2, 58); c.fill(); });
  add('ring', 160, 160, (c, w) => { c.fillStyle = radial(c, 80, 80, 80, [[0, '#ffffff00'], [0.66, '#ffffff00'], [0.8, '#ffffff50'], [0.9, '#ffffff'], [0.95, '#ffffffb0'], [1, '#ffffff00']]); c.fillRect(0, 0, w, w); });
  add('spark', 16, 64, c => { c.fillStyle = linear(c, 0, 0, 0, 64, '#ffffff', '#ffffff90', '#ffffff00'); c.beginPath(); c.moveTo(8, 0); c.quadraticCurveTo(15, 12, 8, 64); c.quadraticCurveTo(1, 12, 8, 0); c.fill(); });
  // Smoke: round heads heaped on each other and lit from the upper left.
  for (let k = 0; k < 3; k++) add('smoke', 128, 128, c => { for (let i = 0; i < 26; i++) { const a = noise(i + k * 50) * tau, q = Math.sqrt(noise(i * 2.3 + k * 50)) * 34, r = 16 + 16 * noise(i * 3.1 + k), x = 64 + cos(a) * q, y = 64 + sin(a) * q; c.fillStyle = radial(c, x, y, r, [[0, '#8a8a8a60'], [0.6, '#7c7c7c40'], [1, '#70707000']]); c.fillRect(x - r, y - r, 2 * r, 2 * r); } c.globalCompositeOperation = 'source-atop'; c.fillStyle = radial(c, 44, 40, 62, [[0, '#ffffffd0'], [0.5, '#c8c8c870'], [1, '#30303080']]); c.fillRect(0, 0, 128, 128); });
  add('chunk', 32, 32, c => { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(5, 9); c.lineTo(21, 2); c.lineTo(30, 18); c.lineTo(12, 30); c.fill(); c.fillStyle = '#00000060'; c.beginPath(); c.moveTo(12, 30); c.lineTo(15, 14); c.lineTo(30, 18); c.fill(); });
  // A feather of light: the big bird is made of these.
  add('plume', 64, 224, c => { const mid = v => 32 + 7 * sin(v * 2.4 - 0.4); for (const s of [-1, 1]) for (let i = 0; i < 46; i++) { const v = 0.08 + 0.86 * i / 46, w = 25 * Math.pow(sin(PI * min(1, v * 0.94 + 0.05)), 0.6) * (s < 0 ? 0.82 : 1) * (noise(i * 3 + s) > 0.9 ? 0.7 : 1), y = v * 216 + 4; c.fillStyle = linear(c, mid(v), y, mid(v) + s * w, y - 14, '#ffffffc8', '#ffffff58'); c.beginPath(); c.moveTo(mid(v), y + 4); c.quadraticCurveTo(mid(v) + s * w * 0.7, y - 2, mid(v) + s * w, y - 17); c.quadraticCurveTo(mid(v) + s * w * 0.5, y - 12, mid(v), y - 4); c.fill(); } c.strokeStyle = '#ffffff'; c.lineWidth = 2.6; c.beginPath(); for (let i = 0; i <= 20; i++) c.lineTo(mid(i / 20), 8 + i / 20 * 214); c.stroke(); });
  add('dot', 8, 8, c => { c.fillStyle = '#fff'; c.fillRect(-1, -1, 10, 10); });
  add('disc', 64, 64, c => { c.fillStyle = '#fff'; c.beginPath(); c.arc(32, 32, 30, 0, tau); c.fill(); });
  add('heart', 48, 48, c => { c.translate(24, 24); c.rotate(PI / 4); c.fillStyle = '#0b2030'; c.fillRect(-12, -12, 24, 24); c.fillStyle = '#ffffff'; c.fillRect(-9, -9, 18, 18); c.fillStyle = '#35e0ff'; c.fillRect(-5, -5, 10, 10); });
  add('chevron', 64, 48, c => { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(4, 44); c.lineTo(32, 10); c.lineTo(60, 44); c.lineTo(60, 28); c.lineTo(32, 0); c.lineTo(4, 28); c.fill(); });
  // The tear: a seam with another place behind it.
  add('tear', 512, 150, c => {
    const up = [], dn = []; for (let i = 0; i <= 30; i++) { const u = i / 30, r = Math.pow(sin(PI * u), 0.8) * 58; up.push([6 + u * 500, 75 - r * (0.55 + 0.6 * noise(i)) + 8 * sin(i)]); dn.push([6 + u * 500, 75 + r * (0.5 + 0.6 * noise(i + 40)) + 8 * sin(i)]); }
    const shape = k => { c.beginPath(); up.forEach(p => c.lineTo(p[0], 75 + (p[1] - 75) * k)); [...dn].reverse().forEach(p => c.lineTo(p[0], 75 + (p[1] - 75) * k)); c.closePath(); };
    for (const [w, k] of [[26, '#9a46ff18'], [16, '#b765ff38'], [8, '#e39bffa0'], [3, '#ffffff']]) { shape(1); c.strokeStyle = k; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); }
    shape(1); c.save(); c.clip(); c.fillStyle = linear(c, 0, 10, 0, 140, '#2c0b4d', '#08020f', '#3d0b3c'); c.fillRect(0, 0, 512, 150); for (let i = 0; i < 70; i++) { c.fillStyle = i % 3 ? '#c69bff90' : '#ff7ab080'; c.beginPath(); c.arc(noise(i) * 512, noise(i + 99) * 150, 0.6 + noise(i + 7) * 1.5, 0, tau); c.fill(); } for (let i = 0; i < 6; i++) { c.fillStyle = radial(c, 60 + i * 80, 50 + 50 * noise(i), 70, [[0, '#8d2bff50'], [1, '#8d2bff00']]); c.fillRect(0, 0, 512, 150); } c.restore();
  });
  add('glassframe', 232, 104, (c, w, h) => { // a canopy mirror's housing, with a hole for the picture
    c.fillStyle = linear(c, 0, 0, 0, h, '#7d8a97', '#3b4651', '#1d242c'); c.beginPath(); c.roundRect(2, 2, w - 4, h - 4, 26); c.roundRect(13, 12, w - 26, h - 26, 17); c.fill('evenodd'); c.strokeStyle = '#c3d0da90'; c.lineWidth = 2; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 24); c.stroke(); c.strokeStyle = '#0a0f14'; c.beginPath(); c.roundRect(13, 12, w - 26, h - 26, 17); c.stroke();
    for (const x of [22, w - 22]) { c.fillStyle = '#aab6c0'; c.beginPath(); c.arc(x, h - 7, 3, 0, tau); c.fill(); } });
  return P;
}

// ---- The city, the base and the sea, all seen from above. ----
const LOOKS = [['#3c4a5c', '#b9c3ca', '#8fd0ee'], ['#1f4f70', '#79a9c4', '#bfeaff'], ['#7a4f42', '#d3a88d', '#ffdca8'], ['#6c7480', '#f0eee6', '#9cc7e0'], ['#1c5660', '#8cc4c2', '#c8fff2'], ['#3b3f58', '#a3a9c0', '#d9dcff']];
export function places() {
  const P = packer(1024, 1.5), add = P.add;
  LOOKS.forEach(([glass, pier, shine], k) => add('wall', 128, 512, (c, w, h) => { // top of the wall first, the street at its foot
    c.fillStyle = pier; c.fillRect(0, 0, w, h); const rows = [26, 32, 20, 24, 30, 28][k], cols = [6, 4, 7, 5, 8, 4][k], rh = (h - 44) / rows, cw = w / cols;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const n = noise(i * 7.3 + j * 3.1 + k * 31), x = i * cw + 2.5, y = 14 + j * rh + 2, W = cw - 5, H = rh - (k % 2 ? 2.5 : 6); c.fillStyle = linear(c, x, y, x, y + H, n > 0.82 ? '#fff0c0' : n > 0.55 ? shine : glass, glass); c.globalAlpha = 0.75 + 0.25 * n; c.fillRect(x, y, W, H); c.globalAlpha = 1; }
    if (k % 2 === 0) for (let i = 1; i < cols; i += 2) { c.fillStyle = '#ffffff40'; c.fillRect(i * cw - 1.5, 0, 3, h - 30); } for (let j = 6; j < rows; j += 7) { c.fillStyle = '#00000030'; c.fillRect(0, 14 + j * rh - 2, w, 4); }
    c.fillStyle = '#ffffff90'; c.fillRect(0, 0, w, 5); c.fillStyle = '#00000045'; c.fillRect(0, 5, w, 7); c.fillStyle = '#1d232d'; c.fillRect(0, h - 30, w, 30); for (let i = 0; i < 6; i++) { c.fillStyle = ['#ffcf7a', '#7ae0ff', '#ff8f7a'][i % 3]; c.fillRect(4 + i * 21, h - 24, 15, 9); }
    c.fillStyle = linear(c, 0, 0, 0, h, '#ffffff18', '#00000000', '#10204058'); c.fillRect(0, 0, w, h); }));
  const top = (name, base, f) => add(name, 120, 120, (c, w) => { c.fillStyle = base; c.fillRect(0, 0, w, w); for (let i = 0; i < 60; i++) { c.fillStyle = i % 2 ? '#ffffff0c' : '#0000000c'; c.fillRect(noise(i) * w, noise(i + 50) * w, 26, 14); } f(c, w); c.strokeStyle = '#ffffff90'; c.lineWidth = 7; c.strokeRect(3.5, 3.5, w - 7, w - 7); c.strokeStyle = '#00000040'; c.lineWidth = 3; c.strokeRect(9, 9, w - 18, w - 18); });
  const unit = (c, x, y, w, h, k = '#aeb9c2') => { c.fillStyle = '#00000050'; c.fillRect(x + 4, y + 5, w, h); c.fillStyle = k; c.fillRect(x, y, w, h); c.fillStyle = '#ffffff60'; c.fillRect(x, y, w, 2); }, fan = (c, x, y, r) => { c.fillStyle = '#3c4650'; c.beginPath(); c.arc(x, y, r, 0, tau); c.fill(); c.strokeStyle = '#8b98a3'; c.lineWidth = 1.5; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(i * PI / 2 + 0.4) * r, y + sin(i * PI / 2 + 0.4) * r); c.stroke(); } };
  top('roof', '#8d979e', c => { unit(c, 22, 24, 34, 22); fan(c, 32, 35, 7); fan(c, 47, 35, 6); unit(c, 70, 66, 26, 30); fan(c, 83, 81, 9); });
  top('roof', '#59677a', (c, w) => { c.strokeStyle = '#f2f4ee'; c.lineWidth = 4; c.beginPath(); c.arc(w / 2, w / 2, 34, 0, tau); c.stroke(); c.fillStyle = '#f2f4ee'; c.fillRect(46, 42, 6, 36); c.fillRect(68, 42, 6, 36); c.fillRect(48, 57, 24, 6); });
  top('roof', '#a58672', c => { c.fillStyle = '#4f8a52'; c.fillRect(20, 20, 80, 34); for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#79b667' : '#386d45'; c.beginPath(); c.arc(26 + noise(i) * 68, 26 + noise(i + 9) * 22, 6, 0, tau); c.fill(); } c.fillStyle = '#4cc3e0'; c.fillRect(28, 68, 52, 26); c.fillStyle = '#ffffff80'; c.fillRect(32, 72, 30, 3); });
  top('roof', '#c9cac4', c => { for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) { c.fillStyle = linear(c, 20 + i * 42, 20, 58 + i * 42, 46, '#24466f', '#5f93c4'); c.fillRect(20 + i * 42, 20 + j * 28, 38, 22); } });
  top('roof', '#47616a', c => { c.fillStyle = '#00000050'; c.beginPath(); c.arc(50, 54, 24, 0, tau); c.fill(); c.fillStyle = radial(c, 38, 40, 34, [[0, '#f5f0e2'], [1, '#9a8e7c']]); c.beginPath(); c.arc(44, 46, 23, 0, tau); c.fill(); unit(c, 76, 72, 24, 26, '#c5d2d4'); });
  // A roof as high as we fly: a lit edge with orange corners, so its shape can't be missed and its lines don't shout.
  for (const base of ['#75828e', '#8a7f78', '#64777f']) add('peak', 120, 120, (c, w) => { c.fillStyle = base; c.fillRect(0, 0, w, w); for (let i = 0; i < 50; i++) { c.fillStyle = i % 2 ? '#ffffff10' : '#00000010'; c.fillRect(noise(i) * w, noise(i + 50) * w, 30, 12); } c.fillStyle = '#00000038'; c.fillRect(8, 8, w - 16, 7); c.fillRect(8, 8, 7, w - 16); c.strokeStyle = '#fff6e6'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, w - 8); c.fillStyle = '#ff5a2c'; for (const [x, y] of [[0, 0], [w, 0], [0, w], [w, w]]) { const q = x ? -1 : 1, r = y ? -1 : 1; for (const k of [0, 18]) { c.fillRect(x + q * k - (q < 0 ? 10 : 0), y - (r < 0 ? 8 : 0), 10, 8); c.fillRect(x - (q < 0 ? 8 : 0), y + r * k - (r < 0 ? 10 : 0), 8, 10); } } if (base === '#8a7f78') { c.strokeStyle = '#f2f4ee'; c.lineWidth = 4; c.beginPath(); c.arc(60, 60, 26, 0, tau); c.stroke(); c.fillStyle = '#f2f4ee'; c.fillRect(49, 46, 5, 28); c.fillRect(66, 46, 5, 28); c.fillRect(50, 58, 20, 5); } else { unit(c, 32, 32, 30, 24); fan(c, 47, 44, 8); unit(c, 70, 64, 20, 26); } });
  add('street', 250, 250, (c, w) => { c.fillStyle = '#3d4652'; c.fillRect(0, 0, w, w); c.fillStyle = '#8b9299'; c.fillRect(0, 0, w, 6); c.fillRect(0, 48, w, 6); c.fillRect(0, 0, 6, w); c.fillRect(48, 0, 6, w); c.fillStyle = '#e8e6da'; for (let i = 0; i < 9; i++) { c.fillRect(64 + i * 22, 25, 12, 3); c.fillRect(25, 64 + i * 22, 3, 12); } for (let i = 0; i < 5; i++) { c.fillRect(58, 9 + i * 8, 10, 4); c.fillRect(9 + i * 8, 58, 4, 10); } });
  add('avenue', 120, 250, (c, w, h) => { c.fillStyle = '#39424e'; c.fillRect(0, 0, w, h); c.fillStyle = '#939aa0'; c.fillRect(0, 0, 7, h); c.fillRect(w - 7, 0, 7, h); c.fillStyle = '#5c8f58'; c.fillRect(w / 2 - 6, 0, 12, h); for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#79b667' : '#3f7a49'; c.beginPath(); c.arc(w / 2, 18 + i * 36, 9, 0, tau); c.fill(); } c.fillStyle = '#e8e6da'; for (const x of [24, 38, 80, 94]) for (let i = 0; i < 8; i++) c.fillRect(x, 8 + i * 32, 2.5, 16); });
  add('sea', 250, 250, (c, w) => { c.fillStyle = '#1d6c9e'; c.fillRect(0, 0, w, w); for (let i = 0; i < 240; i++) { const x = noise(i) * w, y = noise(i + 300) * w, l = 8 + 22 * noise(i + 9); c.strokeStyle = i % 3 ? '#4fa3c8a0' : '#0f4d7ca0'; c.lineWidth = 1.6; for (const dx of [0, -w, w]) { c.beginPath(); c.moveTo(x + dx, y); c.quadraticCurveTo(x + dx + l / 2, y - 4, x + dx + l, y); c.stroke(); } } });
  add('grass', 120, 120, (c, w) => { c.fillStyle = '#5f8b55'; c.fillRect(0, 0, w, w); for (let i = 0; i < 90; i++) { c.fillStyle = i % 2 ? '#74a062' : '#4c7748'; c.fillRect(noise(i) * w, noise(i + 70) * w, 9, 3); } });
  add('runway', 120, 250, (c, w, h) => { c.fillStyle = '#48525d'; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { c.fillStyle = '#00000012'; c.fillRect(30 + noise(i) * 60, noise(i + 5) * h, 5, 60); } c.fillStyle = '#f1f1ea'; c.fillRect(4, 0, 3, h); c.fillRect(w - 7, 0, 3, h); c.fillRect(w / 2 - 2.5, 20, 5, 90); c.fillRect(w / 2 - 2.5, 145, 5, 90); });
  add('apron', 120, 120, (c, w) => { c.fillStyle = '#7c868e'; c.fillRect(0, 0, w, w); c.strokeStyle = '#69737b'; c.lineWidth = 1.5; for (let i = 0; i <= 4; i++) { c.strokeRect(i * 30, -2, 30, w + 4); c.strokeRect(-2, i * 30, w + 4, 30); } });
  return P;
}
