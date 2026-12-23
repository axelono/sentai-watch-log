// Which decorations are up today. The base dresses up by the visitor's own calendar and clears away by itself; what each
// piece looks like is in js/base/festive.js. To add a holiday, add a line here and, for a new piece, its drawing there.
// from and to are both included, as month-day; a stretch may run over New Year's Eve.
export const HOLIDAYS = [
  // Argentina puts the tree up on December 8 and takes it down after Three Kings, January 6
  { name: 'Christmas', from: '12-08', to: '01-06', pieces: ['lights', 'tree', 'mistletoe'] },
  { name: 'Christmas presents', from: '12-20', to: '12-26', pieces: ['presents'] },
  { name: 'New Year', from: '12-31', to: '01-02', pieces: ['year'] },
  { name: 'Three Kings', from: '01-05', to: '01-06', pieces: ['boots'] },
];

const two = n => String(n).padStart(2, '0');
export function piecesOn(date) {
  const day = two(date.getMonth() + 1) + '-' + two(date.getDate());
  return new Set(HOLIDAYS.filter(({ from, to }) => from <= to ? day >= from && day <= to : day >= from || day <= to).flatMap(h => h.pieces));
}
// The year the New Year sign counts in: on the last day of December, already the next one.
export const newYear = date => date.getFullYear() + (date.getMonth() === 11 ? 1 : 0);

// ?date=2026-12-31 dresses the base for that day; anything that isn't a date is ignored.
export function asked(search) {
  const found = /[?&]date=(\d{4})-(\d\d)-(\d\d)\b/.exec(search);
  if (!found) return null;
  const [y, m, d] = found.slice(1).map(Number), date = new Date(y, m - 1, d, 12);
  return date.getMonth() === m - 1 ? date : null;
}
