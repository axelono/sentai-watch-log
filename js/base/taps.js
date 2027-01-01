// Tap a decoration and one of the crew says what it is, in a line. A room calls spot() for each decoration as it draws
// it; the button over it is made, moved and taken away from here, so a holiday only needs a name in LINES. A spot can
// also do something (act) when it is tapped.
import { isReduced } from './engine.js';
import { crew, CELLS } from './props.js';

export const LINES = {
  tree: ['The tree', 'In Argentina the tree goes up on December 8 and stays until Three Kings. The gold V on top is ours.'],
  couple: ['The couple under the mistletoe', 'Mistletoe has one rule, and these two keep finding reasons to walk under it.'],
  presents: ['The presents', 'One for each colour on the team. In Argentina they get opened at midnight, so no shaking them before that.'],
  hat: ['The robot’s Santa hat', 'The biggest hat we could sew. It took nine blankets and one very patient mechanic.'],
  'hat waiting': ['The robot’s Santa hat', 'The robot has no head yet. The hat has been ready since November.'],
  'party hat': ['The robot’s party hat', 'Everybody gets a hat tonight. That one is made of three traffic signs.'],
  crown: ['The robot’s crown', 'Three Kings, three crowns. The robot asked very politely if there could be four.'],
  wreath: ['The wreath', 'A wreath for the safest door in the base. The door weighs nine tons and the wreath two kilos.'],
  rope: ['The rope on the door', 'It’s a shimenawa, a rope of rice straw. In Japan it marks a clean place, so last year’s bad luck stays outside.'],
  bows: ['The bows', 'Whoever wins gets unwrapped first. That’s the whole reason for the bows.'],
  pine: ['The pine and bamboo', 'They’re called kadomatsu. In Japan they stand by the door so the New Year’s good spirits find the right house.'],
  horse: ['The horse of 2026', '2026 is the year of the horse. At midnight it gallops off and takes the old number with it.'],
  sheep: ['The robot sheep', 'In the Japanese calendar 2027 is the year of the sheep. Ours runs on two truck batteries.'],
  'sheep leaving': ['The sheep of 2027', 'The year of the sheep ends tonight. It leaves at midnight, and the little ones go with it.'],
  monkey: ['The robot monkey', 'In the Japanese calendar 2028 is the year of the monkey. It keeps stealing our wrenches.'],
  tarp: ['Something under a tarp', 'Next year’s robot. It has to wait until midnight, so please don’t look under there.'],
  asado: ['The barbecue', 'On December 31 the fire is lit early. The cook takes no advice, only applause.'],
  table: ['The New Year’s table', 'Cider and pan dulce, like every New Year’s in Argentina. The heat outside is included.'],
  sunrise: ['The first sunrise', 'It’s called hatsuhinode. In Japan people get up early to see the first sunrise. We just never went to bed.'],
  sleepers: ['The crew, asleep', 'Shhh. The party ended four minutes ago.'],
  flock: ['The flock', 'They came for the party, and nobody has had the heart to tell them it’s over.'],
  gaspar: ['Gaspar', 'Gaspar brought frankincense. We asked him to keep the lid on until we’ve tested the smoke alarms.'],
  melchor: ['Melchor', 'Melchor brought gold. The quartermaster has already asked whether we can use it for the contacts on the keys.'],
  baltasar: ['Baltasar', 'Baltasar brought myrrh, a scented resin. The workshop smells a little less like engine oil today.'],
  podium: ['The podium crowns', 'For two days even third place gets a gold crown.'],
  compass: ['The star compass', 'Three stars on the vault. We cut them from the same brass sheet as the Kings’ crowns.'],
  boots: ['The boots', '¡Noche de Reyes! The Three Kings come by tonight. Shoes out, with grass and water for the camels.'],
  gifts: ['The full boots', '¡Felices Reyes! The grass is gone and the boots are full. Those marks on the floor are camel tracks.'],
  toys: ['The toy shop', 'The soldier holds a spanner because nobody here owns a sword. The snowman is three barrels, since it’s 35 degrees outside.'],
  train: ['The toy train', 'It goes round the whole hangar and never stops. We step over it. Mostly.'],
  crib: ['The manger', 'In Argentina it’s the pesebre, and it goes up with the tree. Ours is nuts, bolts and a tin roof.'],
  sleigh: ['The robot reindeer', 'Real reindeer don’t like the heat in December. These only complain about rust.'],
  lucky: ['The daruma', 'You make a wish and paint one eye. The other eye gets painted when the wish comes true. Ours is finishing the robot.'],
  rooftop: ['The camels on the roof', 'The Kings asked where to park. We cleared the landing pad and left the runway lights on.'],
  camels: ['The three camels', 'They’re parked here until tomorrow. They ate all the grass and drank the whole bucket.'],
  caravan: ['Three riders on the ridge', 'Three riders and a star. They’re coming from very far, and they still arrive on time every year.'],
};
const byFloor = new Map();
let bubble = null, owner = null;

function close() { if (!bubble) return; const o = owner; bubble.remove(); bubble = owner = null; o?.setAttribute('aria-expanded', 'false'); }
addEventListener('keydown', event => { if (event.key === 'Escape' && bubble) { const o = owner; close(); o?.focus({ preventScroll: true }); } });
addEventListener('pointerdown', event => { if (bubble && !event.target.closest?.('.tap,.tap-says')) close(); }, { passive: true });

function say(button, box, era, text, act) {
  act?.now?.();
  if (owner === button) { close(); return; }
  close(); owner = button; button.setAttribute('aria-expanded', 'true');
  bubble = document.createElement('div'); bubble.className = 'tap-says'; bubble.setAttribute('role', 'status');
  const face = document.createElement('canvas'), who = crew(era, text.length, 'look'), p = document.createElement('p'); face.width = face.height = 96; face.setAttribute('aria-hidden', 'true');
  if (who) face.getContext('2d').drawImage(who.pic, who.x + CELLS.w * 0.26, who.y + 20, CELLS.w * 0.46, CELLS.w * 0.46, 4, 6, 88, 88);
  p.textContent = text; bubble.append(face, p);
  if (act?.run && !isReduced()) { const b = document.createElement('button'); b.type = 'button'; b.className = 'console-btn'; b.textContent = act.label; b.onclick = () => { close(); act.run(); }; bubble.append(b); }
  box.append(bubble);
  // beside the decoration, inside the window
  const r = button.getBoundingClientRect(), f = box.getBoundingClientRect(), w = bubble.offsetWidth, h = bubble.offsetHeight, up = r.top - h - 10 > 8;
  bubble.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) - f.left + 'px'; bubble.style.top = (up ? r.top - h - 10 : r.bottom + 10) - f.top + 'px';
  bubble.dataset.side = up ? 'above' : 'below'; bubble.style.setProperty('--tip', Math.max(18, Math.min(w - 18, r.left + r.width / 2 - Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)))) + 'px');
}

// name: a line in LINES; (x, y, z): the middle of the decoration in the room; w, h its size there.
export function spot(e, name, x, y, z, w, h, act) {
  const f = e.f; if (!f?.section || e.robot) return;
  let own = byFloor.get(f); if (!own) { const box = document.createElement('div'); box.className = 'taps'; f.section.append(box); byFloor.set(f, own = { box, spots: new Map() }); }
  let s = own.spots.get(name);
  if (!s) {
    const button = document.createElement('button'), [label] = LINES[name]; button.type = 'button'; button.className = 'tap'; button.setAttribute('aria-label', label + ': what is it?'); button.setAttribute('aria-expanded', 'false');
    s = { button, at: '' }; button.onclick = () => say(button, own.box, f.state.era, LINES[name][1], s.act); own.box.append(button); own.spots.set(name, s);
  }
  s.act = act; s.seen = performance.now();
  const k = e.s(z), W = Math.max(44, Math.round(w * k)), H = Math.max(44, Math.round(h * k)), at = [W, H, Math.round((e.cx + e.X(x, z) - W / 2) / 3) * 3, Math.round((e.fy + e.Y(y, z) - H / 2) / 3) * 3].join();
  if (at !== s.at) { s.at = at; const [a, b, X, Y] = at.split(','); s.button.style.cssText = `width:${a}px;height:${b}px;translate:${X}px ${Y}px`; }
}
// After the calendar has turned: the buttons of whatever came down go too, and what is still up makes its own again.
export function clearTaps() { close(); for (const { box } of byFloor.values()) box.remove(); byFloor.clear(); }
