// The days a season was started and finished, which the watch log itself doesn't keep: data/photos.json, for the back of the
// crew's photos (js/photos.js). log.mjs and undo.mjs call this after every change, so it always follows the log.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

export const today = (date = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(date);
// Changes photos in place: a first episode starts a season, the last one finishes it, and undoing either takes the day back.
export function stampDays(photos, seasons, day) {
  for (const s of seasons) {
    const had = photos[s.id], p = { ...had }, { started, finished, ...rest } = p; if (!had && !s.watched) continue;
    const next = { ...(s.watched ? { started: started ?? day } : {}), ...(s.status === 'done' ? { finished: finished ?? day } : {}), ...rest };
    if (Object.keys(next).length) photos[s.id] = next; else delete photos[s.id];
  }
  return photos;
}
export const dumpPhotos = photos => '{\n' + Object.entries(photos).map(([id, p]) => `  ${JSON.stringify(id)}: { ${Object.entries(p).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(', ')} }`).join(',\n') + '\n}\n';
// log: the data file's path; its photos.json lies beside it.
export function followLog(log, day = today()) {
  const file = join(dirname(log), 'photos.json'); if (!existsSync(file)) return;
  const before = readFileSync(file, 'utf8'), after = dumpPhotos(stampDays(JSON.parse(before), JSON.parse(readFileSync(log, 'utf8')).seasons, day)); if (after !== before) writeFileSync(file, after, 'utf8');
}
