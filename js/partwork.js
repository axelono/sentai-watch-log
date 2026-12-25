// The robot part of the season being watched, built as the episodes are logged (Axel, 2026-12-22): a chalk sketch, raw
// metal, cut to shape, welded, and painted on the last episode. The workbench shows it close up and the hangar's crew work
// on the same piece behind (js/base/workpiece.js), always at the same step. Every look is made from the part's own drawing.
export const JOBS = ['Chalk sketch', 'Raw metal', 'Cutting it out', 'Welding', 'Painting'];
const SIZE = 208, PAD = 7, TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const noise = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
// How far along the piece is: which of the five jobs, and how much of that job (0 to 1).
export function jobOf(watched, episodes) { const p = episodes ? clamp(watched / episodes, 0, 1) : 0, step = Math.min(4, Math.floor(p * 5 + 1e-9)); return { step, u: clamp(p * 5 - step, 0, 1) }; }

const made = new Map(), waiting = new Set();
export const onPiece = f => waiting.add(f);
// The layers of part n: { w, h, chalk, slab, flat, joined, paint }, or null until its drawing is decoded.
export function piece(n) {
  if (!made.has(n)) { const entry = { ok: null }; made.set(n, entry); entry.ready = cut(n).then(p => { entry.ok = p; for (const f of waiting) f(); return p; }).catch(error => { console.error('Part ' + n + ' has no workpiece.', error); return null; }); }
  return made.get(n).ok;
}
export const pieceReady = n => { piece(n); return made.get(n).ready; };

const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
async function cut(n) {
  const holder = document.createElement('div'); holder.style.cssText = 'position:absolute;left:0;top:0;width:400px;height:560px;visibility:hidden;pointer-events:none;overflow:hidden'; holder.setAttribute('aria-hidden', 'true');
  holder.innerHTML = SentaiRobot.render([n], { cradle: false }); document.body.append(holder); const b = holder.querySelector('[data-part-number]').getBBox(); holder.remove();
  const k = Math.min(SIZE / b.width, SIZE / b.height), w = Math.ceil(b.width * k + PAD * 2), h = Math.ceil(b.height * k + PAD * 2), view = [b.x - PAD / k, b.y - PAD / k, w / k, h / k].join(' ');
  const svg = SentaiRobot.render([n], { cradle: false }).replace(/<svg\b([^>]*)>/, (_, a) => '<svg' + a.replace(/\s(width|height|x|y|viewBox)="[^"]*"/g, '') + (/xmlns=/.test(a) ? '' : ' xmlns="http://www.w3.org/2000/svg"') + ` viewBox="${view}" width="${w}" height="${h}">`);
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await img.decode();
  const [paint, pc] = sheet(w, h); pc.drawImage(img, 0, 0, w, h); const src = pc.getImageData(0, 0, w, h).data, N = w * h, lum = new Float32Array(N), solid = new Uint8Array(N); let sum = 0, cnt = 0;
  for (let i = 0; i < N; i++) { const a = src[i * 4 + 3] / 255; solid[i] = a > 0.4 ? 1 : 0; lum[i] = (src[i * 4] * 0.3 + src[i * 4 + 1] * 0.59 + src[i * 4 + 2] * 0.11) / 255; if (solid[i]) { sum += lum[i]; cnt++; } } const mean = sum / Math.max(1, cnt);
  // where the drawing has a line or a change of plate, and where its outline runs
  const edge = new Float32Array(N), rim = new Uint8Array(N), R = 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; let lo = 9, hi = -9, out = 0, on = 0; for (let v = -R; v <= R; v++) for (let q = -R; q <= R; q++) { if (v * v + q * q > R * R + 1) continue; const X = x + q, Y = y + v, j = Y * w + X; if (X < 0 || Y < 0 || X >= w || Y >= h || !solid[j]) { out = 1; continue; } on = 1; lo = Math.min(lo, lum[j]); hi = Math.max(hi, lum[j]); } if (on && out) rim[i] = 1; if (on) edge[i] = clamp((hi - lo - 0.13) * 5, 0, 1); }
  const breath = () => new Promise(r => setTimeout(r)), out4 = [0, 0, 0, 0], put4 = (r, g, b, a) => { out4[0] = r; out4[1] = g; out4[2] = b; out4[3] = a; return out4; }; // a pause between the looks, so the page stays quick to the touch
  await breath(); const layer = async f => { await breath(); const [c, g] = sheet(w, h), d = g.createImageData(w, h); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const v = f(i, x, y); if (v) { d.data[i * 4] = v[0]; d.data[i * 4 + 1] = v[1]; d.data[i * 4 + 2] = v[2]; d.data[i * 4 + 3] = v[3]; } } g.putImageData(d, 0, 0); return c; };
  const rough = i => noise(i % 7919), chalk = await layer((i, x, y) => { const v = rim[i] ? 1 : edge[i] * 0.62; return v > 0.08 ? put4(255, 250, 232, 255 * v * (0.5 + 0.5 * rough(i + (y >> 1) * 31))) : null; });
  // bare metal: the drawing's own light and shade without its colours
  const steel = (l, i, y) => { const v = clamp(158 + (l - mean) * 150 + (rough(i) - 0.5) * 12 + 5 * Math.sin(y * 1.9), 26, 236); return put4(v * 0.95, v, v * 1.05, 255); };
  const flat = await layer((i, x, y) => solid[i] ? rim[i] ? put4(44, 50, 56, 255) : steel(mean + 0.12 - 0.34 * (y / h) - edge[i] * 0.05, i, y) : null);
  const joined = await layer((i, x, y) => { if (!solid[i]) return null; if (rim[i]) return put4(36, 41, 46, 255); if (edge[i] < 0.45) return steel(lum[i], i, y); const bead = 0.5 + 0.5 * Math.sin((x + y) * 1.25); return put4(120 + 95 * bead, 96 + 62 * bead, 62 + 34 * bead, 255); }); // seams, with the straw colour a weld leaves
  // raw stock: blocks a little bigger than the shape, cut square, with rust and scale on them
  const [slab, sc] = sheet(w, h), bins = Math.max(2, Math.round(w / 46)), bw = w / bins; let run = null; const blocks = [];
  for (let q = 0; q < bins; q++) { let y0 = h, y1 = -1; for (let x = Math.floor(q * bw); x < Math.min(w, (q + 1) * bw); x++) for (let y = 0; y < h; y++) if (solid[y * w + x]) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); } if (y1 < 0) { run = null; continue; } y0 = Math.max(1, y0 - 4); y1 = Math.min(h - 1, y1 + 5); if (run && Math.abs(run.y0 - y0) < 16 && Math.abs(run.y1 - y1) < 16) { run.x1 = (q + 1) * bw; run.y0 = Math.min(run.y0, y0); run.y1 = Math.max(run.y1, y1); } else blocks.push(run = { x0: q * bw, x1: (q + 1) * bw, y0, y1 }); }
  blocks.forEach((b, i) => { const x = Math.max(1, b.x0 + 1), W = Math.min(w - 1, b.x1 - 1) - x, H = b.y1 - b.y0, f = sc.createLinearGradient(x, b.y0, x + W * 0.4, b.y1); f.addColorStop(0, '#8b8f92'); f.addColorStop(0.5, '#666b70'); f.addColorStop(1, '#43484d'); sc.fillStyle = f; sc.fillRect(x, b.y0, W, H); sc.save(); sc.beginPath(); sc.rect(x, b.y0, W, H); sc.clip(); for (let j = 0; j < W * H / 260; j++) { const s = i * 91 + j; sc.fillStyle = noise(s) > 0.5 ? `rgba(150,82,40,${0.1 + 0.3 * noise(s + 0.3)})` : 'rgba(20,24,28,.2)'; sc.beginPath(); sc.ellipse(x + W * noise(s + 0.1), b.y0 + H * noise(s + 0.2), 2 + 9 * noise(s + 0.4), 1 + 4 * noise(s + 0.5), 0.3, 0, TAU); sc.fill(); } sc.fillStyle = 'rgba(255,255,255,.4)'; sc.fillRect(x, b.y0, W, 3); sc.fillStyle = 'rgba(0,0,0,.45)'; sc.fillRect(x, b.y1 - 5, W, 5); sc.restore(); sc.strokeStyle = '#1b1f23'; sc.lineWidth = 3; sc.strokeRect(x, b.y0 + 1, W, H - 2); });
  sc.save(); sc.globalAlpha = 0.95; sc.drawImage(chalk, 0, 0); sc.restore();
  return { n, w, h, chalk, slab, flat, joined, paint };
}

// Where the job has got to on the piece, 0 to 1 each way: the tool goes there.
export function workPoint({ step, u }, t = 0) { return step === 4 ? [0.5 + 0.4 * Math.sin(t * 1.7), clamp(1 - u, 0.06, 0.94)] : [clamp(u, 0.05, 0.95), 0.5 + 0.38 * Math.sin(t * (step === 1 ? 0.9 : 1.6))]; }
// The piece as it is now, into the box (x, y, w, h) of c. small: from far off the chalk needs to be a little stronger.
export function drawPiece(c, p, { step, u }, x, y, w, h, small = false) {
  const kx = w / p.w, ky = h / p.h, put = (pic, clip) => { c.save(); if (clip) { c.beginPath(); clip(); c.clip(); } c.drawImage(pic, x, y, w, h); c.restore(); };
  const ragged = (side, m = 4) => () => { const f = x + w * u; c.moveTo(side < 0 ? x - 2 : x + w + 2, y - 2); for (let i = 0; i <= 8; i++) c.lineTo(f + m * kx * (noise(i * 3.1) - 0.5) * 2, y - 2 + (h + 4) * i / 8); c.lineTo(side < 0 ? x - 2 : x + w + 2, y + h + 2); c.closePath(); };
  if (step === 0) { c.save(); c.globalAlpha *= 0.13; put(p.chalk); c.restore(); put(p.chalk, ragged(-1, 9)); if (small) put(p.chalk, ragged(-1, 9)); return; }
  if (step === 1) { put(p.chalk); put(p.slab, ragged(-1, 1)); return; }
  if (step === 2) { put(p.slab, ragged(1)); put(p.flat, ragged(-1)); return; }
  if (step === 3) { put(p.flat); put(p.joined, ragged(-1, 6)); return; }
  put(p.joined); put(p.paint, () => { const f = y + h * (1 - u); c.moveTo(x - 2, y + h + 2); for (let i = 0; i <= 12; i++) c.lineTo(x - 2 + (w + 4) * i / 12, f + (u >= 1 ? -4 : 7 * ky * Math.sin(i * 1.9) * Math.min(1, 6 * u))); c.lineTo(x + w + 2, y + h + 2); c.closePath(); });
}
// The piece in the middle of a canvas of its own, for the workbench. Returns the box it took.
export function layOut(g, p, pic, job) { const W = pic.width, H = pic.height, k = Math.min((W - 16) / p.w, (H - 14) / p.h), box = [W / 2 - p.w * k / 2, H / 2 - p.h * k / 2, p.w * k, p.h * k]; g.clearRect(0, 0, W, H); drawPiece(g, p, job, ...box); return box; }
