// What the robot wears on a holiday. The robot is a drawing on the page, in front of its room, so its clothes are a
// picture of their own laid over it, in the drawing's own units (400 by 560). Painted again only when they change.
import { K, line, byId } from './engine.js';
import { santaHat, partyHat, crownHat, scarf } from './hats.js';
import { day } from './day.js';
import { spooky } from './festive.js';

let canvas = null, drawn = '', bare = false; // bare: somebody asked the robot to take its Halloween sheet off
export const outfit = () => day.up.has('spooky') && spooky ? 'sheet' : day.up.has('crown') ? 'crown' : day.up.has('party hats') ? 'party hat' : day.up.has('santa') ? 'hat' : null;
// n: parts installed. Until the head's frame is on (part 9) the hat waits on a rope where the head will be.
export function wear(e, n, launched) {
  const kind = launched ? null : outfit(), pic = byId('robot').firstElementChild;
  if (!kind || !pic) { canvas?.remove(); canvas = null; drawn = ''; return; }
  const stage = byId('stage'), s = stage.getBoundingClientRect(), b = pic.getBoundingClientRect(), k = Math.min(b.width / 400, b.height / 560), dpr = Math.min(2, devicePixelRatio || 1);
  const key = [kind, n < 9 ? 'waits' : n >= 27 ? 'fins' : 'head', n >= 5, n >= 19, Math.round(k * 1000), Math.round(b.left - s.left), Math.round(b.top - s.top)].join();
  if (!canvas) { canvas = document.createElement('canvas'); canvas.className = 'robot-wear'; canvas.setAttribute('aria-hidden', 'true'); stage.append(canvas); drawn = ''; }
  if (key === drawn) return; drawn = key;
  const up = kind === 'sheet' ? 10 : 60, W = kind === 'sheet' ? 280 : 200, H = 260; canvas.width = Math.ceil(W * k * dpr); canvas.height = Math.ceil(H * k * dpr);
  canvas.style.cssText = `width:${W * k}px;height:${H * k}px;left:${b.left - s.left + (b.width - 400 * k) / 2 + (200 - W / 2) * k}px;top:${b.top - s.top + (b.height - 560 * k) / 2 - up * k}px`;
  canvas.classList.toggle('off', bare && kind === 'sheet');
  const g = canvas.getContext('2d'); g.lineCap = g.lineJoin = 'round'; g.scale(k * dpr, k * dpr); g.translate(W / 2 - 200, up);
  const waits = n < 9, y = kind === 'sheet' ? 62 : waits ? 92 : 57;
  if (waits) for (const q of [-1, 1]) { line(g, [[200 + q * 20, 20], [200 + q * 26, y - 6]], '#2a1c10', 3.4); line(g, [[200 + q * 20, 20], [200 + q * 26, y - 6]], '#b58a55', 1.8); }
  if (kind === 'sheet') { spooky.bedsheet(g, waits); return; }
  if (kind !== 'crown' && kind !== 'party hat') { if (n >= 5) { g.save(); g.translate(200, n >= 19 ? 118 : 112); scarf(g, 88, 96); g.restore(); } else { g.save(); g.translate(200, y + 26); scarf(g, 62, 86); g.restore(); } }
  g.save(); g.translate(kind === 'hat' ? 196 : 200, y); if (kind === 'party hat') g.rotate(waits ? 0 : 0.12);
  if (kind === 'hat') santaHat(g, waits ? 80 : 74); else if (kind === 'party hat') partyHat(g, 64, 0); else { K.glow(g, 0, -14, 52, '#ffd76a', 0.4); crownHat(g, 70); }
  g.restore();
}
// The sheet covers the parts under it, so a tap can take it off and put it back.
export const sheetOff = () => ({ label: bare ? 'Put it back on' : 'Take it off', run() { bare = !bare; canvas?.classList.toggle('off', bare); } });
export const hatSpot = n => ({ name: ['hat', 'sheet'].includes(outfit()) && n < 9 ? outfit() + ' waiting' : outfit(), y: n < 9 ? 70 : 36 });
