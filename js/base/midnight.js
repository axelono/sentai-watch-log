// When midnight plays by itself: live, for whoever has the page open as December 31 ends, and otherwise the first time
// the page is opened from January 1 to 6, once on each device each year (Axel won't be at the log at midnight). After
// that a tap on the year's animal plays it again.
import { day, now, pretend } from './day.js';
import { moving } from './engine.js';

const key = 'sentai-hq:new-year';
export const BEFORE = 14; // the film starts this many seconds before twelve
const seen = () => { try { return localStorage.getItem(key) === String(day.year); } catch { return true; } };
const remember = () => { if (!pretend) try { localStorage.setItem(key, String(day.year)); } catch { /* storage unavailable: it plays again next time */ } };
const free = () => moving() && !document.hidden && !document.querySelector('#keys[inert], dialog[open], :popover-open');
export const midnight = {
  // the live one
  watch({ begin }) {
    const d = now(), twelve = new Date(d.getFullYear(), 11, 31, 24), wait = twelve - d - BEFORE * 1000;
    if (wait > 36e5 * 24 || wait < -BEFORE * 1000) return; // looked at again on every visit, and a visit rarely lasts a day
    setTimeout(() => { if (!free()) return; remember(); begin(Math.min(0, (now() - twelve) / 1000)); }, Math.max(0, wait));
  },
  // the first visit of the year; ?seen skips it when a preview asks for a day
  first({ begin }) {
    if (now().getMonth() !== 0 || !day.part || (pretend ? /[?&]seen\b/.test(location.search) : seen()) || !free()) return;
    remember(); return begin(-BEFORE);
  },
};
