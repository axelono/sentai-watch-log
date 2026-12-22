// Data: which watch log to load, loading it, and the local snapshot of installed keys.

const params = new URLSearchParams(location.search);
export const dataFile = params.has('sample') ? 'data/sample.json' : 'data/sentai.json';
export const previewId = params.get('preview');
// ?remodel=10, 20, 30 or 40 plays the opening of that milestone's wing once
export const remodelPreview = [10, 20, 30, 40].includes(+params.get('remodel')) ? +params.get('remodel') : 0;

// index.html starts the request before the modules load (window.sentaiLogRequest); fetch again if it failed
// or came back with an error status (a 503 resolves, so the server may have recovered by now).
async function request() {
  const early = window.sentaiLogRequest;
  const response = early?.file === dataFile ? await early.response : null;
  return response?.ok ? response : fetch(dataFile);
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
