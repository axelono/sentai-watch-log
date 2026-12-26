// Entry point (loaded as a module, after the classic scripts that define SentaiKeys, SentaiRobot,
// SentaiHangar, SentaiKeyTurn and SentaiInstall). The page code lives in js/:
//   dom.js         element selection and creation
//   storage.js     which watch log to load, loading it, the local snapshot of installed keys
//   view.js        everything drawn: progress, Hangar scene, workbench, rack slots, details
//   trophies.js    the trophy hall: the podium, the cabinet with the rest of the ranking, the showcase
//   premises.js    the roll-call's one line about each season
//   animations.js  roll-call count-up and the key turn / part install sequence
//   log-button.js  the "Log episode" / "Mark watched" button, which logs directly
//   log-dispatch.js  the token saved on this device and the request that starts the log workflow
//   base/          the living base behind the page: its rooms, its crew, the wings and the big moments
//   hq.js          state, season selection and events
//   motion.js      the header's Pause motion / Play motion button
//   fps.js         a frame rate readout for testing, only with ?fps
//   timeline.js    a bar to jump to any moment of a key, only with ?preview= and ?fps or ?t=
//   bench.js       a test that runs itself and says what a key's frames cost, only with ?bench
import { dataFile, loadWatchLog } from './js/storage.js';
import { byId } from './js/dom.js';
import { showHQ } from './js/hq.js';
import './js/motion.js';

const note = byId('tally'); // hq.js fills in the progress once the log is here
if (dataFile === 'data/sample.json') {
  document.title = 'SAMPLE · ' + document.title;
  note.textContent = 'Sample data';
}

loadWatchLog().then(showHQ).catch(() => { byId('loading').textContent = 'Could not load the watch log. Refresh to try again.'; });

const flags = new URLSearchParams(location.search);
if (flags.has('bench')) import('./js/bench.js');
else if (flags.has('fps')) import('./js/fps.js');
if (flags.has('preview') && !flags.has('bench') && (flags.has('fps') || flags.has('t'))) import('./js/timeline.js');
