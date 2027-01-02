// What a film hangs on the glass as: by how it first came out (`format` in the data), not by the base's stage (Axel,
// 2027-01-02: "when it's a movie when it's a special it has to be something else"). Cinema: the paper ticket, torn. Straight
// to video: a rental tape that rewinds and goes back in its box, or from 2001 on a disc that snaps into its case. On TV: a
// clipping from the TV page, crossed out with the marker that circled it. The one short shown at amusement parks: cardboard
// 3-D glasses that unfold. All five are one button of one size with the same
// words in the same places; js/films.js hangs them up and takes them down, css/films.css and css/film-kinds.css move them.
import { make, still } from './dom.js';

// `says` goes before the date (the tape and the disc have less room, and their first line says it already), `ms` how long the thing takes once it is marked watched
const KINDS = {
  cinema: { kicker: 'Out now', says: 'Came out', ms: 1900, parts: ticket },
  tape: { kicker: 'Out on tape', says: '', ms: 4300, parts: tape },
  disc: { kicker: 'Out on disc', says: '', ms: 3400, parts: disc },
  tv: { kicker: 'On television', says: 'Aired', ms: 3300, parts: clipping, start: crossOut },
  '3d': { kicker: 'Shown in 3-D', says: 'Shown', ms: 3800, parts: glasses },
};
export const kindOf = film => KINDS[film.format] ?? KINDS.cinema;

const hidden = node => { node.setAttribute('aria-hidden', 'true'); return node; };
const drawn = (name, html) => { const n = hidden(make('i', name)); n.innerHTML = html; return n; };
const words = film => [make('small', 'ticket-kicker', ''), make('b', 'ticket-title', film.title), make('small', 'ticket-line', '')];
const box = (name, ...nodes) => { const n = make('span', name); n.append(...nodes); return n; };
const stamp = () => hidden(make('i', 'ticket-stamp', 'Watched'));
const seen = name => make('span', name, 'Seen it');

export function hang(film) {
  const button = make('button', 'ticket'), ink = window.SentaiKeys?.designs?.[film.after]?.base, format = KINDS[film.format] ? film.format : 'cinema';
  button.type = 'button';
  button.dataset.film = film.id;
  button.dataset.format = format;
  if (film.title.length > 44) button.classList.add('long');
  if (ink) button.style.setProperty('--season', ink);
  button.append(...KINDS[format].parts(film), hidden(make('i', 'ticket-tape')));
  return button;
}

function ticket(film) { return [box('ticket-body', ...words(film)), box('ticket-stub', seen('')), stamp()]; }

const TEETH = [0, 60, 120, 180, 240, 300].map(a => `<path d="M-1.5-8.6h3v3.8h-3z" transform="rotate(${a})"/>`).join('');
const reel = (x, side) => `<g transform="translate(${x} 53)"><circle class="tape-pack ${side}" r="25" fill="#3a2a24"/><circle class="tape-pack ${side}" r="24" fill="none" stroke="#5a4238" stroke-width="1.2" stroke-dasharray="52 9"/>
  <g class="tape-reel"><circle r="11.6" fill="#efe9dc"/><circle r="8.6" fill="#17151a"/><g fill="#efe9dc">${TEETH}</g><path d="M0-11.6V-8.6" stroke="#b3192b" stroke-width="2.4"/></g></g>`;
function tape(film) {
  const cassette = box('tape-cassette', drawn('tape-art', `<svg viewBox="0 0 156 90"><defs><linearGradient id="tape-shell" x2="0" y2="1"><stop stop-color="#47434d"/><stop offset=".12" stop-color="#2a272e"/><stop offset="1" stop-color="#141217"/></linearGradient><clipPath id="tape-window"><rect x="38" y="33" width="110" height="39" rx="3"/></clipPath></defs>
    <rect x=".8" y=".8" width="154.4" height="88.4" rx="5" fill="url(#tape-shell)" stroke="#5d5864" stroke-width="1.6"/><path d="M151 10v70M148.500 10v70" stroke="#0008" stroke-width="1"/>
    <rect x="38" y="33" width="110" height="39" rx="3" fill="#08070a"/><g clip-path="url(#tape-window)">${reel(65, 'left')}${reel(121, 'right')}<path d="M38 72 66 33h11L49 72zM92 72 120 33h6L98 72z" fill="#fff" opacity=".1"/></g><rect x="38" y="33" width="110" height="39" rx="3" fill="none" stroke="#000" stroke-width="1.4"/></svg>`),
    seen('tape-seen'), hidden(make('i', 'tape-rewind', 'Please rewind')));
  return [cassette, box('ticket-body tape-box', ...words(film), hidden(make('i', 'tape-shop', 'Tiger Moon Video'))), stamp()];
}

function disc(film) {
  const bay = box('disc-bay', hidden(make('i', 'disc-hub')), seen('disc-disc'), hidden(make('i', 'disc-lid')));
  return [box('ticket-body disc-card', ...words(film)), bay, stamp()];
}

// The front of the glasses stands half folded against the arm with the words; the other arm is folded away behind it.
const FRONT = '<svg viewBox="0 0 104 92"><path fill-rule="evenodd" d="M4 1h96a4 4 0 0 1 4 4v66q0 20-17 20H70q-9 0-12-15-1-7-6-7t-6 7q-3 15-12 15H17Q0 91 0 71V5a4 4 0 0 1 4-4zM14 37q-5 0-5 5v26q0 13 12 13h9q7 0 9-10l4-27q1-7-6-7zM67 37q-7 0-6 7l4 27q2 10 9 10h9q12 0 12-13V42q0-5-5-5z" fill="#f4f1e8"/><path d="M14 37q-5 0-5 5v26q0 13 12 13h9q7 0 9-10l4-27q1-7-6-7z" fill="#e3152b" fill-opacity=".8" stroke="#8c8674"/><path d="M67 37q-7 0-6 7l4 27q2 10 9 10h9q12 0 12-13V42q0-5-5-5z" fill="#0c7fe0" fill-opacity=".8" stroke="#8c8674"/><path d="M13 66 30 40h7L16 74zM66 62l15-22h5L68 69z" fill="#fff" opacity=".28"/><path d="M1 3h102" stroke="#c9b48c" stroke-width="2"/></svg>';
function glasses(film) {
  const front = box('specs-front', hidden(make('i', 'specs-arm')), drawn('specs-art', FRONT), seen('specs-seen'));
  return [box('ticket-body specs-card', ...words(film)), box('specs-bay', front), stamp()];
}

const RING = '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M9 17C22 1 82-3 95 15 104 34 102 79 90 91 70 104 21 103 6 88-4 69-2 31 11 13 20 5 40 1 56 4"/></svg>';
const PEN = '<svg viewBox="0 0 74 74"><path d="M0 74 5 60l9 9z" fill="#8f1020"/><path d="M5 60 13 50 24 61 14 69z" fill="#26242a"/><path d="M13 50 54 9q5-4 11 1t1 11L24 61z" fill="#c4162a"/><path d="m17 50 40-40" stroke="#fff" stroke-width="3" opacity=".45"/><path d="m46 17 11 11" stroke="#7a0d1a" stroke-width="2"/></svg>';
function clipping(film) {
  const [kicker, title, line] = words(film), show = box('clip-show', title, drawn('clip-ring', RING));
  return [box('clip-paper', hidden(make('i', 'clip-column')), box('clip-listing', kicker, show, line), box('clip-margin', hidden(make('i', 'clip-photo')), seen('clip-seen'))),
    drawn('clip-strike', '<svg><path pathLength="1"/></svg>'), drawn('clip-pen', PEN)];
}

// The marker goes along every line of the title and comes back for the next one. The path is made from the lines as they
// stand, because how a title breaks depends on the phone.
function crossOut(button) {
  const title = button.querySelector('.ticket-title'), lines = Math.max(1, Math.round(title.offsetHeight / parseFloat(getComputedStyle(title).lineHeight)));
  let x = 0, y = 0;
  for (let n = title; n && n !== button; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
  const range = document.createRange(); range.selectNodeContents(title);
  const wide = Math.min(title.offsetWidth, Math.max(...[...range.getClientRects()].map(r => r.width))) + 8, high = title.offsetHeight / lines;
  let d = '';
  for (let i = 0; i < lines; i++) {
    const at = y + high * (i + .56), to = x + wide, from = x - 7;
    d += `${i ? 'L' : 'M'}${from} ${at + 2} C${x + wide * .3} ${at - 4} ${x + wide * .65} ${at + 4} ${to} ${at - 2} `;
    if (i < lines - 1) d += `C${to + 9} ${at + high * .3} ${to - 6} ${at + high * .5} ${x + wide * .5} ${at + high * .6} `;
    else d += `C${to + 7} ${at + 1} ${to + 2} ${at + 6} ${to - 16} ${at + 5}`;
  }
  button.querySelector('.clip-strike path').setAttribute('d', d);
  button.querySelector('.clip-pen').style.offsetPath = still() ? 'none' : `path("${d}")`;
}
