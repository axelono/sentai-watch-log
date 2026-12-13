// TEMPORARY lag probe (branch claude/lag-probe, never merged). ?probe=<switches> adds a frame meter and turns
// off one suspect at a time, so the slow parts can be found on a real phone:
//   meter   only the frame meter (no change to the page)
//   scene   hide the roll-call scene
//   loops   stop the looping effects (same as Pause motion)
//   paint   flat panels: no gradients, scanlines, shadows or glows (raster cost)
//   cv      turn content-visibility off on the rack and rankings
//   grain   panels: today's corner screws, but the original gradient grain instead of the image tile
//   frame0  panels exactly as on main (before today's panel change)
//   nohas   remove today's ":root:has(#keys[inert])" rules (loops keep running during installs, as on main)
//   nohalo  remove the watching slot's halo
//   blur    drop the two big blurred shadows: the glow round the page and the screens' inner shadow
// Combine with commas: ?probe=scene,paint
const switches = new Set((new URLSearchParams(location.search).get('probe') || 'meter').split(','));
const css = [];
if (switches.has('scene')) css.push('#scene{display:none!important}');
if (switches.has('paint')) css.push(`*,*::before,*::after{box-shadow:none!important;text-shadow:none!important}
  header,.frame,.screen,.rack,.rack button,.rack-rail,.bench,.lamps,.lamps i,.nameplate,.rank-board,#installed{background-image:none!important}
  .screen{background-color:#0b2a22!important} .frame{background-color:#b7b6c2!important}`);
if (switches.has('grain')) css.push('.frame{background:radial-gradient(circle at 9px 10px,var(--screw)) left top / 20px 20px no-repeat,radial-gradient(circle at 11px 10px,var(--screw)) right top / 20px 20px no-repeat,radial-gradient(circle at 9px 10px,var(--screw)) left bottom / 20px 20px no-repeat,radial-gradient(circle at 11px 10px,var(--screw)) right bottom / 20px 20px no-repeat,linear-gradient(29deg,transparent 35%,#a3182e 35% 43%,#ef4853 43% 46%,transparent 46%) left center / 9px 85% no-repeat,linear-gradient(-29deg,transparent 35%,#951127 35% 43%,#df3e4f 43% 46%,transparent 46%) right center / 9px 85% no-repeat,repeating-linear-gradient(2deg,#ffffff09 0 1px,transparent 1px 3px),linear-gradient(115deg,#a5a6b4,var(--housing-light) 18%,#aeabb7 46%,var(--housing) 72%,#8b8b9b)!important}');
if (switches.has('frame0')) css.push('.frame{background:radial-gradient(circle at 9px 10px,var(--screw)),radial-gradient(circle at calc(100% - 9px) 10px,var(--screw)),radial-gradient(circle at 9px calc(100% - 10px),var(--screw)),radial-gradient(circle at calc(100% - 9px) calc(100% - 10px),var(--screw)),linear-gradient(29deg,transparent 35%,#a3182e 35% 43%,#ef4853 43% 46%,transparent 46%) left center / 9px 85% no-repeat,linear-gradient(-29deg,transparent 35%,#951127 35% 43%,#df3e4f 43% 46%,transparent 46%) right center / 9px 85% no-repeat,repeating-linear-gradient(2deg,#ffffff09 0 1px,transparent 1px 3px),linear-gradient(115deg,#a5a6b4,var(--housing-light) 18%,#aeabb7 46%,var(--housing) 72%,#8b8b9b)!important}');
if (switches.has('nohalo')) css.push('.rack button[data-status="watching"]::before{display:none!important}');
if (switches.has('nohas')) {
  const strip = list => { for (let i = list.length - 1; i >= 0; i--) { const r = list[i];
    if (r.cssRules && !r.selectorText) strip(r.cssRules);
    else if (r.selectorText && r.selectorText.startsWith(':root:has(#keys[inert])')) (r.parentRule || r.parentStyleSheet).deleteRule(i); } };
  for (const sheet of document.styleSheets) { try { strip(sheet.cssRules); } catch (e) { /* cross-origin */ } }
}
if (switches.has('blur')) css.push('body{box-shadow:none!important} .screen{box-shadow:0 0 0 2px #95949d!important}');
if (switches.has('cv')) css.push('.lower{content-visibility:visible!important;contain-intrinsic-size:none!important}');
if (switches.has('loops')) document.documentElement.dataset.motion = 'paused';
if (css.length) document.head.append(Object.assign(document.createElement('style'), { textContent: css.join('\n') }));

// Frame meter. Live: frames per second and the slowest frame over the last 2 seconds. Results stay on screen:
// a summary since the page opened, and one per install (from the rack locking to it unlocking), so an install
// can be watched first and read afterwards. "Slow" is a frame over 25 ms (at least one missed 60 Hz frame);
// a hitch is a frame over 50 ms.
const meter = Object.assign(document.createElement('div'), { ariaHidden: 'true' });
meter.style.cssText = 'position:fixed;left:6px;bottom:6px;z-index:99999;padding:6px 9px;border-radius:6px;pointer-events:none;' +
  'font:12px/1.35 monospace;color:#fff;background:#000d;white-space:pre;max-width:calc(100vw - 12px)';
document.body.append(meter);
const label = [...switches].join(',');
const all = [];          // every frame duration since load
let recent = [];         // [time, duration] for the last 2 s
let install = null;      // frame durations during the current install
const installs = [];     // finished install summaries
let opening = [], installT = 0;  // the first 3 s of the latest install (its opening)
let last = 0;

function summary(list) {
  if (!list.length) return 'no frames yet';
  const total = list.reduce((a, d) => a + d, 0);
  const slow = list.filter(d => d > 25).length, hitches = list.filter(d => d > 50).length;
  return `avg ${(1000 * list.length / total).toFixed(0)} fps  slow ${(100 * slow / list.length).toFixed(0)}%  worst ${Math.max(...list).toFixed(0)} ms  hitches ${hitches}`;
}
function tick(t) {
  if (last) {
    const d = t - last;
    all.push(d);
    recent.push([t, d]);
    if (install) { install.push(d); if (installT < 3000) { opening.push(d); installT += d; } }
  }
  last = t;
  recent = recent.filter(([at]) => t - at < 2000);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// An install locks the rack (inert) and unlocks it when the landing ends.
const watchRack = () => {
  const rack = document.getElementById('keys');
  if (!rack) return setTimeout(watchRack, 500);
  new MutationObserver(() => {
    if (rack.inert && !install) { install = []; opening = []; installT = 0; }
    else if (!rack.inert && install) {
      const seconds = install.reduce((a, d) => a + d, 0) / 1000;
      installs.push(`install ${installs.length + 1} (${seconds.toFixed(1)} s): ${summary(install)}`);
      install = null;
    }
  }).observe(rack, { attributes: true, attributeFilter: ['inert'] });
  if (rack.inert) { install = []; opening = []; installT = 0; }
};
watchRack();

setInterval(() => {
  const now = recent.map(([, d]) => d);
  meter.textContent = [
    `probe: ${label}`,
    `now: ${(now.length / 2).toFixed(0)} fps  worst ${Math.max(0, ...now).toFixed(0)} ms` + (install ? '  (install running)' : ''),
    `since load (${(all.reduce((a, d) => a + d, 0) / 1000).toFixed(0)} s): ${summary(all)}`,
    ...installs,
    ...(opening.length ? [`opening (first 3 s): ${summary(opening)}`] : []),
  ].join('\n');
}, 500);
