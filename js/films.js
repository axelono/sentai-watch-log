// The films' own log (Axel, 2026-12-26: "should be added as [a] log like a separate thing", "it should appear when it came
// out"). A film that is out hangs on the Now tracking screen, taped to the glass by the crew, oldest on top, until it is
// pressed: as a cinema ticket, a tape, a disc or a clipping from the TV page (js/film-kinds.js). That marks it watched ("special <id>", sent like an episode, js/log-button.js). It
// never touches the episode button. With nothing out, the line under it says when the next film comes.
// On the sample page and on previews it goes through all of it too, saves nothing, and is taped back up.
import { byId, make, press, still } from './dom.js';
import { notForMe, pocket, unpocket } from './film-away.js';
import { hang, kindOf } from './film-kinds.js';
import { allSettled, filmsOut, nextFilm, opened } from './films-out.js';
import { loggingOff, reloadWhenLive, send } from './log-button.js';

const SHOWN = 3; // more than this waiting: the oldest three, and a line for the rest
const wait = ms => new Promise(done => setTimeout(done, still() ? 0 : ms));
let first = true;

function say(button, state, kicker, line) {
  if (state) button.dataset.state = state; else delete button.dataset.state;
  button.toggleAttribute('aria-busy', state === 'sending');
  button.querySelector('.ticket-kicker').textContent = kicker;
  button.querySelector('.ticket-line').textContent = line;
}
const when = film => (kindOf(film).says + ' ' + opened(film.released)).trim();
const rest = (button, film) => say(button, '', kindOf(film).kicker, when(film));

export function showFilms(seasons, specials) {
  const box = byId('films'), out = filmsOut(seasons, specials), shown = out.slice(0, SHOWN);
  const ticketIn = place => place.querySelector(':scope > .ticket');
  for (const old of [...box.children]) if (!ticketIn(old).dataset.state && !old.matches('.leaving') && !shown.some(film => film.id === ticketIn(old).dataset.film)) old.remove();
  for (const film of shown) {
    let place = [...box.children].find(node => ticketIn(node).dataset.film === film.id);
    if (!place) {
      const button = hang(film);
      place = make('div', 'film');
      rest(button, film);
      if (!first) button.classList.add('fresh'); // it came out just now: the crew slaps it on
      button.onclick = () => tear(button, film, seasons, specials);
      place.append(button, notForMe(film, label => putAway(place, button, film, label, seasons, specials)));
    }
    box.append(place);
  }
  first = false;
  box.hidden = !box.children.length;
  const done = specials.filter(film => film.status === 'done').length, away = specials.filter(film => film.status === 'skipped').length, next = nextFilm(seasons, specials);
  const now = seasons.find(s => s.status !== 'done'), season = seasons.find(s => s.id === next?.shows_after.season);
  const lines = ['Films · ' + done + ' / ' + (specials.length - away) + ' watched'];
  if (out.length > SHOWN) lines.push((out.length - SHOWN) + ' more out');
  if (next) lines.push('Next one after ' + (season === now ? '' : (season.short ?? season.title) + ' ') + 'EP ' + next.shows_after.episode);
  byId('specials').replaceChildren(...lines.map(text => make('span', '', text)));
  if (away) {
    // what was put away is in its season's details: one button for each season that has some (js/hq.js opens them)
    const row = make('span', 'films-away', 'Put away:');
    for (const s of seasons) {
      const n = specials.filter(film => film.status === 'skipped' && film.after === s.id).length;
      if (n) row.append(press('film-skip', '', () => dispatchEvent(new CustomEvent('sentai:details', { detail: s }))));
      if (n) row.lastChild.textContent = (s.short ?? s.title) + ' · ' + n;
    }
    byId('specials').append(row);
  }
}

async function tear(button, film, seasons, specials) {
  if (button.dataset.state && button.dataset.state !== 'failed' || button.parentElement.matches('.leaving')) return;
  const off = loggingOff();
  if (!off && !await send('special ' + film.id, (...said) => say(button, ...said))) return;
  const kind = kindOf(film);
  kind.start?.(button);
  say(button, 'torn', off ? off + ' · not saved' : 'Saving to the log', when(film));
  await wait(kind.ms);
  button.classList.add('gone');
  await wait(450);
  if (off) { button.classList.remove('gone'); rest(button, film); return; }
  film.status = 'done';
  leave(button.parentElement, film, seasons, specials);
}

function leave(place, film, seasons, specials) {
  const focused = place.contains(document.activeElement);
  place.remove();
  showFilms(seasons, specials);
  if (focused) (byId('films').querySelector('button') ?? byId('log-next')).focus({ preventScroll: true });
  ending(film, seasons, specials);
}
// the very last thing in the log: the launch fires once it is saved
function ending(film, seasons, specials) {
  if (!loggingOff() && seasons.every(s => s.status === 'done') && allSettled(specials)) reloadWhenLive(data => data.specials.find(s => s.id === film.id)?.status === film.status);
}

async function putAway(place, button, film, label, seasons, specials) {
  if (button.dataset.state && button.dataset.state !== 'failed') return false;
  if (!loggingOff() && !await send('skip ' + film.id, (state, kicker, line) => label(state === 'failed' ? kicker + ' · ' + line : 'Saving to the log…'))) return false;
  label(loggingOff() ? loggingOff() + ' · not saved' : 'Saving to the log…');
  await pocket(place, button);
  film.status = 'skipped'; // on the sample page too, until it is loaded again, so its season's details can be tried
  unpocket(place);
  leave(place, film, seasons, specials);
  return true;
}

// From a season's details: a film that was put away comes back to the glass ('unspecial') or was watched after all
// ('special'). say(words) tells how it goes; true once it is done.
export async function changeFilm(film, verb, say, seasons, specials) {
  if (!loggingOff() && !await send(verb + ' ' + film.id, (state, kicker, line) => say(state === 'failed' ? kicker + ' · ' + line : 'Saving to the log…'))) return false;
  film.status = verb === 'special' ? 'done' : 'planned';
  showFilms(seasons, specials);
  return true;
}
