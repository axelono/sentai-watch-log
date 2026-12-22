// Everything the HQ draws: roll-call progress, rankings, the Hangar scene and workbench, the rack slots
// and the season details panel. Nothing here moves; animations.js does the moving.
import { byId, element } from './dom.js';
import { countUp } from './animations.js';

export const labels = { planned: 'Unwatched', next: 'Unwatched', watching: 'In progress', done: 'Complete' };

// The header's running total. Sample data says so, because it looks just like the real thing.
export function showTally(seasons, sample) {
  const done = seasons.filter(s => s.status === 'done').length, episodes = seasons.reduce((sum, s) => sum + (s.watched || 0), 0);
  const tally = byId('tally');
  tally.replaceChildren(...(sample ? [element('b', 'Sample'), ' '] : []), element('strong', done), ' / ' + seasons.length + ' seasons · ', element('strong', episodes), episodes === 1 ? ' episode' : ' episodes');
}

// The roll-call's tube takes its colours from the season on it: its key's enamel for the glass, its accent for the glow.
// The drawing is a plain green one, so it goes through a small colour map (the #tube filter) made of the same colours.
export function tuneScreen(season) {
  const screen = document.querySelector('.console .screen'), design = SentaiKeys.designs[season?.id];
  if (!design) { screen.removeAttribute('style'); byId('tube')?.closest('svg').remove(); return; }
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const linear = v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4, bright = c => 0.2126 * linear(c[0]) + 0.7152 * linear(c[1]) + 0.0722 * linear(c[2]);
  const css = c => 'rgb(' + c.map(v => Math.round(v * 255)).join(' ') + ')', white = [1, 1, 1], black = [0.015, 0.02, 0.035];
  const base = rgb(design.base), accent = rgb(design.accent);
  // bright enough to read, dark enough to be read on, whatever the season's paint is
  let glow = accent; while (bright(glow) < 0.5) glow = mix(glow, white, 0.08);
  let glass = base; while (bright(glass) > 0.05) glass = mix(glass, black, 0.08);
  const deep = mix(glass, black, 0.62), dim = mix(glow, base, 0.16), hot = mix(glow, white, 0.55);
  let soft = dim; while (bright(soft) < 0.36) soft = mix(soft, white, 0.08);
  for (const [name, value] of Object.entries({ phosphor: glow, 'phosphor-dim': soft, 'phosphor-bright': hot, 'glass-1': glass, 'glass-2': mix(glass, black, 0.34), 'glass-3': deep, notch: mix(glow, glass, 0.72) })) screen.style.setProperty('--' + name, css(value));
  screen.style.setProperty('--tube', 'url(#tube)');
  const steps = [deep, mix(base, black, 0.35), mix(base, glow, 0.45), glow, hot];
  let holder = byId('tube')?.closest('svg');
  if (!holder) { document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="tube" color-interpolation-filters="sRGB"></filter></svg>'); holder = byId('tube').closest('svg'); }
  byId('tube').innerHTML = '<feColorMatrix values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0"/><feComponentTransfer>'
    + ['R', 'G', 'B'].map((k, i) => `<feFunc${k} type="table" tableValues="${steps.map(c => c[i].toFixed(3)).join(' ')}"/>`).join('') + '</feComponentTransfer>';
}

export function episodeText(season) {
  return season.episodes == null ? season.watched + ' episodes watched' :
    season.watched + ' / ' + season.episodes + ' episodes watched';
}

function progressBar(season, label) {
  const progress = document.createElement('progress');
  progress.max = season.episodes;
  progress.value = season.watched;
  progress.setAttribute('aria-label', label);
  return progress;
}

// Roll-call screen ('episodes') or workbench ('assembly') progress for the active season.
export function showProgress(id, season) {
  const area = byId(id);
  area.textContent = episodeText(season);
  if (season.episodes > 0) {
    if (id === 'episodes') area.replaceChildren(element('strong', season.watched), element('small', ' / ' + season.episodes + ' episodes'));
    const progress = progressBar(season, id === 'assembly' ? 'Workbench assembly' : 'Season episodes');
    area.append(progress);
    if (id === 'episodes') countUp(area.querySelector('strong'), progress, season.watched);
  }
}

// The ranking order is the rating: one list per kind, best first, each with Axel's one-line note.
// The first three stand on the trophy hall's podium (js/base/hall.js draws the blocks from .podium-block): the season's own
// key, or a gold film reel for a movie, over the place, name and note. The rest hang below as brass plaques.
const REEL = `<svg viewBox="0 0 100 100"><defs><linearGradient id="reel-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c0"/><stop offset=".5" stop-color="#e3ae3c"/><stop offset="1" stop-color="#8f5f12"/></linearGradient></defs>
  <circle cx="50" cy="50" r="44" fill="url(#reel-gold)" stroke="#5a3a08" stroke-width="3"/><g fill="#2a1d0a"><circle cx="50" cy="24" r="10"/><circle cx="74.7" cy="42" r="10"/><circle cx="65.3" cy="71" r="10"/><circle cx="34.7" cy="71" r="10"/><circle cx="25.3" cy="42" r="10"/><circle cx="50" cy="50" r="5"/></g></svg>`;
export function showRanking(listId, ids, items, empty) {
  const list = byId(listId);
  list.replaceChildren();
  const ranked = ids.map(id => items.find(item => item.id === id)).filter(Boolean);
  if (!ranked.length) {
    // no ranking yet: the podium waits, with nothing on it
    const row = element('li', '');
    for (const place of [1, 2, 3]) row.append(podiumBlock(place));
    row.append(element('span', empty));
    list.append(row);
  }
  list.classList.toggle('empty', !ranked.length);
  for (const item of ranked) {
    const row = element('li', ''), place = ranked.indexOf(item) + 1;
    if (place <= 3) {
      const trophy = element('div', '');
      trophy.className = 'trophy';
      trophy.setAttribute('aria-hidden', 'true');
      trophy.innerHTML = window.SentaiKeys?.designs?.[item.id] ? SentaiKeys.renderKey(item.id, 'after') : REEL;
      row.dataset.place = place;
      row.append(trophy, podiumBlock(place));
    }
    const name = element('span', item.short ?? item.title), plate = place <= 3 ? element('div', '') : row;
    name.title = item.title;
    plate.append(name);
    if (item.note) plate.append(element('small', item.note));
    if (plate !== row) { plate.className = 'podium-plate'; row.append(plate); }
    list.append(row);
  }
}

function podiumBlock(place) {
  const block = element('div', '');
  block.className = 'podium-block';
  block.dataset.place = place;
  block.setAttribute('aria-hidden', 'true');
  return block;
}

// Widen the bay to the panel's shape so it fills wide screens; the robot stays centred at full height.
function bayWidth() {
  const box = byId('robot');
  const height = parseFloat(getComputedStyle(box.firstElementChild || box).height) || box.clientHeight;
  return height ? Math.max(400, 560 * box.clientWidth / height) : 400;
}

// The lights in the robot's visor, in its own 400 x 560 units.
export const EYES = '<g class="robot-eyes"><radialGradient id="robot-eye-glow"><stop offset="0" stop-color="#7ff0ff" stop-opacity=".85"/><stop offset="1" stop-color="#7ff0ff" stop-opacity="0"/></radialGradient><ellipse cx="200" cy="74.5" rx="32" ry="14" fill="url(#robot-eye-glow)"/><path d="M187.5 70.5H212.5L210.4 78.4H189.6Z" fill="#5fe4ff" stroke="#0b2a3a"/><path d="M190.5 72.6H209.5L208.6 75.4H191.4Z" fill="#f4ffff"/></g>';

// The bay itself is the room behind the page (js/base/hangar.js), so this draws the robot alone in the bay's box.
// outside: after the launch the robot stands outside under the sky instead of in the bay.
export function renderScene(look, parts, highlight, outside = false) {
  const box = byId('robot');
  const width = bayWidth();
  // from the control room on its eyes are lit, until its own ignition lights go in
  const eyes = look.awake && !outside && ![...parts].includes(41) ? EYES : '';
  const draw = width => { box.innerHTML = SentaiHangar.scene('Reiwa', [...parts], { highlight, accent: look.accent, label: outside ? 'The robot outside the hangar' : 'The robot in the hangar' }, { width, outside, bare: true }).replace(/<\/svg>$/, eyes + '</svg>'); };
  draw(width);
  // the first render sizes the box; draw once more if the panel turned out wider than that
  const fitted = bayWidth();
  if (Math.abs(fitted - width) > 8) draw(fitted);
}

// The workbench: the in-progress season's key in the socket and its part filling up on the tray.
export function renderBench(active, number, partName, sealed = false) {
  const working = active?.status === 'watching' ? active : null;
  const well = byId('keywell');
  well.replaceChildren();
  byId('tray').replaceChildren();
  byId('part').textContent = active ? partName(active) : 'Robot online';
  // between seasons the shutter stays shut over the empty socket
  if (working) well.parentElement.querySelector('.socket-seal')?.remove(); else if (sealed) socketSeal();
  if (!working) return;
  const after = working.enamel_episode != null && working.watched >= working.enamel_episode;
  well.innerHTML = SentaiKeys.renderKey(working.id, after ? 'after' : 'before', {label: keyLabel(working)});
  const tray = byId('tray');
  if (working.launch) {
    // the launch key has no part: the finished robot charges on the tray as the season is watched
    tray.innerHTML = SentaiRobot.render(SentaiRobot.parts.length, { cradle: false });
    const svg = tray.firstElementChild;
    svg.setAttribute('aria-hidden', 'true');
    const clip = document.createElementNS(svg.namespaceURI, 'clipPath');
    clip.id = 'workpiece-progress';
    const rect = document.createElementNS(svg.namespaceURI, 'rect');
    const [w, h] = SentaiRobot.size, filled = working.episodes ? h * working.watched / working.episodes : 0;
    for (const [name, value] of Object.entries({x: 0, y: h - filled, width: w, height: filled})) rect.setAttribute(name, value);
    clip.append(rect);
    svg.querySelector('defs')?.append(clip);
    const lit = document.createElementNS(svg.namespaceURI, 'g');
    lit.setAttribute('clip-path', 'url(#workpiece-progress)');
    for (const node of [...svg.children]) if (node.tagName !== 'defs') lit.append(node.cloneNode(true));
    for (const node of [...svg.children]) if (node.tagName !== 'defs') node.setAttribute('opacity', '.25');
    svg.append(lit);
    lit.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    return;
  }
  tray.innerHTML = SentaiRobot.render([number(working)], { cradle: false });
  const svg = tray.firstElementChild;
  svg.setAttribute('aria-hidden', 'true'); // the part's name and progress are written out beside it
  const part = svg.querySelector('[data-part-number]');
  const box = part.getBBox();
  svg.setAttribute('viewBox', [box.x - 4, box.y - 4, box.width + 8, box.height + 8].join(' '));
  const ghost = document.createElementNS(svg.namespaceURI, 'use');
  ghost.setAttribute('href', '#' + part.id);
  ghost.setAttribute('opacity', '.25');
  // Keep the silhouette behind the finished portion as the workpiece fills upward.
  svg.insertBefore(ghost, part);
  const clip = document.createElementNS(svg.namespaceURI, 'clipPath');
  clip.id = 'workpiece-progress';
  const rect = document.createElementNS(svg.namespaceURI, 'rect');
  const height = working.episodes ? box.height * working.watched / working.episodes : 0;
  for (const [name, value] of Object.entries({x: box.x - 2, y: box.y + box.height - height, width: box.width + 4, height})) rect.setAttribute(name, value);
  clip.append(rect);
  svg.querySelector('defs').append(clip);
  const fill = document.createElementNS(svg.namespaceURI, 'g');
  fill.setAttribute('clip-path', 'url(#workpiece-progress)');
  svg.append(fill);
  fill.append(part);
}

// The shutter over the workbench socket: two leaves and a stamp, shut as drawn. js/base/sendoff.js closes it in motion.
export function socketSeal(text = 'Sealed') {
  const holder = byId('keywell').parentElement;
  let seal = holder.querySelector('.socket-seal');
  if (!seal) {
    seal = element('div', '');
    seal.className = 'socket-seal';
    seal.setAttribute('aria-hidden', 'true');
    seal.append(element('i', ''), element('i', ''), element('b', ''));
    holder.append(seal);
  }
  seal.querySelector('b').textContent = text;
  return seal;
}

// The accessible name of a season's key drawing.
export const keyLabel = season => (season.short ?? season.title) + ' key';

// One rack slot: the season's key (installed or empty), its name and its status.
export function rackSlot(season, {installed, installing}) {
  const button = document.createElement('button');
  button.value = season.id;
  button.dataset.status = season.status;
  const legend = season.status === 'watching' ? 'On the bench' : labels[season.status];
  const design = SentaiKeys.designs?.[season.id];
  if (design) { button.style.setProperty('--season', design.base); button.style.setProperty('--season-accent', design.accent); }
  const key = element('div', '');
  key.className = 'rack-key';
  key.setAttribute('aria-hidden', 'true');
  key.innerHTML = SentaiKeys.renderKey(season.id, installed ? 'after' : 'empty');
  button.append(key, element('span', season.short ?? season.title), element('small', installing ? 'Installing…' : legend));
  return button;
}

// Season details: chips for year, era, status and rank (coloured by data-kind), the episode bar,
// the robot part, the install button and the specials that follow the season.
export function renderDetails(season, {installed, launch = false, rank, partName, related, onReplay}) {
  const details = byId('details');
  const chip = (text, kind) => {
    const node = element('span', text);
    node.className = 'chip';
    if (kind) node.dataset.kind = kind;
    return node;
  };
  const chips = element('div', '');
  chips.className = 'chips';
  chips.append(chip(season.year), chip(season.era), chip(labels[season.status], season.status));
  if (rank >= 0) chips.append(chip('Rank #' + (rank + 1), 'rank'));
  details.replaceChildren(element('h3', season.title), chips);
  const watched = element('div', '');
  watched.className = 'detail-progress';
  watched.append(element('p', episodeText(season)));
  if (season.episodes > 0) watched.append(progressBar(season, 'Episodes watched in ' + (season.short ?? season.title)));
  const part = element('p', '');
  part.className = 'detail-part';
  part.append(element('span', launch ? 'Finale' : 'Robot part'), element('strong', launch ? 'Launches the finished robot' : partName));
  details.append(watched, part);
  // Every season can show its key turn and part install: a replay once installed, a preview before.
  const replay = element('button', (installed ? 'Replay ' : 'Preview ') + (launch ? 'launch' : 'install'));
  replay.type = 'button';
  replay.className = 'console-btn replay';
  replay.onclick = onReplay;
  details.append(replay);
  details.append(element('h4', 'Specials'));
  if (!related.length) details.append(element('p', 'No specials logged for this season.'));
  else {
    const list = document.createElement('ul');
    list.className = 'detail-specials';
    for (const s of related) {
      const placement = s.after_episode == null ? 'After season' : 'After episode ' + s.after_episode;
      const row = element('li', '');
      row.dataset.status = s.status;
      row.append(element('span', s.title), element('small', placement + ' · ' + labels[s.status]));
      list.append(row);
    }
    details.append(list);
  }
}
