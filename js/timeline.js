// A timeline for testing a key: jump to any moment of its film instead of watching up to it. Only for previews that ask for
// it, ?sample&preview=<season id>&fps, or &t=2:13 to start at that moment (js/fps.js counts nothing of a jump). It works
// with every key on the canvas kit: their films are three acts, each on one Web Animation clock.
//   inside the act that plays   its clock is set to the moment
//   a later act                 the acts before it are finished, behind the curtain of the Skip button
//   an earlier act              the film is finished the same way, played again and taken to the moment
// While it plays the bar fades out; a tap on the picture brings it back.
import { finishAll, dropCurtain, lift } from './skip.js';

// How long each key's last act runs, in seconds. The other two are known before they start, this one only once it plays;
// then it is remembered on this device, so a key that changed is right from the second time on.
const LAST = { denziman: 52, sunvulcan: 58, 'goggle-v': 101, dynaman: 58, bioman: 54, changeman: 52, flashman: 76, maskman: 54, liveman: 92, turboranger: 48,
  fiveman: 58, jetman: 101, zyuranger: 86, dairanger: 55.4, kakuranger: 43.5, ohranger: 116, carranger: 116.6, megaranger: 108, gingaman: 94, gogofive: 48, timeranger: 64,
  gaoranger: 68, hurricaneger: 68.4, abaranger: 52, dekaranger: 57.6, magiranger: 52, boukenger: 81, gekiranger: 34.6, 'go-onger': 72, shinkenger: 66, goseiger: 82.5,
  gokaiger: 94, 'go-busters': 74, kyoryuger: 48.05, toqger: 78, ninninger: 47, zyuohger: 58, kyuranger: 74.6, lupat: 43, ryusoulger: 81.1, kiramager: 54, zenkaiger: 140 };
const stored = 'sentai-timeline-last';
const lasts = () => { try { return JSON.parse(localStorage.getItem(stored)) || {}; } catch { return {}; } };
const remember = (id, s) => { try { localStorage.setItem(stored, JSON.stringify({ ...lasts(), [id]: s })); } catch { /* no storage */ } };

const query = new URLSearchParams(location.search);
let start = query.has('t') ? query.get('t').split(':').reduce((a, b) => a * 60 + +b, 0) || 0 : null;
const keys = document.getElementById('keys'), sum = a => a.reduce((x, y) => x + y, 0);
const clockText = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');

// ---- The film: which act plays, on which clock. ----
// act: -1 before the first; lens: the acts' lengths; over: the page is back to normal
let film = null, paused = false, dragging = false, target = null;
const begin = id => { film = { id, act: -1, clock: null, over: false, gone: 0, lens: film?.id === id ? film.lens : [0, (SentaiKeyTurn.themes[id]?.flight?.duration || 0) / 1000, lasts()[id] ?? LAST[id] ?? 50] }; };
const mount = SentaiKeyTurn.mount;
SentaiKeyTurn.mount = (holder, id, options) => { begin(id); return mount(holder, id, options); };

const alive = a => a?.playState === 'running' || a?.playState === 'paused';
const long = a => a.effect?.getTiming().duration;
const findClock = () => document.getAnimations().filter(a => alive(a) && a.effect?.target?.localName === 'foreignObject' && long(a) > 5000).pop();
// The part's flight runs beside the second act on a clock of its own, just as long.
const together = () => document.getAnimations().filter(a => alive(a) && long(a) === long(film.clock));
const before = act => sum(film.lens.slice(0, act)), total = () => sum(film.lens);
const actAt = t => t < before(1) ? 0 : t < before(2) ? 1 : 2;
const now = () => film.clock ? before(film.act) + film.clock.currentTime / 1000 : film.over ? total() : before(Math.max(0, film.act + 1));
const hold = () => paused || dragging;
const run = () => { for (const a of together()) if (hold()) a.pause(); else a.play(); };
const tell = detail => dispatchEvent(new CustomEvent('key-seek', { detail }));

function look() {
  if (alive(film.clock)) return;
  if (film.clock) { film.clock = null; film.gone = performance.now(); }
  if (film.act > 1) return;
  const clock = findClock();
  if (!clock) return;
  film.clock = clock;
  film.lens[++film.act] = long(clock) / 1000;
  if (film.act === 2 && film.lens[2] !== LAST[film.id]) remember(film.id, film.lens[2]);
}
function move(t) {
  const to = Math.min(Math.max(0, (t - before(film.act)) * 1000), long(film.clock) - 50), by = to - film.clock.currentTime;
  for (const a of together()) a.currentTime = Math.min(Math.max(0, a.currentTime + by), long(a) - 50);
}
const goOn = () => tell({ clock: film.clock, act: film.act, before: before(film.act) * 1000 });

// The last second is left to the film, so it always ends by itself and hands over to the page.
function seek(t) {
  t = Math.min(Math.max(0, t), total() - 1);
  if (target !== null) { target = t; return; }
  if (alive(film.clock) && actAt(t) === film.act) { tell(null); move(t); run(); goOn(); paint(); wake(); } else jump(t);
}
async function jump(t) {
  target = t;
  tell(null); wake(); paint();
  const mine = dropCurtain(), late = performance.now() + 30000;
  await mine.down;
  while (performance.now() < late) {
    look();
    if (alive(film.clock) && film.act === actAt(target)) break;
    if (!keys.inert) playAgain(); else finishAll();
    await new Promise(requestAnimationFrame);
  }
  if (alive(film.clock)) { move(target); run(); }
  goOn();
  target = null;
  lift(mine);
  paint(); wake();
}
// The Preview button of the season's own details plays its film once more.
function playAgain() {
  film.over = false;
  [...keys.children].find(slot => slot.value === film.id).click();
  document.querySelector('#panel .replay').click();
}

// ---- The bar. ----
const style = document.createElement('style');
style.textContent = `
#timeline { position:fixed; z-index:91; left:16px; right:270px; bottom:calc(18px + env(safe-area-inset-bottom)); max-width:760px; margin-inline:auto; display:flex; align-items:center; gap:4px; box-sizing:border-box; padding:4px 12px 4px 4px; border-radius:12px; background:#0a0d13c7; color:#fff; font:600 14px/1 ui-monospace,Consolas,monospace; transition:opacity .4s }
#timeline.idle { opacity:0 }
#timeline.idle, #timeline[hidden] { pointer-events:none }
#timeline[hidden] { display:none }
#timeline button { flex:none; min-width:48px; height:44px; margin:0; padding:0 6px; border:0; border-radius:8px; background:#ffffff1f; color:inherit; font:inherit; cursor:pointer; touch-action:manipulation }
#timeline output { flex:none; min-width:7.2em; text-align:center; white-space:pre }
#timeline input { flex:1; min-width:0; height:44px; margin:0; accent-color:#ffd95e; cursor:pointer; touch-action:none }
#timeline :focus-visible { outline:3px solid #ffd95e; outline-offset:1px }
#timeline-tap { position:fixed; inset:0; z-index:89 }
@media (max-width:740px),(max-height:500px) { #timeline { left:6px; right:6px; bottom:calc(6px + env(safe-area-inset-bottom)); padding:0 52px 0 4px } }
@media (max-width:740px) { #timeline { flex-wrap:wrap; padding-top:2px } #timeline input { flex:none; order:-1; width:calc(100% + 40px); margin-inline:6px -46px } #timeline output { flex:1 } }`;
document.head.append(style);
const bar = document.createElement('div');
bar.id = 'timeline'; bar.hidden = true;
bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Timeline of the key animation');
bar.innerHTML = '<button type="button" aria-label="Back 10 seconds">−10</button><button type="button"></button><button type="button" aria-label="Forward 10 seconds">+10</button><output></output><input type="range" min="0" step="1" aria-label="Moment of the animation">';
const [back, play, on] = bar.querySelectorAll('button'), says = bar.querySelector('output'), slide = bar.querySelector('input');
// First on the page, so the Skip button, on the same level, stays above it.
document.body.prepend(bar);
// Over the picture while a film plays, so a tap that brings the bar back presses nothing of the page underneath.
const tap = document.createElement('div');
tap.id = 'timeline-tap'; tap.hidden = true;
document.body.append(tap);

function paint() {
  const t = dragging ? +slide.value : target ?? now();
  slide.max = Math.round(total());
  if (!dragging) slide.value = Math.round(t);
  slide.setAttribute('aria-valuetext', clockText(t));
  says.textContent = clockText(t) + ' / ' + clockText(total());
  const still = paused || film.over;
  play.textContent = still ? '▶\uFE0E' : '❚❚';
  play.setAttribute('aria-label', still ? 'Play' : 'Pause');
}
let sleep;
function wake() {
  clearTimeout(sleep);
  bar.classList.remove('idle');
  if (!hold() && target === null && !film?.over) sleep = setTimeout(() => bar.querySelector(':focus-visible') ? wake() : bar.classList.add('idle'), 3000); // a control the keyboard is on stays in view
}
tap.addEventListener('click', wake);
addEventListener('pointermove', event => { if (event.pointerType === 'mouse' && !bar.hidden) wake(); });
bar.addEventListener('focusin', wake);
bar.addEventListener('pointerdown', wake);
// The page holds touches and the scroll keys while a key plays (js/animations.js); on the bar they are the bar's.
bar.addEventListener('touchmove', event => event.stopPropagation(), { passive: true });
bar.addEventListener('keydown', event => { if (event.key !== 'Escape') event.stopPropagation(); wake(); });

back.onclick = () => seek((target ?? now()) - 10);
on.onclick = () => { if (!film.over) seek((target ?? now()) + 10); };
play.onclick = () => {
  if (film.over) { paused = false; seek(0); return; }
  paused = !paused;
  if (alive(film.clock)) run();
  paint(); wake();
};
// Inside the act that plays the picture follows the thumb; for another act it moves when the thumb lets go.
slide.oninput = () => {
  if (!dragging) { dragging = true; if (target === null) { tell(null); if (alive(film.clock)) run(); } }
  if (target === null && alive(film.clock) && actAt(+slide.value) === film.act) move(+slide.value);
  paint(); wake();
};
slide.onchange = () => { dragging = false; seek(+slide.value); };

setInterval(() => {
  if (!film) { if (!findClock()) return; begin(query.get('preview')); }
  if (target === null) {
    const act = film.act;
    if (keys.inert) film.over = false;
    look();
    if (film.act !== act && hold()) run();
    if (!keys.inert && !alive(film.clock) && film.act >= 0 && !film.over) { film.over = true; paused = false; wake(); }
    if (start !== null && alive(film.clock) && film.id === query.get('preview')) { const t = start; start = null; seek(t); }
  }
  // Away while the key rides to the vault, and back when the page is.
  const playing = alive(film.clock) || target !== null || (film.act >= 0 && film.act < 2 && performance.now() - film.gone < 1500);
  if (bar.hidden && (playing || film.over)) wake();
  bar.hidden = !playing && !film.over;
  tap.hidden = !playing;
  if (!bar.hidden && !bar.classList.contains('idle')) paint();
}, 200);
