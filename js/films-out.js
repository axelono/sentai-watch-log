// Which films are out (Axel, 2026-12-26: "it should appear when it came out"). A film is out from the last episode that
// aired before the day it opened (`shows_after`), even if that is an episode of the next season, and stays out until it is
// marked watched or put away. Nothing waits for it: the season's button only knows episodes. The page and tools/log.mjs both use this.
const reached = (seasons, { season, episode }) => (seasons.find(s => s.id === season)?.watched ?? 0) >= episode;
// A film is settled once it is watched or put away ("not for me", status 'skipped'). The launch waits until all of them are.
export const settled = film => film.status === 'done' || film.status === 'skipped';
export const allSettled = specials => specials.every(settled);
const waiting = specials => specials.filter(film => !settled(film) && film.shows_after);
const oldest = (a, b) => a.released < b.released ? -1 : a.released > b.released ? 1 : 0;

export const filmsOut = (seasons, specials) => waiting(specials).filter(film => reached(seasons, film.shows_after)).sort(oldest);
export const nextFilm = (seasons, specials) => waiting(specials).filter(film => !reached(seasons, film.shows_after)).sort(oldest)[0] ?? null;

const day = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
export const opened = released => day.format(new Date(released + 'T00:00:00Z'));
