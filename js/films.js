// The films' own log (Axel, 2026-12-26: "should be added as [a] log like a separate thing", "it should appear when it came
// out"). A film that is out hangs on the Now tracking screen as a cinema ticket, taped to the glass by the crew, oldest on
// top, until its stub is torn off: that marks it watched ("special <id>", sent like an episode, js/log-button.js). It
// never touches the episode button. With nothing out, the line under it says when the next film comes.
// On the sample page and on previews a ticket tears too, saves nothing, and is taped back up.
import { byId, make, still } from './dom.js';
import { filmsOut, nextFilm, opened } from './films-out.js';
import { loggingOff, reloadWhenLive, send } from './log-button.js';

const SHOWN = 3; // more than this waiting: the oldest three, and a line for the rest
const wait = ms => new Promise(done => setTimeout(done, still() ? 0 : ms));
let first = true;

function ticket(film) {
  const button = make('button', 'ticket'), body = make('span', 'ticket-body'), stub = make('span', 'ticket-stub');
  button.type = 'button';
  button.dataset.film = film.id;
  if (film.title.length > 44) button.classList.add('long');
  const ink = window.SentaiKeys?.designs?.[film.after]?.base;
  if (ink) button.style.setProperty('--season', ink);
  body.append(make('small', 'ticket-kicker', 'Out now'), make('b', 'ticket-title', film.title), make('small', 'ticket-line', ''));
  stub.append(make('span', '', 'Seen it'));
  const tape = make('i', 'ticket-tape'), stamp = make('i', 'ticket-stamp', 'Watched');
  for (const node of [tape, stamp]) node.setAttribute('aria-hidden', 'true');
  button.append(body, stub, tape, stamp);
  return button;
}

function say(button, state, kicker, line) {
  if (state) button.dataset.state = state; else delete button.dataset.state;
  button.toggleAttribute('aria-busy', state === 'sending');
  button.querySelector('.ticket-kicker').textContent = kicker;
  button.querySelector('.ticket-line').textContent = line;
}
const rest = (button, film) => say(button, '', 'Out now', 'Came out ' + opened(film.released));

export function showFilms(seasons, specials) {
  const box = byId('films'), out = filmsOut(seasons, specials), shown = out.slice(0, SHOWN);
  for (const old of [...box.children]) if (!old.dataset.state && !shown.some(film => film.id === old.dataset.film)) old.remove();
  for (const film of shown) {
    let button = [...box.children].find(node => node.dataset.film === film.id);
    if (!button) {
      button = ticket(film);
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
  say(button, 'torn', off ? off + ' · not saved' : 'Saving to the log', 'Came out ' + opened(film.released));
  await wait(1900);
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
