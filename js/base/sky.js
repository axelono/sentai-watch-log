// The sky over the base follows the visitor's clock (Axel, 2026-12-22). Six skies make a day; the pictures of the rooms are
// painted once for each, and only the sun and the moon move in between. Sunrise and sunset swing with the year as they do
// at Axel's latitude (33 degrees south). Nothing here touches the page, so tools/holidays.test.mjs can read it.
const swing = date => Math.cos((date - new Date(date.getFullYear(), 0, 1)) / 864e5 / 365 * 2 * Math.PI + 0.17); // 1 at Christmas, -1 in June
export const sunTimes = date => { const k = swing(date); return { rise: 6.9 - 1.15 * k, set: 19.15 + 1.1 * k }; };
export const hourOf = date => date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600;
export function phaseOf(date) {
  const h = hourOf(date), { rise, set } = sunTimes(date);
  if (h < 5 && h < rise - 0.6 || h >= 23.5) return 'late';
  if (h < rise - 0.6 || h >= set + 0.9) return 'evening';
  return h < rise + 1 ? 'dawn' : h < set - 1.7 ? 'day' : h < set - 0.2 ? 'gold' : 'dusk';
}
// Where the sun (by day) or the moon (by night) is on its way across: 0 as it comes up on the left, 1 as it goes down.
export function arcOf(date) {
  const h = hourOf(date), { rise, set } = sunTimes(date);
  if (h >= rise - 0.6 && h < set + 0.9) return Math.min(1, Math.max(0, (h - rise + 0.6) / (set - rise + 1.5)));
  const long = 24 - (set - rise) - 1.5, since = h >= set ? h - set - 0.9 : h + 24 - set - 0.9;
  return Math.min(1, Math.max(0, since / long));
}
// How many of the crew are up (1 is everybody) and how dark the rooms are. A handful stay through the small hours.
export const SHIFTS = { dawn: [0.7, 0.1], day: [1, 0], gold: [1, 0], dusk: [0.85, 0.08], evening: [0.6, 0.24], late: [0.3, 0.4] };

const NIGHT = { sky: ['#050818', '#0c1536', '#1b2a60', '#39407c'], sun: '#e6ecff', far: '#1d2550', near: '#10152f', grass: '#1c2a2c', moon: true, night: true };
const HOURS = {
  dawn: { sky: ['#2c3f86', '#7f70b6', '#f2a896', '#ffdfae'], sun: '#fff0c2', far: '#6f6594', near: '#3a3558', grass: '#47573f' },
  day: { sky: ['#2168bd', '#4f9cdc', '#9dd0f0', '#e2f3fa'], sun: '#fffce8', far: '#7597b8', near: '#41607e', grass: '#5a8746', noon: true },
  gold: { sky: ['#3a5a9c', '#8d8abf', '#f6bd80', '#ffe7b0'], sun: '#ffeab8', far: '#7a6b94', near: '#3f3a5c', grass: '#5b6b3c' },
  dusk: { sky: ['#141a46', '#43407e', '#b5637c', '#f9a06c'], sun: '#ffcf9c', far: '#40355f', near: '#211c3a', grass: '#3a3d2e' },
  evening: NIGHT, late: NIGHT,
};
// The stage's own sky stays in the mix, so the silo's evenings are pinker than the cave's.
export function skyLook(era, phase, mix) {
  const look = HOURS[phase], own = look.night || look.noon ? 0.08 : 0.24;
  const sky = look.sky.map((col, i) => mix(col, era.sky[i], own));
  return { ...look, sky, skyTop: sky[0], phase };
}
