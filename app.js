// Entry point (loaded as a module, after the classic scripts that define SentaiKeys, SentaiRobot,
// SentaiHangar, SentaiKeyTurn and SentaiInstall). The page code lives in js/:
//   dom.js         element selection and creation
//   storage.js     which watch log to load, loading it, the local snapshot of installed keys
//   view.js        everything drawn: progress, rankings, Hangar scene, workbench, rack slots, details
//   animations.js  roll-call count-up and the key turn / part install sequence
//   log-button.js  the "Log episode" / "Mark watched" button, which logs directly
//   log-dispatch.js  the token saved on this device and the request that starts the log workflow
//   hq.js          state, season selection and events
//   motion.js      the header's Pause motion / Play motion button
import { dataFile, previewId, loadWatchLog } from './js/storage.js';
import { byId } from './js/dom.js';
import { showHQ } from './js/hq.js';
import './js/motion.js';

const note = document.querySelector('header span');
if (dataFile === 'data/sample.json') {
  document.title = 'SAMPLE · ' + document.title;
  note.textContent = 'Sample data · not real progress';
}
if (previewId) note.textContent += ' · Install preview';

loadWatchLog().then(showHQ).catch(() => { byId('loading').textContent = 'Could not load the watch log. Refresh to try again.'; });
