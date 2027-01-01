// Which decorations are up today. The base dresses up by the visitor's own calendar and clears away by itself; what each
// piece looks like is in js/base/festive.js. To add a holiday, add a line here and, for a new piece, its drawing there.
// from and to are both included, as month-day; a stretch may run over New Year's Eve.
export const HOLIDAYS = [
  // the whole month; js/base/spooky.js has everything it puts up
  { name: 'Halloween', from: '10-01', to: '10-31', pieces: ['spooky'] },
  // Argentina puts the tree up on December 8 and takes it down after Three Kings, January 6
  { name: 'Christmas', from: '12-08', to: '01-06', pieces: ['lights', 'tree', 'mistletoe', 'crib', 'toys'] },
  { name: 'Christmas outfit', from: '12-08', to: '12-30', pieces: ['santa', 'wreath', 'sleigh'] },
  { name: 'Christmas presents', from: '12-20', to: '12-26', pieces: ['presents', 'santa hats'] },
  // the year's animal and its number on the roof, and the pine, bamboo and rope of a Japanese New Year
  { name: 'New Year', from: '12-31', to: '01-06', pieces: ['year', 'pine', 'lanterns', 'lucky'] },
  { name: 'New Year party', from: '12-31', to: '01-01', pieces: ['party hats', 'balloons'] },
  { name: 'New Year flock', from: '01-02', to: '01-06', pieces: ['flock'] },
  { name: 'Santa again', from: '01-02', to: '01-04', pieces: ['santa'] },
  // the eve: grass, water and three lanterns for the camels; the day: presents where the grass was, and the rosca (js/base/kings.js)
  { name: 'Three Kings, the eve', from: '01-05', to: '01-05', pieces: ['boots', 'crown', 'caravan', 'star'] },
  { name: 'Three Kings', from: '01-06', to: '01-06', pieces: ['gifts', 'crown', 'camels', 'star'] },
];

const two = n => String(n).padStart(2, '0');
export function piecesOn(date) {
  const day = two(date.getMonth() + 1) + '-' + two(date.getDate());
  return new Set(HOLIDAYS.filter(({ from, to }) => from <= to ? day >= from && day <= to : day >= from || day <= to).flatMap(h => h.pieces));
}
// The year the New Year sign counts in: on the last day of December, already the next one.
export const newYear = date => date.getFullYear() + (date.getMonth() === 11 ? 1 : 0);

// New Year's in four parts: the barbecue on December 31, the party from seven in the evening, the first morning (all of
// January 1) and the days after, up to Three Kings. null the rest of the year.
export function newYearPart(date) {
  const m = date.getMonth(), d = date.getDate();
  if (m === 11 && d === 31) return date.getHours() < 19 ? 'asado' : 'party';
  return m === 0 && d === 1 ? 'morning' : m === 0 && d <= 6 ? 'after' : null;
}
// Each year's animal in the Japanese calendar; the ones drawn so far (js/base/zodiac.js). A year without one shows its number alone.
const ANIMALS = { 10: 'horse', 11: 'sheep', 0: 'monkey' };
export const animalOf = year => ANIMALS[year % 12] ?? null;

// ?date=2026-12-31 dresses the base for that day, ?date=2026-12-31T23:59 from that minute on; anything that isn't a date is ignored.
export function asked(search) {
  const found = /[?&]date=(\d{4})-(\d\d)-(\d\d)(?:T(\d\d)(?::|%3A)(\d\d)(?:(?::|%3A)(\d\d))?)?(?![\d-])/i.exec(search);
  if (!found) return null;
  const [y, m, d, h = 12, min = 0, s = 0] = found.slice(1).map(q => q === undefined ? undefined : Number(q)), date = new Date(y, m - 1, d, h, min, s);
  return date.getMonth() === m - 1 && date.getHours() === h && min < 60 && s < 60 ? date : null;
}
