// Everything the HQ draws: roll-call progress, rankings, the Hangar scene and workbench, the rack slots
// and the season details panel. Nothing here moves; animations.js does the moving.
import { byId, element } from './dom.js';
import { countUp } from './animations.js';

export const labels = { planned: 'Unwatched', next: 'Unwatched', watching: 'In progress', done: 'Complete' };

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
export function showRanking(listId, ids, items, empty) {
  const list = byId(listId);
  list.replaceChildren();
  const ranked = ids.map(id => items.find(item => item.id === id)).filter(Boolean);
  if (!ranked.length) list.append(element('li', empty));
  list.classList.toggle('empty', !ranked.length);
  for (const item of ranked) {
    const row = element('li', '');
    const name = element('span', item.short ?? item.title);
    name.title = item.title;
    row.append(name);
    if (item.note) row.append(element('small', item.note));
    list.append(row);
  }
}

// Widen the bay to the panel's shape so it fills wide screens; the robot stays centred at full height.
function bayWidth() {
  const box = byId('robot');
  const height = parseFloat(getComputedStyle(box.firstElementChild || box).height) || box.clientHeight;
  return height ? Math.max(400, 560 * box.clientWidth / height) : 400;
}

// outside: after the launch the robot stands outside under the sky instead of in the bay.
export function renderScene(era, parts, highlight, outside = false) {
  const box = byId('robot');
  const width = bayWidth();
  box.innerHTML = SentaiHangar.scene(era, [...parts], { highlight }, { width, outside });
  // the first render sizes the box; draw once more if the panel turned out wider than that
  const fitted = bayWidth();
  if (Math.abs(fitted - width) > 8) box.innerHTML = SentaiHangar.scene(era, [...parts], { highlight }, { width: fitted, outside });
}

// The workbench: the in-progress season's key in the socket and its part filling up on the tray.
export function renderBench(active, number, partName) {
  const working = active?.status === 'watching' ? active : null;
  const well = byId('keywell');
  well.replaceChildren();
  byId('tray').replaceChildren();
  byId('part').textContent = active ? partName(active) : 'Robot online';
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

// The accessible name of a season's key drawing.
export const keyLabel = season => (season.short ?? season.title) + ' key';

// One rack slot: the season's key (installed or empty), its name and its status.
export function rackSlot(season, {installed, installing}) {
  const button = document.createElement('button');
  button.value = season.id;
  button.dataset.status = season.status;
  const legend = season.status === 'watching' ? 'In progress · On workbench' : labels[season.status];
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
