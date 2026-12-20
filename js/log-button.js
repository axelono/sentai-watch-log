// Logging: the button opens a pre-filled GitHub issue; .github/workflows/log-from-issue.yml applies it
// with tools/log.mjs. Titles are idempotent ("episode <id> <n>", "special <id>"), so a double tap is harmless.
// The button sits under the roll-call counter: the season's key, "EP <n>" as the headline, the season name small.
// On phones a pinned copy (#log-dock) slides up from the bottom once the roll-call button scrolls out of view.
// After a tap both read "Opened on GitHub · press Submit there", since the log only changes once the issue is sent.
import { byId, element } from './dom.js';
import { dataFile } from './storage.js';

const REPO = 'axelono/sentai-watch-log';
let watching = null;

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
  let command = null, label = null, look = null;
  if (season && season.status !== 'done' && Number.isInteger(season.episodes)) {
    const n = season.watched + 1;
    command = 'episode ' + season.id + ' ' + n;
    label = 'Log episode ' + n + ' of ' + (season.short ?? season.title);
    look = {id: season.id, headline: 'EP ' + n, kicker: 'Log episode', name: 'of ' + (season.short ?? season.title)};
  } else if (special && special.status !== 'done') {
    command = 'special ' + special.id;
    label = 'Mark watched: ' + special.title;
    look = {id: special.after, headline: 'Special', kicker: 'Mark watched', name: special.title};
  }
  if (!command) { button.hidden = true; if (dock) dock.hidden = true; return; }
  const sample = dataFile !== 'data/sentai.json';
  const href = sample ? null : 'https://github.com/' + REPO + '/issues/new?title=' + encodeURIComponent('log: ' + command)
    + '&body=' + encodeURIComponent('Submit this issue to log it. The watch-log bot updates the log, then closes the issue.');
  for (const node of [button, dock]) {
    if (!node) continue;
    fill(node, {...look, href, sample, name: look.name + (sample ? ' · sample' : '')});
    node.setAttribute('aria-label', sample ? label + ' (logging is off on the sample page)' : label);
    // Sample data: the same button, inactive, so the layout matches the real page
    if (sample) { node.setAttribute('aria-disabled', 'true'); node.title = 'Logging is off on the sample page'; }
    node.onclick = sample ? event => event.preventDefault() : () => opened(label);
  }
  button.hidden = false;
  // under the counter, above the progress bar
  const bar = byId('episodes').querySelector('progress');
  if (bar) bar.before(button); else byId('episodes').after(button);
  if (dock) dockWhenScrolledPast(button, dock);
}

// Both copies switch to the reminder; tapping again opens the same issue, which is harmless.
function opened(label) {
  for (const node of [byId('log-next'), byId('log-dock')]) {
    if (!node) continue;
    node.dataset.state = 'opened';
    node.querySelector('.log-kicker').textContent = 'Opened on GitHub';
    node.querySelector('.log-season').textContent = 'Press Submit there';
    node.setAttribute('aria-label', label + ', opened on GitHub: press Submit there to log it');
  }
}

function dockWhenScrolledPast(button, dock) {
  watching?.disconnect();
  dock.hidden = false;
  watching = new IntersectionObserver(([entry]) => {
    dock.classList.toggle('show', !entry.isIntersecting && entry.boundingClientRect.top < 0);
  });
  watching.observe(button);
}
