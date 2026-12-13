// Roll-call scenes: a still CRT line drawing per season, drawn from the show's premise only, in scenes/<id>.svg.
// Only the active season's file is fetched. Seasons without a drawing yet just show the plain screen.
export const SCENES = new Set(['denziman']);

export function showScene(img, season) {
  const id = season && SCENES.has(season.id) ? season.id : null;
  img.hidden = true;
  if (!id) { img.removeAttribute('src'); return; }
  img.onload = () => { img.hidden = false; };
  img.onerror = () => { img.hidden = true; };
  img.src = 'scenes/' + id + '.svg';
}
