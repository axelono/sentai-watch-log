// Opens the living base: loads the kit's models, then builds a room behind every floor of the page. hq.js calls open()
// once the log is on screen and update() whenever something the rooms show has changed.
import { addFloor, start, refresh, measure, onFrame, allFloors, wake, isReduced, hold, release } from './engine.js';
import { useModels, onCrew } from './props.js';
import { STAGES, stageOf } from './looks.js';
import { moveLift } from './shell.js';
import { hangar } from './hangar.js';
import { roof } from './roof.js';
import { deck } from './deck.js';
import { vault, hangDoor } from './vault.js';
import { hall } from './hall.js';
import { play } from './sendoff.js';
import { play as playRemodel } from './remodel.js';
import { play as playUpgrade } from './upgrade.js';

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
  assign(now);
  for (const section of document.querySelectorAll('.floor')) addFloor(section.dataset.floor, section, rooms[section.dataset.floor], state);
  onFrame((t, dt) => moveLift(dt));
  hangDoor(document.querySelector('[data-floor="vault"]'), state, isReduced);
  onCrew(() => { for (const f of allFloors()) f.dirty = true; wake(); });
  start();
  document.documentElement.dataset.base = 'open';
}
// The number of finished seasons the base knows of decides its stage, and the stage its look.
function assign(now) { const stage = stageOf(now.grown ?? now.done ?? 0); Object.assign(state, now, { stage, era: STAGES[stage] }); }
export function update(now) {
  if (!state) return;
  assign(now);
  for (const f of allFloors()) refresh(f.name);
  measure();
}

// The rooms stand still while a key's own animation plays over them.
let still = false;
export function quiet(on) { if (on !== still) { still = on; if (on) hold(); else release(); } }
export const sendOff = options => play({ ...options, state });
// A new wing opens; before() puts it on the page while the shutters are closed.
export const remodel = options => playRemodel({ ...options, state });
// The hangar is rebuilt around the robot at 5, 15, 25 and 35 finished seasons.
export const upgrade = options => playUpgrade({ ...options, state });
