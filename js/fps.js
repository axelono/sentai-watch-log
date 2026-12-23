// ?fps: a small readout for testing how smoothly a key plays on a real phone or PC. Off unless the address asks for it.
// "now" is the last second, "lowest" the worst half second of the last ten, and the clock is how far into the key it is,
// so a slow moment can be named. It only counts the browser's own frames, so it costs next to nothing itself.
const box = document.createElement('output');
box.setAttribute('aria-hidden', 'true');
box.style.cssText = 'position:fixed;left:8px;top:8px;z-index:2147483647;pointer-events:none;padding:6px 10px;border-radius:8px;background:rgba(0,0,0,.78);color:#fff;font:600 14px/1.35 ui-monospace,Consolas,monospace;white-space:pre';
document.body.append(box);

const half = [];
let frames = 0, from = performance.now(), clock = null, before = 0, gone = 0;

// The acts of a key each run on a clock of their own; add up the ones that are over.
function sceneTime(now) {
  const running = document.getAnimations().filter(a => a.effect?.target?.localName === 'foreignObject').pop();
  if (!running) { if (clock && !gone) gone = now; if (gone && now - gone > 1500) { clock = null; before = 0; gone = 0; } return null; }
  gone = 0;
  if (clock && clock !== running) before += clock.effect.getTiming().duration;
  clock = running;
  return (before + (running.currentTime || 0)) / 1000;
}

function show(now) {
  const t = sceneTime(now), rate = half.slice(-2).reduce((a, b) => a + b, 0) / Math.min(2, half.length);
  const at = t === null ? '' : '\n' + Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  box.textContent = `now    ${Math.round(rate)} fps\nlowest ${Math.round(Math.min(...half))} fps${at}`;
}

function frame(now) {
  frames++;
  if (now - from >= 500) {
    half.push(frames * 1000 / (now - from));
    if (half.length > 20) half.shift();
    frames = 0; from = now; show(now);
  }
  requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', () => { half.length = 0; frames = 0; from = performance.now(); });
requestAnimationFrame(frame);
