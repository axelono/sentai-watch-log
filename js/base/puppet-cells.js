// What is on assets/base/puppets.webp, painted by assets/references/puppet-bake.js and moved by puppet.js: people cut into
// the pieces their joints turn, one person to a row, and two animals the same way.
export const BIT = 84, SCALE = 1.12; // a cell, and its pixels to a figure's unit (a person is 185 tall)
export const BITS = ['hips', 'chest', 'head', 'armL', 'foreL', 'legL', 'shinL', 'footL', 'armR', 'foreR', 'legR', 'shinR', 'footR'];
export const PIVOT = { up: [42, 66], down: [42, 16] }; // where a piece's joint is in its cell: those that stand on it, those that hang from it
// 0, 1, 2 the overalls' three colours and o the officer, for each set of overalls; a and b the couple; g4 and g5 two of the guests
export const CAST = [...['showa', 'heisei', 'reiwa'].flatMap(s => ['0', '1', '2', 'o'].map(q => s + q)), 'a', 'b', 'g4', 'g5'];
export const BEASTS = ['camel0', 'camel1', 'deer'], BEAST = { w: 230, h: 270, foot: 12, leg: { w: 60, h: 100, x: 30, y: 14 }, size: { camel0: 176, camel1: 176, deer: 182 }, yaw: 0.62 };
// front and back legs' x, half the width between a pair, the hips' and the neck's place, a leg's two lengths
export const BUILD = { camel0: { front: 29, back: -31, wide: 11, hip: 66, collar: [38, 84], up: 35 }, camel1: { front: 29, back: -31, wide: 11, hip: 66, collar: [38, 84], up: 35 }, deer: { front: 27, back: -29, wide: 11, hip: 56, collar: [32, 76], up: 29 } };
export const PEOPLE_H = BIT * CAST.length;
