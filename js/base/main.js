// Opens the living base: loads the kit's models, then builds a room behind every floor of the page. hq.js calls open()
// once the log is on screen and update() whenever something the rooms show has changed.
import { addFloor, start, refresh, measure, onFrame, allFloors, wake, isReduced, hold, release, floorOf } from './engine.js';
import { useModels, onCrew, sheetsReady } from './props.js';
import { shown, keepLook } from './first-look.js';
import { STAGES, stageOf } from './looks.js';
import { moveLift } from './shell.js';
import { hangar } from './hangar.js';
import { roof } from './roof.js';
import { deck } from './deck.js';
import { vault, hangDoor } from './vault.js';
import { hall } from './hall.js';
import { play } from './sendoff.js';
import { dressScreen } from './screen-set.js';
import { closeUp } from './workpiece.js';
import { pieceReady } from '../partwork.js';
import { play as playRemodel } from './remodel.js';
import { play as playUpgrade } from './upgrade.js';
import { day, readDay, eraToday } from './day.js';
import { dress, dressed, screenFestive, onReplay } from './festive.js';
import { clearTaps } from './taps.js';
import { midnight } from './midnight.js';
import { clockIn, noteLog } from './rest.js';

const rooms = { roof, deck, hangar, vault, hall };
let state = null;

function loadModels() {
  const kit = window.SentaiKeyTurnKit;
  if (kit.canvas.model) return Promise.resolve(kit.canvas.model);
  return new Promise((done, fail) => {
    const script = document.createElement('script');
    script.src = new URL('../../keys/key-models.js', import.meta.url).href;
    script.onload = () => kit.canvas.model ? done(kit.canvas.model) : fail(new Error('keys/key-models.js added no models'));
    script.onerror = () => fail(new Error('keys/key-models.js did not load'));
    document.head.append(script);
  });
}

export async function open(now) {
  const models = await loadModels();
  await Promise.race([Promise.all(['italic 800 40px "Saira Condensed"', '14px "Share Tech Mono"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 1500))]);
  useModels(models);
  state = {};
  assign(now); latest = now;
  for (const section of document.querySelectorAll('.floor')) addFloor(section.dataset.floor, section, rooms[section.dataset.floor], state);
  noteLog(now.seasons, now.specials); clockIn(); dress(); screenFestive(); await dressed();
  onFrame((t, dt) => { moveLift(dt); tellTime(); });
  hangDoor(document.querySelector('[data-floor="vault"]'), state, isReduced);
  onCrew(() => { for (const f of allFloors()) f.dirty = true; wake(); });
  start();
  // over the picture of last time the real rooms wait for everybody in them, so nobody pops in
  if (shown()) { await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame); await Promise.race([sheetsReady(), new Promise(r => setTimeout(r, 1500))]); await new Promise(requestAnimationFrame); }
  keepLook(() => state.stage);
  midnight.watch({ begin: newYear }); onReplay(() => newYear());
  document.documentElement.dataset.base = 'open'; watchBench();
  if (/[?&]sample\b/.test(location.search) && /[?&]trophies\b/.test(location.search)) import('./trophies-preview.js');
  else if (/[?&]festive\b/.test(location.search)) import('./festive-preview.js');
  else if (/[?&]base\b/.test(location.search) && /[?&]sample\b/.test(location.search)) import('./base-preview.js');
}
// The number of finished seasons the base knows of decides its stage, and the stage its look.
function assign(now) { const stage = stageOf(now.grown ?? now.done ?? 0); Object.assign(state, now, { stage, era: eraToday(STAGES[stage]) }); dressScreen(stage); }
// The calendar is read again every second or so: when a day (or New Year's Eve) turns, the whole base changes with it.
let told = 0, latest = null;
function tellTime() {
  const t = performance.now(); if (t - told < 900) return; told = t;
  if (day.part && day.part !== 'after') floorOf('deck').dirty = true;
  if (readDay()) turnDay();
}
function turnDay() { clockIn(); dress(); screenFestive(); clearTaps(); if (latest) update(latest); }
export function update(now) {
  latest = now;
  if (!state) return;
  assign(now);
  for (const f of allFloors()) refresh(f.name);
  measure();
}

// The rooms stand still while a key's own animation plays over them.
let still = false;
export function quiet(on) { if (on !== still) { still = on; if (on) hold(); else release(); } }
export const sendOff = options => play({ ...options, state });
// An episode's worth of work on the part, close up on the workbench: from that many episodes to where the log is now.
export const work = from => closeUp(from, state?.work, state?.stage ?? 0);
// The first time the workbench comes into view, it shows the last episode's job once more.
function watchBench() {
  const bench = document.querySelector('.bench'); if (!bench) return;
  const eye = new IntersectionObserver(seen => { if (!seen.some(s => s.isIntersecting) || still || !state.work?.watched) return; eye.disconnect(); pieceReady(state.work.n).then(() => work(state.work.watched - 1)); }, { threshold: 0.7 }); eye.observe(bench);
}
// A new wing opens; before() puts it on the page while the shutters are closed.
export const remodel = options => playRemodel({ ...options, state });
// The hangar is rebuilt around the robot at 5, 15, 25 and 35 finished seasons.
export const upgrade = options => playUpgrade({ ...options, state });

// Midnight on New Year's (new-year.js): fetched only when it is about to play. What starts it by itself is in midnight.js.
let playing = false;
export async function newYear(from) {
  if (playing || isReduced()) return;
  playing = true; hold();
  try { const film = await import('./new-year.js'); await film.play({ state, from, turn: () => { if (readDay()) turnDay(); } }); } catch (error) { console.error(error); } finally { playing = false; release(); }
}
export const welcomeYear = () => midnight.first({ begin: newYear });
