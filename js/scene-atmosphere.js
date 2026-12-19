// Coordinates are SVG units. Areas are [left, top, width, height], paths are polylines.
const track = [
  [176, 118],
  [216, 106],
  [274, 102],
  [316, 99],
  [350, 92],
];
const stars = [
  [182, 40],
  [256, 54],
  [270, 20],
  [334, 26],
  [348, 70],
];
// prettier-ignore
export const atmosphere = {
  sunvulcan: { glints:{line:[[262,121],[330,125]],count:12}, particles:{area:[256,66,81,47],velocity:[3,-5],colour:'#f0ebaa'} },
  'goggle-v': { stars:{anchors:['.rope','.clubs','.hoop','.ball','.ribbon'],points:[[7,13],[-5,-6],[253,65],[276,69],[324,43]],scatter:4,count:15}, glints:{line:[[340,82],[346,81]],count:3} },
  dynaman: { particles:{orbit:[286,40,24,8],count:24}, pulse:{at:[286,40],radius:17,period:5} },
  bioman: { particles:{area:[268,60,45,44],velocity:[1,12],count:22}, pulse:{at:[290,40],radius:32,period:4} },
  changeman: { particles:{columns:[188,220,306,330,348],area:[0,46,3,72],velocity:[0,-19],count:35}, pulse:{at:[262,119],radius:64,aspect:.09}, smoke:{at:[253,118],height:12} },
  flashman: { stars:{points:stars}, meteor:{from:[345,9],to:[289,39],period:7}, pulse:{at:[226,30],radius:22,period:5} },
  maskman: { spray:{at:[313,116],spread:28,height:13}, mist:{area:[190,84,143,24]}, pulse:{at:[224,105],radius:35,aspect:.36} },
  liveman: { glints:{line:[[279,123],[356,123]],count:10}, spray:{at:[330,120],spread:27,height:14,beat:4,clock:'.dolphin'}, leaves:{area:[162,86,95,28],count:8,size:.8} },
  turboranger: { streams:{paths:[track],period:4}, particles:{anchor:'.car',area:[-19,-1,9,4],velocity:[-16,-1],count:12,colour:'#c5d6a0'}, pulse:{at:[201,86],radius:12,period:5} },
  fiveman: { particles:{area:[183,46,103,50],velocity:[2,5],count:26,colour:'#e3f4cf'}, glints:{line:[[326,20],[340,20]],count:3} },
  jetman: { streams:{anchor:'.jets',paths:[[[210,55],[239,55],[262,55]],[[222,37],[251,37],[274,37]],[[227,43],[257,43],[286,43]]]}, particles:{area:[297,9,16,37],velocity:[4,-9],count:15}, beams:{at:[322,54],length:66} },
  zyuranger: { embers:{at:[282,55],height:32}, smoke:{at:[284,52],height:39}, fireflies:{area:[160,103,64,18],count:8} },
  dairanger: { mist:{area:[164,69,179,34]}, particles:{orbit:[292,22,10,6],count:12}, pulse:{at:[292,22],radius:17} },
  kakuranger: { leaves:{area:[190,40,138,62],colour:'#dfdcc5'}, meteor:{from:[335,18],to:[276,43],period:9,spin:true}, fireflies:{area:[248,88,77,15],count:7} },
  ohranger: { particles:{area:[154,103,196,20],velocity:[21,-1],count:32,colour:'#d7d9aa'}, pulse:{at:[272,52],radius:20,period:4} },
  carranger: { stars:{area:[163,13,182,39],count:12}, particles:{area:[148,105,22,11],velocity:[-8,-3],count:10}, glints:{line:[[238,62],[282,62]]} },
  megaranger: { streams:{paths:[[[328,86],[328,97],[309,97],[309,87],[301,87],[301,60],[290,60]]]}, particles:{area:[220,33,67,46],velocity:[0,-5],count:12} },
  gingaman: { leaves:{area:[235,45,91,64]}, fireflies:{area:[175,79,169,32],count:15}, particles:{area:[301,75,32,30],velocity:[1,-7],count:12} },
  gogofive: { smoke:{at:[297,10],height:24,count:14}, embers:{at:[297,24],height:30,count:24}, spray:{at:[296,40],spread:9,height:5}, particles:{area:[146,4,214,70],velocity:[-3,-5],count:18,colour:'#a9c99c'} },
  timeranger: { particles:{orbit:[296,46,46,12],count:26}, stars:{area:[150,4,206,40],count:9}, streams:{paths:[[[296,44],[296,64]]],period:1.1,count:3} },
  gaoranger: { mist:{area:[146,78,214,22],count:12}, spray:{at:[331,90],spread:14,height:6}, leaves:{area:[250,28,80,60],count:6,size:.8}, particles:{area:[146,60,214,36],velocity:[-4,0],count:12} },
  hurricaneger: { rain:{count:45,slant:.7}, leaves:{area:[196,18,120,92],count:14,size:.8}, particles:{orbit:[252,72,34,6],count:24}, spray:{at:[252,114],spread:30,height:8} },
  abaranger: { particles:{area:[248,10,28,100],velocity:[0,-6],count:18,colour:'#c8f7c0'}, fireflies:{area:[150,86,90,20],count:6}, leaves:{area:[248,40,30,70],count:6,size:.6}, meteor:{from:[176,8],to:[236,40],period:9} },
  dekaranger: { streams:{paths:[[[362,123],[300,123],[220,123],[144,123]],[[144,120],[240,120],[362,120]]],period:3,count:6}, stars:{area:[150,4,200,30],count:8}, glints:{line:[[293,26],[307,26]],count:3} },
  magiranger: { stars:{area:[150,4,206,46],count:10}, particles:{orbit:[296,26,22,6],count:20}, fireflies:{area:[220,80,130,24],count:10}, embers:{at:[296,22],height:16,count:10} },
  boukenger: { glints:{line:[[150,104],[356,104]],count:10}, fireflies:{area:[150,60,200,36],count:8}, mist:{area:[150,92,210,14]}, particles:{area:[270,66,28,30],velocity:[0,-5],count:10,colour:'#e3f4cf'} },
  gekiranger: { mist:{area:[150,84,210,22],count:12}, spray:{at:[266,110],spread:20,height:8}, particles:{area:[150,30,210,80],velocity:[2,-3],count:16,colour:'#e3f4cf'} },
  'go-onger': { streams:{paths:[[[146,117],[226,105],[306,95],[360,83]]],period:2.2,count:5}, stars:{area:[150,4,200,30],count:8}, particles:{orbit:[300,32,20,5],count:18} },
  shinkenger: { mist:{area:[196,104,140,12],count:10}, leaves:{area:[150,20,210,90],count:12,size:.7,colour:'#dfdcc5'}, particles:{area:[200,100,140,20],velocity:[0,-4],count:14,colour:'#a9c99c'} },
  goseiger: { leaves:{area:[200,10,150,100],count:14,size:.8,colour:'#e8f6e0'}, stars:{area:[150,4,206,40],count:10}, mist:{area:[150,90,210,20]}, particles:{orbit:[296,16,14,4],count:12} },
  gokaiger: { glints:{line:[[150,112],[356,112]],count:10}, particles:{area:[150,56,210,30],velocity:[-10,0],count:14}, mist:{area:[150,84,210,16],count:8}, stars:{area:[150,4,90,30],count:6} },
  'go-busters': { streams:{paths:[[[242,104],[282,104]],[[212,108],[206,116],[176,116]],[[326,104],[332,112],[356,112]]],period:1.8,count:6}, particles:{orbit:[300,56,14,4],count:14}, stars:{area:[150,4,200,26],count:6} },
  kyoryuger: { particles:{area:[146,56,214,60],velocity:[-7,-1],count:22,colour:'#c5d6a0'}, mist:{area:[150,100,210,14]}, embers:{at:[288,58],height:14,count:8} },
  toqger: { streams:{paths:[[[144,116],[180,104],[214,90],[244,70],[274,48],[304,32],[350,26]]],period:3,count:5}, stars:{area:[150,4,140,40],count:9}, fireflies:{area:[150,100,200,14],count:8} },
  ninninger: { fireflies:{area:[160,56,200,10],count:14}, particles:{orbit:[296,34,26,8],count:15}, leaves:{area:[150,40,210,70],count:10,size:.6,colour:'#e3f4cf'} },
  zyuohger: { particles:{orbit:[296,34,24,8],count:18}, leaves:{area:[150,80,210,30],count:10,size:.7}, fireflies:{area:[150,96,210,14],count:10} },
  kyuranger: { stars:{area:[146,2,214,66],count:16}, particles:{orbit:[290,40,62,14],count:20} },
  lupat: { stars:{area:[150,4,120,30],count:8}, fireflies:{area:[196,74,30,36],count:6}, beams:{at:[200,2],length:96} },
  ryusoulger: { particles:{area:[146,40,214,70],velocity:[-5,-1],count:18,colour:'#c5d6a0'}, embers:{at:[300,30],height:18,count:10}, mist:{area:[150,98,210,14]} },
  kiramager: { stars:{points:[[258,66],[274,50],[291,28],[308,56],[327,70],[245,86],[341,88]],scatter:3,count:14}, particles:{area:[240,30,110,80],velocity:[0,-6],count:18,colour:'#e3f4cf'}, glints:{line:[[150,112],[240,111]],count:6} },
  zenkaiger: { particles:{orbit:[296,36,34,10],count:18}, streams:{paths:[[[150,64],[200,58],[250,58],[300,56],[360,48]]],period:3,count:4}, stars:{area:[150,4,200,24],count:6} },
};

const tau = Math.PI * 2;
const wrap = (value) => value - Math.floor(value);
const wave = (phase) => Math.sin(Math.PI * phase);
function line(g, x, y, dx, dy) {
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x + dx, y + dy);
  g.stroke();
}
function dot(g, x, y, r) {
  g.beginPath();
  g.arc(x, y, r, 0, tau);
  g.fill();
}
function along(points, phase) {
  const segment = Math.min(phase * (points.length - 1), points.length - 1.00001);
  const i = Math.floor(segment),
    f = segment - i,
    [x, y] = points[i];
  return [x + (points[i + 1][0] - x) * f, y + (points[i + 1][1] - y) * f];
}

const brushes = {
  particles(g, o, s, t) {
    let x, y;
    if (o.orbit) {
      const [cx, cy, rx, ry] = o.orbit,
        angle = t * 1.5 + s.a * tau;
      const tilt = (((s.i % 3) - 1) * Math.PI) / 3;
      const u = rx * Math.cos(angle),
        v = ry * Math.sin(angle);
      x = cx + u * Math.cos(tilt) - v * Math.sin(tilt);
      y = cy + u * Math.sin(tilt) + v * Math.cos(tilt);
    } else {
      const [left, top, w, h] = o.area,
        [vx, vy] = o.velocity;
      x = (o.columns?.[s.i % o.columns.length] ?? left) + wrap(s.a + (t * vx) / w) * w;
      y = top + wrap(s.b + (t * vy) / h) * h;
    }
    g.globalAlpha = 0.35 + 0.6 * s.c;
    g.fillRect(x, y, 0.65 + s.c, 0.65 + s.c);
  },
  leaves(g, o, s, t) {
    const [x, y, w, h] = o.area,
      p = wrap(t * 0.12 + s.a);
    g.save();
    g.translate(x + wrap(s.b - p * 0.17) * w + 3 * Math.sin(p * tau), y + h * p);
    g.rotate(Math.sin(p * tau + s.b) * 1.5);
    g.scale(o.size ?? 1, o.size ?? 1);
    g.globalAlpha = wave(p);
    g.beginPath();
    g.ellipse(0, 0, 2.3, 0.65 + s.c * 0.5, 0, 0, tau);
    g.fill();
    g.restore();
  },
  fireflies(g, o, s, t) {
    const [x, y, w, h] = o.area;
    g.globalAlpha = 0.12 + 0.85 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.7 + s.a * tau), 3);
    const px = x + s.b * w + 2 * Math.cos(t + s.a),
      py = y + s.c * h + 2 * Math.sin(0.7 * t + s.b);
    dot(g, px, py, 1);
    g.globalAlpha *= 0.22;
    dot(g, px, py, 2.8);
  },
  embers(g, o, s, t) {
    const p = wrap(t * 0.36 + s.a),
      [x, y] = o.at;
    g.globalAlpha = wave(p);
    line(g, x + (s.b - 0.5) * 15 * p, y - o.height * p, 1, -1.5);
  },
  smoke(g, o, s, t) {
    const p = wrap(t * 0.22 + s.a),
      [x, y] = o.at;
    g.globalAlpha = 0.13 * wave(p);
    dot(g, x + Math.sin(p * 4 + s.b) * p * 8, y - o.height * p, 1 + p * (3 + 4 * s.c));
  },
  mist(g, o, s, t) {
    const [x, y, w, h] = o.area,
      p = wrap(s.a + t * 0.035);
    g.globalAlpha = 0.13 * wave(p);
    g.beginPath();
    g.ellipse(x + p * w, y + s.b * h, 12 + 13 * s.c, 1.3 + s.b, 0, 0, tau);
    g.fill();
  },
  glints(g, o, s, t) {
    const p = wrap(t * 0.7 + s.a),
      [x, y] = along(o.line, s.b);
    g.globalAlpha = wave(p) ** 4;
    line(g, x - 2, y + s.c * 2, 2 + 5 * s.c, 0);
  },
  spray(g, o, s, t) {
    const p = o.beat ? (wrap(t / o.beat - 0.7) - s.a * 0.06) / 0.22 : wrap(t * 0.95 + s.a);
    if (p < 0 || p > 1) return;
    const [x, y] = o.at;
    g.globalAlpha = wave(p);
    dot(g, x + (s.b - 0.5) * o.spread * p, y - 4 * p * (1 - p) * o.height * (0.4 + s.c * 0.6), 0.75);
  },
  stars(g, o, s, t) {
    const [x, y] = o.points
      ? o.points[s.i % o.points.length]
      : [o.area[0] + s.a * o.area[2], o.area[1] + s.b * o.area[3]];
    const px = x + (s.b - 0.5) * (o.scatter ?? 0),
      py = y + (s.c - 0.5) * (o.scatter ?? 0);
    const glow = (0.5 + 0.5 * Math.sin(t * 1.8 + s.a * tau)) ** 3;
    g.globalAlpha = 0.2 + 0.8 * glow;
    line(g, px - 2 * glow, py, 4 * glow, 0);
    line(g, px, py - 2.8 * glow, 0, 5.6 * glow);
  },
  meteor(g, o, s, t, still) {
    // Only schedule a new streak after the previous one has crossed the window.
    if (s.next === undefined) s.next = 1 + s.b * o.period;
    if (!still && t >= s.next + 0.72) s.next = t + o.period * (0.6 + Math.random() * 0.8);
    const p = still ? 0.52 : (t - s.next) / 0.72;
    if (p < 0 || p >= 1) return;
    const [x, y] = along([o.from, o.to], p);
    const offset = 3 * Math.sin(s.next * 7 + s.a * tau);
    g.globalAlpha = wave(p);
    line(g, x, y + offset, 10, -4);
    if (o.spin) {
      g.save();
      g.translate(x, y + offset);
      g.rotate(p * 9);
      line(g, -2, 0, 4, 0);
      line(g, 0, -2, 0, 4);
      g.restore();
    }
  },
  streams(g, o, s, t) {
    const path = o.paths[s.i % o.paths.length],
      p = wrap(t / (o.period ?? 2.4) + s.a);
    const [x, y] = along(path, p),
      [tx, ty] = along(path, Math.max(0, p - 0.055));
    g.globalAlpha = 0.75;
    line(g, tx, ty, x - tx, y - ty);
    dot(g, x, y, 0.9);
  },
  beams(g, o, s, t) {
    const [x, y] = o.at,
      angle = 1.57 + 0.43 * Math.sin(t * 0.65);
    g.globalAlpha = 0.09;
    g.beginPath();
    g.moveTo(x, y);
    for (const side of [-0.13, 0.13])
      g.lineTo(x + o.length * Math.cos(angle + side), y + o.length * Math.sin(angle + side));
    g.closePath();
    g.fill();
  },
  pulse(g, o, s, t) {
    const p = wrap(t / (o.period ?? 3.8));
    g.globalAlpha = 0.68 * (1 - p);
    g.beginPath();
    g.ellipse(...o.at, 1 + p * o.radius, (1 + p * o.radius) * (o.aspect ?? 1), 0, 0, tau);
    g.stroke();
  },
};

const counts = { spray: 22, leaves: 10, embers: 16, smoke: 10, mist: 8, particles: 18, glints: 6 };
export function prepareAtmosphere(config, svg) {
  return Object.entries(config)
    .filter(([name]) => brushes[name])
    .map(([name, options]) => {
      const count = options.count ?? options.points?.length ?? options.paths?.length ?? counts[name] ?? 1;
      const seeds = Array.from({ length: count }, (_, i) => ({
        i,
        a: (i + Math.random()) / count,
        b: Math.random(),
        c: Math.random(),
      }));
      const anchors = (options.anchors ?? (options.anchor ? [options.anchor] : [])).map((selector) =>
        svg.querySelector(selector),
      );
      const clock = options.clock ? svg.querySelector(options.clock) : null;
      return { draw: brushes[name], options, seeds, anchors, clock };
    });
}

export function drawAtmosphere(state, still = false) {
  const { g, effects } = state;
  if (!effects.length) return;
  const [x, y] = state.map(0, 0);
  g.save();
  g.translate(x, y);
  g.scale(state.scale, state.scale);
  g.beginPath();
  g.rect(144, 0, 216, 128);
  g.clip();
  g.lineWidth = 0.85;
  for (const { draw, options, seeds, anchors, clock } of effects) {
    g.strokeStyle = g.fillStyle = options.colour ?? '#c7f7cc';
    // Sample an animated object's transform once for all particles attached to it.
    const inverse = anchors.length ? state.svg.getCTM()?.inverse() : null;
    const matrices = anchors.map((node) => {
      const local = node?.getCTM();
      return inverse && local ? inverse.multiply(local) : null;
    });
    const clockMs = !still && clock ? clock.getAnimations()[0]?.currentTime : null;
    const time = still ? 3.2 : typeof clockMs === 'number' ? clockMs / 1000 : state.elapsed;
    for (const seed of seeds) {
      const m = matrices.length ? matrices[seed.i % matrices.length] : null;
      if (m) {
        g.save();
        g.transform(m.a, m.b, m.c, m.d, m.e, m.f);
      }
      g.globalAlpha = 1;
      draw(g, options, seed, time, still);
      if (m) g.restore();
    }
  }
  g.restore();
}
