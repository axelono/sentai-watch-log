// Hybrid artwork from assets/references/key-studies-combined.html.
const keyDesigns = {
  zyuranger: {
    base: "#af4937",
    accent: "#68b583",
    bow: "M24 52 A39 39 0 0 1 50 16 L55 20 L63 12 L70 19 L79 15 L81 22 Q100 30 103 50 Q105 72 84 85 Q61 98 39 82 Q24 71 24 52 Z",
    detail: "M40 46 Q59 28 82 35 Q61 38 46 53 Z M44 58 Q62 40 85 45 Q63 49 50 65 Z M51 70 Q67 54 83 54 Q68 59 58 75 Z",
    marks: [[37,46],[49,33],[67,29],[85,39],[45,70]],
    stamp: "M-3 -2 L-1 -1 L0 -4 L1 -1 L3 -2 L2 1 L0 3 L-2 1 Z",
    socket: "M72 64 L76 66 L77 60 L80 65 L84 62 L83 68 L79 73 L74 70 Z",
    glint: "M76 67 L78 64",
  },
  dairanger: {
    base: "#277c70",
    accent: "#f5c25a",
    bow: "M62 5 Q66 5 75 25 L105 30 L90 54 L93 86 L64 78 L36 91 L36 62 L16 40 L46 30 Z",
    detail: "M84 32 L92 25 L90 39 L78 48 L74 43 Q47 39 47 59 Q48 73 65 72 Q82 69 79 58 Q77 52 69 53 Q61 54 63 60 L68 63 Q58 67 55 59 Q53 48 66 46 Q87 43 89 60 Q89 79 66 80 Q40 82 38 61 Q37 36 64 33 L71 35 L75 26 L79 34 Z",
    marks: [[62,24],[86,37],[81,70],[44,73],[37,43]],
    stamp: "M0 -3.2 L1 -1 L3.2 -.6 L1.6 1 L2 3 L0 2 L-2 3 L-1.6 1 L-3.2 -.6 L-1 -1 Z",
    socket: "M69 59 A5 5 0 1 1 59 59 A5 5 0 1 1 69 59 Z",
    glint: "M61 58 Q62 55 65 56",
  },
  kakuranger: {
    base: "#624c79",
    accent: "#69baff",
    bow: "M35 9 L76 9 L95 28 L95 78 L83 94 L32 94 L26 82 L26 24 Z",
    detail: "M66 24 Q65 45 92 49 Q72 53 60 78 Q61 58 35 55 Q57 48 66 24 Z",
    marks: [[37,27],[41,37],[38,48],[40,60],[38,72]],
    stamp: "M-2 2 Q-1 -1 2 -3 L1 1 L-1 3 Z",
    socket: "M59 48 L70 48 L69 59 L58 59 Z",
    glint: "M61 55 L61 51 L67 51",
  },
};

function keyShape(season, index, state) {
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 204;
  canvas.className = 'key-shape ' + state;
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  ctx.lineJoin = 'round';
  const design = keyDesigns[season.id];
  const genericColors = ['#ec695d', '#e6b450', '#57bbab', '#70a8df', '#a18cda', '#dc8752'];
  const enamel = design?.base ?? genericColors[index % genericColors.length];
  const bow = design?.bow ?? 'M25 36 L36 22 H82 L97 36 V67 L83 81 H37 L25 69 Z';
  const blade = 'M85 42 L212 42 L223 50 L219 58 H211 L207 66 H197 V58 H185 L180 69 H171 L168 58 H156 L151 65 H143 L142 57 H85 Z';
  const empty = state !== 'working' && state !== 'done';
  const rim = empty ? '#68716e' : '#e3cb9e';

  function paint(outline, fill, stroke, width) {
    const path = new Path2D(outline);
    ctx.fillStyle = fill;
    ctx.fill(path);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke(path);
  }

  paint(blade, empty ? '#212928' : '#b9ad8c', rim, 2);
  if (!empty) paint('M102 46 H210 L216 50 H102 Z', '#838679', '#d9d3bd', 1);
  paint(bow, empty ? '#202726' : '#918779', rim, 2);
  if (empty) return canvas;

  ctx.save();
  ctx.translate(63, 52);
  ctx.scale(.85, .85);
  ctx.translate(-63, -52);
  paint(bow, enamel, rim, 1.8);
  ctx.restore();

  if (!design) {
    ctx.fillStyle = '#191e20';
    ctx.font = 'bold 24px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(index + 1).padStart(2, '0'), 61, 60);
    return canvas;
  }

  // A finished season has necessarily passed its milestone, even if enamel_episode isn't set yet.
  const revealed = season.status === 'done' ||
    (Number.isInteger(season.enamel_episode) && season.watched >= season.enamel_episode);
  if (season.id === 'kakuranger') paint('M76 12 L92 28 L76 28 Z', '#dacb9e', '#474039', 1.2);
  ctx.save();
  if (season.id === 'dairanger') {
    ctx.translate(63, 52);
    ctx.scale(.7, .7);
    ctx.translate(-65, -53);
  }
  paint(design.detail, revealed ? design.accent : '#93968c', '#252924', 1);
  if (revealed) {
    paint(design.socket, design.accent, '#252723', 4);
    paint(design.socket, design.accent, '#fff0cb', 1.8);
    ctx.strokeStyle = '#fffbe9';
    ctx.lineWidth = 1.6;
    ctx.stroke(new Path2D(design.glint));
  } else {
    paint(design.socket, '#242624', '#d5bd92', 1.4);
  }
  ctx.restore();
  for (const [x, y] of design.marks) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1.25, 1.25);
    paint(design.stamp, '#fff2cc', '#423d37', .6);
    ctx.restore();
  }
  return canvas;
}
