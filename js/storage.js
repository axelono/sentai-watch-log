// Data: which watch log to load, loading it, and the local snapshot of installed keys.

const params = new URLSearchParams(location.search);
export const dataFile = params.has('sample') ? 'data/sample.json' : 'data/sentai.json';
export const previewId = params.get('preview');
// ?remodel=5, 10, 15 and so on to 40 plays the opening of that milestone once; ?hangar=0 to 42 shows the base at that size
export const remodelPreview = [5, 10, 15, 20, 25, 30, 35, 40].includes(+params.get('remodel')) ? +params.get('remodel') : 0;
export const hangarPreview = /^\d+$/.test(params.get('hangar') ?? '') ? Math.min(42, +params.get('hangar')) : null;

// ?ep=12 on the sample page: the season being watched is that far along
export const sampleEpisode = params.has('sample') && /^\d+$/.test(params.get('ep') ?? '') ? +params.get('ep') : null;

// ?ranked=42 on the sample page: that many seasons in the ranking, the ones with a trophy first, to see the hall fill up
const made = ['boukenger', 'bioman', 'lupat', 'denziman', 'sunvulcan', 'goggle-v', 'dynaman'];
export const sampleRanking = params.has('sample') && /^\d+$/.test(params.get('ranked') ?? '') ? (rankings, seasons) => [...new Set([...made, ...rankings, ...seasons.map(s => s.id)])].slice(0, +params.get('ranked')) : null;

// ?book=sunvulcan on the sample page: that season is the one being watched, with everything before it finished, so its logbook
// lies on the screen and the finished ones are in the vault. Add &ep=23 to see that season's film come out
// ?sample=advanced has all five cartridges in the box, at the first season after GoGoFive.
// An explicit book still wins. Keep the sample data source and all its logging guards.
const book = params.has('sample') ? params.get('book') ?? (params.get('sample') === 'advanced' ? 'timeranger' : null) : null;
export const sampleBook = book && ((seasons, specials) => { const at = seasons.findIndex(s => s.id === book); if (at >= 0) seasons.forEach((s, i) => { s.status = i < at ? 'done' : i === at ? 'watching' : 'planned'; s.watched = i < at ? s.episodes : i === at ? 13 : 0; });
  specials.forEach(film => { const on = seasons.findIndex(s => s.id === film.shows_after?.season); film.status = on < at ? 'done' : 'planned'; }); });

// ?films=tape,disc,tv (and cinema, 3d) on the sample page: one made-up film of each kind hangs on the screen, in place of the log's own
const kinds = params.has('sample') ? params.get('films')?.split(',').filter(k => ['cinema', 'tape', 'disc', 'tv', '3d'].includes(k)) : null;
const SAMPLES = { cinema: ['A film from the cinema', '1994-04-16'], tape: ['A film that went straight to tape', '1996-03-08'], disc: ['A film that went straight to disc', '2004-03-12'], tv: ['A special made for television', '2001-02-11'], '3d': ['A short film in three dimensions', '1994-08-06'] };
export const sampleFilms = kinds?.length ? season => kinds.map((format, i) => ({ id: `sample-${format}-${i}`, title: SAMPLES[format][0] + (params.has('long') ? ', with a second title that goes on for two more lines' : ''), released: SAMPLES[format][1], format, after: season.id, shows_after: { season: season.id, episode: 0 }, status: 'planned' })) : null;

// The log as it is on the server now. no-cache: the browser asks whether its copy is still good, never just uses it.
export const fetchLog = () => fetch(dataFile, { cache: 'no-cache' });

// index.html starts the request before the modules load (window.sentaiLogRequest); fetch again if it failed
// or came back with an error status (a 503 resolves, so the server may have recovered by now).
async function request() {
  const early = window.sentaiLogRequest;
  const response = early?.file === dataFile ? await early.response : null;
  return response?.ok ? response : fetchLog();
}

export async function loadWatchLog() {
  const response = await request();
  if (!response.ok) throw new Error('Watch log unavailable');
  return response.json();
}

// The seasons whose keys were installed on this browser's last visit, so new completions animate once.
const snapshotKey = 'sentai-hq:installed:' + dataFile;

export function rememberInstalled(seasons) {
  try {
    localStorage.setItem(snapshotKey, JSON.stringify(seasons.map(s => s.id)));
    return true;
  } catch {
    return false;
  }
}

export function installationsSinceLastVisit(completed) {
  // The sample page has no visits to compare (?book= finishes other seasons every time), and a ?preview= link plays the one
  // key it names: neither plays what was finished since, and neither changes what the next real visit will play.
  if (dataFile === 'data/sample.json' || previewId) return [];
  let seen;
  try {
    seen = JSON.parse(localStorage.getItem(snapshotKey));
  } catch {
    // A missing or unreadable snapshot starts a fresh visit.
  }
  if (!Array.isArray(seen) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    rememberInstalled(completed);
    return [];
  }
  const previouslyInstalled = completed.filter(s => seen.includes(s.id));
  if (!rememberInstalled(previouslyInstalled)) return [];
  return completed.filter(s => !seen.includes(s.id));
}
