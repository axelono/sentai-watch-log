// Roll-call scenes: a CRT line drawing per season, drawn from the show's premise only, in scenes/<id>.svg.
// Only the active season's file is fetched, and it is inlined so the page's Pause motion can still its animation.
// Seasons without a drawing yet just show the plain screen.
import { startFx, stopFx } from './scene-fx.js';

export const SCENES = new Set([
  'denziman', 'sunvulcan', 'goggle-v', 'dynaman', 'bioman', 'changeman', 'flashman', 'maskman', 'liveman', 'turboranger', 'fiveman', 'jetman', 'zyuranger', 'dairanger', 'kakuranger', 'ohranger', 'carranger', 'megaranger', 'gingaman',
  'gogofive', 'timeranger', 'gaoranger', 'hurricaneger', 'abaranger', 'dekaranger',
  'magiranger', 'boukenger', 'gekiranger', 'go-onger', 'shinkenger', 'goseiger',
  'gokaiger', 'go-busters', 'kyoryuger', 'toqger', 'ninninger', 'zyuohger', 'kyuranger', 'lupat', 'ryusoulger', 'kiramager', 'zenkaiger',
]);

export async function showScene(box, season) {
  const id = season && SCENES.has(season.id) ? season.id : null;
  box.dataset.season = id ?? '';
  stopFx(box);
  box.replaceChildren();
  box.hidden = !id;
  if (!id) return;
  const none = () => { if (box.dataset.season === id && !box.firstChild) box.hidden = true; };
  try {
    const response = await fetch('scenes/' + id + '.svg');
    if (!response.ok) return none();
    const doc = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
    const svg = doc.documentElement;
    if (box.dataset.season !== id) return;
    if (svg.nodeName !== 'svg') return none();
    // In the desk the scene has its own space beside the name. Crop the blank title margin.
    svg.setAttribute('viewBox', '144 0 216 128');
    svg.setAttribute('aria-hidden', 'true');
    box.replaceChildren(document.importNode(svg, true));
    try { startFx(box, id); } catch (error) { console.error(error); }  // a broken effect must not hide the scene, nor fail silently
  } catch { none(); /* no scene is fine */ }
}
