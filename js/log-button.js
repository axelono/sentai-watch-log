// Logging: the button opens a pre-filled GitHub issue; .github/workflows/log-from-issue.yml applies it
// with tools/log.mjs. Titles are idempotent ("episode <id> <n>", "special <id>"), so a double tap is harmless.
import { byId } from './dom.js';
import { dataFile } from './storage.js';

const REPO = 'axelono/sentai-watch-log';

export function showLogButton(seasons, specials, current) {
  const button = byId('log-next');
  const season = seasons.find(s => s.id === current?.id);
  const special = specials.find(s => s.id === current?.id);
  let command = null, label = null;
  if (season && season.status !== 'done' && Number.isInteger(season.episodes)) {
    const n = season.watched + 1;
    command = 'episode ' + season.id + ' ' + n;
    label = 'Log episode ' + n + ' of ' + (season.short ?? season.title);
  } else if (special && special.status !== 'done') {
    command = 'special ' + special.id;
    label = 'Mark watched: ' + special.title;
  }
  if (!command) { button.hidden = true; return; }
  if (dataFile !== 'data/sentai.json') {
    // Sample data: show the same button, inactive, so the layout matches the real page
    button.removeAttribute('href');
    button.setAttribute('aria-disabled', 'true');
    button.title = 'Logging is off on the sample page';
    button.textContent = label + ' · sample';
    button.hidden = false;
    return;
  }
  const body = 'Submit this issue to log it. The watch-log bot updates the log, then closes the issue.';
  button.href = 'https://github.com/' + REPO + '/issues/new?title=' + encodeURIComponent('log: ' + command)
    + '&body=' + encodeURIComponent(body);
  button.textContent = label;
  button.hidden = false;
}
