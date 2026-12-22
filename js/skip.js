// The Skip button. The long scenes (a key's animation, its ride to the vault, a wing's opening) each announce themselves
// here; one press ends the scene that is playing and the next one starts, so a test can jump straight to the part it is about.
//
// Every scene runs on Web Animation clocks, so ending one means finishing the clocks it has now and the ones it starts
// next, until it says it is over. That races through many last frames, which would flicker, so a plain curtain fades in
// first, stays until the scene is done, and fades out again.
import { element } from './dom.js';

let button = null, playing = null;
const finite = a => a.playState !== 'finished' && a.effect?.getComputedTiming().endTime !== Infinity && !a.effect?.target?.closest?.('.skip-curtain,#skip');

function make() {
  button = element('button', '');
  button.id = 'skip';
  button.type = 'button';
  button.className = 'console-btn';
  button.hidden = true;
  button.addEventListener('click', skip);
  addEventListener('keydown', event => { if (event.key === 'Escape' && playing) { event.preventDefault(); skip(); } });
  document.body.append(button);
}

// label: what the button says, "Skip key scene". Returns done(), to call when the scene is over however it ended.
export function scene(label) {
  if (!button) make();
  const mine = { skipping: false, curtain: null };
  playing = mine;
  button.textContent = label;
  button.hidden = false;
  return () => {
    mine.over = true;
    lift(mine);
    if (playing !== mine) return;
    playing = null;
    button.hidden = true;
  };
}

async function skip() {
  const mine = playing;
  if (!mine || mine.skipping) return;
  mine.skipping = true;
  button.hidden = true;
  const curtain = element('div', '');
  curtain.className = 'skip-curtain';
  curtain.setAttribute('aria-hidden', 'true');
  mine.curtain = curtain;
  document.body.append(curtain);
  await curtain.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, fill: 'forwards' }).finished.catch(() => {});
  const run = () => {
    if (mine.over) return;
    for (const a of document.getAnimations()) if (finite(a)) try { a.finish(); } catch { /* nothing to finish */ }
    requestAnimationFrame(run);
  };
  run();
}
function lift({ curtain }) {
  if (!curtain) return;
  // two frames for the page to draw what comes next, then the curtain goes
  requestAnimationFrame(() => requestAnimationFrame(() => {
    curtain.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).finished.catch(() => {}).then(() => curtain.remove());
  }));
}
