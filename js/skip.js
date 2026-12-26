// The Skip button. The long scenes (a key's animation, its ride to the vault, a wing's opening) each announce themselves
// here; one press ends the scene that is playing and the next one starts, so a test can jump straight to the part it is about.
//
// Every scene runs on Web Animation clocks, so ending one means finishing the clocks it has now and the ones it starts
// next, until it says it is over. That races through many last frames, which would flicker, so a plain curtain fades in
// first, stays until the scene is done, and fades out again.
import { element } from './dom.js';

let button = null, playing = null;
// Also used by the timeline of the key previews (js/timeline.js): finish everything that has an end, behind the curtain.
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

// label: what the button says, "Skip key scene". Returns done(), to call when the scene is over however it ended;
// done.skipped resolves once it was pressed and the curtain is down, for a scene that is waiting for something with no clock to finish.
export function scene(label) {
  if (!button) make();
  const mine = { skipping: false, curtain: null }, skipped = new Promise(pressed => { mine.pressed = pressed; });
  playing = mine;
  button.textContent = label;
  button.hidden = false;
  return Object.assign(() => {
    mine.over = true;
    lift(mine);
    if (playing !== mine) return;
    playing = null;
    button.hidden = true;
  }, { skipped });
}

export const finishAll = () => { for (const a of document.getAnimations()) if (finite(a)) try { a.finish(); } catch { /* nothing to finish */ } };
export function dropCurtain() {
  const curtain = element('div', '');
  curtain.className = 'skip-curtain';
  curtain.setAttribute('aria-hidden', 'true');
  document.body.append(curtain);
  return { curtain, down: curtain.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, fill: 'forwards' }).finished.catch(() => {}) };
}

async function skip() {
  const mine = playing;
  if (!mine || mine.skipping) return;
  mine.skipping = true;
  button.hidden = true;
  const { curtain, down } = dropCurtain();
  mine.curtain = curtain;
  await down;
  mine.pressed();
  const run = () => {
    if (mine.over) return;
    finishAll();
    requestAnimationFrame(run);
  };
  run();
}
export function lift({ curtain }) {
  if (!curtain) return;
  // two frames for the page to draw what comes next, then the curtain goes
  requestAnimationFrame(() => requestAnimationFrame(() => {
    curtain.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).finished.catch(() => {}).then(() => curtain.remove());
  }));
}
