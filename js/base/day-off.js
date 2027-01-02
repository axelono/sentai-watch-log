// The hours of the sleeper on the crate (dozer.js). Apart from the drawing so that a test can read it.
const mix = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
// From when to when on a day, in hours: three to five of them, somewhere between seven in the morning and eleven at night.
export function hoursOf(date) { const n = date.getFullYear() * 372 + date.getMonth() * 31 + date.getDate(), long = 3 + 2 * mix(n * 1.7), from = 7 + (16 - long) * mix(n * 3.1 + 5); return [from, from + long]; }
