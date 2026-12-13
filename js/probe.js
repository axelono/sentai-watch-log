// TEMPORARY lag probe (branch claude/lag-probe, never merged). ?probe=<switches> adds a frame meter and turns
// off one suspect at a time, so the slow parts can be found on a real phone:
//   meter   only the frame meter (no change to the page)
//   scene   hide the roll-call scene
//   loops   stop the looping effects (same as Pause motion)
//   paint   flat panels: no gradients, scanlines, shadows or glows (raster cost)
//   cv      turn content-visibility off on the rack and rankings
// Combine with commas: ?probe=scene,paint
const switches = new Set((new URLSearchParams(location.search).get('probe') || 'meter').split(','));
const css = [];
if (switches.has('scene')) css.push('#scene{display:none!important}');
if (switches.has('paint')) css.push(`*,*::before,*::after{box-shadow:none!important;text-shadow:none!important}
  header,.frame,.screen,.rack,.rack button,.rack-rail,.bench,.lamps,.lamps i,.nameplate,.rank-board,#installed{background-image:none!important}
  .screen{background-color:#0b2a22!important} .frame{background-color:#b7b6c2!important}`);
if (switches.has('cv')) css.push('.lower{content-visibility:visible!important;contain-intrinsic-size:none!important}');
if (switches.has('loops')) document.documentElement.dataset.motion = 'paused';
if (css.length) document.head.append(Object.assign(document.createElement('style'), { textContent: css.join('\n') }));

// Frame meter: frames per second and the slowest frame over the last 2 seconds, plus a count of hitches (> 50 ms).
const meter = Object.assign(document.createElement('div'), { ariaHidden: 'true' });
meter.style.cssText = 'position:fixed;left:6px;bottom:6px;z-index:99999;padding:6px 9px;border-radius:6px;pointer-events:none;' +
  'font:13px/1.35 monospace;color:#fff;background:#000c;white-space:pre';
document.body.append(meter);
let frames = [], last = 0, hitches = 0;
const label = [...switches].join(',');
function tick(t) {
  if (last) { const d = t - last; frames.push([t, d]); if (d > 50) hitches++; }
  last = t;
  frames = frames.filter(([at]) => t - at < 2000);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
setInterval(() => {
  const worst = Math.max(0, ...frames.map(([, d]) => d));
  meter.textContent = `probe: ${label}\n${(frames.length / 2).toFixed(0)} fps  worst ${worst.toFixed(0)} ms\nhitches >50ms: ${hitches}`;
}, 500);
