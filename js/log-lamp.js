// The lamp on the log button: a round steel plate with the season's sign cut out of it, lit from behind in the colour of the
// readout beside it. Axel, 2027-01-01: a season's drawing, but not the book's cover, which "feels like book cover drawing used as
// a band-aid". So a sign is a stencil and nothing else: white is cut out, black stays steel. css/controls.css makes the plate and the light.
import { emblem } from './logbook.js';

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
