// Demo scenes for the modelled objects (SentaiKeyTurnKit.canvas.model), used by kit-models.html. Every scene is drawn by
// draw(c, t, X, Y, after): after false uses what the kit had before (space.solid, rig.figure), true uses canvas.model,
// with the same camera, places, poses and colours, so the only difference is the modelling and the light.
(function (root) {
  'use strict';
  const K = root.SentaiKeyTurnKit.canvas, M = K.model;
  const { space, rig, soft, fade, poly, disc, noise, rise, rgba, tau } = K, { track, idle, depthOf, face } = rig;

  // ---- A giant robot and a monster at a crossroads, low sun. ----
  const pal = ['#2a1d2e', '#8a5f60', '#f3bf8f'], sunDir = [0.75, 0.5, -0.45], haze = ['#e6a07a', 900, 7000, 0.6];
  const blocks = space.blocks({ x: [-7, 7], z: [-3, 17], cell: 190, inset: [66, 80], skip: (gx, gz) => gx === 0 || gz === 3 || (Math.abs(gx) < 3 && gz > 1 && gz < 5) || (gz < 2 && Math.abs(gx) < 2),
    height: (gx, gz) => 150 + 460 * noise(gx * 7 + gz * 3) * noise(gx + gz * 11) + (gz > 7 ? 260 * noise(gx * 5 + gz) : 0) });
  const oldBot = rig.figure('mecha', { look: { light: sunDir, haze } }), oldBeast = rig.figure('brute', { look: { light: sunDir, haze } });
  const newBot = M.figure('mecha'), newBeast = M.figure('brute');
  const dusk = M.lamps({ sun: { dir: sunDir, col: '#ffdcb0', power: 1.05 }, sky: '#b9a6c8', ground: '#7a4a3c', amb: 0.42, rim: '#ffd9a8', haze });
  const bot = { x: -170, y: 0, z: 600, scale: 2.7 }, beast = { x: 200, y: 0, z: 680, scale: 2.1 };
  bot.yaw = face([bot.x, 0, bot.z], [beast.x - 60, 0, beast.z - 760]); beast.yaw = face([beast.x, 0, beast.z], [bot.x + 40, 0, bot.z - 700]);
  function city(b, t, X, Y, after) {
    const a = -0.28 + 0.5 * rise(t, 0, 22), P = space.aim([Math.sin(a) * 1000, 90 + 60 * rise(t, 12, 20), 620 - Math.cos(a) * 1000], [10, 290, 620], 0, { f: 800 }), hz = P.horizon;
    b.fillStyle = fade(b, 0, -Y, 0, hz + 40, '#3b2a55', '#c86a6a', '#ffcf94'); b.fillRect(-X, -Y, 2 * X, hz + 40 + Y);
    const sun = space.farPoint(P, 0.12, 0.09);
    if (sun) soft.bloom(b, sun[0], sun[1], 130, '#ffd59a', 0.9);
    space.face(b, P, [[-6000, 0, -1200], [6000, 0, -1200], [6000, 0, 9000], [-6000, 0, 9000]], q => space.vfade(b, q, '#3a2a30', '#7a5450', '#d09a7c'));
    if (after) {
      for (const [x0, x1, z0, z1] of [[-95, 95, -1000, 4600], [-2000, 2000, 480, 660]]) space.face(b, P, [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], q => space.vfade(b, q, '#2c2430', '#54414a', '#a87e74'));
      for (let i = 0; i < 40; i++) { const z = -900 + i * 130; if (z < 400 || z > 700) space.face(b, P, [[-4, 0, z], [4, 0, z], [4, 0, z + 60], [-4, 0, z + 60]], rgba('#f6e2c4', 0.7)); }
    }
    const items = [], rp = track([[0, 'stand'], [2.5, 'ready', 3], [7, 'punch', 1.4], [9.6, 'ready', 4], [15, 'victory']], t), mp = track([[0, 'stand'], [2.5, 'roar', 2], [6, 'ready', 2], [9, 'kneel', 2.5], [13, 'roar']], t);
    for (const s of blocks) {
      const v = P.view([s.cx, s.h / 2, s.cz]);
      if (!space.inView(P, v, s.r, X, Y, 7000) || v[2] < 40) continue;
      const far = K.rise(v[2], 900, 6000), p2 = pal.map(k => root.SentaiKeyTurnKit.mix(k, haze[0], far * 0.5));
      items.push({ d: Math.hypot(...v), draw: () => after ? M.tower(b, P, s, { pal: p2, sun: sunDir, lit: 0.12, glass: '#ffd9b8' }, v[2]) : space.solid(b, P, s, { pal: p2, lit: 0.25, t }, v[2]) });
    }
    if (after) { newBot.shadow(b, P, bot, rp, dusk, { a: 0.45, col: '#20101c' }); newBeast.shadow(b, P, beast, mp, dusk, { a: 0.45, col: '#20101c' }); }
    items.push({ d: depthOf(P, bot), draw: () => after ? newBot.draw(b, P, bot, idle(rp, t, 2, 0.5), t, { L: dusk }) : oldBot.draw(b, P, bot, idle(rp, t, 2, 0.5), t) });
    items.push({ d: depthOf(P, beast), draw: () => after ? newBeast.draw(b, P, beast, idle(mp, t, 5, 0.8), t, { L: dusk }) : oldBeast.draw(b, P, beast, idle(mp, t, 5, 0.8), t) });
    space.paint(items);
  }

  // ---- The team, close, with the light going round them. ----
  const cols = ['#2b6fe8', '#27b85c', '#e8382f', '#f4c531', '#ff6fb0'], oldTeam = cols.map(suit => rig.figure('ranger', { look: { suit } })), newTeam = cols.map(suit => M.figure('ranger', { look: { suit } }));
  const poses = ['ready', 'point', 'stand', 'punch', 'victory'];
  function team(b, t, X, Y, after) {
    const few = X < 700, P = space.aim([Math.sin(t * 0.25) * 170, 150, -560], [0, 92, 0], 0, { f: few ? 1050 : 700 }), an = t * 0.4, dir = [Math.sin(an) * 0.8, 0.75, -0.75];
    b.fillStyle = fade(b, 0, -Y, 0, Y, '#26324a', '#161d2c', '#0a0d14'); b.fillRect(-X, -Y, 2 * X, 2 * Y);
    space.face(b, P, [[-3000, 0, -2000], [3000, 0, -2000], [3000, 0, 3000], [-3000, 0, 3000]], q => space.vfade(b, q, '#0c1018', '#222c40', '#33425e'));
    const L = M.lamps({ sun: { dir, col: '#fff1dc', power: 1 }, sky: '#9fb6e0', ground: '#3a3230', amb: 0.4, rim: '#bfe0ff' }), items = [];
    if (after) M.spill(b, P, [0, 0, 30], 330, '#8fb0ff', 0.32);
    cols.forEach((_, i) => {
      if (few && i % 4 === 0) return; // a phone shows three, larger
      const at = { x: (i - 2) * 118, y: 0, z: Math.abs(i - 2) * 46, yaw: (i - 2) * 0.1 + 0.3 * Math.sin(t * 0.5), scale: 1 }, p = idle(track([[0, 'stand'], [1.6, poses[i], 4], [8, 'ready', 3], [13, poses[(i + 2) % 5], 4], [19, 'stand']], t), t, i, 0.7);
      if (after) newTeam[i].shadow(b, P, at, p, L, { a: 0.5 });
      items.push({ d: depthOf(P, at), draw: () => { if (after) newTeam[i].draw(b, P, at, p, t, { L }); else oldTeam[i].draw(b, P, at, p, t, { look: { light: dir } }); } });
    });
    space.paint(items);
  }

  // ---- A crate, a cup, a barrel and a lantern on a table, lit by one lamp that swings over them. ----
  const { block, lathe, tube, join, move, over, mats, texture, grain, details } = M;
  const hull = texture(256, 256, grain.hull('#6f8296', 4, 2, 2)), wood = texture(512, 512, grain.wood()), gold = mats.metal('#e2a92e'), brass = mats.metal('#b98a3c'), steel = mats.metal('#aab4c0'), dark = mats.plastic('#22262e');
  const crate = join(block(150, 120, 120, mats.paint('#6f8296'), { bevel: 5, sides: Object.fromEntries(['front', 'back', 'left', 'right', 'top'].map(k => [k, { m: mats.paint('#ffffff', { spec: 0.2 }), tex: hull }])) }),
    ...[-1, 1].flatMap(x => [-1, 1].map(z => move(block(20, 124, 20, steel, { bevel: 4 }), { at: [x * 68, -2, z * 53] }))), move(block(60, 26, 6, dark, { bevel: 2, sides: { front: { m: dark, d: details.vent(0.08, 0.12, 0.92, 0.88, 4, '#7fe0ff') } } }), { at: [0, 48, -62] }));
  const cup = join(lathe([[0, 0], [34, 0], [36, 4], [30, 9], [12, 14], [8, 22], [8, 44], [13, 50], [26, 56], [42, 74], [48, 104], [50, 128], [47, 129], [45, 106], [38, 80], [20, 62], [0, 60]], 28, gold), ...[-1, 1].map(s => tube(Array.from({ length: 13 }, (_, i) => { const a = -1.7 + i * 0.27; return [s * (45 + Math.cos(a) * 24), 100 + Math.sin(a) * 24, 0]; }), 4.4, 9, gold)));
  const band = r => move(over(lathe([[r - 2, -7], [r + 1, -5], [r + 2, -2], [r + 2, 2], [r + 1, 5], [r - 2, 7]], 26, steel), 10));
  const barrel = join(lathe([[0, 0], [44, 0], [47, 5], [53, 40], [53, 80], [47, 115], [44, 120], [0, 120]], 26, mats.paint('#a8432f')),
    ...[[16, 51], [60, 55], [104, 51]].map(([y, r]) => move(band(r), { at: [0, y, 0] })), move(over(lathe([[0, 0], [9, 0], [9, 5], [5, 8], [0, 8]], 14, brass), 30), { at: [18, 119, 0] }));
  const edge = block(1040, 44, 14, mats.paint('#7a4c2c'), { bevel: 1.5 });
  const oldBox = (x, z, w, h, d, p, seed) => ({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y1: h, seed, plain: true, p });
  function bench(b, t, X, Y, after) {
    const P = space.aim([Math.sin(t * 0.22) * 260, 300, -600], [15, 62, 0], 0, { f: 700 + 260 * Math.max(0, 1 - X / 900) }), at = [Math.sin(t * 0.7) * 260, 360, -140 + Math.cos(t * 0.7) * 160];
    b.fillStyle = fade(b, 0, -Y, 0, Y, '#1b1a22', '#100f15', '#08070a'); b.fillRect(-X, -Y, 2 * X, 2 * Y);
    const L = M.lamps({ sky: '#5a6a90', ground: '#5a3a24', amb: 0.22, env: 1, rim: '#9fc0ff', points: [{ at, col: '#ffe2b4', power: 1.5, reach: 420 }] });
    const top = [[-520, 0, -360], [520, 0, -360], [520, 0, 360], [-520, 0, 360]], put = [[crate, [-150, 0, 40], 0.35], [cup, [30, 0, -110], t * 0.3], [barrel, [190, 0, 50], 0]];
    if (after) {
      M.sheet(b, P, (u, v) => [-520 + 1040 * u, 0, 360 - 720 * v], wood, { nu: 12, nv: 10, L });
      M.draw(b, P, edge, { at: [0, -44, -353] }, L);
      for (const [m, p, y] of put) M.shadow(b, P, m, { at: p, turn: [0, y, 0] }, L, { from: at, size: 26, a: 0.6 });
      space.paint(put.map(([m, p, y]) => M.item(b, P, m, { at: p, turn: [0, y, 0] }, L)));
    } else {
      space.face(b, P, top, q => space.vfade(b, q, '#4a2c18', '#7a4c2c', '#9a6a42'));
      const old = [oldBox(-150, 40, 150, 120, 120, ['#35414e', '#6f8296', '#a8bccf'], 1), oldBox(30, -110, 60, 128, 60, ['#6a4a10', '#e2a92e', '#ffe08a'], 2), oldBox(190, 50, 104, 120, 104, ['#4a1a12', '#a8432f', '#d8705a'], 3)];
      space.paint(old.map(s => ({ d: space.depthKey(P, [(s.x0 + s.x1) / 2, 60, (s.z0 + s.z1) / 2]), draw: () => space.solid(b, P, s, { pal: s.p, lit: 0 }, 700) })));
    }
    const lp = P.proj(at);
    if (lp) { K.glow(b, lp[0], lp[1], 90, '#ffdca0', 0.9); disc(b, lp[0], lp[1], 11, '#fff6e0'); }
  }

  root.KitModelScenes = { city: { ms: 22000, draw: city }, team: { ms: 22000, draw: team }, bench: { ms: 20000, draw: bench } };
})(typeof window !== 'undefined' ? window : globalThis);
