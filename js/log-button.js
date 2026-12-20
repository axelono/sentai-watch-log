// Logging: the button opens a pre-filled GitHub issue; .github/workflows/log-from-issue.yml applies it
// with tools/log.mjs. Titles are idempotent ("episode <id> <n>", "special <id>"), so a double tap is harmless.
// The button sits under the roll-call counter: the season's key, "EP <n>" as the headline, the season name small.
// On phones a pinned copy (#log-dock) slides up from the bottom once the roll-call button scrolls out of view.
// The button's name is its visible text ("Log episode EP 2 of Denziman"), which axe's label-content check needs.
// After a tap both read "Opened on GitHub · press Submit there", since the log only changes once the issue is sent.
// One tap (Axel, 2026-12-20): a device with a saved token skips the issue. The button starts the same workflow directly
// (workflow_dispatch, same command), shows "Logged", and moves on to the next episode. A tap that finishes a season or
// a special waits for the new log to be live, then reloads, so the install plays. The token is a fine-grained one for
// this repo with only Actions: read and write; it stays in this browser's localStorage and never enters the repo.
import { byId, element } from './dom.js';
import { dataFile } from './storage.js';
import { showProgress } from './view.js';

const REPO = 'axelono/sentai-watch-log';
const TOKEN_KEY = 'sentai-log-token';
let watching = null;

const savedToken = () => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } };
function saveToken(token) {
  try { token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY); return true; } catch { return false; }
}

function fill(button, {id, headline, kicker, name, href, sample}) {
  const key = element('span', '');
  key.className = 'log-key';
  key.setAttribute('aria-hidden', 'true');
  const design = id && window.SentaiKeys?.designs?.[id];
  if (design) {
    key.innerHTML = SentaiKeys.renderKey(id, 'after');
    button.style.setProperty('--season', design.base);
    button.style.setProperty('--season-accent', design.accent);
  }
  const text = element('span', '');
  text.className = 'log-text';
  const top = element('small', kicker), ep = element('b', headline), bottom = element('small', name);
  top.className = 'log-kicker';
  ep.className = 'log-ep';
  bottom.className = 'log-season';
  text.append(top, ep, bottom);
  const go = element('span', sample ? 'Sample' : 'Log');
  go.className = 'log-go';
  go.setAttribute('aria-hidden', 'true');
  button.replaceChildren(key, text, go);
  delete button.dataset.state;
  if (href) button.href = href;
  else button.removeAttribute('href');
}

export function showLogButton(seasons, specials, current) {
  const button = byId('log-next'), dock = byId('log-dock');
  const season = seasons.find(s => s.id === current?.id);
  const special = specials.find(s => s.id === current?.id);
  let command = null, look = null;
  if (season && season.status !== 'done' && Number.isInteger(season.episodes)) {
    const n = season.watched + 1;
    command = 'episode ' + season.id + ' ' + n;
    look = {id: season.id, headline: 'EP ' + n, kicker: 'Log episode', name: 'of ' + (season.short ?? season.title)};
  } else if (special && special.status !== 'done') {
    command = 'special ' + special.id;
    look = {id: special.after, headline: 'Special', kicker: 'Mark watched', name: special.title};
  }
  if (!command) { button.hidden = true; if (dock) dock.hidden = true; return; }
  const sample = dataFile !== 'data/sentai.json';
  const href = sample ? null : 'https://github.com/' + REPO + '/issues/new?title=' + encodeURIComponent('log: ' + command)
    + '&body=' + encodeURIComponent('Submit this issue to log it. The watch-log bot updates the log, then closes the issue.');
  for (const node of [button, dock]) {
    if (!node) continue;
    fill(node, {...look, href, sample, name: look.name + (sample ? ' · sample' : '')});
    // Sample data: the same button, inactive, so the layout matches the real page
    if (sample) { node.setAttribute('aria-disabled', 'true'); node.title = 'Logging is off on the sample page'; }
    node.onclick = sample ? event => event.preventDefault() : event => {
      if (!savedToken()) return opened();
      event.preventDefault();
      if (!sending) logNow(command, {seasons, specials, current, season, special});
    };
  }
  button.hidden = false;
  showSetup(sample, button);
  // under the counter, above the progress bar
  const bar = byId('episodes').querySelector('progress');
  if (bar) bar.before(button); else byId('episodes').after(button);
  if (dock) dockWhenScrolledPast(button, dock);
}

// Both copies switch to the reminder; tapping again opens the same issue, which is harmless.
function opened() { say('opened', 'Opened on GitHub', 'Press Submit there'); }

function say(state, kicker, line) {
  for (const node of [byId('log-next'), byId('log-dock')]) {
    if (!node?.querySelector('.log-kicker')) continue;
    node.dataset.state = state;
    node.querySelector('.log-kicker').textContent = kicker;
    node.querySelector('.log-season').textContent = line;
  }
}

let sending = false;
async function logNow(command, {seasons, specials, current, season, special}) {
  sending = true;
  say('sending', 'Logging…', 'Sending to GitHub');
  let response;
  try {
    response = await fetch('https://api.github.com/repos/' + REPO + '/actions/workflows/log-from-issue.yml/dispatches', {
      method: 'POST',
      headers: {Authorization: 'Bearer ' + savedToken(), Accept: 'application/vnd.github+json', 'Content-Type': 'application/json'},
      body: JSON.stringify({ref: 'main', inputs: {command}}),
    });
  } catch {
    sending = false;
    return say('failed', 'Not logged', 'No connection · tap to retry');
  }
  sending = false;
  if (response.status === 401) {
    saveToken(null);
    showSetup(false, byId('log-next'));
    return say('failed', 'Token expired', 'Set it up again below');
  }
  if (!response.ok) return say('failed', 'Not logged', 'GitHub said ' + response.status + ' · tap to retry');

  const n = season ? Number(command.split(' ')[2]) : null;
  if (season && n < season.episodes) {
    // Mid-season: the page catches up on its own, and the next episode is ready to log
    say('opened', 'Logged ✔', 'EP ' + n + ' · saving to the log');
    season.watched = n;
    season.status = 'watching';
    setTimeout(() => {
      // showProgress rebuilds #episodes, which holds the button and its setup line: lift them out first
      const button = byId('log-next');
      byId('log-setup')?.remove();
      byId('episodes').after(button);
      showProgress('episodes', season);
      if (byId('assembly')) showProgress('assembly', season);
      showLogButton(seasons, specials, current);
    }, 1600);
    return;
  }
  // A finished season or special: reload once the new log is live, so the hangar installs it
  say('opened', 'Logged ✔', 'Installing once it’s live…');
  const done = data => season
    ? data.seasons.find(s => s.id === season.id)?.watched >= n
    : data.specials.find(s => s.id === special.id)?.status === 'done';
  for (let tries = 0; tries < 30; tries++) {
    await new Promise(wait => setTimeout(wait, 10000));
    try {
      const fresh = await fetch(dataFile + '?t=' + Date.now(), {cache: 'no-store'});
      if (fresh.ok && done(await fresh.json())) return location.reload();
    } catch { /* offline for a moment: keep waiting */ }
  }
  say('opened', 'Logged ✔', 'Reload in a minute to install');
}

// The quiet line under the button: set up one-tap logging on this device, or turn it off.
function showSetup(sample, button) {
  let setup = byId('log-setup');
  if (sample) { if (setup) setup.hidden = true; return; }
  if (!setup) {
    setup = element('button', '');
    setup.id = 'log-setup';
    setup.type = 'button';
    setup.className = 'log-setup';
  }
  button.after(setup);
  setup.hidden = false;
  const on = Boolean(savedToken());
  setup.textContent = on ? 'One-tap logging on · turn off' : 'Set up one-tap logging';
  setup.onclick = () => {
    if (on) {
      if (confirm('Turn off one-tap logging on this device? The button will open GitHub issues again.')) saveToken(null);
    } else {
      const token = prompt('Paste a fine-grained GitHub token for sentai-watch-log with Actions: Read and write. '
        + 'It stays in this browser only.');
      if (token?.trim() && !saveToken(token.trim())) alert('This browser could not save the token.');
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
