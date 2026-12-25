// The day the base thinks it is: the visitor's own, or the one asked for by ?date=. A date asked for with a time runs on
// from there, so ?date=2026-12-31T23:59:40 comes to midnight twenty seconds later.
// ?hour=3 or ?hour=19.5 asks for an hour of today, or of the ?date=.
import { piecesOn, newYear, newYearPart, animalOf, asked } from '../holidays.js';
import { phaseOf, arcOf, skyLook, SHIFTS } from './sky.js';

const hour = Number(/[?&]hour=(\d{1,2}(?:\.\d+)?)(?![\d.])/.exec(location.search)?.[1] ?? NaN), since = performance.now();
const wanted = asked(location.search) ?? (hour < 24 ? new Date() : null);
if (hour < 24) wanted.setHours(Math.floor(hour), Math.round(hour % 1 * 60), 0, 0);
export const pretend = !!asked(location.search);
export const now = () => wanted ? new Date(wanted.getTime() + performance.now() - since) : new Date();
export const day = { up: new Set(), part: null, year: 0, animal: null, oldAnimal: null, phase: 'day', key: '' };
// Reads the clock again; true if what is up has changed since the last time.
export function readDay() {
  const d = now(), up = piecesOn(d), part = newYearPart(d), year = newYear(d), phase = phaseOf(d), key = [...up].join() + part + (up.has('year') ? year : '') + phase;
  if (key === day.key) return false;
  Object.assign(day, { up, part, year, animal: animalOf(year), oldAnimal: animalOf(year - 1), phase, key });
  return true;
}
readDay();

// The sun or the moon, on its way across the sky.
export const arc = () => arcOf(now());
// The crew's shift: how many are up, and how dark it is indoors. New Year's has its own crew and its own lamps (party.js).
export const shift = () => ['party', 'morning', 'asado'].includes(day.part) ? [1, 0] : SHIFTS[day.phase];
export const smallHours = () => day.phase === 'late' && !['party', 'morning'].includes(day.part);

// The sky and the land outside: the hour's, and on New Year's Eve and the first morning their own.
const SKIES = {
  party: { sky: ['#050818', '#0c1536', '#1b2a60', '#39407c'], skyTop: '#050818', sun: '#e6ecff', far: '#1d2550', near: '#10152f', grass: '#1c2a2c', moon: true, night: true },
  morning: { sky: ['#30408a', '#8f6db0', '#f79c86', '#ffdca4'], skyTop: '#30408a', sun: '#fff0bc', far: '#6d5488', near: '#33264a', rise: true },
};
const dressed = new Map();
export function eraToday(era) {
  const k = era.name + (SKIES[day.part] ? day.part : day.phase);
  if (!dressed.has(k)) dressed.set(k, { ...era, ...(SKIES[day.part] ?? skyLook(era, day.phase, window.SentaiKeyTurnKit.mix)) });
  return dressed.get(k);
}
