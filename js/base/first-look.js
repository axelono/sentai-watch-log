// The page opens straight on the base (Axel, 2026-12-25: "it takes a bit to check for what state the page is and takes a
// bit to adjust"). Once the rooms are drawn, this device keeps a picture of the top of the page as it stands, one for each
// part of the day; the next visit has it up from the first paint (the script in index.html's head), and the real rooms take
// its place when they and everybody in them are ready. It is only a look: the numbers and the button always come from the
// log itself. A picture is not used once the holidays or the stage have changed, nor on another width of window.
import { phaseOf } from './sky.js';
import { piecesOn, newYearPart } from '../holidays.js';

const KEY = 'sentai-hq:look', root = document.documentElement, HOUR = 36e5, OLD = 48 * HOUR;
export const shown = () => 'look' in root.dataset;
export function clearLook() { delete root.dataset.look; document.getElementById('first-look')?.remove(); }

const dressedAs = d => [...piecesOn(d)].join() + newYearPart(d);
// The hour at which the base will be dressed otherwise, up to two months ahead.
function until(now) {
  const today = dressedAs(now), d = new Date(now); d.setMinutes(0, 0, 0);
  for (let i = 0; i < 1440; i++) { d.setTime(d.getTime() + HOUR); if (dressedAs(d) !== today) break; }
  return +d;
}
// When each part of the day begins, in minutes since midnight. The skies change at odd minutes (6:46, say), and the script in the
// page's head has only this list to go by, so a picture is filed by it too.
export function skiesOf(day) {
  const list = [];
  for (let m = 0; m < 1440; m++) { const sky = phaseOf(new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, m)); if (sky !== list.at(-1)?.[1]) list.push([m, sky]); }
  return list;
}
const idle = () => scrollY < 4 && !document.hidden && !document.querySelector('#keys[inert], #skip:not([hidden]), :popover-open, .screen-hand');
const read = name => { try { return JSON.parse(localStorage.getItem(name)); } catch { return null; } };

// Tries every few seconds until the page rests at its top, then takes one picture. Never on a preview address with options.
export function keepLook(stage) {
  if (location.search) return;
  let tries = 0;
  const timer = setInterval(() => {
    if (++tries > 20) return clearInterval(timer);
    if (!idle()) return;
    clearInterval(timer);
    (window.requestIdleCallback ?? setTimeout)(() => take(stage()));
  }, 3000);
}
function take(stage) {
  const now = new Date(), phases = skiesOf(now), minute = now.getHours() * 60 + now.getMinutes(), name = KEY + ':' + phases.findLast(p => p[0] <= minute)[1];
  const w = root.clientWidth, at = innerWidth, h = innerHeight, have = read(name);
  try { localStorage.setItem(KEY, JSON.stringify({ stage, phases })); } catch { return; }
  if (have && have.stage === stage && have.w === w && have.window === at && have.h === h && have.until > now && now - have.at < OLD) return;
  const k = Math.min(devicePixelRatio || 1, 1.5), pic = document.createElement('canvas'), c = pic.getContext('2d');
  pic.width = Math.round(w * k); pic.height = Math.round(h * k); c.scale(k, k);
  for (const room of document.querySelectorAll('.room, .screen-set')) { const b = room.getBoundingClientRect(); if (b.width && b.top < h && b.bottom > 0) c.drawImage(room, b.left, b.top, b.width, b.height); }
  // the screen, still dark
  const glass = document.querySelector('.console .screen'), b = glass.getBoundingClientRect(), look = getComputedStyle(glass);
  c.fillStyle = look.getPropertyValue('--glass-3').trim() || '#0c1a26'; c.beginPath(); c.roundRect(b.left, b.top, b.width, b.height, parseFloat(look.borderTopLeftRadius) || 0); c.fill();
  pic.toBlob(blob => {
    if (!blob) return;
    const reader = new FileReader();
    reader.onload = () => { try { localStorage.setItem(name, JSON.stringify({ stage, w, h, window: at, at: +now, until: until(now), pic: reader.result })); } catch { /* no room left: the page opens as it would without one */ } };
    reader.readAsDataURL(blob);
  }, 'image/webp', 0.72);
}
