// The five looks of the base. The hangar starts as a cave and is rebuilt four times while the log grows, and the rest of
// the base takes its colours from the same stage (docs/DESIGN.md, "The hangar grows"). name keys every cached picture,
// finish picks how a wall panel is made, sheet the crew's overalls, skyline the city outside; awake lights the robot's eyes.
export const GROWS = [0, 5, 15, 25, 35]; // finished seasons at which each stage opens
export const stageOf = done => GROWS.findLastIndex(n => done >= n);
export const STAGES = [
  {
    name: 'Cave', title: 'The cave', finish: 'plank', sheet: 'showa', skyline: 0, wall: '#6a5139', wallDeep: '#2b1e14', wallLight: '#a48a63', trim: '#a2492b', steel: '#7b6b57', dark: '#17110c', floor: '#5a4633', floorLine: '#dba43c',
    lamp: '#ffb152', lampHot: '#ffecc6', screen: '#ffb765', haze: '#2a2022', accent: '#ffb347', glass: '#c8ab7c', concrete: '#86705a', concreteDeep: '#46382b', rock: '#665a62', rockDeep: '#261d22',
    suits: ['#c9772f', '#a8a07a', '#8f3a2e'], hat: '#f1c232', skyTop: '#101638', sky: ['#101638', '#34356f', '#a0637f', '#f7ad78'], sun: '#ffd3a4', far: '#40345f', near: '#211c3a', grass: '#3c3b2b', beam: 0.3,
    lights: { sun: { dir: [-0.45, 0.85, -0.5], col: '#ffd199', power: 0.92 }, sky: '#b8946c', ground: '#4a3222', amb: 0.4, rim: '#ffc27a' },
  },
  {
    name: 'Workshop', title: 'Steel workshop', finish: 'rivet', sheet: 'showa', skyline: 0, wall: '#4d5347', wallDeep: '#2a2c26', wallLight: '#7b7f68', trim: '#a8452f', steel: '#6d6a5c', dark: '#1c1a16', floor: '#4a4336', floorLine: '#e3b23c',
    lamp: '#ffc06a', lampHot: '#fff0cf', screen: '#7be79a', haze: '#3a2f22', accent: '#ffb347', glass: '#c8b98a', concrete: '#8a8172', concreteDeep: '#4b453b', rock: '#54402f', rockDeep: '#251a13',
    suits: ['#c9772f', '#a8a07a', '#8f3a2e'], hat: '#f1c232', skyTop: '#2b2450', sky: ['#2b2450', '#8d3f63', '#f08a4b', '#ffd38a'], sun: '#ffe2a6', far: '#5a3354', near: '#2c1c34', grass: '#4a4a2a', beam: 0.34,
    lights: { sun: { dir: [-0.45, 0.85, -0.5], col: '#ffd9a0', power: 0.95 }, sky: '#c9a878', ground: '#4a3626', amb: 0.42, rim: '#ffcf8f' },
  },
  {
    name: 'Line', title: 'Assembly line', finish: 'frame', sheet: 'heisei', skyline: 1, wall: '#3a536b', wallDeep: '#16222f', wallLight: '#7d9db8', trim: '#c8392f', steel: '#6f8498', dark: '#0e151d', floor: '#33475a', floorLine: '#ffd23f',
    lamp: '#9fdcff', lampHot: '#f2fbff', screen: '#7fe6ff', haze: '#16283a', accent: '#5cc4ff', glass: '#9cd3f0', concrete: '#8a94a0', concreteDeep: '#454e5a', rock: '#46505c', rockDeep: '#1b222b',
    suits: ['#e8792b', '#3c6fb4', '#c9d3dc'], hat: '#f4f6f8', skyTop: '#0f2a5a', sky: ['#0f2a5a', '#2f6bb0', '#8cc4e8', '#e6f2f6'], sun: '#fff6de', far: '#5f86ac', near: '#27425f', grass: '#3f6048', beam: 0.26,
    lights: { sun: { dir: [-0.45, 0.85, -0.5], col: '#eaf6ff', power: 0.95 }, sky: '#a8c8e6', ground: '#26323e', amb: 0.44, rim: '#bfe8ff' },
  },
  {
    name: 'Control', title: 'Glass control room', finish: 'glass', awake: true, sheet: 'reiwa', skyline: 1, wall: '#33457a', wallDeep: '#0f1735', wallLight: '#93abec', trim: '#ff7a3c', steel: '#7f90bd', dark: '#090d1b', floor: '#2b3863', floorLine: '#56e2ff',
    lamp: '#8fc4ff', lampHot: '#f2f7ff', screen: '#74f1ff', haze: '#111a3a', accent: '#74d8ff', glass: '#a6cfff', concrete: '#878eac', concreteDeep: '#424763', rock: '#4a4e6b', rockDeep: '#1a1c31',
    suits: ['#f0f4f2', '#23a08c', '#ff7a45'], hat: '#ff7a45', skyTop: '#17336e', sky: ['#17336e', '#5a6fb6', '#f2a972', '#ffe3ae'], sun: '#fff0c4', far: '#7a6590', near: '#343059', grass: '#4a5648', beam: 0.24,
    lights: { sun: { dir: [-0.45, 0.85, -0.5], col: '#eef3ff', power: 0.95 }, sky: '#a9bdf0', ground: '#242c50', amb: 0.46, rim: '#b9d8ff' },
  },
  {
    name: 'Silo', title: 'Launch silo', finish: 'clean', awake: true, sheet: 'reiwa', skyline: 2, wall: '#93a1ab', wallDeep: '#2b343c', wallLight: '#edf3f6', trim: '#e63c2c', steel: '#b6c2ca', dark: '#12171c', floor: '#606e78', floorLine: '#ffb02e',
    lamp: '#ffe2a0', lampHot: '#fffaf0', screen: '#8ffbe4', haze: '#2c343c', accent: '#ffcf5c', glass: '#d8ecf2', concrete: '#b4bcc2', concreteDeep: '#5c666e', rock: '#565c64', rockDeep: '#1d2126',
    suits: ['#f0f4f2', '#23a08c', '#ff7a45'], hat: '#ff7a45', skyTop: '#101a4a', sky: ['#101a4a', '#3a3f9a', '#c06ab0', '#ffc2a0'], sun: '#ffe9d6', far: '#4d4f9a', near: '#22285a', grass: '#38506a', beam: 0.26,
    lights: { sun: { dir: [-0.45, 0.85, -0.5], col: '#fff8ea', power: 0.98 }, sky: '#dfe6ec', ground: '#4a4438', amb: 0.5, rim: '#ffe6b0' },
  },
];
// The three sheets of crew, as assets/references/crew-bake.js paints them.
export const CREWS = {
  showa: { suits: ['#c9772f', '#a8a07a', '#8f3a2e'], hat: '#f1c232', trim: '#a8452f', lights: { sun: { dir: [-0.45, 0.85, -0.5], col: '#ffd9a0', power: 0.95 }, sky: '#c9a878', ground: '#4a3626', amb: 0.42, rim: '#ffcf8f' } },
  heisei: { suits: ['#e8792b', '#3c6fb4', '#c9d3dc'], hat: '#f4f6f8', trim: '#c8392f', lights: { sun: { dir: [-0.45, 0.85, -0.5], col: '#eaf6ff', power: 0.95 }, sky: '#a8c8e6', ground: '#26323e', amb: 0.44, rim: '#bfe8ff' } },
  reiwa: { suits: ['#f0f4f2', '#23a08c', '#ff7a45'], hat: '#ff7a45', trim: '#e0503f', lights: { sun: { dir: [-0.45, 0.85, -0.5], col: '#f4fffc', power: 0.98 }, sky: '#c0e8e2', ground: '#2c4244', amb: 0.5, rim: '#c8fff2' } },
};
