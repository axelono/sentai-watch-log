// ?fps: a readout for testing how smoothly a key plays on a real phone or PC. Off unless the address asks for it.
// While the key plays: the rate now, the average so far, the slowest second and the longest freeze, each with its time
// in the film. When it is over the box stays with a summary, ready for a screenshot. It only counts the browser's own
// frames, so it costs next to nothing itself. It works with every key: ?sample&preview=<season id>&fps.
// "code" is the share of a frame the key's own program takes; the rest is the device painting it (and waiting). Much code
// means fewer things to work out, little code means fewer or smaller pictures.
// &res=1.2 plays the key at that many canvas pixels per CSS pixel (normally up to 1.6), to try a softer, lighter picture.
const models = () => window.SentaiKeyTurn?.themes?.[new URLSearchParams(location.search).get('preview')]?.models;
const res = +new URLSearchParams(location.search).get('res');
if (res >= 0.5 && res < 1.6) window.SentaiKeyRes = res;

// Every frame function on the page is timed on its way in.
const nextFrame = window.requestAnimationFrame.bind(window);
let work = 0;
window.requestAnimationFrame = f => nextFrame(t => { const a = performance.now(); try { f(t); } finally { work += performance.now() - a; } });

const box = document.createElement('output');
box.setAttribute('aria-hidden', 'true');
box.style.cssText = 'position:fixed;left:8px;top:8px;z-index:2147483647;pointer-events:none;padding:6px 10px;border-radius:8px;background:rgba(0,0,0,.78);color:#fff;font:600 13px/1.4 ui-monospace,Consolas,monospace;white-space:pre';
document.body.append(box);

const time = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
const fresh = () => ({ frames: 0, ms: 0, work: 0, before: 0, act: 0, seconds: [], acts: [], freeze: { ms: 0, t: 0 }, canvas: '', part: { n: 0, ms: 0, work: 0, t: 0 } });
let film = null, clock = null, over = 0, last = 0, count = 0, from = performance.now(), rate = 0;

// The acts of a key each run on a long clock of their own; the film's time is the acts that are over plus this one.
const running = () => document.getAnimations().filter(a => a.playState === 'running' && a.effect?.target?.localName === 'foreignObject' && a.effect.getTiming().duration > 5000).pop();
const position = () => (film.before + (clock.currentTime || 0)) / 1000;

function follow(now) {
  if (clock?.playState === 'running') return true;
  if (clock?.playState === 'paused') return false;
  if (clock) { film.before += clock.effect.getTiming().duration; film.act++; clock = null; over = now; }
  const next = running();
  if (!next) return false;
  if (!film || now - over > 5000) film = fresh();
  clock = next;
  enter();
  return true;
}
function enter() {
  film.acts[film.act] ||= { frames: 0, ms: 0 };
  const canvas = clock.effect.target.querySelector('canvas');
  if (canvas) film.canvas = canvas.width + ' x ' + canvas.height;
  film.part = { n: 0, ms: 0, work: 0, t: position() };
}

// The timeline (js/timeline.js) says when it starts to look for another moment (no detail) and when the film goes on from
// one. Nothing in between is counted, nor the first half second after it: a key builds things there it would have had.
let seeking = false, settled = 0;
addEventListener('key-seek', ({ detail }) => {
  seeking = !detail;
  if (seeking) { if (!clock && performance.now() - over > 5000) film = null; return; }
  if (!detail.clock) return;
  film ||= fresh();
  clock = detail.clock; film.act = detail.act; film.before = detail.before; settled = performance.now() + 500;
  enter();
});

function measure(ms) {
  const act = film.acts[film.act], part = film.part, t = position();
  film.frames++; film.ms += ms; act.frames++; act.ms += ms; part.n++; part.ms += ms; film.work += work; part.work += work;
  if (ms > film.freeze.ms) film.freeze = { ms, t: Math.max(0, t - ms / 1000) };
  if (part.ms >= 1000) { film.seconds.push({ fps: part.n * 1000 / part.ms, t: part.t, code: part.work / part.ms }); film.part = { n: 0, ms: 0, work: 0, t }; }
}

// The slowest seconds, no two of them from the same moment.
function slowest(n) {
  const out = [];
  for (const s of [...film.seconds].sort((a, b) => a.fps - b.fps)) if (out.length < n && out.every(q => Math.abs(q.t - s.t) > 8)) out.push(s);
  return out;
}
const mean = q => Math.round(q.frames * 1000 / q.ms);
const moment = s => `${String(Math.round(s.fps)).padStart(3)} fps at ${time(s.t)}`;
const share = v => Math.min(100, Math.round(v * 100)) + '%';
const freeze = () => `${(film.freeze.ms / 1000).toFixed(2)} s at ${time(film.freeze.t)}`;

function show(now) {
  if (!film?.ms) box.textContent = `now ${Math.round(rate)} fps`;
  else if (clock || seeking || now - over < 5000) {
    const low = slowest(1)[0];
    box.textContent = [`now     ${String(Math.round(rate)).padStart(3)} fps`, `average ${String(mean(film)).padStart(3)} fps`, `lowest  ${low ? moment(low) : ''}`, `freeze  ${freeze()}`, `film    ${clock ? time(position()) : ''}`].join('\n');
  } else {
    box.textContent = ['FILM OVER' + (models() ? `, ${models()} models` : ''), `average ${mean(film)} fps, code ${share(film.work / film.ms)}`, ...film.acts.map((a, i) => a.ms ? `  act ${i + 1}: ${mean(a)} fps` : ''), 'slowest moments', ...slowest(5).map(s => moment(s) + ', code ' + share(s.code)), `longest freeze ${freeze()}`, `screen ${innerWidth} x ${innerHeight}`, `canvas ${film.canvas}`].filter(Boolean).join('\n');
  }
}

function frame(now) {
  const ms = now - last, tick = now - from >= 500;
  count++;
  // Looking for the next act costs a little, so between films it is done only twice a second.
  if (!seeking && (clock || tick || now - over < 5000) && follow(now) && last && ms > 0) { if (now > settled) measure(ms); else film.part.t = position(); }
  last = now; work = 0;
  if (tick) { rate = count * 1000 / (now - from); count = 0; from = now; show(now); }
  nextFrame(frame);
}
// Time spent in another tab or app is not the key's.
document.addEventListener('visibilitychange', () => { last = 0; count = 0; from = performance.now(); if (film) film.part = { n: 0, ms: 0, work: 0, t: clock ? position() : 0 }; });
nextFrame(frame);
// A phone left alone would dim its screen before the end.
navigator.wakeLock?.request('screen').catch(() => {});
