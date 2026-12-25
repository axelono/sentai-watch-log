// The day the base thinks it is: the visitor's own, or the one asked for by ?date=. A date asked for with a time runs on
// from there, so ?date=2026-12-31T23:59:40 comes to midnight twenty seconds later.
import { piecesOn, newYear, newYearPart, animalOf, asked } from '../holidays.js';

const wanted = asked(location.search), since = performance.now();
export const pretend = !!wanted;
export const now = () => wanted ? new Date(wanted.getTime() + performance.now() - since) : new Date();
export const day = { up: new Set(), part: null, year: 0, animal: null, oldAnimal: null, key: '' };
// Reads the clock again; true if what is up has changed since the last time.
export function readDay() {
  const d = now(), up = piecesOn(d), part = newYearPart(d), year = newYear(d), key = [...up].join() + part + (up.has('year') ? year : '');
  if (key === day.key) return false;
  Object.assign(day, { up, part, year, animal: animalOf(year), oldAnimal: animalOf(year - 1), key });
  return true;
}
readDay();

// The sky and the lamps outside on New Year's Eve and on the first morning; the rest of the year a stage keeps its own.
const SKIES = {
  party: { sky: ['#050818', '#0c1536', '#1b2a60', '#39407c'], skyTop: '#050818', sun: '#e6ecff', far: '#1d2550', near: '#10152f', grass: '#1c2a2c', moon: true },
  morning: { sky: ['#30408a', '#8f6db0', '#f79c86', '#ffdca4'], skyTop: '#30408a', sun: '#fff0bc', far: '#6d5488', near: '#33264a', rise: true },
};
const dressed = new Map();
export function eraToday(era) {
  const look = SKIES[day.part]; if (!look) return era;
  const k = era.name + day.part; if (!dressed.has(k)) dressed.set(k, { ...era, ...look });
  return dressed.get(k);
}
