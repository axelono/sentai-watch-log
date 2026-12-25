// The Halloween props (assets/references/spooky-bake.js paints them, spooky.js puts them up), in the order of their sheet.
// A prop stands in its cell with its foot FOOT above the bottom edge; size is how much of its own world the cell is wide.
export const SPOOK = { w: 230, h: 230, foot: 12, cols: 6 };
// pumpkins: a and b are two faces, 0 to 2 what they are made of: the real thing, welded steel, glass with chrome.
export const SPOOKS = [
  ['a0', 118], ['b0', 118], ['a1', 118], ['b1', 118], ['a2', 118], ['b2', 118],
  ['box', 130], ['hand', 96], ['fist', 96], ['cauldron', 132], ['spider', 190], ['broom', 170],
  ['bucket', 92], ['kettle', 104],
];
// The skeleton, seen from the front and cut into the pieces its joints turn, one row for what each stage of the base makes
// it of. joint: where a piece hangs from or stands on, in its cell; a person is 185 tall in the same units.
export const BONE = 104, BONE_SCALE = 1.36;
export const BONES = ['skull', 'jaw', 'ribs', 'hips', 'arm', 'fore', 'thigh', 'shin'];
export const JOINT = { skull: [52, 80], jaw: [52, 24], ribs: [52, 86], hips: [52, 46], arm: [52, 18], fore: [52, 18], thigh: [52, 18], shin: [52, 18] };
