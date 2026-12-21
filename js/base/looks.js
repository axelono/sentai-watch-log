// The three finishes of the base. The rooms, the crew and the outside follow the era of the season being watched, like
// the console does: Showa painted steel under sodium lamps, Heisei blue panels and cool strips, Reiwa clean white and teal.
export const ERAS = {
  Showa: {
    name: 'Showa', wall: '#4d5347', wallDeep: '#2a2c26', wallLight: '#7b7f68', trim: '#a8452f', steel: '#6d6a5c', dark: '#1c1a16', floor: '#4a4336', floorLine: '#e3b23c',
    lamp: '#ffc06a', lampHot: '#fff0cf', screen: '#7be79a', haze: '#3a2f22', accent: '#ffb347', glass: '#c8b98a', concrete: '#8a8172', concreteDeep: '#4b453b', rock: '#54402f', rockDeep: '#251a13',
    suits: ['#c9772f', '#a8a07a', '#8f3a2e'], hat: '#f1c232', skyTop: '#2b2450', sky: ['#2b2450', '#8d3f63', '#f08a4b', '#ffd38a'], sun: '#ffe2a6', far: '#5a3354', near: '#2c1c34', grass: '#4a4a2a', beam: 0.34,
    lights: { sun: { dir: [-0.45, 0.85, -0.5], col: '#ffd9a0', power: 0.95 }, sky: '#c9a878', ground: '#4a3626', amb: 0.42, rim: '#ffcf8f' },
  },
  Heisei: {
    name: 'Heisei', wall: '#3a536b', wallDeep: '#16222f', wallLight: '#7d9db8', trim: '#c8392f', steel: '#6f8498', dark: '#0e151d', floor: '#33475a', floorLine: '#ffd23f',
    lamp: '#9fdcff', lampHot: '#f2fbff', screen: '#7fe6ff', haze: '#16283a', accent: '#5cc4ff', glass: '#9cd3f0', concrete: '#8a94a0', concreteDeep: '#454e5a', rock: '#46505c', rockDeep: '#1b222b',
    suits: ['#e8792b', '#3c6fb4', '#c9d3dc'], hat: '#f4f6f8', skyTop: '#0f2a5a', sky: ['#0f2a5a', '#2f6bb0', '#8cc4e8', '#e6f2f6'], sun: '#fff6de', far: '#5f86ac', near: '#27425f', grass: '#3f6048', beam: 0.26,
    lights: { sun: { dir: [-0.45, 0.85, -0.5], col: '#eaf6ff', power: 0.95 }, sky: '#a8c8e6', ground: '#26323e', amb: 0.44, rim: '#bfe8ff' },
  },
  Reiwa: {
    name: 'Reiwa', wall: '#6d8f90', wallDeep: '#1d3638', wallLight: '#c2dcd9', trim: '#e0503f', steel: '#9db6b6', dark: '#0d1c1d', floor: '#4b6a6b', floorLine: '#5ff0d4',
    lamp: '#8ffbe4', lampHot: '#f4fffc', screen: '#8ffbe4', haze: '#17373a', accent: '#4fe0c8', glass: '#b6f5ea', concrete: '#a9b8b8', concreteDeep: '#57686a', rock: '#4b5c60', rockDeep: '#192427',
    suits: ['#f0f4f2', '#23a08c', '#ff7a45'], hat: '#ff7a45', skyTop: '#101a4a', sky: ['#101a4a', '#3a3f9a', '#c06ab0', '#ffc2a0'], sun: '#ffe9d6', far: '#4d4f9a', near: '#22285a', grass: '#2f5a58', beam: 0.24,
    lights: { sun: { dir: [-0.45, 0.85, -0.5], col: '#f4fffc', power: 0.98 }, sky: '#c0e8e2', ground: '#2c4244', amb: 0.5, rim: '#c8fff2' },
  },
};
