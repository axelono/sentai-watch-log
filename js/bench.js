// ?bench: a test that runs itself on a real phone or PC and says what a key's frames cost there. Open any key's preview as
// ?sample&preview=<season id>&bench and wait for the table; it is made to fit one screenshot. It holds a few moments of the
// film and plays each the same two seconds again and again, first as it is and then with one thing changed at a time,
// and as it is once more at the end: how far those two are apart is how much the other numbers can be trusted.
// Moments: the key's own (themes[id].bench.moments, seconds of film), or &bench=1:04,2:19, or two in every act.
// What works for every key: a softer canvas, no light (whatever is added with 'lighter'), no pictures (sprites), no shapes
// (models and everything else that is filled or stroked). A key can name layers of its own in bench.layers, { name: [the
// moments they are in] }, and leave them out while window.SentaiKeyOff holds the name. Nothing here runs without the flag.
const query = new URLSearchParams(location.search), id = query.get('preview');
const seconds = s => s.split(':').reduce((a, b) => a * 60 + +b, 0), clockText = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
const asked = (query.get('bench') || '').split(',').filter(Boolean).map(seconds).filter(Number.isFinite);
const SETTLE = 500, LISTEN = 2000;

const box = document.createElement('output');
box.setAttribute('aria-hidden', 'true');
box.style.cssText = 'position:fixed;left:6px;top:6px;z-index:2147483647;pointer-events:none;padding:8px 10px;border-radius:8px;background:rgba(0,0,0,.85);color:#fff;font:600 12px/1.5 ui-monospace,Consolas,monospace;white-space:pre';
box.textContent = 'Test: waiting for the key';
document.body.append(box);

// Every frame function on the page is timed on its way in, so a frame can be split into the key's code and the painting.
const nextFrame = window.requestAnimationFrame.bind(window), off = window.SentaiKeyOff = new Set();
let work = 0;
window.requestAnimationFrame = f => nextFrame(t => { const a = performance.now(); try { f(t); } finally { work += performance.now() - a; } });
const frame = () => new Promise(nextFrame), wait = async ms => { const end = performance.now() + ms; while (performance.now() < end) await frame(); };

const clocks = () => document.getAnimations().filter(a => a.playState === 'running' && a.effect?.target?.localName === 'foreignObject' && a.effect.getTiming().duration > 5000);
const planes = () => [...document.querySelectorAll('foreignObject canvas')];

// Calls on every canvas are let through or not while one state is measured; the browser's own functions go back after it.
const proto = CanvasRenderingContext2D.prototype, own = Object.fromEntries(['fill', 'stroke', 'fillRect', 'drawImage'].map(k => [k, proto[k]]));
function skip(names, test) { for (const k of names) proto[k] = function (...a) { if (!test(this, a)) return own[k].apply(this, a); }; }
const restore = () => { for (const k in own) proto[k] = own[k]; off.clear(); };
// The key draws in CSS pixels on a scaled context, so its canvases can change size between two frames.
function resize(scale) {
  for (const cv of planes()) {
    cv.dataset.full ||= cv.width;
    const w = innerWidth, h = innerHeight, k = scale ? Math.min(scale, +cv.dataset.full / w) : +cv.dataset.full / w, c = cv.getContext('2d');
    cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k); c.scale(cv.width / w, cv.height / h); c.lineCap = c.lineJoin = 'round';
  }
}
// A browser queues canvas painting and paints it later, so frames can be counted that nobody has seen yet. Reading one pixel
// back, through a small canvas of its own, waits until everything queued is really painted.
function finish() {
  for (const cv of planes()) {
    const small = document.createElement('canvas'); small.width = small.height = 1;
    const c = small.getContext('2d', { willReadFrequently: true }); own.drawImage.call(c, cv, 0, 0, 1, 1); c.getImageData(0, 0, 1, 1);
  }
}
// A key that fills the screen keeps the page behind it from being painted (canvas.cover in the kit); this lets it be painted.
const covered = on => document.documentElement.classList.toggle('key-covers', on);
const STATES = [
  ['as it is', () => {}],
  ['softer 1.0', () => resize(1), () => resize()],
  ['no light', () => skip(['fill', 'stroke', 'fillRect', 'drawImage'], c => c.globalCompositeOperation === 'lighter')],
  ['no pictures', () => skip(['drawImage'], (c, [pic]) => (pic.width || 0) < c.canvas.width * 0.35)],
  ['no shapes', () => skip(['fill', 'stroke'], () => true)]
];

// The film stays inside its two seconds however slow the device is: it goes back when it runs past them, and it stands still
// while the painting is waited for.
async function listen(clock, at, apply, undo) {
  const settle = () => { clock.pause(); finish(); clock.play(); };
  await frame(); apply(); clock.currentTime = at; await wait(SETTLE); settle(); clock.currentTime = at + SETTLE;
  await frame(); const from = performance.now(); let n = 0, due = from + 400; work = 0;
  while (performance.now() - from < LISTEN) { await frame(); n++; if (performance.now() > due) { settle(); due = performance.now() + 400; } if (clock.currentTime > at + SETTLE + LISTEN) clock.currentTime = at + SETTLE; }
  settle(); const ms = performance.now() - from, code = work / ms; undo?.(); restore();
  return { fps: n * 1000 / ms, code };
}

const fps = r => (r ? r.fps < 9.95 ? r.fps.toFixed(1) : String(Math.round(r.fps)) : '-').padStart(6);
function table(states, columns, title) {
  const kept = states.map(([name], i) => [name, i]).filter(([, i]) => columns.some(q => q.got[i]));
  const rows = kept.map(([name, i]) => name.padEnd(16) + columns.map(q => fps(q.got[i])).join(''));
  rows.splice(1, 0, 'its code'.padEnd(16) + columns.map(q => (q.got[0] ? Math.min(100, Math.round(q.got[0].code * 100)) + '%' : '-').padStart(6)).join(''));
  return [title, ''.padEnd(16) + columns.map(q => clockText(q.t).padStart(6)).join(''), ...rows].join('\n');
}

async function run() {
  let clock; while (!(clock = clocks().pop())) await wait(200);
  const theme = window.SentaiKeyTurn?.themes?.[id], models = theme?.models, info = theme?.bench || {}, moments = asked.length ? asked : info.moments, columns = [];
  const states = [...STATES, ...Object.keys(info.layers || {}).map(name => ['no ' + name, () => off.add(name), null, asked.length ? null : info.layers[name]]), ...(info.covers ? [['page painted', () => covered(false), () => covered(true)]] : []), ['as it is, again', () => {}]];
  info.ready?.();
  for (let before = 0; clock;) {
    const long = clock.effect.getTiming().duration / 1000, here = (moments ? moments.map(t => t - before) : [0.35, 0.8].map(u => u * long)).filter(t => t >= 0 && t < long - 3);
    for (const t of here) {
      const q = { t: before + t, got: [] }; columns.push(q);
      for (const [i, [name, apply, undo, only]] of states.entries()) {
        if (only && !only.includes(q.t)) continue;
        box.textContent = `Test at ${clockText(q.t)}: ${name}\n${i + 1} of ${states.length}, moment ${columns.length}`;
        q.got[i] = await listen(clock, t * 1000, apply, undo);
      }
    }
    // On to the next act: every long clock on the page is taken to its end.
    before += long;
    if (moments && !moments.some(t => t >= before)) break;
    const was = clock; for (const a of document.getAnimations()) { const e = a.effect.getTiming(); if (a.playState === 'running' && e.iterations === 1 && e.duration > 5000 && e.duration < 600000) a.currentTime = e.duration - 300; }
    box.textContent = 'Test: on to the next act';
    clock = null; for (let i = 0; i < 40 && !clock; i++) { await wait(250); clock = clocks().filter(a => a !== was).pop(); }
  }
  box.style.fontSize = Math.min(15, (innerWidth - 40) / (16 + 6 * columns.length) / 0.605) + 'px';
  box.textContent = table(states, columns, `TEST OVER: ${id}, frames a second`) + (models ? `\n${models} models` : '') + `\nscreen ${innerWidth} x ${innerHeight}, x${(devicePixelRatio || 1).toFixed(1)}`;
}
run().catch(e => { restore(); box.textContent = 'Test stopped: ' + e.message; });
// A phone left alone would dim its screen before the end.
navigator.wakeLock?.request('screen').catch(() => {});
