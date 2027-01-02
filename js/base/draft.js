// The chalk drawing from the cave (chalk.js), made again in each later hangar by the same hand with whatever there is: a
// blueprint stuck to the big door, a whiteboard full of corrections, a screen somebody forgot to turn off, a small hologram
// (Axel, 2027-01-02, "it's just him and the crate on the other bases?", and then to these five, "Yes, that's it"). One more
// tooth is filled in for every finished season. None of it is ever explained and none of it moves or flickers.
import { noise, fade, line, poly, disc, glow, rgba } from './engine.js';
import { mood } from './props.js';
import { chalkGear } from './chalk.js';

// Where it is in each room: a is how far from the robot and r how big, both in robot heights on the screen; y is how high the
// middle of the gear hangs, in heights of the room; z how far back. First a phone, where the robot fills the room, then a wide page.
const AT = [null,
  [{ a: 0.2, r: 0.043, y: 0.3, z: 1 }, { a: 0.225, r: 0.05, y: 0.34, z: 1 }],
  [{ a: 0.183, r: 0.043, y: 0.316, z: 0.9 }, { a: -0.34, r: 0.05, y: 0.285, z: 0.9 }],
  [{ a: 0.174, r: 0.037, y: 0.32, z: 0.98 }, { a: -0.46, r: 0.05, y: 0.34, z: 0.98 }],
  [{ a: -0.176, r: 0.038, y: 0.312, z: 0.98 }, { a: 0.235, r: 0.046, y: 0.265, z: 0.98 }],
];
const place = (e, { R, Z, top, full }, stage) => { const q = AT[stage][full ? 1 : 0], z = Z * q.z - 3, s = e.s(z); return { x: (R.x + R.h * q.a) / s, y: top * q.y, r: R.h * q.r / s, z }; };

// Each paints round the middle of the gear at (0, 0), with the floor at y = foot.
const MADE = [null,
  (g, r, done) => { // a blueprint, taped to the door by its corners and coming loose at one of them
    const w = 1.36 * r, t = -1.3 * r, b = 2.86 * r; g.rotate(-0.035);
    poly(g, [[-w + 3, t + 4], [w + 4, t + 4], [w + 4, b + 2], [-w + 3, b + 5]], 'rgba(0,0,0,.38)');
    g.save(); g.beginPath(); g.moveTo(-w, t); g.lineTo(w, t); g.lineTo(w, b - 0.34 * r); g.lineTo(w - 0.34 * r, b); g.lineTo(-w, b); g.closePath(); g.fillStyle = fade(g, -w, t, w, b, '#2f6bb0', '#235796', '#1b4680'); g.fill(); g.clip();
    for (let i = 1; i < 12; i++) { line(g, [[-w + i * 2 * w / 12, t], [-w + i * 2 * w / 12, b]], 'rgba(190,220,255,.13)', 0.6); line(g, [[-w, t + i * (b - t) / 12], [w, t + i * (b - t) / 12]], 'rgba(190,220,255,.13)', 0.6); }
    for (const k of [1 / 3, 2 / 3]) { const y = t + (b - t) * k; line(g, [[-w, y], [w, y]], 'rgba(8,24,56,.35)', 1.4); line(g, [[-w, y + 1.2], [w, y + 1.2]], 'rgba(220,238,255,.25)', 0.8); } // where it was folded
    chalkGear(g, 0, 0, r, { done, more: 1, col: '#eef6ff', hand: { w: 1.15, wob: 0.5 } }); g.restore();
    g.strokeStyle = 'rgba(238,246,255,.7)'; g.lineWidth = 1; g.strokeRect(-w + 0.08 * r, t + 0.08 * r, 2 * w - 0.16 * r, b - t - 0.16 * r);
    poly(g, [[w, b - 0.36 * r], [w - 0.36 * r, b], [w - 0.3 * r, b - 0.3 * r]], '#cfe0f2'); // the loose corner
    for (const [x, y, a] of [[-w, t, -0.7], [w, t, 0.8], [-w, b, 0.7]]) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(240,226,170,.92)'; g.fillRect(-0.3 * r, -0.1 * r, 0.6 * r, 0.2 * r); g.restore(); }
  },
  (g, r, done, foot) => { // a whiteboard on wheels, half wiped and written over in red
    const w = 1.5 * r, t = -1.34 * r, b = 2.84 * r;
    for (const s of [-1, 1]) { line(g, [[s * w * 0.9, b - r], [s * w * 0.9, foot - 4]], '#2b3138', 5); line(g, [[s * w * 0.9, b - r], [s * w * 0.9, foot - 4]], '#aab4bc', 2.6); line(g, [[s * w * 0.9 - 0.3 * r, foot - 4], [s * w * 0.9 + 0.3 * r, foot - 4]], '#69737c', 3.4); for (const q of [-0.28, 0.28]) disc(g, s * w * 0.9 + q * r, foot - 2, 2.2, '#15191d'); }
    g.fillStyle = '#20262c'; g.fillRect(-w - 4, t - 4, 2 * w + 8, b - t + 8); g.fillStyle = fade(g, 0, t, 0, b, '#dfe5ea', '#8e99a3'); g.fillRect(-w - 2.6, t - 2.6, 2 * w + 5.200, b - t + 5.200);
    g.fillStyle = fade(g, -w, t, w, b, '#ffffff', '#f2f6f8', '#dfe7ec'); g.fillRect(-w, t, 2 * w, b - t);
    g.save(); g.beginPath(); g.rect(-w, t, 2 * w, b - t); g.clip();
    for (let i = 0; i < 9; i++) { g.save(); g.translate((noise(i + 2) - 0.5) * 2 * w, t + (b - t) * noise(i * 3 + 1)); g.rotate(-0.4 + 0.3 * noise(i)); g.fillStyle = 'rgba(70,90,120,.09)'; g.fillRect(-0.7 * r, -0.16 * r, 1.4 * r, 0.32 * r); g.restore(); } // wiped with a sleeve
    chalkGear(g, 0.1 * r, 0.06 * r, r, { done: 0, more: 0, col: '#8fa0b4', seed: 4, hand: { w: 1.2, wob: 1.2 } }); g.fillStyle = 'rgba(247,250,252,.74)'; g.fillRect(-w, t, 2 * w, b - t); // the one before, not quite gone
    chalkGear(g, 0, 0, r, { done, more: 2, col: '#1d2a4a', seed: 2, hand: { w: 1.5, wob: 0.9 }, red: '#d5202c' }); g.restore();
    g.fillStyle = '#7c8791'; g.fillRect(-w * 0.7, b + 1, w * 1.4, 4); for (const [x, col] of [[-0.5, '#d5202c'], [-0.1, '#1d2a4a'], [0.34, '#2f9e62']]) { g.fillStyle = col; g.fillRect(x * r, b - 1.4, 0.32 * r, 3); }
  },
  (g, r, done) => { // a screen clamped to the racks, still on
    const w = 1.34 * r, t = -1.3 * r, b = 2.84 * r; g.fillStyle = '#090d14'; g.beginPath(); g.roundRect(-w - 5, t - 5, 2 * w + 10, b - t + 14, 5); g.fill(); g.strokeStyle = '#5d6f86'; g.lineWidth = 1.4; g.stroke();
    g.fillStyle = fade(g, 0, t, 0, b, '#06303a', '#05222e', '#041820'); g.fillRect(-w, t, 2 * w, b - t);
    g.save(); g.beginPath(); g.rect(-w, t, 2 * w, b - t); g.clip(); for (let i = 1; i < 9; i++) line(g, [[-w, t + i * (b - t) / 9], [w, t + i * (b - t) / 9]], 'rgba(90,240,220,.1)', 0.6);
    chalkGear(g, 0, 0, r, { done, more: 3, col: '#7dffe6', fill: '#ffd75e', hand: { w: 1.1, wob: 0.15, glow: true } }); g.restore();
    poly(g, [[-w, t], [-w + 0.9 * r, t], [-w, t + 1.9 * r]], 'rgba(255,255,255,.06)'); disc(g, w - 2, b + 5, 1.4, '#58ff9c'); for (let i = 0; i < 3; i++) { g.fillStyle = '#39465a'; g.fillRect(-w + 2 + i * 7, b + 3.6, 4.5, 2.6); }
    g.save(); g.translate(-w - 1, t + 0.3 * r); g.rotate(-0.1); g.fillStyle = '#ffe27a'; g.fillRect(-0.2 * r, 0, 0.42 * r, 0.42 * r); line(g, [[-0.12 * r, 0.14 * r], [0.12 * r, 0.12 * r]], '#6b5a1c', 0.9); line(g, [[-0.12 * r, 0.26 * r], [0.05 * r, 0.25 * r]], '#6b5a1c', 0.9); g.restore();
  },
  (g, r, done, foot) => { // a small hologram over a projector on the floor; dark behind, or its lines are lost on the white walls
    const b = 2.8 * r, q = g.createRadialGradient(0, 0.8 * r, 0.3 * r, 0, 0.8 * r, 2.3 * r); q.addColorStop(0, 'rgba(5,38,80,.92)'); q.addColorStop(0.72, 'rgba(7,54,106,.7)'); q.addColorStop(1, 'rgba(20,110,170,0)'); g.save(); g.scale(0.72, 1); g.fillStyle = q; g.fillRect(-2.4 * r, -1.6 * r, 4.8 * r, 4.8 * r); g.restore();
    poly(g, [[-1.1 * r, b - 0.1 * r], [1.1 * r, b - 0.1 * r], [0.2 * r, foot - 5], [-0.2 * r, foot - 5]], fade(g, 0, b, 0, foot, 'rgba(60,190,255,.16)', 'rgba(60,190,255,.6)'));
    g.fillStyle = '#1c2733'; g.beginPath(); g.ellipse(0, foot - 2, 0.5 * r, 0.14 * r, 0, 0, 7); g.fill(); g.fillStyle = '#7fe3ff'; g.beginPath(); g.ellipse(0, foot - 4, 0.24 * r, 0.06 * r, 0, 0, 7); g.fill();
    chalkGear(g, 0, 0, r, { done, more: 4, col: '#a8f1ff', fill: '#ffffff', hand: { w: 1.1, wob: 0.1, glow: true } });
  },
];
export function draft(c, e, h, stage) {
  if (!stage) return; const { x, y, r, z } = place(e, h, stage), done = h.st.done; // the cave's is on the rock itself
  e.layer(c, `draft${stage}-${done}`, z, [x - 2.6 * r, stage === 2 || stage === 4 ? 0 : y - 3.3 * r, x + 2.6 * r, y + 1.8 * r], g => { g.translate(x, -y); MADE[stage](g, r, done, y); }, { crisp: 1.5 });
}
// At night the screen and the hologram are what is left on.
export function draftLight(c, e, h, stage) {
  if (stage < 3) return; const { x, y, r, z } = place(e, h, stage), s = e.s(z), on = 0.16 + 0.4 * (mood.dark ? 1 : 0);
  c.save(); c.globalCompositeOperation = 'lighter'; glow(c, e.X(x, z), e.Y(y - 0.8 * r, z), 3 * r * s, stage === 3 ? '#3fe6d0' : '#4fc4ff', on); c.restore();
}
