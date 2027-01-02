// The lamp on the log button: a round steel plate with the season's sign cut out of it, lit from behind in the colour of the
// readout beside it. Axel, 2027-01-01: a season's drawing, but not the book's cover, which "feels like book cover drawing used as
// a band-aid". So a sign is a stencil and nothing else: white is cut out, black stays steel. css/controls.css makes the plate and the light.
import { emblem } from './logbook.js';
import { byId, still } from './dom.js';
import { dataFile } from './storage.js';

const { sin, cos, PI } = Math, round = v => +v.toFixed(1), at = (r, a) => `${round(50 + r * cos(a))} ${round(50 + r * sin(a))}`;
const cut = d => `<path d="${d}" fill="#fff"/>`, groove = (d, w, gap = 7) => `<path d="${d}" stroke="#000" stroke-width="${w + gap}"/><path d="${d}" stroke="#fff" stroke-width="${w}"/>`;
const strand = s => 'M' + Array.from({ length: 25 }, (_, i) => `${round(50 + s * 21 * sin(i * PI / 11.2 - 0.25))} ${round(3 + i * 94 / 24)}`).join('L');
// Drawn for the lamp, 100 by 100: the main shape off each season's book.
const SIGNS = {
  denziman: () => cut('M60 1 17 56H43L29 99 84 39H55L77 1Z'),
  sunvulcan: () => `<circle cx="50" cy="50" r="22" fill="#fff"/>` + Array.from({ length: 12 }, (_, i) => { const a = i * PI / 6 - PI / 2; return cut(`M${at(28.5, a - 0.25)} ${at(i % 2 ? 43 : 50, a)} ${at(28.5, a + 0.25)}Z`); }).join(''),
  'goggle-v': () => cut('M4 9H33L50 58 67 9H96L62 96H38Z') + groove('M1 47C22 30 38 66 58 47S88 40 99 55', 9),
  dynaman: () => `<g fill="none">${[90, 30, 150].map(a => `<g transform="rotate(${a} 50 50)">${groove('M2 50A48 18 0 0 1 98 50A48 18 0 0 1 2 50Z', 6.5, 6)}</g>`).join('')}</g><circle cx="50" cy="50" r="15" fill="#000"/><circle cx="50" cy="50" r="11" fill="#fff"/>`,
  bioman: () => `<g transform="rotate(24 50 50)" fill="none">${[9, 20, 31, 50, 61, 72, 88].map(y => { const x = 21 * sin((y - 3) / 94 * 24 * PI / 11.2 - 0.25); return Math.abs(x) > 6 ? `<path d="M${round(50 - x)} ${y}H${round(50 + x)}" stroke="#fff" stroke-width="5"/>` : ''; }).join('')}${groove(strand(1), 9, 6)}${groove(strand(-1), 9, 6)}</g>`
};
// What is light is cut out and what is dark is not, so the lines of a key's picture hold its pieces together as they do in a real stencil.
const STENCIL = '<filter id="s" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 1.5 2.6 1.1 1 -1.9"/></filter>';
// The picture to cut with, for a CSS mask.
export function sign(id) {
  const inside = SIGNS[id] ? `<g filter="url(#s)" stroke-linecap="round" stroke-linejoin="round">${SIGNS[id]()}</g>` : `<g filter="url(#s)">${emblem(id).replace(/viewBox="[^"]+"/, 'viewBox="38 35 164 164" width="100" height="100" style="overflow:visible"')}</g>`;
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="400" height="400">${STENCIL}${inside}</svg>`)}")`;
}

// ---------- from one season to the next ----------
// Each season takes the lamp over in its own way (js/lamp-show.js), the first time the lamp is in view after the season before it
// is finished: once the key is in, and its ride to the vault is over. The device remembers the last sign its lamp has shown. A
// season without a way of its own yet, reduced motion and Pause motion simply have the new sign. The sample page shows it every time.
const SHOWS = ['sunvulcan', 'goggle-v', 'dynaman', 'bioman'], PLACE = 'sentai-hq:lamp:' + dataFile, sample = dataFile === 'data/sample.json', WAIT = 1200;
const last = () => { try { return JSON.parse(localStorage.getItem(PLACE)); } catch { return null; } }, keep = id => { if (!sample) try { localStorage.setItem(PLACE, JSON.stringify(id)); } catch { /* no storage: the next visit has the plain sign */ } };
const lamps = new Map(); let waiting = null; // lamp: the watch on it; { id, from }: the change that is still to be shown
const put = (lamp, id) => lamp.style.setProperty('--sign', sign(id));
// Something bigger is on: a key being installed, its ride, a scene that can be skipped.
const busy = () => byId('log-next').inert || byId('keys').inert || document.hidden || document.querySelector('#skip:not([hidden])');

// A lamp has just been put on a button for this season. before: the season that comes before it in the log.
export function light(lamp, id, before) {
  for (const [old, stop] of lamps) if (!old.isConnected && old !== lamp) { stop(); lamps.delete(old); }
  if (waiting?.id !== id) { const from = sample ? before : last(); waiting = from && from !== id && SHOWS.includes(id) && !still() ? { id, from } : null; if (!waiting) keep(id); }
  put(lamp, waiting ? waiting.from : id); if (!waiting) return;
  let soon = 0; const look = () => { clearTimeout(soon); soon = setTimeout(async () => { if (!waiting || !lamp.isConnected) return; if (busy()) { look(); return; } const { from } = waiting; waiting = null; keep(id); for (const [other, stop] of lamps) { stop(); if (other !== lamp) put(other, id); } lamps.clear(); await change(lamp, id, from); }, WAIT); };
  const eye = new IntersectionObserver(([e]) => { if (e.isIntersecting) look(); else clearTimeout(soon); }, { threshold: 0.95 }); eye.observe(lamp); lamps.set(lamp, () => { clearTimeout(soon); eye.disconnect(); });
}
// Shows it on one lamp now. hold: stop at that second, for a look at it.
export async function change(lamp, id, from, hold) {
  if (lamp.classList.contains('changing')) return; const swap = () => put(lamp, id); if (still() || !SHOWS.includes(id)) { swap(); return; }
  try { return await (await import('./lamp-show.js')).play(lamp, id, sign(from), sign(id), swap, hold); } catch { swap(); } // not loaded: the new sign is there all the same
}
