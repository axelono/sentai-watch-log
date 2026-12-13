// Roll-call scenes: a CRT line drawing per season, drawn from the show's premise only, in scenes/<id>.svg.
// Only the active season's file is fetched, and it is inlined so the page's Pause motion can still its animation.
// Seasons without a drawing yet just show the plain screen.
export const SCENES = new Set([
  'denziman', 'sunvulcan', 'goggle-v', 'dynaman', 'bioman', 'changeman', 'flashman', 'maskman', 'liveman', 'turboranger', 'fiveman', 'jetman', 'zyuranger', 'dairanger', 'kakuranger', 'ohranger', 'carranger', 'megaranger', 'gingaman',
]);

export async function showScene(box, season) {
  const id = season && SCENES.has(season.id) ? season.id : null;
  box.dataset.season = id ?? '';
  box.hidden = true;
  box.replaceChildren();
  if (!id) return;
  try {
    const response = await fetch('scenes/' + id + '.svg');
    if (!response.ok) return;
    const doc = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
    const svg = doc.documentElement;
    if (svg.nodeName !== 'svg' || box.dataset.season !== id) return;
    // In the desk the scene has its own space beside the name. Crop the blank title margin.
    svg.setAttribute('viewBox', id === 'denziman' ? '88 0 272 128' : '144 0 216 128');
    svg.setAttribute('aria-hidden', 'true');
    box.replaceChildren(document.importNode(svg, true));
    box.hidden = false;
  } catch { /* no scene is fine */ }
}

// The scene's CSS animations would otherwise make Chrome restyle, lay out and repaint the page on every frame
// (an animated inline SVG can't be handed to the compositor): about 270 ms of work a second on a mid-range phone.
// So each one is paused as it starts and stepped by hand: FPS times a second while the scene is on screen and the
// tab is visible, not at all otherwise. Pause motion, reduced motion and installs still remove the animations in
// CSS, which cancels them and drops them from the set.
const FPS = 12;
const sceneBox = document.getElementById('scene');
const stepped = new Set();
let onScreen = true;
if (sceneBox) {
  sceneBox.addEventListener('animationstart', event => {
    for (const animation of event.target.getAnimations()) {
      if (animation.animationName !== event.animationName) continue;
      animation.pause();
      stepped.add(animation);
    }
  });
  sceneBox.addEventListener('animationcancel', event => {
    for (const animation of stepped) {
      if (animation.effect?.target === event.target && animation.animationName === event.animationName) stepped.delete(animation);
    }
  });
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; }).observe(sceneBox);
  setInterval(() => {
    if (!stepped.size || !onScreen || document.hidden) return;
    const now = document.timeline.currentTime;
    for (const animation of stepped) {
      // a scene swapped out (sample picker, new active season) takes its animations with it
      if (animation.effect?.target?.isConnected) animation.currentTime = now;
      else stepped.delete(animation);
    }
  }, 1000 / FPS);
}
