// The films' own log (Axel, 2026-12-26: "should be added as [a] log like a separate thing", "it should appear when it came
// out"). A film that is out hangs on the Now tracking screen, taped to the glass by the crew, oldest on top, until it is
// pressed: as a cinema ticket, a tape, a disc or a clipping from the TV page (js/film-kinds.js). That marks it watched ("special <id>", sent like an episode, js/log-button.js). It
// never touches the episode button. With nothing out, the line under it says when the next film comes.
// On the sample page and on previews it goes through all of it too, saves nothing, and is taped back up.
import { byId, make, still } from './dom.js';
import { hang, kindOf } from './film-kinds.js';
import { filmsOut, nextFilm, opened } from './films-out.js';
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
  for (const old of [...box.children]) if (!old.dataset.state && !shown.some(film => film.id === old.dataset.film)) old.remove();
  for (const film of shown) {
    let button = [...box.children].find(node => node.dataset.film === film.id);
    if (!button) {
      button = hang(film);
      rest(button, film);
      if (!first) button.classList.add('fresh'); // it came out just now: the crew slaps it on
    }
    button.onclick = () => tear(button, film, seasons, specials);
    box.append(button);
  }
  first = false;
  box.hidden = !box.children.length;
  const done = specials.filter(film => film.status === 'done').length, next = nextFilm(seasons, specials);
  const now = seasons.find(s => s.status !== 'done'), season = seasons.find(s => s.id === next?.shows_after.season);
  const lines = ['Films · ' + done + ' / ' + specials.length + ' watched'];
  if (out.length > SHOWN) lines.push((out.length - SHOWN) + ' more out');
  if (next) lines.push('Next one after ' + (season === now ? '' : (season.short ?? season.title) + ' ') + 'EP ' + next.shows_after.episode);
  byId('specials').replaceChildren(...lines.map(text => make('span', '', text)));
}

async function tear(button, film, seasons, specials) {
  if (button.dataset.state && button.dataset.state !== 'failed') return;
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
  const focused = document.activeElement === button;
  button.remove();
  showFilms(seasons, specials);
  if (focused) (byId('films').querySelector('button') ?? byId('log-next')).focus({ preventScroll: true });
  // the very last thing in the log: the launch fires once it is saved
  if ([...seasons, ...specials].every(item => item.status === 'done')) reloadWhenLive(data => data.specials.find(s => s.id === film.id)?.status === 'done');
}
