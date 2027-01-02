// "Not for me" (Axel, 2027-01-02, on a short he may never watch: "Yes, add it"): a film he doesn't mean to see comes off the
// glass without counting as watched, and the launch no longer waits for it. Small, away from "Seen it", and pressed twice.
// A crew member comes up, tucks it in a chest pocket, pats it and goes. It is then in its season's details, where it can be
// brought back or marked watched after all. Saved like a watched film: "skip <id>", "unspecial <id>" and "special <id>".
import { make, still } from './dom.js';

const wait = ms => new Promise(done => setTimeout(done, still() ? 0 : ms));
const SURE = 5000, TWICE = 600, // the second press counts after this long: a double tap is one press
  TAKES = 3900;

// The mechanic: everything but the pocket's front, which lies over what goes into it
const SUIT = '<svg viewBox="0 0 150 132"><path d="M18 134q-2-50 24-60l20-7h26l20 7q26 10 24 60z" fill="#d9722a"/><path d="M18 134q-2-50 24-60l8-3q-14 22-10 63z" fill="#b65a1d"/><path d="M62 67 75 84 88 67l7 4-18 27h-4L55 71z" fill="#8f4516"/><path d="M75 92v42" stroke="#8f4516" stroke-width="2"/><path d="M66 54h18v15l-9 9-9-9z" fill="#c98d63"/><g class="away-head"><path d="M55 30q0-19 20-19t20 19v10q0 21-20 21T55 40z" fill="#dda276"/><path d="M52 31q-2-25 23-25t23 25q-12-6-23-6t-23 6z" fill="#e8b93c"/><path d="M50 32q12-9 25-9t25 9q-10-3-25-3t-25 3z" fill="#b3851b"/><circle cx="75" cy="15" r="5" fill="#b3192b"/><path class="away-eyes" d="M64 40v4M86 40v4" stroke="#2b1b10" stroke-width="3.4" stroke-linecap="round"/><path d="M68 51q7 5 14 0" fill="none" stroke="#7a3d22" stroke-width="2.4" stroke-linecap="round"/></g><path d="M83 98h38v6H83z" fill="#a9531b"/></svg>';
const POCKET = '<svg viewBox="0 0 150 132"><path d="M82 103h40v20q0 5-5 5H87q-5 0-5-5z" fill="#e58139" stroke="#a9531b" stroke-width="1.6"/><path d="M85 107h34" stroke="#ffd9a8" stroke-width="1.5" stroke-dasharray="3 2.500"/><g class="away-hand"><path d="M30 138q2-20 22-26l34-6q9-1 10 6t-8 9l-26 5-6 14z" fill="#d9722a" stroke="#a9531b" stroke-width="1.5"/><path d="M84 106q12-5 21-1 5 3 2 8t-13 5-12-3z" fill="#dda276" stroke="#a86a41" stroke-width="1.2"/></g></svg>';

const layer = (name, html) => { const n = make('i', name); n.innerHTML = html; return n; };

// What is put away is a copy, so the button itself never changes: paper is folded in half, the rest closes first.
function copyOf(button) {
  const item = make('span', 'away-item'), copy = () => { const c = button.cloneNode(true); c.tabIndex = -1; c.dataset.state = 'away'; c.classList.remove('fresh'); return c; };
  item.dataset.format = button.dataset.format;
  if (['cinema', 'tv'].includes(button.dataset.format)) {
    const left = make('span', 'away-half'), right = make('span', 'away-half right');
    left.append(copy()); right.append(copy(), make('i', 'away-back')); item.append(left, right);
  } else item.append(copy());
  return item;
}

export async function pocket(place, button) {
  if (still()) return;
  const scene = make('span', 'away');
  scene.setAttribute('aria-hidden', 'true'); scene.inert = true;
  scene.append(layer('away-crew', SUIT), copyOf(button), layer('away-crew front', POCKET));
  place.append(scene); place.classList.add('leaving');
  await wait(TAKES);
}
export const unpocket = place => { place.querySelector('.away')?.remove(); place.classList.remove('leaving'); };

// The quiet button under a film. act(say) does it and is true once it is done; say(words) puts words on the button.
export function notForMe(film, act) {
  const button = make('button', 'film-skip', 'Not for me');
  let timer = 0, asked = 0;
  const rest = () => { clearTimeout(timer); delete button.dataset.sure; button.textContent = 'Not for me'; };
  button.type = 'button';
  button.setAttribute('aria-label', 'Not for me: ' + film.title);
  const label = words => { button.textContent = words; button.setAttribute('aria-label', words + ': ' + film.title); };
  button.onclick = async () => {
    if (button.dataset.busy) return;
    if (!button.dataset.sure) { button.dataset.sure = 'yes'; asked = Date.now(); label('Put it away? Press again'); timer = setTimeout(() => { rest(); label('Not for me'); }, SURE); return; }
    if (Date.now() - asked < TWICE) return;
    clearTimeout(timer); button.dataset.busy = 'yes';
    if (!await act(label)) { delete button.dataset.busy; timer = setTimeout(() => { rest(); label('Not for me'); }, SURE); }
  };
  return button;
}
