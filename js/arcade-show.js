// Playing the arcade (docs/DESIGN.md, "Optional arcade"): nobody leaves the room. We step up to the cabinet, a hand takes a
// cartridge out of the shoebox, blows the dust out of it and pushes it down into the toaster until it clicks, the television
// warms up and we go in through its glass. Eject is the same way out: the toaster throws the cartridge back into the box.
//   The camera is one number (near: 0 the room as it was, 1 at the cabinet) and everything else a function of the time, so any
//   moment can be drawn by itself. The room behind is the real one, only closer and a little out of focus; what is sharp is
//   painted here. Nothing flashes: the picture comes up out of the dark of the tube.
import { make, press, still } from './dom.js';
import { clamp, lerp, tau, noise, deep, line, disc, glow } from './base/engine.js';
import { STAGES } from './base/looks.js';
import { ARCADE, GLASS, LOOSE, MOUTH, PARTS, SHOE, glassAt, handBack, handFront, lever, onGlass, paintCart, paintFoot, paintLamps, paintSet, paintTop, shoeAt, shoeBack, shoeFront, shoeMiddle, shoeTall } from './arcade-art.js';

const PI = Math.PI, at = (t, a, b) => clamp((t - a) / (b - a), 0, 1), ease = u => u * u * (3 - 2 * u), out = u => 1 - (1 - u) ** 3, dpr = () => Math.min(2, window.devicePixelRatio || 1);
// When things happen, in seconds after the hand sets off. It lets go of the cartridge once that is stuck halfway (off), comes down on top of it (on) and pushes. APPROACH is how long stepping up to it takes; the hand needn't wait for the end of that.
const APPROACH = 0.62, HEAD_START = 0.3;
const T = { there: 0.32, held: 0.46, up: 0.66, mouth: 0.9, puff: 0.96, blown: 1.3, over: 1.72, touch: 1.84, stuck: 1.94, off: 2.06, on: 2.2, click: 2.3, rest: 2.42, gone: 2.78, warm: 2.45, picture: 2.92, end: 3.54 };
const OUT = { back: 0.42, dark: 0.54, pop: 0.4, box: 0.98, home: 1.36 }; // the way out

// room: { view, scroll, cabinet() its button, lit(k, draw, bright) a layer of it in the light of the lamps, demo the picture on it, closed() }
export function openArcade(games, stage, room) {
  const deck = make('dialog', 'cr-deck'), act = make('canvas', 'cr-act'), g = act.getContext('2d'), era = STAGES[stage], bar = make('div', 'cr-reader'), loose = LOOSE[stage];
  act.setAttribute('aria-hidden', 'true'); deck.setAttribute('aria-label', 'The engineers’ arcade');
  const eject = press('cr-eject', 'Eject cartridge and return to the crew room', () => leave()), back = press('console-btn cr-back', '', () => leave()), skip = press('console-btn cr-skip', '', () => skipTo()); eject.textContent = '⏏︎  Eject'; back.textContent = '◀ Crew room'; skip.textContent = 'Skip ▶';
  let W = 0, H = 0, S = 1, Z = 1, K = 1, F = [0, 0], X0 = 0, Y0 = 0, from = 0, to = 0, layers = null, shoes = null, slots = null, frameOf = null;
  let mode = 'come', clock = 0, near = 0, chosen = null, over = null, lift = games.map(() => 0), last = 0, raf = 0, timer = 0, ending = 0;

  // ---------- where everything is ----------
  function measure() {
    const { view, scroll } = room, button = room.cabinet(); if (!button) return; view.style.transform = ''; view.style.transformOrigin = '0 0'; view.style.willChange = act.style.willChange = 'transform'; W = innerWidth; H = innerHeight;
    const r = button.getBoundingClientRect(); S = r.width / ARCADE.w; X0 = r.left; Y0 = r.bottom; from = scroll.scrollLeft; to = clamp(from + r.left + r.width / 2 - W / 2, 0, scroll.scrollWidth - W);
    // as near as it goes with the whole cabinet still in the picture and room for a hand right of it, its foot above the box
    K = Math.max(S * 1.15, Math.min(W / 212, H / (H > W ? 330 : 290))); Z = K / S; const px = X0 - (to - from) + r.width / 2, foot = H > W ? Math.min(0.68 * H, H - 1.1 * SHOE.h * boxed()) : 0.84 * H;
    F = [[W / 2 - 12 * K, px, W], [foot, Y0, H]].map(([want, is, most]) => clamp((want - Z * is) / (1 - Z), 0, most));
    act.width = W * dpr(); act.height = H * dpr(); button.classList.add('away');
    const k = K * dpr(), q = boxed() * dpr() * 1.1, flat = ([x0, y0, x1, y1], draw) => { const pic = make('canvas'), c = pic.getContext('2d'); pic.width = Math.ceil((x1 - x0) * q); pic.height = Math.ceil((y1 - y0) * q); c.lineCap = c.lineJoin = 'round'; c.scale(q, q); c.translate(-x0, -y0); draw(c); return [pic, x0, y0, x1 - x0, y1 - y0]; };
    const dim = ([pic, ...box]) => { const dark = make('canvas'), c = dark.getContext('2d'); dark.width = pic.width; dark.height = pic.height; c.drawImage(pic, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(24,9,3,.5)'; c.fillRect(0, 0, dark.width, dark.height); return [dark, ...box]; }, both = p => [p, dim(p)];
    layers = { foot: room.lit(k, c => paintFoot(c, stage), c => paintLamps(c, stage)), set: room.lit(k, c => paintSet(c, stage)), top: room.lit(k, c => paintTop(c, stage)) };
    shoes = { back: both(flat([-112, -70, 112, 4], c => shoeBack(c, games.length))), middle: both(flat([-108, -42, 108, 4], shoeMiddle)), front: both(flat([-122, -3, 122, 76], shoeFront)), carts: games.map(entry => both(flat([-33, -39, 33, 39], c => paintCart(c, entry)))) };
  }
  const boxed = () => Math.min(W / (SHOE.w + 14), H * (games.length > SHOE.row ? 0.47 : 0.38) / shoeTall(games.length), 2.1); // the size of the box once it is in front of us
  const zoom = () => Z ** near, shift = () => room.scroll.scrollLeft - from;
  const place = (x, y) => { const s = zoom(); return [F[0] + (X0 - shift() + x * S - F[0]) * s, F[1] + (Y0 + y * S - F[1]) * s]; }; // from the cabinet's units to the page
  const camera = () => { const s = zoom(); return `matrix(${s},0,0,${s},${F[0] * (1 - s)},${F[1] * (1 - s)})`; }; // the same for the room behind
  // The box: on the floor under the toaster, or up here in front of us. away: 1 when it has gone down out of the picture.
  function box(away) {
    const [x, y] = place(ARCADE.shoes.x, ARCADE.shoes.y), s = ARCADE.shoes.s * S * zoom(), q = boxed(), u = ease(clamp(near * 1.05, 0, 1)), h = SHOE.h; return { x: lerp(x, W / 2, u), y: lerp(y - h * s, H - h * q - 14, u) + away * (shoeTall(games.length) + 24) * q, q: lerp(s, q, u), u };
  }

  // ---------- one moment ----------
  const pen = (x, y, q, a = 0) => { const d = dpr(); g.setTransform(d * q * Math.cos(a), d * q * Math.sin(a), -d * q * Math.sin(a), d * q * Math.cos(a), d * x, d * y); };
  const blit = ([pic, ...r]) => g.drawImage(pic, ...r), mixed = ([bright, dark], u) => { blit(bright); if (u < 1) { g.globalAlpha = 1 - u; blit(dark); g.globalAlpha = 1; } };
  function cut(top, paint) { const d = dpr(); g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.beginPath(); g.rect(0, 0, W, top); g.clip(); paint(); g.restore(); }
  const cartAt = (p, paint) => { g.save(); pen(p.x, p.y, p.q, p.a); paint(); g.restore(); };
  // Where the cartridge is: in its place in the box, at somebody's mouth, over the slot, or in it.
  function cartPose(t, b) {
    const i = games.indexOf(chosen), spot = shoeAt(i, games.length), u = K, q = MOUTH * 0.94 / 60 * u, [sx, sy] = place(PARTS[stage].slot.x, PARTS[stage].slot.y), inBox = { x: b.x + spot.x * b.q, y: b.y + (spot.y - 11 * lift[i]) * b.q, q: b.q }, up = { ...inBox, y: inBox.y - 34 * b.q }, Q = Math.min(boxed() * 1.12, W / 190), mouth = { x: W * 0.5 - 24 * Q, y: Math.min(H * 0.62, H - 70 * Q), q: Q }, slot = d => ({ x: sx, y: sy - 36 * q + d * u, q });
    const mix = (a, c, v, high = 0) => ({ x: lerp(a.x, c.x, v), y: lerp(a.y, c.y, v) - high * Math.sin(PI * v), q: lerp(a.q, c.q, v) });
    let p = t < T.up ? mix(inBox, up, ease(at(t, T.held, T.up))) : t < T.blown ? mix(up, mouth, ease(at(t, T.up, T.mouth))) : t < T.over ? mix(mouth, slot(-10), ease(at(t, T.blown, T.over)), 20 * u / 2) : t < T.touch ? mix(slot(-10), slot(0), at(t, T.over, T.touch) ** 1.6) : t < T.on ? slot(9 * out(at(t, T.touch, T.stuck))) : slot(lerp(9, 27, at(t, T.on, T.click) ** 2));
    p.pitch = 0.95 * ease(at(t, T.up + 0.04, T.mouth)) * (1 - ease(at(t, T.blown, T.over - 0.1))); p.a = 0.07 * Math.sin(PI * at(t, T.up, T.blown)) - 0.1 * Math.sin(PI * at(t, T.blown, T.over)) + 0.03 * Math.sin(at(t, T.touch, T.off) * tau) * (t < T.off); if (t > T.puff && t < T.blown) p.y += 1.6 * Math.sin((t - T.puff) * 60) * (1 - at(t, T.puff, T.blown)); return p;
  }
  // The hand on it: it comes in from below on the right and leaves the way it came. In between it lets go, turns over and
  // comes down on the top edge with two fingers; it has changed its pose while it was clear of the cartridge.
  function grip(t, p) {
    const come = 1 - out(at(t, 0, T.there)), off = ease(at(t, T.stuck, T.off)), on = at(t, T.off, T.on) ** 1.7, go = ease(at(t, T.rest, T.gone)), press = t >= T.off, clear = press ? 1 - on : off;
    const dx = 210 * come + 30 * clear + 250 * go, dy = 150 * come - 30 * clear * (press ? 1 : 0.4) + 110 * go - 34 * Math.sin(PI * clamp(go * 1.5, 0, 1)), x = p.x + dx * p.q, y = p.y + dy * p.q, a = p.a + (press ? 0.16 * (1 - on) : 0.1 * off);
    const far = Math.max(1, Math.min((W + 60 - x) / (0.72 * p.q), (H + 60 - y) / p.q) / 200), c = Math.cos(-a), s = Math.sin(-a), ex = 0.72 * 200 * far + 30, ey = 200 * far; // the arm runs on until it is out of the picture
    return { x, y, q: p.q, a, hand: { press, open: Math.max(1 - ease(at(t, T.there - 0.06, T.held)), off), to: [ex * c - ey * s, ex * s + ey * c], sleeve: era.suits[0] } };
  }
  const shaken = t => { const u = t - T.click; return u < 0 || u > 1.3 ? 0 : Math.exp(-4.6 * u) * Math.sin(u * 27); };
  function dust(t, t0, lasts, n, paint) { const u = (t - t0) / lasts; if (u <= 0 || u >= 1) return; const d = dpr(); g.save(); g.setTransform(d, 0, 0, d, 0, 0); for (let i = 0; i < n; i++) paint(i, u); g.restore(); g.globalAlpha = 1; }
  // t: seconds since the hand set off, or before 0 none yet. way: the way out, likewise.
  function draw(t, way = -1) {
    const d = dpr(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, act.width, act.height); g.lineCap = g.lineJoin = 'round';
    const leaving = way >= 0, hit = leaving ? 0.35 * Math.exp(-7 * Math.max(0, way - OUT.pop)) * Math.sin(Math.max(0, way - OUT.pop) * 30) : shaken(t), s = zoom() * S, [cx, cy] = place(79, 0), inside = leaving ? way < OUT.pop : t >= T.click;
    const b = box(leaving ? 1 - out(at(way, 0.16, 0.6)) : ease(at(t, T.mouth, T.over))), rock = (q, extra = 0) => { pen(cx, cy, s, 0.011 * loose * hit * q + extra); g.translate(-79, 0); };
    // the cabinet, and the picture on the glass
    rock(1); blit(layers.foot); if (stage < 2) { g.translate(70, -113); g.rotate(-0.05 * loose * hit); g.translate(-70, 113 - 3.4 * loose * Math.abs(hit)); } blit(layers.set); // the set hops on its bricks
    const off = leaving ? 1 - at(way, OUT.box, OUT.home - 0.06) : at(t, T.touch, T.touch + 0.2), warm = leaving ? 1 - at(way, OUT.back, OUT.dark) : at(t, T.warm, T.picture); onGlass(g, stage, c => { c.beginPath(); c.roundRect(0, 0, GLASS.w, GLASS.h, 7); c.clip(); if (off < 1) { c.globalAlpha = 1 - off; c.drawImage(room.demo, 0, 0, GLASS.w, GLASS.h); c.globalAlpha = 1; } if (warm > 0) { c.fillStyle = `rgba(15,32,32,${0.9 * warm})`; c.fillRect(0, 0, GLASS.w, GLASS.h); c.globalCompositeOperation = 'lighter'; glow(c, GLASS.w / 2, GLASS.h / 2, 30 + 40 * warm, '#8fd8c0', 0.2 * ease(warm)); c.globalCompositeOperation = 'source-over'; } });
    rock(1); blit(layers.top); lever(g, leaving ? 1 - at(way, OUT.pop - 0.03, OUT.pop + 0.03) : at(t, T.on + 0.02, T.click), leaving ? +inside : at(t, T.click, T.click + 0.15));
    if (warm > 0) { g.globalCompositeOperation = 'lighter'; const [x, y] = glassAt(stage); glow(g, x, y + 40, 92, '#8fd8c0', 0.13 * warm); g.globalCompositeOperation = 'source-over'; }
    // the cartridge that is in the slot, when nobody holds it
    const held = chosen && !leaving && t >= 0, p = held ? cartPose(t, b) : null, [sx, sy] = place(PARTS[stage].slot.x, PARTS[stage].slot.y), q = MOUTH * 0.94 / 60 * s;
    if (leaving && chosen && inside) cut(sy, () => cartAt({ x: sx, y: sy - 36 * q + 27 * s, q }, () => paintCart(g, chosen)));
    // the box with the rest of them: the back row, a strip of cardboard, the front row, the front wall
    const n = games.length, two = n > SHOE.row, gap = i => chosen === games[i] && (held || way < OUT.box), row = far => games.forEach((_, i) => { const c = shoeAt(i, n); if (c.far !== far || gap(i)) return; pen(b.x + c.x * b.q, b.y + (c.y - 11 * lift[i]) * b.q, b.q); mixed(shoes.carts[i], b.u); });
    const part = name => { pen(b.x, b.y, b.q); mixed(shoes[name], b.u); }, before = () => { if (two) part('middle'); row(false); }, front = () => part('front'), spot = chosen ? shoeAt(games.indexOf(chosen), n) : null; part('back'); row(true);
    if (held) {
      const low = t < T.up, slotted = t >= T.touch, body = () => cartAt(p, () => paintCart(g, chosen, p.pitch)), h = grip(t, p), hand = paint => { g.save(); pen(h.x, h.y, h.q, h.a); paint(g, h.hand); g.restore(); };
      const edge = low ? b.y + (spot.far ? SHOE.stand - 36 : 0) * b.q : slotted ? sy : H * 2; h.hand.floor = (edge - h.y) / h.q; // what stands in front of it: the front row, the wall of the box, the toaster
      if (low && spot.far) body(); before(); if (low && !spot.far) body(); front(); if (t < T.gone) hand(handBack); if (low || slotted) cut(edge, body); else body();
      breath(t, p); if (t < T.gone) hand(handFront); clack(t, sx, sy);
    } else if (leaving && chosen && !inside && way < OUT.box) { // thrown out of the slot, over, and into the box
      const u = at(way, OUT.pop, OUT.box), ex = b.x + spot.x * b.q, ey = b.y + spot.y * b.q, v = u ** 1.15, c = { x: lerp(sx, ex, ease(u)), y: lerp(sy - 8 * s, ey, v) - 0.62 * Math.min(H, 900) * v * (1 - v) ** 1.5 * 2, q: lerp(q, b.q, ease(u)), a: -tau * ease(at(u, 0.05, 0.9)) }, fly = () => cartAt(c, () => paintCart(g, chosen));
      if (spot.far) fly(); before(); if (!spot.far) fly(); front();
    } else { before(); front(); }
    room.view.style.transform = near ? camera() : '';
    g.setTransform(d, 0, 0, d, 0, 0);
  }
  // Somebody blows into it, and what was in there comes out.
  function breath(t, p) {
    const q = p.q, x = p.x, y = p.y + 30 * q; dust(t, T.puff, 0.34, 7, (i, u) => { const a = -PI / 2 + (i - 3) * 0.13, r0 = lerp(104, 22, out(u)) * q, l = 44 * q * Math.sin(PI * u); g.globalAlpha = 0.6 * Math.sin(PI * u); line(g, [[x - Math.cos(a) * r0, y - Math.sin(a) * r0], [x - Math.cos(a) * (r0 + l), y - Math.sin(a) * (r0 + l)]], '#fff6e0', 2.2 * q); });
    dust(t, T.puff + 0.07, 0.75, 34, (i, u) => { const side = i % 2 ? 1 : -1, v = out(u), a = -PI / 2 + side * (0.5 + 1.1 * noise(i * 3)), r = (20 + 74 * noise(i + 5)) * v * q; g.globalAlpha = 0.75 * (1 - u) ** 0.8; disc(g, x + side * 20 * q * noise(i + 9) + Math.cos(a) * r, y + Math.sin(a) * r * 0.8 + 26 * q * u * u, (1.2 + 3.4 * noise(i + 2)) * q * (0.6 + 0.8 * v), i % 3 ? '#d9c69c' : '#a89472'); });
  }
  // It is in: three strokes beside the slot, and dust out of every joint of the cabinet.
  function clack(t, sx, sy) {
    const u = K; dust(t, T.click, 0.3, 4, (i, v) => { const a = [-2.95, -2.6, -0.54, -0.19][i], r = (22 + 12 * out(v)) * u, l = 9 * u * (1 - v); g.globalAlpha = 1 - v * v; line(g, [[sx + Math.cos(a) * r, sy + Math.sin(a) * r * 0.9], [sx + Math.cos(a) * (r + l), sy + Math.sin(a) * (r + l) * 0.9]], '#17100b', 3.6 * u / 2); line(g, [[sx + Math.cos(a) * r, sy + Math.sin(a) * r * 0.9], [sx + Math.cos(a) * (r + l), sy + Math.sin(a) * (r + l) * 0.9]], '#ffe6a6', 1.9 * u / 2); });
    dust(t, T.click + 0.02, 0.85, 26, (i, v) => { const [x, y] = place(6 + 166 * noise(i * 2.7), -89 + 2 * noise(i)); g.globalAlpha = 0.7 * (1 - v) * (0.5 + 0.5 * loose); disc(g, x + 14 * u * (noise(i + 4) - 0.5) * v, y + (8 + 60 * noise(i + 1)) * u * v * v, (0.8 + 1.5 * noise(i + 6)) * u, i % 2 ? '#d9c69c' : deep('#d9c69c', 0.3)); });
  }

  // ---------- the game, on the glass and then all there is ----------
  function load(entry) {
    const game = make('iframe', 'cr-game'), name = make('div', 'cr-cart'); chosen = entry; game.title = entry.title + ', cartridge ' + entry.label; game.src = 'arcade/' + entry.game + '/index.html' + (still() ? '?still' : ''); name.append(make('span', '', entry.label)); bar.replaceChildren(make('span', 'cr-maker', 'Free play'), name, eject); slots?.remove(); slots = null; back.remove(); deck.append(bar, game); frameOf = game;
  }
  // u: 0 the picture is on the glass, 1 we are through it. wake: the picture opening from a line. The glass grows faster than the
  // picture, so its frame goes by on all sides and never cuts through the game.
  function through(u, wake) {
    const game = frameOf, k = ease(u), l = game.offsetLeft, t = game.offsetTop, w = game.offsetWidth, h = game.offsetHeight, s = zoom() * S, [x, y] = place(...glassAt(stage)), gw = GLASS.w * s, gh = GLASS.h * s, small = Math.max(gw / w, gh / h), z = small ** (1 - k), more = Math.min(12, 1.1 * Math.max(W / gw, H / gh)) ** k;
    const e = (more - 1) / (1.1 * Math.max(W / gw, H / gh) - 1) || 0, mx = lerp(x, l + w / 2, Math.min(1, lerp(k, e, 0.4))), my = lerp(y, t + h / 2, Math.min(1, lerp(k, e, 0.4))), open = lerp(0.03, 1, ease(at(wake, 0.25, 1))), cx = Math.max(0, w - gw * more / z) / 2, cy = Math.max(0, h - gh * open * more / z) / 2;
    game.style.cssText = `visibility:${wake > 0 ? 'visible' : 'hidden'};opacity:${(ease(at(wake, 0, 0.8))).toFixed(3)};transform:translate(${mx - l - w / 2}px,${my - t - h / 2}px) scale(${z}) rotate(${PARTS[stage].screen.a * (1 - k)}rad);clip-path:inset(${cy}px ${cx}px round ${7 * s * more / z * (1 - k)}px)`;
    const move = `translate(${mx - x * more}px,${my - y * more}px) scale(${more})`; act.style.transform = move; room.view.style.transform = `${move} ${camera()}`; room.view.style.visibility = more > 5 ? 'hidden' : ''; // the room comes along, until the cabinet hides it
  }
  function playing() {
    mode = 'play'; cancelAnimationFrame(raf); raf = 0; skip.remove(); act.style.transform = room.view.style.transform = ''; room.view.style.visibility = 'hidden'; frameOf.style.cssText = ''; deck.classList.add('playing'); if (deck.open) eject.focus();
  }

  // ---------- the clock ----------
  function frame(now) {
    raf = requestAnimationFrame(frame); const dt = Math.min(0.05, last ? (now - last) / 1000 : 0); last = now; clock += dt; step(dt);
  }
  const turn = () => { room.scroll.scrollLeft = lerp(from, to, ease(near)); };
  function step(dt) {
    if (mode === 'come') { near = ease(at(clock, 0, APPROACH)); turn(); const t = games.length === 1 ? clock - HEAD_START : -1; if (t >= 0 && !chosen) begin(games[0]); draw(t); if (near >= 1) { if (games.length === 1) { mode = 'act'; clock = t; } else ask(); } return; }
    if (mode === 'ask') { let moved = false; lift = lift.map((v, i) => { const want = over === i ? 1 : 0, n = Math.abs(want - v) < 0.01 ? want : lerp(v, want, Math.min(1, dt * 14)); moved ||= n !== v; return n; }); if (moved) draw(-1); return; }
    if (mode === 'act') { draw(clock); if (clock > T.warm) through(at(clock, T.picture, T.end), at(clock, T.warm, T.picture)); if (clock >= T.end) playing(); return; }
    if (mode === 'out') { // the way back
      near = 1 - ease(at(clock, OUT.box - 0.12, OUT.home)); turn(); draw(-1, clock); if (frameOf && clock < OUT.dark) through(1 - at(clock, 0, OUT.back), 1 - at(clock, OUT.back, OUT.dark)); else if (frameOf) { frameOf.remove(); frameOf = null; act.style.transform = ''; } if (clock >= OUT.home) deck.close(); return;
    }
    if (mode === 'drop') { near = Math.max(0, ending * (1 - ease(at(clock, 0, 0.45)))); turn(); draw(-1); if (clock >= 0.45) deck.close(); }
  }
  // A cartridge has been picked: its game loads behind the dark glass while the hand is on its way.
  function begin(entry) { load(entry); deck.append(skip); through(0, 0); act.style.transform = ''; if (deck.open) skip.focus({ preventScroll: true }); }
  function choose(entry) { if (chosen) return; if (still()) { load(entry); playing(); return; } over = null; begin(entry); mode = 'act'; clock = 0; }
  function ask() {
    mode = 'ask'; slots = make('div', 'cr-slots'); const title = make('h2', 'lb-say', 'Choose a cartridge'); slots.append(title);
    games.forEach((entry, i) => { const button = press('cr-game-card', `${entry.title}, cartridge ${entry.label.replace(/\s+/, ' ')}, ${entry.detail}`, () => choose(entry)); button.dataset.game = entry.game; button.onpointerenter = button.onfocus = () => { over = i; if (still()) { lift = lift.map((_, q) => +(q === i)); draw(-1); } }; button.onpointerleave = button.onblur = () => { if (over === i) over = null; }; slots.append(button); });
    deck.append(slots, back); spread(); slots.querySelector('button').focus({ preventScroll: true }); if (!matchMedia('(hover:hover)').matches) over = null;
  }
  function spread() { const b = box(0); [...slots.querySelectorAll('button')].forEach((n, i) => { const c = shoeAt(i, games.length); n.style.cssText = `left:${b.x + (c.x - 32) * b.q}px;top:${b.y + (c.y - 40) * b.q}px;width:${64 * b.q}px;height:${(c.far ? SHOE.raise : 84) * b.q}px`; }); }
  function skipTo() { if (mode === 'come' || mode === 'act') { near = 1; turn(); playing(); } else if (mode === 'out') deck.close(); }
  function leave() {
    if (mode === 'out' || mode === 'drop') { deck.close(); return; } if (still()) { deck.close(); return; }
    const played = mode === 'play'; if (!played && frameOf) { frameOf.remove(); frameOf = null; } skip.remove(); back.remove(); slots?.remove(); slots = null; act.style.transform = '';
    if (played) { deck.classList.remove('playing'); deck.classList.add('leaving'); room.view.style.visibility = ''; near = 0; measure(); remeasure(); near = 1; mode = 'out'; } else { chosen = null; ending = near; mode = 'drop'; }
    clock = last = 0; step(0); if (!raf) raf = requestAnimationFrame(frame);
  }
  // after a jump along the wall the cabinet is where it is now
  function remeasure() { room.scroll.scrollLeft = to; from = room.scroll.scrollLeft; X0 = room.cabinet()?.getBoundingClientRect().left ?? X0; }

  // ---------- opening and closing ----------
  const resized = () => { clearTimeout(timer); if (mode === 'play') return; timer = setTimeout(() => { if (!deck.open) return; const was = near; near = 0; measure(); near = was; if (mode === 'ask') { remeasure(); near = 1; spread(); draw(-1); } }, 350); };
  deck.oncancel = event => { event.preventDefault(); leave(); };
  deck.onpointerdown = event => { if ((mode === 'act' || mode === 'out') && !event.target.closest('button')) { event.preventDefault(); skipTo(); } };
  deck.onclose = () => { cancelAnimationFrame(raf); clearTimeout(timer); removeEventListener('resize', resized); room.view.style.transform = room.view.style.transformOrigin = room.view.style.willChange = room.view.style.visibility = ''; room.cabinet()?.classList.remove('away'); deck.remove(); room.closed(); };
  addEventListener('resize', resized); deck.append(act); document.body.append(deck);
  if (still()) { if (games.length === 1) { load(games[0]); deck.showModal(); playing(); } else { measure(); remeasure(); near = 1; deck.showModal(); ask(); draw(-1); } return deck; }
  measure(); step(0); deck.showModal(); raf = requestAnimationFrame(frame); return deck;
}
