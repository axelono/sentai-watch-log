// Logging: the button logs directly. It starts .github/workflows/log-from-issue.yml through workflow_dispatch with the
// same command an issue title would carry ("episode <id> <n>"); the workflow applies it with
// tools/log.mjs. js/log-dispatch.js holds the token and the request.
// Nothing here can put the log back or push it one too far (2026-12-25): the button stays shut for a moment after a tap,
// so a second tap never logs the next episode; the workflow ignores a number below the saved one; and a page that comes
// back to the screen after a while reads the log again. On a preview address the button is off, like on the sample page.
// The button sits under the roll-call counter: the drawing from the cover of the season's
// logbook (Axel, 2027-01-01, on the key that was there: "the final thing bothering me in the page"; "let's go season drawing"),
// "EP <n>" as the headline, the season name small.
// On phones a pinned copy (#log-dock) slides up from the bottom once the roll-call button scrolls out of view.
// Both are real <button>s (no link, nothing opens), so they work the same in the installed app's standalone window.
// The button's name is its visible text ("Log episode EP 2 of Denziman"), which axe's label-content check needs.
// First tap on a device (Axel, 2026-12-20): it asks for a fine-grained token for this repo with only Actions: read and
// write, saves it in this browser's localStorage, then logs. Cancelling, a bad paste or a browser that cannot keep the
// token changes nothing: no request, no navigation. After a tap the button shows "Logged ✔" and moves on to the next
// episode. Films have their own tickets (js/films.js) and never stand in its way. A tap that finishes a season waits for the new log to be live, then reloads, so the install plays.
// A turned-down token is forgotten, and the next tap asks for a new one. Opening a "log: ..." issue by hand still works
// (undo, rank, or logging from a device without a token); the workflow keeps its issue trigger.
import { byId, element } from './dom.js';
import { dataFile, fetchLog } from './storage.js';
import { showProgress } from './view.js';
import { drawing } from './logbook.js';
import { TOKEN_PROMPT, canLogFrom, dispatchLog, tokenForLogging, tokenStore } from './log-dispatch.js';

let watching = null;
const tokens = tokenStore(globalThis.localStorage);

function fill(button, {id, headline, kicker, name, off}) {
  // Same season as before (the next episode after a tap): keep its drawing, so only the text changes
  const old = button.querySelector('.log-art'), reuse = old?.dataset.season === String(id), art = reuse ? old : element('span', ''), design = window.SentaiKeys?.designs?.[id];
  if (!reuse) {
    art.className = 'log-art';
    art.dataset.season = String(id);
    art.setAttribute('aria-hidden', 'true');
    art.append(drawing(id));
    if (design) { button.style.setProperty('--season', design.base); button.style.setProperty('--season-accent', design.accent); }
  }
  const text = element('span', '');
  text.className = 'log-text';
  const top = element('small', kicker), ep = element('b', headline), bottom = element('small', name);
  top.className = 'log-kicker';
  ep.className = 'log-ep';
  bottom.className = 'log-season';
  text.append(top, ep, bottom);
  const go = element('span', off || 'Log');
  go.className = 'log-go';
  go.setAttribute('aria-hidden', 'true');
  button.replaceChildren(art, text, go);
  delete button.dataset.state;
  button.removeAttribute('aria-busy');
}

// A page left open knows only its own log. Back on the screen after a while it looks at the log again, and opens afresh if
// another device or tab has gone further. Behind is fine: what was just logged here takes a minute or two to be live.
const AWAY = 60000;
const far = ({seasons, specials}) => seasons.reduce((sum, s) => sum + (s.watched || 0), 0) + specials.filter(s => s.status === 'done').length;
let shown = null, left = 0;
async function lookAgain() {
  if (document.hidden) { left = Date.now(); return; }
  if (!shown || !left || Date.now() - left < AWAY) return;
  left = 0;
  try {
    const response = await fetchLog();
    if (!response.ok || far(await response.json()) <= far(shown)) return;
    if (!sending && !document.hidden && !byId('keys').inert && !document.querySelector('#skip:not([hidden])')) location.reload();
  } catch { /* offline: the page stays as it is */ }
}
document.addEventListener('visibilitychange', lookAgain);

// Why nothing can be logged from this page, if so: 'Sample', 'Preview' or ''
export const loggingOff = () => dataFile !== 'data/sentai.json' ? 'Sample' : canLogFrom(location.hostname) ? '' : 'Preview';

export function showLogButton(seasons, specials, current) {
  if (dataFile === 'data/sentai.json') shown = {seasons, specials};
  const button = byId('log-next'), dock = byId('log-dock');
  const season = seasons.find(s => s.id === current?.id);
  let command = null, look = null;
  if (season && season.status !== 'done' && Number.isInteger(season.episodes)) {
    const n = season.watched + 1;
    command = 'episode ' + season.id + ' ' + n;
    look = {id: season.id, headline: 'EP ' + n, kicker: 'Log episode', name: 'of ' + (season.short ?? season.title)};
  }
  if (!command) { button.hidden = true; if (dock) dock.hidden = true; return; }
  // Why the button is off, if it is
  const off = loggingOff();
  for (const node of [button, dock]) {
    if (!node) continue;
    fill(node, {...look, off, name: look.name + (off && ' · ' + off.toLowerCase())});
    // Sample data or a preview: the same button, inactive, so the layout matches the real page
    if (off) { node.setAttribute('aria-disabled', 'true'); node.title = 'Logging is off on the ' + off.toLowerCase() + ' page'; }
    node.onclick = off ? null : () => tap(command, {seasons, specials, current, season});
  }
  button.hidden = false;
  showSetup(off, button);
  // under the counter, above the progress bar
  const bar = byId('episodes').querySelector('progress');
  if (bar) bar.before(button); else byId('episodes').after(button);
  if (dock) dockWhenScrolledPast(button, dock);
}

function say(state, kicker, line) {
  for (const node of [byId('log-next'), byId('log-dock')]) {
    if (!node?.querySelector('.log-kicker')) continue;
    node.dataset.state = state;
    if (state === 'sending') node.setAttribute('aria-busy', 'true'); else node.removeAttribute('aria-busy');
    node.querySelector('.log-kicker').textContent = kicker;
    node.querySelector('.log-season').textContent = line;
  }
}

let sending = false;
const PAUSE = 2500; // after a log the button stays shut this long, showing what it logged: a second tap must not log the next one
// A tap: the saved token, or ask for one first. Without a usable, saved token nothing is sent and nothing opens.
async function tap(command, context) {
  if (await send(command, say)) logged(command, context);
}

// Sends one command, telling say(state, kicker, line) how it goes; true once GitHub has taken it. The films use it too
// (js/films.js), one command at a time.
export async function send(command, say) {
  if (sending) return false;
  const got = tokenForLogging(tokens, () => prompt(TOKEN_PROMPT));
  const failed = (kicker, line) => { say('failed', kicker, line); return false; };
  if (got.cancelled) return false;
  if (got.invalid) return failed('Not logged', 'That wasn’t a GitHub token · tap to try again');
  if (got.unsaved) return failed('Not logged', 'This browser could not save the token');
  showSetup(false, byId('log-next'));
  sending = true;
  say('sending', 'Logging…', 'Sending to GitHub');
  const result = await dispatchLog(command, got.token);
  sending = false;
  if (!result.ok) {
    if (result.reason === 'token') {
      // Expired, revoked or missing Actions access: forget it, so the next tap asks for a new one
      tokens.forget();
      showSetup(false, byId('log-next'));
      return failed('Token not accepted', 'GitHub said ' + result.status + ' · tap to enter a new one');
    }
    if (result.reason === 'offline') return failed('Not logged', 'No connection · tap to retry');
    return failed('Not logged', 'GitHub said ' + result.status + ' · tap to retry');
  }
  return true;
}

// The workflow was started: show it, and move the page on.
async function logged(command, {seasons, specials, current, season}) {
  const n = Number(command.split(' ')[2]);
  sending = true; // further taps wait: for the next episode's button, or for the reload
  if (n < season.episodes) {
    // Mid-season: the page catches up on its own, and the next episode is ready to log
    say('logged', 'Logged ✔', 'EP ' + n + ' · saving to the log');
    season.watched = n;
    season.status = 'watching';
    // Update in place: the counter ticks up by one and the button changes its text. No rebuild, so nothing recounts
    // from zero or redraws, which made it feel like a page refresh.
    setTimeout(() => {
      const number = byId('episodes').querySelector('strong'), bar = byId('episodes').querySelector('progress');
      if (number) number.textContent = n;
      if (bar) bar.value = n;
      if (byId('assembly')) showProgress('assembly', season);
      dispatchEvent(new CustomEvent('sentai:logged', { detail: season })); // the crew does the episode's job (hq.js)
    }, 700);
    setTimeout(() => { sending = false; showLogButton(seasons, specials, current); }, PAUSE);
    return;
  }
  // A finished season: reload once the new log is live, so the hangar installs it
  say('logged', 'Logged ✔', 'Installing once it’s live…');
  await reloadWhenLive(data => data.seasons.find(s => s.id === season.id)?.watched >= n);
  sending = false;
  say('logged', 'Logged ✔', 'Reload in a minute to install');
}

export async function reloadWhenLive(done) {
  for (let tries = 0; tries < 30; tries++) {
    await new Promise(wait => setTimeout(wait, 10000));
    try {
      const fresh = await fetch(dataFile + '?t=' + Date.now(), {cache: 'no-store'});
      if (fresh.ok && done(await fresh.json())) return location.reload();
    } catch { /* offline for a moment: keep waiting */ }
  }
}

// The quiet line under the button: set up logging on this device ahead of the first tap, or turn it off.
function showSetup(off, button) {
  let setup = byId('log-setup');
  if (off) { if (setup) setup.hidden = true; return; }
  if (!setup) {
    setup = element('button', '');
    setup.id = 'log-setup';
    setup.type = 'button';
    setup.className = 'log-setup';
  }
  button.after(setup);
  setup.hidden = false;
  const on = Boolean(tokens.get());
  setup.textContent = on ? 'Logging on this device · turn off' : 'Set up logging on this device';
  setup.onclick = () => {
    if (on) {
      if (confirm('Turn off logging on this device? The token is removed from this browser, '
        + 'so logging from this device will need the token set up again.')) tokens.forget();
    } else {
      const got = tokenForLogging(tokens, () => prompt(TOKEN_PROMPT));
      if (got.invalid) alert('That doesn’t look like a GitHub token. Nothing was saved.');
      if (got.unsaved) alert('This browser could not save the token.');
    }
    showSetup(false, button);
  };
}

function dockWhenScrolledPast(button, dock) {
  watching?.disconnect();
  dock.hidden = false;
  watching = new IntersectionObserver(([entry]) => {
    dock.classList.toggle('show', !entry.isIntersecting && entry.boundingClientRect.top < 0);
  });
  watching.observe(button);
}
