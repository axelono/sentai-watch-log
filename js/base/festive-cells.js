// The holiday props (assets/references/festive-bake.js paints them, festive.js puts them up), in the order of their sheet,
// and the party guests. A prop stands in its cell with its foot FOOT above the bottom edge; size is how much of its own
// world the cell is wide.
export const PROP = { w: 230, h: 270, foot: 12, cols: 6 };
export const PROPS = [
  ['soldier', { size: 178 }], ['cane', { size: 128 }], ['gift0', { size: 104 }], ['gift1', { size: 104 }], ['gift2', { size: 104 }], ['deer', { size: 182, lit: 1 }],
  ['snowman', { size: 168 }], ['engine', { size: 142 }], ['wagon0', { size: 142 }], ['wagon1', { size: 142 }], ['crib', { size: 176 }], ['bells', { size: 142 }],
  ['daruma', { size: 124 }], ['mochi', { size: 128 }], ['barrels', { size: 150 }], ['star', { size: 150 }], ['camel0', { size: 176 }], ['camel1', { size: 176 }], ['camel2', { size: 176 }],
];
// Eight of the crew in what they put on for the party, five poses each.
export const GUEST_POSES = ['stand', 'look', 'wave0', 'wave1', 'cheer'], GUESTS = 8;
