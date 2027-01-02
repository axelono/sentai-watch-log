// Animation: the roll-call count-up, and the key turn plus part install that plays when a season is
// completed (or replayed / previewed from the details panel). The effects themselves live in
// keys/key-turn.js (SentaiKeyTurn, with each season's theme in keys/seasons/) and robot/part-install.js
// (SentaiInstall).
import { shelveBook } from './logbook.js';
import { byId } from './dom.js';
import { rememberInstalled } from './storage.js';
import { scene as skippable } from './skip.js';

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// The roll-call number and its bar count up from zero when the page loads (skipped for reduced motion).
export function countUp(number, bar, to) {
  if (!(to > 1) || reducedMotion()) return;
  const start = performance.now(), duration = 800;
  const tick = now => {
    const t = Math.min(1, (now - start) / duration);
    const value = Math.round(to * (1 - (1 - t) ** 3));
    number.textContent = value;
    bar.value = value;
    if (t < 1) requestAnimationFrame(tick);
  };
  number.textContent = 0;
  bar.value = 0;
  requestAnimationFrame(tick);
}

// The key seats in the workbench socket and turns, and its part flies to the robot. Returns the key's way out of the
// socket, for whoever takes it to the vault.
async function installKey(turn, job) {
  const well = byId('keywell');
  const bounds = well.getBoundingClientRect();
  const lip = well.nextElementSibling.getBoundingClientRect();
  const depth = Math.max(0, lip.top - bounds.top - bounds.height * .55);
  well.style.clipPath = `inset(-100% -100% ${bounds.bottom - lip.top}px)`;
  const press = turn.key.animate([{translate: '0 0'}, {translate: `0 ${depth}px`}],
    {duration: 340, easing: 'ease-out', fill: 'forwards'});
  await press.finished;
  const restoreInsertionMask = turn.maskSeatedKey(lip.top);
  await turn.play({seat: false, onSeal: () => job.outline()});
  await job.fly(turn.sealPoint(byId('stage')));
  byId('lamp').classList.add('lit');
  byId('lamp').animate([{background: '#ffe589'}, {background: '#8fe7b0'}], 420);
  return async () => {
    restoreInsertionMask();
    await turn.key.animate([{translate: `0 ${depth}px`}, {translate: '0 0'}], 200).finished;
    press.cancel();
    well.style.clipPath = '';
    turn.key.getAnimations().forEach(a => a.cancel());
  };
}

// The short way home, without the base's rooms: the key flies from the socket straight to its slot.
async function flyHome(turn, slot) {
  const home = slot.firstElementChild.getBoundingClientRect();
  const key = turn.key.getBoundingClientRect();
  const dx = home.left + home.width / 2 - key.left - key.width / 2;
  const dy = home.top + home.height / 2 - key.top - key.height / 2;
  turn.key.style.transformOrigin = 'center';
  await turn.key.animate([{transform: 'none'}, {transform: 'translateY(-12px)', offset: .2},
    {transform: `translate(${dx}px,${dy}px) scale(${home.height / key.height})`}],
    {duration: 480, easing: 'ease-in-out', fill: 'forwards'}).finished;
}

// While a season-complete moment plays, the page holds still with the workbench and hangar in view. The key's
// page-wide effects are drawn over the window, so scrolling mid-animation would pull the key away from them and
// open gaps where a full-window effect no longer covers the page. Wheel, touch and scroll keys are ignored until
// the landing ends; the page doesn't switch to overflow:hidden, because the scrollbar vanishing on desktop would
// shift the layout mid-effect.
export function holdScroll(stage, rackKey) {
  const box = stage.getBoundingClientRect();
  const bottom = rackKey.getBoundingClientRect().bottom;
  // Frame both ends of the install before page-wide effects measure the window.
  if (box.top < 0 || bottom > innerHeight) {
    const spare = Math.max(0, innerHeight - (bottom - box.top));
    scrollBy({top: box.top - spare / 2, behavior: 'instant'});
  }
  const x = scrollX;
  let y = scrollY;
  const stop = event => { if (event.cancelable) event.preventDefault(); };
  const keys = event => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key) &&
      !event.target.closest?.('input, textarea, select, [contenteditable]')) event.preventDefault();
  };
  const pin = () => { if (scrollX !== x || Math.abs(scrollY - y) > 1) scrollTo({left: x, top: y, behavior: 'instant'}); }; // a scrollbar drag still gets through
  addEventListener('wheel', stop, {passive: false});
  addEventListener('touchmove', stop, {passive: false});
  addEventListener('keydown', keys);
  addEventListener('scroll', pin);
  const release = () => {
    clearTimeout(safety);
    removeEventListener('wheel', stop);
    removeEventListener('touchmove', stop);
    removeEventListener('keydown', keys);
    removeEventListener('scroll', pin);
  };
  // never trap the page: if an animation hangs, give scrolling back after five minutes anyway (the longest key runs over two)
  const safety = setTimeout(release, 300000);
  // to(top): the send-off moves the page itself, on the way down to the vault
  return {release, to(top) { y = top; pin(); }};
}

// Waits for the season's own animation, however slow the connection is or how often its file fails: the default one never
// plays in its place. Until then the workbench says so, and Skip ends the wait like any other scene.
async function ownAnimation(id, name, skipped) {
  const sign = byId('part'), text = sign.textContent, pause = ms => new Promise(done => setTimeout(done, ms));
  let over = false;
  const say = words => { if (!over) sign.textContent = words; };
  if (!SentaiKeyTurn.themes[id]) say(`Loading the ${name}…`);
  const late = setTimeout(say, 12000, `Still loading the ${name}…`);
  skipped.then(() => { over = true; });
  while (!await Promise.race([SentaiKeyTurn.load(id), skipped]) && !over && SentaiKeyTurn.ownFile(id)) {
    clearTimeout(late);
    say(`The ${name} did not load. Trying again…`);
    await Promise.race([pause(3000), skipped]);
  }
  over = true;
  clearTimeout(late);
  sign.textContent = text;
}

// Returns playInstallations(list, {preview}), which plays the key turn and part install for each season in
// list. preview: a replay or a ?preview= link, which changes nothing: the rack slot and the robot go back
// to their real state once the landing ends. hq carries the HQ's state and drawing callbacks.
export function createInstaller(hq) {
  const {rack, pending, completed, installed, state, accent, doneLabel, number, partName, keyLabel, slotOf, scene, showBench, centerSlot, selected} = hq;
  const well = byId('keywell');
  return async function playInstallations(list = pending, {preview = false} = {}) {
    if (!list.length || rack.inert) return;
    rack.inert = byId('log-next').inert = true;
    hq.hideDetails();
    const wasLaunched = state.launched;
    let hold = null;
    hq.quiet?.(true);
    try {
      for (const season of list) {
        hold?.release();
        hold = holdScroll(byId('stage'), slotOf(season).firstElementChild);
        const slot = slotOf(season);
        const realKey = slot.firstElementChild.innerHTML;
        const realLabel = slot.querySelector('small').textContent;
        const realStatus = slot.dataset.status;
        if (preview) {
          slot.firstElementChild.innerHTML = SentaiKeys.renderKey(season.id, 'empty');
          slot.querySelector('small').textContent = 'Installing…';
        }
        slot.dataset.status = 'watching'; // its case stands open until the key is home
        centerSlot(slot);
        const n = number(season);
        // the launch season has no part: the robot starts in the bay and its key launches it (DESIGN.md, "The ending")
        if (season.launch) state.launched = false;
        scene(season.launch ? installed : [...installed, n]);
        byId('tray').replaceChildren();
        byId('part').textContent = season.launch ? 'Launch' : 'Installing ' + partName(season);
        byId('assembly').hidden = true;
        let done = skippable(season.launch ? 'Skip launch' : 'Skip key scene');
        await ownAnimation(season.id, keyLabel(season), done.skipped);
        const turn = SentaiKeyTurn.mount(well, season.id, {accent, label: keyLabel(season)});
        const options = {stage: byId('stage'), robot: byId('robot').querySelector('[data-robot]'), bench: byId('tray'), accent,
          flight: SentaiKeyTurn.themes[season.id]?.flight, rack: slot.firstElementChild};
        const job = season.launch
          ? SentaiInstall.launch({...options, onLaunched: () => { state.launched = true; scene(installed); }})
          : SentaiInstall.create({...options, part: n});
        const installedNow = () => {
          if (season.launch) state.launched = true;
          if (preview) return;
          if (!season.launch) installed.add(n);
          rememberInstalled(completed.filter(s => s.launch ? state.launched : installed.has(number(s))));
        };
        try {
          let leaveSocket;
          try {
            leaveSocket = await installKey(turn, job);
            installedNow();
            // With the base open the key waits for its own scene to end, then rides down to the vault (js/base/sendoff.js).
            if (hq.sendOff?.()) await job.landingFinished;
            await leaveSocket();
          } finally { done(); }
          const sendOff = hq.sendOff?.();
          if (sendOff) {
            hq.quiet?.(false);
            done = skippable('Skip ride');
            try { await sendOff({key: turn.key, slot, season, launch: !!season.launch, hold}); } finally { done(); }
          } else await flyHome(turn, slot);
        } catch (error) {
          console.warn('Showing completed installation without animation.', error);
          job.done();
          byId('lamp').classList.add('lit');
        } finally {
          job.destroy();
          well.style.clipPath = '';
        }
        installedNow();
        slot.firstElementChild.innerHTML = SentaiKeys.renderKey(season.id, 'after');
        slot.querySelector('small').textContent = doneLabel;
        slot.dataset.status = 'done';
        if (!preview) shelveBook(slot, season);
        well.replaceChildren();
        await job.landingFinished;
        if (preview) {
          slot.firstElementChild.innerHTML = realKey;
          slot.querySelector('small').textContent = realLabel;
          slot.dataset.status = realStatus;
        }
        hq.quiet?.(true);
      }
      if (!preview) await hq.openWings?.(hold);
    } finally {
      if (preview) state.launched = wasLaunched;
      hold?.release();
      hq.quiet?.(false);
      rack.inert = byId('log-next').inert = false;
      byId('assembly').hidden = false;
      scene(installed);
      showBench();
      centerSlot(slotOf(selected()));
    }
  };
}
